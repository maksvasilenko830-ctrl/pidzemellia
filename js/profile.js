/* =====================================================================
   PROFILE (2.6): the player's permanent progress, kept apart from the run.
   localStorage 'pdz_profile' holds name, totals, every hero's record, bosses defeated, lands visited,
   run history, secrets, and the slots the codex (2.7), story scenes and relationships (2.8), trophies and
   achievements (3.0) fill in. The run itself (S, P) is never saved here; only its results are.
   Test runs (quick boss/land tests, the training arena) and duels never change campaign progress.
   Old saves are migrated once (dng_maxWon, dng_glyphs, dng_godslayer, pdz_seal) and left in place,
   because the code that wrote them still reads them.
   ===================================================================== */
const PROF_KEY='pdz_profile';
const PROF={d:null,run:null,dirty:false,saveT:0,listeners:[]};
function profDefault(){return {v:1,name:'Странник',created:Date.now(),
  stats:{runs:0,wins:0,deaths:0,kills:0,time:0,maxDiffWon:0,coopRuns:0,duelWins:0,duelLosses:0,finals:{}},
  heroes:{},bosses:{},lands:{},history:[],secrets:{glyphs:0,seal:false,firstgod:false,abyss:false},
  codex:{},scenes:{},rel:{},events:{},trophies:{},achievements:{},last:{cls:null},migrated:{}}}
/* fill fields a newer version expects without dropping anything an older one wrote */
function profMerge(dst,src){for(const k in src){const v=src[k];if(dst[k]===undefined)dst[k]=(v&&typeof v==='object')?JSON.parse(JSON.stringify(v)):v;else if(v&&typeof v==='object'&&!Array.isArray(v)&&dst[k]&&typeof dst[k]==='object'&&!Array.isArray(dst[k]))profMerge(dst[k],v)}return dst}
function profLS(k){try{return localStorage.getItem(k)}catch(e){return null}}
function profLoad(){let d=null;const raw=profLS(PROF_KEY);
  if(raw){try{d=JSON.parse(raw)}catch(e){try{localStorage.setItem(PROF_KEY+'_bad_'+Date.now(),raw)}catch(_){}d=null}}
  if(!d||typeof d!=='object')d=profDefault();
  profMerge(d,profDefault());
  /* one-time migration of the saves made before profiles existed */
  if(!d.migrated.v1){
    const mw=+profLS('dng_maxWon')||0;if(mw>d.stats.maxDiffWon)d.stats.maxDiffWon=mw;
    const gl=+profLS('dng_glyphs')||0;if(gl>d.secrets.glyphs)d.secrets.glyphs=gl;
    if(profLS('dng_godslayer')==='1'){d.secrets.firstgod=true;if(!d.bosses.firstgod)d.bosses.firstgod={n:1,first:null,diff:0,heroes:{},old:1}}
    if(profLS('pdz_seal')==='1'){d.secrets.seal=true;if(!d.bosses.cardinal)d.bosses.cardinal={n:1,first:null,diff:0,heroes:{},old:1}}
    d.migrated.v1=Date.now()}
  PROF.d=d;profSave(true);return d}
function profSave(now){PROF.dirty=true;if(now){PROF.dirty=false;try{localStorage.setItem(PROF_KEY,JSON.stringify(PROF.d))}catch(e){console.warn('profile save',e)}PROF.listeners.forEach(f=>{try{f()}catch(e){}})}}
setInterval(()=>{if(PROF.dirty)profSave(true)},4000);
window.addEventListener('beforeunload',()=>{if(PROF.dirty)profSave(true)});
function profGet(){return PROF.d||profLoad()}
function profName(){return (profGet().name||'Странник').slice(0,18)}
/* is this run allowed to change campaign progress? */
function profCounting(){if(!S||S.training||S.duel)return false;const q=window.QUICK;return !q||q==='coop'}
function profHero(cls){const h=profGet().heroes;return h[cls]||(h[cls]={runs:0,wins:0,kills:0,time:0,best:{stage:0,room:0},bosses:0})}
function profBest(h,st,rm){if(st>h.best.stage||(st===h.best.stage&&rm>h.best.room)){h.best.stage=st;h.best.room=rm}}
/* listeners for screens that show profile data (profile page, codex, lobby names) */
function profOnChange(f){PROF.listeners.push(f)}

/* ---------- hooks into the run ---------- */
{const _sg=startGame;startGame=function(cls,quick){try{
  if(PROF.run&&!PROF.run.done)profEndRun('quit');
  const counting=profCounting()&&!quick;PROF.run={cls,diff:S.diff||2,t0:Date.now(),kills:0,coop:!!S.coop,counting,done:false,bosses:[]};
  if(counting){const d=profGet();d.stats.runs++;if(S.coop)d.stats.coopRuns++;profHero(cls).runs++;d.last.cls=cls;profSave(true)}}catch(e){console.warn('profile start',e)}
  return _sg.apply(this,arguments)}}
{const _km=killMob;killMob=function(m,silent){const was=m&&m.dead;const r=_km.apply(this,arguments);try{if(!was&&!silent&&m&&!m.def.prop&&PROF.run&&PROF.run.counting&&!PROF.run.done)PROF.run.kills++}catch(e){}return r}}
{const _ba=buildArea;buildArea=function(w,d,kind,biome){const r=_ba.apply(this,arguments);try{if(PROF.run&&PROF.run.counting&&!PROF.run.done&&biome&&(kind==='room'||kind==='boss'||kind==='arena')){const L=profGet().lands;const e=L[biome]||(L[biome]={visits:0,first:Date.now()});e.visits++;profSave()}}catch(e){}return r}}
{const _bd=bossDead;bossDead=function(m){try{if(m&&m.def&&m.def.boss&&PROF.run&&PROF.run.counting&&!PROF.run.done&&!m._profDone){m._profDone=1;
    const d=profGet(),b=d.bosses[m.type]||(d.bosses[m.type]={n:0,first:null,diff:0,heroes:{}});b.n++;if(!b.first)b.first=Date.now();b.diff=Math.max(b.diff||0,S.diff||2);
    b.heroes[PROF.run.cls]=(b.heroes[PROF.run.cls]||0)+1;profHero(PROF.run.cls).bosses++;PROF.run.bosses.push(m.type);
    if(m.type==='cardinal')d.secrets.seal=true;if(m.type==='firstgod')d.secrets.firstgod=true;if(m.type==='voidlord')d.secrets.abyss=true;
    profSave(true);if(typeof profEvent==='function')profEvent('boss',{type:m.type,cls:PROF.run.cls})}}catch(e){console.warn('profile boss',e)}return _bd.apply(this,arguments)}}
{const _pd=playerDie;playerDie=function(){const was=P&&P.dead;const r=_pd.apply(this,arguments);try{if(!was&&P&&P.dead&&PROF.run&&PROF.run.counting&&!PROF.run.done){profGet().stats.deaths++;profSave()}}catch(e){}return r}}
function profEndRun(result){const R=PROF.run;if(!R||R.done)return;R.done=true;if(!R.counting)return;
  const d=profGet(),h=profHero(R.cls),sec=Math.round((Date.now()-R.t0)/1000),win=result==='win';
  d.stats.kills+=R.kills;d.stats.time+=sec;h.kills+=R.kills;h.time+=sec;
  if(win){d.stats.wins++;h.wins++;d.stats.maxDiffWon=Math.max(d.stats.maxDiffWon,R.diff);const f=S.final||(S.godWin?'firstgod':S.voidWin?'voidlord':'dragon');d.stats.finals[f]=(d.stats.finals[f]||0)+1;profBest(h,5,0)}
  else profBest(h,S.stage||1,S.room||0);
  d.history.unshift({t:Date.now(),cls:R.cls,diff:R.diff,coop:R.coop,res:result,stage:S.stage||1,room:S.room||0,lvl:P?P.lvl:1,kills:R.kills,time:sec,bosses:R.bosses.slice(0,6)});
  if(d.history.length>40)d.history.length=40;profSave(true)}
{const _go=gameOver;gameOver=function(win){const first=!S.over;const r=_go.apply(this,arguments);try{if(first)profEndRun(win?'win':'loss')}catch(e){console.warn('profile end',e)}return r}}
{const _tm=toMenu;toMenu=function(){try{if(PROF.run&&!PROF.run.done)profEndRun(S.over?'loss':'quit')}catch(e){}return _tm.apply(this,arguments)}}
if(typeof duelEndMatch==='function'){const _de=duelEndMatch;duelEndMatch=function(win){const r=_de.apply(this,arguments);try{const d=profGet();if(win)d.stats.duelWins++;else d.stats.duelLosses++;profSave(true)}catch(e){}return r}}
/* glyphs keep counting in the old key; mirror them into the profile */
setInterval(()=>{try{const gl=+profLS('dng_glyphs')||0,d=profGet();if(gl>d.secrets.glyphs){d.secrets.glyphs=gl;profSave()}}catch(e){}},5000);
profLoad();

/* ---------- the profile screen ---------- */
function profFmtTime(s){s=Math.round(s||0);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' ч '+m+' мин':m?m+' мин '+(s%60)+' с':s+' с'}
function profFmtDate(t){if(!t)return '—';const d=new Date(t);return d.toLocaleDateString('ru-RU',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}
function profDiffName(L){try{return diffInfo(L).n}catch(e){return 'Уровень '+L}}
const PROF_BOSS_ORDER=['treant','scorpion','bear3','hydra','ashlord','archon','leviathan','archangel','deadking','keeper','valdek','sleeper','dragon','voidlord','cardinal','firstgod'];
function profRender(){const el=document.getElementById('profBody');if(!el)return;const d=profGet(),s=d.stats;
  const card=(v,l)=>`<div class="pfStat"><b>${v}</b><span>${l}</span></div>`;
  const heroes=Object.keys(CLASSES).map(k=>{const c=CLASSES[k],h=d.heroes[k];const best=h&&h.best.stage?(h.best.stage>4?'прошёл игру':'этап '+h.best.stage+(h.best.room?', комн. '+h.best.room:'')):'ещё не играл';
    return `<div class="pfHero" style="--hc:${c.color}"><i></i><div><b>${c.name}</b><span>${h?h.runs+' забег'+(h.runs%10===1&&h.runs!==11?'':h.runs%10>=2&&h.runs%10<=4&&(h.runs<12||h.runs>14)?'а':'ов')+' · '+h.wins+' поб.':'—'}</span><span>${best}</span></div></div>`}).join('');
  const bosses=PROF_BOSS_ORDER.filter(k=>MOB[k]).map(k=>{const b=d.bosses[k];if(!b)return `<div class="pfBoss lock"><b>???</b><span>ещё не побеждён</span></div>`;
    return `<div class="pfBoss"><b>${(typeof RU_BOSS!=='undefined'&&RU_BOSS[k])||MOB[k].name}</b><span>побеждён ×${b.n}${b.diff?' · до «'+profDiffName(b.diff)+'»':''}</span><span>${b.old?'из прошлых версий':'впервые '+profFmtDate(b.first)}</span></div>`}).join('');
  const res={win:'Победа',loss:'Поражение',quit:'Вышел'};
  const hist=d.history.slice(0,12).map(r=>`<tr class="r-${r.res}"><td>${profFmtDate(r.t)}</td><td>${CLASSES[r.cls]?CLASSES[r.cls].name:r.cls}${r.coop?' 👥':''}</td><td>${profDiffName(r.diff)}</td><td>${res[r.res]||r.res}</td><td>${r.res==='win'?'финал':'этап '+r.stage+', комн. '+r.room}</td><td>${r.kills}</td><td>${profFmtTime(r.time)}</td></tr>`).join('');
  const sec=d.secrets;const nb=Object.keys(d.bosses).length;
  el.innerHTML=`<div class="pfTop"><label>Имя в лобби <input id="profName" maxlength="18" value="${(d.name||'').replace(/"/g,'&quot;')}"></label><span class="pfSince">Профиль с ${profFmtDate(d.created)}</span></div>
    <div class="pfStats">${card(s.runs,'забегов')}${card(s.wins,'побед')}${card(s.maxDiffWon?profDiffName(s.maxDiffWon):'—','высшая покорённая сложность')}${card(s.kills,'врагов побеждено')}${card(s.deaths,'смертей')}${card(profFmtTime(s.time),'в Подземелье')}${card(nb+' / '+PROF_BOSS_ORDER.length,'боссов побеждено')}${card(s.duelWins+' : '+s.duelLosses,'дуэли (победы : поражения)')}</div>
    <h3>Герои</h3><div class="pfHeroes">${heroes}</div>
    <h3>Боссы</h3><div class="pfBosses">${bosses}</div>
    <h3>Тайны</h3><div class="pfSecrets"><span class="${sec.glyphs?'on':''}">Найдено глифов: ${sec.glyphs}</span><span class="${sec.seal?'on':''}">Печать Кардинала: ${sec.seal?'сломана':'цела'}</span><span class="${sec.firstgod?'on':''}">Первый Бог: ${sec.firstgod?'побеждён':'ждёт в Сердце Земли'}</span><span class="${sec.abyss?'on':''}">Бездна: ${sec.abyss?'покорена':'не покорена'}</span></div>
    <h3>Последние забеги</h3>${hist?`<table class="pfHist"><tr><th>Когда</th><th>Герой</th><th>Сложность</th><th>Итог</th><th>Дошёл</th><th>Убийства</th><th>Время</th></tr>${hist}</table>`:'<p class="pfNone">Забегов ещё не было — история появится после первого.</p>'}
    <div class="pfDanger"><button class="btn" id="profReset">Сбросить профиль</button></div>`;
  const ni=document.getElementById('profName');ni.addEventListener('keydown',e=>e.stopPropagation());ni.addEventListener('change',()=>{const v=ni.value.trim().slice(0,18);profGet().name=v||'Странник';ni.value=profGet().name;profSave(true)});
  document.getElementById('profReset').onclick=()=>{if(!confirm('Сбросить весь прогресс профиля? Настройки и клавиши останутся.'))return;const name=profGet().name;PROF.d=profDefault();PROF.d.name=name;PROF.d.migrated.v1=Date.now();profSave(true);profRender()}}
(function(){const st=document.createElement('style');st.textContent=`
#profScr .box{width:min(980px,100%);max-height:92vh;overflow:auto}
#profBody h3{font:800 20px Cinzel,'Yeseva One',serif;color:var(--gold);margin:18px 0 8px;letter-spacing:.5px}
.pfTop{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.pfTop input{margin-left:8px;background:#1a1420;border:1px solid #6b5636;color:var(--ink);border-radius:8px;padding:7px 10px;font:600 15px Inter,sans-serif;width:200px}
.pfSince{opacity:.6;font-size:13px}
.pfStats{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:12px}
.pfStat{background:linear-gradient(160deg,#2a2030,#17121c);border:1px solid #4a3a2a;border-radius:10px;padding:10px 12px}
.pfStat b{display:block;font:800 22px Inter,sans-serif;color:#ffe2a0}.pfStat span{font-size:12.5px;opacity:.75}
.pfHeroes{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:8px}
.pfHero{display:flex;gap:10px;align-items:center;background:#1a1520;border:1px solid #3a2e40;border-radius:10px;padding:8px 10px}
.pfHero i{width:10px;align-self:stretch;border-radius:6px;background:var(--hc)}.pfHero b{display:block}.pfHero span{display:block;font-size:12.5px;opacity:.75}
.pfBosses{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:8px}
.pfBoss{background:linear-gradient(160deg,#2b1d1d,#16101a);border:1px solid #6b3a2a;border-radius:10px;padding:8px 10px}.pfBoss b{display:block;color:#ffc9a0}.pfBoss span{display:block;font-size:12.5px;opacity:.75}
.pfBoss.lock{filter:grayscale(1);opacity:.55;border-style:dashed}
.pfSecrets{display:flex;flex-wrap:wrap;gap:8px}.pfSecrets span{padding:6px 10px;border-radius:20px;border:1px solid #3a2e40;background:#17121c;font-size:13.5px;opacity:.7}.pfSecrets span.on{opacity:1;border-color:#b080ff;color:#e3d0ff}
.pfHist{width:100%;border-collapse:collapse;font-size:13.5px}.pfHist th{text-align:left;color:#c8b48a;font-weight:600;padding:5px 6px;border-bottom:1px solid #3a2e40}.pfHist td{padding:5px 6px;border-bottom:1px solid #241c2a}
.pfHist tr.r-win td:nth-child(4){color:#8fe08a}.pfHist tr.r-loss td:nth-child(4){color:#ff8a70}.pfHist tr.r-quit td:nth-child(4){color:#c0b0a0}
.pfNone{opacity:.7}.pfDanger{margin-top:18px;text-align:right}.pfDanger .btn{border-color:#7a2a2a;color:#ffb0a0}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='profScr';d.className='scr';d.innerHTML=`<div class="box" style="background:var(--panel);border:2px solid #6b5636;border-radius:14px;padding:20px">
    <div class="head" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="color:var(--gold);font-size:30px">Профиль</h2><button class="btn" id="profBack">← Меню</button></div><div id="profBody"></div></div>`;
  document.body.appendChild(d);document.getElementById('profBack').onclick=()=>{if(typeof menuGo==='function')menuGo('main');else{showScr('profScr',false);showScr('title',true)}}})();
function profOpen(){profRender();showScr('profScr',true)}
