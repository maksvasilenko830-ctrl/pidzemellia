/* =====================================================================
   ARTFX — painted skill effects (visual layer only).
   The old cartoon layer drew white blobs with black ink, big starbursts,
   bright white rings and thick rune discs on every skill, so all skills
   looked alike and bloom turned them into white glare. This file keeps the
   same function names and call sites but draws them in the painted style:
     · glows, flame tongues, smoke and dust clouds, wisps, 4-point glints;
     · colours always come from the skill's element (no flat white blobs);
     · thin soft light rings instead of white+ink rings;
     · fine rune circles instead of heavy discs;
     · soft light beams (fresnel) instead of solid tubes.
   Damage, timings, hit boxes and logic are not touched.
   ===================================================================== */
const AFX={tex:{},key:null,keyN:0,keyF:-1,frame:0,live:0,max:240};
const _afc=new THREE.Color(),_afc2=new THREE.Color(),_afh={};
function afxCanvas(n,draw,w){const c=document.createElement('canvas');c.width=w||n;c.height=n;const x=c.getContext('2d');draw(x,n);const t=new THREE.CanvasTexture(c);CACHED.add(t);return t}
function afxTex(kind){if(AFX.tex[kind])return AFX.tex[kind];let t;
  const rg=(x,cx,cy,r0,r1,stops)=>{const g=x.createRadialGradient(cx,cy,r0,cx,cy,r1);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g};
  if(kind==='glow')t=afxCanvas(64,x=>{x.fillStyle=rg(x,32,32,0,32,[[0,'rgba(255,255,255,1)'],[.22,'rgba(255,255,255,.78)'],[.55,'rgba(255,255,255,.24)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,64,64)});
  else if(kind==='cloud')t=afxCanvas(128,x=>{const L=[[64,72,32],[42,66,24],[86,64,25],[58,46,24],[80,44,19],[46,86,19],[82,86,20]];
    for(const [cx,cy,r] of L){x.fillStyle=rg(x,cx,cy,r*.15,r,[[0,'rgba(150,150,162,.95)'],[.72,'rgba(140,140,152,.78)'],[1,'rgba(140,140,152,0)']]);x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill()}
    for(const [cx,cy,r] of L){x.fillStyle=rg(x,cx-r*.32,cy-r*.36,0,r*.86,[[0,'rgba(255,255,255,1)'],[.55,'rgba(238,238,244,.62)'],[1,'rgba(225,225,235,0)']]);x.beginPath();x.arc(cx-r*.1,cy-r*.12,r*.86,0,TAU);x.fill()}});
  else if(kind==='flame')t=afxCanvas(64,x=>{x.translate(32,42);x.fillStyle=rg(x,0,6,0,30,[[0,'rgba(255,255,255,1)'],[.3,'rgba(255,255,255,.85)'],[.75,'rgba(255,255,255,.3)'],[1,'rgba(255,255,255,0)']]);
    x.beginPath();x.moveTo(0,-40);x.bezierCurveTo(12,-22,22,-6,20,6);x.bezierCurveTo(18,20,-18,20,-20,6);x.bezierCurveTo(-22,-6,-12,-22,0,-40);x.fill()});
  else if(kind==='spark')t=afxCanvas(64,x=>{x.translate(32,32);x.fillStyle=rg(x,0,0,0,13,[[0,'rgba(255,255,255,1)'],[1,'rgba(255,255,255,0)']]);x.fillRect(-32,-32,64,64);
    const ray=(L,w)=>{x.beginPath();x.moveTo(0,-L);x.quadraticCurveTo(w,-L*.2,0,0);x.quadraticCurveTo(-w,-L*.2,0,-L);x.fill()};
    x.fillStyle='rgba(255,255,255,.95)';for(let i=0;i<4;i++){x.save();x.rotate(i*Math.PI/2);ray(31,2.6);x.restore()}
    x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<4;i++){x.save();x.rotate(i*Math.PI/2+Math.PI/4);ray(15,1.8);x.restore()}});
  else if(kind==='ring')t=afxCanvas(128,x=>{x.fillStyle=rg(x,64,64,0,64,[[0,'rgba(255,255,255,0)'],[.66,'rgba(255,255,255,0)'],[.82,'rgba(255,255,255,.22)'],[.91,'rgba(255,255,255,1)'],[.96,'rgba(255,255,255,.35)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,128,128)});
  else if(kind==='rune')t=afxCanvas(256,x=>{x.translate(128,128);x.strokeStyle='#fff';x.fillStyle='#fff';x.shadowColor='#fff';x.shadowBlur=8;
    const arc=r=>{x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()};x.globalAlpha=.95;x.lineWidth=3;arc(119);x.lineWidth=1.4;arc(109);arc(66);
    x.globalAlpha=.7;for(let i=0;i<60;i++){const a=i/60*TAU,l=i%5?4:8;x.beginPath();x.moveTo(Math.cos(a)*(109),Math.sin(a)*109);x.lineTo(Math.cos(a)*(109+l),Math.sin(a)*(109+l));x.stroke()}
    x.globalAlpha=.45;x.lineWidth=1.2;for(let k=0;k<2;k++){x.beginPath();for(let i=0;i<=3;i++){const a=i/3*TAU+k*Math.PI/3-Math.PI/2;x.lineTo(Math.cos(a)*104,Math.sin(a)*104)}x.stroke()}
    x.globalAlpha=.85;for(let i=0;i<12;i++){const a=i/12*TAU;x.save();x.rotate(a);x.translate(0,-88);x.beginPath();x.moveTo(0,-6);x.lineTo(3,0);x.lineTo(0,6);x.lineTo(-3,0);x.closePath();x.fill();x.restore()}
    x.globalAlpha=1;x.shadowBlur=0;x.fillStyle=rg(x,0,0,0,66,[[0,'rgba(255,255,255,.16)'],[1,'rgba(255,255,255,0)']]);x.beginPath();x.arc(0,0,66,0,TAU);x.fill()});
  else if(kind==='cres')t=afxCanvas(64,x=>{/* u = along the swing (fades at both ends), v = across (bright outer edge) */
    const im=x.createImageData(128,64);for(let j=0;j<64;j++)for(let i=0;i<128;i++){const u=i/127,v=1-j/63,end=Math.pow(Math.sin(Math.PI*Math.min(1,u*1.15)),.8)*(u<.87?1:Math.max(0,1-(u-.87)/.13)),
      edge=Math.pow(v,3.5),body=.4*Math.pow(v,1.4),a=Math.min(1,(body+edge*.95)*end);const k=(j*128+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=a*255|0}x.putImageData(im,0,0)},128);
  AFX.tex[kind]=t;return t}
const afxWhite=c=>{_afc.setHex(c);return _afc.r>.84&&_afc.g>.84&&_afc.b>.84};
const afxLight=(c,k)=>_afc2.setHex(c).lerp(_afc.setHex(0xffffff),k).getHex();
const afxDark=(c,k)=>_afc2.setHex(c).multiplyScalar(1-k).getHex();
function afxKind(c){_afc.setHex(c);_afc.getHSL(_afh);const {h,s,l}=_afh;if(l<.2)return 'smoke';if(s<.42&&l<.62)return 'dust';if(s<.3)return 'white';if(h<.15&&s>.55&&l>.3)return 'fire';return 'glow'}
function afxKey(){if(AFX.keyN>0&&AFX.keyF===AFX.frame){AFX.keyN--;return AFX.key}return null}
/* pooled sprites: one material per pooled sprite so colours can differ */
function afxSprite(tex,add,top){return VFX.get('afx_'+tex+(add?'A':'N')+(top?'T':''),()=>{const m=new THREE.SpriteMaterial({map:afxTex(tex),color:0xffffff,transparent:true,depthWrite:false,depthTest:!top,fog:false,
  blending:add?THREE.AdditiveBlending:THREE.NormalBlending});const s=new THREE.Sprite(m);s.renderOrder=top?22:8;return s})}
let _afxPlane=null;const afxPlane=()=>{if(!_afxPlane){_afxPlane=new THREE.PlaneGeometry(2,2);_afxPlane.rotateX(-Math.PI/2);CACHED.add(_afxPlane)}return _afxPlane};
function afxGround(tex,add){return VFX.get('afx_g'+tex+(add?'A':'N'),()=>{const m=new THREE.Mesh(afxPlane(),new THREE.MeshBasicMaterial({map:afxTex(tex),color:0xffffff,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,
  blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.renderOrder=5;return m})}
const afxEnd=s=>()=>{AFX.live--;VFX.put(s)};

/* one painted puff: kind = flame | cloud | glow | spark | wisp */
function afxPuff(kind,x,y,z,r,col,life,o={}){if(AFX.live>AFX.max)return;AFX.live++;
  const add=kind!=='cloud',tex=kind==='wisp'?'glow':kind,s=afxSprite(tex,add,kind==='spark'),M=s.material;M.color.setHex(col);M.rotation=Math.random()*TAU;
  let px=x,py=y,pz=z,vy=o.vy??1.1;const vx=o.vx||0,vz=o.vz||0,gr=o.grav||0,a0=o.alpha??(kind==='cloud'?.82:.9),spin=(Math.random()-.5)*(kind==='spark'?5:1.2),ph=Math.random()*6;
  s.position.set(x,y,z);s.scale.set(.01,.01,1);
  VFX.spawn(s,life,(e,k,dt)=>{vy-=gr*dt;px+=vx*dt;py+=vy*dt;pz+=vz*dt;if(gr){const g=gY(px,pz)+.05;if(py<g){py=g;vy=0}}s.position.set(px,py,pz);M.rotation+=spin*dt;
    const inn=Math.min(1,k/.14);let w,h;
    if(kind==='flame'){const f=1+Math.sin(e.t*30+ph)*.12;w=r*2*(1-k*.6)*f*inn;h=r*2.9*(1-k*.35)*inn;M.rotation=Math.sin(e.t*9+ph)*.18}
    else if(kind==='cloud'){w=h=r*2.5*(.55+.45*inn+k*.5)}
    else if(kind==='spark'){w=h=r*2.6*(k<.3?inn:1-(k-.3)*.9)}
    else if(kind==='wisp'){w=r*1.5*inn*(1-k*.4);h=r*3*inn;px+=Math.sin(e.t*7+ph)*dt*.8}
    else w=h=r*2.3*(.6+.4*inn)*(1-k*.45);
    s.scale.set(Math.max(.01,w),Math.max(.01,h),1);M.opacity=a0*(k<.14?inn:Math.pow(1-(k-.14)/.86,1.3))},afxEnd(s))}
/* element → how its puffs look */
const AFX_EL={fire:'flame',chain:'flame',tech:'cloud',lightning:'spark',frost:'cloud',water:'cloud',necro:'wisp',shadow:'cloud',void:'wisp',holy:'spark',steel:'spark',earth:'cloud',beast:'cloud',wind:'cloud',blood:'glow',poison:'glow'};
function afxPalCol(key,col){const pal=key&&SVX_PAL[key];if(!afxWhite(col))return col;if(pal&&!afxWhite(pal.c))return afxLight(pal.c,.4);return 0xfff0d0}

/* ---------- the four cartoon primitives, re-drawn ---------- */
toonPuff=function(x,y,z,r,col,life=.5,o={}){const key=afxKey();let c=afxPalCol(key,col),kind=key?AFX_EL[key]:null;const cls=afxKind(c);
  if(cls==='smoke'||cls==='dust')kind='cloud';else if(!kind)kind=cls==='fire'?'flame':'glow';
  if(kind==='cloud'&&key&&(key==='frost'||key==='wind'||key==='water'))o=Object.assign({alpha:key==='wind'?.38:.55},o);
  if(kind==='cloud'&&key==='shadow')c=afxDark(c,.55);
  afxPuff(kind,x,y,z,r*.85,c,life*(kind==='cloud'?1.25:1),{vx:o.vx,vz:o.vz,vy:(o.vy??1.2)*(kind==='flame'?1.3:kind==='cloud'?.45:1),grav:o.grav,alpha:o.alpha})};
toonStar=function(x,y,z,s,col,life=.24){const key=afxKey(),c=afxPalCol(key,col),crit=col===0xffd23a&&s>=1;
  afxPuff('spark',x,y,z,s*.62,c,life*1.1,{vy:0});afxPuff('glow',x,y,z,s*.5,c,life*.9,{vy:0,alpha:.5});
  if(crit){if(AFX.live>AFX.max)return;AFX.live++;const g=afxSprite('ring',1,true),M=g.material;M.color.setHex(0xffd23a);g.position.set(x,y,z);
    VFX.spawn(g,.32,(e,k)=>{const q=1-Math.pow(1-k,2.4);g.scale.set(s*(.6+q*2.4),s*(.6+q*2.4),1);M.opacity=.9*(1-k)},afxEnd(g))}};
toonRing=function(x,z,r,col,life=.4,y=.12){if(AFX.live>AFX.max)return;AFX.live++;const key=afxKey(),c=afxPalCol(key,col),g=afxGround('ring',1),M=g.material;M.color.setHex(c);g.position.set(x,gY(x,z)+y,z);g.rotation.y=Math.random()*TAU;
  VFX.spawn(g,life,(e,k)=>{const q=1-Math.pow(1-k,2.6);g.scale.setScalar(Math.max(.05,r*(.3+.7*q)));M.opacity=.72*Math.pow(1-k,1.2)},afxEnd(g))};
/* impact: element recipe instead of star + ring + white puffs */
toonImpact=function(pal,key,x,z,r,big){const b=gY(x,z),s=Math.min(.8,.28+r*.11)*(big?1.4:1),c=afxWhite(pal.c)?afxLight(pal.c2,.2):pal.c,c2=afxWhite(pal.c2)?afxLight(c,.5):pal.c2;
  AFX.keyN=0;toonStar(x,b+1.0,z,s*.9,c2,.22);toonRing(x,z,r*1.05,c,.42);
  const n=big?6:Math.min(5,2+r*.7|0),rnd2=(a,b2)=>a+Math.random()*(b2-a);
  const ring=(fn)=>{for(let i=0;i<n;i++){const a=rnd2(0,TAU),d=rnd2(.15,.8)*r;fn(x+Math.cos(a)*d,z+Math.sin(a)*d,a,i)}};
  if(key==='fire'||key==='chain'){ring((px,pz,a,i)=>afxPuff('flame',px,b+rnd2(.2,.7),pz,s*rnd2(.5,.8),i%2?c:c2,rnd2(.35,.55),{vy:rnd2(1.2,2.2)}));
    for(let i=0;i<(big?3:2);i++)afxPuff('cloud',x+rnd2(-.4,.4)*r,b+rnd2(.6,1.1),z+rnd2(-.4,.4)*r,s*rnd2(.7,1),0x3e3430,rnd2(.8,1.1),{vy:.6,alpha:.6})}
  else if(key==='tech'){for(let i=0;i<(big?4:2);i++)afxPuff('cloud',x+rnd2(-.5,.5)*r,b+rnd2(.4,.9),z+rnd2(-.5,.5)*r,s*rnd2(.7,1),0x4a4644,rnd2(.7,1),{vy:.5,alpha:.7});ring((px,pz,a,i)=>{if(i<2)afxPuff('flame',px,b+.4,pz,s*.5,c,.35,{vy:1.5})})}
  else if(key==='frost'||key==='water'){ring((px,pz,a,i)=>{afxPuff('cloud',px,b+rnd2(.2,.5),pz,s*rnd2(.7,1),afxLight(c,.5),rnd2(.6,.9),{vy:.25,alpha:.5,vx:Math.cos(a)*.8,vz:Math.sin(a)*.8});if(i<3)afxPuff('spark',px,b+rnd2(.5,1.3),pz,s*.4,0xe8faff,.3,{vy:.3})})}
  else if(key==='lightning'){ring((px,pz,a,i)=>afxPuff('spark',px,b+rnd2(.3,1.4),pz,s*rnd2(.35,.6),i%2?c:0xe8f6ff,rnd2(.15,.25),{vy:0}))}
  else if(key==='necro'||key==='void'){ring((px,pz,a,i)=>afxPuff('wisp',px,b+rnd2(.2,.6),pz,s*rnd2(.45,.7),i%2?c:c2,rnd2(.5,.75),{vy:rnd2(1.4,2.4)}));afxPuff('cloud',x,b+.4,z,s*1.1,pal.dk||0x0c1a12,.8,{vy:.3,alpha:.55})}
  else if(key==='shadow'){ring((px,pz,a,i)=>afxPuff(i%2?'wisp':'cloud',px,b+rnd2(.3,.8),pz,s*rnd2(.6,.9),i%2?c:afxDark(c,.7),rnd2(.5,.8),{vy:i%2?1.6:.5,alpha:.7}))}
  else if(key==='blood'||key==='poison'){ring((px,pz,a,i)=>afxPuff('glow',px,b+rnd2(.4,1),pz,s*rnd2(.35,.55),i%2?c:afxDark(c,.3),rnd2(.35,.55),{vx:Math.cos(a)*2,vz:Math.sin(a)*2,vy:rnd2(2,3.5),grav:9}))}
  else if(key==='holy'){ring((px,pz,a,i)=>afxPuff('spark',px,b+rnd2(.4,1.6),pz,s*rnd2(.4,.65),i%2?c:0xfff6dc,rnd2(.3,.5),{vy:.8}));afxPuff('glow',x,b+.6,z,s*1.3,c,.35,{vy:0,alpha:.5})}
  else if(key==='wind'){ring((px,pz,a,i)=>afxPuff('cloud',px,b+rnd2(.3,.9),pz,s*rnd2(.6,.9),0xe8f8ff,rnd2(.5,.7),{vx:-Math.sin(a)*3,vz:Math.cos(a)*3,vy:.6,alpha:.35}))}
  else{/* earth, steel, beast: dust kicked up + a few glints */const dust=key==='steel'?0x9a9488:key==='beast'?0x9a8466:0x8f7656;
    ring((px,pz,a,i)=>afxPuff('cloud',px,b+rnd2(.15,.45),pz,s*rnd2(.7,1.05),dust,rnd2(.6,.9),{vx:Math.cos(a)*1.6,vz:Math.sin(a)*1.6,vy:.35,alpha:.75}));
    if(key==='steel'||big)for(let i=0;i<2;i++)afxPuff('spark',x+rnd2(-.3,.3),b+rnd2(.7,1.3),z+rnd2(-.3,.3),s*.45,0xfff0c8,.2,{vy:0})}};
/* weapon swing: soft painted crescent with a bright edge (no ink) */
const AFXC={geo:{}};
function afxCresGeo(spread){const key=Math.round(spread*20);if(AFXC.geo[key])return AFXC.geo[key];const N=28,pos=[],uv=[],idx=[],a0=-spread/2;
  for(let i=0;i<=N;i++){const u=i/N,a=a0+spread*u,w=.8+.16*Math.pow(Math.abs(u-.55)*1.8,1.6);pos.push(Math.cos(a)*w,Math.sin(a)*w,0,Math.cos(a),Math.sin(a),0);uv.push(u,0,u,1);if(i<N){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);CACHED.add(g);return AFXC.geo[key]=g}
/* one weapon swing: a painted crescent that sweeps a little through its life; heavy = flatter and longer */
function afxSlash(x,y,z,ang,r,spread,col,life=.2,o={}){if(AFX.live>AFX.max)return;AFX.live++;const geo=afxCresGeo(Math.min(spread,TAU*.95));
  const g=VFX.get('afx_cres',()=>{const G=new THREE.Group(),mk=(add,o)=>new THREE.Mesh(afxCresGeo(1),new THREE.MeshBasicMaterial(Object.assign({map:afxTex('cres'),color:0xffffff,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,
      blending:add?THREE.AdditiveBlending:THREE.NormalBlending},o)));const base=mk(false),edge=mk(true);edge.position.z=.01;base.renderOrder=7;edge.renderOrder=8;G.add(base,edge);G.rotation.order='YXZ';G.userData={base,edge};return G});
  const U=g.userData,c=afxWhite(col)?0xe8eef8:col,sw=o.sweep||0,tilt=o.tilt||0;U.base.geometry=geo;U.edge.geometry=geo;U.base.material.color.setHex(c);U.edge.material.color.setHex(afxLight(c,.55));g.position.set(x,y,z);g.rotation.set(-Math.PI/2+tilt,ang-sw/2,0);
  const a0=o.a??1;VFX.spawn(g,life,(e,k)=>{g.rotation.y=ang+(k-.5)*sw;g.scale.setScalar(r*(.9+.12*k));const q=1-k*k;U.base.material.opacity=.5*q*a0;U.edge.material.opacity=.9*q*(1-k*.5)*a0},afxEnd(g))}
toonCrescent=function(x,y,z,ang,r,spread,col,life=.2){if(AFX.live>AFX.max)return;AFX.live++;const geo=afxCresGeo(Math.min(spread,TAU*.95));
  const g=VFX.get('afx_cres',()=>{const G=new THREE.Group(),mk=(add,o)=>new THREE.Mesh(afxCresGeo(1),new THREE.MeshBasicMaterial(Object.assign({map:afxTex('cres'),color:0xffffff,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,
      blending:add?THREE.AdditiveBlending:THREE.NormalBlending},o)));const base=mk(false),edge=mk(true);edge.position.z=.01;base.renderOrder=7;edge.renderOrder=8;G.add(base,edge);G.rotation.order='YXZ';G.userData={base,edge};return G});
  const U=g.userData,c=afxWhite(col)?0xe8eef8:col;U.base.geometry=geo;U.edge.geometry=geo;U.base.material.color.setHex(c);U.edge.material.color.setHex(afxLight(c,.55));g.position.set(x,y,z);g.rotation.set(-Math.PI/2,ang,0);
  VFX.spawn(g,life,(e,k)=>{g.scale.setScalar(r*(.9+.12*k));const o=1-k*k;U.base.material.opacity=.5*o;U.edge.material.opacity=.9*o*(1-k*.5)},afxEnd(g))};
/* cast rune: fine lines, element colour, half the old glare */
svxRune=function(x,z,r,col,life,spin=1,y=.06){const m=VFX.get('afx_rune',()=>{const q=new THREE.Mesh(afxPlane(),new THREE.MeshBasicMaterial({map:afxTex('rune'),color:0xffffff,transparent:true,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));q.renderOrder=5;return q});
  const c=afxWhite(col)?0xcfe6ff:col;m.material.color.setHex(c);m.position.set(x,gY(x,z)+y,z);const rr=r*.82;
  VFX.spawn(m,life,(e,k)=>{m.scale.setScalar(Math.max(.05,rr*(k<.18?.6+.4*k/.18:1)));m.rotation.y+=.03*spin;m.material.opacity=.62*(k<.18?k/.18:k<.7?1:(1-k)/.3)});return m};

/* ---------- pooled building blocks: soft versions ---------- */
/* soft light shapes: alpha follows how squarely the surface faces the camera, so a tube reads as a beam
   of light with no hard edges. pillar = fades upward; beam = fades only at both ends */
function afxBeamMat(mode='pillar'){const m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});
  const fade=mode==='beam'?'smoothstep(0.,.05,vAfY)*(1.-smoothstep(.93,1.,vAfY))':'smoothstep(0.,.1,vAfY)*(1.-smoothstep(.35,1.,vAfY))',pw=mode==='beam'?'1.6':'2.4';
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAfN;varying vec3 vAfV;varying float vAfY;').replace('#include <project_vertex>','#include <project_vertex>\nvAfN=normalize(normalMatrix*normal);vAfV=normalize(-mvPosition.xyz);vAfY=uv.y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vAfN;varying vec3 vAfV;varying float vAfY;').replace('#include <tonemapping_fragment>','float afF=abs(dot(normalize(vAfN),normalize(vAfV)));gl_FragColor.a*=pow(afF,'+pw+')*'+fade+';\n#include <tonemapping_fragment>')};
  m.customProgramCacheKey=()=>'afx_'+mode;return m}
PB.column=()=>VFX.get('afx_column',()=>{const g=new THREE.CylinderGeometry(.55,.9,1,28,1,true);g.translate(0,.5,0);return new THREE.Mesh(g,afxBeamMat())});
PB.ring=()=>VFX.get('afx_ring',()=>{const m=new THREE.Mesh(afxPlane(),new THREE.MeshBasicMaterial({map:afxTex('ring'),color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide}));m.renderOrder=6;return m});
PB.ball=()=>VFX.get('afx_ball',()=>{const mat=new THREE.SpriteMaterial({map:afxTex('glow'),color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),s=new THREE.Sprite(mat),G=new THREE.Group();s.scale.setScalar(2.1);G.add(s);G.material=mat;return G});

/* ---------- palette context: skill code asks SV.pal(p) right before it draws ---------- */
{const SV=SkillVFX,_p=SV.pal.bind(SV);SV.pal=function(p){AFX.key=(p&&p.pal)||'steel';AFX.keyN=16;AFX.keyF=AFX.frame;return _p(p)}}
{const _t=VFX.tick;VFX.tick=dt=>{AFX.frame++;_t(dt)}}
{const _c=VFX.clear;VFX.clear=()=>{_c();AFX.live=0}}

/* ---------- the caster's flash: a warm glow at the chest instead of turning the whole hero white ---------- */
const _afv=new THREE.Vector3();
{const _f=flashObj;flashObj=function(holder,mesh,col=0xffffff,dur=.07){
  if(mesh&&mesh.userData&&mesh.userData.rig2&&col!==0xff2010){const c=mesh.userData.chest||mesh;c.getWorldPosition(_afv);afxPuff('glow',_afv.x,_afv.y,_afv.z,.8,afxWhite(col)?0xffe2a8:col,.3,{vy:0,alpha:.5});return}
  return _f(holder,mesh,col,dur)}}

/* ---------- mage beam: soft orange light with a hot core and rings running along it ---------- */
beamMesh=function(){const g=new THREE.Group();
  const geo=AFX.beamGeo||(AFX.beamGeo=(()=>{const q=new THREE.CylinderGeometry(1,1,10,20,1,true);q.rotateX(Math.PI/2);CACHED.add(q);return q})());
  const mats=AFX.beamMats||(AFX.beamMats=[0xff5a10,0xffa030,0xfff0b0].map(c=>{const m=afxBeamMat('beam');m.color.setHex(c);CACHED.add(m);return m}));
  [[.62,0],[.3,1],[.12,2]].forEach(([r,i])=>{const b=new THREE.Mesh(geo,mats[i]);b.scale.set(r,r,1);b.renderOrder=9;g.add(b)});
  const rmat=AFX.beamRing||(AFX.beamRing=(()=>{const m=new THREE.MeshBasicMaterial({map:afxTex('ring'),color:0xffb040,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});CACHED.add(m);return m})());
  const rg=AFX.beamRingGeo||(AFX.beamRingGeo=(()=>{const q=new THREE.PlaneGeometry(2,2);CACHED.add(q);return q})());
  for(let i=0;i<4;i++){const r=new THREE.Mesh(rg,rmat);r.renderOrder=10;const ph=i/4;r.onBeforeRender=()=>{const k=(performance.now()/650+ph)%1;r.position.z=-5+k*10;r.scale.setScalar(.45+.35*Math.sin(k*Math.PI));r.rotation.z=k*6};g.add(r)}
  const sp=(z,s,c)=>{const m=new THREE.SpriteMaterial({map:afxTex('glow'),color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),q=new THREE.Sprite(m);q.scale.set(s,s,1);q.position.z=z;q.renderOrder=11;
    q.onBeforeRender=()=>{const f=1+Math.sin(performance.now()/40+z)*.12;q.scale.set(s*f,s*f,1)};g.add(q)};sp(-5,1.5,0xffa040);sp(5,1.3,0xff7a20);
  const l=new THREE.PointLight(0xff7a20,1.6,8);g.add(l);scene.add(g);return g};

/* ---------- restart in the middle of Ascension or a channel: take the old hero's glow objects away ---------- */
{const _sg=startGame;startGame=function(...a){try{if(typeof P!=='undefined'&&P){if(P.ascRing){scene.remove(P.ascRing);P.ascRing=null}if(P.ch){if(P.ch.mesh)scene.remove(P.ch.mesh);if(P.ch.g)scene.remove(P.ch.g)}}}catch(e){}return _sg.apply(this,a)}}

/* ---------- lightning: a jagged glowing ribbon (soft halo + white-hot core) instead of a 1-pixel line ---------- */
function afxBoltTex(){if(AFX.tex.bolt)return AFX.tex.bolt;return AFX.tex.bolt=afxCanvas(64,x=>{const im=x.createImageData(8,64);for(let j=0;j<64;j++){const v=(j/63-.5)*2,a=Math.exp(-v*v*7);for(let i=0;i<8;i++){const k=(j*8+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=a*255|0}}x.putImageData(im,0,0)},8)}
const AFXB={N:10,v:new THREE.Vector3(),s:new THREE.Vector3(),c:new THREE.Vector3()};
function afxBoltObj(){return VFX.get('afx_bolt',()=>{const G=new THREE.Group(),mk=()=>{const n=AFXB.N+1,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*2*3),3));
    const uv=new Float32Array(n*4);for(let i=0;i<n;i++){uv.set([i/(n-1),0,i/(n-1),1],i*4)}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));const idx=[];for(let i=0;i<n-1;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}g.setIndex(idx);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:afxBoltTex(),color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=12;return m};
  const halo=mk(),core=mk();G.add(halo,core);G.userData={halo,core,pts:[]};return G})}
function afxBoltLay(m,pts,w){const P_=m.geometry.attributes.position.array,cam=camera.position,n=pts.length;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];
    AFXB.v.subVectors(b,a);AFXB.c.subVectors(cam,pts[i]);AFXB.s.crossVectors(AFXB.v,AFXB.c).normalize().multiplyScalar(w*(i===0||i===n-1?.4:1));
    P_.set([pts[i].x-AFXB.s.x,pts[i].y-AFXB.s.y,pts[i].z-AFXB.s.z,pts[i].x+AFXB.s.x,pts[i].y+AFXB.s.y,pts[i].z+AFXB.s.z],i*6)}
  m.geometry.attributes.position.needsUpdate=true;m.geometry.computeBoundingSphere()}
function afxBolt(x0,y0,z0,x1,y1,z1,col=0x8fd0ff,life=.22,w=.26,jit=.38){if(AFX.live>AFX.max)return;AFX.live++;const G=afxBoltObj(),U=G.userData,n=AFXB.N+1,L=Math.hypot(x1-x0,y1-y0,z1-z0),j=Math.min(jit*Math.max(1,L/5),1.2);
  const pts=U.pts.length?U.pts:(U.pts=Array.from({length:n},()=>new THREE.Vector3()));
  const lay=()=>{for(let i=0;i<n;i++){const k=i/(n-1),e=i&&i<n-1?1:0;pts[i].set(x0+(x1-x0)*k+(Math.random()-.5)*2*j*e,y0+(y1-y0)*k+(Math.random()-.5)*2*j*e,z0+(z1-z0)*k+(Math.random()-.5)*2*j*e)}afxBoltLay(U.halo,pts,w);afxBoltLay(U.core,pts,w*.28)};lay();
  U.halo.material.color.setHex(col);U.core.material.color.setHex(afxLight(col,.75));let re=.07;
  VFX.spawn(G,life,(e,k,dt)=>{re-=dt;if(re<=0&&k<.6){re=.07;lay()}const f=(1-k)*(.75+.25*Math.random());U.halo.material.opacity=.8*f;U.core.material.opacity=f},afxEnd(G))}

/* ---------- after the cartoon layer has hooked in (same-delay timers run in order): ground rings ---------- */
function afxSoftRing(x,z,r,col,life,o={}){if(AFX.live>AFX.max)return;AFX.live++;const g=afxGround('ring',1),M=g.material;M.color.setHex(afxWhite(col)?0xfff0d0:col);g.position.set(x,gY(x,z)+(o.y||.12),z);g.rotation.y=Math.random()*TAU;
  const s0=o.s0??.3,s1=o.s1??1,a=o.a??.75;VFX.spawn(g,life,(e,k)=>{const q=1-Math.pow(1-k,2.4);g.scale.setScalar(Math.max(.05,r*(s0+(s1-s0)*q)));M.opacity=a*Math.pow(1-k,1.3)},afxEnd(g))}
function afxLate(){
  slashFx=function(x,y,z,ang,r,spread,col,heavy){afxSlash(x,y+(heavy?.62:.95),z,ang,r*.97,spread,col,heavy?.24:.19,{sweep:.25,tilt:heavy?0:.12})};
  arcFx=function(x,y,z,ang,r,spread,col){afxSlash(x,y+.9,z,ang,r,spread,col,.17,{sweep:.15})};
  /* the hit-feel layer of vfx2 (endpoint glow, dust ring, dark wave) is kept inside the new versions */
  lightning=function(x0,y0,z0,x1,y1,z1){afxBolt(x0,y0,z0,x1,y1,z1);sparks(x1,y1,z1,0xbfe8ff,6,4);const b=PB.ball();b.material.color.setHex(0xbfe6ff);b.position.set(x1,y1,z1);
    VFX.spawn(b,.12,(e,k)=>{b.scale.setScalar(.25+k*.5);b.material.opacity=.8*(1-k)});emit(x1,y1,z1,{n:4,col:0xffffff,col2:0x80c8ff,spd:5,life:.2,size:.15,drag:.9})};
  ringFx=function(x,z,r,col,life=.4){afxSoftRing(x,z,r,col,life,{s0:.4,s1:1.15,a:.8})};
  shockwave=function(x,z,r,col=0xffc080,life=.45){afxSoftRing(x,z,r,col,life,{s0:.25,s1:1,a:.85,y:.15});if(r>1.6)afxSoftRing(x,z,r*.8,col,life*1.25,{s0:.15,s1:.9,a:.35,y:.14});
    for(let k=0;k<Math.min(40,r*6);k++){const a=k/(r*6)*TAU;emit(x+Math.cos(a)*.6,gY(x,z)+.2,z+Math.sin(a)*.6,{col:0xa09070,spd:0,dx:Math.cos(a)*r*2.6,dz:Math.sin(a)*r*2.6,vy:.5,up:.6,life:.45,size:.6,grow:1,drag:.92})}
    if(r<1.5)return;const b=gY(x,z),n=Math.min(28,r*4);for(let i=0;i<n;i++){const a=i/n*TAU;emit(x+Math.cos(a)*.6,b+.2,z+Math.sin(a)*.6,{col:0x8a7a62,col2:0x4a4034,spd:0,dx:Math.cos(a)*r*3.2,dz:Math.sin(a)*r*3.2,vy:.6,life:.55,size:.7,grow:1.3,drag:.9})}
    const d=PB.dark();d.position.set(x,b+.09,z);VFX.spawn(d,.5,(e,k)=>{d.scale.setScalar(.3+k*r);d.material.opacity=.4*(1-k)})}}
setTimeout(afxLate,0);

/* ---------- a beaten enemy goes up in a soft painted puff of dust (or bone dust, or soul light) ---------- */
function afxDeath(m){const x=m.x,z=m.z,y=gY(x,z),boss=m.def.boss||m.def.mini,s=Math.min(2.6,Math.max(.6,(m.r||.6)*(boss?1.5:1.1))),
  bone=m.type.includes('skel'),col=bone?0xd8d0bc:m.def.col!=null?afxDark(afxLight(m.def.col,.25),.35):0x7a6a5a,n=boss?10:4;
  for(let i=0;i<n;i++){const a=Math.random()*TAU,d=Math.random()*s*.55;afxPuff('cloud',x+Math.cos(a)*d,y+.25+Math.random()*s*.6,z+Math.sin(a)*d,.22*s+.16,col,.7+Math.random()*.45,{vx:Math.cos(a)*1.3,vz:Math.sin(a)*1.3,vy:.55,alpha:.62})}
  for(let i=0;i<(boss?6:2);i++)afxPuff('spark',x+(Math.random()-.5)*s,y+.5+Math.random()*s,z+(Math.random()-.5)*s,.14*s+.08,0xfff0c8,.32,{vy:.7})}
{const _km=killMob;killMob=function(m,silent,...a){const live=m&&!m.dead;const r=_km(m,silent,...a);try{if(live&&m.dead&&!silent&&m.def&&!m.def.prop&&m.mesh)afxDeath(m)}catch(e){}return r}}
/* ---------- telegraph and cast circles use the fine rune too ---------- */
{try{const t=afxTex('rune');if(typeof _plTex!=='undefined')_plTex.rune=t;if(typeof _plMats!=='undefined')for(const k in _plMats)_plMats[k].map=t}catch(e){}}
