/* Boss Combat Bible, part 1: fight rules shared by every boss, common hazards, and the first five titans.
   Every big attack has a readable telegraph and at least two answers (move, roll, break a node, hide behind cover). */
const BB={boss:null,scanT:0,floorT:0,trail:[],trT:0,clock:0,winT:-9,winSum:0};
{const _up=update;update=function(dt){_up(dt);try{BB.clock+=dt;BB.scanT-=dt;if(BB.scanT<=0){BB.scanT=.25;BB.boss=mobs.find(m=>m.def&&m.def.boss&&!m.dead)||null}
  if(P&&!P.dead){BB.trT-=dt;if(BB.trT<=0){BB.trT=.1;BB.trail.push([P.x,P.z]);if(BB.trail.length>40)BB.trail.shift()}}if(BB.floorT>0)BB.floorT-=dt}catch(e){}}}
{const _cw=clearWorld;clearWorld=function(){BB.boss=null;BB.trail.length=0;_cw()}}
const bbBoss=()=>BB.boss&&!BB.boss.dead?BB.boss:null;
const bbTok=()=>({x:0,z:0,r:1e9,on:false});            /* a cancel token: set .on and the strike it guards does nothing */
const bbAng=(m)=>Math.atan2(P.x-m.x,P.z-m.z);

/* Damage in boss fights: a real hit always costs a share of the hero's health (late heroes can't tank it AFK),
   armour still softens it, and no single hit takes more than 45% (no one-shots from full health). */
{const _hp=hurtPlayer;hurtPlayer=function(d,o={}){
  if(!P||P.dead)return _hp(d,o);
  if(o.safe){const L=Array.isArray(o.safe)?o.safe:[o.safe];for(const s of L)if(s&&s.on!==false&&Math.hypot(P.x-s.x,P.z-s.z)<s.r)return}
  const b=bbBoss();if(!b||P.inv>0)return _hp(d,o);
  if(o.src&&o.src!==b&&!(o.src.def&&o.src.def.boss))return _hp(d,o);
  let ar=0;try{ar=armorRed(totalArmor())}catch(e){}const flat=d*(S.dmgMul||1)*(1-ar);let pct=o.pct||0;
  if(pct)pct*=1-ar*.5;
  else if(d>0&&BB.floorT<=0&&b.dmg>0){const r=d/b.dmg;if(r>=.55){const fl=clamp(r*.075,.05,.24)*bkK();if(flat<P.maxHp*fl){pct=fl-flat/P.maxHp;BB.floorT=.3}}}
  if(BB.clock-BB.winT>.6){BB.winT=BB.clock;BB.winSum=0}const tot=flat+P.maxHp*pct,cap=Math.max(0,Math.min(P.maxHp*.45,P.maxHp*.5-BB.winSum));if(tot>cap){const k=tot>0?cap/tot:0;d*=k;pct*=k}BB.winSum+=Math.min(tot,cap);
  return _hp(d,pct!==(o.pct||0)?Object.assign({},o,{pct}):o)}}

/* phases at the Bible's thresholds, ahead of the boss's own brain */
function bbPhases(type,list){const o=AI[type];AI[type]=function(m,dt,c){if(m.hp<m.maxHp&&!(m.intro>0)&&!m.cm&&bkPhase(m,list))return;return o(m,dt,c)}}
/* run points along a line after a delay */
function bbAlong(x,z,ux,uz,len,step,delay,fn){for(let d=step*.5;d<len;d+=step){const px=x+ux*d,pz=z+uz*d;timers.push({t:delay,fn:()=>fn(px,pz)})}}

/* a still copy of the boss in its current pose: decoys, doubles, afterimages */
const _bbGM={};function bbGhostMat(col,add){const k=col+'_'+(add?1:0);if(_bbGM[k])return _bbGM[k];
  const m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:add?.5:.8,depthWrite:!add,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,fog:false});CACHED.add(m);return _bbGM[k]=m}
function bbGhostMesh(src,col,add){const g=new THREE.Group();src.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(src.matrixWorld).invert(),mat=bbGhostMat(col,add);
  src.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry&&o.material&&o.material.blending!==THREE.AdditiveBlending){const q=new THREE.Mesh(o.geometry,mat);q.matrixAutoUpdate=false;q.matrix.multiplyMatrices(inv,o.matrixWorld);g.add(q)}});
  g.scale.copy(src.scale);g.rotation.copy(src.rotation);return g}
function bbGhost(m,x,z,o={}){let g;try{g=bbGhostMesh(m.mesh,o.col||0x2a2030,o.add)}catch(e){g=null}if(g){g.userData.col=o.glow||0xff6040;g.rotation.y=Math.atan2(P.x-x,P.z-z)}
  const n=bkNode(o.kind||'seal',x,z,Object.assign({mesh:g||undefined,still:!!g,hits:o.hits||1.5,name:o.name||'Двійник'},o));
  if(n){const el=bfxEl(m);bfxBurst(x,gY(x,z)+2,z,el,1);afxPuff('cloud',x,gY(x,z)+1.5,z,2.4,o.glow||el.c,.7,{vy:1})}return n}
/* a weak copy of the hero that repeats a hero-like attack until broken */
const BB_RANGED=['archer','mage','necro','zeus','air','matter'];
function bbImprint(m,o={}){if(!P||P.dead)return null;const a=rnd(0,TAU),x=bkClampX(P.x+Math.sin(a)*6),z=bkClampZ(P.z+Math.cos(a)*6),col=o.col||0xc090ff;let g=null;try{g=bbGhostMesh(P.mesh,col,true)}catch(e){}
  const n=bkNode('crystal',x,z,{mesh:g||undefined,still:!!g,col,hits:o.hits||2,life:o.life||7,name:o.name||'Відбиток героя'});if(!n)return null;lightColumn(x,z,.8,col,.5);
  const rng=BB_RANGED.includes(P.cls);let k=0;const step=()=>{if(n.dead||m.dead||!P||k>4)return;k++;const dx=P.x-n.x,dz=P.z-n.z,d=Math.hypot(dx,dz)||1;if(n.mesh)n.mesh.rotation.y=Math.atan2(dx,dz);
    if(rng)bkBolts(n.x,n.z,Math.atan2(dx,dz),3,.5,12,'L',{col,size:.3});else bkLine(n.x,n.z,dx/d,dz/d,Math.min(10,d+2),1.8,.65,'L',{col});timers.push({t:o.every||1.8,fn:step})};
  timers.push({t:1,fn:step});return n}

/* cover pillars and rocks (they also stop walls and rings) */
function bbPillars(pts,pal,h=4,r=1){return pts.map(([x,z])=>{const ob={x,z,r};A.obst.push(ob);BK.cover.push(ob);const buf=new ArtBuf(),G=new THREE.CylinderGeometry(r*.8,r,h,9);
  buf.addGeo(G,new THREE.Matrix4().setPosition(0,h/2,0),(c,lv,nv)=>{c.set(pal[0]).lerp(_ac(pal[1]),Math.max(0,nv.y)*.6+.2*artN3(lv.x*2,lv.y*3,lv.z*2)).multiplyScalar(.75+.4*artN3(lv.x*3,lv.y*2,lv.z*3))});G.dispose();
  const mesh=new THREE.Mesh(buf.build(),vcMat('bbPil',{rim:.45}));mesh.position.set(x,gY(x,z),z);mesh.castShadow=true;mesh.receiveShadow=true;world.add(mesh);ob.mesh=mesh;return ob})}
function bbRock(x,z,r,pal){const buf=new ArtBuf(),G=new THREE.DodecahedronGeometry(r,1);G.scale(1,.8,1);buf.addGeo(G,new THREE.Matrix4().setPosition(0,r*.55,0),(c,lv,nv)=>{c.set(pal[0]).lerp(_ac(pal[1]),Math.max(0,nv.y)*.7).multiplyScalar(.7+.45*artN3(lv.x*2.5,lv.y*2.5,lv.z*2.5))});G.dispose();
  const mesh=new THREE.Mesh(buf.build(),vcMat('bbRock',{rim:.4}));mesh.position.set(x,gY(x,z),z);mesh.rotation.y=rnd(0,TAU);mesh.castShadow=true;return mesh}
/* is the hero sheltered from something travelling along (ux,uz) by a pillar or rock right in front of them? */
function bbShield(px,pz,ux,uz){const L=BK.cover.concat(A&&A.obst?A.obst:[]);for(const c of L){if(!c||c.dead)continue;const dx=px-c.x,dz=pz-c.z,al=dx*ux+dz*uz,pe=Math.abs(dx*uz-dz*ux);if(al>0&&al<4.5&&pe<(c.r||.8)*1.15)return true}return false}

/* a travelling wall (wave, rank of soldiers, gust): roll through it, hide behind cover, stand on safe ground or use its gap */
const _bbWM={};function bbWallMat(col){if(_bbWM[col])return _bbWM[col];const m=new THREE.MeshStandardMaterial({color:col,emissive:afxDark(col,.35),roughness:.15,metalness:.25,transparent:true,opacity:.8,depthWrite:false});CACHED.add(m);return _bbWM[col]=m}
function bbWallMesh(o,wid,h,col){const g=new THREE.Group();
  if(o.style==='ranks'){const buf=new ArtBuf(),n=Math.floor(wid/1.25);for(let i=0;i<n;i++){const l=-wid/2+.6+i*1.25;if(o.gap&&Math.abs(l-o.gap.off)<o.gap.w/2)continue;const j=rnd(-.15,.15);
      const parts=[[new THREE.BoxGeometry(.5,.8,.3),l,1.2,0x8a8270],[new THREE.SphereGeometry(.24,8,6),l,1.8,0xd8d0b8],[new THREE.CylinderGeometry(.06,.06,.9,5),l-.18,.45,0xb8b098],[new THREE.CylinderGeometry(.06,.06,.9,5),l+.18,.45,0xb8b098],[new THREE.CylinderGeometry(.04,.04,2.6,5),l+.4,1.5,0x5a4a3a],[new THREE.ConeGeometry(.12,.4,5),l+.4,2.9,0xc8d0d8],[new THREE.BoxGeometry(.6,.7,.1),l-.35,1.2,0x4a5a50]];
      parts.forEach(([G,x,y,c])=>{buf.addGeo(G,new THREE.Matrix4().setPosition(x,y+j,0),(cc,lv,nv)=>cc.set(c).multiplyScalar(.7+.4*Math.max(0,nv.y)));G.dispose()})}
    const mesh=new THREE.Mesh(buf.build(),vcMat('bbRank',{rim:.5}));g.add(mesh);const glow=new THREE.Mesh(new THREE.BoxGeometry(wid,.1,1.4),bmat(0x50ff9a,.5,true));glow.position.y=.05;g.add(glow);return g}
  /* the wall itself, cut where its gap is */
  const segs=o.gap?[[-wid/2,o.gap.off-o.gap.w/2],[o.gap.off+o.gap.w/2,wid/2]]:[[-wid/2,wid/2]];
  for(const [a0,a1] of segs){const w=a1-a0;if(w<.2)continue;const c=(a0+a1)/2;
    const bx=new THREE.Mesh(new THREE.BoxGeometry(w,h,1.3),bbWallMat(col));bx.position.set(c,h/2,0);g.add(bx);
    const crest=new THREE.Mesh(new THREE.BoxGeometry(w,.35,1.5),bmat(o.crest||0xffffff,.75,true));crest.position.set(c,h,0);g.add(crest)}
  return g}
const bbWave=bkNet('wave',function(x0,z0,ux,uz,len,wid,spd,tier,o){
  /* a wall wider than a hero can sidestep always has a gap, a few steps from where the hero stands */
  if(!o.gap&&wid>=9&&P){const pe=(P.x-x0)*uz-(P.z-z0)*ux,lim=wid/2-2.6;o=Object.assign({},o,{gap:{off:clamp(pe+rnd(-3.5,3.5),-lim,lim),w:4.4}})}
  const warn=o.warn??1,h=o.h||2.2,col=o.col||0x40b0e0,cx=v=>clamp(v,-A.w/2+.3,A.w/2-.3),cz=v=>clamp(v,-A.d/2+.3,A.d/2-.3);
  /* the wall's starting line, a few streaks showing where it travels, and its gap as a white corridor */
  const sx=x0+ux*1.2,sz=z0+uz*1.2;lineTele(cx(sx),cz(sz),ux,uz,1.6,wid,warn,col);
  for(let i=-2;i<=2;i++){const l=i*wid/5.2;if(o.gap&&Math.abs(l-o.gap.off)<o.gap.w)continue;lineTele(cx(sx+uz*l),cz(sz-ux*l),ux,uz,Math.min(len,9),.28,warn,col)}
  if(o.gap)lineTele(cx(x0+uz*o.gap.off),cz(z0-ux*o.gap.off),ux,uz,len,o.gap.w*.9,warn+.5,0xffffff);
  timers.push({t:warn,fn:()=>{if(!A)return;const g=bbWallMesh(o,wid,h,col);
    g.rotation.y=Math.atan2(ux,uz);let hit=false;
    addFx(g,len/spd,(e,k)=>{const d=k*len,x=x0+ux*d,z=z0+uz*d;g.position.set(x,gY(clamp(x,-A.w/2,A.w/2),clamp(z,-A.d/2,A.d/2))-.2,z);
      for(let i=0;i<3;i++){const l=rnd(-wid/2,wid/2);if(o.gap&&Math.abs(l-o.gap.off)<o.gap.w/2)continue;const px=x+uz*l,pz=z-ux*l;if(Math.abs(px)<A.w/2+1&&Math.abs(pz)<A.d/2+1)emit(px,gY(clamp(px,-A.w/2,A.w/2),clamp(pz,-A.d/2,A.d/2))+h*.8,pz,{col:o.pc||0xe8f8ff,spd:2,up:3,life:.5,size:.6})}
      if(hit||!enemyCanHit()||bkDodging())return;const dx=P.x-x,dz=P.z-z,al=dx*ux+dz*uz,pe=dx*uz-dz*ux;if(Math.abs(al)>1.1||Math.abs(pe)>wid/2+P.r)return;
      if(o.gap&&Math.abs(pe-o.gap.off)<o.gap.w/2)return;if(o.cover!==false&&bbShield(P.x,P.z,ux,uz))return;hit=true;hurtPlayer(0,bkHit(tier,{kbx:ux,kbz:uz,kb:o.kb??5,slow:o.slow||0,safe:o.safe||null}))})}})});

/* a whirlpool that drags the hero in; standing next to one of its stones holds you, the core hurts */
const bbVortex=bkNet('vortex',function(x,z,o){const T=o.T||4,R=o.R||12,core=o.core||2.2,col=o.col||0x40c0ff,warn=o.warn??.6;teleFx(x,z,core+.6,warn,col);
  const st=[];for(let i=0;i<(o.stones||3);i++){const a=i/(o.stones||3)*TAU+rnd(-.4,.4),r=rnd(5,8);st.push({x:clamp(x+Math.sin(a)*r,-A.w/2+1.5,A.w/2-1.5),z:clamp(z+Math.cos(a)*r,-A.d/2+1.5,A.d/2-1.5)})}
  const grp=new THREE.Group();st.forEach(s=>{const r=bbRock(s.x,s.z,.75,[0x3a4a56,0x8aa6b0]);grp.add(r);afxSoftRing(s.x,s.z,2.2,0xffffff,warn+T,{s0:1,s1:1,a:.5})});scene.add(grp);
  const ring=new THREE.Mesh(new THREE.RingGeometry(core*.5,R,64,1),new THREE.MeshBasicMaterial({map:afxTex('ring'),color:col,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;
  let hit=false;svxRune(x,z,core+.4,col,warn+T,2);
  timers.push({t:warn,fn:()=>{addFx(ring,T,(e,k)=>{ring.position.set(x,gY(x,z)+.2,z);ring.rotation.z+=.06;ring.material.opacity=.55*(1-k*k);
      for(let i=0;i<4;i++){const a=rnd(0,TAU),rr=rnd(core,R);emit(x+Math.sin(a)*rr,gY(x,z)+.3,z+Math.cos(a)*rr,{col,spd:0,dx:-Math.cos(a)*4-Math.sin(a)*rr*.3,dz:Math.sin(a)*4-Math.cos(a)*rr*.3,life:.45,size:.4})}
      if(!P||P.dead||P.inv>0)return;const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d>R+1||d<.3)return;
      const held=st.some(s=>Math.hypot(P.x-s.x,P.z-s.z)<2.2);if(!held&&!bkDodging()){const f=(o.pull||4)*(1-d/(R+1))+1.2;P.x+=dx/d*f/60;P.z+=dz/d*f/60}
      if(!hit&&d<core+P.r&&enemyCanHit()&&!bkDodging()){hit=true;hurtPlayer(0,bkHit(o.tier||'S',{kb:4,kbFrom:{x,z},slow:1.5}))}});
    timers.push({t:T,fn:()=>{scene.remove(grp);disposeTmp(grp)}})}})});

/* raised safe ground for a short time (islands, dry platforms, warm circles) */
const bbSafeGround=bkNet('safeGround',function(pts,col,T,kind){pts.forEach(s=>{const g=new THREE.Group(),buf=new ArtBuf(),G=new THREE.CylinderGeometry(s.r,s.r*1.1,.5,24);
    buf.addGeo(G,new THREE.Matrix4().setPosition(0,.0,0),(c,lv,nv)=>{c.set(kind==='warm'?0x5a3a2a:0x4a5a3a).lerp(_ac(col),Math.max(0,nv.y)*.5).multiplyScalar(.75+.4*artN3(lv.x*2,lv.y*2,lv.z*2))});G.dispose();
    const mesh=new THREE.Mesh(buf.build(),vcMat('bbSafe',{rim:.3}));g.add(mesh);g.position.set(s.x,gY(s.x,s.z)-.6,s.z);scene.add(g);
    afxSoftRing(s.x,s.z,s.r,0xffffff,T,{s0:1,s1:1,a:.7});if(kind==='warm'){for(let i=0;i<5;i++){const a=i/5*TAU;afxPuff('flame',s.x+Math.sin(a)*s.r*.8,gY(s.x,s.z)+.4,s.z+Math.cos(a)*s.r*.8,.6,0xff9040,T,{vy:.3})}}
    addFx(g,T,(e,k)=>{g.position.y=gY(s.x,s.z)-.6+Math.min(1,e.t*3)*.75-(k>.9?(k-.9)*10*.75:0)})})});

/* ====================================================================================
   МАТІР ГІДРА — «Болото, що має зуби»
   ==================================================================================== */
const HYD_EL_COL={shadow:0xa070ff,acid:0xc0ff30,poison:0x70e040,frost:0x90dcff,fire:0xff7a30};
function hydHead(m,pref){const al=hydraAlive(m);if(!al.length)return null;return al.find(n=>pref.includes(n.elem))||al[(Math.random()*al.length)|0]}
function hydAcid(m){const h=hydHead(m,['acid','poison']);if(!h)return false;const col=HYD_EL_COL[h.elem]||0xc0ff30,a=bbAng(m),ux=Math.sin(a),uz=Math.cos(a),ox=m.x+ux*3,oz=m.z+uz*3;
  bossAct(m,'bite',.95,.6,.8,{block:1});h.breathT=1.9;h.tx=ox+ux*8;h.tz=oz+uz*8;bkCone(ox,oz,a,.95,12,.95,'M',{col,col2:col,poison:{dps:cDmg()*.3,t:3}});
  timers.push({t:.95,fn:()=>{if(m.dead)return;for(let i=1;i<=3;i++)enemyZone(bkClampX(ox+ux*i*3.2),bkClampZ(oz+uz*i*3.2),1.5+i*.3,5,cDmg()*.45,{col})}});
  if(m.bbPh>=1||m.hydNew){const h2=hydHead(m,['frost','fire','shadow'].filter(e=>e!==h.elem));if(h2&&h2!==h){const a2=a+(Math.random()<.5?.8:-.8),c2=HYD_EL_COL[h2.elem]||0x90dcff;h2.breathT=1.9;h2.tx=m.x+Math.sin(a2)*11;h2.tz=m.z+Math.cos(a2)*11;
    bkCone(m.x+Math.sin(a2)*3,m.z+Math.cos(a2)*3,a2,.7,11,1.35,'L',{col:c2,col2:c2,slow:h2.elem==='frost'?2:0,poison:h2.elem==='fire'?{dps:cDmg()*.4,t:2}:null})}}
  SFX.roar()}
function hydBite2(m){const al=hydraAlive(m);if(!al.length)return false;const s=bbAng(m),tg=[{x:P.x,z:P.z},lead(m.x,m.z,10,1)],L=[s+.95,s-.95];bossAct(m,'bite',.85,.5,.7,{block:1});
  for(let i=0;i<2;i++){const nk=al[(i+1)%al.length],t={x:bkClampX(tg[i].x),z:bkClampZ(tg[i].z)},bx=m.x+Math.sin(L[i])*3.5,bz=m.z+Math.cos(L[i])*3.5,dx=t.x-bx,dz=t.z-bz,d=Math.hypot(dx,dz)||1,w=.85+i*.3;
    bkLine(bx,bz,dx/d,dz/d,d+2.5,2.2,w,'M',{col:HYD_EL_COL[nk.elem]||0x80ff30,kb:2,kbx:dx/d,kbz:dz/d});neckLunge(nk,t.x,t.z,w)}SFX.roar();
  if(m.bbPh>=2)timers.push({t:1.9,fn:()=>{if(!m.dead&&!m.act&&!(m.stun>0))hydAcid(m)}})}
function hydRoots(m){const a=bbAng(m)+(Math.random()<.5?1.4:-1.4),nx=bkClampX(m.x+Math.sin(a)*5.5),nz=bkClampZ(m.z+Math.cos(a)*5.5);bossAct(m,'roar',.5,.6,.5,{block:1});SFX.dig();
  const node=bkNode('knot',nx,nz,{hits:3,life:7,name:'Кореневий вузол',onBreak:()=>{if(!m.dead)bkOpen(m,1.3,'Корені обірвано!')}});if(!node)return;
  addText(nx,3,nz,'Зламай вузол!','#d8ff90',1.3);let k=0;const tick=()=>{if(m.dead||node.dead||k>=5||!P)return;k++;const dx=P.x-node.x,dz=P.z-node.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,len=Math.min(16,d+4);
    bkLine(node.x,node.z,ux,uz,len,1.8,.8,'L',{root:.7,col:0x8a6a20,debris:0x3a2a14});bbAlong(node.x,node.z,ux,uz,len,2,.8,(x,z)=>{rootSpikes(x,z,1.1);enemyZone(x,z,.9,3,cDmg()*.35,{col:0x5a4a20})});timers.push({t:1.3,fn:tick})};timers.push({t:.7,fn:tick})}
function hydRegrow(m){const dead=m.mesh.userData.necks.filter(n=>!n.alive&&!n.regrow);if(!dead.length)return false;const n=dead[0],T=m.bbPh>=3?2.2:3;n.regrow=T;m.regrowAcc=0;bossAct(m,'regrow',.2,T,.3,{block:1});
  const a=(m.mesh.rotation.y||0)+(n.ang||0),nx=bkClampX(m.x+Math.sin(a)*3.6),nz=bkClampZ(m.z+Math.cos(a)*3.6);let broke=false;
  bkNode('knot',nx,nz,{hits:3.5,life:T,name:'Шийний вузол',onBreak:()=>{broke=true}});addText(m.x,6,m.z,'Голова відростає — бий шийний вузол!','#c8ff80',1.6);
  timers.push({t:T,fn:()=>{if(m.dead)return;n.regrow=0;if(broke||(m.regrowAcc||0)>=m.maxHp*.035){addText(m.x,6,m.z,'Відростання зірвано!','#ffe080',1.5);bkOpen(m,1.8,'Відкрита!')}
    else{n.alive=1;m.hp=Math.min(m.maxHp,m.hp+m.maxHp*.02);m.hydNew=(m.hydNew||0)+1;addText(m.x,6,m.z,'Голова відросла — з новим прийомом','#a0ff60',1.4);SFX.roar()}}})}
function hydTide(m){bossAct(m,'roar',.6,6.4,.6,{block:1});banner('Материнський приплив!','Вода відступила: стань на острівець або проскоч хвилю ривком');camShot('pull',{dur:4.2,inT:.6,out:1,up:7,back:6,wmax:.75});darkenWorld(true,.3);SFX.big();
  const isl=[];for(let i=0;i<4;i++){let x,z,t=0;do{x=rnd(-A.w/2+4,A.w/2-4);z=rnd(-A.d/2+4,A.d/2-4);t++}while(t<20&&isl.some(s=>Math.hypot(s.x-x,s.z-z)<7));isl.push({x,z,r:3})}
  bbSafeGround(isl,0x7ac050,7,'isle');const dirs=[[0,1],[1,0],[-1,0],[0,-1]].sort(()=>Math.random()-.5).slice(0,3);
  dirs.forEach(([ux,uz],i)=>timers.push({t:1.6+i*1.5,fn:()=>{if(m.dead)return;const x0=ux?-ux*(A.w/2+1):0,z0=uz?-uz*(A.d/2+1):0;bbWave(x0,z0,ux,uz,ux?A.w+2:A.d+2,ux?A.d+2:A.w+2,10,.12,{col:0x3a8a60,crest:0xd8ffd0,warn:1,safe:isl,h:2.4,cover:false})}}));
  timers.push({t:6.7,fn:()=>{darkenWorld(false);if(!m.dead)bkOpen(m,2.2,'Голова застрягла!')}})}
HYDRA.skills=[{id:'acid',cd:[6,4.5],max:15,go:m=>hydAcid(m)},{id:'bite2',cd:[5,4],go:m=>hydBite2(m)},{id:'roots',cd:[11,9],go:m=>hydRoots(m)},
  {id:'regrow',cd:[13,9],go:m=>hydRegrow(m)},{id:'tail',cd:[7,5.5],max:9,go(m){bossAct(m,'tail',.85,.4,.9,{block:1});bkCircle(m.x,m.z,8.5,.85,'M',{kb:6,kbFrom:{x:m.x,z:m.z},col:0x80ff30,col2:0xc0ff60,debris:0x3a4a2a})}}];
HYDRA.ult=hydTide;HYDRA.ultAt=[.6,.28];HYDRA.phase2=null;
bbPhases('hydra',[{at:.75,title:'Друга стихія!',sub:'Голови дихають різними стихіями',fn:m=>{m.bbPh=1}},
  {at:.45,title:'Подвійні укуси!',sub:'Після укусу одразу дихання — тримайся збоку',fn:m=>{m.bbPh=2;m.p2=1}},
  {at:.2,title:'Остання регенерація',sub:'Голови відростають швидше, але тіло вразливе',fn:m=>{m.bbPh=3;m.bkTake=1.25}}]);

/* ====================================================================================
   ВОЛОДАР ПОПЕЛУ — «Король згаслого сонця»
   ==================================================================================== */
const ashWallFx=bkNet('ashWall',function(cx,cz,a,T){const px=-Math.cos(a),pz=Math.sin(a),o=new THREE.Object3D();scene.add(o);
  addFx(o,T,(e,k)=>{for(let i=0;i<2;i++){const l=rnd(-5,5),x=cx+px*l,z=cz+pz*l;afxPuff(Math.random()<.6?'cloud':'flame',x,gY(x,z)+rnd(.3,1.8),z,rnd(.6,1.1),Math.random()<.6?0x2a201c:0xff6a20,.6,{vy:1.4})}})});
function ashCut(m,side=0,w=.9){const a=bbAng(m)+side;bossAct(m,'punch',w,.3,.9,{block:1,face:a});bkCone(m.x,m.z,a,1.7,7.5,w,'M',{col:0xff5020,col2:0xffa040,kb:3,kbFrom:{x:m.x,z:m.z}});SFX.swing();
  timers.push({t:w+.05,fn:()=>{if(m.dead)return;const ux=Math.sin(a),uz=Math.cos(a),px=-uz,pz=ux,cx=m.x+ux*8.6,cz=m.z+uz*8.6;for(let i=-3;i<=3;i++)enemyZone(bkClampX(cx+px*i*1.5),bkClampZ(cz+pz*i*1.5),1.1,3,cDmg()*.6,{col:0x3a2a24});ashWallFx(cx,cz,a,3)}})}
function ashCore(m,T){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:0xffa030,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));const v=new THREE.Vector3();
  addFx(sp,T,(e,k)=>{bfxFocus(m,v);sp.position.set(v.x,v.y-(m.r||2)*.6,v.z);sp.scale.setScalar(2.6+Math.sin(e.t*12)*.5);sp.material.opacity=1-k*.3})}
function ashClones(m){const n=m.bbPh>=1?2:1;bossAct(m,'summon',.5,.6,.5,{block:1});SFX.roar();ashCore(m,3.2);
  for(let i=0;i<n;i++){const a=bbAng(m)+(i?-1:1)*1.25,x=bkClampX(P.x-Math.sin(a)*6),z=bkClampZ(P.z-Math.cos(a)*6),tok=bbTok(),w=1+i*.55;
    const g=bbGhost(m,x,z,{col:0x241a18,glow:0xff5020,hits:1.2,life:w+.6,name:'Попелястий двійник',onBreak:()=>{tok.on=true}});
    timers.push({t:.1,fn:()=>{const gx=g?g.x:x,gz=g?g.z:z,aa=Math.atan2(P.x-gx,P.z-gz);if(g&&g.mesh)g.mesh.rotation.y=aa;bkCone(gx,gz,aa,1.5,7,w-.1,'M',{col:0x8a3010,col2:0xff8040,safe:tok})}})}
  timers.push({t:.4,fn:()=>{if(!m.dead&&!(m.stun>0))ashCut(m,0,.85)}})}
const ashFuneralFx=bkNet('ashFuneral',function(x,z,R,T,rEnd){const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1,72),bmat(0xff6020,.85,true));ring.rotation.x=-Math.PI/2;svxRune(x,z,rEnd,0x3a1a10,T,1);
  addFx(ring,T,(e,k)=>{const r=R+(rEnd-R)*k;ring.scale.setScalar(r);ring.position.set(x,gY(x,z)+.2,z);for(let i=0;i<3;i++){const a=rnd(0,TAU);afxPuff(i?'cloud':'flame',x+Math.sin(a)*r,gY(x,z)+.5,z+Math.cos(a)*r,.7,i?0x2a201c:0xff7020,.5,{vy:1})}})});
function ashFuneral(m){bossAct(m,'raise',.6,.4,.8,{block:1});const x=P.x,z=P.z,T=2.6,rEnd=3.3;ashFuneralFx(x,z,8,T,rEnd);addText(x,2.6,z,'Вийди з кола!','#ffb070',1.2);
  timers.push({t:T,fn:()=>{if(m.dead)return;if(enemyCanHit()&&!bkDodging()&&Math.hypot(P.x-x,P.z-z)<rEnd+P.r*.5)hurtPlayer(0,bkHit('S',{root:.5}));try{flameBurst(x,z,2.4);bfxImpact(x,z,rEnd,BFX_EL.ashlord,1.6)}catch(e){}}})}
const ashSunFx=bkNet('ashSun',function(x,z,T){const g=new THREE.Group(),core=new THREE.Mesh(new THREE.SphereGeometry(1.4,20,14),new THREE.MeshBasicMaterial({color:0x050203,fog:false}));g.add(core);
  const cor=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:0xff5010,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));cor.scale.set(7,7,1);g.add(cor);scene.add(g);
  addFx(g,T,(e,k)=>{g.position.set(x,gY(x,z)+10-k*6,z);cor.scale.setScalar(7+Math.sin(e.t*9)*.8+k*3);cor.material.opacity=.6+k*.4;if(Math.random()<.6){const a=rnd(0,TAU),r=rnd(4,8);afxPuff('flame',x+Math.sin(a)*r,g.position.y+rnd(-2,2),z+Math.cos(a)*r,.5,0xff7020,.5,{vx:-Math.sin(a)*6,vz:-Math.cos(a)*6})}})});
function ashBlackSun(m){bossAct(m,'ult',1.2,4.6,1.2,{block:1});banner('Чорне сонце!','Зламай обеліск — у центрі з’явиться розрив. Або вийди між променями');darkenWorld(true,.12);camShot('pull',{dur:4.2,inT:.6,out:1,up:8,back:7,wmax:.8});SFX.big();
  const cx=bkClampX(P.x),cz=bkClampZ(P.z),tok=bbTok();bkNode('obelisk',bkClampX(m.x+(P.x>m.x?-5:5)),bkClampZ(m.z+3),{hits:5,life:4.3,name:'Обеліск',onBreak:()=>{tok.on=true;addText(cx,3,cz,'Розрив!','#ffe0a0',1.5)}});
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,ux=Math.sin(a),uz=Math.cos(a),sx=bkClampX(cx-ux*15),sz=bkClampZ(cz-uz*15),dx=cx-sx,dz=cz-sz,d=Math.hypot(dx,dz)||1;bkLine(sx,sz,dx/d,dz/d,d,1.6,3+i*.15,'L',{col:0xff6020,col2:0xffd080})}
  bkCircle(cx,cz,4.2,4.1,.34,{col:0x2a0804,col2:0xff8030,safe:tok});ashSunFx(cx,cz,4.1);
  timers.push({t:4.6,fn:()=>{darkenWorld(false);if(!m.dead)bkOpen(m,2,'Попіл осів — бий!')}})}
ASH.skills=[{id:'cut',cd:[4.5,3.4],max:11,go(m){ashCut(m);if(m.bbPh>=2)timers.push({t:.55,fn:()=>{if(!m.dead&&!(m.stun>0))ashCut(m,(Math.random()<.5?.55:-.55),.6)}})}},
  {id:'clones',cd:[11,8],go:m=>ashClones(m)},{id:'funeral',cd:[9,7],go:m=>ashFuneral(m)},
  {id:'dash',cd:[8,6],min:5,go(m,c){bossAct(m,'dashW',.7,0,0,{block:1,face:Math.atan2(c.ux,c.uz)});lineTele(m.x,m.z,c.ux,c.uz,Math.min(20,c.d+3),2.2,.7,0xff5020);timers.push({t:.7,fn:()=>{if(m.dead)return;m.dash={ux:c.ux,uz:c.uz,t:Math.min(20,c.d+3)/24,tr:0};bossAct(m,'dash',0,.9,.5,{block:1})}})}}];
ASH.ult=ashBlackSun;ASH.ultAt=[.55,.2];ASH.phase2=null;ASH.gap=.95;
bbPhases('ashlord',[{at:.7,title:'Дві копії!',sub:'Справжній Володар — той, у кого світиться ядро',fn:m=>{m.bbPh=1}},
  {at:.35,title:'Два клинки!',sub:'Удари йдуть парами, темп швидший',pose:'roar',fn:m=>{m.bbPh=2;m.p2=1}}]);

/* ====================================================================================
   АРХОНТ КРИСТАЛІВ — «Геометрія болю»
   ==================================================================================== */
const arcBeamFx=bkNet('arcBeam',function(segs,col){segs.forEach(([x0,z0,x1,z1])=>{const len=Math.hypot(x1-x0,z1-z0)||1,b=new THREE.Mesh(new THREE.BoxGeometry(.7,.7,len),afxBeamMatCached(col));
    b.position.set((x0+x1)/2,gY((x0+x1)/2,(z0+z1)/2)+1.1,(z0+z1)/2);b.rotation.y=Math.atan2(x1-x0,z1-z0);addFx(b,.35,(e,k)=>{b.scale.set(1-k,1-k,1);b.material.opacity=1-k});
    afxPuff('spark',x1,gY(x1,z1)+1.1,z1,.9,0xffffff,.3,{});afxBolt(x0,gY(x0,z0)+1.1,z0,x1,gY(x1,z1)+1.1,z1,col,.25,.3,.2)})});
function arcBeam(m){const n=m.bbPh>=1?3:2,hx=P.x,hz=P.z,th=rnd(0,TAU),w=1.15;bossAct(m,'beam',w,.5,.8,{block:1,face:bbAng(m)});
  const pts=[];for(let i=0;i<n;i++){const a=th+(i===1?Math.PI+rnd(-.35,.35):i===2?Math.PI/2:0),r=rnd(4.5,6.5);pts.push([bkClampX(hx+Math.sin(a)*r),bkClampZ(hz+Math.cos(a)*r)])}
  const toks=pts.map(()=>bbTok());pts.forEach(([x,z],i)=>bkNode('pylon',x,z,{hits:2,life:w+.4,name:'Пілон',onBreak:()=>{for(let j=i+1;j<=n;j++)if(toks[j])toks[j].on=true}}));
  const chain=[[m.x,m.z]].concat(pts),segs=[];for(let i=0;i<chain.length-1;i++){const [x0,z0]=chain[i],[x1,z1]=chain[i+1],dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz)||1;segs.push([x0,z0,x1,z1]);bkLine(x0,z0,dx/d,dz/d,d,1.2,w,'M',{col:0xb070ff,col2:0xf0d0ff,debris:0,safe:toks[i]})}
  timers.push({t:w,fn:()=>{if(!m.dead)arcBeamFx(segs,0xc890ff)}});if(m.bbPh>=3)timers.push({t:w+.6,fn:()=>{if(!m.dead)bkOpen(m,.9,'Ядро відкрите!')}})}
function arcMatrix(m){bossAct(m,'point',.6,.6,.6,{block:1});const cx=bkClampX(P.x),cz=bkClampZ(P.z),cell=3.2,ord=[0,1,2,3,4,5,6,7,8].sort(()=>Math.random()-.5).slice(0,7);
  bkGrid(cx,cz,cell,ord,.38,.9,'M',{col:0xb070ff,col2:0xe0c0ff,debris:0});ord.forEach((id,i)=>timers.push({t:.9+i*.38,fn:()=>crystalSpikes(cx+(id%3-1)*cell,cz+(Math.floor(id/3)-1)*cell,1.4,0xb070ff)}))}
function arcRift(m){bossAct(m,'ult',1,6.4,1,{block:1});banner('Розлам фракталу!','Сектори провалюються по черзі. Зламай два пілони — фокус-промінь згасне');darkenWorld(true,.3);camShot('pull',{dur:4,inT:.6,out:1,up:8,back:7,wmax:.8});SFX.big();
  const tok=bbTok();let broken=0;for(let i=0;i<2;i++){const a=i*Math.PI+rnd(-.6,.6),x=bkClampX(m.x+Math.sin(a)*7),z=bkClampZ(m.z+Math.cos(a)*7);bkNode('pylon',x,z,{hits:3,life:5.4,name:'Пілон фокуса',onBreak:()=>{if(++broken>=2)tok.on=true}})}
  bkSectors(0,0,Math.max(A.w,A.d)*.75,6,[0,3,1,4,2,5],1.2,.55,.1,{col:0xb070ff,col2:0xe0c0ff,rot:rnd(0,TAU),debris:0});
  timers.push({t:5.2,fn:()=>{if(m.dead)return;if(tok.on){darkenWorld(false);bkOpen(m,2.6,'Фокус зламано!');return}const a=bbAng(m);bkLine(m.x,m.z,Math.sin(a),Math.cos(a),26,3,.7,.3,{col:0xd0a0ff,col2:0xffffff});
    timers.push({t:.75,fn:()=>{if(!m.dead)arcBeamFx([[m.x,m.z,m.x+Math.sin(a)*26,m.z+Math.cos(a)*26]],0xe0c0ff)}});timers.push({t:1.4,fn:()=>{darkenWorld(false);if(!m.dead)bkOpen(m,1.4,'Відкритий!')}})}})}
ARCH.skills=[{id:'refr',cd:[6,4.5],go:m=>arcBeam(m)},{id:'matrix',cd:[8,6],go:m=>arcMatrix(m)},{id:'mirror',cd:[15,9],go(m){bossAct(m,'absorb',.5,.5,.5,{block:1});bbImprint(m,{col:0xc090ff,life:7})}},
  {id:'blink',cd:[9,7],go(m,c){bossAct(m,'blink',.4,.3,.4,{block:1});const a=rnd(0,TAU),x=bkClampX(P.x+Math.sin(a)*8),z=bkClampZ(P.z+Math.cos(a)*8);timers.push({t:.4,fn:()=>{if(m.dead)return;crystalSpikes(m.x,m.z,1.6,0xb070ff);m.x=x;m.z=z;lightColumn(x,z,1,0xc090ff,.4)}})}}];
ARCH.ult=arcRift;ARCH.ultAt=[.55,.22];ARCH.phase2=null;
bbPhases('archon',[{at:.7,title:'Більше пілонів',sub:'Промінь відбивається тричі — ламай пілони',fn:m=>{m.bbPh=1}},
  {at:.4,title:'Дзеркала',sub:'Відбиток героя з’являється частіше',fn:m=>{m.bbPh=2;m.p2=1}},{at:.15,title:'Ядро відкривається',sub:'Після кожного променя Архонт вразливий',fn:m=>{m.bbPh=3}}]);

/* ====================================================================================
   ЛЕВІАФАН — «Приплив без дна»
   ==================================================================================== */
function levRocks(m,n=3){m.levRocks=m.levRocks||[];const pal=[0x2e3e46,0x7a98a2];for(let i=m.levRocks.length;i<n;i++){let x,z,t=0;do{x=rnd(-A.w/2+4,A.w/2-4);z=rnd(-A.d/2+5,A.d/2-4);t++}while(t<30&&(m.levRocks.some(r=>Math.hypot(r.x-x,r.z-z)<6)||Math.hypot(x-m.x,z-m.z)<6));
    const ob={x,z,r:1.15};A.obst.push(ob);BK.cover.push(ob);const mesh=bbRock(x,z,1.25,pal);world.add(mesh);m.levRocks.push(ob);dustPuff(x,z,10,0x8a9a96,1.2)}}
const levSilhouette=bkNet('levShadow',function(x,z,ux,uz,len,T){const sp=new THREE.Mesh(new THREE.PlaneGeometry(4,11),new THREE.MeshBasicMaterial({map:afxTex('cloud'),color:0x020a10,transparent:true,opacity:.0,depthWrite:false}));sp.rotation.x=-Math.PI/2;sp.rotation.z=-Math.atan2(ux,uz);
  addFx(sp,T,(e,k)=>{const d=k*len,px=x+ux*d,pz=z+uz*d;sp.position.set(px,gY(clamp(px,-A.w/2,A.w/2),clamp(pz,-A.d/2,A.d/2))+.12,pz);sp.material.opacity=.75*Math.sin(k*Math.PI);if(Math.random()<.5)emit(px+rnd(-1.5,1.5),gY(0,0)+.2,pz+rnd(-1.5,1.5),{col:0xc8f4ff,spd:.5,up:1.5,life:.5,size:.35})})});
function levWave(m){bossAct(m,'rise',.9,.6,.8,{block:1});levRocks(m,m.bbPh>=3?5:3);const s=Math.random()<.5?-1:1;bbWave(-s*(A.w/2+1),0,s,0,A.w+2,A.d+2,9,'M',{col:0x3aa0d0,warn:1.15,h:2.6});SFX.big()}
function levWhirl(m){bossAct(m,'roar',.5,.8,.6,{block:1});bbVortex(bkClampX(P.x*.5),bkClampZ(P.z*.5),{T:4.4,R:12,pull:4.4,core:2.2,tier:'S',stones:3,col:0x40c0ff});addText(m.x,6,m.z,'Тримайся біля каменів!','#a0e8ff',1.4)}
function levTail(m){const n=m.bbPh>=2?2:1;for(let i=0;i<n;i++){const a=rnd(0,TAU),x=bkClampX(P.x+Math.cos(a)*6),z=bkClampZ(P.z+Math.sin(a)*6),dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
    const t=leviRaise(m,(m.tI=(m.tI||0)+1),x,z,Math.atan2(ux,uz),2.6);timers.push({t:.7,fn:()=>{if(m.dead)return;bkLine(x,z,ux,uz,13,2.8,1.05,'S',{col:0x40e0ff,col2:0x1a3a50,debris:0x2a4a5a,kb:3,kbx:-uz,kbz:ux});timers.push({t:.8,fn:()=>{t.slam=1}});
      for(let k=0;k<3;k++){const dd=rnd(3,12),sx=x+ux*dd+rnd(-2,2),sz=z+uz*dd+rnd(-2,2);timers.push({t:1.15,fn:()=>{if(!m.dead)bkCircle(sx,sz,1.7,.8+k*.25,'L',{col:0x9ab0b8,debris:0x6a8a86})}})}}})}m.busy=.9}
function levBreach(m){bossAct(m,'rise',1,7.2,1,{block:1});banner('Безодня прокидається!','Стеж за силуетом під водою. Зламай маяк — з’явиться суха платформа');camShot('pull',{dur:5,inT:.6,out:1,up:9,back:8,wmax:.85});darkenWorld(true,.3);SFX.big();
  const bx=bkClampX(rnd(-A.w/2+5,A.w/2-5)),bz=bkClampZ(rnd(-A.d/2+5,A.d/2-5)),safe={x:bx,z:bz,r:3.2,on:false};
  bkNode('beacon',bx,bz,{hits:2.5,life:6.3,name:'Маяк',onBreak:()=>{safe.on=true;bbSafeGround([{x:bx,z:bz,r:3.2}],0x9ad8ff,3.5,'dry');lightColumn(bx,bz,1.2,0x9ae8ff,.8)}});
  const routes=[];for(let i=0;i<2;i++){const vert=Math.random()<.5,s=Math.random()<.5?1:-1;routes.push(vert?{x:rnd(-A.w/2+3,A.w/2-3),z:-s*(A.d/2+1),ux:0,uz:s,len:A.d+2}:{x:-s*(A.w/2+1),z:rnd(-A.d/2+3,A.d/2-3),ux:s,uz:0,len:A.w+2})}
  routes.forEach((r,i)=>timers.push({t:.5+i*1.6,fn:()=>levSilhouette(r.x,r.z,r.ux,r.uz,r.len,1.5)}));
  timers.push({t:4,fn:()=>{if(m.dead)return;const L=m.bbPh>=2?routes:[pick(routes)];L.forEach(r=>{bkLine(r.x,r.z,r.ux,r.uz,r.len,4,1.1,.18,{col:0x60d8ff,col2:0xffffff,safe});
    const mx=bkClampX(r.x+r.ux*r.len/2),mz=bkClampZ(r.z+r.uz*r.len/2);timers.push({t:1.1,fn:()=>{if(!m.dead)bkRing(mx,mz,{r0:2,r1:22,spd:9,band:1.4,warn:.25,col:0x60d8ff,tier:.12,safe})}})})}});
  timers.push({t:7.1,fn:()=>{darkenWorld(false);if(!m.dead)bkOpen(m,2.2,'Орган відкритий!')}})}
LEVI.skills=[{id:'wave',cd:[9,7],go:m=>levWave(m)},{id:'whirl',cd:[12,9],go:m=>levWhirl(m)},{id:'tail',cd:[5,4],go:m=>levTail(m)},LEVI.skills.find(s=>s.id==='swallow'),Object.assign({},LEVI.skills.find(s=>s.id==='call'),{cd:[24,18]})].filter(Boolean);
LEVI.ult=levBreach;LEVI.ultAt=[.55,.25];LEVI.phase2=null;
bbPhases('leviathan',[{at:.7,title:'Приплив!',sub:'Один бік арени затоплено',fn:m=>{m.bbPh=1;const q=Math.random()<.5?-1:1;const fx=q*A.w/3,fz=rnd(-A.d/4,A.d/4);for(let i=0;i<3;i++)timers.push({t:i*8,fn:()=>{if(!m.dead)enemyZone(fx,fz,5.5,8.2,cDmg()*.5,{col:0x1a4a6a})}})}},
  {at:.35,title:'Два прориви!',sub:'Безодня приходить двома шляхами',fn:m=>{m.bbPh=2;m.p2=1}},{at:.15,title:'Вода відходить',sub:'Оголені рифи дають укриття, а Левіафан вразливіший',fn:m=>{m.bbPh=3;m.bkTake=1.2;levRocks(m,5)}}]);

/* ====================================================================================
   ПАДШИЙ АРХАНГЕЛ — «Зламане світло»
   ==================================================================================== */
const angFeatherFx=bkNet('angFeather',function(pts,T,dark){pts.forEach(([x,z],i)=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(.5,1.6),new THREE.MeshBasicMaterial({map:afxTex('flame'),color:dark?0x3a2030:0xfff0c0,transparent:true,blending:dark?THREE.NormalBlending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
    const sp=rnd(-3,3);addFx(f,T+i*.08,(e,k)=>{f.position.set(x+Math.sin(e.t*3+sp)*.4,gY(x,z)+.4+11*(1-k),z);f.rotation.set(0,e.t*2+sp,Math.sin(e.t*4)*.5)})})});
const angCrossFx=bkNet('angCross',function(cx,cz,rot,safeQ,T){for(let i=0;i<2;i++){const a=rot+i*Math.PI/2;lineTele(cx-Math.sin(a)*30,cz-Math.cos(a)*30,Math.sin(a),Math.cos(a),60,.6,T,0xfff0a0)}
  const sa=rot+safeQ*Math.PI/2+Math.PI/4;for(let k=1;k<=3;k++){const x=cx+Math.sin(sa)*k*3.2,z=cz+Math.cos(sa)*k*3.2;svxRune(x,z,1.4,0x1a0a20,T+.4,-1)}
  for(let q=0;q<4;q++){if(q===safeQ)continue;const a=rot+q*Math.PI/2+Math.PI/4;lightColumn(cx+Math.sin(a)*8,cz+Math.cos(a)*8,1.6,0xffe080,T)}});
function angSpear(m){const a0=bbAng(m);bossAct(m,'throw',.55,1.7,.8,{block:1,face:a0});const l=lead(m.x,m.z,12,.6),pts=[[P.x,P.z],[l.x,l.z],[P.x+rnd(-3,3),P.z+rnd(-3,3)]];
  pts.forEach(([x,z],i)=>{const dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz)||1;bkLine(m.x,m.z,dx/d,dz/d,d+3,1.4,.55+i*.35,'L',{col:0xffe080,col2:0xffffff,debris:0})});
  timers.push({t:1.55,fn:()=>{if(m.dead)return;const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1;bkLine(m.x,m.z,dx/d,dz/d,d+5,2.6,1,'M',{col:0xffd040,col2:0xffffff,kb:4,kbx:dx/d,kbz:dz/d})}})}
function angFeathers(m){bossAct(m,'raise',.7,.8,.6,{block:1});const pts=[[P.x,P.z]];for(let i=0;i<7;i++)pts.push([bkClampX(P.x+rnd(-6,6)),bkClampZ(P.z+rnd(-6,6))]);
  pts.forEach(([x,z],i)=>bkCircle(x,z,1.3,1+i*.08,'L',{col:0xfff0b0,col2:0xffffff,debris:0}));angFeatherFx(pts,1,false);
  timers.push({t:.5,fn:()=>{if(!m.dead)bkBolts(m.x,m.z,bbAng(m),5,1.1,13,'L',{col:0x30202a,size:.36})}});
  if(m.bbPh>=2)timers.push({t:1.7,fn:()=>{if(m.dead)return;pts.forEach(([x,z],i)=>bkCircle(x,z,1.3,.8+i*.06,'L',{col:0x2a1a24,col2:0x6a4a60,debris:0}));angFeatherFx(pts,.8,true)}})}
function angWing(m){const n=m.bbPh>=3?2:1;const go=k=>{if(m.dead||!P)return;const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,len=Math.min(22,d+7);bossAct(m,'dashW',.8,0,0,{block:1,face:Math.atan2(ux,uz)});
    lineTele(m.x,m.z,ux,uz,len,2.4,.8,0x302030);timers.push({t:.8,fn:()=>{if(m.dead)return;bossAct(m,'dash',0,len/30+.1,.5,{block:1,face:Math.atan2(ux,uz)});m.dash={ux,uz,t:len/30,tr:0};
      const sx=m.x,sz=m.z;bbAlong(sx,sz,ux,uz,len,2,.3,(x,z)=>enemyZone(bkClampX(x),bkClampZ(z),1,4,cDmg()*.45,{col:0x1a1018}))}});if(k+1<n)timers.push({t:2,fn:()=>go(k+1)})};go(0)}
function angCross(m){bossAct(m,'ult',1.4,2.4,1.2,{block:1});banner('Судний хрест!','Безпечна лише темна чверть');camShot('pull',{dur:3.6,inT:.6,out:1,up:8,back:7,wmax:.8});SFX.big();
  const cx=bkClampX(P.x*.5),cz=bkClampZ(P.z*.5),safeQ=(Math.random()*4)|0,rot=rnd(0,TAU),seq=[0,1,2,3].filter(q=>q!==safeQ);
  bkSectors(cx,cz,34,4,seq,1.9,0,.34,{col:0xffe060,col2:0xffffff,rot,debris:0});angCrossFx(cx,cz,rot,safeQ,1.9);
  for(let i=0;i<2;i++){const a=rot+i*Math.PI/2,ux=Math.sin(a),uz=Math.cos(a);bkLine(cx-ux*30,cz-uz*30,ux,uz,60,1.6,1.9,'L',{col:0xfff0c0,debris:0})}
  timers.push({t:2.6,fn:()=>{if(!m.dead)bkOpen(m,2.2,'Крило вразливе!')}})}
ANGEL.skills=[{id:'spear',cd:[6,4.5],max:18,go:m=>angSpear(m)},{id:'feath',cd:[8,6],go:m=>angFeathers(m)},{id:'wing',cd:[9,6],min:4,go:m=>angWing(m)},
  ANGEL.skills.find(s=>s.id==='spin')].filter(Boolean);
ANGEL.ult=angCross;ANGEL.ultAt=[.55,.22];ANGEL.phase2=null;
bbPhases('archangel',[{at:.7,title:'Повітряні заходи',sub:'Архангел частіше пікірує',fn:m=>{m.bbPh=1;m.p2=1}},
  {at:.4,title:'Темне крило',sub:'Темне крило повторює світлі атаки',pose:'transform',fn:m=>{m.bbPh=2}},{at:.15,title:'Два проходи',sub:'Злам крила — двічі поспіль',fn:m=>{m.bbPh=3}}]);
