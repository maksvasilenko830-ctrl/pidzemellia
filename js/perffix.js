/* ===== perffix: hitches at room start / late wave / escape, and AI crash guard =====
   1) Shader warm-up. Every enemy type and the Reaper use material variants that the GPU had never
      compiled; the first time one appears, the frame waits for 5–20 shader programs (seconds on
      some Windows GPUs: "one picture per second"). On entering a room we build one hidden copy of
      everything that can appear there and compile it in one go, while the room banner is on screen.
   2) A burrowing enemy whose mound had been removed by another state crashed the whole update
      every frame (the game kept drawing but stopped moving). Mounds are now recreated on demand and
      one enemy's AI error can never stop the rest of the frame. */
function mndEns(m){if(!m.mound){m.mound=moundMesh();scene.add(m.mound)}return m.mound}
const AIF={seen:{}};
function aiFault(m,e){
  if(!AIF.seen[m.type]){AIF.seen[m.type]=1;console.warn('AI fault',m.type,e)}
  m.st='idle';m.act=null;m.fault=(m.fault||0)+1;
  if(m.fault>40&&!m.def.boss&&!m.def.mini)killMob(m,true);
}

const PWU={done:new Set()};
function pwuTypes(){
  const out=new Set(),B=A&&A.B;if(!B)return out;
  const add=v=>{if(typeof v==='string'&&MOB[v]&&MOB[v].build&&!MOB[v].boss)out.add(v)};
  const walk=(v,d)=>{if(d>2||v==null)return;if(typeof v==='string')return add(v);
    if(Array.isArray(v))return v.forEach(x=>walk(x,d+1));if(typeof v==='object')for(const k in v)if(k!=='name')walk(v[k],d+1)};
  walk(B.mobs,0);walk(B.elite,0);walk(B.elites,0);walk(B.special,0);walk(B.pool,0);walk(B.minis,0);walk(B.mini,0);
  ['barrelR','barrelB','chest'].forEach(add);
  return out;
}
function shaderWarmup(){
  if(typeof renderer==='undefined'||!renderer.compile||!A)return;
  const key=(A.biome||'')+'|'+A.kind+'|'+(scene.fog?1:0);if(PWU.done.has(key))return;PWU.done.add(key);
  const g=new THREE.Group();g.position.set(P?P.x:0,-50,P?P.z:0);
  const t0=performance.now();let n=0;
  for(const t of pwuTypes()){try{const mesh=MOB[t].build();if(!MOB[t].prop&&typeof finishCreature==='function')finishCreature(mesh,t);
    mesh.traverse(o=>{if(o.isLight)o.visible=false});g.add(mesh);n++}catch(e){}}
  if(A.kind==='room'&&typeof buildReaper==='function'){try{const r=buildReaper();r.traverse(o=>{if(o.isLight)o.visible=false});g.add(r)}catch(e){}}
  /* the room's light count must stay the same, or every material would recompile again */
  scene.add(g);
  try{renderer.compile(scene,camera)}catch(e){}
  scene.remove(g);
  PWU.last={key,n,ms:Math.round(performance.now()-t0)};
}
{const _er=enterRoom;enterRoom=function(){const r=_er.apply(this,arguments);try{shaderWarmup()}catch(e){}return r}}

/* 3) Light budget. In three.js every material is compiled for an exact number of lights, so a light
      that appears mid-fight (a desert shaman's staff, a fire beam, a portal, a mini-boss) made the GPU
      recompile EVERY material on screen — the multi-second freezes in late waves. Lights created after
      a room is built now become "anchors": they keep all their settings and code can still change them,
      but they are shown through 4 fixed light slots that always exist, given to the brightest anchors
      near the hero. The light count never changes during a room, so nothing recompiles. */
const LB={K:4,slots:[],anchors:new Set(),live:false,v:new THREE.Vector3(),fr:-1};
function lbSlots(){
  if(!LB.slots.length)for(let i=0;i<LB.K;i++){const l=new THREE.PointLight(0xffffff,0,8,1.6);l.userData.lbSlot=1;LB.slots.push(l)}
  for(const l of LB.slots)if(l.parent!==scene)scene.add(l);
}
function lbAnchor(l){l.isLight=false;l.userData.lbAnchor=1;l._lbDet=0;LB.anchors.add(l)}
{const _add=THREE.Object3D.prototype.add;
  THREE.Object3D.prototype.add=function(...a){
    if(LB.live&&typeof S!=='undefined'&&S.running)for(const o of a){if(o&&o.isPointLight&&o.isLight&&!o.userData.lbSlot&&!o.castShadow)lbAnchor(o);
      else if((this===scene||typeof world!=='undefined'&&this===world)&&o&&o.isObject3D&&o.children.length){o.traverse(q=>{if(q!==o&&q.isPointLight&&q.isLight&&!q.userData.lbSlot&&!q.castShadow)lbAnchor(q)})}}
    return _add.apply(this,a)}}
function lbAttached(o){while(o){if(!o.visible)return false;if(o===scene)return true;o=o.parent}return false}
function lbTick(){
  if(!LB.slots.length||!LB.live)return;
  const px=P?P.x:camera.position.x,pz=P?P.z:camera.position.z,pick=[];
  for(const a of LB.anchors){
    if(!lbAttached(a)){if((a._lbDet=(a._lbDet||0)+1)>300)LB.anchors.delete(a);continue}a._lbDet=0;
    if(!(a.intensity>0))continue;a.getWorldPosition(LB.v);const d=Math.hypot(LB.v.x-px,LB.v.z-pz);
    if(d>(a.distance||12)+14)continue;pick.push({a,s:a.intensity/(1+d*d*.05),x:LB.v.x,y:LB.v.y,z:LB.v.z})}
  pick.sort((p,q)=>q.s-p.s);
  for(let i=0;i<LB.K;i++){const l=LB.slots[i],p=pick[i];
    if(!p){l.intensity=0;continue}
    l.position.set(p.x,p.y,p.z);l.color.copy(p.a.color);l.intensity=p.a.intensity;l.distance=p.a.distance;l.decay=p.a.decay}
}
{const _ba=buildArea;buildArea=function(){LB.live=false;const r=_ba.apply(this,arguments);lbSlots();LB.live=true;return r}}
{const _rr=renderer.render.bind(renderer);renderer.render=function(sc,cam){if(sc===scene){try{if(LB.live&&LB.slots.length&&LB.slots[0].parent!==scene)lbSlots();lbTick()}catch(e){}}return _rr(sc,cam)}}

/* 4) Instanced props that share one material: three r128 compiles the material once, with per-copy
      colours if the first prop it met had them, and then crashed on the props that had none (seen in
      the forest boss room: it threw a whole frame away and switched the post effects off). Props without
      colours get plain white ones, which changes nothing on screen. */
const ICFX={n:0};
function instColorFix(){const has=new Set(),need=[];
  scene.traverse(q=>{if(!q.isInstancedMesh)return;const ms=Array.isArray(q.material)?q.material:[q.material];if(q.instanceColor)ms.forEach(m=>has.add(m));else need.push([q,ms])});
  for(const [q,ms] of need)if(ms.some(m=>has.has(m))){const a=new Float32Array(q.instanceMatrix.count*3).fill(1);q.instanceColor=new THREE.InstancedBufferAttribute(a,3);ICFX.n++}}
{const _rr=renderer.render.bind(renderer);let k=0,sig='';renderer.render=function(sc,cam){if(sc===scene){const g=scene.children.length+'/'+(typeof world!=='undefined'&&world?world.children.length:0)+'/'+(typeof A!=='undefined'&&A?A.kind:'');if(g!==sig||(k++%90===0)){sig=g;try{instColorFix()}catch(e){}}}return _rr(sc,cam)}}

/* 5) The First God's skull is decor, so the static-mesh merge glued its 21 parts into 3 and the sculpted
      skull from the boss pack could not find its pieces ("build differs"). Its parts are kept apart. */
if(typeof godArenaDecor==='function'){const _g=godArenaDecor;godArenaDecor=function(){const r=_g.apply(this,arguments);try{if(A.godSkull)A.godSkull.traverse(o=>{o.userData.noMerge=1})}catch(e){}return r}}

/* 6) Models arrive over the network (GitHub can be slow: a boss model is 5–12 MB). A boss that was built before its
      model arrived showed its old look for a while. Now the models of the land's boss, its mini-bosses and elites,
      and of the next land's boss, are fetched in the background when a room starts, so they are ready in time (only downloaded: the model is unpacked when the enemy appears);
      a boss still waiting for its model stays hidden up to 15 s instead of 5. */
function pwuPreload(){if(typeof bglLoad!=='function'||!A||!S.running)return;const ks=new Set();
  try{for(const t of pwuTypes())ks.add(t)}catch(e){}
  const st=Math.max(1,S.stage||1);[st-1,st].forEach(i=>{const b=STAGE_BIOME[Math.min(3,i)];const B=b&&BIOMES[b];if(!B)return;if(B.boss)ks.add(B.boss);[].concat(B.elites||[],B.elite?[B.elite]:[]).forEach(k=>ks.add(k))});
  if(A.B&&A.B.boss)ks.add(A.B.boss);
  let d=200;for(const k of ks)if(BGL.has[k]&&!BGL.ready[k]&&!BGL.err[k]){setTimeout(()=>{try{if(BGL.ready[k]||BGL.b64[k]||BGL.loading[k])return;bglLoad(k);if(BGL.want&&!(BGL.pending[k]&&BGL.pending[k].length))delete BGL.want[k]}catch(e){}},d);d+=500}}
{const _er=enterRoom;enterRoom=function(){const r=_er.apply(this,arguments);try{pwuPreload()}catch(e){}return r}}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{setTimeout(pwuPreload,1500)}catch(e){}return r}}
