/* =====================================================================
   SUMMONED UNITS, sculpted: turret, the Colossus, wolves, bats, the werewolf's form, the necromancer's army.
   Each model hangs on the game's own rig (the same joints), so walking, shots, targets and hit zones are untouched.
   Picture only. Off: window.SUM_OFF=1.  Load after bossform.js (at the end of the list is fine). Needs assets/glb and js/bg_<name>.js.
   ===================================================================== */
if(typeof bglBuildWith==='function'&&!window.SUM_OFF){
  const add={};['turret','mechbot','wwf','batm','wolf','armSword','armArcher','armTank','armPriest'].forEach(k=>{if(!BGL.has[k])add[k]={}});{const w1=BGL.wrapOne;BGL.wrapOne=k=>{if(k!=='wolf'&&w1)w1(k)}}bglIndex(add);
  const W=(name,key)=>{const f=window[name];if(typeof f!=='function'||f._sum)return;const w=function(){const k=typeof key==='function'?key.apply(this,arguments):key;return k&&BGL.has[k]&&!BGL.err[k]?bglBuildWith(k,f,this,arguments):f.apply(this,arguments)};w._sum=1;window[name]=w};
  try{buildTurret=(f=>function(){return BGL.err.turret?f():bglBuildWith('turret',f,this,arguments)})(buildTurret)}catch(e){}
  try{buildMechBot=(f=>function(){return BGL.err.mechbot?f():bglBuildWith('mechbot',f,this,arguments)})(buildMechBot)}catch(e){}
  try{buildWerewolfForm=(f=>function(){return BGL.err.wwf?f():bglBuildWith('wwf',f,this,arguments)})(buildWerewolfForm)}catch(e){}
  try{batMesh=(f=>function(){return BGL.err.batm?f():bglBuildWith('batm',f,this,arguments)})(batMesh)}catch(e){}
  try{const K={sword:'armSword',archer:'armArcher',tank:'armTank',priest:'armPriest'};buildArmyUnit=(f=>function(kind){const k=K[kind];return k&&!BGL.err[k]?bglBuildWith(k,f,this,arguments):f.apply(this,arguments)})(buildArmyUnit)}catch(e){}
  /* the hero's wolves only: wild wolves keep their own look and armour */
  try{const wb=buildWolf;spawnAlly=(f=>function(kind,x,z,o){if(kind==='wolfpet'&&!BGL.err.wolf){const g=bglBuildWith('wolf',()=>wb(),null,[]);o=Object.assign({},o,{mesh:g})}return f.call(this,kind,x,z,o)})(spawnAlly)}catch(e){}
  /* parse the units of the chosen hero before the first cast, so the first summon does not wait */
  const need={mech:['turret','mechbot'],necro:['armSword','armArcher','armTank','armPriest'],vamp:['batm'],wolf:['wwf','wolf']};
  const _sg=startGame;startGame=function(cls){const r=_sg.apply(this,arguments);try{(need[cls]||[]).forEach((k,i)=>setTimeout(()=>{if(!BGL.ready[k])bglEnsure(k)},900+i*500))}catch(e){}return r}}
