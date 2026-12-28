/* =====================================================================
   FEATURES: difficulty, 3-star rooms, the sage's gifts (perks), hold-to-aim
   skills, damage-over-time on enemies, new skill visuals, necromancer
   aura & dragon, secret void boss behind a portal.
   ===================================================================== */

/* ---------- difficulty ---------- */
const DIFFS=[
  {n:'Учень',hp:.75,dmg:.7,c:'#8fd18f',d:'Знайомство з грою: вороги слабші'},
  {n:'Мандрівник',hp:1,dmg:1,c:'#a8d0ff',d:'Звичайна гра'},
  {n:'Ветеран',hp:1.3,dmg:1.15,c:'#ffd166',d:'Вороги міцніші й болючіші'},
  {n:'Герой',hp:1.6,dmg:1.3,c:'#ff9a50',d:'Потрібні добрі предмети'},
  {n:'Легенда',hp:2,dmg:1.5,c:'#ff6060',d:'Помилки дорого коштують'},
  {n:'Кошмар',hp:2.5,dmg:1.75,c:'#d070ff',d:'Справжнє випробування'}];
function diffInfo(L){L=L||S.diff||2;if(L<=6)return Object.assign({L},DIFFS[L-1]);const k=1+.01*(L-6);return {L,n:'Безодня '+L,hp:2.5*k,dmg:1.75*k,c:'#b040ff',d:'Кожен рівень після Кошмару: +1% до сили й здоров’я всіх ворогів'}}
function maxWon(){return +(localStorage.getItem('dng_maxWon')||0)}
S.diff=2;S.abyssL=7;
function renderDiff(){
  const won=maxWon();
  $('diffList').innerHTML=DIFFS.map((d,i)=>`<button class="dcard" data-d="${i+1}" style="--c:${d.c}"><b>${i+1}. ${d.n}</b><span>${d.d}</span><small>Здоров’я ворогів ×${d.hp} · урон ×${d.dmg}${won>=i+1?' · ✔ пройдено':''}</small></button>`).join('');
  const maxA=Math.max(7,won+1);S.abyssL=clamp(S.abyssL,7,maxA);const a=diffInfo(S.abyssL),open=won>=6;
  $('abyssRow').innerHTML=`<div class="dcard abyss${open?'':' locked'}" style="--c:#b040ff"><b>Безодня</b><span>${open?'Після Кошмару: кожен рівень +1% до сили ворогів':'Відкривається після перемоги на «Кошмарі»'}</span>
    <div class="abc"><button id="abM" ${open?'':'disabled'}>−</button><em>Рівень ${S.abyssL}</em><button id="abP" ${open?'':'disabled'}>+</button><button id="abGo" ${open?'':'disabled'}>Обрати</button></div><small>Здоров’я ×${a.hp.toFixed(3)} · урон ×${a.dmg.toFixed(3)} · доступно до ${maxA}</small></div>`;
}
$('diffList').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;S.diff=+b.dataset.d;goHeroSelect()});
$('abyssRow').addEventListener('click',e=>{const id=e.target.id;const maxA=Math.max(7,maxWon()+1);
  if(id==='abM'){S.abyssL=Math.max(7,S.abyssL-1);renderDiff()}else if(id==='abP'){S.abyssL=Math.min(maxA,S.abyssL+1);renderDiff()}else if(id==='abGo'){S.diff=S.abyssL;goHeroSelect()}});
function goHeroSelect(){const d=diffInfo();$('menuMode').textContent='Складність: '+d.n;$('menuMode').style.color=d.c;showScr('diffScr',false);showScr('menu',true)}
$('tPlay').onclick=()=>{window.QUICK=null;window.DRAGON_MODEL='classic';initAudio();setTheme('menu');renderDiff();showScr('title',false);showScr('diffScr',true)};
$('diffBack').onclick=()=>{showScr('diffScr',false);showScr('title',true)};
$('menuBack').onclick=()=>{const q=window.QUICK;window.QUICK=null;showScr('menu',false);if(q)showScr('title',true);else{renderDiff();showScr('diffScr',true)}};
$('tSecret').onclick=()=>{window.QUICK='void';window.DRAGON_MODEL='classic';S.diff=2;$('menuMode').style.color='#d070ff';$('menuMode').textContent='Тест: таємний бос — Повелитель Безодні · максимальний рівень, з типовими предметами кінця забігу';initAudio();setTheme('menu');showScr('title',false);showScr('menu',true)};
{const ob=$('tBoss').onclick;$('tBoss').onclick=()=>{S.diff=2;ob();$('menuMode').style.color='#ff9a60'};const ob2=$('tBoss2').onclick;$('tBoss2').onclick=()=>{S.diff=2;ob2()}}
/* enemies get the difficulty's health; damage taken by the hero is scaled in hurtPlayer */
{const _sp=spawnMob;spawnMob=function(type,x,z,o){const m=_sp(type,x,z,o);if(!m.def.prop){const k=diffInfo().hp;m.hp*=k;m.maxHp*=k}
  if(m.def.mini&&S.phase==='fight'&&S.rs)S.rs.miniSpawn++;return m}}

/* ---------- start / room hooks ---------- */
{const _sg=startGame;startGame=function(cls,quick){S.dmgMul=diffInfo().dmg;BP=FROST_PAL;S.hunt=0;
  _sg(cls,quick==='void'?'dragon':quick);P.perk=null;P.shieldHp=0;P.shieldT=0;P.orbit=null;
  if(quick==='void'){enterAbyss(true)}}}
{const _er=enterRoom;enterRoom=function(){BP=FROST_PAL;S.hunt=0;if(P)P.dmgMul=1;_er();
  S.rs=A.kind==='room'?{kills:0,miniSpawn:0,miniKill:0,lives:S.lives,quota:40+15*(S.stage-1)}:null}}
/* boss bar with numbers, mini-boss numbers, stars line */
{const _uh=updateHud;updateHud=function(){_uh();if(!P)return;
  if(S.boss){$('bossTxt').textContent=Math.max(0,Math.ceil(S.boss.hp)).toLocaleString('uk-UA')+' / '+Math.round(S.boss.maxHp).toLocaleString('uk-UA')}
  const st=$('stars');if(S.rs&&A&&A.kind==='room'){const s=starState();st.innerHTML=s.list.map(x=>`<span class="${x.ok?'on':''}">${x.ok?'★':'☆'} ${x.t}</span>`).join('');st.style.display='flex'}else st.style.display='none'}}

/* ---------- three stars per room ---------- */
function starState(){const r=S.rs,mis=A.mission;let mOk=false,mT='Місія';
  if(mis==='capture'){mOk=!!(A.cap&&A.cap.done);mT='Захопи точку'}
  else if(mis==='defend'){mOk=!!(A.defend&&A.defend.state==='done');mT='Врятуй мандрівника'}
  else{mOk=S.lives>=r.lives&&!(P&&P.dead);mT='Без втрати життя'}
  const miniOk=r.miniSpawn>0&&r.miniKill>=r.miniSpawn,killOk=r.kills>=r.quota;
  const list=[{ok:mOk,t:mT},{ok:miniOk,t:'Міні-боси '+r.miniKill+'/'+r.miniSpawn},{ok:killOk,t:'Вбивства '+Math.min(r.kills,r.quota)+'/'+r.quota}];
  return {list,n:list.filter(x=>x.ok).length}}
/* reward: 0 / 80 / 170 / 280 gold, +15% per stage and +10% per difficulty step above «Мандрівник» */
function starReward(n){return Math.round([0,80,170,280][n]*(1+.15*(S.stage-1))*Math.max(.8,1+.1*((S.diff||2)-2))/10)*10}
function awardStars(){if(!S.rs||S.rs.done)return;S.rs.done=1;const s=starState(),g=starReward(s.n);S.gold+=g;
  banner('★'.repeat(s.n)+'☆'.repeat(3-s.n),s.n?'+'+g+' золота за зірки':'Цього разу без зірок');if(s.n)SFX.cap()}
{const _na=nextArea;nextArea=function(){if(A&&A.kind==='room')awardStars();return _na()}}
function onMobKilled(m,o){
  if(S.rs&&!m.def.prop){if(m.def.mini)S.rs.miniKill++;else S.rs.kills++}
  if(!P||!P.perk||m.def.prop)return;
  if(P.perk==='boom'){const x=m.x,z=m.z;timers.push({t:.05,fn:()=>{flameBurst(x,z,1.6);ringFx(x,z,2.5,0xff5030,.3);dmgArea(x,z,2.5,P.dmg*.6,{nocrit:1,dot:1,col:'#ff8050'})}})}
  if(P.perk==='hunter'){P.hp=Math.min(P.maxHp,P.hp+P.maxHp*.02);S.hunt=Math.min(30,(S.hunt||0)+1);P.dmgMul=1+S.hunt*.01}
}

/* ---------- the sage's gifts (second visit, after the desert) ---------- */
const PERKS=[
  {id:'flame',n:'Вогняний слід',d:'Поки рухаєшся, за тобою горить земля: вороги в полум’ї отримують 35% твого урону щосекунди',ico:'feather',c:'#ff7a20'},
  {id:'venom',n:'Отруйний клинок',d:'Звичайні атаки отруюють: 30% урону щосекунди протягом 4 с',ico:'fang',c:'#60e040'},
  {id:'chain',n:'Ланцюгова блискавка',d:'Кожна 4-та звичайна атака перескакує блискавкою на 4 ворогів поруч (120% урону)',ico:'prism',c:'#80c8ff'},
  {id:'orbit',n:'Орбітальні клинки',d:'Навколо тебе кружляють 3 клинки, кожен б’є на 40% урону',ico:'sword',c:'#ffd060'},
  {id:'shield',n:'Кристальний щит',d:'Кожні 12 с — щит, що поглинає 18% макс. здоров’я',ico:'shield',c:'#9fe8ff'},
  {id:'boom',n:'Вибухові трупи',d:'Вбиті вороги вибухають: 60% твого урону в радіусі 2.5 м',ico:'orb',c:'#ff5040'},
  {id:'frost',n:'Морозна аура',d:'Вороги в радіусі 4 м сповільнені й отримують 20% урону щосекунди',ico:'gem',c:'#bfefff'},
  {id:'hunter',n:'Нічний мисливець',d:'Кожне вбивство лікує 2% здоров’я і дає +1% урону до кінця кімнати (до +30%)',ico:'heart',c:'#ff4060'}];
{const _ec=enterCorridor;enterCorridor=function(){_ec();
  if(S.stage===2&&S.room===3){const sg=buildSage();sg.position.set(-3,groundY(-3,-3.2),-3.2);sg.rotation.y=.4;world.add(sg);A.sage=sg;A.perkSage=true;
    A.perkOffer=A.perkOffer||PERKS.slice().sort(()=>Math.random()-.5).slice(0,3).map(p=>p.id);banner('Мудрець повернувся','Підійди (E): він пропонує дар для всього героя')}}}
{const _oa=openAug;openAug=function(){if(!A.perkSage)return _oa();
  S.shop=true;const list=(A.perkOffer||[]).map(id=>PERKS.find(p=>p.id===id));$('augScr').querySelector('h2').textContent='Дар мудреця';
  $('augList').innerHTML=list.map(p=>`<button class="aug${P.perk===p.id?' sel':''}" data-perk="${p.id}" ${P.perk&&P.perk!==p.id?'disabled':''}><small>${svgIco(p.ico,p.c,26)} Дар для всього героя</small><b>${p.n}</b><span>${p.d}</span></button>`).join('');
  $('augNote').textContent=P.perk?'Дар уже обрано.':'Обери один дар — він діє до кінця гри.';$('augScr').classList.add('on')}}
{const _ca=closeAug;closeAug=function(){_ca();$('augScr').querySelector('h2').textContent='Мудрець'}}
$('augList').addEventListener('click',e=>{const b=e.target.closest('[data-perk]');if(!b||P.perk)return;P.perk=b.dataset.perk;const p=PERKS.find(x=>x.id===P.perk);SFX.cap();banner('Дар: '+p.n,p.d);closeAug()});
function perkStats(s){}
/* perk runtime */
const _orbHit=new Map();
function onBasicHit(m,D){if(!P.perk)return;
  if(P.perk==='venom')m.psn={dps:D*.3,t:4,acc:(m.psn&&m.psn.acc)||0};
  if(P.perk==='chain'){P.chainN=(P.chainN||0)+1;if(P.chainN>=4){P.chainN=0;let from=m;const hit=new Set([m]);
    for(let i=0;i<4;i++){const nx=nearest(from.x,from.z,1,7,null).find(o=>!hit.has(o))||nearest(from.x,from.z,6,7).find(o=>!hit.has(o));if(!nx)break;hit.add(nx);
      lightning(from.x,gY(from.x,from.z)+1.2,from.z,nx.x,gY(nx.x,nx.z)+1.2,nx.z);hurtMob(nx,D*1.2,{nocrit:1,col:'#9fd8ff'});from=nx}SFX.ice()}}}
function lightning(x0,y0,z0,x1,y1,z1){const pts=[];const n=7;for(let i=0;i<=n;i++){const k=i/n;pts.push(new THREE.Vector3(lerp(x0,x1,k)+(i&&i<n?rnd(-.35,.35):0),lerp(y0,y1,k)+(i&&i<n?rnd(-.35,.35):0),lerp(z0,z1,k)+(i&&i<n?rnd(-.35,.35):0)))}
  const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xbfe8ff,transparent:true,opacity:1,blending:THREE.AdditiveBlending}));addFx(l,.22,(e,k)=>{l.material.opacity=1-k});sparks(x1,y1,z1,0xbfe8ff,6,4)}
function perkTick(dt){
  if(!P||P.dead||!P.perk)return;const pk=P.perk;
  if(pk==='flame'){const v=Math.hypot(P.vx||0,P.vz||0);P.flT=(P.flT||0)-dt;if(v>1.5&&P.flT<=0){P.flT=.3;fireZone(P.x,P.z,1.3,2.2,P.dmg*.35*.25)}}
  if(pk==='shield'){if(P.shieldHp<=0){P.shieldT=(P.shieldT||0)-dt;if(P.shieldT<=0){P.shieldHp=P.maxHp*.18;P.shieldT=12;ringFx(P.x,P.z,1.6,0x9fe8ff,.5);addText(P.x,2.8,P.z,'Щит','#9fe8ff',1)}}
    else if(Math.random()<.3)emit(P.x+rnd(-.7,.7),gY(P.x,P.z)+rnd(.3,2),P.z+rnd(-.7,.7),{col:0x9fe8ff,spd:.2,up:.4,life:.4,size:.3})}
  if(pk==='frost'){P.frT=(P.frT||0)-dt;if(Math.random()<.5){const a=rnd(0,TAU);emit(P.x+Math.cos(a)*3.6,gY(P.x,P.z)+.3,P.z+Math.sin(a)*3.6,{col:0xbfefff,spd:.3,up:.6,life:.6,size:.35})}
    if(P.frT<=0){P.frT=.5;mobs.slice().forEach(m=>{if(!targetable(m)||Math.hypot(m.x-P.x,m.z-P.z)>4+m.r)return;m.slow=Math.max(m.slow,.6);hurtMob(m,P.dmg*.1/P.dmgMul,{dot:1,nocrit:1,col:'#bfefff'})})}}
  if(pk==='orbit'){if(!P.orbit){const g=new THREE.Group();for(let i=0;i<3;i++){const d=fixDagger(daggerMesh(1.5,0xffe8a0,0xffb020));const h=new THREE.Group();h.rotation.y=i/3*TAU;d.position.x=2.4;h.add(d);g.add(h)}scene.add(g);P.orbit=g}
    const g=P.orbit;g.position.set(P.x,gY(P.x,P.z)+1+P.y,P.z);g.rotation.y+=dt*4.5;
    g.children.forEach(h=>{const a=g.rotation.y+h.rotation.y,x=P.x+Math.cos(a)*2.4,z=P.z-Math.sin(a)*2.4;if(Math.random()<.3)emit(x,gY(x,z)+1,z,{col:0xffd060,spd:.2,life:.25,size:.3});
      mobs.forEach(m=>{if(!targetable(m)||Math.hypot(m.x-x,m.z-z)>m.r+.7)return;const t=_orbHit.get(m)||0;if(S.t-t<.4)return;_orbHit.set(m,S.t);hurtMob(m,P.dmg*.4/P.dmgMul,{nocrit:1,dot:1,col:'#ffd060'})})})}
}
/* crystal shield absorbs damage before it reaches health */
{const _hp=hurtPlayer;hurtPlayer=function(d,o={}){if(P&&P.shieldHp>0&&!(P.inv>0)&&!P.dead){const real=d*(S.dmgMul||1)*(1-armorRed(totalArmor()));const ab=Math.min(P.shieldHp,real);P.shieldHp-=ab;
    if(P.shieldHp<=0){ringFx(P.x,P.z,1.8,0x9fe8ff,.4);addText(P.x,2.6,P.z,'Щит розбито','#9fe8ff',.9)}if(ab>=real-.01){sparks(P.x,gY(P.x,P.z)+1.2,P.z,0x9fe8ff,6,4);return}d*=(real-ab)/real}return _hp(d,o)}}

/* ---------- damage over time on enemies (burn, poison) ---------- */
function mobDots(dt){for(const m of mobs){if(m.dead||m.def.prop)continue;
  for(const k of ['burn','psn']){const b=m[k];if(!b)continue;b.t-=dt;b.acc+=dt;if(Math.random()<.25)emit(m.x+rnd(-.4,.4),gY(m.x,m.z)+rnd(.5,1.8),m.z+rnd(-.4,.4),{col:k==='burn'?0xff6a10:0x70ff40,spd:.3,up:1.2,life:.5,size:.35});
    if(b.acc>=.5){b.acc-=.5;if(!m.untarget)hurtMob(m,b.dps*.5/P.dmgMul,{dot:1,nocrit:1,nodge:1,col:k==='burn'?'#ff9040':'#90ff60'})}if(b.t<=0)m[k]=null}}}

/* ---------- hold a skill key to see its area, release to cast ---------- */
const AIM={
  tank:[{t:'self',r:()=>(hasAug('tank_z')?5.2:3.8)*SA()},{t:'line',len:6.6,w:2},{t:'self',r:2},{t:'self',r:()=>6*SA()}],
  assassin:[{t:'line',len:18,w:1.6},{t:'line',len:7.2,w:1.4},{t:'self',r:1.6},{t:'self',r:()=>5.5*SA()}],
  archer:[{t:'cone',r:10,sp:.85},{t:'line',len:30,w:1.8},{t:'self',r:1.6},{t:'self',r:12}],
  mage:[{t:'ground',r:()=>3.2*SA(),range:11},{t:'line',len:()=>hasAug('mage_x')?16:10,w:1.2},{t:'cone',r:()=>(hasAug('mage_c')?12:9)*SA(),sp:.9},{t:'self',r:2.5}],
  necro:[{t:'ground',r:3,range:2.5},{t:'ground',r:()=>hasAug('necro_x')?9:6.5,range:60},{t:'self',r:2},{t:'self',r:3}]};
const vf=v=>typeof v==='function'?v():v;
let AIMG=null;
function aimStart(i,code){if(PREFS.aimCast===false||!P||P.dead)return false;const sk=P.c.sk[i];if(!sk||!P.lv[i+1])return false;
  if(P.aiming&&P.aiming.i===i)return true;aimEnd();
  const a=AIM[P.cls][i],col=new THREE.Color(P.c.color).lerp(new THREE.Color(0xffffff),.35).getHex();const g=new THREE.Group();g.renderOrder=4;
  const mk=(geo,op)=>{const m=new THREE.Mesh(geo,bmat(col,op,true));m.rotation.x=-Math.PI/2;m.renderOrder=4;g.add(m);return m};
  const o={i,code,a,g};
  if(a.t==='self'||a.t==='ground'){o.ring=mk(new THREE.RingGeometry(.93,1,56),.85);o.disc=mk(new THREE.CircleGeometry(1,56),.16)}
  if(a.t==='ground'&&a.range<50)o.rng=mk(new THREE.RingGeometry(.97,1,64),.35);
  if(a.t==='line'){o.line=mk(new THREE.PlaneGeometry(1,1),.22);o.edge=mk(new THREE.PlaneGeometry(1,1),.5)}
  if(a.t==='cone'){const r=vf(a.r);o.cone=mk(new THREE.RingGeometry(.5,r,40,1,-a.sp/2+Math.PI/2,a.sp),.22);o.coneE=mk(new THREE.RingGeometry(r-.15,r,40,1,-a.sp/2+Math.PI/2,a.sp),.7)}
  scene.add(g);P.aiming=o;return true}
function aimEnd(){if(P&&P.aiming){scene.remove(P.aiming.g);disposeTmp(P.aiming.g);P.aiming=null}}
function aimTick(){const o=P&&P.aiming;if(!o)return;if(P.dead||S.cine||S.shop||S.paused){aimEnd();return}
  const a=o.a,dir=aimDir(),gy=gY(P.x,P.z)+.16;
  if(a.t==='self'){const r=vf(a.r);o.g.position.set(P.x,gy,P.z);o.ring.scale.setScalar(r);o.disc.scale.setScalar(r)}
  else if(a.t==='ground'){const r=vf(a.r),d=Math.min(dir.d,a.range),x=clamp(P.x+dir.x*d,-A.w/2+1,A.w/2-1),z=clamp(P.z+dir.z*d,-A.d/2+1,A.d/2-1);
    o.g.position.set(0,0,0);o.ring.position.set(x,gY(x,z)+.16,z);o.disc.position.set(x,gY(x,z)+.16,z);o.ring.scale.setScalar(r);o.disc.scale.setScalar(r);
    if(o.rng){o.rng.position.set(P.x,gy,P.z);o.rng.scale.setScalar(a.range)}}
  else if(a.t==='line'){const L=vf(a.len);o.g.position.set(P.x,gy,P.z);o.g.rotation.y=Math.atan2(dir.x,dir.z);
    o.line.scale.set(a.w,L,1);o.line.position.set(0,0,L/2);o.edge.scale.set(a.w,.25,1);o.edge.position.set(0,.01,L)}
  else if(a.t==='cone'){o.g.position.set(P.x,gy,P.z);o.g.rotation.y=Math.atan2(dir.x,dir.z)-Math.PI/2}
}
addEventListener('keyup',e=>{if(P&&P.aiming&&P.aiming.code===e.code){const i=P.aiming.i;aimEnd();if(S.running&&!S.paused&&!S.shop&&!S.lock&&!S.cine)useSkill(i)}});
renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===2&&P&&P.aiming)aimEnd()});

/* ---------- per-frame hook ---------- */
{const _up=update;update=function(dt){_up(dt);mobDots(dt);perkTick(dt);aimTick();riftTick(dt);portalTick(dt);auraTick(dt)}}

/* ---------- new skill visuals ---------- */
/* meteor: a burning rock falls from the sky with a fire tail and a growing shadow */
function meteorFx(x,z,r,T){
  const base=gY(x,z);teleFxP(x,z,r,T,0xff8030);
  const sh=new THREE.Mesh(new THREE.CircleGeometry(r*.8,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(x,base+.09,z);
  addFx(sh,T,(e,k)=>{sh.material.opacity=.45*k;sh.scale.setScalar(.3+.7*k)});
  const rock=grp(new THREE.Mesh(dod(.75),new THREE.MeshStandardMaterial({color:0x3a1a10,emissive:0xff4a10,emissiveIntensity:1.4,roughness:.8,flatShading:true})),new THREE.Mesh(sph(1.15,12),hmat(0xff6a20,.35,true)));
  const sx=x+7,sz=z-7,sy=base+28;
  addFx(rock,T,(e,k)=>{const kk=k*k;rock.position.set(lerp(sx,x,kk),lerp(sy,base+.6,kk),lerp(sz,z,kk));rock.rotation.x+=.2;rock.rotation.z+=.13;
    for(let i=0;i<3;i++)emit(rock.position.x,rock.position.y,rock.position.z,{col:i?0xff7a20:0xffd060,col2:0x6a3020,spd:.8,life:.5,size:1.1,grow:1.2,drag:.94})});
  timers.push({t:T,fn:()=>{ringFx(x,z,r,0xff6020,.5);flameBurst(x,z,r);flash(x,z,0xff6020,3);shockwave(x,z,r*1.2,0xffa040);burst(x,z,8,0x3a2010,.4,6);scorch(x,z,r*.9,4);SFX.big();shake(.22)}});
}
function scorch(x,z,r,life){const m=new THREE.Mesh(new THREE.CircleGeometry(r,24),new THREE.MeshBasicMaterial({color:0x140806,transparent:true,opacity:.7,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,gY(x,z)+.07,z);m.renderOrder=2;addFx(m,life,(e,k)=>{m.material.opacity=.7*(1-k*k)})}
/* tank ult: jump in place, raise the shield, smash it into the ground and leave its imprint */
let IMPRINT=null;
function imprintTex(){if(IMPRINT)return IMPRINT;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  const g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'rgba(20,12,8,.85)');g.addColorStop(.62,'rgba(30,20,12,.7)');g.addColorStop(.7,'rgba(10,6,4,.9)');g.addColorStop(.78,'rgba(40,28,18,.35)');g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;x.beginPath();x.arc(128,128,128,0,TAU);x.fill();
  x.strokeStyle='rgba(255,190,90,.55)';x.lineWidth=6;x.beginPath();x.arc(128,128,82,0,TAU);x.stroke();
  x.fillStyle='rgba(255,170,60,.45)';for(let i=0;i<12;i++){const a=i/12*TAU,L=i%2?40:58;x.beginPath();x.moveTo(128+Math.cos(a-.12)*24,128+Math.sin(a-.12)*24);x.lineTo(128+Math.cos(a)*(24+L),128+Math.sin(a)*(24+L));x.lineTo(128+Math.cos(a+.12)*24,128+Math.sin(a+.12)*24);x.fill()}
  x.beginPath();x.arc(128,128,22,0,TAU);x.fill();
  x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=2.5;for(let i=0;i<14;i++){let a=rnd(0,TAU),r=86,px=128+Math.cos(a)*r,py=128+Math.sin(a)*r;x.beginPath();x.moveTo(px,py);for(let k=0;k<4;k++){a+=rnd(-.4,.4);r+=rnd(8,14);px=128+Math.cos(a)*r;py=128+Math.sin(a)*r;x.lineTo(px,py)}x.stroke()}
  IMPRINT=new THREE.CanvasTexture(c);return IMPRINT}
function shieldImprint(x,z,ang){const m=new THREE.Mesh(new THREE.PlaneGeometry(5.5,5.5),new THREE.MeshBasicMaterial({map:imprintTex(),transparent:true,depthWrite:false,opacity:1}));
  CACHED.add(m.material.map);m.rotation.set(-Math.PI/2,0,ang);m.position.set(x,gY(x,z)+.06,z);m.renderOrder=2;addFx(m,7,(e,k)=>{m.material.opacity=k<.7?1:1-(k-.7)/.3})}
function tankSlamUpdate(c,dt){
  const u=P.mesh.userData,sh=u.shield;if(!sh.userData.p0)sh.userData.p0=sh.position.clone();
  const t=c.t,a=aimDir(),R=6*SA();P.castT=.5;
  if(t<.16){P.y=-.2*Math.sin(t/.16*Math.PI/2);P.mesh.rotation.x=.15}
  else if(t<.6){const k=(t-.16)/.44;P.y=Math.sin(k*Math.PI/2)*3.4;sh.position.set(lerp(sh.userData.p0.x,0,k),lerp(1,2.7,k),lerp(.4,.25,k));sh.rotation.x=Math.PI/2*k;sh.scale.setScalar(1+.7*k);P.mesh.rotation.x=-.25*k;
    if(Math.random()<.6)emit(P.x,gY(P.x,P.z)+P.y+1,P.z,{col:0xffd080,spd:.6,life:.35,size:.35})}
  else if(t<.72){const k=(t-.6)/.12;P.y=3.4*(1-k*k);sh.position.set(0,lerp(2.7,.25,k),lerp(.25,1.35,k));sh.rotation.x=Math.PI/2;P.mesh.rotation.x=.45*k}
  else if(!c.hit){c.hit=1;P.y=0;const fx=P.x+a.x*1.2,fz=P.z+a.z*1.2;
    shieldImprint(fx,fz,Math.atan2(a.x,a.z));shockwave(fx,fz,R,0xffc080,.5);ringFx(fx,fz,R,0xff8030,.6);flash(fx,fz,0xffb040,4);dustPuff(fx,fz,24,0x7a6a50,1.6);burst(fx,fz,14,0x5a4a38,.5,7);
    for(let i=0;i<10;i++){const an=i/10*TAU;emit(fx,gY(fx,fz)+.3,fz,{col:0xffc080,col2:0xffffff,spd:0,dx:Math.cos(an)*14,dz:Math.sin(an)*14,vy:2,life:.35,size:.5,drag:.9})}
    dmgArea(fx,fz,R,c.D*[3,4,5][c.L-1]*(hasAug('tank_v')?1.5:1),{kb:5,kx:fx,kz:fz,stun:1.2,big:1,nocrit:1});fireZone(fx,fz,3.5*SA(),4,c.D*[.3,.4,.5][c.L-1]);shake(.65);SFX.big()}
  else if(t>1.02)endCh();
}
/* mage fire breath: a roaring cone that follows the cursor and sets enemies alight */
function mageBreathUpdate(c,dt){
  const a=aimDir(),R=(hasAug('mage_c')?12:9)*SA(),sp=.9,ang=Math.atan2(a.x,a.z);P.castT=.35;
  const ox=P.x+a.x*.9,oz=P.z+a.z*.9,oy=gY(P.x,P.z)+1.45+P.y;
  for(let i=0;i<13;i++){const D=rnd(1.2,R),an=ang+rnd(-sp/2,sp/2)*Math.min(1,D/R+.25),tx=P.x+Math.sin(an)*D,tz=P.z+Math.cos(an)*D,ft=rnd(.28,.48);
    emit(ox,oy,oz,{col:i%3?0xff7a20:0xffd060,col2:0xff3010,spd:.4,dx:(tx-ox)/ft,dz:(tz-oz)/ft,vy:(gY(tx,tz)+.7-oy)/ft,life:ft+.2,size:i%3?1.05:.7,grow:1.6,drag:.985})}
  if(Math.random()<.5)flash(P.x+a.x*R*.4,P.z+a.z*R*.4,0xff7020,1.2);
  c.tick-=dt;if(c.tick<=0){c.tick=.2;const D=c.D;
    mobs.slice().forEach(m=>{if(!targetable(m))return;const dx=m.x-P.x,dz=m.z-P.z,d=Math.hypot(dx,dz);if(d>R+m.r)return;
      if(Math.acos(clamp((dx*a.x+dz*a.z)/(d||1),-1,1))<sp/2+.12)hurtMob(m,D*[.35,.42,.5,.58][c.L-1],{nocrit:1,col:'#ffb060',burn:{dps:D*[.12,.15,.18,.22][c.L-1],t:3}})});
    if(hasAug('mage_c')){const dd=rnd(3,R);fireZone(P.x+a.x*dd,P.z+a.z*dd,1.6,2.5,D*.08)}
    if(Math.random()<.6)tone(rnd(90,130),.18,'sawtooth',.04)}
  if(c.t>=c.dur)endCh();
}

/* ---------- necromancer: sinister aura, purple bone dragon with a fire-breath cast ---------- */
{const _ca=castAura;castAura=function(L){
  const x=clamp(mw.x,-A.w/2+2,A.w/2-2),z=clamp(mw.z,-A.d/2+2,A.d/2-2),r=(hasAug('necro_x')?9:6.5)*SA();
  necroAura={x,z,r,t:8,mul:[1.3,1.45,1.6,1.8][L-1]};
  const g=new THREE.Group();g.position.set(x,gY(x,z)+.1,z);
  const dark=new THREE.Mesh(new THREE.CircleGeometry(r,64),new THREE.MeshBasicMaterial({color:0x05000a,transparent:true,opacity:0,depthWrite:false}));
  const ring=new THREE.Mesh(new THREE.RingGeometry(r-.3,r,64),bmat(0xa040ff,.8,true)),inner=new THREE.Mesh(new THREE.RingGeometry(r*.55,r*.6,6),bmat(0xc070ff,.6,true)),
    inner2=new THREE.Mesh(new THREE.RingGeometry(r*.78,r*.8,3),bmat(0x7020c0,.55,true)),glowD=new THREE.Mesh(new THREE.CircleGeometry(r,64),bmat(0x4a0a80,.18,true));
  [dark,glowD,ring,inner,inner2].forEach(m=>{m.rotation.x=-Math.PI/2;m.renderOrder=2;g.add(m)});
  const l=new THREE.PointLight(0x9a30ff,2,r*2.2,1.6);l.position.y=1.5;g.add(l);
  addFx(g,8,(e,k)=>{const fade=k>.85?1-(k-.85)/.15:Math.min(1,e.t*3);dark.material.opacity=.62*fade;glowD.material.opacity=.18*fade;ring.material.opacity=.8*fade;inner.material.opacity=.6*fade;inner2.material.opacity=.55*fade;l.intensity=2*fade;inner.rotation.z+=.015;inner2.rotation.z-=.02});
  SFX.skill();SFX.roar();shockwave(x,z,r,0x9a40ff);for(let i=0;i<50;i++){const a=rnd(0,TAU),rr=rnd(0,r);emit(x+Math.cos(a)*rr,gY(x,z)+.2,z+Math.sin(a)*rr,{col:0x1a0a2a,col2:0x8a30d0,spd:.4,up:3,life:1,size:.9,grow:1.2})}}}
function auraTick(dt){
  if(necroAura&&necroAura.t>0){const A0=necroAura;for(let i=0;i<3;i++){const a=rnd(0,TAU),rr=rnd(0,A0.r);emit(A0.x+Math.cos(a)*rr,gY(A0.x,A0.z)+.15,A0.z+Math.sin(a)*rr,{col:i?0x140818:0x9a40ff,spd:.2,up:i?1.6:2.4,vy:.3,life:1.1,size:i?.9:.35,grow:i?1:0,wind:.3})}
    allies.forEach(a=>{if(a.dead||!inAura(a))return;if(Math.random()<.45)emit(a.x+rnd(-.4,.4),gY(a.x,a.z)+rnd(.3,1.8),a.z+rnd(-.4,.4),{col:0xc060ff,col2:0x6010c0,spd:.3,up:1.6,life:.5,size:.4});
      if(!a.auraFx){const ring=new THREE.Mesh(new THREE.RingGeometry(.55,.75,24),bmat(0xb050ff,.75,true));ring.rotation.x=-Math.PI/2;ring.position.y=.08;a.mesh.add(ring);a.auraFx=ring}a.auraFx.visible=true})}
  allies.forEach(a=>{if(a.auraFx&&!inAura(a))a.auraFx.visible=false});
}
/* purple-black bone dragon: winds up, then breathes violet fire from its jaws */
function boneDragonColors(m){m.traverse(c=>{if(c.isLight)c.color.set(0xc040ff);if(!c.isMesh||!c.material)return;const M=c.material;
  if(M.vertexColors){c.material=M.clone();c.material.color.set(0xd090ff);if(c.material.emissive)c.material.emissive.set(0x3a0a5a);return}
  if(M.transparent){c.material=M.clone();c.material.color.set(0xa040ff);if(c.material.emissive)c.material.emissive.set(0x6010b0);return}
  if(M.emissive&&M.emissive.getHex()){c.material=mat(0xff70ff,0xc020e0);return}
  const col=new THREE.Color(M.color?M.color.getHex():0x333333),l=(col.r+col.g+col.b)/3;c.material=mat(l>.7?0x6a5a7a:l>.45?0x2a2030:0x16101c,0,.6,.2)})}
function allyDragonPose(a,dt,moving){
  const u=a.mesh.userData;if(u.rig!=='frost')return false;const Q=a.pose||(a.pose=newDragonPose()),now=performance.now()/1000;
  const T={pitch:0,lift:0,crouch:moving?.02:.08,spread:moving?.55:.2,raise:.5,flapAmp:moving?.3:.05,flapSpd:moving?1.8:1,neck:Math.sin(now*2)*.05,neckYaw:0,head:0,jaw:.08,tailA:.15,tailS:1,tailSide:0,glowC:.4,glowM:0,pawL:0,pawR:0,yawOff:0,roll:0};
  if(a.windT>0){const k=1-a.windT/.4;T.neck=-.85*k;T.head=-.3*k;T.jaw=.2;T.glowC=1;T.glowM=k;T.crouch=.25;T.spread=.8;T.raise=.8}
  else if(a.breath>0){T.neck=.45;T.head=.15;T.jaw=1;T.glowC=1;T.glowM=1;T.crouch=.2;T.spread=.7}
  smoothPose(Q,T,dt,DR_RATES);Q.phase+=dt*Q.flapSpd*TAU;Q.tph+=dt*Q.tailS*TAU*.22;
  applyDragonPose({mesh:a.mesh},u,Q,now);
  if(a.breath>0&&a.bdir){u.mouth.getWorldPosition(_wp);const ux=a.bdir.x,uz=a.bdir.z;
    for(let i=0;i<9;i++){const D=rnd(2,7.5),an=Math.atan2(ux,uz)+rnd(-.5,.5),tx=a.x+Math.sin(an)*D,tz=a.z+Math.cos(an)*D,ft=rnd(.3,.45);
      emit(_wp.x,_wp.y,_wp.z,{col:i%3?0xc040ff:0xff60e0,col2:0x30083a,spd:.4,dx:(tx-_wp.x)/ft,dz:(tz-_wp.z)/ft,vy:(gY(tx,tz)+.5-_wp.y)/ft,life:ft+.25,size:i%3?1:.7,grow:1.6,drag:.985})}}
  else if(Math.random()<.2){u.nose.getWorldPosition(_wp);emit(_wp.x,_wp.y,_wp.z,{col:0xc060ff,spd:.3,up:.6,life:.6,size:.35})}
  return true}

/* ---------- secret boss: the Void Lord behind a portal ---------- */
const VOID_PAL={main:0xb060ff,hit:0xe0b0ff,ice:0xd8a0ff,deep:0x6010c0,sword:0x3a1050,s1:0xe8c8ff,s2:0x9a40ff,vapor:0xe0c8ff,decal:0x4a1a7a,light:0xc080ff,dust:0x3a2a4a,
  burst:(x,z,r,n)=>{for(let k=0;k<n;k++)emit(x,gY(x,z)+.4,z,{col:0xc070ff,col2:0x1a0828,spd:r*3,vy:4,up:3,life:.6,size:.4,grav:10,drag:.92})},
  mat:()=>brMat('voidice',()=>new THREE.MeshStandardMaterial({color:0xc080ff,emissive:0x7010d0,emissiveIntensity:.8,roughness:.1,metalness:.3,transparent:true,opacity:.82,envMap:ENVTEX})),
  orb:()=>grp(new THREE.Mesh(ico(.9,1),new THREE.MeshStandardMaterial({color:0x1a0828,emissive:0x8a20ff,emissiveIntensity:1.3,flatShading:true})),new THREE.Mesh(sph(1.4,12),hmat(0xb050ff,.3,true))),
  add:'voidWraith',curse:{dps:18,t:3}};
BIOMES.abyss=Object.assign({},BIOMES.lair,{name:'Безодня',ground:[0x3a2050,0x2a1840,0x4a2a64,0x22103a],dirt:0x1a0c2a,sky:0x05020a,fog:0x14081e,fogN:26,fogF:76,hemi:[0xb080ff,0x0a0414,.62],sun:[0xd0a0ff,.75],rock:0x2a1a3a,
  mobs:{basic:'voidWraith',ranged:'voidWraith',fast:'voidWraith'},boss:'voidlord',part:'dust'});
MOB.voidWraith={build:()=>{const m=buildSkeleton({robe:0x1a0628,eyes:0xff40ff,scale:1.1});m.traverse(c=>{if(c.isMesh&&c.material&&!c.material.transparent&&c.material.color){const l=c.material.color.getHex();c.material=mat(new THREE.Color(l).lerp(new THREE.Color(0x3a1a5a),.6).getHex(),0x14041e)}});return m},
  hp:1.6,dmg:1.3,spd:5.6,r:.45,rng:1.4,cd:1,ai:'melee',name:'Тінь Безодні'};
function buildVoidLord(){const g=buildFrostDragon(),u=g.userData,mp=new Map();
  g.traverse(c=>{if(c.isLight){c.color.set(0xd040ff);return}if(!c.isMesh||!c.material)return;const M=c.material;let N=mp.get(M);
    if(!N){N=M.clone();if(M.map){N.color.set(0x5a2a8a)}else if(M.vertexColors){N.color.set(0xc070ff);N.emissive&&N.emissive.set(0x3a0a5a)}
      else if(M.transparent&&M.emissive){N.color.set(0xd080ff);N.emissive.set(0x8a10e0)}else if(M.transparent){N.color.set(0xd060ff)}
      else if(M.emissive&&M.emissive.getHex()){N.emissive.set(0xff40ff);N.color.set(0xffd0ff)}
      else{const col=M.color.getHex(),cc=new THREE.Color(col),l=(cc.r+cc.g+cc.b)/3;N.color.set(l>.75?0x2a1a3a:l>.4?0x3a1858:0x100818)}mp.set(M,N)}c.material=N});
  u.memMats=u.memMats.map(m=>mp.get(m)||m);u.eyeMats=u.eyeMats.map(m=>mp.get(m)||m);u.veinMat=mp.get(u.veinMat)||u.veinMat;
  for(let i=0;i<5;i++){const h=curveGeo([[0,0,0],[(i-2)*.12,.5,-.1],[(i-2)*.22,1.1,-.45]],.06,.008,8,6);const c=MS(h,brMat('vhorn',()=>new THREE.MeshStandardMaterial({color:0x0a0410,emissive:0x8a10ff,emissiveIntensity:.5,roughness:.3})),0,.25,-.35);u.head.add(c)}
  g.scale.setScalar(2.15);return g}
MOB.voidlord=Object.assign({},MOB.dragon,{build:buildVoidLord,bossHp:60000,dmg:2.6,name:'Повелитель Безодні',introT:4.8});
AI.voidlord=function(m,dt,c){m.void=1;return AI.dragon(m,dt,c)};
/* void rifts: black holes that drag the hero in, then burst */
const rifts=[];
function voidRifts(m,n){for(let i=0;i<n;i++){const a=rnd(0,TAU),r=rnd(3,7),x=clamp(P.x+Math.cos(a)*r,-A.w/2+2,A.w/2-2),z=clamp(P.z+Math.sin(a)*r,-A.d/2+2,A.d/2-2),T=2.6;
  const g=new THREE.Group();g.position.set(x,gY(x,z)+.15,z);const core=new THREE.Mesh(new THREE.CircleGeometry(1.1,32),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.9,depthWrite:false}));
  const sw=new THREE.Mesh(new THREE.RingGeometry(1.1,2.2,32,1,0,4.5),bmat(0xa040ff,.55,true));[core,sw].forEach(q=>{q.rotation.x=-Math.PI/2;g.add(q)});
  addFx(g,T,(e,k)=>{sw.rotation.z+=.15;g.scale.setScalar(.4+.6*Math.min(1,e.t*3))});rifts.push({x,z,t:T});
  aoeCircle(x,z,2.6,T,260,{col:0x8a20ff,col2:0xd080ff,debris:0x2a1a3a,poison:{dps:16,t:3},onHit:(x,z)=>{VOID_PAL.burst(x,z,2.6,30);flash(x,z,0xc060ff,3);shake(.25)}})}}
function riftTick(dt){for(const r of rifts){r.t-=dt;if(!P||P.dead||P.inv>0)continue;const dx=r.x-P.x,dz=r.z-P.z,d=Math.hypot(dx,dz);if(d<7&&d>.3){const f=(1-d/7)*4.2;P.x+=dx/d*f*dt;P.z+=dz/d*f*dt}
  if(Math.random()<.4)emit(r.x+rnd(-2,2),gY(r.x,r.z)+.3,r.z+rnd(-2,2),{col:0x9a40ff,spd:0,dx:dx*.0,dz:0,up:.5,life:.5,size:.35})}
  for(let i=rifts.length-1;i>=0;i--)if(rifts[i].t<=0)rifts.splice(i,1)}
/* after the dragon: maybe a portal opens */
const PORTAL_CHANCE=.35;
function dragonVictory(m){
  if(Math.random()<PORTAL_CHANCE||window.FORCE_PORTAL){timers.push({t:2.2,fn:()=>openPortal(m.x+6,m.z)});banner('Перемога!','Але щось розриває простір…');return}
  later(()=>gameOver(true),m.mesh.userData.rig?3800:1500);banner('Перемога!','Крижаного дракона переможено');
}
function openPortal(x,z){x=clamp(x,-A.w/2+4,A.w/2-4);const g=new THREE.Group();g.position.set(x,gY(x,z),z);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.2,.22,10,48),new THREE.MeshStandardMaterial({color:0x2a0a3a,emissive:0xb040ff,emissiveIntensity:1.6}));ring.position.y=2.6;
  const disc=new THREE.Mesh(new THREE.CircleGeometry(2.05,48),new THREE.MeshBasicMaterial({color:0x14001e,transparent:true,opacity:.92,side:THREE.DoubleSide}));disc.position.y=2.6;
  const sw=new THREE.Mesh(new THREE.RingGeometry(.4,2,48,1,0,4.2),bmat(0xc070ff,.5,true));sw.position.y=2.6;sw.position.z=.02;
  const l=new THREE.PointLight(0xb040ff,3,14,1.6);l.position.y=2.6;g.add(ring,disc,sw,l);scene.add(g);
  g.rotation.y=Math.atan2(P.x-x,P.z-z);A.portal={g,x,z,t:30,sw};SFX.boss();shockwave(x,z,6,0xb060ff,.6);flash(x,z,0xc060ff,4);
  banner('Відкрився таємний портал!','Зайди в нього за 30 секунд — там чекає таємний бос');camShot('focus',{tp:{x,y:gY(x,z)+2.5,z},dur:2.6,zoom:4,k:.5,wmax:.7,pri:3})}
function portalTick(dt){const p=A&&A.portal;if(!p||!P)return;p.t-=dt;p.sw.rotation.z+=dt*3;p.g.rotation.y+=dt*.2;
  if(Math.random()<.7){const a=rnd(0,TAU);emit(p.x+Math.cos(a)*2.4,gY(p.x,p.z)+2.6+Math.sin(a)*2.4,p.z,{col:0xc070ff,col2:0x2a0a3a,spd:0,dx:-Math.cos(a)*2,dz:0,vy:-Math.sin(a)*2,life:.6,size:.4})}
  if(!P.dead&&Math.hypot(P.x-p.x,P.z-p.z)<2.3){scene.remove(p.g);A.portal=null;transition(()=>enterAbyss(false));return}
  if(p.t<=0){scene.remove(p.g);A.portal=null;banner('Портал закрився','');later(()=>gameOver(true),1200)}}
function enterAbyss(quick){
  camReset();BP=VOID_PAL;S.voidRun=true;timers.length=0;mobs.slice().forEach(o=>killMob(o,true));
  buildArea(52,40,'arena','abyss');P.x=-A.w/2+2;P.z=0;P.y=0;S.stage=4;S.room=1;S.phase='boss';$('stageTxt').textContent='Таємниця · Безодня';SFX.door();setTheme('dragon');setWeather('none');
  if(!quick){P.hp=P.maxHp;P.mana=P.maxMana}
  banner('Безодня','Таємний бос: Повелитель Безодні');
  timers.push({t:2.2,fn:()=>{const b=spawnMob('voidlord',0,0);b.pi=0;S.boss=b;SFX.roar();shake(.6);showBossBar(b)}})}
{const _bd=bossDead;bossDead=function(m){
  if(m.type==='dragon'&&!S.voidRun){S.boss=null;$('bossWrap').style.display='none';mobs.slice().forEach(o=>{if(!o.def.prop)killMob(o,true)});dragonVictory(m);return}
  if(m.type==='voidlord'){S.boss=null;$('bossWrap').style.display='none';mobs.slice().forEach(o=>{if(!o.def.prop)killMob(o,true)});S.voidWin=1;
    banner('Безодню підкорено!','Повелителя Безодні переможено');later(()=>gameOver(true),3800);return}
  return _bd(m)}}
{const _go=gameOver;gameOver=function(win){if(S.over)return;_go(win);
  if(win){if(!window.QUICK)localStorage.setItem('dng_maxWon',Math.max(maxWon(),S.diff||2));
    if(S.voidWin)$('overP').textContent=`Ти переміг таємного боса — Повелителя Безодні — героєм «${P.c.name}». Рівень ${P.lvl}, складність: ${diffInfo().n}.`;
    else $('overP').textContent+=` Складність: ${diffInfo().n}.`}
  S.voidRun=false;S.voidWin=0}}
