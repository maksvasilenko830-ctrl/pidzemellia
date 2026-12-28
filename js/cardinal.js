/* =====================================================================
   THE CARDINAL OF THE VOID — the secret boss beyond the portal.
   A former warden of the underground gates who cut away his own name to
   stop the endless descent. A tall, thin knight in black plate: a smooth
   mask with a vertical slit, a long key in the left hand, a chain with a
   seal in the right, three shards of a broken bell orbiting his back and
   a dark rune circle under his feet.
   Tree: Seal → Chain → Bell → Void. Breaking nodes breaks his combos.
   Phase I (100–60%): key slash, chain of confession, silent bell.
   Phase II (60–25%): the mask comes off, the armour parts on an empty
   silhouette; two chains (one is an illusion), the triangle seal,
   the stolen step, chain → slash combos.
   Phase III (25–0%): the shards turn into three black moons; the room
   without sides; at 15% the last seal.
   Breaking all three bell shards removes the bell ultimate for good.
   ===================================================================== */
const CARD_COL=0x8a6cff,CARD_HOT=0xeee8ff,CARD_DARK=0x04020c;
function cardVoidTex(){if(AFX.tex.cvoid)return AFX.tex.cvoid;return AFX.tex.cvoid=afxCanvas(256,x=>{const g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'#2a1050');g.addColorStop(.6,'#0c0420');g.addColorStop(1,'#020006');x.fillStyle=g;x.fillRect(0,0,256,256);
  for(let i=0;i<260;i++){const r=Math.random();x.fillStyle=r<.85?`rgba(255,255,255,${(.3+Math.random()*.7).toFixed(2)})`:'rgba(190,160,255,.9)';const s=r<.95?1:2;x.fillRect(Math.random()*256,Math.random()*256,s,s)}})}
function buildCardinal(){
  const armor=baMat('card',{rim:.75,r:.45}),glow=baGlow(0xf0e8ff),rune=baGlow(0xb090ff),voidM=brMat('cardVoid',()=>new THREE.MeshBasicMaterial({map:cardVoidTex(),color:0xffffff}));
  const steel=[0x15131c,0x2a2734,0x5a5668,0xb8b0d8],cloth=[0x0a0810,0x16121e,0x2a2236,0x6a4aa8];
  const paint=(pal,seed=1)=>(c,lv,nv)=>{const n=artN3(lv.x*7+seed,lv.y*7,lv.z*7);c.set(pal[1]).lerp(_ac(pal[2]),Math.max(0,nv.y)*.6+Math.max(0,nv.z)*.25).lerp(_ac(pal[0]),Math.max(0,-nv.y)*.5);
    if(Math.abs(Math.sin(lv.y*38))>.97)c.lerp(_ac(pal[3]),.55);c.multiplyScalar(.85+.3*n)};
  const g=giantRig({s:2.5,dcol:CARD_COL,dress:(g,u)=>{
    const add=(joint,build)=>{const buf=new ArtBuf();build(buf);const m=new THREE.Mesh(buf.build(),armor);m.castShadow=true;m.receiveShadow=true;joint.add(m);return m};
    const M4=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
    const geo=(G,m,p)=>(b)=>{b.addGeo(G,m,p);G.dispose()};
    /* legs: long greaves, knee spikes, pointed sabatons */
    [[u.thL,u.knL,u.ftL,-1],[u.thR,u.knR,u.ftR,1]].forEach(([th,kn,ft,s])=>{
      add(th,b=>{geo(new THREE.CylinderGeometry(.12,.095,.46,10),M4(0,-.23,0),paint(steel,2))(b);geo(new THREE.SphereGeometry(.11,10,6),M4(0,-.02,0,0,0,0,1,.7,1),paint(steel))(b)});
      add(kn,b=>{geo(new THREE.SphereGeometry(.085,10,6),M4(0,0,.02),paint(steel,3))(b);const sp=new THREE.ConeGeometry(.03,.16,5);sp.rotateX(Math.PI/2);geo(sp,M4(0,.02,.1),c=>c.set(0x8a84a0))(b);
        geo(new THREE.CylinderGeometry(.092,.07,.46,10),M4(0,-.23,0),paint(steel,4))(b)});
      add(ft,b=>{const sb=new THREE.ConeGeometry(.07,.3,6);sb.rotateX(Math.PI/2);geo(sb,M4(0,-.02,.1,0,0,0,1,.6,1),paint(steel,5))(b)})});
    /* hips: tassets and a long cloak skirt to the floor */
    add(u.hips,b=>{for(let i=0;i<6;i++){const a=i/6*TAU,pl=new THREE.BoxGeometry(.12,.2,.03);geo(pl,M4(Math.sin(a)*.2,-.08,Math.cos(a)*.17,.15*Math.cos(a),a,0),paint(steel,6))(b)}
      /* a flared robe to the floor with deep folds, open at the front over the legs */
      const prof=[],NY=14;for(let k=NY;k>=0;k--){const t=k/NY;prof.push(new THREE.Vector2(.24+.42*Math.pow(t,1.4),-.02-t*1.0))}
      const rb=new THREE.LatheGeometry(prof,36,Math.PI*.16,Math.PI*1.68),P_=rb.attributes.position;
      for(let k=0;k<P_.count;k++){const x=P_.getX(k),z=P_.getZ(k),y=P_.getY(k),t=(-.02-y)/1.0,an=Math.atan2(x,z),f=1+Math.sin(an*9)*.08*t+Math.sin(an*23)*.025*t;P_.setX(k,x*f);P_.setZ(k,z*f)}rb.computeVertexNormals();
      geo(rb,M4(0,0,0,0,Math.PI,0),(c,lv,nv)=>{const t=(-.02-lv.y)/1.0,an=Math.atan2(lv.x,lv.z),fold=Math.sin(an*9)*.5+.5;c.set(cloth[1]).lerp(_ac(cloth[2]),fold*.55).lerp(_ac(cloth[3]),t>.92?.5:0).multiplyScalar(.75+.35*artN3(lv.x*7,lv.y*3,lv.z*7))})(b);
      const inner=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p.x*.96,p.y)),24,Math.PI*.16,Math.PI*1.68);inner.scale(-1,1,1);geo(inner,M4(0,0,0,0,Math.PI,0),c=>c.set(0x3a1e5a))(b)});
    /* torso: slender plate, silver trim, a void seam down the middle */
    add(u.spine,b=>{geo(new THREE.CylinderGeometry(.17,.13,.36,12),M4(0,.18,0),paint(steel,7))(b)});
    const half=s=>{const buf=new ArtBuf(),G=new THREE.SphereGeometry(.27,14,10,s<0?Math.PI:0,Math.PI,0,Math.PI*.82);G.scale(1,1.05,.72);buf.addGeo(G,M4(0,.14,.02),paint(steel,8));G.dispose();
      const r=new THREE.BoxGeometry(.025,.34,.05);buf.addGeo(r,M4(s*.02,.15,.2),c=>c.set(0x9a94b8));r.dispose();const m=new THREE.Mesh(buf.build(),armor);m.castShadow=true;u.chest.add(m);return m};
    u.plateL=half(-1);u.plateR=half(1);
    const core=new THREE.Mesh(new THREE.SphereGeometry(.22,14,10),voidM);core.position.set(0,.15,0);core.scale.set(1,1.1,.75);u.chest.add(core);u.voidCore=core;core.userData.outl=1;
    const seam=new THREE.Mesh(new THREE.BoxGeometry(.012,.32,.02),glow);seam.position.set(0,.15,.205);seam.userData.outl=1;u.chest.add(seam);u.seam=seam;
    /* tall layered pauldrons with spikes */
    [-1,1].forEach(s=>{const sh=s<0?u.shL:u.shR;add(sh,b=>{for(let k=0;k<3;k++){const d=new THREE.SphereGeometry(.2-k*.03,12,8,0,TAU,0,Math.PI*.55);geo(d,M4(s*.03,.05-k*.07,0,0,0,s*(.5+k*.12),1.1,.85,1.2),paint(steel,9+k))(b)}
      const sp=new THREE.ConeGeometry(.035,.32,5);geo(sp,M4(s*.06,.18,-.02,0,0,-s*.35),c=>c.set(0x6a6480))(b);
      geo(new THREE.CylinderGeometry(.08,.072,.5,10),M4(0,-.27,0),paint(steel,12))(b)})});
    [[u.elL,u.haL],[u.elR,u.haR]].forEach(([el,ha],i)=>{add(el,b=>{geo(new THREE.CylinderGeometry(.085,.065,.46,10),M4(0,-.24,0),paint(steel,13+i))(b);const fl=new THREE.ConeGeometry(.1,.16,10,1,true);geo(fl,M4(0,-.42,0,Math.PI),paint(steel,20+i))(b);geo(new THREE.SphereGeometry(.07,10,6),M4(0,0,0),paint(steel))(b)});
      add(ha,b=>{geo(new THREE.BoxGeometry(.1,.12,.11),M4(0,-.05,.01),paint(steel,15))(b);for(let k=0;k<4;k++){const f=new THREE.ConeGeometry(.014,.11,4);f.rotateX(Math.PI);geo(f,M4(-.035+k*.023,-.15,.04),c=>c.set(0x2a2632))(b)}})});
    /* the key in the left hand: an old key as long as a spear */
    add(u.haL,b=>{geo(new THREE.CylinderGeometry(.03,.026,1.75,8),M4(0,-.95,.03),paint([0x17151e,0x2a2632,0x8a84a0,0xd8d0ff],16))(b);
      const bow=new THREE.TorusGeometry(.14,.032,8,20);geo(bow,M4(0,.08,.03,0,Math.PI/2,0),paint(steel,17))(b);const cr=new THREE.BoxGeometry(.02,.24,.02);geo(cr,M4(0,.08,.03),c=>c.set(0x8a84a0))(b);
      for(let k=0;k<3;k++){const bit=new THREE.BoxGeometry(.03,.08,.16-k*.03);geo(bit,M4(0,-1.72+k*.1,.1-k*.015),paint(steel,18))(b)}});
    const keyGlow=new THREE.Mesh(new THREE.BoxGeometry(.012,1.5,.012),glow);keyGlow.position.set(0,-.95,.06);keyGlow.userData.outl=1;u.haL.add(keyGlow);u.keyGlow=keyGlow;
    /* the chain and the seal in the right hand */
    const chainM=brMat('cardChain',()=>new THREE.MeshStandardMaterial({color:0x3a3644,metalness:.8,roughness:.35}));const links=new THREE.Group();
    for(let k=0;k<7;k++){const l=new THREE.Mesh(new THREE.TorusGeometry(.035,.011,6,10),chainM);l.position.set(0,-.12-k*.065,.03);l.rotation.y=k%2?Math.PI/2:0;links.add(l)}u.haR.add(links);
    const seal=new THREE.Group();const disc=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.025,20),chainM);disc.rotation.x=Math.PI/2;const sr=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshBasicMaterial({map:afxTex('rune'),color:0xc8a8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));sr.position.z=.016;
    seal.add(disc,sr);seal.position.set(0,-.62,.03);u.haR.add(seal);u.seal=seal;
    /* the head: a smooth mask with a vertical slit, a blade crest and a high collar */
    add(u.neck,b=>{const col=new THREE.CylinderGeometry(.13,.16,.16,12,1,true);geo(col,M4(0,.03,0),paint(steel,19))(b)});
    const mask=new ArtBuf();{const G=new THREE.SphereGeometry(.15,16,12);G.scale(.95,1.45,1.12);mask.addGeo(G,M4(0,.13,.01),(c,lv,nv)=>{c.set(0xdcd6e8).lerp(_ac(0x8a84a0),Math.max(0,-nv.z)*.8).multiplyScalar(.85+.2*Math.max(0,nv.y))});G.dispose();
      const cr=new THREE.BoxGeometry(.018,.17,.26);mask.addGeo(cr,M4(0,.32,-.02),c=>c.set(0x2a2632));cr.dispose()}
    const mm=new THREE.Mesh(mask.build(),armor);mm.castShadow=true;u.head.add(mm);u.mask=mm;
    const slit=new THREE.Mesh(new THREE.BoxGeometry(.016,.2,.02),glow);slit.position.set(0,.13,.172);slit.userData.outl=1;u.head.add(slit);u.slit=slit;
    const face=new THREE.Mesh(new THREE.SphereGeometry(.14,14,10),voidM);face.position.set(0,.13,.01);face.scale.set(.95,1.4,1.05);face.visible=false;face.userData.outl=1;u.head.add(face);u.voidFace=face;
    /* the cape from the shoulders to the floor */
    add(u.chest,b=>{const cp=new THREE.PlaneGeometry(1.0,2.05,8,12),P_=cp.attributes.position;for(let k=0;k<P_.count;k++){const x=P_.getX(k),y=P_.getY(k),t=(1.02-y)/2.05;P_.setZ(k,-t*.38-Math.cos(x*9)*.05*t);P_.setX(k,x*(1+t*.75))}cp.computeVertexNormals();
      geo(cp,M4(0,-.76,-.2),(c,lv,nv)=>{const t=(1.02-lv.y)/2.05;c.set(nv.z<0?cloth[1]:cloth[2]).lerp(_ac(cloth[3]),nv.z>0?.25:0).multiplyScalar(.75+.35*artN3(lv.x*6,lv.y*4,1))})(b)});
    /* three bell shards orbiting behind the back */
    const orb=new THREE.Group();orb.position.set(0,.25,-.42);u.chest.add(orb);u.orbit=orb;u.shards=[];
    const bellProf=[[.0,.5],[.12,.48],[.2,.38],[.23,.2],[.27,.0],[.34,-.12]].map(p=>new THREE.Vector2(p[0],p[1]));
    for(let i=0;i<3;i++){const buf=new ArtBuf(),G=new THREE.LatheGeometry(bellProf,14,i*.4,1.7);buf.addGeo(G,new THREE.Matrix4(),(c,lv,nv)=>{c.set(0x2a2418).lerp(_ac(0x8a6a3a),Math.max(0,nv.y)*.5+.2).multiplyScalar(.8+.35*artN3(lv.x*12+i,lv.y*12,lv.z*12))});G.dispose();
      const sh=new THREE.Group(),sm=new THREE.Mesh(buf.build(),armor);sm.castShadow=true;sh.add(sm);const rl=new THREE.Mesh(new THREE.TorusGeometry(.29,.008,4,24,1.4),rune);rl.rotation.x=Math.PI/2;rl.position.y=-.02;rl.userData.outl=1;sh.add(rl);
      const moon=new THREE.Group(),mb=new THREE.Mesh(new THREE.SphereGeometry(.26,16,12),brMat('cardMoon',()=>new THREE.MeshBasicMaterial({color:0x030106})));const mr=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('ring'),color:0xd8c8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));mr.scale.set(.75,.75,1);
      mb.userData.outl=1;moon.add(mb,mr);moon.visible=false;sh.add(moon);sh.userData={sm,rl,moon,a:i/3*TAU,alive:true};orb.add(sh);u.shards.push(sh)}
    /* the dark rune circle under his feet */
    const circ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:afxTex('rune'),color:0x6a4acc,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));circ.rotation.x=-Math.PI/2;circ.position.y=.04;circ.scale.setScalar(.95);g.add(circ);u.circle=circ;circ.userData.outl=1;
  }});
  g.userData.deathPose=cardDeath;return g}
MOB.cardinal=titanDef({build:buildCardinal,name:'Кардинал Порожнечі',ai:'cardinal',bossHp:92000,dmg:2.6,spd:6.4,r:1.5,introT:4.4,col:CARD_COL,cam:{dur:4.6,R:15,H:4.5,lookH:4.5,orbitAt:1.9,spd:.3}});
BFX_EL.cardinal={c:CARD_COL,h:CARD_HOT,d:CARD_DARK,k:'cosmic'};

/* ---------- pose ---------- */
TINTRO.cardinal=(m,dt,ti,k)=>{const u=m.mesh.userData;m.y=0;if(!m.introFx){m.introFx=1;darkenWorld(true,.55);timers.push({t:4.6,fn:()=>darkenWorld(false)})}
  m.mesh.visible=ti>.6;if(ti>.6&&!m.app){m.app=1;bfxBurst(m.x,gY(m.x,m.z)+2,m.z,BFX_EL.cardinal,2.2);afxSoftRing(m.x,m.z,6,CARD_COL,.8,{a:.9})}
  if(ti>3.2&&!m.roared){m.roared=1;SFX.roar();shockwave(m.x,m.z,10,CARD_COL,.6);shake(.5)}};
TPOSE.cardinal=(m,dt)=>{const u=m.mesh.userData,t=performance.now()/1000,A_=AP(m),ph=m._ph||0;const T={hover:.06+Math.sin(t*1.3)*.04,sLx:-.35,sLz:-.18,eL:-.35,sRx:-.1,sRz:.22,eR:-.4,lean:.05};
  const n=A_.n,k=A_.k||0,w=A_.ph==='w',a=A_.ph==='a';
  if(n==='slash'){if(w){T.sLx=-1.8*sstep(k);T.sLz=.6*sstep(k);T.eL=-.9;T.twist=.55*sstep(k);T.crouch=.15}else if(a){T.sLx=.35;T.sLz=-1.0;T.eL=-.1;T.twist=-.7;T.lean=.25;T.crouch=.2}else{T.twist=-.3*(1-k)}}
  else if(n==='chain'){if(w){T.sRx=-2.4*sstep(k);T.eR=-1.2;T.twist=-.35}else if(a){T.sRx=-1.35;T.eR=-.05;T.twist=.3;T.lean=.15}}
  else if(n==='bell'){T.sLx=-2.7;T.eL=-.25;T.hx=-.35;T.sRz=.6}
  else if(n==='seal'){T.sLz=-.9;T.sRz=.9;T.eL=-.2;T.eR=-.2;T.crouch=.25;T.hx=.25}
  else if(n==='step'){T.crouch=.5;T.lean=.4}
  else if(n==='ult'||n==='roar'){T.hover=.55;T.sLz=-1.35;T.sRz=1.35;T.eL=-.2;T.eR=-.2;T.hx=-.3}
  poseGiant(m,dt,T,{hover:3});
  /* the bell shards orbit; phase III turns them into black moons */
  u.orbit.rotation.y=t*.7;u.shards.forEach((s,i)=>{const d=s.userData;const R=ph>=2?.95:.62;const an=d.a+t*.7;s.position.set(Math.sin(an)*R*.4,Math.sin(t*1.6+i*2)*.08+(ph>=2?.25:0),Math.cos(an)*R*.25);s.rotation.y=-an;
    d.moon.visible=ph>=2;d.sm.visible=ph<2&&d.alive;d.rl.visible=ph<2&&d.alive;s.visible=d.alive;const glowing=m._bellLit===i;d.rl.material.color.setHex(glowing?0xffffff:0xb090ff);if(glowing)s.scale.setScalar(1.25+.1*Math.sin(t*20));else s.scale.setScalar(1)});
  /* phase II: the mask comes off and the plates part on the void inside */
  const open=ph>=1?1:0;u._open=(u._open||0)+(open-(u._open||0))*Math.min(1,dt*2.5);u.plateL.position.x=-u._open*.07;u.plateR.position.x=u._open*.07;u.plateL.rotation.y=-u._open*.35;u.plateR.rotation.y=u._open*.35;
  u.mask.visible=ph<1;u.slit.visible=ph<1;u.voidFace.visible=ph>=1;u.seam.scale.set(1+u._open*5,1,1);
  u.circle.rotation.z=-t*.3;u.circle.material.opacity=.55+.2*Math.sin(t*2);u.keyGlow.material.color.setHex(n==='slash'&&w?0xffffff:0xd8ccff)};
function cardDeath(c,dt){const g=c.mesh,u=g.userData;if(!c.init){c.init=1;c.y0=g.position.y;bfxBurst(g.position.x,g.position.y+4,g.position.z,{c:0xffd890,h:0xffffff},2.6);
    u.shards.forEach(s=>{s.userData.fall=1});addText(g.position.x,6,g.position.z,'Тиша печатки…','#ffe0a0',2.4)}
  const k=Math.min(1,c.t/1.4),Q=u.Q;if(Q){Q.crouch=k;Q.lean=.5*k;Q.sLx=.3;Q.sRx=.3;Q.hover=0}
  u.hips.position.y=1-.45*sstep(k);u.spine.rotation.x=.45*sstep(k);u.shards.forEach((s,i)=>{if(s.position.y>-1.6)s.position.y-=dt*(2+i)})
  if(c.t>.8&&c.t<3&&Math.random()<.5){const p=g.position;emit(p.x+rnd(-1,1),p.y+rnd(2,4),p.z+rnd(-1,1),{col:0xffd890,col2:0xffffff,spd:1,up:2,life:.9,size:.4})}
  if(c.t>3.4)g.position.y=c.y0-(c.t-3.4)*.9;if(c.t>6.5){scene.remove(g);return true}return false}

/* ---------- the arena: three columns that weaken the bell waves ---------- */
function cardArena(){const pos=[[-7,-4],[7,-4],[0,6]];pos.forEach(([x,z])=>{const ob={x,z,r:1.05};A.obst.push(ob);BK.cover.push(ob);
  const buf=new ArtBuf(),G=new THREE.CylinderGeometry(.85,1.05,6.5,10);buf.addGeo(G,new THREE.Matrix4().setPosition(0,3.25,0),(c,lv,nv)=>{c.set(0x221c30).lerp(_ac(0x4a4060),Math.max(0,nv.y)*.6).multiplyScalar(.75+.4*artN3(lv.x*3,lv.y*2,lv.z*3))});G.dispose();
  const cap=new THREE.BoxGeometry(2.3,.45,2.3);buf.addGeo(cap,new THREE.Matrix4().setPosition(0,6.6,0),c=>c.set(0x2e2640));cap.dispose();
  const m=new THREE.Mesh(buf.build(),vcMat('cardCol',{rim:.5}));m.position.set(x,gY(x,z),z);m.castShadow=true;m.receiveShadow=true;world.add(m);
  const rn=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),new THREE.MeshBasicMaterial({map:afxTex('rune'),color:0x9a7aff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));rn.position.set(x,gY(x,z)+3,z+(z<0?1.06:-1.06));if(z>0)rn.rotation.y=Math.PI;world.add(rn)})}

/* ---------- attacks ---------- */
const cardBells=m=>m.mesh.userData.shards.filter(s=>s.userData.alive);
function cardKeySlash(m,o={}){const tw=Math.max(.5,o.warn||.58);bossAct(m,'slash',tw,.2,o.rec??.35,{block:1,face:Math.atan2(P.x-m.x,P.z-m.z)});
  const ang=bkLineAt(m,17,2.2,tw,'M',{col:0x1a0a30,col2:0xffffff,kb:2});cardSlashFx(m.x,m.z,ang,tw);SFX.swing()}
const cardSlashFx=bkNet('cardSlash',function(x,z,ang,tw){/* black line with a white edge, then a black-and-white cut */const ux=Math.sin(ang),uz=Math.cos(ang);
  for(let s=-1;s<=1;s+=2){const L=new THREE.Mesh(new THREE.PlaneGeometry(.12,17),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.0,depthWrite:false}));L.rotation.x=-Math.PI/2;L.rotation.z=-ang;
    const ox=x+ux*8.5+uz*s*1.1,oz=z+uz*8.5-ux*s*1.1;L.position.set(ox,gY(ox,oz)+.16,oz);addFx(L,tw+.2,(e,k)=>{L.material.opacity=Math.min(1,k*3)*(k>.9?(1-k)*10:1)})}
  timers.push({t:tw,fn:()=>{const mx=x+ux*8,mz=z+uz*8;afxSlash(mx,gY(mx,mz)+.5,mz,ang-Math.PI/2,8.5,.32,0x120820,.3,{a:1});afxSlash(mx,gY(mx,mz)+.55,mz,ang-Math.PI/2,8.3,.3,0xffffff,.22,{a:.9});
    for(let d=0;d<16;d+=2){const px=x+ux*d,pz=z+uz*d;afxPuff('wisp',px,gY(px,pz)+.3,pz,.3,d%4?CARD_COL:0xffffff,.5,{vy:1.5})}bfxPunch(.3)}})});
function cardChain(m,two){bossAct(m,'chain',.5,.25,.35,{block:1,face:Math.atan2(P.x-m.x,P.z-m.z)});const tx=P.x,tz=P.z;SFX.swing();
  const real=two?(Math.random()<.5?0:1):0;const targets=two?[[tx,tz],[bkClampX(tx+rnd(-5,5)),bkClampZ(tz+rnd(-5,5))]]:[[tx,tz]];
  targets.forEach(([x,z],i)=>{const dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,isReal=!two||i===real;cardChainFx(m.x,m.z,x,z,.7,isReal?1:0);
    if(isReal){bkLine(m.x,m.z,ux,uz,Math.min(16,d+2.5),1.4,.7,'L',{kb:-3,kbFrom:{x:m.x,z:m.z},root:.35,col:0x3a2a5a});
      /* the chain stays: break it (2–3 hits) or the key follows */
      timers.push({t:.75,fn:()=>{if(m.dead)return;const hx=(m.x+P.x)/2,hz=(m.z+P.z)/2,nd=bkNode('seal',hx,hz,{hits:2.5,life:1.6,name:'Ланцюг сповіді',onBreak:()=>{m._chainBroken=1}});m._chainBroken=0;
        timers.push({t:1.65,fn:()=>{if(m.dead)return;if(!m._chainBroken&&(m._ph||0)>=1)cardKeySlash(m,{warn:.7,rec:.7})}})}})}})}
const cardChainFx=bkNet('cardChain',function(x0,z0,x1,z1,T,real){const n=16,grp=new THREE.Group(),M=brMat('cardChainFx'+real,()=>new THREE.MeshStandardMaterial({color:real?0x4a4458:0x8a7aff,metalness:.8,roughness:.3,transparent:!real,opacity:real?1:.45,emissive:real?0x000000:0x4a2aaa}));
  for(let i=0;i<n;i++){const l=new THREE.Mesh(new THREE.TorusGeometry(.13,.04,6,10),M);l.castShadow=!!real;grp.add(l)}scene.add(grp);const dx=x1-x0,dz=z1-z0,a=Math.atan2(dx,dz);
  addFx(grp,T+.9,(e,k)=>{const t=e.t,out=t<T?t/T:t<T+.5?1:1-(t-T-.5)/.4;grp.children.forEach((l,i)=>{const q=(i/(n-1))*out,px=x0+dx*q,pz=z0+dz*q;l.position.set(px,gY(px,pz)+1.4-Math.sin(q*Math.PI)*.25+(1-out)*.5,pz);l.rotation.set(0,a+(i%2?Math.PI/2:0),Math.PI/2)})})});
function cardBell(m){const L=cardBells(m);if(!L.length)return false;const s=pick(L),i=m.mesh.userData.shards.indexOf(s);m._bellLit=i;bossAct(m,'bell',.8,.3,.35,{block:1});SFX.skill();
  const p=s.getWorldPosition(new THREE.Vector3());timers.push({t:.9,fn:()=>{m._bellLit=-1}});bkRing(p.x,p.z,{r0:1.5,r1:22,spd:9,band:1.3,warn:.85,col:CARD_COL,tier:'M',h:1.2});
  if((m._ph||0)>=1)timers.push({t:.7,fn:()=>{if(!m.dead)bkRing(p.x,p.z,{r0:1.5,r1:22,spd:9,band:1.3,warn:.5,col:0xffffff,tier:'L',h:.7})}});return true}
function cardTriSeal(m){bossAct(m,'seal',.45,1.2,.4,{block:1});const cx=P.x,cz=P.z,R=3.4,a0=Math.random()*TAU,pts=[0,1,2].map(i=>[bkClampX(cx+Math.sin(a0+i*TAU/3)*R),bkClampZ(cz+Math.cos(a0+i*TAU/3)*R)]);
  const exit=Math.random()*3|0;cardRunes(pts,exit,2.2);let k=0;
  for(let e=0;e<3;e++){if(e===exit)continue;const [ax,az]=pts[e],[bx,bz]=pts[(e+1)%3],dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz)||1;bkLine(ax,az,dx/d,dz/d,d,1.3,1+k*.45,'M',{col:0x5a3a9a});k++}
  /* if you are still inside when the seal closes: held in place and struck by the key */
  timers.push({t:2,fn:()=>{if(m.dead||!P)return;const [a,b,c]=pts,s1=(b[0]-a[0])*(P.z-a[1])-(b[1]-a[1])*(P.x-a[0]),s2=(c[0]-b[0])*(P.z-b[1])-(c[1]-b[1])*(P.x-b[0]),s3=(a[0]-c[0])*(P.z-c[1])-(a[1]-c[1])*(P.x-c[0]);
    if((s1>0&&s2>0&&s3>0)||(s1<0&&s2<0&&s3<0))bkCircle(P.x,P.z,1.6,.65,'S',{root:.8,col:0x5a3a9a})}})}
const cardRunes=bkNet('cardRunes',function(pts,exit,T){pts.forEach(([x,z],i)=>{svxRune(x,z,1.1,i===exit||(i+2)%3===exit?0xfff0c0:CARD_COL,T,3)});
  const [ax,az]=pts[exit],[bx,bz]=pts[(exit+1)%3],mx=(ax+bx)/2,mz=(az+bz)/2;for(let k=0;k<3;k++)timers.push({t:k*.5,fn:()=>afxSoftRing(mx,mz,1.6,0xfff0c0,.5,{a:.9})})});
function cardStep(m){bossAct(m,'step',.25,.15,.3,{block:1});m.untarget=true;const side=Math.random()<.5?-1:1,dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
  const nx=bkClampX(P.x-uz*side*3.2-ux*1.2),nz=bkClampZ(P.z+ux*side*3.2-uz*1.2),fx=P.x,fz=P.z;cardStepFx(m.x,m.z,nx,nz);m.mesh.visible=false;
  timers.push({t:.4,fn:()=>{if(m.dead)return;m.x=nx;m.z=nz;m.mesh.visible=true;m.untarget=false;const ang=Math.atan2(fx-nx,fz-nz);m.mesh.rotation.y=ang;bossAct(m,'slash',.45,.2,.35,{block:1,face:ang});bkCone(nx,nz,ang,2.3,5,.5,'M',{col:0x3a2a5a,kb:2,kbFrom:{x:nx,z:nz}})}})}
const cardStepFx=bkNet('cardStep',function(x0,z0,x1,z1){bfxBurst(x0,gY(x0,z0)+2,z0,BFX_EL.cardinal,1.4);for(let i=0;i<10;i++)afxPuff('wisp',x0+rnd(-1,1),gY(x0,z0)+rnd(.5,3),z0+rnd(-1,1),.4,CARD_COL,.6,{vy:1});
  svxRune(x1,z1,1.6,0xfff0c0,.6,4);for(let k=0;k<2;k++)timers.push({t:k*.25,fn:()=>afxSoftRing(x1,z1,1.8,0xffffff,.35,{a:.9})});timers.push({t:.5,fn:()=>bfxBurst(x1,gY(x1,z1)+2,z1,BFX_EL.cardinal,1.6)})});
/* ULT I: three bell strikes — a low ground wave, a middle arc, a vertical wave; then the chest is open */
function cardThreeBells(m){if(m.bellsGone)return false;bossAct(m,'ult',.8,4.6,1.8,{block:1});banner('Три удари дзвону','Низька хвиля — проскоч, дуга — стань у тиху чверть, стіна — між смугами');camShot('pull',{dur:5,inT:.6,out:1,up:6,back:5,wmax:.7});
  m._bellLit=0;bkRing(m.x,m.z,{r0:1.5,r1:24,spd:9,band:1.4,warn:1.3,col:CARD_COL,tier:'S',h:.8});
  timers.push({t:1.9,fn:()=>{if(m.dead)return;m._bellLit=1;const safe=Math.random()*4|0;bkSectors(m.x,m.z,13,4,[0,1,2,3].filter(i=>i!==safe),1.1,0,'S',{col:0x6a4aaa,rot:Math.random()*TAU})}});
  timers.push({t:3.4,fn:()=>{if(m.dead)return;m._bellLit=2;const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;for(let i=-1;i<=1;i++){const ox=m.x-uz*i*4.6-ux*3,oz=m.z+ux*i*4.6-uz*3;bkLine(ox,oz,ux,uz,24,2.2,1.1,'S',{col:0x6a4aaa})}}});
  timers.push({t:5.4,fn:()=>{m._bellLit=-1;if(!m.dead)bkOpen(m,2,'Груди відкриті!')}});return true}
/* ULT III: the room without sides — four sectors go dark in the order shown on the mask */
function cardRoom(m){bossAct(m,'ult',.6,5,1.8,{block:1});banner('Кімната без сторін','Сектори гаснуть у порядку чисел — стій у четвертому');camShot('pull',{dur:5.5,inT:.6,out:1,up:8,back:6,wmax:.75});
  const ord=[0,1,2,3].sort(()=>Math.random()-.5),rot=Math.random()*TAU;cardRoomFx(rot,ord);for(let i=0;i<3;i++)bkCone(0,0,ord[i]*TAU/4+TAU/8+rot,TAU/4*.98,30,1.6+i*1.2,'S',{col:0x4a2a8a});
  /* after the third sector a bell shard comes down and can be broken */
  timers.push({t:5.2,fn:()=>{if(m.dead)return;const L=cardBells(m);if(!L.length)return;const s=L[0];const x=bkClampX(rnd(-8,8)),z=bkClampZ(rnd(-6,6));
    bkNode('bell',x,z,{hits:6,life:7,name:'Уламок дзвону',onBreak:()=>{s.userData.alive=false;m.bellsBroken=(m.bellsBroken||0)+1;banner('Уламок дзвону розбито!',m.bellsBroken>=3?'Хвильова ульта зникла назавжди':'Ще '+(3-m.bellsBroken));if(m.bellsBroken>=3)m.bellsGone=1}})}});
  timers.push({t:6.4,fn:()=>{if(!m.dead)bkOpen(m,1.8)}});return true}
const cardRoomFx=bkNet('cardRoom',function(rot,ord){for(let i=0;i<3;i++){const a=ord[i]*TAU/4+TAU/8+rot,x=Math.sin(a)*7,z=Math.cos(a)*7;const tex=afxCanvas(64,g=>{g.fillStyle='#fff';g.font='bold 52px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(i+1),32,34)});
    const p=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),new THREE.MeshBasicMaterial({map:tex,color:0xfff0c0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));p.rotation.x=-Math.PI/2;p.position.set(x,gY(x,z)+.2,z);addFx(p,1.6+i*1.2,(e,k)=>{p.material.opacity=.9*(k<.9?1:(1-k)*10)})}});
/* the last seal at 15%: break it while dodging two chain arcs */
function cardLastSeal(m){bossAct(m,'seal',.6,5.4,.6,{block:1});banner('Остання печатка','Зламай печатку в центрі, ухиляючись від ланцюгів');const n=bkNode('seal',0,0,{hits:9,life:6,name:'Остання печатка',
    onBreak:()=>{m._sealWon=1;banner('Печатку зламано!','Кардинал відкритий');bkOpen(m,4,'Вразливий!')},onExpire:()=>{if(m.dead)return;banner('Печатка вибухнула','');bkCircle(0,0,9,.2,'U',{kb:4,kbFrom:{x:0,z:0},col:0x6a4aaa});m.busy=3}});
  for(let i=0;i<2;i++)timers.push({t:1.4+i*2,fn:()=>{if(m.dead||m._sealWon)return;const a=Math.atan2(P.x-m.x,P.z-m.z);bossAct(m,'chain',.6,.3,.5,{block:1,face:a});bkCone(m.x,m.z,a,1.9,13,.75,'M',{col:0x3a2a5a})}})}
/* ---------- 2.5: faster, and five more ways to hurt ---------- */
/* KEY CROSS: three key cuts in a fan, one after another */
function cardKeyCross(m){const a0=Math.atan2(P.x-m.x,P.z-m.z),tw=.55,n=(m._ph||0)>=1?4:3,sp=(m._ph||0)>=2?.7:.85;bossAct(m,'slash',tw,.2+n*.22,.35,{block:1,face:a0});SFX.swing();
  for(let i=0;i<n;i++){const ang=a0+(i%2?1:-1)*Math.ceil(i/2)*sp,w=tw+i*.22,ux=Math.sin(ang),uz=Math.cos(ang);bkLine(m.x,m.z,ux,uz,17,2.1,w,(m._ph||0)>=1?'S':'M',{col:0x1a0a30,col2:0xffffff,kb:2});cardSlashFx(m.x,m.z,ang,w)}}
/* BLACK MOONS: the bell shards spit spirals of void bolts */
function cardMoons(m){const waves=(m._ph||0)>=2?4:3,n=(m._ph||0)>=1?12:10;bossAct(m,'bell',.45,waves*.38,.3,{block:1});SFX.skill();const a0=Math.random()*TAU;
  for(let w=0;w<waves;w++)timers.push({t:.45+w*.38,fn:()=>{if(m.dead)return;m._bellLit=w%3;bkNova(m.x,m.z,n,7.5+w*.4,(m._ph||0)>=2?'M':'L',{a0:a0+w*.26,col:w%2?0xffffff:CARD_COL,size:.34,r:.5,life:3});bfxBurst(m.x,gY(m.x,m.z)+3,m.z,BFX_EL.cardinal,.8)}});
  timers.push({t:.5+waves*.38,fn:()=>{m._bellLit=-1}})}
/* VOID PITS: holes open under the hero one after another and stay open for a while */
function cardPits(m){const n=(m._ph||0)>=2?6:5;bossAct(m,'seal',.35,.3+n*.32,.3,{block:1});SFX.dig();
  for(let i=0;i<n;i++)timers.push({t:i*.32,fn:()=>{if(m.dead||!P)return;const t=i<2?{x:P.x,z:P.z}:lead(m.x,m.z,12,1),x=bkClampX(t.x),z=bkClampZ(t.z);
    bkCircle(x,z,2.1,.75,'L',{col:0x2a1050,col2:CARD_COL,debris:0x1a0a30});timers.push({t:.8,fn:()=>{if(m.dead)return;enemyZone(x,z,1.7,3.2,cDmg()*.45,{col:0x24083c});svxRune(x,z,1.2,CARD_COL,3,3)}})}})}
/* JUDGEMENT: he vanishes, drops on the hero from above, the landing sends out a ring */
function cardJudge(m){bossAct(m,'step',.3,.2,.3,{block:1});m.untarget=true;const fx=bkClampX(P.x),fz=bkClampZ(P.z);cardStepFx(m.x,m.z,fx,fz);m.mesh.visible=false;
  bkCircle(fx,fz,3.2,1.05,'S',{col:0x3a1a6a,col2:0xffffff,kb:4,kbFrom:{x:fx,z:fz}});
  timers.push({t:1.05,fn:()=>{if(m.dead)return;m.x=fx;m.z=fz;m.mesh.visible=true;m.untarget=false;shake(.45);bfxBurst(fx,gY(fx,fz)+1,fz,BFX_EL.cardinal,2);bossAct(m,'roar',.05,.25,.45,{block:1});
    bkRing(fx,fz,{r0:3,r1:16,spd:9,band:1.2,warn:.3,col:CARD_COL,tier:'L',h:1})}})}
/* CHAIN SPOKES: chains burst out in six directions, then six more between them */
function cardSpokes(m){bossAct(m,'chain',.5,1,.35,{block:1});SFX.swing();const a0=Math.atan2(P.x-m.x,P.z-m.z)+TAU/12;
  for(let v=0;v<2;v++)for(let k=0;k<6;k++){const a=a0+k*TAU/6+v*TAU/12,ux=Math.sin(a),uz=Math.cos(a),w=.6+v*.55;
    bkLine(m.x,m.z,ux,uz,15,1.25,w,'L',{root:.3,col:0x3a2a5a});cardChainFx(m.x,m.z,bkClampX(m.x+ux*15),bkClampZ(m.z+uz*15),w,1)}}
const CARD={gap:.42,ultAt:[.85,.45],skills:[
  {id:'slash',cd:[2.4,1.8],go(m,c){cardKeySlash(m)}},
  {id:'cross',cd:[6,4.5],go(m,c){cardKeyCross(m)}},
  {id:'chain',cd:[4.5,3.4],go(m,c){cardChain(m,(m._ph||0)>=1)}},
  {id:'moons',cd:[7.5,5.5],go(m,c){cardMoons(m)}},
  {id:'bell',cd:[6.5,5],go(m,c){return cardBell(m)}},
  {id:'step',cd:[6,4.2],go(m,c){cardStep(m)}},
  {id:'pits',cd:[8,6],go(m,c){if((m._ph||0)<1)return false;cardPits(m)}},
  {id:'judge',cd:[10,7.5],go(m,c){if((m._ph||0)<1)return false;cardJudge(m)}},
  {id:'seal',cd:[9,7],go(m,c){if((m._ph||0)<1)return false;cardTriSeal(m)}},
  {id:'spokes',cd:[9,7],go(m,c){if((m._ph||0)<2)return false;cardSpokes(m)}},
  {id:'room',cd:[22,18],go(m,c){if((m._ph||0)<2)return false;return cardRoom(m)}}],
  ult(m){if(!cardThreeBells(m))m.busy=.5}};
AI.cardinal=function(m,dt,c){if(!m.arena){m.arena=1;cardArena();m._bellLit=-1}
  if(bkPhase(m,[{at:.6,title:'Відмова від імені',sub:'Маска знята — один із двох ланцюгів ілюзорний',pose:'roar',fn:m=>{m.p2=1}},{at:.25,title:'Три чорні місяці',sub:'Кімната без сторін',pose:'ult',fn:m=>{m.cds.room=1.5}},{at:.15,title:'Остання печатка',fn:cardLastSeal}]))return;
  /* he duels: closes in fast, circles the hero at sword's length, switches direction now and then */
  if(!m.act&&!m.busy){m.orbT=(m.orbT||0)-dt;if(m.orbT<=0){m.orbT=rnd(1.2,2.6);m.orbS=Math.random()<.5?-1:1}const want=c.d>6.5?1:c.d<2.6?-.8:0,sp=c.sp*(c.d>10?1.6:1.15);
    const vx=c.ux*want+(-c.uz)*m.orbS*(want>0?.35:.9),vz=c.uz*want+c.ux*m.orbS*(want>0?.35:.9),l=Math.hypot(vx,vz)||1;moveMob(m,vx/l,vz/l,sp,dt);m.x=bkClampX(m.x);m.z=bkClampZ(m.z)}
  faceAngle(m,Math.atan2(c.ux,c.uz),dt,6);brain(m,dt,c,CARD)};

/* ---------- the abyss now holds the Cardinal ---------- */
BIOMES.abyss.boss='cardinal';
/* the old portal flow stays as it is (and stays in sync for two players); whatever it summons is now the Cardinal */
{const _sp=spawnMob;spawnMob=function(type,x,z,o){if(type==='voidlord')type='cardinal';return _sp(type,x,z,o)}}
{const _bn=banner;banner=function(a,b){if(typeof b==='string'&&b.indexOf('Повелитель Безодні')>=0)b='Кроки стихають… пил завис у повітрі. Таємний бос: Кардинал Порожнечі';return _bn(a,b)}}
{const _bd=bossDead;bossDead=function(m){if(m&&m.type==='cardinal'){S.boss=null;$('bossWrap').style.display='none';mobs.slice().forEach(o=>{if(!o.def.prop&&o!==m)killMob(o,true)});S.voidWin=1;
    banner('Кардинал Порожнечі схилив коліно','Уламки дзвону падають. Тиша печатки');later(()=>gameOver(true),5200);return}return _bd(m)}}
{const _go=gameOver;gameOver=function(win){const r=_go(win);try{if(win&&S.voidWin&&P)$('overP').textContent=`Ти переміг таємного боса — Кардинала Порожнечі — героєм «${P.c.name}». Рівень ${P.lvl}, складність: ${diffInfo().n}.`}catch(e){}return r}}
/* the test menu and the title button name the new secret boss */
{try{const t=TEST_BOSSES.find(b=>b[0]==='voidlord');if(t)t[1]='Кардинал Порожнечі (таємний)';document.querySelectorAll('[data-boss="voidlord"]').forEach(e=>{if(e.textContent.indexOf('Повелитель')>=0)e.innerHTML=e.innerHTML.replace('Повелитель Безодні','Кардинал Порожнечі')})}catch(e){}
  const b=document.getElementById('tSecret');if(b)b.addEventListener('click',()=>{const mm=document.getElementById('menuMode');if(mm)mm.textContent=mm.textContent.replace('Повелитель Безодні','Кардинал Порожнечі')})}
