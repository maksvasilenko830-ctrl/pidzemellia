/* =====================================================================
   POLISH — enemy readability and detail
   1. Every enemy warning (circle, line, cone) is red with a bright
      pulsing outline and a dark border, so it reads on snow, sand or
      lava. Player skills keep their own colours (teleFxP etc.).
   2. Spawn animation: ordinary enemies rise out of a summoning circle
      (fliers drop out of a dark rift) instead of popping in.
   3. Cast animation: a rotating rune circle under every enemy that is
      casting, glowing hands and eyes; bosses get a red glow at the head
      and a big red circle during every windup (the frost dragon too).
   4. Melee windup: a red arc in front of the enemy that fills up.
   5. Mini-bosses: a column of light and a portal when they arrive and a
      rotating aura ring while they live.
   6. Materials: rim light and fine surface relief (fur, leather,
      scratched metal, stone) on every enemy material.
   ===================================================================== */
const PL={red:0xff2210,hot:0xff5a20,dark:0x1a0000};
const _plTex={};
function plRuneTex(){if(_plTex.rune)return _plTex.rune;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);g.strokeStyle='#fff';g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=6;
  g.lineWidth=7;g.beginPath();g.arc(0,0,118,0,TAU);g.stroke();g.lineWidth=3;g.beginPath();g.arc(0,0,100,0,TAU);g.stroke();g.beginPath();g.arc(0,0,56,0,TAU);g.stroke();
  for(let i=0;i<3;i++){g.beginPath();for(let k=0;k<=3;k++){const a=k/3*TAU+i*TAU/9-Math.PI/2;g.lineTo(Math.cos(a)*100,Math.sin(a)*100)}g.stroke()}
  g.font='bold 18px serif';g.textAlign='center';g.textBaseline='middle';const R='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';for(let i=0;i<18;i++){const a=i/18*TAU;g.save();g.rotate(a);g.fillText(R[i%R.length],0,-109);g.restore()}
  for(let i=0;i<8;i++){const a=i/8*TAU;g.beginPath();g.arc(Math.cos(a)*78,Math.sin(a)*78,6,0,TAU);g.fill()}
  const t=new THREE.CanvasTexture(c);_plTex.rune=t;return t}
const _plMats={};
function plRuneMat(col,add=false){const k=col+'_'+add;return _plMats[k]||(_plMats[k]=new THREE.MeshBasicMaterial({map:plRuneTex(),color:col,transparent:true,opacity:.9,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}))}
const _plGeo={};const plPlane=()=>{if(!_plGeo.p){_plGeo.p=new THREE.PlaneGeometry(2,2);CACHED.add(_plGeo.p)}return _plGeo.p};
function runeDisc(col,r,add=false){const m=new THREE.Mesh(plPlane(),plRuneMat(col,add).clone());m.rotation.x=-Math.PI/2;m.scale.set(r,r,r);m.renderOrder=5;return m}

/* ---------- 1. red enemy telegraphs ---------- */
const redOf=col=>{const c=new THREE.Color(col==null?PL.red:col);return c.lerp(new THREE.Color(PL.red),.82).getHex()};
function redden(g){g.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){const M=o.material;M.color.setHex(redOf(M.color.getHex()));M.opacity=Math.min(.65,M.opacity*1.5);M.fog=false;M.blending=THREE.NormalBlending;M.needsUpdate=true}})}
function pulseEdge(g,meshes,life){const t0=performance.now();addFx(new THREE.Object3D(),life,(e,k)=>{const p=.55+.45*Math.sin((performance.now()-t0)/1000*(14+k*16));meshes.forEach(m=>{m.material.opacity=m.userData.op*(.6+.4*p)})})}
function edgeMat(col,op){return new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,depthTest:false,fog:false,side:THREE.DoubleSide})}
{const _t=teleFx;teleFx=function(x,z,r,life,col){const g=_t(x,z,r,life,col);redden(g);
  const dk=new THREE.Mesh(new THREE.RingGeometry(r,r+.12,56),edgeMat(PL.dark,.55)),hi=new THREE.Mesh(new THREE.RingGeometry(Math.max(.05,r-.2),r,56),edgeMat(0xff3818,.95));dk.userData.op=.55;hi.userData.op=.95;
  [dk,hi].forEach(m=>{m.rotation.x=-Math.PI/2;m.renderOrder=6;g.add(m)});if(r>1.4){const rn=runeDisc(PL.red,r*.92);rn.material.opacity=.6;rn.position.y=.01;g.add(rn);addFx(new THREE.Object3D(),life,()=>{rn.rotation.z+=.03})}
  pulseEdge(g,[hi],life);return g}}
{const _t=lineTele;lineTele=function(x,z,ux,uz,len,wid,life,col){const g=_t(x,z,ux,uz,len,wid,life,col);redden(g);const ed=[];
  [[-1,0],[1,0]].forEach(([s])=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(.18,len),edgeMat(0xff3818,.95));b.rotation.x=-Math.PI/2;b.position.x=s*(wid/2-.09);b.userData.op=.95;ed.push(b);g.add(b);
    const d=new THREE.Mesh(new THREE.PlaneGeometry(.1,len),edgeMat(PL.dark,.55));d.rotation.x=-Math.PI/2;d.position.x=s*(wid/2+.05);g.add(d)});
  [-1,1].forEach(s=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(wid,.18),edgeMat(0xff3818,.95));b.rotation.x=-Math.PI/2;b.position.z=s*(len/2-.09);b.userData.op=.95;ed.push(b);g.add(b)});
  const n=Math.max(1,Math.floor(len/2.2));for(let i=0;i<n;i++){const ch=new THREE.Mesh(new THREE.RingGeometry(wid*.18,wid*.26,3,1,Math.PI/2-.9,1.8),edgeMat(0xff6030,.6));ch.rotation.set(-Math.PI/2,0,Math.PI);ch.position.z=-len/2+(i+.5)*len/n;ch.userData.op=.6;ed.push(ch);g.add(ch)}
  ed.forEach(m=>m.renderOrder=6);pulseEdge(g,ed,life);return g}}
{const _t=coneTele;coneTele=function(x,z,ang,spread,r,life,col){const g=_t(x,z,ang,spread,r,life,col);if(!g)return g;redden(g);const ed=[];
  const arc=new THREE.Mesh(new THREE.RingGeometry(Math.max(.3,r-.22),r,40,1,-spread/2,spread),edgeMat(0xff3818,.95));arc.rotation.x=-Math.PI/2;arc.userData.op=.95;ed.push(arc);g.add(arc);
  const dk=new THREE.Mesh(new THREE.RingGeometry(r,r+.12,40,1,-spread/2,spread),edgeMat(PL.dark,.55));dk.rotation.x=-Math.PI/2;g.add(dk);
  [-1,1].forEach(s=>{const a=s*spread/2,b=new THREE.Mesh(new THREE.PlaneGeometry(r-.3,.16),edgeMat(0xff3818,.95));b.geometry.translate((r-.3)/2+.3,0,0);b.rotation.set(-Math.PI/2,0,a);b.userData.op=.95;ed.push(b);g.add(b)});
  ed.concat([dk]).forEach(m=>m.renderOrder=6);pulseEdge(g,ed,life);return g}}

/* ---------- shared per-mob effect handles ---------- */
const PFX=new Set();
function mobFx(m){if(m._px)return m._px;const o={m};m._px=o;PFX.add(o);return o}
function dropFx(o){['circle','arc','aura','headGlow'].forEach(k=>{if(o[k]){scene.remove(o[k]);disposeTmp(o[k])}});if(o.hands)o.hands.forEach(h=>h.parent&&h.parent.remove(h));PFX.delete(o);o.m._px=null}
const castCol=m=>{const d=m.def;if(d.boss)return PL.red;const c=new THREE.Color(d.aura||(m.type==='shaman'?0x40ff80:0xff6040));return c.lerp(new THREE.Color(PL.red),.45).getHex()};
function headPos(m,out){const u=m.mesh.userData;const h=u.head||u.jaw||u.neck;if(h&&h.getWorldPosition){h.getWorldPosition(out);return out}out.set(m.x,gY(m.x,m.z)+(m.y||0)+m.mesh.scale.x*1.7,m.z);return out}
const _pv=new THREE.Vector3();

/* ---------- 2. spawn animation ---------- */
const FLIERS=/bat|wisp|eye|jelly|wraith|harp|crow|vulture|drake|wasp|ghost|spirit|imp|flyer|angel|seraph|moth/i;
function spawnRift(m){const r=Math.max(1.1,m.r*2.2),x=m.x,z=m.z,fly=m._fly,col=fly?0x7a30ff:castCol(m),T=m.spawnMax+.35;
  const disc=runeDisc(col,r);const dark=new THREE.Mesh(new THREE.CircleGeometry(1,32),edgeMat(0x0a0008,.85));dark.rotation.x=-Math.PI/2;dark.renderOrder=4;
  const g=new THREE.Group();g.add(dark,disc);g.position.set(x,gY(x,z)+(fly?4.2:.1),z);if(fly)g.rotation.x=Math.PI;
  addFx(g,T,(e,k)=>{const s=k<.2?k/.2:k>.75?(1-k)/.25:1;disc.scale.setScalar(r*Math.max(.01,s));dark.scale.setScalar(r*.8*Math.max(.01,s));disc.rotation.z+=.08;disc.material.opacity=.9*s;
    if(Math.random()<.7){const a=rnd(0,TAU),rr=rnd(.3,r);emit(x+Math.cos(a)*rr,gY(x,z)+(fly?4:.2),z+Math.sin(a)*rr,{col,col2:0x200010,spd:.6,up:fly?-1.5:2.5,life:.5,size:.4})}});
  if(!fly)dustPuff(x,z,8,0x3a2a2a,1)}
{const _sm=spawnMob;spawnMob=function(type,x,z,o={}){const m=_sm(type,x,z,o);if(!m||!m.def)return m;const d=m.def;polishMats(m);
  if(d.prop)return m;
  if(d.mini)miniArrive(m);else if(d.boss)bossArrive(m);
  else if(!o.noSpawn&&!m.intro&&S.running){m._fly=FLIERS.test(type)||!!(m.mesh.userData.fly);m.spawnT=m.spawnMax=m._fly?.6:.75;spawnRift(m)}
  return m}}

/* ---------- 5. mini-boss and boss arrival ---------- */
function lightColumnP(x,z,col,h=22,r=1.6,T=1.6){const g=new THREE.Group();const c1=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.3,h,24,1,true),bmat(col,.5,true)),c2=new THREE.Mesh(new THREE.CylinderGeometry(r*.4,r*.5,h,16,1,true),bmat(0xffffff,.7,true));
  [c1,c2].forEach(c=>{c.position.y=h/2;g.add(c)});g.position.set(x,gY(x,z),z);addFx(g,T,(e,k)=>{const s=k<.15?k/.15:1-(k-.15)/.85;g.scale.set(Math.max(.01,s),1,Math.max(.01,s));c1.material.opacity=.5*s;c2.material.opacity=.7*s})}
function miniArrive(m){const col=m.def.aura||PL.hot;lightColumnP(m.x,m.z,col,24,m.r*1.4,1.8);flash(m.x,m.z,col,3);shockwave(m.x,m.z,m.r*3,col,.6);
  const d=runeDisc(col,m.r*3);d.position.set(m.x,gY(m.x,m.z)+.1,m.z);addFx(d,2.2,(e,k)=>{d.rotation.z+=.05;d.material.opacity=.9*(1-k)});
  for(let i=0;i<30;i++)timers.push({t:i*.04,fn:()=>{const a=rnd(0,TAU),r=rnd(.5,m.r*2.5);emit(m.x+Math.cos(a)*r,gY(m.x,m.z)+.3,m.z+Math.sin(a)*r,{col,col2:0xffffff,spd:.5,up:rnd(4,8),life:.8,size:.5})}});
  const o=mobFx(m),au=new THREE.Group(),r1=runeDisc(col,m.r*1.9),r2=new THREE.Mesh(new THREE.RingGeometry(m.r*1.95,m.r*2.1,48),edgeMat(col,.7));r2.rotation.x=-Math.PI/2;r2.renderOrder=5;r1.material.opacity=.45;au.add(r1,r2);scene.add(au);o.aura=au;o.auraDisc=r1}
function bossArrive(m){lightColumnP(m.x,m.z,PL.red,40,m.r*1.2,2.4);const d=runeDisc(PL.red,m.r*3.2);d.position.set(m.x,gY(m.x,m.z)+.12,m.z);addFx(d,3,(e,k)=>{d.rotation.z+=.03;d.material.opacity=.8*Math.sin(k*Math.PI)})}

/* ---------- 6. material detail: rim light + relief ---------- */
function reliefCanvas(kind){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,256,256);
  if(kind==='metal'){for(let i=0;i<260;i++){g.strokeStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},128,.25)`;g.strokeStyle=Math.random()<.5?'rgba(255,255,255,.22)':'rgba(0,0,0,.22)';g.lineWidth=rnd(.5,1.6);const x=rnd(0,256),y=rnd(0,256),a=rnd(-.4,.4),l=rnd(6,40);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
    for(let i=0;i<40;i++){g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(rnd(0,256),rnd(0,256),rnd(1,3),0,TAU);g.fill()}}
  else if(kind==='fur'){for(let i=0;i<3500;i++){const x=rnd(0,256),y=rnd(0,256),l=rnd(4,10);g.strokeStyle=Math.random()<.5?'rgba(255,255,255,.18)':'rgba(0,0,0,.25)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-1.5,1.5),y+l);g.stroke()}}
  else if(kind==='stone'){for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.12)':'rgba(0,0,0,.18)';g.beginPath();g.arc(rnd(0,256),rnd(0,256),rnd(1,7),0,TAU);g.fill()}
    g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1.5;for(let i=0;i<10;i++){let x=rnd(0,256),y=rnd(0,256);g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=rnd(-18,18);y+=rnd(-18,18);g.lineTo(x,y)}g.stroke()}}
  else{for(let i=0;i<2600;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.12)':'rgba(0,0,0,.16)';g.fillRect(rnd(0,256),rnd(0,256),rnd(1,2.5),rnd(1,2.5))}
    g.strokeStyle='rgba(0,0,0,.2)';for(let i=0;i<30;i++){const x=rnd(0,256),y=rnd(0,256);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+rnd(-20,20),y+rnd(-20,20),x+rnd(-20,20),y+rnd(-20,20),x+rnd(-30,30),y+rnd(-30,30));g.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return t}
const RELIEF={};const reliefTex=k=>RELIEF[k]||(RELIEF[k]=reliefCanvas(k));
const _polished=new WeakSet(),_polTypes=new Set();
function rimify(M,str){M.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',`{float rimF=1.0-max(0.0,dot(normalize(normal),normalize(vViewPosition)));gl_FragColor.rgb+=(diffuseColor.rgb*0.7+0.18)*pow(rimF,2.6)*${str.toFixed(2)};}\n#include <dithering_fragment>`)};M.customProgramCacheKey=()=>'rim'+str.toFixed(2);M.needsUpdate=true}
function polishMats(m){if(PREFS.quality==='low')return;const str=m.def.boss?.42:m.def.mini?.5:.38;
  m.mesh.traverse(o=>{if(!o.isMesh)return;const M=o.material;if(!M||Array.isArray(M)||_polished.has(M)||!M.isMeshStandardMaterial)return;_polished.add(M);
    if(M.transparent||M.blending===THREE.AdditiveBlending)return;if(M.emissive&&M.emissiveIntensity>.6&&M.emissive.getHex()!==0)return;
    if(!M.bumpMap&&!M.normalMap&&o.geometry&&o.geometry.attributes.uv){const k=M.metalness>.45?'metal':M.roughness>.85?(M.flatShading?'stone':'fur'):'leather';M.bumpMap=reliefTex(k);M.bumpScale=k==='metal'?.012:k==='fur'?.03:.02}
    if(!M.onBeforeCompile||M.onBeforeCompile.toString().length<30)rimify(M,str);M.needsUpdate=true})}

/* ---------- 3 + 4. per-frame: spawn rise, cast circles, windup arcs, auras ---------- */
function castCircle(o,col,r){if(!o.circle){o.circle=runeDisc(col,r);scene.add(o.circle)}const c=o.circle;c.visible=true;c.material.color.setHex(col);c.scale.setScalar(r);return c}
function handGlows(o,col){const u=o.m.mesh.userData;if(!o.hands){o.hands=[];[u.elbowL,u.elbowR].forEach(e=>{if(!e)return;const h=new THREE.Mesh(sph(.12,8),bmat(col,.85,true));h.position.set(0,-.34,.05);h.renderOrder=7;e.add(h);o.hands.push(h)})}return o.hands}
function headGlow(o,col,s){if(!o.headGlow){const g=new THREE.Group(),a=edgeMat(col,.5),b=edgeMat(0xff8040,.9);g.add(new THREE.Mesh(sph(1,12),a),new THREE.Mesh(sph(.4,10),b));g.renderOrder=8;scene.add(g);o.headGlow=g}o.headGlow.visible=true;o.headGlow.scale.setScalar(s);return o.headGlow}
function windArc(o,m,k){if(!o.arc){const R=(m.def.rng||1.5)+m.r*.6;const g=new THREE.Group(),bg=new THREE.Mesh(new THREE.RingGeometry(m.r*.6,R,24,1,Math.PI/2-.7,1.4),edgeMat(PL.red,.18)),fg=new THREE.Mesh(new THREE.RingGeometry(m.r*.6,R,24,1,Math.PI/2-.7,1.4),edgeMat(PL.red,.45));
    [bg,fg].forEach(q=>{q.rotation.x=-Math.PI/2;q.renderOrder=5;g.add(q)});g.userData.fg=fg;g.userData.R=R;scene.add(g);o.arc=g}const g=o.arc;g.visible=true;g.position.set(m.x,gY(m.x,m.z)+.1,m.z);g.rotation.y=m.mesh.rotation.y+Math.PI;
  const fg=g.userData.fg;fg.scale.setScalar(Math.max(.05,k));fg.material.opacity=.35+.4*k;return g}
const ease=k=>1-Math.pow(1-k,3),easeB=k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
{const _up=update;update=function(dt){_up(dt);if(!S.running||S.paused)return;const now=performance.now()/1000;
  for(const m of mobs){if(m.dead||m.def.prop)continue;
    if(m.spawnT>0&&m.spawnMax){const k=clamp(1-m.spawnT/m.spawnMax,0,1),e=easeB(k),b=m.mesh.userData.base||1;
      if(m._fly)m.mesh.position.y+=(1-ease(k))*4;else m.mesh.position.y-=(1-ease(k))*1.8*b;m.mesh.scale.setScalar(b*(.35+.65*Math.min(1.1,e)));m.mesh.rotation.y+=(1-ease(k))*2.5;
      if(k>.85&&!m._spDone){m._spDone=1;if(!m._fly)dustPuff(m.x,m.z,6,0x5a4a3a,.8);ringFx(m.x,m.z,m.r*1.6,castCol(m),.3)}}
    const casting=m.castT>0,act=m.act,aw=act&&act.t<act.w,wind=!casting&&!aw&&m.atk>0&&m.atkMax>=.25&&!m.def.boss;
    if(!casting&&!aw&&!wind&&!m._px)continue;const o=mobFx(m);
    if(casting||aw){const col=castCol(m),big=m.def.boss||m.def.mini,R=Math.max(1.2,m.r*(big?2.2:1.9)),c=castCircle(o,col,R);c.position.set(m.x,gY(m.x,m.z)+.1,m.z);c.rotation.z+=dt*(big?1.6:3);
      const kk=aw?act.t/Math.max(.01,act.w):Math.min(1,m.castT*2);c.material.opacity=.6+.25*Math.sin(now*14);
      if(!m.mesh.userData.rig||m.mesh.userData.elbowR){const hs=handGlows(o,col);hs.forEach(h=>{h.visible=true;h.scale.setScalar(.7+.5*Math.sin(now*20))})}
      if(big){headPos(m,_pv);const hg=headGlow(o,PL.red,Math.min(.9,(m.def.boss?.22:.18)*m.r)*(1+.25*Math.sin(now*18)));hg.position.copy(_pv);
        if(Math.random()<.8)emit(_pv.x+rnd(-.5,.5),_pv.y,_pv.z+rnd(-.5,.5),{col:PL.red,col2:0xffc040,spd:1.5,up:1,life:.4,size:.5})}
      if(Math.random()<.6){const a=now*6+Math.random()*.4,rr=R*.9;emit(m.x+Math.cos(a)*rr,gY(m.x,m.z)+.2,m.z+Math.sin(a)*rr,{col,spd:0,dx:-Math.cos(a)*rr*1.2,dz:-Math.sin(a)*rr*1.2,vy:3,life:.45,size:.35})}}
    else{if(o.circle)o.circle.visible=false;if(o.hands)o.hands.forEach(h=>h.visible=false);if(o.headGlow)o.headGlow.visible=false}
    if(wind)windArc(o,m,1-m.atk/m.atkMax);else if(o.arc)o.arc.visible=false;
    if(o.aura){o.aura.position.set(m.x,gY(m.x,m.z)+.08,m.z);o.auraDisc.rotation.z+=dt*.6;o.aura.visible=!(m.intro>0)}}
  for(const o of PFX){const m=o.m;if(m.dead||!mobs.includes(m))dropFx(o)}}}
{const _cw=clearWorld;clearWorld=function(){for(const o of [...PFX])dropFx(o);_cw()}}
/* mini-bosses: brighter eyes and a faint constant halo of their aura colour */
{const _km=killMob;killMob=function(m,...r){if(m&&m._px)dropFx(m._px);return _km(m,...r)}}
