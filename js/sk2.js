/* sk2.js — remastered Z / X / C skills: Маг, Некромант, Громовержець.
   Built on ultkit.js and sk1.js. Visual only: damage, ranges, timings, zones, summons and cooldowns stay as they were. */
/* a horizontal energy cylinder along a direction: a funnel shell laid on its side */
function skTube(K,o){const s=K.shell(Object.assign({shape:0,steep:0,near:1,ro:7},o));s.m.rotation.order='YXZ';return s}
function skLay(s,x,y,z,ang){s.m.position.set(x,y,z);s.u.uCenter.value.set(x,y,z);s.m.rotation.set(Math.PI/2,ang,0)}

/* ================= Маг =================
   Z «Вогняна куля»: a living fireball (two layers of flame) flies the arc with fire and smoke behind; the blast rolls fire and smoke out, throws embers and stones and scorches the ground, which keeps burning
   X «Промінь»: a swirling cylinder of fire with a white-hot core, a charged orb at the staff, a splash of sparks and scorch where it ends, burning flecks on every enemy it holds
   C «Подих дракона»: a real torrent of flame tongues pours into the cone, smoke rolls off its far end, the ground under it blackens and embers stay */
function skMageZ(own,aim){const F=fx.slice(UK._fl||0).find(f=>f.life===.6&&f.obj&&f.obj.isGroup);if(!F)return null;const orb=F.obj,K=ukKit(),fire=K.field(320,true),smoke=K.field(220,false),deb=K.debris('rock',24,hmMat('stone',0x6a5a48)),T=.6;
  const dist=clamp(aim.d||6,2,11),tx=own.x+aim.x*dist,tz=own.z+aim.z*dist,ty=gY(tx,tz);
  const ball=[1,-1].map(sg=>K.shell({shape:1,r0:.62,H:.62*sg,add:1,fres:.35,hot:1.8,col:0xff7a20,dust:0xffd060,dustH:.5,hi:0xffffff,bands:5,k:2,rise:4,speed:6,band:.42,fil:.6,op:0,near:1,steep:0,ro:7,seg:24,rings:10}));
  let hit=null,zone=null,mf=false;const e={own,K};
  e.muteNow=dt=>!hit&&e.t+dt>=T-1e-4&&(mf=true);
  e.tick=dt=>{K.tick(dt);const t=e.t;
    if(!hit){orb.visible=false;const p=orb.position;ball.forEach(b=>{b.m.position.copy(p);b.u.uCenter.value.copy(p);b.u.uOp.value=ukSm(t/.08);b.u.uPh.value+=dt*5});
      for(let i=0;i<4;i++)fire.spawn({x:p.x+rnd(-.25,.25),y:p.y+rnd(-.2,.2),z:p.z+rnd(-.25,.25),vy:rnd(.5,1.5),tile:i%2?4:2,s0:rnd(.6,1),s1:.15,a:.9,col:0xffd070,col2:0xff3a08,rot:rnd(-.4,.4),life:rnd(.2,.32),ground:false});
      smoke.spawn({x:p.x,y:p.y+.2,z:p.z,vy:.6,drag:1,tile:5,s0:.4,s1:1.2,a:.35,col:0x3a2a22,col2:0x6a5a50,life:.8,ground:false});
      if(t>=T-1e-4){hit={t};blast()}return true}
    const h=t-hit.t;if(zone){const Z=zone;if(h<3){if(Math.random()<dt*30){const an=rnd(0,TAU),r=Math.sqrt(Math.random())*Z.r;fire.spawn({x:tx+Math.cos(an)*r,y:ty+.1,z:tz+Math.sin(an)*r,vy:rnd(1.2,2.4),tile:4,s0:rnd(.5,.9),s1:.12,a:.85,col:0xffc050,col2:0xff3a08,rot:rnd(-.3,.3),life:rnd(.35,.6),ground:false})}
        if(Math.random()<dt*4)smoke.spawn({x:tx+rnd(-2,2),y:ty+.6,z:tz+rnd(-2,2),vy:1,up:.4,drag:.8,tile:5,s0:.8,s1:2,a:.25,col:0x2a1a14,col2:0x5a4a44,life:1.6,ground:false})}}
    if(hit.ring){const q=Math.min(1,h/.5);hit.ring.u.uR0.value=1+3.4*(1-Math.pow(1-q,2));hit.ring.u.uOp.value=.6*(1-ukSm((h-.15)/.4));hit.dome.u.uGrow.value=Math.min(1,h/.1);hit.dome.u.uOp.value=.75*(1-ukSm(h/.18))}
    UK.light.ask(e,0,Math.max(0,.7*(1-h/.3)),0x8a4a20);return h<3.4||K.tick(0)>0};
  function blast(){ball.forEach(b=>b.u.uOp.value=0);
    hit.dome=K.shell({shape:1,r0:3.3,H:2,add:1,fres:1,col:0xffc060,hi:0xffffff,bands:4,k:1,rise:3,speed:3,op:0,near:1,steep:0,grow:0,growMin:0,ro:6,seg:32,rings:10});
    hit.ring=K.shell({shape:2,r0:1,r1:.45,H:.45,col:0x6a5040,dust:0x6a5040,hi:0x9a8a78,bands:3,k:2,rise:.5,speed:1.5,band:.42,soft:.3,op:0,near:.85,steep:0,ro:5,seg:40,rings:12});
    [hit.dome,hit.ring].forEach(s=>{s.m.position.set(tx,ty,tz);s.u.uCenter.value.set(tx,ty,tz)});
    ukBlast({x:tx,z:tz,r:3,fire,smoke,n:1,s0:0x2a1a14,s1:0x6a5a50,sa:.55});
    for(let i=0;i<10;i++){const an=rnd(0,TAU),sp=rnd(3,8);deb.spawn({x:tx,y:ty+.4,z:tz,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(4,8),s:rnd(.3,.7),life:rnd(1.5,2.4)})}
    for(let i=0;i<26;i++){const an=rnd(0,TAU),sp=rnd(5,12);fire.spawn({x:tx,y:ty+.5,z:tz,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(2,7),g:12,drag:1,tile:2,s0:.3,s1:.06,a:1,col:0xfff0b0,col2:0xff6a20,life:rnd(.5,.9)})}
    fxDecal(tx,tz,5.5,UKT.scorch(),0x120804,.8,rnd(0,TAU),6);ukGlow(tx,tz,3,0xff6a20,.75,3.2,UKT.cracks(),k=>Math.min(1,k/.03)*(k<.8?1:(1-k)/.2));ukGlow(tx,tz,2.2,0xffa040,.5,2);ukWave(tx,tz,1,6,.7,0x6a5040,.55);
    UKS.boom(1.1,90,30,1.2);UKS.crackle(.8,.13);if(ukNear(tx,tz))shake(.22);zone={r:3.2};
    /* the plain fire disc of the burning zone is replaced by the flames above */
    timers.push({t:0,fn:()=>{for(let i=Math.max(0,fx.length-12);i<fx.length;i++){const o=fx[i].obj;if(o&&o.isMesh&&o.geometry&&o.geometry.type==='CircleGeometry'&&o.material&&o.material.color&&o.material.color.getHex()===0xff5a10&&Math.hypot(o.position.x-tx,o.position.z-tz)<.5)o.material.visible=false}}})}
  e.kill=()=>K.kill();return e}
function skMageX(own,aim){const c=own.ch;if(!c||c.type!=='beam')return null;const K=ukKit(),fire=K.field(260,true),smoke=K.field(80,false);
  const outer=skTube(K,{r0:.55,r1:.55,H:10,add:1,hot:1.4,col:0xff7a20,dust:0xffb040,dustH:.2,hi:0xfff0c0,bands:4,k:3,rise:6,speed:8,band:.5,fil:.7,op:0,seg:28,rings:24});
  const core=skTube(K,{r0:.2,r1:.2,H:10,add:1,hot:2.2,col:0xfff0c0,hi:0xffffff,bands:3,k:2,rise:9,speed:10,band:.6,fil:.4,op:0,seg:16,rings:20});
  const orbS=[1,-1].map(sg=>K.shell({shape:1,r0:.45,H:.45*sg,add:1,fres:.4,hot:1.6,col:0xffa040,hi:0xffffff,bands:4,k:2,rise:3,speed:8,op:0,near:1,steep:0,ro:7,seg:20,rings:8}));
  const snd=UKS.loop([{type:'bandpass',f:620,q:2,g:.05},{type:'highpass',f:3000,q:.7,g:.015}],{f:90,g:.04,type:'sawtooth'});let sc=0,end=null;const e={own,K};
  e.tick=dt=>{K.tick(dt);const t=e.t,on=!end&&own.ch===c;
    if(on){if(c.mesh)c.mesh.visible=false;const a=typeof aimDir==='function'&&own===P?aimDir():aim,L=hasAug('mage_x')?16:10,ang=Math.atan2(a.x,a.z),gy=gY(own.x,own.z),y=gy+1.3+(own.y||0),sx=own.x+a.x*.5,sz=own.z+a.z*.5,ex=own.x+a.x*(L+.5),ez=own.z+a.z*(L+.5);
      const g=ukSm(t/.15),pul=1+.12*Math.sin(t*34);[outer,core].forEach((s,i)=>{s.u.uR0.value=s.u.uR1.value=(i?.2:.55)*pul;s.u.uH.value=L;skLay(s,sx,y,sz,ang);s.u.uOp.value=(i?1:.75)*g});
      const u=own.mesh&&own.mesh.userData,ob=u&&u.orb?hmAt(u.orb):{x:sx,y,z:sz};orbS.forEach(s=>{s.m.position.set(ob.x,ob.y,ob.z);s.u.uCenter.value.set(ob.x,ob.y,ob.z);s.u.uOp.value=.9*g});
      for(let i=0;i<3;i++){const d=rnd(0,L);fire.spawn({x:sx+a.x*d+rnd(-.3,.3),y:y+rnd(-.3,.3),z:sz+a.z*d+rnd(-.3,.3),vx:rnd(-.6,.6),vy:rnd(.2,1.2),vz:rnd(-.6,.6),tile:2,s0:.35,s1:.06,a:.9,col:0xfff0b0,col2:0xff7a20,life:rnd(.25,.45),ground:false})}
      const ey=gY(ex,ez);for(let i=0;i<4;i++){const an=rnd(0,TAU),sp=rnd(2,6);fire.spawn({x:ex,y:ey+.4,z:ez,vx:Math.cos(an)*sp-a.x*2,vz:Math.sin(an)*sp-a.z*2,vy:rnd(1.5,5),g:10,drag:1,tile:i%2?6:2,s0:.3,s1:.06,a:1,col:0xfff0c0,col2:0xff6a20,life:rnd(.3,.6)})}
      if(Math.random()<dt*6)smoke.spawn({x:ex,y:ey+.4,z:ez,vy:1.2,drag:1,up:.4,tile:5,s0:.6,s1:1.6,a:.3,col:0x3a2a22,col2:0x6a5a50,life:1.2,ground:false});
      if((sc-=dt)<=0){sc=.3;fxDecal(ex+rnd(-.4,.4),ez+rnd(-.4,.4),1.6,UKT.scorch(),0x140804,.55,rnd(0,TAU),2.5)}
      if(snd)snd.level(g);UK.light.ask(e,0,.12+.06*Math.sin(t*23),0x8a5a30);return true}
    if(!end){end={t};if(snd)snd.stop(.3);[outer,core,...orbS].forEach(s=>s.u.uOp.value=0)}return t-end.t<.8||K.tick(0)>0};
  e.burn=m=>{const y=gY(m.x,m.z)+1.2;skSparks(fire,m.x,y,m.z,5,0xfff0c0,0xff7a20,4,2,8)};
  e.kill=()=>{if(snd)snd.stop(.2);K.kill()};return e}
function skMageC(own,aim){const c=own.ch;if(!c||c.type!=='breath')return null;const K=ukKit(),fire=K.field(420,true),smoke=K.field(240,false),emb=K.field(160,true);
  const snd=UKS.loop([{type:'lowpass',f:520,q:.7,g:.09},{type:'bandpass',f:1600,q:1,g:.03}]);let sc=0,end=null;UKS.burst(200,900,.5,.25,'lowpass',.8);const e={own,K};
  e.tick=dt=>{K.tick(dt);const t=e.t,on=!end&&own.ch===c;
    if(on){const a=own===P&&typeof aimDir==='function'?aimDir():aim,R=(hasAug('mage_c')?12:9)*SA(),sp=.9,ang=Math.atan2(a.x,a.z),ox=own.x+a.x*.9,oz=own.z+a.z*.9,oy=gY(own.x,own.z)+1.45+(own.y||0),n=dt*(ukLow()?240:420);
      for(let i=0;i<n;i++){const D=rnd(1.2,R),an=ang+rnd(-sp/2,sp/2)*Math.min(1,D/R+.25),x=own.x+Math.sin(an)*D,z=own.z+Math.cos(an)*D,ft=rnd(.28,.48),k=D/R;
        fire.spawn({x:ox,y:oy,z:oz,vx:(x-ox)/ft,vz:(z-oz)/ft,vy:(gY(x,z)+.7-oy)/ft,drag:.6,tile:i%4?4:2,s0:rnd(.4,.7),s1:rnd(1.4,2.4)*(.6+k),a:.9,col:k<.35?0xfff0b0:0xffa040,col2:0xff2a08,rot:rnd(-.6,.6),life:ft+.12,fin:.03,fout:.5,ground:false})}
      if(Math.random()<dt*14){const D=rnd(R*.5,R),an=ang+rnd(-.45,.45),x=own.x+Math.sin(an)*D,z=own.z+Math.cos(an)*D;smoke.spawn({x,y:gY(x,z)+1,z,vy:rnd(1,2),up:.5,drag:.8,tile:5,s0:1,s1:2.6,a:.32,col:0x2a1a14,col2:0x5a4a44,life:rnd(1.2,1.8),ground:false})}
      if((sc-=dt)<=0){sc=.12;const D=rnd(2,R),an=ang+rnd(-.4,.4),x=own.x+Math.sin(an)*D,z=own.z+Math.cos(an)*D;fxDecal(x,z,rnd(1.4,2.2),UKT.scorch(),0x140804,.55,rnd(0,TAU),4);for(let i=0;i<3;i++)emb.spawn({x:x+rnd(-.5,.5),y:gY(x,z)+.1,z:z+rnd(-.5,.5),vy:rnd(.2,.6),drag:.5,tile:6,s0:.18,s1:.05,a:1,col:0xffc060,col2:0xff4a10,life:rnd(1.5,3),ground:false})}
      ukGlow(own.x+a.x*R*.5,own.z+a.z*R*.5,R*.4,0xff6a20,.12,.2);if(snd)snd.level(ukSm(t/.1));UK.light.ask(e,0,.18+.08*Math.sin(t*19),0x8a4a20);return true}
    if(!end){end={t};if(snd)snd.stop(.4)}return t-end.t<3.2||K.tick(0)>0};
  e.kill=()=>{if(snd)snd.stop(.2);K.kill()};return e}
UK.mute((k,o,m)=>{if(k!=='hit'||!o||o.col!=='#ffb060'||typeof P==='undefined'||!P||!P.ch)return false;if(P.ch.type==='beam'&&o.nodge===1){const e=UK.fx.find(q=>q.burn&&q.own===P);if(e&&m)e.burn(m);return true}if(P.ch.type==='breath'&&o.burn)return true;return false});
UK.chMute.add('beam');UK.chMute.add('breath');
UK.sk.mage=[(o,L,a)=>{const e=skMageZ(o,a);if(e)UK.run(e)},(o,L,a)=>{const e=skMageX(o,a);if(e)UK.run(e)},(o,L,a)=>{const e=skMageC(o,a);if(e)UK.run(e)},null];

/* ================= Некромант =================
   Z «Армія мерців»: under every warrior a grave-portal opens, green soul fire bursts up, bones and earth erupt, dark smoke rolls and souls fly
   X «Аура смерті»: a slow necrotic sigil turns on the ground, cold green mist creeps inside, souls rise, a faint aurora dome hangs over it, and it all fades at the end
   C «Жерці»: each priest descends in a pillar of pale soul light with a sigil and falling motes */
function skNecroZ(own){const L=allies.slice(UK._al||0).filter(a=>a.army);if(!L.length)return null;const K=ukKit(),soul=K.field(260,true),smoke=K.field(200,false),bones=K.debris('bone',40,hmMat('bone',0xe2dac4)),dirt=K.debris('rock',30,hmMat('stone',0x5a4a3a));
  const P_=L.map(a=>{const x=a.x,z=a.z,y=gY(x,z);fxDecal(x,z,2.4,UKT.rune(),0x1a3a20,.7,rnd(0,TAU),3);ukGlow(x,z,1.4,0x40ff80,.8,1.6,UKT.cracks());
    for(let i=0;i<4;i++){const an=rnd(0,TAU),sp=rnd(1.5,3.5);bones.spawn({x,y:y+.2,z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(4,7),s:rnd(.5,.9),life:rnd(1.6,2.4)});dirt.spawn({x,y:y+.2,z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(3,6),s:rnd(.25,.5),life:rnd(1.2,1.8)})}
    for(let i=0;i<8;i++){const an=rnd(0,TAU);smoke.spawn({x:x+Math.cos(an)*.4,y:y+.3,z:z+Math.sin(an)*.4,vx:Math.cos(an)*1.5,vz:Math.sin(an)*1.5,vy:rnd(.5,1.2),drag:1.4,tile:5,s0:.5,s1:1.4,a:.45,col:0x1a2018,col2:0x3a4a3a,life:rnd(.8,1.3),ground:false})}
    return {x,z,y}});
  UKS.tone(140,70,1,.06,'sawtooth');UKS.crackle(.6,.12);UKS.burst(300,1400,.6,.12,'bandpass',.9);const e={own,K};
  e.tick=dt=>{K.tick(dt);const t=e.t;if(t<.7)P_.forEach(p=>{const n=dt*40;for(let i=0;i<n;i++){const an=rnd(0,TAU),r=rnd(0,.5);soul.spawn({x:p.x+Math.cos(an)*r,y:p.y+.1,z:p.z+Math.sin(an)*r,vy:rnd(2.5,5),drag:.6,tile:i%3?4:2,s0:rnd(.5,.8),s1:.1,a:.9,col:0xb0ffc8,col2:0x20c050,rot:rnd(-.3,.3),life:rnd(.3,.5),ground:false})}});
    if(t<1.2&&Math.random()<dt*20){const p=P_[Math.floor(Math.random()*P_.length)];soul.spawn({x:p.x,y:p.y+.5,z:p.z,vy:rnd(2,4),orb:{x:p.x,z:p.z,w:3,k:3},tile:2,s0:.3,s1:.08,a:1,col:0x80ffb0,col2:0xffffff,life:rnd(.8,1.2),ground:false})}
    return t<1.4||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
function skNecroX(own){const A=typeof necroAura!=='undefined'?necroAura:null;if(!A)return null;const K=ukKit(),soul=K.field(200,true),mist=K.field(200,false),x=A.x,z=A.z,r=A.r,y=gY(x,z),T=A.t||8;
  for(let i=Math.max(0,UK._fl||0);i<fx.length;i++){const o=fx[i].obj;if(o&&o.isGroup&&o.children.length===3&&Math.abs(o.position.x-x)<.1&&Math.abs(o.position.z-z)<.1)o.children.forEach((c,j)=>{if(j>0)c.visible=false})}
  const sig=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:UKT.rune(),color:0x40ff80,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,fog:false}));sig.position.set(x,y+.08,z);sig.scale.setScalar(r*.95);sig.renderOrder=4;K.grp.add(sig);
  const pool=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:UKT.glow(),color:0x0a2a14,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,fog:false}));pool.position.set(x,y+.06,z);pool.scale.setScalar(r*1.1);pool.renderOrder=3;K.grp.add(pool);
  const dome=K.shell({shape:1,r0:r,H:r*.55,add:1,fres:.95,col:0x40ff80,hi:0xc0ffd8,bands:6,k:2,rise:1.5,speed:1.5,band:.5,op:0,near:1,steep:0,ro:6,seg:40,rings:12});dome.m.position.set(x,y,z);dome.u.uCenter.value.set(x,y,z);
  ukGround(x,z,.5,r,.6,0x60ffa0,.7,UKT.ring(),true);UKS.tone(110,80,1.4,.05,'sine');UKS.tone(165,120,1.4,.03,'triangle');UKS.burst(2000,300,1,.08,'bandpass',1.5);const e={own,K};
  e.tick=dt=>{K.tick(dt);const t=e.t,g=ukSm(t/.4)*(1-ukSm((t-T+.6)/.6));sig.rotation.y+=dt*.25;sig.material.opacity=.55*g;pool.material.opacity=.22*g;dome.u.uOp.value=.35*g;
    if(t<T){if(Math.random()<dt*14){const an=rnd(0,TAU),q=Math.sqrt(Math.random())*r*.9;mist.spawn({x:x+Math.cos(an)*q,y:y+.15,z:z+Math.sin(an)*q,vx:rnd(-.4,.4),vz:rnd(-.4,.4),vy:rnd(0,.15),drag:.5,tile:0,s0:1,s1:2.2,a:.2,col:0x6aa87a,col2:0x4a8a5a,life:rnd(1.6,2.4)})}
      if(Math.random()<dt*10){const an=rnd(0,TAU),q=Math.sqrt(Math.random())*r*.9;soul.spawn({x:x+Math.cos(an)*q,y:y+.2,z:z+Math.sin(an)*q,vy:rnd(1,2.2),drag:.3,tile:2,s0:.3,s1:.08,a:1,col:0x80ffb0,col2:0x20c050,life:rnd(1,1.6),ground:false})}}
    return t<T+.2||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
function skNecroC(own){const L=allies.slice(UK._al||0).filter(a=>a.kind==='priest');if(!L.length)return null;const K=ukKit(),mot=K.field(200,true),cols=L.map(a=>{const s=K.shell({shape:0,r0:1.1,r1:.7,H:7,add:1,hot:1.2,col:0xc0ffd8,dust:0xffffff,dustH:.2,hi:0xffffff,bands:5,k:2,rise:-3,speed:3,band:.5,fil:.6,op:0,near:.6,steep:.9,ro:6});return {a,s}});
  L.forEach(a=>{fxDecal(a.x,a.z,2.6,UKT.rune(),0x2a6a40,.6,rnd(0,TAU),3);ukGround(a.x,a.z,.4,2.4,.5,0xc0ffd8,.7,UKT.ring(),true)});UKS.tone(330,440,1,.04,'sine');UKS.tone(495,660,1,.025,'sine',.1);const e={own,K};
  e.tick=dt=>{K.tick(dt);const t=e.t;cols.forEach(({a,s})=>{const y=gY(a.x,a.z);s.m.position.set(a.x,y,a.z);s.u.uCenter.value.set(a.x,y,a.z);s.u.uOp.value=.75*ukSm(t/.1)*(1-ukSm((t-.6)/.6));
      if(t<1&&Math.random()<dt*30)mot.spawn({x:a.x+rnd(-.9,.9),y:y+rnd(3,6),z:a.z+rnd(-.9,.9),vy:-rnd(1.5,3),tile:6,s0:.25,s1:.05,a:1,col:0xffffff,col2:0x80ffb0,life:rnd(.8,1.3),ground:false})});
    return t<1.4||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
UK.sk.necro=[o=>{const e=skNecroZ(o);if(e)UK.run(e)},o=>{const e=skNecroX(o);if(e)UK.run(e)},o=>{const e=skNecroC(o);if(e)UK.run(e)},null];
UK.skPre.necro=[()=>true,()=>true,null,null];

/* ================= Громовержець =================
   Z «Ланцюгова блискавка»: every jump is a thick forked bolt with a burst of light and electric sparks where it lands, blue cracks in the ground and its own crack of thunder
   X «Удар з неба»: a dark cloud gathers over the mark and flickers, then a heavy bolt falls with a white flash, a rim of light, glowing cracks, sparks, smoke and stones
   C «Громовий крок»: he bursts into sparks, a forked ribbon of lightning runs along the path and scorches it, everyone on it crackles, he reforms in a ring of light */
function skZeusZ(own,L){const K=ukKit(),sp=K.field(260,true),n=[3,4,5,7][Math.max(0,L-1)]+(hasAug('zeus_z')?4:0),T=[];for(let i=0;i<=n;i++)T.push(i*.07);let th=0;const e={own,K,zch:1};
  e.muteNow=dt=>T.some(t=>t>=e.t-1e-6&&t<e.t+dt-1e-6);
  e.jump=(x0,y0,z0,x1,y1,z1)=>{for(let k=0;k<2;k++)afxBolt(x0,y0,z0,x1,y1,z1,k?0xffffff:0x8fd0ff,.24,k?.12:.3,.45);skSparks(sp,x1,y1,z1,12,0xffffff,0x6ab8ff,7,3);sp.spawn({x:x1,y:y1,z:z1,tile:2,s0:2.2,s1:.4,a:1,col:0xd8f0ff,col2:0x5ab8ff,life:.16,ground:false});
    ukGlow(x1,z1,1.4,0x7ac8ff,.8,.9,UKT.cracks(),k=>Math.min(1,k/.05)*Math.pow(1-k,1.5));if(th<4){th++;UKS.burst(3400,500,.18,.12,'bandpass',.9);UKS.boom(.2,120,50,.4)}};
  e.tick=dt=>{K.tick(dt);th=Math.max(0,th-dt*8);return e.t<n*.07+.25||K.tick(0)>0};e.kill=()=>K.kill();return e}
{const _lt=lightning;lightning=function(x0,y0,z0,x1,y1,z1){const r=_lt.apply(this,arguments);try{if(UK.fx.length){const e=UK.fx.find(q=>q.zch&&q.t<1.5);if(e)e.jump(x0,y0,z0,x1,y1,z1)}}catch(err){}return r}}
function skZeusX(own,aim){const t0=lead2(aim,12),x=t0.x,z=t0.z,y=gY(x,z),R=2.4*SA(),T=.3,K=ukKit(),sp=K.field(220,true),smoke=K.field(140,false),deb=K.debris('rock',20,hmMat('stone',0x6a6a70));
  const cl=K.shell({shape:1,r0:2.6,H:-1.2,col:0x2a3044,dust:0x1a2030,hi:0x6a7a9a,bands:4,k:2,rise:-1,speed:4,band:.4,soft:.3,op:0,near:.7,steep:0,lit:0,ro:6,seg:28,rings:10});
  let hit=null;const e={own,K};e.muteNow=dt=>!hit&&e.t+dt>=T-1e-4;UKS.burst(200,1200,.3,.12,'bandpass',.8);
  e.tick=dt=>{K.tick(dt);const t=e.t;cl.m.position.set(x,y+8,z);cl.u.uCenter.value.set(x,y+8,z);cl.u.uPh.value+=dt*6;cl.u.uOp.value=.85*ukSm(t/.15)*(1-ukSm((t-T-.2)/.5));
    if(!hit){if(Math.random()<dt*20)afxBolt(x+rnd(-2,2),y+8,z+rnd(-2,2),x+rnd(-2,2),y+7.6,z+rnd(-2,2),0xbfe8ff,.08,.08,.5);if(t>=T-1e-4){hit={t};strike()}return true}
    const h=t-hit.t;if(hit.dome){hit.dome.u.uGrow.value=Math.min(1,h/.08);hit.dome.u.uOp.value=1.2*(1-ukSm(h/.2))}UK.light.ask(e,0,Math.max(0,1-h/.25),0x5a7aa0);return h<1.6||K.tick(0)>0};
  function strike(){for(let k=0;k<3;k++)afxBolt(x+rnd(-.8,.8),y+12,z+rnd(-.8,.8),x,y+.2,z,k?0xffffff:0x8fd0ff,.3,k?.18:.4,.5);
    hit.dome=K.shell({shape:1,r0:R*1.1,H:R*.8,add:1,fres:.75,col:0xbfe6ff,hi:0xffffff,bands:4,k:1,rise:3,speed:3,op:0,near:1,steep:0,grow:0,growMin:0,ro:6,seg:28,rings:10});hit.dome.m.position.set(x,y,z);hit.dome.u.uCenter.value.set(x,y,z);
    ukGround(x,z,.3,R*1.6,.3,0xd8f0ff,.9,UKT.rays(),true);ukGlow(x,z,R,0x6ab8ff,.85,1.4,UKT.cracks(),k=>Math.min(1,k/.04)*Math.pow(1-k,1.4));fxDecal(x,z,R*1.4,UKT.scorch(),0x0a0c14,.65,rnd(0,TAU),4);
    skSparks(sp,x,y+.3,z,26,0xffffff,0x6ab8ff,9,5);for(let i=0;i<8;i++){const an=rnd(0,TAU),s=rnd(3,6);deb.spawn({x,y:y+.3,z,vx:Math.cos(an)*s,vz:Math.sin(an)*s,vy:rnd(3,6),s:rnd(.25,.5),life:rnd(1,1.6)})}
    for(let i=0;i<10;i++){const an=rnd(0,TAU);smoke.spawn({x:x+Math.cos(an)*.5,y:y+.4,z:z+Math.sin(an)*.5,vx:Math.cos(an)*2,vz:Math.sin(an)*2,up:.8,drag:1,tile:5,s0:.7,s1:1.8,a:.38,col:0x3a3a44,col2:0x7a7a88,life:rnd(1,1.5),ground:false})}
    for(let i=0;i<4;i++){const an=rnd(0,TAU),L_=rnd(1.5,3);afxBolt(x,y+.15,z,x+Math.cos(an)*L_,y+.1,z+Math.sin(an)*L_,0xbfe8ff,.2,.1,.5)}
    mobs.forEach(m=>{if(m.dead||(m.def&&m.def.prop))return;if(Math.hypot(m.x-x,m.z-z)<R+(m.r||.5)){skSparks(sp,m.x,gY(m.x,m.z)+1,m.z,6,0xffffff,0x6ab8ff,4,2);ukMob(m,.3,0,0)}});
    UKS.burst(4200,260,.32,.25,'bandpass',.7);UKS.boom(.8,95,28,1.2);if(ukNear(x,z))shake(.2)}
  e.kill=()=>K.kill();return e}
function skZeusC(own){const p0=UK._p0||{x:own.x,z:own.z},sx=p0.x,sz=p0.z,ex=own.x,ez=own.z,dx=ex-sx,dz=ez-sz,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,K=ukKit(),sp=K.field(260,true),g0=gY(sx,sz),g1=gY(ex,ez);
  skSparks(sp,sx,g0+1,sz,20,0xffffff,0x6ab8ff,6,3);for(let i=0;i<14;i++)sp.spawn({x:sx+rnd(-.3,.3),y:g0+rnd(.2,1.9),z:sz+rnd(-.3,.3),vy:rnd(-.3,.5),tile:6,s0:.3,s1:.05,a:1,col:0xffffff,col2:0x6ab8ff,life:rnd(.3,.6),ground:false});
  for(let k=0;k<3;k++)afxBolt(sx,g0+.4+k*.5,sz,ex,g1+.4+k*.5,ez,k===1?0xffffff:0x8fd0ff,.35,k===1?.14:.28,.6);
  for(let i=1;i<Math.floor(d/1.2);i++){const x=sx+ux*i*1.2,z=sz+uz*i*1.2;fxDecal(x,z,1.4,UKT.scorch(),0x0a0c14,.45,Math.atan2(ux,uz),2.5);ukGlow(x,z,.9,0x6ab8ff,.6,.6,UKT.cracks())}
  ukGround(ex,ez,.3,3,.35,0xd8f0ff,.85,UKT.ring(),true);ukGlow(ex,ez,1.8,0x7ac8ff,.8,.8,UKT.cracks());skSparks(sp,ex,g1+1,ez,18,0xffffff,0x6ab8ff,7,3);
  if(typeof inRect==='function')mobs.forEach(m=>{if(m.dead||(m.def&&m.def.prop))return;if(inRect(m.x,m.z,sx,sz,ux,uz,d,2+(m.r||.5))){skSparks(sp,m.x,gY(m.x,m.z)+1,m.z,8,0xffffff,0x6ab8ff,4,2);afxBolt(m.x,gY(m.x,m.z)+2.2,m.z,m.x,gY(m.x,m.z)+.3,m.z,0xbfe8ff,.15,.12,.4)}});
  UKS.burst(4000,400,.25,.22,'bandpass',.8);UKS.boom(.35,140,60,.5);const e={own,K};e.tick=dt=>{K.tick(dt);UK.light.ask(e,0,Math.max(0,.6*(1-e.t/.2)),0x5a7aa0);return e.t<.3||K.tick(0)>0};e.kill=()=>K.kill();return e}
UK.sk.zeus=[(o,L)=>UK.run(skZeusZ(o,L)),(o,L,a)=>UK.run(skZeusX(o,a)),o=>UK.run(skZeusC(o)),null];
UK.skPre.zeus=[null,null,()=>true,null];
