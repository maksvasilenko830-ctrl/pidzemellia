/* Everything the two boss documents still asked for: the minibosses' missing attacks, passport details that were left out,
   a reaction to big hits, distortion before the Cardinal's strong attacks and the Cardinal's reward. */

/* ===== Мінібоси: атаки з «бібліотеки боїв», яких ще не було (окремий шар розкладу) ===== */
const bfxMob=(t,x,z)=>{try{const m=spawnMob(t,bkClampX(x),bkClampZ(z));if(m){m.intro=0;lightColumn(m.x,m.z,.6,0xff6030,.4)}return m}catch(e){return null}};
/* inward ice ring with two cracks: walk out through a crack or roll over the ice */
const bxRingIn=bkNet('ringIn',function(x,z,o){const R0=o.r0||7,R1=o.r1||1.2,T=o.T||2.6,band=1,col=o.col||0x9fe8ff,gaps=o.gaps||[];teleFx(x,z,R0,.5,col);
  gaps.forEach(([a,w])=>{for(let k=0;k<3;k++){const rr=R0-1-k*1.8;afxSoftRing(x+Math.sin(a)*rr,z+Math.cos(a)*rr,.6,0xffffff,T+.5,{s0:1,s1:1.1,a:.9})}});
  timers.push({t:.5,fn:()=>{const grp=new THREE.Group(),G=gaps.map(([a,w])=>[((a%TAU)+TAU)%TAU,w]).sort((p,q)=>p[0]-q[0]),segs=[];for(let i=0;i<G.length;i++){const e=G[i][0]+G[i][1]/2,n=G[(i+1)%G.length],s2=n[0]-n[1]/2+(i===G.length-1?TAU:0);if(s2>e)segs.push([e,s2-e])}
    if(!G.length)segs.push([0,TAU]);segs.forEach(([s,l])=>{const g=new THREE.CylinderGeometry(1,1,1.6,Math.max(6,Math.round(l*12)),1,true,s,l);g.translate(0,.8,0);const mm=new THREE.Mesh(g,bbWallMat(col));grp.add(mm)});scene.add(grp);let hit=false;
    addFx(grp,T,(e,k)=>{const r=R0+(R1-R0)*k;grp.position.set(x,gY(x,z),z);grp.scale.set(r,1,r);if(Math.random()<.6){const a=rnd(0,TAU);emit(x+Math.sin(a)*r,gY(x,z)+.4,z+Math.cos(a)*r,{col:0xdff4ff,spd:.5,up:1.5,life:.4,size:.4})}
      if(hit||!enemyCanHit()||bkDodging())return;const d=Math.hypot(P.x-x,P.z-z);if(Math.abs(d-r)>band/2+P.r*.5)return;const pa=Math.atan2(P.x-x,P.z-z);for(const [ga,gw] of gaps)if(Math.abs(Math.atan2(Math.sin(pa-ga),Math.cos(pa-ga)))<gw/2)return;
      hit=true;hurtPlayer(0,bkHit(o.tier||'M',{slow:1.5,kb:2,kbFrom:{x,z}}))})}})});
function bxBanner(m){const g=new THREE.Group(),pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,2.2,5),bvMat(0x4a3420));pole.position.y=1.1;const fl=new THREE.Mesh(new THREE.PlaneGeometry(.7,.5),new THREE.MeshStandardMaterial({color:0x9a1a14,side:THREE.DoubleSide}));fl.position.set(.36,1.9,0);g.add(pole,fl);m.mesh.add(g);return g}
bbRig('warchief',[
  {id:'cleaver',cd:6,go(m){bbMiniAnim(m,.7);const a=bbAng(m),ux=Math.sin(a),uz=Math.cos(a);bkCone(m.x,m.z,a,1.22,4.5,.7,'L',{col:0xff3020,col2:0xffd090});
    timers.push({t:.75,fn:()=>{if(m.dead)return;const ex=bkClampX(m.x+ux*5),ez=bkClampZ(m.z+uz*5);dustPuff(m.x,m.z,6,0x8a7a60,1);valDash(m,ex,ez,.25);bkCircle(ex,ez,2.4,.3,'M',{col:0xff5030,col2:0xffd090,kb:4,kbFrom:{x:ex,z:ez}})}});return 1.4}},
  {id:'horn',cd:16,first:6,go(m){bbMiniAnim(m,.8);addText(m.x,3,m.z,'На абордаж!','#ffb070',1.3);if(typeof SFX!=='undefined'&&SFX.roar)SFX.roar();const a=bbAng(m);
    [1,-1].forEach(s=>bfxMob('goblin',P.x+Math.cos(a)*s*6,P.z-Math.sin(a)*s*6));const b=bfxMob('goblin',m.x-Math.sin(a)*3,m.z-Math.cos(a)*3);if(b){bxBanner(b);b.bxBanner=1;m.wcBan=b;addText(b.x,2.6,b.z,'Прапороносець','#ff9080',1.2)}return .8}}],null,{k:'bx',gap:3});
bbRig('shaman',[
  {id:'totem',cd:14,first:5,go(m){bbMiniAnim(m,.8);const n=(m._ph||0)>=1?2:1;for(let i=0;i<n;i++){const a=rnd(0,TAU),t=bkNode('totem',m.x+Math.sin(a)*4,m.z+Math.cos(a)*4,{hits:3,life:10,name:'Тотем трясовини'});if(t)t.bxSlow=3.5}return .6}},
  {id:'sickle',cd:9,go(m){bbMiniAnim(m,.6);const a=bbAng(m),ux=Math.sin(a),uz=Math.cos(a);bbWave(m.x+ux,m.z+uz,ux,uz,20,7,13,'L',{col:0xe8c080,crest:0xfff0c0,warn:.6,h:2.2,kb:3});
    timers.push({t:.75,fn:()=>{if(!m.dead)bbWave(m.x+ux,m.z+uz,ux,uz,20,7,15,'L',{col:0xd8a050,crest:0xfff0c0,warn:.35,h:.55,kb:2,cover:false})}});return 1.2}}],null,{k:'bx',gap:3});
bbRig('troll',[
  {id:'swipe',cd:6,max:6,go(m){bbMiniAnim(m,.85);const a=bbAng(m);bkCone(m.x,m.z,a,2.1,5,.85,'M',{col:0x9fe8ff,col2:0xffffff,debris:0xdfeaf2});
    timers.push({t:.9,fn:()=>{if(m.dead)return;for(let i=0;i<5;i++){const an=a+rnd(-.9,.9),d=rnd(1.5,4.5),x=m.x+Math.sin(an)*d,z=m.z+Math.cos(an)*d;enemyZone(bkClampX(x),bkClampZ(z),.9,(m._ph||0)>=1?6:4,cDmg()*.4,{col:0x9fe8ff});crystalSpikes(x,z,.9,0x9fe8ff)}}});return 1.4}},
  {id:'prison',cd:22,first:10,go(m){bbMiniAnim(m,1);addText(m.x,3.2,m.z,'Льодова в’язниця!','#bfeaff',1.4);const g1=rnd(0,TAU);bxRingIn(P.x,P.z,{r0:7,r1:1.2,T:2.6,tier:'M',gaps:[[g1,.9],[g1+Math.PI+rnd(-.6,.6),.9]]});
    timers.push({t:3.2,fn:()=>{if(!m.dead){shake(.3);bkOpen(m,1.8,'Троль б’є по кризі — бий!')}}});return 3.4}}],null,{k:'bx',gap:3});
bbRig('ent',[
  {id:'grove',cd:18,first:8,go(m){bossAct(m,'roots',.5,.4,.4,{block:1});const cx=P.x,cz=P.z,rot=rnd(0,TAU);for(let i=0;i<3;i++){const a=rot+i*TAU/3,x=bkClampX(cx+Math.sin(a)*6),z=bkClampZ(cz+Math.cos(a)*6),tok=bbTok();
      bkNode('knot',x,z,{hits:2.5,life:2.5,name:'Кореневий вузол',onBreak:()=>{tok.on=true}});timers.push({t:.1,fn:()=>{const dx=cx-x,dz=cz-z,d=Math.hypot(dx,dz)||1;bkLine(x,z,dx/d,dz/d,d+1,2.2,2.4,'L',{root:.6,col:0x8a5a20,col2:0xc0ff60,debris:0x5a3a22,safe:tok})}})}return 1}},
  {id:'dash',cd:6,ph:2,min:3,go(m){const a=bbAng(m),x=bkClampX(m.x+Math.sin(a)*4),z=bkClampZ(m.z+Math.cos(a)*4);lineTele(m.x,m.z,Math.sin(a),Math.cos(a),4,2,.45,0x8a5a20);timers.push({t:.45,fn:()=>{if(m.dead)return;valDash(m,x,z,.25);bkCircle(x,z,2.2,.3,'L',{col:0x8a5a20,debris:0x5a3a22})}});return .9}}],null,{k:'bx',gap:3});
bbRig('worm',[{id:'hunger',cd:20,first:12,go(m){const cx=bkClampX(P.x),cz=bkClampZ(P.z),rot=rnd(0,TAU);for(let i=0;i<3;i++){const a=rot+i*TAU/3;bkCircle(cx+Math.sin(a)*4.5,cz+Math.cos(a)*4.5,2.6,.9+i*.6,'L',{col:0xc8a46a,col2:0xffe0a0,debris:0xc8a46a,kb:3,kbFrom:{x:cx,z:cz}})}
    bkCircle(cx,cz,3.2,2.6+1.8,'M',{col:0xc8a46a,col2:0xffe0a0,debris:0xc8a46a,kb:4,kbFrom:{x:cx,z:cz}});addText(cx,2.5,cz,'Голод безодні!','#ffd080',1.4);
    timers.push({t:4.5,fn:()=>{if(m.dead)return;m.x=cx;m.z=cz;m.y=0;m.untarget=false;if(m.mound){scene.remove(m.mound);m.mound=null}dustPuff(cx,cz,30,0xc8a46a,1.6);shake(.4);bkOpen(m,2.2,'Черв’як на поверхні!')}});return 0}}],null,{k:'bx',gap:4,hold:false,when:m=>true});
bbRig('fatBear',[
  {id:'paw2',cd:7,max:7,go(m){const f=bbAng(m);bossAct(m,'swipe',.55,.2,.3,{block:1,face:f});bkCone(m.x,m.z,f,1.6,3.6,.55,'L',{col:0xff6040,col2:0xffffff,debris:0x8a7a60});
    [.75,1.65].forEach((t,i)=>timers.push({t,fn:()=>{if(m.dead||!P)return;const a=bbAng(m),ux=Math.sin(a),uz=Math.cos(a),ex=bkClampX(m.x+ux*5),ez=bkClampZ(m.z+uz*5);bkLine(m.x,m.z,ux,uz,5.5,2.6,.3,'L',{col:0x8a7a60,col2:0xffe0a0,debris:0x8a7a60,kb:4,kbx:ux,kbz:uz});timers.push({t:.3,fn:()=>{if(!m.dead){valDash(m,ex,ez,.25);dustPuff(m.x,m.z,8,0x8a7a60,1)}}})}}));return 2.2}},
  {id:'den',cd:20,first:10,go(m){if(!m.denRocks){m.denRocks=1;for(let i=0;i<2;i++){const x=rnd(-A.w/2+4,A.w/2-4),z=rnd(-A.d/2+4,A.d/2-4),ob={x,z,r:1.1};A.obst.push(ob);BK.cover.push(ob);world.add(bbRock(x,z,1.2,[0x5a5048,0xa89888]))}}
    const baits=[0,1,2].map(()=>({x:bkClampX(rnd(-A.w/2+3,A.w/2-3)),z:bkClampZ(rnd(-A.d/2+3,A.d/2-3))}));baits.forEach(b=>{svxRune(b.x,b.z,.8,0xff6040,2.2,1);afxPuff('glow',b.x,gY(b.x,b.z)+.4,b.z,.8,0xff8060,2,{})});addText(m.x,3,m.z,'Лють берлоги!','#ffb080',1.4);
    const b=baits.reduce((p,q)=>Math.hypot(q.x-P.x,q.z-P.z)<Math.hypot(p.x-P.x,p.z-P.z)?q:p),dx=b.x-m.x,dz=b.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
    timers.push({t:1,fn:()=>{if(m.dead)return;lineTele(m.x,m.z,ux,uz,d,3,.6,0xff6040);bkLine(m.x,m.z,ux,uz,d,3,.6,'M',{col:0x8a7a60,col2:0xffe0a0,debris:0x8a7a60,kb:5,kbx:ux,kbz:uz});
      timers.push({t:.6,fn:()=>{if(m.dead)return;const rock=BK.cover.find(o=>{const t=((o.x-m.x)*ux+(o.z-m.z)*uz);if(t<0||t>d)return false;return Math.hypot(m.x+ux*t-o.x,m.z+uz*t-o.z)<(o.r||1)+.6});
        const stop=rock?Math.max(0,((rock.x-m.x)*ux+(rock.z-m.z)*uz)-1.2):d;valDash(m,m.x+ux*stop,m.z+uz*stop,.35);if(rock)timers.push({t:.4,fn:()=>{if(!m.dead){shake(.35);bkOpen(m,2,'Ведмідь врізався в камінь!')}}})}})}});return 2.6}}],null,{k:'bx',gap:3});
/* banner-bearer guards the chief, a slime totem slows whoever stands near it */
{const _hm=hurtMob;hurtMob=function(m,d,o={}){if(m&&m.type==='warchief'&&m.wcBan&&!m.wcBan.dead)d*=.7;return _hm(m,d,o)}}
{const _up=update;update=function(dt){_up(dt);try{for(const m of mobs){if(m.dead)continue;
    if(m.bxSlow&&P&&!P.dead&&Math.hypot(P.x-m.x,P.z-m.z)<m.bxSlow){P.slowT=Math.max(P.slowT||0,.25);if(Math.random()<.3)afxPuff('cloud',P.x+rnd(-.5,.5),gY(P.x,P.z)+.2,P.z+rnd(-.5,.5),.5,0xc8a46a,.5,{vy:.3})}
    if(m.bxSlow&&Math.random()<.25){const a=rnd(0,TAU);afxPuff('spark',m.x+Math.sin(a)*m.bxSlow,gY(m.x,m.z)+.2,m.z+Math.cos(a)*m.bxSlow,.25,0xe8c080,.6,{vy:.3})}
    if(m.type==='warchief'){if(m.wcBan&&!m.wcBan.dead&&Math.random()<.3)afxSoftRing(m.x,m.z,1.4,0xff3020,.4,{s0:.9,s1:1.1,a:.5});if((m._ph||0)>=2&&!m.wcSquad){m.wcSquad=1;for(let i=0;i<3;i++){const a=i/3*TAU;bfxMob('goblin',m.x+Math.sin(a)*5,m.z+Math.cos(a)*5)}addText(m.x,3,m.z,'Останній загін!','#ff9080',1.4)}}
    if(m.type==='worm'&&!m.wormFall&&m.hp<m.maxHp*.25){m.wormFall=1;try{arenaFlood({warn:2,T:6,safe:randSafe(3,3,8),dps:cDmg()*1.2,col:0x3a2a14,pc:0xc8a46a,label:'Арена провалюється!',sub:'Стань на острівець',hurt:'Пісок затягує!'})}catch(e){}}
  }}catch(e){}}}

/* ===== Деталі з візуальних паспортів, яких бракувало ===== */
bvWrap('warchief',(g,u)=>{const hb=bvBox(u.head),c=hb.getCenter(new THREE.Vector3()),s=hb.getSize(new THREE.Vector3()),horn=bvMat(0xd8ccb0,{r:.5});
  [-1,1].forEach(k=>{const h=new THREE.Mesh(curveGeo([[0,0,0],[k*s.x*.25,s.y*.35,-s.z*.05],[k*s.x*.32,s.y*.75,-s.z*.2]],s.x*.09,s.x*.015,10,6),horn);h.position.set(c.x+k*s.x*.32,hb.max.y-s.y*.15,c.z);u.head.add(h)});
  const b=bvBox(g),bc=b.getCenter(new THREE.Vector3()),bs=b.getSize(new THREE.Vector3()),sc=g.scale.x||1,pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,bs.y*.9/sc,5),bvMat(0x4a3420));
  pole.position.set(0,bs.y*.75/sc,(b.min.z-bc.z)*.6/sc);const fl=new THREE.Mesh(new THREE.PlaneGeometry(bs.x*.35/sc,bs.y*.28/sc),new THREE.MeshStandardMaterial({color:0x7a1a12,side:THREE.DoubleSide}));fl.position.set(bs.x*.18/sc,bs.y*1.05/sc,(b.min.z-bc.z)*.6/sc);g.add(pole,fl);
  const old=u.bvTick;u.bvTick=(m,dt,ph)=>{if(old)old(m,dt,ph);fl.rotation.y=Math.sin(performance.now()/300)*.3;if(ph>=1&&Math.random()<.15){const v=new THREE.Vector3();u.armL.getWorldPosition(v);afxPuff('glow',v.x,v.y+.4,v.z,.4,0xff3020,.3,{})}}});
bvWrap('fatBear',(g,u)=>{const h=u.head;if(!h)return;const hb=bvBox(h),c=hb.getCenter(new THREE.Vector3()),s=hb.getSize(new THREE.Vector3()),fur=bvMat(0x2a2018,{r:.95}),mane=new THREE.Group();
  for(let i=0;i<14;i++){const a=(i/13-.5)*Math.PI*1.4+Math.PI,cn=new THREE.Mesh(new THREE.ConeGeometry(s.x*.12,s.y*.6,4),fur);cn.position.set(c.x+Math.sin(a)*s.x*.55,c.y-s.y*.1+rnd(-.05,.05)*s.y,c.z+Math.cos(a)*s.z*.45);cn.rotation.set(-Math.cos(a)*1.1,0,Math.sin(a)*1.1);mane.add(cn)}h.add(mane);
  const old=u.bvTick;u.bvTick=(m,dt,ph)=>{if(old)old(m,dt,ph);mane.scale.setScalar(ph>=1?1.3:1)}});
{const _o=AI.troll;AI.troll=function(m,dt,c){const r=_o(m,dt,c);try{m.frT=(m.frT||0)-dt;if(m.frT<=0&&m.moving){m.frT=.35;afxSoftRing(m.x,m.z,.7,0xdff4ff,1.6,{s0:1,s1:1,a:.5})}}catch(e){}return r}}
{const _up=update;update=function(dt){_up(dt);try{const t=performance.now()/1000;for(const m of mobs){if(m.dead||!m.mesh)continue;const u=m.mesh.userData,ty=m.type;
  if(ty==='ent'&&Math.random()<.08){const a=rnd(0,TAU);afxPuff('glow',m.x+Math.sin(a)*1.2,gY(m.x,m.z)+rnd(1,3.5),m.z+Math.cos(a)*1.2,.22,0xffc040,.8,{vy:.4,vx:rnd(-.5,.5)})}
  if(ty==='treant'&&(m._ph||0)>=2){if(!u.bvCore&&u.face){const fb=bvBox(u.face),fc=fb.getCenter(new THREE.Vector3()),fs=fb.getSize(new THREE.Vector3());const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:0xffa030,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.position.set(fc.x,fb.min.y-fs.y*.9,fb.max.z+.05);sp.scale.setScalar(fs.x*1.2);u.face.add(sp);u.bvCore=sp}
    if(u.bvCore)u.bvCore.material.opacity=.7+.3*Math.sin(t*5)}
  if(ty==='scorpion'&&(m.st==='dig'||(m.act&&m.act.name==='roar'))&&Math.random()<.5){const v=new THREE.Vector3();(u.head||m.mesh).getWorldPosition(v);afxPuff('glow',v.x,v.y+.4,v.z,.9,0xb060ff,.15,{})}
  if(ty==='dragon'&&m.act&&u.head){const v=new THREE.Vector3();if(m.act.name==='breath'&&Math.random()<.6){u.head.getWorldPosition(v);afxPuff('cloud',v.x,v.y,v.z,1.4,0xdff4ff,.9,{vx:rnd(-1,1),vy:rnd(-.5,.5),vz:rnd(-1,1)})}
    if(m.act.name==='gust'&&Math.random()<.7){const a=rnd(0,TAU),r=rnd(3,8);afxPuff('cloud',m.x+Math.sin(a)*r,gY(m.x,m.z)+.4,m.z+Math.cos(a)*r,1,0xffffff,.8,{vx:Math.sin(a)*5,vz:Math.cos(a)*5,vy:1})}}
  if(ty==='hydra'&&m.act&&m.act.name==='bite'&&u.necks&&Math.random()<.4){const n=pick(u.necks.filter(q=>q.alive&&q.hd));if(n){const v=new THREE.Vector3();n.hd.getWorldPosition(v);for(let k=0;k<3;k++)emit(v.x,v.y,v.z,{col:0x60a040,spd:3,vy:2,life:.5,size:.25,grav:10})}}
  if(ty==='ashlord'&&m.moving&&Math.random()<.3)afxPuff('cloud',m.x+rnd(-.8,.8),gY(m.x,m.z)+rnd(2,5),m.z+rnd(-.8,.8),.6,0x4a4040,.9,{vy:-.6})
  if(ty==='leviathan'&&Math.random()<.15){const a=rnd(0,TAU);afxPuff('cloud',m.x+Math.sin(a)*4,gY(m.x,m.z)+.3,m.z+Math.cos(a)*4,1.2,0xcfeaf4,1,{vy:.5})}
  if(ty==='sleeper'&&m.act&&m.act.name==='cast'&&Math.random()<.5){const a=rnd(0,TAU),r=rnd(3,9);afxPuff(Math.random()<.5?'cloud':'spark',m.x+Math.sin(a)*r,gY(m.x,m.z)+.3,m.z+Math.cos(a)*r,.5,0x6a5a78,1.2,{vy:2.5})}
  if(m.act&&m.act.name!==m._bxAct){m._bxAct=m.act.name;const n=m.act.name;
    if(ty==='deadking'&&(n==='command'||n==='point'||n==='exec'))for(let k=0;k<2;k++){let g=null;try{g=bbGhostMesh(m.mesh,0x50ff9a,true)}catch(e){}if(g){const a=bbAng(m)+(k?1.2:-1.2);g.position.set(m.x+Math.sin(a)*2.5,gY(m.x,m.z),m.z+Math.cos(a)*2.5);scene.add(g);if(typeof BU_TMP!=='undefined')BU_TMP.add(g);timers.push({t:.7,fn:()=>{scene.remove(g);if(typeof BU_TMP!=='undefined')BU_TMP.delete(g)}})}}
    if(ty==='keeper'&&n!=='roar')keepGhostFade(m,0xffd070);
    if(ty==='cardinal'&&/ult|bell|roar|seal/.test(n)){for(let k=0;k<4;k++)timers.push({t:k*.18,fn:()=>{if(!m.dead)afxSoftRing(m.x,m.z,3.5-k*.6,0x2a1040,.5,{s0:1.2,s1:.4,a:.9})}});for(let k=0;k<10;k++){const a=rnd(0,TAU),r=rnd(1.5,3.5);afxPuff('glow',m.x+Math.sin(a)*r,gY(m.x,m.z)+rnd(.5,4),m.z+Math.cos(a)*r,.5,0x8a6cff,.6,{vx:-Math.sin(a)*3,vz:-Math.cos(a)*3})}}}
  if(ty==='bear3'&&u.bvEyeK!==(m._ph||0)){u.bvEyeK=m._ph||0;m.mesh.traverse(o=>{if(o.userData&&o.userData.outl&&o.geometry&&o.geometry.type==='SphereGeometry'&&o.material&&o.material.isMeshBasicMaterial)o.scale.setScalar(1+u.bvEyeK*.25)})}
  }}catch(e){}}}

/* ===== Реакція на сильне влучання: іскри й короткий спалах на босі ===== */
{const _hm=hurtMob;hurtMob=function(m,d,o={}){const r=_hm(m,d,o);try{if(m&&!m.dead&&m.def&&(m.def.boss||m.def.mini)&&!o.dot&&d>=m.maxHp*.035){const now=performance.now();if(now-(m._bigT||0)>350){m._bigT=now;const el=bfxEl(m),v=new THREE.Vector3();bfxFocus(m,v);
  for(let i=0;i<8;i++)afxPuff('spark',v.x+rnd(-.5,.5),v.y-rnd(0,1),v.z+rnd(-.5,.5),.35,el.h||0xffffff,.3,{vx:rnd(-4,4),vy:rnd(1,4),vz:rnd(-4,4)});afxPuff('glow',v.x,v.y-.5,v.z,1.6,0xffffff,.12,{})}}}catch(e){}return r}}

/* ===== Нагорода Кардинала: косметичний ефект «Тиша печатки» ===== */
const SEAL={on:(()=>{try{return localStorage.getItem('pdz_seal')==='1'}catch(e){return false}})(),g:null};
{const _bd=bossDead;bossDead=function(m,...a){if(m&&m.type==='cardinal'&&!SEAL.on){SEAL.on=true;try{localStorage.setItem('pdz_seal','1')}catch(e){}timers.push({t:2.2,fn:()=>{try{banner('Нагорода: «Тиша печатки»','Три срібні уламки тепер супроводжують твого героя')}catch(e){}}})}return _bd(m,...a)}}
{const _up=update;update=function(dt){_up(dt);try{if(!SEAL.on||!P||P.dead||!P.mesh){if(SEAL.g)SEAL.g.visible=false;return}if(!SEAL.g||!SEAL.g.parent){SEAL.g=new THREE.Group();for(let i=0;i<3;i++){const s=new THREE.Mesh(new THREE.TetrahedronGeometry(.07,0),bvMat(0xd8d0ff,{e:1,m:.8}));SEAL.g.add(s)}scene.add(SEAL.g)}
  SEAL.g.visible=true;const t=performance.now()/1000,y=gY(P.x,P.z)+(P.y||0)+2.1;SEAL.g.children.forEach((s,i)=>{const a=t*1.3+i/3*TAU;s.position.set(P.x+Math.sin(a)*.45,y+Math.sin(t*2+i)*.05,P.z+Math.cos(a)*.45);s.rotation.set(t*2,t*3,0)})}catch(e){}}}

/* ===== Вхід до Кардинала за «бібліотекою»: три уламки чорного дзвону ===== */
/* after a cleared room a shard may lie in the middle of it; with all three, the portal always opens after the Ice Dragon */
function bellShardMesh(){const g=new THREE.Group(),G=new THREE.LatheGeometry([new THREE.Vector2(.02,.5),new THREE.Vector2(.22,.42),new THREE.Vector2(.36,.1),new THREE.Vector2(.42,-.3),new THREE.Vector2(.46,-.42)],14,0,Math.PI*.7);
  const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({color:0x14101c,metalness:.7,roughness:.35,side:THREE.DoubleSide,emissive:0x2a1050,emissiveIntensity:.5}));g.add(m);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:0x9a7aff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.setScalar(1.6);g.add(sp);return g}
{const _sg=startGame;startGame=function(...a){const r=_sg(...a);try{S.bellShards=0;S.bellRooms=0}catch(e){}return r}}
{const _oe=openExit;openExit=function(...a){const r=_oe(...a);try{if(!A||A.bellPick||S.duel||(typeof coopGuest==='function'&&coopGuest())||A.kind==='arena'||A.biome==='abyss')return r;S.bellRooms=(S.bellRooms||0)+1;
  const want=(S.bellShards||0)<3&&(Math.random()<.28||(S.bellRooms>=6&&(S.bellShards||0)<1));if(!want)return r;const x=clamp(rnd(-2,2),-A.w/2+2,A.w/2-2),z=clamp(rnd(-2,2),-A.d/2+2,A.d/2-2),g=bellShardMesh();g.position.set(x,gY(x,z)+1,z);scene.add(g);A.bellPick={g,x,z};
  timers.push({t:.6,fn:()=>{try{banner('Уламок чорного дзвону','Щось лежить посеред кімнати…')}catch(e){}}})}catch(e){}return r}}
{const _up=update;update=function(dt){_up(dt);try{const b=A&&A.bellPick;if(!b||!P||P.dead)return;const t=performance.now()/1000;b.g.position.y=gY(b.x,b.z)+1+Math.sin(t*2)*.15;b.g.rotation.y+=dt;
  if(Math.hypot(P.x-b.x,P.z-b.z)<1.5){scene.remove(b.g);A.bellPick=null;S.bellShards=(S.bellShards||0)+1;for(let i=0;i<12;i++)afxPuff('spark',b.x,gY(b.x,b.z)+1,b.z,.3,0xb090ff,.6,{vx:rnd(-3,3),vy:rnd(1,4),vz:rnd(-3,3)});
    try{if(typeof SFX!=='undefined'&&SFX.door)SFX.door();banner('Уламок чорного дзвону '+S.bellShards+'/3',S.bellShards>=3?'Дзвін зібрано. Після Крижаного дракона відкриється прихований прохід':'Збери три — і таємні двері відчиняться')}catch(e){}}}catch(e){}}}
{const _cw=clearWorld;clearWorld=function(){if(A&&A.bellPick){try{scene.remove(A.bellPick.g)}catch(e){}A.bellPick=null}_cw()}}
{const _dv=dragonVictory;dragonVictory=function(m){if(S&&(S.bellShards||0)>=3){window.FORCE_PORTAL=1;try{_dv(m)}finally{window.FORCE_PORTAL=0}timers.push({t:.4,fn:()=>{try{banner('Три уламки дзвону відгукуються…','Прихований прохід відкрився')}catch(e){}}});return}return _dv(m)}}
