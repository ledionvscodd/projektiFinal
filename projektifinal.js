const playersEl = document.getElementById('players');
const colsRange = document.getElementById('cols');
const teamScoreEl = document.getElementById('teamScore');
const resetBtn = document.getElementById('reset');
const add2Btn = document.getElementById('add2');
const add3Btn = document.getElementById('add3');
const gotoAboutBtn = document.getElementById('gotoAbout');

const STORAGE_KEY = 'basket_players_v1';

const players = [
  {id:1,name:'Jordan',position:'G',score:0},
  {id:2,name:'Bryant',position:'G',score:0},
  {id:3,name:'James',position:'F',score:0},
  {id:4,name:'Duncan',position:'C',score:0},
  {id:5,name:"O'Neal",position:'C',score:0},
  {id:6,name:'Curry',position:'G',score:0},
  {id:7,name:'Iverson',position:'G',score:0},
  {id:8,name:'Duncan2',position:'F',score:0},
  {id:9,name:'Pierce',position:'F',score:0},
  {id:10,name:'Nowitzki',position:'F',score:0},
  {id:11,name:'Wade',position:'G',score:0},
  {id:12,name:'Garnett',position:'F',score:0}
];

function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return;
    const data = JSON.parse(raw);
    data.forEach(d=>{
      const p = players.find(x=>x.id===d.id);
      if(p) p.score = d.score||0;
    });
  }catch(e){console.warn('loadState',e)}
}

function saveState(){
  try{localStorage.setItem(STORAGE_KEY, JSON.stringify(players));}catch(e){console.warn(e)}
}

function renderPlayers(){
  playersEl.innerHTML = players.map(p=>`
    <div class="player" data-id="${p.id}">
      <div class="avatar">${p.name.charAt(0)}</div>
      <div class="name">${p.name}</div>
      <div class="position">${p.position}</div>
      <div class="score" data-score>${p.score}</div>
    </div>
  `).join('');

  playersEl.querySelectorAll('.player').forEach(el=>{
    el.addEventListener('click',()=>updatePlayerScore(+el.dataset.id,2));
    el.addEventListener('dblclick',()=>updatePlayerScore(+el.dataset.id,3));
    el.addEventListener('contextmenu',e=>{
      e.preventDefault();
      const id = +el.dataset.id;
      const p = players.find(x=>x.id===id);
      if(p){p.score = Math.max(0,p.score-1); updateDomScore(id); updateTeamScore(); saveState(); highlightTopScorer();}
    });
  });

  updateTeamScore();
  highlightTopScorer();
}

function updateDomScore(id){
  const el = playersEl.querySelector(`.player[data-id="${id}"] [data-score]`);
  const p = players.find(x=>x.id===id);
  if(el && p) el.textContent = p.score;
}

function updatePlayerScore(id,points){
  const p = players.find(x=>x.id===id);
  if(!p) return;
  p.score += points;
  updateDomScore(id);
  updateTeamScore();
  saveState();
  highlightTopScorer();
}

function updateTeamScore(){
  const total = players.reduce((s,p)=>s+p.score,0);
  teamScoreEl.textContent = total;
}

function highlightTopScorer(){
  const max = Math.max(...players.map(p=>p.score));
  playersEl.querySelectorAll('.player').forEach(el=>{
    const id = +el.dataset.id;
    const p = players.find(x=>x.id===id);
    if(p && p.score===max && max>0){ el.style.border = '2px solid #ffd27a'; el.style.transform='translateY(-4px)'; }
    else { el.style.border='none'; el.style.transform='none'; }
  });
}

function randomPlayer(){
  const idx = Math.floor(Math.random()*players.length);
  return players[idx].id;
}

colsRange.addEventListener('input',e=>{
  const v = e.target.value;
  playersEl.style.setProperty('--cols', v);
  document.documentElement.style.setProperty('--cols', v);
});

resetBtn.addEventListener('click',()=>{
  players.forEach(p=>p.score=0);
  saveState();
  renderPlayers();
});

if(add2Btn) add2Btn.addEventListener('click',()=>updatePlayerScore(randomPlayer(),2));
if(add3Btn) add3Btn.addEventListener('click',()=>updatePlayerScore(randomPlayer(),3));

window.addEventListener('keydown',e=>{
  if(e.key==='2') updatePlayerScore(randomPlayer(),2);
  if(e.key==='3') updatePlayerScore(randomPlayer(),3);
});

if(gotoAboutBtn){
  gotoAboutBtn.addEventListener('click',()=>{
    const about = document.getElementById('about');
    if(about) about.scrollIntoView({behavior:'smooth',block:'start'});
  });
}

// initialize
loadState();
renderPlayers();

// auto-scroll to About on first load
setTimeout(()=>{
  const about = document.getElementById('about');
  if(about) about.scrollIntoView({behavior:'smooth', block:'start'});
}, 260);

// Arrow-key page scrolling: move viewport with Arrow keys (Shift for larger steps)
window.addEventListener('keydown', function(e){
  const tgt = e.target;
  const tag = tgt && tgt.tagName;
  const editable = tgt && tgt.isContentEditable;
  if(tag === 'INPUT' || tag === 'TEXTAREA' || editable) return; // don't intercept typing

  const step = e.shiftKey ? 240 : 80;
  switch(e.key){
    case 'ArrowDown':
      window.scrollBy({top: step, left: 0, behavior: 'smooth'});
      e.preventDefault();
      break;
    case 'ArrowUp':
      window.scrollBy({top: -step, left: 0, behavior: 'smooth'});
      e.preventDefault();
      break;
    case 'ArrowRight':
      window.scrollBy({top: 0, left: step, behavior: 'smooth'});
      e.preventDefault();
      break;
    case 'ArrowLeft':
      window.scrollBy({top: 0, left: -step, behavior: 'smooth'});
      e.preventDefault();
      break;
    default: break;
  }
});

// Formation mode: enable manual arranging of players
const formationBtn = document.getElementById('formationBtn');
const formationPanel = document.getElementById('formationPanel');
const closeFormation = document.getElementById('closeFormation');
const manualArrangeCheckbox = document.getElementById('manualArrange');

function enterFormationMode(){
  const court = document.querySelector('.court');
  if(!court) return;
  court.classList.add('formation');
  if(formationPanel) formationPanel.style.display = 'block';
  // position players absolutely relative to court
  const rect = court.getBoundingClientRect();
  document.querySelectorAll('.player').forEach(el=>{
    const r = el.getBoundingClientRect();
    el.style.position = 'absolute';
    el.style.left = (r.left - rect.left) + 'px';
    el.style.top = (r.top - rect.top) + 'px';
    el.style.width = '120px';
    el.style.margin = '0';
  });
}

function exitFormationMode(){
  const court = document.querySelector('.court');
  if(!court) return;
  court.classList.remove('formation');
  if(formationPanel) formationPanel.style.display = 'none';
  disablePlayerDragging();
  document.querySelectorAll('.player').forEach(el=>{
    el.style.position = '';
    el.style.left = '';
    el.style.top = '';
    el.style.width = '';
    el.style.margin = '';
  });
}

// Drag support
let _drag = null;
function enablePlayerDragging(){
  document.querySelectorAll('.player').forEach(el=> el.addEventListener('pointerdown', startDrag));
}
function disablePlayerDragging(){
  document.querySelectorAll('.player').forEach(el=> el.removeEventListener('pointerdown', startDrag));
}
function startDrag(e){
  if(!manualArrangeCheckbox || !manualArrangeCheckbox.checked) return;
  const el = e.currentTarget;
  e.preventDefault();
  _drag = {el, startX: e.clientX, startY: e.clientY, origLeft: parseFloat(el.style.left)||0, origTop: parseFloat(el.style.top)||0};
  try{ el.setPointerCapture(e.pointerId); }catch(_){ }
  window.addEventListener('pointermove', onDrag);
  window.addEventListener('pointerup', endDrag);
}
function onDrag(e){
  if(!_drag) return;
  const dx = e.clientX - _drag.startX;
  const dy = e.clientY - _drag.startY;
  _drag.el.style.left = (_drag.origLeft + dx) + 'px';
  _drag.el.style.top = (_drag.origTop + dy) + 'px';
}
function endDrag(e){
  if(!_drag) return;
  try{ _drag.el.releasePointerCapture(e.pointerId); }catch(_){ }
  window.removeEventListener('pointermove', onDrag);
  window.removeEventListener('pointerup', endDrag);
  _drag = null;
}

if(formationBtn) formationBtn.addEventListener('click', enterFormationMode);
if(closeFormation) closeFormation.addEventListener('click', exitFormationMode);
if(manualArrangeCheckbox) manualArrangeCheckbox.addEventListener('change', ()=>{
  if(manualArrangeCheckbox.checked) enablePlayerDragging(); else disablePlayerDragging();
});

// Apply a formation pattern like "1-3-1" or "2-3" to the first five players
function applyPresetFormation(pattern){
  if(!pattern) return;
  const court = document.querySelector('.court');
  if(!court) return;
  const rect = court.getBoundingClientRect();
  const playersOnCourt = playersEl.querySelectorAll('.player');
  if(!playersOnCourt || playersOnCourt.length===0) return;

  // parse pattern (numbers separated by '-')
  const parts = pattern.split('-').map(s=>parseInt(s,10)).filter(n=>!isNaN(n) && n>0);
  const total = parts.reduce((a,b)=>a+b,0);
  const msg = document.getElementById('formationMsg');
  if(total !== 5){
    if(msg){ msg.textContent = 'Pattern must sum to 5 (e.g. 1-3-1 or 2-3).'; msg.style.display='block'; }
    return;
  }
  if(msg){ msg.style.display='none'; }

  // build positions: for each group -> spread horizontally, groups stacked vertically
  const groups = parts;
  const groupCount = groups.length;
  const positions = [];
  groups.forEach((count, gIdx)=>{
    const y = rect.height * ((gIdx+1) / (groupCount+1));
    for(let i=0;i<count;i++){
      const x = rect.width * ((i+1) / (count+1));
      positions.push({x,y});
    }
  });

  // apply positions to first 5 player elements
  for(let i=0;i<5;i++){
    const el = playersOnCourt[i];
    if(!el) continue;
    const pos = positions[i];
    el.style.left = (pos.x - el.offsetWidth/2) + 'px';
    el.style.top = (pos.y - el.offsetHeight/2) + 'px';
  }
}

const applyFormationBtn = document.getElementById('applyFormation');
const formationPatternInput = document.getElementById('formationPattern');
if(applyFormationBtn && formationPatternInput){
  applyFormationBtn.addEventListener('click', ()=>{
    const val = formationPatternInput.value.trim();
    applyPresetFormation(val);
    // ensure formation mode active
    enterFormationMode();
  });
}
  