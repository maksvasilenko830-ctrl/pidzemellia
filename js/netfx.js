/* ===== NETFX: the partner's real skill visuals in the arena and in the campaign for two.
   The partner appears as a full stand-in hero (built by newPlayer). When they cast, attack or drop a
   meteor, the same skill code runs here on that stand-in, aimed where they aimed, with every kind of
   damage switched off: hits, zones, projectile hits and explosions, summons, XP and deaths. Their own
   page still deals the real damage. Delayed parts (timers, projectile callbacks, channels) run as the
   stand-in too, so meteors land where they will hit, beams sweep, ultimates play out. ===== */
let VIS=0;
function netMakeRP(cls){const rp=newPlayer(cls);rp.netRP=1;rp.dead=false;rp.augs=[];
  rp.lv=rp.lv.map((v,i)=>{const d=i?CLASSES[cls].sk[i-1]:CLASSES[cls].passive;return Math.min(4,(d&&d.max)||3)});
  rp.mana=rp.maxMana=99999;rp.spellA=1;rp.atkA=1;rp.unitMul=1;rp.mcrit=0;rp.mcritMul=1.75;rp.mvamp=0;
  if(typeof addOutline==='function'&&PREFS.outline!==false)addOutline(rp.mesh,30);return rp}
function netDropRP(g){if(!g)return;if(g.rp){scene.remove(g.rp.mesh);if(g.rp.humanMesh)scene.remove(g.rp.humanMesh);if(g.rp.ch)g.rp.ch=null}else if(g.mesh)scene.remove(g.mesh)}
function visRun(rp,fn,tx,tz){if(!rp)return;const save=P,mx=mw.x,mz=mw.z,push=timers.push,cls=SXC.cls;VIS++;P=rp;if(tx!=null&&isFinite(tx)){mw.x=tx;mw.z=tz}
  timers.push=function(...items){for(const it of items){if(it&&typeof it.fn==='function'&&!it.vis){const f=it.fn;it.vis=1;it.fn=()=>visRun(rp,f,tx,tz)}}return push.apply(this,items)};
  const u1=visTagPush(zones,z=>{if(z)z.vis=1}),u2=visTagPush(projs,p=>{if(p){p.vis=1;p.ho=Object.assign({},p.ho||{},{vis:1})}});
  try{return fn()}catch(e){}finally{u1&&u1();u2&&u2();timers.push=push;P=save;mw.x=mx;mw.z=mz;SXC.cls=cls;VIS--}}
/* nothing done while replaying may touch the real game */
{const _hm=hurtMob;hurtMob=function(m,d,o){if(VIS||(o&&o.vis))return 0;return _hm(m,d,o)}}
{const _hp=hurtPlayer;hurtPlayer=function(d,o){if(VIS)return;return _hp(d,o)}}
{const _pd=playerDie;playerDie=function(m){if(VIS)return;return _pd(m)}}
{const _km=killMob;killMob=function(m,s){if(VIS)return;return _km(m,s)}}
{const _gx=gainXp;gainXp=function(n){if(VIS)return;return _gx(n)}}
{const _sa=spawnAlly;spawnAlly=function(kind,x,z,o){if(VIS)return Object.assign({kind,mesh:new THREE.Group(),x,z,y:0,hp:1,maxHp:1,dmg:0,life:0,dead:true,r:.5,tgt:null},o||{},{dead:true});return _sa(kind,x,z,o)}}
{const _sh=shoot;shoot=function(o){if(VIS&&o){o.vis=1;o.ho=Object.assign({},o.ho||{},{vis:1});const rp=P,tx=mw.x,tz=mw.z;
    for(const k of ['onHit','onEnd'])if(typeof o[k]==='function'){const f=o[k];o[k]=(...a)=>visRun(rp,()=>f(...a),tx,tz)}}return _sh(o)}}
{const _fz=fireZone;fireZone=function(x,z,r,t,dmg){const res=_fz(x,z,r,t,dmg);if(VIS&&zones.length)zones[zones.length-1].vis=1;return res}}
/* per-frame effect callbacks made while replaying (tornadoes, wells, rockets) keep replaying too */
{const _af=addFx;addFx=function(obj,life,upd){if(VIS&&typeof upd==='function'){const rp=P,tx=mw.x,tz=mw.z,f=upd;upd=(...a)=>visRun(rp,()=>f(...a),tx,tz)}return _af(obj,life,upd)}}
setTimeout(()=>{if(typeof VFX!=='undefined'&&VFX.spawn){const _vs=VFX.spawn.bind(VFX);VFX.spawn=function(obj,life,upd,end){if(VIS){const rp=P,tx=mw.x,tz=mw.z;
  if(typeof upd==='function'){const f=upd;upd=(...a)=>visRun(rp,()=>f(...a),tx,tz)}if(typeof end==='function'){const g=end;end=(...a)=>visRun(rp,()=>g(...a),tx,tz)}}return _vs(obj,life,upd,end)}}},0);
/* skills that push straight into the zone or projectile lists */
function visTagPush(arr,tag){if(!arr||arr.__vt)return null;const orig=arr.push;arr.push=function(...it){if(VIS)it.forEach(tag);return orig.apply(this,it)};arr.__vt=1;return ()=>{arr.push=orig;arr.__vt=0}}
{const _sk=shake;shake=function(k){return _sk(VIS?k*.35:k)}}
/* meteors from the mage's flight are not skills: send them as their own event */
{const _mt=meteor;meteor=function(x,z){const r=_mt(x,z);if(!VIS&&P&&!P.netRP){if(S.duel&&typeof duelPush==='function')duelPush(['m',+x.toFixed(1),+z.toFixed(1)]);else if(S.coop&&typeof coopPush==='function')coopPush(['m',+x.toFixed(1),+z.toFixed(1)])}return r}}

/* keep the stand-in where the partner is, run its channels, follow the werewolf form */
function netSyncRP(g,d,dt){const rp=g&&g.rp;if(!rp)return;rp.x=g.x;rp.z=g.z;rp.y=g.y||0;rp.dead=!!d.dead;
  if(typeof wolfForm==='function'&&rp.cls==='wolf'){if(rp.form&&!d.fm)visRun(rp,()=>wolfForm(false));else if(!rp.form&&d.fm)visRun(rp,()=>wolfForm(true,14))}
  g.mesh=rp.mesh;for(const k in rp.buff)rp.buff[k]-=dt;rp.castT=(rp.castT||0)-dt;
  if(rp.ch){const c=rp.ch;visRun(rp,()=>updateChannel(c,dt),rp.tx,rp.tz);if(rp.ch&&rp.ch.t!=null&&rp.ch.t<-3)rp.ch=null}
  if(rp.mesh.position)rp.mesh.position.set(g.x,gY(g.x,g.z)+(g.y||0)-(g.fall||0)*.4,g.z)}
function netReplay(g,e){const rp=g&&g.rp;if(!rp||!Array.isArray(e))return;rp.x=g.x;rp.z=g.z;rp.y=g.y||0;const t=e[0];
  if(t==='c'){const i=Math.max(0,Math.min(3,e[2]|0)),ax=isFinite(+e[3])?+e[3]:g.x,az=isFinite(+e[4])?+e[4]:g.z;
    const L=Math.max(1,Math.min(5,(e[5]|0)||rp.lv[i+1]||3)),D=+e[6]||rp.dmg;rp.lv[i+1]=L;rp.dmg=D;rp.tx=ax;rp.tz=az;
    try{SkillVFX.cast('hero.'+rp.cls+'.'+i,{x:rp.x,z:rp.z,r:1.4})}catch(x){}
    if(rp.cls==='wolf'&&i===3){SFX.skill();return}   /* the form itself follows the partner's flag */
    const dx=ax-rp.x,dz=az-rp.z,dd=Math.hypot(dx,dz)||1;
    visRun(rp,()=>{rp.mesh.rotation.y=Math.atan2(dx,dz);rp.castT=.4;SXC.cls=rp.cls;SFX.skill();SK[rp.cls][i](L,{x:dx/dd,z:dz/dd,d:dd},D)},ax,az)}
  else if(t==='a'){const ax=+e[2],az=+e[3];if(!isFinite(ax))return;if(+e[4])rp.dmg=+e[4];visRun(rp,()=>{rp.atkCd=0;basicAttack()},ax,az)}
  else if(t==='m'){const x=+e[2],z=+e[3];if(!isFinite(x))return;visRun(rp,()=>meteor(x,z),x,z)}}

/* where the partner is now: last reported position pushed forward by their measured speed
   (about one network hop, capped), so the ghost does not trail behind */
function netPredict(st,d){const now=performance.now(),x=+d.x||0,z=+d.z||0;
  if(d!==st.lastD){const s=st.samp;if(s){const ds=(now-s.t)/1000;if(ds>.01&&ds<1){const cap=v=>Math.max(-16,Math.min(16,v));st.pvx=cap((x-s.x)/ds)*.6+(st.pvx||0)*.4;st.pvz=cap((z-s.z)/ds)*.6+(st.pvz||0)*.4}}st.samp={x,z,t:now};st.lastD=d}
  const s=st.samp||{x,z,t:now};if(!d.mv){st.pvx=0;st.pvz=0;return {x:s.x,z:s.z}}
  const age=Math.min(.22,(now-s.t)/1000+.06);return {x:s.x+(st.pvx||0)*age,z:s.z+(st.pvz||0)*age}}
