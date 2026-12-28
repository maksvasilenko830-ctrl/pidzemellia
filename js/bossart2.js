/* Remodels of the bosses that looked cheapest: Leviathan, Fallen Archangel, Keeper of Time, the Sleeper.
   Joints stay as they were (poses keep working); only the meshes hung on them are replaced. */

/* ---------- ЛЕВІАФАН: smooth coral-plated body, sea-serpent head with fins, glowing blue organs ---------- */
const LEV_PAL=[0x0c2634,0x1e5a70,0x8ab8b0,0x4ae8ff];
function baLevHead(){const buf=new ArtBuf(),paint=baHeadPaint(LEV_PAL,11);const hg=baHeadGeo({len:2.1,w:1.15,h:.7,brow:.22});buf.addGeo(hg,new THREE.Matrix4().makeTranslation(0,.08,.5),paint);hg.dispose();
  [-1,1].forEach(s=>{const b=new THREE.SphereGeometry(.2,10,6);b.scale(1.4,.55,2.4);buf.addGeo(b,new THREE.Matrix4().makeRotationY(s*.2).setPosition(s*.3,.46,.5),paint);b.dispose();
    for(let k=0;k<4;k++){const sp=new THREE.ConeGeometry(.06,.55-k*.09,5);sp.translate(0,.27,0);buf.addGeo(sp,new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-1.2,s*(1+k*.12),0)).setPosition(s*(.52-k*.02),.08-k*.05,-k*.22),c=>c.set(0x0a1a22));sp.dispose()}
    baHorn(buf,[[s*.25,.44,-.1],[s*.5,.68,-.5],[s*.56,.94,-1],[s*.42,1.2,-1.4]],.12,.015,[0x16323c,0xc8ecE4]);
    const n=new THREE.SphereGeometry(.07,8,5);buf.addGeo(n,new THREE.Matrix4().setPosition(s*.16,.26,1.5),c=>c.set(0x02080a));n.dispose()});
  for(let k=0;k<6;k++){const h=.38+k*.05,sp=new THREE.ConeGeometry(.07,h,5);sp.translate(0,h/2,0);buf.addGeo(sp,new THREE.Matrix4().makeRotationX(-.7).setPosition(0,.56-k*.03,.3-k*.26),c=>c.set(0x0a222e));sp.dispose()}
  baTeeth(buf,7,.4,.1,-.06,.25,1.45,.22,1);return buf.build()}
function baLevJaw(){const buf=new ArtBuf(),paint=baHeadPaint([LEV_PAL[1],afxLight(LEV_PAL[2],.1),LEV_PAL[2]],5);const jg=baJawGeo({len:2.1,w:1.15,h:.7});buf.addGeo(jg,new THREE.Matrix4().makeTranslation(0,0,.42),paint);jg.dispose();
  const tg=new THREE.SphereGeometry(.16,10,6);tg.scale(1,.35,3.4);buf.addGeo(tg,new THREE.Matrix4().setPosition(0,.03,.6),c=>c.set(0x2a6a7a));tg.dispose();baTeeth(buf,6,.32,.08,.03,.25,1.25,.18,-1);return buf.build()}
function baLevFin(s){const g=new THREE.Group(),mem=brMat('levFin',()=>new THREE.MeshStandardMaterial({color:0x2a9ab0,emissive:0x0a3a48,emissiveIntensity:.6,transparent:true,opacity:.72,side:THREE.DoubleSide,roughness:.35,depthWrite:false})),inner=new THREE.Group();
  inner.add(new THREE.Mesh(new THREE.CircleGeometry(1.25,14,0,1.6),mem));for(let k=0;k<6;k++){const a=k/5*1.6,r=new THREE.Mesh(new THREE.CylinderGeometry(.015,.03,1.27,4),baMat('levRay'));r.rotation.z=a-Math.PI/2;r.position.set(Math.cos(a)*.63,Math.sin(a)*.63,0);inner.add(r)}
  inner.rotation.y=Math.PI/2;g.add(inner);g.traverse(c=>{if(c.isMesh)c.userData.keep=1});return g}
{const _b=MOB.leviathan.build;MOB.leviathan.build=function(){const g=_b(),u=g.userData;try{const mat=baMat('levi',{rim:.6});
  u.segs.forEach((s,i)=>{baClear(s);if(i%2===1&&i<11){const o=baGlow(0x4ae8ff),r=(1-i*.045)*.62;[-1,1].forEach(sd=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.07+.03*(1-i/12),8,6),o);e.position.set(sd*r*.7,.3,r*.55);e.userData.keep=1;e.userData.outl=1;s.add(e)})}
    if(i%3===1&&i<10){const r=(1-i*.045)*.75;for(let k=0;k<3;k++){const c=new THREE.Mesh(curveGeo([[0,0,0],[rnd(-.15,.15),.25,-.1],[rnd(-.3,.3),.5,-.05]],.07,.02,8,5),baMat('levCoral'+k,{rim:.3}));
      const cc=[0xff7a8a,0xff9a40,0xc070ff][k];c.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(c.geometry.attributes.position.count*3).map((v,j)=>[(cc>>16&255)/255,(cc>>8&255)/255,(cc&255)/255][j%3]),3));
      c.position.set((k-1)*r*.4,.32,-r*.72);c.rotation.x=-.5;c.userData.keep=1;s.add(c)}}});
  baClear(u.head);baClear(u.jaw);u.head.children.slice().forEach(c=>{if(c.isMesh)u.head.remove(c)});
  const hm=new THREE.Mesh(baLevHead(),mat);hm.castShadow=true;hm.userData.keep=1;u.head.add(hm);const jm=new THREE.Mesh(baLevJaw(),mat);jm.castShadow=true;jm.userData.keep=1;u.jaw.add(jm);
  [-1,1].forEach(s=>{baEye(u.head,s*.44,.36,.72,.1,0x6af0ff);const f=baLevFin(s);f.position.set(s*.6,.15,-.35);f.rotation.y=s*.25;u.head.add(f)});
  const spines={geo:(()=>{const q=new THREE.ConeGeometry(.1,.6,5);q.translate(0,.3,0);CACHED.add(q);return q})(),mat:brMat('levSp',()=>new THREE.MeshStandardMaterial({color:0x0a2028,roughness:.5,metalness:.2})),n:16,size:t=>.7+.5*(1-t)};
  u.tube=baTube(g,[...u.segs,u.head],{mat,pal:LEV_PAL,len:9,seed:4,bands:10,seg:44,rad:14,n0:new THREE.Vector3(0,0,-1),r:t=>(.78-.42*t)+.035*Math.sin(t*46),spines});
  g.traverse(c=>{if(c.isMesh&&c.material&&c.material.map&&!c.userData.keep)c.visible=false})}catch(e){console.error(e)}return g}}
{const _p=TPOSE.leviathan;TPOSE.leviathan=function(m,dt){_p(m,dt);const u=m.mesh.userData;if(u.tube){m.mesh.updateMatrixWorld(true);u.tube.userData.update(true)}}}

/* ---------- ПАДШИЙ АРХАНГЕЛ: real feathers (one wing light, one burnt), cracked gold, star-spear ---------- */
function baFeatherGeo(burnt){const key='baFeather'+(burnt?1:0);return geo(key,()=>{const g=new THREE.PlaneGeometry(.26,1,2,10),P=g.attributes.position,col=new Float32Array(P.count*3),c=new THREE.Color();
  const root=_ac(burnt?0x1a1214:0xf6f0e4).clone(),tip=_ac(burnt?0xff6a20:0xffd070).clone(),rach=_ac(burnt?0x0a0606:0xc8a060).clone();
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),t=.5-y;const w=Math.pow(Math.sin(Math.min(1,t*1.08)*Math.PI*.98+.02),.55);P.setX(i,x*w*(1-t*.25));P.setZ(i,-Math.pow(t,2)*.18+Math.abs(x)*.12);P.setY(i,y-.5);
    c.copy(root).lerp(tip,Math.pow(t,burnt?1.8:2.4));if(Math.abs(x)<.03)c.lerp(rach,.6);if(burnt&&Math.random()<.15)c.multiplyScalar(.5);col.set([c.r,c.g,c.b],i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();return g})}
{const _b=MOB.archangel.build;MOB.archangel.build=function(){const g=_b(),u=g.userData;try{
  const light=vcMat('baFeatherL',{rim:.7,r:.45,side:THREE.DoubleSide}),dark=vcMat('baFeatherD',{rim:.5,r:.7,side:THREE.DoubleSide});
  (u.wingJ||[]).forEach(({w,s,p})=>{const burnt=s<0;w.children.forEach((f,k)=>{if(!f.isMesh)return;f.geometry=baFeatherGeo(burnt);f.material=burnt?dark:light;f.scale.set(1.25,(f.scale.y<1?.6:1.25)*(1+p*.08),1);f.userData.keep=1});
    for(let k=0;k<4;k++){const c=new THREE.Mesh(baFeatherGeo(burnt),burnt?dark:light);c.position.set(s*(.1+k*.2),.2,.03);c.rotation.z=s*(.35+k*.2);c.scale.set(.9,.55,1);c.userData.keep=1;w.add(c)}
    if(burnt&&p===0)for(let k=0;k<5;k++){const e=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:0xff6020,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));e.position.set(s*(.4+k*.22),-.5-k*.08,0);e.scale.setScalar(.35);w.add(e)}});
  const ck=new THREE.Mesh(new THREE.PlaneGeometry(.5,.42),new THREE.MeshBasicMaterial({map:crackTex(),color:0xffd070,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));ck.position.set(0,.1,.235);u.chest.add(ck);
  if(u.halo){u.halo.scale.setScalar(1.35);const hs=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:0xffe080,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));hs.scale.setScalar(.9);u.halo.add(hs)}
  if(u.spear){const st=new THREE.Sprite(new THREE.SpriteMaterial({map:bfxSpikeTex(),color:0xfff0c0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));st.position.set(0,2.05,0);st.scale.setScalar(.9);u.spear.add(st);u.spearStar=st}
  }catch(e){console.error(e)}return g}}
{const _p=TPOSE.archangel;TPOSE.archangel=function(m,dt){_p(m,dt);const u=m.mesh.userData;if(u.spearStar){const t=performance.now()/1000;u.spearStar.material.rotation=t*2;u.spearStar.scale.setScalar(.8+.25*Math.sin(t*7))}}}

/* ---------- ХРАНИТЕЛЬ ЧАСУ: robe of clock faces, faceless mask, rings of time around him ---------- */
function baKeepRobe(){const buf=new ArtBuf(),prof=[],NY=14;for(let k=NY;k>=0;k--){const t=k/NY;prof.push(new THREE.Vector2(.26+.36*Math.pow(t,1.3),.06-t*.95))}
  const rb=new THREE.LatheGeometry(prof,40),P=rb.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),z=P.getZ(k),y=P.getY(k),t=(.06-y)/.95,an=Math.atan2(x,z),f=1+Math.sin(an*8)*.07*t+Math.sin(an*19)*.02*t;P.setX(k,x*f);P.setZ(k,z*f)}rb.computeVertexNormals();
  buf.addGeo(rb,new THREE.Matrix4(),(c,lv)=>{const t=(.06-lv.y)/.95,an=Math.atan2(lv.x,lv.z),fold=Math.sin(an*8)*.5+.5;c.set(0x1a1630).lerp(_ac(0x3a3264),fold*.5).lerp(_ac(0xb89040),t>.9?.6:0).multiplyScalar(.8+.3*artN3(lv.x*6,lv.y*4,lv.z*6))});rb.dispose();
  for(let i=0;i<2;i++){const b=new THREE.TorusGeometry(.4+i*.17,.018,5,40);b.rotateX(Math.PI/2);buf.addGeo(b,new THREE.Matrix4().setPosition(0,-.35-i*.4,0),c=>c.set(0xc8a050));b.dispose()}return buf.build()}
{const _b=MOB.keeper.build;MOB.keeper.build=function(){const g=_b(),u=g.userData;try{
  const coat=u.hips.children.find(c=>c.isMesh&&c.geometry&&c.geometry.type!=='SphereGeometry');if(coat)u.hips.remove(coat);
  const rm=new THREE.Mesh(baKeepRobe(),vcMat('baKeepRobe',{rim:.5,r:.7}));rm.castShadow=true;u.hips.add(rm);
  const dial=brMat('kdial',()=>new THREE.MeshStandardMaterial({map:clockTex(),roughness:.4,metalness:.3,emissive:0x302010,emissiveIntensity:.4,side:THREE.DoubleSide}));
  for(let i=0;i<9;i++){const a=i/9*TAU+.3,y=-.3-(i%3)*.22,r=.36+.12*((-y-.1)/.85)+.02;const d=new THREE.Mesh(new THREE.CircleGeometry(.075+(i%3)*.012,18),dial);d.position.set(Math.sin(a)*r,y,Math.cos(a)*r);d.lookAt(Math.sin(a)*r*3,y-.15,Math.cos(a)*r*3);u.hips.add(d)}
  const mask=new THREE.Mesh(new THREE.SphereGeometry(.165,16,12,0,TAU,0,Math.PI*.62),vcMat('baKMask',{rim:.8,r:.25}));const pa=mask.geometry.attributes.position,cl=new Float32Array(pa.count*3).fill(.92);mask.geometry.setAttribute('color',new THREE.BufferAttribute(cl,3));
  mask.rotation.x=Math.PI/2;mask.position.set(0,.07,.03);u.head.add(mask);const sl=new THREE.Mesh(new THREE.PlaneGeometry(.16,.018),baGlow(0x60c0ff));sl.position.set(0,.09,.19);u.head.add(sl);
  u.trings=[];for(let i=0;i<2;i++){const ring=new THREE.Group(),tor=new THREE.Mesh(new THREE.TorusGeometry(1.05+i*.32,.02,5,64),baGlow(i?0xffd070:0x60c0ff));ring.add(tor);
    for(let k=0;k<12;k++){const a=k/12*TAU,tk=new THREE.Mesh(new THREE.BoxGeometry(.04,k%3?.09:.18,.02),baGlow(0xfff0c0));tk.position.set(Math.cos(a)*(1.05+i*.32),Math.sin(a)*(1.05+i*.32),0);tk.rotation.z=a;ring.add(tk)}
    ring.position.y=.9;ring.rotation.set(Math.PI/2+(i?-.5:.4),i?.6:-.3,0);g.add(ring);u.trings.push(ring)}
  }catch(e){console.error(e)}return g}}
{const _p=TPOSE.keeper;TPOSE.keeper=function(m,dt){_p(m,dt);const u=m.mesh.userData;if(u.trings)u.trings.forEach((r,i)=>{r.children[0].rotation.z+=dt*(i?-.6:.45);r.rotation.y+=dt*(i?.25:-.18)})}}

/* ---------- ТОЙ, ЩО СПИТЬ: one heaving mass with glowing veins, rock ribs around it, smooth tentacles ---------- */
function baSleepMass(){const g=new THREE.IcosahedronGeometry(1,4),P=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const n=artN3(v.x*1.8+3,v.y*1.8,v.z*1.8),n2=artN3(v.x*4.5,v.y*4.5+7,v.z*4.5);v.multiplyScalar(1+(n-.5)*.5+(n2-.5)*.12);if(v.y<-.3)v.y=-.3+(v.y+.3)*.4;P.setXYZ(i,v.x*2.1,v.y*1.6,v.z*1.9)}g.computeVertexNormals();
  const buf=new ArtBuf();buf.addGeo(g,new THREE.Matrix4(),(c,lv,nv)=>{const vein=Math.pow(Math.abs(Math.sin(lv.x*5+lv.y*3)*Math.cos(lv.z*4-lv.y*2)),6);c.set(0x120a1e).lerp(_ac(0x3a1e5a),Math.max(0,nv.y)*.5+.3*artN3(lv.x*3,lv.y*3,lv.z*3)).lerp(_ac(0xc060ff),vein*.8)});g.dispose();return buf.build()}
function baSleepRib(a){const buf=new ArtBuf(),r0=3.2,pts=[[Math.sin(a)*r0,-1.2,Math.cos(a)*r0],[Math.sin(a)*(r0+.6),1.2,Math.cos(a)*(r0+.6)],[Math.sin(a)*(r0-.2),2.8,Math.cos(a)*(r0-.2)],[Math.sin(a)*(r0-1.6),3.6,Math.cos(a)*(r0-1.6)]];
  const G=curveGeo(pts,.42,.1,18,8),P=G.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),n=artN3(x*2,y*2,z*2);P.setXYZ(i,x*(1+(n-.5)*.08),y,z*(1+(n-.5)*.08))}G.computeVertexNormals();
  buf.addGeo(G,new THREE.Matrix4(),(c,lv,nv)=>c.set(0x241c2e).lerp(_ac(0x6a5a78),Math.max(0,nv.y)*.6).multiplyScalar(.7+.45*artN3(lv.x*3,lv.y*3,lv.z*3)));G.dispose();return buf.build()}
{const _b=MOB.sleeper.build;MOB.sleeper.build=function(){const g=_b(),u=g.userData;try{
  const core=u.core;core.children.slice().forEach(c=>{if(c.isMesh)core.remove(c)});const mass=new THREE.Mesh(baSleepMass(),vcMat('baSleep',{rim:.65,r:.4}));mass.castShadow=true;core.add(mass);
  const vm=baGlow(0xd070ff);for(let i=0;i<7;i++){const a=rnd(0,TAU),b=a+rnd(.6,1.4),y0=rnd(-.4,.9);const v=new THREE.Mesh(curveGeo([[Math.sin(a)*2,y0,Math.cos(a)*1.85],[Math.sin((a+b)/2)*2.3,y0+rnd(-.3,.5),Math.cos((a+b)/2)*2.1],[Math.sin(b)*2,y0+rnd(-.4,.4),Math.cos(b)*1.85]],.04,.015,12,4),vm);v.userData.outl=1;core.add(v)}
  for(let i=0;i<5;i++){const rib=new THREE.Mesh(baSleepRib(i/5*TAU+.3),vcMat('baSleepRib',{rim:.4}));rib.castShadow=true;rib.position.y=-2.2;core.add(rib)}
  const mat=vcMat('baSleepT',{rim:.6,r:.35});u.ttubes=[];u.tend.forEach((t,i)=>{t.segs.forEach(s=>s.children.slice().forEach(c=>{if(c.isMesh)s.remove(c)}));
    u.ttubes.push(baTube(g,t.segs,{mat,pal:[0x0e0818,0x2a1444,0x4a2a6a,0xd070ff],len:3,seed:i,bands:4,seg:18,rad:9,n0:new THREE.Vector3(0,0,1),r:tt=>.24-.17*tt}))});
  }catch(e){console.error(e)}return g}}
{const _p=TPOSE.sleeper;TPOSE.sleeper=function(m,dt){_p(m,dt);const u=m.mesh.userData;if(u.ttubes){m.mesh.updateMatrixWorld(true);u.ttubes.forEach(t=>t.userData.update(true))}}}
