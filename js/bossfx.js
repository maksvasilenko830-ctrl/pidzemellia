/* =====================================================================
   BOSSFX — anime-style effects for every boss.
   Before a blow, energy gathers at the boss's mouth, hands or weapon
   (spiralling sparks, a growing core, a rune under its feet). The blow
   lands with a two-tone impact frame, speed lines, a white-hot star burst,
   rings of shock, flying rock, cracked ground and a camera punch.
   Every boss has an element (its colour language) and a living aura.
   Phase two, ultimates, the entrance roar and the death get their own
   big moments. Works from the boss acts and the shared hazard helpers,
   so the partner in the campaign for two sees the same thing.
   ===================================================================== */
const BFX={lt:0,lT:1,lpow:0,lcol:'255,255,255',lx:.5,ly:.5,imp:0,impT:0,impInv:0,punch:0,slow:0,slowT:0,seen:new WeakMap(),tmp:new THREE.Vector3(),tmp2:new THREE.Vector3()};
const BFX_EL={
  treant:{c:0x9ee050,h:0xfff2a0,d:0x14240a,k:'leaf'},scorpion:{c:0xffb040,h:0xfff0c0,d:0x3a2208,k:'sand'},bear3:{c:0x9fe6ff,h:0xffffff,d:0x10283c,k:'frost'},
  dragon:{c:0x7fd8ff,h:0xeaffff,d:0x061c32,k:'frost'},hydra:{c:0x9cff3a,h:0xeeffb8,d:0x0c1a06,k:'poison'},ashlord:{c:0xff5a14,h:0xffe28a,d:0x1c0400,k:'fire'},
  archon:{c:0xb070ff,h:0xf2dcff,d:0x12052a,k:'crystal'},leviathan:{c:0x3cc4ff,h:0xdaf8ff,d:0x021626,k:'water'},archangel:{c:0xffd060,h:0xfffbe8,d:0x342608,k:'holy'},
  deadking:{c:0x50ff9a,h:0xd8ffe8,d:0x031a0c,k:'necro'},keeper:{c:0x60b8ff,h:0xfff0b0,d:0x081230,k:'time'},valdek:{c:0xff2440,h:0xffb4c4,d:0x260006,k:'blood'},
  sleeper:{c:0xc050ff,h:0xffd4ff,d:0x0a0216,k:'void'},firstgod:{c:0xff8a30,h:0xffffff,d:0x180500,k:'divine'},voidlord:{c:0x8a6cff,h:0xeee8ff,d:0x04020c,k:'cosmic'},
  nullking:{c:0x8a6cff,h:0xeee8ff,d:0x04020c,k:'cosmic'}};
function bfxEl(m){const e=m&&BFX_EL[m.type];if(e)return e;const c=(m&&m.def&&m.def.col)||0xff6040;return {c,h:afxLight(c,.7),d:afxDark(c,.85),k:'generic'}}
const bfxOn=()=>PREFS.quality!=='low';
const bfxBoss=m=>!!(m&&m.def&&m.def.boss);

/* ---------- textures: anime spike (star burst ray) ---------- */
function bfxSpikeTex(){if(AFX.tex.spike)return AFX.tex.spike;return AFX.tex.spike=afxCanvas(32,x=>{const im=x.createImageData(256,32);for(let j=0;j<32;j++)for(let i=0;i<256;i++){const u=Math.abs(i/255-.5)*2,v=Math.abs(j/31-.5)*2,w=(1-u)*.95+.05,a=Math.max(0,1-v/w)*Math.pow(1-u,.6);const k=(j*256+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=Math.min(255,a*300)|0}x.putImageData(im,0,0)},256)}
function bfxSpikeSprite(){return VFX.get('bfx_spike',()=>{const m=new THREE.SpriteMaterial({map:bfxSpikeTex(),color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,fog:false});const s=new THREE.Sprite(m);s.renderOrder=24;return s})}

/* ---------- screen layer: speed lines and the impact flash fallback ---------- */
function bfxLayer(){if(BFX.cv)return BFX.cv;const c=document.createElement('canvas');c.id='bfxLines';Object.assign(c.style,{position:'fixed',left:'0',top:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'4'});
  const host=document.getElementById('game');(host||document.body).appendChild(c);BFX.cv=c;BFX.cx=c.getContext('2d');return c}
function bfxProject(x,y,z){BFX.tmp.set(x,y,z).project(camera);return [BFX.tmp.x*.5+.5,-BFX.tmp.y*.5+.5]}
/* converging speed lines toward a point of the world (or the screen centre) */
function bfxSpeedLines(pow,T,col,x,y,z){if(!bfxOn())return;bfxLayer();BFX.lT=T;BFX.lt=T;BFX.lpow=Math.max(BFX.lt>0?BFX.lpow:0,pow);const c=new THREE.Color(col==null?0xffffff:col);BFX.lcol=`${c.r*255|0},${c.g*255|0},${c.b*255|0}`;
  if(x!=null){const p=bfxProject(x,y,z);BFX.lx=clamp(p[0],.15,.85);BFX.ly=clamp(p[1],.15,.85)}else{BFX.lx=.5;BFX.ly=.5}BFX.seed=Math.random()*1e4}
function bfxDrawLines(dt){const c=BFX.cv;if(!c)return;const W=innerWidth,H=innerHeight;if(c.width!==W||c.height!==H){c.width=W;c.height=H}const g=BFX.cx;
  if(BFX.lt<=0&&BFX.imp<=0){if(BFX.drawn){g.clearRect(0,0,W,H);BFX.drawn=0}return}g.clearRect(0,0,W,H);BFX.drawn=1;
  if(BFX.lt>0){BFX.lt-=dt;const k=Math.max(0,BFX.lt/BFX.lT),a=BFX.lpow*Math.min(1,k*2.2),cx=BFX.lx*W,cy=BFX.ly*H,R=Math.hypot(W,H),n=86;let s=BFX.seed+(performance.now()/45|0)*13.7;
    const rr=()=>{s=(s*16807+11)%2147483647;return s/2147483647};
    for(let i=0;i<n;i++){const an=rr()*TAU,w=(.004+rr()*.016),r0=R*(.17+rr()*.2+.12*(1-k)),al=(.25+rr()*.6)*a;g.fillStyle=`rgba(${BFX.lcol},${al.toFixed(3)})`;g.beginPath();
      g.moveTo(cx+Math.cos(an)*r0,cy+Math.sin(an)*r0);g.lineTo(cx+Math.cos(an-w)*R,cy+Math.sin(an-w)*R);g.lineTo(cx+Math.cos(an+w)*R,cy+Math.sin(an+w)*R);g.closePath();g.fill()}
    const vg=g.createRadialGradient(cx,cy,R*.22,cx,cy,R*.7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(0,0,0,${(.35*a).toFixed(3)})`);g.fillStyle=vg;g.fillRect(0,0,W,H)}
  /* without post-processing the impact frame is a flash of inverted colour drawn here */
  if(BFX.imp>0&&!(typeof ARTP!=='undefined'&&ARTP.comp&&artPostOn())){g.save();g.globalCompositeOperation='difference';g.fillStyle=`rgba(255,255,255,${Math.min(.85,BFX.imp).toFixed(2)})`;g.fillRect(0,0,W,H);g.restore()}}
/* two-tone impact frame for a few frames */
function bfxImpactFrame(T=.1,col=0xffffff,dark=0x07030c){if(!bfxOn()||PREFS.flashFx===false)return;BFX.impT=Math.max(BFX.impT,T);BFX.imp=1;BFX.impColor=col;BFX.impDark=dark;bfxLayer()}
function bfxImpTick(dt){if(BFX.impT>0){BFX.impT-=dt;BFX.imp=BFX.impT>0?1:0;BFX.impInv=(BFX.impInv+1)%4}else BFX.imp=0;
  const g=typeof ARTP!=='undefined'&&ARTP.grade;if(g){const U=g.uniforms;U.uImp.value=BFX.imp?(BFX.impInv<2?1:.85):0;U.uImpInv.value=BFX.impInv<2?1:0;if(BFX.imp){U.uImpCol.value.setHex(BFX.impColor||0xffffff);U.uImpDark.value.setHex(BFX.impDark||0x07030c)}}}
function bfxPunch(p){BFX.punch=Math.max(BFX.punch,p)}
function bfxSlow(scale,T){BFX.slow=scale;BFX.slowT=Math.max(BFX.slowT,T)}

/* ---------- world effects ---------- */
/* energy gathers at a point that may move (a function giving a Vector3) */
function bfxCharge(src,el,T,o={}){if(!bfxOn()||T<=.05)return;const size=o.size||1,col=el.c,hot=el.h;
  const pos=()=>typeof src==='function'?src(BFX.tmp2):src;const core=afxSprite('glow',1,false),cm=core.material,sp=afxSprite('spark',1,true),sm=sp.material;cm.color.setHex(col);sm.color.setHex(hot);AFX.live+=2;
  let tk=0;VFX.spawn(core,T,(e,k,dt)=>{const p=pos();if(!p)return;core.position.copy(p);sp.position.copy(p);const g=(.25+k*1.1)*size,f=1+Math.sin(e.t*40)*.08;core.scale.set(g*2.4*f,g*2.4*f,1);cm.opacity=.55+.4*k;
      sp.scale.set(g*3*(1+.3*Math.sin(e.t*23)),g*3*(1+.3*Math.sin(e.t*23)),1);sm.rotation+=dt*(3+k*8);sm.opacity=.4+.6*k;
      tk-=dt;if(tk<=0){tk=.03;for(let i=0;i<2;i++){const a=Math.random()*TAU,b=Math.random()*Math.PI-Math.PI/2,R=(1.6+Math.random()*1.6)*size,x0=p.x+Math.cos(a)*Math.cos(b)*R,y0=p.y+Math.sin(b)*R*.7,z0=p.z+Math.sin(a)*Math.cos(b)*R,tt=.28;
          emit(x0,y0,z0,{col:i?hot:col,col2:col,spd:0,dx:(p.x-x0)/tt,dz:(p.z-z0)/tt,vy:(p.y-y0)/tt,life:tt,size:.22*size+.06,drag:1})}}
      if(o.streaks&&Math.random()<.25*k){const a=Math.random()*TAU;afxPuff('wisp',p.x+Math.cos(a)*.4,p.y-.2,p.z+Math.sin(a)*.4,.2*size,col,.3,{vy:2})}},
    ()=>{VFX.put(core);VFX.put(sp);AFX.live-=2;const p=pos();if(p&&o.release!==false)bfxBurst(p.x,p.y,p.z,el,o.pow||1)});
  if(o.ground){const g=o.ground;svxRune(g.x,g.z,g.r||3,col,T+.25,2.5)}}
/* the moment of release: white-hot star burst with anime rays */
function bfxBurst(x,y,z,el,pow=1){if(!bfxOn())return;afxPuff('glow',x,y,z,.9*pow,el.h,.22,{vy:0,alpha:.95});afxPuff('glow',x,y,z,1.5*pow,el.c,.32,{vy:0,alpha:.6});
  const n=pow>1.4?4:3;for(let i=0;i<n;i++){if(AFX.live>AFX.max)break;AFX.live++;const s=bfxSpikeSprite(),M=s.material;M.color.setHex(i%2?el.h:el.c);M.rotation=Math.random()*Math.PI;s.position.set(x,y,z);const L=(2.4+Math.random()*1.6)*pow,Wd=.22*pow;
    VFX.spawn(s,.22,(e,k)=>{const q=1-Math.pow(1-k,3);s.scale.set(L*(.3+.9*q),Wd*(1-k*.7),1);M.opacity=1-k},afxEnd(s))}
  emit(x,y,z,{n:Math.round(10*pow),col:el.h,col2:el.c,spd:7*pow,vy:2,life:.35,size:.18,drag:.9})}
/* big ground impact: rings, dust, flying rock, cracks, element extras; big ones punch the screen */
const _bfxChips=[];
function bfxImpact(x,z,r,el,pow=1,o={}){if(!bfxOn())return;const b=gY(x,z),k=el.k;
  afxSoftRing(x,z,r*1.15,el.c,.42,{s0:.2,s1:1,a:.9});afxSoftRing(x,z,r*1.6,el.h,.6,{s0:.1,s1:1,a:.45,y:.14});if(pow>=1.6)afxSoftRing(x,z,r*2.4,el.c,.9,{s0:.05,s1:1,a:.3,y:.13});
  bfxBurst(x,b+.6+r*.1,z,el,Math.min(2.4,.8+pow*.5));
  const n=Math.min(14,Math.round(4+r*1.6));for(let i=0;i<n;i++){const a=i/n*TAU+Math.random()*.4,d=r*(.3+Math.random()*.5);
    afxPuff('cloud',x+Math.cos(a)*d,b+.25+Math.random()*.4,z+Math.sin(a)*d,.35+r*.09,k==='frost'||k==='holy'?0xe8f2ff:k==='sand'?0xc9a46a:k==='water'?0xd8f4ff:afxDark(afxLight(el.d,.45),.2),.7+Math.random()*.4,{vx:Math.cos(a)*(2+r*.4),vz:Math.sin(a)*(2+r*.4),vy:.5,alpha:.75})}
  /* flying rock */
  const nc=Math.min(10,Math.round(2+r*1.1*pow));for(let i=0;i<nc;i++){const ch=PB.chip(),a=Math.random()*TAU,sp=3+Math.random()*4+r*.4,v={x:Math.cos(a)*sp,y:5+Math.random()*5*pow,z:Math.sin(a)*sp},s=.12+Math.random()*.22;let px=x,py=b+.4,pz=z;
    ch.material.color.setHex(k==='crystal'?0x6a3a9a:k==='frost'?0xa8d4ee:k==='fire'?0x2a1410:0x4a3a30);ch.material.emissive.setHex(k==='fire'?0xff4010:k==='crystal'?0x9a40ff:0x000000);ch.material.emissiveIntensity=k==='fire'||k==='crystal'?.8:0;ch.scale.setScalar(s);
    VFX.spawn(ch,1.1,(e,q,dt)=>{v.y-=22*dt;px+=v.x*dt;py+=v.y*dt;pz+=v.z*dt;const g=gY(px,pz);if(py<g+s){py=g+s;v.y*=-.32;v.x*=.6;v.z*=.6}ch.position.set(px,py,pz);ch.rotation.x+=dt*8;ch.rotation.z+=dt*5;ch.scale.setScalar(s*(q>.8?(1-q)/.2:1))})}
  if(typeof svxDecal==='function')svxDecal(k==='water'?'puddle':k==='fire'?'scorch':k==='frost'?'frost':'crack',x,z,Math.min(r*1.1,7),{dk:el.d,c:el.c},pow>1.5?5:3.6);
  bfxElemExtra(x,z,r,el,pow);
  if(pow>=1.5){shake(Math.min(.7,.2+pow*.12));bfxPunch(Math.min(1,.3+pow*.2))}
  if(pow>=2.2&&!o.noFrame){bfxImpactFrame(.08,el.h,el.d);bfxSpeedLines(Math.min(1,.4+pow*.15),.45,0xffffff,x,b+1,z)}
  if(pow>=1.8){const c=PB.column();c.material.color.setHex(el.c);c.position.set(x,b,z);VFX.spawn(c,.5,(e,q)=>{c.scale.set(r*.4*(1-q*.6),14*Math.min(1,q*5),r*.4*(1-q*.6));c.material.opacity=.7*(1-q)})}}
function bfxElemExtra(x,z,r,el,pow){const b=gY(x,z),k=el.k,R=Math.min(r,6);
  if(k==='fire'){for(let i=0;i<Math.round(5+R*2);i++){const a=Math.random()*TAU,d=Math.random()*R;afxPuff('flame',x+Math.cos(a)*d,b+.3,z+Math.sin(a)*d,.35+Math.random()*.3,i%2?el.c:el.h,.5+Math.random()*.3,{vy:2+Math.random()*2})}embers(x,z,R,8,el.c)}
  else if(k==='frost'){if(typeof svxShards==='function')svxShards(x,z,R*.7,SVX_PAL.frost,Math.min(10,4+R|0));for(let i=0;i<6;i++){const a=Math.random()*TAU;afxPuff('spark',x+Math.cos(a)*R*.6,b+.5+Math.random()*1.5,z+Math.sin(a)*R*.6,.25,0xeaffff,.35,{vy:.5})}}
  else if(k==='poison'){for(let i=0;i<8;i++){const a=Math.random()*TAU,d=Math.random()*R;afxPuff('glow',x+Math.cos(a)*d,b+.3,z+Math.sin(a)*d,.3,i%2?el.c:0x4a8a10,.8,{vy:1+Math.random(),alpha:.8})}}
  else if(k==='crystal'){for(let i=0;i<8;i++){const a=Math.random()*TAU,d=Math.random()*R;afxPuff('spark',x+Math.cos(a)*d,b+.4+Math.random()*1.4,z+Math.sin(a)*d,.3,i%2?el.c:el.h,.4,{vy:.8})}}
  else if(k==='water'){for(let i=0;i<10;i++){const a=Math.random()*TAU,sp=2+Math.random()*3;afxPuff('glow',x,b+.4,z,.22,i%2?el.c:el.h,.7,{vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:4+Math.random()*3,grav:14,alpha:.85})}}
  else if(k==='holy'||k==='divine'){for(let i=0;i<5;i++){const a=Math.random()*TAU,d=Math.random()*R*.8,c=PB.column();c.material.color.setHex(i%2?el.c:el.h);const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;c.position.set(px,b,pz);const w=.15+Math.random()*.2;
      VFX.spawn(c,.55,(e,q)=>{c.scale.set(w*(1-q*.5),10*Math.min(1,q*6),w*(1-q*.5));c.material.opacity=.8*(1-q)})}}
  else if(k==='necro'||k==='void'||k==='cosmic'){for(let i=0;i<9;i++){const a=Math.random()*TAU,d=Math.random()*R;afxPuff('wisp',x+Math.cos(a)*d,b+.3,z+Math.sin(a)*d,.3,i%2?el.c:el.h,.7,{vy:1.6+Math.random()*1.5})}
    if(k==='cosmic')for(let i=0;i<6;i++)afxPuff('spark',x+(Math.random()-.5)*R,b+.5+Math.random()*2,z+(Math.random()-.5)*R,.22,0xffffff,.5,{vy:.3})}
  else if(k==='blood'){for(let i=0;i<12;i++){const a=Math.random()*TAU,sp=2+Math.random()*4;afxPuff('glow',x,b+.5,z,.18,i%3?el.c:0x600010,.6,{vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:3+Math.random()*3,grav:16,alpha:.9})}}
  else if(k==='time'){svxRune(x,z,R*1.1,el.h,.9,-3);for(let i=0;i<6;i++){const a=i/6*TAU;afxPuff('spark',x+Math.cos(a)*R*.8,b+.4,z+Math.sin(a)*R*.8,.25,el.h,.4,{vy:.5})}}
  else if(k==='leaf'){for(let i=0;i<14;i++){const a=Math.random()*TAU;emit(x+Math.cos(a)*R*.4,b+.5,z+Math.sin(a)*R*.4,{col:i%2?0x8ac040:0xd8e060,spd:3,up:3,vy:3,life:1.1,size:.25,wind:1,drag:.95})}}
  else if(k==='sand'){for(let i=0;i<6;i++){const a=Math.random()*TAU;afxPuff('cloud',x+Math.cos(a)*R*.5,b+.6,z+Math.sin(a)*R*.5,.6,0xd8b478,1.1,{vx:Math.cos(a)*3,vz:Math.sin(a)*3,vy:1.2,alpha:.7})}}}
/* a giant painted slash crescent in front of the boss */
function bfxSlash(m,ang,el,o={}){const R=(o.r||Math.max(3,(m.r||2)*1.8)),y=gY(m.x,m.z)+(o.h||Math.max(1,(m.r||2)*.6));
  afxSlash(m.x,y,m.z,ang-Math.PI/2,R,o.spread||2.3,el.c,.26,{sweep:.5,tilt:o.tilt||0});afxSlash(m.x,y+.05,m.z,ang-Math.PI/2,R*.92,(o.spread||2.3)*.9,el.h,.2,{sweep:.45,a:.8});
  const fx=m.x+Math.sin(ang)*R*.8,fz=m.z+Math.cos(ang)*R*.8;bfxBurst(fx,y,fz,el,.9)}

/* ---------- where a boss's power comes out ---------- */
const _bfv=new THREE.Vector3();
function bfxFocus(m,out){const u=m.mesh&&m.mesh.userData;if(!u)return out.set(m.x,gY(m.x,m.z)+3,m.z);
  const pick=u.jaw||u.head||(u.necks&&u.necks.find(n=>n.alive)&&u.necks.find(n=>n.alive).hd)||u.haR||u.chest;
  if(pick&&pick.getWorldPosition){pick.getWorldPosition(out);return out}return out.set(m.x,gY(m.x,m.z)+(m.r||2)*1.2,m.z)}
function bfxHand(m,out){const u=m.mesh&&m.mesh.userData;const h=u&&(u.haR||u.handR||u.pawR||u.clawR);if(h&&h.getWorldPosition){h.getWorldPosition(out);return out}return bfxFocus(m,out)}

/* ---------- boss acts: wind-up gathers, release bursts ---------- */
const BFX_MELEE=/claw|swipe|slash|cleave|swing|sweep|bite|tail|punch|smash|slam|stomp|press|exec|chop|stab|lunge|grab|fist|hand|hammer|crush|maul|strike|blade|scythe|reap/;
const BFX_BREATH=/breath|beam|ray|laser|gaze|spit|blast|roar|scream|howl/;
const BFX_CAST=/cast|summon|call|curse|rift|hole|vortex|meteor|rain|storm|spear|judge|ult|wrath|final|nova|pulse|fall|ruin|quake|grave|command|stop|loop|rewind|split|swarm|drain|clone|copy|tent|wave|warp|echo|godhand|regrow|absorb|mirror|frag|dash/;
function bfxActStart(m,a){if(!a||!bfxOn())return;const el=bfxEl(m),n=String(a.name||''),w=a.w||0,big=bfxBoss(m);if(w<.25)return;
  const kind=BFX_MELEE.test(n)?'melee':BFX_BREATH.test(n)?'breath':BFX_CAST.test(n)?'cast':'other';a._bfxK=kind;
  const size=Math.min(2.4,.6+(m.r||2)*.28)*(big?1:.75);
  if(kind==='breath')bfxCharge(o=>bfxFocus(m,o),el,w,{size:size*.9,pow:1.4,streaks:1});
  else if(kind==='melee')bfxCharge(o=>bfxHand(m,o),el,w*.9,{size:size*.7,pow:1,release:false});
  else bfxCharge(o=>bfxFocus(m,o),el,w,{size,pow:1.3,streaks:1,ground:w>.8?{x:m.x,z:m.z,r:(m.r||2)*1.6}:null});
  if(big&&w>=1.1&&kind!=='melee')bfxSpeedLines(.35,Math.min(1.2,w),el.h,m.x,gY(m.x,m.z)+(m.r||2),m.z)}
function bfxActRelease(m,a){if(!bfxOn())return;const el=bfxEl(m),k=a._bfxK||'other',big=bfxBoss(m);
  if(k==='melee'){const ang=a.face!=null?a.face:m.mesh.rotation.y;bfxSlash(m,ang,el,{});if(big){shake(.25);bfxPunch(.35)}}
  else if(k==='breath'){const p=bfxFocus(m,_bfv);bfxBurst(p.x,p.y,p.z,el,1.6);if(big){bfxSpeedLines(.5,.5,el.h,p.x,p.y,p.z);bfxPunch(.4)}}
  else if(k==='cast'&&(a.w||0)>=.6){const p=bfxFocus(m,_bfv);bfxBurst(p.x,p.y,p.z,el,1.2);afxSoftRing(m.x,m.z,(m.r||2)*2.2,el.c,.5,{a:.7})}}
{const _ba=bossAct;bossAct=function(m,name,w,a,r,o){const res=_ba(m,name,w,a,r,o);try{if(m&&m.def&&(m.def.boss||m.def.mini)&&!m.dead)bfxActStart(m,res)}catch(e){}return res}}
{const _at=actTick;actTick=function(m,dt){const a=m&&m.act,ph0=a?actPh(a)[0]:null;const r=_at(m,dt);try{if(a&&m.act===a&&ph0==='w'&&actPh(a)[0]!=='w'&&m.def&&(m.def.boss||m.def.mini))bfxActRelease(m,a)}catch(e){}return r}}

/* ---------- boss area attacks land harder ---------- */
{const _ac=aoeCircle;aoeCircle=function(x,z,r,delay,dmg,o={}){const res=_ac(x,z,r,delay,dmg,o);try{const b=S.boss;if(b&&!b.dead&&bfxBoss(b)&&r>=1.8){const el=bfxEl(b),pow=Math.min(3,.7+r*.28);timers.push({t:delay,fn:()=>{try{bfxImpact(x,z,r,el,pow)}catch(e){}}})}}catch(e){}return res}}
{const _al=aoeLine;aoeLine=function(x,z,ux,uz,len,wid,delay,dmg,o={}){const res=_al(x,z,ux,uz,len,wid,delay,dmg,o);try{const b=S.boss;if(b&&!b.dead&&bfxBoss(b)){const el=bfxEl(b);timers.push({t:delay,fn:()=>{try{
  for(let d=0;d<=len;d+=2.4){const px=x+ux*d,pz=z+uz*d;afxPuff('cloud',px,gY(px,pz)+.3,pz,.45,afxDark(afxLight(el.d,.45),.2),.7,{vy:.6,alpha:.7});if(Math.random()<.5)afxPuff('spark',px,gY(px,pz)+.6,pz,.25,el.h,.25,{vy:.3})}
  const mx=x+ux*len/2,mz=z+uz*len/2;afxSlash(mx,gY(mx,mz)+.4,mz,Math.atan2(ux,uz)-Math.PI/2,Math.max(2,len*.5),.5,el.c,.25,{a:.9});if(typeof svxDecal==='function')svxDecal('slash',mx,mz,Math.min(len*.45,8),{dk:el.d,c:el.c},2.5,Math.atan2(ux,uz));shake(.12)}catch(e){}}})}}catch(e){}return res}}

/* ---------- auras, phase two, ultimates, the entrance roar ---------- */
function bfxAuraTick(m,dt){const el=bfxEl(m),r=Math.max(1.2,m.r||2),b=gY(m.x,m.z)+(m.y||0);const S_=BFX.seen.get(m)||{};if(!BFX.seen.has(m))BFX.seen.set(m,S_);
  if(!S_.ring){const g=afxGround('ring',1);g.material.color.setHex(el.c);g.renderOrder=3;S_.ring=g;AFX.live++}
  const t=performance.now()/1000,g=S_.ring;g.position.set(m.x,gY(m.x,m.z)+.07,m.z);g.scale.setScalar(r*(1.6+Math.sin(t*2)*.08));g.rotation.y=t*.4;g.material.opacity=(.3+.12*Math.sin(t*3))*(m.intro>0?.4:1)*(m.p2?1.4:1);
  S_.e=(S_.e||0)-dt;if(S_.e<=0){S_.e=m.p2?.05:.09;const a=Math.random()*TAU,d=r*(.6+Math.random()*.8),k=el.k,x=m.x+Math.cos(a)*d,z=m.z+Math.sin(a)*d;
    if(k==='fire')afxPuff('flame',x,b+.3,z,.3,Math.random()<.5?el.c:el.h,.6,{vy:2.4});
    else if(k==='leaf')emit(x,b+r*.8,z,{col:Math.random()<.5?0x8ac040:0xd8e060,spd:.6,up:.4,vy:-.6,life:1.6,size:.22,wind:1.2,drag:.98});
    else if(k==='frost'||k==='water')afxPuff('cloud',x,b+.2,z,.5,el.k==='water'?0xbfeaff:0xe0f4ff,1.4,{vy:.25,alpha:.35});
    else if(k==='sand')afxPuff('cloud',x,b+.2,z,.5,0xd0ac70,1.2,{vy:.3,alpha:.4});
    else if(k==='holy'||k==='divine'||k==='time'||k==='crystal')afxPuff('spark',x,b+Math.random()*r*1.5,z,.2,Math.random()<.5?el.c:el.h,.7,{vy:.6});
    else afxPuff('wisp',x,b+.3,z,.25,Math.random()<.5?el.c:el.h,.9,{vy:1.2})}
  /* phase two: the boss breaks out in a burst of power */
  if(m.p2&&!S_.p2){S_.p2=1;const p=bfxFocus(m,_bfv);bfxImpactFrame(.12,el.h,el.d);bfxSpeedLines(1,1.1,0xffffff,p.x,p.y,p.z);bfxBurst(p.x,p.y,p.z,el,2.4);bfxImpact(m.x,m.z,r*2,el,2.6,{noFrame:1});
    banner('Друга фаза!',(m.def.name||'Бос')+' розлютився');for(let i=0;i<3;i++)timers.push({t:.15+i*.18,fn:()=>{if(!m.dead)afxSoftRing(m.x,m.z,r*(3+i*1.5),el.c,.7,{a:.8})}})}
  /* ultimates: when the boss spends one of its ultimate charges */
  const u=m.ultDone||0;if(u!==(S_.ult||0)){S_.ult=u;const p=bfxFocus(m,_bfv);bfxSpeedLines(.9,1.4,el.h,p.x,p.y,p.z);bfxImpactFrame(.1,el.h,el.d);bfxBurst(p.x,p.y,p.z,el,2.2);shake(.5)}
  /* the entrance roar */
  if(m.roared&&!S_.roar){S_.roar=1;const p=bfxFocus(m,_bfv);bfxSpeedLines(1,1.3,0xffffff,p.x,p.y,p.z);bfxImpactFrame(.1,el.h,el.d);bfxPunch(.8);for(let i=0;i<3;i++)timers.push({t:i*.2,fn:()=>{if(!m.dead)afxSoftRing(m.x,m.z,r*(2.5+i*2),el.c,.8,{a:.8})}})}}
function bfxDropAura(m){const S_=BFX.seen.get(m);if(S_&&S_.ring){VFX.put(S_.ring);AFX.live--;S_.ring=null}}
/* the death of a boss: slow motion, white flash, a pillar of light and a storm of shards */
function bfxBossDeath(m){if(!bfxOn())return;const el=bfxEl(m),r=Math.max(2,m.r||2),p=bfxFocus(m,_bfv).clone();bfxDropAura(m);
  bfxSlow(.3,1.1);bfxImpactFrame(.16,el.h,el.d);bfxSpeedLines(1,1.6,0xffffff,p.x,p.y,p.z);bfxPunch(1);shake(.8);
  for(let i=0;i<5;i++)timers.push({t:i*.12,fn:()=>{bfxBurst(p.x+(Math.random()-.5)*r,p.y+(Math.random()-.5)*r,p.z+(Math.random()-.5)*r,el,1.6+i*.2)}});
  timers.push({t:.7,fn:()=>{bfxImpact(m.x,m.z,r*2.2,el,3,{noFrame:1});const c=PB.column();c.material.color.setHex(el.h);c.position.set(m.x,gY(m.x,m.z),m.z);VFX.spawn(c,1.4,(e,q)=>{c.scale.set(r*.9*(1-q*.4),30*Math.min(1,q*4),r*.9*(1-q*.4));c.material.opacity=.8*(1-q)})}});
  for(let i=0;i<24;i++)timers.push({t:.2+Math.random()*1.4,fn:()=>{const a=Math.random()*TAU,d=Math.random()*r;afxPuff(Math.random()<.5?'spark':'wisp',m.x+Math.cos(a)*d,gY(m.x,m.z)+Math.random()*r*1.6,m.z+Math.sin(a)*d,.35,Math.random()<.5?el.c:el.h,.9,{vy:2+Math.random()*2})}})}
{const _bd=bossDead;bossDead=function(m,...a){try{if(m&&!m.cm)bfxBossDeath(m)}catch(e){}return _bd(m,...a)}}

/* ---------- per-frame: auras, the screen layer, slow motion, the camera punch ---------- */
{const _up=update;update=function(dt){let d=dt;if(BFX.slowT>0){BFX.slowT-=dt;d=dt*BFX.slow}_up(d);
  try{bfxImpTick(dt);if(BFX.lt>0||BFX.drawn||BFX.imp>0)bfxDrawLines(dt);
    if(S.running&&bfxOn())for(const m of mobs){if(bfxBoss(m)){if(m.dead)bfxDropAura(m);else bfxAuraTick(m,dt)}}}catch(e){}}}
{const _uc=updateCamera;updateCamera=function(dt){_uc(dt);if(BFX.punch>.001){BFX.punch*=Math.exp(-dt*7);camera.fov=42*(1-.11*BFX.punch);camera.updateProjectionMatrix();BFX.fovMod=1}else if(BFX.fovMod){BFX.fovMod=0;camera.fov=42;camera.updateProjectionMatrix()}}}
{const _cw=clearWorld;clearWorld=function(){mobs.forEach(m=>bfxDropAura(m));BFX.lt=0;BFX.impT=0;BFX.imp=0;BFX.slowT=0;BFX.punch=0;_cw()}}
