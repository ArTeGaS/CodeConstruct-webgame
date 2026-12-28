/* Відновлення програм з оригінального набору. Відступи учень задає самостійно. */
(function (root) {
  'use strict';

  // Цифри — номери рядків у main_fixed.py, починаючи з одиниці.
  // У цих перестановках кожен рядок зберігає свій початковий відступ.
  const alternatives = {
    1: ['1324567','2134567','2314567','3124567','3214567'], // лічильник, рядок і голосні
    6: ['213456'],
    7: ['512346'],
    12: ['21345'],
    21: [
      '123478569','124356789','124378569','142356789',
      '142378569','124563789','142563789'
    ], // a → початковий максимум, b і c перевіряються незалежно
    34: ['3124567'],
    36: ['213'],
    38: ['21345'],
    41: ['512346'],
    42: ['512346']
  };

  // Коли змінюється вкладеність, відступ залежить від усього розв’язку.
  // У кожній парі перший рядок задає порядок, другий — рівні відступів.
  const nested = {
    1: [['1342567','0001121'], ['3142567','0001121']], // vowels усередині for
    34: [['3412567','0012101']] // def усередині if, return усередині def
  };

  function createPuzzle(task) {
    const rows = [...task.lines, ...task.extras];
    const total = task.lines.length;
    const canonical = task.lines.map((_,i)=>i);
    const parseOrder = code => [...code].map(n=>Number(n)-1);
    const orders = [canonical,...(alternatives[task.source] || []).map(parseOrder)];
    const solutions = orders.map(order=>order.map(id=>({id,indent:rows[id].indent})));
    for (const [order,levels] of nested[task.source] || []) {
      solutions.push(parseOrder(order).map((id,i)=>({id,indent:Number(levels[i])})));
    }
    const maxDepth = 6;
    function fresh(mix) {
      const bank = mix(rows.map((_, i) => i));
      if (solutions.some(solution=>solution.every((cell,i)=>bank[i]===cell.id))) {
        [bank[0],bank[total]] = [bank[total],bank[0]];
      }
      return {bank, slots:Array(total).fill(null)};
    }
    const isId = id => Number.isInteger(id) && id >= 0 && id < rows.length;
    function restore(raw, mix) {
      if (!raw || !Array.isArray(raw.bank) || raw.bank.length !== rows.length ||
          new Set(raw.bank).size !== rows.length || !raw.bank.every(isId) ||
          !Array.isArray(raw.slots) || raw.slots.length !== total) return fresh(mix);
      const used = new Set();
      const slots = raw.slots.map(cell => {
        if (!cell || !isId(cell.id) || used.has(cell.id)) return null;
        used.add(cell.id);
        const indent = Number.isInteger(cell.indent) ? Math.min(Math.max(0, cell.indent),maxDepth) : 0;
        return {id:cell.id, indent};
      });
      return {bank:raw.bank.slice(),slots};
    }
    function assess(slots) {
      const firstGap = slots.findIndex(x => !x);
      if (firstGap !== -1 || slots.length !== total) {
        const missing = total - slots.filter(Boolean).length;
        return {kind:'gap', at:Math.max(firstGap,0), text:missing===1?'Заповни останній порожній рядок.':'Заповни решту рядків. Порожніх місць — ' + missing + '.'};
      }
      const seen = new Set();
      for (const [i, cell] of slots.entries()) {
        if (!isId(cell.id) || cell.id >= total || seen.has(cell.id)) {
          return {kind:'extra', at:i, text:'Цей блок тут зайвий. Заміни його рядком із набору.'};
        }
        seen.add(cell.id);
      }
      let matching=solutions;
      for(let i=0;i<slots.length;i++) {
        matching=matching.filter(solution=>solution[i].id===slots[i].id);
        if(!matching.length) return {kind:'order', at:i, text:'Перевір порядок дій. Цей блок потрібен в іншому місці.'};
      }
      const expected = matching[0];
      const bad = slots.findIndex((cell,i) => expected[i].indent !== cell.indent);
      if (bad >= 0) {
        const diff = expected[bad].indent - slots[bad].indent;
        return {kind:'indent', at:bad, text:diff > 0 ? 'Збільш відступ. Дія належить вкладеному блоку.' : 'Зменш відступ. Дія має бути ближче до лівого краю.'};
      }
      return {kind:'ok',at:-1,text:'Усе правильно!'};
    }

    function place(slots, id, to) {
      if (!isId(id) || !Number.isInteger(to) || to < 0 || to >= total) return false;
      const from = slots.findIndex(item => item?.id === id);
      if (from === to) return false;
      if (from !== -1) {
        [slots[from], slots[to]] = [slots[to], slots[from]];
      } else {
        const indent = slots[to]?.indent ?? 0;
        slots[to] = {id, indent};
      }
      return true;
    }
    function code(slots) {
      return slots.map(slot => slot ? '    '.repeat(slot.indent) + rows[slot.id].text : '').join('\n');
    }
    return {rows,total,maxDepth,solutions,fresh,restore,assess,place,code};
  }
  root.createPuzzle = createPuzzle;
})(typeof module === 'object' ? module.exports : window);
