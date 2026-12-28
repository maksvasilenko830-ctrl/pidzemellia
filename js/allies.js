/* ===== ALLIES: necromancer army ===== */
let allies=[],necroAura=null;
const stageMul=()=>1+.35*(S.stage-1);
function tintUndead(mesh){mesh.traverse(c=>{if(c.isMesh&&!c.userData.isOutline&&c.material&&c.material.color&&!c.material.transparent){const e=c.material.emissive&&c.material.emissive.getHex();
  c.material=e?mat(0x80ffa0,0x30c060):mat(new THREE.Color(c.material.color.getHex()).lerp(new THREE.Color(0x60ff90),.4).getHex(),0x0a3014)}})}
function buildArmyUnit(kind){
  let m;
  if(kind==='sword')m=buildSkeleton({helm:1,eyes:0x40ff80,scale:1.05});
  else if(kind==='archer')m=buildSkeleton({bow:1,eyes:0x40ff80});
  else if(kind==='tank'){m=buildGigaSkel();m.scale.setScalar(1.35)}
  else if(kind==='priest'){m=buildSkeleton({robe:0x1a3a2a,eyes:0x40ff80,scale:1.1});const st=new THREE.Group();st.position.set(.35,.9,.2);st.add(part(cyl(.03,.035,1.5,6),0x3a2a1a,0,.2,0),glow(oct(.14),0x80ffb0,0,1,0));m.add(st);const l=new THREE.PointLight(0x60ff90,.8,5);l.position.y=1.9;m.add(l)}
  else if(kind==='dragon'){m=buildDragon();boneDragonColors(m);m.scale.setScalar(.85)}
  return finishCreature(m,kind==='dragon'?'dragon':kind==='archer'?'skelArcher':'skelWarrior');
}
function spawnAlly(kind,x,z,o={}){
  x=clamp(x,-A.w/2+1,A.w/2-1);z=clamp(z,-A.d/2+1,A.d/2-1);
  const mesh=o.mesh||buildArmyUnit(kind);
  if(kind==='undead'){tintUndead(mesh);const ring=new THREE.Mesh(new THREE.RingGeometry(.55,.65,24),bmat(0x40ff80,.6,true));ring.rotation.x=-Math.PI/2;ring.position.y=.05;mesh.add(ring)}
  mesh.position.set(x,groundY(x,z),z);mesh.rotation.order='YXZ';scene.add(mesh);
  const a=Object.assign({kind,mesh,x,z,y:0,hp:100,maxHp:100,dmg:10,acd:1,cd:rnd(0,.5),rng:1.6,r:.5,spd:5,life:999,thorns:0,fly:false,tgt:null,retarget:0,walk:0,haste:0,born:S.t||0},o);
  if(P&&P.unitMul>1){a.maxHp*=P.unitMul;a.dmg*=P.unitMul}if(P&&P.unitHalo){const h=new THREE.Mesh(new THREE.RingGeometry(.5,.62,24),bmat(0xffd060,.7,true));h.rotation.x=-Math.PI/2;h.position.y=.07;mesh.add(h)}
  a.hp=a.maxHp;allies.push(a);
  ringFx(x,z,1.4,0x40ff80,.5);emit(x,groundY(x,z)+.5,z,{n:18,col:0x40ff80,col2:0xc0ffd0,spd:2,up:2.5,life:.7,size:.4});
  return a;
}
function hurtAlly(a,d,src){
  if(a.dead)return;a.hp-=d;a.hitT=.18;addText(a.x,a.kind==='dragon'?4:2.4,a.z,'-'+Math.round(d),'#c8ffb0',.75);
  if(a.thorns&&src&&!src.dead&&!src.def.prop)hurtMob(src,d*a.thorns,{nocrit:1,ally:1,col:'#b0ff80',nodge:1});
  if(a.hp<=0)killAlly(a);
}
function killAlly(a){if(a.dead)return;a.dead=true;emit(a.x,gY(a.x,a.z)+1,a.z,{n:20,col:0x40ff80,spd:2.5,up:1.5,life:.6,size:.4});addCorpse(a.mesh,a.kind==='dragon')}
function clearAllies(){allies.forEach(a=>scene.remove(a.mesh));allies=[];necroAura=null}
function inAura(a){return necroAura&&necroAura.t>0&&Math.hypot(a.x-necroAura.x,a.z-necroAura.z)<necroAura.r}
function updateAllies(dt){
  const now=performance.now();
  if(necroAura){necroAura.t-=dt;if(necroAura.t<=0)necroAura=null;else{if(Math.random()<.6){const an=rnd(0,TAU),rr=rnd(0,necroAura.r);emit(necroAura.x+Math.cos(an)*rr,gY(necroAura.x,necroAura.z)+.2,necroAura.z+Math.sin(an)*rr,{col:0x60ff90,spd:.2,up:1.6,vy:.3,life:.9,size:.3})}
    if(hasAug('necro_x')){allies.forEach(a=>{if(inAura(a))a.hp=Math.min(a.maxHp,a.hp+a.maxHp*.03*dt)})}}}
  for(const a of allies){
    if(a.dead)continue;a.life-=dt;if(a.life<=0){killAlly(a);continue}
    const buff=inAura(a)?necroAura.mul:1;
    a.cd-=dt*(buff>1?buff:1)*(a.haste>0?1.4:1);a.haste-=dt;a.retarget-=dt;a.hitT=(a.hitT||0)-dt;
    if(buff>1&&Math.random()<.08)emit(a.x,gY(a.x,a.z)+1.6,a.z,{col:0xc060ff,spd:.3,up:1,life:.5,size:.25});
    let moving=0;const sp=a.spd;
    if(a.kind==='priest'){
      const bx=P.x-Math.sin(P.mesh.rotation.y)*2.5+(a.ox||0),bz=P.z-Math.cos(P.mesh.rotation.y)*2.5,dx=bx-a.x,dz=bz-a.z,d=Math.hypot(dx,dz);
      if(d>.8){a.x+=dx/d*Math.min(sp,d*3)*dt;a.z+=dz/d*Math.min(sp,d*3)*dt;moving=1;a.mesh.rotation.y=Math.atan2(dx,dz)}
      if(a.cd<=0){a.cd=1.5;a.swing=.4;let n=0;allies.forEach(o=>{if(o!==a&&!o.dead&&o.hp<o.maxHp&&Math.hypot(o.x-a.x,o.z-a.z)<8){const h=o.maxHp*a.heal;o.hp=Math.min(o.maxHp,o.hp+h);n++;
          emit(o.x,gY(o.x,o.z)+1.2,o.z,{n:6,col:0x80ff90,col2:0xffffff,spd:1,up:2,life:.6,size:.3});addText(o.x,2.8,o.z,'+'+Math.round(h),'#80ff90',.8)}});
        if(hasAug('necro_c')&&Math.hypot(P.x-a.x,P.z-a.z)<8){const h=P.maxHp*.03;P.hp=Math.min(P.maxHp,P.hp+h);emit(P.x,gY(P.x,P.z)+1.2,P.z,{n:6,col:0x80ff90,spd:1,up:2,life:.6,size:.3})}
        if(n)ringFx(a.x,a.z,8,0x60ff90,.5)}
    }else{
      if(a.retarget<=0||!a.tgt||a.tgt.dead||a.tgt.untarget){a.retarget=.4;a.tgt=nearest(a.x,a.z,1,a.sight||(a.kind==='archer'?16:15))[0]||null}
      if(a.tgt){const dx=a.tgt.x-a.x,dz=a.tgt.z-a.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
        if(d>a.rng+a.tgt.r){if(sp>0){a.x+=ux*sp*dt;a.z+=uz*sp*dt;moving=1}}
        else if(a.cd<=0){a.cd=a.acd;a.swing=.25;const dmg=a.dmg*buff;
          if(a.atkFn)a.atkFn(a,a.tgt,ux,uz,dmg);else if(a.kind==='archer')shoot({mesh:arrowMesh(0x60c070),x:a.x+ux*.5,z:a.z+uz*.5,h:1.2,vx:ux*24,vz:uz*24,dmg,from:'p',ally:1,life:.9,r:.4,trail:0x80ff90});
          else if(a.kind==='dragon'){if(!(a.windT>0)&&!(a.breath>0)){a.windT=.4;a.bdir={x:ux,z:uz};SFX.roar();timers.push({t:.4,fn:()=>{if(a.dead)return;a.breath=.6;const rr=7.5,bx=a.bdir.x,bz=a.bdir.z;
              mobs.slice().forEach(m=>{if(m.dead||m.untarget||m.def.prop)return;const ex=m.x-a.x,ez=m.z-a.z,ed=Math.hypot(ex,ez);if(ed<rr+m.r&&Math.acos(clamp((ex*bx+ez*bz)/(ed||1),-1,1))<.65)hurtMob(m,dmg,{nocrit:1,ally:1,col:'#d080ff',nodge:1,burn:{dps:dmg*.15,t:2,col:'#d080ff'}})});
              if(hasAug('necro_v'))fireZone(a.x+bx*4,a.z+bz*4,2.5,2.5,dmg*.15);SFX.big()}})}else a.cd=.1}
          else hurtMob(a.tgt,dmg,{nocrit:1,ally:1,col:'#c8ffb0',nodge:1})}
        a.mesh.rotation.y=Math.atan2(dx,dz)}
      else if(sp>0){const dx=P.x-a.x,dz=P.z-a.z,d=Math.hypot(dx,dz)||1;if(d>3.5+(a.kind==='dragon'?2:0)){a.x+=dx/d*sp*dt;a.z+=dz/d*sp*dt;moving=1;a.mesh.rotation.y=Math.atan2(dx,dz)}}
    }
    if(a.kind!=='dragon')pushOut(a,a.r);
    a.x=clamp(a.x,-A.w/2+.6,A.w/2-.6);a.z=clamp(a.z,-A.d/2+.6,A.d/2-.6);
    a.walk+=dt*sp*1.6*moving;a.swing=(a.swing||0)-dt;a.breath=(a.breath||0)-dt;
    a.mesh.position.set(a.x,groundY(a.x,a.z),a.z);
    const u=a.mesh.userData;if(a.upd){a.upd(a,dt,moving);continue}
    if(a.kind==='dragon'){a.windT=(a.windT||0)-dt;if(!allyDragonPose(a,dt,moving)){u.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(now/(moving?160:500))*(moving?.5:.15));u.jaw.rotation.x=a.breath>0?.6:0;u.neck.rotation.x=(u.neckRest?u.neckRest[0]:0)+(a.breath>0?.25:Math.sin(now/800)*.05);animate(a.mesh,{walk:a.walk,moving},dt)}}
    else{animate(a.mesh,{walk:a.walk,moving,strike:a.swing>0?a.swing/.25:0,kind:a.kind==='archer'?'bow':a.kind==='priest'?'cast':'swing',hit:a.hitT>0?a.hitT/.18:0},dt);const W=u.weapon;if(W)W.rotation.z=a.swing>0?-.8:0}
  }
  for(const a of allies){if(a.dead)continue;for(const m of mobs){if(m.dead||m.untarget)continue;const dx=a.x-m.x,dz=a.z-m.z,d=Math.hypot(dx,dz),r=a.r+m.r;if(d<r&&d>0){const p=(r-d)/2,w=m.def.boss||m.def.prop?2:1;a.x+=dx/d*p*w;a.z+=dz/d*p*w;if(!m.def.boss&&!m.def.prop){m.x-=dx/d*p;m.z-=dz/d*p}}}}
  allies=allies.filter(a=>!a.dead);
}
/* ---------- necromancer skills ---------- */
function armyStats(kind){const sm=stageMul(),D=P.dmg;return {
  sword:{maxHp:220*sm,dmg:D*.32,acd:1.1,rng:1.4,r:.45,spd:5.6},
  archer:{maxHp:140*sm,dmg:D*.28,acd:1.4,rng:8,r:.45,spd:5.2},
  tank:{maxHp:650*sm,dmg:D*.2,acd:1.6,rng:1.9,r:.75,spd:4.6,thorns:.3},
  priest:{maxHp:220*sm,dmg:0,acd:1.5,rng:0,r:.45,spd:6}}[kind]}
function summonArmy(L){
  const comp=[['sword',2],['archer',[1,2,2,3][L-1]],['tank',L>=2?1:0]];if(hasAug('necro_z'))comp[0][1]+=2;
  const life=hasAug('necro_z')?40:25,lvlMul=1+.15*(L-1);
  const army=allies.filter(a=>a.army);let total=army.length;
  comp.forEach(([k,n])=>{for(let i=0;i<n;i++){if(total>=16){const o=allies.find(a=>a.army&&!a.dead);if(o)killAlly(o)}const st=armyStats(k);st.maxHp*=lvlMul;st.dmg*=lvlMul;
    const a=aimDir(),x=P.x+a.x*2.5+rnd(-2,2),z=P.z+a.z*2.5+rnd(-2,2);spawnAlly(k,x,z,Object.assign(st,{life,army:1}));total++}});
  SFX.roar();shockwave(P.x+aimDir().x*2.5,P.z+aimDir().z*2.5,3,0x40ff80);
}
function castAura(L){
  const x=clamp(mw.x,-A.w/2+2,A.w/2-2),z=clamp(mw.z,-A.d/2+2,A.d/2-2),r=hasAug('necro_x')?9:6.5;
  necroAura={x,z,r,t:8,mul:[1.3,1.45,1.6,1.8][L-1]};
  const g=new THREE.Group();g.position.set(x,gY(x,z)+.12,z);
  const ring=new THREE.Mesh(new THREE.RingGeometry(r-.25,r,64),bmat(0x40ff80,.7,true)),disc=new THREE.Mesh(new THREE.CircleGeometry(r,64),bmat(0x20a050,.16,true));
  const runes=new THREE.Mesh(new THREE.RingGeometry(r*.55,r*.62,6),bmat(0x80ffb0,.5,true));
  [ring,disc,runes].forEach(m=>{m.rotation.x=-Math.PI/2;m.renderOrder=3;g.add(m)});
  addFx(g,8,(e,k)=>{runes.rotation.z+=.02;ring.material.opacity=.7*(1-k*k);disc.material.opacity=.16*(1-k)});
  SFX.skill();shockwave(x,z,r,0x40ff80);
}
function summonPriests(L){
  const n=L>=4?2:1;allies.filter(a=>a.kind==='priest').forEach(killAlly);
  for(let i=0;i<n;i++){const st=armyStats('priest');spawnAlly('priest',P.x+rnd(-1.5,1.5),P.z+rnd(-1.5,1.5),Object.assign(st,{life:22,heal:[.07,.09,.11,.13][L-1],ox:i?1.5:-1.5}))}
}
function summonBoneDragon(L){
  allies.filter(a=>a.kind==='dragon').forEach(killAlly);
  const a=aimDir(),x=P.x+a.x*4,z=P.z+a.z*4;
  spawnAlly('dragon',x,z,{maxHp:1600*stageMul(),dmg:P.dmg*[1.1,1.5,1.9][L-1],acd:1.5,rng:6,r:1.6,spd:5,life:hasAug('necro_v')?32:20,thorns:0});
  SFX.roar();SFX.boss();shake(.5);shockwave(x,z,6,0x40ff80);for(let i=0;i<60;i++)emit(x,gY(x,z)+rnd(0,5),z,{col:0x40ff80,col2:0xffffff,spd:5,up:2,life:.9,size:.6});
  banner('Кістяний дракон!','Він палить ворогів фіолетовим полум’ям');
}
function raiseUndead(m){
  if(allies.filter(a=>a.kind==='undead').length>=10)return;
  const def=m.def;spawnAlly('undead',m.x,m.z,{mesh:def.build(),maxHp:m.maxHp*1.5,dmg:Math.max(m.dmg,P.dmg*.3),acd:def.cd||1.2,rng:def.ai==='ranged'?7:(def.rng||1.3),r:def.r,spd:(def.spd||4)*.9,life:30});
  addText(m.x,3,m.z,'Воскрес!','#80ff90',1.3);SFX.skill();
}
