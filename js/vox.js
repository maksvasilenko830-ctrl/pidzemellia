/* =====================================================================
   VOX — озвучка: реплики боссов и героев (записи из assets/voice)
   vox('cardinal.intro',{pri,queue,who,cd}) — одна дорожка речи, очередь
   до двух реплик, приоритеты (босс перебивает героя, смерть босса — всё),
   субтитры-комикс с портретом. Громкость: «Реплики героев и боссов»
   (PREFS.vox) поверх шины голосов (PREFS.voice); PREFS.subs — субтитры.
   При запуске из файла клипы берутся из js/voxdata.js (fetch там закрыт).
   ===================================================================== */
const VOX_CLIPS={"cardinal.intro":["cardinal_intro.mp3","Я запер эти врата изнутри.",3.37],"cardinal.name":["cardinal_name.mp3","Имя! Я вырезал его из себя!",3.09],"cardinal.bell":["cardinal_bell.mp3","Слушай, колокол! Один, два, три, тьма.",6.83],"cardinal.seal":["cardinal_seal.mp3","Последняя печать не падёт!",3.01],"cardinal.kill":["cardinal_kill.mp3","Ещё одна душа за закрытой дверью.",3.29],"cardinal.death":["cardinal_death.mp3","Тишина. Наконец-то тишина.",4.67],"deadking.intro":["deadking_intro.mp3","На колени! Мои подданные давно ждут тебя.",4.03],"deadking.summon":["deadking_summon.mp3","Встаньте, мёртвые! Ваш король зовёт.",3.69],"deadking.phase":["deadking_phase.mp3","Думал, меня можно убить дважды?",3.49],"deadking.kill":["deadking_kill.mp3","Добро пожаловать в войско, солдат.",3.11],"deadking.death":["deadking_death.mp3","Корона — лишь прах.",3.03],"firstgod.intro":["firstgod_intro.mp3","Я был здесь до первого рассвета.",3.93],"firstgod.rage":["firstgod_rage.mp3","Мир родился из моего гнева!",3.03],"firstgod.phase":["firstgod_phase.mp3","Склонись перед первым!",2.87],"firstgod.kill":["firstgod_kill.mp3","Тебя никогда не существовало.",3.37],"firstgod.death":["firstgod_death.mp3","Даже боги падают.",3.0],"archer.start":["archer_start.mp3","Тихо. Слышишь? Это дрожит моя добыча.",3.93],"archer.ult":["archer_ult.mp3","Ливень стрел!",1.53],"archer.kill":["archer_kill.mp3","Прямо между глаз.",1.87],"archer.hurt":["archer_hurt.mp3","Ай! Это была моя любимая куртка.",3.03],"archer.low":["archer_low.mp3","Нет, ещё одна стрела, всего одна.",4.09],"archer.win":["archer_win.mp3","Ха! И это всё, на что ты способен?",2.85],"tank.start":["tank_start.mp3","Становись за мной. Здесь никто не пройдёт.",3.41],"tank.skill":["tank_skill.mp3","Стена не падёт!",2.41],"tank.ult":["tank_ult.mp3","Щит тоже бьёт.",1.71],"tank.hurt":["tank_hurt.mp3","И это удар? Бей сильнее!",2.73],"tank.low":["tank_low.mp3","Ещё стою.",2.21],"tank.win":["tank_win.mp3","Стоим, как и обещал.",2.18],"assassin.start":["assassin_start.mp3","Меня здесь нет и никогда не было.",3.47],"assassin.ult":["assassin_ult.mp3","Не успеешь моргнуть!",1.99],"assassin.kill":["assassin_kill.mp3","Тише, уже всё.",2.21],"assassin.hurt":["assassin_hurt.mp3","Увидел меня? Молодец. Зря.",3.17],"assassin.skill":["assassin_skill.mp3","Тень, спрячь меня.",2.09],"assassin.win":["assassin_win.mp3","Даже не вспотел.",1.39],"mage.start":["mage_start.mp3","Так, кто тут замёрз? Сейчас согрею.",3.33],"mage.skill":["mage_skill.mp3","Горите все!",1.77],"mage.kill":["mage_kill.mp3","Хорошо горит.",1.69],"mage.hurt":["mage_hurt.mp3","Эй! Огонь тут моё дело.",2.63],"mage.low":["mage_low.mp3","Угольки ещё тлеют.",2.57],"mage.win":["mage_win.mp3","Пепел — моя любимая работа.",2.57],"necro.start":["necro_start.mp3","Мёртвые шепчут, и все говорят о тебе.",3.65],"necro.skill":["necro_skill.mp3","Восстаньте, слуги мои!",2.31],"necro.kill":["necro_kill.mp3","Ещё одна кость в коллекцию.",2.21],"necro.hurt":["necro_hurt.mp3","Бой — это для живых.",2.37],"necro.low":["necro_low.mp3","Смерть, не сейчас. Мы же друзья.",3.71],"necro.win":["necro_win.mp3","Не волнуйся, ты мне ещё послужишь.",2.92],"zeus.start":["zeus_start.mp3","Слышишь гром? Это я поздоровался.",3.51],"zeus.ult":["zeus_ult.mp3","Гнев Олимпа!",2.07],"zeus.kill":["zeus_kill.mp3","Ха-ха! Молния не промахивается.",3.09],"zeus.hurt":["zeus_hurt.mp3","Ты посмел ударить небо?",2.19],"zeus.low":["zeus_low.mp3","Туча ещё не пуста.",2.63],"zeus.win":["zeus_win.mp3","Гроза прошла, можете дышать.",2.51],"dragon.intro":["dragon_intro.mp3","",0],"dragon.rage":["dragon_rage.mp3","",0],"dragon.eclipse":["dragon_eclipse.mp3","",0],"dragon.kill":["dragon_kill.mp3","",0],"dragon.death":["dragon_death.mp3","",0]};
const VOX_RU={tank:'Танк',assassin:'Убийца',archer:'Лучница',mage:'Маг',necro:'Некромант',zeus:'Громовержец',earth:'Геомант',air:'Аэромантка',matter:'Маг материи',
  sword2:'Мечник',exile:'Изгнанник',mech:'Механик',vamp:'Вампир',wolf:'Оборотень'};
const VOX_WHO={cardinal:{n:'Кардинал Пустоты',c:'#b98cff'},deadking:{n:'Король Бессмертных',c:'#ff6a52'},firstgod:{n:'Первый Бог',c:'#ffa040'},dragon:{n:'Ледяной дракон',c:'#9fe0ff'}};
/* which hero skill (0..3 = Z X C V) has its own line */
const VOX_HERO={tank:{2:'skill',3:'ult'},archer:{3:'ult'},assassin:{1:'skill',3:'ult'},mage:{2:'skill',3:'skill'},necro:{0:'skill',3:'skill'},zeus:{3:'ult'}};
/* bosses: what to say on a phase change, on a skill, on the hero's death and on their own death */
const VOX_BOSS={
  cardinal:{ph:b=>b._ph||0,at:{1:'name',3:'seal'}},
  deadking:{ph:b=>b.revived?1:0,at:{1:'phase'},act:{command:'summon'}},
  firstgod:{ph:b=>b.phase||1,at:{2:'phase',3:'rage'}},
  dragon:{ph:b=>b.p2?1:0,at:{1:'rage'},tick(b,st){const sky=b.st==='skyPrep'||b.st==='skyUp';if(sky&&!st.sky)vox('dragon.eclipse',{pri:3,who:b,cd:12,queue:true,ttl:5000});st.sky=sky}}};
const VOX={buf:{},raw:{},cur:null,q:[],last:{},heroT:0,boss:null,bst:{},gain:null,subTok:null,prev:null};
if(PREFS.vox==null)PREFS.vox=1;if(PREFS.subs==null)PREFS.subs=true;
const voxSpk=k=>k.split('.')[0];
function voxBytes(file){if(VOX.raw[file])return VOX.raw[file];let p;
  if(location.protocol==='file:')p=new Promise((res,rej)=>{const go=()=>{const s=window.VOX_DATA&&VOX_DATA[file];if(!s)return rej(0);const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);res(u.buffer)};
    if(window.VOX_DATA)return go();let sc=document.getElementById('voxDataJs');if(!sc){sc=document.createElement('script');sc.id='voxDataJs';sc.src='js/voxdata.js';document.head.appendChild(sc)}
    sc.addEventListener('load',go);sc.addEventListener('error',()=>rej(0))});
  else p=fetch('assets/voice/'+file).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()});
  VOX.raw[file]=p;p.catch(()=>{delete VOX.raw[file]});return p}
function voxLoad(key){const c=VOX_CLIPS[key];if(!c||!AC)return Promise.reject(0);if(VOX.buf[key])return Promise.resolve(VOX.buf[key]);
  return voxBytes(c[0]).then(b=>new Promise((res,rej)=>AC.decodeAudioData(b.slice(0),res,rej))).then(d=>{VOX.buf[key]=d;return d})}
function voxPreload(spk){return Promise.all(Object.keys(VOX_CLIPS).filter(k=>voxSpk(k)===spk).map(k=>voxLoad(k).catch(()=>null)))}
function voxDrop(keep){for(const k in VOX.buf)if(!keep.includes(voxSpk(k)))delete VOX.buf[k]}
function voxBus(){if(!AC)return null;if(typeof slRoute==='function')slRoute();if(!VOX.gain){VOX.gain=AC.createGain();VOX.gain.connect((typeof SL!=='undefined'&&SL.vbus)||master)}
  VOX.gain.gain.value=(PREFS.vox??1)*1.3;return VOX.gain}
const voxOn=()=>!!AC&&!muted&&(PREFS.vox??1)>0&&(PREFS.voice??1)>0;
function voxCan(key,o={}){return !!VOX_CLIPS[key]&&voxOn()&&!(o.cd&&performance.now()-(VOX.last[key]||-1e9)<o.cd*1000)}
/* main entry: returns true if the line was started or queued */
function vox(key,o={}){const c=VOX_CLIPS[key];if(!c||!voxCan(key,o))return false;const now=performance.now(),pri=o.pri||1,cur=VOX.cur;
  if(cur&&cur.end>now){if(pri>cur.pri||o.force)voxStop(true);
    else{if(o.queue){VOX.q=VOX.q.filter(e=>e.exp>now);if(cur.key!==key&&!VOX.q.some(e=>e.key===key)&&VOX.q.length<2)VOX.q.push({key,o,exp:now+(o.ttl||6000)});return true}return false}}
  VOX.last[key]=now;const it={key,pri,end:now+c[2]*1000+2700};VOX.cur=it;
  voxLoad(key).then(buf=>{if(VOX.cur!==it)return;if(performance.now()-now>(o.maxWait||2500)){VOX.cur=null;return}const bus=voxBus();if(!bus){VOX.cur=null;return}
    const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf;s.connect(g);g.connect(bus);s.start();it.src=s;it.g=g;it.end=performance.now()+buf.duration*1000+150;
    s.onended=()=>{if(VOX.cur===it){VOX.cur=null;voxNext()}};voxSub(key,c,buf.duration);voxBlock(o.who,buf.duration)}).catch(()=>{if(VOX.cur===it)VOX.cur=null});
  return true}
function voxStop(keepSub){const c=VOX.cur;VOX.cur=null;if(c&&c.src){try{c.g.gain.setTargetAtTime(0,AC.currentTime,.04);c.src.stop(AC.currentTime+.18)}catch(e){}}if(!keepSub)voxSubHide()}
function voxNext(){const now=performance.now();VOX.q=VOX.q.filter(e=>e.exp>now);const e=VOX.q.shift();if(e)setTimeout(()=>vox(e.key,Object.assign({},e.o,{queue:false})),e.o.delay||250)}
/* the generic text bubbles stay quiet for a speaker while their recorded line plays */
function voxBlock(who,dur){if(!who||typeof CO==='undefined')return;try{CO.src.set(who,performance.now()+dur*1000+1200)}catch(e){}}
/* ---------- subtitles: a comic panel with the speaker's portrait ---------- */
function voxSubEl(){let d=document.getElementById('voxSub');if(d)return d;const st=document.createElement('style');st.textContent=`
#voxSub{position:fixed;left:50%;bottom:clamp(192px,27vh,250px);transform:translate(-50%,16px);display:flex;align-items:stretch;max-width:min(700px,92vw);min-width:min(340px,90vw);opacity:0;pointer-events:none;z-index:46;transition:opacity .2s,transform .25s cubic-bezier(.2,.9,.3,1.2);filter:drop-shadow(0 8px 16px rgba(0,0,0,.65))}
#voxSub.on{opacity:1;transform:translate(-50%,0)}
#voxSub .vxPic{flex:0 0 86px;height:86px;align-self:center;position:relative;z-index:2;background:radial-gradient(circle at 50% 35%,var(--vc),#0c0810 78%);border:2px solid var(--vc);clip-path:polygon(0 0,100% 0,86% 100%,0 100%);overflow:hidden}
#voxSub .vxPic img{width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block}
#voxSub .vxBody{flex:1;margin-left:-14px;padding:9px 20px 11px 26px;background:linear-gradient(100deg,rgba(16,10,20,.96),rgba(22,13,28,.9));border:2px solid var(--vc);clip-path:polygon(14px 0,100% 0,calc(100% - 14px) 100%,0 100%);position:relative}
#voxSub .vxBody:before{content:'';position:absolute;inset:3px;border:1px solid rgba(255,255,255,.07);clip-path:inherit;pointer-events:none}
#voxSub .vxName{display:inline-block;font:900 12px/1 'Trebuchet MS',Verdana,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#14090c;background:var(--vc);padding:5px 12px 4px;transform:skewX(-14deg);margin-bottom:7px;box-shadow:3px 3px 0 rgba(0,0,0,.55)}
#voxSub .vxText{font:600 clamp(16px,2.2vw,20px)/1.32 Georgia,'Times New Roman',serif;color:#fff;text-shadow:0 2px 0 #000,0 0 12px rgba(0,0,0,.8);min-height:1.32em}
#voxSub.hero{flex-direction:row-reverse}#voxSub.hero .vxPic{clip-path:polygon(0 0,100% 0,100% 100%,14% 100%)}
#voxSub.hero .vxBody{margin-left:0;margin-right:-14px;padding:9px 26px 11px 20px;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 100%,14px 100%);text-align:right}
#voxSub.boss .vxText{font-style:italic}`;document.head.appendChild(st);
  d=document.createElement('div');d.id='voxSub';d.innerHTML='<div class="vxPic"><img alt=""></div><div class="vxBody"><div class="vxName"></div><div class="vxText"></div></div>';document.body.appendChild(d);return d}
function voxSub(key,c,dur){if(PREFS.subs===false||!c[1]||!S.running)return;const spk=voxSpk(key),w=VOX_WHO[spk],hero=!w,d=voxSubEl();
  const col=hero?((CLASSES[spk]&&CLASSES[spk].color)||'#ffd27a'):w.c,ev=key.split('.')[1]||'',emo={hurt:'sad',low:'shock',win:'smile',kill:'smile',skill:'angry',ult:'angry',start:'calm'}[ev]||'calm',pic=hero?'assets/anime/'+spk+'_'+emo+'.webp':'assets/bosses/'+spk+'.jpg';
  const box=d.querySelector('.vxPic'),img=box.querySelector('img');box.style.display=pic?'':'none';if(pic){img.onerror=()=>{box.style.display='none'};img.src=pic}
  d.style.setProperty('--vc',col);d.classList.toggle('hero',hero);d.classList.toggle('boss',!hero);d.querySelector('.vxName').textContent=hero?(VOX_RU[spk]||spk):w.n;
  const tx=d.querySelector('.vxText'),full=c[1],T=Math.min(dur*.7,Math.max(.45,full.length*.042))*1000,t0=performance.now(),tok=VOX.subTok={};tx.textContent='';d.classList.add('on');
  const step=()=>{if(VOX.subTok!==tok)return;const k=Math.min(1,(performance.now()-t0)/T);tx.textContent=full.slice(0,Math.ceil(full.length*k));if(k<1)setTimeout(step,30)};step();
  clearTimeout(VOX.subHideT);VOX.subHideT=setTimeout(()=>{if(VOX.subTok===tok)d.classList.remove('on')},dur*1000+900)}
function voxSubHide(){VOX.subTok=null;const d=document.getElementById('voxSub');if(d)d.classList.remove('on')}
/* preview for menus (hero pages): plays one line, no subtitles */
function voxPreview(key,btn){if(typeof initAudio==='function')initAudio();if(!AC||!VOX_CLIPS[key])return;if(VOX.prev){try{VOX.prev.stop()}catch(e){}VOX.prev=null}
  document.querySelectorAll('.vxPlay.on').forEach(b=>b.classList.remove('on'));if(btn)btn.classList.add('on');
  voxLoad(key).then(buf=>{const bus=voxBus();if(!bus)return;const s=AC.createBufferSource();s.buffer=buf;s.connect(bus);s.start();VOX.prev=s;s.onended=()=>{if(VOX.prev===s)VOX.prev=null;if(btn)btn.classList.remove('on')}}).catch(()=>{if(btn)btn.classList.remove('on')})}
function voxLines(spk){return Object.keys(VOX_CLIPS).filter(k=>voxSpk(k)===spk&&VOX_CLIPS[k][1]).map(k=>({key:k,t:VOX_CLIPS[k][1]}))}
/* ---------- hero lines ---------- */
function voxHero(ev,o={}){if(!P||(P.dead&&ev!=='win')||P.form||S.cine)return false;const key=P.cls+'.'+ev;if(!VOX_CLIPS[key])return false;const now=performance.now();
  if(!o.force&&now-VOX.heroT<(o.gap??7000))return false;const ok=vox(key,Object.assign({pri:ev==='ult'?2:1,who:P},o));if(ok)VOX.heroT=now;return ok}
{const _us=useSkill;useSkill=function(i){const ev=P&&VOX_HERO[P.cls]&&VOX_HERO[P.cls][i],pre=P?{c:P.cds[i+1],n:P.chg&&P.chg[i+1]?P.chg[i+1].n:null}:null;
  const key=ev&&P.cls+'.'+ev,cdk=ev==='ult'?14:22,will=ev&&voxCan(key,{cd:cdk})&&(ev==='ult'||Math.random()<.6);
  if(will&&typeof CO!=='undefined')CO.src.set(P,performance.now()+1800);
  const r=_us.apply(this,arguments);
  if(will&&P&&pre&&(P.cds[i+1]>pre.c+.01||(pre.n!=null&&P.chg[i+1]&&P.chg[i+1].n<pre.n)))voxHero(ev,{cd:cdk,gap:ev==='ult'?2500:6000});return r}}
{const _km=killMob;killMob=function(m,silent,...a){const ok=m&&!m.dead&&!silent&&m.def&&!m.def.prop&&!m.def.boss;const r=_km(m,silent,...a);
  if(ok&&m.dead&&!S.duel&&P&&!P.dead){const ch=m.def.mini?.8:.03;if(Math.random()<ch)voxHero('kill',{cd:m.def.mini?16:35})}return r}}
{const _hp=hurtPlayer;hurtPlayer=function(d,o={}){const h0=P&&!P.dead?P.hp:null;const r=_hp(d,o);
  if(h0!=null&&P&&!P.dead){const mx=P.maxHp||1,lost=h0-P.hp;if(P.hp<mx*.3&&h0>=mx*.3)voxHero('low',{cd:45,gap:3000});else if(lost>=mx*.16&&Math.random()<.6)voxHero('hurt',{cd:30})}return r}}
{const _sg=startGame;startGame=function(cls,quick){voxStop();VOX.q=[];VOX.boss=null;VOX.heroT=0;const r=_sg(cls,quick);const ep=RUN.ep;
  if(P){voxDrop([P.cls]);voxPreload(P.cls);setTimeout(()=>{if(RUN.ep===ep&&S.running&&P&&!S.boss)voxHero('start',{force:1})},2600)}return r}}
{const _tm=toMenu;toMenu=function(){voxStop();VOX.q=[];VOX.boss=null;const r=_tm.apply(this,arguments);voxDrop([]);return r}}
/* ---------- boss lines ---------- */
function voxBossFor(b){return b&&b.type&&VOX_BOSS[b.type]&&VOX_CLIPS[b.type+'.intro']?VOX_BOSS[b.type]:null}
function voxTick(){if(!S.running)return;if(VOX.cur&&performance.now()>VOX.cur.end+600){VOX.cur=null;voxNext()}const b=S.boss&&!S.boss.dead?S.boss:null;
  if(b!==VOX.boss){VOX.boss=b;VOX.bst={};const cfg=voxBossFor(b);if(cfg){b._slA=1;b._slP2=1;const ep=RUN.ep,t0=performance.now();
      voxPreload(b.type).then(()=>{if(RUN.ep===ep&&S.boss===b&&!b.dead&&performance.now()-t0<6000)vox(b.type+'.intro',{pri:3,who:b,force:1})})}}
  const cfg=voxBossFor(b);if(!cfg)return;const st=VOX.bst;
  const ph=cfg.ph(b);if(st.ph==null)st.ph=ph;else if(ph!==st.ph){const k=cfg.at&&cfg.at[ph];st.ph=ph;if(k)vox(b.type+'.'+k,{pri:4,who:b,queue:true,ttl:8000})}
  const a=b.act;if(a&&a!==st.act){st.act=a;const k=cfg.act&&cfg.act[a.name];if(k)vox(b.type+'.'+k,{pri:3,who:b,cd:18,queue:true,ttl:5000})}else if(!a)st.act=null;
  if(cfg.tick)cfg.tick(b,st)}
{const _u=update;update=function(dt){_u(dt);try{voxTick()}catch(e){}}}
if(typeof cardThreeBells==='function'){const _f=cardThreeBells;cardThreeBells=function(m){const r=_f(m);if(r)vox('cardinal.bell',{pri:3,who:m,cd:25,queue:true,ttl:5000});return r}}
{const _pd=playerDie;playerDie=function(msg){const was=P&&P.dead;const r=_pd.apply(this,arguments);const b=S.boss;
  if(P&&P.dead&&!was&&b&&!b.dead&&voxBossFor(b))vox(b.type+'.kill',{pri:4,who:b,force:1});return r}}
{const _bd=bossDead;bossDead=function(m,...a){const cfg=voxBossFor(m);let wait=1600;
  if(cfg){VOX.q=[];vox(m.type+'.death',{pri:5,force:1,who:m});wait=(VOX_CLIPS[m.type+'.death'][2]||3)*1000+500}
  if(P&&!P.dead&&VOX_CLIPS[P.cls+'.win']){if(typeof CO!=='undefined')CO.src.set(P,performance.now()+wait+800);const ep=RUN.ep;
    setTimeout(()=>{if(RUN.ep===ep&&P&&!P.dead)voxHero('win',{force:1,pri:2,queue:true})},wait)}
  return _bd(m,...a)}}
/* ---------- settings: lines volume + subtitles ---------- */
{const after=document.getElementById('callChk');if(after&&!document.getElementById('volVox')){const lab=after.closest('label');
  const v=document.createElement('div');v.className='sl';v.innerHTML='<span>Реплики героев и боссов</span><input type="range" id="volVox" min="0" max="1" step="0.05">';lab.after(v);
  const c=document.createElement('label');c.className='chk';c.innerHTML='<input type="checkbox" id="subChk"> Субтитры реплик';v.after(c);
  const vv=document.getElementById('volVox'),cc=document.getElementById('subChk');vv.value=PREFS.vox;cc.checked=PREFS.subs!==false;
  vv.oninput=e=>{PREFS.vox=+e.target.value;if(VOX.gain)VOX.gain.gain.value=PREFS.vox*1.3;savePrefs()};vv.onchange=()=>voxPreview('tank.start');
  cc.onchange=e=>{PREFS.subs=e.target.checked;savePrefs();if(!PREFS.subs)voxSubHide()}}}
{const _rs=renderSettings;renderSettings=function(){_rs();const vv=document.getElementById('volVox'),cc=document.getElementById('subChk');if(vv)vv.value=PREFS.vox;if(cc)cc.checked=PREFS.subs!==false}}
