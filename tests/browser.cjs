'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const base = process.argv[2] || pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const report = process.env.CCTMP;
const errors = [];
let browser;
async function open(width,height,number=1,init) {
  const context=await browser.newContext({
    viewport:{width,height},isMobile:width<=740,hasTouch:width<=740,reducedMotion:'reduce'
  });
  const p=await context.newPage();
  p.setDefaultTimeout(4800);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if (m.type()==='error') errors.push(m.text())});
  p.on('response',r=>{if(!r.ok() && ![304,301,302].includes(r.status())) errors.push(`${r.url()} ${r.status()}`)});
  if(init) await p.addInitScript(init);
  const result=await p.goto(base+(number?'#task-'+number:''),{timeout:25000});
  if (base.startsWith('http')) assert.equal(result.status(),200);
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForFunction(()=>!!window.render_game_to_text);
  return p;
}
const snap=async(p,name)=>{if(report) await p.screenshot({path:path.join(report,name+'.png')})};
const state=p=>p.evaluate(()=>JSON.parse(window.render_game_to_text()));
const row=i=>`[data-row="${i}"] .slot-main`;
const block=i=>`#bank [data-block="${i}"]`;
const settle=p=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
async function desktop() {
  const p=await open(1366,768,11);
  const click=s=>p.locator(s).click();
  const key=k=>p.keyboard.press(k);
  assert.equal((await state(p)).total,4);
  assert.equal(await p.locator('.nav-task').count(),42);
  assert.equal(await p.locator('#prev').isDisabled(),false);
  await snap(p,'qa-desktop');
  await click('#density');
  assert.equal(await p.locator('#bank.as-list').count(),1);
  await click('#density');
  await click('#how');
  assert.equal((await state(p)).dialog,'Як грати');
  await key('Escape');
  await click('#hint');
  assert.match((await state(p)).dialog,/Підказка/);
  await click('#close');
  await click('#example');
  assert.match(await p.locator('#dialog-body').innerText(),/Результат: 2.0/);
  assert.equal(await p.locator('#copy').count(),0);
  await click('[data-case="2"]');
  assert.equal(await p.locator('.output-value:visible').innerText(),'Результат: 4.0');
  await snap(p,'qa-example');
  await click('#close');
  await click('#keys');
  await key('Escape');
  await click('#toggle-list');
  assert.equal(await p.locator('#toggle-list').getAttribute('aria-expanded'),'false');
  await click('#toggle-list');
  const initial=await state(p);
  await click('#shuffle');
  assert.notDeepEqual((await state(p)).bank,initial.bank);
  await click('#check');
  assert.match((await state(p)).feedback,/Заповни/);
  await click(row(2));
  await click(block(2));
  assert.equal((await state(p)).code.split('\n')[2].startsWith('result ='),true);
  await p.locator(block(0)).dragTo(p.locator(row(0)));
  assert.equal((await state(p)).filled,2);
  await p.locator(row(0)).dragTo(p.locator(row(1)));
  assert.equal((await state(p)).code.split('\n')[0],'');
  await p.locator(row(1)).dragTo(p.locator('#bank-title'));
  assert.equal((await state(p)).filled,1);
  await key('Control+z');
  assert.equal((await state(p)).filled,2);
  await key('Control+y');
  assert.equal((await state(p)).filled,1);
  await click('#reset');
  assert.equal((await state(p)).filled,0);
  await click('#undo');
  assert.equal((await state(p)).filled,1);
  await click('#redo');
  assert.equal((await state(p)).filled,0);
  for(const i of [4,0,2,3]) await click(block(i));
  await click('#check');
  assert.match((await state(p)).feedback,/зайвий/);
  await click(row(0));
  await click(block(1));
  await click('#check');
  assert.match((await state(p)).feedback,/порядок дій/);
  await click(row(0));
  await click(row(1));
  await p.locator(row(0)).focus();
  await key('ArrowRight');
  await key('Control+Enter');
  assert.match((await state(p)).feedback,/Зменш відступ/);
  await snap(p,'qa-wrong');
  await p.locator(row(0)).focus();
  await key('ArrowLeft');
  await key('Alt+ArrowDown');
  assert.match((await state(p)).code,/^b =/);
  await key('Alt+ArrowUp');
  await key('Delete');
  assert.equal((await state(p)).filled,3);
  await p.locator(block(0)).press('Enter');
  await key('Control+Enter');
  assert.equal((await state(p)).solved,true);
  await snap(p,'qa-done');
  await click('#example');
  assert.match(await p.locator('#dialog-footer a').getAttribute('href'),/70216e9\w+\/.*\/main_fixed\.py/);
  assert.equal(await p.locator('.preview code').textContent(),(await state(p)).code);
  if(base.startsWith('https://')){
    await p.evaluate(()=>{
      const clipboard={writeText:async text=>{window.copiedText=text}};
      Object.defineProperty(navigator,'clipboard',{value:clipboard,configurable:true});
    });
    await click('#copy');
    assert.equal(await p.evaluate(()=>window.copiedText),(await state(p)).code);
  }
  await click('#close');
  await click('#check');
  assert.equal((await state(p)).number,12);
  await click(block(0));
  await click(block(1));
  const draft=await state(p);
  await p.reload();
  assert.equal((await state(p)).code,draft.code);
  assert.deepEqual((await state(p)).completed,[11]);
  await key('/');
  await p.fill('#query','42');
  assert.equal(await p.locator('.nav-task').count(),1);
  await key('Enter');
  assert.equal((await state(p)).number,42);
  assert.equal(await p.locator('#next').isDisabled(),true);
  await click('#prev');
  assert.equal((await state(p)).number,41);
  await p.goBack();
  await p.waitForFunction(()=>JSON.parse(window.render_game_to_text()).number===42);
  await click('#search-btn');
  await p.fill('#query','#96');
  assert.equal(await p.locator('.nav-task').count(),1);
  assert.ok(await p.locator('.nav-task[data-task="34"]').isVisible());
  await p.fill('#query','ДовЖина СлОвА');
  assert.ok(await p.locator('.nav-task[data-task="3"]').isVisible());
  await p.fill('#query','невідомий приклад 11111');
  assert.equal(await p.locator('.no-match').count(),1);
  await key('Escape');
  await click('[data-group="4"]');
  assert.equal(await p.locator('#list-4').isVisible(),false);
  if(await p.locator('#fullscreen').isVisible()){
    await key('f');
    await p.waitForFunction(()=>document.fullscreenElement);
    await key('f');
    await p.waitForFunction(()=>!document.fullscreenElement);
  }
  await p.context().close();
  console.log('Миша, перетягування, клавіатура, помилки, навігація, відновлення та приклади працюють.');
}
async function runAll() {
  const p=await open(1440,900);
  const outcome=await p.evaluate(()=>{
    const get=selector=>{
      const el=document.querySelector(selector);
      if(!el) throw Error(`Не знайдено ${selector}`);
      return el;
    };
    const click=selector=>get(selector).click();
    const result=[];
    const tasks=window.Classic.compileTasks(window.TASKS_DATA,window.TASK_EXAMPLES_DATA,window.ALL_LINES_DATA);
    for(const t of tasks){
      const s=()=>JSON.parse(window.render_game_to_text());
      if(s().number!==t.number || s().solved) throw Error('Навігація '+t.number);
      if(get('#goal').textContent!==t.prompt) throw Error('Умова '+t.number);
      const bank=s().bank;
      if(bank.length!==t.lines.length+10 || new Set(bank).size!==bank.length || !bank.every(v=>window.ALL_LINES_DATA.some(l=>l.text===v))) throw Error('Набір '+t.number);
      const rows=t.lines;
      for(const [k,l] of rows.entries()){
        const b=get(`#bank [data-block="${k}"]`);
        if(b.querySelector('code').textContent!==l.text || !b.getAttribute('aria-label').endsWith(l.text))
          throw Error('Блок '+t.number+' '+k);
      }
      click('#example');
      for(const [idx,ex] of t.examples.entries()) {
        if(t.examples.length>1) click('[data-case="'+idx+'"]');
        const current=get('.case-body:not([hidden])');
        if(current.querySelector('.output-value').textContent!==ex.output) throw Error('Виведення '+t.number);
        const values=[...current.querySelectorAll('.input-value strong,.input-value kbd')].map(el=>el.tagName==='KBD'?'':el.textContent);
        if(JSON.stringify(values)!==JSON.stringify(ex.input)) throw Error('Введення '+t.number);
      }
      click('#close');
      click('#hint');
      if(!get('#dialog-body').textContent.includes(t.hint)) throw Error('Підказка '+t.number);
      click('#close');
      let edits=0;
      for(const [id,l] of t.lines.entries()) {
        click(`#bank [data-block="${id}"]`);
        const target=`#slots [data-row="${id}"]`;
        let delta=l.indent-get(target).querySelectorAll('.prefix b').length;
        if(delta!==l.indent) throw Error('Автоматичний відступ '+t.number);
        edits+=Math.abs(delta);
        while(delta!==0){
          click(target+` [data-act="${delta>0?'in':'out'}"]`);
          delta-=Math.sign(delta);
        }
      }
      const answer=t.lines.map(l=>'    '.repeat(l.indent)+l.text).join('\n');
      if(s().code!==answer) throw Error('Текст розв’язку '+t.number);
      click('#check');
      if(!s().solved || s().completed.length!==t.number || get('#progress').value!==t.number)
        throw Error('Перевірка '+t.number);
      if(t.number===42){
        if(!s().dialog?.includes('42')) throw Error('Підсумок');
        click('#close');
      }
      click('#example');
      const link=get('#dialog-footer a').href;
      if(!decodeURIComponent(link).endsWith('/Складність 1/Завдання '+t.source+'/main_fixed.py'))
        throw Error('Джерело '+t.number);
      click('#close');
      if(t.number<42) click('#check');
      result.push({n:t.number,edits});
    }
    return result;
  });
  assert.equal(outcome.length,42);
  await p.locator('#check').click();
  assert.match((await state(p)).dialog,/42/);
  await snap(p,'qa-complete');
  await p.locator('#close').click();
  await p.reload();
  assert.equal((await state(p)).completed.length,42);
  assert.equal((await state(p)).solved,true);
  assert.equal(await p.locator('#percent').innerText(),'100%');
  await p.context().close();
  console.log(`Виконано ${outcome.length}/42 через кнопки сайту. Підсумок, усі приклади, підказки, посилання й прогрес перевірено.`);
}
async function alternativeAnswers() {
  const p=await open(1366,820,34);
  const test=async (number,order,levels,badRow)=>{
    await p.goto(base+'#task-'+number);
    await p.waitForFunction(n=>JSON.parse(window.render_game_to_text()).number===n,number);
    await p.evaluate(({order,levels,badRow})=>{
      for (const [i,id] of order.entries()) {
        document.querySelector('#bank [data-block="'+id+'"]').click();
        for (let step=0;step<levels[i]-(i===badRow?1:0);step++)
          document.querySelector('[data-row="'+i+'"] [data-act="in"]').click();
      }
    },{order,levels,badRow});
    await p.locator('#check').click();
    assert.equal((await state(p)).solved,false);
    assert.ok((await state(p)).feedback.startsWith('Рядок '+(badRow+1)+'. Збільш відступ'));
    await p.locator('[data-row="'+badRow+'"] [data-act="in"]').click();
    await p.locator('#check').click();
    assert.equal((await state(p)).solved,true);
    const text=(await state(p)).code;
    await p.reload();
    assert.equal((await state(p)).solved,true);
    assert.equal((await state(p)).code,text);
  };
  await test(34,[0,2,3,1,4,5,6],[0,0,0,1,1,2,1],3);
  await p.locator(row(0)).click();
  await p.locator(row(1)).click();
  await p.locator('#check').click();
  assert.equal((await state(p)).solved,true);
  await test(39,[2,3,0,1,4,5,6],[0,0,1,2,1,0,1],3);
  await p.context().close();
  console.log('Перевірено три додаткові розв’язки зі зміненою вкладеністю та помилки у відступах.');
}

async function touch() {
  const p=await open(390,844);
  const tap=target=>p.locator(target).tap();
  await snap(p,'qa-touch-first');
  assert.equal(await p.locator('#jump').getAttribute('aria-controls'),'bank');
  await tap('#toggle-list');
  await tap('#search-btn');
  await p.fill('#query','42');
  await tap('[data-task="42"]');
  assert.equal((await state(p)).number,42);
  assert.equal(await p.locator('#toggle-list').getAttribute('aria-expanded'),'false');
  await tap('#jump');
  await settle(p);
  assert.equal(await p.locator('#jump').getAttribute('aria-controls'),'slots');
  await snap(p,'qa-touch-bank');
  for(let id=0;id<6;id++) {
    await tap(block(id));
    assert.equal((await state(p)).filled,id+1);
  }
  await tap('#jump');
  await settle(p);
  assert.equal(await p.locator('#jump').getAttribute('aria-controls'),'bank');
  await tap('#check');
  assert.match((await state(p)).feedback,/Збільш відступ/);
  for(const target of [1,2,2,3])await tap('[data-row="'+target+'"] [data-act="in"]');
  await snap(p,'qa-touch-filled');
  await tap(row(1));
  await tap(row(0));
  await tap('#check');
  assert.match((await state(p)).feedback,/порядок/);
  await tap('#undo');
  await tap('#check');
  assert.equal((await state(p)).solved,true);
  await tap('#example');
  await snap(p,'qa-touch-solution');
  await tap('#close');
  await tap('#check');
  assert.equal((await state(p)).number,1);
  await p.setViewportSize({width:1200,height:850});
  await settle(p);
  assert.ok(await p.locator('.editor #check').isVisible());
  await p.setViewportSize({width:360,height:640});
  await settle(p);
  assert.ok(await p.locator('#mobile-actions #check').isVisible());
  await p.context().close();
  console.log('Емуляція дотиків. Завдання 42, заміна рядків, скасування дії, перехід до пропущених і зміна ширини працюють.');
}
async function noStorage() {
  const p=await open(1024,768,3,()=>{
    Object.defineProperty(window,'localStorage',{get(){throw new Error('Недоступно')}});
  });
  assert.match(await p.locator('#storage').innerText(),/вкладці/);
  await p.locator(block(1)).click();
  await p.locator('#next').click();
  await p.locator('#prev').click();
  assert.equal((await state(p)).filled,1);
  await p.locator('#reset-progress').click();
  await p.locator('#confirm-reset').click();
  assert.equal((await state(p)).filled,0);
  assert.match(await p.locator('#toast').innerText(),/лише в цій вкладці/);
  await p.context().close();
  console.log('За недоступного localStorage чернетка працює в межах вкладки.');
}
async function resetProgress(mobile) {
  const p=await open(mobile?320:1366,mobile?568:768,null,()=>{
    const key='codeconstruct-player-progress-v1';
    if(localStorage.getItem(key)) return;
    const solved={slots:['line-1','line-2'],indents:[0,0]};
    localStorage.setItem(key,JSON.stringify({
      version:1,activeTaskId:'task-8',completedTaskIds:['task-4','task-28'],
      tasks:{
        'task-4':solved,'task-28':solved,
        'task-8':{slots:['line-1','line-2','line-3',null,null],indents:[0,0,1,0,0]}
      }
    }));
    localStorage.setItem('codeconstruct.nd18.v1','other-game');
  });
  const press=selector=>mobile?p.locator(selector).tap():p.locator(selector).click();
  const storage=()=>p.evaluate(()=>localStorage.getItem('codeconstruct.classic.v2'));
  const original=await p.evaluate(()=>localStorage.getItem('codeconstruct-player-progress-v1'));
  assert.equal((await state(p)).number,27);
  await press(block(3));
  const before=await state(p);
  if (mobile) await press('#toggle-list');
  assert.equal(await p.locator('#percent').innerText(),'5%');
  const old=await storage();
  await snap(p,mobile?'reset-mobile':'reset-desktop');
  await press('#reset-progress');
  assert.equal((await state(p)).dialog,'Скинути прогрес?');
  assert.match(await p.locator('#dialog-body').innerText(),/2 з 42 завдань \(5%\)/);
  assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Скасувати');
  await snap(p,mobile?'reset-mobile-dialog':'reset-desktop-dialog');
  await press('#dialog-footer [data-dismiss]');
  assert.equal(await storage(),old);
  assert.equal((await state(p)).code,before.code);
  let other;
  if(!mobile) {
    await press('#reset-progress');
    await p.keyboard.press('Escape');
    assert.equal(await storage(),old);
    other=await p.context().newPage();
    await other.goto(base);
    assert.equal((await state(other)).completed.length,2);
    await press('#density');
  }
  await press('#reset-progress');
  await press('#confirm-reset');
  assert.equal((await state(p)).number,1);
  assert.deepEqual((await state(p)).completed,[]);
  assert.equal((await state(p)).filled,0);
  assert.equal(await p.locator('#undo').isDisabled(),true);
  assert.equal(await p.locator('#reset-progress').isDisabled(),true);
  assert.equal(await p.locator('#percent').textContent(),'0%');
  assert.equal(await p.locator('.nav-task.done,.nav-task.started').count(),0);
  if(other) {
    await other.waitForFunction(()=>JSON.parse(window.render_game_to_text()).completed.length===0,null,{timeout:4000});
    assert.equal((await state(other)).number,1);
    assert.equal(await other.locator('#bank.as-list').count(),1);
    await other.close();
  }
  const fresh=JSON.parse(await storage());
  assert.deepEqual(fresh.completedTaskIds,[]);
  assert.deepEqual(fresh.needsReview,[]);
  assert.deepEqual(Object.keys(fresh.tasks),['task-4']);
  assert.deepEqual(fresh.tasks['task-4'].slots,[null,null]);
  await p.reload();
  assert.equal((await state(p)).completed.length,0);
  if(mobile) {
    await p.setViewportSize({width:640,height:320});
    await press('#toggle-list');
    await press('#search-btn');
    assert.ok((await p.locator('#catalog').boundingBox()).height>=100);
    await press('#search-btn');
    assert.equal(await p.locator('#reset-progress').isVisible(),true);
    await press('#hide-list');
  }
  await p.goto(base+'#task-27');
  await p.waitForFunction(()=>JSON.parse(window.render_game_to_text()).number===27);
  assert.equal((await state(p)).filled,0);
  assert.equal(await p.evaluate(()=>localStorage.getItem('codeconstruct-player-progress-v1')),original);
  assert.equal(await p.evaluate(()=>localStorage.getItem('codeconstruct.nd18.v1')),'other-game');
  await p.context().close();
  console.log(mobile?'Скидання дотиком, 5% → 0%, повторне відкриття.':'Скасування, скидання з 5% до 0%, дві вкладки, збереження старої версії та НД-18.');
}
async function saved() {
  const p=await open(1280,720,null,()=>{
    const slots=['line-1','line-2','line-3'];
    if(!localStorage.getItem('codeconstruct-player-progress-v1')){
      localStorage.setItem('codeconstruct-player-progress-v1',JSON.stringify({
        version:1,activeTaskId:'task-8',completedTaskIds:['task-28','task-11'],
        tasks:{
          'task-28':{slots:slots.slice(0,2),indents:[0,0]},
          'task-8':{slots:[...slots,null,null],indents:[0,0,1,0,0]},
          'task-11':{slots:['line-1','line-3','line-2'],indents:[0,0,0]}
        }
      }));
    }
  });
  const old=await p.evaluate(()=>localStorage.getItem('codeconstruct-player-progress-v1'));
  const draft=await state(p);
  assert.equal(draft.number,27);
  assert.equal(draft.code.split('\n')[2],'    print("Парне")');
  assert.deepEqual(draft.completed,[4]);
  await p.goto(base+'#old-4');
  await p.waitForFunction(()=>JSON.parse(window.render_game_to_text()).number===4);
  assert.equal((await state(p)).solved,true);
  await p.goto(base+'#old-17');
  await p.waitForFunction(()=>JSON.parse(window.render_game_to_text()).activeTaskId==='task-11');
  assert.equal((await state(p)).solved,false);
  await p.locator('#check').click();
  assert.match((await state(p)).feedback,/порядок/);
  await p.reload();
  assert.equal(await p.evaluate(()=>localStorage.getItem('codeconstruct-player-progress-v1')),old);
  await p.context().close();
  console.log('Відновлено чернетку й коректне розв’язання зі старої версії. Хибне розв’язання залишилося на повторну перевірку.');
}
async function main() {
  browser=await chromium.launch({headless:true});
  try {
    await resetProgress(false);
    await resetProgress(true);
    await desktop();
    await runAll();
    await alternativeAnswers();
    await touch();
    await noStorage();
    await saved();
    assert.deepEqual(errors,[]);
  } catch(e) {
    for (const c of browser.contexts()) for(const p of c.pages()) await snap(p,'qa-failure');
    if(errors.length) console.error(errors);
    throw e;
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
