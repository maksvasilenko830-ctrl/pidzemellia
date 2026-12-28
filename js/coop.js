/* ===== COOP: the campaign for two over the artifact's live room.
   The HOST page runs the whole world exactly as in single play (rooms, spawns, mobs, bosses, loot).
   The GUEST page builds the same areas from the same random seed, shows the host's mobs as
   mirrors and plays its own hero. Each page owns its hero:
   · guest damage to a mirror is sent to the host, which applies it to the real mob;
   · host mobs pick the nearer hero; when it is the guest, their melee hits, telegraphed AoE,
     projectiles and ground zones are re-run on the guest page against the guest's hero;
   · XP, gold, kills, boss actions, area changes and victory go host → guest.
   Host → guest events travel by room emits when the host may send them (artifact editors),
   otherwise inside presence; guest → host always inside presence (anyone may set it).
   With two players: mobs spawn about 1.5× as often, mini-bosses get 1.4× and bosses 1.8× HP. ===== */
const COOP={on:false,role:null,nr:null,code:'',cls:null,diff:2,stage:'off',canEmit:false,cr:0,oppPeer:null,ep:'',oppEp:null,
  seq:0,out:[],ring:[],seenSeq:-1,areaN:0,area:null,appliedN:0,ghost:null,gal:[],proxy:null,proxyT:null,mid:0,byId:new Map(),mirrors:new Map(),deadIds:new Set(),
  hits:new Map(),predDead:new Map(),accT:0,sendT:0,evT:0,goldLast:0,spectate:false,lostT:0,allowSpawn:false,waitMsgT:0,pkMesh:[],unsubs:[],started:false,over:false,
  SPAWN:.65,MINI:1.4,BOSS:1.8};
const COOP_RANGED={archer:1,mage:1,necro:1,zeus:1,earth:1,air:1,matter:1,mech:1};
function coopHost(){return S.coop&&COOP.role==='h'}
function coopGuest(){return S.coop&&COOP.role==='g'}

/* ---------- screens ---------- */
(function(){
  const d=document.createElement('div');d.id='coopScr';d.className='scr';d.innerHTML=`<div class="box" style="background:var(--panel);border:2px solid #6b5636;border-radius:14px;padding:20px;width:min(640px,100%)">
    <div class="head" style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px"><h2 style="color:var(--gold);font-size:28px">Кампанія вдвох</h2><button class="btn" id="coopBack">← Меню</button></div>
    <p id="coopStatus" style="min-height:1.3em"></p><p id="coopHero"></p>
    <div id="coopJoin" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0"><button class="btn big" id="coopNew">Створити кімнату</button><span>або</span><input id="coopCode" maxlength="6" placeholder="КОД" autocomplete="off" style="font:700 20px Cinzel,serif;letter-spacing:4px;width:120px;text-transform:uppercase;padding:8px 10px;border-radius:8px;border:2px solid #6b5636;background:#140f18;color:var(--ink);text-align:center"><button class="btn" id="coopGo">Увійти</button></div>
    <div id="coopRoom" style="display:none"><p style="font-size:16px;margin:10px 0">Код кімнати: <b id="coopCodeTxt" style="font:800 26px Cinzel,serif;letter-spacing:5px;color:var(--gold)"></b> — скинь його другу</p><div id="coopPeers" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 14px"></div><button class="btn big" id="coopReady">Готовий</button></div>
    <p id="coopDiag" style="font:12px monospace;opacity:.6;margin-top:8px;word-break:break-all"></p><p style="font-size:12.5px;opacity:.75;margin-top:10px">Ви проходите той самий світ разом: мобів більше, у босів більше здоров’я. Складність обирає той, хто створює кімнату. Кімнату краще створювати власнику гри. Друга треба запросити через «Поділитися», і він має зайти у свій акаунт Claude.</p></div>`;
  document.body.appendChild(d);
  const tb=document.createElement('button');tb.className='btn';tb.id='tCoop';tb.textContent='Кампанія вдвох (онлайн)';tb.title='Пройти гру разом із другом';
  $('tPlay').after(tb);
  tb.onclick=()=>{window.QUICK='coop';window.DRAGON_MODEL='classic';initAudio();setTheme('menu');renderDiff();showScr('title',false);showScr('diffScr',true)};
  $('coopBack').onclick=()=>{coopLeave();showScr('coopScr',false);showScr('title',true);window.QUICK=null};
  $('coopNew').onclick=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<4;i++)c+=A[Math.floor(Math.random()*A.length)];COOP.cr=1;coopJoin(c)};
  $('coopGo').onclick=()=>{const c=($('coopCode').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<3){coopStatus('Введи код кімнати, який тобі скинув друг');return}COOP.cr=0;coopJoin(c)};
  $('coopCode').addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter')$('coopGo').click()});
  $('coopReady').onclick=()=>{if(!COOP.nr)return;const on=COOP.stage!=='ready';COOP.stage=on?'ready':'lobby';$('coopReady').textContent=on?'Чекаю на друга…':'Готовий';coopLobbyPresence();coopRenderPeers();coopCheckStart()};
})();
function coopDiag(){const el=$('coopDiag');if(!el)return;el.textContent=roomDiagText(COOP.nr,COOP.code,'coop-',' · надсилати події: '+(COOP.canEmit?'так':'ні')+(COOP.presErr?' · помилка presence: '+COOP.presErr:'')+(COOP.lastErr?' · помилка '+COOP.lastErr:'')+roomPingText());return;const n=COOP.nr?COOP.nr.peers().length:0;
  el.textContent='зв’язок: '+(DUEL.avail===true?'так':DUEL.avail===false?'ні':'чекаю')+(DUEL.why?' ('+DUEL.why+')':'')+' · кімната: '+(COOP.nr?('coop-'+COOP.code.toLowerCase()+', людей '+n+(COOP.nr.connected&&!COOP.nr.connected()?', офлайн':'')):'—')+' · надсилати події: '+(COOP.canEmit?'так':'ні')+(COOP.lastErr?' · помилка '+COOP.lastErr:'')}
setInterval(()=>{if(!$('coopScr')||!$('coopScr').classList.contains('on'))return;coopDiag();if(COOP.nr&&!COOP.started){coopRenderPeers();coopCheckStart()}
  if(COOP.nr&&!COOP.started&&COOP.joinT&&Date.now()-COOP.joinT>8000&&!coopOpp())coopStatus('Друга в кімнаті '+COOP.code+' не видно. Перевір, що ви обидва в «Кампанія вдвох» (не в «Арені») і код однаковий.')},1000);
function coopStatus(msg){const el=$('coopStatus');if(!el)return;if(msg){el.textContent=msg;return}
  el.textContent=DUEL.avail===false?'Тут гра вдвох недоступна: відкрий цю гру на claude.ai (не з архіву й не за публічним посиланням).':DUEL.avail?(COOP.nr?'З’єднано з кімнатою.':'Створи кімнату або введи код друга.'):'Під’єднуюся до кімнати гри…'}
{const _sg=startGame;startGame=function(cls,quick){if(quick==='coop'){COOP.cls=cls;COOP.diff=S.diff||2;coopOpenLobby();return}return _sg(cls,quick)}}
function coopOpenLobby(){['menu','diffScr','title'].forEach(id=>showScr(id,false));showScr('coopScr',true);const c=CLASSES[COOP.cls];const di=diffInfo(COOP.diff);
  $('coopHero').innerHTML=`Твій герой: <b style="color:${c.color}">${c.name}</b> · складність: <b style="color:${di.c}">${di.n}</b>`;
  $('coopJoin').style.display=COOP.nr?'none':'flex';$('coopRoom').style.display=COOP.nr?'block':'none';if(COOP.nr){COOP.stage='lobby';$('coopReady').textContent='Готовий';coopLobbyPresence();coopRenderPeers()}coopStatus()}
async function coopJoin(code){if(COOP.joining)return;COOP.joining=true;const t0=Date.now();
  const iv=setInterval(()=>coopStatus('Під’єднуюся до claude.ai… '+Math.round((Date.now()-t0)/1000)+' с'),1000);coopStatus('Під’єднуюся до claude.ai…');
  const R=await duelGetRoom(90000);clearInterval(iv);
  if(!R){COOP.joining=false;coopStatus('Не вдалося під’єднатися: '+(DUEL.why||'claude.ai не відповів')+'. Онови сторінку (F5) і спробуй ще раз.');coopDiag();return}
  coopStatus('Заходжу в кімнату '+code+'…');
  try{COOP.nr=mixRoom(await roomJoinTimed(R,'coop-'+code.toLowerCase()),R,code,'coop')}catch(e){COOP.nr=null;COOP.joining=false;coopStatus('Не вдалося зайти в кімнату: '+roomErrText(e)+'.');COOP.lastErr=e&&e.code;coopDiag();return}
  COOP.joining=false;COOP.joinT=Date.now();
  COOP.code=code;COOP.stage='lobby';$('coopCodeTxt').textContent=code;$('coopJoin').style.display='none';$('coopRoom').style.display='block';
  COOP.unsubs.push(COOP.nr.onPeers(()=>{if(COOP.started)return;coopRenderPeers();coopCheckStart()},()=>coopStatus('Зв’язок із кімнатою втрачено.')));
  COOP.unsubs.push(COOP.nr.on('cev',msg=>{if(msg&&!msg.sameTab&&coopGuest())coopRecvBundle(msg.data)}));
  COOP.canEmit=false;try{await COOP.nr.emit('cprobe',{});COOP.canEmit=true}catch(e){COOP.canEmit=false}
  coopLobbyPresence();coopStatus()}
function coopLeave(){if(COOP.nr){try{COOP.unsubs.forEach(u=>u());COOP.nr.leave()}catch(e){}}COOP.unsubs=[];COOP.nr=null;COOP.stage='off';S.coop=false}
function coopLobbyPresence(){if(!COOP.nr)return;COOP.nr.presence({d:{v:1,m:'coop',st:COOP.stage,c:COOP.cls,ce:COOP.canEmit?1:0,cr:COOP.cr,df:COOP.diff}}).then(()=>{COOP.presErr=''}).catch(e=>{COOP.presErr=(e&&(e.code+' '+(e.message||'')))||String(e)})}
function coopOpp(){if(!COOP.nr)return null;const L=COOP.nr.peers().filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence&&p.presence.d&&typeof p.presence.d==='object'&&p.presence.d.m==='coop');
  if(!L.length)return null;if(COOP.oppPeer){const f=L.find(p=>p.peer===COOP.oppPeer);if(f)return f}L.sort((a,b)=>a.peer<b.peer?-1:1);return L[0]}
function coopRenderPeers(){const el=$('coopPeers');if(!el||!COOP.nr)return;const o=coopOpp(),od=o&&o.presence.d,me=CLASSES[COOP.cls],oc=od&&CLASSES[od.c];
  el.innerHTML=`<div class="dpl${COOP.stage==='ready'?' rd':''}"><small>Ти</small><b style="color:${me.color}">${me.name}</b><span>${COOP.stage==='ready'?'Готовий':'Обирає…'}</span></div>`+
    `<div class="dpl${od&&od.st==='ready'?' rd':''}"><small>Друг</small>${o?`<b style="color:${oc?oc.color:'#ddd'}"></b><span>${od.st==='ready'?'Готовий':'Обирає…'}</span>`:'<b>—</b><span>Чекаємо, поки друг зайде з цим кодом</span>'}</div>`;
  if(o&&oc)el.querySelectorAll('.dpl b')[1].textContent=oc.name}
function coopCheckStart(){const o=coopOpp();if(!o||COOP.stage!=='ready'||COOP.started||COOP.countT)return;const od=o.presence.d;if(od.st!=='ready')return;
  /* the page that may emit hosts; if both or neither may, the room's creator hosts */
  const meE=COOP.canEmit?1:0,opE=od.ce?1:0;let host=meE!==opE?meE===1:(COOP.cr?true:od.cr?false:(duelMeCoop()<o.peer));
  COOP.role=host?'h':'g';COOP.oppPeer=o.peer;if(COOP.nr.lock)COOP.nr.lock(COOP.nr.pick(o.peer));if(!host)COOP.diff=od.df||2;
  COOP.countT=1;let n=3;coopStatus((host?'Ти ведеш гру. ':'Друг веде гру. ')+'Старт через 3…');
  const tick=()=>{n--;if(COOP.stage!=='ready'){COOP.countT=0;coopStatus();return}if(n>0){coopStatus((host?'Ти ведеш гру. ':'Друг веде гру. ')+'Старт через '+n+'…');setTimeout(tick,1000)}else{COOP.countT=0;coopBegin()}};setTimeout(tick,1000)}
function duelMeCoop(){const me=COOP.nr&&COOP.nr.peers().find(p=>p.sameTab);return me?me.peer:'z'}

/* ---------- start ---------- */
function coopBegin(){showScr('coopScr',false);COOP.started=true;COOP.stage='play';COOP.ep=Math.random().toString(36).slice(2,8);COOP.seq=0;COOP.ring=[];COOP.out=[];COOP.seenSeq=-1;
  COOP.mirrors.clear();COOP.byId.clear();COOP.deadIds.clear();COOP.areaN=0;COOP.appliedN=0;COOP.spectate=false;COOP.over=false;
  S.diff=COOP.diff;S.coop=true;window.QUICK=null;startGame(COOP.cls);S.coop=true;COOP.goldLast=S.gold;
  if(COOP.role==='g'){S.dmgMul=diffInfo(COOP.diff).dmg;coopStatusHud('Чекаю, поки друг відкриє світ…')}
  $('coopHud').style.display='block';banner('Кампанія вдвох',COOP.role==='h'?'Ти ведеш гру. Друг з’явиться поруч':'Друг веде гру. Ти — у його світі')}
(function(){const h=document.createElement('div');h.id='coopHud';h.style.cssText='position:fixed;top:54px;left:50%;transform:translateX(-50%);z-index:30;display:none;text-align:center;pointer-events:none;font:700 13px Inter,sans-serif;color:#d8f0ff;text-shadow:0 1px 4px #000';document.body.appendChild(h)})();
function coopStatusHud(t){const h=$('coopHud');if(h)h.textContent=t}

/* ---------- seeded areas ---------- */
function coopSeeded(seed,fn){const orig=Math.random;let s=(seed>>>0)||1;Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
  try{return fn()}finally{Math.random=orig}}
['enterStart','enterRoom','enterCorridor','enterHeart','enterGodArena','enterAbyss','enterSecret'].forEach(name=>{const f=window[name];if(typeof f!=='function')return;
  window[name]=function(...a){
    if(coopHost()&&!COOP.inArea){const seed=(Math.random()*4294967295)>>>0;COOP.inArea=true;let r;
      try{r=coopSeeded(seed,()=>f.apply(this,a))}finally{COOP.inArea=false}
      COOP.areaN++;COOP.area={n:COOP.areaN,fn:name,q:a[0]?1:0,st:S.stage,rm:S.room,seed,rt:STAGE_BIOME.slice(),hr:S.heartRun?1:0,gr:S.godRun?1:0,vr:S.voidRun?1:0,df:S.diff};
      COOP.byId.forEach((m,id)=>{if(m.dead)COOP.byId.delete(id)});coopAreaRevive();return r}
    if(coopGuest()&&!COOP.applying)return;   /* the guest only enters areas the host opened */
    return f.apply(this,a)}});
function coopApplyArea(a){if(!a||a.n===COOP.appliedN||!window[a.fn])return;COOP.appliedN=a.n;
  S.stage=a.st;S.room=a.rm;S.heartRun=!!a.hr;S.godRun=!!a.gr;S.voidRun=!!a.vr;S.diff=a.df||2;S.dmgMul=diffInfo().dmg;
  if(Array.isArray(a.rt))a.rt.forEach((b,i)=>{if(typeof b==='string'&&BIOMES[b])STAGE_BIOME[i]=b});
  COOP.areaBusy=true;
  const go=()=>{coopClearMirrors();timers.length=0;COOP.applying=true;try{coopSeeded(a.seed,()=>window[a.fn](!!a.q))}catch(e){console.warn(e)}finally{COOP.applying=false}
    mobs.slice().forEach(m=>{if(!m.cm)killMob(m,true)});S.spawnT=1e9;S.events=[];COOP.areaBusy=false;coopAreaRevive();coopStatusHud('')};
  if(COOP.appliedN>1)transition(go);else go()}
function coopAreaRevive(){if(!COOP.spectate||!P)return;COOP.spectate=false;S.lives=Math.max(1,S.lives);P.dead=false;P.mesh.visible=true;P.mesh.rotation.x=0;P.deathT=null;P.hp=P.maxHp;P.mana=P.maxMana;P.inv=2;banner('Ти знову в бою','Друг протримався — ти повертаєшся')}

/* ---------- host: ids, scaling, proxy for the guest ---------- */
{const _sm=spawnMob;spawnMob=function(type,x,z,o){
  if(coopGuest()&&!COOP.allowSpawn){const m=_sm(type,x,z,o);if(m&&!m.dead)killMob(m,true);return m}
  const m=_sm(type,x,z,o);
  if(coopHost()&&m){m.cid=++COOP.mid;COOP.byId.set(m.cid,m);if(coopGuestActive()&&!m.def.prop){const k=m.def.boss?COOP.BOSS:m.def.mini?COOP.MINI:1;if(k!==1){m.maxHp=Math.round(m.maxHp*k);m.hp=m.maxHp;m.coopK=k}}}
  return m}}
function coopGuestActive(){return coopHost()&&!!COOP.ga}
function coopProxy(){if(!COOP.proxyT){COOP.proxyT={isProxy:true,buff:{},bv:{},dots:[],stacks:[],chg:{},r:.5,y:0,vx:0,vz:0,inv:0,dead:true,hp:1,maxHp:1,x:0,z:0,slowT:0,rootT:0,hitT:0,castT:0};
    COOP.proxy=new Proxy(COOP.proxyT,{get(o,k){if(k in o)return o[k];const h=COOP.hostP;return h?h[k]:undefined}})}return COOP.proxy}
{const _ai=Object.keys(AI);for(const k of _ai){const f=AI[k];if(typeof f!=='function')continue;AI[k]=function(m,dt,c){
  if(coopGuest()&&m.cm)return coopMirrorStep(m,dt);
  if(!coopHost()||!COOP.proxy||COOP.proxyT.dead||!coopGuestActive())return f(m,dt,c);
  const px=COOP.proxyT;m._tgT=(m._tgT||0)-dt;
  if(m._tgT<=0){const dh=P.dead?1e9:Math.hypot(P.x-m.x,P.z-m.z),dg=Math.hypot(px.x-m.x,px.z-m.z);m._tg=dg<dh*.9?1:0;m._tgT=1.2+Math.random()*.8}
  if(!m._tg){if(P.dead&&!m.def.boss)return;return f(m,dt,c)}
  const host=P,dx=px.x-m.x,dz=px.z-m.z,d=Math.hypot(dx,dz)||1;const c2=Object.assign({},c,{d,ux:dx/d,uz:dz/d,tx:px.x,tz:px.z,ally:null,npc:false});
  COOP.hostP=host;P=COOP.proxy;try{return f(m,dt,c2)}finally{P=host}}}}

/* ---------- events: host → guest ---------- */
function coopPush(e){COOP.seq++;e.splice(1,0,COOP.seq);COOP.out.push(e);if(!COOP.canEmit||COOP.role==='g'){COOP.ring.push(e);if(COOP.ring.length>(COOP.role==='g'?6:28))COOP.ring.shift()}}
const _coopClean=o=>{const r={};if(!o)return r;for(const k in o){const v=o[k];if(typeof v==='number'||typeof v==='boolean'||(typeof v==='string'&&v.length<24))r[k]=v;else if(k==='poison'&&v&&typeof v==='object')r.poison={t:+v.t||0,dps:+v.dps||0}}return r};
{const wrap=(name,kind)=>{const f=window[name];if(typeof f!=='function')return;window[name]=function(...a){if(coopHost()&&coopGuestActive()&&!COOP.replay){const n=a.slice(0,a.length-1).map(v=>typeof v==='number'?+v.toFixed(2):0);coopPush(['A',kind,n,_coopClean(a[a.length-1])])}return f.apply(this,a)}};
  wrap('aoeCircle',0);wrap('aoeLine',1);wrap('aoeCone',2);wrap('eShoot',3);wrap('enemyZone',4)}
const _coopFn=['aoeCircle','aoeLine','aoeCone','eShoot','enemyZone'];
function coopReplayAttack(kind,n,o){const f=window[_coopFn[kind]];if(!f)return;COOP.replay=true;try{
  if(kind===0)f(n[0],n[1],n[2],n[3],n[4],o);else if(kind===1)f(n[0],n[1],n[2],n[3],n[4],n[5],n[6],n[7],o);else if(kind===2)f(n[0],n[1],n[2],n[3],n[4],n[5],n[6],n[7],o);
  else if(kind===3)f(n[0],n[1],n[2],n[3],n[4],n[5],o);else if(kind===4)f(n[0],n[1],n[2],n[3],n[4],o)}catch(e){}finally{COOP.replay=false}}
{const _ba=bossAct;bossAct=function(m,name,w,a,r,o){const res=_ba(m,name,w,a,r,o);if(coopHost()&&m&&m.cid&&coopGuestActive())coopPush(['B',m.cid,String(name).slice(0,24),+w||0,+a||0,+r||0,o&&typeof o.face==='number'?+o.face.toFixed(2):null]);return res}}
{const _km=killMob;killMob=function(m,silent){
  if(coopGuest()&&m&&m.cm&&!COOP.removing)return;
  const was=m&&!m.dead;_km(m,silent);if(coopHost()&&was&&m.cid){COOP.byId.delete(m.cid);coopPush(['K',m.cid,silent?1:0])}}}
{const _gx=gainXp;gainXp=function(n){_gx(n);if(coopHost()&&n>0)coopPush(['X',n])}}
{const _hp=hurtPlayer;hurtPlayer=function(d,o){if(P&&P.isProxy){if(coopHost())coopPush(['h',Math.round(d),_coopClean(o)]);return}return _hp(d,o)}}
{const _us=useSkill;useSkill=function(i){if(!S.coop||!P)return _us(i);const m0=P.mana,c0=P.cds[i+1],ch=P.chg&&P.chg[i+1],n0=ch?ch.n:0;const r=_us(i);
  if(P.mana<m0-.01||P.cds[i+1]>c0+.01||(ch&&ch.n<n0))coopPush(['c',i,+mw.x.toFixed(1),+mw.z.toFixed(1),P.lv[i+1]|0,Math.round(P.dmg)]);return r}}
{const _bk=basicAttack;basicAttack=function(){const r=_bk.apply(this,arguments);if(S.coop&&P&&!(typeof VIS!=='undefined'&&VIS)){const now=performance.now();if(now-(COOP.atkT||0)>160){COOP.atkT=now;coopPush(['a',+mw.x.toFixed(1),+mw.z.toFixed(1),Math.round(P.dmg)])}}return r}}
{const _go=gameOver;gameOver=function(win){if(coopHost()&&!COOP.over){COOP.over=true;coopPush(['O',win?1:0]);coopFlush(true)}return _go(win)}}
function coopPickup(k){if(!coopHost()||!COOP.proxyT||COOP.proxyT.dead||!coopGuestActive())return false;if(Math.hypot(COOP.proxyT.x-k.x,COOP.proxyT.z-k.z)<1.4){coopPush(['P',k.type==='hp'?0:k.type==='mp'?1:2]);return true}return false}
/* bundle out every 0.1 s: emits when allowed, presence ring otherwise */
function coopFlush(force){if(!COOP.out.length)return;const batch=COOP.out;COOP.out=[];
  if(COOP.role==='h'&&COOP.canEmit&&COOP.nr){let part=[],size=0;const send=()=>{if(part.length)COOP.nr.emit('cev',{ep:COOP.ep,e:part}).catch(()=>{});part=[];size=0};
    for(const e of batch){const s=JSON.stringify(e).length;if(size+s>3600)send();part.push(e);size+=s}send()}}

/* ---------- receiving ---------- */
function coopRecvBundle(data){if(!data||!Array.isArray(data.e))return;if(data.ep&&data.ep!==COOP.oppEp){COOP.oppEp=data.ep;COOP.seenSeq=-1}for(const e of data.e)coopHandle(e)}
function coopHandle(e){if(!Array.isArray(e)||typeof e[1]!=='number')return;if(e[1]<=COOP.seenSeq)return;COOP.seenSeq=e[1];const t=e[0];
  if(coopGuest()){
    if(t==='A'){if(Array.isArray(e[3]))coopReplayAttack(e[2]|0,e[3].map(v=>+v||0),e[4]&&typeof e[4]==='object'?e[4]:{})}
    else if(t==='h'){if(!P.dead)hurtPlayer(+e[2]||0,e[3]&&typeof e[3]==='object'?e[3]:{})}
    else if(t==='B'){const m=COOP.mirrors.get(e[2]);if(m&&!m.dead){try{bossAct(m,String(e[3]),+e[4]||0,+e[5]||0,+e[6]||0,e[7]!=null?{face:+e[7]}:{})}catch(x){}}}
    else if(t==='K'){COOP.deadIds.add(e[2]);const m=COOP.mirrors.get(e[2]);if(m)coopMirrorDie(m,!!e[3]);COOP.mirrors.delete(e[2])}
    else if(t==='X'){gainXp(+e[2]||0)}
    else if(t==='G'){S.gold+=Math.max(0,+e[2]||0)}
    else if(t==='P'){const k=e[2]|0;SFX.pick();if(k===0){const v=P.maxHp*.3;P.hp=Math.min(P.maxHp,P.hp+v);addText(P.x,2.6,P.z,'+'+Math.round(v)+' HP','#ff7080',1.1)}
      else if(k===1){const v=P.maxMana*.4;P.mana=Math.min(P.maxMana,P.mana+v);addText(P.x,2.6,P.z,'+'+Math.round(v)+' мани','#80b0ff',1.1)}else{S.gold+=15;addText(P.x,2.6,P.z,'+15 ●','#ffd166',1.1)}}
    else if(t==='O'){if(!S.over)gameOver(!!e[2])}
  }
  if((t==='c'||t==='a'||t==='m')&&COOP.ghost)netReplay(COOP.ghost,e);
  else if(t==='H'&&coopHost()&&Array.isArray(e[2])){COOP.dbgH=(COOP.dbgH||0)+1;for(const h of e[2]){COOP.dbgD=(COOP.dbgD||0)+(+h[1]||0);if(!Array.isArray(h))continue;const m=COOP.byId.get(h[0]);if(!m||m.dead||m.untarget)continue;
      if(m.def.prop){killMob(m);continue}const px=COOP.proxyT||{x:m.x,z:m.z};
      hurtMob(m,Math.max(0,+h[1]||0)/(P.dmgMul||1),{remote:1,ally:1,nodge:1,nocrit:1,col:'#9fd8ff',stun:+h[2]||0,slow:+h[3]||0,kb:h[4]?.5:0,kx:px.x,kz:px.z})}}
}

/* ---------- guest: mirrors ---------- */
function coopClearMirrors(){COOP.removing=true;COOP.mirrors.forEach(m=>{if(!m.dead){m.dead=true;scene.remove(m.mesh);if(m._ring)scene.remove(m._ring)}});COOP.removing=false;COOP.mirrors.clear();COOP.deadIds.clear();COOP.pkMesh.forEach(p=>scene.remove(p));COOP.pkMesh=[]}
function coopMirrorDie(m,silent){if(m.dead)return;m.dead=true;if(m._ring)scene.remove(m._ring);
  if(m.def.prop||silent){scene.remove(m.mesh);if(m.def.prop){SFX.chest();burst(m.x,m.z,10,0x7a4a22,.5)}return}
  try{addCorpse(m.mesh,!!(m.mesh.userData.quad||m.def.quadAnim||m.type==='worm'||m.type==='scorpion'))}catch(x){scene.remove(m.mesh)}
  sparks(m.x,gY(m.x,m.z)+1,m.z,0xff5040,m.def.mini||m.def.boss?30:8,5);if(S.boss===m){$('bossWrap').style.display='none';S.boss=null}}
function coopMirrorStep(m,dt){const k=Math.min(1,dt*16);if(m.tx!=null){const age=m.sT?Math.min(.22,(performance.now()-m.sT)/1000+.05):0,mv=(m.fl&1)?1:0;
    const tx=m.tx+(m.svx||0)*age*mv,tz=m.tz+(m.svz||0)*age*mv;m.x+=(tx-m.x)*k;m.z+=(tz-m.z)*k}
  if(m.ty!=null)m.y=(m.y||0)+(m.ty-(m.y||0))*k;const f=m.fl|0;m.moving=f&1?1:0;
  if(f&2){m.atkMax=m.atkMax||.5;m.atk=Math.max(m.atk||0,.2)}else if(m.atk>0)m.atk-=dt;if(f&4)m.strike=Math.max(m.strike||0,.15);m.castT=f&8?.3:Math.max(0,(m.castT||0)-dt);
  if(m.act&&typeof actTick==='function'){try{actTick(m,dt)}catch(x){m.act=null}}
  if(m.tr!=null){let dr=m.tr-m.mesh.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));m.mesh.rotation.y+=dr*Math.min(1,dt*10)}}
function coopSyncMirrors(d,now){if(!Array.isArray(d.ms)||COOP.areaBusy)return;const fresh=d!==COOP.lastSnapD;COOP.lastSnapD=d;
  for(const e of d.ms){if(!Array.isArray(e))continue;const id=e[0],type=e[1];if(typeof id!=='number'||typeof type!=='string'||!MOB[type])continue;if(COOP.deadIds.has(id))continue;const pd=COOP.predDead.get(id);if(pd){if(now-pd<1600)continue;COOP.predDead.delete(id)}
    let m=COOP.mirrors.get(id);
    if(m&&!m.dead&&!mobs.includes(m)){COOP.mirrors.delete(id);m=null}
    if(!m||m.dead){COOP.allowSpawn=true;try{m=spawnMob(type,+e[2]||0,+e[3]||0)}catch(x){m=null}finally{COOP.allowSpawn=false}if(!m)continue;
      m.cm=1;m.cid=id;m.noRot=true;m.spawnT=0;COOP.mirrors.set(id,m);if(m.def.boss){S.boss=m;showBossBar(m)}}
    const nx=+e[2]||0,nz=+e[3]||0;if(fresh){if(m.sT){const ds=(now-m.sT)/1000;if(ds>.01&&ds<1){const cap=v=>Math.max(-14,Math.min(14,v));m.svx=cap((nx-m.sx)/ds)*.6+(m.svx||0)*.4;m.svz=cap((nz-m.sz)/ds)*.6+(m.svz||0)*.4}}m.sx=nx;m.sz=nz;m.sT=now}
    m.tx=nx;m.tz=nz;m.tr=+e[4]||0;m.fl=e[6]|0;m.seenT=now;
    if(e.length>7){m.hp=Math.max(1,+e[7]||1);m.maxHp=Math.max(1,+e[8]||1);m.ty=+e[9]||0;if(typeof e[10]==='string')m.st=e[10];m.untarget=!!e[11]}
    else m.hp=Math.max(1,(+e[5]||0)/100*m.maxHp);
    if(m.lh!=null){if(now-m.lhT<700)m.hp=Math.min(m.hp,Math.max(1,m.lh));else m.lh=null}}
  if(!S.boss||S.boss.dead||!S.boss.cm){for(const m of COOP.mirrors.values())if(!m.dead&&m.def.boss){S.boss=m;showBossBar(m);break}}
  COOP.mirrors.forEach((m,id)=>{if(!m.dead&&now-(m.seenT||0)>6000){COOP.removing=true;m.dead=true;scene.remove(m.mesh);if(m._ring)scene.remove(m._ring);COOP.removing=false;COOP.mirrors.delete(id)}})}
function coopSyncPickups(list){list=Array.isArray(list)?list.slice(0,12):[];const P2=COOP.pkMesh;
  while(P2.length>list.length)scene.remove(P2.pop());
  list.forEach((p,i)=>{const ty=p[0]|0;let mesh=P2[i];if(!mesh||mesh.userData.ty!==ty){if(mesh)scene.remove(mesh);mesh=ty===2?grp(...[0,1,2].map(j=>at(metal(cyl(.12,.12,.04,12),0xffd23a),0,.05+j*.05,0))):potionMesh(ty===0?0xff3040:0x3a80ff);mesh.userData.ty=ty;scene.add(mesh);P2[i]=mesh}
    const x=+p[1]||0,z=+p[2]||0;mesh.position.set(x,gY(x,z)+.15+Math.sin(performance.now()/330)*.12,z);mesh.rotation.y+=.03})}
{const _hm=hurtMob;hurtMob=function(m,d,o){if(!m||!m.cm)return _hm(m,d,o);o=o||{};if(m.dead||m.untarget)return 0;
  if(m.def.prop){coopHit(m.cid,1,0,0,0);return 0}
  const keep=m.hp;m.hp=keep+1e7;const r=_hm(m,d,o);m.hp=keep;m.dead=false;
  if(r>0){coopHit(m.cid,r,o.stun||0,o.slow||0,o.kb?1:0);const now=performance.now();m.lh=(m.lh!=null?m.lh:m.hp)-r;m.lhT=now;m.hp=Math.max(1,m.lh);
    if(m.lh<=0&&!m.def.boss&&!m.def.mini){COOP.predDead.set(m.cid,now);coopMirrorDie(m,false);COOP.mirrors.delete(m.cid)}}return r}}
function coopHit(id,d,st,sl,kb){const h=COOP.hits.get(id)||[id,0,0,0,0];h[1]+=d;h[2]=Math.max(h[2],st);h[3]=Math.max(h[3],sl);h[4]=h[4]||kb;COOP.hits.set(id,h)}

/* ---------- partner ghost (reuses the arena's ghost drawing) ---------- */
function coopGhost(cls){const G0=COOP.ghost;if(G0&&G0.cls===cls)return G0;if(G0)netDropRP(G0);
  const rp=netMakeRP(cls);COOP.ghost={cls,rp,mesh:rp.mesh,x:P?P.x:0,z:P?P.z:0,y:0,walk:0,fall:0};return COOP.ghost}
function coopGhostAllies(list){const save=DUEL.gal;DUEL.gal=COOP.gal;duelGhostAllies(list);COOP.gal=DUEL.gal;DUEL.gal=save}

/* ---------- per frame ---------- */
function coopTick(dt){const o=coopOpp(),d=o&&o.presence.d;const now=performance.now();COOP.ga=!!(o&&d&&d.st==='play');
  if(!o||!d||d.st!=='play'){COOP.lostT+=dt;if(COOP.lostT>4){coopStatusHud(coopHost()?'Друг не на зв’язку — граєш сам':'Зв’язок із другом втрачено…');if(COOP.proxyT)COOP.proxyT.dead=true;if(COOP.ghost)COOP.ghost.mesh.visible=false}}
  else{COOP.lostT=0;if(COOP.ghost)COOP.ghost.mesh.visible=true;
    if(d.ep!==COOP.oppEp&&coopHost()){COOP.oppEp=d.ep;COOP.seenSeq=-1}
    const cls=CLASSES[d.c]?d.c:'tank',g=coopGhost(cls);
    const pr=netPredict(COOP,d),tx=pr.x,tz=pr.z,k=Math.min(1,dt*18),ox=g.x,oz=g.z;g.x+=(tx-g.x)*k;g.z+=(tz-g.z)*k;g.y+=((+d.y||0)-g.y)*k;g.walk+=Math.hypot(g.x-ox,g.z-oz)*1.6;netSyncRP(g,d,dt);
    let dr=(+d.r||0)-g.mesh.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));g.mesh.rotation.y+=dr*Math.min(1,dt*16);
    g.fall+=((d.dead?1:0)-g.fall)*Math.min(1,dt*5);g.mesh.position.set(g.x,gY(g.x,g.z)+g.y-g.fall*.4,g.z);g.mesh.rotation.x=-g.fall*1.35;g.mesh.scale.setScalar(d.fm&&!(g.rp&&g.rp.form)?1.35:1);
    const kind=CLASSES[cls].anim||{tank:'swing',assassin:'stab',archer:'bow',mage:'stab',necro:'stab'}[cls];
    try{animate(g.mesh,{walk:g.walk,moving:d.mv?1:0,kind,strike:+d.sw||0,hit:+d.hi||0,cast:+d.ct||0,roll:+d.ro||0},dt)}catch(x){}
    g.hp=+d.hp||0;g.mh=+d.mh||1;g.dead=!!d.dead;g.out=!!d.out;
    coopGhostAllies(d.al);
    if(coopHost()){const px=coopProxy(),t=COOP.proxyT;t.x=g.x;t.z=g.z;t.y=+d.y||0;t.dead=!!d.dead||!!d.out;t.inv=d.inv?1:0;t.hp=g.hp;t.maxHp=g.mh;t.cls=cls;t.c=CLASSES[cls];t.mesh=g.mesh;t.vx=(g.x-ox)/Math.max(dt,.001);t.vz=(g.z-oz)/Math.max(dt,.001);
      if(Array.isArray(d.ev))for(const e of d.ev)coopHandle(e);
      if(P.dead&&COOP.spectate&&d.out&&!S.over)gameOver(false)}
    else{if(d.ar)coopApplyArea(d.ar);if(d.ep!==COOP.oppEp){COOP.oppEp=d.ep;COOP.seenSeq=-1}
      if(Array.isArray(d.ev))for(const e of d.ev)coopHandle(e);
      coopSyncMirrors(d,now);coopSyncPickups(d.pk);
      if(typeof d.tm==='number')S.time=d.tm;if(A)A.exitOpen=!!d.ex;if(typeof d.ph==='string'&&['fight','boss','cleared','escape','corridor'].includes(d.ph))S.phase=d.ph;
      if(d.over&&!S.over)gameOver(d.over===2)}
    const hs=(CLASSES[cls].name)+' · '+Math.max(0,Math.round(g.hp))+' / '+Math.round(g.mh)+' HP'+(g.out?' · вибув до наступної зони':g.dead?' · відроджується':'');
    if(!COOP.waitMsgT||now>COOP.waitMsgT)coopStatusHud('Друг: '+hs)}
  /* host: gold income is shared */
  if(coopHost()){if(S.gold>COOP.goldLast)coopPush(['G',S.gold-COOP.goldLast]);COOP.goldLast=S.gold}
  /* guest: damage to mirrors goes out ten times a second */
  COOP.accT+=dt;if(COOP.accT>=.07){COOP.accT=0;if(coopGuest()&&COOP.hits.size){const L=[...COOP.hits.values()].map(h=>[h[0],Math.round(h[1]),+h[2].toFixed(2),+h[3].toFixed(2),h[4]]);COOP.hits.clear();
      for(let i=0;i<L.length;i+=24)coopPush(['H',L.slice(i,i+24)])}coopFlush()}
  /* my state out: host 15/s (with the world), guest 20/s */
  COOP.sendT+=dt;const iv=coopHost()?1/22:1/25;if(COOP.sendT>=iv){COOP.sendT=0;coopSendState()}}
function coopSendState(){if(!COOP.nr||!P)return;const mv=Math.hypot(P.x-(COOP.lx||0),P.z-(COOP.lz||0))>.01;COOP.lx=P.x;COOP.lz=P.z;
  const al=(typeof allies!=='undefined'?allies:[]).filter(a=>!a.dead).slice(0,8).map(a=>[String(a.kind).slice(0,16),+a.x.toFixed(1),+a.z.toFixed(1)]);
  const d={v:1,m:'coop',st:'play',c:P.cls,ep:COOP.ep,role:COOP.role,x:+P.x.toFixed(2),z:+P.z.toFixed(2),y:+(P.y||0).toFixed(2),r:+P.mesh.rotation.y.toFixed(2),hp:Math.round(Math.max(0,P.hp)),mh:P.maxHp,mv:mv?1:0,
    sw:P.swing>0?+Math.min(1,P.swing/(P.c.swingT||(P.cls==='archer'?.15:.22))).toFixed(2):0,ct:P.castT>0?+P.castT.toFixed(2):0,ro:P.dash&&P.dash.roll?+(P.dash.t/P.dash.T).toFixed(2):0,hi:P.hitT>0?+(P.hitT/.2).toFixed(2):0,
    dead:P.dead?1:0,out:COOP.spectate?1:0,fm:P.form?1:0,inv:(P.inv>0||(P.buff&&P.buff.asc>0))?1:0,al,ev:COOP.ring};
  if(coopHost()){d.ar=COOP.area;d.tm=Math.ceil(S.time||0);d.ph=S.phase;d.ex=A&&A.exitOpen?1:0;if(S.over)d.over=COOP.overWin?2:1;
    d.pk=pickups.slice(0,12).map(k=>[k.type==='hp'?0:k.type==='mp'?1:2,+k.x.toFixed(1),+k.z.toFixed(1)]);
    const gx=COOP.proxyT&&!COOP.proxyT.dead?COOP.proxyT.x:P.x,gz=COOP.proxyT&&!COOP.proxyT.dead?COOP.proxyT.z:P.z;
    const L=mobs.filter(m=>!m.dead&&m.cid).sort((a,b)=>((b.def.boss?2:b.def.mini?1:0)-(a.def.boss?2:a.def.mini?1:0))||(Math.hypot(a.x-gx,a.z-gz)-Math.hypot(b.x-gx,b.z-gz)));
    let size=JSON.stringify(d).length;const ms=[];
    for(const m of L){const fl=(m.moving?1:0)|(m.atk>0?2:0)|(m.strike>0?4:0)|(m.castT>0?8:0);
      const e=[m.cid,m.type,+m.x.toFixed(1),+m.z.toFixed(1),+m.mesh.rotation.y.toFixed(2),Math.max(1,Math.round(m.hp/Math.max(1,m.maxHp)*100)),fl];
      if(m.def.boss||m.def.mini)e.push(Math.round(m.hp),Math.round(m.maxHp),+(m.y||0).toFixed(2),typeof m.st==='string'?m.st.slice(0,10):'',m.untarget?1:0);
      const s=JSON.stringify(e).length+1;if(size+s>3800)break;size+=s;ms.push(e)}
    d.ms=ms}
  let txt=JSON.stringify(d);while(txt.length>4000&&d.ev.length){d.ev=d.ev.slice(1);txt=JSON.stringify(d)}
  COOP.hb=((COOP.hb||0)+1)%100000;d.hb=COOP.hb;COOP.nr.presence({d}).catch(e=>{COOP.presErr=(e&&e.code)||String(e)})}
{const _up=update;update=function(dt){_up(dt);if(S.coop&&P&&COOP.nr&&COOP.started)coopTick(dt)}}

/* ---------- deaths, waiting at exits, partner HP bar ---------- */
{const _pd=playerDie;playerDie=function(msg){if(!S.coop||!P||P.dead)return _pd(msg);
  const partnerUp=(()=>{const o=coopOpp(),d=o&&o.presence.d;return !!(d&&d.st==='play'&&!d.out)})();
  if(S.lives<=1&&partnerUp){P.dead=true;P.hp=0;P.deathT=0;endCh();P.buff={};P.dots=[];P.slowT=P.rootT=0;SFX.die();S.lives=0;COOP.spectate=true;
    banner('Ти вибув','Друг ще б’ється — повернешся в наступній зоні');return}
  if(coopGuest()&&S.lives<=1){S.lives=1}
  return _pd(msg)}}
{const _na=nextArea;nextArea=function(){if(coopGuest())return;
  if(coopHost()&&coopGuestActive()&&A&&(A.kind==='corridor'||A.kind==='start')&&COOP.proxyT&&!COOP.proxyT.dead){const t=COOP.proxyT;
    if(!(t.x>A.w/2-3&&Math.abs(t.z)<3.2)){const now=performance.now();if(now>(COOP.waitBan||0)){COOP.waitBan=now+4000;banner('Чекаємо на друга','Він має підійти до виходу')}return}}
  return _na()}}
{const _rl=roomLogic;roomLogic=function(dt){if(coopGuest())return;return _rl(dt)}}
{const _go2=gameOver;gameOver=function(win){if(coopHost())COOP.overWin=!!win;return _go2(win)}}
{const _do=drawOverlay;drawOverlay=function(){_do();const g=COOP.ghost;if(!S.coop||!g||!g.mesh.visible)return;
  const s=toScreen(g.x,g.y+gY(g.x,g.z)+2.9,g.z);if(s.v===false)return;const w=70,f=Math.max(0,Math.min(1,g.hp/Math.max(1,g.mh)));
  ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(s.x-w/2-2,s.y-2,w+4,9);ctx.fillStyle='#50d070';ctx.fillRect(s.x-w/2,s.y,w*f,5);
  const nm='Друг · '+CLASSES[g.cls].name;ctx.font='700 13px Inter,sans-serif';label(nm,s.x-ctx.measureText(nm).width/2,s.y-6,'#b0ffc0','700 13px Inter,sans-serif')}}

/* back to the menu: leave the shared room, so the next game alone is really alone (no partner figure, no shared areas) */
{const _tm=toMenu;toMenu=function(){if(S.coop||COOP.nr||COOP.ghost){coopLeave();try{coopClearMirrors()}catch(e){}if(COOP.ghost){netDropRP(COOP.ghost);COOP.ghost=null}$('coopHud').style.display='none';window.QUICK=null}return _tm()}}
/* a partner who closed the game can leave their last state behind: if it stops changing for 4 s, treat them as gone */
{const _co=coopOpp;coopOpp=function(){const o=_co(),d=o&&o.presence&&o.presence.d;if(!d||d.hb==null||d.st!=='play')return o;
  const now=performance.now();if(d.hb!==COOP.lastHb){COOP.lastHb=d.hb;COOP.hbAt=now}return now-(COOP.hbAt||now)>4000?null:o}}
