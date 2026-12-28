/* Visual remaster, stage 2 — the shared kit for the other 13 heroes (the tank in tankmaster.js is the reference).
   Materials with surface detail (cloth weave, leather grain, brushed and hammered metal, fur, bone, stone, crystal),
   accessory builders (straps that follow the body, buckles, rivets, pouches, bracers, layered pauldrons, cloth tails that
   the rig-2 cloth step animates, trims, gems, chains), and effect helpers (steel arcs, impacts, sparks, threads, trails).
   Everything here is visual only: no stat, hitbox or timer is read for gameplay or changed. */
const HM={tex:{},mat:{},V:new THREE.Vector3(),V2:new THREE.Vector3()};
const hmLow=()=>typeof PREFS!=='undefined'&&PREFS.quality==='low';
function hmCanvas(key,draw,rep=2,size=128){if(HM.tex[key])return HM.tex[key];const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);CACHED.add(t);return HM.tex[key]=t}
function hmRnd(seed){let s=seed;return()=>(s=s*16807%2147483647)/2147483647}
/* bump textures: grey = flat */
const hmWeave=()=>hmCanvas('weave',(g,S)=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);for(let y=0;y<S;y+=4)for(let x=0;x<S;x+=4){const o=((x+y)>>2)&1;g.fillStyle=o?'#a0a0a0':'#626262';g.fillRect(x,y+(o?0:2),4,2)}},4);
const hmGrain=()=>hmCanvas('grain',(g,S)=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);const r=hmRnd(7);for(let i=0;i<900;i++){const v=110+r()*60|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.arc(r()*S,r()*S,.6+r()*1.8,0,TAU);g.fill()}
  g.strokeStyle='rgba(60,60,60,.5)';for(let i=0;i<14;i++){g.beginPath();g.moveTo(r()*S,r()*S);g.quadraticCurveTo(r()*S,r()*S,r()*S,r()*S);g.stroke()}},2);
const hmBrushed=()=>hmCanvas('brushed',(g,S)=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);const r=hmRnd(3);for(let i=0;i<260;i++){const v=100+r()*70|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(0,r()*S,S,.5+r())}
  for(let i=0;i<10;i++){g.strokeStyle='rgba(40,40,40,.6)';g.beginPath();const x=r()*S,y=r()*S;g.moveTo(x,y);g.lineTo(x+r()*30-15,y+r()*30-15);g.stroke()}},2);
const hmHammer=()=>hmCanvas('hammer',(g,S)=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);const r=hmRnd(5);for(let i=0;i<70;i++){const x=r()*S,y=r()*S,R=5+r()*9,gr=g.createRadialGradient(x,y,1,x,y,R);gr.addColorStop(0,'#6a6a6a');gr.addColorStop(1,'rgba(128,128,128,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,TAU);g.fill()}},2);
const hmFurTex=()=>hmCanvas('fur',(g,S)=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);const r=hmRnd(9);for(let i=0;i<700;i++){const x=r()*S,y=r()*S,v=90+r()*90|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*3-1.5,y+5+r()*6);g.stroke()}},3);
const hmStoneTex=()=>hmCanvas('stone',(g,S)=>{g.fillStyle='#808080';g.fillRect(0,0,S,S);const r=hmRnd(11);for(let i=0;i<40;i++){g.strokeStyle='rgba(40,40,40,.7)';g.lineWidth=1+r();g.beginPath();let x=r()*S,y=r()*S;g.moveTo(x,y);for(let k=0;k<4;k++){x+=r()*24-12;y+=r()*24-12;g.lineTo(x,y)}g.stroke()}
  for(let i=0;i<300;i++){const v=100+r()*60|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(r()*S,r()*S,2,2)}},2);
/* materials by kind; the colour stays the model's own unless a new one is given */
function hmMat(kind,col,o={}){const k=kind+'|'+col+'|'+(o.e||0)+'|'+(o.side?1:0)+'|'+(o.ei||0)+'|'+(o.op||1);if(HM.mat[k])return HM.mat[k];
  const env=typeof ENVTEX!=='undefined'?ENVTEX:null,S=THREE.MeshStandardMaterial;let m;
  switch(kind){
    case 'metal':m=new S({color:col,roughness:.3,metalness:.85,envMap:env,envMapIntensity:.9,bumpMap:hmBrushed(),bumpScale:.0035});break;
    case 'dark':m=new S({color:col,roughness:.42,metalness:.78,envMap:env,envMapIntensity:.6,bumpMap:hmHammer(),bumpScale:.004});break;
    case 'gold':m=new S({color:col,roughness:.27,metalness:.92,envMap:env,envMapIntensity:1});break;
    case 'leather':m=new S({color:col,roughness:.62,metalness:.04,bumpMap:hmGrain(),bumpScale:.006});break;
    case 'cloth':m=new S({color:col,roughness:.93,metalness:0,bumpMap:hmWeave(),bumpScale:.0035});break;
    case 'silk':m=new S({color:col,roughness:.45,metalness:.08,envMap:env,envMapIntensity:.35});break;
    case 'fur':m=new S({color:col,roughness:1,metalness:0,bumpMap:hmFurTex(),bumpScale:.012});break;
    case 'bone':m=new S({color:col,roughness:.55,metalness:0,bumpMap:hmGrain(),bumpScale:.003});break;
    case 'stone':m=new S({color:col,roughness:.95,metalness:0,flatShading:true,bumpMap:hmStoneTex(),bumpScale:.01});break;
    case 'crystal':m=new S({color:col,roughness:.12,metalness:.25,envMap:env,envMapIntensity:1.1,emissive:o.e||col,emissiveIntensity:o.ei||.45,flatShading:true});break;
    case 'glow':m=new S({color:col,roughness:.4,metalness:0,emissive:o.e||col,emissiveIntensity:o.ei||1.2});break;
    case 'wood':m=new S({color:col,roughness:.78,metalness:0,bumpMap:hmGrain(),bumpScale:.008});break;
    default:m=new S({color:col,roughness:.7,metalness:.05})}
  if(o.e&&kind!=='crystal'&&kind!=='glow'){m.emissive=new THREE.Color(o.e);m.emissiveIntensity=o.ei||1}
  if(o.side)m.side=THREE.DoubleSide;if(o.op&&o.op<1){m.transparent=true;m.opacity=o.op}
  CACHED.add(m);return HM.mat[k]=m}
/* swap the model's materials by colour: map = {hex: kind | [kind, newHex]}; glowing parts keep their glow */
function hmRestyle(g,map){g.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material)||!o.material.color||o.userData.isOutline)return;const h=o.material.color.getHex(),r=map[h];if(r==null)return;
  const [kind,nc]=Array.isArray(r)?r:[r,h],e=o.material.emissiveIntensity>0&&o.material.emissive?o.material.emissive.getHex():0;o.material=hmMat(kind,nc,e?{e,ei:o.material.emissiveIntensity}:{})})}
/* ---------- builders ---------- */
function hmM(par,geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,s){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);if(s!=null){if(typeof s==='number')m.scale.setScalar(s);else m.scale.set(...s)}m.castShadow=true;if(par)par.add(m);return m}
const hmV=a=>new THREE.Vector3(a[0],a[1],a[2]);
/* a flat band that follows a curve and lies on the body: its width faces outward from the vertical axis through c */
function hmBand(par,pts,w,mat,c=[0,0,0],seg=24){const cu=new THREE.CatmullRomCurve3(pts.map(hmV)),P=cu.getPoints(seg),pos=[],idx=[],uv=[];
  for(let i=0;i<P.length;i++){const p=P[i],t=cu.getTangent(i/seg),n=new THREE.Vector3(p.x-c[0],0,p.z-c[2]).normalize(),s=new THREE.Vector3().crossVectors(t,n).normalize().multiplyScalar(w/2);
    pos.push(p.x+s.x,p.y+s.y,p.z+s.z,p.x-s.x,p.y-s.y,p.z-s.z);uv.push(i/seg,0,i/seg,1);if(i<P.length-1){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat.side===THREE.DoubleSide?mat:hmSide(mat));m.castShadow=true;if(par)par.add(m);return m}
HM.ds=new Map();function hmSide(m){let d=HM.ds.get(m);if(d)return d;d=m.clone();d.side=THREE.DoubleSide;CACHED.add(d);HM.ds.set(m,d);return d}
function hmTube(par,pts,r,mat,seg=24,rad=6,closed=false){const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(hmV),closed),seg,r,rad,closed),mat);m.castShadow=true;if(par)par.add(m);return m}
function hmRivets(par,pts,r,mat){const g=new THREE.SphereGeometry(r,6,5);pts.forEach(p=>hmM(par,g,mat,p[0],p[1],p[2]))}
function hmBuckle(par,x,y,z,ry,s,mat){const b=new THREE.Group();b.position.set(x,y,z);b.rotation.y=ry||0;b.scale.setScalar(s||1);
  hmM(b,new THREE.TorusGeometry(.04,.009,4,4),mat,0,0,0,0,0,Math.PI/4,[1,1.25,1]);hmM(b,new THREE.BoxGeometry(.008,.07,.008),mat,0,0,.006);par.add(b);return b}
function hmPouch(par,x,y,z,s,mat,flap,ry=0,stud){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);
  const body=hmM(g,new THREE.SphereGeometry(.07,10,8),mat,0,0,0,0,0,0,[1.05,1,.62]);hmM(g,new THREE.SphereGeometry(.072,10,6,0,TAU,0,Math.PI/2),flap||mat,0,.012,.004,0,0,0,[1.06,.7,.66]);
  if(stud)hmM(g,new THREE.SphereGeometry(.012,6,5),stud,0,-.005,.05);par.add(g);return g}
/* a trim ring around a limb or the body; arc and start let it cover the front only */
function hmRing(par,r,y,tube,mat,arc=TAU,start=0,sy=1){return hmM(par,new THREE.TorusGeometry(r,tube,5,Math.max(12,arc*6|0),arc),mat,0,y,0,Math.PI/2,0,start,[1,1,sy])}
/* an open shell around the front of a body part (cylinder segment), for plates and segmented armour */
function hmShell(par,r0,r1,h,arc,mat,y=0,cz=0,center=0){return hmM(par,new THREE.CylinderGeometry(r0,r1,h,20,1,true,center-arc/2,arc),hmSide(mat),0,y,cz)}
function hmBracer(el,mat,trim,o={}){const y0=o.y??-.17,L=o.len??.16,r=o.r??.074;hmM(el,new THREE.CylinderGeometry(r,r*.86,L,12,1,true),hmSide(mat),0,y0,0);
  if(trim){hmRing(el,r*1.02,y0+L/2-.008,.008,trim);hmRing(el,r*.88,y0-L/2+.008,.008,trim)}
  if(o.studs)for(let k=0;k<(o.n||3);k++)hmM(el,new THREE.SphereGeometry(.013,6,5),o.studs,0,y0+L/2-.03-k*(L-.05)/Math.max(1,(o.n||3)-1),r*1.02)}
/* layered pauldron: a cap and lames that overlap downward (like the tank's), sized by r */
function hmPauldron(arm,side,o){const r=o.r||.16,n=o.lames??2,M=o.mat,T=o.trim,g=new THREE.Group();g.position.set(side*(o.x??.03),o.y??.03,o.z??0);g.rotation.z=side*(o.tilt??.25);arm.add(g);
  hmM(g,new THREE.SphereGeometry(r,16,10,0,TAU,0,Math.PI*.5),M,0,0,0,0,0,0,[1.2,.8,1.12]);if(T)hmM(g,new THREE.TorusGeometry(r*1.2,.01,5,24,Math.PI),T,0,0,0,Math.PI/2,0,0,[1,1.12/1.2,1]);
  for(let k=0;k<n;k++){const rr=r*(1-.08*k),y=-.035-k*.055;hmM(g,new THREE.CylinderGeometry(rr,rr+.012,.06,16,1,true,0,Math.PI),hmSide(M),0,y,0,0,0,0,[side,1,1.04]);
    if(T){const pts=[];for(let j=0;j<=14;j++){const th=j/14*Math.PI;pts.push([side*Math.sin(th)*(rr+.014),y-.03,Math.cos(th)*(rr+.014)*1.04])}hmTube(g,pts,.006,T,18,4)}}
  if(o.studs)for(let i=0;i<4;i++){const a=(i/3-.5)*2;hmM(g,new THREE.SphereGeometry(.012,6,5),o.studs,side*Math.sin(Math.PI/2+a*.6)*r*.2,r*.62,Math.cos(Math.PI/2+a*.9)*r*.95)}
  return g}
/* cloth tails: tapered strips that hang from their top edge with a torn hem; the rig-2 cloth step makes them sway */
function hmTailGeo(w,len,taper=.7,tear=.12,seed=1){const g=new THREE.PlaneGeometry(w,len,2,7);g.translate(0,-len/2,0);const p=g.attributes.position,r=hmRnd(seed*97+13);
  for(let i=0;i<p.count;i++){const y=p.getY(i),k=-y/len;p.setX(i,p.getX(i)*(1-(1-taper)*k));if(k>.98)p.setY(i,y+(r()-.3)*tear*len)}g.computeVertexNormals();return g}
function hmTails(par,list,mat){return list.map((t,i)=>{const m=hmM(par,hmTailGeo(t.w||.12,t.len||.6,t.taper??.7,t.tear??.12,i+1),hmSide(t.mat||mat),t.x||0,t.y||0,t.z||0,t.rx||0,t.ry||0,t.rz||0);m.userData.r2cloth=1;m.userData.noMerge=1;m.userData.clothK=t.k||1;return m})}
function hmGem(par,x,y,z,s,col,ei=1.2){return hmM(par,new THREE.OctahedronGeometry(s,0),hmMat('crystal',col,{e:col,ei}),x,y,z,0,0,0,[1,1.4,1])}
function hmChain(par,pts,link,mat){const cu=new THREE.CatmullRomCurve3(pts.map(hmV)),L=cu.getLength(),n=Math.max(2,Math.floor(L/(link*1.6))),g=new THREE.TorusGeometry(link,link*.28,4,8),out=[];
  for(let i=0;i<=n;i++){const t=i/n,p=cu.getPointAt(t),tg=cu.getTangentAt(t),m=hmM(par,g,mat,p.x,p.y,p.z,0,0,0,[1,1.5,1]);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),tg);if(i%2)m.rotateY(Math.PI/2);out.push(m)}return out}
/* bounding size of a part in its parent's space — to fit new pieces onto the old body */
function hmBox(o){const b=new THREE.Box3();o.updateMatrixWorld(true);b.setFromObject(o);const inv=new THREE.Matrix4().copy(o.parent?o.parent.matrixWorld:o.matrixWorld).invert();return b.applyMatrix4(inv)}

/* ---------- effects ---------- */
/* a crescent sweep (white texture, tinted): solid layer reads on bright grass, an additive sheen on top */
let _hmArcTex=null;function hmArcTex(){if(_hmArcTex)return _hmArcTex;const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d'),im=g.createImageData(256,64);
  for(let y=0;y<64;y++){const v=y/63;for(let x=0;x<256;x++){const u=x/255,head=Math.pow(u,1.7)*(u>.96?(1-u)/.04*.7+.3:1),edge=Math.exp(-Math.pow((v-.88)/.08,2)),body=Math.pow(v,2.2)*.55,a=Math.min(1,head*(edge+body)),o=(y*256+x)*4;
    im.data[o]=im.data[o+1]=im.data[o+2]=235+20*edge;im.data[o+3]=255*a}}g.putImageData(im,0,0);_hmArcTex=new THREE.CanvasTexture(c);CACHED.add(_hmArcTex);return _hmArcTex}
const HMARC={};function hmArcGeo(r0,r1,L){const k=[r0,r1,L].map(v=>v.toFixed(2)).join();if(HMARC[k])return HMARC[k];const g=new THREE.RingGeometry(r0,r1,Math.max(24,L*16|0),2,0,L),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){let a=Math.atan2(p.getY(i),p.getX(i));if(a<-.001)a+=TAU;uv.setXY(i,clamp(a/L,0,1),(Math.hypot(p.getX(i),p.getY(i))-r0)/(r1-r0))}uv.needsUpdate=true;CACHED.add(g);return HMARC[k]=g}
/* o: {x,z,y, r0,r1, L (arc length), a0 (start yaw), sweep (radians over life), life, col, sheen, tilt, follow(obj with x,z), dir (+1/-1)} */
function hmArc(o){const L=o.L||4,geo=hmArcGeo(o.r0||1,o.r1||2,L),tex=hmArcTex(),solid=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,color:o.col||0xe8f2ff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide})),
  sheen=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,color:o.sheen||o.col||0xffd98a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);solid.rotation.x=sheen.rotation.x=-Math.PI/2;if(o.dir<0){solid.scale.y=sheen.scale.y=-1}sheen.position.y=.03;solid.renderOrder=5;sheen.renderOrder=6;inner.add(solid,sheen);inner.rotation.x=o.tilt||0;scene.add(g);
  const T=o.life||.4,a0=o.a0||0,sw=(o.sweep??4)*(o.dir<0?-1:1),so=o.solid??.9,sh=o.sheenA??.75;
  addFx(g,T,(e,k)=>{const f=o.follow;const x=f?f.x:o.x,z=f?f.z:o.z;g.position.set(x,(o.yAbs!=null?o.yAbs:gY(x,z)+(o.y??1)),z);g.rotation.y=a0+k*sw;const a=k<.15?k/.15:1-(k-.15)/.85;solid.material.opacity=so*a;sheen.material.opacity=sh*a;g.scale.setScalar((o.s0??.9)+(o.s1??.25)*k)});return g}
function hmFlash(x,y,z,r,col,life=.14){afxPuff('glow',x,y,z,r,col,life,{})}
function hmSparks(x,y,z,n,col,spd=5,o={}){if(hmLow())n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=(o.a??0)+rnd(-(o.spread??Math.PI),o.spread??Math.PI),s=rnd(spd*.5,spd);afxPuff('spark',x,y,z,o.r||.24,i%3&&o.col2?o.col2:col,o.life||.26,{vx:Math.sin(a)*s,vy:rnd(o.vy0??1,o.vy1??4),vz:Math.cos(a)*s})}}
function hmImpact(x,y,z,ux,uz,col=0xffffff,s=1){hmFlash(x,y,z,1.7*s,0xffffff,.12);hmFlash(x,y,z,1*s,col,.28);afxSoftRing(x,z,2.2*s,col,.3,{s0:.25,s1:1.2,a:.95});hmSparks(x,y,z,12,0xffffff,8*s,{a:Math.atan2(ux,uz),spread:1.1,col2:col})}
/* a thin taut line between two points (threads, tethers) */
function hmThread(x0,y0,z0,x1,y1,z1,col,life=.16,w=.07){afxBolt(x0,y0,z0,x1,y1,z1,col,life,w,.04)}
/* a trail ribbon that follows any object with x,z (or a mesh) for T seconds */
function hmTrail(src,col,T=1,w=.25,y=1){if(hmLow())return;const R=svxRibbon(col);scene.add(R.mesh);const a=new THREE.Vector3(),b=new THREE.Vector3();let px=null,pz=null;
  const o=new THREE.Object3D();addFx(o,T+.3,(e,k)=>{const live=e.t<T&&(!src.dead);const x=src.isObject3D?src.position.x:src.x,z=src.isObject3D?src.position.z:src.z,yy=src.isObject3D?src.position.y:gY(x,z)+y;
    if(live&&px!=null){const dx=x-px,dz=z-pz,d=Math.hypot(dx,dz);if(d>.01){const nx=-dz/d*w,nz=dx/d*w;a.set(x+nx,yy,z+nz);b.set(x-nx,yy,z-nz);R.push(a,b)}}px=x;pz=z;R.step(1/60);if(e.t>=T+.28){scene.remove(R.mesh);R.mesh.geometry.dispose();R.mesh.material.dispose()}})}
/* world position of a bone/prop point */
function hmAt(o,x=0,y=0,z=0){HM.V.set(x,y,z);return o.localToWorld(HM.V)}
/* per-class hooks: cast (index 0..3 = Z X C V) and per-frame update, called for the local hero */
const HMC={};
{const _us=useSkill;useSkill=function(i){const pre=P?{c:P.cds[i+1],n:P.chg&&P.chg[i+1]?P.chg[i+1].n:null}:null;const r=_us(i);try{if(!P||!pre)return r;const h=HMC[P.cls];if(!h||!h.cast)return r;
  const cast=pre.n!=null?(P.chg[i+1]&&P.chg[i+1].n!==pre.n):(P.cds[i+1]!==pre.c&&P.cds[i+1]>0);if(cast)h.cast(i,aimDir())}catch(e){console.error('hm cast',e)}return r}}
{const _up=update;update=function(dt){_up(dt);try{if(!P||!P.mesh)return;const h=HMC[P.cls];if(h&&h.tick&&!P.dead&&P.mesh.userData.s2)h.tick(dt,P.mesh.userData,P.mesh.userData.s2)}catch(e){if(!HM._err){HM._err=1;console.error('hm tick',e)}}}}
{const _cw=clearWorld;clearWorld=function(){for(const k in HMC)if(HMC[k].clear)try{HMC[k].clear()}catch(e){}_cw()}}
/* projectiles the local hero fires: the class hook gets the live projectile right after it is created */
{const _sh=shoot;shoot=function(o){const r=_sh(o);try{const pr=projs[projs.length-1];if(pr&&pr.mesh===o.mesh&&o.from==='p'&&P&&P.mesh){const h=HMC[P.cls];if(h&&h.shot)h.shot(pr)}}catch(e){console.error('hm shot',e)}return r}}
/* remastered classes draw their own cast gestures, so the registry's one-size cast burst (rune disc, column, ring) is skipped for them */
HM.own=new Set();
if(typeof SkillVFX!=='undefined'&&SkillVFX.cast){const _c=SkillVFX.cast;SkillVFX.cast=function(id,ctx){const m=/^hero\.(\w+)\.\d$/.exec(id||'');if(m&&HM.own.has(m[1]))return;return _c.call(this,id,ctx)}}
/* shared geometry for anything spawned again and again (projectiles, plates, links): made once, never disposed */
HM.geo={};function hmG(key,make){let g=HM.geo[key];if(!g){g=HM.geo[key]=make();CACHED.add(g)}return g}
function hmKill(o){if(!o)return;if(o.parent)o.parent.remove(o);disposeTmp(o)}
/* a ground mark that fades and removes itself (the level's decal() is permanent and additive, meant for decoration):
   dark marks blend normally so cracks read dark, light marks glow; one shared quad, each mark's material is disposed with it */
const FXD={g:null,n:0};
function fxDecal(x,z,size,tex,col,op=.8,rot,life=5){if(FXD.n>(hmLow()?24:60))return null;const g=FXD.g||(FXD.g=(()=>{const q=new THREE.PlaneGeometry(1,1);CACHED.add(q);return q})());
  const c=new THREE.Color(col),hsl={};c.getHSL(hsl);const dark=hsl.l<.4;
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,color:col,transparent:true,opacity:0,depthWrite:false,blending:dark?THREE.NormalBlending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2}));
  m.rotation.x=-Math.PI/2;m.rotation.z=rot??rnd(0,TAU);m.scale.set(size,size,1);m.renderOrder=2;FXD.n++;timers.push({t:life,fn:()=>{FXD.n--}});
  addFx(m,life,(e,k)=>{m.position.set(x,gY(x,z)+.06,z);m.material.opacity=op*(k<.03?k/.03:k>.6?(1-k)/.4:1)});return m}
