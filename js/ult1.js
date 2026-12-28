/* ult1.js — remastered ultimates: Танк «Удар щитом», Вбивця «Буря клинків», Лучниця «Шквал стріл», Маг «Вознесіння» + метеори.
   Built on ultkit.js. Visual only: the channels, timers, damage and areas stay exactly as they were. */
const U1V=new THREE.Vector3();
const u1Rad=(f,an,sp,o)=>f.spawn(Object.assign({vx:Math.cos(an)*sp,vz:Math.sin(an)*sp},o));

/* ================= Танк — «Удар щитом» =================
   gathering: golden motes stream into the shield, dust is pulled in, pebbles hop · rise: the shield glows inside a golden bubble, a whoosh
   impact: a golden dome of light, a dust torus rolling out, a dust dome, rocks and molten chunks thrown out, sparks, cracks that glow,
   the burning crater: a ring of flame tongues, embers and a smoke column for the 4 s the fire zone burns */
function u1TankSlam(own,L){const c=own.ch;if(!c||c.type!=='slam')return null;const K=ukKit(),R=6*SA(),gold=0xffc860;
  const motes=K.field(150,true),sparks=K.field(160,true),flames=K.field(200,true),dust=K.field(240,false),smoke=K.field(120,false);
  const rocks=K.debris('rock',30,hmMat('stone',0x8a7c66)),chunks=K.debris('chunk',14,hmMat('glow',0xff7a20,{e:0xff6a10,ei:2}));
  const bub=K.shell({shape:1,r0:1.25,H:1.25,add:1,fres:.85,col:0xffd27a,dust:0xffe6a0,hi:0xfff6d0,bands:5,k:1,rise:1.4,speed:2,op:0,near:1,steep:0,ro:6,seg:32,rings:12,growMin:.2});
  const bub2=K.shell({shape:1,r0:1.25,H:-1.25,add:1,fres:.85,col:0xffd27a,hi:0xfff6d0,bands:5,k:1,rise:1.4,speed:2,op:0,near:1,steep:0,ro:6,seg:32,rings:12,growMin:.2});
  let hit=null,woosh=0,down=0;const e={own,K};
  e.tick=dt=>{const ch=own.ch===c?c:null,ct=ch?ch.t:9;K.tick(dt);
    if(!hit){const gy=gY(own.x,own.z),sh=own.mesh&&own.mesh.userData.shield;if(sh){sh.getWorldPosition(U1V)}else U1V.set(own.x,gy+2,own.z);
      const k=ukSm(ct/.6);[bub,bub2].forEach(b=>{b.m.position.copy(U1V);b.u.uCenter.value.copy(U1V);b.u.uGrow.value=.3+.7*k;b.u.uOp.value=.75*k*(ch?1:0)});
      if(ch&&ct<.72){if(Math.random()<dt*110){const an=rnd(0,TAU),r=rnd(1.5,4.5);motes.spawn({x:own.x+Math.cos(an)*r,y:gy+rnd(.1,.6),z:own.z+Math.sin(an)*r,tile:2,s0:.28,s1:.1,a:.95,col:gold,col2:0xffffff,life:.7,home:{x:U1V.x,z:U1V.z,y:0},hy:U1V.y-gy,hs:11,hk:5,ground:false})}
        if(Math.random()<dt*60){const an=rnd(0,TAU),r=rnd(2,5);dust.spawn({x:own.x+Math.cos(an)*r,y:gy+.2,z:own.z+Math.sin(an)*r,vx:-Math.cos(an)*4,vz:-Math.sin(an)*4,drag:1.2,tile:0,s0:.7,s1:1.2,a:.32,col:0xbcae94,life:.6})}
        if(Math.random()<dt*14){const an=rnd(0,TAU),r=rnd(.8,3.5);rocks.spawn({x:own.x+Math.cos(an)*r,y:gy+.05,z:own.z+Math.sin(an)*r,vy:rnd(2,4),vx:rnd(-.5,.5),vz:rnd(-.5,.5),s:rnd(.35,.7),life:1})}
        if(!woosh&&ct>.16){woosh=1;UKS.whoosh(.45,.2,200,1000);UKS.tone(300,620,.45,.05,'triangle')}
        if(!down&&ct>.6){down=1;UKS.burst(1600,300,.16,.25,'bandpass',1.2);const a=own.mesh?own.mesh.rotation.y:0;ukGlow(own.x+Math.sin(a)*1.2,own.z+Math.cos(a)*1.2,R*.45,0xffc070,.5,.25,null,kk=>kk)}
        UK.light.ask(e,.1*k,0)}
      if(ch&&ch.hit)impact();else if(!ch){return e.t<.2}return true}
    /* after the slam */
    const t=e.t-hit.t,x=hit.x,z=hit.z,gy=gY(x,z),q=Math.min(1,t/.32);
    hit.dome.u.uGrow.value=q;hit.dome.u.uOp.value=1.15*(1-ukSm(t/.5));hit.dome.u.uR0.value=R*(.55+.6*q);
    const tq=1-Math.pow(1-Math.min(1,t/.8),2.4);hit.tor.u.uR0.value=1+R*1.25*tq;hit.tor.u.uR1.value=.45+.9*tq;hit.tor.u.uOp.value=.75*(1-ukSm((t-.25)/.6));
    
    const fz=ukSm(t/.35)*(1-ukSm((t-3.9)/.7)),fl=.85+.15*Math.sin(t*9)+.1*Math.sin(t*23);hit.fire.u.uOp.value=.38*fz*fl;
    if(fz>.05&&Math.random()<dt*70*fz){const an=rnd(0,TAU),r=3.3*SA()*Math.sqrt(Math.random());flames.spawn({x:x+Math.cos(an)*r,y:gy+.15,z:z+Math.sin(an)*r,vy:rnd(.8,1.8),up:2.2,vx:rnd(-.3,.3),vz:rnd(-.3,.3),tile:4,s0:rnd(.7,1.4),s1:.25,a:.9,col:0xffe08a,col2:0xff3a10,rot:rnd(-.25,.25),life:rnd(.35,.65),fin:.08,fout:.5,ground:false})}hit.fire.u.uH.value=1.1+.4*Math.sin(t*3.1);
    if(t<4.2){if(Math.random()<dt*16)smoke.spawn({x:x+rnd(-1.4,1.4),y:gy+.4,z:z+rnd(-1.4,1.4),vx:rnd(-.3,.3),vz:rnd(-.3,.3),up:1.5,drag:.5,tile:5,s0:1.1,s1:3.4,a:.3,col:0x2e2924,col2:0x6a625a,life:2.4,fin:.3,fout:.6,ground:false});
      if(Math.random()<dt*34){const an=rnd(0,TAU),r=rnd(.3,3.2*SA());sparks.spawn({x:x+Math.cos(an)*r,y:gy+.2,z:z+Math.sin(an)*r,vx:rnd(-.6,.6),vz:rnd(-.6,.6),vy:rnd(1,2.5),up:1.2,drag:.6,tile:2,s0:.2,s1:.06,a:.95,col:0xffb040,col2:0xff3a10,life:rnd(.8,1.5),ground:false})}}
    if(hit.snd)hit.snd.level(fz);if(t>4.3&&hit.snd){hit.snd.stop(1);hit.snd=null}
    UK.light.ask(e,.12*(1-ukSm((t-1)/2)),Math.max(0,1-t/.35));
    return t<5.2||K.tick(0)>0};
  function impact(){const x=hitPoint().x,z=hitPoint().z,gy=gY(x,z);hit={t:e.t,x,z};
    [bub,bub2].forEach(b=>b.u.uOp.value=0);
    hit.dome=K.shell({shape:1,r0:R,H:R*.5,add:1,fres:.85,col:0xffdc90,hi:0xffffff,bands:4,k:1,rise:2.5,speed:3,op:0,near:1,steep:0,grow:0,growMin:0,ro:6,seg:40,rings:12});
    hit.tor=K.shell({shape:2,r0:1,r1:.5,H:.45,col:0xcdbfa4,dust:0xcdbfa4,hi:0xece2cc,bands:3,k:1,rise:.5,speed:1.5,band:.38,op:0,near:.85,steep:0,ro:5,seg:48,rings:14});
    hit.fire=K.shell({shape:0,r0:3.3*SA(),r1:2.5*SA(),H:1.2,add:1,hot:1.6,col:0xff7a2a,dust:0xffe08a,dustH:.35,topc:0x6a1606,topH:.5,bands:5,k:1,rise:2.6,speed:2,band:.58,soft:.12,fil:.15,op:0,near:.6,steep:.9,ro:6,seg:48,rings:14});
    [hit.dome,hit.tor,hit.fire].forEach(s=>{s.m.position.set(x,gy,z);s.u.uCenter.value.set(x,gy,z)});
    for(let i=0;i<70;i++){const an=rnd(0,TAU);u1Rad(sparks,an,rnd(7,17),{x,y:gy+.4,z,vy:rnd(3,9),g:14,drag:1,tile:2,s0:.32,s1:.08,a:1,col:0xfff0b0,col2:0xff8a30,life:rnd(.5,.9)})}
    for(let i=0;i<54;i++){const an=rnd(0,TAU);u1Rad(dust,an,rnd(6,13),{x:x+Math.cos(an)*.8,y:gy+.3,z:z+Math.sin(an)*.8,vy:rnd(.4,2),drag:2.2,tile:0,s0:1,s1:2.8,a:.5,col:0xc4b79c,col2:0xa89880,life:rnd(1.1,1.7)})}
    ukBlast({x,z,r:R*.6,smoke:dust,s0:0xb8aa90,s1:0xd8ccb8,sa:.5,rise:.6,n:1.2});
    for(let i=0;i<28;i++){const an=rnd(0,TAU),sp=rnd(4,10);rocks.spawn({x:x+Math.cos(an)*.6,y:gy+.4,z:z+Math.sin(an)*.6,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(5,11),s:rnd(.6,1.7),life:rnd(2.6,3.8)})}
    for(let i=0;i<12;i++){const an=rnd(0,TAU),sp=rnd(3,7);chunks.spawn({x,y:gy+.5,z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(6,10),s:rnd(.5,.9),life:rnd(2,3)})}
    fxDecal(x,z,R*1.35,UKT.cracks(),0x1a1008,.85,rnd(0,TAU),6);ukGlow(x,z,R*.62,0xff6a20,.5,4.6,UKT.cracks(),k=>Math.min(1,k/.03)*(k<.55?1:Math.pow((1-k)/.45,1.5)));ukGlow(x,z,2.4,0xff9a40,.45,4.6,null,k=>Math.min(1,k/.03)*(1-k));
    ukWave(x,z,1,R*1.45,.85,0xd2c6ae,.65);ukGround(x,z,.5,R*1.15,.45,0xfff0c0,.7,UKT.ring(),true);ukGround(x,z,R*.3,R*1.05,.32,0xffe6a8,.85,UKT.rays(),true);
    mobs.forEach(m=>{if(m.dead||Math.hypot(m.x-x,m.z-z)>R)return;for(let k=0;k<4;k++)dust.spawn({x:m.x+rnd(-.4,.4),y:gY(m.x,m.z)+.3,z:m.z+rnd(-.4,.4),vx:(m.x-x)*.8,vz:(m.z-z)*.8,vy:rnd(.5,1.5),drag:2,tile:0,s0:.6,s1:1.4,a:.45,col:0xbcae94,life:.9})});
    UKS.boom(1.35);UKS.clang(380,.22);UKS.crackle(.6,.12);UKS.burst(240,60,1.1,.3,'lowpass',.7);hit.snd=UKS.loop([{type:'lowpass',f:520,q:.7,g:.11},{type:'bandpass',f:2600,q:3,g:.025}]);
    if(typeof TKM!=='undefined')TKM.slam=null}
  function hitPoint(){if(UK.lastImprint&&UK.frame-UK.lastImprint.f<=1)return UK.lastImprint;const a=own.mesh?own.mesh.rotation.y:0;return {x:own.x+Math.sin(a)*1.2,z:own.z+Math.cos(a)*1.2}}
  e.kill=()=>{if(hit&&hit.snd)hit.snd.stop(.4);K.kill()};
  if(typeof TKM!=='undefined'&&own===P)TKM.slam=null;return e}
{const _si=shieldImprint;shieldImprint=function(x,z,a){UK.lastImprint={x,z,f:UK.frame+1};return _si(x,z,a)}}
UK.chMute.add('slam');

/* ================= Вбивця — «Буря клинків» =================
   two daggers leave crimson blade trails; a low cyclone of dark mist and crimson streaks follows the daggers' radius; quick slashes cut the air;
   sparks fly off the blades; every hit tick: blood, a jolt, and red motes that fly back into her (the heal); claw marks on the ground */
function u1BladeStorm(own,L){const c=own.ch;if(!c||c.type!=='storm')return null;const K=ukKit();if(c.ring)c.ring.visible=false;
  const ctr={x:own.x,z:own.z,w:2.6,pull:0,k:2};const sparks=K.field(150,true),mist=K.field(170,false),blood=K.field(90,false),motes=K.field(90,true);
  const smoke=K.shell({shape:0,r0:4,r1:3.2,H:2.3,col:0x3a0e16,dust:0x1a0608,dustH:.5,hi:0xff5a6a,bands:4,k:1.2,rise:.4,speed:3,band:.4,twist:2,op:0,near:.4,steep:.35,ro:5});
  const red=K.shell({shape:0,r0:4,r1:3.6,H:2.1,col:0xb00a22,dust:0x6a0412,dustH:.4,hi:0xff5a6a,lit:0,bands:6,k:2,rise:.2,speed:4,band:.46,soft:.16,fil:.8,op:0,near:.45,steep:.25,ro:6});
  const tr=[0,1].map(()=>K.ribbon({turns:-.34,rho0:2,rho1:2,y0:1,y1:1,w:.6,tilt:Math.PI/2,col:0xff0418,hi:0xfff0f0,hot:1.5,len:3,speed:6,near:.85,add:1,tail:1,ro:8}));
  const sl=[0,1,2,3,4].map(()=>({r:K.ribbon({turns:.14,rho0:2,rho1:2,y0:1,y1:1.2,w:.55,tilt:.6,col:0xff3a50,hi:0xffffff,hot:1.3,len:2,speed:8,near:.9,add:1,ro:8}),t:9,T:.2}));
  const glow=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:UKT.glow(),color:0xff1030,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));glow.renderOrder=4;K.grp.add(glow);
  const snd=UKS.loop([{type:'bandpass',f:1900,q:3,g:.09},{type:'bandpass',f:700,q:1.4,g:.07}]);let lastTick=c.tick,slT=0,scT=.2,end=null;const e={own,K};
  e.tick=dt=>{const ch=own.ch===c?c:null;K.tick(dt,1.4);const gy=gY(own.x,own.z);ctr.x=own.x;ctr.z=own.z;
    if(ch){const k=Math.min(1,ch.t/ch.dur),r=1.5+4*Math.sin(Math.PI*k),rot=ch.g.rotation.y,a1=-rot,fade=ukSm(ch.t/.25);
      [smoke,red].forEach((s,i)=>{s.m.position.set(own.x,gy,own.z);s.u.uCenter.value.set(own.x,gy,own.z);s.u.uR0.value=r+.7;s.u.uR1.value=r*(i?.95:.8);s.u.uPh.value-=dt*(i?9:6);s.u.uOp.value=(i?.85:.7)*fade});
      tr.forEach((q,i)=>{q.m.position.set(own.x,gy+(own.y||0),own.z);q.u.uCenter.value.set(own.x,gy,own.z);q.u.uA0.value=a1+(i?Math.PI:0)+.34*TAU;q.u.uRho0.value=q.u.uRho1.value=r;q.u.uOp.value=1*fade});
      glow.position.set(own.x,gy+.1,own.z);glow.scale.set(r+1.2,1,r+1.2);glow.material.opacity=.28*fade;
      for(let s=0;s<2;s++){const an=a1+s*Math.PI,px=own.x+Math.cos(an)*r,pz=own.z+Math.sin(an)*r;if(Math.random()<dt*70){const ta=an-Math.PI/2;sparks.spawn({x:px,y:gy+1+(own.y||0),z:pz,vx:Math.cos(ta)*rnd(4,8)+rnd(-1,1),vz:Math.sin(ta)*rnd(4,8)+rnd(-1,1),vy:rnd(-.5,2),g:6,drag:2,tile:2,s0:.24,s1:.06,a:1,col:0xff6070,col2:0xff1020,life:.35,ground:false})}}
      if(Math.random()<dt*50){const an=rnd(0,TAU),rr=rnd(.5,r+.8);mist.spawn({x:own.x+Math.cos(an)*rr,y:gy+rnd(.2,.8),z:own.z+Math.sin(an)*rr,orb:ctr,tile:0,s0:1,s1:2.1,a:.3,col:0x3a0a12,col2:0x1a0608,life:1.1})}
      slT-=dt;if(slT<=0){slT=rnd(.08,.16);const S=sl.find(q=>q.t>=q.T);if(S){S.t=0;S.T=rnd(.16,.24);const rr=rnd(1.4,r+.6),y0=rnd(.4,1.8);S.r.u.uA0.value=rnd(0,TAU);S.r.u.uTurns.value=rnd(.1,.18)*(Math.random()<.5?1:-1);S.r.u.uRho0.value=rr;S.r.u.uRho1.value=rr*rnd(.85,1.1);S.r.u.uY0.value=y0;S.r.u.uY1.value=y0+rnd(-.6,.6);S.r.u.uTilt.value=rnd(0,1.3)}}
      sl.forEach(S=>{S.t+=dt;S.r.m.position.set(own.x,gy,own.z);S.r.u.uCenter.value.set(own.x,gy,own.z);const q=S.t/S.T;S.r.u.uOp.value=q<1?Math.sin(q*Math.PI)*1.1:0;S.r.u.uPh.value=-q*.8});
      scT-=dt;if(scT<=0){scT=.35;const an=rnd(0,TAU),rr=rnd(.5,r);fxDecal(own.x+Math.cos(an)*rr,own.z+Math.sin(an)*rr,rnd(1.3,1.9),UKT.claw(),0x3a0008,.55,rnd(0,TAU),2.6)}
      if(ch.tick>lastTick+.05){const R=r+.8;UKS.tone(rnd(2400,2800),2100,.12,.045,'triangle');mobs.forEach(m=>{if(m.dead||Math.hypot(m.x-own.x,m.z-own.z)>R)return;const my=gY(m.x,m.z),ta=Math.atan2(m.z-own.z,m.x-own.x)+Math.PI/2;
          for(let q=0;q<4;q++)blood.spawn({x:m.x,y:my+rnd(.7,1.3),z:m.z,vx:Math.cos(ta)*rnd(2,5)+rnd(-1,1),vz:Math.sin(ta)*rnd(2,5)+rnd(-1,1),vy:rnd(1,3),g:14,tile:2,s0:.16,s1:.1,a:.95,col:0x8a0010,col2:0x4a0008,life:.7});
          for(let q=0;q<2;q++)motes.spawn({x:m.x,y:my+1.1,z:m.z,vy:rnd(2,4),vx:rnd(-2,2),vz:rnd(-2,2),home:own,hs:10,hk:3.5,tile:2,s0:.28,s1:.14,a:1,col:0xff3a50,col2:0xffd0d8,life:1.4,ground:false});
          ukMob(m,0,Math.cos(ta)*.12,Math.sin(ta)*.12)})}
      lastTick=ch.tick;if(snd)snd.level(fade*(.55+.45*Math.abs(Math.sin(ch.t*11))));return true}
    /* the end: the daggers curl back with a last crescent, the mist is thrown out */
    if(!end){end={t:e.t};if(snd)snd.stop(.5);UKS.whoosh(.35,.22,600,2600);UKS.tone(2900,1800,.3,.06,'triangle');const fin=K.ribbon({turns:1,rho0:1.2,rho1:1.2,y0:1,y1:1,w:1.2,tilt:Math.PI/2,col:0xff2a44,hi:0xffffff,hot:1.4,len:4,speed:8,near:.9,add:1,ro:8});end.fin=fin;
      mist.parts.forEach(p=>{p.orb=null;const an=Math.atan2(p.z-own.z,p.x-own.x);p.vx=Math.cos(an)*6;p.vz=Math.sin(an)*6;p.drag=2;p.life=Math.min(p.life,p.age+.8)})}
    const t=e.t-end.t,f=Math.max(0,1-t/.4);[smoke,red].forEach(s=>s.u.uOp.value*=Math.max(0,1-dt*6));tr.forEach(q=>q.u.uOp.value=0);sl.forEach(S=>S.r.u.uOp.value=0);glow.material.opacity=.28*f;
    end.fin.m.position.set(own.x,gy,own.z);end.fin.u.uCenter.value.set(own.x,gy,own.z);end.fin.u.uRho0.value=end.fin.u.uRho1.value=1.2+t*9;end.fin.u.uOp.value=1.2*f;end.fin.u.uPh.value=-t*6;
    return t<.5||K.tick(0)>0};
  e.kill=()=>{if(snd)snd.stop(.3);K.kill()};return e}
UK.chMute.add('storm');UK.mute((k,o)=>k==='area'&&o&&o.heal===.12&&o.col==='#ff9090');

/* ================= Лучниця — «Шквал стріл» =================
   a turning green-gold sigil under her feet and a gust round her; the bow hand glows; every barrage arrow leaves a light trail;
   where an arrow lands, dust and grass fly, gold sparks, and the arrow stays stuck in the ground for a while; a chosen target gets a turning mark */
function u1Barrage(own,L){const c=own.ch;if(!c||c.type!=='barrage')return null;const K=ukKit();
  const trail=K.field(260,true),dirt=K.field(140,false),stuck=K.debris('shaft',40,hmMat('wood',0x6a4c2c));
  const sig=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:UKT.rune(),color:0x9dffb0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));sig.renderOrder=4;K.grp.add(sig);
  const mark=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:UKT.rune(),color:0xffc060,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));mark.renderOrder=4;K.grp.add(mark);
  const gust=K.ribbon({turns:1.2,rho0:2.2,rho1:1.2,y0:.2,y1:2.6,w:1.3,tilt:.8,col:0xe0f4e4,hi:0xffffff,len:6,speed:3,near:.4,ro:7});
  const tags=new Map();let n=0;const e={own,K};
  ukWave(own.x,own.z,.5,4,.6,0xdce8dc,.5);UKS.tone(520,1040,.35,.08,'triangle');UKS.whoosh(.4,.18,400,1600);
  e.tick=dt=>{const ch=own.ch===c?c:null;K.tick(dt);const gy=gY(own.x,own.z),f=ch?ukSm(ch.t/.3):Math.max(0,1-(e.t-(e.endT??=e.t))/.5);
    sig.position.set(own.x,gy+.1,own.z);sig.rotation.y+=dt*1.6;sig.scale.set(2.4,1,2.4);sig.material.opacity=.75*f;
    gust.m.position.set(own.x,gy,own.z);gust.u.uCenter.value.set(own.x,gy,own.z);gust.u.uPh.value+=dt*5;gust.u.uOp.value=.5*f;
    const tg=ch&&ch.target&&!ch.target.dead?ch.target:null;if(tg){mark.position.set(tg.x,gY(tg.x,tg.z)+.12,tg.z);mark.rotation.y-=dt*3;const s=(tg.r||.6)*2.4;mark.scale.set(s,1,s);mark.material.opacity=.9*f}else mark.material.opacity*=Math.max(0,1-dt*8);
    if(ch){const u=own.mesh&&own.mesh.userData,h=u&&(u.handL||u.weapon);if(h&&Math.random()<dt*45){h.getWorldPosition(U1V);trail.spawn({x:U1V.x+rnd(-.15,.15),y:U1V.y+rnd(-.15,.15),z:U1V.z+rnd(-.15,.15),vy:rnd(.3,1),tile:2,s0:.3,s1:.05,a:.9,col:0xc8ffd0,col2:0x5aff80,life:.35,ground:false})}
      for(const pr of projs){if(pr.from!=='p'||pr.critc!==.35||tags.has(pr))continue;tags.set(pr,{x:pr.x,z:pr.z,y:gY(pr.x,pr.z)+(pr.h||1.2),vx:pr.vx,vz:pr.vz,hit:pr.hit});if((n++)%2===0)UKS.tone(rnd(900,1250),320,.07,.035,'triangle');
        for(let q=0;q<3;q++)trail.spawn({x:pr.x,y:gY(pr.x,pr.z)+(pr.h||1.2),z:pr.z,vx:pr.vx*.05+rnd(-1.5,1.5),vy:rnd(-.5,1.5),vz:pr.vz*.05+rnd(-1.5,1.5),drag:3,tile:2,s0:.4,s1:.05,a:1,col:0xf0ffe0,col2:0x7aff90,life:.2,ground:false})}}
    for(const [pr,s] of tags){if(projs.includes(pr)){s.x=pr.x;s.z=pr.z;s.y=pr.mesh?pr.mesh.position.y:s.y;s.vx=pr.vx;s.vz=pr.vz;for(let q=0;q<2;q++)trail.spawn({x:s.x-s.vx*dt*q*.5,y:s.y,z:s.z-s.vz*dt*q*.5,tile:2,s0:.36,s1:.04,a:.9,col:0xf4ffe8,col2:0x40e070,life:.24,ground:false});continue}
      tags.delete(pr);const gy2=gY(s.x,s.z),hd=Math.atan2(s.vx,s.vz);if(s.hit)for(const m of s.hit)if(!m.dead)ukMob(m,0,s.vx*.006,s.vz*.006);for(let q=0;q<4;q++)dirt.spawn({x:s.x,y:gy2+.2,z:s.z,vx:rnd(-2,2)-s.vx*.04,vz:rnd(-2,2)-s.vz*.04,vy:rnd(1.5,3.5),g:9,drag:1,tile:q?0:1,s0:q?.45:.22,s1:q?.9:.22,a:q?.4:.95,col:q?0xb0a080:0x7aa04a,life:.6});
      for(let q=0;q<5;q++)trail.spawn({x:s.x,y:gy2+.4,z:s.z,vx:rnd(-3,3),vz:rnd(-3,3),vy:rnd(1,4),g:10,drag:1,tile:2,s0:.22,s1:.06,a:1,col:0xfff0a0,col2:0xffa020,life:.35});
      if(Math.random()<.6)stuck.spawn({x:s.x,y:gy2+.25,z:s.z,g:0,ground:false,rest:1,rx:.85+rnd(-.15,.15),ry:hd,rz:0,sx:0,sy:0,sz:0,s:1,life:rnd(2.5,3.5)})}
    if(!ch&&e.t>.2&&!e.ended){e.ended=1;ukWave(own.x,own.z,.6,3.2,.45,0xc8f0d0,.4)}
    return !!ch||f>0||K.tick(0)>0};
  e.kill=()=>K.kill();return e}

/* ================= Маг — «Вознесіння» і метеори =================
   a column of violet light lifts him, a big rune circle turns under him (gold inside), a sphere of light holds him, motes rise and circle;
   each meteor is a comet of fire that strikes with a fire dome, a smoke cloud, a rolling smoke ring, rocks, embers, cracks that glow */
function u1Ascend(own){const K=ukKit(),dur=own.buff.asc||6;const motes=K.field(220,true);UK.ascOn=(UK.ascOn||0)+1;
  const col=K.shell({shape:0,r0:1.9,r1:.95,H:3.2,add:1,fres:.55,hot:.8,col:0xb070ff,dust:0xffd090,dustH:.3,hi:0xffffff,bands:7,k:2,rise:2.4,speed:2.5,band:.5,soft:.14,op:0,near:.7,steep:.2,ro:6});
  const sw=K.shell({shape:0,r0:2.6,r1:1.4,H:4.4,add:1,fres:.5,col:0x8a50ff,hi:0xe0c8ff,bands:8,k:2.5,rise:1.5,speed:3,band:.55,fil:.6,op:0,near:.6,steep:.25,twist:-2,ro:6});
  const sp=[1,-1].map(sg=>K.shell({shape:1,r0:1.5,H:1.6*sg,add:1,fres:.9,col:0xd8b0ff,hi:0xffffff,bands:5,k:1,rise:1,speed:2,op:0,near:1,steep:0,ro:7,seg:32,rings:12}));
  const ring=(map,c)=>{const m=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map,color:c,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.renderOrder=4;K.grp.add(m);return m};
  const r1=ring(UKT.rune(),0xb880ff),r2=ring(UKT.rune(),0xffc070),gl=ring(UKT.glow(),0x9a60ff);
  const snd=UKS.loop([{type:'bandpass',f:620,q:9,g:.05},{type:'bandpass',f:930,q:9,g:.035}],{f:110,g:.05});UKS.tone(220,440,.9,.1,'sine');UKS.tone(330,660,.9,.07,'triangle');UKS.whoosh(.8,.16,200,1200);
  ukGround(own.x,own.z,.5,5,.7,0xc090ff,.6,UKT.ring(),true);
  const e={own,K};let fin=null;
  e.tick=dt=>{K.tick(dt);const on=own.buff&&own.buff.asc>0&&!own.dead,gy=gY(own.x,own.z),y=own.y||0;if(own.ascRing)own.ascRing.visible=false;
    const f=on?ukSm(e.t/.5):0;if(!on&&!fin){fin={t:e.t};UK.ascOn=Math.max(0,(UK.ascOn||1)-1);if(snd)snd.stop(1);UKS.tone(660,220,.8,.07,'sine');ukGround(own.x,own.z,.6,4.5,.6,0xc090ff,.55,UKT.ring(),true)}
    const g=fin?Math.max(0,1-(e.t-fin.t)/.6):f;
    [col,sw].forEach((s,i)=>{s.m.position.set(own.x,gy,own.z);s.u.uCenter.value.set(own.x,gy,own.z);s.u.uH.value=Math.max(.5,y+(i?1.4:.2));s.u.uOp.value=(i?.3:.42)*g*(.9+.1*Math.sin(e.t*5))});
    sp.forEach(s=>{s.m.position.set(own.x,gy+y+1.15,own.z);s.u.uCenter.value.copy(s.m.position);s.u.uOp.value=.26*g*(.85+.15*Math.sin(e.t*3))});
    [[r1,2.8,1.2],[r2,1.5,-1.9],[gl,3.4,0]].forEach(([m,s,w],i)=>{m.position.set(own.x,gy+.1+i*.01,own.z);m.rotation.y+=dt*w;m.scale.set(s,1,s);m.material.opacity=(i===2?.35:.8)*g});
    if(g>0){if(Math.random()<dt*60){const an=rnd(0,TAU),r=rnd(.4,2.6);motes.spawn({x:own.x+Math.cos(an)*r,y:gy+.15,z:own.z+Math.sin(an)*r,up:2,vy:rnd(1,3),tile:2,s0:.22,s1:.08,a:.95,col:Math.random()<.6?0xc090ff:0xffc070,col2:0xffffff,life:rnd(.9,1.4),ground:false,orb:{x:own.x,z:own.z,w:1.4,k:1}})}
      if(Math.random()<dt*14){const an=rnd(0,TAU);motes.spawn({x:own.x+Math.cos(an)*1.3,y:gy+y+rnd(.6,1.8),z:own.z+Math.sin(an)*1.3,tile:2,s0:.3,s1:.3,a:.9,col:0xffe0a0,col2:0xffffff,life:1.2,ground:false,orb:{x:own.x,z:own.z,w:2.4,k:6}})}
      if(snd)snd.level(g)}
    return !fin||e.t-fin.t<.7||K.tick(0)>0};
  e.kill=()=>{if(!fin)UK.ascOn=Math.max(0,(UK.ascOn||1)-1);if(snd)snd.stop(.3);K.kill()};return e}
/* a meteor: a fireball falling on the same path as the mechanics' timer, then the strike */
function u1Meteor(x,z,r,T){const K=ukKit(),base=gY(x,z),sx=x+7,sz=z-7,sy=base+28;const fire=K.field(230,true),smoke=K.field(200,false),rocks=K.debris('rock',16,hmMat('stone',0x5a4a3a)),chunks=K.debris('chunk',10,hmMat('glow',0xff7a20,{e:0xff6a10,ei:2}));
  const ball=[1,-1].map(sg=>K.shell({shape:1,r0:1,H:sg,add:1,fres:.3,hot:2,col:0xff7a20,dust:0xffe890,dustH:.6,hi:0xffffff,bands:4,k:1,rise:3,speed:4,band:.3,op:0,near:1,steep:0,ro:7,seg:28,rings:10}));
  let hit=null;const e={K};UKS.burst(300,1400,T,.12,'bandpass',1);
  e.tick=dt=>{K.tick(dt);if(!hit){const k=Math.min(1,e.t/T),kk=k*k,px=lerp(sx,x,kk),py=lerp(sy,base+.6,kk),pz=lerp(sz,z,kk);ball.forEach(b=>{b.m.position.set(px,py,pz);b.u.uCenter.value.set(px,py,pz);b.u.uOp.value=.9;b.u.uGrow.value=1});
      for(let i=0;i<5;i++)fire.spawn({x:px+rnd(-.5,.5),y:py+rnd(-.5,.5),z:pz+rnd(-.5,.5),vx:rnd(-.5,.5),vy:rnd(0,1),vz:rnd(-.5,.5),tile:2,s0:rnd(.8,1.4),s1:.2,a:.85,col:0xffc060,col2:0xff3a10,life:rnd(.25,.45),ground:false});
      if(Math.random()<.7)smoke.spawn({x:px,y:py+.5,z:pz,tile:0,s0:1,s1:2.4,a:.45,col:0x3a2a20,col2:0x6a5a50,life:.9,drag:1,ground:false});
      if(e.t>=T){hit={t:e.t};strike()}return true}
    const t=e.t-hit.t;ball.forEach(b=>b.u.uOp.value=0);hit.dome.u.uGrow.value=Math.min(1,t/.16);hit.dome.u.uOp.value=1.1*(1-ukSm(t/.24));
    const q=1-Math.pow(1-Math.min(1,t/.9),2.2);hit.tor.u.uR0.value=.8+r*1.4*q;hit.tor.u.uR1.value=.4+.8*q;hit.tor.u.uOp.value=.7*(1-ukSm((t-.3)/.6));
    if(t<1.8&&Math.random()<dt*24){const an=rnd(0,TAU),rr=rnd(.2,r*.8);fire.spawn({x:x+Math.cos(an)*rr,y:base+.2,z:z+Math.sin(an)*rr,up:1.6,vy:rnd(.5,2),tile:2,s0:.2,s1:.06,a:1,col:0xffb040,col2:0xff3010,life:rnd(.7,1.2),ground:false})}
    UK.light.ask(e,0,Math.max(0,1-t/.3)*.8);return t<3||K.tick(0)>0};
  function strike(){hit.dome=K.shell({shape:1,r0:r*1.1,H:r*.75,add:1,hot:1.5,fres:.7,col:0xff8a30,dust:0xffe8a0,dustH:.4,topc:0xff4a10,topH:.6,hi:0xffffff,bands:4,k:1,rise:3,speed:3,band:.3,op:0,near:1,steep:0,grow:0,growMin:0,ro:6,seg:36,rings:12});
    hit.tor=K.shell({shape:2,r0:1,r1:.4,H:.5,col:0x6a5a4a,hi:0xa89a88,bands:3,k:1,rise:.6,speed:1.5,band:.38,op:0,near:.85,steep:0,ro:5,seg:44,rings:12});
    [hit.dome,hit.tor].forEach(s=>{s.m.position.set(x,base,z);s.u.uCenter.value.set(x,base,z)});
    for(let i=0;i<48;i++){const an=rnd(0,TAU);u1Rad(fire,an,rnd(5,13),{x,y:base+.5,z,vy:rnd(3,9),g:12,drag:1,tile:2,s0:.34,s1:.08,a:1,col:0xfff0b0,col2:0xff5a10,life:rnd(.5,.9)})}
    ukBlast({x,z,r:r*1.1,fire,smoke,n:1.1});
    for(let i=0;i<14;i++){const an=rnd(0,TAU),s=rnd(3,8);rocks.spawn({x,y:base+.4,z,vx:Math.cos(an)*s,vz:Math.sin(an)*s,vy:rnd(5,10),s:rnd(.5,1.3),life:rnd(2,3)})}
    for(let i=0;i<8;i++){const an=rnd(0,TAU),s=rnd(2,6);chunks.spawn({x,y:base+.4,z,vx:Math.cos(an)*s,vz:Math.sin(an)*s,vy:rnd(5,9),s:rnd(.5,.8),life:rnd(1.5,2.5)})}
    fxDecal(x,z,r*1.5,UKT.cracks(),0x140c06,.5,rnd(0,TAU),5);fxDecal(x,z,r*1.7,UKT.scorch(),0x100804,.8,rnd(0,TAU),5);ukGlow(x,z,r*1.1,0xff6a20,.9,2.6,UKT.cracks(),k=>Math.min(1,k/.03)*Math.pow(1-k,1.3));ukGlow(x,z,r*.9,0xffa040,.9,1.8);
    ukWave(x,z,.6,r*2.1,.7,0xc8b8a0,.6);UKS.boom(1.1);UKS.crackle(.5,.1);UKS.burst(2200,400,.7,.14,'bandpass',.8);if(ukNear(x,z))shake(.24)}
  e.kill=()=>K.kill();return e}
{const _mt=meteor;meteor=function(x,z){UK._met=P;try{return _mt(x,z)}finally{UK._met=null}}}
{const _mf=meteorFx;meteorFx=function(x,z,r,T){if(UK._met&&UK._met.cls==='mage'){teleFxP(x,z,r,T,0xff8030);UK.run(u1Meteor(x,z,r,T));return}return _mf(x,z,r,T)}}
UK.mute((k,o)=>k==='area'&&o&&o.col==='#ffb060'&&o.big&&o.nocrit);

UK.mute((k,o)=>k==='hit'&&o&&o.critc===.35&&!o.ally);
/* ---- casts ---- */
UK.cast.tank=(i,own,L)=>{if(i===3){const e=u1TankSlam(own,L);if(e)UK.run(e)}};
UK.cast.assassin=(i,own,L)=>{if(i===3){const e=u1BladeStorm(own,L);if(e)UK.run(e)}};
UK.cast.archer=(i,own,L)=>{if(i===3){const e=u1Barrage(own,L);if(e)UK.run(e)}};
UK.cast.mage=(i,own,L)=>{if(i===3&&own.buff&&own.buff.asc>0)UK.run(u1Ascend(own))};
