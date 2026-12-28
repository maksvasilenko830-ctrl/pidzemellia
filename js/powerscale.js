/* ===== THE DUNGEON ANSWERS YOUR STRENGTH =====
   With the new economy a hero reaches the last rooms with six legendary items, and ordinary enemies (250 hp on
   stage 4) died from any hit. Now enemies are made tougher by what the hero carries: the value of the six
   slots and the hero's level. A bare hero meets the old numbers; a fully equipped one meets enemies that take
   several hits, mini-bosses that last, and a little more damage. Bosses grow more gently. The factor is shown
   under the room title. Training and the duel are not touched. */
const PWS={};
function pwsGear(){if(!P||!P.items)return 0;let g=0;for(const id of P.items){try{g+=ITEM[id]?itemCost(id):0}catch(e){}}return g}
function pwsMul(){if(!P||typeof S==='undefined'||S.training||S.duel)return {hp:1,dmg:1,boss:1};
  const g=pwsGear()/1000,lv=Math.max(0,(P.lvl||1)-1);
  return {hp:(1+.19*g)*(1+.02*lv),dmg:1+.05*g+.006*lv,boss:1+.045*g,mini:(1+.16*g)*(1+.02*lv)}}
{const _sp=spawnMob;spawnMob=function(type,x,z,o){const m=_sp.apply(this,arguments);try{
  if(m&&!m.def.prop&&!m.duel&&S.running&&!S.training){const k=pwsMul();
    let h=m.def.boss?k.boss:m.def.mini?k.mini:k.hp;if(S.surv)h=1+(h-1)*.6;if(h>1.001){m.hp*=h;m.maxHp*=h}
    if(k.dmg>1.001)m.dmg*=m.def.boss?Math.min(k.dmg,1.6):k.dmg}}catch(e){}return m}}
{const _uh=updateHud;updateHud=function(){_uh.apply(this,arguments);try{let el=document.getElementById('pwsTxt');
  if(!el){const top=document.getElementById('top');if(!top)return;el=document.createElement('div');el.id='pwsTxt';el.style.cssText='font:700 11.5px Inter,sans-serif;color:#ff9a70;text-shadow:0 1px 3px #000;margin-top:2px';top.insertBefore(el,top.children[1]||null)}
  const k=pwsMul();el.textContent=P&&S.running&&!S.training&&k.hp>1.25?'Подземелье чувствует твою силу: враги крепче ×'+k.hp.toFixed(1):'';}catch(e){}}}
