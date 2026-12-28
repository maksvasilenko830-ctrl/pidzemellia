/* =====================================================================
   BOSSART — the bosses rebuilt in the painted style.
   A small creature kit: sculpted heads lofted from cross-sections (skull,
   brow ridges, snout, nostrils, horns, crests, rows of teeth), lower jaws
   with tongues, glowing slit eyes, and smooth scaled tubes that follow a
   boss's joint chain every frame (necks, tails, tentacles), so the old
   animations drive the new bodies. Everything is vertex-coloured and
   merged (a few draw calls per boss).
   ===================================================================== */
const BA={v:new THREE.Vector3(),v2:new THREE.Vector3(),v3:new THREE.Vector3(),m:new THREE.Matrix4(),q:new THREE.Quaternion(),c:new THREE.Color()};
const baS=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
function baMat(k,o={}){return vcMat('ba_'+k,Object.assign({rim:.5,r:.6},o))}
function baGlow(col,ei=2){return brMat('baGl'+col+ei,()=>new THREE.MeshBasicMaterial({color:col}))}
function baClear(o){for(const c of o.children.slice()){if(c.isMesh&&!c.userData.keep)o.remove(c)}}
/* indexed grid → loose triangles for ArtBuf (rows × cols of points) */
function baGrid(P,rows,cols,closeU){const pos=[],idx=[];P.forEach(p=>pos.push(p.x,p.y,p.z));
  for(let i=0;i<rows-1;i++)for(let j=0;j<cols-(closeU?0:1);j++){const j2=(j+1)%cols,a=i*cols+j,b=i*cols+j2,c=(i+1)*cols+j,d=(i+1)*cols+j2;idx.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}

/* ---------- a lofted head: skull dome, brow ridges, long snout ---------- */
function baHeadGeo(o){const L=o.len||1.3,Wd=o.w||.75,H=o.h||.5,NZ=26,NT=20,P=[],z0=-L*.42,z1=L*.58;
  for(let i=0;i<NZ;i++){const t=i/(NZ-1),z=z0+(z1-z0)*t;
    const w=Wd*.5*(t<.3?.82+.18*Math.sin(t/.3*Math.PI/2):1-(t-.3)/.7*.62)*(1-.25*Math.pow(t,6)),brow=baS(.25,.38,t)*(1-baS(.4,.55,t))*(o.brow??.18),
      top=H*(t<.25?.75+.25*Math.sin(t/.25*Math.PI/2):1-(t-.25)/.75*.55)+brow*H,bot=H*.32*(1-t*.5);
    for(let j=0;j<NT;j++){const a=j/NT*TAU,ca=Math.cos(a),sa=Math.sin(a);let x=ca*w,y=sa>0?sa*top:sa*bot;
      if(sa>0)x*=1-.18*sa*sa;if(sa<0)x*=1+.06*sa;P.push(new THREE.Vector3(x,y,z))}}
  const tip=new THREE.Vector3(0,H*.18,z1+L*.05);for(let j=0;j<NT;j++)P.push(tip.clone());
  return baGrid(P,NZ+1,NT,true)}
function baJawGeo(o){const L=(o.len||1.3)*.9,Wd=(o.w||.75)*.86,NZ=18,NT=14,P=[],z0=-L*.32,z1=L*.62;
  for(let i=0;i<NZ;i++){const t=i/(NZ-1),z=z0+(z1-z0)*t,w=Wd*.5*(1-t*.55),d=(o.h||.5)*.34*(1-t*.45);
    for(let j=0;j<NT;j++){const a=Math.PI+j/(NT-1)*Math.PI,ca=Math.cos(a),sa=Math.sin(a);P.push(new THREE.Vector3(ca*w,sa*d,z))}}
  return baGrid(P,NZ,NT,false)}
/* paints a head: dark back, lighter sides, pale underside, speckled scales */
function baHeadPaint(pal,seed){const top=_ac(pal[0]),mid=_ac(pal[1]),low=_ac(pal[2]),sp=_ac(pal[3]||pal[0]);
  return (c,lv,nv)=>{const up=nv.y,n=artN3(lv.x*9+seed,lv.y*9,lv.z*9),n2=artN3(lv.x*22,lv.y*22+seed,lv.z*22);
    c.copy(low).lerp(mid,baS(-.6,0,up)).lerp(top,baS(.1,.8,up)*(.7+.3*n));if(n2>.68)c.lerp(sp,.35);c.multiplyScalar(.85+.3*n)}}
function baTeeth(buf,n,x0,x1,y,z0,z1,len,dir,col=0xf2ead2){const g0=new THREE.ConeGeometry(.035,len,5);g0.translate(0,len/2,0);
  for(let s=-1;s<=1;s+=2)for(let i=0;i<n;i++){const k=i/(n-1),x=s*(x0+(x1-x0)*k),z=z0+(z1-z0)*k,m=new THREE.Matrix4().makeRotationX(dir>0?Math.PI:0).setPosition(x,y,z);
    const sc=(1-k*.4)*(i===1?1.6:1),mm=new THREE.Matrix4().makeScale(sc,sc,sc);buf.addGeo(g0,m.multiply(mm),(c,lv)=>c.set(col).multiplyScalar(.7+.3*Math.min(1,Math.abs(lv.y)/len)))}g0.dispose()}
function baHorn(buf,pts,r0,r1,pal){const g=curveGeo(pts,r0,r1,14,7);const a=_ac(pal[0]),b=_ac(pal[1]);
  buf.addGeo(g,new THREE.Matrix4(),(c,lv,nv,v,i)=>{const t=Math.min(1,i/(g.attributes.position.count||1)*1.0);c.copy(a).lerp(b,baS(.3,1,t))});g.dispose()}
/* glowing slit eye: a bright ball, a dark slit and a soft glow */
function baEye(parent,x,y,z,r,col){const g=new THREE.Group();g.position.set(x,y,z);const ball=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),baGlow(col));ball.userData.outl=1;
  const slit=new THREE.Mesh(new THREE.BoxGeometry(r*.32,r*1.5,r*.4),brMat('baSlit',()=>new THREE.MeshBasicMaterial({color:0x050505})));slit.position.z=r*.78;slit.userData.outl=1;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp.scale.set(r*7,r*7,1);sp.renderOrder=9;
  g.add(ball,slit,sp);parent.add(g);return g}

/* ---------- a scaled tube that follows a chain of joints every frame ---------- */
function baTube(root,joints,o){const N=o.seg||34,R=o.rad||12,pos=new Float32Array((N+1)*(R+1)*3),nor=new Float32Array(pos.length),col=new Float32Array(pos.length),idx=[];
  for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+1,c=a+R+1,d=c+1;idx.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(idx);
  const top=_ac(o.pal[0]),mid=_ac(o.pal[1]),low=_ac(o.pal[2]),spot=_ac(o.pal[3]||o.pal[0]),cc=new THREE.Color();
  for(let i=0;i<=N;i++)for(let j=0;j<=R;j++){const t=i/N,a=j/R*TAU,back=Math.cos(a),n=artN3(t*o.len*3.5,Math.cos(a)*2,Math.sin(a)*2+(o.seed||0)),sc=((i+(j%2)*.5)%2<1)?1:.86;
    cc.copy(low).lerp(mid,baS(-.7,-.1,back)).lerp(top,baS(.1,.8,back));if(n>.7)cc.lerp(spot,.5);if(o.bands&&Math.sin(t*o.bands*TAU)>.6)cc.lerp(spot,.35);cc.multiplyScalar((.8+.3*n)*sc);col.set([cc.r,cc.g,cc.b],(i*(R+1)+j)*3)}
  const mesh=new THREE.Mesh(g,o.mat);mesh.frustumCulled=false;mesh.castShadow=true;mesh.userData.keep=1;root.add(mesh);
  const pts=Array.from({length:joints.length+(o.tipLen?1:0)},()=>new THREE.Vector3()),curve=new THREE.CatmullRomCurve3(pts,false,'centripetal');
  const T=new THREE.Vector3(),Nf=new THREE.Vector3(),Bf=new THREE.Vector3(),P_=new THREE.Vector3(),inv=new THREE.Matrix4(),tmp=new THREE.Vector3();
  const sp=o.spines?new THREE.InstancedMesh(o.spines.geo,o.spines.mat,o.spines.n):null;if(sp){sp.frustumCulled=false;sp.castShadow=true;root.add(sp)}
  const sm=new THREE.Matrix4(),sq=new THREE.Quaternion(),sv=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  mesh.userData.update=(fresh)=>{if(!fresh)root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();
    joints.forEach((jn,k)=>{pts[k].setFromMatrixPosition(jn.matrixWorld).applyMatrix4(inv)});
    if(o.tipLen){const L=joints.length,a=pts[L-1],b=pts[L-2];pts[L].copy(a).sub(b).normalize().multiplyScalar(o.tipLen).add(a)}
    Nf.copy(o.n0||{x:0,y:0,z:-1});let s=1;
    for(let i=0;i<=N;i++){const t=i/N;curve.getPoint(t,P_);curve.getTangent(t,T);
      Nf.addScaledVector(T,-Nf.dot(T));if(Nf.lengthSq()<1e-6)Nf.set(1,0,0).addScaledVector(T,-T.x);Nf.normalize();Bf.crossVectors(T,Nf);
      const r=o.r(t);for(let j=0;j<=R;j++){const a=j/R*TAU,ca=Math.cos(a),sa=Math.sin(a),fl=ca<0?1-.18*ca*ca:1;
        tmp.copy(Nf).multiplyScalar(ca*fl).addScaledVector(Bf,sa);const k=(i*(R+1)+j)*3;pos[k]=P_.x+tmp.x*r;pos[k+1]=P_.y+tmp.y*r;pos[k+2]=P_.z+tmp.z*r;nor[k]=tmp.x;nor[k+1]=tmp.y;nor[k+2]=tmp.z}
      if(sp&&i%Math.max(1,Math.round(N/o.spines.n))===0&&s<=o.spines.n&&i<N){const sc=o.spines.size(t);sq.setFromUnitVectors(up,Nf);sv.copy(P_).addScaledVector(Nf,r*.85);sm.compose(sv,sq,BA.v3.set(sc,sc,sc));sp.setMatrixAt(Math.min(o.spines.n-1,s-1),sm);s++}}
    g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;if(sp)sp.instanceMatrix.needsUpdate=true};
  return mesh}

/* =====================================================================
   MOTHER HYDRA — five serpent heads on smooth scaled necks, a mossy
   mound of a body with back plates, toxic pustules and a coiled tail
   ===================================================================== */
const HYD_PAL=[0x2e5220,0x5a8a34,0xd8cf80,0xb8ff5a];
/* five heads, five elements: shadow, acid, poison (the mother head), frost, fire */
const HYD_HEADS=[{k:'shadow',pal:[0x2a1640,0x4e2c6c,0xc8b0dc,0xc070ff],eye:0xd8a0ff},{k:'acid',pal:[0x4a4416,0x7c6c22,0xeadc96,0xfff040],eye:0xfff040},
  {k:'poison',pal:[0x26461a,0x46702a,0xd0c878,0xb8ff5a],eye:0xd8ff40},{k:'frost',pal:[0x1a3450,0x3a6c8e,0xdcf0fa,0x9fe6ff],eye:0xbff4ff},{k:'fire',pal:[0x4a1a0e,0x8a3616,0xecb878,0xff7a20],eye:0xffb040}];
function baHydraHead(H){const pal=H?H.pal:HYD_PAL,buf=new ArtBuf(),o={len:1.45,w:.8,h:.5,brow:.24},paint=baHeadPaint(pal,3);
  const hg=baHeadGeo(o);buf.addGeo(hg,new THREE.Matrix4().makeTranslation(0,.06,.42),paint);hg.dispose();
  /* brow ridges, nostril bumps, cheek spikes */
  [-1,1].forEach(s=>{const b=new THREE.SphereGeometry(.13,10,6);b.scale(1.5,.6,2.2);buf.addGeo(b,new THREE.Matrix4().makeRotationY(s*.25).setPosition(s*.22,.33,.38),paint);b.dispose();
    const n=new THREE.SphereGeometry(.05,8,5);buf.addGeo(n,new THREE.Matrix4().setPosition(s*.1,.18,1.18),c=>c.set(0x050805));n.dispose();
    for(let k=0;k<3;k++){const sp=new THREE.ConeGeometry(.04,.32-k*.06,5);sp.translate(0,.16,0);buf.addGeo(sp,new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-1.3,s*(.9+k*.15),0)).setPosition(s*(.34-k*.02),.05-k*.06,.1-k*.15),c=>c.set(0x1a2410));sp.dispose()}});
  /* horns sweeping back and a crest of spikes along the skull */
  [-1,1].forEach(s=>baHorn(buf,[[s*.2,.28,0],[s*.38,.42,-.35],[s*.42,.58,-.75],[s*.34,.8,-1.05]],.09,.012,[0x2a2414,0xd8cca0]));
  for(let k=0;k<6;k++){const sp=new THREE.ConeGeometry(.05,.32-k*.03,5);sp.translate(0,.16,0);buf.addGeo(sp,new THREE.Matrix4().makeRotationX(-.7).setPosition(0,.42-k*.03,.25-k*.17),c=>c.set(k%2?pal[0]:pal[3]).multiplyScalar(k%2?1:.6));sp.dispose()}
  baTeeth(buf,6,.2,.07,-.02,.25,1.05,.16,1);
  return buf.build()}
function baHydraJaw(H){const p=H?H.pal:HYD_PAL,buf=new ArtBuf(),paint=baHeadPaint([p[1],afxLight(p[1],.2),p[2]],5);const jg=baJawGeo({len:1.45,w:.8,h:.5});buf.addGeo(jg,new THREE.Matrix4().makeTranslation(0,0,.36),paint);jg.dispose();
  const tg=new THREE.SphereGeometry(.12,10,6);tg.scale(1,.35,3.2);buf.addGeo(tg,new THREE.Matrix4().setPosition(0,.02,.5),c=>c.set(0xb83a4a));tg.dispose();
  baTeeth(buf,5,.18,.06,.02,.2,.95,.13,-1);return buf.build()}
function baHydraBody(){const buf=new ArtBuf(),seed=7;
  const g=new THREE.IcosahedronGeometry(1,4),P=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const n=artN3(v.x*2.2+seed,v.y*2.2,v.z*2.2);v.multiplyScalar(1+(n-.5)*.28);if(v.y<-.2)v.y=-.2+(v.y+.2)*.3;P.setXYZ(i,v.x*2.5,v.y*1.45,v.z*3.2)}g.computeVertexNormals();
  const paint=baHeadPaint([0x1e2e14,0x34482a,0x7a7650,0x8aff5a],1);buf.addGeo(g,new THREE.Matrix4().makeTranslation(0,.35,-.8),paint);g.dispose();
  /* overlapping back plates in rows */
  for(let row=-1;row<=1;row++)for(let i=0;i<7;i++){const pl=new THREE.SphereGeometry(.5-Math.abs(row)*.12,8,5,0,TAU,0,Math.PI*.5);pl.scale(1,.35,1.2);
    const z=-3.1+i*.75,x=row*.95*(1-Math.abs(z+.8)/4.2),y=1.6-Math.abs(row)*.35-Math.pow((z+.8)/3.4,2)*.6;
    buf.addGeo(pl,new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-.35,0,row*.5)).setPosition(x,y,z),(c,lv,nv)=>c.set(0x1e2e12).lerp(_ac(0x4a6a2a),Math.max(0,nv.y)*.6));pl.dispose()}
  /* spine of tall spikes */
  for(let i=0;i<9;i++){const h=.55+Math.sin(i/8*Math.PI)*.5,sp=new THREE.ConeGeometry(.1,h,5);sp.translate(0,h/2,0);buf.addGeo(sp,new THREE.Matrix4().makeRotationX(-.5).setPosition(0,1.65-Math.pow((i-4)/5,2)*.4,-3.2+i*.7),c=>c.set(0x141a0c));sp.dispose()}
  /* a coiled tail around the front */
  const tail=curveGeo([[1.8,.1,-2.8],[2.9,.15,-1],[2.8,.1,1.4],[1.2,.08,2.6],[-.8,.06,2.7],[-2.2,.05,1.8]],.55,.08,30,10);buf.addGeo(tail,new THREE.Matrix4(),paint);tail.dispose();
  return buf.build()}
function baHydraPustules(body){const m=baGlow(0x9cff3a);for(let i=0;i<14;i++){const a=rnd(-2.4,2.4),z=rnd(-3,1.6),r=rnd(.08,.18),s=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),m);
    s.position.set(Math.sin(a)*2.2*Math.max(.35,1-Math.abs(z+.8)/4),1.0+rnd(-.25,.25),z);s.userData.outl=1;s.userData.keep=1;body.add(s)}}
{const _b=MOB.hydra.build;MOB.hydra.build=function(){const g=_b(),u=g.userData;try{
  const mat=baMat('hydra',{rim:.55}),body=u.body;baClear(body);const bm=new THREE.Mesh(baHydraBody(),mat);bm.castShadow=true;bm.receiveShadow=true;bm.userData.keep=1;body.add(bm);baHydraPustules(body);
  const heads=HYD_HEADS.map(H=>({H,head:baHydraHead(H),jaw:baHydraJaw(H)}));
  const spines={geo:(()=>{const q=new THREE.ConeGeometry(.08,.42,5);q.translate(0,.21,0);CACHED.add(q);return q})(),mat:brMat('baHydSp',()=>new THREE.MeshStandardMaterial({color:0x162010,roughness:.7})),n:8,size:t=>.6+.6*(1-t)};
  u.tubes=[];
  u.necks.forEach((n,i)=>{n.segs.forEach(s=>baClear(s));baClear(n.hd);baClear(n.jaw);
    const HH=heads[i%heads.length];n.elem=HH.H.k;const hm=new THREE.Mesh(HH.head,mat);hm.castShadow=true;hm.userData.keep=1;n.hd.add(hm);const jm=new THREE.Mesh(HH.jaw,mat);jm.castShadow=true;jm.userData.keep=1;n.jaw.add(jm);
    [-1,1].forEach(s=>baEye(n.hd,s*.27,.3,.6,.065,HH.H.eye));
    const tp=HH.H.pal;const tube=baTube(g,[n.root,...n.segs,n.hd],{mat,pal:[afxDark(tp[0],.1),tp[1],tp[2],tp[3]],len:5,seed:i*3,bands:5,seg:30,rad:12,n0:new THREE.Vector3(0,0,-1),
      r:t=>.56-.24*t+.06*Math.sin(t*Math.PI),spines});u.tubes.push(tube)});
  g.traverse(c=>{if(c.isMesh&&c.material&&c.material.map&&!c.userData.keep)c.visible=false})}catch(e){console.error(e)}return g}}
{const _p=TPOSE.hydra;TPOSE.hydra=function(m,dt){_p(m,dt);const u=m.mesh.userData;if(u.tubes){m.mesh.updateMatrixWorld(true);u.tubes.forEach(t=>t.userData.update(true))}}}
