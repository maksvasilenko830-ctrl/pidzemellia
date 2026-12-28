/* =====================================================================
   ART LANDS — painted scenery: soft lumpy tree crowns lit like clouds,
   mossy boulders, grass tufts that fade from dark roots to sunny tips,
   little flowers, sun shafts and drifting pollen.
   Every prop is built once per variant from merged, vertex-coloured
   geometry (one draw call each) and reused for the whole game.
   ===================================================================== */
const ARTL={geo:{},mat:{}};
function artRand(seed){let s=Math.abs(Math.floor(seed*7919))%2147483646+1;return()=>(s=s*16807%2147483647)/2147483647}
function artN3(x,y,z){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z);let xf=x-xi,yf=y-yi,zf=z-zi;xf=xf*xf*(3-2*xf);yf=yf*yf*(3-2*yf);zf=zf*zf*(3-2*zf);
  const h=(a,b,c)=>{let n=(a*374761393+b*668265263+c*1442695041)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
  const l=(a,b,t)=>a+(b-a)*t;
  return l(l(l(h(xi,yi,zi),h(xi+1,yi,zi),xf),l(h(xi,yi+1,zi),h(xi+1,yi+1,zi),xf),yf),l(l(h(xi,yi,zi+1),h(xi+1,yi,zi+1),xf),l(h(xi,yi+1,zi+1),h(xi+1,yi+1,zi+1),xf),yf),zf)}
function vcMat(key,o={}){if(!ARTL.mat[key]){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.r??.92,metalness:0,flatShading:!!o.flat,side:o.side||THREE.FrontSide});
  if(o.rim!=null)m.userData.rim=o.rim;CACHED.add(m);ARTL.mat[key]=m}return ARTL.mat[key]}
/* a list of loose triangles (position, normal, colour) merged into one geometry */
function ArtBuf(){this.p=[];this.n=[];this.c=[]}
ArtBuf.prototype.addGeo=function(g,mtx,colorFn,normalFn){const src=g.index?g.toNonIndexed():g,P=src.attributes.position,N=src.attributes.normal;
  const v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(mtx),c=new THREE.Color();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);nv.fromBufferAttribute(N,i);
    if(normalFn)normalFn(v,nv,i);
    const lv=v.clone();v.applyMatrix4(mtx);nv.applyMatrix3(nm).normalize();colorFn(c,lv,nv,v,i);
    this.p.push(v.x,v.y,v.z);this.n.push(nv.x,nv.y,nv.z);this.c.push(c.r,c.g,c.b)}
  if(src!==g)src.dispose();return this};
ArtBuf.prototype.build=function(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.computeBoundingSphere();CACHED.add(g);return g};
const _ac=(h)=>new THREE.Color(h);
/* lumpy foliage clump: noise-displaced sphere, flattened underside, cloud-like normals, dark-to-sunlit colours */
function artClump(buf,cx,cy,cz,r,seed,pal,o={}){
  const g=new THREE.IcosahedronGeometry(r,o.detail??2),P=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const n=artN3(v.x*1.9/r+seed,v.y*1.9/r+seed*.7,v.z*1.9/r-seed);let d=1+(n-.5)*(o.lump??.5);
    v.multiplyScalar(d);if(v.y<-r*.25)v.y=-r*.25+(v.y+r*.25)*.35;v.y*=o.sy??.9;P.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();
  const dark=_ac(pal[0]),mid=_ac(pal[1]),lit=_ac(pal[2]),tint=new THREE.Color(1,1,1).offsetHSL((artN3(seed,1,2)-.5)*.03,0,(artN3(seed,3,4)-.5)*.08);
  const m=new THREE.Matrix4().makeTranslation(cx,cy,cz);
  buf.addGeo(g,m,(c,lv,nv)=>{const t=Math.min(1,Math.max(0,(lv.y/r+.3)/1.2)),up=Math.max(0,nv.y),sp=artN3(lv.x*4+seed,lv.y*4,lv.z*4);
      c.copy(dark).lerp(mid,Math.min(1,t*1.4)).lerp(lit,Math.max(0,Math.min(1,(t-.5)*1.5))*(.25+.75*up)*(.55+.6*sp));c.multiply(tint)},
    (lv,nv)=>{const rad=lv.clone().normalize();nv.lerp(rad,.72).normalize()});
  g.dispose()}
/* tapered, slightly bent trunk or branch from a lathe profile */
function artTrunk(buf,mtx,prof,seed,pal,o={}){
  const g=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(Math.max(.001,p[0]),p[1])),o.seg??9),P=g.attributes.position,v=new THREE.Vector3();
  const H=prof[prof.length-1][1];
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const k=v.y/H,n=artN3(v.x*3+seed,v.y*1.7,v.z*3);const rr=1+(n-.5)*.35;v.x*=rr;v.z*=rr;
    v.x+=Math.sin(k*2.4+seed)*.08*k*(o.bend??1);v.z+=Math.cos(k*1.9+seed*1.3)*.06*k*(o.bend??1);P.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();const a=_ac(pal[0]),b=_ac(pal[1]),cc=_ac(pal[2]);
  buf.addGeo(g,mtx,(c,lv)=>{const ang=Math.atan2(lv.z,lv.x),st=artN3(Math.cos(ang)*2.2+seed,lv.y*.6,Math.sin(ang)*2.2);
    c.copy(a).lerp(b,Math.min(1,lv.y/H*1.6)).lerp(cc,st>.62?(st-.62)*2.2:0);if(lv.y<.25)c.multiplyScalar(.72+lv.y)});g.dispose()}

/* ---------- forest tree: six variants ---------- */
const TREE_PAL=[[0x0f2410,0x2c5a22,0x7aa83e],[0x112a12,0x356526,0x8cb446],[0x0e2216,0x2a5a2c,0x6fa04a],[0x1a2c12,0x3e6222,0x9eaa42]];
function artTreeGeo(v){const key='tree'+v;if(ARTL.geo[key])return ARTL.geo[key];const R=artRand(v+11),buf=new ArtBuf(),pal=TREE_PAL[v%TREE_PAL.length],bark=[0x2f1e12,0x5a3b22,0x7c5a38];
  const H=2.1+R()*.5;
  artTrunk(buf,new THREE.Matrix4(),[[.42,0],[.3,.18],[.22,.55],[.2,1.1],[.17,1.6],[.13,H],[.04,H+.25]],v,bark);
  for(let i=0;i<4;i++){const a=i/4*TAU+R(),m=new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeRotationZ(-1.25)).setPosition(Math.cos(a)*.3,.05,Math.sin(a)*.3);
    artTrunk(buf,m,[[.14,0],[.09,.25],[.03,.55]],v+i,bark,{seg:6,bend:.3})}
  for(let i=0;i<3;i++){const a=i/3*TAU+R()*2,m=new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeRotationZ(-.75-R()*.3)).setPosition(0,1.35+i*.25,0);
    artTrunk(buf,m,[[.08,0],[.06,.5],[.03,1.0]],v*3+i,bark,{seg:6,bend:.5})}
  const top=H+.5;artClump(buf,0,top+.3,0,1.1+R()*.2,v*1.3,pal);
  const n=8+(R()*4|0);for(let i=0;i<n;i++){const a=i/n*TAU+R()*.6,d=.85+R()*.5,y=top+(R()-.5)*1.1;artClump(buf,Math.cos(a)*d,y,Math.sin(a)*d,.5+R()*.32,v*7+i,pal,{lump:.6})}
  for(let i=0;i<3;i++){const a=R()*TAU;artClump(buf,Math.cos(a)*.45,top+.95+R()*.35,Math.sin(a)*.45,.55+R()*.2,v*5+9+i,pal,{lump:.6})}
  return ARTL.geo[key]=buf.build()}
function propTree(s=1){const g=new THREE.Group(),v=Math.floor(Math.random()*6);const m=new THREE.Mesh(artTreeGeo(v),vcMat('veg',{rim:.38}));m.castShadow=true;m.receiveShadow=true;g.add(m);
  g.scale.setScalar(s*.92);g.userData.sway=1;return g}
/* ---------- bushes ---------- */
function artBushGeo(v){const key='bush'+v;if(ARTL.geo[key])return ARTL.geo[key];const R=artRand(v+51),buf=new ArtBuf(),pal=TREE_PAL[(v+1)%TREE_PAL.length];
  const n=3+(R()*2|0);for(let i=0;i<n;i++){const a=i/n*TAU+R(),d=R()*.35;artClump(buf,Math.cos(a)*d,.3+R()*.12,Math.sin(a)*d,.36+R()*.18,v*11+i,pal,{detail:1,lump:.45})}
  if(v%2){const b=new THREE.IcosahedronGeometry(.055,1);for(let i=0;i<7;i++){const a=R()*TAU,y=.3+R()*.35;buf.addGeo(b,new THREE.Matrix4().makeTranslation(Math.cos(a)*.42,y,Math.sin(a)*.42),c=>c.setHex(i%3?0xc8243a:0xff5a6a))}b.dispose()}
  return ARTL.geo[key]=buf.build()}
function propBush(){const g=new THREE.Group();const m=new THREE.Mesh(artBushGeo(Math.floor(Math.random()*6)),vcMat('veg',{rim:.38}));m.castShadow=true;g.add(m);g.scale.setScalar(rnd(.85,1.25));return g}
/* ---------- boulders: chunky facets, darker underside, moss on top in green lands ---------- */
function artRockGeo(col,v,moss){const key='rock'+col+'_'+v+'_'+moss;if(ARTL.geo[key])return ARTL.geo[key];const R=artRand(v*13+3),buf=new ArtBuf(),base=_ac(col);
  const mk=(r,cx,cy,cz,sx,sy,sz,sd)=>{const g=new THREE.IcosahedronGeometry(r,1),P=g.attributes.position,q=new THREE.Vector3();
    for(let i=0;i<P.count;i++){q.fromBufferAttribute(P,i);const n=artN3(q.x*2.2+sd,q.y*2.2,q.z*2.2-sd);q.multiplyScalar(.78+n*.5);if(q.y<-r*.35)q.y=-r*.35;P.setXYZ(i,q.x*sx,q.y*sy,q.z*sz)}
    g.computeVertexNormals();
    buf.addGeo(g,new THREE.Matrix4().makeTranslation(cx,cy,cz),(c,lv,nv)=>{const up=nv.y,h=artN3(lv.x*3+sd,lv.y*3,lv.z*3);c.copy(base).multiplyScalar(.62+.38*Math.max(0,up*.5+.5)+(h-.5)*.22);
      if(up<-.2)c.multiplyScalar(.75);if(moss&&up>.48+h*.25)c.lerp(_ac(h>.5?0x4f7d2a:0x3c6a24),Math.min(1,(up-.48)*2.6))});g.dispose()};
  mk(.8,0,.32,0,1+R()*.4,.75+R()*.3,1+R()*.3,v);if(R()<.7)mk(.42,(R()-.5)*1.3,.15,(R()-.5)*1.3,1,.8,1,v+5);if(R()<.4)mk(.3,(R()-.5)*1.5,.1,(R()-.5)*1.5,1,.7,1,v+9);
  return ARTL.geo[key]=buf.build()}
function propRock(col,s=1){const g=new THREE.Group(),moss=typeof A!=='undefined'&&A&&(A.biome==='forest'||A.biome==='swamp');
  const m=new THREE.Mesh(artRockGeo(col,Math.floor(Math.random()*5),moss?1:0),vcMat('rock',{flat:true,r:.95,rim:.3}));m.castShadow=true;m.receiveShadow=true;m.rotation.y=rnd(0,TAU);g.add(m);g.scale.setScalar(s);return g}
/* ---------- fallen log with moss and a pale cut face ---------- */
function propLog(){const key='log';if(!ARTL.geo[key]){const buf=new ArtBuf();
    artTrunk(buf,new THREE.Matrix4().makeRotationZ(Math.PI/2).setPosition(1.2,.3,0),[[.3,0],[.32,.6],[.3,1.4],[.29,2.4]],4,[0x3a2616,0x5e3f26,0x7a5a3a],{bend:.2});
    const cap=new THREE.CircleGeometry(.29,12);buf.addGeo(cap,new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(1.21,.3,0),(c,lv)=>{const r=Math.hypot(lv.x,lv.y);c.setHex(0xc09a62).multiplyScalar(.8+.2*Math.sin(r*40))});cap.dispose();
    artClump(buf,.2,.55,0,.32,3,[0x234a18,0x3f7a2a,0x7aa848],{detail:1,sy:.45});artClump(buf,-.6,.52,.05,.25,8,[0x234a18,0x3f7a2a,0x7aa848],{detail:1,sy:.45});
    ARTL.geo[key]=buf.build()}
  const g=new THREE.Group(),m=new THREE.Mesh(ARTL.geo[key],vcMat('veg',{rim:.38}));m.castShadow=true;g.add(m);return g}
/* ---------- grass tufts: five curved blades, dark roots, sunny tips (one instanced draw) ---------- */
function artTuftGeo(h){const key='tuft'+h;if(ARTL.geo[key])return ARTL.geo[key];const p=[],n=[],c=[],R=artRand(h*97+1);
  for(let b=0;b<7;b++){const a=b/7*TAU+R()*.8,lean=.3+R()*.4,w=.055+R()*.025,bh=h*(.55+R()*.6),ox=Math.cos(a)*.05,oz=Math.sin(a)*.05,dx=Math.cos(a),dz=Math.sin(a),px=-dz,pz=dx;
    const seg=3,pts=[];for(let s=0;s<=seg;s++){const k=s/seg;pts.push([ox+dx*lean*k*k*bh,bh*k,oz+dz*lean*k*k*bh,w*(1-k*.92)])}
    for(let s=0;s<seg;s++){const A0=pts[s],B0=pts[s+1],k0=s/seg,k1=(s+1)/seg;
      const q=[[A0[0]-px*A0[3],A0[1],A0[2]-pz*A0[3],k0],[A0[0]+px*A0[3],A0[1],A0[2]+pz*A0[3],k0],[B0[0]+px*B0[3],B0[1],B0[2]+pz*B0[3],k1],[B0[0]-px*B0[3],B0[1],B0[2]-pz*B0[3],k1]];
      [[0,1,2],[0,2,3]].forEach(t=>t.forEach(i=>{const v=q[i];p.push(v[0],v[1],v[2]);n.push(0,1,0);const k=v[3];c.push(.8+.62*k*k,.84+.5*k,.8+.08*k)}))}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));CACHED.add(g);return ARTL.geo[key]=g}
function grass(n,cols,h){if(PREFS.quality==='low')n=Math.round(n*.5);else n=Math.round(n*2.4);h*=.62;
  const m=ARTL.mat.grass||(ARTL.mat.grass=(()=>{const mm=swayMat(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));mm.userData.rim=0;CACHED.add(mm);return mm})());
  const im=new THREE.InstancedMesh(artTuftGeo(Math.round(h*100)/100),m,n),d=new THREE.Object3D(),c=new THREE.Color(),base=cols.map(x=>new THREE.Color(x));
  /* tufts grow in patches (thicker toward the middle of a patch), with a few loners between them */
  const pc=[];for(let i=0;i<Math.max(6,n/14|0);i++)pc.push([rnd(-A.w/2+1,A.w/2-1),rnd(-A.d/2+1,A.d/2-1),rnd(.8,2.2)]);
  for(let i=0;i<n;i++){let x,z;if(Math.random()<.82){const q=pick(pc),a=rnd(0,TAU),r=q[2]*Math.sqrt(Math.random())*Math.random();x=q[0]+Math.cos(a)*r*1.6;z=q[1]+Math.sin(a)*r}else{x=rnd(-A.w/2+.5,A.w/2-.5);z=rnd(-A.d/2+.5,A.d/2-.5)}
    x=clamp(x,-A.w/2+.4,A.w/2-.4);z=clamp(z,-A.d/2+.4,A.d/2-.4);if(Math.abs(z)<2.2&&Math.random()<.7)z+=Math.sign(z||1)*2.2;
    d.position.set(x,groundY(x,z)-.02,z);d.rotation.set(0,rnd(0,TAU),0);d.scale.setScalar(rnd(.7,1.35));d.updateMatrix();im.setMatrixAt(i,d.matrix);
    c.copy(pick(base)).multiplyScalar(1.05+Math.random()*.25);im.setColorAt(i,c)}
  im.receiveShadow=true;world.add(im)}
/* ---------- flowers: five petals around a golden heart ---------- */
function artFlowerGeo(){if(ARTL.geo.flower)return ARTL.geo.flower;const buf=new ArtBuf();const pet=new THREE.SphereGeometry(.045,6,4);
  for(let i=0;i<5;i++){const a=i/5*TAU;buf.addGeo(pet,new THREE.Matrix4().makeTranslation(Math.cos(a)*.05,0,Math.sin(a)*.05).multiply(new THREE.Matrix4().makeScale(1.2,.35,1.2)),c=>c.setRGB(1,1,1),(lv,nv)=>nv.set(0,1,0))}
  const ctr=new THREE.SphereGeometry(.03,6,4);buf.addGeo(ctr,new THREE.Matrix4().makeTranslation(0,.012,0),c=>c.setRGB(1,.75,.18),(lv,nv)=>nv.set(0,1,0));
  const st=new THREE.CylinderGeometry(.008,.01,.22,4);buf.addGeo(st,new THREE.Matrix4().makeTranslation(0,-.11,0),c=>c.setRGB(.25,.5,.18));pet.dispose();ctr.dispose();st.dispose();
  return ARTL.geo.flower=buf.build()}
function flowers(n){const im=new THREE.InstancedMesh(artFlowerGeo(),vcMat('flower',{r:.8,rim:.2}),n),d=new THREE.Object3D(),c=new THREE.Color();
  const cols=[0xfff4f0,0xffd0e0,0xb8a8ff,0xfff0a0,0xff9ab0];
  for(let i=0;i<n;i++){const cx=rnd(-A.w/2+1,A.w/2-1),cz=rnd(-A.d/2+1,A.d/2-1),col=pick(cols),k=1+Math.floor(Math.random()*4);
    for(let j=0;j<k&&i<n;j++,i++){const x=cx+rnd(-.5,.5),z=cz+rnd(-.5,.5);d.position.set(x,groundY(x,z)+.2,z);d.rotation.set(0,rnd(0,TAU),0);d.scale.setScalar(rnd(.8,1.3));d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.setHex(col))}i--}
  world.add(im)}
/* ---------- painted forest floor ---------- */
{const _dt=detailTex;detailTex=function(kind){if(kind!=='forest')return _dt(kind);
  const S0=512,c=document.createElement('canvas');c.width=c.height=S0;const g=c.getContext('2d');g.fillStyle='rgb(222,222,222)';g.fillRect(0,0,S0,S0);
  const wrap=(f)=>{for(const ox of [-S0,0,S0])for(const oy of [-S0,0,S0]){g.save();g.translate(ox,oy);f();g.restore()}};
  const strokes=[];for(let i=0;i<520;i++)strokes.push([Math.random()*S0,Math.random()*S0,rnd(6,26),rnd(2,7),rnd(0,Math.PI),Math.random()<.5?255:120,rnd(.08,.2)]);
  wrap(()=>strokes.forEach(([x,y,a,b,r,v,al])=>{g.fillStyle=`rgba(${v},${v},${v},${al})`;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()}));
  const clov=[];for(let i=0;i<160;i++)clov.push([Math.random()*S0,Math.random()*S0,rnd(1.6,3.2),Math.random()<.6]);
  wrap(()=>clov.forEach(([x,y,s,l])=>{g.fillStyle=l?'rgba(255,255,230,.22)':'rgba(40,50,20,.2)';for(let k=0;k<3;k++){const a=k/3*TAU;g.beginPath();g.arc(x+Math.cos(a)*s,y+Math.sin(a)*s,s,0,TAU);g.fill()}}));
  const fl=[];for(let i=0;i<1800;i++)fl.push([Math.random()*S0,Math.random()*S0,Math.random()]);
  wrap(()=>fl.forEach(([x,y,r])=>{g.fillStyle=r<.5?'rgba(255,255,255,.16)':'rgba(30,30,10,.16)';g.fillRect(x,y,1.5+r*2,1.5)}));
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,4.4);t.anisotropy=8;return t}}
/* ---------- soft round particles (snow flakes, pollen, ash) ---------- */
ARTL.dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,30);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t})();
{const _mp=makeParticles;makeParticles=function(kind,w,d){_mp(kind,w,d);if(particles&&particles.pts){const m=particles.pts.material;m.map=ARTL.dot;m.size*=kind==='leaves'?1.4:1.8;m.needsUpdate=true;
  if(kind==='leaves'){m.color.setHex(0xe8f090);m.blending=THREE.AdditiveBlending;m.opacity=.7}}}}
/* ---------- sun shafts in the green lands ---------- */
ARTL.shaftTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.25,'rgba(255,255,255,.85)');gr.addColorStop(.85,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,256);
  const gx=g.getImageData(0,0,64,256);for(let y=0;y<256;y++)for(let x=0;x<64;x++){const e=Math.sin(x/63*Math.PI);gx.data[(y*64+x)*4+3]*=e*e}g.putImageData(gx,0,0);return new THREE.CanvasTexture(c)})();
function artShafts(n,col){const mat=new THREE.MeshBasicMaterial({map:ARTL.shaftTex,color:col,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const list=[];for(let i=0;i<n;i++){const x=rnd(-A.w/2+2,A.w/2-2),z=rnd(-A.d/2-1,A.d/2-4),h=rnd(9,13),w0=rnd(1.6,3.2);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w0,h),mat.clone());m.position.set(x,groundY(x,z)+h*.42,z);m.rotation.set(0,rnd(-.4,.4),-.38);m.renderOrder=3;world.add(m);list.push({m,ph:rnd(0,9),o:rnd(.1,.18)})}
  A.shafts=list}
{const _ba=buildArea;buildArea=function(...a){const r=_ba.apply(this,a);try{if(A&&A.biome==='forest'&&A.kind!=='boss'&&PREFS.quality!=='low')artShafts(A.kind==='corridor'||A.kind==='start'?2:4,0xfff2c0)}catch(e){console.error(e)}return r}}
{const _aw=animWorld;animWorld=function(dt){_aw(dt);if(A&&A.shafts){const t=performance.now()/1000;for(const s of A.shafts)s.m.material.opacity=s.o*(.75+.25*Math.sin(t*.6+s.ph))}}}

/* ---------- the green lands' own palette: deeper greens, warm sun, cool shade ---------- */
Object.assign(BIOMES.forest,{ground:[0x40662a,0x4a7030,0x385c24,0x567834],dirt:0x6e5536,sky:0x9cc0d8,fog:0x92ad9c,hemi:[0xd6e6ff,0x33401d,.84],sun:[0xffe7c2,1.08],
  bossGround:[0x2e4a20,0x385026,0x26401a,0x434f2a],bossFog:0x24281c,bossSky:0x1a2016});
/* ---------- ANCIENT OAK: a crown of painted leaves, warm bark, glowing heartwood ---------- */
function artTreant(g,big){const u=g.userData;if(!u||!u.canopy)return;const can=u.canopy;
  const drop=[];can.children.forEach(c=>{if(c.isMesh&&c.material&&c.material.flatShading)drop.push(c)});drop.forEach(c=>can.remove(c));
  const buf=new ArtBuf(),pal=big?[0x10261a,0x33652a,0xb4d870]:[0x14301a,0x3a6c28,0xaccc5a],S0=(big?1.15:1)*1.18;
  [[0,.4,0,1.15],[-.85,.1,.1,.85],[.85,.15,-.1,.85],[0,.05,-.75,.8],[.2,.85,.1,.75],[-.45,.65,.5,.62],[.6,.5,.5,.58],[-.65,.55,-.5,.58],[.8,.65,-.55,.52],[0,1.2,-.2,.62],[-.2,.1,.85,.6],[1.05,-.15,.3,.5],[-1.05,-.1,-.3,.5]].forEach(([x,y,z,r],i)=>artClump(buf,x*1.1,y,z*1.1,r*S0*.92,i*3.7+(big?1:2),pal,{lump:.62}));
  /* drooping leaf tufts and thin moss strands under the rim of the crown */
  for(let i=0;i<10;i++){const a=i/10*TAU+.2,r=1.15+Math.sin(i*1.7)*.15;artClump(buf,Math.cos(a)*r*1.1,-.45-Math.sin(i*2.3)*.1,Math.sin(a)*r*.95,.26,40+i,pal,{detail:1,lump:.5,sy:1.3})}
  for(let i=0;i<16;i++){const a=i/16*TAU+.1,r=1.0+Math.sin(i*2.9)*.2,L=.5+(i%4)*.18;const cg=new THREE.CylinderGeometry(.018,.006,L,4);cg.translate(0,-L/2,0);
    buf.addGeo(cg,new THREE.Matrix4().makeTranslation(Math.cos(a)*r,-.55,Math.sin(a)*r*.85),c=>c.setHex(0x5a7a34).multiplyScalar(.75+((i*37)%10)/25));cg.dispose()}
  const crown=new THREE.Mesh(buf.build(),vcMat('veg',{rim:.38}));crown.castShadow=true;can.add(crown);u.crown=crown;
  /* warm bark ridges over a darker trunk so the shape reads in the dark grove */
  g.traverse(o=>{if(o.isMesh&&o.material&&o.material.map&&o.material.bumpMap&&!o.material.userData.artWarm){const ridge=o.geometry&&o.geometry.type!=='LatheGeometry';o.material.color.setHex(ridge?(big?0x8a6644:0x9a7450):(big?0x4a3422:0x5a4028));o.material.userData.artWarm=1}});
  /* leaf clusters on the shoulders and elbows */
  [u.armL,u.armR].forEach((a,i)=>{if(!a)return;const rm=[];a.traverse(c=>{if(c.isMesh&&c.material&&c.material.flatShading)rm.push(c)});rm.forEach(c=>{const p=c.position.clone(),par=c.parent;par.remove(c);
    const lb=new ArtBuf();artClump(lb,0,0,0,.24,i*9+p.x*3,pal,{detail:1,lump:.55});const m=new THREE.Mesh(lb.build(),vcMat('veg',{rim:.38}));m.position.copy(p);par.add(m)})});
  /* glowing heartwood cracks on the trunk, they pulse with the eyes */
  if(u.rigG){const crk=ARTL.mat.crack||(ARTL.mat.crack=(()=>{const m=new THREE.MeshStandardMaterial({color:0x2a1206,emissive:big?0xff8a26:0xc8ff50,emissiveIntensity:1.25,roughness:.8});CACHED.add(m);return m})());for(let i=0;i<6;i++){const y=.55+i*.34,a=-.55+i*.22;const c=new THREE.Mesh(box(.035,.2+i%2*.12,.035),crk);c.position.set(Math.sin(a)*.5,y,Math.cos(a)*.47);c.rotation.set(0,a,(i%2?.35:-.3));u.rigG.add(c)}}}
{const _bt=buildTreant;buildTreant=function(big){const g=_bt(big);try{artTreant(g,big)}catch(e){console.error(e)}return g}}
/* ---------- sky dome: the land's sky fades into its fog at the horizon, a few soft clouds; dark lands get stars ---------- */
function artSky(){const sky=new THREE.Color(scene.background&&scene.background.isColor?scene.background:0x8fb8d0),fogc=scene.fog.color.clone();
  const g=new THREE.SphereGeometry(150,32,16),P=g.attributes.position,col=new Float32Array(P.count*3),c=new THREE.Color(),top=sky.clone().multiplyScalar(.78),dark=sky.getHSL({}).l<.2;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i)/150,z=P.getZ(i);const h=Math.max(0,y);c.copy(fogc).lerp(sky,Math.min(1,h*3.2)).lerp(top,Math.max(0,(h-.35)/.65));
    if(!dark){const cl=artN3(x*.03,y*6,z*.03);if(h>.04&&h<.5)c.lerp(new THREE.Color(1,1,1),Math.max(0,cl-.58)*1.6*(1-h*1.6))}
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));m.renderOrder=-10;m.frustumCulled=false;
  if(dark){const sg=new THREE.BufferGeometry(),sp=[];for(let i=0;i<260;i++){const a=Math.random()*TAU,e=.15+Math.random()*1.3;sp.push(Math.cos(a)*Math.cos(e)*140,Math.sin(e)*140,Math.sin(a)*Math.cos(e)*140)}
    sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));m.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xfff4e0,size:1.4,map:ARTL.dot,transparent:true,depthWrite:false,fog:false,opacity:.85})))}
  m.userData.sky=1;world.add(m);A.sky=m}
{const _ba=buildArea;buildArea=function(...a){const r=_ba.apply(this,a);try{artSky()}catch(e){console.error(e)}return r}}
{const _uc=updateCamera;updateCamera=function(dt){_uc(dt);if(A&&A.sky)A.sky.position.copy(camera.position)}}
