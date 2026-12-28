/* =====================================================================
   ART LANDS 2 — the desert, the winter land and the dragon's lair in the
   same painted style as the forest: layered pines with jagged skirts and
   snow on their shoulders, ribbed saguaro cacti with flowers, painted sand
   ripples and wind-swept snow on the ground.
   Built once per variant from merged vertex-coloured geometry (one draw
   call per prop), like the forest props.
   ===================================================================== */
const al2s=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

/* ---------- pine: five drooping tiers, teeth on the hem, snow patches on top ---------- */
function artPineGeo(v,snow){const key='pine'+v+(snow?'s':'');if(ARTL.geo[key])return ARTL.geo[key];const R=artRand(v+31),buf=new ArtBuf();
  artTrunk(buf,new THREE.Matrix4(),[[.27,0],[.2,.3],[.15,1.1],[.1,2.6],[.03,3.7]],v+3,[0x26170e,0x46301e,0x6a4a30],{bend:.18});
  const dk=_ac(0x0b2016),md=_ac(0x1d4a30),lt=_ac(0x4a8456),sn=_ac(0xf4f8fc),snS=_ac(0xaec8de),tiers=5;
  for(let t=0;t<tiers;t++){const k=t/(tiers-1),r=1.5-k*1.08+(R()-.5)*.1,h=1.2-k*.38,y=.75+t*.64;
    const g=new THREE.ConeGeometry(r,h,14,3,true),P=g.attributes.position,q=new THREE.Vector3();
    for(let i=0;i<P.count;i++){q.fromBufferAttribute(P,i);const ang=Math.atan2(q.z,q.x),edge=al2s(-.2,-.5,q.y/h);
      const teeth=(Math.sin(ang*13+v*2+t)*.5+.5)*.18+.1*artN3(Math.cos(ang)*3+t,Math.sin(ang)*3,v);
      q.y-=edge*teeth;const s=1+edge*(artN3(Math.cos(ang)*2+t*3,Math.sin(ang)*2,v+1)-.5)*.3;q.x*=s;q.z*=s;P.setXYZ(i,q.x,q.y,q.z)}
    g.computeVertexNormals();const m=new THREE.Matrix4().makeRotationY(R()*TAU).setPosition(0,y+h/2,0);
    buf.addGeo(g,m,(c,lv,nv)=>{const ty=(lv.y+h/2)/h,sp=artN3(lv.x*4+t,lv.y*4,lv.z*4+v);
        c.copy(dk).lerp(md,Math.min(1,ty*1.1+.25)).lerp(lt,Math.max(0,nv.y)*.55*(.4+.8*sp));
        if(snow){const mask=al2s(.5,.75,sp*.55+ty*.55+Math.max(0,nv.y)*.25)*(t===tiers-1?1:.92);if(mask>0)c.lerp(_ac(0).copy(snS).lerp(sn,al2s(-.2,.6,nv.x*.6+nv.y*.6)),mask)}},
      (lv,nv)=>{const out=new THREE.Vector3(lv.x,Math.max(.35,lv.y+h*.7),lv.z).normalize();nv.lerp(out,.45).normalize()});g.dispose()}
  if(snow){/* a soft cap of snow on the tip */const g=new THREE.IcosahedronGeometry(.26,1),P=g.attributes.position,q=new THREE.Vector3();
    for(let i=0;i<P.count;i++){q.fromBufferAttribute(P,i);q.y*=.6;q.multiplyScalar(1+(artN3(q.x*6,q.y*6,q.z*6+v)-.5)*.4);P.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();
    buf.addGeo(g,new THREE.Matrix4().setPosition(0,.75+4*.64+.82,0),(c,lv,nv)=>c.copy(snS).lerp(sn,al2s(-.3,.7,nv.y)));g.dispose()}
  return ARTL.geo[key]=buf.build()}
propPine=function(s=1,snow=true){const g=new THREE.Group(),m=new THREE.Mesh(artPineGeo(Math.floor(Math.random()*4),snow),vcMat('veg',{rim:.38}));m.castShadow=true;m.receiveShadow=true;
  g.add(m);g.scale.setScalar(s*(.92+Math.random()*.16));g.rotation.y=Math.random()*TAU;g.userData.sway=1;return g};

/* ---------- saguaro: ribbed trunk, two arms, a crown of flowers ---------- */
function artCactusGeo(v){const key='cactus'+v;if(ARTL.geo[key])return ARTL.geo[key];const R=artRand(v+57),buf=new ArtBuf();
  const ridge=_ac(0x6f9e4a),groove=_ac(0x2a4a22),base=_ac(0x3a5a2a),spine=_ac(0xf0e6c8);
  const ribbed=(prof,mtx,seed)=>{const g=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(Math.max(.001,p[0]),p[1])),28),P=g.attributes.position,q=new THREE.Vector3(),H=prof[prof.length-1][1];
    for(let i=0;i<P.count;i++){q.fromBufferAttribute(P,i);const ang=Math.atan2(q.z,q.x),rib=Math.cos(ang*7);const s=1+rib*.1;q.x*=s;q.z*=s;P.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();
    buf.addGeo(g,mtx,(c,lv)=>{const ang=Math.atan2(lv.z,lv.x),rib=Math.cos(ang*7)*.5+.5,n=artN3(lv.x*3+seed,lv.y*2,lv.z*3);c.copy(groove).lerp(ridge,rib*(.75+.4*n));
        if(lv.y<.4)c.lerp(base,(.4-lv.y)*1.5);if(rib>.92&&artN3(lv.y*9+seed,ang*3,seed)>.62)c.lerp(spine,.55)});g.dispose()};
  const H=2.3+R()*.5;ribbed([[.0,0],[.3,0],[.32,.2],[.31,H*.8],[.26,H],[.14,H+.14],[.001,H+.2]],new THREE.Matrix4(),v);
  [[-1,.85+R()*.3,.55],[1,1.25+R()*.3,.75]].forEach(([d,y,l],i)=>{
    const elbow=new THREE.Matrix4().makeRotationZ(-d*Math.PI/2).setPosition(d*.22,y,0);ribbed([[.0,0],[.18,0],[.18,.36],[.001,.4]],elbow,v+i+1);
    ribbed([[.0,0],[.17,0],[.17,l*.8],[.13,l],[.06,l+.08],[.001,l+.1]],new THREE.Matrix4().setPosition(d*.56,y-.05,0),v+i+5)});
  const pink=_ac(0xff7aa8),pk2=_ac(0xffc2d6),yel=_ac(0xffe070);
  for(let f=0;f<3;f++){const a=f/3*TAU+R(),fx=Math.cos(a)*.12,fz=Math.sin(a)*.12,fy=H+.12;
    for(let p=0;p<5;p++){const b=p/5*TAU,g=new THREE.SphereGeometry(.07,6,4);g.scale(1,.35,.6);const m=new THREE.Matrix4().makeRotationY(-b).setPosition(fx+Math.cos(b)*.07,fy,fz+Math.sin(b)*.07);
      buf.addGeo(g,m,(c,lv,nv)=>c.copy(pink).lerp(pk2,Math.max(0,nv.y)));g.dispose()}
    const g=new THREE.SphereGeometry(.035,6,4);buf.addGeo(g,new THREE.Matrix4().setPosition(fx,fy+.02,fz),c=>c.copy(yel));g.dispose()}
  return ARTL.geo[key]=buf.build()}
propCactus=function(s=1){const g=new THREE.Group(),m=new THREE.Mesh(artCactusGeo(Math.floor(Math.random()*4)),vcMat('cactus',{rim:.3,r:.8}));m.castShadow=true;m.receiveShadow=true;
  g.add(m);g.scale.setScalar(s*(.9+Math.random()*.2));g.rotation.y=Math.random()*TAU;return g};

/* ---------- painted ground: sand ripples / wind-swept snow ---------- */
{const _dt=detailTex;detailTex=function(kind){if(kind!=='desert'&&kind!=='winter'&&kind!=='lair')return _dt(kind);
  const S0=512,c=document.createElement('canvas');c.width=c.height=S0;const g=c.getContext('2d');g.fillStyle='rgb(226,226,226)';g.fillRect(0,0,S0,S0);
  const wrap=f=>{for(const ox of [-S0,0,S0])for(const oy of [-S0,0,S0]){g.save();g.translate(ox,oy);f();g.restore()}};
  const blot=[];for(let i=0;i<260;i++)blot.push([Math.random()*S0,Math.random()*S0,rnd(14,46),rnd(6,18),rnd(0,Math.PI),Math.random()<.5?255:110,rnd(.05,.14)]);
  wrap(()=>blot.forEach(([x,y,a,b,r,v,al])=>{g.fillStyle=`rgba(${v},${v},${v},${al})`;g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fill()}));
  if(kind==='desert'){/* wind ripples: a sunny crest over a shadowed trough */
    const rows=[];for(let y=-20;y<S0+20;y+=rnd(14,22))rows.push([y,rnd(0,9),rnd(.035,.06),rnd(3,7)]);
    wrap(()=>rows.forEach(([y,ph,f,a])=>{g.lineCap='round';for(const [dy,col,w] of [[3,'rgba(120,95,60,.22)',3.2],[0,'rgba(255,248,230,.3)',2]]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();
      for(let x=-10;x<=S0+10;x+=8){const yy=y+dy+Math.sin(x*f+ph)*a+Math.sin(x*f*2.3+ph*1.7)*a*.35;x<=-10?g.moveTo(x,yy):g.lineTo(x,yy)}g.stroke()}}));
    const peb=[];for(let i=0;i<500;i++)peb.push([Math.random()*S0,Math.random()*S0,rnd(.8,2.2),Math.random()]);
    wrap(()=>peb.forEach(([x,y,r,k])=>{g.fillStyle=k<.6?'rgba(110,80,50,.3)':'rgba(255,250,235,.35)';g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}))}
  else{/* snow: long soft drifts with blue shadows, glitter */
    const dr=[];for(let i=0;i<70;i++)dr.push([Math.random()*S0,Math.random()*S0,rnd(40,110),rnd(5,12),rnd(-.25,.25)]);
    wrap(()=>dr.forEach(([x,y,a,b,r])=>{g.fillStyle='rgba(120,150,190,.12)';g.beginPath();g.ellipse(x,y+b*.6,a,b,r,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.ellipse(x,y-b*.3,a*.9,b*.7,r,0,TAU);g.fill()}));
    const gl=[];for(let i=0;i<700;i++)gl.push([Math.random()*S0,Math.random()*S0,Math.random()]);
    wrap(()=>gl.forEach(([x,y,k])=>{g.fillStyle=k<.75?'rgba(255,255,255,.55)':'rgba(140,170,210,.35)';g.fillRect(x,y,k<.92?1.2:2.2,k<.92?1.2:2.2)}))}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,4.4);t.anisotropy=8;return t}}
