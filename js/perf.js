/* ===== PERF: fewer draw calls.
   Every creature and prop is built from dozens of small parts (a goblin is ~67 meshes), so a room
   with 30 enemies needed 2500–3200 draw calls. Parts that sit on the same joint and share a material
   never move relative to each other, so they are merged into one mesh. Anything an animation or
   effect holds a reference to (in userData, on the mob, in the area's lists) is left as it was. ===== */
const PERF={merged:0,saved:0};
function perfAttrSig(g){return (g.index?'i':'n')+Object.keys(g.attributes).sort().join(',')}
function perfKeepSet(root,extra){const keep=new Set();
  const take=v=>{if(!v||typeof v!=='object')return;if(v.isObject3D){keep.add(v);return}if(v.isMaterial||v.isTexture||v.isBufferGeometry)return;
    if(Array.isArray(v)){for(const x of v){if(x&&x.isObject3D)keep.add(x);else if(x&&typeof x==='object'&&!Array.isArray(x))for(const k in x){const w=x[k];if(w&&w.isObject3D)keep.add(w)}}return}
    for(const k in v){const w=v[k];if(w&&w.isObject3D)keep.add(w);else if(Array.isArray(w))w.forEach(x=>{if(x&&x.isObject3D)keep.add(x);else if(x&&x.o&&x.o.isObject3D)keep.add(x.o)})}};
  root.traverse(o=>{const u=o.userData;if(u)for(const k in u)take(u[k])});
  if(extra)for(const k in extra){const v=extra[k];if(v&&v.isObject3D&&v!==root)keep.add(v);else take(v)}
  return keep}
function mergeRigid(root,extra){const BGU=THREE.BufferGeometryUtils;if(!root||!BGU)return 0;const keep=perfKeepSet(root,extra);let saved=0;
  const nodes=[];root.traverse(n=>{if(n.children&&n.children.length>1)nodes.push(n)});
  for(const node of nodes){const groups=new Map();
    for(const c of node.children){if(!c.isMesh||c.isInstancedMesh||c.isSkinnedMesh||c.isPoints||c.isLine||c.children.length||keep.has(c))continue;
      const u=c.userData||{};if(u.cloth||u.isOutline||u.noMerge||u.sway||u.rest)continue;
      const g=c.geometry,m=c.material;if(!g||!g.isBufferGeometry||!m||Array.isArray(m)||(g.morphAttributes&&Object.keys(g.morphAttributes).length))continue;
      const key=m.uuid+'|'+(c.castShadow?1:0)+(c.receiveShadow?1:0)+'|'+c.renderOrder+'|'+c.visible+'|'+c.frustumCulled+'|'+perfAttrSig(g);
      let L=groups.get(key);if(!L)groups.set(key,L=[]);L.push(c)}
    for(const L of groups.values()){if(L.length<2)continue;
      let gs;try{gs=L.map(c=>{c.updateMatrix();const g=c.geometry.clone();g.applyMatrix4(c.matrix);return g})}catch(e){continue}
      let merged=null;try{merged=BGU.mergeBufferGeometries(gs,false)}catch(e){merged=null}gs.forEach(g=>g.dispose());if(!merged)continue;
      const f=L[0],mm=new THREE.Mesh(merged,f.material);mm.visible=f.visible;mm.castShadow=f.castShadow;mm.receiveShadow=f.receiveShadow;mm.renderOrder=f.renderOrder;mm.frustumCulled=f.frustumCulled;mm.userData.merged=L.length;if(L.every(c=>c.userData.outl===1))mm.userData.outl=1;
      const at=node.children.indexOf(f);L.forEach(c=>node.remove(c));node.add(mm);if(at>=0){node.children.splice(node.children.indexOf(mm),1);node.children.splice(Math.min(at,node.children.length),0,mm)}
      saved+=L.length-1}}
  PERF.merged++;PERF.saved+=saved;return saved}
/* creatures when they spawn (before outlines are added), allies, the hero, the partner's stand-in */
{const _sm=spawnMob;spawnMob=function(type,x,z,o){const m=_sm(type,x,z,o);if(m&&m.mesh&&!m.def.prop&&PREFS.merge!==false){try{mergeRigid(m.mesh,m)}catch(e){}}return m}}
{const _sa=spawnAlly;spawnAlly=function(kind,x,z,o){const a=_sa(kind,x,z,o);if(a&&a.mesh&&a.mesh.parent&&PREFS.merge!==false){try{mergeRigid(a.mesh,a)}catch(e){}}return a}}
{const _sg=startGame;startGame=function(cls,quick){const r=_sg(cls,quick);if(P&&P.mesh&&PREFS.merge!==false){try{mergeRigid(P.mesh,P)}catch(e){}}return r}}
{const _rp=netMakeRP;netMakeRP=function(cls){const rp=_rp(cls);if(PREFS.merge!==false){try{mergeRigid(rp.mesh,rp)}catch(e){}}return rp}}
/* the area: merged a moment after it is built, once its decorations and lists are in place */
{const _ba=buildArea;buildArea=function(...a){const r=_ba.apply(this,a);const w=world;clearTimeout(PERF.wT);
  PERF.wT=setTimeout(()=>{if(world!==w||PREFS.merge===false)return;try{mergeRigid(world,A)}catch(e){}},60);return r}}

/* frame-rate guard: if the game runs slower than ~35 FPS for a few seconds, switch to the fast mode once */
{let acc=0,n=0,slow=0,done=false,lastT=performance.now();
  const tick=()=>{const now=performance.now(),dt=now-lastT;lastT=now;
    if(!done&&S.running&&!S.paused&&dt<500){acc+=dt;n++;if(acc>2000){const fps=n*1000/acc;acc=0;n=0;slow=fps<35?slow+1:0;
      if(slow>=3&&PREFS.quality!=='low'&&PREFS.autoLow!==false){done=true;PREFS.quality='low';try{savePrefs()}catch(e){}applyQuality();
        if(typeof banner==='function')banner('Увімкнено швидкий режим','Гра йшла повільно. Повернути гарну графіку можна в Налаштуваннях')}}}
    requestAnimationFrame(tick)};requestAnimationFrame(tick)}
/* sharper but cheaper: the high quality mode renders at most 1.5× pixels */
{const _aq=applyQuality;applyQuality=function(){_aq();if(PREFS.quality!=='low')renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));resize()}}
renderer.setPixelRatio(PREFS.quality==='low'?1:Math.min(devicePixelRatio,1.5));
/* geometry janitor: merged parts and effect meshes have geometries of their own; once the creature, ally or effect
   has left the scene for good, its GPU buffers are freed (a geometry that is drawn again is simply uploaded again) */
PERF.cand=new Set();PERF.miss=new Map();PERF.freed=0;
{const _rm=scene.remove.bind(scene);scene.remove=function(...objs){for(const o of objs)if(o&&o.traverse)o.traverse(c=>{const g=c.geometry;if(g&&g.isBufferGeometry&&!CACHED.has(g))PERF.cand.add(g)});return _rm(...objs)}}
function perfSweep(){if(!PERF.cand.size)return;const live=new Set(),add=o=>{if(o&&o.traverse)o.traverse(c=>{if(c.geometry)live.add(c.geometry)})};
  add(scene);if(P)add(P.humanMesh);
  [typeof DUEL!=='undefined'&&DUEL.ghost,typeof COOP!=='undefined'&&COOP.ghost].forEach(g=>{if(g&&g.rp)add(g.rp.humanMesh)});
  for(const g of PERF.cand){if(live.has(g)){PERF.miss.delete(g);PERF.cand.delete(g);continue}
    const n=(PERF.miss.get(g)||0)+1;if(n>=2){g.dispose();PERF.freed++;PERF.cand.delete(g);PERF.miss.delete(g)}else PERF.miss.set(g,n)}}
setInterval(perfSweep,4000);
