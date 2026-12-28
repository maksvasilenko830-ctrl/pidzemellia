/* Boss Combat Bible, part 3: the four main bosses with their own rigs (Oak, Scorpion, Three-headed Bear, Ice Dragon)
   and the six minibosses. Their old moves stay; the Bible's attacks are scheduled on top and hold the boss still while they play. */
function bbRig(type,list,phases,o={}){const orig=AI[type];if(!orig)return;const K=o.k||'bb',KC=K+'Cd',KH=K+'Hold',KG=K+'Gap';AI[type]=function(m,dt,c){
  if(m.cm||m.dead)return orig(m,dt,c);if(m.busy>0)m.busy-=dt;if(o.tick&&m.act&&!(m.bbHold>0))actTick(m,dt);const idle=o.when?o.when(m):(!m.st||m.st==='idle');
  if(phases&&m.hp<m.maxHp&&!(m.intro>0)&&idle&&!m.act&&bkPhase(m,phases))return;
  m[KC]=m[KC]||{};for(const s of list)m[KC][s.id]=(m[KC][s.id]??(s.first??rnd(2.5,5)))-dt;
  if(m[KH]>0){m[KH]-=dt;if(m.act&&m.act.face!=null)faceAngle(m,m.act.face,dt,6);actTick(m,dt);return}
  m[KG]=(m[KG]??2.5)-dt;
  if(m[KG]<=0&&!m.act&&idle&&!(m.busy>0)&&!(m.stun>0)&&!(m.bbHold>0)&&!(m.bxHold>0)&&P&&!P.dead){const st=Math.random()*list.length|0;for(let i=0;i<list.length;i++){const s=list[(st+i)%list.length];
      if(m[KC][s.id]>0||(s.min&&c.d<s.min)||(s.max&&c.d>s.max)||(s.ph&&(m.bbPh||0)<s.ph))continue;const r=s.go(m,c);if(r===false)continue;
      m[KC][s.id]=(m.bbPh>=2&&s.cd2)?s.cd2:s.cd;m[KG]=(o.gap||2.4)*(m.bbPh>=2?.8:1);m[KH]=typeof r==='number'?r:0;if(o.hold===false)m[KH]=0;return}}
  return orig(m,dt,c)}}
const bbOnce=()=>({hit:false});
/* one hit per attack even if several of its parts overlap */
{const _hp=hurtPlayer;hurtPlayer=function(d,o={}){if(o&&o.once){if(o.once.hit)return;if(P&&!P.dead&&!(P.inv>0))o.once.hit=true}return _hp(d,o)}}

/* ====================================================================================
   ДРЕВНІЙ ДУБ — «Суддя лісу»
   ==================================================================================== */
const treSafeFx=bkNet('treSafe',function(x,z,ux,uz,len,T){for(let d=1.5;d<len;d+=2.2){const px=x+ux*d,pz=z+uz*d;afxSoftRing(px,pz,.9,0xc8ff70,T,{s0:1,s1:1.15,a:.9});afxPuff('glow',px,gY(px,pz)+.4,pz,.6,0x9aff50,T,{vy:.3})}});
const trePalmFx=bkNet('trePalm',function(x,z,T){const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({map:afxTex('cloud'),color:0x0a0603,transparent:true,opacity:0,depthWrite:false});
  const palm=new THREE.Mesh(new THREE.CircleGeometry(2.2,20),mat);palm.rotation.x=-Math.PI/2;g.add(palm);for(let f=0;f<5;f++){const a=(f/4-.5)*1.6,fi=new THREE.Mesh(new THREE.PlaneGeometry(.8,2.6),mat);fi.rotation.x=-Math.PI/2;fi.rotation.z=-a;fi.position.set(Math.sin(a)*3,0,Math.cos(a)*3);g.add(fi)}
  const a0=rnd(0,TAU);g.rotation.y=a0;addFx(g,T,(e,k)=>{g.position.set(x,gY(x,z)+.1,z);g.scale.setScalar(1.6-k*.6);mat.opacity=.9*Math.min(1,k*1.6)})});
const treSpearFx=bkNet('treSpear',function(x,z,T){const buf=new ArtBuf(),G=new THREE.CylinderGeometry(.12,.3,4.2,7);buf.addGeo(G,new THREE.Matrix4().setPosition(0,2.1,0),(c,lv,nv)=>c.set(0x4a3018).lerp(_ac(0x8a6034),.5*Math.max(0,nv.x)));G.dispose();
  for(let i=0;i<5;i++){const L=new THREE.IcosahedronGeometry(.5,0);buf.addGeo(L,new THREE.Matrix4().setPosition(rnd(-.5,.5),3+rnd(0,1.4),rnd(-.5,.5)),c=>c.set(pick([0x5a8a30,0x7aa040,0x3a6a28])));L.dispose()}
  const mesh=new THREE.Mesh(buf.build(),vcMat('treSpear',{rim:.4}));mesh.rotation.x=Math.PI;const tilt=rnd(-.3,.3);
  addFx(mesh,T+4,(e,k)=>{const t=Math.min(1,e.t/T);mesh.position.set(x,gY(x,z)+4.4+(1-t*t)*14,z);mesh.rotation.z=tilt;if(e.t>T+3.4)mesh.scale.setScalar(Math.max(.01,1-(e.t-T-3.4)/.6))})});
function treCross(m){const w=m.bbPh>=1?1:1.2,cx=bkClampX(P.x),cz=bkClampZ(P.z),rot=rnd(0,TAU),safe=(Math.random()*4)|0,once=bbOnce();bossAct(m,'roots',w,.4,.8,{block:1,face:bbAng(m)});SFX.dig();
  for(let i=0;i<4;i++){const a=rot+i*Math.PI/2,ux=Math.sin(a),uz=Math.cos(a);if(i===safe){treSafeFx(cx+ux*1.4,cz+uz*1.4,ux,uz,12,w+.3);continue}
    bkLine(cx+ux*1.4,cz+uz*1.4,ux,uz,12,2.4,w,'M',{root:.6,col:0x8a5a20,col2:0xc0ff60,debris:0x5a3a22,once});bbAlong(cx+ux*1.4,cz+uz*1.4,ux,uz,12,2.4,w,(x,z)=>rootSpikes(x,z,1.1))}
  bkCircle(cx,cz,1.8,w,'M',{root:.6,col:0x8a5a20,debris:0x5a3a22,once});return w+.7}
function trePalm(m){const x=bkClampX(P.x),z=bkClampZ(P.z);bossAct(m,'claw',.95,.3,.9,{block:1,face:bbAng(m),side:1});trePalmFx(x,z,.95);
  bkCircle(x,z,2.6,.95,'S',{col:0x3a2a10,col2:0xc0a060,debris:0x5a3a22,kb:3,kbFrom:{x,z}});timers.push({t:.95,fn:()=>{if(!m.dead)bkRing(x,z,{r0:2.6,r1:13,spd:7,band:1,warn:.05,col:0x9ad050,tier:'L',h:1})}});return 1.7}
function treSpears(m){bossAct(m,'roots',.6,.6,.6,{block:1,face:bbAng(m)});const pts=[[P.x,P.z]];for(let i=0;i<4;i++)pts.push([bkClampX(P.x+rnd(-6,6)),bkClampZ(P.z+rnd(-6,6))]);
  pts.forEach(([x,z],i)=>{const w=1+i*.15;bkCircle(x,z,1.6,w,'L',{col:0x6a4a20,col2:0xc0ff60,debris:0x5a3a22});treSpearFx(x,z,w);timers.push({t:w+.05,fn:()=>{if(!m.dead){rootSpikes(x,z,1.4);enemyZone(x,z,1.2,4,cDmg()*.4,{col:0x4a3a18})}}})});return 1.3}
const treJudgeFx=bkNet('treJudge',function(x,z,rot,safe,T){const w=TAU/3;for(let s=0;s<3;s++){const a=rot+s*w+w/2;for(let k=1;k<=4;k++){const px=x+Math.sin(a)*k*3.2,pz=z+Math.cos(a)*k*3.2;
    if(s===safe){afxSoftRing(px,pz,1,0xd8ff90,T,{s0:1,s1:1.1,a:.9})}else{timers.push({t:k*.25,fn:()=>{try{rootSpikes(px,pz,1.3)}catch(e){}}})}}}});
function treJudge(m){bossAct(m,'roots',1.2,4.6,1.2,{block:1});banner('Лісовий суд!','Корені заповнять два сектори. Зламай світний вузол — ядро стане вразливим');camShot('pull',{dur:3.6,inT:.6,out:1,up:7,back:6,wmax:.75});SFX.big();
  const rot=rnd(0,TAU),safe=(Math.random()*3)|0,seq=[0,1,2].filter(i=>i!==safe);let core=false;
  bkSectors(m.x,m.z,30,3,seq,2.2,0,.3,{col:0x6a4a10,col2:0xc0ff60,rot,debris:0x5a3a22,root:1});treJudgeFx(m.x,m.z,rot,safe,2.2);
  const sa=rot+safe*TAU/3+TAU/6,nx=bkClampX(m.x+Math.sin(sa)*5),nz=bkClampZ(m.z+Math.cos(sa)*5);bkNode('knot',nx,nz,{hits:3,life:2.6,name:'Світний вузол',onBreak:()=>{core=true;addText(m.x,5,m.z,'Шлях до ядра!','#d0ff90',1.4)}});
  timers.push({t:2.7,fn:()=>{if(!m.dead)bkOpen(m,core?3:1.4,core?'Ядро вразливе!':'Відкритий!')}});return 4.4}
function treEdge(m){bossAct(m,'roots',.6,.4,.6,{block:1});for(let i=0;i<10;i++){const a=i/10*TAU,x=bkClampX(Math.sin(a)*(A.w/2-2.5)),z=bkClampZ(Math.cos(a)*(A.d/2-2.5));bkCircle(x,z,4,1.6,'M',{col:0x6a4a10,col2:0xc0ff60,debris:0x5a3a22})}return 1.4}
bbRig('treant',[{id:'cross',cd:9,cd2:7,go:m=>treCross(m)},{id:'palm',cd:7,cd2:5,go:m=>trePalm(m)},{id:'spears',cd:9,cd2:7,go:m=>treSpears(m)},{id:'judge',cd:24,cd2:18,first:12,go:m=>treJudge(m)},{id:'edge',cd:14,ph:3,go:m=>treEdge(m)}],
  [{at:.7,title:'Корені швидшають',sub:'Хрест коріння б’є раніше',pose:'roots',fn:m=>{m.bbPh=1}},{at:.4,title:'Ядро зовні!',sub:'Кора відпала — бурштинове ядро вразливе',pose:'roots',fn:m=>{m.bbPh=2;m.bkTake=1.2}},
   {at:.15,title:'Повільний суд',sub:'Дуб б’є по краю арени — тримайся ближче',pose:'roots',fn:m=>{m.bbPh=3}}],{gap:2.2});

/* ====================================================================================
   ГІГАНТСЬКИЙ СКОРПІОН — «Король жал»
   ==================================================================================== */
const scoTrailFx=bkNet('scoTrail',function(x0,z0,x1,z1,T){const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz)||1,o=new THREE.Object3D();scene.add(o);
  addFx(o,T,(e,k)=>{const s=k*d,x=x0+dx/d*s,z=z0+dz/d*s;dustPuff(x,z,2,0xc8a46a,.8);if(Math.random()<.5)afxPuff('cloud',x,gY(x,z)+.3,z,.8,0xc8a46a,.6,{vy:.8})});lineTele(x0,z0,dx/d,dz/d,d,1.2,T,0xc8a46a)});
function scoClaw(m){const f=bbAng(m),s=(m.bbSide=-(m.bbSide||1));bossAct(m,'claw',.7,.6,.6,{block:1,face:f});
  bkCone(m.x,m.z,f+.55*s,1.3,5.5,.7,'L',{col:0xffb040,col2:0xffffff,kb:2,kbFrom:{x:m.x,z:m.z}});bkCone(m.x,m.z,f-.55*s,1.3,5.5,1.05,'M',{col:0xff7020,col2:0xffffff,kb:3,kbFrom:{x:m.x,z:m.z}});return 1.5}
function scoCross(m){const cx=P.x,cz=P.z,rot=rnd(0,TAU),T=m.bbPh>=1?7.5:5;bossAct(m,'tail',.6,.4,.5,{block:1,face:bbAng(m),tx:cx,tz:cz});
  for(let i=0;i<4;i++){const a=rot+i*Math.PI/2,x=bkClampX(cx+Math.sin(a)*3.2),z=bkClampZ(cz+Math.cos(a)*3.2);bkCircle(x,z,2,1.05,'M',{col:0x80ff30,col2:0xc0ff60,poison:{dps:cDmg()*.3,t:3},debris:0xc8a46a});
    timers.push({t:1.1,fn:()=>{if(m.dead)return;enemyZone(x,z,1.8,T,cDmg()*.5,{col:0x60c020});emit(x,gY(x,z)+.3,z,{n:30,col:0x80ff30,col2:0x30a010,spd:4,up:6,vy:5,life:.8,size:.45,grav:10})}})}return 1.2}
function scoBurrow(m){const tx=bkClampX(P.x),tz=bkClampZ(P.z);bossAct(m,'roar',.35,.1,.1,{block:1});scoTrailFx(m.x,m.z,tx,tz,1.4);
  bkCircle(tx,tz,3.4,1.45,'S',{kb:5,kbFrom:{x:tx,z:tz},col:0xc8a46a,col2:0xffe0a0,debris:0xc8a46a});
  timers.push({t:.35,fn:()=>{if(m.dead)return;m.untarget=true;m.y=-5;dustPuff(m.x,m.z,24,0xc8a46a,1.4);SFX.dig()}});
  timers.push({t:1.45,fn:()=>{if(m.dead)return;m.x=tx;m.z=tz;m.untarget=false;m.y=0;dustPuff(tx,tz,30,0xc8a46a,1.6);shake(.4);bossAct(m,'roar',0,.5,.4,{block:1})}});return 2.3}
function scoSting(m){bossAct(m,'tail',.5,2,1.6,{block:1,face:bbAng(m)});const l=lead(m.x,m.z,12,.5),pts=[[P.x,P.z],[l.x,l.z],[P.x+rnd(-2.5,2.5),P.z+rnd(-2.5,2.5)]];
  pts.forEach(([x,z],i)=>bkCircle(bkClampX(x),bkClampZ(z),1.5,.55+i*.4,'L',{col:0xb050ff,col2:0xffffff,poison:{dps:cDmg()*.3,t:2},debris:0xc8a46a}));
  timers.push({t:1.75,fn:()=>{if(!m.dead)bkCone(m.x,m.z,bbAng(m),2.4,7.5,.9,'M',{col:0xff9030,col2:0xffffff,kb:5,kbFrom:{x:m.x,z:m.z}})}});
  timers.push({t:2.75,fn:()=>{if(!m.dead)bkOpen(m,1.8,'Жало застрягло — бий!')}});return 3}
function scoHop(m){const a=bbAng(m)+Math.PI,x=bkClampX(m.x+Math.sin(a)*6),z=bkClampZ(m.z+Math.cos(a)*6);bossAct(m,'roar',.3,.3,.3,{block:1});bkCircle(m.x,m.z,3,.35,'L',{col:0xc8a46a,col2:0xffe0a0,debris:0xc8a46a});
  timers.push({t:.35,fn:()=>{if(m.dead)return;valDash(m,x,z,.3);dustPuff(m.x,m.z,20,0xc8a46a,1.3)}});return .9}
bbRig('scorpion',[{id:'claw2',cd:5,cd2:4,max:7,go:m=>scoClaw(m)},{id:'pcross',cd:9,cd2:7,go:m=>scoCross(m)},{id:'intercept',cd:12,cd2:9,min:5,go:m=>scoBurrow(m)},{id:'sting',cd:11,cd2:8,first:6,go:m=>scoSting(m)},{id:'hop',cd:7,ph:2,max:6,go:m=>scoHop(m)}],
  [{at:.65,title:'Отрута густішає',sub:'Плями живуть довше',pose:'roar',fn:m=>{m.bbPh=1}},{at:.3,title:'Панцир скинуто!',sub:'Скорпіон вразливіший і відстрибує',pose:'roar',fn:m=>{m.bbPh=2;m.bkTake=1.2}}],{gap:2});

/* ====================================================================================
   ТРИГОЛОВИЙ ВЕДМІДЬ — «Три голоси люті»
   ==================================================================================== */
function bearCover(m){if(m.bearCov)return;m.bearCov=1;for(let i=0;i<3;i++){let x,z,t=0;do{x=rnd(-A.w/2+4,A.w/2-4);z=rnd(-A.d/2+4,A.d/2-4);t++}while(t<20&&Math.hypot(x-m.x,z-m.z)<6);
  const ob={x,z,r:1.1};A.obst.push(ob);BK.cover.push(ob);world.add(bbRock(x,z,1.2,[0x7a90a0,0xe8f4ff]))}}
const bearEyesFx=bkNet('bearEyes',function(x,z,f,T,ord){const off=[-1,1,0];ord.forEach((h,i)=>{const sx=x+Math.sin(f+off[h]*.9)*1.6,sz=z+Math.cos(f+off[h]*.9)*1.6,col=[0xff4040,0x9fe8ff,0xffe070][h];
  timers.push({t:i*T/3,fn:()=>{afxPuff('glow',sx,gY(sx,sz)+3.4,sz,1.6,col,.5,{});afxPuff('spark',sx,gY(sx,sz)+3.4,sz,.6,0xffffff,.3,{})}})})});
function bearBite(m){const f=bbAng(m),lx=m.x-Math.cos(f)*.9,lz=m.z+Math.sin(f)*.9;bossAct(m,'bite',.8,.3,.9,{block:1,face:f});bkCone(lx,lz,f,.5,7.5,.8,'M',{col:0xff4040,col2:0xffffff,kb:2,kbFrom:{x:m.x,z:m.z}});
  timers.push({t:1.15,fn:()=>{if(!m.dead)m._vulnT=Math.max(m._vulnT||0,.9)}});return 1.5}
function bearSpit(m){const f=bbAng(m);bossAct(m,'swipe',.6,.3,.6,{block:1,face:f});timers.push({t:.6,fn:()=>{if(m.dead)return;bkBolts(m.x,m.z,f,3,.7,11,'L',{col:0x9fe8ff,size:.45,slow:1.5});
  for(let i=0;i<3;i++){const a=f+(i-1)*.35;bbAlong(m.x,m.z,Math.sin(a),Math.cos(a),12,2.4,.4+i*.05,(x,z)=>enemyZone(bkClampX(x),bkClampZ(z),1,4,cDmg()*.15,{col:0x9fe8ff,slow:1}))}}});return 1.3}
function bearRoar(m){bossAct(m,'rage',.8,.8,.7,{block:1});bearCover(m);bkRing(m.x,m.z,{r0:2,r1:20,spd:10,band:1.6,warn:.8,col:0xc8e8ff,tier:'M',h:1.8,slow:1.5});SFX.roar();return 1.6}
function bearCombo(m){bossAct(m,'rage',.9,.1,.1,{block:1,face:bbAng(m)});bearEyesFx(m.x,m.z,bbAng(m),.9,[0,1,2]);timers.push({t:.9,fn:()=>{if(!m.dead&&!(m.stun>0))bearBite(m)}});
  timers.push({t:2.2,fn:()=>{if(!m.dead&&!(m.stun>0))bearSpit(m)}});timers.push({t:3.4,fn:()=>{if(!m.dead&&!(m.stun>0))bearRoar(m)}});return 5.1}
bbRig('bear3',[{id:'lbite',cd:5,cd2:4,max:8,go:m=>bearBite(m)},{id:'spit',cd:7,cd2:5,go:m=>bearSpit(m)},{id:'roar3',cd:10,cd2:8,go:m=>bearRoar(m)},{id:'combo',cd:16,cd2:10,first:9,go:m=>bearCombo(m)}],
  [{at:.7,title:'Броньована голова',sub:'Одна голова закута в лід',pose:'rage',fn:m=>{m.bbPh=1;m.bkTake=.9}},{at:.35,title:'Три голоси люті!',sub:'Усі голови в люті, але б’ють суворо по черзі',pose:'rage',fn:m=>{m.bbPh=2;m.bkTake=1.1}}],{gap:2.1});

/* ====================================================================================
   КРИЖАНИЙ ДРАКОН — «Остання зима»
   ==================================================================================== */
const drgSpearFx=bkNet('drgSpear',function(x,z,T,stay){const g=new THREE.Group(),m1=new THREE.Mesh(new THREE.ConeGeometry(.5,4.6,7),brMat('drgSpear',()=>new THREE.MeshStandardMaterial({color:0xbfe8ff,emissive:0x2a6a9a,emissiveIntensity:.6,roughness:.1,metalness:.1,transparent:true,opacity:.92})));
  m1.position.y=2.3;g.add(m1);for(let i=0;i<4;i++){const s=new THREE.Mesh(new THREE.ConeGeometry(.2,1.4,5),m1.material);const a=i/4*TAU;s.position.set(Math.sin(a)*.45,.5,Math.cos(a)*.45);s.rotation.set(Math.cos(a)*.6,0,-Math.sin(a)*.6);g.add(s)}
  addFx(g,T+stay,(e,k)=>{const t=Math.min(1,e.t/T);g.position.set(x,gY(x,z)+(1-t*t)*16-.3,z);if(e.t>T+stay-.4)g.scale.setScalar(Math.max(.01,(T+stay-e.t)/.4));if(e.t>=T&&!g.userData.hit){g.userData.hit=1;try{iceBurst(x,z,1.6,16)}catch(q){}}})});
function drgCover(m){if(m.drgCov)return;m.drgCov=1;for(let i=0;i<3;i++){let x,z,t=0;do{x=rnd(-A.w/2+4,A.w/2-4);z=rnd(-A.d/2+4,A.d/2-4);t++}while(t<20&&Math.hypot(x-m.x,z-m.z)<7);
  const ob={x,z,r:1.2};A.obst.push(ob);BK.cover.push(ob);world.add(bbRock(x,z,1.3,[0x6a8aa0,0xe8f6ff]))}}
function drgBreath(m){const a0=bbAng(m),dir=Math.random()<.5?1:-1,once=bbOnce();bossAct(m,'breath',1,2,1,{block:1,face:a0});
  for(let k=0;k<4;k++){const a=a0+dir*(k-1.5)*.32;bkCone(m.x,m.z,a,.6,13,1+k*.4,'M',{col:0x9fe8ff,col2:0xffffff,slow:1.5,debris:0,once})}
  timers.push({t:2.8,fn:()=>{if(m.dead)return;for(let i=0;i<3;i++){const a=a0+rnd(-.8,.8),d=rnd(5,11),x=bkClampX(m.x+Math.sin(a)*d),z=bkClampZ(m.z+Math.cos(a)*d);bkCircle(x,z,1.4,.6,'L',{col:0xc8f0ff,debris:0xdfeaf2})}}});
  timers.push({t:3.2,fn:()=>{if(!m.dead)m._vulnT=Math.max(m._vulnT||0,1.2)}});return 3.6}
function drgStorm(m){const a=bbAng(m),ux=Math.sin(a),uz=Math.cos(a);bossAct(m,'gust',.9,1.4,.9,{block:1,face:a});drgCover(m);
  bbWave(m.x+ux*2,m.z+uz*2,ux,uz,26,26,12,'M',{col:0xdff4ff,crest:0xffffff,warn:.9,h:3,kb:6});
  timers.push({t:1.7,fn:()=>{if(!m.dead)bbWave(m.x+ux*2,m.z+uz*2,ux,uz,26,26,14,'L',{col:0x9fd8ff,crest:0xffffff,warn:.5,h:.7,kb:3,cover:false})}});return 3}
function drgSpears(m){bossAct(m,'roar',.6,.6,.6,{block:1,face:bbAng(m)});const pts=[[P.x,P.z]];for(let i=0;i<3;i++)pts.push([bkClampX(P.x+rnd(-7,7)),bkClampZ(P.z+rnd(-7,7))]);
  pts.forEach(([x,z],i)=>{const w=1.1+i*.2;bkCircle(x,z,1.8,w,'M',{col:0x9fe8ff,col2:0xffffff,debris:0xdfeaf2,slow:1});drgSpearFx(x,z,w,i===3?8:2.5)});
  const [cx,cz]=pts[3];timers.push({t:1.8,fn:()=>{if(!A)return;const ob={x:cx,z:cz,r:.9};BK.cover.push(ob);A.obst.push(ob);timers.push({t:8,fn:()=>{const i=BK.cover.indexOf(ob);if(i>=0)BK.cover.splice(i,1);if(A&&A.obst){const j=A.obst.indexOf(ob);if(j>=0)A.obst.splice(j,1)}}})}});return 1.5}
/* winter eclipse: whenever the dragon takes to the sky, three beams sweep the arena; warm circles are safe; it lands exhausted */
function drgEclipse(m){const warm=[];for(let i=0;i<3;i++){let x,z,t=0;do{x=rnd(-A.w/2+4,A.w/2-4);z=rnd(-A.d/2+4,A.d/2-4);t++}while(t<20&&warm.some(s=>Math.hypot(s.x-x,s.z-z)<7));warm.push({x,z,r:2.3})}
  bbSafeGround(warm,0xff9040,8.5,'warm');banner('Затемнення зими!','Ховайся в теплих колах біля жаровень');darkenWorld(true,.35);
  for(let i=0;i<3;i++)timers.push({t:1.6+i*2.2,fn:()=>{if(m.dead)return;const vert=i%2===0,s=Math.random()<.5?1:-1,off=vert?bkClampX(P.x+rnd(-2,2)):bkClampZ(P.z+rnd(-2,2));
    if(vert)bkLine(off,-s*(A.d/2+1),0,s,A.d+2,5,1.3,.11,{col:0x9fe8ff,col2:0xffffff,debris:0,slow:2,safe:warm});else bkLine(-s*(A.w/2+1),off,s,0,A.w+2,5,1.3,.11,{col:0x9fe8ff,col2:0xffffff,debris:0,slow:2,safe:warm})}});
  timers.push({t:8.6,fn:()=>darkenWorld(false)})}
bbRig('dragon',[{id:'fbreath',cd:9,cd2:7,max:14,go:m=>drgBreath(m)},{id:'storm',cd:12,cd2:9,go:m=>drgStorm(m)},{id:'spears',cd:9,cd2:7,go:m=>drgSpears(m)}],
  [{at:.7,title:'Перший політ',sub:'Дракон здіймається — шукай тепло',pose:'roar',fn:m=>{m.bbPh=1}},{at:.4,title:'Крила пошкоджені',sub:'Більше наземних атак',pose:'roar',fn:m=>{m.bbPh=2}},
   {at:.15,title:'Лютий політ!',sub:'Останнє затемнення',pose:'roar',fn:m=>{m.bbPh=3;if(m.mesh.userData.rig==='frost'&&m.st==='idle'){m.st='skyPrep';m.t=.6;SFX.roar()}}}],{gap:2.4});
{const _o=AI.dragon;AI.dragon=function(m,dt,c){const was=m.bbSkyOn;const r=_o(m,dt,c);if(m.cm||m.mesh.userData.rig!=='frost')return r;
  const sky=m.st==='sky'||m.st==='skyUp'||m.st==='skyDown';if(m.st==='sky'&&!m.bbSkyOn){m.bbSkyOn=1;drgEclipse(m)}if(was&&!sky&&m.st!=='skyPrep'){m.bbSkyOn=0;bkOpen(m,2,'Дракон виснажений!')}return r}}

/* ====================================================================================
   МІНІБОСИ
   ==================================================================================== */
const bbMiniAnim=(m,t=.6)=>{m.castT=t;m.atkT=Math.max(m.atkT||0,.35)};
/* Вождь гоблінів */
function wcBreaker(m){bbMiniAnim(m);const a=bbAng(m),ux=Math.sin(a),uz=Math.cos(a);bkLine(m.x,m.z,ux,uz,13,1.8,.8,'L',{col:0xff7030,col2:0xffd090,debris:0x6a5a4a,kb:3,kbx:ux,kbz:uz});
  bbAlong(m.x,m.z,ux,uz,13,1.6,.1,(x,z)=>fxDecal(x,z,1.8,crackTex(),0x3a2a1a,.7));SFX.big();return 1}
function wcRaid(m){bbMiniAnim(m,1);addText(m.x,3,m.z,'Рейдова хвиля!','#ffb070',1.4);const base=rnd(0,TAU);[0,1,2].forEach(i=>{const a=base+i*2.1,ux=Math.sin(a),uz=Math.cos(a),w=.9+i*1.05+(i===2?.6:0);
  timers.push({t:.05,fn:()=>{if(m.dead||!P)return;const sx=bkClampX(P.x-ux*10),sz=bkClampZ(P.z-uz*10);bkLine(sx,sz,ux,uz,20,3,w,'L',{col:0xff7030,col2:0xffd090,debris:0x6a5a4a,kb:4,kbx:ux,kbz:uz})}})});
  timers.push({t:3.4,fn:()=>{if(!m.dead)bkOpen(m,1.5,'Тесак застряг!')}});return 3.6}
bbRig('warchief',[{id:'breaker',cd:7,go:m=>wcBreaker(m)},{id:'raid',cd:18,first:8,go:m=>wcRaid(m)}],[{at:.7,title:'Вождь зірвав щит!',sub:'Швидший, але без захисту',fn:m=>{m.bbPh=1;m.bkTake=1.15}},{at:.35,title:'Останній загін!',sub:'',fn:m=>{m.bbPh=2;m.bkTake=1.3}}],{gap:2.6,tick:true});
/* Піщаний шаман */
function shMark(m){bbMiniAnim(m);const x=P.x,z=P.z;svxRune(x,z,1.6,0xffc060,1.1,2);bkCircle(x,z,1.8,1.1,'L',{col:0xc8a46a,col2:0xffe0a0,debris:0xc8a46a});timers.push({t:1.1,fn:()=>lightColumn(x,z,1,0xe8c080,.4)});return .5}
function shStorm(m){bbMiniAnim(m,1.2);addText(m.x,3,m.z,'Око бурі!','#ffd080',1.4);const R=14;for(let r=0;r<3;r++){const safe=[(r*2)%6,(r*2+3)%6],seq=[0,1,2,3,4,5].filter(s=>!safe.includes(s));
  timers.push({t:r*1.5,fn:()=>{if(!m.dead)bkSectors(m.x,m.z,R,6,seq,1.2,0,'L',{col:0xc8a46a,col2:0xffe0a0,debris:0xc8a46a})}})}timers.push({t:5.6,fn:()=>{if(!m.dead)bkOpen(m,2,'Шаман відкритий!')}});return 5.8}
bbRig('shaman',[{id:'mark',cd:5,go:m=>shMark(m)},{id:'storm',cd:20,first:9,go:m=>shStorm(m)}],[{at:.65,title:'Два тотеми',sub:'',fn:m=>{m.bbPh=1}},{at:.3,title:'Буря йде за шаманом',sub:'',fn:m=>{m.bbPh=2}}],{gap:2.4,tick:true});
/* Крижаний троль */
function trRam(m){bbMiniAnim(m,.9);const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,len=Math.min(16,d+4),ex=bkClampX(m.x+ux*len),ez=bkClampZ(m.z+uz*len),wall=Math.abs(ex)>A.w/2-2||Math.abs(ez)>A.d/2-2;
  bkLine(m.x,m.z,ux,uz,len,2.6,.9,'M',{col:0x9fe8ff,col2:0xffffff,debris:0xdfeaf2,kb:5,kbx:ux,kbz:uz});timers.push({t:.9,fn:()=>{if(m.dead)return;valDash(m,ex,ez,.35);timers.push({t:.4,fn:()=>{if(m.dead)return;shake(.3);try{iceBurst(m.x,m.z,2,16)}catch(e){}if(wall)bkOpen(m,1.8,'Троль оглушений!')}})}});
  if(m.bbPh>=2)timers.push({t:2,fn:()=>{if(!m.dead&&!(m.stun>0))trRam2(m)}});return 1.6}
function trRam2(m){const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,len=Math.min(16,d+4),ex=bkClampX(m.x+ux*len),ez=bkClampZ(m.z+uz*len);bkLine(m.x,m.z,ux,uz,len,2.6,1,'M',{col:0x9fe8ff,col2:0xffffff,debris:0xdfeaf2,kb:5,kbx:ux,kbz:uz});timers.push({t:1,fn:()=>{if(!m.dead)valDash(m,ex,ez,.35)}})}
bbRig('troll',[{id:'ram',cd:8,min:4,go:m=>trRam(m)},{id:'hail',cd:9,go(m){bbMiniAnim(m);bkChase(m,3,.55,1.8,'L',{col:0x9fe8ff,col2:0xffffff,debris:0xdfeaf2});return .6}}],[{at:.6,title:'Шипи міцнішають',sub:'',fn:m=>{m.bbPh=1}},{at:.25,title:'Подвійний таран!',sub:'',fn:m=>{m.bbPh=2}}],{gap:2.6,tick:true});
/* Живе дерево */
bbRig('ent',[{id:'trap',cd:7,go(m){bossAct(m,'roots',.5,.3,.4,{block:1,face:bbAng(m)});bkChase(m,2,.9,1.7,'L',{root:.8,col:0x8a5a20,debris:0x5a3a22});return 1}},
  {id:'seeds',cd:9,go(m){bossAct(m,'roots',.5,.3,.4,{block:1});for(let i=0;i<3;i++){const x=bkClampX(P.x+(i?rnd(-5,5):0)),z=bkClampZ(P.z+(i?rnd(-5,5):0));bkCircle(x,z,1.5,1.1+i*.15,'L',{col:0x6a4a20,col2:0xc0ff60,debris:0x5a3a22});timers.push({t:1.25+i*.15,fn:()=>{if(!m.dead){rootSpikes(x,z,1.3);enemyZone(x,z,1.3,5,cDmg()*.4,{col:0x3a5a20})}}})}return 1}}],
  [{at:.65,title:'Кора тріснула',sub:'Видно ядро',pose:'roots',fn:m=>{m.bbPh=1;m.bkTake=1.2}}],{gap:2.6});
/* Піщаний черв'як: б'є з-під землі, тому не стоїть на місці */
bbRig('worm',[{id:'funnel',cd:12,first:6,go(m){bbVortex(bkClampX(P.x),bkClampZ(P.z),{T:1.7,R:7,pull:3,core:2.1,tier:'M',stones:0,col:0xc8a46a,warn:.4});return 0}},
  {id:'breach',cd:11,first:9,go(m){const a=rnd(0,TAU),ux=Math.sin(a),uz=Math.cos(a),sx=bkClampX(P.x-ux*12),sz=bkClampZ(P.z-uz*12);bkLine(sx,sz,ux,uz,24,2.6,1,'M',{col:0xc8a46a,col2:0xffe0a0,debris:0xc8a46a});scoTrailFx(sx,sz,sx+ux*24,sz+uz*24,1);return 0}}],
  [{at:.55,title:'Черв’як лютує',sub:'',fn:m=>{m.bbPh=1}}],{gap:3,hold:false,when:m=>true});
/* Жирний ведмідь */
bbRig('fatBear',[{id:'hug',cd:8,max:6,go(m){const f=bbAng(m);bossAct(m,'swipe',.9,.3,.8,{block:1,face:f});bkCone(m.x,m.z,f,1.2,4.6,.9,'M',{root:.8,col:0xff6040,col2:0xffffff,debris:0x8a7a60});return 1.5}},
  {id:'roll',cd:10,min:4,go(m){const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,len=Math.min(14,d+4),ex=bkClampX(m.x+ux*len),ez=bkClampZ(m.z+uz*len);bossAct(m,'skid',.8,.4,.4,{block:1,face:Math.atan2(ux,uz)});
    bkLine(m.x,m.z,ux,uz,len,3.4,.8,'M',{col:0x8a7a60,col2:0xffe0a0,debris:0x8a7a60,kb:5,kbx:ux,kbz:uz});timers.push({t:.8,fn:()=>{if(m.dead)return;valDash(m,ex,ez,.4);timers.push({t:.45,fn:()=>{if(!m.dead)bkOpen(m,.8,'Лежить!')}})}});return 1.8}}],
  [{at:.5,title:'Лють берлоги!',sub:'',fn:m=>{m.bbPh=1}},{at:.2,title:'Останній ривок',sub:'',fn:m=>{m.bbPh=2}}],{gap:2.6});
