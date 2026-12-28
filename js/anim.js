/* =====================================================================
   ANIMATION — procedural state machine for every humanoid / creature
   ---------------------------------------------------------------------
   animate(mesh, o, dt) keeps its old signature. Inputs (all optional):
     walk   – locomotion phase (radians), moving – 0/1
     kind   – 'swing' | 'slam' | 'stab' | 'bow' | 'cast'
     wind   – 0..1 windup (anticipation) progress
     strike – 1..0 active attack (1 = just started)
     cast, hit, roll, alt, roar, victory
   States (u.state): idle → walk/run → windup → attack → recovery,
   hit, cast, roll, victory. Death lives in the corpse system below.
   Every joint is DAMPED toward its target instead of being set, so
   transitions never teleport. Speed, acceleration and turn rate are
   measured from the mesh itself, so callers need no changes.
   ===================================================================== */
const easeOut=x=>1-(1-x)*(1-x);
const easeInOut=x=>x*x*(3-2*x);
const _damp=(cur,tgt,rate,dt)=>cur+(tgt-cur)*(1-Math.exp(-rate*dt));
/* damp one rotation axis of a joint toward a target */
function dj(obj,ax,tgt,rate,dt){if(obj)obj.rotation[ax]=_damp(obj.rotation[ax],tgt,rate,dt)}
const angD=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

/* ---------- cloth: per-instance vertex deformation with inertia ---------- */
function clothList(mesh){const u=mesh.userData;if(u._cloth!==undefined)return u._cloth;const out=[];
  mesh.traverse(c=>{if(c.isMesh&&c.userData.cloth&&c.geometry&&c.geometry.attributes.position){const g=c.geometry.clone();c.geometry=g;const p=g.attributes.position;
    let minY=1e9,maxY=-1e9;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<minY)minY=y;if(y>maxY)maxY=y}c.userData.rest=Float32Array.from(p.array);c.userData.h=Math.max(.01,maxY-minY);c.userData.top=maxY;out.push(c)}});
  u._cloth=out.length?out:null;return u._cloth}
function clothStep(mesh,u,dt,t){const L=clothList(mesh);if(!L)return;
  /* spring-damper: the cloth "bend" chases speed, overshoots, settles */
  const tgtB=Math.min(1.1,u.spd*.13)+Math.max(-.3,Math.min(.4,u.acc*.035)),tgtS=Math.max(-.6,Math.min(.6,-u.turn*.18-u.vs*.05));
  u.cbV=(u.cbV||0)+((tgtB-(u.cb||0))*55-(u.cbV||0)*9)*dt;u.cb=(u.cb||0)+u.cbV*dt;
  u.csV=(u.csV||0)+((tgtS-(u.cs||0))*40-(u.csV||0)*8)*dt;u.cs=(u.cs||0)+u.csV*dt;
  const wave=.035+u.spd*.012;
  for(const c of L){const p=c.geometry.attributes.position,r=c.userData.rest,h=c.userData.h,top=c.userData.top;
    for(let i=0;i<p.count;i++){const x=r[i*3],y=r[i*3+1],z=r[i*3+2],k=Math.max(0,(top-y)/h),k2=k*k;
      const w=Math.sin(t*5.5-k*4.5+x*3)*wave*k;
      p.array[i*3]=x+u.cs*.32*k2+Math.sin(t*3.1+k*3)*.012*k;
      p.array[i*3+1]=y+u.cb*.28*k2;
      p.array[i*3+2]=z-u.cb*.55*Math.pow(k,1.5)+w}
    p.needsUpdate=true;if(((u._cn=(u._cn||0)+1)&1)===0)c.geometry.computeVertexNormals()}}

/* ---------- main entry ---------- */
function animate(mesh,o,dt){
  const u=mesh.userData;if(!u)return;dt=Math.min(Math.max(dt,0),.05);
  if(u.seed==null)u.seed=Math.random()*100;
  const t=performance.now()/1000+u.seed;
  /* --- measure motion from the mesh: velocity, acceleration, turn rate --- */
  const px=mesh.position.x,pz=mesh.position.z,ry=mesh.rotation.y;
  if(u._px==null){u._px=px;u._pz=pz;u._ry=ry;u.spd=0;u.acc=0;u.turn=0;u.vf=0;u.vs=0}
  const ivd=1/Math.max(dt,1e-3);let vx=(px-u._px)*ivd,vz=(pz-u._pz)*ivd;if(vx*vx+vz*vz>1600){vx=vz=0}
  const dr=angD(ry,u._ry);u._px=px;u._pz=pz;u._ry=ry;
  const fx=Math.sin(ry),fz=Math.cos(ry),sp=Math.hypot(vx,vz),pv=u.spd;
  u.spd=_damp(u.spd,sp,10,dt);u.acc=_damp(u.acc,(u.spd-pv)*ivd,6,dt);u.turn=_damp(u.turn,Math.abs(dr)>1?0:dr*ivd,8,dt);
  u.vf=_damp(u.vf,vx*fx+vz*fz,8,dt);u.vs=_damp(u.vs,vx*fz-vz*fx,8,dt);
  const quad=!!u.quad;
  u.mv=_damp(u.mv||0,o.moving?1:0,8,dt);const k=u.mv,idle=1-k,run=Math.min(1.3,u.spd/6.5);
  const ph=o.walk||0,s=Math.sin(ph);
  const wind=clamp(o.wind||0,0,1),strike=clamp(o.strike||0,0,1),cast=clamp(o.cast||0,0,1),hit=clamp(o.hit||0,0,1),vic=clamp(o.victory||0,0,1);
  /* --- state machine --- */
  const prev=u.state;let st=o.roll>0?'roll':hit>.05?'hit':vic>0?'victory':wind>0?'windup':strike>0?'attack':cast>0?'cast':k>.25?(run>.9?'run':'walk'):'idle';
  if(prev==='attack'&&st!=='attack'&&st!=='windup')u.recT=.22;
  if(st==='idle'||st==='walk'||st==='run'){if((u.recT=(u.recT||0)-dt)>0)st='recovery'}
  if(st!==prev){u.state=st;u.stT=0}else u.stT=(u.stT||0)+dt;
  /* joint damping rates: fast for strikes so the arc reads, soft for idle/recovery */
  const R=st==='attack'?34:st==='windup'?18:st==='hit'?28:st==='recovery'?9:12;
  const breath=Math.sin(t*2.15),breath2=Math.sin(t*1.07);
  /* --- torso & head --- */
  if(u.torso&&!quad){u.torso.scale.set(1+breath*.012*idle,1+breath*.02*(idle+.3),1+breath*.012*idle);
    /* shoulders counter-rotate against the hips, twist into attacks */
    let ty=-s*.16*k*(.7+run*.4);if(st==='windup')ty+=.35*wind*(o.kind==='stab'?-.6:1);if(st==='attack'&&(o.kind==='swing'||o.kind==='slam'))ty-=.45*Math.sin(strike*Math.PI);
    dj(u.torso,'y',ty,R,dt);dj(u.torso,'z',Math.sin(t*1.2)*.014*idle,6,dt)}
  if(u.head&&!quad){/* look at the target: player looks at the aim point, enemies at the player */
    let lookY=Math.sin(t*.53)*.09*idle,lookX=Math.sin(t*1.35)*.03*idle;
    const isP=typeof P!=='undefined'&&P&&P.mesh===mesh;let tx=null,tz=null;
    if(isP&&typeof mw!=='undefined'){tx=mw.x;tz=mw.z}else if(!isP&&typeof P!=='undefined'&&P&&!P.dead){tx=P.x;tz=P.z}
    if(tx!=null){const dx=tx-px,dz=tz-pz,d2=dx*dx+dz*dz;if(d2>1&&d2<400){lookY=clamp(angD(Math.atan2(dx,dz),ry),-.75,.75)*.7+Math.sin(t*.53)*.03}}
    dj(u.head,'y',lookY,7,dt);dj(u.head,'x',lookX-hit*.35+(st==='victory'?-.3*vic:0)+(st==='run'?.08:0),R,dt);dj(u.head,'z',Math.sin(t*.8)*.02*idle,5,dt)}
  /* --- legs: phased stride with knee lift; stance widens in combat --- */
  if(u.legL){const amp=(.6+.22*run)*k;dj(u.legL,'x',s*amp+breath*.012*idle-(st==='hit'?.25*hit:0),16,dt);dj(u.legR,'x',-s*amp-breath*.012*idle+(st==='hit'?.15*hit:0),16,dt);
    const wide=(st==='windup'||st==='attack'||st==='victory')?.12:0;dj(u.legL,'z',-wide,8,dt);dj(u.legR,'z',wide,8,dt)}
  if(u.kneeL){const kl=.04+Math.max(0,Math.sin(ph-1.15))*(1+.4*run)*k+(st==='windup'?.25*wind:0),kr=.04+Math.max(0,Math.sin(ph+Math.PI-1.15))*(1+.4*run)*k+(st==='windup'?.25*wind:0);
    dj(u.kneeL,'x',kl,18,dt);dj(u.kneeR,'x',kr,18,dt)}
  /* --- arms: walk counter-swing + per-kind windup/attack arcs --- */
  let aL=-s*(.5+.2*run)*k+Math.sin(t*1.7)*.035*idle,aR=s*(.5+.2*run)*k-Math.sin(t*1.7)*.035*idle,eL=.2+.25*k+.15*run,eR=.2+.25*k+.15*run,zL=.05*idle,zR=-.05*idle;
  if(!quad){
    /* the player's strike param counts 1→0: the first 18% is a snap anticipation, then the arc */
    let w2=wind,s2=strike;if(strike>0&&!wind){const p=1-strike;if(p<.18){w2=p/.18;s2=0}else{s2=1-(p-.18)/.82}}
    if(w2>0||s2>0){
      if(o.kind==='swing'||o.kind==='slam'){
        if(w2>0&&!s2){aR=-2.4*easeOut(w2);eR=.8*w2;zR=-.32*w2;aL=-.4*w2;}
        else{const q=easeInOut(1-s2);aR=lerp(-2.4,.85,q);eR=lerp(.7,.1,q);zR=lerp(-.3,.15,q);aL=lerp(-.4,.3,q)}
        if(o.kind==='slam'){aL=aR*.92;eL=eR;zL=-zR}
      }else if(o.kind==='stab'){
        if(w2>0&&!s2){aR=.55*w2;eR=1.35*w2;}else{const q=1-s2;aR=lerp(.55,-1.5,easeOut(Math.min(1,q*1.6)));eR=lerp(1.35,.05,Math.min(1,q*1.6))}
        if(o.alt){[aL,aR]=[aR,aL];[eL,eR]=[eR,eL]}
      }else if(o.kind==='bow'){aL=-1.5;eL=.05;zL=.12;aR=-1.38;eR=w2>0?1.55*w2+.35:1.9*Math.max(s2,.2);zR=-.18}
      else if(o.kind==='cast'){const v=Math.max(w2,s2);aL=aR=-2.35*v;eL=eR=.3;zL=.3*v;zR=-.3*v}
    }
    if(cast>0){const v=Math.min(1,cast*2.5),fl=Math.sin(t*9)*.06;aL=lerp(aL,-2.1+fl,v);aR=lerp(aR,-2.25-fl,v);zL=lerp(zL,.35,v);zR=lerp(zR,-.35,v);eL=lerp(eL,.35,v);eR=lerp(eR,.35,v)}
    if(hit>0){aL-=hit*.55;aR-=hit*.7;zL+=hit*.35;zR-=hit*.35}
    if(vic>0){aR=lerp(aR,-2.9,vic);eR=lerp(eR,.15,vic);zR=lerp(zR,-.15,vic);aL=lerp(aL,-.5,vic);eL=lerp(eL,1.6,vic);zL=lerp(zL,.25,vic)}
    if(u.armL){dj(u.armL,'x',aL,R,dt);dj(u.armR,'x',aR,R,dt);dj(u.armL,'z',zL,R,dt);dj(u.armR,'z',zR,R,dt)}
    if(u.elbowL){dj(u.elbowL,'x',-eL,R,dt);dj(u.elbowR,'x',-eR,R,dt)}
  }else if(u.armL){dj(u.armL,'x',-s*.7*k,14,dt);dj(u.armR,'x',s*.7*k,14,dt)}
  /* --- secondary motion: capes, scarves, tails, wings, carried gear --- */
  const swayT=Math.sin(t*2.4)*.045+Math.sin(ph*.5)*.11*k,lag=Math.min(.55,u.spd*.05);
  if(u.cape&&u.cape.rotation){dj(u.cape,'x',.12+swayT+lag,6,dt);dj(u.cape,'z',Math.sin(t*1.5)*.025+Math.sin(ph)*.035*k-u.turn*.05,6,dt)}
  if(u.cloak){dj(u.cloak,'x',.12+swayT*1.25+lag,6,dt);dj(u.cloak,'z',Math.sin(t*1.7)*.035+Math.sin(ph)*.05*k,6,dt)}
  if(u.scarf){dj(u.scarf,'x',.25+swayT*1.8+lag*1.4,7,dt);dj(u.scarf,'z',Math.sin(t*2.2)*.08-u.turn*.08,7,dt)}
  if(u.tail)dj(u.tail,'y',Math.sin(t*3+ph)*.3-u.turn*.15,8,dt);
  if(u.wings&&!u.rig)u.wings.forEach((w,i)=>{w.rotation.x=Math.sin(t*1.55+i)*.08});
  if(u.jaw&&o.roar>0)u.jaw.rotation.x=-.28*clamp(o.roar,0,1);
  if(u.weaponIdle)u.weaponIdle.rotation.z=Math.sin(t*1.8)*.025*idle;
  if(u.weapon&&u.weapon.rotation){if(u.wz0==null)u.wz0=u.weapon.rotation.z;u.weapon.rotation.z=_damp(u.weapon.rotation.z,u.wz0+(wind*.16-strike*.22)*.35,20,dt)}
  if(u.weapon2&&u.weapon2.rotation){if(u.wz1==null)u.wz1=u.weapon2.rotation.z;u.weapon2.rotation.z=_damp(u.weapon2.rotation.z,u.wz1+(wind*.12-strike*.18)*.3,20,dt)}
  if(u.orb){if(u.orb.userData.baseY==null)u.orb.userData.baseY=u.orb.position.y;u.orb.rotation.y+=dt*1.8;u.orb.position.y=u.orb.userData.baseY+Math.sin(t*2.8)*.055}
  if(u.wisps){u.wisps.rotation.y+=dt*1.4;u.wisps.children.forEach((w,i)=>w.position.y=Math.sin(t*2+i*1.6)*.25)}
  if(u.handOrb){const p=1+Math.sin(t*6)*.12+(cast>0?.6*cast:0);u.handOrb.scale.setScalar(p)}
  if(u.orb&&cast>0)u.orb.scale.setScalar(1+cast*.8);else if(u.orb&&u.orb.scale.x!==1)u.orb.scale.setScalar(1);
  if(u._cloth!==null&&(u.clothOn||(typeof P!=='undefined'&&P&&P.mesh===mesh)))clothStep(mesh,u,dt,t);
  /* --- whole-body: lean into acceleration, bank into turns, weight shift, recoil --- */
  let lean=(quad?0:.05+.08*run)*k+clamp(u.acc*.012,-.08,.12);
  if(st==='hit')lean-=.34*hit;
  if(st==='windup'&&(o.kind==='swing'||o.kind==='slam'))lean-=.15*wind;
  if(st==='attack'&&o.kind!=='bow')lean+=.22*Math.sin(strike*Math.PI);
  if(st==='cast')lean-=.05*cast;
  if(st==='victory')lean-=.12*vic;
  if(o.roll>0)lean=(1-clamp(o.roll,0,1))*Math.PI*1.8;
  mesh.rotation.x=o.roll>0?lean:_damp(u._lean||0,lean,14,dt);u._lean=mesh.rotation.x;
  const bank=quad?0:clamp(-u.turn*u.spd*.012,-.2,.2)+Math.sin(ph)*.035*k+Math.sin(t*.7)*.012*idle+(st==='hit'?(u.seed%2<1?1:-1)*.12*hit:0);
  u._bank=_damp(u._bank||0,bank,10,dt);mesh.rotation.z=u._bank;
  /* pelvis bob with heavier footfall at higher speed (caller resets world Y each frame) */
  mesh.position.y+=(Math.abs(Math.sin(ph))*(.045+.035*run)*k+breath2*.012*idle+(st==='windup'?-.06*wind:0))*(u.bob||1);
  /* recoil step back on hit */
  if(st==='hit'&&hit>.5){mesh.position.x-=fx*.06*hit;mesh.position.z-=fz*.06*hit}
  /* footstep events for the sound system */
  if(k>.4&&!quad){const step=Math.floor((ph+.3)/Math.PI);if(step!==u._step){u._step=step;if(typeof onFootstep==='function')onFootstep(mesh,u,run)}}
}

/* =====================================================================
   DEATH — stagger → fall with gravity and a bounce → limbs go limp →
   dissolve into the ground with embers. Bosses keep their own deathPose.
   ===================================================================== */
let corpses=[];
function addCorpse(mesh,quad){const u=mesh.userData||{};
  corpses.push({mesh,t:0,quad,side:Math.random()<.5?1:-1,dir:Math.random()<.7?-1:1,y0:mesh.position.y,rx0:mesh.rotation.x,rz0:mesh.rotation.z,s0:mesh.scale.x,dust:0,big:mesh.scale.x>1.4});
  if(corpses.length>36){const c=corpses.shift();scene.remove(c.mesh)}}
function updateCorpses(dt){for(const c of corpses){c.t+=dt;const u=c.mesh.userData||{};const dp=u.deathPose;if(dp){if(dp(c,dt))c.done=1;continue}
  const T=c.t,m=c.mesh;
  /* 0–0.14 s: stagger back, arms thrown up */
  const st=Math.min(1,T/.14);
  /* 0.14–0.6 s: fall under gravity, overshoot and settle */
  const f=clamp((T-.12)/.42,0,1),fall=f<1?f*f:1,bounce=f>=1?Math.exp(-(T-.54)*9)*Math.sin((T-.54)*22)*.09:0;
  if(c.y0>gY(m.position.x,m.position.z)+.4&&T<1)m.position.y=lerp(c.y0,gY(m.position.x,m.position.z),fall);
  if(c.quad){m.rotation.z=c.rz0+c.side*(fall*1.5+bounce);m.rotation.x=c.rx0-.15*st}
  else{m.rotation.x=c.rx0+c.dir*(-.18*st*(1-fall)+fall*1.48+bounce);m.rotation.z=c.rz0+c.side*.18*fall}
  if(!c.quad){if(u.armL){u.armL.rotation.x=_damp(u.armL.rotation.x,-2.2*st*(1-fall)-.2,14,dt);u.armL.rotation.z=_damp(u.armL.rotation.z,.9*fall,8,dt)}
    if(u.armR){u.armR.rotation.x=_damp(u.armR.rotation.x,-2*st*(1-fall)-.4,14,dt);u.armR.rotation.z=_damp(u.armR.rotation.z,-1*fall,8,dt)}
    if(u.head)u.head.rotation.x=_damp(u.head.rotation.x,c.dir*.5*fall,10,dt);
    if(u.legL){u.legL.rotation.x=_damp(u.legL.rotation.x,.35*fall,10,dt);u.legR.rotation.x=_damp(u.legR.rotation.x,-.15*fall,10,dt)}
    if(u.kneeL){u.kneeL.rotation.x=_damp(u.kneeL.rotation.x,.6*fall,10,dt)}}
  else if(u.legs)u.legs.forEach((l,i)=>{l.rotation.x=Math.sin(T*25+i)*.4*Math.max(0,1-T*1.4)});
  if(!c.dust&&f>=1){c.dust=1;if(typeof dustPuff==='function')dustPuff(m.position.x,m.position.z,c.big?14:6,0x6a5a4a,c.big?1.4:.8);if(typeof onCorpseLand==='function')onCorpseLand(c)}
  /* 1.0 s+: sink and dissolve into dark embers */
  if(T>1){const d=T-1;if(c.yl==null)c.yl=m.position.y;m.position.y=c.yl-d*d*1.4-d*.6;if(Math.random()<.5&&typeof emit==='function')emit(m.position.x+rnd(-.4,.4),m.position.y+.4,m.position.z+rnd(-.4,.4),{col:0x2a1a22,col2:0xff5020,spd:.4,up:1.6,life:.7,size:.35})}
  if(T>2.1){scene.remove(m);c.done=1}}
  corpses=corpses.filter(c=>!c.done)}
function clearCorpses(){corpses.forEach(c=>scene.remove(c.mesh));corpses=[]}

/* player death: knees buckle, then a heavy fall forward with limp arms; sinks a little later */
function playerDeathPose(dt){const m=P.mesh,u=m.userData||{},T=P.deathT,g=gY(P.x,P.z);
  const kn=Math.min(1,T/.25),f=clamp((T-.2)/.4,0,1),fall=f*f,b=f>=1?Math.exp(-(T-.6)*9)*Math.sin((T-.6)*22)*.08:0;
  m.rotation.x=-.25*kn*(1-fall)+(fall*1.4+b);m.rotation.z=.12*fall;
  m.position.y=g-.25*kn*(1-fall)-Math.max(0,T-1.1)*.6;
  if(u.kneeL){u.kneeL.rotation.x=_damp(u.kneeL.rotation.x,1.2*kn*(1-fall)+.3,12,dt);u.kneeR.rotation.x=_damp(u.kneeR.rotation.x,1.1*kn*(1-fall)+.3,12,dt)}
  if(u.legL){u.legL.rotation.x=_damp(u.legL.rotation.x,-.9*kn*(1-fall),12,dt);u.legR.rotation.x=_damp(u.legR.rotation.x,-.7*kn*(1-fall),12,dt)}
  if(u.armL){u.armL.rotation.x=_damp(u.armL.rotation.x,-.3-1.4*fall,10,dt);u.armR.rotation.x=_damp(u.armR.rotation.x,-.2-1.5*fall,10,dt);u.armL.rotation.z=_damp(u.armL.rotation.z,.5*fall,8,dt);u.armR.rotation.z=_damp(u.armR.rotation.z,-.5*fall,8,dt)}
  if(u.head)u.head.rotation.x=_damp(u.head.rotation.x,.4*kn-.5*fall,10,dt);
  if(f>=1&&!P._dDust){P._dDust=1;dustPuff(P.x,P.z,10,0x6a5a4a,1)}if(T<.1)P._dDust=0}
