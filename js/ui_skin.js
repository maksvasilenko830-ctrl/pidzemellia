/* =====================================================================
   НОВЫЙ ВИД МЕНЮ, ВЫБОРА ГЕРОЯ, ЛОББИ, ЛАВКИ И ДИАЛОГОВ.
   Рамки, кнопки, логотип и кожа панелей — картинки из assets/ui; шрифт заголовков — assets/fonts/yeseva-one.
   Правила игры, кнопки и порядок экранов прежние: карточки героя запускают тот же startGame, лобби и лавка работают по-старому.
   Выключатель: window.UI_OFF=1 до загрузки файла.  Подключать последним (после portraits.js и market.js).
   ===================================================================== */
(()=>{if(window.UI_OFF)return;const $i=id=>document.getElementById(id),U='assets/ui/',PT='assets/portraits/';
const FR=`border:20px solid transparent;border-radius:0;border-image:url(${U}frame.webp) 225 / 58px / 13px stretch;background:linear-gradient(170deg,rgba(38,20,24,.30),rgba(6,4,8,.55)),url(${U}panel.webp) 0 0/300px;box-shadow:0 18px 50px rgba(0,0,0,.65),inset 0 0 60px rgba(0,0,0,.55);clip-path:none`;
const FS=`border:12px solid transparent;border-radius:0;border-image:url(${U}frame.webp) 225 / 36px / 8px stretch;background:linear-gradient(170deg,rgba(38,20,24,.30),rgba(6,4,8,.55)),url(${U}panel.webp) 0 0/300px;box-shadow:0 10px 26px rgba(0,0,0,.5);clip-path:none`;
const BT=(n,y=17,x=36)=>`border:0;border-radius:0;clip-path:none;box-shadow:none;background:none;border-image:url(${U}${n}.webp) 100 210 fill / ${y}px ${x}px / 5px 5px stretch;text-shadow:0 2px 3px #000`;
const IM=q=>q.split(';').map(x=>x+'!important').join(';');
const st=document.createElement('style');st.textContent=`
@font-face{font-family:'Yeseva One';font-display:swap;src:url(assets/fonts/yeseva-one-cyrillic-400-normal.woff2) format('woff2');unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}
@font-face{font-family:'Yeseva One';font-display:swap;src:url(assets/fonts/yeseva-one-latin-400-normal.woff2) format('woff2')}
.scr h1,.scr h2,#shop h2,#stageTxt,#banner,.aug b,.mhead h1{font-family:'Yeseva One',Cinzel,serif!important;font-weight:400!important;letter-spacing:.01em}
.scr h1,.mhead h1,#menu h1,#heroesScr .hsHead h1,.lbHead h1{color:#ffdf9c!important;background:linear-gradient(#fff3c8,#f0b44c 55%,#a8581c);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;text-shadow:none!important;filter:drop-shadow(0 2px 0 #2a0c04) drop-shadow(0 6px 14px rgba(0,0,0,.8))}
/* buttons */
button.btn,.scr .btn{${IM(BT('btn2'))};color:#ffe3a8;padding:12px 28px!important;font:400 17px 'Yeseva One',Cinzel,serif!important;transition:filter .15s,transform .12s}
button.btn:hover,.scr .btn:hover,button.btn:focus-visible{color:#fff;filter:brightness(1.35);outline:none}.btn:active{transform:scale(.98)}
.lbBig,.hpBtns button,#mmFeat .mmFB button{${IM(BT('btn'))};color:#fff0cc!important;font:400 17px 'Yeseva One',Cinzel,serif!important;letter-spacing:.02em!important;text-transform:none!important;min-height:46px;transition:filter .15s}
.lbBig.sec,.hpBtns button.alt,#mmFeat .mmFB button+button{border-image-source:url(${U}btn2.webp)!important}
.lbBig:hover:not(:disabled),.hpBtns button:hover,#mmFeat .mmFB button:hover{filter:brightness(1.25)}.lbBig:disabled{filter:grayscale(.8) brightness(.6);cursor:default}
#mmFeat .mmFB button{font-size:15px!important;min-height:40px}
/* framed windows */
#trainScr .box,#profScr .box,#shop .box,#augScr .box,#setScr .box,#help .box,#mmNewsBox,#coopScr .box,#duelScr .box{${IM(FR)};padding:16px 20px!important}
#codexScr .cxBook{border-radius:0!important;border:0!important;outline:0;box-shadow:0 0 0 3px #2a1408,0 0 0 5px #c98f3c,0 0 0 8px #2a1408,0 24px 60px #000!important}
#pauseSk{${FS};padding:10px 16px!important}
.dCard,#mmFeat,.lbPanel,#dPlayPop,.hpSkCard{${IM(FS)};padding:8px 12px!important}
/* top bar */
#dTop{height:58px;background:linear-gradient(rgba(10,5,8,.25),rgba(10,5,8,.7)),url(${U}panel.webp) 0 0/300px;border-bottom:0;box-shadow:0 2px 0 #2a1408,0 4px 0 #b9812f,0 5px 0 #2a1408,0 12px 30px rgba(0,0,0,.6)}
#dTop .dLogo{width:172px;margin-right:12px;background:url(${U}logo.webp) center/contain no-repeat;color:transparent!important;text-shadow:none!important;font-size:0}
#dTop .dTab{font:400 17px 'Yeseva One',Cinzel,serif;letter-spacing:.02em;color:#d8bf90}#dTop .dTab.on{color:#fff0c8;background:radial-gradient(ellipse at 50% 100%,rgba(255,150,50,.34),transparent 70%)}
#dTop .dTab.on:after{left:0;right:0;bottom:-6px;height:10px;background:url(${U}divider.webp) center/auto 260% no-repeat;box-shadow:none}
#dTop .dIcons button{background:#1b1016;border:1px solid #9a6c2c;border-radius:50%}
/* main page */
#title.mmain{background:linear-gradient(90deg,rgba(8,4,6,.90) 0%,rgba(8,4,6,.62) 24%,rgba(8,4,6,0) 46%),linear-gradient(0deg,rgba(8,4,6,.65),transparent 26%)}
#title.mmain::after{display:none}
#title.mmain #mmLeft{width:min(480px,100%);overflow:visible}
body.dhub #heroesScr,body.dhub #trainScr,body.dhub #profScr,body.dhub #modeScr,body.dhub #codexScr{padding-top:82px}body.dhub #heroPage{padding-top:70px}
.mmLogo h1{font-size:0!important;height:clamp(76px,13vh,124px);margin:6px 0 0 -26px!important;width:min(560px,96vw);background:url(${U}logo.webp) left center/contain no-repeat!important;filter:drop-shadow(0 10px 20px #000)!important;-webkit-text-stroke:0!important}
.mmLogo .mmKick{color:#e0b56a;opacity:1}.mmLogo p{font-size:15px;color:#efe0c4;opacity:1;text-shadow:0 1px 4px #000}
.mmLogo:after{content:'';display:block;height:26px;margin-top:8px;background:url(${U}divider.webp) left center/300px auto no-repeat}
#mmFeat{display:grid!important;grid-template-columns:132px 1fr;column-gap:14px;align-content:start}#mmFeat #mmFP{grid-row:1/5;width:132px;height:176px;object-fit:cover;box-shadow:0 0 0 2px #1c0d05,0 0 0 4px #c08a38,0 0 0 6px #1c0d05,0 6px 18px #000}
#mmFeat small{color:#e0b56a}#mmFeat h2{font-size:30px;line-height:1.05}#mmFeat ul{grid-template-columns:1fr;gap:2px;margin:0 0 6px;font-size:12.5px}#mmFeat .mmFB,#mmFeat .mmDots{grid-column:1/3}
#dPlay{${BT('btn',30,62)};padding:22px 46px 21px;min-width:min(340px,50vw);font:400 clamp(26px,3.8vh,36px) 'Yeseva One',Cinzel,serif;letter-spacing:.08em;color:#fff2cc;filter:drop-shadow(0 12px 22px rgba(0,0,0,.75));overflow:visible}
#dPlay:before{display:none}#dPlay:hover{filter:brightness(1.22) drop-shadow(0 0 26px rgba(255,120,40,.6))}
#dPlayPop{bottom:calc(clamp(12px,3vh,30px) + 104px);width:min(450px,calc(100vw - 24px))}
.dMode{border:1px solid #5a3c1c;border-radius:0;background:linear-gradient(100deg,rgba(74,32,18,.75),rgba(20,10,12,.75))}.dMode b{font-weight:400;font-size:19px;color:#ffe3a8}
/* mode cards, hero tiles */
.modeCard,.hsCard,.trHero,.lbHeroes button,.lbSlot{border:0!important;border-radius:0!important;clip-path:none!important;overflow:visible!important}
.modeCard{${IM(FS)};min-height:min(56vh,480px)}.modeCard .art{overflow:hidden}.modeCard .art img{height:82%}.modeCard h2,.modeCard .art .vs{font-weight:400}
.hsCard,.trHero,.lbHeroes button{box-shadow:0 0 0 2px #1c0d05,0 0 0 4px #8a6028,0 0 0 6px #1c0d05,0 8px 18px rgba(0,0,0,.6)!important}
.hsCard:hover,.hsCard:focus-visible,.trHero.on,.trHero:hover,.lbHeroes button.on,.lbHeroes button:hover{box-shadow:0 0 0 2px #1c0d05,0 0 0 5px #ffcf6a,0 0 0 7px #1c0d05,0 0 26px rgba(255,170,60,.55)!important}
.hsGrid{gap:18px}.hsCard{overflow:hidden!important}.hsCard .nm b{font-weight:400;font-size:20px}.hsCard .vo{border-radius:0}
.trHeroes{grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:14px;padding:6px}.trHero{overflow:hidden!important}.trHero span{font:400 14px 'Yeseva One',serif}
.trGrid.bosses{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px;padding:6px}
.trGrid.bosses button{position:relative;display:block;aspect-ratio:1;padding:0;overflow:hidden;border:0;border-radius:0;font:400 16px/1.1 'Yeseva One',serif;color:#ffe9bd;box-shadow:0 0 0 2px #1c0d05,0 0 0 4px #8a2f1c,0 0 0 6px #1c0d05,0 8px 18px #000;text-align:center;display:flex;flex-direction:column;justify-content:flex-end;text-shadow:0 2px 3px #000}
.trGrid.bosses button:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 50%,rgba(8,3,5,.95) 88%);z-index:0}
.trGrid.bosses img{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:0;transition:transform .3s}.trGrid.bosses button:hover img{transform:scale(1.07)}.trGrid.bosses button:hover{box-shadow:0 0 0 2px #1c0d05,0 0 0 5px #ff9a50,0 0 0 7px #1c0d05,0 0 26px rgba(255,90,40,.6)}
.trGrid.bosses button small{position:relative;z-index:1;padding:2px 4px 8px;font:500 11px Inter,sans-serif}.trGrid.bosses button>b{position:relative;z-index:1;font-weight:400;padding:0 6px}
.trMode{border-radius:0;border:1px solid #7a5222}.trMode.pri{background:linear-gradient(150deg,#7a2414,#2c0f0a)}.trMode b{font-weight:400}
/* hero choice */
#menu{justify-content:flex-start;padding-top:16px;background:radial-gradient(ellipse at 50% 35%,rgba(12,7,10,.62),rgba(6,3,5,.95))}#menu .sub,#menu .note,#menu #cards{display:none!important}#menu .mhead{width:min(1380px,100%)}#menu h1{font-size:clamp(30px,5vh,48px)}#menuSet{margin-top:2px;font-size:14px;padding:8px 22px;min-height:36px;opacity:.85}
#pk{width:min(1380px,100%);display:flex;flex-direction:column;gap:18px}
#pk .pkTop{display:grid;grid-template-columns:minmax(260px,400px) 1fr;gap:26px;align-items:stretch}
#pk .pkArt{position:relative;aspect-ratio:1;max-height:52vh;width:100%;${FR};background:#0b0608}#pk .pkArt img{position:absolute;inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px);object-fit:cover;animation:pkIn .45s ease-out}
#pk .pkArt:after{content:'';position:absolute;inset:-6px;background:linear-gradient(transparent 62%,rgba(6,3,5,.9))}#pk .pkArt b{position:absolute;left:14px;right:14px;bottom:6px;z-index:2;font:400 clamp(30px,5vh,46px)/1 'Yeseva One',serif;color:#fff3d0;text-shadow:0 3px 0 #1a0804,0 0 26px var(--hc)}
@keyframes pkIn{from{opacity:.2;transform:scale(1.08)}to{opacity:1;transform:none}}
#pk .pkInf{${FR};padding:8px 18px;display:flex;flex-direction:column;gap:10px;min-width:0;color:#eadcc0}
#pk .pkHd{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font:400 20px 'Yeseva One',serif;color:#ffdf9c}#pk .pkHd .at{display:flex;align-items:center;gap:6px;color:var(--ac);font-size:17px}#pk .pkHd .at svg{width:22px;height:22px}#pk .pkHd i{font:italic 400 17px 'Yeseva One',serif;color:#d8c8a8;margin-left:auto}
#pk .pkTags{display:flex;gap:7px;flex-wrap:wrap}#pk .pkTags span{font:600 12px Inter,sans-serif;padding:4px 10px;background:rgba(90,46,18,.55);box-shadow:inset 0 0 0 1px #8a6028;color:#ffe3a8}
#pk .pkSt{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 22px;font:600 13px Inter,sans-serif}#pk .pkSt div{display:grid;grid-template-columns:1fr auto;gap:2px 8px}#pk .pkSt b{color:#fff}#pk .pkSt u{grid-column:1/3;height:7px;background:#12090c;box-shadow:inset 0 0 0 1px #5a3c1c;display:block}#pk .pkSt u i{display:block;height:100%;background:linear-gradient(90deg,#7a2a10,#ffb040);transition:width .35s}
#pk .pkSk{display:flex;gap:12px;flex-wrap:wrap;--hc:#c08a38}#pk .hpSk{width:64px;height:64px;border:0;overflow:hidden;box-shadow:0 0 0 2px #1c0d05,0 0 0 3px #a87432,0 0 0 5px #1c0d05}#pk .hpSk.on{outline:0;box-shadow:0 0 0 2px #1c0d05,0 0 0 4px #ffcf6a,0 0 18px rgba(255,170,60,.7)}#pk .hpSk.ult{box-shadow:0 0 0 2px #1c0d05,0 0 0 4px #ff7a30,0 0 16px rgba(255,110,40,.55)}
#pk .pkDs{min-height:74px;font:500 14px/1.45 Inter,sans-serif}#pk .pkDs b{font:400 19px 'Yeseva One',serif;color:#ffdf9c;margin-right:8px}#pk .pkDs em{font-style:normal;color:#8fc4ff;font-size:12.5px;margin-right:10px}
#pk .pkGo{margin-top:auto;display:flex;align-items:center;gap:18px}#pk .pkGo button{${BT('btn',26,54)};cursor:pointer;min-height:66px;padding:10px 54px;font:400 25px 'Yeseva One',serif;color:#fff2cc;transition:filter .15s}#pk .pkGo button:hover{filter:brightness(1.25) drop-shadow(0 0 18px rgba(255,120,40,.6))}#pk .pkGo small{opacity:.6;font:500 12px Inter,sans-serif}
#pk .pkRow{display:grid;grid-template-columns:repeat(14,1fr);gap:12px;padding:2px 6px}
#pk .pkT{position:relative;cursor:pointer;padding:0;border:0;aspect-ratio:3/4;overflow:hidden;background:#140a0e;box-shadow:0 0 0 2px #1c0d05,0 0 0 4px #7a5424,0 0 0 6px #1c0d05,0 8px 16px #000;transition:transform .15s,box-shadow .15s}#pk .pkT img{width:100%;height:100%;object-fit:cover;filter:saturate(.8) brightness(.8);transition:filter .2s,transform .3s}
#pk .pkT span{position:absolute;left:0;right:0;bottom:0;padding:16px 2px 4px;text-align:center;font:400 13px 'Yeseva One',serif;color:#f4e2bc;background:linear-gradient(transparent,rgba(8,4,5,.95));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pk .pkT:hover img,#pk .pkT.on img{filter:none;transform:scale(1.06)}#pk .pkT.on,#pk .pkT:focus-visible{outline:0;transform:translateY(-7px);box-shadow:0 0 0 2px #1c0d05,0 0 0 5px #ffcf6a,0 0 0 7px #1c0d05,0 0 26px rgba(255,170,60,.65)}
@media (max-width:1100px){#pk .pkRow{grid-template-columns:repeat(7,1fr)}}@media (max-width:760px){#pk .pkTop{grid-template-columns:1fr}#pk .pkArt{max-height:none}#pk .pkRow{grid-template-columns:repeat(4,1fr)}#pk .pkSt{grid-template-columns:1fr 1fr}}
@media (min-width:761px) and (max-height:760px){#pk .pkRow{grid-template-columns:repeat(14,1fr);gap:9px}#pk .pkT{aspect-ratio:4/5}#pk .pkDs{min-height:58px;font-size:13px}#pk{gap:12px}}
/* lobby */
#lobbyScr{background:radial-gradient(ellipse at 50% 30%,rgba(16,9,12,.55),rgba(6,3,5,.93))}#lobbyScr .lbBox{width:min(1200px,100%)}
.lbPanel h2{font-weight:400!important;color:#ffdf9c}.lbIdle .lbPanel{display:flex;flex-direction:column;gap:12px;padding:14px 20px!important}#lbCode{border:0!important;border-radius:0!important;background:#0e070a!important;box-shadow:inset 0 0 0 1px #8a6028,inset 0 4px 14px #000;font:400 28px 'Yeseva One',serif!important;color:#ffdf9c!important}
.lbDuo{display:flex;height:150px;overflow:hidden;box-shadow:0 0 0 2px #1c0d05,0 0 0 3px #8a6028,0 0 0 5px #1c0d05;margin:4px}.lbDuo img{width:50%;height:100%;object-fit:cover;object-position:50% 22%}.lbDuo img+img{border-left:3px solid #c08a38}
.lbSlot{${IM(FS)};overflow:hidden!important}.lbSlot.ready{filter:drop-shadow(0 0 16px rgba(120,255,140,.45))}.lbVs{font:400 54px 'Yeseva One',serif!important;color:#ffcf6a!important}
.lbHeroes{gap:14px!important;padding:6px}
.lbFoes h3{font:400 21px 'Yeseva One',serif;color:#ffb27a;text-align:center;margin:6px 0 12px;display:flex;align-items:center;gap:14px}.lbFoes h3:before,.lbFoes h3:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,transparent,#a8602c)}.lbFoes h3:after{transform:scaleX(-1)}
.lbFoes div{display:grid;grid-template-columns:repeat(8,1fr);gap:14px;padding:0 6px 10px}.lbFoes figure{position:relative;margin:0;aspect-ratio:1;overflow:hidden;box-shadow:0 0 0 2px #1c0d05,0 0 0 4px #8a2f1c,0 0 0 6px #1c0d05,0 8px 16px #000}.lbFoes img{width:100%;height:100%;object-fit:cover;transition:transform .3s}.lbFoes figure:hover img{transform:scale(1.08)}
.lbFoes figcaption{position:absolute;left:0;right:0;bottom:0;padding:18px 4px 5px;text-align:center;font:400 13px/1.05 'Yeseva One',serif;color:#ffe3b8;background:linear-gradient(transparent,rgba(8,3,4,.95))}.lbFoes .sec img{filter:brightness(.10) contrast(1.4) saturate(.4)}.lbFoes .sec:after{content:'?';position:absolute;inset:0 0 18% 0;display:grid;place-items:center;font:400 44px 'Yeseva One',serif;color:#c08a38;text-shadow:0 0 18px #ff7a30}.lbFoes .won:before{content:'✓';position:absolute;z-index:2;top:5px;right:7px;color:#8dff9a;font:700 17px Inter;text-shadow:0 0 6px #000}
@media (max-width:800px){.lbFoes div{grid-template-columns:repeat(4,1fr)}}
/* the shop and the star-gazer */
#shop{background:radial-gradient(ellipse at 40% 40%,rgba(60,26,10,.45),rgba(6,3,5,.92))}#shop .box{width:min(1340px,100%)!important}
#shop .shopBody{grid-template-columns:270px minmax(0,1fr) 350px}@media(max-width:1080px){#shop .shopBody{grid-template-columns:minmax(0,1fr) 330px}#shopMan{display:none}}@media(max-width:760px){#shop .shopBody{grid-template-columns:1fr}}
#shop h2,#augScr h2{font-size:32px;color:#ffdf9c;font-weight:400}#shopGold{padding:7px 18px;background:#12090c;box-shadow:inset 0 0 0 1px #a87432,0 0 0 2px #1c0d05;font-size:21px}
#shopMan{display:flex;flex-direction:column;gap:14px}#shopMan .pic{position:relative;aspect-ratio:3/4;overflow:hidden;box-shadow:0 0 0 2px #1c0d05,0 0 0 5px #c08a38,0 0 0 8px #1c0d05,0 10px 24px #000;margin:8px 8px 0}#shopMan .pic img{width:100%;height:100%;object-fit:cover;animation:mkBr 5s ease-in-out infinite}@keyframes mkBr{50%{transform:scale(1.025) translateY(-3px)}}
#shopMan .pic b{position:absolute;left:0;right:0;bottom:0;padding:34px 8px 10px;text-align:center;font:400 22px 'Yeseva One',serif;color:#ffe3a8;background:linear-gradient(transparent,rgba(10,4,6,.95))}
#shopMan .say{position:relative;margin:0 6px;padding:12px 14px;background:linear-gradient(#efe0b8,#d9c08c);color:#2a1608;font:500 italic 15px/1.4 Georgia,serif;box-shadow:0 0 0 1px #8a6028,0 6px 16px #000}#shopMan .say:before{content:'';position:absolute;top:-12px;left:44%;border:7px solid transparent;border-bottom:12px solid #efe0b8}#shopMan .say.pop{animation:dPop .25s ease-out}
.stab{border:0!important;border-radius:0!important;background:rgba(50,24,20,.8)!important;box-shadow:inset 0 0 0 1px #7a5424;font:400 16px 'Yeseva One',serif!important;color:#d8bf90!important;padding:9px 18px!important}.stab.on{background:linear-gradient(#a83a1c,#5a160c)!important;color:#fff0cc!important;box-shadow:inset 0 0 0 2px #ffcf6a,0 0 16px rgba(255,120,40,.4)}
#shopGrid h4{font:400 16px 'Yeseva One',serif;letter-spacing:.02em;text-transform:none;color:#ffcf8a;border-bottom:1px solid #5a3c1c;padding-bottom:3px}
.stile,.slotI{border:0!important;border-radius:0!important;background:linear-gradient(#22121a,#100709)!important;box-shadow:inset 0 0 0 1px #5a3c1c,0 3px 8px rgba(0,0,0,.5)}.stile:hover,.slotI:hover{box-shadow:inset 0 0 0 2px #ffcf6a,0 0 14px rgba(255,150,50,.5)}
#shopTip{border:0!important;border-radius:0!important;background:linear-gradient(170deg,rgba(60,28,26,.6),rgba(12,6,9,.85))!important;box-shadow:inset 0 0 0 1px #8a6028}.row,.aug{border-radius:0!important}
#augScr .box{width:min(860px,100%)}#augScr .box .head:before{content:'';width:92px;height:92px;background:url(${PT}sage.webp) center/cover;box-shadow:0 0 0 2px #1c0d05,0 0 0 4px #6a8ac8,0 0 0 6px #1c0d05;margin:4px 6px}#augScr .box .head h2{flex:1}
/* dialogue before a boss */
#comicScr{background:radial-gradient(ellipse at 50% 45%,rgba(46,14,10,.80),rgba(5,2,4,.96))}#comicScr .cmTitle{font-weight:400;font-size:clamp(30px,4.6vw,58px);color:#ffcf8a;text-shadow:0 3px 0 #2a0804,0 0 40px rgba(255,90,30,.7)}
#comicScr .cmStrip{transform:none;gap:2vw;width:min(1320px,94vw);height:min(64vh,600px)}#comicScr .cmP{clip-path:none!important;margin-left:0!important;${FR};background:#0c0608;overflow:visible}
#comicScr .cmP .fg{inset:-8px;background-size:cover!important;background-position:var(--bx,50%) 30%!important;background-color:#0c0608}#comicScr .cmP .bg,#comicScr .cmP::before{display:none}#comicScr .cmP::after{inset:-8px;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 16%,transparent 52%,rgba(8,2,4,.92))}
#comicScr .cmP.angry .fg{filter:saturate(1.35) contrast(1.15);transform-origin:50% 30%}#comicScr .cmP.angry::after{background:radial-gradient(ellipse at 50% 32%,transparent 34%,rgba(120,8,4,.55) 80%),linear-gradient(180deg,transparent 52%,rgba(20,2,2,.94))}#comicScr .cmP.angry .fg{background-size:auto 128%!important;background-position:var(--bx,50%) var(--by,40%)!important}
#comicScr .cmN{top:4px;left:50%;transform:translateX(-50%);white-space:nowrap;border:0;background:none;font:400 clamp(16px,1.6vw,23px) 'Yeseva One',serif;text-transform:none;letter-spacing:.01em;color:#ffe3a8;text-shadow:0 2px 4px #000,0 0 12px #000}
#comicScr .cmB{left:4px;right:4px;bottom:4px;border:0;border-radius:0;background:linear-gradient(#f2e4bf,#dcc592);color:#24130a;font:600 clamp(15px,1.35vw,19px)/1.38 Georgia,serif;box-shadow:0 0 0 2px #2a1408,0 0 0 4px #b9812f,0 8px 22px #000;text-align:center}#comicScr .cmP.angry .cmB{background:linear-gradient(#ffd9a0,#e08a50);color:#3a0604}#comicScr .cmB::before{border-bottom-color:#b9812f;left:calc(50% - 9px);top:-22px}#comicScr .cmB::after{border-bottom-color:#f2e4bf;left:calc(50% - 6px);top:-15px}#comicScr .cmP.hero .cmB{background:linear-gradient(#e6ecf4,#b9c6d8)}#comicScr .cmP.hero .cmB::after{border-bottom-color:#e6ecf4}
/* in the run */
#portrait{width:76px!important;height:76px!important;border:0!important;box-shadow:0 0 0 2px #1c0d05,0 0 0 5px #c08a38,0 0 0 7px #1c0d05,0 6px 14px #000}
`;document.head.appendChild(st);

/* ---------- main page: the camp of the traders behind the heroes ---------- */
if(typeof mkDress==='function'&&typeof menuBackdrop==='function'){const _mb=menuBackdrop;menuBackdrop=function(){if(window.MK_OFF)return _mb.apply(this,arguments);try{menuClear3D();S.stage=1;MENU.biome='forest';buildArea(26,14,'start','forest');A.obst=[];
    const warm=new THREE.PointLight(0xffb060,2.0,12,1.6);warm.position.set(.4,3.2,2.6);const cool=new THREE.PointLight(0x7090ff,1.2,12,1.6);cool.position.set(5.5,3,1.6);const rim=new THREE.PointLight(0xffffff,2.4,9,1.6);rim.position.set(2.3,2.6,-2.6);scene.add(warm,cool,rim);MENU.lights=[warm,cool,rim];
    MENU.trio=[];menuSetTrio();MENU.swapT=12;MENU.t=0;camera.position.set(-.6,groundY(0,0)+1.95,6.2);camera.lookAt(.9,groundY(0,0)+1.15,-.2)}catch(e){console.warn('menu camp',e);_mb.apply(this,arguments)}};
  {const q=()=>{if(!S.running)try{menuBackdrop()}catch(e){console.warn(e)}};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",q);else q()}}
{const F=$i('mmFeat');if(F){const im=document.createElement('img');im.id='mmFP';im.alt='';F.insertBefore(im,F.firstChild)}
  if(typeof menuRefreshFeat==='function'){const _r=menuRefreshFeat;menuRefreshFeat=function(){const r=_r.apply(this,arguments);const k=MENU.trio[1],i=$i('mmFP');if(k&&i)i.src=PORTRAITS[k];return r};menuRefreshFeat()}}

/* ---------- hero choice ---------- */
{const mn=$i('menu'),cards=$i('cards');const box=document.createElement('div');box.id='pk';mn.insertBefore(box,cards);
  const t=(q,s)=>{const e=mn.querySelector(q);if(e)e.textContent=s};t('.mhead h1','Выбери героя');t('#menuSet','Настройки клавиш');
  const d=$i('diffScr');if(d){const h=d.querySelector('h1'),p=d.querySelector('.sub');if(h)h.textContent='Выбери сложность';if(p)p.textContent='Чем выше сложность, тем крепче враги и тем больше золота за звёзды.'}
  const INF=typeof HERO_INFO!=='undefined'?HERO_INFO:{},ks=[...['str','agi','int'].flatMap(a=>Object.keys(CLASSES).filter(k=>INF[k]&&INF[k].at===a)),...Object.keys(CLASSES).filter(k=>!INF[k])],nm=k=>typeof htName==='function'?htName(k):CLASSES[k].name;
  const K={k:null,s:1};const esc=s=>String(s==null?'':s);
  box.innerHTML=`<div class="pkTop"><div class="pkArt" id="pkArt"></div><div class="pkInf" id="pkInf"></div></div><div class="pkRow">${ks.map(k=>`<button class="pkT" data-k="${k}" style="--hc:${CLASSES[k].color}"><img src="${PORTRAITS[k]}" alt=""><span>${nm(k)}</span></button>`).join('')}</div>`;
  const desc=()=>{const c=CLASSES[K.k],L=[Object.assign({k:'П'},c.passive)].concat(c.sk),s=L[K.s]||L[1],j=a=>a&&a.length?a.join(' / '):'';$i('pkDs').innerHTML=`<b>${esc(s.n)}</b>${K.s?`${s.m?`<em>мана ${j(s.m)}</em>`:''}${s.cd?`<em>перезарядка ${j(s.cd)} с</em>`:''}`:'<em>пассивный навык</em>'}<br>${esc(s.d)}`;box.querySelectorAll('.hpSk').forEach((e,i)=>e.classList.toggle('on',i===K.s))};
  const show=k=>{if(!CLASSES[k])return;const c=CLASSES[k],h=INF[k]||{tags:[]},a=typeof ATTR!=='undefined'&&ATTR[h.at];if(K.k===k){box.querySelectorAll('.pkT').forEach(e=>e.classList.toggle('on',e.dataset.k===k));return}K.k=k;K.s=1;try{if(typeof hglEnsure==='function')hglEnsure(k)}catch(e){}
    box.style.setProperty('--hc',c.color);box.style.setProperty('--ac',a?a.c:'#ffcf6a');box.querySelectorAll('.pkT').forEach(e=>e.classList.toggle('on',e.dataset.k===k));$i('pkArt').innerHTML=`<img src="${PORTRAITS[k]}" alt=""><b>${nm(k)}</b>`;
    const L=[c.passive].concat(c.sk),as=c.cd?1/c.cd:1,B=(n,v,f,m)=>`<div><span>${n}</span><b>${v}</b><u><i style="width:${Math.max(6,Math.min(100,f/m*100))}%"></i></u></div>`;
    $i('pkInf').innerHTML=`<div class="pkHd">${a?`<span class="at">${ATTR_ICO[h.at]}${a.n}</span>`:''}<span>${h.mel==null?'':h.mel?'Ближний бой':'Дальний бой'}</span>${h.title?`<i>«${h.title}»</i>`:''}</div><div class="pkTags">${h.tags.map(x=>`<span>${x}</span>`).join('')}${(c.stats||[]).map(x=>`<span>${x}</span>`).join('')}</div>
      <div class="pkSt">${B('Здоровье',c.hp,c.hp,1000)}${B('Мана',c.mp,c.mp,400)}${B('Урон',c.dmg,c.dmg,60)}${B('Атак в секунду',as.toFixed(1),as,3)}${B('Броня',c.armor||0,c.armor||0,6)}${B('Скорость',c.spd,c.spd,8)}</div>
      <div class="pkSk">${L.map((s,i)=>`<button class="hpSk${i?'':' pas'}${s.ult?' ult':''}" data-s="${i}" title="${esc(s.n)}"><span class="k">${i?s.k:'П'}</span>${typeof htSkillIcon==='function'?htSkillIcon(k,i):''}</button>`).join('')}</div><div class="pkDs" id="pkDs"></div>
      <div class="pkGo"><button id="pkGo">В Подземелье</button><small>Enter — начать · ← → — другой герой</small></div>`;desc()};
  const go=()=>{initAudio();startGame(K.k,window.QUICK)};
  box.addEventListener('click',e=>{const q=e.target.closest('.pkT');if(q){initAudio();try{SFX.ui&&SFX.ui()}catch(_){}show(q.dataset.k);return}const s=e.target.closest('.hpSk');if(s){K.s=+s.dataset.s;desc();return}if(e.target.closest('#pkGo'))go()});
  box.addEventListener('dblclick',e=>{if(e.target.closest('.pkT'))go()});box.addEventListener('pointerover',e=>{const s=e.target.closest('.hpSk');if(s&&+s.dataset.s!==K.s){K.s=+s.dataset.s;desc()}});
  addEventListener('keydown',e=>{if(!mn.classList.contains('on')||S.running||$i('setScr').classList.contains('on'))return;const i=ks.indexOf(K.k);if(e.key==='ArrowRight'||e.key==='ArrowLeft'){show(ks[(i+(e.key==='ArrowRight'?1:ks.length-1))%ks.length]);e.preventDefault()}else if(e.key==='Enter'&&!e.repeat){e.preventDefault();go()}});
  new MutationObserver(()=>{if(mn.classList.contains('on')&&!K.op){K.op=1;let l=K.k;K.k=null;try{l=profGet().last.cls}catch(e){}show(CLASSES[l]?l:'tank')}else if(!mn.classList.contains('on'))K.op=0}).observe(mn,{attributes:true,attributeFilter:['class']});show('tank')}

/* ---------- lobby: two heroes on the panels, the bosses that wait below ---------- */
if(typeof lobbyRender==='function'){const foes=()=>{let won={};try{won=profGet().bosses||{}}catch(e){}const L=typeof TRAIN_BOSSES==='function'?TRAIN_BOSSES():[];const seen=new Set();
    return `<div class="lbFoes"><h3>Кто ждёт внизу</h3><div>${L.filter(b=>!seen.has(b.k)&&seen.add(b.k)).map(b=>{const s=(b.secret||b.k==='keeper')&&!won[b.k];return `<figure class="${s?'sec':won[b.k]?'won':''}"><img src="assets/bosses/${b.k}.jpg" alt=""><figcaption>${s?'Тайный':b.n}</figcaption></figure>`}).join('')}</div></div>`};
  const R=[0,1].map(()=>{const k=Object.keys(CLASSES);return k[Math.random()*k.length|0]});
  const _l=lobbyRender;lobbyRender=function(){const r=_l.apply(this,arguments),b=$i('lbBox');if(!b||!LOBBY.mode)return r;if(LOBBY.mode==='coop'&&!b.querySelector('.lbFoes'))b.insertAdjacentHTML('beforeend',foes());
    const P_=b.querySelectorAll('.lbIdle .lbPanel');if(P_.length&&!b.querySelector('.lbDuo')){const me=CLASSES[LOBBY.cls]?LOBBY.cls:'tank',o=R[0]===me?(R[1]===me?'wolf':R[1]):R[0];[[me,o],[o,me]].forEach((q,i)=>P_[i]&&P_[i].insertAdjacentHTML('afterbegin',`<div class="lbDuo"><img src="${PORTRAITS[q[0]]}" alt=""><img src="${PORTRAITS[q[1]]}" alt=""></div>`))}return r}}
/* the face of the boss stays in the panel */
if(typeof comicShow==='function'){const X={dragon:22,deadking:16,valdek:42,archangel:42,cardinal:74,keeper:58,leviathan:52,treant:46};const _c=comicShow;comicShow=function(b){const r=_c.apply(this,arguments);if(r){const n=b==='voidlord'?'cardinal':b,v=X[n],y={keeper:92,leviathan:88,dragon:78,firstgod:92,ashlord:70,valdek:74,cardinal:82,scorpion:66,hydra:40,archangel:62,deadking:52,treant:70,selena:12,bear3:22}[n];document.querySelectorAll('#cmStrip .cmP.boss').forEach(p=>{if(v!=null)p.style.setProperty('--bx',v+'%');if(y!=null)p.style.setProperty('--by',y+'%')})}return r}}
/* boss names of the training list lie over the picture */
if(typeof trainOpen==='function'){const _t=trainOpen;trainOpen=function(){const r=_t.apply(this,arguments);document.querySelectorAll('#trBosses button').forEach(b=>{[...b.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim()){const e=document.createElement('b');e.textContent=n.textContent;b.replaceChild(e,n)}})});return r}}

/* ---------- the shop: the trader himself, who comments on the deal ---------- */
{const sb=document.querySelector('#shop .shopBody');if(sb){const m=document.createElement('aside');m.id='shopMan';m.innerHTML=`<div class="pic"><img src="${PT}trader.webp" alt=""><b>Мандрівний торговець</b></div><div class="say" id="shopSay"></div>`;sb.insertBefore(m,sb.firstChild);
  const L={hi:['Заходь, заходь! Внизу такого не знайдеш.','О, живий покупець! Це тут рідкість.','Дивись, торкай, купуй. Не купуєш — не торкай.','Ліхтар мій, товар чесний, ціни… майже теж.'],buy:['Гарний вибір! Попередній власник теж так казав.','Забирай. Гарантія — до першого боса.','Золото дзвенить, серце співає!','Оце діло! Носи й не вмирай.'],sell:['Хм… половину ціни. Воно ж ношене!','Беру. Комусь та згодиться.','Подряпане… але беру, бо ти мені подобаєшся.'],poor:['Без золота — тільки поради. Порада: принеси золото.','Борг? Тут, унизу? Дуже смішно.']};
  const say=k=>{const e=$i('shopSay');if(!e)return;let s;do{s=L[k][Math.random()*L[k].length|0]}while(s===e.dataset.s&&L[k].length>1);e.dataset.s=s;e.textContent='«'+s+'»';e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')};say('hi');
  const _o=openShop;openShop=function(){const r=_o.apply(this,arguments);G=S.gold;say('hi');return r};let G=0;const _r=renderShop;renderShop=function(){const r=_r.apply(this,arguments);if(S.shop&&S.gold!==G){say(S.gold<G?'buy':'sell');G=S.gold}return r};
  $i('shop').addEventListener('click',e=>{const b=e.target.closest('[data-buy],[data-cons]');if(!b)return;const g=S.gold;setTimeout(()=>{const t=$i('shopMsg');if(S.shop&&S.gold===G&&g===G&&t&&t.textContent)say('poor')},60)})}}
})();
