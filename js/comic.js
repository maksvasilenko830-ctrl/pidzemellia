/* =====================================================================
   КОМИКС-СЦЕНЫ (2.7): три кадра перед боссом — босс, герой, ответ босса.
   Показываются в одиночном забеге один раз за круг на босса; игра на это время стоит.
   Клик / Пробел — дальше, Esc — пропустить. В кооперативе, дуэли и тренировке не показываются.
   Любую сцену можно пересмотреть в Кодексе за любого героя. Отключаются в настройках.
   ===================================================================== */
const CM={on:false,seen:{},q:null};
const CM_HERO={
  tank:'За моим щитом никто не умрёт. И ты меня не сдвинешь.',sword2:'Сколько бы за тебя ни давали — мне платят больше.',
  earth:'Гора поёт. Сегодня — о тебе.',wolf:'Чую... Не тот зверь. Но и ты сойдёшь.',assassin:'Меня нет. Поэтому ты меня и не увидишь.',
  archer:'Привык быть охотником? Давай поменяемся.',air:'Не стой на месте. Мне нельзя — а тебе уже незачем.',exile:'Слышишь цепи? Это звон по тебе.',
  vamp:'Твоя кровь... старая. Люблю старое вино.',mage:'Темновато у тебя. Сейчас посветлеет.',necro:'Не волнуйся, после смерти тоже есть работа. Я тебе найду.',
  zeus:'Небо достанет и сюда. Смотри вверх.',matter:'Интересно. Посмотрим, из чего ты сшит.',mech:'Разберу. Соберу. Может, даже лучше.'};
const CM_BOSS={
  treant:{a:'Тише... Ты топчешь мой сон.',c:'Тогда останься в нём навсегда.'},
  scorpion:{a:'Шшш... По песку над храмом не ходят.',c:'Жрецы велели стеречь. Жрецы велели есть.'},
  bear3:{a:'Ррр... Тепло. Ты тёплый.',c:'Наш! — Нет, мой! — Ррраздерём пополам!'},
  hydra:{a:'Ещё одна дочь вернулась? Нет... ты пахнешь Верхним миром.',c:'Болото голодно, дитя. Ложись.'},
  ashlord:{a:'Пришёл за Сердцем? Встань в очередь — за мной.',c:'Пепел королей ляжет на твой пепел.',h:{earth:['Сердце не твоё, демон. Оно принадлежит земле.','Сердце принадлежит огню, каменотёс!']}},
  archon:{a:'Ты носишь осколок мира. Я заберу его. Вместе с тобой.',c:'Мир будет собран. Ты — лишь недостающая грань.',h:{matter:['Ты собираешь осколки. Я в них заглядываю.','Тогда ты знаешь: целым мир был красивее.']}},
  leviathan:{a:'Ты не молишься. Здесь все молятся.',c:'Под водой и ты запоёшь мне гимн.'},
  archangel:{a:'Ты поднялся к руинам. Значит, и ты виноват.',c:'Город пал. Ты — следующий.',h:{zeus:['Узнаёшь, Архангел? Ты меня сбросил. Я пришёл вернуть должок.','Изгнанник смеет поднять руку на суд?'],air:['Ты держал город. Я помню. Почему ты его отпустил?','...Я не смог. Прости меня, дитя ветра.']}},
  deadking:{a:'Живой в моём королевстве? Как невежливо.',c:'Не бойся. Умрёшь — останешься у меня на службе.',h:{necro:['Твои солдаты сами ко мне просятся, Король.','Вор! Ты крадёшь моих мёртвых!'],tank:['Мои ребята у тебя? Отпусти их.','Твоя застава пала, страж. Они теперь мои.']}},
  keeper:{a:'О! Гость! Сюда не заходят уже... впрочем, сколько раз я это говорил?',c:'Ты дрался с тем молчуном в Бездне, и он тебя отпустил? Скучный, как всегда. Я — нет.',h:{matter:['Я видел швы мира. Это ты их шьёшь?','Ох, умник. Шил не я. Хотя... кто знает?'],mech:['Твои шестерёнки скрипят. Давно не смазывал?','Я смазывал их тысячу раз. Это был один и тот же раз.']}},
  valdek:{a:'Добро пожаловать в мой дом. Кровь у порога можно не вытирать.',c:'Я подарю тебе вечность. Благодарить будешь потом.',h:{vamp:['Здравствуй, отец. Я пришёл за тем, что ты мне должен.','Сын! Ты всё-таки вернулся домой.'],wolf:['Твой род охотился на мой. Сегодня — наоборот.','Псина в моём доме? Вычешу шерсть с ковра.']}},
  sleeper:{a:'...ты... мне... снишься...',c:'...проснись... нет... спи... вечно...'},
  dragon:{a:'Я помню рассвет, малыш. Ты — нет.',c:'Мир уже мёртв. Я лишь закрою ему глаза.'},
  cardinal:{a:'Ещё одна душа у запертых дверей.',c:'Раз. Два. Три. Тьма.',h:{exile:['Орден стережёт не врата. Он стережёт тебя.','Рыцарь в цепях. Твой звон мне почти приятен.'],assassin:['Пустой круг. Твоя печать. Ты — заказчик.','У меня нет имени. У тебя тоже. Мы похожи.']}},
  firstgod:{a:'НА КОЛЕНИ! Перед тобой Первый Бог, творец всего сущего!',c:'Я... я сотворил этот мир! Я! А не он!',h:{earth:['Сердце горы у тебя в груди. Отдай.','Нет! Оно моё! Без него я... я никто!']}},
};
const cmKey=t=>t==='voidlord'?'cardinal':t;
const cmName=k=>(typeof RU_BOSS!=='undefined'&&RU_BOSS[k])||k;
const cmHeroName=k=>(typeof CLASSES!=='undefined'&&CLASSES[k]&&CLASSES[k].name)||k;
const cmBossImg=k=>'assets/bosses/'+k+'.jpg';
/* the heroes' anime frames: assets/anime/<hero>_<calm|angry|smile|sad|shock>.webp */
const CM_EMO={tank:'calm',sword2:'smile',earth:'calm',wolf:'angry',assassin:'calm',archer:'smile',air:'calm',exile:'angry',vamp:'calm',mage:'smile',necro:'calm',zeus:'smile',matter:'smile',mech:'smile'};
const CM_SPEC_EMO={archangel:{zeus:'angry',air:'sad'},deadking:{necro:'smile',tank:'angry'},valdek:{vamp:'calm',wolf:'angry'},firstgod:{earth:'angry'},ashlord:{earth:'angry'},cardinal:{exile:'angry',assassin:'angry'},keeper:{matter:'shock',mech:'smile'},archon:{matter:'smile'}};
const cmHeroImg=(k,emo)=>'assets/anime/'+k+'_'+(emo||CM_EMO[k]||'calm')+'.webp';
const cmEmo=(boss,hero)=>(CM_SPEC_EMO[boss]&&CM_SPEC_EMO[boss][hero])||CM_EMO[hero]||'calm';
function cmLines(boss,hero){const B=CM_BOSS[boss];if(!B)return null;const s=B.h&&B.h[hero];return [B.a,s?s[0]:(CM_HERO[hero]||'...'),s&&s[1]?s[1]:B.c]}
(function(){const st=document.createElement('style');st.textContent=`
#comicScr{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(6,4,8,.88);cursor:pointer;user-select:none}
#comicScr.on{display:flex}
#comicScr .cmTitle{position:absolute;top:4vh;left:0;right:0;text-align:center;font:800 clamp(26px,3.6vw,46px) 'Yeseva One',Cinzel,serif;color:#ffd98a;text-shadow:3px 3px 0 #1a0c04;letter-spacing:.02em;opacity:0;transform:translateY(-10px);transition:.5s}
#comicScr.on .cmTitle{opacity:1;transform:none}
#comicScr .cmStrip{display:flex;gap:1.2vw;width:min(1240px,94vw);height:min(62vh,560px);transform:rotate(-1deg)}
#comicScr .cmP{position:relative;flex:1;background:#120e10 center 22%/cover;border:4px solid #f0e4c8;box-shadow:6px 8px 0 #000;opacity:0;transform:scale(.9) translateY(20px);transition:opacity .35s,transform .45s cubic-bezier(.2,1.6,.4,1);overflow:hidden}
#comicScr .cmP:nth-child(1){clip-path:polygon(0 0,100% 0,92% 100%,0 100%)}#comicScr .cmP:nth-child(2){clip-path:polygon(8% 0,100% 0,92% 100%,0 100%);margin-left:-3vw}#comicScr .cmP:nth-child(3){clip-path:polygon(8% 0,100% 0,100% 100%,0 100%);margin-left:-3vw}
#comicScr .cmP.show{opacity:1;transform:none}
#comicScr .cmP::before{content:'';position:absolute;inset:0;background:repeating-radial-gradient(circle at 30% 30%,rgba(0,0,0,.18) 0 1px,transparent 1px 5px);mix-blend-mode:multiply}
#comicScr .cmP::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(0,0,0,.75))}
#comicScr .cmP.boss{background-size:auto 100%;background-repeat:no-repeat;background-color:#100c12}
#comicScr .cmP .bg{position:absolute;inset:-20px;background:inherit;background-size:cover;filter:blur(12px) brightness(.5);z-index:0}
#comicScr .cmP .fg{position:absolute;inset:0;background:center/contain no-repeat;z-index:0}
#comicScr .cmP.hero .fg{background-size:cover;background-position:center 20%}
#comicScr .cmB{position:absolute;left:12%;right:12%;bottom:7%;z-index:2;background:#fffaf0;color:#1a120c;border:3px solid #1a120c;border-radius:18px;padding:12px 16px;font:700 clamp(14px,1.35vw,19px)/1.35 Inter,sans-serif;box-shadow:4px 5px 0 #000;opacity:0;transform:scale(.6);transition:.3s .25s cubic-bezier(.2,1.8,.4,1)}
#comicScr .cmP.show .cmB{opacity:1;transform:none}
#comicScr .cmB::before{content:'';position:absolute;top:-16px;left:30%;border:9px solid transparent;border-bottom:16px solid #1a120c}
#comicScr .cmB::after{content:'';position:absolute;top:-10px;left:calc(30% + 3px);border:6px solid transparent;border-bottom:11px solid #fffaf0}
#comicScr .cmN{position:absolute;top:5%;left:10%;z-index:2;background:#1a120c;color:#ffd98a;border:2px solid #ffd98a;padding:3px 12px;font:800 clamp(12px,1.1vw,15px) Cinzel,serif;letter-spacing:.06em;text-transform:uppercase;transform:rotate(-3deg)}
#comicScr .cmP.angry .cmB{background:#ffe9c8;border-color:#5a0a0a;color:#3a0606;font-weight:800}
#comicScr .cmHint{position:absolute;bottom:3.5vh;left:0;right:0;text-align:center;color:#a8987c;font:600 13px Inter,sans-serif}
#comicScr .cmSkip{position:absolute;top:3vh;right:3vw;background:#2a1f1a;border:1px solid #6b5636;color:#e8d6b0;border-radius:8px;padding:7px 14px;font:600 13px Inter,sans-serif;cursor:pointer}
@media (max-width:700px){#comicScr .cmStrip{flex-direction:column;height:80vh}#comicScr .cmP{margin-left:0!important;clip-path:none!important}}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='comicScr';d.innerHTML='<div class="cmTitle" id="cmTitle"></div><div class="cmStrip" id="cmStrip"></div><button class="cmSkip" id="cmSkip">Пропустить</button><div class="cmHint">Клик или Пробел — дальше · Esc — пропустить</div>';document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target.id==='cmSkip'){cmClose();return}cmNext()});
  addEventListener('keydown',e=>{if(!CM.on)return;if(e.code==='Escape'){e.stopImmediatePropagation();e.preventDefault();cmClose()}else if(e.code==='Space'||e.code==='Enter'){e.stopImmediatePropagation();e.preventDefault();cmNext()}},true)})();
/* show: boss key, hero key, opt {onDone, title} */
function comicShow(boss,hero,opt){opt=opt||{};boss=cmKey(boss);const L=cmLines(boss,hero);if(!L)return false;
  const strip=document.getElementById('cmStrip'),bi=cmBossImg(boss),hi=cmHeroImg(hero,cmEmo(boss,hero)),bn=cmName(boss),hn=cmHeroName(hero);
  const panel=(cls,img,name,text)=>`<div class="cmP ${cls}"><div class="bg" style="background-image:url('${img}')"></div><div class="fg" style="background-image:url('${img}')"></div><div class="cmN">${name}</div><div class="cmB">${text}</div></div>`;
  const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  strip.innerHTML=panel('boss',bi,esc(bn),esc(L[0]))+panel('hero',hi,esc(hn),esc(L[1]))+panel('boss angry',bi,esc(bn),esc(L[2]));
  document.getElementById('cmTitle').textContent=opt.title||bn;
  CM.on=true;CM.step=0;CM.last=performance.now()+600;CM.done=opt.onDone||null;CM.t0=performance.now();document.getElementById('comicScr').classList.add('on');
  try{if(typeof SFX!=='undefined'&&SFX.ui)SFX.ui()}catch(e){}
  setTimeout(()=>cmReveal(0),250);clearInterval(CM.auto);CM.auto=setInterval(()=>{if(CM.on&&performance.now()-CM.last>5500)cmNext()},400);return true}
function cmReveal(i){const p=document.querySelectorAll('#cmStrip .cmP')[i];if(p)p.classList.add('show');CM.last=performance.now();
  try{if(typeof shake==='function'&&i===2&&CM.done)shake(.15)}catch(e){}}
function cmNext(){if(!CM.on)return;if(performance.now()-CM.last<280)return;CM.step++;if(CM.step>2){cmClose();return}cmReveal(CM.step)}
function cmClose(){if(!CM.on)return;CM.on=false;clearInterval(CM.auto);document.getElementById('comicScr').classList.remove('on');const f=CM.done;CM.done=null;if(typeof last!=='undefined')last=performance.now();if(f)try{f()}catch(e){console.warn('comic done',e)}}
/* the game stands while a scene is shown */
{const _up=update;update=function(dt){if(CM.on)return;return _up.apply(this,arguments)}}
{const _tm=toMenu;toMenu=function(){if(CM.on){CM.done=null;cmClose()}CM.seen={};return _tm.apply(this,arguments)}}
{const _sg=startGame;startGame=function(){CM.seen={};return _sg.apply(this,arguments)}}
function cmAllowed(){if(typeof PREFS!=='undefined'&&PREFS.comics===false)return false;if(!S||S.coop||S.duel||S.training)return false;const q=window.QUICK;return !q}
{const _sm=spawnMob;spawnMob=function(type){const m=_sm.apply(this,arguments);try{const k=cmKey(type);if(m&&m.def&&m.def.boss&&CM_BOSS[k]&&!CM.seen[k]&&cmAllowed()&&P&&P.cls){CM.seen[k]=1;setTimeout(()=>{if(S.running&&!m.dead)comicShow(k,P.cls)},60)}}catch(e){console.warn('comic',e)}return m}}
/* settings: a checkbox under the voice lines */
(function(){if(typeof PREFS==='undefined')return;if(PREFS.comics===undefined)PREFS.comics=true;const anchor=document.getElementById('cineChk');if(!anchor)return;const row=anchor.closest('label')||anchor.parentElement;if(!row||!row.parentElement)return;
  const l=document.createElement('label');l.className=row.className;l.style.cssText=row.style.cssText;l.innerHTML='<input type="checkbox" id="comicChk"> Комикс-сцены перед боссами';row.parentElement.insertBefore(l,row.nextSibling);
  const c=document.getElementById('comicChk');c.checked=PREFS.comics!==false;c.onchange=()=>{PREFS.comics=c.checked;if(typeof savePrefs==='function')savePrefs()}})();
/* the codex: replay any boss scene with any hero */
if(typeof cxShow==='function'){const _cs=cxShow;cxShow=function(id){_cs(id);try{const e=CX_ALL[id];if(!e||!e.boss||!cxOpen(e))return;const k=cmKey(e.boss);if(!CM_BOSS[k])return;
  const pg=document.getElementById('cxPage'),sub=pg.querySelector('.sub');if(!sub)return;const last=(profGet().last&&profGet().last.cls)||'tank';
  const box=document.createElement('div');box.style.cssText='display:flex;gap:8px;align-items:center;margin:-6px 0 18px;flex-wrap:wrap';
  box.innerHTML=`<button id="cxScene" style="background:#6b5232;border:1px solid #a8854e;color:#fff3d0;border-radius:8px;padding:7px 14px;font:700 13px Inter,sans-serif;cursor:pointer">▶ Сцена перед боем</button><span style="color:#9a8a70;font:13px Inter,sans-serif">за героя</span><select id="cxSceneHero" style="background:#21181a;color:#e8d6b0;border:1px solid #5a4632;border-radius:7px;padding:6px 8px;font:13px Inter,sans-serif">${Object.keys(CLASSES).map(h=>`<option value="${h}"${h===last?' selected':''}>${cmHeroName(h)}${CM_BOSS[k].h&&CM_BOSS[k].h[h]?' ★':''}</option>`).join('')}</select>`;
  sub.after(box);document.getElementById('cxScene').onclick=ev=>{ev.stopPropagation();comicShow(k,document.getElementById('cxSceneHero').value)};document.getElementById('cxSceneHero').onclick=ev=>ev.stopPropagation()}catch(err){console.warn('codex scene',err)}}}
