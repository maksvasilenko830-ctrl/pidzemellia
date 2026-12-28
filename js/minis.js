/* =====================================================================
   MINI-BOSSES, sculpted: registers the models of js/bg_<name>.js + assets/glb/<name>.glb that the old index does not list.
   Models hang on the game's own rigs: walking, attacks, hit zones, health and damage are untouched. Picture only.
   Load after moon.js / bossform.js (the end of the list is fine). Off: window.MINI_OFF=1.
   ===================================================================== */
if(typeof bglIndex==='function'&&!window.MINI_OFF){
  const add={};['mnHuntress','mnPriestess','mnSentinel','mnAlpha'].forEach(k=>{if(typeof MOB!=='undefined'&&MOB[k]&&!BGL.has[k])add[k]={}});bglIndex(add);
  /* the old look layer (bossvis.js, bossfix.js) hangs extra horns, spikes, plates and bottles on some of these: they were made for the
     old bodies and would float over the sculpted ones, so they are put away once the new model is on (light sources stay) */
  const NEW='tmExec swExec dkExec blExec clExec asKnight blKnight vdKnightE dkHeadless clArchon swHag swShaman asVPriest crMage snOracle dkElder blWitch mnPriestess blBride snCaptain snRoyal clSeraph dkWarden mnHuntress asSmith crGuard tmGuard htExec htPrime mnSentinel troll swTroll warchief shaman asBeast clSphinx mnAlpha fatBear vdHerald vdSoul htMemory vdWatcher tmPara crQueen crScorp snLevi worm ent'.split(' ');
  const isNew=new Set(NEW),away=g=>{const u=g&&g.userData;if(!u||!u.bg||!u._mnK)return;g.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.userData.bgl||o.userData.isOutline||!o.material||!o.material.isMeshStandardMaterial)return;o.layers.set(31);o.castShadow=false;for(const c of o.children)if(c.userData&&c.userData.isOutline)c.layers.set(31)})};
  const _bind=bglBind;bglBind=function(k,g){const r=_bind.apply(this,arguments);if(r&&isNew.has(k)){g.userData._mnK=k;away(g)}return r};
  if(typeof spawnMob==='function'){const _sp=spawnMob;spawnMob=function(){const m=_sp.apply(this,arguments);try{if(m&&m.mesh&&isNew.has(m.type))away(m.mesh)}catch(e){}return m}}
}
