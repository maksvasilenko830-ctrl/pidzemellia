/* =====================================================================
   HANDS (2.6). A two-bone IK for the hero rig that runs after the pose is written (r2Follow), so every
   animation, skill pose and effect stays as it was and only the hands are moved to what they hold.
   · ARCHER — a new recurve bow in the left palm: vertical with a slight cant, belly toward the target.
     The string runs to the drawing hand, the limbs flex with the draw, the nocked arrow lies on the line
     from the string to the grip; after a shot the string snaps forward and quivers.
   · MATTER MAGE — a small black hole (dark core, glowing horizon, spinning accretion disk) floats between
     the palms, which hold it from both sides; while casting it follows the hands and swells.
   Visual only: damage, timings, ranges and hitboxes are untouched.
   ===================================================================== */
const HIK={a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),d:new THREE.Vector3(),e:new THREE.Vector3(),f:new THREE.Vector3(),
  g:new THREE.Vector3(),h:new THREE.Vector3(),q:new THREE.Quaternion(),pq:new THREE.Quaternion(),wq:new THREE.Quaternion(),
  m:new THREE.Matrix4(),m2:new THREE.Matrix4(),UP:new THREE.Vector3(0,1,0),mat:{},t:0};

/* rotate object o by the world-space rotation q, keeping its parent */
function hikRotWorld(o,q){o.parent.getWorldQuaternion(HIK.pq);o.getWorldQuaternion(HIK.wq);HIK.wq.premultiply(q);o.quaternion.copy(HIK.pq.invert().multiply(HIK.wq));o.updateMatrixWorld(true)}

/* shoulder → elbow (hinge on local x, bending negative like the rig's own poses) → hand, reaching T;
   the elbow is turned toward the world direction `pole` */
function hikSolve(arm,elbow,hand,T,pole){
  const S=arm.getWorldPosition(HIK.a).clone(),E=elbow.getWorldPosition(HIK.b),H=hand.getWorldPosition(HIK.c);
  const a=S.distanceTo(E),b=E.distanceTo(H);if(a<1e-4||b<1e-4)return 0;
  const want=S.distanceTo(T),d=Math.min(Math.max(want,Math.abs(a-b)+1e-3),(a+b)*.996);
  const inner=Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1));
  elbow.rotation.set(-(Math.PI-inner),0,0);arm.updateMatrixWorld(true);
  hand.getWorldPosition(H);const v1=HIK.d.subVectors(H,S).normalize(),v2=HIK.e.subVectors(T,S).normalize();
  HIK.q.setFromUnitVectors(v1,v2);hikRotWorld(arm,HIK.q);
  elbow.getWorldPosition(E);const e=HIK.f.subVectors(E,S);e.addScaledVector(v2,-e.dot(v2));const p=HIK.g.copy(pole);p.addScaledVector(v2,-p.dot(v2));
  if(e.lengthSq()>1e-9&&p.lengthSq()>1e-9){e.normalize();p.normalize();let ang=Math.acos(clamp(e.dot(p),-1,1));if(HIK.h.crossVectors(e,p).dot(v2)<0)ang=-ang;HIK.q.setFromAxisAngle(v2,ang);hikRotWorld(arm,HIK.q)}
  return want/(a+b)}

/* blend an IK result with the animated pose: w=0 keeps the animation, w=1 the solved arm */
function hikBlend(arm,elbow,q0a,q0e,w){if(w>=.999)return;arm.quaternion.slerpQuaternions(q0a,arm.quaternion.clone(),w);elbow.quaternion.slerpQuaternions(q0e,elbow.quaternion.clone(),w);arm.updateMatrixWorld(true)}
function hikSide(mesh,u,s,T,pole,w){const arm=u['arm'+s],el=u['elbow'+s],hd=u['hand'+s];if(!arm||!el||!hd||w<.01)return;
  const q0a=arm.quaternion.clone(),q0e=el.quaternion.clone();hikSolve(arm,el,hd,T,pole);hikBlend(arm,el,q0a,q0e,w)}
function hikPalm(u,s,out){const hd=u['hand'+s],el=u['elbow'+s];hd.getWorldPosition(out);const fd=HIK.h.copy(out).sub(el.getWorldPosition(HIK.g)).normalize();return out.addScaledVector(fd,.075*hikScale(u))}
function hikScale(u){return u._hikS||1}
function hikDt(u){const n=HIK.t,l=u._hikLT==null?n:u._hikLT;u._hikLT=n;return clamp(n-l,0,.1)}
/* world placement → local transform under the hero root */
function hikPlace(mesh,obj,pos,X,Y,Z){mesh.updateMatrixWorld(true);HIK.m.makeBasis(X,Y,Z);HIK.m.setPosition(pos);HIK.m2.copy(mesh.matrixWorld).invert().multiply(HIK.m);
  HIK.m2.decompose(obj.position,obj.quaternion,HIK.a);obj.scale.setScalar(1)}
function hikFwd(mesh,ow,out){if(ow&&ow===P&&typeof aimDir==='function'&&(P.cls==='archer')){const a=aimDir();if(a&&(a.x||a.z))return out.set(a.x,0,a.z).normalize()}
  const r=mesh.rotation.y;return out.set(Math.sin(r),0,Math.cos(r))}

/* ---------------------------- the bow ---------------------------- */
/* local frame: grip at the origin, limbs along y, belly (back of the bow) toward +z, string behind at -z */
const HIK_BOW={tipY:.655,tipZ:-.165,piv:.12,pivZ:-.012};
function hikBowBuild(mesh,u){
  const g=new THREE.Group();g.name='hikBow';g.userData.hv=1;
  const wood=hmMat('wood',0x4a2a16),wood2=hmMat('wood',0x8a5a2e),horn=hmMat('bone',0xe8dcc0),gold=hmMat('gold',0xc9973c),lea=hmMat('leather',0x3a2214);
  /* riser: carved grip with an arrow shelf, gold fittings at both ends */
  hvM(g,hvLimb(.26,.026,.026,1,.5,10,.75),wood,0,-.13,.0);
  hvM(g,box(.03,.05,.05),wood,0,.075,.012,0,0,0);hvM(g,box(.016,.012,.03),wood2,.012,.05,-.002,0,0,0,{ink:false});
  for(let k=0;k<5;k++)hvM(g,hvBand(.03,.032,.012,.006,12,'bwg'),lea,0,-.07+k*.022,.003,0,0,0,{ink:false,shadow:false});
  for(const s of [-1,1]){hvM(g,hvBand(.031,.031,.014,.006,12,'bwf'),gold,0,s*.125,-.006,0,0,0,{ink:false,shadow:false})}
  /* limbs: laminated (dark back, light belly strip), recurved horn tips with string nocks */
  const prof=[[0,0,0],[0,.1,-.02],[0,.22,-.058],[0,.34,-.11],[0,.44,-.152],[0,.5,-.168],[0,.535,-.162],[0,.56,-.14]];
  const limbs=[];
  for(const s of [1,-1]){const L=new THREE.Group();L.position.set(0,s*HIK_BOW.piv,HIK_BOW.pivZ);g.add(L);limbs.push(L);
    const pts=prof.map(p=>[0,s*p[1],p[2]]);
    hvM(L,hvTubeG('bwl'+s,pts,t=>lerp(.02,.009,t),8,40,.42),wood,0,0,0);
    hvM(L,hvTubeG('bwb'+s,pts.map(p=>[0,p[1]*.98,p[2]+.012]).slice(0,6),t=>lerp(.011,.006,t),6,28,.4),wood2,0,0,0,0,0,0,{ink:false});
    hvM(L,hvTubeG('bwh'+s,pts.slice(5),t=>lerp(.011,.006,t),6,12,.6),horn,0,0,0,0,0,0,{ink:false});
    hvM(L,sph(.012,8),gold,0,s*.53,-.166,0,0,0,{ink:false,shadow:false})}
  /* string: two straight runs, tip → nock point → tip */
  const smat=new THREE.MeshStandardMaterial({color:0xefe6cc,roughness:.6,metalness:0});
  const sg=new THREE.CylinderGeometry(.0032,.0032,1,5,1);sg.translate(0,.5,0);
  const sA=new THREE.Mesh(sg,smat),sB=new THREE.Mesh(sg,smat);sA.userData.hv=1;sB.userData.hv=1;g.add(sA,sB);
  /* serving at the nock point */
  const srv=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.05,6),new THREE.MeshStandardMaterial({color:0x2a2a2a,roughness:.5}));srv.userData.hv=1;g.add(srv);
  mesh.add(g);
  const B={g,limbs,sA,sB,srv,st:{lastCd:0,snap:9,draw:0,w:0},tipT:new THREE.Vector3(),tipB:new THREE.Vector3(),nk:new THREE.Vector3()};
  u._hikBow=B;u.hikBow=g;return B}
function hikTip(B,s,phi,out){/* tip of the limb s (+1 top, -1 bottom) after flexing by phi */
  const r=HIK_BOW;const y=s*(r.tipY-r.piv),z=r.tipZ-r.pivZ,a=-s*phi,c=Math.cos(a),sn=Math.sin(a);
  return out.set(0,s*r.piv+(y*c-z*sn),r.pivZ+(y*sn+z*c))}
function hikString(seg,A,Bp){const d=HIK.d.subVectors(Bp,A),L=d.length();seg.position.copy(A);seg.scale.set(1,Math.max(1e-3,L),1);seg.quaternion.setFromUnitVectors(HIK.UP,d.divideScalar(L||1))}

function hikArcher(mesh,u,ow,dt){
  if(!u.armL||!u.handR||!u.head)return;const B=u._hikBow||hikBowBuild(mesh,u);const st=B.st;
  if(u.weapon&&u.weapon.visible)u.weapon.visible=false;
  const s2=u.s2||{},sc=hikScale(u),dead=ow&&ow.dead;
  /* how much the bow is up: the basic-attack pose, or a bow skill (not the evasive dance) */
  const skW=s2.sk&&s2.sk.i!==2?(s2.wk||0):0,w=dead?0:clamp(Math.max(s2.wa||0,skW),0,1);
  st.w=_damp(st.w,w,w>st.w?18:8,dt);const W=st.w;
  /* draw: the string comes back over the attack cooldown and snaps at the release */
  const cd=ow&&ow.atkCd!=null?ow.atkCd:0,full=Math.max(.2,(ow&&ow.cd)||.6);
  if(cd>st.lastCd+.05){st.snap=0;st.draw=0}st.lastCd=cd;st.snap+=dt;
  let draw=skW>.3?.95:clamp(1-cd/full,0,1);if(st.snap<.08)draw=0;
  st.draw=draw>st.draw?_damp(st.draw,draw,10,dt):draw;
  const A=hikFwd(mesh,ow,new THREE.Vector3()),UP=HIK.UP,R=new THREE.Vector3().crossVectors(A,UP).normalize();
  /* anchor at the right cheek, bow arm straight toward the target */
  const head=u.head.getWorldPosition(new THREE.Vector3());
  /* the rig's L arm is the character's right: she holds the bow in it and draws with the other hand to her left cheek */
  const Sd=R.clone().multiplyScalar(-1);
  const K=head.clone().addScaledVector(UP,.02*sc).addScaledVector(Sd,.075*sc).addScaledVector(A,.05*sc);
  if(W>.01){
    hikSide(mesh,u,'L',K.clone().addScaledVector(A,.7*sc),new THREE.Vector3().copy(UP).multiplyScalar(-1).addScaledVector(R,.35),W)}
  const G=hikPalm(u,'L',new THREE.Vector3());
  /* bow orientation: aiming — up with a small cant, belly toward the target; carried — top leaning forward */
  const Ad=new THREE.Vector3().subVectors(G,K);const dl=Ad.length();Ad.normalize();
  const Aim=new THREE.Vector3().copy(A).lerp(Ad,.75).normalize();
  const Ua=new THREE.Vector3().copy(UP).addScaledVector(Sd,.14).normalize();
  const Uc=new THREE.Vector3().copy(UP).addScaledVector(A,.55).addScaledVector(R,.12).normalize();
  const U=Uc.lerp(Ua,W).normalize();
  const Fz=new THREE.Vector3().copy(A).lerp(Aim,W);Fz.addScaledVector(U,-Fz.dot(U)).normalize();
  const X=new THREE.Vector3().crossVectors(U,Fz).normalize();
  hikPlace(mesh,B.g,G,X,U,Fz);B.g.scale.setScalar(1);
  /* nock point: brace height at rest, back to the cheek at full draw */
  const brace=-HIK_BOW.tipZ*sc,dmax=Math.max(brace+.05,dl);
  const pull=W*st.draw,N=G.clone().addScaledVector(Aim,-(brace+(dmax-brace)*pull));
  if(W>.01){/* drawing hand: wrist a little behind and below the nock, elbow back and out */
    const T=N.clone().addScaledVector(Aim,-.06*sc).addScaledVector(UP,-.035*sc).addScaledVector(Sd,.01*sc);
    hikSide(mesh,u,'R',T,new THREE.Vector3().copy(Aim).multiplyScalar(-1).addScaledVector(Sd,.55).addScaledVector(UP,.25),W)}
  /* limbs flex, string follows the nock point (with a quiver after the release) */
  const phi=.2*pull;B.limbs[0].rotation.x=-phi;B.limbs[1].rotation.x=phi;
  hikTip(B,1,phi,B.tipT);hikTip(B,-1,phi,B.tipB);
  mesh.updateMatrixWorld(true);B.g.updateMatrixWorld(true);
  const nl=B.g.worldToLocal(N.clone());
  const rest=(B.tipT.z+B.tipB.z)/2;if(pull<.02){nl.set(0,(B.tipT.y+B.tipB.y)/2,rest)}
  if(st.snap<.35){const k=st.snap;nl.z=rest+Math.sin(k*70)*.022*Math.exp(-k*12);nl.x=0;nl.y=(B.tipT.y+B.tipB.y)/2}
  B.nk.copy(nl);hikString(B.sA,B.tipT,nl);hikString(B.sB,B.tipB,nl);B.srv.position.copy(nl);B.srv.rotation.set(0,0,0);
  /* the arrow (u.nock keeps its visibility and tint logic): nock on the string, along the aim through the grip */
  if(u.nock){const nw=B.g.localToWorld(nl.clone());const dir=new THREE.Vector3().subVectors(G,nw);if(dir.lengthSq()<1e-6)dir.copy(Aim);dir.normalize();
    const ax=new THREE.Vector3().copy(U);ax.addScaledVector(dir,-ax.dot(dir)).normalize();const az=new THREE.Vector3().crossVectors(ax,dir).normalize();
    const pos=nw.clone().addScaledVector(dir,.08*sc);
    const par=u.nock.parent;if(par){par.updateMatrixWorld(true);const ws=mesh.getWorldScale(HIK.c);HIK.m.makeBasis(ax,dir,az).scale(ws);HIK.m.setPosition(pos);
      HIK.m2.copy(par.matrixWorld).invert().multiply(HIK.m);HIK.m2.decompose(u.nock.position,u.nock.quaternion,u.nock.scale)}}
}

/* ---------------------------- the black hole ---------------------------- */
function hikOrbMats(){if(HIK.mat.orb)return HIK.mat;
  HIK.mat.core=new THREE.MeshBasicMaterial({color:0x000000});
  HIK.mat.rim=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0}},
    vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform float t;varying vec3 vN;varying vec3 vV;void main(){float f=1.-abs(dot(vN,vV));float r=pow(f,2.2);vec3 c=mix(vec3(.88,.29,.69),vec3(.25,.94,.88),.5+.5*sin(t*2.+vN.y*4.));gl_FragColor=vec4(c*r*1.6,r);}'});
  HIK.mat.disk=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:{value:0}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t;varying vec2 vU;void main(){vec2 p=vU*2.-1.;float r=length(p);if(r>1.||r<.42)discard;float a=atan(p.y,p.x);float k=(r-.42)/.58;float s=.55+.45*sin(a*7.-t*9.+k*14.);float i=pow(1.-k,1.8)*s;vec3 c=mix(vec3(1.,.92,1.),mix(vec3(.88,.29,.69),vec3(.25,.94,.88),k),smoothstep(0.,.5,k));gl_FragColor=vec4(c*i*1.4,i);}'});
  HIK.mat.halo=new THREE.SpriteMaterial({color:0xb060ff,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending,
    map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const gr=x.createRadialGradient(32,32,6,32,32,32);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.35,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t})()});
  HIK.mat.orb=1;return HIK.mat}
function hikOrbBuild(mesh,u){const M=hikOrbMats();const g=new THREE.Group();g.name='hikOrb';g.userData.hv=1;
  const core=new THREE.Mesh(new THREE.SphereGeometry(.074,20,14),M.core);const rim=new THREE.Mesh(new THREE.SphereGeometry(.095,20,14),M.rim);
  const disk=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),M.disk);disk.rotation.x=-Math.PI/2+.5;
  const halo=new THREE.Sprite(M.halo);halo.scale.setScalar(.5);
  [core,rim,disk,halo].forEach(o=>{o.userData.hv=1;o.userData.outl=1;o.castShadow=false;o.renderOrder=4});
  const spin=new THREE.Group();spin.add(disk);g.add(core,rim,spin,halo);mesh.add(g);
  const O={g,core,rim,disk,spin,halo,st:{w:1,pT:0}};u._hikOrb=O;u.hikOrb=g;return O}
function hikMatter(mesh,u,ow,dt){if(!u.armL||!u.chest)return;const O=u._hikOrb||hikOrbBuild(mesh,u),st=O.st,s2=u.s2||{},sc=hikScale(u);
  const dead=ow&&ow.dead,cast=clamp(Math.max(s2.wa||0,s2.wk||0),0,1);const hold=dead?0:1-cast;st.w=_damp(st.w,hold,hold>st.w?8:16,dt);
  O.g.visible=!dead;if(dead)return;
  const F=hikFwd(mesh,ow,new THREE.Vector3()),UP=HIK.UP,R=new THREE.Vector3().crossVectors(F,UP).normalize();
  const ch=u.chest.getWorldPosition(new THREE.Vector3()),mv=s2.mv||0,t=(s2.t||HIK.t);
  const C=ch.clone().addScaledVector(F,.36*sc).addScaledVector(UP,(-.11+.04*mv+Math.sin(t*2.3)*.012)*sc);
  if(st.w>.01){
    /* rig L = the character's right arm */
    hikSide(mesh,u,'L',C.clone().addScaledVector(R,.14*sc).addScaledVector(UP,-.01*sc),new THREE.Vector3().copy(UP).multiplyScalar(-1).addScaledVector(R,.7).addScaledVector(F,-.25),st.w);
    hikSide(mesh,u,'R',C.clone().addScaledVector(R,-.14*sc).addScaledVector(UP,-.01*sc),new THREE.Vector3().copy(UP).multiplyScalar(-1).addScaledVector(R,-.7).addScaledVector(F,-.25),st.w)}
  const pl=hikPalm(u,'L',new THREE.Vector3()),pr=hikPalm(u,'R',new THREE.Vector3());const mid=pl.add(pr).multiplyScalar(.5).addScaledVector(F,.07*sc);
  const pos=C.lerp(mid,1-st.w);
  const X=new THREE.Vector3().copy(R),Y=new THREE.Vector3().copy(UP),Z=new THREE.Vector3().copy(F);hikPlace(mesh,O.g,pos,X,Y,Z);
  const k=1+cast*.4+Math.sin(t*5.1)*.04;O.g.scale.setScalar(k);
  O.spin.rotation.y+=dt*(2.4+cast*5);O.disk.rotation.z+=dt*.6;
  if(typeof camera!=='undefined')O.rim.lookAt(camera.position);
  if(ow===P&&Math.random()<dt*14&&typeof emit==='function'){const a=Math.random()*TAU,r=.22*sc,x=pos.x+Math.cos(a)*r,z=pos.z+Math.sin(a)*r;
    emit(x,pos.y+rnd(-.05,.05)*sc,z,{col:Math.random()<.5?0xe04ab0:0x40f0e0,col2:0xffffff,spd:0,dx:(pos.x-x)*3.2,dz:(pos.z-z)*3.2,vy:0,life:.28,size:.1})}
}

/* the Blender body may bind after these were made: keep them like the other held props */
if(typeof HGL_KEEP!=='undefined'){HGL_KEEP.add('hikBow');HGL_KEEP.add('hikOrb')}
/* run after the pose and the props each frame */
{const _rf=r2Follow;r2Follow=function(mesh,u,ow){_rf(mesh,u,ow);if(!u||!mesh)return;const cls=u.cls||(mesh.userData&&mesh.userData.cls)||(ow&&ow.cls);
  if(cls!=='archer'&&cls!=='matter')return;u._hikS=mesh.getWorldScale(HIK.c).x;const dt=hikDt(u);
  try{if(cls==='archer')hikArcher(mesh,u,ow,dt);else hikMatter(mesh,u,ow,dt)}catch(e){if(!HIK.err){HIK.err=1;console.warn('handik',e)}}}}
{const _up=update;update=function(dt){HIK.t+=dt;return _up(dt)}}
