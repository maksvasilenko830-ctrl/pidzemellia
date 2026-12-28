/* ===== BALANCE: per-hero tuning from simulated fights (single target, a pack of 10, a mixed wave).
   The first five heroes fell behind the newer ones; the two-handed swordsman, the mechanic and the
   matter mage cleared packs two to three times faster than the median. Multipliers scale the
   damage a hero deals with basic attacks, skills and summons. ===== */
const BAL={
  /* 2.5: measured again with the new items (a bot fought every boss and cleared packs with each hero, a typical build for
     each stage): the archer, the assassin and the mechanic were two to three times faster than the median, Zeus, the tank,
     the geomancer and the necromancer far slower. The vampire is meant to hit hard, not only heal. */
  tank:    {basic:2.1,skill:2.4},
  assassin:{basic:1.05,skill:.8},
  archer:  {basic:1,skill:.85},
  mage:    {basic:1.3,skill:1.6},
  necro:   {basic:1.3,skill:1.3,ally:1.1},
  zeus:    {basic:1.6,skill:1.75},
  earth:   {basic:1.45,skill:1.62},
  air:     {basic:1.15,skill:1.6},
  matter:  {basic:1.3,skill:.86},
  sword2:  {basic:1.04,skill:.58},
  exile:   {basic:.9,skill:.62},
  mech:    {basic:.95,skill:.6,ally:.4},
  vamp:    {basic:1.45,skill:1.55},
  wolf:    {basic:.95,skill:1,ally:1}
};
Object.assign(CLASSES.assassin,{hp:600,armor:3});
Object.assign(CLASSES.mage,{hp:470,armor:1});
/* every hero runs a little faster: big telegraphed strikes are meant to be outrun */
for(const k in CLASSES)CLASSES[k].spd=+(CLASSES[k].spd+.5).toFixed(2);
/* the werewolf stands in the thick of it: more health and armour */
Object.assign(CLASSES.wolf,{hp:740,armor:5});
{const _hm=hurtMob;hurtMob=function(m,d,o){o=o||{};const b=P&&BAL[P.cls];
  if(b&&!o.aug2&&!o.remote){const k=o.ally?(b.ally||1):o.basic?(b.basic||1):(b.skill||1);if(k!==1)d*=k}
  return _hm(m,d,o)}}
/* the hero cards were drawn before this tuning: refresh their health and armour numbers */
function balRefreshCards(){for(const k in CLASSES){const b=document.querySelector(`#cards [data-c="${k}"] .st`);if(!b)continue;const sp=[...b.children],c=CLASSES[k];
  for(let i=0;i<sp.length-1;i+=2){const t=sp[i].textContent;if(t==='Здоров’я')sp[i+1].textContent=c.hp;else if(t==='Урон')sp[i+1].textContent=Math.round(c.dmg*(typeof HERO_DMG_K!=='undefined'?HERO_DMG_K:1)*((BAL[k]&&BAL[k].basic)||1));else if(t==='Швидкість')sp[i+1].textContent=c.spd;else if(t==='Атак/сек')sp[i+1].textContent=(1/c.cd).toFixed(1);
    else if(t==='Інше')sp[i+1].textContent=sp[i+1].textContent.replace(/Броня \d+/,'Броня '+c.armor)}}}
balRefreshCards();
