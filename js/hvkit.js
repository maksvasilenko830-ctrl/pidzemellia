/* =====================================================================
   HERO VISUALS 3 — real characters on the rig-2 skeleton
   ---------------------------------------------------------------------
   The old heroes were piles of boxes with flat faces, layered over again
   and again, so pieces crossed each other and hung in the air. Every hero
   is now rebuilt from one kit, part by part, each part on the bone it
   belongs to:
     body     tapered limbs that meet at rounded joints (no gaps when a
              knee or an elbow bends), a sculpted torso split at the waist
              so a twist never opens it, real hands and boots;
     head     a sculpted skull with jaw, cheekbones, brow ridge and eye
              sockets, a nose and ears, and a hand-painted face (eyes with
              iris, pupil and catch-light, lids, brows, lips, stubble,
              scars, glowing eyes for the dark ones);
     hair     a cap that follows the hairline and locks that fall from it;
              braids, ponytails and long locks swing on a chain;
     cloth    coat tails, robes and skirts are pushed by the legs, so they
              swing with the stride and never cut through a thigh; capes
              trail with speed and stay behind the back and the legs;
     armour   plates sit on the bone they cover (pauldrons on the upper
              arm, greaves on the shin), straps follow the body.
   The skeleton, the animation brain and every skill hook stay as they
   were: the old meshes are emptied (they keep their place, so effects
   anchored to them still find it) and the new parts hang on the same
   bones and anchors. Visual only. ===================================== */
const HVK={empty:geo('hv_empty',()=>new THREE.BufferGeometry()),tex:{},mat:{},V:new THREE.Vector3(),V2:new THREE.Vector3(),V3:new THREE.Vector3(),M:new THREE.Matrix4(),M2:new THREE.Matrix4(),Q:new THREE.Quaternion()};
const hvSS=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const hvHex=c=>'#'+new THREE.Color(c).getHexString();
const hvMix=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k).getHex();

/* ---------- 1. taking the old look away, putting the new one on ---------- */
/* old meshes keep their place and children but draw nothing; effect pieces (glows, sprites, points) stay */
function hvStrip(g,keep){g.traverse(c=>{if(c.userData.hv||c.userData.isOutline)return;if(keep&&keep(c))return;
  if(c.isMesh||c.isLine||c.isPoints){const M=c.material;const fx=!c.isMesh||M&&!Array.isArray(M)&&(M.blending===THREE.AdditiveBlending||(M.isMeshBasicMaterial&&M.transparent));
    if(fx&&!(keep&&keep.all))return;c.geometry=HVK.empty;c.castShadow=false;c.userData.hvHid=1;c.userData.cloth=c.userData.r2cloth=0}})}
function hvWrap(cls,fn){const C=CLASSES[cls];if(!C)return;const b=C.build;C.build=function(...a){const g=b.apply(this,a),u=g.userData;
  try{u.hvDyn=[];fn(g,u);g.updateMatrixWorld(true)}catch(e){console.error('hv '+cls,e)}return g}}
/* every new mesh: on a bone, flagged, with or without shadow and ink outline */
function hvM(par,geom,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,o={}){const m=new THREE.Mesh(geom,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);if(o.s!=null){if(typeof o.s==='number')m.scale.setScalar(o.s);else m.scale.set(o.s[0],o.s[1],o.s[2])}
  if(o.ord)m.rotation.order=o.ord;m.userData.hv=1;m.castShadow=o.shadow!==false;m.receiveShadow=false;if(o.ink===false)m.userData.outl=1;par.add(m);return m}
const hvG=(par,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(rx,ry,rz);g.userData.hv=1;par.add(g);return g};

/* ---------- 2. materials ---------- */
function hvSkin(col){const k='skin'+col;if(HVK.mat[k])return HVK.mat[k];const m=new THREE.MeshStandardMaterial({color:col,roughness:.6,metalness:0});m.userData.rim=.22;CACHED.add(m);return HVK.mat[k]=m}
function hvHairTex(){if(HVK.tex.hair)return HVK.tex.hair;const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d'),r=hmRnd(31);g.fillStyle='#c8c8c8';g.fillRect(0,0,128,256);
  for(let i=0;i<220;i++){const x=r()*128,w=.6+r()*1.8,v=r();g.strokeStyle=v<.5?`rgba(60,60,60,${.25+r()*.35})`:`rgba(255,255,255,${.18+r()*.3})`;g.lineWidth=w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+r()*10-5,90,x+r()*10-5,170,x+r()*8-4,256);g.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;CACHED.add(t);return HVK.tex.hair=t}
function hvHair(col){const k='hair'+col;if(HVK.mat[k])return HVK.mat[k];const m=new THREE.MeshStandardMaterial({color:new THREE.Color(col).multiplyScalar(1.25),map:hvHairTex(),roughness:.52,metalness:.06,side:THREE.DoubleSide});
  m.userData.rim=.3;CACHED.add(m);return HVK.mat[k]=m}
const hvMat=(kind,col,o)=>hmMat(kind,col,o);
/* the inside of a garment: back faces only, so a coat shows its lining through the opening and never through itself */
function hvLining(col,kind='silk'){const k='lin'+col+kind;if(HVK.mat[k])return HVK.mat[k];const m=hmMat(kind,col).clone();m.side=THREE.BackSide;CACHED.add(m);return HVK.mat[k]=m}
function hvLame(col,trim,o={}){const k='lame'+col+'|'+trim+'|'+(o.top?1:0);if(HVK.mat[k])return HVK.mat[k];const c=document.createElement('canvas');c.width=16;c.height=128;const g=c.getContext('2d');
  const C=new THREE.Color(col),T=new THREE.Color(trim);const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#'+C.clone().multiplyScalar(1.15).getHexString());gr.addColorStop(.85,'#'+C.getHexString());gr.addColorStop(1,'#'+C.clone().multiplyScalar(.7).getHexString());
  g.fillStyle=gr;g.fillRect(0,0,16,128);g.fillStyle='#'+T.getHexString();g.fillRect(0,116,16,12);if(o.top)g.fillRect(0,0,16,6);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,112,16,4);
  const t=new THREE.CanvasTexture(c);CACHED.add(t);const m=new THREE.MeshStandardMaterial({color:0xffffff,map:t,roughness:.38,metalness:.8,envMap:typeof ENVTEX!=='undefined'?ENVTEX:null,envMapIntensity:.8,side:THREE.DoubleSide});CACHED.add(m);return HVK.mat[k]=m}
function hvGlow(col,ei=1.6){return hmMat('glow',col,{ei})}

/* cloth with trims painted in: a gold band at the hem (v=0) and down both edges (u=0,1) of an open garment */
function hvTrimCloth(col,trim,o={}){const k='tcl'+col+'|'+trim+'|'+(o.edges?1:0)+'|'+(o.hem??1)+'|'+(o.dots?1:0);if(HVK.mat[k])return HVK.mat[k];const S=128,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  g.fillStyle=hvHex(col);g.fillRect(0,0,S,S);const r=hmRnd(4);for(let i=0;i<500;i++){g.fillStyle=`rgba(${r()<.5?0:255},${r()<.5?0:255},${r()<.5?0:255},.035)`;g.fillRect(r()*S,r()*S,2,2)}
  const T=hvHex(trim),hem=o.hem??1;if(hem){g.fillStyle=T;g.fillRect(0,S-12*hem,S,8*hem);g.fillRect(0,S-18*hem,S,2*hem)}if(o.edges){g.fillStyle=T;g.fillRect(0,0,7,S);g.fillRect(S-7,0,7,S)}
  if(o.dots){g.fillStyle=T;for(let x=4;x<S;x+=16){g.beginPath();g.arc(x,S-24,2.2,0,TAU);g.fill()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;CACHED.add(t);const m=new THREE.MeshStandardMaterial({color:0xffffff,map:t,roughness:.9,metalness:0,side:THREE.DoubleSide,bumpMap:hmWeave(),bumpScale:.003});CACHED.add(m);return HVK.mat[k]=m}

/* ---------- 3. shapes ---------- */
/* rounded box: corners pulled onto spheres of radius r */
function hvRBox(w,h,d,r=.02,n=3){return geo('hvrb'+[w,h,d,r,n].map(v=>+v.toFixed(3)),()=>{const g=new THREE.BoxGeometry(w,h,d,n,n,n),P=g.attributes.position,v=new THREE.Vector3(),c=new THREE.Vector3(),
  ix=w/2-r,iy=h/2-r,iz=d/2-r;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);c.set(clamp(v.x,-ix,ix),clamp(v.y,-iy,iy),clamp(v.z,-iz,iz));v.sub(c);if(v.lengthSq()>1e-9)v.setLength(r);v.add(c);P.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g})}
/* a limb hanging from its joint (y=0) to y=-L: radius r0 at the joint, r1 at the end, a muscle at fraction bAt; rounded ends */
function hvLimb(L,r0,r1,b=1,bAt=.3,seg=14,flat=1){const k=[L,r0,r1,b,bAt,seg,flat].map(v=>+v.toFixed(3)).join(',');return geo('hvl'+k,()=>{const p=[];
  for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;p.push([Math.sin(a)*r0,Math.cos(a)*r0*.85])}
  for(let i=1;i<=8;i++){const t=i/9,rr=lerp(r0,r1,t)*(1+(b-1)*Math.exp(-Math.pow((t-bAt)/.22,2)));p.push([rr,-L*t])}
  for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;p.push([Math.cos(a)*r1,-L-Math.sin(a)*r1*.85])}
  const q=p.slice().reverse();const g=new THREE.LatheGeometry(q.map(v=>new THREE.Vector2(Math.max(.0001,v[0]),v[1])),seg);if(flat!==1)g.scale(1,1,flat);g.computeVertexNormals();return g})}
/* a profile turned around y (points top to bottom or either way), optional deformer */
function hvLathe(key,pts,seg=20,fn,phi0,phiL){return r2Lathe('hv'+key,pts,seg,fn,phi0,phiL)}
/* a tapered tube along a curve; r(t) radius, flat squashes the side axis; closed ends */
function hvTubeG(key,pts,rf,n=8,m=16,flat=1,twist=0){return geo('hvt'+key,()=>hvTubeBuild(pts,rf,n,m,flat,twist))}
function hvTubeBuild(pts,rf,n=8,m=16,flat=1,twist=0,into){const cur=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new THREE.Vector3(p[0],p[1],p[2])));const fr=cur.computeFrenetFrames(m,false);
  const vc=(m+1)*n+2,pos=into?into.attributes.position.array:new Float32Array(vc*3),uv=new Float32Array(vc*2),P=new THREE.Vector3();
  for(let i=0;i<=m;i++){const t=i/m;cur.getPointAt(t,P);const N=fr.normals[i],B=fr.binormals[i],r=rf(t);for(let j=0;j<n;j++){const a=j/n*TAU+twist*t,ca=Math.cos(a)*r*flat,sa=Math.sin(a)*r,o=(i*n+j)*3;
    pos[o]=P.x+N.x*ca+B.x*sa;pos[o+1]=P.y+N.y*ca+B.y*sa;pos[o+2]=P.z+N.z*ca+B.z*sa;uv[(i*n+j)*2]=j/n;uv[(i*n+j)*2+1]=t}}
  cur.getPointAt(0,P);let o=(m+1)*n*3;pos[o]=P.x;pos[o+1]=P.y;pos[o+2]=P.z;cur.getPointAt(1,P);pos[o+3]=P.x;pos[o+4]=P.y;pos[o+5]=P.z;
  if(into){into.attributes.position.needsUpdate=true;into.computeVertexNormals();return into}
  const idx=[];for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=(i+1)*n+j,d=(i+1)*n+(j+1)%n;idx.push(a,b,c,b,d,c)}
  const s0=(m+1)*n,s1=s0+1;for(let j=0;j<n;j++){idx.push(s0,(j+1)%n,j);idx.push(s1,m*n+j,m*n+(j+1)%n)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
/* elliptic ring (belts, cuffs, collars): radii rx,rz, tube t (height h if h>0 makes a flat band) */
function hvBand(rx,rz,h,t,seg=28,key=''){return geo('hvband'+[rx,rz,h,t,seg].map(v=>+v.toFixed(3))+key,()=>{const g=new THREE.CylinderGeometry(1,1,h,seg,1,true);const P=g.attributes.position;
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),y=P.getY(i);P.setXYZ(i,x*rx,y,z*rz)}
  const inner=g.clone();const Q=inner.attributes.position;for(let i=0;i<Q.count;i++){Q.setXYZ(i,Q.getX(i)*(1-t/rx),Q.getY(i),Q.getZ(i)*(1-t/rz))}
  const ii=inner.index.array;for(let i=0;i<ii.length;i+=3){const a=ii[i];ii[i]=ii[i+2];ii[i+2]=a}
  const m=THREE.BufferGeometryUtils.mergeBufferGeometries([g,inner]);m.computeVertexNormals();return m})}
/* a curved plate: part of an elliptic cylinder (arc ang centred on +z), height h, thickness t, bulge */
function hvPlate(rx,rz,h,ang,t=.012,bul=0,seg=16,key=''){return geo('hvplate'+[rx,rz,h,ang,t,bul,seg].map(v=>+v.toFixed(3))+key,()=>{
  const g=new THREE.CylinderGeometry(1,1,h,seg,4,false,-ang/2,ang),P=g.attributes.position;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=Math.hypot(x,z)||1,k=1+bul*(1-Math.pow(2*y/h,2));const out=r>.999?1:1-t/Math.min(rx,rz);P.setXYZ(i,x/r*rx*k*out,y,z/r*rz*k*out)}
  g.computeVertexNormals();return g})}

/* ---------- 4. the body ---------- */
/* torso shell from the waist (y=0) up to the shoulders (y=h): width/depth profiles, chest in front, flat back */
function hvTorsoG(key,o){return geo('hvtorso'+key,()=>{const N=32,M=14,h=o.h,pos=[],idx=[],uv=[];
  const W=y=>{const t=y/h;return lerp(o.waist,o.chestW,hvSS(0,.62,t))*(t>.8?1-(t-.8)*o.shDrop:1)},D=y=>{const t=y/h;return lerp(o.waistD,o.chestD,hvSS(0,.6,t))*(t>.85?1-(t-.85)*1.4:1)};
  for(let i=0;i<=M;i++){const y=h*i/M,t=i/M,w=W(y),d=D(y);for(let j=0;j<=N;j++){const a=j/N*TAU,s=Math.sin(a),c=Math.cos(a);let x=s*w,z=c*d;
      if(c>0){z*=1+(o.pec||0)*Math.max(0,Math.sin(clamp((t-.45)/.45,0,1)*Math.PI))*Math.pow(c,2)*(1-.6*Math.pow(Math.abs(s),3))}else z*=o.back||.82;
      if(t>.9){const k=(t-.9)/.1;x*=1-k*.18*(1-Math.abs(s));z*=1-k*.25}
      pos.push(x,y,z);uv.push(j/N,t)}}
  for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,d=c+1;idx.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g})}
/* measure a hero's bones: joint lengths and positions in their parents */
function hvMeasure(u){const L=(j)=>j?j.position.length():0;return {thigh:L(u.kneeL)||.42,shin:L(u.footL)||.4,upper:L(u.elbowL)||.3,fore:L(u.handL)||.3,
  hipX:Math.abs(u.legL.position.x),shX:Math.abs(u.armL.position.x),shY:u.armL.position.y,neckY:u.neck?u.neck.position.y:.19,headY:u.head.position.y}}
/* put the shoulders and neck where a real body has them (rotations are the animation's; positions are free) */
function hvShoulders(u,x,y,z=-.01){u.armL.position.set(-x,y,z);u.armR.position.set(x,y,z)}

/* a pair of hands: relaxed or closed round a grip; palm faces the body, fingers down (-y) */
function hvHand(par,skin,sd,o={}){const g=hvG(par,0,0,0);const s=o.s||1,grip=o.grip,glove=o.glove||skin;
  hvM(g,hvRBox(.07*s,.085*s,.032*s,.012*s),glove,0,-.04*s,0,0,0,0);
  if(grip){hvM(g,hvRBox(.072*s,.05*s,.05*s,.018*s),glove,0,-.1*s,.016*s,0,0,0);hvM(g,hvLimb(.045*s,.012*s,.01*s,1,.3,8),glove,-sd*.036*s,-.03*s,.022*s,-.6,0,sd*.5)}
  else{for(let f=0;f<4;f++){const fx=(f-1.5)*.017*s;hvM(g,hvLimb(.07*s*(f===0||f===3?.85:1),.0085*s,.007*s,1,.3,6),glove,fx,-.08*s,.002*s,.18+f*.03,0,0,{ink:false,shadow:false})}
    hvM(g,hvLimb(.05*s,.011*s,.009*s,1,.3,6),glove,-sd*.034*s,-.035*s,.016*s,-.35,0,sd*.55,{shadow:false})}
  return g}
/* a boot: sole on the ground (foot joint at the ankle), toe forward (+z) */
function hvBoot(par,mat,o={}){const s=o.s||1,h=o.h??.1,g=hvG(par,0,0,0);const sole=o.sole||hmMat('leather',0x2a1e16);
  hvM(g,hvLathe('foot'+[s,h].join(),[[.0001,-h],[.05*s,-h],[.055*s,-h*.6],[.05*s,-h*.1],[.0001,.02]],12,v=>{if(v.z>0)v.z*=2.5;else v.z*=1.15;v.x*=.9}),mat,0,0,.035*s);
  hvM(g,hvRBox(.1*s,.02,.25*s,.008),sole,0,-h+.01,.045*s,0,0,0,{ink:false});
  return g}

/* ---------- 5. head, face, hair ---------- */
/* the head: unit sphere sculpted into a skull with a jaw (scaled by the caller to head size) */
function hvHeadF(v,p){let x=v.x,y=v.y,z=v.z;const jaw=hvSS(-.05,-1,y);
  x*=1-jaw*(1-(p.jaw||.66));if(z>0){z=z*(1-jaw*.08)+jaw*.12*(p.chin||1)*z*z}else z*=1-jaw*.32;
  if(z<0)z*=1+.13*hvSS(-.3,.6,y);
  const ck=Math.exp(-Math.pow(y+.06,2)/.035)*Math.max(0,z);x*=1+.06*ck*(p.cheek||1);
  for(const s of [-1,1]){const d2=Math.pow(x-s*.36,2)+Math.pow(y-.06,2);if(z>.35)z-=.05*Math.exp(-d2/.018)}
  z+=.045*Math.exp(-Math.pow(y-.2,2)/.006)*Math.max(0,z)*Math.max(0,1-Math.abs(x)*1.4)*(p.brow||1);
  if(y>0)y*=.96;v.set(x*(p.w||.8),y,z*(p.d||.92))}
function hvHeadGeo(key,p){return geo('hvhead'+key,()=>{const g=new THREE.SphereGeometry(1,40,30),P=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);hvHeadF(v,p);P.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g})}
const HVFACE={PW:1.05,T0:.84,T1:2.5};
function hvFaceGeo(key,p){return geo('hvface'+key,()=>{const F=HVFACE,g=new THREE.SphereGeometry(1.006,36,30,Math.PI/2-F.PW,F.PW*2,F.T0,F.T1-F.T0),P=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const l=v.length();v.multiplyScalar(1/l);hvHeadF(v,p);v.multiplyScalar(l);P.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g})}
/* unit-sphere direction (x,y; front) -> face canvas pixels */
function hvFUV(x,y,S){const F=HVFACE,z=Math.sqrt(Math.max(0,1-x*x-y*y)),th=Math.acos(clamp(y,-1,1)),ph=Math.atan2(z,-x);return [(ph-(Math.PI/2-F.PW))/(2*F.PW)*S,(th-F.T0)/(F.T1-F.T0)*S]}
/* the painted face. o: skin, eye (iris), brow (colour), fem, glow (eye glow colour), beard/stubble colour, scar, mask, lips, age, look */
function hvFaceTex(key,o){if(HVK.tex['f'+key])return HVK.tex['f'+key];const S=512,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  const e=document.createElement('canvas');e.width=e.height=S;const ge=e.getContext('2d');ge.fillStyle='#000';ge.fillRect(0,0,S,S);
  const sk=new THREE.Color(o.skin),dk=sk.clone().multiplyScalar(.72),dk2=sk.clone().multiplyScalar(.55),lt=sk.clone().lerp(new THREE.Color(0xffffff),.18),cs=c=>'#'+c.getHexString(),rgba=(c,a)=>`rgba(${c.r*255|0},${c.g*255|0},${c.b*255|0},${a})`;
  g.fillStyle=cs(sk);g.fillRect(0,0,S,S);const P=(x,y)=>hvFUV(x,y,S);
  const blob=(x,y,rx,ry,col,a)=>{const [px,py]=P(x,y);g.save();g.translate(px,py);g.scale(1,ry/rx);const gr=g.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,rgba(col,a));gr.addColorStop(1,rgba(col,0));g.fillStyle=gr;g.beginPath();g.arc(0,0,rx,0,TAU);g.fill();g.restore()};
  /* shading: sockets, under the brow, cheek hollows, nose sides, under the lower lip, chin */
  for(const s of [-1,1]){blob(s*.36,.1,70,40,dk,.38);blob(s*.5,-.2,60,70,dk,.18);blob(s*.12,-.12,22,46,dk,.22);blob(s*.3,-.16,46,30,lt,.22)}
  if(!o.fem)blob(0,-.56,70,30,dk,.18);blob(0,-.47,40,14,dk,.3);blob(0,.32,120,30,lt,.12);
  if(o.age){for(const s of [-1,1]){g.strokeStyle=rgba(dk2,.45);g.lineWidth=2;const [ax,ay]=P(s*.18,-.3),[bx,by]=P(s*.3,-.47);g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(ax+s*14,ay+24,bx,by);g.stroke()}
    for(let i=0;i<3;i++){const [fx,fy]=P(-.25,.36+i*.05),[tx]=P(.25,.36);g.strokeStyle=rgba(dk2,.3);g.lineWidth=1.6;g.beginPath();g.moveTo(fx,fy);g.quadraticCurveTo(S/2,fy-6,tx,fy);g.stroke()}}
  if(o.blush)for(const s of [-1,1])blob(s*.34,-.17,40,22,new THREE.Color(o.blush),.35);
  /* stubble / beard shadow */
  if(o.stubble){const sb=new THREE.Color(o.stubble),r=hmRnd(5);for(let i=0;i<2600;i++){const a=r()*TAU,rad=Math.sqrt(r());const x=Math.cos(a)*.55*rad,y=-.42+Math.sin(a)*.32*rad;if(y>-.2&&Math.abs(x)<.22&&y>-.3)continue;if(y<-.15||Math.abs(x)>.38){const [px,py]=P(x,y);g.fillStyle=rgba(sb,.08+r()*.16);g.fillRect(px,py,1.4,1.4)}}
    blob(0,-.5,110,70,sb,.12)}
  /* eyes */
  const ey=.07,ex=.34,eW=o.fem?50:46,eH=o.fem?23:18,iris=new THREE.Color(o.eye||0x5a4030);
  for(const s of [-1,1]){const [cx,cy]=P(s*ex,ey);g.save();g.translate(cx,cy);g.rotate(s*(o.fem?-.06:.03));
    g.beginPath();g.moveTo(-eW,2);g.quadraticCurveTo(-eW*.2,-eH*1.25,eW,-2+s*0);g.quadraticCurveTo(eW*.1,eH*1.05,-eW,2);g.closePath();g.fillStyle=o.glow?rgba(new THREE.Color(o.glow).multiplyScalar(.6),1):'#ece6dc';g.fill();g.save();g.clip();
    const ir=eH*1.05;const gr=g.createRadialGradient(s*2,0,ir*.2,s*2,0,ir);gr.addColorStop(0,cs(iris.clone().lerp(new THREE.Color(0xffffff),.35)));gr.addColorStop(.7,cs(iris));gr.addColorStop(1,cs(iris.clone().multiplyScalar(.45)));
    g.fillStyle=gr;g.beginPath();g.arc(s*2,0,ir,0,TAU);g.fill();g.fillStyle=o.glow?cs(new THREE.Color(o.glow).lerp(new THREE.Color(0xffffff),.6)):'#0c0806';g.beginPath();if(o.slit)g.ellipse(s*2,0,ir*.17,ir*.72,0,0,TAU);else g.arc(s*2,0,ir*.42,0,TAU);g.fill();
    g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-eW,-eH*1.4,eW*2,eH*.55);g.restore();
    g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.arc(s*2-ir*.35,-ir*.35,ir*.22,0,TAU);g.fill();
    g.strokeStyle='#1a100c';g.lineWidth=o.fem?5:4;g.lineCap='round';g.beginPath();g.moveTo(-eW-2,3);g.quadraticCurveTo(-eW*.2,-eH*1.3,eW+3,-3);g.stroke();
    if(o.fem){g.lineWidth=3;g.beginPath();g.moveTo(s>0?eW+2:-eW-2,s>0?-3:3);g.lineTo(s>0?eW+12:-eW-12,s>0?-10:-6);g.stroke()}
    g.strokeStyle=rgba(dk2,.55);g.lineWidth=2;g.beginPath();g.moveTo(-eW*.8,eH*.6);g.quadraticCurveTo(0,eH*1.15,eW*.85,eH*.45);g.stroke();
    g.strokeStyle=rgba(dk2,.35);g.lineWidth=2;g.beginPath();g.moveTo(-eW*.7,-eH*1.55);g.quadraticCurveTo(0,-eH*2.1,eW*.8,-eH*1.45);g.stroke();
    g.restore();
    if(o.glow){const [gx,gy]=P(s*ex,ey);const gg=ge.createRadialGradient(gx,gy,2,gx,gy,eW*1.1);gg.addColorStop(0,hvHex(new THREE.Color(o.glow).lerp(new THREE.Color(0xffffff),.5)));gg.addColorStop(.45,hvHex(o.glow));gg.addColorStop(1,'rgba(0,0,0,0)');ge.fillStyle=gg;ge.beginPath();ge.arc(gx,gy,eW*1.1,0,TAU);ge.fill()}}
  /* brows */
  const bc=new THREE.Color(o.brow||0x2a1a10);for(const s of [-1,1]){const [ax,ay]=P(s*.14,.2+(o.look==='stern'?-.015:0)),[mx,my]=P(s*.32,.245),[bx,by]=P(s*.52,.205);
    g.strokeStyle=cs(bc);g.lineCap='round';const w=o.fem?6:11;g.lineWidth=w;g.beginPath();g.moveTo(ax,ay+(o.look==='stern'?8:0));g.quadraticCurveTo(mx,my-(o.fem?6:2),bx,by);g.stroke();
    g.lineWidth=w*.45;g.strokeStyle=rgba(bc.clone().lerp(new THREE.Color(0xffffff),.25),.7);g.beginPath();g.moveTo(ax+s*6,ay-3);g.quadraticCurveTo(mx,my-6,bx-s*6,by-2);g.stroke()}
  /* nose: nostrils and the shadow under the tip (the shape is a mesh) */
  for(const s of [-1,1]){const [nx,ny]=P(s*.06,-.235);g.fillStyle=rgba(dk2,.6);g.beginPath();g.ellipse(nx,ny,6,3.5,s*.4,0,TAU);g.fill()}blob(0,-.25,30,10,dk,.35);
  /* mouth */
  const lip=new THREE.Color(o.lips||sk.clone().lerp(new THREE.Color(0xa04a40),o.fem?.55:.3).getHex()),[mx0,my0]=P(-.2,-.4),[mx1]=P(.2,-.4),[mxc,myc]=P(0,-.4);
  if(o.fem){g.fillStyle=cs(lip);g.beginPath();g.moveTo(mx0,my0);g.quadraticCurveTo(mxc-10,myc-12,mxc,myc-7);g.quadraticCurveTo(mxc+10,myc-12,mx1,my0);g.quadraticCurveTo(mxc,myc+16,mx0,my0);g.fill()}
  else{g.fillStyle=rgba(lip,.8);g.beginPath();g.moveTo(mx0,my0);g.quadraticCurveTo(mxc,myc-7,mx1,my0);g.quadraticCurveTo(mxc,myc+9,mx0,my0);g.fill()}
  g.strokeStyle='#3a1a16';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(mx0+4,my0+(o.look==='smirk'?-2:1));g.quadraticCurveTo(mxc,myc+(o.look==='stern'?1:3),mx1-4,my0+(o.look==='smirk'?-6:1));g.stroke();
  g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.ellipse(mxc,myc+7,12,3,0,0,TAU);g.fill();
  if(o.fangs){g.fillStyle='#f4f0e8';for(const s of [-1,1]){g.beginPath();g.moveTo(mxc+s*10,myc+2);g.lineTo(mxc+s*14,myc+2);g.lineTo(mxc+s*12,myc+12);g.fill()}}
  /* scars, paint, mask */
  if(o.scar){g.strokeStyle=rgba(new THREE.Color(0x8a3a30),.8);g.lineWidth=4;const [ax,ay]=P(.22,.32),[bx,by]=P(.42,-.12);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();
    g.strokeStyle=rgba(lt,.6);g.lineWidth=1.5;g.beginPath();g.moveTo(ax+2,ay);g.lineTo(bx+2,by);g.stroke()}
  if(o.paint)o.paint(g,P,S);
  if(o.mask){const mc=new THREE.Color(o.mask),[x0,y0]=P(-.9,-.13),[x1]=P(.9,-.13);g.fillStyle=cs(mc);g.beginPath();g.moveTo(0,y0+8);g.quadraticCurveTo(S/2,y0-18,S,y0+8);g.lineTo(S,S);g.lineTo(0,S);g.closePath();g.fill();
    const r=hmRnd(3);for(let i=0;i<900;i++){g.fillStyle=`rgba(${r()<.5?0:255},${r()<.5?0:255},${r()<.5?0:255},.04)`;g.fillRect(r()*S,y0+r()*(S-y0),2,2)}
    g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=3;g.beginPath();g.moveTo(0,y0+8);g.quadraticCurveTo(S/2,y0-18,S,y0+8);g.stroke()}
  if(o.dark){g.fillStyle=`rgba(0,0,0,${o.dark})`;g.fillRect(0,0,S,S)}
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;CACHED.add(t);let te=null;if(o.glow){te=new THREE.CanvasTexture(e);CACHED.add(te)}
  return HVK.tex['f'+key]={map:t,emap:te}}
/* a whole head on the head bone: skull, painted face, nose, ears, neck. Returns parts; hair/hood are added by the hero */
function hvHead(u,o){const sz=(o.size||.125)*1.05,skin=hvSkin(o.skin),hb=u.head,root=hvG(hb,0,o.y??.072,o.z??.025);root.scale.setScalar(sz);
  const p=o.shape||{},key=JSON.stringify(p),hg=hvHeadGeo(key,p);const head=hvM(root,hg,skin,0,0,0);
  const ft=hvFaceTex(o.key,o.face);const fm=new THREE.MeshStandardMaterial({map:ft.map,roughness:.6,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});fm.userData.rim=.22;
  if(ft.emap){fm.emissive=new THREE.Color(0xffffff);fm.emissiveMap=ft.emap;fm.emissiveIntensity=o.face.glowI||1.6}
  const face=hvM(root,hvFaceGeo(key,p),fm,0,0,0,0,0,0,{ink:false,shadow:false});
  const nose=hvM(root,geo('hvnose'+(o.nose||1),()=>{const g=new THREE.SphereGeometry(1,14,12),P=g.attributes.position,v=new THREE.Vector3();
      for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const t=(1-v.y)/2;v.x*=lerp(.42,1.08,t);if(v.z>0)v.z*=1+t*1.1;v.y*=1;P.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}),skin,0,-.1,.83*(p.d||.92),-.12,0,0,{s:[.1*(o.nose||1),.17,.1*(o.nose||1)],ink:false,shadow:false});
  if(o.face&&o.face.mask)nose.scale.multiplyScalar(.55);
  const ears=[-1,1].map(s=>hvM(root,sph(1,12),skin,s*.79*(p.w||.8),-.02,-.02,0,s*-.3,0,{s:[.07,.16,.11],ink:false,shadow:false}));
  const neck=o.neck===false?null:hvM(u.neck||u.chest,hvLimb(.2,.055,.06,1,.3,14),skin,0,(o.neckY??.17),.0,0,0,0,{s:[o.neckW||1,1,o.neckW||1]});
  return {root,head,face,nose,ears,neck,sz}}
/* hair cap following a hairline: front (forehead), side (temples), back (nape) as polar angles; puff = volume */
function hvHairCap(key,p,o){return geo('hvcap'+key,()=>{const N=36,M=14,front=o.front??.62,side=o.side??1.45,back=o.back??2.05,puff=o.puff??1.08,pos=[],uv=[],idx=[],v=new THREE.Vector3();
  for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){const ph=j/N*TAU,cf=Math.cos(ph-Math.PI/2);/* 1 at the front (+z) */
    const lim=cf>0?lerp(side,front,Math.pow(cf,1.5)):lerp(side,back,Math.pow(-cf,1.2)),th=i/M*lim;
    v.set(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));hvHeadF(v,p);const k=puff+(o.lift||0)*(1-i/M)+(o.part&&Math.abs(Math.cos(ph))<.06&&cf>0?-.03:0);v.multiplyScalar(k);
    if(i===M)v.multiplyScalar(.985);pos.push(v.x,v.y,v.z);uv.push(j/N*3,1-i/M)}
  for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,d=c+1;idx.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g})}
/* a lock of hair from a point on the scalp (unit-head direction dir), falling along way-points (unit-head space) */
function hvLock(par,mat,key,pts,r0=.09,flat=.45,o={}){const tip=o.tip??.012;return hvM(par,hvTubeG('lock'+key,pts,t=>lerp(r0,tip,Math.pow(t,o.pw||1.15))*(t<.08?.75+t*3:1),o.n||7,o.m||12,flat,o.tw||0),mat,0,0,0,0,0,0,{shadow:false,ink:o.ink??false})}

/* ---------- 6. cloth that moves ---------- */
/* knee/foot of a leg in the space of its hips (legs are children of the hips) */
function hvLegPts(u,sd,out){const leg=sd<0?u.legL:u.legR,kn=sd<0?u.kneeL:u.kneeR,ft=sd<0?u.footL:u.footR;leg.updateMatrix();kn.updateMatrix();
  out.hip.copy(leg.position);out.knee.copy(kn.position).applyMatrix4(leg.matrix);if(ft){HVK.M.multiplyMatrices(leg.matrix,kn.matrix);out.foot.copy(ft.position).applyMatrix4(HVK.M)}else out.foot.copy(out.knee).y-=.4;return out}
const HVLEG=[{hip:new THREE.Vector3(),knee:new THREE.Vector3(),foot:new THREE.Vector3()},{hip:new THREE.Vector3(),knee:new THREE.Vector3(),foot:new THREE.Vector3()}];
/* distance from point p to segment ab (xz-weighted in 3D) and the closest point */
function hvSegClose(p,a,b,out){const abx=b.x-a.x,aby=b.y-a.y,abz=b.z-a.z,t=clamp(((p.x-a.x)*abx+(p.y-a.y)*aby+(p.z-a.z)*abz)/Math.max(1e-6,abx*abx+aby*aby+abz*abz),0,1);out.set(a.x+abx*t,a.y+aby*t,a.z+abz*t);return t}
/* skirt / robe / coat tails on the hips: rings from the waist down; the legs push it, it never enters a leg.
   o: top (y on hips), len, rx, rz (waist radii), flare, open (gap angle at the front, 0 = closed), slit (back slit), seg, rows, legR (leg radius), lag */
function hvSkirt(u,mat,o){const N=o.seg||32,M=o.rows||8,top=o.top??.08,len=o.len||.5,open=o.open||0,rx=o.rx||.2,rz=o.rz||.16,fl=o.flare??1.35,pos=[],uv=[],idx=[],rest=[];
  const a0=open/2,aL=TAU-open,jr=hmRnd(o.seed||7),jag=[];for(let j=0;j<=N;j++)jag.push(1-(o.jag||0)*jr()*(j%2?1:.4));for(let i=0;i<=M;i++){const t=i/M,k=lerp(1,fl,Math.pow(t,o.fp||1.2));for(let j=0;j<=N;j++){const y=top-len*t*jag[j]*(o.backLen&&Math.cos(a0+aL*j/N)<0?1+o.backLen*Math.pow(-Math.cos(a0+aL*j/N),2):1),a=a0+aL*j/N,x=Math.sin(a)*rx*k,z=Math.cos(a)*rz*k*(Math.cos(a)<0?(o.back||1):1);pos.push(x,y,z);rest.push(x,y,z,a,t);uv.push(j/N*(o.rep||4),1-t)}}
  for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,d=c+1;if(o.slit&&Math.abs(Math.cos(a0+aL*(j+.5)/N)+1)<o.slit&&i>=M*(o.slitFrom??.4))continue;idx.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=hvM(u.hips,g,mat,0,0,0,0,0,0,{shadow:true});m.material=mat;if(o.lining){const lm=new THREE.Mesh(g,o.lining);lm.userData.hv=1;lm.userData.outl=1;u.hips.add(lm)}const R=Float32Array.from(rest),lr=o.legR||.085,C=new THREE.Vector3(),Q=new THREE.Vector3(),st={lag:0,lv:0,sw:0,swv:0,ph:Math.random()*9};
  const D={kind:'skirt',m,tick(dt,S){const P=g.attributes.position.array,L0=hvLegPts(u,-1,HVLEG[0]),L1=hvLegPts(u,1,HVLEG[1]);
      const sp=S?S.spd:0,acc=S?S.acc:0;st.lv+=((clamp(sp*.06+acc*.012,-.1,.5)-st.lag)*40-st.lv*7)*dt;st.lag+=st.lv*dt;st.ph+=dt*(2+sp*.6);
      const hy=u.hips.rotation.y||0;
      for(let i=0,n=R.length/5;i<n;i++){let x=R[i*5],y=R[i*5+1],z=R[i*5+2];const a=R[i*5+3],t=R[i*5+4];if(t<=0){P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;continue}
        /* the leg on this side swings the cloth: front and back of the leg follow its knee */
        for(let s=0;s<2;s++){const L=s?L1:L0,side=s?1:-1,w=Math.max(0,side*Math.sin(a))*.85+.15*Math.max(0,1-Math.abs(Math.sin(a))*2);
          const dz=(L.knee.z-0)*w*Math.pow(t,1.1)*1.05,dx=(L.knee.x-L.hip.x)*w*t*.6;x+=dx;z+=dz}
        z-=st.lag*Math.pow(t,1.6)*.35;y+=Math.abs(st.lag)*Math.pow(t,2)*.12;x+=Math.sin(st.ph+a*2)*.006*t;
        /* never inside a leg: push out from the thigh and shin */
        Q.set(x,y,z);for(let s=0;s<2;s++){const L=s?L1:L0;let tt=hvSegClose(Q,L.hip,L.knee,C),d=Q.distanceTo(C),min=lr*(1.05-tt*.2)+.02;
          if(d>=min){tt=hvSegClose(Q,L.knee,L.foot,C);d=Q.distanceTo(C);min=lr*.85+.02}
          if(d<min){if(d<1e-4){C.x-=1e-3}Q.sub(C).setLength(min).add(C)}}
        P[i*3]=Q.x;P[i*3+1]=Q.y;P[i*3+2]=Q.z}
      g.attributes.position.needsUpdate=true;if((st.n=(st.n||0)+1)%2===0)g.computeVertexNormals()}};u.hvDyn.push(D);return m}
/* a cape on the chest: hangs behind, trails with speed, sways, stays behind the back and the legs.
   o: w (top width), wb (bottom width), len, top (y on chest), z (back offset), segX, segY, curl */
function hvCape(u,mat,o){const SX=o.segX||10,SY=o.segY||12,w=o.w||.42,wb=o.wb||.6,len=o.len||1.1,y0=o.top??.18,z0=o.z??-.17,par=o.par||u.chest;
  const g=new THREE.PlaneGeometry(1,1,SX,SY),P=g.attributes.position,uv=g.attributes.uv,N=(SX+1)*(SY+1);
  const st={b:0,bv:0,s:0,sv:0,t:Math.random()*9,col:new Float32Array((SY+1)*2)};
  const m=hvM(par,g,mat,0,0,0,0,0,0,{shadow:true});
  const W=new THREE.Vector3(),C=new THREE.Vector3(),Q=new THREE.Vector3(),inv=new THREE.Matrix4(),hp=new THREE.Matrix4();
  const D={kind:'cape',m,tick(dt,S){const sp=S?S.spd:0,acc=S?S.acc:0,turn=S?S.turn:0;st.t+=dt;
      const tb=clamp(sp*.07+acc*.02,-.15,.75),ts=clamp(-turn*.18,-.7,.7);st.bv+=((tb-st.b)*30-st.bv*6)*dt;st.b+=st.bv*dt;st.sv+=((ts-st.s)*26-st.sv*6)*dt;st.s+=st.sv*dt;
      /* legs in the cape's space (both live under the body) */
      const L0=hvLegPts(u,-1,HVLEG[0]),L1=hvLegPts(u,1,HVLEG[1]);u.hips.updateMatrix();
      par.updateMatrixWorld(true);u.hips.updateMatrixWorld(true);inv.copy(par.matrixWorld).invert();hp.multiplyMatrices(inv,u.hips.matrixWorld);
      for(const L of [L0,L1]){L.hip.applyMatrix4(hp);L.knee.applyMatrix4(hp);L.foot.applyMatrix4(hp)}
      const sw=Math.sin(st.t*1.7)*.03+Math.sin(st.t*3.1)*.015;
      for(let iy=0;iy<=SY;iy++){const t=iy/SY;let ang=.08+st.b*(.5+t*.7)*(o.flare??1)+sw*t+(o.curl||0)*t;const seg=len/SY;
        for(let ix=0;ix<=SX;ix++){const i=iy*(SX+1)+ix,s=ix/SX-.5,ww=lerp(w,wb,Math.pow(t,.8));
          let x=s*ww+st.s*.25*t*t,y=y0-0,z=z0-Math.abs(s)*(o.wrap??.05)*(1-t)+(o.round??.06)*(1-4*s*s)*(1-t)*-1;
          /* integrate down the column */
          let yy=y0,zz=z;for(let k=1;k<=iy;k++){const tk=k/SY,ak=.08+st.b*(.5+tk*.7)*(o.flare??1)+sw*tk+(o.curl||0)*tk;yy-=Math.cos(ak)*seg;zz-=Math.sin(ak)*seg}
          z=zz+Math.sin(st.t*4.2-t*5+s*3)*.012*t*(1+sp*.15)+(o.fold??.025)*Math.sin(s*Math.PI*(o.folds||5)+.6)*(.25+.75*t);y=yy;x+=(o.fold??.025)*.4*Math.cos(s*Math.PI*(o.folds||5))*t;
          /* behind the legs: push back from each thigh/shin */
          Q.set(x,y,z);for(const L of [L0,L1]){let tt=hvSegClose(Q,L.hip,L.knee,C);let d=Q.distanceTo(C),min=.13;if(d>=min){hvSegClose(Q,L.knee,L.foot,C);d=Q.distanceTo(C);min=.11}
            if(d<min&&Q.z>C.z-.2){Q.z=Math.min(Q.z,C.z-Math.sqrt(Math.max(0,min*min-Math.pow(Q.x-C.x,2))))}}
          if(Q.z>z0+.02)Q.z=z0+.02;P.setXYZ(i,Q.x,Q.y,Q.z)}}
      P.needsUpdate=true;if((st.n=(st.n||0)+1)%2===0)g.computeVertexNormals()}};
  D.tick(0,null);g.computeVertexNormals();u.hvDyn.push(D);return m}
/* a chain that swings (braid, ponytail, long lock, scarf tail, tassel): rendered as a tapered tube, simulated in world space.
   o: anchor (object), pts (rest points in anchor space, first = root), r (radius fn), n/m tube segments, flat, stiff (0..1), grav, avoid [{o, x,y,z, r}] */
function hvChain(u,anchor,mat,o){const pts=o.pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])),K=pts.length,len=[];for(let i=1;i<K;i++)len.push(pts[i].distanceTo(pts[i-1]));
  const cur=pts.map(p=>p.clone()),prev=pts.map(p=>p.clone()),loc=pts.map(p=>p.clone());let init=false;const n=o.n||7,m=o.m||14,flat=o.flat||1;
  const g=hvTubeBuild(loc,o.r,n,m,flat);const mesh=hvM(anchor,g,mat,0,0,0,0,0,0,{shadow:false});if(o.ink===false)mesh.userData.outl=1;
  const W=new THREE.Vector3(),A=new THREE.Vector3(),inv=new THREE.Matrix4(),rp=new THREE.Vector3();
  const D={kind:'chain',m:mesh,tick(dt,S){if(dt<=0)return;anchor.updateMatrixWorld(true);const mw=anchor.matrixWorld;
      if(!init){for(let i=0;i<K;i++){cur[i].copy(pts[i]).applyMatrix4(mw);prev[i].copy(cur[i])}init=true}
      const h=Math.min(dt,.033),gr=(o.grav??9)*h*h,damp=o.damp??.9,st=o.stiff??.35;cur[0].copy(pts[0]).applyMatrix4(mw);prev[0].copy(cur[0]);
      for(let i=1;i<K;i++){const c=cur[i],p=prev[i];W.copy(c).sub(p).multiplyScalar(damp);p.copy(c);c.add(W);c.y-=gr;
        /* stiffness: pull toward the rest shape carried by the anchor */
        rp.copy(pts[i]).applyMatrix4(mw);c.lerp(rp,st*(1-i/K*.5)*Math.min(1,h*30))}
      for(let it=0;it<3;it++)for(let i=1;i<K;i++){const a=cur[i-1],b=cur[i];W.copy(b).sub(a);const d=W.length()||1e-6;W.multiplyScalar(len[i-1]/d);
        const sc=HVK.V3.setFromMatrixScale(mw).x;b.copy(a).add(W.multiplyScalar(sc))}
      if(o.avoid)for(const av of o.avoid){av.o.updateMatrixWorld(true);A.set(av.x||0,av.y||0,av.z||0).applyMatrix4(av.o.matrixWorld);const sc=HVK.V3.setFromMatrixScale(av.o.matrixWorld).x,R=av.r*sc;
        for(let i=1;i<K;i++){W.copy(cur[i]).sub(A);const d=W.length();if(d<R)cur[i].copy(A).add(W.setLength(R))}}
      if(o.floor!=null){const fy=o.floor();for(let i=1;i<K;i++)if(cur[i].y<fy)cur[i].y=fy}
      inv.copy(mw).invert();for(let i=0;i<K;i++)loc[i].copy(cur[i]).applyMatrix4(inv);hvTubeBuild(loc,o.r,n,m,flat,0,g)}};
  u.hvDyn.push(D);return mesh}
/* run the moving cloth every frame after the pose (the animation brain calls anim2 for every rig-2 hero) */
if(typeof anim2==='function'){const _a2=anim2;anim2=function(mesh,o,dt){_a2(mesh,o,dt);const u=mesh.userData;if(u.hvDyn&&u.hvDyn.length){const S=u.s2;for(const d of u.hvDyn)try{d.tick(Math.min(Math.max(dt,0),.05),S)}catch(e){}}}}

/* ---------- 6b. a clothed body on the skeleton ---------- */
/* o: key, sh [x,y] shoulder joints, T torso dims, mats {torso,pel,thigh,shin,boot,upper,fore,hand,cuff}, skin, grip [L,R], bootH (shaft fraction) */
function hvBody(u,o){const M=hvMeasure(u),fh=hvFootH(u),cy=-(u.chest.position.y+u.spine.position.y)+.02,T=o.T||{},m=o.mats;if(o.sh)hvShoulders(u,o.sh[0],o.sh[1]);
  const torso=hvM(u.chest,hvTorsoG(o.key,{h:(T.h||.62)+.045,waist:T.waist||.165,chestW:T.chestW||.22,waistD:T.waistD||.13,chestD:T.chestD||.155,pec:T.pec??.2,back:T.back??.86,shDrop:T.shDrop??1.2}),m.torso,0,cy,0);
  const pel=hvM(u.hips,sph(1,18),m.pel||m.thigh,0,.02,0,0,0,0,{s:[(T.hipW||(T.waist||.165)*1.1),.14,(T.waistD||.13)*1.15]});
  const L=o.L||{};for(const s of [-1,1]){const leg=s<0?u.legL:u.legR,kn=s<0?u.kneeL:u.kneeR,ft=s<0?u.footL:u.footR,ar=s<0?u.armL:u.armR,el=s<0?u.elbowL:u.elbowR,hd=s<0?u.handL:u.handR;
    hvM(leg,hvLimb(M.thigh,L.th||.094,L.kn||.064,1.08,.3,16),m.thigh,0,0,0);hvM(kn,sph((L.kn||.064)*1.03,12),m.shin||m.thigh,0,0,0);hvM(kn,hvLimb(M.shin,L.kn||.064,L.an||.045,1.16,.26,16),m.shin||m.thigh,0,0,0);
    if(m.boot){const bh=o.bootH??.55,br=(L.an||.045)*1.4+(L.kn||.064)*Math.max(0,bh-.5)*.5;hvM(kn,hvLimb(M.shin*bh,br,(L.an||.045)*1.28,1.04,.4,16),m.boot,0,-M.shin*(1-bh),0);
      hvM(kn,hvLathe('bcuff'+br.toFixed(3),[[br*1.02,0],[br*1.22,-.012],[br*1.24,-.05],[br*1.08,-.06]],16),m.boot,0,-M.shin*(1-bh)+.012,0,0,0,0,{shadow:false});hvBoot(ft,m.boot,{s:o.footS||1.08,h:fh,sole:m.sole})}
    hvM(ar,sph(L.del||.076,14),m.upper,0,-.005,0,0,0,0,{s:[1.05,1.08,1.05]});hvM(ar,hvLimb(M.upper,L.ua||.064,L.el||.051,1.1,.32,16),m.upper,0,0,0);
    hvM(el,sph((L.el||.051)*1.04,12),m.fore||m.upper,0,0,0);hvM(el,hvLimb(M.fore,L.el||.051,L.wr||.038,1.12,.22,16),m.fore||m.upper,0,0,0);
    if(m.cuff)hvM(el,hvLathe('cuffb'+(L.wr||.035),[[(L.wr||.035)*1.08,-M.fore*.62],[(L.wr||.035)*1.45,-M.fore+.005],[(L.wr||.035)*1.38,-M.fore-.006],[(L.wr||.035)*.98,-M.fore*.62+.01]],14),m.cuff,0,0,0);
    const gp=o.grip?o.grip[s<0?0:1]:false;hvHand(hd,m.hand,s,{grip:gp,glove:m.glove||m.hand,s:o.handS||1})}
  return {M,fh,cy,torso,pel}}
/* a hood on the head (head-unit space): open at the face, peak at the back; drape continues to 'low' (head-unit y) */
function hvHoodG(key,p,o){return geo('hvhood'+key,()=>{const N=40,M=16,open=o.open??1.05,k=o.k||1.28,pos=[],uv=[],idx=[],v=new THREE.Vector3(),low=o.low??-1.55;
  for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){const t=i/M,ph=Math.PI/2+open+(TAU-2*open)*j/N,th=t*2.35;
    v.set(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));const back=Math.max(0,-Math.sin(ph));hvHeadF(v,p);v.multiplyScalar(k+(o.peak||.25)*back*Math.max(0,Math.cos(th))*.6);
    v.y+=(o.peak||.25)*back*Math.pow(Math.max(0,Math.cos(th)),3)*.5;if(th>2.0){const e=(th-2.0)/.35;v.y=lerp(v.y,low,e*.85);v.x*=1+e*.35;v.z*=1+e*.25}pos.push(v.x,v.y,v.z);uv.push(j/N*4,1-t)}
  for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,d=c+1;idx.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g})}
/* a mantle/cowl round the shoulders on the chest: a short flared ring (static) */
function hvMantle(par,mat,key,o){return hvM(par,hvLathe('mantle'+key,[[o.r0||.12,o.y0??.32],[(o.r0||.12)*1.4,(o.y0??.32)-.04],[o.r1||.3,(o.y0??.32)-(o.h||.22)*.55],[(o.r1||.3)*1.06,(o.y0??.32)-(o.h||.22)]],30,v=>{v.z*=o.dz||.82;if(v.z<0)v.z*=1.08}),mat,0,0,o.z||0,0,0,0)}

/* ---------- 7. small dressings ---------- */
function hvRivets(par,mat,pts,r=.009){for(const p of pts)hvM(par,sph(r,6),mat,p[0],p[1],p[2],0,0,0,{ink:false,shadow:false})}
/* a strap that follows the body: path points in the parent's space, flat leather band */
function hvStrap(par,mat,key,pts,w=.035,t=.008){return hvM(par,hvTubeG('strap'+key,pts,()=>w,4,Math.max(8,pts.length*4),t/w,Math.PI/4),mat,0,0,0,0,0,0,{shadow:false})}
function hvBuckle(par,mat,x,y,z,s=1,ry=0){const g=hvG(par,x,y,z,0,ry,0);hvM(g,tor(.022*s,.005*s,TAU,5,14),mat,0,0,0,0,0,0,{ink:false,shadow:false});hvM(g,box(.004*s,.04*s,.006*s),mat,0,0,.002,0,0,0,{ink:false,shadow:false});return g}
function hvPouch(par,mat,trim,x,y,z,s=1,ry=0){const g=hvG(par,x,y,z,0,ry,0);hvM(g,hvRBox(.07*s,.07*s,.04*s,.012*s),mat,0,0,0);hvM(g,hvRBox(.074*s,.03*s,.045*s,.01*s),mat,0,.025*s,.003);hvM(g,sph(.007*s,6),trim,0,.012*s,.025*s,0,0,0,{ink:false,shadow:false});return g}
