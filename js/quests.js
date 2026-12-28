/* =====================================================================
   QUESTS — the random route (a classic land first, then two of the nine
   new lands), four new room missions, the hidden monoliths that open the
   way to the Heart of the Earth, and a test menu for every land and boss.
   ===================================================================== */
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const MIS_POOL=['survive','capture','defend','totems','relics','hunt','ritual'];
function rollRoute(){
  STAGE_BIOME[0]=pick(CLASSIC_LANDS);const n=shuffle(NEW_LANDS.slice());STAGE_BIOME[1]=n[0];STAGE_BIOME[2]=n[1];STAGE_BIOME[3]='lair';
  const seq=shuffle(MIS_POOL.slice()).slice(0,6);MISSIONS[1]=[seq[0],seq[1]];MISSIONS[2]=[seq[2],seq[3]];MISSIONS[3]=[seq[4],seq[5]];
  S.heartRoom={2:pick([1,2]),3:pick([1,2])};S.heartSigns=0;S.heartDone={};
}
const ACC={forest:0x8aff40,desert:0xffb040,winter:0x60c8ff,lair:0x60c8ff};
const accent=()=>A&&(A.B.acc||ACC[A.biome])||0xffd060;
/* spawn from the land's weighted pool */
{const _pt=pickType;pickType=function(){const B=A&&A.B;if(!B||!B.pool)return _pt();let tot=0;for(const p of B.pool)tot+=p[1];let r=Math.random()*tot;for(const p of B.pool){r-=p[1];if(r<=0)return p[0]}return B.pool[0][0]}}
/* boss health follows the stage the boss appears on, not the land */
Object.assign(MOB.treant,{stageHp:1});Object.assign(MOB.scorpion,{stageHp:.62});Object.assign(MOB.bear3,{stageHp:1});
{const _sp=spawnMob;spawnMob=function(type,x,z,o){const m=_sp(type,x,z,o);const d=m.def;if(d.boss&&d.stageHp){const hp=[11000,13500,19000,26000][clamp(S.stage,1,4)-1]*d.stageHp*diffInfo().hp;m.hp=m.maxHp=hp}return m}}

/* ---------- new missions ---------- */
Object.assign(MISSION_NAME,{totems:'Осквернені тотеми',relics:'Уламки реліквії',hunt:'Полювання на чемпіона',ritual:'Ритуал рун'});
const MIS_DESC={survive:'Протримайся 2 хвилини',capture:'Стій у колі, поки шкала не заповниться',defend:'Не дай ворогам убити мандрівника',totems:'Зруйнуй 4 тотеми — вони кличуть ворогів і пришвидшують їх',
  relics:'Знайди й підбери 5 світних уламків — кожен приманює засідку',hunt:'На 25-й секунді з’явиться чемпіон. Вбий його, поки не втік',ritual:'Стій у руні 6 с — з’явиться наступна. Усього 3 руни'};
const MIS_GOLD={totems:170,relics:160,hunt:200,ritual:160};
function buildTotem(){const col=accent(),g=new THREE.Group(),st=LM('totst',0x3a3430,{flat:1,r:.9}),gm=glowMat('tot'+col,col,1.6);
  g.add(PM(box(1,.4,1),st,0,.2,0),PM(cyl(.32,.42,2.4,6),st,0,1.6,0),PM(oct(.42),gm,0,3.1,0,0,0,0,[1,1.4,1]),PM(dod(.36),st,0,2.85,0));
  for(let k=0;k<4;k++){const a=k/4*TAU;g.add(PM(box(.06,.9,.04),gm,Math.cos(a)*.37,1.6,Math.sin(a)*.37,0,-a));g.add(PM(cone(.08,.5,4),LM('bone',0xe0d6c0),Math.cos(a)*.5,2.7,Math.sin(a)*.5,Math.cos(a)*.7,0,-Math.sin(a)*.7))}
  const ring=PM(tor(.9,.05,TAU,6,30),gm,0,.15,0,Math.PI/2);g.add(ring);g.userData.ring=ring;g.userData.gem=g.children[2];return g}
MOB.totem={build:buildTotem,hp:5,dmg:0,spd:0,r:.85,ai:'totem',gold:15,name:'Тотем'};
AI.totem=function(m,dt){if(m.ax==null){m.ax=m.x;m.az=m.z;m.noRot=1;A.obst.push({x:m.x,z:m.z,r:.75})}m.x=m.ax;m.z=m.az;const u=m.mesh.userData;u.ring.rotation.z+=dt;u.gem.rotation.y+=dt*1.5;
  if(cd(m,'pulse',dt)){setCd(m,'pulse',6);ringFx(m.x,m.z,7,accent(),.6);mobs.forEach(o=>{if(!o.def.boss&&!o.def.prop&&o!==m&&Math.hypot(o.x-m.x,o.z-m.z)<7)o.haste=4})}
  if(cd(m,'call',dt)){setCd(m,'call',13);emit(m.x,gY(m.x,m.z)+3,m.z,{n:24,col:accent(),spd:3,up:2,life:.6,size:.4});for(let i=0;i<2;i++)spawnMob(pickType(),m.x+rnd(-2.5,2.5),m.z+rnd(-2.5,2.5))}};
function farSpot(minFromP,tries=40){for(let i=0;i<tries;i++){const p=placeFree(1.5,10,4);if(p&&Math.hypot(p.x-P.x,p.z-P.z)>minFromP)return p}return placeFree(1.5,30,4)||{x:0,z:0}}
function relicMesh(){const col=accent(),g=new THREE.Group();const s=PM(oct(.32),glowMat('rel'+col,col,2.2),0,1.1,0,0,0,0,[1,1.7,1]);g.add(s);g.add(PM(cyl(.35,.35,9,10,1,true),addMat('relb'+col,col,.16),0,4.5,0));g.userData.gem=s;return g}
function runeMark(x,z){const col=accent();const d=decal(x,z,5.2,runeTex(),col,.75);const ring=new THREE.Mesh(new THREE.RingGeometry(2.45,2.6,48),bmat(col,.7));ring.rotation.x=-Math.PI/2;ring.position.set(x,gY(x,z)+.09,z);world.add(ring);return {x,z,d,ring,prog:0}}
const MIS_SETUP={
  totems(){const L=[];const pts=[[-1,-1],[1,-1],[-1,1],[1,1]];for(const [sx,sz] of pts){let x=sx*rnd(A.w/5,A.w/3),z=sz*rnd(A.d/5,A.d/3);const p=placeFree(1.5,20,4);if(Math.hypot(x+A.w/2,z)<8&&p){x=p.x;z=p.z}
      const m=spawnMob('totem',x,z);L.push(m)}A.mis2={kind:'totems',list:L,left:4}},
  relics(){const it=[];for(let i=0;i<5;i++){const p=farSpot(9);const g=relicMesh();g.position.set(p.x,gY(p.x,p.z),p.z);world.add(g);it.push({x:p.x,z:p.z,g})}A.mis2={kind:'relics',items:it,got:0,need:5}},
  hunt(){A.mis2={kind:'hunt',at:25,state:'wait'}},
  ritual(){const p=farSpot(8);A.mis2={kind:'ritual',idx:0,need:3,cur:runeMark(p.x,p.z)}}
};
function misSuccess(txt){const m=A.mis2;if(!m||m.done)return;m.done=true;const g=MIS_GOLD[m.kind]||150;S.gold+=g;SFX.cap();banner(txt,'+'+g+' золота');dropLoot(P.x,P.z,3)}
function missionTick(dt){const m=A&&A.mis2;if(!m||m.done||!P)return;
  if(m.kind==='totems'){m.left=m.list.filter(t=>!t.dead).length;if(m.left===0)misSuccess('Тотеми зруйновано!')}
  else if(m.kind==='relics'){for(const r of m.items){if(r.got)continue;r.g.userData.gem.rotation.y+=dt*2;r.g.userData.gem.position.y=1.1+Math.sin(performance.now()/300+r.x)*.15;
      if(S.phase==='fight'&&!P.dead&&Math.hypot(P.x-r.x,P.z-r.z)<1.4){r.got=1;m.got++;world.remove(r.g);SFX.coin();emit(r.x,gY(r.x,r.z)+1.2,r.z,{n:40,col:accent(),col2:0xffffff,spd:4,up:3,life:.7,size:.45});ringFx(r.x,r.z,3,accent(),.5);
        addText(r.x,3,r.z,'Уламок '+m.got+'/5','#ffe080',1.3);for(let i=0;i<3+S.stage;i++){const a=rnd(0,TAU);spawnMob(pickType(),P.x+Math.cos(a)*rnd(5,7),P.z+Math.sin(a)*rnd(5,7))}
        if(m.got>=m.need)misSuccess('Усі уламки зібрано!');else banner('Засідка!','Уламок '+m.got+'/5')}}}
  else if(m.kind==='hunt'){
    if(m.state==='wait'&&S.phase==='fight'&&S.elapsed>=m.at){m.state='on';const p=spawnPoint();const t=A.B.elite;const c=spawnMob(t,p.x,p.z);c.champ=1;c.hp*=1.6;c.maxHp*=1.6;c.dmg*=1.2;m.mob=c;m.until=S.elapsed+50;S.miniBar=c;
      const au=PM(tor(c.r*1.4,.06,TAU,6,36),glowMat('champ',0xffd040,2),0,.15,0,Math.PI/2);c.mesh.add(au);c.aura=au;banner('Чемпіон: '+c.def.name,'Вбий його за 50 секунд — інакше втече');SFX.roar()}
    if(m.state==='on'){const c=m.mob;if(c.aura)c.aura.rotation.z+=dt*2;
      if(c.dead){m.state='done';misSuccess('Чемпіона вбито!');return}
      const k=c.hp/c.maxHp;if((k<.6&&!c.fl1)||(k<.3&&!c.fl2)){if(k<.6)c.fl1=1;if(k<.3)c.fl2=1;c.fleeT=2.6;addText(c.x,3.4,c.z,'Тікає!','#ffd040',1.3)}
      if(c.fleeT>0&&!c.stun){c.fleeT-=dt;const dx=c.x-P.x,dz=c.z-P.z,d=Math.hypot(dx,dz)||1;c.x+=dx/d*c.spd*1.5*dt;c.z+=dz/d*c.spd*1.5*dt;if(Math.random()<.5)emit(c.x,gY(c.x,c.z)+.5,c.z,{col:0xffd040,spd:1,up:1,life:.4,size:.35})}
      if(Math.random()<dt*3)emit(c.x,gY(c.x,c.z)+.3,c.z,{col:0xffd040,col2:0xffffff,spd:.6,up:2,life:.6,size:.3});
      const left=m.until-S.elapsed;if(left<10&&!m.warn){m.warn=1;banner('Чемпіон зараз утече!','10 секунд')}
      if(left<=0||S.phase!=='fight'){m.state='fail';ringFx(c.x,c.z,3,0xffd040,.6);emit(c.x,gY(c.x,c.z)+1,c.z,{n:50,col:0xffd040,col2:0xffffff,spd:4,up:3,life:.8,size:.5});killMob(c,true);S.miniBar=null;banner('Чемпіон утік','Місію провалено')}}}
  else if(m.kind==='ritual'&&S.phase==='fight'){const r=m.cur;r.d.rotation.z+=dt*.5;const inside=!P.dead&&Math.hypot(P.x-r.x,P.z-r.z)<2.5;const foes=mobs.filter(o=>targetable(o)&&!o.def.prop&&Math.hypot(o.x-r.x,o.z-r.z)<2.5).length;
    if(inside&&foes<3)r.prog+=dt;r.ring.material.opacity=.4+r.prog/6*.6;r.ring.scale.setScalar(1-r.prog/6*.35);if(inside&&Math.random()<.4)emit(r.x+rnd(-2,2),gY(r.x,r.z)+.2,r.z+rnd(-2,2),{col:accent(),spd:.3,up:2,life:.6,size:.3});
    if(inside&&foes>=3&&Math.random()<dt*2)addText(r.x,2.5,r.z,'Руну оточили!','#ff8060',.9);
    if(r.prog>=6){m.idx++;shockwave(r.x,r.z,6,accent(),.6);flash(r.x,r.z,accent(),3);dmgArea(r.x,r.z,6,P.dmg*2.5,{nocrit:1,col:'#ffe080'});world.remove(r.d);world.remove(r.ring);
      if(m.idx>=m.need){misSuccess('Ритуал завершено!')}else{const p=farSpot(10);m.cur=runeMark(p.x,p.z);banner('Руна '+m.idx+'/3','Наступна руна засвітилась');SFX.cap()}}}
}
{const _ss=starState;starState=function(){const r=_ss();const m=A&&A.mis2;if(m){const t={totems:'Тотеми '+(4-(m.left??4))+'/4',relics:'Уламки '+m.got+'/'+m.need,hunt:'Чемпіон',ritual:'Руни '+m.idx+'/'+m.need}[m.kind];r.list[0]={ok:!!m.done,t};r.n=r.list.filter(x=>x.ok).length}return r}}

/* ---------- hidden monoliths: two signs open the Heart of the Earth ---------- */
function placeMonolith(){if(!S.heartRoom||S.heartRoom[S.stage]!==S.room||!NEW_LANDS.includes(A.biome)||(S.heartDone||{})[S.stage])return;
  const sz=pick([-1,1]),x=rnd(-A.w/2+5,A.w/2-8),z=sz*rnd(A.d/2-3.4,A.d/2-2.2);
  const g=new THREE.Group(),st=LM('mono',0x1a1614,{flat:1,r:.8});g.add(PM(box(1.1,3.4,.7),st,0,1.4,0,.08,0,.06),PM(dod(.5),st,.9,.2,.3),PM(dod(.35),st,-.7,.15,-.3));
  const gl=PM(new THREE.PlaneGeometry(.8,2.6),new THREE.MeshBasicMaterial({map:glyphTex(),color:0xff2a10,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false}),0,1.5,.36,.08,0,.06);g.add(gl);
  g.position.set(x,gY(x,z)-.3,z);g.rotation.y=sz>0?Math.PI+rnd(-.4,.4):rnd(-.4,.4);world.add(g);A.obst.push({x,z,r:.8});
  const ring=new THREE.Mesh(new THREE.RingGeometry(2.1,2.3,40,1,0,.001),bmat(0xff3010,.8));ring.rotation.x=-Math.PI/2;ring.position.set(x,gY(x,z)+.1,z);world.add(ring);A.mono={x,z,g,gl,ring,prog:0,beat:0}}
const RIDDLES=['«Під лісом, пустелею й льодом б’ється серце. Знайди другий камінь.»','«Два знаки зібрано. Коли впаде дракон — земля розкриється.»'];
function monolithTick(dt){const o=A&&A.mono;if(!o||o.done||!P)return;const d=Math.hypot(P.x-o.x,P.z-o.z);
  o.gl.material.opacity=.12+Math.max(0,1-d/10)*.55+Math.sin(performance.now()/300)*.04;
  if(d<10){o.beat-=dt;if(o.beat<=0){o.beat=1.4;tone(52,.25,'sine',.1*(1-d/10)+.03,.6)}}
  if(d<2.6&&!P.dead){o.prog+=dt;if(Math.random()<.5)emit(o.x+rnd(-.5,.5),gY(o.x,o.z)+rnd(.5,3),o.z+rnd(-.5,.5),{col:0xff3010,spd:.5,up:1,life:.6,size:.25})}else o.prog=Math.max(0,o.prog-dt*.5);
  o.ring.geometry.dispose();o.ring.geometry=new THREE.RingGeometry(2.1,2.3,40,1,0,Math.max(.001,o.prog/3*TAU));
  if(o.prog>=3){o.done=true;S.heartSigns=(S.heartSigns||0)+1;S.heartDone[S.stage]=1;shockwave(o.x,o.z,8,0xff2a10,.8);flash(o.x,o.z,0xff2010,4);shake(.4);o.gl.material.opacity=1;
    tone(40,1.4,'sawtooth',.14,.5);localStorage.setItem('dng_glyphs',(+localStorage.getItem('dng_glyphs')||0)+1);
    banner('Безликий моноліт: знак '+S.heartSigns+'/2',RIDDLES[Math.min(1,S.heartSigns-1)])}}

/* ---------- the Heart of the Earth: a rift after the dragon ---------- */
{const _dv=dragonVictory;dragonVictory=function(m){if(!(S.heartSigns>=2||window.FORCE_HEART))return _dv(m);
  const vp=Math.random()<PORTAL_CHANCE||window.FORCE_PORTAL;timers.push({t:2.6,fn:()=>openHeartRift(m.x-6,m.z)});if(vp)timers.push({t:2.2,fn:()=>openPortal(m.x+6,m.z)});
  banner('Перемога!','Земля під ногами б’ється, мов серце…')}}
function openHeartRift(x,z){x=clamp(x,-A.w/2+4,A.w/2-4);z=clamp(z,-A.d/2+4,A.d/2-4);const g=new THREE.Group();g.position.set(x,gY(x,z)+.08,z);
  const d=new THREE.Mesh(new THREE.PlaneGeometry(7,7),new THREE.MeshBasicMaterial({map:crackTex(),color:0xff2a10,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));d.rotation.x=-Math.PI/2;
  const hole=new THREE.Mesh(new THREE.CircleGeometry(1.6,32),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.95,depthWrite:false}));hole.rotation.x=-Math.PI/2;hole.position.y=.02;
  const l=new THREE.PointLight(0xff2010,3,14,1.6);l.position.y=1.5;g.add(d,hole,l);scene.add(g);A.heart={x,z,g,d,t:40};
  shockwave(x,z,7,0xff2a10,.7);flash(x,z,0xff2010,4);shake(.6);tone(36,2,'sawtooth',.16,.5);
  banner('Розлом Серця Землі','Два знаки зібрано. Зайди в розлом — там Перший Бог');camShot('focus',{tp:{x,y:gY(x,z)+1,z},dur:2.6,zoom:4,k:.5,wmax:.7,pri:3})}
function heartRiftTick(dt){const h=A&&A.heart;if(!h||!P)return;h.t-=dt;const k=1+Math.pow(Math.max(0,Math.sin(performance.now()/1000*5.5)),6)*.25;h.d.scale.setScalar(k);
  if(A.portal)A.portal.t=Math.max(A.portal.t,h.t);if(Math.random()<.6)emit(h.x+rnd(-1.5,1.5),gY(h.x,h.z)+.2,h.z+rnd(-1.5,1.5),{col:0xff3010,col2:0x200000,spd:.3,up:3,life:.8,size:.4});
  if(!P.dead&&Math.hypot(P.x-h.x,P.z-h.z)<1.8){scene.remove(h.g);A.heart=null;if(A.portal){scene.remove(A.portal.g);A.portal=null}transition(()=>enterHeart(false));return}
  if(h.t<=0){scene.remove(h.g);A.heart=null;if(!A.portal){banner('Розлом закрився','');later(()=>gameOver(true),1200)}}}
function enterHeart(quick){camReset();timers.length=0;mobs.slice().forEach(o=>killMob(o,true));S.boss=null;$('bossWrap').style.display='none';S.heartRun=true;S.stage=4;S.room=1;BP=FROST_PAL;
  buildArea(46,32,'room','heart');P.x=-A.w/2+2;P.z=0;P.y=0;if(!quick){P.hp=P.maxHp;P.mana=P.maxMana}setTheme('heart');setWeather('none');
  Object.assign(S,{phase:'fight',time:75,elapsed:0,spawnT:1.5,killLog:[],heat:0,heatLv:0,heatMiniT:20,lateMsg:0,miniBar:null,reaper:null});S.events=[{t:18,k:'elite'},{t:42,k:'special'},{t:58,k:'elite'}];A.mission='survive';S.rs=null;A.mis2=null;
  $('stageTxt').textContent='Таємниця · Серце Землі';SFX.door();banner('Серце Землі','Протримайся 75 секунд. Глибше чекає Перший Бог')}
{const _na=nextArea;nextArea=function(){if(S.godRun&&A&&A.kind==='arena')return;if(S.heartRun&&A&&A.kind==='room'){S.heartRun=false;transition(()=>enterGodArena(false));return}return _na()}}
function enterGodArena(quick){camReset();timers.length=0;mobs.slice().forEach(o=>killMob(o,true));S.heartRun=false;S.godRun=true;S.stage=4;S.room=1;BP=FROST_PAL;
  buildArea(56,42,'boss','heart');A.kind='arena';A.exitOpen=false;P.x=0;P.z=A.d/2-5;P.y=0;S.phase='boss';S.reaper=null;$('stageTxt').textContent='Таємниця · Серце Землі';setTheme('heart');setWeather('none');
  if(!quick){P.hp=P.maxHp;P.mana=P.maxMana}if(typeof godArenaDecor==='function')godArenaDecor();scene.fog.near=22;scene.fog.far=86;
  banner('Тиша…','Чути лише серцебиття');timers.push({t:2.6,fn:()=>{const b=spawnMob('firstgod',0,-6);b.pi=0;S.boss=b;showBossBar(b)}})}

/* ---------- hooks ---------- */
{const _er=enterRoom;enterRoom=function(){_er();if(!A)return;A.mis2=null;A.mono=null;
  if(A.kind==='room'){const mis=A.mission;banner('Етап '+S.stage+' · '+A.B.name+': '+MISSION_NAME[mis],MIS_DESC[mis]||'');if(MIS_SETUP[mis])MIS_SETUP[mis]();placeMonolith()}}}
{const _sg=startGame;startGame=function(cls,quick){rollRoute();S.heartRun=false;S.godRun=false;
  const q=typeof quick==='string'&&quick.indexOf(':')>0?quick.split(':'):null;if(!q)return _sg(cls,quick);
  _sg(cls,'dragon');timers.length=0;mobs.slice().forEach(o=>killMob(o,true));S.boss=null;$('bossWrap').style.display='none';camReset();const [mode,key]=q;
  if(mode==='land'){if(key==='heart'){enterHeart(true);return}STAGE_BIOME[1]=key;S.stage=2;S.room=1;S.gold=600;enterRoom();banner('Тест: '+BIOMES[key].name,'Рівень '+P.lvl+' · вороги етапу 2 · '+MISSION_NAME[A.mission]);return}
  if(key==='firstgod'){enterGodArena(true);return}const t=TEST_BOSSES.find(b=>b[0]===key);const bk=t[2],st=CLASSIC_LANDS.includes(bk)?1:3;STAGE_BIOME[st-1]=bk;S.stage=st;S.room=3;enterRoom()}}
{const _bd=bossDead;bossDead=function(m){const q=window.QUICK;_bd(m);if(typeof q==='string'&&q.indexOf('boss:')===0&&m.type!=='firstgod'){later(()=>{if(!S.over)gameOver(true)},3500)}}}
{const _go=gameOver;gameOver=function(win){const q=window.QUICK;_go(win);if(win&&typeof q==='string'&&q.indexOf('boss:')===0&&S.lastBoss)$('overP').textContent=`Тестовий бій: ${S.lastBoss} переможений героєм «${P.c.name}».`}}
{const _km=killMob;killMob=function(m,silent){if(m&&m.def&&m.def.boss&&!silent)S.lastBoss=m.def.name;return _km(m,silent)}}
{const _up=update;update=function(dt){_up(dt);if(!A||!S.running)return;missionTick(dt);monolithTick(dt);heartRiftTick(dt)}}

/* ---------- test menu: every land and every boss ---------- */
const TEST_BOSSES=[['treant','Древній Дуб','forest'],['scorpion','Гігантський скорпіон','desert'],['bear3','Триголовий ведмідь','winter'],['hydra','Матір Гідра','swamp'],['ashlord','Володар Попелу','ashen'],['archon','Архонт Кристалів','crystal'],
  ['leviathan','Левіафан','sunken'],['archangel','Падший Архангел','celestial'],['deadking','Король Безсмертних','dead'],['keeper','Хранитель Часу','time'],['valdek','Граф Вальдек','blood'],['sleeper','Той, що спить під світом','voidb'],
  ['dragon','Крижаний дракон','lair'],['voidlord','Повелитель Безодні','abyss'],['firstgod','Перший Бог (таємний)','heart']];
(function(){const scr=document.createElement('div');scr.id='testScr';scr.className='scr';
  const hx=c=>'#'+new THREE.Color(c).getHexString();
  scr.innerHTML=`<div class="box" style="max-width:980px;max-height:88vh;overflow:auto"><div class="head"><h2>Тест земель і босів</h2><button class="btn" id="testBack">Назад</button></div>
    <p style="opacity:.75;margin:4px 0 10px">Максимальний рівень, усі скіли, з типовими предметами кінця забігу. У звичайній грі перша земля — випадкова з лісу, пустелі чи зими, а дві наступні — випадкові з нових.</p>
    <h3 style="color:var(--gold);margin:6px 0">Землі (кімната з ворогами)</h3><div class="tgrid">${NEW_LANDS.concat(['heart']).map(k=>`<button class="dcard" data-land="${k}" style="--c:${hx(BIOMES[k].acc)}"><b>${BIOMES[k].name}</b><span>${MOB[BIOMES[k].special]?'Міні-бос: '+MOB[BIOMES[k].special].name:''}</span></button>`).join('')}</div>
    <h3 style="color:var(--gold);margin:12px 0 6px">Боси</h3><div class="tgrid">${TEST_BOSSES.map(b=>`<button class="dcard" data-boss="${b[0]}" style="--c:${hx((BIOMES[b[2]]&&(BIOMES[b[2]].acc||ACC[b[2]]))||0xb040ff)}"><b>${b[1]}</b><span>${b[2]==='abyss'?'Безодня':BIOMES[b[2]].name}</span></button>`).join('')}</div></div>`;
  document.body.appendChild(scr);const st=document.createElement('style');st.textContent='.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.tgrid .dcard{text-align:left}';document.head.appendChild(st);
  const tb=document.createElement('button');tb.className='btn';tb.id='tTest';tb.textContent='Тест земель і босів';$('tPlay').after(tb);
  tb.onclick=()=>{initAudio();setTheme('menu');showScr('title',false);showScr('testScr',true)};$('testBack').onclick=()=>{showScr('testScr',false);showScr('title',true)};
  scr.addEventListener('click',e=>{const b=e.target.closest('.dcard');if(!b)return;S.diff=2;window.DRAGON_MODEL='classic';
    if(b.dataset.land){window.QUICK='land:'+b.dataset.land;$('menuMode').textContent='Тест землі: '+BIOMES[b.dataset.land].name}
    else{const k=b.dataset.boss;window.QUICK=k==='dragon'?'dragon':k==='voidlord'?'void':'boss:'+k;$('menuMode').textContent='Тестовий бій: '+TEST_BOSSES.find(x=>x[0]===k)[1]+' · максимальний рівень, з типовими предметами кінця забігу'}
    $('menuMode').style.color='#ffd060';showScr('testScr',false);showScr('menu',true)});
  const tag=document.querySelector('#title .tag');if(tag)tag.textContent='Ліс, пустеля чи зима — а далі дві з дев’яти проклятих земель. Шлях лежить до лігва Крижаного дракона';
})();
