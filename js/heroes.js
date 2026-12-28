const CLASSES={
  tank:{name:'Танк',role:'Много здоровья, контроль толпы',build:buildTank,color:'#3d6bc4',hp:1000,mp:180,mpr:3,dmg:40,cd:.75,spd:5.0,armor:5,mr:2.8,ma:2.2,
    stats:['Медленный','Броня 5'],
    passive:{n:'Реактивная броня',max:4,d:'Каждый удар по тебе даёт стак на 10 с: +0.55 реген. HP и +0.25 брони (макс. 10 / 20 / 30 / 40). Нападающий получает шипы: 15% твоего урона + 1 за каждый стак'},
    sk:[{k:'Z',n:'Вертушка',m:[35,35,35,35],cd:[9,8,7,6],max:4,d:'Крутится со щитом 3 раза подряд, каждый оборот отбрасывает и бьёт всех вокруг'},
      {k:'X',n:'Рывок щитом',m:[25,25,25,25],cd:[8,7,6,5],max:4,tmp:1,d:'Рывок к курсору, оглушает тех, кого задел'},
      {k:'C',n:'Железная стена',m:[40,40,40,40],cd:[18,17,16,15],max:4,d:'На 5 с: +8 / 12 / 16 / 20 брони, танк почти стоит на месте. Каждый удар по нему возвращается нападающему: 30% удара + 50 / 70 / 90 / 110% урона танка (мини-боссам 18%, боссам 10% от удара)'},
      {k:'V',n:'Удар щитом',m:[100,110,120],cd:[40,34,28],max:3,ult:1,d:'Прыгает на месте и с размаху бьёт щитом в землю: большой урон и оглушение вокруг, оставляет отпечаток щита и пылающую воронку. Можно сочетать с Рывком'}]},
  assassin:{name:'Убийца',role:'Ближний бой, кинжалы',build:buildAssassin,color:'#8a1c1c',hp:500,mp:200,mpr:3.5,dmg:46,cd:.42,spd:7.0,armor:2,mr:2.4,ma:1.9,
    stats:['Быстрый','Броня 2'],
    passive:{n:'Летучие кинжалы',max:4,d:'Пока движешься, сам бросает кинжалы во врагов: 1 / 2 / 2 / 3 шт. каждые 15 / 11 / 8 / 5 с'},
    sk:[{k:'Z',n:'Большой кинжал',m:[30,30,35,35],cd:[8,7,6,4],max:4,d:'Огромный кинжал летит вперёд сквозь всех; на 4 уровне больше урона и меньше перезарядка'},
      {k:'X',n:'Шаг в тень',m:[20,20,20,20],cd:[6,5.5,5,4.5],max:4,tmp:1,d:'Рывок к курсору с неуязвимостью'},
      {k:'C',n:'Кровавая ярость',m:[35,35,35,35],cd:[16,15,14,13],max:4,d:'На 6 с: +30 / 45 / 60 / 80% скорости атаки и 8 / 12 / 16 / 22% вампиризма'},
      {k:'V',n:'Буря клинков',m:[80,90,100],cd:[40,34,28],max:3,ult:1,d:'Два кинжала раскручиваются вокруг и закручиваются обратно, бьют по площади и лечат тебя'}]},
  archer:{name:'Лучница',role:'Дальний бой, криты',build:buildArcher,color:'#3f8f4e',hp:420,mp:220,mpr:4,dmg:36,cd:.42,spd:6.8,armor:1,crit:.2,
    stats:['Крит 20% (×2)','Броня 1'],
    passive:{n:'Мультивыстрел',max:4,d:'Шанс, что появится 2-я, 3-я или (очень редко) 4-я стрела по соседним врагам'},
    sk:[{k:'Z',n:'Залп',m:[25,25,25,25],cd:[5,4.5,4,3.5],max:4,tmp:1,d:'7 стрел веером'},
      {k:'X',n:'Пробивающая стрела',m:[30,30,30,30],cd:[8,7,6,5],max:4,tmp:1,d:'Стрела пробивает всех, большой урон'},
      {k:'C',n:'Танец ветра',m:[40,40,40,40],cd:[16,15,14,13],max:4,d:'Разгоняется, осыпает стрелами всё вокруг; 80% ударов по ней — промах. 3 / 3.7 / 4.4 / 5 с'},
      {k:'V',n:'Шквал стрел',m:[90,100,110],cd:[45,38,30],max:3,ult:1,d:'4 с шквала стрел с критами 35%. Курсор на враге — все стрелы в него, иначе по всем вокруг'}]},
  mage:{name:'Маг',role:'Магия по площади',build:buildMage,color:'#7a3fb0',hp:380,mp:400,mpr:6,dmg:38,cd:.6,spd:6.2,armor:0,
    stats:['Много маны','Броня 0'],
    passive:{n:'Поток маны',key:'F',max:4,cd:[30,26,22,18],d:'Кнопка F: восстанавливает 25 / 35 / 45 / 55% маны и сбрасывает 20% перезарядки навыков (кроме ульты)'},
    sk:[{k:'Z',n:'Огненная граната',m:[40,45,50,55],cd:[6,5.5,5,4.5],max:4,d:'Огненный шар летит дугой, взрывается, и земля горит 3 с'},
      {k:'X',n:'Луч',m:[60,65,70,75],cd:[10,9,8,7],max:4,d:'Лазер средней дальности за курсором 2.5 с: урон каждый тик + % от здоровья врага'},
      {k:'C',n:'Огненное дыхание',m:[45,50,55,60],cd:[9,8.5,8,7.5],max:4,d:'1 с дышит пламенем за курсором, как дракон: урон конусом, а враги горят ещё 3 с'},
      {k:'V',n:'Вознесение',m:[120,140,160],cd:[60,50,40],max:3,ult:1,d:'Взлетает на 6 / 7 / 8 с, его нельзя ударить; ПКМ бросает метеоры под курсор'}]},
  necro:{name:'Некромант',role:'Повелитель армии мертвецов',build:buildNecro,color:'#2f8a4a',hp:470,mp:340,mpr:5,dmg:36,cd:.6,spd:6.3,armor:2,
    stats:['Армия мертвецов','Броня 2'],
    passive:{n:'Жатва',max:4,d:'Враг, которого ты убил обычной атакой, с шансом 5 / 7 / 9 / 12% встаёт и сражается за тебя 30 с'},
    sk:[{k:'Z',n:'Армия мертвецов',m:[60,65,70,75],cd:[16,15,14,13],max:4,d:'Призывает отряд на 25 с: 2 мечника, 1–3 лучника, со 2 уровня — скелет-танк'},
      {k:'X',n:'Круг тьмы',m:[40,45,50,55],cd:[14,13,12,11],max:4,d:'Круг под курсором на 8 с: твои юниты в нём бьют на 30–80% сильнее и быстрее'},
      {k:'C',n:'Целители',m:[50,55,60,65],cd:[22,20,18,16],max:4,d:'Призывает скелета-целителя (2 на 4 уровне), он лечит твоих юнитов на 7–13% каждые 1.5 с'},
      {k:'V',n:'Костяной дракон',m:[130,140,150],cd:[60,52,45],max:3,ult:1,d:'Призывает дракона вдвое выше тебя на 20 с — он сжигает врагов фиолетовым пламенем по площади'}]}
};
let P=null;
function newPlayer(cls){
  const c=CLASSES[cls];const mesh=c.build();mesh.rotation.order='YXZ';scene.add(mesh);
  return {cls,c,mesh,x:0,z:0,y:0,vx:0,vz:0,hp:c.hp,maxHp:c.hp,mana:c.mp,maxMana:c.mp,manaReg:c.mpr,dmg:c.dmg,baseCd:c.cd,spd:c.spd,armor:c.armor,
    dmgMul:1,asMul:1,spdMul:1,cdMul:1,vamp:0,critAdd:0,critMul:2,hpRegPct:.0025,hpRegFlat:0,lvlHp:0,lvlDmg:0,items:[],chg:{},aug:null,augs:[],critNext:0,
    atkCd:0,cds:[0,0,0,0,0],lv:[0,0,0,0,0],lvl:1,xp:0,pts:1,
    inv:0,buff:{},bv:{},stacks:[],dash:null,ch:null,swing:0,spin:0,walk:0,r:.5,lvls:{},pT:0,spray:0,metT:0,alt:false,
    dots:[],slowT:0,rootT:0,kb:null};
}
function hasAug(id){return !!(P&&P.augs&&P.augs.includes(id))}
const armorRed=a=>a>=0?.06*a/(1+.06*a):-.05*-a;
function totalArmor(){return P.armor+(P.cls==='tank'?P.stacks.length*.25:0)+(P.buff.wall>0?P.bv.wall:0)}
function hurtPlayer(d,o={}){
  if(!P||P.inv>0||P.dead||P.buff.asc>0)return;
  if(P.buff.evade>0&&Math.random()<.8){addText(P.x,2.4,P.z,'Промах','#d8fff0',.9);return}
  if(P.cls==='tank'&&P.lv[0]>0){const mx=[10,20,30,40][P.lv[0]-1];P.stacks.push(hasAug('tank_p')?22:10);if(P.stacks.length>mx)P.stacks.shift();
    const th=o.src&&!o.src.dead&&!o.src.untarget&&!o.src.def.prop?o.src:null;if(th&&Math.hypot(th.x-P.x,th.z-P.z)<th.r+4)hurtMob(th,(P.dmg*.15+P.stacks.length)/P.dmgMul,{nocrit:1,ally:1,nodge:1,dot:1,col:'#c8d8ff'})}
  d*=(S.dmgMul||1)*(1-armorRed(totalArmor()));if(o.pct)d+=P.maxHp*o.pct;
  if(P.buff.wall>0){let src=o.src&&!o.src.dead&&!o.src.untarget?o.src:null;if(!src){src=nearest(P.x,P.z,1,16)[0]||mobs.find(m=>m.def.boss&&!m.dead&&!m.untarget)}
    if(src){const pct=(src.def.boss?.1:src.def.mini?.18:.3)*(hasAug('tank_c')?2.5:1),flat=P.dmg*[.5,.7,.9,1.1][Math.max(0,P.lv[3]-1)]*(hasAug('tank_c')?1.5:1);hurtMob(src,(d*pct+flat)/P.dmgMul,{nocrit:1,ally:1,nodge:1,col:'#b0d0ff'});
      const sx=src.x,sz=src.z;emit(P.x,gY(P.x,P.z)+1.3,P.z,{n:8,col:0xb0d0ff,col2:0xffffff,spd:0,dx:(sx-P.x)*2.5,dz:(sz-P.z)*2.5,vy:.3,life:.35,size:.35,drag:1})}}
  P.hp-=d;SFX.hurt();P.hitT=.2;sparks(P.x,gY(P.x,P.z)+1.2+P.y,P.z,0xff4040,8,5);if(d>P.maxHp*.15){shake(.25);flash(P.x,P.z,0xff3030,2)}
  if(o.slow)P.slowT=Math.max(P.slowT,o.slow);
  if(o.root){P.rootT=Math.max(P.rootT,o.root);addText(P.x,2.9,P.z,'Корені!','#c8a060',1)}
  if(o.poison){P.dots.push({t:o.poison.t,dps:o.poison.dps});SFX.poison()}
  if(o.kb){let ux=o.kbx,uz=o.kbz;if(o.kbFrom){const dx=P.x-o.kbFrom.x,dz=P.z-o.kbFrom.z,l=Math.hypot(dx,dz)||1;ux=dx/l;uz=dz/l}if(ux!=null)P.kb={x:ux*o.kb*4,z:uz*o.kb*4,t:.25}}
  $('vig').style.boxShadow='inset 0 0 160px rgba(200,20,20,.55)';setTimeout(()=>$('vig').style.boxShadow='inset 0 0 160px rgba(200,20,20,0)',140);
  addText(P.x,2.4,P.z,'-'+Math.round(d),'#ff6060',d>P.maxHp*.15?1.5:1);
  if(P.hp<=0)playerDie('Ти загинув');
}
function playerDie(msg){
  if(P.dead)return;P.dead=true;S.lives--;SFX.die();P.hp=0;endCh();P.buff={};P.dots=[];P.slowT=P.rootT=0;
  P.deathT=0;if(S.lives<=0){later(()=>gameOver(false),1200);banner(msg,'Життя скінчились');return}
  banner(msg,'Залишилось життів: '+S.lives+'. Відродження в цій кімнаті…');
  timers.push({t:1.8,fn:()=>{P.dead=false;P.mesh.visible=true;P.mesh.rotation.x=0;P.deathT=null;P.hp=P.maxHp;P.mana=P.maxMana;P.inv=2.5;P.x=-A.w/2+2;P.z=0;P.y=0;
    mobs.forEach(m=>{if(!m.def.boss&&!m.def.mini&&!m.def.prop&&Math.hypot(m.x-P.x,m.z-P.z)<9)killMob(m,true)})}});
}
const needXp=()=>Math.round(6+6*P.lvl+1.5*P.lvl*P.lvl);
function gainXp(n){
  P.xp+=n;
  while(P.xp>=needXp()){P.xp-=needXp();P.lvl++;P.pts++;
    const add=Math.round(P.c.hp*.04);P.lvlHp+=add;P.hp+=add;P.lvlDmg+=P.c.dmg*HERO_LVL_DMG;computeStats();
    addText(P.x,3.2,P.z,'Рівень '+P.lvl+'!','#ffd166',1.5);ringFx(P.x,P.z,2,0xffd166,.6);SFX.buy()}
}
const ULT_REQ=[4,8,12];
function slotDef(i){return i?P.c.sk[i-1]:P.c.passive}
function canLevel(i){if(!P||P.pts<=0)return false;const d=slotDef(i),L=P.lv[i];if(L>=d.max)return false;if(d.ult&&P.lvl<ULT_REQ[L])return false;return true}
function levelUp(i){if(!canLevel(i))return;P.lv[i]++;P.pts--;SFX.buy();addText(P.x,2.8,P.z,slotDef(i).n+' · '+P.lv[i],'#ffd166',1.1)}

/* ---------- hitting enemies ---------- */
function hurtMob(m,d,o={}){
  if(m.dead||m.untarget)return 0;
  if(m.def.prop){killMob(m);return 0}
  if(m.def.dodge&&!o.nodge&&m.st!=='burrow'&&Math.random()<m.def.dodge){addText(m.x,4,m.z,'Ухилився!','#ffe0a0',1);const s=Math.random()<.5?1:-1;m.x+=s*1.2;return 0}
  d*=P.dmgMul*rnd(.9,1.1);
  const isSkill=!o.basic&&!o.ally&&!o.dot;
  if(!o.ally){if(o.basic)d*=P.basicAmp||1;else if(isSkill)d*=P.skillAmp||1;if(m.def.boss||m.def.mini)d*=P.bossAmp||1}let crit=false,mcrit=false;
  if(!o.dot&&!o.ally){if(o.critc!=null)crit=Math.random()<o.critc;else if(o.basic||!o.nocrit)crit=Math.random()<(P.c.crit||0)+P.critAdd}
  if(!crit&&isSkill&&P.mcrit>0&&Math.random()<P.mcrit)crit=mcrit=true;
  if(crit)d*=mcrit?P.mcritMul:P.critMul;
  m.hp-=d;m.pop=.1;m.dmgSince+=d;if(!m.def.boss)m.hitT=.18;
  const hy=gY(m.x,m.z)+(m.def.boss?3:m.def.mini?2:1.1)+(m.y||0);
  sparks(m.x,hy,m.z,crit?0xffd23a:(o.col==='#9fe8ff'?0xbfefff:o.col==='#ffb060'||o.col==='#ffa060'?0xff8a30:0xfff0c0),crit?16:4,crit?8:5);
  const v=o.ally||o.dot?0:(o.basic||!o.nocrit?Math.min(.15,P.vamp):0)+(isSkill?P.mvamp:0)+(P.buff.frenzy>0?P.bv.frenzyV:0)+(o.heal||0);
  if(o.burn)m.burn={dps:o.burn.dps,t:Math.max(o.burn.t,(m.burn&&m.burn.t)||0),acc:(m.burn&&m.burn.acc)||0,col:o.burn.col||'#ff9040'};
  if(v){const cap=P.maxHp*(P.c.vampCap||.04)*(P.ifx&&P.ifx.blood?2:1);const can=Math.max(0,cap-(P.vampSec||0));const h=Math.min(d*v,can);P.vampSec=(P.vampSec||0)+h;P.hp=Math.min(P.maxHp,P.hp+h)}
  if(crit){addText(m.x,(m.def.boss?6:m.def.mini?4.5:2.6),m.z,(mcrit?'МАГ. КРИТ ':'КРИТ ')+Math.round(d)+'!',mcrit?'#d080ff':'#ffb020',2,1);SFX.crit();shake(.07);flash(m.x,m.z,0xffc040,1.5)}
  else addText(m.x,(m.def.boss?5.5:m.def.mini?4:2.2),m.z,Math.round(d),o.col||'#fff',o.dot?.75:o.big?1.3:1);
  if(o.stun)m.stun=Math.max(m.stun,m.def.boss?o.stun*.2:m.def.mini?o.stun*.5:o.stun);
  if(o.slow)m.slow=Math.max(m.slow,m.def.boss?o.slow*.5:o.slow);
  if(o.kb&&!(m.st==='charge'||m.st==='leap'||m.st==='fly')){const f=o.kb*(m.def.boss?.08:m.def.mini?.35:1)*4;let ux,uz;
    if(o.kdir){ux=o.kdir.x;uz=o.kdir.z}else{const dx=m.x-o.kx,dz=m.z-o.kz,dd=Math.hypot(dx,dz)||1;ux=dx/dd;uz=dz/dd}
    m.kb={x:ux*f,z:uz*f,t:.25};if(!m.def.boss)m.atk=0}
  if(m.def.mini)S.miniBar=m;
  if(m.hp<=0){killMob(m);if(P.cls==='necro'&&P.lv[0]>0&&!m.def.boss&&!m.def.mini&&(o.basic?Math.random()<[.05,.07,.09,.12][P.lv[0]-1]*(hasAug('necro_p')?2:1):o.ally&&Math.random()<.05*(hasAug('necro_p')?2:1)))raiseUndead(m);if(typeof onMobKilled==='function')onMobKilled(m,o)}
  return d;
}
const targetable=m=>!m.dead&&!m.untarget&&!m.def.prop;
function dmgArea(x,z,r,d,o){mobs.slice().forEach(m=>{if(!m.dead&&!m.untarget&&Math.hypot(m.x-x,m.z-z)<r+m.r)hurtMob(m,d,o)})}
function nearest(x,z,n,r,ex){return mobs.filter(m=>targetable(m)&&m!==ex&&Math.hypot(m.x-x,m.z-z)<r).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,n)}
function mobAt(x,z,r){let best=null,bd=r;for(const m of mobs){if(!targetable(m))continue;const d=Math.hypot(m.x-x,m.z-z)-m.r;if(d<bd){bd=d;best=m}}return best}
function fireZone(x,z,r,t,dmg){
  zones.push({x,z,r,t,tick:0,dmg});
  const g=new THREE.Mesh(new THREE.CircleGeometry(r,40),bmat(0xff5a10,.35,true));g.renderOrder=3;
  g.rotation.x=-Math.PI/2;g.position.set(x,gY(x,z)+.1,z);addFx(g,t,(e,k)=>{g.material.opacity=(.3+Math.sin(e.t*18)*.08)*(1-k*k)});
}
function shoot(o){
  const mesh=o.mesh;o.h=o.h||1.2;mesh.position.set(o.x,gY(o.x,o.z)+o.h,o.z);mesh.rotation.y=Math.atan2(o.vx,o.vz);scene.add(mesh);
  projs.push(Object.assign({life:1,r:.35,hit:new Set()},o));
}
function arrowMesh(c=0x8a6a3a,big=1){const g=new THREE.Group();g.add(part(box(.05*big,.05*big,.8*big),c),at(metal(cone(.07*big,.2*big,6),0xcccccc),0,0,.48*big,Math.PI/2),part(box(.12*big,.01,.12*big),0xeeeeee,0,0,-.35*big));noShadow(g);return g}
function orbMesh(col,r){return grp(glow(sph(r,12),col),new THREE.Mesh(sph(r*1.7,10),bmat(col,.25,true)))}

/* ---------- SKILLS ---------- */
function aimDir(){const dx=mw.x-P.x,dz=mw.z-P.z,d=Math.hypot(dx,dz)||1;return {x:dx/d,z:dz/d,d}}
function meleeSwing(R,spread,D,col,fc){
  const a=aimDir();P.swing=.22;SFX.swing();slashFx(P.x,gY(P.x,P.z)+P.y,P.z,Math.atan2(-a.z,a.x),R,spread,col,P.cls==='tank');
  let hit=0;R*=P.atkA||1;mobs.slice().forEach(m=>{if(m.dead||m.untarget)return;const dx=m.x-P.x,dz=m.z-P.z,d=Math.hypot(dx,dz);if(d<R+m.r){const da=Math.acos(clamp((dx*a.x+dz*a.z)/(d||1),-1,1));if(da<spread/2+.2+((P.atkA||1)-1)||d<m.r+.6){hurtMob(m,D,fc?{critc:1,basic:1}:{basic:1});if(typeof onBasicHit==='function')onBasicHit(m,D);hit=1}}});
  if(hit)SFX.hit();
}
function fireArrow(tx,tz,dmg,o={}){
  const dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz)||1;
  shoot(Object.assign({mesh:arrowMesh(o.c,o.big||1),x:P.x+dx/d*.6,z:P.z+dz/d*.6,h:1.2+P.y,vx:dx/d*30,vz:dz/d*30,dmg,from:'p',life:.8,r:.4},o));
}
function basicAttack(){
  const a=aimDir(),D=P.dmg;P.atkCd=P.baseCd/(P.asMul+(P.buff.frenzy>0?P.bv.frenzyA:0));
  if(P.cls==='tank')meleeSwing(P.c.mr,P.c.ma,D,0xffe0a0);
  else if(P.cls==='assassin'){P.alt=!P.alt;const fc=P.critNext>0;if(fc)P.critNext--;meleeSwing(P.c.mr,P.c.ma,D,fc?0xffd23a:0xff7070,fc)}
  else if(P.cls==='necro'){SFX.orb();P.swing=.2;shoot({mesh:orbMesh(0x40ff80,.18),x:P.x+a.x*.7,z:P.z+a.z*.7,h:1.3+P.y,vx:a.x*20,vz:a.z*20,dmg:D,from:'p',life:.8,r:.45,basic:1,trail:0x40ff80,splash:(P.atkA||1)>1?(P.atkA-1)*5:0})}
  else if(P.cls==='archer'){
    SFX.shoot();P.swing=.15;const bo={basic:1,splash:(P.atkA||1)>1?(P.atkA-1)*5:0,pierceN:1,pierceK:.7};fireArrow(mw.x,mw.z,D,bo);
    const L=P.lv[0];if(!L)return;const lv=L-1,r=Math.random();let n=0;
    const am=hasAug('archer_p')?2:1;
    if(r<[0,.02,.03,.05][lv]*am)n=3;else if(r<[.06,.11,.15,.2][lv]*am)n=2;else if(r<[.18,.26,.33,.4][lv]*am)n=1;
    if(n){const main=mobAt(mw.x,mw.z,2.5),tg=nearest(main?main.x:mw.x,main?main.z:mw.z,n,8,main);addText(P.x,2.7,P.z,'×'+(n+1),'#9dffb0',1.1);
      for(let i=0;i<n;i++){const t=tg[i]||main;if(t)fireArrow(t.x,t.z,D,bo);else{const an=Math.atan2(a.x,a.z)+(i+1)*.14*(i%2?1:-1);fireArrow(P.x+Math.sin(an)*10,P.z+Math.cos(an)*10,D,bo)}}}
  }else{
    SFX.orb();P.swing=.2;shoot({mesh:orbMesh(0x7fe0ff,.2),x:P.x+a.x*.7,z:P.z+a.z*.7,h:1.3+P.y,vx:a.x*19,vz:a.z*19,dmg:D,from:'p',life:.85,r:.45,splash:1.8*(P.atkA||1),basic:1});
  }
}
function usePassive(){
  if(P.cls!=='mage'||P.cds[0]>0||P.dead)return;const L=P.lv[0];
  if(!L){addText(P.x,2.6,P.z,'Пасивку ще не вивчено','#bbb',.9);return}
  P.cds[0]=P.c.passive.cd[L-1]*P.cdMul;P.mana=Math.min(P.maxMana,P.mana+P.maxMana*[.25,.35,.45,.55][L-1]);
  for(let i=1;i<4;i++)P.cds[i]*=.8;if(hasAug('mage_p')){P.hp=Math.min(P.maxHp,P.hp+P.maxHp*.35);addText(P.x,3.2,P.z,'+35% HP','#80ff90',1)}
  ringFx(P.x,P.z,2.2,0x5aa8ff,.6);for(let q=0;q<30;q++){const aa=q/30*TAU;emit(P.x+Math.cos(aa)*1.6,gY(P.x,P.z)+.3,P.z+Math.sin(aa)*1.6,{col:0x5aa8ff,col2:0xffffff,spd:0,dx:-Math.cos(aa)*2,dz:-Math.sin(aa)*2,vy:2.5,life:.7,size:.35})}addText(P.x,2.8,P.z,'Потік мани','#8fc8ff',1.1);SFX.skill();
}
function useSkill(i){
  if(S.cine)return;
  const sk=P.c.sk[i],L=P.lv[i+1];
  if(!L){addText(P.x,2.6,P.z,sk.ult?'Ульта відкривається з '+ULT_REQ[0]+' рівня':'Скіл не вивчено — натисни +','#bbb',.9);return}
  const cost=Math.round(sk.m[L-1]*(P.mcostMul||1)),chg=P.chg[i+1];if(P.dead||(P.ch&&P.ch.lock))return;
  if(chg?chg.n<=0:P.cds[i+1]>0)return;
  if(P.mana<cost){addText(P.x,2.6,P.z,'Мало мани','#8fb6ff',.9);return}
  P.mana-=cost;SFX.skill();
  if(chg){chg.n--;if(P.cds[i+1]<=0)P.cds[i+1]=sk.cd[L-1]*P.cdMul}else P.cds[i+1]=sk.cd[L-1]*P.cdMul;
  P.castT=.4;emit(P.x,gY(P.x,P.z)+1.8+P.y,P.z,{n:10,col:parseInt(P.c.color.slice(1),16),col2:0xffffff,spd:2,up:1.5,life:.5,size:.35});
  SK[P.cls][i](L,aimDir(),P.dmg);
}
function stormMesh(){const g=new THREE.Group(),d1=fixDagger(daggerMesh(2.2)),d2=fixDagger(daggerMesh(2.2));d2.rotation.y=Math.PI;g.add(d1,d2);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),bmat(0xff3030,.35,true));ring.rotation.x=-Math.PI/2;ring.position.y=-.9;g.add(ring);
  scene.add(g);return {g,d1,d2,ring}}
function beamMesh(){const g=new THREE.Group();
  g.add(new THREE.Mesh(box(.9,.45,10),new THREE.MeshBasicMaterial({color:0xff6a10,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false})));
  g.add(new THREE.Mesh(box(.32,.22,10),new THREE.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false})));
  const l=new THREE.PointLight(0xff7a20,1.6,8);g.add(l);scene.add(g);return g}
function meteor(x,z){
  const L=P.lv[4],D=P.dmg,r=3*SA();meteorFx(x,z,r,.62);
  timers.push({t:.62,fn:()=>{dmgArea(x,z,r,D*[2.2,2.8,3.4][L-1],{big:1,col:'#ffb060',nocrit:1})}});
}
const SK={
  tank:[
    (L,a,D)=>{const n=hasAug('tank_z')?4:3,R0=(hasAug('tank_z')?5.2:3.8)*SA();P.spin=P.spinMax=.45*n;for(let k=0;k<n;k++)timers.push({t:k*.45,fn:()=>{ringFx(P.x,P.z,R0,0xffe0a0,.45);shockwave(P.x,P.z,R0,0xffe0a0,.35);for(let q=0;q<24;q++){const aa=q/24*TAU;emit(P.x+Math.cos(aa)*1.2,gY(P.x,P.z)+1,P.z+Math.sin(aa)*1.2,{col:0xffe8b0,spd:0,dx:Math.cos(aa)*9,dz:Math.sin(aa)*9,vy:1,life:.3,size:.3})}dustPuff(P.x,P.z,8);dmgArea(P.x,P.z,R0,D*[.5,.65,.8,.95][L-1],{kb:[2,2.4,2.8,3.2][L-1],kx:P.x,kz:P.z});SFX.swing()}})},
    (L,a,D)=>{dustPuff(P.x,P.z,6);P.dash={roll:1,T:.22,vx:a.x*30,vz:a.z*30,t:.22,dmg:D*.8,stun:[.8,1,1.2,1.4][L-1],hit:new Set()};P.inv=Math.max(P.inv,.25)},
    (L)=>{P.buff.wall=5;P.bv.wall=[8,12,16,20][L-1];ringFx(P.x,P.z,2,0xb0c8ff,.6);shockwave(P.x,P.z,2.5,0xb0d0ff,.4);SFX.big();addText(P.x,2.8,P.z,'Залізна стіна: віддзеркалення!','#b0c8ff',1.1)},
    (L,a,D)=>{endCh();P.dash=null;P.ch={type:'slam',t:0,lock:1,L,D};P.inv=Math.max(P.inv,1.1);SFX.boss()}
  ],
  assassin:[
    (L,a,D)=>{const s=[1.8,2.1,2.4,2.4][L-1];shoot({mesh:grp(fixDagger(daggerMesh(s,0xf0e0e0,0xff2020))),spin:1,trail:0xff3030,x:P.x+a.x*.8,z:P.z+a.z*.8,vx:a.x*24,vz:a.z*24,dmg:D*[2.2,2.8,3.4,4.8][L-1]*(hasAug('assassin_z')?1.5:1),from:'p',life:.75,r:.45*s,pierce:1,big:1,ret:hasAug('assassin_z')});SFX.swing()},
    (L,a,D)=>{emit(P.x,gY(P.x,P.z)+1,P.z,{n:14,col:0x6a3050,spd:2,life:.5,size:.7,grow:1});P.dash={roll:1,T:.2,vx:a.x*36,vz:a.z*36,t:.2,dmg:D*.6,hit:new Set()};P.inv=Math.max(P.inv,.45);if(hasAug('assassin_x')){P.critNext=4;P.buff.fspd=3;addText(P.x,2.8,P.z,'4 крити!','#ffd23a',1.1)}},
    (L)=>{P.buff.frenzy=hasAug('assassin_c')?12:6;if(hasAug('assassin_c'))P.buff.fspd=12;P.bv.frenzyA=[.3,.45,.6,.8][L-1];P.bv.frenzyV=[.03,.045,.06,.08][L-1];ringFx(P.x,P.z,2,0xff3030,.6);addText(P.x,2.8,P.z,'Кривава лють','#ff6060',1.1)},
    (L,a,D)=>{endCh();P.ch=Object.assign({type:'storm',t:0,dur:hasAug('assassin_v')?7:4,tick:0,L,D},stormMesh());SFX.boss()}
  ],
  archer:[
    (L,a,D)=>{const h=hasAug('archer_z')?7:3;for(let k=-h;k<=h;k++){const an=Math.atan2(a.x,a.z)+k*.13*3/h;fireArrow(P.x+Math.sin(an)*10,P.z+Math.cos(an)*10,D*[.9,1,1.1,1.2][L-1])}},
    (L,a,D)=>{shoot({mesh:arrowMesh(0x40ff90,2),x:P.x,z:P.z,h:1.2+P.y,vx:a.x*34,vz:a.z*34,dmg:D*[2.5,3,3.5,4][L-1],from:'p',life:.9,r:.9,pierce:1,big:1,trail:0x60ff90,boom:hasAug('archer_x')?D*4:0})},
    (L)=>{const t=[3,3.7,4.4,5][L-1]+(hasAug('archer_c')?2:0);P.buff.evade=t;P.buff.spd=t;ringFx(P.x,P.z,1.8,0x9dffb0,.5);addText(P.x,2.8,P.z,'Танець вітру','#9dffb0',1.1)},
    (L,a,D)=>{const t=mobAt(mw.x,mw.z,1.8);endCh();P.ch={type:'barrage',t:0,dur:hasAug('archer_v')?7:4,tick:0,L,D,target:t};addText(P.x,2.8,P.z,t?'Шквал: ціль!':'Шквал: по площі','#9dffb0',1.2)}
  ],
  mage:[
    (L,a,D)=>{const dist=clamp(a.d,2,11),sx=P.x,sz=P.z,tx=P.x+a.x*dist,tz=P.z+a.z*dist;const m=orbMesh(0xff7a20,.38);const teleFx=teleFxP;
      addFx(m,.6,(e,k)=>{m.position.set(sx+(tx-sx)*k,gY(sx,sz)+1.2+Math.sin(k*Math.PI)*4+(gY(tx,tz)-gY(sx,sz))*k,sz+(tz-sz)*k)});SFX.orb();teleFx(tx,tz,3.2,.6,0xff8030);
      timers.push({t:.6,fn:()=>{ringFx(tx,tz,3.2,0xff7a20,.4);flameBurst(tx,tz,3.2);flash(tx,tz,0xff7a20,3);shockwave(tx,tz,3.2,0xffa040);dmgArea(tx,tz,3.2,D*[1.6,2,2.4,2.8][L-1],{big:1,nocrit:1});fireZone(tx,tz,3.2,3,D*[.25,.3,.35,.4][L-1]);SFX.big();
        if(hasAug('mage_z'))for(let k=0;k<5;k++){const an=k/5*TAU+rnd(0,1),x=tx+Math.cos(an)*3.2,z=tz+Math.sin(an)*3.2;teleFx(x,z,2,.4,0xff8030);timers.push({t:.4,fn:()=>{ringFx(x,z,2,0xff7a20,.35);burst(x,z,5,0xff7a20);dmgArea(x,z,2,D*[1.6,2,2.4,2.8][L-1]*.6,{nocrit:1});SFX.big()}})}}})},
    (L,a,D)=>{endCh();P.ch={type:'beam',t:0,dur:2.5,tick:0,L,D,mesh:beamMesh()}},
    (L,a,D)=>{endCh();P.ch={type:'breath',t:0,dur:1.05,tick:0,L,D};SFX.big()},
    (L)=>{P.buff.asc=[6,7,8][L-1];P.metT=0;ringFx(P.x,P.z,2.5,0xc080ff,.6);addText(P.x,3,P.z,'Вознесіння! ПКМ — метеор','#d0a0ff',1.2);SFX.boss()}
  ]
};
SK.necro=[(L)=>summonArmy(L),(L)=>castAura(L),(L)=>summonPriests(L),(L)=>summonBoneDragon(L)];
function endCh(){
  const c=P&&P.ch;if(!c)return;
  if(c.mesh)scene.remove(c.mesh);if(c.g)scene.remove(c.g);
  if(c.type==='ram'||c.type==='slam'){const sh=P.mesh.userData.shield;sh.scale.setScalar(1);if(sh.userData.p0){sh.position.copy(sh.userData.p0);sh.rotation.set(0,0,0)}P.y=0}
  P.ch=null;
}
function updateChannel(c,dt){
  c.t+=dt;const gy=gY(P.x,P.z);
  if(c.type==='ram'){
    if(c.t<c.dur){P.x+=c.vx*dt;P.z+=c.vz*dt;const len=Math.hypot(c.vx,c.vz)||1,ux=c.vx/len,uz=c.vz/len;
      mobs.slice().forEach(m=>{if(c.hit.has(m)||m.dead||m.untarget)return;const dx=m.x-P.x,dz=m.z-P.z;if(Math.hypot(dx,dz)<m.r+1.9){c.hit.add(m);const side=(dx*uz-dz*ux)>=0?1:-1;
        hurtMob(m,c.D*[1.5,2,2.5][c.L-1],{kb:3.5,kdir:{x:uz*side,z:-ux*side},stun:.6,nocrit:1});SFX.hit()}});
      if(Math.random()<.4)burst(P.x,P.z,1,0x6a5a4a,.2);dustPuff(P.x,P.z,2,0x7a6a50,.9);emit(P.x,gY(P.x,P.z)+1.2,P.z,{n:3,col:0xffd080,spd:1.5,life:.3,size:.35})}
    else if(c.t<c.dur+.45){P.y=Math.sin((c.t-c.dur)/.45*Math.PI)*2.6}
    else{P.y=0;ringFx(P.x,P.z,5.5,0xff8030,.6);shockwave(P.x,P.z,5.5,0xffc080,.5);flameBurst(P.x,P.z,4);flash(P.x,P.z,0xff8030,3);dustPuff(P.x,P.z,14,0x7a6a50,1.2);
      dmgArea(P.x,P.z,5.5,c.D*[3,4,5][c.L-1]*(hasAug('tank_v')?1.5:1),{kb:5,kx:P.x,kz:P.z,stun:1,big:1,nocrit:1});fireZone(P.x,P.z,4,4,c.D*[.3,.4,.5][c.L-1]);shake(.5);SFX.big();endCh()}
  }else if(c.type==='slam'){tankSlamUpdate(c,dt);
  }else if(c.type==='breath'){mageBreathUpdate(c,dt);
  }else if(c.type==='storm'){
    const k=Math.min(1,c.t/c.dur),r=1.5+4*Math.sin(Math.PI*k);
    c.g.position.set(P.x,gy+1+P.y,P.z);c.g.rotation.y+=dt*11;c.d1.position.x=r;c.d2.position.x=-r;c.ring.scale.setScalar(r);
    {const ca=Math.cos(c.g.rotation.y),sa=Math.sin(c.g.rotation.y);[1,-1].forEach(s=>emit(P.x+ca*r*s,gy+1,P.z-sa*r*s,{n:2,col:0xff2a2a,col2:0xffd0d0,spd:.4,life:.35,size:.45}))}
    c.tick-=dt;if(c.tick<=0){c.tick=.2;dmgArea(P.x,P.z,r+.8,c.D*[.45,.6,.8][c.L-1],{heal:.12,nocrit:1,col:'#ff9090'});SFX.swing()}
    if(hasAug('assassin_v'))mobs.forEach(m=>{if(m.dead||m.untarget||m.def.boss||m.def.prop)return;const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz);if(d<7&&d>1.2){m.x+=dx/d*3*dt;m.z+=dz/d*3*dt}});
    if(c.t>=c.dur)endCh();
  }else if(c.type==='barrage'){
    if(c.target&&(c.target.dead||c.target.untarget))c.target=null;c.tick-=dt;
    if(c.tick<=0){c.tick=.07;const dm=c.D*[.6,.8,1][c.L-1];let t=c.target;
      if(!t){const tg=nearest(P.x,P.z,8,12);t=tg[Math.floor(Math.random()*tg.length)]}
      if(t)fireArrow(t.x+rnd(-.3,.3),t.z+rnd(-.3,.3),dm,{critc:.35});else{const an=rnd(0,TAU);fireArrow(P.x+Math.cos(an)*9,P.z+Math.sin(an)*9,dm,{critc:.35})}
      if(Math.random()<.35)SFX.shoot()}
    if(c.t>=c.dur)endCh();
  }else if(c.type==='beam'){
    const a=aimDir(),L=hasAug('mage_x')?16:10;c.mesh.scale.z=L/10;c.mesh.position.set(P.x+a.x*(L/2+.5),gy+1.3+P.y,P.z+a.z*(L/2+.5));c.mesh.rotation.y=Math.atan2(a.x,a.z);c.mesh.scale.x=1+Math.sin(c.t*40)*.2;
    {const kk=Math.random()*L;emit(P.x+a.x*kk,gy+1.3+P.y,P.z+a.z*kk,{n:2,col:0xff9a30,col2:0xffe0a0,spd:1.2,up:1,life:.35,size:.4});sparks(P.x+a.x*(L+.5),gy+1.2,P.z+a.z*(L+.5),0xffb040,2,4)}
    c.tick-=dt;if(c.tick<=0){c.tick=.2;const pct=[.015,.02,.025,.03][c.L-1];
      mobs.slice().forEach(m=>{if(m.dead||m.untarget)return;const dx=m.x-P.x,dz=m.z-P.z,along=dx*a.x+dz*a.z;if(along<0||along>L+.5+m.r)return;
        if(Math.abs(dx*a.z-dz*a.x)<m.r+.6){const p=m.def.prop?0:pct*(m.def.boss?.2:m.def.mini?.5:1);hurtMob(m,(c.D*[.25,.3,.35,.4][c.L-1]+m.maxHp*p/P.dmgMul)*(hasAug('mage_x')?1.4:1),{nocrit:1,col:'#ffb060',nodge:1,slow:hasAug('mage_x')?1:0})}});
      if(Math.random()<.5)tone(rnd(180,220),.15,'sawtooth',.03)}
    if(c.t>=c.dur)endCh();
  }
}
function passives(dt,moving){
  const L=P.lv[0];
  if(P.cls==='tank')P.stacks=P.stacks.map(t=>t-dt).filter(t=>t>0);
  if(!L)return;
  if(P.cls==='assassin'&&(moving||hasAug('assassin_p'))){P.pT+=dt;
    if(P.pT>=[16,13,11,9][L-1]-(hasAug('assassin_p')?3:0)){const tg=nearest(P.x,P.z,[1,2,2,3][L-1]+(hasAug('assassin_p')?2:0),13);
      if(tg.length){P.pT=0;SFX.shoot();tg.forEach(t=>{const dx=t.x-P.x,dz=t.z-P.z,d=Math.hypot(dx,dz)||1;const dm=fixDagger(daggerMesh(2.4,0xffd0d0,0xff2020));dm.add(new THREE.Mesh(box(.5,.3,2),bmat(0xff3030,.35,true)));shoot({mesh:dm,x:P.x,z:P.z,h:1.4,vx:dx/d*20,vz:dz/d*20,dmg:P.dmg*1.6,from:'p',life:.9,r:.6,trail:0xff3030,big:1})});addText(P.x,2.8,P.z,'Кинджали!','#ff8080',1)}}}
}
function archerSpray(dt){
  if(P.cls==='archer'&&P.buff.evade>0){P.spray-=dt;
    if(P.spray<=0){P.spray=.12;const tg=nearest(P.x,P.z,6,11),t=tg[Math.floor(Math.random()*tg.length)];
      if(t)fireArrow(t.x,t.z,P.dmg*.45);else{const an=rnd(0,TAU);fireArrow(P.x+Math.cos(an)*9,P.z+Math.sin(an)*9,P.dmg*.45)}}}
}

/* ---------- stats from level + items + augment ---------- */
/* the hero's own damage is about two thirds of what it used to be: the rest has to be bought (items carry the run) */
const HERO_DMG_K=.58,HERO_LVL_DMG=.022;
const ITEM_EFF={archer:{dmg:.45,as:.6,basic:.6},mech:{dmg:.45,as:.6,basic:.6}};
function computeStats(){
  const c=P.c,s={unit:0,hp:0,mp:0,dmg:0,amp:0,skill:0,basic:0,boss:0,mcost:0,as:0,crit:0,critMul:2,vamp:0,armor:0,hpr:0,hprPct:0,mpr:0,cdr:[],ms:0,aoe:0,spell:0,mvamp:0,mcrit:0,mcritMul:1.75},fx={};
  /* the fast shooters (archer, mechanic) hit several times a second: flat damage, attack speed and basic-attack bonuses from items
     count for less on them, otherwise every arrow or bullet carried the whole bag and they outran everyone by two to three times */
  const ef=(typeof ITEM_EFF!=='undefined'&&ITEM_EFF[P.cls])||{};
  P.items.forEach(id=>{const it=ITEM[id];if(!it)return;if(it.fx)fx[it.fx]=(fx[it.fx]||0)+1;for(const k in it.s){if(k==='cdr')s.cdr.push(it.s.cdr);else if(k==='critMul')s.critMul=Math.max(s.critMul,it.s.critMul);else if(k==='mcritMul')s.mcritMul=Math.max(s.mcritMul,it.s.mcritMul);else if(k in s)s[k]+=it.s[k]*(ef[k]??1)}});
  if(hasAug('tank_p'))s.hp+=400;
  const el=P.elixOn||{};if(el.amp)s.amp+=.2;
  const r=P.maxHp?P.hp/P.maxHp:1,rm=P.maxMana?P.mana/P.maxMana:1;
  P.maxHp=Math.round(c.hp+P.lvlHp+s.hp);P.hp=Math.min(P.maxHp,Math.max(1,r*P.maxHp));
  P.maxMana=Math.round(c.mp+s.mp);P.mana=Math.min(P.maxMana,rm*P.maxMana);
  P.dmg=(c.dmg*HERO_DMG_K+P.lvlDmg+s.dmg)*(1+s.amp);P.asMul=1+Math.min(.8,s.as);P.critAdd=Math.min(.45,s.crit);P.critMul=s.critMul;P.vamp=Math.min(.15,s.vamp);P.armor=c.armor+s.armor;
  P.skillAmp=1+s.skill;P.basicAmp=1+s.basic;P.bossAmp=1+s.boss;P.mcostMul=1-Math.min(.4,s.mcost);P.ifx=fx;P.dmgIn=el.def?.8:1;
  P.atkA=1+Math.min(.5,s.aoe);P.spellA=1+Math.min(.5,s.spell);P.mvamp=Math.min(.15,s.mvamp);P.mcrit=Math.min(.5,s.mcrit);P.mcritMul=s.mcritMul;if(typeof perkStats==='function')perkStats(s);
  P.unitMul=1+s.unit;P.hpRegFlat=s.hpr;P.hpRegPct=.0025+s.hprPct;P.manaReg=c.mpr+s.mpr;P.cdMul=Math.max(.7,s.cdr.reduce((a,v)=>a*(1-v),1));P.spdMul=1+s.ms;
}

function SA(){return P&&P.spellA||1}
