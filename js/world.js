/* ===== WORLD: biomes, terrain, props ===== */
const BIOMES={
  forest:{name:'Ліс',ground:[0x4f7a30,0x5f8a36,0x42682a,0x6a7a3a],dirt:0x6a5a3a,sky:0x8fb8d0,fog:0x9ab8a8,fogN:34,fogF:80,hemi:[0xdff0ff,0x3a4a20,.85],sun:[0xfff0d0,1.1],rock:0x6a6a62,
    mobs:{basic:'goblin',ranged:'gobArcher',fast:'wolf'},elite:'warchief',special:'ent',boss:'treant',hpReg:1,mpReg:1,part:'leaves',
    bossFog:0x2a1a1a,bossSky:0x1a1012,bossGround:[0x2a3a1a,0x3a3a22,0x1f2a14,0x3a2a1a]},
  desert:{name:'Пустеля',ground:[0xc8a462,0xb89452,0xd0ae70,0xb08848],dirt:0xb89050,sky:0xf2dca8,fog:0xecd2a0,fogN:34,fogF:85,hemi:[0xfff0d0,0x7a5a30,.62],sun:[0xffe6b0,.95],rock:0xb8905a,
    mobs:{basic:'skelWarrior',ranged:'skelArcher',fast:'scarab'},elite:'shaman',special:'worm',boss:'scorpion',hpReg:1,mpReg:.4,part:'dust',
    bossFog:0x4a2a14,bossSky:0x2a160a,bossGround:[0xa8804a,0x987040,0xb88a50,0x8a6038]},
  winter:{name:'Зима',ground:[0xd8e4ee,0xc8d6e4,0xe2ebf3,0xbccbdc],dirt:0xa8b8c8,sky:0xbcd0e4,fog:0xd0dcea,fogN:26,fogF:68,hemi:[0xe0eeff,0x6a7a8a,.6],sun:[0xe6f2ff,.8],rock:0x8a98a8,
    mobs:{basic:'iceGoblin',ranged:'iceGobArcher',fast:'frostWolf',brute:'yeti'},elite:'troll',special:'fatBear',boss:'bear3',hpReg:.3,mpReg:1,part:'snow',
    bossFog:0x8aa0c0,bossSky:0x3a4a68,bossGround:[0xc8d8ea,0xb0c4da,0xd8e4f0,0xa0b4cc]},
  lair:{name:'Лігво дракона',ground:[0x6a8ab0,0x5a7aa0,0x7a9ac0,0x4a6a90],dirt:0x3a5070,sky:0x0a1020,fog:0x101c30,fogN:30,fogF:80,hemi:[0x8ab0ff,0x101830,.7],sun:[0xa0c8ff,.9],rock:0x4a5a78,
    mobs:{basic:'iceGoblin',ranged:'iceGobArcher',fast:'frostWolf'},boss:'dragon',hpReg:.3,mpReg:1,part:'snow'}
};
const STAGE_BIOME=['forest','desert','winter','lair'];
let A=null;
const world=new THREE.Group();scene.add(world);
let particles=null,grassInst=null;

/* deterministic-ish noise */
function hash(x,z){const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)}
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi;const u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);
  return lerp(lerp(hash(xi,zi),hash(xi+1,zi),u),lerp(hash(xi,zi+1),hash(xi+1,zi+1),u),v)}
function groundY(x,z){
  if(!A)return 0;let h=0;
  for(const b of A.hills){const dx=x-b.x,dz=z-b.z;h+=b.h*Math.exp(-(dx*dx+dz*dz)/(b.r*b.r))}
  const ex=Math.max(0,Math.abs(x)-(A.w/2-3)),ez=Math.max(0,Math.abs(z)-(A.d/2-3));
  const doorFlat=Math.abs(z)<4&&Math.abs(x)>A.w/2-6?.15:1;
  h+=(ex*ex*.12+ez*ez*.12)*doorFlat;
  h+=(vnoise(x*.35,z*.35)-.5)*.25;
  return h;
}
function detailTex(kind){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,256,256);
  for(let i=0;i<4000;i++){const v=200+Math.random()*55|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(Math.random()*256,Math.random()*256,rnd(1,3),rnd(1,3))}
  if(kind==='desert'){g.strokeStyle='rgba(150,120,80,.25)';g.lineWidth=2;for(let y=0;y<256;y+=12){g.beginPath();for(let x=0;x<=256;x+=8)g.lineTo(x,y+Math.sin(x*.05+y)*4);g.stroke()}}
  if(kind==='forest'){for(let i=0;i<60;i++){g.fillStyle='rgba(60,40,20,.25)';g.beginPath();g.arc(Math.random()*256,Math.random()*256,rnd(3,10),0,TAU);g.fill()}}
  if(kind==='winter'||kind==='lair'){for(let i=0;i<300;i++){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(Math.random()*256,Math.random()*256,1,1)}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(10,7);t.anisotropy=4;return t;
}
const DTEX={};

function clearWorld(){
  while(world.children.length){const o=world.children[0];world.remove(o);disposeTmp(o)}
  mobs.forEach(m=>{scene.remove(m.mesh);if(m.mound)scene.remove(m.mound)});mobs=[];
  projs.forEach(p=>scene.remove(p.mesh));projs=[];
  fx.forEach(f=>{scene.remove(f.obj);disposeTmp(f.obj)});fx=[];timers=[];zones=[];ezones=[];texts=[];pickups.forEach(p=>scene.remove(p.mesh));pickups=[];
  if(S.reaper){scene.remove(S.reaper.mesh);S.reaper=null}
  S.boss=null;$('bossWrap').style.display='none';
  if(P&&P.ch)endCh();
  if(typeof clearAllies==='function')clearAllies();
  particles=null;clearParticles();clearCorpses();clearFootprints();
}
function placeFree(minD,tries=30,avoidCenter=6){
  for(let i=0;i<tries;i++){const x=rnd(-A.w/2+2.5,A.w/2-2.5),z=rnd(-A.d/2+2.5,A.d/2-2.5);
    if(Math.abs(z)<4&&Math.abs(x)>A.w/2-7)continue;
    if(Math.hypot(x,z)<avoidCenter)continue;
    if(A.obst.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+minD))continue;return {x,z}}
  return null;
}
function addProp(mesh,x,z,r,rotY){mesh.position.set(x,groundY(x,z)-.05,z);mesh.rotation.y=rotY!=null?rotY:rnd(0,TAU);world.add(mesh);if(r)A.obst.push({x,z,r});if(mesh.userData.sway)A.sway.push({o:mesh,ph:rnd(0,9)});return mesh}
function gateMesh(x,col){
  const g=new THREE.Group();g.position.set(x,0,0);
  for(let i=0;i<6;i++)g.add(metal(box(.12,2.8,.12),0x3a3a44,0,1.4,-1.6+i*.64));
  g.add(metal(box(.14,.12,3.6),0x3a3a44,0,.6,0),metal(box(.14,.12,3.6),0x3a3a44,0,2.0,0));
  return g;
}
/* kind: room | boss | corridor | start | arena */
function buildArea(w,d,kind,biomeKey){
  clearWorld();
  const B=BIOMES[biomeKey];const dark=(kind==='boss');
  A={w,d,kind,biome:biomeKey,B,exitOpen:false,obst:[],hills:[],torches:[],braziers:[],sway:[]};
  // lighting
  const sky=dark?B.bossSky:B.sky,fogc=dark?B.bossFog:B.fog;
  scene.background=new THREE.Color(sky);scene.fog.color.set(fogc);scene.fog.near=B.fogN;scene.fog.far=B.fogF;
  hemi.color.set(B.hemi[0]);hemi.groundColor.set(B.hemi[1]);hemi.intensity=B.hemi[2]*(dark?.55:1)*(kind==='corridor'||kind==='start'?.8:1);
  sun.color.set(B.sun[0]);sun.intensity=B.sun[1]*(dark?.45:1);
  // hills
  if(kind!=='corridor'&&kind!=='start'){
    const n=kind==='arena'?4:7;
    for(let i=0;i<n*3&&A.hills.length<n;i++){const x=rnd(-w/2+5,w/2-5),z=rnd(-d/2+4,d/2-4);
      if(Math.abs(x)>w/2-9&&Math.abs(z)<5)continue;if(Math.hypot(x,z)<7)continue;
      A.hills.push({x,z,r:rnd(3,5.5),h:rnd(.6,1.5)})}
  }
  // terrain
  const ext=14,segX=Math.round((w+ext)*1.6),segZ=Math.round((d+ext)*1.6);
  const pg=new THREE.PlaneGeometry(w+ext,d+ext,segX,segZ);pg.rotateX(-Math.PI/2);
  const pos=pg.attributes.position,cols=new Float32Array(pos.count*3);const gcols=(dark&&B.bossGround?B.bossGround:B.ground).map(c=>new THREE.Color(c)),dirt=new THREE.Color(B.dirt),tmpc=new THREE.Color();
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);const y=groundY(x,z);pos.setY(i,y);
    const n=vnoise(x*.18,z*.18),n2=vnoise(x*.7+9,z*.7+3);const a=gcols[Math.floor(n*gcols.length)%gcols.length],b=gcols[Math.floor(n2*gcols.length)%gcols.length];
    tmpc.copy(a).lerp(b,.5);
    const path=Math.abs(z)<2.2+Math.sin(x*.3)*.6?.55:0;if(path&&kind!=='arena')tmpc.lerp(dirt,path*(.6+n2*.4));
    tmpc.multiplyScalar(.88+y*.05+n2*.12);cols[i*3]=tmpc.r;cols[i*3+1]=tmpc.g;cols[i*3+2]=tmpc.b}
  pg.setAttribute('color',new THREE.BufferAttribute(cols,3));pg.computeVertexNormals();
  if(!DTEX[biomeKey])DTEX[biomeKey]=detailTex(biomeKey);
  const fl=new THREE.Mesh(pg,new THREE.MeshStandardMaterial({vertexColors:true,map:DTEX[biomeKey],roughness:biomeKey==='lair'?.35:.95,metalness:biomeKey==='lair'?.2:0}));
  fl.receiveShadow=true;world.add(fl);A.floor=fl;
  const og=new THREE.Mesh(new THREE.PlaneGeometry(260,260),new THREE.MeshStandardMaterial({color:new THREE.Color(gcols[0]).multiplyScalar(.6),roughness:1}));og.rotation.x=-Math.PI/2;og.position.y=-.4;world.add(og);
  // borders: rock walls
  const rc=B.rock,gap=4.2;
  const rockAt=(x,z,s)=>{const r=propRock(rc,s);r.position.set(x,groundY(x,z)-.3,z);world.add(r)};
  for(let x=-w/2-1;x<=w/2+1;x+=1.9){rockAt(x+rnd(-.3,.3),-d/2-1.1,rnd(1.6,2.4));rockAt(x+rnd(-.3,.3),d/2+1.1,rnd(1.6,2.4))}
  for(let z=-d/2;z<=d/2;z+=1.9){if(Math.abs(z)<gap/2+1)continue;rockAt(-w/2-1.1,z+rnd(-.2,.2),rnd(1.6,2.4));rockAt(w/2+1.1,z+rnd(-.2,.2),rnd(1.6,2.4))}
  // outer scenery
  const outer=(x,z)=>{let p;if(biomeKey==='forest')p=dark?propDeadTree(rnd(1.2,1.8)):propTree(rnd(1.3,1.9));else if(biomeKey==='desert')p=Math.random()<.5?propCactus(rnd(1.2,1.6)):propRock(rc,rnd(1.6,2.6));else if(biomeKey==='winter')p=propPine(rnd(1.2,1.8));else p=propCrystal();
    p.position.set(x,groundY(x,z)-.2,z);p.rotation.y=rnd(0,TAU);world.add(noShadow(p));if(p.userData.sway)A.sway.push({o:p,ph:rnd(0,9)})};
  const ringN=kind==='corridor'||kind==='start'?18:34;
  for(let i=0;i<ringN;i++){const side=i%4;let x,z;if(side<2){x=rnd(-w/2-3,w/2+3);z=(side?1:-1)*(d/2+rnd(3,6))}else{z=rnd(-d/2,d/2);x=(side===2?1:-1)*(w/2+rnd(3,6));if(Math.abs(z)<3)continue}outer(x,z)}
  // doors
  [-1,1].forEach(sx=>{const X=sx*(w/2+.6);
    world.add(flat(box(1.4,3.6,1.4),rc,X,1.6,-gap/2-.55),flat(box(1.4,3.6,1.4),rc,X,1.6,gap/2+.55),flat(box(1.6,.9,gap+2.6),rc,X,3.4,0));
    world.add(metal(box(.1,.6,.6),0xd4a017,X+sx*-.75,3.4,0));
    const st=new THREE.Mesh(new THREE.PlaneGeometry(8,gap),mat(new THREE.Color(B.dirt).multiplyScalar(.6).getHex()));st.rotation.x=-Math.PI/2;st.position.set(sx*(w/2+4.5),.02,0);world.add(st)});
  A.entGate=gateMesh(-w/2-.6);world.add(A.entGate);
  A.exGate=gateMesh(w/2+.6);world.add(A.exGate);
  A.exGlow=new THREE.Mesh(new THREE.PlaneGeometry(4,gap),new THREE.MeshBasicMaterial({color:0x40ff90,transparent:true,opacity:0,depthWrite:false}));
  A.exGlow.rotation.x=-Math.PI/2;A.exGlow.position.set(w/2-1.5,groundY(w/2-1.5,0)+.08,0);world.add(A.exGlow);
  // interior props
  if(kind==='room'||kind==='boss')scatterProps(biomeKey,dark);
  if(kind==='arena')arenaDecor();
  if(kind==='boss')bossDecor(biomeKey);
  if(kind==='corridor'||kind==='start'){const m=buildMerchant();m.position.set(0,groundY(0,-d/2+1.6),-d/2+1.6);world.add(m);A.merchant=m;A.exitOpen=true;A.exGate.position.y=-3;
    for(let i=0;i<4;i++){const b=propBrazier();addProp(b,(i<2?-1:1)*(w/2-2.5),(i%2?-1:1)*(d/2-1.8),.5);A.braziers.push(b)}}
  // particles
  makeParticles(B.part,w,d);
}
function scatterProps(bk,dark){
  const B=BIOMES[bk];
  const put=(fn,n,r,minD=2)=>{for(let i=0;i<n;i++){const p=placeFree(minD);if(p)addProp(fn(),p.x,p.z,r)}};
  if(bk==='forest'){
    put(()=>dark?propDeadTree(rnd(.9,1.3)):propTree(rnd(.8,1.15)),dark?7:9,.55,3);
    put(()=>propRock(B.rock,rnd(.6,1)),6,.8);put(propBush,10,0,1);put(()=>propMushroom(dark),dark?14:8,0,.5);put(propLog,3,1.1,2.5);
    grass(520,[0x5a8a32,0x6a9a3a,0x4a7a2a,0x7aa040],.35);flowers(120);
  }else if(bk==='desert'){
    put(()=>propCactus(rnd(.7,1.1)),7,.45,3);put(()=>propRock(B.rock,rnd(.6,1.1)),9,.8);put(()=>propPillar(0xc8a46a,rnd(1.2,3.4)),5,.6,3);put(propBones,10,0,.5);
    grass(220,[0xb8a050,0xa89040,0xc8b060],.3);
  }else{
    put(()=>propPine(rnd(.7,1)),8,.6,3);put(propCrystal,7,.6,2);put(()=>propRock(0xb8c8d8,rnd(.6,1)),7,.8);
    for(let i=0;i<2;i++){const p=placeFree(4);if(p){const pond=new THREE.Mesh(new THREE.CircleGeometry(rnd(2,3),28),new THREE.MeshStandardMaterial({color:0x9fd0f0,roughness:.1,metalness:.3,transparent:true,opacity:.85}));pond.rotation.x=-Math.PI/2;pond.position.set(p.x,groundY(p.x,p.z)+.05,p.z);world.add(pond)}}
    grass(140,[0xd8e8f4,0xc0d4e4],.25);
  }
}
function bossDecor(bk){
  if(bk==='forest'){for(let i=0;i<8;i++){const p=placeFree(2,30,8);if(p)addProp(propBones(),p.x,p.z,0)}
    for(let i=0;i<4;i++){const b=propBrazier(0xff4020);const a=i/4*TAU+.4;addProp(b,Math.cos(a)*13,Math.sin(a)*9,.5);A.braziers.push(b)}}
  if(bk==='desert'){for(let i=0;i<10;i++){const a=i/10*TAU;addProp(propPillar(0xb8905a,i%3?3.4:1.6),Math.cos(a)*16,Math.sin(a)*10.5,.7)}
    for(let i=0;i<4;i++){const b=propBrazier(0xffa030);const a=i/4*TAU;addProp(b,Math.cos(a)*9,Math.sin(a)*7,.5);A.braziers.push(b)}}
  if(bk==='winter'){for(let i=0;i<16;i++){const a=i/16*TAU;addProp(propIcicle(),Math.cos(a)*(18+rnd(0,2)),Math.sin(a)*(12+rnd(0,1.5)),.5)}
    for(let i=0;i<4;i++){const b=propBrazier(0x60c0ff);const a=i/4*TAU+.7;addProp(b,Math.cos(a)*10,Math.sin(a)*7,.5);A.braziers.push(b)}}
}
const DRAGON_PTS=[[0,0],[-15,-10],[15,-10],[-15,10],[15,10]];
function arenaDecor(){const vd=A.B&&A.B.name==='Безодня';
  DRAGON_PTS.forEach(([x,z])=>{const r=new THREE.Mesh(new THREE.RingGeometry(3.4,3.8,40),new THREE.MeshBasicMaterial({color:vd?0xb060ff:0x60c8ff,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide}));
    r.rotation.x=-Math.PI/2;r.position.set(x,groundY(x,z)+.06,z);world.add(r)});
  for(let i=0;i<12;i++){const a=i/12*TAU;const pc=propCrystal();if(vd)pc.traverse(c=>{if(c.isMesh)c.material=BP.mat()});addProp(pc,Math.cos(a)*(A.w/2-2),Math.sin(a)*(A.d/2-2),.6)}
  for(let i=0;i<6;i++){const b=propBrazier(vd?0xb060ff:0x60c0ff);const a=i/6*TAU;addProp(b,Math.cos(a)*9,Math.sin(a)*6.5,.5);A.braziers.push(b)}
  if(!vd)for(let i=0;i<10;i++){const p=placeFree(3,30,8);if(p)addProp(propIcicle(),p.x,p.z,.4)}
}
function grass(n,cols,h){if(PREFS.quality==='low')n=Math.round(n*.35);
  const g=new THREE.ConeGeometry(.06,h,3);g.translate(0,h/2,0);
  const m=swayMat(new THREE.MeshStandardMaterial({roughness:1}));const im=new THREE.InstancedMesh(g,m,n);const d=new THREE.Object3D(),c=new THREE.Color();
  for(let i=0;i<n;i++){let x=rnd(-A.w/2+.5,A.w/2-.5),z=rnd(-A.d/2+.5,A.d/2-.5);d.position.set(x,groundY(x,z),z);d.rotation.set(rnd(-.3,.3),rnd(0,3),rnd(-.3,.3));d.scale.setScalar(rnd(.6,1.5));d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.set(pick(cols)))}
  world.add(im);
}
function flowers(n){
  const im=new THREE.InstancedMesh(sph(.07,6),new THREE.MeshStandardMaterial({roughness:.8}),n);const d=new THREE.Object3D(),c=new THREE.Color();
  for(let i=0;i<n;i++){const x=rnd(-A.w/2+1,A.w/2-1),z=rnd(-A.d/2+1,A.d/2-1);d.position.set(x,groundY(x,z)+.2,z);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.set(pick([0xff6a8a,0xffe060,0xffffff,0xa080ff])))}
  world.add(im);
}
function makeParticles(kind,w,d){
  if(!kind)return;const n=kind==='snow'?700:kind==='dust'?260:160;
  const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);
  for(let i=0;i<n;i++){p[i*3]=rnd(-w/2-6,w/2+6);p[i*3+1]=rnd(0,12);p[i*3+2]=rnd(-d/2-6,d/2+6)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const col=kind==='snow'?0xffffff:kind==='dust'?0xe8d0a0:0xc8e060;
  const m=new THREE.PointsMaterial({color:col,size:kind==='snow'?.14:kind==='dust'?.1:.18,transparent:true,opacity:kind==='dust'?.5:.85,depthWrite:false});
  const pts=new THREE.Points(g,m);world.add(pts);particles={pts,kind,w,d};
}
function updateParticles(dt,t){
  if(!particles)return;const a=particles.pts.geometry.attributes.position,k=particles.kind;
  for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);
    const wx=WIND.x*WIND.str,wz=WIND.z*WIND.str;
    if(k==='snow'){const sm=particles.storm?2.2:1;y-=dt*1.8*sm;x+=(Math.sin(t+i)*.4+wx*3.2*sm)*dt;z+=wz*3.2*sm*dt}else if(k==='dust'){x+=wx*4.5*dt;z+=wz*4.5*dt;y+=Math.sin(t*2+i)*dt*.3}else{y-=dt*.7;x+=(Math.sin(t*1.5+i)*.8+wx*1.6)*dt;z+=(Math.cos(t+i)*.3+wz*1.6)*dt}
    if(y<0)y=12;const W2=particles.w/2+6,D2=particles.d/2+6;if(x>W2)x=-W2;if(x<-W2)x=W2;if(z>D2)z=-D2;if(z<-D2)z=D2;a.setXYZ(i,x,y,z)}
  a.needsUpdate=true;
}
