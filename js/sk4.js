/* sk4.js — remastered Z / X / C skills: Мечник, Вигнанець, Механік, Вампір, Перевертень.
   Built on ultkit.js and sk1-sk3. Visual only: damage, ranges, timings, buffs, summons and cooldowns stay as they were. */
/* times of a cast's own timers (offsets from now) that match a filter */
const skTimes=(f)=>[...new Set((typeof timers!=='undefined'?timers.slice(UK._tl||0):[]).filter(f||(()=>true)).map(t=>+t.t.toFixed(3)))].sort((a,b)=>a-b);
function skPulseMute(e,T){e.muteNow=dt=>T.some(t=>t>=e.t-1e-6&&t<e.t+dt-1e-6)}

/* ================= Мечник =================
   Z «Сталевий вихор»: a steel whirlwind with a bright edge, the blade leaves a ring of light, dust spins round his feet and sparks fly off everyone it bites
   X «Розлам»: a dust burst at the take-off, a gold trail through the air, a heavy landing that splits the ground forward with dust bursts and thrown stones
   C «Бойовий клич»: a gold flare climbs his body, three rings of dust roll out with the roar, the stunned are rocked, and gold embers hang round him while it lasts */
function skSwZ(own){const c=own.ch;if(!c||c.type!=='spin2')return null;const K=ukKit(),dust=K.field(260,false),sp=K.field(260,true),R=4.5*SA(),tr=skTrail(K,0xfff0d0);
  const st=K.shell({shape:0,r0:R*.75,r1:1.1,H:1.8,add:1,hot:1.2,col:0xe8f0ff,hi:0xffffff,bands:5,k:3,rise:2,speed:10,band:.66,soft:.1,op:0,near:.7,steep:.4,ro:6});
  const ds=K.shell({shape:0,r0:R*.85,r1:1.2,H:1.5,col:0xa89878,dust:0x8a7a60,dustH:.5,hi:0xe0d4bc,bands:4,k:3,rise:1.5,speed:8,band:.42,soft:.3,op:0,near:.6,steep:.35,lit:0,ro:5});
  let n0=0,end=null;const e={own,K};
  e.tick=dt=>{K.tick(dt);skStep(K,dt);const t=e.t,on=!end&&own.ch===c,gy=gY(own.x,own.z),g=on?ukSm(t/.15):Math.max(0,1-(t-(end?end.t:t))/.3);
    [st,ds].forEach((s,i)=>{s.m.position.set(own.x,gy,own.z);s.u.uCenter.value.set(own.x,gy,own.z);s.u.uPh.value+=dt*(i?9:12);s.u.uOp.value=(i?.55:.5)*g});
    if(on){const w=skBone(own,'weapon');if(w){const u=own.mesh.userData.weapon;U3V.copy(hmAt(u,0,1.3,0));U3W.copy(hmAt(u,0,.55,0));tr.push(U3V,U3W)}
      if(Math.random()<dt*36){const a=rnd(0,TAU),r=rnd(1,R*.8);dust.spawn({x:own.x+Math.cos(a)*r,y:gy+rnd(.1,.9),z:own.z+Math.sin(a)*r,orb:{x:own.x,z:own.z,w:6,k:5},vy:rnd(.2,.8),tile:0,s0:.6,s1:1.4,a:.38,col:0xb8a888,life:rnd(.5,.8)})}
      const n=Math.floor(t/.3);if(n>n0){n0=n;let hit=0;for(const m of mobs){if(m.dead||(m.def&&m.def.prop))continue;const dx=m.x-own.x,dz=m.z-own.z,d=Math.hypot(dx,dz);if(d>R+(m.r||.5))continue;hit++;const ux=dx/(d||1),uz=dz/(d||1);skSparks(sp,m.x-ux*.4,gY(m.x,m.z)+1,m.z-uz*.4,6,0xffffff,0xffd080,6,3);ukMob(m,.12,ux*.15,uz*.15)}
        UKS.whoosh(.25,.14,500,2600);if(hit)UKS.clang(700,.06)}return true}
    if(!end)end={t};return t-end.t<.4||K.tick(0)>0};
  e.kill=()=>skKill(K);return e}
function skSwX(own){const c=own.ch;if(!c||c.type!=='leap2')return null;const K=ukKit(),dust=K.field(300,false),gold=K.field(160,true),deb=K.debris('rock',50,hmMat('stone',0x8a7a5e)),tr=skTrail(K,0xffd080),ux=c.ux,uz=c.uz,ang=Math.atan2(ux,uz);
  for(let i=0;i<12;i++){const a=rnd(0,TAU),s=rnd(2,5);dust.spawn({x:own.x,y:gY(own.x,own.z)+.2,z:own.z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(.4,1.2),drag:2,tile:0,s0:.7,s1:1.7,a:.42,col:0xb8a888,life:rnd(.6,1)})}UKS.whoosh(.5,.2,300,1500);
  let land=null;const q=[];const e={own,K};
  e.tick=dt=>{K.tick(dt);skStep(K,dt);const t=e.t;for(let i=q.length-1;i>=0;i--)if(t>=q[i].T){q[i].fn();q.splice(i,1)}
    if(!land){if(own.ch===c){const u=own.mesh&&own.mesh.userData&&own.mesh.userData.weapon;if(u){U3V.copy(hmAt(u,0,1.3,0));U3W.copy(hmAt(u,0,.6,0));tr.push(U3V,U3W)}if(Math.random()<.7){const y=gY(own.x,own.z)+(own.y||0)+1;gold.spawn({x:own.x,y,z:own.z,vy:rnd(-.5,.5),tile:2,s0:.4,s1:.08,a:.9,col:0xfff0c0,col2:0xffb040,life:.3,ground:false})}return true}
      land={t};const x=own.x,z=own.z,y=gY(x,z),R=4*SA();ukBlast({x,z,r:R*.7,smoke:dust,s0:0x7a6a50,s1:0xb8a890,sa:.55,rise:.6,n:.9});ukWave(x,z,1,R*1.4,.8,0xb8a888,.6);fxDecal(x,z,R*1.2,UKT.cracks(),0x1a1008,.7,rnd(0,TAU),5);ukGlow(x,z,R*.6,0xffb040,.5,1,UKT.cracks());
      for(let i=0;i<12;i++){const a=rnd(0,TAU),s=rnd(3,7);deb.spawn({x,y:y+.3,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(4,8),s:rnd(.3,.7),life:rnd(1.4,2)})}skSparks(gold,x,y+.5,z,16,0xffffff,0xffc060,7,3);
      for(let k=1;k<=6;k++){const cx=x+ux*k*1.4,cz=z+uz*k*1.4;q.push({T:t+k*.05,fn:()=>{const cy=gY(cx,cz);fxDecal(cx,cz,2,UKT.cracks(),0x1a1008,.7,ang+rnd(-.3,.3),4);for(let i=0;i<5;i++)dust.spawn({x:cx,y:cy+.3,z:cz,vx:rnd(-2,2),vz:rnd(-2,2),vy:rnd(.8,2),drag:1.5,tile:5,s0:.6,s1:1.6,a:.45,col:0x8a7a60,col2:0xb8a890,life:rnd(.8,1.2),ground:false});for(let i=0;i<3;i++)deb.spawn({x:cx,y:cy+.2,z:cz,vx:rnd(-2,2),vz:rnd(-2,2),vy:rnd(4,7),s:rnd(.25,.5),life:1.4})}})}
      UKS.boom(1,80,28,1);UKS.clang(300,.14);return true}
    return q.length>0||t-land.t<2||K.tick(0)>0};
  e.kill=()=>skKill(K);return e}
function skSwC(own){const K=ukKit(),dust=K.field(240,false),gold=K.field(200,true),dur=(own.buff&&own.buff.cry)||6;
  const fl=K.shell({shape:0,r0:1.6,r1:.8,H:3.4,add:1,hot:1.4,col:0xffc060,hi:0xffffff,bands:5,k:2,rise:4,speed:4,band:.48,fil:.5,op:0,near:.7,steep:.85,ro:6});
  for(let i=0;i<3;i++)timers.push({t:i*.1,fn:()=>{if(own)ukWave(own.x,own.z,1,5+i*1.5,.7,0xb8a888,.55-i*.1)}});ukGround(own.x,own.z,.4,5,.4,0xffd080,.7,UKT.ring(),true);
  mobs.forEach(m=>{if(m.dead||(m.def&&m.def.prop))return;if(Math.hypot(m.x-own.x,m.z-own.z)<5+(m.r||.5)){const y=gY(m.x,m.z);for(let i=0;i<3;i++)dust.spawn({x:m.x,y:y+.3,z:m.z,vx:rnd(-1.5,1.5),vz:rnd(-1.5,1.5),vy:rnd(.4,1),drag:1.5,tile:0,s0:.5,s1:1.2,a:.4,col:0xb8a888,life:.7});ukMob(m,.15,0,0)}});
  UKS.tone(150,95,.9,.08,'sawtooth');UKS.boom(.8,90,40,.9);UKS.burst(400,1500,.6,.15,'bandpass',.9);let end=null;const e={own,K};
  e.tick=dt=>{K.tick(dt);const t=e.t,gy=gY(own.x,own.z),on=!end&&t<dur&&!own.dead&&!(own===P&&!(own.buff&&own.buff.cry>0));fl.m.position.set(own.x,gy,own.z);fl.u.uCenter.value.set(own.x,gy,own.z);fl.u.uOp.value=.7*ukSm(t/.08)*(1-ukSm((t-.25)/.5));
    if(on){if(Math.random()<dt*10)gold.spawn({x:own.x+rnd(-.6,.6),y:gy+rnd(.2,1.8),z:own.z+rnd(-.6,.6),vy:rnd(.3,.9),follow:own,tile:6,s0:.22,s1:.05,a:1,col:0xffffff,col2:0xffc060,life:rnd(.6,1),ground:false});return true}
    if(!end)end={t};return t-end.t<.5||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
UK.chMute.add('spin2');UK.chMute.add('leap2');
UK.sk.sword2=[o=>{const e=skSwZ(o);if(e)UK.run(e)},o=>{const e=skSwX(o);if(e)UK.run(e)},o=>UK.run(skSwC(o)),null];
UK.skPre.sword2=[null,null,()=>true,null];

/* ================= Вигнанець =================
   Z «Вогняний вир»: every turn of the chains throws a ring of fire, flame tongues race round him and embers spray out
   X «Гарпун»: the blade flies on a fire trail; when it bites he is dragged in on a burning streak and the hit bursts in flame
   C «Пекельна хвиля»: a wave of fire rolls along the ground through the whole cone, leaving it scorched and smoking with embers */
function skExZ(own){const T=skTimes(t=>t.t<3);if(!T.length)return null;const K=ukKit(),fire=K.field(320,true),smoke=K.field(120,false),R=5*SA(),n=T.length,dur=T[n-1]+.35;let next=0;const e={own,K};skPulseMute(e,T);
  const wh=K.shell({shape:0,r0:R*.8,r1:1.2,H:1.6,add:1,hot:1.6,col:0xff6a20,dust:0xffc060,dustH:.3,hi:0xfff0c0,bands:5,k:3,rise:2,speed:10,band:.6,soft:.1,op:0,near:.7,steep:.4,ro:6});
  e.tick=dt=>{K.tick(dt);const t=e.t,gy=gY(own.x,own.z),on=t<dur,g=on?ukSm(t/.1)*(1-ukSm((t-dur+.15)/.15)):0;wh.m.position.set(own.x,gy,own.z);wh.u.uCenter.value.set(own.x,gy,own.z);wh.u.uPh.value+=dt*12;wh.u.uOp.value=.6*g;
    while(next<n&&t>=T[next]-1e-6){next++;const x=own.x,z=own.z,y=gY(x,z);ukGround(x,z,.6,R,.35,0xff8040,.7,UKT.ring(),true);fxDecal(x,z,R*.9,UKT.scorch(),0x140804,.35,rnd(0,TAU),2);
      for(let i=0;i<24;i++){const a=i/24*TAU+rnd(-.1,.1),r=R*.7;fire.spawn({x:x+Math.cos(a)*r,y:y+rnd(.4,1.4),z:z+Math.sin(a)*r,vx:-Math.sin(a)*8+Math.cos(a)*1.5,vz:Math.cos(a)*8+Math.sin(a)*1.5,vy:rnd(.5,1.5),drag:2.5,tile:4,rot:rnd(-.4,.4),s0:rnd(.6,1),s1:.15,a:.9,col:0xffd070,col2:0xff3a08,life:rnd(.25,.4),ground:false})}
      skSparks(fire,x,y+1,z,12,0xfff0b0,0xff6a20,8,3);UKS.whoosh(.3,.16,300,1600);UKS.crackle(.2,.06)}
    if(on&&Math.random()<dt*4)smoke.spawn({x:own.x+rnd(-1,1),y:gy+1.5,z:own.z+rnd(-1,1),vy:1,drag:.8,tile:5,s0:.6,s1:1.6,a:.22,col:0x2a1a14,col2:0x5a4a44,life:1.2,ground:false});
    return on||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
function skExX(own,aim){const F=fx.slice(UK._fl||0).find(f=>f.life===.2&&f.obj&&f.obj.isGroup);const K=ukKit(),fire=K.field(240,true),tr=skTrail(K,0xff7a20),T=skTimes();let hitT=null,p0=null,bl=null;const e={own,K};
  if(T.length){hitT=.4;e.muteNow=dt=>hitT!=null&&.4>=e.t-1e-6&&.4<e.t+dt-1e-6}
  e.tick=dt=>{K.tick(dt);skStep(K,dt);const t=e.t;if(F&&fx.includes(F)){const p=F.obj.position,px=-aim.z,pz=aim.x;U3V.set(p.x+px*.22,p.y,p.z+pz*.22);U3W.set(p.x-px*.22,p.y,p.z-pz*.22);tr.push(U3V,U3W);for(let i=0;i<3;i++)fire.spawn({x:p.x+rnd(-.15,.15),y:p.y+rnd(-.1,.1),z:p.z+rnd(-.15,.15),vx:-aim.x*2,vz:-aim.z*2,vy:rnd(.3,1),tile:i?4:2,s0:rnd(.7,1),s1:.12,a:.9,col:0xffd070,col2:0xff3a08,rot:rnd(-.5,.5),life:.22,ground:false});bl={x:p.x,z:p.z}}
    if(hitT!=null&&t>.2&&t<hitT&&own.dash){const gy=gY(own.x,own.z);for(let i=0;i<3;i++)fire.spawn({x:own.x+rnd(-.3,.3),y:gy+rnd(.3,1.6),z:own.z+rnd(-.3,.3),vx:-aim.x*3,vz:-aim.z*3,tile:4,s0:.6,s1:.1,a:.9,col:0xffd070,col2:0xff3a08,rot:rnd(-.4,.4),life:.25,ground:false});SKV.set(own.x,gy+1.2,own.z);SKW.set(own.x,gy+.9,own.z);tr.push(SKV,SKW)}
    if(hitT!=null&&t>=hitT&&!p0){p0=1;const x=own.x+aim.x*1.2,z=own.z+aim.z*1.2;ukBlast({x,z,r:1.6,fire,n:.6});skSparks(fire,x,gY(x,z)+1,z,14,0xfff0b0,0xff6a20,6,3);ukGround(x,z,.4,2.2,.3,0xff8040,.7,UKT.ring(),true);UKS.boom(.5,110,40,.6);UKS.clang(420,.12)}
    return (F&&fx.includes(F))||(hitT!=null&&t<hitT+.2)||K.tick(0)>0};
  e.kill=()=>skKill(K);return e}
function skExC(own,aim){const T=skTimes(t=>t.t<.4);const K=ukKit(),fire=K.field(380,true),smoke=K.field(200,false),emb=K.field(140,true),len=(hasAug('exile_c')?16:8)*SA(),ang=Math.atan2(aim.x,aim.z),sx=own.x,sz=own.z;let next=0;const e={own,K};skPulseMute(e,T);
  e.tick=dt=>{K.tick(dt);const t=e.t;while(next<6&&t>=(next+1)*.05-1e-6){next++;const k=next/6,d=len*k,x=sx+aim.x*d,z=sz+aim.z*d,y=gY(x,z),w=(.9*d*.5)+.6;
      for(let i=0;i<14;i++){const s=rnd(-w,w),px=-aim.z,pz=aim.x;fire.spawn({x:x+px*s,y:y+.2,z:z+pz*s,vx:aim.x*rnd(2,5),vz:aim.z*rnd(2,5),vy:rnd(2,4),drag:1.5,tile:4,rot:rnd(-.4,.4),s0:rnd(.8,1.4),s1:.2,a:.9,col:0xffd070,col2:0xff3a08,life:rnd(.35,.55),ground:false})}
      fxDecal(x,z,w*1.6+1,UKT.scorch(),0x140804,.6,ang,4);for(let i=0;i<4;i++)smoke.spawn({x:x+rnd(-w,w)*.6,y:y+.8,z:z+rnd(-w,w)*.6,vy:rnd(.8,1.6),up:.5,drag:.8,tile:5,s0:.8,s1:2,a:.3,col:0x2a1a14,col2:0x5a4a44,life:rnd(1.2,1.8),ground:false});
      for(let i=0;i<5;i++)emb.spawn({x:x+rnd(-w,w)*.7,y:y+.1,z:z+rnd(-w,w)*.7,vy:rnd(.2,.6),drag:.5,tile:6,s0:.18,s1:.05,a:1,col:0xffc060,col2:0xff4a10,life:rnd(1.5,3),ground:false});if(next%2)UKS.burst(300,90,.4,.12,'lowpass',.8)}
    return next<6||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
UK.sk.exile=[o=>{const e=skExZ(o);if(e)UK.run(e)},(o,L,a)=>UK.run(skExX(o,a)),(o,L,a)=>UK.run(skExC(o,a)),null];
UK.skPre.exile=[null,null,()=>true,null];

/* ================= Механік =================
   Z «Турель»: the case drops on a short beam and lands with a clank, a dust ring and sparks
   X «Міни-павуки»: every spider leaves a red glint and grit behind; its blast is a real explosion with fire, smoke, shrapnel and a scorch
   C «Ракетний удар»: every rocket screams down on a smoke trail and blows up with fire, smoke and stones */
function skMeZ(own){const tu=allies.slice(UK._al||0).find(a=>a.kind==='turret');if(!tu)return null;const K=ukKit(),dust=K.field(160,false),sp=K.field(120,true),x=tu.x,z=tu.z,y=gY(x,z);
  const bm=K.shell({shape:0,r0:.7,r1:.5,H:12,add:1,hot:1.2,col:0xffa040,dust:0xfff0c0,dustH:.2,hi:0xffffff,bands:4,k:2,rise:-5,speed:5,band:.5,fil:.6,op:0,near:.7,steep:.95,ro:6});bm.m.position.set(x,y,z);bm.u.uCenter.value.set(x,y,z);
  ukWave(x,z,.5,3,.6,0xa89878,.55);fxDecal(x,z,2,UKT.cracks(),0x1a120a,.6,rnd(0,TAU),4);skSparks(sp,x,y+.4,z,14,0xfff0c0,0xff8030,5,3);for(let i=0;i<10;i++){const a=rnd(0,TAU);dust.spawn({x,y:y+.2,z,vx:Math.cos(a)*3,vz:Math.sin(a)*3,vy:rnd(.3,1),drag:2,tile:0,s0:.5,s1:1.3,a:.4,col:0xa89878,life:.8})}
  UKS.clang(380,.16);UKS.boom(.4,120,50,.5);const e={own,K};e.tick=dt=>{K.tick(dt);bm.u.uOp.value=.7*(1-ukSm(e.t/.35));return e.t<.4||K.tick(0)>0};e.kill=()=>K.kill();return e}
function skMeX(own){const S=fx.slice(UK._fl||0).filter(f=>f.life===4&&f.obj&&f.obj.isGroup);if(!S.length)return null;const K=ukKit(),fire=K.field(300,true),smoke=K.field(240,false),deb=K.debris('chunk',40,hmMat('metal',0x6a6e76)),rock=K.debris('rock',30,hmMat('stone',0x7a6a58));
  const W=S.map(f=>{skQuietFx(f);return {f,last:null,boom:false}});const e={own,K};
  e.tick=dt=>{K.tick(dt);let live=0;for(const w of W){const o=w.f.obj;if(fx.includes(w.f)&&!o.boom&&!o.done){live++;const p=o.position;w.last={x:p.x,z:p.z};if(Math.random()<.5){const y=gY(p.x,p.z);fire.spawn({x:p.x,y:y+.5,z:p.z,tile:2,s0:.35,s1:.08,a:.9,col:0xff4030,col2:0xa01010,life:.15,ground:false});smoke.spawn({x:p.x,y:y+.1,z:p.z,vy:.2,drag:1.5,tile:0,s0:.3,s1:.7,a:.3,col:0xa89878,life:.5})}continue}
      if(!w.boom&&w.last){w.boom=true;const {x,z}=w.last,y=gY(x,z);ukBlast({x,z,r:2.6,fire,smoke,n:.8,s0:0x2a2420,s1:0x6a625a,sa:.55});fxDecal(x,z,3.4,UKT.scorch(),0x0a0806,.75,rnd(0,TAU),5);ukWave(x,z,1,4,.6,0x6a625a,.5);
        for(let i=0;i<8;i++){const a=rnd(0,TAU),s=rnd(4,9);deb.spawn({x,y:y+.4,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(4,8),s:rnd(.2,.4),life:rnd(1.2,1.8)});rock.spawn({x,y:y+.2,z,vx:Math.cos(a)*s*.6,vz:Math.sin(a)*s*.6,vy:rnd(3,6),s:rnd(.2,.4),life:1.4})}
        UKS.boom(1,85,28,1);UKS.crackle(.5,.12);if(ukNear(x,z))shake(.18)}}
    return live>0||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
function skMeC(own){const R=fx.slice(UK._fl||0).filter(f=>f.obj&&f.obj.isGroup&&f.life>.5&&f.life<2.2&&f.obj.children.length===2&&f.obj.children[0].geometry&&f.obj.children[0].geometry.type==='CylinderGeometry');if(!R.length)return null;const K=ukKit(),fire=K.field(320,true),smoke=K.field(300,false),rock=K.debris('rock',40,hmMat('stone',0x7a6a58));
  const W=R.map(f=>{skQuietFx(f);return {f,T:f.life,x:null,z:null,done:false}});const e={own,K};skPulseMute(e,W.map(w=>w.T));
  e.tick=dt=>{K.tick(dt);let busy=false;for(const w of W){if(w.done)continue;busy=true;const o=w.f.obj,p=o.position;w.x=p.x;w.z=p.z;
      if(e.t<w.T){smoke.spawn({x:p.x,y:p.y+.4,z:p.z,vx:rnd(-.3,.3),vz:rnd(-.3,.3),vy:.4,drag:1,tile:5,s0:.4,s1:1.2,a:.45,col:0x8a8a88,col2:0xc0bcb6,life:.9,ground:false});fire.spawn({x:p.x,y:p.y+.4,z:p.z,tile:2,s0:.7,s1:.1,a:1,col:0xfff0c0,col2:0xff7a20,life:.1,ground:false});continue}
      w.done=true;const x=w.x,z=w.z,y=gY(x,z);ukBlast({x,z,r:1.8,fire,smoke,n:.5,s0:0x3a3430,s1:0x8a847c,sa:.5});fxDecal(x,z,2.4,UKT.scorch(),0x140c08,.65,rnd(0,TAU),4);for(let i=0;i<4;i++){const a=rnd(0,TAU),s=rnd(3,6);rock.spawn({x,y:y+.3,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(3,6),s:rnd(.2,.45),life:1.4})}UKS.boom(.45,95,40,.7)}
    return busy||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
UK.sk.mech=[o=>{const e=skMeZ(o);if(e)UK.run(e)},o=>{const e=skMeX(o);if(e)UK.run(e)},o=>{const e=skMeC(o);if(e)UK.run(e)},null];
UK.skPre.mech=[()=>true,null,null,null];

/* ================= Вампір =================
   Z «Кривавий спис»: the spear flies on a dark blood trail shedding drops; every body it pierces bursts in blood and the blood flies back to him
   X «Зграя»: he turns into a crimson mist that streams along the path, the bitten bleed, and he reforms in a burst of blood mist
   C «Висмоктування»: blood is torn out of every victim and pours in streams into his chest, a pool of blood glows under him */
function skVpZ(own){const L=skNew(p=>p.pierce&&p.big&&p.ho&&p.ho.heal);if(!L.length)return null;const K=ukKit(),red=K.field(260,true),mist=K.field(200,false),tag='vpZ';
  const A=L.map(pr=>{skTag(pr,tag);return {pr,R:skTrail(K,0x8a0a18,true),C:skTrail(K,0xff3040)}});UKS.burst(2000,600,.3,.14,'bandpass',1.2);const e={own,K,tag,pos:()=>{const q=A.find(a=>projs.includes(a.pr));return q&&q.pr.mesh?q.pr.mesh.position:own}};
  e.hit=m=>{const y=gY(m.x,m.z)+1.2;for(let i=0;i<8;i++)mist.spawn({x:m.x,y,z:m.z,vx:rnd(-2,2),vz:rnd(-2,2),vy:rnd(0,1.5),g:3,drag:1.5,tile:0,s0:.35,s1:.9,a:.6,col:0x8a0a14,col2:0x3a0408,life:rnd(.5,.8),ground:false});
    for(let i=0;i<5;i++)red.spawn({x:m.x+rnd(-.2,.2),y,z:m.z+rnd(-.2,.2),vx:rnd(-2,2),vy:rnd(1,3),vz:rnd(-2,2),home:own,hy:1.3,hs:9,hk:2.5,tile:2,s0:.26,s1:.08,a:1,col:0xff3040,col2:0x900818,life:1.2,ground:false});fxDecal(m.x,m.z,1.4,UKT.scorch(),0x5a0810,.55,rnd(0,TAU),3);ukMob(m,.1,0,0)};
  e.tick=dt=>{K.tick(dt);skStep(K,dt);let live=0;for(const q of A){const pr=q.pr;if(!projs.includes(pr)||!pr.mesh)continue;live++;const p=pr.mesh.position,d=Math.hypot(pr.vx,pr.vz)||1,px=-pr.vz/d,pz=pr.vx/d;SKV.set(p.x+px*.3,p.y,p.z+pz*.3);SKW.set(p.x-px*.3,p.y,p.z-pz*.3);q.R.push(SKV,SKW);SKV.set(p.x+px*.07,p.y+.02,p.z+pz*.07);SKW.set(p.x-px*.07,p.y+.02,p.z-pz*.07);q.C.push(SKV,SKW);
      if(Math.random()<.6)mist.spawn({x:p.x,y:p.y,z:p.z,vy:-1,g:6,tile:0,s0:.18,s1:.1,a:.7,col:0x8a0a14,life:.4,ground:true})}
    return live>0||K.tick(0)>0};
  e.kill=()=>skKill(K);return e}
UK.tagHit.vpZ=m=>{const e=skNear('vpZ',m);if(e)e.hit(m)};
function skVpX(own,aim){const p0=UK._p0||{x:own.x,z:own.z},K=ukKit(),mist=K.field(300,false),red=K.field(160,true);let end=null;const e={own,K};
  const t0=lead2(aim,10),dx=t0.x-p0.x,dz=t0.z-p0.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
  if(typeof inRect==='function')mobs.forEach(m=>{if(m.dead||(m.def&&m.def.prop))return;if(inRect(m.x,m.z,p0.x,p0.z,ux,uz,d,2.2+(m.r||.5))){const y=gY(m.x,m.z)+1;for(let i=0;i<5;i++)mist.spawn({x:m.x,y,z:m.z,vx:rnd(-1.5,1.5),vz:rnd(-1.5,1.5),vy:rnd(0,1.2),g:2,drag:1.5,tile:0,s0:.3,s1:.8,a:.6,col:0x8a0a14,col2:0x3a0408,life:.6,ground:false});skSparks(red,m.x,y,m.z,5,0xff8090,0xc01020,3,2)}});
  UKS.burst(600,3000,.4,.15,'bandpass',1);for(let i=0;i<5;i++)UKS.tone(rnd(3500,5200),rnd(4500,6800),.05,.02,'square',rnd(0,.4));
  e.tick=dt=>{K.tick(dt);const t=e.t;if(t<.5){const gy=gY(own.x,own.z);for(let i=0;i<5;i++)mist.spawn({x:own.x+rnd(-.5,.5),y:gy+rnd(.6,2.2),z:own.z+rnd(-.5,.5),vx:-ux*rnd(.5,2),vz:-uz*rnd(.5,2),vy:rnd(-.2,.4),drag:1.5,tile:5,s0:.5,s1:1.3,a:.45,col:0x5a0610,col2:0x2a0208,life:rnd(.5,.9),ground:false});return true}
    if(!end){end={t};const gy=gY(own.x,own.z);for(let i=0;i<16;i++){const a=i/16*TAU;mist.spawn({x:own.x+Math.cos(a)*.4,y:gy+rnd(.4,1.8),z:own.z+Math.sin(a)*.4,vx:Math.cos(a)*3,vz:Math.sin(a)*3,vy:rnd(0,.6),drag:2.2,tile:5,s0:.5,s1:1.3,a:.5,col:0x6a0a14,col2:0x2a0408,life:rnd(.5,.8),ground:false})}skSparks(red,own.x,gy+1,own.z,10,0xff8090,0xc01020,4,2)}
    return t-end.t<1||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
function skVpC(own){const c=own.ch;if(!c||c.type!=='drain')return null;const K=ukKit(),red=K.field(360,true),mist=K.field(160,false),dur=c.dur||3;
  const pool=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:UKT.glow(),color:0x6a0410,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,fog:false}));pool.renderOrder=3;K.grp.add(pool);
  const snd=UKS.loop([{type:'lowpass',f:300,q:.9,g:.06},{type:'bandpass',f:1200,q:5,g:.012}],{f:60,g:.04});let end=null;const e={own,K,drain:1};
  e.tick=dt=>{K.tick(dt);const t=e.t,on=!end&&own.ch===c,gy=gY(own.x,own.z);pool.position.set(own.x,gy+.05,own.z);pool.scale.setScalar(2+.2*Math.sin(t*6));
    if(on){pool.material.opacity=.6*ukSm(t/.3);(c.tg||[]).forEach(m=>{if(!m||m.dead)return;const y=gY(m.x,m.z)+1.1;for(let i=0;i<2;i++)red.spawn({x:m.x+rnd(-.3,.3),y:y+rnd(-.3,.3),z:m.z+rnd(-.3,.3),vx:rnd(-1,1),vy:rnd(0,1.5),vz:rnd(-1,1),home:own,hy:1.3,hs:10,hk:3,tile:2,s0:.3,s1:.1,a:1,col:0xff3040,col2:0x900818,life:1.2,ground:false});if(Math.random()<dt*6)mist.spawn({x:m.x,y,z:m.z,vy:.4,drag:1,tile:0,s0:.4,s1:1,a:.45,col:0x8a0a14,col2:0x3a0408,life:.7,ground:false})});
      if(Math.random()<dt*8)red.spawn({x:own.x+rnd(-.4,.4),y:gy+rnd(.8,1.6),z:own.z+rnd(-.4,.4),vy:rnd(.2,.6),tile:6,s0:.3,s1:.05,a:1,col:0xffffff,col2:0xff3040,life:.4,ground:false});if(snd)snd.level(1);UK.light.ask(e,.1,0,0x5a1424);return true}
    if(!end){end={t};if(snd)snd.stop(.5)}pool.material.opacity=Math.max(0,pool.material.opacity-dt*1.5);return t-end.t<1||K.tick(0)>0};
  e.kill=()=>{if(snd)snd.stop(.2);K.kill()};return e}
UK.chMute.add('drain');
UK.mute((k,o)=>k==='hit'&&o&&o.col==='#ff6070'&&o.heal===.6&&typeof P!=='undefined'&&P&&P.ch&&P.ch.type==='drain');
{const _lt=lightning;lightning=function(){if(typeof P!=='undefined'&&P&&P.ch&&P.ch.type==='drain'&&UK.fx.some(q=>q.drain&&q.own===P))return;return _lt.apply(this,arguments)}}
UK.sk.vamp=[o=>{const e=skVpZ(o);if(e)UK.run(e)},(o,L,a)=>UK.run(skVpX(o,a)),o=>{const e=skVpC(o);if(e)UK.run(e)},null];
UK.skPre.vamp=[null,()=>true,null,null];

/* ================= Перевертень =================
   Z «Розрив»: every strike tears three glowing claw slashes through the air, gouges the ground and splashes blood and dust
   X «Стрибок»: dust at the take-off, a smear of dark fur through the air, a landing that cracks the ground with claw marks and throws stones
   C «Виття»: the howl rolls out in pale gold rings and dust waves; every summoned wolf steps out of a burst of dark mist with gold eyes */
function skWfZ(own,aim){const T=skTimes(t=>t.t<1);if(!T.length)return null;const K=ukKit(),red=K.field(200,true),dust=K.field(160,false),ang=Math.atan2(aim.x,aim.z);let next=0;const e={own,K};skPulseMute(e,T);const rb=[];
  e.tick=dt=>{K.tick(dt);skStep(K,dt);const t=e.t;while(next<T.length&&t>=T[next]-1e-6){const i=next++,x=own.x+aim.x*1.8,z=own.z+aim.z*1.8,y=gY(x,z),s=i%2?1:-1;
      for(let k=-1;k<=1;k++){const R=skTrail(K,0xfff0d0),px=-aim.z,pz=aim.x,o=k*.28;for(let q=0;q<=6;q++){const f=q/6,a=(f-.5)*1.6,cx=x+px*(o+Math.sin(a)*s*1.2)+aim.x*Math.cos(a)*.6,cz=z+pz*(o+Math.sin(a)*s*1.2)+aim.z*Math.cos(a)*.6,cy=y+1.6-f*1.1;SKV.set(cx,cy+.05,cz);SKW.set(cx,cy-.05,cz);R.push(SKV,SKW)}}
      fxDecal(x+aim.x*.4,z+aim.z*.4,1.8,UKT.claw(),0x2a1a10,.6,ang,3);skSparks(red,x,y+1,z,8,0xff8090,0xc01020,4,2);for(let k=0;k<4;k++)dust.spawn({x,y:y+.2,z,vx:aim.x*rnd(1,3)+rnd(-1,1),vz:aim.z*rnd(1,3)+rnd(-1,1),vy:rnd(.4,1),drag:1.5,tile:0,s0:.5,s1:1.2,a:.4,col:0xa89878,life:.6});
      mobs.forEach(m=>{if(m.dead||(m.def&&m.def.prop))return;if(Math.hypot(m.x-x,m.z-z)<2+(m.r||.5)){const my=gY(m.x,m.z)+1;dust.spawn({x:m.x,y:my,z:m.z,vy:.6,drag:1,tile:0,s0:.4,s1:.9,a:.5,col:0x8a0a14,life:.5,ground:false});ukMob(m,.1,aim.x*.15,aim.z*.15)}});UKS.burst(3200,900,.14,.1,'bandpass',1.6)}
    return next<T.length||K.tick(0)>0||e.t<.3};
  e.kill=()=>skKill(K);return e}
function skWfX(own){const c=own.ch;if(!c||c.type!=='pounce')return null;const K=ukKit(),dust=K.field(260,false),deb=K.debris('rock',30,hmMat('stone',0x7a6a58)),fur=K.field(120,false);let land=null;const e={own,K};
  for(let i=0;i<10;i++){const a=rnd(0,TAU),s=rnd(2,4);dust.spawn({x:own.x,y:gY(own.x,own.z)+.2,z:own.z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(.4,1),drag:2,tile:0,s0:.6,s1:1.5,a:.42,col:0xa89878,life:.8})}UKS.whoosh(.4,.18,250,1200);
  e.tick=dt=>{K.tick(dt);const t=e.t;if(!land){if(own.ch===c){const y=gY(own.x,own.z)+(own.y||0)+.9;for(let i=0;i<2;i++)fur.spawn({x:own.x+rnd(-.3,.3),y:y+rnd(-.3,.3),z:own.z+rnd(-.3,.3),vy:rnd(-.2,.3),drag:1.5,tile:5,s0:.5,s1:1.1,a:.4,col:0x2a2420,col2:0x4a4038,life:rnd(.4,.6),ground:false});return true}
      land={t};const x=own.x,z=own.z,y=gY(x,z);ukBlast({x,z,r:2,smoke:dust,s0:0x7a6a50,s1:0xb8a890,sa:.5,n:.6});ukWave(x,z,1,4,.6,0xb8a888,.55);fxDecal(x,z,3,UKT.cracks(),0x1a1008,.7,rnd(0,TAU),4);
      for(let k=0;k<4;k++){const a=k/4*TAU+.4;fxDecal(x+Math.sin(a)*.9,z+Math.cos(a)*.9,1.4,UKT.claw(),0x1a1008,.6,a,4)}for(let i=0;i<8;i++){const a=rnd(0,TAU),s=rnd(3,6);deb.spawn({x,y:y+.2,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(3,6),s:rnd(.2,.45),life:1.4})}
      UKS.boom(.7,90,35,.8);UKS.burst(500,120,.4,.15,'lowpass',.8);return true}
    return t-land.t<1.5||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
function skWfC(own){const W=allies.slice(UK._al||0).filter(a=>a.kind==='wolfpet');const K=ukKit(),dust=K.field(240,false),gl=K.field(120,true);
  for(let i=0;i<3;i++)timers.push({t:i*.09,fn:()=>{if(own){ukGround(own.x,own.z,1+i*1.2,6+i,.45,0xfff0c0,.55-i*.12,UKT.ring(),true);ukWave(own.x,own.z,1,6+i*1.5,.7,0xb8a888,.5-i*.1)}}});
  W.forEach(w=>{const y=gY(w.x,w.z);for(let i=0;i<10;i++){const a=rnd(0,TAU);dust.spawn({x:w.x+Math.cos(a)*.3,y:y+rnd(.2,1.2),z:w.z+Math.sin(a)*.3,vx:Math.cos(a)*2,vz:Math.sin(a)*2,vy:rnd(.3,1),drag:1.5,tile:5,s0:.5,s1:1.3,a:.5,col:0x2a2420,col2:0x4a4038,life:rnd(.7,1.1),ground:false})}
    for(let s=-1;s<=1;s+=2)gl.spawn({x:w.x+s*.12,y:y+.9,z:w.z,tile:2,s0:.6,s1:.1,a:1,col:0xffe080,col2:0xffa020,life:.5,ground:false})});
  mobs.forEach(m=>{if(m.dead||(m.def&&m.def.prop))return;if(Math.hypot(m.x-own.x,m.z-own.z)<6+(m.r||.5)){ukMob(m,.12,0,0);dust.spawn({x:m.x,y:gY(m.x,m.z)+.3,z:m.z,vy:.5,drag:1.5,tile:0,s0:.5,s1:1.2,a:.4,col:0xb8a888,life:.7})}});
  UKS.tone(380,560,.5,.06,'sawtooth');UKS.tone(560,300,1,.05,'sawtooth',.45);UKS.burst(300,900,.8,.12,'bandpass',.9);const e={own,K};e.tick=dt=>{K.tick(dt);return e.t<.4||K.tick(0)>0};e.kill=()=>K.kill();return e}
UK.chMute.add('pounce');
UK.sk.wolf=[(o,L,a)=>{const e=skWfZ(o,a);if(e)UK.run(e)},o=>{const e=skWfX(o);if(e)UK.run(e)},o=>UK.run(skWfC(o)),null];
UK.skPre.wolf=[null,null,()=>true,null];
