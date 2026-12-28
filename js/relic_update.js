/* ===== RELIC UPDATE: a cursor you can see on any ground, role marks on the hero cards,
   spoken hero lines, and a secret relic merchant after a stage boss ===== */
(()=>{
const touchOnly=matchMedia('(hover: none)').matches;
const css=document.createElement('style');css.textContent=`
${touchOnly?'':'html,body,*{cursor:none!important}'}
#relicCursor{position:fixed;left:0;top:0;width:30px;height:30px;margin:-15px 0 0 -15px;z-index:99999;pointer-events:none;opacity:0;will-change:transform;filter:drop-shadow(0 2px 4px #000);transition:opacity .15s}
#relicCursor i{position:absolute;inset:0;transition:transform .08s}
#relicCursor i:before{content:'';position:absolute;inset:2px;border:2px solid #ffe6a0;border-radius:50%;box-shadow:0 0 0 2px #24182d,0 0 13px #ffbd52;background:radial-gradient(circle,rgba(255,230,160,.28) 0 2px,transparent 3px)}
#relicCursor i:after{content:'';position:absolute;left:13px;top:-3px;width:4px;height:36px;background:linear-gradient(transparent,#fff0b0 25% 75%,transparent);box-shadow:0 0 5px #ffb84d}
#relicCursor b{position:absolute;left:-3px;top:13px;width:36px;height:4px;background:linear-gradient(90deg,transparent,#fff0b0 25% 75%,transparent)}
#relicCursor.click i{transform:scale(.78)}
#relicCursor.hov i:before{border-color:#fff;box-shadow:0 0 0 2px #24182d,0 0 16px #ffe08a}
#relicCursor.hov i{transform:scale(.82)}
.card .role:before{display:inline-block;margin-right:7px;font-size:15px;vertical-align:-2px;text-shadow:0 0 10px currentColor}
.card[data-c="tank"] .role:before{content:'⬟'}.card[data-c="assassin"] .role:before{content:'⚔'}.card[data-c="archer"] .role:before{content:'➶'}
.card[data-c="mage"] .role:before{content:'✦'}.card[data-c="necro"] .role:before{content:'☠'}.card[data-c="zeus"] .role:before{content:'ϟ'}
.card[data-c="earth"] .role:before{content:'▲'}.card[data-c="air"] .role:before{content:'≈'}.card[data-c="matter"] .role:before{content:'◉'}
.card[data-c="sword2"] .role:before{content:'†'}.card[data-c="exile"] .role:before{content:'∞'}.card[data-c="mech"] .role:before{content:'⚙'}
.card[data-c="vamp"] .role:before{content:'☾'}.card[data-c="wolf"] .role:before{content:'✶'}
#relicShop{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:safe center;background:radial-gradient(ellipse,rgba(48,24,65,.72),rgba(4,3,9,.94));backdrop-filter:blur(7px);padding:18px}
#relicShop.on{display:flex}.rs-panel{width:min(760px,96vw);max-height:90vh;overflow:auto;border:1px solid #b78a50;border-radius:16px;background:linear-gradient(145deg,#241a2c,#0d0b13 70%);box-shadow:0 25px 90px #000,inset 0 0 35px #6b3b7122;padding:22px}
.rs-head{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #82623e;padding-bottom:14px;margin-bottom:14px}
.rs-head h2{font:800 25px Cinzel,serif;color:#f1d49a}.rs-gold{color:#ffd36c;font-weight:800}
.rs-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
.rs-item{display:flex;align-items:center;gap:12px;text-align:left;color:#f1e7d5;background:linear-gradient(135deg,#382942,#17121d);border:1px solid #70536f;border-radius:10px;padding:12px;transition:.18s}
.rs-item:hover{border-color:#f0c16e;transform:translateY(-2px);box-shadow:0 0 18px #d6a64a33}
.rs-item.own{opacity:.55;border-style:dashed}.rs-item.poor em{color:#c07070}
.rs-item .iic{flex:none;width:48px!important;height:48px!important;padding:7px;background:#0d0a12;border:1px solid #a17b50;border-radius:9px}
.rs-item b{display:block;color:#f4d49a}.rs-item small{display:block;color:#c1b4c8;font-size:11px;margin-top:3px}.rs-item em{display:block;color:#ffd36c;font-style:normal;margin-top:5px;font-weight:700}
.rs-close{border:1px solid #997348;background:#2c202c;color:#f4dfb6;border-radius:8px;padding:8px 14px}
.rs-note{color:#bbaabd;font-size:12px;margin:12px 0 0}
`;document.head.appendChild(css);

/* ---------- cursor: follows the pointer through transforms only (no layout work), brightens over buttons ---------- */
if(!touchOnly){
  const cur=document.createElement('div');cur.id='relicCursor';cur.innerHTML='<i></i><b></b>';document.body.appendChild(cur);
  let cx=0,cy=0,dirty=false;
  const paint=()=>{dirty=false;cur.style.transform=`translate3d(${cx}px,${cy}px,0)`};
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;cx=e.clientX;cy=e.clientY;cur.style.opacity=1;
    const t=e.target;cur.classList.toggle('hov',!!(t&&t.closest&&t.closest('button,a,input,select,label,.card,.dcard,[data-relic],[data-aug2]')));
    if(!dirty){dirty=true;requestAnimationFrame(paint)}},{passive:true});
  addEventListener('pointerdown',()=>cur.classList.add('click'));addEventListener('pointerup',()=>cur.classList.remove('click'));
  document.addEventListener('mouseout',e=>{if(!e.relatedTarget)cur.style.opacity=0});
  addEventListener('blur',()=>{cur.style.opacity=0;cur.classList.remove('click')});
}

/* ---------- spoken hero lines: the browser's own Ukrainian voice, only if the system has one ---------- */
const VOICE_LINES={
 tank:{hit:['Стіна не впаде!','За мною, я прикрию!'],kill:['Ще хтось хоче перевірити мій щит?','Загроза усунута.'],skill:['Тримай удар!','Залізо витримає!']},
 assassin:{hit:['Ти навіть не бачив мене.','Ближче — і пошкодуєш.'],kill:['Тихо. Надто тихо.','Один рух — один труп.'],skill:['Зник у тіні!','Не встигнеш моргнути.']},
 archer:{hit:['Вітер на моєму боці!','Цілься уважніше!'],kill:['Прямо в ціль.','Стріла знайшла шлях.'],skill:['Злива стріл!','Не сховаєшся!']},
 mage:{hit:['Моя магія сильніша!','Це було зайве.'],kill:['Попіл до попелу.','Енергія підкорилась.'],skill:['Сила стихій!','Відчуй міць!']},
 necro:{hit:['Смерть мене не забере.','Ти лише поповниш мою армію.'],kill:['Ще одна душа моя.','Повернись із могили… якщо зможеш.'],skill:['Повстаньте, мої слуги!','Межа життя стерта.']},
 zeus:{hit:['Грім не мовчить!','Ще й іскру отримаєш!'],kill:['Блискавка не промахується.','Згорів у розряді.'],skill:['Небо, вдар!','Грім і блискавка!']},
 earth:{hit:['Камінь не тріскає!','Земля тримає мене.'],kill:['Повернись у землю.','Похований.'],skill:['Земле, повстань!','Ґрунт розступиться!']},
 air:{hit:['Вітер підхопить!','Мене не спіймати.'],kill:['Розвіяний.','Буря забрала ще одного.'],skill:['Вітре, неси!','Смерч іде!']},
 matter:{hit:['Маса не має значення.','Матерія скоряється мені.'],kill:['Розклався на атоми.','Гравітація не прощає.'],skill:['Розпадися!','Тяжій до мене!']},
 sword2:{hit:['Сталь витримає!','Ще один шрам.'],kill:['Один удар — і край.','Клинок не тупиться.'],skill:['Під мій меч!','Розрубаю!']},
 exile:{hit:['Біль лише розпалює!','Ланцюги не рвуться.'],kill:['Ланцюг знайшов тебе.','Ще один на гачку.'],skill:['Вогонь і сталь!','Підтягну ближче!']},
 mech:{hit:['Броня тримає!','Треба підтягнути болти.'],kill:['Ціль ліквідовано.','Ще одна поломка — твоя.'],skill:['Турель, вогонь!','Ракети пішли!']},
 vamp:{hit:['Кров за кров.','Твій біль — мій бенкет.'],kill:['Смачно.','Ще трохи крові.'],skill:['Кажани, до мене!','Голод кличе!']},
 wolf:{hit:['Звір не відступає!','Ти розлютив зграю.'],kill:['Здобич моя.','Зграя сита.'],skill:['Звір прокидається!','На полювання!']}
};
/* lines for the partner in a game for two (said when you play together) */
const REL={
 tank:{assassin:'Не лізь поперед щита, тінь.',archer:'Тримайся позаду, я прикрию.',mage:'Твоя магія, моя оборона.'},
 assassin:{tank:'Не думай, що я ховаюсь за тобою.',mage:'Підпали їм шлях — я доріжу.',necro:'Твої мерці шумлять більше за мене.'},
 archer:{tank:'Гарний щит. Не закривай мені огляд.',assassin:'Я бачу твої трюки ще до того, як ти зник.',mage:'Ти грієш повітря, я влучаю.'},
 mage:{tank:'Тримай їх, поки я готую закляття.',archer:'Твоя точність — майже магія.',necro:'Не чіпай моїх експериментів.'},
 necro:{tank:'Навіть смерть не проб\'є твою броню?',assassin:'Ти швидкий. Душа — ні.',mage:'Ми обидва граємось із забороненим.'}
};
let ukVoice,voiceLast=0,banterT=0;
const findVoice=()=>{if(!('speechSynthesis'in window))return null;if(ukVoice!==undefined&&ukVoice)return ukVoice;
  const v=speechSynthesis.getVoices();ukVoice=v.find(x=>/^uk/i.test(x.lang))||null;return ukVoice};
if('speechSynthesis'in window)speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',()=>{ukVoice=undefined;findVoice()});
const inPlay=()=>P&&S.running&&!S.paused&&!S.shop&&!S.over&&!S.lock&&!P.dead;
function say(line){if(!line||muted||(PREFS.voice!=null&&PREFS.voice<=0))return;const v=findVoice();if(!v)return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(line);u.voice=v;u.lang=v.lang;u.rate=.96;u.pitch=.88;u.volume=Math.min(1,PREFS.voice==null?.85:PREFS.voice);speechSynthesis.speak(u)}catch(e){}}
function voice(kind,ch){if(!inPlay()||performance.now()-voiceLast<9000||Math.random()>ch)return;const a=VOICE_LINES[P.cls];if(!a)return;
  const arr=a[kind]||a.hit;voiceLast=performance.now();say(arr[Math.floor(Math.random()*arr.length)])}
addEventListener('keydown',e=>{if(e.repeat||typeof BIND==='undefined')return;if([BIND.s0,BIND.s1,BIND.s2,BIND.s3].includes(e.code))voice('skill',.5)});
setInterval(()=>{if(!inPlay()||!S.coop||typeof COOP==='undefined'||!COOP.ghost||performance.now()-banterT<26000)return;
  const line=(REL[P.cls]||{})[COOP.ghost.cls];if(!line)return;banterT=performance.now();if(typeof callout==='function')callout(P,line,{col:'#e8c987'});say(line)},9000);
{const _hm=hurtMob;hurtMob=function(m,d,o){const alive=m&&!m.dead;const out=_hm(m,d,o);if(alive&&m.dead&&!(m.def&&m.def.prop))voice('kill',.3);return out}}
{const _hp=hurtPlayer;hurtPlayer=function(d,o){const hp=P&&P.hp;const out=_hp(d,o);if(P&&hp!=null&&P.hp<hp)voice('hit',.3);return out}}

/* ---------- relics: one of a kind, priced like the best recipes ---------- */
Object.assign(ICO,{
 starstaff:'<path d="M5 22L15 7" stroke="#9b6b42" stroke-width="2.5"/><path d="M15 2l2.2 4.1 4.5.7-3.3 3.2.8 4.5-4.2-2.1-4 2.1.8-4.5-3.3-3.2 4.5-.7z" fill="#9cecff" stroke="#e9ffff"/>',
 voidscythe:'<path d="M4 23L13 5" stroke="#8b6a48" stroke-width="2.5"/><path d="M13 5C17-1 24 1 23 7c-3-2-6-1-9 2 2-4 1-6-1-4z" fill="#c17aff" stroke="#f0d7ff"/><circle cx="13" cy="5" r="2" fill="#fff"/>',
 sunseal:'<circle cx="12" cy="12" r="8" fill="#e2a53c" stroke="#fff0a0"/><circle cx="12" cy="12" r="4" fill="#fff0b2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M20 4l-3 3M7 17l-3 3" stroke="#ffd76a" stroke-width="1.5"/>'
});
const relics={
 astral:{n:'Астральний посох',p:2200,s:{skill:.3,spell:.2,mcrit:.12,mp:220,mpr:2},c:'#79dfff',ico:'starstaff',big:1,relic:1},
 voidscythe:{n:'Коса порожнечі',p:2300,s:{dmg:30,amp:.1,crit:.12,cdr:.08},c:'#c17aff',ico:'voidscythe',big:1,relic:1},
 sunseal:{n:'Печатка світанку',p:1800,s:{hp:520,hpr:5,armor:8,amp:.05},c:'#ffc65b',ico:'sunseal',big:1,relic:1}
};
Object.assign(ITEM,relics);
const relicWrap=document.createElement('div');relicWrap.id='relicShop';relicWrap.innerHTML=`<div class="rs-panel"><div class="rs-head"><div><h2>Таємний торговець</h2><div class="rs-note">«Тут золото має іншу ціну…»</div></div><div><span class="rs-gold" id="rsGold">● 0</span> <button class="rs-close" id="rsClose">Закрити (E)</button></div></div><div class="rs-grid" id="rsGrid"></div><p class="rs-note" id="rsMsg">Реліквії Безодні. Кожна — єдина у своєму роді.</p></div>`;
document.body.appendChild(relicWrap);
const $r=id=>document.getElementById(id);
function renderRelics(){$r('rsGold').textContent='● '+S.gold;
  $r('rsGrid').innerHTML=Object.keys(relics).map(id=>{const it=ITEM[id],own=P.items.includes(id);
    return `<button class="rs-item${own?' own':S.gold<it.p?' poor':''}" data-relic="${id}">${svgIco(it.ico,it.c,48,1)}<span><b>${it.n}</b><small>${statLine(it)}</small><em>${own?'Уже твоя':'● '+it.p}</em></span></button>`}).join('')}
function openRelicShop(){if(!P)return;renderRelics();$r('rsMsg').textContent='Реліквії Безодні. Кожна — єдина у своєму роді.';relicWrap.classList.add('on');S.shop=true}
function closeRelicShop(){relicWrap.classList.remove('on');S.shop=false;last=performance.now()}
$r('rsClose').onclick=closeRelicShop;
relicWrap.addEventListener('click',e=>{const b=e.target.closest('[data-relic]');if(!b||!P)return;const id=b.dataset.relic,it=ITEM[id],msg=$r('rsMsg');
  if(P.items.includes(id)){msg.textContent='Ти вже володієш цією реліквією.';return}
  if(P.items.length>=6){msg.textContent='Інвентар повний (6 слотів). Продай щось у звичайного торговця.';return}
  if(S.gold<it.p){msg.textContent='Не вистачає золота.';return}
  S.gold-=it.p;P.items.push(id);SFX.buy();computeStats();updateHud();renderRelics();msg.textContent=it.n+' — тепер твоя.'});
/* the merchant in the hidden room sells relics; E and Esc close this window like the ordinary shop */
{const _os=openShop;openShop=function(){if(A&&A.secret)return openRelicShop();return _os()}}
{const _cs=closeShop;closeShop=function(){if(relicWrap.classList.contains('on')){closeRelicShop();return}return _cs()}}

/* ---------- the hidden bazaar: 22% after a stage boss, one room, then the usual merchant ---------- */
function enterSecret(){camReset();
  buildArea(25,14,'corridor','crystal');A.secret=true;P.x=-A.w/2+1.5;P.z=0;S.phase='corridor';A.mission=null;
  for(let i=0;i<5;i++){const x=-8+i*4,z=i%2?4.6:-4.6;const c=glow(cyl(0,.32,1.5,5),i%2?0xb070ff:0x70d8ff,x,groundY(x,z)+.75,z);c.rotation.y=i;world.add(c)}
  setStageTxt();setTheme('camp');setWeather('none');
  banner('Таємний прохід','Торговець реліквіями · підійди до нього і натисни E');
  later(()=>{if(S.running&&A&&A.secret&&!S.over&&P&&!P.dead&&!S.shop)openRelicShop()},900)}
window.enterSecret=enterSecret;
{const _na=nextArea;nextArea=function(){
  if(A&&A.secret){transition(enterCorridor);return}
  if(A&&A.kind==='boss'&&S.phase==='cleared'&&!S.duel&&Math.random()<.22){transition(()=>window.enterSecret());return}
  return _na()}}
{const _st=setStageTxt;setStageTxt=function(){_st();if(A&&A.secret)$('stageTxt').textContent='Етап '+S.stage+' · Прихований базар · Реліквії'}}
})();
