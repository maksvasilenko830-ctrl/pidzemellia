/* sk1.js — remastered Z / X / C skills: Танк, Вбивця, Лучниця.
   Built on ultkit.js. Visual only: damage, ranges, timings, knockback, buffs and cooldowns stay as they were. */
const SKV=new THREE.Vector3(),SKW=new THREE.Vector3();
/* a ribbon trail owned by an effect kit: push(a,b) each frame, it fades by itself */
function skTrail(K,col,normal){const R=svxRibbon(col);if(normal){R.mesh.material.blending=THREE.NormalBlending;R.mesh.renderOrder=6}K.grp.add(R.mesh);(K.rb||(K.rb=[])).push(R);return R}
function skKill(K){if(K.rb)K.rb.forEach(R=>R.mesh.geometry.dispose());K.kill()}
function skStep(K,dt){if(K.rb)K.rb.forEach(R=>R.step(dt))}
function skSparks(F,x,y,z,n,c0,c1,sp=6,up=3,g=12){for(let i=0;i<n;i++){const an=rnd(0,TAU),s=rnd(.4,1)*sp;F.spawn({x,y,z,vx:Math.cos(an)*s,vz:Math.sin(an)*s,vy:rnd(.5,1)*up,g,drag:1,tile:i%3?2:6,s0:rnd(.22,.34),s1:.05,a:1,col:c0,col2:c1,life:rnd(.3,.6),ground:false})}}
/* the effect nearest to a mob among those carrying a tag (for hit routing) */
function skNear(tag,m){let best=null,bd=1e9;for(const e of UK.fx){if(e.tag!==tag||!e.pos)continue;const p=e.pos(),d=Math.hypot(p.x-m.x,p.z-m.z);if(d<bd){bd=d;best=e}}return best}
/* projectiles made by the cast that just happened */
const skNew=f=>(typeof projs!=='undefined'?projs.slice(UK._pl||0):[]).filter(f);
const skTag=(pr,tag)=>{pr.ho=Object.assign({},pr.ho||{},{_uk:tag})};
function skBone(own,name){const u=own&&own.mesh&&own.mesh.userData;return u&&u[name]?hmAt(u[name]):null}

/* ================= Танк =================
   Z «Вихор щита»: a golden-steel whirlwind round him, the shield leaves a gold trail, every revolution rolls a ring of dust out, kicks up pebbles and strikes sparks off every body it meets
   X «Таран»: a burst of dust at the launch, a bow wave of cold light in front, speed trails, a scraped track; every body he hits gets a metal flash, sparks and a jolt
   C «Залізна стіна»: a ring of steel light closes on him, a translucent shield dome and a rune circle hold for the whole wall, blows that land ripple it, at the end it breaks into shards */
function skTankZ(own){const K=ukKit(),dust=K.field(260,false),gold=K.field(260,true),peb=K.debris('rock',40,hmMat('stone',0x8a7a60)),n=hasAug('tank_z')?4:3,R0=(hasAug('tank_z')?5.2:3.8)*SA(),dur=.45*n+.15;
  const wh=K.shell({shape:0,r0:R0*.8,r1:1.1,H:2,col:0xa89878,dust:0x8a7a60,dustH:.5,hi:0xe8dcc0,bands:4,k:3,rise:1.5,speed:7,band:.4,soft:.3,op:0,near:.6,steep:.35,lit:0,ro:5});
  const gl=K.shell({shape:0,r0:R0*.7,r1:1,H:1.4,add:1,hot:1.2,col:0xffc860,hi:0xffffff,bands:5,k:3,rise:2,speed:9,band:.64,soft:.1,op:0,near:.7,steep:.4,ro:6});
  const tr=skTrail(K,0xffd27a),T=[];for(let k=0;k<n;k++)T.push(k*.45);let next=0;const e={own,K};
  e.muteNow=dt=>T.some(t=>t>=e.t-1e-6&&t<e.t+dt-1e-6);
  e.tick=dt=>{K.tick(dt);skStep(K,dt);const t=e.t,gy=gY(own.x,own.z),on=t<dur,g=on?ukSm(t/.12)*(1-ukSm((t-dur+.2)/.2)):0;
    [wh,gl].forEach((s,i)=>{s.m.position.set(own.x,gy,own.z);s.u.uCenter.value.set(own.x,gy,own.z);s.u.uPh.value+=dt*(i?11:8);s.u.uOp.value=(i?.62:.68)*g});
    if(on&&Math.random()<dt*40){const an=rnd(0,TAU),r=rnd(1,R0*.8);dust.spawn({x:own.x+Math.cos(an)*r,y:gy+rnd(.1,1),z:own.z+Math.sin(an)*r,orb:{x:own.x,z:own.z,w:5,k:5},vy:rnd(.2,.8),tile:0,s0:.6,s1:1.5,a:.38,col:0xb8a888,life:rnd(.5,.8)})}
    const u=own.mesh&&own.mesh.userData,sh=u&&(u.shieldIn||u.tkShield);
    if(on&&sh){sh.getWorldPosition(SKV);const ox=SKV.x-own.x,oz=SKV.z-own.z,d=Math.hypot(ox,oz)||1;SKW.set(SKV.x+ox/d*.9,SKV.y,SKV.z+oz/d*.9);tr.push(SKW,SKV);
      if(Math.random()<.7)gold.spawn({x:SKW.x,y:SKW.y,z:SKW.z,vx:-oz/d*4+rnd(-1,1),vz:ox/d*4+rnd(-1,1),vy:rnd(.5,2),g:8,tile:6,s0:.26,s1:.05,a:1,col:0xffffff,col2:0xffc060,life:.35,ground:false})}
    while(next<n&&t>=T[next]-1e-6){next++;pulse()}
    return on||K.tick(0)>0};
  function pulse(){const x=own.x,z=own.z,y=gY(x,z);ukWave(x,z,1,R0*1.15,.6,0xb8a888,.55);ukGround(x,z,.6,R0,.35,0xffd890,.55,UKT.ring(),true);
    for(let i=0;i<8;i++){const an=rnd(0,TAU),r=rnd(1,2),sp=rnd(3,6);peb.spawn({x:x+Math.cos(an)*r,y:y+.1,z:z+Math.sin(an)*r,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(2.5,5),s:rnd(.2,.45),life:rnd(1.2,1.8)})}
    for(let i=0;i<12;i++){const an=rnd(0,TAU),sp=rnd(3,7);dust.spawn({x:x+Math.cos(an)*1.2,y:y+.2,z:z+Math.sin(an)*1.2,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(.3,1),drag:2,tile:0,s0:.7,s1:1.8,a:.4,col:0xb8a888,life:rnd(.6,1)})}
    let hit=0;for(const m of mobs){if(m.dead||m.untarget||(m.def&&m.def.prop))continue;const dx=m.x-x,dz=m.z-z,d=Math.hypot(dx,dz),r=m.r||.5;if(d>R0+r)continue;hit++;const ux=dx/(d||1),uz=dz/(d||1),hx=m.x-ux*r,hz=m.z-uz*r,my=gY(m.x,m.z);
      skSparks(gold,hx,my+1,hz,7,0xffffff,0xffc060,6,3);dust.spawn({x:m.x,y:my+.3,z:m.z,vx:ux*2,vz:uz*2,vy:.6,drag:2,tile:0,s0:.6,s1:1.4,a:.45,col:0xb8a888,life:.7});ukMob(m,.2,ux*.25,uz*.25)}
    UKS.whoosh(.35,.18,300,1400);if(hit)UKS.clang(560,.1+Math.min(hit,4)*.02)}
  e.kill=()=>skKill(K);return e}
function skTankX(own,aim){const K=ukKit(),dust=K.field(240,false),fx_=K.field(200,true),d=own.dash;if(!d)return null;d._uk='tkX';
  const ux=d.vx/30||aim.x,uz=d.vz/30||aim.z,sx=own.x,sz=own.z,ang=Math.atan2(ux,uz);
  const bow=K.shell({shape:1,r0:1.25,H:1.7,add:1,fres:.9,col:0xbfe0ff,hi:0xffffff,bands:4,k:1,rise:3,speed:6,op:0,near:1,steep:0,ro:6,seg:28,rings:10});
  const tl=skTrail(K,0x9cc4ff),tr=skTrail(K,0x9cc4ff);let lx=own.x,lz=own.z,acc=0,end=null,cl=0;const e={own,K,tag:'tkX',pos:()=>own};
  for(let i=0;i<16;i++){const an=ang+Math.PI+rnd(-.9,.9),sp=rnd(2,6);dust.spawn({x:sx,y:gY(sx,sz)+.2,z:sz,vx:Math.sin(an)*sp,vz:Math.cos(an)*sp,vy:rnd(.4,1.4),drag:2,tile:0,s0:.7,s1:1.8,a:.45,col:0xb8a888,life:rnd(.6,1)})}
  ukGround(sx,sz,.5,2.6,.3,0xd8ecff,.6,UKT.ring(),true);fxDecal(sx,sz,1.6,UKT.cracks(),0x1a1008,.6,ang,3);UKS.burst(220,1800,.3,.2,'bandpass',1);UKS.boom(.45,110,50,.45);
  e.hit=m=>{const y=gY(m.x,m.z)+1;skSparks(fx_,m.x-ux*.5,y,m.z-uz*.5,14,0xffffff,0x9cc4ff,7,3);ukGround(m.x,m.z,.3,1.6,.25,0xd8ecff,.7,UKT.ring(),true);e.jolt.push({m,t:0});if(cl++<3)UKS.clang(420+cl*60,.16)};e.jolt=[];
  e.tick=dt=>{K.tick(dt);skStep(K,dt);const t=e.t,gy=gY(own.x,own.z),on=!end&&own.dash===d&&t<.6;
    bow.m.position.set(own.x+ux*.7,gy+.1,own.z+uz*.7);bow.u.uCenter.value.copy(bow.m.position);bow.u.uOp.value=on?.6*ukSm(t/.05):Math.max(0,bow.u.uOp.value-dt*5);
    e.jolt=e.jolt.filter(o=>{o.t+=dt;if(o.t>.3||o.m.dead)return false;const k=o.t/.3;ukMob(o.m,.25*Math.sin(Math.PI*k),ux*.5*(1-k),uz*.5*(1-k));return true});
    if(on){const px=-uz,pz=ux;[[tl,1],[tr,-1]].forEach(([R,s])=>{SKV.set(own.x+px*s*.45,gy+1.35,own.z+pz*s*.45);SKW.set(SKV.x,SKV.y-.22,SKV.z);R.push(SKV,SKW)});
      for(let i=0;i<3;i++)dust.spawn({x:own.x-ux*.6+rnd(-.3,.3),y:gy+.2,z:own.z-uz*.6+rnd(-.3,.3),vx:-ux*rnd(1,3)+px*rnd(-2,2),vz:-uz*rnd(1,3)+pz*rnd(-2,2),vy:rnd(.3,1),drag:2,tile:0,s0:.6,s1:1.5,a:.4,col:0xb8a888,life:rnd(.5,.8)});
      acc+=Math.hypot(own.x-lx,own.z-lz);lx=own.x;lz=own.z;if(acc>.7){acc=0;fxDecal(own.x,own.z,1.3,UKT.scorch(),0x2a2018,.4,ang,2.4)}return true}
    if(!end){end={t};for(let i=0;i<10;i++){const an=ang+rnd(-.8,.8),sp=rnd(2,5);dust.spawn({x:own.x+ux*.5,y:gy+.2,z:own.z+uz*.5,vx:Math.sin(an)*sp,vz:Math.cos(an)*sp,vy:rnd(.3,1),drag:2,tile:0,s0:.7,s1:1.7,a:.45,col:0xb8a888,life:rnd(.6,.9)})}UKS.burst(300,90,.35,.15,'lowpass',.8)}
    return t-end.t<1.2||K.tick(0)>0||e.jolt.length>0};
  e.kill=()=>skKill(K);return e}
UK.tagHit.tkX=m=>{const e=skNear('tkX',m);if(e)e.hit(m)};
function skTankC(own){const K=ukKit(),fx_=K.field(200,true),dur=Math.max(.5,(own.buff&&own.buff.wall)||5);
  const dome=K.shell({shape:1,r0:1.75,H:2.4,add:1,fres:.7,col:0x8cb8ff,hi:0xffffff,bands:6,k:2,rise:1.2,speed:2,band:.5,op:0,near:1,steep:0,ro:6,seg:32,rings:12});
  const rise=K.shell({shape:0,r0:2.2,r1:1.6,H:2.6,add:1,hot:1.2,col:0x9cc4ff,hi:0xffffff,bands:5,k:2,rise:4,speed:4,band:.5,fil:.6,op:0,near:.7,steep:.85,ro:6});
  const rune=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:UKT.rune(),color:0x8cb8ff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,fog:false}));rune.renderOrder=4;K.grp.add(rune);
  UKS.clang(300,.2);UKS.tone(220,180,.6,.04,'triangle');UKS.burst(3000,800,.4,.08,'bandpass',2);let hp0=own.hp,rip=0,end=null,rc=0;const e={own,K};
  e.tick=dt=>{K.tick(dt);const t=e.t,gy=gY(own.x,own.z),y0=gy+(own.y||0),on=!end&&t<dur&&!own.dead&&!(own===P&&!(own.buff&&own.buff.wall>0));
    rise.m.position.set(own.x,gy,own.z);rise.u.uCenter.value.set(own.x,gy,own.z);rise.u.uOp.value=.6*ukSm(t/.06)*(1-ukSm((t-.2)/.4));
    if(own.hp<hp0-.5&&on&&rc<=0){rip=1;rc=.12;const an=rnd(0,TAU);skSparks(fx_,own.x+Math.sin(an)*1.6,y0+rnd(.6,1.8),own.z+Math.cos(an)*1.6,6,0xffffff,0x8cb8ff,3,2,6);UKS.clang(700,.05)}
    hp0=own.hp;rc-=dt;rip=Math.max(0,rip-dt*4);
    if(on){const g=ukSm(t/.25);dome.m.position.set(own.x,y0,own.z);dome.u.uCenter.value.set(own.x,y0,own.z);dome.u.uPh.value+=dt;dome.u.uOp.value=(.5+.5*rip)*g;
      rune.position.set(own.x,gy+.07,own.z);rune.scale.setScalar(1.9);rune.rotation.y+=dt*.6;rune.material.opacity=(.5+.3*rip)*g;
      if(Math.random()<dt*10){const an=rnd(0,TAU),r=rnd(.6,1.6);fx_.spawn({x:own.x+Math.cos(an)*r,y:gy+.1,z:own.z+Math.sin(an)*r,vy:rnd(.6,1.4),follow:own,tile:6,s0:.22,s1:.05,a:1,col:0xffffff,col2:0x8cb8ff,life:rnd(.8,1.3),ground:false})}
      return true}
    if(!end){end={t};for(let i=0;i<40;i++){const an=rnd(0,TAU),el=rnd(0,1.2),sp=rnd(3,7);fx_.spawn({x:own.x+Math.cos(an)*1.5*Math.cos(el),y:y0+.2+1.8*Math.sin(el),z:own.z+Math.sin(an)*1.5*Math.cos(el),vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(0,3),g:9,drag:.6,tile:3,s0:.35,s1:.1,a:1,col:0xdff0ff,col2:0x6a9ae0,rot:rnd(0,TAU),vrot:rnd(-8,8),life:rnd(.5,.9)})}UKS.burst(6000,2200,.4,.08,'highpass',.7);UKS.clang(900,.06)}
    dome.u.uOp.value=Math.max(0,dome.u.uOp.value-dt*3);rune.material.opacity=Math.max(0,rune.material.opacity-dt*2);return t-end.t<1||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
UK.sk.tank=[o=>UK.run(skTankZ(o)),(o,L,a)=>{const e=skTankX(o,a);if(e)UK.run(e)},o=>UK.run(skTankC(o)),null];
UK.skPre.tank=[null,()=>true,()=>true,null];

/* ================= Вбивця =================
   Z «Кривавий клинок»: the big blade flies wrapped in red light with a wide slash trail; every body it passes bursts with blood and a cut mark, at the end it dissolves into red mist
   X «Крок тіні»: he tears into shadow smoke, streaks along on crimson trails, cuts everyone on the path and steps out of a ring of smoke
   C «Кривава лють»: a burst of blood mist, red helices climb his body for the whole rage, a dark pool glows under his feet and every strike splashes blood */
function skAsZ(own){const pr=skNew(p=>p.spin&&p.pierce)[0];if(!pr)return null;skTag(pr,'asZ');const K=ukKit(),red=K.field(260,true),mist=K.field(160,false),tr=skTrail(K,0xa00a1c,true),tc=skTrail(K,0xff4050);let last={x:pr.x,z:pr.z,y:1},gone=null;const e={own,K,tag:'asZ',pos:()=>pr.mesh?pr.mesh.position:last};
  const h=skBone(own,'handR');if(h){skSparks(red,h.x,h.y,h.z,8,0xffffff,0xff3040,3,2,4)}UKS.burst(2600,900,.2,.12,'bandpass',1.5);
  e.hit=m=>{const y=gY(m.x,m.z)+1,d=Math.hypot(pr.vx,pr.vz)||1,ux=pr.vx/d,uz=pr.vz/d;skSparks(red,m.x,y,m.z,10,0xff8090,0xc01020,6,3);
    for(let i=0;i<6;i++)mist.spawn({x:m.x,y:y+rnd(-.3,.3),z:m.z,vx:ux*rnd(1,3)+rnd(-1,1),vz:uz*rnd(1,3)+rnd(-1,1),vy:rnd(0,1.5),g:3,drag:1.5,tile:0,s0:.35,s1:.9,a:.6,col:0x8a0a14,col2:0x3a0408,life:rnd(.5,.8),ground:false});
    fxDecal(m.x,m.z,1.6,UKT.claw(),0x6a0810,.7,Math.atan2(ux,uz),3);ukGround(m.x,m.z,.3,1.5,.25,0xff3040,.6,UKT.ring(),true);e.j.push({m,t:0,ux,uz});UKS.burst(3200,1400,.12,.1,'bandpass',2)};e.j=[];
  e.tick=dt=>{K.tick(dt);skStep(K,dt);const alive=projs.includes(pr);
    e.j=e.j.filter(o=>{o.t+=dt;if(o.t>.25||o.m.dead)return false;const k=o.t/.25;ukMob(o.m,.15*Math.sin(Math.PI*k),o.ux*.35*(1-k),o.uz*.35*(1-k));return true});
    if(alive&&pr.mesh){const p=pr.mesh.position;last={x:p.x,y:p.y,z:p.z};const d=Math.hypot(pr.vx,pr.vz)||1,px=-pr.vz/d,pz=pr.vx/d;SKV.set(p.x+px*.42,p.y,p.z+pz*.42);SKW.set(p.x-px*.42,p.y,p.z-pz*.42);tr.push(SKV,SKW);SKV.set(p.x+px*.1,p.y+.02,p.z+pz*.1);SKW.set(p.x-px*.1,p.y+.02,p.z-pz*.1);tc.push(SKV,SKW);
      for(let i=0;i<2;i++)red.spawn({x:p.x+rnd(-.2,.2),y:p.y+rnd(-.15,.15),z:p.z+rnd(-.2,.2),vx:rnd(-.5,.5),vy:rnd(-.2,.4),vz:rnd(-.5,.5),tile:2,s0:.55,s1:.1,a:.9,col:0xff6070,col2:0xa00818,life:.18,ground:false});return true}
    if(!gone){gone=1;for(let i=0;i<10;i++)mist.spawn({x:last.x,y:last.y,z:last.z,vx:rnd(-1.5,1.5),vy:rnd(-.2,1),vz:rnd(-1.5,1.5),drag:1.5,tile:5,s0:.4,s1:1.2,a:.4,col:0x6a0a14,col2:0x2a0408,life:rnd(.6,1),ground:false});skSparks(red,last.x,last.y,last.z,8,0xff8090,0xc01020,3,2,4)}
    return K.tick(0)>0||e.j.length>0};
  e.kill=()=>skKill(K);return e}
UK.tagHit.asZ=m=>{const e=skNear('asZ',m);if(e)e.hit(m)};
function skAsX(own,aim){const d=own.dash;if(!d)return null;d._uk='asX';const K=ukKit(),dark=K.field(260,false),red=K.field(200,true),ux=d.vx/36||aim.x,uz=d.vz/36||aim.z,ang=Math.atan2(ux,uz),sx=own.x,sz=own.z,gy0=gY(sx,sz);
  const tl=skTrail(K,0xff2a3a),tr=skTrail(K,0xb0102a);let end=null;const e={own,K,tag:'asX',pos:()=>own};e.j=[];
  for(let i=0;i<18;i++){const an=rnd(0,TAU),sp=rnd(1,4);dark.spawn({x:sx+Math.cos(an)*.3,y:gy0+rnd(.3,1.7),z:sz+Math.sin(an)*.3,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(0,1),drag:2,tile:5,s0:.5,s1:1.4,a:.55,col:0x1a0a14,col2:0x3a1a2a,life:rnd(.5,.9),ground:false})}
  ukGround(sx,sz,.4,2.2,.35,0x3a0a1a,.6,UKT.ring(),false);UKS.burst(600,4000,.25,.15,'bandpass',1.2);
  e.hit=m=>{const y=gY(m.x,m.z)+1;skSparks(red,m.x,y,m.z,10,0xffffff,0xff2a3a,6,3);fxDecal(m.x,m.z,1.5,UKT.claw(),0x5a0810,.6,ang+rnd(-.4,.4),2.5);for(let i=0;i<4;i++)dark.spawn({x:m.x,y:y+rnd(-.3,.3),z:m.z,vx:ux*rnd(1,3),vz:uz*rnd(1,3),vy:rnd(0,1),drag:2,tile:0,s0:.35,s1:.8,a:.55,col:0x8a0a14,col2:0x3a0408,life:.6,ground:false});e.j.push({m,t:0});UKS.burst(3400,1500,.1,.1,'bandpass',2)};
  e.tick=dt=>{K.tick(dt);skStep(K,dt);const t=e.t,gy=gY(own.x,own.z),on=!end&&own.dash===d&&t<.5;
    e.j=e.j.filter(o=>{o.t+=dt;if(o.t>.25||o.m.dead)return false;const k=o.t/.25;ukMob(o.m,.15*Math.sin(Math.PI*k),ux*.3*(1-k),uz*.3*(1-k));return true});
    if(on){const px=-uz,pz=ux;[['handR',tl,1],['handL',tr,-1]].forEach(([b,R,s])=>{const h=skBone(own,b);if(h){SKV.copy(h);SKW.set(h.x+px*s*.25,h.y-.15,h.z+pz*s*.25);R.push(SKV,SKW)}});
      for(let i=0;i<4;i++)dark.spawn({x:own.x+rnd(-.3,.3),y:gy+rnd(.3,1.8),z:own.z+rnd(-.3,.3),vx:-ux*rnd(.5,2),vz:-uz*rnd(.5,2),vy:rnd(-.2,.4),drag:2,tile:5,s0:.5,s1:1.1,a:.5,col:0x140810,col2:0x3a1a2a,life:rnd(.35,.6),ground:false});return true}
    if(!end){end={t};for(let i=0;i<16;i++){const an=i/16*TAU;dark.spawn({x:own.x+Math.cos(an)*.4,y:gy+rnd(.4,1.6),z:own.z+Math.sin(an)*.4,vx:Math.cos(an)*3,vz:Math.sin(an)*3,vy:rnd(0,.6),drag:2.2,tile:5,s0:.5,s1:1.3,a:.55,col:0x1a0a14,col2:0x3a1a2a,life:rnd(.5,.8),ground:false})}
      skSparks(red,own.x,gy+1,own.z,10,0xffffff,0xff2a3a,4,2,6);ukGround(own.x,own.z,.4,2,.3,0xff2a3a,.5,UKT.ring(),true);UKS.burst(4000,800,.2,.1,'bandpass',2)}
    return t-end.t<1||K.tick(0)>0||e.j.length>0};
  e.kill=()=>skKill(K);return e}
UK.tagHit.asX=m=>{const e=skNear('asX',m);if(e)e.hit(m)};
function skAsC(own){const K=ukKit(),red=K.field(200,true),mist=K.field(160,false),dur=(own.buff&&own.buff.frenzy)||6;
  const hx=[0,1].map(i=>K.ribbon({a0:i*Math.PI,turns:2.2,rho0:.85,rho1:.5,y0:.1,y1:2.3,w:.2,tilt:0,col:0xff2a3a,hi:0xffc0c8,hot:1.4,add:1,len:3.2,speed:2.4,near:.6,tail:1,ro:7}));
  const pool=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:UKT.glow(),color:0x5a0410,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,fog:false}));pool.renderOrder=3;K.grp.add(pool);
  ukBlast({x:own.x,z:own.z,r:1.8,smoke:mist,s0:0x4a0610,s1:0x8a0a1a,sa:.4,n:.5});skSparks(red,own.x,gY(own.x,own.z)+1.2,own.z,16,0xff8090,0xc01020,5,3);UKS.tone(200,80,.6,.06,'sawtooth');UKS.burst(500,2400,.4,.15,'bandpass',1);let end=null;const e={own,K,frz:1};
  e.splash=m=>{const y=gY(m.x,m.z)+1;skSparks(red,m.x,y,m.z,6,0xff8090,0xc01020,4,2);mist.spawn({x:m.x,y,z:m.z,vy:.5,drag:1,tile:0,s0:.4,s1:1,a:.5,col:0x8a0a14,col2:0x3a0408,life:.5,ground:false})};
  e.tick=dt=>{K.tick(dt);const t=e.t,gy=gY(own.x,own.z),on=!end&&t<dur&&!own.dead&&!(own===P&&!(own.buff&&own.buff.frenzy>0)),g=on?ukSm(t/.3):Math.max(0,1-(t-(end?end.t:t))/.4);
    hx.forEach((r,i)=>{r.m.position.set(own.x,gy,own.z);r.u.uCenter.value.set(own.x,gy,own.z);r.u.uA0.value=i*Math.PI+t*4;r.u.uOp.value=.9*g});
    pool.position.set(own.x,gy+.05,own.z);pool.scale.setScalar(1.5+.1*Math.sin(t*6));pool.material.opacity=.6*g;
    if(on){if(Math.random()<dt*10)red.spawn({x:own.x+rnd(-.5,.5),y:gy+rnd(.2,1.8),z:own.z+rnd(-.5,.5),vy:rnd(.4,1.2),follow:own,tile:2,s0:.2,s1:.05,a:1,col:0xff6070,col2:0xa00818,life:rnd(.5,.9),ground:false});return true}
    if(!end)end={t};return t-end.t<.5||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
/* the rage's blows: a splash of blood on every target (watching only, the hit keeps its own look) */
UK.mute((k,o,m)=>{if(k==='hit'&&o&&o.basic&&m&&typeof P!=='undefined'&&P&&P.cls==='assassin'&&P.buff&&P.buff.frenzy>0){const e=UK.fx.find(q=>q.frz&&q.own===P);if(e)e.splash(m)}return false});
UK.sk.assassin=[o=>{const e=skAsZ(o);if(e)UK.run(e)},(o,L,a)=>{const e=skAsX(o,a);if(e)UK.run(e)},o=>UK.run(skAsC(o)),null];
UK.skPre.assassin=[null,()=>true,()=>true,null];

/* ================= Лучниця =================
   Z «Віяло стріл»: a gust and leaves burst from the bow, every arrow trails a thin green streak, hits spark and shed leaves, arrows that find no one stick in the ground
   X «Пронизлива стріла»: the release throws a ring of wind and leaves and kicks dust from her feet; two green spirals wind round the arrow's path, every body it pierces is thrown back in a burst of light
   C «Танець вітру»: wind helices circle her, leaves orbit, a pale swirl follows on the ground and green streaks trail from her shoulders while she runs */
function skArZ(own,aim){const L=skNew(p=>!p.pierce&&!p.ally);if(!L.length)return null;const K=ukKit(),gl=K.field(240,true),leaf=K.field(140,false),dirt=K.field(120,false),sh=K.debris('shaft',20,hmMat('wood',0x6a5a3a)),tag='arZ';
  const A=L.map(pr=>{skTag(pr,tag);return {pr,R:skTrail(K,0x9aff70),last:null,hit:false}});const e={own,K,tag,pos:()=>own};
  const b=skBone(own,'handL')||{x:own.x,y:gY(own.x,own.z)+1.2,z:own.z},bx=b.x,by=b.y,bz=b.z,ang=Math.atan2(aim.x,aim.z);
  for(let i=0;i<14;i++){const an=ang+rnd(-.6,.6),sp=rnd(3,8);leaf.spawn({x:bx,y:by,z:bz,vx:Math.sin(an)*sp,vz:Math.cos(an)*sp,vy:rnd(0,1.5),g:1.5,drag:2,tile:1,s0:.25,s1:.2,a:.95,col:i%2?0x9ac050:0x5a8a30,rot:rnd(0,TAU),vrot:rnd(-8,8),life:rnd(.6,1),ground:false})}
  for(let i=0;i<10;i++){const an=ang+rnd(-.5,.5),sp=rnd(6,12);gl.spawn({x:bx,y:by,z:bz,vx:Math.sin(an)*sp,vz:Math.cos(an)*sp,vy:rnd(-.3,.3),drag:3,tile:7,rot:Math.PI/2-an,s0:.6,s1:.3,a:.8,col:0xd8ffb0,col2:0x6ad040,life:.25,ground:false})}
  UKS.tone(230,180,.22,.06,'triangle');UKS.whoosh(.3,.15,800,3200);
  e.hit=(m,o)=>{let best=null,bd=1e9;for(const q of A){if(q.hit||!q.pr.mesh)continue;const d=Math.hypot(q.pr.mesh.position.x-m.x,q.pr.mesh.position.z-m.z);if(d<bd){bd=d;best=q}}if(best)best.hit=true;
    const y=gY(m.x,m.z)+1.1;skSparks(gl,m.x,y,m.z,7,0xffffff,0x9aff70,4,2);for(let i=0;i<2;i++)leaf.spawn({x:m.x,y,z:m.z,vx:rnd(-2,2),vz:rnd(-2,2),vy:rnd(1,2.5),g:2,drag:1.5,tile:1,s0:.22,s1:.18,a:.95,col:0x9ac050,rot:rnd(0,TAU),vrot:rnd(-8,8),life:rnd(.7,1.1),ground:false});ukMob(m,.08,0,0)};
  e.tick=dt=>{K.tick(dt);skStep(K,dt);let live=0;
    for(const q of A){const pr=q.pr;if(projs.includes(pr)&&pr.mesh){live++;const p=pr.mesh.position,d=Math.hypot(pr.vx,pr.vz)||1,px=-pr.vz/d,pz=pr.vx/d;q.last={x:p.x,y:p.y,z:p.z,ux:pr.vx/d,uz:pr.vz/d};SKV.set(p.x+px*.06,p.y,p.z+pz*.06);SKW.set(p.x-px*.06,p.y,p.z-pz*.06);q.R.push(SKV,SKW)}
      else if(q.last){const l=q.last;q.last=null;if(!q.hit){const gy=gY(l.x,l.z);sh.spawn({x:l.x,y:gy+.25,z:l.z,rest:true,g:0,rx:.85,ry:Math.atan2(l.ux,l.uz),rz:0,s:1,life:2.5});for(let i=0;i<4;i++)dirt.spawn({x:l.x,y:gy+.1,z:l.z,vx:rnd(-1.5,1.5),vz:rnd(-1.5,1.5),vy:rnd(1,2.5),g:8,tile:0,s0:.25,s1:.6,a:.6,col:0x8a7a5a,life:.6})}}}
    return live>0||K.tick(0)>0};
  e.kill=()=>skKill(K);return e}
UK.tagHit.arZ=(m,o)=>{const e=skNear('arZ',m);if(e)e.hit(m,o)};
function skArX(own,aim){const pr=skNew(p=>p.pierce&&p.big)[0];if(!pr)return null;skTag(pr,'arX');const K=ukKit(),gl=K.field(280,true),leaf=K.field(160,false),dust=K.field(100,false),s1=skTrail(K,0x9aff70),s2=skTrail(K,0x40ff90);
  const b=skBone(own,'handL')||{x:own.x,y:gY(own.x,own.z)+1.2,z:own.z},ang=Math.atan2(aim.x,aim.z),gy0=gY(own.x,own.z);
  const ring=K.shell({shape:2,r0:.6,r1:.12,H:0,add:1,hot:1.2,col:0x9aff70,hi:0xffffff,bands:4,k:1,rise:0,speed:4,op:0,near:1,steep:0,ro:7,seg:40,rings:10});ring.m.position.set(b.x,b.y,b.z);ring.u.uCenter.value.set(b.x,b.y,b.z);ring.m.rotation.set(Math.PI/2,ang,0,'YXZ');
  for(let i=0;i<16;i++){const an=ang+rnd(-.9,.9),sp=rnd(3,9);leaf.spawn({x:b.x,y:b.y,z:b.z,vx:Math.sin(an)*sp,vz:Math.cos(an)*sp,vy:rnd(0,2),g:1.5,drag:2,tile:1,s0:.26,s1:.2,a:.95,col:i%2?0x9ac050:0x5a8a30,rot:rnd(0,TAU),vrot:rnd(-8,8),life:rnd(.6,1.1),ground:false})}
  for(let i=0;i<10;i++){const an=ang+Math.PI+rnd(-.8,.8),sp=rnd(1.5,4);dust.spawn({x:own.x,y:gy0+.15,z:own.z,vx:Math.sin(an)*sp,vz:Math.cos(an)*sp,vy:rnd(.2,.8),drag:2,tile:0,s0:.5,s1:1.3,a:.4,col:0xb8a888,life:rnd(.5,.8)})}
  UKS.boom(.5,150,60,.5);UKS.burst(4200,800,.35,.18,'bandpass',1.2);UKS.whoosh(.6,.15,300,2600);const e={own,K,tag:'arX',pos:()=>pr.mesh?pr.mesh.position:own};let ph=0,last=null,gone=0;e.j=[];
  e.hit=m=>{const y=gY(m.x,m.z)+1.1,d=Math.hypot(pr.vx,pr.vz)||1,ux=pr.vx/d,uz=pr.vz/d;skSparks(gl,m.x,y,m.z,14,0xffffff,0x9aff70,7,3);gl.spawn({x:m.x,y,z:m.z,tile:2,s0:2,s1:.3,a:1,col:0xe8ffd8,col2:0x6ad040,life:.2,ground:false});
    for(let i=0;i<4;i++)leaf.spawn({x:m.x,y,z:m.z,vx:ux*rnd(2,5)+rnd(-1,1),vz:uz*rnd(2,5)+rnd(-1,1),vy:rnd(1,3),g:2,drag:1.5,tile:1,s0:.24,s1:.2,a:.95,col:0x9ac050,rot:rnd(0,TAU),vrot:rnd(-8,8),life:rnd(.7,1.1),ground:false});
    ukGround(m.x,m.z,.3,1.8,.3,0xb0ffa0,.6,UKT.ring(),true);e.j.push({m,t:0,ux,uz});UKS.burst(1800,400,.15,.12,'lowpass',1)};
  e.tick=dt=>{K.tick(dt);skStep(K,dt);const k=Math.min(1,e.t/.3);ring.u.uR0.value=.6+2.2*k;ring.u.uOp.value=.9*(1-k);
    e.j=e.j.filter(o=>{o.t+=dt;if(o.t>.3||o.m.dead)return false;const q=o.t/.3;ukMob(o.m,.25*Math.sin(Math.PI*q),o.ux*.7*(1-q),o.uz*.7*(1-q));return true});
    if(projs.includes(pr)&&pr.mesh){const p=pr.mesh.position,d=Math.hypot(pr.vx,pr.vz)||1,ux=pr.vx/d,uz=pr.vz/d,px=-uz,pz=ux;last={x:p.x,y:p.y,z:p.z,ux,uz};ph+=dt*26;
      [[s1,0],[s2,Math.PI]].forEach(([R,o])=>{const c=Math.cos(ph+o)*.38,s=Math.sin(ph+o)*.38;SKV.set(p.x+px*c,p.y+s,p.z+pz*c);SKW.set(p.x+px*c*.8,p.y+s*.8,p.z+pz*c*.8);R.push(SKV,SKW)});
      for(let i=0;i<2;i++)gl.spawn({x:p.x+rnd(-.2,.2),y:p.y+rnd(-.2,.2),z:p.z+rnd(-.2,.2),vx:-ux*2,vz:-uz*2,tile:2,s0:.4,s1:.08,a:.9,col:0xd8ffb0,col2:0x40ff90,life:.25,ground:false});return true}
    if(last&&!gone){gone=1;for(let i=0;i<10;i++){const an=rnd(0,TAU);leaf.spawn({x:last.x,y:last.y,z:last.z,vx:Math.cos(an)*rnd(1,3),vz:Math.sin(an)*rnd(1,3),vy:rnd(0,1.5),g:1.2,drag:1.5,tile:1,s0:.22,s1:.18,a:.9,col:0x9ac050,rot:rnd(0,TAU),vrot:rnd(-6,6),life:rnd(.8,1.3),ground:false})}}
    return K.tick(0)>0||e.j.length>0||e.t<.4};
  e.kill=()=>skKill(K);return e}
UK.tagHit.arX=m=>{const e=skNear('arX',m);if(e)e.hit(m)};
function skArC(own){const K=ukKit(),leaf=K.field(160,false),gl=K.field(140,true),dur=(own.buff&&own.buff.evade)||3;
  const w=[0,1].map(i=>K.ribbon({a0:i*Math.PI,turns:1.1,rho0:1,rho1:.75,y0:.15,y1:1.9,w:.26,tilt:0,col:0xc8ffd0,hi:0xffffff,hot:1.2,add:1,len:2.2,speed:4,near:.6,tail:1,ro:7}));
  const sw=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:UKT.ring(),color:0xb0ffc0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,fog:false}));sw.renderOrder=4;K.grp.add(sw);
  const tl=skTrail(K,0x9aff70),tr=skTrail(K,0x9aff70);
  ukWave(own.x,own.z,1,5,.6,0xb8c8a0,.45);ukGround(own.x,own.z,.4,4,.4,0xb0ffc0,.6,UKT.ring(),true);for(let i=0;i<14;i++){const an=rnd(0,TAU),sp=rnd(2,5);leaf.spawn({x:own.x,y:gY(own.x,own.z)+rnd(.3,1.5),z:own.z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(.5,2),g:1.2,drag:1.5,tile:1,s0:.24,s1:.2,a:.95,col:i%2?0x9ac050:0x5a8a30,rot:rnd(0,TAU),vrot:rnd(-8,8),life:rnd(.7,1.2),ground:false})}
  UKS.whoosh(.6,.2,300,1800);let end=null,lx=own.x,lz=own.z;const e={own,K};
  e.tick=dt=>{K.tick(dt);skStep(K,dt);const t=e.t,gy=gY(own.x,own.z),on=!end&&t<dur&&!own.dead&&!(own===P&&!(own.buff&&own.buff.evade>0)),g=on?ukSm(t/.3):Math.max(0,1-(t-(end?end.t:t))/.4);
    w.forEach((r,i)=>{r.m.position.set(own.x,gy,own.z);r.u.uCenter.value.set(own.x,gy,own.z);r.u.uA0.value=i*Math.PI+t*6;r.u.uOp.value=.85*g});
    sw.position.set(own.x,gy+.06,own.z);sw.scale.setScalar(1.3);sw.rotation.y-=dt*3;sw.material.opacity=.5*g;
    if(on){if(Math.random()<dt*8){const an=rnd(0,TAU);leaf.spawn({x:own.x+Math.cos(an)*1,y:gy+rnd(.3,1.6),z:own.z+Math.sin(an)*1,orb:{x:own.x,z:own.z,w:4,k:4},follow:own,vy:rnd(-.2,.4),tile:1,s0:.22,s1:.18,a:.9,col:Math.random()<.5?0x9ac050:0x5a8a30,rot:rnd(0,TAU),vrot:rnd(-6,6),life:rnd(.6,1),ground:false})}
      const mv=Math.hypot(own.x-lx,own.z-lz);lx=own.x;lz=own.z;if(mv>dt*2){const f=own.mesh?own.mesh.rotation.y:0,px=Math.cos(f),pz=-Math.sin(f);[[tl,1],[tr,-1]].forEach(([R,s])=>{SKV.set(own.x+px*s*.32,gy+1.35,own.z+pz*s*.32);SKW.set(SKV.x,SKV.y-.18,SKV.z);R.push(SKV,SKW)})}
      if(Math.random()<dt*6)gl.spawn({x:own.x+rnd(-.5,.5),y:gy+rnd(.2,1.6),z:own.z+rnd(-.5,.5),vy:rnd(.3,.9),tile:6,s0:.2,s1:.05,a:1,col:0xffffff,col2:0x9aff70,life:.6,ground:false});return true}
    if(!end){end={t};for(let i=0;i<12;i++){const an=rnd(0,TAU),sp=rnd(1.5,4);leaf.spawn({x:own.x,y:gy+rnd(.4,1.6),z:own.z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(.5,1.8),g:1.2,drag:1.5,tile:1,s0:.22,s1:.18,a:.9,col:0x9ac050,rot:rnd(0,TAU),vrot:rnd(-6,6),life:rnd(.8,1.2),ground:false})}}
    return t-end.t<.5||K.tick(0)>0};
  e.kill=()=>skKill(K);return e}
UK.sk.archer=[(o,L,a)=>{const e=skArZ(o,a);if(e)UK.run(e)},(o,L,a)=>{const e=skArX(o,a);if(e)UK.run(e)},o=>UK.run(skArC(o)),null];
UK.skPre.archer=[null,null,()=>true,null];
