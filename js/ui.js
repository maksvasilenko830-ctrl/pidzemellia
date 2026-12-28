/* ===== UI: augments (sage), key bindings, portraits ===== */
const AUGS={
  tank:[['P','tank_p','Товста шкура','+400 макс. здоров’я, стаки реактивної броні тримаються 25 с'],
    ['Z','tank_z','Буревій щита','Крутілка робить 4 оберти замість 3 і б’є ширше (радіус 5.2)'],
    ['X','tank_x','Потрійний ривок','Ривок щитом має 3 заряди'],
    ['C','tank_c','Дзеркальна стіна','Залізна стіна повертає у 2.5 раза більший відсоток удару і на 50% більше урону від сили танка'],
    ['V','tank_v','Два удари','Удар щитом має 2 заряди і б’є на 50% сильніше']],
  assassin:[['P','assassin_p','Град кинджалів','+2 кинджали, летять навіть коли стоїш, і на 3 с частіше'],
    ['Z','assassin_z','Бумеранг','Великий кинджал б’є на 50% сильніше і повертається, вдаряючи вдруге'],
    ['X','assassin_x','Удар з тіні','Після Кроку в тінь 4 атаки — гарантовані крити, і ти швидший 3 с'],
    ['C','assassin_c','Шал крові','Кривава лють триває 12 с і дає +25% швидкості руху'],
    ['V','assassin_v','Вир клинків','Буря клинків триває 7 с і затягує ворогів до тебе']],
  archer:[['P','archer_p','Око сокола','Шанс мультипострілу ×2'],
    ['Z','archer_z','Шквальний залп','Залп випускає 15 стріл замість 7'],
    ['X','archer_x','Вибухова стріла','Пробивна стріла вибухає наприкінці на 400% урону'],
    ['C','archer_c','Невловима','Танець вітру триває на 2 с довше'],
    ['V','archer_v','Нескінченний шквал','Шквал стріл триває 7 с замість 4']],
  mage:[['P','mage_p','Потік життя','Потік мани (F) також лікує 35% здоров’я'],
    ['Z','mage_z','Касетна граната','Граната розлітається ще на 5 вибухів'],
    ['X','mage_x','Промінь руйнування','Промінь довший (16), б’є на 40% сильніше і сповільнює'],
    ['C','mage_c','Пекельний подих','Вогняний подих б’є далі (12 м), а земля під ним горить'],
    ['V','mage_v','Метеорний шторм','Під час Вознесіння метеори падають у 3.5 раза частіше']],
  necro:[['P','necro_p','Подвійні жнива','Шанс воскресити вбитого ворога ×2'],
    ['Z','necro_z','Легіон','Армія отримує +2 мечники і живе 40 с замість 25'],
    ['X','necro_x','Коло відродження','Коло темряви більше (радіус 9) і лікує юнітів у ньому на 3% HP щосекунди'],
    ['C','necro_c','Святий дух','Цілителі лікують і тебе — 3% HP кожні 1.5 с'],
    ['V','necro_v','Древній дракон','Кістяний дракон живе 32 с, а його полум’я підпалює землю']]
};
function nearSage(){return A&&A.sage&&Math.hypot(P.x-A.sage.position.x,P.z-A.sage.position.z)<3.2}
function openAug(){
  S.shop=true;const list=AUGS[P.cls];
  $('augList').innerHTML=list.map(([k,id,n,d])=>{const slot=k==='P'?P.c.passive.n:P.c.sk['ZXCV'.indexOf(k)].n;
    return `<button class="aug${P.aug===id?' sel':''}" data-aug="${id}" ${P.aug&&P.aug!==id?'disabled':''}><small>${k==='P'?'Пасивка':'Скіл '+keyLabel(BIND['s'+'ZXCV'.indexOf(k)])}: ${slot}</small><b>${n}</b><span>${d}</span></button>`}).join('');
  $('augNote').textContent=P.aug?'Примочку вже обрано.':'Обери одну примочку. Її не можна буде змінити.';
  $('augScr').classList.add('on');
}
function closeAug(){S.shop=false;$('augScr').classList.remove('on');last=performance.now()}
$('augList').addEventListener('click',e=>{const b=e.target.closest('[data-aug]');if(!b||P.aug)return;P.aug=b.dataset.aug;
  if(hasAug('tank_x'))P.chg[2]={n:3,max:3};if(hasAug('tank_v'))P.chg[4]={n:2,max:2};
  computeStats();SFX.cap();const a=AUGS[P.cls].find(x=>x[1]===P.aug);banner('Примочка: '+a[2],a[3]);closeAug()});
$('augClose').onclick=closeAug;

/* ---------- key bindings ---------- */
const PRESETS={zxcv:{s0:'KeyZ',s1:'KeyX',s2:'KeyC',s3:'KeyV',pas:'KeyF'},num:{s0:'Digit1',s1:'Digit2',s2:'Digit3',s3:'Digit4',pas:'Digit5'}};
let BIND=Object.assign({},PRESETS.zxcv);
try{const b=JSON.parse(localStorage.getItem('dng_bind')||'null');if(b&&b.s0)BIND=b}catch(e){}
const RESERVED=['KeyW','KeyA','KeyS','KeyD','KeyE','KeyM','Escape','ShiftLeft','ShiftRight','ControlLeft','ControlRight'];
function keyLabel(code){if(!code)return'?';if(code.startsWith('Key'))return code.slice(3);if(code.startsWith('Digit'))return code.slice(5);if(code.startsWith('Numpad'))return'Num'+code.slice(6);
  return {Space:'Пробіл',Backquote:'`',Tab:'Tab',KeyQ:'Q',KeyR:'R',KeyT:'T',ControlLeft:'Ctrl',AltLeft:'Alt'}[code]||code}
const BIND_NAMES=[['s0','Скіл 1'],['s1','Скіл 2'],['s2','Скіл 3'],['s3','Ульта'],['pas','Пасивка (у мага — Потік мани)']];
let rebinding=null;
let renderSettings=function(){
  const pr=JSON.stringify(BIND)===JSON.stringify(PRESETS.zxcv)?'zxcv':JSON.stringify(BIND)===JSON.stringify(PRESETS.num)?'num':'custom';
  $('presetZ').classList.toggle('sel',pr==='zxcv');$('presetN').classList.toggle('sel',pr==='num');
  $('bindList').innerHTML=BIND_NAMES.map(([k,n])=>`<div class="bindRow"><span>${n}</span><button data-bind="${k}" class="${rebinding===k?'wait':''}">${rebinding===k?'Натисни клавішу…':keyLabel(BIND[k])}</button></div>`).join('');
  $('muteChk').checked=muted;
};
function saveBind(){try{localStorage.setItem('dng_bind',JSON.stringify(BIND))}catch(e){}if(P)refreshSlotKeys()}
function openSettings(){renderSettings();$('setScr').classList.add('on');S.settings=true}
function closeSettings(){rebinding=null;$('setScr').classList.remove('on');S.settings=false;last=performance.now()}
$('presetZ').onclick=()=>{BIND=Object.assign({},PRESETS.zxcv);saveBind();renderSettings()};
$('presetN').onclick=()=>{BIND=Object.assign({},PRESETS.num);saveBind();renderSettings()};
$('bindList').addEventListener('click',e=>{const b=e.target.closest('[data-bind]');if(!b)return;rebinding=b.dataset.bind;renderSettings()});
$('muteChk').onchange=e=>{muted=e.target.checked};
$('setClose').onclick=closeSettings;
['menuSet','pauseSet','hudSet'].forEach(id=>$(id).onclick=openSettings);
addEventListener('keydown',e=>{
  if(!rebinding)return;e.preventDefault();e.stopImmediatePropagation();
  if(e.code==='Escape'){rebinding=null;renderSettings();return}
  if(RESERVED.includes(e.code)){$('bindWarn').textContent='Клавіша '+keyLabel(e.code)+' зайнята (рух, взаємодія або меню)';return}
  for(const k in BIND)if(BIND[k]===e.code&&k!==rebinding)BIND[k]=BIND[rebinding];
  BIND[rebinding]=e.code;rebinding=null;$('bindWarn').textContent='';saveBind();renderSettings();
},true);
function refreshSlotKeys(){const keys=[BIND.pas,BIND.s0,BIND.s1,BIND.s2,BIND.s3];for(let i=0;i<5;i++){const el=$('sk'+i);if(!el)continue;
  el.querySelector('.k').textContent=i===0&&P.cls!=='mage'?'П':keyLabel(keys[i])}}

/* ---------- portraits (rendered from the 3D models) ---------- */
const PORTRAITS={};
function renderPortraits(){
  for(const k of Object.keys(CLASSES)) PORTRAITS[k]=`assets/${k}.webp`;
}
addEventListener('keydown',e=>{if(S.settings&&!rebinding&&e.code==='Escape'&&!S.running)closeSettings()});

/* ---------- title / menus / settings extras ---------- */
function showScr(id,on){$(id).classList.toggle('on',on)}
$('tPlay').onclick=()=>{window.QUICK=null;window.DRAGON_MODEL='classic';$('menuMode').textContent='';initAudio();setTheme('menu');showScr('title',false);showScr('menu',true)};
$('tBoss').onclick=()=>{window.DRAGON_MODEL='classic';window.QUICK='dragon';$('menuMode').textContent='Тестовий бій з драконом: максимальний рівень, усі скіли, з типовими предметами кінця забігу';initAudio();setTheme('menu');showScr('title',false);showScr('menu',true)};
$('tSet').onclick=()=>{initAudio();openSettings()};
$('tHelp').onclick=()=>showScr('help',true);
$('helpClose').onclick=()=>showScr('help',false);
$('menuBack').onclick=()=>{window.QUICK=null;showScr('menu',false);showScr('title',true)};
function applyQuality(){const low=PREFS.quality==='low';renderer.setPixelRatio(low?1:Math.min(devicePixelRatio,1.75));sun.castShadow=!low;resize()}
const _rs=renderSettings;
renderSettings=function(){_rs();$('cineChk').checked=PREFS.cine!==false;$('aimChk').checked=PREFS.aimCast!==false;$('volMus').value=PREFS.music;$('volSfx').value=PREFS.sfx;$('qHigh').classList.toggle('sel',PREFS.quality!=='low');$('qLow').classList.toggle('sel',PREFS.quality==='low')};
$('volMus').oninput=e=>{PREFS.music=+e.target.value;applyVolumes();savePrefs()};
$('volSfx').oninput=e=>{PREFS.sfx=+e.target.value;applyVolumes();savePrefs()};
$('muteChk').onchange=e=>{muted=e.target.checked;applyVolumes()};
$('qHigh').onclick=()=>{PREFS.quality='high';savePrefs();applyQuality();renderSettings()};
$('qLow').onclick=()=>{PREFS.quality='low';savePrefs();applyQuality();renderSettings()};
$('aimChk').onchange=e=>{PREFS.aimCast=e.target.checked;savePrefs()};
$('cineChk').onchange=e=>{PREFS.cine=e.target.checked;savePrefs();if(!PREFS.cine&&typeof camReset==='function')camReset()};
applyQuality();

/* ---------- fullscreen ---------- */
function toggleFull(){const d=document;try{if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}else{const el=d.documentElement;const p=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(p&&p.catch)p.catch(()=>banner('Повний екран недоступний тут','Відкрий гру за посиланням в окремій вкладці або натисни F11'))}}catch(e){banner('Повний екран недоступний тут','Відкрий гру за посиланням в окремій вкладці або натисни F11')}}
['tFull','hudFull'].forEach(id=>{const b=$(id);if(b)b.onclick=toggleFull});
document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;['tFull','hudFull'].forEach(id=>{const b=$(id);if(b)b.textContent=on?'Вийти з повного екрана':'На весь екран'});setTimeout(resize,50)});

$('tBoss2').onclick=()=>{window.DRAGON_MODEL='overhaul';window.QUICK='dragon';$('menuMode').textContent='Тест: дракон з твого архіву (Ice Dragon Overhaul) · максимальний рівень, з типовими предметами кінця забігу';initAudio();setTheme('menu');showScr('title',false);showScr('menu',true)};
