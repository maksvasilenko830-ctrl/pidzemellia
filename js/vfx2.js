/* =====================================================================
   VFX 2 — registry, object pool, hit impact, weapon trails, meteor
   ---------------------------------------------------------------------
   VFX.reg(name, fn) / VFX.play(name, opts)  → preset registry
   VFX.get(key, make) / VFX.put(obj)          → mesh pool (no per-cast GC)
   VFX.spawn(obj, life, upd, end)             → pooled live effect, ticks
                                                with the (hitstop-scaled) dt
   Phases used by presets: telegraph → travel → impact → linger.
   Hit feedback: hitstop(), flashObj(), tremble(), impact presets chosen
   by attack type (heavy / pierce / magic) of the class that hit.
   ===================================================================== */
const VFX={presets:{},live:[],pools:{}};
VFX.reg=(name,fn)=>{VFX.presets[name]=fn};
VFX.play=(name,o)=>{const f=VFX.presets[name];return f?f(o||{}):null};
VFX.get=(key,make)=>{const pl=VFX.pools[key]||(VFX.pools[key]=[]);let m=pl.pop();if(!m){m=make();m.userData.poolKey=key;m.traverse(c=>{if(c.geometry)CACHED.add(c.geometry);if(c.material)CACHED.add(c.material)})}m.visible=true;scene.add(m);return m};
VFX.put=m=>{scene.remove(m);const k=m.userData.poolKey;if(k)(VFX.pools[k]||(VFX.pools[k]=[])).push(m)};
VFX.spawn=(obj,life,upd,end)=>{const e={obj,t:0,life,upd,end};VFX.live.push(e);return e};
VFX.tick=dt=>{for(const e of VFX.live){e.t+=dt;const k=Math.min(1,e.t/e.life);if(e.upd)e.upd(e,k,dt);if(e.t>=e.life){e.dead=1;if(e.end)e.end(e);else if(e.obj)VFX.put(e.obj)}}if(VFX.live.some(e=>e.dead))VFX.live=VFX.live.filter(e=>!e.dead)};
VFX.clear=()=>{VFX.live.forEach(e=>{if(e.end)e.end(e);else if(e.obj)VFX.put(e.obj)});VFX.live=[]};
const addM=(col,op=1)=>new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});
const nrmM=(col,op=1)=>new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,fog:false,side:THREE.DoubleSide});

/* ---------- pooled building blocks ---------- */
const PB={
  ring:()=>VFX.get('ring',()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,56),addM(0xffffff));m.rotation.x=-Math.PI/2;m.renderOrder=6;return m}),
  dark:()=>VFX.get('dark',()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.7,1,48),nrmM(0x2a2018,.6));m.rotation.x=-Math.PI/2;m.renderOrder=5;return m}),
  ball:()=>VFX.get('ball',()=>new THREE.Mesh(new THREE.SphereGeometry(1,16,12),addM(0xffffff))),
  torus:()=>VFX.get('torus',()=>new THREE.Mesh(new THREE.TorusGeometry(1,.08,6,40),addM(0xffffff))),
  streak:()=>VFX.get('streak',()=>{const g=new THREE.PlaneGeometry(1,1);const c=[];for(let i=0;i<g.attributes.position.count;i++){const x=g.attributes.position.getX(i);const a=1-Math.abs(x)*1.6;c.push(a,a,a)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide}));m.renderOrder=7;return m}),
  column:()=>VFX.get('column',()=>{const g=new THREE.CylinderGeometry(.6,1,1,24,1,true);g.translate(0,.5,0);return new THREE.Mesh(g,addM(0xffffff))}),
  chip:()=>VFX.get('chip',()=>new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0x4a3a30,roughness:.9,flatShading:true,emissive:0xff4010,emissiveIntensity:0}))),
};

/* ---------- hitstop: a few frames of near-frozen time on heavy hits ---------- */
const HSTOP={t:0,cd:0};
function hitstop(sec){if(HSTOP.cd>0||(typeof PREFS!=='undefined'&&PREFS.hitstop===false))return;HSTOP.t=Math.max(HSTOP.t,Math.min(.09,sec));HSTOP.cd=.2}
/* ---------- material flash: swap a mob's opaque materials for a lit flash material ---------- */
const _flMats={};
const flashMat=col=>_flMats[col]||(_flMats[col]=new THREE.MeshLambertMaterial({color:0xffffff,emissive:col,emissiveIntensity:.85}));
const FLASHED=new Set();
function flashObj(holder,mesh,col=0xffffff,dur=.07){if(!mesh)return;const now=performance.now();if(holder._flLast&&now-holder._flLast<(holder.def&&holder.def.boss?260:110))return;holder._flLast=now;
  if(!holder._flMap){const L=[];mesh.traverse(c=>{if(c.isMesh&&!c.userData.isOutline&&c.material&&!Array.isArray(c.material)&&!c.material.transparent&&c.visible){L.push([c,c.material]);c.material=flashMat(col)}});holder._flMap=L;holder._flMesh=mesh;FLASHED.add(holder)}
  else holder._flMap.forEach(([c])=>{c.material=flashMat(col)});holder._flT=dur}
function unflash(h){if(h._flMap){h._flMap.forEach(([c,m])=>{c.material=m});h._flMap=null}h._flT=0;FLASHED.delete(h)}
function tremble(m,amp=.08,dur=.14){m._trT=dur;m._trA=amp}

/* ---------- impact presets ---------- */
const CLS_HIT={tank:['heavy',0xffe0a0],sword2:['heavy',0xffc060],earth:['heavy',0xc89050],mech:['heavy',0xffc060],exile:['heavy',0xff7a20],
  assassin:['pierce',0xb060ff],archer:['pierce',0xfff0c0],vamp:['pierce',0xff3040],wolf:['pierce',0xffd080],
  mage:['magic',0xff7a20],necro:['magic',0x40ff80],zeus:['magic',0x9fd8ff],air:['magic',0xd8fcff],matter:['magic',0xe04ab0]};
const bloodOf=m=>/skel|bone|lich|deadk|undead/i.test(m.type)?0xe8e2cf:/golem|crystal|statue|gargoyle|cr[A-Z]/.test(m.type)?0xb0a090:/wisp|ghost|void|wraith|vd/i.test(m.type)?0x9a60ff:0xa01018;
VFX.reg('impact_heavy',o=>{const {x,y,z,dx,dz,col,crit}=o;
  for(let i=0;i<(crit?3:2);i++)emit(x,y,z,{n:crit?14:8,col:i?col:0xffffff,col2:0xffa040,spd:7,dx:dx*6,dz:dz*6,vy:3,up:2,life:.35,size:.22,grav:16,drag:.92});
  const b=PB.ball();b.material.color.setHex(col);b.position.set(x,y,z);VFX.spawn(b,.12,(e,k)=>{b.scale.setScalar((.25+k*.9)*(crit?1.4:1));b.material.opacity=.9*(1-k)});
  const r=PB.ring();r.material.color.setHex(col);r.position.set(x,gY(x,z)+.12,z);VFX.spawn(r,.28,(e,k)=>{r.scale.setScalar(.3+k*(crit?2.6:1.8));r.material.opacity=.8*(1-k)});
  emit(x,gY(x,z)+.2,z,{n:5,col:0x6a5a4a,spd:2.5,up:.8,life:.5,size:.5,grow:1,drag:.9});
  shake(crit?.14:.06);if(crit||o.heavy)hitstop(crit?.07:.05)});
VFX.reg('impact_pierce',o=>{const {x,y,z,dx,dz,col,blood,crit}=o;
  const s=PB.streak();s.material.color.setHex(col);s.position.set(x,y,z);const ang=Math.atan2(dx,dz)+Math.PI/2+rnd(-.5,.5);s.rotation.set(rnd(-.6,.6),ang,rnd(-.3,.3));
  VFX.spawn(s,.16,(e,k)=>{s.scale.set((crit?2.6:1.8)*(.4+k*.8),.12*(1-k)+.02,1);s.material.opacity=1-k});
  emit(x,y,z,{n:crit?16:9,col:blood,col2:0x200000,spd:5,dx:dx*7,dz:dz*7,vy:2,up:1.5,life:.45,size:.2,grav:18,drag:.93});
  if(crit){emit(x,y,z,{n:10,col:0xffffff,col2:col,spd:9,dx:dx*8,dz:dz*8,life:.2,size:.16,drag:.88});hitstop(.05);shake(.08)}});
VFX.reg('impact_magic',o=>{const {x,y,z,col,crit,m}=o;
  const t=PB.torus();t.material.color.setHex(col);t.position.set(x,y,z);t.rotation.set(Math.PI/2+rnd(-.3,.3),0,rnd(-.3,.3));
  VFX.spawn(t,.3,(e,k)=>{t.scale.setScalar((.4+k*(crit?2.4:1.6)));t.material.opacity=.9*(1-k)});
  const b=PB.ball();b.material.color.setHex(col);b.position.set(x,y,z);VFX.spawn(b,.18,(e,k)=>{b.scale.setScalar(.35+k*.7);b.material.opacity=.7*(1-k)});
  for(let i=0;i<8;i++){const a=i/8*TAU;emit(x+Math.cos(a)*.5,y,z+Math.sin(a)*.5,{col,col2:0xffffff,spd:0,dx:Math.cos(a)*4,dz:Math.sin(a)*4,vy:rnd(-1,2),life:.35,size:.28,drag:.9})}
  if(m)tremble(m,crit?.14:.08,.18);if(crit){hitstop(.05);shake(.08)}});
VFX.reg('impact_ally',o=>{emit(o.x,o.y,o.z,{n:4,col:o.col||0xc0ffd0,col2:0xffffff,spd:4,vy:2,up:1,life:.3,size:.18,grav:12,drag:.92})});
let _lastCrit=0,_impN=0;
{const _c=SFX.crit;SFX.crit=(...a)=>{_lastCrit=performance.now();return _c(...a)}}
function impactFor(m,dmg,o){if(_impN++>10)return;const [kind,col0]=CLS_HIT[P.cls]||['heavy',0xffe0a0];
  const crit=performance.now()-_lastCrit<2,big=m.def.boss?3:m.def.mini?2:1.1,y=gY(m.x,m.z)+big+(m.y||0);
  let dx=m.x-P.x,dz=m.z-P.z;const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;
  const col=o.col&&typeof o.col==='string'?parseInt(o.col.slice(1),16):col0;
  if(o.ally){VFX.play('impact_ally',{x:m.x,y,z:m.z});flashObj(m,m.mesh,0x80ffb0,.05);return}
  const skill=!o.basic,kk=skill&&kind!=='magic'&&(o.big||o.burn||o.slow)?'magic':kind;
  VFX.play('impact_'+kk,{x:m.x,y,z:m.z,dx,dz,col,crit,m,blood:kind==='pierce'&&P.cls==='assassin'?0x6a20c0:bloodOf(m),heavy:o.basic&&(P.cls==='sword2'||P.cls==='tank')&&P.hc%3===0});
  flashObj(m,m.mesh,kk==='magic'?col:kk==='pierce'?0xff6060:0xffffff,crit?.1:.07);if(kk==='heavy'&&!m.def.boss)tremble(m,.06,.1);
  if(typeof sfxImpact==='function')sfxImpact(kk,crit,m)}
{const _hm=hurtMob;hurtMob=function(m,d,o={}){const r=_hm(m,d,o);if(r&&m&&!o.dot&&P&&!m.def.prop)impactFor(m,r,o);return r}}
{const _hp=hurtPlayer;hurtPlayer=function(d,o={}){const h0=P?P.hp:0;const r=_hp(d,o);if(P&&!P.dead&&P.hp<h0){const lost=h0-P.hp;flashObj(P,P.mesh,0xff2010,.08);
  if(lost>P.maxHp*.12){hitstop(.06);shake(.18);emit(P.x,gY(P.x,P.z)+1.2,P.z,{n:10,col:0xff3020,col2:0x400000,spd:5,vy:3,up:2,life:.4,size:.25,grav:14})}if(typeof sfxPlayerHurt==='function')sfxPlayerHurt(lost/P.maxHp)}return r}}
{const _km=killMob;killMob=function(m,...a){if(m&&m._flMap)unflash(m);return _km(m,...a)}}

/* ---------- weapon trails: ribbon of tip/base samples, fading with age ---------- */
const TRAIL_N=16;
function weaponTip(w){if(w.userData.tip)return w.userData.tip;w.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(w.matrixWorld).invert(),v=new THREE.Vector3();let best=null,bd=0;
  w.traverse(c=>{if(!c.isMesh||!c.geometry||!c.geometry.attributes.position)return;const p=c.geometry.attributes.position,M=new THREE.Matrix4().multiplyMatrices(inv,c.matrixWorld);const st=Math.max(1,Math.floor(p.count/200));
    for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i).applyMatrix4(M);const d=v.length();if(d>bd){bd=d;best=v.clone()}}});
  w.userData.tip=best||new THREE.Vector3(0,1,0);return w.userData.tip}
function makeTrail(){const g=new THREE.BufferGeometry(),pos=new Float32Array(TRAIL_N*2*3),col=new Float32Array(TRAIL_N*2*4),idx=[];
  for(let i=0;i<TRAIL_N-1;i++){const a=i*2,b=a+1,c=a+2,d=a+3;idx.push(a,b,c,b,d,c)}g.setIndex(idx);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,4));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=7;
  return {mesh:m,s:[],on:false}}
const _tv=new THREE.Vector3(),_tb=new THREE.Vector3(),_tc=new THREE.Color();
function trailStep(tr,w,active,col,dt){if(!tr.mesh.parent)scene.add(tr.mesh);
  if(active&&w){const tip=weaponTip(w);_tv.copy(tip);w.localToWorld(_tv);_tb.copy(tip).multiplyScalar(.22);w.localToWorld(_tb);const nw=[_tv.x,_tv.y,_tv.z,_tb.x,_tb.y,_tb.z,1],pr=tr.s[0];
    /* low frame rate: fill the arc with interpolated samples so it stays smooth */
    if(pr){const gap=Math.hypot(nw[0]-pr[0],nw[1]-pr[1],nw[2]-pr[2]),n=Math.min(4,Math.floor(gap/.35));for(let j=1;j<=n;j++){const f=j/(n+1);tr.s.unshift(pr.map((v,q)=>q<6?lerp(v,nw[q],f):lerp(pr[6],1,f)))}}
    tr.s.unshift(nw);while(tr.s.length>TRAIL_N)tr.s.pop()}
  else if(tr.s.length)tr.s.pop();
  tr.s.forEach(q=>q[6]-=dt*3.5);while(tr.s.length&&tr.s[tr.s.length-1][6]<=0)tr.s.pop();
  const p=tr.mesh.geometry.attributes.position.array,c=tr.mesh.geometry.attributes.color.array;_tc.setHex(col);
  for(let i=0;i<TRAIL_N;i++){const q=tr.s[Math.min(i,tr.s.length-1)];const a=q?Math.max(0,q[6])*(1-i/TRAIL_N):0;
    if(q){p.set([q[0],q[1],q[2],q[3],q[4],q[5]],i*6)}else p.fill(0,i*6,i*6+6);
    const wr=i<2?.6:.15;c[i*8]=lerp(_tc.r,1,wr);c[i*8+1]=lerp(_tc.g,1,wr);c[i*8+2]=lerp(_tc.b,1,wr);c[i*8+3]=a*.9;c[i*8+4]=_tc.r;c[i*8+5]=_tc.g;c[i*8+6]=_tc.b;c[i*8+7]=a*.1}
  tr.mesh.visible=tr.s.length>1;tr.mesh.geometry.attributes.position.needsUpdate=true;tr.mesh.geometry.attributes.color.needsUpdate=true;tr.mesh.geometry.computeBoundingSphere()}
const TRAIL_CLS={tank:0xffe0a0,assassin:0xb070ff,sword2:0xffc060,vamp:0xff3040,wolf:0xffd080,exile:0xff7a20};
const PTR=[makeTrail(),makeTrail()],MTR=new Map();

/* ---------- METEOR: telegraph → travel → impact → linger ---------- */
const MET={};
function meteorGeo(){if(MET.geo)return MET.geo;const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,c=[],v=new THREE.Vector3();
  const craters=[...Array(7)].map(()=>new THREE.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize());
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();let r=1+.16*Math.sin(n.x*5.1+n.y*3.3)*Math.cos(n.z*4.2)+.08*Math.sin(n.y*11+n.x*7);let dark=0;
    craters.forEach(cr=>{const d=n.distanceTo(cr);if(d<.42){r-=.12*(1-d/.42);dark=Math.max(dark,1-d/.42)}});v.copy(n).multiplyScalar(r);p.setXYZ(i,v.x,v.y,v.z);const k=.35-dark*.25;c.push(k*1.2,k*.9,k*.8)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();CACHED.add(g);return MET.geo=g}
function lavaCracksTex(){if(MET.tex)return MET.tex;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);
  x.strokeStyle='#ff8a30';x.shadowColor='#ffcc66';x.shadowBlur=8;for(let i=0;i<26;i++){let px=rnd(0,256),py=rnd(0,256);x.lineWidth=rnd(1.5,4);x.beginPath();x.moveTo(px,py);for(let k=0;k<6;k++){px+=rnd(-30,30);py+=rnd(-30,30);x.lineTo(px,py)}x.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return MET.tex=t}
function crackDecalTex(){if(MET.crack)return MET.crack;const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.translate(256,256);x.lineCap='round';
  for(let i=0;i<20;i++){let a=i/20*TAU+rnd(-.2,.2),r=rnd(40,64),px=Math.cos(a)*r,py=Math.sin(a)*r;x.beginPath();x.moveTo(px,py);let w=rnd(3,7);
    for(let k=0;k<7;k++){a+=rnd(-.35,.35);r+=rnd(18,34);const nx=Math.cos(a)*r,ny=Math.sin(a)*r;x.lineWidth=w;x.strokeStyle='#fff';x.lineTo(nx,ny);x.stroke();x.beginPath();x.moveTo(nx,ny);w*=.78;
      if(Math.random()<.35){x.save();x.lineWidth=w*.6;x.beginPath();x.moveTo(nx,ny);x.lineTo(nx+rnd(-40,40),ny+rnd(-40,40));x.stroke();x.restore()}}}
  const rg=x.createRadialGradient(0,0,8,0,0,70);rg.addColorStop(0,'rgba(255,255,255,.85)');rg.addColorStop(.55,'rgba(255,255,255,.5)');rg.addColorStop(.8,'rgba(255,255,255,.9)');rg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=rg;
  x.beginPath();for(let i=0;i<=24;i++){const a=i/24*TAU,r=60+rnd(-10,12);x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill();const t=new THREE.CanvasTexture(c);return MET.crack=t}
const meteorRock=()=>VFX.get('meteor',()=>{const g=new THREE.Group(),tex=lavaCracksTex();
  const core=new THREE.Mesh(meteorGeo(),new THREE.MeshStandardMaterial({vertexColors:true,color:0x6a4a3a,roughness:.95,flatShading:true,emissive:0xff5010,emissiveMap:tex,emissiveIntensity:2.2}));
  const s1=new THREE.Mesh(new THREE.SphereGeometry(1.25,16,12),addM(0xff7a20,.45)),s2=new THREE.Mesh(new THREE.SphereGeometry(1.7,16,12),addM(0xff4010,.22));
  const tail=new THREE.Mesh(new THREE.ConeGeometry(1.1,7,16,1,true),addM(0xff6a20,.35));tail.geometry.translate(0,3.5,0);
  g.add(core,s1,s2,tail);g.userData.core=core;g.userData.s1=s1;g.userData.s2=s2;g.userData.tail=tail;return g});
const crackDecal=()=>VFX.get('crack',()=>{const g=new THREE.Group();const dk=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:crackDecalTex(),color:0x120806,transparent:true,depthWrite:false,fog:false}));
  const hot=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:crackDecalTex(),color:0xff6a20,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  [dk,hot].forEach((m,i)=>{m.rotation.x=-Math.PI/2;m.position.y=.02*i;m.renderOrder=3;g.add(m)});g.userData.dk=dk;g.userData.hot=hot;return g});
/* telegraph marker for the player's own meteors: orange ring, shrinking timer ring, cross-hair, ground glow */
function meteorMarker(x,z,r,T,enemy){const col=enemy?0xff2010:0xff8a30,base=gY(x,z);
  if(enemy){teleFx(x,z,r,T);return}
  const o=PB.ring(),tm=PB.ring(),gl=PB.ball();o.material.color.setHex(col);tm.material.color.setHex(0xffd080);gl.material.color.setHex(col);
  o.position.set(x,base+.12,z);tm.position.set(x,base+.13,z);gl.position.set(x,base+.05,z);
  VFX.spawn(o,T,(e,k)=>{o.scale.setScalar(r);o.material.opacity=.7+.3*Math.sin(e.t*30)});
  VFX.spawn(tm,T,(e,k)=>{tm.scale.setScalar(Math.max(.05,r*(1-k)));tm.material.opacity=.9});
  VFX.spawn(gl,T,(e,k)=>{gl.scale.set(r*.9,.05,r*.9);gl.material.opacity=.25*k})}
VFX.reg('meteor',o=>{const {x,z}=o,r=o.r||3,T=o.T||.62,base=gY(x,z),enemy=!!o.enemy;
  meteorMarker(x,z,r,T,enemy);if(typeof SFX.meteorIn==='function')SFX.meteorIn(T);
  /* travel: tumbling cratered core with lava cracks, flickering fire shell, long cone tail, smoke + debris */
  const rk=meteorRock(),U=rk.userData,sc=Math.max(.45,r*.3),sx=x+9,sz=z-9,sy=base+30;rk.scale.setScalar(sc);
  const dir=new THREE.Vector3(x-sx,base-sy,z-sz).normalize(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().negate());
  VFX.spawn(rk,T,(e,k,dt)=>{const kk=k*k;rk.position.set(lerp(sx,x,kk),lerp(sy,base+.6,kk),lerp(sz,z,kk));U.core.rotation.x+=dt*5;U.core.rotation.z+=dt*3.4;
    U.s1.scale.setScalar(1+Math.sin(e.t*40)*.08);U.s2.scale.setScalar(1+Math.sin(e.t*23+1)*.12);U.tail.quaternion.copy(q);U.tail.scale.set(1,.6+k*1.2,1);
    const p=rk.position;emit(p.x,p.y,p.z,{n:3,col:0xffd060,col2:0xff4010,spd:.8,life:.45,size:1.3*sc,grow:1.4,drag:.94});
    emit(p.x,p.y+.3,p.z,{n:2,col:0x3a3030,col2:0x161212,spd:.5,up:.6,life:1.3,size:1.6*sc,grow:1.8,drag:.97});
    if(Math.random()<.6)emit(p.x,p.y,p.z,{col:0x5a4030,col2:0xff6020,spd:3,life:.9,size:.22,grav:12,drag:.98})},
    ()=>{VFX.put(rk);VFX.play('meteorImpact',{x,z,r,enemy})})});
VFX.reg('meteorImpact',o=>{const {x,z,r}=o,base=gY(x,z);
  /* flash + double shockwave + dark dust ring */
  const f=PB.ball();f.material.color.setHex(0xffc060);f.position.set(x,base+.8,z);VFX.spawn(f,.25,(e,k)=>{f.scale.setScalar(r*(.4+k*1.1));f.material.opacity=1-k});
  [0,.08].forEach((dl,i)=>{const w=PB.ring();w.material.color.setHex(i?0xffd080:0xff6020);w.position.set(x,base+.15,z);VFX.spawn(w,.5+dl,(e,k)=>{w.scale.setScalar(.3+k*r*(1.6+i*.6));w.material.opacity=.9*(1-k)})});
  const dk=PB.dark();dk.position.set(x,base+.1,z);VFX.spawn(dk,.7,(e,k)=>{dk.scale.setScalar(.5+k*r*1.4);dk.material.opacity=.55*(1-k)});
  /* fire column burst */
  const c=PB.column();c.material.color.setHex(0xff7a20);c.position.set(x,base,z);VFX.spawn(c,.45,(e,k)=>{c.scale.set(r*.5*(1+k),r*2.4*Math.sin(Math.min(1,k*1.8)*Math.PI/2)*(1-k*.5),r*.5*(1+k));c.material.opacity=.7*(1-k)});
  flameBurst(x,z,r);for(let i=0;i<24;i++){const a=i/24*TAU;emit(x+Math.cos(a)*r*.4,base+.3,z+Math.sin(a)*r*.4,{col:0x8a7a6a,col2:0x3a3028,spd:0,dx:Math.cos(a)*r*4,dz:Math.sin(a)*r*4,vy:1,life:.8,size:.9,grow:1.5,drag:.9})}
  /* flying rocks with gravity and a bounce */
  for(let i=0;i<10;i++){const ch=PB.chip(),a=rnd(0,TAU),sp=rnd(4,9),v={x:Math.cos(a)*sp,y:rnd(5,10),z:Math.sin(a)*sp},s=rnd(.12,.3)*Math.min(1.6,r*.4);let px=x,py=base+.5,pz=z,b=0;
    ch.material.emissiveIntensity=1.2;ch.scale.setScalar(s);VFX.spawn(ch,1.3,(e,k,dt)=>{v.y-=22*dt;px+=v.x*dt;py+=v.y*dt;pz+=v.z*dt;const g=gY(px,pz);if(py<g+s){py=g+s;if(b++<1){v.y*=-.35;v.x*=.5;v.z*=.5}else{v.x*=.8;v.z*=.8;v.y=0}}
      ch.position.set(px,py,pz);ch.rotation.x+=dt*8;ch.rotation.y+=dt*6;ch.material.emissiveIntensity=1.2*(1-k);ch.scale.setScalar(s*(k>.75?(1-k)/.25:1));if(Math.random()<.3)emit(px,py,pz,{col:0x4a3a30,spd:.2,life:.4,size:.3,grow:1})})}
  /* cracks: glowing lava lines that cool to dark, plus scorch; embers and smoke linger */
  const cd=crackDecal(),R=r*1.35;cd.position.set(x,base+.06,z);cd.rotation.y=rnd(0,TAU);cd.scale.setScalar(R);
  VFX.spawn(cd,4,(e,k)=>{cd.userData.hot.material.opacity=Math.max(0,1-k*1.6);cd.userData.dk.material.opacity=.85*(k<.8?1:(1-k)/.2);
    if(Math.random()<.5*(1-k)){const a=rnd(0,TAU),rr=rnd(0,R*.8);emit(x+Math.cos(a)*rr,base+.2,z+Math.sin(a)*rr,{col:0xff7a20,col2:0xffd060,spd:.3,up:2.4,life:rnd(.6,1.2),size:.28,drag:.97,wind:.5})}
    if(Math.random()<.25*(1-k))emit(x+rnd(-r,r)*.5,base+.4,z+rnd(-r,r)*.5,{col:0x3a3434,col2:0x1a1818,spd:.3,up:1.4,life:1.8,size:1.4,grow:2,drag:.98})});
  if(typeof scorch==='function')scorch(x,z,r*.9,4.5);
  shake(o.enemy?.25:.32);hitstop(.05);if(typeof SFX.meteorHit==='function')SFX.meteorHit(r)});
/* old entry point: same signature, now the detailed preset (5th arg marks enemy meteors) */
meteorFx=function(x,z,r,T,enemy){VFX.play('meteor',{x,z,r,T,enemy})};

/* ---------- stronger shared primitives (every skill that uses them benefits) ---------- */
{const _fb=flameBurst;flameBurst=function(x,z,r){_fb(x,z,r);const b=gY(x,z);const n=Math.min(18,r*5);
  for(let i=0;i<n;i++){const a=rnd(0,TAU),rr=rnd(0,r);emit(x+Math.cos(a)*rr,b+.5,z+Math.sin(a)*rr,{col:0x3a3030,col2:0x141010,spd:.6,up:2,life:1.2,size:1.1,grow:1.6,drag:.97})}
  for(let i=0;i<n;i++)emit(x+rnd(-r,r)*.5,b+.4,z+rnd(-r,r)*.5,{col:0xffd060,col2:0xff5010,spd:3,vy:4,up:2,life:.8,size:.16,grav:6,drag:.97});
  const f=PB.ball();f.material.color.setHex(0xff8a30);f.position.set(x,b+.6,z);VFX.spawn(f,.18,(e,k)=>{f.scale.setScalar(r*(.3+k*.6));f.material.opacity=.6*(1-k)})}}
{const _sw=shockwave;shockwave=function(x,z,r,col,life){_sw(x,z,r,col,life);if(r<1.5)return;const b=gY(x,z),n=Math.min(28,r*4);
  for(let i=0;i<n;i++){const a=i/n*TAU;emit(x+Math.cos(a)*.6,b+.2,z+Math.sin(a)*.6,{col:0x8a7a62,col2:0x4a4034,spd:0,dx:Math.cos(a)*r*3.2,dz:Math.sin(a)*r*3.2,vy:.6,life:.55,size:.7,grow:1.3,drag:.9})}
  const d=PB.dark();d.position.set(x,b+.09,z);VFX.spawn(d,.5,(e,k)=>{d.scale.setScalar(.3+k*r);d.material.opacity=.4*(1-k)})}}
{const _lg=lightning;lightning=function(x0,y0,z0,x1,y1,z1){_lg(x0,y0,z0,x1,y1,z1);const b=PB.ball();b.material.color.setHex(0xbfe6ff);b.position.set(x1,y1,z1);
  VFX.spawn(b,.12,(e,k)=>{b.scale.setScalar(.25+k*.5);b.material.opacity=.8*(1-k)});emit(x1,y1,z1,{n:4,col:0xffffff,col2:0x80c8ff,spd:5,life:.2,size:.15,drag:.9})}}

/* ---------- per-frame: hitstop, flash timers, tremble, trails, victory ---------- */
{const _up=update;update=function(dt){let d=dt;if(HSTOP.t>0){HSTOP.t-=dt;d=dt*.06}HSTOP.cd-=dt;_impN=0;
  _up(d);VFX.tick(d);
  for(const h of [...FLASHED]){h._flT-=dt;if(h._flT<=0||h.dead)unflash(h)}
  for(const m of mobs){if(m._trT>0){m._trT-=dt;const a=m._trA*(m._trT/.15);m.mesh.position.x+=rnd(-a,a);m.mesh.position.z+=rnd(-a,a);m.mesh.position.y+=rnd(0,a)}}
  if(P&&P.mesh){const u=P.mesh.userData,col=TRAIL_CLS[P.cls]||(P.form?0xffd080:null),act=P.swing>0&&!P.dead&&col!=null;
    const w1=P.cls==='assassin'||P.cls==='exile'?(P.alt?u.weapon:u.weapon2||u.weapon):u.weapon;
    trailStep(PTR[0],P.form?null:w1,act&&!P.form,col||0xffffff,dt);
    trailStep(PTR[1],P.cls==='exile'?(P.alt?u.weapon2:u.weapon):null,act&&P.cls==='exile',col||0xffffff,dt)}
  /* mini-bosses swing with trails too */
  for(const m of mobs){if(!m.def.mini||m.dead)continue;const w=m.mesh.userData.weapon;if(!w)continue;let tr=MTR.get(m);if(!tr){if(MTR.size>=4)continue;tr=makeTrail();MTR.set(m,tr)}trailStep(tr,w,m.strike>0,0xff6030,dt)}
  for(const [m,tr] of MTR)if(m.dead||!mobs.includes(m)){scene.remove(tr.mesh);tr.mesh.geometry.dispose();MTR.delete(m)}}}
{const _cw=clearWorld;clearWorld=function(){VFX.clear();for(const h of [...FLASHED])unflash(h);for(const [m,tr] of MTR){scene.remove(tr.mesh);tr.mesh.geometry.dispose()}MTR.clear();PTR.forEach(t=>{t.s=[];scene.remove(t.mesh)});_cw()}}
/* victory pose after a boss falls */
{const _bd=bossDead;bossDead=function(m,...a){if(P&&!P.dead)P.vicT=2.4;if(typeof SFX.victory==='function')SFX.victory();return _bd(m,...a)}}

/* route every attack through the registry (vfx.js) now that all systems are loaded */
if(typeof SkillVFX!=='undefined')SkillVFX.install();
