/* =====================================================================
   УНИКАЛЬНЫЕ МЕХАНИКИ (аудит): у шести боссов были клоны, у шести — расходящиеся кольца, у четырёх — воронки,
   у двух — копья с неба. Повторы заменены приёмами, которых нет ни у кого другого:
   - Повелитель Пепла: «Пепельная корона» — огненное кольцо СЖИМАЕТСЯ к герою, брешь в нём бежит по кругу (вместо клонов);
   - Граф Вальдек: «Кровавая пляска» — каждый шаг ранит, а граф трижды бросается напролом (вместо двойника);
   - Хранитель Времени: «Отмотка» — через миг героя возвращает в отмеченную точку, и туда бьёт взрыв (вместо воронки песочных часов);
   - Кардинал: «Безымянность» — навыки заблокированы, пока не поймаешь улетающий знак имени (вместо тяги к себе);
   - Трёхглавый медведь: «Три пасти» — три струи (лёд, огонь, яд) вращаются вокруг него (вместо кольца рёва);
   - Тот, что спит под миром: «Не смотри» — глаза открываются по арене, вспышка оглушает, если курсор смотрит на глаз (вместо кольца);
   - Ледяной дракон: «Лёд под ногами» — на льду героя несёт и не остановиться, сверху падают сосульки (вместо копий).
   ===================================================================== */
const BX={};
/* the ring that closes in, with a gap that runs around it */
function bxClosingRing(cx,cz,R0,R1,T,dmg,col,gw,spin){const grp=new THREE.Group();scene.add(grp);let hit=false,a0=P?Math.atan2(P.x-cx,P.z-cz)+Math.PI:0;const base=gY(cx,cz);let mesh=null;
  addFx(grp,T,(e,k)=>{const r=R0+(R1-R0)*sstep(k),ga=a0+spin*e.t;if(mesh){grp.remove(mesh);mesh.geometry.dispose()}const g=new THREE.CylinderGeometry(r,r,1.6,64,1,true,ga+gw/2,TAU-gw);g.translate(0,.8,0);mesh=new THREE.Mesh(g,afxBeamMatCached(col));mesh.renderOrder=7;grp.add(mesh);grp.position.set(cx,base,cz);
    if(Math.random()<.95){const a=ga+gw/2+Math.random()*(TAU-gw);emit(cx+Math.sin(a)*r,gY(cx,cz)+.3,cz+Math.cos(a)*r,{col,col2:0xffd060,spd:.6,up:2,life:.45,size:.5})}
    for(let s=-1;s<=1;s+=2){const a=ga+s*gw/2;if(Math.random()<.5)emit(cx+Math.sin(a)*r,gY(cx,cz)+.4,cz+Math.cos(a)*r,{col:0xffffff,spd:.3,up:1,life:.3,size:.35})}
    if(hit||!enemyCanHit())return;const d=Math.hypot(P.x-cx,P.z-cz);if(Math.abs(d-r)>.8+P.r*.5)return;const pa=Math.atan2(P.x-cx,P.z-cz);if(Math.abs(Math.atan2(Math.sin(pa-ga),Math.cos(pa-ga)))<gw/2)return;hit=true;hurtPlayer(dmg,{kb:3,kbFrom:{x:cx,z:cz}})})}
ashClones=function(m){bossAct(m,'raise',.6,3.4,.6,{block:1});banner('Пепельная корона','Огненное кольцо сжимается — выйди через бегущую брешь');SFX.big&&SFX.big();const cx=P.x,cz=P.z;
  bxClosingRing(cx,cz,13,1.2,3.4,m.dmg*1.7,0xff6020,1.05,.75);timers.push({t:3.4,fn:()=>{if(m.dead)return;aoeCircle(cx,cz,2.2,.01,m.dmg*1.4,{col:0xff6020,col2:0xffd060,debris:0x2a1a14});flameBurst&&flameBurst(cx,cz,2.2)}})};
/* blood dance: moving bleeds; the count charges three times */
valDouble=function(m){bossAct(m,'cast',.4,4.6,.4,{block:1});banner('Кровавая пляска','Каждый шаг ранит — стой и уклонись в последний миг');const st={x:P.x,z:P.z,acc:0};
  addFx(new THREE.Object3D(),4.6,(e,k)=>{if(!P||P.dead)return;const d=Math.hypot(P.x-st.x,P.z-st.z);st.x=P.x;st.z=P.z;if(d<2)st.acc+=d;if(Math.random()<.3)emit(P.x,gY(P.x,P.z)+.1,P.z,{col:0x8a0010,spd:.2,up:.2,life:.8,size:.3});
    if(st.acc>1.5){st.acc=0;if(enemyCanHit()){hurtPlayer(cDmg()*.55,{});addText(P.x,2.8,P.z,'Кровь','#ff3040',.8);emit(P.x,gY(P.x,P.z)+1,P.z,{n:10,col:0xc01020,spd:2,up:1,life:.5,size:.3})}}});
  for(let i=0;i<3;i++)timers.push({t:.5+i*1.4,fn:()=>{if(m.dead||!P)return;const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,L=d+4;lineTele(m.x,m.z,ux,uz,L,2.2,1.05,0xff2040);
    timers.push({t:1.05,fn:()=>{if(m.dead)return;const sx=m.x,sz=m.z;aoeLine(sx,sz,ux,uz,L,2.2,0,m.dmg*1.5,{col:0xff2040,debris:0});addFx(new THREE.Object3D(),.28,(e,k)=>{if(!m.dead){m.x=bkClampX(sx+ux*L*k);m.z=bkClampZ(sz+uz*L*k);m.face=Math.atan2(ux,uz)}})}})}})};
/* the keeper winds the hero back to a marked moment, and strikes there */
{const H=KEEP.skills.find(s=>s.id==='hourglass');if(H)H.go=function(m,c){if(!P)return false;bossAct(m,'point',.4,1.2,.4,{block:1});banner('Отмотка','Через миг тебя вернёт назад — сразу беги');const ax=P.x,az=P.z;
  const d=decal(ax,az,4,clockTex(),0xffffff,.0,0);const pil=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,6,16,1,true),bmat(0x60c0ff,.35,true));pil.position.set(ax,gY(ax,az)+3,az);world.add(pil);
  addFx(new THREE.Object3D(),2.6,(e,k)=>{d.material.opacity=.3+.5*k;d.rotation.z=k*TAU*2;pil.material.opacity=.2+.4*k});
  timers.push({t:2.6,fn:()=>{world.remove(d);world.remove(pil);if(m.dead||!P||P.dead)return;emit(P.x,gY(P.x,P.z)+1,P.z,{n:24,col:0x80d0ff,spd:3,up:1,life:.5,size:.4});P.x=ax;P.z=az;flash(ax,az,0x60c0ff,4);addText(ax,3,az,'Отмотано!','#80d0ff',1.2);
    aoeCircle(ax,az,3.2,.95,m.dmg*1.8,{col:0x60c0ff,col2:0xffffff,debris:0,onHit:(x,z)=>{shockwave(x,z,3.4,0x60c0ff,.5);lightColumn(x,z,1.6,0x60c0ff,.4)}})}})}}
/* the cardinal erases the hero's name: no skills until the drifting sign of the name is caught */
{const N=CARD.skills.find(s=>s.id==='nameless');if(N)N.go=function(m,c){if(!P||P.nameless>0)return false;bossAct(m,'cast',.5,.8,.4,{block:1});banner('Безымянность','Навыки стёрты — поймай улетающий знак имени');P.nameless=9;
  const a=rnd(0,TAU),o={x:bkClampX(P.x+Math.sin(a)*9),z:bkClampZ(P.z+Math.cos(a)*9)};const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.TorusGeometry(.45,.05,6,24),bmat(0xffffff,.9,true)),new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),bmat(0xb050ff,.9,true)));world.add(g);
  addFx(new THREE.Object3D(),9,(e,k)=>{if(!P||!(P.nameless>0)){world.remove(g);return}const dx=o.x-P.x,dz=o.z-P.z,d=Math.hypot(dx,dz)||1;if(d<5){o.x=bkClampX(o.x+dx/d*2.2/60);o.z=bkClampZ(o.z+dz/d*2.2/60)}g.position.set(o.x,gY(o.x,o.z)+1.2+Math.sin(e.t*4)*.15,o.z);g.rotation.y+=.05;g.rotation.x+=.03;
    if(Math.random()<.4)emit(o.x,gY(o.x,o.z)+1.2,o.z,{col:0xd0a0ff,spd:.3,up:.4,life:.4,size:.25});if(d<1.3){P.nameless=0;world.remove(g);addText(P.x,3,P.z,'Имя возвращено','#ffffff',1.3);flash(P.x,P.z,0xffffff,3)}})}}
{const _us=useSkill;useSkill=function(i){if(P&&P.nameless>0){if(!P._nmT||performance.now()-P._nmT>700){P._nmT=performance.now();addText(P.x,2.8,P.z,'Без имени','#b080ff',.9)}return}return _us.apply(this,arguments)}}
{const _up=update;update=function(dt){_up(dt);if(P&&P.nameless>0){P.nameless-=dt;if(P.dead)P.nameless=0}}}
/* three heads breathe frost, fire and poison, and the streams turn around the bear */
bearRoar=function(m){bossAct(m,'rage',.8,3.8,.7,{block:1});banner('Три пасти','Три струи вращаются — держись в просвете');SFX.roar&&SFX.roar();const cols=[0x9fe0ff,0xff6020,0x80ff40],a0=Math.atan2(P.x-m.x,P.z-m.z)+.9,R=11,spread=.62,dir=Math.random()<.5?1:-1,grp=new THREE.Group();
  const cones=cols.map(c=>{const ms=new THREE.Mesh(new THREE.CircleGeometry(R,24,-spread/2,spread),bmat(c,.32,true));ms.rotation.x=-Math.PI/2;grp.add(ms);return ms});scene.add(grp);let tk=0;
  timers.push({t:.8,fn:()=>{addFx(grp,3.6,(e,k)=>{if(m.dead)return;const rot=a0+dir*e.t*.85;grp.position.set(m.x,gY(m.x,m.z)+.25,m.z);cones.forEach((ms,i)=>{const a=rot+i*TAU/3;ms.rotation.z=a-Math.PI/2;ms.material.opacity=.3+.1*Math.sin(e.t*20+i);
      for(let q=0;q<2;q++){const rr=rnd(1,R),aa=a+rnd(-spread/2,spread/2);emit(m.x+Math.sin(aa)*rr,gY(m.x,m.z)+.8,m.z+Math.cos(aa)*rr,{col:cols[i],spd:1,up:.6,life:.35,size:.5})}});
    tk-=1/60;if(tk>0||!enemyCanHit())return;const d=Math.hypot(P.x-m.x,P.z-m.z);if(d>R+P.r)return;const pa=Math.atan2(P.x-m.x,P.z-m.z);for(let i=0;i<3;i++){const a=rot+i*TAU/3;if(Math.abs(Math.atan2(Math.sin(pa-a),Math.cos(pa-a)))<spread/2+.05){tk=.35;hurtPlayer(m.dmg*.55,i===0?{slow:1}:i===2?{}:{});addText(P.x,2.8,P.z,['Мороз','Пламя','Яд'][i],'#'+cols[i].toString(16).padStart(6,'0'),.8);break}}})}});return 4.6};
/* eyes open around the arena; one flash stuns whoever looks at it (the cursor's direction) */
slpPulse=function(m){bossAct(m,'cast',.5,3.6,.5,{block:1});banner('Не смотри','Отведи курсор от глаза, когда он вспыхнет');for(let i=0;i<3;i++)timers.push({t:.5+i*1.05,fn:()=>{if(m.dead||!P)return;const a=rnd(0,TAU),r=rnd(6,9),x=bkClampX(P.x+Math.sin(a)*r),z=bkClampZ(P.z+Math.cos(a)*r);
    const g=new THREE.Group(),ball=new THREE.Mesh(new THREE.SphereGeometry(.7,16,12),new THREE.MeshStandardMaterial({color:0xe8d8d0,emissive:0x302030,roughness:.35})),iris=new THREE.Mesh(new THREE.SphereGeometry(.34,12,8),bmat(0xb050ff,1,true));iris.position.z=.5;iris.scale.z=.4;ball.add(iris);g.add(ball);world.add(g);
    addFx(new THREE.Object3D(),1.6,(e,k)=>{g.position.set(x,gY(x,z)+2.2,z);if(P)g.lookAt(P.x,gY(P.x,P.z)+1,P.z);const s=k<.15?k/.15:k>.85?(1-k)/.15:1;g.scale.setScalar(Math.max(.01,s));iris.material.color.setHex(e.t>.85&&e.t<1.1?0xffffff:0xb050ff)});
    timers.push({t:.95,fn:()=>{if(m.dead||!P)return;flash(x,z,0xd060ff,4);if(!enemyCanHit())return;const ad=typeof aimDir==='function'?aimDir():{x:0,z:1},dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)||1;
      if((ad.x*dx+ad.z*dz)/d>.72){P.rootT=Math.max(P.rootT||0,1.2);hurtPlayer(m.dmg*1.2,{});addText(P.x,3,P.z,'Взгляд бездны!','#d060ff',1.2)}else addText(P.x,3,P.z,'Отвёл взгляд','#c0b0e0',.9)}});timers.push({t:1.65,fn:()=>world.remove(g)})}});return 4.2};
/* ice under the feet: on the ice the hero slides and cannot stop, icicles fall */
drgSpears=function(m){bossAct(m,'roar',.6,.6,.6,{block:1,face:bbAng(m)});banner('Лёд под ногами','На льду тебя несёт — не въедь под сосульку');SFX.roar&&SFX.roar();const pts=[[P.x,P.z]];for(let i=0;i<2;i++)pts.push([bkClampX(P.x+rnd(-7,7)),bkClampZ(P.z+rnd(-7,7))]);
  pts.forEach(([x,z])=>{const R=3.8,d=decal(x,z,R*2,crackTex(),0xc8f0ff,.0,0),ice=new THREE.Mesh(new THREE.CircleGeometry(R,32),new THREE.MeshStandardMaterial({color:0xcfeaff,transparent:true,opacity:0,roughness:.02,metalness:.6,envMap:typeof ENVTEX!=='undefined'?ENVTEX:null,depthWrite:false}));ice.rotation.x=-Math.PI/2;ice.position.set(x,gY(x,z)+.06,z);ice.renderOrder=2;world.add(ice);
    BX.ice=(BX.ice||[]).concat([{x,z,r:R,until:performance.now()/1000+9}]);let ic=0;
    addFx(new THREE.Object3D(),9.6,(e,k)=>{ice.material.opacity=Math.min(.7,e.t*1.5)*(k>.9?(1-k)*10:1);d.material.opacity=ice.material.opacity*.6;ic-=1/60;if(ic<=0&&e.t>1){ic=rnd(.7,1.1);const a=rnd(0,TAU),r=rnd(0,R);bkCircle(x+Math.sin(a)*r,z+Math.cos(a)*r,1.1,.8,'S',{col:0xc8f0ff,col2:0xffffff,debris:0xdfeaf2})}
      if(k>.99){world.remove(ice);world.remove(d)}})});return 1.8};
{const _up=update;update=function(dt){_up(dt);if(!P||P.dead||!BX.ice||!BX.ice.length)return;const t=performance.now()/1000;BX.ice=BX.ice.filter(q=>q.until>t);const on=BX.ice.some(q=>Math.hypot(P.x-q.x,P.z-q.z)<q.r);
  if(!on){P.slide=null;return}const v=Math.hypot(P.vx||0,P.vz||0);if(!P.slide)P.slide={x:0,z:0};if(v>.5){P.slide.x+=((P.vx||0)-P.slide.x)*Math.min(1,dt*1.2);P.slide.z+=((P.vz||0)-P.slide.z)*Math.min(1,dt*1.2)}else{P.slide.x*=Math.pow(.6,dt);P.slide.z*=Math.pow(.6,dt)}
  P.x=bkClampX(P.x+P.slide.x*dt*.9);P.z=bkClampZ(P.z+P.slide.z*dt*.9);if(Math.random()<dt*8)emit(P.x,gY(P.x,P.z)+.1,P.z,{col:0xdff4ff,spd:.5,up:.3,life:.3,size:.25})}}
/* Selena's ground strike is not called a "judgement" (two other bosses have one) */
{const J=SEL1.skills.find(s=>s.id==='judge');if(J){const g=J.go;J.go=function(m,c){const _b=banner;banner=function(t,s){if(t==='Лунный суд')t='Тень полумесяца';return _b(t,s)};try{return g.call(this,m,c)}finally{banner=_b}}}}
