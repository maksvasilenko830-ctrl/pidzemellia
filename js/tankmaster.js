/* Visual remaster, stage 1: the Tank as the reference hero.
   Blue-steel segmented armour with layered pauldrons, rivets, straps, gorget, faulds, heavy gauntlets and sabatons;
   a large convex heater shield with a riveted rim, a sun crest and battle marks; reactive-armour spikes that grow with stacks;
   per-skill effects from the spec. Mechanics are untouched. */
const TKM={on:true};
const tkSteel=()=>brMat('tkSteel',()=>new THREE.MeshStandardMaterial({color:0x8a9fc2,roughness:.28,metalness:.82,envMap:typeof ENVTEX!=='undefined'?ENVTEX:null,envMapIntensity:.85,emissive:0x0a1830,emissiveIntensity:1}));
const tkSteelD=()=>brMat('tkSteelD',()=>{const m=tkSteel().clone();m.side=THREE.DoubleSide;return m});
const tkDark=()=>brMat('tkDark',()=>new THREE.MeshStandardMaterial({color:0x3c4a66,roughness:.35,metalness:.78,envMap:typeof ENVTEX!=='undefined'?ENVTEX:null,envMapIntensity:.6}));
const tkGold=()=>brMat('tkGold',()=>new THREE.MeshStandardMaterial({color:0xd9ab4a,roughness:.3,metalness:.9,envMap:typeof ENVTEX!=='undefined'?ENVTEX:null,envMapIntensity:.9}));
const tkLea=()=>brMat('tkLea',()=>new THREE.MeshStandardMaterial({color:0x5a341c,roughness:.8,metalness:.05}));
const tkSpikeM=()=>brMat('tkSpike',()=>new THREE.MeshStandardMaterial({color:0xbfe2ff,emissive:0x4a9aff,emissiveIntensity:1.4,roughness:.2,metalness:.6}));
function tkMesh(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.castShadow=true;return o}
/* the shield's painted face: blue field, gold sun crest, scratches and dents */
let _tkFace=null;function tkFaceTex(){if(_tkFace)return _tkFace;const c=document.createElement('canvas');c.width=256;c.height=320;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,320);gr.addColorStop(0,'#2f4f8a');gr.addColorStop(1,'#172a52');g.fillStyle=gr;g.fillRect(0,0,256,320);
  g.fillStyle='rgba(255,255,255,.06)';g.fillRect(0,0,128,320);
  g.save();g.translate(128,150);g.fillStyle='#d9ab4a';g.strokeStyle='#7a5a1a';g.lineWidth=3;for(let i=0;i<16;i++){g.rotate(TAU/16);g.beginPath();g.moveTo(0,-34);g.lineTo(9,-34);g.lineTo(0,i%2?-78:-96);g.lineTo(-9,-34);g.closePath();g.fill();g.stroke()}
  g.beginPath();g.arc(0,0,36,0,TAU);g.fill();g.stroke();g.fillStyle='#f6d88a';g.beginPath();g.arc(-8,-8,14,0,TAU);g.fill();g.restore();
  let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<26;i++){const x=r()*256,y=r()*320,l=10+r()*40,a=r()*TAU;g.strokeStyle=`rgba(${r()<.5?'230,235,255':'10,15,30'},${.25+r()*.35})`;g.lineWidth=1+r()*1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  for(let i=0;i<7;i++){const x=r()*256,y=r()*320,R=6+r()*12,gg=g.createRadialGradient(x,y,1,x,y,R);gg.addColorStop(0,'rgba(0,0,10,.45)');gg.addColorStop(1,'rgba(0,0,10,0)');g.fillStyle=gg;g.beginPath();g.arc(x,y,R,0,TAU);g.fill()}
  _tkFace=new THREE.CanvasTexture(c);CACHED.add(_tkFace);return _tkFace}
/* large convex heater shield in the old shield's frame (face toward +y) */
function tkShield(){const W=.43,Ht=.47,Hb=.64,bend=(x,y)=>.13*(1-Math.pow(x/W,2))*(1-.25*Math.pow(y/Hb,2)),grp=new THREE.Group();
  const sh=new THREE.Shape();sh.moveTo(-W,Ht);sh.quadraticCurveTo(0,Ht+.06,W,Ht);sh.bezierCurveTo(W,.02,W*.78,-Hb*.55,0,-Hb);sh.bezierCurveTo(-W*.78,-Hb*.55,-W,.02,-W,Ht);
  const ex=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelThickness:.02,bevelSize:.025,bevelSegments:2,curveSegments:18}),P_=ex.attributes.position;
  for(let i=0;i<P_.count;i++){const x=P_.getX(i),y=P_.getY(i);P_.setZ(i,P_.getZ(i)+bend(x,y))}ex.computeVertexNormals();
  const tex=tkFaceTex();tex.repeat.set(1/(2*W),1/(Ht+Hb+.06));tex.offset.set(.5,Hb/(Ht+Hb+.06));
  const face=brMat('tkFace',()=>new THREE.MeshStandardMaterial({map:tex,roughness:.55,metalness:.35}));const shM=new THREE.Mesh(ex,[face,tkDark()]);shM.castShadow=true;grp.add(shM);
  const back=new THREE.Mesh(new THREE.ShapeGeometry(sh,12),tkDark());back.position.z=-.024;back.scale.setScalar(.97);back.rotation.y=Math.PI;back.scale.x*=-1;grp.add(back);
  const pts=sh.getSpacedPoints(64).map(p=>new THREE.Vector3(p.x*1.02,p.y*1.02,.07+bend(p.x,p.y)));const rim=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),96,.026,6,true),tkGold());rim.castShadow=true;grp.add(rim);
  const inner=sh.getSpacedPoints(20);inner.forEach(p=>{const x=p.x*.9,y=p.y*.9;grp.add(tkMesh(new THREE.SphereGeometry(.018,6,5),tkSteel(),x,y,.075+bend(x,y)))});
  const boss=tkMesh(new THREE.SphereGeometry(.07,14,8,0,TAU,0,Math.PI/2),tkGold(),0,.06,.075+bend(0,.06),Math.PI/2,0,0);grp.add(boss);
  [[-.2,.32],[.2,.32]].forEach(([x,y])=>grp.add(tkMesh(new THREE.BoxGeometry(.05,.18,.02),tkLea(),x,y,-.05)));
  /* grow-with-stacks spikes on the rim */
  const spikes=[];for(let i=0;i<6;i++){const p=sh.getPointAt(i/6+.04),sp=tkMesh(new THREE.ConeGeometry(.018,.16,5),tkSpikeM(),p.x*1.06,p.y*1.06,.08+bend(p.x,p.y));const a=Math.atan2(p.y,p.x);sp.rotation.z=a-Math.PI/2;sp.visible=false;grp.add(sp);spikes.push(sp)}
  ex.rotateX(0);grp.rotation.x=-Math.PI/2;return {grp,spikes}}
{const _b=CLASSES.tank.build;CLASSES.tank.build=function(...a){const g=_b(...a),u=g.userData;try{
  /* blue steel instead of plain grey: retint this model's steel parts */
  g.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material)||!o.material.color)return;const h=o.material.color.getHex();if(h===0x8f99a7)o.material=tkSteel();else if(h===0x4f5664)o.material=tkDark();else if(h===0xd9ab4a)o.material=tkGold()});
  const spikes=[];
  /* layered pauldrons: cap, three lames, rivets, a strap; two hidden spikes each */
  [[u.armL,-1],[u.armR,1]].forEach(([arm,s])=>{if(!arm)return;const cap=tkMesh(new THREE.SphereGeometry(.2,16,10,0,TAU,0,Math.PI*.5),tkSteel(),s*.035,.035,0,0,0,s*.25,1.25,.85,1.18);arm.add(cap);
    arm.add(tkMesh(new THREE.TorusGeometry(.2,.012,5,24,Math.PI),tkGold(),s*.035,.035,0,Math.PI/2,0,s*.25,1.25,1.18,1));
    for(let k=0;k<3;k++){const r=.2-k*.016,y=-.04-k*.062,l=tkMesh(new THREE.CylinderGeometry(r,r+.014,.07,18,1,true,0,Math.PI),tkSteelD(),s*.035,y,0,0,0,0,s,1,1.05);arm.add(l);
      const pts=[];for(let j=0;j<=16;j++){const th=j/16*Math.PI;pts.push(new THREE.Vector3(s*(Math.sin(th)*(r+.016)+.035),y-.035,Math.cos(th)*(r+.016)*1.05))}arm.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.008,4,false),tkGold()))}
    for(let i=0;i<5;i++){const an=(i/4-.5)*2.2;arm.add(tkMesh(new THREE.SphereGeometry(.016,6,5),tkGold(),s*.035+Math.sin(an)*.2*1.2*(s>0?1:-1)*0+Math.cos(an+Math.PI/2)*0,.03,Math.cos(an)*.22,0,0,0))}
    for(let i=0;i<2;i++){const sp=tkMesh(new THREE.ConeGeometry(.022,.2,5),tkSpikeM(),s*(.08+i*.06),.17,-.02+i*.05,0,0,-s*(.35+i*.2));sp.visible=false;arm.add(sp);spikes.push(sp)}});
  /* gorget, faulds, chest strap with a buckle */
  if(u.neck)u.neck.add(tkMesh(new THREE.TorusGeometry(.15,.04,8,22),tkSteel(),0,-.02,0,Math.PI/2,0,0,1,1,.7),tkMesh(new THREE.TorusGeometry(.17,.012,5,22),tkGold(),0,-.05,0,Math.PI/2,0,0,1,1,.7));
  /* faulds wrap the front and the flanks only, so nothing pokes through the cape behind */
  if(u.spine){const L=4.1;for(let k=0;k<3;k++){u.spine.add(tkMesh(new THREE.CylinderGeometry(.275-k*.006,.285-k*.006,.055,22,1,true,-L/2,L),tkSteel(),0,.08-k*.06,0));u.spine.add(tkMesh(new THREE.TorusGeometry(.286-k*.006,.006,4,24,L),tkGold(),0,.052-k*.06,0,Math.PI/2,0,Math.PI/2-L/2))}}
  if(u.chest){const st=new THREE.Mesh(curveGeo([[-.24,.34,.12],[-.08,.22,.26],[.1,.05,.27],[.24,-.12,.16]],.035,.035,16,5),tkLea());st.castShadow=true;u.chest.add(st);u.chest.add(tkMesh(new THREE.BoxGeometry(.07,.06,.03),tkGold(),.02,.13,.285,0,0,.6))}
  /* heavy gauntlet cuffs and sabatons */
  [u.handL,u.handR].forEach(h=>{if(h)h.add(tkMesh(new THREE.CylinderGeometry(.075,.06,.1,12,1,true),tkSteel(),0,.07,0))});
  [u.footL,u.footR].forEach(f=>{if(!f)return;for(let k=0;k<3;k++)f.add(tkMesh(new THREE.BoxGeometry(.15-k*.01,.035,.07),tkSteel(),0,.07-k*.015,.05+k*.06,-.25));f.add(tkMesh(new THREE.SphereGeometry(.07,10,6,0,TAU,0,Math.PI/2),tkSteel(),0,.02,.24,Math.PI/2,0,0,1.1,1,.8))});
  /* the new shield replaces the round one inside the same frame, so every effect that uses it still works */
  if(u.shieldIn){u.shieldIn.children.slice().forEach(c=>u.shieldIn.remove(c));const S_=tkShield();S_.grp.scale.setScalar(1.12);u.shieldIn.add(S_.grp);u.tkShield=S_.grp;S_.spikes.forEach(s=>spikes.push(s))}
  u.tkSpikes=spikes;
  }catch(e){console.error('tank remaster',e)}return g}}

/* ===== passive «Реактивна броня»: pulse through the armour, spikes grow with stacks, a metal glint to the attacker ===== */
TKM.pulse=0;
{const _hp=hurtPlayer;hurtPlayer=function(d,o={}){const before=P&&!P.dead?P.hp:null,inv=P&&P.inv>0;const r=_hp(d,o);try{if(before!=null&&!inv&&P&&P.cls==='tank'&&P.hp<before){const fr=(before-P.hp)/Math.max(1,P.maxHp);
  /* light blows ripple the plates, heavy ones flare them and rock him back */
  TKM.pulse=Math.max(TKM.pulse,Math.min(1,.55+fr*6));TKM.flinch=Math.max(TKM.flinch||0,fr>.06?1:.4);
  const s=o.src&&!o.src.dead?o.src:null;if(s&&P.lv[0]>0){const u=P.mesh.userData,v=new THREE.Vector3();(u.shieldIn||P.mesh).getWorldPosition(v);afxBolt(v.x,v.y,v.z,s.x,gY(s.x,s.z)+1,s.z,0xe8f4ff,.18,.12,.08);afxPuff('spark',s.x,gY(s.x,s.z)+1.1,s.z,.5,0xbfe2ff,.2,{})}
  if(P.buff&&P.buff.wall>0){const s2=o.src||nearest(P.x,P.z,1,8)[0];if(s2){const a=Math.atan2(s2.x-P.x,s2.z-P.z),cx=P.x+Math.sin(a)*.9,cz=P.z+Math.cos(a)*.9;for(let i=0;i<8;i++)afxPuff('spark',cx,gY(cx,cz)+1.1,cz,.3,0xffffff,.25,{vx:Math.sin(a+rnd(-1,1))*5,vy:rnd(1,3),vz:Math.cos(a+rnd(-1,1))*5});
    afxSoftRing(s2.x,s2.z,1.2,0x9cc4ff,.3,{s0:.4,s1:1.2,a:.9})}}}}catch(e){}return r}}
{const _up=update;update=function(dt){_up(dt);try{const sm=tkSteel();if(TKM.pulse>0){TKM.pulse=Math.max(0,TKM.pulse-dt*4);sm.emissive.setRGB(.04+.25*TKM.pulse,.09+.45*TKM.pulse,.19+.8*TKM.pulse);tkSteelD().emissive.copy(sm.emissive)}else if(sm.emissive.r>.05){sm.emissive.setRGB(.04,.09,.19);tkSteelD().emissive.copy(sm.emissive)}
  if(P&&!P.dead&&P.cls==='tank'&&P.mesh){const u=P.mesh.userData;if(u.tkSpikes){const mx=[10,20,30,40][Math.max(0,P.lv[0]-1)]||10,n=P.lv[0]>0?Math.round(u.tkSpikes.length*Math.min(1,(P.stacks||[]).length/mx)):0;u.tkSpikes.forEach((s,i)=>{s.visible=i<n})}
    if(P.buff&&P.buff.wall>0&&Math.random()<.12){const v=new THREE.Vector3();(u.shieldIn||P.mesh).getWorldPosition(v);afxPuff('glow',v.x+rnd(-.3,.3),v.y+rnd(-.3,.4),v.z+rnd(-.3,.3),.5,0xe8f6ff,.18,{})}}
  }catch(e){}}}
if(typeof HVZ!=='undefined')HVZ.noTank=true;

/* ===== skills ===== */
/* C: the armour locks segment by segment, rising from the boots to the helmet */
/* V: a shield-shaped imprint, radial cracks, a dust column, flying debris and a burning crater at the landing */
let _tkImp=null;function tkImprintTex(){if(_tkImp)return _tkImp;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='rgba(0,0,0,0)';g.fillRect(0,0,128,128);
  g.fillStyle='rgba(20,12,8,.85)';g.beginPath();g.moveTo(30,22);g.quadraticCurveTo(64,16,98,22);g.bezierCurveTo(98,64,86,92,64,112);g.bezierCurveTo(42,92,30,64,30,22);g.fill();g.strokeStyle='rgba(255,140,40,.9)';g.lineWidth=4;g.stroke();
  _tkImp=new THREE.CanvasTexture(c);CACHED.add(_tkImp);return _tkImp}
TKM.slam=null;
{const _us=useSkill;useSkill=function(i){const pre=P?{c:P.cds[i+1],n:P.chg&&P.chg[i+1]?P.chg[i+1].n:null}:null;const r=_us(i);try{if(!P||!pre||P.cls!=='tank')return r;const cast=pre.n!=null?(P.chg[i+1]&&P.chg[i+1].n!==pre.n):(P.cds[i+1]!==pre.c&&P.cds[i+1]>0);if(!cast)return r;
  /* C: each armour segment clamps shut in turn, boots → greaves → faulds → chest → pauldrons → helm, a ring closing on it with a spark */
  if(i===2){const H=[.12,.45,.85,1.15,1.45,1.78],R=[.42,.36,.4,.44,.52,.3];H.forEach((h,k)=>timers.push({t:k*.075,fn:()=>{if(!P)return;
      const rg=new THREE.Mesh(new THREE.TorusGeometry(1,.035,6,36),new THREE.MeshBasicMaterial({color:0xdff0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));rg.rotation.x=Math.PI/2;scene.add(rg);
      let sp=false;addFx(rg,.34,(e,kk)=>{const t=e.t,c=Math.min(1,t/.1),r=R[k]*(2.2-1.2*c*c);rg.position.set(P.x,gY(P.x,P.z)+h,P.z);rg.scale.set(r,r,1);rg.material.opacity=t<.1?.55+.45*c:Math.max(0,1-(t-.1)/.24);
        if(!sp&&t>=.1){sp=true;for(let q=0;q<2;q++){const an=(P.mesh?P.mesh.rotation.y:0)+(q?1:-1)*1.57;afxPuff('spark',P.x+Math.sin(an)*R[k],gY(P.x,P.z)+h,P.z+Math.cos(an)*R[k],.32,0xffffff,.18,{vx:Math.sin(an)*2,vy:1,vz:Math.cos(an)*2})}}})}}));TKM.pulse=1}
  if(i===3)TKM.slam={t:0,maxY:0}}catch(e){}return r}}
{const _up=update;update=function(dt){_up(dt);try{const s=TKM.slam;if(!s||!P)return;s.t+=dt;s.maxY=Math.max(s.maxY,P.y||0);if(s.t>2.2){TKM.slam=null;return}
  if(s.maxY>.4&&(P.y||0)<.05){TKM.slam=null;const x=P.x,z=P.z,y=gY(x,z),a=P.mesh.rotation.y;
    fxDecal(x,z,3,tkImprintTex(),0xffffff,.95,a);fxDecal(x,z,7,crackTex(),0x1a1008,.9,rnd(0,TAU));
    for(let i=0;i<14;i++)afxPuff('cloud',x+rnd(-.6,.6),y+.3+i*.25,z+rnd(-.6,.6),1.3,0xb8a888,1.1,{vy:2+i*.15});
    for(let i=0;i<18;i++){const an=rnd(0,TAU),sp=rnd(4,9);emit(x,y+.4,z,{col:0x5a4a3a,col2:0x2a2018,spd:0,dx:Math.sin(an)*sp,dz:Math.cos(an)*sp,vy:rnd(4,8),life:.9,size:.3,grav:16})}
    const o=new THREE.Object3D();scene.add(o);addFx(o,2.6,(e,k)=>{if(Math.random()<.6){const an=rnd(0,TAU),r=rnd(1,1.6);afxPuff('flame',x+Math.sin(an)*r,y+.2,z+Math.cos(an)*r,.5,0xff7a20,.5,{vy:1.4})}if(Math.random()<.3)afxPuff('cloud',x+rnd(-1,1),y+.4,z+rnd(-1,1),.6,0x2a2420,.8,{vy:1})})}}catch(e){}}}

/* ===== any stunned enemy gets stars over its head (bosses have their own) ===== */
const STUN={pool:[],live:new Map()};
function stunStars(){const g=new THREE.Group();for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bfxSpikeTex(),color:0xffe080,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));s.scale.setScalar(.38);g.add(s)}return g}
{const _up=update;update=function(dt){_up(dt);try{const t=performance.now()/1000;for(const m of mobs){const on=!m.dead&&m.stun>0&&!(m.def&&(m.def.boss||m.def.mini||m.def.prop))&&m.mesh;let g=STUN.live.get(m);
    if(on){if(!g){g=STUN.pool.pop()||stunStars();scene.add(g);STUN.live.set(m,g)}const h=(m.r||.6)*2.2+.9;g.position.set(m.x,gY(m.x,m.z)+(m.y||0)+h,m.z);g.children.forEach((s,i)=>{const a=t*4+i/3*TAU;s.position.set(Math.cos(a)*.4,Math.sin(t*6+i)*.05,Math.sin(a)*.4);s.material.rotation=t*5})}
    else if(g){scene.remove(g);STUN.live.delete(m);STUN.pool.push(g)}}
  for(const [m,g] of STUN.live)if(!mobs.includes(m)){scene.remove(g);STUN.live.delete(m);STUN.pool.push(g)}}catch(e){}}}
{const _cw=clearWorld;clearWorld=function(){for(const [m,g] of STUN.live){scene.remove(g);STUN.pool.push(g)}STUN.live.clear();TKM.slam=null;_cw()}}

/* ===== a heavy body: weighty gait and footfalls, a shield with inertia, follow-through after the spin, a crouch, lean and brake on the dash,
   a wide stance in the wall, a stronger flinch from heavy blows ===== */
if(typeof R2STYLE!=='undefined'&&R2STYLE.tank)Object.assign(R2STYLE.tank,{turn:9,bob:.07,stance:.13,crouch:.31,armSwing:.27,lean:.13});
TKM.m={step:null,spin:false,stopT:9,dash:null,brakeT:9,brake:null,shz:0,shzv:0,shy:0,shyv:0};TKM.flinch=0;
const TKV=new THREE.Vector3();
function tkImpact(x,y,z,ux,uz){afxPuff('glow',x,y,z,1.9,0xffffff,.14,{});afxPuff('glow',x,y,z,1.1,0x9cc4ff,.3,{});afxSoftRing(x,z,2.4,0xd8ecff,.32,{s0:.25,s1:1.25,a:1});
  const a0=Math.atan2(ux,uz);for(let i=0;i<14;i++){const a=a0+rnd(-1.1,1.1),s=rnd(5,10);afxPuff('spark',x,y,z,.28,i%3?0xffffff:0xffd27a,.28,{vx:Math.sin(a)*s,vy:rnd(1,5),vz:Math.cos(a)*s})}shake(.16)}
{const _up=update;update=function(dt){_up(dt);try{if(!P||!P.mesh||P.cls!=='tank')return;const u=P.mesh.userData,s2=u.s2,M=TKM.m;
  /* old code tilts the root every frame of Iron Wall; rig-2 heroes lean with the body bone, so the root stays upright (or he rolls over) */
  if(u.rig2&&!P.dead&&P.deathT==null)P.mesh.rotation.x=0;
  if(P.dead||!s2||!u.body)return;const low=typeof PREFS!=='undefined'&&PREFS.quality==='low',gy=gY(P.x,P.z);
  /* footfalls: a puff of dust under each heavy step */
  const st=Math.floor(s2.ph/Math.PI);if(M.step==null)M.step=st;
  if(st!==M.step){M.step=st;if(s2.mv>.6&&s2.spd>1.6&&!low){const f=st%2?u.footL:u.footR;if(f){f.getWorldPosition(TKV);afxPuff('cloud',TKV.x,gY(TKV.x,TKV.z)+.08,TKV.z,.3+.06*Math.min(2,s2.spd/3),0xb8a888,.45,{vy:.2,alpha:.55})}}}
  /* Z: a heavy stop — dust, the shield's edge striking sparks, the body carried on by its weight and settling back */
  const spinning=P.spin>0;
  if(M.spin&&!spinning){M.stopT=0;dustPuff(P.x,P.z,10,0xa89878,1.1);afxSoftRing(P.x,P.z,2,0xd8c8a8,.45,{s0:.3,s1:1.1,a:.8});
    if(u.shieldIn){const b=r2At(u.shieldIn,0,0,.7),bx=b.x,by=b.y,bz=b.z;for(let i=0;i<8;i++)afxPuff('spark',bx,by,bz,.26,0xffe0a0,.25,{vx:rnd(-3,3),vy:rnd(1,3),vz:rnd(-3,3)})}shake(.1)}
  M.spin=spinning;
  if(M.stopT<.8){M.stopT+=dt;const t=M.stopT,e=Math.exp(-5.5*t),in_=Math.min(1,t*14);u.body.rotation.y+=.5*e*Math.sin(10*t);u.body.position.y-=.1*e*in_;u.spine.rotation.x+=.18*e*in_}
  /* X: crouch at the launch, a hard lean into the charge, dust and scraping sparks behind, a metal flash and shockwave on every body he hits */
  const d=P.dash&&P.dash.roll?P.dash:null;
  if(d){const p=clamp(1-d.t/d.T,0,1),c=p<.2?p/.2:1,ux=d.vx/30,uz=d.vz/30;M.dash={ux,uz};
    u.body.position.y-=.12*(p<.2?Math.sin(p/.2*Math.PI/2):1-.4*(p-.2));u.body.rotation.x+=.32*c;
    if(!low){afxPuff('cloud',P.x-ux*.8+rnd(-.2,.2),gy+.25,P.z-uz*.8+rnd(-.2,.2),.75,0xb8a888,.5,{vy:.4,vx:-ux*2,vz:-uz*2,alpha:.7});
      for(const f of [u.footL,u.footR])if(f&&Math.random()<.7){f.getWorldPosition(TKV);afxPuff('spark',TKV.x,gy+.06,TKV.z,.2,0xffc070,.2,{vx:-ux*4+rnd(-1,1),vy:rnd(.5,2),vz:-uz*4+rnd(-1,1)})}}
    const seen=d._tk||(d._tk=new Set());for(const m of d.hit)if(!seen.has(m)){seen.add(m);tkImpact(m.x,gY(m.x,m.z)+1,m.z,ux,uz)}}
  else if(M.dash){const b=M.dash;M.dash=null;M.brakeT=0;for(let i=0;i<5;i++)afxPuff('cloud',P.x+b.ux*(.4+i*.25),gy+.2,P.z+b.uz*(.4+i*.25),.6,0xb8a888,.6,{vy:.4,vx:b.ux*3,vz:b.uz*3,alpha:.6})}
  if(M.brakeT<.5){M.brakeT+=dt;const e=Math.exp(-8*M.brakeT),in_=Math.min(1,M.brakeT*20);u.body.rotation.x-=.22*e*in_;u.body.position.y-=.06*e}
  /* C: feet planted wide behind the shield */
  if(P.buff&&P.buff.wall>0){u.legL.rotation.z-=.1;u.legR.rotation.z+=.1}
  /* heavy blows rock him back */
  if(TKM.flinch>0){TKM.flinch=Math.max(0,TKM.flinch-dt*4);const f=TKM.flinch;u.spine.rotation.x-=.3*f*f;u.body.position.y-=.05*f;if(u.neck)u.neck.rotation.x-=.15*f}
  /* the shield has weight: it lags behind turns and starts, swings with the stride and settles */
  if(u.tkShield){const wall=P.buff&&P.buff.wall>0,free=(1-(s2.grab||0))*(wall||(P.ch&&P.ch.type==='slam')?0:1),tz=free*(clamp(-s2.turn*.05,-.3,.3)+Math.sin(s2.ph*2)*.05*s2.mv),ty=free*clamp(s2.acc*.006,-.15,.15);
    M.shzv+=((tz-M.shz)*70-M.shzv*9)*dt;M.shz+=M.shzv*dt;M.shyv+=((ty-M.shy)*60-M.shyv*9)*dt;M.shy+=M.shyv*dt;u.tkShield.rotation.z=M.shz;u.tkShield.rotation.y=M.shy}
  r2Follow(P.mesh,u,P);
}catch(e){}}}

/* Z: three heavy revolutions, each with its own steel arc, sparks where the shield meets a body, and dust at the feet (in step with the damage pulses) */
/* the arc: a crescent band with angular UVs, a solid steel-white swoosh (readable on bright grass) plus an additive sheen */
let _tkArcGeo=null;function tkArcGeo(){if(_tkArcGeo)return _tkArcGeo;const r0=1.05,r1=2.15,L=4.4,g=new THREE.RingGeometry(r0,r1,72,3,0,L),p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){let a=Math.atan2(p.getY(i),p.getX(i));if(a<0)a+=TAU;if(a>L+.01)a=0;uv.setXY(i,clamp(a/L,0,1),(Math.hypot(p.getX(i),p.getY(i))-r0)/(r1-r0))}
  uv.needsUpdate=true;CACHED.add(g);_tkArcGeo=g;return g}
let _tkArcTex=null;function tkArcTex(){if(_tkArcTex)return _tkArcTex;const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d'),im=g.createImageData(256,64);
  for(let y=0;y<64;y++){const v=y/63;for(let x=0;x<256;x++){const u=x/255,head=Math.pow(u,1.7)*(u>.96?(1-u)/.04*.7+.3:1),edge=Math.exp(-Math.pow((v-.9)/.07,2)),body=Math.pow(v,2.2)*.55;
    const a=Math.min(1,head*(edge+body)),w=edge*.9+.1,o=(y*256+x)*4;im.data[o]=200+55*w;im.data[o+1]=215+40*w;im.data[o+2]=255;im.data[o+3]=255*a}}
  g.putImageData(im,0,0);_tkArcTex=new THREE.CanvasTexture(c);CACHED.add(_tkArcTex);return _tkArcTex}
function tkArc(T){if(!P||!P.mesh)return;const tex=tkArcTex(),geo=tkArcGeo();
  const solid=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide})),
    sheen=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,color:0xffd98a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  const g=new THREE.Group();solid.rotation.x=sheen.rotation.x=-Math.PI/2;sheen.position.y=.04;sheen.scale.setScalar(1.03);solid.renderOrder=5;sheen.renderOrder=6;g.add(solid,sheen);scene.add(g);
  const a0=P.mesh.rotation.y-2.2;addFx(g,T,(e,k)=>{if(!P)return;g.position.set(P.x,gY(P.x,P.z)+.95,P.z);g.rotation.y=a0+k*5.4;const f=k<.15?k/.15:1-(k-.15)/.85;solid.material.opacity=.92*f;sheen.material.opacity=.8*f;g.scale.setScalar(.88+.25*k)})}
if(typeof CFX_SK!=='undefined'&&CFX_SK.tank){
  CFX_SK.tank[0]=a=>{const n=hasAug('tank_z')?4:3,R0=(hasAug('tank_z')?5.2:3.8)*(typeof SA==='function'?SA():1);
    for(let k=0;k<n;k++)timers.push({t:k*.45,fn:()=>{if(!P||P.dead)return;tkArc(.5);const y=gY(P.x,P.z);dustPuff(P.x,P.z,6,0xa89878,1);afxSoftRing(P.x,P.z,1.7,0xd8c8a8,.4,{s0:.4,s1:1.15,a:.75});
      let c=0;for(const m of mobs){if(m.dead||m.ally||m.untarget||(m.def&&m.def.prop))continue;const dx=m.x-P.x,dz=m.z-P.z,dd=Math.hypot(dx,dz),r=m.r||.5;if(dd>R0+r||c>=6)continue;c++;
        const ux=dx/(dd||1),uz=dz/(dd||1),hx=m.x-ux*r,hz=m.z-uz*r;afxPuff('glow',hx,y+1,hz,.7,0xffffff,.1,{});for(let q=0;q<5;q++)afxPuff('spark',hx,y+1,hz,.24,q%2?0xffffff:0xffd27a,.22,{vx:ux*rnd(3,7)+rnd(-2,2),vy:rnd(1,4),vz:uz*rnd(3,7)+rnd(-2,2)})}}})};
  /* X: the anticipation — a cold glint runs over the shield as he drops his weight, dust kicks up from the boots */
  CFX_SK.tank[1]=a=>{const u=P.mesh.userData;if(u.shieldIn){const s=r2At(u.shieldIn,0,.12,0),sx=s.x,sy=s.y,sz=s.z;afxPuff('glow',sx,sy,sz,1.2,0xffffff,.12,{});afxPuff('spark',sx,sy+.2,sz,.6,0xffffff,.2,{})}dustPuff(P.x,P.z,8,0xa89878,1.1)}}
/* the skill-VFX registry gave C and V a golden holy rune; the remaster wants cold steel for the wall and an earthy crater for the slam */
if(typeof SkillVFX!=='undefined'&&SkillVFX.reg){SkillVFX.reg('hero.tank.2',{pal:'frost',shape:'ring',size:1});SkillVFX.reg('hero.tank.3',{pal:'earth',shape:'ring',ult:true,size:1.6})}
