/* =====================================================================
   MATTER MAGE — Z «Осколки», new look
   Used to be five small diamonds flying out and back. Now:
   - the cast cracks the air at the hand: a star of glowing fracture lines and a ring;
   - every shard is a long crystal spike with two side crystals and a white-hot core, spinning on its axis,
     magenta and cyan in turn, leaving crystal afterimages and a scratch of light on the ground;
   - at the far end each shard flips round with a flash before it flies back;
   - every enemy it cuts sprouts a burst of crystal spikes that shatter.
   Same projectiles, paths, timing and damage as before.
   ===================================================================== */
const MZ={v:new THREE.Vector3(),q:new THREE.Quaternion(),lastCast:0};
const mzLow=()=>typeof PREFS!=='undefined'&&PREFS.quality==='low';
const mzG=(k,f)=>baG('mz'+k,f);
function mzCrystal(col){return baM('mzc'+col,()=>new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.75,roughness:.12,metalness:.35,flatShading:true}))}
function mzShardMesh(col){const g=new THREE.Group(),sp=new THREE.Group();g.add(sp);
  const main=new THREE.Mesh(mzG('main',()=>{const q=new THREE.OctahedronGeometry(.15,0);q.scale(1,1,3.4);return q}),mzCrystal(col));
  const core=new THREE.Mesh(mzG('core',()=>{const q=new THREE.OctahedronGeometry(.05,0);q.scale(1,1,6);return q}),baAdd(0xffffff,.95));core.renderOrder=9;
  const side=mzG('side',()=>{const q=new THREE.OctahedronGeometry(.075,0);q.scale(1,1,2.8);return q});
  for(const s of [-1,1]){const c=new THREE.Mesh(side,mzCrystal(s>0?0xffffff:col));c.position.set(s*.11,.03,-.16);c.rotation.set(0,s*.42,s*.3);sp.add(c)}
  sp.add(main,core);const gl=baGlowS(col,1.1,.45);g.add(gl);g.userData.mz={sp,main,gl,col};return g}
/* a fading copy of the shard left where it was (reads as speed) */
function mzGhost(pr,col){const src=pr.mesh.userData.mz;if(!src)return;src.main.updateMatrixWorld(true);
  const m=new THREE.Mesh(src.main.geometry,bmat(col,.55,true));m.matrixAutoUpdate=false;m.matrix.copy(src.main.matrixWorld);m.renderOrder=5;
  addFx(m,.16,(e,k)=>{m.material.opacity=.55*(1-k)})}
/* a scratch of light along the ground under the shard */
function mzScratch(x,z,ang,col){const m=new THREE.Mesh(mzG('scr',()=>{const q=new THREE.PlaneGeometry(.07,1.6);q.rotateX(-Math.PI/2);return q}),bmat(col,.75,true));
  m.position.set(x,gY(x,z)+.06,z);m.rotation.y=ang;m.renderOrder=3;addFx(m,.55,(e,k)=>{m.material.opacity=.75*(1-k);m.scale.x=1+k*2})}
/* the crack in the air at the hand */
function mzCrack(x,y,z){const g=new THREE.Group();const n=mzLow()?6:10;
  for(let i=0;i<n;i++){const L=rnd(.5,1.1),l=new THREE.Mesh(mzG('crk',()=>{const q=new THREE.PlaneGeometry(.035,1);q.translate(0,.5,0);return q}),bmat(i%2?0xff7ad8:0x7af8ff,1,true));l.rotation.z=i/n*TAU+rnd(-.2,.2);l.scale.y=L;l.userData.L=L;g.add(l)}
  g.position.set(x,y,z);g.renderOrder=9;addFx(g,.24,(e,k)=>{g.quaternion.copy(camera.quaternion);g.children.forEach(l=>{l.scale.y=l.userData.L*(.3+k*1.2);l.material.opacity=1-k})});
  afxSoftRing(x,z,1.6,0xff7ad8,.3,{s0:.2,s1:1,a:.9});hmFlash(x,y,z,1,0xffc0f0,.16)}
/* crystal spikes burst out of an enemy that was cut, then shatter */
function mzSpikes(m,dirx,dirz,col){const y=gY(m.x,m.z)+(m.def.boss?2.2:m.def.mini?1.6:1)+(m.y||0),n=mzLow()?3:5,R=Math.max(.35,(m.r||.5)*.8);
  for(let i=0;i<n;i++){const a=Math.atan2(dirx,dirz)+rnd(-1.3,1.3),up=rnd(-.3,.9),s=new THREE.Mesh(mzG('spk',()=>{const q=new THREE.ConeGeometry(.07,.6,4);q.translate(0,.3,0);return q}),mzCrystal(i%2?col:0xffffff));
    const d=MZ.v.set(Math.sin(a),up,Math.cos(a)).normalize();s.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d);const x0=m.x+d.x*R*.6,z0=m.z+d.z*R*.6,y0=y+d.y*R*.4;s.position.set(x0,y0,z0);s.scale.set(1,.01,1);
    addFx(s,.42,(e,k)=>{s.position.set(m.x+d.x*R*.6,y0,m.z+d.z*R*.6);const g=k<.15?k/.15:1;s.scale.set(1-k*.4,(.6+rnd(0,.1))*g*(1+k*.5),1-k*.4);if(k>.8)s.scale.multiplyScalar((1-k)/.2)})}
  hmSparks(m.x,y,m.z,6,0xffffff,5,{col2:col});timers.push({t:.34,fn:()=>{if(!mzLow())baBits(m.x,y,m.z,5,i=>new THREE.Mesh(mzG('bit',()=>new THREE.TetrahedronGeometry(.06,0)),mzCrystal(i%2?col:0x7af8ff)),4,.45,14)}})}

if(typeof HMC!=='undefined'&&HMC.matter){
  HMC.matter.shot=function(pr){if(!(pr.ret&&pr.spin&&pr.pierce))return;
    const c0=pr.mesh.children[0];const col=c0&&c0.material&&c0.material.color?(c0.material.color.getHex()===0xe04ab0?0xff4ac0:0x4af0ff):0xff4ac0;
    pr.mesh.children.forEach(c=>c.visible=false);const sm=mzShardMesh(col);pr.mesh.add(sm);pr.spin=0;pr.trail=col;
    const st={n:0,col,gt:0,st:0,flip:0,ret0:true,b:sm.userData.mz};this.sh.set(pr,st);
    /* one crack per volley, at the casting hand */
    const now=performance.now();if(now-MZ.lastCast>120){MZ.lastCast=now;const u=P.mesh.userData,h=hmAt(u.handR||P.mesh);mzCrack(h.x,h.y,h.z)}
    pr.tick=(p,dt)=>{const s=HMC.matter.sh.get(p),b=s&&s.b;if(!b)return;
      b.sp.rotation.z+=dt*24;b.gl.scale.setScalar(1.1*(1+Math.sin((s.gt+=dt)*35)*.1));
      /* the turn at the far end: a flash and a quick flip */
      if(s.ret0&&!p.ret){s.ret0=false;s.flip=.12;const y=gY(p.x,p.z)+p.h;hmFlash(p.x,y,p.z,1.1,s.col,.18);afxSoftRing(p.x,p.z,1.1,s.col,.25,{s0:.2,s1:1,a:.8})}
      if(s.flip>0){s.flip-=dt;b.sp.rotation.x=(1-Math.max(0,s.flip)/.12)*Math.PI*2}else b.sp.rotation.x=0;
      if(mzLow())return;s.st-=dt;if(s.st<=0){s.st=.035;mzGhost(p,s.col)}
      if(s.ret0){s.sc=(s.sc||0)-dt;if(s.sc<=0){s.sc=.06;mzScratch(p.x,p.z,Math.atan2(p.vx,p.vz),s.col)}}
      if(Math.random()<.5)emit(p.x,gY(p.x,p.z)+p.h,p.z,{col:0xffffff,col2:s.col,spd:.6,up:.3,life:.25,size:.2,drag:.9})};
  };
  /* hits: crystal spikes out of every enemy the shard cuts (replaces the small flash) */
  const _tk=HMC.matter.tick;HMC.matter.tick=function(dt,u,s2){for(const [pr,st] of this.sh){if(!projs.includes(pr)){this.sh.delete(pr);continue}
      if(pr.hit.size>st.n){let i=0;for(const m of pr.hit){if(i++<st.n)continue;if(!m.def.prop)mzSpikes(m,pr.vx,pr.vz,st.col)}st.n=pr.hit.size}}
    const keep=this.sh;this.sh=new Map();try{_tk.call(this,dt,u,s2)}finally{this.sh=keep}};
}
