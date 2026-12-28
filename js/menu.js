/* =====================================================================
   MAIN MENU (2.6): the game's hub. Play (solo / co-op / duel), Training arena, Profile, Settings
   (and the Codex from 2.7). Behind it a lit 3D stage with three real heroes in their idle animation,
   drifting camera, embers and fog; every few seconds a new trio steps in. Screens change with a
   comic-panel wipe. The old title buttons stay in the page (other modules attach to them) but hidden;
   the new buttons call the same flows.
   ===================================================================== */
const MENU={scr:'main',heroes:[],t:0,swapT:12,biome:null,lights:[],trio:[],seen:[],pickCls:null,from:null,wipeT:0};
const MENU_BIOMES=['crystal','celestial','ashen','dead','time','winter','blood','forest'];
const MENU_ICON={
  play:'<svg viewBox="0 0 24 24"><path d="M4 20l7-7M14 3l7 1 1 7-9 9-3-3 4-4-4-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M3 17l4 4" stroke="currentColor" stroke-width="2"/></svg>',
  train:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>',
  prof:'<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="3" fill="currentColor"/><path d="M7 17c1.2-2.4 2.8-3.4 5-3.4s3.8 1 5 3.4" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  set:'<svg viewBox="0 0 24 24"><path d="M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2"/></svg>',
  codex:'<svg viewBox="0 0 24 24"><path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6M20 4v14h-6" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  solo:'<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="3.5" fill="currentColor"/><path d="M5 21c.8-5 3.5-7.5 7-7.5s6.2 2.5 7 7.5" fill="currentColor"/></svg>',
  coop:'<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3" fill="currentColor"/><circle cx="16.5" cy="8" r="3" fill="currentColor"/><path d="M2 20c.6-4.2 2.8-6.3 6-6.3s5.4 2.1 6 6.3M10 20c.6-4.2 3.3-6.3 6.5-6.3s5 2.1 5.5 6.3" fill="currentColor"/></svg>',
  duel:'<svg viewBox="0 0 24 24"><path d="M3 3l10 10M21 3L11 13M5 15l4 4M19 15l-4 4M3 21l3-3M21 21l-3-3" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>'};

/* ---------- style ---------- */
(function(){const st=document.createElement('style');st.textContent=`
#title.mmain{background:linear-gradient(90deg,rgba(6,4,10,.94) 0%,rgba(8,6,12,.72) 30%,rgba(8,6,12,.08) 58%,rgba(0,0,0,0) 100%);align-items:stretch;justify-content:stretch;padding:0;flex-direction:row}
#title.mmain .tbox{display:none}
#title.mmain::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(rgba(0,0,0,.22) 1px,transparent 1.6px) 0 0/5px 5px;mix-blend-mode:multiply;opacity:.55}
#mmLeft{position:relative;z-index:2;width:min(470px,100%);padding:clamp(18px,4vh,46px) clamp(18px,3vw,44px);display:flex;flex-direction:column;gap:clamp(12px,2.4vh,26px);animation:mmIn .7s ease-out both}
.mmLogo .mmKick{font:600 12px Inter,sans-serif;letter-spacing:4px;text-transform:uppercase;color:#c9a46a;opacity:.85}
.mmLogo h1{font:800 clamp(44px,7.4vh,76px)/1 'Yeseva One',Cinzel,serif;color:#ffd98a;letter-spacing:1px;margin:4px 0 6px;
  text-shadow:0 0 1px #000,3px 3px 0 #2a1406,6px 6px 0 rgba(0,0,0,.55),0 0 34px rgba(255,170,60,.35);-webkit-text-stroke:1.5px #1a0c04}
.mmLogo p{font:500 14px/1.45 Inter,sans-serif;color:#d8ccb8;max-width:400px;opacity:.85}
.mmNav{display:flex;flex-direction:column;gap:10px}
.mmBtn{position:relative;display:grid;grid-template-columns:52px 1fr;grid-template-rows:auto auto;align-items:center;column-gap:14px;text-align:left;cursor:pointer;color:#f4e6c8;
  padding:12px 18px 12px 14px;border:3px solid #0b0810;background:linear-gradient(100deg,#3a2614 0%,#24160c 55%,#160e08 100%);
  clip-path:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%);box-shadow:inset 0 0 0 1px rgba(255,210,140,.35);transition:transform .18s,filter .18s,background .18s}
.mmBtn::before{content:'';position:absolute;inset:0;background:linear-gradient(100deg,rgba(255,200,110,.0),rgba(255,200,110,.14) 40%,rgba(255,200,110,0) 70%);transform:translateX(-100%);transition:transform .45s}
.mmBtn:hover,.mmBtn:focus-visible{transform:translateX(8px);filter:brightness(1.18);outline:none;background:linear-gradient(100deg,#5a3816 0%,#33200e 55%,#1d120a 100%)}
.mmBtn:hover::before{transform:translateX(100%)}
.mmBtn:active{transform:translateX(5px) scale(.99)}
.mmBtn i{grid-row:1/3;width:48px;height:48px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffcf7a,#b06a20 70%,#5a2c08);color:#1b0d03;box-shadow:0 0 0 2px #0b0810,0 0 18px rgba(255,170,60,.35)}
.mmBtn i svg{width:26px;height:26px}
.mmBtn b{font:800 22px 'Yeseva One',Cinzel,serif;letter-spacing:.5px}
.mmBtn small{font:500 12.5px Inter,sans-serif;opacity:.72}
.mmBtn.big b{font-size:28px}.mmBtn.big{padding-top:16px;padding-bottom:16px;background:linear-gradient(100deg,#7a3a10 0%,#4a220a 55%,#26120a 100%)}
.mmFoot{margin-top:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.mmFoot button{font:600 13px Inter,sans-serif;color:#e8d8b8;background:rgba(20,14,22,.7);border:1px solid #6b5636;border-radius:20px;padding:6px 12px;cursor:pointer}
.mmFoot button:hover{border-color:var(--gold);color:#fff}
.mmVer{font:12px Inter,sans-serif;opacity:.55;margin-left:4px}
#mmFeat{position:absolute;right:clamp(14px,3vw,46px);bottom:clamp(14px,4vh,40px);z-index:2;width:min(360px,calc(100% - 28px));padding:16px 18px;color:#f0e4cc;
  background:linear-gradient(160deg,rgba(26,18,30,.88),rgba(12,8,14,.9));border:3px solid #0b0810;box-shadow:inset 0 0 0 1px rgba(255,210,140,.28),0 10px 30px rgba(0,0,0,.5);
  clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px);animation:mmIn .7s .15s ease-out both}
#mmFeat small{font:600 11px Inter,sans-serif;letter-spacing:3px;text-transform:uppercase;color:#c9a46a}
#mmFeat h2{font:800 30px 'Yeseva One',Cinzel,serif;margin:2px 0 2px;color:var(--fc,#ffd98a);text-shadow:2px 2px 0 #000}
#mmFeat .role{font:500 13.5px Inter,sans-serif;opacity:.82;margin-bottom:8px}
#mmFeat ul{list-style:none;margin:0 0 10px;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:5px 10px;font:500 13px Inter,sans-serif}
#mmFeat li{display:flex;gap:6px;align-items:center;opacity:.92}#mmFeat li em{font-style:normal;color:#c9a46a;font-weight:700;min-width:14px}
#mmFeat .mmFB{display:flex;gap:8px}#mmFeat .mmFB button{flex:1;font:700 13.5px Inter,sans-serif;padding:8px 10px;border-radius:8px;border:2px solid #0b0810;cursor:pointer;color:#1b0d03;background:linear-gradient(#ffd27a,#c27a26)}
#mmFeat .mmFB button+button{background:linear-gradient(#5a4a6a,#3a2e46);color:#efe4ff}
#mmFeat .mmFB button:hover{filter:brightness(1.12)}
.mmDots{display:flex;gap:5px;justify-content:center;margin-top:10px}.mmDots i{width:7px;height:7px;border-radius:50%;background:#4a3e52;cursor:pointer}.mmDots i.on{background:var(--gold)}
@keyframes mmIn{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:none}}
#mmWipe{position:fixed;inset:0;z-index:90;pointer-events:none;background:#0b0810;clip-path:polygon(-30% 0,-10% 0,-30% 100%,-50% 100%)}
#mmWipe.go{animation:mmWipe .62s cubic-bezier(.7,0,.3,1) both}
@keyframes mmWipe{0%{clip-path:polygon(-30% 0,-10% 0,-30% 100%,-50% 100%)}48%{clip-path:polygon(-30% 0,130% 0,110% 100%,-50% 100%)}52%{clip-path:polygon(-30% 0,130% 0,110% 100%,-50% 100%)}100%{clip-path:polygon(110% 0,130% 0,110% 100%,90% 100%)}}
#mmNewsBox{max-width:640px}
/* mode select */
#modeScr .modeCards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;width:min(1100px,100%)}
.modeCard{position:relative;cursor:pointer;text-align:left;color:#f2e6cc;border:3px solid #0b0810;padding:0;overflow:hidden;min-height:340px;display:flex;flex-direction:column;justify-content:flex-end;
  background:#1a1220;box-shadow:inset 0 0 0 1px rgba(255,210,140,.3),0 12px 30px rgba(0,0,0,.45);clip-path:polygon(0 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%);transition:transform .2s,filter .2s;animation:mcIn .5s ease-out both}
.modeCard:nth-child(2){animation-delay:.08s}.modeCard:nth-child(3){animation-delay:.16s}
.modeCard:hover,.modeCard:focus-visible{transform:translateY(-6px);filter:brightness(1.12);outline:none}
.modeCard .art{position:absolute;inset:0;display:flex;justify-content:center;align-items:flex-start;gap:0}
.modeCard .art img{height:78%;object-fit:cover;filter:saturate(1.05) contrast(1.05);-webkit-mask-image:linear-gradient(#000 60%,transparent);mask-image:linear-gradient(#000 60%,transparent)}
.modeCard .art img+img{margin-left:-14%}
.modeCard .art .vs{position:absolute;top:30%;left:50%;transform:translate(-50%,-50%) rotate(-8deg);font:800 54px 'Yeseva One',Cinzel,serif;color:#ffcf6a;-webkit-text-stroke:2px #1a0a02;text-shadow:4px 4px 0 #000}
.modeCard .txt{position:relative;padding:16px 18px 18px;background:linear-gradient(transparent,rgba(10,6,12,.92) 26%)}
.modeCard h2{display:flex;align-items:center;gap:10px;font:800 28px 'Yeseva One',Cinzel,serif;color:#ffd98a;text-shadow:2px 2px 0 #000}
.modeCard h2 svg{width:28px;height:28px;color:#ffcf7a}
.modeCard p{font:500 14px/1.45 Inter,sans-serif;opacity:.85;margin-top:6px}.modeCard small{display:block;margin-top:6px;font:600 12px Inter,sans-serif;color:#c9b0ff}
@keyframes mcIn{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
@media (max-width:820px){#title.mmain{flex-direction:column;background:linear-gradient(180deg,rgba(6,4,10,.9),rgba(8,6,12,.6) 70%,rgba(8,6,12,.2))}#mmFeat{position:relative;right:auto;bottom:auto;margin:0 18px 18px;width:auto}
  #modeScr .modeCards{grid-template-columns:1fr}.modeCard{min-height:230px}.mmBtn small{display:none}.mmBtn{grid-template-rows:auto}}
@media (max-height:620px){.mmLogo p{display:none}.mmBtn small{display:none}.mmBtn{grid-template-rows:auto;padding-top:8px;padding-bottom:8px}}`;document.head.appendChild(st)})();

/* ---------- DOM ---------- */
(function(){const T=document.getElementById('title');T.classList.add('mmain');
  const tag=(T.querySelector('.tag')||{}).textContent||'';
  const L=document.createElement('div');L.id='mmLeft';L.innerHTML=`<div class="mmLogo"><span class="mmKick">Roguelike · Action RPG</span><h1>Подземелье</h1><p id="mmTag">${tag}</p></div>
    <nav class="mmNav" aria-label="Главное меню">
      <button class="mmBtn big" data-go="mode"><i>${MENU_ICON.play}</i><b>Играть</b><small>Одиночная игра, кампания вдвоём или арена 1×1</small></button>
      <button class="mmBtn" data-go="codex" id="mmCodexBtn" style="display:none"><i>${MENU_ICON.codex}</i><b>Кодекс</b><small>Герои, боссы, земли, история мира</small></button>
      <button class="mmBtn" data-go="train"><i>${MENU_ICON.train}</i><b>Тренировка</b><small>Любой герой и любой босс — без влияния на прогресс</small></button>
      <button class="mmBtn" data-go="prof"><i>${MENU_ICON.prof}</i><b>Профиль</b><small>Прогресс, герои, побеждённые боссы, история забегов</small></button>
      <button class="mmBtn" data-go="set"><i>${MENU_ICON.set}</i><b>Настройки</b><small>Звук, графика, клавиши</small></button>
    </nav>
    <div class="mmFoot"><button id="mmHelp">Как играть</button><button id="mmFull">На весь экран</button><button id="mmNews">Что нового</button><span class="mmVer" id="mmVer"></span></div>`;
  T.appendChild(L);
  const F=document.createElement('div');F.id='mmFeat';F.innerHTML=`<small>Герой на сцене</small><h2 id="mmFN"></h2><div class="role" id="mmFR"></div><ul id="mmFS"></ul>
    <div class="mmFB"><button id="mmFPlay">Играть им</button><button id="mmFTrain">В тренировку</button></div><div class="mmDots" id="mmDots"></div>`;T.appendChild(F);
  const vt=(T.querySelector('.ver')||{}).textContent||'';const vm=vt.match(/верси[яі]\s*([\d.]+)/);document.getElementById('mmVer').textContent=vm?'версия '+vm[1]:'';
  const W=document.createElement('div');W.id='mmWipe';document.body.appendChild(W);
  /* what's new: the full version note in a box */
  const N=document.createElement('div');N.id='mmNewsScr';N.className='scr';N.innerHTML=`<div class="box" id="mmNewsBox" style="background:var(--panel);border:2px solid #6b5636;border-radius:14px;padding:20px"><div class="head" style="display:flex;justify-content:space-between;gap:10px;align-items:center"><h2 style="color:var(--gold)">Что нового</h2><button class="btn" id="mmNewsX">Закрыть</button></div><p style="line-height:1.55;margin-top:10px" id="mmNewsTxt"></p></div>`;document.body.appendChild(N);
  document.getElementById('mmNewsTxt').textContent=vt.replace(/^Прототип · /,'');
  /* mode select */
  const M=document.createElement('div');M.id='modeScr';M.className='scr';M.innerHTML=`<div class="mhead" style="width:min(1100px,100%)"><button class="btn" id="modeBack">← Меню</button><h1>Как играем?</h1><span></span></div>
    <div class="modeCards">
      <button class="modeCard" data-m="solo"><div class="art" id="mcArtSolo"></div><div class="txt"><h2>${MENU_ICON.solo}Одиночная игра</h2><p>Пройди Подземелье сам: выбери сложность и героя, три земли, боссы и финал, который каждый раз другой.</p></div></button>
      <button class="modeCard" data-m="coop"><div class="art" id="mcArtCoop"></div><div class="txt"><h2>${MENU_ICON.coop}Кампания вдвоём</h2><p>Один мир на двоих через комнату с кодом. Врагов больше, мини-боссы и боссы крепче.</p><small>Работает в игре на claude.ai</small></div></button>
      <button class="modeCard" data-m="duel"><div class="art" id="mcArtDuel"></div><div class="txt"><h2>${MENU_ICON.duel}Арена 1×1</h2><p>Бой с другом до нескольких побед. Оба героя максимального уровня со всеми навыками.</p><small>Работает в игре на claude.ai</small></div></button>
    </div>`;document.body.appendChild(M);
  const $q=id=>document.getElementById(id);
  L.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;initAudio();const g=b.dataset.go;
    if(g==='set'){openSettings();return}menuGo(g)});
  $q('mmHelp').onclick=()=>showScr('help',true);$q('mmFull').onclick=()=>{const b=document.getElementById('tFull');if(b)b.click()};
  $q('mmNews').onclick=()=>showScr('mmNewsScr',true);$q('mmNewsX').onclick=()=>showScr('mmNewsScr',false);
  $q('modeBack').onclick=()=>menuGo('main');
  M.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;initAudio();const m=b.dataset.m;
    if(m==='solo'){MENU.from='mode';menuWipe(()=>{['modeScr'].forEach(id=>showScr(id,false));document.getElementById('tPlay').click()})}
    else menuGo('lobby',{mode:m})});
  $q('mmFPlay').onclick=()=>{const c=MENU.trio[1];if(!c)return;initAudio();MENU.pickCls=c;MENU.from='mode';menuWipe(()=>{showScr('title',false);document.getElementById('tPlay').click()})};
  $q('mmFTrain').onclick=()=>{const c=MENU.trio[1];if(c){initAudio();menuGo('train',{cls:c})}};
  $q('mmDots').addEventListener('click',e=>{const i=e.target.dataset&&e.target.dataset.i;if(i!=null){MENU.swapT=12;menuSetTrio(+i)}});
})();
/* back buttons of the old flow lead into the new hub */
{const db=document.getElementById('diffBack');if(db)db.onclick=()=>{window.QUICK=null;MENU.pickCls=null;menuGo(MENU.from==='train'?'train':'mode')}}
{const mb=document.getElementById('menuBack');if(mb){const old=mb.onclick;mb.onclick=e=>{const q=window.QUICK;if(q&&MENU.from==='train'){window.QUICK=null;menuGo('train');return}old&&old.call(mb,e);if(q&&document.getElementById('title').classList.contains('on'))menuGo(MENU.from==='train'?'train':'main')}}}
if(typeof goHeroSelect==='function'){const _gh=goHeroSelect;goHeroSelect=function(){if(MENU.pickCls&&!window.QUICK){const c=MENU.pickCls;MENU.pickCls=null;showScr('diffScr',false);initAudio();startGame(c);return}return _gh.apply(this,arguments)}}

const MENU_SCR=['title','modeScr','trainScr','profScr','lobbyScr','diffScr','menu','coopScr','duelScr','help','codexScr','mmNewsScr'];
function menuWipe(fn){const w=document.getElementById('mmWipe');w.classList.remove('go');void w.offsetWidth;w.classList.add('go');setTimeout(()=>{try{fn()}catch(e){console.error(e)}},300);setTimeout(()=>w.classList.remove('go'),700)}
function menuGo(name,opt){menuWipe(()=>{MENU_SCR.forEach(id=>{const e=document.getElementById(id);if(e)e.classList.remove('on')});MENU.scr=name;
  if(name==='main'){showScr('title',true);menuRefreshFeat()}
  else if(name==='mode'){menuModeArt();showScr('modeScr',true)}
  else if(name==='prof'){profOpen()}
  else if(name==='train'){if(typeof trainOpen==='function')trainOpen(opt||{});else showScr('title',true)}
  else if(name==='lobby'){if(typeof lobbyOpen==='function')lobbyOpen(opt||{});else showScr('title',true)}
  else if(name==='codex'){if(typeof codexOpen==='function')codexOpen(opt||{});else showScr('title',true)}})}
function menuModeArt(){const last=profGet().last.cls||'tank',keys=Object.keys(CLASSES),oth=keys.filter(k=>k!==last);const r=()=>oth[Math.floor(Math.random()*oth.length)];
  const img=k=>PORTRAITS[k]?`<img src="${PORTRAITS[k]}" alt="${CLASSES[k].name}">`:'';
  let b=r();document.getElementById('mcArtSolo').innerHTML=img(last);document.getElementById('mcArtCoop').innerHTML=img(last)+img(b);let c=r();while(c===b&&oth.length>1)c=r();document.getElementById('mcArtDuel').innerHTML=img(b)+img(c)+'<span class="vs">VS</span>'}

/* ---------- the 3D stage ---------- */
function menuClear3D(){MENU.gen=(MENU.gen||0)+1;MENU.heroes.forEach(h=>{if(h.mesh&&h.mesh.parent)h.mesh.parent.remove(h.mesh)});MENU.heroes=[];MENU.lights.forEach(l=>{if(l.parent)l.parent.remove(l)});MENU.lights=[]}
function menuPickTrio(){const keys=Object.keys(CLASSES);const last=profGet().last.cls;let pool=keys.filter(k=>!MENU.seen.includes(k));if(pool.length<3){MENU.seen=[];pool=keys.slice()}
  const pick=()=>{const k=pool.splice(Math.floor(Math.random()*pool.length),1)[0];MENU.seen.push(k);return k};
  let c=!MENU.trio.length&&last&&pool.includes(last)?(pool.splice(pool.indexOf(last),1),MENU.seen.push(last),last):pick();return [pick(),c,pick()]}
const MENU_POS=[{x:.4,z:-1.5,ry:.55},{x:2.6,z:.2,ry:.12},{x:4.7,z:-1.3,ry:-.35}];
function menuSetTrio(idx){const keys=Object.keys(CLASSES);let trio;
  if(idx!=null){const c=keys[idx];const o=keys.filter(k=>k!==c);trio=[o[(idx+3)%o.length],c,o[(idx+7)%o.length]]}else trio=menuPickTrio();
  MENU.heroes.forEach(h=>{if(h.mesh&&h.mesh.parent){const p=h.mesh.position;for(let i=0;i<26;i++)emit(p.x+rnd(-.6,.6),p.y+rnd(.1,1.8),p.z+rnd(-.6,.6),{col:0x2a2030,col2:0x806a90,spd:1.2,up:1.4,life:.9,size:.9});h.mesh.parent.remove(h.mesh)}});
  MENU.heroes=[];MENU.trio=trio;
  const gen=MENU.gen=(MENU.gen||0)+1;
  trio.forEach((k,i)=>{const c=CLASSES[k];if(!c)return;const p=MENU_POS[i];
    /* the Blender body first: wait for its parse instead of showing the old procedural figure */
    const place=()=>{if(gen!==MENU.gen||!menuStageOn&&false)return;let m;try{m=c.build()}catch(e){console.warn('menu hero',k,e);return}
      m.position.set(p.x,groundY(p.x,p.z),p.z);m.rotation.y=p.ry;world.add(m);MENU.heroes.push({k,mesh:m,o:{}});
      for(let j=0;j<18;j++)emit(p.x+rnd(-.5,.5),groundY(p.x,p.z)+rnd(.1,1.6),p.z+rnd(-.5,.5),{col:parseInt(c.color.slice(1),16),col2:0xffffff,spd:1,up:1.6,life:.7,size:.5})};
    const ready=()=>typeof HGL==='undefined'||k==='tank'||HGL.ready[k]||HGL.err[k]||!(HGL.b64&&HGL.b64[k]);
    if(ready())place();else{try{hglEnsure(k)}catch(e){}let n=0;const w=()=>{if(gen!==MENU.gen)return;if(ready()||++n>60)place();else setTimeout(w,250)};setTimeout(w,250)}});
  if(MENU.lights[2])MENU.lights[2].color.set(CLASSES[trio[1]].color);
  menuRefreshFeat()}
function menuRefreshFeat(){const k=MENU.trio[1];if(!k)return;const c=CLASSES[k];const F=document.getElementById('mmFeat');if(!F)return;F.style.setProperty('--fc',c.color);
  document.getElementById('mmFN').textContent=c.name;document.getElementById('mmFR').textContent=c.role;
  const keys=[c.passive].concat(c.sk);document.getElementById('mmFS').innerHTML=keys.map((s,i)=>`<li><em>${i?(s.k||''):'П'}</em>${s.n}${s.ult?' ★':''}</li>`).join('');
  const all=Object.keys(CLASSES);document.getElementById('mmDots').innerHTML=all.map((x,i)=>`<i data-i="${i}" class="${x===k?'on':''}" title="${CLASSES[x].name}"></i>`).join('')}
const _menuBackdropOld=menuBackdrop;
menuBackdrop=function(){try{menuClear3D();S.stage=1;MENU.biome=MENU_BIOMES[Math.floor(Math.random()*MENU_BIOMES.length)];buildArea(46,32,'room',MENU.biome);
    /* clear the stage around the heroes */
    const cx=2,cz=-.4;if(A&&A.obst)A.obst=A.obst.filter(o=>Math.hypot(o.x-cx,o.z-cz)>5.5);
    const bx=new THREE.Box3(),sz=new THREE.Vector3(),ctr=new THREE.Vector3();
    world.children.slice().forEach(o=>{if(!(o.isMesh||o.isGroup))return;bx.setFromObject(o);if(bx.isEmpty())return;bx.getSize(sz);bx.getCenter(ctr);
      if(sz.x<7&&sz.z<7&&Math.hypot(ctr.x-cx,ctr.z-cz)<4.4+Math.max(sz.x,sz.z)*.5)world.remove(o)});
    const warm=new THREE.PointLight(0xffb060,2.2,12,1.6);warm.position.set(.4,3.2,2.6);const cool=new THREE.PointLight(0x7090ff,1.4,12,1.6);cool.position.set(5.5,3,1.6);
    const rim=new THREE.PointLight(0xffffff,2.6,9,1.6);rim.position.set(2.3,2.6,-2.6);scene.add(warm,cool,rim);MENU.lights=[warm,cool,rim];
    if(scene.fog){scene.fog.near=15;scene.fog.far=58}
    MENU.trio=[];menuSetTrio();MENU.swapT=12;MENU.t=0;
    camera.position.set(-.6,groundY(0,0)+1.95,6.2);camera.lookAt(.9,groundY(0,0)+1.15,-.2)}catch(e){console.warn('menu stage',e);try{_menuBackdropOld()}catch(_){}}};
function menuStageOn(){return !S.running&&(MENU.heroes.length>0||MENU.trio.length>0)&&!S.coop&&!S.duel}
{const _uc=updateCamera;updateCamera=function(dt){if(menuStageOn()){const t=MENU.t,g=groundY(2,0);
    camera.position.set(-.6+Math.sin(t*.13)*.55,g+1.95+Math.sin(t*.21)*.1,6.2+Math.cos(t*.11)*.3);camera.lookAt(.9+Math.sin(t*.09)*.2,g+1.15,-.2);return}return _uc(dt)}}
{const _aw=animWorld;animWorld=function(dt){const r=_aw(dt);if(menuStageOn()){MENU.t+=dt;
    for(const h of MENU.heroes){try{animate(h.mesh,h.o,dt)}catch(e){}}
    const L=MENU.lights;if(L.length){L[0].intensity=2.1+Math.sin(MENU.t*9.3)*.18+Math.sin(MENU.t*23)*.1}
    if(Math.random()<dt*9){const x=rnd(-3,7),z=rnd(-3,2.5);emit(x,groundY(x,z)+rnd(0,.5),z,{col:0xffa040,col2:0xff5010,spd:.2,vy:rnd(.6,1.4),life:rnd(1.6,2.8),size:rnd(.08,.16)})}
    const vis=document.getElementById('title').classList.contains('on');if(vis){MENU.swapT-=dt;if(MENU.swapT<=0){MENU.swapT=12;menuSetTrio()}}}return r}}
/* leaving the menu for a run clears the stage */
{const _sg=startGame;startGame=function(){menuClear3D();return _sg.apply(this,arguments)}}
/* after a run the hub opens on the main page */
{const _tm=toMenu;toMenu=function(){const r=_tm.apply(this,arguments);MENU.scr='main';MENU.from=null;MENU.pickCls=null;MENU_SCR.forEach(id=>{const e=document.getElementById(id);if(e&&id!=='title')e.classList.remove('on')});menuRefreshFeat();return r}}
/* heroes without painted art get their portrait again from the Blender body once it is parsed (posed in idle) */
const MENU_PORT={done:{}};
function menuRenderPortrait(k){const c=CLASSES[k];if(!c)return;const W=256,H=320,rt=new THREE.WebGLRenderTarget(W,H),ps=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W/H,.1,50);
  ps.add(new THREE.HemisphereLight(0xfff0e0,0x302028,1.15));const dl=new THREE.DirectionalLight(0xffffff,1.35);dl.position.set(2,3,4);ps.add(dl);const rim=new THREE.DirectionalLight(c.color,1.4);rim.position.set(-3,2,-3);ps.add(rim);
  const m=c.build();ps.add(m);m.rotation.y=-.42;for(let i=0;i<24;i++){try{animate(m,{},1/30)}catch(e){}}m.updateMatrixWorld(true);
  cam.position.set(.9,1.62,4.3);cam.lookAt(0,1.15,0);const buf=new Uint8Array(W*H*4),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const pc=new THREE.Color();renderer.getClearColor(pc);const pa=renderer.getClearAlpha();renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(ps,cam);renderer.readRenderTargetPixels(rt,0,0,W,H,buf);renderer.setRenderTarget(null);renderer.setClearColor(pc,pa);rt.dispose();
  const gr=g.createRadialGradient(W/2,H*.38,10,W/2,H*.45,W*.8);gr.addColorStop(0,c.color);gr.addColorStop(1,'#120c14');g.fillStyle=gr;g.fillRect(0,0,W,H);
  const id=g.createImageData(W,H);for(let y=0;y<H;y++)id.data.set(buf.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;tmp.getContext('2d').putImageData(id,0,0);g.drawImage(tmp,0,0);
  const v=g.createLinearGradient(0,H*.6,0,H);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(8,6,10,.75)');g.fillStyle=v;g.fillRect(0,0,W,H);
  PORTRAITS[k]=cv.toDataURL('image/jpeg',.88);document.querySelectorAll('#cards [data-c="'+k+'"] img').forEach(im=>im.src=PORTRAITS[k])}
setInterval(()=>{if(typeof HGL==='undefined'||S.running)return;for(const k of (typeof NEW_HEROES!=='undefined'?NEW_HEROES:[])){if(!MENU_PORT.done[k]&&HGL.ready[k]){MENU_PORT.done[k]=1;try{menuRenderPortrait(k)}catch(e){console.warn('portrait',k,e)}break}}},600);
/* pre-parse the Blender heroes while the player looks at the menu, so the stage, lobby and runs do not hitch */
(function(){const keys=Object.keys(CLASSES);let i=0;const next=()=>{if(i>=keys.length)return;const k=keys[i++];try{if(typeof hglEnsure==='function')hglEnsure(k)}catch(e){}setTimeout(next,700)};setTimeout(next,2500)})();
menuBackdrop();
