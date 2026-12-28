/* ultkit.js — shared toolkit for the remastered ultimates (built from «Око урагану»).
   Shells: one shader for surfaces of revolution (funnel / dome / torus), streaky noise bands, additive or normal, fire colour ramps.
   Ribbons: wide helical or arc sheets. Fields: camera-facing particles (smoke, dust, leaves, sparks, shards) in one draw each.
   Debris: tumbling instanced solids with gravity and bounces. Ground: running waves, glowing spots and cracks, decals.
   Sound: synthesized layers (noise sweeps, tones, booms, crackle, loops). Light: one ledger for every effect that dims or flashes the day.
   Pose: blends bones of a rig-2 hero toward a target pose. Life cycle: effects tick after the game update and are cleared with the world.
   Visual only: nothing here changes damage, ranges, timings or AI. */
const UK={fx:[],q:0,mutes:[],cast:{},castPre:{},sk:{},skPre:{},tagHit:{},geo:{},tex:{},frame:0,mo:new Map()};
/* visual offsets for enemy meshes this frame (lift, jolts): the strongest lift wins, jolts add; the game resets mesh positions every frame */
const ukMob=(m,L,x,z)=>{let e=UK.mo.get(m);if(!e)UK.mo.set(m,e={L:0,x:0,z:0});e.L=Math.max(e.L,L||0);e.x+=x||0;e.z+=z||0};
const ukLow=()=>typeof PREFS!=='undefined'&&PREFS.quality==='low';
const ukSm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const ukNear=(x,z)=>!P||Math.hypot(P.x-x,P.z-z)<26;
const UK_NOISE=`float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.,w=0.;for(int i=0;i<OCT;i++){s+=a*nz(p);w+=a;p=p*2.03+vec2(1.7,9.2);a*=.5;}return s/w;}
float pn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,per),b=mod(i.x+1.,per);return mix(mix(hh(vec2(a,i.y)),hh(vec2(b,i.y)),f.x),mix(hh(vec2(a,i.y+1.)),hh(vec2(b,i.y+1.)),f.x),f.y);}`;

/* ---------- shells ---------- */
function ukShellGeo(seg,rings){const k='f'+seg+'_'+rings;if(UK.geo[k])return UK.geo[k];const pos=[],uv=[],idx=[];
  for(let j=0;j<=rings;j++)for(let i=0;i<=seg;i++){pos.push(0,0,0);uv.push(i/seg,j/rings)}
  for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uvv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,5,0),18);CACHED.add(g);return UK.geo[k]=g}
/* o: shape 0 funnel (r0 at the ground → r1 at the top, height H) · 1 dome (radius r0, height H) · 2 torus (ring radius r0, tube r1, centre height H);
   bands/k/streak/rise/speed: helical noise bands; band/soft: coverage; col/dust/top colours (dustH, topH: where they change); hi: crest colour;
   add: additive; hot: extra brightness on crests (fire, energy); fres: 0 = volume, 1 = only a glowing rim; near: how see-through the near side is */
function ukShellMat(o){const oct=ukLow()?2:3,C=c=>new THREE.Color(c);return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,extensions:{derivatives:true},blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,
  uniforms:{uT:o.time||{value:0},uPh:{value:Math.random()*6},uShape:{value:o.shape||0},uH:{value:o.H??4},uR0:{value:o.r0??3},uR1:{value:o.r1??1},uPow:{value:o.pow??.75},uFlare:{value:o.flare??0},uTwist:{value:o.twist??1.5},uWob:{value:o.wob??.15},uSway:{value:o.sway??0},uGrow:{value:o.grow??1},uGrowMin:{value:o.growMin??.35},uSeed:{value:Math.random()*10},
    uOp:{value:o.op??0},uSpeed:{value:o.speed??1.2},uStreak:{value:o.streak??4},uBands:{value:o.bands??6},uK:{value:o.k??1.5},uRise:{value:o.rise??.6},uBand:{value:o.band??.42},uSoft:{value:o.soft??.2},uTop:{value:o.top??.82},uNear:{value:o.near??.3},uSteep:{value:o.steep??.3},uFil:{value:o.fil??.3},
    uCol:{value:C(o.col??0xdde8ee)},uDust:{value:C(o.dust??o.col??0xdde8ee)},uTopC:{value:C(o.topc??o.col??0xdde8ee)},uHi:{value:C(o.hi??0xffffff)},uDustH:{value:o.dustH??.3},uTopH:{value:o.topH??2},uHot:{value:o.hot??0},uFres:{value:o.fres??0},uLit:{value:o.lit??1},uCenter:{value:new THREE.Vector3()},uSun:{value:new THREE.Vector3(.5,.8,.3).normalize()}},
  vertexShader:`#define OCT ${oct}
uniform float uT,uPh,uShape,uH,uR0,uR1,uPow,uFlare,uTwist,uWob,uSway,uGrow,uGrowMin,uSeed;attribute vec2 uvv;varying vec2 vUv;varying vec3 vW;varying vec3 vN;
${UK_NOISE}
void main(){float v=uvv.y;float ang=uvv.x*6.2831853+uPh+v*uTwist+v*.6*sin(uT*.5+uSeed);float wob=1.+uWob*(pn(vec2(uvv.x*5.+uT*.6,v*2.6-uT*.8+uSeed),5.)-.5)*2.;float gr=mix(uGrowMin,1.,uGrow);vec3 p,n;
 if(uShape<.5){float r=mix(uR0,uR1,pow(v,uPow));r*=1.+uFlare*max(0.,1.-v/.12);r*=wob*(1.+.06*sin(uT*1.3+v*3.+uSeed))*gr;vec2 sw=vec2(sin(uT*.9+v*2.3+uSeed),cos(uT*.7+v*1.9+uSeed))*uSway*v*v;p=vec3(cos(ang)*r+sw.x,v*uH*uGrow,sin(ang)*r+sw.y);n=vec3(cos(ang),.15,sin(ang));}
 else if(uShape<1.5){float f=v*1.5707963;float r=uR0*cos(f)*wob*gr;p=vec3(cos(ang)*r,uH*sin(f)*wob*gr,sin(ang)*r);n=vec3(cos(ang)*cos(f),sin(f),sin(ang)*cos(f));}
 else{float f=v*6.2831853;float r=(uR0+uR1*cos(f)*wob)*gr;p=vec3(cos(ang)*r,uH+uR1*sin(f)*wob*gr,sin(ang)*r);n=vec3(cos(ang)*cos(f),sin(f),sin(ang)*cos(f));}
 vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=n;vUv=uvv;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`#define OCT ${oct}
uniform float uT,uOp,uSpeed,uStreak,uBands,uK,uRise,uBand,uSoft,uTop,uNear,uSteep,uDustH,uTopH,uHot,uFres,uLit,uFil,uShape,uSeed;uniform vec3 uCol,uDust,uTopC,uHi,uCenter,uSun;varying vec2 vUv;varying vec3 vW;varying vec3 vN;
${UK_NOISE}
vec3 pat(float u,float v){float hs=v*uBands-u*uK+sin(u*6.2831853+uT*.6+uSeed)*.6+sin(u*12.566371-uT*.45+uSeed*1.7)*.25-uT*uRise,y=u*uStreak-uT*uSpeed*.12;
 return vec3(fbm(vec2(hs,y)),nz(vec2(hs*2.+1.7,y*2.-uT*uSpeed*.18)),fbm(vec2(u*3.+uT*.15,v*2.2-uT*.35+uSeed)));}
vec3 seam(vec3 a,vec3 b,float w){return .5+(mix(a,b,w)-.5)/sqrt(w*w+(1.-w)*(1.-w));}
void main(){float v=vUv.y,u=vUv.x;
 float fw=fwidth(v*uBands);vec3 pp=pat(u,v);if(u>.8)pp=seam(pp,pat(u-1.,v),smoothstep(.8,1.,u));if(uShape>1.5&&v>.85)pp=seam(pp,pat(u,v-1.),smoothstep(.85,1.,v));
 float n=mix(pp.x,.5,smoothstep(.45,1.1,fw)),nb=clamp((n-.5)*2.4+.5,0.,1.),n2=pp.z,fil=pow(1.-abs(pp.y*2.-1.),9.)*(1.-smoothstep(.12,.35,fw));
 float a=(smoothstep(uBand,uBand+uSoft,nb)*(.5+.5*smoothstep(.3,.7,n2))+fil*uFil)*uOp;
 if(uShape<1.5)a*=smoothstep(0.,.06,v)*(1.-smoothstep(uTop,1.,v));
 vec3 V=normalize(cameraPosition-vW),N=normalize(vN);
 vec2 rd=normalize(vW.xz-uCenter.xz+.0001);float face=dot(rd,normalize(V.xz+.0001)),stp=smoothstep(.45,.85,V.y);a*=mix(1.,mix(uNear,max(uNear,.45),stp),smoothstep(-.15,.55,face));
 float g=1.-abs(dot(N,V));a*=mix((.6+.7*g*g)*mix(1.6,1.,stp),.02+g*g*1.8,uFres);
 a*=1.-uSteep*stp*smoothstep(.3,.9,v);
 a*=smoothstep(2.5,8.,distance(cameraPosition,vW));
 vec3 col=mix(uDust,uCol,smoothstep(0.,uDustH,v));col=mix(col,uTopC,smoothstep(uTopH,1.,v));
 col*=mix(1.,(.88+.3*max(0.,dot(N,uSun))),uLit)*(.7+.45*nb)*(1.+uHot*nb*nb);col=mix(col,uHi,clamp(fil*.6+smoothstep(.75,1.,nb)*.3,0.,1.));col*=mix(1.,.74,g*g*(1.-stp*.6)*(1.-uFres)*uLit);
 gl_FragColor=vec4(col,clamp(a,0.,1.));}`})}
/* a shell mesh with its own clock; s.u = uniforms */
function ukShell(o,parent){const m=new THREE.Mesh(ukShellGeo(o.seg||48,o.rings||(o.shape===2?16:22)),ukShellMat(o));m.frustumCulled=false;m.renderOrder=o.ro??5;(parent||scene).add(m);m.userData.o=o;return {m,u:m.material.uniforms,o}}

/* ---------- ribbons: wide sheets wound round a centre (helix) or flying out as arcs ---------- */
function ukRibbonGeo(seg){const k='r'+seg;if(UK.geo[k])return UK.geo[k];const pos=[],uv=[],idx=[];for(let i=0;i<=seg;i++)for(let w=0;w<2;w++){pos.push(0,0,0);uv.push(i/seg,w)}
  for(let i=0;i<seg;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uvv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,4,0),18);CACHED.add(g);return UK.geo[k]=g}
function ukRibbon(o,parent){const oct=ukLow()?2:3;const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending,
  uniforms:{uT:o.time||{value:0},uPh:{value:0},uA0:{value:o.a0||0},uTurns:{value:o.turns??1},uRho0:{value:o.rho0??3},uRho1:{value:o.rho1??2},uY0:{value:o.y0??.3},uY1:{value:o.y1??3},uW:{value:o.w??1.2},uTilt:{value:o.tilt??.7},uWob:{value:o.wob??.2},uSeed:{value:Math.random()*20},uOp:{value:0},uGrow:{value:1},
    uCol:{value:new THREE.Color(o.col??0xeef4f8)},uHi:{value:new THREE.Color(o.hi??0xffffff)},uNear:{value:o.near??.3},uCenter:{value:new THREE.Vector3()},uSpeed:{value:o.speed??1.6},uLen:{value:o.len??8},uHot:{value:o.hot??0},uTail:{value:o.tail??0}},
  vertexShader:`#define OCT ${oct}
uniform float uT,uPh,uA0,uTurns,uRho0,uRho1,uY0,uY1,uW,uTilt,uWob,uSeed,uGrow;attribute vec2 uvv;varying vec2 vUv;varying vec3 vW;
${UK_NOISE}
void main(){float s=uvv.x;float ang=uA0+s*uTurns*6.2831853+uPh;float wd=(uvv.y-.5)*uW*(.6+.8*nz(vec2(s*6.+uSeed,uT*.5)));
 float rho=(mix(uRho0,uRho1,s)*(1.+uWob*(nz(vec2(s*4.+uSeed,uT*.7))-.5)*2.)+wd*sin(uTilt))*mix(.4,1.,uGrow);
 float y=mix(uY0,uY1,s)*mix(.2,1.,uGrow)+wd*cos(uTilt)+sin(s*9.+uT*2.+uSeed)*.25;
 vec4 w=modelMatrix*vec4(cos(ang)*rho,max(.05,y),sin(ang)*rho,1.);vW=w.xyz;vUv=uvv;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`#define OCT ${oct}
uniform float uT,uOp,uNear,uSpeed,uSeed,uLen,uHot,uTail;uniform vec3 uCol,uHi,uCenter;varying vec2 vUv;varying vec3 vW;
${UK_NOISE}
void main(){float n=fbm(vec2(vUv.x*uLen-uT*uSpeed,vUv.y*1.8+uSeed));float n2=nz(vec2(vUv.x*uLen*.2-uT*uSpeed*.4,uSeed+3.));
 float a=smoothstep(.38,.58,n)*(.45+.55*n2)*uOp;a*=mix(smoothstep(0.,.1,vUv.x)*(1.-smoothstep(.8,1.,vUv.x)),pow(vUv.x,1.6)*(1.-smoothstep(.97,1.,vUv.x)),uTail);a*=1.-pow(abs(vUv.y-.5)*2.,2.2);
 vec3 V=normalize(cameraPosition-vW);vec2 rd=normalize(vW.xz-uCenter.xz+.0001);float face=dot(rd,normalize(V.xz+.0001));a*=mix(1.,uNear,smoothstep(-.1,.6,face));
 a*=smoothstep(2.5,8.,distance(cameraPosition,vW));
 vec3 col=uCol*(.84+.3*n)*(1.+uHot*n*n);col=mix(col,uHi,uTail*smoothstep(.75,1.,vUv.x)*.6);col=mix(col,uHi,smoothstep(.68,.9,n)*.35);gl_FragColor=vec4(col,clamp(a,0.,1.));}`});
  const m=new THREE.Mesh(ukRibbonGeo(o.seg||64),mat);m.frustumCulled=false;m.renderOrder=o.ro??7;(parent||scene).add(m);return {m,u:mat.uniforms,o}}

/* ---------- atlas (4×2 tiles): 0 soft cloud · 1 leaf · 2 glow · 3 shard · 4 flame · 5 dense smoke · 6 sparkle · 7 streak ---------- */
function ukAtlas(){if(UK.tex.atlas)return UK.tex.atlas;const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');const r=hmRnd(7);
  /* tile i sits at column i%4, row i/4 counted from the bottom (the texture is flipped) */
  const T=(i,f)=>{g.save();g.translate((i%4)*128,(1-Math.floor(i/4))*128);g.beginPath();g.rect(0,0,128,128);g.clip();f();g.restore()};
  const rad=(x,y,R,a0)=>{const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,`rgba(255,255,255,${a0})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,TAU);g.fill()};
  T(0,()=>{for(let i=0;i<9;i++)rad(40+r()*48,40+r()*48,18+r()*20,.55)});
  T(1,()=>{g.translate(64,64);g.rotate(.3);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-46);g.quadraticCurveTo(34,-10,0,46);g.quadraticCurveTo(-34,-10,0,-46);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;g.beginPath();g.moveTo(0,-40);g.lineTo(0,42);g.stroke()});
  T(2,()=>{const gr=g.createRadialGradient(64,64,0,64,64,62);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,'rgba(255,255,255,.85)');gr.addColorStop(.45,'rgba(255,255,255,.25)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)});
  T(3,()=>{g.translate(64,64);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-54);g.lineTo(14,-8);g.lineTo(8,40);g.lineTo(-4,56);g.lineTo(-12,10);g.lineTo(-8,-30);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.moveTo(0,-54);g.lineTo(8,40);g.lineTo(-4,56);g.closePath();g.fill()});
  T(4,()=>{const L=(w,top,a)=>{const gr=g.createLinearGradient(0,122,0,top);gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(.55,`rgba(255,255,255,${a*.6})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.moveTo(64-w,118);
      g.bezierCurveTo(64-w*1.3,80,64-w*.4,48,64+w*.15,top);g.bezierCurveTo(64+w*.5,52,64+w*1.3,82,64+w,118);g.quadraticCurveTo(64,128,64-w,118);g.fill()};L(34,8,.75);L(20,30,.9);rad(64,104,24,.9)});
  T(5,()=>{for(let i=0;i<14;i++)rad(34+r()*60,34+r()*60,16+r()*22,.8)});
  T(6,()=>{g.translate(64,64);rad(0,0,22,1);g.fillStyle='rgba(255,255,255,.95)';for(let k=0;k<4;k++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,-60);g.lineTo(5,-6);g.lineTo(-5,-6);g.closePath();g.fill()}});
  T(7,()=>{const gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.ellipse(64,64,62,7,0,0,TAU);g.fill()});
  const t=new THREE.CanvasTexture(c);CACHED.add(t);return UK.tex.atlas=t}

/* ---------- particle field: one instanced draw; world-space particles with drag, gravity, updraft, orbit, follow ---------- */
function ukField(N,add,parent){const base=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=base.index;g.setAttribute('position',base.attributes.position);g.setAttribute('uv',base.attributes.uv);
  const A={iPos:new Float32Array(N*3),iSize:new Float32Array(N),iRot:new Float32Array(N),iAlpha:new Float32Array(N),iCol:new Float32Array(N*3),iTile:new Float32Array(N)},sz={iPos:3,iCol:3};
  for(const k in A){const b=new THREE.InstancedBufferAttribute(A[k],sz[k]||1);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b)}g.instanceCount=0;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{uMap:{value:ukAtlas()}},
    vertexShader:`attribute vec3 iPos;attribute float iSize,iRot,iAlpha,iTile;attribute vec3 iCol;varying vec2 vUv;varying float vA;varying vec3 vC;
void main(){vec4 mv=modelViewMatrix*vec4(iPos,1.);float c=cos(iRot),s=sin(iRot);vec2 q=vec2(position.x*c-position.y*s,position.x*s+position.y*c)*iSize;vA=iAlpha*smoothstep(1.5,5.5,-mv.z);mv.xy+=q;vUv=vec2((uv.x+mod(iTile,4.))*.25,(uv.y+floor(iTile/4.))*.5);vC=iCol;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D uMap;varying vec2 vUv;varying float vA;varying vec3 vC;void main(){vec4 t=texture2D(uMap,vUv);float a=t.a*vA;if(a<.006)discard;gl_FragColor=vec4(vC*t.rgb,a);}`});
  const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=add?10:9;(parent||scene).add(mesh);
  const F={mesh,g,A,N,parts:[],add,c0:new THREE.Color(),c1:new THREE.Color(),
    /* p: x y z, vx vy vz, drag, g (gravity), up (updraft), life, s0 s1 (size), a, col col2, tile (0 cloud,1 leaf,2 glow,3 shard), rot vrot, orb {x,z,w,pull,k}, follow {x,z}, fin fout */
    spawn(o){if(F.parts.length>=N*1.15)return null;const p=Object.assign({vx:0,vy:0,vz:0,drag:0,g:0,up:0,life:1,age:0,s0:1,s1:1,a:1,col:0xffffff,tile:0,rot:Math.random()*TAU,vrot:0,fin:.15,fout:.35,ground:true},o);
      F.c0.setHex(p.col);p.r0=F.c0.r;p.g0=F.c0.g;p.b0=F.c0.b;F.c0.setHex(p.col2??p.col);p.r1=F.c0.r;p.g1=F.c0.g;p.b1=F.c0.b;F.parts.push(p);return p},
    tick(dt){let n=0;const P_=A.iPos,S_=A.iSize,R_=A.iRot,Al=A.iAlpha,C_=A.iCol,T_=A.iTile;
      for(let i=F.parts.length-1;i>=0;i--){const p=F.parts[i];p.age+=dt;if(p.age>=p.life||(p.follow&&p.follow.dead)){F.parts.splice(i,1);continue}
        if(p.orb){const o=p.orb,dx=p.x-o.x,dz=p.z-o.z,r=Math.hypot(dx,dz)+1e-3,tx=-dz/r,tz=dx/r,w=o.w*(o.fall?Math.pow((o.r||r)/r,o.fall):1),k=Math.min(1,dt*(o.k??4));
          p.vx+=(tx*w*r-dx/r*(o.pull||0)-p.vx)*k;p.vz+=(tz*w*r-dz/r*(o.pull||0)-p.vz)*k}
        if(p.drag){const d=Math.max(0,1-p.drag*dt);p.vx*=d;p.vz*=d;p.vy*=d}
        if(p.home){const o=p.home,dx=o.x-p.x,dz=o.z-p.z,dy=gY(o.x,o.z)+(p.hy??1.2)+(o.y||0)-p.y,d=Math.hypot(dx,dy,dz)+1e-3,k=Math.min(1,dt*(p.hk||5)),sp=p.hs||9;p.vx+=(dx/d*sp-p.vx)*k;p.vy+=(dy/d*sp-p.vy)*k;p.vz+=(dz/d*sp-p.vz)*k;if(d<.45){p.age=p.life;continue}}
        p.vy+=(p.up-p.g)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.follow){p.x+=p.follow.x-(p.fx??p.follow.x);p.z+=p.follow.z-(p.fz??p.follow.z);p.fx=p.follow.x;p.fz=p.follow.z}
        p.rot+=p.vrot*dt;if(p.ground){const gy=gY(p.x,p.z)+.04+(p.tile===1?0:p.s0*.25);if(p.y<gy){p.y=gy;if(p.vy<0)p.vy*=-.2;p.vx*=.8;p.vz*=.8}}
        if(n>=N)continue;const k=p.age/p.life,f=Math.min(1,p.age/Math.max(.001,p.fin))*Math.min(1,(1-k)/Math.max(.001,p.fout));
        P_[n*3]=p.x;P_[n*3+1]=p.y;P_[n*3+2]=p.z;S_[n]=p.s0+(p.s1-p.s0)*k;R_[n]=p.rot;Al[n]=p.a*f;C_[n*3]=p.r0+(p.r1-p.r0)*k;C_[n*3+1]=p.g0+(p.g1-p.g0)*k;C_[n*3+2]=p.b0+(p.b1-p.b0)*k;T_[n]=p.tile;n++}
      g.instanceCount=n;for(const k in A)g.attributes[k].needsUpdate=true;return F.parts.length},
    kill(){F.parts.length=0;if(F.mesh.parent)F.mesh.parent.remove(F.mesh);g.dispose();m.dispose()}};
  return F}

/* ---------- debris: tumbling solids with gravity, ground bounces and friction ---------- */
function ukGeo(kind){return hmG('uk_'+kind,()=>{switch(kind){case 'rock':return new THREE.DodecahedronGeometry(.2,0);case 'shard':{const g=new THREE.OctahedronGeometry(.18,0);g.scale(.7,2.2,.7);return g}
  case 'bone':{const g=new THREE.CylinderGeometry(.045,.06,.55,6);g.rotateZ(Math.PI/2);return g}case 'plank':return new THREE.BoxGeometry(.08,.08,.7);case 'chunk':return new THREE.IcosahedronGeometry(.14,0);case 'blade':{const g=new THREE.ConeGeometry(.08,.7,4);g.rotateX(Math.PI/2);return g}
  case 'feather':{const g=new THREE.PlaneGeometry(.12,.45);return g}case 'shaft':return new THREE.BoxGeometry(.035,.035,.85);default:return new THREE.TetrahedronGeometry(.2,0)}})}
function ukDebris(kind,N,mat,parent){const m=new THREE.InstancedMesh(ukGeo(kind),mat,N);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.castShadow=false;m.frustumCulled=false;(parent||scene).add(m);
  const D={mesh:m,N,parts:[],M:new THREE.Matrix4(),Q:new THREE.Quaternion(),E:new THREE.Euler(0,0,0,'YXZ'),Vp:new THREE.Vector3(),Vs:new THREE.Vector3(),
    spawn(o){if(D.parts.length>=N)return null;const p=Object.assign({vx:0,vy:0,vz:0,g:16,life:2,age:0,s:1,rx:Math.random()*6,ry:Math.random()*6,rz:Math.random()*6,sx:rnd(-6,6),sy:rnd(-6,6),sz:rnd(-6,6),bounce:.35,fric:.6,drag:0,ground:true},o);D.parts.push(p);return p},
    tick(dt){let n=0;for(let i=D.parts.length-1;i>=0;i--){const p=D.parts[i];p.age+=dt;if(p.age>=p.life){D.parts.splice(i,1);continue}
        if(p.orb){const o=p.orb,dx=p.x-o.x,dz=p.z-o.z,r=Math.hypot(dx,dz)+1e-3,k=Math.min(1,dt*(o.k??3));p.vx+=(-dz/r*o.w*r-dx/r*(o.pull||0)-p.vx)*k;p.vz+=(dx/r*o.w*r-dz/r*(o.pull||0)-p.vz)*k;if(o.lift!=null)p.vy+=((o.lift-p.y+gY(p.x,p.z))*2-p.vy)*k}
        if(p.drag){const d=Math.max(0,1-p.drag*dt);p.vx*=d;p.vz*=d}
        p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const sp=p.rest?0:1;p.rx+=p.sx*dt*sp;p.ry+=p.sy*dt*sp;p.rz+=p.sz*dt*sp;
        if(p.ground){const gy=gY(p.x,p.z)+p.s*.12;if(p.y<gy){p.y=gy;if(p.vy<-1.5){p.vy*=-p.bounce;p.vx*=p.fric;p.vz*=p.fric;p.sx*=.6;p.sy*=.6;p.sz*=.6}else{p.vy=0;p.vx*=Math.max(0,1-dt*6);p.vz*=Math.max(0,1-dt*6);if(Math.abs(p.vx)+Math.abs(p.vz)<.2)p.rest=1}}}
        if(n>=N)continue;const k=p.age/p.life,s=p.s*(k>.85?(1-k)/.15:1)*(p.grow?Math.min(1,p.age/p.grow):1);D.E.set(p.rx,p.ry,p.rz);D.Q.setFromEuler(D.E);D.Vs.set(s*(p.sxs||1),s*(p.sys||1),s*(p.szs||1));D.Vp.set(p.x,p.y,p.z);D.M.compose(D.Vp,D.Q,D.Vs);m.setMatrixAt(n,D.M);n++}
      m.count=n;m.instanceMatrix.needsUpdate=true;return D.parts.length},
    kill(){D.parts.length=0;if(m.parent)m.parent.remove(m);m.dispose&&m.dispose()}};
  return D}

/* ---------- textures for the ground ---------- */
function ukCanvasTex(key,size,draw){if(UK.tex[key])return UK.tex[key];const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size,hmRnd(key.length*13+7));const t=new THREE.CanvasTexture(c);CACHED.add(t);return UK.tex[key]=t}
const UKT={
  dust:()=>ukCanvasTex('dust',256,(g,s,r)=>{const gr=g.createRadialGradient(128,128,40,128,128,127);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.6,'rgba(255,255,255,.16)');gr.addColorStop(.87,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);
    g.globalCompositeOperation='destination-out';for(let i=0;i<80;i++){const a=r()*TAU,rr=64+r()*60;g.fillStyle=`rgba(0,0,0,${.2+r()*.5})`;g.beginPath();g.ellipse(128+Math.cos(a)*rr,128+Math.sin(a)*rr,5+r()*12,2+r()*4,a+1.57,0,TAU);g.fill()}}),
  ring:()=>ukCanvasTex('ring',256,(g)=>{const gr=g.createRadialGradient(128,128,70,128,128,127);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.7,'rgba(255,255,255,.08)');gr.addColorStop(.9,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256)}),
  glow:()=>ukCanvasTex('glow',128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,63);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}),
  cracks:()=>ukCanvasTex('cracks',512,(g,s,r)=>{g.translate(256,256);g.lineCap='round';for(let i=0;i<16;i++){let a=i/16*TAU+r()*.3,x=0,y=0,w=7;g.strokeStyle='rgba(255,255,255,.95)';
    for(let k=0;k<9;k++){const L=18+r()*24;a+=(r()-.5)*.7;const nx=x+Math.cos(a)*L,ny=y+Math.sin(a)*L;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.stroke();if(r()<.35){const b=a+(r()<.5?.8:-.8);g.lineWidth=w*.5;g.beginPath();g.moveTo(nx,ny);g.lineTo(nx+Math.cos(b)*L*.7,ny+Math.sin(b)*L*.7);g.stroke()}x=nx;y=ny;w*=.84;if(Math.hypot(x,y)>240)break}}}),
  scorch:()=>ukCanvasTex('scorch',256,(g,s,r)=>{for(let i=0;i<40;i++){const a=r()*TAU,d=r()*70,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,R=20+r()*46,gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,TAU);g.fill()}}),
  rune:()=>ukCanvasTex('rune',512,(g,s,r)=>{g.translate(256,256);g.strokeStyle='#fff';g.fillStyle='#fff';const ring=(R,w)=>{g.lineWidth=w;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke()};ring(240,6);ring(226,2);ring(150,4);ring(138,2);
    for(let i=0;i<24;i++){const a=i/24*TAU;g.save();g.rotate(a);g.lineWidth=3;g.beginPath();const t=r();if(t<.33){g.moveTo(0,-160);g.lineTo(8,-182);g.lineTo(-8,-204);g.lineTo(0,-218)}else if(t<.66){g.moveTo(-8,-170);g.lineTo(8,-170);g.moveTo(0,-160);g.lineTo(0,-214);g.moveTo(-6,-200);g.lineTo(6,-208)}else{g.arc(0,-190,12,0,TAU);g.moveTo(0,-178);g.lineTo(0,-160)}g.stroke();g.restore()}
    for(let i=0;i<6;i++){const a=i/6*TAU,b=a+TAU/3;g.lineWidth=3;g.beginPath();g.moveTo(Math.cos(a)*138,Math.sin(a)*138);g.lineTo(Math.cos(b)*138,Math.sin(b)*138);g.stroke()}ring(40,3)}),
  rays:()=>ukCanvasTex('rays',256,(g,s,r)=>{g.translate(128,128);for(let i=0;i<28;i++){const a=r()*TAU,w=.04+r()*.07,L=60+r()*66;const gr=g.createLinearGradient(0,0,Math.cos(a)*L,Math.sin(a)*L);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.35,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.arc(0,0,L,a-w,a+w);g.closePath();g.fill()}}),
  claw:()=>ukCanvasTex('claw',256,(g,s,r)=>{g.lineCap='round';for(let i=0;i<3;i++){g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=10-i;g.beginPath();g.moveTo(60+i*45,30);g.quadraticCurveTo(110+i*40,128,70+i*45,230);g.stroke()}})};
/* a flat mesh on the ground that grows from r0 to r1, fades in and out; add=true for glows */
function ukGround(x,z,r0,r1,life,col,op,tex,add,rot,ease){const m=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:tex,color:col,transparent:true,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-2,fog:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));
  m.rotation.y=rot??Math.random()*TAU;m.renderOrder=add?4:2;addFx(m,life,(f,k)=>{const q=ease===false?k:1-Math.pow(1-k,2.2),s=r0+(r1-r0)*q;m.scale.set(s,1,s);m.position.set(x,gY(x,z)+.08,z);m.material.opacity=op*(k<.08?k/.08:1)*(ease===false?(k>.7?(1-k)/.3:1):Math.pow(1-k,1.4))});return m}
const ukWave=(x,z,r0,r1,life,col,op)=>ukGround(x,z,r0,r1,life,col,op,UKT.dust(),false);
/* a glowing spot (or cracks) that holds, then fades: f(k) gives the brightness over life */
function ukGlow(x,z,r,col,op,life,tex,f){const m=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:tex||UKT.glow(),color:col,transparent:true,depthWrite:false,opacity:0,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,fog:false}));
  m.rotation.y=Math.random()*TAU;m.scale.set(r,1,r);m.renderOrder=4;addFx(m,life,(e,k)=>{m.position.set(x,gY(x,z)+.1,z);m.material.opacity=op*(f?f(k,e.t):Math.min(1,k/.05)*Math.pow(1-k,1.2))});return m}

/* ---------- particle explosions: fire tongues bursting out and up, rolling dense smoke, embers; o.fire additive field, o.smoke normal field ---------- */
function ukBlast(o){const x=o.x,z=o.z,gy=o.y??gY(x,z),r=o.r||3,n=(o.n||1)*(ukLow()?.5:1),k=r/3;
  if(o.fire)for(let i=0;i<34*n;i++){const an=rnd(0,TAU),el=rnd(.1,1.25),sp=rnd(2.5,7)*k;o.fire.spawn({x:x+rnd(-.3,.3),y:gy+.5,z:z+rnd(-.3,.3),vx:Math.cos(an)*sp*Math.cos(el),vz:Math.sin(an)*sp*Math.cos(el),vy:sp*Math.sin(el)+1,drag:3.2,up:2.2,tile:i%3?4:2,s0:rnd(1,1.8)*k,s1:rnd(2.2,3.4)*k,a:.95,col:o.c0??0xfff2b8,col2:o.c1??0xff3a10,rot:rnd(-.35,.35),life:rnd(.32,.6),fin:.03,fout:.6,ground:false})}
  if(o.smoke)for(let i=0;i<26*n;i++){const an=rnd(0,TAU),sp=rnd(1.5,5.5)*k;o.smoke.spawn({x:x+Math.cos(an)*.5,y:gy+rnd(.4,1.4)*k,z:z+Math.sin(an)*.5,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(.8,2.6)*(o.rise??1),up:.8*(o.rise??1),drag:1.7,tile:5,s0:rnd(1.2,2)*k,s1:rnd(3,4.6)*k,a:o.sa??.55,col:o.s0??0x3a3028,col2:o.s1??0x8a8078,life:rnd(1.5,2.6),fin:.12,fout:.6,ground:false})}
  if(o.embers)for(let i=0;i<30*n;i++){const an=rnd(0,TAU),sp=rnd(4,12)*k;o.embers.spawn({x,y:gy+.5,z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(3,9),g:12,drag:1,tile:2,s0:.3,s1:.08,a:1,col:o.e0??0xfff0b0,col2:o.e1??0xff6a20,life:rnd(.5,1)})}}

/* ---------- sound ---------- */
const UKS={
  ok(){return typeof AC!=='undefined'&&AC&&!muted&&AC.state!=='closed'},out(){return (typeof sxBus==='function'&&sxBus())||master},
  buf(){if(UKS._b)return UKS._b;const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=l*.97+w*.03;d[i]=w*.6+l*3}return UKS._b=b},
  /* filtered noise sweep */
  burst(f0,f1,dur,vol,type='bandpass',q=1.4,dl=0){if(!UKS.ok())return;try{const t=AC.currentTime+dl,s=AC.createBufferSource();s.buffer=UKS.buf();const f=AC.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.08,dur*.25));g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(UKS.out());s.start(t,Math.random());s.stop(t+dur+.05)}catch(e){}},
  /* oscillator glide */
  tone(f0,f1,dur,vol,type='sine',dl=0,att=.02){if(!UKS.ok())return;try{const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(UKS.out());o.start(t);o.stop(t+dur+.05)}catch(e){}},
  boom(v=1,f0=95,f1=32,dur=1.1,dl=0){UKS.tone(f0,f1,dur,.5*v,'sine',dl,.01);UKS.burst(900,120,dur*.8,.38*v,'lowpass',.8,dl)},
  clang(f=520,v=.25,dl=0){[1,2.76,5.4].forEach((m,i)=>UKS.tone(f*m,f*m*.98,1.2/(i+1),v/(i+1.4),'triangle',dl,.004))},
  crackle(dur=.4,v=.12,dl=0){for(let i=0;i<6;i++)UKS.burst(rnd(2500,6000),rnd(1500,3000),rnd(.03,.08),v*rnd(.5,1),'bandpass',3,dl+rnd(0,dur))},
  whoosh(dur=.5,v=.2,lo=300,hi=1800,dl=0){UKS.burst(lo,hi,dur,v,'bandpass',1.1,dl)},
  /* a looping bed: layers [{type,f,q,g}] (noise through filters) + optional sub tone; level(k) scales it; stop(T) fades it */
  loop(layers,sub){if(!UKS.ok())return null;try{const t=AC.currentTime,src=AC.createBufferSource();src.buffer=UKS.buf();src.loop=true;const out=UKS.out(),G=[];
    layers.forEach(L=>{const f=AC.createBiquadFilter();f.type=L.type||'bandpass';f.frequency.value=L.f;f.Q.value=L.q??1;const g=AC.createGain();g.gain.value=0;src.connect(f);f.connect(g);g.connect(out);G.push({g,f,L})});
    let o=null,og=null;if(sub){o=AC.createOscillator();o.type=sub.type||'sine';o.frequency.value=sub.f;og=AC.createGain();og.gain.value=0;o.connect(og);og.connect(out);o.start(t)}src.start(t,Math.random());
    const h={level(k){const t=AC.currentTime;G.forEach(({g,L})=>g.gain.setTargetAtTime((L.g||.1)*k,t,.15));if(og)og.gain.setTargetAtTime((sub.g||.1)*k,t,.2)},
      freq(i,f){if(G[i])G[i].f.frequency.setTargetAtTime(f,AC.currentTime,.2)},
      stop(T=.8){if(h.dead)return;h.dead=1;try{const t=AC.currentTime;G.forEach(({g})=>{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+T)});if(og){og.gain.cancelScheduledValues(t);og.gain.setValueAtTime(og.gain.value,t);og.gain.linearRampToValueAtTime(0,t+T);o.stop(t+T+.1)}src.stop(t+T+.1)}catch(e){}}};
    return h}catch(e){return null}}};

/* ---------- light ledger: effects ask for a dim of the day and flashes; one place applies them (and notices when other code set the lights) ---------- */
UK.light={req:new Map(),lt:null,
  ask(key,dim,fl,tint){UK.light.req.set(key,{dim:dim||0,fl:fl||0,tint:tint??null,f:UK.frame})},
  tick(){const R=UK.light.req;let dim=0,fl=0,tint=null,tw=0;for(const [k,r] of R){if(UK.frame-r.f>2){R.delete(k);continue}dim=Math.max(dim,r.dim);fl=Math.max(fl,r.fl);if(r.tint!=null&&r.dim>tw){tw=r.dim;tint=r.tint}}
    const L=UK.light;if(!R.size){if(L.lt){const l=L.lt;if(sun.intensity===l.s)sun.intensity=l.s0;if(hemi.intensity===l.h)hemi.intensity=l.h0;if(l.c0&&hemi.color.getHex()===l.c)hemi.color.setHex(l.c0);L.lt=null}return}
    const l=L.lt||(L.lt={});if(l.s==null||sun.intensity!==l.s)l.s0=sun.intensity;if(l.h==null||hemi.intensity!==l.h)l.h0=hemi.intensity;
    sun.intensity=l.s0*(1-dim);hemi.intensity=l.h0*(1-dim*.5+.45*Math.min(1,fl));l.s=sun.intensity;l.h=hemi.intensity;
    if(tint!=null){if(l.c==null||hemi.color.getHex()!==l.c)l.c0=hemi.color.getHex();const c=UK._tc||(UK._tc=new THREE.Color());c.setHex(l.c0).lerp(UK._tc2||(UK._tc2=new THREE.Color()).setHex(tint),Math.min(.7,tw*1.6));hemi.color.copy(c);l.c=hemi.color.getHex()}
    else if(l.c0!=null&&hemi.color.getHex()===l.c){hemi.color.setHex(l.c0);l.c=null;l.c0=null}}};

/* ---------- pose: blend rig-2 bones toward absolute targets (bones are re-applied by the animation every frame, so nothing accumulates) ---------- */
function ukPose(own,w,T){const u=own&&own.mesh&&own.mesh.userData;if(!u||!u.s2||w<=0)return;for(const b in T){const bone=u[b],t=T[b];if(!bone||!t)continue;
    if(t[0]!=null)bone.rotation.x+=(t[0]-bone.rotation.x)*w;if(t[1]!=null)bone.rotation.y+=(t[1]-bone.rotation.y)*w;if(t[2]!=null)bone.rotation.z+=(t[2]-bone.rotation.z)*w;if(t[3]!=null&&b==='body')bone.position.y+=t[3]*w}
  if(typeof r2Follow==='function')r2Follow(own.mesh,u,own)}

/* ---------- generic hit visuals are muted during a remastered skill's own damage (it draws its own) ---------- */
UK.mute=f=>UK.mutes.push(f);
/* remastered skills tag their projectiles (ho._uk) and dashes (dash._uk): those hits lose the generic flashes and run the skill's own hit visual */
UK.mute((k,o,m)=>{if(k!=='hit'||!o)return false;let tag=o._uk;if(!tag&&m&&typeof P!=='undefined'&&P&&P.dash&&P.dash._uk&&P.dash.hit&&P.dash.hit.has(m)&&o.stun===P.dash.stun&&o.nocrit===1)tag=P.dash._uk;if(!tag)return false;const f=UK.tagHit[tag];if(f)try{f(m,o)}catch(e){}return true});
/* each guard layer keeps the other module's mark (aireye.js wraps the same functions): without it the two kept wrapping each other on every cast until the stack overflowed */
function ukQuietHooks(){const q=(f,self)=>{const g=function(){if(UK.q>0)return;return f.apply(self||this,arguments)};g._uk=1;if(f._hur)g._hur=1;return g};
  if(!dmgArea._uk){const f=dmgArea;dmgArea=function(x,z,r,d,o){if(UK.mutes.length&&UK.mutes.some(m=>m('area',o,x,z,r))){UK.q++;try{return f(x,z,r,d,o)}finally{UK.q--}}return f(x,z,r,d,o)};dmgArea._uk=1;if(f._hur)dmgArea._hur=1}
  if(!hurtMob._uk){const f=hurtMob;hurtMob=function(m,d,o){if(UK.mutes.length&&UK.mutes.some(g=>g('hit',o,m))){UK.q++;try{return f.apply(this,arguments)}finally{UK.q--}}return f.apply(this,arguments)};hurtMob._uk=1;if(f._hur)hurtMob._hur=1}
  const R=typeof SkillVFX!=='undefined'?SkillVFX:null;if(R&&R.impact&&!R.impact._uk)R.impact=q(R.impact,R);
  if(typeof impactFor==='function'&&!impactFor._uk)impactFor=q(impactFor);if(typeof sparks==='function'&&!sparks._uk)sparks=q(sparks);
  /* the generic flashes, rings, puffs and spark bursts a remastered skill replaces */
  ['shockwave','ringFx','flash','dustPuff','burst','emit','flameBurst'].forEach(n=>{const f=window[n];if(typeof f==='function'&&!f._uk)window[n]=q(f)});
  /* channels whose own per-frame visuals are replaced */
  if(!updateChannel._uk){const f=updateChannel;updateChannel=function(c,dt){if(c&&UK.chMute.has(c.type)){UK.q++;try{return f(c,dt)}finally{UK.q--}}return f(c,dt)};updateChannel._uk=1}}
UK.chMute=new Set();

/* ---------- life cycle ---------- */
/* e: {own, tick(dt) → false when done, kill()} */
UK.run=e=>{e.t=0;UK.fx.push(e);return e};
UK.clear=()=>{for(const e of UK.fx.splice(0))try{e.kill&&e.kill()}catch(err){}};
/* a group of parts an effect owns: shells, ribbons, fields, debris, sound; ticked and disposed together */
function ukKit(){const K={sh:[],fl:[],db:[],grp:new THREE.Group(),snd:null,time:{value:0}};scene.add(K.grp);
  K.shell=o=>{const s=ukShell(Object.assign({time:K.time},o),K.grp);K.sh.push(s);return s};K.ribbon=o=>{const s=ukRibbon(Object.assign({time:K.time},o),K.grp);K.sh.push(s);return s};
  K.field=(N,add)=>{const f=ukField(ukLow()?Math.ceil(N*.45):N,add,K.grp);K.fl.push(f);return f};K.debris=(kind,N,mat)=>{const d=ukDebris(kind,ukLow()?Math.ceil(N*.5):N,mat,K.grp);K.db.push(d);return d};
  K.tick=(dt,rate=1)=>{K.time.value+=dt*rate;let n=0;K.fl.forEach(f=>n+=f.tick(dt));K.db.forEach(d=>n+=d.tick(dt));return n};
  K.kill=()=>{if(K.snd){K.snd.stop(.4);K.snd=null}K.fl.forEach(f=>f.kill());K.db.forEach(d=>d.kill());scene.remove(K.grp);K.grp.traverse(o=>{if(o.material&&!CACHED.has(o.material)&&o.material.dispose)o.material.dispose()});K.sh.length=0};
  return K}

/* ---------- hooks ---------- */
{const _up=update;update=function(dt){let fm=false;try{for(const e of UK.fx)if(e.muteNow&&e.muteNow(dt))fm=true}catch(e){}if(fm)UK.q++;try{_up(dt)}finally{if(fm)UK.q--}UK.frame++;try{UK.mo.clear();for(let i=UK.fx.length-1;i>=0;i--){const e=UK.fx[i];e.t+=dt;let alive=false;try{alive=e.tick(dt)}catch(err){if(!UK._err){UK._err=1;console.error('ultkit',err)}}if(!alive){UK.fx.splice(i,1);try{e.kill&&e.kill()}catch(err){}}}for(const [m,e] of UK.mo)if(m.mesh&&!m.dead){m.mesh.position.y+=e.L;m.mesh.position.x+=e.x;m.mesh.position.z+=e.z}UK.light.tick()}catch(err){if(!UK._err2){UK._err2=1;console.error('ultkit',err)}}}}
{const _cw=clearWorld;clearWorld=function(){try{UK.clear();UK.light.req.clear();UK.light.tick()}catch(e){}_cw()}}
/* a successful cast (cooldown, charge or mana moved) starts the class's remastered visuals; works for the local hero and for a partner's stand-in */
{const _us=useSkill;useSkill=function(i){try{ukQuietHooks()}catch(e){}const own=P;let c0=0,n0=0,m0=0,mq=0;if(own){c0=own.cds[i+1]||0;n0=own.chg&&own.chg[i+1]?own.chg[i+1].n:0;m0=own.mana;try{const pre=UK.castPre[own.cls],sp=UK.skPre[own.cls]&&UK.skPre[own.cls][i];if((pre&&pre(i,own)===true)||(sp&&sp(own)===true)){UK.q++;mq=1}}catch(e){}
    UK._pl=typeof projs!=='undefined'?projs.length:0;UK._fl=typeof fx!=='undefined'?fx.length:0;UK._tl=typeof timers!=='undefined'?timers.length:0;UK._al=typeof allies!=='undefined'?allies.length:0;UK._p0={x:own.x,z:own.z,y:own.y||0}}
  /* castPre may return true: the plain flashes and rings of that cast are muted, the remastered effect replaces them */
  let r;try{r=_us.apply(this,arguments)}finally{if(mq)UK.q--}try{const h=own&&UK.cast[own.cls],sk=own&&UK.sk[own.cls]&&UK.sk[own.cls][i];if((h||sk)&&own===P){const ok=(own.cds[i+1]||0)>c0+.01||(own.chg&&own.chg[i+1]&&own.chg[i+1].n<n0)||own.mana<m0-.01;if(ok){const aim=typeof aimDir==='function'?aimDir():{x:0,z:1};if(sk)sk(own,own.lv[i+1],aim);else h(i,own,own.lv[i+1],aim)}}}catch(e){if(!UK._err3){UK._err3=1;console.error('ultkit cast',e)}}UK._tel=null;return r}}
