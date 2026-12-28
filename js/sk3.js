/* sk3.js — remastered Z / X / C skills: Геомант, Аеромантка, Маг матерії.
   Built on ultkit.js, sk1.js and sk2.js. Visual only: damage, ranges, timings, pulls, walls and cooldowns stay as they were. */
/* run an fx entry's own update with the plain flashes and puffs muted (its pulls and damage still happen) */
function skQuietFx(f){if(!f||f._uk)return;const u=f.upd;f._uk=1;f.upd=function(){UK.q++;try{return u.apply(this,arguments)}finally{UK.q--}}}

/* ================= Геомант =================
   Z «Шипи»: every spike tears the ground — cracks, a hot glow at its root, dust and stones thrown up; enemies on it are flung up in a burst of stone chips
   X «Стіна»: each pillar bursts out of a crack with dust and gravel, the whole wall stands in a low dust haze, and when it ends it crumbles into stones
   C «Землетрус»: every shock splits the ground in a ring of glowing cracks, rolls a wave of dust out and throws stones; the ground keeps trembling between them */
function skEarthZ(own,aim){const K=ukKit(),dust=K.field(260,false),chip=K.debris('rock',60,hmMat('stone',0x7a6a58)),gl=K.field(120,true),rows=hasAug('earth_z')?[-.35,0,.35]:[0],S=[];
  rows.forEach(off=>{const an=Math.atan2(aim.x,aim.z)+off,ux=Math.sin(an),uz=Math.cos(an);for(let i=1;i<=7;i++)S.push({x:own.x+ux*i*1.6,z:own.z+uz*i*1.6,T:i*.06,ang:an,done:false})});
  let snd=0;const e={own,K};e.muteNow=dt=>S.some(s=>!s.done&&s.T>=e.t-1e-6&&s.T<e.t+dt-1e-6);
  e.tick=dt=>{K.tick(dt);snd=Math.max(0,snd-dt*10);for(const s of S){if(s.done||e.t<s.T-1e-6)continue;s.done=true;const y=gY(s.x,s.z);
      fxDecal(s.x,s.z,2.2,UKT.cracks(),0x1a1008,.75,s.ang+rnd(-.3,.3),5);ukGlow(s.x,s.z,1.1,0xff8a30,.55,.8,UKT.cracks());
      for(let i=0;i<6;i++){const a=rnd(0,TAU),sp=rnd(1.5,4);chip.spawn({x:s.x,y:y+.2,z:s.z,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:rnd(3,7),s:rnd(.2,.45),life:rnd(1,1.6)})}
      for(let i=0;i<5;i++){const a=rnd(0,TAU);dust.spawn({x:s.x+Math.cos(a)*.4,y:y+.2,z:s.z+Math.sin(a)*.4,vx:Math.cos(a)*2,vz:Math.sin(a)*2,vy:rnd(.5,1.5),drag:1.5,tile:0,s0:.6,s1:1.5,a:.45,col:0x9a8a70,life:rnd(.6,1)})}
      mobs.forEach(m=>{if(m.dead||(m.def&&m.def.prop))return;if(Math.hypot(m.x-s.x,m.z-s.z)<1.2+(m.r||.5)*.3){const my=gY(m.x,m.z);for(let i=0;i<5;i++)chip.spawn({x:m.x,y:my+.6,z:m.z,vx:rnd(-3,3),vz:rnd(-3,3),vy:rnd(3,6),s:rnd(.15,.3),life:1});skSparks(gl,m.x,my+.8,m.z,4,0xffe0b0,0xff8a30,3,2)}});
      if(snd<3){snd++;UKS.burst(900,120,.25,.12,'lowpass',.9);UKS.crackle(.15,.06)}}
    return S.some(s=>!s.done)||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
function skEarthX(own){const C=fx.slice(UK._fl||0).filter(f=>{const g=f.obj&&f.obj.isMesh&&f.obj.geometry;return g&&(g.type==='ConeGeometry'||(g.type==='BoxGeometry'&&g.parameters&&Math.abs(g.parameters.height-2.6)<.01))});if(!C.length)return null;const K=ukKit(),dust=K.field(300,false),chip=K.debris('rock',80,hmMat('stone',0x7a6a58)),T=C[0].life,W=C.map(f=>({x:f.obj.position.x,z:f.obj.position.z}));
  W.forEach(w=>{const y=gY(w.x,w.z);fxDecal(w.x,w.z,1.8,UKT.cracks(),0x1a1008,.7,rnd(0,TAU),T+.5);for(let i=0;i<4;i++){const a=rnd(0,TAU),sp=rnd(1.5,4);chip.spawn({x:w.x,y:y+.3,z:w.z,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:rnd(3,6),s:rnd(.2,.4),life:rnd(1,1.6)})}
    for(let i=0;i<5;i++){const a=rnd(0,TAU);dust.spawn({x:w.x,y:y+.3,z:w.z,vx:Math.cos(a)*2.5,vz:Math.sin(a)*2.5,vy:rnd(.6,1.8),drag:1.5,tile:5,s0:.7,s1:1.8,a:.42,col:0x7a6a58,col2:0xa89878,life:rnd(.8,1.3),ground:false})}});
  UKS.boom(.8,70,30,1);UKS.crackle(.5,.12);let end=0;const e={own,K};
  e.tick=dt=>{K.tick(dt);const t=e.t;if(t<T){if(Math.random()<dt*6){const w=W[Math.floor(Math.random()*W.length)];dust.spawn({x:w.x+rnd(-.6,.6),y:gY(w.x,w.z)+.15,z:w.z+rnd(-.6,.6),vx:rnd(-.3,.3),vz:rnd(-.3,.3),vy:rnd(0,.2),drag:.5,tile:0,s0:1,s1:2,a:.2,col:0xa89878,life:rnd(1.4,2)})}return true}
    if(!end){end=1;W.forEach(w=>{const y=gY(w.x,w.z);for(let i=0;i<5;i++){const a=rnd(0,TAU),sp=rnd(1,3);chip.spawn({x:w.x+rnd(-.3,.3),y:y+rnd(.4,1.8),z:w.z+rnd(-.3,.3),vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:rnd(0,2),s:rnd(.3,.6),life:rnd(1.2,1.8)})}dust.spawn({x:w.x,y:y+.6,z:w.z,vy:.8,drag:1,tile:5,s0:1,s1:2.2,a:.4,col:0x7a6a58,col2:0xa89878,life:1.2,ground:false})});UKS.crackle(.6,.1);UKS.burst(500,90,.6,.12,'lowpass',.8)}
    return K.tick(0)>0};
  e.kill=()=>K.kill();return e}
function skEarthC(own){const K=ukKit(),dust=K.field(320,false),chip=K.debris('rock',80,hmMat('stone',0x7a6a58)),n=hasAug('earth_c')?5:3,R=6*SA(),T=[];for(let i=0;i<n;i++)T.push(i*.45);let next=0;const e={own,K};
  e.muteNow=dt=>T.some(t=>t>=e.t-1e-6&&t<e.t+dt-1e-6);
  e.tick=dt=>{K.tick(dt);const t=e.t;while(next<n&&t>=T[next]-1e-6){next++;shock()}
    if(t<T[n-1]+.4&&Math.random()<dt*20){const a=rnd(0,TAU),r=rnd(1,R);chip.spawn({x:own.x+Math.cos(a)*r,y:gY(own.x+Math.cos(a)*r,own.z+Math.sin(a)*r)+.05,z:own.z+Math.sin(a)*r,vy:rnd(1.5,3),s:rnd(.15,.35),life:.8})}
    return t<T[n-1]+.5||K.tick(0)>0};
  function shock(){const x=own.x,z=own.z,y=gY(x,z);ukWave(x,z,1,R*1.2,.8,0x9a8a70,.6);ukGlow(x,z,R*.75,0xff8a30,.5,1.2,UKT.cracks(),k=>Math.min(1,k/.04)*Math.pow(1-k,1.4));fxDecal(x,z,R*1.1,UKT.cracks(),0x1a1008,.6,rnd(0,TAU),4);
    for(let i=0;i<16;i++){const a=rnd(0,TAU),sp=rnd(3,8);chip.spawn({x:x+Math.cos(a)*rnd(1,R*.7),y:y+.2,z:z+Math.sin(a)*rnd(1,R*.7),vx:Math.cos(a)*sp*.4,vz:Math.sin(a)*sp*.4,vy:rnd(3,7),s:rnd(.25,.6),life:rnd(1.2,2)})}
    for(let i=0;i<22;i++){const a=rnd(0,TAU),sp=rnd(4,9);dust.spawn({x:x+Math.cos(a)*1.5,y:y+.25,z:z+Math.sin(a)*1.5,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:rnd(.5,1.5),drag:1.8,tile:i%3?0:5,s0:.8,s1:2,a:.45,col:0x9a8a70,col2:0xb8a890,life:rnd(.8,1.3),ground:false})}
    UKS.boom(1,60,24,1.1);UKS.crackle(.5,.1)}
  e.kill=()=>K.kill();return e}
UK.sk.earth=[(o,L,a)=>UK.run(skEarthZ(o,a)),o=>{const e=skEarthX(o);if(e)UK.run(e)},o=>UK.run(skEarthC(o)),null];
UK.skPre.earth=[null,()=>true,null,null];

/* ================= Аеромантка =================
   Z «Лезо вітру»: each crescent drags a wide pale wake and sheds wind streaks, kicks dust off the ground and cuts every body with a white slash
   X «Порив»: a wall of wind streaks, dust and leaves rushes out in the cone; everyone thrown back trails dust
   C «Смерч»: a real small twister — a dust funnel with a pale wind layer, leaves and stones orbiting and dust boiling at its foot */
function skAirZ(own){const L=skNew(p=>p.pierce&&p.big&&p.r===1.3);if(!L.length)return null;const K=ukKit(),wnd=K.field(260,true),dust=K.field(160,false),tag='aiZ';
  const A=L.map(pr=>{skTag(pr,tag);return {pr,R:skTrail(K,0x8ad0dc)}});UKS.whoosh(.5,.22,500,3000);const e={own,K,tag,pos:()=>{const q=A.find(a=>projs.includes(a.pr));return q&&q.pr.mesh?q.pr.mesh.position:own}};e.j=[];
  e.hit=m=>{const y=gY(m.x,m.z)+1.1;skSparks(wnd,m.x,y,m.z,10,0xffffff,0xbfefff,6,2,6);for(let i=0;i<4;i++)dust.spawn({x:m.x,y:y-.6,z:m.z,vx:rnd(-2,2),vz:rnd(-2,2),vy:rnd(.5,1.5),drag:1.5,tile:0,s0:.5,s1:1.2,a:.4,col:0xc8c8c0,life:.7});e.j.push({m,t:0});UKS.burst(5000,2200,.12,.08,'bandpass',2)};
  e.tick=dt=>{K.tick(dt);skStep(K,dt);let live=0;e.j=e.j.filter(o=>{o.t+=dt;if(o.t>.25||o.m.dead)return false;ukMob(o.m,.15*Math.sin(Math.PI*o.t/.25),0,0);return true});
    for(const q of A){const pr=q.pr;if(!projs.includes(pr)||!pr.mesh)continue;live++;const p=pr.mesh.position,d=Math.hypot(pr.vx,pr.vz)||1,ux=pr.vx/d,uz=pr.vz/d,px=-uz,pz=ux;SKV.set(p.x+px*.9,p.y,p.z+pz*.9);SKW.set(p.x-px*.9,p.y,p.z-pz*.9);q.R.push(SKV,SKW);
      for(let i=0;i<2;i++){const s=rnd(-1.1,1.1);wnd.spawn({x:p.x+px*s,y:p.y+rnd(-.1,.1),z:p.z+pz*s,vx:-ux*3,vz:-uz*3,tile:7,rot:Math.PI/2-Math.atan2(ux,uz),s0:.8,s1:.4,a:.7,col:0xffffff,col2:0xbfefff,life:.22,ground:false})}
      if(Math.random()<.5){const gy=gY(p.x,p.z);dust.spawn({x:p.x+rnd(-1,1),y:gy+.15,z:p.z+rnd(-1,1),vx:px*rnd(-2,2),vz:pz*rnd(-2,2),vy:rnd(.3,1),drag:2,tile:0,s0:.5,s1:1.2,a:.3,col:0xc8c8c0,life:.6})}}
    return live>0||K.tick(0)>0||e.j.length>0};
  e.kill=()=>skKill(K);return e}
UK.tagHit.aiZ=m=>{const e=skNear('aiZ',m);if(e)e.hit(m)};
function skAirX(own,aim){const K=ukKit(),wnd=K.field(320,true),dust=K.field(220,false),leaf=K.field(100,false),w=hasAug('air_x')?2.2:1.2,ang=Math.atan2(aim.x,aim.z),gy=gY(own.x,own.z);
  for(let i=0;i<70;i++){const an=ang+rnd(-w/2,w/2),sp=rnd(12,20),y=gy+rnd(.3,1.8);wnd.spawn({x:own.x+Math.sin(an)*.8,y,z:own.z+Math.cos(an)*.8,vx:Math.sin(an)*sp,vz:Math.cos(an)*sp,drag:2.2,tile:7,rot:Math.PI/2-an,s0:rnd(.8,1.4),s1:.5,a:.7,col:0xffffff,col2:0xbfefff,life:rnd(.3,.5),ground:false})}
  for(let i=0;i<26;i++){const an=ang+rnd(-w/2,w/2),sp=rnd(6,12);dust.spawn({x:own.x+Math.sin(an),y:gy+.2,z:own.z+Math.cos(an),vx:Math.sin(an)*sp,vz:Math.cos(an)*sp,vy:rnd(.3,1),drag:2,tile:0,s0:.6,s1:1.8,a:.4,col:0xc8c8c0,life:rnd(.6,1)})}
  for(let i=0;i<10;i++){const an=ang+rnd(-w/2,w/2),sp=rnd(6,11);leaf.spawn({x:own.x+Math.sin(an),y:gy+rnd(.4,1.4),z:own.z+Math.cos(an),vx:Math.sin(an)*sp,vz:Math.cos(an)*sp,vy:rnd(.5,2),g:1.5,drag:1.5,tile:1,s0:.24,s1:.2,a:.95,col:i%2?0x9ac050:0x5a8a30,rot:rnd(0,TAU),vrot:rnd(-8,8),life:rnd(.7,1.1),ground:false})}
  ukGround(own.x+aim.x*3.5,own.z+aim.z*3.5,1,4.5,.35,0xe8fcff,.35,UKT.ring(),true);
  mobs.forEach(m=>{if(m.dead||(m.def&&m.def.prop))return;const dx=m.x-own.x,dz=m.z-own.z,d=Math.hypot(dx,dz);if(d>7.5+(m.r||.5)||Math.acos(clamp((dx*aim.x+dz*aim.z)/(d||1),-1,1))>w/2+.1)return;const y=gY(m.x,m.z);
    for(let i=0;i<4;i++)dust.spawn({x:m.x,y:y+.3,z:m.z,vx:dx/(d||1)*rnd(2,4),vz:dz/(d||1)*rnd(2,4),vy:rnd(.3,1),drag:1.5,tile:0,s0:.5,s1:1.3,a:.42,col:0xc8c8c0,life:.8})});
  UKS.burst(300,2600,.5,.25,'bandpass',.8);UKS.whoosh(.4,.15,800,4000);const e={own,K};e.tick=dt=>{K.tick(dt);return K.tick(0)>0||e.t<.2};e.kill=()=>K.kill();return e}
function skAirC(own,aim){const T=fx.slice(UK._fl||0).filter(f=>f.obj&&f.obj.isGroup&&f.obj.children.length===6&&f.obj.children[0].geometry&&f.obj.children[0].geometry.type==='TorusGeometry');if(!T.length)return null;
  const K=ukKit(),dust=K.field(300,false),wnd=K.field(200,true),leaf=K.field(140,false),deb=K.debris('rock',30,hmMat('stone',0x7a6a58));
  const W=T.map(f=>{skQuietFx(f);f.obj.children.forEach(c=>c.visible=false);
    const s=K.shell({shape:0,r0:.6,r1:2.4,H:4.2,pow:1.6,col:0xb8b0a0,dust:0x8a7a60,dustH:.35,hi:0xf0f0f0,bands:4,k:3,rise:2,speed:9,band:.44,soft:.25,op:0,near:.55,steep:.25,lit:0,ro:5});
    const w=K.shell({shape:0,r0:.8,r1:2.7,H:4.6,pow:1.6,add:1,col:0xe8fcff,hi:0xffffff,bands:5,k:3,rise:2.5,speed:11,band:.62,soft:.1,op:0,near:.6,steep:.3,ro:6});return {f,s,w}});
  UKS.whoosh(1,.2,200,1200);const snd=UKS.loop([{type:'bandpass',f:420,q:.9,g:.05},{type:'highpass',f:2200,q:.7,g:.015}]);const e={own,K};
  e.tick=dt=>{K.tick(dt);let live=0;for(const o of W){const f=o.f;if(!fx.includes(f)){[o.s,o.w].forEach(s=>s.u.uOp.value=Math.max(0,s.u.uOp.value-dt*3));continue}live++;const p=f.obj.position,y=gY(p.x,p.z),k=f.t/f.life,g=ukSm(f.t/.3)*(1-ukSm((k-.88)/.12));
      [o.s,o.w].forEach((s,i)=>{s.m.position.set(p.x,y,p.z);s.u.uCenter.value.set(p.x,y,p.z);s.u.uPh.value+=dt*(i?13:10);s.u.uOp.value=(i?.5:.8)*g});
      if(Math.random()<dt*30){const a=rnd(0,TAU),r=rnd(.8,1.8);dust.spawn({x:p.x+Math.cos(a)*r,y:y+.1,z:p.z+Math.sin(a)*r,orb:{x:p.x,z:p.z,w:7,k:4},vy:rnd(.2,1),tile:0,s0:.7,s1:1.6,a:.42,col:0xa89878,life:rnd(.5,.8)})}
      if(Math.random()<dt*10){const a=rnd(0,TAU);leaf.spawn({x:p.x+Math.cos(a)*1.4,y:y+rnd(.4,3.5),z:p.z+Math.sin(a)*1.4,orb:{x:p.x,z:p.z,w:5,k:5},vy:rnd(.5,1.5),tile:1,s0:.24,s1:.2,a:.95,col:Math.random()<.5?0x9ac050:0x5a8a30,rot:rnd(0,TAU),vrot:rnd(-8,8),life:rnd(.8,1.2),ground:false})}
      if(Math.random()<dt*4)deb.spawn({x:p.x+rnd(-1,1),y:y+.2,z:p.z+rnd(-1,1),vy:2,g:0,s:rnd(.2,.4),life:1.2,ground:false,orb:{x:p.x,z:p.z,w:1.6,pull:1,k:3,lift:rnd(1,3.5)}});
      if(Math.random()<dt*8)wnd.spawn({x:p.x+rnd(-1.5,1.5),y:y+rnd(1,4),z:p.z+rnd(-1.5,1.5),orb:{x:p.x,z:p.z,w:6,k:5},tile:7,s0:.7,s1:.3,a:.6,col:0xffffff,col2:0xbfefff,life:.3,ground:false})}
    if(snd)snd.level(live?1:0);if(!live&&snd){snd.stop(.6)}return live>0||K.tick(0)>0};
  e.kill=()=>{if(snd)snd.stop(.2);K.kill()};return e}
UK.mute((k,o,x,z,r)=>k==='area'&&o&&o.col==='#d8fcff'&&r===2.2);
UK.sk.air=[o=>{const e=skAirZ(o);if(e)UK.run(e)},(o,L,a)=>UK.run(skAirX(o,a)),(o,L,a)=>{const e=skAirC(o,a);if(e)UK.run(e)},null];
UK.skPre.air=[null,()=>true,null,null];

/* ================= Маг матерії =================
   Z «Осколки»: each crystal shard trails magenta or cyan light and glints; every hit shatters into crystal splinters with a small void ring
   X «Колодязь»: a small singularity on the ground — a dark spiral with hot streaks, matter and dust streaming in, enemies dragged; it collapses and bursts at the end
   C «Скам'яніння»: a grey shock of stone dust and chips, a crystal sigil, every enemy turned to stone gets a stone crust and a crack */
function skMatZ(own){const L=skNew(p=>p.pierce&&p.ret&&p.spin);if(!L.length)return null;const K=ukKit(),gl=K.field(260,true),tag='maZ';
  const A=L.map((pr,i)=>{skTag(pr,tag);const c=(pr.trail||0xe04ab0);return {pr,R:skTrail(K,c),c}});UKS.burst(3000,6000,.25,.08,'bandpass',3);const e={own,K,tag,pos:()=>own};
  e.hit=m=>{const y=gY(m.x,m.z)+1.2;for(let i=0;i<10;i++){const a=rnd(0,TAU),s=rnd(2,6);gl.spawn({x:m.x,y,z:m.z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(1,4),g:10,tile:3,rot:rnd(0,TAU),vrot:rnd(-10,10),s0:.3,s1:.1,a:1,col:i%2?0xff80e0:0x60f8ff,col2:0xffffff,life:rnd(.4,.7),ground:false})}
    ukGround(m.x,m.z,.3,1.4,.25,0xff80e0,.6,UKT.ring(),true);ukMob(m,.1,0,0);UKS.burst(6000,3000,.08,.05,'bandpass',3)};
  e.tick=dt=>{K.tick(dt);skStep(K,dt);let live=0;for(const q of A){const pr=q.pr;if(!projs.includes(pr)||!pr.mesh)continue;live++;const p=pr.mesh.position,d=Math.hypot(pr.vx,pr.vz)||1,px=-pr.vz/d,pz=pr.vx/d;SKV.set(p.x+px*.14,p.y,p.z+pz*.14);SKW.set(p.x-px*.14,p.y,p.z-pz*.14);q.R.push(SKV,SKW);
      if(Math.random()<.5)gl.spawn({x:p.x,y:p.y,z:p.z,tile:6,s0:.45,s1:.05,a:1,col:0xffffff,col2:q.c,rot:rnd(0,TAU),life:.15,ground:false})}
    return live>0||K.tick(0)>0};
  e.kill=()=>skKill(K);return e}
UK.tagHit.maZ=m=>{const e=skNear('maZ',m);if(e)e.hit(m)};
function skMatX(own,aim){const F=fx.slice(UK._fl||0).find(f=>f.life===2.5&&f.obj&&f.obj.isGroup);if(!F)return null;skQuietFx(F);F.obj.visible=false;const K=ukKit(),gl=K.field(260,true),dust=K.field(160,false),deb=K.debris('rock',30,hmMat('stone',0x4a4258)),R=4*SA(),T=2.5;
  const disk=K.shell({shape:0,r0:R,r1:.5,H:.03,add:0,hot:2.4,col:0x3a0c50,dust:0x10041a,dustH:.55,hi:0xff8af0,bands:4,k:3,rise:-1.4,speed:7,band:.42,fil:.9,op:0,near:1,steep:0,lit:0,ro:5,seg:48,rings:8});
  const rim=K.shell({shape:0,r0:1.4,r1:.45,H:.04,add:1,hot:1.8,col:0x50f8f0,hi:0xffffff,bands:3,k:2,rise:-2,speed:9,band:.5,fil:.6,op:0,near:1,steep:0,lit:0,ro:6,seg:32,rings:6});
  const core=new THREE.Mesh(hmG('uk_core',()=>new THREE.SphereGeometry(1.05,24,16)),new THREE.MeshBasicMaterial({color:0x000000}));core.scale.setScalar(.45);K.grp.add(core);
  let x=0,z=0,y=0,boom=null;const e={own,K};e.muteNow=dt=>!boom&&e.t+dt>=T-1e-4;UKS.tone(80,50,1.2,.08,'sine');const snd=UKS.loop([{type:'lowpass',f:180,q:1,g:.08}],{f:44,g:.08});
  e.tick=dt=>{K.tick(dt);const t=e.t;if(!boom){const p=F.obj.position;x=p.x;z=p.z;y=gY(x,z);const g=ukSm(t/.3),shr=t>T-.2?1-ukSm((t-T+.2)/.2):1;
      [disk,rim].forEach((s,i)=>{s.m.position.set(x,y+.08+i*.02,z);s.u.uCenter.value.set(x,y,z);s.u.uPh.value+=dt*(i?3:2)*(1+t);s.u.uGrow.value=g*shr;s.u.uOp.value=(i?.8:.9)*g*shr});core.position.set(x,y+.35,z);core.scale.setScalar(.45*g*shr+.01);
      if(Math.random()<dt*50){const a=rnd(0,TAU),r=rnd(1.5,R+1);gl.spawn({x:x+Math.cos(a)*r,y:y+rnd(.1,.8),z:z+Math.sin(a)*r,orb:{x,z,w:2,pull:6,k:3},home:{x,z,y:0},hy:.35,hs:6+t*2,hk:1.2,tile:2,s0:.24,s1:.06,a:1,col:Math.random()<.5?0xff70e0:0x50f0ff,col2:0xffffff,life:1.4,ground:false})}
      if(Math.random()<dt*20){const a=rnd(0,TAU),r=rnd(1.5,R+1);dust.spawn({x:x+Math.cos(a)*r,y:y+.15,z:z+Math.sin(a)*r,orb:{x,z,w:2.4,pull:5,k:3},tile:0,s0:.7,s1:.3,a:.35,col:0x8a7a9a,life:1.2})}
      if(Math.random()<dt*6){const a=rnd(0,TAU),r=rnd(2,R+1);deb.spawn({x:x+Math.cos(a)*r,y:y+.1,z:z+Math.sin(a)*r,vy:1,g:0,s:rnd(.2,.45),life:1.6,ground:false,orb:{x,z,w:2,pull:4,k:2,lift:.6}})}
      UK.light.ask(e,.15*g,0,0x6040a0);if(snd)snd.level(g);if(t>=T-1e-4){boom={t};explode()}return true}
    const h=t-boom.t;return h<1.4||K.tick(0)>0};
  function explode(){[disk,rim].forEach(s=>s.u.uOp.value=0);core.visible=false;if(snd)snd.stop(.15);ukBlast({x,z,r:R*.6,smoke:dust,s0:0x2a1a3a,s1:0x6a5a7a,sa:.45,n:.7});ukGround(x,z,.5,R*1.3,.4,0xffb0f0,.9,UKT.ring(),true);ukWave(x,z,1,R*1.4,.7,0x8a7a9a,.5);fxDecal(x,z,R,UKT.cracks(),0x10061a,.6,rnd(0,TAU),4);
    for(let i=0;i<40;i++){const a=rnd(0,TAU),el=rnd(-.2,.9),sp=rnd(6,13);gl.spawn({x,y:y+.4,z,vx:Math.cos(a)*sp*Math.cos(el),vz:Math.sin(a)*sp*Math.cos(el),vy:sp*Math.sin(el),drag:1.8,tile:i%3?2:6,s0:.34,s1:.06,a:1,col:i%2?0xff80e8:0x60f8ff,col2:0xffffff,life:rnd(.4,.8),ground:false})}
    deb.parts.forEach(p=>{p.orb=null;const a=Math.atan2(p.z-z,p.x-x);p.vx=Math.cos(a)*rnd(6,10);p.vz=Math.sin(a)*rnd(6,10);p.vy=rnd(2,5);p.g=14;p.ground=true;p.life=p.age+rnd(1,1.8)});
    UKS.boom(1,75,26,1.1);UKS.burst(300,3600,.3,.14,'bandpass',1);UK.light.ask(e,0,.6,0x6040a0);if(ukNear(x,z))shake(.2)}
  e.kill=()=>{if(snd)snd.stop(.2);K.kill()};return e}
function skMatC(own,aim){const t0=lead2(aim,12),x=t0.x,z=t0.z,y=gY(x,z),R=3*SA(),K=ukKit(),dust=K.field(220,false),chip=K.debris('rock',60,hmMat('stone',0xb8b0a0)),gl=K.field(120,true);
  ukWave(x,z,.6,R*1.5,.8,0xb8b0a0,.65);ukGround(x,z,.4,R*1.2,.4,0x80f8ff,.7,UKT.rune(),true);fxDecal(x,z,R*1.5,UKT.cracks(),0x2a2a2e,.55,rnd(0,TAU),4);
  for(let i=0;i<24;i++){const a=rnd(0,TAU),sp=rnd(3,7);dust.spawn({x:x+Math.cos(a)*.6,y:y+.3,z:z+Math.sin(a)*.6,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:rnd(.5,1.5),drag:1.8,tile:i%3?0:5,s0:.7,s1:1.8,a:.5,col:0xb8b0a0,col2:0xd8d0c0,life:rnd(.8,1.2),ground:false})}
  mobs.forEach(m=>{if(m.dead||(m.def&&m.def.prop))return;if(Math.hypot(m.x-x,m.z-z)>R)return;const my=gY(m.x,m.z);for(let i=0;i<8;i++){const a=rnd(0,TAU),sp=rnd(1.5,3.5);chip.spawn({x:m.x,y:my+rnd(.4,1.8),z:m.z,vx:Math.cos(a)*sp,vz:Math.sin(a)*sp,vy:rnd(1,3),s:rnd(.12,.28),life:rnd(.9,1.4)})}
    dust.spawn({x:m.x,y:my+1,z:m.z,vy:.5,drag:1,tile:5,s0:.8,s1:1.6,a:.5,col:0xb8b0a0,col2:0xd8d0c0,life:.9,ground:false});skSparks(gl,m.x,my+1.2,m.z,4,0xffffff,0x80f8ff,2,1.5,4)});
  UKS.crackle(.6,.14);UKS.burst(1200,200,.5,.15,'lowpass',.9);UKS.tone(900,1400,.4,.02,'triangle');const e={own,K};e.tick=dt=>{K.tick(dt);return K.tick(0)>0||e.t<.3};e.kill=()=>K.kill();return e}
UK.sk.matter=[o=>{const e=skMatZ(o);if(e)UK.run(e)},(o,L,a)=>{const e=skMatX(o,a);if(e)UK.run(e)},(o,L,a)=>UK.run(skMatC(o,a)),null];
UK.skPre.matter=[null,null,()=>true,null];
