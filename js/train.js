/* =====================================================================
   ТРЕНИРОВКА (2.6 → 2.6.1): изолирована от кампании.
   · Лобби героя (как демо в Доте): максимальный уровень, все навыки, без перезарядки и с бесконечной
     маной; тренировочный манекен, под ним урон в секунду; справа — портреты боссов: щелчок призывает
     босса (арена меняется на его землю), после победы — время и средний урон, и снова лобби.
   · Песочница — враги любой земли в любом количестве, манекен, бессмертие и прочие переключатели.
   · Тест земли — проверка любой земли с панелью.
   Ничего отсюда не пишется в профиль и в старые ключи сохранений (S.training их блокирует).
   ===================================================================== */
const TRAIN={active:false,cls:null,mode:null,god:true,nocd:false,mana:false,log:[],dlog:[],total:0,biome:'forest',type:'basic',count:8,stage:1,dummy:null,boss:null,fight:null,inFight:false};
const TRAIN_KEYS_BLOCK=['dng_godslayer','pdz_seal','dng_glyphs','dng_maxWon','pdz_profile'];
{const _si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(typeof S!=='undefined'&&S&&S.training&&TRAIN_KEYS_BLOCK.includes(k))return;return _si.call(this,k,v)}}
const RU_BOSS={treant:'Древний Дуб',scorpion:'Гигантский скорпион',bear3:'Трёхглавый медведь',hydra:'Мать-Гидра',ashlord:'Повелитель Пепла',archon:'Архонт Кристаллов',
  leviathan:'Левиафан',archangel:'Падший Архангел',deadking:'Король Бессмертных',keeper:'Хранитель Времени',valdek:'Граф Вальдек',sleeper:'Спящий под миром',
  dragon:'Ледяной дракон',cardinal:'Кардинал Пустоты',firstgod:'Первый Бог',voidlord:'Повелитель Бездны'};
const RU_LAND={forest:'Лес',desert:'Пустыня',winter:'Зима',lair:'Логово дракона',abyss:'Бездна',swamp:'Проклятые болота',ashen:'Вулканические земли',crystal:'Хрустальные пещеры',
  sunken:'Затонувшая империя',celestial:'Небесные руины',dead:'Мёртвое королевство',time:'Пустошь времени',blood:'Кровавая цитадель',voidb:'Пустота',heart:'Сердце Земли'};
const trLand=k=>RU_LAND[k]||(BIOMES[k]&&BIOMES[k].name)||k;
const TRAIN_BOSSES=()=>TEST_BOSSES.filter(b=>b[0]!=='voidlord').map(b=>({k:b[0],n:RU_BOSS[b[0]]||b[1],land:b[2]})).concat([{k:'cardinal',n:RU_BOSS.cardinal,land:'abyss',secret:1}]).map(b=>b.k==='firstgod'?Object.assign(b,{secret:1}):b);
const TRAIN_TYPES=[['basic','Обычные'],['fast','Быстрые'],['ranged','Стрелки'],['brute','Тяжёлые'],['elite','Элита (мини-босс)'],['special','Особый мини-босс']];

/* ---------- the training dummy: a straw-and-burlap target on a post, sways when hit ---------- */
function trDummyTex(){if(trDummyTex.t)return trDummyTex.t;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  const cs=['#b81c1c','#f2e6cc','#b81c1c','#f2e6cc','#b81c1c'];for(let i=0;i<5;i++){g.beginPath();g.arc(64,64,60-i*12,0,Math.PI*2);g.fillStyle=cs[i];g.fill()}
  g.strokeStyle='rgba(40,20,10,.55)';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();const a=Math.random()*6.28;g.moveTo(64,64);g.lineTo(64+Math.cos(a)*58,64+Math.sin(a)*58);g.stroke()}
  g.globalCompositeOperation='multiply';const gr=g.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#a89070');g.fillStyle=gr;g.fillRect(0,0,128,128);
  const t=new THREE.CanvasTexture(c);trDummyTex.t=t;return t}
function trBurlapTex(){if(trBurlapTex.t)return trBurlapTex.t;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#c9a46c';g.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=4)for(let x=0;x<128;x+=4){const v=(Math.random()*30-15)|0,o=((x+y)/4)%2?6:-6;g.fillStyle=`rgb(${190+v+o},${150+v+o},${100+v+o})`;g.fillRect(x,y,4,2);g.fillStyle=`rgb(${170+v-o},${132+v-o},${86+v-o})`;g.fillRect(x+(y%8?2:0),y+2,2,2)}
  g.strokeStyle='rgba(70,45,20,.45)';g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();g.moveTo(64,0);g.lineTo(64,128);g.stroke();g.setLineDash([]);
  for(let i=0;i<5;i++){g.fillStyle='rgba(90,60,30,.18)';g.beginPath();g.arc(Math.random()*128,Math.random()*128,6+Math.random()*12,0,7);g.fill()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;trBurlapTex.t=t;return t}
function buildTDummy(){const g=new THREE.Group(),pivot=new THREE.Group(),body=new THREE.Group();g.add(pivot);pivot.position.y=.14;pivot.add(body);body.position.y=-.14;body.rotation.y=-Math.PI/2;
  const W=0x5a3a20,DW=0x3a2414,STR=0xe0c070,ROPE=0x8a6a3a,IRON=0x6a6e74;const bur=new THREE.MeshStandardMaterial({map:trBurlapTex(),roughness:.95,metalness:0});
  const M=(geo,mt,x,y,z)=>{const m=new THREE.Mesh(geo,mt);m.position.set(x||0,y||0,z||0);m.castShadow=true;return m};
  /* base: wooden disc with an iron band and studs */
  g.add(part(cyl(.62,.7,.14,24),DW,0,.07,0));const band=metal(new THREE.TorusGeometry(.665,.03,6,28),IRON,0,.08,0);band.rotation.x=Math.PI/2;g.add(band);
  for(let i=0;i<6;i++){const a=i/6*TAU;g.add(metal(sph(.04,8),IRON,Math.cos(a)*.66,.1,Math.sin(a)*.66))}
  /* post */
  body.add(part(cyl(.075,.095,1.66,10),W,0,.97,0));
  /* the sack: a stuffed burlap body with a waist, tied with rope */
  const pr=[[0,0],[.2,.02],[.29,.09],[.31,.2],[.28,.34],[.27,.42],[.31,.55],[.33,.66],[.3,.76],[.2,.83],[0,.86]].map(([r,y])=>new THREE.Vector2(r,y));
  const sack=M(new THREE.LatheGeometry(pr,18),bur,0,.8,0);sack.scale.set(1.12,1,.92);body.add(sack);
  [[.84,.3],[1.23,.29],[1.56,.24]].forEach(([y,r])=>{const t=part(new THREE.TorusGeometry(r,.024,6,22),ROPE,0,y,0);t.rotation.x=Math.PI/2;t.scale.set(1.12,.92,1);body.add(t)});
  /* straw sticking out of the bottom and the seams */
  for(let i=0;i<16;i++){const a=i/16*TAU+Math.random()*.2,s=part(cyl(.008,.016,.22,4),i%3?STR:0xc8a050,Math.cos(a)*.24,.76,Math.sin(a)*.22);s.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9);body.add(s)}
  /* painted target on the chest */
  const tg=new THREE.Mesh(new THREE.CircleGeometry(.19,24),new THREE.MeshStandardMaterial({map:trDummyTex(),roughness:.9}));tg.position.set(0,1.27,.31);tg.rotation.x=-.12;body.add(tg);
  /* cross-bar arms with straw tufts */
  const arm=part(cyl(.045,.045,1.3,8),W,0,1.5,0);arm.rotation.z=Math.PI/2;body.add(arm);
  [-1,1].forEach(s=>{for(let k=0;k<7;k++){const t=part(cyl(.007,.014,.24,4),STR,s*(.66+Math.random()*.04),1.5+(Math.random()-.5)*.08,(Math.random()-.5)*.08);t.rotation.set((Math.random()-.5)*.8,0,-s*(Math.PI/2+(Math.random()-.5)*.7));body.add(t)}
    const r=part(new THREE.TorusGeometry(.06,.02,5,12),ROPE,s*.6,1.5,0);r.rotation.y=Math.PI/2;body.add(r)});
  const pad=metal(dome(.17,12),IRON,-.36,1.52,0);pad.rotation.z=.7;pad.scale.set(1,.7,1);body.add(pad);
  /* head: burlap ball, stitched eyes, dented helmet */
  const hd=M(sph(.2,14),bur,0,1.86,0);hd.scale.set(1,1.05,.95);body.add(hd);const nk=part(new THREE.TorusGeometry(.11,.024,5,14),ROPE,0,1.68,0);nk.rotation.x=Math.PI/2;body.add(nk);
  [-1,1].forEach(s=>{for(const r of [.7,-.7]){const st=part(box(.085,.016,.016),0x2a1a10,s*.072,1.89,.185);st.rotation.z=r;body.add(st)}});
  const mo=part(box(.11,.014,.014),0x2a1a10,0,1.79,.188);mo.rotation.z=.12;body.add(mo);
  const hel=metal(dome(.225,14),IRON,0,1.9,0);hel.scale.set(1,.8,1);hel.rotation.set(-.12,0,.16);body.add(hel);
  /* a broken arrow and a nicked sword stuck in the sack */
  const ar=new THREE.Group();ar.add(part(cyl(.012,.012,.42,5),0x7a5a32,0,.21,0));[0,1,2].forEach(i=>{const f=part(box(.006,.08,.04),0xe8e0d0,0,.38,0);f.rotation.y=i*TAU/3;ar.add(f)});
  ar.position.set(.18,1.36,.2);ar.rotation.set(-1.1,.3,-.4);body.add(ar);
  g.userData={rig:'tdummy',pivot,body,finished:1};return g}
MOB.tdummy={build:buildTDummy,hp:1,dmg:0,spd:0,r:.62,ai:'tdummy',name:'Тренировочный манекен'};
AI.tdummy=function(m,dt){m.noRot=1;const u=m.mesh.userData;m.mesh.rotation.y=0;m.kb=null;m.stun=0;if(m.hx!=null){m.x=m.hx;m.z=m.hz}
  m.wx=m.wx||0;m.wz=m.wz||0;m.vx=m.vx||0;m.vz=m.vz||0;const k=70,c=7;m.vx+=(-k*m.wx-c*m.vx)*dt;m.vz+=(-k*m.wz-c*m.vz)*dt;m.wx=clamp(m.wx+m.vx*dt,-.38,.38);m.wz=clamp(m.wz+m.vz*dt,-.38,.38);
  if(u.pivot){u.pivot.rotation.x=m.wx;u.pivot.rotation.z=m.wz}};

/* ---------- screen (choose hero and what to train) ---------- */
(function(){const st=document.createElement('style');st.textContent=`
#trainScr .box{width:min(1080px,100%);max-height:94vh;overflow:auto;background:var(--panel);border:2px solid #6b5636;border-radius:14px;padding:20px}
#trainScr h3{font:800 19px 'Yeseva One',Cinzel,serif;color:var(--gold);margin:16px 0 8px}
.trNote{opacity:.75;font-size:13.5px;margin-top:4px}
.trHeroes{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
.trHero{cursor:pointer;border:2px solid #2c2232;border-radius:10px;overflow:hidden;background:#140f18;padding:0;color:#eee;text-align:center;transition:transform .15s,border-color .15s}
.trHero img{width:100%;aspect-ratio:4/5;object-fit:cover;display:block}.trHero span{display:block;font:600 12px Inter,sans-serif;padding:4px 2px}
.trHero:hover{transform:translateY(-2px);border-color:#8a6a3a}.trHero.on{border-color:var(--gold);box-shadow:0 0 0 2px rgba(255,200,100,.35)}
.trModes{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
.trMode{cursor:pointer;text-align:left;border:2px solid #0b0810;background:linear-gradient(150deg,#33241a,#18110f);color:#f2e6cc;border-radius:12px;padding:14px;box-shadow:inset 0 0 0 1px rgba(255,210,140,.25)}
.trMode:hover{filter:brightness(1.15)}.trMode b{display:block;font:800 19px 'Yeseva One',Cinzel,serif;color:#ffd98a;margin-bottom:4px}.trMode span{font-size:13px;opacity:.8}
.trMode.pri{background:linear-gradient(150deg,#6a3010,#2c160c)}
.trGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:7px}
.trGrid button{cursor:pointer;text-align:left;border:1px solid #4a3a2a;background:#1d1620;color:#eee;border-radius:9px;padding:8px 10px;font:600 13.5px Inter,sans-serif}
.trGrid button small{display:block;opacity:.65;font-weight:500}.trGrid button:hover{border-color:var(--gold);background:#2a2030}
.trGrid.bosses button{display:grid;grid-template-columns:44px 1fr;gap:0 10px;align-items:center}.trGrid.bosses img{grid-row:1/3;width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #0b0810}
#trainHud{position:fixed;left:10px;top:150px;z-index:12;width:290px;max-height:calc(100vh - 290px);overflow:auto;display:none;color:#efe6d4;font:13px Inter,sans-serif;
  background:rgba(14,10,18,.9);border:2px solid #0b0810;box-shadow:inset 0 0 0 1px rgba(255,210,140,.28);border-radius:12px;padding:10px 12px}
#trainHud.on{display:block}#trainHud.min{width:auto;max-height:none}#trainHud.min .trBody{display:none}
#trainHud h4{font:800 15px 'Yeseva One',Cinzel,serif;color:var(--gold);margin:10px 0 5px}
#trainHud .trTop{display:flex;justify-content:space-between;align-items:center;gap:8px}#trainHud .trTop b{font:800 16px 'Yeseva One',Cinzel,serif;color:#ffd98a}
#trainHud button,#trRail button{cursor:pointer;font:600 12.5px Inter,sans-serif;color:#efe6d4;background:#2a2030;border:1px solid #5a4636;border-radius:7px;padding:4px 8px}
#trainHud button:hover,#trRail button:hover{border-color:var(--gold)}#trainHud button.pri,#trRail button.pri{background:linear-gradient(#ffd27a,#c27a26);color:#1b0d03;border-color:#0b0810}
#trainHud .trRow{display:flex;align-items:center;gap:6px;margin:4px 0;flex-wrap:wrap}#trainHud label{display:flex;align-items:center;gap:6px;cursor:pointer}
#trainHud select,#trainHud input[type=range]{flex:1;min-width:0;background:#1a1420;color:#eee;border:1px solid #5a4636;border-radius:6px;padding:3px}
#trainHud .trSk{display:grid;grid-template-columns:1fr auto;gap:2px 6px;align-items:center;padding:5px 0;border-top:1px solid #2a2030}
#trainHud .trSk em{font-style:normal;color:#c9a46a;font-weight:700;margin-right:4px}#trainHud .trSk p{grid-column:1/3;font-size:12px;opacity:.75;margin:0;line-height:1.35}
#trainHud .trPip{display:inline-block;width:8px;height:8px;border-radius:2px;background:#3a2e40;margin-right:2px}#trainHud .trPip.on{background:var(--gold)}
#trainHud .dps{font:700 14px Inter,sans-serif;color:#ffdf9a}#trainHud .trItems span{display:inline-flex;gap:4px;align-items:center;background:#241c2a;border-radius:6px;padding:2px 6px;margin:2px}
#trRail{position:fixed;right:10px;top:112px;z-index:12;width:252px;max-height:calc(100vh - 250px);overflow:auto;display:none;color:#efe6d4;font:13px Inter,sans-serif;
  background:rgba(14,10,18,.9);border:2px solid #0b0810;box-shadow:inset 0 0 0 1px rgba(255,210,140,.28);border-radius:12px;padding:10px}
#trRail.on{display:block}#trRail h4{font:800 13px 'Trebuchet MS',Verdana,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--gold);margin:0 0 3px}
#trRail .trRHint{font-size:11.5px;opacity:.65;margin-bottom:8px;line-height:1.35}
#trRail .trRGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#trRail .trBT{position:relative;padding:0;aspect-ratio:1;overflow:hidden;border:2px solid #0b0810;border-radius:8px;background:#1a1220;box-shadow:inset 0 0 0 1px rgba(255,210,140,.2);transition:transform .12s,box-shadow .12s}
#trRail .trBT img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#trRail .trBT span{position:absolute;left:0;right:0;bottom:0;padding:10px 3px 3px;font:700 10.5px/1.1 Inter,sans-serif;text-align:center;background:linear-gradient(transparent,rgba(6,4,8,.92) 50%);color:#fff;text-shadow:0 1px 2px #000}
#trRail .trBT.sec:after{content:'тайный';position:absolute;top:3px;right:3px;font:700 8.5px Inter,sans-serif;text-transform:uppercase;background:#6a2aa0;color:#fff;border-radius:3px;padding:1px 4px}
#trRail .trBT:hover{transform:translateY(-2px);box-shadow:inset 0 0 0 2px #ffc860,0 6px 14px rgba(0,0,0,.5)}#trRail .trBT.on{box-shadow:inset 0 0 0 3px #ffc860,0 0 16px rgba(255,190,80,.5)}
#trRail .trFight{display:grid;grid-template-columns:64px 1fr;gap:8px;align-items:center;margin-bottom:8px}#trRail .trFight img{width:64px;height:64px;object-fit:cover;border-radius:8px;border:2px solid #0b0810}
#trRail .trFight b{font:800 15px 'Yeseva One',Cinzel,serif;color:#ffd98a}#trRail .trFight div{font:600 12.5px Inter,sans-serif}#trRail .trFight .tm{font:800 20px Inter,sans-serif;color:#fff}
#trDpsTag{position:fixed;z-index:11;pointer-events:none;transform:translate(-50%,0);text-align:center;color:#fff;display:none;min-width:170px;padding:6px 12px 7px;
  background:linear-gradient(rgba(16,10,20,.86),rgba(10,6,12,.86));border:2px solid #0b0810;box-shadow:inset 0 0 0 1px rgba(255,210,140,.35),0 6px 16px rgba(0,0,0,.5);border-radius:8px;font:600 11.5px Inter,sans-serif}
#trDpsTag b{display:block;font:900 26px/1 'Trebuchet MS',Verdana,sans-serif;color:#ffd27a;text-shadow:0 2px 0 #3a1a04;letter-spacing:.02em}#trDpsTag small{display:block;opacity:.8;margin-top:2px}
#trDpsTag em{font-style:normal;color:#ffb070}
`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='trainScr';d.className='scr';d.innerHTML=`<div class="box"><div class="head" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="color:var(--gold);font-size:30px">Тренировка</h2><button class="btn" id="trBack">← Меню</button></div>
    <p class="trNote">Здесь ничто не меняет профиль: ни прогресс, ни побеждённых боссов, ни тайны. Выбери героя, потом — что тренировать.</p>
    <h3>Герой</h3><div class="trHeroes" id="trHeroes"></div>
    <h3>Что делаем</h3><div class="trModes">
      <button class="trMode pri" data-tm="demo"><b>Лобби героя</b><span>Максимальный уровень, все навыки, манекен с уроном в секунду и призыв любого босса — как демо героя в Доте.</span></button>
      <button class="trMode" data-tm="sandbox"><b>Песочница</b><span>Враги любой земли в любом количестве, манекен, бессмертие, уровень, навыки и предметы.</span></button></div>
    <h3>Бой с боссом</h3><div class="trGrid bosses" id="trBosses"></div>
    <h3>Проверка земли</h3><div class="trGrid" id="trLands"></div></div>`;document.body.appendChild(d);
  const h=document.createElement('div');h.id='trainHud';document.body.appendChild(h);
  const r=document.createElement('div');r.id='trRail';document.body.appendChild(r);
  const tag=document.createElement('div');tag.id='trDpsTag';document.body.appendChild(tag);
  [h,r].forEach(el=>{['mousedown','mouseup','click','pointerdown','pointerup','wheel','contextmenu'].forEach(ev=>el.addEventListener(ev,e=>e.stopPropagation()));el.addEventListener('keydown',e=>e.stopPropagation())});
  document.getElementById('trBack').onclick=()=>menuGo('main');
  document.getElementById('trHeroes').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;TRAIN.cls=b.dataset.c;trainRenderHeroes()});
  d.addEventListener('click',e=>{const m=e.target.closest('[data-tm]');if(m){initAudio();trainStart(TRAIN.cls,m.dataset.tm);return}
    const b=e.target.closest('[data-tb]');if(b){initAudio();trainBoss(TRAIN.cls,b.dataset.tb);return}
    const l=e.target.closest('[data-tl]');if(l){initAudio();trainLand(TRAIN.cls,l.dataset.tl)}});
  r.addEventListener('click',e=>{const b=e.target.closest('[data-rb]');if(b){initAudio();trainSpawnBoss(b.dataset.rb);return}const a=e.target.closest('[data-ra]');if(a&&a.dataset.ra==='lobby')trainBackToLobby()});
})();
const trPic=k=>`assets/bosses/${k}.jpg`;
function trainRenderHeroes(){document.getElementById('trHeroes').innerHTML=Object.keys(CLASSES).map(k=>`<button class="trHero${k===TRAIN.cls?' on':''}" data-c="${k}">${PORTRAITS[k]?`<img src="${PORTRAITS[k]}" alt="">`:''}<span>${typeof htName==='function'?htName(k):CLASSES[k].name}</span></button>`).join('')}
function trainOpen(o){TRAIN.cls=o.cls||TRAIN.cls||profGet().last.cls||'tank';trainRenderHeroes();
  document.getElementById('trBosses').innerHTML=TRAIN_BOSSES().map(b=>`<button data-tb="${b.k}"><img src="${trPic(b.k)}" alt="" onerror="this.style.visibility='hidden'">${b.n}<small>${trLand(b.land)}${b.secret?' · тайный':''}</small></button>`).join('');
  const lands=(typeof NEW_LANDS!=='undefined'?CLASSIC_LANDS.concat(NEW_LANDS):Object.keys(BIOMES)).filter(k=>BIOMES[k]&&k!=='lair'&&k!=='abyss').concat(['heart']);
  document.getElementById('trLands').innerHTML=lands.filter((k,i,a)=>a.indexOf(k)===i).map(k=>`<button data-tl="${k}">${trLand(k)}<small>${MOB[BIOMES[k].special]?'мини-босс: '+MOB[BIOMES[k].special].name:'комната с врагами'}</small></button>`).join('');
  showScr('trainScr',true)}

/* ---------- runs ---------- */
function trainMax(){P.dead=false;let g=0;while(P.lvl<18&&g++<60)gainXp(needXp()-P.xp);for(let pass=0;pass<20;pass++)for(let i=0;i<5;i++)if(canLevel(i))levelUp(i);computeStats();P.hp=P.maxHp;P.mana=P.maxMana}
function trainResetWorld(){timers.length=0;mobs.slice().forEach(o=>killMob(o,true));S.boss=null;$('bossWrap').style.display='none';
  try{if(typeof darkenWorld==='function'&&A&&A._lit)darkenWorld(false)}catch(e){}S.voidRun=false;S.voidWin=0;S.godRun=false;S.heartRun=false;BP=FROST_PAL;S.reaper=null;S.over=false}
function trainArena(){trainResetWorld();camReset();
  S.stage=TRAIN.stage;buildArea(44,30,'arena',TRAIN.biome==='heart'?'crystal':TRAIN.biome);S.phase='train';A.mission=null;A.sage=null;A.exitOpen=false;S.lock=false;setTheme(TRAIN.biome==='heart'?'crystal':TRAIN.biome);
  P.x=-6;P.z=0;P.y=0;P.dead=false;P.hp=P.maxHp;P.mana=P.maxMana;setWeather('none');$('stageTxt').textContent='Тренировка';TRAIN.dummy=null;TRAIN.log=[];TRAIN.dlog=[];TRAIN.total=0;TRAIN.inFight=false;TRAIN.fight=null}
function trainBegin(cls,mode,quick){TRAIN.active=true;TRAIN.cls=cls;TRAIN.mode=mode;S.diff=2;window.DRAGON_MODEL='classic';window.QUICK=quick||'train';
  MENU_SCR.forEach(id=>{const e=document.getElementById(id);if(e)e.classList.remove('on')})}
function trainDummies(){if(TRAIN.mode==='demo'){trainDummy(4,0,true);trainDummy(5.6,-3.4,false);trainDummy(5.6,3.4,false)}else trainDummy(5,0,true)}
function trainStart(cls,mode){trainBegin(cls,mode);if(mode==='demo'){TRAIN.nocd=true;TRAIN.mana=true;TRAIN.god=true}
  startGame(cls);S.training=true;trainMax();trainArena();trainDummies();
  if(mode==='demo')banner('Лобби героя: '+(typeof htName==='function'?htName(cls):P.c.name),'Бей манекен — под ним урон в секунду · справа призыв боссов');
  else banner('Песочница','Призывай врагов на панели слева, боссов — справа');
  trainHud(true)}
/* entry from the hero page and the PLAY menu */
function trainLobby(cls){trainStart(cls||TRAIN.cls||'tank','demo')}
/* boss list on the training screen: the lobby, then the boss straight away */
function trainBoss(cls,key){trainStart(cls,'demo');setTimeout(()=>trainSpawnBoss(key,true),400)}
function trainLand(cls,key){trainBegin(cls,'land','land:'+key);startGame(cls,'land:'+key);S.training=true;trainHud(true)}
function trainDummy(x,z,meter){const m=spawnMob('tdummy',x,z);m.hp=m.maxHp=5e6;m.dmg=0;m.spd=0;m.cd=1e9;m.dummy=1;m.introT=m.intro=0;m.untarget=false;m.hx=m.x;m.hz=m.z;m.noRot=1;
  if(meter)TRAIN.dummy=m;ringFx(m.x,m.z,1.4,0xffd060,.6);return m}
function trainSummon(){const B=BIOMES[TRAIN.biome]||BIOMES.forest;let type=TRAIN.type==='elite'?B.elite:TRAIN.type==='special'?B.special:(B.mobs&&B.mobs[TRAIN.type])||(B.mobs&&B.mobs.basic);
  if(!type||!MOB[type]){addText(P.x,2.8,P.z,'В этой земле нет такого врага','#ffb0a0',1.2);return}
  const n=(TRAIN.type==='elite'||TRAIN.type==='special')?Math.min(3,TRAIN.count):TRAIN.count;S.stage=TRAIN.stage;
  for(let i=0;i<n;i++){const a=Math.random()*TAU,r=6+Math.random()*4;spawnMob(type,clamp(P.x+Math.cos(a)*r,-A.w/2+2,A.w/2-2),clamp(P.z+Math.sin(a)*r,-A.d/2+2,A.d/2-2))}
  banner('Призвано: '+MOB[type].name+(n>1?' ×'+n:''),'')}
function trainClear(){mobs.slice().forEach(o=>{if(!o.def.prop&&!o.dummy)killMob(o,true)})}
function trainExit(){trainHud(false);window.QUICK=null;toMenu()}
function trainRestart(){const c=TRAIN.cls,m=TRAIN.mode;if(m==='demo'||m==='sandbox')trainStart(c,m);else trainExit()}

/* ---------- bosses in the lobby: the arena turns into the boss's land, then back ---------- */
function trainSpawnBoss(key,now){if(!S.training||!P||!TRAIN.active||TRAIN.mode==='land')return;const b=TRAIN_BOSSES().find(x=>x.k===key);if(!b)return;
  if(key==='cardinal'&&typeof cbLoad==='function')cbLoad();
  const go=()=>{trainResetWorld();TRAIN.dummy=null;P.dead=false;P.hp=P.maxHp;P.mana=P.maxMana;
    if(key==='cardinal')enterAbyss(true);
    else if(key==='firstgod')enterGodArena(true);
    else if(key==='dragon'){S.final='dragon';S.stage=4;S.room=1;enterRoom()}
    else{const bk=b.land,st=CLASSIC_LANDS.includes(bk)?1:3;STAGE_BIOME[st-1]=bk;S.stage=st;S.room=3;enterRoom()}
    TRAIN.inFight=true;TRAIN.fight={k:key,n:b.n,t0:null,dmg0:TRAIN.total,done:false,ep:RUN.ep};$('stageTxt').textContent='Тренировка · '+b.n;trainRail();trainHudRender()};
  if(now)go();else transition(go)}
function trainBackToLobby(){if(!S.training||!P)return;transition(()=>{trainArena();trainDummies();trainRail();trainHudRender();banner('Лобби','Манекен на месте · выбирай следующего босса')})}
function trainFightDone(win){const f=TRAIN.fight;if(!f||f.done)return;f.done=true;const t=f.t0!=null?(S.t||0)-f.t0:0,dmg=TRAIN.total-f.dmg0;
  const mm=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  if(win)banner(f.n+' повержен за '+mm,'Средний урон '+Math.round(t>0?dmg/t:0).toLocaleString('ru-RU')+' в секунду · возврат в лобби через 5 с');
  else banner('Герой пал','Бой длился '+mm+' · возврат в лобби');
  f.result={win,t,dmg};trainRail();const ep=RUN.ep;setTimeout(()=>{if(RUN.ep===ep&&TRAIN.fight===f&&S.training)trainBackToLobby()},win?5000:2600)}
/* the rail: boss portraits to summon, or the running fight */
function trainRail(){const r=document.getElementById('trRail');if(!r)return;const on=TRAIN.active&&S.training&&(TRAIN.mode==='demo'||TRAIN.mode==='sandbox');r.classList.toggle('on',!!on);if(!on)return;
  const f=TRAIN.inFight&&TRAIN.fight;
  r.innerHTML=(f?`<h4>Бой</h4><div class="trFight"><img src="${trPic(f.k)}" alt="" onerror="this.style.visibility='hidden'"><div><b>${f.n}</b><div class="tm" id="trFT">0:00</div><div id="trFD">урон 0/с</div></div></div>
      <button data-ra="lobby" style="width:100%;margin-bottom:10px">← Вернуться в лобби</button><h4>Другой босс</h4>`:`<h4>Призвать босса</h4><div class="trRHint">Арена сменится на землю босса. После победы — время боя, средний урон и снова лобби.</div>`)+
   `<div class="trRGrid">${TRAIN_BOSSES().map(b=>`<button class="trBT${b.secret?' sec':''}${f&&f.k===b.k?' on':''}" data-rb="${b.k}" title="${b.n} — ${trLand(b.land)}"><img src="${trPic(b.k)}" alt="" onerror="this.style.visibility='hidden'"><span>${b.n}</span></button>`).join('')}</div>`}

/* ---------- isolation and cheats (only while training) ---------- */
{const _sg=startGame;startGame=function(cls,quick){S.training=!!TRAIN.active;return _sg.apply(this,arguments)}}
{const _tm=toMenu;toMenu=function(){const was=TRAIN.active;TRAIN.active=false;TRAIN.inFight=false;TRAIN.fight=null;S.training=false;trainHud(false);const r=_tm.apply(this,arguments);if(was&&typeof menuGo==='function'){setTimeout(()=>menuGo('train',{cls:TRAIN.cls}),50)}return r}}
{const _hp=hurtPlayer;hurtPlayer=function(d,o){if(S.training&&TRAIN.god&&P&&!P.isProxy)return;return _hp.apply(this,arguments)}}
{const _pd=playerDie;playerDie=function(){if(S.training&&TRAIN.god){if(P){P.hp=P.maxHp;P.dead=false}return}const r=_pd.apply(this,arguments);if(S.training&&TRAIN.inFight&&P&&P.dead)trainFightDone(false);return r}}
/* a training run never ends with the game-over screen */
{const _go=gameOver;gameOver=function(win){if(S.training&&TRAIN.active){if(TRAIN.inFight)trainFightDone(!!win);else if(P){P.dead=false;P.hp=P.maxHp}return}return _go.apply(this,arguments)}}
if(typeof dragonVictory==='function'){const _dv=dragonVictory;dragonVictory=function(m){if(S.training&&TRAIN.active){trainFightDone(true);return}return _dv.apply(this,arguments)}}
{const _bd=bossDead;bossDead=function(m,...a){const r=_bd(m,...a);if(S.training&&TRAIN.active&&TRAIN.inFight&&m&&m.def&&m.def.boss&&!(m.type==='deadking'&&!m.revived))setTimeout(()=>{if(TRAIN.fight&&!TRAIN.fight.done)trainFightDone(true)},1800);return r}}
{const _hm=hurtMob;hurtMob=function(m,d,o){const h0=m&&!m.dead?m.hp:0;const r=_hm.apply(this,arguments);if(S.training&&m){const lost=Math.max(0,h0-(m.dead?0:m.hp));if(lost>0){const t=S.t||0;TRAIN.total+=lost;TRAIN.log.push([t,lost]);
      if(m.dummy){TRAIN.dlog.push([t,lost]);if(P){const dx=m.x-P.x,dz=m.z-P.z,l=Math.hypot(dx,dz)||1,imp=Math.min(1.6,.45+lost/Math.max(1,P.dmg*6));m.vx=(m.vx||0)+dz/l*imp;m.vz=(m.vz||0)-dx/l*imp}}}}
  if(m&&m.dummy&&!m.dead){if(m.hp<m.maxHp*.5)m.hp=m.maxHp;m.kb=null;m.stun=0}return r}}
function trDps(log,t){let s=0,t0=t;for(const e of log){s+=e[1];if(e[0]<t0)t0=e[0]}return log.length?s/Math.max(1,Math.min(5,t-t0+.25)):0}
const _trV=new THREE.Vector3();
{const _up=update;update=function(dt){_up(dt);if(!S.training||!P)return;
  if(TRAIN.nocd){P.cds=P.cds.map(()=>0);if(P.chg)for(const k in P.chg){const c=P.chg[k];if(c&&c.max!=null)c.n=c.max}}
  if(TRAIN.mana)P.mana=P.maxMana;
  for(const m of mobs)if(m.dummy&&m.hx!=null){m.x=m.hx;m.z=m.hz;m.mesh.rotation.y=0}
  const t=S.t||0;while(TRAIN.log.length&&t-TRAIN.log[0][0]>5)TRAIN.log.shift();while(TRAIN.dlog.length&&t-TRAIN.dlog[0][0]>5)TRAIN.dlog.shift();
  const f=TRAIN.fight;if(f&&!f.done&&f.t0==null&&S.boss&&!(S.boss.intro>0))f.t0=t;
  if((TRAIN.hudT=(TRAIN.hudT||0)-dt)<=0){TRAIN.hudT=.25;const s=TRAIN.log.reduce((a,x)=>a+x[1],0);const e=document.getElementById('trDps');if(e)e.textContent=Math.round(s/5).toLocaleString('ru-RU')+' в секунду · всего '+Math.round(TRAIN.total).toLocaleString('ru-RU');
    if(f&&!f.done){const tt=f.t0!=null?t-f.t0:0,ft=document.getElementById('trFT'),fd=document.getElementById('trFD');if(ft)ft.textContent=Math.floor(tt/60)+':'+String(Math.floor(tt%60)).padStart(2,'0');if(fd)fd.textContent='урон '+Math.round(tt>0?(TRAIN.total-f.dmg0)/tt:0).toLocaleString('ru-RU')+'/с'}}
  /* the number under the dummy */
  const tag=document.getElementById('trDpsTag'),d=TRAIN.dummy;if(!tag)return;
  if(!d||d.dead||TRAIN.inFight||S.paused){tag.style.display='none';return}
  _trV.set(d.x,gY(d.x,d.z)+.02,d.z+.75).project(camera);if(_trV.z>1||Math.abs(_trV.x)>1.1||Math.abs(_trV.y)>1.1){tag.style.display='none';return}
  tag.style.display='block';tag.style.left=((_trV.x+1)/2*innerWidth)+'px';tag.style.top=((1-_trV.y)/2*innerHeight+6)+'px';
  if((TRAIN.tagT=(TRAIN.tagT||0)-dt)<=0){TRAIN.tagT=.2;const dps=trDps(TRAIN.dlog,t),sum=TRAIN.dlog.reduce((a,x)=>a+x[1],0);
    tag.innerHTML=TRAIN.dlog.length||TRAIN.total?`<b>${Math.round(dps).toLocaleString('ru-RU')}</b>урона в секунду<small>за 5 с: <em>${Math.round(sum).toLocaleString('ru-RU')}</em> · всего: <em>${Math.round(TRAIN.total).toLocaleString('ru-RU')}</em></small>`:'<b>0</b>урона в секунду<small>бей манекен любыми навыками</small>'}}}
{const _sg2=startGame;startGame=function(){const r=_sg2.apply(this,arguments);setTimeout(trainRail,0);return r}}

/* ---------- the panel ---------- */
function trainHud(on){const h=document.getElementById('trainHud');if(!h)return;h.classList.toggle('on',!!on);if(on)trainHudRender();trainRail();if(!on){const t=document.getElementById('trDpsTag');if(t)t.style.display='none'}}
function trainHudRender(){const h=document.getElementById('trainHud');if(!P||!h)return;const c=P.c,sk=[c.passive].concat(c.sk);const m=TRAIN.mode;
  const pips=(n,mx)=>Array.from({length:mx},(_,i)=>`<i class="trPip${i<n?' on':''}"></i>`).join('');
  const lands=Object.keys(BIOMES).filter(k=>BIOMES[k].mobs);
  const items=Object.keys(ITEM).map(k=>`<option value="${k}">${ITEM[k].n}</option>`).join('');
  h.innerHTML=`<div class="trTop"><b>${m==='demo'?'Лобби героя':m==='sandbox'?'Песочница':'Проверка земли'}</b><span><button id="trMin" title="Свернуть">▭</button></span></div>
   <div class="trBody">
   <div class="trRow" style="justify-content:space-between"><span>${typeof htName==='function'?htName(P.cls):c.name} · уровень ${P.lvl}</span><span><button data-a="lvl-">−</button> <button data-a="lvl+">+</button> <button data-a="max">Макс</button></span></div>
   <div class="trRow"><label><input type="checkbox" data-t="god" ${TRAIN.god?'checked':''}>Бессмертие</label><label><input type="checkbox" data-t="nocd" ${TRAIN.nocd?'checked':''}>Без перезарядки</label><label><input type="checkbox" data-t="mana" ${TRAIN.mana?'checked':''}>Бесконечная мана</label></div>
   <h4>Навыки</h4>${sk.map((s,i)=>`<div class="trSk"><span><em>${i?s.k:'П'}</em>${s.n}</span><span>${pips(P.lv[i]||0,s.max||4)} <button data-a="sk-${i}">−</button><button data-a="sk+${i}">+</button>${i?`<button data-a="cast${i}" title="Применить">▶</button>`:(P.cls==='mage'?`<button data-a="cast0" title="Применить">▶</button>`:'')}</span>${m==='demo'?`<p>${s.d||''}</p>`:''}</div>`).join('')}
   <h4>Предметы</h4><div class="trRow"><select id="trItem">${items}</select><button data-a="item+">Добавить</button></div><div class="trItems">${(P.items||[]).map((k,i)=>`<span>${ITEM[k]?ITEM[k].n:k}<button data-a="itemx${i}">×</button></span>`).join('')||'<span style="opacity:.6">без предметов</span>'}</div>
   ${(m==='sandbox'||m==='demo')&&!TRAIN.inFight?`<h4>Враги</h4>
   <div class="trRow"><select id="trBiome">${lands.map(k=>`<option value="${k}" ${k===TRAIN.biome?'selected':''}>${trLand(k)}</option>`).join('')}</select><select id="trType">${TRAIN_TYPES.map(t=>`<option value="${t[0]}" ${t[0]===TRAIN.type?'selected':''}>${t[1]}</option>`).join('')}</select></div>
   <div class="trRow">Количество <input type="range" id="trCount" min="1" max="30" value="${TRAIN.count}"><b id="trCountV">${TRAIN.count}</b></div>
   <div class="trRow">Сила врагов <select id="trStage">${[1,2,3,4].map(n=>`<option value="${n}" ${n===TRAIN.stage?'selected':''}>этап ${n}</option>`).join('')}</select></div>
   <div class="trRow"><button class="pri" data-a="summon">Призвать</button><button data-a="clear">Убрать всех</button><button data-a="dummy">Ещё манекен</button></div>`:''}
   <h4>Урон</h4><div class="dps" id="trDps">0 в секунду · всего 0</div>
   <div class="trRow" style="margin-top:10px"><button data-a="restart">Перезапустить</button><button data-a="exit">Выйти из тренировки</button></div></div>`;
  h.querySelector('#trMin').onclick=()=>h.classList.toggle('min');
  h.querySelectorAll('[data-t]').forEach(x=>x.onchange=()=>{TRAIN[x.dataset.t]=x.checked});
  const sb=h.querySelector('#trBiome');if(sb)sb.onchange=()=>{TRAIN.biome=sb.value};const st2=h.querySelector('#trType');if(st2)st2.onchange=()=>{TRAIN.type=st2.value};
  const sc=h.querySelector('#trCount');if(sc)sc.oninput=()=>{TRAIN.count=+sc.value;h.querySelector('#trCountV').textContent=sc.value};
  const ss=h.querySelector('#trStage');if(ss)ss.onchange=()=>{TRAIN.stage=+ss.value};
  h.onclick=e=>{const b=e.target.closest('[data-a]');if(!b||!P)return;const a=b.dataset.a;
    if(a==='lvl+'){if(P.lvl<18){gainXp(needXp()-P.xp);computeStats()}}
    else if(a==='lvl-'){trainSetLevel(Math.max(1,P.lvl-1));return}
    else if(a==='max')trainMax();
    else if(a.startsWith('sk+')||a.startsWith('sk-')){const i=+a.slice(3),s=sk[i],mx=s.max||4;P.lv[i]=clamp((P.lv[i]||0)+(a[2]==='+'?1:-1),0,mx);computeStats();try{updateHud()}catch(_){}}
    else if(a.startsWith('cast')){const i=+a.slice(4);const tg=S.boss&&!S.boss.dead?S.boss:TRAIN.dummy&&!TRAIN.dummy.dead?TRAIN.dummy:null;if(tg){mw.x=tg.x;mw.z=tg.z}P.cds[i]=0;if(i===0)usePassive();else{if(!P.lv[i])P.lv[i]=1;P.mana=P.maxMana;useSkill(i-1)}}
    else if(a==='item+'){const v=h.querySelector('#trItem').value;if(v&&(P.items||[]).length<8){P.items.push(v);computeStats()}}
    else if(a.startsWith('itemx')){P.items.splice(+a.slice(5),1);computeStats()}
    else if(a==='summon')trainSummon();else if(a==='clear')trainClear();else if(a==='dummy')trainDummy(clamp(P.x+4,-A.w/2+2,A.w/2-2),P.z,!TRAIN.dummy);
    else if(a==='restart'){trainRestart();return}else if(a==='exit'){trainExit();return}
    trainHudRender()}}
function trainSetLevel(L){/* levels only grow in the game: restart the hero at the wanted level, keep items and toggles */
  const it=(P.items||[]).slice(),cls=P.cls;startGame(cls);S.training=true;P.dead=false;let g=0;while(P.lvl<L&&g++<60)gainXp(needXp()-P.xp);
  for(let pass=0;pass<20;pass++)for(let i=0;i<5;i++)if(canLevel(i))levelUp(i);P.items=it;computeStats();trainArena();trainDummies();trainHud(true)}
