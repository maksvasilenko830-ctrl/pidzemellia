/* ===== VFX: GPU particles, wind, blob shadows, footprints, impacts ===== */
const WIND={x:1,z:.3,str:1,t:0};
const WINDU={time:{value:0},wind:{value:new THREE.Vector2(.3,.1)}};
function updateWind(dt){
  WIND.t+=dt;const a=Math.sin(WIND.t*.07)*1.2+.4,g=.7+Math.sin(WIND.t*.9)*.25+Math.sin(WIND.t*2.3)*.12;
  WIND.x=Math.cos(a);WIND.z=Math.sin(a)*.6;WIND.str=g*(typeof WX!=='undefined'&&(WX.kind==='sand'||WX.kind==='blizzard')?2.4:typeof WX!=='undefined'&&WX.kind==='rain'?1.5:1);
  WINDU.time.value=WIND.t;WINDU.wind.value.set(WIND.x*g*.35,WIND.z*g*.35);
}
/* ---------- particle pool (one draw call) ---------- */
const PMAX=3500;
const PS={i:0};
(function(){
  const g=new THREE.BufferGeometry();
  PS.pos=new Float32Array(PMAX*3);PS.col=new Float32Array(PMAX*3);PS.size=new Float32Array(PMAX);PS.alpha=new Float32Array(PMAX);
  PS.vel=new Float32Array(PMAX*3);PS.life=new Float32Array(PMAX);PS.max=new Float32Array(PMAX);PS.grav=new Float32Array(PMAX);PS.drag=new Float32Array(PMAX);PS.s0=new Float32Array(PMAX);PS.grow=new Float32Array(PMAX);PS.wind=new Float32Array(PMAX);
  for(let i=0;i<PMAX;i++)PS.pos[i*3+1]=-999;
  g.setAttribute('position',new THREE.BufferAttribute(PS.pos,3));g.setAttribute('color',new THREE.BufferAttribute(PS.col,3));
  g.setAttribute('size',new THREE.BufferAttribute(PS.size,1));g.setAttribute('alpha',new THREE.BufferAttribute(PS.alpha,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:'attribute float size;attribute float alpha;attribute vec3 color;varying vec3 vC;varying float vA;void main(){vC=color;vA=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*(320./-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec3 vC;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5)discard;float a=smoothstep(.5,0.,d);gl_FragColor=vec4(vC*(.55+a*.9),a*vA);}'});
  PS.pts=new THREE.Points(g,m);PS.pts.frustumCulled=false;PS.pts.renderOrder=8;scene.add(PS.pts);
  // second pool with normal blending for smoke / dust / snow puffs
  const g2=g.clone();PS.g2=null;
})();
const _c=new THREE.Color();
function emit(x,y,z,o){
  const n=PREFS.quality==='low'?Math.ceil((o.n||1)/2):(o.n||1);_c.set(o.col||0xffffff);const c2=o.col2!=null?new THREE.Color(o.col2):null;
  for(let k=0;k<n;k++){const i=PS.i;PS.i=(PS.i+1)%PMAX;
    const sp=o.spd||2,up=o.up||0,a=rnd(0,TAU),r=o.spread!=null?o.spread:1;
    PS.pos[i*3]=x+(o.jit?rnd(-o.jit,o.jit):0);PS.pos[i*3+1]=y+(o.jitY?rnd(0,o.jitY):0);PS.pos[i*3+2]=z+(o.jit?rnd(-o.jit,o.jit):0);
    const v=rnd(.3,1)*sp;PS.vel[i*3]=(o.dx||0)+Math.cos(a)*v*r;PS.vel[i*3+1]=up+rnd(-.5,1)*(o.vy||sp*.5);PS.vel[i*3+2]=(o.dz||0)+Math.sin(a)*v*r;
    const L=(o.life||.6)*rnd(.7,1.2);PS.life[i]=L;PS.max[i]=L;PS.grav[i]=o.grav||0;PS.drag[i]=o.drag||1;PS.s0[i]=(o.size||.4)*rnd(.7,1.3);PS.grow[i]=o.grow||0;PS.wind[i]=o.wind||0;
    const cc=c2&&Math.random()<.5?c2:_c;PS.col[i*3]=cc.r;PS.col[i*3+1]=cc.g;PS.col[i*3+2]=cc.b}
}
function updateParticles2(dt){
  const P3=PS.pos,V=PS.vel;let any=false;
  for(let i=0;i<PMAX;i++){if(PS.life[i]<=0)continue;any=true;PS.life[i]-=dt;
    if(PS.life[i]<=0){P3[i*3+1]=-999;PS.alpha[i]=0;continue}
    const d=Math.pow(PS.drag[i],dt*60);V[i*3]*=d;V[i*3+2]*=d;V[i*3+1]=V[i*3+1]*d-PS.grav[i]*dt;
    const w=PS.wind[i];P3[i*3]+=(V[i*3]+WIND.x*WIND.str*w)*dt;P3[i*3+1]+=V[i*3+1]*dt;P3[i*3+2]+=(V[i*3+2]+WIND.z*WIND.str*w)*dt;
    const k=PS.life[i]/PS.max[i];PS.alpha[i]=Math.min(1,k*2.2);PS.size[i]=PS.s0[i]*(1+PS.grow[i]*(1-k))}
  if(any){const a=PS.pts.geometry.attributes;a.position.needsUpdate=a.alpha.needsUpdate=a.size.needsUpdate=a.color.needsUpdate=true}
}
function clearParticles(){PS.life.fill(0);for(let i=0;i<PMAX;i++)PS.pos[i*3+1]=-999}
/* ---------- impact helpers ---------- */
function sparks(x,y,z,col=0xffe0a0,n=8,spd=6){emit(x,y,z,{n,col,col2:0xffffff,spd,vy:4,up:2,life:.35,size:.22,grav:14,drag:.93})}
function embers(x,z,r=1,n=2,col=0xff7a20){for(let k=0;k<n;k++){const a=rnd(0,TAU),rr=rnd(0,r);emit(x+Math.cos(a)*rr,gY(x,z)+.2,z+Math.sin(a)*rr,{col,col2:0xffd060,spd:.4,up:2.2,vy:.6,life:rnd(.6,1.1),size:.35,drag:.97,wind:.6})}}
function flameBurst(x,z,r){for(let k=0;k<Math.min(60,r*14);k++){const a=rnd(0,TAU),rr=rnd(0,r);emit(x+Math.cos(a)*rr,gY(x,z)+.3,z+Math.sin(a)*rr,{col:0xff5a10,col2:0xffc040,spd:1.5,up:4,vy:2,life:.6,size:.9,grow:.6,drag:.92})}}
function iceBurst(x,z,r=2,n=24){for(let k=0;k<n;k++)emit(x,gY(x,z)+.4,z,{col:0xbfefff,col2:0xffffff,spd:r*3,vy:4,up:3,life:.6,size:.35,grav:10,drag:.92});
  for(let k=0;k<Math.min(8,n/3);k++){const s=glow(oct(rnd(.15,.32)),0xbfefff),v={x:rnd(-1,1)*r*2,y:rnd(4,8),z:rnd(-1,1)*r*2};const base=gY(x,z);s.position.set(x,base+.4,z);
    addFx(s,.7,(e,kk,dt)=>{v.y-=20*dt;s.position.x+=v.x*dt;s.position.y=Math.max(base+.1,s.position.y+v.y*dt);s.position.z+=v.z*dt;s.rotation.x+=dt*9;s.scale.setScalar(1-kk*.8)})}}
function dustPuff(x,z,n=6,col=0x8a7a60,sz=.7){emit(x,gY(x,z)+.15,z,{n,col,spd:1.6,vy:.6,up:.5,life:.6,size:sz,grow:1.2,drag:.9,wind:.5})}
function shockwave(x,z,r,col=0xffc080,life=.45){
  const m=new THREE.Mesh(new THREE.RingGeometry(.7,1,48),bmat(col,.8,true));m.rotation.x=-Math.PI/2;m.position.set(x,gY(x,z)+.15,z);m.renderOrder=6;
  addFx(m,life,(e,k)=>{const s=.3+k*r;m.scale.setScalar(s);m.material.opacity=.85*(1-k)});
  for(let k=0;k<Math.min(40,r*6);k++){const a=k/(r*6)*TAU;emit(x+Math.cos(a)*.6,gY(x,z)+.2,z+Math.sin(a)*.6,{col:0xa09070,spd:0,dx:Math.cos(a)*r*2.6,dz:Math.sin(a)*r*2.6,vy:.5,up:.6,life:.45,size:.6,grow:1,drag:.92})}
}
const flashes=[0,1].map(()=>{const l=new THREE.PointLight(0xffa040,0,12,1.6);scene.add(l);return {l,t:0}});let flashI=0;
function flash(x,z,col=0xffa040,power=3){const f=flashes[flashI++%flashes.length];f.l.color.set(col);f.l.position.set(x,gY(x,z)+1.5,z);f.t=.25;f.p=power}
function updateFlashes(dt){flashes.forEach(f=>{f.t-=dt;f.l.intensity=f.t>0?f.p*(f.t/.25):0})}
/* ---------- weapon trail (layered arcs) ---------- */
function slashFx(x,y,z,ang,r,spread,col,heavy){
  const g=new THREE.Group();g.position.set(x,y+(heavy?.6:.95),z);g.rotation.y=ang;g.rotation.z=heavy?0:.18;
  const outer=new THREE.Mesh(new THREE.RingGeometry(r*.55,r,28,1,-spread/2,spread),bmat(col,.55,true));outer.rotation.x=-Math.PI/2;
  const inner=new THREE.Mesh(new THREE.RingGeometry(r*.8,r*.97,28,1,-spread/2,spread),bmat(0xffffff,.8,true));inner.rotation.x=-Math.PI/2;inner.position.y=.02;
  outer.renderOrder=inner.renderOrder=6;g.add(outer,inner);
  addFx(g,.2,(e,k)=>{outer.material.opacity=.55*(1-k);inner.material.opacity=.8*(1-k);g.rotation.y=ang+(k-.5)*.25});
}
/* ---------- blob shadows (instanced, one draw call) ---------- */
const SHMAX=260;
const shadowInst=(function(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const geo=new THREE.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);
  const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false});
  const im=new THREE.InstancedMesh(geo,m,SHMAX);im.count=0;im.renderOrder=2;im.frustumCulled=false;scene.add(im);return im})();
const _o=new THREE.Object3D();
function updateShadows(){
  let n=0;const put=(x,z,r,h)=>{if(n>=SHMAX)return;const s=r*2.4*Math.max(.35,1-h*.12);_o.position.set(x,gY(x,z)+.04,z);_o.scale.set(s,1,s);_o.updateMatrix();shadowInst.setMatrixAt(n++,_o.matrix)};
  if(S.running&&P&&!P.dead)put(P.x,P.z,.55,P.y);
  for(const m of mobs)if(!m.dead&&!m.def.prop&&!(m.y<-1))put(m.x,m.z,m.r*1.1,m.y||0);
  for(const a of allies)if(!a.dead)put(a.x,a.z,a.r,a.fly?2.5:0);
  if(A&&A.npc&&!A.npc.dead)put(A.npc.x,A.npc.z,.5,0);
  shadowInst.count=n;shadowInst.instanceMatrix.needsUpdate=true;
}
/* ---------- footprints in snow ---------- */
const FPMAX=140;
const footInst=(function(){const geo=new THREE.CircleGeometry(.5,10);geo.rotateX(-Math.PI/2);
  const im=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:0x9fb0c8,transparent:true,opacity:.45,depthWrite:false}),FPMAX);im.count=0;im.renderOrder=1;im.frustumCulled=false;scene.add(im);return im})();
let feet=[],footI=0;
function footprint(x,z,ang,side,s=1){
  if(!A||(A.biome!=='winter'&&A.biome!=='lair'&&A.biome!=='desert'))return;
  const ox=Math.cos(ang)*.14*side,oz=-Math.sin(ang)*.14*side;
  const f={x:x+ox,z:z+oz,ang,t:10,s};feet[footI%FPMAX]=f;footI++;
  if(A.biome!=='desert')emit(x,gY(x,z)+.1,z,{n:3,col:0xffffff,spd:.8,vy:.6,up:.4,life:.4,size:.25,drag:.9,wind:.3});
  else dustPuff(x,z,2,0xb89a60,.4);
}
function updateFootprints(dt){
  let n=0;for(const f of feet){if(!f||f.t<=0)continue;f.t-=dt;const k=Math.min(1,f.t/3);_o.position.set(f.x,gY(f.x,f.z)+.03,f.z);_o.rotation.set(0,f.ang,0);_o.scale.set(.32*f.s*k,1,.55*f.s*k);_o.updateMatrix();footInst.setMatrixAt(n++,_o.matrix)}
  footInst.count=n;footInst.instanceMatrix.needsUpdate=true;
}
function clearFootprints(){feet=[];footInst.count=0}
/* ---------- ambient per biome ---------- */
function ambient(dt){
  if(!A||!P)return;const b=A.biome;
  if(b==='forest'&&A.kind==='boss'&&Math.random()<dt*14)emit(P.x+rnd(-14,14),gY(P.x,P.z)+rnd(.5,3),P.z+rnd(-10,10),{col:0xc8ff60,spd:.4,vy:.3,life:2.5,size:.25,drag:.98,wind:.2});
  if(b==='desert'&&Math.random()<dt*3){A.devil=A.devil||{x:rnd(-15,15),z:rnd(-10,10),t:0};}
  if(A.devil){const d=A.devil;d.t+=dt;d.x+=WIND.x*dt*3;d.z+=WIND.z*dt*3;for(let k=0;k<3;k++){const a=d.t*8+k*2.1,h=rnd(0,4);emit(d.x+Math.cos(a)*(.3+h*.25),gY(d.x,d.z)+h,d.z+Math.sin(a)*(.3+h*.25),{col:0xc8a870,spd:.6,vy:.5,up:1,life:.7,size:.5,drag:.95})}
    if(d.t>6)A.devil=null}
  if((b==='lair'||b==='winter')&&Math.random()<dt*20)emit(P.x+rnd(-16,16),gY(P.x,P.z)+rnd(.2,4),P.z+rnd(-11,11),{col:0xc8f0ff,spd:.2,vy:.1,life:1.2,size:.18,drag:.98,wind:.8});
}
/* ---------- swaying props ---------- */
function updateSway(t){if(!A||!A.sway)return;const w=WIND.str;for(const s of A.sway){s.o.rotation.z=Math.sin(t*1.4+s.ph)*.035*w+WIND.x*.02*w;s.o.rotation.x=Math.cos(t*1.1+s.ph)*.025*w}}
function swayMat(m){m.onBeforeCompile=sh=>{sh.uniforms.uTime=WINDU.time;sh.uniforms.uWind=WINDU.wind;
  sh.vertexShader='uniform float uTime;uniform vec2 uWind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.6+instanceMatrix[3].z*.45;float sw=sin(uTime*2.3+ph)*.55+.65;transformed.x+=position.y*position.y*uWind.x*sw*2.6;transformed.z+=position.y*position.y*uWind.y*sw*2.6;')};return m}

/* =====================================================================
   SkillVFXRegistry — every hit, skill and boss attack in four phases
   ---------------------------------------------------------------------
   1 Cast/Telegraph  rune under the caster, energy gathering, caster glow,
                     ult pillar; bosses: big red circle + charge
   2 Travel/Motion   per-projectile emitters by shape (orb, arrow, shard,
                     bolt, blood, blade); chain blades get real chains
   3 Impact          flash, layered shockwaves, element debris, target
                     hit-flash (vfx2), local shake for heavy hits
   4 Aftermath       ground decals (scorch, frost, puddle, rune, splat,
                     lightning star, cracks, claws, slashes) + lingering
                     smoke / embers / frost mist / poison bubbles / souls
   Presets: SkillVFX.reg(id,{pal,shape,size,decal,cloud,ult,...});
   ids: hero.<cls>.<0-3|basic>, ally.<cls>, mob.<family>, boss.<type>,
   elem.<palette>. Unknown ids fall back to elem.* and then 'default'.
   Hooks are installed by SkillVFX.install() (called once at the end of
   loading) around the existing calls — damage, timings and logic stay.
   Optional sprite sheets: SVX_SHEETS[name]={url,cols,rows,fps,size,add}
   (files in assets/vfx/) are played by SkillVFX.sheet(); everything
   still looks complete with the procedural layers alone.
   ===================================================================== */
const SVX_PAL={
  fire:{c:0xff6a20,c2:0xffd060,dk:0x1e0a04,smoke:0x3a3030,decal:'scorch',cloud:'embers'},
  lightning:{c:0x8fd0ff,c2:0xffffff,dk:0x101828,smoke:0x50607a,decal:'star',cloud:'static'},
  frost:{c:0x9fe6ff,c2:0xffffff,dk:0x2a4a5a,smoke:0xd8f4ff,decal:'frost',cloud:'mist'},
  poison:{c:0x7cff3a,c2:0xd8ff80,dk:0x1a3008,smoke:0x4a7a20,decal:'puddle',cloud:'bubbles'},
  necro:{c:0x40ff90,c2:0xc0ffd8,dk:0x041a0e,smoke:0x0a2a18,decal:'rune',cloud:'souls'},
  shadow:{c:0xa050ff,c2:0xe0b0ff,dk:0x0c0414,smoke:0x140a1e,decal:'splat',cloud:'darkmist'},
  earth:{c:0xc89050,c2:0xffe0a0,dk:0x2a1a0c,smoke:0x8a7a62,decal:'crack',cloud:'dust'},
  wind:{c:0xd8fcff,c2:0xffffff,dk:0x6a8a90,smoke:0xc8e8f0,decal:null,cloud:'leaves'},
  void:{c:0xe04ab0,c2:0x40f0e0,dk:0x10040c,smoke:0x2a1030,decal:'rune',cloud:'sparkle'},
  blood:{c:0xd01030,c2:0xff8090,dk:0x300006,smoke:0x400810,decal:'splat',cloud:'drips'},
  steel:{c:0xffe0a0,c2:0xffffff,dk:0x2a2018,smoke:0x8a8070,decal:'slash',cloud:'dust'},
  holy:{c:0xffd060,c2:0xffffff,dk:0x3a2a08,smoke:0xfff0c0,decal:'rune',cloud:'motes'},
  tech:{c:0xffa040,c2:0xfff0c0,dk:0x1a1410,smoke:0x3a3838,decal:'scorch',cloud:'smoke'},
  beast:{c:0xffc070,c2:0xffffff,dk:0x2a1408,smoke:0x8a7a62,decal:'claws',cloud:'dust'},
  chain:{c:0xff7a20,c2:0xffe0a0,dk:0x1a0a04,smoke:0x3a3030,decal:'scorch',cloud:'embers'},
  water:{c:0x40a8ff,c2:0xc8f0ff,dk:0x0a2a48,smoke:0x90c8e8,decal:'puddle',cloud:'mist'}};
const SVX_SHEETS={};   /* e.g. SVX_SHEETS.fireHit={url:'assets/vfx/fire_hit.png',cols:8,rows:4,fps:30,size:3,add:1} */
const SkillVFXRegistry={presets:{},ctx:null,lastBoss:null,det:[],nFrame:0,texs:{},
  reg(id,p){this.presets[id]=Object.assign({size:1,shape:'orb'},p)},
  get(id){const P_=this.presets;if(P_[id])return P_[id];const parts=id.split('.');while(parts.length>1){parts.pop();const k=parts.join('.')+'.*';if(P_[k])return P_[k]}return P_['elem.'+id]||P_.default},
  pal(p){return SVX_PAL[(p&&p.pal)||'steel']||SVX_PAL.steel}};
const SkillVFX=SkillVFXRegistry;

/* ---------- defaults per hero skill (Z X C V) + basic attack ---------- */
(function(){const R=(id,p)=>SkillVFX.reg(id,p);
  R('default',{pal:'steel',shape:'orb'});for(const k in SVX_PAL)R('elem.'+k,{pal:k,shape:'orb'});
  const H={tank:[['steel','ring'],['steel','dash'],['holy','ring'],['holy','ring']],assassin:[['shadow','blade'],['shadow','dash'],['blood','ring'],['shadow','blade']],
    archer:[['steel','arrow'],['steel','arrow'],['wind','ring'],['steel','arrow']],mage:[['fire','orb'],['fire','beam'],['fire','cone'],['fire','orb']],
    necro:[['necro','orb'],['shadow','ring'],['necro','ring'],['necro','orb']],zeus:[['lightning','bolt'],['lightning','bolt'],['lightning','dash'],['lightning','bolt']],
    earth:[['earth','shard'],['earth','ring'],['earth','ring'],['earth','orb']],air:[['wind','blade'],['wind','cone'],['wind','ring'],['wind','ring']],
    matter:[['void','shard'],['void','ring'],['frost','ring'],['void','orb']],sword2:[['steel','ring'],['earth','dash'],['holy','ring'],['holy','beam']],
    exile:[['chain','chain'],['chain','chain'],['fire','cone'],['fire','ring']],mech:[['tech','orb'],['tech','orb'],['tech','orb'],['tech','ring']],
    vamp:[['blood','shard'],['shadow','dash'],['blood','beam'],['blood','ring']],wolf:[['beast','blade'],['beast','dash'],['beast','ring'],['beast','ring']]};
  const B={tank:'steel',assassin:'shadow',archer:'steel',mage:'fire',necro:'necro',zeus:'lightning',earth:'earth',air:'wind',matter:'void',sword2:'steel',exile:'chain',mech:'tech',vamp:'blood',wolf:'beast'};
  for(const c in H){H[c].forEach(([pal,shape],i)=>R(`hero.${c}.${i}`,{pal,shape,ult:i===3,size:i===3?1.6:1}));R(`hero.${c}.basic`,{pal:B[c],shape:c==='archer'?'arrow':c==='zeus'?'bolt':c==='mage'||c==='necro'||c==='matter'||c==='earth'?'orb':'blade',size:.7})}
  R('hero.*',{pal:'steel',shape:'orb'});
  R('ally.necro',{pal:'necro',shape:'arrow'});R('ally.mech',{pal:'tech',shape:'orb'});R('ally.wolf',{pal:'beast',shape:'blade'});R('ally.*',{pal:'necro',shape:'orb'});
  ['undead:necro','ghost:shadow','giant:earth','bug:poison','beast:beast','slime:poison','bat:blood','holy:holy','demon:fire','orc:steel'].forEach(s=>{const [f,p]=s.split(':');R('mob.'+f,{pal:p,shape:'orb'})});R('mob.*',{pal:'fire',shape:'orb'});
  [['dragon','frost'],['hydra','poison'],['ashlord','fire'],['archon','void'],['leviathan','water'],['archangel','holy'],['deadking','necro'],['keeper','void'],['valdek','blood'],['sleeper','shadow'],['firstgod','fire'],['voidlord','shadow']]
    .forEach(([b,p])=>R('boss.'+b,{pal:p,shape:'orb',size:1.8,boss:1}));R('boss.*',{pal:'fire',shape:'orb',size:1.6,boss:1});})();

/* ---------- textures for decals (canvas, generated once) ---------- */
function svxTex(kind){const T=SkillVFX.texs;if(T[kind])return T[kind];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';
  const blob=(r,n,j)=>{x.beginPath();for(let i=0;i<=n;i++){const a=i/n*TAU,rr=r*(1+rnd(-j,j));x.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}x.fill()};
  const rad=(a0,a1)=>{const g=x.createRadialGradient(0,0,0,0,0,120);g.addColorStop(0,`rgba(255,255,255,${a0})`);g.addColorStop(.7,`rgba(255,255,255,${a1})`);g.addColorStop(1,'rgba(255,255,255,0)');return g};
  if(kind==='scorch'){x.fillStyle=rad(.95,.5);blob(110,28,.18);x.fillStyle='#fff';for(let i=0;i<30;i++){x.globalAlpha=rnd(.3,.8);x.beginPath();x.arc(rnd(-90,90),rnd(-90,90),rnd(2,6),0,TAU);x.fill()}}
  else if(kind==='frost'){x.fillStyle=rad(.55,.25);blob(112,24,.12);x.globalAlpha=1;for(let i=0;i<16;i++){const a=i/16*TAU+rnd(-.1,.1),L=rnd(60,118);x.lineWidth=rnd(2,5);x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*L,Math.sin(a)*L);x.stroke();
      for(let k=1;k<3;k++){const p=L*k/3;x.lineWidth=1.5;x.beginPath();x.moveTo(Math.cos(a)*p,Math.sin(a)*p);x.lineTo(Math.cos(a+.5)*(p+16),Math.sin(a+.5)*(p+16));x.moveTo(Math.cos(a)*p,Math.sin(a)*p);x.lineTo(Math.cos(a-.5)*(p+16),Math.sin(a-.5)*(p+16));x.stroke()}}}
  else if(kind==='puddle'){x.fillStyle=rad(.9,.7);blob(95,22,.22);x.globalCompositeOperation='destination-out';for(let i=0;i<14;i++){x.beginPath();x.arc(rnd(-70,70),rnd(-70,70),rnd(4,10),0,TAU);x.fill()}x.globalCompositeOperation='source-over';
    for(let i=0;i<14;i++){x.lineWidth=2;x.beginPath();x.arc(rnd(-70,70),rnd(-70,70),rnd(4,10),0,TAU);x.stroke()}}
  else if(kind==='splat'){x.fillStyle='#fff';blob(60,20,.35);for(let i=0;i<22;i++){const a=rnd(0,TAU),r=rnd(60,118);x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,rnd(3,11),0,TAU);x.fill();x.lineWidth=rnd(3,7);x.beginPath();x.moveTo(Math.cos(a)*50,Math.sin(a)*50);x.lineTo(Math.cos(a)*r*.9,Math.sin(a)*r*.9);x.stroke()}}
  else if(kind==='star'){x.fillStyle=rad(.8,.2);blob(40,16,.3);for(let i=0;i<9;i++){let a=i/9*TAU,px=0,py=0;x.lineWidth=4;x.beginPath();x.moveTo(0,0);for(let k=0;k<6;k++){a+=rnd(-.5,.5);px+=Math.cos(a)*20;py+=Math.sin(a)*20;x.lineTo(px,py)}x.stroke()}}
  else if(kind==='claws'){x.lineWidth=11;for(let i=-1;i<=1;i++){x.beginPath();x.moveTo(-95,-60+i*34);x.quadraticCurveTo(0,-20+i*34,95,40+i*34);x.stroke()}}
  else if(kind==='slash'){const cres=(a,w)=>{x.save();x.rotate(a);x.beginPath();x.moveTo(-80,0);x.quadraticCurveTo(0,-w,80,0);x.quadraticCurveTo(0,-w*.45,-80,0);x.fill();x.restore()};cres(-.5,34);cres(.65,26);x.globalAlpha=.5;cres(.1,18)}
  else if(kind==='crack'&&typeof crackDecalTex==='function'){return T[kind]=crackDecalTex()}
  else if(kind==='rune'&&typeof plRuneTex==='function'){return T[kind]=plRuneTex()}
  else{x.fillStyle=rad(.8,.3);blob(100,20,.15)}
  const t=new THREE.CanvasTexture(c);return T[kind]=t}
function svxDecal(kind,x,z,r,pal,life=3.6,rot=rnd(0,TAU)){if(!kind)return;const g=VFX.get('svx_dec_'+kind,()=>{const G=new THREE.Group();
    const dk=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:svxTex(kind),transparent:true,depthWrite:false,fog:false}));
    const hot=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:svxTex(kind),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
    [dk,hot].forEach((m,i)=>{m.rotation.x=-Math.PI/2;m.position.y=.015*i;m.renderOrder=3;G.add(m)});G.userData.dk=dk;G.userData.hot=hot;return G});
  const U=g.userData;U.dk.material.color.setHex(pal.dk);U.hot.material.color.setHex(pal.c);g.position.set(x,gY(x,z)+.05,z);g.rotation.y=rot;g.scale.setScalar(r);
  VFX.spawn(g,life,(e,k)=>{U.hot.material.opacity=Math.max(0,1-k*2.2);U.dk.material.opacity=.8*(k<.75?1:(1-k)/.25)})}
/* pooled ice shards and rune discs */
function svxShards(x,z,r,pal,n=7){for(let i=0;i<n;i++){const s=VFX.get('svx_shard',()=>new THREE.Mesh(new THREE.ConeGeometry(.22,1.6,5),new THREE.MeshStandardMaterial({color:0xcff4ff,emissive:0x5ab8e0,emissiveIntensity:.6,roughness:.15,metalness:.2,transparent:true,opacity:.92,flatShading:true})));
  const a=i/n*TAU+rnd(-.3,.3),d=rnd(.3,1)*r,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,b=gY(px,pz),h=rnd(.6,1.3)*(r>2?1.4:1);s.rotation.set(rnd(-.4,.4),rnd(0,3),rnd(-.4,.4));
  VFX.spawn(s,1.9,(e,k)=>{const up=k<.1?k/.1:k>.75?1-(k-.75)/.25:1;s.scale.set(1,Math.max(.01,up)*h,1);s.position.set(px,b+.75*h*up-.2,pz)})}}
function svxRune(x,z,r,col,life,spin=1,y=.06){const m=VFX.get('svx_rune',()=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:typeof plRuneTex==='function'?plRuneTex():null,transparent:true,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide}));q.rotation.x=-Math.PI/2;q.renderOrder=5;return q});
  m.material.color.setHex(col);m.position.set(x,gY(x,z)+y,z);VFX.spawn(m,life,(e,k)=>{m.scale.setScalar(r*(k<.15?k/.15:1));m.rotation.z+=.04*spin;m.material.opacity=.9*(k<.7?1:(1-k)/.3)});return m}
const svxTimer=(life,upd)=>VFX.spawn(null,life,upd,()=>{});

/* ---------- optional sprite-sheet frame player (assets/vfx/*) ---------- */
SkillVFX.sheet=function(name,x,y,z,o={}){const S=SVX_SHEETS[name];if(!S)return false;if(!S.tex){S.tex=new THREE.TextureLoader().load(S.url);S.tex.repeat.set(1/S.cols,1/S.rows)}
  const _fm=(S.free||(S.free=[])).pop();const m=_fm||new THREE.SpriteMaterial({map:S.tex.clone(),transparent:true,depthWrite:false,blending:S.add?THREE.AdditiveBlending:THREE.NormalBlending,fog:false});if(!_fm)m.map.needsUpdate=true;m.opacity=1;
  const sp=new THREE.Sprite(m);sp.position.set(x,y,z);sp.scale.setScalar((o.size||S.size||2));const N=S.cols*S.rows,life=N/(S.fps||30);
  VFX.spawn(sp,life,(e,k)=>{const f=Math.min(N-1,Math.floor(k*N));m.map.offset.set((f%S.cols)/S.cols,1-(Math.floor(f/S.cols)+1)/S.rows)},()=>{scene.remove(sp);if(S.free.length<6)S.free.push(m);else{m.map.dispose();m.dispose()}});return true};

/* ---------- PHASE 1: cast / telegraph ---------- */
SkillVFX.cast=function(id,ctx){const p=this.get(id),pal=this.pal(p),x=ctx.x,z=ctx.z,r=(ctx.r||1.4)*(p.ult?1.6:1);
  svxRune(x,z,r,pal.c,p.ult?1.1:.6,p.ult?1.6:3);
  for(let i=0;i<(p.ult?28:14);i++){const a=rnd(0,TAU),d=r*rnd(1,1.6);emit(x+Math.cos(a)*d,gY(x,z)+rnd(.2,2),z+Math.sin(a)*d,{col:pal.c,col2:pal.c2,spd:0,dx:-Math.cos(a)*d*2.6,dz:-Math.sin(a)*d*2.6,vy:.5,life:.38,size:.32,drag:.96})}
  if(ctx.who&&typeof flashObj==='function')flashObj(ctx.holder||ctx.who,ctx.who,pal.c,p.ult?.16:.09);
  if(p.ult){const c=PB.column();c.material.color.setHex(pal.c);c.position.set(x,gY(x,z),z);VFX.spawn(c,.7,(e,k)=>{c.scale.set(r*.35*(1-k*.5),9*Math.min(1,k*4),r*.35*(1-k*.5));c.material.opacity=.6*(1-k)});
    const w=PB.ring();w.material.color.setHex(pal.c2);w.position.set(x,gY(x,z)+.15,z);VFX.spawn(w,.45,(e,k)=>{w.scale.setScalar(.5+k*r*2.4);w.material.opacity=.9*(1-k)});shake(.12)}};
/* ---------- PHASE 2: travel emitters (called per projectile per frame) ---------- */
SkillVFX.travel=function(p,pr,dt){const pal=this.pal(p),x=pr.x,z=pr.z,y=gY(x,z)+(pr.h||1.2),s=(p.size||1)*(pr.big?1.5:1),sh=p.shape;
  if(sh==='arrow'){emit(x,y,z,{col:0xffffff,col2:pal.c,spd:.05,life:.18,size:.16*s});if(Math.random()<.4)emit(x,y,z,{col:pal.c,spd:.4,life:.3,size:.12})}
  else if(sh==='bolt'){emit(x,y,z,{n:2,col:pal.c2,col2:pal.c,spd:1.5,life:.15,size:.2*s});if(pr._lx!=null&&Math.random()<.5)lightning(pr._lx,pr._ly,pr._lz,x,y,z)}
  else if(sh==='shard'){emit(x,y,z,{col:pal.c2,col2:pal.c,spd:.6,life:.3,size:.22*s});if(Math.random()<.5)emit(x,y,z,{col:pal.smoke,spd:.3,life:.6,size:.5*s,grow:1})}
  else if(sh==='blade'){emit(x,y,z,{n:2,col:pal.c2,col2:pal.c,spd:2.4,life:.2,size:.14*s,grav:6})}
  else{emit(x,y,z,{col:pal.c2,col2:pal.c,spd:.25,life:.22,size:.42*s});if(Math.random()<.6)emit(x,y,z,{col:pal.c,spd:.5,life:.35,size:.28*s,drag:.95});
    if(p.pal==='fire'||p.pal==='tech')emit(x,y+.1,z,{col:pal.smoke,col2:0x141010,spd:.3,up:.4,life:.8,size:.6*s,grow:1.4,drag:.97});
    else if(p.pal==='blood'&&Math.random()<.5)emit(x,y,z,{col:pal.c,spd:.4,life:.5,size:.14,grav:12});else if(p.pal==='necro'||p.pal==='shadow')emit(x,y,z,{col:pal.dk,col2:pal.c,spd:.4,up:.4,life:.6,size:.4*s,grow:1})}
  pr._lx=x;pr._ly=y;pr._lz=z};
/* ---------- PHASE 3+4: impact and aftermath by palette ---------- */
SkillVFX.impact=function(id,ctx){const p=typeof id==='string'?this.get(id):id,pal=this.pal(p),{x,z}=ctx,r=Math.max(.8,ctx.r||1.5),big=ctx.big||p.boss,b=gY(x,z),k=p.pal;
  const f=PB.ball();f.material.color.setHex(pal.c2);f.position.set(x,b+.6,z);VFX.spawn(f,.16,(e,q)=>{f.scale.setScalar(r*(.3+q*.6)*(big?1.4:1));f.material.opacity=.85*(1-q)});
  const L=big?3:r>2.5?2:1;for(let i=0;i<L;i++){const w=PB.ring();w.material.color.setHex(i%2?pal.c2:pal.c);w.position.set(x,b+.13+i*.02,z);VFX.spawn(w,.42+i*.12,(e,q)=>{w.scale.setScalar(.3+q*r*(1.15+i*.35));w.material.opacity=.85*(1-q)})}
  if(k==='fire'||k==='chain'||k==='tech'){for(let i=0;i<Math.min(26,r*7);i++){const a=rnd(0,TAU),d=rnd(0,r);emit(x+Math.cos(a)*d,b+.3,z+Math.sin(a)*d,{col:pal.c,col2:pal.c2,spd:1.6,up:3.5,vy:2,life:.55,size:.75,grow:.6,drag:.92})}
    emit(x,b+.5,z,{n:Math.min(16,r*4),col:pal.c2,col2:pal.c,spd:6,vy:5,up:2,life:.6,size:.14,grav:10})}
  else if(k==='lightning'){for(let i=0;i<3;i++){const a=rnd(0,TAU),d=r*rnd(.5,1);lightning(x,b+.3,z,x+Math.cos(a)*d,b+.2,z+Math.sin(a)*d)}emit(x,b+.5,z,{n:14,col:0xffffff,col2:pal.c,spd:7,life:.22,size:.15,drag:.88})}
  else if(k==='frost'||k==='water'){if(k==='frost')svxShards(x,z,r*.8,pal,big?10:Math.min(8,3+r*1.5|0));emit(x,b+.4,z,{n:Math.min(24,r*7),col:pal.c2,col2:pal.c,spd:5,vy:4,up:2,life:.6,size:.22,grav:9,drag:.92})}
  else if(k==='poison'||k==='blood'){emit(x,b+.5,z,{n:Math.min(24,r*8),col:pal.c,col2:pal.dk,spd:4,vy:6,up:3,life:.7,size:.24,grav:14,drag:.95})}
  else if(k==='necro'||k==='shadow'||k==='void'){const t=PB.torus();t.material.color.setHex(pal.c);t.position.set(x,b+.5,z);t.rotation.x=Math.PI/2;VFX.spawn(t,.35,(e,q)=>{t.scale.setScalar(r*(1.2-q));t.material.opacity=.9*(1-q*q)});
    for(let i=0;i<16;i++){const a=i/16*TAU;emit(x+Math.cos(a)*r,b+.3,z+Math.sin(a)*r,{col:pal.c,col2:pal.c2,spd:0,dx:-Math.cos(a)*r*2.2-Math.sin(a)*3,dz:-Math.sin(a)*r*2.2+Math.cos(a)*3,vy:2,up:1,life:.45,size:.3})}}
  else if(k==='earth'||k==='steel'||k==='beast'||k==='holy'){emit(x,b+.25,z,{n:Math.min(20,r*5),col:pal.smoke,col2:0x4a4034,spd:r*2.4,vy:.8,life:.6,size:.8,grow:1.4,drag:.9});
    if(k==='earth'||big)for(let i=0;i<Math.min(8,2+r*1.5|0);i++){const ch=PB.chip(),a=rnd(0,TAU),sp=rnd(3,7),v={x:Math.cos(a)*sp,y:rnd(4,8),z:Math.sin(a)*sp},s=rnd(.1,.24);let px=x,py=b+.4,pz=z;ch.material.emissiveIntensity=0;ch.scale.setScalar(s);
      VFX.spawn(ch,.9,(e,q,dt)=>{v.y-=20*dt;px+=v.x*dt;py+=v.y*dt;pz+=v.z*dt;const g=gY(px,pz);if(py<g+s){py=g+s;v.y*=-.3;v.x*=.6;v.z*=.6}ch.position.set(px,py,pz);ch.rotation.x+=dt*7;ch.scale.setScalar(s*(q>.8?(1-q)/.2:1))})}
    if(k==='holy'){const c=PB.column();c.material.color.setHex(pal.c);c.position.set(x,b,z);VFX.spawn(c,.5,(e,q)=>{c.scale.set(r*.3,6*(1-q*.3),r*.3);c.material.opacity=.5*(1-q)})}
    if(k==='steel'||k==='beast')emit(x,b+.8,z,{n:10,col:0xffffff,col2:pal.c,spd:7,vy:3,life:.25,size:.13,grav:12})}
  else if(k==='wind'){for(let i=0;i<18;i++){const a=i/18*TAU;emit(x+Math.cos(a)*.5,b+.4,z+Math.sin(a)*.5,{col:pal.c,spd:0,dx:Math.cos(a)*r*3-Math.sin(a)*4,dz:Math.sin(a)*r*3+Math.cos(a)*4,vy:1.5,life:.5,size:.35,drag:.93})}}
  if(big){shake(.2);if(typeof hitstop==='function'&&ctx.heavy)hitstop(.04)}
  this.after(p,{x,z,r,big})};
SkillVFX.after=function(p,ctx){const pal=this.pal(p),{x,z}=ctx,r=ctx.r,b=gY(x,z),life=ctx.big?4.5:3.2;
  const dk=p.decal||pal.decal;svxDecal(dk,x,z,Math.min(r*(dk==='slash'||dk==='claws'?.45:p.pal==='chain'?.5:1.05),dk==='slash'||dk==='claws'?1.8:6),pal,life);
  const cl=p.cloud||pal.cloud;if(!cl)return;
  svxTimer(life*.8,(e,k)=>{if(Math.random()>.55*(1-k))return;const a=rnd(0,TAU),d=rnd(0,r*.85),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
    if(cl==='embers')emit(px,b+.2,pz,{col:pal.c,col2:pal.c2,spd:.3,up:2.2,life:rnd(.6,1.1),size:.22,drag:.97,wind:.5});
    else if(cl==='smoke'||cl==='dust')emit(px,b+.3,pz,{col:pal.smoke,col2:0x2a2626,spd:.2,up:1,life:1.6,size:1.2,grow:1.8,drag:.98});
    else if(cl==='mist')emit(px,b+.15,pz,{col:pal.smoke,col2:0xffffff,spd:.35,up:.25,life:1.6,size:1.1,grow:1.4,drag:.98});
    else if(cl==='bubbles')emit(px,b+.1,pz,{col:pal.c,col2:pal.c2,spd:.1,up:.9,life:.9,size:.2,drag:.98});
    else if(cl==='souls')emit(px,b+.2,pz,{col:pal.c,col2:pal.c2,spd:0,dx:Math.sin(e.t*5)*.8,dz:Math.cos(e.t*5)*.8,up:2,life:1.2,size:.3,drag:.98});
    else if(cl==='darkmist')emit(px,b+.2,pz,{col:pal.smoke,col2:pal.c,spd:.25,up:.6,life:1.4,size:1,grow:1.5,drag:.98});
    else if(cl==='static'){if(Math.random()<.2)lightning(px,b+.15,pz,px+rnd(-1,1),b+.1,pz+rnd(-1,1));else emit(px,b+.2,pz,{col:pal.c2,spd:2,life:.15,size:.12})}
    else if(cl==='sparkle'||cl==='motes')emit(px,b+rnd(.2,1.5),pz,{col:pal.c,col2:pal.c2,spd:.2,up:.6,life:.8,size:.2});
    else if(cl==='drips')emit(px,b+1.2,pz,{col:pal.c,spd:.1,life:.6,size:.12,grav:9});
    else if(cl==='leaves')emit(px,b+.4,pz,{col:0x8ab060,col2:0xc8d890,spd:1.5,up:1.2,life:1,size:.2,wind:1})})};

/* ---------- chain blades: segmented chain + spinning blade + arc ribbon + friction sparks ---------- */
const SVX_RIB=[];
function svxRibbon(col){const N=18,g=new THREE.BufferGeometry(),pos=new Float32Array(N*6),c=new Float32Array(N*8),idx=[];for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  g.setIndex(idx);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(c,4));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));m.frustumCulled=false;m.renderOrder=7;
  const R={mesh:m,s:[],N,col:new THREE.Color(col),push(a,b){this.s.unshift([a.x,a.y,a.z,b.x,b.y,b.z,1]);if(this.s.length>N)this.s.pop()},
    step(dt){this.s.forEach(q=>q[6]-=dt*4);while(this.s.length&&this.s[this.s.length-1][6]<=0)this.s.pop();const P_=g.attributes.position.array,C=g.attributes.color.array;
      for(let i=0;i<N;i++){const q=this.s[Math.min(i,this.s.length-1)],a=q?Math.max(0,q[6])*(1-i/N):0;if(q)P_.set([q[0],q[1],q[2],q[3],q[4],q[5]],i*6);
        C[i*8]=lerp(this.col.r,1,.4);C[i*8+1]=lerp(this.col.g,1,.4);C[i*8+2]=lerp(this.col.b,1,.4);C[i*8+3]=a;C[i*8+4]=this.col.r;C[i*8+5]=this.col.g;C[i*8+6]=this.col.b;C[i*8+7]=0}
      g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;m.visible=this.s.length>1}};scene.add(m);return R}
const svxBladeMesh=()=>VFX.get('svx_cblade',()=>{const g=new THREE.Group();
  const bl=new THREE.Mesh(sculptBox(.26,1.05,.04,(v,hx,hy)=>{v.y+=hy;v.x+=Math.pow(v.y/(2*hy),2)*.3}),new THREE.MeshStandardMaterial({color:0xb8bec8,metalness:.9,roughness:.25,emissive:0x401008,emissiveIntensity:.4}));bl.rotation.x=Math.PI/2;
  const edge=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.95),new THREE.MeshBasicMaterial({color:0xff8a30,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));edge.position.set(.1,0,.5);
  const fire=new THREE.Mesh(new THREE.SphereGeometry(.42,10,8),new THREE.MeshBasicMaterial({color:0xff6a20,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false}));fire.scale.set(.7,.5,1.6);fire.position.z=.5;
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.26,6),new THREE.MeshStandardMaterial({color:0x3a2414,roughness:.8}));grip.rotation.x=Math.PI/2;grip.position.z=-.12;
  g.add(bl,edge,fire,grip);g.userData={fire,edge};return g});
const svxChainMesh=()=>VFX.get('svx_chain',()=>{const g=new THREE.Group(),geo=new THREE.TorusGeometry(.085,.03,5,10),mt=new THREE.MeshStandardMaterial({color:0x6a6a72,metalness:.85,roughness:.35,emissive:0xff4010,emissiveIntensity:0});
  const links=new THREE.Group(),cable=new THREE.Group(),cm=new THREE.MeshStandardMaterial({color:0x2a2622,metalness:.6,roughness:.5,emissive:0xff4010,emissiveIntensity:0}),cg=new THREE.CylinderGeometry(.035,.035,1,6);cg.rotateX(Math.PI/2);cg.translate(0,0,.5);
  for(let i=0;i<30;i++)links.add(new THREE.Mesh(geo,mt));for(let i=0;i<6;i++)cable.add(new THREE.Mesh(cg,cm));g.add(links,cable);g.userData={mat:mt,cm,links,cable};return g});
const _svh=new THREE.Vector3(),_svb=new THREE.Vector3(),_svt=new THREE.Vector3(),_svq=new THREE.Vector3();
function svxHand(left){const u=P.mesh.userData,j=left?u.elbowL:u.elbowR;if(j&&j.getWorldPosition){j.getWorldPosition(_svh);_svh.y-=.28;return _svh}return _svh.set(P.x,gY(P.x,P.z)+1.2,P.z)}
/* lays the 18 links on a sagging curve from a to b; hot links glow */
const _svc=[new THREE.Vector3(),new THREE.Vector3()];
const svxCurve=(a,b,sag,k,o)=>o.set(lerp(a.x,b.x,k),lerp(a.y,b.y,k)-Math.sin(k*Math.PI)*sag,lerp(a.z,b.z,k));
function svxLayChain(ch,a,b,sag,hot,t){const U=ch.userData,L=U.links.children,n=L.length;for(let i=0;i<n;i++){const k=(i+.5)/n,l=L[i];svxCurve(a,b,sag,k,l.position);svxCurve(a,b,sag,Math.min(1,k+.04),_svc[0]);l.lookAt(_svc[0]);l.rotateZ(i%2?Math.PI/2:0)}
  const C=U.cable.children,m=C.length;for(let i=0;i<m;i++){svxCurve(a,b,sag,i/m,_svc[0]);svxCurve(a,b,sag,(i+1)/m,_svc[1]);const c=C[i];c.position.copy(_svc[0]);c.lookAt(_svc[1]);c.scale.set(1,1,_svc[0].distanceTo(_svc[1]))}
  U.mat.emissiveIntensity=hot?.9+Math.sin(t*30)*.3:.12;U.cm.emissiveIntensity=hot?1.4:.0}
/* a lash: blade travels an arc around the hero on its chain */
function svxChainLash(a,hot,o={}){const side=o.side??(P.alt?1:-1),R=(o.R||P.c.mr||4.4)*(P.atkA||1),ang0=Math.atan2(a.x,a.z)+side*.6,T=o.T||.26;
  const bl=svxBladeMesh(),ch=svxChainMesh(),rib=svxRibbon(hot?0xff7a20:0xd8e0ff);bl.userData.fire.visible=hot;bl.userData.edge.visible=true;
  VFX.spawn(bl,T,(e,k,dt)=>{const r=Math.sin(Math.min(1,k*1.15)*Math.PI)*R+.6,an=ang0-side*k*1.25,y=gY(P.x,P.z)+1.15+Math.sin(k*Math.PI)*.3;
      const bx=P.x+Math.sin(an)*r,bz=P.z+Math.cos(an)*r;bl.position.set(bx,y,bz);bl.rotation.set(0,an-side*1.2,0);bl.rotateY(e.t*24*side);bl.updateMatrixWorld(true);
      const h=svxHand(side>0);svxLayChain(ch,h,bl.position,.15*(1-k)+.05,hot,e.t);
      _svt.set(.15,0,1.05);bl.localToWorld(_svt);_svq.set(0,0,.15);bl.localToWorld(_svq);rib.push(_svt,_svq);rib.step(dt);
      if(Math.random()<.8){const LL=ch.userData.links.children,l=LL[Math.random()*LL.length|0];emit(l.position.x,l.position.y,l.position.z,{col:0xffd080,col2:0xff6020,spd:2.5,vy:2,life:.25,size:.1,grav:10})}
      if(hot){emit(_svt.x,_svt.y,_svt.z,{n:2,col:0xff6a20,col2:0xffd060,spd:.6,up:1.2,life:.35,size:.45,grow:.8,drag:.94});emit(bx,y,bz,{col:0x3a3030,col2:0x161212,spd:.2,up:.6,life:.9,size:.6,grow:1.5,drag:.97})}},
    ()=>{VFX.put(bl);const ex=bl.position.x,ey=bl.position.y,ez=bl.position.z;emit(ex,ey,ez,{n:10,col:0xffe0a0,col2:hot?0xff6020:0xffffff,spd:5,vy:3,life:.25,size:.12,grav:10});
      let tt=0;VFX.spawn(null,.22,(e,k,dt)=>{tt+=dt;const h=svxHand(side>0);_svb.set(lerp(ex,h.x,k),lerp(ey,h.y,k),lerp(ez,h.z,k));svxLayChain(ch,h,_svb,.05,false,tt);rib.step(dt)},
        ()=>{VFX.put(ch);scene.remove(rib.mesh);rib.mesh.geometry.dispose()})});
  if(typeof smp==='function')smp('chain',{rate:rnd(.9,1.1),vol:.55,gap:.06,max:3})}
/* a straight chain shot: harpoon / slam — end point given by a function of time */
function svxChainShot(endFn,T,hot,o={}){const bl=svxBladeMesh(),ch=svxChainMesh(),rib=svxRibbon(hot?0xff7a20:0xd8e0ff);bl.userData.fire.visible=hot;
  VFX.spawn(bl,T,(e,k,dt)=>{const end=endFn(k,e.t);const h=svxHand(o.left);bl.position.copy(end);bl.lookAt(h);bl.rotateY(Math.PI);if(o.spin)bl.rotateZ(e.t*20);bl.updateMatrixWorld(true);
      svxLayChain(ch,h,end,o.sag??.12,hot,e.t);_svt.set(0,0,1);bl.localToWorld(_svt);rib.push(_svt,end);rib.step(dt);
      if(Math.random()<.7){const LL=ch.userData.links.children,l=LL[Math.random()*LL.length|0];emit(l.position.x,l.position.y,l.position.z,{col:0xffd080,col2:0xff6020,spd:2,vy:1.5,life:.22,size:.09,grav:10})}
      if(hot)emit(end.x,end.y,end.z,{n:2,col:0xff6a20,col2:0xffd060,spd:.5,up:1,life:.35,size:.4,grow:.8})},
    ()=>{VFX.put(bl);VFX.put(ch);scene.remove(rib.mesh);rib.mesh.geometry.dispose()})}

/* ---------- install: route every attack/skill call through the registry ---------- */
SkillVFX.install=function(){const SV=this;if(SV._inst)return;SV._inst=1;setTimeout(()=>toonInstall(SV),0);
  const recent=()=>SV.ctx&&performance.now()-SV.ctx.t<6000?SV.ctx:null;
  /* HERO skills: cast phase + context for their projectiles and areas */
  {const _us=useSkill;useSkill=function(i){const c0=P&&P.cds[i+1],n0=P&&P.chg[i+1]?P.chg[i+1].n:null;SV.ctx={id:`hero.${P&&P.cls}.${i}`,t:performance.now()};const r=_us(i);if(!P)return r;
    const cast=P.chg[i+1]?P.chg[i+1].n!==n0:P.cds[i+1]!==c0&&P.cds[i+1]>0;if(cast)SV.cast(`hero.${P.cls}.${i}`,{x:P.x,z:P.z,r:1.4,who:P.mesh,holder:P});else SV.ctx=null;return r}}
  /* TRAVEL: tag projectiles at launch (hero basic / hero skill / ally / enemy) */
  {const _sh=shoot;shoot=function(o){const rc=recent();
    o._svx=o.from==='p'?(o.ally?`ally.${P&&P.cls}`:o.basic||!rc?`hero.${P&&P.cls}.basic`:rc.id):(o.eo&&o.eo.col==='ice'?'elem.frost':S.boss&&S.boss.def?`boss.${S.boss.type}`:'mob.*');return _sh(o)}}
  /* IMPACT + AFTERMATH of hero areas (skills only; throttled so channels don't spam) */
  {const _da=dmgArea;dmgArea=function(x,z,r,d,o){const res=_da(x,z,r,d,o);if(!o||o.basic||o.ally||o.dot||!P)return res;const rc=recent(),id=o.burn?'elem.fire':rc?rc.id:`hero.${P.cls}.0`;
    const now=performance.now();SV.det=SV.det.filter(q=>now-q.t<450);if(SV.nFrame>3||SV.det.some(q=>q.id===id&&Math.hypot(q.x-x,q.z-z)<Math.max(1.2,r*.6)))return res;SV.det.push({id,x,z,t:now});SV.nFrame++;
    SV.impact(id,{x,z,r,heavy:o.big});return res}}
  /* ENEMY areas: element from the attack options or the boss; bigger + falling debris for bosses */
  const enemyId=o=>o.poison?'elem.poison':o.burn?'elem.fire':(o.slow&&(o.col==null||(o.col&0xff)>0xc0))?'elem.frost':o.root?'elem.earth':SV.lastBoss&&performance.now()-SV.lastBoss.t<80?`boss.${SV.lastBoss.m.type}`:S.boss&&S.boss.def?`boss.${S.boss.type}`:'elem.earth';
  {const _ac=aoeCircle;aoeCircle=function(x,z,r,delay,dmg,o={}){const res=_ac(x,z,r,delay,dmg,o);const id=enemyId(o),boss=id.startsWith('boss.');
    timers.push({t:delay,fn:()=>{if(SV.nFrame>4)return;SV.nFrame++;SV.impact(id,{x,z,r,big:boss&&r>3})}});return res}}
  {const _al=aoeLine;aoeLine=function(x,z,ux,uz,len,wid,delay,dmg,o={}){const res=_al(x,z,ux,uz,len,wid,delay,dmg,o);const id=enemyId(o);
    timers.push({t:delay,fn:()=>{if(SV.nFrame>5)return;SV.nFrame+=2;for(let i=1;i<=3;i++){const k=i/4;SV.impact(id,{x:x+ux*len*k,z:z+uz*len*k,r:wid*.6})}}});return res}}
  {const _cn=aoeCone;aoeCone=function(x,z,ux,uz,spread,r,delay,dmg,o={}){const res=_cn(x,z,ux,uz,spread,r,delay,dmg,o);const id=enemyId(o),pal=SV.pal(SV.get(id));
    timers.push({t:delay,fn:()=>{const an=Math.atan2(ux,uz);for(let i=0;i<10;i++){const a=an+rnd(-spread/2,spread/2),d=rnd(.3,1)*r;emit(x+Math.sin(a)*d*.2,gY(x,z)+.6,z+Math.cos(a)*d*.2,{col:pal.c,col2:pal.c2,spd:0,dx:Math.sin(a)*d*2.4,dz:Math.cos(a)*d*2.4,vy:1,life:.45,size:.6,grow:.8,drag:.94})}
      if(r>6)SV.impact(id,{x:x+ux*r*.7,z:z+uz*r*.7,r:Math.min(4,r*.3)})}});return res}}
  /* BOSSES: big telegraph at the windup, culmination (flash + layered waves + falling debris) at the strike */
  {const _ba=bossAct;bossAct=function(m,name,w,a,r,o){const res=_ba(m,name,w,a,r,o);if(!m||!m.def)return res;SV.lastBoss={m,name,t:performance.now()};const p=SV.get(`boss.${m.type}`),pal=SV.pal(p),R=m.r*(m.def.boss?2.6:1.8);
    svxRune(m.x,m.z,R,0xff2a10,(w||.5)+.2,2,.08);for(let i=0;i<20;i++){const an=rnd(0,TAU),d=R*rnd(.6,1);emit(m.x+Math.cos(an)*d,gY(m.x,m.z)+.2,m.z+Math.sin(an)*d,{col:pal.c,col2:0xff3020,spd:.3,up:rnd(2,5),life:.7,size:.3})}
    if(/slam|punch|claw|swipe|swing|sweep|tail|exec|lunge|dash|skid|spin|shatter|throw|roar|rage|ult|final|transform|phase/.test(name))timers.push({t:w||.4,fn:()=>{if(m.dead)return;const x=m.x,z=m.z,b=gY(x,z);
      const roar=/roar|rage|ult|final|transform|phase/.test(name);
      for(let i=0;i<3;i++){const wv=PB.ring();wv.material.color.setHex(i===1?0xffffff:roar?pal.c:0xff5020);wv.position.set(x,b+.15+i*.02,z);VFX.spawn(wv,.5+i*.15,(e,k)=>{wv.scale.setScalar(m.r+k*m.r*(3+i*1.4));wv.material.opacity=.8*(1-k)})}
      const f=PB.ball();f.material.color.setHex(roar?pal.c2:0xffd0a0);f.position.set(x,b+m.r,z);VFX.spawn(f,.2,(e,k)=>{f.scale.setScalar(m.r*(.6+k*1.3));f.material.opacity=.7*(1-k)});
      if(!roar)for(let i=0;i<7;i++){const ch=PB.chip(),an=rnd(0,TAU),d=m.r*rnd(1.2,3.2),px=x+Math.cos(an)*d,pz=z+Math.sin(an)*d,s=rnd(.15,.35);let py=b+rnd(7,11),vy=0;ch.scale.setScalar(s);ch.material.emissiveIntensity=0;
        VFX.spawn(ch,1.1,(e,k,dt)=>{vy-=24*dt;py+=vy*dt;const g=gY(px,pz);if(py<g+s){py=g+s;if(!ch.userData.hit){ch.userData.hit=1;dustPuff(px,pz,3,0x7a6a5a,.6)}vy=0}ch.position.set(px,py,pz);ch.rotation.x+=dt*5;ch.scale.setScalar(s*(k>.8?(1-k)/.2:1))},()=>{ch.userData.hit=0;VFX.put(ch)})}
      dustPuff(x,z,roar?10:16,0x8a7a62,m.r*.5)}});return res}}
  /* MOBS: every melee strike draws an arc in its family colour; mini-bosses bigger */
  {const _up=update;update=function(dt){SV.nFrame=0;_up(dt);if(!P)return;let n=0;
    for(const m of mobs){if(m.dead||m.def.prop||m.def.boss)continue;const s=m.strike>0;if(s&&!m._svS&&n<6&&m.def.ai!=='ranged'){n++;const fam=typeof voiceProfile==='function'?voiceProfile(m):'orc',pal=SV.pal(SV.get('mob.'+fam)),ry=m.mesh.rotation.y;
        slashFx(m.x,gY(m.x,m.z)+(m.y||0),m.z,Math.atan2(-Math.cos(ry),Math.sin(ry)),(m.def.rng||1.4)+m.r*.8,m.def.mini?2.2:1.6,pal.c,m.def.mini)}m._svS=s}
    let k=0;for(const p of projs){if(!p._svx||p.life<=0||k++>24)continue;SV.travel(SV.get(p._svx),p,dt)}}}
  /* ALLIES: summoning circle + pillar when a unit appears */
  {const _sa=spawnAlly;spawnAlly=function(kind,x,z,o){const a=_sa(kind,x,z,o);if(a&&P){const p=SV.get(`ally.${P.cls}`),pal=SV.pal(p);svxRune(a.x,a.z,(a.r||.5)*2.6,pal.c,.9,2);
      const c=PB.column();c.material.color.setHex(pal.c);c.position.set(a.x,gY(a.x,a.z),a.z);VFX.spawn(c,.5,(e,k)=>{c.scale.set(.6*(1-k*.5),4*Math.min(1,k*5),.6*(1-k*.5));c.material.opacity=.55*(1-k)});
      emit(a.x,gY(a.x,a.z)+.5,a.z,{n:14,col:pal.c,col2:pal.c2,spd:2,up:3,life:.6,size:.3})}return a}}
  /* CHAIN BLADES (Вигнанець): real chains on every lash, harpoon, fire slam and rage */
  chainLash=function(a,hot){svxChainLash(a,hot||(P.buff&&P.buff.rage>0))};
  if(SK.exile){const X=SK.exile;
    const _x=X[1];X[1]=function(L,a,D){const sx=P.x,sz=P.z,len=12;let best=99,tgt=null;mobs.forEach(m=>{if(!targetable(m))return;if(inRect(m.x,m.z,sx,sz,a.x,a.z,len,1.4+m.r)){const d=(m.x-sx)*a.x+(m.z-sz)*a.z;if(d<best){best=d;tgt=m}}});
      const dist=tgt?best:len,b0=gY(sx,sz)+1.2,ux=a.x,uz=a.z,hot=P.buff.rage>0;const r=_x(L,a,D);
      svxChainShot(k=>{const f=Math.min(1,k*2.2);return tgt&&k>.45&&!tgt.dead?_svb.set(tgt.x,gY(tgt.x,tgt.z)+1,tgt.z):_svb.set(sx+ux*dist*f,b0,sz+uz*dist*f)},.5,hot,{spin:1,sag:.04});
      if(typeof smp==='function')smp('chain',{rate:.85,vol:.9,gap:.05,max:2});return r};
    const _c=X[2];X[2]=function(L,a,D){const r=_c(L,a,D);const len=(hasAug('exile_c')?16:8)*SA();[-1,1].forEach(s=>{const sx=P.x,sz=P.z,ox=-a.z*s*.9,oz=a.x*s*.9;
        svxChainShot(k=>{const d=Math.min(1,k*1.6)*Math.min(len,7);return _svb.set(sx+a.x*d+ox,gY(sx,sz)+1.6-Math.min(1,k*1.6)*1.4+Math.sin(Math.min(1,k*1.6)*Math.PI)*1.2,sz+a.z*d+oz)},.4,true,{left:s<0,sag:.2})});
      for(let i=1;i<=5;i++){const x=P.x+a.x*len*i/5.5,z=P.z+a.z*len*i/5.5;timers.push({t:.12+i*.05,fn:()=>{svxDecal('crack',x,z,1.4,SVX_PAL.fire,3.2)}})}return r};
    const _v=X[3];X[3]=function(L,a,D){const r=_v(L,a,D);const T=P.buff.rage||8;svxTimer(T,(e,k)=>{if(!P||!(P.buff.rage>0))return;if(Math.random()<.5){const an=rnd(0,TAU);emit(P.x+Math.cos(an)*.8,gY(P.x,P.z)+rnd(.3,1.6),P.z+Math.sin(an)*.8,{col:0xff4010,col2:0xffb040,spd:.4,up:2.4,life:.5,size:.35})}
        if(Math.random()<.08)svxChainLash({x:Math.sin(e.t*3),z:Math.cos(e.t*3),d:5},true,{R:2.6,T:.3,side:e.t%2<1?1:-1})});return r}}
};

/* =====================================================================
   TOON LAYER — cartoon shapes that read on any ground (snow, sand, lava)
   Solid toon-shaded puffs with a dark ink shell, pop-in impact stars,
   swing crescents and rings with an ink edge, ink outlines on projectiles.
   Opaque colours + dark ink instead of additive glow, which washes out
   on bright ground and vanishes on dark ground.
   ===================================================================== */
const TOON={grad:null,live:0,cres:{}};const TOON_INK=0x140a0a;
const tEase=k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
function toonGrad(){if(TOON.grad)return TOON.grad;const d=new Uint8Array([110,110,110,255,185,185,185,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return TOON.grad=t}
const toonInkMat=(o={})=>new THREE.MeshBasicMaterial(Object.assign({color:TOON_INK,side:THREE.BackSide,fog:false},o));
function toonPuff(x,y,z,r,col,life=.5,o={}){if(TOON.live>150)return;TOON.live++;
  const g=VFX.get('tpuff',()=>{const G=new THREE.Group(),geo=new THREE.IcosahedronGeometry(1,1);const fill=new THREE.Mesh(geo,new THREE.MeshToonMaterial({color:0xffffff,gradientMap:toonGrad(),emissive:0x000000}));const ink=new THREE.Mesh(geo,toonInkMat());ink.scale.setScalar(1.16);G.add(ink,fill);G.userData={fill,ink};return G});
  const U=g.userData;U.fill.material.color.setHex(col);U.fill.material.emissive.setHex(col).multiplyScalar(o.glow??.3);U.ink.visible=o.ink!==false;
  let px=x,py=y,pz=z,vy=o.vy??1.2;const vx=o.vx||0,vz=o.vz||0,gr=o.grav||0;g.rotation.set(rnd(0,3),rnd(0,3),0);
  VFX.spawn(g,life,(e,k,dt)=>{vy-=gr*dt;px+=vx*dt;py+=vy*dt;pz+=vz*dt;if(gr){const gg=gY(px,pz)+r*.5;if(py<gg){py=gg;vy=0}}const s=k<.18?tEase(k/.18):1-Math.pow((k-.18)/.82,1.5);g.scale.setScalar(Math.max(.01,r*s));g.position.set(px,py,pz);g.rotation.y+=dt*2},()=>{TOON.live--;VFX.put(g)})}
function toonStar(x,y,z,s,col,life=.24){if(TOON.live>150)return;TOON.live++;
  const g=VFX.get('tstar',()=>{const sh=new THREE.Shape(),n=8;for(let i=0;i<=n*2;i++){const a=i/(n*2)*TAU,r=i%2?.4:1;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(r,0)}const geo=new THREE.ShapeGeometry(sh);
    const mk=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,depthTest:false,depthWrite:false,fog:false,side:THREE.DoubleSide});
    const ink=new THREE.Mesh(geo,mk(TOON_INK));ink.scale.setScalar(1.25);ink.renderOrder=20;const fill=new THREE.Mesh(geo,mk(0xffffff));fill.renderOrder=21;const core=new THREE.Mesh(geo,mk(0xffffff));core.scale.setScalar(.48);core.renderOrder=22;
    const G=new THREE.Group();G.add(ink,fill,core);G.userData={fill};return G});
  g.userData.fill.material.color.setHex(col);g.position.set(x,y,z);const rot=rnd(0,TAU);
  VFX.spawn(g,life,(e,k)=>{g.quaternion.copy(camera.quaternion);g.rotateZ(rot+k*.8);g.scale.setScalar(Math.max(.01,s*(k<.3?tEase(k/.3):1-(k-.3)/.7)))},()=>{TOON.live--;VFX.put(g)})}
function toonRing(x,z,r,col,life=.4,y=.12){const g=VFX.get('tring',()=>{const G=new THREE.Group(),f=new THREE.Mesh(new THREE.RingGeometry(.8,1,48),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide})),
    k=new THREE.Mesh(new THREE.RingGeometry(1,1.09,48),new THREE.MeshBasicMaterial({color:TOON_INK,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide}));[f,k].forEach(m=>{m.rotation.x=-Math.PI/2;m.renderOrder=6;G.add(m)});G.userData={f,k};return G});
  const U=g.userData;U.f.material.color.setHex(col);g.position.set(x,gY(x,z)+y,z);VFX.spawn(g,life,(e,k)=>{g.scale.setScalar(Math.max(.05,r*(.25+tEase(Math.min(1,k*1.2))*.75)));const o=k<.6?1:1-(k-.6)/.4;U.f.material.opacity=.95*o;U.k.material.opacity=.85*o})}
function toonCrescent(x,y,z,ang,r,spread,col,life=.2){const key=Math.round(spread*10);const geo=TOON.cres[key]||(TOON.cres[key]=(()=>{const sh=new THREE.Shape(),N=24,a0=-spread/2;
    for(let i=0;i<=N;i++){const a=a0+spread*i/N;i?sh.lineTo(Math.cos(a),Math.sin(a)):sh.moveTo(Math.cos(a),Math.sin(a))}for(let i=N;i>=0;i--){const t=i/N,a=a0+spread*t,w=.72+.26*Math.pow(Math.abs(t-.5)*2,1.5);sh.lineTo(Math.cos(a)*w,Math.sin(a)*w)}
    const g=new THREE.ShapeGeometry(sh);CACHED.add(g);return g})());
  const g=VFX.get('tcres'+key,()=>{const G=new THREE.Group(),mk=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide},o));
    const ink=new THREE.Mesh(geo,mk(TOON_INK));ink.scale.set(1.05,1.05,1);ink.position.z=-.01;const fill=new THREE.Mesh(geo,mk(0xffffff));const core=new THREE.Mesh(geo,mk(0xffffff));core.scale.set(.96,.96,1);core.position.z=.01;
    [ink,fill,core].forEach((m,i)=>{m.renderOrder=7+i;G.add(m)});G.rotation.order='YXZ';G.userData={ink,fill,core};return G});
  const U=g.userData;U.fill.material.color.setHex(col);g.position.set(x,y,z);g.rotation.set(-Math.PI/2,ang,0);
  VFX.spawn(g,life,(e,k)=>{g.scale.setScalar(r*(.85+.15*k));const o=1-k*k;U.fill.material.opacity=o;U.ink.material.opacity=.9*o;U.core.material.opacity=o*(1-k);U.core.scale.set(.9+.06*k,.9+.06*k,1)})}
/* palette → cartoon impact recipe */
function toonImpact(pal,key,x,z,r,big){const b=gY(x,z),n=big?8:Math.min(6,3+r*.8|0),s=Math.min(.8,.28+r*.11)*(big?1.4:1);
  toonStar(x,b+1.1,z,s*1.2,pal.c2===0xffffff?pal.c:pal.c2);toonRing(x,z,r*1.15,pal.c,.42);
  const cols={fire:[pal.c,pal.c2,0x4a3a36],chain:[pal.c,pal.c2,0x4a3a36],tech:[0x5a5a5e,pal.c,0x3a3a3e],frost:[0xffffff,pal.c,0xd8f4ff],water:[0xffffff,pal.c],poison:[pal.c,0x3a8a20],necro:[pal.c,0x0c3a20],
    shadow:[pal.c,0x2a0c40],void:[pal.c,pal.c2],blood:[pal.c,0x7a0818],earth:[0x8a6a48,0xc8a070,0x5a4a3a],steel:[0xfff0c0,0xb0a890],holy:[pal.c,0xffffff],beast:[0xb09070,0xe0c090],wind:[0xffffff,0xd8fcff],lightning:[0xffffff,pal.c]}[key]||[pal.c,pal.c2];
  for(let i=0;i<n;i++){const a=rnd(0,TAU),d=rnd(.2,.9)*r;toonPuff(x+Math.cos(a)*d,b+rnd(.4,1.2),z+Math.sin(a)*d,s*rnd(.5,.9),cols[i%cols.length],rnd(.45,.7),{vy:rnd(.8,2.2),vx:Math.cos(a)*1.2,vz:Math.sin(a)*1.2})}
  if(/earth|frost|steel|tech|beast|chain/.test(key))for(let i=0;i<(big?6:3);i++){const a=rnd(0,TAU),sp=rnd(3,6);toonPuff(x,b+.6,z,s*.28,cols[0],.8,{vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:rnd(4,7),grav:18,glow:.1})}}
/* ink outline (inverted hull, constant screen width) for characters and projectiles */
let _outlMat=null;
function outlineMat(){if(_outlMat)return _outlMat;const m=new THREE.MeshBasicMaterial({color:TOON_INK,side:THREE.BackSide});m.userData.isOutline=1;
  m.onBeforeCompile=sh=>{sh.uniforms.uThick={value:.0042};sh.vertexShader='uniform float uThick;\n'+sh.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*vec4(transformed,1.0);vec3 onrm=normalize(normalMatrix*normal);mvPosition.xyz+=onrm*uThick*max(4.0,-mvPosition.z);gl_Position=projectionMatrix*mvPosition;')};
  m.customProgramCacheKey=()=>'inkOutline';CACHED.add(m);return _outlMat=m}
function addOutline(root,minVerts=30){if(!root||(typeof PREFS!=='undefined'&&PREFS.outline===false))return;const mat=outlineMat();const L=[];
  root.traverse(c=>{if(!c.isMesh||c.userData.isOutline||c.userData.outl)return;const M=c.material;if(!M||Array.isArray(M)||M.transparent||M.blending===THREE.AdditiveBlending||M.isMeshBasicMaterial&&M.side===THREE.BackSide)return;
    const g=c.geometry;if(!g||!g.attributes.normal||g.attributes.position.count<minVerts)return;L.push(c)});
  L.forEach(c=>{const o=new THREE.Mesh(c.geometry,mat);o.userData.isOutline=1;o.castShadow=false;o.receiveShadow=false;o.raycast=()=>{};c.add(o);c.userData.outl=o})}

/* ---------- TOON + READABILITY hooks ---------- */
let _ringTex=null;
function enemyRingTex(){if(_ringTex)return _ringTex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);
  x.strokeStyle='rgba(20,8,8,.95)';x.lineWidth=12;x.beginPath();x.arc(0,0,54,0,TAU);x.stroke();x.strokeStyle='#fff';x.lineWidth=6;x.beginPath();x.arc(0,0,54,0,TAU);x.stroke();
  x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=14;x.beginPath();x.arc(0,0,42,0,TAU);x.stroke();return _ringTex=new THREE.CanvasTexture(c)}
const _ringGeo=new THREE.PlaneGeometry(2,2);_ringGeo.rotateX(-Math.PI/2);
const _ringMats={};const ringMat=col=>_ringMats[col]||(_ringMats[col]=new THREE.MeshBasicMaterial({map:enemyRingTex(),color:col,transparent:true,depthWrite:false,fog:false}));
function toonInstall(SV){
  if(PREFS.outline==null)PREFS.outline=true;
  {const _i=SV.impact.bind(SV);SV.impact=function(id,ctx){_i(id,ctx);const p=typeof id==='string'?SV.get(id):id;toonImpact(SV.pal(p),p.pal,ctx.x,ctx.z,Math.max(.8,ctx.r||1.5),ctx.big||p.boss)}}
  {const _c=SV.cast.bind(SV);SV.cast=function(id,ctx){_c(id,ctx);const p=SV.get(id),pal=SV.pal(p),R=(ctx.r||1.4)*(p.ult?2:1);toonRing(ctx.x,ctx.z,R,pal.c,p.ult?.6:.4);
    for(let i=0;i<(p.ult?10:5);i++){const a=rnd(0,TAU);toonPuff(ctx.x+Math.cos(a)*R*.8,gY(ctx.x,ctx.z)+.3,ctx.z+Math.sin(a)*R*.8,rnd(.14,.24),i%2?pal.c:pal.c2,.6,{vy:rnd(1.5,3),glow:.6})}
    if(p.ult)toonStar(ctx.x,gY(ctx.x,ctx.z)+2.6,ctx.z,1.4,pal.c2===0xffffff?pal.c:pal.c2,.4)}}
  {const _t=SV.travel.bind(SV);SV.travel=function(p,pr,dt){_t(p,pr,dt);if(!pr._ink){pr._ink=1;addOutline(pr.mesh,0)}const pal=SV.pal(p);pr._tp=(pr._tp||0)-dt;
    if(pr._tp<=0){const basic=pr.basic;pr._tp=basic?.13:.06;toonPuff(pr.x,gY(pr.x,pr.z)+(pr.h||1.2),pr.z,(basic?.12:.2)*(p.size||1)*(pr.big?1.4:1),(pr._tn=(pr._tn||0)+1)%2?pal.c:pal.c2,basic?.28:.4,{vy:.2,glow:.55,ink:!basic})}}}
  {const _s=slashFx;slashFx=function(x,y,z,ang,r,spread,col,heavy){_s(x,y,z,ang,r,spread,col,heavy);toonCrescent(x,y+(heavy?.65:1),z,ang,r*.95,Math.min(spread,TAU*.95),col,heavy?.24:.18)}}
  {const _a=arcFx;arcFx=function(x,y,z,ang,r,spread,col){_a(x,y,z,ang,r,spread,col);toonCrescent(x,y+.9,z,ang,r,Math.min(spread,TAU*.95),col,.2)}}
  {const _if=impactFor;impactFor=function(m,dmg,o){_if(m,dmg,o);if(!m||m.dead&&!m.mesh||o.dot)return;const crit=performance.now()-_lastCrit<2,y=gY(m.x,m.z)+(m.def.boss?3:m.def.mini?2:1.1)+(m.y||0);
    const [kind,c]=CLS_HIT[P.cls]||['heavy',0xffe0a0];if(crit)toonStar(m.x,y,m.z,1.1,0xffd23a,.3);else if(!o.ally&&Math.random()<.5)toonStar(m.x,y,m.z,.55,kind==='magic'?c:0xffffff,.18);
    if(kind==='magic'&&!o.ally)toonPuff(m.x,y,m.z,.3,c,.35,{vy:.8,glow:.6})}}
  {const _sw=shockwave;shockwave=function(x,z,r,col,life){_sw(x,z,r,col,life);if(r>=1.2)toonRing(x,z,r,col||0xffc080,life||.45)}}
  {const _ba=bossAct;bossAct=function(m,name,w,a,r,o){const res=_ba(m,name,w,a,r,o);if(m&&m.def&&/slam|punch|claw|swipe|swing|sweep|tail|exec|lunge|dash|skid|spin|shatter|throw|roar|rage|ult|final|transform|phase/.test(name)){
      const pal=SV.pal(SV.get('boss.'+m.type));timers.push({t:w||.4,fn:()=>{if(m.dead)return;toonRing(m.x,m.z,m.r*3.4,pal.c,.6);toonRing(m.x,m.z,m.r*2.2,0xffffff,.45);toonStar(m.x,gY(m.x,m.z)+m.r*1.6,m.z,m.r*.9,pal.c2===0xffffff?pal.c:pal.c2,.35);
        for(let i=0;i<10;i++){const an=i/10*TAU;toonPuff(m.x+Math.cos(an)*m.r*1.4,gY(m.x,m.z)+.4,m.z+Math.sin(an)*m.r*1.4,m.r*.35,i%2?0x8a7a62:pal.c,.7,{vx:Math.cos(an)*4,vz:Math.sin(an)*4,vy:1.5,glow:.2})}}})}return res}}
  /* readability: ink outline on heroes, allies, enemies; marker ring at every enemy's feet */
  {const _sm=spawnMob;spawnMob=function(type,x,z,o){const m=_sm(type,x,z,o);if(m&&m.def&&!m.def.prop){if(PREFS.quality!=='low'||m.def.boss||m.def.mini)addOutline(m.mesh,m.def.boss?60:m.def.mini?24:150);
      if(!m.def.boss){const rm=new THREE.Mesh(_ringGeo,ringMat(m.def.mini?0xffc030:0xff3a20));rm.renderOrder=2;scene.add(rm);m._ring=rm}}return m}}
  {const _sa=spawnAlly;spawnAlly=function(kind,x,z,o){const a=_sa(kind,x,z,o);if(a&&a.mesh)addOutline(a.mesh,24);return a}}
  {const _up=update;update=function(dt){_up(dt);if(P&&P.mesh&&!P.mesh.userData._ol){P.mesh.userData._ol=1;addOutline(P.mesh,12)}
    for(const m of mobs){const r=m._ring;if(!r)continue;if(m.dead||m.untarget&&m.intro>0){r.visible=false;continue}r.visible=true;const s=m.r*1.45*(m.def.mini?1.2:1);r.scale.set(s,1,s);r.position.set(m.x,gY(m.x,m.z)+.05,m.z)}}}
  {const _km=killMob;killMob=function(m,...a){if(m&&m._ring){scene.remove(m._ring);m._ring=null}return _km(m,...a)}}
  {const _cw=clearWorld;clearWorld=function(){mobs.forEach(m=>{if(m._ring){scene.remove(m._ring);m._ring=null}});_cw()}}
  /* settings: outline toggle */
  {const q=document.getElementById('qLow');if(q&&!document.getElementById('outlChk')){const c=document.createElement('label');c.className='chk';c.innerHTML='<input type="checkbox" id="outlChk"> Мультяшні контури героїв і ворогів (краще видно на будь-якій землі)';
    q.closest('.presets').after(c);const k=document.getElementById('outlChk');k.checked=PREFS.outline!==false;k.onchange=e=>{PREFS.outline=e.target.checked;savePrefs();if(_outlMat)_outlMat.visible=PREFS.outline}}
    if(_outlMat)_outlMat.visible=PREFS.outline!==false}
}
