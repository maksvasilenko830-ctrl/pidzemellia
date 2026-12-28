/* =====================================================================
   THE ARCHMAGE'S FIRE — every effect of his skills on one shader-driven fire field.
   Each particle is a tongue of flame that burns through its own noise: white core → gold → orange → deep red → smoke.
   Z fireball · X beam · C dragon breath · V ascension with phoenix wings and meteors · F mana flow · basic attack.
   Visual only: damage, areas, timings and cooldowns are untouched (it replaces the old visuals of sk2.js and ult1.js).
   ===================================================================== */
const MF={parts:[],N:1100,v:new THREE.Vector3(),v2:new THREE.Vector3(),tex:{},geo:{}};
const mfLow=()=>typeof PREFS!=='undefined'&&PREFS.quality==='low';
const MF_NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return s/.875;}
vec3 fire(float h){vec3 c=mix(vec3(.05,.012,.008),vec3(.62,.06,.01),smoothstep(0.,.28,h));c=mix(c,vec3(1.25,.34,.03),smoothstep(.2,.52,h));c=mix(c,vec3(1.7,.82,.12),smoothstep(.48,.80,h));return mix(c,vec3(2.0,1.55,.62),smoothstep(.80,1.12,h));}
vec3 viol(float h){vec3 c=mix(vec3(.03,.01,.07),vec3(.22,.05,.62),smoothstep(0.,.3,h));c=mix(c,vec3(.62,.25,1.35),smoothstep(.25,.6,h));return mix(c,vec3(1.6,1.25,2.0),smoothstep(.65,1.05,h));}
vec3 blu(float h){vec3 c=mix(vec3(.01,.02,.08),vec3(.03,.18,.75),smoothstep(0.,.3,h));c=mix(c,vec3(.15,.62,1.45),smoothstep(.25,.6,h));return mix(c,vec3(1.1,1.7,2.0),smoothstep(.65,1.05,h));}
vec3 aur(float h){vec3 c=mix(vec3(.04,.03,.05),vec3(.36,.20,.05),smoothstep(0.,.3,h));c=mix(c,vec3(1.20,.72,.20),smoothstep(.25,.6,h));return mix(c,vec3(1.8,1.65,1.15),smoothstep(.65,1.05,h));}
vec3 r4(float h,vec3 a,vec3 b,vec3 c,vec3 d){vec3 q=mix(a,b,smoothstep(0.,.3,h));q=mix(q,c,smoothstep(.25,.6,h));return mix(q,d,smoothstep(.65,1.05,h));}
vec3 ramp(float h,float p){if(p<3.5)return p<.5?fire(h):p<1.5?viol(h):p<2.5?blu(h):aur(h);
 if(p<4.5)return r4(h,vec3(.01,.04,.01),vec3(.06,.30,.05),vec3(.38,1.05,.16),vec3(1.4,1.85,.75));
 if(p<5.5)return r4(h,vec3(.03,.05,.01),vec3(.22,.36,.02),vec3(.85,1.25,.08),vec3(1.7,1.9,.8));
 if(p<6.5)return r4(h,vec3(.02,.05,.09),vec3(.10,.34,.55),vec3(.45,1.05,1.35),vec3(1.5,1.85,2.0));
 if(p<7.5)return r4(h,vec3(.05,.0,.01),vec3(.40,.01,.03),vec3(1.25,.06,.08),vec3(1.9,.85,.70));
 if(p<8.5)return r4(h,vec3(.06,.04,.02),vec3(.42,.27,.11),vec3(1.05,.72,.34),vec3(1.7,1.45,.95));
 return r4(h,vec3(.01,.05,.045),vec3(.03,.30,.26),vec3(.18,1.05,.80),vec3(1.2,1.9,1.6));}`;
/* ---------- the field: one draw call for all flames, smoke and sparks ---------- */
function mfInit(){if(MF.mesh){if(!MF.mesh.parent)scene.add(MF.mesh);return}const N=MF.N,b=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('uv',b.attributes.uv);
  MF.A={iP:new Float32Array(N*3),iV:new Float32Array(N*3),iA:new Float32Array(N*4),iB:new Float32Array(N*4)};for(const k in MF.A){const a=new THREE.InstancedBufferAttribute(MF.A[k],k==='iP'||k==='iV'?3:4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}g.instanceCount=0;
  /* iA: size, rotation, age 0..1, seed · iB: heat, alpha, stretch, kind+10*palette (0 flame, 1 smoke, 2 spark, 3 glow) */
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec3 iP,iV;attribute vec4 iA,iB;varying vec2 vU;varying vec4 vA,vB;
void main(){vec4 mv=modelViewMatrix*vec4(iP,1.);vec3 vv=(modelViewMatrix*vec4(iV,0.)).xyz;float sp=length(vv.xy);float k=mod(iB.w,10.);vec2 q=position.xy;float st=iB.z;vec2 d=sp>.05?vv.xy/sp:vec2(0.,1.);
 if(st>0.){q=vec2(q.x,q.y*(1.+st*min(sp,14.)*.12));q=vec2(q.x*d.y+q.y*d.x,-q.x*d.x+q.y*d.y);}else{float c=cos(iA.y),s=sin(iA.y);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);}
 mv.xy+=q*iA.x;vU=uv;vA=iA;vB=iB;vB.y*=smoothstep(1.2,3.2,-mv.z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:MF_NOISE+`varying vec2 vU;varying vec4 vA,vB;
void main(){vec2 p=vU*2.-1.;float r=length(p),t=vA.z,sd=vA.w*37.,k=mod(vB.w,10.),pal=floor(vB.w/10.+.01);
 if(k<.5){float n=fb(p*1.55+vec2(sd,sd*1.7-t*2.4)),n2=vn(p*4.6+vec2(sd*2.1,-t*5.));float d=(1.-r)*1.12+(n-.5)*1.25+(n2-.5)*.28;float th=mix(.12,.92,t*t*.55+t*.45);float a=smoothstep(th,th+.20,d)*smoothstep(1.,.72,r);if(a<.01)discard;
  float h=clamp((d-th)*1.35+.12,0.,1.)*vB.x*(1.-t*.72);vec3 e=ramp(h,pal);float sm=smoothstep(.45,.95,t);float al=a*vB.y;gl_FragColor=vec4(e*al*(1.-sm*.55)+vec3(.05,.035,.035)*al*sm,al*mix(.50,.72,sm));}
 else if(k<1.5){float n=fb(p*1.4+vec2(sd,sd-t*.9));float d=(1.-r)*1.1+(n-.5)*1.2,th=mix(.15,.8,t);float a=smoothstep(th,th+.45,d)*smoothstep(1.,.6,r)*vB.y;if(a<.01)discard;float l=.55+.6*smoothstep(-.6,.8,p.y+(n-.5)*1.4);vec3 c=mix(vec3(.055,.045,.055),vec3(.24,.20,.22),t)*l+ramp(.38,pal)*vB.x*(1.-t)*smoothstep(.5,.9,n)*.6;gl_FragColor=vec4(c*a,a);}
 else if(k<2.5){float a=exp(-p.x*p.x*9.)*exp(-p.y*p.y*3.2)*smoothstep(1.,.6,r);vec3 e=ramp(mix(1.,.45,t),pal)*1.3;gl_FragColor=vec4(e*a*vB.y,a*vB.y*.1);}
 else if(k>3.5){float n=fb(vec2(p.x*1.6+sd,p.y*1.3-t*3.+sd*1.7)),n2=vn(vec2(p.x*5.+sd,p.y*2.6-t*7.));float x=p.x+(n-.5)*1.15*(.35+.65*abs(p.y)),w=.62*(1.-p.y*p.y*.82);float d=1.-abs(x)/max(w,.05);d=d*(1.-p.y*p.y)+(n2-.5)*.42-t*t*.75;float a=smoothstep(.02,.55,d)*smoothstep(1.,.75,r);if(a<.01)discard;float h=clamp(d*1.05+.12,0.,1.)*vB.x*(1.-t*.55)*(.42+.95*n2*n2+.25*n);float al=a*vB.y*(1.-t*t);gl_FragColor=vec4(ramp(h,pal)*al*.95,al*.34);}
 else{float a=pow(max(0.,1.-r),2.2)*vB.y*(1.-t)*smoothstep(0.,.08,t+.02);gl_FragColor=vec4(ramp(vB.x,pal)*a,0.);}}`});
  MF.mesh=new THREE.Mesh(g,m);MF.mesh.frustumCulled=false;MF.mesh.renderOrder=11;MF.mesh.userData.outl=1;MF.mesh.userData.noMerge=1;scene.add(MF.mesh);if(typeof CACHED!=='undefined'){CACHED.add(m);CACHED.add(g)}}
/* k kind, p palette, s0 s1 size, h heat, a alpha, st stretch along the speed, life, vx vy vz, drag, up, g gravity, orb {x,z,w,pull}, to (target point getter) */
function mfP(o){if(MF.parts.length>=(mfLow()?MF.N*.45:MF.N))MF.parts.shift();const p=Object.assign({k:0,p:0,vx:0,vy:0,vz:0,drag:0,up:0,g:0,life:.5,age:0,s0:1,s1:1,h:1,a:1,st:0,rot:Math.random()*6.28,vr:0,sd:Math.random(),fin:.04},o);MF.parts.push(p);return p}
function mfTick(dt){const L=MF.parts;if(!L.length){if(MF.mesh)MF.mesh.geometry.instanceCount=0;return}mfInit();const A=MF.A;let n=0;
  for(let i=0;i<L.length;i++){const p=L[i];p.age+=dt;if(p.age>=p.life)continue;L[n]=p;if(p.orb){const o=p.orb,dx=p.x-o.x,dz=p.z-o.z,r=Math.hypot(dx,dz)+1e-3,k=Math.min(1,dt*(o.k||6));p.vx+=((-dz*o.w-dx/r*(o.pull||0))-p.vx)*k;p.vz+=((dx*o.w-dz/r*(o.pull||0))-p.vz)*k}
    if(p.to){const q=p.to(),k=Math.min(1,dt*(p.tk||5)),d=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)+1e-3,s=p.ts||7;p.vx+=((q.x-p.x)/d*s-p.vx)*k;p.vy+=((q.y-p.y)/d*s-p.vy)*k;p.vz+=((q.z-p.z)/d*s-p.vz)*k;if(d<.18)p.age=p.life}
    if(p.drag){const d=Math.exp(-p.drag*dt);p.vx*=d;p.vy*=d;p.vz*=d}p.vy+=(p.up-p.g)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=p.vr*dt;if(p.g&&p.vy<0){const y=gY(p.x,p.z)+.04;if(p.y<y){p.y=y;p.vy*=-.35;p.vx*=.6;p.vz*=.6}}
    const t=p.age/p.life,j=n*3,q=n*4;A.iP[j]=p.x;A.iP[j+1]=p.y;A.iP[j+2]=p.z;A.iV[j]=p.vx;A.iV[j+1]=p.vy;A.iV[j+2]=p.vz;const e=1-(1-t)*(1-t);A.iA[q]=p.s0+(p.s1-p.s0)*e;A.iA[q+1]=p.rot;A.iA[q+2]=t;A.iA[q+3]=p.sd;A.iB[q]=p.h;A.iB[q+1]=p.a*Math.min(1,p.age/p.fin)*(p.k===2?1-t*t:1);A.iB[q+2]=p.st;A.iB[q+3]=p.k+10*p.p;n++}
  L.length=n;const g=MF.mesh.geometry;g.instanceCount=n;for(const k in A){const a=g.attributes[k];a.updateRange.count=n*a.itemSize;a.needsUpdate=true}}
const mfR=(a,b)=>a+Math.random()*(b-a);
const mfFlame=(x,y,z,s,o)=>mfP(Object.assign({x,y,z,s0:s*.55,s1:s*1.25,vy:mfR(.6,1.6),up:1.5,life:mfR(.35,.6)},o));
const mfSmoke=(x,y,z,s,o)=>mfP(Object.assign({k:1,x,y,z,s0:s*.6,s1:s*1.9,h:.7,a:.5,vy:mfR(.5,1.2),up:.4,drag:.8,life:mfR(1,1.8),fin:.15},o));
const mfSpark=(x,y,z,v,o)=>{const a=Math.random()*6.283,e=mfR(.1,1.3);return mfP(Object.assign({k:2,x,y,z,vx:Math.cos(a)*Math.cos(e)*v,vz:Math.sin(a)*Math.cos(e)*v,vy:Math.sin(e)*v,g:9,drag:.7,st:1.6,s0:.13,s1:.05,life:mfR(.4,.95)},o))};
const mfGlow=(x,y,z,s,o)=>mfP(Object.assign({k:3,x,y,z,s0:s,s1:s*1.15,h:.55,a:.7,life:.3},o));

/* ---------- a solid ball of fire / a molten rock ---------- */
function mfBallMat(rock){return new THREE.ShaderMaterial({uniforms:{uT:{value:0},uSd:{value:Math.random()*9},uPal:{value:0},uK:{value:1}},transparent:!rock,depthWrite:!!rock,
  vertexShader:MF_NOISE+`varying vec3 vP,vN,vV;uniform float uT,uSd;void main(){vec3 n=normalize(position);float d=fb(n.xy*2.3+n.z*1.7+uSd+uT*${rock?'0.':'1.4'})-.5;vec3 q=position*(1.+d*${rock?'.55':'.45'});vP=n*(1.+d);vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(q,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:MF_NOISE+`varying vec3 vP,vN,vV;uniform float uT,uSd,uPal,uK;void main(){float n=fb(vP.xy*3.+vP.z*2.3+uSd+vec2(0.,-uT*${rock?'.35':'2.2'}));float f=max(0.,dot(vN,vV));
 ${rock?`float c=abs(n-.5);float cr=smoothstep(.10,.0,c)+smoothstep(.62,.78,n)*.6;vec3 b=mix(vec3(.05,.03,.04),vec3(.15,.09,.09),n)*(.4+.8*f);gl_FragColor=vec4(b+ramp(.30+cr*.34,uPal)*cr+ramp(.42,uPal)*pow(1.-f,3.)*.8,1.);`
 :`float h=clamp(f*.85+(n-.45)*.9,0.,1.1);float a=smoothstep(.05,.45,f+(n-.5)*.5);gl_FragColor=vec4(ramp(h,uPal)*1.15,a*uK);`}}`})}
function mfBall(r,rock){const m=new THREE.Mesh(MF.geo.b||(MF.geo.b=new THREE.IcosahedronGeometry(1,3)),mfBallMat(rock));m.scale.setScalar(r);m.renderOrder=10;m.frustumCulled=false;m.userData.outl=1;m.userData.noMerge=1;if(typeof CACHED!=='undefined')CACHED.add(MF.geo.b);return m}

/* ---------- textures on the ground: the mage's sun circle ---------- */
function mfSun(){if(MF.tex.sun)return MF.tex.sun;const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.translate(S/2,S/2);g.strokeStyle=g.fillStyle='#fff';g.lineCap='round';g.lineJoin='round';const ring=(r,w)=>{g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,7);g.stroke()};
  const fl=(s)=>{g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-s*.34,-s*.2,-s*.2,-s*.58,s*.12,-s);g.bezierCurveTo(s*.05,-s*.6,s*.36,-s*.5,s*.16,-s*.1);g.closePath()};
  ring(400,9);ring(376,3);ring(290,6);ring(278,2);ring(150,6);ring(62,5);
  for(let i=0;i<16;i++){g.save();g.rotate(i/16*Math.PI*2);g.translate(0,-408);fl(i%2?62:94);g.globalAlpha=.9;g.fill();g.restore()}
  const G=[[[0,0,0,1],[0,.3,.5,0],[0,.6,.5,.3]],[[0,1,.3,0],[.3,0,.6,1],[.12,.6,.48,.6]],[[.3,0,.3,1],[0,.25,.3,0],[.6,.25,.3,0]],[[0,0,0,1],[.5,0,.5,1],[0,.4,.5,.6]],[[.3,0,0,.5],[0,.5,.3,1],[.3,1,.6,.5],[.6,.5,.3,0]],[[0,0,.5,.35],[.5,.35,0,.65],[0,.65,.5,1]],[[.3,0,.3,1],[0,.4,.6,.4],[.1,.75,.5,.75]]];
  g.lineWidth=6;for(let i=0;i<24;i++){g.save();g.rotate(i/24*Math.PI*2);g.translate(-14,-362);for(const [a,b,x,y] of G[i*5%7]){g.beginPath();g.moveTo(a*48,b*54);g.lineTo(x*48,y*54);g.stroke()}g.restore()}
  g.lineWidth=5;for(const o of[0,Math.PI/4]){g.beginPath();for(let i=0;i<=4;i++){const a=i/4*Math.PI*2+o;g[i?'lineTo':'moveTo'](Math.cos(a)*278,Math.sin(a)*278)}g.stroke()}
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;g.beginPath();g.arc(Math.cos(a)*278,Math.sin(a)*278,15,0,7);g.fill();g.save();g.rotate(a);g.translate(0,-70);fl(72);g.stroke();g.restore()}
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;if(typeof CACHED!=='undefined')CACHED.add(t);return MF.tex.sun=t}
/* a square of ground, bent to the terrain; vU is the place inside it */
function mfDrape(R){const n=mfLow()?12:22,g=new THREE.PlaneGeometry(2,2,n,n).rotateX(-Math.PI/2);g.userData.R=R;return g}
function mfDrapeAt(m,x,z,rot){const g=m.geometry,P_=g.attributes.position,R=g.userData.R,y0=gY(x,z),c=Math.cos(rot||0),s=Math.sin(rot||0);if(!g.userData.b)g.userData.b=Float32Array.from(P_.array);const b=g.userData.b;for(let i=0;i<P_.count;i++){const a=b[i*3]*R,q=b[i*3+2]*R;P_.array[i*3]=a;P_.array[i*3+2]=q;P_.array[i*3+1]=gY(x+a,z+q)-y0}P_.needsUpdate=true;m.position.set(x,y0+.09,z);g.userData.x=x;g.userData.z=z}
/* a circle that is drawn by fire: it burns in along its angle, holds, burns out */
function mfCircle(x,z,r,life,o={}){const m=new THREE.Mesh(mfDrape(r*1.25),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-3,uniforms:{uM:{value:mfSun()},uRo:{value:Math.random()*6},uIn:{value:0},uOut:{value:0},uT:{value:0},uPal:{value:o.pal||0},uA:{value:o.a??.9}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:MF_NOISE+`varying vec2 vU;uniform sampler2D uM;uniform float uIn,uOut,uT,uPal,uA,uRo;void main(){vec2 p=vU*2.-1.;float cR=cos(uRo),sR=sin(uRo);p=vec2(p.x*cR-p.y*sR,p.x*sR+p.y*cR);if(max(abs(p.x),abs(p.y))>1.)discard;float r=length(p),a=atan(p.y,p.x)/6.2832+.5,n=fb(p*4.+vec2(0.,-uT*1.1));float m=texture2D(uM,p*.5+.5).a;float fr=uIn*1.25-a-(n-.5)*.12;float on=smoothstep(0.,.05,fr),ed=smoothstep(.16,.0,fr)*on;float off=smoothstep(uOut*1.2-.1,uOut*1.2+.08,n);float glow=exp(-pow((r-.79)*9.,2.))*.35+exp(-pow((r-.555)*14.,2.))*.18+exp(-r*r*7.)*.22;float h=.50+.3*n+ed*.6;float al=clamp(m*(.85+.3*n)+glow*(.35+n)*.8,0.,1.)*on*off*uA;gl_FragColor=vec4(ramp(h,uPal)*al+ramp(.9,uPal)*ed*m*uA,clamp((m*.95+exp(-pow((r-.79)*11.,2.))*.5+glow*.35)*on*off*uA,0.,.92));}`}));
  m.renderOrder=4;m.frustumCulled=false;m.userData.outl=1;m.userData.noMerge=1;mfDrapeAt(m,x,z);scene.add(m);const e={m,t:0,done:false,u:m.material.uniforms,life,
    tick(dt){e.t+=dt;e.u.uT.value+=dt;e.u.uIn.value=Math.min(1,e.t/(o.tin||.25));const k=e.life-e.t;e.u.uOut.value=k<(o.tout||.35)?1-Math.max(0,k)/(o.tout||.35):0;e.u.uRo.value+=dt*(o.w??.5);if(o.follow){const f=o.follow,q=m.geometry.userData;if(Math.hypot(f.x-q.x,f.z-q.z)>.02)mfDrapeAt(m,f.x,f.z)}return e.t<e.life},end(){e.life=Math.min(e.life,e.t+(o.tout||.35))},kill(){scene.remove(m);m.material.dispose();m.geometry.dispose()}};return e}
/* a shock front: a torn ring of fire and dust running over the ground */
function mfRing(x,z,r0,r1,life,o={}){const m=new THREE.Mesh(mfDrape(r1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-4,uniforms:{uS:{value:.1},uK:{value:0},uPal:{value:o.pal||0},uSd:{value:Math.random()*9},uF:{value:o.fire??1}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:MF_NOISE+`varying vec2 vU;uniform float uK,uPal,uSd,uF,uS;void main(){vec2 p=(vU*2.-1.)/uS;if(dot(p,p)>1.)discard;float r=length(p),a=atan(p.y,p.x);float n=fb(vec2(a*3.5,r*3.-uK*2.5)+uSd+p*2.),w=mix(.34,.10,uK);float d=(r-(.94-w*.5))/w;float b=smoothstep(-1.4,.25,d)*smoothstep(.55,.2,d+(n-.5)*.8);b*=smoothstep(.2+uK*.55,.55+uK*.5,n+.28);float h=(1.-uK)*(.5+n*.6);vec3 c=ramp(h,uPal)*uF+vec3(.32,.25,.2)*(1.-uF*.5)*.6;float al=b*(1.-uK*uK);gl_FragColor=vec4(c*al,al*.45);}`}));
  m.renderOrder=5;m.frustumCulled=false;m.userData.outl=1;m.userData.noMerge=1;mfDrapeAt(m,x,z);scene.add(m);let t=0;return {tick(dt){t+=dt;const k=Math.min(1,t/life),q=1-Math.pow(1-k,2.4),s=r0+(r1-r0)*q;m.material.uniforms.uS.value=s/r1;m.material.uniforms.uK.value=k;return k<1},kill(){scene.remove(m);m.material.dispose();m.geometry.dispose()}}}
/* cracked ground with cooling lava */
function mfScorch(x,z,r,life){try{fxDecal(x,z,r*1.15,UKT.scorch(),0x120907,.42,rnd(0,TAU),life);fxDecal(x,z,r*1.2,UKT.cracks(),0x0a0504,.6,rnd(0,TAU),life);ukGlow(x,z,r*1.05,0xff5a14,1,life*.6,UKT.cracks(),k=>Math.min(1,k/.02)*Math.pow(1-k,1.4))}catch(e){}}
function mfHand(own,n){const u=own.mesh&&own.mesh.userData,o=u&&(n==='orb'?u.orb:u[n]);const v=new THREE.Vector3(own.x,gY(own.x,own.z)+1.4+(own.y||0),own.z);if(o){o.updateWorldMatrix(true,false);if(n==='handL')v.set(.03,-.10,0).applyMatrix4(o.matrixWorld);else o.getWorldPosition(v)}return v}
function mfKit(){const L=[];return {add:e=>{L.push(e);return e},tick(dt){for(let i=L.length-1;i>=0;i--)if(!L[i].tick(dt)){L[i].kill();L.splice(i,1)}return L.length},kill(){L.splice(0).forEach(e=>e.kill())}}}
/* the big blast */
function mfBlast(K,x,z,r,o={}){const y=gY(x,z),lo=mfLow()?.5:1,k=r/3;mfGlow(x,y+.9*k,z,8.5*k,{a:1,h:.8,life:.34});mfGlow(x,y+.7*k,z,3.6*k,{a:1,h:1,life:.16});
  for(let i=0;i<34*lo;i++){const a=i/34*6.283*3.3+mfR(0,.4),e=mfR(.05,1.35),v=mfR(3.5,9.5)*k;mfP({x:x+Math.cos(a)*.3*k,y:y+.45*k,z:z+Math.sin(a)*.3*k,vx:Math.cos(a)*Math.cos(e)*v,vz:Math.sin(a)*Math.cos(e)*v,vy:Math.sin(e)*v*.85+.6,drag:4.2,up:2.6,s0:mfR(.7,1.2)*k,s1:mfR(1.9,3.0)*k,h:1.05,a:1,life:mfR(.45,.95),vr:mfR(-1.5,1.5)})}
  for(let i=0;i<9*lo;i++){mfP({x:x+mfR(-.5,.5)*k,y:y+mfR(.3,1)*k,z:z+mfR(-.5,.5)*k,vy:mfR(3,6.5)*k,drag:1.8,up:1,s0:1.1*k,s1:mfR(2.2,3.2)*k,h:1,life:mfR(.6,1.05),vr:mfR(-1,1)})}
  for(let i=0;i<13*lo;i++){const a=Math.random()*6.283;mfSmoke(x+Math.cos(a)*r*.35,y+mfR(.6,1.8)*k,z+Math.sin(a)*r*.35,1.5*k,{vx:Math.cos(a)*1.6*k,vz:Math.sin(a)*1.6*k,vy:mfR(1.2,2.8)*k,a:.42,life:mfR(1.1,2.1),h:.9})}
  for(let i=0;i<44*lo;i++)mfSpark(x,y+.5*k,z,mfR(5,14)*Math.sqrt(k));
  K.add(mfRing(x,z,.4,r*1.75,.55));K.add(mfRing(x,z,.3,r*1.15,.38,{fire:1.3}));mfScorch(x,z,r,o.scorch||5)}

/* ================= Z — the fireball ================= */
function mfZ(own,aim){const F=fx.slice(UK._fl||0).find(f=>f.life===.6&&f.obj&&f.obj.isGroup);if(!F)return null;const orb=F.obj,K=mfKit(),T=.6,dist=clamp(aim.d||6,2,11),tx=own.x+aim.x*dist,tz=own.z+aim.z*dist,ty=gY(tx,tz),R=3.2;const ball=mfBall(.34),deb=ukDebris('rock',22,hmMat('stone',0x4a3a34),scene);scene.add(ball);
  let hit=null;const e={own},pp=new THREE.Vector3();K.add(mfCircle(tx,tz,R,T+.35,{tin:.35,w:1.2,tout:.3,a:.75}));try{UKS.whoosh(.5,.22,250,1500);UKS.burst(400,1600,.6,.10,'bandpass',1)}catch(_){}
  e.muteNow=dt=>!hit&&e.t+dt>=T-1e-4;
  e.tick=dt=>{const t=e.t;deb.tick(dt);if(!hit){orb.visible=false;const h=mfHand(own,'handL'),k=Math.min(1,t/.17),q=k*k*(3-2*k);pp.copy(orb.position);pp.lerp(h,1-q);ball.position.copy(pp);const s=.12+.26*Math.min(1,t/.12);ball.scale.setScalar(s*(1+.08*Math.sin(t*50)));ball.material.uniforms.uT.value+=dt*2.2;ball.rotation.x+=dt*7;
      const n=mfLow()?2:4;for(let i=0;i<n;i++){const j=Math.random()*dt;mfP({x:pp.x+mfR(-.14,.14),y:pp.y+mfR(-.14,.14),z:pp.z+mfR(-.14,.14),vx:mfR(-.5,.5),vy:mfR(0,.9),vz:mfR(-.5,.5),up:1,s0:mfR(.55,.85),s1:mfR(.3,.7),h:1,a:.95,life:mfR(.22,.42)})}
      mfP({k:1,x:pp.x,y:pp.y,z:pp.z,s0:.35,s1:1.1,a:.3,h:.8,life:.75,vy:.3});if(Math.random()<.8)mfSpark(pp.x,pp.y,pp.z,2,{g:4,life:.45});mfP({k:3,x:pp.x,y:pp.y,z:pp.z,s0:2.1,s1:2,h:.45,a:.10,life:.07,fin:.001});
      if(t<.1)for(let i=0;i<2;i++){const a=Math.random()*6.28;mfP({k:2,x:h.x+Math.cos(a)*.7,y:h.y+mfR(-.4,.6),z:h.z+Math.sin(a)*.7,to:()=>mfHand(own,'handL'),ts:6,tk:9,st:1.5,s0:.11,s1:.05,life:.2})}
      if(t>=T-1e-4){hit={t};scene.remove(ball);mfBlast(K,tx,tz,R);for(let i=0;i<14;i++){const a=mfR(0,6.283),s=mfR(3,8);deb.spawn({x:tx,y:ty+.4,z:tz,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:mfR(4,9),s:mfR(.3,.8),life:mfR(1.2,2.2)})}
        try{UKS.boom(1.15,95,28,1.3);UKS.crackle(1,.13);UKS.burst(1800,250,.6,.16,'bandpass',.8)}catch(_){}if(ukNear(tx,tz))shake(.26);
        }      K.tick(dt);return true}
    const h=t-hit.t;K.tick(dt);UK.light.ask(e,0,Math.max(0,.55*(1-h/.35)),0x8a4a20);
    /* the plain disc of the burning zone is replaced by the flames */
    if(h<.3)for(const f of fx){const o=f.obj;if(o&&o.isMesh&&o.geometry&&o.geometry.type==='CircleGeometry'&&o.material&&o.material.color&&o.material.color.getHex()===0xff5a10&&Math.hypot(o.position.x-tx,o.position.z-tz)<.6)o.material.visible=false}
    /* the ground burns for 3 seconds */
    if(h<3){const n=dt*(mfLow()?26:58)*(h>2.4?(3-h)/.6:1);for(let i=0;i<n||Math.random()<n-i;i++){if(i>n)break;const a=mfR(0,6.283),r=Math.sqrt(Math.random())*R*.95,x=tx+Math.cos(a)*r,z=tz+Math.sin(a)*r,big=1-r/R*.5;mfP({x,y:gY(x,z)+.18,z,vy:mfR(.9,2.2),up:1.8,vx:-Math.cos(a)*.5,vz:-Math.sin(a)*.5,s0:mfR(.45,.75)*big,s1:mfR(.7,1.2)*big,h:.95,a:.9,st:.35,life:mfR(.45,.8)})}
      if(Math.random()<dt*9){const a=mfR(0,6.283),r=mfR(0,R*.8);mfSpark(tx+Math.cos(a)*r,ty+.3,tz+Math.sin(a)*r,1.5,{g:-1.5,drag:1.5,life:mfR(.8,1.5)})}if(Math.random()<dt*5)mfSmoke(tx+mfR(-2,2),ty+1.1,tz+mfR(-2,2),.9,{a:.25,vy:1.2});if(Math.random()<dt*7)ukGlow(tx+mfR(-1,1),tz+mfR(-1,1),R*.8,0xff5a18,.16,.5)}
    return h<3.3||deb.parts.length>0};
  e.kill=()=>{K.kill();scene.remove(ball);ball.material.dispose();deb.kill()};return e}

/* ================= X — the beam ================= */
function mfBeamMesh(){const g=new THREE.PlaneGeometry(1,1,1,1);const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:{value:0},uG:{value:0},uL:{value:10},uA:{value:new THREE.Vector3()},uB:{value:new THREE.Vector3()},uW:{value:1.5}},
    vertexShader:`uniform vec3 uA,uB;uniform float uW;varying vec2 vU;void main(){vec3 d=normalize(uB-uA);vec3 p=mix(uA,uB,uv.x);vec3 v=normalize(cameraPosition-p);vec3 s=normalize(cross(d,v));p+=s*(uv.y-.5)*uW;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:MF_NOISE+`varying vec2 vU;uniform float uT,uG,uL;void main(){float x=vU.x*uL,v=(vU.y-.5)*2.;float n=fb(vec2(x*.75-uT*9.,v*1.6+uT*.7)),n2=vn(vec2(x*2.6-uT*22.,v*4.));float w=uG*(.62+.12*sin(x*1.7-uT*21.)+.05*sin(uT*61.));w*=smoothstep(0.,.05,vU.x)*.75+.25;float av=abs(v+(fb(vec2(x*.5-uT*6.,3.))-.5)*.28);
 float core=smoothstep(.30*w,.05*w,av);float body=smoothstep(1.05*w,.15*w,av+(n-.5)*.75);float s1=sin(x*2.4-uT*17.),s2=sin(x*2.4-uT*17.+3.14159);float h1=smoothstep(.085,.0,abs(v-s1*.62*w))*(.45+.55*cos(x*2.4-uT*17.)),h2=smoothstep(.085,.0,abs(v-s2*.62*w))*(.45+.55*cos(x*2.4-uT*17.+3.14159));h1=max(h1,0.);h2=max(h2,0.);
 float h=clamp(body*(.45+n*.55)+core*.9+n2*.12*body,0.,1.15);float a=clamp(body*(.55+.45*n)+core,0.,1.)*smoothstep(1.,.965,vU.x);vec3 c=fire(h)*a*1.05+viol(.85)*(h1+h2)*uG*1.1*smoothstep(1.,.95,vU.x);gl_FragColor=vec4(c,a*.45);}`}));m.frustumCulled=false;m.renderOrder=12;m.userData.outl=1;m.userData.noMerge=1;return m}
function mfX(own,aim){const c=own.ch;if(!c||c.type!=='beam')return null;const K=mfKit(),B=mfBeamMesh(),ball=mfBall(.2);scene.add(B,ball);let snd=null;try{snd=UKS.loop([{type:'bandpass',f:620,q:2,g:.05},{type:'highpass',f:3000,q:.7,g:.015}],{f:82,g:.05,type:'sawtooth'});UKS.whoosh(.35,.25,300,2600)}catch(_){}
  let sc=0,rg=0,end=null;const e={own},U=B.material.uniforms,o0=new THREE.Vector3(),o1=new THREE.Vector3();K.add(mfCircle(own.x,own.z,1.35,9,{tin:.2,w:2.4,follow:own,tout:.25,a:.65}));const cir=K;
  e.tick=dt=>{K.tick(dt);const t=e.t,on=!end&&own.ch===c;U.uT.value+=dt;ball.material.uniforms.uT.value+=dt*3;
    if(on){if(c.mesh){c.mesh.visible=false;c.mesh.traverse(q=>{if(q.isPointLight)q.intensity=0})}const a=typeof aimDir==='function'&&own===P?aimDir():aim,L=hasAug('mage_x')?16:10,gy=gY(own.x,own.z);o0.copy(mfHand(own,'orb'));const ex=own.x+a.x*(L+.5),ez=own.z+a.z*(L+.5),ey=gY(ex,ez);o1.set(ex,ey+.55,ez);const g=ukSm(t/.16);
      U.uA.value.copy(o0);U.uB.value.copy(o1).sub(o0).multiplyScalar(Math.min(1,t/.12)).add(o0);U.uL.value=U.uA.value.distanceTo(U.uB.value);U.uG.value=g;U.uW.value=1.9;ball.position.copy(o0);ball.scale.setScalar((.24+.05*Math.sin(t*40))*g);
      mfP({k:3,x:o0.x,y:o0.y,z:o0.z,s0:2.4,s1:2.2,h:.45,a:.09*g,life:.07,fin:.001});for(let i=0;i<2;i++){const q=mfR(0,6.283),r=mfR(.7,1.3);mfP({k:2,p:i,x:o0.x+Math.cos(q)*r,y:o0.y+mfR(-.7,.7),z:o0.z+Math.sin(q)*r,to:()=>o0,ts:7,tk:8,st:1.6,s0:.12,s1:.05,life:.28})}
      const dx=(o1.x-o0.x),dy=(o1.y-o0.y),dz=(o1.z-o0.z);for(let i=0;i<(mfLow()?2:4);i++){const k=Math.random();mfP({x:o0.x+dx*k+mfR(-.25,.25),y:o0.y+dy*k+mfR(-.2,.2),z:o0.z+dz*k+mfR(-.25,.25),vx:a.x*mfR(4,9),vz:a.z*mfR(4,9),vy:mfR(0,1.2),drag:2,s0:mfR(.3,.5),s1:mfR(.5,.9),h:.85,a:.7,st:.5,life:mfR(.2,.38)})}
      if(Math.random()<.7){const k=Math.random();mfSpark(o0.x+dx*k,o0.y+dy*k,o0.z+dz*k,2.5,{life:.5})}
      for(let i=0;i<3;i++){const q=mfR(0,6.283),v=mfR(1.5,4);mfP({x:ex,y:ey+.35,z:ez,vx:Math.cos(q)*v+a.x*2,vz:Math.sin(q)*v+a.z*2,vy:mfR(1,4),drag:3,up:2,s0:.5,s1:mfR(1,1.6),h:1,life:mfR(.25,.5)})}for(let i=0;i<2;i++)mfSpark(ex,ey+.4,ez,mfR(4,9));mfP({k:3,x:ex,y:ey+.5,z:ez,s0:3.4,s1:3.2,h:.45,a:.10,life:.07,fin:.001});if(Math.random()<dt*7)mfSmoke(ex,ey+.6,ez,.9,{a:.35});
      if((sc-=dt)<=0){sc=.22;fxDecal(ex+mfR(-.3,.3),ez+mfR(-.3,.3),1.7,UKT.scorch(),0x0c0504,.6,rnd(0,TAU),3);ukGlow(ex,ez,1.2,0xff6a20,.7,1.5,UKT.cracks(),k=>Math.pow(1-k,1.5))}if((rg-=dt)<=0){rg=.34;K.add(mfRing(ex,ez,.2,2,.4))}
      if(snd)snd.level(g);UK.light.ask(e,0,.10+.05*Math.sin(t*23),0x8a5a30);return true}
    if(!end){end={t};if(snd)snd.stop(.3);K.kill();for(let i=0;i<26;i++){const k=Math.random();mfSpark(o0.x+(o1.x-o0.x)*k,o0.y+(o1.y-o0.y)*k,o0.z+(o1.z-o0.z)*k,2.4,{life:mfR(.4,.9)})}}
    const k=(t-end.t)/.18;U.uG.value=Math.max(0,1-k);ball.scale.setScalar(Math.max(.001,.24*(1-k)));return k<1};
  e.burn=m=>{const y=gY(m.x,m.z)+1.1;for(let i=0;i<4;i++)mfFlame(m.x+mfR(-.3,.3),y+mfR(-.4,.4),m.z+mfR(-.3,.3),.8,{h:1});for(let i=0;i<5;i++)mfSpark(m.x,y,m.z,5)};
  e.kill=()=>{if(snd)snd.stop(.2);K.kill();scene.remove(B,ball);B.material.dispose();B.geometry.dispose();ball.material.dispose()};return e}

/* ================= C — the dragon's breath ================= */
function mfC(own,aim){const c=own.ch;if(!c||c.type!=='breath')return null;let snd=null;try{snd=UKS.loop([{type:'lowpass',f:520,q:.7,g:.10},{type:'bandpass',f:1600,q:1,g:.03}]);UKS.burst(200,900,.5,.25,'lowpass',.8)}catch(_){}let sc=0,end=null,acc=0;const e={own},em=[];
  e.tick=dt=>{const t=e.t,on=!end&&own.ch===c;if(on){const a=own===P&&typeof aimDir==='function'?aimDir():aim,R=(hasAug('mage_c')?12:9)*SA(),sp=.9,ang=Math.atan2(a.x,a.z),h=mfHand(own,'head');const ox=h.x+a.x*.42,oz=h.z+a.z*.42,oy=h.y-.09;acc+=dt*(mfLow()?130:300);
      while(acc>1){acc--;const q=mfR(-1,1),an=ang+q*sp*.5*.92,D=R*mfR(.82,1.02),x=own.x+Math.sin(an)*D,z=own.z+Math.cos(an)*D,ft=mfR(.36,.52),f=1.9;/* fast at the mouth, slowed by the air */mfP({x:ox,y:oy,z:oz,vx:(x-ox)/ft*f*.62,vz:(z-oz)/ft*f*.62,vy:(gY(x,z)+.8-oy)/ft*.9,drag:1.7,up:1.2,s0:mfR(.22,.36),s1:mfR(1.9,3.1),h:1.02,a:.92,life:ft+mfR(.05,.22),vr:mfR(-3,3),fin:.015})}
      mfP({k:3,x:ox,y:oy,z:oz,s0:1.3,s1:1.2,h:.5,a:.18,life:.06,fin:.001});for(let i=0;i<3;i++){const an=ang+mfR(-.4,.4),v=mfR(9,17);mfP({k:2,x:ox,y:oy,z:oz,vx:Math.sin(an)*v,vz:Math.cos(an)*v,vy:mfR(-1,2.5),drag:.6,g:3,st:1.7,s0:.13,s1:.06,life:mfR(.4,.8)})}
      if(Math.random()<dt*16){const an=ang+mfR(-.45,.45),D=R*mfR(.55,1);mfSmoke(own.x+Math.sin(an)*D,gY(own.x,own.z)+1.4,own.z+Math.cos(an)*D,1.4,{vx:Math.sin(an)*2.5,vz:Math.cos(an)*2.5,a:.42,h:1})}
      if((sc-=dt)<=0){sc=.10;const D=mfR(2,R*.95),an=ang+mfR(-.4,.4),x=own.x+Math.sin(an)*D,z=own.z+Math.cos(an)*D;fxDecal(x,z,mfR(1.5,2.3),UKT.scorch(),0x0c0504,.6,rnd(0,TAU),4);ukGlow(x,z,mfR(.9,1.5),0xff5a18,.9,2.6,UKT.cracks(),k=>Math.pow(1-k,1.4));em.push({x,z})}
      ukGlow(own.x+a.x*R*.5,own.z+a.z*R*.5,R*.42,0xff5a18,.05,.2);if(snd)snd.level(ukSm(t/.1));UK.light.ask(e,0,.16+.07*Math.sin(t*19),0x8a4a20);return true}
    if(!end){end={t};if(snd)snd.stop(.4);const h=mfHand(own,'head');for(let i=0;i<4;i++)mfSmoke(h.x,h.y-.05,h.z,.35,{a:.35,vy:.5})}
    const k=t-end.t;if(em.length&&k<2.6&&Math.random()<dt*36*(1-k/2.6)){const q=em[Math.random()*em.length|0],x=q.x+mfR(-.8,.8),z=q.z+mfR(-.8,.8);mfFlame(x,gY(x,z)+.15,z,mfR(.5,.9),{h:.9,st:.3});if(Math.random()<.3)mfSpark(x,gY(x,z)+.2,z,1.2,{g:-1.4,drag:1.4,life:1.2})}return k<2.7};
  e.kill=()=>{if(snd)snd.stop(.2)};return e}

/* ================= V — ascension: wings of the phoenix ================= */
function mfWingGeo(){if(MF.geo.w)return MF.geo.w;const pos=[],uv=[],fe=[],idx=[];const NF=11;for(let i=0;i<NF;i++){const k=i/(NF-1),an=mgL(1.18,-.92,Math.pow(k,.85)),len=mgL(1.95,.85,Math.pow(Math.abs(k-.12),1.1)),bx=mgL(.92,.05,Math.pow(k,.6)),by=mgL(.62,-.05,Math.pow(k,.75)),w=mgL(.20,.15,k),n=10,b0=pos.length/3;
    for(let j=0;j<=n;j++){const t=j/n,a=an-.42*t*t,cx=bx+Math.cos(an-.21*t)*len*t,cy=by+Math.sin(an-.21*t)*len*t,z=-.10*k-.18*t*t-.012*i;for(const s of[-1,1]){pos.push(cx-Math.sin(a)*s*w,cy+Math.cos(a)*s*w,z);uv.push(s*.5+.5,t);fe.push(k)}if(j<n){const q=b0+j*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}}}
  /* the arm of the wing and small covert feathers */
  for(let i=0;i<9;i++){const k=i/8,bx=mgL(.02,.95,k),by=mgL(.0,.64,Math.pow(k,.8)),an=mgL(-.75,.75,k*k),len=mgL(.50,.62,k),w=.12,b0=pos.length/3,n=5;for(let j=0;j<=n;j++){const t=j/n,a=an-.3*t;for(const s of[-1,1]){pos.push(bx+Math.cos(an)*len*t-Math.sin(a)*s*w,by+Math.sin(an)*len*t+Math.cos(a)*s*w,.03-.05*t);uv.push(s*.5+.5,t*.8);fe.push(-.2)}if(j<n){const q=b0+j*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('fe',new THREE.Float32BufferAttribute(fe,1));g.setIndex(idx);if(typeof CACHED!=='undefined')CACHED.add(g);return MF.geo.w=g}
function mfWings(own){const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:{value:0},uO:{value:0},uF:{value:0}},
    vertexShader:`attribute float fe;uniform float uT,uO,uF;varying vec2 vU;varying float vF;void main(){vU=uv;vF=fe;vec3 p=position;float o=clamp(uO*1.35-max(fe,0.)*.35,0.,1.);o=o*o*(3.-2.*o);float r=length(p.xy);p.xy*=mix(.12,1.,o);float a=(1.-o)*-1.1+uF*(.25+.22*r);float c=cos(a),s=sin(a);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p.z-=uF*.22*r*r+sin(uT*3.+r*2.5+fe*4.)*.035*r;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:MF_NOISE+`uniform float uT,uO;varying vec2 vU;varying float vF;void main(){float x=abs(vU.x*2.-1.),t=vU.y;float n=fb(vec2(vU.x*2.2+vF*13.,t*3.4-uT*1.9)),n2=vn(vec2(vU.x*7.+vF*31.,t*9.-uT*4.));float w=smoothstep(0.,.12,t+.08)*sqrt(max(0.,1.-pow(t,2.6)));float ed=x/max(w,.01);float a=smoothstep(1.02,.72,ed+(n-.5)*.7*(.35+t));a*=1.-smoothstep(.62,1.02,t+(n-.5)*.55);float quill=smoothstep(.16,.0,x)*(1.-t);float barb=.5+.5*sin((t*46.+x*10.));
 float h=clamp((1.-t)*.52+n*.42+quill*.55-ed*.22+n2*.12,0.,1.1);vec3 c=mix(fire(h),viol(h*.95),smoothstep(.45,1.,t+(n-.5)*.3)*.75);c*=.8+.25*barb*(1.-t);float al=a*smoothstep(0.,.3,uO);gl_FragColor=vec4(c*al*.85,al*.42);}`});
  const g=new THREE.Group();const L=new THREE.Mesh(mfWingGeo(),mat),Rr=new THREE.Mesh(mfWingGeo(),mat);L.scale.x=-1;[L,Rr].forEach(m=>{m.frustumCulled=false;m.renderOrder=9;m.userData.outl=1;m.userData.noMerge=1;g.add(m)});L.position.set(-.10,0,0);Rr.position.set(.10,0,0);L.rotation.y=.30;Rr.rotation.y=-.30;const u=own.mesh&&own.mesh.userData,ch=u&&(u.chest||u.body);g.position.set(0,.06,-.30);g.rotation.x=-.12;if(ch)ch.add(g);g.userData.wing=1;return {g,mat,L,R:Rr,tip(s){const m=s<0?L:Rr;return new THREE.Vector3(mfR(.4,1.8),mfR(.1,1.5),-.15).applyMatrix4(m.matrixWorld)}}}
function mfAscend(own){const K=mfKit(),W=mfWings(own),e={own};let fin=null,op=0,fl=0,rg=0;UK.ascOn=(UK.ascOn||0)+1;let snd=null;try{snd=UKS.loop([{type:'bandpass',f:420,q:5,g:.05},{type:'lowpass',f:300,q:1,g:.06}],{f:98,g:.05});UKS.tone(220,440,.9,.1,'sine');UKS.tone(330,660,.9,.07,'triangle');UKS.whoosh(.8,.3,160,1400);UKS.boom(.7)}catch(_){}
  const C1=K.add(mfCircle(own.x,own.z,3.0,99,{tin:.55,w:.55,follow:own,tout:.5,a:.7})),C2=K.add(mfCircle(own.x,own.z,1.55,99,{tin:.4,w:-1.3,follow:own,pal:1,tout:.4,a:.55}));K.add(mfRing(own.x,own.z,.4,5.5,.7));mfGlow(own.x,gY(own.x,own.z)+1,own.z,7,{a:.9,life:.4});
  for(let i=0;i<30;i++){const a=i/30*6.283;mfP({x:own.x+Math.cos(a)*.7,y:gY(own.x,own.z)+.2,z:own.z+Math.sin(a)*.7,vx:Math.cos(a)*4.5,vz:Math.sin(a)*4.5,vy:mfR(1.5,4.5),drag:3,up:3,s0:.6,s1:1.7,h:1,p:i%3?0:1,life:mfR(.5,.9)})}
  e.tick=dt=>{K.tick(dt);const t=e.t,on=own.buff&&own.buff.asc>0&&!own.dead,gy=gY(own.x,own.z),y=own.y||0;if(own.ascRing)own.ascRing.visible=false;
    if(!on&&!fin){fin={t};UK.ascOn=Math.max(0,(UK.ascOn||1)-1);C1.end();C2.end();if(snd)snd.stop(1);try{UKS.tone(660,220,.8,.07,'sine')}catch(_){}W.g.updateMatrixWorld(true);for(let i=0;i<46;i++){const p=W.tip(i%2?1:-1);mfFlame(p.x,p.y,p.z,mfR(.5,1),{vy:mfR(-.5,1),vx:mfR(-1,1),vz:mfR(-1,1),p:i%3?0:1});if(i%2)mfSpark(p.x,p.y,p.z,2,{g:2,life:1})}K.add(mfRing(own.x,own.z,.5,4.5,.6))}
    op+=((on?1:0)-op)*(1-Math.exp(-(on?4.5:9)*dt));fl+=dt*(2.6+(own.mesh&&own.mesh.userData.mg&&own.mesh.userData.mg.callT<.4?9:0));const u=W.mat.uniforms;u.uT.value+=dt;u.uO.value=op;u.uF.value=Math.sin(fl)*.55*op;
    if(on){W.g.updateMatrixWorld(true);for(let i=0;i<(mfLow()?1:2);i++){const p=W.tip(i?1:-1);mfP({x:p.x,y:p.y,z:p.z,vy:mfR(-.2,.9),vx:mfR(-.3,.3),vz:mfR(-.3,.3),s0:mfR(.2,.4),s1:mfR(.35,.65),h:.85,a:.7,p:Math.random()<.35?1:0,life:mfR(.35,.7)})}if(Math.random()<.5){const p=W.tip(Math.random()<.5?1:-1);mfP({k:2,x:p.x,y:p.y,z:p.z,vy:mfR(-1.6,-.4),vx:mfR(-.5,.5),vz:mfR(-.5,.5),st:.8,s0:.11,s1:.04,life:mfR(.8,1.5),p:Math.random()<.4?1:0})}
      for(let i=0;i<2;i++){const a=t*3.2+i*Math.PI+mfR(-.3,.3),q=mfR(0,1),r=mgL(1.5,.55,q);mfP({x:own.x+Math.cos(a+q*4)*r,y:gy+.1+q*Math.max(.5,y),z:own.z+Math.sin(a+q*4)*r,vy:mfR(1.5,3),orb:{x:own.x,z:own.z,w:3,k:5},s0:.35,s1:.6,h:.8,a:.6,p:i,st:.6,life:mfR(.4,.7)})}
      if((rg-=dt)<=0){rg=1.1;ukGlow(own.x,own.z,3.2,0xff7a30,.35,1.2)}if(snd)snd.level(Math.min(1,t*2));UK.light.ask(e,0,.10,0x7a5a90)}
    return !fin||t-fin.t<.8};
  e.kill=()=>{if(!fin)UK.ascOn=Math.max(0,(UK.ascOn||1)-1);if(snd)snd.stop(.3);K.kill();if(W.g.parent)W.g.parent.remove(W.g);W.mat.dispose()};return e}
/* a meteor: a molten rock in a tail of fire, falling exactly on the mechanics' timer */
function mfMeteor(x,z,r,T){const K=mfKit(),by=gY(x,z),sx=x+6.5,sz=z-7,sy=by+26,rock=mfBall(.75,true),deb=ukDebris('rock',22,hmMat('stone',0x3a2c28),scene),hot=ukDebris('chunk',12,hmMat('glow',0xff7a20,{e:0xff5a10,ei:2}),scene);scene.add(rock);K.add(mfCircle(x,z,r,T+.3,{tin:.3,w:1.8,tout:.25,a:.8}));let hit=null;const e={},p=new THREE.Vector3(),q=new THREE.Vector3(sx,sy,sz);try{UKS.burst(300,1500,T,.14,'bandpass',1)}catch(_){}
  e.tick=dt=>{K.tick(dt);deb.tick(dt);hot.tick(dt);if(!hit){const k=Math.min(1,e.t/T),kk=Math.pow(k,1.7);p.set(sx+(x-sx)*kk,sy+(by+.5-sy)*kk,sz+(z-sz)*kk);const n=mfLow()?4:9;for(let i=0;i<n;i++){const s=(i+Math.random())/n,ax=q.x+(p.x-q.x)*s,ay=q.y+(p.y-q.y)*s,az=q.z+(p.z-q.z)*s;mfP({x:ax+mfR(-.35,.35),y:ay+mfR(-.35,.35),z:az+mfR(-.35,.35),vx:(sx-x)*.25,vy:2.5,vz:(sz-z)*.25,drag:1,s0:mfR(1.2,1.9),s1:mfR(.7,1.3),h:1.05,life:mfR(.25,.5)});if(i%3===0)mfP({k:1,x:ax,y:ay,z:az,s0:1,s1:2.6,a:.4,h:1,life:mfR(.6,1.1)})}
      for(let i=0;i<2;i++)mfSpark(p.x,p.y,p.z,4,{life:.6});mfP({k:3,x:p.x,y:p.y,z:p.z,s0:5,s1:4.6,h:.45,a:.10,life:.07,fin:.001});q.copy(p);rock.position.copy(p);rock.rotation.x+=dt*6;rock.rotation.z+=dt*4;rock.material.uniforms.uT.value+=dt;
      if(e.t>=T-1e-4){hit={t:e.t};scene.remove(rock);mfBlast(K,x,z,r*1.12,{scorch:6});for(let i=0;i<18;i++){const a=mfR(0,6.283),s=mfR(3,9);deb.spawn({x,y:by+.4,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:mfR(5,11),s:mfR(.5,1.3),life:mfR(1.6,2.6)})}for(let i=0;i<10;i++){const a=mfR(0,6.283),s=mfR(2,7);hot.spawn({x,y:by+.4,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:mfR(5,10),s:mfR(.5,.9),life:mfR(1.2,2)})}
        try{UKS.boom(1.2);UKS.crackle(.6,.1);UKS.burst(2200,400,.7,.14,'bandpass',.8)}catch(_){}if(ukNear(x,z))shake(.3)}return true}
    const t=e.t-hit.t;UK.light.ask(e,0,Math.max(0,1-t/.3)*.6,0x8a4a20);if(t<1.6&&Math.random()<dt*42*(1-t/1.6)){const a=mfR(0,6.283),rr=mfR(.1,r*.85);mfFlame(x+Math.cos(a)*rr,by+.2,z+Math.sin(a)*rr,mfR(.6,1.1),{st:.3})}for(const h of hot.parts)if(Math.random()<.4)mfP({x:h.x,y:h.y,z:h.z,s0:.35,s1:.25,h:.9,life:.25});return t<1.8||deb.parts.length>0};
  e.kill=()=>{K.kill();scene.remove(rock);rock.material.dispose();deb.kill();hot.kill()};return e}

/* ================= F — the flow of mana ================= */
function mgMana(own){const K=mfKit(),e={own};K.add(mfCircle(own.x,own.z,2.1,1.25,{pal:2,tin:.35,w:-2.2,follow:own,tout:.4,a:1}));let b=0;try{UKS.tone(260,780,.5,.09,'sine');UKS.whoosh(.5,.18,300,2200)}catch(_){}
  e.tick=dt=>{K.tick(dt);const t=e.t,gy=gY(own.x,own.z)+(own.y||0),o=mfHand(own,'orb');if(t<.42){for(let i=0;i<5;i++){const a=t*11+i*1.2566,r=mgL(2.1,.9,t/.42);mfP({p:2,x:own.x+Math.cos(a)*r,y:gy+.1+t*1.5,z:own.z+Math.sin(a)*r,to:()=>mfHand(own,'orb'),ts:6.5,tk:4,s0:.42,s1:.22,h:1,a:.85,st:.7,life:.55})}mfP({k:3,p:2,x:o.x,y:o.y,z:o.z,s0:1.2+t*3,s1:1.2+t*3,h:.5,a:.14,life:.07,fin:.001})}
    if(t>=.42&&!b){b=1;mfGlow(o.x,o.y,o.z,6,{p:2,a:1,h:.8,life:.4});K.add(mfRing(own.x,own.z,.3,4.2,.55,{pal:2,fire:1.1}));for(let i=0;i<40;i++)mfSpark(o.x,o.y,o.z,mfR(2,7),{p:2,g:3,life:mfR(.5,1.1)});for(let i=0;i<22;i++){const a=i/22*6.283;mfP({p:2,x:own.x+Math.cos(a)*.7,y:gy+.2,z:own.z+Math.sin(a)*.7,vy:mfR(2,4),orb:{x:own.x,z:own.z,w:5,k:4},s0:.4,s1:.9,h:.9,a:.8,st:.5,life:mfR(.5,.9)})}try{UKS.tone(780,1040,.6,.07,'triangle')}catch(_){}}
    return t<1.3};e.kill=()=>K.kill();if(typeof UK!=='undefined')UK.run(e)}

/* ================= basic attack ================= */
if(typeof BA2!=='undefined')BA2.mage=function(a,D){SFX.orb();P.swing=.2;const own=P,g=new THREE.Group(),b=mfBall(.23);g.add(b);const h=mfHand(P,(P.mesh.userData.mg&&(P.mesh.userData.mg.ak+1)%3===1)?'handL':'orb');for(let i=0;i<6;i++)mfSpark(h.x,h.y,h.z,3.5,{p:i%2,life:.35});mfGlow(h.x,h.y,h.z,1.6,{a:.8,life:.16});
  const st=new THREE.Vector3(h.x,h.y,h.z);let t0=0;
  shoot({mesh:g,x:P.x+a.x*.7,z:P.z+a.z*.7,h:1.3+P.y,vx:a.x*19,vz:a.z*19,dmg:D,from:'p',life:.85,r:.45,splash:1.8*(P.atkA||1),basic:1,sc:0xff8a40,
    tick(p,dt){t0+=dt;const y=p.mesh.position.y||gY(p.x,p.z)+1.3,k=Math.min(1,t0/.12);const x=mgL(st.x,p.x,k),yy=mgL(st.y,y,k),z=mgL(st.z,p.z,k);b.position.set(0,yy-y,0);if(p.mesh)b.position.set(x-p.x,yy-y,z-p.z);b.material.uniforms.uT.value+=dt*3;for(let i=0;i<(mfLow()?1:2);i++){const s=Math.random();mfP({x:x-p.vx*dt*s+mfR(-.07,.07),y:yy+mfR(-.07,.07),z:z-p.vz*dt*s+mfR(-.07,.07),vx:p.vx*.15,vz:p.vz*.15,vy:mfR(0,.5),s0:mfR(.5,.7),s1:.28,h:1,a:.9,life:mfR(.18,.34)})}
      const an=t0*26;for(const q of[0,Math.PI]){const px=-p.vz/19,pz=p.vx/19;mfP({k:2,p:1,x:x+px*Math.cos(an+q)*.24,y:yy+Math.sin(an+q)*.24,z:z+pz*Math.cos(an+q)*.24,vx:p.vx*.2,vz:p.vz*.2,st:1,s0:.13,s1:.03,life:.26})}mfP({k:3,x,y:yy,z,s0:1.2,s1:1.1,h:.45,a:.12,life:.06,fin:.001})},
    onHit(m,p){const y=gY(p.x,p.z)+1.1;mfGlow(p.x,y,p.z,2.6,{a:.9,life:.2});for(let i=0;i<9;i++){const q=mfR(0,6.283),v=mfR(1.5,4.5);mfP({x:p.x,y,z:p.z,vx:Math.cos(q)*v,vz:Math.sin(q)*v,vy:mfR(-.5,3),drag:4,up:2,s0:.35,s1:mfR(.8,1.3),h:1,p:i%4?0:1,life:mfR(.25,.45)})}for(let i=0;i<10;i++)mfSpark(p.x,y,p.z,mfR(3,7),{p:i%3?0:1})}})};

/* ---------- hooks: take the place of the older layers ---------- */
UK.sk.mage=[(o,L,a)=>{const e=mfZ(o,a);if(e)UK.run(e)},(o,L,a)=>{const e=mfX(o,a);if(e)UK.run(e)},(o,L,a)=>{const e=mfC(o,a);if(e)UK.run(e)},null];
UK.cast.mage=(i,own)=>{if(i===3&&own.buff&&own.buff.asc>0)UK.run(mfAscend(own))};
UK.skPre.mage=[()=>true,()=>true,()=>true,()=>true];
u1Meteor=mfMeteor;
if(typeof HMC!=='undefined')HMC.mage={cast(){},tick(){},clear(){}};
if(typeof R2FX!=='undefined')R2FX.mage=()=>{};
/* a small living flame in the open hand and in the crystal while he stands or walks */
function mfIdle(own,dt){const u=own.mesh&&own.mesh.userData,g=u&&u.mg;if(!g||g.dead!=null||own.dead||!own.mesh.visible)return;g.fi=(g.fi||0)+dt*(mfLow()?14:26);const calm=!own.ch&&!(own.buff&&own.buff.asc>0)&&!(own.swing>0)&&g.brk>4&&g.skT>.8&&g.at>.5&&g.manaT>1;
  while(g.fi>1){g.fi--;if(calm){const h=mfHand(own,'handL');mfP({x:h.x+mfR(-.025,.025),y:h.y+.05,z:h.z+mfR(-.025,.025),vx:own.vx?own.vx*.02:0,vy:mfR(.5,.9),up:.6,s0:mfR(.13,.19),s1:mfR(.09,.17),h:1.05,a:.95,st:.8,life:mfR(.2,.34)})}
    if(Math.random()<.30){const o=mfHand(own,'orb');mfP({k:2,x:o.x+mfR(-.12,.12),y:o.y+mfR(-.1,.15),z:o.z+mfR(-.12,.12),vy:mfR(.3,.9),st:.5,s0:.06,s1:.02,life:mfR(.5,.9),p:Math.random()<.3?1:0})}}}
{const _up=update;update=function(dt){_up(dt);try{if(typeof P!=='undefined'&&P&&P.cls==='mage'&&P.mesh)mfIdle(P,dt);mfTick(dt)}catch(e){if(!MF.err){MF.err=1;console.error('mage fx',e)}}}}
{const _cw=clearWorld;clearWorld=function(){MF.parts.length=0;_cw()}}
/* the burning ground hits four times a second: the damage stays, the generic impact picture of every tick does not (the flames show it) */
UK.mute((k,o)=>k==='area'&&o&&o.col==='#ffa060'&&o.nodge===1&&typeof P!=='undefined'&&P&&P.cls==='mage');
