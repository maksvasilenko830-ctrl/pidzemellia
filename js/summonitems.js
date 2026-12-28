/* ===== SUMMONER ITEMS: auras for your army =====
   Before there were only two items for summoners (the banner and the Crown of the Legion, plain +% to units).
   Now there is a line of aura items: within the aura around the hero your skeletons, priests, bone dragon,
   turrets, the mech's robot and the wolf's pet attack faster, hit harder, drink life, take less damage,
   heal, run faster; the legendaries also make the hero stronger for each unit next to him.
   The aura is drawn as a ring on the ground; units inside it carry a small mark. */
ICO.horn='<path d="M4 15c4 0 9-3 13-9l3 2c-2 7-8 11-15 12z" fill="var(--c)"/><path d="M4 15v5" stroke="#8a6a3a" stroke-width="2"/><circle cx="18.5" cy="7" r="1.6" fill="#fff8"/>';
ICO.altar='<path d="M4 20h16l-2-6H6z" fill="#6a2020"/><path d="M8 14c0-4 2-6 4-9 2 3 4 5 4 9z" fill="var(--c)"/><circle cx="12" cy="11" r="1.6" fill="#ffd0d0"/>';
ICO.ward='<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z" fill="var(--c)"/><path d="M8 12l3 3 5-6" stroke="#1a1208" stroke-width="2" fill="none"/>';
ICO.skullcrown='<path d="M5 9l2-5 3 3 2-4 2 4 3-3 2 5z" fill="#e0b84a"/><path d="M6 10c0 5 2 8 6 8s6-3 6-8z" fill="var(--c)"/><circle cx="9.5" cy="13" r="1.5" fill="#120a14"/><circle cx="14.5" cy="13" r="1.5" fill="#120a14"/><path d="M10 18v3h4v-3" fill="var(--c)"/>';
ICO.standard='<path d="M6 2v20" stroke="#c0a060" stroke-width="2"/><path d="M7 3h12v9l-6-2-6 2z" fill="var(--c)"/><path d="M10 6l3 2 3-2" stroke="#fff8" fill="none"/>';
ICO.forge='<path d="M3 20h18v-4H3z" fill="#4a3a30"/><path d="M6 16c0-5 3-7 6-12 3 5 6 7 6 12z" fill="var(--c)"/><path d="M10 16c0-2 1-3 2-5 1 2 2 3 2 5z" fill="#fff6"/>';
/* aura of every item: r — radius, as — attack speed, dmg — damage, vamp — life drink, regen — % max hp per s,
   dr — less damage taken, ms — run speed, hero — +% hero damage per unit in the aura (up to 10 units),
   slow — hits slow enemies, boom — a unit that dies explodes for x of its damage */
const AURA={
  horn:{r:8,as:.12},
  packbanner:{r:10,as:.3,ms:.2},
  bloodaltar:{r:10,vamp:.3,regen:.01},
  ironward:{r:10,dr:.3,regen:.006},
  necrocrown:{r:12,as:.3,dmg:.35,vamp:.25,hero:.04},
  warstandard:{r:12,as:.45,dr:.35,slow:.3,hero:.03},
  soulforge:{r:12,dmg:.3,regen:.015,boom:3,hero:.03}};
ITEM.horn={n:'Боевой рог',p:450,s:{unit:.1,hp:80},c:'#d8a860',ico:'horn',cat:'util',fx:'aHorn'};
ITEM.packbanner={n:'Знамя стаи',fee:450,need:['horn','boots','sword'],s:{unit:.15,ms:.05,dmg:10},c:'#e0c060',ico:'standard',cat:'util',fx:'aPack'};
ITEM.bloodaltar={n:'Кровавый алтарь',fee:500,need:['horn','leech','belt'],s:{unit:.15,hp:200,vamp:.04},c:'#e04040',ico:'altar',cat:'util',fx:'aBlood'};
ITEM.ironward={n:'Железный оберег',fee:450,need:['horn','plates','heavy'],s:{unit:.15,hp:220,armor:3},c:'#a0b8c8',ico:'ward',cat:'def',fx:'aIron'};
ITEM.necrocrown={n:'Корона Повелителя мёртвых',fee:900,need:['legion','bloodaltar'],s:{unit:.35,hp:300,spell:.1,mpr:1.5},c:'#80ff90',big:1,ico:'skullcrown',cat:'util',fx:'aNecro'};
ITEM.warstandard={n:'Штандарт Тысячи клинков',fee:900,need:['packbanner','ironward'],s:{unit:.3,hp:250,armor:5,ms:.04},c:'#ffd060',big:1,ico:'standard',cat:'util',fx:'aWar'};
ITEM.soulforge={n:'Горн душ',fee:850,need:['legion','packbanner'],s:{unit:.45,mpr:2,dmg:20},c:'#ff8040',big:1,ico:'forge',cat:'util',fx:'aSoul'};
Object.assign(ITEM_FX,{
  aHorn:{n:'Аура: Боевой рог',d:'Твои призванные в 8 м от тебя атакуют на 12% быстрее.'},
  aPack:{n:'Аура: Знамя стаи',d:'Призванные в 10 м: +30% скорости атаки и +20% скорости бега.'},
  aBlood:{n:'Аура: Кровавый алтарь',d:'Призванные в 10 м пьют 30% нанесённого урона и восстанавливают 1% здоровья в секунду.'},
  aIron:{n:'Аура: Железный оберег',d:'Призванные в 10 м получают на 30% меньше урона и восстанавливают 0,6% здоровья в секунду.'},
  aNecro:{n:'Аура: Повелитель мёртвых',d:'Призванные в 12 м: +30% скорости атаки, +35% урона, вампиризм 25%. Ты получаешь +4% урона за каждого призванного рядом (до 10).'},
  aWar:{n:'Аура: Тысяча клинков',d:'Призванные в 12 м: +45% скорости атаки, −35% получаемого урона, их удары замедляют врагов на 30%. +3% урона тебе за каждого рядом.'},
  aSoul:{n:'Аура: Горн душ',d:'Призванные в 12 м: +30% урона и 1,5% здоровья в секунду. Погибая, призванный взрывается на 300% своего урона. +3% урона тебе за каждого рядом.'}});
if(!COMPS.includes('horn'))COMPS.push('horn');['packbanner','bloodaltar','ironward'].forEach(k=>{if(!RECIPES.includes(k))RECIPES.push(k)});
['necrocrown','warstandard','soulforge'].forEach(k=>{if(!LEGENDS.includes(k))LEGENDS.push(k)});
/* ---------- the aura itself ---------- */
const AU={cur:null,ring:null,t:0};
function auraSum(){if(!P||!P.items)return null;let a=null;for(const id of P.items){const q=AURA[id];if(!q)continue;a=a||{r:0,as:0,dmg:0,vamp:0,regen:0,dr:0,ms:0,hero:0,slow:0,boom:0};
  for(const k in q)a[k]=k==='r'?Math.max(a.r,q.r):a[k]+q[k]}
  if(a){a.as=Math.min(a.as,1);a.dr=Math.min(a.dr,.6);a.vamp=Math.min(a.vamp,.6);a.hero=Math.min(a.hero,.08)}return a}
{const _cs=computeStats;computeStats=function(){_cs.apply(this,arguments);try{AU.cur=auraSum()}catch(e){AU.cur=null}}}
const inAuraOf=a=>AU.cur&&P&&!a.dead&&Math.hypot(a.x-P.x,a.z-P.z)<AU.cur.r;
{const _ua=updateAllies;updateAllies=function(dt){const A_=AU.cur;
  if(A_)for(const a of allies){if(a.dead)continue;if(a.baseDmg==null){a.baseDmg=a.dmg;a.baseSpd=a.spd}const on=inAuraOf(a);a.inAu=on;
    a.dmg=a.baseDmg*(on?1+A_.dmg:1);a.spd=a.baseSpd*(on?1+A_.ms:1)}
  _ua.apply(this,arguments);
  if(!A_)return;let n=0;
  for(const a of allies){if(a.dead||!a.inAu)continue;n++;if(A_.as&&a.cd>0)a.cd-=dt*A_.as;if(A_.regen&&a.hp<a.maxHp)a.hp=Math.min(a.maxHp,a.hp+a.maxHp*A_.regen*dt);
    if(Math.random()<dt*1.5)emit(a.x,gY(a.x,a.z)+.15,a.z,{col:0xffd060,col2:0x80ff90,spd:.2,up:1.2,vy:.3,life:.6,size:.22})}
  AU.n=Math.min(10,n);auraRing(dt)}}
function auraRing(dt){const A_=AU.cur;if(!A_||!P){if(AU.ring)AU.ring.visible=false;return}
  if(!AU.ring){const g=new THREE.Mesh(new THREE.RingGeometry(.97,1,96),new THREE.MeshBasicMaterial({color:0xffd060,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}));g.rotation.x=-Math.PI/2;g.renderOrder=3;g.userData.noMerge=1;AU.ring=g}
  if(AU.ring.parent!==scene)scene.add(AU.ring);AU.t+=dt;AU.ring.visible=allies.some(a=>!a.dead);AU.ring.scale.setScalar(A_.r);AU.ring.position.set(P.x,gY(P.x,P.z)+.08,P.z);AU.ring.material.opacity=.22+.1*Math.sin(AU.t*2.4)}
{const _ha=hurtAlly;hurtAlly=function(a,d,src){if(AU.cur&&AU.cur.dr&&inAuraOf(a))d*=1-AU.cur.dr;return _ha.call(this,a,d,src)}}
{const _hm=hurtMob;hurtMob=function(m,d,o){o=o||{};const A_=AU.cur;
  if(A_&&!o.ally&&!o.dot&&A_.hero&&AU.n)d*=1+A_.hero*AU.n;
  const r=_hm.call(this,m,d,o);
  if(A_&&o.ally){const dealt=+r||d;
    if(A_.vamp){let low=null;for(const a of allies)if(!a.dead&&a.inAu&&(!low||a.hp/a.maxHp<low.hp/low.maxHp))low=a;if(low)low.hp=Math.min(low.maxHp,low.hp+dealt*A_.vamp)}
    if(A_.slow&&m&&!m.dead&&!m.def.boss)m.slow=Math.max(m.slow||0,1.2)}
  return r}}
{const _ka=killAlly;killAlly=function(a){const was=!a.dead,on=was&&AU.cur&&AU.cur.boom&&inAuraOf(a);_ka.apply(this,arguments);
  if(on){const dm=(a.baseDmg||a.dmg)*AU.cur.boom;ringFx(a.x,a.z,2.6,0xff8040,.4);emit(a.x,gY(a.x,a.z)+.6,a.z,{n:26,col:0xff8040,col2:0xffd060,spd:4,up:2,life:.5,size:.4});
    for(const m of mobs.slice())if(!m.dead&&!m.def.prop&&!m.untarget&&Math.hypot(m.x-a.x,m.z-a.z)<2.6+m.r)hurtMob(m,dm,{ally:1,nocrit:1,col:'#ff9050'})}}}
