/* bossult2.js — every boss skill as an anime battle beat.
   Each skill a boss uses now plays in four acts:
   1) the charge: as the boss winds up, its element gathers on it — a rim of light swells around its body, motes rush in, a rune turns under its feet,
      smoke of its element boils off, and for big moves a column of light climbs it and the arena darkens a little; on release a ring bursts from its feet,
      streaks fly out and the light flashes;
   2) the build-up on the arena: in every circle it marked energy spirals inward and a glow swells and pulses faster until the blow, along every line motes
      rush onto a seam that brightens, into every cone the element gathers at its root;
   3) the strike: a pillar of light falls from the sky onto each circle (holy, lightning, void, crystal, time, ice, death) or the ground erupts upward
      (earth, nature, fire, poison, blood, flesh, water); each line is cut by a white-hot slash that splits apart; each cone flashes as a fan of rays with
      a stream of its element;
   4) the blow itself (bossult.js): a full impact in the boss's element.
   Travelling walls carry spray, foam or wisps along their crest (never in their gap), ring waves carry their element along the wall (never in the gaps),
   lingering boss zones bubble, burn or freeze, a boss that charges, leaps or rams leaves a trail and a scarred track, and when a boss enters a new phase
   it powers up with a burst and keeps a living aura of its element for the rest of the fight.
   The same layers follow a skill into its later beats (timed volleys, chained strikes), and the guest in a two-player game sees the charge and the
   build-up too. Visual only: telegraphs, timings, damage, gaps, safe ground and cover stay exactly as they were. */
const BU2={last:new Map(),zones:[],rings:[],waves:[],mw:[],rw:[],pend:[],e:null};
BU_EL.cardinal='void';
const BU_SKILLS=['hydAcid','hydBite2','hydRoots','hydRegrow','ashCut','ashCore','ashClones','ashFuneral','arcBeam','arcMatrix','levRocks','levWave','levWhirl','levTail','angSpear','angFeathers','angWing',
  'kingRanks','kingMark','kingScythe','keepMarks','keepRewind','keepHaste','keepHands','valDash','valShadow','valThrusts','valTrail','valDouble','slpCover','slpPulse','slpHand','slpCollapse','godAxiom','godErase',
  'treCross','trePalm','treSpears','treJudge','treEdge','scoClaw','scoCross','scoBurrow','scoSting','scoHop','bearCover','bearBite','bearSpit','bearRoar','bearCombo','drgCover','drgBreath','drgStorm','drgSpears',
  'wcBreaker','wcRaid','shMark','shStorm','trRam','trRam2','godSlam','godFingers','godQuake','godGrab','godRocks',
  'cardKeySlash','cardChain','cardBell','cardTriSeal','cardStep','cardRoom','cardThreeBells','cardLastSeal'];
const BU2_NOWIND=new Set(['dizzy','dead','skid','ult']);
const BU2_BIG=new Set(['roar','rage','summon','raise','rise','command','breath','beam','gaze','swarm','shatter','seal','bell','absorb','exec','wave','final','transform','phase','gust','slam']);
const BU2_POW=new Set(['phase','transform','final']);
const BU2_SKY=new Set(['holy','lightning','void','crystal','time','ice','necro']);
const buEl2=m=>(m&&BU_EL[m.type])||buHue((m&&m.def&&m.def.col)||0xff6040);
const buQ=()=>(typeof hmLow==='function'&&hmLow())?.5:1;
const buIsBoss=m=>!!(m&&m.def&&(m.def.boss||m.def.mini));
/* screen roll for a streak flying along the ground direction (dx,dz); PI/2 stands it up */
const bu2R=(dx,dz)=>Math.atan2(-dz,dx);
function bu2Under(geo,col){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:UKT.glow(),color:col,transparent:true,opacity:0,depthWrite:false,depthTest:false,side:THREE.DoubleSide,fog:false}));m.renderOrder=8;m.visible=false;return m}
function bu2Gq(tex,col,strip,top){const m=new THREE.Mesh(strip?hmG('bu_strip',()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,.5)):hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),
  new THREE.MeshBasicMaterial({map:tex,color:col,transparent:true,opacity:0,depthWrite:false,depthTest:!top,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,fog:false}));m.renderOrder=top?9:4;return m}
/* the layer's own particle pools, so it never starves the impacts of theirs */
function bu2Kit(){if(BU2.e&&UK.fx.includes(BU2.e))return BU2;const K=ukKit();Object.assign(BU2,{K,sp:K.field(760,true),fire:K.field(300,true),smoke:K.field(340,false),mist:K.field(320,false)});
  const e={own:null,K};e.tick=dt=>{K.tick(dt);try{buLive(dt)}catch(er){}return true};e.kill=()=>{K.kill();BU2.e=null};UK.run(e);BU2.e=e;return BU2}

/* ---------- 1) the charge on the boss ---------- */
function buWind(m,el,o={}){const now=performance.now();if(!o.force&&now-(BU2.last.get(m)||0)<350)return;BU2.last.set(m,now);
  const B=bu2Kit(),Pl=BU_PAL[el]||BU_PAL.void,R=clamp(m.r||2,1.2,4),W=clamp(o.w||.6,.3,1.5),pow=!!o.pow,big=!!o.big||pow,q=buQ(),K=ukKit();
  const dome=K.shell({shape:1,r0:R*(pow?1.9:big?1.6:1.45),H:R*(pow?2.6:big?2.1:1.7),add:1,fres:1,hot:1.5,col:Pl.glow,hi:0xffffff,bands:5,k:2,rise:3,speed:5,op:0,near:1,steep:0,grow:0,growMin:.5,ro:6,seg:28,rings:10});
  const col=big?K.shell({shape:0,r0:R*(pow?1.5:.95),r1:R*(pow?.8:.55),H:R*(pow?7:4.2),add:1,hot:1.4,col:Pl.glow,dust:Pl.c0,dustH:.2,hi:0xffffff,bands:4,k:2,rise:5,speed:6,band:.55,fil:.6,op:0,near:.6,steep:.9,ro:6,seg:24,rings:12}):null;
  const rs=R*(pow?3.4:2.2),rune=bu2Gq(UKT.rune(),Pl.glow);rune.scale.setScalar(rs);rune.visible=pow||W<=.8;K.grp.add(rune);
  UKS.tone(110,big?520:340,W+.1,big?.05:.034,'sawtooth',0,W*.8);
  let fired=false,acc=0,y=gY(m.x,m.z);const e={own:null,K},END=W+(pow?.9:.42);
  e.tick=dt=>{K.tick(dt);const t=e.t;if(!m.dead)y=gY(m.x,m.z);for(const s of [dome,col])if(s){s.m.position.set(m.x,y,m.z);s.u.uCenter.value.set(m.x,y,m.z);s.u.uPh.value+=dt*4.5}
    rune.position.set(m.x,y+.08,m.z);const k=Math.min(1,t/W),pul=.8+.2*Math.sin(t*(8+k*16));rune.rotation.y+=dt*(1+k*5);
    if(t<W){const g=ukSm(k);dome.u.uGrow.value=g;dome.u.uOp.value=(.16+.44*k)*pul*(pow?.8:1);if(col){col.u.uGrow.value=g;col.u.uOp.value=.38*k*pul}rune.material.opacity=.55*k*pul;
      if(big&&ukNear(m.x,m.z))UK.light.ask(e,.1*k,0,Pl.glow);
      if(!m.dead){acc+=dt*(16+46*k)*q*(pow?1.7:1);while(acc>=1){acc--;const a=rnd(0,TAU),rr=rnd(R*2.2,R*4.6);B.sp.spawn({x:m.x+Math.cos(a)*rr,y:y+rnd(.2,R*1.6),z:m.z+Math.sin(a)*rr,home:m,hy:R*1.1,hs:10+k*8,hk:4,tile:Math.random()<.3?6:2,s0:.34,s1:.08,a:1,col:Pl.c0,col2:Pl.c1,life:.8,ground:false})}
        if(Math.random()<dt*8*q){const a=rnd(0,TAU);B.smoke.spawn({x:m.x+Math.cos(a)*R,y:y+.2,z:m.z+Math.sin(a)*R,vx:Math.cos(a)*1.5,vz:Math.sin(a)*1.5,vy:rnd(.6,1.4),drag:1.2,up:.3,tile:5,s0:.8,s1:2,a:.3,col:Pl.s0,col2:Pl.s1,life:rnd(.9,1.3),ground:false})}}}
    else{if(!fired){fired=true;buRelease(m,B,Pl,R,y,big,pow,q)}const f=Math.min(1,(t-W)/(END-W));dome.u.uGrow.value=1;dome.m.scale.setScalar(1+f*(pow?1.3:.6));dome.u.uOp.value=.7*(1-f);
      if(col)col.u.uOp.value=.42*(1-f);rune.material.opacity=.55*(1-f);rune.scale.setScalar(rs*(1+f*.8));if(t-W<.16&&ukNear(m.x,m.z))UK.light.ask(e,0,(pow?.6:big?.35:.18)*(1-(t-W)/.16),Pl.glow)}
    return t<END};
  e.kill=()=>K.kill();UK.run(e)}
function buRelease(m,B,Pl,R,y,big,pow,q){ukGround(m.x,m.z,R*.5,R*(pow?7.5:big?5:3.6),pow?.6:.4,Pl.glow,.85,UKT.ring(),true);if(big)ukGround(m.x,m.z,R*.3,R*(pow?4.5:2.6),.5,Pl.c0,.5,UKT.rays(),true);
  const n=Math.round((pow?44:big?26:16)*q);for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(6,14)*(pow?1.4:1),dx=Math.cos(a),dz=Math.sin(a);B.sp.spawn({x:m.x+dx*R*.6,y:y+rnd(.4,R*1.3),z:m.z+dz*R*.6,vx:dx*s,vz:dz*s,vy:rnd(-1,3),drag:2.4,tile:7,rot:bu2R(dx,dz),s0:1.3,s1:.3,a:.9,col:0xffffff,col2:Pl.c0,life:rnd(.25,.4),ground:false})}
  if(pow){for(let i=0;i<Math.round(16*q);i++){const a=rnd(0,TAU),s=rnd(3,6);B.smoke.spawn({x:m.x+Math.cos(a)*R,y:y+.3,z:m.z+Math.sin(a)*R,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(.4,1.2),drag:1.4,up:.3,tile:5,s0:1,s1:2.8,a:.4,col:Pl.s0,col2:Pl.s1,life:rnd(1.1,1.7),ground:false})}
    const D=buKit().rock;for(let i=0;i<Math.round(10*q);i++){const a=rnd(0,TAU),rr=rnd(R,R*2.6);D.spawn({x:m.x+Math.cos(a)*rr,y:y+.2,z:m.z+Math.sin(a)*rr,vx:Math.cos(a)*rnd(.5,1.5),vz:Math.sin(a)*rnd(.5,1.5),vy:rnd(5,9),g:5,s:rnd(.25,.55),life:rnd(1.6,2.4)})}
    fxDecal(m.x,m.z,R*3.4,UKT[Pl.tex](),Pl.dec,.6,rnd(0,TAU),6)}
  UKS.whoosh(.32,big?.14:.09,300,2800);if(big)UKS.boom(pow?.6:.3,70,28,pow?1.1:.7)}
function buPowerUp(m){const now=performance.now();if(now-(m._buPow||0)<4000)return;m._buPow=now;buWind(m,buEl2(m),{w:.9,pow:true,force:true})}

/* ---------- 2) + 3) the build-up inside the shapes a skill marked, then the strike that lands on them ---------- */
function buBuild(m,S,el,strike=true){S=S.filter(c=>c&&!c.done);S.forEach(c=>c.done=true);if(!S.length)return;if(S.length>28){S.sort((a,b)=>(b.r||b.len||0)-(a.r||a.len||0));S.length=28}
  const B=bu2Kit(),Pl=BU_PAL[el]||BU_PAL.void,K=ukKit(),q=buQ(),sky=BU2_SKY.has(el),fall=sky||Pl.pillar||Pl.shard||Pl.bolt||el==='blood'||el==='flesh',amp=clamp(4/Math.max(1,S.filter(c=>c.k==='circle').length),.45,1);let T=0,ns=0;
  for(const c of S){c.delay=Math.max(0,+c.delay||0);T=Math.max(T,c.delay);c.ok=strike&&ns<16;if(c.ok)ns++;c.y=gY(c.x,c.z);c.amp=amp;
    if(c.k==='circle'){if(c.delay>.15){c.g=bu2Gq(UKT.glow(),Pl.glow);c.g.position.set(c.x,c.y+.09,c.z);c.g.scale.setScalar(c.r);K.grp.add(c.g);c.s=bu2Gq(UKT.rune(),Pl.glow);c.s.position.set(c.x,c.y+.1,c.z);c.s.scale.setScalar(c.r*.9);K.grp.add(c.s)}
      if(c.ok&&c.r>=.9){c.sh=sky?K.shell({shape:0,r0:c.r*.5,r1:c.r*.42,H:16,add:1,hot:1.5,col:Pl.glow,dust:0xffffff,dustH:.15,hi:0xffffff,bands:4,k:1,rise:-6,speed:8,band:.48,fil:.7,op:0,near:.8,steep:0,top:.98,ro:6,seg:20,rings:10,grow:0,growMin:1})
          :K.shell({shape:0,r0:c.r*.85,r1:c.r*.3,H:Math.min(7,1.4+c.r*1.4),add:1,hot:1.4,col:Pl.glow,dust:Pl.c0,dustH:.25,hi:0xffffff,bands:5,k:2,rise:6,speed:7,band:.5,fil:.6,op:0,near:.7,steep:.45,ro:6,seg:22,rings:10,grow:0,growMin:.6,flare:.4});
        c.sh.m.visible=false;if(sky){c.sh.m.rotation.x=Math.PI;c.sh.m.position.set(c.x,c.y+16,c.z)}else c.sh.m.position.set(c.x,c.y,c.z);c.sh.u.uCenter.value.set(c.x,c.y,c.z)}}
    else if(c.k==='line'){const ang=Math.atan2(c.ux,c.uz);if(c.delay>.15){c.g=bu2Gq(UKT.glow(),Pl.glow,1);c.g.position.set(c.x,c.y+.09,c.z);c.g.rotation.y=ang;c.g.scale.set(Math.max(.6,c.wid*.5),1,c.len);K.grp.add(c.g)}
      if(c.ok){c.a=bu2Gq(UKT.glow(),Pl.glow,1,1);c.b=bu2Gq(UKT.glow(),0xffffff,1,1);c.b2=bu2Gq(UKT.glow(),0xffffff,1,1);c.a0=bu2Under(c.a.geometry,Pl.c1);for(const s of [c.a0,c.a,c.b,c.b2]){s.position.set(c.x,c.y+.14,c.z);s.rotation.y=ang;s.visible=false;K.grp.add(s)}}}
    else if(c.k==='cone'&&c.ok){const sp=Math.round(clamp(c.spread,.1,TAU)*20)/20;c.f=new THREE.Mesh(hmG('bu_sec'+sp,()=>new THREE.CircleGeometry(1,Math.max(8,Math.round(sp*12)),Math.PI/2-sp/2,sp).rotateX(Math.PI/2)),
        new THREE.MeshBasicMaterial({map:UKT.rays(),color:Pl.glow,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));
      c.f.renderOrder=9;c.f.position.set(c.x,c.y+.12,c.z);c.f.rotation.y=c.ang;c.f.scale.setScalar(c.r);c.f.visible=false;K.grp.add(c.f);
      c.f2=new THREE.Mesh(c.f.geometry,new THREE.MeshBasicMaterial({map:UKT.glow(),color:0xffffff,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));c.f2.renderOrder=9;c.f2.position.copy(c.f.position);c.f2.rotation.y=c.ang;c.f2.visible=false;K.grp.add(c.f2);c.f0=bu2Under(c.f.geometry,Pl.c1);c.f0.position.copy(c.f.position);c.f0.rotation.y=c.ang;K.grp.add(c.f0)}}
  const e={own:null,K},END=T+.8;
  e.tick=dt=>{K.tick(dt);const t=e.t;for(const c of S){const d=c.delay;if(t<d){if(d>.15)buUp(c,t,dt,B,Pl,q,fall)}else{if(c.g)c.g.material.opacity=Math.max(0,c.g.material.opacity-dt*6);if(c.s)c.s.material.opacity=Math.max(0,c.s.material.opacity-dt*6)}
      if(c.ok)buHit(c,t-d,dt,B,Pl,q,sky)}return t<END};
  e.kill=()=>K.kill();UK.run(e)}
function buUp(c,t,dt,B,Pl,q,fall){const k=Math.min(1,t/c.delay),pul=.75+.25*Math.sin(t*(6+k*22));
  if(c.k==='circle'){c.g.material.opacity=.55*k*k*pul;c.s.material.opacity=.5*k*pul;c.s.rotation.y+=dt*(1+k*4);
    c.acc=(c.acc||0)+dt*Math.min(40,10+c.r*6)*(.4+k)*q;while(c.acc>=1){c.acc--;const a=rnd(0,TAU),r=c.r*rnd(.85,1.05);B.sp.spawn({x:c.x+Math.cos(a)*r,y:c.y+rnd(.05,.5),z:c.z+Math.sin(a)*r,orb:{x:c.x,z:c.z,w:2.5,pull:c.r*1.6,k:4},vy:rnd(.1,.6),tile:Math.random()<.35?6:2,s0:.3,s1:.08,a:1,col:Pl.c0,col2:Pl.c1,life:rnd(.5,.8),ground:false})}
    if(fall){if(Math.random()<dt*(6+c.r*3)*k*q){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*c.r;B.sp.spawn({x:c.x+Math.cos(a)*r,y:c.y+rnd(5,8),z:c.z+Math.sin(a)*r,vy:-rnd(6,10),tile:Pl.shard?3:7,rot:Pl.shard?rnd(0,TAU):Math.PI/2,s0:Pl.shard?.3:1,s1:.3,a:.9,col:Pl.c0,col2:Pl.c1,life:.7,ground:false})}}
    else if(Math.random()<dt*(4+c.r*2)*k*q){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*c.r;(Pl.fire?B.fire:B.smoke).spawn(Pl.fire?{x:c.x+Math.cos(a)*r,y:c.y+.1,z:c.z+Math.sin(a)*r,vy:rnd(1,2.2),tile:4,rot:rnd(-.3,.3),s0:rnd(.3,.6),s1:.1,a:.8,col:Pl.c0,col2:Pl.c1,life:rnd(.3,.5),ground:false}
      :{x:c.x+Math.cos(a)*r,y:c.y+.1,z:c.z+Math.sin(a)*r,vy:rnd(.3,.9),drag:1,tile:0,s0:.5,s1:1.2,a:.32,col:Pl.s1,life:.8})}}
  else if(c.k==='line'){if(c.g)c.g.material.opacity=.5*k*k*pul;c.acc=(c.acc||0)+dt*Math.min(36,c.len*1.5)*(.4+k)*q;const px=-c.uz,pz=c.ux;while(c.acc>=1){c.acc--;const d=rnd(0,c.len),s=(Math.random()<.5?-1:1)*rnd(c.wid*.6,c.wid*1.2),x=c.x+c.ux*d+px*s,z=c.z+c.uz*d+pz*s;
      B.sp.spawn({x,y:gY(x,z)+rnd(.1,.5),z,vx:-px*s*2.4,vz:-pz*s*2.4,drag:1.5,tile:2,s0:.28,s1:.06,a:1,col:Pl.c0,col2:Pl.c1,life:rnd(.35,.5),ground:false})}}
  else if(c.k==='cone'){c.acc=(c.acc||0)+dt*30*(.4+k)*q;while(c.acc>=1){c.acc--;const a=c.ang+rnd(-c.spread/2,c.spread/2),d=rnd(c.r*.4,c.r);B.sp.spawn({x:c.x+Math.sin(a)*d,y:c.y+rnd(.3,1.4),z:c.z+Math.cos(a)*d,home:{x:c.x,z:c.z,y:0},hy:1,hs:9+k*6,hk:3,tile:2,s0:.32,s1:.08,a:1,col:Pl.c0,col2:Pl.c1,life:.8,ground:false})}}}
function buHit(c,s,dt,B,Pl,q,sky){
  if(c.k==='circle'){const sh=c.sh;if(!sh)return;
    if(sky){if(s<-.12||s>.5){if(s>.5&&sh.m.visible)sh.m.visible=false;return}sh.m.visible=true;sh.u.uPh.value+=dt*6;
      if(s<0){sh.u.uGrow.value=ukSm((s+.12)/.12);sh.u.uOp.value=.85*c.amp}else{sh.u.uGrow.value=1;sh.u.uOp.value=.85*c.amp*Math.pow(1-s/.5,1.5);sh.m.scale.set(1+s*1.2,1,1+s*1.2)}
      if(!c.f1&&s>=0){c.f1=1;for(let i=0;i<Math.round(14*q);i++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*c.r*.5;B.sp.spawn({x:c.x+Math.cos(a)*r,y:c.y+rnd(4,9),z:c.z+Math.sin(a)*r,vy:-rnd(14,22),tile:7,rot:Math.PI/2,s0:1.6,s1:.5,a:1,col:0xffffff,col2:Pl.c0,life:.28,ground:false})}
        ukGround(c.x,c.z,c.r*.3,c.r*1.6,.35,0xffffff,.7,UKT.ring(),true)}}
    else{if(s<0||s>.55){if(s>.55&&sh.m.visible)sh.m.visible=false;return}sh.m.visible=true;sh.u.uPh.value+=dt*6;sh.u.uGrow.value=ukSm(s/.12);sh.u.uOp.value=s<.12?.8:.8*Math.pow(1-(s-.12)/.43,1.4);
      if(!c.f1){c.f1=1;for(let i=0;i<Math.round((10+c.r*4)*q);i++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*c.r*.7;B.sp.spawn({x:c.x+Math.cos(a)*r,y:c.y+.2,z:c.z+Math.sin(a)*r,vy:rnd(8,16),drag:.8,tile:7,rot:Math.PI/2,s0:1.4,s1:.4,a:.95,col:0xffffff,col2:Pl.c0,life:rnd(.3,.5),ground:false})}
        if(Pl.fire)for(let i=0;i<Math.round(10*q);i++){const a=rnd(0,TAU),r=Math.sqrt(Math.random())*c.r*.7;B.fire.spawn({x:c.x+Math.cos(a)*r,y:c.y+.2,z:c.z+Math.sin(a)*r,vy:rnd(5,10),drag:1,up:1,tile:4,rot:rnd(-.3,.3),s0:rnd(.8,1.4),s1:.2,a:.9,col:Pl.c0,col2:Pl.c1,life:rnd(.35,.6),ground:false})}}}}
  else if(c.k==='line'){if(!c.a)return;if(s<-.06||s>.45){if(s>.45&&c.a.visible)c.a0.visible=c.a.visible=c.b.visible=c.b2.visible=false;return}c.a0.visible=c.a.visible=c.b.visible=c.b2.visible=true;
    const g=Math.min(1,(s+.06)/.12),f=s<.06?0:(s-.06)/.39,w=Math.max(.5,c.wid),px=-c.uz,pz=c.ux,off=w*.55*Math.sqrt(f);c.a.scale.set(w*1.4*(1+f*.6),1,c.len*g);c.a.material.opacity=.85*(1-f);c.a0.scale.set(w*1.9*(1+f*.4),1,c.len*g);c.a0.material.opacity=.38*(1-f);
    for(const [b,sd] of [[c.b,1],[c.b2,-1]]){b.scale.set(w*(f?.22:.5)*(1-f*.8),1,c.len*g);b.position.set(c.x+px*off*sd,c.y+.15,c.z+pz*off*sd);b.material.opacity=1-f*f}
    if(s<.06){const d=c.len*g,x=c.x+c.ux*d,z=c.z+c.uz*d,n=Math.round(dt*120*q)+1;for(let i=0;i<n;i++)B.sp.spawn({x:x+rnd(-.3,.3),y:gY(x,z)+rnd(.2,1.2),z:z+rnd(-.3,.3),vx:c.ux*rnd(4,10)+rnd(-2,2),vz:c.uz*rnd(4,10)+rnd(-2,2),vy:rnd(1,4),drag:2,tile:i%2?7:2,rot:bu2R(c.ux,c.uz),s0:.9,s1:.2,a:1,col:0xffffff,col2:Pl.c0,life:.3,ground:false})}
    if(!c.f1&&s>=.06){c.f1=1;const px=-c.uz,pz=c.ux,n=Math.round(Math.min(30,6+c.len*.8)*q);for(let i=0;i<n;i++){const d=rnd(0,c.len),sd=Math.random()<.5?-1:1,x=c.x+c.ux*d,z=c.z+c.uz*d,v=rnd(3,8);B.sp.spawn({x,y:gY(x,z)+.3,z,vx:px*sd*v,vz:pz*sd*v,vy:rnd(1,4),drag:2,tile:7,rot:bu2R(px,pz),s0:1.1,s1:.3,a:.9,col:Pl.c0,col2:Pl.c1,life:.35,ground:false})}}}
  else if(c.k==='cone'){if(!c.f)return;if(s<0||s>.5){if(s>.5&&c.f.visible)c.f0.visible=c.f.visible=c.f2.visible=false;return}c.f0.visible=c.f.visible=c.f2.visible=true;const fl=s<.08?s/.08:1-(s-.08)/.42;c.f.material.opacity=.85*fl;c.f.scale.setScalar(c.r*(.85+.15*Math.min(1,s/.08)));
    c.f2.material.opacity=.9*fl*fl;c.f2.scale.setScalar(c.r*.55*(1+.35*Math.min(1,s/.2)));c.f0.material.opacity=.4*fl;c.f0.scale.setScalar(c.r*1.02);
    if(s<.32){c.acc2=(c.acc2||0)+dt*Math.min(240,40+c.r*c.spread*16)*q;while(c.acc2>=1){c.acc2--;const a=c.ang+rnd(-c.spread/2,c.spread/2)*.9,v=rnd(c.r*1.4,c.r*2.8),dx=Math.sin(a),dz=Math.cos(a),u=Math.random(),x=c.x+dx*.8,z=c.z+dz*.8,y=c.y+rnd(.5,1.5);
        if(u<.4)B.sp.spawn({x,y,z,vx:dx*v,vz:dz*v,vy:rnd(-.3,1),drag:1.8,tile:7,rot:bu2R(dx,dz),s0:1.3,s1:.4,a:.95,col:0xffffff,col2:Pl.c0,life:rnd(.28,.42),ground:false});
        else if(Pl.fire)B.fire.spawn({x,y,z,vx:dx*v*.8,vz:dz*v*.8,vy:rnd(.2,1.2),drag:1.6,up:.6,tile:4,rot:rnd(-.3,.3),s0:rnd(.7,1.2),s1:rnd(1.4,2.2),a:.85,col:Pl.c0,col2:Pl.c1,life:rnd(.35,.55),ground:false});
        else if(Pl.shard&&u<.75)B.sp.spawn({x,y,z,vx:dx*v,vz:dz*v,vy:rnd(0,1.5),g:3,drag:1.5,tile:3,rot:rnd(0,TAU),vrot:rnd(-12,12),s0:.42,s1:.2,a:1,col:Pl.c0,col2:Pl.c1,life:rnd(.35,.55),ground:false});
        else if(Pl.mist||Pl.splash||Pl.shard)B.mist.spawn({x,y,z,vx:dx*v*.7,vz:dz*v*.7,vy:rnd(0,.8),drag:1.6,up:.3,tile:0,s0:.6,s1:1.8,a:.45,col:Pl.c0,col2:Pl.s1,life:rnd(.45,.7),ground:false});
        else if((Pl.dust||Pl.smoke)&&u<.7)B.smoke.spawn({x,y:y-.3,z,vx:dx*v*.6,vz:dz*v*.6,vy:rnd(0,.8),drag:1.7,up:.3,tile:5,s0:.6,s1:1.9,a:.4,col:Pl.s1,col2:Pl.s0,life:rnd(.45,.7),ground:false});
        else B.sp.spawn({x,y,z,vx:dx*v,vz:dz*v,vy:rnd(-.3,1),drag:1.8,tile:2,s0:.45,s1:.1,a:1,col:Pl.c0,col2:Pl.c1,life:rnd(.3,.45),ground:false})}}
    if(!c.f1){c.f1=1;const n=Math.round(Math.min(46,10+c.r*c.spread*5)*q);for(let i=0;i<n;i++){const a=c.ang+rnd(-c.spread/2,c.spread/2),v=rnd(c.r*1.2,c.r*2.6),dx=Math.sin(a),dz=Math.cos(a);B.sp.spawn({x:c.x+dx*.6,y:c.y+rnd(.4,1.4),z:c.z+dz*.6,vx:dx*v,vz:dz*v,vy:rnd(-.5,1.5),drag:2.2,tile:i%3?7:2,rot:bu2R(dx,dz),s0:1.2,s1:.3,a:.95,col:0xffffff,col2:Pl.c0,life:rnd(.3,.45),ground:false})}
      if(Pl.fire||Pl.mist||Pl.splash||Pl.smoke){const F=Pl.fire?B.fire:B.smoke;for(let i=0;i<Math.round(14*q);i++){const a=c.ang+rnd(-c.spread/2,c.spread/2),v=rnd(c.r*.6,c.r*1.6);F.spawn({x:c.x+Math.sin(a),y:c.y+.6,z:c.z+Math.cos(a),vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy:rnd(.3,1.2),drag:1.6,up:.4,tile:Pl.fire?4:5,rot:rnd(-.3,.3),s0:Pl.fire?.9:1,s1:Pl.fire?.2:2.2,a:Pl.fire?.85:.35,col:Pl.fire?Pl.c0:Pl.s0,col2:Pl.fire?Pl.c1:Pl.s1,life:rnd(.5,.8),ground:false})}}}}}

/* cones are captured too */
{const _an2=aoeCone;aoeCone=function(x,z,ux,uz,spread,r,delay,dmg,o={}){if(BU.cap)BU.cap.push({k:'cone',x,z,ang:Math.atan2(ux,uz),spread,r,delay});return _an2.apply(this,arguments)}}

/* ---------- following a skill: its own call, and every timed beat it schedules ---------- */
function buCtx(m,f,self,args,mode){const prev=BU.cap,cap=[],tA=timers,t0=timers.length;BU.cap=cap;let r;
  try{r=f.apply(self,args)}finally{BU.cap=prev;try{bu2Follow(m,tA,t0,mode===2?2:0);if(prev)for(const c of cap)prev.push(c);
      if(m&&!m.dead&&m.mesh){const el=buEl2(m);if(mode===1)buWind(m,el,{w:.55,big:cap.length>3});const L=cap.filter(c=>!c.done);if(L.length)buBuild(m,L,el,mode!==2)}else cap.forEach(c=>c.done=true)}catch(e){}}
  return r}
function bu2Follow(m,tA,t0,mode){if(timers!==tA)return;for(let i=t0;i<timers.length;i++){const tm=timers[i];if(tm&&typeof tm.fn==='function'&&!tm._bu2){const g=tm.fn;tm._bu2=1;tm.fn=function(){return buCtx(m,g,this,arguments,mode)}}}}
function buSkill(name){const f=window[name];if(typeof f!=='function'||f._bu2)return;const g=function(m){if(!buIsBoss(m))return f.apply(this,arguments);return buCtx(m,f,this,arguments,1)};g._bu2=1;window[name]=g}
BU_SKILLS.forEach(buSkill);
/* the boss brain: every skill it casts (named or written inline) and its ultimates; an ultimate's shapes get the build-up but keep their own strike */
{const _br=brain;brain=function(m,dt,c,B){if(!buIsBoss(m))return _br.apply(this,arguments);const g0=m.gap,u0=m.ultDone||0,prev=BU.cap,cap=[],tA=timers,t0=timers.length;BU.cap=cap;let r;
  try{r=_br.apply(this,arguments)}finally{BU.cap=prev;try{const cast=m.gap!=null&&g0!=null&&m.gap>g0+1e-4,ult=(m.ultDone||0)!==u0;
      if(cast||ult||cap.length){bu2Follow(m,tA,t0,ult?2:0);if(prev)for(const x of cap)prev.push(x);
        if(!m.dead&&m.mesh){const el=buEl2(m);if(cast)buWind(m,el,{w:.55,big:cap.length>3});const L=cap.filter(x=>!x.done);if(L.length)buBuild(m,L,el,!ult)}}}catch(e){}}
  return r}}
/* the boss's own wind-up animation times the charge (and replays it for the guest) */
{const _ba2=bossAct;bossAct=function(m,name,w,a,r,o){const res=_ba2.apply(this,arguments);try{const n=String(name);if(buIsBoss(m)&&!m.dead&&m.mesh&&!BU2_NOWIND.has(n)){
      if(BU2_POW.has(n))buPowerUp(m);else buWind(m,buEl2(m),{w:+w||.6,big:BU2_BIG.has(n)||(+w||0)>=1})}}catch(e){}return res}}
/* a boss blow made outside any followed skill (the guest's replay of the host's attacks, stray volleys) still gets its build-up and strike */
['aoeCircle','aoeLine','aoeCone'].forEach(n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(...a){const o=a[a.length-1];if(BU.cap||!(o&&typeof o==='object'&&o.pct)||S.phase!=='boss')return f.apply(this,a);
  const cap=[];BU.cap=cap;let r;try{r=f.apply(this,a)}finally{BU.cap=null;try{const b=buBoss(a[0],a[1]);if(b)for(const c of cap){c.m=b;BU2.pend.push(c)}}catch(e){}}return r}});

/* ---------- travelling walls, ring waves and lingering zones ---------- */
{const _wm=bbWallMesh;bbWallMesh=function(o,wid,h,col){const g=_wm.apply(this,arguments);try{g.userData.buWave={wid,h,gap:o&&o.gap,ranks:o&&o.style==='ranks'}}catch(e){}return g}}
{const _af=addFx;addFx=function(obj,life,upd){const r=_af.apply(this,arguments);try{if(obj&&S.phase==='boss'){if(obj.userData&&obj.userData.buWave)BU2.waves.push({g:obj,o:obj.userData.buWave,n:0});
      else if(obj.isGroup&&obj.children.length&&obj.children.every(c=>c.isMesh&&c.geometry&&c.geometry.type==='CylinderGeometry'&&c.geometry.parameters.openEnded&&c.geometry.parameters.radiusTop===1))
        BU2.rings.push({g:obj,n:0,arcs:obj.children.map(c=>[c.geometry.parameters.thetaStart,c.geometry.parameters.thetaLength])})}}catch(e){}return r}}
{const _mw=movingWave;movingWave=function(x0,z0,ux,uz,len,wid,spd,dmg,col,o={}){const r=_mw.apply(this,arguments);try{if(S.phase==='boss'){const b=buBoss(x0+ux*len/2,z0+uz*len/2);if(b)BU2.mw.push({x0,z0,ux,uz,len,wid,spd,h:(o&&o.h)||1.8,gap:o&&o.gap,t:-((o&&o.warn)??.9),el:buEl2(b)})}}catch(e){}return r}}
{const _rw=ringWave;ringWave=function(x,z,r0,r1,spd,band,dmg,col,o={}){const r=_rw.apply(this,arguments);try{if(S.phase==='boss'){const b=buBoss(x,z);if(b)BU2.rw.push({x,z,r0,r1,spd,t:-((o&&o.warn)??.6),el:buEl2(b)})}}catch(e){}return r}}
{const _ez=enemyZone;enemyZone=function(x,z,r,t,dps,o={}){const res=_ez.apply(this,arguments);try{if(S.phase==='boss'){const b=buBoss(x,z);if(b)BU2.zones.push({x,z,r,t,age:0,el:buEl2(b),acc:0})}}catch(e){}return res}}

/* ---------- everything that lives on, run by the layer's own manager ---------- */
function bu2Arc(B,Pl,x,z,y,a,r){const dx=Math.sin(a),dz=Math.cos(a),px=x+dx*r,pz=z+dz*r;B.sp.spawn({x:px,y:y+rnd(.1,1),z:pz,vx:dx*2.5,vz:dz*2.5,vy:rnd(1,3),drag:1.5,tile:Math.random()<.65?2:(Pl.shard?3:6),rot:rnd(0,TAU),s0:.42,s1:.08,a:1,col:Pl.c0,col2:Pl.c1,life:rnd(.25,.45),ground:false});
  if(Math.random()<.18)B.smoke.spawn({x:px,y:y+.3,z:pz,vx:dx,vz:dz,vy:.6,drag:1,tile:Pl.splash?0:5,s0:.6,s1:1.4,a:.3,col:Pl.s0,col2:Pl.s1,life:.7,ground:false})}
function bu2Crest(B,Pl,el,x,z,ux,uz,h,ranks){const y=gY(clamp(x,-A.w/2,A.w/2),clamp(z,-A.d/2,A.d/2));
  if(!ranks&&(Pl.splash||el==='water'))B.mist.spawn({x,y:y+h*rnd(.6,1),z,vx:ux*rnd(3,6),vz:uz*rnd(3,6),vy:rnd(2,5),g:10,tile:0,s0:.4,s1:.25,a:.85,col:0xf4feff,col2:0x9ad8f0,life:rnd(.4,.7),ground:false});
  else if(Pl.fire&&!ranks)B.fire.spawn({x,y:y+h*rnd(.3,.9),z,vx:ux*rnd(1,3),vz:uz*rnd(1,3),vy:rnd(1,2.5),up:.8,tile:4,rot:rnd(-.3,.3),s0:rnd(.5,.9),s1:.15,a:.85,col:Pl.c0,col2:Pl.c1,life:rnd(.3,.5),ground:false});
  else B.smoke.spawn({x,y:y+h*rnd(.2,.8),z,vx:ux*rnd(1,3),vz:uz*rnd(1,3),vy:rnd(.3,1),drag:1,tile:5,s0:.6,s1:1.6,a:.35,col:Pl.s0,col2:Pl.s1,life:rnd(.5,.8),ground:false});
  if(Math.random()<.3)B.sp.spawn({x,y:y+h+rnd(0,.4),z,vx:ux*2,vz:uz*2,vy:rnd(1,2),tile:6,s0:.3,s1:.06,a:1,col:Pl.c0,col2:Pl.c1,life:.4,ground:false})}
function buLive(dt){const B=BU2,q=buQ(),inA=(x,z)=>A&&Math.abs(x)<A.w/2+1&&Math.abs(z)<A.d/2+1;
  /* ring waves (expanding walls with gaps) */
  for(let i=B.rings.length-1;i>=0;i--){const R=B.rings[i],g=R.g;if(!g.parent){B.rings.splice(i,1);continue}if(!R.el){if(R.n++<1)continue;const b=buBoss(g.position.x,g.position.z);R.el=b?buEl2(b):'void'}
    const Pl=BU_PAL[R.el]||BU_PAL.void,r=g.scale.x;R.acc=(R.acc||0)+dt*Math.min(320,40+r*11)*q;while(R.acc>=1){R.acc--;const [a0,al]=R.arcs[(Math.random()*R.arcs.length)|0];bu2Arc(B,Pl,g.position.x,g.position.z,g.position.y,a0+Math.random()*al,r)}}
  for(let i=B.rw.length-1;i>=0;i--){const W=B.rw[i];W.t+=dt;if(W.t<0)continue;const r=W.r0+W.spd*W.t;if(r>W.r1){B.rw.splice(i,1);continue}const Pl=BU_PAL[W.el]||BU_PAL.void,y=gY(W.x,W.z);
    W.acc=(W.acc||0)+dt*Math.min(320,40+r*11)*q;while(W.acc>=1){W.acc--;bu2Arc(B,Pl,W.x,W.z,y,rnd(0,TAU),r)}}
  /* travelling walls */
  for(let i=B.waves.length-1;i>=0;i--){const W=B.waves[i],g=W.g;if(!g.parent){B.waves.splice(i,1);continue}if(!W.el){if(W.n++<1)continue;const b=buBoss(g.position.x,g.position.z);W.el=b?buEl2(b):'water'}
    const Pl=BU_PAL[W.el]||BU_PAL.water,a=g.rotation.y,ux=Math.sin(a),uz=Math.cos(a),px=uz,pz=-ux,h=W.o.h||2.2,wid=W.o.wid||10;W.acc=(W.acc||0)+dt*Math.min(420,wid*12)*q;
    while(W.acc>=1){W.acc--;const l=rnd(-wid/2,wid/2);if(W.o.gap&&Math.abs(l-W.o.gap.off)<W.o.gap.w/2)continue;const x=g.position.x+px*l,z=g.position.z+pz*l;if(inA(x,z))bu2Crest(B,Pl,W.el,x,z,ux,uz,W.o.ranks?1.6:h,W.o.ranks)}}
  for(let i=B.mw.length-1;i>=0;i--){const W=B.mw[i];W.t+=dt;if(W.t<0)continue;const d=W.t*W.spd;if(d>W.len){B.mw.splice(i,1);continue}const Pl=BU_PAL[W.el]||BU_PAL.void,cx=W.x0+W.ux*d,cz=W.z0+W.uz*d;
    W.acc=(W.acc||0)+dt*Math.min(420,W.wid*12)*q;while(W.acc>=1){W.acc--;const l=rnd(-W.wid/2,W.wid/2);if(W.gap&&Math.abs(l-W.gap.off)<W.gap.w/2)continue;const x=cx+W.uz*l,z=cz-W.ux*l;if(inA(x,z))bu2Crest(B,Pl,W.el,x,z,W.ux,W.uz,W.h,false)}}
  /* lingering zones */
  for(let i=B.zones.length-1;i>=0;i--){const Z=B.zones[i];Z.age+=dt;if(Z.age>Z.t||S.phase!=='boss'){B.zones.splice(i,1);continue}const Pl=BU_PAL[Z.el]||BU_PAL.void,k=1-Z.age/Z.t;Z.acc+=dt*(3+Z.r*3.5)*k*q;
    while(Z.acc>=1){Z.acc--;const a=rnd(0,TAU),rr=Math.sqrt(Math.random())*Z.r,x=Z.x+Math.cos(a)*rr,z=Z.z+Math.sin(a)*rr,y=gY(x,z);
      if(Pl.fire)B.fire.spawn({x,y:y+.1,z,vy:rnd(1,2),tile:4,rot:rnd(-.3,.3),s0:rnd(.4,.8),s1:.12,a:.85,col:Pl.c0,col2:Pl.c1,life:rnd(.35,.6),ground:false});
      else if(Pl.mist||Pl.splash)B.mist.spawn({x,y:y+.1,z,vy:rnd(.2,.6),drag:.5,tile:0,s0:.3,s1:.7,a:.5,col:Pl.c0,col2:Pl.c1,life:rnd(.6,1)});
      else B.sp.spawn({x,y:y+.1,z,vy:rnd(.4,1.2),tile:Pl.shard?3:2,rot:rnd(0,TAU),s0:.26,s1:.06,a:1,col:Pl.c0,col2:Pl.c1,life:rnd(.5,.9),ground:false})}}
  /* bosses: trails when they rush, a power-up when they enter a new phase, then a living aura */
  for(const m of mobs){if(!buIsBoss(m)||m.dead||!m.mesh)continue;const el=buEl2(m),Pl=BU_PAL[el]||BU_PAL.void,R=clamp(m.r||2,1,4),y=gY(m.x,m.z);
    if(m._bx!=null&&dt>0){const dx=m.x-m._bx,dz=m.z-m._bz,v=Math.hypot(dx,dz)/dt;if(v>9&&v<80){const ux=dx/(v*dt),uz=dz/(v*dt);m._buTa=(m._buTa||0)+dt*90*q;
        while(m._buTa>=1){m._buTa--;const s=Math.random();B.sp.spawn({x:m._bx+dx*s-ux*R*.6+rnd(-R,R)*.45,y:y+rnd(.3,R*1.4),z:m._bz+dz*s-uz*R*.6+rnd(-R,R)*.45,vx:-ux*rnd(3,7),vz:-uz*rnd(3,7),drag:2,tile:7,rot:bu2R(ux,uz),s0:1.3,s1:.4,a:.85,col:0xffffff,col2:Pl.c0,life:.26,ground:false})}
        if(Math.random()<dt*14*q)B.smoke.spawn({x:m.x-ux*R,y:y+.3,z:m.z-uz*R,vx:-ux*2,vz:-uz*2,vy:.6,drag:1.2,tile:5,s0:.8,s1:2,a:.35,col:Pl.s0,col2:Pl.s1,life:.9,ground:false});
        m._buTr=(m._buTr||0)-dt;if(m._buTr<=0){m._buTr=.13;fxDecal(m.x,m.z,R*1.2,UKT.scorch(),Pl.dec,.45,Math.atan2(ux,uz),3)}}}
    m._bx=m.x;m._bz=m.z;
    const ph=Math.max(m.p2?1:0,m.bbPh||0,m._ph||0,typeof m.phase==='number'?m.phase-1:0);if(m._buPh==null)m._buPh=ph;else if(ph>m._buPh){m._buPh=ph;buPowerUp(m)}
    if(ph>=1){m._buAu=(m._buAu||0)+dt*(3+3*Math.min(3,ph))*q;while(m._buAu>=1){m._buAu--;const a=rnd(0,TAU),rr=rnd(R*.6,R*1.5);B.sp.spawn({x:m.x+Math.cos(a)*rr,y:y+rnd(0,R*.6),z:m.z+Math.sin(a)*rr,vy:rnd(1.2,2.6),drag:.4,up:.4,tile:Math.random()<.3?6:2,s0:.32,s1:.05,a:.9,col:Pl.c0,col2:Pl.c1,life:rnd(.8,1.3),ground:false})}
      if(Math.random()<dt*2*q)B.smoke.spawn({x:m.x+rnd(-R,R)*.6,y:y+.2,z:m.z+rnd(-R,R)*.6,vy:rnd(.4,.9),drag:.8,up:.3,tile:5,s0:.7,s1:1.8,a:.22,col:Pl.s0,col2:Pl.s1,life:1.2,ground:false})}}}

/* keep the manager running through a boss fight, and hand it the blows that came from outside a followed skill */
function buTick(){if(S.phase!=='boss'&&!BU2.pend.length)return;let any=false;for(const m of mobs)if(buIsBoss(m)&&!m.dead){any=true;break}
  if(any||BU2.rings.length||BU2.waves.length||BU2.mw.length||BU2.rw.length||BU2.zones.length)bu2Kit();
  if(BU2.pend.length){const by=new Map();for(const c of BU2.pend){if(!c.m||c.m.dead)continue;let L=by.get(c.m);if(!L)by.set(c.m,L=[]);L.push(c)}BU2.pend.length=0;for(const [m,L] of by)buBuild(m,L,buEl2(m))}}
{const _up2=update;update=function(dt){_up2(dt);try{buTick()}catch(e){}}}
{const _cw2=clearWorld;clearWorld=function(){for(const k of ['zones','rings','waves','mw','rw','pend'])BU2[k].length=0;BU2.last.clear();return _cw2.apply(this,arguments)}}
