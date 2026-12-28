/* ===== CORE: helpers, audio, three.js setup, caches, fx ===== */
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const TAU=Math.PI*2;

/* ---------- AUDIO ---------- */
let AC=null,master=null,muted=false,noiseBuf=null,musicOn=false;
function initAudio(){
  if(AC)return;
  try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return}
  master=AC.createGain();master.gain.value=.5;master.connect(AC.destination);
  noiseBuf=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate);
  const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  startMusic();
}
function tone(f,dur,type='sine',vol=.2,slide=0,delay=0){
  if(!AC||muted)return;const t=AC.currentTime+delay;
  const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02);
}
function noise(dur,vol=.2,freq=1200,q=1){
  if(!AC||muted)return;const t=AC.currentTime;
  const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
  const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur);
}
let sfxCount=0;setInterval(()=>sfxCount=0,100);
function lim(fn){return(...a)=>{if(sfxCount++<6)fn(...a)}}
const SFX={
  swing:lim(()=>noise(.12,.22,2200,.8)),
  shoot:lim(()=>tone(900,.09,'triangle',.1,.5)),
  orb:lim(()=>tone(500,.15,'sine',.13,1.8)),
  hit:lim(()=>{noise(.06,.16,600,1);tone(140,.08,'square',.05,.6)}),
  coin:lim(()=>{tone(1300,.06,'square',.035);tone(1900,.1,'square',.035,1,.05)}),
  big:lim(()=>{tone(110,.5,'sawtooth',.16,.4);noise(.4,.28,300,.6)}),
  skill:()=>tone(300,.25,'triangle',.14,3),
  hurt:lim(()=>tone(160,.18,'square',.1,.6)),
  door:()=>{noise(.6,.22,200,.5);tone(70,.6,'sawtooth',.1,.8)},
  boss:()=>{tone(73,1.2,'sawtooth',.2,.9);tone(55,1.4,'sawtooth',.15,.95)},
  roar:()=>{noise(.9,.35,250,.4);tone(90,.9,'sawtooth',.18,.6)},
  reaper:()=>{tone(220,1,'sawtooth',.12,.4);tone(233,1,'sawtooth',.1,.4)},
  buy:()=>{tone(660,.08,'square',.06);tone(990,.15,'square',.06,1,.08)},
  die:()=>tone(300,.8,'sawtooth',.2,.2),
  chest:lim(()=>{noise(.25,.3,900,.7);tone(500,.12,'square',.05)}),
  pick:lim(()=>{tone(700,.08,'sine',.12);tone(1050,.12,'sine',.12,1,.07)}),
  poison:lim(()=>noise(.3,.15,3000,2)),
  ice:lim(()=>{tone(1800,.2,'sine',.06,.5);noise(.15,.12,5000,3)}),
  dig:lim(()=>noise(.5,.25,150,.4)),
  crit:lim(()=>{tone(1600,.08,'square',.06);tone(2400,.18,'triangle',.08,.6,.04);noise(.1,.2,4000,2)}),
  cap:()=>{tone(523,.15,'square',.06);tone(659,.15,'square',.06,1,.12);tone(784,.3,'square',.06,1,.24)}
};
function startMusic(){
  if(musicOn)return;musicOn=true;
  const sc=[146.8,164.8,174.6,196,220,233.1,261.6,293.7];
  const prog=[[0,2,4],[5,0,2],[3,5,0],[4,6,1]];let step=0;
  setInterval(()=>{
    if(!AC||muted||!S.running||S.paused)return;
    const ch=prog[Math.floor(step/16)%4];
    if(step%16===0)ch.forEach(n=>tone(sc[n]/2,3.6,'triangle',.03));
    if(step%2===0){const n=ch[(step/2)%3];tone(sc[n]*(step%8<4?1:2),.35,'sine',.025)}
    step++;
  },230);
}

/* ---------- THREE ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$('game').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0b0910);scene.fog=new THREE.Fog(0x0b0910,35,80);
const camera=new THREE.PerspectiveCamera(42,1,.1,220);
const hemi=new THREE.HemisphereLight(0x9aa8d8,0x2a1c12,.8);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe0b0,1);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:90});
sun.shadow.bias=-.0006;
scene.add(sun);scene.add(sun.target);
var ENVTEX=null;
/* image-based lighting so metals and polished surfaces reflect a soft sky instead of rendering black */
(function(){try{const pm=new THREE.PMREMGenerator(renderer);const es=new THREE.Scene();
  const sg=new THREE.SphereGeometry(10,24,12),pos=sg.attributes.position,cols=[];
  for(let i=0;i<pos.count;i++){const y=pos.getY(i)/10,c=new THREE.Color();if(y>0)c.setRGB(.55+y*.3,.6+y*.3,.7+y*.25);else c.setRGB(.22+(y+1)*.12,.2+(y+1)*.1,.18+(y+1)*.08);cols.push(c.r,c.g,c.b)}
  sg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));es.add(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const lb=(x,y,z,s,col)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(s,s*.25,s),new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
  lb(0,8.5,0,6,0xffffff);lb(7,4,5,3,0xfff0d0);lb(-7,3,-4,3,0x9ab8ff);lb(0,2,-8,2.5,0xffd8a0);
  ENVTEX=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){console.warn(e)}})();
const ov=$('ov'),ctx=ov.getContext('2d');let DPR=1;
function resize(){DPR=Math.min(devicePixelRatio,2);renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  ov.width=innerWidth*DPR;ov.height=innerHeight*DPR;ov.style.width=innerWidth+'px';ov.style.height=innerHeight+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();

/* geometry / material caches */
const GC={},MC={},CACHED=new WeakSet();
const geo=(k,f)=>{if(!GC[k]){GC[k]=f();CACHED.add(GC[k])}return GC[k]};
const box=(x,y,z)=>geo('b'+[x,y,z],()=>new THREE.BoxGeometry(x,y,z));
const cyl=(a,b,h,s=14)=>geo('c'+[a,b,h,s],()=>new THREE.CylinderGeometry(a,b,h,s));
const sph=(r,s=16)=>geo('s'+[r,s],()=>new THREE.SphereGeometry(r,s,Math.max(8,s*.7|0)));
const dome=(r,s=16)=>geo('d'+[r,s],()=>new THREE.SphereGeometry(r,s,8,0,TAU,0,Math.PI/2));
const cone=(r,h,s=14)=>geo('k'+[r,h,s],()=>new THREE.ConeGeometry(r,h,s));
const tor=(r,t,a,rs=6,ts=18)=>geo('t'+[r,t,a,rs,ts],()=>new THREE.TorusGeometry(r,t,rs,ts,a));
const ico=(r,d=0)=>geo('i'+[r,d],()=>new THREE.IcosahedronGeometry(r,d));
const dod=(r)=>geo('o'+r,()=>new THREE.DodecahedronGeometry(r,0));
const oct=(r)=>geo('x'+r,()=>new THREE.OctahedronGeometry(r,0));
function capsule(r,len,seg=10){return geo('cap'+[r,len,seg],()=>{const p=[],n=5;
  for(let i=0;i<=n;i++){const a=-Math.PI/2+i/n*Math.PI/2;p.push(new THREE.Vector2(Math.max(.0001,Math.cos(a)*r),Math.sin(a)*r-len/2))}
  for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;p.push(new THREE.Vector2(Math.max(.0001,Math.cos(a)*r),Math.sin(a)*r+len/2))}
  return new THREE.LatheGeometry(p,seg)})}
function lathe(key,pts,seg=16){return geo('l'+key,()=>{let s=0;for(let i=0;i<pts.length-1;i++)s+=(pts[i+1][1]-pts[i][1])*(pts[i][0]+pts[i+1][0]);
  const q=s<0?pts.slice().reverse():pts; /* keep faces pointing outward whichever way the profile was written */
  return new THREE.LatheGeometry(q.map(p=>new THREE.Vector2(Math.max(.0001,p[0]),p[1])),seg)})}
function mat(c,e=0,rough=.72,metal=.05,flat=false){const k=[c,e,rough,metal,flat].join();
  if(!MC[k]){MC[k]=new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,emissive:e,emissiveIntensity:e?1:0,flatShading:flat,envMap:metal>.5?ENVTEX:null,envMapIntensity:1});CACHED.add(MC[k])}return MC[k]}
function disposeTmp(o){o.traverse(c=>{if(c.geometry&&!CACHED.has(c.geometry))c.geometry.dispose();if(c.material&&!CACHED.has(c.material))c.material.dispose()})}
function part(g,c,x=0,y=0,z=0,e=0){const m=new THREE.Mesh(g,mat(c,e));m.position.set(x,y,z);m.castShadow=true;return m}
function metal(g,c,x=0,y=0,z=0){const m=new THREE.Mesh(g,mat(c,0,.32,.75));m.position.set(x,y,z);m.castShadow=true;return m}
function flat(g,c,x=0,y=0,z=0){const m=new THREE.Mesh(g,mat(c,0,.9,0,true));m.position.set(x,y,z);m.castShadow=true;return m}
function glow(g,c,x=0,y=0,z=0){const m=new THREE.Mesh(g,mat(c,c,.5,0));m.position.set(x,y,z);return m}
function grp(...a){const g=new THREE.Group();a.forEach(o=>o&&g.add(o));return g}
function at(o,x,y,z,rx=0,ry=0,rz=0,s){o.position.set(x,y,z);o.rotation.set(rx,ry,rz);if(s!=null)(typeof s==='number'?o.scale.setScalar(s):o.scale.set(...s));return o}
function noShadow(o){o.traverse(c=>{c.castShadow=false});return o}

/* ---------- FX ---------- */
let fx=[],texts=[];
const gY=(x,z)=>(typeof groundY==='function'?groundY(x,z):0);
function addFx(obj,life,upd){scene.add(obj);fx.push({obj,t:0,life,upd})}
function hmat(col,op=.3,add=true){const m=bmat(col,op,add);m.depthTest=true;return m}
function bmat(col,op=.9,add=false){return new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false,depthTest:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending})}
function ringFx(x,z,r,col,life=.4){
  const m=new THREE.Mesh(new THREE.RingGeometry(r*.85,r,40),bmat(col));m.renderOrder=5;
  m.rotation.x=-Math.PI/2;m.position.set(x,gY(x,z)+.1,z);
  addFx(m,life,(e,k)=>{m.scale.setScalar(.4+k*.8);m.material.opacity=.9*(1-k)});
}
function teleFxP(x,z,r,life,col){return teleFx0(x,z,r,life,col)}
function teleFx(x,z,r,life,col=0xff3020){return teleFx0(x,z,r,life,col)}
function teleFx0(x,z,r,life,col=0xff3020){
  const g=new THREE.Group();g.position.set(x,gY(x,z)+.12,z);
  const ring=new THREE.Mesh(new THREE.RingGeometry(r-.14,r,48),bmat(col,.95));
  const disc=new THREE.Mesh(new THREE.CircleGeometry(r,48),bmat(col,.25));
  ring.rotation.x=disc.rotation.x=-Math.PI/2;ring.renderOrder=disc.renderOrder=4;g.add(ring,disc);
  addFx(g,life,(e,k)=>{disc.scale.setScalar(Math.max(.01,k));disc.material.opacity=.15+k*.35});
  return g;
}
function lineTeleP(x,z,ux,uz,len,wid,life,col){return lineTele0(x,z,ux,uz,len,wid,life,col)}
function lineTele(x,z,ux,uz,len,wid,life,col=0xff3020){return lineTele0(x,z,ux,uz,len,wid,life,col)}
function lineTele0(x,z,ux,uz,len,wid,life,col=0xff3020){
  const g=new THREE.Group();g.position.set(x+ux*len/2,gY(x,z)+.14,z+uz*len/2);g.rotation.y=Math.atan2(ux,uz);
  const out=new THREE.Mesh(new THREE.PlaneGeometry(wid,len),bmat(col,.25));out.rotation.x=-Math.PI/2;
  const fill=new THREE.Mesh(new THREE.PlaneGeometry(wid,len),bmat(col,.4));fill.rotation.x=-Math.PI/2;
  out.renderOrder=fill.renderOrder=4;g.add(out,fill);
  addFx(g,life,(e,k)=>{fill.scale.y=Math.max(.01,k);fill.position.z=-len/2*(1-k)});
  return g;
}
function coneTeleP(x,z,ang,spread,r,life,col){return coneTele0(x,z,ang,spread,r,life,col)}
function coneTele(x,z,ang,spread,r,life,col=0xff3020){return coneTele0(x,z,ang,spread,r,life,col)}
function coneTele0(x,z,ang,spread,r,life,col=0xff3020){
  const m=new THREE.Mesh(new THREE.RingGeometry(.3,r,32,1,-spread/2,spread),bmat(col,.3));m.rotation.x=-Math.PI/2;m.renderOrder=4;
  const f=new THREE.Mesh(new THREE.RingGeometry(.3,r,32,1,-spread/2,spread),bmat(col,.45));f.rotation.x=-Math.PI/2;f.renderOrder=4;
  const g=new THREE.Group();g.add(m,f);g.position.set(x,gY(x,z)+.14,z);g.rotation.y=ang;
  addFx(g,life,(e,k)=>{f.scale.setScalar(Math.max(.01,k))});return g;
}
function arcFx(x,y,z,ang,r,spread,col){
  const m=new THREE.Mesh(new THREE.RingGeometry(r*.35,r,24,1,-spread/2,spread),bmat(col,.75,true));m.renderOrder=6;
  m.rotation.x=-Math.PI/2;const g=new THREE.Group();g.add(m);g.position.set(x,y+.9,z);g.rotation.y=ang;
  addFx(g,.16,(e,k)=>{m.material.opacity=.75*(1-k)});
}
function burst(x,z,n,col,y0=1,spd=4){
  for(let i=0;i<n;i++){const c=new THREE.Mesh(box(.14,.14,.14),mat(col));const base=gY(x,z);c.position.set(x,base+y0,z);
    const v={x:rnd(-spd,spd),y:rnd(3,7),z:rnd(-spd,spd)};
    addFx(c,.7,(e,k,dt)=>{v.y-=18*dt;c.position.x+=v.x*dt;c.position.y=Math.max(base+.07,c.position.y+v.y*dt);c.position.z+=v.z*dt;c.scale.setScalar(1-k);c.rotation.x+=dt*8})}
}
function addText(x,y,z,txt,col,sz=1,crit=0){if(texts.length>90)texts.shift();texts.push({x,y,z,txt:String(txt),col,sz,t:0,crit})}
/* run epoch: a delayed callback from a run that has ended (back to the menu, a new game) must not touch the next one */
const RUN={ep:0};
function later(fn,ms){const e=RUN.ep;return setTimeout(()=>{if(RUN.ep===e)fn()},ms)}
let bannerT=null;
function banner(t,s=''){const b=$('banner');b.innerHTML='';b.append(t);if(s){const sm=document.createElement('small');sm.textContent=s;b.append(sm)}b.style.opacity=1;clearTimeout(bannerT);bannerT=setTimeout(()=>b.style.opacity=0,2800)}
let shakeT=0;function shake(t){shakeT=Math.max(shakeT,t)}
