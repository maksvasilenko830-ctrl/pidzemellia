/* =====================================================================
   RIG 2 — a heroic body with a real skeleton and a new animation brain
   ---------------------------------------------------------------------
   Skeleton: root (gameplay facing) → body (visible facing, lean, bob)
     → hips (turn toward the walking direction) → legs → knees → feet
     → spine → chest → neck → head, shoulders → elbows → hands.
   Armour, cloth and weapons hang on the bone they belong to, so a twist
   of the chest carries the arms, the head and the cape with it.
   anim2(): stride-matched walking (the feet do not slide), lower body
   follows the movement while the upper body faces the aim, smooth turns,
   breathing, weight shift, per-class manner, keyframed attacks with
   anticipation → strike → follow-through → recovery, hit reactions,
   cape and tabard with inertia. Old models keep the old animate().
   ===================================================================== */
const R2={m:new THREE.Matrix4(),m2:new THREE.Matrix4(),q:new THREE.Quaternion(),v:new THREE.Vector3(),sc:new THREE.Vector3()};
function r2Lathe(key,pts,seg,fn,phi0,phiL){return geo('r2L'+key,()=>{let s=0;for(let i=0;i<pts.length-1;i++)s+=(pts[i+1][1]-pts[i][1])*(pts[i][0]+pts[i+1][0]);
  const q=s<0?pts.slice().reverse():pts;const g=new THREE.LatheGeometry(q.map(p=>new THREE.Vector2(Math.max(.0001,p[0]),p[1])),seg||16,phi0||0,phiL||TAU);
  if(fn){const P=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);fn(v);P.setXYZ(i,v.x,v.y,v.z)}}g.computeVertexNormals();return g})}
/* tapered limb hanging down from its joint: radius r1 at the joint, r2 at length L */
function r2Limb(r1,r2,L,seg=14){const k=[r1,r2,L,seg].map(x=>+x.toFixed(3)).join(',');
  return r2Lathe('limb'+k,[[.0001,r1*.9],[r1*.62,r1*.72],[r1*.92,r1*.3],[r1,0],[lerp(r1,r2,.5)*1.02,-L*.5],[r2,-L],[r2*.92,-L-r2*.3],[r2*.62,-L-r2*.72],[.0001,-L-r2*.9]],seg)}
const R2BM={};function r2Basic(c){if(!R2BM[c]){R2BM[c]=new THREE.MeshBasicMaterial({color:c});CACHED.add(R2BM[c])}return R2BM[c]}
function r2M(g,c,o={}){const m=new THREE.Mesh(g,o.basic?r2Basic(c):mat(c,o.e||0,o.r??(o.metal?.32:.75),o.metal?.78:(o.m||.04)));if(o.p)m.position.set(o.p[0],o.p[1],o.p[2]);if(o.rot)m.rotation.set(o.rot[0],o.rot[1],o.rot[2]);
  if(o.s!=null){if(typeof o.s==='number')m.scale.setScalar(o.s);else m.scale.set(o.s[0],o.s[1],o.s[2])}m.castShadow=o.shadow!==false;return m}
function r2Skeleton(d){
  const g=new THREE.Group();g.rotation.order='YXZ';
  const J=(par,x,y,z,ord='XYZ')=>{const j=new THREE.Group();j.position.set(x,y,z);j.rotation.order=ord;par.add(j);return j};
  const body=J(g,0,0,0,'YXZ'),hips=J(body,0,d.hip,0,'YXZ'),spine=J(hips,0,d.spine,0,'YXZ'),chest=J(spine,0,d.chest,0,'YXZ'),neck=J(chest,0,d.neck,0),head=J(neck,0,d.head,.015,'YXZ');
  const leg=s=>{const hp=J(hips,s*d.legX,-.04,0);const kn=J(hp,0,-d.thigh,0);const ft=J(kn,0,-d.shin,0);return {hp,kn,ft}};
  const arm=s=>{const sh=J(chest,s*d.shX,d.shY,-.01);const el=J(sh,0,-d.upper,0);const hd=J(el,0,-d.fore,0);return {sh,el,hd}};
  const lL=leg(-1),lR=leg(1),aL=arm(-1),aR=arm(1);
  const u={rig2:1,body,hips,spine,chest,neck,head,legL:lL.hp,legR:lR.hp,kneeL:lL.kn,kneeR:lR.kn,footL:lL.ft,footR:lR.ft,armL:aL.sh,armR:aR.sh,elbowL:aL.el,elbowR:aR.el,handL:aL.hd,handR:aR.hd,torso:spine,
    dims:Object.assign({legLen:d.thigh+d.shin},d)};
  g.userData=u;return {g,u}}

/* ---------- small sculpt pieces ---------- */
const R2G={
  dome:(r,seg=18,cut=.5)=>r2Lathe('dome'+[r,seg,cut],(()=>{const p=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI*cut;p.push([Math.sin(a)*r,Math.cos(a)*r])}return p})(),seg),
  ring:(r,t,seg=24)=>tor(r,t,TAU,6,seg),
  /* breastplate: broad pectoral shelf, narrow waist, flattened back, a centre ridge */
  breast:(w,h,key)=>r2Lathe('breast'+key,[[.0001,0],[.3*w,0],[.31*w,h*.12],[.33*w,h*.35],[.4*w,h*.62],[.44*w,h*.8],[.42*w,h*.9],[.3*w,h*.98],[.17*w,h*1.01],[.0001,h*1.02]],28,v=>{
      const r=Math.hypot(v.x,v.z)||1e-4,cz=v.z/r,k=v.y/h;v.z*=.74;
      if(cz>0){v.z+=Math.max(0,Math.sin(clamp((k-.45)/.45,0,1)*Math.PI))*.07*w*cz*cz;v.z+=Math.max(0,1-Math.abs(v.x)/(.06*w))*.025*w*cz*(k>.15&&k<.85?1:0)}
      else v.z*=.92}),
  /* curved armour plate (part of a cylinder) */
  plate:(r,h,a0,aL,key)=>r2Lathe('plate'+key,[[r,0],[r*1.02,-h*.5],[r*.96,-h]],12,null,a0,aL),
  blade:(L,w,t)=>geo('r2blade'+[L,w,t],()=>{const g=new THREE.BufferGeometry();
    /* diamond cross-section blade with a tapering point, along +Y */
    const segs=6,p=[],idx=[];for(let i=0;i<=segs;i++){const k=i/segs,y=k*L,ww=w*(k<.82?1-k*.18:(1-k)/.18*.82*.86),tt=t*(1-k*.6);
      p.push(-ww,y,0, 0,y,tt, ww,y,0, 0,y,-tt)}
    p.push(0,L*1.04,0);const tip=(segs+1)*4;
    for(let i=0;i<segs;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4,c=a+4,d=b+4;idx.push(a,b,d,a,d,c)}
    for(let j=0;j<4;j++)idx.push(segs*4+j,segs*4+(j+1)%4,tip);
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g}),
  /* cloth panel with vertical folds, hangs down from its top edge (pivot) */
  cloth:(w,h,fold,flare,curve,key)=>geo('r2cloth'+key,()=>{const g=new THREE.PlaneGeometry(w,h,14,12);g.translate(0,-h/2,0);const P=g.attributes.position;
    for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i);const k=-y/h;const ww=1+k*flare;x*=ww;const e=x/(w*ww/2);
      const z=curve*e*e+Math.sin(e*Math.PI*fold)*.035*(.3+k)+Math.sin(k*Math.PI)*.03;P.setXYZ(i,x,y,z)}g.computeVertexNormals();return g})};
function r2Cloth(geo0,col,o={}){const m=new THREE.Mesh(geo0,capeMat(col));m.castShadow=true;m.userData.r2cloth=1;m.userData.noMerge=1;m.userData.clothK=o.k||1;if(o.p)m.position.set(...o.p);if(o.rot)m.rotation.set(...o.rot);return m}

/* =====================================================================
   TANK — bearded paladin: steel and gold, sun crest, red cowl and cape,
   longsword and a round sun shield
   ===================================================================== */
function buildTank(){
  const K={st:0x8f99a7,ds:0x4f5664,gd:0xd9ab4a,red:0xa01f1f,dred:0x5c1010,lea:0x55321c,dlea:0x2c1a0e,skin:0xd99f7c,hair:0x3d2516,cl:0x2c2a33,ch:0x737a86};
  const {g,u}=r2Skeleton({hip:1.0,spine:.1,chest:.27,neck:.43,head:.15,legX:.15,thigh:.47,shin:.45,shX:.43,shY:.33,upper:.32,fore:.29});
  const S=(o)=>Object.assign({metal:1},o);
  /* ----- legs ----- */
  [[u.legL,u.kneeL,u.footL,-1],[u.legR,u.kneeR,u.footR,1]].forEach(([hp,kn,ft,s])=>{
    hp.add(r2M(r2Limb(.115,.095,.42),K.cl));
    hp.add(r2M(R2G.plate(.128,.33,-1.35,2.7,'cuis'),K.st,S({p:[0,-.03,0]})));
    hp.add(r2M(R2G.ring(.127,.016),K.gd,S({p:[0,-.04,0],rot:[Math.PI/2,0,0]})));
    kn.add(r2M(R2G.dome(.085,14),K.st,S({p:[0,.01,.055],rot:[Math.PI/2,0,0],s:[1,1,.8]})),r2M(sph(.022,8),K.gd,S({p:[0,.01,.14]})));
    kn.add(r2M(r2Lathe('greave',[[.098,0],[.104,-.1],[.088,-.3],[.08,-.42]],16,v=>{if(v.z>0)v.z*=1.12}),K.st,S()));
    kn.add(r2M(R2G.ring(.096,.014),K.ds,S({p:[0,-.4,0],rot:[Math.PI/2,0,0]})));
    ft.add(r2M(box(.16,.085,.27),K.ds,S({p:[0,-.04,.06]})),r2M(R2G.dome(.085,12,.5),K.st,S({p:[0,-.05,.17],rot:[Math.PI/2,0,0],s:[1,1,.75]})),r2M(box(.17,.03,.3),K.dlea,{p:[0,-.085,.06]}))});
  /* ----- hips: belt, tassets, red tabard between the legs ----- */
  const hp=u.hips;
  hp.add(r2M(r2Lathe('pelvis',[[.0001,-.16],[.2,-.14],[.27,-.04],[.29,.06],[.27,.14],[.0001,.15]],20,v=>{v.z*=.82}),K.cl));
  hp.add(r2M(r2Lathe('belt',[[.3,-.035],[.31,0],[.3,.045]],22,v=>{v.z*=.84}),K.lea,{p:[0,.07,0]}),r2M(box(.11,.085,.03),K.gd,S({p:[0,.07,.26]})),r2M(box(.06,.05,.035),K.ds,S({p:[0,.07,.275]})));
  [-1,1].forEach(s=>{const ts=new THREE.Group();ts.position.set(s*.17,.04,.18);ts.rotation.set(-.12,s*.25,s*.08);
    ts.add(r2M(box(.2,.25,.035),K.st,S({p:[0,-.12,0]})),r2M(box(.2,.03,.04),K.gd,S({p:[0,-.24,0]})),r2M(box(.2,.03,.04),K.gd,S({p:[0,0,0]})));hp.add(ts);
    const sd=new THREE.Group();sd.position.set(s*.27,.04,-.02);sd.rotation.set(0,0,s*.22);sd.add(r2M(box(.04,.24,.26),K.ds,S({p:[0,-.11,0]})));hp.add(sd)});
  const tab=new THREE.Group();tab.position.set(0,.03,.27);tab.add(r2Cloth(R2G.cloth(.2,.52,1,.25,.02,'tab'),K.red,{k:.6}));
  tab.add(r2M(box(.2,.018,.012),K.gd,S({p:[0,-.5,.03]})));hp.add(tab);u.tabard=tab;
  const tabB=new THREE.Group();tabB.position.set(0,.03,-.25);tabB.rotation.y=Math.PI;tabB.add(r2Cloth(R2G.cloth(.24,.46,1,.2,.02,'tabB'),K.dred,{k:.6}));hp.add(tabB);u.tabardB=tabB;
  /* ----- waist and chest ----- */
  const sp=u.spine;sp.add(r2M(r2Lathe('waist',[[.255,-.06],[.262,.08],[.29,.2],[.3,.25]],22,v=>{v.z*=.8}),K.ch));
  for(let i=0;i<3;i++)sp.add(r2M(r2Lathe('band'+i,[[.27+i*.012,0],[.282+i*.012,.035],[.272+i*.012,.07]],22,v=>{v.z*=.8;if(v.z<0)v.z*=.95}),i%2?K.st:K.ds,S({p:[0,-.02+i*.075,0]})));
  const ch=u.chest;
  ch.add(r2M(R2G.breast(1.02,.46,'tank'),K.st,S({p:[0,-.04,0]})));
  ch.add(r2M(r2Lathe('bpTrim',[[.32,0],[.335,.02],[.325,.04]],26,v=>{v.z*=.76}),K.gd,S({p:[0,-.04,.0]})));
  const sun=sunEmblem(.13,K.gd);sun.position.set(0,.22,.33);sun.rotation.x=-.12;ch.add(sun);
  ch.add(r2M(R2G.ring(.2,.035),K.st,S({p:[0,.42,-.01],rot:[Math.PI/2,0,0],s:[1,.86,1]})),r2M(R2G.ring(.2,.012),K.gd,S({p:[0,.44,-.01],rot:[Math.PI/2,0,0],s:[1.08,.92,1]})));
  for(let i=0;i<5;i++)ch.add(r2M(sph(.017,6),K.gd,S({p:[-.18+i*.09,.06,.3-.02*Math.abs(i-2)]})));
  /* red cowl and the hanging end of the scarf */
  ch.add(r2M(r2Lathe('cowl',[[.15,0],[.235,.05],[.25,.12],[.19,.2],[.13,.22]],22,v=>{v.z*=.9}),K.red,{p:[0,.38,0]}));
  const scarf=new THREE.Group();scarf.position.set(.14,.44,.17);scarf.rotation.set(-.15,0,-.18);scarf.add(r2Cloth(R2G.cloth(.13,.42,.6,.35,.01,'scarf'),K.red,{k:1.4}));ch.add(scarf);u.scarf=scarf;
  /* cape: wide at the shoulders, long, heavy folds */
  const cape=new THREE.Group();cape.position.set(0,.37,-.22);cape.rotation.x=.06;
  cape.add(r2Cloth(R2G.cloth(.86,1.46,2.5,.42,.3,'tankCape2'),K.red,{k:1}));
  const lin=r2Cloth(R2G.cloth(.84,1.42,2.5,.41,.28,'tankCapeIn2'),K.dred,{k:1});lin.position.z=.012;lin.scale.x=.985;cape.add(lin);
  cape.add(r2M(cyl(.03,.03,.8,8),K.gd,S({rot:[0,0,Math.PI/2],p:[0,.01,.02]})),r2M(sph(.05,10),K.gd,S({p:[-.4,.01,.04]})),r2M(sph(.05,10),K.gd,S({p:[.4,.01,.04]})));
  ch.add(cape);u.cape=cape;
  /* ----- arms ----- */
  [[u.armL,u.elbowL,u.handL,-1],[u.armR,u.elbowR,u.handR,1]].forEach(([sh,el,hd,s])=>{
    sh.add(r2M(r2Limb(.088,.078,.3),K.ch));
    sh.add(r2M(R2G.plate(.1,.2,s<0?Math.PI*.15:-Math.PI*.15+Math.PI,Math.PI*1.2,'rere'),K.st,S({p:[0,-.08,0],rot:[0,s<0?0:Math.PI,0]})));
    for(let k=0;k<3;k++){const d=r2M(R2G.dome(.165-k*.02,18),k?K.ds:K.st,S({p:[s*.035,.05-k*.065,0],rot:[0,0,-s*.42],s:[1.15,.8,1.08]}));sh.add(d)}
    sh.add(r2M(tor(.165,.018,Math.PI,5,18),K.gd,S({p:[s*.035,.06,0],rot:[Math.PI/2,0,-s*.42]})),r2M(sph(.028,8),K.gd,S({p:[s*.11,.14,0]})));
    el.add(r2M(R2G.dome(.075,12),K.st,S({p:[0,0,-.03],rot:[-Math.PI/2,0,0],s:[1,1,1.25]})));
    el.add(r2M(r2Lathe('vamb',[[.084,0],[.09,-.08],[.082,-.2],[.072,-.26]],16),K.st,S()),r2M(R2G.ring(.088,.014),K.gd,S({p:[0,-.05,0],rot:[Math.PI/2,0,0]})),r2M(R2G.ring(.076,.013),K.gd,S({p:[0,-.24,0],rot:[Math.PI/2,0,0]})));
    /* gauntlet: armoured back of the hand, curled fingers, thumb */
    hd.add(r2M(box(.11,.11,.075),K.ds,S({p:[0,-.05,.005]})),r2M(R2G.dome(.065,10),K.st,S({p:[0,-.03,.03],rot:[Math.PI/2,0,0],s:[1,1.2,.6]})));
    for(let f=0;f<4;f++){const fi=r2M(capsule(.018,.05,6),K.ds,S({p:[-.036+f*.024,-.12,.03]}));fi.rotation.x=.9;hd.add(fi)}
    const th=r2M(capsule(.02,.045,6),K.ds,S({p:[s*-.06,-.07,.04]}));th.rotation.set(.6,0,s*.7);hd.add(th)});
  /* ----- head: strong jaw, kind tired eyes, thick brows, wavy hair, full beard ----- */
  const h=u.head;
  h.add(r2M(cyl(.075,.085,.16,12),K.skin,{p:[0,-.14,0]}));
  const sk=r2M(sph(.19,22),K.skin,{p:[0,.05,0],s:[1,1.1,1.05]});sk.userData.outl=1;h.add(sk);
  const jw=r2M(sph(.14,16),K.skin,{p:[0,-.05,.05],s:[1.08,.85,1]});jw.userData.outl=1;h.add(jw);
  h.add(r2M(capsule(.021,.028,8),K.skin,{p:[0,.012,.19],rot:[.3,0,0]}),r2M(sph(.024,10),K.skin,{p:[0,-.016,.2],s:[1.1,.9,.85]}));
  [-1,1].forEach(s=>{
    h.add(r2M(sph(.043,14),0xece4d8,{basic:1,p:[s*.072,.05,.168],s:[1,.86,.62]}));
    h.add(r2M(sph(.024,12),0x5c3a1e,{basic:1,p:[s*.071,.048,.19],s:[1,1,.45]}));
    h.add(r2M(sph(.012,8),0x120a06,{basic:1,p:[s*.071,.048,.2]}));
    h.add(r2M(sph(.0065,6),0xffffff,{basic:1,p:[s*.064,.057,.206]}));
    h.add(r2M(box(.09,.012,.03),0xb87a5a,{p:[s*.072,.085,.172],rot:[-.3,0,0]}));
    h.add(r2M(box(.1,.03,.045),K.hair,{p:[s*.075,.118,.17],rot:[-.2,0,s*.22]}));
    h.add(r2M(sph(.035,10),K.skin,{p:[s*.19,.03,-.01],s:[.55,1,.8]}));
    h.add(r2M(sph(.036,10),0xd8977a,{p:[s*.1,-.015,.125],s:[1,.6,.7]}))});
  /* beard volume with a parted chin, moustache */
  const beard=r2M(r2Lathe('beard',[[.0001,-.21],[.07,-.2],[.13,-.13],[.155,-.04],[.15,.02],[.12,.03]],18,v=>{if(v.z<-.02)v.z*=.4;v.y-=Math.max(0,v.z)*.25;const n=artN3(v.x*18,v.y*18,v.z*18);v.x*=1+(n-.5)*.12;v.z*=1+(n-.5)*.12+.12}),K.hair,{p:[0,-.02,.04]});h.add(beard);
  [-1,1].forEach(s=>{h.add(r2M(capsule(.022,.06,8),K.hair,{p:[s*.04,-.07,.188],rot:[0,0,s*1.2]}))});
  /* hair: swept back clumps */
  for(let i=0;i<14;i++){const a=-1.5+i/13*3,r=.19,y=.12-Math.abs(a)*.04;const cl=r2M(capsule(.055,.12,8),K.hair,{p:[Math.sin(a)*r*.95,y,-Math.cos(a)*r*.75+.02]});cl.rotation.set(-.6-Math.abs(a)*.15,a*.35,Math.sin(a)*.4);h.add(cl)}
  h.add(r2M(sph(.2,18),K.hair,{p:[0,.12,-.035],s:[1.02,.72,1.02]}));
  for(let i=0;i<5;i++){const cl=r2M(capsule(.04,.09,8),K.hair,{p:[-.1+i*.05,.215,.08-Math.abs(i-2)*.01],rot:[-1.1,0,(i-2)*.12]});h.add(cl)}
  /* small face pieces get no ink outline (it would ring the eyes like goggles) */
  h.children.forEach(c=>{if(c.isMesh){c.geometry.computeBoundingSphere();const r=c.geometry.boundingSphere.radius*Math.max(c.scale.x,c.scale.y,c.scale.z);if(r<.065)c.userData.outl=1}});
  /* ----- longsword in the right hand ----- */
  const sw=new THREE.Group();sw.position.set(0,-.085,.035);sw.rotation.x=Math.PI/2;
  sw.add(r2M(cyl(.022,.025,.24,8),K.dlea,{p:[0,0,0]}));for(let i=0;i<4;i++)sw.add(r2M(R2G.ring(.026,.006,10),K.lea,{p:[0,-.08+i*.055,0],rot:[Math.PI/2,0,0]}));
  sw.add(r2M(sph(.04,10),K.gd,S({p:[0,-.14,0]})));
  const gu=r2M(box(.36,.04,.06),K.gd,S({p:[0,.13,0]}));sw.add(gu);[-1,1].forEach(s=>sw.add(r2M(sph(.033,8),K.gd,S({p:[s*.18,.14,0]}))));
  sw.add(r2M(R2G.blade(1.02,.06,.016),0xd2dae4,S({p:[0,.15,0],r:.22})));
  sw.add(r2M(box(.012,.78,.022),0x8c96a4,S({p:[0,.5,0]})));
  sw.userData.tip=new THREE.Vector3(0,1.2,0);u.handR.add(sw);u.weapon=sw;u.sword=sw;
  /* ----- round sun shield: follows the left forearm, the ultimate can take it ----- */
  const shp=new THREE.Group(),shI=new THREE.Group();shp.add(shI);
  shI.add(r2M(r2Lathe('shieldBack',[[.0001,-.03],[.5,-.03],[.53,0],[.5,.03]],32),K.ds,S()));
  shI.add(r2M(r2Lathe('shieldFace',[[.0001,.09],[.2,.08],[.4,.05],[.48,.03],[.5,.02]],36),0x24365f,{p:[0,0,0],r:.55,m:.25}));
  shI.add(r2M(R2G.ring(.5,.035,40),K.st,S({rot:[Math.PI/2,0,0],p:[0,.02,0]})),r2M(R2G.ring(.43,.014,40),K.gd,S({rot:[Math.PI/2,0,0],p:[0,.045,0]})));
  const ss=sunEmblem(.27,K.gd);ss.rotation.x=-Math.PI/2;ss.position.y=.085;shI.add(ss);
  for(let i=0;i<16;i++){const a=i/16*TAU;shI.add(r2M(sph(.022,6),K.gd,S({p:[Math.cos(a)*.465,.045,Math.sin(a)*.465]})))}
  shI.rotation.x=Math.PI/2;shI.scale.setScalar(.82);g.add(shp);u.shield=shp;u.shieldIn=shI;
  u.follow=[{o:shp,bone:u.elbowL,key:'shield',off:new THREE.Matrix4().compose(new THREE.Vector3(-.12,-.15,.01),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-Math.PI/2+.2,0)),new THREE.Vector3(1,1,1))}];
  u.cls='tank';u.style='tank';g.scale.setScalar(1.12);return g;
}
if(typeof CLASSES!=='undefined'&&CLASSES.tank)CLASSES.tank.build=buildTank;


/* =====================================================================
   RIGIFY — puts every other hero (built on the old humanoid body) onto
   the rig-2 skeleton without touching its look: legs go to the hips,
   arms and head to the chest, armour and cloth to the bone they sit on,
   hands and feet become joints, weapons held at the hip follow the hand.
   ===================================================================== */
function r2Rigify(g,cls){const u=g.userData;if(!u||u.rig2||!u.legL||!u.armL||!u.head||!u.elbowL)return g;
  const sc=g.scale.y||1,hipY=u.legL.position.y,mk=(par,x,y,z,ord)=>{const j=new THREE.Group();j.position.set(x,y,z);j.rotation.order=ord||'XYZ';par.add(j);return j};
  const kids=g.children.slice();
  const body=mk(g,0,0,0,'YXZ'),hips=mk(body,0,hipY,0,'YXZ'),spine=mk(hips,0,.06,0,'YXZ'),chest=mk(spine,0,.36,0,'YXZ'),neck=mk(chest,0,Math.max(.1,u.head.position.y-.16-(hipY+.42)),0);
  g.updateMatrixWorld(true);
  const follow=[],keepRoot=new Set([u.weapon,u.weapon2].filter(w=>w&&w.parent===g)),cloth=new Set([u.cape,u.cloak,u.scarf].filter(Boolean));const box=new THREE.Box3();
  for(const c of kids){
    if(c===u.legL||c===u.legR){hips.attach(c);continue}
    if(c===u.armL||c===u.armR){chest.attach(c);continue}
    if(c===u.head){neck.attach(c);continue}
    if(keepRoot.has(c))continue;
    if(cloth.has(c)||c.isLight){chest.attach(c);continue}
    box.setFromObject(c);const cy=box.isEmpty()?c.position.y:(box.min.y+box.max.y)/2/sc;
    (cy>hipY+.1?chest:hips).attach(c)}
  /* hands and feet become joints */
  const hand=(el)=>{const h=mk(el,0,-.31,0);el.children.slice().forEach(c=>{if(c!==h&&c.position.y<-.24)h.attach(c)});return h};
  const foot=(kn)=>{const f=mk(kn,0,-.4,0);kn.children.slice().forEach(c=>{if(c!==f&&c.position.y<-.36)f.attach(c)});return f};
  const handL=hand(u.elbowL),handR=hand(u.elbowR),footL=u.kneeL?foot(u.kneeL):null,footR=u.kneeR?foot(u.kneeR):null;
  g.updateMatrixWorld(true);
  /* a weapon held at the hip keeps its grip relative to the nearer forearm */
  const inv=new THREE.Matrix4();
  for(const w of keepRoot){const bone=w.position.x<0?u.elbowL:u.elbowR;inv.copy(bone.matrixWorld).invert();follow.push({o:w,bone,off:inv.clone().multiply(w.matrixWorld)})}
  /* weapons in the hands go back to their rest grip every frame (old code used to twist them) */
  const rest=[u.weapon,u.weapon2].filter(w=>w&&!keepRoot.has(w)).map(w=>({o:w,p:w.position.clone(),q:w.quaternion.clone()}));
  Object.assign(u,{rig2:1,converted:1,body,hips,spine,chest,neck,handL,handR,footL,footR,torsoMesh:u.torso,torso:spine,follow:follow.concat(u.follow||[]),wRest:rest,cls,style:cls,
    dims:{legLen:Math.abs(u.kneeL?u.kneeL.position.y:.42)+.45,thigh:Math.abs(u.kneeL?u.kneeL.position.y:.42),shin:.45,hip:hipY}});
  return g}
/* every hero class goes through the converter when it is built */
if(typeof CLASSES!=='undefined')for(const k in CLASSES){if(k==='tank')continue;const b=CLASSES[k].build;if(typeof b!=='function')continue;
  CLASSES[k].build=function(...a){const g=b.apply(this,a);try{r2Rigify(g,k)}catch(e){console.error('rigify',k,e)}return g}}
