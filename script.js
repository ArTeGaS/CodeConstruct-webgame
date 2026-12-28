'use strict';
const $ = (id) => document.getElementById(id);
const { projects, compileTasks, setup, serialize, extrasCount } = window.Classic;
const allLines=window.ALL_LINES_DATA;
const tasks=compileTasks(window.TASKS_DATA,window.TASK_EXAMPLES_DATA,allLines);
const NS='codeconstruct.classic.v2';
const LEGACY='codeconstruct-player-progress-v1';
const icons = {
  sidebar:'M4 3.8h16a1.6 1.6 0 0 1 1.6 1.6v13.2a1.6 1.6 0 0 1-1.6 1.6H4a1.6 1.6 0 0 1-1.6-1.6V5.4A1.6 1.6 0 0 1 4 3.8ZM9 4v16',
  left:'m14.5 6-6 6 6 6',right:'m9.5 6 6 6-6 6',down:'m6.5 9.5 5.5 5.5 5.5-5.5',
  help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM9.2 9a2.85 2.85 0 1 1 4.35 2.5c-1.15.75-1.55 1.4-1.55 2.5M12 17h.01',
  expand:'M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5',
  contract:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
  close:'m6 6 12 12M6 18 18 6',check:'m4.5 12.5 5 5 10-11',
  code:'m7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
  play:'M6 4.7v14.6c0 .9.9 1.3 1.7.9l12.1-7.3a1.1 1.1 0 0 0 0-1.8L7.7 3.8c-.8-.4-1.7 0-1.7.9Z',
  layers:'m12 2 10 5.5L12 13 2 7.5 12 2Zm-10 10 10 5.5L22 12M2 16.5 12 22l10-5.5',
  shuffle:'M3 6h2.5c4 0 7 12 12.6 12H21m-3-3 3 3-3 3M3 18h2.5c1.6 0 3.2-1.9 4.3-3.6m4.3-5.1C15.3 7.4 16.5 6 18 6h3m-3-3 3 3-3 3',
  refresh:'M3 4v6h6M4 9a8.3 8.3 0 1 1 .4 7.6',
  undo:'M8 4 3 9l5 5M3 9h11c8.5 0 8.5 11 0 11h-2',
  redo:'m16 4 5 5-5 5m5-5H10C1.5 9 1.5 20 10 20h2',
  terminal:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm2 5 3 3-3 3m6 0h5',
  bulb:'M9.5 21h5M9 17.5h6c0-2.8 4-4.1 4-9a7 7 0 0 0-14 0c0 4.9 4 6.2 4 9Z',
  save:'M20 12.5V6l-3-3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7M7 3v6h9V3M7 21v-7h5m2 4 3 3 5-6',
  keyboard:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2 4h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M9 15h6',
  letters:'M2 19 8 5l6 14M4.5 14h7M16 12c1-3 6-3 6 1v6m0-5c-9-2-8 8 0 4',
  math:'M3 7h7M6.5 3.5v7M14 7h7M4 15l5 5m0-5-5 5M14 16h7m-7 4h7',
  loop:'M5 4h12l-3-3m3 3-3 3M4 8v7q0 4 4 4h2m9-11v7q0 4-4 4h-3m3-3-3 3 3 3',
  functions:'M3 9h10M4 20h1q2 0 3-4l2-9q.7-4 3-4h1m0 11 7 7m-7 0 7-7',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M4 5h.1M8 5h12M4 12h.1M8 12h12M4 19h.1M8 19h12',
  box:'m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  file:'M6 3h8l5 5v13H5V3h1Zm7 0v6h6M8 13h8M8 17h5',
  plus:'M5 12h14M12 5v14',
  in:'M3 5h18M3 19h18M3 9l4 3-4 3M11 10h10M11 14h10',
  out:'M3 5h18M3 19h18M7 9l-4 3 4 3M11 10h10M11 14h10',
  tip:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.3',
  warn:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5m0 4v.2',
  external:'M13 4h7v7M20 4l-9 9m-1-8H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  trophy:'M6 4h12v4c0 5-2.4 8-6 8s-6-3-6-8V4Zm0 2H2q0 6 5 6m11-6h4q0 6-5 6M12 16v5m-4 0h8'
};
function icon(name) {
  return `<svg class="ico ico-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
}
for (const el of document.querySelectorAll('[data-icon]')) el.outerHTML = icon(el.dataset.icon);
const sections=['letters','math','box','loop','functions'];
const two = n => String(n).padStart(2,'0');
const safe = text => escapeHtml(text).replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const narrow = matchMedia('(max-width: 1000px)');
const stacked = matchMedia('(max-width: 740px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const focusHere = el => el?.focus({preventScroll:true});
const editorFooter = document.querySelector('.editor-bottom');
let navOpen = !narrow.matches;
let navDesktop = true;
let storageOk = true;
let task, puzzle, puzzleState, cursor, picked, feedback, solved, toastTimer;
let undo = [], redo = [];
const drafts = new Map();
const completed = new Set();
const openGroups = new Set();
let last = 1;
let shownAll = false;
let resetAt = 0;
let draggableId = null;
const puzzles = new Map();
const pending = new Set();
let listMode=false;

function readState(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function restoreAll() {
  const current=readState(NS);
  const data=current?.version===2 ? current : readState(LEGACY);
  if(!data || ![1,2].includes(data.version) || typeof data.tasks!=='object' || !data.tasks) return;
  const finished=new Set(Array.isArray(data.completedTaskIds) ? data.completedTaskIds : []);
  const needsReview=new Set(Array.isArray(data.needsReview) ? data.needsReview : []);
  last=tasks.find(t=>t.id===data.activeTaskId)?.number || 1;
  listMode=data.listMode===true;
  resetAt=Number.isSafeInteger(data.resetAt) ? data.resetAt : 0;
  for(const t of tasks) {
    const raw=data.tasks[t.id];
    if (!raw || typeof raw!=='object') continue;
    const fromStorage=data.version===1 ? {...raw,bankPoolIds:[]} : raw;
    const board=setup(t,allLines,shuffle,fromStorage);
    puzzles.set(t.number,board.puzzle);
    drafts.set(t.number,board.state);
    const valid=board.puzzle.assess(board.state.slots).kind==='ok';
    // Старий застосунок перевіряв лише синтаксис та залежності імен.
    // Залишаємо незмінений оригінал у старому сховищі для відновлення.
    if(finished.has(t.id) && (data.version===2 || valid)) completed.add(t.number);
    else if(finished.has(t.id) || needsReview.has(t.id)) pending.add(t.number);
  }
}
function saveAll() {
  drafts.set(task.number,puzzleState);
  const states={};
  for(const [n,draft] of drafts) {
    states[tasks[n-1].id]=serialize(puzzles.get(n),draft);
  }
  try {
    localStorage.setItem(NS,JSON.stringify({
      version:2,activeTaskId:task.id,listMode,resetAt,tasks:states,
      completedTaskIds:[...completed].map(n=>tasks[n-1].id),
      needsReview:[...pending].map(n=>tasks[n-1].id)
    }));
    storageOk=true;
  } catch {storageOk=false}
  $('storage').innerHTML=storageOk
    ? icon('save')+'<span>Прогрес на цьому пристрої</span>'
    : icon('warn')+'<span>Прогрес лише в цій вкладці</span>';
}

function drawNav() {
  const q = $('query').value.trim().toLocaleLowerCase('uk').replace(/^№\s*/,'');
  const oldNumber=q.match(/^#(\d+)$/);
  const count = completed.size;
  $('progress').value = count;
  $('percent').textContent = `${Math.round(count/tasks.length*100)}%`;
  $('done-text').textContent = `Виконано ${count} з ${tasks.length}`;
  $('reset-progress').disabled = !count && !pending.size && ![...drafts.values()].some(d=>d.slots.some(Boolean));
  const items = projects.map((name, g) => {
    const group = tasks.filter(t=>t.project===g);
    const visible = group.filter(t=>!q || (oldNumber ? t.legacyNumber===Number(oldNumber[1]) : /^\d+$/.test(q) ?
      (Number(q) === t.number || two(t.number).startsWith(q)) :
      `${t.title} ${name} ${t.prompt}`.toLocaleLowerCase('uk').includes(q)));
    if (!visible.length) return '';
    const expanded = !!q || openGroups.has(g);
    const n = group.filter(t=>completed.has(t.number)).length;
    const title = `<button class="group-name" type="button" data-group="${g}" aria-expanded="${expanded}" aria-controls="list-${g}">${icon(sections[g])}<span>${safe(name)}</span><small>${n}/${group.length}</small>${icon('down')}</button>`;
    const rows = visible.map(t=>{
      const active = t.number===task.number;
      const done = completed.has(t.number);
      const started = !done && drafts.get(t.number)?.slots.some(Boolean);
      const status = done ? 'виконано' : started ? 'розпочато' : 'не виконано';
      return `<li><button type="button" class="nav-task${done?' done':''}${started?' started':''}" data-task="${t.number}" aria-label="${t.number}. ${safe(t.title)}, ${status}" ${active?'aria-current="step"':''}><span class="num">${two(t.number)}</span><span>${safe(t.title)}</span><span class="mark">${done?icon('check'):''}</span></button></li>`;
    }).join('');
    return `<section class="group" data-theme="${g}">${title}<ol id="list-${g}" ${expanded?'':'hidden'}>${rows}</ol></section>`;
  }).join('');
  const scroll = $('catalog').scrollTop;
  const currentFocus = document.activeElement?.dataset.task;
  $('catalog').innerHTML = items || '<p class="no-match">Завдань не знайдено. Спробуй інший номер або назву.</p>';
  $('catalog').scrollTop = scroll;
  if (currentFocus) focusHere($('catalog').querySelector(`[data-task="${currentFocus}"]`));
}

function keepVisible() {
  const current = $('catalog').querySelector('[aria-current]');
  if (!current) return;
  const bounds = $('catalog').getBoundingClientRect();
  const row = current.getBoundingClientRect();
  if (row.bottom > bounds.bottom || row.top < bounds.top) {
    $('catalog').scrollTop += row.top - bounds.top - bounds.height * .36;
  }
}
function setNav(show) {
  navOpen = show;
  if (!narrow.matches) navDesktop = show;
  document.body.classList.toggle('nav-open',show);
  $('sidebar').inert = !show;
  $('scrim').hidden = !show || !narrow.matches;
  $('toggle-list').setAttribute('aria-expanded',String(show));
  if (narrow.matches) {
    $('workspace').inert = show;
    document.querySelector('.top-inner').inert = show;
  } else {
    $('workspace').inert = document.querySelector('.top-inner').inert = false;
  }
  if (show) {
    keepVisible();
    if (narrow.matches) focusHere($('hide-list'));
  }
}
function closeSearch() {
  $('query').value = '';
  $('search-wrap').hidden = true;
  $('search-btn').setAttribute('aria-expanded','false');
}
function search() {
  setNav(true);
  $('search-wrap').hidden = false;
  $('search-btn').setAttribute('aria-expanded','true');
  $('query').focus();
  $('query').select();
}
function fromHash() {
  const old=location.hash.match(/^#old-(\d+)$/);
  if(old) return tasks.find(t=>t.legacyNumber===Number(old[1]))?.number || null;
  const found = location.hash.match(/^#(?:task-)?(\d+)$/);
  return found && tasks[Number(found[1])-1] ? Number(found[1]) : null;
}
function go(number, user=true, persist=true) {
  if (!Number.isInteger(number) || !tasks[number-1]) return;
  clearTimeout(toastTimer);
  $('toast').hidden=true;
  task = tasks[number-1];
  if(!puzzles.has(number)) {
    const board=setup(task,allLines,shuffle);
    puzzles.set(number,board.puzzle);
    drafts.set(number,board.state);
  }
  puzzle=puzzles.get(number);
  puzzleState=drafts.get(number);
  picked = null;
  feedback = null;
  solved = completed.has(number) && puzzle.assess(puzzleState.slots).kind==='ok';
  cursor = puzzleState.slots.findIndex(slot=>!slot);
  undo=[]; redo=[];
  closeSearch();
  openGroups.add(task.project);
  document.body.dataset.project = task.project;
  $('title').textContent = task.title;
  $('chapter').innerHTML = icon(sections[task.project]) + safe(projects[task.project]);
  $('goal').textContent = task.prompt;
  $('current').textContent = two(number);
  $('exercise-number').textContent = 'Завдання ' + two(number);
  $('prev').disabled = number === 1;
  $('next').disabled = number === tasks.length;
  document.title = `${two(number)}. ${task.title} · CodeConstruct · Основи Python`;
  $('filename').innerHTML = `${icon('file')} main_fixed.py <span>·</span> Python`;
  if (user && fromHash() !== number) {
    try { history.pushState(null, '', '#task-'+number); } catch { location.hash = 'task-'+number; }
  }
  if (narrow.matches) setNav(false);
  $('workspace').scrollTop = 0;
  if (persist) saveAll();
  drawNav();
  keepVisible();
  render();
  if (user) focusHere($('title'));
}
function updateJump() {
  if (!stacked.matches || !puzzleState) return;
  const jump=$('jump');
  const view=$('workspace').getBoundingClientRect();
  const bank=document.querySelector('.bank').getBoundingClientRect();
  const editor=document.querySelector('.editor').getBoundingClientRect();
  const bottom=editorFooter.getBoundingClientRect().top;
  const toCode=editor.top<view.top-8 && (bank.top<view.top+(bottom-view.top)*.56 || bank.bottom<=bottom+4);
  const count=puzzleState.slots.filter(Boolean).length;
  const label=toCode ? `Код ${count}/${puzzle.total}` : 'Блоки';
  if (jump.textContent===label && jump.hasAttribute("aria-label")) return;
  jump.classList.toggle('to-code',toCode);
  jump.setAttribute('aria-controls',toCode?'slots':'bank');
  jump.setAttribute('aria-label',toCode?`До коду. Заповнено ${count} із ${puzzle.total}`:'До блоків коду');
  jump.innerHTML=icon('arrow')+label;
}
$('workspace').addEventListener('scroll',updateJump,{passive:true});
$('jump').onclick=()=>{
  const toCode=$('jump').classList.contains('to-code');
  const target=document.querySelector(toCode?'.editor':'.bank');
  target.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
};
function resize() {
  const holder = stacked.matches ? $('mobile-actions') : document.querySelector('.editor');
  if (editorFooter.parentElement !== holder) holder.append(editorFooter);
  setNav(narrow.matches ? false : navDesktop);
  updateJump();
}

function slotControl(name, title, i, disabled = false) {
  return `<button type="button" class="slot-tool" data-act="${name}" data-pos="${i}" title="${title}" aria-label="${title}, рядок ${i+1}" ${disabled?'disabled':''}>${icon(name)}</button>`;
}
function renderEditor() {
  const {slots} = puzzleState;
  const error = feedback?.kind !== 'ok' ? feedback?.at : -1;
  const count = slots.filter(Boolean).length;
  $('placed').textContent = `${count}/${puzzle.total}`;
  $('slots').innerHTML = slots.map((cell, i)=>{
    const isTarget = cursor === i && picked === null && !cell;
    const selected = picked === i;
    const rowClass = ['slot',cell?'filled':'empty',isTarget?'target':'', selected?'picked':'',error===i?'invalid':''].join(' ');
    const contents = cell ? puzzle.rows[cell.id].text : '';
    const label = `Рядок ${i+1}. ` + (cell? `Відступ ${cell.indent}. ${contents}`:isTarget?'Сюди додасться блок':'Вибрати місце');
    const code = cell
      ? `<span class="prefix" aria-hidden="true">${'<b></b>'.repeat(cell.indent)}</span><code>${highlightPythonLine(contents)}</code>`
      : `${icon('plus')}${isTarget?`<span>${i===0 && count===0?'Додай перший блок':'Наступний блок'}</span>`:''}`;
    const tools = cell? `<div class="row-tools">${slotControl('out','Зменшити відступ',i,!cell.indent)}${slotControl('in','Збільшити відступ',i,cell.indent>=puzzle.maxDepth)}${slotControl('close','Повернути блок',i)}</div>`:'';
    return `<li class="${rowClass}" data-row="${i}"><span class="line-num">${i+1}</span><div class="slot-box"><button type="button" class="slot-main" data-pos="${i}" aria-pressed="${selected||isTarget}" aria-label="${safe(label)}" ${cell?`draggable="true" data-block="${cell.id}"`:''}>${code}</button>${tools}</div></li>`;
  }).join('');
  $('slots').classList.toggle('correct',solved);
  $('undo').disabled = !undo.length;
  $('redo').disabled = !redo.length;
  $('reset').disabled = count===0;
  $('accomplished').hidden = !solved;
}
function renderBank() {
  const used = new Set(puzzleState.slots.filter(Boolean).map(slot=>slot.id));
  const ids = puzzleState.bank.filter(id=>!used.has(id));
  $('shuffle').disabled = ids.length<2;
  $('available').textContent = ids.length;

  $('bank-note').textContent = picked!==null ? 'Вибери інший рядок або блок для заміни.' :
    cursor<0 ? 'Усі рядки заповнено.' : `Обери ${puzzle.total} з ${puzzle.rows.length} блоків. Зайвих — ${extrasCount}.`;
  $('bank').innerHTML = ids.map(id=>{
    const text = puzzle.rows[id].text;
    return `<button type="button" class="code-block" draggable="true" data-block="${id}" aria-label="Додати блок ${safe(text)}"><span class="grip" aria-hidden="true"></span><code>${highlightPythonLine(text)}</code></button>`;
  }).join('');
  document.querySelector('.bank').classList.toggle('bank-complete',solved);
}
function successLabel() {
  if (completed.size===tasks.length && !shownAll) return 'Підсумок';
  return task.number===tasks.length && completed.size<tasks.length ? 'До пропущених' :
    task.number===tasks.length?'Підсумок':'Наступне';
}
function renderStatus() {
  const msg = $('feedback');
  msg.className = '';
  let content;
  if (feedback && feedback.kind !== 'ok') {
    msg.className = 'error';
    content = `${icon('warn')}<span><strong>Рядок ${feedback.at+1}.</strong> ${safe(feedback.text)}</span>`;
  } else if (solved) {
    msg.className = 'success';
    content = `${icon('check')}<strong>Правильно! Завдання виконано.</strong>`;
  } else if (picked !== null) {
    content = `${icon('tip')}<span>Рядок ${picked+1} вибрано. Натисни інший рядок, щоб перемістити блок.</span>`;
  } else if (pending.has(task.number)) {
    content = icon('tip')+'<span>Збережену відповідь відновлено. Перевір її ще раз за умовою.</span>';
  } else if (cursor < 0) {
    content = `${icon('tip')}<span>Усі блоки на місці? Перевір порядок і відступи.</span>`;
  } else {
    content = `${icon('tip')}<span>${puzzleState.slots.some(Boolean)? 'Стрілки змінюють відступ. Хрестик повертає блок.' : 'Натисни на блок або перетягни його в потрібний рядок.'}</span>`;
  }
  if (content!==msg.innerHTML) msg.innerHTML = content;
  $('check').innerHTML = solved ? `${successLabel()}${icon('arrow')}` : `${icon('play')}Перевірити`;
  $('hint').hidden = solved;
  $('example').innerHTML = solved ? icon('code')+'Розв’язок' : icon('terminal')+'Приклади';
}
function render() {
  renderEditor();
  renderBank();
  renderStatus();
  updateJump();
}
function toast(msg) {
  clearTimeout(toastTimer);
  $('toast').textContent = msg;
  $('toast').hidden = false;
  toastTimer = setTimeout(()=>{ $('toast').hidden=true; },2600);
}
function cloneBoard() {
  return {bank:puzzleState.bank.slice(),slots:puzzleState.slots.map(x=>x&&{...x})};
}
function changed(focusSelector, checked = false) {
  clearTimeout(toastTimer);
  $('toast').hidden=true;
  picked=null;
  cursor = puzzleState.slots.findIndex(x=>!x);
  feedback=null;
  solved=checked && completed.has(task.number) && puzzle.assess(puzzleState.slots).kind==='ok';
  saveAll();
  render();
  drawNav();
  if (focusSelector) {
    const control=document.querySelector(focusSelector);
    focusHere(control);
    reveal(control);
  }
}
function mutate(func, selector) {
  const before = cloneBoard();
  if (func()===false) return;
  undo.push(before);
  if (undo.length>90) undo.shift();
  redo=[];
  changed(selector);
}
function backOrForward(back) {
  const [source,dest] = back ? [undo,redo] : [redo,undo];
  if(!source.length) return;
  dest.push(cloneBoard());
  puzzleState=source.pop();
  changed(null,true);
}
function applyBlock(id, index, byKey=false) {
  if (index < 0 || index >= puzzle.total) {
    toast('Спочатку вибери рядок для заміни.');
    return;
  }
  mutate(()=>puzzle.place(puzzleState.slots,id,index),byKey?`[data-row="${index}"] .slot-main`:null);
}
function changeRow(action,index,byKey=false) {
  const slots=puzzleState.slots;
  if (!slots[index]) return;
  mutate(()=>{
    if (action==='close') { slots[index]=null; return; }
    const offset=clamp(slots[index].indent+(action==='in'?1:-1),0,puzzle.maxDepth);
    if(offset===slots[index].indent) return false;
    slots[index].indent=offset;
  }, byKey ? `[data-row="${index}"] .slot-main` : null);
}
function chooseSlot(pos, byKey=false) {
  if (picked!==null && picked!==pos) {
    applyBlock(puzzleState.slots[picked].id,pos,byKey);
    return;
  }
  picked = puzzleState.slots[pos] && picked!==pos ? pos : null;
  cursor = puzzleState.slots[pos]?puzzleState.slots.findIndex(slot=>!slot):pos;
  if(feedback?.kind==='gap') feedback=null;
  render();
  if(byKey) focusHere(document.querySelector(`[data-row="${pos}"] .slot-main`));
}
function reveal(el) {
  if (!el) return;
  const r=el.getBoundingClientRect(), view=$('workspace').getBoundingClientRect();
  const limit=stacked.matches ? editorFooter.getBoundingClientRect().top : view.bottom;
  if (r.top<view.top+4 || r.bottom>limit-8)
    el.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
}
function check() {
  if (solved) {
    if (completed.size===tasks.length && (!shownAll || task.number===tasks.length)) { finish(); return; }
    const next = task.number<tasks.length ? task.number+1 : tasks.find(t=>!completed.has(t.number))?.number;
    go(next);
    return;
  }
  const verdict = puzzle.assess(puzzleState.slots);
  feedback=verdict;
  picked=null;
  if(verdict.kind==='ok') {
    solved=true;
    completed.add(task.number);
    pending.delete(task.number);
    saveAll();
    drawNav();
    render();
    if (completed.size===tasks.length && !shownAll) { finish(); return; }
    reveal($('feedback'));
  } else {
    if (verdict.kind==='gap') cursor=verdict.at;
    render();
    reveal(document.querySelector(`[data-row="${verdict.at}"]`));
    if (stacked.matches || $('feedback').getBoundingClientRect().bottom > innerHeight)
      toast(`Рядок ${verdict.at+1}. ${verdict.text}`);
  }
}
function showDialog(title,body,footer='') {
  $('dialog-title').textContent=title;
  $('dialog-body').innerHTML=body;
  $('dialog-footer').innerHTML=footer;
  if (!$('modal').open) $('modal').showModal();
  $('dialog-body').scrollTop=0;
  focusHere($('close'));
}
function sourceURL() {
  const path=encodeURIComponent('Складність 1')+'/'+encodeURIComponent('Завдання '+task.source);
  return `https://github.com/ArTeGaS/CodeConstruct-webgame/blob/70216e96c87a39a2267a19671fceb3c009391d62/${path}/main_fixed.py`;
}
function examplesMarkup() {
  const context=task.context?`<p class="context">${safe(task.context)}</p>`:'';
  const numbers=task.examples.map((_,i)=>`<button type="button" class="case" data-case="${i}" aria-label="Приклад ${i+1}" aria-pressed="${!i}">${i+1}</button>`).join('');
  const selector=task.examples.length>1 ? `<div class="case-list" role="group" aria-label="Приклади"><span>Приклад</span>${numbers}</div>`:'';
  const bodies=task.examples.map(({input,output},index)=>{
    const prompts=input.map((v,i)=>`<span class="ask">${safe(task.questions[i])}</span>${v===''?'<kbd>Enter</kbd>':`<strong>${safe(v)}</strong>`}`).join('\n');
    const entry=prompts ? `<div class="terminal-label">${icon('keyboard')} Введення</div><pre class="input-value">${prompts}</pre>`:'';
    return `<section class="case-body" ${index?'hidden':''}>${entry}<div class="terminal-label">${icon('terminal')} ${task.source===13?'Можливий результат':'Результат'}</div><pre class="output-value">${safe(output)}</pre></section>`;
  }).join('');
  return `<div class="samples">${context}${selector}${bodies}</div>`;
}
$('dialog-body').addEventListener('click',e=>{
  const btn=e.target.closest('[data-case]');
  if(!btn) return;
  for(const b of document.querySelectorAll('.case')) b.setAttribute('aria-pressed',String(btn===b));
  document.querySelectorAll('.case-body').forEach((panel,i)=>{panel.hidden=i!==Number(btn.dataset.case)});
});
function showExample() {
  const info=examplesMarkup();
  if(!solved) {
    showDialog(task.title+' · '+two(task.number),info);
    return;
  }
  const text=puzzle.code(puzzleState.slots);
  const lines=text.split('\n').map(line=>{
    const content=line.trimStart();
    const lead=line.slice(0,line.length-content.length);
    return `<span class="preview-line"><span class="lead">${lead}</span><span>${highlightPythonLine(content)}</span></span>`;
  });
  const code=`<pre class="preview"><code>${lines.join('\n')}</code></pre>`;
  showDialog('Твій розв’язок',code+info,
    `<a class="quiet" rel="noreferrer" target="_blank" href="${sourceURL()}">Джерело ${icon('external')}</a><button class="primary" type="button" id="copy">${icon('copy')}Копіювати код</button>`);
  $('copy').onclick=async()=>{
    try {await navigator.clipboard.writeText(text);$('copy').innerHTML=icon('check')+'Скопійовано';}
    catch {
      const range=document.createRange();range.selectNodeContents(document.querySelector('.preview'));
      const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
      $('copy').textContent='Виділено для копіювання';
    }
  };
}
function showHelp() {
  showDialog('Як грати',`<ol class="instructions">
    <li><b>Прочитай умову.</b> Кнопка «Приклади» показує запити програми, введені значення та результат. Перемикай приклади за номерами. Позначка Enter означає порожній рядок.</li>
    <li><b>Збери код.</b> Натисни блок, щоб додати в підсвічене місце. Можна заздалегідь вибрати рядок або перетягнути блок. У кожному завданні 10 зайвих блоків.</li>
    <li><b>Виправ порядок.</b> Натисни два рядки, щоб поміняти їх місцями. Хрестик повертає блок. Відступи розставляй самостійно. Кожен крок стрілкою — чотири пробіли.</li>
    <li><b>Перевір себе.</b> Звір вибрані рядки, їхній порядок та відступи. Тренажер приймає перевірені варіанти перестановок. Python у браузері не запускається.</li>
    </ol><p class="fine">Прогрес зберігається в цьому браузері. Після успіху в меню «Розв’язок» можна скопіювати код і переглянути файл на GitHub. Для пошуку за старим номером введи його зі знаком #, наприклад #96.</p>`,
    '<button type="button" class="primary" data-dismiss>Зрозуміло</button>');
}
function shortcuts() {
  const pairs = [
    ['Пошук завдання', '/'],['Вибрати блок або рядок','Tab · Enter'],
    ['Відступ у виділеному рядку','←   →'],['Пересунути рядок','Alt + ↑ ↓'],
    ['Повернути блок','Delete'],['Скасувати дію','Ctrl + Z'],
    ['Повторити дію','Ctrl + Y'],['Перевірити код','Ctrl + Enter'],
    ['На весь екран','F'],['Скасувати вибір','Esc']
  ];
  showDialog('Клавіші',`<dl>${pairs.map(([cmd,key])=>`<div><dt>${cmd}</dt><dd><kbd>${key}</kbd></dd></div>`).join('')}</dl>`);
}
function finish() {
  shownAll=true;
  renderStatus();
  showDialog('Усі 42 завдання виконано!',`<div class="trophy">${icon('trophy')}</div><p>Від першого привітання до рекурсії — усі програми складено. Можеш повернутися до будь-якої з них і спробувати ще раз.</p>`,
    '<button type="button" class="primary" data-dismiss>До завдань</button>');
}
$('bank').addEventListener('click',e=>{
  const block=e.target.closest('.code-block');
  if (!block) return;
  const index = picked ?? cursor;
  const keyboard = e.detail===0;
  const anchor = block.closest('.bank');
  const before = anchor.getBoundingClientRect().top;
  const ordinal = Array.prototype.indexOf.call($('bank').children, block);
  applyBlock(+block.dataset.block,index);
  if (keyboard && index >= 0) {
    const options=$('bank').children;
    const next=cursor<0 ? $('check') : options[Math.min(ordinal,options.length-1)];
    focusHere(next);
    reveal(next);
  } else if (stacked.matches && before < $('workspace').getBoundingClientRect().top+200) {
    $('workspace').scrollTop+=anchor.getBoundingClientRect().top-before;
  }
});
$('slots').addEventListener('click', e=>{
  const target=e.target.closest('[data-pos]');
  if (!target) return;
  if(target.dataset.act) changeRow(target.dataset.act,+target.dataset.pos,e.detail===0);
  else chooseSlot(+target.dataset.pos,e.detail===0);
});
$('board').addEventListener('dragstart',e=>{
  const block=e.target.closest('[data-block]');
  if (!block) return;
  draggableId=Number(block.dataset.block);
  e.dataTransfer.effectAllowed='move';
  e.dataTransfer.setData('text/plain',String(draggableId));
  block.classList.add('dragging');
});
function dropZone(target) {
  return target.closest('[data-row]') || (target.closest('.bank') && puzzleState.slots.some(x=>x?.id===draggableId) ? document.querySelector('.bank') : null);
}
function endDrag() {
  draggableId=null;
  document.querySelectorAll('.over,.dragging').forEach(el=>el.classList.remove('over','dragging'));
}
$('board').addEventListener('dragover',e=>{
  if (draggableId===null) return;
  const zone=dropZone(e.target);
  document.querySelectorAll('.over').forEach(el=>{if(el!==zone) el.classList.remove('over');});
  if(!zone) return;
  e.preventDefault();
  e.dataTransfer.dropEffect='move';
  zone.classList.add('over');
});
$('board').addEventListener('drop',e=>{
  if(draggableId===null) return;
  e.preventDefault();
  const zone=dropZone(e.target);
  if(zone?.dataset.row!==undefined) applyBlock(draggableId,+zone.dataset.row);
  else if(zone) changeRow('close',puzzleState.slots.findIndex(x=>x?.id===draggableId));
  endDrag();
});
document.addEventListener('dragend',endDrag);
$('check').onclick=check;
$('undo').onclick=()=>backOrForward(true);
$('redo').onclick=()=>backOrForward(false);
$('reset').onclick=()=>mutate(()=>{puzzleState.slots.fill(null);});

function restart(fromOtherTab=false) {
  if ($('modal').open) $('modal').close();
  endDrag();
  completed.clear();
  pending.clear();
  drafts.clear();
  puzzles.clear();
  openGroups.clear();
  shownAll=false;
  last=1;
  $('catalog').scrollTop=0;
  // Зберігаємо порожній стан v2. Видалення ключа повторно імпортувало б старі відповіді.
  if (fromOtherTab) {
    restoreAll();
    displayBank();
  } else resetAt=Date.now();
  go(last,true,!fromOtherTab);
  toast(fromOtherTab ? 'Прогрес скинуто в іншій вкладці.' :
    storageOk ? 'Прогрес скинуто до 0%.' : 'Прогрес скинуто лише в цій вкладці.');
}
$('reset-progress').onclick=()=>{
  const where=storageOk?'у цьому браузері':'у цій вкладці';
  showDialog('Скинути прогрес?',
    `<p>Виконано ${completed.size} з ${tasks.length} завдань (${$('percent').textContent}).</p>
     <p class="reset-details">Усі позначки про виконання й чернетки ${where} буде видалено. Гра почнеться з першого завдання.</p>`,
    '<button type="button" class="quiet" data-dismiss>Скасувати</button><button type="button" class="primary" id="confirm-reset">Скинути</button>');
  $('confirm-reset').onclick=()=>restart();
  focusHere($('dialog-footer').querySelector('[data-dismiss]'));
};
// Друга відкрита вкладка не повинна записати старий прогрес поверх скинутого.
window.addEventListener('storage',e=>{
  if (e.key!==NS || !e.newValue) return;
  const saved=readState(NS);
  if (saved?.version===2 && Number.isSafeInteger(saved.resetAt) && saved.resetAt>0 && saved.resetAt!==resetAt) restart(true);
});
function displayBank() {
  const list=$('density');
  $('bank').classList.toggle('as-list',listMode);
  const title=listMode?'Показати блоки сіткою':'Показати блоки списком';
  list.title=title;
  list.setAttribute('aria-label',title);
  list.setAttribute('aria-pressed',String(listMode));
  list.innerHTML=icon(listMode?'grid':'list');
}
$('density').onclick=()=>{
  listMode=!listMode;
  displayBank();
  saveAll();
};
$('shuffle').onclick=()=>{
  const used=new Set(puzzleState.slots.filter(Boolean).map(s=>s.id));
  const ids=puzzleState.bank.filter(id=>!used.has(id));
  if (ids.length<2) return;
  const mixed=shuffle(ids);
  if(mixed.every((v,i)=>v===ids[i])) mixed.push(mixed.shift());
  let i=0;
  puzzleState.bank=puzzleState.bank.map(id=>used.has(id)?id:mixed[i++]);
  saveAll();
  renderBank();
};
$('prev').onclick=()=>go(task.number-1);
$('next').onclick=()=>go(task.number+1);
$('toggle-list').onclick=()=>setNav(!navOpen);
$('scrim').onclick=$('hide-list').onclick=()=>{setNav(false); focusHere($('toggle-list'));};
$('search-btn').onclick=()=>{
  if($('search-wrap').hidden) search();
  else {closeSearch(); drawNav(); keepVisible();}
};
$('query').oninput=drawNav;
$('query').onkeydown=e=>{
  if(e.key==='Enter') {
    const found=$('catalog').querySelector('.nav-task');
    if(found) go(Number(found.dataset.task));
  }
};
$('catalog').onclick=e=>{
  const item=e.target.closest('[data-task]');
  if (item) go(+item.dataset.task);
  const head=e.target.closest('[data-group]');
  if (!head) return;
  const group=Number(head.dataset.group);
  if ($('query').value) { closeSearch();openGroups.add(group); }
  if(openGroups.has(group)) openGroups.delete(group); else openGroups.add(group);
  drawNav();
  focusHere($('catalog').querySelector(`[data-group="${group}"]`));
};
$('example').onclick=showExample;
$('hint').onclick=()=>showDialog('Підказка · '+two(task.number),`<div class="tip-card">${icon('bulb')}<p>${safe(task.hint)}</p></div>${task.context?`<p class="fine">${safe(task.context)}</p>`:''}`, '<button type="button" class="primary" data-dismiss>До коду</button>');
$('how').onclick=showHelp;
$('keys').onclick=shortcuts;
$('close').onclick=()=>$('modal').close();
$('modal').onclick=e=>{
  if (e.target.closest('[data-dismiss]')) $('modal').close();
  if (e.target===$('modal')) {
    const r=$('modal').getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) $('modal').close();
  }
};
function fullscreen() {
  if(!document.fullscreenEnabled) {toast('Браузер не підтримує повноекранний режим.');return;}
  const change = document.fullscreenElement? document.exitFullscreen() : document.documentElement.requestFullscreen();
  change.catch(()=>toast('Не вдалося змінити режим екрана.'));
}
$('fullscreen').onclick=fullscreen;
$('fullscreen').hidden=!document.fullscreenEnabled;
document.addEventListener('fullscreenchange',()=>{
  const full=!!document.fullscreenElement;
  $('fullscreen').innerHTML=icon(full?'contract':'expand');
  $('fullscreen').setAttribute('aria-label',full?'Вийти з повного екрана':'На весь екран');
  $('fullscreen').title=$('fullscreen').getAttribute('aria-label')+' (F)';
});
document.addEventListener('keydown',e=>{
  if($('modal').open||e.isComposing) return;
  if (e.key==='Escape') {
    if (!$('search-wrap').hidden) {closeSearch();drawNav();keepVisible();focusHere($('search-btn'));}
    else if (narrow.matches && navOpen) $('hide-list').click();
    else if (picked!==null) {picked=null;render();}
    return;
  }
  if(e.target instanceof HTMLInputElement || e.repeat && !e.key.startsWith('Arrow')) return;
  if (e.code==='Slash' && !e.ctrlKey && !e.metaKey) {e.preventDefault();search();return;}
  if(narrow.matches&&navOpen) return;
  if(e.ctrlKey||e.metaKey) {
    if (e.code==='KeyZ'||e.code==='KeyY') {e.preventDefault();backOrForward(e.code==='KeyZ'&&!e.shiftKey);}
    else if(e.key==='Enter') {e.preventDefault();check();}
    return;
  }
  if(e.code==='KeyF'&&!e.altKey) {e.preventDefault();fullscreen();return;}
  const zone=e.target.closest('.slot-main');
  const pos = zone ? Number(zone.dataset.pos) : picked;
  if(pos===null || !puzzleState.slots[pos]) return;
  const act={ArrowRight:'in',ArrowLeft:'out',Delete:'close',Backspace:'close'}[e.key];
  if(act && !e.altKey) {e.preventDefault();changeRow(act,pos,true);}
  if(e.altKey && ['ArrowUp','ArrowDown'].includes(e.key)) {
    e.preventDefault();
    applyBlock(puzzleState.slots[pos].id,pos+(e.key==='ArrowUp'?-1:1),true);
  }
});
window.addEventListener('hashchange',()=>{
  const number=fromHash()||last;
  if(number!==task.number) {
    if($('modal').open) $('modal').close();
    go(number,false);
  }
});
narrow.addEventListener('change',resize);
stacked.addEventListener('change',resize);

window.render_game_to_text=()=>JSON.stringify({
  mode:'code-puzzle',activeTaskId:task.id,activeTaskIndex:task.number-1,completedTaskIds:[...completed].map(n=>tasks[n-1].id),
  filledSlots:puzzleState.slots.filter(Boolean).length,totalSlots:puzzle.total,
  number:task.number,title:task.title,project:projects[task.project],goal:task.prompt,completed:[...completed],
  cursor:cursor+1,picked:picked===null?null:picked+1, code:puzzle.code(puzzleState.slots),
  filled:puzzleState.slots.filter(Boolean).length, total:puzzle.total,
  bank:[...$('bank').querySelectorAll('code')].map(c=>c.textContent),
  solved, feedback:$('feedback').innerText, dialog:$('modal').open ? $('dialog-title').innerText : null
});
restoreAll();
displayBank();
go(fromHash() || last,false);
resize();
