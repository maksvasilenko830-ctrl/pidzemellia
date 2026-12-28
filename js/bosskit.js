/* =====================================================================
   BOSSKIT — the toolkit behind the Boss Combat Bible.
   · damage tiers measured in the hero's health (light / mid / strong /
     ultimate), so a levelled hero still has to dodge;
   · ring waves with gaps that can be dashed through or blocked by cover;
   · breakable nodes (seals, crystals, knots, obelisks...) that open a path
     or cancel an attack;
   · casts that can be interrupted by hitting the boss hard enough;
   · "open" windows after big attacks: the boss stands stunned and takes
     more damage;
   · phases at fixed health thresholds with a short cinematic beat.
   Attacks are built from the shared helpers (aoeCircle, aoeLine,
   aoeCone, eShoot, enemyZone) and the kit's own hazards, which are sent
   to the partner in the campaign for two, so both see and dodge them.
   ===================================================================== */
const BK={cover:[],nodes:new Set(),hz:[],net:{},nextId:1};
BK.T={L:.09,M:.14,S:.21,U:.34};
function bkK(){const d=S.diff||2;return d<=1?.7:d===2?1:Math.min(1.45,1+.12*(d-2))}
/* a hit worth a share of the hero's max health (armour does not soften it) */
function bkHit(tier,o={}){return Object.assign({pct:(BK.T[tier]||tier)*bkK()},o)}
const bkPx=()=>P?P.x:0,bkPz=()=>P?P.z:0;
const bkClampX=x=>clamp(x,-A.w/2+1.2,A.w/2-1.2),bkClampZ=z=>clamp(z,-A.d/2+1.2,A.d/2-1.2);
/* the partner sees kit hazards: the host sends them, the guest runs the same thing */
function bkNet(name,fn){BK.net[name]=fn;return function(...a){if(typeof coopHost==='function'&&coopHost()&&coopGuestActive()&&!(typeof COOP!=='undefined'&&COOP.replay)){try{coopPush(['Z',name,JSON.parse(JSON.stringify(a))])}catch(e){}}return fn(...a)}}
{const _ch=typeof coopHandle==='function'?coopHandle:null;if(_ch)coopHandle=function(e){if(Array.isArray(e)&&e[0]==='Z'&&typeof e[1]==='number'){if(e[1]<=COOP.seenSeq)return;COOP.seenSeq=e[1];
  if(coopGuest()){const f=BK.net[e[2]];if(f&&Array.isArray(e[3])){COOP.replay=true;try{f(...e[3])}catch(x){}finally{COOP.replay=false}}}return}return _ch(e)}}

/* ---------- cover: pillars and rocks between a wave and the hero stop it ---------- */
function bkCovered(sx,sz,px,pz){const L=BK.cover.concat(A&&A.obst?A.obst:[]),dx=px-sx,dz=pz-sz,l2=dx*dx+dz*dz||1;
  for(const o of L){if(!o||o.dead)continue;const t=((o.x-sx)*dx+(o.z-sz)*dz)/l2;if(t<.05||t>.97)continue;const cx=sx+dx*t,cz=sz+dz*t;if(Math.hypot(o.x-cx,o.z-cz)<(o.r||.8)*.95)return true}return false}
const bkDodging=()=>!!(P&&(P.inv>0||(P.dash&&P.dash.roll)||P.y>.8));

/* ---------- expanding ring wave: gaps (angle, width) let you through; cover and dashes beat it ---------- */
/* a ring wave nobody can outrun must have a way through: without gaps of its own it gets two — one close to where the hero stands */
function bkAutoGaps(x,z){const pa=P?Math.atan2(P.x-x,P.z-z):Math.random()*TAU;return [[pa+rnd(-.6,.6),.95],[pa+Math.PI+rnd(-.5,.5),.95]]}
const bkRing=bkNet('ring',function(x,z,o){const r0=o.r0||1,r1=o.r1||16,spd=o.spd||7,band=o.band||1.2,warn=o.warn??.7,col=o.col??0xff6040,gaps=o.gaps&&o.gaps.length?o.gaps:bkAutoGaps(x,z),h=o.h||1.4,T=(r1-r0)/spd;
  teleFx(x,z,r0+band,warn,col);gaps.forEach(([a,w])=>{for(let k=0;k<3;k++){const rr=r0+2+k*2.5;afxSoftRing(x+Math.sin(a)*rr,z+Math.cos(a)*rr,.6,0xffffff,warn+.4,{s0:1,s1:1.2,a:.9})}});
  timers.push({t:warn,fn:()=>{if(!A)return;const arcs=[];let st=0;const G=gaps.map(([a,w])=>[((a%TAU)+TAU)%TAU,w]).sort((p,q)=>p[0]-q[0]);
    const segs=[];if(!G.length)segs.push([0,TAU]);else{for(let i=0;i<G.length;i++){const e=G[i][0]+G[i][1]/2,n=G[(i+1)%G.length],s2=n[0]-n[1]/2+(i===G.length-1?TAU:0);if(s2>e)segs.push([e,s2-e])}}
    const grp=new THREE.Group();segs.forEach(([s,l])=>{const g=new THREE.CylinderGeometry(1,1,h,Math.max(6,Math.round(l*12)),1,true,s,l);g.translate(0,h/2,0);const m=new THREE.Mesh(g,afxBeamMatCached(col));m.renderOrder=7;grp.add(m)});
    scene.add(grp);let hit=false;const base=gY(x,z);
    addFx(grp,T,(e,k)=>{const r=r0+(r1-r0)*k;grp.position.set(x,base+.05,z);grp.scale.set(r,1,r);grp.children.forEach(c=>c.material.opacity=1-k*.5);
      if(Math.random()<.9){const a=Math.random()*TAU;let inGap=false;for(const [ga,gw] of gaps){let d=Math.atan2(Math.sin(a-ga),Math.cos(a-ga));if(Math.abs(d)<gw/2)inGap=true}if(!inGap)emit(x+Math.sin(a)*r,gY(x,z)+.3,z+Math.cos(a)*r,{col,spd:.6,up:1.6,life:.45,size:.5})}
      if(hit||!enemyCanHit()||bkDodging())return;const d=Math.hypot(P.x-x,P.z-z);if(Math.abs(d-r)>band/2+P.r*.5)return;
      const pa=Math.atan2(P.x-x,P.z-z);for(const [ga,gw] of gaps){if(Math.abs(Math.atan2(Math.sin(pa-ga),Math.cos(pa-ga)))<gw/2)return}
      if(o.cover!==false&&bkCovered(x,z,P.x,P.z))return;hit=true;hurtPlayer(0,bkHit(o.tier||'M',{kb:2.5,kbFrom:{x,z},slow:o.slow||0,safe:o.safe||null}))});}})});
const _bkBeamMats={};function afxBeamMatCached(col){if(_bkBeamMats[col])return _bkBeamMats[col];const m=afxBeamMat('beam');m.color.setHex(col);m.transparent=true;CACHED.add(m);return _bkBeamMats[col]=m}

/* ---------- strikes built on the shared (partner-visible) helpers ---------- */
function bkCircle(x,z,r,warn,tier,o={}){aoeCircle(bkClampX(x),bkClampZ(z),r,warn,0,bkHit(tier,o))}
function bkLine(x,z,ux,uz,len,wid,warn,tier,o={}){aoeLine(x,z,ux,uz,len,wid,warn,0,bkHit(tier,o))}
function bkCone(x,z,ang,spread,r,warn,tier,o={}){aoeCone(x,z,Math.sin(ang),Math.cos(ang),spread,r,warn,0,bkHit(tier,o))}
/* a line from (x,z) toward the hero's position at the START of the cast (it never re-aims) */
function bkLineAt(m,len,wid,warn,tier,o={}){const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1;bkLine(m.x,m.z,dx/d,dz/d,len,wid,warn,tier,o);return Math.atan2(dx,dz)}
/* a fan or ring of slow bolts */
function bkBolts(x,z,a0,n,spread,spd,tier,o={}){for(let i=0;i<n;i++){const a=a0+(n>1?(i/(n-1)-.5)*spread:0);eShoot(x,z,x+Math.sin(a)*10,z+Math.cos(a)*10,spd,0,Object.assign({col:o.col||0xff6040,size:o.size||.32,life:o.life||2.6,r:o.r||.5,h:o.h||1.2},bkHit(tier,o)))}}
function bkNova(x,z,n,spd,tier,o={}){const a0=o.a0??Math.random()*TAU;for(let i=0;i<n;i++){const a=a0+i/n*TAU;eShoot(x,z,x+Math.sin(a)*10,z+Math.cos(a)*10,spd,0,Object.assign({col:o.col||0xff6040,size:o.size||.32,life:o.life||2.8,r:o.r||.5,h:o.h||1.2},bkHit(tier,o)))}}
/* 3×3 matrix lighting up in order; every cell is a square strike */
function bkGrid(cx,cz,cell,order,step,warn,tier,o={}){order.forEach((id,i)=>{const gx=(id%3-1)*cell,gz=(Math.floor(id/3)-1)*cell;bkLine(cx+gx,cz+gz-cell/2,0,1,cell,cell,warn+i*step,tier,o)})}
/* sectors of a circle around a centre, struck in sequence (each one a cone) */
function bkSectors(cx,cz,R,n,seq,warn,step,tier,o={}){const w=TAU/n;seq.forEach((s,i)=>bkCone(cx,cz,s*w+w/2+(o.rot||0),w*.98,R,warn+i*step,tier,o))}
/* a ground wave that follows where the hero was: a chain of small strikes */
function bkChase(m,steps,gap,r,tier,o={}){for(let i=0;i<steps;i++)timers.push({t:i*gap,fn:()=>{if(m.dead||!P)return;bkCircle(P.x,P.z,r,o.warn??.85,tier,o)}})}

/* ---------- breakable nodes ---------- */
const BK_NODE_COL={seal:0xc8a0ff,crystal:0xb070ff,knot:0x9ee050,obelisk:0xff7a30,pylon:0xb070ff,skull:0x50ff9a,beacon:0x60d8ff,bell:0xd8d0ff,heart:0xff3050,rune:0x60b8ff,totem:0xffb040};
function bkNodeBuild(kind){const g=new THREE.Group(),col=BK_NODE_COL[kind]||0xffffff,buf=new ArtBuf();
  const base=new THREE.CylinderGeometry(.55,.7,.35,8);buf.addGeo(base,new THREE.Matrix4().setPosition(0,.17,0),(c,lv,nv)=>c.set(0x3a3440).multiplyScalar(.7+.4*Math.max(0,nv.y)));base.dispose();
  const body=kind==='crystal'||kind==='pylon'?new THREE.OctahedronGeometry(.5,0):kind==='skull'?new THREE.SphereGeometry(.42,10,8):kind==='knot'?new THREE.TorusKnotGeometry(.32,.1,40,6):new THREE.CylinderGeometry(.18,.32,1.6,6);
  if(kind==='crystal'||kind==='pylon')body.scale(.8,2.2,.8);buf.addGeo(body,new THREE.Matrix4().setPosition(0,kind==='knot'||kind==='skull'?.9:1.1,0),(c,lv,nv)=>c.set(afxDark(col,.55)).lerp(_ac(col),.3+.5*Math.max(0,nv.y)));body.dispose();
  const mesh=new THREE.Mesh(buf.build(),vcMat('bkNode',{rim:.6}));mesh.castShadow=true;g.add(mesh);
  const core=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),brMat('bkCore'+col,()=>new THREE.MeshBasicMaterial({color:col})));core.position.y=kind==='knot'||kind==='skull'?.9:1.25;g.add(core);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp.scale.set(2.2,2.2,1);sp.position.y=core.position.y;g.add(sp);
  g.userData={core,sp,col};return g}
MOB.bkNode={build:()=>bkNodeBuild('seal'),hp:1,dmg:0,spd:0,r:.7,ai:'bkNode',gold:0,name:'Вузол'};
AI.bkNode=function(m,dt){if(m.ax==null){m.ax=m.x;m.az=m.z;m.noRot=1;BK.cover.push(m)}m.x=m.ax;m.z=m.az;const u=m.mesh.userData,t=performance.now()/1000;
  if(u.core){u.core.scale.setScalar(1+.2*Math.sin(t*6));u.sp.material.opacity=.6+.3*Math.sin(t*6)}if(!m.noSpin)m.mesh.rotation.y+=dt*.6;
  if(m.bk&&m.bk.life!=null){m.bk.life-=dt;if(m.bk.life<=0){const f=m.bk.onExpire;m.bk=null;killMob(m,true);if(f)f()}}};
function bkNode(kind,x,z,o={}){if(typeof coopGuest==='function'&&coopGuest())return null;const m=spawnMob('bkNode',bkClampX(x),bkClampZ(z),{});if(!m)return null;
  const g=o.mesh||bkNodeBuild(kind);if(g.userData.col==null)g.userData.col=o.col||0xffffff;m.noSpin=!!o.still;scene.remove(m.mesh);m.mesh=g;scene.add(g);g.position.set(m.x,gY(m.x,m.z),m.z);m.intro=0;m.untarget=false;
  m.hp=m.maxHp=Math.max(40,(P?P.dmg:30)*(o.hits||7));m.bk=Object.assign({kind},o);m.def=Object.assign({},m.def,{name:o.name||'Вузол'});BK.nodes.add(m);
  afxSoftRing(m.x,m.z,2.2,g.userData.col,.6,{a:.9});bfxBurst(m.x,gY(m.x,m.z)+1.2,m.z,{c:g.userData.col,h:0xffffff},1);return m}
{const _km=killMob;killMob=function(m,silent,...a){if(m&&m.type==='bkNode'&&!m.dead){BK.nodes.delete(m);const i=BK.cover.indexOf(m);if(i>=0)BK.cover.splice(i,1);
    if(!silent){const b=m.bk;m.bk=null;const col=m.mesh.userData.col||0xffffff;try{bfxBurst(m.x,gY(m.x,m.z)+1.2,m.z,{c:col,h:0xffffff},1.6);afxSoftRing(m.x,m.z,3,col,.5,{a:.9});for(let k=0;k<6;k++)afxPuff('spark',m.x,gY(m.x,m.z)+1,m.z,.25,col,.5,{vx:rnd(-3,3),vz:rnd(-3,3),vy:3})}catch(e){}
      addText(m.x,2.4,m.z,'Вузол зламано!','#fff0b0',1.3);const r=_km(m,true,...a);if(b&&b.onBreak)try{b.onBreak(m)}catch(e){}return r}}return _km(m,silent,...a)}}
function bkClearNodes(){for(const m of [...BK.nodes])if(!m.dead)killMob(m,true);BK.nodes.clear();BK.cover.length=0}

/* ---------- the boss is open: stunned and taking more damage ---------- */
function bkOpen(m,T,label){if(!m||m.dead)return;m.stun=Math.max(m.stun||0,T);m._vulnT=Math.max(m._vulnT||0,T);if(m.act&&!m.act.keep)m.act=null;
  addText(m.x,(m.r||2)*1.8+2,m.z,label||'Відкритий!','#ffe080',1.6);const el=bfxEl(m);try{const p=bfxFocus(m,BFX.tmp2);bfxBurst(p.x,p.y,p.z,el,1.2)}catch(e){}}
{const _hm=hurtMob;hurtMob=function(m,d,o={}){if(m&&m._vulnT>0&&!o.dot)d*=1.6;if(m&&m.bkTake)d*=m.bkTake;if(m&&m._cast&&!m.dead)m._cast.acc+=d*(P?P.dmgMul||1:1);return _hm(m,d,o)}}
/* an interruptible cast: deal thr (share of max health) during it to break it */
function bkCast(m,o){const T=o.T||2;bossAct(m,o.name||'cast',T,.2,.6,{block:1});m._cast={acc:0,thr:(o.thr||.04)*m.maxHp,t:T,o};
  const el=bfxEl(m);if(typeof banner==='function'&&o.label)banner(o.label,o.sub||'Бий боса, щоб перервати');try{bfxCharge(q=>bfxFocus(m,q),el,T,{size:1.6,pow:1.6,streaks:1})}catch(e){}}
function bkCastTick(m,dt){const c=m._cast;if(!c)return;c.t-=dt;if(c.acc>=c.thr){m._cast=null;addText(m.x,(m.r||2)*1.8+2.6,m.z,'Перервано!','#a0ffb0',1.6);bkOpen(m,c.o.open||1.6);if(c.o.onBreak)c.o.onBreak();return}
  if(c.t<=0){m._cast=null;if(c.o.onDone)c.o.onDone()}}

/* ---------- phases at fixed thresholds, with a short cinematic beat ---------- */
function bkPhase(m,list){const k=m.hp/m.maxHp;m._ph=m._ph||0;for(let i=m._ph;i<list.length;i++){if(k<=list[i].at){m._ph=i+1;m.act=null;m.actQ=[];m._cast=null;
      const el=bfxEl(m);try{bossAct(m,list[i].pose||'roar',.3,1.2,.4,{block:1});const p=bfxFocus(m,BFX.tmp2);bfxImpactFrame(.1,el.h,el.d);bfxSpeedLines(.9,1.2,0xffffff,p.x,p.y,p.z);afxSoftRing(m.x,m.z,(m.r||2)*4,el.c,.8,{a:.9});shake(.45)}catch(e){}
      if(list[i].title)banner(list[i].title,list[i].sub||'');m.busy=Math.max(m.busy||0,1.7);if(list[i].fn)list[i].fn(m);return true}}return false}

/* ---------- per-frame bookkeeping ---------- */
{const _up=update;update=function(dt){_up(dt);try{for(const m of mobs){if(m._vulnT>0)m._vulnT-=dt;if(m._cast)bkCastTick(m,dt)}}catch(e){}}}
{const _cw=clearWorld;clearWorld=function(){bkClearNodes();_cw()}}
