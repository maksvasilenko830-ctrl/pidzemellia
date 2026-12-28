/* =====================================================================
   ARTSKILLS — every hero skill tells its story with the hero's own props.
   Like the tank (he takes the shield, it grows, turns gold, he spins with
   it), each skill shows what is happening: a fireball growing on the
   mage's staff, the assassin's dagger swelling before the throw, a bolt
   from the sky into Zeus's palm, a boulder forming above the geomancer,
   a blood spear in the vampire's hand, a black hole between the matter
   mage's hands, afterimages on dashes, a halo on Ascension...
   Visual layer only: small pooled props and painted effects that follow
   the pose. Damage, timings, hit boxes and logic are untouched.
   ===================================================================== */
const ASK={v:new THREE.Vector3(),v2:new THREE.Vector3(),m:{},ghosts:new Set()};
const smoothstep=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const askMat=(k,mk)=>ASK.m[k]||(ASK.m[k]=(()=>{const m=mk();CACHED.add(m);return m})());
function askSprite(tex,col,s,add=true){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex(tex),color:col,transparent:true,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:false,fog:false}));q.scale.set(s,s,1);q.renderOrder=10;return q}
/* a prop lives on one hero figure, made once, faded in/out by k */
function askProp(u,key,parent,make){const L=u._ap||(u._ap={});let o=L[key];if(!o){o=make();o.traverse(c=>{c.userData.outl=1;c.userData.noMerge=1;c.castShadow=false;c.receiveShadow=false});o.userData.k=0;o.visible=false;parent.add(o);L[key]=o}return o}
function askFade(o,on,dt,rin=9,rout=7){const k=o.userData.k=_damp(o.userData.k||0,on?1:0,on?rin:rout,dt);o.visible=k>.03;return k}
/* scale a weapon/prop for a moment; applied after the follow pass so nothing resets it */
function askScale(u,o,s){if(!o)return;(u._asc||(u._asc=new Map())).set(o,s)}
{const _f=r2Follow;r2Follow=function(mesh,u,ow){_f(mesh,u,ow);const M=u._asc;if(!M||!M.size)return;const fol=u.follow||[];
  for(const [o,s] of M){const isF=fol.some(f=>f.o===o);if(!isF){if(!o.userData._bs)o.userData._bs=o.scale.clone();o.scale.copy(o.userData._bs).multiplyScalar(s)}else o.scale.multiplyScalar(s);if(Math.abs(s-1)<.002)M.delete(o)}}}
const askW=(o,x=0,y=0,z=0)=>{ASK.v.set(x,y,z);return o.localToWorld(ASK.v)};
/* skill timing helpers: which skill (0-3 = Z X C V), its progress, and one-shot moments */
function askState(s2,skp){const sk=s2.sk;if(sk&&sk!==s2._akSk){s2._akSk=sk;s2._akP=0}const p0=sk?s2._akP||0:1;if(sk)s2._akP=skp;
  return{i:sk?sk.i:-1,p:sk?skp:-1,hit:x=>!!sk&&p0<x&&skp>=x}}

/* ---------- afterimages: flat copies of the figure in one glowing colour ---------- */
function askGhostPool(mesh){const u=mesh.userData;if(u._gh)return u._gh;const src=[];mesh.updateMatrixWorld(true);
  mesh.traverse(c=>{if(c.isMesh&&!c.userData.isOutline&&c.geometry&&c.material&&!c.material.transparent&&!c.isSprite){if(!c.geometry.boundingSphere)c.geometry.computeBoundingSphere();if(c.geometry.boundingSphere&&c.geometry.boundingSphere.radius>.05)src.push(c)}});
  const L=[];for(let i=0;i<3;i++){const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
    const ms=src.map(s=>{const m=new THREE.Mesh(s.geometry,mat);m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=4;g.add(m);return m});g.visible=false;scene.add(g);L.push({g,mat,ms,t:0,life:1})}
  ASK.ghosts.add(mesh);return u._gh={src,L,i:0}}
function askVis(s,root){let o=s;while(o&&o!==root){if(!o.visible)return false;o=o.parent}return true}
function askGhost(mesh,col,life=.38,a=.42){if(PREFS.quality==='low')return;const G=askGhostPool(mesh);if(!G.src.length)return;const e=G.L[G.i++%G.L.length];mesh.updateMatrixWorld(true);
  G.src.forEach((s,j)=>{const m=e.ms[j];m.visible=askVis(s,mesh);m.matrix.copy(s.matrixWorld)});e.mat.color.setHex(col);e.g.visible=true;e.t=e.life=life;e.a=a}
function askGhostTick(dt){for(const mesh of ASK.ghosts){const G=mesh.userData._gh;if(!G)continue;
    if(!mesh.parent){G.L.forEach(e=>scene.remove(e.g));mesh.userData._gh=null;ASK.ghosts.delete(mesh);continue}
    for(const e of G.L){if(!e.g.visible)continue;e.t-=dt;if(e.t<=0){e.g.visible=false;continue}e.mat.opacity=e.a*Math.pow(e.t/e.life,1.4)}}}
{const _up=update;update=function(dt){_up(dt);try{askGhostTick(dt)}catch(e){}}}

/* ---------- prop builders ---------- */
function askFireball(){const g=new THREE.Group(),core=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),askMat('fbCore',()=>new THREE.MeshBasicMaterial({color:0xffe6a0})));
  const halo=askSprite('glow',0xff6a14,1.0),hot=askSprite('glow',0xffb030,.55),fl=[0,1,2].map(i=>{const s=askSprite('flame',i?0xff6a10:0xffb030,.4);s.renderOrder=11;return s});g.add(core,halo,hot,...fl);
  core.onBeforeRender=()=>{const t=performance.now()/1000;fl.forEach((s,i)=>{const a=t*5+i*2.1;s.position.set(Math.sin(a)*.07,.13+.05*Math.sin(t*13+i),Math.cos(a)*.07);const f=1+.22*Math.sin(t*17+i*3);s.scale.set(.34*f,.56*f,1);s.material.rotation=Math.sin(t*6+i)*.35});
    const p=1+.08*Math.sin(t*23);halo.scale.set(p,p,1)};return g}
function askVoid(r=.2){const g=new THREE.Group(),core=new THREE.Mesh(new THREE.SphereGeometry(r,18,12),askMat('voidCore',()=>new THREE.MeshBasicMaterial({color:0x050008})));
  const rim=askSprite('glow',0x9a3cff,r*5),rm=askMat('voidRing',()=>new THREE.MeshBasicMaterial({color:0xd890ff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  const r1=new THREE.Mesh(new THREE.TorusGeometry(r*1.5,r*.1,6,44),rm),r2=new THREE.Mesh(new THREE.TorusGeometry(r*2,r*.06,6,44),rm);r1.rotation.x=1.25;r2.rotation.set(1.7,.5,0);
  core.onBeforeRender=()=>{const t=performance.now()/1000;r1.rotation.z=t*3.2;r2.rotation.z=-t*2.2;const p=1+.1*Math.sin(t*9);rim.scale.set(r*5*p,r*5*p,1)};g.add(rim,core,r1,r2);return g}
function askSpear(){const g=new THREE.Group(),geo=new THREE.OctahedronGeometry(.1,0);geo.scale(1,9,1);
  const sp=new THREE.Mesh(geo,askMat('bloodSpear',()=>new THREE.MeshStandardMaterial({color:0xa00c18,emissive:0xff1a2a,emissiveIntensity:.9,roughness:.3,metalness:.2,flatShading:true})));
  const gl=askSprite('glow',0xff2030,.7);const gl2=askSprite('glow',0xff2030,.5);gl.position.y=.55;gl2.position.y=-.55;g.add(sp,gl,gl2);return g}
function askShards(n=5,col=0xb060ff){const g=new THREE.Group(),m=askMat('shard'+col,()=>new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.75,roughness:.2,metalness:.3,flatShading:true}));
  for(let i=0;i<n;i++){const s=new THREE.Mesh(new THREE.OctahedronGeometry(.075,0),m);s.scale.set(1,2,1);const a=i/n*TAU;s.position.set(Math.cos(a)*.32,0,Math.sin(a)*.32);s.rotation.z=.4;g.add(s)}
  const gl=askSprite('glow',col,.8);g.add(gl);g.children[0].onBeforeRender=()=>{g.rotation.y=performance.now()/1000*4};return g}
function askBones(n=6){const g=new THREE.Group(),m=askMat('bone',()=>new THREE.MeshStandardMaterial({color:0xe8e2c8,emissive:0x40ff90,emissiveIntensity:.28,roughness:.7}));
  for(let i=0;i<n;i++){const b=new THREE.Group(),sh=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.34,6),m),e1=new THREE.Mesh(new THREE.SphereGeometry(.06,6,5),m),e2=e1.clone();e1.position.y=.17;e2.position.y=-.17;b.add(sh,e1,e2);
    const a=i/n*TAU;b.position.set(Math.cos(a)*.95,Math.sin(i*1.7)*.18,Math.sin(a)*.95);b.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));g.add(b)}
  const sw=[0,1,2].map(i=>{const s=askSprite('glow',0x50ff90,.6);const a=i/3*TAU;s.position.set(Math.cos(a)*.95,0,Math.sin(a)*.95);g.add(s);return s});
  g.children[0].children[0].onBeforeRender=()=>{const t=performance.now()/1000;g.rotation.y=t*2.6;g.children.forEach((b,i)=>{if(b.isGroup){b.rotation.x+=.05;b.rotation.y+=.03}})};return g}
function askHalo(col=0xd0a0ff){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:afxTex('rune'),color:col,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide}));
  m.renderOrder=6;m.onBeforeRender=()=>{m.rotation.z=performance.now()/1000*.9};const g=new THREE.Group();g.add(m,askSprite('glow',col,1.1));return g}
function askOrbBolt(){const g=new THREE.Group(),core=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),askMat('zcore',()=>new THREE.MeshBasicMaterial({color:0xeaf8ff})));
  g.add(core,askSprite('glow',0x5ab0ff,1.3),askSprite('spark',0xc8ecff,.9));core.onBeforeRender=()=>{const t=performance.now()/1000,s=g.children[2];s.material.rotation=t*4;const f=.8+.35*Math.abs(Math.sin(t*19));s.scale.set(f,f,1)};return g}
function askHexTex(){if(AFX.tex.hex)return AFX.tex.hex;return AFX.tex.hex=afxCanvas(128,x=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.25,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,.32)');x.fillStyle=g;x.fillRect(0,0,128,128);
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2;const R=14,h=R*Math.sqrt(3);for(let r=-1;r<7;r++)for(let c=-1;c<7;c++){const cx=c*R*1.5,cy=r*h+(c%2?h/2:0);x.beginPath();for(let k=0;k<=6;k++){const a=k/6*TAU;x.lineTo(cx+Math.cos(a)*R*.92,cy+Math.sin(a)*R*.92)}x.stroke()}})}
function askBarrier(){const geo=new THREE.CylinderGeometry(1.25,1.25,1.9,24,1,true,-.85,1.7),m=new THREE.MeshBasicMaterial({map:askHexTex(),color:0x7cc8ff,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});
  m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;m.map.repeat.set(2,1.4);const b=new THREE.Mesh(geo,m);b.renderOrder=6;b.onBeforeRender=()=>{m.map.offset.y=(performance.now()/4000)%1;m.opacity=.6+.15*Math.sin(performance.now()/180)};return b}

/* ---------- per-hero stories ---------- */
const ASKFX={
  tank(mesh,u,ow,s2,dt,S){const wall=ow&&ow.buff&&ow.buff.wall>0;
    const b=askProp(u,'barrier',mesh,askBarrier);const k=askFade(b,wall,dt,8,5);if(k>.03){b.position.set(0,1.05,0);b.scale.set(k,.4+.6*k,k)}
    if(wall)askScale(u,u.shield,1.3);else if(u._asc&&u._asc.has(u.shield))askScale(u,u.shield,1);
    if(ow&&ow.ch&&ow.ch.type==='ram'&&(s2._gT=(s2._gT||0)-dt)<=0){s2._gT=.06;askGhost(mesh,0x7cc8ff,.3,.35)}},
  assassin(mesh,u,ow,s2,dt,S){const w=u.weapon;
    /* Z: the right dagger swells and glows violet, leaves the hand on the throw, comes back */
    if(S.i===0&&S.p<.12){const g=smoothstep(0,.1,S.p);askScale(u,w,1+1.2*g);r2Tint(w,0xff9aa8,0xff2a3a,g*.9,g*.6);s2._asZ=1;const p=askW(w,0,.15,0);afxPuff('glow',p.x,p.y,p.z,.25,0xff3a4a,.2,{vy:0,alpha:.8})}
    else if(S.i===0&&S.p<.78){if(w&&w.visible){w.visible=false;const p=askW(u.handR||mesh);for(let k=0;k<4;k++)afxPuff('wisp',p.x,p.y,p.z,.13,0xff3a4a,.4,{vx:rnd(-1,1),vz:rnd(-1,1),vy:.8})}}
    else if(s2._asZ){s2._asZ=0;if(w){w.visible=true;const p=askW(w);afxPuff('glow',p.x,p.y,p.z,.22,0xff3a4a,.25,{vy:0,alpha:.7})}askScale(u,w,1);r2Tint(w,0xffffff,0x000000,0,0)}
    /* X: shadow step leaves dark, smoky afterimages */
    if(ow&&ow.dash&&(s2._gT=(s2._gT||0)-dt)<=0){s2._gT=.045;askGhost(mesh,0x2a0a14,.34,.5)}
    /* C: blood rage is shown on the blades and arms (hm1.js), with no aura on the ground */
    /* V: blade storm — crimson arcs whirl with the daggers */
    const c=ow&&ow.ch;if(c&&c.type==='storm'&&c.g&&(s2._sT=(s2._sT||0)-dt)<=0){s2._sT=.05;const r=c.ring?c.ring.scale.x:2.5;toonCrescent(ow.x,gY(ow.x,ow.z)+1,ow.z,-c.g.rotation.y,r,1.2,0xff3a5a,.18)}},
  archer(mesh,u,ow,s2,dt,S){const n=u.nock;if(!n)return;
    const fan=askProp(u,'fan',n,()=>{const g=new THREE.Group();[-.2,.2].forEach(a=>{const c=n.clone(true);c.traverse(q=>{delete q.userData._own;delete q.userData._ownMat;delete q.userData.baseCol;delete q.userData.baseEm});c.position.set(0,0,0);c.rotation.set(0,a,0);c.scale.set(1,1,1);g.add(c)});return g});
    /* Z: three gilded arrows on the string */
    const z=S.i===0&&n.visible;fan.visible=z;fan.userData.k=z?1:0;if(z){r2Tint(n,0xffe08a,0xffa020,.55,.5);if(Math.random()<.5){const p=askW(n,0,0,.4);afxPuff('spark',p.x,p.y,p.z,.12,0xffe08a,.2,{vy:0})}}
    /* X: wind spiral gathers on the bow tip during the long draw */
    if(S.i===1&&S.p<.6&&Math.random()<.8){const p=askW(n,0,0,.45),a=s2.t*14;afxPuff('cloud',p.x+Math.cos(a)*.22,p.y+Math.sin(a)*.22,p.z,.12,0xc8ffd0,.3,{vy:0,alpha:.5});if(Math.random()<.4)afxPuff('spark',p.x,p.y,p.z,.14,0x9dff6a,.18,{vy:0})}
    /* C: wind dance — green afterimages while she moves */
    if(ow&&ow.buff&&ow.buff.evade>0&&s2.mv>.3&&(s2._gT=(s2._gT||0)-dt)<=0){s2._gT=.09;askGhost(mesh,0x7dffa8,.3,.32)}
    /* V: barrage — the bow burns gold */
    const bar=ow&&ow.ch&&ow.ch.type==='barrage';s2._bw=_damp(s2._bw||0,bar?1:0,8,dt);if(s2._bw>.01||s2._bwT){r2Tint(u.weapon,0xffd060,0xffa020,s2._bw,s2._bw*.6);s2._bwT=s2._bw>.01}
    if(bar&&Math.random()<.6){const p=askW(u.weapon||n);afxPuff('spark',p.x+rnd(-.2,.2),p.y+rnd(-.3,.3),p.z+rnd(-.2,.2),.13,0xffd880,.22,{vy:.3})}},
  mage(mesh,u,ow,s2,dt,S){const orb=u.orb||u.weapon;if(!orb)return;
    /* Z: a fireball grows on the staff and leaves with the throw */
    const fb=askProp(u,'fireball',mesh,askFireball);const zk=askFade(fb,S.i===0&&S.p<.14,dt,30,30);if(zk>.03){const p=askW(orb);mesh.worldToLocal(ASK.v2.copy(p));fb.position.copy(ASK.v2);fb.position.y+=.1;fb.scale.setScalar(zk*.9)}
    if(S.i===0&&S.hit(.14)){const p=askW(orb);for(let k=0;k<6;k++)afxPuff('flame',p.x+rnd(-.15,.15),p.y,p.z+rnd(-.15,.15),.2,k%2?0xff7a20:0xffc040,.35,{vx:rnd(-1.5,1.5),vz:rnd(-1.5,1.5),vy:2});afxPuff('glow',p.x,p.y,p.z,.5,0xff8a30,.25,{vy:0})}
    /* X: the staff orb flares where the beam starts */
    const beam=ow&&ow.ch&&ow.ch.type==='beam';if(beam&&Math.random()<.9){const p=askW(orb);afxPuff('glow',p.x,p.y,p.z,.32,0xffb040,.15,{vy:0,alpha:.8})}
    /* C: flames curl around the free hand while he breathes fire */
    if(ow&&ow.ch&&ow.ch.type==='breath'&&u.handL&&Math.random()<.9){const p=askW(u.handL);afxPuff('flame',p.x+rnd(-.1,.1),p.y,p.z+rnd(-.1,.1),.16,Math.random()<.5?0xff7a20:0xffc040,.3,{vy:1.6})}
    /* V: Ascension — a turning rune halo behind his back */
    const asc=ow&&ow.buff&&ow.buff.asc>0,h=askProp(u,'halo',u.chest||mesh,()=>askHalo(0xd8a8ff));const hk=askFade(h,asc,dt,5,4);if(hk>.03){h.position.set(0,.42,-.4);h.rotation.x=-.6;h.scale.setScalar(hk*1.25)}},
  necro(mesh,u,ow,s2,dt,S){const orb=u.orb;
    if(orb&&(S.i===0||S.i===1)&&S.p<.8&&Math.random()<.7){const p=askW(orb);afxPuff('wisp',p.x,p.y,p.z,.16,S.i===1?0xa050ff:0x50ff90,.35,{vy:.8})}
    /* C: healing light gathers in both open hands */
    if(S.i===2&&S.p<.9&&Math.random()<.9){const p=askW(Math.random()<.5?u.handL:u.handR);afxPuff('glow',p.x,p.y,p.z,.16,0x8affb0,.35,{vy:.9,alpha:.7})}
    /* V: bones and souls whirl around him as the bone dragon rises */
    const b=askProp(u,'bones',mesh,()=>askBones(6));const k=askFade(b,S.i===3&&S.p>.2,dt,6,3);if(k>.03){b.position.set(0,1.3+(1-k)*.4,0);b.scale.setScalar(.5+.5*k)}},
  zeus(mesh,u,ow,s2,dt,S){const hR=u.handR,hL=u.handL;
    /* Z: lightning crawls down his arm into the pointing hand */
    if(S.i===0&&S.p>.2&&S.p<.7&&hR&&Math.random()<.35){const a=askW(u.elbowR||u.armR);const ax=a.x,ay=a.y,az=a.z,b=askW(hR);afxBolt(ax,ay,az,b.x,b.y,b.z,0x8fd0ff,.1,.12,.12)}
    if(S.i===0&&S.p>.2&&S.p<.7&&hR){const p=askW(hR);afxPuff('glow',p.x,p.y,p.z,.22,0x8fd0ff,.1,{vy:0,alpha:.8})}
    /* X: a bolt from the sky strikes his raised hand before he hurls it down */
    if(S.hit(.35)&&hR){const p=askW(hR);afxBolt(p.x+rnd(-.5,.5),p.y+9,p.z+rnd(-.5,.5),p.x,p.y,p.z,0xa8dcff,.28,.34,.7);afxPuff('glow',p.x,p.y,p.z,.6,0xbfe6ff,.3,{vy:0})}
    if(S.i===1&&S.p>.35&&S.p<.75&&hR&&Math.random()<.8){const p=askW(hR);afxPuff('spark',p.x,p.y,p.z,.2,0xd8f0ff,.12,{vy:0})}
    /* C: thunder step — blue afterimages and sparks between the hands */
    if(ow&&ow.dash){if((s2._gT=(s2._gT||0)-dt)<=0){s2._gT=.04;askGhost(mesh,0x6ab8ff,.3,.5)}if(hR&&hL&&Math.random()<.4){const a=askW(hR),ax=a.x,ay=a.y,az=a.z,b=askW(hL);afxBolt(ax,ay,az,b.x,b.y,b.z,0x8fd0ff,.08,.1,.15)}}
    /* V: a crackling thunder sphere above his head */
    const o=askProp(u,'tsphere',mesh,askOrbBolt);const k=askFade(o,S.i===3&&S.p<.95,dt,8,6);if(k>.03){o.position.set(0,3.1,0);o.scale.setScalar(k);
      if(Math.random()<.25&&hR){const a=askW(o),ax=a.x,ay=a.y,az=a.z,b=askW(Math.random()<.5?hR:hL);afxBolt(ax,ay,az,b.x,b.y,b.z,0x8fd0ff,.1,.12,.18)}}},
  earth(mesh,u,ow,s2,dt,S){
    /* Z: rocks burst from the ground around his stomp */
    if(S.i===0&&S.hit(.14)){const p=askW(mesh);for(let i=0;i<6;i++){const a=i/6*TAU+rnd(-.3,.3);afxPuff('cloud',p.x+Math.cos(a)*.8,p.y+.2,p.z+Math.sin(a)*.8,.35,0x8a7050,.7,{vx:Math.cos(a)*1.5,vz:Math.sin(a)*1.5,vy:.5,alpha:.8})}}
    /* C: every pound of the earthquake cracks the ground and lifts dust */
    if(S.i===2&&(S.hit(.05)||S.hit(.35)||S.hit(.69))){const p=askW(mesh);afxSoftRing(p.x,p.z,3.2,0xc89050,.45,{a:.7});if(typeof svxDecal==='function')svxDecal('crack',p.x+rnd(-.6,.6),p.z+rnd(-.6,.6),1.8,SVX_PAL.earth,2.6);
      for(let i=0;i<5;i++){const a=rnd(0,TAU);afxPuff('cloud',p.x+Math.cos(a)*1.2,p.y+.2,p.z+Math.sin(a)*1.2,.4,0x8f7656,.8,{vx:Math.cos(a)*2,vz:Math.sin(a)*2,vy:.3,alpha:.75})}}
    /* V: he calls the mountain down — pebbles and dust rise around him and his fists glow amber, then he slams as it lands */
    if(S.i===3&&S.p<.72){const p=askW(mesh);if(Math.random()<.6){const a=rnd(0,TAU),d=rnd(.6,1.4);afxPuff('cloud',p.x+Math.cos(a)*d,p.y+.1,p.z+Math.sin(a)*d,.12,0x8a7050,.9,{vy:1.6,alpha:.85})}
      if(Math.random()<.7){const h=askW(Math.random()<.5?u.handL:u.handR);afxPuff('glow',h.x,h.y,h.z,.2,0xffa040,.2,{vy:0,alpha:.7})}}
    if(S.i===3&&S.hit(.72)){const p=askW(mesh);afxSoftRing(p.x,p.z,3,0xc89050,.4,{a:.8});for(let i=0;i<8;i++){const a=i/8*TAU;afxPuff('cloud',p.x+Math.cos(a)*.7,p.y+.2,p.z+Math.sin(a)*.7,.4,0x8f7656,.8,{vx:Math.cos(a)*2.4,vz:Math.sin(a)*2.4,vy:.3,alpha:.8})}}},
  air(mesh,u,ow,s2,dt,S){
    /* Z: the wind blade follows her sweeping hand */
    if(S.i===0&&(S.hit(.06)||S.hit(.14)||S.hit(.24))&&u.handR){const p=askW(u.handR),f=Math.atan2(p.x-ow.x,p.z-ow.z);toonCrescent(ow.x,p.y,ow.z,f-Math.PI/2,1.6,1.3,0xbff4ff,.22)}
    /* X: a gust leaves both palms */
    if(S.hit(.14)&&S.i===1&&u.handR&&u.handL){const a=askW(u.handR),ax=a.x,ay=a.y,az=a.z,b=askW(u.handL),fx=Math.sin(mesh.rotation.y),fz=Math.cos(mesh.rotation.y);
      for(let i=0;i<5;i++)afxPuff('cloud',(ax+b.x)/2,(ay+b.y)/2,(az+b.z)/2,.3,0xeaf8ff,.6,{vx:fx*(5+i)+rnd(-1,1),vz:fz*(5+i)+rnd(-1,1),vy:.2,alpha:.45})}
    /* C and V: a spinning skirt of wind around her */
    const eye=ow&&ow.ch&&ow.ch.type==='eye';if((S.i===2&&S.p<.95&&!eye)&&(s2._wT=(s2._wT||0)-dt)<=0){s2._wT=.1;const y=gY(ow.x,ow.z)+.5+Math.random()*1.4;afxSlash(ow.x,y,ow.z,s2.t*9%TAU,eye?1.9:1.3,1.5,0xa8e8ff,.26,{a:.6})}},
  matter(mesh,u,ow,s2,dt,S){const hR=u.handR;if(!hR)return;
    /* Z: violet shards orbit the hand, then fly */
    const sh=askProp(u,'shards',hR,()=>askShards(5,0xb060ff));const zk=askFade(sh,S.i===0&&S.p<.16,dt,30,25);if(zk>.03){sh.position.set(0,-.08,.05);sh.scale.setScalar(zk)}
    /* X: a small black well grows in the palm */
    const vw=askProp(u,'well',hR,()=>askVoid(.16));const xk=askFade(vw,S.i===1&&S.p<.72,dt,8,25);if(xk>.03){vw.position.set(0,-.12,.1);vw.scale.setScalar(xk*(.4+.8*smoothstep(0,.6,S.p<0?1:S.p)))}
    /* C: stone dust pours from the pointing hand */
    if(S.i===2&&S.p>.3&&S.p<.9&&Math.random()<.8){const p=askW(hR);afxPuff('cloud',p.x,p.y,p.z,.14,0xa8a39a,.45,{vy:.2,alpha:.8})}
    /* V: the singularity — a black hole held between both hands */
    const si=askProp(u,'sing',mesh,()=>askVoid(.3));const vk=askFade(si,S.i===3&&S.p<.75,dt,12,8);if(vk>.03&&u.handL){const a=askW(hR),ax=a.x,ay=a.y,az=a.z,b=askW(u.handL);ASK.v2.set((ax+b.x)/2,(ay+b.y)/2,(az+b.z)/2);mesh.worldToLocal(ASK.v2);si.position.copy(ASK.v2);si.position.z+=.25;si.scale.setScalar(vk*(.6+.4*Math.sin(s2.t*3)**2))}},
  sword2(mesh,u,ow,s2,dt,S){const c=ow&&ow.ch,w=u.weapon;
    /* Z: steel whirlwind — silver arcs at blade height */
    if(c&&c.type==='spin2'&&w&&(s2._sT=(s2._sT||0)-dt)<=0){s2._sT=.05;const p=askW(w,0,.7,0),f=Math.atan2(p.x-ow.x,p.z-ow.z);toonCrescent(ow.x,p.y,ow.z,f-Math.PI/2,1.9,1.3,0xcfe2ff,.2)}
    /* X: the blade glows like iron in the forge through the leap; the ground cracks where it lands */
    const lp=c&&c.type==='leap2';s2._lg=_damp(s2._lg||0,lp?1:0,lp?10:4,dt);if(s2._lg>.01||s2._lgT){r2Tint(w,0xffa050,0xff5a10,s2._lg,s2._lg*.5);s2._lgT=s2._lg>.01}
    if(s2._wasLp&&!lp&&ow){if(typeof svxDecal==='function')svxDecal('crack',ow.x,ow.z,2.4,SVX_PAL.earth,3);afxSoftRing(ow.x,ow.z,3.5,0xffa050,.45)}s2._wasLp=lp;
    /* C: battle cry — a golden ring and sparks rise around him */
    if(S.hit(.18)&&S.i===2&&ow){afxSoftRing(ow.x,ow.z,4.5,0xffd060,.6,{a:.6});for(let i=0;i<10;i++){const a=i/10*TAU;afxPuff('spark',ow.x+Math.cos(a)*1.1,gY(ow.x,ow.z)+.4,ow.z+Math.sin(a)*1.1,.18,0xffe08a,.5,{vy:2.2})}}
    if(ow&&ow.buff&&ow.buff.cry>0&&Math.random()<.15){afxPuff('spark',ow.x+rnd(-.6,.6),gY(ow.x,ow.z)+rnd(.3,1.6),ow.z+rnd(-.6,.6),.12,0xffe08a,.4,{vy:1})}
    /* V: the giant's sword — the blade grows twice as long */
    const gi=c&&c.type==='giant';s2._gs=_damp(s2._gs||1,gi?2:1,gi?6:5,dt);if(Math.abs(s2._gs-1)>.003||(u._asc&&u._asc.has(w)))askScale(u,w,s2._gs)},
  exile(mesh,u,ow,s2,dt,S){/* V: wrath — flames lick his shoulders and head */
    if(ow&&ow.buff&&ow.buff.rage>0&&Math.random()<.7){const o=Math.random()<.4?u.head:Math.random()<.5?u.armL:u.armR;if(o){const p=askW(o);afxPuff('flame',p.x+rnd(-.12,.12),p.y+.1,p.z+rnd(-.12,.12),.16,Math.random()<.5?0xff6a10:0xffb030,.3,{vy:1.8})}}},
  mech(mesh,u,ow,s2,dt,S){/* Z: welding sparks while he sets the turret; C: smoke from the launcher */
    if(S.i===0&&S.p>.3&&S.p<.85&&u.handR&&Math.random()<.8){const p=askW(u.handR);emit(p.x,p.y,p.z,{n:2,col:0xffe080,col2:0xff8020,spd:3,vy:2,life:.25,size:.12,grav:10});if(Math.random()<.3)afxPuff('glow',p.x,p.y,p.z,.15,0x9fd8ff,.08,{vy:0})}
    if(S.i===2&&S.p>.4&&u.handL&&Math.random()<.6){const p=askW(u.handL);afxPuff('cloud',p.x,p.y+.1,p.z,.2,0x6a6460,.7,{vy:1,alpha:.7})}},
  vamp(mesh,u,ow,s2,dt,S){const hR=u.handR;
    /* Z: a spear of blood forms in his hand, then flies */
    const sp=askProp(u,'spear',hR||mesh,askSpear);const zk=askFade(sp,S.i===0&&S.p<.13,dt,30,30);if(zk>.03){sp.position.set(0,-.1,.05);sp.rotation.set(Math.PI/2,0,0);sp.scale.set(zk,zk*(.3+.7*smoothstep(0,.4,S.p<0?1:S.p)),zk);if(Math.random()<.4){const p=askW(sp,0,rnd(-.5,.5),0);emit(p.x,p.y,p.z,{col:0xd01030,spd:.3,life:.4,size:.1,grav:8})}}
    /* X: swarm of bats — dark red afterimages */
    if(ow&&ow.dash&&(s2._gT=(s2._gT||0)-dt)<=0){s2._gT=.06;askGhost(mesh,0xb01030,.34,.4);const p=askW(mesh);for(let i=0;i<2;i++)afxPuff('glow',p.x+rnd(-.6,.6),p.y+rnd(.8,1.8),p.z+rnd(-.6,.6),.12,0x400810,.4,{vx:rnd(-2,2),vz:rnd(-2,2),vy:rnd(.5,1.5),alpha:.9})}
    /* C: drain — blood streams from nearby foes into his hands */
    if(ow&&ow.ch&&ow.ch.type==='drain'&&hR&&Math.random()<.7&&typeof mobs!=='undefined'){const m=mobs.find(q=>!q.dead&&Math.hypot(q.x-ow.x,q.z-ow.z)<7);if(m){const h=askW(hR),hx=h.x,hy=h.y,hz=h.z,y0=gY(m.x,m.z)+1,T=.35;emit(m.x,y0,m.z,{col:0xff2030,col2:0x700010,spd:0,dx:(hx-m.x)/T,dz:(hz-m.z)/T,vy:(hy-y0)/T,life:T,size:.22})}}
    /* V: lord of the night — the cape opens like wings, crimson mist at his feet */
    const nt=ow&&ow.buff&&ow.buff.night>0;s2._nc=_damp(s2._nc||1,nt?1.4:1,4,dt);if(u.cape&&(Math.abs(s2._nc-1)>.003||(u._asc&&u._asc.has(u.cape))))askScale(u,u.cape,s2._nc);
    if(nt&&Math.random()<.3){const p=askW(mesh);afxPuff('cloud',p.x+rnd(-.6,.6),p.y+.2,p.z+rnd(-.6,.6),.35,0x3a0610,.8,{vy:.4,alpha:.6})}},
  wolf(mesh,u,ow,s2,dt,S){
    /* Z: three claw arcs follow the swipe */
    if(S.i===0&&(S.hit(.1)||S.hit(.38))&&ow){const f=mesh.rotation.y;for(let j=-1;j<=1;j++)toonCrescent(ow.x,gY(ow.x,ow.z)+1.1+j*.16,ow.z,f-Math.PI/2+j*.08,1.4+j*.12,1.0,0xff5a5a,.2)}
    /* X: the pounce leaves tawny afterimages */
    if(ow&&ow.ch&&ow.ch.type==='pounce'&&(s2._gT=(s2._gT||0)-dt)<=0){s2._gT=.05;askGhost(mesh,0xffa050,.3,.4)}
    /* C: the howl — rings of sound roll out from his head */
    if(S.i===2&&(S.hit(.15)||S.hit(.27)||S.hit(.39))&&u.head){const p=askW(u.head),px=p.x,py=p.y,pz=p.z;if(AFX.live<AFX.max){AFX.live++;const g=afxSprite('ring',1,false),M=g.material;M.color.setHex(0xffe0b0);g.position.set(px,py+.1,pz);
      VFX.spawn(g,.5,(e,k)=>{const s=.4+k*3.2;g.scale.set(s,s,1);M.opacity=.5*(1-k)},afxEnd(g))}}}
};
{const prev={};for(const k in ASKFX){prev[k]=R2FX[k];R2FX[k]=function(mesh,u,ow,s2,dt,skp,sd){if(prev[k])prev[k](mesh,u,ow,s2,dt,skp,sd);ASKFX[k](mesh,u,ow,s2,dt,askState(s2,skp))}}}
