/* =====================================================================
   HEROES MADE IN BLENDER (all but the tank, which has its own clips in tankglb.js).
   Each class's GLB (js/hg_<class>.js, base64) is one skinned body: skin, clothes, armour, hood, hair are a single
   surface, so nothing can show through anything. Its bones have the names and rest positions of the game's own
   hero rig, so the skinned mesh is bound straight to the old joints (u.hips, u.armL ...): anim2, every skill pose,
   attachment, trail and effect keeps driving it unchanged. The old procedural body meshes are hidden; props
   (weapons, orbs, rings, lights) stay. Cloth (coat tails, sashes, capes) are particle bones simulated here with
   the tank's Verlet cloth; feet follow uneven ground. Visual only: no stats, timings or hitboxes are touched.
   ===================================================================== */
const HGL={tm:{},cfg:{},err:{},ready:{},live:new Set()};
const HGL_BONES=['body','hips','spine','chest','neck','head','legL','kneeL','footL','legR','kneeR','footR','armL','elbowL','handL','armR','elbowR','handR'];
const HGL_KEEP=new Set(['weapon','weapon2','orb','handOrb','nock','gear','orbit','wisps','swirl','hmRings','shield','shieldIn','zeusL']);
function hglRegister(cls,b64,cfg){HGL.cfg[cls]=cfg||{};HGL.b64=HGL.b64||{};HGL.b64[cls]=b64}
/* parse a class's GLB the first time it is needed (memory stays low: only the heroes in play are decoded) */
function hglEnsure(cls){HGL.b64=HGL.b64||{};HGL.pending=HGL.pending||{};if(HGL.ready[cls]||HGL.parsing&&HGL.parsing[cls]||!HGL.b64[cls])return;if(HGL.b64[cls].wait){HGL.b64[cls].want=1;return}(HGL.parsing||(HGL.parsing={}))[cls]=1;
  const cfg=HGL.cfg[cls];
  try{if(!THREE.GLTFLoader)return;const b64=HGL.b64[cls];let u8;if(b64 instanceof ArrayBuffer)u8=new Uint8Array(b64);else{const bin=atob(b64);u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i)}
  new THREE.GLTFLoader().parse(u8.buffer,'',g=>{const T=g.scene;T.updateMatrixWorld(true);
    T.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.userData.outl=1;
      const ms=Array.isArray(o.material)?o.material:[o.material];
      ms.forEach(m=>{if(m.map)m.map.encoding=THREE.LinearEncoding;if(m.emissiveMap)m.emissiveMap.encoding=THREE.LinearEncoding;
        const env=typeof ENVTEX!=='undefined'&&ENVTEX;
        if(m.metalnessMap){m.metalness=1;if(env){m.envMap=env;m.envMapIntensity=.85}}
        else if(m.metalness>.4&&env){m.envMap=env;m.envMapIntensity=.9}
        if(/_eye$/.test(m.name)&&env){m.envMap=env;m.envMapIntensity=.55;m.roughness=.12}
        const eg=(cfg||{}).eyeGlow;if(eg&&/_eye$/.test(m.name)){m.emissive=new THREE.Color(eg[0],eg[1],eg[2]);m.emissiveMap=m.map;m.emissiveIntensity=2.4}
        if(m.emissiveMap&&!/_eye$/.test(m.name)){m.emissive=new THREE.Color(1,1,1);m.emissiveIntensity=1.8}
        m.userData.rim=.12;m.userData.paint=.2;m.needsUpdate=true})});
    const rest={};T.traverse(o=>{if(o.isBone){const p=new THREE.Vector3();o.getWorldPosition(p);rest[o.name]={p,par:o.parent&&o.parent.isBone?o.parent.name:null}}});
    HGL.tm[cls]={scene:T,rest};HGL.ready[cls]=true;HGL.parsing[cls]=0;if(HGL.b64[cls] instanceof ArrayBuffer)HGL.b64[cls]=1;
    const L=HGL.pending[cls]||[];HGL.pending[cls]=[];for(const gg of L){try{if(gg.userData&&!gg.userData.hg)hglBind(cls,gg)}catch(e){console.error('hero glb bind '+cls,e)}glbUnmask(gg)}
  },e=>{HGL.err[cls]=String(e);HGL.parsing[cls]=0;console.error('hero glb '+cls,e)})}catch(e){HGL.err[cls]=String(e);HGL.parsing[cls]=0;console.error('hero glb '+cls,e)}}

/* ---------- binding one built hero to its GLB */
function hglBind(cls,g){const H=HGL.tm[cls];if(!H)return false;const u=g.userData;
  for(const n of HGL_BONES)if(!u[n])return false;
  /* bind in the rest pose saved at build time; the hero may already be moving (a late bind after the parse) */
  const cur=new Map(),R=u._hglRest;if(R){for(const [o,e] of R){cur.set(o,{p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()});o.position.copy(e.p);o.quaternion.copy(e.q);o.scale.copy(e.s)}}
  g.updateMatrixWorld(true);
  const G0i=new THREE.Matrix4().copy(u._hglG0||g.matrixWorld).invert(),BM=new THREE.Matrix4().multiplyMatrices(g.matrixWorld,G0i);
  const gq=new THREE.Quaternion();g.getWorldQuaternion(gq);
  /* hide the procedural body; keep props and effects */
  const keepObj=new Set();for(const k of Object.keys(u)){if(HGL_KEEP.has(k)&&u[k]&&u[k].isObject3D)keepObj.add(u[k])}
  const fx=m=>{const ms=Array.isArray(m)?m:[m];return ms.some(x=>x&&(x.blending===THREE.AdditiveBlending||(x.transparent&&x.opacity<.95)))};
  g.traverse(c=>{if(!(c.isMesh||c.isPoints||c.isLine||c.isSprite))return;let p=c,keep=false;while(p&&p!==g){if(keepObj.has(p)){keep=true;break}p=p.parent}
    if(!keep&&(c.userData.hv||!fx(c.material)))c.visible=false});
  if(u.hvDyn)u.hvDyn.length=0;
  /* the model was made in an A-pose (arms raised by cfg.apose): put the old arm joints in that pose for the bind */
  const th=(HGL.cfg[cls]||{}).apose||0,armQ=[];
  if(th){const Z=new THREE.Vector3(0,0,1).applyQuaternion(gq),X=new THREE.Vector3(1,0,0).applyQuaternion(gq);for(const s of 'LR'){const a=u['arm'+s];const wp=new THREE.Vector3();a.getWorldPosition(wp);const gp=new THREE.Vector3();g.getWorldPosition(gp);
      const sx=wp.sub(gp).dot(X)>0?1:-1;armQ.push([a,a.quaternion.clone()]);const qw=new THREE.Quaternion().setFromAxisAngle(Z,sx*th);
      const pw=new THREE.Quaternion();a.parent.getWorldQuaternion(pw);const aw=new THREE.Quaternion();a.getWorldQuaternion(aw);aw.premultiply(qw);a.quaternion.copy(pw.invert().multiply(aw))}
    g.updateMatrixWorld(true)}
  /* cloth particle joints: new nodes under the old pin joint, at the GLB rest position */
  const J={};for(const n of HGL_BONES)J[n]=u[n];
  const extra={};
  const want=[];H.scene.traverse(o=>{if(o.isBone&&!J[o.name])want.push(o.name)});
  for(const n of want){const r=H.rest[n];let par=r.par;while(par&&!J[par]&&!extra[par])par=H.rest[par]?H.rest[par].par:null;
    const P=J[par]||extra[par]||u.hips;const o=new THREE.Object3D();o.name=n;P.add(o);P.updateWorldMatrix(true,false);o.position.copy(P.worldToLocal(r.p.clone().applyMatrix4(BM)));o.updateWorldMatrix(false,false);extra[n]=o}
  g.updateMatrixWorld(true);
  /* skinned meshes rebound to the old joints (inverses from their rest world matrices) */
  const inst=THREE.SkeletonUtils.clone(H.scene);inst.name='hgl_'+cls;
  const meshes=[];inst.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
  const invCache=new Map();const inv=b=>{let m=invCache.get(b);if(!m){m=new THREE.Matrix4().copy(b.matrixWorld).invert();invCache.set(b,m)}return m};
  for(const o of meshes){const bones=o.skeleton.bones.map(b=>J[b.name]||extra[b.name]||u.hips);
    const sk=new THREE.Skeleton(bones,bones.map(b=>inv(b).clone()));
    o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();
    o.bind(sk,BM.clone());o.frustumCulled=false;o.userData.outl=1;o.userData.hgl=1}
  /* the closed right hand of the new body, in the hand joint's frame (a staff is put through it every frame) */
  const palm=hglPalm(meshes,J.handR,BM);
  for(const [a,q] of armQ)a.quaternion.copy(q);
  for(const [o,e] of cur){o.position.copy(e.p);o.quaternion.copy(e.q);o.scale.copy(e.s)}
  g.updateMatrixWorld(true);
  /* keep only the meshes (the GLB's own bone tree is not used) */
  const holder=new THREE.Group();holder.name='hgl_'+cls;for(const o of meshes){o.parent&&o.parent.remove(o);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);holder.add(o)}
  g.add(holder);g.updateMatrixWorld(true);
  u.hg=new HglCtl(g,cls,extra,meshes);hglStaffSetup(cls,g,palm);return true}

/* ---------- staffs held in the hand
   The old staffs stood at the hip on a fixed offset from the forearm, so they tipped over with every bent elbow
   (flat in the air behind the head at idle) and were a third taller than the hero. On the new bodies a staff is
   shorter (about the hero's height), its shaft always passes through the closed hand, it stays mostly upright and
   leans after the hand with a little lag. sc: size, G: where the hand holds it (the staff's own units). */
const HGL_STAFF={mage:{sc:.7,G:.4},necro:{sc:.7,G:.37},earth:{sc:.78,G:.46}};
const HST={v:new THREE.Vector3(),v2:new THREE.Vector3(),x:new THREE.Vector3(),y:new THREE.Vector3(),z:new THREE.Vector3(),q:new THREE.Quaternion(),m:new THREE.Matrix4()};
function hglPalm(meshes,bone,BM){if(!bone)return null;const acc=new THREE.Vector3(),v=new THREE.Vector3();let n=0;
  const gc=(A,i,k)=>A.isInterleavedBufferAttribute?A.data.array[i*A.data.stride+A.offset+k]:A.array[i*A.itemSize+k];
  for(const o of meshes){const bi=o.skeleton.bones.indexOf(bone);if(bi<0)continue;const P=o.geometry.attributes.position,SI=o.geometry.attributes.skinIndex,SW=o.geometry.attributes.skinWeight;if(!P||!SI||!SW)continue;
    const arr=SW.array||SW.data.array,den=SW.normalized?(arr instanceof Uint8Array?255:arr instanceof Uint16Array?65535:1):1;
    for(let i=0;i<P.count;i++){let w=0;for(let k=0;k<4;k++)if(gc(SI,i,k)===bi)w+=gc(SW,i,k)/den;if(w<.8)continue;v.fromBufferAttribute(P,i).applyMatrix4(BM);acc.add(v);n++}}
  if(n<8)return null;acc.multiplyScalar(1/n);bone.updateWorldMatrix(true,false);return bone.worldToLocal(acc)}
function hglStaffSetup(cls,g,palm){const c=HGL_STAFF[cls],u=g.userData,W=u.weapon;if(!c||!W||W.parent!==g||!palm)return;
  if(u.follow)u.follow=u.follow.filter(f=>f.o!==W);W.scale.setScalar(c.sc);u._staff={o:W,G:c.G,sc:c.sc,palm,dir:null,t:null}}
function hglStaffTick(mesh,u){const S=u._staff;if(!S||S.o.parent!==mesh||!u.handR)return;const H=HST,s2=u.s2;
  const t=s2?s2.t:0,dt=S.t==null?1:Math.min(.1,Math.max(0,t-S.t));S.t=t;
  mesh.updateMatrixWorld(true);
  /* the hand in the figure's frame, and the body's yaw (the upper body turns to aim) */
  const p=H.v.copy(S.palm).applyMatrix4(u.handR.matrixWorld);mesh.worldToLocal(p);
  const yaw=u.body?u.body.rotation.y:0,cy=Math.cos(yaw),sy=Math.sin(yaw);
  const fx=p.x*cy-p.z*sy,fz=p.x*sy+p.z*cy;
  /* lean: the top follows the hand away from where it rests beside the hip, plus a slight forward-outward tilt */
  let lx=(fx-.3)*.7+.04,lz=(fz-.1)*.7+.06;const ll=Math.hypot(lx,lz);if(ll>.9){lx*=.9/ll;lz*=.9/ll}
  const want=H.y.set(lx*cy+lz*sy,1,-lx*sy+lz*cy).normalize();
  if(!S.dir)S.dir=want.clone();else S.dir.lerp(want,1-Math.exp(-16*dt)).normalize();
  const Y=S.dir,Z=H.z.set(sy,0,cy);Z.addScaledVector(Y,-Z.dot(Y)).normalize();const X=H.x.crossVectors(Y,Z);
  H.m.makeBasis(X,Y,Z);S.o.quaternion.setFromRotationMatrix(H.m);
  if(!(u._asc&&u._asc.has(S.o)))S.o.scale.setScalar(S.sc);
  const k=S.G*S.o.scale.y;S.o.position.copy(p).addScaledVector(Y,-k)}

/* ---------- per instance: cloth, feet on the ground, hit flash */
class HglCtl{
  constructor(g,cls,extra,meshes){this.g=g;this.cls=cls;this.meshes=meshes;this.t=0;this.flashT=0;this.mats=null;this.footOff={L:0,R:0};this.hipDrop=0;this.saved=null;this.last=-1;
    const u=g.userData,B=Object.assign({},extra);for(const n of HGL_BONES)B[n]=u[n];this.B=B;
    const cfg=HGL.cfg[cls]||{};this.cols=cfg.cols||{};
    this.cloths=(cfg.cloth||[]).map(c=>new TkCloth(B,c.p,c.C,c.R,c.o||{})).filter(c=>c.ok);this.gone=0;HGL.live.add(this)}
  colliders(){const B=this.B,R=this.cols,W=(n,out)=>(B[n]?B[n].getWorldPosition(out):out),cs=this._c||(this._c=[]);let i=0;const sc=this.sc||1;
    const cap=(a,b,r)=>{const c=cs[i]||(cs[i]={k:1,a:new THREE.Vector3(),b:new THREE.Vector3(),r:0});c.k=1;W(a,c.a);W(b,c.b);c.r=r*sc;i++};
    cap('hips','spine',R.hip||.17);cap('spine','chest',R.waist||.165);cap('chest','neck',R.chest||.17);
    cap('legL','kneeL',R.thigh||.11);cap('legR','kneeR',R.thigh||.11);cap('kneeL','footL',R.shin||.08);cap('kneeR','footR',R.shin||.08);
    cap('armL','elbowL',R.arm||.065);cap('armR','elbowR',R.arm||.065);cap('elbowL','handL',R.fore||.055);cap('elbowR','handR',R.fore||.055);
    cs.length=i;return cs}
  /* undo last frame's ground fit before the rig code writes the new pose (no feedback into its damping) */
  restore(){const S=this.saved;if(!S)return;for(const n in S){const o=this.B[n],e=S[n];o.quaternion.copy(e.q);o.position.copy(e.p)}this.saved=null}
  footIK(mesh,dt,on){const B=this.B;if(typeof gY!=='function')return;const sc=this.sc;mesh.updateMatrixWorld(true);const base=gY(mesh.position.x,mesh.position.z);const V=TKC_V;
    const want={};for(const s of 'LR'){const f=B['foot'+s];f.getWorldPosition(V);const lift=(V.y-mesh.position.y)/sc;const k=on?Math.max(0,1-Math.max(0,lift-.14)/.12):0;
      want[s]=Math.max(-.28,Math.min(.28,(gY(V.x,V.z)-base)/sc))*k}
    for(const s of 'LR')this.footOff[s]=tkgDamp(this.footOff[s],want[s],14,dt);
    const drop=Math.min(0,this.footOff.L,this.footOff.R);this.hipDrop=tkgDamp(this.hipDrop,drop,10,dt);
    if(Math.abs(this.hipDrop)<1e-4&&Math.abs(this.footOff.L)<1e-4&&Math.abs(this.footOff.R)<1e-4)return;
    const S=this.saved={};for(const n of ['hips','legL','kneeL','legR','kneeR']){const o=B[n];S[n]={q:o.quaternion.clone(),p:o.position.clone()}}
    if(Math.abs(this.hipDrop)>1e-4){const hp=B.hips,par=hp.parent;par.updateWorldMatrix(true,false);const s=new THREE.Vector3();par.matrixWorld.decompose(new THREE.Vector3(),new THREE.Quaternion(),s);hp.position.y+=this.hipDrop/(s.y||1)*sc}
    mesh.updateMatrixWorld(true);
    for(const s of 'LR'){const off=this.footOff[s]-this.hipDrop;if(Math.abs(off)<1e-4)continue;
      const L=B['leg'+s],K=B['knee'+s],Fo=B['foot'+s];const h=L.getWorldPosition(new THREE.Vector3()),k=K.getWorldPosition(new THREE.Vector3()),f=Fo.getWorldPosition(new THREE.Vector3());
      const t=f.clone();t.y+=off*sc;const l1=h.distanceTo(k),l2=k.distanceTo(f);const d=t.clone().sub(h),Ld=Math.min(d.length(),(l1+l2)*.999),dn=d.normalize();
      const a=(l1*l1-l2*l2+Ld*Ld)/(2*Ld),hh=Math.sqrt(Math.max(0,l1*l1-a*a));const pole=k.clone().sub(h);pole.addScaledVector(dn,-pole.dot(dn));if(pole.lengthSq()<1e-9)continue;pole.normalize();
      const k2=h.clone().addScaledVector(dn,a).addScaledVector(pole,hh),f2=h.clone().addScaledVector(dn,Ld);
      tkgAimBone(L,k.clone().sub(h),k2.clone().sub(h));K.updateWorldMatrix(true,false);const kk=K.getWorldPosition(new THREE.Vector3()),ff=Fo.getWorldPosition(new THREE.Vector3());tkgAimBone(K,ff.sub(kk),f2.clone().sub(kk))}}
  clothTick(mesh,dt){if(!this.cloths.length)return;mesh.updateMatrixWorld(true);const cols=this.colliders(),t=this.t;
    const wind=TKC_V3.set(Math.sin(t*.7)*.8+Math.sin(t*2.3)*.3,0,Math.cos(t*.5)*.6);const ground=x=>(typeof gY==='function'?gY(x.x,x.z):mesh.position.y);
    for(const c of this.cloths){c.step(dt,cols,ground,wind);c.apply()}}
  collectMats(){if(this.mats)return this.mats;const L=[];for(const o of this.meshes)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m&&m.emissive)L.push(m)});return this.mats=L}
  flash(col,dur){this.flashT=Math.max(this.flashT,dur||.08);this.flashCol=new THREE.Color(col);this.flashDur=dur||.08;
    for(const m of this.collectMats()){if(!m.userData._fe){m.userData._fe=m.emissive.clone();m.userData._fi=m.emissiveIntensity}}}
  flashStep(dt){if(this.flashT<=0)return;this.flashT-=dt;const k=Math.max(0,this.flashT/this.flashDur);
    for(const m of this.collectMats()){const e0=m.userData._fe;if(!e0)continue;if(this.flashT<=0){m.emissive.copy(e0);m.emissiveIntensity=m.userData._fi;m.userData._fe=null}else{m.emissive.copy(e0).lerp(this.flashCol,.85*k);m.emissiveIntensity=Math.max(m.userData._fi,.9*k)}}}
  update(mesh,o,dt){dt=Math.min(Math.max(dt||0,0),.05);this.t+=dt;this.sc=mesh.scale.x||1;
    const ow=typeof r2Owner==='function'?r2Owner(mesh):null;const air=ow&&ow.y>.05;
    this.footIK(mesh,dt,!air&&!(ow&&ow.dead));this.clothTick(mesh,dt);this.flashStep(dt);this.last=HGL_FRAME}
}
let HGL_FRAME=0;
/* while a model waits for its new mesh (first load), hide it instead of showing the old one for a moment and popping;
   the game's own visibility setting is kept and applied again as soon as the new mesh is bound (or after `ms`). */
function glbMaskVis(g,ms){if(!g||(g.userData&&g.userData._glbMask))return;let v=g.visible;g.userData._glbMask=true;
  try{Object.defineProperty(g,'visible',{configurable:true,enumerable:true,get(){return v&&!g.userData._glbMask},set(x){v=x}})}catch(e){g.userData._glbMask=false;return}
  setTimeout(()=>glbUnmask(g),ms||4000)}
function glbUnmask(g){if(g&&g.userData)g.userData._glbMask=false}

/* ---------- hooks */
if(typeof CLASSES!=='undefined'){for(const cls of Object.keys(CLASSES)){if(cls==='tank')continue;const _b=CLASSES[cls].build;
  CLASSES[cls].build=function(){const g=_b.apply(this,arguments);if(window.HGL_OFF||!g||!g.userData||!(HGL.b64&&HGL.b64[cls]))return g;
    const u=g.userData;g.updateMatrixWorld(true);u._hglG0=g.matrixWorld.clone();u._hglRest=new Map();for(const n of HGL_BONES){const o=u[n];if(o)u._hglRest.set(o,{p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()})}
    if(HGL.ready[cls]){try{hglBind(cls,g)}catch(e){console.error('hero glb bind '+cls,e)}}
    else{glbMaskVis(g,4000);hglEnsure(cls);(HGL.pending[cls]||(HGL.pending[cls]=[])).push(g)}
    return g}}}
if(typeof anim2==='function'){const _a2=anim2;anim2=function(mesh,o,dt){const u=mesh&&mesh.userData,h=u&&u.hg;if(h)h.restore();const r=_a2(mesh,o,dt);
  if(h){try{h.update(mesh,o||{},dt)}catch(e){console.error(e)}}return r}}
/* when the rig code is not run (death pose, cut-scenes), the cloth and flash still step */
{const _up=update;update=function(dt){_up(dt);HGL_FRAME++;try{for(const h of HGL.live){const m=h.g;if(!m.parent){if(++h.gone>3600)HGL.live.delete(h);continue}h.gone=0;
    if(h.last<HGL_FRAME-1){h.sc=m.scale.x||1;h.t+=dt;h.clothTick(m,Math.min(dt,.05));h.flashStep(dt);h.last=HGL_FRAME}}}catch(e){}}}
if(typeof r2Follow==='function'){const _rf=r2Follow;r2Follow=function(mesh,u,ow){_rf(mesh,u,ow);if(u&&u._staff){try{hglStaffTick(mesh,u)}catch(e){}}}}
if(typeof flashObj==='function'){const _fo=flashObj;flashObj=function(holder,mesh,col=0xffffff,dur=.07){const u=mesh&&mesh.userData;if(u&&u.hg){u.hg.flash(col,dur);return}return _fo(holder,mesh,col,dur)}}
/* prefetch: the hero under the pointer on the hero cards first, then (quality permitting) the rest in the background */
(function(){const cards=typeof $==='function'?$('cards'):document.getElementById('cards');
  if(cards){const pre=e=>{const b=e.target.closest&&e.target.closest('.card');if(b&&b.dataset&&b.dataset.c&&b.dataset.c!=='tank')hglEnsure(b.dataset.c)};cards.addEventListener('pointerover',pre);cards.addEventListener('pointerdown',pre,true)}
  const all=()=>Object.keys(HGL.b64||{});let i=0;
  const next=()=>{if(typeof PREFS!=='undefined'&&PREFS.quality==='low')return;const L=all();while(i<L.length&&(HGL.ready[L[i]]||(HGL.parsing&&HGL.parsing[L[i]])))i++;if(i>=L.length)return;hglEnsure(L[i++]);setTimeout(next,1400)};
  setTimeout(next,5000)})();

/* models that come as binary files (assets/glb/hero_<class>.glb): the stub registers {wait:1} at once, so every hero
   built before the file arrives waits for it, and the parse starts when it lands */
function hglFetch(cls,cfg){hglRegister(cls,{wait:1},cfg);
  fetch('assets/glb/hero_'+cls+'.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>{const w=HGL.b64[cls];HGL.b64[cls]=ab;
    if((w&&w.want)||(HGL.pending&&HGL.pending[cls]&&HGL.pending[cls].length))hglEnsure(cls)})
  .catch(e=>{console.warn('hero model '+cls+' not loaded',e);HGL.b64[cls]=null;const L=(HGL.pending&&HGL.pending[cls])||[];if(HGL.pending)HGL.pending[cls]=[];if(typeof glbUnmask==='function')L.forEach(glbUnmask)})}
