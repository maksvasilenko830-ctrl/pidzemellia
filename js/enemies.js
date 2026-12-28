/* ===== ENEMIES ===== */
let mobs=[],projs=[],timers=[],zones=[],ezones=[],pickups=[];
const MOB={
  goblin:{build:()=>buildGoblin({}),hp:1,dmg:1,spd:4.9,r:.45,rng:1.3,cd:1.1,ai:'melee',hitRun:1},
  gobArcher:{build:()=>buildGoblin({bow:1,hood:1}),hp:.7,dmg:.7,spd:4.2,r:.45,ai:'ranged',cd:3,pc:0x80ff40},
  wolf:{build:()=>buildWolf(),hp:.8,dmg:.9,spd:7.6,r:.55,rng:1.4,cd:.9,ai:'pack'},
  skelWarrior:{build:()=>buildSkeleton({helm:1}),hp:1.2,dmg:1,spd:4.4,r:.45,rng:1.4,cd:1.1,ai:'melee'},
  skelArcher:{build:()=>buildSkeleton({bow:1}),hp:.7,dmg:.6,spd:3.8,r:.45,ai:'ranged',cd:3.2,pc:0xffd060,burst:3,band:[7,11]},
  scarab:{build:buildScarab,hp:.45,dmg:.6,spd:8.2,r:.45,rng:1.1,cd:.7,ai:'melee',wind:.25,quadAnim:1},
  iceGoblin:{build:()=>buildGoblin({skin:0x7ab0d0,cloth:0x8a9aaa,fur:1,eyes:0x80e0ff,blade:0x9fe8ff}),hp:1.1,dmg:1,spd:4.9,r:.45,rng:1.3,cd:1,ai:'melee'},
  iceGobArcher:{build:()=>buildGoblin({skin:0x7ab0d0,cloth:0x8a9aaa,fur:1,bow:1,hood:1,hoodC:0xdde6ee,eyes:0x80e0ff}),hp:.75,dmg:.8,spd:4.2,r:.45,ai:'ranged',cd:2.7,pc:0x9fe8ff,slowShot:1},
  frostWolf:{build:()=>buildWolf(0xe8eef5,0xa8b8c8),hp:.9,dmg:1,spd:7.8,r:.55,rng:1.4,cd:.9,ai:'pack'},
  yeti:{build:buildYeti,hp:3.6,dmg:1.8,spd:3.8,r:.85,rng:2,cd:1.5,ai:'heavy'},
  warchief:{build:buildWarchief,hp:24,dmg:2,spd:4.6,r:1,rng:2.4,cd:1.3,ai:'warchief',gold:100,mini:1,name:'Вождь гоблінів',cd0:{cry:7,charge:2}},
  shaman:{build:buildShaman,hp:18,dmg:1.5,spd:4.2,r:.8,ai:'shaman',gold:100,mini:1,name:'Піщаний шаман',cd0:{summon:5,pillar:2}},
  troll:{build:buildTroll,hp:28,dmg:2.2,spd:3.9,r:1.2,rng:2.8,cd:1.5,ai:'troll',gold:100,mini:1,name:'Крижаний троль',cd0:{leap:2,shards:4}},
  ent:{build:()=>buildTreant(false),hp:40,dmg:1.8,spd:1.3,r:1.4,rng:3.6,cd:2,ai:'ent',gold:100,mini:1,name:'Живе дерево',cd0:{roots:1.5}},
  worm:{build:buildWorm,hp:34,dmg:2,spd:6.5,r:1.4,ai:'worm',gold:100,mini:1,name:'Піщаний черв’як'},
  fatBear:{build:()=>buildFatBear(false),hp:75,dmg:1.1,spd:4.3,r:1.7,rng:2.8,cd:1.3,ai:'fatBear',gold:100,mini:1,name:'Жирний ведмідь',cd0:{dash:2}},
  treant:{build:()=>buildTreant(true),bossHp:8000,dmg:2.6,spd:2.5,r:2.3,rng:4,ai:'treant',boss:1,gold:200,name:'Древній Дуб',cd0:{spin:9,roots:2,claw:1}},
  scorpion:{build:buildScorpion,bossHp:12000,dmg:2.6,spd:7.4,r:2,rng:3.4,ai:'scorpion',boss:1,gold:200,name:'Гігантський скорпіон',dodge:.35,cd0:{burrow:7,tail:2}},
  bear3:{build:buildBear3,bossHp:17000,dmg:2.6,spd:5.2,r:2.4,rng:4,ai:'bear3',boss:1,gold:200,name:'Триголовий ведмідь',cd0:{rage:10,leap:2}},
  dragon:{build:buildDragon,bossHp:36000,dmg:2.4,spd:0,r:3.6,ai:'dragon',boss:1,gold:0,name:'Крижаний дракон',cd0:{pat:2.5}},
  chest:{build:buildChest,prop:1,r:.65,drop:'gold'},
  barrelR:{build:()=>buildBarrel(0xb02424,'hp'),prop:1,r:.55,drop:'hp'},
  barrelB:{build:()=>buildBarrel(0x2450b0,'mp'),prop:1,r:.55,drop:'mp'}
};
/* ordinary enemies and mini-bosses: lower on the first stages, where the hero has no items yet (2.5 made heroes weaker without items) */
const cHp=()=>[56,124,195,250][S.stage-1],cDmg=()=>[7,14,22,30][S.stage-1];
function spawnMob(type,x,z,o={}){
  const def=MOB[type];const mesh=def.build();if(!def.prop)finishCreature(mesh,type);
  x=clamp(x,-A.w/2+1,A.w/2-1);z=clamp(z,-A.d/2+1,A.d/2-1);
  mesh.position.set(x,groundY(x,z),z);mesh.userData.base=mesh.scale.x;scene.add(mesh);
  if(!def.boss&&!def.mini)noShadow(mesh);
  const hp=def.prop?1:def.boss?def.bossHp:cHp()*def.hp;
  const m={born:S.elapsed||0,type,def,mesh,x,z,hp,maxHp:hp,dmg:cDmg()*(def.dmg||0),spd:(def.spd||0)*(1+.03*(S.stage-1)),r:def.r,cd:rnd(.3,1),atk:0,slow:0,stun:0,pop:0,walk:Math.random()*6,
    st:'idle',t:0,cds:{},kb:null,y:0,haste:0,untarget:false,dmgSince:0,strafe:Math.random()<.5?1:-1};
  if(def.ai==='melee'&&A.npc&&Math.random()<.35)m.npcT=1;
  if(def.ai==='ranged'&&A.npc&&Math.random()<.3)m.npcT=1;
  if(def.boss||def.mini){m.introT=m.intro=def.introT||(def.boss?2.6:1.1);m.untarget=true}
  Object.assign(m.cds,def.cd0||{});m.slot=(S.slotN=(S.slotN||0)+1)*2.39996;mesh.rotation.order='YXZ';Object.assign(m,o);mobs.push(m);
  if(!def.prop)ringFx(x,z,def.mini||def.boss?2.8:1,0x9040ff,.5);
  return m;
}
function killMob(m,silent){
  if(m.dead)return;m.dead=true;if(!silent&&!m.def.prop&&!m.def.boss&&S.phase==='fight'){(S.killLog||(S.killLog=[])).push({t:S.elapsed,life:S.elapsed-(m.born||0)});if(S.killLog.length>40)S.killLog.shift()}if(m.mound)scene.remove(m.mound);
  if(m.def.prop||silent||m.y<-1)scene.remove(m.mesh);else addCorpse(m.mesh,!!(m.mesh.userData.quad||m.def.quadAnim||m.type==='worm'||m.type==='scorpion'));
  if(m.def.prop){SFX.chest();burst(m.x,m.z,10,m.type==='chest'?0x7a4a22:m.type==='barrelR'?0xb02424:0x2450b0,.5);dropLoot(m.x,m.z,m.def.drop==='gold'?3:2,m.def.drop);return}
  if(!silent){
    const g=typeof ecoGold==='function'?ecoGold(m):(m.def.gold||1);m._gold=g;
    if(g){S.gold+=g;if(g>=10)addText(m.x,2.5,m.z,'+'+g+' ●','#ffd166',1.6);SFX.coin()}
    if(P)gainXp(m.def.boss?80:m.def.mini?25:1);
    sparks(m.x,gY(m.x,m.z)+1,m.z,0xff5040,m.def.mini||m.def.boss?30:8,5);burst(m.x,m.z,m.def.mini||m.def.boss?24:4,m.def.boss?0x330000:m.type.includes('skel')?0xe8e2cf:0x5a2a2a);
    if(Math.random()<(m.def.mini?1:.012))dropLoot(m.x,m.z,m.def.mini?2:1);
    if(m.def.boss)bossDead(m);
    if(m.def.mini){banner(m.def.name+' переможений!','+'+g+' золота');S.miniBar=null}
  }
}
function dropLoot(x,z,n,force){
  const k=n||(1+Math.floor(Math.random()*2));
  for(let i=0;i<k;i++){const r=Math.random();const type=force||(r<.45?'hp':r<.8?'mp':'gold');
    const mesh=type==='gold'?grp(...[0,1,2].map(j=>at(metal(cyl(.12,.12,.04,12),0xffd23a),rnd(-.1,.1),.05+j*.05,rnd(-.1,.1)))):potionMesh(type==='hp'?0xff3040:0x3a80ff);
    const px=x+rnd(-1,1),pz=z+rnd(-1,1);mesh.position.set(px,groundY(px,pz),pz);scene.add(mesh);pickups.push({type,mesh,x:px,z:pz,t:0})}
}
function enemyCanHit(){return P&&!P.dead}
function hitsPlayer(x,z,r){return enemyCanHit()&&Math.hypot(P.x-x,P.z-z)<r+P.r*.6}
/* every telegraphed strike leaves time to step out: if the hero stands deep inside, the warning lasts as long as the run
   out takes at 90% of the hero's speed plus a short reaction (never more than 1.4 s longer than the boss intended) */
function dodgeWarn(need,delay){if(!P||P.dead||!(need>0))return delay;const sp=Math.max(3,(P.spd||6)*(P.spdMul||1))*.9;return Math.max(delay,Math.min(delay+1.4,need/sp+.22))}
function aoeCircle(x,z,r,delay,dmg,o={}){
  if(P&&!P.dead)delay=dodgeWarn(r+P.r*.6-Math.hypot(P.x-x,P.z-z),delay);
  teleFx(x,z,r,delay,o.col||0xff3020);
  timers.push({t:delay,fn:()=>{ringFx(x,z,r,o.col2||0xffa050,.35);shockwave(x,z,r*.9,o.col2||0xffc080,.35);if(o.debris!==0){burst(x,z,4,o.debris||0x6a5a4a,.3);dustPuff(x,z,6)}if(o.onHit)o.onHit(x,z);
    if(hitsPlayer(x,z,r))hurtPlayer(dmg,o);if(o.npc&&A.npc&&Math.hypot(A.npc.x-x,A.npc.z-z)<r)hurtNpc(dmg)}});
}
function inRect(px,pz,x,z,ux,uz,len,wid){const dx=px-x,dz=pz-z,al=dx*ux+dz*uz,pe=Math.abs(dx*uz-dz*ux);return al>-.5&&al<len&&pe<wid/2}
function aoeLine(x,z,ux,uz,len,wid,delay,dmg,o={}){
  if(P&&!P.dead){const dx=P.x-x,dz=P.z-z,al=dx*ux+dz*uz,pe=Math.abs(dx*uz-dz*ux);if(al>-.5&&al<len&&pe<wid/2+P.r)delay=dodgeWarn(Math.min(wid/2+P.r-pe,al+.5,len-al),delay)}
  lineTele(x,z,ux,uz,len,wid,delay,o.col||0xff3020);
  timers.push({t:delay,fn:()=>{for(let k=0;k<len;k+=1.5)burst(x+ux*k,z+uz*k,1,o.debris||0x6a5a4a,.2);shake(.15);
    if(enemyCanHit()&&inRect(P.x,P.z,x,z,ux,uz,len,wid+P.r))hurtPlayer(dmg,o)}});
}
function aoeCone(x,z,ux,uz,spread,r,delay,dmg,o={}){
  if(P&&!P.dead){const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz),ul=Math.hypot(ux,uz)||1;if(d<r+P.r){const a=Math.acos(clamp((dx*ux+dz*uz)/((d||1)*ul),-1,1)),lim=spread/2+.15;if(a<lim)delay=dodgeWarn(Math.min(r+P.r-d,d*Math.sin(Math.min(Math.PI/2,lim-a))+P.r),delay)}}
  const ang=Math.atan2(-uz,ux);coneTele(x,z,ang,spread,r,delay,o.col||0xff3020);
  timers.push({t:delay,fn:()=>{arcFx(x,gY(x,z),z,ang,r,spread,o.col2||0xffa050);
    if(!enemyCanHit())return;const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz);if(d<r+P.r&&Math.acos(clamp((dx*ux+dz*uz)/(d||1),-1,1))<spread/2+.15)hurtPlayer(dmg,o)}});
}
function eShoot(x,z,tx,tz,spd,dmg,o={}){
  const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz)||1;
  const mesh=o.mesh||grp(glow(sph(o.size||.2,10),o.col||0xff4030));
  shoot({mesh,x,z,h:o.h||1.3,vx:dx/d*spd,vz:dz/d*spd,dmg,from:'e',life:o.life||2.2,r:o.r||.35,eo:o,onEnd:o.onEnd,trail:o.trail||o.col||0xff4030});
}
function enemyZone(x,z,r,t,dps,o={}){
  ezones.push({x,z,r,t,dps,tick:0,o});
  const m=new THREE.Mesh(new THREE.CircleGeometry(r,32),bmat(o.col||0x60ff30,.35));m.rotation.x=-Math.PI/2;m.position.set(x,gY(x,z)+.1,z);m.renderOrder=3;
  addFx(m,t,(e,k)=>{m.material.opacity=(.3+Math.sin(e.t*8)*.08)*(1-k*k)});
}
function lead(x,z,spd,f=.75){const d=Math.hypot(P.x-x,P.z-z),t=d/spd*f;return {x:P.x+(P.vx||0)*t,z:P.z+(P.vz||0)*t}}
function moveMob(m,ux,uz,sp,dt){m.x+=ux*sp*dt;m.z+=uz*sp*dt;m.moving=1}
function cd(m,k,dt){return (m.cds[k]=(m.cds[k]||0)-dt)<=0}
function setCd(m,k,v){m.cds[k]=v}

/* ---------- AI ---------- */
const AI={
  melee(m,dt,c){
    const sp=c.sp;
    if(m.atk>0){m.atk-=dt;if(m.atk<=0){if(c.d<m.def.rng+m.r+.6+(c.ally?c.ally.r:0)){if(c.npc)hurtNpc(m.dmg);else if(c.ally)hurtAlly(c.ally,m.dmg,m);else hurtPlayer(m.dmg,{src:m})}}return}
    if(c.d>m.def.rng+m.r*.3){
      // slight flanking
      const fx=-c.uz*m.strafe*.35,fz=c.ux*m.strafe*.35;const l=Math.hypot(c.ux+fx,c.uz+fz)||1;moveMob(m,(c.ux+fx)/l,(c.uz+fz)/l,sp,dt)}
    else if(m.cd<=0){m.atk=.42;m.cd=m.def.cd}
  },
  ranged(m,dt,c){
    const sp=c.sp;
    if(m.atk>0){m.atk-=dt;if(m.atk<=0&&m.pend){m.pend=0;const tg=(c.npc||c.ally)?{x:c.tx,z:c.tz}:lead(m.x,m.z,10,.35);eShoot(m.x,m.z,tg.x,tg.z,10,m.dmg,{col:m.def.pc,size:.16})}return}
    if(c.d>9)moveMob(m,c.ux,c.uz,sp,dt);
    else if(c.d<3.2)moveMob(m,-c.ux,-c.uz,sp*.45,dt);
    else if(c.d>6.5)moveMob(m,c.ux,c.uz,sp*.5,dt);
    if(m.cd<=0&&c.d<12){m.cd=m.def.cd*rnd(.85,1.25);m.atk=.55;m.pend=1}
  },
  warchief(m,dt,c){
    if(m.st==='wind'){m.t-=dt;if(m.t<=0){m.st='charge';m.t=.55;m.hitP=false}return}
    if(m.st==='charge'){moveMob(m,m.cx,m.cz,21,dt);m.t-=dt;if(Math.random()<.5)dustPuff(m.x,m.z,1);if(!m.hitP&&hitsPlayer(m.x,m.z,m.r+.4)){hurtPlayer(m.dmg*1.4,{kbx:m.cx,kbz:m.cz,kb:5});m.hitP=true}
      if(m.t<=0){m.st='idle';const pr=predict(m.x,m.z,20,.5),ex=pr.x-m.x,ez=pr.z-m.z,el=Math.hypot(ex,ez)||1;m.atk=m.atkMax=.45;m.face=Math.atan2(ex,ez);aoeCone(m.x,m.z,ex/el,ez/el,2.1,3.8,.45,m.dmg*1.2)}return}
    if(m.atk>0){m.atk-=dt;return}
    if(cd(m,'cry',dt)){setCd(m,'cry',11);SFX.roar();addText(m.x,4,m.z,'БОЙОВИЙ КЛИЧ!','#ff6040',1.3);ringFx(m.x,m.z,9,0xff4020,.6);
      m.castT=.9;mobs.forEach(o=>{if(!o.def.boss&&!o.def.prop&&Math.hypot(o.x-m.x,o.z-m.z)<12)o.haste=5});shockwave(m.x,m.z,9,0xff4020,.6);emit(m.x,gY(m.x,m.z)+2,m.z,{n:40,col:0xff3020,col2:0xffa040,spd:6,up:2,life:.6,size:.5});for(let i=0;i<3;i++)spawnMob(A.B.mobs.basic,m.x+rnd(-3,3),m.z+rnd(-3,3));return}
    if(c.d>4.5&&c.d<15&&cd(m,'charge',dt)){setCd(m,'charge',5);m.st='wind';m.t=.75;m.cx=c.ux;m.cz=c.uz;lineTele(m.x,m.z,m.cx,m.cz,12,2.2,.75);SFX.roar();return}
    if(c.d<3.4&&cd(m,'cleave',dt)){setCd(m,'cleave',2);m.atk=m.atkMax=.5;m.face=Math.atan2(c.ux,c.uz);aoeCone(m.x,m.z,c.ux,c.uz,2.1,3.6,.5,m.dmg*1.2);return}
    moveMob(m,c.ux,c.uz,c.sp,dt);
  },
  shaman(m,dt,c){
    if(m.atk>0){m.atk-=dt;return}
    if(c.d<4.5&&cd(m,'blink',dt)){setCd(m,'blink',4);m.castT=.3;ringFx(m.x,m.z,1.5,0x40ff80,.4);emit(m.x,gY(m.x,m.z)+1,m.z,{n:24,col:0x40ff80,col2:0x103010,spd:3,up:1,life:.5,size:.6,grow:1});const a=Math.atan2(-c.uz,-c.ux)+rnd(-1,1);m.x=clamp(P.x+Math.cos(a)*10,-A.w/2+2,A.w/2-2);m.z=clamp(P.z+Math.sin(a)*10,-A.d/2+2,A.d/2-2);ringFx(m.x,m.z,1.5,0x40ff80,.4);return}
    if(cd(m,'volley',dt)){setCd(m,'volley',2.6);m.atk=.4;m.castT=.5;const t=lead(m.x,m.z,11),b=Math.atan2(t.x-m.x,t.z-m.z);for(let k=-2;k<=2;k++){const a=b+k*.2;eShoot(m.x,m.z,m.x+Math.sin(a)*10,m.z+Math.cos(a)*10,11,m.dmg*.8,{col:0x40ff80,size:.22,trail:0x40ff80})}return}
    if(cd(m,'pillar',dt)){setCd(m,'pillar',4.5);for(let i=0;i<3;i++){const t=(.5+i*.45);aoeCircle(clamp(P.x+(P.vx||0)*t,-A.w/2+1,A.w/2-1),clamp(P.z+(P.vz||0)*t,-A.d/2+1,A.d/2-1),2,.9+i*.25,m.dmg*1.2,{debris:0xc8a46a,col:0xd8a050,onHit:(x,z)=>sandPillar(x,z,2)})}m.castT=.8;return}
    if(cd(m,'summon',dt)){setCd(m,'summon',10);m.castT=.8;emit(m.x,gY(m.x,m.z)+.5,m.z,{n:30,col:0x40ff80,col2:0xd8b070,spd:3,up:2,life:.7,size:.5});for(let i=0;i<4;i++)spawnMob('scarab',m.x+rnd(-2,2),m.z+rnd(-2,2));return}
    if(c.d>11)moveMob(m,c.ux,c.uz,c.sp,dt);else if(c.d<7)moveMob(m,-c.ux,-c.uz,c.sp,dt);else moveMob(m,-c.uz*m.strafe,c.ux*m.strafe,c.sp*.5,dt);
  },
  troll(m,dt,c){
    if(m.st==='leap'){m.t+=dt;const k=Math.min(1,m.t/1);m.x=lerp(m.sx,m.lx,k);m.z=lerp(m.sz,m.lz,k);m.y=Math.sin(k*Math.PI)*4;if(k>=1){m.st='idle';m.y=0;shake(.3);SFX.big();shockwave(m.x,m.z,3.2,0x9fe8ff);for(let i=0;i<8;i++){const a=i/8*TAU;eShoot(m.x,m.z,m.x+Math.cos(a)*10,m.z+Math.sin(a)*10,9,m.dmg*.6,{mesh:iceShardMesh(),col:0x9fe8ff,size:.22,slow:1.5,trail:0xbff4ff})}}return}
    if(m.atk>0){m.atk-=dt;return}
    if(c.d>3.5&&c.d<14&&cd(m,'leap',dt)){setCd(m,'leap',5.5);m.st='leap';m.t=0;m.sx=m.x;m.sz=m.z;const t=lead(m.x,m.z,14);m.lx=t.x;m.lz=t.z;aoeCircle(t.x,t.z,3.2,1,m.dmg*1.5,{slow:2,col2:0x9fe8ff,debris:0xdde8f2});return}
    if(cd(m,'shards',dt)){setCd(m,'shards',6.5);m.atk=.5;m.castT=.5;SFX.ice();iceBurst(m.x,m.z,2,16);for(let i=0;i<12;i++){const a=i/12*TAU;eShoot(m.x,m.z,m.x+Math.cos(a)*10,m.z+Math.sin(a)*10,10,m.dmg*.7,{mesh:iceShardMesh(),col:0x9fe8ff,size:.22,slow:1.5,trail:0xbff4ff})}return}
    if(c.d<3.6&&cd(m,'club',dt)){setCd(m,'club',1.8);m.atk=m.atkMax=.55;m.face=Math.atan2(c.ux,c.uz);aoeCone(m.x,m.z,c.ux,c.uz,1.8,3.8,.55,m.dmg*1.2,{slow:1.2});return}
    moveMob(m,c.ux,c.uz,c.sp,dt);
  },
  ent(m,dt,c){
    if(m.atk>0){m.atk-=dt;return}
    if(cd(m,'roots',dt)){setCd(m,'roots',3.6);m.atk=.6;SFX.dig();const t=lead(m.x,m.z,25);aoeCircle(t.x,t.z,1.9,1,m.dmg*1.2,{root:.9,col:0x8a5a20,col2:0x6a4a20,debris:0x5a3a22,onHit:(x,z)=>rootSpikes(x,z,1.9)});m.castT=.7;
      for(let i=0;i<3;i++)aoeCircle(P.x+rnd(-5,5),P.z+rnd(-5,5),1.9,1.1,m.dmg,{root:.9,col:0x8a5a20,debris:0x5a3a22,onHit:(x,z)=>rootSpikes(x,z,1.9)});return}
    if(c.d<4.8&&cd(m,'sweep',dt)){setCd(m,'sweep',3);m.atk=.8;aoeCircle(m.x,m.z,4.8,.8,m.dmg*1.4,{kb:5,kbFrom:m,debris:0x5a3a22});return}
    if(c.d>3.5)moveMob(m,c.ux,c.uz,c.sp,dt);
  },
  worm(m,dt,c){
    const mesh=m.mesh;
    if(m.st==='idle'||m.st==='under'){if(m.st==='idle'){m.st='under';m.t=rnd(2.2,3.2);m.untarget=true;m.mound=moundMesh();scene.add(m.mound);SFX.dig()}
      m.y=-6;moveMob(m,c.ux,c.uz,c.sp,dt);mndEns(m).position.set(m.x,groundY(m.x,m.z),m.z);m.mound.rotation.y+=dt*3;if(Math.random()<.3)burst(m.x,m.z,1,0xc8a46a,.2);
      m.t-=dt;if(m.t<=0||c.d<1.5){m.st='rise';m.t=.8;aoeCircle(m.x,m.z,2.8,.8,m.dmg*1.5,{kb:4,kbFrom:m,debris:0xc8a46a})}return}
    if(m.st==='rise'){m.t-=dt;if(m.t<=0){m.st='up';m.t=4.2;m.untarget=false;scene.remove(m.mound);m.y=-6;SFX.roar();shake(.3)}return}
    if(m.st==='up'){m.t-=dt;m.y=Math.min(0,m.y+dt*22);mesh.rotation.y=Math.atan2(P.x-m.x,P.z-m.z);
      if(m.y>=0&&cd(m,'spit',dt)){setCd(m,'spit',1.1);SFX.poison();const t=lead(m.x,m.z,12);
        eShoot(m.x,m.z,t.x,t.z,12,m.dmg*.8,{col:0x80ff30,size:.35,h:3.5,poison:{dps:cDmg()*.45,t:4},onEnd:(x,z)=>enemyZone(x,z,2,4,cDmg()*.6,{poison:1})})}
      if(m.t<=0){m.st='down';m.t=.6;SFX.dig()}return}
    if(m.st==='down'){m.t-=dt;m.y-=dt*14;if(m.t<=0){m.st='idle'}return}
  },
  fatBear(m,dt,c){
    if(m.st==='wind'){m.t-=dt;if(m.t<=0){m.st='charge';m.t=.6;m.hitP=false;SFX.roar()}return}
    if(m.st==='charge'){moveMob(m,m.cx,m.cz,19,dt);m.t-=dt;if(!m.hitP&&hitsPlayer(m.x,m.z,m.r+.4)){hurtPlayer(m.dmg*1.5,{kbx:m.cx,kbz:m.cz,kb:6});m.hitP=true}if(m.t<=0)m.st='idle';return}
    if(m.atk>0){m.atk-=dt;return}
    if(c.d>4&&c.d<15&&cd(m,'dash',dt)){setCd(m,'dash',4.2);m.st='wind';m.t=.65;m.cx=c.ux;m.cz=c.uz;lineTele(m.x,m.z,m.cx,m.cz,12,3,.65);return}
    if(c.d<3.6&&cd(m,'swipe',dt)){setCd(m,'swipe',1.6);m.atk=.45;aoeCone(m.x,m.z,c.ux,c.uz,2,3.8,.45,m.dmg);return}
    moveMob(m,c.ux,c.uz,c.sp,dt);
  },
  /* ---------- STAGE BOSSES ---------- */
  treant(m,dt,c){
    const p2=m.hp<m.maxHp*.5;
    if(m.st==='spin'){m.t+=dt;const sp=Math.min(9.5,2+1.9*m.t);moveMob(m,c.ux,c.uz,sp,dt);m.mesh.rotation.y+=dt*(8+m.t*3);m.spinRot=1;
      if(cd(m,'spinHit',dt)){setCd(m,'spinHit',.35);ringFx(m.x,m.z,4.2,0x8aff40,.3);if(hitsPlayer(m.x,m.z,4.2))hurtPlayer(m.dmg*.6,{kb:3,kbFrom:m})}
      if(m.t>(p2?6:5)){m.st='idle';m.spinRot=0;setCd(m,'spin',p2?9:12)}return}
    if(m.st==='claw'){m.t-=dt;if(m.t<=0){m.st='idle'}return}
    if(cd(m,'spin',dt)&&m.st==='idle'&&(m.cds.spin=99)){m.st='spin';m.t=0;banner('Крутілка!','Тікай від Древнього Дуба');SFX.roar();return}
    if(cd(m,'roots',dt)){setCd(m,'roots',p2?3.4:4.8);SFX.dig();const n=p2?8:5;const t=lead(m.x,m.z,25);
      aoeCircle(t.x,t.z,2.2,1,m.dmg*1.2,{root:1,col:0x8a5a20,debris:0x5a3a22,onHit:(x,z)=>rootSpikes(x,z,2.2)});m.castT=.8;
      for(let i=1;i<n;i++)aoeCircle(P.x+rnd(-6,6),P.z+rnd(-6,6),2.2,1+i*.05,m.dmg*1.2,{root:1,col:0x8a5a20,debris:0x5a3a22,onHit:(x,z)=>rootSpikes(x,z,2.2)});return}
    if(c.d<7&&cd(m,'claw',dt)){setCd(m,'claw',p2?2:2.8);m.st='claw';m.t=.8;const side=(m.clawSide=-(m.clawSide||1));
      const ox=m.x-c.uz*side*1.2,oz=m.z+c.ux*side*1.2;aoeLine(ox,oz,c.ux,c.uz,8,2.8,.75,m.dmg*1.8,{debris:0x5a3a22});SFX.swing();return}
    moveMob(m,c.ux,c.uz,c.sp*(p2?1.25:1),dt);
  },
  scorpion(m,dt,c){
    const p2=m.hp<m.maxHp*.5;
    if(m.st==='burrow'){m.t-=dt;moveMob(m,c.ux,c.uz,9,dt);mndEns(m).position.set(m.x,groundY(m.x,m.z),m.z);m.mound.rotation.y+=dt*4;if(Math.random()<.4)burst(m.x,m.z,1,0xc8a46a,.2);
      if(m.t<=0||c.d<1.2){m.st='emerge';m.t=.8;aoeCircle(m.x,m.z,3.4,.8,m.dmg*1.8,{kb:5,kbFrom:m,debris:0xc8a46a})}return}
    if(m.st==='emerge'){m.t-=dt;if(m.t<=0){m.st='idle';m.untarget=false;m.y=0;scene.remove(m.mound);SFX.roar();shake(.3);if(p2)for(let i=0;i<4;i++)spawnMob('scarab',m.x+rnd(-3,3),m.z+rnd(-3,3))}return}
    if(m.atk>0){m.atk-=dt;return}
    if(cd(m,'burrow',dt)){setCd(m,'burrow',p2?9:12);m.st='burrow';m.t=2.3;m.untarget=true;m.y=-5;m.mound=moundMesh();scene.add(m.mound);SFX.dig();addText(m.x,2,m.z,'Підкоп!','#ffd080',1.3);return}
    if(cd(m,'tail',dt)){setCd(m,'tail',p2?3:4.2);m.atk=.5;const t=lead(m.x,m.z,20);
      aoeCircle(t.x,t.z,3,.85,m.dmg*1.3,{slow:2.5,poison:{dps:cDmg()*.5,t:4},col:0x80ff30,col2:0x80ff30,debris:0xc8a46a,onHit:(x,z)=>emit(x,gY(x,z)+.3,z,{n:40,col:0x80ff30,col2:0x30a010,spd:5,up:4,vy:2,life:.7,size:.45,grav:12})});return}
    if(c.d<4&&cd(m,'claw',dt)){setCd(m,'claw',1.6);m.atk=.6;aoeCone(m.x,m.z,c.ux,c.uz,1.6,4,.4,m.dmg);timers.push({t:.25,fn:()=>aoeCone(m.x,m.z,c.ux,c.uz,1.6,4,.35,m.dmg)});return}
    // strafe around player at ~7
    const want=c.d>8?1:c.d<6?-1:0;if(Math.random()<dt*.35)m.strafe*=-1;
    const vx=-c.uz*m.strafe+c.ux*want*.8,vz=c.ux*m.strafe+c.uz*want*.8,l=Math.hypot(vx,vz)||1;moveMob(m,vx/l,vz/l,c.sp*(p2?1.15:1),dt);
  },
  bear3(m,dt,c){
    const p2=m.hp<m.maxHp*.5;m.rage=(m.rage||0)-dt;const rs=m.rage>0?1.7:1;
    if(m.st==='leap'){m.t+=dt;const k=Math.min(1,m.t/1);m.x=lerp(m.sx,m.lx,k);m.z=lerp(m.sz,m.lz,k);m.y=Math.sin(k*Math.PI)*5;if(k>=1){m.st='idle';m.y=0;shake(.45);SFX.big()}return}
    if(m.atk>0){m.atk-=dt;return}
    if(cd(m,'rage',dt)){setCd(m,'rage',p2?11:15);m.rage=p2?7:5;SFX.roar();banner('Лють!','Ведмідь прискорився');ringFx(m.x,m.z,6,0xff3030,.6);return}
    if(c.d>4&&cd(m,'leap',dt)){setCd(m,'leap',p2?4:6);m.st='leap';m.t=0;m.sx=m.x;m.sz=m.z;const t=lead(m.x,m.z,16);m.lx=t.x;m.lz=t.z;
      aoeCircle(t.x,t.z,3.6,1,m.dmg*1.8,{slow:2,col2:0x9fe8ff,debris:0xdde8f2});return}
    if(c.d<5&&cd(m,'bite',dt)){setCd(m,'bite',p2?1.6:2.2);m.atk=.95;for(let i=0;i<3;i++)timers.push({t:i*.16,fn:()=>aoeCone(m.x,m.z,c.ux,c.uz,1.3,5.2,.5,m.dmg*.8,{col2:0xff4040})});SFX.roar();return}
    moveMob(m,c.ux,c.uz,c.sp*rs,dt);
  },
  dragon(m,dt,c){
    const p2=m.hp<m.maxHp*.5;const mesh=m.mesh,u=mesh.userData,now=performance.now();
    const flying=m.st==='fly'||m.st.startsWith('sky');
    const flap=Math.sin(now/(flying?92:560));
    u.wings.forEach((w,i)=>{w.rotation.z=(i?-1:1)*(flap*(flying?1.02:.105));w.rotation.x=(i?-1:1)*Math.sin(now/430)*.045});
    if(u.wingFingers)u.wingFingers.forEach((set,wi)=>set.forEach((f,j)=>{f.rotation.z=(wi?-1:1)*flap*(.025+j*.012)}));
    if(u.legs)u.legs.forEach((leg,i)=>{leg.rotation.x=flying?Math.sin(now/180+i)*.18:Math.sin(now/900+i)*.025});
    if(u.tailSegs)u.tailSegs.forEach((seg,i)=>{seg.rotation.y=Math.sin(now/360-i*.42)*(.035+i*.006);seg.rotation.x=Math.cos(now/520-i*.3)*.025});
    u.jaw.rotation.x=m.jawT>0?.72:Math.sin(now/700)*.04+.03;m.jawT=(m.jawT||0)-dt;
    const an=m.anim;let nx=Math.sin(now/900)*.06,ny=0;
    if(an){an.t+=dt;const k=an.t;
      if(an.type==='breath'){if(k<1.05){nx=-.45*Math.min(1,k/.6);m.jawT=.1}else{nx=.35;m.jawT=.1;dragonFlame(m,an.ux,an.uz,1)}if(k>1.9)m.anim=null}
      else if(an.type==='roarUp'){nx=-.7*Math.min(1,k/.3);m.jawT=.1;if(k<.9)dragonFlame(m,0,0,0);if(k>1.1)m.anim=null}
      else if(an.type==='wings'){u.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(k<.5?1.1*k/.5:1.1*(1-(k-.5)/.4)));if(k>.9)m.anim=null}}
    else if(Math.random()<dt*.6)m.snort=.4;
    if(m.snort>0&&!flying){m.snort-=dt;dragonFlame(m,0,0,2)}
    {const want=Math.atan2(P.x-m.x,P.z-m.z)-mesh.rotation.y;ny=Math.atan2(Math.sin(want),Math.cos(want))*.4}
    u.neck.rotation.x=nx;u.neck.rotation.y=ny;u.head.rotation.x=-nx*.4;u.tail.rotation.y=Math.sin(now/800)*.25;u.core.scale.setScalar(1+Math.sin(now/200)*.08);
    if(!flying&&Math.random()<.5)emit(m.x+rnd(-3,3),gY(m.x,m.z)+rnd(1,6),m.z+rnd(-3,3),{col:0xbff4ff,spd:.4,vy:.4,up:.5,life:1,size:.4,drag:.97,wind:.6});
    if(p2&&!m.p2){m.p2=true;banner('Друга стадія!','Дракон лютує');SFX.roar();m.jawT=1.2;shake(.6);m.dmgSince=0;setCd(m,'pat',1.5);setCd(m,'skyRe',30)}
    // sky phase: flies out of sight and bombards with ice balls
    const wantSky=(!m.sky1&&m.hp<m.maxHp*.75)||(!m.sky2&&m.hp<m.maxHp*.4)||(m.p2&&m.sky2&&cd(m,'skyRe',dt));
    if(m.st==='idle'&&wantSky){if(!m.sky1)m.sky1=1;else if(!m.sky2)m.sky2=1;setCd(m,'skyRe',40);
      m.st='skyUp';m.t=0;m.untarget=true;m.jawT=1;SFX.roar();shake(.5);banner('Дракон злетів у небо!','Ухиляйся від крижаних куль: рух і скіли-ривки');return}
    if(m.st==='skyUp'){m.t+=dt;m.y=m.t*m.t*22;if(m.t>1.2){m.st='sky';m.t=p2?10:8.5;m.dropT=.6;mesh.visible=false}return}
    if(m.st==='sky'){m.t-=dt;m.dropT-=dt;
      if(m.dropT<=0){m.dropT=p2?.45:.58;m.drops=(m.drops||0)+1;
        const pts=[Math.random()<.7?{x:clamp(P.x+(P.vx||0)*.95+rnd(-.8,.8),-A.w/2+2,A.w/2-2),z:clamp(P.z+(P.vz||0)*.95+rnd(-.8,.8),-A.d/2+2,A.d/2-2)}:{x:clamp(P.x+rnd(-7,7),-A.w/2+2,A.w/2-2),z:clamp(P.z+rnd(-6,6),-A.d/2+2,A.d/2-2)}];
        if(m.drops%4===0)for(let q=0;q<2;q++)pts.push({x:clamp(P.x+rnd(-5,5),-A.w/2+2,A.w/2-2),z:clamp(P.z+rnd(-5,5),-A.d/2+2,A.d/2-2)});
        pts.forEach(p=>iceBall(p.x,p.z,1.25))}
      if(m.t<=0){const opts=DRAGON_PTS.map((p,i)=>i);m.pi=pick(opts);const [lx,lz]=DRAGON_PTS[m.pi];m.x=lx;m.z=lz;m.st='skyDown';m.t=0;mesh.visible=true;
        aoeCircle(lx,lz,6.5,1.5,300,{kb:6,kbFrom:{x:lx,z:lz},col:0x3080ff,col2:0x9fe8ff,debris:0xc8e0f0});SFX.roar()}
      return}
    if(m.st==='skyDown'){m.t+=dt;const k=Math.min(1,m.t/1.5);m.y=(1-k)*(1-k)*32;if(k>=1){m.st='idle';m.y=0;m.untarget=false;shake(.6);SFX.big();iceBurst(m.x,m.z,5,40);setCd(m,'pat',1.6)}return}
    if(m.st==='fly'){m.t+=dt;const k=Math.min(1,m.t/1.5);m.x=lerp(m.sx,m.lx,k);m.z=lerp(m.sz,m.lz,k);m.y=Math.sin(k*Math.PI)*7;
      if(k>=1){m.st='idle';m.y=0;m.untarget=false;shake(.5);SFX.big();iceBurst(m.x,m.z,4,30)}return}
    mesh.rotation.y=Math.atan2(P.x-m.x,P.z-m.z);m.noRot=1;
    if(m.dmgSince>m.maxHp*.08){m.dmgSince=0;const opts=DRAGON_PTS.map((p,i)=>i).filter(i=>i!==m.pi);m.pi=pick(opts);const [lx,lz]=DRAGON_PTS[m.pi];
      m.st='fly';m.t=0;m.sx=m.x;m.sz=m.z;m.lx=lx;m.lz=lz;m.untarget=true;SFX.roar();m.jawT=.8;aoeCircle(lx,lz,6,1.5,300,{kb:6,kbFrom:{x:lx,z:lz},col2:0x9fe8ff,debris:0xc8e0f0});return}
    if(!cd(m,'pat',dt))return;
    setCd(m,'pat',p2?3:4);
    const pats=p2?['rain','blades','breath','combo']:['rain','blades','breath'];let pat=pick(pats);if(pat===m.lastPat)pat=pick(pats);m.lastPat=pat;
    if(pat==='rain'||pat==='combo'){dragonRain(m,p2?16:11);m.anim={type:'roarUp',t:0}}
    if(pat==='blades'||pat==='combo'){dragonBlades(m,p2);if(!m.anim)m.anim={type:'wings',t:0}}
    if(pat==='breath'){const pr=predict(m.x,m.z,30,.5),ex=pr.x-m.x,ez=pr.z-m.z,el=Math.hypot(ex,ez)||1;m.jawT=1.6;m.anim={type:'breath',t:0,ux:ex/el,uz:ez/el};
      aoeCone(m.x,m.z,ex/el,ez/el,.8,24,1.05,300,{slow:2.5,col:0x60c8ff,col2:0xbfefff});SFX.ice();
      timers.push({t:1.05,fn:()=>shake(.35)})}
    if(p2&&Math.random()<.35)for(let i=0;i<2;i++)spawnMob('frostWolf',m.x+rnd(-5,5),m.z+rnd(-5,5));
  }
};
function dragonRain(m,n){
  SFX.boss();m.jawT=.8;
  for(let i=0;i<n;i++){const onP=i<3;const p=onP?predict(m.x,m.z,1,.9,1.5):{x:rnd(-A.w/2+2,A.w/2-2),z:rnd(-A.d/2+2,A.d/2-2)};const x=p.x,z=p.z,delay=1.15+rnd(0,.7);
    aoeCircle(x,z,2.4,delay,220,{col:0x55bfff,col2:0xc8f4ff,debris:0xbfefff,slow:2.2,onHit:(x,z)=>{iceBurst(x,z,2.2,28);flash(x,z,0x9feaff,2)}});
    const orb=grp(glow(sph(.55,10),0x5bcaff),new THREE.Mesh(sph(.9,10),hmat(0x70cfff,.3,true)));timers.push({t:delay-.45,fn:()=>addFx(orb,.45,(e,k)=>{orb.position.set(x+3*(1-k),gY(x,z)+.3+14*(1-k),z-3*(1-k));if(Math.random()<.6)emit(orb.position.x,orb.position.y,orb.position.z,{col:0x9feaff,spd:.5,life:.4,size:.7})})})}
}
function iceSword(){return grp(at(glow(box(.32,.14,2.8),BP.ice),0,0,.2),at(glow(cone(.2,.8,4),BP.hit),0,0,1.95,Math.PI/2),at(part(box(1.1,.16,.2),BP.sword),0,0,-1.2),at(new THREE.Mesh(box(.9,.4,3.4),bmat(BP.main,.25,true)),0,0,.3))}
function dragonBlades(m,p2){
  SFX.ice();m.jawT=.6;
  const first=pick(['down','left','up','right']);const dirs=p2?[first,{down:'left',up:'right',left:'down',right:'up'}[first]]:[first];
  dirs.forEach((dir,di)=>{
    const vert=dir==='down'||dir==='up',sgn=(dir==='down'||dir==='right')?1:-1;
    const span=vert?A.w:A.d,len=vert?A.d:A.w,step=4.4,off=rnd(0,step);
    const delay=1.15+di*1.6;
    for(let s=-span/2+off;s<span/2;s+=step){
      const sx=vert?s:-sgn*(len/2+1),sz=vert?-sgn*(len/2+1):s,ux=vert?0:sgn,uz=vert?sgn:0;
      lineTele(sx,sz,ux,uz,len+2,1.9,delay,BP.main);
      timers.push({t:delay,fn:()=>{shoot({mesh:iceSword(),x:sx,z:sz,h:1.1,vx:ux*10,vz:uz*10,dmg:360,from:'e',life:(len+2)/10,r:.95,trail:BP.ice,eo:{poison:{dps:20,t:3},slow:1.2,col:'ice'}})}})}
  });
}
function iceBall(x,z,r){
  const delay=1.2;teleFx(x,z,r*2.6,delay,BP.deep);
  const sh=new THREE.Mesh(new THREE.CircleGeometry(r*2.6,32),bmat(0x001030,.35));sh.rotation.x=-Math.PI/2;sh.position.set(x,gY(x,z)+.13,z);sh.renderOrder=4;addFx(sh,delay,(e,k)=>{sh.scale.setScalar(.2+k*.8)});
  const b=BP.orb?BP.orb():iceBallMesh();timers.push({t:delay-.5,fn:()=>addFx(b,.5,(e,k)=>{b.position.set(x,gY(x,z)+.5+22*(1-k)*(1-k),z);b.rotation.x+=.2;if(Math.random()<.7)emit(x,b.position.y+1,z,{col:BP.ice,spd:.6,life:.4,size:.8})})});
  timers.push({t:delay,fn:()=>{BP.burst(x,z,r*1.8,30);shockwave(x,z,r*2.6,BP.ice,.4);flash(x,z,BP.light,3);shake(.25);SFX.ice();SFX.big();
    if(hitsPlayer(x,z,r*2.6))hurtPlayer(420,{slow:2,poison:{dps:15,t:2}});enemyZone(x,z,r*1.6,3,40,{slow:1,col:BP.hit})}});
}
/* ---------- prediction ---------- */
function predict(x,z,spd,f=.85,err=0){const d=Math.hypot(P.x-x,P.z-z),t=Math.min(1.4,d/Math.max(1,spd))*f;
  return {x:clamp(P.x+(P.vx||0)*t+rnd(-err,err),-A.w/2+1,A.w/2-1),z:clamp(P.z+(P.vz||0)*t+rnd(-err,err),-A.d/2+1,A.d/2-1)}}
function hitTarget(m,c,dmg){if(c.npc)hurtNpc(dmg);else if(c.ally)hurtAlly(c.ally,dmg,m);else hurtPlayer(dmg,{src:m})}
function tgtPos(c){return c.ally?{x:c.ally.x,z:c.ally.z,r:c.ally.r}:c.npc?{x:c.tx,z:c.tz,r:.6}:{x:P.x,z:P.z,r:P.r}}
/* basic melee: surround by slot, intercept, windup with locked facing, lunge strike */
AI.melee=function(m,dt,c){
  if(m.atk>0){m.atk-=dt;
    if(m.atk<=0){m.strike=.22;const lx=Math.sin(m.face),lz=Math.cos(m.face);m.x+=lx*.45;m.z+=lz*.45;
      const t=tgtPos(c),dx=t.x-m.x,dz=t.z-m.z,d=Math.hypot(dx,dz)||1,ang=Math.acos(clamp((dx*lx+dz*lz)/d,-1,1));
      if(d<m.def.rng+m.r+.5+t.r*.6&&ang<1.15)hitTarget(m,c,m.dmg);
      m.recover=m.def.hitRun&&Math.random()<.55?.65:.2}
    return}
  if(m.recover>0){m.recover-=dt;if(m.def.hitRun)moveMob(m,-c.ux,-c.uz,c.sp*.55,dt);return}
  const R=m.def.rng+m.r*.3+.4;let gx,gz;
  if(c.npc||c.ally){gx=c.tx;gz=c.tz}else{const pr=predict(m.x,m.z,c.sp,.75),a=m.slot+S.t*.12,far=clamp((c.d-R)/7,0,1),rr=R*(1+far*1.2);gx=pr.x+Math.cos(a)*rr;gz=pr.z+Math.sin(a)*rr}
  const dx=gx-m.x,dz=gz-m.z,dd=Math.hypot(dx,dz);
  if(dd>.3&&c.d>R-.1)moveMob(m,dx/dd,dz/dd,c.sp,dt);
  if(c.d<R+.7&&m.cd<=0){m.atk=m.atkMax=m.def.wind||.45;m.face=Math.atan2(c.ux,c.uz);m.cd=m.def.cd*rnd(.85,1.35)}
};
/* wolves: orbit the target as a pack, then telegraphed lunges from different angles */
AI.pack=function(m,dt,c){
  if(m.st==='lunge'){m.t-=dt;moveMob(m,m.cx,m.cz,15,dt);const t=tgtPos(c);if(!m.hitP&&Math.hypot(t.x-m.x,t.z-m.z)<m.r+t.r+.35){hitTarget(m,c,m.dmg*1.3);m.hitP=1}
    if(m.t<=0){m.st='idle';m.recover=.6}return}
  if(m.st==='wind'){m.t-=dt;m.atk=m.t;if(m.t<=0){m.st='lunge';m.t=.3;m.hitP=0;m.strike=.25;m.atk=0}return}
  if(m.recover>0){m.recover-=dt;moveMob(m,-c.ux,-c.uz,c.sp*.6,dt);return}
  if(Math.random()<dt*.25)m.strafe*=-1;
  m.slot+=dt*.7*m.strafe;const R=4.6,gx=c.tx+Math.cos(m.slot)*R,gz=c.tz+Math.sin(m.slot)*R,dx=gx-m.x,dz=gz-m.z,dd=Math.hypot(dx,dz);
  if(dd>.3)moveMob(m,dx/dd,dz/dd,c.sp*(dd>3?1:.65),dt);
  if(m.cd<=0&&c.d<7.5){const pr=(c.npc||c.ally)?{x:c.tx,z:c.tz}:predict(m.x,m.z,15,.95);const ex=pr.x-m.x,ez=pr.z-m.z,el=Math.hypot(ex,ez)||1;
    m.cx=ex/el;m.cz=ez/el;m.face=Math.atan2(m.cx,m.cz);m.st='wind';m.t=m.atkMax=.42;m.cd=rnd(2.6,4.2);lineTele(m.x,m.z,m.cx,m.cz,Math.min(6,el+1),1.1,.42,0xff7040)}
};
/* brutes: telegraphed cone slam aimed at predicted spot, 45% chance of a follow-up slam */
AI.heavy=function(m,dt,c){
  if(m.st==='slam'){m.t-=dt;m.atk=m.t;if(m.t<=0){m.strike=.3;m.atk=0;shockwave(m.x+Math.sin(m.face)*2,m.z+Math.cos(m.face)*2,2.2,0xc0d8ff,.35);dustPuff(m.x+Math.sin(m.face)*2,m.z+Math.cos(m.face)*2,8);shake(.12);
      if(m.combo>0){m.combo--;const pr=predict(m.x,m.z,25,.55),ex=pr.x-m.x,ez=pr.z-m.z,el=Math.hypot(ex,ez)||1;m.face=Math.atan2(ex,ez);aoeCone(m.x,m.z,ex/el,ez/el,1.7,4.4,.45,m.dmg*1.1,{src:m});m.t=m.atkMax=.45;return}
      m.st='idle';m.recover=.8}return}
  if(m.recover>0){m.recover-=dt;return}
  if(c.d<4.4&&m.cd<=0){const pr=(c.npc||c.ally)?{x:c.tx,z:c.tz}:predict(m.x,m.z,25,.6),ex=pr.x-m.x,ez=pr.z-m.z,el=Math.hypot(ex,ez)||1;m.face=Math.atan2(ex,ez);
    aoeCone(m.x,m.z,ex/el,ez/el,1.7,4.4,.62,m.dmg*1.25,{src:m});m.st='slam';m.t=m.atkMax=.62;m.combo=Math.random()<.45?1:0;m.cd=m.def.cd*1.8;return}
  const pr=(c.npc||c.ally)?{x:c.tx,z:c.tz}:predict(m.x,m.z,c.sp,.6),ex=pr.x-m.x,ez=pr.z-m.z,el=Math.hypot(ex,ez)||1;moveMob(m,ex/el,ez/el,c.sp,dt);
};
/* archers: keep a range band, strafe, lead shots; retreat when wounded; never faster than the tank */
AI.ranged=function(m,dt,c){
  if(m.atk>0){m.atk-=dt;m.face=Math.atan2(c.ux,c.uz);
    if(m.atk<=0&&m.pend){m.pend=0;m.strike=.2;const ps=12,tg=(c.npc||c.ally)?{x:c.tx,z:c.tz}:predict(m.x,m.z,ps,.85,.5);const b=Math.atan2(tg.x-m.x,tg.z-m.z),n=m.def.burst||1;
      for(let k=0;k<n;k++){const a=b+(k-(n-1)/2)*.13;eShoot(m.x,m.z,m.x+Math.sin(a)*10,m.z+Math.cos(a)*10,ps,m.dmg,{col:m.def.pc,size:.16,slow:m.def.slowShot?1.2:0,trail:m.def.pc,src:m})}}
    return}
  m.flipT=(m.flipT||rnd(1.5,3))-dt;if(m.flipT<=0){m.flipT=rnd(1.5,3);m.strafe*=-1}
  const low=m.hp<m.maxHp*.35,band=low?[10,13]:(m.def.band||[6,10]);let vx=0,vz=0,sm=.75;
  if(c.d>band[1]){vx+=c.ux;vz+=c.uz;sm=1}else if(c.d<band[0]){const f=c.d<3.5?1:.6;vx-=c.ux*f;vz-=c.uz*f;sm=.55}
  vx+=-c.uz*m.strafe*.7;vz+=c.ux*m.strafe*.7;const l=Math.hypot(vx,vz);if(l>.01)moveMob(m,vx/l,vz/l,c.sp*sm,dt);
  if(m.cd<=0&&c.d<14){m.cd=m.def.cd*rnd(.85,1.2);m.atk=m.atkMax=.5;m.pend=1}
};

/* dragon mouth flames: mode 1 = breath cone, 0 = upward spit, 2 = idle snort */
const _mv=new THREE.Vector3();
function dragonFlame(m,ux,uz,mode){
  const u=m.mesh.userData;u.jaw.getWorldPosition(_mv);
  if(mode===1){for(let i=0;i<10;i++){const a=Math.atan2(uz,ux)+rnd(-.38,.38),sp=rnd(16,26);emit(_mv.x,_mv.y-.3,_mv.z,{col:0x9fe8ff,col2:0xffffff,spd:0,dx:Math.cos(a)*sp,dz:Math.sin(a)*sp,vy:-.8,life:.85,size:1.1,grow:1.6,drag:.97})}
    for(let i=0;i<4;i++){const a=Math.atan2(uz,ux)+rnd(-.3,.3),sp=rnd(10,18);emit(_mv.x,_mv.y-.3,_mv.z,{col:0x2080ff,spd:0,dx:Math.cos(a)*sp,dz:Math.sin(a)*sp,vy:-.5,life:.7,size:1.6,grow:1,drag:.97})}}
  else if(mode===0){for(let i=0;i<6;i++)emit(_mv.x,_mv.y,_mv.z,{col:0x65cfff,col2:0xf0fdff,spd:2,up:12,vy:3,life:.72,size:.9,grow:.8,drag:.96})}
  else if(Math.random()<.5)emit(_mv.x,_mv.y,_mv.z,{col:0x80e0ff,col2:0xffffff,spd:.8,up:1.2,vy:.4,life:.5,size:.5,grow:.8,drag:.95});
}
/* boss / elite entrances */
function doIntro(m,dt){
  m.intro-=dt;const k=1-Math.max(0,m.intro)/m.introT,u=m.mesh.userData,t=m.type;
  if(t==='dragon'){m.y=Math.pow(1-k,2)*30;u.wings.forEach((w,i)=>{w.rotation.z=(i?-1:1)*Math.sin(performance.now()/88)*(.35+k*.72);w.rotation.x=(i?-1:1)*.08});
    if(Math.random()<.9){const a=Math.random()*Math.PI*2,r=rnd(2,8);emit(m.x+Math.cos(a)*r,gY(m.x,m.z)+rnd(.2,1.4),m.z+Math.sin(a)*r,{col:0xbfefff,col2:0xffffff,spd:2.5,up:rnd(1,3),life:.8,size:rnd(.35,.8),grow:.5,drag:.94})}
    if(m.y>2&&Math.random()<.6)emit(m.x+rnd(-4,4),gY(m.x,m.z)+.3,m.z+rnd(-4,4),{col:0xc8e8ff,spd:4,up:.5,life:.6,size:.9,grow:1});
    if(m.intro<=0){shockwave(m.x,m.z,9,0x9fe8ff,.6);iceBurst(m.x,m.z,6,50);shake(.8);SFX.roar();SFX.big();m.jawT=1.4;m.anim={type:'roarUp',t:0};flash(m.x,m.z,0x80d0ff,4)}}
  else if(t==='treant'||t==='ent'){m.y=-(1-k)*7*m.mesh.scale.x/2.3;if(Math.random()<.7){dustPuff(m.x+rnd(-2,2),m.z+rnd(-2,2),2,0x5a4a30,1);burst(m.x+rnd(-2,2),m.z+rnd(-2,2),1,0x5a3a22,.2)}shake(.05);
    if(m.intro<=0){shockwave(m.x,m.z,6,0x8aff40);SFX.roar();shake(.4)}}
  else if(t==='scorpion'){if(k<.4){m.y=-6;if(!m.mound){m.mound=moundMesh();scene.add(m.mound);mndEns(m).position.set(m.x,gY(m.x,m.z),m.z)}m.mound.rotation.y+=dt*5;dustPuff(m.x,m.z,1,0xc8a46a,1)}
    else{if(m.mound){scene.remove(m.mound);m.mound=null;dustPuff(m.x,m.z,30,0xc8a46a,1.4);shake(.4);SFX.dig()}m.y=-(1-(k-.4)/.6)*4}
    if(m.intro<=0){SFX.roar();shockwave(m.x,m.z,5,0xffd080)}}
  else if(t==='bear3'){if(m.sx==null){m.sx=A.w/2+6;m.sz=m.z;m.fx=m.x;m.fz=m.z}m.x=lerp(m.sx,m.fx,k);m.y=Math.sin(k*Math.PI)*9;
    if(m.intro<=0){m.x=m.fx;m.y=0;shockwave(m.x,m.z,7,0xc8e8ff);iceBurst(m.x,m.z,4,30);shake(.7);SFX.roar();SFX.big();m.sx=null}}
  else{m.mesh.scale.setScalar(m.mesh.userData.base*Math.max(.05,Math.min(1,k*1.1)));if(Math.random()<.6)emit(m.x,gY(m.x,m.z)+.2,m.z,{col:0xa060ff,spd:1.5,up:3,life:.6,size:.5});
    if(m.intro<=0)ringFx(m.x,m.z,3,0xa060ff,.5)}
  if(m.intro<=0){m.intro=0;m.untarget=false;m.y=0;m.mesh.scale.setScalar(m.mesh.userData.base)}
}

/* ---------- enemy cast visuals ---------- */
function rootSpikes(x,z,r){
  const n=Math.round(r*4);
  for(let i=0;i<n;i++){const a=rnd(0,TAU),rr=rnd(0,r*.85),px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr,h=rnd(1,1.8);
    const sp=grp(flat(cone(.16,h,5),0x4a3220),at(flat(cone(.07,h*.5,4),0x5a3a22),.12,h*.1,0,0,0,-.6));const base=gY(px,pz);sp.rotation.set(rnd(-.3,.3),rnd(0,3),rnd(-.3,.3));
    addFx(sp,1.1,(e,k)=>{const up=k<.2?k/.2:k>.75?1-(k-.75)/.25:1;sp.position.set(px,base-h*.5+h*.55*up,pz)})}
  dustPuff(x,z,10,0x5a4a30,1);
}
function sandPillar(x,z,r){
  const c=new THREE.Mesh(cyl(r*.8,r,4,14),new THREE.MeshStandardMaterial({color:0xc8a060,transparent:true,opacity:.85,roughness:1}));const base=gY(x,z);
  addFx(c,.9,(e,k)=>{const up=k<.25?k/.25:1-(k-.25)/.75;c.scale.set(1,Math.max(.01,up),1);c.position.set(x,base+2*up,z);c.material.opacity=.85*(1-k*k);c.rotation.y+=.2});
  for(let i=0;i<30;i++)emit(x+rnd(-r,r),base+rnd(0,3),z+rnd(-r,r),{col:0x7a5a30,spd:1.5,up:3,life:.8,size:.8,grow:1,drag:.92});
}
function iceShardMesh(){const g=new THREE.Group();const c=glow(oct(.16),0xbff4ff);c.scale.set(.6,.6,2.4);g.add(c,new THREE.Mesh(sph(.24,8),hmat(0x80d8ff,.25,true)));return g}
