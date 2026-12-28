/* =====================================================================
   ХАБ КАК В ДОТЕ (2.6.1)
   · Верхняя панель вкладок: Главная · Герои · Тренировка · Профиль (+ Кодекс с 2.7), справа настройки.
   · Кнопка «ИГРАТЬ» справа внизу: всплывающее меню режимов (одиночная, вдвоём, арена 1×1, тренировка,
     быстрый старт последним героем).
   · Вкладка «Герои»: сетка по атрибутам (сила / ловкость / интеллект). Страница героя: биография,
     роли, сложность, характеристики, все навыки с описанием, маной и перезарядкой по уровням,
     реплики героя (если записаны), кнопки «Тренировка» и «Играть героем». Сам герой стоит на 3D-сцене
     меню, его можно крутить мышью.
   ===================================================================== */
const ATTR={str:{n:'Сила',c:'#e0553a'},agi:{n:'Ловкость',c:'#43c463'},int:{n:'Интеллект',c:'#4aa8ff'}};
const ATTR_ICO={
  str:'<svg viewBox="0 0 24 24"><path d="M7 21V11l-3-2 2-6 5 2 2-2 4 2-1 4 3 2-2 5-3 1v4z" fill="currentColor"/></svg>',
  agi:'<svg viewBox="0 0 24 24"><path d="M3 21L14 10M14 10l-1-5 8-2-2 8-5-1M6 14l4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  int:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="currentColor"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="2.5 2.5"/></svg>'};
const HERO_INFO={
  tank:{at:'str',cx:1,mel:1,tags:['Защитник','Контроль','Живучесть'],title:'Последний страж',
    bio:'Страж Сломанной заставы. Когда Кардинал запер врата Бездны, Танк держал строй, пока за его спиной не осталось ни одного живого солдата, — и поклялся, что больше никто не погибнет у него за щитом. Отступать он не умеет и учиться не собирается.'},
  sword2:{at:'str',cx:1,mel:1,tags:['Боец','Урон по площади','Оглушение'],title:'Проигравший судьбу',
    bio:'Наёмник с двуручным мечом выше себя ростом. Он проиграл в кости собственную судьбу незнакомцу в сером плаще и с тех пор отрабатывает долг в чужих войнах. Говорят, в Подземелье можно отыграться. Он пришёл проверить.'},
  earth:{at:'str',cx:2,mel:0,tags:['Контроль','Стены','Живучесть'],title:'Голос горы',
    bio:'Каменотёс, который однажды услышал, как поёт гора. Земля дала ему силу и попросила взамен одного — вернуть сердце, украденное из её глубин. Говорит мало, ходит медленно, а бьёт так, что дрожат пещеры.'},
  wolf:{at:'str',cx:2,mel:1,tags:['Боец','Превращение','Вампиризм'],title:'Проклятый луной',
    bio:'Охотник, которого укусил Лунный Зверь — Селена, так и не добитая его копьём. Днём он человек, но луна в Подземелье не заходит никогда. Он идёт по следу того, кто наложил проклятие, и с каждым залом запах всё ближе.'},
  assassin:{at:'agi',cx:2,mel:1,tags:['Убийца','Мобильность','Взрывной урон'],title:'Человек, которого нет',
    bio:'Гильдия стёрла его имя из всех книг — так здесь платят за проваленный заказ. Того, кого нет, не найти и не остановить. В Подземелье он идёт за заказчиком, который подписывал письма одной печатью — пустым кругом.'},
  archer:{at:'agi',cx:1,mel:0,tags:['Стрелок','Криты','Урон по цели'],title:'Охотница на охотников',
    bio:'Охотница с северной границы, что выслеживала зверей Подземелья за серебро. Однажды её наняли убить оборотня — и она не выстрелила, потому что увидела в глазах зверя человека. С тех пор она идёт за ним, а он так и не знает, бережёт она его или всё ещё охотится.'},
  air:{at:'agi',cx:3,mel:0,tags:['Скорость','Контроль','Уклонение'],title:'Последний ветер',
    bio:'Дитя летающих островов. Небесный город рухнул в тот миг, когда Кардинал впервые ударил в колокол, — и только она успела поймать поток. Ей нельзя стоять на месте: стоит остановиться, и ветер затихнет.'},
  exile:{at:'agi',cx:2,mel:1,tags:['Боец','Подтягивание','Огонь'],title:'Цепи правды',
    bio:'Бывший рыцарь Ордена Печати, закованный в цепи за правду о Кардинале. Снимать цепи он не стал: он заточил их в клинки и поджёг. Каждый звон его оружия напоминает Кардиналу колокол, который тот так любит.'},
  vamp:{at:'agi',cx:2,mel:1,tags:['Вампиризм','Мобильность','Живучесть'],title:'Граф без замка',
    bio:'Граф Вальдек отнял у него род, земли и имя, но не смог отнять жизнь — только сделал её вечной и голодной. До сих пор Вальдек зовёт его «сыном». Вампир пришёл за кровью Вальдека и не уйдёт, пока не допьёт её до последней капли.'},
  mage:{at:'int',cx:2,mel:0,tags:['Маг','Урон по площади','Огонь'],title:'Огонь с чувством юмора',
    bio:'Его выгнали из Огненной академии за то, что он сжёг экзаменационный зал вместе с экзаменом. Шутит, когда страшно, и поджигает, когда шутки кончаются. Уверен: любую тьму можно разогнать, если хорошо разжечь.'},
  necro:{at:'int',cx:3,mel:0,tags:['Призыватель','Армия','Поддержка'],title:'Друг Смерти',
    bio:'Мёртвые шепчут ему с детства — и с детства он им отвечает. Смерть приходила за ним уже столько раз, что они стали почти друзьями. Король Бессмертных считает его вором: некромант поднимает солдат, которых Король давно записал в своё войско.'},
  zeus:{at:'int',cx:1,mel:0,tags:['Маг','Цепной урон','Взрывной урон'],title:'Изгнанный с небес',
    bio:'Сын грозы, сброшенный с небес за то, что посмел перечить богам. Он спустился в Подземелье, чтобы доказать: небо достанет и до самой глубины. Громкий, самоуверенный и почти всегда правый.'},
  matter:{at:'int',cx:3,mel:0,tags:['Маг','Гравитация','Контроль'],title:'Тот, кто видит швы',
    bio:'Учёный, который заглянул в устройство мира и увидел швы. Между ладонями он держит чёрную дыру — осколок Пустоты, за которой заперся Кардинал. Он хочет понять законы мира, чтобы однажды их сломать, — и Изгнанник считает, что он доломает то, что ещё держится.'},
  mech:{at:'int',cx:3,mel:0,tags:['Призыв турелей','Ракеты','Мех'],title:'Против всякой магии',
    bio:'Верит только в то, что можно разобрать и собрать заново. Турели, мины и мех «Колосс» — ответ Механика на любое колдовство. В Подземелье он ищет Безумного Часовщика — мастера, которым боится однажды стать. А по ночам тайком чертит крыло для нового летающего города: говорить о чувствах он не умеет, поэтому говорит чертежами.'}};
const HT={k:null,sel:1,ry:0,drag:null,pop:false};
const HT_SCR_TOP=['title','heroesScr','heroPage','profScr','trainScr','modeScr'],HT_SCR_PLAY=['title','heroesScr','heroPage','profScr'];
const htHeroes=()=>Object.keys(CLASSES).filter(k=>HERO_INFO[k]);
const htName=k=>(typeof VOX_RU!=='undefined'&&VOX_RU[k])||CLASSES[k].name;

/* ---------- style ---------- */
(function(){const st=document.createElement('style');st.textContent=`
#dTop{position:fixed;left:0;right:0;top:0;height:54px;z-index:30;display:none;align-items:stretch;gap:4px;padding:0 10px 0 14px;
  background:linear-gradient(#120c16 0%,rgba(14,9,18,.94) 70%,rgba(14,9,18,.78));border-bottom:2px solid #0b0810;box-shadow:0 1px 0 rgba(255,200,120,.22),0 8px 24px rgba(0,0,0,.45)}
#dTop.on{display:flex}
#dTop .dLogo{display:flex;align-items:center;font:800 21px 'Yeseva One',Cinzel,serif;color:#ffd98a;letter-spacing:.5px;margin-right:18px;text-shadow:2px 2px 0 #1a0c04;white-space:nowrap}
#dTop .dTabs{display:flex;align-items:stretch;gap:2px;overflow-x:auto;scrollbar-width:none}
#dTop .dTab{position:relative;cursor:pointer;border:0;background:none;color:#cbb994;font:800 14px 'Trebuchet MS',Verdana,sans-serif;letter-spacing:.16em;padding:0 16px;white-space:nowrap;transition:color .15s,background .15s}
#dTop .dTab:hover{color:#fff;background:rgba(255,200,120,.06)}
#dTop .dTab.on{color:#ffe2a6;background:linear-gradient(transparent,rgba(255,180,80,.12))}
#dTop .dTab.on:after{content:'';position:absolute;left:10px;right:10px;bottom:-2px;height:3px;background:linear-gradient(90deg,transparent,#ffc860,transparent);box-shadow:0 0 12px #ffb040}
#dTop .dIcons{margin-left:auto;display:flex;align-items:center;gap:6px}
#dTop .dIcons button{width:36px;height:36px;display:grid;place-items:center;cursor:pointer;color:#d9c7a2;background:rgba(30,22,34,.8);border:1px solid #4a3a2a;border-radius:8px;font:700 15px Inter,sans-serif}
#dTop .dIcons button:hover{color:#fff;border-color:#c9a46a}#dTop .dIcons svg{width:19px;height:19px}
#dTop .dVer{font:12px Inter,sans-serif;color:#8a7a66;margin-right:6px;white-space:nowrap}
body.dhub #title.mmain,body.dhub #heroesScr,body.dhub #profScr,body.dhub #trainScr,body.dhub #modeScr,body.dhub #heroPage{padding-top:64px}
#title.mmain .mmNav,#title.mmain .mmFoot{display:none}
#title.mmain #mmLeft{width:min(430px,100%);gap:14px;height:calc(100vh - 64px);overflow:hidden}
#title.mmain #mmFeat{position:relative;left:auto;right:auto;bottom:auto;margin-top:auto;width:100%;flex:none}
@media (max-height:820px){#dMainCards .dNews{display:none}}@media (max-height:940px){#dMainCards .dLastC{display:none}}
.dCard{background:linear-gradient(160deg,rgba(26,18,30,.86),rgba(12,8,14,.88));border:2px solid #0b0810;box-shadow:inset 0 0 0 1px rgba(255,210,140,.22);padding:12px 14px;color:#eadcc0;font:500 13.5px/1.45 Inter,sans-serif;
  clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
.dCard small{display:block;font:700 11px Inter,sans-serif;letter-spacing:3px;text-transform:uppercase;color:#c9a46a;margin-bottom:5px}
.dCard b{color:#ffe2a6}.dCard .dLast{display:flex;gap:10px;align-items:center}.dCard .dLast img{width:46px;height:56px;object-fit:cover;border:2px solid #0b0810;border-radius:4px}
.dCard ul{margin:4px 0 0;padding-left:18px}.dCard li{margin:2px 0}
/* PLAY */
#dPlay{position:fixed;right:clamp(12px,2.4vw,34px);bottom:clamp(12px,3vh,30px);z-index:31;display:none;cursor:pointer;min-width:min(300px,46vw);padding:16px 34px 15px;
  font:900 clamp(22px,3.2vh,30px) 'Trebuchet MS',Verdana,sans-serif;letter-spacing:.22em;color:#fff3d6;text-shadow:0 2px 0 #4a0e04,0 0 18px rgba(255,140,60,.6);
  background:linear-gradient(#e25a24 0%,#b8361a 48%,#7a1c0c 100%);border:3px solid #0b0810;box-shadow:inset 0 0 0 2px rgba(255,214,140,.55),inset 0 -6px 14px rgba(0,0,0,.35),0 10px 30px rgba(0,0,0,.6),0 0 30px rgba(255,90,30,.25);
  clip-path:polygon(16px 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%,0 16px);overflow:hidden;transition:filter .15s,transform .15s}
#dPlay.on{display:block}#dPlay:hover{filter:brightness(1.15)}#dPlay:active{transform:scale(.985)}
#dPlay:before{content:'';position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.28),transparent);animation:dShine 3.2s ease-in-out infinite}
#dPlay.open{filter:brightness(1.1)}
@keyframes dShine{0%,55%{left:-60%}100%{left:130%}}
#dPlayPop{position:fixed;right:clamp(12px,2.4vw,34px);bottom:calc(clamp(12px,3vh,30px) + 82px);z-index:31;width:min(420px,calc(100vw - 24px));display:none;flex-direction:column;gap:6px;padding:12px;
  background:linear-gradient(170deg,rgba(28,19,32,.97),rgba(12,8,14,.97));border:2px solid #0b0810;box-shadow:inset 0 0 0 1px rgba(255,210,140,.28),0 18px 40px rgba(0,0,0,.6);
  clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px);animation:dPop .22s ease-out}
#dPlayPop.on{display:flex}@keyframes dPop{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
#dPlayPop h3{font:800 12px Inter,sans-serif;letter-spacing:3px;text-transform:uppercase;color:#c9a46a;margin:2px 4px 4px}
.dMode{display:grid;grid-template-columns:46px 1fr;gap:2px 12px;align-items:center;text-align:left;cursor:pointer;color:#f2e6cc;padding:9px 12px;border:1px solid #3a2c22;background:linear-gradient(100deg,#2c1e14,#1a120e);border-radius:8px;transition:transform .12s,border-color .12s,filter .12s}
.dMode:hover,.dMode:focus-visible{transform:translateX(-4px);border-color:#c9a46a;filter:brightness(1.15);outline:none}
.dMode i{grid-row:1/3;width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffcf7a,#b06a20 70%,#5a2c08);color:#1b0d03;box-shadow:0 0 0 2px #0b0810}
.dMode i svg{width:24px;height:24px}.dMode b{font:800 17px 'Yeseva One',Cinzel,serif}.dMode small{font:500 12px Inter,sans-serif;opacity:.72}
.dMode.quick{background:linear-gradient(100deg,#5a2a10,#2c160c)}.dMode.quick i{background:none;box-shadow:none;width:42px;height:50px;border-radius:4px;overflow:hidden}.dMode.quick i img{width:100%;height:100%;object-fit:cover}
/* heroes grid */
#heroesScr{justify-content:flex-start;background:radial-gradient(ellipse at 50% 30%,rgba(30,20,34,.86),rgba(8,6,10,.95))}
#heroesScr .hsWrap{width:min(1180px,100%);display:flex;flex-direction:column;gap:14px}
#heroesScr .hsHead{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap}
#heroesScr .hsHead h1{font:800 40px 'Yeseva One',Cinzel,serif;color:#ffd98a;text-shadow:3px 3px 0 #1a0c04;line-height:1}
#heroesScr .hsHead p{font:500 14px Inter,sans-serif;color:#cdbd9f;opacity:.85;margin-bottom:4px}
.hsFilt{margin-left:auto;display:flex;gap:6px}.hsFilt button{cursor:pointer;display:flex;align-items:center;gap:6px;font:700 13px Inter,sans-serif;color:#e2d2b0;background:#1e1622;border:1px solid #4a3a2a;border-radius:20px;padding:6px 12px}
.hsFilt button svg{width:16px;height:16px}.hsFilt button.on{border-color:#ffc860;color:#fff;background:#33241a}
.hsGroup h2{display:flex;align-items:center;gap:8px;font:800 15px 'Trebuchet MS',Verdana,sans-serif;letter-spacing:.2em;text-transform:uppercase;margin:4px 0 8px;color:var(--ac)}
.hsGroup h2 svg{width:22px;height:22px}.hsGroup h2:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,var(--ac),transparent);opacity:.45}
.hsGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.hsCard{position:relative;cursor:pointer;padding:0;border:2px solid #0b0810;background:#140f18;overflow:hidden;aspect-ratio:4/5;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,210,140,.18),0 8px 18px rgba(0,0,0,.4);transition:transform .15s,box-shadow .15s}
.hsCard img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .3s,filter .3s;filter:saturate(.92)}
.hsCard:hover,.hsCard:focus-visible{transform:translateY(-4px);box-shadow:inset 0 0 0 2px var(--hc),0 12px 26px rgba(0,0,0,.55),0 0 22px color-mix(in srgb,var(--hc) 45%,transparent);outline:none}
.hsCard:hover img{transform:scale(1.06);filter:saturate(1.1)}
.hsCard .nm{position:absolute;left:0;right:0;bottom:0;padding:22px 10px 8px;text-align:left;background:linear-gradient(transparent,rgba(6,4,8,.92) 55%)}
.hsCard .nm b{display:block;font:800 18px 'Yeseva One',Cinzel,serif;text-shadow:2px 2px 0 #000}.hsCard .nm small{font:600 11.5px Inter,sans-serif;color:#d8c8a8;opacity:.85}
.hsCard .at{position:absolute;top:6px;left:6px;width:24px;height:24px;color:var(--ac);filter:drop-shadow(0 1px 2px #000)}.hsCard .at svg{width:100%;height:100%}
.hsCard .vo{position:absolute;top:6px;right:6px;font:700 10px Inter,sans-serif;background:rgba(10,6,12,.75);border:1px solid #c9a46a;color:#ffe2a6;border-radius:10px;padding:2px 6px}
/* hero page */
#heroPage{background:radial-gradient(ellipse 30% 62% at 53% 56%,rgba(8,6,10,0) 45%,rgba(8,6,10,.42) 100%),linear-gradient(90deg,rgba(8,6,10,.94) 0%,rgba(8,6,10,.78) 30%,rgba(8,6,10,.3) 44%,rgba(8,6,10,.3) 64%,rgba(8,6,10,.8) 76%,rgba(8,6,10,.94) 100%);
  display:none;align-items:stretch;justify-content:stretch;flex-direction:row;gap:0;padding-left:0;padding-right:0;padding-bottom:0;overflow:hidden}
#heroPage.on{display:flex}
#heroPage .hpL{width:min(440px,38vw);padding:14px clamp(14px,2.4vw,34px) 14px;display:flex;flex-direction:column;gap:10px;overflow:auto;z-index:2}
#heroPage .hpStage{flex:1;position:relative;cursor:grab;touch-action:none}#heroPage .hpStage.drag{cursor:grabbing}
#heroPage .hpStage .hint{position:absolute;left:50%;top:10px;transform:translateX(-50%);font:600 12px Inter,sans-serif;color:#d8c8a8;opacity:.55;white-space:nowrap}
#heroPage .hpNav{position:absolute;top:44%;width:44px;height:64px;cursor:pointer;color:#ffe2a6;background:rgba(14,9,18,.7);border:2px solid #0b0810;font:800 26px Inter,sans-serif;box-shadow:inset 0 0 0 1px rgba(255,210,140,.3)}
#heroPage .hpNav:hover{background:rgba(60,36,20,.85)}#heroPage .hpPrev{left:6px;clip-path:polygon(30% 0,100% 0,100% 100%,30% 100%,0 50%)}#heroPage .hpNext{right:6px;clip-path:polygon(0 0,70% 0,100% 50%,70% 100%,0 100%)}
#heroPage .hpR{width:min(360px,30vw);padding:14px clamp(14px,2vw,28px) 120px;display:flex;flex-direction:column;gap:10px;overflow:auto;z-index:2}
.hpBack{align-self:flex-start;cursor:pointer;font:700 13px Inter,sans-serif;color:#e2d2b0;background:#1e1622;border:1px solid #4a3a2a;border-radius:20px;padding:6px 14px}.hpBack:hover{border-color:#c9a46a;color:#fff}
.hpAttr{display:flex;align-items:center;gap:8px;font:800 12px 'Trebuchet MS',Verdana,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--ac)}.hpAttr svg{width:22px;height:22px}
.hpName{font:800 clamp(38px,6vh,60px)/1 'Yeseva One',Cinzel,serif;color:#fff;text-shadow:3px 3px 0 #000,0 0 30px color-mix(in srgb,var(--hc) 45%,transparent)}
.hpTitle{font:600 italic 16px Georgia,serif;color:var(--hc);filter:brightness(1.35);margin-top:-4px}
.hpTags{display:flex;flex-wrap:wrap;gap:6px}.hpTags span{font:700 11.5px Inter,sans-serif;color:#eadcc0;background:rgba(40,28,22,.85);border:1px solid #5a4636;border-radius:4px;padding:3px 8px}
.hpMeta{display:flex;gap:14px;font:600 12.5px Inter,sans-serif;color:#cdbd9f;align-items:center}.hpMeta .cx i{display:inline-block;width:10px;height:10px;transform:rotate(45deg);margin-left:4px;background:#3a2e40;border:1px solid #6a5a70}.hpMeta .cx i.on{background:#ffc860;border-color:#ffe2a6}
.hpBio{font:500 14.5px/1.6 Georgia,serif;color:#e8dcc6}
.hpBtns{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.hpBtns button{flex:1;min-width:150px;cursor:pointer;font:800 14px 'Trebuchet MS',Verdana,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:12px 14px;border:2px solid #0b0810;color:#1b0d03;background:linear-gradient(#ffd27a,#c27a26);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35);clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)}
.hpBtns button.alt{background:linear-gradient(#5a4a6a,#3a2e46);color:#efe4ff}.hpBtns button:hover{filter:brightness(1.12)}
.hpSkills{display:flex;gap:8px;flex-wrap:wrap}
.hpSk{position:relative;width:58px;height:58px;cursor:pointer;padding:0;border:2px solid #0b0810;color:#fff;background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--hc) 70%,#fff 0%),#140c16 78%);box-shadow:inset 0 0 0 1px rgba(255,220,160,.35),0 4px 10px rgba(0,0,0,.5);transition:transform .12s}
.hpSk img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.hpSk.pas img{border-radius:50%}.hpSk svg{width:34px;height:34px;fill:currentColor;filter:drop-shadow(0 2px 2px rgba(0,0,0,.7))}.hpSk .k{position:absolute;left:3px;top:2px;font:800 11px Inter,sans-serif;color:#ffe2a6;text-shadow:0 1px 2px #000}
.hpSk.ult{border-color:#3a2008;box-shadow:inset 0 0 0 2px #ffc860,0 0 14px rgba(255,190,80,.45)}.hpSk.pas{border-radius:50%}
.hpSk:hover{transform:translateY(-2px)}.hpSk.on{outline:3px solid #ffe2a6;outline-offset:1px}
.hpSkCard{background:linear-gradient(160deg,rgba(26,18,30,.92),rgba(12,8,14,.92));border:2px solid #0b0810;box-shadow:inset 0 0 0 1px rgba(255,210,140,.24);padding:12px 14px;color:#eadcc0;min-height:150px}
.hpSkCard h3{font:800 20px 'Yeseva One',Cinzel,serif;color:#ffe2a6;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.hpSkCard h3 em{font:800 11px Inter,sans-serif;font-style:normal;letter-spacing:.12em;text-transform:uppercase;color:#1b0d03;background:#c9a46a;padding:2px 6px;border-radius:3px}
.hpSkCard h3 em.u{background:#ffc860}.hpSkCard p{font:500 14px/1.5 Inter,sans-serif;margin:6px 0 8px}
.hpSkCard table{border-collapse:collapse;font:600 12.5px Inter,sans-serif}.hpSkCard td{padding:2px 10px 2px 0;color:#cdbd9f}.hpSkCard td b{color:#9fd0ff}.hpSkCard td i{font-style:normal;color:#ffd27a}
.hpStats{display:grid;grid-template-columns:1fr auto;gap:5px 10px;font:600 13.5px Inter,sans-serif;color:#d8c8a8}.hpStats b{color:#fff;text-align:right}
.hpStats .bar{grid-column:1/3;height:5px;background:#241a28;border-radius:3px;overflow:hidden;margin:-2px 0 2px}.hpStats .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--hc),#fff6)}
.hpH{font:800 12px Inter,sans-serif;letter-spacing:3px;text-transform:uppercase;color:#c9a46a;margin-top:6px}
.vxPlay{display:grid;grid-template-columns:28px 1fr;gap:8px;align-items:center;text-align:left;cursor:pointer;width:100%;padding:6px 8px;color:#eadcc0;background:rgba(30,22,34,.75);border:1px solid #3a2c22;border-radius:6px;font:500 italic 13px/1.35 Georgia,serif}
.vxPlay:before{content:'▶';display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#c9a46a;color:#1b0d03;font:700 11px Inter,sans-serif;font-style:normal}
.vxPlay.on:before{content:'❚❚';background:#ffe2a6}.vxPlay:hover{border-color:#c9a46a}
@media (max-width:900px){#heroPage{flex-direction:column;overflow:auto;background:rgba(8,6,10,.9)}#heroPage .hpL,#heroPage .hpR{width:auto}#heroPage .hpStage{min-height:42vh;flex:none}#heroPage .hpR{padding-bottom:110px}}
`;document.head.appendChild(st)})();

/* ---------- DOM ---------- */
(function(){const I=typeof MENU_ICON!=='undefined'?MENU_ICON:{};
  const top=document.createElement('div');top.id='dTop';top.innerHTML=`<div class="dLogo">Подземелье</div>
    <nav class="dTabs" aria-label="Разделы"><button class="dTab" data-tab="main">Главная</button><button class="dTab" data-tab="heroes">Герои</button>
    <button class="dTab" data-tab="codex" id="dTabCodex" style="display:none">Кодекс</button><button class="dTab" data-tab="train">Тренировка</button><button class="dTab" data-tab="prof">Профиль</button></nav>
    <div class="dIcons"><span class="dVer" id="dVer"></span><button data-ic="news" title="Что нового">✦</button><button data-ic="help" title="Как играть">?</button><button data-ic="full" title="На весь экран">⛶</button><button data-ic="set" title="Настройки">${I.set||'⚙'}</button></div>`;
  document.body.appendChild(top);
  const vm=(document.getElementById('mmVer')||{}).textContent||'';document.getElementById('dVer').textContent=vm.replace('версія','версия');
  const play=document.createElement('button');play.id='dPlay';play.textContent='ИГРАТЬ';document.body.appendChild(play);
  const pop=document.createElement('div');pop.id='dPlayPop';pop.setAttribute('role','menu');document.body.appendChild(pop);
  const hs=document.createElement('div');hs.id='heroesScr';hs.className='scr';hs.innerHTML=`<div class="hsWrap"><div class="hsHead"><div><h1>Герои</h1><p>14 героев — у каждого своя история, свой путь в Подземелье и свои счёты с его хозяевами.</p></div>
    <div class="hsFilt" id="hsFilt"><button data-f="all" class="on">Все</button>${Object.keys(ATTR).map(a=>`<button data-f="${a}" style="--ac:${ATTR[a].c}">${ATTR_ICO[a]}${ATTR[a].n}</button>`).join('')}</div></div><div id="hsGroups"></div></div>`;
  document.body.appendChild(hs);
  const hp=document.createElement('div');hp.id='heroPage';hp.className='scr';hp.innerHTML=`<div class="hpL" id="hpL"></div><div class="hpStage" id="hpStage"><div class="hint">Зажми и тяни, чтобы повернуть героя</div>
    <button class="hpNav hpPrev" id="hpPrev" title="Предыдущий герой">‹</button><button class="hpNav hpNext" id="hpNext" title="Следующий герой">›</button></div><div class="hpR" id="hpR"></div>`;
  document.body.appendChild(hp);
  /* main page: last run + what is new, under the logo */
  const L=document.getElementById('mmLeft');if(L){const c=document.createElement('div');c.id='dMainCards';c.style.cssText='display:flex;flex-direction:column;gap:10px';L.appendChild(c);const F=document.getElementById('mmFeat');if(F)L.appendChild(F)}
  const tg=document.getElementById('mmTag');if(tg)tg.textContent='Roguelike-ARPG: 14 героев, 15 земель, боссы со стадиями, кооператив и арена 1×1. Кардинал Пустоты ждёт за последней дверью.';
  const kick=document.querySelector('#mmLeft .mmKick');if(kick)kick.textContent='Roguelike · Action RPG';const h1=document.querySelector('#mmLeft .mmLogo h1');if(h1)h1.textContent='Подземелье';
  ['mousedown','pointerdown','click','wheel'].forEach(ev=>{[top,play,pop].forEach(el=>el.addEventListener(ev,e=>e.stopPropagation()))});
  top.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t){initAudio();htTab(t.dataset.tab);return}const ic=e.target.closest('[data-ic]');if(!ic)return;initAudio();const k=ic.dataset.ic;
    if(k==='set')openSettings();else if(k==='help')showScr('help',true);else if(k==='full'){const b=document.getElementById('tFull');if(b)b.click()}else if(k==='news')showScr('mmNewsScr',true)});
  play.addEventListener('click',()=>{initAudio();htPop(!HT.pop)});
  pop.addEventListener('click',e=>{const b=e.target.closest('[data-pm]');if(!b)return;initAudio();htPop(false);htPlayMode(b.dataset.pm)});
  document.addEventListener('pointerdown',e=>{if(HT.pop&&!e.target.closest('#dPlayPop,#dPlay'))htPop(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&HT.pop)htPop(false)});
  document.getElementById('hsFilt').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;document.querySelectorAll('#hsFilt button').forEach(x=>x.classList.toggle('on',x===b));htRenderGrid(b.dataset.f)});
  document.getElementById('hsGroups').addEventListener('click',e=>{const c=e.target.closest('[data-hero]');if(c){initAudio();htOpenHero(c.dataset.hero)}});
  document.getElementById('hpPrev').onclick=()=>htStep(-1);document.getElementById('hpNext').onclick=()=>htStep(1);
  /* drag to turn the hero */
  const sg=document.getElementById('hpStage');
  sg.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;HT.drag={x:e.clientX,ry:HT.ry};sg.classList.add('drag');try{sg.setPointerCapture(e.pointerId)}catch(_){}});
  sg.addEventListener('pointermove',e=>{if(!HT.drag)return;HT.ry=HT.drag.ry+(e.clientX-HT.drag.x)*.012});
  const up=()=>{HT.drag=null;sg.classList.remove('drag')};sg.addEventListener('pointerup',up);sg.addEventListener('pointercancel',up);
  addEventListener('keydown',e=>{if(!document.getElementById('heroPage').classList.contains('on'))return;if(e.key==='ArrowLeft')htStep(-1);else if(e.key==='ArrowRight')htStep(1);else if(e.key==='Escape')htTab('heroes')});
})();

/* ---------- tabs and the PLAY menu ---------- */
function htTab(t){htPop(false);if(t==='heroes')menuGo('heroes');else if(t==='main')menuGo('main');else if(t==='train')menuGo('train');else if(t==='prof')menuGo('prof');else if(t==='codex')menuGo('codex')}
function htPop(on){HT.pop=!!on;const p=document.getElementById('dPlayPop');if(on)htRenderPop();p.classList.toggle('on',HT.pop);document.getElementById('dPlay').classList.toggle('open',HT.pop)}
function htRenderPop(){const I=typeof MENU_ICON!=='undefined'?MENU_ICON:{};const last=(typeof profGet==='function'&&profGet().last.cls)||null;const lk=last&&CLASSES[last]?last:null;
  document.getElementById('dPlayPop').innerHTML=`<h3>Выбери режим</h3>
   ${lk?`<button class="dMode quick" data-pm="quick"><i>${PORTRAITS[lk]?`<img src="${PORTRAITS[lk]}" alt="">`:''}</i><b>Быстрый старт</b><small>Одиночная игра за героя «${htName(lk)}»</small></button>`:''}
   <button class="dMode" data-pm="solo"><i>${I.solo||''}</i><b>Одиночная игра</b><small>Три земли, боссы и финал, который каждый раз другой</small></button>
   <button class="dMode" data-pm="coop"><i>${I.coop||''}</i><b>Кампания вдвоём</b><small>Один мир на двоих по коду комнаты · в игре на claude.ai</small></button>
   <button class="dMode" data-pm="duel"><i>${I.duel||''}</i><b>Арена 1×1</b><small>Бой с другом до нескольких побед · в игре на claude.ai</small></button>
   <button class="dMode" data-pm="train"><i>${I.train||''}</i><b>Тренировка</b><small>Манекен со счётчиком урона и любой босс — прогресс не меняется</small></button>`}
function htPlayMode(m){const last=(typeof profGet==='function'&&profGet().last.cls)||'tank';
  if(m==='solo'){MENU.from='mode';menuWipe(()=>{MENU_SCR.forEach(id=>{const e=document.getElementById(id);if(e)e.classList.remove('on')});document.getElementById('tPlay').click()})}
  else if(m==='quick'){MENU.pickCls=CLASSES[last]?last:'tank';MENU.from='mode';menuWipe(()=>{MENU_SCR.forEach(id=>{const e=document.getElementById(id);if(e)e.classList.remove('on')});document.getElementById('tPlay').click()})}
  else if(m==='coop'||m==='duel')menuGo('lobby',{mode:m});
  else if(m==='train'){const k=HT.k&&document.getElementById('heroPage').classList.contains('on')?HT.k:(MENU.trio&&MENU.trio[1])||last;htTrain(k)}}
function htTrain(k){if(typeof trainLobby==='function'){menuWipe(()=>{trainLobby(k)})}else menuGo('train',{cls:k})}

/* ---------- heroes grid ---------- */
function htRenderGrid(f){f=f||'all';const order=['str','agi','int'].filter(a=>f==='all'||a===f);const hs=htHeroes();
  document.getElementById('hsGroups').innerHTML=order.map(a=>`<section class="hsGroup" style="--ac:${ATTR[a].c}"><h2>${ATTR_ICO[a]}${ATTR[a].n}</h2><div class="hsGrid">${hs.filter(k=>HERO_INFO[k].at===a).map(k=>{const c=CLASSES[k],v=typeof voxLines==='function'&&voxLines(k).length;
    return `<button class="hsCard" data-hero="${k}" style="--hc:${c.color};--ac:${ATTR[a].c}">${PORTRAITS[k]?`<img src="${PORTRAITS[k]}" alt="" loading="lazy">`:''}<span class="at">${ATTR_ICO[a]}</span>${v?'<span class="vo" title="У героя есть озвучка">голос</span>':''}<span class="nm"><b>${htName(k)}</b><small>${HERO_INFO[k].title}</small></span></button>`}).join('')}</div></section>`).join('')}

/* ---------- hero page ---------- */
function htOpenHero(k){menuGo('hero',{k})}
function htStep(d){const hs=htHeroes();let i=hs.indexOf(HT.k);i=(i+d+hs.length)%hs.length;HT.k=hs[i];HT.sel=1;HT.ry=0;htRenderHero();menuFocusHero(HT.k)}
function htSkillRows(s,i){const L=(a,u)=>a&&a.length?a.map(x=>`<i>${x}</i>`).join(' / ')+(u||''):'';const rows=[];
  if(i===0){rows.push(`<tr><td>Тип</td><td><b>пассивный</b></td></tr>`);if(s.max)rows.push(`<tr><td>Уровней</td><td><i>${s.max}</i></td></tr>`)}
  else{if(s.m)rows.push(`<tr><td>Мана</td><td>${L(s.m)}</td></tr>`);if(s.cd)rows.push(`<tr><td>Перезарядка</td><td>${L(s.cd,' с')}</td></tr>`);if(s.max)rows.push(`<tr><td>Уровней</td><td><i>${s.max}</i></td></tr>`);
    if(s.ult&&typeof ULT_REQ!=='undefined')rows.push(`<tr><td>Открывается</td><td>с <i>${ULT_REQ[0]}</i> уровня героя</td></tr>`);if(s.k)rows.push(`<tr><td>Клавиша</td><td><b>${typeof keyLabel==='function'&&typeof BIND!=='undefined'&&BIND['s'+(i-1)]?keyLabel(BIND['s'+(i-1)]):s.k}</b></td></tr>`)}
  return rows.join('')}
function htSkillIcon(k,i){return typeof SKILL_SVG!=='undefined'&&SKILL_SVG[k]&&SKILL_SVG[k][i]?SKILL_SVG[k][i]:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6"/></svg>'}
function htRenderHero(){const k=HT.k,c=CLASSES[k],h=HERO_INFO[k];if(!c||!h)return;const a=ATTR[h.at],pg=document.getElementById('heroPage');pg.style.setProperty('--hc',c.color);pg.style.setProperty('--ac',a.c);
  const sk=[Object.assign({k:'П'},c.passive)].concat(c.sk);const s=sk[HT.sel]||sk[1];
  document.getElementById('hpL').innerHTML=`<button class="hpBack" data-hb="1">← Все герои</button>
    <div class="hpAttr">${ATTR_ICO[h.at]}${a.n}</div><div class="hpName">${htName(k)}</div><div class="hpTitle">«${h.title}»</div>
    <div class="hpMeta"><span>${h.mel?'Ближний бой':'Дальний бой'}</span><span class="cx">Сложность ${[1,2,3].map(n=>`<i class="${n<=h.cx?'on':''}"></i>`).join('')}</span></div>
    <div class="hpTags">${h.tags.map(t=>`<span>${t}</span>`).join('')}</div>
    <div class="hpBio">${h.bio}</div>
    <div class="hpBtns"><button data-hb="train">Тренировка</button><button class="alt" data-hb="play">Играть героем</button></div>
    <div class="hpH">Навыки</div><div class="hpSkills">${sk.map((x,i)=>`<button class="hpSk${i===0?' pas':''}${x.ult?' ult':''}${i===HT.sel?' on':''}" data-sk="${i}" title="${x.n}"><span class="k">${i?x.k:'П'}</span>${htSkillIcon(k,i)}</button>`).join('')}</div>
    <div class="hpSkCard"><h3>${s.n}${HT.sel===0?'<em>пассивный</em>':s.ult?'<em class="u">ульта</em>':''}</h3><p>${s.d||''}</p><table>${htSkillRows(s,HT.sel)}</table></div>`;
  const mx={hp:1000,mp:400,dmg:60,as:3,armor:6,spd:8};const as=c.cd?1/c.cd:1;
  const stat=(n,v,f,max)=>`<span>${n}</span><b>${v}</b><div class="bar"><i style="width:${Math.max(6,Math.min(100,f/max*100))}%"></i></div>`;
  const lines=typeof voxLines==='function'?voxLines(k):[];
  document.getElementById('hpR').innerHTML=`<div class="hpH">Характеристики</div><div class="hpStats">${stat('Здоровье',c.hp,c.hp,mx.hp)}${stat('Мана',c.mp+(c.mpr?` <small style="opacity:.6">+${c.mpr}/с</small>`:''),c.mp,mx.mp)}
    ${stat('Урон',c.dmg,c.dmg,mx.dmg)}${stat('Атак в секунду',as.toFixed(2),as,mx.as)}${stat('Броня',c.armor,c.armor,mx.armor)}${stat('Скорость бега',c.spd,c.spd,mx.spd)}</div>
    ${(c.stats||[]).length?`<div class="hpTags" style="margin-top:4px">${c.stats.map(t=>`<span>${t}</span>`).join('')}</div>`:''}
    ${lines.length?`<div class="hpH">Реплики</div>${lines.map(l=>`<button class="vxPlay" data-vx="${l.key}">${l.t}</button>`).join('')}`:''}`;
  document.getElementById('hpL').onclick=e=>{const b=e.target.closest('[data-hb]');if(b){initAudio();const v=b.dataset.hb;if(v==='1')htTab('heroes');else if(v==='train')htTrain(k);else if(v==='play'){MENU.pickCls=k;MENU.from='mode';menuWipe(()=>{MENU_SCR.forEach(id=>{const e=document.getElementById(id);if(e)e.classList.remove('on')});document.getElementById('tPlay').click()})}return}
    const q=e.target.closest('[data-sk]');if(q){HT.sel=+q.dataset.sk;htRenderHero()}};
  document.getElementById('hpR').onclick=e=>{const b=e.target.closest('[data-vx]');if(b&&typeof voxPreview==='function')voxPreview(b.dataset.vx,b)}}

/* ---------- 3D: one hero in the middle of the menu stage ---------- */
const HT_POS={x:2.5,z:.3};
function menuFocusHero(k){const c=CLASSES[k];if(!c)return;MENU.focus=k;HT.ry=HT.ry||0;
  MENU.heroes.forEach(h=>{if(h.mesh&&h.mesh.parent)h.mesh.parent.remove(h.mesh)});MENU.heroes=[];const gen=MENU.gen=(MENU.gen||0)+1;
  const place=()=>{if(gen!==MENU.gen||MENU.focus!==k)return;let m;try{m=c.build()}catch(e){console.warn('hero page',k,e);return}
    m.position.set(HT_POS.x,groundY(HT_POS.x,HT_POS.z),HT_POS.z);m.rotation.y=-.25;world.add(m);MENU.heroes.push({k,mesh:m,o:{},focus:1});
    for(let j=0;j<30;j++)emit(HT_POS.x+rnd(-.6,.6),groundY(HT_POS.x,HT_POS.z)+rnd(.1,1.9),HT_POS.z+rnd(-.6,.6),{col:parseInt(c.color.slice(1),16),col2:0xffffff,spd:1.2,up:1.8,life:.8,size:.5})};
  const ready=()=>typeof HGL==='undefined'||k==='tank'||HGL.ready[k]||HGL.err[k]||!(HGL.b64&&HGL.b64[k]);
  if(ready())place();else{try{hglEnsure(k)}catch(e){}let n=0;const w=()=>{if(gen!==MENU.gen)return;if(ready()||++n>60)place();else setTimeout(w,250)};setTimeout(w,250)}
  const L=MENU.lights;if(L.length===3){if(!MENU.lightSave)MENU.lightSave=L.map(l=>({p:l.position.clone(),i:l.intensity,c:l.color.getHex()}));const g=groundY(HT_POS.x,HT_POS.z),x=HT_POS.x,z=HT_POS.z;
    L[0].position.set(x-1.7,g+2.7,z+2.4);L[0].intensity=1.5;L[0].color.set(0xffe2c0);L[1].position.set(x+2,g+1.3,z+1.8);L[1].intensity=.9;L[1].color.set(0x8fb0ff);L[2].position.set(x+.5,g+2.5,z-1.9);L[2].intensity=2.6;L[2].color.set(c.color)}}
function menuLightsBack(){const L=MENU.lights,sv=MENU.lightSave;if(sv&&L.length===3)L.forEach((l,i)=>{l.position.copy(sv[i].p);l.intensity=sv[i].i;l.color.setHex(sv[i].c)});MENU.lightSave=null}
function menuUnfocus(){if(!MENU.focus)return;MENU.focus=null;menuLightsBack();MENU.heroes.forEach(h=>{if(h.mesh&&h.mesh.parent)h.mesh.parent.remove(h.mesh)});MENU.heroes=[];MENU.trio=[];menuSetTrio()}
{const _uc=updateCamera;updateCamera=function(dt){if(MENU.focus&&!S.running){const t=MENU.t,x=HT_POS.x,z=HT_POS.z,g=groundY(x,z),narrow=innerWidth<900;
    camera.position.set(x-.35+Math.sin(t*.17)*.08,g+(narrow?1.5:1.42),z+(narrow?4.9:4.1));camera.lookAt(x-(narrow?0:.18),g+(narrow?1.05:1.02),z);
    const h=MENU.heroes.find(q=>q.focus);if(h){const want=-.25+HT.ry+(HT.drag?0:Math.sin(t*.4)*.04);h.mesh.rotation.y+=(want-h.mesh.rotation.y)*Math.min(1,dt*10)}return}
  return _uc(dt)}}

/* ---------- screens: menuGo knows the two new pages ---------- */
['heroesScr','heroPage'].forEach(id=>{if(!MENU_SCR.includes(id))MENU_SCR.push(id)});
{const _mg=menuGo;menuGo=function(name,opt){if(name==='heroes'||name==='hero'){menuWipe(()=>{MENU_SCR.forEach(id=>{const e=document.getElementById(id);if(e)e.classList.remove('on')});MENU.scr=name;
      if(name==='heroes'){menuUnfocus();htRenderGrid((document.querySelector('#hsFilt button.on')||{dataset:{f:'all'}}).dataset.f);showScr('heroesScr',true)}
      else{HT.k=opt&&opt.k||HT.k||'tank';HT.sel=1;HT.ry=0;htRenderHero();showScr('heroPage',true);menuFocusHero(HT.k)}});return}
  if(MENU.focus&&name!=='hero')setTimeout(menuUnfocus,320);return _mg(name,opt)}}
{const _sg=startGame;startGame=function(){MENU.focus=null;MENU.lightSave=null;htPop(false);return _sg.apply(this,arguments)}}
{const _tm=toMenu;toMenu=function(){MENU.focus=null;MENU.lightSave=null;return _tm.apply(this,arguments)}}
/* the featured hero card opens the hero page */
{const fn=document.getElementById('mmFN');if(fn){fn.style.cursor='pointer';fn.title='Страница героя';fn.onclick=()=>{const c=MENU.trio[1];if(c)htOpenHero(c)}}}

/* ---------- main page cards ---------- */
function htMainCards(){const box=document.getElementById('dMainCards');if(!box||typeof profGet!=='function')return;const p=profGet();const h=(p.history||[])[0];
  const res=h?(h.res==='win'?'победа':h.res==='quit'?'вышел из забега':'поражение'):'';const mm=h&&h.time?Math.floor(h.time/60)+':'+String(Math.round(h.time%60)).padStart(2,'0'):'';
  box.innerHTML=(h&&CLASSES[h.cls]?`<div class="dCard dLastC"><small>Последний забег</small><div class="dLast">${PORTRAITS[h.cls]?`<img src="${PORTRAITS[h.cls]}" alt="">`:''}<div><b>${htName(h.cls)}</b> — ${res}<br>${h.stage?'дошёл до этапа '+h.stage:''}${mm?' · '+mm:''}${h.kills!=null?' · убито '+h.kills:''}</div></div></div>`:'')+
   `<div class="dCard dNews"><small>Новое в 2.6.1</small><ul><li>Новый <b>Кардинал Пустоты</b> в две стадии: рыцарь, а с 60% здоровья — чудовище.</li><li><b>Озвучка</b> боссов и шести героев с субтитрами.</li><li>Вкладка <b>«Герои»</b> и кнопка <b>«Играть»</b>, как в Доте.</li><li><b>Тренировка</b>: манекен с уроном в секунду и призыв любого босса.</li></ul></div>`}
{const _mg=menuGo;menuGo=function(name,opt){const r=_mg(name,opt);if(name==='main')setTimeout(htMainCards,330);return r}}
setTimeout(htMainCards,200);

/* ---------- which hub chrome is visible ---------- */
function htChrome(){const on=id=>{const e=document.getElementById(id);return e&&e.classList.contains('on')};const run=S.running&&!(typeof menuStageOn==='function'&&menuStageOn());
  const settings=on('setScr')||on('help')||on('mmNewsScr');const showTop=!S.running&&HT_SCR_TOP.some(on);const showPlay=!S.running&&HT_SCR_PLAY.some(on)&&!settings;
  const t=document.getElementById('dTop'),p=document.getElementById('dPlay');t.classList.toggle('on',showTop);p.classList.toggle('on',showPlay);document.body.classList.toggle('dhub',showTop);
  if(!showPlay&&HT.pop)htPop(false);
  const cur=on('heroesScr')||on('heroPage')?'heroes':on('trainScr')?'train':on('profScr')?'prof':on('codexScr')?'codex':on('title')?'main':'';
  document.querySelectorAll('#dTop .dTab').forEach(b=>b.classList.toggle('on',b.dataset.tab===cur));
  const cx=document.getElementById('mmCodexBtn'),tc=document.getElementById('dTabCodex');if(cx&&tc)tc.style.display=cx.style.display==='none'?'none':''}
setInterval(htChrome,150);htChrome();
