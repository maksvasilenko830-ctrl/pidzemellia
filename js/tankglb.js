/* =====================================================================
   TANK made in Blender: a skinned model with authored clips.
   - The GLB (js/tankglb_data.js, base64) is parsed once at load; every tank (player, co-op partner, duel rival)
     is a SkeletonUtils clone with its own bones.
   - Joint names match the hero rig (u.hips, u.armL ...), so the existing systems (state from anim2, the shield
     tints and sparks, trails, footsteps) keep working; this file only decides the pose.
   - Pose = lower body (hips, legs) + upper body (spine up, arms, weapon, shield), each a weighted blend of
     sampled clips; then the body yaw lag, strafing hip turn, lean/bank, and spring cloth (cape, scarf, tabard).
   Visual only: no stats, timings or hitboxes are touched.
   ===================================================================== */
const TKG={ready:false,tmpl:null,clips:{},err:null};
const TKG_LOWER=new Set(['hips','legL','kneeL','footL','toeL','legR','kneeR','footR','toeR']);
const TKG_SKIP=/^(body|cape|scarf|tab|pauld|tass|kneeH|elbowH)/;
const TKG_MOVE={run:2.6,walk:1.5,wallwalk:0.9};
function tkgParse(b64,done){try{if(!b64||!THREE.GLTFLoader)return;TKG.ready=false;TKG.clips={};
  const bin=atob(b64),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  new THREE.GLTFLoader().parse(u8.buffer,'',g=>{TKG.tmpl=g.scene;
    for(const c of g.animations){const tr={};for(const t of c.tracks){const dot=t.name.lastIndexOf('.'),bone=t.name.slice(0,dot),prop=t.name.slice(dot+1);if(TKG_SKIP.test(bone))continue;
        (tr[bone]||(tr[bone]={}))[prop==='quaternion'?'q':prop==='position'?'p':'s']=t}
      TKG.clips[c.name]={dur:c.duration,tracks:tr}}
    g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.userData.outl=1;
      const ms=Array.isArray(o.material)?o.material:[o.material];
      ms.forEach(m=>{if(m.map)m.map.encoding=THREE.LinearEncoding;if(m.emissiveMap)m.emissiveMap.encoding=THREE.LinearEncoding;
        if(m.metalness>.4&&!m.metalnessMap&&typeof ENVTEX!=='undefined'&&ENVTEX){m.envMap=ENVTEX;m.envMapIntensity=.95}
        if(m.metalnessMap){m.metalness=0;m.metalnessMap=null}
        if(/^eye/.test(m.name)&&typeof ENVTEX!=='undefined'&&ENVTEX){m.envMap=ENVTEX;m.envMapIntensity=.55}
        m.userData.rim=.14;m.userData.paint=.2;m.needsUpdate=true})});
    TKG.ready=true;if(done)done()},e=>{TKG.err=String(e)})}catch(e){TKG.err=String(e)}}
if(typeof TANK_GLB_B64!=='undefined')tkgParse(TANK_GLB_B64);else TKG.err='the tank now comes from hg_tank (hero3.js)';

/* ---------- a clip sampler with per-bone interpolants (no mixer: weights and times are set by hand each frame) */
class TkgClip{constructor(name){const c=TKG.clips[name];this.name=name;this.dur=c.dur;this.bones={};
    for(const b in c.tracks){const T=c.tracks[b],o={};if(T.q)o.q=T.q.createInterpolant();if(T.p)o.p=T.p.createInterpolant();if(T.s)o.s=T.s.createInterpolant();this.bones[b]=o}}
  sample(t,out,mask,w){t=Math.max(0,Math.min(this.dur-1e-4,t));
    for(const b in this.bones){if(mask&&!mask(b))continue;const I=this.bones[b];let e=out[b];if(!e){e=out[b]={q:new THREE.Quaternion(0,0,0,0),qw:0,p:new THREE.Vector3(),pw:0,s:new THREE.Vector3(),sw:0}}
      if(I.q){const v=I.q.evaluate(t);TKG_Q.set(v[0],v[1],v[2],v[3]);
        if(e.qw===0){e.q.copy(TKG_Q);e.qw=w}else{e.qw+=w;e.q.slerp(TKG_Q,w/e.qw)}}
      if(I.p){const v=I.p.evaluate(t);if(e.pw===0){e.p.set(v[0],v[1],v[2]);e.pw=w}else{e.pw+=w;e.p.lerp(TKG_V.set(v[0],v[1],v[2]),w/e.pw)}}
      if(I.s){const v=I.s.evaluate(t);if(e.sw===0){e.s.set(v[0],v[1],v[2]);e.sw=w}else{e.sw+=w;e.s.lerp(TKG_V.set(v[0],v[1],v[2]),w/e.sw)}}}}}
const TKG_Q=new THREE.Quaternion(),TKG_Q2=new THREE.Quaternion(),TKG_V=new THREE.Vector3(),TKG_E=new THREE.Euler(),TKG_X=new THREE.Vector3(1,0,0),TKG_Y=new THREE.Vector3(0,1,0),TKG_Z=new THREE.Vector3(0,0,1);
const tkgLow=b=>TKG_LOWER.has(b),tkgUp=b=>!TKG_LOWER.has(b);
function tkgDamp(c,t,r,dt){return c+(t-c)*(1-Math.exp(-r*dt))}
const TKG_AR={L:new THREE.Vector3(.44,-.895,.07).normalize(),R:new THREE.Vector3(-.44,-.895,.07).normalize()};
const TKG_PO={L:new THREE.Vector3(.06,.03,.0),R:new THREE.Vector3(-.06,.03,.0)};
/* rotate a bone (in its parent's space) so that the world direction 'from' becomes 'to' */
function tkgAimBone(bone,from,to){if(from.lengthSq()<1e-12||to.lengthSq()<1e-12)return;const q=new THREE.Quaternion().setFromUnitVectors(from.clone().normalize(),to.clone().normalize());
  const pw=new THREE.Quaternion();bone.parent.getWorldQuaternion(pw);const bw=new THREE.Quaternion();bone.getWorldQuaternion(bw);
  bw.premultiply(q);bone.quaternion.copy(pw.invert().multiply(bw));bone.updateWorldMatrix(false,false)}

/* ---------- cloth: Verlet particles on the GLB's particle bones (<grid><col>_<row>), row 0 pinned to its bone,
   capsule colliders from the skeleton, the ground; each particle bone is then placed and oriented in its cloth frame */
const TKC_V=new THREE.Vector3(),TKC_V2=new THREE.Vector3(),TKC_V3=new THREE.Vector3(),TKC_M=new THREE.Matrix4(),TKC_M2=new THREE.Matrix4(),TKC_Q=new THREE.Quaternion();
class TkCloth{
  constructor(B,prefix,C,R,opt){this.B=B;this.prefix=prefix;this.C=C;this.R=R;this.o=Object.assign({grav:9.8,drag:1.6,iters:5,sub:2,thick:.025,chain:false},opt||{});
    this.P=[];this.ok=true;
    for(let r=0;r<R;r++)for(let c=0;c<C;c++){const b=B[prefix+c+'_'+r];if(!b){this.ok=false;return}
      this.P.push({b,c,r,rest:b.position.clone(),x:new THREE.Vector3(),xp:new THREE.Vector3(),pin:r===0})}
    this.idx=(c,r)=>r*C+c;
    // rest frames in the parent's space and constraint lengths (parent space = rest metres)
    this.L=[];const add=(a,b,k)=>{if(a&&b)this.L.push([a,b,a.rest.distanceTo(b.rest),k])};
    const W=!!this.o.wrap,cn=c=>W?(c+C)%C:c,cok=c=>W||c<C;
    for(let r=0;r<R;r++)for(let c=0;c<C;c++){const p=this.P[this.idx(c,r)];
      if(cok(c+1)&&C>1)add(p,this.P[this.idx(cn(c+1),r)],1);if(r+1<R)add(p,this.P[this.idx(c,r+1)],1);
      if(cok(c+1)&&C>1&&r+1<R){add(p,this.P[this.idx(cn(c+1),r+1)],.5);add(this.P[this.idx(cn(c+1),r)],this.P[this.idx(c,r+1)],.5)}
      if(r+2<R)add(p,this.P[this.idx(c,r+2)],.25);if(cok(c+2)&&C>2)add(p,this.P[this.idx(cn(c+2),r)],.15)}
    for(const p of this.P)p.F0=this.frameOf(p,true);
    this.inited=false;this.scale=1}
  frameOf(p,rest){const C=this.C,R=this.R,W=!!this.o.wrap,g=(c,r)=>{const q=this.P[this.idx(W?(c+C)%C:Math.max(0,Math.min(C-1,c)),Math.max(0,Math.min(R-1,r)))];return rest?q.rest:q.loc};
    const X=new THREE.Vector3(),Y=new THREE.Vector3();
    if(C>1)X.subVectors(g(p.c+1,p.r),g(p.c-1,p.r));else X.set(1,0,0);
    Y.subVectors(g(p.c,p.r-1),g(p.c,p.r+1));if(Y.lengthSq()<1e-10)Y.set(0,1,0);
    Y.normalize();X.addScaledVector(Y,-X.dot(Y));if(X.lengthSq()<1e-10)X.set(1,0,0);X.normalize();const Z=new THREE.Vector3().crossVectors(X,Y);
    return new THREE.Matrix4().makeBasis(X,Y,Z)}
  pinWorld(p,out){const par=p.b.parent;return out.copy(p.rest).applyMatrix4(par.matrixWorld)}
  reset(){for(const p of this.P){this.pinWorld(p,p.x);p.xp.copy(p.x)}this.inited=true}
  step(dt,cols,ground,wind){if(!this.ok)return;const par=this.P[0].b.parent;par.updateWorldMatrix(true,false);
    par.matrixWorld.decompose(TKC_V,TKC_Q,TKC_V2);this.scale=TKC_V2.x;
    if(!this.inited)this.reset();
    // a teleport or a long hitch: snap back to the pose instead of streaming kilometres of cloth
    this.pinWorld(this.P[0],TKC_V3);if(TKC_V3.distanceTo(this.P[0].x)>3)this.reset();
    const n=this.o.sub,h=Math.min(dt,.05)/n,g=this.o.grav,dr=Math.exp(-this.o.drag*h);
    for(let k=0;k<n;k++){
      for(const p of this.P){if(p.pin){this.pinWorld(p,p.x);p.xp.copy(p.x);continue}
        TKC_V.subVectors(p.x,p.xp).multiplyScalar(dr);p.xp.copy(p.x);p.x.add(TKC_V);p.x.y-=g*h*h;
        if(wind)p.x.addScaledVector(wind,h*h)}
      for(let it=0;it<this.o.iters;it++){
        for(const [a,b,L0,kk] of this.L){const L=L0*this.scale;TKC_V.subVectors(b.x,a.x);const d=TKC_V.length();if(d<1e-9)continue;
          const diff=(d-L)/d*kk;const wa=a.pin?0:(b.pin?1:.5),wb=b.pin?0:(a.pin?1:.5);
          a.x.addScaledVector(TKC_V,diff*wa);b.x.addScaledVector(TKC_V,-diff*wb)}
        for(const p of this.P){if(p.pin)continue;this.collide(p.x,cols);const gy=ground(p.x);if(p.x.y<gy+this.o.thick)p.x.y=gy+this.o.thick}
        if(this.o.half)this.halfSpace(par)}}
  }
  /* keep the cloth on its side of the body (cape behind, scarf and tabard in front) and below its pins,
     so a sudden stop or a backward walk can flap it but never fold it through or over the body */
  halfSpace(par){const h=this.o.half,M=TKC_M.copy(par.matrixWorld).invert(),pinY=this.P[0].rest.y;
    for(const p of this.P){if(p.pin)continue;TKC_V.copy(p.x).applyMatrix4(M);let ch=false;
      if(h.zMax!=null&&TKC_V.z>h.zMax){TKC_V.z=h.zMax;ch=true}
      if(h.zMin!=null&&TKC_V.z<h.zMin){TKC_V.z=h.zMin;ch=true}
      const ym=pinY+(h.yUp||0);if(TKC_V.y>ym){TKC_V.y=ym;ch=true}
      if(ch)p.x.copy(TKC_V.applyMatrix4(par.matrixWorld))}}
  collide(x,cols){const t=this.o.thick;for(const c of cols){
      if(c.k===0){TKC_V.subVectors(x,c.a);const d=TKC_V.length(),r=c.r+t;if(d<r&&d>1e-9)x.addScaledVector(TKC_V,(r-d)/d)}
      else{TKC_V.subVectors(c.b,c.a);const L2=TKC_V.lengthSq()||1e-9;const u=Math.max(0,Math.min(1,TKC_V2.subVectors(x,c.a).dot(TKC_V)/L2));
        TKC_V3.copy(c.a).addScaledVector(TKC_V,u);TKC_V2.subVectors(x,TKC_V3);const d=TKC_V2.length(),r=c.r+t;if(d<r&&d>1e-9)x.addScaledVector(TKC_V2,(r-d)/d)}}}
  apply(){if(!this.ok)return;const par=this.P[0].b.parent;TKC_M.copy(par.matrixWorld).invert();
    for(const p of this.P){p.loc=(p.loc||new THREE.Vector3()).copy(p.x).applyMatrix4(TKC_M)}
    for(const p of this.P){const F=this.frameOf(p,false);TKC_M2.copy(p.F0).transpose();F.multiply(TKC_M2);p.b.quaternion.setFromRotationMatrix(F);p.b.position.copy(p.loc)}}
}

/* ---------- controller: one per tank instance */
class TkgCtl{
  constructor(g,inst){this.g=g;this.inst=inst;this.B={};inst.traverse(o=>{if(o.isBone||o.type==='Bone'||o.type==='Object3D'||o.isGroup)if(o.name)this.B[o.name]=this.B[o.name]||o});
    this.C={};for(const n in TKG.clips)this.C[n]=new TkgClip(n);
    this.rest={};for(const n in this.B){const o=this.B[n];this.rest[n]={p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()}}
    this.t=Math.random()*10;this.ph=0;this.cyc=0;this.hyaw=0;this.dirS=1;this.lean=0;this.bank=0;this.yawLag=0;
    this.act=null;this.combo=0;this.lastAtk=-9;this.prevStrike=0;this.prevSpin=0;this.spinT=0;this.spinOut=9;this.prevDash=false;this.dashOut=9;this.dashT=0;this.wallT=0;this.prevWall=false;
    this.vicT=0;this.turnT=9;this.deadT=0;this.hitW=0;this.sprung={};this.pose={};this.saved=null;this.lastYaw=null;this.step=0;
    this.cloths=[new TkCloth(this.B,'cape',7,6,{drag:1.6,iters:6,sub:2,thick:.03,half:{zMax:-.05,yUp:.04}}),
      new TkCloth(this.B,'tab',3,4,{drag:2.4,iters:5,sub:2,thick:.025,half:{zMin:.13,yUp:.0}}),
      new TkCloth(this.B,'scarf',1,4,{drag:2.4,iters:4,sub:2,thick:.03,half:{zMin:.14,yUp:.0}})].filter(c=>c.ok);
    this.footOff={L:0,R:0};this.hipDrop=0;this.flashT=0;this.mats=null}
  /* capsules for the cloth from the live skeleton (world space); radii fit the armour */
  colliders(){const B=this.B,W=(n,out)=>(B[n]?B[n].getWorldPosition(out):out),cs=this._cols||(this._cols=[]);let i=0;
    const cap=(a,b,r)=>{const c=cs[i]||(cs[i]={k:1,a:new THREE.Vector3(),b:new THREE.Vector3(),r:0});c.k=1;W(a,c.a);W(b,c.b);c.r=r*this.sc;i++};
    const sph=(a,r,off)=>{const c=cs[i]||(cs[i]={k:0,a:new THREE.Vector3(),b:new THREE.Vector3(),r:0});c.k=0;W(a,c.a);if(off){TKC_V.copy(off).applyQuaternion(B[a].getWorldQuaternion(TKC_Q));c.a.addScaledVector(TKC_V,this.sc)}c.r=r*this.sc;i++};
    cap('hips','spine',.20);cap('spine','chest',.215);cap('chest','neck',.20);
    sph('pauldL',.20,TKG_PO.L);sph('pauldR',.20,TKG_PO.R);
    cap('armL','elbowL',.09);cap('armR','elbowR',.09);cap('elbowL','handL',.08);cap('elbowR','handR',.08);
    cap('legL','kneeL',.135);cap('legR','kneeR',.135);cap('kneeL','footL',.095);cap('kneeR','footR',.095);cap('footL','toeL',.07);cap('footR','toeR',.07);
    cs.length=i;return cs}
  /* plates over joints follow part of the joint (same formulas as the Blender bake, tk_pose.helper_quats) */
  helpers(){const B=this.B;for(const s of 'LR'){const sg=s==='L'?1:-1,arm=B['arm'+s],P=B['pauld'+s];
      if(arm&&P){const d0=TKG_AR[s],d=TKC_V.copy(d0).applyQuaternion(arm.quaternion);
        let da=Math.atan2(sg*d.x,-d.y)-Math.atan2(sg*d0.x,-d0.y),df=Math.atan2(d.z,-d.y)-Math.atan2(d0.z,-d0.y);
        da=Math.max(-.35,Math.min(1.45,da));df=Math.max(-.8,Math.min(1.7,df));const ka=.55+.17*Math.max(0,Math.min(1,(da-.6)/.8));
        P.quaternion.setFromAxisAngle(TKG_Z,sg*ka*da).multiply(TKC_Q.setFromAxisAngle(TKG_X,-.22*df))}
      const kn=B['knee'+s],kh=B['kneeH'+s];if(kn&&kh)kh.quaternion.identity().slerp(kn.quaternion,.5);
      const el=B['elbow'+s],eh=B['elbowH'+s];if(el&&eh)eh.quaternion.identity().slerp(el.quaternion,.5);
      const lg=B['leg'+s],ts=B['tass'+s];if(lg&&ts){const dl=TKC_V.set(0,-1,0).applyQuaternion(lg.quaternion);const pitch=Math.atan2(dl.z,-dl.y),roll=Math.atan2(dl.x,-dl.y);
        ts.quaternion.setFromAxisAngle(TKG_Z,roll*.6).multiply(TKC_Q.setFromAxisAngle(TKG_X,-pitch*(pitch>0?.85:.18)))}}}
  /* feet on uneven ground: each foot is lifted or lowered by the terrain height under it (relative to the body's
     own ground point), the hips drop for the lower foot, a two-bone solve keeps the knee bending the same way */
  footIK(mesh,dt,on){const B=this.B;if(typeof gY!=='function'||!B.legL||!B.footL)return;const sc=this.sc;
    mesh.updateMatrixWorld(true);const base=gY(mesh.position.x,mesh.position.z);
    const want={};for(const s of 'LR'){const f=B['foot'+s];f.getWorldPosition(TKC_V);const lift=(TKC_V.y-mesh.position.y)/sc;
      // only feet that are on (or near) the ground follow it
      const k=on?Math.max(0,1-Math.max(0,lift-.12)/.12):0;want[s]=Math.max(-.30,Math.min(.30,(gY(TKC_V.x,TKC_V.z)-base)/sc))*k}
    for(const s of 'LR')this.footOff[s]=tkgDamp(this.footOff[s],want[s],14,dt);
    const drop=Math.min(0,this.footOff.L,this.footOff.R);this.hipDrop=tkgDamp(this.hipDrop,drop,10,dt);
    if(Math.abs(this.hipDrop)>1e-4&&B.hips){B.hips.position.y+=this.hipDrop*(B.hips.parent?1:1)}
    mesh.updateMatrixWorld(true);
    for(const s of 'LR'){const off=this.footOff[s]-this.hipDrop;if(Math.abs(off)<1e-4)continue;
      const L=B['leg'+s],K=B['knee'+s],F=B['foot'+s];const h=L.getWorldPosition(new THREE.Vector3()),k=K.getWorldPosition(new THREE.Vector3()),f=F.getWorldPosition(new THREE.Vector3());
      const t=f.clone();t.y+=off*sc;const l1=h.distanceTo(k),l2=k.distanceTo(f);const d=t.clone().sub(h),Ld=Math.min(d.length(),(l1+l2)*.999),dn=d.normalize();
      const a=(l1*l1-l2*l2+Ld*Ld)/(2*Ld),hh=Math.sqrt(Math.max(0,l1*l1-a*a));const pole=k.clone().sub(h);pole.addScaledVector(dn,-pole.dot(dn));if(pole.lengthSq()<1e-9)continue;pole.normalize();
      const k2=h.clone().addScaledVector(dn,a).addScaledVector(pole,hh),f2=h.clone().addScaledVector(dn,Ld);
      tkgAimBone(L,k.clone().sub(h),k2.clone().sub(h));K.updateWorldMatrix(true,false);
      const kk=K.getWorldPosition(new THREE.Vector3()),ff=F.getWorldPosition(new THREE.Vector3());tkgAimBone(K,ff.sub(kk),f2.clone().sub(kk));
      // keep the sole level with the ground it now stands on
      F.updateWorldMatrix(true,false)}}
  collectMats(){if(this.mats)return this.mats;const L=[];this.inst.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m&&m.emissive)L.push(m)})});return this.mats=L}
  flash(col,dur){this.flashT=Math.max(this.flashT,dur||.08);this.flashCol=new THREE.Color(col);this.flashDur=dur||.08;
    for(const m of this.collectMats()){if(!m.userData._fe){m.userData._fe=m.emissive.clone();m.userData._fi=m.emissiveIntensity}}}
  flashStep(dt){if(this.flashT<=0)return;this.flashT-=dt;const k=Math.max(0,this.flashT/this.flashDur);
    for(const m of this.collectMats()){const e0=m.userData._fe;if(!e0)continue;if(this.flashT<=0){m.emissive.copy(e0);m.emissiveIntensity=m.userData._fi;m.userData._fe=null}else{m.emissive.copy(e0).lerp(this.flashCol,.85*k);m.emissiveIntensity=Math.max(m.userData._fi,.9*k)}}}
  clip(n){return this.C[n]}
  /* ---- main update: called after the old rig code ran (state, effects), it decides and writes the pose */
  update(mesh,o,dt){dt=Math.min(Math.max(dt||0,0),.05);this.t+=dt;const u=mesh.userData,s2=u.s2||{},ow=typeof r2Owner==='function'?r2Owner(mesh):null;
    const spd=s2.spd||0,moving=(o&&o.moving&&spd>.35)||false;
    /* ---------------- locomotion phase (distance driven, so the feet stay planted) */
    const wall=ow&&ow.buff&&ow.buff.wall>0;
    const wRun=wall?0:THREE.MathUtils.smoothstep(spd,2.2,4.2);
    const cyc=wall?TKG_MOVE.wallwalk:THREE.MathUtils.lerp(TKG_MOVE.walk,TKG_MOVE.run,wRun);
    const vx=s2.vx||0,vz=s2.vz||0,vis=(s2.yaw!=null?s2.yaw:mesh.rotation.y);
    let ma=spd>.3?angD(Math.atan2(vx,vz),vis):0,dir=1;if(Math.abs(ma)>1.85){ma=angD(ma,Math.PI);dir=-1}
    this.dirS=tkgDamp(this.dirS,dir,10,dt);this.hyaw=tkgDamp(this.hyaw,moving?THREE.MathUtils.clamp(ma,-1.25,1.25):0,8,dt);
    const adv=spd*dt/cyc*(dir<0?-1:1);let np=this.ph+(moving?adv:0);while(np>=1){np-=1;this.cyc++}while(np<0){np+=1;this.cyc--}this.ph=np;
    if(s2&&moving)s2.ph=(this.cyc+this.ph)*Math.PI*2;
    /* ---------------- events: attacks, skills */
    const strike=(o&&o.strike)||0;if(strike>.55&&strike>this.prevStrike+.25){if(this.t-this.lastAtk>1.25)this.combo=0;this.act={n:['atk1','atk2','atk3'][this.combo%3],t:0};this.combo++;this.lastAtk=this.t}this.prevStrike=strike;
    const spin=ow&&ow.spin>0;if(spin&&!this.prevSpin){this.spinT=0}if(spin)this.spinT+=dt;if(!spin&&this.prevSpin)this.spinOut=0;else this.spinOut+=dt;this.prevSpin=spin;
    const dash=!!(ow&&ow.dash&&ow.dash.roll);if(dash&&!this.prevDash)this.dashT=0;if(dash)this.dashT+=dt;if(!dash&&this.prevDash)this.dashOut=0;else this.dashOut+=dt;this.prevDash=dash;
    if(wall&&!this.prevWall)this.wallT=0;if(wall)this.wallT+=dt;this.prevWall=wall;
    const slam=ow&&ow.ch&&ow.ch.type==='slam'?ow.ch:null;
    const vic=(o&&o.victory)||0;if(vic>0)this.vicT+=dt;else this.vicT=0;
    this.hitW=tkgDamp(this.hitW,(o&&o.hit)||0,22,dt);
    /* turning on the spot: a re-planting step when the facing swings while standing */
    const turnRate=s2.turn||0;if(!moving&&!slam&&!spin&&!dash&&Math.abs(turnRate)>3.2&&this.turnT>.42)this.turnT=0;this.turnT+=dt;
    /* ---------------- build the blend lists */
    const P=this.pose;for(const k in P){const e=P[k];e.qw=0;e.pw=0;e.sw=0}
    const L=[],U=[];const lo=(n,t,w)=>{if(w>.001&&this.C[n])L.push([n,t,w])},up=(n,t,w)=>{if(w>.001&&this.C[n])U.push([n,t,w])};
    let full=null;
    if(slam)full=['slam',slam.t||0];
    else if(spin){full=this.spinT<this.clip('spinin').dur?['spinin',this.spinT]:['spin',(((ow.spinMax||.45)-ow.spin)%.45)/.45*this.clip('spin').dur]}
    else if(dash)full=['dash',Math.min(this.dashT,this.clip('dash').dur)];
    else if(vic>0)full=['victory',this.vicT];
    if(full){lo(full[0],full[1],1);up(full[0],full[1],1)}
    else{
      /* lower body */
      const locoT=n=>this.ph*this.clip(n).dur;
      const kMove=THREE.MathUtils.clamp(s2.mv!=null?s2.mv:(moving?1:0),0,1);
      if(wall){lo('wallwalk',locoT('wallwalk'),kMove);lo('wall',this.t%this.clip('wall').dur,1-kMove)}
      else{lo('run',locoT('run'),kMove*wRun);lo('walk',locoT('walk'),kMove*(1-wRun));
        const idleW=1-kMove;if(this.turnT<this.clip('turn').dur)lo('turn',this.turnT,idleW);else lo('idle',this.t%this.clip('idle').dur,idleW)}
      /* upper body: locomotion arms, then actions on top */
      if(wall){const wi=this.clip('wallin');if(this.wallT<wi.dur)up('wallin',this.wallT,1);else up('wall',this.t%this.clip('wall').dur,1)}
      else{up('run',locoT('run'),kMove*wRun);up('walk',locoT('walk'),kMove*(1-wRun));up('idle',this.t%this.clip('idle').dur,1-kMove)}
      /* after a spin / a charge: the recovery plays over everything */
      if(this.spinOut<this.clip('spinout').dur){const w=1-THREE.MathUtils.smoothstep(this.spinOut,this.clip('spinout').dur*.6,this.clip('spinout').dur);lo('spinout',this.spinOut,w*(1-kMove*.7));up('spinout',this.spinOut,w*2)}
      if(this.dashOut<this.clip('dashout').dur){const w=1-THREE.MathUtils.smoothstep(this.dashOut,this.clip('dashout').dur*.5,this.clip('dashout').dur);lo('dashout',this.dashOut,w*(1-kMove*.6));up('dashout',this.dashOut,w*2)}
      if(this.act){this.act.t+=dt;const c=this.clip(this.act.n);const t=this.act.t,d=c.dur;if(t>=d)this.act=null;else{const w=Math.min(1,t/.04)*(1-THREE.MathUtils.smoothstep(t,d*.72,d));up(this.act.n,t,w*3);
        /* a planted swing also takes the hips a little when standing */
        lo(this.act.n,t,w*(1-kMove)*.6)}}
      if(this.hitW>.02)up('hit',.09,this.hitW*1.6)}
    for(const [n,t,w] of L)this.C[n].sample(t,P,tkgLow,w);
    for(const [n,t,w] of U)this.C[n].sample(t,P,tkgUp,w);
    this.write(P);
    /* ---------------- procedural layer: facing lag, strafing hips, lean, bank, cloth */
    const B=this.B;
    if(B.body){const yl=s2.yaw!=null?angD(s2.yaw,mesh.rotation.y):0;const acc=s2.acc||0;
      this.lean=tkgDamp(this.lean,(full?0:THREE.MathUtils.clamp(acc*.010,-.08,.10)),6,dt);this.bank=tkgDamp(this.bank,full?0:THREE.MathUtils.clamp(-turnRate*spd*.010,-.16,.16),6,dt);
      TKG_E.set(this.lean,yl,this.bank,'YXZ');B.body.quaternion.setFromEuler(TKG_E);B.body.position.copy(this.rest.body.p)}
    if(!full&&B.hips&&Math.abs(this.hyaw)>.002){const h=this.hyaw;TKG_Q.setFromAxisAngle(TKG_Y,h);B.hips.quaternion.premultiply(TKG_Q);
      if(B.spine){TKG_Q.setFromAxisAngle(TKG_Y,-h*.62);B.spine.quaternion.premultiply(TKG_Q)}if(B.chest){TKG_Q.setFromAxisAngle(TKG_Y,-h*.38);B.chest.quaternion.premultiply(TKG_Q)}}
    this.sc=mesh.scale.x*(this.inst.scale.x||1);
    this.footIK(mesh,dt,!full&&!slam&&!(ow&&ow.y>.05));
    this.helpers();
    this.clothTick(mesh,s2,dt);
    this.flashStep(dt);
    this.save()}
  write(P){for(const n in P){const o=this.B[n],e=P[n];if(!o)continue;const r=this.rest[n];
      if(e.qw>0)o.quaternion.copy(e.q).normalize();if(e.pw>0)o.position.copy(e.p);else if(r)o.position.copy(r.p);if(e.sw>0)o.scale.copy(e.s);else if(r)o.scale.copy(r.s)}}
  clothTick(mesh,s2,dt){if(!this.cloths.length)return;mesh.updateMatrixWorld(true);const cols=this.colliders();
    const yaw=mesh.rotation.y,t=this.t;const wind=TKC_V3.set(Math.sin(t*.7)*.8+Math.sin(t*2.3)*.3,0,Math.cos(t*.5)*.6);
    const ground=x=>(typeof gY==='function'?gY(x.x,x.z):mesh.position.y);
    for(const c of this.cloths){c.step(dt,cols,ground,wind);c.apply()}}
  save(){const S=this.saved||(this.saved={});for(const n in this.B){const o=this.B[n];let e=S[n];if(!e)e=S[n]={p:new THREE.Vector3(),q:new THREE.Quaternion(),s:new THREE.Vector3()};e.p.copy(o.position);e.q.copy(o.quaternion);e.s.copy(o.scale)}}
  reapply(){const S=this.saved;if(!S)return;for(const n in S){const o=this.B[n],e=S[n];o.position.copy(e.p);o.quaternion.copy(e.q);o.scale.copy(e.s)}}
  death(T){const P=this.pose;for(const k in P){const e=P[k];e.qw=0;e.pw=0;e.sw=0}const c=this.clip('death');c.sample(T,P,null,1);this.write(P);
    const B=this.B;if(B.body){B.body.quaternion.identity();B.body.position.copy(this.rest.body.p)}this.sc=this.g.scale.x*(this.inst.scale.x||1);this.helpers();this.clothTick(this.g,{},.016);this.save()}
}

/* ---------- build: the Blender tank when it is loaded, the previous model otherwise */
function tkgBuild(){const inst=THREE.SkeletonUtils.clone(TKG.tmpl);const g=new THREE.Group();g.rotation.order='YXZ';g.add(inst);
  const ctl=new TkgCtl(g,inst),B=ctl.B,u=g.userData;
  Object.assign(u,{rig2:1,cls:'tank',style:'tank',gl:ctl,follow:[],body:B.body,hips:B.hips,spine:B.spine,chest:B.chest,neck:B.neck,head:B.head,torso:B.spine,
    legL:B.legL,legR:B.legR,kneeL:B.kneeL,kneeR:B.kneeR,footL:B.footL,footR:B.footR,armL:B.armL,armR:B.armR,elbowL:B.elbowL,elbowR:B.elbowR,handL:B.handL,handR:B.handR,
    weapon:B.weapon,shield:B.shield,shieldIn:B.shieldIn||B.shield,dims:{hip:1.08,spine:.16,chest:.26,neck:.35,head:.12,legX:.115,thigh:.465,shin:.475,shX:.245,shY:.29,upper:.335,fore:.30,legLen:.94}});
  /* each instance owns its materials (the shield tints per tank) */
  inst.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();o.userData.outl=1}});
  g.updateMatrixWorld(true);return g}
if(typeof CLASSES!=='undefined'&&CLASSES.tank){const _tb=CLASSES.tank.build;CLASSES.tank.build=function(){if(TKG.ready&&!window.TKG_OFF){try{return tkgBuild()}catch(e){console.error('tank glb',e)}}return _tb.apply(this,arguments)}}

/* ---------- hooks: pose after the old rig code, keep it through the late writers, death */
if(typeof anim2==='function'){const _a2=anim2;anim2=function(mesh,o,dt){const u=mesh&&mesh.userData;if(u&&u.gl){try{_a2(mesh,o,dt)}catch(e){}try{u.gl.update(mesh,o||{},dt)}catch(e){console.error(e)}return}return _a2(mesh,o,dt)}}
if(typeof r2Apply==='function'){const _ra=r2Apply;r2Apply=function(mesh,u,s2){if(u&&u.gl){u.gl.reapply();return}return _ra(mesh,u,s2)}}
{const _up=update;update=function(dt){_up(dt);try{if(P&&P.mesh&&P.mesh.userData.gl){const g=P.mesh.userData.gl;
    if(P.dead&&P.deathT!=null){g.death(P.deathT);P.mesh.rotation.x=0;P.mesh.rotation.z=0;P.mesh.position.y=gY(P.x,P.z)-Math.max(0,P.deathT-1.8)*.35}
    else g.reapply()}}catch(e){}}}

/* hit flashes swap materials for a plain Lambert one: skinned meshes would drop to their bind pose, so the tank glows instead */
if(typeof flashObj==='function'){const _fo=flashObj;flashObj=function(holder,mesh,col=0xffffff,dur=.07){const u=mesh&&mesh.userData;if(u&&u.gl){u.gl.flash(col,dur);return}return _fo(holder,mesh,col,dur)}}
/* after-images: a plain copy of a skinned mesh shows the bind pose, so the tank's ghosts are skinned copies driven by
   a frozen snapshot of the bones taken when each ghost is left behind (same colour and fade as everyone else's) */
if(typeof askGhostPool==='function'){const _gp=askGhostPool;askGhostPool=function(mesh){const u=mesh.userData;if(!(u&&(u.gl||u.hg||u.bg)))return _gp(mesh);if(u._gh)return u._gh;mesh.updateMatrixWorld(true);
  const vis=c=>{if(c.userData.bglHidden)return false;for(let p=c;p&&p!==mesh;p=p.parent)if(!p.visible)return false;return true};
  const src=[];mesh.traverse(c=>{if(c.isMesh&&c.geometry&&c.material&&!c.userData.isOutline&&vis(c)&&!(c.material.blending===THREE.AdditiveBlending))src.push(c)});
  const L=[];for(let i=0;i<3;i++){const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
    const matS=new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});matS.skinning=true;matS.color=mat.color;
    Object.defineProperty(matS,'opacity',{get(){return mat.opacity},set(v){},configurable:true});
    const dum=new Map(),dummy=b=>{let d=dum.get(b);if(!d){d=new THREE.Object3D();d.matrixAutoUpdate=false;d.matrixWorld.copy(b.matrixWorld);dum.set(b,d)}return d};
    const ms=src.map(s=>{let m;if(s.isSkinnedMesh&&s.skeleton){m=new THREE.SkinnedMesh(s.geometry,matS);m.bind(new THREE.Skeleton(s.skeleton.bones.map(dummy),s.skeleton.boneInverses),s.bindMatrix)}else m=new THREE.Mesh(s.geometry,mat);
      m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=4;g.add(m);return m});g.visible=false;scene.add(g);L.push({g,mat,matS,ms,dum,t:0,life:1})}
  ASK.ghosts.add(mesh);return u._gh={src,L,i:0,skin:true}}}
if(typeof askGhost==='function'){const _ag=askGhost;askGhost=function(mesh){const u=mesh&&mesh.userData,i0=u&&u._gh?u._gh.i:0;const r=_ag.apply(this,arguments);const G=u&&(u.gl||u.hg||u.bg)&&u._gh;
  if(G&&G.skin&&G.i!==i0){const e=G.L[(G.i-1)%G.L.length];e.dum.forEach((d,b)=>d.matrixWorld.copy(b.matrixWorld))}return r}}
