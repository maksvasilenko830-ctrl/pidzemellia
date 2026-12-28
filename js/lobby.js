/* =====================================================================
   LOBBY (2.6) for co-op and duel, on the existing network code (coop.js / duel.js: the artifact's live
   room, presence, host election, the match start). What is new: one screen for both modes; the hero is
   picked inside the lobby and both players see each other's pick, name, connection and readiness;
   the host sets the room (difficulty for co-op, wins for the duel) and starts the game once both are
   ready; clear messages for a wrong code, an empty or full room, a friend who left, a host who left,
   and a lost connection. The match itself runs exactly as before.
   ===================================================================== */
const LOBBY={mode:null,state:'idle',ready:false,go:false,code:'',err:'',oppSeen:false,oppWasHost:false,joinT:0,count:0,countT:null,iv:null,lastOppCls:null,lastMyCls:null};
const LOBBY_ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function lobbyNet(){return LOBBY.mode==='duel'?DUEL:COOP}
function lobbyOpp(){return LOBBY.mode==='duel'?duelOpp():coopOpp()}
function lobbyOthers(){const N=lobbyNet();if(!N.nr)return [];const tag=LOBBY.mode;return N.nr.peers().filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence&&p.presence.d&&typeof p.presence.d==='object'&&(tag==='coop'?p.presence.d.m==='coop':p.presence.d.m!=='coop'))}
function lobbyMePeer(){const N=lobbyNet();const me=N.nr&&N.nr.peers().find(p=>p.sameTab);return me?me.peer:'z'}
/* who hosts: co-op keeps its rule (the page that may emit, else the room's creator); the duel's host is the creator */
function lobbyIsHost(){const o=lobbyOpp(),N=lobbyNet();if(!o)return !!N.cr;const od=o.presence.d||{};
  if(LOBBY.mode==='coop'){const meE=COOP.canEmit?1:0,opE=od.ce?1:0;return meE!==opE?meE===1:(COOP.cr?true:od.cr?false:(lobbyMePeer()<o.peer))}
  return DUEL.cr?true:od.cr?false:(lobbyMePeer()<o.peer)}

/* ---------- presence carries the name, the creator flag, the host's go and settings ---------- */
coopLobbyPresence=function(){if(!COOP.nr)return;COOP.nr.presence({d:{v:1,m:'coop',st:COOP.stage,c:COOP.cls,ce:COOP.canEmit?1:0,cr:COOP.cr,df:COOP.diff,nm:profName(),go:LOBBY.go&&LOBBY.mode==='coop'?1:0}}).then(()=>{COOP.presErr=''}).catch(e=>{COOP.presErr=(e&&(e.code+' '+(e.message||'')))||String(e)})};
{const _dp=duelPresence;duelPresence=function(extra){return _dp(Object.assign({m:'duel',nm:profName(),cr:DUEL.cr?1:0,go:LOBBY.go&&LOBBY.mode==='duel'?1:0,wn:DUEL.WIN},extra||{}))}}
function lobbyPresence(){if(LOBBY.mode==='duel')duelPresence();else coopLobbyPresence()}

/* ---------- the start waits for the host ---------- */
coopCheckStart=function(){const o=coopOpp();if(!o||COOP.stage!=='ready'||COOP.started||COOP.countT)return;const od=o.presence.d;if(od.st!=='ready')return;
  const meE=COOP.canEmit?1:0,opE=od.ce?1:0;const host=meE!==opE?meE===1:(COOP.cr?true:od.cr?false:(duelMeCoop()<o.peer));
  if(host?!LOBBY.go:!od.go)return;
  COOP.role=host?'h':'g';COOP.oppPeer=o.peer;if(COOP.nr.lock)COOP.nr.lock(COOP.nr.pick(o.peer));if(!host)COOP.diff=od.df||2;
  COOP.countT=1;lobbyCountdown(()=>{COOP.countT=0;coopBegin()},()=>{COOP.countT=0})};
duelCheckStart=function(){const o=duelOpp();if(!o||DUEL.stage!=='ready'||DUEL.countT>0)return;const od=o.presence.d;if(od.st!=='ready'&&od.st!=='duel')return;
  const host=lobbyIsHost();if(LOBBY.mode==='duel'&&(host?!LOBBY.go:!od.go))return;if(!host&&od.wn)DUEL.WIN=od.wn;
  DUEL.oppPeer=o.peer;if(DUEL.nr.lock)DUEL.nr.lock(DUEL.nr.pick(o.peer));const me=duelMe();DUEL.side=me&&me.peer>o.peer?1:0;DUEL.countT=1;
  lobbyCountdown(()=>{DUEL.countT=0;duelBegin()},()=>{DUEL.countT=0})};
function lobbyCountdown(done,abort){LOBBY.count=3;clearTimeout(LOBBY.countT);lobbyRender();const N=lobbyNet();
  const tick=()=>{if(N.stage!=='ready'||!lobbyOpp()){LOBBY.count=0;LOBBY.go=false;lobbyPresence();abort();lobbyRender();return}
    LOBBY.count--;if(LOBBY.count>0){lobbyRender();LOBBY.countT=setTimeout(tick,1000)}else{LOBBY.count=0;done()}};LOBBY.countT=setTimeout(tick,1000)}
{const _cb=coopBegin;coopBegin=function(){lobbyHide();return _cb.apply(this,arguments)}}
{const _db=duelBegin;duelBegin=function(){lobbyHide();return _db.apply(this,arguments)}}
/* the old screens' peer renderers also refresh this one */
{const _r=coopRenderPeers;coopRenderPeers=function(){try{_r.apply(this,arguments)}catch(e){}if(LOBBY.mode==='coop')lobbyRender()}}
{const _r=duelRenderPeers;duelRenderPeers=function(){try{_r.apply(this,arguments)}catch(e){}if(LOBBY.mode==='duel')lobbyRender()}}

/* ---------- actions ---------- */
async function lobbyCreate(){if(LOBBY.state!=='idle')return;let c='';for(let i=0;i<4;i++)c+=LOBBY_ALPHA[Math.floor(Math.random()*LOBBY_ALPHA.length)];lobbyNet().cr=1;await lobbyJoin(c)}
async function lobbyJoinCode(){const raw=(document.getElementById('lbCode').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(raw.length<3||raw.length>6){LOBBY.err='Код — это 4 буквы и цифры, которые показывает друг (например, K7QM).';lobbyRender();return}lobbyNet().cr=0;await lobbyJoin(raw)}
async function lobbyJoin(code){const N=lobbyNet();LOBBY.err='';
  if(DUEL.avail===false){LOBBY.err='Игра вдвоём работает только в игре на claude.ai: открой её оттуда (не из архива на диске).';lobbyRender();return}
  LOBBY.state='joining';LOBBY.code=code;lobbyRender();N.cls=LOBBY.cls;if(LOBBY.mode==='coop')COOP.diff=LOBBY.diff||COOP.diff||2;
  try{if(LOBBY.mode==='duel')await duelJoin(code);else await coopJoin(code)}catch(e){N.nr=null}
  if(!N.nr){LOBBY.state='idle';LOBBY.err=(LOBBY.mode==='duel'?(document.getElementById('duelStatus')||{}).textContent:(document.getElementById('coopStatus')||{}).textContent)||'Не удалось войти в комнату.';lobbyRender();return}
  /* a full room: two other players of this mode are already in it */
  await new Promise(r=>setTimeout(r,1200));
  if(lobbyOthers().length>=2){lobbyLeaveRoom();LOBBY.err='Комната '+code+' уже заполнена: там двое игроков. Создай свою.';lobbyRender();return}
  LOBBY.state='room';LOBBY.joinT=Date.now();LOBBY.ready=false;LOBBY.go=false;N.stage='lobby';LOBBY.oppSeen=false;lobbyPresence();lobbyRender()}
function lobbyLeaveRoom(){clearTimeout(LOBBY.countT);LOBBY.count=0;if(LOBBY.mode==='duel')duelLeave();else coopLeave();LOBBY.state='idle';LOBBY.ready=false;LOBBY.go=false;LOBBY.oppSeen=false}
function lobbyReady(){const N=lobbyNet();if(LOBBY.state!=='room'||LOBBY.count)return;LOBBY.ready=!LOBBY.ready;N.stage=LOBBY.ready?'ready':'lobby';if(!LOBBY.ready)LOBBY.go=false;lobbyPresence();lobbyRender();
  if(LOBBY.mode==='duel')duelCheckStart();else coopCheckStart()}
function lobbyStart(){if(!lobbyIsHost()||!lobbyCanStart())return;LOBBY.go=true;lobbyPresence();if(LOBBY.mode==='duel')duelCheckStart();else coopCheckStart();lobbyRender()}
function lobbyCanStart(){const o=lobbyOpp();return LOBBY.state==='room'&&LOBBY.ready&&o&&o.presence.d&&o.presence.d.st==='ready'&&!LOBBY.count}
function lobbyPick(k){if(LOBBY.ready||!CLASSES[k])return;LOBBY.cls=k;lobbyNet().cls=k;lobbyPresence();lobbyRender()}
function lobbySetDiff(v){if(!lobbyIsHost()&&LOBBY.state==='room')return;LOBBY.diff=v;COOP.diff=v;lobbyPresence();lobbyRender()}
function lobbySetWins(v){if(!lobbyIsHost()&&LOBBY.state==='room')return;LOBBY.wins=v;DUEL.WIN=v;lobbyPresence();lobbyRender()}
function lobbyCopy(){const c=LOBBY.code;const ok=()=>{const b=document.getElementById('lbCopy');if(b){b.textContent='Скопировано ✓';setTimeout(()=>{if(b)b.textContent='Копировать'},1600)}};
  try{navigator.clipboard.writeText(c).then(ok,()=>{lobbyCopyFallback(c);ok()})}catch(e){lobbyCopyFallback(c);ok()}}
function lobbyCopyFallback(c){const t=document.createElement('textarea');t.value=c;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e){}t.remove()}

/* ---------- screen ---------- */
(function(){const st=document.createElement('style');st.textContent=`
#lobbyScr{justify-content:flex-start}
#lobbyScr .lbBox{width:min(1100px,100%);display:flex;flex-direction:column;gap:14px}
.lbHead{display:flex;align-items:center;justify-content:space-between;gap:10px}.lbHead h1{font:800 clamp(26px,4vh,40px) 'Yeseva One',Cinzel,serif;color:#ffd98a;text-shadow:3px 3px 0 #000}
.lbStatus{min-height:1.4em;font:600 14.5px Inter,sans-serif;color:#e8dcc4}.lbStatus.err{color:#ff9a80}
.lbIdle{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.lbPanel{border:3px solid #0b0810;background:linear-gradient(155deg,#2c1f18,#140f12);box-shadow:inset 0 0 0 1px rgba(255,210,140,.28);border-radius:12px;padding:18px;display:flex;flex-direction:column;gap:10px}
.lbPanel h2{font:800 22px 'Yeseva One',Cinzel,serif;color:#ffd98a}.lbPanel p{font-size:13.5px;opacity:.8;line-height:1.45}
.lbBig{cursor:pointer;font:800 18px Inter,sans-serif;padding:12px 16px;border-radius:10px;border:2px solid #0b0810;color:#1b0d03;background:linear-gradient(#ffd27a,#c27a26)}
.lbBig:hover{filter:brightness(1.1)}.lbBig:disabled{filter:grayscale(1);opacity:.5;cursor:default}
.lbBig.sec{background:linear-gradient(#6a5a7a,#3e3250);color:#f0e6ff}.lbBig.go{background:linear-gradient(#9ef07a,#3c9a2a);color:#06210a}
#lbCode{font:800 26px 'Courier New',monospace;letter-spacing:8px;text-transform:uppercase;text-align:center;background:#120d16;border:2px solid #6b5636;border-radius:10px;color:#ffe2a0;padding:8px;width:100%}
.lbBar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border:2px solid #0b0810;background:rgba(18,12,20,.85);border-radius:10px;padding:8px 12px}
.lbBar .code{font:800 28px 'Courier New',monospace;letter-spacing:6px;color:#ffd98a}
.lbBar button{cursor:pointer;font:700 13px Inter,sans-serif;padding:6px 12px;border-radius:8px;border:1px solid #6b5636;background:#2a2030;color:#efe6d4}.lbBar button:hover{border-color:var(--gold)}
.lbBar .sp{flex:1}
.lbSlots{display:grid;grid-template-columns:1fr auto 1fr;gap:16px;align-items:stretch}
.lbVs{align-self:center;font:800 48px 'Yeseva One',Cinzel,serif;color:#ffcf6a;-webkit-text-stroke:2px #1a0a02;text-shadow:4px 4px 0 #000}
.lbSlot{position:relative;border:3px solid #0b0810;border-radius:14px;overflow:hidden;min-height:300px;background:radial-gradient(circle at 50% 35%,var(--hc,#3a2e40),#0e0a12 72%);box-shadow:inset 0 0 0 1px rgba(255,210,140,.25)}
.lbSlot img{position:absolute;left:50%;bottom:0;height:100%;transform:translateX(-50%);object-fit:cover;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
.lbSlot.anim img{animation:lbPop .55s cubic-bezier(.2,1.4,.4,1) both}
.lbSlot .inf{position:absolute;left:0;right:0;bottom:0;padding:12px 14px;background:linear-gradient(transparent,rgba(8,5,10,.95) 35%)}
.lbSlot .inf b{display:block;font:800 22px 'Yeseva One',Cinzel,serif;color:#fff;text-shadow:2px 2px 0 #000}.lbSlot .inf em{font-style:normal;color:var(--hcl,#ffd98a);font:700 15px Inter,sans-serif}
.lbChips{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.lbChips span{font:700 11.5px Inter,sans-serif;padding:3px 8px;border-radius:20px;background:#2a2030;border:1px solid #4a3e52}
.lbChips .ok{background:#1d4a22;border-color:#4fbf5a;color:#c8ffcc}.lbChips .bad{background:#4a1d1d;border-color:#d05a4a;color:#ffd0c8}.lbChips .host{background:#4a3a12;border-color:#d9a441;color:#ffe9b0}
.lbSlot.ready{box-shadow:inset 0 0 0 2px #6fe07a,0 0 26px rgba(110,230,120,.35)}
.lbSlot.empty{display:grid;place-items:center;text-align:center;color:#bba;font:600 14px Inter,sans-serif;padding:20px}
.lbSlot.empty::before{content:'';position:absolute;inset:18px;border:2px dashed #4a3e52;border-radius:12px}
.lbCount{position:absolute;inset:0;display:grid;place-items:center;font:800 140px 'Yeseva One',Cinzel,serif;color:#ffd98a;-webkit-text-stroke:3px #1a0a02;text-shadow:6px 6px 0 #000;animation:lbPop .9s ease-out both;pointer-events:none}
@keyframes lbPop{from{opacity:0;transform:translateX(-50%) scale(.6)}to{opacity:1;transform:translateX(-50%) scale(1)}}
.lbCount{animation-name:lbCnt}@keyframes lbCnt{from{opacity:0;transform:scale(1.8)}to{opacity:1;transform:scale(1)}}
.lbRow{display:grid;grid-template-columns:1fr 300px;gap:14px}
.lbHeroes{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px}
.lbHeroes button{cursor:pointer;padding:0;border:2px solid #2c2232;border-radius:8px;overflow:hidden;background:#140f18;color:#eee;transition:transform .12s,border-color .12s}
.lbHeroes button img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}.lbHeroes button span{display:block;font:600 10.5px Inter,sans-serif;padding:2px}
.lbHeroes button:hover{transform:translateY(-2px)}.lbHeroes button.on{border-color:var(--gold)}.lbHeroes button.opp{box-shadow:0 0 0 2px #9a7aff}.lbHeroes.lock{opacity:.45;pointer-events:none}
.lbSet select{width:100%;background:#1a1420;color:#eee;border:1px solid #6b5636;border-radius:8px;padding:7px;font:600 14px Inter,sans-serif}.lbSet select:disabled{opacity:.7}
.lbActs{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
@media (max-width:820px){.lbIdle,.lbRow{grid-template-columns:1fr}.lbSlots{grid-template-columns:1fr}.lbVs{display:none}.lbSlot{min-height:220px}}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='lobbyScr';d.className='scr';d.innerHTML='<div class="lbBox" id="lbBox"></div>';document.body.appendChild(d);
  d.addEventListener('keydown',e=>{if(e.target&&e.target.id==='lbCode'){e.stopPropagation();if(e.key==='Enter')lobbyJoinCode()}});
  d.addEventListener('click',e=>{const t=e.target.closest('[data-l]');if(!t)return;const a=t.dataset.l;initAudio();
    if(a==='back'){if(LOBBY.state==='room'||LOBBY.state==='joining')lobbyLeaveRoom();lobbyClose();menuGo('mode')}
    else if(a==='create')lobbyCreate();else if(a==='join')lobbyJoinCode();else if(a==='leave'){lobbyLeaveRoom();lobbyRender()}
    else if(a==='copy')lobbyCopy();else if(a==='ready')lobbyReady();else if(a==='start')lobbyStart();
    else if(a==='hero')lobbyPick(t.dataset.c)});
  d.addEventListener('change',e=>{if(e.target.id==='lbDiff')lobbySetDiff(+e.target.value);if(e.target.id==='lbWins')lobbySetWins(+e.target.value)});
})();
function lobbyOpen(o){LOBBY.mode=o.mode==='duel'?'duel':'coop';LOBBY.state='idle';LOBBY.err='';LOBBY.ready=false;LOBBY.go=false;LOBBY.count=0;LOBBY.oppSeen=false;
  LOBBY.cls=LOBBY.cls||profGet().last.cls||'tank';LOBBY.diff=LOBBY.diff||2;LOBBY.wins=LOBBY.wins||DUEL.WIN||5;
  const N=lobbyNet();if(N.nr){try{if(LOBBY.mode==='duel')duelLeave();else coopLeave()}catch(e){}}N.cls=LOBBY.cls;if(LOBBY.mode==='coop')COOP.diff=LOBBY.diff;else DUEL.WIN=LOBBY.wins;
  window.QUICK=null;showScr('lobbyScr',true);clearInterval(LOBBY.iv);LOBBY.iv=setInterval(()=>{if(document.getElementById('lobbyScr').classList.contains('on'))lobbyTick()},500);lobbyRender()}
function lobbyHide(){showScr('lobbyScr',false);clearInterval(LOBBY.iv)}
function lobbyClose(){lobbyHide();LOBBY.mode=LOBBY.mode}
/* watch the room: who is here, who left, connection */
function lobbyTick(){if(LOBBY.state!=='room')return lobbyRender();const N=lobbyNet(),o=lobbyOpp();
  if(N.nr&&N.nr.connected&&!N.nr.connected()){LOBBY.err='Связь с комнатой потеряна. Покинь комнату и зайди снова.'}
  if(o){if(!LOBBY.oppSeen){LOBBY.oppSeen=true;LOBBY.err=''}LOBBY.oppWasHost=!lobbyIsHost()}
  else if(LOBBY.oppSeen){LOBBY.err=LOBBY.oppWasHost?'Хост вышел из комнаты. Можешь подождать его или создать свою комнату.':'Друг отключился от комнаты. Ждём, пока он вернётся.';if(LOBBY.go){LOBBY.go=false;lobbyPresence()}}
  else if(!N.cr&&Date.now()-LOBBY.joinT>7000){LOBBY.err='В комнате «'+LOBBY.code+'» никого нет. Проверь код или создай свою комнату.'}
  if(lobbyOthers().length>=2&&!o){lobbyLeaveRoom();LOBBY.err='Комната заполнена.'}
  if(LOBBY.state==='room'){try{if(LOBBY.mode==='duel')duelCheckStart();else coopCheckStart()}catch(e){}}
  lobbyRender()}
function lobbyRender(){const box=document.getElementById('lbBox');if(!box||!LOBBY.mode)return;const N=lobbyNet(),coop=LOBBY.mode==='coop';
  const title=coop?'Кампания вдвоём':'Арена 1×1';const off=DUEL.avail===false;
  let status=LOBBY.err||'';let errCls=LOBBY.err?' err':'';
  if(!status){if(off)status='Игра вдвоём работает только в игре на claude.ai: открой её оттуда (не из архива на диске).',errCls=' err';
    else if(LOBBY.state==='joining')status='Подключаюсь к комнате '+LOBBY.code+'…';
    else if(LOBBY.state==='idle')status=DUEL.avail?'Создай комнату и отправь другу код — или введи код друга.':'Жду связи с claude.ai…';
    else{const o=lobbyOpp();status=!o?'Ждём друга. Отправь ему код '+LOBBY.code+'.':LOBBY.count?'Старт через '+LOBBY.count+'…':lobbyCanStart()?(lobbyIsHost()?'Оба готовы — жми «Начать игру».':'Оба готовы — ждём, пока хост начнёт игру.'):'Выберите героев и нажмите «Готов».'}}
  const head=`<div class="lbHead"><button class="btn" data-l="back">← Назад</button><h1>${title} · лобби</h1><span></span></div><div class="lbStatus${errCls}">${status}</div>`;
  if(LOBBY.state!=='room'){const html0=head+`<div class="lbIdle">
     <div class="lbPanel"><h2>Создать комнату</h2><p>Игра создаст комнату с кодом. Отправь код другу — он введёт его у себя, и вы окажетесь в одном лобби.</p><button class="lbBig" data-l="create" ${off||LOBBY.state==='joining'?'disabled':''}>Создать комнату</button></div>
     <div class="lbPanel"><h2>Присоединиться</h2><p>Введи код, который тебе отправил друг.</p><input id="lbCode" maxlength="6" placeholder="КОД" autocomplete="off" spellcheck="false" value="${LOBBY.state==='joining'?LOBBY.code:''}"><button class="lbBig sec" data-l="join" ${off||LOBBY.state==='joining'?'disabled':''}>Присоединиться к комнате</button></div></div>
     <p style="opacity:.65;font-size:12.5px">Ты — «${profName()}». Имя меняется в Профиле.</p>`;lobbyPut(box,html0);return}
  const o=lobbyOpp(),od=o?o.presence.d:null,host=lobbyIsHost();
  const slot=(who,cls,name,ready,online,isHost,anim)=>{const c=CLASSES[cls];if(!c)return `<div class="lbSlot empty">${who}</div>`;
    return `<div class="lbSlot${ready?' ready':''}${anim?' anim':''}" style="--hc:${c.color};--hcl:${c.color}">${PORTRAITS[cls]?`<img src="${PORTRAITS[cls]}" alt="">`:''}${LOBBY.count?`<div class="lbCount">${LOBBY.count}</div>`:''}
      <div class="inf"><b>${name}</b><em>${c.name}</em><div class="lbChips"><span class="${online?'ok':'bad'}">${online?'На связи':'Отключился'}</span><span class="${ready?'ok':''}">${ready?'Готов':'Выбирает героя'}</span>${isHost?'<span class="host">Хост</span>':''}</div></div></div>`};
  const myAnim=LOBBY.lastMyCls!==LOBBY.cls,opAnim=od&&LOBBY.lastOppCls!==od.c;LOBBY.lastMyCls=LOBBY.cls;LOBBY.lastOppCls=od?od.c:null;
  const mine=slot('',LOBBY.cls,profName()+' (ты)',LOBBY.ready,true,host,myAnim);
  const theirs=o?slot('',od.c,(od.nm||'Друг').slice(0,18),od.st==='ready',true,!host,opAnim):`<div class="lbSlot empty">${LOBBY.oppSeen?'Друг отключился.<br>Ждём, пока он вернётся с этим кодом.':'Ждём друга…<br>Он должен ввести код <b style="color:#ffd98a">'+LOBBY.code+'</b>'}</div>`;
  const heroes=Object.keys(CLASSES).map(k=>`<button data-l="hero" data-c="${k}" class="${k===LOBBY.cls?'on':''}${od&&od.c===k?' opp':''}" title="${CLASSES[k].name}">${PORTRAITS[k]?`<img src="${PORTRAITS[k]}" alt="">`:''}<span>${CLASSES[k].name}</span></button>`).join('');
  const diffs=DIFFS.map((d,i)=>`<option value="${i+1}" ${(coop?(host?LOBBY.diff:(od&&od.df)||LOBBY.diff):0)===i+1?'selected':''}>${i+1}. ${d.n}</option>`).join('');
  const winsV=host?LOBBY.wins:(od&&od.wn)||LOBBY.wins;
  const set=coop?`<div class="lbPanel lbSet"><h2>Комната</h2><label>Сложность ${host?'':'(выбирает хост)'}<select id="lbDiff" ${host&&!LOBBY.ready?'':'disabled'}>${diffs}</select></label><p>Вдвоём врагов больше, мини-боссы и боссы крепче. Хост ведёт мир, гость — своего героя.</p></div>`
    :`<div class="lbPanel lbSet"><h2>Комната</h2><label>Бой до побед ${host?'':'(выбирает хост)'}<select id="lbWins" ${host&&!LOBBY.ready?'':'disabled'}>${[3,5,7].map(n=>`<option value="${n}" ${n===winsV?'selected':''}>${n}</option>`).join('')}</select></label><p>Оба героя максимального уровня со всеми навыками, без предметов.</p></div>`;
  lobbyPut(box,head+`<div class="lbBar"><span>Код комнаты</span><span class="code">${LOBBY.code}</span><button id="lbCopy" data-l="copy">Копировать</button><span class="sp"></span><button data-l="leave">Покинуть комнату</button></div>
    <div class="lbSlots">${mine}<div class="lbVs">${coop?'&amp;':'VS'}</div>${theirs}</div>
    <div class="lbRow"><div class="lbPanel"><h2>Твой герой</h2><div class="lbHeroes${LOBBY.ready?' lock':''}">${heroes}</div></div>${set}</div>
    <div class="lbActs"><button class="lbBig sec" data-l="ready" ${LOBBY.count?'disabled':''}>${LOBBY.ready?'Отменить готовность':'Готов'}</button>${host?`<button class="lbBig go" data-l="start" ${lobbyCanStart()?'':'disabled'}>Начать игру</button>`:''}</div>`)}
/* only touch the page when something changed, and keep a half-typed code and its focus */
function lobbyPut(box,html){if(html===LOBBY.lastHtml)return;LOBBY.lastHtml=html;const inp=document.getElementById('lbCode');const v=inp?inp.value:null,f=inp&&document.activeElement===inp,ss=inp?inp.selectionStart:0;
  box.innerHTML=html;const n=document.getElementById('lbCode');if(n&&v!=null&&LOBBY.state==='idle'){n.value=v;if(f){n.focus();try{n.setSelectionRange(ss,ss)}catch(e){}}}}
