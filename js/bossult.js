/* bossult.js — the remastered look for boss attacks.
   Every boss blow that lands (circles, lines and cones of the boss kit, which also drive grids, sectors and chases) gets a real impact in the boss's element:
   fire and smoke, dust and stones, ice and crystal shards, poison mist, holy light, splashes of water, necrotic smoke and bones, void smoke, blood, lightning.
   Boss bolts and novas carry a glowing trail and burst where they end. The plain rings, shockwaves and puffs of those blows are replaced.
   Visual only: telegraphs, timings, damage, gaps and cover stay exactly as they were. */
const BU={e:null,snd:0,pr:[]};
const BU_EL={treant:'nature',scorpion:'earth',bear3:'earth',dragon:'ice',hydra:'poison',ashlord:'fire',archon:'crystal',leviathan:'water',archangel:'holy',deadking:'necro',keeper:'time',valdek:'blood',sleeper:'void',firstgod:'flesh',voidlord:'void'};
const BU_PAL={
  fire:{c0:0xfff0b0,c1:0xff4a10,s0:0x2a1a14,s1:0x6a5a50,glow:0xff6a20,dec:0x140804,tex:'scorch',deb:'rock',fire:1,smoke:1},
  earth:{c0:0xffe8c0,c1:0xd0903a,s0:0x6a5a48,s1:0xb8a890,glow:0xffa040,dec:0x1a1008,tex:'cracks',deb:'rock',smoke:1,dust:1},
  nature:{c0:0xe0ffb0,c1:0x6ad040,s0:0x4a4a28,s1:0x9a9a60,glow:0x9aff70,dec:0x1a2008,tex:'cracks',deb:'rock',leaf:1,dust:1},
  poison:{c0:0xe0ff90,c1:0x40b010,s0:0x2a4a14,s1:0x5a8a30,glow:0x80ff40,dec:0x1a3008,tex:'scorch',mist:1},
  ice:{c0:0xffffff,c1:0x6ac8ff,s0:0x8aa8c0,s1:0xd8e8f8,glow:0x7ad0ff,dec:0x2a4a6a,tex:'cracks',deb:'shard',shard:1},
  crystal:{c0:0xffffff,c1:0xc070ff,s0:0x6a5a8a,s1:0xb8a8d8,glow:0xd090ff,dec:0x2a1a3a,tex:'cracks',deb:'shard',shard:1},
  water:{c0:0xeafcff,c1:0x3a9ad0,s0:0x9ac8e0,s1:0xe0f4ff,glow:0x5ac0ff,dec:0x1a3a5a,tex:'ring',splash:1},
  holy:{c0:0xffffff,c1:0xffc040,s0:0xd8c8a0,s1:0xfff0d0,glow:0xffd060,dec:0x6a5020,tex:'rays',pillar:1},
  necro:{c0:0xb0ffc8,c1:0x20c050,s0:0x1a2018,s1:0x3a4a3a,glow:0x40ff80,dec:0x0a1a10,tex:'cracks',deb:'bone',smoke:1},
  time:{c0:0xfff4d0,c1:0x60a0ff,s0:0x8a8aa0,s1:0xd0d0e8,glow:0xffd890,dec:0x2a2a3a,tex:'rune',shard:1},
  blood:{c0:0xff8090,c1:0x8a0010,s0:0x3a0408,s1:0x7a0a18,glow:0xff2030,dec:0x3a0408,tex:'scorch',mist:1},
  void:{c0:0xff90f0,c1:0x6020a0,s0:0x1a0a24,s1:0x3a2a4a,glow:0xc050ff,dec:0x10061a,tex:'cracks',smoke:1},
  flesh:{c0:0xff9080,c1:0x9a1020,s0:0x2a0a10,s1:0x6a2a30,glow:0xff4050,dec:0x2a0408,tex:'cracks',mist:1,smoke:1},
  lightning:{c0:0xffffff,c1:0x5ab8ff,s0:0x3a3a44,s1:0x7a7a88,glow:0x7ac8ff,dec:0x0a0c14,tex:'scorch',bolt:1}};
/* element from a colour the attack names for its impact */
function buHue(col){const c=new THREE.Color(col),h={};c.getHSL(h);const H=h.h*360,S=h.s,L=h.l;
  if(S<.2)return L>.7?'holy':'earth';if(H<15||H>=345)return L<.3?'blood':'fire';if(H<45)return 'fire';if(H<70)return 'holy';if(H<160)return 'poison';
  if(H<200)return L>.6?'ice':'water';if(H<250)return L>.78?'lightning':'ice';if(H<300)return 'void';return 'crystal'}
function buBoss(x,z){let best=null,bd=45;for(const m of mobs){if(m.dead||!m.def||!(m.def.boss||m.def.mini))continue;const d=Math.hypot(m.x-x,m.z-z);if(d<bd){bd=d;best=m}}return best}
function buElem(x,z,o){if(o&&o.col2!=null)return buHue(o.col2);const b=buBoss(x,z);if(b&&BU_EL[b.type])return BU_EL[b.type];return buHue((o&&o.col)||0xff3020)}
function buKit(){if(BU.e&&UK.fx.includes(BU.e))return BU;const K=ukKit();Object.assign(BU,{K,fire:K.field(520,true),smoke:K.field(420,false),sp:K.field(420,true),mist:K.field(320,false),
    rock:K.debris('rock',90,hmMat('stone',0x7a6a58)),shard:K.debris('shard',70,hmMat('crystal',0xdff0ff,{e:0x6ab8ff,ei:.8})),bone:K.debris('bone',40,hmMat('bone',0xe2dac4)),pr:[]});
  const e={own:null,K};e.tick=dt=>{K.tick(dt);BU.snd=Math.max(0,BU.snd-dt*6);buProj(dt);return true};e.kill=()=>{K.kill();BU.e=null;BU.pr=[]};UK.run(e);BU.e=e;return BU}
/* one landing blow */
function buImpact(x,z,r,el,k=1){const B=buKit(),Pl=BU_PAL[el]||BU_PAL.earth,y=gY(x,z),n=Math.min(1.6,(.45+r*.22))*k;r=Math.max(.8,r);
  fxDecal(x,z,r*1.5,UKT[Pl.tex](),Pl.dec,.65,rnd(0,TAU),5);ukGlow(x,z,r*.85,Pl.glow,.7,1.1,UKT.cracks(),q=>Math.min(1,q/.04)*Math.pow(1-q,1.4));
  if(Pl.fire||Pl.smoke)ukBlast({x,z,r:Math.max(1,r*.75),fire:Pl.fire?B.fire:null,smoke:B.smoke,n:n*.6,c0:Pl.c0,c1:Pl.c1,s0:Pl.s0,s1:Pl.s1,sa:.5,rise:.7});
  if(Pl.dust||Pl.fire)ukWave(x,z,1,r*1.3,.8,Pl.s1,.5);
  skSparks(B.sp,x,y+.4,z,Math.round(12*n),Pl.c0,Pl.c1,4+r,3.5);
  const D=Pl.deb==='shard'?B.shard:Pl.deb==='bone'?B.bone:Pl.deb?B.rock:null;if(D)for(let i=0;i<Math.round(7*n);i++){const a=rnd(0,TAU),s=rnd(2,4+r);D.spawn({x:x+Math.cos(a)*r*.3,y:y+.3,z:z+Math.sin(a)*r*.3,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(3,7),s:rnd(.25,.6),life:rnd(1.2,2)})}
  if(Pl.mist)for(let i=0;i<Math.round(12*n);i++){const a=rnd(0,TAU),s=rnd(1.5,3.5);B.mist.spawn({x:x+Math.cos(a)*r*.4,y:y+.3,z:z+Math.sin(a)*r*.4,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(.3,1),drag:1.4,up:.3,tile:5,s0:.7,s1:1.9,a:.45,col:Pl.s0,col2:Pl.s1,life:rnd(1,1.6),ground:false})}
  if(Pl.splash){for(let i=0;i<Math.round(16*n);i++){const a=rnd(0,TAU),s=rnd(2,5);B.mist.spawn({x,y:y+.3,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(4,8),g:14,tile:0,s0:.3,s1:.15,a:.8,col:0xeafcff,col2:0x8ac8e8,life:rnd(.6,1),ground:false})}ukGround(x,z,.5,r*1.3,.5,0xeafcff,.6,UKT.ring(),true)}
  if(Pl.leaf)for(let i=0;i<Math.round(8*n);i++){const a=rnd(0,TAU),s=rnd(2,5);B.mist.spawn({x,y:y+.5,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(1,3),g:2,drag:1.5,tile:1,s0:.26,s1:.2,a:.95,col:i%2?0x9ac050:0x5a8a30,rot:rnd(0,TAU),vrot:rnd(-8,8),life:rnd(.8,1.3),ground:false})}
  if(Pl.shard)for(let i=0;i<Math.round(12*n);i++){const a=rnd(0,TAU),s=rnd(2,6);B.sp.spawn({x,y:y+.4,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(2,6),g:10,tile:3,rot:rnd(0,TAU),vrot:rnd(-10,10),s0:.36,s1:.12,a:1,col:Pl.c0,col2:Pl.c1,life:rnd(.5,.9),ground:false})}
  if(Pl.pillar){ukGround(x,z,.3,r*1.4,.4,Pl.glow,.8,UKT.rays(),true);for(let i=0;i<Math.round(14*n);i++){const a=rnd(0,TAU),q=Math.sqrt(Math.random())*r*.6;B.sp.spawn({x:x+Math.cos(a)*q,y:y+.2,z:z+Math.sin(a)*q,vy:rnd(6,12),drag:.6,tile:7,rot:0,s0:1.4,s1:.4,a:.9,col:0xffffff,col2:Pl.c1,life:rnd(.35,.6),ground:false})}}
  if(Pl.bolt)for(let i=0;i<2;i++)afxBolt(x+rnd(-1,1),y+11,z+rnd(-1,1),x,y+.2,z,i?0xffffff:0x8fd0ff,.2,i?.12:.26,.5);
  if(r>=2.8&&ukNear(x,z))UK.light.ask(B,0,.35,Pl.glow);
  if(BU.snd<3){BU.snd++;UKS.boom(.25+Math.min(r,6)*.1,90,32,.7+Math.min(r,6)*.08);if(Pl.fire)UKS.crackle(.3,.08);else if(Pl.shard)UKS.burst(6000,2400,.25,.06,'highpass',.8);else if(Pl.splash)UKS.burst(1800,300,.4,.12,'bandpass',.7);else if(Pl.mist)UKS.burst(900,300,.5,.08,'bandpass',.8);else if(Pl.bolt)UKS.burst(3600,400,.2,.14,'bandpass',.9)}}
/* the plain ring, shockwave and puffs of a boss blow that the impact above replaces */
['ringFx','shockwave','burst','dustPuff','arcFx'].forEach(n=>{const f=window[n];if(typeof f==='function'){const g=function(){if(UK.qa>0)return;return f.apply(this,arguments)};window[n]=g}});
UK.qa=0;
function buWrapTimer(n0,run){if(timers.length<=n0)return;const tm=timers[timers.length-1],f=tm.fn;tm.fn=function(){UK.qa++;try{return f.apply(this,arguments)}finally{UK.qa--;try{run()}catch(e){}}}}
{const _ac=aoeCircle;aoeCircle=function(x,z,r,delay,dmg,o={}){const n0=timers.length,res=_ac.apply(this,arguments);try{if(BU.cap)BU.cap.push({k:'circle',x,z,r,delay});if(o&&o.pct){const el=buElem(x,z,o);buWrapTimer(n0,()=>buImpact(x,z,r,el))}}catch(e){}return res}}
{const _al=aoeLine;aoeLine=function(x,z,ux,uz,len,wid,delay,dmg,o={}){const n0=timers.length,res=_al.apply(this,arguments);try{if(BU.cap)BU.cap.push({k:'line',x,z,ux,uz,len,wid,delay});if(o&&o.pct){const el=buElem(x+ux*len/2,z+uz*len/2,o);buWrapTimer(n0,()=>{const Pl=BU_PAL[el]||BU_PAL.earth,ang=Math.atan2(ux,uz),st=Math.max(1.6,wid*.8);
      for(let d=st*.5;d<len;d+=st){const px=x+ux*d,pz=z+uz*d;buImpact(px,pz,Math.max(.9,wid*.55),el,.55)}
      const B=buKit(),y=gY(x,z);for(let i=0;i<Math.round(len*2);i++){const d=rnd(0,len),s=rnd(-wid/2,wid/2),px=x+ux*d-uz*s,pz=z+uz*d+ux*s;B.sp.spawn({x:px,y:gY(px,pz)+.3,z:pz,vy:rnd(2,5),drag:.8,tile:7,rot:0,s0:.9,s1:.3,a:.85,col:Pl.c0,col2:Pl.c1,life:rnd(.3,.5),ground:false})}})}}catch(e){}return res}}
{const _an=aoeCone;aoeCone=function(x,z,ux,uz,spread,r,delay,dmg,o={}){const n0=timers.length,res=_an.apply(this,arguments);try{if(o&&o.pct){const el=buElem(x+ux*r/2,z+uz*r/2,o);buWrapTimer(n0,()=>{const B=buKit(),Pl=BU_PAL[el]||BU_PAL.earth,ang=Math.atan2(ux,uz),y=gY(x,z);
      for(let i=0;i<Math.round(28+r*6);i++){const a=ang+rnd(-spread/2,spread/2),s=rnd(r*1.2,r*2.4),F=Pl.fire?B.fire:B.sp;F.spawn({x:x+Math.sin(a)*.8,y:y+rnd(.3,1.2),z:z+Math.cos(a)*.8,vx:Math.sin(a)*s,vz:Math.cos(a)*s,vy:rnd(.5,2),drag:2.2,tile:Pl.fire?4:(Pl.shard?3:2),rot:rnd(-.4,.4),s0:rnd(.6,1.1),s1:.15,a:.9,col:Pl.c0,col2:Pl.c1,life:rnd(.35,.6),ground:false})}
      for(let k=1;k<=3;k++){const d=r*k/3.4,a=ang+rnd(-spread/4,spread/4);fxDecal(x+Math.sin(a)*d,z+Math.cos(a)*d,Math.max(1.4,d*spread*.7),UKT[Pl.tex](),Pl.dec,.55,ang,4)}
      ukGlow(x+ux*r*.45,z+uz*r*.45,r*.45,Pl.glow,.55,.9);if(Pl.smoke||Pl.mist)for(let i=0;i<10;i++){const a=ang+rnd(-spread/2,spread/2),d=rnd(r*.3,r);B.smoke.spawn({x:x+Math.sin(a)*d,y:y+.6,z:z+Math.cos(a)*d,vy:rnd(.6,1.4),up:.4,drag:.8,tile:5,s0:.8,s1:2,a:.35,col:Pl.s0,col2:Pl.s1,life:rnd(1,1.6),ground:false})}
      if(BU.snd<3){BU.snd++;UKS.burst(500,120,.5,.18,'lowpass',.8)}})}}catch(e){}return res}}
/* boss bolts: a glowing trail in the boss's element and a small burst where each one ends */
{const _es=eShoot;eShoot=function(x,z,tx,tz,spd,dmg,o={}){const n0=projs.length,res=_es.apply(this,arguments);try{if(o&&o.pct&&projs.length>n0){const pr=projs[projs.length-1];buKit();BU.pr.push({pr,el:buElem(x,z,o),last:null})}}catch(e){}return res}}
function buProj(dt){if(!BU.pr.length)return;for(let i=BU.pr.length-1;i>=0;i--){const q=BU.pr[i],pr=q.pr,Pl=BU_PAL[q.el]||BU_PAL.earth;
    if(projs.includes(pr)&&pr.mesh){const p=pr.mesh.position;q.last={x:p.x,y:p.y,z:p.z};if(Math.random()<.8)BU.sp.spawn({x:p.x+rnd(-.1,.1),y:p.y+rnd(-.1,.1),z:p.z+rnd(-.1,.1),vx:-pr.vx*.05,vz:-pr.vz*.05,tile:Pl.shard?3:2,rot:rnd(0,TAU),s0:.5,s1:.08,a:.9,col:Pl.c0,col2:Pl.c1,life:.22,ground:false});
      if(Pl.fire&&Math.random()<.4)BU.fire.spawn({x:p.x,y:p.y,z:p.z,vy:.4,tile:4,s0:.5,s1:.1,a:.8,col:Pl.c0,col2:Pl.c1,rot:rnd(-.4,.4),life:.2,ground:false});continue}
    BU.pr.splice(i,1);if(q.last){const l=q.last;skSparks(BU.sp,l.x,l.y,l.z,8,Pl.c0,Pl.c1,4,2);if(Pl.mist||Pl.smoke)BU.smoke.spawn({x:l.x,y:l.y,z:l.z,vy:.5,drag:1,tile:5,s0:.4,s1:1,a:.35,col:Pl.s0,col2:Pl.s1,life:.7,ground:false})}}}
/* the hero's own hit feedback (a shield breaking) is never muted by the above */
{const _hp=hurtPlayer;hurtPlayer=function(){const q=UK.qa;UK.qa=0;try{return _hp.apply(this,arguments)}finally{UK.qa=q}}}
/* ghost copies of bosses and heroes are removed by a timer; when the world is cleared first (a new area, a restart) the timer is gone, so they are removed here */
const BU_TMP=new Set();
{const _cw=clearWorld;clearWorld=function(){BU_TMP.forEach(o=>{if(o.parent)o.parent.remove(o)});BU_TMP.clear();return _cw.apply(this,arguments)}}

/* ================= boss ultimates =================
   when a boss starts its ultimate it gathers its element: a column of light in its colour rises round it, a sigil turns under it, motes stream into it from
   all around, smoke of its element boils off and the world takes its tint for the whole attack. Some ultimates add their own picture on top:
   the Ash Lord's black sun hangs over the target with a burning corona and rains embers, the Archangel's judgement cross rises as two walls of light,
   the dragon's eclipse brings a snowstorm across the whole arena. */
function buUltFx(m,T){const el=BU_EL[m.type]||'void',Pl=BU_PAL[el]||BU_PAL.void,K=ukKit(),gl=K.field(300,true),sm=K.field(160,false),R=(m.r||2);
  const col=K.shell({shape:0,r0:R*1.7,r1:R*1.1,H:R*2.2,add:1,hot:1.4,col:Pl.glow,dust:Pl.c0,dustH:.2,hi:0xffffff,bands:5,k:2,rise:4,speed:4,band:.5,fil:.6,op:0,near:.7,steep:.95,ro:6});
  const rim=K.shell({shape:1,r0:R*2,H:R*2,add:1,fres:1,hot:1.4,col:Pl.glow,hi:0xffffff,bands:5,k:2,rise:3,speed:4,op:0,near:1,steep:0,ro:6,seg:28,rings:10});
  const sig=u3Disc(K,UKT.rune(),Pl.glow);UKS.tone(70,150,1.3,.07,'sawtooth');UKS.burst(180,1400,1.3,.16,'bandpass',.8);UKS.boom(.6,60,28,1.6,.2);const e={own:m,K};
  e.tick=dt=>{K.tick(dt);const t=e.t,g=ukSm(t/.4)*(1-ukSm((t-T+.6)/.6)),y=gY(m.x,m.z);
    col.m.position.set(m.x,y,m.z);col.u.uCenter.value.set(m.x,y,m.z);col.u.uOp.value=.4*g*(t<1.4?1:.3);rim.m.position.set(m.x,y,m.z);rim.u.uCenter.value.set(m.x,y,m.z);rim.u.uPh.value+=dt*3;rim.u.uOp.value=.6*g*(.75+.25*Math.sin(t*5));
    sig.position.set(m.x,y+.08,m.z);sig.scale.setScalar(R*2.6);sig.rotation.y+=dt*.8;sig.material.opacity=.65*g;
    if(t<1.6&&Math.random()<dt*70){const a=rnd(0,TAU),r=rnd(5,11);gl.spawn({x:m.x+Math.cos(a)*r,y:y+rnd(.3,5),z:m.z+Math.sin(a)*r,home:{x:m.x,z:m.z,y:0},hy:R*1.2,hs:11,hk:3,tile:2,s0:.38,s1:.08,a:1,col:Pl.c0,col2:Pl.c1,life:1.4,ground:false})}
    if(Math.random()<dt*6*g){const a=rnd(0,TAU);sm.spawn({x:m.x+Math.cos(a)*R,y:y+.3,z:m.z+Math.sin(a)*R,vx:Math.cos(a)*1.5,vz:Math.sin(a)*1.5,vy:rnd(1,2.2),up:.5,drag:.8,tile:5,s0:1,s1:2.6,a:.3,col:Pl.s0,col2:Pl.s1,life:rnd(1.4,2),ground:false})}
    if(m.dead)return K.tick(0)>0;UK.light.ask(e,.16*g,t<.2?.4*(1-t/.2):0,Pl.glow);return t<T||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
function buBlackSun(c){const K=ukKit(),fire=K.field(260,true),x=c.x,z=c.z,y=gY(x,z),T=c.delay,cy=y+9;
  const core=new THREE.Mesh(hmG('uk_core',()=>new THREE.SphereGeometry(1.05,24,16)),new THREE.MeshBasicMaterial({color:0x000000}));K.grp.add(core);
  const cor=[1,-1].map(sg=>K.shell({shape:1,r0:2.4,H:2.4*sg,add:1,fres:1,hot:1.6,col:0xff6a20,hi:0xffe0a0,bands:5,k:2,rise:3,speed:5,op:0,near:1,steep:0,ro:7,seg:28,rings:10}));
  const gl=u3Disc(K,UKT.glow(),0xff5010);const e={own:null,K};
  e.tick=dt=>{K.tick(dt);const t=e.t,g=ukSm(t/.6),q=Math.min(1,t/T),s=.6+1.4*ukSm(q);core.position.set(x,cy,z);core.scale.setScalar(2*s);cor.forEach(o=>{o.m.position.set(x,cy,z);o.u.uCenter.value.set(x,cy,z);o.u.uGrow.value=s;o.u.uPh.value+=dt*4;o.u.uOp.value=1.1*g*(t<T?1:Math.max(0,1-(t-T)/.4))});
    gl.position.set(x,y+.07,z);gl.scale.setScalar(4.6*(.5+.5*q));gl.material.opacity=(t<T?.55*g*(.8+.2*Math.sin(t*9)):Math.max(0,gl.material.opacity-dt*2));
    if(t<T&&Math.random()<dt*40){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*4.2;fire.spawn({x:x+Math.cos(a)*r,y:cy-1,z:z+Math.sin(a)*r,vy:-rnd(5,9),tile:i3b(),rot:Math.PI+rnd(-.3,.3),s0:.5,s1:.2,a:.95,col:0xffd070,col2:0xff3a08,life:rnd(.8,1.2),ground:true})}
    if(t>T)core.visible=false;return t<T+.6||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
const i3b=()=>Math.random()<.5?2:4;
function buCross(L){const K=ukKit(),sp=K.field(220,true),W=L.map(l=>({l,w:u3Wall(K,l.x,l.z,l.ux,l.uz,l.len,0xffe8a0)}));const T=L[0].delay;const e={own:null,K};
  e.tick=dt=>{K.tick(dt);const t=e.t;W.forEach(({l,w})=>{if(t<T){w.scale.y=.4;w.material.opacity=.12+.1*Math.sin(t*12)}else{const k=Math.min(1,(t-T)/.6);w.scale.y=1+9*(1-Math.pow(1-k,2));w.material.opacity=1.2*Math.pow(1-k,1.3)}
      if(t>=T&&t<T+.4&&Math.random()<.9){const d=rnd(0,l.len),px=l.x+l.ux*d,pz=l.z+l.uz*d;sp.spawn({x:px,y:gY(px,pz)+.2,z:pz,vy:rnd(8,14),tile:7,rot:0,s0:1.6,s1:.4,a:.9,col:0xffffff,col2:0xffc040,life:rnd(.4,.6),ground:false})}});
    if(t>=T&&!e.fl){e.fl=1;UKS.boom(1.2,90,30,1.4);UKS.burst(3000,600,.6,.15,'bandpass',.8)}UK.light.ask(e,0,t>=T&&t<T+.3?.6:0,0xffe0a0);return t<T+.8||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
function buSnow(T){const K=ukKit(),sn=K.field(ukLow()?160:360,true);const e={own:null,K};
  e.tick=dt=>{K.tick(dt);const t=e.t,g=ukSm(t/.8)*(1-ukSm((t-T+1)/1));const n=dt*(ukLow()?90:220)*g;for(let i=0;i<n;i++){const x=rnd(-A.w/2,A.w/2),z=rnd(-A.d/2,A.d/2);sn.spawn({x,y:gY(x,z)+rnd(5,9),z,vx:9,vy:-5,vz:rnd(-1,1),tile:7,rot:Math.PI*.18,s0:.9,s1:.9,a:.45,col:0xf0f8ff,col2:0xc8e0ff,life:.9,fin:.1,fout:.2,ground:false})}
    UK.light.ask(e,.12*g,0,0x8ab0e0);return t<T||K.tick(0)>0};
  e.kill=()=>K.kill();return e}
BU.ULT={hydra:6.7,ashlord:4.6,archon:6.4,leviathan:7.1,archangel:2.6,deadking:5,keeper:4.2,valdek:5.2,sleeper:7};
[typeof HYDRA!=='undefined'?HYDRA:null,typeof ASH!=='undefined'?ASH:null,typeof ARCH!=='undefined'?ARCH:null,typeof LEVI!=='undefined'?LEVI:null,typeof ANGEL!=='undefined'?ANGEL:null,
 typeof KING!=='undefined'?KING:null,typeof KEEP!=='undefined'?KEEP:null,typeof VALD!=='undefined'?VALD:null,typeof SLEEP!=='undefined'?SLEEP:null].forEach(Tb=>{if(!Tb||typeof Tb.ult!=='function'||Tb.ult._bu)return;const f=Tb.ult;
  Tb.ult=function(m){const prev=BU.cap;BU.cap=[];let r;try{r=f.apply(this,arguments)}finally{const cap=BU.cap;BU.cap=prev;if(prev)prev.push(...cap);try{if(m&&!(typeof COOP!=='undefined'&&COOP.replay&&false)){UK.run(buUltFx(m,BU.ULT[m.type]||5));
      if(m.type==='ashlord'){const c=cap.find(q=>q.k==='circle'&&Math.abs(q.r-4.2)<.01);if(c)UK.run(buBlackSun(c))}
      if(m.type==='archangel'){const L=cap.filter(q=>q.k==='line'&&q.len>=50);if(L.length)UK.run(buCross(L))}}}catch(e){}}return r};Tb.ult._bu=1});
if(typeof drgEclipse==='function'){const f=drgEclipse;drgEclipse=function(m){const r=f.apply(this,arguments);try{UK.run(buUltFx(m,2.2));UK.run(buSnow(8.6))}catch(e){}return r}}
if(typeof godNull==='function'){const f=godNull;godNull=function(m){const r=f.apply(this,arguments);try{UK.run(buUltFx(m,4.6))}catch(e){}return r}}

