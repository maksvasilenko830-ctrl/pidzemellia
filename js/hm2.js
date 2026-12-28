/* Visual remaster, stage 2 (part 2): Thunderer, Geomancer, Aeromancer, Matter mage — on hmkit.js, the tank is the reference.
   Visual only: hooks read the skills' state and draw; no damage, range, duration or timer changes. */
/* find effects a skill just registered (to restyle a flat disc it drew) */
function hmNewFx(n0,test){const out=[];for(let i=n0;i<fx.length;i++){const o=fx[i].obj;if(o&&test(o))out.push(fx[i])}return out}

/* ======================= 6. ГРОМОВЕРЖЕЦЬ ======================= */
hmWrapBuild('zeus',(g,u)=>{
  hmRestyle(g,{0xe6bd58:['gold',0xe0b450],0xf3efe4:['cloth',0xf0ece2],0xf4f4f4:'cloth',0x7a5a34:'leather',0x8a6a40:['dark',0x6a7488]});
  const mS=hmMat('metal',0xb4c6e6),mD=hmMat('metal',0x7488b0),mG=hmMat('gold',0xe0b450),mC=hmMat('cloth',0x1e3c7a),mL=hmMat('leather',0x5a3a22),gB=hmMat('glow',0x8ad0ff,{ei:1.8});
  const tb=hmBox(u.torsoMesh),R0=Math.max(.22,(tb.max.x-tb.min.x)/2),D=Math.max(.16,(tb.max.z-tb.min.z)/2),sz=D/R0;
  /* blue-steel breastplate in two curved layers with a gold rim and a glowing bolt sigil; a back plate */
  [[.02,.2,2.6,1.07],[-.17,.14,2.4,1.05]].forEach(([y,h,arc,k],i)=>{const sh=hmShell(u.chest,R0*k,R0*(k+.02),h,arc,i?mD:mS,y,0);sh.scale.z=sz*1.06;const tr=hmRing(u.chest,R0*(k+.02),y-h/2+.004,.008,mG,arc,Math.PI/2-arc/2);tr.scale.set(1,sz*1.07,1)});
  {const bk=hmShell(u.chest,R0*1.05,R0*1.07,.32,2.2,mD,-.05,0,Math.PI);bk.scale.z=sz*1.05}
  hmM(u.chest,new THREE.BoxGeometry(.03,.14,.012),gB,.0,-.02,D*1.14,0,0,.5);hmM(u.chest,new THREE.BoxGeometry(.03,.1,.012),gB,-.02,-.1,D*1.14,0,0,-.6);
  /* metal pauldrons with gold trims and studs */
  [[u.armL,-1],[u.armR,1]].forEach(([a,s])=>{if(a)hmPauldron(a,s,{r:.17,lames:2,mat:mS,trim:mG,studs:mG,tilt:.3})});
  /* storm-blue cape on gold clasps */
  hmTails(u.chest,[{x:-.17,y:.16,z:-D-.05,w:.3,len:1.15,rx:.12,taper:1.15,tear:.04,k:1.1},{x:.17,y:.16,z:-D-.05,w:.3,len:1.12,rx:.12,taper:1.15,tear:.04,k:1.1}],mC);
  [-1,1].forEach(s=>hmM(u.chest,new THREE.CylinderGeometry(.045,.045,.03,12),mG,s*R0*.8,.15,D*.6,Math.PI/2,0,0));
  /* bracers in blue steel with the old glow strips; a leather war belt with a gold boss */
  [u.elbowL,u.elbowR].forEach(e=>{if(e)hmBracer(e,mS,mG,{y:-.18,len:.2,r:.09})});hmM(u.hips,new THREE.CylinderGeometry(.06,.06,.03,14),mG,0,.0,D*1.12,Math.PI/2,0,0);
});
if(R2STYLE.zeus)Object.assign(R2STYLE.zeus,{lean:.12});
HMC.zeus={chain:0,ci:0,
  cast(i,a){const u=P.mesh.userData,h=hmAt(u.handR||P.mesh),hx=h.x,hy=h.y,hz=h.z;
    /* every cast: electricity gathers in the hand first */for(let k=0;k<6;k++){const an=rnd(0,TAU);hmThread(hx+Math.sin(an)*.6,hy+rnd(-.3,.4),hz+Math.cos(an)*.6,hx,hy,hz,0xbfe8ff,.12,.05)}hmFlash(hx,hy,hz,.8,0xbfe8ff,.15);
    if(i===0){this.chain=1.2;this.ci=0}
    if(i===2){/* the body folds into an electric outline and is gone */if(typeof askGhost==='function')askGhost(P.mesh,0x8ad0ff,.3,.7);this.stepT=0}
    if(i===3&&!(typeof UK!=='undefined'&&UK.cast.zeus)){/* weapon raised: a bolt climbs from the hand to the sky, storm clouds gather */hmThread(hx,hy,hz,hx+rnd(-.5,.5),hy+12,hz+rnd(-.5,.5),0xe8f6ff,.35,.3);this.storm=4.6}},
  tick(dt,u,s2){if(this.chain>0)this.chain-=dt;
    /* C: a short speed accent — streaks behind him while the haste lasts */
    if(P.buff&&P.buff.spd>0&&s2.spd>2&&Math.random()<.5){const y=gY(P.x,P.z)+rnd(.4,1.6),vx=s2.vx,vz=s2.vz,d=Math.hypot(vx,vz)||1;hmThread(P.x-vx/d*.3,y,P.z-vz/d*.3,P.x-vx/d*1.6,y,P.z-vz/d*1.6,0xbfe8ff,.12,.04)}
    /* V: a dark storm roof over the field while the storm picks its targets */
    if(this.storm>0){this.storm-=dt;if(Math.random()<.35){const an=rnd(0,TAU),r=rnd(7,11),x=P.x+Math.sin(an)*r,z=P.z+Math.cos(an)*r;afxPuff('cloud',x,gY(x,z)+8+rnd(-1,1),z,rnd(2.5,3.5),0x2a3448,1.6,{vx:rnd(-.5,.5),alpha:.28})}
      if(Math.random()<.08){const x=P.x+rnd(-9,9),z=P.z+rnd(-9,9),y=gY(x,z)+9;hmThread(x,y,z,x+rnd(-3,3),y+rnd(-1,1),z+rnd(-3,3),0xd8f0ff,.12,.12)}}}};
/* chain lightning: the first discharge is the thickest, each jump thinner, each with its own flash */
if(typeof lightning==='function'){const _lt=lightning;lightning=function(x0,y0,z0,x1,y1,z1){const r=_lt(x0,y0,z0,x1,y1,z1);try{const Z=HMC.zeus;if(P&&P.cls==='zeus'&&Z.chain>0&&y1>y0-4&&y1<y0+4){const w=Math.max(.1,.46-Z.ci*.06);Z.ci++;afxBolt(x0,y0,z0,x1,y1,z1,0xe8f6ff,.2,w,.3);hmFlash(x1,y1,z1,.9+w,0xd8f0ff,.14);hmSparks(x1,y1,z1,5,0xbfe8ff,5)}}catch(e){}return r}}
/* a bolt from the sky: bright core, branching light cracks on the ground, dust, and a short after-pulse */
if(typeof skyBolt==='function'){const _sb=skyBolt;let n=0,tw=0;skyBolt=function(x,z,col){const r=_sb(x,z,col);try{if(P&&P.cls==='zeus'&&!(typeof UK!=='undefined'&&UK.zv>0)){const now=performance.now();if(now-tw>1000){tw=now;n=0}n++;const y=gY(x,z);
  const c=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,16,8,1,true),new THREE.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));addFx(c,.16,(e,k)=>{c.position.set(x,y+8,z);c.scale.set(1-k*.7,1,1-k*.7);c.material.opacity=.9*(1-k)});
  if(n<=8){fxDecal(x,z,3.2,crackTex(),0x8ad0ff,.85,rnd(0,TAU));dustPuff(x,z,8,0x9a9aa0,1);timers.push({t:.22,fn:()=>afxSoftRing(x,z,2.6,0xbfe8ff,.3,{s0:.3,s1:1.2,a:.8})})}}}catch(e){}return r}}
/* thunder step: an electric rupture where he lands */
{const Z=HMC.zeus,_t=Z.tick;Z.tick=function(dt,u,s2){_t.call(this,dt,u,s2);if(this.stepT!=null){this.stepT+=dt;if(this.stepT>.12){this.stepT=null;const y=gY(P.x,P.z)+1;for(let k=0;k<7;k++){const an=k/7*TAU;afxBolt(P.x,y,P.z,P.x+Math.sin(an)*2.2,y-.6,P.z+Math.cos(an)*2.2,0xbfe8ff,.2,.18,.4)}hmFlash(P.x,y,P.z,1.6,0xd8f0ff,.16);afxSoftRing(P.x,P.z,2.4,0x8ad0ff,.3,{s0:.3,s1:1.2,a:.9})}}}}

/* ======================= 7. ГЕОМАНТ ======================= */
hmWrapBuild('earth',(g,u)=>{
  hmRestyle(g,{0x6a4a2a:['cloth',0x6e4c2c],0x3a2a1a:'cloth',0x2a1a10:'leather',0x3a2a18:'leather',0x4a6a2a:['cloth',0x4c6a2c],0x4a3018:'wood',0xb08a40:['gold',0xb08a40]});
  const mSt=hmMat('stone',0x7a7468),mSl=hmMat('stone',0x5a5a5e),mO=hmMat('stone',0xa07a4a),mA=hmMat('glow',0xffa030,{ei:1.5}),mR=hmMat('leather',0x6a4a2a),mQ=hmMat('crystal',0xd8f0ff,{e:0x9ad0ff,ei:.3}),mAm=hmMat('crystal',0xffb040,{e:0xff8a10,ei:.8});
  const tb=hmBox(u.torsoMesh),R0=Math.max(.22,(tb.max.x-tb.min.x)/2),D=Math.max(.16,(tb.max.z-tb.min.z)/2);
  /* slate and ochre plates on the chest with amber veins running through the cracks */
  [[-.12,.06,.0,.9],[.12,.05,.02,.85],[0,-.12,.0,1],[-.16,-.24,.0,.8],[.15,-.25,.0,.8]].forEach(([x,y,r,s],i)=>{const p=hmM(u.chest,new THREE.DodecahedronGeometry(.1*s,0),i%2?mSl:mSt,x,y,D*1.02,rnd(-.2,.2),rnd(-.3,.3),r,[1.25,1,.45]);
    hmM(u.chest,new THREE.BoxGeometry(.09*s,.008,.008),mA,x,y+.01,D*1.02+.045*s,0,0,rnd(-.6,.6))});
  /* a rope belt with stones, mineral talismans on cords */
  hmRing(u.hips,.315,.0,.018,mR);for(let k=0;k<5;k++){const a=(k-2)*.45;hmM(u.hips,new THREE.DodecahedronGeometry(.04,0),k%2?mO:mSl,Math.sin(a)*.33,-.02,Math.cos(a)*.33)}
  [[-.12,mAm],[.04,mQ],[.16,mAm]].forEach(([x,m],k)=>{hmTube(u.chest,[[x-.05,.15,D*.9],[x,.0-k*.03,D*1.2],[x+.03,-.06-k*.03,D*1.22]],.005,mR,8,4);hmM(u.chest,new THREE.OctahedronGeometry(.032,0),m,x+.03,-.1-k*.03,D*1.24,0,0,0,[1,1.6,1])});
  /* moss tufts on the shoulders, a stone pendant at the staff head */
  [[u.armL,-1],[u.armR,1]].forEach(([a,s])=>{if(a)for(let k=0;k<3;k++)hmM(a,new THREE.SphereGeometry(.05,6,5),hmMat('fur',0x4c6a2c),s*(.05+k*.05),.16-k*.02,rnd(-.08,.08))});
  if(u.weapon){hmRing(u.weapon,.06,.9,.014,mR);hmRing(u.weapon,.06,.84,.014,mR)}
});
HMC.earth={plates:null,wall:[],
  cast(i,a){const u=P.mesh.userData;
    if(i===3&&!(typeof UK!=='undefined'&&UK.cast.earth)){/* the falling mountain's shadow grows where it will land */const d=Math.min(Math.hypot(mw.x-P.x,mw.z-P.z),14),x=P.x+a.x*d,z=P.z+a.z*d;const sh=new THREE.Mesh(new THREE.CircleGeometry(2.6,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthWrite:false}));sh.rotation.x=-Math.PI/2;
      addFx(sh,.95,(e,k)=>{sh.position.set(x,gY(x,z)+.08,z);sh.scale.setScalar(.3+.9*k);sh.material.opacity=.55*k});this.fall={x,z,t:0}}},
  tick(dt,u,s2){
    /* stone skin: plates fly up from the ground onto the body, chip off one by one under hits */
    const on=P.shield2>0;if(u.shell)u.shell.visible=false;
    if(on&&!this.plates){const slots=[[u.chest,0,.05,.32],[u.chest,-.18,-.12,.28],[u.chest,.18,-.12,.28],[u.chest,0,0,-.3],[u.armL,-.06,-.05,0],[u.armR,.06,-.05,0],[u.legL,0,-.15,.1],[u.legR,0,-.15,.1]];
      this.lost=0;this.plates=slots.filter(s=>s[0]).map(([b,x,y,z],k)=>{const m=hmM(b,hmG('plate',()=>new THREE.DodecahedronGeometry(.11,0)),hmMat('stone',k%2?0x7a7468:0x8a7a5e),x,y,z,0,0,0,[1.2,1,.5]);m.lookAt(b.localToWorld(new THREE.Vector3(x*3,y,z*3)));m.userData.t=-k*.05;m.scale.setScalar(.01);return m});this.sh0=P.shield2;this.total=this.plates.length;
      dustPuff(P.x,P.z,10,0x8a7a60,1)}
    if(this.plates){this.plates.forEach(m=>{if(m.userData.t<.35){m.userData.t+=dt;const k=clamp(m.userData.t/.35,0,1);m.scale.set(1.2*k,k,.5*k);if(k>.05&&k<.25&&Math.random()<.3){const p=hmAt(m);afxPuff('cloud',p.x,p.y,p.z,.25,0x8a7a60,.4,{vy:.3,alpha:.6})}}});
      const want=on?Math.max(0,this.total-Math.floor((1-P.shield2/Math.max(1,this.sh0))*this.total)):0;
      while(this.plates.length>want){const m=this.plates.pop();const p=hmAt(m),px=p.x,py=p.y,pz=p.z;m.parent&&m.parent.remove(m);
        for(let k=0;k<5;k++){const c=new THREE.Mesh(hmG('chip4',()=>new THREE.DodecahedronGeometry(.04,0)),hmMat('stone',0x7a7468)),vx=rnd(-3,3),vz=rnd(-3,3),vy=rnd(1,3);addFx(c,.7,(e,kk)=>{const t=e.t;c.position.set(px+vx*t,py+vy*t-6*t*t,pz+vz*t);c.rotation.set(t*9,t*7,0)})}afxPuff('cloud',px,py,pz,.4,0x9a8a70,.5,{vy:.4,alpha:.7})}
      if(!on&&!this.plates.length){this.plates=null}}
    /* the wall: cone spikes become slab plates along its line, crumbling when they sink */
    for(let i=this.wall.length-1;i>=0;i--){const W=this.wall[i];if(!W.e.obj.parent){this.wall.splice(i,1);continue}const k=W.e.t/W.e.life;if(k>.9&&!W.crumb){W.crumb=1;const p=W.e.obj.position;dustPuff(p.x,p.z,6,0x7a6a50,1.1);hmSparks(p.x,p.y+1,p.z,4,0x8a7a60,3,{r:.3})}}
    if(this.fall){this.fall.t+=dt;if(this.fall.t>1.6)this.fall=null}},
  clear(){if(this.plates){this.plates.forEach(m=>m.parent&&m.parent.remove(m));this.plates=null}this.wall.length=0}};
/* spikes: faceted stone, a crack where each breaks out, chips and dust */
if(typeof rockSpike==='function'){const _rs=rockSpike;rockSpike=function(x,z,s){const r=_rs(x,z,s);try{if(P&&P.cls==='earth'){fxDecal(x,z,1.8*(s||1),crackTex(),0x2a1a10,.75,rnd(0,TAU));const y=gY(x,z);for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.DodecahedronGeometry(.06,0),hmMat('stone',0x8a7a5e)),vx=rnd(-3,3),vz=rnd(-3,3),vy=rnd(3,6);addFx(c,.8,(e,kk)=>{const t=e.t;c.position.set(x+vx*t,Math.max(y+.04,y+.3+vy*t-9*t*t),z+vz*t);c.rotation.set(t*8,t*6,0)})}
  afxPuff('cloud',x,y+.3,z,.7,0x8a7a60,.6,{vy:.6,alpha:.7})}}catch(e){}return r}}
/* the stone wall and the quake hook into the skill casts */
{const _us=useSkill;useSkill=function(i){const n0=fx.length,pre=P?{c:P.cds[i+1]}:null;const r=_us(i);try{if(P&&P.cls==='earth'&&pre&&P.cds[i+1]!==pre.c&&P.cds[i+1]>0){
  if(i===1){const a=aimDir(),ry=Math.atan2(-a.z,a.x);hmNewFx(n0,o=>o.isMesh&&o.geometry&&o.geometry.type==='ConeGeometry'&&Math.abs(o.geometry.parameters.height-2.6)<.01).forEach((e,k)=>{const m=e.obj;
      m.geometry=new THREE.BoxGeometry(1.05,2.6,.55,1,3,1);const p=m.geometry.attributes.position;for(let q=0;q<p.count;q++){if(p.getY(q)>1.2)p.setY(q,p.getY(q)+rnd(-.35,.15));p.setX(q,p.getX(q)+rnd(-.05,.05))}m.geometry.computeVertexNormals();m.material=hmMat('stone',k%2?0x7a7468:0x6a6458);m.rotation.set(rnd(-.06,.06),ry+rnd(-.12,.12),rnd(-.08,.08));HMC.earth.wall.push({e})})}
  if(i===2){const n=hasAug('earth_c')?5:3;for(let w=0;w<n;w++)timers.push({t:w*.45,fn:()=>{if(!P)return;const y=gY(P.x,P.z);fxDecal(P.x,P.z,4.5,crackTex(),0x2a1a10,.8,rnd(0,TAU));hmFlash(P.x,y+.4,P.z,1.4,0xc89050,.15);
    for(let k=0;k<12;k++){const an=rnd(0,TAU),rr=rnd(.8,5.5),x=P.x+Math.sin(an)*rr,z=P.z+Math.cos(an)*rr,c=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.05,.1),0),hmMat('stone',0x8a7a5e)),gy=gY(x,z),vy=rnd(2.5,4.5),dl=w*.02+rr*.04;
      addFx(c,1,(e,kk)=>{const t=Math.max(0,e.t-dl);c.position.set(x,Math.max(gy+.04,gy+vy*t-9*t*t),z);c.rotation.set(t*6,t*4,0)})}}})}}}catch(e){console.error(e)}return r}}
/* the mountain's impact: a dust column and a radial wave with the eight chunks */
{const _sh=shoot;shoot=function(o){const r=_sh(o);try{if(P&&P.cls==='earth'&&o.from==='p'&&o.pierce&&o.spin&&o.mesh&&o.mesh.children[0]&&o.mesh.children[0].geometry&&o.mesh.children[0].geometry.type==='DodecahedronGeometry'){const E=HMC.earth,now=performance.now();if(!E.lastImp||now-E.lastImp>300){E.lastImp=now;const x=o.x,z=o.z,y=gY(x,z);
  for(let k=0;k<16;k++)afxPuff('cloud',x+rnd(-1,1),y+.4+k*.35,z+rnd(-1,1),1.6,0x9a8a70,1.4,{vy:2+k*.12,alpha:.75});afxSoftRing(x,z,6,0xa08a60,.5,{s0:.2,s1:1.2,a:.9});fxDecal(x,z,9,crackTex(),0x2a1a10,.9,rnd(0,TAU))}hmTrail(o.mesh,0x8a7a5e,.6,.15)}}catch(e){}return r}}

/* ======================= 8. АЕРОМАНТКА ======================= */
hmWrapBuild('air',(g,u)=>{
  hmRestyle(g,{0xe8f4f8:['silk',0xeef6fa],0xf4f8fa:['silk',0xf6fafc],0x7ac0d4:'silk',0x4a7a88:'cloth',0x3a5a68:'leather',0x9ad0e0:'silk',0xbfe8f0:'silk',0x4ab8c8:['silk',0x3ab0c4],0xc8d8e8:['metal',0xd0dcea]});
  const mSi=hmMat('silk',0xeef6fa),mT=hmMat('silk',0x3ab0c4),mT2=hmMat('silk',0x8ad8e8),mAg=hmMat('metal',0xd0dcea),mGm=hmMat('crystal',0x9af6ff,{e:0x40d0e0,ei:.7});
  /* long scarves from the shoulders and a waist sash with tails — they stream behind her */
  hmTails(u.chest,[{x:-.16,y:.17,z:-.12,w:.11,len:1.05,rx:.2,rz:.12,taper:.6,tear:.03,k:1.4,mat:mT},{x:.16,y:.17,z:-.12,w:.11,len:.95,rx:.2,rz:-.12,taper:.6,tear:.03,k:1.4,mat:mT2},{x:0,y:.18,z:-.16,w:.16,len:.7,rx:.25,taper:.5,tear:.03,k:1.2,mat:mSi}],mT);
  hmTails(u.hips,[{x:.2,y:.02,z:.12,w:.07,len:.62,rz:-.15,taper:.5,tear:.03,k:1.3,mat:mT},{x:.23,y:.02,z:.06,w:.06,len:.5,rz:-.3,taper:.5,tear:.03,k:1.3,mat:mT2}],mT);
  /* bell sleeves of light silk, silver arm rings, a pendant gem */
  [u.elbowL,u.elbowR].forEach(e=>{if(e){hmM(e,new THREE.CylinderGeometry(.07,.14,.2,14,1,true),hmSide(mT2),0,-.2,0);hmRing(e,.075,-.11,.009,mAg);hmRing(e,.072,-.08,.007,mAg)}});
  [u.armL,u.armR].forEach(a=>{if(a)hmRing(a,.085,-.12,.008,mAg)});
  if(u.chest){hmTube(u.chest,[[-.12,.15,.15],[0,.04,.27],[.12,.15,.15]],.005,mAg,10,4);hmM(u.chest,new THREE.OctahedronGeometry(.035,0),mGm,0,.0,.28,0,0,0,[1,1.5,1])}
});
HMC.air={tw:new Set(),blades:new Map(),
  shot(pr){if(pr.pierce&&pr.big&&pr.r>1.2){/* Z: a curved blade of air — a crisp crescent with a wavy edge, dust and leaves torn up behind */const m=pr.mesh;m.children.forEach(c=>{if(c.material)c.material.opacity*=.45});
    const cr=new THREE.Mesh(hmArcGeo(.7,1.35,Math.PI),HM.airM||(HM.airM=(()=>{const q=new THREE.MeshBasicMaterial({map:hmArcTex(),color:0xf0ffff,transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide});CACHED.add(q);return q})()));cr.rotation.x=-Math.PI/2;cr.rotation.z=0;m.add(cr);this.blades.set(pr,{rib:hmRibbon(0xd8fcff,.35),n:0})}},
  cast(i,a){const u=P.mesh.userData;
    if(i===1){/* hands draw the air in, then let it go: spiral flows run out along the cone with dust and leaves */const ang=Math.atan2(a.x,a.z);const h=hmAt(u.handR||P.mesh);for(let k=0;k<8;k++){const an=rnd(0,TAU);afxPuff('glow',h.x+Math.sin(an)*.9,h.y,h.z+Math.cos(an)*.9,.18,0xe8ffff,.18,{vx:-Math.sin(an)*5,vz:-Math.cos(an)*5})}
      for(let k=0;k<3;k++)timers.push({t:.05+k*.07,fn:()=>{if(!P)return;hmArc({x:P.x+a.x*(1.5+k*2),z:P.z+a.z*(1.5+k*2),y:.9,r0:.5+k*.3,r1:1+k*.45,L:4.5,a0:ang+k,sweep:5,life:.35,col:0xf0ffff,sheen:0x9af6e8,tilt:.3,solid:.7})}});
      for(let k=0;k<10;k++){const an=ang+rnd(-.55,.55),s=rnd(8,13);hmLeaf(P.x+a.x,gY(P.x,P.z)+rnd(.3,1.4),P.z+a.z,Math.sin(an)*s,rnd(.5,2),Math.cos(an)*s,k%2?0x9ac050:0xc8b070,.7)}}
    if(i===3){this.eye=0}},
  tick(dt,u,s2){
    /* passive: thin streams slide along legs and cloth while she moves */
    if(s2.mv>.6&&s2.spd>2&&Math.random()<.35){const f=Math.random()<.5?u.legL:u.legR;if(f){const p=hmAt(f,0,-.3,0),px=p.x,py=p.y,pz=p.z,vx=s2.vx,vz=s2.vz,d=Math.hypot(vx,vz)||1;hmThread(px,py,pz,px-vx/d*.9,py+.25,pz-vz/d*.9,0xe8ffff,.18,.035)}}
    for(const [pr,st] of this.blades){const alive=projs.includes(pr);if(alive){const p=pr.mesh.position;st.rib.push(p.x,p.y,p.z);if(Math.random()<.5)afxPuff('cloud',p.x+rnd(-.8,.8),gY(p.x,p.z)+.2,p.z+rnd(-.8,.8),.5,0xc8c0a8,.5,{vy:.6,alpha:.5});if(Math.random()<.3)hmLeaf(p.x,gY(p.x,p.z)+.3,p.z,rnd(-2,2),rnd(1,2.5),rnd(-2,2),0x9ac050,.7);
        if(pr.hit.size>st.n){let i=0;for(const m of pr.hit){if(i++<st.n)continue;hmSlash(m.x,m.z,Math.atan2(pr.vx,pr.vz),0xf0ffff,1)}st.n=pr.hit.size}}
      st.rib.step(dt);if(!alive){st.t=(st.t||0)+dt;if(st.t>.4){st.rib.kill();this.blades.delete(pr)}}}
    /* C: dust and leaves spiral up each tornado; at the end it comes apart into streams */
    for(const tw of this.tw){if(!tw.parent){this.tw.delete(tw);const p=tw.position;for(let k=0;k<10;k++){const an=k/10*TAU;hmArc({x:p.x,z:p.z,y:.5+k*.25,r0:.3,r1:.7,L:2.5,a0:an,sweep:3,life:.4,col:0xf0ffff,sheen:0x9af6e8,solid:.5,s0:1,s1:1.5})}continue}
      const p=tw.position;if(Math.random()<.8){const an=rnd(0,TAU),h=rnd(0,3.2),r=.4+h*.35;afxPuff('cloud',p.x+Math.sin(an)*r,p.y+h,p.z+Math.cos(an)*r,.4,0xc8bca0,.6,{vx:Math.cos(an)*3,vy:1.5,vz:-Math.sin(an)*3,alpha:.55})}
      if(Math.random()<.4){const an=rnd(0,TAU);hmLeaf(p.x+Math.sin(an)*.8,p.y+rnd(.2,2.5),p.z+Math.cos(an)*.8,Math.cos(an)*4,rnd(1,3),-Math.sin(an)*4,Math.random()<.5?0x9ac050:0xc8a050,.6)}}
    /* V: the eye of the storm is drawn by aireye.js */},
  clear(){this.tw.clear();for(const [,st] of this.blades)st.rib.kill();this.blades.clear()}};
if(typeof tornadoMesh==='function'){const _tm=tornadoMesh;tornadoMesh=function(s){const g=_tm(s);try{if(P&&P.cls==='air'&&(s||1)<2)HMC.air.tw.add(g)}catch(e){}return g}}

/* ======================= 9. МАГ МАТЕРІЇ ======================= */
hmWrapBuild('matter',(g,u)=>{
  hmRestyle(g,{0x1a1022:['cloth',0x1c1026],0x120a18:'cloth',0x1a1020:'leather',0x2a1a30:'leather',0x2a2a34:['dark',0x3a3a48]});
  const mP=hmMat('crystal',0xe04ab0,{e:0xe04ab0,ei:.6}),mCy=hmMat('crystal',0x40f0e0,{e:0x40f0e0,ei:.6}),mDk=hmMat('dark',0x3a3a48),mPl=hmMat('dark',0x2a2236);
  const tb=hmBox(u.torsoMesh),R0=Math.max(.22,(tb.max.x-tb.min.x)/2),D=Math.max(.16,(tb.max.z-tb.min.z)/2);
  /* asymmetric: a crystal cluster grows from the left shoulder, metal rings float round the right forearm */
  if(u.armL){[[0,.18,0,.09,mP],[-.07,.14,.05,.06,mCy],[.05,.16,-.05,.055,mP],[-.04,.22,-.04,.045,mCy]].forEach(([x,y,z,s,m])=>hmM(u.armL,new THREE.OctahedronGeometry(s,0),m,x-.04,y,z,rnd(-.4,.4),rnd(0,3),rnd(-.5,.2),[1,2,1]))}
  if(u.elbowR){const rg=new THREE.Group();rg.position.set(0,-.2,0);[.12,.15,.18].forEach((r,k)=>hmM(rg,new THREE.TorusGeometry(r,.01,4,24),mDk,0,k*.04-.04,0,Math.PI/2+k*.2,0,k*.3));u.elbowR.add(rg);u.hmRings=rg}
  /* hexagonal plates on the chest, edged in glowing seams */
  [[0,.02],[-.1,-.08],[.1,-.08],[0,-.18]].forEach(([x,y],k)=>{hmM(u.chest,new THREE.CylinderGeometry(.065,.065,.02,6),mPl,x,y,D*1.06,Math.PI/2,0,0);hmM(u.chest,new THREE.TorusGeometry(.066,.006,3,6),k%2?mCy:mP,x,y,D*1.075,0,0,Math.PI/6)});
  /* belt with a crystal buckle */
  hmM(u.hips,new THREE.OctahedronGeometry(.05,0),mCy,0,0,D*1.15,0,0,0,[1.2,1.2,.6]);
});
HMC.matter={sh:new Map(),wells:[],holes:[],
  shot(pr){if(pr.ret&&pr.spin&&pr.pierce){/* Z: faceted crystal shards replace the plain tetrahedra; each forms at the palm with a glint */const c=pr.mesh.children[0];if(c&&c.material){const col=c.material.color.getHex();c.visible=false;
    pr.mesh.add(new THREE.Mesh(hmG('shard',()=>new THREE.OctahedronGeometry(.17,0)),hmMat('crystal',col,{e:col,ei:.9})));pr.mesh.children[pr.mesh.children.length-1].scale.set(1,1,2.2)}
    const u=P.mesh.userData,h=hmAt(u.handR||P.mesh);if(!this.lastF||performance.now()-this.lastF>100){this.lastF=performance.now();hmFlash(h.x,h.y,h.z,.8,0xff9ae8,.18)}this.sh.set(pr,{n:0})}},
  cast(i,a){const u=P.mesh.userData;
  },
  tick(dt,u,s2){if(u.hmRings){u.hmRings.rotation.y+=dt*1.5;u.hmRings.children.forEach((r,k)=>r.rotation.z+=dt*(k+1)*.8)}
    for(const [pr,st] of this.sh){if(!projs.includes(pr)){this.sh.delete(pr);continue}if(pr.hit.size>st.n){let i=0;for(const m of pr.hit){if(i++<st.n)continue;const y=gY(m.x,m.z)+1.2;hmFlash(m.x,y,m.z,.7,0xff9ae8,.12);hmSparks(m.x,y,m.z,5,0x40f0e0,4,{col2:0xe04ab0})}st.n=pr.hit.size}}
    for(let i=this.wells.length-1;i>=0;i--){const W=this.wells[i];W.t+=dt;if(W.g&&W.g.parent){W.x=W.g.position.x;W.z=W.g.position.z}const y=gY(W.x,W.z);if(W.t<2.5){W.core.position.set(W.x,y+.9,W.z);W.orbs.forEach((o,k)=>{o.position.copy(W.core.position);o.rotation.z+=dt*(1.5+k*.6)*(k%2?1:-1);o.rotation.x=1.2+Math.sin(W.t*2+k)*.25});
        const lens=W.lens;lens.position.set(W.x,y+.9,W.z);const f=(W.t*1.4)%1;lens.scale.setScalar(3.2*(1-f)+.3);lens.material.opacity=.5*f;lens.lookAt(camera.position);
        if(Math.random()<.9){const an=rnd(0,TAU),r=rnd(2,4.2),x=W.x+Math.sin(an)*r,z=W.z+Math.cos(an)*r,gy=gY(x,z),st=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.04,.09),0),hmMat('stone',0x3a3442));const x0=x,z0=z;addFx(st,.55,(e,k)=>{const kk=k*k;st.position.set(x0+(W.x-x0)*kk,gy+.08+.8*kk,z0+(W.z-z0)*kk);st.rotation.set(e.t*8,e.t*6,0)})}}
      else if(!W.done){W.done=1;W.objs.forEach(hmKill);hmFlash(W.x,y+.9,W.z,2.4,0xffffff,.12);hmFlash(W.x,y+.9,W.z,1.6,0xe04ab0,.3);afxSoftRing(W.x,W.z,5,0x40f0e0,.4,{s0:.2,s1:1.2,a:.9});hmSparks(W.x,y+.9,W.z,16,0xe04ab0,8,{col2:0x40f0e0});this.wells.splice(i,1)}}
    for(let i=this.holes.length-1;i>=0;i--){const H=this.holes[i];H.t+=dt;if(H.g&&H.g.parent){H.x=H.g.position.x;H.z=H.g.position.z}const y=gY(H.x,H.z)+2.4;
      if(H.t<4){H.deb.forEach(d=>{d.a+=dt*d.w;d.r=Math.max(.6,d.r-dt*d.fall);d.m.position.set(H.x+Math.cos(d.a)*d.r,y+d.h*Math.min(1,d.r/3),H.z+Math.sin(d.a)*d.r);d.m.rotation.x+=dt*4;if(d.r<=.6){d.r=rnd(3,6.5)}});
        const f=(H.t*1.1)%1;H.lens.position.set(H.x,y,H.z);H.lens.scale.setScalar(5*(1-f)+1.2);H.lens.material.opacity=.45*f;H.lens.lookAt(camera.position)}
      else if(!H.done){H.done=1;H.objs.forEach(hmKill);const yy=y;hmFlash(H.x,yy,H.z,3.5,0xffffff,.16);timers.push({t:.06,fn:()=>{hmFlash(H.x,yy,H.z,2.6,0xe04ab0,.35);afxSoftRing(H.x,H.z,7,0xe04ab0,.5,{s0:.2,s1:1.3,a:.9});afxSoftRing(H.x,H.z,5,0x40f0e0,.45,{s0:.1,s1:1.2,a:.9});hmSparks(H.x,yy,H.z,24,0xffffff,10,{col2:0xe04ab0})}});this.holes.splice(i,1)}}},
  clear(){this.wells.forEach(W=>W.objs.forEach(hmKill));this.holes.forEach(H=>H.objs.forEach(hmKill));this.wells.length=0;this.holes.length=0;this.sh.clear()}};
function hmLens(col){const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));scene.add(m);return m}
/* well and singularity: find the groups the skill made, keep them, dress them in 3D */
{const _us=useSkill;useSkill=function(i){const n0=fx.length,pre=P?{c:P.cds[i+1]}:null;const r=_us(i);try{if(P&&P.cls==='matter'&&pre&&P.cds[i+1]!==pre.c&&P.cds[i+1]>0){const M=HMC.matter;
  if(i===1){hmNewFx(n0,o=>o.isGroup&&o.children.length===2&&o.children[0].geometry&&o.children[0].geometry.type==='RingGeometry').forEach(e=>{const g=e.obj;g.children[0].material.opacity*=.35;const x=0,z=0;
      const core=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),new THREE.MeshBasicMaterial({color:0x05000a}));scene.add(core);const orbs=[0xe04ab0,0x40f0e0,0xe04ab0].map((c,k)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(.7+k*.32,.025,4,40),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(o);return o});
      const lens=hmLens(0xd8b0ff);M.wells.push({g,x,z,t:0,core,orbs,lens,objs:[core,lens,...orbs]})})}
  if(i===3&&!(typeof UK!=='undefined'&&UK.cast.matter)){hmNewFx(n0,o=>o.isGroup&&o.children[0]&&o.children[0].geometry&&o.children[0].geometry.type==='SphereGeometry'&&o.children[0].material&&o.children[0].material.color&&o.children[0].material.color.getHex()===0).forEach(e=>{
      const H={g:e.obj,x:0,z:0,t:0,deb:[],objs:[],lens:hmLens(0xffffff)};H.objs.push(H.lens);
      for(let k=0;k<(hmLow()?10:22);k++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.08,.2),0),hmMat('stone',k%3?0x3a3442:0x5a4a6a));scene.add(m);H.objs.push(m);H.deb.push({m,a:rnd(0,TAU),r:rnd(1.5,6.5),w:rnd(1.5,3.5),fall:rnd(.8,1.6),h:rnd(-.6,.8)})}
      M.holes.push(H)})}
  if(i===2){/* petrify: the stone wave climbs each enemy from the feet to the head */}}}catch(e){console.error(e)}return r}}
/* petrify: a grey ring climbs from feet to head; when it ends the shell cracks and falls */
if(typeof stoneTint==='function'){const _st=stoneTint;stoneTint=function(m,T){const had=m&&m.stoneG;const r=_st(m,T);try{if(P&&P.cls==='matter'&&m&&!had&&m.stoneG){const h=(m.r||.5)*3,x=m.x,z=m.z,rg=new THREE.Mesh(new THREE.TorusGeometry((m.r||.5)*1.3,.06,4,24),new THREE.MeshBasicMaterial({color:0xd8d0c0,transparent:true,opacity:.9,depthWrite:false}));rg.rotation.x=Math.PI/2;
  addFx(rg,.3,(e,k)=>{rg.position.set(m.x,gY(m.x,m.z)+k*h,m.z);rg.material.opacity=.9*(1-k*.6)});timers.push({t:T||1.5,fn:()=>{const y=gY(m.x,m.z);for(let k=0;k<8;k++){const c=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.05,.12),0),hmMat('stone',0x8a8478)),px=m.x+rnd(-.4,.4),pz=m.z+rnd(-.4,.4),py=y+rnd(.3,h),vx=rnd(-2,2),vz=rnd(-2,2);addFx(c,.8,(e,kk)=>{const t=e.t;c.position.set(px+vx*t,Math.max(y+.04,py-5*t*t),pz+vz*t);c.rotation.set(t*7,t*5,0)})}afxPuff('cloud',m.x,y+.6,m.z,.7,0xb8b0a0,.6,{vy:.4,alpha:.6})}})}}catch(e){}return r}}
['zeus','earth','air','matter'].forEach(c=>HM.own.add(c));
