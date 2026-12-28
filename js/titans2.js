/* =====================================================================
   TITANS (part 2): the King of the Undying, the Keeper of Time, Count
   Valdek, the One Who Sleeps Beneath the World — and the secret boss of
   the Heart of the Earth, the First God, with its rewards.
   ===================================================================== */

/* =====================================================================
   6. KING OF THE UNDYING — a skeleton king who rises again
   ===================================================================== */
function buildDeadKing(){return giantRig({s:2.65,dcol:0xff2030,dress(g,u){const bn=TM('kbone',0xd8ccb0,{r:.75}),ar=TM('karm',0x16141a,{r:.3,m:.8,env:.6}),rd=TG(0xff2030,2),gd=TM('kgold',0xc89a40,{r:.3,m:.85,env:.8});const armor=[];
  const plate=(par,mesh)=>{par.add(mesh);armor.push(mesh);return mesh};
  u.hips.add(MS(sculptBox(.42,.18,.26,()=>{}),bn));plate(u.hips,MS(lathe('kskirt',[[.3,.05],[.38,-.15],[.46,-.5],[0,-.5]],12),ar,0,0,0));
  for(let i=0;i<4;i++)u.spine.add(MS(cyl(.06,.07,.09,8),bn,0,.04+i*.1,-.02));
  for(let i=0;i<5;i++){const r=MS(tor(.25-i*.015,.03,Math.PI*1.35,5,14),bn,0,-.08+i*.08,0);r.rotation.set(Math.PI/2,0,-Math.PI*.17);u.chest.add(r)}
  plate(u.chest,MS(sculptBox(.62,.3,.34,(v,hx,hy,hz)=>{if(v.z>0)v.z+=.04*(1-Math.abs(v.x)/hx)}),ar,0,.22,0));plate(u.chest,MS(new THREE.CircleGeometry(.09,16),gd,0,.22,.18));
  for(let i=0;i<6;i++)u.chest.add(at(new THREE.Mesh(box(.015,.16,.015),rd),rnd(-.18,.18),rnd(-.1,.15),rnd(-.05,.12),0,0,rnd(-1,1)));
  const hd=u.head;hd.add(MS(sph(.17,14),bn,0,.08,0,1,1.1,1.08),MS(sculptBox(.2,.08,.16,()=>{}),bn,0,-.07,.05));[-1,1].forEach(s=>{hd.add(MS(sph(.05,8),TM('dk',0x050505),s*.06,.09,.14),MS(sph(.03,6),TG(0xff2030,3),s*.06,.09,.16))});
  const crown=new THREE.Group();crown.add(MS(tor(.17,.025,TAU,5,20),gd,0,0,0,Math.PI/2));for(let k=0;k<7;k++){const a=k/7*TAU;if(k===3)continue;crown.add(MS(cone(.03,k%2?.14:.22,4),gd,Math.cos(a)*.17,.08,Math.sin(a)*.17))}crown.position.set(0,.24,0);crown.rotation.z=.12;hd.add(crown);u.crown=crown;
  [[u.shL,-1],[u.shR,1]].forEach(([a,s])=>{plate(a,MS(dome(.17,12),ar,0,.04,0,1.3,.85,1.2));plate(a,MS(cone(.05,.28,5),ar,s*.08,.18,0,0,0,-s*.5));a.add(MS(cyl(.04,.035,.5,6),bn,0,-.26,0))});
  [u.elL,u.elR].forEach(e=>{e.add(MS(cyl(.035,.03,.45,6),bn,0,-.23,0));plate(e,MS(cyl(.08,.07,.28,8),ar,0,-.22,0))});[u.haL,u.haR].forEach(h=>plate(h,MS(box(.12,.12,.1),ar,0,-.04,0)));
  [u.thL,u.thR].forEach(t=>{t.add(MS(cyl(.05,.045,.46,6),bn,0,-.23,0));plate(t,MS(cyl(.1,.09,.3,8),ar,0,-.2,.02))});[u.knL,u.knR].forEach(k=>{k.add(MS(cyl(.045,.04,.44,6),bn,0,-.22,0));plate(k,MS(cyl(.09,.08,.32,8),ar,0,-.24,.01))});
  [u.ftL,u.ftR].forEach(f=>plate(f,MS(box(.14,.08,.3),ar,0,-.02,.06)));
  const sw=grp(MS(cyl(.03,.03,.3,6),TM('kgrip',0x2a1a10),0,-.08,0),MS(box(.36,.05,.06),gd,0,.06,0),MS(sculptBox(.14,1.9,.04,(v,hx,hy)=>{const k=(v.y+hy)/(2*hy);if(k>.85)v.x*=(1-k)/.15;v.y+=hy}),TM('ksw',0x1a181e,{r:.25,m:.85,env:.8}),0,.08,0));
  for(let i=0;i<5;i++)sw.add(MS(box(.04,.08,.05),rd,0,.4+i*.3,0));sw.rotation.x=Math.PI/2;u.haR.add(sw);u.sword=sw;
  const cape=J(u.chest,0,.36,-.2);u.cape=[];let prev=cape;for(let i=0;i<4;i++){const s=J(prev,0,i?-.3:0,0);s.add(MS(new THREE.PlaneGeometry(.7-i*.02,.32),DBL(0x3a0610),0,-.15,0));u.cape.push(s);prev=s}u.armor=armor}})}
MOB.deadking=titanDef({build:buildDeadKing,name:'Король Безсмертних',spd:3.5,r:2.1,rng:5,ai:'deadking',introT:3.8,col:0xff2030,stageHp:1.1,cam:{dur:4.6,R:17,H:6,lookH:5.5,orbitAt:1.8,spd:.3}});
TINTRO.deadking=(m,dt,ti,k)=>{m.y=-(1-sstep(k*1.25))*7;if(k<.85){shake(.06);if(Math.random()<.7)dustPuff(m.x+rnd(-3,3),m.z+rnd(-3,3),3,0x3a3a3a,1.4)}if(Math.random()<.5)emit(m.x+rnd(-2,2),gY(m.x,m.z)+rnd(0,3),m.z+rnd(-2,2),{col:0xff2030,spd:.5,up:2,life:.6,size:.4});
  if(ti>2.8&&!m.roared){m.roared=1;SFX.roar();shockwave(m.x,m.z,9,0xff2030,.7);shake(.5);for(let i=0;i<8;i++){const a=i/8*TAU;lightColumn(m.x+Math.cos(a)*6,m.z+Math.sin(a)*6,.6,0xff2030,.5)}}};
function kingCol(m){return m.p2?0xff4020:0xc02040}
function spectralRow(z0,dir,gapX,gw,spd,dmg){const g=new THREE.Group(),bm=TR(0x80ffa0,.5);for(let x=-A.w/2;x<A.w/2;x+=1.6){if(Math.abs(x-gapX)<gw/2)continue;const s=grp(MS(sph(.18,8),bm,0,1.6,0),MS(cyl(.12,.16,.8,6),bm,0,1.05,0),MS(box(.04,1,.04),bm,.25,1.2,.2));s.position.x=x;g.add(s)}
  const L=A.d+2;let hit=false;lineTele(gapX,z0,0,dir,1,gw,.01,0x80ffa0);addFx(g,L/spd,(e,k)=>{const z=z0+dir*k*L;g.position.set(0,gY(0,z),z);g.children.forEach((s,i)=>s.position.y=Math.abs(Math.sin(e.t*8+i))*.15);
    if(!hit&&enemyCanHit()&&Math.abs(P.z-z)<1&&Math.abs(P.x-gapX)>gw/2-.2){hit=true;hurtPlayer(dmg,{kbx:0,kbz:dir,kb:5})}if(Math.random()<.5)emit(rnd(-A.w/2,A.w/2),gY(0,z)+.4,z,{col:0x80ffa0,spd:.5,up:1,life:.5,size:.4})})}
const KING={gap:1,ultAt:[.6,.25],skills:[
  {id:'cleave',cd:[3.6,2.8],max:7,go(m,c){bossAct(m,'cleave',.6,.2,.5,{block:1,face:facing(m,c)});aoeCone(m.x,m.z,c.ux,c.uz,2.1,6.5,.65,m.dmg*1.5,{col:kingCol(m),col2:0xff6060,debris:0x3a3a3a});SFX.swing()}},
  {id:'grave',cd:[6,4.5],go(m,c){const f=facing(m,c);bossAct(m,'swing',.8,.25,.5,{block:1,face:f});const n=m.p2?3:1;for(let i=0;i<n;i++){const a=f+(n>1?(i-1)*.45:0);movingWave(m.x+Math.sin(a)*2,m.z+Math.cos(a)*2,Math.sin(a),Math.cos(a),26,3.2,15,m.dmg*1.5,kingCol(m),{warn:.8,h:2.4,pc:0xff6060,hit:{slow:1.2}})}}},
  {id:'curse',cd:[12,10],go(m,c){bossAct(m,'point',.5,.6,.4,{block:1,face:facing(m,c)});banner('Прокляття смерті!','Знак слідує за тобою — коли застигне, тікай з нього');const col=0xff2030;
    const ring=new THREE.Mesh(new THREE.RingGeometry(2.6,2.9,48),bmat(col,.85,true)),disc=new THREE.Mesh(new THREE.CircleGeometry(2.6,48),bmat(col,.18,true));[ring,disc].forEach(q=>q.rotation.x=-Math.PI/2);const gp=grp(ring,disc);let lx=P.x,lz=P.z;
    addFx(gp,3.4,(e,k)=>{if(e.t<2.4){lx=P.x;lz=P.z}gp.position.set(lx,gY(lx,lz)+.15,lz);disc.material.opacity=.15+(e.t>2.4?.5:k*.2);ring.rotation.z+=.05});
    timers.push({t:3.4,fn:()=>{if(m.dead)return;shockwave(lx,lz,3,col,.5);emit(lx,gY(lx,lz)+.5,lz,{n:40,col,col2:0x200000,spd:5,up:3,life:.7,size:.6});if(hitsPlayer(lx,lz,2.8))hurtPlayer(m.dmg*2,{poison:{dps:cDmg()*.6,t:4}})}})}},
  {id:'exec',cd:[9,7],go(m,c){bossAct(m,'exec',1.3,.3,.7,{block:1,face:facing(m,c)});banner('Королівська страта!','Хрест на землі — тікай з нього');const x=P.x,z=P.z,col=kingCol(m);aoeLine(x-15,z,1,0,30,3,1.4,m.dmg*2.2,{col,debris:0x3a3a3a});aoeLine(x,z-15,0,1,30,3,1.4,m.dmg*2.2,{col,debris:0x3a3a3a});
    timers.push({t:1.4,fn:()=>{shake(.5);lightColumn(x,z,2,col,.6)}})}},
  {id:'command',cd:[16,13],go(m,c){bossAct(m,'command',.8,.8,.5,{block:1});banner('Королівський наказ!','Мертві встають');SFX.roar();for(let i=0;i<5;i++){const a=i/5*TAU,x=clamp(m.x+Math.cos(a)*5,-A.w/2+1,A.w/2-1),z=clamp(m.z+Math.sin(a)*5,-A.d/2+1,A.d/2-1);
    timers.push({t:.6+i*.12,fn:()=>{if(m.dead)return;dustPuff(x,z,10,0x3a3a2a,1.2);lightColumn(x,z,.6,0x60ff80,.4);spawnMob(i<3?'dkSkel':'dkArcher',x,z)}})}}}],
  phase2(m){bossAct(m,'roar',.5,2,.5,{block:1});banner('Король зриває обладунки!','Його кістки палають червоним');SFX.roar();shake(.6);const u=m.mesh.userData;detachParts(u.armor.filter((p,i)=>i%3!==0),0xff2030);u.sword.children.slice(3).forEach(q=>q.material=TG(0xff4020,2.6));shotFocus(m,{lookH:6,zoom:3,dur:2.4,pri:2})},
  ult(m){bossAct(m,'command',.8,6.4,.6,{block:1});banner('Армія мертвих!','Ряди примарних воїнів марширують через арену — шукай прорив у строю');SFX.roar();camShot('pull',{dur:5,inT:.6,out:1,up:8,back:7,wmax:.8});
    for(let i=0;i<4;i++){const gx=rnd(-A.w/2+5,A.w/2-5),dir=i%2?-1:1,z0=dir>0?-A.d/2-1:A.d/2+1;timers.push({t:.8+i*1.5,fn:()=>{if(m.dead)return;lineTele(gx,z0,0,dir,A.d+2,3.6,1.2,0xffffff);timers.push({t:1.2,fn:()=>{if(!m.dead)spectralRow(z0,dir,gx,3.6,8,m.dmg*1.8)}})}})}}};
AI.deadking=function(m,dt,c){if(m.reviving){actTick(m,dt);return}if(brain(m,dt,c,KING))return;if(c.d>4.5)moveMob(m,c.ux,c.uz,c.sp*(m.p2?1.25:1)*(m.revived?1.15:1),dt)};
{const _km=killMob;killMob=function(m,silent){if(m&&m.type==='deadking'&&!silent&&!m.revived&&!m.dead){m.revived=1;m.hp=m.maxHp*.35;m.untarget=true;m.reviving=1;m.act=null;m.actQ=null;bossAct(m,'dead',0,3.4,.6,{block:1});
    banner('Король впав…','…але мертві не вмирають двічі');SFX.die();timers.push({t:3.4,fn:()=>{if(!m.dead){m.untarget=false;m.reviving=0;banner('Відродження!','Король Безсмертних повертається сильнішим');SFX.roar();shockwave(m.x,m.z,10,0xff2030,.7);shake(.6);m.dmg*=1.15;for(let i=0;i<6;i++){const a=i/6*TAU;lightColumn(m.x+Math.cos(a)*5,m.z+Math.sin(a)*5,.7,0xff2030,.5)}}}});return}
  return _km(m,silent)}}
TPOSE.deadking=(m,dt)=>{const a=AP(m),u=m.mesh.userData,t=performance.now()/1000,T={};
  if(m.intro>0){T.crouch=.8;T.lean=.4;T.sRx=-.3}
  else if(a.n==='dead'){const k=a.ph==='a'?a.k:1;if(k<.6){T.crouch=1;T.lean=.8;T.sLx=T.sRx=.4;T.hx=.6}else{const r=(k-.6)/.4;T.crouch=1-r;T.lean=.8-r;T.sRx=-2.4*r;T.hx=-.5*r}}
  else if(a.n==='cleave'||a.n==='swing'){if(a.ph==='w'){T.sRx=-2.6;T.sRz=.6;T.twist=.5;T.lean=-.15}else{T.sRx=.3;T.sRz=-.2;T.twist=-.4;T.lean=.35;T.crouch=.3}}
  else if(a.n==='exec'){if(a.ph==='w'){T.sRx=T.sLx=-3;T.eR=T.eL=-.3;T.hx=-.3}else{T.sRx=T.sLx=.2;T.lean=.6;T.crouch=.6}}
  else if(a.n==='point'){T.sLx=-1.6;T.eL=-.1}else if(a.n==='command'){T.sRx=-2.9;T.eR=-.1;T.hx=-.35}else if(a.n==='roar'){T.lean=-.35;T.hx=-.5;T.sLz=-1;T.sRz=1}
  poseGiant(m,dt,T);u.cape.forEach((s,i)=>{s.rotation.x=.12+Math.sin(t*2.1+i*.6)*.08+(m.moving?.2:0)});if(m.p2&&Math.random()<.4){const p=u.chest.getWorldPosition(_wq);emit(p.x+rnd(-1,1),p.y+rnd(-1,1.4),p.z+rnd(-1,1),{col:0xff3020,spd:.3,up:1.5,life:.5,size:.3})}};

/* =====================================================================
   7. KEEPER OF TIME — clockwork chest, hands around the head, a glass mask
   ===================================================================== */
function buildKeeper(scale=2.5,echo){return giantRig({s:scale,dcol:0x60c0ff,dress(g,u){const br=echo?TR(0x6080ff,.4):TM('kbr',0x9a7a3a,{r:.3,m:.85,env:.8}),stl=echo?TR(0x80a0ff,.4):TM('kst',0x5a5a66,{r:.3,m:.9,env:.8}),dk=TM('kdk',0x14121a,{r:.6});
  u.hips.add(MS(lathe('kcoat',[[.26,.08],[.34,-.1],[.44,-.55],[.5,-.85],[0,-.85]],14),echo?TR(0x4050a0,.35):TM('kcoat',0x1e1a2e,{r:.8}),0,0,0));u.spine.add(MS(limbGeo(new V3(0,0,0),new V3(0,.42,0),.24,.3,.08,10),stl));
  const ch=u.chest;ch.add(MS(sculptBox(.66,.46,.38,(v,hx,hy,hz)=>{if(v.z>.1&&Math.abs(v.x)<hx*.6&&Math.abs(v.y)<hy*.7)v.z-=.12}),br,0,.08,0));
  u.gears=[];[[0,.1,.13,.13],[-.12,.0,.11,.08],[.13,.18,.1,.07]].forEach(([x,y,z,r])=>{const gr=tmGear(r,0xd8a840);gr.position.set(x,y,z);gr.scale.setScalar(1);ch.add(gr);u.gears.push(gr)});
  const face=MS(new THREE.CircleGeometry(.12,24),brMat('kface',()=>new THREE.MeshStandardMaterial({map:clockTex(),roughness:.5,emissive:0x203050,emissiveIntensity:.3})),0,.08,.2);ch.add(face);
  const hd=u.head;hd.add(MS(sph(.18,14),stl,0,.06,0,1,1.1,1),MS(sph(.17,14,),brMat('kmask',()=>new THREE.MeshStandardMaterial({color:0xcfefff,transparent:true,opacity:.35,roughness:.05,metalness:.2,envMap:ENVTEX})),0,.06,.05,1,1.1,.9));
  [-1,1].forEach(s=>hd.add(MS(sph(.035,6),TG(0x60c0ff,3),s*.06,.08,.13)));hd.add(MS(new THREE.PlaneGeometry(.22,.26),brMat('kcrack',()=>new THREE.MeshBasicMaterial({map:crackTex(),color:0xffffff,transparent:true,opacity:.7,depthWrite:false})),0,.06,.21));
  const halo=J(hd,0,.08,-.05);const ring=MS(tor(.42,.018,TAU,4,40),br,0,0,0);halo.add(ring);for(let k=0;k<12;k++){const a=k/12*TAU;halo.add(MS(box(.035,.08,.02),br,Math.cos(a)*.42,Math.sin(a)*.42,0,0,0,a))}
  const h1=J(halo),h2=J(halo);h1.add(MS(box(.04,.55,.02),stl,0,.27,.02));h2.add(MS(box(.03,.75,.02),TG(0x60c0ff,1.6),0,.37,.03));u.halo=halo;u.hands=[h1,h2];
  [[u.shL,-1],[u.shR,1]].forEach(([a,s])=>{a.add(MS(dome(.16,12),br,0,.03,0,1.25,.85,1.15));a.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.52,.02),.09,.08,.1,8),stl))});
  [u.elL,u.elR].forEach(e=>e.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.46,.02),.085,.075,.08,8),br)));[u.haL,u.haR].forEach(h=>h.add(MS(box(.11,.12,.08),stl,0,-.05,0)));
  [u.thL,u.thR].forEach(t=>t.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.47,.02),.11,.09,.1,8),stl)));[u.knL,u.knR].forEach(k=>k.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.44,0),.09,.08,.06,8),br)));[u.ftL,u.ftR].forEach(f=>f.add(MS(box(.14,.08,.28),stl,0,-.02,.06)));
  const st=grp(MS(cyl(.025,.025,2.4,6),br,0,.5,0),MS(tor(.16,.02,TAU,4,16),br,0,1.75,0));const pend=J(st,0,1.75,0);pend.add(MS(cyl(.01,.01,.55,4),stl,0,-.28,0),MS(sculptBox(.5,.12,.04,(v,hx)=>{v.y+=Math.abs(v.x)/hx*.1}),TG(0x60c0ff,1.4),0,-.6,0));u.pend=pend;st.rotation.x=.15;u.haR.add(st)}})}
MOB.keeper=titanDef({build:()=>buildKeeper(2.5),name:'Хранитель Часу',spd:3.3,r:2,rng:4,ai:'keeper',introT:3.8,col:0x60c0ff,stageHp:1.15,cam:{dur:4.6,R:17,H:6,lookH:5.5,orbitAt:1.8,spd:.3}});
MOB.keeperEcho={build:()=>buildKeeper(1.9,1),name:'Відлуння часу',hp:1,dmg:1.2,spd:3,r:1.4,ai:'skills',sk:['rain','beam','blink'],col:0x80b0ff,style:'range',cd:2.5,gold:10};
TPOSE.keeperEcho=(m,dt)=>{const a=m.castT>0?{sRx:-1.8,sLx:-1.8}:{};poseGiant(m,dt,a);const u=m.mesh.userData;u.halo.rotation.z+=dt*.5};
TINTRO.keeper=(m,dt,ti,k)=>{m.mesh.visible=Math.random()<k+.2;if(Math.random()<.9){const a=rnd(0,TAU),r=rnd(2,7);emit(m.x+Math.cos(a)*r,gY(m.x,m.z)+rnd(0,4),m.z+Math.sin(a)*r,{col:pick([0x60c0ff,0xc0a0ff]),spd:0,dx:-Math.cos(a)*r,dz:-Math.sin(a)*r,life:.6,size:.4})}
  if(ti>2.8&&!m.roared){m.roared=1;m.mesh.visible=true;SFX.big();shockwave(m.x,m.z,10,0x60c0ff,.7);decal(m.x,m.z,12,clockTex(),0xffffff,.0);shake(.4)}};
function recordPat(m,list){m.pat=list}
function futureCircles(m,pts,delay,col=0x60c0ff){pts.forEach(p=>{const x=clamp(p.x,-A.w/2+1,A.w/2-1),z=clamp(p.z,-A.d/2+1,A.d/2-1);aoeCircle(x,z,p.r||2.4,delay,m.dmg*1.4,{col,col2:0xffffff,debris:0,onHit:(x,z)=>{lightColumn(x,z,1.4,col,.4);shockwave(x,z,2.6,col,.4)}});
  const gh=new THREE.Mesh(new THREE.CylinderGeometry(.6,.9,3,10),TR(col,.25));addFx(gh,delay,(e,k)=>{gh.position.set(x,gY(x,z)+1.5,z);gh.material.opacity=.1+k*.3;gh.rotation.y+=.05})})}
const KEEP={gap:1,ultAt:[.6,.25],skills:[
  {id:'stop',cd:[14,11],go(m,c){bossAct(m,'point',.4,1.7,.5,{block:1,face:facing(m,c)});const x=P.x,z=P.z,R=3.6;banner('Зупинка часу!','Вийди з кола циферблата');
    const d=decal(x,z,R*2,clockTex(),0xffffff,.0,0),ring=new THREE.Mesh(new THREE.RingGeometry(R-.2,R,48),bmat(0x60c0ff,.9,true));ring.rotation.x=-Math.PI/2;ring.position.set(x,gY(x,z)+.15,z);world.add(ring);
    addFx(new THREE.Object3D(),1.7,(e,k)=>{d.material.opacity=.25+k*.5;d.rotation.z=-k*TAU});recordPat(m,[{x,z,r:R}]);
    timers.push({t:1.7,fn:()=>{world.remove(ring);world.remove(d);if(m.dead)return;flash(x,z,0x60c0ff,4);if(enemyCanHit()&&Math.hypot(P.x-x,P.z-z)<R){P.rootT=Math.max(P.rootT,1.1);addText(P.x,3,P.z,'Час зупинено!','#80d0ff',1.4);emit(P.x,gY(P.x,P.z)+1,P.z,{n:30,col:0x80d0ff,spd:2,up:1,life:.8,size:.5});
      aoeCircle(P.x,P.z,2,1.5,m.dmg*1.1,{col:0x60c0ff,debris:0})}}})}},
  {id:'future',cd:[7,5],go(m,c){bossAct(m,'cast',.6,.6,.4,{block:1});const n=m.p2?6:4,pts=[];for(let i=0;i<n;i++){const t=i===0?lead(m.x,m.z,6,1.6):{x:P.x+rnd(-5,5),z:P.z+rnd(-5,5)};pts.push({x:t.x,z:t.z,r:2.4})}futureCircles(m,pts,2.5);recordPat(m,pts)}},
  {id:'loop',cd:[10,8],go(m,c){if(!m.pat)return false;bossAct(m,'cast',.6,.5,.4,{block:1});banner('Часова петля!','Минула атака повторюється');const pts=m.pat;timers.push({t:.8,fn:()=>{if(!m.dead)futureCircles(m,pts,1.6,0xc0a0ff)}})}},
  {id:'hands',cd:[11,8.5],max:20,go(m,c){bossAct(m,'spin',1,3,.6,{block:1});const a0=Math.atan2(c.ux,c.uz)-.4,dir=Math.random()<.5?1:-1;coneTele(m.x,m.z,a0+dir*.6,1.6,18,1,0x60c0ff);
    timers.push({t:1,fn:()=>{if(!m.dead)sweepBeam(()=>m.x,()=>m.z,a0,a0+dir*TAU*.85,3,18,1.4,m.dmg*2.2,0x60c0ff,{h:1.2})}})}},
  {id:'rewind',cd:[20,16],first:10,go(m,c){if(m.hp>m.maxHp*.85)return false;bossAct(m,'rewind',.3,3,.4,{block:1});m.rwAcc=0;banner('Повернення часу!','Бий щосили — інакше він відмотає свої рани');
    timers.push({t:3.3,fn:()=>{if(m.dead)return;if((m.rwAcc||0)<m.maxHp*.03){m.hp=Math.min(m.maxHp,m.hp+m.maxHp*.06);addText(m.x,6,m.z,'+'+Math.round(m.maxHp*.06),'#80d0ff',1.5)}else{addText(m.x,6,m.z,'Повернення зірвано!','#ffe080',1.5);m.stun=1.5}}})}},
  {id:'split',cd:[22,18],first:12,go(m,c){bossAct(m,'cast',.6,.8,.4,{block:1});banner('Розділення часу!','Відлуння з інших моментів');for(let i=0;i<2;i++){const a=i?.8:-.8,x=clamp(m.x+Math.sin(a)*6,-A.w/2+2,A.w/2-2),z=clamp(m.z+Math.cos(a)*6,-A.d/2+2,A.d/2-2);
    const e=spawnMob('keeperEcho',x,z);e.hp=e.maxHp=m.maxHp*.035;e.dmg=m.dmg*.6;e.until=12;e.mesh.userData.rig='titan';emit(x,gY(x,z)+2,z,{n:30,col:0x80b0ff,spd:4,up:2,life:.6,size:.5})}}}],
  phase2(m){bossAct(m,'cast',.5,2,.5,{block:1});banner('Час тріщить!','Хранитель прискорюється');SFX.big();shake(.5);shotFocus(m,{lookH:6,zoom:3,dur:2.2,pri:2})},
  ult(m){bossAct(m,'ult',.8,9.5,.8,{block:1});banner('Розпад реальності!','Арена розпалася на часові зони: повільну, швидку, руйнівну і застиглу');camShot('pull',{dur:5,inT:.6,out:1,up:9,back:8,wmax:.8});
    const qx=A.w/4,qz=A.d/4,Z=[{x:-qx,z:-qz,k:.55,c:0xa060ff,t:'Повільний час'},{x:qx,z:-qz,k:1.4,c:0x40e0ff,t:'Швидкий час'},{x:-qx,z:qz,dps:1,c:0xff6040,t:'Старіння'},{x:qx,z:qz,stasis:1,c:0xe0e0ff,t:'Застиглий час'}];const R=Math.min(qx,qz)*1.15,ds=[];
    Z.forEach(q=>{const d=decal(q.x,q.z,R*2,runeTex(),q.c,.65);ds.push(d);if(q.k)A.tz.push(q.tzo={x:q.x,z:q.z,r:R,k:q.k})});const st={t:0,tk:0};
    addFx(new THREE.Object3D(),9,(e,k)=>{ds.forEach((d,i)=>d.rotation.z+=(i%2?-.01:.01));if(!enemyCanHit())return;st.tk-=1/60;Z.forEach(q=>{if(Math.hypot(P.x-q.x,P.z-q.z)>R)return;if(q.dps&&st.tk<=0){hurtPlayer(cDmg()*.9,{});addText(P.x,2.8,P.z,'Старіння','#ff9070',.8)}if(q.stasis&&Math.floor(e.t/2)!==Math.floor((e.t-1/60)/2)){P.rootT=Math.max(P.rootT,.6);addText(P.x,2.8,P.z,'Застиг!','#e0e0ff',.9)}});if(st.tk<=0)st.tk=.5});
    for(let i=0;i<4;i++)timers.push({t:1.5+i*2,fn:()=>{if(!m.dead)futureCircles(m,[{x:P.x,z:P.z,r:2.6},{x:P.x+rnd(-5,5),z:P.z+rnd(-5,5),r:2.4}],1.8)}});
    timers.push({t:9.2,fn:()=>{ds.forEach(d=>world.remove(d));if(A)A.tz=A.tz.filter(z=>!Z.some(q=>q.tzo===z))}})}};
AI.keeper=function(m,dt,c){if(brain(m,dt,c,KEEP))return;if(c.d>7)moveMob(m,c.ux,c.uz,c.sp*(m.p2?1.3:1),dt);else if(c.d<4)moveMob(m,-c.ux,-c.uz,c.sp*.6,dt)};
{const _hm=hurtMob;hurtMob=function(m,d,o={}){if(m&&m.type==='keeper'&&m.act&&m.act.name==='rewind')m.rwAcc=(m.rwAcc||0)+d*(P?P.dmgMul||1:1);return _hm(m,d,o)}}
TPOSE.keeper=(m,dt)=>{const a=AP(m),u=m.mesh.userData,t=performance.now()/1000,T={};const sp=m.p2?2:1;
  if(m.intro>0){T.sLz=-1;T.sRz=1;T.hx=-.2}else if(a.n==='point'){T.sLx=-1.7;T.eL=-.05}else if(a.n==='cast'){T.sLx=T.sRx=-2.3;T.sLz=-.4;T.sRz=.4;T.hx=-.3}
  else if(a.n==='spin'){T.sRx=-1.5;T.sRz=1.2;T.twist=Math.sin(t*3)*.4}else if(a.n==='rewind'){T.sLx=T.sRx=-1;T.sLz=-1.2;T.sRz=1.2;T.lean=-.2}else if(a.n==='ult'){T.sLx=T.sRx=-2.8;T.hx=-.5}
  poseGiant(m,dt,T);u.gears.forEach((g,i)=>g.rotation.z+=dt*(i%2?-1:1)*(1.2+i*.4)*sp*(a.n==='rewind'?-2:1));u.hands[0].rotation.z-=dt*.4*sp*(a.n==='rewind'?-4:1);u.hands[1].rotation.z-=dt*2.4*sp*(a.n==='rewind'?-4:1);u.halo.rotation.y=Math.sin(t*.5)*.2;
  u.pend.rotation.z=Math.sin(t*2.2)*.6;if(a.n==='rewind'&&Math.random()<.9){const p=u.chest.getWorldPosition(_wq),r=rnd(3,7),an=rnd(0,TAU);emit(p.x+Math.cos(an)*r,p.y+rnd(-2,2),p.z+Math.sin(an)*r,{col:0x80d0ff,spd:0,dx:-Math.cos(an)*r*1.6,dz:-Math.sin(an)*r*1.6,life:.6,size:.4})}};

/* =====================================================================
   8. COUNT VALDEK — vampire lord; his cape becomes bat wings
   ===================================================================== */
function buildValdek(scale=2,clone){return giantRig({s:scale,dcol:0xff2040,dress(g,u){const sk=clone?TR(0xff3050,.45):TM('vskin',0xe8e0dc,{r:.45}),ar=clone?TR(0x8a0a14,.45):TM('varm',0x14101a,{r:.3,m:.8,env:.6}),rd=clone?TR(0xff2040,.5):TM('vred',0x8a0a14,{r:.4,m:.4}),hair=TM('vhair',0x08060a,{r:.5});
  u.hips.add(MS(lathe('vcoat',[[.22,.08],[.3,-.1],[.36,-.6],[.42,-.86],[0,-.86]],14),ar,0,0,0));u.spine.add(MS(limbGeo(new V3(0,0,0),new V3(0,.42,0),.2,.26,.08,10),ar));
  u.chest.add(MS(sculptBox(.56,.42,.32,(v,hx,hy,hz)=>{if(v.z>0)v.z+=.04*(1-Math.abs(v.x)/hx)}),ar,0,.08,0),MS(box(.06,.4,.02),rd,0,.08,.19),MS(cone(.12,.18,6),TM('vcol',0x1a0a10),0,.34,-.05,Math.PI));
  const hd=u.head;hd.add(MS(sph(.16,14),sk,0,.07,0,1,1.15,1.05),MS(sculptBox(.14,.08,.12,(v)=>{if(v.y<0)v.x*=.6}),sk,0,-.06,.05));[-1,1].forEach(s=>{hd.add(MS(sph(.025,6),TG(0xff1020,3.2),s*.055,.09,.14));hd.add(MS(cone(.008,.04,3),TM('fang',0xffffff),s*.025,-.07,.12,Math.PI))});
  hd.add(MS(sph(.17,12),hair,0,.13,-.03,1.05,.8,1.05));for(let i=0;i<7;i++){const a=(i-3)*.32;hd.add(MS(geo('vhs',()=>{const q=new THREE.PlaneGeometry(.06,.6);q.translate(0,-.3,0);return q}),brMat('vhair2',()=>new THREE.MeshStandardMaterial({color:0x08060a,side:THREE.DoubleSide,roughness:.5})),Math.sin(a)*.15,.08,-.1-Math.cos(a)*.05,.2,a,0))}
  [[u.shL,-1],[u.shR,1]].forEach(([a,s])=>{a.add(MS(dome(.14,12),ar,0,.03,0,1.3,.8,1.1),MS(cone(.04,.2,4),rd,s*.08,.14,0,0,0,-s*.5));a.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.52,.02),.075,.065,.08,8),ar))});
  [u.elL,u.elR].forEach(e=>e.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.46,.02),.065,.055,.06,8),ar)));[u.haL,u.haR].forEach(h=>{h.add(MS(sph(.055,8),sk,0,-.04,0));for(let k=0;k<3;k++)h.add(MS(cone(.01,.09,3),TM('vnail',0x1a0a0a),(k-1)*.025,-.13,.02,Math.PI))});
  [u.thL,u.thR].forEach(t=>t.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.47,.02),.09,.075,.08,8),ar)));[u.knL,u.knR].forEach(k=>k.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.44,0),.075,.065,.05,8),ar)));[u.ftL,u.ftR].forEach(f=>f.add(MS(box(.11,.07,.26),ar,0,-.02,.06)));
  const sw=grp(MS(tor(.06,.012,TAU,4,12),TM('vgold',0xc89a40,{m:.85,r:.3}),0,0,0,Math.PI/2),MS(box(.03,1.3,.015),clone?TR(0xff3050,.5):TM('vblade',0xc8c8d0,{m:.9,r:.2,env:.8}),0,.7,0));sw.rotation.x=Math.PI/2;u.haR.add(sw);
  const cape=J(u.chest,0,.34,-.18);u.cape=[];let prev=cape;for(let i=0;i<5;i++){const s=J(prev,0,i?-.3:0,0);s.add(MS(new THREE.PlaneGeometry(.66+i*.05,.32),DBL(0x2a0408),0,-.15,0));u.cape.push(s);prev=s}u.capeRoot=cape;
  const wm=brMat('vwing',()=>new THREE.MeshStandardMaterial({color:0x1a0408,emissive:0x3a0008,emissiveIntensity:.4,side:THREE.DoubleSide,roughness:.7}));u.wings=[];[-1,1].forEach(s=>{const w=J(u.chest,s*.12,.25,-.2);const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(s*1.4,.6);sh.lineTo(s*1.9,.1);sh.lineTo(s*1.5,-.1);sh.lineTo(s*1.3,-.6);sh.lineTo(s*.9,-.3);sh.lineTo(s*.6,-.8);sh.lineTo(s*.3,-.35);sh.lineTo(0,-.5);
    w.add(MS(new THREE.ShapeGeometry(sh),wm));for(let k=0;k<4;k++)w.add(MS(cyl(.012,.008,1.4,4),ar,s*(.4+k*.35),.1-k*.12,0,0,0,s*(1.2-k*.3)));w.visible=false;u.wings.push({w,s})})}})}
MOB.valdek=titanDef({build:()=>buildValdek(2),name:'Граф Вальдек',spd:4.2,r:1.6,rng:3.5,ai:'valdek',introT:3.6,col:0xff2040,stageHp:1.1,cam:{dur:4.4,R:13,H:4.5,lookH:3.8,orbitAt:1.6,spd:.32}});
MOB.valdekClone={build:()=>buildValdek(1.8,1),name:'Кривавий клон',hp:1,dmg:1.3,spd:0,r:1,ai:'idle',gold:5};
TPOSE.valdekClone=(m,dt)=>poseGiant(m,dt,{lean:.6,sRx:.8,sLx:.8});
TINTRO.valdek=(m,dt,ti,k)=>{if(!m.bats0){m.bats0=1;m.mesh.visible=false;m.vb=[];for(let i=0;i<16;i++){const b=batMesh();b.scale.setScalar(2);scene.add(b);m.vb.push({b,a:rnd(0,TAU),r:rnd(4,9),h:rnd(2,6),s:rnd(1.5,3)})}}
  const kk=sstep(clamp((ti-.4)/2.2,0,1));(m.vb||[]).forEach(o=>{o.a+=dt*o.s;const r=o.r*(1-kk),x=m.x+Math.cos(o.a)*r,z=m.z+Math.sin(o.a)*r;o.b.position.set(x,gY(x,z)+o.h*(1-kk)+1.5*kk,z);o.b.rotation.y=-o.a;const f=Math.sin(ti*24+o.a)*.9;o.b.children[1].rotation.z=f;o.b.children[2].rotation.z=-f});
  if(ti>2.6&&m.vb){m.vb.forEach(o=>scene.remove(o.b));m.vb=null;m.mesh.visible=true;SFX.roar();shockwave(m.x,m.z,8,0xff2040,.6);emit(m.x,gY(m.x,m.z)+2,m.z,{n:60,col:0xc01020,col2:0x200004,spd:5,up:2,life:.8,size:.6})}};
function bloodSky(on){if(on){if(A._red)return;A._red={f:scene.fog.color.getHex(),b:scene.background.getHex(),s:sun.color.getHex()};scene.fog.color.set(0x5a0408);scene.background.set(0x3a0206);sun.color.set(0xff2020)}else if(A._red){scene.fog.color.set(A._red.f);scene.background.set(A._red.b);sun.color.set(A._red.s);A._red=null}}
const VALD={gap:.9,ultAt:[.55,.2],skills:[
  {id:'spear',cd:[4,3],go(m,c){const f=facing(m,c);bossAct(m,'throw',.5,.2,.4,{block:1,face:f});lineTele(m.x,m.z,c.ux,c.uz,24,1.2,.5,0xff2040);timers.push({t:.5,fn:()=>{if(m.dead)return;const sp=grp(MS(cone(.25,1.6,5),TG(0xff2040,2.2)));sp.children[0].rotation.x=Math.PI/2;
    eShoot(m.x,m.z,m.x+Math.sin(f)*24,m.z+Math.cos(f)*24,24,m.dmg*1.5,{mesh:sp,col:0xff2040,size:.5,r:.6,trail:0xc01020,life:1.1})}})}},
  {id:'swarm',cd:[12,9],go(m,c){bossAct(m,'swarm',.3,1.3,.4,{block:1});const a=Math.atan2(m.z-P.z,m.x-P.x)+Math.PI+rnd(-.6,.6),tx=clamp(P.x+Math.cos(a)*4,-A.w/2+2,A.w/2-2),tz=clamp(P.z+Math.sin(a)*4,-A.d/2+2,A.d/2-2),sx=m.x,sz=m.z;
    timers.push({t:.3,fn:()=>{if(m.dead)return;m.mesh.visible=false;m.untarget=true;let hit=false;for(let i=0;i<14;i++){const b=batMesh();b.scale.setScalar(1.8);const o={ph:rnd(0,TAU),off:rnd(-2,2),h:rnd(1,3)};
      addFx(b,1.1,(e,k)=>{const x=lerp(sx,tx,k)+Math.sin(k*Math.PI*2+o.ph)*o.off,z=lerp(sz,tz,k)+Math.cos(k*Math.PI*2+o.ph)*o.off;b.position.set(x,gY(x,z)+o.h,z);b.rotation.y=Math.atan2(tx-sx,tz-sz);const f=Math.sin(e.t*30)*.9;b.children[1].rotation.z=f;b.children[2].rotation.z=-f;
        if(!hit&&enemyCanHit()&&Math.hypot(P.x-x,P.z-z)<1.2){hit=true;hurtPlayer(m.dmg*.9,{})}})}
      timers.push({t:1.1,fn:()=>{if(m.dead)return;m.x=tx;m.z=tz;m.mesh.visible=true;m.untarget=false;emit(tx,gY(tx,tz)+2,tz,{n:30,col:0xc01020,spd:4,up:2,life:.6,size:.5});aoeCircle(tx,tz,3,.45,m.dmg*1.3,{col:0xff2040,debris:0})}})}})}},
  {id:'drain',cd:[14,11],max:10,go(m,c){bossAct(m,'drain',.3,3.5,.4,{block:1});addText(P.x,3,P.z,'Висмоктування життя!','#ff6060',1.2);banner('Висмоктування життя','Відбіжи далі ніж на 11 м, щоб розірвати зв’язок')}},
  {id:'clones',cd:[18,14],go(m,c){bossAct(m,'cast',.6,.6,.4,{block:1});banner('Криваві клони!','');for(let i=0;i<3;i++){const a=i/3*TAU+rnd(0,1),x=clamp(P.x+Math.cos(a)*9,-A.w/2+2,A.w/2-2),z=clamp(P.z+Math.sin(a)*9,-A.d/2+2,A.d/2-2);
    timers.push({t:.5+i*.6,fn:()=>{if(m.dead)return;const cl=spawnMob('valdekClone',x,z);cl.hp=cl.maxHp=m.maxHp*.015;const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;cl.mesh.rotation.y=Math.atan2(ux,uz);lineTele(x,z,ux,uz,d+3,1.8,.7,0xff2040);
      timers.push({t:.7,fn:()=>{if(cl.dead)return;let hit=false;const T=(d+3)/22;addFx(new THREE.Object3D(),T,(e,k)=>{if(cl.dead)return;cl.x=x+ux*(d+3)*k;cl.z=z+uz*(d+3)*k;if(!hit&&hitsPlayer(cl.x,cl.z,1.2)){hit=true;hurtPlayer(m.dmg*1.2,{kbx:ux,kbz:uz,kb:4})}});
        timers.push({t:T+.05,fn:()=>{if(!cl.dead){enemyZone(cl.x,cl.z,1.8,4,cDmg()*.6,{col:0x8a0010});emit(cl.x,gY(cl.x,cl.z)+1,cl.z,{n:30,col:0xc01020,spd:4,up:2,life:.6,size:.6});killMob(cl,true)}}})}})}})}}},
  {id:'blades',cd:[10,7.5],go(m,c){bossAct(m,'spin',.5,1.2,.4,{block:1});const n=m.p2?12:8,x0=m.x,z0=m.z;timers.push({t:.5,fn:()=>{if(m.dead)return;for(let i=0;i<n;i++){const b=MS(sculptBox(.7,.05,.22,(v,hx)=>{v.z*=1-Math.abs(v.x)/hx*.8}),TG(0xff2040,2));const a0=i/n*TAU;let hit=false;
    addFx(b,2.4,(e,k)=>{const r=1+k*14,a=a0+k*2.2;const x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r;b.position.set(x,gY(x,z)+1,z);b.rotation.y+=.4;if(!hit&&enemyCanHit()&&Math.hypot(P.x-x,P.z-z)<.9){hit=true;hurtPlayer(m.dmg*.8,{})}})}}})}}],
  phase2(m){bossAct(m,'transform',.5,2,.5,{block:1});banner('Плащ стає крилами!','Граф Вальдек злітає');SFX.roar();shake(.5);const u=m.mesh.userData;u.capeRoot.visible=false;u.wings.forEach(o=>o.w.visible=true);emit(m.x,gY(m.x,m.z)+3,m.z,{n:50,col:0x8a0010,spd:5,up:3,life:.8,size:.6});shotFocus(m,{lookH:4,zoom:2.5,dur:2.2,pri:2})},
  ult(m){bossAct(m,'ult',.8,9,.8,{block:1});banner('Червоний місяць!','Кривавий дощ і посилений Граф');bloodSky(true);m.moon=9.6;m.dmg0=m.dmg0||m.dmg;m.dmg=m.dmg0*1.3;camShot('pull',{dur:4,inT:.6,out:1,up:8,back:7,wmax:.7});
    for(let i=0;i<34;i++)timers.push({t:.8+i*.25,fn:()=>{if(m.dead)return;const x=clamp(P.x+rnd(-9,9),-A.w/2+1,A.w/2-1),z=clamp(P.z+rnd(-9,9),-A.d/2+1,A.d/2-1);aoeCircle(x,z,1.5,.9,m.dmg*.8,{col:0xc01020,col2:0xff4040,debris:0,onHit:(x,z)=>emit(x,gY(x,z)+.3,z,{n:10,col:0x9a0010,spd:2,up:2,life:.4,size:.3})})}})}};
AI.valdek=function(m,dt,c){if(m.moon>0){m.moon-=dt;if(m.moon<=0){bloodSky(false);m.dmg=m.dmg0||m.dmg}}
  if(m.act&&m.act.name==='drain'){const d=Math.hypot(P.x-m.x,P.z-m.z);if(d<11&&!P.dead){m.drT=(m.drT||0)-dt;if(m.drT<=0){m.drT=.35;hurtPlayer(m.dmg*.32,{});m.hp=Math.min(m.maxHp,m.hp+m.dmg*1.4)}if(Math.random()<.8)lightning(m.x,gY(m.x,m.z)+3,m.z,P.x,gY(P.x,P.z)+1.1,P.z)}else{m.act.t=m.act.w+m.act.a}}
  if(brain(m,dt,c,VALD))return;if(c.d>6)moveMob(m,c.ux,c.uz,c.sp*(m.p2?1.3:1),dt);else moveMob(m,-c.uz*m.strafe,c.ux*m.strafe,c.sp*.6,dt)};
{const _cw=clearWorld;clearWorld=function(){if(A&&A._red)bloodSky(false);_cw()}}
TPOSE.valdek=(m,dt)=>{const a=AP(m),u=m.mesh.userData,t=performance.now()/1000,T={hover:m.p2?.25+Math.sin(t*2)*.08:0};
  if(m.intro>0){}else if(a.n==='throw'){if(a.ph==='w'){T.sRx=-2.6;T.twist=.4}else{T.sRx=-.5;T.twist=-.3;T.lean=.3}}else if(a.n==='drain'){T.sLx=-1.6;T.eL=0;T.lean=-.2;T.hx=-.2}
  else if(a.n==='cast'||a.n==='ult'){T.sLx=T.sRx=-2.5;T.sLz=-.5;T.sRz=.5;T.hx=-.4}else if(a.n==='spin'){T.sLz=-1.5;T.sRz=1.5;T.twist=Math.sin(t*12)*.6}else if(a.n==='transform'){T.sLz=-1.4;T.sRz=1.4;T.lean=-.35;T.hx=-.5}
  poseGiant(m,dt,T);u.cape.forEach((s,i)=>{s.rotation.x=.14+Math.sin(t*2.3+i*.6)*.09+(m.moving?.25:0)});u.wings.forEach(o=>{o.w.rotation.y=-o.s*(.25+Math.sin(t*(m.moving?6:2))*.25);o.w.rotation.x=-.2})};

/* =====================================================================
   9. THE ONE WHO SLEEPS BENEATH THE WORLD — darkness, eyes and tentacles
   ===================================================================== */
function buildSleeper(){const g=new THREE.Group();g.rotation.order='YXZ';const u={rig:'titan',dcol:0xb050ff,deathPose:titanDeath,eyes:[],tend:[]};
  const dm=brMat('slpm',()=>new THREE.MeshStandardMaterial({color:0x1a0e28,emissive:0x4a147a,emissiveIntensity:.75,roughness:.25,metalness:.4,envMap:ENVTEX,envMapIntensity:.6}));
  const core=J(g,0,2.2,0);u.core=core;for(let i=0;i<9;i++){const a=rnd(0,TAU),r=i?rnd(.6,1.4):0;core.add(MS(sph(1,14),dm,Math.cos(a)*r,rnd(-.6,.8),Math.sin(a)*r,i?rnd(.7,1.2):1.6,i?rnd(.6,1.1):1.4,i?rnd(.7,1.2):1.5))}
  for(let i=0;i<14;i++){const a=rnd(-1.4,1.4),y=rnd(-.6,1.2),e=J(core,Math.sin(a)*1.55,y,Math.cos(a)*1.3+.1);e.lookAt(Math.sin(a)*4,y,Math.cos(a)*4+2);const s=rnd(.22,.42);e.add(MS(sph(s,10),TM('seye',0xe8d8e0,{r:.3})),MS(sph(s*.55,8),TG(0xd060ff,2.2),0,0,s*.6),MS(sph(s*.25,6),TM('spup',0x050005),0,0,s*.82));u.eyes.push({e,ph:rnd(0,9)})}
  for(let i=0;i<9;i++){const a=i/9*TAU,root=J(core,Math.cos(a)*1.4,-.8,Math.sin(a)*1.2);root.rotation.set(rnd(.3,.9),-a+Math.PI/2,0);const segs=[];let prev=root;for(let k=0;k<6;k++){const s=J(prev,0,k?.5:0,0);s.add(MS(sph(1,8),dm,0,.25,0,.22-k*.03,.3,.22-k*.03));segs.push(s);prev=s}u.tend.push({segs,ph:rnd(0,9)})}
  const orb=J(g,0,3,0);for(let i=0;i<6;i++){const s=vdShard();s.scale.setScalar(.6);const a=i/6*TAU;s.position.set(Math.cos(a)*4.2,rnd(-1,1.5),Math.sin(a)*4.2);orb.add(s)}u.orb=orb;g.userData=u;g.scale.setScalar(1.6);return g}
function voidTentacle(){return serpent({key:'vdbt',vert:1,mat:brMat('vtm',()=>new THREE.MeshStandardMaterial({color:0x0a0610,emissive:0x2a0a4a,emissiveIntensity:.3,roughness:.25,metalness:.3})),n:9,r:.42,suckers:0xd060ff,mound:0x140e1e,s:2})}
MOB.sleeper=titanDef({build:buildSleeper,name:'Той, що спить під світом',spd:1.4,r:3.6,rng:5,ai:'sleeper',introT:4.2,col:0xb050ff,stageHp:1.25,cam:{dur:5,R:19,H:7,lookH:5,orbitAt:2,spd:.28}});
TINTRO.sleeper=(m,dt,ti,k)=>{if(!m.placed){m.placed=1;m.x=0;m.z=-2;m.tents=[0,1,2,3].map(()=>{const t=voidTentacle();t.position.set(0,-30,0);scene.add(t);return {g:t,up:0,x:0,z:0,ang:0,slam:0,want:0}});A.levTents=m.tents}
  m.mesh.scale.setScalar(m.mesh.userData.base*Math.max(.05,sstep(k*1.2)));if(Math.random()<.9){const a=rnd(0,TAU),r=rnd(3,10);emit(m.x+Math.cos(a)*r,gY(m.x,m.z)+rnd(0,4),m.z+Math.sin(a)*r,{col:0xb050ff,col2:0x000000,spd:0,dx:-Math.cos(a)*r,dz:-Math.sin(a)*r,life:.8,size:.6})}
  if(ti>3.2&&!m.roared){m.roared=1;SFX.roar();SFX.big();shockwave(m.x,m.z,12,0xb050ff,.8);darkenWorld(true,.55);timers.push({t:1.2,fn:()=>darkenWorld(false)});shake(.6)}};
function sleeperTent(m,i,x,z,ux,uz,delay){const t=m.tents[i%m.tents.length];t.x=x;t.z=z;t.ang=Math.atan2(ux,uz);t.want=1;t.slam=0;t.T=2.4;aoeCircle(x,z,1.8,.7,m.dmg,{col:0xb050ff,debris:0x140e1e});
  timers.push({t:.7,fn:()=>{if(m.dead)return;aoeLine(x,z,ux,uz,13,2.6,delay,m.dmg*1.5,{col:0xb050ff,debris:0x2a1a3a});timers.push({t:delay-.2,fn:()=>{t.slam=1}})}})}
const SLEEP={gap:1,ultAt:[.6,.25],skills:[
  {id:'rift',cd:[6,4.5],go(m,c){bossAct(m,'cast',.4,.6,.3,{block:0});for(let i=0;i<3;i++){const x=clamp(P.x+(i?rnd(-4,4):0),-A.w/2+2,A.w/2-2),z=clamp(P.z+(i?rnd(-4,4):0),-A.d/2+2,A.d/2-2);vortexZone(x,z,2.4,2.4,4,cDmg()*.8,0xa040ff);
    aoeCircle(x,z,2.6,2.4,m.dmg*1.5,{col:0x8a20ff,col2:0xd080ff,debris:0x2a1a3a,onHit:(x,z)=>{emit(x,gY(x,z)+.5,z,{n:30,col:0xb050ff,col2:0x000000,spd:5,up:2,life:.6,size:.6});flash(x,z,0xb050ff,3)}})}m.busy=.8}},
  {id:'gaze',cd:[9,7],max:26,go(m,c){bossAct(m,'gaze',1.1,3.2,.5,{block:1});teleFx(m.x,m.z,3,1.1,0xd060ff);const g={a:Math.atan2(P.x-m.x,P.z-m.z)};timers.push({t:1.1,fn:()=>{if(m.dead)return;const len=26,wid=1.8;const bm=new THREE.Mesh(new THREE.BoxGeometry(wid,wid,len),bmat(0xd060ff,.8,true));let tk=0;
    addFx(bm,3.2,(e,k)=>{const want=Math.atan2(P.x-m.x,P.z-m.z);let d=Math.atan2(Math.sin(want-g.a),Math.cos(want-g.a));g.a+=clamp(d,-1.1/60,1.1/60);const ux=Math.sin(g.a),uz=Math.cos(g.a);bm.position.set(m.x+ux*len/2,gY(m.x,m.z)+2,m.z+uz*len/2);bm.rotation.y=g.a;
      for(let i=0;i<2;i++){const dd=rnd(3,len);emit(m.x+ux*dd,gY(m.x+ux*dd,m.z+uz*dd)+.2,m.z+uz*dd,{col:0xd060ff,spd:2,up:2,life:.4,size:.5})}tk-=1/60;if(tk<=0&&enemyCanHit()&&inRect(P.x,P.z,m.x,m.z,ux,uz,len,wid+P.r)){tk=.25;hurtPlayer(m.dmg*.55,{})}})}})}},
  {id:'hole',cd:[16,12],go(m,c){bossAct(m,'cast',.5,3.6,.5,{block:1});banner('Поглинання!','Чорна діра тягне все до себе');vortexZone(m.x,m.z,10,3.5,7.5,cDmg()*.6,0x8a20ff);timers.push({t:3.6,fn:()=>{if(m.dead)return;ringWave(m.x,m.z,2,14,14,3,m.dmg*1.8,0xd060ff,{warn:.2});shake(.6)}})}},
  {id:'copy',cd:[20,16],first:10,go(m,c){bossAct(m,'cast',.6,.8,.4,{block:1});banner('Копія свідомості','Темний двійник повторює твій шлях');for(let i=0;i<2;i++){const a=rnd(0,TAU),x=clamp(P.x+Math.cos(a)*6,-A.w/2+2,A.w/2-2),z=clamp(P.z+Math.sin(a)*6,-A.d/2+2,A.d/2-2);
    const s=spawnMob('phantom',x,z);s.hp=s.maxHp=m.maxHp*.03;s.dmg=m.dmg*.7;emit(x,gY(x,z)+1,z,{n:30,col:0xb050ff,spd:3,up:2,life:.6,size:.5})}}},
  {id:'tent',cd:[5,3.8],go(m,c){const n=m.p2?4:3;for(let i=0;i<n;i++){const a=i/n*TAU+rnd(0,1),x=clamp(P.x+Math.cos(a)*6,-A.w/2+2,A.w/2-2),z=clamp(P.z+Math.sin(a)*6,-A.d/2+2,A.d/2-2),dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz)||1;sleeperTent(m,(m.tI=(m.tI||0)+1),x,z,dx/d,dz/d,.9+i*.15)}m.busy=.8}},
  {id:'eyegaze',cd:[11,9],p2:1,go(m,c){banner('Погляд безодні','Око з неба стежить за тобою — не стій на місці');const col=0xff40ff,r=2.4,g=new THREE.Mesh(new THREE.CircleGeometry(r,40),bmat(col,.3,true));g.rotation.x=-Math.PI/2;const st={x:P.x,z:P.z,tk:0};
    addFx(g,4,(e,k)=>{const dx=P.x-st.x,dz=P.z-st.z,d=Math.hypot(dx,dz);if(d>.01){const sp=Math.min(d,5.2/60);st.x+=dx/d*sp;st.z+=dz/d*sp}g.position.set(st.x,gY(st.x,st.z)+.2,st.z);st.tk-=1/60;if(st.tk<=0&&enemyCanHit()&&Math.hypot(P.x-st.x,P.z-st.z)<r){st.tk=.3;hurtPlayer(m.dmg*.5,{})}
      if(m.bigEye){const p=m.bigEye.position;if(Math.random()<.5)emit(st.x+rnd(-1,1),gY(st.x,st.z)+.3,st.z+rnd(-1,1),{col,spd:.5,up:3,life:.5,size:.5})}})}}],
  phase2(m){bossAct(m,'cast',.5,2.6,.5,{block:1});banner('Центральне око розплющується!','Справжня форма проявляється над ареною');SFX.big();shake(.8);const e=new THREE.Group();const ball=MS(sph(3.2,24),TM('beye',0xe8d8e0,{r:.3}));e.add(ball,MS(sph(1.8,20),TG(0xff40ff,2.4),0,0,2.1),MS(sph(.8,12),TM('bpup',0x050005),0,0,3));
    const lt=MS(new THREE.SphereGeometry(3.4,24,12,0,TAU,0,Math.PI/2),TM('blid',0x0a0610,{r:.3})),lb=MS(new THREE.SphereGeometry(3.4,24,12,0,TAU,Math.PI/2,Math.PI/2),TM('blid',0x0a0610,{r:.3}));e.add(lt,lb);e.position.set(0,15,-A.d/2+2);scene.add(e);m.bigEye=e;m.lids=[lt,lb];m.lidK=0;A.bigEye=e;
    camShot('focus',{tp:{x:0,y:13,z:-A.d/2+4},dur:2.8,zoom:2,k:.5,wmax:.75,pri:3})},
  ult(m){bossAct(m,'cast',.8,10,.8,{block:1});banner('Кінець світу!','Земля провалюється в порожнечу — стій на тому, що лишилось');camShot('pull',{dur:5,inT:.6,out:1,up:9,back:8,wmax:.8});
    const zones=[];for(let k=0;k<200&&zones.length<7;k++){const x=rnd(-A.w/2+4,A.w/2-4),z=rnd(-A.d/2+4,A.d/2-4);if(Math.hypot(x-m.x,z-m.z)<4)continue;if(zones.every(q=>Math.hypot(q.x-x,q.z-z)>7.5))zones.push({x,z,r:rnd(4,5)})}
    arenaFlood({warn:2.6,T:7,danger:zones,dps:cDmg()*4,col:0x8a20ff,pc:0xd060ff,hurt:'Порожнеча!'})}};
AI.sleeper=function(m,dt,c){if(!m.placed)TINTRO.sleeper(m,0,99,1);if(brain(m,dt,c,SLEEP))return;if(c.d>9)moveMob(m,c.ux,c.uz,c.sp,dt)};
{const _ki=killMob;killMob=function(m,silent){if(m&&m.type==='sleeper'&&!m.dead){(m.tents||[]).forEach(t=>scene.remove(t.g));if(m.bigEye){const e=m.bigEye;addFx(e,2,(q,k)=>{e.scale.setScalar(1-k);e.position.y+=.05})}}return _ki(m,silent)}}
{const _cw=clearWorld;clearWorld=function(){if(A&&A.bigEye){scene.remove(A.bigEye);A.bigEye=null}_cw()}}
TPOSE.sleeper=(m,dt)=>{const u=m.mesh.userData,t=performance.now()/1000,a=AP(m);const cast=a.n==='cast'||a.n==='gaze';
  u.core.rotation.y+=dt*.15;u.core.position.y=2.2+Math.sin(t*.9)*.25;const pulse=1+Math.sin(t*2.4)*.04+(cast?.06:0);u.core.scale.setScalar(pulse);
  u.eyes.forEach(o=>{const bl=Math.sin(t*.8+o.ph)>.95?.1:1;o.e.scale.set(1,bl,1)});u.tend.forEach((T,i)=>T.segs.forEach((s,k)=>{s.rotation.x=Math.sin(t*1.6+T.ph+k*.7)*.3+(cast?.2:0);s.rotation.z=Math.cos(t*1.2+T.ph+k*.5)*.25}));u.orb.rotation.y+=dt*.3;
  (m.tents||[]).forEach(tn=>{tn.up+=((tn.want?1:0)-tn.up)*Math.min(1,dt*(tn.want?5:3));tn.g.position.set(tn.x,gY(tn.x,tn.z)-13*(1-tn.up),tn.z);tn.g.rotation.y=tn.ang;tn.sk=(tn.sk||0)+((tn.slam?1:0)-(tn.sk||0))*Math.min(1,dt*(tn.slam?10:3));
    tn.g.userData.seg.forEach((q,i)=>{q.rotation.x=lerp(Math.sin(t*2+i*.6)*.15,.19,tn.sk);q.rotation.z=Math.cos(t*1.6+i*.5)*.1*(1-tn.sk)});if(tn.want){tn.T-=dt;if(tn.T<=0)tn.want=0}});
  if(m.bigEye){m.lidK=Math.min(1,m.lidK+dt*.6);m.lids[0].rotation.x=-1.1*m.lidK;m.lids[1].rotation.x=1.1*m.lidK;const e=m.bigEye;e.lookAt(P.x,gY(P.x,P.z),P.z)}
  if(Math.random()<.6){const p=u.core.getWorldPosition(_wq);emit(p.x+rnd(-3,3),p.y+rnd(-2,2),p.z+rnd(-3,3),{col:pick([0xb050ff,0x200030]),spd:.4,up:.5,life:.9,size:.5})}};

/* =====================================================================
   10. THE FIRST GOD — the secret boss in the Heart of the Earth.
   Only parts of it are ever seen: two colossal stone hands, an eye in the
   wall of a buried skull, and finally the heart of the planet itself.
   ===================================================================== */
const GOD_STONE=()=>brMat('godst',()=>{const t=texFrom(barkCanvas(),1,2);return new THREE.MeshStandardMaterial({color:0x4a3e38,map:t,bumpMap:t,bumpScale:.08,roughness:.9,metalness:0,emissive:0x1a0604,emissiveIntensity:.4})});
function godHand(side){const g=new THREE.Group(),st=GOD_STONE(),gl=TG(0xff3a10,2);
  g.add(MS(cyl(1.5,1.9,14,10),st,0,-7.6,-.6));g.add(MS(sculptBox(3.6,1.1,3.2,(v,hx,hy,hz)=>{v.y+=Math.sin(v.x*1.3)*.08;if(v.z>0)v.x*=1-.12*v.z/hz}),st,0,0,.4));
  for(let k=0;k<7;k++)g.add(at(new THREE.Mesh(box(.06,.06,rnd(.8,1.8)),gl),rnd(-1.4,1.4),.57,rnd(-.8,1.6),0,rnd(-1,1),0));
  const fingers=[];for(let f=0;f<4;f++){let prev=J(g,-1.3+f*.86,0,2);const segs=[];for(let k=0;k<3;k++){const s=J(prev,0,0,k?1.25:0);s.add(MS(cyl(.42-k*.05,.46-k*.05,1.3,8),st,0,0,.62,Math.PI/2),MS(sph(.44-k*.05,8),st,0,0,0));if(k===2)s.add(MS(cone(.32,.6,6),st,0,0,1.45,Math.PI/2));segs.push(s);prev=s}fingers.push(segs)}
  let prev=J(g,side*1.9,0,.6);prev.rotation.y=side*.9;const th=[];for(let k=0;k<2;k++){const s=J(prev,0,0,k?1.2:0);s.add(MS(cyl(.5,.55,1.25,8),st,0,0,.6,Math.PI/2),MS(sph(.52,8),st));th.push(s);prev=s}fingers.push(th);
  g.userData={fingers};g.scale.setScalar(1.6);return g}
function godHeart(){const g=new THREE.Group(),tex=crackTex(),m=brMat('ghrt',()=>new THREE.MeshStandardMaterial({color:0x4a0c08,emissive:0xff2a10,emissiveMap:tex,emissiveIntensity:1.2,roughness:.35,metalness:.1})),dm=brMat('ghrt2',()=>new THREE.MeshStandardMaterial({color:0x2a0604,emissive:0x5a0804,emissiveIntensity:.5,roughness:.4}));
  g.add(MS(sph(1,24),m,-.9,2.6,0,2.2,2.6,2),MS(sph(1,24),m,1,2.4,.2,2,2.4,1.9),MS(cone(1.9,2.6,20),m,0,.4,0,Math.PI,0,.12));
  [[-.6,4.4,0,-1.2,6.6,-.4,-.4,7.4,1],[.7,4.2,.2,1.6,6,.6,2.2,5.6,1.8],[0,4.6,-.6,.4,7,-1.6,1.4,7.4,-2.2]].forEach(q=>g.add(MS(curveGeo([[q[0],q[1],q[2]],[q[3],q[4],q[5]],[q[6],q[7],q[8]]],.65,.45,14,10),dm)));
  for(let i=0;i<10;i++){const a=rnd(0,TAU),y=rnd(.6,4);g.add(MS(curveGeo([[Math.cos(a)*2.1,y,Math.sin(a)*1.9],[Math.cos(a+.3)*2.4,y-1,Math.sin(a+.3)*2.2],[Math.cos(a+.5)*3.6,-.2,Math.sin(a+.5)*3.4]],.18,.08,10,6),dm))}return g}
function godArenaDecor(){const st=GOD_STONE(),bn=LM('bone',0xd8ccb0,{r:.8});
  for(let i=0;i<9;i++){const x=-A.w/2+3+i*(A.w-6)/8;{const r=htRib(rnd(1.3,1.7));r.position.set(x,gY(x,-A.d/2-1.5)-.3,-A.d/2-1.5);r.rotation.y=Math.PI*1.5;r.rotation.z=-.25;world.add(noShadow(r))}}
  const sk=new THREE.Group();sk.add(MS(sph(1,24),bn,0,0,0,7,4.8,4.6),MS(sculptBox(9,2.4,5,(v,hx,hy,hz)=>{v.x*=1-.25*(v.y+hy)/(2*hy)}),bn,0,-4,1.2));[-1,1].forEach(s=>sk.add(MS(sph(1.4,14),LM('dark',0x0a0806),s*3.2,-.6,3.6)));
  sk.add(MS(sph(2.5,18),LM('dark',0x050202),0,1.5,3.5));for(let i=0;i<10;i++)sk.add(MS(cone(.35,1.4,5),bn,(i-4.5)*.9,-3.2,3.6,Math.PI));for(let i=0;i<6;i++)sk.add(at(new THREE.Mesh(box(.08,.08,rnd(1.5,3)),TG(0xff2a10,1.4)),rnd(-4,4),rnd(1,3.5),rnd(2.5,4),rnd(-.5,.5),rnd(-1,1),0));sk.position.set(0,2.6,-A.d/2-3.6);world.add(sk);A.godSkull=sk;
  for(let i=0;i<6;i++){const p=placeFree(3,30,10);if(p)addProp(htRoot(),p.x,p.z,0)}for(let i=0;i<5;i++){const p=placeFree(2,30,10);if(p)addProp(htBone(),p.x,p.z,.8)}
  [[-A.w/2+3,-A.d/2+3],[A.w/2-3,-A.d/2+3],[-A.w/2+3,A.d/2-3],[A.w/2-3,A.d/2-3]].forEach(([x,z])=>addProp(stoneStatue(0x2a2420,{noFace:1,hood:1,s:2.2}),x,z,.9,Math.atan2(-x,-z)));
  A.cracksM=[];for(let i=0;i<16;i++){const p=placeFree(1,20,3);if(p)A.cracksM.push(decal(p.x,p.z,rnd(3,6),crackTex(),0xff2a10,.4))}
  A.env.push((dt)=>{A.cracksM.forEach(c=>c.material.opacity=Math.max(.25,c.material.opacity-dt*.6))});lightAt(0,7,2,0xff3a20,1.6,46);lightAt(0,9,-A.d/2,0xff2010,1.2,30)}
MOB.firstgod=titanDef({build:()=>{const g=new THREE.Group();g.userData={rig:'titan',deathPose:(c)=>{scene.remove(c.mesh);return true}};return g},name:'Перший Бог',spd:0,r:3,ai:'firstgod',introT:6.5,col:0xff2a10,stageHp:3.6,gold:0,cam:null});
function godHandState(H,st,t,o={}){H.st=st;H.t=t;Object.assign(H,o)}
function godInit(m){const G=m.G={};m.noRot=1;m.untarget=true;m.phase=1;G.hands=[-1,1].map(s=>{const g=godHand(s);g.position.set(s*12,-16,-4);scene.add(g);return {g,side:s,x:s*12,z:-4,y:-16,ty:-16,st:'under',t:0,curl:0,rest:0}});
  const eye=new THREE.Group(),ball=MS(sph(2.2,24),TM('geye',0xd8c8b8,{r:.3}));eye.add(ball,MS(sph(1.25,20),TG(0xff2010,2.6),0,0,1.4),MS(sph(.55,12),TM('gpup',0x050000),0,0,2.05));
  const lt=MS(new THREE.SphereGeometry(2.4,24,12,0,TAU,0,Math.PI/2),GOD_STONE()),lb=MS(new THREE.SphereGeometry(2.4,24,12,0,TAU,Math.PI/2,Math.PI/2),GOD_STONE());eye.add(lt,lb);lt.rotation.x=0;lb.rotation.x=0;
  if(A.godSkull){eye.position.set(0,4.1,-A.d/2+.2)}scene.add(eye);G.eye={g:eye,lids:[lt,lb],open:0,want:0};
  const heart=godHeart();heart.position.set(0,-9,0);scene.add(heart);G.heart={g:heart,y:-9,want:-9};G.parts=[eye,heart,...G.hands.map(h=>h.g)];A.godParts=G.parts;
  G.light=new THREE.PointLight(0xff2010,0,26,1.6);G.light.position.set(0,3,0);scene.add(G.light);G.parts.push(G.light)}
{const _cw=clearWorld;clearWorld=function(){if(A&&A.godParts){A.godParts.forEach(p=>scene.remove(p));A.godParts=null}_cw()}}
TINTRO.firstgod=(m,dt,ti,k)=>{if(!m.G)godInit(m);const G=m.G;m.untarget=true;G.hands.forEach(H=>godHandTick(m,H,dt));
  if(ti<2.2){shake(.03+ti*.03);if(Math.random()<.5){const p=placeFree(1,5,2);if(p)dustPuff(p.x,p.z,3,0x3a2a24,1.2)}}
  else if(!m.ev1){m.ev1=1;const H=G.hands[0];H.x=-6;H.z=2;godHandState(H,'rise',0,{ty:0});SFX.big();banner('Пробудження','Із землі виходить кам’яна рука');camShot('focus',{tp:{x:-6,y:3,z:2},dur:3,zoom:3,k:.5,wmax:.8,pri:3})}
  if(ti>4.2&&!m.ev2){m.ev2=1;SFX.roar();shake(.8);for(let i=0;i<8;i++){const p=placeFree(1,10,3);if(p)decal(p.x,p.z,rnd(3,6),crackTex(),0xff2a10,.5)}}};
function godSlam(m,H,x,z,o={}){x=clamp(x,-A.w/2+3,A.w/2-3);z=clamp(z,-A.d/2+3,A.d/2-3);const R=o.r||4.6,track=o.track??1.4;godHandState(H,'hover',0,{x:H.x,z:H.z,tx:x,tz:z,ty:9,track,lock:.6,R,dmg:o.dmg||m.dmg*2.2});
  const ring=new THREE.Mesh(new THREE.RingGeometry(R-.3,R,48),bmat(0xff2a10,.85,true)),disc=new THREE.Mesh(new THREE.CircleGeometry(R,48),bmat(0xff2a10,.15,true));[ring,disc].forEach(q=>q.rotation.x=-Math.PI/2);H.mark=grp(ring,disc);scene.add(H.mark);H.markD=disc}
function godFingers(m,n){for(let i=0;i<n;i++){timers.push({t:i*.32,fn:()=>{if(m.dead)return;const t=lead(0,0,1,.6),x=clamp(i?P.x+rnd(-2.5,2.5):t.x,-A.w/2+1,A.w/2-1),z=clamp(i?P.z+rnd(-2.5,2.5):t.z,-A.d/2+1,A.d/2-1);
  aoeCircle(x,z,1.5,.9,m.dmg*1.3,{col:0xff2a10,debris:0x2a2220,onHit:(x,z)=>{const c=grp(MS(cyl(.55,.7,4.5,8),GOD_STONE()),MS(cone(.55,.9,8),GOD_STONE(),0,2.7,0));const b=gY(x,z);addFx(c,1.6,(e,k)=>{const up=k<.12?k/.12:k>.7?1-(k-.7)/.3:1;c.position.set(x,b-2.4+2.6*up,z)});dustPuff(x,z,8,0x3a2a24,1.2);shake(.2)}})}})}}
function godQuake(m,x,z){for(let i=0;i<6;i++){const a=i/6*TAU+rnd(0,.5),ux=Math.sin(a),uz=Math.cos(a);aoeLine(x,z,ux,uz,16,1.8,.8+i*.08,m.dmg*1.3,{col:0xff2a10,debris:0x2a2220});timers.push({t:.8+i*.08,fn:()=>{for(let d=2;d<16;d+=2.5)decal(x+ux*d,z+uz*d,2.6,crackTex(),0xff2a10,.5)}})}}
function godRocks(m,n){for(let i=0;i<n;i++){const x=rnd(-A.w/2+2,A.w/2-2),z=rnd(-A.d/2+2,A.d/2-2),T=1.3+i*.12;const r=MS(dod(rnd(.8,1.4)),GOD_STONE());addFx(r,T,(e,k)=>{r.position.set(x,gY(x,z)+(1-k)*22,z);r.rotation.x+=.08});
  aoeCircle(x,z,2.2,T,m.dmg*1.3,{col:0xff2a10,debris:0x3a2a24,onHit:(x,z)=>{dustPuff(x,z,10,0x3a2a24,1.4);shake(.2)}})}if(Math.random()<.6)aoeCircle(P.x,P.z,2.2,1.3,m.dmg*1.3,{col:0xff2a10,debris:0x3a2a24})}
function godGrab(m,H){const side=H.side,z=clamp(P.z,-A.d/2+3,A.d/2-3),x0=side*(A.w/2+2),ux=-side;godHandState(H,'sweepW',0,{x:x0,z,ty:.6,sx:x0,sz:z,ux});lineTele(x0,z,ux,0,A.w+4,4.2,1.2,0xff2a10);banner('Захоплення!','Рука мете арену — ухиляйся')}
const GOD={gap:1.1,skills:[
  {id:'slam',cd:[4.6,3.6],go(m,c){const H=m.G.hands.find(h=>h.st==='under'||h.st==='rest'&&h.rest<1.2);if(!H)return false;godSlam(m,H,P.x,P.z)}},
  {id:'fingers',cd:[7,5.5],go(m,c){godFingers(m,m.phase>=2?7:5);m.busy=1}},
  {id:'quake',cd:[9,7],go(m,c){const H=m.G.hands.find(h=>h.st==='rest')||m.G.hands[0];godQuake(m,H.st==='rest'?H.x:P.x,H.st==='rest'?H.z:P.z);m.busy=1;shake(.4)}},
  {id:'grab',cd:[12,9.5],go(m,c){const H=m.G.hands.find(h=>h.st==='under');if(!H)return false;godGrab(m,H)}},
  {id:'rocks',cd:[10,8],go(m,c){banner('Кам’яний обвал','');godRocks(m,m.phase>=3?12:8);m.busy=1}},
  {id:'beam',cd:[10,8],p2:1,go(m,c){if(m.phase<2)return false;const E=m.G.eye,src={x:0,z:-A.d/2+1};const st={x:clamp(P.x+rnd(-6,6),-A.w/2+2,A.w/2-2),z:clamp(P.z-6,-A.d/2+2,A.d/2-2),tk:0,cr:0};banner('Промінь погляду','Око випалює землю — тікай від променя');
    const bm=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,1,12,1,true),bmat(0xff2010,.75,true));const spot=new THREE.Mesh(new THREE.CircleGeometry(2,32),bmat(0xff4020,.5,true));spot.rotation.x=-Math.PI/2;scene.add(spot);
    addFx(bm,4.2,(e,k)=>{const dx=P.x-st.x,dz=P.z-st.z,d=Math.hypot(dx,dz);if(d>.01){const sp=Math.min(d,(4.4+m.phase)/60);st.x+=dx/d*sp;st.z+=dz/d*sp}const ep=E.g.position,gy=gY(st.x,st.z);const ax=st.x-ep.x,ay=gy-ep.y,az=st.z-ep.z,L=Math.hypot(ax,ay,az);
      bm.position.set((ep.x+st.x)/2,(ep.y+gy)/2,(ep.z+st.z)/2);bm.scale.set(1,L,1);bm.lookAt(st.x,gy,st.z);bm.rotateX(Math.PI/2);spot.position.set(st.x,gy+.15,st.z);if(k>.97)scene.remove(spot);
      st.cr-=1/60;if(st.cr<=0){st.cr=.3;enemyZone(st.x,st.z,1.3,3,cDmg()*.5,{col:0xff2a10});decal(st.x,st.z,2.4,crackTex(),0xff2a10,.6)}emit(st.x,gy+.3,st.z,{col:0xff6020,col2:0xffd060,spd:3,up:3,life:.4,size:.5});
      st.tk-=1/60;if(st.tk<=0&&enemyCanHit()&&Math.hypot(P.x-st.x,P.z-st.z)<2){st.tk=.25;hurtPlayer(m.dmg*.7,{})}});m.busy=1.5}},
  {id:'ruin',cd:[8,6.5],p2:1,go(m,c){if(m.phase<2)return false;for(let i=0;i<5;i++){const x=clamp(P.x+(i?rnd(-7,7):0),-A.w/2+2,A.w/2-2),z=clamp(P.z+(i?rnd(-6,6):0),-A.d/2+2,A.d/2-2);decal(x,z,5,crackTex(),0xff2a10,.7);
    aoeCircle(x,z,2.6,1.6+i*.15,m.dmg*1.5,{col:0xff2a10,col2:0xff8040,debris:0x2a2220,onHit:(x,z)=>{emit(x,gY(x,z)+.4,z,{n:40,col:0xff3010,col2:0x200000,spd:6,up:4,life:.7,size:.6});shake(.3)}})}}},
  {id:'both',cd:[13,10],p2:1,go(m,c){if(m.phase<2)return false;const free=m.G.hands.filter(h=>h.st==='under'||h.st==='rest');if(free.length<2)return false;banner('Кам’яні руки!','Обидві руки б’ють одночасно');godSlam(m,free[0],P.x-4,P.z,{track:1.1});godSlam(m,free[1],P.x+4,P.z,{track:1.1})}},
  {id:'roots',cd:[9,7.5],p2:1,go(m,c){if(m.phase<2)return false;for(let i=0;i<4;i++)aoeCircle(clamp(P.x+(i?rnd(-4,4):0),-A.w/2+1,A.w/2-1),clamp(P.z+(i?rnd(-4,4):0),-A.d/2+1,A.d/2-1),1.9,1+i*.12,m.dmg*1.1,{root:1.4,col:0x8a3a20,debris:0x2a1a14,onHit:(x,z)=>rootSpikes(x,z,1.9)})}},
  {id:'warp',cd:[15,12],p2:1,go(m,c){if(m.phase<2)return false;banner('Викривлення арени','Земля здіймається і провалюється');for(let i=0;i<5;i++){const x=clamp(P.x+rnd(-8,8),-A.w/2+3,A.w/2-3),z=clamp(P.z+rnd(-7,7),-A.d/2+3,A.d/2-3),up=i<3;
    aoeCircle(x,z,2.2,1.2+i*.1,m.dmg*(up?1.4:1),{col:up?0xff5020:0x401010,debris:0x2a2220,kb:up?5:0,kbFrom:{x,z},onHit:(x,z)=>{if(up){const p=MS(cyl(2,2.4,3,8),GOD_STONE());p.position.set(x,gY(x,z)-3,z);scene.add(p);const ob={x,z,r:2.1};A.obst.push(ob);addFx(p,6,(e,k)=>{p.position.y=gY(x,z)-3+Math.min(1,e.t*4)*2.6-(k>.85?(k-.85)/.15*3:0)});timers.push({t:6,fn:()=>{if(A)A.obst=A.obst.filter(o=>o!==ob)}})}
      else enemyZone(x,z,2.2,5,cDmg()*1.2,{col:0x200404})}})}}},
  {id:'pulse',cd:[6,5],p3:1,go(m,c){if(m.phase<3)return false;banner('Пульсація землі','Перестрибни хвилю ривком або тримайся далі');const n=m.finalDone?3:2;for(let i=0;i<n;i++)timers.push({t:i*1.1,fn:()=>{if(!m.dead)ringWave(0,0,3.5,32,9,2.4,m.dmg*1.5,0xff2010,{warn:.5})}})}},
  {id:'blood',cd:[9,7],p3:1,go(m,c){if(m.phase<3)return false;for(let i=0;i<4;i++){const s=i%2?1:-1,vert=i<2;const x0=vert?clamp(P.x+rnd(-6,6),-A.w/2+2,A.w/2-2):s*(A.w/2+1),z0=vert?s*(A.d/2+1):clamp(P.z+rnd(-5,5),-A.d/2+2,A.d/2-2);const ux=vert?0:-s,uz=vert?-s:0;
    movingWave(x0,z0,ux,uz,vert?A.d+2:A.w+2,2.4,8,m.dmg*1.3,0x5a0806,{warn:1,h:.6,pc:0x8a1010,trail:(x,z)=>{if(Math.random()<.4)enemyZone(x,z,1.2,3,cDmg()*.6,{col:0x3a0404})}})}}},
  {id:'split',cd:[16,13],p3:1,go(m,c){if(m.phase<3)return false;const qx=Math.sign(P.x||1),qz=Math.sign(P.z||1);banner('Розкол планети!','Ця частина арени відривається — тікай');const zones=[{x:qx*A.w/4,z:qz*A.d/4,r:Math.min(A.w,A.d)/4+2}];
    arenaFlood({warn:2.5,T:5,danger:zones,dps:cDmg()*3.5,col:0x200404,pc:0xff2a10,hurt:'Прірва!'})}},
  {id:'echo',cd:[20,16],p3:1,go(m,c){if(m.phase<3)return false;banner('Відлуння минулого','Примари стародавніх ворогів');const L=[STAGE_BIOME[1],STAGE_BIOME[2]].map(b=>BIOMES[b]&&BIOMES[b].elites?pick(BIOMES[b].elites):'htExec').concat(['htMemory']);
    L.forEach((t,i)=>{const a=i/L.length*TAU,x=clamp(Math.cos(a)*9,-A.w/2+2,A.w/2-2),z=clamp(Math.sin(a)*8,-A.d/2+2,A.d/2-2);const s=spawnMob(t,x,z);s.hp=s.maxHp=s.maxHp*.6;
      s.mesh.traverse(q=>{if(q.isMesh&&q.material&&!q.material._ph){const mm=q.material.clone();mm.transparent=true;mm.opacity=.55;if(mm.emissive){mm.emissive.set(0x5a1008);mm.emissiveIntensity=.6}mm._ph=1;q.material=mm}});lightColumn(x,z,1,0xff2a10,.5)})}},
  {id:'wrath',cd:[18,14],p3:1,go(m,c){if(m.phase<3)return false;banner('Гнів Першого Бога!','Руки, корені й око — разом');const free=m.G.hands.filter(h=>h.st==='under'||h.st==='rest');if(free[0])godSlam(m,free[0],P.x,P.z,{track:1});
    timers.push({t:.6,fn:()=>{if(m.dead)return;for(let i=0;i<3;i++)aoeCircle(clamp(P.x+rnd(-5,5),-A.w/2+1,A.w/2-1),clamp(P.z+rnd(-5,5),-A.d/2+1,A.d/2-1),2.4,1.5,m.dmg*1.4,{col:0xff2a10,debris:0x2a2220})}});timers.push({t:1.4,fn:()=>{if(!m.dead)godFingers(m,4)}})}}]};
function godPhase(m,n){m.phase=n;m.p2=n>=2?1:0;m.act=null;bossAct(m,'phase',0,3.4,.4,{block:1});const G=m.G;m.untarget=true;G.hands.forEach(H=>{if(H.st!=='under'){godHandState(H,'sink',0)}if(H.mark){scene.remove(H.mark);H.mark=null}});
  if(n===2){G.eye.want=1;banner('Пробудження ока','У стіні розплющується величезне червоне око');SFX.roar();shake(.8);camShot('focus',{tp:{x:0,y:4,z:-A.d/2+1},dur:3.2,zoom:3,k:.65,wmax:.9,pri:4});timers.push({t:3.4,fn:()=>{m.untarget=false}})}
  if(n===3){G.heart.want=.6;banner('Серце планети','У центрі арени відкривається величезне темне серце');SFX.big();shake(1);arenaShake(3);camShot('focus',{tp:{x:0,y:2,z:0},dur:3.2,zoom:4,k:.55,wmax:.85,pri:4});for(let i=0;i<10;i++){const a=i/10*TAU;decal(Math.cos(a)*5,Math.sin(a)*5,4,crackTex(),0xff2a10,.7)}timers.push({t:3.4,fn:()=>{m.untarget=false}})}}
function arenaShake(T){for(let i=0;i<T*4;i++)timers.push({t:i*.25,fn:()=>shake(.12)})}
/* the final attack: darkness, a heartbeat, a hand over the whole arena, a path of safe ground */
function godFinal(m){m.finalOn=1;m.act=null;bossAct(m,'final',0,15.5,.5,{block:1});m.untarget=true;const G=m.G;G.hands.forEach(H=>{if(H.mark){scene.remove(H.mark);H.mark=null}godHandState(H,'sink',0)});
  banner('Кінець першого світу','Усе стихло. Чути лише серцебиття…');darkenWorld(true,.08);if(G.light)G.light.intensity=0;
  const big=godHand(1);big.scale.setScalar(4.5);big.rotation.x=-.4;big.position.set(0,-40,-A.d/2-6);scene.add(big);G.parts.push(big);G.big=big;
  const cols=6,rows=4,cw=A.w/cols,ch=A.d/rows,cell=(c,r)=>({x:-A.w/2+cw*(c+.5),z:-A.d/2+ch*(r+.5),r:Math.min(cw,ch)*.48});
  let pc=clamp(Math.floor((P.x+A.w/2)/cw),0,cols-1),pr=clamp(Math.floor((P.z+A.d/2)/ch),0,rows-1);const path=[[pc,pr]];const goal=pc<cols/2?cols-1:0;
  while(path.length<9){const [c,r]=path[path.length-1];const opts=[];if(c!==goal)opts.push([c+(goal>c?1:-1),r]);if(r>0)opts.push([c,r-1]);if(r<rows-1)opts.push([c,r+1]);let n=pick(opts);if(path.some(p=>p[0]===n[0]&&p[1]===n[1]))n=opts[0];path.push(n);if(n[0]===goal&&path.length>=7)break}
  const final=path[path.length-1];
  timers.push({t:2.2,fn:()=>{if(m.dead)return;banner('Іди світлою стежкою!','Земля провалюється за тобою');addFx(big,10,(e,k)=>{big.position.y=lerp(-40,16,sstep(Math.min(1,e.t/3)));big.position.z=-A.d/2-6+Math.min(1,e.t/3)*8});
    path.forEach(([c,r],i)=>{timers.push({t:i*.85,fn:()=>{if(m.dead)return;const s=cell(c,r);lightColumn(s.x,s.z,s.r*.6,0xffd0a0,.6);const safe=path.slice(i,i+3).map(([a,b])=>cell(a,b));
      arenaFlood({warn:i===0?.9:.01,T:.95,safe,dps:cDmg()*5,col:0x050000,pc:0xff2a10,hurt:'Земля провалюється!'})}})});
    timers.push({t:path.length*.85+.6,fn:()=>{if(m.dead)return;const s=cell(final[0],final[1]);banner('Удар Першого Бога!','');addFx(big,.5,(e,k)=>{big.position.y=lerp(16,-4,k)});
      timers.push({t:.5,fn:()=>{shake(1.4);flash(0,0,0xff3010,6);SFX.big();if(enemyCanHit()&&Math.hypot(P.x-s.x,P.z-s.z)>s.r)hurtPlayer(0,{pct:.7});for(let i=0;i<30;i++){const x=rnd(-A.w/2,A.w/2),z=rnd(-A.d/2,A.d/2);dustPuff(x,z,4,0x3a2a24,1.6)}
        addFx(big,1.5,(e,k)=>{big.position.y=-4-k*30});darkenWorld(false);G.heart.want=.6;m.untarget=false;m.vuln=10;m.x=0;m.z=0;banner('Серце відкрите!','10 секунд — бий з усієї сили');camShot('focus',{tp:{x:0,y:2,z:0},dur:2,zoom:3,k:.5,wmax:.6,pri:3})}})}})}})}
AI.firstgod=function(m,dt,c){if(!m.G)godInit(m);const G=m.G,k=m.hp/m.maxHp;
  G.hands.forEach(H=>godHandTick(m,H,dt));
  if(m.vuln>0){m.vuln-=dt;if(m.vuln<=0){m.finalDone=1;m.finalOn=0;banner('Серце знову під бронею','Але воно вже вразливіше')}}
  if(m.phase===1&&k<.66){godPhase(m,2);return}if(m.phase===2&&k<.33){godPhase(m,3);return}if(m.phase===3&&!m.finalOn&&!m.finalDone&&k<.12){godFinal(m);return}
  if(m.finalOn&&!(m.vuln>0)){actTick(m,dt);return}if(m.vuln>0){actTick(m,dt);return}
  if(m.phase===1){const r=G.hands.find(H=>H.st==='rest');if(r){m.untarget=false;m.x=r.x;m.z=r.z;m.r=3.4}else m.untarget=true}
  else if(m.phase===2&&!(m.act&&m.act.name==='phase')){m.untarget=false;const r=G.hands.find(H=>H.st==='rest');if(r&&Math.hypot(P.x-r.x,P.z-r.z)<Math.hypot(P.x,P.z+A.d/2-1.5)){m.x=r.x;m.z=r.z;m.r=3.4}else{m.x=0;m.z=-A.d/2+1.6;m.r=3.2}}
  else if(m.phase===3&&!(m.act&&m.act.name==='phase')){m.untarget=false;m.x=0;m.z=0;m.r=3.6}
  if(brain(m,dt,c,GOD))return};
function godHandTick(m,H,dt){const g=H.g;H.t+=dt;H.curl+=((H.st==='hover'||H.st==='rise'?.15:H.st==='hold'?1.2:H.st==='sweep'?.6:0)-H.curl)*Math.min(1,dt*5);
  if(H.st==='rise'){H.y+=(0-H.y)*Math.min(1,dt*1.4);if(Math.random()<.6)dustPuff(H.x+rnd(-3,3),H.z+rnd(-3,3),3,0x3a2a24,1.4);if(H.t>2.2)godHandState(H,'rest',0,{rest:3})}
  else if(H.st==='hover'){const lockT=H.track;if(H.t<lockT){H.tx=P.x;H.tz=P.z}H.x+=(clamp(H.tx,-A.w/2+3,A.w/2-3)-H.x)*Math.min(1,dt*3);H.z+=(clamp(H.tz,-A.d/2+3,A.d/2-3)-H.z)*Math.min(1,dt*3);H.y+=(H.ty-H.y)*Math.min(1,dt*3);
    if(H.mark){H.mark.position.set(H.tx,gY(H.tx,H.tz)+.15,H.tz);H.markD.material.opacity=.12+Math.min(1,H.t/(lockT+H.lock))*.4}
    if(H.t>=lockT+H.lock){godHandState(H,'slam',0,{sy:H.y})}}
  else if(H.st==='slam'){H.y=lerp(H.sy,0,Math.min(1,H.t/.22));H.x=H.tx;H.z=H.tz;if(H.t>=.22){if(H.mark){scene.remove(H.mark);H.mark=null}shake(.9);SFX.big();shockwave(H.x,H.z,H.R+1,0xff2a10,.5);dustPuff(H.x,H.z,30,0x3a2a24,2);decal(H.x,H.z,H.R*2,crackTex(),0xff2a10,.7);
    if(hitsPlayer(H.x,H.z,H.R))hurtPlayer(H.dmg,{kb:6,kbFrom:{x:H.x,z:H.z}});godHandState(H,'rest',0,{rest:m.phase>=2?2.4:3.2})}}
  else if(H.st==='rest'){H.rest-=dt;if(H.rest<=0)godHandState(H,'sink',0)}
  else if(H.st==='sink'){H.y+=(-16-H.y)*Math.min(1,dt*1.8);if(H.t>1.6)godHandState(H,'under',0)}
  else if(H.st==='sweepW'){H.y+=(-.2-H.y)*Math.min(1,dt*4);if(H.t>1.2)godHandState(H,'sweep',0,{hit:0})}
  else if(H.st==='sweep'){H.x+=H.ux*22*dt;if(Math.random()<.8)dustPuff(H.x,H.z+rnd(-2,2),2,0x3a2a24,1.4);if(!H.hit&&enemyCanHit()&&Math.abs(P.x-H.x)<2.2&&Math.abs(P.z-H.z)<2.4){H.hit=1;godHandState(H,'hold',0);banner('Схоплено!','Рука стискає тебе')}if(Math.abs(H.x)>A.w/2+4)godHandState(H,'sink',0)}
  else if(H.st==='hold'){P.x=H.x;P.z=H.z;P.rootT=.15;H.y+=(3-H.y)*Math.min(1,dt*3);if(Math.floor(H.t/.4)!==Math.floor((H.t-dt)/.4))hurtPlayer(m.dmg*.45,{pct:.02});if(H.t>1.6){P.kb={x:-H.side*16,z:rnd(-6,6),t:.35};P.inv=.4;godHandState(H,'sink',0)}}
  g.position.set(H.x,gY(H.x,H.z)+H.y,H.z);g.rotation.y=H.side>0?-.3:.3;g.rotation.x=H.st==='hover'?.25:H.st==='sweep'?-.2:0;g.userData.fingers.forEach((f,i)=>f.forEach((s,k2)=>{s.rotation.x=H.curl*(.5+k2*.2)+Math.sin(performance.now()/600+i)*.03}))}
{const _hm=hurtMob;hurtMob=function(m,d,o={}){if(m&&m.type==='firstgod'){if(m.vuln>0)d*=3;else if(m.phase>=3)d*=m.finalDone?1.4:.55;if(!m.finalDone&&!m.finalOn&&m.phase>=3){const floor=m.maxHp*.105;const real=d*(P?P.dmgMul||1:1);if(m.hp-real<floor)d=Math.max(0,(m.hp-floor)/(P?P.dmgMul||1:1))}
    else if(!m.finalDone&&m.phase<3){const floor=m.maxHp*(m.phase===1?.655:.325);const real=d*(P?P.dmgMul||1:1);if(m.hp-real<floor)d=Math.max(0,(m.hp-floor)/(P?P.dmgMul||1:1))}}return _hm(m,d,o)}}
TPOSE.firstgod=(m,dt)=>{const G=m.G;if(!G)return;const t=performance.now()/1000;
  G.eye.open+=(G.eye.want-G.eye.open)*Math.min(1,dt*.7);G.eye.lids[0].rotation.x=-1.15*G.eye.open;G.eye.lids[1].rotation.x=1.15*G.eye.open;if(G.eye.open>.1)G.eye.g.lookAt(P.x,gY(P.x,P.z)+1,P.z);
  G.heart.y+=(G.heart.want-G.heart.y)*Math.min(1,dt*.6);G.heart.g.position.y=gY(0,0)+G.heart.y;const beat=Math.pow(Math.max(0,Math.sin(t*(m.phase>=3?6.5:5))),8);G.heart.g.scale.setScalar(1+beat*.1+(m.vuln>0?.08:0));
  if(G.heart.y>-2){G.light.intensity=1.5+beat*2.5+(m.vuln>0?3:0);if(Math.random()<.4)emit(rnd(-3,3),gY(0,0)+rnd(.5,4),rnd(-3,3),{col:0xff2010,col2:0x200000,spd:.5,up:2,life:.7,size:.5})}};
/* victory and the unique rewards */
const GODSLAYER=()=>localStorage.getItem('dng_godslayer')==='1';
{const _bd=bossDead;bossDead=function(m){if(m.type!=='firstgod')return _bd(m);S.boss=null;$('bossWrap').style.display='none';mobs.slice().forEach(o=>{if(!o.def.prop)killMob(o,true)});S.godWin=1;
  const G=m.G;if(G){G.parts.forEach(p=>addFx(p,3,(e,k)=>{p.position.y-=.06;if(p.scale)p.scale.multiplyScalar(.995)}))}darkenWorld(false);shake(1.2);flash(0,0,0xff3010,6);SFX.big();
  const first=!GODSLAYER();localStorage.setItem('dng_godslayer','1');banner('Перший Бог упав','Серце Землі зупинилось');camShot('focus',{tp:{x:0,y:2,z:0},dur:4,zoom:5,k:.5,wmax:.8,pri:4});later(()=>{if(!S.over)gameOver(true)},5200)}}
{const _go=gameOver;gameOver=function(win){const g=S.godWin;_go(win);if(win&&g){$('overT').textContent='Перший Бог переможений!';$('overP').innerHTML=`Ти зупинив серце планети героєм «${P.c.name}» на складності «${diffInfo().n}».<br><br><b>Нагороди назавжди:</b> титул «Той, хто приспав Першого Бога», легендарний предмет «Серце Першого Бога» в торговця, багряна аура героя і дар мудреця «Рука Першого Бога».`}S.godWin=0}}
ITEM.godheart={n:'Серце Першого Бога',p:2600,s:{hp:600,dmg:34,amp:.12,armor:8,spell:.15,aoe:.15,hpr:5},c:'#ff3a20',ico:'heart',big:1,leg:1,cat:'def'};
if(GODSLAYER()&&typeof COMPS!=='undefined'&&!COMPS.includes('godheart'))COMPS.push('godheart');
PERKS.push({id:'godhand',n:'Рука Першого Бога',d:'Кожні 12 с кам’яна рука б’є найбільший гурт ворогів поруч: 300% урону в радіусі 4 м',ico:'hammer',c:'#ff4a20',god:1});
{const _ip=PERKS.slice();if(!GODSLAYER()){const i=PERKS.findIndex(p=>p.id==='godhand');if(i>=0)PERKS.splice(i,1)}}
{const _pt=perkTick;perkTick=function(dt){_pt(dt);if(!P||P.dead||P.perk!=='godhand')return;P.ghT=(P.ghT??4)-dt;if(P.ghT>0)return;let best=null,bn=0;for(const m of mobs){if(!targetable(m)||m.def.prop)continue;if(Math.hypot(m.x-P.x,m.z-P.z)>12)continue;let n=0;for(const o of mobs)if(!o.dead&&!o.def.prop&&Math.hypot(o.x-m.x,o.z-m.z)<4)n++;if(n>bn){bn=n;best=m}}
  if(!best)return;P.ghT=12;const x=best.x,z=best.z;const h=godHand(1);h.scale.setScalar(.5);scene.add(h);addFx(h,.9,(e,k)=>{h.position.set(x,gY(x,z)+(1-Math.min(1,k*2.2))*10,z);if(k>.8)h.scale.multiplyScalar(.9)});
  timers.push({t:.45,fn:()=>{shockwave(x,z,4,0xff4a20,.5);dustPuff(x,z,16,0x3a2a24,1.4);shake(.3);dmgArea(x,z,4,P.dmg*3,{nocrit:1,col:'#ff8050'})}})}}
{const _sg=startGame;startGame=function(cls,quick){_sg(cls,quick);if(GODSLAYER()&&P){P.title='Той, хто приспав Першого Бога';const r=new THREE.Mesh(new THREE.RingGeometry(.7,.85,32),bmat(0xff3010,.5,true));r.rotation.x=-Math.PI/2;r.position.y=.06;P.mesh.add(r);P.godRing=r;
  if(!quick)timers.push({t:1.6,fn:()=>banner('Титул: '+P.title,'Багряна аура Першого Бога з тобою')})}}}
{const _up=update;update=function(dt){_up(dt);if(P&&P.godRing&&!P.dead){P.godRing.rotation.z+=dt;if(Math.random()<.25)emit(P.x+rnd(-.6,.6),gY(P.x,P.z)+rnd(.2,1.8),P.z+rnd(-.6,.6),{col:0xff3010,col2:0x400000,spd:.2,up:1,life:.6,size:.22})}}}
