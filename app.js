(() => {
'use strict';

const Q = window.EXAM_QUESTIONS || [];
const FILES = window.EXAM_SOURCES || [];
const $ = s => document.querySelector(s);
const root = $('#screen');
const BASE_EXAMS = [
  {id:'ELE2026',name:'Electrical Engineering · 2026',tag:'OFFICIAL FINAL / CONSOLIDATED',symbol:'⚡',desc:'Model 1 and Model 2 are duplicate versions with shuffled options. One version of each question is kept.',theme:'lime'},
  {id:'ECE2026',name:'Electronics Engineering · 2026',tag:'OFFICIAL FINAL / MODEL 2',symbol:'◈',desc:'Electronics & Communications final, independently checked and digitized.',theme:'purple'},
  {id:'ELE2023',name:'Electrical Engineering · 2023',tag:'OFFICIAL FINAL / MODEL 1',symbol:'23',desc:'January 2023 Electrical exam, verified and digitized question by question.',theme:'lime'},
  {id:'ELE2024',name:'Electrical Engineering · 2024',tag:'OFFICIAL FINAL / MODEL 2',symbol:'24',desc:'January 2024 Electrical exam, with repeated problems consolidated.',theme:'purple'},
  {id:'MPE2026',name:'Mechanical Engineering · 2026',tag:'OFFICIAL FINAL / MODEL 1',symbol:'26',desc:'Mechanical Engineering final, corrected without relying on handwritten marks.',theme:'lime'}
];
const PARTS = [
  {id:'D',number:'01',label:'Differential Equations',short:'Differential',part:'Differential Equations & Laplace',summary:'ODEs, solution methods, Laplace transforms and applications.',icon:'∂',theme:'lime'},
  {id:'S',number:'02',label:'Several Variables',short:'Several',part:'Several Variables',summary:'Multivariable calculus, integrals and vector calculus.',icon:'∭',theme:'purple'},
  {id:'F',number:'03',label:'Full Exams',short:'Full',part:null,summary:'Complete original papers with both Differential and Several questions.',icon:'Σ',theme:'blue'}
];
// Full papers retain their original IDs so previously saved combined attempts are preserved.
// The two focused parts retain their own independent attempts and grading.
const EXAMS = BASE_EXAMS.flatMap(paper => PARTS.map(part => ({...paper,
  id:part.id==='F' ? paper.id : paper.id+'-'+part.id,
  paperId:paper.id,partId:part.id,part:part.part,
  name:paper.name+' · '+(part.id==='F'?'Full Exam':part.short),desc:paper.desc
})));
const DEFAULT_DURATION = 3 * 60 * 60 * 1000;
const ATTEMPT_KEY = 'normalone_exam_v2_'; // Preserve earlier attempts.
const TIMER_KEY = 'normalone_timer_pref_';
const PAGE_KEY = 'normalone_question_page_size';
const THEME_KEY = 'normalone_color_theme';
let currentExam = null;
let attempt = null;
let atIndex = 0;
let timerInterval = null;
let view = 'home';
let reviewFilter = 'all';
let timerContext = null;
let selectedPart = 'D';

function esc(s) { return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'); }
function setMath(el, str) { el.textContent = str; }
function math() { if (window.MathJax?.typesetPromise) MathJax.typesetPromise([root]).catch(console.warn); }
function read(id) { try { return JSON.parse(localStorage.getItem(ATTEMPT_KEY + id) || 'null'); } catch { return null; } }
function store() { if (attempt) { try { localStorage.setItem(ATTEMPT_KEY + attempt.exam, JSON.stringify(attempt)); } catch (e) { console.warn(e); } } }
function shuffle(seed,n) { let x=seed>>>0; function rand(){x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;} const a=Array.from({length:n},(_,i)=>i); for(let i=n-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function hash(s) { let h=2166136261; for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);} return h>>>0; }
function examQ(exam) { const e=EXAMS.find(x=>x.id===exam); return e?.part ? Q.filter(q=>q.exam===e.paperId && q.part===e.part) : Q.filter(q=>q.exam===exam); }
function fmtTime(ms) { const secs=Math.max(0,Math.ceil(ms/1000)); return [Math.floor(secs/3600),Math.floor(secs%3600/60),secs%60].map(n=>String(n).padStart(2,'0')).join(':'); }
function getMarked(q) { return attempt.answers[q.id] ?? null; }
function attach(selector,handler) { document.querySelectorAll(selector).forEach(el=>el.addEventListener('click',handler)); }
function isExpired(saved) { return saved && !saved.submitted && saved.deadline != null && saved.deadline <= Date.now(); }
function isActive(saved) { return saved && !saved.submitted && (saved.deadline == null || saved.deadline > Date.now()); }
function durationLabel(ms) { return ms == null ? 'No time limit' : fmtTime(ms); }
function initialPageSize(total) { let size=Number(localStorage.getItem(PAGE_KEY) || 1); return Number.isFinite(size) ? Math.max(1, Math.min(Math.floor(size),total)) : 1; }
function applyTheme(mode) {
  const theme=mode==='dark'?'dark':'light';
  document.documentElement.dataset.theme=theme;
  const button=$('#themeToggle');
  if(button){
    button.setAttribute('aria-label',`Switch to ${theme==='light'?'dark':'light'} mode`);
    button.setAttribute('aria-pressed',String(theme==='dark'));
    const icon=button.querySelector('.theme-icon');
    const label=button.querySelector('.theme-label');
    if(icon) icon.textContent=theme==='light'?'☾':'☀';
    if(label) label.textContent=theme==='light'?'Dark mode':'Light mode';
  }
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta) meta.content=theme==='light'?'#ffffff':'#090f1e';
}
function toggleTheme(){
  const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
  try{localStorage.setItem(THEME_KEY,next);}catch{}
  applyTheme(next);
}

function home() {
  view='home'; clearInterval(timerInterval); currentExam=null; attempt=null;
  const part=PARTS.find(p=>p.id===selectedPart)||PARTS[0];
  const papers=EXAMS.filter(ex=>ex.partId===part.id);
  const byPart=Object.fromEntries(PARTS.map(p=>[p.id,p.id==='F'?Q.length:Q.filter(q=>q.part===p.part).length]));
  root.innerHTML=`
  <div class="eyebrow">NORMAL ONE / MATHEMATICS III</div>
  <section class="hero"><div><h1>Practice each part. <em>Master the full exam.</em></h1><p>Study Differential or Several Variables separately, or choose Full Exams to take the complete original paper with both subjects. Each exam has its own timer, saved answers and score.</p></div><div class="hero-mark">∂ ∭</div></section>
  <div class="section-title"><h2>Choose your exam section</h2><span>Two focused parts + complete exam papers</span></div>
  <div class="part-switch" role="group" aria-label="Choose Math 3 exam section">${PARTS.map(p=>`<button type="button" class="part-card ${p.theme} ${p.id===selectedPart?'chosen':''}" data-part="${p.id}" aria-pressed="${p.id===selectedPart}"><span class="part-num">${p.id==='F'?'FULL PAPER / BOTH PARTS':'PART '+p.number}</span><span class="part-main"><b class="part-icon">${p.icon}</b><strong>${esc(p.label)}</strong></span><span class="part-details">${esc(p.summary)}</span><span class="part-footer"><span>${byPart[p.id]} questions across ${BASE_EXAMS.length} papers</span><span>${p.id===selectedPart?'✓ Selected':'Select →'}</span></span></button>`).join('')}</div>
  <div class="section-title"><div><div class="eyebrow part-selected-label">${part.id==='F'?'COMPLETE PAPERS':'PART '+part.number}</div><h2>${esc(part.label)} · ${part.id==='F'?'Original exam papers':'Exam papers'}</h2></div><span>${byPart[part.id]} questions total · ${papers.length} papers</span></div>
  <div class="exam-grid">${papers.map(ex=>{const n=examQ(ex.id).length,saved=read(ex.id);return `<article class="exam-card ${ex.theme==='purple'?'purple':''}"><div class="exam-upper"><div class="exam-symbol">${ex.symbol}</div><div class="pill ${ex.theme==='purple'?'purple':''}">${esc(ex.tag)}</div></div><h3>${esc(ex.name.replace(' · '+(part.id==='F'?'Full Exam':part.short),''))}</h3><p class="exam-desc">${esc(ex.desc)}</p><div class="card-bottom"><div class="metrics"><span><b>${n}</b> ${part.id==='F'?'total questions':esc(part.short)+' questions'}</span><span><b>Custom</b> timer</span></div><button class="btn primary" data-start="${ex.id}">${saved?.submitted?'View results →':isActive(saved)?'Resume →':'Set up exam →'}</button></div></article>`}).join('')}</div>
  <div class="info-grid"><div class="info-card"><h3>Flexible exam practice</h3><p>Choose either subject on its own or take a full paper containing both. Set a custom timer or no time limit, select questions per page, copy questions, and review your score after submitting.</p></div><div class="info-card"><h3>One verified question bank</h3><p>${Q.length} unique questions across the original papers: ${byPart.D} Differential questions and ${byPart.S} Several Variables questions. Full Exams reuse those questions without duplicating them in the bank.</p></div></div>
  <details class="archive info-card"><summary>Open original source PDFs (${FILES.length} files)</summary><ul>${FILES.map(f=>`<li><a href="${encodeURI(f.path)}" target="_blank" rel="noopener">↗ ${esc(f.name)}</a></li>`).join('')}</ul><p class="notice">Handwritten answer marks in the PDFs are not used as the grading key.</p></details>`;
  attach('[data-part]',e=>{selectedPart=e.currentTarget.dataset.part;home();});
  attach('[data-start]',e=>{const id=e.currentTarget.dataset.start,saved=read(id);if(saved?.submitted){attempt=saved;currentExam=id;selectedPart=EXAMS.find(ex=>ex.id===id)?.partId||selectedPart;renderResult();}else if(isActive(saved))resume(id,saved);else openTimerSettings(id,'new');});
}

// New attempts start with a configurable timer, and existing attempts retain their deadline.
function createAttempt(exam,durationMs) {
  clearInterval(timerInterval);
  const stamp=Date.now(),order=examQ(exam).map(q=>q.id),perms=Object.fromEntries(order.map(id=>[id,shuffle(hash(id+'_'+stamp),4)]));
  attempt={exam,createdAt:stamp,deadline:durationMs==null?null:stamp+durationMs,durationMs,submitted:null,answers:{},order,perms,pageSize:initialPageSize(order.length)};
  currentExam=exam; selectedPart=EXAMS.find(e=>e.id===exam)?.partId||selectedPart; atIndex=0; reviewFilter='all'; store();
  enterExam();
}
function resume(exam,saved) {
  clearInterval(timerInterval); attempt=saved; currentExam=exam; selectedPart=EXAMS.find(e=>e.id===exam)?.partId||selectedPart; atIndex=0; reviewFilter='all';
  if(!attempt.pageSize) attempt.pageSize=initialPageSize(attempt.order.length);
  enterExam();
}
function enterExam() {
  view='exam'; renderExam(); tickTimer(); timerInterval=setInterval(tickTimer,500);
}
function tickTimer() {
  if(!attempt || view!=='exam') return;
  const left=attempt.deadline == null ? null : attempt.deadline-Date.now();
  const clock=$('#clock'); if(clock) clock.textContent=left==null?'UNTIMED':fmtTime(left);
  $('#timerBox')?.classList.toggle('urgent',left!=null && left<15*60*1000);
  if(left!=null && left<=0) submit(true);
}

function timerPref(exam) {
  try { const val=JSON.parse(localStorage.getItem(TIMER_KEY+exam)); if(val && (val.durationMs===null || Number.isFinite(val.durationMs))) return val.durationMs; } catch {}
  return DEFAULT_DURATION;
}
function openTimerSettings(exam,mode) {
  timerContext={exam,mode};
  const adjusting=mode==='adjust';
  const defaultMs=adjusting ? (attempt.deadline==null?null:Math.max(1000,attempt.deadline-Date.now())) : timerPref(exam);
  const seconds=defaultMs==null?DEFAULT_DURATION/1000:Math.ceil(defaultMs/1000);
  $('#timerTitle').textContent=adjusting?'Change remaining time':'Choose your exam timer';
  $('#timerIntro').textContent=adjusting?'Set a new time remaining for this attempt. Your answers and progress will not change.':'Choose a duration before starting. The default is 3 hours, but you can use any hours, minutes and seconds, or study without a timer.';
  $('#timerHours').value=Math.floor(seconds/3600);
  $('#timerMinutes').value=Math.floor(seconds%3600/60);
  $('#timerSeconds').value=seconds%60;
  $('#timerUnlimited').checked=defaultMs==null;
  $('#timerError').textContent='';
  $('#timerConfirm').textContent=adjusting?'Save remaining time':'Start exam →';
  toggleTimerFields();
  $('#timerOverlay').classList.remove('hide');
}
function toggleTimerFields() {
  const off=$('#timerUnlimited').checked;
  document.querySelectorAll('.time-field input').forEach(el=>el.disabled=off);
  $('#timeInputs').classList.toggle('muted-time',off);
}
function closeTimerSettings() { $('#timerOverlay').classList.add('hide'); timerContext=null; }
function saveTimerSettings() {
  if(!timerContext) return;
  const unlimited=$('#timerUnlimited').checked;
  const raw=[$('#timerHours').value,$('#timerMinutes').value,$('#timerSeconds').value];
  const vals=raw.map(Number);
  if(!unlimited && (raw.some(v=>v==='') || vals.some(x=>!Number.isInteger(x)) || vals[0]<0 || vals[0]>9999 || vals[1]<0 || vals[1]>59 || vals[2]<0 || vals[2]>59 || vals.every(x=>x===0))) {
    $('#timerError').textContent='Enter a duration of at least 1 second (0–9999 hours, 0–59 minutes, 0–59 seconds), or select No time limit.';
    return;
  }
  const ms=unlimited?null:((vals[0]*3600)+(vals[1]*60)+vals[2])*1000;
  const {exam,mode}=timerContext;
  localStorage.setItem(TIMER_KEY+exam,JSON.stringify({durationMs:ms}));
  closeTimerSettings();
  if(mode==='adjust') {
    if(!attempt || view!=='exam') return;
    attempt.deadline=ms==null?null:Date.now()+ms;
    attempt.durationMs=ms;
    store(); renderExam(); tickTimer();
  } else createAttempt(exam,ms);
}

function getPageInfo() {
  const questions=attempt.order.map(id=>Q.find(q=>q.id===id)).filter(Boolean);
  const size=Math.min(questions.length,Math.max(1,Number(attempt.pageSize)||1));
  const page=Math.floor(atIndex/size);
  const first=page*size, last=Math.min(first+size,questions.length);
  return {questions,size,page,first,last,totalPages:Math.ceil(questions.length/size)};
}
function pagerHTML(p,kind) {
  return `<div class="page-nav"><span>Showing <strong>${p.first+1}–${p.last}</strong> of ${p.questions.length} · Page ${p.page+1} / ${p.totalPages}</span><div><button class="btn secondary" data-prev-page ${p.page===0?'disabled':''}>← Previous page</button><button class="btn primary" data-next-page>${p.page===p.totalPages-1?'Review & submit →':'Next page →'}</button></div></div>`;
}
function updateCounters() {
  if(!attempt || view!=='exam') return;
  const questions=attempt.order.map(id=>Q.find(q=>q.id===id)).filter(Boolean), answered=questions.filter(q=>getMarked(q)!==null).length;
  if($('#answeredCounter')) $('#answeredCounter').textContent=`${answered} / ${questions.length} answered`;
  if($('#progressBar')) $('#progressBar').style.width=`${100*answered/questions.length}%`;
  document.querySelectorAll('[data-nav]').forEach(button=>{const q=questions[+button.dataset.nav];button.classList.toggle('answered',getMarked(q)!==null);});
}

function buildQuestion(q,i) {
  const chosen=getMarked(q),perm=attempt.perms[q.id]||[0,1,2,3];
  const card=document.createElement('article'); card.className='question-card'; card.id='question-'+i;
  card.innerHTML=`<div class="q-meta"><div class="question-index">QUESTION ${String(i+1).padStart(2,'0')} / ${attempt.order.length}</div><div class="q-meta-right"><span class="topic-label">${esc(q.group)}</span><button class="btn outline copy-button" type="button" aria-label="Copy question ${i+1} and choices">⧉ Copy question</button></div></div><div class="question-text"></div><div class="option-set"></div><div class="q-bottom"><button class="btn outline clear-button" type="button">Clear choice</button><span class="tip mini-tip">Choose one answer (A–D)</span></div>`;
  setMath(card.querySelector('.question-text'),q.question);
  const choices=card.querySelector('.option-set');
  perm.forEach((originalIndex,screenIndex)=>{
    const bt=document.createElement('button');bt.className='option'+(chosen===originalIndex?' selected':'');bt.type='button';bt.dataset.choice=originalIndex;
    bt.setAttribute('aria-pressed',chosen===originalIndex?'true':'false');
    const letter=document.createElement('span');letter.className='letter';letter.textContent='ABCD'[screenIndex];
    const body=document.createElement('span');setMath(body,q.choices[originalIndex]);bt.append(letter,body);
    bt.addEventListener('click',()=>{attempt.answers[q.id]=originalIndex;store();refreshChoice(choices,originalIndex);updateCounters();});
    choices.append(bt);
  });
  card.querySelector('.clear-button').onclick=()=>{delete attempt.answers[q.id];store();refreshChoice(choices,null);updateCounters();};
  card.querySelector('.copy-button').onclick=e=>copyQuestion(q,i,e.currentTarget);
  return card;
}
function refreshChoice(choices,value) {
  choices.querySelectorAll('[data-choice]').forEach(bt=>{const selected=value!==null && Number(bt.dataset.choice)===value;bt.classList.toggle('selected',selected);bt.setAttribute('aria-pressed',String(selected));});
}
async function writeClipboard(value) {
  try { if(navigator.clipboard?.writeText){ await navigator.clipboard.writeText(value);return true; } } catch {}
  // Works on many local-file and older browser environments without Clipboard API.
  const field=document.createElement('textarea');field.value=value;field.style.cssText='position:fixed;left:-10000px;top:0;opacity:0;';document.body.append(field);field.select();
  let ok=false;try{ok=document.execCommand('copy');}catch{}field.remove();return ok;
}
function questionCopyText(q,i) {
  const perm=attempt.perms[q.id]||[0,1,2,3];
  return `Question ${i+1} — ${q.group}\n${q.question}\n\n${perm.map((originalIndex,screenIndex)=>`${'ABCD'[screenIndex]}. ${q.choices[originalIndex]}`).join('\n')}`;
}
async function copyQuestion(q,i,button) {
  const ok=await writeClipboard(questionCopyText(q,i));
  const original=button.textContent;button.textContent=ok?'✓ Copied!':'Copy not available';button.classList.toggle('copy-done',ok);
  setTimeout(()=>{if(button.isConnected){button.textContent=original;button.classList.remove('copy-done');}},1800);
}

function renderExam() {
  if(!attempt) return;
  view='exam';
  const e=EXAMS.find(x=>x.id===currentExam),p=getPageInfo();
  if(!p.questions.length){home();return;}
  const answered=p.questions.filter(q=>getMarked(q)!==null).length;
  root.innerHTML=`
    <div class="exam-banner"><div class="crumb"><button id="backHome">← Dashboard</button> / ${esc(e.name)}</div><div class="timer-controls"><button id="editTimer" class="btn outline edit-timer" title="Change the remaining time">⚙ Change timer</button><div class="timer" id="timerBox"><div><span class="timer-label">${attempt.deadline==null?'PRACTICE MODE':'TIME LEFT'}</span><span id="clock">${attempt.deadline==null?'UNTIMED':fmtTime(attempt.deadline-Date.now())}</span></div><span>◷</span></div></div></div>
    <div class="exam-head"><div><div class="eyebrow">${e.partId==='D'?'PART 01 / DIFFERENTIAL EQUATIONS':e.partId==='S'?'PART 02 / SEVERAL VARIABLES':'FULL EXAM / DIFFERENTIAL + SEVERAL'}</div><h1>${esc(e.name)}</h1><p>Choose your answers, copy a question, or change your page layout. Your score stays hidden until submission.</p></div><div class="small-tag" id="answeredCounter">${answered} / ${p.questions.length} answered</div></div>
    <div class="progress-outer"><div class="progress-inner" id="progressBar" style="width:${100*answered/p.questions.length}%"></div></div>
    <div class="question-toolbar"><div class="page-size-group"><label for="perPage">Questions per page</label><input id="perPage" type="number" min="1" max="${p.questions.length}" step="1" value="${p.size}" inputmode="numeric" aria-label="Questions per page"><button class="btn outline" id="showAll" type="button">Show all</button></div><span class="toolbar-note">Choose any number from 1 to ${p.questions.length}.</span></div>
    <div class="exam-layout"><div class="questions-area">${pagerHTML(p,'top')}<div id="questionStack" class="question-stack"></div>${pagerHTML(p,'bottom')}</div><aside class="palette"><h3>Question navigator</h3><p>Jump to any question or page</p><div class="palette-grid">${p.questions.map((q,i)=>`<button data-nav="${i}" title="Question ${i+1}" class="palette-num ${getMarked(q)!==null?'answered':''} ${i>=p.first&&i<p.last?'in-page':''} ${i===atIndex?'active':''}">${i+1}</button>`).join('')}</div><div class="legend"><span><b class="l-green"></b> Answered</span><span><b></b> Empty</span><span><b class="l-violet"></b> Current page</span></div><button id="submitExam" class="btn primary submit-btn">Submit exam →</button><p class="tip">Selections are saved locally. Countdown continues if you leave the tab. A no-limit practice session stays open until you submit.</p></aside></div>`;
  const stack=$('#questionStack');for(let i=p.first;i<p.last;i++) stack.append(buildQuestion(p.questions[i],i));
  $('#backHome').onclick=()=>showDialog('Leave the exam?','Your answers are saved. If a timer is active, it continues running while you are away.',home,'Leave exam');
  $('#editTimer').onclick=()=>openTimerSettings(currentExam,'adjust');
  $('#submitExam').onclick=askSubmit;
  $('#perPage').onchange=e=>{const raw=Number(e.currentTarget.value); if(!Number.isFinite(raw)){e.currentTarget.value=p.size;return;} const size=Math.max(1,Math.min(p.questions.length,Math.floor(raw)));attempt.pageSize=size;atIndex=Math.floor(atIndex/size)*size;localStorage.setItem(PAGE_KEY,String(size));store();renderExam();};
  $('#showAll').onclick=()=>{attempt.pageSize=p.questions.length;atIndex=0;localStorage.setItem(PAGE_KEY,String(p.questions.length));store();renderExam();};
  attach('[data-prev-page]',()=>{if(p.page>0){atIndex=(p.page-1)*p.size;renderExam();window.scrollTo({top:0,behavior:'instant'});}});
  attach('[data-next-page]',()=>{if(p.page<p.totalPages-1){atIndex=(p.page+1)*p.size;renderExam();window.scrollTo({top:0,behavior:'instant'});}else askSubmit();});
  attach('[data-nav]',e=>{atIndex=Number(e.currentTarget.dataset.nav);renderExam();const node=document.getElementById('question-'+atIndex);node?.scrollIntoView({behavior:'smooth',block:'center'});});
  math();tickTimer();
}

function showDialog(title,txt,yes,label) {
  $('#dialogTitle').textContent=title;$('#dialogText').textContent=txt;$('#acceptDialog').textContent=label||'Submit exam';
  $('#confirmOverlay').classList.remove('hide');
  $('#cancelDialog').onclick=()=>$('#confirmOverlay').classList.add('hide');
  $('#acceptDialog').onclick=()=>{$('#confirmOverlay').classList.add('hide');yes();};
}
function askSubmit() {
  const all=attempt.order.length,got=Object.keys(attempt.answers).length,missing=all-got;
  showDialog('Submit your exam?',missing?`You answered ${got} of ${all} questions. ${missing} are unanswered and will be marked incorrect. Submission ends this attempt.`:`All ${all} questions are answered. Your score and explanations will now become visible.`,()=>submit(false),'Submit & reveal score');
}
function submit(auto) {
  if(!attempt || attempt.submitted) return;
  attempt.submitted={at:Date.now(),auto:!!auto};store();clearInterval(timerInterval);renderResult();
}
function renderResult() {
  if(!attempt) return;view='results';clearInterval(timerInterval);
  const qs=attempt.order.map(id=>Q.find(q=>q.id===id)).filter(Boolean),total=qs.length;
  const correct=qs.filter(q=>getMarked(q)===q.answer).length,blank=qs.filter(q=>getMarked(q)===null).length,wrong=total-correct-blank,pct=Math.round(correct/total*100);
  const e=EXAMS.find(x=>x.id===attempt.exam),elapsed=Math.max(0,attempt.submitted.at-attempt.createdAt);
  root.innerHTML=`<div class="exam-banner"><div class="crumb"><button id="backHome">← Dashboard</button> / Exam results</div><span class="small-tag">Completed in ${fmtTime(elapsed)}</span></div><div class="eyebrow">YOUR ${e.partId==='D'?'DIFFERENTIAL':e.partId==='S'?'SEVERAL':'FULL-PAPER'} EXAM REPORT</div><div class="score-hero"><div class="score-ring" style="--p:${pct}%"><div class="score-number">${pct}%<small>FINAL SCORE</small></div></div><div class="result-info"><h1>${esc(e.name)}</h1><p>${attempt.submitted.auto?'Time expired — the exam was submitted automatically.':'You submitted your exam.'} The grading key is separate from handwritten answer markings in the original files.</p><div class="stat-row"><div class="stat good"><b>${correct}</b>Correct</div><div class="stat bad"><b>${wrong}</b>Wrong</div><div class="stat"><b>${blank}</b>Unanswered</div><div class="stat"><b>${total}</b>Total</div></div></div></div><div class="result-actions"><button class="btn secondary" id="backDash">← Dashboard</button><button class="btn primary" id="tryAgain">Start fresh attempt ↻</button></div><div class="section-title"><h2>Answer review</h2><span>Every answer includes its reasoning</span></div><div class="filterrow">${[['all','All'],['correct','Correct'],['wrong','Wrong'],['empty','Unanswered']].map(([v,label])=>`<button class="filter ${reviewFilter===v?'active':''}" data-filter="${v}">${label}</button>`).join('')}</div><div id="reviewGrid" class="review-grid"></div>`;
  $('#backHome').onclick=$('#backDash').onclick=home;
  $('#tryAgain').onclick=()=>showDialog('Start a new attempt?','Your previous result for this paper will be replaced, and you can set a new timer.',()=>openTimerSettings(currentExam,'new'),'Choose timer');
  attach('[data-filter]',ev=>{reviewFilter=ev.currentTarget.dataset.filter;renderResult();});
  const holder=$('#reviewGrid');
  qs.forEach((q,i)=>{
    const ans=getMarked(q),status=ans===null?'empty':ans===q.answer?'correct':'wrong';if(reviewFilter!=='all'&&status!==reviewFilter)return;
    const card=document.createElement('article');card.className='review';
    const top=document.createElement('div');top.className='review-top';top.innerHTML=`<span class="question-index">QUESTION ${String(i+1).padStart(2,'0')}</span><span class="status ${status}">${status==='correct'?'✓ CORRECT':status==='wrong'?'✕ WRONG':'– UNANSWERED'}</span>`;
    const stem=document.createElement('div');stem.className='review-q';setMath(stem,q.question);
    const copy=document.createElement('button');copy.className='btn outline copy-button review-copy';copy.textContent='⧉ Copy question';copy.onclick=()=>copyQuestion(q,i,copy);
    const options=document.createElement('div');options.className='review-choices';const perm=attempt.perms[q.id]||[0,1,2,3];
    perm.forEach((index,oi)=>{const d=document.createElement('div');d.className='review-choice'+(index===q.answer?' right':'')+(index===ans&&ans!==q.answer?' wrong':'');const l=document.createElement('b');l.textContent='ABCD'[oi]+'.';const t=document.createElement('span');setMath(t,q.choices[index]);const mark=document.createElement('span');mark.style.marginLeft='auto';mark.textContent=index===q.answer?'✓':index===ans?'✕':'';d.append(l,t,mark);options.append(d);});
    const why=document.createElement('div');why.className='review-explanation';const label=document.createElement('b');label.textContent='WHY THIS IS CORRECT  ';const desc=document.createElement('span');setMath(desc,q.explanation);why.append(label,desc);
    card.append(top,copy,stem,options,why);holder.append(card);
  });
  if(!holder.children.length) holder.innerHTML='<p style="color:var(--muted)">No questions in this filter.</p>';
  math();
}

$('#timerUnlimited').onchange=toggleTimerFields;
$('#timerCancel').onclick=closeTimerSettings;
$('#timerConfirm').onclick=saveTimerSettings;
$('#timerOverlay').addEventListener('click',e=>{if(e.target===$('#timerOverlay')) closeTimerSettings();});
window.addEventListener('beforeunload',store);
$('#brand').onclick=e=>{e.preventDefault();if(view==='exam')showDialog('Leave the exam?','Your answers are saved. An active timer will continue running.',home,'Leave exam');else home();};
function init() {
  applyTheme(document.documentElement.dataset.theme);
  $('#themeToggle').addEventListener('click',toggleTheme);
  EXAMS.forEach(ex=>{const x=read(ex.id);if(isExpired(x)){x.submitted={at:x.deadline,auto:true};localStorage.setItem(ATTEMPT_KEY+ex.id,JSON.stringify(x));}});
  home();
}
init();
})();
