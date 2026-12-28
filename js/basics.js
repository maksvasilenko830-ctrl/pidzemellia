/* =====================================================================
   BASIC ATTACKS THAT LOOK LIKE THEIR CASTER
   The casters all threw the same little glowing ball. Now each throws its own thing:
   - Mage: a comet of violet arcane fire, white-hot head, flame tail, two sparks circling it;
           bursts into a violet-gold flame flower.
   - Necromancer: a small grinning skull in green soul-fire that weaves as it flies;
           breaks into soul wisps that rise.
   - Matter mage: a spinning prism shard in a turning wire cube, dropping glass splinters;
           shatters into a spray of shards.
   - Geomancer: a rock with glowing amber seams and pebbles circling it; crumbles with dust.
   - Zeus: the bolt also strikes barrels and chests (it used to see only enemies), with a thunder flash.
   Speed, range, hit radius, damage and splash are the old values; only the look changes.
   ===================================================================== */
const BAX={g:{},m:{},v:new THREE.Vector3()};
const baG=(k,f)=>BAX.g[k]||(BAX.g[k]=(()=>{const g=f();CACHED.add(g);return g})());
const baM=(k,f)=>BAX.m[k]||(BAX.m[k]=(()=>{const m=f();CACHED.add(m);return m})());
const baAdd=(col,op)=>baM('a'+col+'_'+op,()=>bmat(col,op,true));
const baLow=()=>typeof PREFS!=='undefined'&&PREFS.quality==='low';
/* a soft comet tail: a cone that fades towards its tip and towards its silhouette edges (reads as a volume of flame) */
function baComet(k,r,len,z0,head=.3){return baG('comet'+k,()=>{const pts=[],N=22;
  /* teardrop profile: a round nose at z0, widest just behind it, tapering to a point at z0-len */
  for(let i=0;i<=N;i++){const t=i/N,rr=t<head?Math.sqrt(Math.max(0,1-Math.pow(1-t/head,2))):Math.pow(1-(t-head)/(1-head),1.3);pts.push(new THREE.Vector2(Math.max(1e-3,rr*r),-t*len))}
  const q=new THREE.LatheGeometry(pts,16);q.rotateX(Math.PI/2);q.translate(0,0,z0);
  const P=q.attributes.position,f=new Float32Array(P.count);for(let i=0;i<P.count;i++){const t=Math.min(1,Math.max(0,(z0-P.getZ(i))/len));f[i]=Math.pow(1-t,1.4)}q.setAttribute('fade',new THREE.BufferAttribute(f,1));return q})}
function baCometMat(col,op,add=true){return baM('cm'+col+'_'+op+(add?'a':'n'),()=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(col)},o:{value:op}},
  vertexShader:'attribute float fade;varying float vF;varying vec3 vN;varying vec3 vV;void main(){vF=fade;vN=normalMatrix*normal;vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 c;uniform float o;varying float vF;varying vec3 vN;varying vec3 vV;void main(){float e=abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(c,o*vF*smoothstep(.05,.7,e));}',
  transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}))}
/* quick expanding glow ball for impacts */
function baFlare(x,y,z,col,r1,life){const m=new THREE.Mesh(baG('flare',()=>new THREE.SphereGeometry(1,14,10)),bmat(col,.9,true));m.position.set(x,y,z);m.renderOrder=9;m.scale.setScalar(r1*.25);
  addFx(m,life,(e,k)=>{m.scale.setScalar(r1*(.25+.75*Math.sqrt(k)));m.material.opacity=.9*(1-k)*(1-k)})}
/* small solid bits thrown out of an impact, falling and spinning */
function baBits(x,y,z,n,make,spd=5,life=.6,grav=16){const base=gY(x,z);for(let i=0;i<n;i++){const o=make(i);const a=rnd(0,TAU),v={x:Math.cos(a)*rnd(.5,1)*spd,y:rnd(1.5,4.5),z:Math.sin(a)*rnd(.5,1)*spd},s0=o.scale.x;o.position.set(x,y,z);o.renderOrder=7;
  addFx(o,life*rnd(.8,1.2),(e,k,dt)=>{v.y-=grav*dt;o.position.x+=v.x*dt;o.position.y=Math.max(base+.06,o.position.y+v.y*dt);o.position.z+=v.z*dt;o.rotation.x+=dt*11;o.rotation.y+=dt*7;o.scale.setScalar(s0*(1-k*k))})}}
const baY=p=>gY(p.x,p.z)+p.h;
function baGlowS(col,size,op=.9){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));q.scale.set(size,size,1);q.renderOrder=9;return q}

/* ---------------- MAGE: arcane fire comet ---------------- */
function baMageMesh(){const g=new THREE.Group(),spin=new THREE.Group();g.add(spin);
  const core=new THREE.Mesh(baG('mcore',()=>new THREE.SphereGeometry(.085,12,8)),baAdd(0xfff6e6,1));core.scale.set(1,1,1.5);core.renderOrder=10;
  const c0=new THREE.Mesh(baComet('m0',.17,1.4,.15,.12),baCometMat(0x4a0cb0,.5,false)),c1=new THREE.Mesh(baComet('m1',.22,1.55,.2,.12),baCometMat(0xa050ff,.7)),
    c2=new THREE.Mesh(baComet('m2',.14,1.05,.14,.12),baCometMat(0xff8a2a,1)),c3=new THREE.Mesh(baComet('m3',.08,.6,.1,.15),baCometMat(0xfff0c0,1));
  [c0,c1,c2,c3].forEach((c,i)=>c.renderOrder=6+i);const h=baGlowS(0xffa860,.5,.8);
  for(let i=0;i<2;i++){const s=new THREE.Mesh(baG('mspk',()=>new THREE.OctahedronGeometry(.045,0)),baAdd(i?0xffc070:0xd8a0ff,1));s.position.set(i?-.2:.2,0,-.04);spin.add(s)}
  g.add(c0,c1,c2,c3,h,core);g.userData.ba={fl:[c1,c2,c3],h,spin,c0};return g}
function baMageTick(p,dt){const b=p.mesh.userData.ba;if(!b)return;const t=(p.t=(p.t||0)+dt),y=baY(p);
  b.spin.rotation.z+=dt*16;b.fl.forEach((q,i)=>{const f=.82+Math.random()*.36;q.scale.set(1+(f-1)*.4,1+(f-1)*.4,f)});b.c0.scale.z=.9+Math.sin(t*23)*.08;b.h.scale.setScalar(.5*(1+Math.sin(t*40)*.12));
  if(baLow())return;const l=Math.hypot(p.vx,p.vz)||1,bx=-p.vx/l,bz=-p.vz/l;
  emit(p.x+bx*.3,y,p.z+bz*.3,{col:0xff9a3a,col2:0xffd890,spd:.6,dx:bx*2,dz:bz*2,up:.6,vy:.4,life:.28,size:.3,drag:.9});
  if(Math.random()<.6)emit(p.x+bx*.5,y,p.z+bz*.5,{col:0xb06cff,col2:0xe8c8ff,spd:.9,up:.5,vy:.6,life:.4,size:.24,drag:.92})}
function baMageHit(m,p){const y=baY(p);baFlare(p.x,y,p.z,0xffc070,.8,.2);baFlare(p.x,y,p.z,0xb06cff,1.15,.3);
  emit(p.x,y,p.z,{n:16,col:0xff9a3a,col2:0xffe0a0,spd:5,vy:3,up:1.6,life:.36,size:.34,grav:7,drag:.9});
  emit(p.x,y,p.z,{n:12,col:0xa050ff,col2:0xe8c8ff,spd:3.2,vy:2,up:2.2,life:.55,size:.4,drag:.9});
  if(!baLow())for(let i=0;i<6;i++){const a=i/6*TAU;emit(p.x,y,p.z,{col:0xffb050,col2:0xff7a20,spd:0,dx:Math.cos(a)*4.5,dz:Math.sin(a)*4.5,vy:.3,up:1,life:.3,size:.55,grow:.5,drag:.86})}}

/* ---------------- NECROMANCER: weaving soul skull ---------------- */
let BA_SKULL=null;
function baSkullMesh(){if(!BA_SKULL){BA_SKULL=skullMesh(1.35,0x60ff90);BA_SKULL.traverse(c=>{if(c.isMesh){c.castShadow=false;c.renderOrder=11;CACHED.add(c.geometry);CACHED.add(c.material)}})}
  const g=new THREE.Group(),w=new THREE.Group();g.add(w);const sk=BA_SKULL.clone();sk.rotation.x=-.75;w.add(sk);
  const c0=new THREE.Mesh(baComet('n0',.15,1.25,-.08,.12),baCometMat(0x0a4a22,.5,false)),c1=new THREE.Mesh(baComet('n1',.2,1.4,-.05,.12),baCometMat(0x30d870,.7)),c2=new THREE.Mesh(baComet('n2',.1,.8,-.08,.15),baCometMat(0xb0ffd0,.9));
  [c0,c1,c2].forEach((c,i)=>c.renderOrder=6+i);const h=baGlowS(0x50ff90,.6,.45);
  w.add(c0,c1,c2,h);g.userData.ba={w,sk,fl:[c1,c2],h,base:-.75};return g}
function baSkullTick(p,dt){const b=p.mesh.userData.ba;if(!b)return;const t=(p.t=(p.t||0)+dt);
  /* weave and bob around the true path (the hit test still uses the straight line) */
  b.w.position.x=Math.sin(t*15)*.13;b.w.position.y=Math.sin(t*9)*.06;b.w.rotation.y=Math.cos(t*15)*.25;b.sk.rotation.z=Math.sin(t*15+1)*.3;b.sk.rotation.x=b.base+Math.sin(t*20)*.12;
  b.fl.forEach(q=>{q.scale.z=.82+Math.random()*.36});b.h.scale.setScalar(.6*(1+Math.sin(t*30)*.1));
  if(baLow())return;BAX.v2.set(0,0,0);b.w.localToWorld(BAX.v2);const l=Math.hypot(p.vx,p.vz)||1,bx=-p.vx/l,bz=-p.vz/l;
  emit(BAX.v2.x+bx*.3,BAX.v2.y,BAX.v2.z+bz*.3,{col:0x40ff80,col2:0xb0ffd0,spd:.4,dx:bx*1.5,dz:bz*1.5,up:1.4,vy:.3,life:.5,size:.26,drag:.94});
  if(Math.random()<.35)emit(BAX.v2.x+bx*.5,BAX.v2.y,BAX.v2.z+bz*.5,{col:0x103a1e,spd:.3,up:.6,life:.5,size:.5,grow:.8,drag:.9})}
function baSkullHit(m,p){const y=baY(p);baFlare(p.x,y,p.z,0x50ff90,.9,.24);
  emit(p.x,y,p.z,{n:14,col:0x40ff80,col2:0xd0ffe0,spd:3.5,vy:2.5,up:1.5,life:.4,size:.3,grav:3,drag:.9});
  /* soul wisps leave the target and rise */
  const n=baLow()?2:4;for(let i=0;i<n;i++){const s=askSprite('glow',0x70ffa0,.42),a=rnd(0,TAU),r=rnd(.2,.5),ph=rnd(0,TAU),x0=p.x,z0=p.z;s.position.set(x0,y,z0);
    addFx(s,rnd(.7,1),(e,k)=>{const rr=r+k*.4;s.position.set(x0+Math.cos(a+k*3)*rr,y+k*2.2+Math.sin(ph+k*9)*.08,z0+Math.sin(a+k*3)*rr);s.material.opacity=Math.sin(Math.min(1,k*1.4)*Math.PI)*.9;s.scale.setScalar(.42*(1-k*.5))})}}

/* ---------------- MATTER MAGE: prism shard ---------------- */
function baShardMesh(){const g=new THREE.Group(),spin=new THREE.Group();g.add(spin);
  const shard=new THREE.Mesh(baG('mshard',()=>{const q=new THREE.OctahedronGeometry(.13,0);q.scale(.8,.8,2.1);return q}),baM('mshardm',()=>new THREE.MeshStandardMaterial({color:0xff5ac8,emissive:0xe04ab0,emissiveIntensity:1.1,roughness:.15,metalness:.4,flatShading:true})));
  const core=new THREE.Mesh(baG('mshc',()=>{const q=new THREE.OctahedronGeometry(.06,0);q.scale(1,1,2.4);return q}),baAdd(0xffffff,.95));
  const cube=new THREE.LineSegments(baG('mcube',()=>new THREE.EdgesGeometry(new THREE.BoxGeometry(.34,.34,.34))),baM('mcubem',()=>new THREE.LineBasicMaterial({color:0x5af6ff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false})));
  const glowS=baGlowS(0xff5ac8,.75,.55);
  spin.add(shard,core);g.add(cube,glowS);g.userData.ba={spin,cube,shard};return g}
function baShardTick(p,dt){const b=p.mesh.userData.ba;if(!b)return;const t=(p.t=(p.t||0)+dt);
  b.spin.rotation.z+=dt*20;b.cube.rotation.x+=dt*5;b.cube.rotation.y+=dt*7;b.cube.scale.setScalar(1+Math.sin(t*12)*.1);
  if(baLow())return;const y=baY(p);
  if(Math.random()<.5)emit(p.x,y,p.z,{col:0xff5ac8,col2:0x5af6ff,spd:.8,up:.4,vy:.5,life:.35,size:.22,drag:.9});
  /* glass splinters drop off now and then */
  p.spl=(p.spl||0)-dt;if(p.spl<=0){p.spl=.06;const s=new THREE.Mesh(baG('msp',()=>new THREE.TetrahedronGeometry(.05,0)),baM('mspm'+(Math.random()<.5?1:2),()=>new THREE.MeshBasicMaterial({color:Math.random()<.5?0xff7ad8:0x7af8ff})));
    const x0=p.x,z0=p.z,y0=y,vx=rnd(-1,1),vz=rnd(-1,1);s.position.set(x0,y0,z0);addFx(s,.35,(e,k,dt2)=>{s.position.set(x0+vx*k*.6,y0-k*k*.5,z0+vz*k*.6);s.rotation.x+=dt2*12;s.rotation.y+=dt2*9;s.scale.setScalar(1-k)})}}
function baShardHit(m,p){const y=baY(p);baFlare(p.x,y,p.z,0xff7ad8,.8,.2);
  baBits(p.x,y,p.z,baLow()?4:8,i=>{const s=new THREE.Mesh(baG('msb',()=>{const q=new THREE.TetrahedronGeometry(.09,0);q.scale(1,1,1.8);return q}),baM('msbm'+(i%2),()=>new THREE.MeshStandardMaterial({color:i%2?0x5af6ff:0xff5ac8,emissive:i%2?0x2ac8d8:0xc03a98,emissiveIntensity:.9,flatShading:true,roughness:.2})));return s},6,.5,12);
  emit(p.x,y,p.z,{n:12,col:0x5af6ff,col2:0xff7ad8,spd:4,vy:2,up:1.2,life:.35,size:.28,grav:5,drag:.9});
  const r=new THREE.LineSegments(baG('mcube',()=>new THREE.EdgesGeometry(new THREE.BoxGeometry(.34,.34,.34))),new THREE.LineBasicMaterial({color:0x5af6ff,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}));r.position.set(p.x,y,p.z);
  addFx(r,.28,(e,k)=>{r.scale.setScalar(1+k*4);r.rotation.y=k*2;r.rotation.x=k*1.4;r.material.opacity=1-k})}

/* ---------------- GEOMANCER: seamed rock ---------------- */
function baRockMesh(){const g=new THREE.Group(),spin=new THREE.Group();g.add(spin);
  const rock=new THREE.Mesh(dod(.22),rockMat());rock.castShadow=false;
  const seams=new THREE.LineSegments(baG('eseam',()=>{const q=new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(.226,0));return q}),baM('eseamm',()=>new THREE.LineBasicMaterial({color:0xffa040,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false})));
  const heat=baGlowS(0xff8a30,.8,.4);
  spin.add(rock,seams);const peb=new THREE.Group();for(let i=0;i<3;i++){const s=new THREE.Mesh(dod(.06),rockMat());s.castShadow=false;s.position.set(Math.cos(i*2.09)*.36,Math.sin(i*2.09)*.36,0);peb.add(s)}
  g.add(heat,peb);g.userData.ba={spin,peb,seams};return g}
function baRockTick(p,dt){const b=p.mesh.userData.ba;if(!b)return;const t=(p.t=(p.t||0)+dt);
  b.spin.rotation.x-=dt*14;b.spin.rotation.y+=dt*3;b.peb.rotation.z+=dt*9;b.seams.material.opacity=.7+Math.sin(t*25)*.25;
  if(baLow())return;const y=baY(p);
  if(Math.random()<.55)emit(p.x,y-.1,p.z,{col:0x8a6a48,spd:.5,up:-.3,vy:.3,life:.45,size:.45,grow:.8,drag:.9});
  if(Math.random()<.4)emit(p.x,y,p.z,{col:0xffa040,col2:0xffd080,spd:1,vy:1,up:.4,life:.3,size:.18,grav:6,drag:.92})}
function baRockHit(m,p){const y=baY(p);
  baBits(p.x,y,p.z,baLow()?3:6,()=>{const s=new THREE.Mesh(dod(rnd(.06,.11)),rockMat());s.castShadow=false;return s},5,.7,18);
  dustPuff(p.x,p.z,baLow()?4:8,0x8a6a48,.9);emit(p.x,y,p.z,{n:10,col:0xffa040,col2:0xffe0a0,spd:4,vy:3,up:1.5,life:.35,size:.24,grav:10,drag:.9});baFlare(p.x,y,p.z,0xffa040,.8,.18)}

/* ---------------- ZEUS: the bolt finds barrels and chests too ---------------- */
function baPropAt(x,z,r){let best=null,bd=r;for(const m of mobs){if(m.dead||m.untarget||!m.def.prop)continue;const d=Math.hypot(m.x-x,m.z-z)-m.r;if(d<bd){bd=d;best=m}}return best}
function baThunder(x,y,z){baFlare(x,y,z,0xdff4ff,1.1,.16);if(!baLow()){const r=askSprite('spark',0xbfe6ff,1.6);r.position.set(x,y,z);addFx(r,.18,(e,k)=>{r.material.opacity=1-k;r.scale.setScalar(1.6+k*1.4);r.material.rotation=k*.8})}}

if(typeof BA2!=='undefined'){
  BA2.mage=function(a,D){SFX.orb();P.swing=.2;
    shoot({mesh:baMageMesh(),x:P.x+a.x*.7,z:P.z+a.z*.7,h:1.3+P.y,vx:a.x*19,vz:a.z*19,dmg:D,from:'p',life:.85,r:.45,splash:1.8*(P.atkA||1),basic:1,sc:0xb46cff,trail:0xff9a3a,tick:baMageTick,onHit:baMageHit});
    const o=P.mesh&&P.mesh.userData.orb;if(o&&!baLow()){o.getWorldPosition(BAX.v);emit(BAX.v.x,BAX.v.y,BAX.v.z,{n:6,col:0xd8a0ff,col2:0xffc070,spd:2,up:.5,life:.25,size:.28,drag:.9})}};
  BA2.necro=function(a,D){SFX.orb();P.swing=.2;
    shoot({mesh:baSkullMesh(),x:P.x+a.x*.7,z:P.z+a.z*.7,h:1.3+P.y,vx:a.x*20,vz:a.z*20,dmg:D,from:'p',life:.8,r:.45,basic:1,trail:0x40ff80,sc:0x40ff80,splash:(P.atkA||1)>1?(P.atkA-1)*5:0,tick:baSkullTick,onHit:baSkullHit})};
  BA2.matter=function(a,D){P.swing=.2;SFX.orb();
    shoot({mesh:baShardMesh(),x:P.x+a.x*.7,z:P.z+a.z*.7,h:1.3,vx:a.x*18,vz:a.z*18,dmg:D,from:'p',life:.85,r:.45,basic:1,trail:0xe04ab0,sc:0xff5ac8,splash:(P.atkA||1)>1?(P.atkA-1)*5:0,tick:baShardTick,onHit:baShardHit})};
  BA2.earth=function(a,D){P.swing=.25;SFX.orb();
    shoot({mesh:baRockMesh(),x:P.x+a.x*.7,z:P.z+a.z*.7,h:1.3,vx:a.x*17,vz:a.z*17,dmg:D,from:'p',life:.9,r:.45,basic:1,splash:1.4*(P.atkA||1),sc:0xc89050,trail:0x8a6a48,tick:baRockTick,onHit:baRockHit})};
  BA2.zeus=function(a,D){P.swing=.2;SFX.orb();let t=mobAt(mw.x,mw.z,2.6);if(!t||Math.hypot(t.x-P.x,t.z-P.z)>11)t=nearest(P.x+a.x*4,P.z+a.z*4,1,7)[0];
    /* a barrel or chest under the cursor is struck when it is nearer the cursor than the foe (or there is no foe) */
    const pr=baPropAt(mw.x,mw.z,2.2);if(pr&&Math.hypot(pr.x-P.x,pr.z-P.z)<12&&(!t||Math.hypot(pr.x-mw.x,pr.z-mw.z)<Math.hypot(t.x-mw.x,t.z-mw.z)))t=pr;
    const hx=P.x+a.x*.6,hz=P.z+a.z*.6,hy=gyP()+1.5;
    if(t&&Math.hypot(t.x-P.x,t.z-P.z)<12){const ty=gY(t.x,t.z)+(t.def.prop?.6:1.1);lightning(hx,hy,hz,t.x,ty,t.z);baThunder(t.x,ty,t.z);
      if(t.def.prop){hurtMob(t,D,{basic:1});return}
      hurtMob(t,D,{basic:1,col:'#bfe6ff'});sparks(t.x,ty,t.z,0xbfe6ff,6,5);
      if((P.atkA||1)>1)dmgArea(t.x,t.z,(P.atkA-1)*5,D*.5,{nocrit:1,basic:1})}
    else{const d=Math.min(a.d,9),gx=P.x+a.x*d,gz=P.z+a.z*d;lightning(hx,hy,hz,gx,gY(P.x,P.z)+.3,gz);const p2=baPropAt(gx,gz,1.4);if(p2)hurtMob(p2,D,{basic:1})}};
}
/* Zeus's chain bolt: with no foe in reach, a barrel under the cursor takes the strike */
if(typeof SK!=='undefined'&&SK.zeus&&SK.zeus[0]){const z0=SK.zeus[0];SK.zeus[0]=function(L,a,D){const t=mobAt(mw.x,mw.z,3.5)||nearest(P.x,P.z,1,12)[0];
  if(!t){const pr=baPropAt(mw.x,mw.z,3);if(pr&&Math.hypot(pr.x-P.x,pr.z-P.z)<14){const ty=gY(pr.x,pr.z)+.6;lightning(P.x,gyP()+1.6,P.z,pr.x,ty,pr.z);baThunder(pr.x,ty,pr.z);hurtMob(pr,D,{});return}}
  return z0(L,a,D)}}
