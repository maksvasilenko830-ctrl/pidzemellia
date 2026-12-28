/* =====================================================================
   MENU BACKGROUNDS: jungle in the rain, a forest under a thunderstorm, winter evening, morning fog (and the camp).
   Every place is modelled and rendered in four layers (far, ground, bushes behind the heroes, leaves in front);
   here the layers are laid back into 3D at their real depth, so they move against each other with the camera,
   the plants sway, and rain, splashes, rings on the puddles, lightning, snow, fog and sun rays are live.
   Picture only. Heroes, their page and all buttons are untouched. Off: window.MBG_OFF=1
   Files: assets/menu/<place>_{bg,gnd,near,fg}.webp.  Load after ui_skin.js.
   ===================================================================== */
const MBG={on:null,root:null,T:{value:0},live:[],bolt:null,list:['jungle','storm','snow','fog','camp'],
  names:{jungle:'Джунгли',storm:'Гроза',snow:'Зимний вечер',fog:'Утренний туман',camp:'Лагерь'},
  P:{jungle:{rain:1,sway:1,hemi:[0xcfeedd,0x3a4a24,.95],sun:[0xffe6a8,.95,[5,14,4]],warm:[0xffe2b0,1.7],cool:[0x7fe0b8,1.3],fog:[0xbfe6cc,.30],rays:[0xfff0b0,.20,4,-.34],motes:[0xd8ff80,46,1],drop:0xe4fff2},
     storm:{rain:1.9,sway:2.4,storm:1,hemi:[0x9ab4dc,0x1c2430,.80],sun:[0xb0ccff,.80,[4,14,5]],warm:[0xffc890,1.35],cool:[0x6f9cff,1.6],fog:[0x7f9cc4,.26],drop:0xc4dcff,still:[.505,.80,.075,.20]},
     snow:{snow:1,sway:.6,hemi:[0xc4d2ff,0x8088b8,.95],sun:[0xffd0a8,.85,[7,11,4]],warm:[0xffb878,1.8],cool:[0x86a8ff,1.5],fog:[0xb4c4f4,.20],still:[.66,.66,.10,.14]},
     fog:{sway:.9,leaves:1,hemi:[0xffe6c4,0x5a6a34,1.0],sun:[0xffdca0,1.05,[7,12,4]],warm:[0xffd090,1.8],cool:[0xa8c8ff,1.2],fog:[0xffe0b4,.50],rays:[0xffe0a0,.30,6,-.46],motes:[0xfff0b0,70,.6]}}};
(()=>{
const EYE=new THREE.Vector3(-.6,1.95,6.2),TGT=new THREE.Vector3(.9,1.15,-.2),ASP=2.15,TV=Math.tan(21*Math.PI/180)*1.16;
const PM=(()=>{const c=new THREE.PerspectiveCamera(2*Math.atan(TV)*180/Math.PI,ASP,.05,400);c.position.copy(EYE);c.lookAt(TGT);c.updateMatrixWorld(true);c.updateProjectionMatrix();return new THREE.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)})();
const G=MBG.G={gain:{value:1},fl:{value:new THREE.Vector3(.5,.8,0)},fade:{value:0}};
/* a layer: whatever the shape, the picture is thrown on it from the point where it was rendered */
const VS=`uniform mat4 uP;varying vec4 vQ;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vQ=uP*w;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform sampler2D map;uniform float T,gain,fade,sway,rain,edge,isG;uniform vec3 fl;uniform vec4 still;varying vec4 vQ;varying vec3 vW;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ring(vec2 p,float t){vec2 c=floor(p),f=fract(p)-.5;float h=h1(c),k=fract(t*(.8+h*.5)+h*7.);vec2 o=(vec2(h1(c+3.1),h1(c+9.7))-.5)*.5;float d=length(f-o);return (smoothstep(.05,.0,abs(d-k*.42))*1.-smoothstep(.05,.0,abs(d-k*.42+.06))*.7)*(1.-k)*step(h1(c+floor(t*(.8+h*.5)+h*7.)),.6);}
void main(){vec2 u=vQ.xy/vQ.w*.5+.5;
  if(sway>0.){float a=sin(T*1.1+vW.x*.9+vW.y*.5)+.6*sin(T*2.3+vW.x*2.1-vW.y*1.3)+.35*sin(T*4.7+vW.x*5.+vW.y*3.);vec2 q=(u-still.xy)/still.zw;float m=still.z>0.?smoothstep(.8,1.3,length(q)):1.;u.x+=a*sway*m*smoothstep(-.2,3.,vW.y)*.0011;u.y+=a*sway*m*.00035;}
  float r=0.;if(rain>0.){vec2 g=vW.xz;r=ring(g*2.6,T)+ring(g*3.7+4.3,T*1.13);float far=smoothstep(14.,3.,distance(vW,cameraPosition));r*=far*rain;u+=r*.0016;}
  vec4 c=texture2D(map,u);float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb+=r*(.05+.22*l);
  float d=distance(vQ.xy/vQ.w*.5+.5,fl.xy);c.rgb*=gain;c.rgb+=fl.z*vec3(.55,.68,1.)*(.20*c.rgb+.55*exp(-d*d*16.)*(1.-isG*.8));
  if(edge>0.)c.a*=smoothstep(-edge,-edge+3.2,vW.z);
  gl_FragColor=vec4(c.rgb*fade,c.a);}`;
function layer(g,tex,o){const p=MBG.P[MBG.on]||{};const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:!!o.tr,depthWrite:false,depthTest:true,fog:false,side:THREE.DoubleSide,uniforms:{uP:{value:PM},map:{value:tex},T:MBG.T,gain:G.gain,fade:G.fade,fl:G.fl,sway:{value:(o.sway||0)*(p.sway||0)},rain:{value:o.rain||0},edge:{value:o.edge||0},isG:{value:o.isG||0},still:{value:new THREE.Vector4(...(o.still&&p.still||[0,0,0,0]))}}});
  const q=new THREE.Mesh(g,m);q.renderOrder=o.ro;q.frustumCulled=false;q.userData.noMerge=1;q.userData.noOutline=1;q.userData.mbg=1;return q}
const wall=(z,x0,x1,y0,y1)=>{const g=new THREE.PlaneGeometry(x1-x0,y1-y0);g.translate((x0+x1)/2,(y0+y1)/2,z);return g};
/* one draw call per kind of weather: everything moves in the vertex shader */
function sprites(n,vs,fs,u,add,ro){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const s=new Float32Array(n*4);for(let i=0;i<s.length;i++)s[i]=Math.random();g.setAttribute('s',new THREE.InstancedBufferAttribute(s,4));g.instanceCount=n;
  const m=new THREE.ShaderMaterial({vertexShader:'attribute vec4 s;uniform float T;varying vec2 v;varying float k;varying vec4 vs;'+vs,fragmentShader:'uniform vec3 col;uniform float fade,gain;varying vec2 v;varying float k;varying vec4 vs;'+fs,uniforms:Object.assign({T:MBG.T,fade:G.fade,gain:G.gain,col:{value:new THREE.Color(0xffffff)}},u||{}),transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
  const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.renderOrder=ro;q.userData.noMerge=1;q.userData.noOutline=1;return q}
const C=h=>({value:new THREE.Color(h)});
const rain=(k,col)=>sprites(Math.round(620*k),`uniform float wind;void main(){float z=mix(-13.,5.2,s.y),sp=9.+4.*s.w,H=8.5,y=H-mod(T*sp+s.z*H*3.,H);vec3 d=normalize(vec3(wind,-1.,.04));vec3 p=vec3(mix(-9.,13.,s.x)+(H-y)*wind-H*wind*.5,y,z);float L=.34+.30*s.w;vec3 side=normalize(cross(d,cameraPosition-p));float w=.0042+.0009*max(0.,cameraPosition.z-z);p+=side*position.x*w-d*L*position.y;v=vec2(position.x,position.y);k=(.35+.5*s.w)*smoothstep(0.,.5,y);vs=s;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `void main(){float a=(1.-v.x*v.x)*smoothstep(0.,.25,v.y)*(1.-v.y*.75);gl_FragColor=vec4(col*min(1.6,gain),a*k*.42*fade);}`,{col:C(col),wind:{value:k>1.5?.34:.10}},0,12);
const splash=(k,col)=>sprites(Math.round(230*k),`void main(){float c=T*(1.6+s.w)+s.z*9.,f=fract(c),n=floor(c);vec2 h=fract(sin(vec2(dot(vec2(s.x,n),vec2(12.9,78.2)),dot(vec2(s.y,n),vec2(39.3,11.1))))*43758.5);vec3 p=vec3(mix(-6.,10.,h.x),.02,mix(-7.,4.6,h.y));v=vec2(position.x,position.y);k=1.-f;vs=vec4(f,s.yzw);float r=.05+.09*f;vec3 side=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));p+=side*position.x*r+vec3(0.,1.,0.)*position.y*(.05+.13*sin(f*3.14));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `void main(){float f=vs.x;float a=0.;for(int i=0;i<5;i++){float q=float(i)-2.;vec2 c=vec2(q*.38*(.4+f),(.75-q*q*.13)*1.);a+=smoothstep(.20,.02,length((v-c)*vec2(1.,.8)));}gl_FragColor=vec4(col*min(1.6,gain),a*k*k*.55*fade);}`,{col:C(col)},0,11);
const flakes=()=>sprites(900,`void main(){float H=7.5,sp=.45+.55*s.w,y=H-mod(T*sp+s.z*H*2.,H);vec3 p=vec3(mix(-9.,13.,fract(s.x+T*.012*(1.+s.w)))+sin(T*(.6+s.w)+s.z*40.)*.28,y,mix(-12.,5.,s.y)+cos(T*.7+s.x*30.)*.2);vec4 e=viewMatrix*vec4(p,1.);float r=.016+.026*s.w*s.w;e.xy+=vec2(position.x,position.y*2.-1.)*r;v=vec2(position.x,position.y*2.-1.);k=.55+.45*s.w;vs=s;gl_Position=projectionMatrix*e;}`,
  `void main(){float a=smoothstep(1.,.15,length(v));gl_FragColor=vec4(col,a*k*.95*fade);}`,{col:C(0xf6f9ff)},0,12);
const motes=(col,n,up)=>sprites(n,`void main(){vec3 p=vec3(mix(-6.,10.,s.x)+sin(T*.31+s.y*20.)*.9,.25+2.9*s.z+sin(T*.43+s.x*30.)*.4,mix(-7.,3.6,s.y)+cos(T*.27+s.z*20.)*.8);vec4 e=viewMatrix*vec4(p,1.);v=vec2(position.x,position.y*2.-1.);e.xy+=v*(.05+.05*s.w);k=pow(.5+.5*sin(T*(1.1+s.w*1.6)+s.w*40.),2.);vs=s;gl_Position=projectionMatrix*e;}`,
  `void main(){float d=length(v);float a=smoothstep(.16,.05,d)+.38*pow(max(0.,1.-d),2.2);gl_FragColor=vec4(col*a*k*fade,1.);}`,{col:C(col)},1,10);
const leaves=()=>sprites(46,`void main(){float H=6.,sp=.35+.3*s.w,y=H-mod(T*sp+s.z*H*2.,H);float a=T*(1.+s.w*1.6)+s.x*30.;vec3 p=vec3(mix(-7.,11.,s.x)+sin(a*.8)*.5,y,mix(-8.,3.8,s.y));vec2 q=vec2(position.x,position.y*2.-1.);v=q;vec3 X=vec3(cos(a),sin(a*.7)*.6,sin(a)),Y=normalize(vec3(-sin(a)*.4,cos(a*.6),.6));p+=(X*q.x*.5+Y*q.y)*(.055+.03*s.w);k=.75+.25*cos(a);vs=s;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `void main(){float w=1.-abs(v.y);w=sqrt(max(0.,w))*.95;if(abs(v.x)>w)discard;vec3 c=mix(vec3(.93,.60,.12),vec3(.86,.32,.10),vs.w);c*=k*(.8+.4*step(abs(v.x),.08));gl_FragColor=vec4(c*fade,1.);}`,{},0,10);
/* drifting fog: soft noise, two tiles that slide against each other */
let NT=null;function noiseTex(){if(NT)return NT;const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),I=g.createImageData(n,n),R=[4,8,16,32].map(s=>({s,v:Float32Array.from({length:s*s},Math.random)}));const sm=t=>t*t*(3-2*t);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0,w=.5;for(const r of R){const u=x/n*r.s,q=y/n*r.s,i=u|0,j=q|0,f=sm(u-i),h=sm(q-j),V=(a,b)=>r.v[(b%r.s)*r.s+a%r.s];a+=w*((V(i,j)*(1-f)+V(i+1,j)*f)*(1-h)+(V(i,j+1)*(1-f)+V(i+1,j+1)*f)*h);w*=.5}const k=(y*n+x)*4;I.data[k]=I.data[k+1]=I.data[k+2]=a/.94*255;I.data[k+3]=255}
  g.putImageData(I,0,0);NT=new THREE.CanvasTexture(c);NT.wrapS=NT.wrapT=THREE.RepeatWrapping;if(typeof CACHED!=='undefined')CACHED.add(NT);return NT}
function mist(z,h,col,a,sp,ro){const g=wall(z,-13+z*.6,17-z*.6,-.4,h),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{map:{value:noiseTex()},T:MBG.T,col:C(col),a:{value:a},sp:{value:sp},h:{value:h},fade:G.fade,gain:G.gain},vertexShader:'varying vec3 w;varying vec2 u;void main(){w=position;u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D map;uniform vec3 col;uniform float T,a,sp,h,fade,gain;varying vec3 w;varying vec2 u;void main(){float n=texture2D(map,vec2(w.x*.045+T*sp,w.y*.11)).r*texture2D(map,vec2(w.x*.08-T*sp*.6+.3,w.y*.16+T*sp*.25)).r;float k=smoothstep(.13,.50,n);k*=smoothstep(1.,.15,u.y)*smoothstep(0.,.10,u.y)*smoothstep(0.,.15,u.x)*smoothstep(1.,.85,u.x);gl_FragColor=vec4(col*min(gain,1.5),k*a*fade);}'});
  const q=new THREE.Mesh(g,m);q.renderOrder=ro;q.frustumCulled=false;q.userData.noMerge=1;q.userData.noOutline=1;return q}
function ray(x,z,w,l,ang,col,a,i){const g=new THREE.PlaneGeometry(w,l);g.translate(0,-l/2,0);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,uniforms:{T:MBG.T,col:C(col),a:{value:a},i:{value:i},fade:G.fade},vertexShader:'varying vec2 u;void main(){u=uv;vec3 p=position;p.x*=mix(1.9,.7,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'uniform vec3 col;uniform float T,a,i,fade;varying vec2 u;void main(){float x=u.x*2.-1.;float s=.62+.25*sin(x*7.+i*3.+T*.21)+.18*sin(x*17.-T*.33+i);float k=pow(max(0.,1.-x*x),1.6)*s*smoothstep(0.,.42,u.y)*smoothstep(1.,.86,u.y);gl_FragColor=vec4(col*k*a*(.72+.28*sin(T*.37+i*2.1))*fade,1.);}'});
  const q=new THREE.Mesh(g,m);q.position.set(x,6.6,z);q.rotation.z=ang;q.renderOrder=6;q.frustumCulled=false;q.userData.noMerge=1;q.userData.noOutline=1;return q}
/* lightning: a branching bolt far behind the trees and two or three flashes */
function boltGeo(x,y0,y1){const V=[],F=[];const seg=(p,q,w,d)=>{const n=9,L=[];let ox=0;for(let i=0;i<=n;i++){const t=i/n;ox+=i&&i<n?rnd(-.5,.5):0;L.push([p[0]+(q[0]-p[0])*t+ox*(d?.5:1),p[1]+(q[1]-p[1])*t])}for(let i=0;i<=n;i++){const b=V.length/3,W=w*(1-.6*i/n);V.push(L[i][0]-W,L[i][1],0,L[i][0]+W,L[i][1],0);if(i<n)F.push(b,b+1,b+2,b+1,b+3,b+2);if(d<2&&i>1&&i<n&&Math.random()<.34)seg(L[i],[L[i][0]+rnd(-3,3),L[i][1]-rnd(1,3)],w*.5,d+1);if(i<n&&b+2>V.length/3-1){const c=V.length/3;V.push(L[i+1][0]-W,L[i+1][1],0,L[i+1][0]+W,L[i+1][1],0);F.splice(-6,6,b,b+1,c,b+1,c+1,c)}}};
  seg([x,y0],[x+rnd(-2.5,2.5),y1],.075,0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(F);return g}
function storm(dt){const s=MBG.st||(MBG.st={next:2.2,t:9,seq:[]});s.t+=dt;if((s.next-=dt)<0){s.next=rnd(4.5,9.5);s.t=0;const near=Math.random()<.62;s.pow=near?1:.5;s.seq=[[0,.07],[.13,.24],[.30+rnd(0,.1),.62]];const x=rnd(1.5,13);
    if(MBG.bolt){MBG.root.remove(MBG.bolt);MBG.bolt.geometry.dispose();MBG.bolt=null}if(near){const m=MBG.bm||(MBG.bm=new THREE.MeshBasicMaterial({color:0xe8f0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide}));MBG.bolt=new THREE.Mesh(boltGeo(x,9.5,3.0),m);MBG.bolt.position.z=-15.6;MBG.bolt.renderOrder=1;MBG.bolt.userData.noOutline=1;MBG.bolt.frustumCulled=false;MBG.root.add(MBG.bolt)}
    const v=new THREE.Vector4(x,7,-15.6,1).applyMatrix4(PM);G.fl.value.set(v.x/v.w*.5+.5,v.y/v.w*.5+.5,0)}
  let f=0;for(const [a,b] of s.seq)if(s.t>=a&&s.t<b)f=Math.max(f,1-(s.t-a)/(b-a));f*=s.pow||0;if(typeof PREFS!=='undefined'&&PREFS.flash===false)f*=.35;G.fl.value.z=f;G.gain.value=1+f*.75;if(MBG.bolt){MBG.bolt.visible=f>.04;MBG.bm.opacity=Math.min(1,f*1.6)}if(MBG.lt)MBG.lt.intensity=f*2.2}
/* ---------- a place ---------- */
function drop(){const r=MBG.root;MBG.root=null;MBG.on=null;MBG.st=null;MBG.bolt=null;G.fl.value.z=0;G.gain.value=1;if(!r)return;if(r.parent)r.parent.remove(r);r.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==MBG.bm)o.material.dispose()});(MBG.tx||[]).forEach(t=>t.dispose());MBG.tx=[];MBG.lt=null}
MBG.drop=drop;
{const _c=clearWorld;clearWorld=function(){drop();return _c.apply(this,arguments)}}
function build(k){const p=MBG.P[k];menuClear3D();S.stage=1;MENU.biome='forest';window.MBG_BUILD=1;try{buildArea(26,14,'start','forest')}finally{window.MBG_BUILD=0}while(world.children.length){const o=world.children[0];world.remove(o);disposeTmp(o)}
  Object.assign(A,{w:120,d:120,hills:[],obst:[],torches:[],braziers:[],sway:[],merchant:null,sage:null,floor:null,shafts:null});MBG.on=k;const R=MBG.root=new THREE.Group();R.userData.noMerge=1;world.add(R);MBG.tx=[];G.fade.value=0;MBG.need=4;MBG.bad=0;
  scene.fog&&(scene.fog.near=60,scene.fog.far=200);scene.background=new THREE.Color(0x07060a);hemi.color.set(p.hemi[0]);hemi.groundColor.set(p.hemi[1]);hemi.intensity=p.hemi[2]*.82;sun.color.set(p.sun[0]);sun.intensity=p.sun[1]*.8;sun.position.set(2+p.sun[2][0],p.sun[2][1],p.sun[2][2]);sun.target.position.set(2,0,-.4);
  const me=R,T=n=>{const t=new THREE.TextureLoader().load(`assets/menu/${k}_${n}.webp`,()=>{MBG.need--},undefined,()=>{if(MBG.root===me&&!MBG.bad){MBG.bad=1;console.warn('menu place '+k+' not loaded');const l=MBG.old;l&&setTimeout(()=>{if(MBG.root===me&&!S.running)l()},0)}});t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;MBG.tx.push(t);return t};
  /* far layer: the ground runs away and turns into a wall */
  const bg=new THREE.BufferGeometry();{const X0=-70,X1=80,L=[[-7,0],[-16.5,.4],[-17,40]],V=[];L.forEach(([z,y])=>V.push(X0,y,z,X1,y,z));V.push();bg.setAttribute('position',new THREE.Float32BufferAttribute(V,3));bg.setIndex([0,1,3,0,3,2,2,3,5,2,5,4])}
  R.add(layer(bg,T('bg'),{ro:0,sway:.55,still:1}));
  const gg=new THREE.PlaneGeometry(44,18.6,66,36);gg.rotateX(-Math.PI/2);gg.translate(2,0,-3.4);{const a=gg.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,groundY(a.getX(i),a.getZ(i))+.0)}
  R.add(layer(gg,T('gnd'),{ro:2,tr:1,edge:11.8,isG:1,rain:p.rain?Math.min(1.3,p.rain):0}));
  const sg=gg.clone();sg.translate(0,.02,0);const sh=new THREE.Mesh(sg,new THREE.ShadowMaterial({color:p.snow?0x1c2450:0x04060a,opacity:p.snow?.42:.5,fog:false}));sh.receiveShadow=true;sh.renderOrder=3;sh.material.depthWrite=false;sh.userData.noMerge=1;sh.userData.noOutline=1;R.add(sh);
  R.add(layer(wall(-4.3,-14,19,-2.5,7),T('near'),{ro:5,tr:1,sway:1.3}));R.add(layer(wall(2.7,-8,11,-2,6),T('fg'),{ro:14,tr:1,sway:2.6}));
  const f=p.fog;R.add(mist(-12.5,4.4,f[0],f[1],.010,3),mist(-7.4,2.4,f[0],f[1]*.95,-.014,4),mist(-2.9,1.25,f[0],f[1]*.75,.018,7),mist(1.7,.85,f[0],f[1]*.5,-.022,13));R.userData.near=R.children[R.children.length-1];R.userData.rays=[];
  if(p.rain)R.add(rain(p.rain,p.drop),splash(p.rain,p.drop));if(p.snow)R.add(flakes());if(p.leaves)R.add(leaves());if(p.motes)R.add(motes(...p.motes));
  if(p.rays)for(let i=0;i<p.rays[2];i++){const y=ray([5.4,8.4,2.4,11.2,-.6,6.8][i],[-6.6,-5.2,-8.8,-7.6,-6.2,-2.6][i],[1.5,2.2,1.3,1.8,1.4,1.7][i],10.5,p.rays[3]+[0,.05,-.04,.07,-.02,.03][i],p.rays[0],p.rays[1],i);R.add(y);R.userData.rays.push(y)}
  const warm=new THREE.PointLight(p.warm[0],p.warm[1]*.72,12,1.6);warm.position.set(.4,3.2,3.4);const cool=new THREE.PointLight(p.cool[0],p.cool[1]*.75,12,1.6);cool.position.set(5.5,3,1.9);const rim=new THREE.PointLight(0xffffff,1.25,9,1.6);rim.position.set(2.3,2.9,-3.1);scene.add(warm,cool,rim);MENU.lights=[warm,cool,rim];
  if(p.storm){MBG.lt=new THREE.DirectionalLight(0xc8dcff,0);MBG.lt.position.set(5,9,-6);R.add(MBG.lt)}
  MENU.trio=[];menuSetTrio();MENU.swapT=12;MENU.t=0;camera.position.set(-.6,groundY(2,0)+1.95,6.2);camera.lookAt(.9,groundY(2,0)+1.15,-.2)}
const KEY='rk_menu_place';const get=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}},put=k=>{try{localStorage.setItem(KEY,k)}catch(e){}};
const label=()=>{const b=document.getElementById('mmPlace');if(b){b.title='Фон меню: '+(MBG.names[MBG.cur]||'')+'. Нажми, чтобы сменить';b.setAttribute('aria-label',b.title)}};
MBG.old=menuBackdrop;let first=1;
MBG.go=k=>{if(!MBG.names[k])k='jungle';MBG.cur=k;put(k);label();if(k==='camp'){MBG.old();return}try{build(k)}catch(e){console.warn('menu place',e);drop();MBG.old()}};
/* every visit to the menu shows the next place; the button changes it at once */
menuBackdrop=function(){if(window.MBG_OFF)return MBG.old.apply(this,arguments);const L=MBG.list,i=L.indexOf(MBG.cur||get());MBG.go(L[(i+1)%L.length])};
{const _aw=animWorld;animWorld=function(dt){MBG.mute=!!MBG.root;let r;try{r=_aw(dt)}finally{MBG.mute=false}if(MBG.root){MBG.T.value+=dt;const near=!MENU.focus;MBG.root.userData.near.visible=near;MBG.root.userData.rays.forEach(y=>y.visible=near);const l0=MENU.lights[0];if(l0&&!MENU.focus)l0.intensity=MBG.P[MBG.on].warm[1]*.72;if(MBG.need<=0&&G.fade.value<1)G.fade.value=Math.min(1,G.fade.value+dt*1.6);if(MBG.P[MBG.on].storm)storm(dt)}return r}}
/* the camp's sparks do not fly in the rain and snow */
{const _e=emit;emit=function(x,y,z,o){if(MBG.mute&&o&&o.col===0xffa040&&o.col2===0xff5010)return;return _e.apply(this,arguments)}}
{const b=document.createElement('button');b.id='mmPlace';b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M4 17l5-6 4 4.5 2.5-2.7L20 17"/><circle cx="16" cy="9" r="1.5"/></svg>';
  b.onclick=()=>{const L=MBG.list;MBG.go(L[(L.indexOf(MBG.cur)+1)%L.length])};const I=document.querySelector('#dTop .dIcons'),F=document.querySelector('#title .mmFoot');if(I)I.insertBefore(b,I.querySelector('button'));else if(F)F.insertBefore(b,F.querySelector('.mmVer'));label()}
const go=()=>{if(!S.running&&!MBG.cur)menuBackdrop()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
