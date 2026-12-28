/* =====================================================================
   ITEM EFFECTS — the unique powers of the legendary items, and the elixirs.
   chain   Громовий молот      every 3rd basic hit: lightning jumps to 4 more foes (70% damage each)
   burn    Пекельний клинок    basic hits set the target on fire (30% damage per second, 3 s)
   cleave  Сокира розрубу      basic hits splash 50% to foes within 2.5 m of the target
   frenzy  Око урагану         every basic hit: +3% attack speed for 3 s, up to +30%
   blood   Корона Крив. Лорда  lifesteal heals up to twice as much per second (in heroes.js)
   execute Перст долі          skills +35% damage to foes under 40% health
   aether  Ефірне серце        every skill cast heals 3% health and gives back 4% mana
   aegis   Плита безсмертного  once per area a killing blow leaves you at 40% health, 1.5 s untouchable
   Elixirs bought in the shop work through the next area: +20% damage, or −20% damage taken.
   ===================================================================== */
const IFX={v:new THREE.Vector3()};
const ifxOn=k=>!!(P&&P.ifx&&P.ifx[k]);
/* chain lightning from the struck foe */
function ifxChain(m){const L=[];let from=m;const hit=new Set([m]);
  for(let j=0;j<4;j++){let best=null,bd=6.5;for(const o of mobs){if(hit.has(o)||!targetable(o))continue;const d=Math.hypot(o.x-from.x,o.z-from.z);if(d<bd){bd=d;best=o}}if(!best)break;hit.add(best);L.push([from,best]);from=best}
  L.forEach(([a,b],i)=>timers.push({t:i*.06,fn:()=>{if(b.dead)return;const ya=gY(a.x,a.z)+(a.def.boss?2.4:1.1),yb=gY(b.x,b.z)+(b.def.boss?2.4:1.1);lightning(a.x,ya,a.z,b.x,yb,b.z);sparks(b.x,yb,b.z,0xbfe6ff,6,5);hurtMob(b,P.dmg*.7,{proc:1,basic:1,nocrit:1,col:'#bfe6ff'})}}));
  if(L.length)SFX.zap&&SFX.zap()}
{const _hm=hurtMob;hurtMob=function(m,d,o){o=o||{};
  const real=P&&m&&!m.def.prop&&!o.ally&&!o.dot&&!o.remote&&!o.proc;
  if(real&&!o.basic&&ifxOn('execute')&&m.hp<m.maxHp*.4)d*=1.35;
  const r=_hm(m,d,o);
  if(real&&o.basic&&r>0){
    if(ifxOn('burn'))m.burn={dps:P.dmg*.3,t:3,acc:(m.burn&&m.burn.acc)||0,col:'#ff7a30'};
    if(ifxOn('cleave')){const R=2.5;let n=0;for(const q of mobs.slice()){if(q===m||!targetable(q)||Math.hypot(q.x-m.x,q.z-m.z)>R+q.r)continue;hurtMob(q,d*.5,{proc:1,basic:1,nocrit:1,col:'#ffb070'});n++}
      if(n&&PREFS.quality!=='low')emit(m.x,gY(m.x,m.z)+.6,m.z,{n:10,col:0xffb070,col2:0xffffff,spd:5,vy:.5,up:.5,life:.25,size:.3,drag:.85})}
    if(ifxOn('frenzy')){P.frz=Math.min(10,(P.frz||0)+1);P.frzT=3}
    if(ifxOn('chain')){P.chainN=(P.chainN||0)+1;if(P.chainN>=3){P.chainN=0;ifxChain(m)}}}
  return r}}
/* attack speed from the frenzy stacks is added for the moment the attack is made */
{const _ba=basicAttack;basicAttack=function(){const b=P&&P.frz>0&&P.frzT>0?P.frz*.03:0;if(b)P.asMul+=b;try{return _ba.apply(this,arguments)}finally{if(b)P.asMul-=b}}}
{const _up=update;update=function(dt){_up(dt);if(P&&P.frzT>0){P.frzT-=dt;if(P.frzT<=0)P.frz=0}}}
/* the ethereal heart: every cast mends */
{const _us=useSkill;useSkill=function(i){const pre=P?{c:P.cds[i+1],n:P.chg&&P.chg[i+1]?P.chg[i+1].n:null}:null;const r=_us(i);
  try{if(P&&pre&&ifxOn('aether')){const cast=P.chg[i+1]?P.chg[i+1].n!==pre.n:P.cds[i+1]!==pre.c&&P.cds[i+1]>0;if(cast){P.hp=Math.min(P.maxHp,P.hp+P.maxHp*.03);P.mana=Math.min(P.maxMana,P.mana+P.maxMana*.04);
      if(PREFS.quality!=='low')emit(P.x,gY(P.x,P.z)+1.2+P.y,P.z,{n:10,col:0x80e8ff,col2:0xffffff,spd:1.4,up:1.6,life:.5,size:.32})}}}catch(e){}return r}}
/* the deathless plate: a killing blow is turned aside once per area */
{const _pd=playerDie;playerDie=function(msg){if(P&&!P.dead&&ifxOn('aegis')&&!P.aegisUsed){P.aegisUsed=true;P.hp=Math.max(1,P.maxHp*.4);P.inv=Math.max(P.inv||0,1.5);
    addText(P.x,3.2,P.z,'Безсмертя!','#ffe08a',1.6);flash(P.x,P.z,0xffe08a,4);shake(.3);if(typeof afxSoftRing==='function')afxSoftRing(P.x,P.z,3,0xffe08a,.6,{s0:.2,s1:1.2,a:.95});
    emit(P.x,gY(P.x,P.z)+1,P.z,{n:30,col:0xffe08a,col2:0xffffff,spd:4,up:3,life:.7,size:.45});SFX.cap&&SFX.cap();return}
  return _pd(msg)}}
/* elixirs and the plate reset with each new area: a fight area turns a bought elixir on, any other area ends it */
{const _ba=buildArea;buildArea=function(w,d,kind,biome){const r=_ba.apply(this,arguments);try{if(P){P.aegisUsed=false;const fight=kind==='room'||kind==='boss'||kind==='arena';
    if(fight&&P.elix){P.elixOn=P.elix;P.elix=null}else if(!fight)P.elixOn=null;computeStats()}}catch(e){}return r}}
{const _hp=hurtPlayer;hurtPlayer=function(d,o){o=o||{};if(P&&P.dmgIn&&P.dmgIn<1){d*=P.dmgIn;if(o.pct)o=Object.assign({},o,{pct:o.pct*P.dmgIn})}return _hp.call(this,d,o)}}
/* test fights (title and test menu) start at the top level with a typical late-run bag for the hero's kind:
   without items a hero is now far weaker, and a test boss would take minutes */
const IFX_TEST={cast:['crown','mirror','soul','tome'],att:['tempest','inferno','whet'],melee:['godslayer','dblade','aegis','belt'],tank:['titanplate','warlord','dblade','sword'],vamp:['bloodlord','warlord','dblade']};
const IFX_KIND={tank:'tank',assassin:'melee',archer:'att',mage:'cast',necro:'cast',zeus:'cast',earth:'cast',air:'cast',matter:'cast',sword2:'melee',exile:'melee',mech:'att',vamp:'vamp',wolf:'melee'};
{const _sg=startGame;startGame=function(cls,quick){const r=_sg(cls,quick);try{if(quick&&quick!=='coop'&&P&&!S.coop&&!S.duel){P.items=(IFX_TEST[IFX_KIND[cls]||'melee']||[]).filter(id=>ITEM[id]).slice(0,6);computeStats();P.hp=P.maxHp;P.mana=P.maxMana}}catch(e){}return r}}
