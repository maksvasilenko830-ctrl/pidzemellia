/* Boss Combat Bible, part 2: the titans of the second half (King, Keeper, Valdek, Sleeper, First God). */

/* ====================================================================================
   КОРОЛЬ БЕЗСМЕРТНИХ — «Трон із кісток»
   ==================================================================================== */
function kingPillars(m){if(m.kingPil)return;m.kingPil=bbPillars([[-6.5,1.5],[6.5,1.5],[0,-5.5]],[0x2a2a26,0x8a8a78],4.2,1)}
function kingRanks(m){bossAct(m,'command',.7,.6,.6,{block:1});SFX.roar();const vert=Math.random()<.5,s=Math.random()<.5?1:-1,len=vert?A.d+2:A.w+2,wid=vert?A.w+2:A.d+2,x0=vert?0:-s*(A.w/2+1),z0=vert?-s*(A.d/2+1):0,ux=vert?0:s,uz=vert?s:0;
  const g1=rnd(-wid/2+3,wid/2-3);let g2=rnd(-wid/2+3,wid/2-3);if(Math.abs(g2-g1)<4)g2=clamp(g1+(g1>0?-6:6),-wid/2+3,wid/2-3);
  bbWave(x0,z0,ux,uz,len,wid,6.5,'M',{style:'ranks',warn:1,h:2,gap:{off:g1,w:3.2},kb:3});timers.push({t:1.5,fn:()=>{if(!m.dead)bbWave(x0,z0,ux,uz,len,wid,6.5,'M',{style:'ranks',warn:.7,h:2,gap:{off:g2,w:3.2},kb:3})}})}
function kingMarkFx(T){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('rune'),color:0x50ff9a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  addFx(sp,T,(e,k)=>{if(!P)return;sp.position.set(P.x,gY(P.x,P.z)+3.2,P.z);sp.scale.setScalar(1.8-k*.8);sp.material.rotation=e.t*3;sp.material.opacity=.6+.4*Math.sin(e.t*(8+k*16))})}
function kingMark(m){bossAct(m,'point',.5,.4,.6,{block:1});kingPillars(m);const tok=bbTok(),T=2.5;
  for(let i=0;i<3;i++){const a=i/3*TAU+rnd(-.4,.4),x=bkClampX(P.x+Math.sin(a)*7),z=bkClampZ(P.z+Math.cos(a)*7);bkNode('skull',x,z,{hits:1.5,life:T+.1,name:'Череп',onBreak:()=>{tok.on=true;if(P)addText(P.x,2.8,P.z,'Мітку знято!','#a0ffc0',1.3)}})}
  kingMarkFx(T);addText(P.x,3.4,P.z,'Мітка смерті! Зламай череп або сховайся за колону','#80ffb0',1.6);
  timers.push({t:T,fn:()=>{if(m.dead||tok.on||!P||P.dead)return;if(bkCovered(m.x,m.z,P.x,P.z)){addText(P.x,2.8,P.z,'Колона захистила!','#a0ffc0',1.2);return}
    afxBolt(m.x,gY(m.x,m.z)+3,m.z,P.x,gY(P.x,P.z)+1,P.z,0x50ff9a,.35,.5,.5);if(enemyCanHit())hurtPlayer(0,bkHit('S',{}));try{bfxImpact(P.x,P.z,1.6,BFX_EL.deadking,1.3)}catch(e){}}})}
const kingSafeFx=bkNet('kingSafe',function(x,z,a,T){for(let k=1;k<=3;k++){const px=x+Math.sin(a)*k*2.4,pz=z+Math.cos(a)*k*2.4;afxSoftRing(px,pz,.9,0xffffff,T,{s0:1,s1:1.1,a:.85})}});
function kingScythe(m){const f=bbAng(m),side=Math.random()<.5?1:-1,sa=f+Math.PI-.8*side,w=1.15;bossAct(m,'swing',w,.4,1,{block:1,face:f});
  bkCone(m.x,m.z,sa+Math.PI,TAU-1.2,8.5,w,'S',{col:0x50ff9a,col2:0xd0fff0,kb:4,kbFrom:{x:m.x,z:m.z}});kingSafeFx(m.x,m.z,sa,w);SFX.swing()}
function kingExec(m){bossAct(m,'exec',1.2,5.2,1.2,{block:1});banner('Королівська страта!','Лицарі б’ють хрест-навхрест. Зламай одного — центральний удар не пройде');camShot('pull',{dur:4,inT:.6,out:1,up:8,back:7,wmax:.8});SFX.big();
  const cx=bkClampX(P.x),cz=bkClampZ(P.z),R=5.5,tok=bbTok(),rot=rnd(0,TAU),K=[];
  for(let i=0;i<4;i++){const a=rot+i*Math.PI/2+Math.PI/4,x=bkClampX(cx+Math.sin(a)*R),z=bkClampZ(cz+Math.cos(a)*R);K.push(bbGhost(m,x,z,{col:0x40e090,add:true,glow:0x50ff9a,hits:2.2,life:5,name:'Спектральний лицар',onBreak:()=>{tok.on=true}}));
    const b=rot+i*Math.PI/2+Math.PI/4+Math.PI*.75,ex=cx+Math.sin(a)*R,ez=cz+Math.cos(a)*R;lineTele(ex,ez,Math.sin(b),Math.cos(b),R*1.41,.5,4.4,0x50ff9a)}
  K.forEach((k,i)=>timers.push({t:1+i*.7,fn:()=>{if(m.dead||!k||k.dead)return;const ox=k.x,oz=k.z,dx=cx-ox,dz=cz-oz,d=Math.hypot(dx,dz)||1;bkLine(ox,oz,dx/d,dz/d,2*d,1.8,.7,'L',{col:0x50ff9a,col2:0xffffff,debris:0})}}));
  timers.push({t:2.6,fn:()=>{if(!m.dead)bkCircle(cx,cz,R,1.8,.34,{col:0x1a6a4a,col2:0xd0fff0,safe:tok})}});timers.push({t:5,fn:()=>{if(!m.dead)bkOpen(m,2,'Король відкритий!')}})}
KING.skills=[{id:'ranks',cd:[11,8],go:m=>kingRanks(m)},{id:'mark',cd:[12,9],go:m=>kingMark(m)},{id:'scythe',cd:[7,5],max:8,go:m=>kingScythe(m)},
  {id:'cleave',cd:[4,3],max:7,go(m){const a=bbAng(m);bossAct(m,'cleave',.7,.3,.8,{block:1,face:a});bkCone(m.x,m.z,a,1.4,6.5,.7,'L',{col:0x50ff9a,col2:0xd0fff0,kb:3,kbFrom:{x:m.x,z:m.z}})}}];
KING.ult=kingExec;KING.ultAt=[.55,.22];KING.phase2=null;
bbPhases('deadking',[{at:.7,title:'Броня тріскається',sub:'Король вразливіший',fn:m=>{m.bbPh=1;m.bkTake=1.15}},
  {at:.35,title:'Без обладунку!',sub:'Швидший, але менш захищений',fn:m=>{m.bbPh=2;m.p2=1;m.bkTake=1.3}}]);

/* ====================================================================================
   ХРАНИТЕЛЬ ЧАСУ — «Мить, що полює»
   ==================================================================================== */
{const wrapLog=name=>{const f=window[name];window[name]=function(...a){if(BB.boss&&BB.boss.type==='keeper'&&!BB.replaying&&!(typeof COOP!=='undefined'&&COOP.replay)&&a.length>=6){(BB.klog||(BB.klog=[])).push([name,a.slice()]);if(BB.klog.length>10)BB.klog.shift()}return f.apply(this,a)}};
  ['aoeCircle','aoeLine','aoeCone'].forEach(wrapLog)}
const keepRunesFx=bkNet('keepRunes',function(pts,T){pts.forEach(([x,z],i)=>{svxRune(x,z,1.6,0xffd070,T+i*.22,i%2?1:-1);const h=new THREE.Mesh(new THREE.PlaneGeometry(.18,1.5),bmat(0xfff0c0,.9,true));h.rotation.x=-Math.PI/2;
    addFx(h,T+i*.22,(e,k)=>{h.position.set(x,gY(x,z)+.15,z);h.rotation.z=-k*TAU})});for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1],dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz)||1;lineTele(x0,z0,dx/d,dz/d,d,.4,T,0xffe0a0)}});
function keepMarks(m){const tr=BB.trail,n=tr.length;if(n<12)return false;bossAct(m,'point',.5,.5,.6,{block:1});const pts=[tr[Math.max(0,n-16)],tr[Math.max(0,n-11)],tr[Math.max(0,n-6)],tr[n-1]].map(p=>[p[0],p[1]]);
  keepRunesFx(pts,2);pts.forEach(([x,z],i)=>bkCircle(x,z,1.9,2+i*.22,'L',{col:0xffd070,col2:0xfff0c0,debris:0}));
  if(m.bbPh>=1){const l1=lead(m.x,m.z,10,.8),l2=lead(m.x,m.z,10,1.6);[[l1.x,l1.z],[l2.x,l2.z]].forEach(([x,z],i)=>bkCircle(x,z,2.1,1.3+i*.3,'L',{col:0xffb040,col2:0xfff0c0,debris:0}))}}
function keepGhostFade(m,col){let g=null;try{g=bbGhostMesh(m.mesh,col,true)}catch(e){}if(!g)return;g.position.copy(m.mesh.position);scene.add(g);if(typeof BU_TMP!=='undefined')BU_TMP.add(g);timers.push({t:1,fn:()=>{scene.remove(g);if(typeof BU_TMP!=='undefined')BU_TMP.delete(g)}})}
function keepRewind(m){const h=m.kHist;if(!h||h.length<25)return false;const [x,z]=h[h.length-25];bossAct(m,'rewind',.5,.5,.5,{block:1});keepGhostFade(m,0xffd070);
  timers.push({t:.5,fn:()=>{if(m.dead)return;m.x=x;m.z=z;lightColumn(x,z,1.2,0xffd070,.4);bkRing(x,z,{r0:1.5,r1:16,spd:8,band:1.2,warn:.5,col:0xffd070,tier:'M',gaps:[[rnd(0,TAU),.95],[rnd(0,TAU),.95]]})}})}
const keepHasteFx=bkNet('keepHaste',function(x,z,R,T){svxRune(x,z,R,0xffc060,T,3);afxSoftRing(x,z,R,0xffe0a0,T,{s0:1,s1:1,a:.6})});
function keepHaste(m){bossAct(m,'cast',.6,.5,.5,{block:1});m.kHaste={x:m.x,z:m.z,R:6,t:6.5};keepHasteFx(m.x,m.z,6,6.5);addText(m.x,6,m.z,'Зона прискорення — виведи його звідти!','#ffe0a0',1.5)}
function keepHands(m){const a0=bbAng(m);bossAct(m,'spin',.8,.6,.7,{block:1});for(let k=0;k<2;k++){const a=a0+k*.7;[0,Math.PI].forEach(o=>bkCone(m.x,m.z,a+o,.5,11,.8+k*.45,'L',{col:0xffd070,col2:0xffffff,debris:0}))}}
function keepLoop(m){const L=(BB.klog||[]).slice(m.bbPh>=3?-3:-5);bossAct(m,'ult',1.2,4.2,1,{block:1});banner('Петля часу!','Минулі атаки повторяться — стань туди, де їх не було');darkenWorld(true,.35);camShot('pull',{dur:3.6,inT:.6,out:1,up:8,back:7,wmax:.8});SFX.big();
  BB.replaying=1;try{L.forEach(([name,a],i)=>{const b=a.slice(),o=Object.assign({},b[name==='aoeCircle'?5:8]||{},bkHit(.07),{col:0xfff0c0,col2:0xffd070,debris:0,onHit:null,root:0,poison:null}),w=1.6+i*.35;
    if(name==='aoeCircle'){b[3]=w;b[4]=0;b[5]=o}else{b[6]=w;b[7]=0;b[8]=o}window[name](...b)})}finally{BB.replaying=0}
  timers.push({t:4.2,fn:()=>{darkenWorld(false);if(!m.dead)bkOpen(m,2,'Кільця відкриті!')}})}
KEEP.skills=[{id:'marks',cd:[7,5],go:m=>keepMarks(m)},{id:'rewind',cd:[10,8],go:m=>keepRewind(m)},{id:'haste',cd:[16,12],go:m=>keepHaste(m)},{id:'hands',cd:[5,4],max:12,go:m=>keepHands(m)},
  {id:'copy',cd:[16,12],p2:1,go(m){if(m.bbPh<2)return false;bossAct(m,'cast',.5,.4,.5,{block:1});bbImprint(m,{col:0xffd070,life:6})}}];
KEEP.ult=keepLoop;KEEP.ultAt=[.55,.25];KEEP.phase2=null;
{const _o=AI.keeper;AI.keeper=function(m,dt,c){m.kT=(m.kT||0)-dt;if(m.kT<=0){m.kT=.1;(m.kHist||(m.kHist=[])).push([m.x,m.z]);if(m.kHist.length>32)m.kHist.shift()}
  const H=m.kHaste;if(H){H.t-=dt;if(H.t<=0)m.kHaste=null;else if(Math.hypot(m.x-H.x,m.z-H.z)<H.R){for(const k in m.cds)m.cds[k]-=dt*.9;if(m.gap!=null)m.gap-=dt*.8;if(Math.random()<.3)afxPuff('spark',m.x+rnd(-1,1),gY(m.x,m.z)+rnd(1,4),m.z+rnd(-1,1),.4,0xffd070,.4,{})}}
  return _o(m,dt,c)}}
bbPhases('keeper',[{at:.7,title:'Дві мітки',sub:'Хранитель б’є і туди, де ти був, і туди, куди біжиш',fn:m=>{m.bbPh=1}},
  {at:.4,title:'Відбиток',sub:'Хранитель копіює твої удари',fn:m=>{m.bbPh=2;m.p2=1}},{at:.15,title:'Коротка петля',sub:'Час тече швидше',fn:m=>{m.bbPh=3}}]);

/* ====================================================================================
   ГРАФ ВАЛЬДЕК — «Бал вампіра»
   ==================================================================================== */
const valTrailFx=bkNet('valTrail',function(x0,z0,x1,z1,T){const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz)||1;for(let s=0;s<d;s+=1.2){const x=x0+dx/d*s,z=z0+dz/d*s;afxPuff('glow',x,gY(x,z)+.3,z,.7,0xc01020,T,{vy:.2});if(Math.random()<.5)afxPuff('spark',x,gY(x,z)+.5,z,.3,0xff4050,.5,{vy:2})}});
function valDash(m,x,z,T){const sx=m.x,sz=m.z,o=new THREE.Object3D();scene.add(o);addFx(o,T,(e,k)=>{if(m.dead)return;m.x=lerp(sx,x,k);m.z=lerp(sz,z,k)})}
function valShadow(m,T){const s=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.4),new THREE.MeshBasicMaterial({map:afxTex('glow'),color:0xff1020,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.rotation.x=-Math.PI/2;
  addFx(s,T,(e,k)=>{s.position.set(m.x,gY(m.x,m.z)+.08,m.z);s.material.opacity=.75+.25*Math.sin(e.t*6)})}
function valThrusts(m){const f=bbAng(m),n=m.bbPh>=2?5:3,angs=n===5?[-.5,.5,-.25,.25,0]:[-.35,.35,0];bossAct(m,'throw',.5,1.4,.7,{block:1,face:f});
  angs.forEach((da,i)=>{const a=f+da,last=i===n-1,w=last?1.2:.5+i*.16,feint=last&&m.bbPh>=3,tok=feint?Object.assign(bbTok(),{on:true}):null;bkLine(m.x,m.z,Math.sin(a),Math.cos(a),9,1.4,w,last?'M':'L',{col:feint?0x6a2030:0xc01020,col2:0xff5060,debris:0,safe:tok});
    if(feint){const px=P.x,pz=P.z;timers.push({t:w-.3,fn:()=>{if(m.dead)return;const dx=px-m.x,dz=pz-m.z,d=Math.hypot(dx,dz)||1;bkLine(m.x,m.z,dx/d,dz/d,d+3,1.6,.45,'M',{col:0xff2030,col2:0xffffff,debris:0})}})}});SFX.swing()}
function valTrail(m){const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,len=Math.min(14,d+3),sx=m.x,sz=m.z,ex=bkClampX(sx+ux*len),ez=bkClampZ(sz+uz*len);
  bossAct(m,'spin',.45,.35,.7,{block:1,face:Math.atan2(ux,uz)});lineTele(sx,sz,ux,uz,len,1.6,.45,0xc01020);
  timers.push({t:.45,fn:()=>{if(m.dead)return;valDash(m,ex,ez,.22);bkLine(sx,sz,ux,uz,len,2.2,1.1,'M',{col:0x9a0a14,col2:0xff4050,debris:0});valTrailFx(sx,sz,ex,ez,1.1)}})}
function valDouble(m){bossAct(m,'cast',.5,.4,.5,{block:1});const x=bkClampX(2*P.x-m.x),z=bkClampZ(2*P.z-m.z),T=7.5;
  const g=bbGhost(m,x,z,{col:0x2a0610,glow:0xff2030,hits:2,life:T,name:'Двійник у дзеркалі'});valShadow(m,T);if(!g)return;let k=0;
  const step=()=>{if(g.dead||m.dead||!P||k>2)return;k++;const aa=Math.atan2(P.x-g.x,P.z-g.z);if(g.mesh)g.mesh.rotation.y=aa;[-.3,.3].forEach((da,i)=>bkLine(g.x,g.z,Math.sin(aa+da),Math.cos(aa+da),9,1.3,.7+i*.25,'L',{col:0x7a0a14,col2:0xff4050,debris:0}));timers.push({t:2.4,fn:step})};timers.push({t:1,fn:step})}
function valWaltz(m){bossAct(m,'ult',1.2,4.8,1.4,{block:1});banner('Кривавий вальс!','Чотири ривки хрестом — між ними короткі вікна');camShot('pull',{dur:4,inT:.6,out:1,up:8,back:7,wmax:.8});SFX.big();if(m.bbPh>=1)timers.push({t:.3,fn:()=>{if(!m.dead)valShadow(m,5)}});
  for(let i=0;i<4;i++)timers.push({t:.9+i*1.05,fn:()=>{if(m.dead||!P)return;const a=(i%2?Math.PI/2:0)+(i>=2?Math.PI:0)+rnd(-.2,.2),ux=Math.sin(a),uz=Math.cos(a),sx=bkClampX(P.x-ux*12),sz=bkClampZ(P.z-uz*12);
    bkLine(sx,sz,ux,uz,24,2.6,.75,.09,{col:0xc01020,col2:0xff6070,debris:0});timers.push({t:.75,fn:()=>{if(m.dead)return;const ex=bkClampX(sx+ux*24),ez=bkClampZ(sz+uz*24);valTrailFx(m.x,m.z,ex,ez,.6);m.x=ex;m.z=ez}})}});
  timers.push({t:5.2,fn:()=>{if(!m.dead)bkOpen(m,2.2,'Уклін — бий!')}})}
VALD.skills=[{id:'thrust',cd:[4.5,3.5],max:10,go:m=>valThrusts(m)},{id:'trail',cd:[7,5],go:m=>valTrail(m)},{id:'double',cd:[15,10],go:m=>valDouble(m)},
  VALD.skills.find(s=>s.id==='swarm')||VALD.skills.find(s=>s.id==='drain')].filter(Boolean);
VALD.ult=valWaltz;VALD.ultAt=[.55,.22];VALD.phase2=null;
bbPhases('valdek',[{at:.7,title:'Дзеркальні клони',sub:'Справжній граф — той, що з червоною тінню',fn:m=>{m.bbPh=1;m.cds.double=1}},
  {at:.35,title:'Дві рапіри!',sub:'Віяло з п’яти уколів',pose:'transform',fn:m=>{m.bbPh=2;m.p2=1}},{at:.15,title:'Фальшивий крок',sub:'Останній укол може бути обманкою',fn:m=>{m.bbPh=3}}]);

/* ====================================================================================
   ТОЙ, ЩО СПИТЬ ПІД СВІТОМ — «Сон фундаменту»
   ==================================================================================== */
const slpHandFx=bkNet('slpHand',function(x,z,a,gapA,R,T){for(let f=0;f<5;f++){const fa=a+(f/4-.5)*1.7;if(Math.abs(Math.atan2(Math.sin(fa-gapA),Math.cos(fa-gapA)))<.2)continue;const ux=Math.sin(fa),uz=Math.cos(fa);
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(1.6,R),new THREE.MeshBasicMaterial({map:afxTex('cloud'),color:0x05020a,transparent:true,opacity:0,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.rotation.z=-fa;
    addFx(sh,T,(e,k)=>{const d=R*.5*(1+(1-k)*.3);sh.position.set(x+ux*d,gY(x+ux*d,z+uz*d)+.1,z+uz*d);sh.material.opacity=.85*Math.min(1,k*2)})}
  for(let k=1;k<=4;k++){const px=x+Math.sin(gapA)*k*3,pz=z+Math.cos(gapA)*k*3;afxSoftRing(px,pz,.8,0xffffff,T,{s0:1,s1:1.1,a:.9})}});
function slpCover(m){if(m.slpCov)return;m.slpCov=1;const pts=[];for(let i=0;i<4;i++){const a=i/4*TAU+rnd(-.3,.3),r=rnd(6,9);pts.push([bkClampX(m.x+Math.sin(a)*r),bkClampZ(m.z+Math.cos(a)*r)])}
  pts.forEach(([x,z])=>{const ob={x,z,r:1.1};A.obst.push(ob);BK.cover.push(ob);world.add(bbRock(x,z,1.2,[0x1e1428,0x5a4a70]))})}
function slpPulse(m){bossAct(m,'cast',.8,1.6,.8,{block:1});slpCover(m);const x=m.x,z=m.z;
  bkRing(x,z,{r0:2,r1:24,spd:5,band:1,warn:.6,col:0x6a40b0,tier:.05,gaps:[[rnd(0,TAU),1.1],[rnd(0,TAU),1.1],[rnd(0,TAU),1.1]]});
  timers.push({t:.8,fn:()=>{if(!m.dead)bkRing(x,z,{r0:2,r1:24,spd:7,band:1,warn:.3,col:0x8a60d0,tier:.05,gaps:[[rnd(0,TAU),1],[rnd(0,TAU),1]]})}});
  timers.push({t:1.7,fn:()=>{if(!m.dead)bkRing(x,z,{r0:2,r1:26,spd:11,band:1.5,warn:.5,col:0xd0a0ff,tier:'M',h:2})}})}
function slpHand(m){bossAct(m,'gaze',.6,1,.7,{block:1});const a=bbAng(m),W=.9,gapA=a+rnd(-.4,.4),R=15,g=.15;slpHandFx(m.x,m.z,a,gapA,R,1.4);
  const lo=a-W,hi=a+W,c1=(lo+gapA-g)/2,s1=(gapA-g)-lo,c2=(gapA+g+hi)/2,s2=hi-(gapA+g);if(s1>.05)bkCone(m.x,m.z,c1,s1,R,1.4,'S',{col:0x4a2a80,col2:0xb080ff,debris:0x1a1024});if(s2>.05)bkCone(m.x,m.z,c2,s2,R,1.4,'S',{col:0x4a2a80,col2:0xb080ff,debris:0x1a1024})}
function slpCollapse(m){bossAct(m,'cast',.5,.6,.5,{block:1});const n=m.bbPh>=3?4:3;for(let i=0;i<n;i++){const x=bkClampX(P.x+(i?rnd(-6,6):0)),z=bkClampZ(P.z+(i?rnd(-6,6):0));fxDecal(x,z,6,crackTex(),0xb080ff,.8);
  bkCircle(x,z,2.8,1.4,'M',{col:0x6a40b0,col2:0xd0a0ff,debris:0x2a2030});timers.push({t:1.45,fn:()=>{if(!m.dead)enemyZone(x,z,2.3,3,cDmg()*.4,{col:0x0a0510})}})}}
function slpWake(m){bossAct(m,'cast',1,6.8,1.2,{block:1});banner('Пробудження!','Три пульси. Між ними зламай три печатки — кожна слабшає хвилю');darkenWorld(true,.25);camShot('pull',{dur:4.5,inT:.6,out:1,up:9,back:8,wmax:.85});SFX.big();
  let broken=0;for(let i=0;i<3;i++){const a=i/3*TAU+rnd(-.5,.5),x=bkClampX(m.x+Math.sin(a)*9),z=bkClampZ(m.z+Math.cos(a)*9);bkNode('seal',x,z,{hits:2.2,life:6.6,name:'Печатка',onBreak:()=>{broken++}})}
  for(let i=0;i<3;i++)timers.push({t:1.4+i*2,fn:()=>{if(m.dead)return;const t=.13*(1-broken*.32);if(t>.02)bkRing(m.x,m.z,{r0:2,r1:26,spd:9,band:1.4,warn:.6,col:0xb080ff,tier:t,gaps:[[rnd(0,TAU),.8]]})}});
  timers.push({t:7,fn:()=>{darkenWorld(false);if(m.dead)return;if(broken>=3)bkOpen(m,3.5,'Ядро відкрите!');else bkOpen(m,1.2,'Відкритий!')}})}
SLEEP.skills=[{id:'pulse',cd:[8,6],go:m=>slpPulse(m)},{id:'hand',cd:[7,4.5],go:m=>slpHand(m)},{id:'collapse',cd:[6,4.5],go:m=>slpCollapse(m)},
  SLEEP.skills.find(s=>s.id==='gaze')||SLEEP.skills[0]].filter(Boolean);
SLEEP.ult=slpWake;SLEEP.ultAt=[.55,.25];SLEEP.phase2=null;
bbPhases('sleeper',[{at:.7,title:'Руки з-під світу',sub:'Руки б’ють частіше',fn:m=>{m.bbPh=1;m.p2=1}},
  {at:.4,title:'Арена змінюється',sub:'Краї провалюються в темряву',fn:m=>{m.bbPh=2;for(let i=0;i<2;i++){const x=(i?1:-1)*(A.w/2-3),z=rnd(-A.d/4,A.d/4);for(let k=0;k<4;k++)timers.push({t:k*9,fn:()=>{if(!m.dead)enemyZone(x,z,4,9.2,cDmg()*.5,{col:0x0a0514})}})}}},
  {at:.15,title:'Швидкий ритм',sub:'Сон закінчується',fn:m=>{m.bbPh=3}}]);

/* ====================================================================================
   ПЕРШИЙ БОГ — «Нуль перед світом»: аксіоми, стирання, відбиток, нульовий цикл
   ==================================================================================== */
const _bbSym={};function bbSymTex(kind){if(_bbSym[kind])return _bbSym[kind];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.strokeStyle='#fff';g.lineWidth=12;g.shadowColor='#fff';g.shadowBlur=14;g.beginPath();
  if(kind==='circle')g.arc(64,64,40,0,TAU);else if(kind==='line'){g.moveTo(20,64);g.lineTo(108,64)}else{g.moveTo(64,18);g.lineTo(108,100);g.lineTo(20,100);g.closePath()}g.stroke();const t=new THREE.CanvasTexture(c);_bbSym[kind]=t;return t}
const godSymFx=bkNet('godSym',function(x,z,kind,T){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:bbSymTex(kind),color:0xff4030,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  addFx(sp,T,(e,k)=>{sp.position.set(x,gY(x,z)+6+Math.sin(e.t*4)*.2,z);sp.scale.setScalar(3+k*.8);sp.material.opacity=Math.min(1,e.t*5)*(1-Math.max(0,k-.85)/.15)})});
function godAxiom(m){const kind=pick(['circle','line','triangle']),x=m.x,z=m.z;godSymFx(x,z,kind,1.2);godSymFx(P.x,P.z,kind,1.2);m.busy=1.6;
  timers.push({t:1.2,fn:()=>{if(m.dead||!P)return;if(kind==='circle')bkRing(x,z,{r0:2.5,r1:26,spd:9,band:1.4,warn:.3,col:0xff3020,tier:'M',gaps:[[rnd(0,TAU),.8],[rnd(0,TAU),.8]]});
    else if(kind==='line'){const vert=Math.random()<.5;for(let i=-1;i<=1;i++){if(vert){const lx=bkClampX(P.x+i*4.5);bkLine(lx,-A.d/2,0,1,A.d,2.2,.5,'M',{col:0xff3020,col2:0xffa060,debris:0})}else{const lz=bkClampZ(P.z+i*4.5);bkLine(-A.w/2,lz,1,0,A.w,2.2,.5,'M',{col:0xff3020,col2:0xffa060,debris:0})}}}
    else bkCone(x,z,Math.atan2(P.x-x,P.z-z),1.1,22,.5,'M',{col:0xff3020,col2:0xffa060,debris:0})}})}
function godErase(m){const a=rnd(0,Math.PI),ux=Math.sin(a),uz=Math.cos(a),W=6,L=30,sx=P.x-ux*L/2,sz=P.z-uz*L/2;m.busy=1.8;
  for(const s of [-1,1])lineTele(sx+uz*s*W/2,sz-ux*s*W/2,ux,uz,L,.35,1.6,0xff1010);bkLine(sx,sz,ux,uz,L,W,1.6,'S',{col:0x400404,col2:0xff4020,debris:0})}
function godNull(m){bossAct(m,'phase',0,4.6,.4,{block:1});banner('Нульовий цикл!','Три сегменти арени гаснуть по черзі — переходь у той, що вже згас');darkenWorld(true,.3);
  const seq=[0,1,2,3].sort(()=>Math.random()-.5).slice(0,3);bkSectors(0,0,Math.max(A.w,A.d)*.8,4,seq,1.3,1.1,.12,{col:0xff2010,col2:0xffa060,debris:0});
  timers.push({t:4.6,fn:()=>{darkenWorld(false);if(!m.dead&&!m.finalOn){m.untarget=false;bkOpen(m,2.5,'Перший Бог відкритий!')}}})}
GOD.skills.push({id:'axiom',cd:[9,7],go(m){if(m.finalOn)return false;godAxiom(m)}},{id:'erase',cd:[12,9],go(m){if(m.phase<2||m.finalOn)return false;godErase(m)}},
  {id:'imprint',cd:[18,14],go(m){if(m.phase<2||m.finalOn)return false;bbImprint(m,{col:0xff5030,life:6});m.busy=.8}},{id:'null',cd:[30,26],go(m){if(m.phase<3||m.finalOn||m.vuln>0)return false;godNull(m)}});
