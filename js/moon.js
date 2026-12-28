/* =====================================================================
   ЛУННАЯ ДОЛИНА — земля Селены, Лунного Зверя.
   Луна здесь не заходит никогда и всегда полная. Серебряная трава, туман по колено, зеркальное озеро, в котором
   отражается не то, что стоит на берегу. Руины храма луны, волчьи курганы, луки, воткнутые в землю там, где погибли охотники.
   Особенность земли: облако закрывает луну — враги слабеют; луна светит — враги быстрее.
   Существа: лунные волки (стая кружит и бросается по одному), серебряные олени-призраки (проносятся насквозь,
   оставляя серебряный след), жрицы-сновидицы (колыбельная усыпляет), охотники-оборотни (на половине здоровья
   превращаются), лунные мотыльки. Элита: Вожак стаи, Охотница-оборотень, Лунный страж. Мини-босс: Первая жрица.
   ===================================================================== */
NEW_LANDS.push('moon');
BIOMES.moon=landDef({name:'Лунная долина',ground:[0x3e4a5e,0x485670,0x36425a,0x52607a],dirt:0x5c667c,sky:0x0a1228,fog:0x26324e,fogN:16,fogF:66,hemi:[0xc0d4ff,0x0e1626,.78],sun:[0xdce8ff,.9],rock:0x5c667c,
  bossFog:0x121a32,bossSky:0x040814,bossGround:[0x343e54,0x3c4860,0x2c3648,0x44506a],acc:0xbcd8ff,part:'moonm',amb:'wind',
  pool:[['mnWolf',22],['mnStag',11],['mnSleeper',14],['mnHunter',18],['mnMoth',12]],elites:['mnAlpha','mnHuntress','mnSentinel'],special:'mnPriestess',boss:'selena',
  mobs:{basic:'mnHunter',ranged:'mnSleeper',fast:'mnWolf'}});
Object.defineProperty(BIOMES.moon,'elite',{get(){return pick(this.elites)},configurable:true});
THEMES.moon={bpm:82,root:49,scale:[0,2,3,5,7,8,10],prog:[0,5,3,4],drums:1,bell:1,arp:3,lead:.55,choir:1};
GROUND_TEX.moon=g=>{speck(g,3200,175,245);g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1;for(let i=0;i<120;i++){const x=Math.random()*256,y=Math.random()*256,a=-Math.PI/2+rnd(-.5,.5),l=rnd(4,12);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+rnd(-2,2),y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}blobs(g,30,'rgba(60,70,100,.22)',5,14)};
PKIND.moonm={n:230,col:0xdce8ff,size:.11,op:.8,mv:'float',spd:.22};
if(typeof LKB!=='undefined')LKB.moon={a:'snow',b:'flag',c:'rock',ta:LKH(0xa8bce8,.74),tb:LKH(0xb8c4e0,.62),rock:LKH(0xa8b4d0,.8),top:'snow',tt:LKH(0xc0d0f4,.72),gr:0,glow:LKH(0x7aaeff,.32),gh:.12,gp:.62,rough:.8,sc:1.1};
CTX.moonTexKeep=1;
const moonFaceTex=()=>canvasTex('moonface',256,(g,n)=>{const gr=g.createRadialGradient(n*.42,n*.4,n*.05,n/2,n/2,n*.5);gr.addColorStop(0,'#ffffff');gr.addColorStop(.8,'#dfe6f6');gr.addColorStop(1,'#b8c4de');g.fillStyle=gr;g.beginPath();g.arc(n/2,n/2,n*.49,0,TAU);g.fill();
  for(let i=0;i<26;i++){const x=n*.5+rnd(-.38,.38)*n,y=n*.5+rnd(-.38,.38)*n,r=rnd(4,26);if(Math.hypot(x-n/2,y-n/2)+r>n*.48)continue;g.fillStyle=`rgba(120,136,176,${rnd(.12,.3)})`;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1.5;g.beginPath();g.arc(x-1,y-1,r,Math.PI*.9,Math.PI*1.7);g.stroke()}});
const moonSoftTex=()=>canvasTex('moonsoft',128,(g,n)=>{const gr=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,n,n)});
const crescentTex=()=>canvasTex('cresc',256,(g,n)=>{g.clearRect(0,0,n,n);g.shadowColor='#fff';g.shadowBlur=10;g.fillStyle='#fff';g.beginPath();g.arc(n/2,n/2,n*.42,0,TAU);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(n*.64,n*.42,n*.36,0,TAU);g.fill();g.globalCompositeOperation='source-over';
  g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;g.beginPath();g.arc(n/2,n/2,n*.47,0,TAU);g.stroke();for(let k=0;k<12;k++){const a=k/12*TAU;g.beginPath();g.arc(n/2+Math.cos(a)*n*.47,n/2+Math.sin(a)*n*.47,3,0,TAU);g.fill()}});
const pawTex=()=>canvasTex('paw',64,(g,n)=>{g.clearRect(0,0,n,n);g.fillStyle='#fff';g.beginPath();g.ellipse(32,40,12,10,0,0,TAU);g.fill();[[18,22],[28,15],[38,15],[47,22]].forEach(([x,y])=>{g.beginPath();g.ellipse(x,y,5,6.5,0,0,TAU);g.fill()})});

/* ---------- props ---------- */
const MNM={stone:()=>LM('mnst',0xb8c0d4,{r:.85,flat:1}),dark:()=>LM('mndk',0x4a5266,{r:.9,flat:1}),silver:()=>LM('mnsil',0xd8e0f0,{m:.85,r:.25,env:.9}),bark:()=>barkMat('mnbark',0xd6dae4,1,3),glow:()=>glowMat('mnglow',0xbcd8ff,1.6)};
function mnStone(){const g=new THREE.Group(),h=rnd(2.2,3.4);g.add(PM(box(.9,h,.5),MNM.dark(),0,h/2,0,rnd(-.06,.06),0,rnd(-.08,.08)));
  const c=new THREE.Mesh(new THREE.PlaneGeometry(.7,.7),brMat('mncr',()=>new THREE.MeshBasicMaterial({map:crescentTex(),color:0xbcd8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));c.position.set(0,h*.72,.26);g.add(c);g.userData.rune=c;return g}
function mnBarrow(){const g=new THREE.Group(),m=LM('mnbar',0x3c4a5a,{r:1,flat:1});g.add(PM(sph(1.6,12),m,0,-.55,0,0,0,0,[1.3,.7,1]));g.add(PM(box(.5,1.4,.22),MNM.stone(),.2,.9,.2,0,.3,-.15));
  const sk=new THREE.Group();sk.add(PM(sph(.22,10),LM('mnbone',0xe6e0d0,{r:.7}),0,0,0,0,0,0,[1,.9,1.3]),PM(box(.16,.06,.18),LM('mnbone',0xe6e0d0),0,-.12,.16));sk.position.set(-.5,.75,.6);sk.rotation.set(-.4,.5,0);g.add(sk);
  for(let i=0;i<5;i++)g.add(PM(box(.03,rnd(.3,.6),.12),LM('mngr',0x9aa8c8,{r:1}),rnd(-1.6,1.6),.6,rnd(-1.2,1.2),0,rnd(0,3)));return g}
function mnBow(){const g=new THREE.Group(),b=bowGroup(pick([0x5a4028,0x3a2a1a,0x6a5a48]),.7);b.rotation.set(rnd(-.35,.35),rnd(0,3),rnd(.1,.4));b.position.y=.55;g.add(b);
  const rb=new THREE.Mesh(new THREE.PlaneGeometry(.06,.5),brMat('mnrib',()=>new THREE.MeshStandardMaterial({color:0xbcd0ff,emissive:0x3a5a9a,emissiveIntensity:.4,side:THREE.DoubleSide})));rb.position.set(0,.9,.06);g.add(rb);g.userData.ribbon=rb;
  for(let i=0;i<3;i++)g.add(PM(cyl(.012,.012,.9,4),LM('mnar',0x4a3a2a),rnd(-.3,.3),.3,rnd(-.3,.3),rnd(-.5,.5),0,rnd(-.5,.5)));return g}
function mnTree(s){const g=twistedTree(1,0xd6dae4,0,0),lm=brMat('mnleaf',()=>new THREE.MeshStandardMaterial({color:0xb8ccf4,emissive:0x4a6aa8,emissiveIntensity:.5,roughness:.55,transparent:true,opacity:.92}));
  for(let i=0;i<7;i++){const a=rnd(0,TAU),r=rnd(.3,1.3);g.add(PM(ico(rnd(.45,.8),1),lm,Math.cos(a)*r,rnd(2.4,3.6),Math.sin(a)*r,rnd(0,3),rnd(0,3),0,[1,.7,1]))}g.scale.setScalar(s);return g}
function mnShrine(){const g=new THREE.Group();g.add(arch(2.2,2.6,0xb8c0d4,true));const c=new THREE.Mesh(new THREE.CircleGeometry(.6,24),brMat('mncrd',()=>new THREE.MeshBasicMaterial({map:crescentTex(),color:0xdce8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})));c.position.set(0,3.7,.3);g.add(c);g.userData.rune=c;
  for(const x of [-2.4,2.4])g.add(PM(box(.9,.4,.9),MNM.stone(),x,.2,0));g.add(PM(box(3.2,.25,1.4),MNM.stone(),0,.12,1.4));return g}
function mnAltar(){const g=new THREE.Group();g.add(MS(lathe('mnalt',[[0,0],[1.1,0],[1.2,.25],[.8,.35],[.7,.9],[1,1.05],[1,1.15],[0,1.15]],16),MNM.stone()));
  const m=new THREE.Mesh(new THREE.SphereGeometry(.45,24,16),brMat('mnorb',()=>new THREE.MeshStandardMaterial({color:0xe8f0ff,emissive:0xa8c8ff,emissiveIntensity:1.2,roughness:.2})));m.position.y=1.7;g.add(m);g.userData.orb=m;return g}

/* the reflection in the lake: a pale figure under the water that walks where the hero walks — but not the hero */
function mnLakeGhost(w){const g=hm({skin:0xa8b8e0,top:0x8a9ad0,pants:0x7a8ac0,boots:0x6a7ab0,hair:0xc8d4f0,noFace:1});g.traverse(c=>{if(c.isMesh){c.material=brMat('mnghost',()=>new THREE.MeshBasicMaterial({color:0xbcd0ff,transparent:true,opacity:.22,depthWrite:false}));c.castShadow=false}});
  g.scale.set(1,-1,1);world.add(g);A.env.push((dt,t)=>{if(!P)return;const dx=P.x-w.x,dz=P.z-w.z,d=Math.hypot(dx,dz);const vis=d<w.r+4;g.visible=vis;if(!vis)return;
    const k=Math.min(1,(w.r*.7)/(d||1));g.position.set(w.x-dx*k*.8,w.h-.02,w.z-dz*k*.8);g.rotation.y=Math.atan2(-(P.x-g.position.x),-(P.z-g.position.z))+Math.sin(t*.7)*.3;g.children.forEach(()=>{})})}

/* ---------- the sky: the full moon, the clouds that cover it, mist at knee height ---------- */
function mnSky(kind){const R=150,el=.42,az=rnd(-.6,.6),mx=Math.sin(az)*Math.cos(el)*R,my=Math.sin(el)*R,mz=-Math.cos(az)*Math.cos(el)*R;
  const moon=new THREE.Mesh(new THREE.CircleGeometry(kind==='boss'?17:13,48),new THREE.MeshBasicMaterial({map:moonFaceTex(),transparent:true,fog:false,depthWrite:false}));moon.position.set(mx,my,mz);moon.lookAt(0,0,0);moon.renderOrder=-1;world.add(moon);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:moonSoftTex(),color:0xbcd4ff,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));halo.scale.setScalar(kind==='boss'?110:85);halo.position.copy(moon.position).multiplyScalar(1.01);world.add(halo);
  const clouds=[];for(let i=0;i<5;i++){const c=new THREE.Sprite(new THREE.SpriteMaterial({map:moonSoftTex(),color:0x1a2238,transparent:true,opacity:0,depthWrite:false,fog:false}));c.scale.set(rnd(60,90),rnd(22,34),1);c.position.copy(moon.position).multiplyScalar(.97);c.userData.o=rnd(-1,1);world.add(c);clouds.push(c)}
  const mist=[];const mm=brMat('mnmist',()=>new THREE.MeshBasicMaterial({map:moonSoftTex(),color:0xc0d0f0,transparent:true,opacity:.16,depthWrite:false}));
  for(let i=0;i<(PREFS.quality==='low'?6:14);i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mm);s.rotation.x=-Math.PI/2;const sz=rnd(7,13);s.scale.set(sz,sz*rnd(.5,.8),1);s.position.set(rnd(-A.w/2,A.w/2),.55+rnd(0,.35),rnd(-A.d/2,A.d/2));s.userData.v=[rnd(-.3,.3),rnd(-.3,.3)];s.renderOrder=3;world.add(s);mist.push(s)}
  A.moon={moon,halo,clouds,mist,lit:1,k:1,t:rnd(8,12),sun0:sun.intensity,hemi0:hemi.intensity,kind,fog0:scene.fog?scene.fog.color.getHex():0};A.env.push(moonTick)}
function moonLit(){return !A||!A.moon||A.moon.k>.5}
function moonTick(dt,t){const M=A.moon;if(!M)return;const live=A.kind!=='corridor'&&A.kind!=='start'&&S.phase!=='cleared';
  if(live&&!M.eclipse){M.t-=dt;if(M.t<=0){M.lit=!M.lit;M.t=M.lit?rnd(9,13):rnd(5,7);
      if(P&&!S.training){addText(P.x,3.4,P.z,M.lit?'Луна вышла — враги быстрее':'Облако закрыло луну — враги слабее',M.lit?'#cfe0ff':'#8a96b8',1.1)}}}
  const want=M.eclipse?0:(M.lit||!live)?1:0;M.k+=(want-M.k)*(1-Math.exp(-dt*1.6));
  M.clouds.forEach((c,i)=>{c.material.opacity=(1-M.k)*.95;c.position.x=M.moon.position.x+Math.sin(t*.05+i*1.7)*30+c.userData.o*20;c.position.y=M.moon.position.y+Math.cos(t*.04+i)*6});
  M.halo.material.opacity=.15+.45*M.k;M.moon.material.opacity=M.eclipse?.08:.35+.65*M.k;
  if(!M.eclipse){sun.intensity=M.sun0*(.55+.45*M.k);hemi.intensity=M.hemi0*(.7+.3*M.k)}
  M.mist.forEach(s=>{s.position.x+=s.userData.v[0]*dt;s.position.z+=s.userData.v[1]*dt;if(Math.abs(s.position.x)>A.w/2+4)s.userData.v[0]*=-1;if(Math.abs(s.position.z)>A.d/2+4)s.userData.v[1]*=-1;s.position.y=gY(s.position.x,s.position.z)+.55+Math.sin(t*.6+s.id)*.08});
  if(A.packT>0)A.packT-=dt;
  /* moonlight: the moon's creatures speed up; under a cloud every enemy is weaker (see hurtPlayer below) */
  if(live&&M.k>.6)for(const m of mobs){if(m.dead||m.def.prop||m.def.boss||m.def.mini)continue;if(m.type&&m.type.startsWith('mn')){m.haste=Math.max(m.haste,.08);m.moonLit=1}}
  if(P&&Math.random()<dt*5){const x=P.x+rnd(-12,12),z=P.z+rnd(-9,9);emit(x,gY(x,z)+rnd(.3,2.4),z,{col:pick([0xdce8ff,0xa8c4ff]),spd:.05,up:.15,vy:.25,life:2.2,size:.1})}
  world.children.forEach(o=>{const u=o.userData;if(u&&u.rune&&u.rune.material)u.rune.material.opacity=.45+.5*M.k*(.8+.2*Math.sin(t*2+o.id))})}
{const _hp=hurtPlayer;hurtPlayer=function(d,o={}){if(A&&A.moon&&!A.moon.eclipse&&A.moon.k<.4&&o&&o.src&&o.src.def&&!o.src.def.boss)d*=.75;return _hp(d,o)}}

REALM.moon={outer:()=>{const k=Math.random();return k<.45?mnTree(rnd(1.2,1.7)):k<.7?mnStone():k<.85?mnShrine():mnBarrow()},
  room(dark,put){put(()=>mnTree(rnd(.75,1.05)),6,.5,3);put(mnStone,4,.5,2.5);put(mnBarrow,3,1.4,3);put(mnBow,7,0,1.5);put(()=>ruinColumn(rnd(1.6,3.2),0xb8c0d4,0xbcd8ff,Math.random()<.6),4,.5,3);
    const s=placeFree(4,30,9);if(s)addProp(mnShrine(),s.x,s.z,1.6);
    const l=placeFree(4.5,30,8);if(l){const w=waterDisc(l.x,l.z,rnd(3.2,4.2),'mnlake',0x9ab4e8,.82);w.material.metalness=.9;w.material.roughness=.02;mnLakeGhost(A.water[A.water.length-1])}
    for(let i=0;i<14;i++){const p=placeFree(.6,20,3);if(p){const d=decal(p.x,p.z,.55,pawTex(),0xbcd0ff,.35);d.position.y-=.02}}
    grass(260,[0xa8b8dc,0x8494c0],.5)},
  arena(){for(let i=0;i<8;i++){const a=i/8*TAU;addProp(i%2?ruinColumn(4.6,0xb8c0d4,0xbcd8ff,i%4===1):mnStone(),Math.cos(a)*16.5,Math.sin(a)*11.5,.6)}
    const d=decal(0,0,15,crescentTex(),0xbcd8ff,.3);A.env.push((dt,t)=>{d.rotation.z+=dt*.05;d.material.opacity=.15+.25*(A.moon?A.moon.k:1)});
    addProp(mnAltar(),0,-A.d/2+3.5,1.5);for(let i=0;i<6;i++){const p=placeFree(1,20,7);if(p)addProp(mnBow(),p.x,p.z,0)}grass(160,[0xa8b8dc,0x8494c0],.45)},
  setup(kind){lightAt(0,9,0,0xa8c8ff,.9,46);const og=outerGround();if(og)og.material=LM('mnout',0x222c40,{r:1});mnSky(kind);
    world.traverse(o=>{if(o.userData&&o.userData.orb){const m=o.userData.orb;A.env.push((dt,t)=>{m.position.y=1.7+Math.sin(t*1.3)*.08;m.material.emissiveIntensity=.6+.9*(A.moon?A.moon.k:1)})}
      if(o.userData&&o.userData.ribbon){const r=o.userData.ribbon,ph=o.id;A.env.push((dt,t)=>{r.rotation.y=Math.sin(t*1.7+ph)*.6;r.rotation.z=Math.sin(t*2.3+ph)*.2})}})}};
/* silver grass: the painted tufts drained of green and tinted moonlight-blue */
{const _gr=grass;grass=function(n,cols,h){const before=world.children.length;const r=_gr.apply(this,arguments);if(A&&A.biome==='moon'&&typeof lkGrassMat==='function'){const base=lkGrassMat();
  if(!LK.m.grassMoon){const m2=base.clone();const f=base.onBeforeCompile;m2.userData=base.userData;m2.onBeforeCompile=function(sh){f.call(this,sh);sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11)))*vec3(.84,.92,1.16)*1.35;')};m2.customProgramCacheKey=()=>'lkGrassMoon';CACHED.add(m2);LK.m.grassMoon=m2}
  for(let i=before;i<world.children.length;i++){const o=world.children[i];if(o.isInstancedMesh&&o.material===base)o.material=LK.m.grassMoon}}return r}}
AMBX.moon=[.07,600,2.2];if(BIOMES.moon)BIOMES.moon.amb='moon';
/* the moon's creatures do not throw red sparks when the moon hastes them */
{const _em=emit;emit=function(x,y,z,o){if(o&&o.col===0xff3020&&o.size===.3&&o.life===.45&&A&&A.moon&&A.moon.k>.6&&!A.moon.eclipse)return;return _em(x,y,z,o)}}

/* =====================================================================
   CREATURES
   ===================================================================== */
const MNFUR=()=>HS(0x9aa6c4,{r:.85}),MNGHO=()=>TR(0xd4e2ff,.5);
/* the pack: wolves circle the hero and throw themselves in one at a time */
AI.moonpack=function(m,dt,c){const D=m.def;
  if(m.st==='wind'){m.t-=dt;if(m.t<=0){m.st='lunge';m.t=.3;m.hitP=0;SFX.swing&&SFX.swing()}return}
  if(m.st==='lunge'){m.t-=dt;moveMob(m,m.cx,m.cz,moonLit()?19:16,dt);if(Math.random()<.6)emit(m.x,gY(m.x,m.z)+.5,m.z,{col:0xcfe0ff,spd:.4,up:.4,life:.35,size:.3});
    if(!m.hitP&&hitsPlayer(m.x,m.z,m.r+.45)){hurtPlayer(m.dmg*1.25,{src:m,kbx:m.cx,kbz:m.cz,kb:2.5});m.hitP=1}if(m.t<=0)m.st='idle';return}
  if(c.ally||c.npc||!P){AI.melee(m,dt,c);return}
  if(m.orb==null){m.orb=Math.atan2(m.x-P.x,m.z-P.z);m.dir=Math.random()<.5?1:-1}m.orb+=dt*(moonLit()?1.05:.75)*m.dir;
  m.ri=m.ri??(Math.random()*3|0);const R=4.4+m.ri*.6,tx=P.x+Math.sin(m.orb)*R,tz=P.z+Math.cos(m.orb)*R,dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz)||1;moveMob(m,dx/d,dz/d,c.sp*(d>1.2?1:.5),dt);
  if(cd(m,'lunge',dt)&&c.d<8&&c.d>2.2&&!(A.packT>0)){A.packT=.65;setCd(m,'lunge',rnd(2.6,3.8));m.st='wind';m.t=moonLit()?.38:.48;m.cx=c.ux;m.cz=c.uz;m.face=Math.atan2(c.ux,c.uz);m.atk=m.atkMax=m.t;lineTele(m.x,m.z,c.ux,c.uz,c.d+2.2,1.1,m.t,0xcfe0ff);return}
  if(c.d<1.6&&m.cd<=0){m.cd=D.cd||1.1;m.atk=m.atkMax=.3;hurtPlayer(m.dmg*.7,{src:m})}};
/* ghost stag: fades out, appears at the edge of the room and rushes straight through, leaving a silver trail */
AI.phantom=function(m,dt,c){const D=m.def;
  if(m.st==='fade'){m.t-=dt;if(m.t<=0&&P){const a=rnd(0,TAU),r=Math.min(A.w,A.d)*.42;m.x=clamp(P.x+Math.sin(a)*r,-A.w/2+1.5,A.w/2-1.5);m.z=clamp(P.z+Math.cos(a)*r,-A.d/2+1.5,A.d/2-1.5);m.mesh.visible=true;m.untarget=false;
      const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1;m.cx=dx/d;m.cz=dz/d;m.face=Math.atan2(m.cx,m.cz);m.st='wind';m.t=.75;lineTele(m.x,m.z,m.cx,m.cz,d+8,1.5,.75,0xdce8ff);emit(m.x,gY(m.x,m.z)+1,m.z,{n:20,col:0xdce8ff,spd:2,up:1,life:.6,size:.5,grow:1})}return}
  if(m.st==='wind'){m.t-=dt;if(Math.random()<.5)dustPuff(m.x,m.z,1,0xb8c8e8,.6);if(m.t<=0){m.st='rush';m.t=.9;m.hitP=0;m.trT=0}return}
  if(m.st==='rush'){m.t-=dt;moveMob(m,m.cx,m.cz,22,dt);m.trT-=dt;if(m.trT<=0){m.trT=.07;enemyZone(m.x,m.z,.75,1.3,cDmg()*.45,{col:0xcfe0ff})}
    if(!m.hitP&&hitsPlayer(m.x,m.z,m.r+.5)){hurtPlayer(m.dmg*1.3,{src:m,kbx:m.cx,kbz:m.cz,kb:4});m.hitP=1}
    if(m.t<=0||Math.abs(m.x)>A.w/2-1||Math.abs(m.z)>A.d/2-1){m.st='fade';m.t=rnd(1.4,2.4);m.mesh.visible=false;m.untarget=true;emit(m.x,gY(m.x,m.z)+1,m.z,{n:24,col:0xdce8ff,spd:2.5,up:1.5,life:.6,size:.5,grow:1})}return}
  if(c.ally||c.npc){AI.melee(m,dt,c);return}m.st='fade';m.t=rnd(.6,1.4);m.mesh.visible=false;m.untarget=true};
/* sleepwalker: drifts, sings; standing in her song too long puts the hero to sleep; a hit wakes her into a scream */
AI.sleepwalk=function(m,dt,c){const D=m.def;m.wake=(m.wake||0)-dt;m.song=(m.song||0);
  if(m.hp<(m.hpSeen??m.maxHp)){m.hpSeen=m.hp;if(m.wake<=0){m.wake=4;m.castT=.6;addText(m.x,2.6,m.z,'Проснулась!','#dce8ff',.9);for(let i=0;i<10;i++){const a=i/10*TAU;eShoot(m.x,m.z,m.x+Math.sin(a)*10,m.z+Math.cos(a)*10,7,m.dmg*.55,{col:0xcfe0ff,size:.2})}}}
  const R=3.1;if(!m.ring){m.ring=new THREE.Mesh(new THREE.RingGeometry(R-.12,R,44),bmat(0xbcd0ff,.35,true));m.ring.rotation.x=-Math.PI/2;world.add(m.ring);m.ring.userData.owner=m}
  m.ring.position.set(m.x,gY(m.x,m.z)+.12,m.z);m.ring.material.opacity=m.wake>0?.1:.3+.1*Math.sin(performance.now()/300);
  if(m.wake<=0&&P&&!P.dead&&!c.ally&&!c.npc&&Math.hypot(P.x-m.x,P.z-m.z)<R){P.lull=(P.lull||0)+dt;if(Math.random()<dt*6)emit(P.x,gY(P.x,P.z)+2,P.z,{col:0xdce8ff,spd:.3,up:.6,life:.8,size:.25});
    if(P.lull>1.7){P.lull=0;P.rootT=Math.max(P.rootT||0,1);addText(P.x,3,P.z,'Сон...','#cfe0ff',1.2);hurtPlayer(m.dmg*.6,{src:m})}}else if(P&&P.lull>0)P.lull=Math.max(0,P.lull-dt*.5);
  if(m.cd<=0&&c.d<12&&!c.ally&&!c.npc){m.cd=m.wake>0?.9:2.6;m.castT=.5;const t=lead(m.x,m.z,6,.4);eShoot(m.x,m.z,t.x,t.z,m.wake>0?10:6,m.dmg*.7,{col:0xdce8ff,size:.26,life:3})}
  m.wd=(m.wd??rnd(0,TAU))+rnd(-1.4,1.4)*dt;const want=c.d>9?1:c.d<4?-1:0;moveMob(m,Math.sin(m.wd)*.6+c.ux*want,Math.cos(m.wd)*.6+c.uz*want,c.sp*(m.wake>0?1.6:.6),dt)};
{const _km=killMob;killMob=function(m,silent){if(m&&m.ring){world.remove(m.ring);m.ring=null}return _km(m,silent)}}
/* hunter who did not master the curse: at half health he turns */
AI.turncoat=function(m,dt,c){if(!m.turned&&m.hp<m.maxHp*.5){m.turned=1;m.atk=m.atkMax=.7;m.spd*=1.45;m.dmg*=1.3;const u=m.mesh.userData;if(u.wolfy)u.wolfy.visible=true;if(u.snout)u.snout.visible=true;(u.claws2||[]).forEach(q=>q.visible=true);m.mesh.scale.multiplyScalar(1.12);u.base=m.mesh.scale.x;
    addText(m.x,2.8,m.z,'Обращается!','#ffd890',1);emit(m.x,gY(m.x,m.z)+1.2,m.z,{n:40,col:0x8a96b0,col2:0xffd060,spd:4,up:2,life:.7,size:.45});SFX.roar&&SFX.roar();return}
  if(m.turned&&cd(m,'maul',dt)&&c.d<3.2&&!c.ally&&!c.npc){setCd(m,'maul',2.6);m.atk=m.atkMax=.5;m.face=Math.atan2(c.ux,c.uz);aoeCone(m.x,m.z,c.ux,c.uz,1.6,3,.45,m.dmg*1.2,{col2:0xffd060});return}
  AI.melee(m,dt,c)};

defs({
  mnWolf:{n:'Лунный волк',b:()=>beast({key:'mnw',mat:MNFUR(),col:0x9aa6c4,len:1.55,h:.66,w:.36,eye:0xbfe0ff,mane:0xc8d4f0,paw:0x3a4258,s:1.02,extra:(g,u)=>{g.add(at(glow(sph(.05,6),0xdce8ff),0,.9,.95))}}),hp:.75,dmg:.9,spd:6.8,r:.55,rng:1.3,cd:1.1,ai:'moonpack'},
  mnStag:{n:'Серебряный олень-призрак',b:()=>beast({key:'mns',mat:MNGHO(),col:0xd4e2ff,len:1.9,h:1.05,w:.38,eye:0xffffff,horns:0xe8f0ff,ears:true,paw:0xbcd0ff,s:1.15,extra:(g)=>{for(let i=0;i<6;i++)g.add(at(MS(sph(.12,8),TR(0xffffff,.35)),rnd(-.3,.3),rnd(.8,1.5),rnd(-.8,.8)))}}),hp:.85,dmg:1.05,spd:5,r:.6,rng:1.4,ai:'phantom'},
  mnSleeper:{n:'Жрица-сновидица',b:()=>hm({skin:0xdcdcea,top:0xe2e8f4,pants:0xc8d0e4,boots:0xb8c0d8,hair:0xe8ecf8,robe:0xdce4f4,robeTrim:0xa8c4ff,eye:0x8a96b0,helm:'veil',weapon:'censer',wglow:0xbcd8ff,
      extra:(g,u)=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),brMat('mncr2',()=>new THREE.MeshBasicMaterial({map:crescentTex(),color:0xdce8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));c.position.set(0,.32,.12);u.head.add(c)}}),hp:.7,dmg:.85,spd:2.8,r:.45,ai:'sleepwalk'},
  mnHunter:{n:'Проклятый охотник',b:()=>hm({skin:0xb89c86,top:0x4a4a3c,pants:0x3a3428,boots:0x2a2018,hair:0x8a8478,brow:0x6a6458,belt:0x3a2a1a,glowEyes:0xffc040,weapon:pick(['spear','axe']),wcol:0xb8c0d0,
      extra:(g,u)=>{g.add(at(MS(sph(.3,10),HS(0x7a8098,{r:1,flat:1})),0,1.46,-.05,0,0,0,[1.5,.4,1.1]));const w=new THREE.Group();w.visible=false;u.wolfy=w;g.add(w);
        w.add(at(MS(sph(.34,10),HS(0x8a92ac,{r:1,flat:1})),0,1.5,-.08,0,0,0,[1.6,.6,1.3]));u.claws2=[];[u.elbowL,u.elbowR].forEach(e=>{for(let k=0;k<3;k++){const q=at(part(cone(.018,.14,4),0xe8e0d0),(k-1)*.03,-.52,.05,Math.PI);q.visible=false;e.add(q);u.claws2.push(q)}});
        const sn=at(MS(geo('mnsnout',()=>sculptBox(.14,.1,.18,(v,hx,hy,hz)=>{if(v.z>0)v.x*=1-.5*v.z/hz})),HS(0x8a92ac,{r:1})),0,-.04,.22);sn.visible=false;u.head.add(sn);u.snout=sn}}),
    hp:1.2,dmg:1.05,spd:4.3,ai:'turncoat'},
  mnMoth:{n:'Лунный мотылёк',b:()=>flyer({key:'mnm',kind:'bat',col:0xc8d4f0,wcol:0xe0e8ff,eye:0x9ac0ff,hover:1.8,flap:22,amp:.9}),hp:.4,dmg:.6,spd:6.4,r:.4,ai:'swoop',trail:0xbcd0ff}
});
/* ---------- elite and mini-boss skills of the moon ---------- */
Object.assign(ESK,{
  /* the pack leader howls: two wolves come out of the mist and every wolf in the room is hasted */
  howlpack(m,c){m.castT=1;m.atk=m.atkMax=1;addText(m.x,3.6,m.z,'Вой!','#cfe0ff',1.2);shockwave(m.x,m.z,6,0xcfe0ff,.6);SFX.roar&&SFX.roar();
    for(let i=0;i<2;i++){const a=rnd(0,TAU),r=Math.min(A.w,A.d)*.45,x=clamp(P.x+Math.sin(a)*r,-A.w/2+1,A.w/2-1),z=clamp(P.z+Math.cos(a)*r,-A.d/2+1,A.d/2-1);timers.push({t:.6+i*.3,fn:()=>{if(m.dead||!A)return;const w=spawnMob('mnWolf',x,z);w.until=18;emit(x,gY(x,z)+.5,z,{n:20,col:0xcfe0ff,spd:2,up:1,life:.6,size:.5,grow:1})}})}
    for(const o of mobs)if(!o.dead&&o.type==='mnWolf')o.haste=Math.max(o.haste,5);return 13},
  /* three lunges in a row, each toward where the hero is going */
  packlunge(m,c){if(c.d>14)return 0;m.castT=.3;const go=i=>{if(m.dead||!P)return;const t=lead(m.x,m.z,16,.5),dx=t.x-m.x,dz=t.z-m.z,d=Math.hypot(dx,dz)||1;lineTele(m.x,m.z,dx/d,dz/d,d+1.5,1.8,.45,0xcfe0ff);
      timers.push({t:.45,fn:()=>{if(m.dead)return;m.st='skCharge';m.t=Math.min(.45,(d+1.5)/20);m.cx=dx/d;m.cz=dz/d;m.hitP=0;m.face=Math.atan2(dx,dz)}})};
    for(let i=0;i<3;i++)timers.push({t:i*.75,fn:()=>go(i)});return 8},
  /* an X of claws: two crossing slashes in front */
  moonrend(m,c){if(c.d>4.6*m.sc)return 0;m.atk=m.atkMax=.6;const a=Math.atan2(c.ux,c.uz);[-.55,.55].forEach((o,i)=>{const ux=Math.sin(a+o),uz=Math.cos(a+o);timers.push({t:i*.15,fn:()=>{if(!m.dead)aoeLine(m.x-ux*1.5,m.z-uz*1.5,ux,uz,5*m.sc,1.1,.5,m.dmg*1.05,{col:0xdce8ff,debris:0})}})});SFX.swing&&SFX.swing();return 4.5},
  /* marks the hero with a scent: in 2.2 s the leader leaps onto the mark from anywhere */
  scentmark(m,c){m.castT=.6;const tg=P;const ring=new THREE.Mesh(new THREE.RingGeometry(.8,1.1,32),bmat(0xffd060,.8,true));ring.rotation.x=-Math.PI/2;addText(P.x,3,P.z,'Метка зверя!','#ffd060',1.1);
    addFx(ring,2.2,(e,k)=>{ring.position.set(tg.x,gY(tg.x,tg.z)+.15,tg.z);ring.scale.setScalar(1+Math.sin(e.t*12)*.1+k)});
    timers.push({t:2.2,fn:()=>{if(m.dead||!P)return;m.st='skLeap';m.t=0;m.sx=m.x;m.sz=m.z;m.lx=clamp(P.x,-A.w/2+1,A.w/2-1);m.lz=clamp(P.z,-A.d/2+1,A.d/2-1);aoeCircle(m.lx,m.lz,3*m.sc,.95,m.dmg*1.5,{kb:4,kbFrom:{x:m.lx,z:m.lz},col:0xffd060,col2:0xcfe0ff,debris:0x3a4258})}});return 10},
  /* the huntress sets silver traps around the hero; a trap holds and bites */
  silvertrap(m,c){if(c.d>15)return 0;m.castT=.6;m.atk=.5;for(let i=0;i<3;i++){const a=rnd(0,TAU),r=rnd(1.6,3.4),x=clamp(P.x+Math.sin(a)*r,-A.w/2+1,A.w/2-1),z=clamp(P.z+Math.cos(a)*r,-A.d/2+1,A.d/2-1);
      const t=new THREE.Group();t.add(PM(tor(.42,.05,TAU,4,16),MNM.silver(),0,.05,0,Math.PI/2));for(let k=0;k<8;k++){const q=k/8*TAU;t.add(PM(cone(.04,.16,3),MNM.silver(),Math.cos(q)*.42,.1,Math.sin(q)*.42))}t.position.set(x,gY(x,z)+.02,z);world.add(t);let sprung=false;
      addFx(new THREE.Object3D(),9,(e,k)=>{if(sprung)return;if(k>.98){world.remove(t);return}if(P&&!P.dead&&!(P.inv>0)&&Math.hypot(P.x-x,P.z-z)<.75&&P.y<.5){sprung=true;P.rootT=Math.max(P.rootT||0,1.4);hurtPlayer(m.dmg*.9,{src:m});addText(P.x,3,P.z,'Капкан!','#e0e8ff',1.1);
        emit(x,gY(x,z)+.4,z,{n:18,col:0xe0e8ff,col2:0xff3030,spd:3,up:2,life:.5,size:.3});timers.push({t:1.2,fn:()=>world.remove(t)})}})}return 9},
  /* a weighted cord thrown at the hero: slows hard */
  bolas(m,c){if(c.d>14)return 0;m.castT=.45;const t=lead(m.x,m.z,13,.7),x=clamp(t.x,-A.w/2+1,A.w/2-1),z=clamp(t.z,-A.d/2+1,A.d/2-1);eShoot(m.x,m.z,x,z,14,0,{col:0xd8c8a0,size:.3,trail:0xd8c8a0});aoeCircle(x,z,1.7,.75,m.dmg*.8,{slow:2.4,col:0xd8c8a0,col2:0xffe0a0,debris:0,onHit:(x,z)=>emit(x,gY(x,z)+.6,z,{n:14,col:0xd8c8a0,spd:2,up:1,life:.4,size:.3})});return 5},
  /* she turns into a wolf for a moment and leaps away and back at the hero */
  shiftleap(m,c){if(c.d<3||c.d>14)return 0;return ESK.leap(m,c)},
  /* the sentinel's lens gathers moonlight: a thin beam follows the hero, then locks and burns */
  lensbeam(m,c){if(c.d>18)return 0;m.castT=1.6;m.atk=m.atkMax=1.6;const st={a:Math.atan2(c.ux,c.uz)};const line=new THREE.Mesh(new THREE.PlaneGeometry(.18,18),bmat(0xdce8ff,.5,true));line.rotation.x=-Math.PI/2;
    addFx(line,1.2,(e,k)=>{if(P&&k<.8){const a=Math.atan2(P.x-m.x,P.z-m.z);st.a+=Math.atan2(Math.sin(a-st.a),Math.cos(a-st.a))*Math.min(1,dt60()*.12)}line.rotation.z=-st.a;line.position.set(m.x+Math.sin(st.a)*9,gY(m.x,m.z)+.2,m.z+Math.cos(st.a)*9);line.material.opacity=.3+.6*k});
    timers.push({t:1.25,fn:()=>{if(!m.dead)sweepBeam(m.x,m.z,st.a,st.a,.5,18,1.2,m.dmg*2.4,0xdce8ff,{h:1.2})}});return 6},
  /* a ring of moonlight runs out from the sentinel, with gaps */
  eclipsering(m,c){m.castT=.7;ringWave(m.x,m.z,1,16,9,1.1,m.dmg*1.2,0xcfe0ff);return 7},
  /* shards fall in a crescent around the hero (the open side of the crescent is safe) */
  crescentfall(m,c){if(c.d>18)return 0;m.castT=.9;const a0=rnd(0,TAU);for(let i=0;i<7;i++){const a=a0+i/6*Math.PI*1.4,x=clamp(P.x+Math.sin(a)*2.6,-A.w/2+1,A.w/2-1),z=clamp(P.z+Math.cos(a)*2.6,-A.d/2+1,A.d/2-1);
      aoeCircle(x,z,1.5,.9+i*.08,m.dmg,{col:0xdce8ff,col2:0xffffff,debris:0x8a96b0,onHit:(x,z)=>lightColumn(x,z,.8,0xdce8ff,.35)})}return 6},
  /* the first priestess sings a lullaby over the hero: stay inside and you sleep */
  lullaby(m,c){if(c.d>16)return 0;m.castT=1;m.atk=m.atkMax=.8;const x=P.x,z=P.z,R=3.4;banner('Колыбельная','Выйди из круга, пока не уснул');
    const d=decal(x,z,R*2,crescentTex(),0xcfe0ff,.6);addFx(new THREE.Object3D(),2.4,(e,k)=>{d.rotation.z+=.01;d.material.opacity=.3+.5*k});
    timers.push({t:2.4,fn:()=>{world.remove(d);if(m.dead||!P)return;if(Math.hypot(P.x-x,P.z-z)<R&&enemyCanHit()){P.rootT=Math.max(P.rootT||0,2);hurtPlayer(m.dmg*1.2,{src:m});addText(P.x,3,P.z,'Уснул!','#cfe0ff',1.3)}shockwave(x,z,R,0xcfe0ff,.5)}});return 9},
  /* the lake answers her: silver tides roll across the room, with a gap */
  tidecall(m,c){m.castT=.9;const a=rnd(0,TAU),ux=Math.sin(a),uz=Math.cos(a),L=Math.max(A.w,A.d);movingWave(P.x-ux*L*.55,P.z-uz*L*.55,ux,uz,L*1.1,L,10,m.dmg*1.3,0xa8c4ff,{h:1.1,warn:1});banner('Прилив','Ищи брешь в волне');return 10},
  /* she raises a reflection of the hero from the water: it fights with the hero's own speed */
  reflection(m,c){m.castT=1;const a=rnd(0,TAU),x=clamp(P.x+Math.sin(a)*4,-A.w/2+1,A.w/2-1),z=clamp(P.z+Math.cos(a)*4,-A.d/2+1,A.d/2-1);const r=spawnMob('mnReflection',x,z);r.hp=r.maxHp=m.maxHp*.14;r.dmg=m.dmg*.7;r.until=14;
    emit(x,gY(x,z)+1,z,{n:30,col:0xbcd0ff,spd:3,up:2,life:.6,size:.5,grow:1});addText(x,3,z,'Отражение','#bcd0ff',1);return 14},
  /* crescents spin out of her hands and come back */
  crescentnova(m,c){m.castT=.8;for(let i=0;i<6;i++){const a=i/6*TAU+rnd(0,.5);mnCrescent(m,m.x,m.z,a,8,m.dmg*.9,1)}return 7}
});
function dt60(){return 1}
/* a crescent blade that flies out along a curve and returns to the caster */
function mnCrescent(m,x0,z0,a,R,dmg,turn){const g=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),brMat('mncrb',()=>new THREE.MeshBasicMaterial({map:crescentTex(),color:0xe8f0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})));g.rotation.x=-Math.PI/2;let hit=0,last=-1;
  addFx(g,1.8,(e,k)=>{const q=k<.5?k*2:2-k*2,ang=a+turn*k*2.2,r=R*Math.sin(q*Math.PI/2),ox=typeof x0==='function'?x0():(m&&!m.dead?m.x:x0),oz=typeof z0==='function'?z0():(m&&!m.dead?m.z:z0),x=ox+Math.sin(ang)*r,z=oz+Math.cos(ang)*r;
    g.position.set(x,gY(x,z)+1,z);g.rotation.z+=.3;if(Math.random()<.5)emit(x,gY(x,z)+1,z,{col:0xdce8ff,spd:.3,up:.2,life:.3,size:.3});const ph=k<.5?0:1;if(ph!==last){last=ph;hit=0}
    if(!hit&&enemyCanHit()&&Math.hypot(P.x-x,P.z-z)<1+P.r){hit=1;hurtPlayer(dmg,{})}})}
defs({mnReflection:{n:'Отражение',b:()=>{const g=hm({skin:0xa8b8e0,top:0x8a9ad0,pants:0x7a8ac0,boots:0x6a7ab0,hair:0xc8d4f0,noFace:1,weapon:'sword',wcol:0xdce8ff});g.traverse(c=>{if(c.isMesh){c.material=TR(0xbcd0ff,.45)}});return g},hp:1,dmg:1.2,spd:6.4,r:.5,ai:'melee',gold:0}});
defs({
  mnAlpha:E({n:'Вожак стаи',b:()=>beast({key:'mna',mat:HS(0x6a7290,{r:.85}),col:0x6a7290,len:2.1,h:.9,w:.5,eye:0xffd060,mane:0xd8e0f4,paw:0x2a3040,s:1.6,extra:(g,u)=>{u.head.add(at(part(box(.02,.2,.02),0xe8d8c8),.12,.12,.2,0,0,.4));g.add(at(glow(sph(.06,6),0xffd060),0,1.35,1.45))}}),
    hp:30,dmg:2.2,spd:5.6,r:1.2,rng:2.2,sk:['howlpack','packlunge','moonrend','scentmark'],col:0xcfe0ff,debris:0x3a4258}),
  mnHuntress:E({n:'Охотница-оборотень',b:()=>hm({skin:0xc8a890,top:0x3a4a3a,pants:0x2a3226,boots:0x2a2018,hair:0xc8c0b0,glowEyes:0xffc040,weapon:'bow',wcol:0x5a4028,cape:0x5a6a7a,bulk:1.05,s:1.4}),
    hp:24,dmg:2,spd:4.6,style:'range',sk:['silvertrap','bolas','shiftleap','crescentfall'],col:0xd8c8a0,cd:1.7}),
  mnSentinel:E({n:'Лунный страж',b:()=>{const g=golem({kind:'marble',s:1.6});const lens=new THREE.Mesh(new THREE.CircleGeometry(.32,24),brMat('mnlens',()=>new THREE.MeshStandardMaterial({color:0xe8f0ff,emissive:0xbcd8ff,emissiveIntensity:1.4,roughness:.05,metalness:.6})));lens.position.set(0,1.75,.42);g.add(lens);return g},
    hp:34,dmg:2.2,spd:3.2,r:1.3,guard:1,sk:['lensbeam','eclipsering','crescentfall','slam'],col:0xdce8ff,debris:0x8a96b0}),
  mnPriestess:MB({n:'Первая жрица',b:()=>hm({skin:0xe4e0ec,top:0xe8eef8,pants:0xd0d8ec,boots:0xc0c8dc,hair:0xf0f2fa,robe:0xe0e8f6,robeTrim:0xbcd8ff,glowEyes:0xbcd8ff,helm:'veil',weapon:'staff',wcol:0xd8e0f0,wglow:0xdce8ff,cape:0xc8d4ec,s:1.7,
      extra:(g,u)=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(.6,.6),brMat('mncr3',()=>new THREE.MeshBasicMaterial({map:crescentTex(),color:0xe8f0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})));c.position.set(0,.45,-.1);u.head.add(c);u.cres=c}}),
    hp:50,style:'range',sk:['lullaby','tidecall','reflection','crescentnova'],col:0xcfe0ff,cd:1.6,spd:3.6})
});
/* names for the training lists and the codex */
if(typeof RU_BOSS!=='undefined')RU_BOSS.selena='Селена, Лунный Зверь';
