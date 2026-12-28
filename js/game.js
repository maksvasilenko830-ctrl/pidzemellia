/* ===== GAME FLOW ===== */
const ROOM_TIME=120;
const S={running:false,paused:false,shop:false,lock:false,over:false,stage:1,room:0,lives:3,gold:0,phase:'',miniBar:null};
const keys={};let mouseDown=false,rmbDown=false;const mouse=new THREE.Vector2(),mw={x:0,z:0};
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),tmpV=new THREE.Vector3();
const MISSIONS={1:['survive','capture'],2:['defend','capture'],3:['capture','defend']};
const MISSION_NAME={survive:'Виживання',capture:'Захоплення точки',defend:'Захист мандрівника'};

function setStageTxt(){
  const b=A.B.name;let t;
  if(A.kind==='start')t='Табір';else if(A.kind==='corridor')t='Етап '+S.stage+' · Торговець';
  else if(A.kind==='arena')t='Етап 4 · Лігво дракона';else if(A.kind==='boss')t='Етап '+S.stage+' · '+b+' · Бос';
  else t='Етап '+S.stage+' · '+b+' · Кімната '+S.room;
  $('stageTxt').textContent=t;
}
function placeChests(n){const T=['barrelR','barrelB','chest'];for(let i=0;i<n;i++){const p=placeFree(2,30,5);if(p){const c=spawnMob(T[i%3],p.x,p.z);c.mesh.rotation.y=rnd(0,TAU)}}}
function enterStart(){
  buildArea(26,14,'start','forest');P.x=-5;P.z=0;S.phase='corridor';A.mission=null;setStageTxt();
  const sg=buildSage();sg.position.set(-7,groundY(-7,-3.5),-3.5);sg.rotation.y=.5;world.add(sg);A.sage=sg;
  setTheme('camp');setWeather('none');
  banner('Табір','Мудрець (E) дасть примочку до скіла · торговець (E) продає предмети · вклади очко (+)');
}
function enterRoom(){camReset();
  const bk=STAGE_BIOME[S.stage-1];A&&(A.npc=null);
  if(S.stage===4&&(!S.final||S.final==='dragon')){
    buildArea(52,40,'arena','lair');P.x=-A.w/2+2;P.z=0;S.phase='boss';setStageTxt();SFX.door();setTheme('dragon');setWeather('blizzard');
    banner('Лігво Крижаного дракона','Фінальний бій. Ухиляйся від кругів і стін кинджалів');
    timers.push({t:2.2,fn:()=>{const b=spawnMob('dragon',0,0);b.pi=0;S.boss=b;SFX.roar();shake(.6);showBossBar(b)}});
    return;
  }
  if(S.room===3){
    buildArea(46,32,'boss',bk);P.x=-A.w/2+2;P.z=0;S.phase='boss';setStageTxt();SFX.door();setTheme('boss');setWeather(rollWeather(bk,'boss'));placeChests(3);S.spawnT=8;
    const def=MOB[BIOMES[bk].boss];banner('Бос: '+def.name,'Перемож його, щоб пройти далі');
    timers.push({t:1.8,fn:()=>{const b=spawnMob(BIOMES[bk].boss,A.w/4,0);S.boss=b;SFX.roar();shake(.4);showBossBar(b)}});
    return;
  }
  buildArea(46,32,'room',bk);P.x=-A.w/2+2;P.z=0;setTheme(bk);setWeather(rollWeather(bk,'room'));
  S.phase='fight';S.time=ROOM_TIME;S.elapsed=0;S.spawnT=1.2;S.kills0=S.kills||0;S.killLog=[];S.heat=(S.heat||0)*.6;S.heatLv=Math.floor(S.heat);S.heatMiniT=20;
  S.events=S.room===1?[{t:S.stage===1?45:35,k:'elite'},{t:60,k:'special'}]:[{t:30,k:'elite'},{t:60,k:'special'},{t:95,k:'elite'}];
  const mis=MISSIONS[S.stage][S.room-1];A.mission=mis;placeChests(7);
  if(mis==='capture'){const x=rnd(-4,10),z=pick([-1,1])*rnd(5,9);A.cap={x,z,r:3.4,prog:0,need:25,done:false,contested:false};buildCapture(A.cap)}
  if(mis==='defend'){A.defend={spawnAt:60,need:30,state:'wait'};S.events.push({t:60,k:'traveler'});S.events.sort((a,b)=>a.t-b.t);
}
  setStageTxt();SFX.door();
  banner('Етап '+S.stage+' · Кімната '+S.room+': '+MISSION_NAME[mis],mis==='capture'?'Стій у колі, поки шкала не заповниться':mis==='defend'?'Не дай ворогам убити мандрівника 2 хвилини':'Протримайся 2 хвилини');
}
function buildCapture(c){
  const g=new THREE.Group();g.position.set(c.x,groundY(c.x,c.z),c.z);
  const ring=new THREE.Mesh(new THREE.RingGeometry(c.r-.2,c.r,48),bmat(0xffd040,.8));ring.rotation.x=-Math.PI/2;ring.position.y=.12;ring.renderOrder=3;
  const disc=new THREE.Mesh(new THREE.CircleGeometry(c.r-.2,48),bmat(0xffd040,.18));disc.rotation.x=-Math.PI/2;disc.position.y=.11;disc.renderOrder=3;
  const pole=metal(cyl(.06,.06,4,8),0x8a8a90,0,2,0),flag=part(box(.04,.7,1.1),0xc03030,0,.6,.55);
  g.add(ring,disc,pole,flag,part(cyl(.5,.6,.3,10),0x6a6a70,0,.15,0));world.add(g);c.g=g;c.ring=ring;c.disc=disc;c.flag=flag;
}
function enterCorridor(){
  const nextBiome=STAGE_BIOME[Math.min(3,(S.room===3?S.stage:S.stage-1))];
  buildArea(24,12,'corridor',S.stage>=3&&S.room===3?(STAGE_BIOME[3]||'lair'):nextBiome);P.x=-A.w/2+1.5;P.z=0;S.phase='corridor';setStageTxt();
  P.hp=Math.min(P.maxHp,P.hp+P.maxHp*.15);setTheme('camp');setWeather('none');
  banner('Торговець','Підійди і натисни E');
}
function showBossBar(b){$('bossWrap').style.display='block';$('bossName').textContent=b.def.name}
function transition(fn){const e=RUN.ep;S.lock=true;$('fade').style.opacity=1;
  setTimeout(()=>{try{if(RUN.ep===e)fn()}catch(err){console.error(err)}finally{$('fade').style.opacity=0;setTimeout(()=>{if(RUN.ep===e)S.lock=false},250)}},320)}
/* every screen that can be left open when a run ends: shop, sage, pause, settings, the fade */
function resetScreens(){S.shop=false;S.lock=false;['shop','augScr','pause','over','relicShop','diffScr'].forEach(id=>{const el=$(id);if(el)el.classList.remove('on')});
  if(S.settings&&typeof closeSettings==='function')closeSettings();$('fade').style.opacity=0}
function nextArea(){
  if(A.kind==='start'){S.room=1;transition(enterRoom)}
  else if(A.kind==='corridor'){S.room++;if(S.room>3){S.room=1;S.stage++}transition(enterRoom)}
  else transition(enterCorridor);
}
function openExit(){A.exitOpen=true;SFX.door()}
function bossDead(m){
  S.boss=null;$('bossWrap').style.display='none';
  mobs.slice().forEach(o=>{if(!o.def.prop)killMob(o,true)});
  if(m.type==='dragon'){later(()=>gameOver(true),m.mesh.userData.rig?3800:1500);banner('Перемога!','Крижаного дракона переможено');return}
  banner(m.def.name+' переможений!','+'+(m._gold||200)+' золота. Вихід відкрито →');openExit();S.phase='cleared';
}
function hurtNpc(d){const n=A.npc;if(!n||n.dead)return;n.hp-=d;addText(n.x,2.4,n.z,'-'+Math.round(d),'#ffa0a0',.8);
  if(n.hp<=0){n.dead=true;n.hp=0;n.mesh.visible=false;burst(n.x,n.z,14,0x8a6a4a);banner('Мандрівник загинув','Місію провалено');SFX.die()}}
function spawnPoint(){
  for(let i=0;i<25;i++){const side=Math.floor(Math.random()*4);let x,z;
    if(side<2){x=rnd(-A.w/2+1.5,A.w/2-1.5);z=(side?1:-1)*(A.d/2-1.5)}else{z=rnd(-A.d/2+1.5,A.d/2-1.5);x=(side===2?1:-1)*(A.w/2-1.5)}
    if(Math.hypot(x-P.x,z-P.z)>10)return {x,z}}
  return {x:A.w/2-3,z:-A.d/2+3};
}
function pickType(){const B=A.B.mobs,r=Math.random();
  if(B.brute&&r<.08)return B.brute;if(r<.32)return B.ranged;if(r<.52)return B.fast;return B.basic}
function spawnTraveler(){
  const x=rnd(-6,8),z=pick([-1,1])*rnd(3,7);const mesh=buildTraveler();mesh.rotation.order='YXZ';mesh.position.set(x,groundY(x,z),z);world.add(mesh);
  const hp=[0,900,1300,1800][S.stage];A.npc={x,z,r:.6,hp,maxHp:hp,mesh,dead:false,until:S.elapsed+A.defend.need};A.defend.state='on';
  const rg=new THREE.Mesh(new THREE.RingGeometry(4.6,5,48),bmat(0x60b0ff,.45));rg.rotation.x=-Math.PI/2;rg.position.set(x,groundY(x,z)+.12,z);rg.renderOrder=3;world.add(rg);A.npcRing=rg;
  emit(x,groundY(x,z)+1,z,{n:40,col:0x80c8ff,col2:0xffffff,spd:3,up:2,life:.8,size:.5});
  banner('З’явився мандрівник!','Захисти його 30 секунд — вороги йдуть на нього');SFX.cap();
  for(let i=0;i<6+S.stage*2;i++){const p=spawnPoint();spawnMob(pickType(),p.x+rnd(-1.5,1.5),p.z+rnd(-1.5,1.5),{npcT:1})}
  mobs.forEach(m=>{if(!m.def.mini&&!m.def.prop&&Math.random()<.5)m.npcT=1});
}
function roomEvent(k){
  if(k==='traveler')return spawnTraveler();
  const B=A.B,p=spawnPoint();
  if(k==='elite'){const m=spawnMob(B.elite,p.x,p.z);S.miniBar=m;banner('Міні-бос: '+m.def.name,(typeof ecoGold==='function'?ecoGold(m):100)+' золота за перемогу');SFX.roar()}
  else{let x=p.x,z=p.z;if(B.special==='ent'){x=rnd(-5,8);z=rnd(-6,6)}const m=spawnMob(B.special,x,z);S.miniBar=m;banner('Остання хвилина: '+m.def.name+'!','Він не дасть тобі просто стояти');SFX.roar();shake(.4)}
}
/* ---------- adaptive difficulty: if enemies melt too fast, the dungeon pushes back ---------- */
function adaptDifficulty(dt){
  const log=(S.killLog||[]).filter(k=>S.elapsed-k.t<15);
  const rate=log.length/15,avgLife=log.length?log.reduce((a,k)=>a+k.life,0)/log.length:99;
  const alive=mobs.filter(m=>!m.def.prop&&!m.def.boss&&!m.dead).length;
  const fast=S.elapsed>12&&log.length>=8&&avgLife<4.5&&rate>.55+.12*S.stage&&alive<10+4*S.stage;
  if(fast)S.heat=Math.min(4,(S.heat||0)+dt*.09*(1+Math.max(0,4.5-avgLife)*.3));
  else S.heat=Math.max(0,(S.heat||0)-dt*.03);
  const lv=Math.floor(S.heat);
  if(lv>(S.heatLv||0)){banner(['','Підземелля помітило тебе','Ти занадто сильний — ворогів більше','Сюди йдуть міні-боси','Повний наплив!'][lv],'Вороги з’являються частіше · складність '+lv+'/4');SFX.roar();shake(.3)}
  S.heatLv=lv;
  if(lv>=2){S.heatMiniT=(S.heatMiniT??20)-dt;const minis=mobs.filter(m=>m.def.mini&&!m.dead).length;
    /* extra mini-bosses from pressure: one at a time on the first two stages, two later; none in the last 25 seconds */
    if(S.heatMiniT<=0&&minis<Math.min(lv-1,S.stage>=3?2:1)&&S.time>25){S.heatMiniT=Math.max(12,32-lv*5);const p=spawnPoint();const t=Math.random()<.65||lv<3?A.B.elite:A.B.special;
      const m=spawnMob(t,A.B.special==='ent'&&t==='ent'?rnd(-5,8):p.x,A.B.special==='ent'&&t==='ent'?rnd(-6,6):p.z);if(!S.miniBar||S.miniBar.dead)S.miniBar=m;addText(m.x,3.5,m.z,'Посилення: '+m.def.name,'#ff7050',1.3);SFX.roar()}}
}
function roomLogic(dt){
  if(S.phase==='fight'){
    S.time-=dt;S.elapsed+=dt;S.spawnT-=dt;
    const late=Math.max(0,(S.elapsed-90)/30);
    const alive=mobs.filter(m=>!m.def.prop&&!m.def.mini).length;
    adaptDifficulty(dt);const H=S.heat||0;
    /* the crowd still grows in the last half-minute and under the dungeon's pressure, but never past a ceiling per stage:
       before, both multipliers stacked and a first-stage room could end with 50+ enemies plus two mini-bosses at once */
    const duo=S.coop&&typeof coopGuestActive==='function'&&coopGuestActive()?1.3:1,npcX=A.npc&&!A.npc.dead?6:0;
    const maxAlive=Math.min(([26,34,40,46][S.stage-1]+(S.room===2?4:0)+npcX)*duo,(12+5*S.stage+(S.stage>1?5:0)+(S.room===2?4:0)+npcX)*(1+.4*late)*(1+.25*H));
    const interval=Math.max(.2,(S.stage===1?1.5:1.05-.12*(S.stage-1))/(1+1.6*late)/(1+.4*H));
    if(S.spawnT<=0){S.spawnT=interval*(S.coop&&typeof coopGuestActive==='function'&&coopGuestActive()?COOP.SPAWN:1);const n=1+Math.floor(Math.random()*(1.5+S.stage/2+late*2));
      const p=spawnPoint();for(let i=0;i<n&&alive+i<maxAlive;i++)spawnMob(pickType(),p.x+rnd(-1.5,1.5),p.z+rnd(-1.5,1.5))}
    if(S.events.length&&S.elapsed>=S.events[0].t)roomEvent(S.events.shift().k);
    if(late>0&&!S.lateMsg){S.lateMsg=1;banner('Останні 30 секунд!','Вороги лізуть безперервно')}
    // capture mission
    const c=A.cap;if(c&&!c.done){const inside=!P.dead&&Math.hypot(P.x-c.x,P.z-c.z)<c.r;const foes=mobs.filter(m=>targetable(m)&&Math.hypot(m.x-c.x,m.z-c.z)<c.r).length;
      c.contested=inside&&foes>=3;if(inside&&!c.contested)c.prog+=dt;
      const k=c.prog/c.need;c.flag.position.y=.6+k*3;c.flag.material=mat(k>=1?0x40c040:0xc03030);c.disc.material.color.setHSL(.14-k*.0,.9,.5);c.disc.material.opacity=.15+k*.25;
      if(c.prog>=c.need){c.done=true;S.gold+=150;SFX.cap();banner('Точку захоплено!','+150 золота');dropLoot(c.x,c.z,3);c.ring.material.color.set(0x40ff70)}}
    if(A.npc&&!A.npc.dead&&A.defend.state==='on'){if(Math.random()<dt*3)emit(A.npc.x,gY(A.npc.x,A.npc.z)+.2,A.npc.z,{col:0x80c8ff,spd:.5,up:1.5,life:.8,size:.3});
      if(S.elapsed>=A.npc.until){A.defend.state='done';S.gold+=200;SFX.cap();banner('Мандрівник врятований!','+200 золота');dropLoot(A.npc.x,A.npc.z,3);
        const n=A.npc;emit(n.x,gY(n.x,n.z)+1,n.z,{n:50,col:0x80c8ff,col2:0xffffff,spd:3,up:3,life:.9,size:.5});n.mesh.visible=false;n.dead=true;n.saved=true;if(A.npcRing)A.npcRing.visible=false;mobs.forEach(m=>m.npcT=0)}}
    if(A.npc&&A.npc.dead&&!A.npc.saved&&A.defend.state==='on'){A.defend.state='fail';if(A.npcRing)A.npcRing.visible=false}
    if(S.time<=0){
      S.phase='escape';openExit();
      const r=buildReaper();r.position.set(-A.w/2-1,0,0);scene.add(r);S.reaper={mesh:r,x:-A.w/2+.5,z:0,t:0};SFX.reaper();
      if(!A.npc)banner('Тікай до виходу!','Жнець вийшов із входу і прискорюється');
    }
  }else if(S.phase==='boss'&&S.boss&&A.kind==='boss'){
    S.spawnT-=dt;if(S.spawnT<=0){const _co=S.coop&&typeof coopGuestActive==='function'&&coopGuestActive();S.spawnT=_co?6:9;const alive=mobs.filter(m=>!m.def.prop&&!m.def.boss).length;if(alive<(_co?9:6))for(let i=0;i<3;i++){const p=spawnPoint();spawnMob(pickType(),p.x,p.z)}}
  }
  if(S.reaper){const R=S.reaper;R.t+=dt;const sp=3+.9*R.t;const dx=P.x-R.x,dz=P.z-R.z,d=Math.hypot(dx,dz)||1;
    R.x+=dx/d*sp*dt;R.z+=dz/d*sp*dt;R.mesh.position.set(R.x,gY(R.x,R.z)+.3+Math.sin(R.t*4)*.15,R.z);R.mesh.rotation.y=Math.atan2(dx,dz);
    if(d<1.2&&!P.dead){scene.remove(R.mesh);S.reaper=null;S.lives--;SFX.die();
      if(S.lives<=0){banner('Жнець наздогнав тебе','Життя скінчились');later(()=>gameOver(false),900)}
      else{banner('Жнець наздогнав тебе','−1 життя. Тебе викинуло до торговця');S.lock=true;later(()=>{S.lock=false;nextArea()},700)}}}
  if(A.exitOpen&&A.kind!=='corridor'&&A.kind!=='start'&&A.exGate.position.y>-3)A.exGate.position.y=Math.max(-3,A.exGate.position.y-dt*4);
  if(A.exitOpen)A.exGlow.material.opacity=(A.kind==='corridor'||A.kind==='start')?.12:.25+Math.sin(performance.now()/200)*.15;
  if(A.exitOpen&&!S.lock&&!P.dead&&P.x>A.w/2-.2&&Math.abs(P.z)<1.8){if(S.reaper){scene.remove(S.reaper.mesh);S.reaper=null}nextArea()}
}

/* ---------- UPDATE ---------- */
function clampPlayer(){
  let maxX=A.w/2-.6;if(A.exitOpen&&Math.abs(P.z)<1.7)maxX=A.w/2+1;
  P.x=clamp(P.x,-A.w/2+.6,maxX);P.z=clamp(P.z,-A.d/2+.6,A.d/2-.6);
  pushOut(P,P.r);
}
function pushOut(o,r){for(const p of A.obst){const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz);if(d<p.r+r&&d>0){o.x=p.x+dx/d*(p.r+r);o.z=p.z+dz/d*(p.r+r)}}}
function animWalk(mesh,walk,moving){animate(mesh,{walk,moving},1/60)}
function update(dt){
  S.t=(S.t||0)+dt;updateWind(dt);
  // aim
  ray.setFromCamera(mouse,camera);const hit=A.floor?ray.intersectObject(A.floor)[0]:null;
  if(hit){mw.x=hit.point.x;mw.z=hit.point.z}else if(ray.ray.intersectPlane(plane,tmpV)){mw.x=tmpV.x;mw.z=tmpV.z}
  const px0=P.x,pz0=P.z;
  if(P.dead&&P.deathT!=null){P.deathT+=dt;playerDeathPose(dt)}
  P.vampT=(P.vampT||0)+dt;if(P.vampT>1){P.vampT=0;P.vampSec=0}
  updateWeather(dt);
  if(!P.dead){
    const ch=P.ch,B=P.buff,locked=ch&&ch.lock;
    let mx=(keys.KeyD?1:0)-(keys.KeyA?1:0),mz=(keys.KeyS?1:0)-(keys.KeyW?1:0);let ml=locked||P.rootT>0||S.cine?0:Math.hypot(mx,mz);if(S.cine)P.inv=Math.max(P.inv,.25);
    const sp=P.spd*P.spdMul*(B.wall>0?.15:1)*(B.spd>0?1.6:1)*(B.fspd>0?1.25:1)*(ch&&(ch.type==='beam'||ch.type==='breath')?.5:1)*(ch&&ch.type==='barrage'?1.3:1)*(B.asc>0?.75:1)*(P.slowT>0?.55:1);
    let moving=0;
    if(P.dash){P.x+=P.dash.vx*dt;P.z+=P.dash.vz*dt;P.dash.t-=dt;moving=1;emit(P.x,gY(P.x,P.z)+.9,P.z,{n:3,col:P.cls==='assassin'?0x401828:0x8a8070,spd:.6,up:.5,life:.45,size:.7,grow:1.2,drag:.9});
      mobs.slice().forEach(m=>{if(!m.untarget&&!P.dash.hit.has(m)&&Math.hypot(m.x-P.x,m.z-P.z)<m.r+1){P.dash.hit.add(m);hurtMob(m,P.dash.dmg,{stun:P.dash.stun,nocrit:1})}});if(P.dash.t<=0)P.dash=null}
    else if(ml){P.x+=mx/ml*sp*dt;P.z+=mz/ml*sp*dt;P.walk+=dt*sp*1.6;moving=1;const st=Math.floor(P.walk/Math.PI);if(st!==P.lastStep){P.lastStep=st;footprint(P.x,P.z,P.mesh.rotation.y,st%2?1:-1,P.cls==='tank'?1.25:1)}}
    if(P.kb){P.x+=P.kb.x*dt;P.z+=P.kb.z*dt;P.kb.t-=dt;if(P.kb.t<=0)P.kb=null}
    if(P.ch)updateChannel(P.ch,dt);
    clampPlayer();
    passives(dt,moving);archerSpray(dt);
    const a=aimDir();let rot=Math.atan2(a.x,a.z);if(P.ch&&P.ch.type==='ram')rot=Math.atan2(P.ch.vx,P.ch.vz);if(P.spin>0)rot+=((P.spinMax||.6)-P.spin)*TAU*2;
    P.mesh.rotation.y=rot;

    P.atkCd-=dt;const busy=P.ch&&(P.ch.type==='ram'||P.ch.type==='beam'||P.ch.type==='barrage');
    if(mouseDown&&P.atkCd<=0&&!S.shop&&!busy&&!S.cine)basicAttack();
    const u=P.mesh.userData,W=u.weapon,sw=P.swing>0?(1-P.swing/.22):-1;
    if(P.cls==='tank'){W.rotation.y=sw>=0?(-1.4+sw*2.6):0;u.armR.rotation.x=sw>=0?-1:u.armR.rotation.x}
    else if(P.cls==='assassin'){W.rotation.y=sw>=0&&P.alt?(-1.2+sw*2.2):0;u.weapon2.rotation.y=sw>=0&&!P.alt?(1.2-sw*2.2):0;const fr=B.frenzy>0;W.scale.setScalar(fr?1.25:1);u.weapon2.scale.setScalar(fr?1.25:1)}
    else if(W&&!P.c.anim)W.position.z=(P.cls==='archer'?.42:.24)-(P.swing>0?P.swing:0);
    if(u.orb)u.orb.rotation.y+=dt*2;
    P.swing-=dt;P.spin-=dt;
    if(B.asc>0){if(!P.ascRing){const rg=new THREE.Group();const a1=new THREE.Mesh(new THREE.RingGeometry(1.6,1.8,48),bmat(0xb070ff,.7,true)),a2=new THREE.Mesh(new THREE.RingGeometry(1.1,1.2,6),bmat(0xd0a0ff,.6,true));a1.rotation.x=a2.rotation.x=-Math.PI/2;rg.add(a1,a2);scene.add(rg);P.ascRing=rg}
      P.ascRing.position.set(P.x,gY(P.x,P.z)+.12,P.z);P.ascRing.rotation.y+=dt*1.5;if(Math.random()<.6)emit(P.x+rnd(-1.5,1.5),gY(P.x,P.z)+.2,P.z+rnd(-1.5,1.5),{col:0xb070ff,spd:.2,up:3,life:.7,size:.3});
      P.y+=(3-P.y)*Math.min(1,dt*5);P.metT-=dt;if(rmbDown&&P.metT<=0){P.metT=hasAug('mage_v')?.2:.7;meteor(mw.x,mw.z)}if(Math.random()<.3)burst(P.x,P.z,1,0x9a60ff)}
    else if(!(P.ch&&(P.ch.type==='ram'||P.ch.type==='leap2'||P.ch.type==='pounce')))P.y+=(0-P.y)*Math.min(1,dt*8);
    if(!(B.asc>0)&&P.ascRing){scene.remove(P.ascRing);P.ascRing=null}
    // regen & debuffs
    const BI=A.B;
    P.mana=Math.min(P.maxMana,P.mana+P.manaReg*BI.mpReg*dt);
    P.hp=Math.min(P.maxHp,P.hp+((P.maxHp*P.hpRegPct+P.hpRegFlat)*BI.hpReg+(P.cls==='tank'?P.stacks.length*.55:0))*dt);
    let dot=0;P.dots=P.dots.filter(d=>{d.t-=dt;dot+=d.dps;return d.t>0});if(dot){P.hp-=dot*dt;P.dotTxt=(P.dotTxt||0)-dt;if(P.dotTxt<=0){P.dotTxt=.6;addText(P.x,2.2,P.z,'-'+Math.round(dot*.6),'#80ff40',.8)}if(P.hp<=0)playerDie('Отрута тебе вбила')}
    P.slowT-=dt;P.rootT-=dt;
    P.cds=P.cds.map(c=>Math.max(0,c-dt));P.inv-=dt;for(const k in B)B[k]-=dt;
    for(const i in P.chg){const g=P.chg[i];if(P.cds[i]<=0&&g.n<g.max){g.n++;if(g.n<g.max){const L=P.lv[i];P.cds[i]=P.c.sk[i-1].cd[Math.max(0,L-1)]*P.cdMul}}}
    P.mesh.position.set(P.x,gY(P.x,P.z)+P.y,P.z);
    P.hitT=(P.hitT||0)-dt;P.castT=(P.castT||0)-dt;
    const kind=P.c.anim||{tank:'swing',assassin:'stab',archer:'bow',mage:'stab',necro:'stab'}[P.cls];
    animate(P.mesh,{walk:P.walk,moving:moving&&!P.dash?1:0,kind,alt:P.alt,strike:P.swing>0?P.swing/(P.c.swingT||(P.cls==='archer'?.15:.22)):0,hit:P.hitT>0?P.hitT/.2:0,cast:P.castT>0?P.castT:0,roll:P.dash&&P.dash.roll?P.dash.t/P.dash.T:0,victory:P.vicT>0?Math.min(1,P.vicT*1.5):0},dt);if(P.vicT>0)P.vicT-=dt;
    if(P.cls==='archer'&&P.atkCd>0&&mouseDown){const u2=P.mesh.userData;u2.armL.rotation.x=-1.55;u2.elbowL.rotation.x=-.05;u2.armR.rotation.x=-1.4;u2.elbowR.rotation.x=-2}
    if(P.buff.frenzy>0&&Math.random()<.4)emit(P.x,gY(P.x,P.z)+1.2,P.z,{col:0xff2020,spd:.8,up:1,life:.5,size:.35});
    if(P.buff.evade>0&&Math.random()<.5)emit(P.x,gY(P.x,P.z)+.6,P.z,{col:0x9dffb0,spd:1.5,up:.6,life:.4,size:.3});
    if(P.buff.wall>0){P.mesh.rotation.x-=.08;const sh=P.mesh.userData.shield;if(sh)sh.scale.setScalar(1.25);if(Math.random()<.25)ringFx(P.x,P.z,1.4,0xb0d0ff,.4)}else if(P.mesh.userData.shield&&!(P.ch&&P.ch.type==='ram'))P.mesh.userData.shield.scale.setScalar(1);
    if(P.buff.wall>0&&Math.random()<.3)emit(P.x+rnd(-.6,.6),gY(P.x,P.z)+rnd(.4,2),P.z+rnd(-.6,.6),{col:0xb0c8ff,spd:.2,up:.5,life:.6,size:.3});
    if(P.dots.length&&Math.random()<.3)emit(P.x,gY(P.x,P.z)+1.5,P.z,{col:0x80ff40,spd:.4,up:.8,life:.6,size:.3});
    P.mesh.visible=!(P.inv>0&&Math.floor(P.inv*12)%2===0&&P.inv<2.5&&!P.dash&&!P.ch&&!S.cine)||P.inv<=0;
  }
  P.vx=(P.x-px0)/dt;P.vz=(P.z-pz0)/dt;
  roomLogic(dt);
  updateAllies(dt);
  // mobs
  for(const m of mobs){
    if(m.dead||m.def.prop)continue;
    let tx=P.x,tz=P.z,npc=false,ally=null;if(m.npcT&&A.npc&&!A.npc.dead){tx=A.npc.x;tz=A.npc.z;npc=true}
    else if(allies.length&&!m.def.boss&&!m.def.mini){let bd=Math.hypot(P.x-m.x,P.z-m.z)*.85;for(const a of allies){if(a.dead)continue;const d=Math.hypot(a.x-m.x,a.z-m.z);if(d<bd){bd=d;ally=a}}if(ally){tx=ally.x;tz=ally.z}}
    const dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz)||1;m.cd-=dt;m.moving=0;m.slow-=dt;m.haste-=dt;
    const c={d,ux:dx/d,uz:dz/d,sp:m.spd*(m.slow>0?.45:1)*(m.haste>0?1.4:1),npc,ally,tx,tz};
    if(m.kb){m.x+=m.kb.x*dt;m.z+=m.kb.z*dt;m.kb.t-=dt;if(m.kb.t<=0)m.kb=null;if(m.stun>0)m.stun-=dt}
    else if(m.intro>0)doIntro(m,dt);
    else if(m.spawnT>0)m.spawnT-=dt;
    else if(m.stun>0)m.stun-=dt;
    else if(!P.dead||m.def.boss||m.cm||(S.coop&&typeof coopGuestActive==='function'&&coopGuestActive())){try{AI[m.def.ai](m,dt,c)}catch(e){aiFault(m,e)}}
    m.x=clamp(m.x,-A.w/2+m.r*.6,A.w/2-m.r*.6);m.z=clamp(m.z,-A.d/2+m.r*.6,A.d/2-m.r*.6);
    if(!m.def.boss&&!m.untarget)pushOut(m,m.r);
  }
  // separation
  for(let i=0;i<mobs.length;i++){const a=mobs[i];if(a.dead||a.untarget)continue;
    for(let j=i+1;j<mobs.length;j++){const b=mobs[j];if(b.dead||b.untarget)continue;if(a.def.prop&&b.def.prop)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),r=a.r+b.r;
      if(d<r&&d>0){const p=(r-d)/2,ux=dx/d,uz=dz/d;const wa=a.def.prop?0:a.def.boss?.1:b.def.prop?2:1,wb=b.def.prop?0:b.def.boss?.1:a.def.prop?2:1;a.x-=ux*p*wa;a.z-=uz*p*wa;b.x+=ux*p*wb;b.z+=uz*p*wb}}
    if(!P.dead&&!P.dash&&!(P.ch&&P.ch.type==='ram')&&P.y<1){const dx=P.x-a.x,dz=P.z-a.z,d=Math.hypot(dx,dz),r=a.r+P.r;if(d<r&&d>0){const wp=a.def.prop||a.def.boss?1:.5;P.x+=dx/d*(r-d)*wp;P.z+=dz/d*(r-d)*wp;if(!a.def.prop&&!a.def.boss){a.x-=dx/d*(r-d)*.5;a.z-=dz/d*(r-d)*.5}}}}
  mobs=mobs.filter(m=>!m.dead);
  const now=performance.now();
  for(const m of mobs){if(m.def.prop)continue;
    m.mesh.position.set(m.x,gY(m.x,m.z)+(m.y||0),m.z);
    const actFace=m.act&&m.act.face!=null;
    if(!m.noRot&&!m.spinRot&&!(m.atk>0&&m.face!=null)&&!actFace){const _tp=(S.coop&&m._tg&&COOP.proxyT&&!COOP.proxyT.dead)?COOP.proxyT:P;const tx=m.npcT&&A.npc&&!A.npc.dead?A.npc.x:_tp.x,tz=m.npcT&&A.npc&&!A.npc.dead?A.npc.z:_tp.z;const want=Math.atan2(tx-m.x,tz-m.z);let dr=want-m.mesh.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));m.mesh.rotation.y+=dr*Math.min(1,dt*10)}
    m.walk+=dt*Math.max(3,m.spd)*2*(m.moving?1:0);m.hitT=(m.hitT||0)-dt;m.strike=(m.strike||0)-dt;
    if(m.atk>0&&m.face!=null&&!m.noRot){let dr=m.face-m.mesh.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));m.mesh.rotation.y+=dr*Math.min(1,dt*14)}
    if(actFace&&!m.noRot){let dr=m.act.face-m.mesh.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));m.mesh.rotation.y+=dr*Math.min(1,dt*9)}
    if(m.mesh.userData.rig)poseRig(m,dt);else{animate(m.mesh,{walk:m.walk,moving:m.moving,kind:m.def.ai==='ranged'?'bow':m.def.ai==='heavy'||m.type==='troll'||m.type==='warchief'?'slam':'swing',wind:m.atk>0&&m.atkMax?1-m.atk/m.atkMax:0,strike:m.strike>0?m.strike/.25:0,hit:m.hitT>0&&!m.def.boss?m.hitT/.18:0,cast:m.castT>0?Math.min(1,m.castT*2):0},dt);poseExtra(m,dt)}m.castT=(m.castT||0)-dt;
    if(m.castT>0&&Math.random()<.5){const cc=m.type==='shaman'?0x40ff80:m.type==='troll'?0x9fe8ff:m.type==='ent'||m.type==='treant'?0xa0ff40:0xff6040;emit(m.x,gY(m.x,m.z)+m.mesh.scale.x*1.6,m.z,{col:cc,spd:1.5,up:1.5,life:.5,size:.4})}
    if(m.haste>0&&Math.random()<.15)emit(m.x,gY(m.x,m.z)+1.2,m.z,{col:0xff3020,spd:.6,up:1.4,life:.45,size:.3});
    if(m.moving&&(m.def.mini||m.def.boss||m.type==='yeti')){const st=Math.floor(m.walk/Math.PI);if(st!==m.lastStep){m.lastStep=st;footprint(m.x,m.z,m.mesh.rotation.y,st%2?1:-1,m.mesh.scale.x*.9);if(m.def.boss)shake(.03)}}
    const u=m.mesh.userData;if(u.legs)u.legs.forEach((l,i)=>l.rotation.x=Math.sin(m.walk*2+i)*.5*(m.moving?1:0));
    if(u.wings&&m.type!=='dragon');
    const base=u.base||(u.base=m.mesh.scale.x);m.pop-=dt;if(!(m.intro>0))m.mesh.scale.setScalar(base*(m.pop>0?1.08:1));
    if(u.weapon&&!m.def.boss){u.weapon.rotation.z=m.atk>0?-.8:0}
    if(m.stun>0)m.mesh.rotation.z=Math.sin(now/60)*.08;else if(m.mesh.rotation.z)m.mesh.rotation.z=0}
  // projectiles
  for(const p of projs){
    p.x+=p.vx*dt;p.z+=p.vz*dt;p.life-=dt;p.mesh.position.set(p.x,gY(p.x,p.z)+p.h,p.z);if(p.tick){try{p.tick(p,dt)}catch(e){p.tick=null}}if(p.spin&&p.mesh.children[0])p.mesh.children[0].rotation.y+=dt*24;
    {const tc=p.trail!=null?p.trail:(p.from==='p'?0xfff0d0:null);if(tc!=null&&Math.random()<.8)emit(p.x,gY(p.x,p.z)+p.h,p.z,{col:tc,spd:.3,life:.25,size:p.r>.8?.7:.28})}
    if(p.from==='p'&&p.life<=0&&p.ret){p.ret=false;p.vx*=-1;p.vz*=-1;p.life=.75;p.hit=new Set();p.mesh.rotation.y+=Math.PI}
    if(p.from==='p'&&p.life<=0&&p.boom){ringFx(p.x,p.z,3,0x40ff90,.4);burst(p.x,p.z,8,0x40ff90);dmgArea(p.x,p.z,3,p.boom,{nocrit:1,big:1,vis:p.vis});SFX.big();p.boom=0}
    if(Math.abs(p.x)>A.w/2+3||Math.abs(p.z)>A.d/2+3)p.life=0;
    if(p.from==='p'){for(const m of mobs){if(m.dead||m.untarget||p.hit.has(m))continue;if(Math.hypot(m.x-p.x,m.z-p.z)<m.r+p.r){p.hit.add(m);
        if(m.def.prop){if(!p.vis)killMob(m);if(!p.pierce){p.life=0;break}continue}
        if(p.splash){ringFx(p.x,p.z,p.splash,p.sc||0x7fe0ff,.3);hurtMob(m,p.dmg,Object.assign({basic:p.basic},p.ho||{}));if(p.onHit)p.onHit(m,p);dmgArea(p.x,p.z,p.splash,p.dmg*.5,{nocrit:1,basic:p.basic,vis:p.vis});p.life=0;break}
        hurtMob(m,p.dmg,Object.assign({big:p.big,critc:p.critc,ally:p.ally,basic:p.basic},p.ho||{}));if(p.onHit)p.onHit(m,p);SFX.hit();
        /* pierceN: passes through that many ordinary enemies (never a boss or mini-boss), losing some damage each time */
        if(!p.pierce){if(p.pierceN>0&&!m.def.boss&&!m.def.mini){p.pierceN--;p.dmg*=p.pierceK||.7;continue}p.life=0;break}}}}
    else{
      if(!P.dead&&P.inv<=0&&Math.hypot(P.x-p.x,P.z-p.z)<P.r+p.r&&P.y<2){hurtPlayer(p.dmg,p.eo||{});if(p.eo&&p.eo.col==='ice'){SFX.ice();iceBurst(P.x,P.z,1.5,16);shake(.3)}p.life=0}
      else if(A.npc&&!A.npc.dead&&Math.hypot(A.npc.x-p.x,A.npc.z-p.z)<A.npc.r+p.r){hurtNpc(p.dmg);p.life=0}
      else for(const a of allies){if(!a.dead&&!a.fly&&Math.hypot(a.x-p.x,a.z-p.z)<a.r+p.r){hurtAlly(a,p.dmg||P.maxHp*.05,null);p.life=0;break}}
      if(p.life<=0&&p.onEnd)p.onEnd(p.x,p.z);
    }
  }
  projs=projs.filter(p=>{if(p.life<=0){scene.remove(p.mesh);return false}return true});
  for(const z of zones){z.t-=dt;z.tick-=dt;if(z.tick<=0){z.tick=.25;if(!z.vis)dmgArea(z.x,z.z,z.r,z.dmg,{col:'#ffa060',nocrit:1,nodge:1})}embers(z.x,z.z,z.r,2)}
  zones=zones.filter(z=>z.t>0);
  for(const z of ezones){z.t-=dt;z.tick-=dt;if(z.tick<=0){z.tick=.5;if(!P.dead&&Math.hypot(P.x-z.x,P.z-z.z)<z.r)hurtPlayer(z.dps*.5,z.o.slow?{slow:1}:{})}}
  ezones=ezones.filter(z=>z.t>0);
  for(const t of timers){t.t-=dt;if(t.t<=0&&!t.done){t.done=1;t.fn()}}timers=timers.filter(t=>!t.done);
  // pickups
  for(const k of pickups){k.t+=dt;k.mesh.position.y=gY(k.x,k.z)+.15+Math.sin(k.t*3)*.12;k.mesh.rotation.y+=dt*2;
    if(!P.dead&&Math.hypot(P.x-k.x,P.z-k.z)<1.4){k.got=1;scene.remove(k.mesh);SFX.pick();
      if(k.type==='hp'){const v=P.maxHp*.3;P.hp=Math.min(P.maxHp,P.hp+v);addText(P.x,2.6,P.z,'+'+Math.round(v)+' HP','#ff7080',1.1)}
      else if(k.type==='mp'){const v=P.maxMana*.4;P.mana=Math.min(P.maxMana,P.mana+v);addText(P.x,2.6,P.z,'+'+Math.round(v)+' мани','#80b0ff',1.1)}
      else{S.gold+=15;addText(P.x,2.6,P.z,'+15 ●','#ffd166',1.1)}}
    else if(S.coop&&typeof coopPickup==='function'&&coopPickup(k)){k.got=1;scene.remove(k.mesh)}}
  pickups=pickups.filter(k=>!k.got);
  for(const t of texts)t.t+=dt;texts=texts.filter(t=>t.t<.9);
  if(A.merchant){const u=A.merchant.userData.npc;u.rotation.y=Math.atan2(P.x-A.merchant.position.x,P.z-A.merchant.position.z)*.6}
  if(A.npc&&!A.npc.dead){A.npc.mesh.rotation.y=Math.atan2(P.x-A.npc.x,P.z-A.npc.z)}
}
function animWorld(dt){
  updateParticles2(dt);updateCorpses(dt);updateFlashes(dt);updateShadows();updateFootprints(dt);updateSway(performance.now()/1000);if(S.running&&!S.paused&&!S.shop)ambient(dt);
  for(const f of fx){f.t+=dt;f.upd&&f.upd(f,Math.min(1,f.t/f.life),dt)}
  fx=fx.filter(f=>{if(f.t>=f.life){scene.remove(f.obj);disposeTmp(f.obj);return false}return true});
  if(A&&A.braziers)A.braziers.forEach((b,i)=>{const s=performance.now()/90+i*7;b.userData.light.intensity=1.3+Math.sin(s)*.15+Math.sin(s*2.7)*.1;b.userData.flame.scale.setScalar(1+Math.sin(s*1.3)*.12)});
  updateParticles(dt,performance.now()/1000);
}

/* ---------- RENDER & OVERLAY ---------- */
function toScreen(x,y,z){tmpV.set(x,y,z).project(camera);return {x:(tmpV.x+1)/2*innerWidth,y:(1-tmpV.y)/2*innerHeight,v:tmpV.z<1}}
function label(t,x,y,col,font='800 15px Cinzel,serif'){ctx.font=font;ctx.strokeStyle='#000';ctx.lineWidth=4;ctx.strokeText(t,x,y);ctx.fillStyle=col;ctx.fillText(t,x,y)}
function drawOverlay(){
  ctx.clearRect(0,0,innerWidth,innerHeight);if(!S.running||!A||!P)return;
  ctx.textAlign='center';
  for(const m of mobs){if(m.def.boss||m.def.prop||m.untarget)continue;if(m.hp>=m.maxHp&&!m.def.mini)continue;
    const h=m.def.mini?m.mesh.scale.x*2.6+.8:2.1,s=toScreen(m.x,gY(m.x,m.z)+h+(m.y||0),m.z);if(!s.v)continue;const w=m.def.mini?96:34;
    ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(s.x-w/2-1,s.y-1,w+2,m.def.mini?9:5);ctx.fillStyle=m.def.mini?'#ff8a30':'#e04030';ctx.fillRect(s.x-w/2,s.y,w*Math.max(0,m.hp/m.maxHp),m.def.mini?7:3);
    if(m.def.mini)label(m.def.name+' · '+Math.max(0,Math.ceil(m.hp))+' / '+Math.round(m.maxHp),s.x,s.y-6,'#ffb070','700 12px Inter,sans-serif')}
  for(const t of texts){const s=toScreen(t.x,gY(t.x,t.z)+t.y+t.t*(t.crit?1:1.6),t.z);if(!s.v)continue;ctx.globalAlpha=1-Math.max(0,t.t-.5)/.4;
    const pop=t.crit?(t.t<.12?1+(.12-t.t)*6:1):1;ctx.font=`${t.crit?900:700} ${Math.round(15*t.sz*pop)}px Inter,sans-serif`;
    if(t.crit){ctx.shadowColor='#ff8000';ctx.shadowBlur=14;ctx.lineWidth=5;ctx.strokeStyle='#3a1000';ctx.strokeText(t.txt,s.x,s.y);const gr=ctx.createLinearGradient(0,s.y-20,0,s.y);gr.addColorStop(0,'#fff6a0');gr.addColorStop(1,'#ff9a00');ctx.fillStyle=gr;ctx.fillText(t.txt,s.x,s.y);ctx.shadowBlur=0}
    else{ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(t.txt,s.x,s.y);ctx.fillStyle=t.col;ctx.fillText(t.txt,s.x,s.y)}}
  ctx.globalAlpha=1;
  if(A.exitOpen){const s=toScreen(A.w/2+.5,gY(A.w/2,0)+4.2,0);if(s.v)label(A.kind==='corridor'||A.kind==='start'?'Далі →':'ВИХІД →',s.x,s.y,'#7dffb0','800 16px Cinzel,serif')}
  for(const a of allies){if(a.dead)continue;const s=toScreen(a.x,gY(a.x,a.z)+(a.fly?3.3:a.kind==='giga'?4.3:2.3),a.z);if(!s.v)continue;const w=a.kind==='giga'?60:30;
    ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(s.x-w/2-1,s.y-1,w+2,5);ctx.fillStyle='#50e070';ctx.fillRect(s.x-w/2,s.y,w*Math.max(0,a.hp/a.maxHp),3)}
  if(A.sage&&nearSage()){const s=toScreen(A.sage.position.x,A.sage.position.y+2.8,A.sage.position.z);label(A.perkSage?(P.perk?'Мудрець: дар обрано':'E — дар мудреця'):(P.aug?'Мудрець: примочку обрано':'E — примочка від мудреця'),s.x,s.y,'#a8d0ff','700 15px Inter,sans-serif')}
  else if(A.sage&&!(A.perkSage?P.perk:P.aug)){const s=toScreen(A.sage.position.x,A.sage.position.y+2.8,A.sage.position.z);label('Мудрець',s.x,s.y,'#a8d0ff','700 13px Inter,sans-serif')}
  if(A.merchant&&nearMerchant()){const s=toScreen(A.merchant.position.x,A.merchant.position.y+3,A.merchant.position.z);label('E — торгувати',s.x,s.y,'#ffd166','700 15px Inter,sans-serif')}
  if(S.reaper){const s=toScreen(S.reaper.x,gY(S.reaper.x,S.reaper.z)+4.6,S.reaper.z);if(s.v)label('ЖНЕЦЬ',s.x,s.y,'#d090ff')}
  if(A.npc&&!A.npc.dead){const n=A.npc,s=toScreen(n.x,gY(n.x,n.z)+2.4,n.z);if(s.v){ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(s.x-41,s.y-1,82,8);ctx.fillStyle='#4ac0ff';ctx.fillRect(s.x-40,s.y,80*n.hp/n.maxHp,6);label('Мандрівник',s.x,s.y-6,'#9fdcff','700 12px Inter,sans-serif')}}
  if(A.cap&&!A.cap.done){const c=A.cap,s=toScreen(c.x,gY(c.x,c.z)+4.6,c.z);if(s.v)label(Math.floor(c.prog/c.need*100)+'%'+(c.contested?' · заважають!':''),s.x,s.y,c.contested?'#ff8060':'#ffd166','800 15px Inter,sans-serif')}
}
const nearMerchant=()=>A&&A.merchant&&Math.hypot(P.x-A.merchant.position.x,P.z-(A.merchant.position.z+1.1))<3.6;
let camY=0;const _fp=new THREE.Vector3(),_fl=new THREE.Vector3();
function updateCamera(dt){
  if(!P){if(!S.running&&A){const t=performance.now()/1000*.06;camera.position.set(Math.sin(t)*11,groundY(0,0)+6.5,Math.cos(t)*11);camera.lookAt(0,groundY(0,0)+1.3,0)}return}
  camY+=(gY(P.x,P.z)-camY)*Math.min(1,dt*4);
  const z=CAMD.zoom;_fp.set(P.x,camY+18.5*z,P.z+12*z);_fl.set(P.x,camY,P.z);
  camDirect(dt,_fp,_fl);
  /* smooth trauma shake instead of per-frame jitter */
  const a=Math.min(1.15,shakeT*2.2);shakeT=Math.max(0,shakeT-dt);
  if(a>0){const tt=performance.now()/1000;_fp.x+=a*(Math.sin(tt*53)*.6+Math.sin(tt*29.3)*.4)*.55;_fp.y+=a*Math.sin(tt*41.7)*.3;_fp.z+=a*(Math.sin(tt*37.1)*.6+Math.sin(tt*61.3)*.4)*.55;_fl.x+=a*Math.sin(tt*47)*.22;_fl.z+=a*Math.sin(tt*33)*.22}
  camera.position.copy(_fp);camera.lookAt(_fl);
  sun.position.set(_fl.x+12,_fl.y+28,_fl.z+9);sun.target.position.copy(_fl);
}
addEventListener('wheel',e=>{if(!S.running||S.paused||S.shop||S.settings||S.cine)return;CAMD.zoom=clamp(CAMD.zoom*(1+Math.sign(e.deltaY)*.07),.72,1.38)},{passive:true});
let hudT=0;
function updateHud(){
  if(!P)return;
  $('hpFill').style.transform=`scaleX(${Math.max(0,P.hp/P.maxHp)})`;$('hpTxt').textContent=Math.ceil(Math.max(0,P.hp))+' / '+P.maxHp;
  $('mpFill').style.transform=`scaleX(${P.mana/P.maxMana})`;$('mpTxt').textContent=Math.floor(P.mana)+' / '+P.maxMana;
  $('gold').textContent='● '+S.gold;$('lives').textContent='♥'.repeat(Math.max(0,S.lives))||'—';
  const tm=$('timer');
  if(S.phase==='fight'){const t=Math.max(0,Math.ceil(S.time));tm.textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');tm.className=t<=30?'warn':''}
  else{tm.textContent=S.phase==='escape'?'Тікай!':S.phase==='cleared'?'Вихід відкрито':'';tm.className=S.phase==='escape'?'warn':''}
  let ob='';
  if(A&&(S.phase==='fight'||S.phase==='escape')){const m=A.mission;
    if(m==='capture'){const c=A.cap;ob=c.done?'Точку захоплено ✓':'Захопи точку: '+Math.floor(c.prog/c.need*100)+'%'+(c.contested?' (заважають вороги)':'')}
    else if(m==='defend'){const D=A.defend,n=A.npc;ob=D.state==='wait'?'Мандрівник з’явиться через '+Math.max(0,Math.ceil(D.spawnAt-S.elapsed))+' с — готуйся':D.state==='on'?'Захисти мандрівника: '+Math.max(0,Math.ceil(n.until-S.elapsed))+' с · HP '+Math.ceil(n.hp/n.maxHp*100)+'%':D.state==='done'?'Мандрівник врятований ✓':'Мандрівник загинув ✗'}
    else if(m==='survive')ob='Виживи і вбивай: більше вбивств — більше золота'}
  else if(A&&A.kind==='start')ob='Обери скіл (+), купи бонус, іди в двері';
  $('obj').textContent=ob;
  const st=[];if(P.dots.length)st.push('☠ Отрута');if(P.slowT>0)st.push('❄ Сповільнення');if(P.rootT>0)st.push('⛓ Корені');if(P.buff.evade>0)st.push('Ухилення 80%');if(P.buff.frenzy>0)st.push('Лють');if(P.buff.wall>0)st.push('Залізна стіна');if(P.buff.asc>0)st.push('Вознесіння');
  if(S.heatLv>0&&(S.phase==='fight'||S.phase==='escape'))st.push('🔥 Тиск підземелля '+S.heatLv+'/4');
  if(weatherLabel())st.push(weatherLabel());
  if(A&&A.B.mpReg<1)st.push((A.B.mpTxt||'Пустеля')+': мана відновлюється повільно');if(A&&A.B.hpReg<1)st.push((A.B.hpTxt||'Мороз')+': здоров’я відновлюється повільно');
  $('status').textContent=st.join(' · ');
  $('xpFill').style.transform=`scaleX(${P.xp/needXp()})`;
  const ik=P.items.join();if(ik!==S.invKey){S.invKey=ik;renderInvHud()}
  $('lvTxt').textContent='Рівень '+P.lvl+(P.pts?' · очки прокачки: '+P.pts+' (натисни + або 1–5)':'');
  for(let i=0;i<5;i++){const el=$('sk'+i),d=slotDef(i),L=P.lv[i],cd=P.cds[i];
    const full=i?(d.cd[Math.max(0,L-1)]*P.cdMul):(d.cd?d.cd[Math.max(0,L-1)]*P.cdMul:1);
    el.querySelector('.cd').style.height=(cd>0?Math.min(1,cd/full)*100:0)+'%';
    let ct=cd>0?Math.ceil(cd):'';if(!i&&P.cls==='tank'&&P.stacks.length)ct=P.stacks.length;
    const g=P.chg[i];if(g){el.querySelector('.cd').style.height=(g.n>0?0:Math.min(1,cd/full)*100)+'%';ct=(g.n>0?'×'+g.n:ct)}
    if(i===4&&P.buff.asc>0)ct='ПКМ';
    el.querySelector('.ct').textContent=ct;
    el.querySelector('.m').textContent=i&&L?Math.round(d.m[L-1]*(P.mcostMul||1)):'';
    el.classList.toggle('lock',!L);el.classList.toggle('nom',!!(i&&L&&P.mana<Math.round(d.m[L-1]*(P.mcostMul||1))));
    el.querySelectorAll('.pips i').forEach((p,k)=>p.classList.toggle('on',k<L));
    $('pl'+i).classList.toggle('on',canLevel(i))}
  if(S.boss)$('bossFill').style.transform=`scaleX(${Math.max(0,S.boss.hp/S.boss.maxHp)})`;
}
let last=performance.now();
function loop(now){
  requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
  if(S.running&&!S.paused&&!S.shop&&!S.lock&&!S.over&&!S.settings)update(dt);
  if(!S.paused&&!S.shop)animWorld(dt);
  updateCamera(dt);renderer.render(scene,camera);drawOverlay();
  if((hudT-=dt)<=0){hudT=.05;if(S.running)updateHud()}
}

/* ---------- MENU / FLOW ---------- */
function skList(c){return `<li><b>Пасивка${c.passive.key?' ('+c.passive.key+')':''}</b> ${c.passive.n}: ${c.passive.d}</li>`+c.sk.map(s=>`<li><b>${s.k}</b> ${s.n}${s.tmp?' <i style="opacity:.6">(тимчасовий)</i>':''}: ${s.d}</li>`).join('')}
renderPortraits();
$('cards').innerHTML=Object.keys(CLASSES).map(k=>{const c=CLASSES[k];return `<button class="card" data-c="${k}"><div class="ico" style="background:radial-gradient(circle at 50% 40%,${c.color},#140f18 75%)">${PORTRAITS[k]?`<img src="${PORTRAITS[k]}" alt="${c.name}">`:`<h2>${c.name[0]}</h2>`}</div><h2>${c.name}</h2><div class="role">${c.role}</div>
  <div class="st"><span>Здоров’я</span><span>${c.hp}</span><span>Мана</span><span>${c.mp}</span><span>Урон</span><span>${c.dmg}</span><span>Атак/сек</span><span>${(1/c.cd).toFixed(1)}</span><span>Швидкість</span><span>${c.spd}</span><span>Інше</span><span>${c.stats.join(' · ')}</span></div>
  <ul>${skList(c)}</ul></button>`}).join('');
$('cards').addEventListener('click',e=>{const b=e.target.closest('.card');if(b){initAudio();startGame(b.dataset.c,window.QUICK)}});
function startGame(cls,quick){RUN.ep++;resetScreens();camReset();CAMD.zoom=1;
  if(P){endCh();scene.remove(P.mesh)}
  Object.assign(S,{running:true,paused:false,shop:false,lock:false,over:false,stage:1,room:0,lives:3,gold:200,phase:'',lateMsg:0,miniBar:null});
  clearAllies();P=newPlayer(cls);computeStats();S.invKey=null;
  $('portrait').innerHTML=PORTRAITS[cls]?`<img src="${PORTRAITS[cls]}" alt="">`:'';$('portrait').style.background=`radial-gradient(circle,${P.c.color},#140f18 75%)`;
  const all=[Object.assign({k:P.c.passive.key||'П'},P.c.passive)].concat(P.c.sk);
  $('skills').innerHTML=all.map((s,i)=>`<div class="slot"><button class="plus" id="pl${i}" data-i="${i}" title="Прокачати (${i+1})">+</button><div class="sk${i?'':' pas'}" id="sk${i}"><span class="k">${s.k}</span><span class="ico" aria-hidden="true"></span><span class="n">${s.n}</span><span class="m"></span><div class="cd"></div><div class="ct"></div><div class="pips">${'<i></i>'.repeat(s.max)}</div></div></div>`).join('');
  setTimeout(refreshSlotKeys,0);
  const skillGlyphs={tank:['✥','◈','⛨','▣','✹'],assassin:['☠','✦','➶','⌁','✧'],archer:['⌖','➶','➤','❋','✺'],mage:['✧','☄','ϟ','❄','✹'],necro:['☠','♜','◉','✚','♛']};
  for(let i=0;i<5;i++){const ic=$('sk'+i).querySelector('.ico');if(ic){if(typeof SKILL_SVG!=='undefined'&&SKILL_SVG[P.cls])ic.innerHTML=SKILL_SVG[P.cls][i];else ic.textContent=(skillGlyphs[P.cls]||[])[i]||'✦'}}
  $('pauseSk').innerHTML='<h3 style="color:var(--gold);margin-bottom:6px">'+P.c.name+'</h3><ul style="margin:0;padding-left:18px">'+skList(P.c)+'</ul>';
  ['menu','over','pause','title'].forEach(id=>$(id).classList.remove('on'));$('hud').classList.add('on');
  last=performance.now();
  if(quick==='dragon'){ /* test run: straight to the dragon, max level, all skills learned, no items, 3 lives */
    P.dead=false;let g=0;while(P.lvl<18&&g++<60)gainXp(needXp()-P.xp);
    for(let pass=0;pass<20;pass++)for(let i=0;i<5;i++)if(canLevel(i))levelUp(i);
    computeStats();P.hp=P.maxHp;P.mana=P.maxMana;S.stage=4;S.room=1;S.gold=0;S.heat=0;
    texts=[];
    enterRoom();banner('Тестовий бій: Крижаний дракон','Рівень '+P.lvl+' · усі скіли · з типовими предметами кінця забігу');return}
  enterStart();
}
function gameOver(win){
  S.over=true;$('overT').textContent=win?'Перемога!':'Гру закінчено';
  $('overP').textContent=win?`Ти переміг Крижаного дракона героєм «${P.c.name}». Рівень ${P.lvl}, золото: ${S.gold}.`:`Дійшов до етапу ${S.stage}, кімната ${S.room}. Рівень ${P.lvl}.`;
  $('over').classList.add('on');
}
function toMenu(){RUN.ep++;resetScreens();camReset();S.running=false;S.paused=false;['pause','over','hud','menu'].forEach(id=>$(id).classList.remove('on'));$('title').classList.add('on');setTheme('menu');setWeather('none');if(P)endCh();clearWorld();if(P){scene.remove(P.mesh);P=null}menuBackdrop()}
$('again').onclick=()=>toMenu();$('toMenu').onclick=()=>toMenu();
$('resume').onclick=()=>{S.paused=false;$('pause').classList.remove('on');last=performance.now()};

/* ---------- INPUT ---------- */
addEventListener('keydown',e=>{
  keys[e.code]=true;if(!S.running||S.over)return;
  if(e.code==='Escape'&&!S.settings&&!$('augScr').classList.contains('on')){if(S.shop)closeShop();else{S.paused=!S.paused;$('pause').classList.toggle('on',S.paused);last=performance.now()}return}
  if(e.code==='KeyM'){muted=!muted;applyVolumes();banner(muted?'Звук вимкнено':'Звук увімкнено');return}
  if(S.settings){if(e.code==='Escape')closeSettings();return}
  if($('augScr').classList.contains('on')){if(e.code==='Escape'||e.code==='KeyE')closeAug();return}
  if(e.code==='KeyE'){if(S.shop)closeShop();else if(nearMerchant())openShop();else if(nearSage())openAug();return}
  if(S.paused||S.shop||S.lock)return;
  if(S.cine){if(e.code==='Space'||e.code==='Enter'){e.preventDefault();skipCine()}return}
  const order=[BIND.pas,BIND.s0,BIND.s1,BIND.s2,BIND.s3],idx=order.indexOf(e.code);
  if((e.shiftKey||e.ctrlKey||e.metaKey)&&idx>=0){e.preventDefault();levelUp(idx);return}
  if(idx<0&&BIND.s0==='KeyZ'){const lv=['Digit1','Digit2','Digit3','Digit4','Digit5'].indexOf(e.code);if(lv>=0){levelUp(lv);return}}
  if(idx===0){usePassive();return}
  if(idx>0){if(!(typeof aimStart==='function'&&aimStart(idx-1,e.code)))useSkill(idx-1)}
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseDown=false;rmbDown=false});
renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0)mouseDown=true;if(e.button===2)rmbDown=true});
addEventListener('pointerup',e=>{if(e.button===0)mouseDown=false;if(e.button===2)rmbDown=false});
addEventListener('pointermove',e=>{mouse.x=e.clientX/innerWidth*2-1;mouse.y=-(e.clientY/innerHeight)*2+1});
addEventListener('contextmenu',e=>e.preventDefault());
$('skills').addEventListener('click',e=>{const b=e.target.closest('.plus');if(b)levelUp(+b.dataset.i)});

function menuBackdrop(){
  S.stage=1;buildArea(46,32,'room','forest');
  [buildTank(),buildAssassin(),buildArcher(),buildMage(),buildNecro()].forEach((m,i)=>{const x=-6+i*3;m.position.set(x,groundY(x,0),0);m.rotation.y=.25;world.add(m)});
  const g=buildGoblin({});g.position.set(5,groundY(5,-3),-3);g.rotation.y=-.8;world.add(g);
  camera.position.set(0,groundY(0,0)+6.5,10);camera.lookAt(0,groundY(0,0)+1.4,0);sun.position.set(10,28,9);sun.target.position.set(0,0,0);
}
menuBackdrop();
requestAnimationFrame(loop);
