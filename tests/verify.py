"""Незалежна перевірка програм з набору за прикладами і граничними даними."""
import ast
import itertools
import json
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace
from datetime import date

ROOT = Path(__file__).resolve().parents[1]
CATALOG = json.loads(subprocess.check_output(
    ['node', 'tests/puzzles.cjs', '--json'], cwd=ROOT
).decode("utf-8"))
BOUNDARIES = {
    1: ['','Оля','ррр','їЇАя'],
    2: [('7','2'), ('0','2')], 3: [('Марія','0')], 4: ['Соломія'],
    6: ['1','2','3','4','8'], 7: ['-1','0','1','2','3'], 8: ['0','-3','-4'],
    9: ['-6','0'], 12: ['1','2','8'], 14: [('2','-3')], 15: ['Пайтон'],
    16: [('100','2')], 17: ['-4','0'], 20: [('-12','0','9')],
    21: list(itertools.product(['-7','-2','0','6'], repeat=3)),
    23: list(itertools.product(['-3','0','2'], repeat=2)),
    24: [('5','-1')], 27: ['1','2'], 28: ['','Привіт, світе!'],
    30: [('2','5')], 31: [('-7','2')], 32: ['','123 0'],
    33: ['а'], 34: ['','x'], 35: ['abc'], 36: ['0','9'],
    38: ['0','1','3'], 40: ['3.1'], 41: ['','X','мій дім'], 42: ['0','1','2','3','4']
}
class TestDate(date):
    @classmethod
    def today(cls):
        return cls(2026,2,13)

def execute(program, inputs, roll):
    prompts, result = [], []
    stream = iter(inputs)
    def ask(prompt=''):
        if len(prompts)>=len(inputs):
            raise ValueError('Надлишковий запит на введення')
        prompts.append(prompt)
        return next(stream)
    def pick(a,b):
        assert (a,b)==(1,10)
        return roll
    modules = {
        'datetime': SimpleNamespace(date=TestDate),
        'random': SimpleNamespace(randint=pick),
        'math': __import__('math')
    }
    context = {'__builtins__': {
        'input': ask, 'print': lambda *args:result.append(' '.join(map(str,args))),
        'int': int, 'float': float, 'range': range, 'len': len, 'reversed': reversed,
        '__import__': lambda name,*args:modules[name]
    }}
    # Невдала комбінація може додавати елементи до списку під час обходу.
    steps = 0
    def watch(frame,event,arg):
        nonlocal steps
        if event == 'line' and frame.f_code.co_filename == program.co_filename:
            steps += 1
            if steps > 300:
                raise ValueError('Фрагмент перевищив ліміт кроків')
        return watch
    previous = sys.gettrace()
    sys.settrace(watch)
    try:
        exec(program,context)
    finally:
        sys.settrace(previous)
    if len(prompts)!=len(inputs):
        raise ValueError("Кількість запитів")
    return prompts,'\n'.join(result)

def layouts(rows, at=0, stack=(), depth=0, opened=False):
    """Можливі рівні вкладення для цього порядку рядків. Крок дорівнює чотирьом пробілам."""
    if at == len(rows):
        if not opened:
            yield ()
        return
    row = rows[at]
    header = row.endswith(':')
    for level in ([depth + 1] if opened else range(depth + 1)):
        if row.startswith(('elif ', 'else:')):
            if level >= len(stack) or not stack[level].startswith(('if ', 'elif ')):
                continue
        if row.startswith('return ') and not any(s.startswith('def ') for s in stack[:level]):
            continue
        nested = stack[:level] + ((row,) if header else ())
        for rest in layouts(rows, at + 1, nested, level, header):
            yield (level,) + rest

def dependencies(rows):
    """У простих програмах з умовами відкидаємо читання ще не створених змінних."""
    if any(s.startswith(('def ', 'for ', 'elif ', 'else:', 'from ', 'import ')) for s in rows):
        return None
    result = []
    for row in rows:
        tree = ast.parse(row + (' pass' if row.endswith(':') else ''))
        names = [n for n in ast.walk(tree) if isinstance(n, ast.Name)]
        reads = {n.id for n in names if isinstance(n.ctx, ast.Load)}
        writes = {n.id for n in names if isinstance(n.ctx, ast.Store)}
        result.append((reads, writes))
    return result

def reads_before_assignment(seq, pairs):
    defined = {'input', 'print', 'int', 'float', 'len', 'range', 'reversed'}
    for i in seq:
        reads, writes = pairs[i]
        if not reads.issubset(defined):
            return True
        defined.update(writes)
    return False

def run_task(t):
    n = t['source']
    source = ROOT / 'Складність 1' / f'Завдання {n}' / 'main_fixed.py'
    real = source.read_text(encoding='utf-8-sig').split('"""')[2]
    code = ['    '*l['indent'] + l['text'] for l in t['lines']]
    assert code == [l.rstrip() for l in real.splitlines() if l.strip()], (t['title'],source)
    reference = compile(real,'main_fixed.py','exec')
    checks = []
    for sample in t['examples']:
        values = sample['input']
        roll = int(sample['output']) if n==13 else 5
        output = execute(reference,values,roll)
        assert output == (t['questions'],sample['output']), (n, values, output, sample)
        checks.append((values,roll,output))
    for values in BOUNDARIES.get(n,[]):
        if isinstance(values,str):
            values = [values]
        checks.append((values,5,execute(reference,values,5)))
    if n==13:
        for value in (1,10):
            checks.append(([],value,([],str(value))))
    solutions = {(tuple(cell['id'] for cell in layout),
                  tuple(cell['indent'] for cell in layout)) for layout in t['solutions']}
    # Схожі зайві рядки не мають давати інший коректний розв’язок.
    replacements=[0,0]
    for size in (1,2):
        for indices in itertools.combinations(range(len(code)), size):
            for spares in itertools.permutations(t['alternatives'], size):
                arr=code[:]
                for index,spare in zip(indices,spares):
                    arr[index]='    '*t['lines'][index]['indent']+spare
                replacements[size-1]+=1
                try:
                    variant=compile('\n'.join(arr),'<spare>','exec')
                    same=all(execute(variant,values,roll)==expected for values,roll,expected in checks)
                except (SyntaxError, ValueError, TypeError, IndexError, NameError, ZeroDivisionError,
                        RecursionError, StopIteration, AttributeError):
                    continue
                if same:
                    raise AssertionError((n,'Рівноцінна заміна',indices,spares))
    passed = set()
    total = 0
    # Відступи генеруємо незалежно від відповідей, які приймає гра.
    text = [line['text'] for line in t['lines']]
    prompts = [i for i,s in enumerate(text) if 'input(' in s]
    deps = dependencies(text)
    header = [l.endswith(':') for l in code]
    for seq in itertools.permutations(range(len(code))):
        total+=1
        if header[seq[-1]]:
            continue
        if len(prompts)>1 and [i for i in seq if i in prompts]!=prompts:
            continue
        if deps and reads_before_assignment(seq, deps):
            continue
        rows = [text[i] for i in seq]
        for levels in layouts(rows):
            program = '\n'.join('    '*level + row for level,row in zip(levels, rows))
            try:
                compiled=compile(program,'<variant>','exec')
                if all(execute(compiled,values,roll)==expected for values,roll,expected in checks):
                    passed.add((seq,levels))
            except (SyntaxError, ValueError, TypeError, IndexError, NameError, ZeroDivisionError,
                    RecursionError, StopIteration, AttributeError):
                continue
    if passed != solutions:
        print(f"№{t['number']} / {n}: {t['title']}. Зайві {solutions-passed}, пропущені {passed-solutions}.")
    return total,len(passed),len(checks),replacements,passed==solutions

if __name__=='__main__':
    results = [run_task(t) for t in CATALOG]
    print('Програм',len(CATALOG),'прикладів',sum(len(t['examples']) for t in CATALOG),
          'вхідних сценаріїв',sum(r[2] for r in results),'перестановок',sum(r[0] for r in results),
          'збігів із Python',sum(r[1] for r in results),'замін одного й двох рядків',[sum(r[3][i] for r in results) for i in range(2)])
    if not all(r[-1] for r in results):
        sys.exit(1)
