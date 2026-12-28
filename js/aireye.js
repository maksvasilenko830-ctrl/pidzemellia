/* «Око урагану» — the Aeromancer's ultimate, rebuilt as a volumetric hurricane.
   Layers: a dust skirt on the ground, an outer dust wall, the main air funnel, a fast bright core rising from her raised hands
   (one shader, many settings: streaky wind bands that wrap seamlessly, denser silhouettes, a see-through near side),
   wide inclined air ribbons, satellite vortices, a particle field (dust, mist, leaves torn from nearby trees, stones, splinters),
   grass and flowers bending toward the vortex, dust waves and wind scars on the ground, enemies lifted and buffeted, storm light, sound.
   Phases: gathering → flows accelerate → the funnel rises with a shockwave → sustained → climax with a second blast → slows,
   tears apart into small vortices, a last wave.
   Visual only: the channel (P.ch type 'eye': radius, duration, pull, damage ticks) is not touched.
   Each storm belongs to its caster: the local hero, or a partner's / opponent's stand-in in co-op and the arena. */
const HUR={st:null,list:[],vort:{value:new THREE.Vector4(0,0,0,0)},time:{value:0},geo:{},quiet:0,mo:new Map(),lt:null};
const hurNear=S=>!P||Math.hypot(P.x-S.x,P.z-S.z)<24;
const hurLow=()=>typeof PREFS!=='undefined'&&PREFS.quality==='low';
const hurSm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};

/* ---------- grass and flowers lean into the vortex (added to the vegetation sway shader) ---------- */
{const _sw=swayMat;swayMat=function(m){_sw(m);const ob=m.onBeforeCompile;m.onBeforeCompile=sh=>{ob(sh);sh.uniforms.uVort=HUR.vort;
  sh.vertexShader='uniform vec4 uVort;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec2 vd=vec2(instanceMatrix[3].x-uVort.x,instanceMatrix[3].z-uVort.y);float vl=length(vd)+.001;float vf=uVort.w*(1.-smoothstep(uVort.z*.35,uVort.z*1.75,vl));
   if(vf>.002){vec2 rn=vd/vl;vec2 wd=vec2(-rn.y,rn.x)*.85-rn*.6;float fl=.72+.28*sin(uTime*13.+vl*2.1+instanceMatrix[3].x);vec3 ax=normalize(instanceMatrix[0].xyz),az=normalize(instanceMatrix[2].xyz);vec3 w3=vec3(wd.x,0.,wd.y);
     float hh=position.y*position.y;transformed.x+=hh*dot(w3,ax)*vf*fl*3.4;transformed.z+=hh*dot(w3,az)*vf*fl*3.4;transformed.y-=hh*vf*.7;}}`)};return m}}

/* ---------- noise: value noise, fbm, and a variant that wraps around the funnel without a seam ---------- */
const HUR_NOISE=`float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.,w=0.;for(int i=0;i<OCT;i++){s+=a*nz(p);w+=a;p=p*2.03+vec2(1.7,9.2);a*=.5;}return s/w;}
float pn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,per),b=mod(i.x+1.,per);return mix(mix(hh(vec2(a,i.y)),hh(vec2(b,i.y)),f.x),mix(hh(vec2(a,i.y+1.)),hh(vec2(b,i.y+1.)),f.x),f.y);}
float pf(vec2 p,float per){float a=.5,s=0.,w=0.;for(int i=0;i<OCT;i++){s+=a*pn(p,per);w+=a;p=p*2.+vec2(0.,3.7);per*=2.;a*=.5;}return s/w;}
float pn2(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,per),b=mod(i+1.,per);return mix(mix(hh(a),hh(vec2(b.x,a.y)),f.x),mix(hh(vec2(a.x,b.y)),hh(b),f.x),f.y);}
float pf2(vec2 p,vec2 per){float a=.5,s=0.,w=0.;for(int i=0;i<OCT;i++){s+=a*pn2(p,per);w+=a;p*=2.;per*=2.;a*=.5;}return s/w;}`;

/* ---------- the vortex shader: one surface of revolution, every layer is a different setting of it ---------- */
function hurVortexMat(o){const oct=hurLow()?2:3;return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,extensions:{derivatives:true},
  uniforms:{uT:o.time||HUR.time,uPh:{value:Math.random()*6},uH:{value:o.H},uR0:{value:o.r0},uR1:{value:o.r1},uPow:{value:o.pow??.75},uFlare:{value:o.flare??.3},uTwist:{value:o.twist??2},uWob:{value:o.wob??.18},uSway:{value:o.sway??.6},uGrow:{value:0},uSeed:{value:Math.random()*10},
    uOp:{value:0},uSpeed:{value:o.speed??1.2},uStreak:{value:o.streak??4},uBands:{value:o.bands??7},uK:{value:o.k??2},uRise:{value:o.rise??.6},uBand:{value:o.band??.5},uSoft:{value:o.soft??.15},uTop:{value:o.top??.8},uNear:{value:o.near??.2},uSteep:{value:o.steep??.4},
    uCol:{value:new THREE.Color(o.col??0xdde8ee)},uDust:{value:new THREE.Color(o.dust??0xa89880)},uHi:{value:new THREE.Color(o.hi??0xf4fcff)},uDustH:{value:o.dustH??.3},uCenter:{value:new THREE.Vector3()},uSun:{value:new THREE.Vector3(.5,.8,.3).normalize()}},
  vertexShader:`#define OCT ${oct}
uniform float uT,uPh,uH,uR0,uR1,uPow,uFlare,uTwist,uWob,uSway,uGrow,uSeed;attribute vec2 uvv;varying vec2 vUv;varying vec3 vW;varying vec3 vN;
${HUR_NOISE}
void main(){float v=uvv.y;float ang=uvv.x*6.2831853+uPh+v*uTwist+v*.6*sin(uT*.5+uSeed);float r=mix(uR0,uR1,pow(v,uPow));r*=1.+uFlare*max(0.,1.-v/.12);
 r*=1.+uWob*(pn(vec2(uvv.x*5.+uT*.6,v*2.6-uT*.8+uSeed),5.)-.5)*2.;r*=1.+.06*sin(uT*1.3+v*3.+uSeed);r*=mix(.35,1.,uGrow);
 vec2 sw=vec2(sin(uT*.9+v*2.3+uSeed),cos(uT*.7+v*1.9+uSeed))*uSway*v*v;vec3 p=vec3(cos(ang)*r+sw.x,v*uH*uGrow,sin(ang)*r+sw.y);
 vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=vec3(cos(ang),.15,sin(ang));vUv=uvv;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`#define OCT ${oct}
uniform float uT,uOp,uSpeed,uStreak,uBands,uK,uRise,uBand,uSoft,uTop,uNear,uSteep,uDustH,uSeed;uniform vec3 uCol,uDust,uHi,uCenter,uSun;varying vec2 vUv;varying vec3 vW;varying vec3 vN;
${HUR_NOISE}
/* helical wind bands (x), fine filaments (y), broad density (z); across the last fifth of the turn the pattern is blended into the start of the next turn, so the seam never shows */
vec3 pat(float u,float v){float hs=v*uBands-u*uK+sin(u*6.2831853+uT*.6+uSeed)*.6+sin(u*12.566371-uT*.45+uSeed*1.7)*.25-uT*uRise,y=u*uStreak-uT*uSpeed*.12;
 return vec3(fbm(vec2(hs,y)),nz(vec2(hs*2.+1.7,y*2.-uT*uSpeed*.18)),fbm(vec2(u*3.+uT*.15,v*2.2-uT*.35+uSeed)));}
void main(){float v=vUv.y,u=vUv.x;
 float fw=fwidth(v*uBands);vec3 pp=pat(u,v);if(u>.8){float w=smoothstep(.8,1.,u);pp=.5+(mix(pp,pat(u-1.,v),w)-.5)/sqrt(w*w+(1.-w)*(1.-w));}
 float n=mix(pp.x,.5,smoothstep(.45,1.1,fw)),nb=clamp((n-.5)*2.4+.5,0.,1.),n2=pp.z,fil=pow(1.-abs(pp.y*2.-1.),9.)*(1.-smoothstep(.12,.35,fw));
 float a=(smoothstep(uBand,uBand+uSoft,nb)*(.5+.5*smoothstep(.3,.7,n2))+fil*.3)*uOp;
 a*=smoothstep(0.,.06,v)*(1.-smoothstep(uTop,1.,v));
 vec3 V=normalize(cameraPosition-vW),N=normalize(vN);
 vec2 rd=normalize(vW.xz-uCenter.xz+.0001);float face=dot(rd,normalize(V.xz+.0001)),stp=smoothstep(.45,.85,V.y);a*=mix(1.,mix(uNear,max(uNear,.45),stp),smoothstep(-.15,.55,face));
 float g=1.-abs(dot(N,V));a*=(.6+.7*g*g)*mix(1.6,1.,stp);
 a*=1.-uSteep*stp*smoothstep(.3,.9,v);
 a*=smoothstep(3.,9.,distance(cameraPosition,vW));
 vec3 col=mix(uDust,uCol,smoothstep(0.,uDustH,v));col*=(.88+.3*max(0.,dot(N,uSun)))*(.7+.45*nb);col=mix(col,uHi,clamp(fil*.6+smoothstep(.75,1.,nb)*.3,0.,1.));col*=mix(1.,.74,g*g*(1.-stp*.6));
 gl_FragColor=vec4(col,clamp(a,0.,1.));}`})}
function hurFunnelGeo(seg,rings){const k='f'+seg+'_'+rings;if(HUR.geo[k])return HUR.geo[k];const pos=[],uv=[],idx=[];
  for(let j=0;j<=rings;j++)for(let i=0;i<=seg;i++){pos.push(0,0,0);uv.push(i/seg,j/rings)}
  for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uvv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,6,0),16);CACHED.add(g);return HUR.geo[k]=g}

/* ---------- wide air ribbons wound round the funnel, inclined so they read from above and from the side ---------- */
function hurSheetGeo(turns,seg){const k='s'+turns+'_'+seg;if(HUR.geo[k])return HUR.geo[k];const pos=[],uv=[],idx=[];for(let i=0;i<=seg;i++)for(let w=0;w<2;w++){pos.push(0,0,0);uv.push(i/seg,w)}
  for(let i=0;i<seg;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uvv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,5,0),16);CACHED.add(g);return HUR.geo[k]=g}
function hurSheetMat(o){const oct=hurLow()?2:3;return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
  uniforms:{uT:o.time||HUR.time,uPh:{value:0},uA0:{value:o.a0},uTurns:{value:o.turns},uRho0:{value:o.rho0},uRho1:{value:o.rho1},uY0:{value:o.y0},uY1:{value:o.y1},uW:{value:o.w},uTilt:{value:o.tilt??.75},uWob:{value:o.wob??.22},uSeed:{value:Math.random()*20},uOp:{value:0},uGrow:{value:0},
    uCol:{value:new THREE.Color(o.col??0xeef4f8)},uNear:{value:o.near??.25},uCenter:{value:new THREE.Vector3()},uSpeed:{value:o.speed??1.6},uLen:{value:o.len??10}},
  vertexShader:`#define OCT ${oct}
uniform float uT,uPh,uA0,uTurns,uRho0,uRho1,uY0,uY1,uW,uTilt,uWob,uSeed,uGrow;attribute vec2 uvv;varying vec2 vUv;varying vec3 vW;
${HUR_NOISE}
void main(){float s=uvv.x;float ang=uA0+s*uTurns*6.2831853+uPh;float wd=(uvv.y-.5)*uW*(.6+.8*nz(vec2(s*6.+uSeed,uT*.5)));
 float rho=(mix(uRho0,uRho1,s)*(1.+uWob*(nz(vec2(s*4.+uSeed,uT*.7))-.5)*2.)+wd*sin(uTilt))*mix(.4,1.,uGrow);
 float y=mix(uY0,uY1,s)*mix(.2,1.,uGrow)+wd*cos(uTilt)+sin(s*9.+uT*2.+uSeed)*.35;
 vec4 w=modelMatrix*vec4(cos(ang)*rho,max(.05,y),sin(ang)*rho,1.);vW=w.xyz;vUv=uvv;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`#define OCT ${oct}
uniform float uT,uOp,uNear,uSpeed,uSeed,uLen;uniform vec3 uCol,uCenter;varying vec2 vUv;varying vec3 vW;
${HUR_NOISE}
void main(){float n=fbm(vec2(vUv.x*uLen-uT*uSpeed,vUv.y*1.8+uSeed));float n2=nz(vec2(vUv.x*uLen*.2-uT*uSpeed*.4,uSeed+3.));
 float a=smoothstep(.38,.58,n)*(.45+.55*n2)*uOp;a*=smoothstep(0.,.1,vUv.x)*(1.-smoothstep(.8,1.,vUv.x));a*=1.-pow(abs(vUv.y-.5)*2.,2.2);
 vec3 V=normalize(cameraPosition-vW);vec2 rd=normalize(vW.xz-uCenter.xz+.0001);float face=dot(rd,normalize(V.xz+.0001));a*=mix(1.,uNear,smoothstep(-.1,.6,face));
 a*=smoothstep(3.,9.,distance(cameraPosition,vW));
 vec3 col=uCol*(.84+.3*n);col=mix(col,vec3(1.),smoothstep(.68,.9,n)*.3);gl_FragColor=vec4(col,clamp(a,0.,1.));}`})}

/* ---------- particle field: camera-facing quads in one instanced draw (dust, mist, leaves) + tumbling stones and splinters ---------- */
let _hurAtlas=null;function hurAtlas(){if(_hurAtlas)return _hurAtlas;const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
  const r=hmRnd(5);for(let i=0;i<9;i++){const x=40+r()*48,y=40+r()*48,R=18+r()*20,gr=g.createRadialGradient(x,y,1,x,y,R);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,TAU);g.fill()}
  g.save();g.translate(192,64);g.rotate(.3);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-46);g.quadraticCurveTo(34,-10,0,46);g.quadraticCurveTo(-34,-10,0,-46);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;g.beginPath();g.moveTo(0,-40);g.lineTo(0,42);g.stroke();g.restore();
  _hurAtlas=new THREE.CanvasTexture(c);CACHED.add(_hurAtlas);return _hurAtlas}
function hurMakeField(N){const base=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=base.index;g.setAttribute('position',base.attributes.position);g.setAttribute('uv',base.attributes.uv);
  const P_=new Float32Array(N*3),S=new Float32Array(N),R=new Float32Array(N),A=new Float32Array(N),C=new Float32Array(N*3),T=new Float32Array(N);
  const at=(arr,n)=>{const b=new THREE.InstancedBufferAttribute(arr,n);b.setUsage(THREE.DynamicDrawUsage);return b};
  g.setAttribute('iPos',at(P_,3));g.setAttribute('iSize',at(S,1));g.setAttribute('iRot',at(R,1));g.setAttribute('iAlpha',at(A,1));g.setAttribute('iCol',at(C,3));g.setAttribute('iTile',at(T,1));g.instanceCount=0;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uMap:{value:hurAtlas()}},
    vertexShader:`attribute vec3 iPos;attribute float iSize,iRot,iAlpha,iTile;attribute vec3 iCol;varying vec2 vUv;varying float vA;varying vec3 vC;
void main(){vec4 mv=modelViewMatrix*vec4(iPos,1.);float c=cos(iRot),s=sin(iRot);vec2 q=vec2(position.x*c-position.y*s,position.x*s+position.y*c)*iSize;vA=iAlpha*smoothstep(2.,6.5,-mv.z);mv.xy+=q;vUv=vec2((uv.x+iTile)*.5,uv.y);vC=iCol;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D uMap;varying vec2 vUv;varying float vA;varying vec3 vC;void main(){vec4 t=texture2D(uMap,vUv);float a=t.a*vA;if(a<.01)discard;gl_FragColor=vec4(vC*t.rgb,a);}`});
  const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=9;return {mesh,g,P_,S,R,A,C,T,N}}
function hurMakeRocks(N){const g=hmG('hurRock',()=>new THREE.DodecahedronGeometry(.13,0)),m=new THREE.InstancedMesh(g,hmMat('stone',0x8a8070),N);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.castShadow=false;m.frustumCulled=false;return m}
function hurMakeSticks(N){const g=hmG('hurStick',()=>new THREE.BoxGeometry(.06,.06,.7)),m=new THREE.InstancedMesh(g,hmMat('wood',0x6a4c2c),N);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.castShadow=false;m.frustumCulled=false;return m}

/* ---------- ground waves: a dusty ring that runs out over the ground (normal blending, no glow) ---------- */
let _hurWaveTex=null;function hurWaveTex(){if(_hurWaveTex)return _hurWaveTex;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const r=hmRnd(29);
  const gr=g.createRadialGradient(128,128,40,128,128,127);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.6,'rgba(255,255,255,.16)');gr.addColorStop(.87,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);
  g.globalCompositeOperation='destination-out';for(let i=0;i<80;i++){const a=r()*TAU,rr=64+r()*60;g.fillStyle=`rgba(0,0,0,${.2+r()*.5})`;g.beginPath();g.ellipse(128+Math.cos(a)*rr,128+Math.sin(a)*rr,5+r()*12,2+r()*4,a+1.57,0,TAU);g.fill()}
  _hurWaveTex=new THREE.CanvasTexture(c);CACHED.add(_hurWaveTex);return _hurWaveTex}
function hurWave(x,z,r0,r1,life,col,op){const g=hmG('hurWaveG',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:hurWaveTex(),color:col,transparent:true,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-2,fog:false}));
  m.rotation.y=Math.random()*TAU;m.renderOrder=2;addFx(m,life,(f,k)=>{const q=1-Math.pow(1-k,2.2),s=r0+(r1-r0)*q;m.scale.set(s,1,s);m.position.set(x,gY(x,z)+.09,z);m.material.opacity=op*(k<.08?k/.08:1)*Math.pow(1-k,1.4)});return m}

/* ---------- sound: a whistle that climbs, a deep rumble, a layered roar, gusts, debris rattle, booms, a long fade ---------- */
const HURS={on:null,
  start(){if(typeof AC==='undefined'||!AC||muted)return;try{const out=(typeof sxBus==='function'&&sxBus())||master,t=AC.currentTime;
    const buf=HURS.buf||(HURS.buf=(()=>{const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=l*.97+w*.03;d[i]=w*.6+l*3}return b})());
    const src=AC.createBufferSource();src.buffer=buf;src.loop=true;const mk=(type,f,q)=>{const x=AC.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;return x};
    const wh=mk('bandpass',500,9),gW=AC.createGain(),ru=mk('lowpass',160,.7),gR=AC.createGain(),ro=mk('bandpass',420,.6),gN=AC.createGain(),sub=AC.createOscillator(),gS=AC.createGain();
    [gW,gR,gN,gS].forEach(g=>{g.gain.value=0;g.connect(out)});src.connect(wh);wh.connect(gW);src.connect(ru);ru.connect(gR);src.connect(ro);ro.connect(gN);sub.type='sine';sub.frequency.value=42;sub.connect(gS);
    const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.35;lg.gain.value=260;lfo.connect(lg);lg.connect(wh.frequency);
    src.start(t);sub.start(t);lfo.start(t);wh.frequency.setValueAtTime(380,t);wh.frequency.exponentialRampToValueAtTime(1500,t+1.1);
    HURS.on={src,sub,lfo,gW,gR,gN,gS,wh,ro,out}}catch(e){HURS.on=null}},
  level(I,rise){const S=HURS.on;if(!S)return;const t=AC.currentTime,k=.25;S.gW.gain.setTargetAtTime((.05+.07*I)*(rise?1.4:1),t,k);S.gR.gain.setTargetAtTime(.16*I,t,k);S.gN.gain.setTargetAtTime(.1+.16*I,t,k);S.gS.gain.setTargetAtTime(.12*I,t,k);S.ro.frequency.setTargetAtTime(320+260*I,t,.4)},
  burst(f0,f1,dur,vol,type='bandpass'){if(!HURS.on)return;const S=HURS.on,t=AC.currentTime,s=AC.createBufferSource();s.buffer=HURS.buf;const f=AC.createBiquadFilter();f.type=type;f.Q.value=1.4;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.25);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(S.out);s.start(t,Math.random());s.stop(t+dur+.05)},
  gust(){HURS.burst(260,1400,.7,.22)},rattle(){HURS.burst(2600,5200,.18,.05,'highpass')},
  boom(v=1){if(!HURS.on)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(32,t+1.1);g.gain.setValueAtTime(.5*v,t);g.gain.exponentialRampToValueAtTime(.001,t+1.2);o.connect(g);g.connect(HURS.on.out);o.start(t);o.stop(t+1.25);HURS.burst(900,120,.9,.4*v,'lowpass')},
  stop(T=1.4){const S=HURS.on;if(!S)return;HURS.on=null;try{const t=AC.currentTime;[S.gW,S.gR,S.gN,S.gS].forEach(g=>{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+T)});S.wh.frequency.setTargetAtTime(300,t,T*.4);
    [S.src,S.sub,S.lfo].forEach(n=>n.stop(t+T+.1))}catch(e){}}};

/* ---------- the storm ---------- */
function hurStart(c,own){own=own||P;const R=c.R||7,low=hurLow(),grp=new THREE.Group(),T={value:0};scene.add(grp);
  /* layers: dust skirt on the ground, outer dust wall, main air funnel, and a fast bright core rising from her hands */
  const L=[];const add=(o,ro,y)=>{o.time=T;const m=new THREE.Mesh(hurFunnelGeo(o.seg||56,o.rings||26),hurVortexMat(o));m.renderOrder=ro;m.frustumCulled=false;m.position.y=y||0;grp.add(m);L.push({m,o});return m};
  add({key:'apron',H:1.4,r0:R*1.18,r1:R*.6,pow:.6,flare:0,twist:1.2,spin:1.5,wob:.14,sway:0,speed:.8,streak:4,bands:3,k:1,rise:.25,band:.44,soft:.22,near:.85,steep:0,col:0xcabfac,dust:0x8f7f66,hi:0xe8e0d0,dustH:1.2,top:.62,op:.55,seg:48,rings:8},3);
  add({key:'wall',H:9,r0:R*.95,r1:R*.52,pow:.8,flare:.2,twist:2.4,spin:2.1,wob:.2,sway:.8,speed:1.1,streak:4,bands:7,k:2,rise:.6,band:.4,soft:.2,near:.28,steep:.5,col:0xd0d8dd,dust:0x968670,hi:0xeef4f6,dustH:.45,top:.78,op:.85},4);
  add({key:'main',H:11.5,r0:R*.66,r1:R*.34,pow:.7,flare:.3,twist:-3.1,spin:3.3,wob:.16,sway:1,speed:1.6,streak:5,bands:9,k:2,rise:.9,band:.38,soft:.2,near:.28,steep:.45,col:0xdce5e9,dust:0xa89a82,hi:0xf2fcff,dustH:.3,top:.84,op:1},5);
  if(!low)add({key:'body',H:11,r0:R*.6,r1:R*.3,pow:.7,flare:.2,twist:-2,spin:2.6,wob:.14,sway:1,speed:1,streak:2,bands:3,k:1,rise:.5,band:.18,soft:.5,near:.55,steep:.92,col:0xc9cdca,dust:0x988a72,hi:0xe6ecee,dustH:.35,top:.8,op:.42,seg:40,rings:14},4);
  if(!low)add({key:'core',H:8.6,r0:.42,r1:1.75,pow:1,flare:0,twist:5,spin:8,wob:.22,sway:.35,speed:3,streak:3,bands:8,k:3,rise:1.6,band:.4,soft:.2,near:.35,steep:.3,col:0xeef8fc,dust:0xe2f0f6,hi:0xffffff,dustH:.1,top:.8,op:.8,seg:36,rings:16},6,2.3);
  /* wide air ribbons, some against the spin */
  const SH=[];const sheets=low?[[0,1.3,R*.95,R*.5,.3,8,1.8,2.4,.7],[3.1,1.1,R*.85,R*.42,1,9.5,1.4,-2.9,.9]]:[[0,1.3,R*.98,R*.52,.3,8,2,2.3,.7],[2.1,1.1,R*.8,R*.4,1.2,10,1.6,-3,.9],[4.2,1.6,R*1.05,R*.6,.2,6,2.4,1.8,.55],[1,1.4,R*.6,R*.35,2,11,1.2,3.6,1],[5,.9,R*1.15,R*.9,.1,3.5,1.6,-1.5,.4]];
  sheets.forEach(([a0,turns,rho0,rho1,y0,y1,w,spin,tilt],i)=>{const m=new THREE.Mesh(hurSheetGeo(turns,96),hurSheetMat({a0,turns,rho0,rho1,y0,y1,w,tilt,speed:1.4+i*.3,near:.22,len:8+i*2,time:T}));m.renderOrder=8;m.frustumCulled=false;grp.add(m);SH.push({m,spin})});
  /* satellite vortices */
  const SAT=[];for(let i=0;i<(low?1:3);i++){const o={H:3.6,r0:.55,r1:1.05,pow:.9,flare:.4,twist:3,wob:.3,sway:.4,speed:2.2,streak:3,bands:5,k:1,rise:1.2,band:.42,soft:.2,near:.5,steep:.2,col:0xe0e8ec,dust:0xa89880,dustH:.4,top:.8,time:T};
    const m=new THREE.Mesh(hurFunnelGeo(28,12),hurVortexMat(o));m.renderOrder=6;m.frustumCulled=false;grp.add(m);SAT.push({m,a:i*2.1,life:0})}
  const field=hurMakeField(low?160:420);grp.add(field.mesh);const rocks=hurMakeRocks(low?14:36);grp.add(rocks);const sticks=hurMakeSticks(low?6:18);grp.add(sticks);
  /* tree tops nearby give their leaves to the storm */
  const trees=[];const bx=new THREE.Box3(),sz=new THREE.Vector3(),ce=new THREE.Vector3();world.children.forEach(o=>{if(!o.visible)return;bx.setFromObject(o);if(bx.isEmpty())return;bx.getSize(sz);if(sz.y<2.4||sz.x>7||sz.z>7)return;bx.getCenter(ce);if(Math.hypot(ce.x-own.x,ce.z-own.z)<R+12)trees.push({x:ce.x,z:ce.z,y:bx.max.y-.6})});
  const S={c,R,grp,L,SH,SAT,field,rocks,sticks,trees,t:0,end:null,parts:[],mob:new Map(),tick:c.tick,gust:1.2,scar:.4,flick:1,fl:0,own,time:T,snd:false,dim:0,flash:0,vw:0,boomed:false,boom2:false,tails:null,x:own.x,z:own.z,lastI:0,climax:0,nr:0,ns:0};
  hurQuietHooks();if(c.mesh)c.mesh.visible=false;if(!HURS.on){HURS.start();S.snd=!!HURS.on}HUR.list.push(S);if(own===P)HUR.st=S;
  /* the gathering: an air pulse under her feet, dust and leaves lifting off */
  hurWave(own.x,own.z,.4,3.4,.65,0xe4ecee,.55);
  for(let k=0;k<16;k++){const an=rnd(0,TAU),r=rnd(.6,2.8),lf=k%4===0;hurPart(S,{k:lf?'leaf':'dust',x:own.x+Math.cos(an)*r,z:own.z+Math.sin(an)*r,y:.1,size:lf?rnd(.24,.36):rnd(.7,1.3),life:rnd(1,1.6),col:lf?0x7ab04a:0xb8aa90,a:lf?.95:.45,up:1.2,orbit:1,vrot:rnd(-8,8)})}
  return S}
/* a particle in the vortex field */
function hurPart(S,o){const F=S.field;if(S.parts.length>=F.N+S.rocks.instanceMatrix.count+S.sticks.instanceMatrix.count)return;S.parts.push(Object.assign({age:0,rot:rnd(0,TAU),vrot:rnd(-2,2),vx:0,vy:0,vz:0,up:.6,orbit:1,tile:o.k==='leaf'?1:0},o))}
function hurField(S,p,dt,I,sp,out){/* vortex flow: tangential swirl peaking at the funnel wall, a pull toward it, updraft, turbulence */
  const solid=p.k==='rock'||p.k==='stick',dx=p.x-S.x,dz=p.z-S.z,r=Math.hypot(dx,dz)+.001,rx=dx/r,rz=dz/r,rw=S.R*(solid?.8:p.k==='leaf'?.7:.62)*(1+.12*Math.sin(p.rot*3+S.t));
  const wt=(r<rw?r/rw:Math.pow(rw/r,.6))*(6+8*I)*sp*p.orbit,pull=out?-(4+6*(1-sp)):(r-rw)*(p.k==='leaf'?1.6:1.1)*p.orbit;
  const tx=-rz,tz=rx,turb=Math.sin(S.t*3.1+p.rot*7)*1.4;let vx=tx*wt-rx*pull+tz*turb*.3,vz=tz*wt-rz*pull-tx*turb*.3,vy=p.up*(1.4+2.2*I)*(1-p.y/12)*(out?.4:1)+Math.sin(S.t*2+p.rot*5)*.5;
  if(solid){vy=(Math.sin(S.t*1.7+p.rot*4)*1.6+(p.y<.5?1.5:0)-(p.y>(p.k==='stick'?3.6:2.6)?2:0))*(out?0:1)-(out?6:0);}
  p.vx+=(vx-p.vx)*Math.min(1,dt*4);p.vz+=(vz-p.vz)*Math.min(1,dt*4);p.vy+=(vy-p.vy)*Math.min(1,dt*4);p.x+=p.vx*dt;p.z+=p.vz*dt;p.y=Math.max(.05,p.y+p.vy*dt)}
function hurTick(S,dt){const own=S.own,c=own&&own.ch===S.c&&!own.dead?S.c:null;const low=hurLow();S.t+=dt;const t=S.t,D=S.c.dur||7;
  if(!c&&S.end==null){S.end=0;hurEndBegin(S)}
  /* the flows start slow and accelerate sharply before the funnel rises; at the end everything slows */
  const acc=hurSm((t-.3)/.75);S.time.value+=dt*(S.end==null?(.45+.55*acc)*(1+.3*S.climax):Math.max(.25,1-S.end/1.6));
  /* the storm's centre follows her smoothly */S.x+=(own.x-S.x)*Math.min(1,dt*6);S.z+=(own.z-S.z)*Math.min(1,dt*6);const gy=gY(S.x,S.z);S.grp.position.set(S.x,gy,S.z);
  /* intensity: gathering, the funnel rises, sustained, climax, easing */
  let I,grow;if(S.end==null){grow=hurSm((t-.7)/.5);const cl=clamp((t-D*.5)/(D*.12),0,1)*(1-clamp((t-D*.8)/(D*.15),0,1));I=clamp(t/1.15,0,1)*(.74+.26*cl)+.06*Math.sin(t*1.7)*grow;S.climax=cl}
  else{S.end+=dt;const k=clamp(S.end/1.6,0,1);I=(S.lastI||.8)*(1-k);grow=1-k*.55;S.climax=0}
  if(S.end==null)S.lastI=I;const cl=S.climax,sp=S.end==null?(.3+.7*acc)*(1+.3*cl):Math.max(.12,1-S.end/1.4);
  const ctr=HUR.ctr||(HUR.ctr=new THREE.Vector3());ctr.set(S.x,gy,S.z);const fade=S.end==null?1:Math.max(0,1-S.end/1.5);
  S.L.forEach(({m,o})=>{const u=m.material.uniforms;u.uCenter.value.copy(ctr);u.uPh.value+=dt*o.spin*sp;
    if(o.key==='apron'){u.uGrow.value=hurSm(t/.5)*(S.end==null?1:1-clamp(S.end/1.6,0,1)*.4);u.uOp.value=o.op*clamp(t/.4,0,1)*(.75+.35*I)*fade}
    else{u.uGrow.value=grow;u.uOp.value=o.op*clamp((t-.6)/.45,0,1)*(.75+.35*I)*(o.key==='main'||o.key==='core'||o.key==='body'?1+.3*cl:1+.12*cl)*fade}
    u.uWob.value=o.wob*(1+(S.end||0)*1.8)+cl*.06});
  S.SH.forEach((s,i)=>{const u=s.m.material.uniforms;u.uCenter.value.copy(ctr);u.uPh.value+=dt*s.spin*sp;u.uGrow.value=clamp((t-.2)/.75,0,1)*(S.end==null?1:1+S.end*.6);const pulse=.72+.28*Math.sin(t*(1.3+i*.4)+i*2);
    u.uOp.value=(low?.55:.8)*clamp((t-.2)/.3,0,1)*pulse*(.8+.3*I)*(S.end==null?1:Math.max(0,1-S.end/1.1))});
  /* satellite vortices appear at the edge, circle in and are swallowed by the funnel */
  S.SAT.forEach(s=>{const u=s.m.material.uniforms;s.life-=dt;if(s.life<=0&&S.end==null&&t>1.4){s.life=rnd(1.6,2.6);s.T=s.life;s.a=rnd(0,TAU);s.r=S.R*rnd(.95,1.3)}
    const k=s.T?1-s.life/s.T:0;s.r=(s.r||S.R)-dt*1.2;s.a+=dt*(1.4+.6*I);s.m.position.set(Math.cos(s.a)*s.r,0,Math.sin(s.a)*s.r);u.uCenter.value.set(S.x+s.m.position.x,gy,S.z+s.m.position.z);u.uPh.value+=dt*6;
    const e=Math.sin(clamp(k,0,1)*Math.PI);u.uGrow.value=e;u.uOp.value=s.life>0?.55*e:0});
  /* grass and flowers lean in */S.vw=S.end==null?clamp(t/.8,0,1)*(.55+.45*I):Math.max(0,1-S.end/1.4);
  /* spawn: dust off the ground round the base, mist along the wall, leaves from the trees, stones and splinters at the base */
  const rate=(low?.45:1)*(S.end==null?1:0);const spawn=(n,fn)=>{let k=n*dt*rate;while(k>1||(k>0&&Math.random()<k)){fn();k--}};
  spawn(44*(.5+I)*(1+.6*cl),()=>{const an=rnd(0,TAU),r=S.R*rnd(.5,1.15);hurPart(S,{k:'dust',x:S.x+Math.cos(an)*r,z:S.z+Math.sin(an)*r,y:rnd(.1,.5),size:rnd(.9,1.9)*(1+.4*cl),life:rnd(1.4,2.4),col:[0xa8987c,0xbcb09a,0x96866c][Math.random()*3|0],a:rnd(.3,.5),up:rnd(.5,1)})});
  if(grow>.5)spawn(12*(.4+I),()=>{const an=rnd(0,TAU),v=Math.random(),r=S.R*(.64-.28*v)*rnd(.92,1.08);hurPart(S,{k:'mist',x:S.x+Math.cos(an)*r,z:S.z+Math.sin(an)*r,y:.8+v*8.5,size:rnd(1.6,2.8)*(1+.3*cl),life:rnd(1,1.6),col:0xeef4f8,a:rnd(.14,.24),up:rnd(.4,.9)})});
  spawn(16*(.5+I),()=>{const tr=S.trees.length&&Math.random()<.75?S.trees[Math.random()*S.trees.length|0]:null,an=rnd(0,TAU),r=S.R+rnd(2,7);hurPart(S,{k:'leaf',x:tr?tr.x+rnd(-1,1):S.x+Math.cos(an)*r,z:tr?tr.z+rnd(-1,1):S.z+Math.sin(an)*r,y:tr?tr.y-gy+rnd(-.5,.5):rnd(.3,2.5),size:rnd(.26,.42),life:rnd(3,5),col:[0x7ab04a,0x9ac050,0xc8a040,0x5a8a30][Math.random()*4|0],a:.95,up:rnd(.6,1.1),vrot:rnd(-9,9)})});
  spawn(9*(.4+I),()=>{if(S.nr>=S.rocks.instanceMatrix.count)return;S.nr++;const an=rnd(0,TAU),r=S.R*rnd(.6,1);hurPart(S,{k:'rock',x:S.x+Math.cos(an)*r,z:S.z+Math.sin(an)*r,y:.1,size:rnd(1,2.4)*(1+.6*cl),life:rnd(2.2,3.6),col:0,a:1,up:0,vrot:rnd(-8,8)})});
  spawn(4*(.4+I)*(1+cl),()=>{if(S.ns>=S.sticks.instanceMatrix.count)return;S.ns++;const an=rnd(0,TAU),r=S.R*rnd(.65,1.05);hurPart(S,{k:'stick',x:S.x+Math.cos(an)*r,z:S.z+Math.sin(an)*r,y:.15,size:rnd(.6,1.2)*(1+.4*cl),life:rnd(2,3.2),col:0,a:1,up:0,vrot:rnd(-10,10)})});
  if(S.end==null&&t<1.05)spawn(60,()=>{const an=rnd(0,TAU),r=rnd(.8,1.6+t*2.4),lf=Math.random()<.25;hurPart(S,{k:lf?'leaf':'dust',x:S.x+Math.cos(an)*r,z:S.z+Math.sin(an)*r,y:.1,size:lf?rnd(.24,.36):rnd(.6,1.2),life:rnd(.9,1.4),col:lf?[0x7ab04a,0x9ac050,0xc8a040][Math.random()*3|0]:0xb8aa90,a:lf?.95:.42,up:rnd(.9,1.5),orbit:1,vrot:rnd(-9,9)})});
  if(!S.pulse2&&t>.5){S.pulse2=1;hurWave(S.x,S.z,.6,S.R*.75,.5,0xdde6e8,.45);if(S.snd)HURS.gust()}
  /* enemies in the storm: lifted and buffeted (visual only), dust and leaves swirling round their bodies, a jolt and an air burst on every damage tick */
  const tickNow=c&&c.tick>S.tick+.05;if(c)S.tick=c.tick;let nb=0;
  for(const m of mobs){if(m.dead||!m.mesh||(m.def&&(m.def.boss||m.def.prop)))continue;const d=Math.hypot(m.x-S.x,m.z-S.z),inside=d<S.R&&S.end==null;let st=S.mob.get(m);
    if(!st){if(!inside)continue;st={L:0,h:0};S.mob.set(m,st)}
    const tgt=inside?(.3+.45*I)*(.65+.35*Math.sin(S.t*3.3+m.x)):0;st.L+=(tgt-st.L)*Math.min(1,dt*(inside?3:5));
    const an=Math.atan2(m.z-S.z,m.x-S.x)+Math.PI/2,tx=Math.cos(an),tz=Math.sin(an),my=gY(m.x,m.z)-gy;
    if(inside&&tickNow&&nb<8){st.h=.22;for(let q=0;q<3;q++)hurPart(S,{k:'dust',x:m.x,z:m.z,y:my+rnd(.5,1.3)+st.L,size:rnd(.45,.8),life:rnd(.35,.6),col:0xd6cfc0,a:.42,up:.4,orbit:0,vx:tx*rnd(5,8)+rnd(-1.5,1.5),vz:tz*rnd(5,8)+rnd(-1.5,1.5)})}
    let ox=0,oz=0,oy=0;if(st.h>0){st.h-=dt;const q=Math.max(0,st.h/.22),j=Math.sin(st.h*60)*.15*q;ox=tx*j;oz=tz*j;oy=.14*Math.sin(Math.PI*q)}
    if(st.L>.01||st.h>0){let e=HUR.mo.get(m);if(!e)HUR.mo.set(m,e={L:0,x:0,z:0,y:0});e.L=Math.max(e.L,st.L);e.y=Math.max(e.y,oy);e.x+=ox;e.z+=oz}else if(!inside){S.mob.delete(m);continue}
    if(inside&&nb<8){nb++;if(Math.random()<dt*10){const a2=rnd(0,TAU),lf=Math.random()<.3;hurPart(S,{k:lf?'leaf':'dust',x:m.x+Math.cos(a2)*.7,z:m.z+Math.sin(a2)*.7,y:my+rnd(.2,1.4)+st.L,size:lf?rnd(.2,.3):rnd(.5,.9),life:rnd(.45,.8),col:lf?0x8ab050:0xd2cabb,a:lf?.95:.4,up:.3,orbit:.6,follow:m,vrot:rnd(-9,9)})}}}
  if(tickNow&&S.snd&&Math.random()<.35)HURS.rattle();
  /* gusts tear out of the funnel; at the climax short dust waves run along the ground and light flickers inside */
  if(S.end==null&&t>1.3){S.gust-=dt*(1+1.5*cl);if(S.gust<=0){S.gust=rnd(1,1.8);const an=rnd(0,TAU);
      for(let k=0;k<12;k++){const a=an+rnd(-.3,.3),r=S.R*.6,lf=k%4===0;hurPart(S,{k:lf?'leaf':'dust',x:S.x+Math.cos(a)*r,z:S.z+Math.sin(a)*r,y:rnd(.3,2.2),size:lf?rnd(.26,.4):rnd(.8,1.6),life:rnd(.7,1.1),col:lf?0x9ac050:0xd0c8b8,a:lf?.95:.4,up:.2,orbit:0,vx:Math.cos(a)*rnd(9,14),vz:Math.sin(a)*rnd(9,14),vrot:rnd(-9,9)})}
      hurGust(S,an-.5);if(S.snd)HURS.gust()}
    if(cl>.3){S.scar-=dt;if(S.scar<=0){S.scar=.6;hurWave(S.x,S.z,S.R*.55,S.R*1.35,.55,0xbcae96,.5);for(let k=0;k<10;k++){const a=rnd(0,TAU);hurPart(S,{k:'dust',x:S.x+Math.cos(a)*S.R*.6,z:S.z+Math.sin(a)*S.R*.6,y:.2,size:rnd(.8,1.4),life:rnd(.5,.8),col:0xb8aa90,a:.38,up:.1,orbit:0,vx:Math.cos(a)*rnd(8,12),vz:Math.sin(a)*rnd(8,12)})}}
      S.flick-=dt;if(S.flick<=0){S.flick=rnd(.4,1);S.fl=.12;const an=rnd(0,TAU),r=S.R*.45,x=S.x+Math.cos(an)*r,z=S.z+Math.sin(an)*r;afxBolt(x,gy+rnd(5,9),z,x+rnd(-1.5,1.5),gy+rnd(2,4.5),z+rnd(-1.5,1.5),0xcfe8ff,.12,.1,.5)}}}
  /* the funnel rises: the first blast */
  if(!S.boomed&&t>=1.05&&S.end==null){S.boomed=true;if(S.snd)HURS.boom();hurWave(S.x,S.z,1,S.R*1.6,.7,0xd8d0c0,.6);hurWave(S.x,S.z,.5,S.R*.9,.45,0xeef2f2,.4);
    for(let k=0;k<26;k++){const a=k/26*TAU;hurPart(S,{k:'dust',x:S.x+Math.cos(a)*1.5,z:S.z+Math.sin(a)*1.5,y:.3,size:rnd(1,1.8),life:rnd(.8,1.2),col:0xc0b49c,a:.48,up:.15,orbit:0,vx:Math.cos(a)*rnd(10,15),vz:Math.sin(a)*rnd(10,15)})}if(hurNear(S))shake(.25)}
  /* peak of the climax: a second, heavier blast */
  if(!S.boom2&&cl>.97&&S.end==null){S.boom2=true;if(S.snd)HURS.boom(1.25);hurWave(S.x,S.z,S.R*.5,S.R*1.9,.8,0xc8bca6,.6);if(hurNear(S))shake(.32);S.fl=.16;
    for(let k=0;k<30;k++){const a=k/30*TAU+rnd(-.1,.1),r=S.R*.62,lf=k%5===0;hurPart(S,{k:lf?'leaf':'dust',x:S.x+Math.cos(a)*r,z:S.z+Math.sin(a)*r,y:rnd(.2,1.6),size:lf?rnd(.28,.42):rnd(1,1.9),life:rnd(.8,1.3),col:lf?0xc8a040:0xbcb09a,a:lf?.95:.46,up:.2,orbit:0,vx:Math.cos(a)*rnd(11,16),vz:Math.sin(a)*rnd(11,16),vrot:rnd(-9,9)})}}
  /* storm light: the day dims a little, flashes of lightning inside the funnel light the surroundings */
  S.dim=S.end==null?.15*clamp(t/1.2,0,1)+.1*cl:.25*(1-clamp(S.end/1.4,0,1));S.flash=0;if(S.fl>0){S.fl-=dt;S.flash=Math.min(1,Math.max(0,S.fl/.12))}
  /* ground scars along her path */
  if(S.end==null&&t>1.1){S.sc=(S.sc||0)-dt;if(S.sc<=0){S.sc=1.1;fxDecal(S.x,S.z,S.R*1.5,hurScarTex(),0x3a3226,.24,rnd(0,TAU),3.5)}}
  if(S.snd)HURS.level(I,t<1.1);
  /* particles: integrate, fade, draw */
  const F=S.field;let n=0,nr=0,ns=0;const M4=HUR.M4||(HUR.M4=new THREE.Matrix4()),Q=HUR.Q||(HUR.Q=new THREE.Quaternion()),E=HUR.E||(HUR.E=new THREE.Euler()),Vs=HUR.Vs||(HUR.Vs=new THREE.Vector3()),Vp=HUR.Vp||(HUR.Vp=new THREE.Vector3()),col=HUR.col||(HUR.col=new THREE.Color());
  for(let i=S.parts.length-1;i>=0;i--){const p=S.parts[i];p.age+=dt;if(p.age>=p.life){S.parts.splice(i,1);continue}
    if(p.follow){if(p.follow.dead){S.parts.splice(i,1);continue}const an=(p.fa=(p.fa??rnd(0,TAU))+dt*7),fr=.75;p.x=p.follow.x+Math.cos(an)*fr;p.z=p.follow.z+Math.sin(an)*fr;p.y+=dt*.6}
    else if(p.orbit===0){p.x+=p.vx*dt;p.z+=p.vz*dt;p.vx*=1-dt*2;p.vz*=1-dt*2;p.y+=p.up*dt}
    else hurField(S,p,dt,I,sp,S.end!=null);
    p.rot+=p.vrot*dt;const k=p.age/p.life,fade=Math.min(1,p.age/.25)*(1-Math.max(0,(k-.7)/.3));
    if(p.k==='rock'||p.k==='stick'){const IM=p.k==='rock'?S.rocks:S.sticks,cap=IM.instanceMatrix.count,ix=p.k==='rock'?nr:ns;if(ix<cap){const s=p.size*(k>.85?(1-k)/.15:1);E.set(p.rot,p.rot*.7,p.rot*.3);Q.setFromEuler(E);Vs.set(s,s,s);Vp.set(p.x-S.x,p.y,p.z-S.z);M4.compose(Vp,Q,Vs);IM.setMatrixAt(ix,M4);if(p.k==='rock')nr++;else ns++}continue}
    if(n>=F.N)continue;const sz=p.size*(p.k==='dust'||p.k==='mist'?(1+k*.6):1);F.P_[n*3]=p.x-S.x;F.P_[n*3+1]=p.k==='leaf'?p.y:Math.max(p.y,sz*.3);F.P_[n*3+2]=p.z-S.z;F.S[n]=sz;F.R[n]=p.rot;F.A[n]=p.a*fade;
    col.setHex(p.col);const lt=p.k==='leaf'?1:(.85+.15*I);F.C[n*3]=col.r*lt;F.C[n*3+1]=col.g*lt;F.C[n*3+2]=col.b*lt;F.T[n]=p.tile;n++}
  F.g.instanceCount=n;['iPos','iSize','iRot','iAlpha','iCol','iTile'].forEach(a=>F.g.attributes[a].needsUpdate=true);S.rocks.count=nr;S.rocks.instanceMatrix.needsUpdate=true;S.sticks.count=ns;S.sticks.instanceMatrix.needsUpdate=true;S.nr=nr;S.ns=ns;
  if(S.end!=null&&S.end>1.7&&!S.parts.length)hurStop(S)}
/* a gust: a short inclined air ribbon that leaves the funnel and flies outward */
function hurGust(S,an){const m=new THREE.Mesh(hurSheetGeo(.35,24),hurSheetMat({a0:an,turns:.35,rho0:S.R*.62,rho1:S.R,y0:.5,y1:1.8,w:1.5,tilt:1,speed:2.4,near:.45,len:4,time:S.time}));m.renderOrder=8;m.frustumCulled=false;const u=m.material.uniforms;u.uGrow.value=1;
  addFx(m,.55,(f,k,dt)=>{m.position.set(S.x,gY(S.x,S.z),S.z);m.scale.set(1+k*.7,1+k*.25,1+k*.7);u.uCenter.value.copy(m.position);u.uPh.value+=(dt||.016)*2.2;u.uOp.value=.75*Math.sin(Math.min(1,k)*Math.PI)})}
/* the end: the funnel slows and loses shape, the flows break into small vortices, dust and leaves are thrown out, a last wave goes over the ground */
function hurEndBegin(S){if(S.snd)HURS.stop(1.6);S.parts.forEach(p=>{p.life=Math.min(p.life,p.age+rnd(.7,1.4))});
  for(let i=0;i<4;i++){const a=i/4*TAU+rnd(-.3,.3),o={H:3.2,r0:.5,r1:.95,pow:.9,flare:.4,twist:3,wob:.35,sway:.5,speed:2.2,streak:3,bands:5,k:1,rise:1.2,band:.42,soft:.2,near:.5,steep:.2,col:0xe0e8ec,dust:0xa89880,dustH:.4,top:.8,time:S.time};
    const m=new THREE.Mesh(hurFunnelGeo(28,12),hurVortexMat(o));m.renderOrder=6;m.frustumCulled=false;const x0=S.x,z0=S.z;
    addFx(m,1.5,(f,k,dt)=>{const r=S.R*(.5+k*1.1);m.position.set(x0+Math.cos(a+k*2)*r,gY(x0,z0),z0+Math.sin(a+k*2)*r);const u=m.material.uniforms;u.uCenter.value.copy(m.position);u.uPh.value+=(dt||.016)*6*(1-k*.8);u.uGrow.value=Math.sin(Math.min(1,k*1.2)*Math.PI*.5+.6)*(1-k*.5);u.uOp.value=.5*(1-k)})}
  timers.push({t:.5,fn:()=>{hurWave(S.x,S.z,S.R*.4,S.R*1.7,.75,0xcfc4b0,.6);if(!HUR.list.includes(S))return;for(let k=0;k<24;k++){const a=k/24*TAU+rnd(-.1,.1),lf=k%4===0;hurPart(S,{k:lf?'leaf':'dust',x:S.x+Math.cos(a)*S.R*.45,z:S.z+Math.sin(a)*S.R*.45,y:rnd(.2,1),size:lf?rnd(.26,.38):rnd(.9,1.6),life:rnd(.7,1),col:lf?0x9ac050:0xbcb09a,a:lf?.95:.42,up:.15,orbit:0,vx:Math.cos(a)*rnd(9,13),vz:Math.sin(a)*rnd(9,13),vrot:rnd(-9,9)})}}})}
function hurStop(S){const i=HUR.list.indexOf(S);if(i<0)return;HUR.list.splice(i,1);if(HUR.st===S)HUR.st=null;if(S.tails)S.tails.forEach(o=>{if(o.userData.hurR)o.rotation.copy(o.userData.hurR)});scene.remove(S.grp);S.grp.traverse(o=>{if(o.material&&!CACHED.has(o.material))o.material.dispose();if(o.geometry&&!CACHED.has(o.geometry))o.geometry.dispose()});
  if(S.snd)HURS.stop(.3);if(!HUR.list.length)HUR.vort.value.set(0,0,0,0)}
/* the day dims under the storms; if other code changed the lights since our last frame, that value becomes the new base */
function hurLight(dim,fl){const L=HUR.lt||(HUR.lt={});if(L.s==null||sun.intensity!==L.s)L.s0=sun.intensity;if(L.h==null||hemi.intensity!==L.h)L.h0=hemi.intensity;
  sun.intensity=L.s0*(1-dim);hemi.intensity=L.h0*(1-dim*.5+.45*fl);L.s=sun.intensity;L.h=hemi.intensity;if(dim<=0&&fl<=0)HUR.lt=null}
/* after every storm has ticked: enemies get the strongest lift and the sum of jolts, the lights and the grass follow the storms */
function hurPost(){for(const [m,e] of HUR.mo)if(m.mesh){m.mesh.position.y+=e.L+e.y;m.mesh.position.x+=e.x;m.mesh.position.z+=e.z}
  let dim=0,fl=0,vs=null;for(const S of HUR.list){dim=Math.max(dim,S.dim||0);fl=Math.max(fl,S.flash||0);if(!vs||S===HUR.st)vs=S}
  if(HUR.list.length)UK.light.ask('hur',dim,fl);if(vs)HUR.vort.value.set(vs.x,vs.z,vs.R,vs.vw||0)}
let _hurScar=null;function hurScarTex(){if(_hurScar)return _hurScar;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.clearRect(0,0,256,256);g.translate(128,128);const r=hmRnd(17);
  for(let i=0;i<34;i++){const a0=r()*TAU,r0=20+r()*90,len=.6+r()*1.4;g.strokeStyle=`rgba(255,255,255,${.25+r()*.5})`;g.lineWidth=1+r()*3;g.beginPath();for(let s=0;s<=12;s++){const k=s/12,a=a0+k*len,rr=r0*(1-k*.35);s?g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):g.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.stroke()}
  _hurScar=new THREE.CanvasTexture(c);CACHED.add(_hurScar);return _hurScar}
/* her body leads the storm: arms rise as it gathers, spread wide when it forms, keep circling while it rages; the torso turns with the arms; cloth and hair whip in the wind */
function hurPose(S,dt,u){if(!u.armL||!u.armR)return;const t=S.t,own=S.own;let w,up;
  if(S.end==null){w=clamp(t/.35,0,1);up=t<1.05?clamp(t/1,0,1):Math.max(0,1-(t-1.05)/.35)}else{w=Math.max(0,1-S.end/.6);up=0}
  if(w<=0){if(S.tails&&!S.tailsBack){S.tailsBack=1;S.tails.forEach(o=>o.rotation.copy(o.userData.hurR))}return}const wide=1-up,ci=Math.sin(t*2.4)*.25*wide,A=PZ.armsUp,B=PZ.armsWide,mix=(a,b)=>a*up+b*wide;
  const set=(bone,ax,az,k)=>{bone.rotation.x+=(ax-bone.rotation.x)*k;bone.rotation.z+=(az-bone.rotation.z)*k};
  set(u.armL,mix(A.aLx,B.aLx)+ci,mix(A.aLz,B.aLz)-Math.abs(ci)*.3,w);set(u.armR,mix(A.aRx,B.aRx)-ci,mix(A.aRz,B.aRz)+Math.abs(ci)*.3,w);
  if(u.elbowL)u.elbowL.rotation.x+=(mix(A.eLx,B.eLx)-u.elbowL.rotation.x)*w;if(u.elbowR)u.elbowR.rotation.x+=(mix(A.eRx,B.eRx)-u.elbowR.rotation.x)*w;
  if(u.spine)u.spine.rotation.x+=(mix(A.sx,B.sx)-.05-u.spine.rotation.x)*w*.8;if(u.neck)u.neck.rotation.x+=(mix(A.nx,B.nx)-u.neck.rotation.x)*w*.7;
  if(u.chest)u.chest.rotation.y+=Math.sin(t*2.4)*.2*wide*w;
  /* cloth and hair: every hanging tail and ribbon flaps harder */
  if(!S.tails){S.tails=[];own.mesh.traverse(o=>{if(o.isMesh&&o.userData.r2cloth){o.userData.hurR=o.rotation.clone();S.tails.push(o)}})}
  const I=S.lastI||0;S.tails.forEach((o,i)=>{const b=o.userData.hurR,f=w*(.25+.35*I);o.rotation.x=b.x+(.35+.3*Math.sin(t*11+i*1.7))*f;o.rotation.z=b.z+Math.sin(t*9.3+i)*.25*f});
  if(typeof r2Follow==='function')r2Follow(own.mesh,u,own)}
/* the generic per-hit visuals (impact ring and stars, the class hit preset with its glowing torus, warm sparks) are not drawn for the storm's
   own damage ticks: the storm draws its own air bursts. Some of those visuals are wrapped late (at game start), so the guards are installed,
   outermost, when a storm starts. */
function hurQuietHooks(){const q=(f,self)=>{const g=function(){if(HUR.quiet)return;return f.apply(self||this,arguments)};g._hur=1;if(f._uk)g._uk=1;return g};
  if(!dmgArea._hur){const f=dmgArea;dmgArea=function(x,z,r,d,o){if(o&&o.nocrit&&o.col==='#d8fcff'&&P&&P.ch&&P.ch.type==='eye'&&!HUR.quiet){HUR.quiet=1;try{return f(x,z,r,d,o)}finally{HUR.quiet=0}}return f(x,z,r,d,o)};dmgArea._hur=1;if(f._uk)dmgArea._uk=1}
  const R=typeof SkillVFX!=='undefined'?SkillVFX:null;if(R&&R.impact&&!R.impact._hur)R.impact=q(R.impact,R);
  if(typeof impactFor==='function'&&!impactFor._hur)impactFor=q(impactFor);
  if(typeof sparks==='function'&&!sparks._hur)sparks=q(sparks)}
/* hooks: guards are in place before the first damage tick of a cast; start with the channel, run every frame, clean up with the world */
{const _us=useSkill;useSkill=function(){try{hurQuietHooks()}catch(e){}return _us.apply(this,arguments)}}
{const _up=update;update=function(dt){_up(dt);try{const c=P&&P.ch&&P.ch.type==='eye'?P.ch:null;if(c&&!HUR.list.some(S=>S.c===c))hurStart(c,P);
  if(HUR.list.length){HUR.mo.clear();for(const S of HUR.list.slice())hurTick(S,dt);hurPost();for(const S of HUR.list){const o=S.own;if(o&&o.mesh&&o.mesh.userData.s2&&!o.dead)hurPose(S,dt,o.mesh.userData)}}}catch(e){if(!HUR._err){HUR._err=1;console.error('hurricane',e)}}}}
{const _cw=clearWorld;clearWorld=function(){try{for(const S of HUR.list.slice())hurStop(S)}catch(e){}_cw()}}
/* co-op and the arena: a partner's or opponent's stand-in that channels the eye gets its own storm on this screen */
if(typeof netSyncRP==='function'){const _ns=netSyncRP;netSyncRP=function(g,d,dt){const r=_ns(g,d,dt);try{const rp=g&&g.rp;if(rp&&rp.ch&&rp.ch.type==='eye'&&!HUR.list.some(S=>S.c===rp.ch))hurStart(rp.ch,rp)}catch(e){}return r}}
