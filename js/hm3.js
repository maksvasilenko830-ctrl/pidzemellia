/* Visual remaster, stage 2 (part 3): Swordsman, Exile, Mechanic, Vampire, Werewolf — on hmkit.js, the tank is the reference.
   Visual only: hooks read the skills' state and draw; no damage, range, duration or timer changes. */
const HM3={V:new THREE.Vector3()};
function hmClaw(x,z,ang,col,s=1,dir=1){for(let k=-1;k<=1;k++)hmArc({x,z,y:1.1+k*.12,r0:(.75+k*.12)*s,r1:(.84+k*.12)*s,L:1.9,a0:ang+Math.PI/2-.95,sweep:.9,life:.24,col,sheen:col,tilt:dir*.55,solid:.95,sheenA:.8,dir})}
function hmBlood(x,y,z,n=6){for(let i=0;i<n;i++)afxPuff('spark',x,y,z,.16,i%2?0xb0101a:0x700810,.45,{vx:rnd(-2.5,2.5),vy:rnd(.5,3),vz:rnd(-2.5,2.5)})}
function hmDebris(x,y,z,n,mat,spd=4){for(let i=0;i<(hmLow()?Math.ceil(n/2):n);i++){const c=new THREE.Mesh(new THREE.BoxGeometry(rnd(.05,.14),rnd(.03,.08),rnd(.05,.12)),mat),vx=rnd(-spd,spd),vz=rnd(-spd,spd),vy=rnd(2,6),gy=gY(x,z);addFx(c,1,(e,k)=>{const t=e.t;c.position.set(x+vx*t,Math.max(gy+.04,y+vy*t-9*t*t),z+vz*t);c.rotation.set(t*8,t*6,0);c.scale.setScalar(k>.8?(1-k)/.2:1)})}}

/* ======================= 10. МЕЧНИК ======================= */
hmWrapBuild('sword2',(g,u)=>{
  hmRestyle(g,{0x8a8e96:['metal',0x9ea4ae],0x6a6e76:['dark',0x6a6e78],0xb08a40:['gold',0xc8963a],0x7a1a1a:['cloth',0x7a1418],0x5a4a3a:'fur',0x3a2a2a:'cloth',0x2a2222:'cloth',0x1e1a18:'leather',0x3a2414:'leather',0x2a1a10:'leather',0xc8ccd4:'metal'});
  const mS=hmMat('metal',0x9ea4ae),mD=hmMat('dark',0x6a6e78),mG=hmMat('gold',0xc8963a),mL=hmMat('leather',0x3a2414);
  const tb=hmBox(u.torsoMesh),R0=Math.max(.24,(tb.max.x-tb.min.x)/2),D=Math.max(.17,(tb.max.z-tb.min.z)/2);
  /* layered pauldrons over the old domes, a gorget, tassets over the hips, a war belt with pouches */
  [[u.armL,-1],[u.armR,1]].forEach(([a,s])=>{if(a)hmPauldron(a,s,{r:.21,lames:3,mat:mS,trim:mG,studs:mG,tilt:.35,y:.06})});
  if(u.neck)hmM(u.neck,new THREE.TorusGeometry(.16,.045,8,22),mS,0,-.03,0,Math.PI/2,0,0,[1,1,.75]);
  for(let k=0;k<3;k++){const sh=hmShell(u.hips,R0*(1.02+k*.03),R0*(1.06+k*.03),.075,2.4,k%2?mD:mS,-.04-k*.065,0);sh.scale.z=(D/R0)*1.1;const tr=hmRing(u.hips,R0*(1.06+k*.03),-.04-k*.065-.035,.007,mG,2.4,Math.PI/2-1.2);tr.scale.set(1,(D/R0)*1.1,1)}
  hmBand(u.chest,[[-R0*.8,.14,-D*.3],[-R0*.35,.03,D*1.1],[R0*.2,-.15,D*1.12],[R0*.78,-.34,D*.5]],.05,mL);hmBuckle(u.chest,-R0*.08,-.06,D*1.12,0,1.1,mG);
  hmPouch(u.hips,-.24,.02,.2,1,mL,mL,-.4,mG);
  /* gauntlet cuffs; the greatsword gets a leather grip wrap, a ricasso, a pommel gem and a gold-trimmed guard */
  [u.elbowL,u.elbowR].forEach(e=>{if(e)hmBracer(e,mS,mG,{y:-.2,len:.1,r:.095})});
  const sw=u.weapon;if(sw){for(let k=0;k<5;k++)hmRing(sw,.04,-.3+k*.06,.008,mL);hmGem(sw,0,-.39,0,.035,0xffa040,1.3);hmM(sw,new THREE.BoxGeometry(.11,.18,.05),mS,0,.29,0);hmM(sw,new THREE.TorusGeometry(.06,.012,4,10),mG,0,.17,.05)}
});
HMC.sword2={
  cast(i,a){const u=P.mesh.userData;
    if(i===0){this.spin={t:0,nx:0}}
    if(i===1){this.leap={t:0,ux:a.x,uz:a.z};const y=gY(P.x,P.z);dustPuff(P.x,P.z,10,0x8a7a60,1.1)}
    if(i===2){/* sword up, a gold-steel wave goes out; the blade keeps a restrained glow and the stance drops */const sw=u.weapon;if(sw){const p=hmAt(sw,0,1,0);hmFlash(p.x,p.y,p.z,1.2,0xffd080,.3)}for(let k=0;k<2;k++)timers.push({t:k*.1,fn:()=>{if(P)hmArc({follow:P,y:1,r0:1+k,r1:2.2+k*1.2,L:TAU-.01,a0:0,sweep:.5,life:.35,col:0xffe8b0,sheen:0xffc060,solid:.55,s0:.6,s1:1.4})}})}
    if(i===3&&!(typeof UK!=='undefined'&&UK.cast.sword2)){this.giant={t:0,ux:a.x,uz:a.z,x:P.x,z:P.z}}},
  tick(dt,u,s2){const c=P.ch;
    /* Z: a separate steel arc for every pass of the blade, sparks where it bites */
    if(this.spin){const S=this.spin;S.t+=dt;if(!(P.spin>0)||S.t>3){this.spin=null}else if(S.t>=S.nx){S.nx+=.5;hmArc({follow:P,y:1.05,r0:1.8,r1:4.2,L:4.2,a0:P.mesh.rotation.y-2.3,sweep:5.6,life:.45,col:0xeef4ff,sheen:0xffd080,solid:.7,sheenA:.55});
        for(const m of mobs){if(m.dead||m.untarget||m.ally||(m.def&&m.def.prop))continue;const d=Math.hypot(m.x-P.x,m.z-P.z);if(d<4.5+(m.r||.5)){const ux=(m.x-P.x)/(d||1),uz=(m.z-P.z)/(d||1);hmSparks(m.x-ux*(m.r||.5),gY(m.x,m.z)+1.1,m.z-uz*(m.r||.5),6,0xffffff,6,{a:Math.atan2(ux,uz),spread:1,col2:0xffd080})}}
        dustPuff(P.x,P.z,5,0x8a7a60,1)}}
    /* X: overhead on the way up, then the strike: a ring wave, a crack running forward with chunks thrown up */
    if(this.leap){const L_=this.leap;L_.t+=dt;if(c&&c.type==='leap2')L_.on=1;else if(L_.on||L_.t>.9){this.leap=null;const x=P.x,z=P.z,y=gY(x,z);afxSoftRing(x,z,4,0xffd080,.4,{s0:.2,s1:1.2,a:.95});hmFlash(x,y+.6,z,1.8,0xffe0a0,.15);dustPuff(x,z,14,0x8a7a60,1.4);
        for(let k=1;k<=4;k++){const cx=x+L_.ux*k*1.1,cz=z+L_.uz*k*1.1;fxDecal(cx,cz,1.8,crackTex(),0x2a1a10,.85,Math.atan2(L_.ux,L_.uz)+rnd(-.3,.3));timers.push({t:k*.04,fn:()=>hmDebris(cx,gY(cx,cz)+.1,cz,4,hmMat('stone',0x8a7a5e),2.5)})}}}
    /* C: the blade glows warm for the whole cry and the stance is lower */
    if(P.buff&&P.buff.cry>0){const sw=u.weapon;if(sw)r2Tint(sw,0xffe8b0,0xffa040,.25,.3);u.body.position.y-=.04;u.spine.rotation.x+=.08;if(Math.random()<.15&&sw){const p=hmAt(sw,0,rnd(.3,1.4),0);afxPuff('glow',p.x,p.y,p.z,.15,0xffd080,.4,{vy:.6})}}else if(this.cryOn){const sw=u.weapon;if(sw)r2Tint(sw,0xffffff,0x000000,0,0)}this.cryOn=P.buff&&P.buff.cry>0;
    /* V: the giant's sword — a long crack and dust down the whole strike line when it lands */
    if(this.giant){const G=this.giant;G.t+=dt;if(c&&c.type==='giant')G.on=1;else if(G.on||G.t>3){this.giant=null;for(let k=1;k<=7;k++){const cx=G.x+G.ux*k*2,cz=G.z+G.uz*k*2;timers.push({t:k*.035,fn:()=>{fxDecal(cx,cz,2.6,crackTex(),0x2a1a10,.85,Math.atan2(G.ux,G.uz));afxPuff('cloud',cx,gY(cx,cz)+.5,cz,1.2,0x9a8a70,1,{vy:1.5,alpha:.7});hmDebris(cx,gY(cx,cz)+.1,cz,3,hmMat('stone',0x8a7a5e),2)}})}}}}};
/* passive heavy swing: an overhead arc and a ground shock on every third blow */
{const _ms=meleeSwing;meleeSwing=function(R,A_,D,col,heavy,...rest){const r=_ms(R,A_,D,col,heavy,...rest);try{if(P&&P.cls==='sword2'&&heavy){const a=aimDir(),x=P.x+a.x*2.5,z=P.z+a.z*2.5;hmArc({follow:P,y:1.2,r0:1.4,r1:R+.6,L:2.6,a0:Math.atan2(a.x,a.z)-1.3+Math.PI/2,sweep:1.6,life:.3,col:0xfff0c0,sheen:0xffc060,tilt:.9,solid:.95});
  timers.push({t:.12,fn:()=>{afxSoftRing(x,z,2.6,0xffd080,.35,{s0:.3,s1:1.2,a:.9});dustPuff(x,z,8,0x8a7a60,1.1);fxDecal(x,z,2.4,crackTex(),0x2a1a10,.8,rnd(0,TAU))}})}
  else if(P&&P.cls==='exile'&&P.buff&&P.buff.rage>0){const a=aimDir();hmArc({follow:P,y:1.1,r0:1,r1:R,L:2.4,a0:Math.atan2(a.x,a.z)-1.2+Math.PI/2,sweep:1.4,life:.25,col:0xffb060,sheen:0xff5010,solid:.85})}
  else if(P&&P.cls==='wolf'&&P.form){const a=aimDir(),m=nearest(P.x,P.z,1,R+1)[0];hmClaw(m?m.x:P.x+a.x*1.6,m?m.z:P.z+a.z*1.6,Math.atan2(a.x,a.z),0xfff0d0,1.4,P.alt?1:-1)}}catch(e){}return r}}

/* ======================= 11. ВИГНАНЕЦЬ ======================= */
hmWrapBuild('exile',(g,u)=>{
  hmRestyle(g,{0x3a2414:['leather',0x3a2418],0x2a1e18:'cloth',0x2a1a10:'leather',0x1a1410:'leather',0x5a4a3a:['leather',0x4a3226],0x5a5a62:['dark',0x6a4a3c],0x6a6a70:['dark',0x5a4a42],0x9aa0a8:'metal',0xb08a40:['gold',0x9a6a32]});
  const mL=hmMat('leather',0x3a2418),mR=hmMat('dark',0x6a4a3c),mC=hmMat('dark',0x5a4a42),mRed=hmMat('cloth',0x8a1a12),mG=hmMat('gold',0x9a6a32);
  const tb=hmBox(u.torsoMesh),R0=Math.max(.24,(tb.max.x-tb.min.x)/2),D=Math.max(.17,(tb.max.z-tb.min.z)/2);
  /* the old box straps become curved bands with rust-dark rivets */
  hmHide(u.chest,m=>hmGeoType(m,'BoxGeometry')&&m.geometry.parameters.width===.08&&m.geometry.parameters.height===1);
  hmBand(u.chest,[[-R0*.85,.16,0],[-R0*.4,.04,D*1.12],[R0*.2,-.16,D*1.14],[R0*.8,-.34,D*.4]],.06,mL);hmBand(u.chest,[[-R0*.85,.16,0],[-R0*.4,.02,-D*1.1],[R0*.2,-.16,-D*1.12],[R0*.8,-.34,-D*.4]],.06,mL);
  hmRivets(u.chest,[[-R0*.4,.04,D*1.16],[0,-.06,D*1.18],[R0*.35,-.2,D*1.14]],.016,mR);
  /* asymmetric: a second rusted plate and a spiked gauntlet on the left; chains hang from the belt, a red sash with tails */
  if(u.armL)hmPauldron(u.armL,-1,{r:.19,lames:2,mat:mR,trim:mG,tilt:.45});
  if(u.elbowL){hmBracer(u.elbowL,mR,mG,{y:-.17,len:.17,r:.088});for(let k=0;k<3;k++)hmM(u.elbowL,new THREE.ConeGeometry(.018,.07,4),mG,-.08,-.12-k*.05,0,0,0,Math.PI/2)}
  hmChain(u.hips,[[-.25,0,.2],[-.18,-.18,.26],[-.02,-.24,.28],[.14,-.16,.26],[.22,0,.2]],.028,mC);
  hmTails(u.hips,[{x:.26,y:.02,z:.1,w:.09,len:.55,rz:-.12,tear:.2,k:.9},{x:.29,y:.02,z:.03,w:.07,len:.42,rz:-.28,tear:.2,k:.9}],mRed);
});
HMC.exile={burn:new Map(),harp:null,
  cast(i,a){const u=P.mesh.userData,n0=this._n0;
    if(i===0){const n=hasAug('exile_z')?7:4;for(let k=0;k<n;k++)timers.push({t:k*.3,fn:()=>{if(!P||P.dead)return;const a0=k*2;[1,-1].forEach(d=>hmArc({follow:P,y:1.1,r0:2.6,r1:4.8,L:2.8,a0:a0+(d<0?Math.PI:0),sweep:3.2,life:.3,col:0xd8dde4,sheen:0xff7a20,solid:.85,dir:d}));
      for(const m of mobs){if(m.dead||m.untarget||m.ally||(m.def&&m.def.prop))continue;if(Math.hypot(m.x-P.x,m.z-P.z)<5+(m.r||.5)){const y=gY(m.x,m.z)+1.1;hmSparks(m.x,y,m.z,5,0xffffff,5,{col2:0xffa040});afxPuff('flame',m.x,y,m.z,.4,0xff6a10,.35,{vy:1})}}}})}
    if(i===1){this.harp={t:0,ux:a.x,uz:a.z,sx:P.x,sz:P.z,links:[]}}
    if(i===2){/* both blades bite into the ground: a fire cone with a hot core, tongues, embers and smoke */const len=(hasAug('exile_c')?16:8)*SA();hmFlash(P.x+a.x*.8,gY(P.x,P.z)+.4,P.z+a.z*.8,1.3,0xffe0a0,.15);
      for(let k=1;k<=8;k++)timers.push({t:k*.045,fn:()=>{if(!P)return;const d=len*k/8,x=P.x+a.x*d,z=P.z+a.z*d,y=gY(x,z);afxPuff('glow',x,y+.5,z,.8+k*.08,0xfff0b0,.18,{});for(let q=0;q<3;q++)afxPuff('cloud',x+rnd(-1,1)*k*.2,y+.8,z+rnd(-1,1)*k*.2,.8,0x3a2a24,.9,{vy:1,alpha:.5});hmSparks(x,y+.4,z,4,0xffb040,4,{vy0:2,vy1:5})}})}
    if(i===3){this.rage=1}},
  tick(dt,u,s2){
    /* burning enemies: local tongues of flame for as long as the burn lasts */
    for(const [m,T] of this.burn){if(m.dead||!mobs.includes(m)||T.t<=0){this.burn.delete(m);continue}T.t-=dt;if(Math.random()<.5){const y=gY(m.x,m.z)+rnd(.3,1.6)*(m.r||.5)*2;afxPuff('flame',m.x+rnd(-.3,.3),y,m.z+rnd(-.3,.3),.32,Math.random()<.4?0xffb040:0xff5010,.4,{vy:1.2})}}
    /* harpoon: a chain of links pays out behind the blade and pulls taut when he is dragged in */
    if(this.harp){const H=this.harp;H.t+=dt;const h=hmAt(u.handR||P.mesh),hx=h.x,hy=h.y,hz=h.z;let tx,ty,tz;
      if(H.t<.2){const d=Math.min(12,H.t/.2*12);tx=H.sx+H.ux*d;tz=H.sz+H.uz*d;ty=gY(H.sx,H.sz)+1.2}else if(P.dash&&H.t<.45){tx=P.x+H.ux*1.2;tz=P.z+H.uz*1.2;ty=gY(tx,tz)+1.2}else{H.links.forEach(l=>scene.remove(l));this.harp=null;return}
      const n=14;while(H.links.length<n){const l=new THREE.Mesh(hmG('link',()=>new THREE.TorusGeometry(.05,.015,4,8)),hmMat('dark',0x5a4a42));scene.add(l);H.links.push(l)}
      H.links.forEach((l,k)=>{const f=(k+.5)/n,sag=Math.sin(f*Math.PI)*(H.t<.2?.25:.02);l.position.set(hx+(tx-hx)*f,hy+(ty-hy)*f-sag,hz+(tz-hz)*f);l.lookAt(tx,ty,tz);if(k%2)l.rotateZ(Math.PI/2)})}
    /* rage: the forearm chains glow, embers drip from them, a pulse runs through the armour now and then */
    if(P.buff&&P.buff.rage>0){[u.elbowL,u.elbowR].forEach(e=>{if(e&&Math.random()<.3){const p=hmAt(e,rnd(-.06,.06),rnd(-.1,-.28),.05);afxPuff('spark',p.x,p.y,p.z,.2,0xff7a20,.5,{vy:-1})}});if(Math.random()<.04)hmFlash(P.x,gY(P.x,P.z)+1.2,P.z,1,0xff5010,.2)}},
  clear(){this.burn.clear();if(this.harp){this.harp.links.forEach(l=>scene.remove(l));this.harp=null}}};
{const _hm=hurtMob;hurtMob=function(m,d,o){const r=_hm(m,d,o);try{if(P&&P.cls==='exile'&&m&&o&&o.burn)HMC.exile.burn.set(m,{t:o.burn.t||3})}catch(e){}return r}}

/* ======================= 12. МЕХАНІК ======================= */
hmWrapBuild('mech',(g,u)=>{
  hmRestyle(g,{0x5a6a4a:['cloth',0x56664a],0x3a3a30:'cloth',0x2a2018:'leather',0x5a3a22:'leather',0x6a6e76:['metal',0x7a7e88],0xb08a40:['gold',0xc8963a],0x3a3a3a:['dark',0x3a3a40],0x2a2a2a:['dark',0x2a2a30],0x4a3020:'leather',0x6a3a1a:'leather',0xc89a40:['gold',0xc8963a]});
  const mB=hmMat('gold',0xc8963a),mS=hmMat('metal',0x7a7e88),mDk=hmMat('dark',0x3a3a40),mL=hmMat('leather',0x5a3a22),gO=hmMat('glow',0xff8030,{ei:1.8}),mRub=hmMat('leather',0x1e1e22);
  const tb=hmBox(u.torsoMesh),R0=Math.max(.22,(tb.max.x-tb.min.x)/2),D=Math.max(.16,(tb.max.z-tb.min.z)/2);
  /* tool belt: a wrench, a screwdriver, a hammer, pouches; knee pads and glove cuffs */
  {const w=new THREE.Group();w.position.set(-.27,-.06,.12);w.rotation.z=.2;hmM(w,new THREE.BoxGeometry(.025,.22,.015),mS,0,-.08,0);hmM(w,new THREE.TorusGeometry(.03,.012,4,8,4.5),mS,0,.04,0);u.hips.add(w)}
  {const s=new THREE.Group();s.position.set(.27,-.04,.13);s.rotation.z=-.15;hmM(s,new THREE.CylinderGeometry(.016,.016,.09,8),hmMat('glow',0xff8030,{ei:.6}),0,.02,0);hmM(s,new THREE.CylinderGeometry(.006,.006,.12,6),mS,0,-.08,0);u.hips.add(s)}
  {const hm=new THREE.Group();hm.position.set(.2,-.05,-.22);hmM(hm,new THREE.CylinderGeometry(.015,.015,.24,6),hmMat('wood',0x6a4a2a),0,-.06,0);hmM(hm,new THREE.BoxGeometry(.1,.04,.04),mS,0,.07,0);u.hips.add(hm)}
  hmPouch(u.hips,-.1,-.03,.27,.85,mL,mL,0,mB);hmPouch(u.hips,.08,-.03,.27,.85,mL,mL,0,mB);
  [u.kneeL,u.kneeR].forEach(k=>{if(k)hmM(k,new THREE.SphereGeometry(.08,10,8,0,TAU,0,Math.PI/2),mRub,0,.01,.06,Math.PI/2,0,0,[1,1,.8])});
  [u.elbowL,u.elbowR].forEach(e=>{if(e)hmBracer(e,mL,mB,{y:-.24,len:.07,r:.07})});
  /* backpack: pipes and a cable to the arm cannon, orange indicator lights, a pressure gauge */
  const bp=u.chest.children.find(c=>c.isGroup&&c.position.z<-.2&&c.children.length>2);if(bp){for(let k=0;k<3;k++)hmM(bp,new THREE.SphereGeometry(.022,8,6),gO,.2,.2-k*.08,.16);hmM(bp,new THREE.CylinderGeometry(.06,.06,.02,14),mB,-.15,.15,.16,Math.PI/2,0,0);hmM(bp,new THREE.BoxGeometry(.004,.045,.004),hmMat('glow',0xff3020),-.15,.16,.175,0,0,.6)}
  hmTube(u.chest,[[.15,.1,-D-.12],[.32,.05,-.1],[.38,-.1,.05],[.36,-.25,.1]],.02,mRub,20,6);
  /* goggles get a strap */
  if(u.head)hmM(u.head,new THREE.TorusGeometry(.225,.018,4,24),mL,0,.1,-.02,Math.PI/2,0,0,[1,1.04,1]);
});
HMC.mech={tur:new Map(),bot:null,fx:[],
  cast(i,a){const u=P.mesh.userData;const g=hmAt(u.handR||P.mesh);hmFlash(g.x,g.y,g.z,.6,0xffc060,.12)},
  tick(dt,u,s2){
    /* turrets unfold out of the case (legs lock, body opens, barrel up), recoil and throw casings; they fall apart when done */
    for(const a of allies){if(a.kind==='turret'&&!a.dead&&!this.tur.has(a)){this.tur.set(a,{t:0,shot:0,sy:a.mesh.scale.y});const y=gY(a.x,a.z);dustPuff(a.x,a.z,8,0x8a7a60,1);hmSparks(a.x,y+.4,a.z,8,0xffd080,4);
        /* engineering: one armour plate and indicator per passive level */const L=P.lv[0]||0,h=a.mesh.userData.head||a.mesh;for(let k=0;k<L;k++){hmM(h,hmG('tplate',()=>new THREE.BoxGeometry(.18,.08,.02)),hmMat('gold',0xc8963a),0,.12+k*.09,-.22);hmM(h,hmG('tled',()=>new THREE.SphereGeometry(.025,6,5)),hmMat('glow',0xff8030,{ei:1.8}),.12,.12+k*.09,-.23)}}}
    for(const [a,T] of this.tur){if(a.dead||!allies.includes(a)){this.tur.delete(a);if(a.mesh){const p=a.mesh.position;hmDebris(p.x,p.y+.6,p.z,10,hmMat('metal',0x7a7e88),3);afxPuff('cloud',p.x,p.y+.6,p.z,.8,0x4a4a48,.8,{vy:.8,alpha:.6})}continue}
      T.t+=dt;if(T.t<.45){const k=T.t/.45,e=1-Math.pow(1-k,3);a.mesh.scale.y=T.sy*(.35+.65*e)}else if(T.t-dt<.45)a.mesh.scale.y=T.sy;
      const h=a.mesh.userData.head;if(h&&T.rec>0){T.rec-=dt;h.position.z=-T.rec*.4}}
    /* the Colossus: assembled from the ground up with welding flashes; heavy steps throw dust */
    const bot=allies.find(q=>q.kind==='mechbot'&&!q.dead);if(bot&&bot!==this.bot){this.bot=bot;this.botT=0;this.stepD=0}
    if(this.bot){const b=this.bot;if(b.dead||!allies.includes(b)){if(!(typeof UK!=='undefined'&&UK.cast.mech)){const p=b.mesh.position;hmDebris(p.x,p.y+1.5,p.z,18,hmMat('gold',0xc8963a),5);for(let k=0;k<8;k++)afxPuff('cloud',p.x+rnd(-1,1),p.y+rnd(.5,2.5),p.z+rnd(-1,1),1.2,0x3a3a38,1.2,{vy:1,alpha:.6})}this.bot=null}
      else{this.botT+=dt;if(this.botT<1.1&&!(typeof UK!=='undefined'&&UK.cast.mech)){const k=this.botT/1.1;b.mesh.position.y-=2.4*(1-k)*(1-k);if(Math.random()<.7){const y=gY(b.x,b.z)+rnd(.2,3)*k;hmFlash(b.x+rnd(-1,1),y,b.z+rnd(-1,1),.5,0xbfe8ff,.08);hmSparks(b.x+rnd(-.8,.8),y,b.z+rnd(-.8,.8),3,0xffe0a0,3)}}
        const mv=Math.hypot(b.x-(this.bx??b.x),b.z-(this.bz??b.z));this.bx=b.x;this.bz=b.z;this.stepD+=mv;if(this.stepD>1.4){this.stepD=0;dustPuff(b.x,b.z,6,0x8a7a60,1.2);shake(.04)}}}
    for(let i=this.fx.length-1;i>=0;i--){const F=this.fx[i];if(!F.e.obj.parent){this.fx.splice(i,1);const x=F.x,z=F.z,y=gY(x,z);if(F.kind==='rocket'){afxPuff('cloud',x,y+.6,z,1.3,0x3a3430,1,{vy:1.4,alpha:.7});hmDebris(x,y+.2,z,5,hmMat('stone',0x7a6a58),3);dustPuff(x,z,6,0x8a7a60,1)}
        else{hmDebris(x,y+.4,z,10,hmMat('metal',0x6a6e76),5);for(let k=0;k<6;k++)afxPuff('cloud',x+rnd(-.6,.6),y+.5,z+rnd(-.6,.6),.9,0x2a2a28,1,{vy:1.2,alpha:.65});hmSparks(x,y+.5,z,10,0xffd080,7)}continue}
      const p=F.e.obj.position;F.x=p.x;F.z=p.z;if(F.kind==='rocket'&&Math.random()<.7)afxPuff('cloud',p.x,p.y+.5,p.z,.35,0x8a8a88,.6,{vy:.2,alpha:.55});if(F.kind==='spider'&&Math.random()<.2){const y=gY(p.x,p.z)+.45;afxPuff('glow',p.x,y,p.z,.2,0xff3020,.12,{})}}},
  clear(){this.tur.clear();this.bot=null;this.fx.length=0}};
/* turret and mech bursts: a muzzle flash, an ejected brass casing and a puff of smoke; the turret kicks back */
{const _sh=shoot;shoot=function(o){const r=_sh(o);try{if(P&&P.cls==='mech'&&o.from==='p'&&o.ally){const x=o.x,z=o.z,y=gY(x,z)+(o.h||1);afxPuff('glow',x,y,z,.45,0xffd080,.07,{});if(!hmLow()){const c=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.05,6),hmMat('gold',0xc8963a)),vx=-o.vz/40+rnd(-.5,.5),vz=o.vx/40+rnd(-.5,.5);addFx(c,.6,(e,k)=>{const t=e.t;c.position.set(x+vx*t*2,Math.max(gY(x,z)+.02,y+2*t-8*t*t),z+vz*t*2);c.rotation.set(t*14,0,t*9)})}
  if(Math.random()<.5)afxPuff('cloud',x,y,z,.25,0x8a8a88,.4,{vy:.4,alpha:.5});let best=null,bd=1.5;for(const [a,T] of HMC.mech.tur){const d=Math.hypot(a.x-x,a.z-z);if(d<bd){bd=d;best=T}}if(best)best.rec=.08}}catch(e){}return r}}
/* spider mines and rockets: follow them so their blasts get debris, smoke and dust */
{const _us=useSkill;useSkill=function(i){const n0=fx.length,pre=P?{c:P.cds[i+1]}:null;const r=_us(i);try{if(P&&P.cls==='mech'&&pre&&P.cds[i+1]!==pre.c&&P.cds[i+1]>0){const M=HMC.mech;
  if(i===1)hmNewFx(n0,o=>o.isGroup&&o.userData&&o.userData.legs).forEach(e=>M.fx.push({e,kind:'spider',x:e.obj.position.x,z:e.obj.position.z}));
  if(i===2)hmNewFx(n0,o=>o.isGroup&&o.children.length===2&&o.children[1].geometry&&o.children[1].geometry.type==='ConeGeometry').forEach(e=>M.fx.push({e,kind:'rocket',x:0,z:0}))}}catch(e){console.error(e)}return r}}

/* ======================= 13. ВАМПІР ======================= */
hmWrapBuild('vamp',(g,u)=>{
  hmRestyle(g,{0x7a0a18:['cloth',0x5e0a16],0x14080c:['cloth',0x140a0e],0xe8e0dc:['silk',0xe8e0dc],0xd0d0d8:['metal',0xd0d0d8],0x2a1010:'leather',0xb0101a:['crystal',0xd01830],0xc8a040:['gold',0xb89040],0xd8d8e0:'metal',0xb0b0b8:'metal'});
  const mR=hmMat('cloth',0x5e0a16),mK=hmMat('cloth',0x140a0e),mIn=hmMat('silk',0x8a0a1c),mAg=hmMat('metal',0xd0d0d8),mDk=hmMat('dark',0x2a2228),mL=hmMat('leather',0x1a0c10),mGem=hmMat('crystal',0xd01830,{e:0xff1030,ei:.8});
  const tb=hmBox(u.torsoMesh),R0=Math.max(.22,(tb.max.x-tb.min.x)/2),D=Math.max(.16,(tb.max.z-tb.min.z)/2);
  /* a high standing collar, black outside and blood-red inside, replacing the two flat panels */
  hmHide(u.chest,m=>hmGeoType(m,'BoxGeometry')&&m.geometry.parameters.width===.2&&m.geometry.parameters.height===.34);
  if(u.neck){hmM(u.neck,new THREE.CylinderGeometry(.24,.15,.34,20,1,true,Math.PI*.3,Math.PI*1.4),hmSide(mK),0,.1,-.02);hmM(u.neck,new THREE.CylinderGeometry(.232,.143,.33,20,1,true,Math.PI*.32,Math.PI*1.36),hmSide(mIn),0,.1,-.016)}
  /* bat-wing shoulder pieces: membranes on dark-metal fingers */
  [[u.armL,-1],[u.armR,1]].forEach(([a,s])=>{if(!a)return;const w=new THREE.Group();w.position.set(s*.06,.12,-.02);w.rotation.z=s*.5;const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(s*.28,.12);sh.lineTo(s*.22,.02);sh.lineTo(s*.3,-.06);sh.lineTo(s*.16,-.05);sh.lineTo(s*.14,-.14);sh.lineTo(0,-.06);
    hmM(w,new THREE.ShapeGeometry(sh),hmSide(hmMat('leather',0x2a0a10)),0,0,0);[[.28,.12],[.3,-.06],[.14,-.14]].forEach(([x,y])=>hmTube(w,[[0,0,0],[s*x*.5,y*.6,.01],[s*x,y,0]],.008,mDk,6,4));a.add(w)});
  /* gloves with silver claw tips, a ruby brooch, a belt with a silver buckle, coat tails behind */
  [u.elbowL,u.elbowR].forEach(e=>{if(e){hmBracer(e,mL,mAg,{y:-.22,len:.09,r:.068});for(let k=0;k<4;k++)hmM(e,new THREE.ConeGeometry(.008,.05,4),mAg,(-.033+k*.022),-.43,.05,.4,0,0)}});
  if(u.chest){hmM(u.chest,new THREE.OctahedronGeometry(.04,0),mGem,0,.08,D*1.14,0,0,0,[1,1.3,.7]);hmRing(u.chest,.045,.08,.008,mAg).position.z=D*1.12}
  hmM(u.hips,new THREE.BoxGeometry(.08,.06,.02),mAg,0,.0,D*1.12);
  hmTails(u.hips,[{x:-.13,y:-.02,z:-D-.04,w:.16,len:.7,rx:.08,taper:.4,tear:.05,k:.8,mat:mR},{x:.13,y:-.02,z:-D-.04,w:.16,len:.7,rx:.08,taper:.4,tear:.05,k:.8,mat:mR}],mR);
});
HMC.vamp={sp:new Map(),bats:null,
  shot(pr){if(pr.pierce&&pr.big&&pr.ho){/* Z: ribs along the blood spear and a sharper tip, a narrow trail; every pierce bleeds back to the hero */const m=pr.mesh;for(let k=0;k<4;k++){const r=new THREE.Mesh(hmG('rib'+k,()=>new THREE.TorusGeometry(.13-k*.02,.018,4,10)),hmMat('glow',0x8a0a14,{ei:.9}));r.position.z=-.4+k*.25;m.add(r)}
    const tip=new THREE.Mesh(hmG('vtip',()=>new THREE.ConeGeometry(.07,.5,5)),hmMat('glow',0xff3040,{ei:1.4}));tip.rotation.x=Math.PI/2;tip.position.z=.85;m.add(tip);this.sp.set(pr,{n:0,rib:hmRibbon(0xb0101a,.1)});const u=P.mesh.userData,h=hmAt(u.handR||P.mesh);for(let k=0;k<6;k++)afxPuff('glow',h.x+rnd(-.4,.4),h.y+rnd(-.3,.3),h.z+rnd(-.4,.4),.16,0xc01020,.25,{vx:(h.x-P.x)*2,vz:(h.z-P.z)*2})}},
  cast(i,a){const u=P.mesh.userData,y=gY(P.x,P.z);
    if(i===1){/* the body bursts into bat shapes and blood mist */for(let k=0;k<14;k++)afxPuff('cloud',P.x+rnd(-.5,.5),y+rnd(.3,1.8),P.z+rnd(-.5,.5),.5,k%2?0x2a0508:0x6a0a14,.5,{vx:rnd(-2,2),vy:.8,vz:rnd(-2,2),alpha:.75});hmFlash(P.x,y+1.1,P.z,1.2,0xff2030,.15);this.bats={t:0,ux:a.x,uz:a.z,sx:P.x,sz:P.z,bit:new Set()}}
    if(i===2){this.drain={t:0,p:0}}
    if(i===3){this.night={t:0}}},
  tick(dt,u,s2){
    for(const [pr,st] of this.sp){const alive=projs.includes(pr);if(alive){const p=pr.mesh.position;st.rib.push(p.x,p.y,p.z);if(pr.hit.size>st.n){let i=0;for(const m of pr.hit){if(i++<st.n)continue;const my=gY(m.x,m.z)+1.2;hmBlood(m.x,my,m.z,8);
        for(let q=0;q<5;q++)timers.push({t:.1+q*.05,fn:()=>{if(!P)return;afxPuff('glow',m.x,my,m.z,.15,0xd01030,.5,{vx:(P.x-m.x)*2,vy:(gY(P.x,P.z)+1.3-my)*2,vz:(P.z-m.z)*2})}})}st.n=pr.hit.size}}
      st.rib.step(dt);if(!alive){st.t=(st.t||0)+dt;if(st.t>.4){st.rib.kill();this.sp.delete(pr)}}}
    /* X: bites along the swarm's path */
    if(this.bats){const B=this.bats;B.t+=dt;if(B.t>.6){this.bats=null}else{const cx=P.x,cz=P.z;for(const m of mobs){if(m.dead||m.untarget||m.ally||B.bit.has(m)||(m.def&&m.def.prop))continue;if(Math.hypot(m.x-cx,m.z-cz)<2.2){B.bit.add(m);const my=gY(m.x,m.z)+1.2;hmFlash(m.x,my,m.z,.6,0xff2030,.12);hmBlood(m.x,my,m.z,6)}}}}
    /* C: taut threads from each victim to the chest, three heavy pulses, the victims sag */
    const c=P.ch&&P.ch.type==='drain'?P.ch:null;if(c&&this.drain){const Dr=this.drain;Dr.t+=dt;const ch=hmAt(u.chest||P.mesh,0,0,.2),cx=ch.x,cy=ch.y,cz=ch.z;const pulse=Math.floor(Dr.t)>Dr.p;if(pulse)Dr.p=Math.floor(Dr.t);
      (c.tg||[]).forEach(m=>{if(!m||m.dead)return;const my=gY(m.x,m.z)+1.1;if(Math.random()<.6)hmThread(m.x,my,m.z,cx,cy,cz,0xd01030,.1,pulse?.16:.06);if(Math.random()<.5)afxPuff('glow',m.x,my,m.z,.14,0xff3040,.45,{vx:(cx-m.x)*2,vy:(cy-my)*2,vz:(cz-m.z)*2});if(pulse){hmFlash(m.x,my,m.z,.8,0xff2030,.15);hmBlood(m.x,my,m.z,5)}});
      if(pulse)hmFlash(cx,cy,cz,1,0xff4050,.2)}else if(!c)this.drain=null;
    /* V: the wings unfold from folded, a blood aura draws at its edge, the wings come apart into bats at the end */
    if(P.vwings&&this.night){const N=this.night;N.t+=dt;const k=Math.min(1,N.t/.45),e=1-Math.pow(1-k,3);P.vwings.forEach(o=>{if(o.w)o.w.scale.set(e,.3+.7*e,1)});
      if(Math.random()<.6){const an=rnd(0,TAU);afxPuff('glow',P.x+Math.sin(an)*6,gY(P.x,P.z)+.2,P.z+Math.cos(an)*6,.25,0xc01020,.8,{vy:1.2})}
      if((N.th=(N.th||0)-dt)<=0){N.th=.25;for(const m of mobs){if(m.dead||m.untarget||m.ally||(m.def&&m.def.prop))continue;if(Math.hypot(m.x-P.x,m.z-P.z)<6&&Math.random()<.35){const my=gY(m.x,m.z)+1.1;hmThread(m.x,my,m.z,P.x,gY(P.x,P.z)+1.3,P.z,0xb0101a,.18,.04)}}}}
    else if(this.night&&!P.vwings&&this.night.t>.5){const y=gY(P.x,P.z)+1.6;for(let k=0;k<10;k++){const b=typeof batMesh==='function'?batMesh():null;if(!b)break;const an=rnd(0,TAU),vx=Math.sin(an)*rnd(3,6),vz=Math.cos(an)*rnd(3,6),x0=P.x,z0=P.z;addFx(b,.8,(e,kk)=>{const t=e.t;b.position.set(x0+vx*t,y+t*2,z0+vz*t);b.rotation.y=Math.atan2(vx,vz);const f=Math.sin(e.t*40)*.9;if(b.children[1])b.children[1].rotation.z=f;if(b.children[2])b.children[2].rotation.z=-f;b.scale.setScalar(1-kk*.6)})}this.night=null}},
  clear(){for(const [,st] of this.sp)st.rib.kill();this.sp.clear();this.bats=null;this.drain=null;this.night=null}};

/* ======================= 14. ПЕРЕВЕРТЕНЬ ======================= */
hmWrapBuild('wolf',(g,u)=>{
  hmRestyle(g,{0x5a4a3a:['fur',0x5c4c3c],0x3a3a2a:'cloth',0x2a2418:'cloth',0x2a1a10:'leather',0x4a3020:'leather',0x3a2614:'wood',0x8a8e96:'metal',0xf0e8d8:['bone',0xeee6d4],0x2a2a2a:['dark',0x3a3634]});
  const mF=hmMat('fur',0x5c4c3c),mF2=hmMat('fur',0x8a7a62),mL=hmMat('leather',0x4a3020),mB=hmMat('bone',0xeee6d4),mM=hmMat('dark',0x6a6460);
  const tb=hmBox(u.torsoMesh),R0=Math.max(.22,(tb.max.x-tb.min.x)/2),D=Math.max(.16,(tb.max.z-tb.min.z)/2);
  /* fur shoulder guards with leather straps, a fang necklace, claw gloves, bracers with buckles */
  [[u.armL,-1],[u.armR,1]].forEach(([a,s])=>{if(!a)return;hmM(a,new THREE.SphereGeometry(.15,12,8,0,TAU,0,Math.PI*.6),mF2,s*.03,.06,0,0,0,s*.3,[1.2,.9,1.1]);hmRing(a,.1,-.06,.012,mL)});
  if(u.chest){const pts=[];for(let k=0;k<=8;k++){const a=(k/8-.5)*2;pts.push([Math.sin(a)*R0*.7,.15-Math.cos(a*.9)*.12,Math.cos(a)*D*1.05])}hmTube(u.chest,pts,.006,mL,20,4);pts.forEach((p,k)=>{if(k>0&&k<8)hmM(u.chest,new THREE.ConeGeometry(.016,.08,5),mB,p[0],p[1]-.045,p[2]+.012,Math.PI,0,0)})}
  [u.elbowL,u.elbowR].forEach(e=>{if(!e)return;hmBracer(e,mL,mM,{y:-.18,len:.15,r:.085});for(let k=0;k<4;k++)hmM(e,new THREE.ConeGeometry(.012,.09,4),mB,(-.035+k*.023),-.42,.06,.5,0,0)});
  hmBand(u.chest,[[R0*.85,.16,0],[R0*.4,.03,D*1.1],[-R0*.2,-.16,D*1.12],[-R0*.8,-.34,D*.4]],.05,mL);hmBuckle(u.chest,R0*.1,-.06,D*1.13,0,1,mM);
  hmTails(u.hips,[{x:-.18,y:.02,z:.15,w:.14,len:.36,rx:-.05,tear:.25,k:.7},{x:.18,y:.02,z:.15,w:.14,len:.34,rx:-.05,tear:.25,k:.7}],mF);
});
HMC.wolf={
  cast(i,a){const u=P.mesh.userData,y=gY(P.x,P.z);
    if(i===0){/* right, left, cross: three separate claw strikes, each with its own marks and bleeding */const ang=Math.atan2(a.x,a.z),n=hasAug('wolf_z')?5:3;for(let k=0;k<n;k++)timers.push({t:k*.14,fn:()=>{if(!P)return;const m=nearest(P.x,P.z,1,4)[0],x=m?m.x:P.x+a.x*1.8,z=m?m.z:P.z+a.z*1.8;
      if(k%3===2){hmClaw(x,z,ang,0xffe0c0,1.1,1);hmClaw(x,z,ang,0xffe0c0,1.1,-1)}else hmClaw(x,z,ang,0xffe0c0,1.1,k%2?-1:1);if(m){hmBlood(m.x,gY(m.x,m.z)+1.1,m.z,7)}}})}
    if(i===1){this.pounce={t:0};dustPuff(P.x,P.z,10,0x8a7a60,1.2)}
    if(i===2){/* head up, chest swells, jaw open: stacked sound rings roll out */const h=hmAt(u.head||P.mesh,0,0,.2);for(let k=0;k<4;k++)timers.push({t:k*.09,fn:()=>{if(!P)return;hmArc({follow:P,y:1.6,r0:1+k*1.2,r1:1.25+k*1.2,L:TAU-.01,a0:0,sweep:.3,life:.4,col:0xfff0c0,sheen:0xffc030,solid:.6,s0:.7,s1:1.8,tilt:-.2})}});hmFlash(h.x,h.y,h.z,.8,0xffd060,.2)}
    if(i===3){/* the change: he crouches, a storm of fur and dark mist wraps him, the eyes flare — then the beast stands up */this.tf={t:0};for(let k=0;k<24;k++){const an=k/24*TAU;afxPuff('cloud',P.x+Math.sin(an)*.9,y+rnd(.2,2),P.z+Math.cos(an)*.9,.6,k%2?0x2a2420:0x5c4c3c,.8,{vx:Math.cos(an)*2,vy:1.5,vz:-Math.sin(an)*2,alpha:.8})}
      hmFlash(P.x,y+1.6,P.z,1.4,0xffc030,.3);afxSoftRing(P.x,P.z,3,0xffc030,.4,{s0:.3,s1:1.2,a:.9})}},
  tick(dt,u,s2){
    /* instinct: under half health the stance sinks lower and leans in */
    if(P.hp<P.maxHp*.5&&!P.form){u.body.position.y-=.06;u.spine.rotation.x+=.12}
    /* pounce: crouch at the take-off, land on all fours with dust, a shock ring and claw scars in the ground */
    if(this.pounce){const Pn=this.pounce;Pn.t+=dt;const c=P.ch&&P.ch.type==='pounce';if(c)Pn.on=1;if(c&&Pn.t<.08){u.body.position.y-=.15}
      if((Pn.on&&!c)||Pn.t>1){this.pounce=null;const y=gY(P.x,P.z);dustPuff(P.x,P.z,14,0x8a7a60,1.4);afxSoftRing(P.x,P.z,3,0xffd080,.35,{s0:.3,s1:1.2,a:.9});for(let k=0;k<4;k++){const an=k/4*TAU+.4;fxDecal(P.x+Math.sin(an)*.7,P.z+Math.cos(an)*.7,1.2,crackTex(),0x2a1a10,.7,an)}
        for(const m of mobs){if(m.dead||m.untarget||m.ally)continue;if(Math.hypot(m.x-P.x,m.z-P.z)<3.2)afxPuff('glow',m.x,gY(m.x,m.z)+.3,m.z,.6,0x9ad0ff,.3,{})}}}
    /* transformation: a few heartbeats of change wrap the swap, and again when he turns back */
    if(this.tf){this.tf.t+=dt;if(this.tf.t<.6&&Math.random()<.8&&!(typeof UK!=='undefined'&&UK.cast.wolf)){const an=rnd(0,TAU);afxPuff('spark',P.x+Math.sin(an)*.7,gY(P.x,P.z)+rnd(.3,2),P.z+Math.cos(an)*.7,.2,0x8a7a62,.5,{vx:Math.cos(an)*3,vy:2,vz:-Math.sin(an)*3})}if(this.tf.t>.6)this.tf=null}
    if(this.form&&!P.form){const y=gY(P.x,P.z);for(let k=0;k<16;k++){const an=k/16*TAU;afxPuff('cloud',P.x+Math.sin(an)*.8,y+rnd(.3,1.8),P.z+Math.cos(an)*.8,.5,0x3a3028,.7,{vx:Math.sin(an)*2.5,vy:.8,vz:Math.cos(an)*2.5,alpha:.75})}hmFlash(P.x,y+1.4,P.z,1,0xffc030,.2)}
    this.form=!!P.form;
    /* big form: the healing flow when its claws feed */
    if(P.form&&Math.random()<.08){const y=gY(P.x,P.z)+1;afxPuff('glow',P.x+rnd(-1,1),y+rnd(-.3,.6),P.z+rnd(-1,1),.16,0xff5040,.5,{vy:.8})}}};
/* the howl's wolves each arrive out of a burst of mist */
{const _sa=spawnAlly;spawnAlly=function(kind,x,z,o){const a=_sa(kind,x,z,o);try{if(a&&P&&P.cls==='wolf'&&kind==='wolfpet'){for(let k=0;k<8;k++)afxPuff('cloud',x+rnd(-.5,.5),gY(x,z)+rnd(.2,1),z+rnd(-.5,.5),.6,0x8a8478,.7,{vy:.6,alpha:.7});afxSoftRing(x,z,1.4,0xffd080,.3,{s0:.3,s1:1.1,a:.8})}}catch(e){}return a}}
['sword2','exile','mech','vamp','wolf'].forEach(c=>HM.own.add(c));
/* the drain used lightning bolts as its threads; the vampire's threads are blood-red (drawn in HMC.vamp.tick) */
if(typeof lightning==='function'){const _lt=lightning;lightning=function(...a){if(P&&P.cls==='vamp'&&P.ch&&P.ch.type==='drain')return;return _lt.apply(this,a)}}
