/* ult2.js — remastered ultimates: Некромант «Кістяний дракон», Громовержець «Гнів Олімпу», Геомант «Падіння гори», Маг матерії «Сингулярність».
   Built on ultkit.js. Visual only: summons, timers, damage, pulls and areas stay as they were. */
const U2V=new THREE.Vector3();
const u2Ring=(K,map,col)=>{const m=new THREE.Mesh(hmG('uk_gq',()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map,color:col,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.renderOrder=4;K.grp.add(m);return m};

/* ================= Некромант — «Кістяний дракон» =================
   summoning: a whirlpool of dark violet opens, a column of soul fire (green at the root, violet above) bursts up, bones erupt and rain down, souls spiral up;
   while it lives: necrotic mist trails from its body, souls circle it, every breath is a cone of violet fire tongues and smoke that scorches the ground;
   when it falls: souls fly free and dust settles over the bones */
function u2Dragon(own,aim){const a=allies.filter(q=>q.kind==='dragon'&&!q.dead).pop()||null,K=ukKit(),x=a?a.x:own.x+(aim?aim.x:0)*4,z=a?a.z:own.z+(aim?aim.z:1)*4,gy=gY(x,z);
  const fire=K.field(260,true),smoke=K.field(220,false),souls=K.field(140,true),bones=K.debris('bone',28,hmMat('bone',0xe2dac4));
  const pool=K.shell({shape:0,r0:4.6,r1:1.1,H:.55,col:0x2a0a3a,dust:0x14061e,dustH:.5,hi:0x9a50ff,bands:3,k:2,rise:.5,speed:3,band:.36,twist:3,op:0,near:.9,steep:0,ro:4});
  const col=K.shell({shape:0,r0:2.2,r1:1.1,H:6,add:1,hot:1.4,col:0x9a50ff,dust:0x50ff90,dustH:.25,hi:0xffffff,bands:6,k:2,rise:3,speed:3,band:.45,fil:.5,op:0,near:.6,steep:1,ro:6});
  [pool,col].forEach(s=>{s.m.position.set(x,gy,z);s.u.uCenter.value.set(x,gy,z)});
  for(let i=0;i<28;i++){const an=rnd(0,TAU),sp=rnd(2,6);bones.spawn({x:x+Math.cos(an)*.8,y:gy+.4,z:z+Math.sin(an)*.8,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(6,12),s:rnd(.8,1.6),life:rnd(2.6,3.6)})}
  ukBlast({x,z,r:3.2,smoke,s0:0x2a1838,s1:0x5a4a6a,sa:.5,n:.8});fxDecal(x,z,7,UKT.rune(),0x3a1050,.6,rnd(0,TAU),6);ukGlow(x,z,3.4,0x9a50ff,.8,2.6,UKT.cracks());ukWave(x,z,.8,7,.8,0x5a4a6a,.55);
  UKS.boom(1,70,25,1.4);UKS.crackle(.9,.13);UKS.whoosh(1,.2,150,800);UKS.tone(300,90,1.2,.05,'sawtooth');
  const snd=UKS.loop([{type:'lowpass',f:380,q:.8,g:.05},{type:'bandpass',f:1400,q:5,g:.015}]);let br=0,gone=null;const e={own,K};
  e.tick=dt=>{K.tick(dt);const t=e.t,alive=!!a&&!a.dead&&allies.includes(a);
    pool.u.uPh.value+=dt*3;pool.u.uOp.value=.85*ukSm(t/.25)*(1-ukSm((t-1.8)/.8));col.u.uOp.value=1.1*ukSm(t/.15)*(1-ukSm((t-.7)/1));
    if(t<1.6&&Math.random()<dt*50){const an=rnd(0,TAU),r=rnd(.5,3.5);souls.spawn({x:x+Math.cos(an)*r,y:gy+.3,z:z+Math.sin(an)*r,up:3,vy:rnd(2,5),orb:{x,z,w:2,k:2},tile:2,s0:.3,s1:.1,a:1,col:Math.random()<.5?0x60ff9a:0xb070ff,col2:0xffffff,life:rnd(1,1.6),ground:false})}
    if(t<1.5)UK.light.ask(e,.2*(1-ukSm((t-.8)/.7)),t<.15?.6:0,0x6a4a8a);
    if(alive){const ax=a.x,az=a.z,ay=gY(ax,az);if(Math.random()<dt*6)smoke.spawn({x:ax+rnd(-1.2,1.2),y:ay+rnd(1.5,3.2),z:az+rnd(-1.2,1.2),up:.6,vx:rnd(-.4,.4),vz:rnd(-.4,.4),drag:.6,tile:5,s0:1,s1:2.4,a:.22,col:0x2a1838,col2:0x4a3a5a,life:1.8,ground:false});
      if(Math.random()<dt*9){const an=rnd(0,TAU);souls.spawn({x:ax+Math.cos(an)*2.4,y:ay+rnd(1.6,3.6),z:az+Math.sin(an)*2.4,orb:{x:ax,z:az,w:1.8,k:4},tile:2,s0:.22,s1:.1,a:.9,col:0x70ffa8,col2:0xb070ff,life:1.4,ground:false})}
      if(a.breath>0&&a.bdir){const u=a.mesh.userData;if(u.mouth)u.mouth.getWorldPosition(U2V);else U2V.set(ax,ay+3,az);const dir=Math.atan2(a.bdir.x,a.bdir.z);
        if(!br){br=1;UKS.burst(500,140,.75,.22,'lowpass',.8);UKS.crackle(.5,.08);for(let q=0;q<2;q++){const D=rnd(3,6.5),an=dir+rnd(-.35,.35);fxDecal(ax+Math.sin(an)*D,az+Math.cos(an)*D,rnd(2,3),UKT.scorch(),0x2a0838,.7,rnd(0,TAU),2.6)}ukGlow(ax+a.bdir.x*4.5,az+a.bdir.z*4.5,3,0xa050ff,.6,.9)}
        for(let q=0;q<12;q++){const D=rnd(1.5,7.5),an=dir+rnd(-.6,.6),tx=ax+Math.sin(an)*D,tz=az+Math.cos(an)*D,ft=rnd(.3,.45);fire.spawn({x:U2V.x,y:U2V.y,z:U2V.z,vx:(tx-U2V.x)/ft,vz:(tz-U2V.z)/ft,vy:(gY(tx,tz)+.6-U2V.y)/ft,drag:.6,tile:q%3?4:2,s0:rnd(.5,.9),s1:rnd(1.6,2.6),a:.9,col:q%2?0xff80f0:0xc050ff,col2:0x3a0850,rot:rnd(-.5,.5),life:ft+.15,fin:.04,fout:.5,ground:false})}
        if(Math.random()<.5)smoke.spawn({x:ax+a.bdir.x*rnd(2,6),y:ay+.6,z:az+a.bdir.z*rnd(2,6),up:1.2,drag:.8,tile:5,s0:1.2,s1:2.8,a:.35,col:0x2a1030,col2:0x5a4a60,life:1.4,ground:false});UK.light.ask(e,0,.25,0x8a5ab0)}
      else br=0;if(snd)snd.level(ukSm(t/.5));return true}
    if(!a){if(snd){if(t>2)snd.stop(1);else snd.level(ukSm(t/.5))}return t<2.6||K.tick(0)>0}
    if(!gone){gone={t};if(snd)snd.stop(1);const ax=a.x,az=a.z,ay=gY(ax,az);for(let i=0;i<46;i++){const an=rnd(0,TAU);souls.spawn({x:ax+Math.cos(an)*rnd(0,2),y:ay+rnd(.5,3),z:az+Math.sin(an)*rnd(0,2),up:3.5,vy:rnd(2,5),vx:Math.cos(an)*2,vz:Math.sin(an)*2,tile:2,s0:.32,s1:.08,a:1,col:Math.random()<.5?0x60ff9a:0xb070ff,col2:0xffffff,life:rnd(1.2,2),ground:false})}
      ukBlast({x:ax,z:az,r:3,smoke,s0:0x6a5a50,s1:0xa8987c,sa:.45,rise:.6,n:.8});UKS.tone(220,55,1.1,.07,'sawtooth');UKS.crackle(.8,.12)}
    return t-gone.t<2.5||K.tick(0)>0};
  e.kill=()=>{if(snd)snd.stop(.3);K.kill()};return e}
UK.mute((k,o)=>k==='hit'&&o&&o.col==='#d080ff'&&o.ally);

/* ================= Громовержець — «Гнів Олімпу» =================
   he raises his arms: the day darkens to a blue storm light, static crawls over the ground, arcs climb from the earth into his hands;
   every bolt hits with a white flash, rays and a rim of light, glowing blue cracks, crawling arcs, sparks and smoke, and its own thunder;
   the storm that follows brings rain streaks and sheet lightning */
function u2Olympus(own){const K=ukKit(),dur=hasAug('zeus_v')?6.3:4.8;UK.zv=(UK.zv||0)+1;
  const sparks=K.field(300,true),smoke=K.field(160,false),rain=K.field(ukLow()?70:190,true);
  const aura=K.shell({shape:0,r0:1.3,r1:.8,H:2.8,add:1,hot:1,col:0x9ad8ff,hi:0xffffff,bands:6,k:2,rise:2,speed:5,band:.62,soft:.1,fil:1,op:0,near:.7,steep:.4,ro:6});
  const snd=UKS.loop([{type:'bandpass',f:420,q:.6,g:.07},{type:'highpass',f:3200,q:.7,g:.02}],{f:48,g:.06});UKS.burst(200,4200,1,.14,'bandpass',.9);UKS.boom(.7,70,30,1.4,.05);
  let arcT=0,fin=null;const e={own,K};e.thunder=0;
  e.bolt=(x,z)=>{const gy=gY(x,z);ukGround(x,z,.3,3.4,.28,0xd8f0ff,.9,UKT.rays(),true);ukGlow(x,z,2.6,0x7ac8ff,.85,1.6,UKT.cracks(),k=>Math.min(1,k/.04)*Math.pow(1-k,1.6));
    fxDecal(x,z,3,UKT.scorch(),0x0a0c14,.6,rnd(0,TAU),4);
    for(let i=0;i<18;i++){const an=rnd(0,TAU),sp=rnd(3,9);sparks.spawn({x,y:gy+.3,z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(2,6),g:12,drag:1.5,tile:i%3?2:6,s0:.3,s1:.06,a:1,col:0xffffff,col2:0x5ab8ff,life:rnd(.3,.6)})}
    for(let i=0;i<6;i++){const an=rnd(0,TAU);smoke.spawn({x:x+Math.cos(an)*.4,y:gy+.4,z:z+Math.sin(an)*.4,vx:Math.cos(an)*1.5,vz:Math.sin(an)*1.5,up:1,drag:1,tile:5,s0:.8,s1:2,a:.35,col:0x3a3a44,col2:0x7a7a88,life:1.2,ground:false})}
    if(AFX.live<AFX.max-6)for(let i=0;i<3;i++){const an=rnd(0,TAU),L=rnd(1.5,3.2);afxBolt(x,gy+.15,z,x+Math.cos(an)*L,gy+.1,z+Math.sin(an)*L,0xbfe8ff,.16,.08,.5)}
    if(e.thunder<3){e.thunder++;UKS.burst(3600,260,.28,.2,'bandpass',.7);UKS.boom(.45,85,28,1.1,rnd(.05,.18))}
    e.fl=1};
  e.tick=dt=>{K.tick(dt);const t=e.t,gy=gY(own.x,own.z),on=t<dur;e.thunder=Math.max(0,e.thunder-dt*12);e.fl=Math.max(0,(e.fl||0)-dt*5);
    const g=on?ukSm(t/.4):Math.max(0,1-(t-dur)/1);
    /* the charge in his raised hands */
    const ch=t<1.1?ukSm(t/.2)*(1-ukSm((t-.8)/.3)):0;aura.m.position.set(own.x,gy+(own.y||0),own.z);aura.u.uCenter.value.set(own.x,gy,own.z);aura.u.uOp.value=.6*ch+.18*g*(t>1.1?1:0);
    if(t<.9)ukPose(own,ukSm(t/.25)*(1-ukSm((t-.65)/.25)),{armL:[PZ.armsUp.aLx,null,PZ.armsUp.aLz],armR:[PZ.armsUp.aRx,null,PZ.armsUp.aRz],elbowL:[-.2],elbowR:[-.2],spine:[-.14],neck:[-.3]});
    arcT-=dt;if(ch>.2&&arcT<=0&&AFX.live<AFX.max-4){arcT=.07;const an=rnd(0,TAU),r=rnd(1.5,3.5),u=own.mesh&&own.mesh.userData,h=u&&(u.handR||u.handL);if(h)h.getWorldPosition(U2V);else U2V.set(own.x,gy+2.4,own.z);
      afxBolt(own.x+Math.cos(an)*r,gy+.1,own.z+Math.sin(an)*r,U2V.x,U2V.y,U2V.z,0xd8f2ff,.1,.09,.6)}
    if(on&&Math.random()<dt*40*g){const an=rnd(0,TAU),r=rnd(1,9);sparks.spawn({x:own.x+Math.cos(an)*r,y:gY(own.x+Math.cos(an)*r,own.z+Math.sin(an)*r)+.08,z:own.z+Math.sin(an)*r,vx:rnd(-3,3),vz:rnd(-3,3),tile:6,s0:.25,s1:.05,a:.9,col:0xd8f0ff,col2:0x5ab8ff,life:.18})}
    /* the storm: rain and sheet lightning */
    if(t>.6&&on){const n=dt*(ukLow()?70:180)*g;for(let i=0;i<n;i++){const an=rnd(0,TAU),r=Math.sqrt(Math.random())*14,x=own.x+Math.cos(an)*r,z=own.z+Math.sin(an)*r;rain.spawn({x,y:gY(x,z)+rnd(7,11),z,vy:-22,vx:-2,tile:7,rot:Math.PI/2+.1,s0:1.1,s1:1.1,a:.32,col:0xc8dcff,life:.5,fin:.05,fout:.1,ground:false})}
      if(Math.random()<dt*.9)e.fl=Math.max(e.fl,.6)}
    UK.light.ask(e,.32*g,e.fl,0x5a6a96);if(snd)snd.level(g);if(!on&&!fin){fin=1;if(snd)snd.stop(1.2);UKS.boom(.4,60,25,1.6)}
    return on||t<dur+1.2||K.tick(0)>0};
  e.kill=()=>{UK.zv=Math.max(0,(UK.zv||1)-1);if(snd)snd.stop(.3);K.kill()};return e}
{const _sb=skyBolt;skyBolt=function(x,z,col){const r=_sb(x,z,col);try{if(UK.zv>0){const e=UK.fx.find(q=>q.bolt);if(e)e.bolt(x,z)}}catch(err){}return r}}
UK.mute((k,o)=>k==='hit'&&o&&o.col==='#bfe6ff'&&UK.zv>0);

/* ================= Геомант — «Падіння гори» =================
   the ground under the mark trembles: dust rises, pebbles hop, cracks start to glow; a jagged burning rock falls out of the sky with fire and smoke behind it;
   the strike: a cloud of dust and fire rolling out, a dust ring, boulders and glowing chunks thrown wide, cracks of molten light, the light of the impact */
function u2RockGeo(){return hmG('uk_bigrock',()=>{const g=new THREE.IcosahedronGeometry(2.5,1),p=g.attributes.position,r=hmRnd(31),seen=new Map();for(let i=0;i<p.count;i++){const k=p.getX(i).toFixed(2)+p.getY(i).toFixed(2)+p.getZ(i).toFixed(2);let f=seen.get(k);if(f==null){f=.78+r()*.4;seen.set(k,f)}p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*.9,p.getZ(i)*f)}g.computeVertexNormals();return g})}
function u2Mountain(own,rocks){const K=ukKit(),fire=K.field(300,true),dust=K.field(320,false),deb=K.debris('rock',60,hmMat('stone',0x7a6a58)),chunks=K.debris('chunk',20,hmMat('glow',0xff7a20,{e:0xff6a10,ei:2}));
  const mat=hmMat('stone',0x3a3029,{e:0x4a1204,ei:.55});const R_=rocks.map(o=>{const m=new THREE.Mesh(u2RockGeo(),mat);K.grp.add(m);
    const heat=[1,-1].map(sg=>K.shell({shape:1,r0:2.75,H:2.4*sg,add:1,fres:1,hot:1.1,col:0xff6a1a,hi:0xffd090,bands:4,k:1,rise:3,speed:4,band:.3,op:0,near:1,steep:0,ro:7,seg:28,rings:10}));
    return Object.assign({m,heat,gy:gY(o.x,o.z),done:false,trem:0},o)});
  const e={own,K};UKS.burst(80,40,1.4,.18,'lowpass',.7);
  e.muteNow=dt=>R_.some(o=>!o.done&&e.t+dt>=o.T-1e-4&&!(o.muted)&&(o.muted=true));
  e.tick=dt=>{K.tick(dt);let busy=false;
    for(const o of R_){const {x,z,gy,R,T}=o;if(!o.done){busy=true;const k=Math.min(1,e.t/T);
        o.m.position.set(x,gy+(1-k)*26+1.5,z);o.m.rotation.x+=dt*2.2;o.m.rotation.z+=dt*1.4;o.heat.forEach(h=>{h.m.position.copy(o.m.position);h.u.uCenter.value.copy(o.m.position);h.u.uOp.value=.42*ukSm(k*3)});
        for(let i=0;i<4;i++)fire.spawn({x:o.m.position.x+rnd(-1.4,1.4),y:o.m.position.y+rnd(.4,2),z:o.m.position.z+rnd(-1.4,1.4),vy:rnd(3,6),tile:i%2?4:2,s0:rnd(1,1.8),s1:.3,a:.85,col:0xffc070,col2:0xff3a10,rot:Math.PI+rnd(-.3,.3),life:rnd(.25,.4),ground:false});
        if(Math.random()<.8)dust.spawn({x:o.m.position.x+rnd(-1,1),y:o.m.position.y+2.2,z:o.m.position.z+rnd(-1,1),vy:2,drag:1,tile:5,s0:1.6,s1:3.4,a:.4,col:0x3a3028,col2:0x6a5e52,life:1.2,ground:false});
        /* the ground answers before the strike */
        if(Math.random()<dt*50*k){const an=rnd(0,TAU),r=R*Math.sqrt(Math.random());dust.spawn({x:x+Math.cos(an)*r,y:gY(x+Math.cos(an)*r,z+Math.sin(an)*r)+.1,z:z+Math.sin(an)*r,vy:rnd(.5,1.5),drag:1,tile:0,s0:.6,s1:1.4,a:.3,col:0xa89878,life:.8})}
        if(Math.random()<dt*20*k){const an=rnd(0,TAU),r=R*Math.sqrt(Math.random());deb.spawn({x:x+Math.cos(an)*r,y:gy+.05,z:z+Math.sin(an)*r,vy:rnd(1.5,3.5),s:rnd(.3,.6),life:.9})}
        if(!o.cr&&k>.25){o.cr=1;ukGlow(x,z,R*.9,0xff7a2a,.6,T*(1-k)+.2,UKT.cracks(),kk=>kk)}
        if(e.t>=T){o.done=true;o.hitT=e.t;o.m.visible=false;o.heat.forEach(h=>h.u.uOp.value=0);strike(o)}}
      else if(o.tor){const t=e.t-o.hitT,q=1-Math.pow(1-Math.min(1,t/.9),2.2);o.tor.u.uR0.value=1+R*1.3*q;o.tor.u.uR1.value=.5+.7*q;o.tor.u.uOp.value=.55*(1-ukSm((t-.25)/.6));
        o.dome.u.uGrow.value=Math.min(1,t/.2);o.dome.u.uOp.value=1*(1-ukSm(t/.32));if(t<1.2)busy=true;UK.light.ask(o,.18*(1-ukSm((t-.5)/1.2)),Math.max(0,1-t/.35))}}
    return busy||K.tick(0)>0||e.t<4};
  function strike(o){const {x,z,gy,R}=o;
    o.tor=K.shell({shape:2,r0:1,r1:.6,H:.55,col:0x9a8a70,dust:0x9a8a70,hi:0xb8a890,bands:3,k:2,rise:.5,speed:1.5,band:.42,soft:.3,op:0,near:.85,steep:0,ro:5,seg:48,rings:14});
    o.dome=K.shell({shape:1,r0:R*1.05,H:R*.6,add:1,fres:.8,col:0xffc080,hi:0xffffff,bands:4,k:1,rise:2,speed:3,op:0,near:1,steep:0,grow:0,growMin:0,ro:6,seg:36,rings:12});
    [o.tor,o.dome].forEach(s=>{s.m.position.set(x,gy,z);s.u.uCenter.value.set(x,gy,z)});
    ukBlast({x,z,r:R*.85,smoke:dust,s0:0x7a6850,s1:0xc0b094,sa:.6,rise:.7,n:1.7});ukBlast({x,z,r:R*.5,fire,n:.5,c0:0xffe0a0,c1:0xff5010});
    for(let i=0;i<38;i++){const an=rnd(0,TAU),sp=rnd(4,12);deb.spawn({x:x+Math.cos(an)*1.2,y:gy+.6,z:z+Math.sin(an)*1.2,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(5,13),s:rnd(.8,2.3),life:rnd(2.8,4)})}
    for(let i=0;i<14;i++){const an=rnd(0,TAU),sp=rnd(3,9);chunks.spawn({x,y:gy+.8,z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(6,11),s:rnd(.6,1.1),life:rnd(2,3)})}
    for(let i=0;i<40;i++){const an=rnd(0,TAU),sp=rnd(6,15);fire.spawn({x,y:gy+.5,z,vx:Math.cos(an)*sp,vz:Math.sin(an)*sp,vy:rnd(3,8),g:13,drag:1,tile:2,s0:.32,s1:.08,a:1,col:0xfff0b0,col2:0xff6a20,life:rnd(.5,.9)})}
    fxDecal(x,z,R*1.7,UKT.cracks(),0x140c06,.7,rnd(0,TAU),6);ukGlow(x,z,R*.9,0xff6a20,.85,3.2,UKT.cracks(),k=>Math.min(1,k/.03)*Math.pow(1-k,1.3));ukGlow(x,z,R*.5,0xffa040,.5,2.2);
    ukWave(x,z,1,R*2,.9,0xc8b8a0,.7);ukGround(x,z,R*.3,R*1.2,.35,0xffe0a8,.8,UKT.rays(),true);
    UKS.boom(1.6,80,24,1.5);UKS.burst(260,50,1.4,.32,'lowpass',.7);UKS.crackle(1,.14);if(ukNear(x,z))shake(.3)}
  e.kill=()=>K.kill();return e}
UK.mute((k,o)=>k==='area'&&o&&o.col==='#e0b080'&&o.stun===1.5);

/* ================= Маг матерії — «Сингулярність» =================
   a black core with a burning rim, two tilted accretion discs spinning against each other, streams of matter spiralling in, stones and dust torn from the ground
   and swallowed, the ground glowing in a spiral, the day turning violet; enemies are lifted toward it; at the end it shrinks to a point and explodes */
function u2Singularity(own,aim){const K=ukKit(),t0=lead2(aim,13),x=t0.x,z=t0.z,gy=gY(x,z),R=(hasAug('matter_v')?10:7)*SA(),cy=gy+2.4;
  const glow=K.field(300,true),dust=K.field(200,false),deb=K.debris('rock',40,hmMat('stone',0x4a4258));
  const core=new THREE.Mesh(hmG('uk_core',()=>new THREE.SphereGeometry(1.05,24,16)),new THREE.MeshBasicMaterial({color:0x000000}));core.position.set(x,cy,z);K.grp.add(core);
  const rim=[1,-1].map(sg=>K.shell({shape:1,r0:1.3,H:1.3*sg,add:1,fres:1,col:0xff70e0,hi:0xffffff,bands:5,k:1,rise:2,speed:5,op:0,near:1,steep:0,ro:7,seg:32,rings:12}));
  const disk=[[.38,1],[-.5,-1.3]].map(([tilt,sp],i)=>{const s=i?K.shell({shape:0,r0:3.6,r1:1.3,H:.04,add:1,hot:1.6,col:0x50f8f0,dust:0x1a70a0,dustH:.7,hi:0xffffff,bands:4,k:3,rise:-1.2,speed:6,band:.36,fil:.8,op:0,near:1,steep:0,lit:0,ro:7,seg:56,rings:10})
    :K.shell({shape:0,r0:4.6,r1:1.25,H:.04,add:0,hot:2.6,col:0x3a0c50,dust:0x10041a,dustH:.55,hi:0xff8af0,bands:4,k:3,rise:-1.2,speed:6,band:.42,fil:.9,op:0,near:1,steep:0,lit:0,ro:6,seg:56,rings:10});s.m.rotation.set(tilt,0,tilt*.4);s.sp=sp;return s});
  const streams=[0,1,2,3].map(i=>K.ribbon({a0:i/4*TAU,turns:1.4,rho0:R*.95,rho1:1.3,y0:.2,y1:2.4,w:.9,tilt:.5,col:i%2?0x40f0e0:0xe04ab0,hi:0xffffff,hot:1.2,add:1,len:6,speed:5,near:.6,tail:1,ro:8}));
  const gr=u2Ring(K,UKT.cracks(),0xc050ff);gr.position.set(x,gy+.1,z);gr.scale.set(R*.8,1,R*.8);
  const snd=UKS.loop([{type:'lowpass',f:160,q:1.2,g:.12},{type:'bandpass',f:900,q:8,g:.02}],{f:40,g:.12});UKS.tone(90,45,1.2,.12,'sine');UKS.burst(3000,300,1.2,.1,'bandpass',2);
  const ctr={x,z,w:1.6,pull:9,k:3};let boom=null;const e={own,K};
  e.muteNow=dt=>!boom&&e.t+dt>=4-1e-4&&!e.mm&&(e.mm=true);
  e.tick=dt=>{K.tick(dt);const t=e.t;
    if(!boom){const g=ukSm(t/.5),shr=t>3.75?1-ukSm((t-3.75)/.25):1,s=(.4+.6*g)*shr;core.scale.setScalar(Math.max(.01,s));
      rim.forEach(q=>{q.m.position.set(x,cy,z);q.u.uCenter.value.set(x,cy,z);q.u.uGrow.value=s;q.u.uOp.value=1.1*g});
      disk.forEach(q=>{q.m.position.set(x,cy,z);q.u.uCenter.value.set(x,cy,z);q.u.uPh.value+=dt*q.sp*(2.5+t*.8);q.u.uGrow.value=g*shr;q.u.uOp.value=(q.sp>0?.92:.85)*g*shr});
      streams.forEach((q,i)=>{q.m.position.set(x,gy,z);q.u.uCenter.value.set(x,gy,z);q.u.uPh.value-=dt*(1.6+t*.4);q.u.uOp.value=.8*g*shr});
      gr.rotation.y-=dt*.6;gr.material.opacity=.55*g;
      if(Math.random()<dt*70){const an=rnd(0,TAU),r=rnd(2,R);glow.spawn({x:x+Math.cos(an)*r,y:gy+rnd(.3,3),z:z+Math.sin(an)*r,orb:ctr,home:{x,z,y:0},hy:2.4,hs:7+t*2,hk:1.2,tile:2,s0:.26,s1:.06,a:1,col:Math.random()<.5?0xff70e0:0x50f0ff,col2:0xffffff,life:1.6,ground:false})}
      if(Math.random()<dt*40){const an=rnd(0,TAU),r=rnd(2,R);dust.spawn({x:x+Math.cos(an)*r,y:gy+.2,z:z+Math.sin(an)*r,orb:ctr,up:.8,tile:0,s0:.8,s1:.3,a:.35,col:0x8a7a9a,life:1.4})}
      if(Math.random()<dt*16){const an=rnd(0,TAU),r=rnd(2.5,R);deb.spawn({x:x+Math.cos(an)*r,y:gy+.1,z:z+Math.sin(an)*r,vy:2,g:0,s:rnd(.4,1),life:rnd(1.4,2.2),ground:false,orb:{x,z,w:2.2,pull:5,k:2,lift:2.4}})}
      mobs.forEach(m=>{if(m.dead||(m.def&&(m.def.boss||m.def.prop)))return;const d=Math.hypot(m.x-x,m.z-z);if(d<R){ukMob(m,(1-d/R)*.9*g,0,0);if(Math.random()<dt*3)glow.spawn({x:m.x,y:gY(m.x,m.z)+1,z:m.z,home:{x,z,y:0},hy:2.4,hs:8,hk:3,tile:2,s0:.3,s1:.08,a:1,col:0xff90e8,col2:0xffffff,life:1.2,ground:false})}});
      UK.light.ask(e,.3*g,0,0x6040a0);if(snd){snd.level(g);snd.freq(0,160+t*60)}
      if(t>=4){boom={t};explode()}return true}
    const q=e.t-boom.t;boom.dome.u.uGrow.value=Math.min(1,q/.22);boom.dome.u.uOp.value=1.2*(1-ukSm(q/.4));const tq=1-Math.pow(1-Math.min(1,q/.8),2.4);boom.tor.u.uR0.value=1+R*1.2*tq;boom.tor.u.uR1.value=.5+.9*tq;boom.tor.u.uOp.value=1*(1-ukSm((q-.2)/.6));
    UK.light.ask(e,.3*(1-ukSm(q/.8)),Math.max(0,1-q/.3),0x6040a0);return q<2.5||K.tick(0)>0};
  function explode(){core.visible=false;rim.forEach(q=>q.u.uOp.value=0);disk.forEach(q=>q.u.uOp.value=0);streams.forEach(q=>q.u.uOp.value=0);gr.material.opacity=0;if(snd)snd.stop(.2);
    boom.dome=K.shell({shape:1,r0:R*1.05,H:R*.7,add:1,fres:.8,col:0xff80e8,hi:0xffffff,bands:4,k:1,rise:3,speed:3,op:0,near:1,steep:0,grow:0,growMin:0,ro:6,seg:40,rings:12});
    boom.tor=K.shell({shape:2,r0:1,r1:.5,H:2.4,add:1,hot:1.2,col:0xe060d0,hi:0xffffff,bands:3,k:1,rise:1,speed:3,band:.38,op:0,near:.9,steep:.2,ro:6,seg:48,rings:12});
    [boom.dome,boom.tor].forEach(s=>{s.m.position.set(x,gy,z);s.u.uCenter.value.set(x,gy,z)});
    for(let i=0;i<70;i++){const an=rnd(0,TAU),el=rnd(-.4,.9),sp=rnd(8,18);glow.spawn({x,y:cy,z,vx:Math.cos(an)*sp*Math.cos(el),vz:Math.sin(an)*sp*Math.cos(el),vy:sp*Math.sin(el),drag:1.8,tile:i%3?2:6,s0:.38,s1:.06,a:1,col:i%2?0xff80e8:0x60f8ff,col2:0xffffff,life:rnd(.5,1),ground:false})}
    deb.parts.forEach(p=>{p.orb=null;const an=Math.atan2(p.z-z,p.x-x);p.vx=Math.cos(an)*rnd(8,14);p.vz=Math.sin(an)*rnd(8,14);p.vy=rnd(3,7);p.g=14;p.ground=true;p.life=p.age+rnd(1.4,2.4)});
    ukBlast({x,z,r:R*.6,smoke:dust,s0:0x2a1a3a,s1:0x6a5a7a,sa:.45,n:.9});ukGround(x,z,.5,R*1.25,.4,0xffb0f0,.9,UKT.ring(),true);ukGround(x,z,R*.2,R*1.1,.3,0xffd0f8,.8,UKT.rays(),true);ukWave(x,z,1,R*1.5,.8,0x8a7a9a,.55);
    fxDecal(x,z,R*1.2,UKT.cracks(),0x10061a,.6,rnd(0,TAU),5);UKS.boom(1.5,70,22,1.6);UKS.burst(300,4000,.35,.18,'bandpass',1);UKS.burst(4000,200,.9,.12,'bandpass',.8,.3)}
  e.kill=()=>{if(snd)snd.stop(.3);K.kill()};
  /* the original black ball, halo and flat disc are hidden; their timers and pulls still run */
  for(let i=Math.max(0,fx.length-12);i<fx.length;i++){const o=fx[i].obj;if(o&&o.isGroup&&o.children[0]&&o.children[0].geometry&&o.children[0].geometry.type==='SphereGeometry'&&o.children[0].material&&o.children[0].material.color&&o.children[0].material.color.getHex()===0)o.visible=false}
  return e}
UK.mute((k,o)=>k==='area'&&o&&o.col==='#ff80e0');

/* ---- casts ---- */
UK.cast.necro=(i,own,L,aim)=>{if(i===3)UK.run(u2Dragon(own,aim))};
UK.cast.zeus=(i,own)=>{if(i===3)UK.run(u2Olympus(own))};
UK.cast.matter=(i,own,L,aim)=>{if(i===3)UK.run(u2Singularity(own,aim))};
/* the mountain: the mark of each falling rock is read from the telegraph the skill draws, the plain rock is hidden */
{const _tf=teleFxP;teleFxP=function(x,z,r,T,col){if(UK._tel&&col===0xc89050)UK._tel.push({x,z,R:r,T});return _tf(x,z,r,T,col)}}
UK.castPre.earth=i=>{if(i===3)UK._tel=[]};
UK.cast.earth=(i,own)=>{if(i!==3)return;const L=UK._tel||[];UK._tel=null;if(!L.length)return;
  for(let k=Math.max(0,fx.length-24);k<fx.length;k++){const o=fx[k].obj;if(o&&o.isMesh&&o.geometry&&o.geometry.type==='DodecahedronGeometry'&&o.geometry.parameters&&o.geometry.parameters.radius===2.4)o.visible=false}
  UK.run(u2Mountain(own,L))};
