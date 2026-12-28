/* Visual remaster, stage 2 (part 1): Assassin, Archer, Mage, Necromancer — built on hmkit.js, the tank is the reference.
   Models get layered materials and pieces, every passive and Z X C V gets its own gesture, form, contact and fade-out.
   Mechanics, damage, ranges, durations and timers are untouched: these hooks only read state and draw. */
function hmHide(par,test){par.children.slice().forEach(c=>{if(c.isMesh&&test(c))par.remove(c)})}
const hmGeoType=(m,t)=>m.geometry&&m.geometry.type===t;
function hmWrapBuild(cls,fn){const C=CLASSES[cls];if(!C)return;const _b=C.build;C.build=function(...a){const g=_b.apply(this,a),u=g.userData;try{fn(g,u)}catch(e){console.error('hm build '+cls,e)}return g}}
/* a stretch of world-space trail for any point we push each frame */
function hmRibbon(col,w=.12){const R=svxRibbon(col);scene.add(R.mesh);return {R,w,px:null,pz:null,py:null,push(x,y,z){if(this.px!=null){const dx=x-this.px,dz=z-this.pz,d=Math.hypot(dx,dz);if(d>.02){const nx=-dz/d*this.w,nz=dx/d*this.w;HM.V.set(x+nx,y,z+nz);HM.V2.set(x-nx,y,z-nz);R.push(HM.V,HM.V2)}}this.px=x;this.py=y;this.pz=z},
  step(dt){R.step(dt)},kill(){scene.remove(R.mesh);R.mesh.geometry.dispose();R.mesh.material.dispose()}}}
/* red slash across a body: a quick small crescent at its height, crossing the direction of travel */
function hmSlash(x,z,ang,col=0xff2a3a,s=1){hmArc({x,z,y:1.05,r0:.35*s,r1:.85*s,L:2.2,a0:ang+Math.PI/2-1.1,sweep:1.4,life:.22,col,sheen:col,tilt:rnd(-.5,.5),s0:.9,s1:.3,solid:.85})}

/* ======================= 2. ВБИВЦЯ ======================= */
hmWrapBuild('assassin',(g,u)=>{
  const LE=0x2c2326,RED=0x6e0f18;
  hmRestyle(g,{0x2c2326:'leather',0x3a2a22:'leather',0x3a2418:'leather',0x4a3220:'leather',0x3a2c2e:'leather',0x2a1f18:'leather',0x1a1618:'leather',0x1c1618:'leather',0x2a1810:'leather',
    0x141215:['cloth',0x1b191e],0x19171b:['cloth',0x1c1a20],0x1c181c:'cloth',0x1a161a:'cloth',0x0b0a0c:['cloth',0x111013],0x7c1018:['cloth',RED],0x5a0c12:['cloth',0x4a0a10],0x6a5a50:'leather',
    0x8a8078:['dark',0x77706a],0xdfe4ea:'metal',0xc8ccd0:'metal',0x9a8a6a:['dark',0x8a7a5a],0x6a2a2a:['glow',0xff3344]});
  const mL=hmMat('leather',LE),mL2=hmMat('leather',0x3a2c2a),mC=hmMat('cloth',0x1b191e),mR=hmMat('cloth',RED),mM=hmMat('dark',0x77706a),mS=hmMat('metal',0xd8dde4),gR=hmMat('glow',0xff2a3a,{ei:1.8});
  /* the old box plates, stitches, straps and the boxy cloak strips go; curved pieces take their place */
  const keepR=hmMat('cloth',0x4a0a10);hmHide(u.chest,m=>hmGeoType(m,'BoxGeometry')&&m!==u.scarf&&m.material!==keepR&&(m.position.z>.24||m.position.z<-.24)&&m.position.y<.06&&m.position.y>-.5);
  hmHide(u.hips,m=>hmGeoType(m,'BoxGeometry')&&((m.position.z>.15&&m.position.y<.05&&m.position.y>-.15&&!(m.material&&m.material.metalness>.5))||m.position.z<-.24));
  const tb=hmBox(u.torsoMesh),R0=Math.max(.2,(tb.max.x-tb.min.x)/2),D=Math.max(.15,(tb.max.z-tb.min.z)/2),sz=D/R0;
  /* segmented light cuirass: three overlapping curved bands with crimson piping and rivets */
  [[-.02,.12],[-.12,.11],[-.22,.1]].forEach(([y,h],i)=>{const r=R0*(1.06-.03*i);const sh=hmShell(u.chest,r,r*1.02,h,2.5,i%2?mL2:mL,y,0);sh.scale.z=sz*1.04;
    const tr=hmRing(u.chest,r*1.02,y-h/2+.004,.007,mR,2.5,Math.PI/2-1.25);tr.scale.set(1,sz*1.05,1);
    hmRivets(u.chest,[-1.05,1.05].map(a=>[Math.sin(a)*r*1.03,y,Math.cos(a)*r*1.03*sz]),.012,mM)});
  /* diagonal bandolier with sheathed throwing knives and a buckle */
  const zf=R0*sz*1.12;hmBand(u.chest,[[R0*.7,.14,zf*.6],[R0*.3,.0,zf],[-R0*.2,-.16,zf],[-R0*.75,-.34,zf*.7]],.05,mL2,[0,0,0]);
  for(let k=0;k<3;k++){const t=.25+k*.18,x=R0*.3-(R0*.5)*t*1.6,y=-.02-t*.2;hmM(u.chest,new THREE.BoxGeometry(.03,.11,.012),mS,x,y+.04,zf+.02,0,0,.55);hmM(u.chest,new THREE.BoxGeometry(.034,.06,.016),mL,x,y,zf+.024,0,0,.55)}
  hmBuckle(u.chest,R0*.05,-.07,zf+.01,0,1,mM);
  /* asymmetric hood drape and a single layered pauldron on the left shoulder */
  if(u.armL)hmPauldron(u.armL,-1,{r:.13,lames:2,mat:mL,trim:mR,tilt:.35});
  if(u.chest){const dr=hmTails(u.chest,[{x:-R0*.55,y:.2,z:.02,w:.2,len:.42,rx:.15,rz:.25,k:.6}],mC);}
  /* half mask over the left cheek with a crimson slash; eyes catch the light */
  if(u.head){const h=u.head;hmM(h,new THREE.SphereGeometry(.205,14,10,Math.PI*.95,Math.PI*.55,Math.PI*.42,Math.PI*.3),hmSide(hmMat('dark',0x2a2628)),0,-.01,.01);
    hmM(h,new THREE.BoxGeometry(.12,.012,.02),gR,-.09,.03,.205,0,-.35,-.5);}
  /* tattered tails at the back waist and a sash knot with tails at the hip */
  hmTails(u.hips,[{x:-.16,y:.06,z:-D-.04,w:.13,len:.62,rx:.12,rz:.06},{x:-.03,y:.07,z:-D-.05,w:.12,len:.74,rx:.12},{x:.11,y:.06,z:-D-.04,w:.12,len:.55,rx:.12,rz:-.06},{x:.24,y:.05,z:-D+.02,w:.1,len:.48,rx:.1,rz:-.15,mat:mR}],mC);
  hmM(u.hips,new THREE.SphereGeometry(.05,8,6),mR,R0*.92,.02,.08);hmTails(u.hips,[{x:R0*.95,y:.0,z:.08,w:.07,len:.4,rz:-.1,mat:mR,k:.7},{x:R0*.98,y:.0,z:.04,w:.06,len:.32,rz:-.25,mat:mR,k:.7}],mR);
  /* pouches on the belt */
  [[-.2,.24],[.18,.25]].forEach(([x,z])=>hmPouch(u.hips,x,-.02,z,1,mL2,mL,x<0?-.4:.4,mM));
  /* red wrist wraps over the bracers */
  [u.elbowL,u.elbowR].forEach(el=>{if(el){hmRing(el,.068,-.25,.012,mR);hmRing(el,.066,-.22,.01,mR)}});
  /* two different daggers: the right one keeps its red energy groove and gets a curved guard and a gem; the left is a broad parrying blade with a finger ring */
  const wr=u.weapon,wl=u.weapon2;
  if(wr){hmM(wr,new THREE.TorusGeometry(.12,.016,5,14,Math.PI),mM,0,0,.05,0,0,0);hmGem(wr,0,0,-.2,.03,0xff2a3a,1.4)}
  if(wl){const kids=wl.children;if(kids[1])kids[1].visible=false;if(kids[0])kids[0].scale.set(1.45,1,.78);if(kids[2])kids[2].position.z=kids[2].position.z*.78;
    hmM(wl,new THREE.TorusGeometry(.045,.012,5,12),mM,0,0,-.2,0,Math.PI/2,0);hmM(wl,new THREE.BoxGeometry(.03,.02,.14),mM,.07,0,.08,0,.5,0)}
});
if(R2STYLE.assassin)Object.assign(R2STYLE.assassin,{turn:21,bob:.042,crouch:.52});
HMC.assassin={tr:new Map(),storm:null,
  shot(pr){const u=P.mesh&&P.mesh.userData;if(!u)return;
    if(pr.pierce&&pr.spin){/* Z: the big blade — red trail, a separate cut on every body it passes */this.tr.set(pr,{n:0,rib:hmRibbon(0xff2a3a,.18),z:1});return}
    if(pr.h===1.4&&!pr.pierce){/* passive: the dagger forms at the shoulder with a glint, then flies on a thin trail */
      pr.mesh.children.forEach(c=>{if(c.isMesh&&c.geometry&&c.geometry.parameters&&c.geometry.parameters.depth===2)c.visible=false});
      const s=hmAt(u.armR||P.mesh,0,.05,0),sx=s.x,sy=s.y,sz=s.z;hmFlash(sx,sy,sz,.55,0xff4a5a,.16);afxPuff('spark',sx,sy+.1,sz,.5,0xffffff,.18,{});
      this.tr.set(pr,{n:0,rib:hmRibbon(0xff5060,.05),z:0});pr.mesh.scale.setScalar(.25);pr._hmGrow=0}},
  cast(i,a){const u=P.mesh.userData;
    if(i===0){const h=hmAt(u.handR||P.mesh);hmFlash(h.x,h.y,h.z,.8,0xff3a4a,.18)}
    if(i===1){/* the body draws in and darkens, then tears away in smoke */const y=gY(P.x,P.z);for(let k=0;k<10;k++)afxPuff('cloud',P.x+rnd(-.4,.4),y+rnd(.3,1.6),P.z+rnd(-.4,.4),.55,0x1a0a10,.6,{vx:rnd(-1,1),vy:.6,vz:rnd(-1,1),alpha:.8});
      this.squash=.12;this.dashOn=1}
    if(i===2){/* crossed blades: a red pulse runs up the arms and along both daggers */this.rage=.5;const y=gY(P.x,P.z)+1.2;hmFlash(P.x,y,P.z,1.1,0xff2a3a,.2)}
    if(i===3){this.storm={t:0,ribs:[hmRibbon(0xff2a3a,.16),hmRibbon(0xff7080,.12)],tick:null};const h=hmAt(u.handR||P.mesh);hmFlash(h.x,h.y,h.z,1,0xff3a4a,.2);const h2=hmAt(u.handL||P.mesh);hmFlash(h2.x,h2.y,h2.z,1,0xff3a4a,.2)}},
  tick(dt,u,s2){
    /* projectiles we follow */
    for(const [pr,st] of this.tr){const alive=projs.includes(pr);if(alive){const m=pr.mesh;st.rib.push(m.position.x,m.position.y,m.position.z);
        if(pr._hmGrow!=null&&pr._hmGrow<1){pr._hmGrow=Math.min(1,pr._hmGrow+dt*8);m.scale.setScalar(.25+.75*pr._hmGrow)}
        if(st.z&&pr.hit.size>st.n){let i=0;for(const mob of pr.hit){if(i++<st.n)continue;const ang=Math.atan2(pr.vx,pr.vz);hmSlash(mob.x,mob.z,ang,0xff2a3a,1.1);hmSparks(mob.x,gY(mob.x,mob.z)+1,mob.z,8,0xff4a5a,6,{a:ang,spread:.8,col2:0xffffff})}st.n=pr.hit.size}}
      st.rib.step(dt);if(!alive){st.t=(st.t||0)+dt;if(st.t>.4){st.rib.kill();this.tr.delete(pr)}}}
    /* X: a quick squash before the step; a smoky tear where he reappears */
    if(this.squash>0){this.squash-=dt;const k=Math.max(0,this.squash/.12);u.body.scale.set(1+.12*k,1-.18*k,1+.12*k)}else if(u.body.scale.y!==1)u.body.scale.set(1,1,1);
    if(this.dashOn&&!P.dash){this.dashOn=0;const y=gY(P.x,P.z);for(let k=0;k<12;k++){const an=k/12*TAU;afxPuff('cloud',P.x+Math.sin(an)*.4,y+rnd(.4,1.5),P.z+Math.cos(an)*.4,.6,0x1a0a10,.55,{vx:Math.sin(an)*2.5,vy:.3,vz:Math.cos(an)*2.5,alpha:.75})}
      hmFlash(P.x,y+1.1,P.z,.9,0xff2a3a,.15);afxSoftRing(P.x,P.z,1.6,0x3a0a14,.35,{s0:.3,s1:1.2,a:.9});for(let k=0;k<6;k++)afxPuff('spark',P.x,y+1,P.z,.3,0xff4050,.3,{vx:rnd(-4,4),vy:rnd(1,3),vz:rnd(-4,4)})}
    /* C: red pulse on the blades; for the whole rage thin blood threads curl round each dagger, and the stance drops lower */
    const rage=P.buff&&P.buff.frenzy>0;if(this.rage>0){this.rage-=dt;const k=Math.max(0,this.rage/.5);[u.weapon,u.weapon2].forEach(w=>{if(w)r2Tint(w,0xff8a96,0xff1a2a,k*.9,k*.6)})}
    if(rage){[u.weapon,u.weapon2].forEach((w,j)=>{if(!w||!w.visible||Math.random()>.55)return;const a=hmAt(w,rnd(-.06,.06),0,rnd(.1,.3)),ax=a.x,ay=a.y,az=a.z,b=hmAt(w,rnd(-.12,.12),rnd(-.06,.06),rnd(.45,.85));hmThread(ax,ay,az,b.x,b.y,b.z,0xff2030,.12,.035)});
      u.body.position.y-=.05;u.spine.rotation.x+=.12;if(Math.random()<.08){const w=u.weapon;if(w&&w.visible){const p=hmAt(w,0,0,.5);afxPuff('spark',p.x,p.y,p.z,.18,0xff3040,.3,{vy:-1})}}}
    /* V: launch, whirl with trails, a cut and a blood pull on each contact, the return to the hands */
    const c=P.ch&&P.ch.type==='storm'?P.ch:null,S=this.storm;
    if(c&&S){S.t+=dt;if(c.ring)c.ring.visible=false;[c.d1,c.d2].forEach((d,j)=>{if(!d)return;const p=hmAt(d,0,0,.4);S.ribs[j].push(p.x,p.y,p.z)});
      if(S.tick!=null&&c.tick>S.tick+.05){const r=c.ring?c.ring.scale.x:2.5;let n=0;for(const m of mobs){if(m.dead||m.untarget||m.ally||(m.def&&m.def.prop))continue;const d=Math.hypot(m.x-P.x,m.z-P.z);if(d>r+.8||n>=4)continue;n++;
        hmSlash(m.x,m.z,Math.atan2(m.x-P.x,m.z-P.z)+Math.PI/2,0xff2a3a,.9);const my=gY(m.x,m.z)+1,dx=P.x-m.x,dz=P.z-m.z,dl=Math.hypot(dx,dz)||1;for(let q=0;q<3;q++)afxPuff('glow',m.x,my,m.z,.18,0xff3040,.45,{vx:dx/dl*dl*1.9+rnd(-.5,.5),vy:rnd(-.3,.3),vz:dz/dl*dl*1.9+rnd(-.5,.5)})}}
      S.tick=c.tick}
    if(S){S.ribs.forEach(r=>r.step(dt));if(!c){S.end=(S.end||0)+dt;if(S.end<dt*1.5){[u.handR,u.handL].forEach(h=>{if(h){const p=hmAt(h);hmFlash(p.x,p.y,p.z,.7,0xff3a4a,.18)}})}if(S.end>.4){S.ribs.forEach(r=>r.kill());this.storm=null}}}},
  clear(){for(const [,st] of this.tr)st.rib.kill();this.tr.clear();if(this.storm){this.storm.ribs.forEach(r=>r.kill());this.storm=null}}};
if(typeof CFX_SK!=='undefined'&&CFX_SK.assassin)CFX_SK.assassin[2]=null;

/* small drifting leaf (shared geometry, a material per colour) */
const HMLEAF={g:null,m:{}};
function hmLeaf(x,y,z,vx,vy,vz,col=0x7ac050,life=.9){if(hmLow()&&Math.random()<.5)return;const g=HMLEAF.g||(HMLEAF.g=(()=>{const s=new THREE.Shape();s.moveTo(0,-.07);s.quadraticCurveTo(.05,0,0,.07);s.quadraticCurveTo(-.05,0,0,-.07);const q=new THREE.ShapeGeometry(s,3);CACHED.add(q);return q})());
  const m=HMLEAF.m[col]||(HMLEAF.m[col]=(()=>{const q=new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,transparent:true});CACHED.add(q);return q})());
  const o=new THREE.Mesh(g,m.clone());const sx=rnd(-6,6),sy=rnd(-6,6);addFx(o,life,(e,k)=>{const t=e.t;o.position.set(x+vx*t,y+vy*t-1.2*t*t,z+vz*t);o.rotation.set(t*sx,t*sy,t*3);o.material.opacity=1-k*k})}

/* ======================= 3. ЛУЧНИЦЯ ======================= */
hmWrapBuild('archer',(g,u)=>{
  hmRestyle(g,{0x5a3a22:'leather',0x3e2818:'leather',0x4a3018:'leather',0x3a2c20:'leather',0x6b4423:'leather',0x2c5a32:'cloth',0x1c3e22:'cloth',0x3e5a36:'cloth',0x2f5a34:'cloth',
    0xb08a40:['gold',0xc8962e],0x6a3a1a:'wood',0x7a4a20:'wood',0x3a2410:'leather',0xe0c890:'leather',0xc8ccd0:'metal'});
  const mL=hmMat('leather',0x5a3a22),mD=hmMat('leather',0x3e2818),mG=hmMat('gold',0xc8962e),mW=hmMat('wood',0x6a3a1a),mHorn=hmMat('bone',0xe8dcc0),mFur=hmMat('fur',0x8a6a48),mS=hmMat('metal',0xd8dde4);
  hmHide(u.hips,m=>hmGeoType(m,'BoxGeometry')&&m.position.z>.12&&m.position.y<.05&&m.position.y>-.15&&!(m.material&&m.material.metalness>.5));
  const tb=hmBox(u.torsoMesh),R0=Math.max(.2,(tb.max.x-tb.min.x)/2),D=Math.max(.15,(tb.max.z-tb.min.z)/2),sz=D/R0,zf=D*1.1;
  /* quiver strap across the chest with a buckle, a fur ruff on the hood */
  hmBand(u.chest,[[R0*.75,.16,-zf*.3],[R0*.35,.04,zf],[-R0*.25,-.14,zf*1.02],[-R0*.8,-.34,zf*.4]],.045,mD);hmBuckle(u.chest,R0*.05,-.05,zf+.02,0,1,mG);
  if(u.chest)hmM(u.chest,new THREE.TorusGeometry(.22,.06,6,18),mFur,0,.17,-.03,Math.PI/2,0,0,[1,.85,1]);
  /* belt: two pouches and a hunting knife */
  hmPouch(u.hips,.19,-.02,.22,1,mL,mD,.45,mG);hmPouch(u.hips,-.07,-.03,.27,.8,mL,mD,0,mG);
  {const k=new THREE.Group();k.position.set(-.24,-.02,.17);k.rotation.set(0,-.3,.25);hmM(k,new THREE.BoxGeometry(.05,.2,.03),mD,0,-.1,0);hmM(k,new THREE.CylinderGeometry(.016,.016,.09,6),mL,0,.04,0);hmM(k,new THREE.BoxGeometry(.07,.014,.03),mG,0,-.005,0);u.hips.add(k)}
  /* bow arm: laced arm guard; draw hand: a finger tab */
  if(u.elbowL){hmBracer(u.elbowL,mL,mG,{y:-.16,len:.17,r:.078});for(let k=0;k<3;k++){const y=-.1-k*.05;hmM(u.elbowL,new THREE.BoxGeometry(.11,.008,.008),mHorn,0,y,.075,0,0,.5);hmM(u.elbowL,new THREE.BoxGeometry(.11,.008,.008),mHorn,0,y,.075,0,0,-.5)}}
  if(u.handR)hmM(u.handR,new THREE.BoxGeometry(.06,.05,.075),mD,0,-.02,.02);
  /* the bow: horn nocks, grip wrap, gold plates on the limbs, an arrow rest */
  const bw=u.weapon&&u.weapon.children[0];if(bw){[[.62,1],[-.62,-1]].forEach(([y,s])=>{hmM(bw,new THREE.ConeGeometry(.03,.09,6),mHorn,-.17,y,0,0,0,s>0?-.3:Math.PI+.3)});
    for(let k=0;k<4;k++)hmRing(bw,.046,-.07+k*.045,.009,k%2?mD:mL);[.3,-.3].forEach(y=>hmM(bw,new THREE.BoxGeometry(.03,.16,.04),mG,-.06,y,0,0,0,y>0?-.25:.25));hmM(bw,new THREE.BoxGeometry(.03,.02,.05),mHorn,.03,.1,0)}
});
if(R2STYLE.archer)Object.assign(R2STYLE.archer,{turn:16});
HMC.archer={ar:new Map(),fr:0,fan:0,
  shot(pr){if(!pr.mesh)return;/* three vanes on every arrow */const ch=pr.mesh.children;const f=ch[2];if(f&&!pr.mesh.userData.hmV){pr.mesh.userData.hmV=1;[2.09,-2.09].forEach(a=>{const c=f.clone();c.rotation.z=a;pr.mesh.add(c)})}
    this.ar.set(pr,{x:pr.mesh.position.x,y:pr.mesh.position.y,z:pr.mesh.position.z,n:0,p:!!pr.pierce});
    /* passive multishot: the extra arrows appear at the quiver and the string in the same frame */
    if(pr.basic){if(this.fr===this.frame){this.fan++;const u=P.mesh.userData;const q=hmAt(P.mesh,.2,1.55,-.35),qx=q.x,qy=q.y,qz=q.z,b=hmAt(u.handL||P.mesh);hmThread(qx,qy,qz,b.x,b.y,b.z,0x9aff70,.14,.05);afxPuff('spark',qx,qy,qz,.35,0xd8ffb0,.2,{})}
      else{this.fr=this.frame;this.fan=0}}},
  cast(i,a){const u=P.mesh.userData,y=gY(P.x,P.z);
    if(i===1){/* deep draw: green energy closes onto the arrowhead */const b=hmAt(u.handL||P.mesh,0,0,.1),bx=b.x,by=b.y,bz=b.z;for(let k=0;k<3;k++)timers.push({t:k*.05,fn:()=>afxSoftRing(bx,bz,1.4-k*.4,0x9aff70,.18,{s0:1,s1:.3,a:.9,y:by-gY(bx,bz)})});hmFlash(bx,by,bz,.9,0xb0ffc0,.25)}
    if(i===2){this.dance=0}
    if(i===3){/* bow raised: trajectory marks fan out on the ground toward the target, then the rain begins */const tx=mw.x,tz=mw.z;for(let k=0;k<7;k++){const an=k/7*TAU,r=2.6;hmThread(tx+Math.sin(an)*r,gY(tx,tz)+.08,tz+Math.cos(an)*r,tx+Math.sin(an)*.6,gY(tx,tz)+.08,tz+Math.cos(an)*.6,0xb0ffa0,.6,.06)}
      afxSoftRing(tx,tz,2.4,0x9aff70,.6,{s0:1.2,s1:.8,a:.8});const h=hmAt(u.handL||P.mesh);hmFlash(h.x,h.y+.3,h.z,1,0xb0ffc0,.25)}},
  tick(dt,u,s2){this.frame=(this.frame||0)+1;
    for(const [pr,st] of this.ar){const alive=projs.includes(pr);if(alive){const m=pr.mesh;st.x=m.position.x;st.y=m.position.y;st.z=m.position.z;st.life=pr.life;
        if(st.p&&pr.hit.size>st.n){let i=0;for(const mob of pr.hit){if(i++<st.n)continue;const d=Math.hypot(pr.vx,pr.vz)||1,ux=pr.vx/d,uz=pr.vz/d,my=gY(mob.x,mob.z)+1.1;
          hmThread(mob.x-ux*1.3,my,mob.z-uz*1.3,mob.x+ux*1.8,my,mob.z+uz*1.8,0xc8ffd0,.2,.2);afxSoftRing(mob.x,mob.z,1.2,0x9aff70,.25,{s0:.3,s1:1.1,a:.9});hmSparks(mob.x,my,mob.z,6,0xd8ffb0,5,{a:Math.atan2(ux,uz),spread:.6})}st.n=pr.hit.size}}
      else{this.ar.delete(pr);if(!st.p&&st.life>.05){/* a hit: a point flash, dust and a couple of leaves */const gy=gY(st.x,st.z);afxPuff('glow',st.x,st.y,st.z,.45,0xe8ffd8,.12,{});if(!hmLow()){afxPuff('cloud',st.x,gy+.25,st.z,.35,0xa89878,.4,{vy:.5,alpha:.5});for(let k=0;k<2;k++)hmLeaf(st.x,st.y,st.z,rnd(-1.5,1.5),rnd(.5,2),rnd(-1.5,1.5),k?0x9ac050:0x6a9a3a,.8)}}}}
    /* C: air arcs curl round the feet, leaves swirl, cloak and braid trail behind (cloth step) */
    if(P.buff&&P.buff.evade>0){this.dance-=dt;if(this.dance<=0){this.dance=.22;const a0=rnd(0,TAU);hmArc({follow:P,y:.3,r0:.5,r1:.95,L:3.2,a0,sweep:4,life:.3,col:0xe8fff0,sheen:0x9aff70,tilt:rnd(-.25,.25),solid:.7,sheenA:.6});
        for(let k=0;k<2;k++){const an=rnd(0,TAU);hmLeaf(P.x+Math.sin(an)*.8,gY(P.x,P.z)+rnd(.2,1),P.z+Math.cos(an)*.8,Math.cos(an)*2.4,rnd(.4,1.4),-Math.sin(an)*2.4,k?0x9ac050:0x5a8a30,.7)}}}},
  clear(){this.ar.clear()}};

/* ======================= 4. МАГ ======================= */
hmWrapBuild('mage',(g,u)=>{
  hmRestyle(g,{0x3a1f5a:['cloth',0x3c1d60],0x281440:['cloth',0x2a1246],0x24143a:'cloth',0x221830:'leather',0xc9a248:['gold',0xd0a24a],0x4a2a14:'wood',0x5a3a1c:'wood',0x3a2410:'wood',0x3a2418:'leather',0x5a2a1a:'leather'});
  const mV=hmMat('cloth',0x3c1d60),mV2=hmMat('cloth',0x2a1246),mG=hmMat('gold',0xd0a24a),mL=hmMat('leather',0x3a2418),mGl=hmMat('glow',0xffa040,{ei:1.4});
  hmHide(u.hips,m=>hmGeoType(m,'BoxGeometry')&&m.position.z>.12&&m.position.y<.06&&m.position.y>-.15);
  /* layered robe: front and back panels with gold piping and glowing rune studs, hanging from the belt */
  hmTails(u.hips,[{x:0,y:.0,z:.34,w:.24,len:.78,rx:-.08,taper:.85,tear:.02,k:.6},{x:0,y:.02,z:-.33,w:.3,len:.82,rx:.08,taper:.85,tear:.02,k:.6}],mV2);
  for(let k=0;k<4;k++){hmM(u.hips,new THREE.OctahedronGeometry(.022,0),mGl,0,-.14-k*.15,.36+k*.012);hmM(u.hips,new THREE.BoxGeometry(.012,.1,.008),mG,-.09,-.12-k*.15,.355+k*.012);hmM(u.hips,new THREE.BoxGeometry(.012,.1,.008),mG,.09,-.12-k*.15,.355+k*.012)}
  /* belt: three alchemical flasks with glowing liquid and a rune-stamped pouch */
  [[-.24,.17,0xff7a20],[-.12,.25,0x5ab0ff],[.24,.17,0xb070ff]].forEach(([x,z,c])=>{const f=new THREE.Group();f.position.set(x,-.07,z);hmM(f,new THREE.CylinderGeometry(.032,.04,.09,10),hmMat('glow',c,{ei:.9}),0,0,0);
    hmM(f,new THREE.CylinderGeometry(.044,.044,.1,10,1,true),hmMat('crystal',0xdde8ff,{e:c,ei:.15}),0,.005,0);hmM(f,new THREE.CylinderGeometry(.016,.02,.04,8),hmMat('wood',0x8a6a40),0,.07,0);u.hips.add(f)});
  hmPouch(u.hips,.12,-.02,.27,.9,mL,mL,.3,mG);
  /* staff: gold bands along the twisted wood and a fire gem below the orb */
  const st=u.weapon;if(st){[-.6,-.2,.2,.6,.95].forEach(y=>hmRing(st,.05,y,.012,mG));hmGem(st,0,1.08,0,.05,0xff7a20,1.6);hmRing(st,.075,1.04,.01,mG)}
  /* leather gloves and gold rune plates on the sleeves */
  [u.elbowL,u.elbowR].forEach(el=>{if(el){hmBracer(el,mL,mG,{y:-.22,len:.08,r:.07});hmM(el,new THREE.BoxGeometry(.05,.05,.01),mG,0,-.08,.12)}});
});
HMC.mage={zone:[],
  cast(i,a){const u=P.mesh.userData,orb=u.orb;
    if(i===0){/* a dense fire core forms in the palm, flies on an arc trailing embers and smoke, explodes in layers, then the ground burns and leaves embers */
      const dist=clamp(a.d,2,11),sx=P.x,sz=P.z,tx=P.x+a.x*dist,tz=P.z+a.z*dist;const h=hmAt(u.handR||P.mesh),hx=h.x,hy=h.y,hz=h.z;for(let k=0;k<6;k++)afxPuff('flame',hx+rnd(-.2,.2),hy,hz+rnd(-.2,.2),.22,0xffa040,.2,{vx:(sx-hx)*2,vy:.2,vz:(sz-hz)*2});hmFlash(hx,hy,hz,.7,0xffb050,.18);
      const o=new THREE.Object3D();scene.add(o);let last=0;addFx(o,.62,(e,k)=>{const t=Math.min(1,e.t/.6);if(e.t-last<.025)return;last=e.t;const x=sx+(tx-sx)*t,z=sz+(tz-sz)*t,y=gY(sx,sz)+1.2+Math.sin(t*Math.PI)*4+(gY(tx,tz)-gY(sx,sz))*t;
        afxPuff('flame',x,y,z,.35,0xff8a30,.3,{vy:.3});afxPuff('cloud',x,y,z,.4,0x3a2a22,.7,{vy:.4,alpha:.5});if(Math.random()<.6)afxPuff('spark',x,y,z,.18,0xffd070,.4,{vx:rnd(-1,1),vy:rnd(-1,1),vz:rnd(-1,1)})});
      timers.push({t:.6,fn:()=>{const y=gY(tx,tz);hmFlash(tx,y+.8,tz,3,0xfff0c0,.12);hmFlash(tx,y+.6,tz,2.2,0xff8a20,.35);for(let k=0;k<14;k++){const an=k/14*TAU;afxPuff('flame',tx+Math.sin(an)*1.4,y+.5,tz+Math.cos(an)*1.4,.6,0xff6a10,.45,{vx:Math.sin(an)*5,vy:2.5,vz:Math.cos(an)*5})}
        hmSparks(tx,y+.6,tz,18,0xffd070,9,{col2:0xff7a20,vy0:2,vy1:7});for(let k=0;k<8;k++)afxPuff('cloud',tx+rnd(-1.4,1.4),y+.4,tz+rnd(-1.4,1.4),.9,0x4a3a2a,1,{vy:1.2,alpha:.6});dustPuff(tx,tz,10,0x8a7a60,1);
        this.zone.push({x:tx,z:tz,r:3.2,t:0,T:3,ember:2.2})}})}
    if(i===1){/* the staff is set, the core charges and draws sparks in, then the narrow beam opens */if(orb){const p=hmAt(orb),px=p.x,py=p.y,pz=p.z;for(let k=0;k<10;k++){const an=rnd(0,TAU),r=rnd(.8,1.3);afxPuff('glow',px+Math.sin(an)*r,py+rnd(-.5,.5),pz+Math.cos(an)*r,.2,0xffb050,.3,{vx:-Math.sin(an)*r*3.3,vz:-Math.cos(an)*r*3.3})}hmFlash(px,py,pz,1.1,0xffc060,.3)}this.beam={t:0}}
    if(i===2){/* lean in, draw breath — a hot glow at the mouth */const p=hmAt(u.head||P.mesh,0,-.05,.25);hmFlash(p.x,p.y,p.z,.8,0xffd080,.25);this.br={t:0}}
    if(i===3){this.asc={t:0}}},
  tick(dt,u,s2){
    /* burning ground with living tongues of flame, then cooling embers */
    for(let i=this.zone.length-1;i>=0;i--){const Z=this.zone[i];Z.t+=dt;const y=gY(Z.x,Z.z);
      if(Z.t<Z.T){if(Math.random()<.7){const an=rnd(0,TAU),r=Math.sqrt(Math.random())*Z.r;afxPuff('flame',Z.x+Math.sin(an)*r,y+.15,Z.z+Math.cos(an)*r,rnd(.35,.6),Math.random()<.3?0xffc040:0xff6a10,.55,{vy:rnd(1,2.2)})}}
      else if(Z.t<Z.T+Z.ember){if(Math.random()<.35){const an=rnd(0,TAU),r=Math.sqrt(Math.random())*Z.r;afxPuff('spark',Z.x+Math.sin(an)*r,y+.08,Z.z+Math.cos(an)*r,.16,0xff5a10,.7,{vy:.15})}}
      else this.zone.splice(i,1)}
    /* X: a narrow beam with a white-hot core and a soft halo, pulsing; flashes where it touches */
    const c=P.ch;if(c&&c.type==='beam'&&c.mesh){const B=this.beam||(this.beam={t:0});B.t+=dt;if(!c.mesh.userData.hm){c.mesh.userData.hm=1;c.mesh.children.forEach(k=>{if(k.isMesh)k.visible=false});
        const core=new THREE.Mesh(hmG('beamC',()=>new THREE.CylinderGeometry(.09,.09,10,10,1,true)),new THREE.MeshBasicMaterial({color:0xfff4d0,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}));core.rotation.x=Math.PI/2;
        const halo=new THREE.Mesh(hmG('beamH',()=>new THREE.CylinderGeometry(.32,.32,10,14,1,true)),new THREE.MeshBasicMaterial({color:0xff7a20,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));halo.rotation.x=Math.PI/2;
        const rings=[];for(let k=0;k<4;k++){const r=new THREE.Mesh(hmG('beamR',()=>new THREE.TorusGeometry(.3,.02,4,16)),new THREE.MeshBasicMaterial({color:0xffc060,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));c.mesh.add(r);rings.push(r)}
        c.mesh.add(core,halo);c.mesh.userData.hmB={core,halo,rings}}
      const H=c.mesh.userData.hmB;const pul=1+Math.sin(B.t*30)*.15;H.core.scale.set(pul,1,pul);H.halo.scale.set(1/pul*1.1,1,1/pul*1.1);H.halo.material.opacity=.28+.1*Math.sin(B.t*17);
      H.rings.forEach((r,k)=>{const f=((B.t*1.6+k/4)%1);r.position.z=-5+f*10;r.scale.setScalar(.8+.6*Math.sin(f*Math.PI));r.material.opacity=.7*Math.sin(f*Math.PI)});
      if(c.tick>(B.lt??0)+.05){const a=aimDir(),L=hasAug('mage_x')?16:10;for(const m of mobs){if(m.dead||m.untarget||m.ally||(m.def&&m.def.prop))continue;const dx=m.x-P.x,dz=m.z-P.z,along=dx*a.x+dz*a.z,perp=Math.abs(dx*a.z-dz*a.x);if(along>0&&along<L+1&&perp<(m.r||.5)+.6){const y=gY(m.x,m.z)+1.2;hmFlash(m.x-a.x*(m.r||.5),y,m.z-a.z*(m.r||.5),.9,0xffe0a0,.12);hmSparks(m.x,y,m.z,4,0xffc060,4)}}}
      B.lt=c.tick}else this.beam=null;
    /* C: smoke at the cone's edges and embers that keep smouldering for 3 s after */
    if(c&&c.type==='breath'){const a=aimDir(),R=(hasAug('mage_c')?12:9)*SA(),ang=Math.atan2(a.x,a.z);const p=hmAt(u.head||P.mesh,0,-.05,.25);if(Math.random()<.8)afxPuff('glow',p.x,p.y,p.z,.5,0xfff0b0,.08,{});
      for(let k=0;k<2;k++){const D=rnd(R*.4,R),s=(Math.random()<.5?-1:1)*.45,an=ang+s,x=P.x+Math.sin(an)*D,z=P.z+Math.cos(an)*D;afxPuff('cloud',x,gY(x,z)+.9,z,.9,0x3a2a24,.8,{vy:.8,alpha:.45});afxPuff('flame',x,gY(x,z)+.6,z,.5,0xd02a10,.35,{vy:1})}
      if(this.br){this.br.ang=ang;this.br.R=R;this.br.x=P.x;this.br.z=P.z}}
    else if(this.br&&this.br.ang!=null){const B=this.br;this.zone.push({x:B.x+Math.sin(B.ang)*B.R*.55,z:B.z+Math.cos(B.ang)*B.R*.55,r:B.R*.35,t:3,T:3,ember:3});this.br=null}
    /* V: a vertical flow under the feet, turning runes, robes and flasks swing with the rise */
    if(P.buff&&P.buff.asc>0&&!(typeof UK!=='undefined'&&UK.ascOn)){const A_=this.asc||(this.asc={t:0});A_.t+=dt;const y=gY(P.x,P.z);if(Math.random()<.8){const an=rnd(0,TAU),r=rnd(.2,.8);afxPuff('glow',P.x+Math.sin(an)*r,y+rnd(.1,.6),P.z+Math.cos(an)*r,.22,Math.random()<.5?0xd0a0ff:0xffa060,.7,{vy:rnd(3,5)})}
      if((A_.rt=(A_.rt||0)-dt)<=0){A_.rt=.9;if(typeof svxRune==='function')svxRune(P.x,P.z,1.6,0xc080ff,1.1,1.2)}}else this.asc=null;
    /* F: mana flow — sparks stream back into the staff's core and the hero, then a separate restore pulse */
    if(P.cds&&P.cds[0]>(this.f0??0)+1&&P.cls==='mage'){const orb=u.orb;if(orb){const p=hmAt(orb),px=p.x,py=p.y,pz=p.z;for(let k=0;k<16;k++){const an=k/16*TAU,r=rnd(1.4,2.2);afxPuff('glow',px+Math.sin(an)*r,py+rnd(-.8,.4),pz+Math.cos(an)*r,.2,0x7ab8ff,.45,{vx:-Math.sin(an)*r*2.2,vy:.6,vz:-Math.cos(an)*r*2.2})}
        timers.push({t:.42,fn:()=>{if(!P)return;afxSoftRing(P.x,P.z,2.2,0x7ab8ff,.45,{s0:.3,s1:1.3,a:.9});hmFlash(P.x,gY(P.x,P.z)+1.2,P.z,1.2,0x9ad0ff,.25)}})}}
    this.f0=P.cds?P.cds[0]:0},
  clear(){this.zone.length=0;this.br=null;this.beam=null}};
if(typeof CFX_SK!=='undefined'&&CFX_SK.mage)CFX_SK.mage[0]=null;

/* ======================= 5. НЕКРОМАНТ ======================= */
hmWrapBuild('necro',(g,u)=>{
  hmRestyle(g,{0x1a181e:['cloth',0x1c1a22],0x0e0c10:['cloth',0x111015],0x24222a:'cloth',0x141218:'cloth',0x221c18:'leather',0x2a3a22:'leather',0x1a161c:'cloth',0xe6dfcc:['bone',0xe2dac4],0xfaf6e8:['bone',0xece6d4],0x5a5a60:['dark',0x5a5a62],0x2a2a24:'leather'});
  const mR=hmMat('cloth',0x1c1a22),mD=hmMat('cloth',0x111015),mB=hmMat('bone',0xe2dac4),mL=hmMat('leather',0x2a2a24),mM=hmMat('dark',0x5a5a62),gG=hmMat('glow',0x40ff80,{ei:1.5});
  /* the boxy hem strips become torn cloth tails all round the robe */
  {const rm=[];g.traverse(o=>{if(o.isMesh&&hmGeoType(o,'BoxGeometry')&&o.geometry.parameters.depth===.02&&o.geometry.parameters.width===.13&&o.parent)rm.push(o)});rm.forEach(o=>o.parent.remove(o))}
  const tl=[];for(let i=0;i<14;i++){const a=i/14*TAU+.1;tl.push({x:Math.sin(a)*.56,y:-.84,z:Math.cos(a)*.56,w:.16,len:.2+(i*7%3)*.06,ry:a,rx:Math.cos(a)*.05,tear:.3,taper:.6,k:.5,mat:i%3?mR:mD})}hmTails(u.hips,tl,mR);
  /* bone amulets: a cord of fangs and finger bones, a skull buckle on a cross strap */
  const tb=hmBox(u.torsoMesh),R0=Math.max(.2,(tb.max.x-tb.min.x)/2),D=Math.max(.15,(tb.max.z-tb.min.z)/2),zf=D*1.12;
  const cord=[];for(let k=0;k<=8;k++){const t=k/8,a=(t-.5)*2.2;cord.push([Math.sin(a)*R0*.75,.14-Math.cos(a*.9)*.14,Math.cos(a)*zf*.95])}hmTube(u.chest,cord,.006,mL,24,4);
  cord.forEach((p,k)=>{if(k%2)hmM(u.chest,new THREE.ConeGeometry(.014,.07,5),mB,p[0],p[1]-.04,p[2]+.01,Math.PI,0,0);else if(k>0&&k<8)hmM(u.chest,new THREE.CylinderGeometry(.01,.012,.05,5),mB,p[0],p[1]-.03,p[2]+.01)});
  hmBand(u.chest,[[-R0*.8,.14,-zf*.2],[-R0*.35,.02,zf],[R0*.2,-.16,zf*1.02],[R0*.75,-.34,zf*.5]],.045,mL);
  /* flasks of grave-light on the belt */
  [[.22,.2],[-.24,.18]].forEach(([x,z],k)=>{const f=new THREE.Group();f.position.set(x,-.06,z);hmM(f,new THREE.SphereGeometry(.045,10,8),hmMat('crystal',0xccffdd,{e:0x30ff70,ei:.5}),0,0,0);hmM(f,new THREE.CylinderGeometry(.016,.02,.05,8),mB,0,.055,0);u.hips.add(f)});
  /* glowing rune slits down the robe front */
  for(let k=0;k<4;k++)hmM(u.hips,new THREE.BoxGeometry(.04,.012,.01),gG,0,-.22-k*.14,.43+k*.03,0,0,k%2?.6:-.6);
});
HMC.necro={rise:new Map(),zones:[],pri:new Map(),
  cast(i,a){if(i===0){/* the ground splits where the army will stand */const x=P.x+a.x*2.5,z=P.z+a.z*2.5;fxDecal(x,z,6,crackTex(),0x40ff80,.8,rnd(0,TAU));afxSoftRing(x,z,3,0x40ff80,.4,{s0:.3,s1:1.1,a:.8})}},
  tick(dt,u,s2){
    /* allies climbing out of the ground: they rise from below, bone shards and green fire converge on them */
    for(const [a,R] of this.rise){R.t+=dt;const k=Math.min(1,R.t/R.T);if(a.dead||!a.mesh||k>=1){this.rise.delete(a);if(a.mesh&&!a.dead){const y=gY(a.x,a.z)+(R.dragon?2.2:1.6);hmFlash(a.x,y,a.z,R.dragon?2:.8,R.col,.2)}continue}
      const e=1-Math.pow(1-k,3);a.mesh.position.y-=(R.dragon?3:1.5)*(1-e);if(Math.random()<.6){const an=rnd(0,TAU),r=rnd(.6,1.4)*(R.dragon?2.5:1);afxPuff('glow',a.x+Math.sin(an)*r,gY(a.x,a.z)+.1,a.z+Math.cos(an)*r,.14,R.col,.4,{vx:-Math.sin(an)*r*2,vy:rnd(1,3),vz:-Math.cos(an)*r*2})}
      if(Math.random()<.4)afxPuff('spark',a.x+rnd(-.4,.4),gY(a.x,a.z)+.1,a.z+rnd(-.4,.4),.2,0xe8e0c8,.5,{vy:rnd(2,4)})}
    /* the dark circle: uneven runes that fade one by one, cold fire, bone shards, a smoky centre that moves, threads to buffed allies */
    for(let i=this.zones.length-1;i>=0;i--){const Z=this.zones[i];Z.t+=dt;if(Z.t>Z.T){Z.objs.forEach(hmKill);this.zones.splice(i,1);continue}const y=gY(Z.x,Z.z),left=1-Z.t/Z.T;
      Z.runes.forEach((r,j)=>{const on=j<Math.ceil(Z.runes.length*left);r.material.opacity+=((on?.85:0)-r.material.opacity)*Math.min(1,dt*6);const an=Z.a0+j/Z.runes.length*TAU+Z.t*.15;r.position.set(Z.x+Math.sin(an)*Z.r*.92,y+.12,Z.z+Math.cos(an)*Z.r*.92);r.rotation.z=-an});
      if(Math.random()<.5){const an=rnd(0,TAU),r=Math.sqrt(Math.random())*Z.r*.9;afxPuff('flame',Z.x+Math.sin(an)*r,y+.1,Z.z+Math.cos(an)*r,.35,0x40ff80,.6,{vy:1})}
      const cx=Z.x+Math.sin(Z.t*.9)*Z.r*.25,cz=Z.z+Math.cos(Z.t*.7)*Z.r*.25;if(Math.random()<.6)afxPuff('cloud',cx+rnd(-.5,.5),y+.3,cz+rnd(-.5,.5),1,0x0a1a10,1.1,{vy:.5,alpha:.55});
      if((Z.th-=dt)<=0){Z.th=.35;for(const al of allies){if(al.dead||Math.hypot(al.x-Z.x,al.z-Z.z)>Z.r)continue;if(Math.random()<.5)hmThread(cx,y+.4,cz,al.x,gY(al.x,al.z)+1,al.z,0x60ff90,.3,.04);afxPuff('glow',al.x,gY(al.x,al.z)+2.1,al.z,.18,0x80ffb0,.5,{vy:1})}}}
    /* healers: a stream of soul motes from the staff's light to each ally it mends */
    for(const a of allies){if(a.kind!=='priest'||a.dead)continue;const p=this.pri.get(a)??a.cd;if(a.cd>p+.5){const sx=a.x+.35,sy=gY(a.x,a.z)+1.9,sz=a.z+.2;let n=0;
        for(const o of allies){if(o===a||o.dead||Math.hypot(o.x-a.x,o.z-a.z)>8||n>=4)continue;n++;const ox=o.x,oz=o.z,oy=gY(ox,oz)+1.2;for(let q=0;q<5;q++)timers.push({t:q*.06,fn:()=>afxPuff('glow',sx,sy,sz,.16,0x9affb8,.5,{vx:(ox-sx)*2,vy:(oy-sy)*2+1,vz:(oz-sz)*2})})}
        hmFlash(sx,sy,sz,.7,0x9affb8,.2)}this.pri.set(a,a.cd)}},
  clear(){this.zones.forEach(Z=>Z.objs.forEach(hmKill));this.zones.length=0;this.rise.clear();this.pri.clear()}};
/* every unit the necromancer raises climbs out of the ground */
{const _sa=spawnAlly;spawnAlly=function(kind,x,z,o){const a=_sa(kind,x,z,o);try{if(a&&P&&P.cls==='necro'&&/sword|archer|tank|priest|dragon/.test(kind)){const dr=kind==='dragon';
  HMC.necro.rise.set(a,{t:0,T:dr?1.1:.7,dragon:dr,col:dr?0xb070ff:0x60ff90});fxDecal(x,z,dr?7:2.4,crackTex(),dr?0x9a50ff:0x40ff80,.85,rnd(0,TAU));if(dr){for(let k=0;k<16;k++){const an=k/16*TAU;afxPuff('flame',x+Math.sin(an)*2,gY(x,z)+.3,z+Math.cos(an)*2,.7,0xa050ff,.8,{vy:2.5})}}}}catch(e){}return a}}
/* the harvest: the corpse glows, a spirit lifts out of it and pulls its bones up */
if(typeof raiseUndead==='function'){const _ru=raiseUndead;raiseUndead=function(m){try{if(m){const y=gY(m.x,m.z);hmFlash(m.x,y+1,m.z,1.2,0x60ff90,.3);for(let k=0;k<8;k++)afxPuff('wisp',m.x+rnd(-.3,.3),y+.4,m.z+rnd(-.3,.3),.3,0x80ffb0,.8,{vy:rnd(1.5,3)});afxPuff('glow',m.x,y+.5,m.z,.6,0x9affb8,.6,{vy:2})}}catch(e){}return _ru(m)}}
/* the dark circle replaces its flat disc and hex ring with runes, fire and smoke */
if(typeof castAura==='function'){const _ca=castAura;castAura=function(L){const n0=fx.length;const r=_ca(L);try{for(let i=n0;i<fx.length;i++){const o=fx[i].obj;if(o&&o.isGroup&&o.children.filter(c=>c.geometry&&/Ring|Circle/.test(c.geometry.type)).length>=3){o.children.forEach(c=>{if(c.geometry&&c.geometry.type==='RingGeometry'&&c.geometry.parameters.thetaSegments<=6)c.visible=false})}}
  const A_=necroAura;if(A_){const Z={x:A_.x,z:A_.z,r:A_.r,t:0,T:A_.t||8,a0:rnd(0,TAU),runes:[],objs:[],th:0};const tex=afxTex('rune');for(let j=0;j<12;j++){const m=new THREE.Mesh(hmG('rune'+(j%3),()=>new THREE.PlaneGeometry(.9+(j%3)*.25,.9+(j%3)*.25)),new THREE.MeshBasicMaterial({map:tex,color:j%2?0x60ff90:0x9affc0,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;scene.add(m);Z.runes.push(m);Z.objs.push(m)}
    for(let j=0;j<10;j++){const an=rnd(0,TAU),rr=rnd(.3,.95)*A_.r,b=new THREE.Mesh(hmG('bone1',()=>new THREE.CylinderGeometry(.03,.04,.35,5)),hmMat('bone',0xe2dac4));b.position.set(A_.x+Math.sin(an)*rr,gY(A_.x,A_.z)+.05,A_.z+Math.cos(an)*rr);b.rotation.set(Math.PI/2,rnd(0,TAU),0);scene.add(b);Z.objs.push(b)}
    HMC.necro.zones.push(Z)}}catch(e){console.error(e)}return r}}
/* the bone dragon falls apart into bones and soul dust */
if(typeof killAlly==='function'){const _ka=killAlly;killAlly=function(a){try{if(a&&!a.dead&&a.kind==='dragon'){const y=gY(a.x,a.z);for(let k=0;k<22;k++){const an=rnd(0,TAU),s=rnd(3,8),b=new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,rnd(.3,.8),5),hmMat('bone',0xe2dac4));const vx=Math.sin(an)*s,vz=Math.cos(an)*s,vy=rnd(3,8),x0=a.x,z0=a.z,y0=y+2;
      addFx(b,1.4,(e,k)=>{const t=e.t;b.position.set(x0+vx*t*.6,Math.max(gY(x0,z0)+.05,y0+vy*t-9*t*t),z0+vz*t*.6);b.rotation.set(t*7,t*5,0);b.scale.setScalar(k>.75?(1-k)/.25:1)})}
    for(let k=0;k<20;k++)afxPuff('glow',a.x+rnd(-2,2),y+rnd(.5,3),a.z+rnd(-2,2),.4,0xb070ff,1.2,{vy:rnd(.3,1.2)})}}catch(e){}return _ka(a)}}
['assassin','archer','mage','necro'].forEach(c=>HM.own.add(c));
if(typeof SkillVFX!=='undefined'&&SkillVFX.reg){SkillVFX.reg('hero.assassin.0',{pal:'blood',shape:'blade'});SkillVFX.reg('hero.assassin.3',{pal:'blood',shape:'blade',ult:true,size:1.6})}
