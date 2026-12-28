/* =====================================================================
   BOSS RIGS, SKILL ANIMATION & CINEMATIC CAMERA
   Every boss is a hierarchy of joints (one THREE.Group per joint) so the
   pose functions below can bend necks, tails, wings, knees and jaws
   independently. Skills run as "acts": wind-up -> active -> recovery.
   ===================================================================== */
const V3=THREE.Vector3;
/* boss palette: frost for the dragon, void for the secret boss */
const FROST_PAL={main:0x60c8ff,hit:0xbfefff,ice:0xbff4ff,deep:0x2060ff,sword:0x2a5a8a,s1:0xd8f6ff,s2:0x6fd0ff,vapor:0xe8fbff,decal:0xeaf8ff,light:0x9fe0ff,dust:0xdfeaf2,burst:(x,z,r,n)=>iceBurst(x,z,r,n),mat:()=>iceMat(),add:'frostWolf'};
var BP=FROST_PAL;
const sstep=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const eOut=x=>{x=clamp(x,0,1);return 1-(1-x)*(1-x)};
const eIn=x=>{x=clamp(x,0,1);return x*x};

/* ---------- geometry helpers ---------- */
/* tapered tube through a list of points (parallel-transport frames, radial normals, uv) */
function tubeGeo(pts,radii,sides=8){
  const n=pts.length,pos=[],nor=[],uv=[],idx=[],T=[];
  for(let i=0;i<n;i++){const t=new V3();if(i===0)t.subVectors(pts[1],pts[0]);else if(i===n-1)t.subVectors(pts[n-1],pts[n-2]);else t.subVectors(pts[i+1],pts[i-1]);T.push(t.normalize())}
  const nrm=new V3(0,1,0);if(Math.abs(T[0].dot(nrm))>.9)nrm.set(1,0,0);nrm.sub(T[0].clone().multiplyScalar(T[0].dot(nrm))).normalize();
  const ax=new V3(),b=new V3();
  for(let i=0;i<n;i++){
    if(i>0){ax.crossVectors(T[i-1],T[i]);const l=ax.length();if(l>1e-6){ax.divideScalar(l);nrm.applyAxisAngle(ax,Math.acos(clamp(T[i-1].dot(T[i]),-1,1)))}}
    b.crossVectors(T[i],nrm).normalize();const r=radii[i];
    for(let s=0;s<=sides;s++){const a=s/sides*TAU,c=Math.cos(a),sn=Math.sin(a);const nx=nrm.x*c+b.x*sn,ny=nrm.y*c+b.y*sn,nz=nrm.z*c+b.z*sn;
      pos.push(pts[i].x+nx*r,pts[i].y+ny*r,pts[i].z+nz*r);nor.push(nx,ny,nz);uv.push(s/sides,i/(n-1))}}
  const R=sides+1;
  for(let i=0;i<n-1;i++)for(let s=0;s<sides;s++){const a=i*R+s,b2=a+1,c=a+R,d=c+1;idx.push(a,b2,c,b2,d,c)}
  const tip=pos.length/3;pos.push(pts[n-1].x,pts[n-1].y,pts[n-1].z);nor.push(T[n-1].x,T[n-1].y,T[n-1].z);uv.push(.5,1);
  for(let s=0;s<sides;s++)idx.push((n-1)*R+s,(n-1)*R+s+1,tip);
  const root=pos.length/3;pos.push(pts[0].x,pts[0].y,pts[0].z);nor.push(-T[0].x,-T[0].y,-T[0].z);uv.push(.5,0);
  for(let s=0;s<sides;s++)idx.push(s,root,s+1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;
}
/* muscular limb between two points: tapers and bulges in the middle */
function limbGeo(a,b,r0,r1,bulge=.12,sides=10,n=7){const pts=[],rad=[];
  for(let i=0;i<n;i++){const t=i/(n-1);pts.push(new V3().lerpVectors(a,b,t));rad.push(lerp(r0,r1,t)*(1+bulge*Math.sin(Math.PI*t)))}return tubeGeo(pts,rad,sides)}
/* horn / claw / fang along a smooth curve */
function curveGeo(ctrl,r0,r1,n=12,sides=7,pow=1){const c=new THREE.CatmullRomCurve3(ctrl.map(p=>new V3(...p)));const pts=c.getPoints(n);
  return tubeGeo(pts,pts.map((p,i)=>Math.max(.004,lerp(r0,r1,Math.pow(i/(pts.length-1),pow)))),sides)}
/* box with per-vertex sculpting (angular skulls, snouts, jaws) */
function sculptBox(w,h,d,fn){const g=new THREE.BoxGeometry(w,h,d);const p=g.attributes.position,v=new V3();
  for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i),p.getZ(i));fn(v,w/2,h/2,d/2);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}

/* ---------- materials ---------- */
const BRM={};
function brMat(key,make){if(!BRM[key]){BRM[key]=make();CACHED.add(BRM[key])}return BRM[key]}
let SCCV=null;
function scaleCanvas(){if(SCCV)return SCCV;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.fillStyle='#7a7a7a';x.fillRect(0,0,256,256);const cols=6,rows=8,w=256/cols,h=256/rows;
  for(let r=-1;r<=rows;r++)for(let k=-1;k<=cols;k++){const cx=(k+(r&1?.5:0))*w,cy=r*h;
    const gr=x.createLinearGradient(cx,cy,cx,cy+h*1.4);gr.addColorStop(0,'#f8f8f8');gr.addColorStop(.6,'#dadada');gr.addColorStop(1,'#a2a2a2');
    x.fillStyle=gr;x.beginPath();x.moveTo(cx-w*.56,cy);x.quadraticCurveTo(cx-w*.52,cy+h*1.15,cx,cy+h*1.4);x.quadraticCurveTo(cx+w*.52,cy+h*1.15,cx+w*.56,cy);x.closePath();x.fill();
    x.strokeStyle='rgba(28,28,28,.28)';x.lineWidth=1.2;x.stroke()}
  return SCCV=c}
let BKCV=null;
function barkCanvas(){if(BKCV)return BKCV;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.fillStyle='#9a9a9a';x.fillRect(0,0,128,128);
  for(let i=0;i<46;i++){const px=Math.random()*128,w=2+Math.random()*5;x.fillStyle=`rgba(${30+Math.random()*30|0},${30+Math.random()*30|0},${30+Math.random()*30|0},.55)`;
    x.beginPath();x.moveTo(px,0);for(let y=0;y<=128;y+=16)x.lineTo(px+Math.sin(y*.08+i)*3,y);x.lineTo(px+w,128);for(let y=128;y>=0;y-=16)x.lineTo(px+w+Math.sin(y*.08+i)*3,y);x.fill()}
  for(let i=0;i<14;i++){x.fillStyle='rgba(255,255,255,.18)';x.fillRect(Math.random()*128,Math.random()*128,1.5,10+Math.random()*20)}
  return BKCV=c}
function texFrom(cv,rx,ry){const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
function scaledMat(key,col,rx,ry,o={}){return brMat('sc'+key,()=>{const t=texFrom(scaleCanvas(),rx,ry);
  return new THREE.MeshStandardMaterial({color:col,map:t,bumpMap:t,bumpScale:o.bump??.05,roughness:o.r??.42,metalness:o.m??.28,envMap:ENVTEX,envMapIntensity:o.env??.6})})}
function barkMat(key,col,rx,ry){return brMat('bk'+key,()=>{const t=texFrom(barkCanvas(),rx,ry);return new THREE.MeshStandardMaterial({color:col,map:t,bumpMap:t,bumpScale:.06,roughness:.95,metalness:0})})}
function iceMat(){return brMat('ice',()=>new THREE.MeshStandardMaterial({color:0xb4f0ff,emissive:0x2a9fe0,emissiveIntensity:.55,roughness:.08,metalness:.25,transparent:true,opacity:.8,envMap:ENVTEX,envMapIntensity:1.3}))}
function stdMat(key,col,o={}){return brMat('st'+key,()=>new THREE.MeshStandardMaterial({color:col,roughness:o.r??.5,metalness:o.m??.1,flatShading:!!o.flat,envMap:o.env?ENVTEX:null,envMapIntensity:o.env||1,emissive:o.e||0,emissiveIntensity:o.ei??1}))}
function MS(geo,mat,x=0,y=0,z=0,sx,sy,sz){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(sx!=null)m.scale.set(sx,sy??sx,sz??sx);m.castShadow=true;return m}
/* sphere whose poles point along z, so scale textures wrap around a segment instead of converging on top */
const sphZ=(s=18)=>geo('sz'+s,()=>new THREE.SphereGeometry(1,s,Math.max(8,s*.7|0)).rotateX(Math.PI/2));
function J(parent,x=0,y=0,z=0,order){const g=new THREE.Group();g.position.set(x,y,z);if(order)g.rotation.order=order;parent.add(g);return g}

/* =====================================================================
   FROST DRAGON
   ===================================================================== */
const FD_PROF=[[.05,-1.6],[.46,-1.48],[.72,-1.12],[.86,-.55],[.9,0],[.86,.5],[.84,.95],[1.0,1.45],[1.15,2.0],[1.15,2.45],[.98,2.85],[.66,3.18],[.05,3.36]];
const FD_SY=.9,FD_CY=.12,FD_HIP=2.05;
function fdR(z){for(let i=0;i<FD_PROF.length-1;i++){const a=FD_PROF[i],b=FD_PROF[i+1];if(z>=a[1]&&z<=b[1])return lerp(a[0],b[0],(z-a[1])/(b[1]-a[1]))}return .05}
const fdTop=z=>FD_CY+fdR(z)*FD_SY;
function fdBot(z){let y=FD_CY-fdR(z)*FD_SY;const kz=(z-2.15)/1.08;if(Math.abs(kz)<1)y=Math.min(y,FD_CY-.42-.66*Math.sqrt(1-kz*kz));return y}

function buildFrostDragon(){
  const body=scaledMat('dbody',0x5a94cf,4,3,{bump:.04}),neckM=scaledMat('dneck',0x5a94cf,2,1.5,{bump:.035}),tailM=scaledMat('dtail',0x5790cb,2,1.5,{bump:.035}),limbM=scaledMat('dlimb',0x4a82bd,1.5,1,{bump:.03});
  const belly=stdMat('dbelly',0xb4d4ec,{r:.5,m:.15}),plate=stdMat('dplate',0x6f8aa6,{r:.3,m:.65,env:.9}),horn=stdMat('dhorn',0xe4eef6,{r:.35,m:.12}),
    claw=stdMat('dclaw',0x1c2834,{r:.28,m:.5,env:.8}),dark=stdMat('ddark',0x08101a,{r:.7}),boneM=stdMat('dbone',0x2c4a66,{r:.38,m:.4,env:.7}),
    skull=stdMat('dskull',0x5a98d4,{r:.4,m:.3,flat:true,env:.7}),tongue=stdMat('dtongue',0x3a2c5a,{r:.6}),ice=iceMat();
  const g=new THREE.Group();g.rotation.order='YXZ';
  const rig=J(g,0,FD_HIP,-1,'YXZ');
  const u={rig:'frost',rigG:rig,hip0:FD_HIP,quad:1,dragon:1};

  /* --- torso: chest wider than the pelvis, deep keel, shoulders, collar --- */
  const tg=new THREE.LatheGeometry(FD_PROF.map(p=>new THREE.Vector2(p[0],p[1])),32);tg.rotateX(Math.PI/2);tg.scale(1.06,FD_SY,1);tg.translate(0,FD_CY,0);
  const torso=MS(tg,body);rig.add(torso);u.torso=torso;
  rig.add(MS(sphZ(24),body,0,FD_CY-.42,2.15,.86,.66,1.08));
  [-1,1].forEach(s=>{rig.add(MS(sphZ(18),body,s*.8,.42,2.2,.4,.5,.7))});
  rig.add(MS(sphZ(18),body,0,.66,3.0,.72,.68,.62));
  /* belly plates following the underside */
  for(let z=-1.05;z<=3.05;z+=.27){const w=Math.max(.2,fdR(z)*.55);const p=MS(sph(1,12),belly,0,fdBot(z)+.09,z,w,.06,.16);p.rotation.x=-.08;rig.add(p)}
  /* spine: steel plates and translucent ice crystals, tallest over the shoulders */
  for(let z=3.0;z>=-1.45;z-=.3){const y=fdTop(z);const p=MS(sph(1,10),plate,0,y+.01,z,.26,.09,.2);p.rotation.x=-.15;rig.add(p);
    const h=.28+.62*Math.exp(-Math.pow((z-1.8)/1.15,2));
    const c=MS(oct(1),ice,0,y+h*.32,z-.05,.13+h*.08,h,.13+h*.06);c.rotation.x=-.42;rig.add(c);
    if(h>.5)[-1,1].forEach(s=>{const c2=MS(oct(1),ice,s*.16,y+h*.16,z+.05,.08,h*.55,.08);c2.rotation.set(-.35,0,s*.42);rig.add(c2)})}
  /* chest heart: glowing crystal set into the breast, frost veins, local light */
  const coreMat=new THREE.MeshStandardMaterial({color:0xcff8ff,emissive:0x5fe0ff,emissiveIntensity:1.2,roughness:.1,metalness:.2,transparent:true,opacity:.92});
  const core=MS(oct(1),coreMat,0,FD_CY-.32,3.28,.2,.3,.16);rig.add(core);u.core=core;
  const coreHalo=new THREE.Mesh(sph(.2,12),hmat(0x6fe6ff,.14,true));coreHalo.position.copy(core.position);rig.add(coreHalo);u.coreHalo=coreHalo;
  const veinMat=new THREE.MeshStandardMaterial({color:0x9ff4ff,emissive:0x4fd8ff,emissiveIntensity:1,roughness:.2});u.veinMat=veinMat;
  for(let i=0;i<7;i++){const a=-.9+i*.3,len=.55+(i%2)*.25;const v=MS(box(.035,.035,len),veinMat,Math.sin(a)*.42,FD_CY-.32+Math.cos(a)*.22,3.05-len*.3);v.rotation.set(-.5,a*.6,a*.3);rig.add(v)}
  const coreLight=new THREE.PointLight(0x6fe6ff,1.2,18,1.6);coreLight.position.set(0,FD_CY-.2,3.9);rig.add(coreLight);u.coreLight=coreLight;

  /* --- rear legs: massive haunches, digitigrade hocks, three toes + dewclaw --- */
  u.legsR=[-1,1].map(s=>{
    const hip=J(rig,s*.78,-.1,0,'XYZ');hip.add(MS(limbGeo(new V3(0,0,0),new V3(s*.08,-.8,.55),.5,.32,.3),limbM));
    hip.add(MS(sphZ(16),body,s*.04,-.22,.14,.4,.62,.66));
    const knee=J(hip,s*.08,-.8,.55);knee.add(MS(sph(.3,12),limbM));knee.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.72,-.55),.31,.2,.14),limbM));
    const hock=J(knee,0,-.72,-.55);hock.add(MS(sph(.2,10),limbM));hock.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.43,.2),.2,.15,.05),limbM));
    hock.add(MS(cone(.07,.28,6),ice,0,.06,-.1,1,1,1));
    const foot=J(hock,0,-.43,.2);
    [-.13,0,.13].forEach((dx,i)=>{foot.add(MS(limbGeo(new V3(dx*.6,0,0),new V3(dx*1.4,-.06,.36),.1,.07,.1,8,5),limbM));
      foot.add(MS(curveGeo([[dx*1.4,-.02,.36],[dx*1.5,-.04,.5],[dx*1.5,-.13,.58]],.055,.008,8,6),claw))});
    foot.add(MS(curveGeo([[0,.02,-.05],[0,-.02,-.2],[0,-.12,-.26]],.05,.008,8,6),claw));
    return {hip,knee,hock,foot,s}});
  /* --- front legs: grasping hands with four hooked fingers and a thumb --- */
  u.legsF=[-1,1].map(s=>{
    const sh=J(rig,s*.9,-.15,2.3,'XYZ');sh.add(MS(limbGeo(new V3(0,0,0),new V3(s*.08,-.9,-.18),.4,.25,.25),limbM));
    const el=J(sh,s*.08,-.9,-.18);el.add(MS(sph(.25,12),limbM));el.add(MS(limbGeo(new V3(0,0,0),new V3(-s*.02,-.82,.22),.25,.17,.12),limbM));
    el.add(MS(cone(.06,.26,6),ice,0,-.05,-.12,1,1,1));
    const wr=J(el,-s*.02,-.82,.22);wr.add(MS(sph(1,10),limbM,0,-.05,.08,.2,.1,.22));
    [-.15,-.05,.05,.15].forEach(dx=>{wr.add(MS(curveGeo([[dx,-.04,.05],[dx*1.25,-.1,.28],[dx*1.4,-.18,.48]],.065,.04,8,7),limbM));
      wr.add(MS(curveGeo([[dx*1.4,-.16,.48],[dx*1.5,-.18,.62],[dx*1.5,-.27,.7]],.05,.006,8,6),claw))});
    wr.add(MS(curveGeo([[-s*.17,-.02,.0],[-s*.3,-.08,.16],[-s*.32,-.18,.26]],.05,.006,8,6),claw));
    const paw=new THREE.Object3D();paw.position.set(0,-.25,.5);wr.add(paw);
    return {sh,el,wr,paw,s}});

  /* --- wings: shoulder, forearm, wrist, four finger bones, thumb claw, living membrane --- */
  u.wings=[];u.wingSet=[-1,1].map(s=>{
    const root=J(rig,s*.55,1.12,2.25,'XYZ');
    root.add(MS(limbGeo(new V3(0,0,0),new V3(s*1.35,.28,-.4),.22,.13,.12,10,6),limbM));
    root.add(MS(sphZ(12),body,s*.1,0,0,.3,.26,.3));
    const elbow=J(root,s*1.35,.28,-.4,'XYZ');elbow.add(MS(limbGeo(new V3(0,0,0),new V3(s*1.45,.08,.55),.13,.085,.06,8,6),boneM));
    elbow.add(MS(cone(.06,.32,6),ice,0,.08,-.1,1,1,1));
    const wrist=J(elbow,s*1.45,.08,.55,'XYZ');wrist.add(MS(sph(.13,10),boneM));
    wrist.add(MS(curveGeo([[0,0,0],[s*.1,.14,.25],[s*.05,.1,.46]],.07,.008,8,6),horn));
    const tips=[[s*2.75,.06,.3],[s*2.55,-.02,-1.15],[s*1.8,-.05,-2.05],[s*.75,-.06,-2.2]];
    const fingers=tips.map((tp,i)=>{const f=J(wrist,0,0,0,'XYZ');const tip=new V3(...tp);f.userData.tip=tip;
      const pts=[],rad=[];for(let k=0;k<6;k++){const q=k/5;pts.push(new V3(tip.x*q,tip.y*q+Math.sin(Math.PI*q)*.06,tip.z*q));rad.push(lerp(.075,.022,q))}
      f.add(MS(tubeGeo(pts,rad,7),boneM));const c=MS(cone(.05,.3,6),ice,tip.x,tip.y,tip.z);c.lookAt(tip.clone().multiplyScalar(2));c.rotateX(Math.PI/2);f.add(c);return f});
    const w={root,elbow,wrist,fingers,s,H:new V3(s*.55,.62,-.15),rig};
    makeMembrane(w,u);u.wings.push(root);return w});

  /* --- neck: five tapering segments with ice spikes and throat plates --- */
  const neckL=[.7,.66,.62,.58,.55],neckR=[.56,.5,.45,.4,.36];u.neckRest=[-.85,.1,.15,.2,.2];u.necks=[];
  let par=rig,pos=[0,.62,3.02];
  for(let i=0;i<5;i++){const j=J(par,...pos,'YXZ');j.rotation.x=u.neckRest[i];const L=neckL[i],r=neckR[i];
    j.add(MS(sphZ(18),neckM,0,0,L*.5,r,r*.95,L*.98));
    j.add(MS(sph(1,10),stdMat('dthroat',0x8fb6d6,{r:.5,m:.2}),0,-r*.82,L*.5,r*.5,.07,L*.38));
    const cr=MS(oct(1),ice,0,r*.86,L*.42,.09,.2+.05*(4-i),.09);cr.rotation.x=-.55;j.add(cr);
    [-1,1].forEach(s=>{const sp=MS(cone(.035,.16,5),plate,s*r*.7,r*.45,L*.35);sp.rotation.set(-1.1,0,-s*.6);j.add(sp)});
    u.necks.push(j);par=j;pos=[0,0,L]}
  u.neck=u.necks[0];

  /* --- head: angular skull, wedge snout, hinged jaw, fangs, icy eyes, swept horns, crest --- */
  const head=J(par,0,0,neckL[4],'YXZ');u.headRest=.38;head.rotation.x=u.headRest;head.scale.setScalar(1.32);u.head=head;
  head.add(MS(sculptBox(.58,.44,.66,(v,hx,hy,hz)=>{if(v.y>0)v.x*=.72;if(v.z<0){v.y*=.82;v.x*=.88}if(v.z>0&&v.y>0)v.y*=.9}),skull,0,.06,-.05));
  head.add(MS(sculptBox(.46,.3,1.0,(v,hx,hy,hz)=>{if(v.z>0){v.x*=.58;v.y*=.72;if(v.y>0)v.y-=.03}}),skull,0,-.04,.55));
  head.add(MS(sculptBox(.14,.07,.62,(v)=>{if(v.z>0)v.x*=.5}),plate,0,.12,.45));
  [-1,1].forEach(s=>{
    const brow=MS(sculptBox(.22,.08,.32,(v)=>{if(v.z>0)v.y*=.5}),skull,s*.19,.2,.2);brow.rotation.set(-.15,-s*.2,s*.3);head.add(brow);
    const cheek=MS(sculptBox(.14,.12,.42,(v)=>{if(v.z>0){v.y*=.6;v.x*=.7}}),skull,s*.27,-.04,.04);cheek.rotation.y=s*.25;head.add(cheek);
    head.add(MS(sph(1,10),dark,s*.19,.1,.2,.085,.055,.06));
    const em=new THREE.MeshStandardMaterial({color:0xd8ffff,emissive:0x8ff4ff,emissiveIntensity:1.6});(u.eyeMats||(u.eyeMats=[])).push(em);
    head.add(MS(sph(1,12),em,s*.205,.1,.23,.07,.042,.055));head.add(MS(box(.012,.06,.012),dark,s*.23,.1,.276));
    head.add(MS(curveGeo([[s*.18,.22,-.22],[s*.34,.44,-.58],[s*.42,.52,-1.02],[s*.37,.4,-1.42],[s*.3,.2,-1.7]],.11,.012,14,8,.9),horn));
    head.add(MS(curveGeo([[s*.27,.02,-.24],[s*.47,.03,-.55],[s*.58,-.07,-.82]],.065,.01,10,7),horn));
    [[.31,-.05,-.12],[.34,-.15,0],[.3,-.24,.13]].forEach(([x,y,z],i)=>{const c=MS(cone(.035,.2-i*.03,5),horn,s*x,y,z);c.rotation.set(-1.25,0,-s*.7);head.add(c)});
    head.add(MS(sph(1,8),dark,s*.075,.05,1.03,.03,.022,.02));
    for(let k=0;k<7;k++){const z=.25+k*.12,x=.23-(z-.05)*.097-.03;const t=MS(cone(.024,.09,5),horn,s*x,-.2,z);t.rotation.x=Math.PI;head.add(t)}
    const fang=MS(curveGeo([[s*.12,-.17,.86],[s*.13,-.3,.88],[s*.11,-.4,.84]],.04,.006,8,6),horn);head.add(fang)});
  [[0,.27,-.02,.17],[0,.29,-.27,.21],[0,.25,-.5,.16],[0,.18,-.7,.12]].forEach(([x,y,z,h])=>{const c=MS(oct(1),ice,x,y,z,.06,h,.06);c.rotation.x=-.6;head.add(c)});
  const jaw=J(head,0,-.16,-.12,'XYZ');u.jaw=jaw;
  jaw.add(MS(sculptBox(.42,.13,1.02,(v)=>{if(v.z>0){v.x*=.55;v.y*=.8}}),skull,0,-.07,.6));
  jaw.add(MS(box(.18,.04,.6),tongue,0,-.01,.45));
  [-1,1].forEach(s=>{for(let k=0;k<6;k++){const z=.3+k*.12,x=.19-(z)*.09;jaw.add(MS(cone(.022,.08,5),horn,s*x,.0,z))}
    const sp=MS(cone(.03,.16,5),horn,s*.15,-.12,.18);sp.rotation.set(1.9,0,s*.3);jaw.add(sp)});
  const mouthGlow=new THREE.Mesh(sph(.24,12),hmat(0x7fe8ff,0,true));mouthGlow.position.set(0,-.18,.42);mouthGlow.scale.set(1,.6,1.6);head.add(mouthGlow);u.mouthGlow=mouthGlow;
  const mouthLight=new THREE.PointLight(0x7fe8ff,0,12,1.6);mouthLight.position.set(0,-.18,1.1);head.add(mouthLight);u.mouthLight=mouthLight;
  const mouth=new THREE.Object3D();mouth.position.set(0,-.22,1.1);head.add(mouth);u.mouth=mouth;
  const nose=new THREE.Object3D();nose.position.set(0,.05,1.08);head.add(nose);u.nose=nose;

  /* --- tail: seven tapering segments with spikes, ending in an ice blade --- */
  const tL=[.9,.85,.8,.75,.7,.65,.6],tR=[.5,.43,.36,.3,.24,.19,.14];u.tailRest=[-.55,.1,.1,.1,.1,.09,.06];u.tailSegs=[];
  par=rig;pos=[0,.15,-1.45];
  for(let i=0;i<7;i++){const j=J(par,...pos,'YXZ');j.rotation.x=u.tailRest[i];const L=tL[i],r=tR[i];
    j.add(MS(sphZ(16),tailM,0,0,-L*.5,r,r*.92,L*.95));
    j.add(MS(sph(1,10),belly,0,-r*.8,-L*.5,r*.6,.08,L*.42));
    const cr=MS(oct(1),ice,0,r*.86,-L*.45,.07,.12+r*.35,.07);cr.rotation.x=.5;j.add(cr);
    if(i>=2)[-1,1].forEach(s=>{const sp=MS(cone(.03,.18,5),plate,s*r*.85,r*.2,-L*.4);sp.rotation.set(1.2,0,s*.9);j.add(sp)});
    u.tailSegs.push(j);par=j;pos=[0,0,-L]}
  const tip=J(par,0,0,-tL[6]);u.tailTip=tip;
  tip.add(MS(oct(1),ice,0,0,-.55,.5,.1,.75));
  [-1,1].forEach(s=>{const b=MS(oct(1),ice,s*.38,0,-.15,.08,.06,.38);b.rotation.y=s*.7;tip.add(b)});
  tip.add(MS(oct(1),ice,0,.16,-.2,.06,.2,.2));
  u.tail=u.tailSegs[0];

  g.userData=u;g.scale.setScalar(1.95);
  g.updateMatrixWorld(true);u.wingSet.forEach(w=>updMembrane(w,0));
  return g;
}

/* ---------- wing membrane: rebuilt every frame from the bone positions ---------- */
function makeMembrane(w,u){
  const K=6,M=4,PN=4,vpp=K*(M+1),nV=PN*vpp+3;
  const pos=new Float32Array(nV*3),col=new Float32Array(nV*3),idx=[];
  for(let p=0;p<PN;p++){const o=p*vpp;for(let i=0;i<K-1;i++)for(let j=0;j<M;j++){const a=o+i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;idx.push(a,c,b,b,c,d)}}
  const t0=PN*vpp;idx.push(t0,t0+1,t0+2);
  const cA=new THREE.Color(0x163f6a),cB=new THREE.Color(0x9fe6ff),cc=new THREE.Color();
  for(let p=0;p<PN;p++)for(let i=0;i<K;i++)for(let j=0;j<=M;j++){const s=i/(K-1),q=j/M;cc.copy(cA).lerp(cB,clamp(.12+s*.78+Math.sin(Math.PI*q)*.12*s,0,1));const v=(p*vpp+i*(M+1)+j)*3;col[v]=cc.r;col[v+1]=cc.g;col[v+2]=cc.b}
  for(let v=t0;v<t0+3;v++){col[v*3]=cA.r;col[v*3+1]=cA.g;col[v*3+2]=cA.b}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(idx);
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.86,roughness:.42,metalness:.05,emissive:0x0b2c4a,emissiveIntensity:.9,depthWrite:false});
  const mesh=new THREE.Mesh(g,mat);mesh.castShadow=true;mesh.frustumCulled=false;w.root.add(mesh);w.mem=mesh;w.K=K;w.M=M;w.vpp=vpp;(u.memMats||(u.memMats=[])).push(mat);
}
const _mi=new THREE.Matrix4(),_mW=new V3(),_mS=new V3(),_mE=new V3(),_mH=new V3(),_mA=new V3(),_mB=new V3(),_mP=new V3(),_mC=new V3();
function updMembrane(w,billow){
  _mi.copy(w.root.matrixWorld).invert();
  const loc=(o,x,y,z,out)=>out.set(x,y,z).applyMatrix4(o.matrixWorld).applyMatrix4(_mi);
  const K=w.K,M=w.M,pos=w.mem.geometry.attributes.position.array;
  loc(w.wrist,0,0,0,_mW);_mS.set(0,0,0);loc(w.elbow,0,0,0,_mE);_mH.copy(w.H).applyMatrix4(w.rig.matrixWorld).applyMatrix4(_mi);
  const chain=(f,s,out)=>{const tp=f.userData.tip;return loc(f,tp.x*s,tp.y*s+Math.sin(Math.PI*s)*.06,tp.z*s,out)};
  for(let p=0;p<4;p++)for(let i=0;i<K;i++){const s=i/(K-1);chain(w.fingers[p],s,_mA);
    if(p<3)chain(w.fingers[p+1],s,_mB);else{_mB.lerpVectors(_mS,_mH,s);_mB.y-=Math.sin(Math.PI*s)*.15}
    for(let j=0;j<=M;j++){const q=j/M;_mP.lerpVectors(_mA,_mB,q);
      if(p<3)_mC.copy(_mW);else _mC.lerpVectors(_mW,_mS,q);
      _mP.lerp(_mC,Math.sin(Math.PI*q)*s*s*.24);_mP.y-=Math.sin(Math.PI*q)*Math.sin(Math.PI*s)*billow;
      const v=(p*w.vpp+i*(M+1)+j)*3;pos[v]=_mP.x;pos[v+1]=_mP.y;pos[v+2]=_mP.z}}
  const t0=4*w.vpp*3;pos[t0]=_mS.x;pos[t0+1]=_mS.y;pos[t0+2]=_mS.z;pos[t0+3]=_mE.x;pos[t0+4]=_mE.y;pos[t0+5]=_mE.z;pos[t0+6]=_mW.x;pos[t0+7]=_mW.y;pos[t0+8]=_mW.z;
  const gg=w.mem.geometry;gg.attributes.position.needsUpdate=true;gg.computeVertexNormals();
}

/* =====================================================================
   ACTS (wind-up -> active -> recovery) & pose smoothing
   ===================================================================== */
function bossAct(m,name,w,a,r,o={}){m.act=Object.assign({name,t:0,w,a,r,ev:{}},o);return m.act}
function actPh(a){const t=a.t;if(t<a.w)return ['w',a.w?t/a.w:1];if(t<a.w+a.a)return ['a',a.a?(t-a.w)/a.a:1];return ['r',a.r?Math.min(1,(t-a.w-a.a)/a.r):1]}
/* advances the act; returns true while it should block the AI */
function actTick(m,dt){const a=m.act;if(!a)return false;a.t+=dt;if(a.t>=a.w+a.a+a.r){m.act=null;const q=m.actQ&&m.actQ.shift();if(q)q();return false}return !!a.block}
function evOnce(a,k){if(!a.ev)a.ev={};if(a.ev[k])return false;a.ev[k]=1;return true}
function smoothPose(Q,T,dt,rates){for(const k in T){const r=rates[k]||6;Q[k]+=(T[k]-Q[k])*Math.min(1,dt*r)}}
const _wp=new V3(),_wd=new V3(),_wq=new V3();
function faceAngle(m,ang,dt,rate){let dr=ang-m.mesh.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));m.mesh.rotation.y+=dr*Math.min(1,dt*rate)}

/* =====================================================================
   CINEMATIC CAMERA DIRECTOR
   Shots blend over the normal follow camera with eased in/out weights.
   ===================================================================== */
const CAMD={shot:null,zoom:1};
const _c1=new V3(),_c2=new V3(),_c3=new V3(),_c4=new V3(),_cP=new V3(),_cL=new V3();
function cineOn(){return PREFS.cine!==false}
function setCineLock(on){S.cine=!!on;document.body.classList.toggle('cine',!!on)}
function camShot(type,o={}){
  if(!cineOn()||!S.running)return null;
  const cur=CAMD.shot;if(cur&&(cur.pri||0)>(o.pri||0)&&cur.t<cur.dur-cur.out)return null;
  if(cur&&cur.lock&&!o.lock)setCineLock(false);
  const s=Object.assign({type,t:0,dur:2,inT:.5,out:.6,pri:0,wmax:1},o);CAMD.shot=s;if(s.lock)setCineLock(true);return s}
function camReset(){CAMD.shot=null;setCineLock(false);camFog(0)}
/* clear the blizzard/fog a little while a cinematic shot looks across the arena */
function camFog(w){const f=scene.fog;if(!f)return;if(w>0){if(!CAMD.fog)CAMD.fog={n:f.near,f:f.far};f.near=CAMD.fog.n*(1+.8*w);f.far=CAMD.fog.f*(1+.9*w)}else if(CAMD.fog){f.near=CAMD.fog.n;f.far=CAMD.fog.f;CAMD.fog=null}}
function skipCine(){const s=CAMD.shot;if(!s)return;if(s.m&&s.m.intro>.45){s.m.intro=.45;s.m.skipped=1}s.t=Math.max(s.t,s.dur-s.out)}
function camDirect(dt,fp,fl){
  const s=CAMD.shot;if(!s)return;
  if(!S.running||(s.m&&s.m.dead&&s.type!=='death')){camReset();return}
  s.t+=dt;if(s.t>=s.dur){if(s.lock)setCineLock(false);CAMD.shot=null;camFog(0);return}
  const w=s.wmax*sstep(s.t/s.inT)*sstep((s.dur-s.t)/s.out);camFog(s.lock||s.type==='track'?w:0);if(w<=0)return;
  shotPose(s,fp,fl,_cP,_cL);fp.lerp(_cP,w);fl.lerp(_cL,w);
}
function bossPt(m,h,out){return out.set(m.x,gY(m.x,m.z)+(m.y||0)+h,m.z)}
function shotPose(s,fp,fl,op,ol){
  const m=s.m;
  if(s.type==='intro'){ /* low shot beside the hero looking up at the boss, then a slow orbit around it */
    const bx=m.x,bz=m.z,gy=gY(bx,bz),dx=bx-P.x,dz=bz-P.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
    const mx=lerp(P.x,bx,.42),mz=lerp(P.z,bz,.42),side=s.side||(s.side=1);
    _c1.set(clamp(mx-uz*s.R*.45*side,-A.w/2+1.5,A.w/2-1.5),gY(mx,mz)+s.H*.6,clamp(mz+ux*s.R*.45*side,-A.d/2+1.5,A.d/2-1.5));bossPt(m,s.lookH*.75,_c2);_c2.y=Math.min(_c2.y,gy+s.lookH+12);
    if(s.a0==null)s.a0=Math.atan2(P.x-bx,P.z-bz)-.6;
    const a=s.a0+Math.max(0,s.t-s.orbitAt)*s.spd;_c3.set(bx+Math.sin(a)*s.R,gy+s.H,bz+Math.cos(a)*s.R);_c4.set(bx,gy+s.lookH,bz);
    const k=sstep((s.t-s.orbitAt+.8)/1.6);op.lerpVectors(_c1,_c3,k);ol.lerpVectors(_c2,_c4,k);return}
  if(s.type==='track'){ /* pull back and up to keep a flying boss and its shadow in frame */
    op.copy(fp);op.y+=s.up||8;op.z+=s.back||6;bossPt(m,0,_c1);_c1.y=Math.min(_c1.y,gY(m.x,m.z)+11);ol.lerpVectors(fl,_c1,s.k||.45);return}
  if(s.type==='focus'){ /* lean in toward a mouth, a paw or the impact point */
    let tp;if(s.tp)tp=typeof s.tp==='function'?s.tp(_c1):_c1.set(s.tp.x,s.tp.y??gY(s.tp.x,s.tp.z)+1,s.tp.z);
    else if(s.head&&m.mesh.userData.head)tp=m.mesh.userData.head.getWorldPosition(_c1);else tp=bossPt(m,s.lookH||3,_c1);
    ol.lerpVectors(fl,tp,s.k||.4);_c2.subVectors(ol,fp).normalize();op.copy(fp).addScaledVector(_c2,s.zoom||3);return}
  if(s.type==='duo'){bossPt(m,s.lookH||2,_c1);const d=Math.hypot(_c1.x-fl.x,_c1.z-fl.z),z2=clamp(d/(s.fit||20),1,1.7)*(s.zoom||1);
    ol.lerpVectors(fl,_c1,s.k||.4);ol.y=Math.min(ol.y,fl.y+4);op.set(ol.x,ol.y+18.5*z2*CAMD.zoom,ol.z+12*z2*CAMD.zoom);return}
  if(s.type==='pull'){ /* wide view of the arena for area skills */
    op.copy(fp);op.y+=s.up||6;op.z+=s.back||5;if(s.tp)ol.lerpVectors(fl,_c1.set(s.tp.x,gY(s.tp.x,s.tp.z),s.tp.z),s.k||.3);else ol.copy(fl);return}
  op.copy(fp);ol.copy(fl);
}
/* camera shots used by every boss entrance */
function introCamera(m){
  const t=m.type,big={dragon:{dur:5.6,R:31,H:9.5,lookH:8.5,orbitAt:2.6,spd:.26},voidlord:{dur:5.6,R:33,H:10,lookH:9,orbitAt:2.6,spd:.26},treant:{dur:4.4,R:15,H:5.2,lookH:4.6,orbitAt:1.5,spd:.32},
    scorpion:{dur:4.2,R:14,H:4.6,lookH:2.4,orbitAt:1.6,spd:.34},bear3:{dur:4.4,R:16,H:5,lookH:3.4,orbitAt:1.7,spd:.32}}[t];
  if(big&&m.def.boss)camShot('intro',Object.assign({m,inT:.7,out:1.1,lock:true,pri:3},big));
  else if(m.def.mini)camShot('focus',{m,dur:1.9,inT:.4,out:.8,wmax:.55,zoom:4,k:.42,lookH:2,pri:1});
}

/* =====================================================================
   FROST DRAGON — pose, effects, skills, AI
   ===================================================================== */
function newDragonPose(){return {pitch:0,lift:0,crouch:0,spread:.15,raise:.6,flapAmp:.05,flapSpd:1,neck:0,neckYaw:0,head:0,jaw:.05,tailA:.1,tailS:1,tailSide:0,glowC:.3,glowM:0,pawL:0,pawR:0,yawOff:0,roll:0,phase:0,tph:0,prevFl:0}}
const DR_RATES={jaw:12,yawOff:9,pawL:11,pawR:11,crouch:8,pitch:7,flapAmp:5,glowC:4,glowM:5,neck:7,head:7,neckYaw:5,tailSide:7,spread:4,raise:4};
function poseDragon(m,dt){
  const u=m.mesh.userData,now=performance.now()/1000,Q=m.pose||(m.pose=newDragonPose());
  const br=Math.sin(now*2.1);
  const T={pitch:0,lift:0,crouch:.06+br*.025,spread:.1,raise:.62,flapAmp:.04,flapSpd:1.1,neck:br*.05,neckYaw:0,head:0,jaw:.04,tailA:.12,tailS:.9,tailSide:0,glowC:.35+.1*Math.sin(now*1.7),glowM:0,pawL:0,pawR:0,yawOff:0,roll:0};
  {let rel=Math.atan2(P.x-m.x,P.z-m.z)-m.mesh.rotation.y;rel=Math.atan2(Math.sin(rel),Math.cos(rel));T.neckYaw=clamp(rel,-.75,.75)}
  const air=m.st==='fly'||m.st==='skyUp'||m.st==='skyDown'||m.st==='sky'||(m.y||0)>.5;
  if(air){T.spread=1;T.raise=.12;T.flapAmp=.85;T.flapSpd=2.5;T.crouch=-.35;T.pitch=-.12;T.tailA=.22;T.tailS=1.6;T.neck=.15;T.glowC=.6}
  if(m.st==='skyDown'){const k=clamp(m.t/1.5,0,1);T.flapAmp=lerp(.55,.25,k);T.flapSpd=1.8;T.pitch=-.32;if(k>.75)T.crouch=.25}
  if(m.st==='skyPrep'||m.st==='flyPrep'){T.crouch=.8;T.spread=1;T.raise=.9;T.flapAmp=.08;T.neck=.35;T.jaw=.55;T.glowC=.85}
  if(m.landT>0){T.crouch=Math.max(T.crouch,.8*m.landT/.5);T.spread=.85;T.raise=.35}
  if(m.intro>0)introPoseDragon(m,T);
  const a=m.act;if(a)actPoseDragon(m,a,T);
  if(!(a&&a.snap!=null))Q.yawOff=Math.atan2(Math.sin(Q.yawOff),Math.cos(Q.yawOff));
  smoothPose(Q,T,dt,DR_RATES);
  if(a&&a.snap!=null)Q.yawOff=a.snap;
  Q.phase+=dt*Q.flapSpd*TAU;Q.tph+=dt*Q.tailS*TAU*.22;
  applyDragonPose(m,u,Q,now);u._lastQ=Q;u.deathPose=dragonDeathPose;
  dragonFx(m,u,Q,dt);
}
function applyDragonPose(m,u,Q,now){
  const R=u.rigG,br=Math.sin(now*2.1);
  R.position.y=u.hip0+Q.lift-Q.crouch*.42;R.rotation.set(Q.pitch,Q.yawOff,Q.roll);
  u.torso.scale.set(1+br*.012,1+br*.03,1);
  u.legsR.forEach(L=>{L.hip.rotation.x=-Q.pitch*.95-Q.crouch*.55;L.knee.rotation.x=Q.crouch*1.05;L.hock.rotation.x=-Q.crouch*.52});
  u.legsF.forEach(L=>{const pw=L.s<0?Q.pawL:Q.pawR;L.sh.rotation.x=-pw*1.25+Q.crouch*.35-Q.pitch*.25;L.el.rotation.x=-pw*1.05-Q.crouch*.45;L.wr.rotation.x=pw*.75+Q.crouch*.15;L.sh.rotation.z=L.s*pw*.15});
  const fl=Math.sin(Q.phase),fold=1-Q.spread;
  u.wingSet.forEach(w=>{const s=w.s;
    w.root.rotation.set(-fold*.15,s*fold*.85,s*(Q.raise+Q.flapAmp*fl));
    w.elbow.rotation.set(0,s*fold*2.0,s*Q.flapAmp*.14*Math.sin(Q.phase-.5));
    w.wrist.rotation.set(0,s*fold*.45,s*Q.flapAmp*.2*Math.sin(Q.phase-.9));
    w.fingers.forEach((f,i)=>f.rotation.set(0,s*fold*[1.45,1.0,.6,.25][i],s*Q.flapAmp*(.06+.04*i)*Math.sin(Q.phase-1.2-.18*i)))});
  const curl=[.34,.3,.24,.2,.15];
  u.necks.forEach((n,i)=>{n.rotation.x=u.neckRest[i]+Q.neck*curl[i]+br*.012;n.rotation.y=Q.neckYaw/5});
  u.head.rotation.x=u.headRest+Q.head-Q.neck*.2;u.jaw.rotation.x=Q.jaw*.85;
  u.tailSegs.forEach((sg,i)=>{sg.rotation.y=(Q.tailSide*.24+Q.tailA*Math.sin(Q.tph-i*.62))*(.45+i*.2);sg.rotation.x=u.tailRest[i]+.03*Math.sin(Q.tph*.7-i*.4)-(i===0?Q.pitch*.6:0)});
  const gc=Q.glowC,gm=Q.glowM;
  u.core.material.emissiveIntensity=.8+2.4*gc;u.coreLight.intensity=.5+3.2*gc;u.coreHalo.material.opacity=.06+.2*gc;u.veinMat.emissiveIntensity=.4+2.2*gc;
  u.core.scale.set(.2*(1+.18*gc),.3*(1+.18*gc),.16);
  u.mouthLight.intensity=gm*4.5;u.mouthGlow.material.opacity=gm*.6;
  u.eyeMats.forEach(e=>e.emissiveIntensity=1.2+gc*1.6);u.memMats.forEach(mm=>mm.emissiveIntensity=.65+gc*.7);
  if(m.mesh.visible){m.mesh.updateMatrixWorld(true);const bil=-Math.cos(Q.phase)*Q.flapAmp*.3+.06;u.wingSet.forEach(w=>updMembrane(w,bil))}
}
function introPoseDragon(m,T){
  const ti=m.introT-m.intro;
  if(ti<2.4){const late=ti>1.9;T.spread=1;T.raise=.1;T.flapAmp=late?.5:.85;T.flapSpd=late?1.7:2.4;T.crouch=-.4;T.pitch=late?-.38:-.12;T.tailA=.25;T.tailS=1.5;T.neck=.1;T.glowC=.6}
  else if(ti<2.85){T.crouch=.8;T.spread=.9;T.raise=.4;T.flapAmp=.1;T.neck=.35;T.head=.2}
  else if(ti<3.25){T.crouch=.35;T.neck=.75;T.head=.35;T.spread=.7;T.raise=.6;T.jaw=.25;T.glowC=.9;T.glowM=.4;T.neckYaw=0}
  else if(ti<4.4){const k=(ti-3.25)/1.15;T.pitch=-.52;T.pawL=1;T.pawR=.85;T.spread=1;T.raise=.95;T.flapAmp=.18;T.flapSpd=1.3;T.neck=k<.3?-.95:-.35;T.head=k<.3?-.25:-.45;T.jaw=k<.25?.3:1;T.glowC=1;T.glowM=k<.25?.6:1;T.crouch=.15;T.tailA=.3;T.neckYaw=0}
  else{T.crouch=.3;T.spread=.5;T.raise=.6}
}
function actPoseDragon(m,a,T){
  const [ph,k]=actPh(a);
  if(a.name==='breath'){
    if(ph==='w'){const e=sstep(k);T.neck=-.85*e;T.head=-.28*e;T.jaw=.12;T.glowC=.4+.6*e;T.glowM=e;T.pitch=-.14*e;T.crouch=.12;T.spread=.45;T.raise=.55;T.neckYaw=-.42*e}
    else if(ph==='a'){T.neck=.5;T.head=.18;T.jaw=1;T.neckYaw=-.42+.84*k;T.glowC=1;T.glowM=1;T.pitch=.06;T.crouch=.22;T.spread=.5;T.raise=.5;T.tailA=.2}
    else{T.jaw=.15*(1-k);T.glowM=.4*(1-k);T.neckYaw*=k}}
  else if(a.name==='gust'){
    if(ph==='w'){const e=sstep(k);T.crouch=.8*e;T.spread=1;T.raise=.9;T.flapAmp=.1;T.neck=.35*e;T.jaw=.3;T.glowC=.7}
    else if(ph==='a'){T.spread=1;T.raise=.15;T.flapAmp=.95;T.flapSpd=2.2;T.crouch=-.35;T.pitch=-.18;T.neck=-.25;T.jaw=k<.4?.8:.3;T.glowC=.9;T.tailA=.25;T.tailS=1.5}
    else{T.spread=1;T.raise=.3;T.flapAmp=.35*(1-k);T.crouch=k>.6?.7:-.2;T.pitch=-.25*(1-k)}}
  else if(a.name==='slam'){
    if(ph==='w'){const e=sstep(k);T.pitch=-.34*e;T.pawR=e;T.pawL=.25*e;T.neck=-.4*e;T.head=-.2*e;T.jaw=.55*e;T.glowC=.5+.4*e;T.spread=.6;T.raise=.75;T.crouch=.1}
    else if(ph==='a'){T.pitch=.08;T.pawR=-.25;T.neck=.35;T.head=.15;T.jaw=.9;T.glowC=1;T.crouch=.35;T.spread=.6;T.raise=.65}
    else T.crouch=.25*(1-k)}
  else if(a.name==='tail'){
    if(ph==='w'){const e=sstep(k);T.yawOff=-.95*e;T.tailSide=e;T.neckYaw=.6*e;T.neck=-.1;T.crouch=.28*e;T.tailA=.05;T.glowC=.6;a.snap=null}
    else if(ph==='a'){const e=eOut(k);a.snap=-.95+(TAU+.95)*e;T.tailSide=1-2*e;T.tailA=.02;T.crouch=.3;T.neck=.1;T.neckYaw=-.3}
    else{a.snap=null;T.tailSide=-(1-k);T.crouch=.25*(1-k)}}
  else if(a.name==='roar'){
    if(ph==='w'){const e=sstep(k);T.crouch=.4*e;T.neck=.7*e;T.head=.3*e;T.jaw=.2;T.glowC=.8;T.spread=.7;T.raise=.6}
    else if(ph==='a'){T.pitch=-.5;T.pawL=1;T.pawR=.85;T.spread=1;T.raise=.95;T.flapAmp=.15;T.neck=k<.25?-.95:-.35;T.head=k<.25?-.25:-.45;T.jaw=k<.2?.3:1;T.glowC=1;T.glowM=1;T.crouch=.15;T.neckYaw=0}
    else T.crouch=.35*(1-k)}
}
/* frost breath stream, nostril vapour, snow vortex, downstroke gusts, tail trail */
function frostDecal(x,z,r,life=3.2){const m=new THREE.Mesh(new THREE.CircleGeometry(r,18),new THREE.MeshBasicMaterial({color:BP.decal,transparent:true,opacity:.5,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(x,gY(x,z)+.07+Math.random()*.02,z);m.renderOrder=2;addFx(m,life,(e,k)=>{m.material.opacity=.5*(1-k*k);m.scale.setScalar(.5+.5*Math.min(1,e.t*5))})}
function roarWave(m,mouth){mouth.getWorldPosition(_wp);
  for(let i=0;i<70;i++){const a=rnd(0,TAU),b=rnd(-.4,.6),sp=rnd(8,18);emit(_wp.x,_wp.y,_wp.z,{col:BP.hit,col2:BP.s1,spd:0,dx:Math.cos(a)*Math.cos(b)*sp,dz:Math.sin(a)*Math.cos(b)*sp,vy:Math.sin(b)*sp*.5,life:.75,size:.9,grow:1.4,drag:.93})}
  shockwave(m.x,m.z,15,BP.ice,.7);ringFx(m.x,m.z,10,BP.main,.6);flash(m.x,m.z,BP.light,4);SFX.roar();shake(.95);
  if(!P.dead&&Math.hypot(P.x-m.x,P.z-m.z)<12&&!S.cine)P.slowT=Math.max(P.slowT,1.4)}
function dragonFx(m,u,Q,dt){
  if(!m.mesh.visible)return;
  const a=m.act,air=(m.y||0)>.5;
  if(!air&&Math.random()<dt*(2.5+9*Q.glowM)){u.nose.getWorldPosition(_wp);emit(_wp.x,_wp.y,_wp.z,{col:BP.vapor,col2:BP.hit,spd:.5,up:.9,vy:.3,life:.9,size:.45,grow:1.6,drag:.95,wind:.4})}
  /* breath: head-driven stream that lands on the ground ahead and leaves frost */
  if(a&&a.name==='breath'&&actPh(a)[0]==='a'){
    u.mouth.getWorldPosition(_wp);u.head.getWorldDirection(_wd);_wd.y=0;_wd.normalize();
    if(evOnce(a,'start')){SFX.ice();shake(.3)}
    for(let i=0;i<13;i++){const D=rnd(3,24),tx=m.x+_wd.x*D+rnd(-1,1)*D*.12,tz=m.z+_wd.z*D+rnd(-1,1)*D*.12,ft=rnd(.4,.65);
      emit(_wp.x,_wp.y,_wp.z,{col:i%3?BP.s1:BP.s2,col2:BP.vapor,spd:.6,dx:(tx-_wp.x)/ft,dz:(tz-_wp.z)/ft,vy:(gY(tx,tz)+.4-_wp.y)/ft,life:ft+.25,size:i%3?1.2:.8,grow:1.7,drag:.985})}
    a.fz=(a.fz||0)-dt;if(a.fz<=0){a.fz=.07;const D=rnd(6,23),tx=m.x+_wd.x*D,tz=m.z+_wd.z*D;frostDecal(tx,tz,rnd(1.1,2));emit(tx,gY(tx,tz)+.3,tz,{n:4,col:BP.decal,spd:2.5,up:1,life:.7,size:1,grow:1.4,drag:.92,wind:.5})}}
  /* airborne: snow vortex below and a gust ring on every downstroke */
  const fl=Math.sin(Q.phase);
  if(air||Q.flapAmp>.5){const h=m.y||0;if(h<14&&Math.random()<.8)for(let i=0;i<3;i++){const ang=rnd(0,TAU),r=rnd(2.5,8);emit(m.x+Math.cos(ang)*r,gY(m.x,m.z)+.3,m.z+Math.sin(ang)*r,{col:BP.vapor,spd:0,dx:-Math.sin(ang)*7+Math.cos(ang)*2,dz:Math.cos(ang)*7+Math.sin(ang)*2,vy:1.5,up:1.2,life:.8,size:rnd(.5,1),grow:1,drag:.95})}
    if(Q.prevFl>0&&fl<=0&&Q.flapAmp>.5&&h<12){shockwave(m.x,m.z,7,BP.vapor,.45);dustPuff(m.x,m.z,10,BP.dust,1.3);shake(.12)}}
  Q.prevFl=fl;
  /* tail whip: icy trail from the blade */
  if(a&&a.name==='tail'&&actPh(a)[0]==='a'){u.tailTip.getWorldPosition(_wp);for(let i=0;i<5;i++)emit(_wp.x,_wp.y,_wp.z,{col:BP.main,col2:BP.vapor,spd:1.5,up:.6,life:.5,size:.8,grow:.6,drag:.9});if(evOnce(a,'snd')){SFX.swing();SFX.ice()}}
  /* slam: the raised paw hits the ground */
  if(a&&a.name==='slam'&&actPh(a)[0]!=='w'&&evOnce(a,'hit')){u.legsF[1].paw.getWorldPosition(_wp);shockwave(_wp.x,_wp.z,9,BP.ice,.5);BP.burst(_wp.x,_wp.z,3,36);dustPuff(_wp.x,_wp.z,16,BP.dust,1.4);flash(_wp.x,_wp.z,BP.light,3);shake(.6);SFX.big()}
  /* roar shockwave (phase change) */
  if(a&&a.name==='roar'&&actPh(a)[0]==='a'&&actPh(a)[1]>.22&&evOnce(a,'roar'))roarWave(m,u.mouth);
  /* gust: lands with a shockwave */
  if(a&&a.name==='gust'&&actPh(a)[0]==='r'&&(m.y||0)<.15&&evOnce(a,'land')){shockwave(m.x,m.z,10,BP.ice,.6);BP.burst(m.x,m.z,5,40);shake(.55);SFX.big()}
}

/* ---------- dragon skills ---------- */
function dragonBreath(m){
  const pr=predict(m.x,m.z,30,.5),ex=pr.x-m.x,ez=pr.z-m.z,el=Math.hypot(ex,ez)||1,face=Math.atan2(ex/el,ez/el);
  bossAct(m,'breath',1.05,1.1,.55,{face});
  /* three sub-cones that land in order as the head sweeps across */
  for(let i=0;i<3;i++){const a=face+(i-1)*.28;aoeCone(m.x,m.z,Math.sin(a),Math.cos(a),.31,24,1.2+i*.38,300,{slow:2.5,col:BP.main,col2:BP.hit,poison:BP.curse})}
  SFX.ice();camShot('duo',{m,dur:3,inT:.6,out:.9,k:.42,lookH:4,fit:18,wmax:.9});
}
function dragonSlam(m,p2){
  bossAct(m,'slam',.6,.25,.65,{face:Math.atan2(P.x-m.x,P.z-m.z)});SFX.boss();
  const n=p2?16:11;
  for(let i=0;i<n;i++){const onP=i<3;const p=onP?predict(m.x,m.z,1,.9,1.5):{x:rnd(-A.w/2+2,A.w/2-2),z:rnd(-A.d/2+2,A.d/2-2)};
    const d=Math.hypot(p.x-m.x,p.z-m.z),delay=1.05+d*.032+(onP?.25:rnd(0,.25));
    aoeCircle(p.x,p.z,2.4,delay,220,{col:BP.main,col2:BP.hit,debris:BP.ice,slow:2.2,onHit:(x,z)=>iceSpikes(x,z,2.4)})}
  camShot('duo',{m,dur:2.8,inT:.5,out:.9,k:.35,lookH:2,fit:16,zoom:1.12,wmax:.9});
}
function dragonGust(m,p2){
  bossAct(m,'gust',.55,p2?3.3:2.3,.75,{face:Math.atan2(P.x-m.x,P.z-m.z)});SFX.roar();
  dragonBlades(m,p2);
  camShot('duo',{m,dur:p2?4.4:3.4,inT:.6,out:1,k:.38,lookH:4,fit:16,zoom:1.15,wmax:.9});
}
function dragonTail(m){
  bossAct(m,'tail',.75,.42,.6,{});
  aoeCircle(m.x,m.z,12,.96,280,{kb:7,kbFrom:m,slow:1.5,col:BP.main,col2:BP.hit,debris:BP.dust});
  camShot('duo',{m,dur:2,inT:.4,out:.7,k:.45,lookH:2,fit:16,wmax:.8});
}
function dragonRoar(m){bossAct(m,'roar',.45,1.2,.55,{face:Math.atan2(P.x-m.x,P.z-m.z)});camShot('duo',{m,dur:2.6,inT:.5,out:.8,k:.5,lookH:6,fit:16,zoom:1.1,pri:2})}
/* ice crystals bursting out of the ground (spike barrage) */
function iceSpikes(x,z,r){const base=gY(x,z),mat=BP.mat();
  for(let i=0;i<8;i++){const a=rnd(0,TAU),rr=i?rnd(.3,r*.85):0,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr,h=i?rnd(1.1,2.3):rnd(2.6,3.4),w=h*.2,d=i*.025;
    const c=new THREE.Mesh(oct(1),mat);c.rotation.set(rnd(-.35,.35),rnd(0,3),rnd(-.35,.35));c.position.set(px,base-h,pz);
    addFx(c,1.4+d,(e,k)=>{const t=e.t-d;const up=t<0?0:t<.12?eOut(t/.12):k>.72?1-(k-.72)/.28:1;c.position.set(px,base-h*.62+h*.78*up,pz);c.scale.set(w*(k>.72?1-(k-.72)/.28*.6:1),h,w)})}
  BP.burst(x,z,r,22);shockwave(x,z,r,BP.ice,.35);flash(x,z,BP.light,2);
}

/* ---------- dragon AI (new rig) ---------- */
const _AIdragonClassic=AI.dragon;
AI.dragon=function(m,dt,c){
  const u=m.mesh.userData;if(u.rig!=='frost')return _AIdragonClassic(m,dt,c);
  const p2=m.hp<m.maxHp*.5,mesh=m.mesh;m.noRot=1;m.landT=Math.max(0,(m.landT||0)-dt);
  if(m.st==='idle'&&Math.random()<.5)emit(m.x+rnd(-3,3),gY(m.x,m.z)+rnd(1,6),m.z+rnd(-3,3),{col:BP.ice,spd:.4,vy:.4,up:.5,life:1,size:.4,drag:.97,wind:.6});
  if(m.act){const a=m.act;if(a.face!=null)faceAngle(m,a.face,dt,7);
    if(a.name==='gust'){const [ph,k]=actPh(a);m.y=ph==='w'?0:ph==='a'?2.8*sstep((a.t-a.w)/.6):2.8*(1-sstep(k*1.35))}
    actTick(m,dt);return}
  if(p2&&!m.p2&&m.st==='idle'){m.p2=true;banner('Друга стадія!',m.void?'Безодня розкривається':'Дракон лютує');dragonRoar(m);m.dmgSince=0;setCd(m,'pat',2);setCd(m,'skyRe',30);return}
  const wantSky=(!m.sky1&&m.hp<m.maxHp*.75)||(!m.sky2&&m.hp<m.maxHp*.4)||(m.p2&&m.sky2&&cd(m,'skyRe',dt));
  if(m.st==='idle'&&wantSky){if(!m.sky1)m.sky1=1;else if(!m.sky2)m.sky2=1;setCd(m,'skyRe',40);
    m.st='skyPrep';m.t=.6;SFX.roar();camShot('track',{m,dur:2.6,inT:.5,out:.9,up:9,back:7,k:.5,pri:1});return}
  if(m.st==='skyPrep'){m.t-=dt;if(m.t<=0){m.st='skyUp';m.t=0;m.untarget=true;shockwave(m.x,m.z,11,0xeaf6ff,.6);dustPuff(m.x,m.z,24,0xdfeaf2,1.6);shake(.5);
      banner(m.void?'Повелитель злетів у Безодню!':'Дракон злетів у небо!',m.void?'Ухиляйся від куль Безодні: рух і скіли-ривки':'Ухиляйся від крижаних куль: рух і скіли-ривки')}return}
  if(m.st==='skyUp'){m.t+=dt;m.y=m.t*m.t*22;if(m.t>1.2){m.st='sky';m.t=p2?10:8.5;m.dropT=.6;mesh.visible=false}return}
  if(m.st==='sky'){m.t-=dt;m.dropT-=dt;
    if(m.dropT<=0){m.dropT=p2?.45:.58;m.drops=(m.drops||0)+1;
      const pts=[Math.random()<.7?{x:clamp(P.x+(P.vx||0)*.95+rnd(-.8,.8),-A.w/2+2,A.w/2-2),z:clamp(P.z+(P.vz||0)*.95+rnd(-.8,.8),-A.d/2+2,A.d/2-2)}:{x:clamp(P.x+rnd(-7,7),-A.w/2+2,A.w/2-2),z:clamp(P.z+rnd(-6,6),-A.d/2+2,A.d/2-2)}];
      if(m.drops%4===0)for(let q=0;q<2;q++)pts.push({x:clamp(P.x+rnd(-5,5),-A.w/2+2,A.w/2-2),z:clamp(P.z+rnd(-5,5),-A.d/2+2,A.d/2-2)});
      pts.forEach(p=>iceBall(p.x,p.z,1.25))}
    if(m.t<=0){const opts=DRAGON_PTS.map((p,i)=>i);m.pi=pick(opts);const [lx,lz]=DRAGON_PTS[m.pi];m.x=lx;m.z=lz;m.st='skyDown';m.t=0;mesh.visible=true;
      mesh.rotation.y=Math.atan2(P.x-lx,P.z-lz);
      aoeCircle(lx,lz,6.5,1.5,300,{kb:6,kbFrom:{x:lx,z:lz},col:BP.deep,col2:BP.main,debris:BP.dust});SFX.roar();
      camShot('focus',{m,dur:2.3,inT:.5,out:.8,zoom:2,k:.4,lookH:2,wmax:.75,pri:1})}
    return}
  if(m.st==='skyDown'){m.t+=dt;const k=Math.min(1,m.t/1.5);m.y=(1-k)*(1-k)*32;
    if(k>=1){m.st='idle';m.y=0;m.untarget=false;m.landT=.5;shake(.75);SFX.big();BP.burst(m.x,m.z,5,40);shockwave(m.x,m.z,10,BP.ice,.6);dustPuff(m.x,m.z,24,BP.dust,1.6);setCd(m,'pat',1.6)}return}
  if(m.st==='flyPrep'){m.t-=dt;if(m.t<=0){m.st='fly';m.t=0;shockwave(m.x,m.z,9,0xeaf6ff,.5);dustPuff(m.x,m.z,16,0xdfeaf2,1.4)}return}
  if(m.st==='fly'){m.t+=dt;const k=Math.min(1,m.t/1.5);m.x=lerp(m.sx,m.lx,k);m.z=lerp(m.sz,m.lz,k);m.y=Math.sin(k*Math.PI)*7;
    faceAngle(m,Math.atan2(m.lx-m.sx,m.lz-m.sz),dt,4);
    if(k>=1){m.st='idle';m.y=0;m.untarget=false;m.landT=.5;shake(.55);SFX.big();iceBurst(m.x,m.z,4,30);shockwave(m.x,m.z,9,0xbff4ff,.55)}return}
  faceAngle(m,Math.atan2(P.x-m.x,P.z-m.z),dt,3.2);
  if(m.dmgSince>m.maxHp*.08){m.dmgSince=0;const opts=DRAGON_PTS.map((p,i)=>i).filter(i=>i!==m.pi);m.pi=pick(opts);const [lx,lz]=DRAGON_PTS[m.pi];
    m.st='flyPrep';m.t=.38;m.sx=m.x;m.sz=m.z;m.lx=lx;m.lz=lz;m.untarget=true;SFX.roar();
    aoeCircle(lx,lz,6,1.9,300,{kb:6,kbFrom:{x:lx,z:lz},col:BP.deep,col2:BP.main,debris:BP.dust});camShot('track',{m,dur:2.4,inT:.4,out:.8,up:7,back:6,k:.45});return}
  if(!cd(m,'pat',dt))return;
  const close=c.d<13;let pats=p2?['rain','blades','breath','combo']:['rain','blades','breath'];if(close)pats=pats.concat(['tail','tail']);
  let pat=pick(pats);if(pat===m.lastPat)pat=pick(pats);m.lastPat=pat;
  if(pat==='rain')dragonSlam(m,p2);else if(pat==='blades')dragonGust(m,p2);else if(pat==='breath')dragonBreath(m);else if(pat==='tail')dragonTail(m);
  else{dragonSlam(m,p2);m.actQ=[()=>dragonGust(m,p2)]}
  setCd(m,'pat',p2?1.3:2);
  if(p2&&Math.random()<.35)for(let i=0;i<2;i++)spawnMob(BP.add,m.x+rnd(-5,5),m.z+rnd(-5,5));
  if(m.void&&pat!=='tail'&&Math.random()<.5)voidRifts(m,p2?4:3);
};

/* ---------- dragon intro ---------- */
function introDragon(m,dt,ti){
  const ev=m.iev||(m.iev={});m.mesh.rotation.y=Math.atan2(P.x-m.x,P.z-m.z);
  if(ti<2.4){m.y=Math.pow(1-ti/2.4,2)*30;
    if(Math.random()<.9){const a=rnd(0,TAU),r=rnd(2,9);emit(m.x+Math.cos(a)*r,gY(m.x,m.z)+rnd(.2,1.4),m.z+Math.sin(a)*r,{col:BP.hit,col2:BP.vapor,spd:2.5,up:rnd(1,3),life:.8,size:rnd(.35,.8),grow:.5,drag:.94})}}
  else m.y=0;
  if(ti>=2.4&&!ev.land){ev.land=1;if(!m.skipped){shockwave(m.x,m.z,11,BP.main,.65);BP.burst(m.x,m.z,6,60);dustPuff(m.x,m.z,30,BP.dust,1.8);shake(.85);SFX.big();flash(m.x,m.z,BP.light,4)}}
  if(ti>=3.55&&!ev.roar){ev.roar=1;if(!m.skipped)roarWave(m,m.mesh.userData.mouth)}
  if(ti>=4.45&&!ev.feet){ev.feet=1;if(!m.skipped){shockwave(m.x,m.z,7,0xbff4ff,.4);shake(.35)}}
}

/* =====================================================================
   ANCIENT OAK / ENT — trunk rig, root legs, elbowed arms, jaw, canopy
   ===================================================================== */
function buildTreant(big){
  const barkC=big?0x4a3524:0x6a4c30,mossC=big?0x3f6a26:0x5a8a32,leafC=big?0x2f5a1e:0x4a8a2e,leaf2C=big?0x47782a:0x62a83a,eyeC=big?0xffa030:0xc8ff40;
  const bark=barkMat('tb'+big,barkC,2,2),barkS=barkMat('ts'+big,barkC,1,1),dk=stdMat('tdk',0x120a05,{r:.9}),mossM=stdMat('tm'+big,mossC,{r:1,flat:true}),
    leafM=stdMat('tl'+big,leafC,{r:.9,flat:true}),leafM2=stdMat('tl2'+big,leaf2C,{r:.9,flat:true});
  const g=new THREE.Group(),rig=J(g,0,.2,0,'YXZ'),u={rig:'tree',rigG:rig,big,v2:1};
  const prof=[[.62,0],[.5,.5],[.44,1.2],[.47,1.9],[.42,2.5],[.3,2.95],[.05,3.05]];
  rig.add(MS(new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),16),bark));
  for(let i=0;i<9;i++){const a=i/9*TAU,pts=[],rad=[];for(let k=0;k<6;k++){const y=k/5*2.75,aa=a+k*.09,r=lerp(.6,.36,k/5)+.01;pts.push(new V3(Math.cos(aa)*r,y,Math.sin(aa)*r));rad.push(lerp(.075,.035,k/5))}rig.add(MS(tubeGeo(pts,rad,5),barkS))}
  for(let i=0;i<8;i++){const a=i*2.4+.5,y=.3+(i*.29)%2.2,r=lerp(.56,.42,y/2.5);rig.add(MS(dod(1),mossM,Math.cos(a)*r,y,Math.sin(a)*r,.16,.07,.16))}
  /* root legs */
  u.roots=[];for(let i=0;i<5;i++){const a=i/5*TAU+.31,ca=Math.cos(a),sa=Math.sin(a);const rg=J(rig,ca*.42,.28,sa*.42);
    rg.add(MS(curveGeo([[0,0,0],[ca*.4,-.08,sa*.4],[ca*.8,-.32,sa*.8],[ca*1.08,-.48,sa*1.08]],.22,.05,10,7),bark));
    rg.add(MS(curveGeo([[ca*.6,-.2,sa*.6],[ca*.8+sa*.2,-.36,sa*.8-ca*.2],[ca*.92+sa*.35,-.46,sa*.92-ca*.35]],.07,.02,6,5),barkS));
    rg.userData.ax=new V3(-sa,0,ca);u.roots.push(rg)}
  /* face: glowing eyes in deep sockets, heavy brows, knot nose, hinged bark jaw, moss beard */
  const face=J(rig,0,1.95,.42);u.face=face;u.head=face;
  const glowM=new THREE.MeshStandardMaterial({color:0xffffff,emissive:eyeC,emissiveIntensity:2});u.glowM=glowM;
  [-1,1].forEach(s=>{face.add(MS(sph(1,10),dk,s*.15,.05,-.03,.12,.1,.07));face.add(MS(sph(1,10),glowM,s*.15,.05,.03,.065,.05,.03));
    const brow=MS(box(.24,.08,.14),barkS,s*.14,.18,.02);brow.rotation.set(-.25,0,s*.35);face.add(brow)});
  const nose=MS(cone(.07,.24,5),barkS,0,-.06,.08);nose.rotation.x=Math.PI/2;face.add(nose);
  face.add(MS(box(.32,.14,.08),dk,0,-.26,-.02));face.add(MS(box(.22,.05,.02),glowM,0,-.25,.0));
  const jaw=J(face,0,-.3,-.02,'XYZ');u.jaw=jaw;jaw.add(MS(box(.36,.09,.14),barkS,0,-.04,.04));
  for(let k=-2;k<=2;k++)jaw.add(MS(cone(.025,.08,4),stdMat('ttooth',0xc8b890,{r:.7}),k*.06,.03,.08));
  for(let k=0;k<5;k++)jaw.add(MS(capsule(.025,.25+k%2*.12,5),mossM,-.12+k*.06,-.25-k%2*.06,.06));
  /* arms: shoulder knot, upper branch, elbow, forearm, twig fingers and thumb */
  u.arms=[-1,1].map(s=>{const sh=J(rig,s*.44,2.2,.05,'XYZ');
    sh.add(MS(limbGeo(new V3(0,0,0),new V3(s*.42,-.82,.1),.21,.15,.1,8,6),bark));sh.add(MS(sph(.22,8),barkS));
    const el=J(sh,s*.42,-.82,.1,'XYZ');el.add(MS(sph(.15,8),barkS));el.add(MS(limbGeo(new V3(0,0,0),new V3(s*.1,-.8,.22),.15,.1,.08,8,6),bark));
    const hd=J(el,s*.1,-.8,.22,'XYZ');
    [-.1,-.03,.04,.11].forEach((dx,i)=>hd.add(MS(curveGeo([[dx,0,0],[dx*1.4,-.18,.08],[dx*1.8,-.4,.1+(i===1||i===2?.05:0)]],.055,.008,8,5),barkS)));
    hd.add(MS(curveGeo([[-s*.08,0,.05],[-s*.16,-.12,.18],[-s*.12,-.28,.24]],.05,.008,6,5),barkS));
    sh.add(MS(ico(.2,0),leafM2,s*.22,-.3,.12));el.add(MS(ico(.15,0),leafM,s*.05,-.3,.12));
    const hp=new THREE.Object3D();hp.position.set(0,-.35,.08);hd.add(hp);
    return {sh,el,hd,hp,s}});
  u.armL=u.arms[0].sh;u.armR=u.arms[1].sh;
  /* canopy */
  const can=J(rig,0,3.0,-.12,'XYZ');can.scale.setScalar(.88);u.canopy=can;
  [[0,.35,0,1.1],[-.8,.05,.1,.85],[.8,.1,-.1,.85],[0,0,-.7,.8],[.2,.75,.1,.7],[-.4,.55,.5,.6],[.55,.45,.45,.55]].forEach(([x,y,z,s0],i)=>{
    can.add(MS(ico(s0*(big?1.15:1),1),i%2?leafM:leafM2,x,y,z));if(i)can.add(MS(limbGeo(new V3(0,-.15,0),new V3(x*.75,y*.7,z*.75),.12,.05,.05,6,4),barkS))});
  for(let i=0;i<6;i++){const a=i/6*TAU;can.add(MS(capsule(.03,.5+i%3*.2,5),mossM,Math.cos(a)*.9,-.55,Math.sin(a)*.7))}
  if(big)for(let i=0;i<7;i++){const s0=new THREE.Mesh(ico(.14,0),glowM);s0.position.set(Math.cos(i*2.1)*.9,.2+(i%3)*.3,Math.sin(i*2.1)*.8);can.add(s0)}
  g.userData=u;g.scale.setScalar(big?2.3:1.55);return g;
}
function newTreePose(){return {lean:0,twist:0,sway:0,lx:0,lo:0,le:0,rx:0,ro:0,re:0,jaw:0,glow:.4,shake:.1,crouch:0,wob:0}}
function poseTreant(m,dt){
  const u=m.mesh.userData,now=performance.now()/1000+(u.seed||(u.seed=Math.random()*9)),Q=m.pose||(m.pose=newTreePose());
  const T={lean:0,twist:0,sway:Math.sin(now*.9)*.035,lx:Math.sin(now*1.1)*.08,lo:.12,le:-.25,rx:-Math.sin(now*1.1)*.08,ro:.12,re:-.25,jaw:.06+.05*Math.sin(now*1.7),glow:.4+.15*Math.sin(now*2.3),shake:.1,crouch:0,wob:0};
  const mv=m.moving?1:0;
  if(mv){T.lean=.08;T.lx+=Math.sin(m.walk*1.3)*.25;T.rx-=Math.sin(m.walk*1.3)*.25}
  const arm=(s,x,o,e)=>{if(s<0){T.lx=x;T.lo=o;T.le=e}else{T.rx=x;T.ro=o;T.re=e}};
  if(m.intro>0){const ti=m.introT-m.intro;if(ti<2){arm(-1,-1.2,.5,-.6);arm(1,-1.2,.5,-.6);T.shake=.6;T.glow=.6}
    else{const k=(ti-2)/1.6;arm(-1,-2.5,.75,-.3);arm(1,-2.5,.75,-.3);T.jaw=k>.15?1:.4;T.lean=-.25;T.glow=1;T.shake=1.2}}
  if(m.st==='spinPrep'||m.st==='spin'){arm(-1,-.15,1.45,-.1);arm(1,-.15,1.45,-.1);T.jaw=.5;T.glow=.8;T.shake=.6;if(m.st==='spinPrep')T.twist=-.6*sstep(1-m.t/.6)}
  const a=m.act;
  if(a){const [ph,k]=actPh(a);
    if(a.name==='claw'){const s=a.side||1;
      if(ph==='w'){const e=sstep(k);arm(s,-2.75*e,.25,-.65*e);T.twist=-s*.35*e;T.lean=-.18*e;T.jaw=.45;T.glow=.4+.5*e}
      else if(ph==='a'){arm(s,.38,.05,-.05);T.twist=s*.3;T.lean=.3;T.crouch=.18;T.jaw=.8;T.glow=1}
      else{T.lean=.3*(1-k)}}
    else if(a.name==='roots'){
      if(ph==='w'){const e=sstep(k);arm(-1,-2.9*e,.35,-.5*e);arm(1,-2.9*e,.35,-.5*e);T.lean=-.16*e;T.jaw=.75*e;T.glow=.5+.5*e;T.shake=1}
      else if(ph==='a'){arm(-1,.62,.25,-.45);arm(1,.62,.25,-.45);T.lean=.34;T.crouch=.28;T.jaw=.9;T.glow=1;T.shake=.6}
      else{T.lean=.34*(1-k);T.crouch=.28*(1-k)}}
    else if(a.name==='sweep'){
      if(ph==='w'){const e=sstep(k);arm(1,-.3,1.35,-.15);T.twist=-.95*e;T.jaw=.4}
      else if(ph==='a'){arm(1,-.3,1.35,-.15);T.twist=1.15;T.lean=.12;T.jaw=.8}
      else{T.twist=1.15*(1-sstep(k))}}
    else if(a.name==='dizzy'){T.wob=1-k;arm(-1,.25,.35,-.1);arm(1,.25,.35,-.1);T.jaw=.5;T.glow=.25}}
  smoothPose(Q,T,dt,{lx:9,rx:9,le:9,re:9,lo:7,ro:7,twist:a&&a.name==='sweep'&&actPh(a)[0]==='a'?16:8,lean:8,jaw:10,crouch:9});
  const R=u.rigG;R.rotation.set(Q.lean,Q.twist,Q.sway+Math.sin(now*9)*.12*Q.wob);R.position.y=.2-Q.crouch*.35+(mv?Math.abs(Math.sin(m.walk*1.3))*.06:0);
  u.arms.forEach(A0=>{const s=A0.s;A0.sh.rotation.set(s<0?Q.lx:Q.rx,0,s*(s<0?Q.lo:Q.ro));A0.el.rotation.x=s<0?Q.le:Q.re;A0.hd.rotation.x=Math.sin(now*2+s)*.08});
  u.roots.forEach((rg,i)=>rg.quaternion.setFromAxisAngle(rg.userData.ax,mv?Math.max(0,Math.sin(m.walk*1.3+i*1.26))*.32:Math.sin(now*.7+i)*.02));
  u.jaw.rotation.x=Q.jaw*.55;u.glowM.emissiveIntensity=1.2+2.2*Q.glow;
  const sh=Q.shake;u.canopy.rotation.set(Math.sin(now*1.3)*.03*(1+sh)+Math.sin(now*17)*.02*sh,0,Math.sin(now*1.1)*.03*(1+sh)+Math.cos(now*15)*.02*sh);
  /* effects */
  if(sh>.5&&Math.random()<dt*14*sh){const c=u.canopy.getWorldPosition(_wp);emit(c.x+rnd(-2,2),c.y+rnd(-1,1),c.z+rnd(-2,2),{col:0x4a8a2a,col2:0x8ac040,spd:1.2,vy:-1.5,up:-.5,life:1.4,size:.35,drag:.97,wind:1})}
  if(m.st==='spin'&&Math.random()<.7){u.arms.forEach(A0=>{A0.hp.getWorldPosition(_wp);emit(_wp.x,_wp.y,_wp.z,{n:2,col:0x6aa040,col2:0x8a6a40,spd:5,up:1,life:.6,size:.4,drag:.95})})}
  if(a&&a.name==='claw'&&actPh(a)[0]!=='w'&&evOnce(a,'hit')){const A0=u.arms[(a.side||1)<0?0:1];A0.hp.getWorldPosition(_wp);shockwave(_wp.x,_wp.z,3.5,0xb0a070,.4);dustPuff(_wp.x,_wp.z,14,0x5a4a30,1.3);burst(_wp.x,_wp.z,6,0x4a3220,.4,5);shake(.4)}
  if(a&&a.name==='roots'&&actPh(a)[0]!=='w'&&evOnce(a,'hit')){u.arms.forEach(A0=>{A0.hp.getWorldPosition(_wp);dustPuff(_wp.x,_wp.z,10,0x5a4a30,1.2);burst(_wp.x,_wp.z,5,0x3a2a1a,.3,4)});ringFx(m.x,m.z,5,0x9aff40,.5);shake(.35)}
  if(a&&a.name==='sweep'&&actPh(a)[0]==='a'){u.arms[1].hp.getWorldPosition(_wp);emit(_wp.x,_wp.y,_wp.z,{n:3,col:0x8a6a40,col2:0x6aa040,spd:2,life:.5,size:.4})}
  if(m.intro>0&&m.introT-m.intro>2.3&&evOnce(m.iev||(m.iev={}),'roar')&&!m.skipped){shockwave(m.x,m.z,9,0x9aff40,.6);for(let i=0;i<40;i++)emit(m.x+rnd(-3,3),gY(m.x,m.z)+rnd(5,9),m.z+rnd(-3,3),{col:0x5a9a30,col2:0x9ac050,spd:6,up:2,life:1.2,size:.45,drag:.95,wind:1});SFX.roar();shake(.6)}
}

/* =====================================================================
   GIANT SCORPION — jointed legs, hinged pincers, curling tail
   ===================================================================== */
function buildScorpion(){
  const shellM=brMat('scs',()=>new THREE.MeshStandardMaterial({color:0xc8782a,roughness:.3,metalness:.35,envMap:ENVTEX,envMapIntensity:.7})),
    shell2=brMat('scs2',()=>new THREE.MeshStandardMaterial({color:0xa85e1e,roughness:.3,metalness:.35,envMap:ENVTEX,envMapIntensity:.7})),
    dark=stdMat('scd',0x5a3010,{r:.4,m:.3}),edge=stdMat('sce',0xe8a050,{r:.3,m:.6,env:.8}),tooth=stdMat('sct',0xf0e0c0,{r:.5});
  const venom=new THREE.MeshStandardMaterial({color:0xd8ffb0,emissive:0x80ff40,emissiveIntensity:1.4,roughness:.2});
  const g=new THREE.Group(),rig=J(g,0,.9,0,'YXZ'),u={rig:'scorp',rigG:rig,v2:1,venom};
  rig.add(MS(sph(1,18),shellM,0,0,.3,1.04,.43,1.17));
  for(let i=0;i<6;i++){rig.add(MS(dome(1,14),i%2?shell2:shellM,0,.2-i*.02,1.05-i*.48,.78-i*.04,.26,.37));
    rig.add(MS(tor(.6-i*.03,.025,Math.PI,4,16),edge,0,.2-i*.02,1.0-i*.48).rotateY(0))}
  for(let i=0;i<3;i++)rig.add(MS(sphZ(14),i%2?shell2:shellM,0,.02,-1.35-i*.55,.79-i*.11,.32-i*.04,.36));
  /* tail: six chained segments curling over the back, venom bulb and stinger */
  const tL=.5,tR=[.33,.3,.27,.24,.21,.18];u.tailRest=[.55,.5,.5,.5,.5,.45];u.tailSegs=[];let par=rig,pos=[0,.1,-2.45];
  for(let i=0;i<6;i++){const j=J(par,...pos,'XYZ');j.rotation.x=u.tailRest[i];const r=tR[i];
    j.add(MS(sphZ(14),i%2?shell2:shellM,0,0,-tL*.5,r,r*.9,tL*.66));j.add(MS(tor(r*1.02,.03,TAU,4,14),edge,0,0,-tL*.05));
    const sp=MS(cone(.05,.2,5),dark,0,r*.9,-tL*.5);sp.rotation.x=-.4;j.add(sp);u.tailSegs.push(j);par=j;pos=[0,0,-tL]}
  const st=J(par,0,0,-tL,'XYZ');u.stinger=st;st.add(MS(sph(.3,14),shellM,0,0,-.15));st.add(MS(sph(.17,10),venom,0,-.05,-.26));
  st.add(MS(curveGeo([[0,0,-.32],[0,-.06,-.62],[0,-.28,-.78]],.1,.01,10,8),venom));
  const vl=new THREE.PointLight(0x80ff40,.6,7,1.6);vl.position.set(0,-.1,-.4);st.add(vl);u.venomLight=vl;
  const tipO=new THREE.Object3D();tipO.position.set(0,-.28,-.78);st.add(tipO);u.stingTip=tipO;
  /* pincers: shoulder, elbow, hand with fixed finger and hinged finger */
  u.claws=[-1,1].map(s=>{const sh=J(rig,s*.72,.05,1.05,'XYZ');
    sh.add(MS(limbGeo(new V3(0,0,0),new V3(s*.42,.06,.5),.15,.12,.1,8,6),shellM));
    const el=J(sh,s*.42,.06,.5,'XYZ');el.add(MS(sph(.17,10),dark));el.add(MS(limbGeo(new V3(0,0,0),new V3(s*.05,.02,.55),.16,.14,.12,8,6),shell2));
    const hand=J(el,s*.05,.02,.55,'XYZ');hand.add(MS(sphZ(14),shellM,0,0,.18,.27,.22,.34));
    hand.add(MS(curveGeo([[s*.1,.04,.42],[s*.14,.05,.72],[s*.05,.04,.95]],.11,.02,10,7),shell2));
    for(let k=0;k<3;k++)hand.add(MS(cone(.025,.08,4),tooth,s*(.07-k*.01),.04,.55+k*.13).rotateZ(-s*Math.PI/2));
    const jaw=J(hand,-s*.06,-.02,.42,'XYZ');jaw.add(MS(curveGeo([[0,0,0],[-s*.06,-.01,.28],[s*.02,0,.5]],.09,.02,10,7),dark));
    for(let k=0;k<3;k++)jaw.add(MS(cone(.022,.07,4),tooth,s*.0,.0,.12+k*.12).rotateZ(s*Math.PI/2));
    const tp=new THREE.Object3D();tp.position.set(0,0,.7);hand.add(tp);
    return {sh,el,hand,jaw,tp,s}});
  /* eight legs: hip (swing), knee (lift) */
  u.sLegs=[];for(let i=0;i<8;i++){const s=i<4?-1:1,k=i%4,z=.72-k*.42;const hip=J(rig,s*.8,-.05,z,'YXZ');const base=s*(k-1.5)*.2;hip.rotation.y=base;
    hip.add(MS(limbGeo(new V3(0,0,0),new V3(s*.55,.35,0),.085,.065,.08,7,5),shellM));
    const knee=J(hip,s*.55,.35,0,'XYZ');knee.add(MS(sph(.085,8),dark));knee.add(MS(limbGeo(new V3(0,0,0),new V3(s*.42,-1.2,0),.07,.025,.05,7,6),shell2));
    u.sLegs.push({hip,knee,s,base,grp:((k%2===0)===(s<0))?0:1})}
  /* head: eight eyes and twitching mandibles */
  const head=J(rig,0,.15,1.25);u.head=head;
  [[-.16,.1,0,.075],[.16,.1,0,.075],[-.06,.17,.05,.05],[.06,.17,.05,.05],[-.25,.05,-.05,.04],[.25,.05,-.05,.04],[-.3,0,-.12,.035],[.3,0,-.12,.035]].forEach(e=>head.add(glow(sph(e[3],8),0xff2020,e[0],e[1],e[2])));
  u.mand=[-1,1].map(s=>{const md=J(head,s*.1,-.08,.18,'XYZ');md.add(MS(cone(.05,.25,5),dark,0,0,.1).rotateX(Math.PI/2));return md});
  g.userData=u;g.scale.setScalar(1.6);return g;
}
function poseScorpion(m,dt){
  const u=m.mesh.userData,now=performance.now()/1000,Q=m.pose||(m.pose={pitch:0,low:0,curl:0,clawUp:.1,openL:.2,openR:.2,snapL:0,snapR:0,stg:.3,legAmt:0,ph:0});
  const T={pitch:0,low:0,curl:Math.sin(now*1.4)*.05,clawUp:.12,openL:.2+.15*Math.sin(now*2.1),openR:.2+.15*Math.sin(now*2.1+1),snapL:0,snapR:0,stg:.35+.1*Math.sin(now*3),legAmt:m.moving?1:0};
  let legSpd=m.moving?10:0;
  if(m.st==='dig'){T.low=.5;T.pitch=.28;T.legAmt=1;legSpd=30;if(Math.random()<.8)dustPuff(m.x+rnd(-1.5,1.5),m.z+rnd(-1.5,1.5),3,0xc8a46a,1.1)}
  if(m.st==='emerge'||(m.intro>0&&m.introT-m.intro>1.2)){T.pitch=-.45;T.clawUp=1;T.openL=T.openR=1;T.curl=-.12;T.stg=1}
  const a=m.act;
  if(a){const [ph,k]=actPh(a);
    if(a.name==='tail'){if(ph==='w'){const e=sstep(k);T.curl=-.14*e;T.pitch=-.1*e;T.stg=.35+.65*e;T.clawUp=.35}
      else if(ph==='a'){T.curl=.3;T.pitch=.12;T.stg=1;T.clawUp=.2}else{T.curl=.3*(1-k)}}
    else if(a.name==='claw'){if(ph==='w'){const e=sstep(k);T.clawUp=.65*e;T.openL=T.openR=1;T.pitch=-.08*e}
      else if(ph==='a'){T.clawUp=.45;if(k<.5){T.snapL=1;T.openL=0;T.openR=1}else{T.snapR=1;T.openR=0;T.openL=.6}}else T.clawUp=.4*(1-k)}
    else if(a.name==='roar'){T.pitch=-.45;T.clawUp=1;T.openL=T.openR=1;T.curl=-.12;T.stg=1}}
  smoothPose(Q,T,dt,{curl:a&&a.name==='tail'&&actPh(a)[0]==='a'?22:8,snapL:16,snapR:16,openL:14,openR:14,pitch:7,clawUp:9,legAmt:6});
  Q.ph+=dt*legSpd;
  const R=u.rigG;R.rotation.x=Q.pitch;R.position.y=.9-Q.low*.5+(Q.legAmt>.1?Math.abs(Math.sin(Q.ph))*.03:0);
  u.tailSegs.forEach((sg,i)=>{sg.rotation.x=u.tailRest[i]+Q.curl*(i<2?.6:1);sg.rotation.y=Math.sin(now*1.6-i*.5)*.05});
  u.claws.forEach(C=>{const s=C.s,snap=s<0?Q.snapL:Q.snapR,op=s<0?Q.openL:Q.openR;
    C.sh.rotation.set(-Q.clawUp*.5-snap*.15,-s*snap*.45,s*Q.clawUp*.1);C.el.rotation.y=s*(.35-snap*.45);C.hand.rotation.x=-Q.clawUp*.25;C.jaw.rotation.y=-s*op*.55});
  u.sLegs.forEach(L=>{const ph=Q.ph+(L.grp?Math.PI:0),sw=Math.sin(ph),lift=Math.max(0,Math.cos(ph))*Q.legAmt;
    L.hip.rotation.y=L.base+L.s*.3*sw*Q.legAmt;L.hip.rotation.z=L.s*.18*lift;L.knee.rotation.z=L.s*.3*lift});
  u.mand.forEach((md,i)=>md.rotation.y=(i?-1:1)*(.15+.15*Math.sin(now*9+i)));
  u.venom.emissiveIntensity=.8+2.4*Q.stg;u.venomLight.intensity=.3+1.8*Q.stg;
  if(Q.stg>.7&&Math.random()<.4){u.stingTip.getWorldPosition(_wp);emit(_wp.x,_wp.y,_wp.z,{col:0x80ff40,spd:.5,up:-.5,life:.5,size:.3})}
  if(a&&a.name==='tail'&&actPh(a)[0]!=='w'&&evOnce(a,'spit')){u.stingTip.getWorldPosition(_wp);venomGlob(_wp.x,_wp.y,_wp.z,a.tx,a.tz,Math.max(.12,.85-a.t));SFX.poison()}
  if(a&&a.name==='claw'&&actPh(a)[0]==='a'){const k=actPh(a)[1];if(k>.1&&evOnce(a,'l')){u.claws[0].tp.getWorldPosition(_wp);sparks(_wp.x,_wp.y,_wp.z,0xffd090,10,6);SFX.swing()}
    if(k>.6&&evOnce(a,'r')){u.claws[1].tp.getWorldPosition(_wp);sparks(_wp.x,_wp.y,_wp.z,0xffd090,10,6);SFX.swing()}}
}
/* venom glob arcing from the stinger onto the telegraphed circle */
function venomGlob(x,y,z,tx,tz,T){const b=grp(new THREE.Mesh(sph(.3,10),stdMat('vglob',0xb0ff60,{e:0x60ff20,ei:1.4})),new THREE.Mesh(sph(.5,10),hmat(0x80ff40,.25,true)));
  const ty=gY(tx,tz)+.3;addFx(b,T,(e,k)=>{b.position.set(lerp(x,tx,k),lerp(y,ty,k)+Math.sin(k*Math.PI)*2.5,lerp(z,tz,k));if(Math.random()<.8)emit(b.position.x,b.position.y,b.position.z,{col:0x80ff40,spd:.4,life:.35,size:.4})})}

/* =====================================================================
   BEARS — one quadruped rig for the fat bear and the three-headed bear
   ===================================================================== */
function buildBearRig(o){
  const white=!!o.white,fur=white?0xe8ecf0:0x6a4a30,fur2=white?0xd0dae4:0x5a3c24,fur3=white?0xf6f8fb:0x7a5638,muzC=white?0xd8dde2:0xa8845a;
  const furM=stdMat('bf'+white,fur,{r:.95}),fur2M=stdMat('bf2'+white,fur2,{r:.95}),muzM=stdMat('bm'+white,muzC,{r:.9}),dk=stdMat('bdk',0x1a1210,{r:.6}),
    clawM=stdMat('bcl'+white,white?0x1a2430:0xe8dcc0,{r:.4,m:.2}),mouthM=stdMat('bmo',0x6a1a1a,{r:.7}),toothM=stdMat('bto',0xfaf4e8,{r:.4});
  const LH=o.legH,LZr=o.legZr,g=new THREE.Group(),rig=J(g,0,LH,LZr,'YXZ'),u={rig:'bear',rigG:rig,quad:1,v2:1,legH:LH,heads3:o.heads===3};
  const ry=y=>y-LH,rz=z=>z-LZr;
  const [bx,by,bz]=o.br;rig.add(MS(sph(1,22),furM,0,ry(o.bodyY),rz(0),bx,by,bz));
  rig.add(furCoat(o.furN,0,ry(o.bodyY)+.05,rz(-.05),bx*.97,by*.9,bz*.98,o.furS,[fur,fur2,fur3,fur2],{minY:-.35,noFront:1,seed:o.seed||11}));
  rig.add(MS(sph(1,16),muzM,0,ry(o.bodyY-.25),rz(.62),bx*.68,by*.72,bz*.38));
  rig.add(MS(sph(1,14),furM,0,ry(o.bodyY+.45),rz(.75),bx*.55,by*.45,bz*.42));
  if(o.ice){for(let i=0;i<9;i++){const h=.45+Math.sin(i/8*Math.PI)*.55;const c=MS(cone(.13+h*.1,h,5),iceMat(),(i%2?.18:-.18),ry(o.bodyY+by*.85)+h*.3,rz(1.1-i*.33));c.rotation.set(-.3,0,i%2?-.25:.25);rig.add(c)}
    [-1,1].forEach(s=>{for(let k=0;k<3;k++){const c=MS(oct(1),iceMat(),s*(1.05+k*.08),ry(2.1+k*.15),rz(.75-k*.25),.22-k*.04,.44-k*.08,.22-k*.04);c.rotation.z=-s*.6;rig.add(c)}})}
  if(!white){rig.add(MS(cyl(.025,.025,.9,6),stdMat('arrow',0x6a4a28,{r:.8}),.45,ry(2.55),rz(-.3)).rotateX(-.5));rig.add(MS(box(.5,.05,.02),dk,-.55,ry(2.1),rz(.95)).rotateZ(.5))}
  /* heads with hinged jaws */
  u.heads=[];u.necks=[];
  const mkHead=(par,s)=>{const h=J(par,0,.35,.45,'XYZ');
    h.add(MS(sph(1,16),furM,0,0,0,.44,.42,.44));h.add(furCoat(32,0,.02,-.06,.45,.43,.42,.1,[fur,fur2,fur3],{minY:-.5,noFront:1,seed:41+s*3,comb:.9}));
    const mz=MS(capsule(.17,.2,10),fur2M,0,-.06,.38);mz.rotation.x=Math.PI/2;h.add(mz,MS(sph(.085,8),dk,0,-.02,.6));
    [-1,1].forEach(e=>{h.add(o.ice?glow(sph(.06,8),0xff2020,e*.16,.12,.32):MS(sph(.06,8),dk,e*.17,.12,.34));h.add(MS(box(.14,.035,.04),fur2M,e*.17,.2,.34).rotateZ(e*-.3));
      const ear=MS(sph(.13,8),furM,e*.3,.32,0);ear.scale.z=.6;h.add(ear)});
    const jaw=J(h,0,-.2,.22,'XYZ');jaw.add(MS(box(.3,.08,.34),fur2M,0,-.03,.12),MS(box(.22,.03,.26),mouthM,0,.02,.1));
    for(let k=0;k<4;k++)jaw.add(MS(cone(.022,.08,4),toothM,-.09+k*.06,.06,.24));
    for(let k=-1;k<=1;k+=2)h.add(MS(cone(.03,.13,4),toothM,k*.08,-.17,.47).rotateX(Math.PI));
    h.userData.jaw=jaw;u.heads.push(h);return h};
  if(o.heads===3)[-1,0,1].forEach(s=>{const n=J(rig,s*.75,ry(2.2),rz(1.3),'YXZ');n.rotation.y=s*.35;n.add(MS(capsule(.3,.5,10),furM,0,.1,0).rotateX(.9));
    n.add(furCoat(30,0,.15,.05,.36,.42,.4,.12,[fur,fur2,fur3],{minY:-.4,seed:31+s*7}));mkHead(n,s);u.necks.push(n)});
  else{const n=J(rig,0,ry(1.9),rz(1.05),'YXZ');n.add(MS(capsule(.36,.35,10),furM,0,.12,.15).rotateX(.9));mkHead(n,0);u.necks.push(n);u.head=u.heads[0]}
  /* legs: shoulder/elbow/paw and hip/knee/paw */
  const leg=(x,y,z,L,front,seed)=>{const top=J(rig,x,y,z,'XYZ'),a=(L-.19)*.55,b=(L-.19)*.45;
    top.add(MS(limbGeo(new V3(0,0,0),new V3(0,-a,front?.05:-.08),.34,.27,.18,10,6),furM));top.add(furCoat(24,0,-a*.4,0,.34,a*.55,.34,.1,[fur,fur2],{minY:-.6,seed}));
    const mid=J(top,0,-a,front?.05:-.08,'XYZ');mid.add(MS(sph(.27,10),furM));mid.add(MS(limbGeo(new V3(0,0,0),new V3(0,-b,front?.02:.1),.27,.23,.08,10,5),furM));
    const paw=J(mid,0,-b,front?.02:.1,'XYZ');paw.add(MS(sph(1,10),fur2M,0,-.02,.08,.32,.17,.38));
    for(let k=0;k<4;k++)paw.add(MS(curveGeo([[-.15+k*.1,-.05,.35],[-.16+k*.105,-.06,.47],[-.16+k*.105,-.15,.52]],.04,.006,6,5),clawM));
    return {top,mid,paw,front,x}};
  const LX=o.legX,LZf=o.legZf;
  u.lf=[leg(-LX,.15,rz(LZf),LH+.15,1,5),leg(LX,.15,rz(LZf),LH+.15,1,6)];u.lr=[leg(-LX,0,0,LH,0,7),leg(LX,0,0,LH,0,8)];
  u.legL=u.lf[0].top;u.legR=u.lf[1].top;u.armL=u.lr[0].top;u.armR=u.lr[1].top;
  rig.add(MS(sph(.22,8),fur2M,0,ry(o.bodyY+.3),rz(-bz*.98)));
  g.userData=u;g.scale.setScalar(o.scale);return g;
}
function buildFatBear(white){return buildBearRig({white,heads:1,bodyY:1.4,br:[1.38,1.2,1.62],legX:.68,legZf:.8,legZr:-.78,legH:.85,furN:420,furS:.15,scale:1.35,seed:11})}
function buildBear3(){return buildBearRig({white:true,heads:3,bodyY:1.6,br:[1.32,1.1,1.65],legX:.75,legZf:.85,legZr:-.9,legH:1.0,furN:260,furS:.2,scale:1.7,ice:true,seed:21})}
function poseBear(m,dt){
  const u=m.mesh.userData,now=performance.now()/1000+(u.seed||(u.seed=Math.random()*9)),Q=m.pose||(m.pose={rear:0,crouch:0,pitch:0,headUp:0,jaw:.1,sw:0,swo:0,gal:0,ext:0,l0:0,l1:0,l2:0,mv:0});
  const T={rear:0,crouch:0,pitch:0,headUp:Math.sin(now*.8)*.05,jaw:.08+.05*Math.sin(now*1.9),sw:0,swo:0,gal:m.st==='charge'?1:0,ext:0,l0:0,l1:0,l2:0,mv:m.moving||m.st==='charge'?1:0};
  if(m.st==='wind'){const k=sstep(1-m.t/.65);T.rear=.95*k;T.headUp=1;T.jaw=1}
  if(m.st==='charge'){T.headUp=-.35;T.jaw=.6}
  if(m.st==='leapW'){T.crouch=.85;T.headUp=-.2}
  if(m.st==='leap'){const k=clamp(m.t,0,1);T.ext=1;T.headUp=.6;T.jaw=.9;T.pitch=-.18+.4*k}
  if(m.landT>0)T.crouch=Math.max(T.crouch,.8*m.landT/.4);
  if(m.intro>0&&m.type==='bear3'){const ti=m.introT-m.intro;if(ti<1.8){T.ext=1;T.jaw=.8;T.headUp=.5;T.pitch=-.2+.45*clamp(ti/1.8,0,1)}else if(ti<2.15)T.crouch=.8;else{T.rear=1;T.headUp=1.1;T.jaw=1}}
  const a=m.act;
  if(a){const [ph,k]=actPh(a);
    if(a.name==='rage'){if(ph==='w'){T.crouch=.45*sstep(k);T.headUp=-.3}else if(ph==='a'){T.rear=1;T.headUp=1.1;T.jaw=1}else T.rear=1-sstep(k)}
    else if(a.name==='bite'){if(ph==='w'){T.rear=.25*sstep(k);T.headUp=.35;T.jaw=.5}
      else if(ph==='a'){T.rear=.1;const t0=a.t-a.w;for(let i=0;i<3;i++){const ti=t0-.35-i*.16;T['l'+i]=ti>-.12&&ti<.16?1:0}T.jaw=.4}}
    else if(a.name==='swipe'){if(ph==='w'){T.sw=-sstep(k);T.rear=.25*sstep(k);T.headUp=.3;T.jaw=.7}else if(ph==='a'){T.sw=1;T.rear=.15;T.jaw=.9}else T.sw=1-sstep(k)}
    else if(a.name==='skid'){T.crouch=.5*(1-k);T.headUp=-.2}}
  smoothPose(Q,T,dt,{rear:7,crouch:9,l0:18,l1:18,l2:18,sw:12,jaw:12,ext:6,mv:7,gal:6});
  const R=u.rigG,LH=u.legH,ph=m.walk*(Q.gal>.5?1.6:1.15),mv=Q.mv,amp=lerp(.42,.75,Q.gal);
  R.rotation.set(-Q.rear*.9+Q.pitch,0,Math.sin(ph)*.035*mv*(1-Q.gal));R.position.y=LH-Q.crouch*.32+Math.abs(Math.sin(ph))*.07*mv;
  const legPose=(L,phase,isFront)=>{const sn=Math.sin(phase),bend=Math.max(0,Math.sin(phase+1.2))*.7*mv;
    if(isFront){L.top.rotation.x=sn*amp*mv-Q.rear*1.0-Math.sin(now*9+L.x*3)*.35*Q.rear-Q.ext*.75+Q.crouch*.45;L.mid.rotation.x=bend+Q.rear*.8-Q.crouch*.9;L.paw.rotation.x=-bend*.4+Q.crouch*.45}
    else{L.top.rotation.x=sn*amp*mv+Q.rear*.9+Q.ext*.65-Q.crouch*.55-Q.pitch;L.mid.rotation.x=bend+Q.crouch*1.0+Q.rear*.2;L.paw.rotation.x=-bend*.3-Q.crouch*.45}};
  const off=Q.gal>.5?0:Math.PI;
  legPose(u.lf[0],ph,1);legPose(u.lf[1],ph+off,1);legPose(u.lr[1],ph+(Q.gal>.5?Math.PI:0),0);legPose(u.lr[0],ph+off+(Q.gal>.5?Math.PI:0),0);
  if(Math.abs(Q.sw)>.01){const L=u.lf[1];L.top.rotation.x=-1.3*Math.abs(Q.sw)-.2;L.top.rotation.z=Q.sw<0?.55*-Q.sw:-.5*Q.sw;L.mid.rotation.x=-.5}else u.lf[1].top.rotation.z=0;
  u.necks.forEach((n,i)=>{const l=Q['l'+(u.heads3?i:1)]||0;n.rotation.x=(u.heads3?0:0)-Q.headUp*.55+l*.55+Q.rear*.25;n.userData.l=l});
  u.heads.forEach((h,i)=>{const l=u.necks[i].userData.l||0;h.rotation.x=Math.sin(now*1.2+i)*.06-Q.headUp*.25+l*.15;h.userData.jaw.rotation.x=Math.max(Q.jaw,l)*.55});
  if(Q.rear>.7&&Math.random()<.3)emit(m.x+rnd(-2,2),gY(m.x,m.z)+rnd(2,4),m.z+rnd(-2,2),{col:m.type==='bear3'?0xff4040:0xffa060,spd:.8,up:1.5,life:.6,size:.4});
  if(a&&a.name==='rage'&&actPh(a)[0]==='a'&&evOnce(a,'roar')){shockwave(m.x,m.z,8,0xff6060,.55);SFX.roar();shake(.5)}
  if(a&&a.name==='swipe'&&actPh(a)[0]==='a'&&evOnce(a,'hit')){u.lf[1].paw.getWorldPosition(_wp);sparks(_wp.x,_wp.y,_wp.z,0xffe0b0,10,7);SFX.swing()}
  if(a&&a.name==='bite'&&actPh(a)[0]==='a')for(let i=0;i<3;i++)if(Q['l'+i]>.8&&evOnce(a,'b'+i)){const h=u.heads[u.heads3?i:0];h.getWorldPosition(_wp);sparks(_wp.x,_wp.y,_wp.z,0xffffff,6,4);SFX.swing()}
  if(m.st==='charge'&&Math.random()<.6)dustPuff(m.x,m.z,2,m.type==='bear3'?0xdfeaf2:0x8a7a60,1);
  if(m.intro>0&&m.type==='bear3'&&m.introT-m.intro>2.3&&evOnce(m.iev||(m.iev={}),'roar')&&!m.skipped){shockwave(m.x,m.z,9,0xc8e8ff,.6);SFX.roar();shake(.6);for(let i=0;i<30;i++)emit(m.x+rnd(-2,2),gY(m.x,m.z)+rnd(3,5),m.z+rnd(-2,2),{col:0xe8f8ff,spd:4,up:2,life:.8,size:.5})}
}

/* ---------- worm and humanoid mini-boss accents (on top of the generic animation) ---------- */
function poseExtra(m,dt){
  const u=m.mesh.userData,now=performance.now()/1000;
  if(m.type==='worm'){const a=m.act;let rear=0,lunge=0;
    if(a&&a.name==='spit'){const [ph,k]=actPh(a);if(ph==='w')rear=sstep(k);else if(ph==='a'){rear=1-k;lunge=Math.sin(k*Math.PI)}}
    m.mesh.rotation.x=-rear*.28+lunge*.22+(m.st==='up'?Math.sin(now*1.7)*.05:0);m.mesh.rotation.z=m.st==='up'?Math.sin(now*1.3)*.06:0;
    if(u.head){u.head.rotation.x=.45-rear*.35+lunge*.5;if(m.st==='up')u.head.rotation.y=Math.sin(now*2)*.12}
    if(u.petals){const op=a&&a.name==='spit'?(rear>.3||lunge>.1?1.25:.9):m.st==='up'?.85+Math.sin(now*3)*.12:.5;u.petals.forEach(p=>p.rotation.x+=(op-p.rotation.x)*Math.min(1,dt*10))}
    if(a&&a.name==='spit'&&lunge>.5&&evOnce(a,'g')){u.head.getWorldPosition(_wp);emit(_wp.x,_wp.y,_wp.z,{n:16,col:0x80ff30,col2:0xc8ff60,spd:3,life:.5,size:.4})}
    return}
  if(m.type==='warchief'&&u.armR){
    if(m.st==='wind'){const k=1-clamp(m.t/.75,0,1);m.mesh.rotation.x=-.22*k;m.mesh.position.y-=.2*k;u.armR.rotation.x=-2.6*k;if(u.elbowR)u.elbowR.rotation.x=-.9*k;
      if(u.kneeL){u.kneeL.rotation.x=.9*k;u.kneeR.rotation.x=.9*k;u.legL.rotation.x=-.55*k;u.legR.rotation.x=-.4*k}if(Math.random()<.4)emit(m.x,gY(m.x,m.z)+.2,m.z,{col:0xff4020,spd:1,up:1.5,life:.5,size:.35})}
    else if(m.st==='charge'){m.mesh.rotation.x=.42;u.armR.rotation.x=-1.25;if(u.armL)u.armL.rotation.x=.6}}
  if(m.type==='troll'&&m.st==='leap'&&u.armL){const k=clamp(m.t,0,1);u.armL.rotation.x=u.armR.rotation.x=-2.8;if(u.elbowL){u.elbowL.rotation.x=u.elbowR.rotation.x=-.4}
    if(u.kneeL){u.kneeL.rotation.x=u.kneeR.rotation.x=1.1*Math.sin(k*Math.PI);u.legL.rotation.x=u.legR.rotation.x=-.7*Math.sin(k*Math.PI)}m.mesh.rotation.x=-.2+.5*k}
  if(m.type==='shaman'&&m.castT>0&&u.weapon){u.weapon.rotation.x=-.6*Math.min(1,m.castT*2);if(Math.random()<.5){u.weapon.getWorldPosition(_wp);emit(_wp.x,_wp.y+1,_wp.z,{col:0x40ff80,spd:1,up:1,life:.4,size:.35})}}
}
/* pose dispatcher for rigged bosses */
function poseRig(m,dt){const r=m.mesh.userData.rig;if(r==='frost')poseDragon(m,dt);else if(r==='tree')poseTreant(m,dt);else if(r==='scorp')poseScorpion(m,dt);else if(r==='bear')poseBear(m,dt)}
MOB.scorpion.build=buildScorpion;MOB.bear3.build=buildBear3;
Object.assign(MOB.dragon,{introT:4.8});Object.assign(MOB.treant,{introT:3.6});Object.assign(MOB.scorpion,{introT:3.4});Object.assign(MOB.bear3,{introT:3.6});

/* =====================================================================
   BOSS AI with staged skills (replaces the instant-cast versions)
   ===================================================================== */
AI.treant=function(m,dt,c){
  const p2=m.hp<m.maxHp*.5;if(actTick(m,dt))return;
  if(m.st==='spinPrep'){m.t-=dt;if(m.t<=0){m.st='spin';m.t=0}return}
  if(m.st==='spin'){m.t+=dt;const sp=Math.min(9.5,2+1.9*m.t);moveMob(m,c.ux,c.uz,sp,dt);m.mesh.rotation.y+=dt*(8+m.t*3);m.spinRot=1;
    if(cd(m,'spinHit',dt)){setCd(m,'spinHit',.35);ringFx(m.x,m.z,4.2,0x8aff40,.3);if(hitsPlayer(m.x,m.z,4.2))hurtPlayer(m.dmg*.6,{kb:3,kbFrom:m})}
    if(m.t>(p2?6:5)){m.st='idle';m.spinRot=0;setCd(m,'spin',p2?9:12);bossAct(m,'dizzy',0,0,.9,{block:1})}return}
  if(m.st==='claw'){m.t-=dt;if(m.t<=0)m.st='idle';return}
  if(cd(m,'spin',dt)&&m.st==='idle'&&(m.cds.spin=99)){m.st='spinPrep';m.t=.6;banner('Крутілка!','Тікай від Древнього Дуба');SFX.roar();camShot('pull',{dur:2.4,inT:.5,out:.9,up:6,back:5,tp:{x:m.x,z:m.z},wmax:.7});return}
  if(cd(m,'roots',dt)){setCd(m,'roots',p2?3.4:4.8);SFX.dig();bossAct(m,'roots',.8,.3,.55,{block:1,face:Math.atan2(c.ux,c.uz)});const n=p2?8:5;const t=lead(m.x,m.z,25);
    aoeCircle(t.x,t.z,2.2,1,m.dmg*1.2,{root:1,col:0x8a5a20,debris:0x5a3a22,onHit:(x,z)=>rootSpikes(x,z,2.2)});m.castT=.8;
    for(let i=1;i<n;i++)aoeCircle(P.x+rnd(-6,6),P.z+rnd(-6,6),2.2,1+i*.05,m.dmg*1.2,{root:1,col:0x8a5a20,debris:0x5a3a22,onHit:(x,z)=>rootSpikes(x,z,2.2)});
    camShot('focus',{m,dur:1.8,inT:.4,out:.7,zoom:2.5,k:.3,lookH:5,wmax:.5});return}
  if(c.d<7&&cd(m,'claw',dt)){setCd(m,'claw',p2?2:2.8);const side=(m.clawSide=-(m.clawSide||1));m.st='claw';m.t=.95;bossAct(m,'claw',.72,.15,.5,{side,face:Math.atan2(c.ux,c.uz)});
    const ox=m.x-c.uz*side*1.2,oz=m.z+c.ux*side*1.2;aoeLine(ox,oz,c.ux,c.uz,8,2.8,.78,m.dmg*1.8,{debris:0x5a3a22});SFX.swing();return}
  moveMob(m,c.ux,c.uz,c.sp*(p2?1.25:1),dt);
};
AI.ent=function(m,dt,c){
  if(actTick(m,dt))return;
  if(cd(m,'roots',dt)){setCd(m,'roots',3.6);SFX.dig();bossAct(m,'roots',.62,.25,.45,{block:1,face:Math.atan2(c.ux,c.uz)});const t=lead(m.x,m.z,25);
    aoeCircle(t.x,t.z,1.9,1,m.dmg*1.2,{root:.9,col:0x8a5a20,col2:0x6a4a20,debris:0x5a3a22,onHit:(x,z)=>rootSpikes(x,z,1.9)});m.castT=.7;
    for(let i=0;i<3;i++)aoeCircle(P.x+rnd(-5,5),P.z+rnd(-5,5),1.9,1.1,m.dmg,{root:.9,col:0x8a5a20,debris:0x5a3a22,onHit:(x,z)=>rootSpikes(x,z,1.9)});return}
  if(c.d<4.8&&cd(m,'sweep',dt)){setCd(m,'sweep',3);bossAct(m,'sweep',.55,.25,.45,{block:1});aoeCircle(m.x,m.z,4.8,.8,m.dmg*1.4,{kb:5,kbFrom:m,debris:0x5a3a22});return}
  if(c.d>3.5)moveMob(m,c.ux,c.uz,c.sp,dt);
};
AI.scorpion=function(m,dt,c){
  const p2=m.hp<m.maxHp*.5;if(actTick(m,dt))return;
  if(m.st==='dig'){m.t-=dt;if(m.t<=0){m.st='burrow';m.t=2.3;m.untarget=true;m.y=-5;m.mound=moundMesh();scene.add(m.mound);SFX.dig();dustPuff(m.x,m.z,20,0xc8a46a,1.4)}return}
  if(m.st==='burrow'){m.t-=dt;moveMob(m,c.ux,c.uz,9,dt);mndEns(m).position.set(m.x,groundY(m.x,m.z),m.z);m.mound.rotation.y+=dt*4;if(Math.random()<.4)burst(m.x,m.z,1,0xc8a46a,.2);
    if(m.t<=0||c.d<1.2){m.st='emerge';m.t=.8;aoeCircle(m.x,m.z,3.4,.8,m.dmg*1.8,{kb:5,kbFrom:m,debris:0xc8a46a})}return}
  if(m.st==='emerge'){m.t-=dt;m.y=m.t>.3?-5:-5*Math.pow(m.t/.3,2);if(m.t<=.3&&m.mound){scene.remove(m.mound);m.mound=null;dustPuff(m.x,m.z,30,0xc8a46a,1.5);SFX.dig()}
    if(m.t<=0){m.st='idle';m.untarget=false;m.y=0;SFX.roar();shake(.45);bossAct(m,'roar',0,.5,.4,{block:1});if(p2)for(let i=0;i<4;i++)spawnMob('scarab',m.x+rnd(-3,3),m.z+rnd(-3,3))}return}
  if(cd(m,'burrow',dt)){setCd(m,'burrow',p2?9:12);m.st='dig';m.t=.55;addText(m.x,2,m.z,'Підкоп!','#ffd080',1.3);return}
  if(cd(m,'tail',dt)){setCd(m,'tail',p2?3:4.2);const t=lead(m.x,m.z,20);bossAct(m,'tail',.55,.2,.35,{block:1,face:Math.atan2(c.ux,c.uz),tx:t.x,tz:t.z});
    aoeCircle(t.x,t.z,3,.85,m.dmg*1.3,{slow:2.5,poison:{dps:cDmg()*.5,t:4},col:0x80ff30,col2:0x80ff30,debris:0xc8a46a,onHit:(x,z)=>emit(x,gY(x,z)+.3,z,{n:40,col:0x80ff30,col2:0x30a010,spd:5,up:4,vy:2,life:.7,size:.45,grav:12})});return}
  if(c.d<4&&cd(m,'claw',dt)){setCd(m,'claw',1.6);bossAct(m,'claw',.3,.5,.3,{block:1,face:Math.atan2(c.ux,c.uz)});aoeCone(m.x,m.z,c.ux,c.uz,1.6,4,.4,m.dmg);timers.push({t:.25,fn:()=>aoeCone(m.x,m.z,c.ux,c.uz,1.6,4,.35,m.dmg)});return}
  const want=c.d>8?1:c.d<6?-1:0;if(Math.random()<dt*.35)m.strafe*=-1;
  const vx=-c.uz*m.strafe+c.ux*want*.8,vz=c.ux*m.strafe+c.uz*want*.8,l=Math.hypot(vx,vz)||1;moveMob(m,vx/l,vz/l,c.sp*(p2?1.15:1),dt);
};
AI.bear3=function(m,dt,c){
  const p2=m.hp<m.maxHp*.5;m.rage=(m.rage||0)-dt;m.landT=Math.max(0,(m.landT||0)-dt);const rs=m.rage>0?1.7:1;
  if(actTick(m,dt))return;
  if(m.st==='leapW'){m.t-=dt;if(m.t<=0){m.st='leap';m.t=0;dustPuff(m.x,m.z,10,0xdfeaf2,1.2)}return}
  if(m.st==='leap'){m.t+=dt;const k=Math.min(1,m.t/1);m.x=lerp(m.sx,m.lx,k);m.z=lerp(m.sz,m.lz,k);m.y=Math.sin(k*Math.PI)*5;
    if(k>=1){m.st='idle';m.y=0;m.landT=.4;shake(.5);SFX.big();shockwave(m.x,m.z,4,0xc8e8ff,.45);iceBurst(m.x,m.z,3,24)}return}
  if(cd(m,'rage',dt)){setCd(m,'rage',p2?11:15);m.rage=p2?7:5;SFX.roar();banner('Лють!','Ведмідь прискорився');ringFx(m.x,m.z,6,0xff3030,.6);bossAct(m,'rage',.3,.9,.4,{block:1});
    camShot('focus',{m,dur:1.9,inT:.4,out:.7,zoom:3,k:.35,lookH:4,wmax:.6});return}
  if(c.d>4&&cd(m,'leap',dt)){setCd(m,'leap',p2?4:6);m.st='leapW';m.t=.38;m.sx=m.x;m.sz=m.z;const t=lead(m.x,m.z,16);m.lx=t.x;m.lz=t.z;
    aoeCircle(t.x,t.z,3.6,1.38,m.dmg*1.8,{slow:2,col2:0x9fe8ff,debris:0xdde8f2});return}
  if(c.d<5&&cd(m,'bite',dt)){setCd(m,'bite',p2?1.6:2.2);bossAct(m,'bite',.25,.75,.4,{block:1,face:Math.atan2(c.ux,c.uz)});const ux=c.ux,uz=c.uz;
    for(let i=0;i<3;i++)timers.push({t:.25+i*.16,fn:()=>aoeCone(m.x,m.z,ux,uz,1.3,5.2,.35,m.dmg*.8,{col2:0xff4040})});SFX.roar();return}
  moveMob(m,c.ux,c.uz,c.sp*rs,dt);
};
AI.fatBear=function(m,dt,c){
  if(actTick(m,dt))return;
  if(m.st==='wind'){m.t-=dt;if(m.t<=0){m.st='charge';m.t=.6;m.hitP=false;SFX.roar();shake(.2)}return}
  if(m.st==='charge'){moveMob(m,m.cx,m.cz,19,dt);m.t-=dt;if(!m.hitP&&hitsPlayer(m.x,m.z,m.r+.4)){hurtPlayer(m.dmg*1.5,{kbx:m.cx,kbz:m.cz,kb:6});m.hitP=true}
    if(m.t<=0){m.st='idle';bossAct(m,'skid',0,0,.4,{block:1});dustPuff(m.x,m.z,12,0x8a7a60,1.2)}return}
  if(c.d>4&&c.d<15&&cd(m,'dash',dt)){setCd(m,'dash',4.2);m.st='wind';m.t=.65;m.cx=c.ux;m.cz=c.uz;m.face=Math.atan2(c.ux,c.uz);lineTele(m.x,m.z,m.cx,m.cz,12,3,.65);SFX.roar();return}
  if(c.d<3.6&&cd(m,'swipe',dt)){setCd(m,'swipe',1.6);bossAct(m,'swipe',.3,.15,.35,{block:1,face:Math.atan2(c.ux,c.uz)});aoeCone(m.x,m.z,c.ux,c.uz,2,3.8,.45,m.dmg);return}
  moveMob(m,c.ux,c.uz,c.sp,dt);
};
AI.worm=function(m,dt,c){
  actTick(m,dt);const mesh=m.mesh;
  if(m.st==='idle'||m.st==='under'){if(m.st==='idle'){m.st='under';m.t=rnd(2.2,3.2);m.untarget=true;m.act=null;m.mound=moundMesh();scene.add(m.mound);SFX.dig()}
    m.y=-6;moveMob(m,c.ux,c.uz,c.sp,dt);mndEns(m).position.set(m.x,groundY(m.x,m.z),m.z);m.mound.rotation.y+=dt*3;if(Math.random()<.3)burst(m.x,m.z,1,0xc8a46a,.2);
    m.t-=dt;if(m.t<=0||c.d<1.5){m.st='rise';m.t=.8;aoeCircle(m.x,m.z,2.8,.8,m.dmg*1.5,{kb:4,kbFrom:m,debris:0xc8a46a})}return}
  if(m.st==='rise'){m.t-=dt;if(m.t<=0){m.st='up';m.t=4.2;m.untarget=false;scene.remove(m.mound);m.y=-6;SFX.roar();shake(.3);dustPuff(m.x,m.z,24,0xc8a46a,1.5);burst(m.x,m.z,8,0xc8a46a,.5,6)}return}
  if(m.st==='up'){m.t-=dt;m.y=Math.min(0,m.y+dt*22);mesh.rotation.y=Math.atan2(P.x-m.x,P.z-m.z);
    if(m.y>=0&&!m.act&&cd(m,'spit',dt)){setCd(m,'spit',1.1);bossAct(m,'spit',.32,.16,.35);
      timers.push({t:.32,fn:()=>{if(m.dead||m.st!=='up')return;SFX.poison();const t=lead(m.x,m.z,12);
        eShoot(m.x,m.z,t.x,t.z,12,m.dmg*.8,{col:0x80ff30,size:.35,h:3.5,trail:0x80ff30,poison:{dps:cDmg()*.45,t:4},onEnd:(x,z)=>enemyZone(x,z,2,4,cDmg()*.6,{poison:1})})}})}
    if(m.t<=0){m.st='down';m.t=.6;SFX.dig();m.act=null}return}
  if(m.st==='down'){m.t-=dt;m.y-=dt*14;if(m.t<=0)m.st='idle';return}
};

/* =====================================================================
   ENTRANCES (cinematic) & DEATH POSES
   ===================================================================== */
const _doIntroOld=doIntro;
doIntro=function(m,dt){
  const u=m.mesh.userData;
  if(!m.introCam){m.introCam=1;introCamera(m)}
  if(!u.rig||(u.rig==='frost'&&!u.wingSet))return _doIntroOld(m,dt);
  m.intro-=dt;const ti=m.introT-Math.max(0,m.intro),k=1-Math.max(0,m.intro)/m.introT,t=m.type;
  if(u.rig==='frost')introDragon(m,dt,ti);
  else if(t==='treant'||t==='ent'){m.mesh.rotation.y=Math.atan2(P.x-m.x,P.z-m.z);const kr=t==='treant'?clamp(ti/2,0,1):k;m.y=-(1-kr)*7*m.mesh.scale.x/2.3;
    if(kr<1&&Math.random()<.7){dustPuff(m.x+rnd(-2,2),m.z+rnd(-2,2),2,0x5a4a30,1);burst(m.x+rnd(-2,2),m.z+rnd(-2,2),1,0x5a3a22,.2)}if(kr<1)shake(.05)}
  else if(t==='scorpion'){const ev=m.iev||(m.iev={});m.mesh.rotation.y=Math.atan2(P.x-m.x,P.z-m.z);
    if(ti<1.2){m.y=-6;if(!m.mound){m.mound=moundMesh();scene.add(m.mound);mndEns(m).position.set(m.x,gY(m.x,m.z),m.z)}m.mound.rotation.y+=dt*5;dustPuff(m.x,m.z,1,0xc8a46a,1);shake(.04)}
    else{if(m.mound){scene.remove(m.mound);m.mound=null;dustPuff(m.x,m.z,34,0xc8a46a,1.6);burst(m.x,m.z,10,0xc8a46a,.5,6);shake(.5);SFX.dig()}m.y=-4*Math.pow(1-clamp((ti-1.2)/.45,0,1),2)}
    if(ti>2&&!ev.roar){ev.roar=1;if(!m.skipped){SFX.roar();shockwave(m.x,m.z,6,0xffd080,.5);shake(.35)}}}
  else if(t==='bear3'){if(m.sx==null){m.sx=A.w/2+6;m.sz=m.z;m.fx=m.x;m.fz=m.z}const kl=clamp(ti/1.8,0,1);m.x=lerp(m.sx,m.fx,kl);m.y=Math.sin(kl*Math.PI)*9;
    m.mesh.rotation.y=-Math.PI/2;if(kl>=1&&m.sx!=null&&!m.landed){m.landed=1;m.x=m.fx;m.y=0;m.landT=.4;if(!m.skipped){shockwave(m.x,m.z,7,0xc8e8ff);iceBurst(m.x,m.z,4,30);shake(.7);SFX.big()}}}
  else{m.mesh.scale.setScalar(u.base*Math.max(.05,Math.min(1,k*1.1)));if(Math.random()<.6)emit(m.x,gY(m.x,m.z)+.2,m.z,{col:0xa060ff,spd:1.5,up:3,life:.6,size:.5});if(m.intro<=0)ringFx(m.x,m.z,3,0xa060ff,.5)}
  if(m.intro<=0){m.intro=0;m.untarget=false;m.y=0;m.mesh.scale.setScalar(u.base);if(m.mound){scene.remove(m.mound);m.mound=null}if(t==='bear3'&&m.fx!=null){m.x=m.fx;m.z=m.fz}}
};
/* the dragon collapses: crouch, neck droops, wings sag, light fades, then it sinks */
function dragonDeathPose(c,dt){
  const g=c.mesh,u=g.userData,k=Math.min(1,c.t/1.4),e=sstep(k);
  if(!c.init){c.init=1;c.y0=g.position.y;c.Q=Object.assign({},u._lastQ||newDragonPose());}
  const Q=c.Q;Q.crouch=lerp(.1,1.1,e);Q.pitch=.12*e;Q.roll=.22*e;Q.spread=lerp(Q.spread,.9,e);Q.raise=lerp(.6,-.35,e);Q.flapAmp=0;Q.neck=lerp(0,1.1,e);Q.head=.5*e;Q.jaw=.6;Q.glowC=.35*(1-e);Q.glowM=0;Q.pawL=Q.pawR=0;Q.tailA=.02;Q.yawOff=0;
  applyDragonPose({mesh:g},u,Q,performance.now()/1000);
  if(c.t>2.6)g.position.y=c.y0-(c.t-2.6)*1.2;
  if(c.t>5){scene.remove(g);return true}return false;
}

{const _km=killMob;killMob=function(m,silent){const boss=m&&m.def&&m.def.boss&&!m.dead;const x=m.x,z=m.z;_km(m,silent);
  if(boss&&!silent){camReset();camShot('focus',{tp:{x,y:gY(x,z)+3,z},dur:3.2,inT:.5,out:1.2,zoom:6,k:.55,wmax:.85,pri:4})}}}
