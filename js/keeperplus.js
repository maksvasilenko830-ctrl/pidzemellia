/* =====================================================================
   ХРАНИТЕЛЬ ВРЕМЕНИ И КАРДИНАЛ — сильнее (2.7). Двое равных, топ-1 и топ-2 мира.
   Хранитель: больше здоровья и урона, чаще бьёт, пять новых кастов (шестерни, стрелки,
   скачок во времени, песочные часы, двенадцать ударов). Кардинал: больше урона, чаще касты,
   два новых (чёрный дождь, безымянная тяга). Все удары телеграфированы и от них можно уйти.
   ===================================================================== */
const KP_COL=0x60b8ff,KP_GOLD=0xffc060,KP_VOID=0x9040ff;
const kpClX=x=>clamp(x,-A.w/2+1.5,A.w/2-1.5),kpClZ=z=>clamp(z,-A.d/2+1.5,A.d/2-1.5);
/* ---------- Keeper: numbers ---------- */
MOB.keeper.stageHp=1.8;/* stage bosses take their health from the stage table times stageHp (quests.js); the others have 1.15 */MOB.keeper.dmg=3.1;MOB.keeper.spd=3.8;
KEEP.gap=.68;KEEP.ultAt=[.66,.33,.12];
KEEP.skills.forEach(s=>{s.cd=s.cd.map(v=>+(v*.78).toFixed(2));if(s.first)s.first*=.7});
/* rolling gears across the arena; each lane leaves a safe gap */
KEEP.skills.push({id:'gears',cd:[8,6],go(m,c){bossAct(m,'cast',.5,.7,.4,{block:1});banner('Шестерни времени!','Уходи с линий — шестерни катятся по арене');
  const n=m.p2?5:3;for(let i=0;i<n;i++){const side=Math.random()<.5?-1:1,horiz=Math.random()<.5;
    timers.push({t:i*.35,fn:()=>{if(m.dead||!P)return;let x0,z0,ux,uz;if(horiz){z0=kpClZ(P.z+rnd(-3,3));x0=side*(A.w/2-1);ux=-side;uz=0}else{x0=kpClX(P.x+rnd(-3,3));z0=side*(A.d/2-1);ux=0;uz=-side}
      movingWave(x0,z0,ux,uz,horiz?A.w-2:A.d-2,2.2,13,m.dmg*1.6,KP_GOLD,{warn:1,h:2.2,mesh:()=>{const g=new THREE.Group(),q=tmGear(1.1,0xc88a3a);q.rotation.y=Math.PI/2;g.add(q);return g},hit:{kb:6}})}})}}});
/* two clock hands sweep round the place the hero stood */
KEEP.skills.push({id:'clockhands',cd:[9,7],go(m,c){if(!P)return false;bossAct(m,'point',.5,1.6,.5,{block:1,face:facing(m,c)});banner('Стрелки часов!','Обе стрелки обойдут круг — встань за ними');
  const x=P.x,z=P.z,a0=rnd(0,TAU),dir=Math.random()<.5?1:-1,L=m.p2?11:9;decal(x,z,L*2,clockTex(),0xffffff,.0);
  for(const off of[0,Math.PI]){lineTele(x,z,Math.sin(a0+off),Math.cos(a0+off),L,1.4,1.1,KP_COL)}
  timers.push({t:1.1,fn:()=>{if(m.dead)return;for(const off of[0,Math.PI])sweepBeam(x,z,a0+off,a0+off+dir*Math.PI*(m.p2?1.35:1),2.4,L,1.3,m.dmg*2.4,KP_COL,{h:.9})}})}});
/* he steps out of time and comes back behind the hero */
KEEP.skills.push({id:'skip',cd:[7,5],go(m,c){if(!P)return false;const a=Math.atan2(P.vx||rnd(-1,1),P.vz||rnd(-1,1)),tx=kpClX(P.x+Math.sin(a)*2.6),tz=kpClZ(P.z+Math.cos(a)*2.6);
  bossAct(m,'rewind',.35,.6,.5,{block:1});emit(m.x,gY(m.x,m.z)+2,m.z,{n:30,col:KP_COL,spd:4,up:2,life:.5,size:.5});m.mesh.visible=false;
  aoeCircle(tx,tz,3.6,.95,m.dmg*1.9,{col:KP_COL,col2:0xffffff,debris:0});
  timers.push({t:.6,fn:()=>{if(m.dead)return;m.x=tx;m.z=tz;m.mesh.visible=true;emit(tx,gY(tx,tz)+2,tz,{n:30,col:KP_GOLD,spd:4,up:2,life:.5,size:.5});try{shake(.15)}catch(e){}}});
  if(m.p2)timers.push({t:1.35,fn:()=>{if(!m.dead&&P)aoeCircle(P.x,P.z,2.8,.8,m.dmg*1.5,{col:KP_COL,debris:0})}})}});
/* an hourglass: sand pulls in, then the glass shatters */
KEEP.skills.push({id:'hourglass',cd:[12,9],go(m,c){if(!P)return false;bossAct(m,'cast',.6,1,.4,{block:1});banner('Песочные часы!','Песок тянет к центру — вырвись до того, как стекло лопнет');
  const x=P.x,z=P.z;vortexZone(x,z,4.2,2.8,m.p2?5:3.5,m.dmg*.6,0xe0b060);aoeCircle(x,z,4.6,2.8,m.dmg*3,{col:0xffd070,col2:0xffffff,debris:0xc8a060})}});
/* twelve strokes round a clock face, one after another */
KEEP.skills.push({id:'twelve',cd:[15,11],first:8,go(m,c){if(!P||!m.p2)return false;bossAct(m,'bell',.6,2.4,.5,{block:1});banner('Двенадцать ударов!','Каждый удар — свой час. Беги по кругу за ними');
  const cx=P.x,cz=P.z,R=5,a0=rnd(0,TAU),dir=Math.random()<.5?1:-1;decal(cx,cz,R*2.6,clockTex(),0xffffff,.0);
  for(let i=0;i<12;i++){const a=a0+dir*i/12*TAU;timers.push({t:i*.2,fn:()=>{if(!m.dead)aoeCircle(kpClX(cx+Math.sin(a)*R),kpClZ(cz+Math.cos(a)*R),2.3,1,m.dmg*1.5,{col:i%3?KP_COL:KP_GOLD,debris:0})}})}
  timers.push({t:2.6,fn:()=>{if(!m.dead)aoeCircle(cx,cz,2.6,.9,m.dmg*2.2,{col:0xffffff,debris:0})}})}});
/* ---------- Cardinal: numbers and two more casts ---------- */
MOB.cardinal.dmg=3.1;MOB.cardinal.stageHp=1.8;
CARD.skills.forEach(s=>{s.cd=s.cd.map(v=>+(v*.85).toFixed(2))});
CARD.skills.push({id:'blackrain',cd:[9,7],go(m,c){if(!P||(m._ph||0)<1)return false;bossAct(m,'cast',.45,1.1,.4,{block:1});banner('Чёрный дождь','Капли пустоты падают туда, где ты будешь');
  const n=(m._ph||0)>=2?14:9;for(let i=0;i<n;i++)timers.push({t:i*.14,fn:()=>{if(m.dead||!P)return;const t=i%3===0?lead(m.x,m.z,7,1.2):{x:P.x+rnd(-4.5,4.5),z:P.z+rnd(-4.5,4.5)};aoeCircle(kpClX(t.x),kpClZ(t.z),2,1,m.dmg*1.3,{col:KP_VOID,col2:0xd0a0ff,debris:0})}})}});
CARD.skills.push({id:'nameless',cd:[11,8],go(m,c){if(!P)return false;bossAct(m,'cast',.5,2.4,.5,{block:1});banner('Безымянная тяга','Пустота тянет тебя к Кардиналу');
  vortexZone(m.x,m.z,4.5,2.4,(m._ph||0)>=1?6:4.5,m.dmg*.5,KP_VOID);timers.push({t:2.2,fn:()=>{if(!m.dead)aoeCircle(m.x,m.z,5,.7,m.dmg*2.6,{col:KP_VOID,col2:0xffffff,debris:0})}})}});
