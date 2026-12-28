/* =====================================================================
   TITANS — bosses of the new lands (part 1): shared boss toolkit, the
   Mother Hydra, the Lord of Ash, the Crystal Archon, the Leviathan and
   the Fallen Archangel. Each boss: unique rig, staged skills with
   telegraphs, a second phase, an ultimate, an entrance and a death.
   ===================================================================== */
const TM=(k,c,o={})=>stdMat('T'+k,c,o);
const TG=(c,i=1.6)=>glowMat('T'+c+i,c,i);
/* ---------- boss brain: acts, phase two, ultimates, skill rotation ---------- */
function brain(m,dt,c,B){
  if(m.busy>0)m.busy-=dt;
  if(actTick(m,dt))return true;if(m.act&&m.act.block)return true;
  const k=m.hp/m.maxHp;
  if(!m.p2&&k<.5&&B.phase2){m.p2=1;B.phase2(m,c);return true}
  if(B.ult)for(let i=0;i<B.ultAt.length;i++){if(!((m.ultDone||0)&(1<<i))&&k<B.ultAt[i]){m.ultDone=(m.ultDone||0)|(1<<i);B.ult(m,c);return true}}
  for(const s of B.skills)m.cds[s.id]=(m.cds[s.id]??(s.first??rnd(1,3)))-dt;
  if(m.busy>0)return true;m.gap=(m.gap??1.4)-dt;
  if(m.gap<=0){const st=Math.random()*B.skills.length|0;for(let i=0;i<B.skills.length;i++){const s=B.skills[(st+i)%B.skills.length];
    if(m.cds[s.id]>0||(s.min&&c.d<s.min)||(s.max&&c.d>s.max)||(s.p2&&!m.p2))continue;
    if(s.go(m,c)!==false){m.cds[s.id]=m.p2?s.cd[1]:s.cd[0];m.gap=(B.gap||1.1)*(m.p2?.75:1);m.lastSk=s.id;return true}}}
  return false}
const facing=(m,c)=>Math.atan2(c.ux,c.uz);
function shotFocus(m,o){camShot('focus',Object.assign({m,dur:1.8,inT:.4,out:.7,zoom:3,k:.35,lookH:4,wmax:.5},o))}
/* ---------- hazards ---------- */
function movingWave(x0,z0,ux,uz,len,wid,spd,dmg,col,o={}){
  /* a wall too wide to sidestep gets a gap a few steps from the hero (shown as a white lane) */
  if(!o.gap&&wid>=7&&P){const pe=(P.x-x0)*uz-(P.z-z0)*ux,lim=wid/2-2;o=Object.assign({},o,{gap:{off:clamp(pe+rnd(-2.5,2.5),-lim,lim),w:3.4}})}
  const warn=o.warn??.9;lineTele(x0,z0,ux,uz,len,wid,warn,col);if(o.gap)lineTele(x0+uz*o.gap.off,z0-ux*o.gap.off,ux,uz,len,o.gap.w*.85,warn+.4,0xffffff);
  timers.push({t:warn,fn:()=>{const mk=w=>o.mesh?o.mesh(w):new THREE.Mesh(new THREE.BoxGeometry(w,o.h||1.8,1.3),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.72,depthWrite:false}));
    let mesh;if(o.gap){mesh=new THREE.Group();for(const [a0,a1] of [[-wid/2,o.gap.off-o.gap.w/2],[o.gap.off+o.gap.w/2,wid/2]]){if(a1-a0<.2)continue;const q=mk(a1-a0);q.position.x=(a0+a1)/2;mesh.add(q)}}else mesh=mk(wid);
    mesh.rotation.y=Math.atan2(ux,uz);let hit=false,tr=0;addFx(mesh,len/spd,(e,k)=>{const d=k*len,x=x0+ux*d,z=z0+uz*d;mesh.position.set(x,gY(x,z)+(o.h||1.8)/2-.2,z);
      if(Math.random()<.8)emit(x+uz*rnd(-wid/2,wid/2),gY(x,z)+.5,z-ux*rnd(-wid/2,wid/2),{col:o.pc||col,spd:1.5,up:2,life:.5,size:.5});
      if(o.trail){tr-=1/60;if(tr<=0){tr=.25;o.trail(x,z)}}
      if(!hit&&enemyCanHit()&&!(P.dash&&P.dash.roll)){const dx=P.x-x,dz=P.z-z,al=dx*ux+dz*uz,pe=dx*uz-dz*ux;if(Math.abs(al)<1.1&&Math.abs(pe)<wid/2+P.r&&!(o.gap&&Math.abs(pe-o.gap.off)<o.gap.w/2)){hit=true;hurtPlayer(dmg,Object.assign({kbx:ux,kbz:uz,kb:5},o.hit||{}))}}})}})}
function ringWave(x,z,r0,r1,spd,band,dmg,col,o={}){const T=(r1-r0)/spd;teleFx(x,z,r0+band,o.warn??.6,col);
  /* two openings in the ring (one near the hero), marked with white rings in advance */
  const pa0=P?Math.atan2(P.x-x,P.z-z):0,gaps=o.gaps||[[pa0+rnd(-.6,.6),.95],[pa0+Math.PI+rnd(-.5,.5),.95]];
  gaps.forEach(([ga])=>{for(let k=0;k<3;k++){const rr=r0+2+k*2.5;afxSoftRing(x+Math.sin(ga)*rr,z+Math.cos(ga)*rr,.6,0xffffff,(o.warn??.6)+.4,{s0:1,s1:1.2,a:.9})}});
  timers.push({t:o.warn??.6,fn:()=>{const m=new THREE.Group();m.rotation.x=-Math.PI/2;let hit=false;
    {const G=gaps.map(([a,w])=>[((a%TAU)+TAU)%TAU,w]).sort((p,q)=>p[0]-q[0]);for(let i=0;i<G.length;i++){const e=G[i][0]+G[i][1]/2,n=G[(i+1)%G.length];let s2=n[0]-n[1]/2;if(s2<=e)s2+=TAU;
      /* ring segment between gaps; RingGeometry's angle t maps to the game's atan2(x,z) angle a as t=a-π/2 */
      const seg=new THREE.Mesh(new THREE.RingGeometry(.92,1,Math.max(8,Math.round((s2-e)*12)),1,e-Math.PI/2,s2-e),bmat(col,.75,true));m.add(seg)}}

    addFx(m,T,(e,k)=>{const r=r0+(r1-r0)*k;m.scale.setScalar(r);m.position.set(x,gY(x,z)+.25,z);m.children.forEach(c=>c.material.opacity=.75*(1-k*.6));
      if(Math.random()<.9){const a=rnd(0,TAU);emit(x+Math.cos(a)*r,gY(x,z)+.3,z+Math.sin(a)*r,{col,spd:.5,up:1.5,life:.4,size:.5})}
      if(!hit&&enemyCanHit()&&!P.dash&&P.y<.8){const d=Math.hypot(P.x-x,P.z-z);if(Math.abs(d-r)<band/2+P.r*.5){const pa=Math.atan2(P.x-x,P.z-z);if(!gaps.some(([ga,gw])=>Math.abs(Math.atan2(Math.sin(pa-ga),Math.cos(pa-ga)))<gw/2)){hit=true;hurtPlayer(dmg,Object.assign({kb:3,kbFrom:{x,z}},o.hit||{}))}}}})}})}
function vortexZone(x,z,r,T,str,dps,col){const g=new THREE.Mesh(new THREE.RingGeometry(.3,r,48,1,0,5.2),bmat(col,.3,true));g.rotation.x=-Math.PI/2;let tk=0;teleFx(x,z,r,.5,col);
  addFx(g,T,(e,k)=>{g.position.set(x,gY(x,z)+.18,z);g.rotation.z+=.1;g.material.opacity=.3*(1-k*k);if(!P||P.dead||P.inv>0)return;const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);
    if(d<r+2.5&&d>.4){const f=str*(1-d/(r+2.5))+1;P.x+=dx/d*f/60;P.z+=dz/d*f/60}tk-=1/60;if(tk<=0&&d<r){tk=.5;hurtPlayer(dps*.5,{})}if(Math.random()<.6){const a=rnd(0,TAU),rr=rnd(1,r);emit(x+Math.cos(a)*rr,gY(x,z)+.3,z+Math.sin(a)*rr,{col,spd:0,dx:-Math.sin(a)*3,dz:Math.cos(a)*3,life:.4,size:.35})}})}
function sweepBeam(ox,oz,a0,a1,T,len,wid,dps,col,o={}){const g=new THREE.Mesh(new THREE.BoxGeometry(wid,wid*.8,len),bmat(col,.8,true));const core=new THREE.Mesh(new THREE.BoxGeometry(wid*.35,wid*.35,len),bmat(0xffffff,.9,true));g.add(core);let tk=0;
  addFx(g,T,(e,k)=>{const a=lerp(a0,a1,sstep(k)),ux=Math.sin(a),uz=Math.cos(a),x0=typeof ox==='function'?ox():ox,z0=typeof oz==='function'?oz():oz;g.position.set(x0+ux*len/2,gY(x0,z0)+(o.h??1.4),z0+uz*len/2);g.rotation.y=a;
    for(let i=0;i<3;i++){const d=rnd(0,len);emit(x0+ux*d,gY(x0+ux*d,z0+uz*d)+.2,z0+uz*d,{col,spd:2,up:2,life:.35,size:.45})}
    tk-=1/60;if(tk<=0&&enemyCanHit()&&inRect(P.x,P.z,x0,z0,ux,uz,len,wid+P.r)){tk=.25;hurtPlayer(dps*.25,o.hit||{})}})}
function crystalSpikes(x,z,r,col=0xa060ff){const n=Math.round(r*5),m=brMat('cspk'+col,()=>new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.7,roughness:.1,transparent:true,opacity:.9}));
  for(let i=0;i<n;i++){const a=rnd(0,TAU),rr=rnd(0,r*.9),px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr,h=rnd(1,2.4);const s=new THREE.Mesh(cone(.22,h,5),m);s.rotation.set(rnd(-.35,.35),rnd(0,3),rnd(-.35,.35));const b=gY(px,pz);
    addFx(s,1.3,(e,k)=>{const up=k<.15?k/.15:k>.75?1-(k-.75)/.25:1;s.position.set(px,b-h*.5+h*.6*up,pz)})}emit(x,gY(x,z)+.3,z,{n:20,col,col2:0xffffff,spd:4,up:2,life:.5,size:.35})}
function lightColumn(x,z,r,col,life=.6){const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,26,20,1,true),bmat(col,.6,true));addFx(c,life,(e,k)=>{c.position.set(x,gY(x,z)+13,z);c.scale.set(1-k*.7,1,1-k*.7);c.material.opacity=.6*(1-k)});flash(x,z,col,3)}
/* the arena floods (lava, poison water) except for safe islands — or, inverted, chosen zones fall away */
function arenaFlood(o){if(A.flood)endFlood();
  /* the warning lasts long enough to reach the nearest island */
  if(o.safe&&P&&!P.dead){const need=Math.min(...o.safe.map(q=>Math.max(0,Math.hypot(P.x-q.x,P.z-q.z)-q.r+P.r)));o=Object.assign({},o,{warn:Math.max(o.warn||1,Math.min((o.warn||1)+2,need/(Math.max(3,P.spd*(P.spdMul||1))*.88)+.35))})}const mat=o.lava?new THREE.MeshStandardMaterial({color:0x5a1004,map:lavaTex(),emissive:0xff4a10,emissiveMap:lavaTex(),emissiveIntensity:1.3,transparent:true,opacity:0,depthWrite:false})
    :new THREE.MeshBasicMaterial({color:o.col,transparent:true,opacity:0,depthWrite:false});
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(A.w+2,A.d+2),mat);pl.rotation.x=-Math.PI/2;pl.position.y=gY(0,0)+.1;pl.renderOrder=2;scene.add(pl);
  const zones=(o.safe||o.danger).map(s=>{const r=new THREE.Mesh(new THREE.RingGeometry(s.r-.25,s.r,48),bmat(o.safe?0xffffff:o.col,.8,true));r.rotation.x=-Math.PI/2;r.position.set(s.x,gY(s.x,s.z)+.35,s.z);r.renderOrder=4;scene.add(r);
    let pad=null;if(o.safe){pad=new THREE.Mesh(new THREE.CircleGeometry(s.r-.25,40),TM('pad'+o.col,0x3a3430,{flat:1}));pad.rotation.x=-Math.PI/2;pad.position.set(s.x,gY(s.x,s.z)+.3,s.z);pad.renderOrder=3;scene.add(pad)}
    else{pad=new THREE.Mesh(new THREE.CircleGeometry(s.r-.25,40),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthWrite:false}));pad.rotation.x=-Math.PI/2;pad.position.set(s.x,gY(s.x,s.z)+.3,s.z);pad.renderOrder=3;scene.add(pad)}return {s,r,pad}});
  A.flood=Object.assign({t:0,tk:0,pl,zones},o);if(o.label)banner(o.label,o.sub||'')}
function endFlood(){const f=A&&A.flood;if(!f)return;scene.remove(f.pl);f.zones.forEach(z=>{scene.remove(z.r);if(z.pad)scene.remove(z.pad)});A.flood=null}
function floodTick(dt){const f=A&&A.flood;if(!f)return;f.t+=dt;const on=f.t>f.warn,end=f.warn+f.T;const tt=performance.now()/1000;
  if(f.safe){f.pl.material.opacity=on?Math.min(.85,(f.t-f.warn)*2):.12+Math.sin(tt*8)*.06;f.pl.position.y=gY(0,0)+(on?.25:.1);if(f.lava)lavaTex().offset.set(tt*.03,tt*.02)}
  else f.zones.forEach(z=>{z.pad.material.opacity=on?.95:.25+Math.sin(tt*9)*.15});
  f.zones.forEach(z=>z.r.material.opacity=.5+Math.sin(tt*6)*.3);
  if(on&&f.t<end&&enemyCanHit()){f.tk-=dt;const inSafe=f.safe?f.safe.some(s=>Math.hypot(P.x-s.x,P.z-s.z)<s.r):!f.danger.some(s=>Math.hypot(P.x-s.x,P.z-s.z)<s.r);
    if(!inSafe&&f.tk<=0){f.tk=.5;hurtPlayer(f.dps*.5,{});addText(P.x,2.8,P.z,f.hurt||'Небезпечно!','#ff8060',.9)}
    if(Math.random()<.5){const x=rnd(-A.w/2,A.w/2),z=rnd(-A.d/2,A.d/2);emit(x,gY(x,z)+.3,z,{col:f.pc||f.col,spd:.5,up:2,life:.6,size:.5})}}
  if(f.t>=end+.6)endFlood()}
function randSafe(n,r,minGap=8){const L=[];for(let k=0;k<200&&L.length<n;k++){const x=rnd(-A.w/2+r+1,A.w/2-r-1),z=rnd(-A.d/2+r+1,A.d/2-r-1);if(L.every(s=>Math.hypot(s.x-x,s.z-z)>minGap))L.push({x,z,r})}return L}
function darkenWorld(on,k=.18){if(on){if(A._lit)return;A._lit={h:hemi.intensity,s:sun.intensity,f:scene.fog.color.getHex(),b:scene.background.getHex()};hemi.intensity*=k;sun.intensity*=k;scene.fog.color.multiplyScalar(.3);scene.background.multiplyScalar(.3)}
  else if(A._lit){hemi.intensity=A._lit.h;sun.intensity=A._lit.s;scene.fog.color.set(A._lit.f);scene.background.set(A._lit.b);A._lit=null}}
function detachParts(list,col){list.forEach(p=>{if(!p.parent)return;p.updateMatrixWorld();const wp=new V3(),wq=new THREE.Quaternion(),ws=new V3();p.matrixWorld.decompose(wp,wq,ws);p.parent.remove(p);p.position.copy(wp);p.quaternion.copy(wq);p.scale.copy(ws);
  const v=new V3(rnd(-4,4),rnd(4,8),rnd(-4,4)),sp=new V3(rnd(-4,4),rnd(-4,4),rnd(-4,4));let y0=wp.y;addFx(p,2.4,(e,k)=>{v.y-=22/60;p.position.addScaledVector(v,1/60);const gy=gY(p.position.x,p.position.z);if(p.position.y<gy){p.position.y=gy;v.multiplyScalar(.3)}p.rotation.x+=sp.x/60;p.rotation.z+=sp.z/60;if(k>.8)p.scale.multiplyScalar(.97)});
  emit(wp.x,wp.y,wp.z,{n:10,col:col,spd:3,up:2,life:.5,size:.4})})}
{const _up=update;update=function(dt){_up(dt);if(S.running&&A)floodTick(dt)}}
{const _cw=clearWorld;clearWorld=function(){if(A&&A.flood)endFlood();if(A&&A._lit)darkenWorld(false);_cw()}}

/* ---------- generic giant rig (humanoid joints, scaled up) ---------- */
function newGiantPose(){return {lean:0,twist:0,crouch:0,hover:0,hx:0,hy:0,sLx:0,sLz:-.12,eL:-.25,sRx:0,sRz:.12,eR:-.25,tL:0,tR:0,kL:0,kR:0,wing:0,roll:0}}
function giantRig(o){const g=new THREE.Group();g.rotation.order='YXZ';const u={rig:'titan',dcol:o.dcol||0xffffff};
  const hips=J(g,0,1,0),spine=J(hips,0,.12,0),chest=J(spine,0,.38,0),neck=J(chest,0,.4,0),head=J(neck,0,.16,0);
  const arm=s=>{const a=J(chest,s*.46,.22,0),el=J(a,0,-.56,0),ha=J(el,0,-.5,0);return [a,el,ha]};const leg=s=>{const t=J(hips,s*.2,-.04,0),kn=J(t,0,-.47,0),ft=J(kn,0,-.46,0);return [t,kn,ft]};
  const [shL,elL,haL]=arm(-1),[shR,elR,haR]=arm(1),[thL,knL,ftL]=leg(-1),[thR,knR,ftR]=leg(1);
  Object.assign(u,{hips,spine,chest,neck,head,shL,elL,haL,shR,elR,haR,thL,knL,ftL,thR,knR,ftR,Q:newGiantPose(),deathPose:titanDeath});g.userData=u;o.dress(g,u);g.scale.setScalar(o.s);return g}
function poseGiant(m,dt,T,rates){const u=m.mesh.userData,Q=u.Q,t=performance.now()/1000;const mv=u.mv=(u.mv||0)+((m.moving?1:0)-(u.mv||0))*Math.min(1,dt*6),ph=m.walk*.55;
  const D=Object.assign(newGiantPose(),T);if(!u.noLegs){D.tL+=Math.sin(ph)*.55*mv;D.tR-=Math.sin(ph)*.55*mv;D.kL+=Math.max(0,Math.sin(ph-1.2))*.8*mv;D.kR+=Math.max(0,Math.sin(ph+Math.PI-1.2))*.8*mv}
  D.sLx-=Math.sin(ph)*.3*mv;D.sRx+=Math.sin(ph)*.3*mv;D.lean+=Math.sin(t*1.3)*.02+.05*mv;D.hx+=Math.sin(t*.9)*.03;
  smoothPose(Q,D,dt,Object.assign({sRx:9,eR:9,sLx:9,eL:9,lean:6,crouch:7,hover:4},rates||{}));
  u.hips.position.y=1-Q.crouch*.28+(u.noLegs?0:Math.abs(Math.sin(ph))*.04*mv)+Q.hover;u.spine.rotation.x=Q.lean;u.chest.rotation.y=Q.twist;u.chest.rotation.z=Q.roll;u.head.rotation.x=Q.hx;u.head.rotation.y=Q.hy;
  u.shL.rotation.x=Q.sLx;u.shL.rotation.z=Q.sLz;u.elL.rotation.x=Q.eL;u.shR.rotation.x=Q.sRx;u.shR.rotation.z=Q.sRz;u.elR.rotation.x=Q.eR;
  u.thL.rotation.x=Q.tL-Q.crouch*.5;u.thR.rotation.x=Q.tR-Q.crouch*.5;u.knL.rotation.x=Q.kL+Q.crouch;u.knR.rotation.x=Q.kR+Q.crouch;u.ftL.rotation.x=-Q.crouch*.5;u.ftR.rotation.x=-Q.crouch*.5;
  if(m.hitT>0&&!m.act){u.spine.rotation.x-=m.hitT*.3}}
/* act phase helper: returns {n,ph,k} for the current act */
function AP(m){const a=m.act;if(!a)return {n:''};const [ph,k]=actPh(a);return {n:a.name,ph,k,a}}
function titanDeath(c,dt){const g=c.mesh,u=g.userData;if(!c.init){c.init=1;c.y0=g.position.y;c.rx=g.rotation.x}const k=Math.min(1,c.t/1.6);g.rotation.x=c.rx+.28*sstep(k);if(u.Q){u.Q.crouch=k;}
  if(u.dPose)u.dPose(c,dt,k);if(c.t<3.2&&Math.random()<.7){const p=g.position,s=g.scale.x;emit(p.x+rnd(-1.5,1.5)*s,p.y+rnd(.5,3)*s,p.z+rnd(-1.5,1.5)*s,{col:u.dcol,col2:0x101010,spd:1.5,up:2,life:.9,size:.7})}
  if(c.t>2.2)g.position.y=c.y0-(c.t-2.2)*1.8;if(c.t>5.5){scene.remove(g);return true}return false}
/* entrances, poses and camera for every titan */
const TPOSE={},TINTRO={};
{const _pr=poseRig;poseRig=function(m,dt){if(m.mesh.userData.rig==='titan'){const f=TPOSE[m.type];if(f)f(m,dt);return}_pr(m,dt)}}
{const _di=doIntro;doIntro=function(m,dt){const u=m.mesh.userData;if(u.rig!=='titan')return _di(m,dt);if(!m.introCam){m.introCam=1;introCamera(m)}
  m.intro-=dt;const ti=m.introT-Math.max(0,m.intro),k=1-Math.max(0,m.intro)/m.introT;(TINTRO[m.type]||introRise)(m,dt,ti,k);
  if(m.intro<=0){m.intro=0;m.untarget=false;if(m.y0==null)m.y=0;m.mesh.scale.setScalar(u.base)}}}
function introRise(m,dt,ti,k){m.y=-(1-sstep(k*1.3))*6;if(k<.8&&Math.random()<.8)dustPuff(m.x+rnd(-3,3),m.z+rnd(-3,3),2,0x3a3a3a,1.2);if(k<.8)shake(.05);if(ti>m.introT*.75&&!m.roared){m.roared=1;SFX.roar();shockwave(m.x,m.z,8,m.def.col||0xffffff,.6);shake(.4)}}
{const _ic=introCamera;introCamera=function(m){const cam=m.def.cam;if(cam&&m.def.boss){camShot('intro',Object.assign({m,inT:.7,out:1.1,lock:true,pri:3},cam));return}return _ic(m)}}
function titanDef(o){return Object.assign({boss:1,gold:200,spd:3.4,dmg:2.6,introT:4,bossHp:15000,stageHp:1.15},o)}

/* =====================================================================
   1. MOTHER HYDRA — five heads, poison, roots, regrowing necks
   ===================================================================== */
function buildHydra(){const g=new THREE.Group();g.rotation.order='YXZ';const u={rig:'titan',necks:[],dcol:0x80ff30,deathPose:titanDeath};
  const sk=scaledMat('hyd',0x2c3c22,5,7,{r:.45,m:.15,bump:.08}),belly=TM('hydb',0x6a6a42,{r:.7}),rot=TM('hydr',0x4a5a2a,{r:.9,e:0x2a4010,ei:.7});
  const body=J(g,0,0,0);u.body=body;body.add(MS(sphZ(22),sk,0,.3,-.8,2.4,1.35,3.1),MS(sphZ(16),belly,0,.05,.7,2,.85,1.5));
  for(let i=0;i<3;i++){const c=MS(new THREE.TorusGeometry(2.4+i*.35,.5-i*.08,10,28,Math.PI*1.25),sk,0,.15+i*.05,-1.8-i*.6);c.rotation.set(Math.PI/2,0,-Math.PI*.12+i*.4);body.add(c)}
  for(let i=0;i<18;i++){const a=rnd(-2.6,2.6),bz=rnd(-3,2);body.add(MS(sph(rnd(.15,.38),8),rot,Math.sin(a)*2*Math.max(.3,1-Math.abs(bz)/4),1.1+rnd(-.3,.3),bz))}
  for(let i=0;i<12;i++)body.add(MS(cone(.12,.7,5),TM('hysp',0x1a2010,{r:.5}),rnd(-1.4,1.4),1.5,-2.4+i*.35,-.3,0,rnd(-.4,.4)));
  for(let n=0;n<5;n++){const a=(n-2)*.42,root=J(body,Math.sin(a)*1.6,.9,.9+Math.cos(a)*.6);root.rotation.order='YXZ';const segs=[];let prev=root;
    for(let i=0;i<7;i++){const s=J(prev,0,i?.62:0,0);const r=.46-i*.03;s.add(MS(sph(1,12),sk,0,.31,0,r,.42,r));if(i%2)s.add(MS(cone(.07,.35,4),TM('hysp',0x1a2010),0,.3,-r,-1.2));segs.push(s);prev=s}
    const hd=J(prev,0,.62,0);hd.add(MS(sculptBox(.72,.46,1.15,(v,hx,hy,hz)=>{if(v.z>0){v.x*=1-.45*v.z/hz;v.y*=1-.3*v.z/hz}}),sk,0,.05,.35));
    const jaw=J(hd,0,-.16,.05);jaw.add(MS(sculptBox(.6,.14,1,(v,hx,hy,hz)=>{if(v.z>0)v.x*=1-.5*v.z/hz}),belly,0,0,.42));
    for(let k=0;k<6;k++){hd.add(part(cone(.03,.13,4),0xf0e8c8,(k%2?1:-1)*.22,-.12,.15+Math.floor(k/2)*.22,Math.PI));jaw.add(part(cone(.03,.12,4),0xf0e8c8,(k%2?1:-1)*.2,.08,.2+Math.floor(k/2)*.2))}
    [-1,1].forEach(s=>{hd.add(MS(sph(.07,8),TG(0xd8ff40,2.2),s*.25,.16,.55));hd.add(MS(curveGeo([[s*.2,.2,-.1],[s*.42,.4,-.35],[s*.4,.5,-.7]],.06,.01,8,5),TM('hyh',0x1a1a10,{r:.4})))});
    for(let k=0;k<5;k++)hd.add(MS(cone(.05,.4,4),rot,(k-2)*.12,.25,-.25,-1));
    u.necks.push({root,segs,hd,jaw,a,alive:1,s:1,lunge:0,lungeT:0,aim:0,breathT:0,regrow:0})}
  g.userData=u;g.scale.setScalar(1.7);return g}
MOB.hydra=titanDef({build:buildHydra,name:'Матір Гідра',spd:0,r:4.2,ai:'hydra',introT:3.6,col:0x80ff30,stageHp:1.2,cam:{dur:4.6,R:20,H:7,lookH:5,orbitAt:1.7,spd:.3}});
TINTRO.hydra=(m,dt,ti,k)=>{if(!m.placed){m.placed=1;m.x=0;m.z=-A.d/2+8.5;m.noRot=1;m.mesh.rotation.y=0;const w=waterDisc(m.x,m.z,9.5,'hyd',0x16220e,.9);w.position.y+=.05;for(let i=0;i<10;i++){const a=i/10*TAU;addProp(twistedTree(rnd(.6,.9),0x241e14,0x3a4a2a),m.x+Math.cos(a)*10.5,m.z+Math.sin(a)*10.5,0)}}
  m.y=-(1-sstep(k*1.25))*7;if(Math.random()<.9){const a=rnd(0,TAU),r=rnd(2,7);emit(m.x+Math.cos(a)*r,gY(m.x,m.z)+.3,m.z+Math.sin(a)*r,{col:0x6a8a50,col2:0xc8e0b0,spd:2,up:5,vy:4,life:.7,size:.5,grav:9})}if(k<.8)shake(.06);
  if(ti>2.6&&!m.roared){m.roared=1;SFX.roar();shockwave(m.x,m.z,10,0x80ff30,.6);shake(.5);ripple(m.x,gY(m.x,m.z)+.1,m.z,6,0x9ac080)}};
function hydraAlive(m){return m.mesh.userData.necks.filter(n=>n.alive)}
function neckLunge(n,tx,tz,delay,T=.9){timers.push({t:Math.max(0,delay-.55),fn:()=>{n.lungeT=T;n.tx=tx;n.tz=tz}})}
const HYDRA={gap:1.05,ultAt:[.65,.25],skills:[
  {id:'bite',cd:[5.5,4],go(m,c){const al=hydraAlive(m);if(!al.length)return false;const n=Math.min(al.length,m.p2?5:4);let last=0;for(let i=0;i<n;i++){const nk=al[i%al.length];const t=i===0?{x:P.x,z:P.z}:i===1?lead(m.x,m.z,9,1):{x:P.x+rnd(-4,4),z:P.z+rnd(-4,4)};
      const x=clamp(t.x,-A.w/2+1,A.w/2-1),z=clamp(t.z,-A.d/2+1,A.d/2-1),d=.95+i*.32;last=d;aoeCircle(x,z,2.3,d,m.dmg*1.3,{col:0x80ff30,col2:0xc0ff60,debris:0x3a4a2a,kb:2,kbFrom:{x,z}});neckLunge(nk,x,z,d)}m.busy=last+.2;SFX.roar()}},
  {id:'breath',cd:[9,7],max:16,go(m,c){const al=hydraAlive(m);if(!al.length)return false;const heads=m.p2&&al.length>1?2:1;bossAct(m,'breath',1.2,1,.5,{block:1});
    for(let h=0;h<heads;h++){const nk=al[(Math.random()*al.length)|0],off=heads>1?(h?.45:-.45):0,a=Math.atan2(c.ux,c.uz)+off,ux=Math.sin(a),uz=Math.cos(a),ox=m.x+ux*4,oz=m.z+uz*4;nk.breathT=2.2;nk.tx=ox+ux*8;nk.tz=oz+uz*8;
      aoeCone(ox,oz,ux,uz,.85,12,1.2,m.dmg*1.2,{col:0x80ff30,col2:0xa0ff40,poison:{dps:cDmg()*.6,t:4}});timers.push({t:1.2,fn:()=>{for(let i=1;i<=4;i++){const d=i*2.6;enemyZone(clamp(ox+ux*d+rnd(-1,1),-A.w/2+1,A.w/2-1),clamp(oz+uz*d+rnd(-1,1),-A.d/2+1,A.d/2-1),1.7+i*.25,6,cDmg()*.55,{col:0x70e030})}}})}
    shotFocus(m,{lookH:6,zoom:2.5})}},
  {id:'grasp',cd:[8,6.5],go(m,c){bossAct(m,'grasp',.6,.4,.4,{block:1});SFX.dig();for(let i=0;i<(m.p2?4:3);i++){const x=clamp(P.x+(i?rnd(-3.5,3.5):0),-A.w/2+1,A.w/2-1),z=clamp(P.z+(i?rnd(-3.5,3.5):0),-A.d/2+1,A.d/2-1);
    aoeCircle(x,z,2,1+i*.12,m.dmg*1.1,{root:1.3,col:0x8a6a20,debris:0x3a2a14,onHit:(x,z)=>rootSpikes(x,z,2)})}}},
  {id:'tail',cd:[5,4],max:10,go(m,c){bossAct(m,'tail',.8,.4,.5,{block:1});aoeCircle(m.x,m.z,9,.85,m.dmg*1.4,{kb:6,kbFrom:m,col:0x80ff30,col2:0xc0ff60,debris:0x3a4a2a,onHit:(x,z)=>shockwave(x,z,9,0x9ac060,.5)})}},
  {id:'regrow',cd:[14,11],p2:1,go(m,c){const dead=m.mesh.userData.necks.filter(n=>!n.alive&&!n.regrow);if(!dead.length)return false;const n=dead[0];n.regrow=3;m.regrowAcc=0;bossAct(m,'regrow',.2,3,.3,{block:1});banner('Голова відростає!','Завдай багато урону за 3 секунди, щоб зірвати відростання');
    timers.push({t:3,fn:()=>{if(m.dead)return;n.regrow=0;if((m.regrowAcc||0)<m.maxHp*.03){n.alive=1;m.hp=Math.min(m.maxHp,m.hp+m.maxHp*.025);addText(m.x,6,m.z,'Голова відросла','#a0ff60',1.4);SFX.roar()}
      else{addText(m.x,6,m.z,'Відростання зірвано!','#ffe080',1.5);m.stun=1.6;burst(m.x,m.z,20,0x80ff30,2)}}})}}],
  phase2(m){bossAct(m,'roar',.4,1.6,.4,{block:1});banner('Матір Гідра лютує!','Тепер відрубані голови можуть відрости');SFX.roar();shake(.5);shotFocus(m,{lookH:7,zoom:3,dur:2.2})},
  ult(m){bossAct(m,'roar',.6,7.2,.6,{block:1});banner('Пробудження болота!','Корені рвуть землю — потім болото здійметься. Біжи на острівці');camShot('pull',{dur:4,inT:.6,out:1,up:7,back:6,wmax:.75});
    for(let i=0;i<6;i++){timers.push({t:.5+i*.45,fn:()=>{if(m.dead)return;const vert=i%2,off=rnd(-.35,.35);if(vert){const x=clamp(P.x+off*8,-A.w/2+2,A.w/2-2);aoeLine(x,-A.d/2,0,1,A.d,2.4,1,m.dmg*1.5,{root:1,col:0x8a6a20,debris:0x3a2a14})}
      else{const z=clamp(P.z+off*6,-A.d/2+2,A.d/2-2);aoeLine(-A.w/2,z,1,0,A.w,2.4,1,m.dmg*1.5,{root:1,col:0x8a6a20,debris:0x3a2a14})}}})}
    timers.push({t:3.4,fn:()=>{if(!m.dead)arenaFlood({warn:1.8,T:5,safe:randSafe(3,3.2,9),dps:cDmg()*2.2,col:0x406a20,pc:0x80ff30,label:'Болото здіймається!',sub:'Стань на острівець',hurt:'Отруйна вода!'})}})}};
AI.hydra=function(m,dt,c){if(!m.placed)TINTRO.hydra(m,0,99,1);const al=hydraAlive(m),k=m.hp/m.maxHp;
  [.8,.6,.4,.2].forEach((th,i)=>{if(k<th&&!((m.sev||0)&(1<<i))){m.sev=(m.sev||0)|(1<<i);const L=hydraAlive(m);if(L.length>1){const n=pick(L);n.alive=0;const p=n.hd.getWorldPosition(new V3());emit(p.x,p.y,p.z,{n:50,col:0x60c020,col2:0x204010,spd:5,up:3,life:.9,size:.6,grav:10});
    banner('Голову відрубано!','Отруйна кров розливається');for(let j=0;j<3;j++)enemyZone(m.x+rnd(-5,5),m.z+rnd(3,8),1.8,7,cDmg()*.6,{col:0x60c020});SFX.die()}}});
  const lost=Math.floor((1-k)/.07);if(lost>(m.bled||0)){m.bled=lost;for(let j=0;j<2;j++)enemyZone(clamp(m.x+rnd(-6,6),-A.w/2+1,A.w/2-1),clamp(m.z+rnd(4,9),-A.d/2+1,A.d/2-1),1.5,6,cDmg()*.5,{col:0x60c020})}
  faceAngle(m,Math.atan2(P.x-m.x,P.z-m.z)*.6,dt,1.2);if(brain(m,dt,c,HYDRA))return};
{const _hm=hurtMob;hurtMob=function(m,d,o={}){if(m&&m.type==='hydra'&&m.act&&m.act.name==='regrow')m.regrowAcc=(m.regrowAcc||0)+d*(P?P.dmgMul||1:1);return _hm(m,d,o)}}
TPOSE.hydra=(m,dt)=>{const u=m.mesh.userData,t=performance.now()/1000,A_=AP(m),intro=m.intro>0?1-sstep(clamp((m.introT-m.intro-.8)/2,0,1)):0;
  u.body.position.y=Math.sin(t*.8)*.08;u.body.rotation.z=Math.sin(t*.5)*.02;
  u.necks.forEach((n,i)=>{n.lungeT=Math.max(0,n.lungeT-dt);n.breathT=Math.max(0,n.breathT-dt);const lk=n.lungeT>0?Math.sin((1-n.lungeT/.9)*Math.PI):0,bk=n.breathT>0?(n.breathT>1.2?(2.2-n.breathT):1):0;
    n.s+=((n.alive||n.regrow?1:0)*(n.regrow?1-n.regrow/3:1)+(n.alive?0:.0)-n.s)*Math.min(1,dt*(n.regrow?1.2:4));const s=Math.max(.02,n.s);
    let aimY=n.a*.8+Math.sin(t*.7+i*1.7)*.14;if((n.lungeT>0||n.breathT>0)&&n.tx!=null){const wa=Math.atan2(n.tx-m.x,n.tz-m.z)-m.mesh.rotation.y;aimY=Math.atan2(Math.sin(wa),Math.cos(wa))}
    n.aim+=(aimY-n.aim)*Math.min(1,dt*6);n.root.rotation.y=n.aim;const rest=[.12,.14,.18,.22,.24,.26,.28],roar=A_.n==='roar'&&A_.ph==='a'?.6:0;let sum=0;
    n.segs.forEach((q,j)=>{let r=rest[j]+Math.sin(t*1.3+i+j*.5)*.03-roar*.18+lk*.16+bk*(j<3?-.05:.12)-intro*.2;if(!n.alive&&!n.regrow&&j>=3)r+=.35;q.rotation.x=r;sum+=r;q.scale.setScalar(j>=3?s:1)});
    n.hd.rotation.x=-sum+.25+lk*.55-roar*.5+bk*.35;n.jaw.rotation.x=.08+lk*.7+roar*.8+bk*.9+(A_.n==='bite'?.1:0);n.hd.visible=s>.08;
    if(n.breathT>0&&n.breathT<1.2&&Math.random()<.9){const p=n.hd.getWorldPosition(_wq),a=m.mesh.rotation.y+n.aim;emit(p.x+Math.sin(a)*1.4,p.y-.4,p.z+Math.cos(a)*1.4,{col:0x80ff30,col2:0x305010,spd:1,dx:Math.sin(a)*9,dz:Math.cos(a)*9,vy:-3,life:.7,size:1,grow:1.4,drag:.97})}
    if(n.regrow>0&&Math.random()<.5){const p=n.segs[2].getWorldPosition(_wq);emit(p.x,p.y+1,p.z,{col:0xa0ff40,spd:1,up:2,life:.5,size:.5})}})};

/* =====================================================================
   2. LORD OF ASH — volcanic stone plates over a body of lava
   ===================================================================== */
function buildAshLord(){return giantRig({s:2.75,dcol:0xff6010,dress(g,u){const st=TM('ashst',0x1e1816,{r:.75,flat:1}),lv=brMat('ashlv',()=>new THREE.MeshStandardMaterial({color:0x6a1a04,emissive:0xff4a0a,emissiveIntensity:1.2,emissiveMap:lavaTex(),map:lavaTex(),roughness:.6})),plates=[];
  const plate=(par,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>{const p=MS(sculptBox(w,h,d,(v,hx,hy,hz)=>{v.x+=Math.sin(v.y*9+v.z*5)*.02;if(v.z>0)v.z+=.04*(1-Math.abs(v.x)/hx)}),st,x,y,z);p.rotation.set(rx,ry,rz);par.add(p);plates.push(p);return p};
  u.hips.add(MS(sphZ(12),lv,0,0,0,.34,.22,.26));plate(u.hips,.62,.26,.4,0,-.02,.02);
  u.spine.add(MS(limbGeo(new V3(0,-.05,0),new V3(0,.45,0),.26,.33,.1,10),lv));plate(u.spine,.5,.22,.12,0,.18,.22,.15);
  u.chest.add(MS(sphZ(14),lv,0,.05,0,.48,.36,.32));plate(u.chest,.62,.36,.22,-.17,.08,.2,.1,.25,.05);plate(u.chest,.62,.36,.22,.17,.08,.2,.1,-.25,-.05);plate(u.chest,.9,.5,.2,0,.1,-.24,0,0,0);
  const core=MS(sph(.15,14),TG(0xffa020,2.4),0,.06,.33);u.chest.add(core);u.core=core;const cl=new THREE.PointLight(0xff5a10,2.2,16,1.6);cl.position.set(0,.06,.6);u.chest.add(cl);u.coreL=cl;
  for(let i=0;i<6;i++)u.chest.add(at(new THREE.Mesh(box(.02,.18,.02),TG(0xff6010,2.2)),rnd(-.3,.3),rnd(-.15,.25),.31,0,0,rnd(-1,1)));
  const hd=u.head;hd.add(MS(sculptBox(.32,.34,.36,(v,hx,hy,hz)=>{if(v.y<0)v.x*=.8;if(v.z>0&&v.y<0)v.z+=.05}),st,0,.06,0));hd.add(MS(box(.26,.04,.02),TG(0xffa020,2.6),0,.08,.18));hd.add(MS(sphZ(8),lv,0,-.08,.12,.1,.06,.06));
  [-1,1].forEach(s=>{hd.add(MS(curveGeo([[s*.14,.15,-.02],[s*.42,.32,-.05],[s*.62,.6,-.2],[s*.55,.95,-.45],[s*.36,1.12,-.6]],.11,.012,16,8),TM('ashh',0x0e0a08,{r:.35})))});
  [[u.shL,-1],[u.shR,1]].forEach(([a,s])=>{plate(a,.42,.3,.42,s*.04,.04,0,0,0,-s*.35);a.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.52,.02),.13,.11,.15,8),lv));plate(a,.22,.36,.24,s*.05,-.28,.04)});
  [[u.elL,-1],[u.elR,1]].forEach(([e,s])=>{e.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.46,.03),.11,.1,.1,8),lv));plate(e,.22,.32,.22,0,-.24,.05)});
  [u.haL,u.haR].forEach(h=>{h.add(MS(dod(.17),st,0,-.08,.02,1.1,1,1.1));h.add(at(new THREE.Mesh(box(.02,.16,.02),TG(0xff6010,2.2)),0,-.08,.17,0,0,.5))});
  [[u.thL,-1],[u.thR,1]].forEach(([t,s])=>{t.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.47,.02),.15,.12,.15,8),lv));plate(t,.28,.36,.3,0,-.22,.04)});
  [u.knL,u.knR].forEach(k=>{k.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.44,0),.12,.1,.08,8),lv));plate(k,.24,.38,.26,0,-.22,.04)});
  [u.ftL,u.ftR].forEach(f=>{f.add(MS(sculptBox(.26,.14,.42,(v,hx,hy,hz)=>{if(v.z>0)v.y*=.7}),st,0,-.02,.08))});u.plates=plates}})}
MOB.ashlord=titanDef({build:buildAshLord,name:'Володар Попелу',spd:3.4,r:2.4,rng:5,ai:'ashlord',introT:3.8,col:0xff6020,stageHp:1.2,cam:{dur:4.6,R:18,H:6,lookH:5.5,orbitAt:1.8,spd:.3}});
TINTRO.ashlord=(m,dt,ti,k)=>{if(!m.lv){m.lv=1;const lp=lavaPool(m.x,m.z,3.4);A.lava.pop()}m.y=-(1-sstep(k*1.25))*8;if(Math.random()<.9){const a=rnd(0,TAU),r=rnd(1,5);emit(m.x+Math.cos(a)*r,gY(m.x,m.z)+.3,m.z+Math.sin(a)*r,{col:0xff7020,col2:0xffe080,spd:2,up:6,vy:5,life:.8,size:.5,grav:8})}
  if(k<.85)shake(.07);if(ti>2.8&&!m.roared){m.roared=1;SFX.roar();SFX.big();shockwave(m.x,m.z,10,0xff6020,.7);flameBurst(m.x,m.z,5);shake(.6)}};
function ashCracks(m,x,z,a0,n,len){for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*(TAU/n)*(n>4?1:.35),ux=Math.sin(a),uz=Math.cos(a);aoeLine(x,z,ux,uz,len,1.6,.55,m.dmg*1.1,{col:0xff5020,debris:0x2a1a14});
  timers.push({t:.55,fn:()=>{for(let d=1;d<len;d+=2.2){const px=x+ux*d,pz=z+uz*d;if(Math.abs(px)<A.w/2&&Math.abs(pz)<A.d/2){flameBurst(px,pz,.9);if(Math.random()<.5)enemyZone(px,pz,1,2.5,cDmg()*.45,{col:0xff5020})}}}})}}
const ASH={gap:1,ultAt:[.6,.2],skills:[
  {id:'punch',cd:[6,4.5],max:11,go(m,c){const f=facing(m,c);const side=(m.pSide=-(m.pSide||1));bossAct(m,'punch',.85,.25,.6,{block:1,face:f,side});const x=m.x+c.ux*5.5,z=m.z+c.uz*5.5;
      aoeCircle(x,z,3.6,1,m.dmg*1.7,{kb:5,kbFrom:{x,z},col:0xff4010,col2:0xffa040,debris:0x2a1a14,onHit:(x,z)=>{flameBurst(x,z,3);shockwave(x,z,4,0xff6020,.5);shake(.5);SFX.big()}});timers.push({t:.45,fn:()=>{if(!m.dead)ashCracks(m,x,z,f,5,12)}});
      if(m.p2)m.actQ=[()=>{const f2=Math.atan2(P.x-m.x,P.z-m.z),x2=m.x+Math.sin(f2)*5.5,z2=m.z+Math.cos(f2)*5.5;bossAct(m,'punch',.6,.25,.6,{block:1,face:f2,side:-side});aoeCircle(x2,z2,3.6,.75,m.dmg*1.6,{kb:5,kbFrom:{x:x2,z:z2},col:0xff4010,debris:0x2a1a14,onHit:(x,z)=>{flameBurst(x,z,3);shake(.4)}})}]}},
  {id:'wave',cd:[7.5,5.5],go(m,c){const f=facing(m,c);bossAct(m,'wave',.95,.3,.6,{block:1,face:f});const n=m.p2?3:1;for(let i=0;i<n;i++){const a=f+(n>1?(i-1)*.5:0),ux=Math.sin(a),uz=Math.cos(a);
      movingWave(m.x+ux*2.5,m.z+uz*2.5,ux,uz,30,9,10,m.dmg*1.5,0xff5010,{warn:1,h:2.2,pc:0xffa040,mesh:w=>new THREE.Mesh(new THREE.BoxGeometry(w,2.2,1.6),new THREE.MeshStandardMaterial({color:0x6a1a04,emissive:0xff5010,emissiveIntensity:1.4,map:lavaTex(),emissiveMap:lavaTex(),transparent:true,opacity:.9})),
        trail:(x,z)=>{if(Math.random()<.3)enemyZone(x,z,1.3,2.5,cDmg()*.45,{col:0xff5020})}})}shotFocus(m,{lookH:4,zoom:2.5})}},
  {id:'meteor',cd:[10,7.5],go(m,c){bossAct(m,'raise',1,.5,.6,{block:1});const n=m.p2?9:6;for(let i=0;i<n;i++){const x=clamp(P.x+(i?rnd(-6,6):0),-A.w/2+1,A.w/2-1),z=clamp(P.z+(i?rnd(-6,6):0),-A.d/2+1,A.d/2-1),T=1.4+i*.18;meteorFx(x,z,2.4,T,1);
      aoeCircle(x,z,2.4,T,m.dmg*1.4,{col:0xff5020,col2:0xffa040,onHit:(x,z)=>{flameBurst(x,z,2.4);enemyZone(x,z,1.8,3,cDmg()*.5,{col:0xff5020})}})}camShot('pull',{dur:2.8,inT:.5,out:.9,up:6,back:5,wmax:.6})}},
  {id:'dash',cd:[9,6.5],min:6,max:24,go(m,c){const f=facing(m,c);bossAct(m,'dashW',.75,0,0,{block:1,face:f});lineTele(m.x,m.z,c.ux,c.uz,Math.min(22,c.d+4),3.4,.75,0xff4010);
      m.actQ=[()=>{m.dash={t:Math.min(.9,(c.d+4)/24),ux:c.ux,uz:c.uz,hit:0,tr:0};bossAct(m,'dash',0,m.dash.t,.5,{block:1,face:f})}];SFX.roar()}},
  {id:'summon',cd:[18,15],go(m,c){bossAct(m,'summon',.8,.6,.6,{block:1});ringFx(m.x,m.z,6,0xff5020,.6);for(let i=0;i<4;i++){const a=i/4*TAU+.4,x=m.x+Math.cos(a)*5,z=m.z+Math.sin(a)*5;flameBurst(x,z,1.5);spawnMob(i%2?'asDemon':'asGolem',x,z)}banner('Виклик демонів!','')}}],
  phase2(m){bossAct(m,'roar',.4,2,.5,{block:1});banner('Броня Володаря розколюється!','Ядро палає яскравіше — атаки швидші');SFX.roar();shake(.7);const u=m.mesh.userData;detachParts(u.plates.filter((p,i)=>i%2===0),0xff6020);
    u.core.material=TG(0xffe080,3.4);u.coreL.intensity=4;shotFocus(m,{lookH:5,zoom:3,dur:2.4,pri:2})},
  ult(m){bossAct(m,'ult',1.2,8,.8,{block:1});const safe=randSafe(4,2.9,9);arenaFlood({warn:3,T:7,safe,dps:cDmg()*2.6,col:0xff5010,lava:1,pc:0xffa040,label:'Серце вулкана!',sub:'Арена заливається лавою — стань на кам’яний острівець',hurt:'Лава!'});
    camShot('pull',{dur:5,inT:.6,out:1.2,up:8,back:7,wmax:.8});for(let i=0;i<5;i++)timers.push({t:4+i*1.2,fn:()=>{if(m.dead)return;const s=pick(safe),x=s.x+rnd(-1,1),z=s.z+rnd(-1,1);meteorFx(x,z,1.8,1.2,1);aoeCircle(x,z,1.8,1.2,m.dmg*1.1,{col:0xff5020,onHit:(x,z)=>flameBurst(x,z,1.8)})}})}};
AI.ashlord=function(m,dt,c){if(m.dash){const d=m.dash;d.t-=dt;moveMob(m,d.ux,d.uz,24,dt);d.tr-=dt;if(d.tr<=0){d.tr=.12;enemyZone(m.x,m.z,1.6,3,cDmg()*.5,{col:0xff5020});flameBurst(m.x,m.z,1.4)}
    if(!d.hit&&hitsPlayer(m.x,m.z,m.r+.6)){d.hit=1;hurtPlayer(m.dmg*1.6,{kbx:d.ux,kbz:d.uz,kb:7,src:m})}if(d.t<=0){m.dash=null;shockwave(m.x,m.z,4,0xff6020,.4)}if(actTick(m,dt))return;return}
  if(brain(m,dt,c,ASH))return;if(c.d>6)moveMob(m,c.ux,c.uz,c.sp*(m.p2?1.25:1),dt)};
TPOSE.ashlord=(m,dt)=>{const a=AP(m),T={},t=performance.now()/1000;const R=a.a&&a.a.side<0;
  if(m.intro>0){T.crouch=.6;T.sLx=-1.2;T.sRx=-1.2;T.hx=.3;if(m.introT-m.intro>2.6){T.crouch=0;T.sLx=-2.6;T.sRx=-2.6;T.sLz=-.6;T.sRz=.6;T.hx=-.4;T.lean=-.25}}
  else if(a.n==='punch'){const k=a.k,arm=R?'sLx':'sRx',el=R?'eL':'eR';if(a.ph==='w'){T[arm]=-2.8*sstep(k);T[el]=-.5;T.lean=-.18*k;T.twist=(R?-.4:.4)*k}else if(a.ph==='a'){T[arm]=.15;T[el]=-.1;T.lean=.45;T.crouch=.55;T.twist=R?.2:-.2}else{T[arm]=-.3;T.lean=.2*(1-k);T.crouch=.4*(1-k)}}
  else if(a.n==='wave'){if(a.ph==='w'){T.sLx=T.sRx=-1.6;T.sLz=-.9;T.sRz=.9;T.lean=-.2;T.crouch=.3}else{T.sLx=T.sRx=-.6;T.sLz=-.2;T.sRz=.2;T.lean=.45;T.crouch=.5}}
  else if(a.n==='raise'||a.n==='ult'){T.sLx=T.sRx=-2.7;T.sLz=-.4;T.sRz=.4;T.eL=T.eR=-.3;T.hx=-.45;T.lean=-.2;if(a.n==='ult'){T.crouch=.25+Math.sin(t*3)*.05}}
  else if(a.n==='dashW'){T.crouch=.6;T.lean=.5;T.sLx=T.sRx=.5;T.sLz=-.5;T.sRz=.5}
  else if(a.n==='dash'){T.lean=.7;T.sLx=T.sRx=.9;T.sLz=-.3;T.sRz=.3;T.crouch=.2}
  else if(a.n==='summon'){T.sLz=-1.3;T.sRz=1.3;T.sLx=T.sRx=-.5;T.hx=-.3}
  else if(a.n==='roar'){T.lean=-.35;T.hx=-.5;T.sLz=-.9;T.sRz=.9;T.sLx=T.sRx=-.8;T.eL=T.eR=-1.2}
  poseGiant(m,dt,T,{lean:a.n==='punch'&&a.ph==='a'?14:6});const u=m.mesh.userData;if(u.core)u.core.scale.setScalar(1+Math.sin(t*4)*.12);
  if(Math.random()<.4){const p=u.chest.getWorldPosition(_wq);emit(p.x+rnd(-1,1),p.y+rnd(-1,1.5),p.z+rnd(-1,1),{col:0xff6010,col2:0xffd060,spd:.5,up:2,life:.6,size:.3})}};

/* =====================================================================
   3. CRYSTAL ARCHON — a floating colossus of crystal with a monolith head
   ===================================================================== */
const ARCH_CM=()=>brMat('arcm',()=>new THREE.MeshStandardMaterial({color:0x6a40c0,emissive:0x3a1a90,emissiveIntensity:.55,roughness:.08,metalness:.3,envMap:ENVTEX,envMapIntensity:1.4,transparent:true,opacity:.93}));
const ARCH_DM=()=>brMat('ardm',()=>new THREE.MeshStandardMaterial({color:0x0e0a18,roughness:.15,metalness:.6,envMap:ENVTEX,envMapIntensity:1.2}));
const ARCH_BM=()=>brMat('arbm',()=>new THREE.MeshStandardMaterial({color:0x40c8ff,emissive:0x1a70d0,emissiveIntensity:.7,roughness:.08,metalness:.2,transparent:true,opacity:.9}));
function prism(r,h,m){return grp(MS(cyl(r,r*1.05,h,6),m,0,h/2,0),MS(cone(r,r*1.7,6),m,0,h+r*.85,0))}
function buildArchon(scale=2.5,copy){return giantRig({s:scale,dcol:0xa060ff,dress(g,u){const cm=copy?TR(0x9a70ff,.45):ARCH_CM(),dm=copy?TR(0x5a40a0,.4):ARCH_DM(),bm=copy?TR(0x40c8ff,.45):ARCH_BM();u.noLegs=1;
  u.thL.visible=u.thR.visible=false;const low=new THREE.Group();u.hips.add(low);for(let i=0;i<9;i++){const p=prism(rnd(.08,.16),rnd(.4,.9),i%3?cm:dm);p.rotation.set(Math.PI+rnd(-.5,.5),rnd(0,3),rnd(-.5,.5));p.position.set(rnd(-.2,.2),0,rnd(-.15,.15));low.add(p)}u.low=low;
  u.hips.add(MS(oct(.3),dm,0,0,0,1.2,.7,1));u.spine.add(MS(oct(.28),cm,0,.22,0,1,1.3,.8));
  const ch=u.chest;ch.add(MS(oct(.46),dm,0,.08,0,1.1,.9,.75));for(let i=0;i<8;i++){const p=prism(rnd(.06,.12),rnd(.25,.5),i%2?cm:bm);p.position.set(rnd(-.35,.35),rnd(-.1,.25),rnd(.15,.3));p.rotation.set(rnd(-.8,.8),0,rnd(-.8,.8));ch.add(p)}
  [-1,1].forEach(s=>{const p=prism(.1,.5,cm);p.position.set(s*.32,.3,-.05);p.rotation.z=-s*.6;ch.add(p)});
  const core=MS(ico(.12,1),TG(0x60e0ff,2.4),0,.1,.3);ch.add(core);u.core=core;
  const hd=u.head;hd.add(MS(box(.24,.62,.2),dm,0,.28,0),MS(box(.18,.5,.04),cm,0,.28,.11));const eye=MS(ico(.07,1),TG(0xc0f0ff,3),0,.32,.13);hd.add(eye);u.eye=eye;
  [[u.shL,-1],[u.shR,1]].forEach(([a,s])=>{a.add(MS(oct(.18),dm,0,0,0,1,1,1));const up=prism(.09,.4,cm);up.rotation.x=Math.PI;up.position.y=-.05;a.add(up)});
  [u.elL,u.elR].forEach(e=>{const fa=prism(.08,.36,bm);fa.rotation.x=Math.PI;fa.position.y=-.08;e.add(fa)});
  [u.haL,u.haR].forEach(h=>{h.add(MS(oct(.13),dm,0,-.06,0,1,1.4,1));for(let k=0;k<3;k++){const f=prism(.025,.14,cm);f.rotation.x=Math.PI;f.position.set((k-1)*.05,-.15,.03);h.add(f)}});
  const orb=J(g,0,1.5,0);for(let i=0;i<10;i++){const a=i/10*TAU,p=prism(rnd(.05,.09),rnd(.18,.3),i%2?cm:bm);p.position.set(Math.cos(a)*.95,rnd(-.3,.3),Math.sin(a)*.95);p.rotation.set(rnd(0,3),0,rnd(0,3));orb.add(p)}u.orb=orb}})}
MOB.archon=titanDef({build:()=>buildArchon(2.5),name:'Архонт Кристалів',spd:3,r:2,rng:4,ai:'archon',introT:3.6,col:0xa060ff,stageHp:1.15,cam:{dur:4.4,R:16,H:5.5,lookH:5,orbitAt:1.6,spd:.32}});
MOB.archonCopy={build:()=>buildArchon(2.1,1),name:'Дзеркальна копія',hp:1,dmg:1.4,spd:0,r:1.6,ai:'skills',sk:['beam','spikes'],col:0xa060ff,style:'range',cd:9,mini:0,gold:5,introT:.4};
TPOSE.archonCopy=(m,dt)=>poseGiant(m,dt,{hover:.3+Math.sin(performance.now()/600)*.1,sLx:m.castT>0?-1.4:0,sRx:m.castT>0?-1.4:0});
MOB.archonShard={build:()=>{const g=new THREE.Group();g.add(prism(.35,1.6,ARCH_CM()),MS(ico(.2,1),TG(0x60e0ff,2)));g.children[0].position.y=-.8;g.userData={fam:'fly',hover:1.6,flap:0,amp:0};return g},name:'Уламок',hp:1,dmg:1.2,spd:0,r:.9,ai:'skills',sk:['volley'],col:0xa060ff,style:'range',cd:1.6,gold:3};
MOB.archonPylon={build:()=>{const g=new THREE.Group();g.add(prism(.5,3,ARCH_BM()),MS(dod(.6),ARCH_DM(),0,.2,0));g.userData={};return g},name:'Кристал живлення',hp:1,dmg:0,spd:0,r:.8,ai:'idle',gold:10};
MOB.archonPart=Object.assign({},MOB.archonCopy,{build:()=>{const g=new THREE.Group();for(let i=0;i<5;i++){const p=prism(rnd(.25,.4),rnd(1,1.8),i%2?ARCH_CM():ARCH_BM());p.position.set(rnd(-.5,.5),0,rnd(-.4,.4));p.rotation.set(rnd(-.4,.4),0,rnd(-.4,.4));g.add(p)}g.add(MS(ico(.25,1),TG(0x60e0ff,2.2),0,1.2,0));g.userData={fam:'fly',hover:.9,flap:0,amp:0};return g},
  name:'Уламок Архонта',mini:1,sk:['spikes','beam','slam'],spd:3,style:'melee',rng:2.5,cd:1.6,gold:40});
AI.idle=function(m){m.noRot=1};
const ARCH={gap:1,ultAt:[.55,.15],skills:[
  {id:'spear',cd:[5,3.8],go(m,c){bossAct(m,'point',.5,.9,.4,{block:1,face:facing(m,c)});for(let i=0;i<3;i++)timers.push({t:i*.35,fn:()=>{if(m.dead)return;const t=lead(m.x,m.z,12,.5);const x=clamp(t.x,-A.w/2+1,A.w/2-1),z=clamp(t.z,-A.d/2+1,A.d/2-1);
    aoeCircle(x,z,1.9,.9,m.dmg*1.3,{col:0xa060ff,col2:0x60e0ff,debris:0x4a4060,onHit:(x,z)=>crystalSpikes(x,z,1.9)})}})}},
  {id:'beam',cd:[9,7],max:24,go(m,c){const f=facing(m,c),dir=Math.random()<.5?1:-1,sw=m.p2?1.3:1;bossAct(m,'beam',1.3,2.4,.6,{block:1,face:f});teleFx(m.x,m.z,2,1.3,0x60e0ff);
    coneTele(m.x,m.z,f+dir*sw*.5,sw*1.2,22,1.3,0x60e0ff);timers.push({t:1.3,fn:()=>{if(m.dead)return;const a0=f-dir*sw*.9+0,a1=f+dir*sw*.9;sweepBeam(()=>m.x,()=>m.z,a0,a1,2.4,22,1.8,m.dmg*2.4,0x60e0ff,{h:2.6})}});shotFocus(m,{lookH:5,zoom:3})}},
  {id:'mirror',cd:[20,16],go(m,c){bossAct(m,'blink',.6,.2,.4,{block:1});const pts=[0,1,2,3].map(i=>{const a=i/4*TAU+rnd(0,1);return {x:clamp(P.x+Math.cos(a)*8,-A.w/2+3,A.w/2-3),z:clamp(P.z+Math.sin(a)*8,-A.d/2+3,A.d/2-3)}});
    timers.push({t:.6,fn:()=>{if(m.dead)return;const real=pts.splice(Math.random()*4|0,1)[0];emit(m.x,gY(m.x,m.z)+3,m.z,{n:40,col:0xa060ff,spd:5,up:2,life:.6,size:.6});m.x=real.x;m.z=real.z;
      pts.forEach(p=>{const s=spawnMob('archonCopy',p.x,p.z);s.hp=s.maxHp=m.maxHp*.012;s.dmg=m.dmg*.7;s.introT=s.intro=.3;s.until=9;s.mesh.rotation.y=Math.atan2(P.x-p.x,P.z-p.z)});banner('Дзеркальні копії!','Справжній Архонт — серед них')}})}},
  {id:'frag',cd:[24,20],first:14,go(m,c){bossAct(m,'shatter',.8,8,.6,{block:1});timers.push({t:.8,fn:()=>{if(m.dead)return;m.mesh.visible=false;m.untarget=true;emit(m.x,gY(m.x,m.z)+3,m.z,{n:60,col:0xa060ff,col2:0x60e0ff,spd:7,up:3,life:.8,size:.7});
      m.shards=[];for(let i=0;i<5;i++){const a=i/5*TAU,s=spawnMob('archonShard',m.x+Math.cos(a)*7,m.z+Math.sin(a)*7);s.hp=s.maxHp=m.maxHp*.02;s.dmg=m.dmg*.55;s.owner=m;m.shards.push(s)}banner('Розщеплення!','Розбий уламки — кожен ранить Архонта')}});
    timers.push({t:8.6,fn:()=>{if(m.dead)return;(m.shards||[]).forEach(s=>{if(!s.dead){killMob(s,true)}});m.mesh.visible=true;m.untarget=false;ringFx(m.x,m.z,4,0xa060ff,.6);shockwave(m.x,m.z,6,0xa060ff,.5);m.shards=null}})}},
  {id:'absorb',cd:[28,24],first:16,go(m,c){bossAct(m,'absorb',.6,6,.6,{block:1});m.shieldT=6.6;const pts=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sz])=>({x:sx*(A.w/2-5),z:sz*(A.d/2-4)}));
    m.pylons=pts.map(p=>{const s=spawnMob('archonPylon',p.x,p.z);s.hp=s.maxHp=m.maxHp*.022;return s});banner('Поглинання енергії!','Розбий кристали живлення, інакше Архонт відновиться')}}],
  phase2(m){bossAct(m,'shatter',.5,1.6,.5,{block:1});const u=m.mesh.userData;banner('Архонт розколюється!','Його руки стали окремими велетнями');SFX.big();shake(.6);
    timers.push({t:.7,fn:()=>{if(m.dead)return;u.elL.visible=u.elR.visible=false;[-1,1].forEach(s=>{const x=clamp(m.x+s*5,-A.w/2+2,A.w/2-2),z=m.z+2;const p=spawnMob('archonPart',x,z);p.hp=p.maxHp=m.maxHp*.08;p.dmg=m.dmg*.8;emit(x,gY(x,z)+2,z,{n:40,col:0xa060ff,spd:5,up:2,life:.6,size:.6})})}})},
  ult(m){bossAct(m,'ult',1,6,.8,{block:1});banner('Кришталевий вирок!','Стіни кристалів розріжуть арену — шукай проходи');camShot('pull',{dur:4.5,inT:.6,out:1,up:8,back:7,wmax:.8});
    const xs=[-A.w/2+7,-A.w/6,A.w/6,A.w/2-7].map(x=>x+rnd(-1.5,1.5)),zs=[-A.d/4,A.d/4].map(z=>z+rnd(-1,1));const lines=[];xs.forEach(x=>lines.push({x,z:-A.d/2,ux:0,uz:1,len:A.d}));zs.forEach(z=>lines.push({x:-A.w/2,z,ux:1,uz:0,len:A.w}));
    lines.forEach((L,i)=>{const gap=rnd(.2,.8)*L.len;const segs=[[0,gap-2.4],[gap+2.4,L.len]];segs.forEach(([a,b])=>{if(b-a<1)return;aoeLine(L.x+L.ux*a,L.z+L.uz*a,L.ux,L.uz,b-a,1.6,1.4+i*.1,m.dmg*1.8,{col:0xa060ff,debris:0x4a4060});
      timers.push({t:1.4+i*.1,fn:()=>{if(m.dead||!A)return;for(let d=a;d<b;d+=1.3){const x=L.x+L.ux*d,z=L.z+L.uz*d;const ob={x,z,r:.75,wall:1};A.obst.push(ob);const p=prism(.35,rnd(1.6,2.6),ARCH_CM());p.position.set(x,gY(x,z)-.2,z);p.rotation.set(rnd(-.2,.2),rnd(0,3),rnd(-.2,.2));scene.add(p);
        timers.push({t:6,fn:()=>{scene.remove(p);if(A)A.obst=A.obst.filter(o=>o!==ob)}})}}})})});
    timers.push({t:4.5,fn:()=>{if(m.dead)return;for(let i=0;i<18;i++){const a=i/18*TAU;eShoot(m.x,m.z,m.x+Math.cos(a)*10,m.z+Math.sin(a)*10,8,m.dmg*.8,{col:0xa060ff,size:.3})}}})}};
AI.archon=function(m,dt,c){if(m.shards){m.shards.forEach(s=>{if(s.dead&&!s.counted){s.counted=1;m.hp-=m.maxHp*.03;addText(m.x,5,m.z,'-'+Math.round(m.maxHp*.03),'#d0a0ff',1.2)}});if(m.hp<=0){m.mesh.visible=true;m.untarget=false;killMob(m)}}
  if(m.pylons&&m.act&&m.act.name==='absorb'){const al=m.pylons.filter(p=>!p.dead);if(!al.length){m.pylons=null;m.act=null;m.shieldT=0;m.stun=2;banner('Перевантаження!','Архонт оглушений');shockwave(m.x,m.z,5,0x60e0ff,.5)}
    else{m.hp=Math.min(m.maxHp,m.hp+m.maxHp*.01*al.length*dt);al.forEach(p=>{if(Math.random()<.25)lightning(p.x,gY(p.x,p.z)+3,p.z,m.x,gY(m.x,m.z)+4,m.z)})}}
  else if(m.pylons&&!m.act){m.pylons.forEach(p=>{if(!p.dead)killMob(p,true)});m.pylons=null}
  if(brain(m,dt,c,ARCH))return;if(c.d>8)moveMob(m,c.ux,c.uz,c.sp,dt);else if(c.d<4)moveMob(m,-c.ux,-c.uz,c.sp*.6,dt)};
{const _up=update;update=function(dt){_up(dt);if(!S.running)return;for(const m of mobs){if(m.until!=null&&!m.dead){m.until-=dt;if(m.until<=0){emit(m.x,gY(m.x,m.z)+2,m.z,{n:30,col:0xa060ff,spd:4,up:2,life:.5,size:.5});killMob(m,true)}}}}}
TPOSE.archon=(m,dt)=>{const a=AP(m),T={hover:.35+Math.sin(performance.now()/700)*.08},u=m.mesh.userData,t=performance.now()/1000;
  if(m.intro>0){const k=1-m.intro/m.introT;T.hover=-1.5+2*sstep(k);T.sLz=-1.2*k;T.sRz=1.2*k;T.hx=-.3*k}
  else if(a.n==='point'){T.sRx=-1.5;T.eR=-.1;T.twist=-.2}
  else if(a.n==='beam'){T.sLx=T.sRx=-1.3;T.sLz=-.5;T.sRz=.5;T.lean=a.ph==='w'?-.25:.15;T.hx=a.ph==='w'?-.3:.1}
  else if(a.n==='blink'||a.n==='shatter'){T.sLz=-1.4;T.sRz=1.4;T.sLx=T.sRx=-.6;T.hover=.6}
  else if(a.n==='absorb'){T.sLx=T.sRx=-2.6;T.sLz=-.5;T.sRz=.5;T.hx=-.5;T.hover=.9}
  else if(a.n==='ult'){T.sLx=T.sRx=-2.8;T.hx=-.6;T.hover=1.1}
  poseGiant(m,dt,T);u.orb.rotation.y+=dt*(a.n==='ult'||a.n==='absorb'?3:.8);u.orb.rotation.x=Math.sin(t*.6)*.15;u.low.rotation.y+=dt*.4;u.core.rotation.y+=dt*2;u.core.scale.setScalar(1+Math.sin(t*5)*.15+(a.n==='beam'&&a.ph==='w'?a.k*.8:0));
  if(Math.random()<.3){const p=u.low.getWorldPosition(_wq);emit(p.x+rnd(-.6,.6),p.y-.5,p.z+rnd(-.6,.6),{col:pick([0xa060ff,0x60e0ff]),spd:.3,vy:-1,life:.6,size:.3})}};

/* =====================================================================
   4. LEVIATHAN — an armoured sea serpent in a black pool, with tentacles
   ===================================================================== */
function buildLeviathan(){const g=new THREE.Group();g.rotation.order='YXZ';const u={rig:'titan',dcol:0x40e0ff,deathPose:titanDeath,segs:[]};
  const sk=scaledMat('levi',0x24485a,3,8,{r:.35,m:.3,bump:.07}),bel=TM('levb',0x8a9a8a,{r:.6}),arm=TM('leva',0x3a4a52,{r:.5,m:.5,flat:1});
  let prev=J(g,0,-1.2,0);for(let i=0;i<12;i++){const s=J(prev,0,i?.62:0,0);s.rotation.order='YXZ';const r=1-i*.045;s.add(MS(sph(1,14),sk,0,.31,0,r*.75,.46,r*.75),MS(sph(1,10),bel,0,.31,r*.32,r*.5,.42,r*.45));
    if(i%2===0)s.add(MS(sculptBox(r*1.1,.32,r*.5,()=>{}),arm,0,.35,-r*.45,-.3));s.add(MS(cone(.1,.6*r,4),TM('levf',0x1a3a4a),0,.3,-r*.78,-1.1));
    if(i%3===1){s.add(MS(cone(.06,.5,5),TM('cor'+i,pick([0xff7a8a,0xff9a40,0xb060ff])),r*.5,.3,-r*.4,-.6,0,-.6),MS(sph(.18,8),TM('shl',0xe8c8b0),-r*.55,.4,-r*.3,0,0,0,[1,.5,1]))}
    if(i===5)s.add(MS(box(.12,.12,1.4),barkMat('lpl',0x3a3026,1,2),-r*.5,.2,-r*.2,.3,.6,.2));u.segs.push(s);prev=s}
  const hd=J(prev,0,.62,0);hd.add(MS(sculptBox(1.1,.75,1.8,(v,hx,hy,hz)=>{if(v.z>0){v.x*=1-.4*v.z/hz;v.y*=1-.25*v.z/hz}if(v.y>0)v.y+=.08*Math.cos(v.x*3)}),sk,0,.1,.45));hd.add(MS(sculptBox(1.15,.3,1.2,()=>{}),arm,0,.5,0,-.15));
  const jaw=J(hd,0,-.25,-.1);jaw.add(MS(sculptBox(.95,.25,1.6,(v,hx,hy,hz)=>{if(v.z>0)v.x*=1-.45*v.z/hz}),bel,0,0,.7));for(let k=0;k<10;k++){const s=k%2?1:-1,z=.2+Math.floor(k/2)*.26;hd.add(part(cone(.05,.25,4),0xf0e8d8,s*(.42-z*.12),-.22,z,Math.PI));jaw.add(part(cone(.05,.22,4),0xf0e8d8,s*(.36-z*.1),.12,z+.2))}
  [-1,1].forEach(s=>{hd.add(MS(sph(.12,10),TG(0x40e0ff,2.6),s*.48,.28,.55));hd.add(MS(curveGeo([[s*.4,.4,-.3],[s*.8,.6,-.8],[s*.9,.4,-1.4]],.1,.01,10,6),arm));hd.add(MS(new THREE.PlaneGeometry(.8,.5),DBL(0x1a4a5a),s*.65,.1,-.2,0,s*.9,0))});
  u.head=hd;u.jaw=jaw;g.userData=u;g.scale.setScalar(1.8);return g}
function leviTentacle(){return serpent({key:'levt',vert:1,mat:scaledMat('levt',0x2a3a5a,2,6,{r:.35,m:.2}),n:9,r:.42,suckers:0xd8a0b0,mound:0x14202a,s:2.1})}
MOB.leviathan=titanDef({build:buildLeviathan,name:'Левіафан',spd:0,r:5.4,ai:'leviathan',introT:4,col:0x40e0ff,stageHp:1.25,cam:{dur:4.8,R:20,H:7,lookH:8,orbitAt:1.8,spd:.3}});
TINTRO.leviathan=(m,dt,ti,k)=>{if(!m.placed){m.placed=1;m.x=0;m.z=-A.d/2+8;m.noRot=1;m.y0=0;const pool=new THREE.Mesh(new THREE.CircleGeometry(6.5,48),new THREE.MeshStandardMaterial({color:0x020a12,roughness:.05,metalness:.6,envMap:ENVTEX,envMapIntensity:.6}));
    pool.rotation.x=-Math.PI/2;pool.position.set(m.x,gY(m.x,m.z)+.08,m.z);world.add(pool);const rim=new THREE.Mesh(new THREE.RingGeometry(6.4,7.2,48),bmat(0x80e0ff,.35,true));rim.rotation.x=-Math.PI/2;rim.position.set(m.x,gY(m.x,m.z)+.1,m.z);world.add(rim);A.obst.push({x:m.x,z:m.z,r:5.6});A.levPool=rim;
    m.tents=[0,1,2,3].map(i=>{const t=leviTentacle();t.position.set(0,-30,0);scene.add(t);return {g:t,up:0,x:0,z:0,ang:0,slam:0,want:0}});A.levTents=m.tents}
  m.y=-(1-sstep(k*1.2))*14;if(Math.random()<.9){const a=rnd(0,TAU),r=rnd(1,6);emit(m.x+Math.cos(a)*r,gY(m.x,m.z)+.3,m.z+Math.sin(a)*r,{col:0x80d0ff,col2:0xffffff,spd:2,up:7,vy:6,life:.8,size:.6,grav:9})}if(k<.85)shake(.07);
  if(ti>3&&!m.roared){m.roared=1;SFX.roar();SFX.big();shockwave(m.x,m.z,12,0x40e0ff,.7);ripple(m.x,gY(m.x,m.z)+.1,m.z,8)}};
function leviRaise(m,i,x,z,ang,T){const t=m.tents[i%m.tents.length];t.x=x;t.z=z;t.ang=ang;t.want=1;t.slam=0;t.T=T;aoeCircle(x,z,1.8,.7,m.dmg,{col:0x40e0ff,debris:0x2a3a3a});emit(x,gY(x,z)+.3,z,{n:30,col:0x80d0ff,spd:3,up:5,vy:4,life:.6,size:.5,grav:9});return t}
const LEVI={gap:1,ultAt:[.6,.25],skills:[
  {id:'tent',cd:[4,3],go(m,c){const n=m.p2?2:1;for(let i=0;i<n;i++){const a=rnd(0,TAU),x=clamp(P.x+Math.cos(a)*6,-A.w/2+2,A.w/2-2),z=clamp(P.z+Math.sin(a)*6,-A.d/2+2,A.d/2-2);const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
      const t=leviRaise(m,(m.tI=(m.tI||0)+1),x,z,Math.atan2(ux,uz),2.4);timers.push({t:.7,fn:()=>{if(m.dead)return;aoeLine(x,z,ux,uz,13,2.6,1,m.dmg*1.5,{col:0x40e0ff,debris:0x2a4a5a});timers.push({t:.75,fn:()=>{t.slam=1}})}})}m.busy=.6}},
  {id:'vortex',cd:[10,8],go(m,c){bossAct(m,'roar',.5,.8,.5,{block:1});vortexZone(P.x,P.z,4.6,4.2,5.5,cDmg()*1.6,0x40c0ff);banner('Водяний вихор!','Вибирайся з воронки')}},
  {id:'press',cd:[9,7.5],go(m,c){bossAct(m,'rise',.8,.6,.6,{block:1});ringWave(m.x,m.z,6,30,9,2.4,m.dmg*1.3,0x60c8ff,{warn:.8,hit:{slow:2.5}});if(m.p2)timers.push({t:1.4,fn:()=>{if(!m.dead)ringWave(m.x,m.z,6,30,9,2.4,m.dmg*1.3,0x60c8ff,{warn:.4,hit:{slow:2.5}})}})}},
  {id:'swallow',cd:[14,11],max:16,go(m,c){const f=Math.atan2(P.x-m.x,P.z-m.z);bossAct(m,'lunge',1.1,.6,.9,{block:1});coneTele(m.x,m.z,f,.6,16,1.1,0x40e0ff);
    timers.push({t:1.1,fn:()=>{if(m.dead||!enemyCanHit())return;const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz)-f;if(d<16+P.r&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.36){S.swallow={t:2.4,tk:0,m};P.mesh.visible=false;banner('Поглинання!','Левіафан тебе проковтнув');SFX.big()}}})}},
  {id:'call',cd:[17,14],go(m,c){bossAct(m,'roar',.5,1,.5,{block:1});SFX.roar();for(let i=0;i<5;i++){const a=rnd(-1.2,1.2)+Math.PI/2,x=m.x+Math.cos(a)*8,z=m.z+Math.sin(a)*8;emit(x,gY(x,z)+.3,z,{n:20,col:0x80d0ff,spd:2,up:4,life:.6,size:.5});spawnMob(i<3?'snFish':'snJelly',x,z)}banner('Поклик безодні!','')}}],
  phase2(m){bossAct(m,'roar',.5,2.2,.5,{block:1});banner('Левіафан руйнує храм!','Колони падають — тепер бій серед уламків');SFX.big();shake(.8);camShot('pull',{dur:3.5,inT:.5,out:1,up:7,back:6,wmax:.8});
    for(let i=0;i<7;i++)timers.push({t:.5+i*.3,fn:()=>{const x=rnd(-A.w/2+4,A.w/2-4),z=rnd(-A.d/2+10,A.d/2-3),a=rnd(0,TAU),ux=Math.sin(a),uz=Math.cos(a);aoeLine(x,z,ux,uz,8,2,1,m.dmg*1.4,{col:0x60c8ff,debris:0x6a8a86});
      timers.push({t:1,fn:()=>{const c=ruinColumn(4,0x6a8a86,0,true);c.position.set(x,gY(x,z),z);c.rotation.set(0,a,0);c.children.forEach(q=>{});const w=new THREE.Group();w.add(c);c.rotation.x=Math.PI/2;c.position.set(0,.4,0);w.position.set(x,gY(x,z),z);w.rotation.y=a;world.add(w);
        for(let d=.5;d<4;d+=1.1)A.obst.push({x:x+ux*d,z:z+uz*d,r:.55});dustPuff(x+ux*2,z+uz*2,16,0x8a9a96,1.4);shake(.3)}})}})},
  ult(m){bossAct(m,'rise',1.2,7,.8,{block:1});const gx=rnd(-A.w/2+6,A.w/2-6),gw=4.6;banner('Цунамі безодні!','Хвиля пройде через усю арену — стань у світлий прохід');camShot('pull',{dur:5,inT:.6,out:1,up:9,back:8,wmax:.85});
    lineTele(gx,-A.d/2,0,1,A.d,gw,2.4,0xffffff);for(let i=0;i<6;i++)timers.push({t:i*.4,fn:()=>lightColumn(gx,-A.d/2+4+i*5,1.2,0xc8f4ff,.6)});
    timers.push({t:2.4,fn:()=>{if(m.dead)return;const mk=w=>{const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:0x2a7aa0,emissive:0x0a3050,roughness:.1,metalness:.3,transparent:true,opacity:.82});
        const L=(gx+A.w/2+2)-gw/2,R=(A.w/2+2-gx)-gw/2;const a=new THREE.Mesh(new THREE.BoxGeometry(L,4.5,2.4),mat);a.position.x=-(gw/2+L/2);const b=new THREE.Mesh(new THREE.BoxGeometry(R,4.5,2.4),mat);b.position.x=gw/2+R/2;g.add(a,b);
        [a,b].forEach(q=>{const f=new THREE.Mesh(new THREE.BoxGeometry(q.geometry.parameters.width,.4,2.6),bmat(0xffffff,.7));f.position.y=2.3;q.add(f)});return g};
      const x0=gx,z0=-A.d/2,ux=0,uz=1;const mesh=mk();let hit=false;addFx(mesh,A.d/7,(e,k)=>{const z=z0+k*A.d;mesh.position.set(x0,gY(x0,z)+1.8,z);for(let i=0;i<4;i++)emit(rnd(-A.w/2,A.w/2),gY(0,z)+3.5,z,{col:0xe8f8ff,spd:2,up:3,life:.5,size:.7});
        if(!hit&&enemyCanHit()&&Math.abs(P.z-z)<1.4&&Math.abs(P.x-gx)>gw/2-.2){hit=true;hurtPlayer(m.dmg*2.4,{pct:.15,kbx:0,kbz:1,kb:8})}});shake(.4)}})}};
AI.leviathan=function(m,dt,c){if(!m.placed)TINTRO.leviathan(m,0,99,1);
  const sw=S.swallow;if(sw&&sw.m===m){sw.t-=dt;sw.tk-=dt;const ya=m.lyaw||0;P.x=clamp(m.x+Math.sin(ya)*6.8,-A.w/2+1,A.w/2-1);P.z=clamp(m.z+Math.cos(ya)*6.8,-A.d/2+1,A.d/2-1);P.rootT=.15;
    if(sw.tk<=0){sw.tk=.5;hurtPlayer(m.dmg*.4,{pct:.035})}if(sw.t<=0||P.dead){S.swallow=null;P.mesh.visible=true;P.inv=.6;P.kb={x:Math.sin(m.lyaw||0)*22,z:Math.cos(m.lyaw||0)*22,t:.3};emit(P.x,gY(P.x,P.z)+1,P.z,{n:40,col:0x80d0ff,spd:5,up:3,life:.6,size:.6});banner('Виплюнув!','')}return}
  if(brain(m,dt,c,LEVI))return};
{const _ki=killMob;killMob=function(m,silent){if(m&&m.type==='leviathan'&&S.swallow){S.swallow=null;if(P)P.mesh.visible=true}if(m&&m.tents&&!m.dead){m.tents.forEach(t=>scene.remove(t.g))}return _ki(m,silent)}}
{const _cw=clearWorld;clearWorld=function(){if(A&&A.levTents){A.levTents.forEach(t=>scene.remove(t.g));A.levTents=null}if(S.swallow){S.swallow=null;if(P)P.mesh.visible=true}_cw()}}
TPOSE.leviathan=(m,dt)=>{const u=m.mesh.userData,a=AP(m),t=performance.now()/1000;const tall=(m.p2?1.15:1)*(a.n==='rise'?1.25:1);let lunge=0,roar=0;
  if(a.n==='lunge'){lunge=a.ph==='w'?-.4*a.k:a.ph==='a'?1:1-a.k}if(a.n==='roar'&&a.ph!=='w')roar=1;if(a.n==='rise')roar=.5;
  const yaw=Math.atan2(P.x-m.x,P.z-m.z);m.lyaw=(m.lyaw??yaw)+(Math.atan2(Math.sin(yaw-(m.lyaw??yaw)),Math.cos(yaw-(m.lyaw??yaw))))*Math.min(1,dt*1.5);m.mesh.rotation.y=m.lyaw;
  let sum=0;u.segs.forEach((s,i)=>{const base=i<3?.1:i<7?.16:.15;s.rotation.x=(base+Math.sin(t*1.1-i*.5)*.04)/tall+lunge*(i>3?.06:0)-roar*(i>5?.06:0);s.rotation.z=Math.sin(t*.8-i*.4)*.06;sum+=s.rotation.x});
  u.head.rotation.x=.35-sum-roar*.5+lunge*.35;u.jaw.rotation.x=.12+roar*.7+Math.max(0,lunge)*.6+Math.max(0,Math.sin(t*1.5))*.05;
  (m.tents||[]).forEach(tn=>{tn.up+=((tn.want?1:0)-tn.up)*Math.min(1,dt*(tn.want?5:3));const g=tn.g;g.position.set(tn.x,gY(tn.x,tn.z)-13*(1-tn.up),tn.z);g.rotation.y=tn.ang;const su=g.userData;
    tn.sk=(tn.sk||0)+((tn.slam?1:0)-(tn.sk||0))*Math.min(1,dt*(tn.slam?10:3));su.seg.forEach((q,i)=>{q.rotation.x=lerp(Math.sin(t*2+i*.6)*.15,.19,tn.sk);q.rotation.z=Math.cos(t*1.6+i*.5)*.1*(1-tn.sk)});if(tn.want){tn.T-=dt;if(tn.T<=0)tn.want=0}});
  if(A.levPool)A.levPool.material.opacity=.25+Math.sin(t*2)*.1};

/* =====================================================================
   5. FALLEN ARCHANGEL — six broken wings, a spear of light, judgement
   ===================================================================== */
function buildArchangel(){return giantRig({s:2.8,dcol:0xffe080,dress(g,u){const gd=TM('agold',0xe8b850,{r:.28,m:.85,env:.9}),wh=TM('awh',0xf0ece2,{r:.5}),dk=TM('adk',0x050308,{r:.4}),gl=brMat('aglyph',()=>new THREE.MeshBasicMaterial({map:glyphTex(),color:0xffe080,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));u.noLegs=1;u.mats={gl};
  u.hips.add(MS(lathe('askirt',[[.2,.1],[.32,-.1],[.42,-.6],[.5,-1],[0,-1]],14),wh,0,0,0));for(let k=0;k<6;k++){const a=k/6*TAU;u.hips.add(MS(box(.12,.8,.03),gd,Math.cos(a)*.38,-.55,Math.sin(a)*.38,0,-a,0))}
  u.spine.add(MS(limbGeo(new V3(0,0,0),new V3(0,.42,0),.24,.3,.08,10),wh));u.chest.add(MS(sculptBox(.66,.46,.38,(v,hx,hy,hz)=>{if(v.z>0)v.z+=.05*(1-Math.abs(v.x)/hx)}),gd,0,.08,.02));u.chest.add(MS(new THREE.PlaneGeometry(.36,.3),gl,0,.08,.24));
  const hd=u.head;hd.add(MS(sph(.17,14),dk,0,.06,0,1,1.12,1.05),MS(dome(.2,12),gd,0,.1,-.02));[-1,1].forEach(s=>hd.add(MS(sph(.03,6),TG(0xffffff,3),s*.06,.08,.15,1.6,.6,1)));
  const halo=MS(new THREE.TorusGeometry(.28,.025,6,30,TAU*.82),TG(0xffe080,2),0,.32,-.12);halo.rotation.x=Math.PI/2+.3;hd.add(halo);u.halo=halo;
  [[u.shL,-1],[u.shR,1]].forEach(([a,s])=>{a.add(MS(dome(.17,12),gd,0,.03,0,1.2,.8,1.1));a.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.52,.02),.09,.08,.1,8),wh))});
  [u.elL,u.elR].forEach(e=>e.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.46,.02),.08,.07,.08,8),gd)));[u.haL,u.haR].forEach(h=>h.add(MS(sph(.07,8),wh,0,-.04,0)));
  const sp=grp(MS(cyl(.025,.025,2.6,6),TG(0xfff0c0,2),0,.4,0),MS(cone(.08,.45,4),TG(0xffffff,2.6),0,1.9,0));sp.rotation.x=Math.PI/2;u.haR.add(sp);u.spear=sp;
  const wingM=brMat('awing',()=>new THREE.MeshStandardMaterial({color:0xf8f0e0,emissive:0x8a7040,emissiveIntensity:.35,side:THREE.DoubleSide,roughness:.6}));u.mats.wing=wingM;u.wingJ=[];
  for(let p=0;p<3;p++)[-1,1].forEach(s=>{const w=J(u.chest,s*.12,.25-p*.18,-.22);w.rotation.order='YZX';for(let k=0;k<7;k++){const f=new THREE.Mesh(geo('awf',()=>{const q=new THREE.PlaneGeometry(.16,.85-.0);q.translate(0,-.4,0);return q}),wingM);f.position.set(s*(.12+k*.17),.25-k*.03,-k*.02);f.rotation.z=s*(.5+k*.16);if((k+p)%4===3)f.scale.y=.45;w.add(f)}u.wingJ.push({w,s,p})});
  const frag=J(g,0,1.9,0);for(let i=0;i<8;i++){const a=i/8*TAU,f=new THREE.Mesh(geo('afr',()=>{const q=new THREE.PlaneGeometry(.12,.5);return q}),wingM);f.position.set(Math.cos(a)*1.1,Math.sin(i)*.3,Math.sin(a)*1.1);f.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));frag.add(f)}u.frag=frag}})}
MOB.archangel=titanDef({build:buildArchangel,name:'Падший Архангел',spd:3.6,r:2.1,rng:4,ai:'archangel',introT:3.8,col:0xffe080,stageHp:1.15,cam:{dur:4.6,R:17,H:6,lookH:6,orbitAt:1.8,spd:.3}});
TINTRO.archangel=(m,dt,ti,k)=>{m.y=(1-sstep(k*1.15))*18;if(Math.random()<.8)emit(m.x+rnd(-2,2),gY(m.x,m.z)+m.y+rnd(0,4),m.z+rnd(-2,2),{col:0xffe8a0,col2:0xffffff,spd:1,up:-1,life:.8,size:.6});
  if(m.y<.5&&!m.roared){m.roared=1;SFX.big();lightColumn(m.x,m.z,3,0xfff0c0,1);shockwave(m.x,m.z,10,0xffe080,.7);shake(.6);flash(m.x,m.z,0xffffff,5)}};
function angCol(m){return m.p2?0xb060ff:0xffe080}
const ANGEL={gap:1,ultAt:[.55,.2],skills:[
  {id:'spear',cd:[5,3.8],go(m,c){const f=facing(m,c),ux=c.ux,uz=c.uz,col=angCol(m);bossAct(m,'throw',.9,.2,.5,{block:1,face:f});lineTele(m.x,m.z,ux,uz,26,1.6,.95,col);
    timers.push({t:.95,fn:()=>{if(m.dead)return;const x0=m.x,z0=m.z,sp=grp(MS(cyl(.12,.12,3,6),TG(col,2.4)),MS(cone(.3,1,4),TG(0xffffff,3),0,2,0));sp.rotation.x=Math.PI/2;const w=new THREE.Group();w.add(sp);w.rotation.y=f;let hit=false;
      addFx(w,.55,(e,k)=>{const d=k*26,x=x0+ux*d,z=z0+uz*d;w.position.set(x,gY(x,z)+1.6,z);emit(x,gY(x,z)+1.6,z,{col,spd:.5,life:.3,size:.6});if(!hit&&enemyCanHit()&&Math.hypot(P.x-x,P.z-z)<1.3){hit=true;hurtPlayer(m.dmg*1.6,{kbx:ux,kbz:uz,kb:5})}});
      const ex=clamp(x0+ux*Math.min(26,c.d+3),-A.w/2+1,A.w/2-1),ez=clamp(z0+uz*Math.min(26,c.d+3),-A.d/2+1,A.d/2-1);aoeCircle(ex,ez,3,.55,m.dmg*1.2,{col,col2:0xffffff,debris:0xd8d0c0,onHit:(x,z)=>lightColumn(x,z,1.5,col,.5)})}});if(m.p2)m.actQ=[()=>{const f2=Math.atan2(P.x-m.x,P.z-m.z);bossAct(m,'throw',.5,.2,.4,{block:1,face:f2});const ux2=Math.sin(f2),uz2=Math.cos(f2);aoeLine(m.x,m.z,ux2,uz2,26,1.6,.6,m.dmg*1.5,{col,debris:0})}]}},
  {id:'judge',cd:[8,6],go(m,c){bossAct(m,'raise',.7,1.2,.5,{block:1});const col=angCol(m),n=m.p2?10:7;for(let i=0;i<n;i++){const x=clamp(P.x+(i?rnd(-6,6):0),-A.w/2+1,A.w/2-1),z=clamp(P.z+(i?rnd(-6,6):0),-A.d/2+1,A.d/2-1);
    aoeCircle(x,z,2,1+i*.14,m.dmg*1.3,{col,col2:0xffffff,debris:0,onHit:(x,z)=>lightColumn(x,z,1.8,col,.6)})}}},
  {id:'dash',cd:[9,7],min:4,go(m,c){const f=facing(m,c),len=Math.min(30,c.d+8),col=angCol(m);bossAct(m,'dashW',.8,0,0,{block:1,face:f});lineTele(m.x,m.z,c.ux,c.uz,len,3.2,.8,col);
    m.actQ=[()=>{m.dash={t:len/30,ux:c.ux,uz:c.uz,hit:0,tr:0};bossAct(m,'dash',0,len/30,.5,{block:1,face:f})}]}},
  {id:'blades',cd:[14,11],go(m,c){bossAct(m,'spin',.6,4,.5,{block:1});const col=angCol(m),n=m.p2?8:6,x=m.x,z=m.z;const g=new THREE.Group();for(let i=0;i<n;i++){const b=MS(sculptBox(.25,.08,1.6,(v,hx,hy,hz)=>{v.x*=1-Math.abs(v.z)/hz*.8}),TG(col,2.2));b.position.x=1;g.add(b)}
    let tk=0;teleFx(x,z,3,.6,col);timers.push({t:.6,fn:()=>{addFx(g,4,(e,k)=>{const R=2+k*12;g.position.set(m.x,gY(m.x,m.z)+1.3,m.z);g.rotation.y+=.05;g.children.forEach((b,i)=>{const a=i/n*TAU;b.position.set(Math.cos(a)*R,0,Math.sin(a)*R);b.rotation.y=-a});
      tk-=1/60;if(tk<=0&&enemyCanHit()){const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz);if(Math.abs(d-R)<1.2){let near=false;g.children.forEach(b=>{b.getWorldPosition(_wq);if(Math.hypot(_wq.x-P.x,_wq.z-P.z)<1.3)near=true});if(near){tk=.5;hurtPlayer(m.dmg*.9,{})}}}})}})}},
  {id:'fall',cd:[16,12],first:9,go(m,c){bossAct(m,'rise',.8,2.6,.8,{block:1});m.fall={t:0};const col=angCol(m);const sh=new THREE.Mesh(new THREE.RingGeometry(4.2,4.6,48),bmat(col,.8,true));const d=new THREE.Mesh(new THREE.CircleGeometry(4.2,48),bmat(col,.2,true));[sh,d].forEach(q=>{q.rotation.x=-Math.PI/2});
    const gp=grp(sh,d);addFx(gp,2.6,(e,k)=>{if(!m.fall)return;if(k<.7){m.fall.x=P.x;m.fall.z=P.z}gp.position.set(m.fall.x,gY(m.fall.x,m.fall.z)+.12,m.fall.z);d.material.opacity=.15+k*.35});
    timers.push({t:.8,fn:()=>{m.untarget=true}});timers.push({t:2.6,fn:()=>{if(m.dead)return;m.x=m.fall.x;m.z=m.fall.z;m.fall=null;m.untarget=false;m.y=0;shockwave(m.x,m.z,6,col,.6);lightColumn(m.x,m.z,4,col,.7);shake(.8);SFX.big();if(hitsPlayer(m.x,m.z,4.4))hurtPlayer(m.dmg*2.1,{kb:6,kbFrom:m})}})}}],
  phase2(m){bossAct(m,'transform',.5,2.2,.6,{block:1});banner('Крила розкриваються!','Світло Архангела стає темрявою');SFX.roar();shake(.6);const u=m.mesh.userData;
    u.mats.wing.color.set(0x2a1838);u.mats.wing.emissive.set(0x6a20c0);u.mats.wing.emissiveIntensity=.6;u.mats.gl.color.set(0xb060ff);u.halo.material=TG(0x8a30ff,2);u.spear.children.forEach(c=>c.material=TG(0xb060ff,2.4));shotFocus(m,{lookH:6,zoom:3,dur:2.4,pri:2})},
  ult(m){bossAct(m,'ult',.8,10,.8,{block:1});banner('Суд останнього дня','Світ темніє — читай знаки на землі');darkenWorld(true,.16);camShot('pull',{dur:6,inT:.8,out:1.2,up:9,back:8,wmax:.8});const col=angCol(m);
    const lines=(off,vert)=>{for(let i=0;i<5;i++){if(vert){const x=-A.w/2+A.w*(i+off)/5;aoeLine(x,-A.d/2,0,1,A.d,2.6,1.3,m.dmg*1.6,{col,debris:0})}else{const z=-A.d/2+A.d*(i+off)/5;aoeLine(-A.w/2,z,1,0,A.w,2.6,1.3,m.dmg*1.6,{col,debris:0})}}};
    timers.push({t:1,fn:()=>!m.dead&&lines(.2,1)},{t:2.8,fn:()=>!m.dead&&lines(.7,1)},{t:4.6,fn:()=>{if(m.dead)return;ringWave(0,0,1,30,8,2.4,m.dmg*1.5,col,{warn:.8});timers.push({t:1.2,fn:()=>!m.dead&&ringWave(0,0,1,30,8,2.4,m.dmg*1.5,col,{warn:.5})})}},
      {t:7,fn:()=>{if(m.dead)return;for(let i=0;i<3;i++)timers.push({t:i*.55,fn:()=>{const x=P.x,z=P.z;aoeLine(x-14,z,1,0,28,2.4,1,m.dmg*1.4,{col,debris:0});aoeLine(x,z-14,0,1,28,2.4,1,m.dmg*1.4,{col,debris:0})}})}},{t:10,fn:()=>darkenWorld(false)})}};
AI.archangel=function(m,dt,c){if(m.dash){const d=m.dash;d.t-=dt;moveMob(m,d.ux,d.uz,30,dt);d.tr-=dt;if(d.tr<=0){d.tr=.1;enemyZone(m.x,m.z,1.2,2.5,cDmg()*.5,{col:angCol(m)})}if(!d.hit&&hitsPlayer(m.x,m.z,m.r+.6)){d.hit=1;hurtPlayer(m.dmg*1.5,{kbx:d.ux,kbz:d.uz,kb:6,src:m})}if(d.t<=0)m.dash=null;actTick(m,dt);return}
  if(m.fall){m.y=Math.min(18,(m.y||0)+dt*24);actTick(m,dt);return}
  if(brain(m,dt,c,ANGEL))return;if(c.d>7)moveMob(m,c.ux,c.uz,c.sp,dt);else if(c.d<4.5)moveMob(m,-c.ux,-c.uz,c.sp*.7,dt);else moveMob(m,-c.uz*m.strafe,c.ux*m.strafe,c.sp*.5,dt)};
TPOSE.archangel=(m,dt)=>{const a=AP(m),u=m.mesh.userData,t=performance.now()/1000;const T={hover:.45+Math.sin(t*1.6)*.12,wing:m.p2?1:.25};
  if(m.intro>0){T.sLz=-1;T.sRz=1;T.wing=1;T.hx=.3}
  else if(a.n==='throw'){if(a.ph==='w'){T.sRx=-2.9;T.eR=-.6;T.twist=.4;T.lean=-.15}else{T.sRx=-.6;T.eR=-.1;T.twist=-.3;T.lean=.3}}
  else if(a.n==='raise'||a.n==='ult'){T.sLx=T.sRx=-2.8;T.sLz=-.3;T.sRz=.3;T.hx=-.5;T.wing=1}
  else if(a.n==='dashW'){T.lean=.5;T.wing=1;T.sRx=.6}else if(a.n==='dash'){T.lean=1.1;T.wing=1.1;T.sRx=.9;T.sLx=.9}
  else if(a.n==='spin'){T.sLz=-1.5;T.sRz=1.5;T.wing=1}else if(a.n==='rise'){T.wing=1.2;T.hover=1.2;T.lean=-.2}else if(a.n==='transform'){T.sLz=-1.3;T.sRz=1.3;T.hx=-.5;T.wing=1.3;T.lean=-.3}
  poseGiant(m,dt,T,{wing:3});const W=u.Q.wing;u.wingJ.forEach(({w,s,p})=>{w.rotation.y=-s*(.3-W*.25)+Math.sin(t*1.4+p)*.04*s;w.rotation.z=s*(.1+p*.35-W*.15)+(a.n==='dash'?s*.4:0);w.rotation.x=-.2+p*.15});
  u.frag.rotation.y+=dt*.6;u.halo.rotation.z+=dt*.3;if(Math.random()<.35){const p=u.chest.getWorldPosition(_wq);emit(p.x+rnd(-1.2,1.2),p.y+rnd(-1,1.5),p.z+rnd(-1,1),{col:angCol(m),spd:.2,vy:-.6,life:.8,size:.3})}};
