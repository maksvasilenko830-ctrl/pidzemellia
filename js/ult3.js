/* ult3.js — remastered ultimates: Мечник «Кара велетня», Вигнанець «Гнів вигнанця», Механік «Мех „Колос“», Вампір «Володар ночі», Перевертень «Перевтілення».
   Built on ultkit.js. Visual only: channels, buffs, summons, damage and timings stay as they were. */
const U3V=new THREE.Vector3(),U3W=new THREE.Vector3();
function u3Disc(K,tex,col,add=true,ro=4){const m=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:tex,color:col,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,fog:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.renderOrder=ro;K.grp.add(m);return m}
/* a wall of light: bright at the ground, gone at the top, soft at both ends */
const u3WallTex=()=>ukCanvasTex('u3wall',128,(g,s)=>{const v=g.createLinearGradient(0,s,0,0);v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(.3,'rgba(255,255,255,.5)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,s,s);
  g.globalCompositeOperation='destination-in';const h=g.createLinearGradient(0,0,s,0);h.addColorStop(0,'rgba(0,0,0,0)');h.addColorStop(.14,'rgba(0,0,0,1)');h.addColorStop(.86,'rgba(0,0,0,1)');h.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=h;g.fillRect(0,0,s,s)});
function u3Wall(K,sx,sz,ux,uz,len,col){const m=new THREE.Mesh(hmG('u3wallg',()=>new THREE.PlaneGeometry(1,1).translate(0,.5,0)),new THREE.MeshBasicMaterial({map:u3WallTex(),color:col,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}));
  m.position.set(sx+ux*len/2,gY(sx+ux*len/2,sz+uz*len/2),sz+uz*len/2);m.rotation.y=Math.atan2(-uz,ux);m.scale.set(len,1,1);m.renderOrder=7;K.grp.add(m);return m}

/* ================= Мечник — «Кара велетня» =================
   the giant blade rises behind him in a column of gold light while motes stream into its hilt; it comes down with a burning trail;
   the whole strike line splits: a wall of light, cracks glowing like molten gold, dust walls thrown to both sides, stones and sparks;
   the blade then breaks up into gold motes and embers keep rising from the scar */
function u3Giant(own,c){const K=ukKit(),gold=K.field(340,true),dust=K.field(300,false),deb=K.debris('rock',64,hmMat('stone',0x8a7a5e)),chunks=K.debris('chunk',24,hmMat('glow',0xffb040,{e:0xff9a20,ei:2}));
  const col=K.shell({shape:0,r0:1.5,r1:.7,H:6,add:1,hot:1.2,col:0xffc060,dust:0xfff0c0,dustH:.3,hi:0xffffff,bands:5,k:2,rise:3,speed:3,band:.5,fil:.6,op:0,near:.6,steep:.9,ro:6});
  const rune=u3Disc(K,UKT.rune(),0xffc060),trail=svxRibbon(0xffd890);K.grp.add(trail.mesh);
  const snd=UKS.loop([{type:'bandpass',f:500,q:.7,g:.05},{type:'bandpass',f:1800,q:4,g:.012}],{f:110,g:.03});UKS.tone(220,440,.95,.05,'sine');UKS.tone(330,660,.95,.03,'triangle');UKS.whoosh(.9,.12,200,900);
  let glow=null,hit=null,sw=0;const lines=[],walls=[],q=[],hm=[];const e={own,K};
  e.tick=dt=>{K.tick(dt);trail.step(dt);const t=c.t||0,live=own.ch===c,m=live?c.mesh:null,gy=gY(own.x,own.z);
    for(let i=q.length-1;i>=0;i--)if(e.t>=q[i].T){const f=q[i].fn;q.splice(i,1);f()}
    if(!hit){const a=ukSm(t/.3);
      col.m.position.set(own.x,gy,own.z);col.u.uCenter.value.set(own.x,gy,own.z);col.u.uOp.value=.55*a*(1-ukSm((t-.85)/.15));
      rune.position.set(own.x,gy+.06,own.z);rune.scale.setScalar(2.6+.4*a);rune.rotation.y+=dt*1.2;rune.material.opacity=.7*a;
      if(snd)snd.level(a);if(live)UK.light.ask(e,.12*a,0,0x8a7a50);
      if(m){if(!glow){glow=new THREE.Mesh(m.children[0].geometry,new THREE.MeshBasicMaterial({color:0xffb040,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.BackSide,fog:false}));glow.scale.set(1.35,1.02,2.2);m.add(glow)}
        glow.material.opacity=.5*a;
        /* motes stream into the hilt, sparks run along the blade */
        m.getWorldPosition(U3V);const hx=U3V.x,hz=U3V.z;
        if(Math.random()<dt*60){const an=rnd(0,TAU),r=rnd(3,6);gold.spawn({x:own.x+Math.cos(an)*r,y:gy+rnd(.2,2.4),z:own.z+Math.sin(an)*r,home:{x:hx,z:hz,y:0},hy:.9,hs:8,hk:3,tile:2,s0:.28,s1:.08,a:1,col:0xfff0b0,col2:0xffb040,life:1.4,ground:false})}
        for(let i=0;i<2;i++){m.localToWorld(U3W.set(rnd(-.5,.5),rnd(0,12),0));gold.spawn({x:U3W.x,y:U3W.y,z:U3W.z,vy:rnd(.3,1),tile:i?6:2,s0:.3,s1:.05,a:.9,col:0xfff4d0,col2:0xffa030,life:rnd(.25,.45),ground:false})}
        if(t>.78){m.localToWorld(U3V.set(0,12.3,0));m.localToWorld(U3W.set(0,11.1,0));trail.push(U3V,U3W);if(!sw){sw=1;UKS.whoosh(.32,.3,300,2600)}
          if(Math.random()<.8)gold.spawn({x:U3V.x,y:U3V.y,z:U3V.z,vx:rnd(-2,2),vy:rnd(-1,2),vz:rnd(-2,2),g:8,tile:6,s0:.35,s1:.05,a:1,col:0xffffff,col2:0xffc060,life:.4,ground:false})}}
      if(c.hit){hit={t:e.t};strike()}
      return true}
    /* the blade breaks up into gold motes */
    const h=e.t-hit.t;if(m){const f=1-ukSm((t-1.05)/.45),bm=m.children[0].material;if(bm&&bm.opacity!=null)bm.opacity=.75*f;if(glow)glow.material.opacity=.5*f;
      if(f>.05)for(let i=0;i<4;i++){m.localToWorld(U3W.set(rnd(-.7,.7),rnd(0,12),rnd(-.1,.1)));gold.spawn({x:U3W.x,y:U3W.y,z:U3W.z,vx:rnd(-.5,.5),vy:rnd(.8,2),vz:rnd(-.5,.5),drag:.5,tile:i%2?6:2,s0:.3,s1:.06,a:1,col:0xfff0c0,col2:0xffa030,life:rnd(.5,.9),ground:false})}}
    walls.forEach(w=>{const k=Math.min(1,h/.5);w.scale.y=1+5*(1-Math.pow(1-k,2));w.material.opacity=1.1*Math.pow(1-k,1.5)});
    if(h<.5)hm.forEach(o=>{if(!o.m.dead){const k=h/.5;ukMob(o.m,.7*Math.sin(Math.PI*k),o.px*.3*(1-k),o.pz*.3*(1-k))}});
    if(h<2.5&&Math.random()<dt*36){const L=lines[Math.floor(Math.random()*lines.length)],d=rnd(0,14),x=L.sx+L.ux*d,z=L.sz+L.uz*d;gold.spawn({x:x+rnd(-.6,.6),y:gY(x,z)+.1,z:z+rnd(-.6,.6),vy:rnd(1,2.5),drag:.4,tile:6,s0:.22,s1:.05,a:1,col:0xffe0a0,col2:0xff7a20,life:rnd(.6,1.1),ground:false})}
    UK.light.ask(e,.14*(1-ukSm(h/.9)),Math.max(0,1-h/.3),0x8a7a50);
    return h<3||K.tick(0)>0};
  function strike(){if(snd)snd.stop(.3);col.u.uOp.value=0;rune.material.opacity=0;
    lines.push({sx:own.x,sz:own.z,ux:c.ux,uz:c.uz});if(c.n>1)lines.push({sx:own.x+c.ux*7-c.uz*7,sz:own.z+c.uz*7+c.ux*7,ux:c.uz,uz:-c.ux});
    lines.forEach((L,li)=>{const ang=Math.atan2(L.ux,L.uz),px=-L.uz,pz=L.ux;walls.push(u3Wall(K,L.sx,L.sz,L.ux,L.uz,14,0xffd080));
      for(let k=0;k<=7;k++){const d=k*2,x=L.sx+L.ux*d,z=L.sz+L.uz*d;q.push({T:e.t+k*.03+li*.05,fn:()=>{const y=gY(x,z);
        fxDecal(x,z,3.2,UKT.cracks(),0x1a1008,.75,ang+rnd(-.25,.25),6);ukGlow(x,z,2.2,0xffa030,.8,2.4,UKT.cracks(),kk=>Math.min(1,kk/.03)*Math.pow(1-kk,1.3));
        for(let s=-1;s<=1;s+=2)for(let i=0;i<5;i++){const sp=rnd(3,8);dust.spawn({x:x+rnd(-.6,.6),y:y+.4,z:z+rnd(-.6,.6),vx:px*s*sp+L.ux*rnd(-1,1),vz:pz*s*sp+L.uz*rnd(-1,1),vy:rnd(1,3),drag:1.6,up:.6,tile:5,s0:rnd(1,1.5),s1:rnd(2.6,3.6),a:.5,col:0x8a7a60,col2:0xc0b090,life:rnd(1.2,2),ground:false})}
        for(let i=0;i<3;i++){const s=Math.random()<.5?-1:1,sp=rnd(2,6);deb.spawn({x,y:y+.3,z,vx:px*s*sp,vz:pz*s*sp,vy:rnd(5,10),s:rnd(.4,1.1),life:rnd(2.4,3.4)})}
        if(k%2===0){const s=Math.random()<.5?-1:1;chunks.spawn({x,y:y+.4,z,vx:px*s*rnd(2,4),vz:pz*s*rnd(2,4),vy:rnd(6,9),s:rnd(.5,.8),life:rnd(1.8,2.6)})}
        for(let i=0;i<6;i++)gold.spawn({x,y:y+.3,z,vx:rnd(-3,3),vz:rnd(-3,3),vy:rnd(3,8),g:10,drag:.8,tile:i%2?6:2,s0:.32,s1:.06,a:1,col:0xfff4c0,col2:0xffa030,life:rnd(.5,.9),ground:false})}})}
      const cx=L.sx+L.ux*7,cz=L.sz+L.uz*7;ukGround(cx,cz,1,9,.5,0xffe0a0,.8,UKT.rays(),true);ukWave(cx,cz,2,12,1,0xb8a888,.5);
      /* every enemy in the strike line gets knocked down hard */
      mobs.forEach(mb=>{if(mb.dead||(mb.def&&mb.def.prop))return;if(typeof inRect==='function'&&inRect(mb.x,mb.z,L.sx,L.sz,L.ux,L.uz,14,5+(mb.r||.5))){const y=gY(mb.x,mb.z),sd=((mb.x-L.sx)*px+(mb.z-L.sz)*pz)<0?-1:1;hm.push({m:mb,px:px*sd,pz:pz*sd});for(let i=0;i<5;i++)gold.spawn({x:mb.x,y:y+1,z:mb.z,vx:rnd(-4,4),vz:rnd(-4,4),vy:rnd(2,6),g:12,tile:6,s0:.32,s1:.06,a:1,col:0xffffff,col2:0xffc060,life:rnd(.3,.6),ground:false})}})});
    UKS.boom(1.6,85,26,1.6);UKS.clang(380,.22);UKS.crackle(1,.14);UKS.burst(240,60,1.2,.3,'lowpass',.8)}
  e.kill=()=>{if(snd)snd.stop(.3);if(glow){if(glow.parent)glow.parent.remove(glow);glow.material.dispose()}trail.mesh.geometry.dispose();K.kill()};return e}
UK.mute((k,o)=>k==='hit'&&o&&o.col==='#ffd080'&&o.stun===1.5);
UK.chMute.add('giant');

/* ================= Вигнанець — «Гнів вигнанця» =================
   he bursts into flame: a column of fire, burning cracks, a wave of heat and embers; while the rage lasts flames lick up his body,
   the ground under him glows and smoulders, every step leaves a burning print; when it ends the fire goes out in a cloud of smoke */
function u3Rage(own){const K=ukKit(),fire=K.field(320,true),smoke=K.field(160,false),emb=K.field(180,true),dur=(own.buff&&own.buff.rage)||8;
  if(own.mesh)own.mesh.children.forEach(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='RingGeometry'&&o.geometry.parameters&&o.geometry.parameters.innerRadius===.8)o.visible=false});
  const col=K.shell({shape:0,r0:2.5,r1:1.3,H:5,add:1,hot:1.2,col:0xff4a10,dust:0xffb040,dustH:.3,hi:0xffd890,bands:6,k:2,rise:3.5,speed:4,band:.42,fil:.4,op:0,near:.75,steep:.9,ro:6});
  const disc=u3Disc(K,UKT.glow(),0xff4a10),cr=u3Disc(K,UKT.cracks(),0xff6a20);
  ukBlast({x:own.x,z:own.z,r:2.6,fire,smoke,embers:emb,n:1.1,c0:0xffb050,c1:0xff3008,s0:0x2a1a14,s1:0x6a5a50,sa:.5});ukWave(own.x,own.z,1,8,.8,0x6a5040,.6);ukGround(own.x,own.z,.5,7,.45,0xff8040,.9,UKT.ring(),true);fxDecal(own.x,own.z,4.5,UKT.scorch(),0x140804,.7,rnd(0,TAU),5);
  ukGlow(own.x,own.z,3,0xff5a10,.8,1.6,UKT.cracks());if(ukNear(own.x,own.z))shake(.25);
  UKS.boom(1.2,75,28,1.3);UKS.tone(180,60,1,.08,'sawtooth');UKS.crackle(1,.14);UKS.burst(300,1800,.8,.2,'bandpass',.9);
  const snd=UKS.loop([{type:'bandpass',f:320,q:.7,g:.045},{type:'highpass',f:2600,q:.7,g:.012}]);let lx=own.x,lz=own.z,acc=0,end=null;const e={own,K};
  e.tick=dt=>{K.tick(dt);const t=e.t,gy=gY(own.x,own.z),y0=gy+(own.y||0);
    col.m.position.set(own.x,gy,own.z);col.u.uCenter.value.set(own.x,gy,own.z);col.u.uOp.value=.6*ukSm(t/.08)*(1-ukSm((t-.25)/.6));
    const on=!end&&t<dur&&!own.dead&&!(own===P&&!(own.buff&&own.buff.rage>0));
    if(on){const g=ukSm(t/.3);
      disc.position.set(own.x,gy+.06,own.z);disc.scale.setScalar(2+.18*Math.sin(t*7));disc.material.opacity=.75*g*(.8+.2*Math.sin(t*11));
      cr.position.set(own.x,gy+.07,own.z);cr.scale.setScalar(2.4);cr.rotation.y+=dt*.3;cr.material.opacity=.55*g;
      const n=dt*(ukLow()?28:56);for(let i=0;i<n;i++){const an=rnd(0,TAU),r=rnd(.25,.65);fire.spawn({x:own.x+Math.cos(an)*r,y:y0+rnd(.1,1.8),z:own.z+Math.sin(an)*r,vy:rnd(2,3.6),vx:Math.cos(an)*.5,vz:Math.sin(an)*.5,tile:4,s0:rnd(.6,1.05),s1:.14,a:.9,col:0xffd070,col2:0xff3a08,rot:rnd(-.3,.3),life:rnd(.28,.42),fin:.05,fout:.5,ground:false})}
      if(Math.random()<dt*24)emb.spawn({x:own.x+rnd(-.6,.6),y:y0+rnd(.5,2),z:own.z+rnd(-.6,.6),vy:rnd(1,2.5),vx:rnd(-.6,.6),vz:rnd(-.6,.6),drag:.6,tile:6,s0:.22,s1:.05,a:1,col:0xffe0a0,col2:0xff5010,life:rnd(.7,1.2),ground:false});
      if(Math.random()<dt*3)smoke.spawn({x:own.x+rnd(-.4,.4),y:y0+rnd(1.6,2.2),z:own.z+rnd(-.4,.4),vy:1.4,up:.4,drag:.8,tile:5,s0:.6,s1:1.6,a:.22,col:0x2a1a14,col2:0x5a4a44,life:1.4,ground:false});
      acc+=Math.hypot(own.x-lx,own.z-lz);lx=own.x;lz=own.z;if(acc>1.1){acc=0;fxDecal(own.x,own.z,1.1,UKT.scorch(),0x1a0a04,.6,rnd(0,TAU),2.2);for(let i=0;i<4;i++)fire.spawn({x:own.x+rnd(-.3,.3),y:gy+.15,z:own.z+rnd(-.3,.3),vy:rnd(.8,1.6),tile:4,s0:.35,s1:.1,a:.8,col:0xffc060,col2:0xff3a08,life:rnd(.4,.7),ground:false})}
      if(snd)snd.level(g);if(t<.25)UK.light.ask(e,0,.5*(1-t/.25),0x8a3a20);return true}
    if(!end){end={t};if(snd)snd.stop(.8);for(let i=0;i<22;i++){const an=rnd(0,TAU);smoke.spawn({x:own.x+Math.cos(an)*.4,y:y0+rnd(.3,1.8),z:own.z+Math.sin(an)*.4,vx:Math.cos(an)*1.6,vz:Math.sin(an)*1.6,vy:rnd(.8,1.8),drag:1.2,up:.5,tile:5,s0:.7,s1:1.8,a:.4,col:0x3a2a24,col2:0x7a6a62,life:rnd(1,1.6),ground:false})}UKS.burst(5000,1800,.6,.1,'highpass',.7)}
    disc.material.opacity*=Math.max(0,1-dt*4);cr.material.opacity*=Math.max(0,1-dt*4);return t-end.t<1.8||K.tick(0)>0};
  e.kill=()=>{if(snd)snd.stop(.3);K.kill()};return e}

/* ================= Механік — «Мех „Колос“» =================
   a beam marks the drop point, the Colossus falls out of the sky on thrusters and lands with a blow that cracks the ground and vents steam;
   it smokes from its back, its back pods fire real rockets for the barrage, and when it is destroyed it blows apart into plates and fire */
function u3RocketMesh(){const g=new THREE.Group();g.add(new THREE.Mesh(hmG('u3rkb',()=>new THREE.CylinderGeometry(.09,.09,.62,8).rotateX(Math.PI/2)),hmMat('metal',0x8a8e96)));
  const n=new THREE.Mesh(hmG('u3rkn',()=>new THREE.ConeGeometry(.09,.24,8).rotateX(Math.PI/2).translate(0,0,.43)),hmMat('glow',0xff3020,{ei:1.5}));g.add(n);g.scale.setScalar(1.9);return g}
function u3Colossus(own,aim){const bot=allies.filter(q=>q.kind==='mechbot'&&!q.dead).pop()||null,K=ukKit(),fire=K.field(300,true),smoke=K.field(300,false),deb=K.debris('rock',30,hmMat('stone',0x7a6a58)),
    plates=K.debris('plank',26,hmMat('metal',0x8a7448)),bolts=K.debris('chunk',20,hmMat('glow',0xff8030,{e:0xff6a10,ei:2})),TD=.55;
  let x=bot?bot.x:own.x+(aim?aim.x:0)*4,z=bot?bot.z:own.z+(aim?aim.z:1)*4;
  const beam=K.shell({shape:0,r0:1.6,r1:1.1,H:26,add:1,hot:1.3,col:0xffa040,dust:0xfff0c0,dustH:.15,hi:0xffffff,bands:5,k:2,rise:-4,speed:5,band:.5,fil:.6,op:0,near:.7,steep:.95,ro:6});
  const sig=u3Disc(K,UKT.rune(),0xffa040),ring=u3Disc(K,UKT.ring(),0xffd080);
  UKS.burst(4000,300,.6,.1,'bandpass',2);UKS.tone(900,300,.55,.05,'square');UKS.whoosh(.55,.25,2000,200);
  let landed=false,dead=null,vent=0,ex=0;const e={own,K,bot};e.rk=[];
  e.rocket=(tx,tz,T)=>{if(!bot||bot.dead||!bot.mesh)return;const s=e.rk.length%2?1:-1,p0=hmAt(bot.mesh,s*.95,2.35,.1).clone(),p2=new THREE.Vector3(tx,gY(tx,tz)+.2,tz),p1=new THREE.Vector3((p0.x+tx)/2,Math.max(p0.y,p2.y)+7,(p0.z+tz)/2);
    const m=u3RocketMesh();m.position.copy(p0);K.grp.add(m);e.rk.push({m,p0,p1,p2,T:Math.max(.25,T-.02),age:0,x:tx,z:tz});
    for(let i=0;i<6;i++)smoke.spawn({x:p0.x,y:p0.y,z:p0.z,vx:rnd(-1.5,1.5),vy:rnd(-.5,1.5),vz:rnd(-1.5,1.5),drag:2,tile:5,s0:.4,s1:1.2,a:.4,col:0x8a8a88,col2:0xbab6b0,life:.8,ground:false});
    fire.spawn({x:p0.x,y:p0.y,z:p0.z,tile:2,s0:1,s1:.2,a:1,col:0xfff0c0,col2:0xff8030,life:.12,ground:false});if(e.rk.length%2)UKS.burst(1800,500,.25,.07,'bandpass',1.5)};
  function land(){const y=gY(x,z);ukBlast({x,z,r:3.2,smoke,s0:0x7a6a58,s1:0xb8a890,sa:.55,rise:.6,n:1.2});ukWave(x,z,1,10,.9,0xa89878,.6);fxDecal(x,z,6,UKT.cracks(),0x1a120a,.75,rnd(0,TAU),6);ukGlow(x,z,3,0xffa040,.6,1.6,UKT.cracks());
    for(let i=0;i<30;i++){const an=rnd(0,TAU),sp=rnd(4,11);fire.spawn({x,y:y+.4,z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(2,6),g:12,drag:1,tile:6,s0:.3,s1:.06,a:1,col:0xfff0c0,col2:0xff8030,life:rnd(.4,.8)})}
    for(let i=0;i<14;i++){const an=rnd(0,TAU),sp=rnd(3,8);deb.spawn({x:x+Math.cos(an),y:y+.3,z:z+Math.sin(an),vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(4,8),s:rnd(.4,1),life:rnd(2,3)})}
    UKS.boom(1.3,70,26,1.3);UKS.clang(260,.25);UKS.burst(3000,700,.6,.12,'highpass',.7,.15);if(ukNear(x,z))shake(.35)}
  function blowUp(bx,bz){const y=gY(bx,bz);ukBlast({x:bx,z:bz,r:3,fire,smoke,n:1.2,s0:0x2a2624,s1:0x6a6460,sa:.6});ukWave(bx,bz,1,9,.8,0x6a6460,.5);fxDecal(bx,bz,5,UKT.scorch(),0x0a0806,.75,rnd(0,TAU),6);
    for(let i=0;i<18;i++){const an=rnd(0,TAU),sp=rnd(4,11);plates.spawn({x:bx,y:y+rnd(1,3.5),z:bz,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(5,11),s:rnd(.6,1.3),life:rnd(2.4,3.6)})}
    for(let i=0;i<10;i++){const an=rnd(0,TAU),sp=rnd(3,8);bolts.spawn({x:bx,y:y+2,z:bz,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(5,9),s:rnd(.4,.7),life:rnd(1.6,2.4)})}
    for(let i=0;i<40;i++){const an=rnd(0,TAU),sp=rnd(5,13);fire.spawn({x:bx,y:y+2,z:bz,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(2,8),g:12,drag:1,tile:2,s0:.32,s1:.06,a:1,col:0xfff0b0,col2:0xff6a20,life:rnd(.5,.9)})}
    UKS.boom(1.4,60,22,1.5);UKS.crackle(1.2,.15);UKS.clang(180,.2,.05);if(ukNear(bx,bz))shake(.4)}
  e.tick=dt=>{K.tick(dt);const t=e.t;
    if(bot&&!dead&&!bot.dead&&allies.includes(bot)){x=bot.x;z=bot.z}
    const y=gY(x,z),k=Math.min(1,t/TD),H=24*Math.pow(1-k,2.2);
    beam.m.position.set(x,y,z);beam.u.uCenter.value.set(x,y,z);beam.u.uOp.value=.85*ukSm(t/.08)*(1-ukSm((t-TD)/.4));
    sig.position.set(x,y+.06,z);sig.scale.setScalar(3.4);sig.rotation.y+=dt*2;sig.material.opacity=.8*ukSm(t/.1)*(1-ukSm((t-TD-.2)/.5));
    ring.position.set(x,y+.07,z);ring.scale.setScalar(2.2+1.6*k);ring.material.opacity=.6*(1-k);
    if(t<TD){if(bot&&bot.mesh&&!bot.dead){bot.mesh.position.y+=H;const by=y+H;
        for(let s=-1;s<=1;s+=2){const fx_=x+s*.5;fire.spawn({x:fx_,y:by+.3,z,vy:-rnd(8,12),vx:rnd(-.6,.6),vz:rnd(-.6,.6),tile:u3Tile(),s0:.8,s1:.25,a:1,col:0xfff0c0,col2:0xff6a20,rot:Math.PI+rnd(-.2,.2),life:.18,ground:false})}
        if(Math.random()<.9)smoke.spawn({x:x+rnd(-.6,.6),y:by+rnd(.5,3),z:z+rnd(-.6,.6),vy:rnd(1,3),drag:1,tile:5,s0:.8,s1:2,a:.35,col:0x6a6a68,col2:0xa8a6a2,life:1.2,ground:false});
        if(k>.6&&Math.random()<.8){const an=rnd(0,TAU);smoke.spawn({x:x+Math.cos(an)*.8,y:y+.2,z:z+Math.sin(an)*.8,vx:Math.cos(an)*7,vz:Math.sin(an)*7,drag:2,tile:0,s0:.8,s1:1.8,a:.4,col:0xa89878,life:.8})}}
      return true}
    if(!landed){landed=true;land();vent=1.6}
    if(vent>0&&bot&&bot.mesh&&!bot.dead){vent-=dt;if(Math.random()<.7)for(let s=-1;s<=1;s+=2){const p=hmAt(bot.mesh,s*.7,2.1,-.35);smoke.spawn({x:p.x,y:p.y,z:p.z,vy:rnd(2,3.5),vx:s*rnd(.5,1.2),drag:1,up:.6,tile:0,s0:.4,s1:1.4,a:.5,col:0xe8e8ea,col2:0xbcbcc0,life:.9,ground:false})}}
    for(let i=e.rk.length-1;i>=0;i--){const r=e.rk[i];r.age+=dt;const q=Math.min(1,r.age/r.T),a=1-q;U3V.set(a*a*r.p0.x+2*a*q*r.p1.x+q*q*r.p2.x,a*a*r.p0.y+2*a*q*r.p1.y+q*q*r.p2.y,a*a*r.p0.z+2*a*q*r.p1.z+q*q*r.p2.z);r.m.lookAt(U3V);r.m.position.copy(U3V);
      for(let j=0;j<2;j++)smoke.spawn({x:U3V.x,y:U3V.y,z:U3V.z,vx:rnd(-.4,.4),vy:rnd(-.2,.5),vz:rnd(-.4,.4),drag:1,tile:5,s0:.5,s1:1.7,a:.5,col:0x8a8a88,col2:0xd0ccc6,life:1.1,ground:false});fire.spawn({x:U3V.x,y:U3V.y,z:U3V.z,tile:2,s0:1.1,s1:.2,a:1,col:0xfff0c0,col2:0xff7a20,life:.12,ground:false});fire.spawn({x:U3V.x,y:U3V.y,z:U3V.z,tile:4,s0:.8,s1:.2,a:.9,col:0xffd080,col2:0xff4a10,rot:rnd(0,TAU),life:.1,ground:false});
      if(q>=1){K.grp.remove(r.m);e.rk.splice(i,1);const gy=gY(r.x,r.z);ukBlast({x:r.x,z:r.z,r:1.5,fire,smoke,n:.45,c0:0xfff0b0,c1:0xff4a10,s0:0x3a3430,s1:0x8a847c,sa:.5});fxDecal(r.x,r.z,1.8,UKT.scorch(),0x140c08,.6,rnd(0,TAU),3);
        for(let j=0;j<3;j++)deb.spawn({x:r.x,y:gy+.3,z:r.z,vx:rnd(-4,4),vz:rnd(-4,4),vy:rnd(4,7),s:rnd(.3,.6),life:1.6});UKS.boom(.35,90,40,.6)}}
    if(bot&&!dead){if(bot.dead||!allies.includes(bot)){dead={t};blowUp(x,z)}
      else if(bot.mesh&&(ex-=dt)<=0){ex=.14;const p=hmAt(bot.mesh,0,2.3,-.75);smoke.spawn({x:p.x,y:p.y,z:p.z,vy:rnd(1,1.8),vx:rnd(-.3,.3),vz:rnd(-.3,.3),drag:.8,up:.4,tile:5,s0:.35,s1:1.1,a:.3,col:0x3a3836,col2:0x6a6866,life:1.1,ground:false})}
      if(!dead)return true}
    return (dead?t-dead.t<2.5:t<2.5)||K.tick(0)>0||e.rk.length>0};
  e.kill=()=>K.kill();return e}
const u3Tile=()=>Math.random()<.5?2:4;
{const _tf=teleFxP;teleFxP=function(x,z,r,T,col){const res=_tf(x,z,r,T,col);try{if(col===0xffa040&&r===1.6){let best=null,bd=1e9;for(const e of UK.fx){if(e.rocket&&e.bot&&!e.bot.dead){const d=Math.hypot(e.bot.x-x,e.bot.z-z);if(d<bd){bd=d;best=e}}}if(best)best.rocket(x,z,T)}}catch(err){}return res}}

/* ================= Вампір — «Володар ночі» =================
   night falls with a blood tint, a swarm of bats tears out of his cloak and a few stay circling him, the wings beat and glow at the edges,
   blood mist trails behind him and a crimson sigil burns under his feet; at dawn the bats scatter and the mist blows away */
function u3Night(own){const K=ukKit(),mist=K.field(240,false),glow=K.field(220,true),dur=(own.buff&&own.buff.night)||8;
  const pool=u3Disc(K,UKT.glow(),0x2a0208,false,3),sig=u3Disc(K,UKT.rune(),0xd01828);
  const bats=[],nb=ukLow()?10:18,stay=ukLow()?5:8;for(let i=0;i<nb;i++){const b=batMesh();b.scale.setScalar(rnd(1.1,1.6));scene.add(b);bats.push({b,ph:rnd(0,TAU),r:rnd(1.6,2.8),h:rnd(1.1,2.6),w:rnd(1.8,2.8)*(Math.random()<.5?1:-1),stay:i<stay,out:rnd(5,10),up:rnd(2,5),fl:rnd(30,44),s:b.scale.x})}
  const wg=[];if(own.vwings)own.vwings.forEach(o=>{const src=o.w&&o.w.children[0];if(!src)return;const m=new THREE.Mesh(src.geometry,new THREE.MeshBasicMaterial({color:0xff2034,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.scale.set(1.1,1.12,1);m.position.z=-.01;o.w.add(m);wg.push(m)});
  ukBlast({x:own.x,z:own.z,r:2.2,smoke:mist,s0:0x2a0408,s1:0x6a0a1a,sa:.34,n:.5});ukGround(own.x,own.z,.5,7,.5,0xff2030,.8,UKT.ring(),true);ukWave(own.x,own.z,1,7,.7,0x3a0a10,.5);
  UKS.burst(200,2000,.8,.2,'bandpass',.9);UKS.tone(120,55,1.2,.08,'sawtooth');for(let i=0;i<7;i++)UKS.tone(rnd(3500,5200),rnd(4500,6800),.06,.025,'square',rnd(0,.6));
  const snd=UKS.loop([{type:'lowpass',f:260,q:.9,g:.05},{type:'bandpass',f:900,q:6,g:.01}],{f:55,g:.04});let end=null,pl=0;const e={own,K,night:1};
  /* the aura's bites: blood bursts from each victim and flows back to him; the aura's pulse is a crimson ring */
  e.bite=m=>{if(end)return;const y=gY(m.x,m.z)+1;mist.spawn({x:m.x,y,z:m.z,vy:.6,drag:1,tile:5,s0:.5,s1:1.3,a:.4,col:0x4a0610,col2:0x7a0a18,life:.7,ground:false});
    for(let i=0;i<4;i++)glow.spawn({x:m.x+rnd(-.2,.2),y:y+rnd(-.2,.3),z:m.z+rnd(-.2,.2),vx:rnd(-2,2),vy:rnd(1,3),vz:rnd(-2,2),home:own,hy:1.3,hs:9,hk:2.5,tile:2,s0:.26,s1:.08,a:1,col:0xff3040,col2:0x900818,life:1.2,ground:false});ukMob(m,.12,0,0)};
  e.pulse=()=>{if(end)return;ukGround(own.x,own.z,.8,6.2,.5,0xff2030,.55,UKT.ring(),true);pl=1};
  e.tick=dt=>{K.tick(dt);const t=e.t,gy=gY(own.x,own.z),y0=gy+(own.y||0),on=!end&&t<dur&&!own.dead&&!(own===P&&!own.vwings);
    const face=own.mesh?own.mesh.rotation.y:0,bx=-Math.sin(face),bz=-Math.cos(face);
    if(on){const g=ukSm(t/.4);
      pool.position.set(own.x,gy+.05,own.z);pool.scale.setScalar(2.4);pool.material.opacity=.55*g;
      sig.position.set(own.x,gy+.06,own.z);sig.scale.setScalar(2.2+.1*Math.sin(t*3));sig.rotation.y-=dt*.5;sig.material.opacity=.6*g*(.85+.15*Math.sin(t*5));
      if(own.vwings)own.vwings.forEach(o=>{if(o.w)o.w.rotation.y=-o.s*(.05+.38*(.5+.5*Math.sin(t*2.6)))});wg.forEach(m=>m.material.opacity=.32*g*(.8+.2*Math.sin(t*6)));
      if(Math.random()<dt*12)mist.spawn({x:own.x+bx*.5+rnd(-.3,.3),y:y0+rnd(.9,1.8),z:own.z+bz*.5+rnd(-.3,.3),vx:bx*rnd(.3,.8),vz:bz*rnd(.3,.8),vy:rnd(-.2,.3),drag:.8,tile:5,s0:.6,s1:1.7,a:.32,col:0x2a0408,col2:0x5a0a14,life:rnd(1,1.5),ground:false});
      if(Math.random()<dt*14){const an=rnd(0,TAU),r=rnd(.5,2.5);glow.spawn({x:own.x+Math.cos(an)*r,y:gy+rnd(.1,.5),z:own.z+Math.sin(an)*r,vy:rnd(.8,1.8),drag:.4,tile:2,s0:.22,s1:.05,a:1,col:0xff3040,col2:0x800818,life:rnd(.7,1.2),ground:false})}
      pl=Math.max(0,pl-dt*4);sig.material.opacity+=.35*pl;
      UK.light.ask(e,.26*g,t<.2?.4*(1-t/.2):0,0x5a1424);if(snd)snd.level(g)}
    else if(!end){end={t};if(snd)snd.stop(1);wg.forEach(m=>{if(m.parent)m.parent.remove(m);m.material.dispose()});wg.length=0;ukBlast({x:own.x,z:own.z,r:2,smoke:mist,s0:0x2a0408,s1:0x6a0a1a,sa:.4,n:.6});UKS.burst(1800,300,.7,.12,'bandpass',.9);for(let i=0;i<5;i++)UKS.tone(rnd(3800,5200),rnd(5000,6800),.05,.02,'square',rnd(0,.4))}
    /* bats: burst out, the circling ones stay for the night, all scatter at the end */
    for(let i=bats.length-1;i>=0;i--){const B=bats[i],b=B.b;let px,py,pz,sc=B.s;
      if(B.stay&&!end){const k=ukSm(t/.6),an=B.ph+t*B.w,r=B.r*k;px=own.x+Math.cos(an)*r;pz=own.z+Math.sin(an)*r;py=y0+.6+(B.h-.6)*k+Math.sin(t*3+B.ph)*.25;b.rotation.y=Math.atan2(-Math.sin(an)*Math.sign(B.w),Math.cos(an)*Math.sign(B.w))}
      else{const t0=B.stay?end.t:0,k=Math.min(1,(t-t0)/.9);if(k>=1){scene.remove(b);bats.splice(i,1);continue}const r=B.stay?B.r+B.out*k:B.out*ukSm(k),an=B.ph+(B.stay?(end.t*B.w):k*B.w*.6);px=own.x+Math.cos(an)*r;pz=own.z+Math.sin(an)*r;py=y0+1+B.up*k;sc=B.s*(1-k*.7);b.rotation.y=Math.atan2(Math.cos(an),Math.sin(an))}
      b.position.set(px,py,pz);b.scale.setScalar(sc);const f=Math.sin(t*B.fl+B.ph)*.9;if(b.children[1])b.children[1].rotation.z=f;if(b.children[2])b.children[2].rotation.z=-f}
    if(end){pool.material.opacity*=Math.max(0,1-dt*3);sig.material.opacity*=Math.max(0,1-dt*3);UK.light.ask(e,.26*Math.max(0,1-(t-end.t)/.8),0,0x5a1424);return t-end.t<1.2||bats.length>0||K.tick(0)>0}
    return true};
  e.kill=()=>{if(snd)snd.stop(.3);bats.forEach(B=>scene.remove(B.b));bats.length=0;wg.forEach(m=>{if(m.parent)m.parent.remove(m);m.material.dispose()});K.kill()};return e}

UK.mute((k,o,m)=>{if(k==='hit'&&o&&o.col==='#ff6070'&&o.heal===.4&&m){const e=UK.fx.find(q=>q.night&&q.own&&Math.hypot(q.own.x-m.x,q.own.z-m.z)<7.5);if(e){e.bite(m);return true}}return false});
{const _rf=ringFx;ringFx=function(x,z,r,col,life){if(col===0xc01020&&r===6&&life===.4){const e=UK.fx.find(q=>q.night&&q.own&&Math.hypot(q.own.x-x,q.own.z-z)<.6);if(e){e.pulse();return}}return _rf.apply(this,arguments)}}

/* ================= Перевертень — «Перевтілення» =================
   a whirl of dark fur and dust wraps him, gold light leaks out of it, the ground is torn with claw marks; the eyes flare as the beast stands up;
   in the form his eyes leave short gold streaks, his breath steams, his paws kick up dust; when he turns back the fur falls away in smoke */
function u3Beast(own){const K=ukKit(),dust=K.field(240,false),glow=K.field(180,true),fur=K.debris('feather',36,hmMat('dark',0x2a2420)),deb=K.debris('rock',16,hmMat('stone',0x7a6a58)),dur=(own.formT||12)+.2;
  const vx_=K.shell({shape:0,r0:2.2,r1:1.1,H:3.4,col:0x2a2420,dust:0x3a3028,dustH:.5,hi:0x8a7a62,bands:5,k:2,rise:2,speed:6,band:.42,soft:.2,op:0,near:.5,steep:.3,lit:0,ro:5});
  const vg=K.shell({shape:0,r0:1.6,r1:.8,H:2.6,add:1,hot:1,col:0xffb030,hi:0xfff0c0,bands:4,k:3,rise:3,speed:7,band:.62,soft:.1,op:0,near:.6,steep:.6,ro:6});
  const x0=own.x,z0=own.z,g0=gY(x0,z0);for(let i=0;i<4;i++){const an=i/4*TAU+rnd(-.3,.3);fxDecal(x0+Math.sin(an)*1.6,z0+Math.cos(an)*1.6,1.8,UKT.claw(),0x140c08,.75,an,6)}
  fxDecal(x0,z0,4,UKT.cracks(),0x1a120a,.7,rnd(0,TAU),6);ukWave(x0,z0,1,8,.9,0xa89878,.6);ukGround(x0,z0,.5,6,.5,0xffc040,.7,UKT.rays(),true);
  for(let i=0;i<10;i++){const an=rnd(0,TAU),sp=rnd(3,7);deb.spawn({x:x0+Math.cos(an),y:g0+.2,z:z0+Math.sin(an),vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(3,6),s:rnd(.3,.7),life:rnd(1.6,2.4)})}
  UKS.tone(160,60,1.1,.09,'sawtooth');UKS.burst(600,90,1,.26,'lowpass',.9);UKS.crackle(.6,.1);UKS.boom(.8,70,30,1.1,.1);
  let end=null,breath=1,flare=0,lx=own.x,lz=own.z,acc=0;const e={own,K};
  const eyes=s=>{const u=own.mesh&&own.mesh.userData,h=u&&u.head;if(!h)return null;return hmAt(h,s*.1,.07,.3)};
  e.tick=dt=>{K.tick(dt);const t=e.t,gy=gY(own.x,own.z),y0=gy+(own.y||0),on=!end&&t<dur&&!own.dead&&!(own===P&&!own.form);
    const w=t<.9?ukSm(t/.1)*(1-ukSm((t-.55)/.35)):0;[vx_,vg].forEach((s,i)=>{s.m.position.set(own.x,gy,own.z);s.u.uCenter.value.set(own.x,gy,own.z);s.u.uPh.value+=dt*(i?7:5);s.u.uOp.value=(i?.5:.9)*w});
    if(t<.8){if(Math.random()<dt*50){const an=rnd(0,TAU),r=rnd(.6,1.8);fur.spawn({x:own.x+Math.cos(an)*r,y:gy+rnd(.2,2.4),z:own.z+Math.sin(an)*r,vy:rnd(1,3),g:2,s:rnd(.6,1.1),life:rnd(.8,1.3),ground:false,orb:{x:own.x,z:own.z,w:4,pull:-2,k:4}})}
      if(Math.random()<dt*30){const an=rnd(0,TAU);dust.spawn({x:own.x+Math.cos(an)*1.4,y:gy+.3,z:own.z+Math.sin(an)*1.4,orb:{x:own.x,z:own.z,w:3,k:3},up:.8,tile:0,s0:.8,s1:1.8,a:.35,col:0x8a7a62,life:.9})}}
    if(!flare&&t>.42){flare=1;for(let s=-1;s<=1;s+=2){const p=eyes(s);if(p)for(let i=0;i<3;i++)glow.spawn({x:p.x,y:p.y,z:p.z,tile:i?6:2,s0:i?1.4:1,s1:.1,a:1,col:0xfff0b0,col2:0xffb020,life:.5,ground:false})}UK.light.ask(e,0,.35,0x8a6a30);UKS.tone(1200,600,.25,.03,'triangle')}
    if(on){if(t>.6){for(let s=-1;s<=1;s+=2){const p=eyes(s);if(p)glow.spawn({x:p.x,y:p.y,z:p.z,tile:2,s0:.22,s1:.05,a:.9,col:0xffe080,col2:0xffa020,life:.16,ground:false})}
        if((breath-=dt)<=0){breath=rnd(1.2,1.8);const u=own.mesh&&own.mesh.userData,h=u&&u.head;if(h){const p=hmAt(h,0,-.02,.5),f=own.mesh.rotation.y;for(let i=0;i<5;i++)dust.spawn({x:p.x,y:p.y,z:p.z,vx:Math.sin(f)*rnd(1,2)+rnd(-.3,.3),vz:Math.cos(f)*rnd(1,2)+rnd(-.3,.3),vy:rnd(-.1,.4),drag:2,up:.3,tile:0,s0:.2,s1:.7,a:.3,col:0xe8ecf0,life:rnd(.6,.9),ground:false})}}
        acc+=Math.hypot(own.x-lx,own.z-lz);lx=own.x;lz=own.z;if(acc>.9){acc=0;dust.spawn({x:own.x+rnd(-.4,.4),y:gy+.15,z:own.z+rnd(-.4,.4),vy:rnd(.4,1),drag:1.5,tile:0,s0:.5,s1:1.3,a:.35,col:0x8a7a62,life:.7})}}
      return true}
    if(!end){end={t};for(let i=0;i<20;i++){const an=rnd(0,TAU);dust.spawn({x:own.x+Math.cos(an)*.5,y:y0+rnd(.3,1.8),z:own.z+Math.sin(an)*.5,vx:Math.cos(an)*1.8,vz:Math.sin(an)*1.8,vy:rnd(.5,1.5),drag:1.2,up:.4,tile:5,s0:.6,s1:1.6,a:.4,col:0x2a2420,col2:0x5c4c3c,life:rnd(.9,1.4),ground:false})}
      for(let i=0;i<18;i++){const an=rnd(0,TAU),sp=rnd(1,3);fur.spawn({x:own.x,y:y0+rnd(.6,1.8),z:own.z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(1,2.5),g:3,s:rnd(.6,1),life:rnd(1.2,1.8)})}UKS.burst(700,150,.6,.12,'lowpass',.8)}
    return t-end.t<1.8||K.tick(0)>0};
  e.kill=()=>K.kill();return e}

/* ---- casts ---- */
UK.cast.sword2=(i,own)=>{if(i===3&&own.ch&&own.ch.type==='giant')UK.run(u3Giant(own,own.ch))};
UK.cast.exile=(i,own)=>{if(i===3)UK.run(u3Rage(own))};
UK.cast.mech=(i,own,L,aim)=>{if(i===3)UK.run(u3Colossus(own,aim))};
UK.cast.vamp=(i,own)=>{if(i===3)UK.run(u3Night(own))};
UK.cast.wolf=(i,own)=>{if(i===3&&own.form)UK.run(u3Beast(own))};
['exile','mech','vamp','wolf'].forEach(c=>UK.castPre[c]=i=>i===3);
