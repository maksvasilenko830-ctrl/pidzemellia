/* ===== ECONOMY 2.6.5 =====
   Before: an ordinary enemy gave 1 gold, a mini-boss 100 and a stage boss only 200 — by the final boss a hero
   could fill about two of six slots with finished items (a finished item costs 2100–3600).
   Now gold grows with the stage, a stage boss pays like a whole room and the hero reaches the final boss
   able to fill all six slots. Item prices are unchanged. */
const ECO={boss:[0,800,1400,2000,2600],mini:[0,150,220,300,380],mob:[0,2,3,3,4],mis:[0,1,1.25,1.5,1.75]};
function ecoStage(){return Math.max(1,Math.min(4,(typeof S!=='undefined'&&S.stage)||1))}
function ecoGold(m){const d=m.def||{};if(d.prop||d.gold===0||m.duel||(typeof S!=='undefined'&&S.training))return d.gold||0;
  const st=ecoStage(),df=Math.max(.85,1+.08*(((typeof S!=='undefined'&&S.diff)||2)-2));
  if(d.boss)return Math.round(ECO.boss[st]*df/10)*10;
  if(d.mini)return Math.round(ECO.mini[st]*df/10)*10;
  const base=d.gold||1;return Math.max(1,Math.round(base*ECO.mob[st]*df))}
/* room missions pay more on later stages */
if(typeof MIS_GOLD!=='undefined'){const B=Object.assign({},MIS_GOLD);
  {const _ms=misSuccess;misSuccess=function(){const k=ecoStage(),sav={};for(const x in B)MIS_GOLD[x]=Math.round(B[x]*ECO.mis[k]/10)*10;try{return _ms.apply(this,arguments)}finally{}}}}
