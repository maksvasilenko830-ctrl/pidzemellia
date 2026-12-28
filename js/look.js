/* =====================================================================
   НОВИЙ ВИГЛЯД СВІТУ — sculpted rocks, painted ground, leafy trees, thick grass, light and mist for every land.
   Visual only: arena shape, obstacles, timings and balance are untouched.
   ===================================================================== */
/* soft pillars of light instead of the two flat cylinders */
lightColumnP=function(x,z,col,h=22,r=1.6,T=1.6){const g=new THREE.Group(),mk=(c,q,a)=>{const geo=new THREE.CylinderGeometry(r*q*.75,r*q,1,28,1,true);geo.translate(0,.5,0);const m=new THREE.Mesh(geo,afxBeamMat());m.material.color.set(c);m.scale.y=h;m.userData.a=a;m.renderOrder=6;g.add(m);return m},L=[mk(col,1.15,.30),mk(0xfff4e0,.32,.34)];
  g.position.set(x,gY(x,z),z);addFx(g,T,(e,k)=>{const s=k<.12?k/.12:Math.pow(1-(k-.12)/.88,1.6);g.scale.set(.35+.65*s,1,.35+.65*s);L.forEach(m=>m.material.opacity=m.userData.a*s)})};
lightColumn=function(x,z,r,col,life=.6){const geo=new THREE.CylinderGeometry(r*.8,r,1,24,1,true);geo.translate(0,.5,0);const c=new THREE.Mesh(geo,afxBeamMat());c.material.color.set(col);c.scale.y=20;c.renderOrder=6;c.position.set(x,gY(x,z),z);addFx(c,life,(e,k)=>{c.scale.x=c.scale.z=1-k*.7;c.material.opacity=.7*(1-k)});flash(x,z,col,3)};
/* the "about to strike" sign over a boss: a soft ember glow with a small star instead of a solid red ball */
headGlow=function(o,col,s){if(!o.headGlow){const g=new THREE.Group(),sp=(t,c,k,a)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex(t),color:c,transparent:true,opacity:a,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false}));q.scale.setScalar(k);q.renderOrder=8;g.add(q)};sp('glow',col,5.5,.42);sp('spark',0xffc890,3.2,.8);scene.add(g);o.headGlow=g}
  o.headGlow.scale.setScalar(s);o.headGlow.visible=true;return o.headGlow};
/* === WORLD === */
const LK={t:{},n:{},left:0,rock:{},g:{},m:{},off:false};
const lkB=b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a};
const lkUrl=b=>URL.createObjectURL(new Blob([lkB(b)],{type:'image/webp'}));
function lkTex(o){const t=new THREE.Texture();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;const c=document.createElement('canvas');c.width=c.height=2;const g=c.getContext('2d');g.fillStyle=o;g.fillRect(0,0,2,2);t.image=c;t.needsUpdate=true;CACHED.add(t);return t}
/* normal (rg) and height (b) are worked out from the height picture when it arrives */
function lkNormal(im,t){const n=im.width,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,n,n),p=d.data,h=new Float32Array(n*n);for(let i=0;i<n*n;i++)h[i]=p[i*4];
  const q=(x,y)=>h[((y+n)%n)*n+((x+n)%n)];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(q(x+1,y-1)+2*q(x+1,y)+q(x+1,y+1)-q(x-1,y-1)-2*q(x-1,y)-q(x-1,y+1))/255,dy=(q(x-1,y+1)+2*q(x,y+1)+q(x+1,y+1)-q(x-1,y-1)-2*q(x,y-1)-q(x+1,y-1))/255,i=(y*n+x)*4;
    p[i]=Math.max(0,Math.min(255,128-dx*150));p[i+1]=Math.max(0,Math.min(255,128-dy*150));p[i+2]=h[y*n+x];p[i+3]=255}g.putImageData(d,0,0);t.image=c;t.needsUpdate=true}
function lkTexReg(k,a,h){const T=LK.t[k]=lkTex('#808080'),Q=LK.n[k]=lkTex('#808080');T.flipY=Q.flipY=false;const i=new Image(),j=new Image();LK.left+=2;i.onload=()=>{T.image=i;T.needsUpdate=true;LK.left--};j.onload=()=>{lkNormal(j,Q);LK.left--};i.src=lkUrl(a);j.src=lkUrl(h)}
function lkLeafReg(a){const T=LK.leaf=lkTex('#506030');T.wrapS=T.wrapT=THREE.ClampToEdgeWrapping;const i=new Image();LK.left++;i.onload=()=>{T.image=i;T.needsUpdate=true;LK.left--};i.src=lkUrl(a)}
function lkRockReg(D){for(const k in D){const d=D[k],P=new Int16Array(lkB(d.p).buffer),N=new Int8Array(lkB(d.n).buffer),A_=lkB(d.a),I=new Uint16Array(lkB(d.i).buffer),n=A_.length,p=new Float32Array(n*3),q=new Float32Array(n*3),c=new Float32Array(n*3);
    for(let i=0;i<n*3;i++){p[i]=P[i]/32767*d.s;q[i]=N[i]/127;c[i]=A_[i/3|0]/255}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();CACHED.add(g);LK.rock[k]=g}}
const lkOn=()=>!LK.off&&LK.t.grass&&LK.rock.b0;
const LKH=(h,k=1)=>{const c=new THREE.Color(h);return new THREE.Vector3(c.r*k,c.g*k,c.b*k)};
/* every land: main ground, path / patches, slopes; tints; rock colour and what lies on top of the stones; glow in the cracks */
const LKB={
  forest:{a:'grass',b:'dirt',c:'rock',ta:LKH(0xdcf4dc,.74),tb:LKH(0xe8e4e8,.86),sc:1.3,fl:.42,rock:LKH(0xd8d4c8,.92),top:'grass',tt:LKH(0xf0ffd8,.80),gr:0},
  desert:{a:'sand',b:'dirt',c:'rock',ta:LKH(0xfff4e4,.96),tb:LKH(0xffe8c8,1.75),rock:LKH(0xffd0a0,1.02),top:'sand',tt:LKH(0xffffff,.95),gr:1,tk:.7},
  winter:{a:'snow',b:'dirt',c:'rock',ta:LKH(0xffffff,.88),tb:LKH(0x98b4e0,1.25),rock:LKH(0xb8c8e0,.95),top:'snow',tt:LKH(0xffffff,.95),gr:3,tk:1.25,pw:.55},
  lair:{a:'flag',b:'snow',c:'rock',ta:LKH(0x90b4e8,1.0),tb:LKH(0xd0e4ff,.85),rock:LKH(0x88a8d8,.95),top:'snow',tt:LKH(0xe0f0ff,.9),glow:LKH(0x3080ff,.5),gh:.2,rough:.5},
  swamp:{a:'mud',b:'dirt',c:'rock',ta:LKH(0xe8f0d0,1.0),tb:LKH(0xb0a888,.8),rock:LKH(0xa8b098,.85),top:'mud',tt:LKH(0xc8e8a8,.95),gr:0,rough:.62},
  ashen:{a:'basalt',b:'dirt',c:'rock',ta:LKH(0xd8d0d0,1.0),tb:LKH(0x8a98b4,.95),rock:LKH(0x8a7870,.85),top:'dirt',tt:LKH(0x9a9088,.8),glow:LKH(0xff4a0c,1.7),gh:.20,gp:.52},
  crystal:{wl:.5,a:'voidt',b:'flag',c:'rock',ta:LKH(0xc8c4ff,1.05),tb:LKH(0xb0a8e8,.85),rock:LKH(0xa898e0,.85),glow:LKH(0x9a50ff,.9),gh:.22,gp:.55,rough:.5},
  sunken:{wl:.5,a:'cobble',b:'sand',c:'rock',ta:LKH(0x90d0d0,.85),tb:LKH(0xb8c4d0,.62),rock:LKH(0x80b8b8,.85),top:'mud',tt:LKH(0x80d8b0,.9),rough:.5},
  celestial:{a:'marble',b:'flag',c:'rock',ta:LKH(0xfff4e0,.86),tb:LKH(0xffe8c0,1.0),rock:LKH(0xfff0dc,1.1),top:'grass',tt:LKH(0xffffff,.8),rough:.55,sc:.9},
  dead:{wl:.5,a:'cobble',b:'dirt',c:'rock',ta:LKH(0xb8b4c0,.80),tb:LKH(0x8a98a0,.80),rock:LKH(0x9a98a4,.8),top:'mud',tt:LKH(0x9a9880,.6)},
  time:{a:'flag',b:'marble',c:'rock',ta:LKH(0xb4b8d4,.80),tb:LKH(0xd8c8a0,.66),rock:LKH(0xa8acc8,.88),wl:.62,glow:LKH(0x3a9cff,.8),gh:.17,gp:.60,rough:.55,nm:1},
  blood:{a:'cobble',b:'marble',c:'rock',ta:LKH(0xa8a0a8,.62),tb:LKH(0xb8a8a8,.52),rock:LKH(0xa89498,.8),wl:.62,rough:.5,nm:1},
  voidb:{wl:.5,a:'voidt',b:'basalt',c:'rock',ta:LKH(0xb8b4d0,.80),tb:LKH(0xa8a0c0,.85),rock:LKH(0x8878b0,.75),glow:LKH(0xa040ff,1.),gh:.24,gp:.5,rough:.5},
  abyss:{a:'voidt',b:'flag',c:'rock',ta:LKH(0xc8b8ff,.9),tb:LKH(0x9888c0,.7),rock:LKH(0x8070a8,.75),glow:LKH(0x9040ff,1.1),gh:.24,gp:.5,rough:.45},
  heart:{wl:.5,a:'basalt',b:'voidt',c:'rock',ta:LKH(0xffb8a0,.8),tb:LKH(0xc87870,.8),rock:LKH(0x9a6a60,.75),glow:LKH(0xff2408,1.5),gh:.22,gp:.55}
};
const lkBio=k=>LKB[k]||{a:'flag',b:'dirt',c:'rock',ta:LKH(0xffffff,.8),tb:LKH(0xffffff,.8),rock:LKH(0xffffff,.8)};
const LK_V=`varying vec3 vWP;`,LK_1=new THREE.Vector3(1,1,1);
const lkSmooth=sh=>{sh.fragmentShader=sh.fragmentShader.replace('artRamp( dot( geometry.normal, directLight.direction ) )','saturate( dot( geometry.normal, directLight.direction ) )')};
/* ---------- ground: three painted layers, blended by height, with relief ---------- */
function lkGroundMat(bk,dark,outer){const L=lkBio(bk),m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:L.rough||.95,metalness:0});m.userData.rim=0;m.userData.paint=.25;const T=LK.t,N=LK.n,v=x=>({value:x}),dk=(dark?.86:1)*(outer?.55:1);
  const U={tA:v(T[L.a]),tB:v(T[L.b]),tC:v(T[L.c]),nA:v(N[L.a]),nB:v(N[L.b]),nC:v(N[L.c]),cA:v((L.ta||LK_1).clone().multiplyScalar(dk)),cB:v((L.tb||LK_1).clone().multiplyScalar(dk)),cC:v((L.rock||LK_1).clone().multiplyScalar(dk*.9)),uGl:v(L.glow||new THREE.Vector3()),uGh:v(new THREE.Vector2(L.gh||0,L.gp||0)),uK:v(new THREE.Vector3(L.nm?0:1,L.sc||1,outer?1:0)),uTm:WINDU.time,uFl:v(L.fl==null?.18:L.fl)};
  m.onBeforeCompile=sh=>{artPatch(sh,m);lkSmooth(sh);Object.assign(sh.uniforms,U);
    sh.vertexShader='attribute vec4 aW;varying vec4 vW;'+LK_V+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=aW;vWP=(modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('void main() {',`uniform sampler2D tA,tB,tC,nA,nB,nC;uniform vec3 cA,cB,cC,uGl,uK;uniform vec2 uGh;uniform float uTm,uFl;varying vec4 vW;${LK_V}
      void lkS(sampler2D t,sampler2D n,vec2 u,float mx,float k,out vec3 c,out vec3 q){c=texture2D(t,u).rgb;q=texture2D(n,u).rgb;if(mx>.01){vec2 v=mat2(.788,.616,-.616,.788)*u*.61+.37;vec3 c2=texture2D(t,v).rgb,q2=texture2D(n,v).rgb;q2.xy=mat2(.788,-.616,.616,.788)*(q2.xy-.5)+.5;c=mix(c,c2,mx*k);q=mix(q,q2,mx*k);}}
      vec3 lkN;float lkH;
      void main() {`)
     .replace('#include <map_fragment>',`vec2 wp=vWP.xz;float n1=artN(vec3(wp*.16,3.)),n2=artN(vec3(wp*.55,9.)),n3=artN(vec3(wp*1.9,5.));float mx=smoothstep(.42,.58,n1*.6+n2*.4)*uK.x;
      vec3 a,b,c,qa,qb,qc;lkS(tA,nA,wp*.21*uK.y,mx,1.,a,qa);lkS(tB,nB,wp*.23,mx,1.,b,qb);vec3 gn=normalize(cross(dFdx(vWP),dFdy(vWP)));gn=abs(gn);float sx=smoothstep(-.1,.1,gn.x-gn.z);vec2 u1=vec2(wp.x,-vWP.y-abs(wp.y)*.8),u2=vec2(wp.y,-vWP.y-abs(wp.x)*.8);lkS(tC,nC,mix(u1,u2,step(.5,sx))*.22,0.,0.,c,qc);
      a=mix(a,texture2D(tA,wp*.21*uK.y,3.6).rgb,uFl);a*=cA;b=mix(b,texture2D(tB,wp*.23,3.6).rgb,uFl*.55);b*=cB;c*=cC;float wb=vW.x,wc=max(vW.y,uK.z);
      float kb=smoothstep(-.14,.14,(wb-.5)*1.45+(qb.z-qa.z)*.42+(n2-.5)*1.05+(n3-.5)*.45);vec3 g=mix(a,b,kb),q=mix(qa,qb,kb);
      float kc=smoothstep(-.12,.12,(wc-.5)*1.8+(qc.z-q.z)*.5+(n2-.5)*.5);g=mix(g,c,kc);q=mix(q,qc,kc);
      g*=mix(.80,1.16,smoothstep(.25,.75,n1))*mix(.93,1.06,n2);g=mix(g,g*vec3(1.07,1.,.90),smoothstep(.5,.85,n2)*.6);g*=1.-vW.z*.72;
      diffuseColor.rgb*=g;lkN=vec3(q.xy-.5,q.z);lkH=q.z;`)
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(lkN.x,0.,lkN.y,0.)).xyz*1.55);')
     .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      if(uGh.x>0.){float cr=smoothstep(uGh.x,uGh.x*.35,lkH),zn=smoothstep(uGh.y,uGh.y+.16,artN(vec3(vWP.xz*.23,uTm*.05))+.12*sin(uTm*.8+vWP.x*.5));totalEmissiveRadiance+=uGl*cr*zn*(.8+.2*sin(uTm*1.7+vWP.z));}`)};
  m.customProgramCacheKey=()=>'lkGround';return m}
/* ---------- stone, wood and metal grain on solid things: three-way projection in the object's own space ---------- */
function lkGrain(m,kind,o={}){const U={tR:{value:LK.t[kind]},nR:{value:LK.n[kind]},uS:{value:new THREE.Vector4(o.s||.42,o.k||1.75,o.n==null?.9:o.n,o.top?1:0)},tT:{value:LK.t[o.top||kind]},nT:{value:LK.n[o.top||kind]},cT:{value:o.tt||LK_1},uTk:{value:o.tk||1}};
  const prev=m.onBeforeCompile;m.onBeforeCompile=function(sh){artPatch(sh,m);if(o.soft)lkSmooth(sh);Object.assign(sh.uniforms,U);
    sh.vertexShader='varying vec3 vLP;varying vec3 vLN;varying vec3 vWQ;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vLN=normal;vec3 lkO=vec3(0.);float lkQ=length(modelMatrix[1].xyz);vec4 lkW=vec4(position,1.);
      #ifdef USE_INSTANCING
        lkQ*=length(instanceMatrix[1].xyz);lkO=instanceMatrix[3].xyz*1.7;lkW=instanceMatrix*lkW;
      #endif
      vLP=position*lkQ+lkO;vWQ=(modelMatrix*lkW).xyz;`);
    sh.fragmentShader=sh.fragmentShader.replace('void main() {',`uniform mat3 normalMatrix;uniform sampler2D tR,nR,tT,nT;uniform vec4 uS;uniform vec3 cT;uniform float uTk;varying vec3 vLP;varying vec3 vLN;varying vec3 vWQ;vec3 lkD;
      void main() {`).replace('#include <color_fragment>',`#include <color_fragment>
      {vec3 n0=normalize(vLN),w=pow(abs(n0),vec3(4.));w/=w.x+w.y+w.z;vec3 p=vLP*uS.x;
       vec3 cx=texture2D(tR,vec2(p.z,-p.y)).rgb,cy=texture2D(tR,p.xz).rgb,cz=texture2D(tR,vec2(p.x,-p.y)).rgb,x=texture2D(nR,vec2(p.z,-p.y)).rgb,y=texture2D(nR,p.xz).rgb,z=texture2D(nR,vec2(p.x,-p.y)).rgb;
       vec3 c=cx*w.x+cy*w.y+cz*w.z;lkD=vec3(0.,-(x.y-.5),x.x-.5)*w.x+vec3(y.x-.5,0.,y.y-.5)*w.y+vec3(z.x-.5,-(z.y-.5),0.)*w.z;lkD*=uS.z;float h=x.z*w.x+y.z*w.y+z.z*w.z;
       float lm=artN(vLP*.7);c*=mix(.82,1.14,lm);diffuseColor.rgb*=c*uS.y;
       if(uS.w>.5){vec3 t=texture2D(tT,vWQ.xz*.24).rgb*cT,q=texture2D(nT,vWQ.xz*.24).rgb;float k=smoothstep(-.10,.12,(n0.y*uTk-.62)*1.3+(artN(vWQ*1.3)-.5)*.75+(q.z-h)*.35+(vLP.y-lkBase)*0.);diffuseColor.rgb=mix(diffuseColor.rgb,t*(.55+.45*diffuseColorAO),k);lkD=mix(lkD,vec3(q.x-.5,0.,q.y-.5),k);}}`.replace('+(vLP.y-lkBase)*0.','').replace('diffuseColorAO',m.vertexColors?'vColor.r':'1.'))
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+normalMatrix*lkD*1.5);')};
  m.customProgramCacheKey=()=>'lkGrain'+(o.top?1:0)+(o.soft?1:0)+(m.vertexColors?1:0);m.userData.lk=1;return m}
/* ---------- rocks ---------- */
function lkRockMat(bk){const key='r_'+bk;if(LK.m[key])return LK.m[key];const L=lkBio(bk),m=new THREE.MeshStandardMaterial({color:new THREE.Color(L.rock.x,L.rock.y,L.rock.z),vertexColors:true,roughness:.92,metalness:0});m.userData.rim=.18;m.userData.paint=.2;CACHED.add(m);return LK.m[key]=lkGrain(m,'rock',{s:.36,k:1.0,n:1,top:L.top,tt:L.tt,tk:L.tk||1,soft:1})}
{const _pr=propRock;propRock=function(col,s=1){if(!lkOn()||!A)return _pr.apply(this,arguments);const g=new THREE.Group(),cl=s>1.5,k=cl?'c'+(Math.random()*6|0):'b'+(Math.random()*5|0),m=new THREE.Mesh(LK.rock[k],lkRockMat(A.biome));m.castShadow=m.receiveShadow=true;
  if(cl){const q=.50+.05*(s-1.6);m.scale.set(s*q*1.12,s*q*rnd(.95,1.4),s*q*1.05);g.userData.lkC=1}else{m.scale.setScalar(s*.92);m.rotation.y=rnd(0,TAU)}m.userData.lkR=k;g.add(m);return g}}
/* ---------- foliage ---------- */
function lkLeafMat(){if(LK.m.leaf)return LK.m.leaf;const m=new THREE.MeshStandardMaterial({map:LK.leaf,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,roughness:.85});m.userData.rim=.12;m.userData.paint=.15;
  m.onBeforeCompile=sh=>{artPatch(sh,m);lkSmooth(sh);sh.uniforms.uTm=WINDU.time;sh.vertexShader='uniform float uTm;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 lw=modelMatrix*vec4(position,1.);transformed+=vec3(sin(uTm*1.9+lw.x*1.7+lw.y),sin(uTm*2.3+lw.z*2.1)*.5,cos(uTm*1.6+lw.z*1.5))*.030*(.4+position.y*.25);');
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);geometryNormal=normal;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.10,.12,.05);')};
  m.customProgramCacheKey=()=>'lkLeaf';CACHED.add(m);const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:LK.leaf,alphaTest:.42,side:THREE.DoubleSide});CACHED.add(d);LK.m.leafD=d;return LK.m.leaf=m}
function lkBark(){if(LK.m.bark)return LK.m.bark;const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});m.userData.rim=.15;m.userData.paint=.2;CACHED.add(m);return LK.m.bark=lkGrain(m,'bark',{s:.8,k:1.9,n:1.3,soft:1})}
class LkCards{constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
  /* a leaf card: centre, right and up vectors, atlas cell, lighting normal, colour bottom/top */
  add(o,r,u,cell,n,c0,c1){const cx=cell%4,cy=cell>>2,e=.004,U=[cx/4+e,(cx+1)/4-e],V=[1-(cy+1)/2+e,1-cy/2-e];const q=[[-1,-1],[1,-1],[1,1],[-1,1]];for(const i of[0,1,2,0,2,3]){const[a,b]=q[i],c=b>0?c1:c0;this.p.push(o.x+r.x*a+u.x*b,o.y+r.y*a+u.y*b,o.z+r.z*a+u.z*b);this.n.push(n.x,n.y,n.z);this.c.push(c.r,c.g,c.b);this.u.push(U[a>0?1:0],V[b>0?1:0])}}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.computeBoundingSphere();CACHED.add(g);return g}}
const LK_PAL=[[0x38462c,0xb4c88c,0xe4dca4],[0x30442c,0xa4c484,0xd8dc9c],[0x2c4232,0x98c090,0xccdcac],[0x46462a,0xccbc78,0xecd08c]];
function lkCrown(cards,buf,blobs,ctr,R,pal,cell,dens,size){const V=()=>new THREE.Vector3(),dk=_ac(pal[0]),md=_ac(pal[1]),lt=_ac(pal[2]);let y0=1e9,y1=-1e9;blobs.forEach(b=>{y0=Math.min(y0,b[1]-b[3]);y1=Math.max(y1,b[1]+b[3])});
  blobs.forEach((b,bi)=>{artClump(buf,b[0],b[1],b[2],b[3]*.72,bi*3.1+7,[0x0e1a0a,0x1c300f,0x30481a],{detail:1,lump:.4});const n=Math.round(dens*b[3]*b[3]*14);
    for(let i=0;i<n;i++){const t=(i+.5)/n,ph=i*2.39996+bi,cy=1-1.75*t,sr=Math.sqrt(Math.max(0,1-cy*cy)),d=new THREE.Vector3(Math.cos(ph)*sr,cy,Math.sin(ph)*sr),rr=b[3]*(.86+R()*.22),o=new THREE.Vector3(b[0]+d.x*rr,b[1]+d.y*rr*.88,b[2]+d.z*rr);
      const nn=V().copy(o).sub(ctr).normalize().lerp(d,.4);nn.y+=.18;nn.normalize();const f=V().copy(d).add(V().set(R()-.5,(R()-.5)*.8+.15,R()-.5).multiplyScalar(.9)).normalize(),r=V().set(0,1,0).cross(f);if(r.lengthSq()<.01)r.set(1,0,0);r.normalize();const u=V().copy(f).cross(r),a=R()*6.283,ca=Math.cos(a),sa=Math.sin(a),s=size*(.75+R()*.5),r2=V().copy(r).multiplyScalar(ca).addScaledVector(u,sa).multiplyScalar(s),u2=V().copy(u).multiplyScalar(ca).addScaledVector(r,-sa).multiplyScalar(s);
      const h=Math.max(0,Math.min(1,(o.y-y0)/(y1-y0))),k=Math.pow(h,1.1)*(.65+.35*Math.max(0,nn.y))+(R()-.5)*.16,c=new THREE.Color();c.copy(dk).lerp(md,Math.min(1,Math.max(0,k*1.55))).lerp(lt,Math.max(0,k-.62)*1.6);cards.add(o,r2,u2,cell==null?(R()<.6?0:1):cell,nn,c,c)}})}
function lkMesh2(tr,lf,s,sway){const g=new THREE.Group(),a=new THREE.Mesh(tr,lkBark()),b=new THREE.Mesh(lf,lkLeafMat());a.castShadow=b.castShadow=a.receiveShadow=true;b.receiveShadow=true;b.customDepthMaterial=LK.m.leafD;g.add(a,b);g.scale.setScalar(s);if(sway)g.userData.sway=1;return g}
function lkTree(v){const k='tree'+v;if(LK.g[k])return LK.g[k];const R=artRand(v*17+5),tb=new ArtBuf(),cd=new LkCards(),bark=[0x4a3a2c,0x7a6048,0xa08a6c],H=2.0+R()*.5,I4=new THREE.Matrix4();
  artTrunk(tb,I4,[[.50,0],[.34,.16],[.25,.5],[.21,1.1],[.17,1.6],[.12,H],[.03,H+.4]],v,bark,{seg:11});for(let i=0;i<5;i++){const a=i/5*TAU+R();artTrunk(tb,new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeRotationZ(-1.28)).setPosition(Math.cos(a)*.25,.06,-Math.sin(a)*.25),[[.15,0],[.10,.3],[.02,.75]],v+i,bark,{seg:7,bend:.3})}
  const top=H+.55,bl=[[0,top+.35,0,1.0]];const n=6+(R()*2|0);for(let i=0;i<n;i++){const a=i/n*TAU+R()*.5,d=.85+R()*.35;bl.push([Math.cos(a)*d,top-.15+(R()-.5)*.7,Math.sin(a)*d,.58+R()*.2])}for(let i=0;i<3;i++){const a=R()*TAU;bl.push([Math.cos(a)*.45,top+.95+R()*.25,Math.sin(a)*.45,.52+R()*.14])}
  for(let i=0;i<4;i++){const b=bl[1+i*2%(bl.length-1)],a=Math.atan2(b[2],b[0]);artTrunk(tb,new THREE.Matrix4().makeRotationY(-a).multiply(new THREE.Matrix4().makeRotationZ(-.85)).setPosition(0,1.25+i*.2,0),[[.085,0],[.06,.5],[.02,1.1]],v*3+i,bark,{seg:6,bend:.5})}
  lkCrown(cd,tb,bl,new THREE.Vector3(0,top-.1,0),R,LK_PAL[v%4],null,2.9,.42);return LK.g[k]=[tb.build(),cd.build()]}
{const _pt=propTree;propTree=function(s=1){if(!lkOn())return _pt(s);const[t,l]=lkTree(Math.random()*6|0);return lkMesh2(t,l,s*.95,1)}}
function lkBush(v){const k='bush'+v;if(LK.g[k])return LK.g[k];const R=artRand(v*31+9),tb=new ArtBuf(),cd=new LkCards(),bl=[];const n=2+(R()*2|0);for(let i=0;i<n;i++){const a=i/n*TAU+R();bl.push([Math.cos(a)*.26,.26+R()*.12,Math.sin(a)*.26,.34+R()*.12])}lkCrown(cd,tb,bl,new THREE.Vector3(0,-.1,0),R,LK_PAL[(v+1)%4],1,4.2,.24);
  if(v%2){const b=new THREE.IcosahedronGeometry(.045,1);for(let i=0;i<10;i++){const a=R()*TAU,y=.25+R()*.4;tb.addGeo(b,new THREE.Matrix4().makeTranslation(Math.cos(a)*.52,y,Math.sin(a)*.52),c=>c.setHex(i%3?0xd8303a:0xff7a6a))}b.dispose()}return LK.g[k]=[tb.build(),cd.build()]}
{const _pb=propBush;propBush=function(){if(!lkOn())return _pb();const[t,l]=lkBush(Math.random()*5|0);return lkMesh2(t,l,rnd(.9,1.35),0)}}
function lkPine(v,snow){const k='pine'+v+(snow?'s':'');if(LK.g[k])return LK.g[k];const R=artRand(v*13+3),tb=new ArtBuf(),cd=new LkCards(),V=(x,y,z)=>new THREE.Vector3(x,y,z);artTrunk(tb,new THREE.Matrix4(),[[.30,0],[.2,.25],[.15,1.1],[.1,2.6],[.02,4.1]],v+3,[0x3a2c22,0x5e4838,0x86705a],{bend:.18});
  const T=9,dk=_ac(snow?0x4a5a60:0x2c3c2c),md=_ac(snow?0xc8d4dc:0x9cb88c),lt=_ac(snow?0xffffff:0xe0ecb0);for(let t=0;t<T;t++){const q=t/(T-1),y=.75+q*3.05,rad=1.45*(1-q*.86)*(.92+R()*.14),n=Math.round(10-5*q);
    const co=new THREE.ConeGeometry(rad*.5,.75-.3*q,8,1,true);tb.addGeo(co,new THREE.Matrix4().makeTranslation(0,y+.05,0),c=>c.setHex(snow?0x26352e:0x14220f));co.dispose();
    for(let i=0;i<n;i++){const a=(i+(t%2)*.5)/n*TAU+R()*.25,d=V(Math.cos(a),0,Math.sin(a)),dr=.30+.25*(1-q)+R()*.12,dir=V(d.x,-dr,d.z).normalize(),L=rad*(.92+R()*.2)*.56,o=V(dir.x*L,y+dir.y*L+.12,dir.z*L),sd=V(-d.z,0,d.x),up=V().crossVectors(sd,dir).normalize();if(up.y<0)up.negate();
      const c=new THREE.Color().copy(dk).lerp(md,.25+.5*q+R()*.2),c1=new THREE.Color().copy(md).lerp(lt,.35+.4*q+R()*.2),nn=V(d.x*.6,.75,d.z*.6).normalize();for(const s of[-.30,.30]){const r=V().copy(sd).multiplyScalar(Math.cos(s)).addScaledVector(up,Math.sin(s)).multiplyScalar(L*.80);cd.add(o,r,V().copy(dir).multiplyScalar(L*1.02),snow?3:2,nn,c,c1)}}}
  for(let i=0;i<3;i++){const a=i/3*Math.PI,r=V(Math.cos(a)*.26,0,Math.sin(a)*.26);cd.add(V(0,4.02,0),r,V(0,.42,0),snow?3:2,V(0,1,0),md,lt)}return LK.g[k]=[tb.build(),cd.build()]}
{const _pp=propPine;propPine=function(s=1,snow=true){if(!lkOn())return _pp(s,snow);const[t,l]=lkPine(Math.random()*4|0,snow);const g=lkMesh2(t,l,s*(.9+Math.random()*.2),1);g.rotation.y=Math.random()*TAU;return g}}
/* grass: three crossed painted tufts, thick in patches */
function lkTuft(cell){const k='tuft'+cell;if(LK.g[k])return LK.g[k];const cd=new LkCards(),c0=new THREE.Color(.62,.62,.62),c1=new THREE.Color(1.12,1.12,1.12),up=new THREE.Vector3(0,.5,0),n=new THREE.Vector3(0,1,0);for(let i=0;i<3;i++){const a=i/3*Math.PI+.3,r=new THREE.Vector3(Math.cos(a)*.52,0,Math.sin(a)*.52);cd.add(new THREE.Vector3(0,.5,0),r,up,cell,n,c0,c1)}return LK.g[k]=cd.build()}
function lkGrassMat(){if(LK.m.grass)return LK.m.grass;const m=swayMat(new THREE.MeshStandardMaterial({map:LK.leaf,vertexColors:true,alphaTest:.36,side:THREE.DoubleSide,roughness:1}));m.userData.rim=0;m.userData.paint=.1;const f=m.onBeforeCompile;m.onBeforeCompile=function(sh){f.call(this,sh);lkSmooth(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);geometryNormal=normal;')};m.customProgramCacheKey=()=>'lkGrass';CACHED.add(m);return LK.m.grass=m}
function lkScatter(n,geo,mat,fn,sh){const im=new THREE.InstancedMesh(geo,mat,n),d=new THREE.Object3D(),c=new THREE.Color();let k=0;for(let i=0;i<n;i++){c.setRGB(1,1,1);if(fn(d,c,i)===false)continue;d.updateMatrix();im.setMatrixAt(k,d.matrix);im.setColorAt(k,c);k++}im.count=k;im.frustumCulled=false;im.receiveShadow=true;im.castShadow=!!sh;im.userData.noMerge=1;world.add(im);return im}
{const _gr=grass;grass=function(n,cols,h){if(!lkOn())return _gr.apply(this,arguments);const L=lkBio(A.biome),cell=4+(L.gr||0),low=PREFS.quality==='low';let N=Math.round(n*(low?1.1:4.2));const base=new THREE.Color(cols[0]),hs={};base.getHSL(hs);const pc=[];for(let i=0;i<Math.max(8,n/12|0);i++)pc.push([rnd(-A.w/2+1,A.w/2-1),rnd(-A.d/2+1,A.d/2-1),rnd(1.,2.8)]);
  lkScatter(N,lkTuft(cell),lkGrassMat(),(d,c)=>{let x,z,q=null,e=0;if(Math.random()<.86){q=pick(pc);const a=rnd(0,TAU),r=Math.pow(Math.random(),.65);e=r;x=q[0]+Math.cos(a)*r*q[2]*1.5;z=q[1]+Math.sin(a)*r*q[2]}else{x=rnd(-A.w/2,A.w/2);z=rnd(-A.d/2,A.d/2)}
    if(Math.abs(x)>A.w/2+.2||Math.abs(z)>A.d/2+.2)return false;if(Math.abs(z-Math.sin(x*.25)*.8)<2.4&&Math.random()<.93)return false;const s=h*rnd(1.0,1.75)*(q?1.2-.5*e:.8);d.position.set(x,groundY(x,z)-.03,z);d.rotation.set(rnd(-.12,.12),rnd(0,TAU),rnd(-.12,.12));d.scale.set(s*1.35,s*1.25,s*1.35);const v=rnd(.82,1.1);
    if(cell===4&&A.biome!=='forest')c.setRGB(v*(.55+base.r*.9),v*(.55+base.g*.9),v*(.5+base.b*.9));else c.setRGB(v*rnd(.74,.86),v*.84,v*rnd(.70,.82))});
  if(A.biome==='forest'&&!low)lkScatter(70,lkTuft(6),lkGrassMat(),(d,c)=>{const x=rnd(-A.w/2+.5,A.w/2-.5),z=(Math.random()<.5?-1:1)*rnd(3.5,A.d/2);d.position.set(x,groundY(x,z)-.06,z);d.rotation.set(0,rnd(0,TAU),0);const s=rnd(.55,1.);d.scale.set(s*1.2,s*.8,s*1.2)})}}
/* molten rock: a dark crust drifting over bright seams */
function lkLava(){if(LK.m.lava)return LK.m.lava;const m=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{sh.uniforms.uTm=WINDU.time;sh.uniforms.nA={value:LK.n.basalt};sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader='uniform sampler2D nA;uniform float uTm;varying vec3 vWP;\n'+sh.fragmentShader.replace('#include <map_fragment>',`vec2 p=vWP.xz*.20,d=vec2(uTm*.012,uTm*.007);vec2 w=texture2D(nA,p*.45-d).xy-.5;float h=texture2D(nA,p+d+w*.16).z,h2=texture2D(nA,p*1.9-d*1.7+w*.2).z;float cr=smoothstep(.34,.66,h*.68+h2*.32);
      vec3 hot=mix(vec3(1.9,.95,.22),vec3(1.35,.26,.03),smoothstep(.12,.45,h));diffuseColor.rgb=mix(hot,mix(vec3(.42,.055,.01),vec3(.075,.035,.03),smoothstep(.5,.85,h)),cr)*(.92+.10*sin(uTm*1.3+vWP.x));`)};m.customProgramCacheKey=()=>'lkLava';CACHED.add(m);return LK.m.lava=m}
/* ---------- after a land is built: ground, borders, grain, contact shade, light ---------- */
const lkSS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function lkDress(kind,bk){const L=lkBio(bk),w=A.w,d=A.d,dark=kind==='boss',f=A.floor;if(!f)return;const low=PREFS.quality==='low';
  /* border cliffs stand along the wall; the row nearest the camera is kept low */
  const rocks={};world.children.slice().forEach(o=>{const m=o.children&&o.children[0];if(!m||!m.userData||!m.userData.lkR)return;if(o.userData.lkC){const side=Math.abs(Math.abs(o.position.z)-d/2)>Math.abs(Math.abs(o.position.x)-w/2)&&Math.abs(o.position.x)>w/2-1;o.rotation.y=(side?Math.PI/2:0)+(Math.random()<.5?Math.PI:0)+rnd(-.22,.22);if(o.position.z>d/2-1)o.scale.y*=.42;else o.scale.y*=rnd(.95,1.35)}
    o.updateMatrixWorld(true);(rocks[m.userData.lkR]||(rocks[m.userData.lkR]=[])).push(m.matrixWorld.clone());world.remove(o)});
  for(const k in rocks){const R=rocks[k],im=new THREE.InstancedMesh(LK.rock[k],lkRockMat(bk),R.length);R.forEach((q,i)=>im.setMatrixAt(i,q));im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.userData.noMerge=1;world.add(im)}
  /* nothing tall between the camera and the arena */
  A.sway.forEach(q=>{if(q.o.position.z>d/2+.5)q.o.visible=false});
  /* small stones at the foot of the walls and here and there */
  if(!low)lkScatter(kind==='corridor'||kind==='start'?50:130,LK.rock.b0,lkRockMat(bk),(o,c,i)=>{let x,z;if(i%3){const s=Math.random()<.5?-1:1;if(Math.random()<.65){x=rnd(-w/2,w/2);z=s*(d/2-rnd(0,1.6))}else{z=rnd(-d/2,d/2);if(Math.abs(z)<3)return false;x=s*(w/2-rnd(0,1.4))}}else{x=rnd(-w/2+1,w/2-1);z=rnd(-d/2+1,d/2-1)}const s=rnd(.05,i%3?.26:.11);o.position.set(x,groundY(x,z)-.02,z);o.rotation.set(rnd(-.4,.4),rnd(0,TAU),rnd(-.4,.4));o.scale.set(s,s*rnd(.6,1),s)});
  /* weights of the ground layers and soft shade where things stand */
  const P=f.geometry.attributes.position,N=f.geometry.attributes.normal,W=new Float32Array(P.count*4),ob=A.obst.slice(),pk=(L.pw||1)*(kind==='arena'?0:1);
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),ex=Math.abs(x)-w/2,ez=Math.abs(z)-d/2,e=Math.max(ex,ez),door=Math.abs(z)<3.2&&ex>-6;let b=(1-lkSS(1.0,3.3,Math.abs(z-Math.sin(x*.25)*.8)))*.95*pk;b=Math.max(b,lkSS(.60,.74,vnoise(x*.16+31,z*.16+7))*.9*(L.nm?.6:1));if(dark&&!L.nm)b*=.75;
    let c=door?0:lkSS(-1.9,.4,e);c=Math.max(c,lkSS(.90,.74,N.getY(i))*.9);let ao=door?0:lkSS(-1.4,.3,e)*.62;for(const o of ob){const q=Math.hypot(o.x-x,o.z-z);if(q<o.r+1.3)ao=Math.max(ao,.62*(1-lkSS(o.r*.55,o.r+1.25,q)))}W[i*4]=b;W[i*4+1]=c;W[i*4+2]=ao;W[i*4+3]=1}
  f.geometry.setAttribute('aW',new THREE.BufferAttribute(W,4));const om=f.material;f.material=lkGroundMat(bk,dark);if(om&&!CACHED.has(om))om.dispose();
  /* the far ground */
  world.children.forEach(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===260){o.geometry.setAttribute('aW',new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count*4),4));o.material=lkGroundMat(bk,dark,1)}});
  /* grain on buildings and props */
  const skip=new Set();[A.merchant,A.sage,A.npc,A.sky].forEach(o=>o&&o.traverse&&o.traverse(c=>skip.add(c)));LK.pm=LK.pm||new Map();
  const conv=m=>{if(!m||!m.isMeshStandardMaterial||m.map||m.transparent||m.userData.lk||m.skinning||m.onBeforeCompile!==THREE.MeshStandardMaterial.prototype.onBeforeCompile||m.bumpMap||m.side!==THREE.FrontSide||(m.emissiveIntensity>.05&&m.emissive&&m.emissive.getHex()>0x181818))return null;let r=LK.pm.get(m.uuid);if(r)return r;r=m.clone();r.userData=Object.assign({},m.userData);const h={};m.color.getHSL(h);const fine=(h.s>.55&&h.l>.12)||h.l>.52,met=m.metalness>.45,wood=!met&&h.h>.03&&h.h<.13&&h.s>.22&&h.l<.42;
    lkGrain(r,met?'metal':wood?'bark':fine&&h.s<.5?'snow':(m.vertexColors||fine)?'metal':'rock',{s:met?.7:wood?.75:.46,k:met?1.42:wood?2.0:fine&&h.s<.5?1.16:(m.vertexColors||fine)?1.38:1.75,n:met?.18:(m.vertexColors||fine)?.4:.85});r.userData.paint=.25;if(fine&&h.s>.75)r.color.multiplyScalar(.52);CACHED.add(r);LK.pm.set(m.uuid,r);return r};
  if(A.merchant)A.merchant.traverse(o=>{if(!o.isMesh||!o.material||!o.material.color||!/Box|Cylinder/.test(o.geometry.type))return;const h={};o.material.color.getHSL(h);if(h.h>.03&&h.h<.13&&h.s>.22&&h.l<.45){const r=conv(o.material);if(r)o.material=r}});LK.conv=conv;LK.skip=skip;const pass=()=>world.traverse(o=>{if(!o.isMesh||skip.has(o)||o.userData.lkG||o.isSkinnedMesh)return;o.userData.lkG=1;if(Array.isArray(o.material))return;const r=conv(o.material);if(r)o.material=r});pass();A.lkPass=pass;
  world.traverse(o=>{if(o.isMesh&&o.material&&o.material.map&&typeof CTX!=='undefined'&&o.material.map===CTX.lava)o.material=lkLava()});
  /* light: less one-coloured, lower sun, deeper shade */
  const wh=new THREE.Color(1,.97,.92);const wl=L.wl||.32;sun.color.lerp(wh,wl);hemi.color.lerp(new THREE.Color(.86,.92,1),wl);sun.intensity*=dark?1.4:1.2;hemi.intensity*=.84;scene.fog.color.lerp(new THREE.Color().copy(scene.fog.color).multiplyScalar(1.05),.5);sun.shadow.normalBias=.045}
{const _ba=buildArea;buildArea=function(w,d,kind,bk){const r=_ba.apply(this,arguments);if(lkOn())try{lkDress(kind,bk)}catch(e){console.error('look',e)}return r}}
/* a lower sun from the side: longer shadows, visible relief */
{const _aw=animWorld;animWorld=function(dt){_aw(dt);if(A&&A.floor){const t=sun.target.position;sun.position.set(t.x+17,t.y+22,t.z+4.5)}}}
/* while a boss makes his entrance nothing stands between him and the camera */
{const _uc=updateCamera,H_=new Set();updateCamera=function(dt){_uc(dt);const b=S.boss,on=b&&!b.dead&&b.intro>0&&CAMD.shot!==undefined;if(!on){if(H_.size){H_.forEach(o=>{o.visible=true});H_.clear()}return}
  const cx=camera.position.x,cz=camera.position.z,dx=b.x-cx,dz=b.z-cz,L=dx*dx+dz*dz||1;for(const o of world.children){if(o===A.floor||o.isInstancedMesh||o.isLight||o.isPoints||o.userData.sky||!o.visible||(o.geometry&&/Plane|Circle|Ring/.test(o.geometry.type)))continue;const c=_lkB.setFromObject(o);if(c.max.y-gY(b.x,b.z)<1.2||c.max.x-c.min.x>16)continue;const r=Math.max(c.max.x-c.min.x,c.max.z-c.min.z)*.5+1.6,ox=(c.min.x+c.max.x)/2,oz=(c.min.z+c.max.z)/2,k=Math.max(0,Math.min(1,((ox-cx)*dx+(oz-cz)*dz)/L));if(k<.94&&Math.hypot(ox-cx-dx*k,oz-cz-dz*k)<r){o.visible=false;H_.add(o)}}};
 var _lkB=new THREE.Box3()}
