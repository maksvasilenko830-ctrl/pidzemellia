/* ===== READABILITY FILL: the dark lands (Heart of the Earth, the Void, the Dead Kingdom, the Blood Citadel…)
   have dark ground under a top-down camera, so their boss rooms came out almost black. A soft ambient fill,
   tinted by the land's own fog colour, lifts the shadows without washing out the mood.
   An ambient light adds no shader variants, so changing it never recompiles anything. ===== */
const FILL={amb:new THREE.AmbientLight(0xffffff,0),
  /* [ordinary room, boss room] */
  lvl:{heart:[.7,1],voidb:[.6,.9],dead:[.55,.8],blood:[.5,.75],abyss:[.35,.7],swamp:[.3,.55],time:[.2,.5],crystal:[.3,.5],forest:[0,.45],sunken:[0,.3],ashen:[0,.2]}};
scene.add(FILL.amb);
function applyFill(){const a=FILL.amb;if(!A||!A.biome){a.intensity=0;return}const L=FILL.lvl[A.biome];
  const boss=A.kind==='boss'||A.kind==='arena';a.intensity=L?L[boss?1:0]:0;
  a.color.copy(scene.fog.color).lerp(new THREE.Color(0xffffff),.6);FILL.base=a.intensity}
{const _ba=buildArea;buildArea=function(...a){const r=_ba.apply(this,a);try{applyFill()}catch(e){}return r}}
/* a boss's "lights out" phase still goes dark */
if(typeof darkenWorld==='function'){const _dw=darkenWorld;darkenWorld=function(on,k){const r=_dw(on,k);FILL.amb.intensity=on?(FILL.base||0)*(k==null?.18:k):(FILL.base||0);return r}}
