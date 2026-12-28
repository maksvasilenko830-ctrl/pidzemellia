/* ===== AUGS2: a second augment for every slot of all 14 heroes, up to 3 augments per run,
   four new sage gifts. Mods are shared mechanics applied to one skill:
   echo · cdr · chg · burn · frost · steal · power · exec · chain · nova · shield · haste · heal · mana · stun · crit,
   and stat mods for passive slots. ===== */
const AUG2={
  tank:[['P','tank_p2','Шипаста броня','+6 броні і +10% макс. здоров’я',{stat:{armor:6,hpPct:.1}}],
    ['Z','tank_z2','Палаючий щит','Крутілка підпалює землю під ворогами (30% урону за тік, 3 с) і сповільнює їх',{burn:[.3,3],frost:[1.5,0]}],
    ['X','tank_x2','Таран','Ривок щитом перезаряджається на 40% швидше і б’є на 60% сильніше',{cdr:.6,power:1.6}],
    ['C','tank_c2','Бастіон','Залізна стіна ще й дає щит на 25% макс. здоров’я на 5 с',{shield:[.25,5]}],
    ['V','tank_v2','Відлуння удару','Удар щитом лікує 15% здоров’я і пускає ударну хвилю 7 м (150% урону)',{heal:.15,nova:[1.5,7]}]],
  assassin:[['P','assassin_p2','Отруєні леза','+12% шансу криту і +15% швидкості атаки',{stat:{crit:.12,as:.15}}],
    ['Z','assassin_z2','Подвійний кидок','Через 0.55 с летить другий Великий кинджал (60% урону)',{echo:.6}],
    ['X','assassin_x2','Тіньовий вибух','Після Кроку в тінь — вибух у точці приземлення: 120% урону в радіусі 3.5 м',{nova:[1.2,3.5]}],
    ['C','assassin_c2','Кров за кров','Кривава лють дає щит на 15% здоров’я і +25% швидкості на 6 с',{shield:[.15,6],haste:6}],
    ['V','assassin_v2','Страта','Буря клинків б’є вдвічі сильніше ворогів, у яких менше 35% здоров’я, і перезаряджається на 25% швидше',{exec:[.35,2],cdr:.75}]],
  archer:[['P','archer_p2','Гострі наконечники','Крити б’ють ще на 40% сильніше',{stat:{critMul:.4}}],
    ['Z','archer_z2','Вогняні стріли','Стріли Залпу підпалюють землю (30% урону за тік, 3 с)',{burn:[.3,3]}],
    ['X','archer_x2','Крижана стріла','Пробивна стріла сповільнює на 2 с і з шансом 30% заморожує',{frost:[2,.3]}],
    ['C','archer_c2','Подих вітру','Танець вітру перезаряджається на 30% швидше і дає щит на 12% здоров’я',{cdr:.7,shield:[.12,4]}],
    ['V','archer_v2','Ланцюгові стріли','Стріли Шквалу перескакують ще на 2 ворогів (40% урону)',{chain:[2,.4]}]],
  mage:[['P','mage_p2','Глибокий колодязь','+30% макс. мани і +40% відновлення мани',{stat:{mpPct:.3,mprPct:.4}}],
    ['Z','mage_z2','Подвійна граната','Через 0.55 с летить друга граната (60% урону)',{echo:.6}],
    ['X','mage_x2','Крижаний промінь','Промінь сповільнює і з шансом 15% за тік заморожує',{frost:[1.5,.15]}],
    ['C','mage_c2','Живе полум’я','Вогняний подих б’є на 15% сильніше і лікує тебе на 6% урону',{power:1.15,steal:.06}],
    ['V','mage_v2','Зоряний щит','Вознесіння дає щит на 30% здоров’я на 14 с і перезаряджається на 20% швидше',{shield:[.3,14],cdr:.8}]],
  necro:[['P','necro_p2','Кістяний обладунок','+4 броні і +20% сили твоїх юнітів',{stat:{armor:4,units:.2}}],
    ['Z','necro_z2','Чорна ватага','Армія мерців перезаряджається на 30% швидше',{cdr:.7}],
    ['X','necro_x2','Темне причастя','Коло темряви лікує тебе на 15% здоров’я і дає +25% швидкості на 4 с',{heal:.15,haste:4}],
    ['C','necro_c2','Кістяна броня','Цілителі дають тобі щит на 20% здоров’я на 8 с',{shield:[.2,8]}],
    ['V','necro_v2','Нескінченна ніч','Кістяний дракон перезаряджається на 25% швидше, а юніти сильніші на 30%',{cdr:.75,stat:{units:.3}}]],
  zeus:[['P','zeus_p2','Перевантаження','+15% сили скілів',{stat:{spell:.15}}],
    ['Z','zeus_z2','Подвійний розряд','Через 0.55 с б’є друга Ланцюгова блискавка (55% урону)',{echo:.55}],
    ['X','zeus_x2','Громовідвід','Удар з неба має 2 заряди',{chg:2}],
    ['C','zeus_c2','Електрощит','Громовий крок дає щит на 15% здоров’я і вибухає на прибутті (80% урону, 3 м)',{shield:[.15,4],nova:[.8,3]}],
    ['V','zeus_v2','Ланцюговий шторм','Блискавки Гніву Олімпу перескакують ще на 2 ворогів (35% урону)',{chain:[2,.35]}]],
  earth:[['P','earth_p2','Гранітна плоть','+15% макс. здоров’я і +3 броні',{stat:{hpPct:.15,armor:3}}],
    ['Z','earth_z2','Лава','Кам’яні шипи лишають розпечену землю (35% урону за тік, 3 с)',{burn:[.35,3]}],
    ['X','earth_x2','Подвійна стіна','Кам’яна стіна має 2 заряди',{chg:2}],
    ['C','earth_c2','Афтершок','Через 0.55 с Землетрус повторюється (60% урону)',{echo:.6}],
    ['V','earth_v2','Камнепад','Через 0.55 с падає друга скеля (50% урону)',{echo:.5}]],
  air:[['P','air_p2','Легкість','+10% швидкості руху і +15% швидкості атаки',{stat:{ms:.1,as:.15}}],
    ['Z','air_z2','Друге лезо','Через 0.55 с летить друге Вітряне лезо (60% урону)',{echo:.6}],
    ['X','air_x2','Крижаний вітер','Порив сповільнює на 2 с і з шансом 25% заморожує',{frost:[2,.25]}],
    ['C','air_c2','Подвійний смерч','Смерч має 2 заряди',{chg:2}],
    ['V','air_v2','Грозовий ураган','Удари Ока урагану перескакують блискавкою на ворога поруч (50%), а ти ще швидша',{chain:[1,.5],haste:8}]],
  matter:[['P','matter_p2','Нестабільність','+10% урону і +10% шансу магічного криту',{stat:{dmgPct:.1,mcrit:.1}}],
    ['Z','matter_z2','Рикошет','Через 0.55 с летить друге віяло осколків (50% урону)',{echo:.5}],
    ['X','matter_x2','Горизонт подій','Гравітаційний колодязь б’є на 50% сильніше і перезаряджається на 20% швидше',{power:1.5,cdr:.8}],
    ['C','matter_c2','Крихкий камінь','Скам’яніння б’є на 40% сильніше і повертає половину мани',{power:1.4,mana:.5}],
    ['V','matter_v2','Друга сингулярність','Сингулярність перезаряджається на 30% швидше і дає щит на 20% здоров’я',{cdr:.7,shield:[.2,6]}]],
  sword2:[['P','sword2_p2','Майстер меча','+12% урону і +10% швидкості атаки',{stat:{dmgPct:.12,as:.1}}],
    ['Z','sword2_z2','Вогняний вихор','Сталевий вихор підпалює землю під ворогами (30% урону за тік, 3 с)',{burn:[.3,3]}],
    ['X','sword2_x2','Землетрус','Розлам перезаряджається на 35% швидше і оглушує на 1 с',{cdr:.65,stun:1}],
    ['C','sword2_c2','Невгамовний','Бойовий клич лікує 20% здоров’я і дає щит на 15% на 6 с',{heal:.2,shield:[.15,6]}],
    ['V','sword2_v2','Суд велетня','Кара велетня б’є у 2.5 раза сильніше ворогів, у яких менше 30% здоров’я',{exec:[.3,2.5]}]],
  exile:[['P','exile_p2','Пекельний гарт','+4 броні і +3% вампіризму',{stat:{armor:4,vamp:.03}}],
    ['Z','exile_z2','Ланцюгова гроза','Удари Виру клинків перескакують ще на 2 ворогів (40% урону)',{chain:[2,.4]}],
    ['X','exile_x2','Кривавий гарпун','Гарпун б’є на 50% сильніше і лікує тебе на 10% урону',{power:1.5,steal:.1}],
    ['C','exile_c2','Пекло','Через 0.55 с Вогняна хвиля б’є вдруге (60% урону)',{echo:.6}],
    ['V','exile_v2','Невгасима лють','Гнів вигнанця перезаряджається на 25% швидше і дає щит на 20% здоров’я',{cdr:.75,shield:[.2,8]}]],
  mech:[['P','mech_p2','Броньовані сплави','+5 броні і +15% сили техніки',{stat:{armor:5,units:.15}}],
    ['Z','mech_z2','Швидкий монтаж','Турель перезаряджається на 35% швидше',{cdr:.65}],
    ['X','mech_x2','Рій павуків','Через 0.55 с біжить друга міна-павук (80% урону)',{echo:.8}],
    ['C','mech_c2','Напалм','Ракети підпалюють землю (30% урону за тік, 3 с)',{burn:[.3,3]}],
    ['V','mech_v2','Аварійний щит','Виклик меха лікує 20% здоров’я і дає щит на 30% на 10 с',{heal:.2,shield:[.3,10]}]],
  vamp:[['P','vamp_p2','Древня кров','+15% макс. здоров’я і +2 броні',{stat:{hpPct:.15,armor:2}}],
    ['Z','vamp_z2','Подвійний спис','Через 0.55 с летить другий Кривавий спис (60% урону)',{echo:.6}],
    ['X','vamp_x2','Хмара кажанів','Рій кажанів перезаряджається на 30% швидше і дає щит на 12% здоров’я',{cdr:.7,shield:[.12,4]}],
    ['C','vamp_c2','Крижана кров','Висмоктування б’є на 40% сильніше і сповільнює жертв',{power:1.4,frost:[1.5,0]}],
    ['V','vamp_v2','Кривава баня','Володар ночі перезаряджається на 20% швидше і дає щит на 20% здоров’я',{cdr:.8,shield:[.2,8]}]],
  wolf:[['P','wolf_p2','Товста шкура','+15% макс. здоров’я і +3 броні',{stat:{hpPct:.15,armor:3}}],
    ['Z','wolf_z2','Глибокі рани','Розрив б’є на 40% сильніше і лікує тебе на 5% урону',{power:1.4,steal:.05}],
    ['X','wolf_x2','Удар хижака','Стрибок хижака оглушує на 1 с і вибухає при приземленні (80% урону, 3 м)',{stun:1,nova:[.8,3]}],
    ['C','wolf_c2','Альфа-вожак','Виття перезаряджається на 30% швидше, а вовки сильніші на 25%',{cdr:.7,stat:{units:.25}}],
    ['V','wolf_v2','Місяць крові','Перевтілення лікує 30% здоров’я і дає щит на 20% на 10 с',{heal:.3,shield:[.2,10]}]]
};
const AUG_MOD={};
for(const cls in AUG2){if(!AUGS[cls])AUGS[cls]=[];for(const a of AUG2[cls]){AUGS[cls].push(a.slice(0,4));AUG_MOD[a[1]]={slot:'ZXCV'.indexOf(a[0]),m:a[4]}}}
let AUGT=0;
function augMods(i){if(!P||!P.augs||!P.augs.length)return null;let M=null;
  for(const id of P.augs){const a=AUG_MOD[id];if(!a||a.slot!==i)continue;M=M||{};for(const k in a.m)if(k!=='stat')M[k]=a.m[k]}return M}
function augStats(){const s={};if(!P||!P.augs)return s;for(const id of P.augs){const a=AUG_MOD[id];if(a&&a.m.stat)for(const k in a.m.stat)s[k]=(s[k]||0)+a.m.stat[k]}return s}

/* stat mods ride on top of computeStats */
{const _cs=computeStats;computeStats=function(){_cs();if(!P)return;const s=augStats();
  if(s.hpPct){const r=P.hp/P.maxHp;P.maxHp=Math.round(P.maxHp*(1+s.hpPct));P.hp=Math.max(1,r*P.maxHp)}
  if(s.mpPct){const r=P.mana/P.maxMana;P.maxMana=Math.round(P.maxMana*(1+s.mpPct));P.mana=r*P.maxMana}
  if(s.armor)P.armor+=s.armor;if(s.dmgPct)P.dmg*=1+s.dmgPct;if(s.as)P.asMul+=s.as;if(s.crit)P.critAdd=Math.min(.5,P.critAdd+s.crit);
  if(s.critMul)P.critMul+=s.critMul;if(s.mprPct)P.manaReg*=1+s.mprPct;if(s.vamp)P.vamp+=s.vamp;if(s.ms)P.spdMul+=s.ms;
  if(s.units)P.unitMul+=s.units;if(s.spell)P.spellA+=s.spell;if(s.mcrit)P.mcrit=Math.min(.5,P.mcrit+s.mcrit)}}

/* cast-time mods */
function augCast(i,M,echo){const L=P.lv[i+1],sk=P.c.sk[i];
  P._skw={i,end:AUGT+(i===3?5:1.8),burned:new Set(),arcs:0};
  if(echo)return;
  if(M.cdr){if(P.cds[i+1]>0)P.cds[i+1]*=M.cdr}
  if(M.mana)P.mana=Math.min(P.maxMana,P.mana+sk.m[L-1]*M.mana);
  if(M.heal){const h=P.maxHp*M.heal;P.hp=Math.min(P.maxHp,P.hp+h);addText(P.x,3,P.z,'+'+Math.round(h),'#70ff90',1.2);ringFx(P.x,P.z,1.4,0x70ff90,.45)}
  if(M.shield){P.shieldHp=Math.max(P.shieldHp||0,P.maxHp*M.shield[0]);P.augShT=Math.max(P.augShT||0,M.shield[1]);ringFx(P.x,P.z,1.7,0x9fe8ff,.55);addText(P.x,2.8,P.z,'Щит','#9fe8ff',1)}
  if(M.haste)P.buff.fspd=Math.max(P.buff.fspd||0,M.haste);
  if(M.nova){const r=M.nova[1],D=P.dmg*M.nova[0],x=P.x,z=P.z;
    timers.push({t:.05,fn:()=>{const nx=P.x,nz=P.z;shockwave(nx,nz,r,0xffd890,.45);ringFx(nx,nz,r,0xffe0a0,.4);dmgArea(nx,nz,r,D,{kb:.8,kx:nx,kz:nz,col:'#ffe0a0',aug2:1});shake(.12)}})}
  if(M.echo){const mul=M.echo;timers.push({t:.55,fn:()=>{if(!P||P.dead||P.cls==null)return;const L2=P.lv[i+1];if(!L2)return;
    emit(P.x,gY(P.x,P.z)+1.6,P.z,{n:12,col:parseInt(P.c.color.slice(1),16),col2:0xffffff,spd:2.5,up:1.2,life:.45,size:.35});
    P._echo=1;try{SK[P.cls][i](L2,aimDir(),P.dmg*mul)}catch(e){}P._echo=0;augCast(i,M,true)}})}
}
{const _us=useSkill;useSkill=function(i){
  if(!P)return _us(i);const m0=P.mana,c0=P.cds[i+1],ch=P.chg&&P.chg[i+1],n0=ch?ch.n:0;
  const r=_us(i);
  const ok=P.mana<m0-.01||P.cds[i+1]>c0+.01||(ch&&ch.n<n0);
  if(ok){const M=augMods(i);if(M)augCast(i,M,false);else P._skw={i,end:AUGT+(i===3?5:1.8),burned:new Set(),arcs:0,none:1}}
  return r}}

/* hit-time mods */
{const _hm=hurtMob;hurtMob=function(m,d,o){o=o||{};
  const w=P&&P._skw;
  if(!w||w.none||AUGT>w.end||o.basic||o.ally||o.aug2||!m||m.dead||m.untarget||m.def.prop)return _hm(m,d,o);
  const M=augMods(w.i);if(!M)return _hm(m,d,o);
  let oo=o;const cp=()=>{if(oo===o)oo=Object.assign({},o)};
  if(M.power)d*=M.power;
  if(M.exec&&m.maxHp&&m.hp/m.maxHp<M.exec[0])d*=M.exec[1];
  if(M.stun){cp();oo.stun=Math.max(oo.stun||0,M.stun)}
  if(M.frost){cp();oo.slow=Math.max(oo.slow||0,M.frost[0]);
    if(!o.dot&&M.frost[1]&&Math.random()<M.frost[1]){oo.stun=Math.max(oo.stun||0,.9);ringFx(m.x,m.z,(m.r||.6)+.6,0xbfefff,.5);addText(m.x,3,m.z,'Заморожено','#bfefff',.9)}}
  const r=_hm(m,d,oo);
  if(r>0){
    if(M.steal){const cap=P.maxHp*.06;const can=Math.max(0,cap-(P.augSteal||0));const h=Math.min(r*M.steal,can);if(h>0){P.augSteal=(P.augSteal||0)+h;P.hp=Math.min(P.maxHp,P.hp+h)}}
    if(!o.dot){
      if(M.burn&&!w.burned.has(m)&&w.burned.size<10){w.burned.add(m);fireZone(m.x,m.z,1.5,M.burn[1],P.dmg*M.burn[0])}
      if(M.chain&&w.arcs<24){const ts=nearest(m.x,m.z,M.chain[0],6.5,m);const y0=gY(m.x,m.z)+1.2;
        for(const t of ts){if(w.arcs>=24)break;w.arcs++;lightning(m.x,y0,m.z,t.x,gY(t.x,t.z)+1.2,t.z);_hm(t,d*M.chain[1],{aug2:1,nocrit:1,col:'#a8d8ff'})}}
    }
  }
  return r}}

/* clocks: shields from augments expire; lifesteal cap refills each second */
{const _up=update;update=function(dt){_up(dt);AUGT+=dt;if(!P)return;
  if(P.augShT>0){P.augShT-=dt;if(P.augShT<=0&&P.shieldHp>0&&P.perk!=='shield')P.shieldHp=0}
  P.augStealT=(P.augStealT||0)+dt;if(P.augStealT>=1){P.augStealT=0;P.augSteal=0}
  augPerkTick(dt)}}

/* ---------- the sage: up to 3 augments per run ---------- */
const AUG_CHG_ALL=Object.assign({tank_x:[2,3],tank_v:[4,2]},typeof AUG_CHG!=='undefined'?AUG_CHG:{});
function augPick(id){if(!P||hasAug(id))return;P.augs.push(id);P.aug=id;A.augPicked=true;
  const old=AUG_CHG_ALL[id];if(old&&!P.chg[old[0]])P.chg[old[0]]={n:old[1],max:old[1]};
  const mm=AUG_MOD[id];if(mm&&mm.m.chg){const k=mm.slot+1,c=P.chg[k];if(c){c.max+=mm.m.chg-1;c.n=c.max}else P.chg[k]={n:mm.m.chg,max:mm.m.chg}}
  computeStats();SFX.cap();const a=AUGS[P.cls].find(x=>x[1]===id);banner('Примочка: '+a[2],a[3]);closeAug()}
{const _oa=openAug;openAug=function(){if(A.perkSage)return _oa();
  S.shop=true;const all=AUGS[P.cls]||[];const offer=(A.augOffer?all.filter(a=>A.augOffer.includes(a[1])):all.slice()).sort((a,b)=>'PZXCV'.indexOf(a[0])-'PZXCV'.indexOf(b[0]));const done=A.augPicked||P.augs.length>=3;
  $('augList').innerHTML=offer.map(([k,id,n,d])=>{const slot=k==='P'?P.c.passive.n:P.c.sk['ZXCV'.indexOf(k)].n,own=hasAug(id);
    return `<button class="aug${own?' sel':''}" data-aug2="${id}" ${own||done?'disabled':''}><small>${k==='P'?'Пасивка':'Скіл '+keyLabel(BIND['s'+'ZXCV'.indexOf(k)])}: ${slot}</small><b>${n}</b><span>${d}</span></button>`}).join('');
  const have=P.augs.length;
  $('augNote').textContent=done?`Примочку вже обрано (маєш ${have} з 3).`:A.augOffer?`Обери ще одну примочку (маєш ${have} з 3).`:'Обери одну примочку. Мудрець прийде ще після 1-го і 3-го боса — всього до 3 примочок.';
  $('augScr').classList.add('on')}}
$('augList').addEventListener('click',e=>{const b=e.target.closest('[data-aug2]');if(!b||b.disabled||A.augPicked||P.augs.length>=3)return;augPick(b.dataset.aug2)});
{const _ec=enterCorridor;enterCorridor=function(){_ec();
  if((S.stage===1||S.stage===3)&&S.room===3&&P&&P.augs.length<3&&!A.perkSage){
    const pool=(AUGS[P.cls]||[]).map(a=>a[1]).filter(id=>!hasAug(id)).sort(()=>Math.random()-.5).slice(0,3);if(!pool.length)return;
    const sg=buildSage();sg.position.set(-3,groundY(-3,-3.2),-3.2);sg.rotation.y=.4;world.add(sg);A.sage=sg;A.augOffer=pool;A.augPicked=false;P.aug=null;
    banner('Мудрець повернувся','Підійди (E): ще одна примочка до скіла')}}}

/* ---------- four new sage gifts ---------- */
PERKS.push(
  {id:'thorns',n:'Терновий панцир',d:'Чверть урону від кожного удару по тобі повертається нападнику',ico:'shield',c:'#c080ff'},
  {id:'spring',n:'Джерело сили',d:'+50% відновлення мани, і кожне вбивство повертає 2% мани',ico:'gem',c:'#5aa8ff'},
  {id:'starfall',n:'Зорепад',d:'Кожні 7 с метеор падає на найміцнішого ворога поруч: 220% урону в радіусі 2.6 м',ico:'orb',c:'#ffb060'},
  {id:'second',n:'Друге дихання',d:'Раз за кімнату смертельний удар не вбиває: встаєш із 40% здоров’я і 1.5 с невразливості',ico:'heart',c:'#ff8090'});
{const _ps=perkStats;perkStats=function(s){_ps(s);if(P&&P.perk==='spring')s.mpr+=P.c.mpr*.5}}
{const _hp=hurtPlayer;hurtPlayer=function(d,o){o=o||{};
  if(P&&P.perk==='thorns'&&o.src&&!o.src.dead&&!o.src.untarget&&!o.src.def.prop&&!(P.inv>0))hurtMob(o.src,d*.25/P.dmgMul,{nocrit:1,ally:1,nodge:1,dot:1,col:'#c080ff'});
  return _hp(d,o)}}
{const _km=killMob;killMob=function(m,silent,...a){const was=m&&!m.dead&&!silent;_km(m,silent,...a);if(was&&P&&P.perk==='spring'&&!m.def.prop)P.mana=Math.min(P.maxMana,P.mana+P.maxMana*.02)}}
{const _pd=playerDie;playerDie=function(msg){if(P&&P.perk==='second'&&!S.secondUsed&&!S.duel){S.secondUsed=true;P.hp=P.maxHp*.4;P.dead=false;P.inv=Math.max(P.inv||0,1.5);
    ringFx(P.x,P.z,2.4,0xff8090,.7);addText(P.x,3.2,P.z,'Друге дихання!','#ff8090',1.6);shake(.3);return}return _pd(msg)}}
{const _er=enterRoom;enterRoom=function(){S.secondUsed=false;return _er()}}
function augPerkTick(dt){if(P.perk!=='starfall'||P.dead||S.phase==='corridor')return;P.starT=(P.starT||0)+dt;if(P.starT<7)return;
  let best=null;for(const m of mobs){if(m.dead||m.untarget||m.def.prop)continue;if(Math.hypot(m.x-P.x,m.z-P.z)>13)continue;if(!best||m.hp>best.hp)best=m}
  if(!best)return;P.starT=0;const x=best.x,z=best.z,D=P.dmg;meteorFx(x,z,2.6,.62);timers.push({t:.62,fn:()=>dmgArea(x,z,2.6,D*2.2,{big:1,col:'#ffb060',nocrit:1,aug2:1})})}
