/* ===== SURVIVAL — «Выживание» =====
   One huge map, endless waves. Every wave is harder; every 2nd wave brings mini-bosses, every 5th a boss of one
   of the lands. Between waves there is a short rest: the merchant stands in the middle of the map (quick buy works
   here too). Random events: gold rush, blood moon, the horde, treasure chests. Three lives; the record (time,
   wave, kills) is kept for every hero. */
const SV={W:104,D:78,WAVE:45,REST:12,BOSSES:['treant','scorpion','bear3','ashlord','valdek','deadking','hydra','archangel'],
  LANDS:['forest','desert','winter','swamp','ashen','crystal','dead','blood','celestial'],MIX:['forest','desert','winter']};
const SV_EV={
  gold:{n:'Золотая лихорадка',d:'Золото ×2 всю волну',c:'#ffd166'},
  moon:{n:'Кровавая луна',d:'Враги быстрее, золото ×1.5',c:'#ff5050'},
  horde:{n:'Орда',d:'Врагов вдвое больше, но они слабее',c:'#c0a080'},
  chest:{n:'Клады',d:'На карте появились сундуки — смотри на мини-карту',c:'#ffe080'}};
function svRec(){try{return JSON.parse(localStorage.getItem('pdz_surv_v1')||'{}')}catch(e){return {}}}
function svSaveRec(r){try{localStorage.setItem('pdz_surv_v1',JSON.stringify(r))}catch(e){}}
function svTime(t){t=Math.floor(t);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
/* ---------- start ---------- */
function survStart(){
  const land=pick(SV.LANDS);STAGE_BIOME[0]=land;S.stage=1;S.room=1;S.lives=3;S.gold=Math.max(S.gold||0,250);
  S.surv={t:0,wave:0,state:'rest',left:6,kills:0,land,ev:null,goldMul:1,boss:null,spawnT:0,quota:0,chests:[],best:(svRec()[P.cls]||null)};
  clearParticles&&clearParticles();mobs.slice().forEach(m=>killMob(m,true));
  buildArea(SV.W,SV.D,'room',land);
  for(let i=0;i<3;i++)try{scatterProps(land,false)}catch(e){}
  const mc=buildMerchant();mc.position.set(0,groundY(0,-2),-2);world.add(mc);A.merchant=mc;A.obst.push({x:0,z:-2,r:1.2});
  A.exitOpen=false;P.x=0;P.z=3;P.dead=false;P.hp=P.maxHp;P.mana=P.maxMana;
  S.phase='surv';S.boss=null;$('bossWrap').style.display='none';
  try{setWeather(rollWeather(land,'room'))}catch(e){}
  try{if(typeof setTheme==='function')setTheme(land)}catch(e){}
  try{shaderWarmup()}catch(e){}
  banner('Выживание',BIOMES[land].name+' · продержись как можно дольше');svMiniInit();
}
/* ---------- the pools ---------- */
function svPool(){const s=S.surv,lands=[s.land];if(s.wave>=5)lands.push(SV.MIX[(s.wave>>2)%3]);if(s.wave>=9)lands.push(pick(SV.MIX));
  const B=BIOMES[pick(lands)];const M=B.mobs;const r=Math.random();
  return (M.brute&&r<.08)?M.brute:r<.32?M.ranged:r<.52?M.fast:M.basic}
function svElite(){const B=BIOMES[Math.random()<.6?S.surv.land:pick(SV.MIX)];const L=[].concat(B.elites||[],B.elite?[B.elite]:[]).filter(k=>MOB[k]);return L.length?pick(L):null}
function svSpot(near){for(let i=0;i<30;i++){const a=rnd(0,TAU),r=near?rnd(13,21):rnd(8,SV.W/2-4);let x=(near?P.x:0)+Math.cos(a)*r,z=(near?P.z:0)+Math.sin(a)*r*(near?1:.72);
    x=clamp(x,-A.w/2+2,A.w/2-2);z=clamp(z,-A.d/2+2,A.d/2-2);if(Math.hypot(x-P.x,z-P.z)>(near?11:9))return {x,z}}return {x:clamp(P.x+15,-A.w/2+2,A.w/2-2),z:P.z}}
function svScale(m){const s=S.surv;if(!s||m.def.prop)return;const w=s.wave,k=1+.13*Math.max(0,w-12)+.04*Math.max(0,w-4);
  const horde=s.ev==='horde'&&!m.def.boss&&!m.def.mini?.6:1;m.hp*=k*horde;m.maxHp*=k*horde;m.dmg*=1+.08*Math.max(0,w-12);
  if(s.ev==='moon'&&!m.def.boss)m.spd*=1.3}
/* ---------- waves ---------- */
function svWaveStart(){const s=S.surv;s.wave++;s.state='fight';s.left=SV.WAVE;S.stage=Math.min(4,1+Math.floor((s.wave-1)/4));
  s.ev=null;s.goldMul=1;const boss=s.wave%5===0;
  if(!boss&&s.wave>=3&&Math.random()<.55){s.ev=pick(Object.keys(SV_EV));if(s.ev==='gold')s.goldMul=2;if(s.ev==='moon')s.goldMul=1.5;if(s.ev==='chest')for(let i=0;i<3;i++)svChest()}
  s.quota=Math.round((16+s.wave*6)*(s.ev==='horde'?2:1));s.spawned=0;s.spawnT=1;
  if(s.wave>=2&&s.wave%2===0)for(let i=0;i<1+Math.floor(s.wave/6);i++){const k=svElite();if(k){const p=svSpot(1);const m=spawnMob(k,p.x,p.z);svScale(m)}}
  if(boss){const k=SV.BOSSES[(s.wave/5-1)%SV.BOSSES.length];if(MOB[k]){const p=svSpot(1);try{const m=spawnMob(k,p.x,p.z);svScale(m);s.boss=m;S.boss=m;
      $('bossWrap').style.display='block';const h=document.querySelector('#bossWrap h3');if(h)h.textContent=m.def.name;s.left=999}catch(e){console.warn('surv boss',k,e)}}}
  const ev=s.ev&&SV_EV[s.ev];banner((boss?'Волна '+s.wave+' · БОСС':'Волна '+s.wave),ev?ev.n+' — '+ev.d:boss?(s.boss?s.boss.def.name:''):'Враги идут со всех сторон');try{SFX.roar()}catch(e){}}
function svWaveEnd(){const s=S.surv;s.state='rest';s.left=SV.REST;s.ev=null;s.goldMul=1;
  const g=Math.round((60+s.wave*25)*(1+.1*((S.diff||2)-2))/10)*10;S.gold+=g;svChest();
  banner('Волна '+s.wave+' выдержана','+'+g+' золота · отдых '+SV.REST+' с, торговец в центре');try{SFX.cap()}catch(e){}}
function svChest(){const p=svSpot(0);try{const m=spawnMob('chest',p.x,p.z);S.surv.chests.push(m)}catch(e){}}
function svTick(dt){const s=S.surv;if(!s||P.dead&&S.lives<=0)return;s.t+=dt;
  s.chests=s.chests.filter(c=>!c.dead);
  if(s.state==='rest'){s.left-=dt;if(s.left<=0)svWaveStart();return}
  if(s.boss&&s.boss.dead){s.boss=null;S.boss=null;$('bossWrap').style.display='none';s.left=Math.min(s.left,4)}
  if(!s.boss)s.left-=dt;
  const alive=mobs.filter(m=>!m.dead&&!m.def.prop).length,cap=Math.min(70,20+s.wave*4);
  s.spawnT-=dt;if(s.spawnT<=0&&(s.spawned<s.quota||alive<6+s.wave)){s.spawnT=Math.max(.3,1.3-.05*s.wave);const n=1+Math.floor(Math.random()*(2+s.wave/4));const p=svSpot(1);
    for(let i=0;i<n&&alive+i<cap;i++){const m=spawnMob(svPool(),p.x+rnd(-1.5,1.5),p.z+rnd(-1.5,1.5));svScale(m);s.spawned++}}
  if(s.left<=0&&!s.boss)svWaveEnd()}
/* ---------- hooks into the game ---------- */
{const _u=update;update=function(dt){_u.apply(this,arguments);if(S.surv&&S.phase==='surv'&&S.running&&!S.over)try{svTick(dt)}catch(e){if(!SV.err){SV.err=1;console.error('survival',e)}}}}
{const _sg=startGame;startGame=function(cls,quick){S.surv=null;const r=_sg.apply(this,arguments);if(window.SURV&&!S.coop&&!S.training&&!quick)try{survStart()}catch(e){console.error('survival start',e)}return r}}
{const _g=ecoGold;ecoGold=function(m){const g=_g(m);return S.surv&&!m.def.prop?Math.round(g*(S.surv.goldMul||1)):g}}
{const _k=killMob;killMob=function(m,silent){const was=m&&!m.dead;const r=_k.apply(this,arguments);if(was&&S.surv&&!silent&&!m.def.prop)S.surv.kills++;return r}}
{const _bd=bossDead;bossDead=function(m){if(!S.surv)return _bd.apply(this,arguments);S.boss=null;$('bossWrap').style.display='none';banner(m.def.name+' повержен!','+'+(m._gold||0)+' золота');try{SFX.cap()}catch(e){}}}
{const _pd=playerDie;playerDie=function(msg){const r=_pd.apply(this,arguments);if(S.surv&&S.lives>0)timers.push({t:1.85,fn:()=>{P.x=0;P.z=3;mobs.forEach(m=>{if(!m.def.boss&&!m.def.prop&&Math.hypot(m.x,m.z-3)<10)killMob(m,true)})}});return r}}
{const _go=gameOver;gameOver=function(win){_go.apply(this,arguments);const s=S.surv;if(!s)return;
  const rec=svRec(),old=rec[P.cls],cur={t:Math.floor(s.t),wave:s.wave,kills:s.kills,lvl:P.lvl};const better=!old||cur.wave>old.wave||cur.wave===old.wave&&cur.t>old.t;if(better){rec[P.cls]=cur;svSaveRec(rec)}
  $('overT').textContent=better?'Новый рекорд!':'Выживание окончено';
  $('overP').textContent=`${P.c.name}: продержался ${svTime(s.t)}, волна ${s.wave}, убито ${s.kills}, уровень ${P.lvl}.`+(old&&!better?` Рекорд: ${svTime(old.t)}, волна ${old.wave}.`:'')}}
{const _tm=toMenu;toMenu=function(){window.SURV=0;if(S.surv)S.surv=null;svMiniHide();return _tm.apply(this,arguments)}}
/* top of the screen: wave, time, rest */
{const _uh=updateHud;updateHud=function(){_uh.apply(this,arguments);const s=S.surv;if(!s||!P)return;
  $('stageTxt').textContent='Выживание · Волна '+Math.max(1,s.wave)+(s.best?' · рекорд: волна '+s.best.wave+' / '+svTime(s.best.t):'');
  const tm=$('timer');tm.textContent=svTime(s.t);tm.className='';
  const ev=s.ev&&SV_EV[s.ev];$('obj').innerHTML=s.state==='rest'?`<span style="color:#80e0a0">Отдых ${Math.ceil(s.left)} с — торговец в центре карты</span>`
    :(s.boss?`<span style="color:#ff8a70">Убей босса: ${s.boss.def.name}</span>`:`До конца волны ${Math.ceil(Math.max(0,s.left))} с`)+(ev?` · <b style="color:${ev.c}">${ev.n}</b>`:'')+` · убито ${s.kills}`;
  svMiniDraw()}}
/* ---------- minimap ---------- */
function svMiniInit(){let c=document.getElementById('svMini');if(!c){c=document.createElement('canvas');c.id='svMini';c.width=200;c.height=150;
  c.style.cssText='position:absolute;right:14px;bottom:110px;width:200px;height:150px;border-radius:10px;border:2px solid #3a2e44;background:rgba(10,8,14,.72);pointer-events:none;z-index:4';
  (document.getElementById('hud')||document.body).appendChild(c)}c.style.display='block'}
function svMiniHide(){const c=document.getElementById('svMini');if(c)c.style.display='none'}
function svMiniDraw(){const c=document.getElementById('svMini');if(!c||!S.surv||!A)return;const g=c.getContext('2d'),W=c.width,H=c.height,sx=(W-12)/A.w,sz=(H-12)/A.d,X=x=>6+(x+A.w/2)*sx,Z=z=>6+(z+A.d/2)*sz;
  g.clearRect(0,0,W,H);g.strokeStyle='#5a4a66';g.lineWidth=1;g.strokeRect(6,6,W-12,H-12);
  g.fillStyle='#ffd166';g.fillRect(X(0)-3,Z(-2)-3,6,6);
  for(const ch of S.surv.chests){if(ch.dead)continue;g.fillStyle='#ffe080';g.beginPath();g.arc(X(ch.x),Z(ch.z),3.2,0,7);g.fill()}
  for(const m of mobs){if(m.dead||m.def.prop)continue;if(m.def.boss){g.fillStyle='#c060ff';g.beginPath();g.arc(X(m.x),Z(m.z),5,0,7);g.fill()}else{g.fillStyle=m.def.mini?'#ff9a40':'#ff4040';const r=m.def.mini?2.6:1.5;g.fillRect(X(m.x)-r,Z(m.z)-r,r*2,r*2)}}
  g.fillStyle='#fff';g.beginPath();g.arc(X(P.x),Z(P.z),3.4,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.strokeRect(X(P.x)-14*sx*1.6,Z(P.z)-10*sz*1.6,28*sx*1.6,20*sz*1.6)}
/* ---------- the menu card ---------- */
(function(){const cards=document.querySelector('#modeScr .modeCards');if(!cards)return;
  const st=document.createElement('style');st.textContent='#modeScr .modeCards{grid-template-columns:repeat(4,minmax(0,1fr))!important;width:min(1320px,100%)!important}@media (max-width:1000px){#modeScr .modeCards{grid-template-columns:repeat(2,minmax(0,1fr))!important}}.modeCard .art.sv{background:radial-gradient(ellipse at 50% 30%,rgba(255,90,40,.35),transparent 60%),linear-gradient(#2a0e0a,#0c0608)}.modeCard .art.sv img{height:70%}';document.head.appendChild(st);
  const b=document.createElement('button');b.className='modeCard';b.dataset.sv='1';
  const rec=svRec(),best=Object.values(rec).sort((a,b)=>b.wave-a.wave||b.t-a.t)[0];
  b.innerHTML=`<div class="art sv"><img src="assets/bosses/ashlord.jpg" alt=""><img src="assets/bosses/valdek.jpg" alt=""></div><div class="txt"><h2><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 6 6 1-4.5 4.4L18 20l-6-3.2L6 20l1.5-6.6L3 9l6-1z"/></svg>Выживание</h2><p>Огромная карта и бесконечные волны. Мини-боссы, боссы земель, события и клады. Продержись как можно дольше.</p><small>${best?'Лучший результат: волна '+best.wave+', '+svTime(best.t):'Рекорды хранятся для каждого героя'}</small></div>`;
  cards.appendChild(b);
  b.addEventListener('click',e=>{e.stopPropagation();try{initAudio()}catch(q){}window.SURV=1;MENU.from='mode';menuWipe(()=>{showScr('modeScr',false);document.getElementById('tPlay').click()})},true);
  const sb=cards.querySelector('[data-m="solo"]');if(sb)sb.addEventListener('click',()=>{window.SURV=0},true)})();
