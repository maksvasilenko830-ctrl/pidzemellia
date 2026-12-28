/* ===== DUEL: online 1v1 arena through the artifact's live room.
   Each player's page is the authority for its own hero: it sends its position, animation, HP and
   a short log of events (casts, attacks, damage dealt to the opponent, deaths) through presence,
   which any admitted viewer may set. The opponent appears as a ghost hero plus an invisible
   stand-in mob, so every existing skill, projectile and summon can hit it unchanged; damage the
   stand-in takes is forwarded to the other page, which applies it to its real hero. ===== */
const DUEL={room:null,avail:null,nr:null,code:'',cls:null,stage:'off',seq:0,ev:[],seen:-1,oppPeer:null,ghost:null,dummy:null,
  deaths:0,ep:'',oppEp:null,dmgAcc:0,stunAcc:0,slowAcc:0,accT:0,sendT:0,countT:0,side:0,K:.6,HPK:.95,WIN:5,over:false,mt:0,rq:0,lastX:0,lastZ:0,lostT:0,atkT:0,gal:[],unsub:null};
const DUEL_RANGED={archer:1,mage:1,necro:1,zeus:1,earth:1,air:1,matter:1,mech:1};
/* the room arrives from claude.ai some time after load (up to a minute); wait for it instead of giving up */
DUEL.why='';
DUEL.roomP=new Promise(res=>{let tries=0;const go=()=>{
  if(window.claude&&typeof claude.use==='function'){DUEL.why='чекаю відповіді claude.ai';
    claude.use('room').then(r=>{DUEL.room=r;DUEL.avail=!!r;DUEL.why=r?'':'claude.ai не дає цьому акаунту з’єднання з кімнатами гри';try{duelStatus();coopStatus()}catch(e){}res(r)})
      .catch(e=>{DUEL.avail=false;DUEL.why='помилка claude.ai: '+((e&&e.code)||e);try{duelStatus();coopStatus()}catch(x){}res(null)});return}
  if(++tries>240){DUEL.avail=false;DUEL.why='гру відкрито не на claude.ai (наприклад, з архіву)';try{duelStatus();coopStatus()}catch(e){}res(null);return}
  setTimeout(go,250)};setTimeout(go,0)});
async function duelGetRoom(ms){if(DUEL.room)return DUEL.room;if(DUEL.avail===false)return null;return Promise.race([DUEL.roomP,new Promise(r=>setTimeout(()=>r(null),ms))])}
function roomJoinTimed(R,name){return Promise.race([R.join(name),new Promise((_,rej)=>setTimeout(()=>rej({code:'timeout'}),15000))])}
/* Both channels at once: the named room for this code, and the artifact's shared room where peers
   carry the same room key. Whichever shows the other player is locked in when the match starts. */
function mixRoom(named,lobby,code,mode){let via=null;const tag=mode+'-'+code.toLowerCase();
  const lp=()=>lobby?lobby.peers().filter(p=>p.sameTab||(p.presence&&p.presence.d&&p.presence.d.rk===tag)):[];
  const others=L=>L.some(p=>!p.sameTab&&p.presence&&p.presence.d&&typeof p.presence.d==='object');
  return {named,lobby,tag,get via(){return via},lock(v){via=v},
    namedPeers:()=>named.peers(),lobbyPeers:lp,
    peers(){if(via==='n')return named.peers();if(via==='l')return lp();const n=named.peers();if(others(n))return n;const l=lp();if(others(l))return l;return n},
    pick(peer){if(named.peers().some(p=>p.peer===peer&&!p.sameTab))return 'n';return lobby&&lp().some(p=>p.peer===peer)?'l':'n'},
    presence(patch){const d=patch&&patch.d?Object.assign({},patch.d,{rk:tag}):patch.d;const q={d};
      if(via==='n'||!lobby)return named.presence(q);if(via==='l')return lobby.presence(q);return Promise.all([named.presence(q),lobby.presence(q)])},
    emit(topic,data){const x=Object.assign({},data||{},{rk:tag});return via==='l'&&lobby?lobby.emit(topic,x):named.emit(topic,x)},
    on(topic,fn){const f=msg=>{if(msg&&msg.data&&msg.data.rk&&msg.data.rk!==tag)return;fn(msg)};const u1=named.on(topic,f),u2=lobby?lobby.on(topic,f):null;return ()=>{u1();u2&&u2()}},
    onPeers(fn,err){const u1=named.onPeers(fn,err),u2=lobby?lobby.onPeers(fn):null;return ()=>{u1();u2&&u2()}},
    connected(){return named.connected()||(lobby?lobby.connected():false)},
    leave(){try{lobby&&lobby.presence({d:null}).catch(()=>{})}catch(e){}return named.leave()}}}
function roomErrText(e){const c=e&&e.code;return c==='not_permitted'?'claude.ai не пускає цей акаунт у кімнати гри (код not_permitted)':c==='timeout'?'claude.ai не відповів за 15 с':c==='limit_reached'?'забагато кімнат одночасно (limit_reached)':'помилка '+(c||e)}

/* ---------- screens ---------- */
(function(){const st=document.createElement('style');st.textContent=`
#duelScr .box{background:var(--panel);border:2px solid #6b5636;border-radius:14px;padding:20px;width:min(640px,100%)}
#duelScr .head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}#duelScr h2{color:var(--gold);font-size:28px}
#duelJoin{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0}#duelCode{font:700 20px Cinzel,serif;letter-spacing:4px;width:120px;text-transform:uppercase;padding:8px 10px;border-radius:8px;border:2px solid #6b5636;background:#140f18;color:var(--ink);text-align:center}
#duelRoom .code{font-size:16px;margin:10px 0}#duelRoom .code b{font:800 26px Cinzel,serif;letter-spacing:5px;color:var(--gold)}
#duelPeers{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 14px}.dpl{padding:12px;border-radius:10px;background:#1d1724;border:2px solid #3d3146}.dpl b{display:block;font-family:Cinzel,serif;font-size:17px}.dpl.rd{border-color:#5fd07a}
#duelStatus{min-height:1.3em;opacity:.9}#duelScr .note{font-size:12.5px;opacity:.75;margin-top:10px}
#duelHud{position:fixed;top:54px;left:50%;transform:translateX(-50%);z-index:30;display:none;text-align:center;pointer-events:none;font-family:Cinzel,serif}
#duelHud .sc{font-size:30px;font-weight:800;color:#fff;text-shadow:0 2px 6px #000}#duelHud .sc span{color:var(--gold)}#duelHud .op{font-size:13px;color:#ffd0c0;text-shadow:0 1px 4px #000;margin-top:2px}
#duelEnd{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:safe center;flex-direction:column;gap:14px;background:rgba(10,6,14,.72)}#duelEnd.on{display:flex}#duelEnd h1{font-size:54px;color:var(--gold)}#duelEnd p{opacity:.9}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='duelScr';d.className='scr';d.innerHTML=`<div class="box"><div class="head"><h2>Арена 1×1</h2><button class="btn" id="duelBack">← Меню</button></div>
    <p id="duelStatus"></p><p id="duelHero"></p>
    <div id="duelJoin"><button class="btn big" id="duelNew">Створити кімнату</button><span>або</span><input id="duelCode" maxlength="6" placeholder="КОД" autocomplete="off"><button class="btn" id="duelGo">Увійти</button></div>
    <div id="duelRoom" style="display:none"><p class="code">Код кімнати: <b id="duelCodeTxt"></b> — скинь його другу</p><div id="duelPeers"></div><button class="btn big" id="duelReady">Готовий</button></div>
    <p id="duelDiag" style="font:12px monospace;opacity:.6;margin-top:8px;word-break:break-all"></p><p class="note">Грати вдвох можна лише в цій грі на claude.ai. Друга треба запросити через «Поділитися», і він має зайти у свій акаунт Claude. Бій до ${DUEL.WIN} перемог, обидва герої на максимальному рівні, без предметів.</p></div>`;
  document.body.appendChild(d);
  const h=document.createElement('div');h.id='duelHud';h.innerHTML='<div class="sc">Ти <span id="dsMe">0</span> : <span id="dsOp">0</span> Суперник</div><div class="op" id="dsTxt"></div>';document.body.appendChild(h);
  const e=document.createElement('div');e.id='duelEnd';e.innerHTML='<h1 id="deT">Перемога!</h1><p id="deP"></p><div style="display:flex;gap:12px"><button class="btn big" id="deRe">Реванш</button><button class="btn" id="deMenu">У меню</button></div>';document.body.appendChild(e);
  const tb=document.createElement('button');tb.className='btn';tb.id='tDuel';tb.textContent='Арена 1×1 (онлайн)';tb.title='Бій проти друга через інтернет';
  const after=$('tTest')||$('tPlay');after.after(tb);
  tb.onclick=()=>{initAudio();setTheme('menu');window.QUICK='duel';$('menuMode').style.color='#ff9a60';$('menuMode').textContent='Арена 1×1 · обери героя для бою з другом';showScr('title',false);showScr('menu',true)};
  $('duelBack').onclick=()=>{duelLeave();showScr('duelScr',false);showScr('title',true);window.QUICK=null};
  $('duelNew').onclick=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<4;i++)c+=A[Math.floor(Math.random()*A.length)];duelJoin(c)};
  $('duelGo').onclick=()=>{const c=($('duelCode').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<3){duelStatus('Введи код кімнати, який тобі скинув друг');return}duelJoin(c)};
  $('duelCode').addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter')$('duelGo').click()});
  $('duelReady').onclick=()=>{if(!DUEL.nr)return;const on=DUEL.stage!=='ready';DUEL.stage=on?'ready':'lobby';$('duelReady').textContent=on?'Чекаю на суперника…':'Готовий';duelPresence();duelRenderPeers()};
  $('deRe').onclick=()=>{DUEL.rq=DUEL.mt+1;$('deRe').textContent='Чекаю на суперника…';$('deRe').disabled=true};
  $('deMenu').onclick=()=>{window.QUICK=null;toMenu()};
})();
function duelStatus(msg){const el=$('duelStatus');if(!el)return;
  if(msg){el.textContent=msg;return}
  el.textContent=DUEL.avail===false?'Тут гра вдвох недоступна: відкрий цю гру на claude.ai (не з архіву й не за публічним посиланням).':DUEL.avail?(DUEL.nr?'З’єднано з кімнатою.':'Створи кімнату або введи код друга.'):'Під’єднуюся до кімнати гри…'}
function duelOpenLobby(){showScr('menu',false);showScr('duelScr',true);const c=CLASSES[DUEL.cls];$('duelHero').innerHTML=`Твій герой: <b style="color:${c.color}">${c.name}</b>`;
  $('duelJoin').style.display=DUEL.nr?'none':'flex';$('duelRoom').style.display=DUEL.nr?'block':'none';if(DUEL.nr){DUEL.stage='lobby';$('duelReady').textContent='Готовий';duelPresence();duelRenderPeers()}duelStatus()}
async function duelJoin(code){if(DUEL.joining)return;DUEL.joining=true;const t0=Date.now();
  const iv=setInterval(()=>duelStatus('Під’єднуюся до claude.ai… '+Math.round((Date.now()-t0)/1000)+' с'),1000);duelStatus('Під’єднуюся до claude.ai…');
  const R=await duelGetRoom(90000);clearInterval(iv);
  if(!R){DUEL.joining=false;duelStatus('Не вдалося під’єднатися: '+(DUEL.why||'claude.ai не відповів')+'. Онови сторінку (F5) і спробуй ще раз.');return}
  duelStatus('Заходжу в кімнату '+code+'…');
  try{DUEL.nr=mixRoom(await roomJoinTimed(R,'duel-'+code.toLowerCase()),R,code,'duel')}catch(e){DUEL.nr=null;DUEL.joining=false;duelStatus('Не вдалося зайти в кімнату: '+roomErrText(e)+'.');return}
  DUEL.joining=false;
  DUEL.code=code;DUEL.stage='lobby';$('duelCodeTxt').textContent=code;$('duelJoin').style.display='none';$('duelRoom').style.display='block';
  DUEL.unsub=DUEL.nr.onPeers(()=>{if(DUEL.stage==='duel')return;duelRenderPeers();duelCheckStart()},()=>{duelStatus('Зв’язок із кімнатою втрачено.')});
  duelPresence();duelStatus()}
function duelLeave(){if(DUEL.nr){try{DUEL.unsub&&DUEL.unsub();DUEL.nr.leave()}catch(e){}}DUEL.nr=null;DUEL.stage='off';S.duel=false}
function duelMe(){return DUEL.nr?DUEL.nr.peers().find(p=>p.sameTab):null}
function duelOpp(){if(!DUEL.nr)return null;const L=DUEL.nr.peers().filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence&&p.presence.d&&typeof p.presence.d==='object');
  if(!L.length)return null;if(DUEL.oppPeer){const f=L.find(p=>p.peer===DUEL.oppPeer);if(f)return f}L.sort((a,b)=>a.peer<b.peer?-1:1);return L[0]}
function duelRenderPeers(){const el=$('duelPeers');if(!el||!DUEL.nr)return;const o=duelOpp(),od=o&&o.presence.d;const me=CLASSES[DUEL.cls];
  const oc=od&&CLASSES[od.c];
  el.innerHTML=`<div class="dpl${DUEL.stage==='ready'?' rd':''}"><small>Ти</small><b style="color:${me.color}">${me.name}</b><span>${DUEL.stage==='ready'?'Готовий':'Обирає…'}</span></div>`+
    `<div class="dpl${od&&od.st==='ready'?' rd':''}"><small>Суперник</small>${o?`<b style="color:${oc?oc.color:'#ddd'}"></b><span>${od.st==='ready'?'Готовий':'Обирає…'}</span>`:'<b>—</b><span>Чекаємо, поки друг зайде з цим кодом</span>'}</div>`;
  if(o&&oc)el.querySelectorAll('.dpl b')[1].textContent=oc.name}
function duelCheckStart(){const o=duelOpp();if(!o||DUEL.stage!=='ready'||DUEL.countT>0)return;const od=o.presence.d;if(od.st!=='ready'&&od.st!=='duel')return;
  DUEL.oppPeer=o.peer;if(DUEL.nr.lock)DUEL.nr.lock(DUEL.nr.pick(o.peer));const me=duelMe();DUEL.side=me&&me.peer>o.peer?1:0;DUEL.countT=1;let n=3;duelStatus('Бій починається через 3…');
  const tick=()=>{n--;if(DUEL.stage!=='ready'){DUEL.countT=0;duelStatus();return}if(n>0){duelStatus('Бій починається через '+n+'…');setTimeout(tick,1000)}else{DUEL.countT=0;duelBegin()}};setTimeout(tick,1000)}
function duelPresence(extra){if(!DUEL.nr)return;DUEL.hb=((DUEL.hb||0)+1)%100000;const d=Object.assign({v:1,st:DUEL.stage,c:DUEL.cls,hb:DUEL.hb},extra||{});DUEL.nr.presence({d}).then(()=>{DUEL.presErr=''}).catch(e=>{DUEL.presErr=(e&&(e.code+' '+(e.message||'')))||String(e)})}

/* ---------- the fight ---------- */
{const _sg=startGame;startGame=function(cls,quick){if(quick==='duel'){DUEL.cls=cls;duelOpenLobby();return}return _sg(cls,quick)}}
function duelBegin(){showScr('duelScr',false);
  startGame(DUEL.cls,'duelgo');S.duel=true;S.dmgMul=1;DUEL.stage='duel';DUEL.ep=Math.random().toString(36).slice(2,8);DUEL.oppEp=null;DUEL.deaths=0;DUEL.ev=[];DUEL.seq=0;DUEL.seen=-1;DUEL.over=false;DUEL.mt=0;DUEL.rq=0;
  P.dead=false;let g=0;while(P.lvl<18&&g++<60)gainXp(needXp()-P.xp);for(let pass=0;pass<20;pass++)for(let i=0;i<5;i++)if(canLevel(i))levelUp(i);
  S.gold=0;S.heat=0;S.stage=1;S.room=1;texts=[];
  buildArea(40,26,'boss','crystal');S.phase='duel';A.mission=null;A.sage=null;A.exitOpen=false;S.lock=false;setTheme('boss');setWeather('none');
  computeStats();P.hp=P.maxHp;P.mana=P.maxMana;P.cds=P.cds.map(()=>0);P.dmgMul=1;P.inv=1.5;duelSpawnPos();
  $('stageTxt').textContent='Арена 1×1 · кімната '+DUEL.code;$('duelHud').style.display='block';$('duelEnd').classList.remove('on');
  banner('Арена 1×1','Бій до '+DUEL.WIN+' перемог. Удачі!');duelPresence()}
function duelSpawnPos(){P.x=DUEL.side?13:-13;P.z=0;P.y=0;P.mesh.rotation.y=DUEL.side?-Math.PI/2:Math.PI/2;DUEL.lastX=P.x;DUEL.lastZ=P.z}
/* 2.5: heroes deal about 63% of their old damage without items (duels have none), so duel health is lower to keep the same pace */
{const _cs=computeStats;computeStats=function(){_cs();if(S.duel&&P){const r=P.hp/P.maxHp;P.maxHp=Math.round(P.maxHp*DUEL.HPK);P.hp=Math.max(1,r*P.maxHp)}}}
function duelPush(e){DUEL.seq++;e.splice(1,0,DUEL.seq);DUEL.ev.push(e);if(DUEL.ev.length>16)DUEL.ev.shift()}
function duelGhost(cls){const G0=DUEL.ghost;if(G0&&G0.cls===cls)return G0;if(G0)netDropRP(G0);
  const rp=netMakeRP(cls);DUEL.ghost={cls,rp,mesh:rp.mesh,x:DUEL.side?-13:13,z:0,y:0,r:0,walk:0,fall:0};return DUEL.ghost}
function duelDummy(){let m=DUEL.dummy;if(m&&!m.dead&&mobs.includes(m))return m;
  m=spawnMob('skelWarrior',DUEL.side?-13:13,0);m.duel=1;m.def=Object.assign({},m.def,{name:'Суперник',dodge:0,boss:false,mini:false,xp:0,gold:0});m.mesh.visible=false;m.stun=1e9;m.r=.6;m.mirror=m.hp;DUEL.dummy=m;return m}
function duelGhostAllies(list){const G=DUEL.gal;list=Array.isArray(list)?list.slice(0,10):[];
  for(let i=0;i<Math.max(G.length,list.length);i++){const a=list[i],g=G[i];
    if(!a){if(g){scene.remove(g.mesh);G[i]=null}continue}
    const kind=String(a[0]).slice(0,16);if(!g||g.kind!==kind){if(g)scene.remove(g.mesh);let mesh;try{mesh=buildArmyUnit(kind)}catch(e){mesh=null}
      if(!mesh){mesh=new THREE.Mesh(new THREE.SphereGeometry(.45,12,10),new THREE.MeshLambertMaterial({color:0x90c0a0}))}
      mesh.rotation.order='YXZ';scene.add(mesh);G[i]={kind,mesh,x:+a[1]||0,z:+a[2]||0,walk:0}}
    const q=G[i],tx=+a[1]||0,tz=+a[2]||0,dx=tx-q.x,dz=tz-q.z,dd=Math.hypot(dx,dz);q.x+=dx*.25;q.z+=dz*.25;q.walk+=dd*1.2;
    if(dd>.02)q.mesh.rotation.y=Math.atan2(dx,dz);q.mesh.position.set(q.x,gY(q.x,q.z),q.z);try{animate(q.mesh,{walk:q.walk,moving:dd>.03?1:0},.033)}catch(e){}}
  DUEL.gal=G.filter(Boolean).length?G:[]}
function duelClearGhosts(){if(DUEL.ghost){scene.remove(DUEL.ghost.mesh);DUEL.ghost=null}DUEL.gal.forEach(g=>g&&scene.remove(g.mesh));DUEL.gal=[];if(DUEL.dummy){DUEL.dummy.duel=0;DUEL.dummy=null}}
function duelTracer(x0,z0,x1,z1,col){const o=orbMesh(col,.16);const y0=gY(x0,z0)+1.3,y1=gY(x1,z1)+1.1;addFx(o,.22,(e,k)=>{o.position.set(lerp(x0,x1,k),lerp(y0,y1,k),lerp(z0,z1,k))})}
function duelHandle(e,g,cls){const t=e[0];
  if(t==='h'){const d=+e[2]||0;if(d>0&&!P.dead){hurtPlayer(Math.min(d,P.maxHp*.6),{pvp:1});if(+e[3]>0)P.rootT=Math.max(P.rootT,Math.min(1.1,e[3]*.6));if(+e[4]>0)P.slowT=Math.max(P.slowT,Math.min(2,e[4]*.6))}}
  else if((t==='c'||t==='a'||t==='m')&&g){if(DUEL.dummy)DUEL.dummy.untarget=true;netReplay(g,e);if(DUEL.dummy)DUEL.dummy.untarget=false}
  else if(t==='d'){addText(g?g.x:0,3.4,g?g.z:0,'Переможений!','#ffd166',1.6);SFX.cap&&SFX.cap()}}
function duelTick(dt){const o=duelOpp(),d=o&&o.presence.d;
  if(!o||!d||d.st!=='duel'){DUEL.lostT+=dt;if(DUEL.lostT>3){$('dsTxt').textContent='Суперник відключився або ще заходить…';if(DUEL.dummy)DUEL.dummy.untarget=true}}
  else{DUEL.lostT=0;const cls=CLASSES[d.c]?d.c:'tank';const g=duelGhost(cls);const m=duelDummy();
    const pr=netPredict(DUEL,d);const tx=pr.x,tz=pr.z;const k=Math.min(1,dt*18);const ox=g.x,oz=g.z;g.x+=(tx-g.x)*k;g.z+=(tz-g.z)*k;g.y+=((+d.y||0)-g.y)*k;
    const mv=Math.hypot(g.x-ox,g.z-oz);g.walk+=mv*1.6;netSyncRP(g,d,dt);g.r=+d.r||0;let dr=g.r-g.mesh.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));g.mesh.rotation.y+=dr*Math.min(1,dt*16);
    g.fall+=((d.dead?1:0)-g.fall)*Math.min(1,dt*5);g.mesh.position.set(g.x,gY(g.x,g.z)+g.y-g.fall*.4,g.z);g.mesh.rotation.x=-g.fall*1.35;
    const kind=CLASSES[cls].anim||{tank:'swing',assassin:'stab',archer:'bow',mage:'stab',necro:'stab'}[cls];
    try{animate(g.mesh,{walk:g.walk,moving:d.mv?1:0,kind,strike:+d.sw||0,hit:+d.hi||0,cast:+d.ct||0,roll:+d.ro||0},dt)}catch(x){}
    const sc=d.fm&&!(g.rp&&g.rp.form)?1.35:1;g.mesh.scale.setScalar(sc);
    m.x=g.x;m.z=g.z;m.mirror=Math.max(1,+d.hp||1);m.hp=m.mirror;m.maxHp=Math.max(1,+d.mh||1);m.untarget=!!d.dead;m.stun=1e9;
    if(d.ep!==DUEL.oppEp){DUEL.oppEp=d.ep;DUEL.seen=mxSafe(d.ev)}
    if(Array.isArray(d.ev))for(const e of d.ev){if(!Array.isArray(e)||typeof e[1]!=='number')continue;if(e[1]>DUEL.seen){duelHandle(e,g,cls)}}
    if(Array.isArray(d.ev)&&d.ev.length){const mx=Math.max(...d.ev.map(e=>+e[1]||0));if(mx>DUEL.seen)DUEL.seen=mx}
    duelGhostAllies(d.al);
    const oppDeaths=Math.max(0,d.dth|0);$('dsMe').textContent=oppDeaths;$('dsOp').textContent=DUEL.deaths;
    $('dsTxt').textContent=(CLASSES[cls].name)+' · '+Math.max(0,Math.round(+d.hp||0))+' / '+Math.round(+d.mh||0)+' HP';
    if(!DUEL.over&&(oppDeaths>=DUEL.WIN||DUEL.deaths>=DUEL.WIN))duelEndMatch(oppDeaths>=DUEL.WIN);
    if(DUEL.over&&DUEL.rq===DUEL.mt+1&&((d.rq|0)===DUEL.mt+1||(d.mt|0)===DUEL.mt+1))duelRematch()}
  /* my state out, about 30 times a second */
  DUEL.accT+=dt;if(DUEL.accT>=.1){DUEL.accT=0;if(DUEL.dmgAcc>0){duelPush(['h',Math.round(DUEL.dmgAcc),+DUEL.stunAcc.toFixed(2),+DUEL.slowAcc.toFixed(2)]);DUEL.dmgAcc=0;DUEL.stunAcc=0;DUEL.slowAcc=0}}
  DUEL.sendT+=dt;if(DUEL.sendT>=1/30){DUEL.sendT=0;const mv=Math.hypot(P.x-DUEL.lastX,P.z-DUEL.lastZ)>.004;DUEL.lastX=P.x;DUEL.lastZ=P.z;
    const al=(typeof allies!=='undefined'?allies:[]).filter(a=>!a.dead).slice(0,10).map(a=>[String(a.kind).slice(0,16),+a.x.toFixed(1),+a.z.toFixed(1)]);
    duelPresence({x:+P.x.toFixed(2),z:+P.z.toFixed(2),y:+(P.y||0).toFixed(2),r:+P.mesh.rotation.y.toFixed(2),hp:Math.round(Math.max(0,P.hp)),mh:P.maxHp,mv:mv?1:0,
      sw:P.swing>0?+Math.min(1,P.swing/(P.c.swingT||(P.cls==='archer'?.15:.22))).toFixed(2):0,ct:P.castT>0?+P.castT.toFixed(2):0,ro:P.dash&&P.dash.roll?+(P.dash.t/P.dash.T).toFixed(2):0,
      hi:P.hitT>0?+(P.hitT/.2).toFixed(2):0,dead:P.dead?1:0,ep:DUEL.ep,fm:P.form?1:0,dth:DUEL.deaths,ev:DUEL.ev,al,mt:DUEL.mt,rq:DUEL.rq})}}
function mxSafe(ev){return Array.isArray(ev)&&ev.length?Math.max(...ev.map(e=>+e[1]||0)):-1}
function duelEndMatch(win){DUEL.over=true;$('deT').textContent=win?'Перемога!':'Поразка';$('deP').textContent=win?'Ти переміг друга. Ще раз?':'Цього разу друг сильніший. Реванш?';
  $('deRe').textContent='Реванш';$('deRe').disabled=false;$('duelEnd').classList.add('on');if(win&&SFX.victory)SFX.victory()}
function duelRematch(){DUEL.over=false;DUEL.mt++;DUEL.deaths=0;$('duelEnd').classList.remove('on');duelRespawn(true)}
function duelRespawn(force){if(DUEL.over&&!force)return;P.dead=false;P.mesh.visible=true;P.mesh.rotation.x=0;P.deathT=null;P.hp=P.maxHp;P.mana=P.maxMana;P.inv=1.5;
  P.cds=P.cds.map(()=>0);for(const k in P.chg)P.chg[k].n=P.chg[k].max;duelSpawnPos();duelPush(['r'])}
{const _pd=playerDie;playerDie=function(msg){if(!S.duel)return _pd(msg);if(P.dead)return;
  P.dead=true;P.hp=0;P.deathT=0;endCh();P.buff={};P.dots=[];P.slowT=P.rootT=0;SFX.die();DUEL.deaths++;duelPush(['d']);
  if(DUEL.deaths<DUEL.WIN){banner('Тебе переможено','Відродження через 3 с');timers.push({t:3,fn:()=>duelRespawn()})}}}
{const _up=update;update=function(dt){_up(dt);if(S.duel&&P&&DUEL.nr)duelTick(dt)}}
{const _hm=hurtMob;hurtMob=function(m,d,o){if(!m||!m.duel)return _hm(m,d,o);o=o||{};
  if(m.untarget)return 0;const keep=m.mirror||m.hp;m.hp=keep+1e7;const r=_hm(m,d,o);m.hp=keep;m.dead=false;
  if(r>0){DUEL.dmgAcc+=r*DUEL.K;if(o.stun)DUEL.stunAcc=Math.max(DUEL.stunAcc,o.stun);if(o.slow)DUEL.slowAcc=Math.max(DUEL.slowAcc,o.slow)}return r}}
{const _km=killMob;killMob=function(m,a){if(m&&m.duel){m.dead=false;m.hp=m.mirror||1;return}return _km(m,a)}}
{const _us=useSkill;useSkill=function(i){if(!S.duel||!P)return _us(i);const m0=P.mana,c0=P.cds[i+1],ch=P.chg&&P.chg[i+1],n0=ch?ch.n:0;const r=_us(i);
  if(P.mana<m0-.01||P.cds[i+1]>c0+.01||(ch&&ch.n<n0))duelPush(['c',i,+mw.x.toFixed(1),+mw.z.toFixed(1),P.lv[i+1]|0,Math.round(P.dmg)]);return r}}
{const _ba=basicAttack;basicAttack=function(){const r=_ba.apply(this,arguments);if(S.duel&&P&&!(typeof VIS!=='undefined'&&VIS)){const now=performance.now();if(now-DUEL.atkT>140){DUEL.atkT=now;duelPush(['a',+mw.x.toFixed(1),+mw.z.toFixed(1),Math.round(P.dmg)])}}return r}}
{const _do=drawOverlay;drawOverlay=function(){_do();const g=DUEL.ghost;if(!S.duel||!g)return;const o=duelOpp(),d=o&&o.presence.d;if(!d)return;
  const s=toScreen(g.x,g.y+gY(g.x,g.z)+2.9*(d.fm?1.35:1),g.z);if(s.v===false)return;const w=70,f=Math.max(0,Math.min(1,(+d.hp||0)/Math.max(1,+d.mh||1)));
  ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(s.x-w/2-2,s.y-2,w+4,9);ctx.fillStyle=f>.5?'#e04040':f>.25?'#ff8030':'#ffd040';ctx.fillRect(s.x-w/2,s.y,w*f,5);
  label(CLASSES[g.cls].name,s.x-ctx.measureText(CLASSES[g.cls].name).width/2,s.y-6,'#ffb0a0','700 13px Inter,sans-serif')}}
addEventListener('keydown',e=>{if(S.duel&&e.code==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(!$('duelEnd').classList.contains('on'))duelQuitToggle()}},true);

/* shared diagnostics for both lobbies: who the room says is here, and the last error */
function roomDiagText(nr,code,prefix,extra){const L=nr?nr.peers():[];
  const ps=L.map(p=>(p.sameTab?'я':p.isMe?'я2':'інший')+':'+(p.kind||'?')+':'+((p.presence&&p.presence.d&&(p.presence.d.m||'duel')+'/'+p.presence.d.st)||'—')).join(', ');
  const cnt=nr&&nr.namedPeers?' · окрема кімната '+nr.namedPeers().length+', спільна '+nr.lobbyPeers().length+(nr.via?' · канал '+(nr.via==='n'?'окремий':'спільний'):''):'';
  return 'зв’язок: '+(DUEL.avail===true?'так':DUEL.avail===false?'ні':'чекаю')+(DUEL.why?' ('+DUEL.why+')':'')+' · кімната: '+(nr?prefix+code.toLowerCase()+(nr.connected&&!nr.connected()?' (офлайн)':''):'—')+cnt+' · бачу '+L.length+': ['+ps+']'+(extra||'')}
/* signal test on the shared room: my own pings must come back (server round trip), and the other tab's must arrive */
const RT={sent:0,back:0,others:0,emitErr:'',sub:false};
function roomPingTick(){const R=DUEL.room;if(!R)return;
  if(!RT.sub){RT.sub=true;try{R.on('ping',m=>{if(!m)return;if(m.sameTab)RT.back++;else RT.others++})}catch(e){}}
  RT.sent++;R.emit('ping',{n:RT.sent}).then(()=>{RT.emitErr=''}).catch(e=>{RT.emitErr=(e&&e.code)||String(e)})}
function roomPingText(){const R=DUEL.room;const c=n=>{try{return n&&n.connected()?'так':'ні'}catch(e){return '?'}};
  return ' · онлайн: спільна '+c(R)+(DUEL.nr&&DUEL.nr.named?', окрема '+c(DUEL.nr.named):'')+' · сигнали: надіслано '+RT.sent+', повернулось '+RT.back+', від інших '+RT.others+(RT.emitErr?' (emit: '+RT.emitErr+')':'')}
setInterval(()=>{const on=($('duelScr')&&$('duelScr').classList.contains('on'))||($('coopScr')&&$('coopScr').classList.contains('on'));if(on)roomPingTick()},2000);
setInterval(()=>{if(!$('duelScr')||!$('duelScr').classList.contains('on'))return;
  const el=$('duelDiag');if(el)el.textContent=roomDiagText(DUEL.nr,DUEL.code,'duel-',(DUEL.presErr?' · помилка presence: '+DUEL.presErr:'')+roomPingText());
  if(DUEL.nr&&DUEL.stage!=='duel'){duelRenderPeers();duelCheckStart()}},500);

/* leaving to the menu from a match (or after it) closes the room and takes the rival's figure, the score and the end screen away */
{const _tm=toMenu;toMenu=function(){if(S.duel||DUEL.nr||DUEL.ghost){duelLeave();duelClearGhosts();DUEL.dummy=null;$('duelHud').style.display='none';$('duelEnd').classList.remove('on')}return _tm()}}

/* Esc in a match: the fight can't pause (the rival keeps playing), so it asks whether to leave instead */
(function(){const q=document.createElement('div');q.id='duelQuit';q.style.cssText='position:fixed;inset:0;z-index:41;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;background:rgba(10,6,14,.6)';
  q.innerHTML='<h2 style="font:700 30px Cinzel,serif;color:#f1d49a;margin:0">Вийти з бою?</h2><p style="margin:0;color:#d8cce0">Бій триває — суперник не чекає.</p><div style="display:flex;gap:12px"><button class="btn" id="dqBack">Назад до бою (Esc)</button><button class="btn" id="dqMenu">Вийти в меню</button></div>';
  document.body.appendChild(q);$('dqBack').onclick=()=>duelQuitToggle(false);$('dqMenu').onclick=()=>{duelQuitToggle(false);window.QUICK=null;toMenu()}})();
function duelQuitToggle(on){const q=$('duelQuit');if(!q)return;if(on==null)on=q.style.display!=='flex';q.style.display=on?'flex':'none'}
/* the rival closed the game or went to the menu: their last position stops changing; after a few seconds say so and let you out */
function duelGone(){DUEL.over=true;duelQuitToggle(false);if(DUEL.ghost&&DUEL.ghost.mesh)DUEL.ghost.mesh.visible=false;if(DUEL.dummy)DUEL.dummy.untarget=true;
  $('deT').textContent='Суперник вийшов';$('deP').textContent='Друг покинув арену. Бій завершено.';$('deRe').textContent='Реваншу не буде';$('deRe').disabled=true;$('duelEnd').classList.add('on')}
{const _dt=duelTick;duelTick=function(dt){const o=duelOpp(),d=o&&o.presence&&o.presence.d;
  if(d&&d.hb!=null){if(d.hb!==DUEL.lastHb){DUEL.lastHb=d.hb;DUEL.hbT=0}else DUEL.hbT=(DUEL.hbT||0)+dt}
  if((DUEL.hbT||0)>4){DUEL.lostT=(DUEL.lostT||0)+dt;$('dsTxt').textContent='Суперник не відповідає…';if(DUEL.dummy)DUEL.dummy.untarget=true}
  else _dt(dt);
  if(!DUEL.over&&(DUEL.lostT||0)>15)duelGone()}}
{const _db=duelBegin;duelBegin=function(...a){DUEL.hbT=0;DUEL.lastHb=null;DUEL.lostT=0;return _db.apply(this,a)}}
{const _tm=toMenu;toMenu=function(){duelQuitToggle(false);return _tm()}}
