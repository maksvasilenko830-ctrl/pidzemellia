/* Class skills by the class design document: projectile trails and hit flashes, cast charges, afterimages for blinks,
   buff visuals and the passives that were still missing. Visual only — no damage, radius, cooldown or mana is touched. */
const CFX={trails:[],mana:0,allies:0,lastCast:-9};
const cfxLow=()=>PREFS.quality==='low';
/* nothing may be left behind: finish effects that spawn other effects while they end, then sweep pooled meshes */
VFX.clear=function(){for(let g=0;g<6&&VFX.live.length;g++){const L=VFX.live;VFX.live=[];L.forEach(e=>{try{if(e.end)e.end(e);else if(e.obj)VFX.put(e.obj)}catch(x){}})}VFX.live=[];
  try{scene.children.filter(o=>o.userData&&o.userData.poolKey).forEach(o=>VFX.put(o))}catch(x){}};
const CFX_COL={tank:0x9cc4ff,assassin:0xff3a4a,archer:0x9aff70,mage:0xff9a40,necro:0x7aff9a,zeus:0x9adcff,earth:0xd8a060,air:0x9af6e8,matter:0xff7ae0,sword2:0xffd070,exile:0xff7a30,mech:0xffb040,vamp:0xe8203a,wolf:0xd8e4ff};
/* every hero projectile leaves a thin trail in the class colour and flashes on each enemy it pierces */
{const _sh=shoot;shoot=function(o){_sh(o);try{if(o&&o.from==='p'&&P&&!cfxLow()&&CFX.trails.length<48){const p=projs[projs.length-1];if(p&&p.mesh){const col=CFX_COL[P.cls]||0xffffff;
  CFX.trails.push({p,rib:svxRibbon(col),hit:0,dead:0,w:(o.big?.3:.13)*(P.cls==='air'?2.4:P.cls==='assassin'?1.4:1),col,cls:P.cls})}}}catch(e){}}}
const _cv1=new THREE.Vector3(),_cv2=new THREE.Vector3();
function cfxTrails(dt){for(const t of CFX.trails){const p=t.p,alive=p.life>0&&p.mesh&&p.mesh.parent;
  if(alive){const q=p.mesh.position,l=Math.hypot(p.vx||0,p.vz||0)||1,sx=-(p.vz||0)/l*t.w,sz=(p.vx||0)/l*t.w;_cv1.set(q.x+sx,q.y,q.z+sz);_cv2.set(q.x-sx,q.y,q.z-sz);t.rib.push(_cv1,_cv2);
    if(p.hit&&p.hit.size>t.hit){t.hit=p.hit.size;afxPuff('spark',q.x,q.y,q.z,.5,t.col,.25,{});afxSoftRing(q.x,q.z,.7,t.col,.25,{s0:.4,s1:1.2,a:.8})}
    if(t.cls==='vamp'&&Math.random()<.4)emit(q.x,q.y,q.z,{col:0xc01020,spd:.4,vy:-1,life:.4,size:.12,grav:9})}else t.dead+=dt;
  t.rib.step(dt);if(t.dead>.35){scene.remove(t.rib.mesh);t.rib.mesh.geometry.dispose();t.rib.mesh.material.dispose();t.gone=1}}if(CFX.trails.some(t=>t.gone))CFX.trails=CFX.trails.filter(t=>!t.gone)}

/* helpers */
const cfxHand=(a,f=.55,h=1.3)=>({x:P.x+a.x*f,y:gY(P.x,P.z)+h+(P.y||0),z:P.z+a.z*f});
function cfxCharge(a,col,T=.25,n=10){if(cfxLow())n=4;const h=cfxHand(a);for(let i=0;i<n;i++){const an=rnd(0,TAU),r=rnd(.6,1.1);afxPuff('spark',h.x+Math.sin(an)*r,h.y+rnd(-.4,.4),h.z+Math.cos(an)*r,.22,col,T,{vx:-Math.sin(an)*r/T,vz:-Math.cos(an)*r/T})}afxPuff('glow',h.x,h.y,h.z,.9,col,T+.1,{})}
function cfxOver(T,step,fn){let acc=0,last=0;const o=new THREE.Object3D();scene.add(o);addFx(o,T,(e,k)=>{acc+=e.t-last;last=e.t;if(acc>=step){acc=0;try{if(P&&!P.dead)fn(k,e.t)}catch(x){}}})}
/* afterimages along a blink or dash, from where the hero was to where they are now */
function cfxAfter(pre,col,add,n=3,T=.45,flash){timers.push({t:.16,fn:()=>{if(!P||P.dead)return;const d=Math.hypot(P.x-pre.x,P.z-pre.z);if(d<1.8)return;
  for(let i=0;i<n;i++){const k=(i+.5)/n;let g=null;try{g=bbGhostMesh(P.mesh,col,add)}catch(e){}if(!g)continue;g.position.set(lerp(pre.x,P.x,k),gY(P.x,P.z)+(P.y||0),lerp(pre.z,P.z,k));scene.add(g);timers.push({t:T*(.6+k*.4),fn:()=>scene.remove(g)})}
  if(flash){afxPuff('glow',P.x,gY(P.x,P.z)+1.1,P.z,1.6,flash,.3,{});afxSoftRing(P.x,P.z,1.4,flash,.35,{s0:.5,s1:1.3,a:.9})}}})}
const cfxEnemies=(x,z,r)=>mobs.filter(m=>!m.dead&&!m.untarget&&!m.def.prop&&!m.ally&&Math.hypot(m.x-x,m.z-z)<r);

/* per class and skill (Z,X,C,V = 0..3): what the document asks for that the skill did not show */
const CFX_SK={
  tank:[a=>{for(let s=0;s<3;s++)timers.push({t:s*.3,fn:()=>{if(!P)return;afxSoftRing(P.x,P.z,2.8,0xbfe0ff,.3,{s0:.5,s1:1.1,a:.9});for(let i=0;i<8;i++){const an=i/8*TAU+s;afxPuff('spark',P.x+Math.sin(an)*2.4,gY(P.x,P.z)+1,P.z+Math.cos(an)*2.4,.35,0xe8f4ff,.2,{vx:Math.cos(an)*4,vz:-Math.sin(an)*4})}dustPuff(P.x,P.z,5,0xa89878,1)}})},
    a=>{cfxOver(.5,.03,()=>{const q=P.dash?{x:P.dash.ux??a.x,z:P.dash.uz??a.z}:a;afxPuff('cloud',P.x-q.x*.7,gY(P.x,P.z)+.3,P.z-q.z*.7,.8,0xb8a888,.5,{vy:.5});afxPuff('glow',P.x+q.x*.9,gY(P.x,P.z)+1.1,P.z+q.z*.9,.7,0xd8ecff,.12,{})});
      timers.push({t:.5,fn:()=>{if(!P)return;afxSoftRing(P.x,P.z,2.4,0xbfe0ff,.35,{s0:.4,s1:1.2,a:.9});for(let i=0;i<10;i++)afxPuff('spark',P.x+a.x,gY(P.x,P.z)+1,P.z+a.z,.3,0xffffff,.3,{vx:rnd(-5,5),vy:rnd(1,4),vz:rnd(-5,5)})}})},
    a=>{const T0=Math.max(.5,(P.buff&&P.buff.wall)||4);const g=new THREE.Group(),rs=[];for(let i=0;i<6;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('rune'),color:0x9cc4ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.setScalar(.45);g.add(s);rs.push(s)}scene.add(g);
      addFx(g,T0+.2,(e,k)=>{if(!P)return;const left=(P.buff&&P.buff.wall)||0,n=Math.ceil(6*left/T0),t=e.t;rs.forEach((s,i)=>{s.visible=i<n;const an=t*1.2+i/6*TAU;s.position.set(P.x+Math.sin(an)*.6,gY(P.x,P.z)+1+(i%2)*.45,P.z+Math.cos(an)*.6);s.material.rotation=t*2})})},
    null],
  assassin:[null,(a,pre)=>cfxAfter(pre,0x2a0610,false,3,.45,0xff2a3a),a=>{afxSoftRing(P.x,P.z,1.6,0xff2a3a,.4,{s0:.4,s1:1.4,a:.9});cfxOver(5,.12,()=>{const h=cfxHand({x:Math.sin(P.mesh.rotation.y),z:Math.cos(P.mesh.rotation.y)},.35,1.1);afxPuff('spark',h.x+rnd(-.3,.3),h.y,h.z+rnd(-.3,.3),.2,0xff3a4a,.35,{vy:1})})},null],
  archer:[a=>cfxCharge(a,0x9aff70,.18,8),a=>cfxCharge(a,0x9aff70,.35,16),a=>{const dur=[3,3.7,4.4,5][Math.max(0,(P.lv[3]||1)-1)];cfxOver(dur,.07,(k,t)=>{const an=t*5+Math.random()*.6,r=1.1;afxPuff(Math.random()<.5?'glow':'spark',P.x+Math.sin(an)*r,gY(P.x,P.z)+rnd(.3,1.8),P.z+Math.cos(an)*r,.2,Math.random()<.5?0x9aff70:0xd8ffb0,.5,{vx:Math.cos(an)*2,vz:-Math.sin(an)*2,vy:.4});
      if(Math.random()<.1)afxSoftRing(P.x,P.z,1.6,0x9aff70,.35,{s0:.7,s1:1.2,a:.6})})},
    a=>{const tx=mw.x,tz=mw.z;cfxOver(4,.13,()=>{let L=cfxEnemies(tx,tz,2.2);if(!L.length)L=cfxEnemies(P.x,P.z,10);const m=L.length?pick(L):null,x=m?m.x+rnd(-.5,.5):tx+rnd(-2.5,2.5),z=m?m.z+rnd(-.5,.5):tz+rnd(-2.5,2.5);
      afxSoftRing(x,z,.55,0x9aff70,.18,{s0:1,s1:.5,a:.9});const ar=arrowMesh(0x6a5a3a,1.2);ar.rotation.x=Math.PI/2;addFx(ar,.2,(e,k)=>{ar.position.set(x,gY(x,z)+.3+(1-k)*9,z)});timers.push({t:.2,fn:()=>{dustPuff(x,z,3,0xa89878,.8);afxPuff('glow',x,gY(x,z)+.4,z,.8,0x9aff70,.2,{})}})})}],
  mage:[null,null,null,null],
  zeus:[a=>cfxZeusHands(a),a=>cfxZeusHands(a),(a,pre)=>{cfxZeusHands(a);timers.push({t:.15,fn:()=>{if(!P||Math.hypot(P.x-pre.x,P.z-pre.z)<2)return;const y=gY(P.x,P.z)+1;for(let k=0;k<3;k++)afxBolt(pre.x,y,pre.z,P.x,y,P.z,0x9adcff,.3,.25,.5)}});cfxAfter(pre,0x9adcff,true,3,.35,0xbfe8ff)},a=>cfxZeusHands(a)],
  air:[null,a=>{const ang=Math.atan2(a.x,a.z);cfxSector(P.x,P.z,ang,1.1,7.5,0xbff6ff,.28);for(let i=0;i<(cfxLow()?10:26);i++){const an=ang+rnd(-.55,.55),s=rnd(9,16),g=Math.random()<.3;
      afxPuff(g?'glow':'cloud',P.x+Math.sin(an)*.8,gY(P.x,P.z)+rnd(.3,1.6),P.z+Math.cos(an)*.8,g?.25:.7,g?0x8ad060:0xeafcff,.5,{vx:Math.sin(an)*s,vz:Math.cos(an)*s})}},null,null],
  wolf:[null,null,null,a=>{if(typeof UK!=='undefined'&&UK.cast.wolf)return;for(let i=0;i<24;i++)afxPuff(i%3?'cloud':'spark',P.x+rnd(-.8,.8),gY(P.x,P.z)+rnd(.3,2),P.z+rnd(-.8,.8),.6,i%3?0x6a6058:0xd8e4ff,.6,{vx:rnd(-2,2),vy:rnd(.5,2.5),vz:rnd(-2,2)});afxSoftRing(P.x,P.z,2.2,0xd8e4ff,.5,{s0:.4,s1:1.3,a:.9})}],
};
function cfxSector(x,z,ang,spread,r,col,T){const m=new THREE.Mesh(new THREE.CircleGeometry(r,28,ang-Math.PI/2-spread/2,spread),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;addFx(m,T,(e,k)=>{m.position.set(x,gY(x,z)+.12,z);m.material.opacity=.38*(1-k);m.scale.setScalar(.85+k*.15)})}
function cfxZeusHands(a){cfxCharge(a,0x9adcff,.2,8);const h=cfxHand(a,.4,1.25);for(let k=0;k<2;k++)afxBolt(h.x,h.y,h.z,h.x+rnd(-.6,.6),h.y+rnd(-.2,.5),h.z+rnd(-.6,.6),0xbfe8ff,.15,.12,.3);
  /* passive «Статичне поле»: short sparks jump between nearby enemies after each skill, not a dome */
  if(P.lv[0]>0){const L=cfxEnemies(P.x,P.z,7).slice(0,5);for(let i=0;i+1<L.length;i++){const p=L[i],q=L[i+1];timers.push({t:.08+i*.07,fn:()=>{if(!p.dead&&!q.dead)afxBolt(p.x,gY(p.x,p.z)+1,p.z,q.x,gY(q.x,q.z)+1,q.z,0x9adcff,.2,.18,.4)}})}}}
{const _us=useSkill;useSkill=function(i){const pre=P?{x:P.x,z:P.z,c:P.cds[i+1],n:P.chg&&P.chg[i+1]?P.chg[i+1].n:null}:null;const r=_us(i);try{if(!P||!pre)return r;
  const cast=pre.n!=null?(P.chg[i+1]&&P.chg[i+1].n!==pre.n):(P.cds[i+1]!==pre.c&&P.cds[i+1]>0);if(cast){CFX.lastCast=performance.now();const f=CFX_SK[P.cls]&&CFX_SK[P.cls][i];if(f)f(aimDir(),pre)}}catch(e){}return r}}

/* passives: mage mana flow (F), necromancer harvest */
{const st=document.createElement('style');st.textContent='.sk.cdcut{box-shadow:0 0 0 2px #7ac8ff,0 0 18px rgba(110,190,255,.9)!important;transition:box-shadow .2s}';document.head.appendChild(st)}
{const _up=update;update=function(dt){_up(dt);try{cfxTrails(dt);if(!P||P.dead)return;
  if(P.cls==='mage'){const dm=P.mana-CFX.mana;if(dm>P.maxMana*.18){afxSoftRing(P.x,P.z,3,0x7ac8ff,.5,{s0:.3,s1:1.2,a:.9});afxPuff('glow',P.x,gY(P.x,P.z)+1.2,P.z,1.8,0x7ac8ff,.4,{});
      for(let i=0;i<(cfxLow()?6:16);i++){const an=rnd(0,TAU);afxPuff('spark',P.x+Math.sin(an)*rnd(.3,1.2),gY(P.x,P.z)+rnd(.2,1),P.z+Math.cos(an)*rnd(.3,1.2),.25,0xbfe6ff,.7,{vy:rnd(1.5,3)})}
      for(let k=1;k<4;k++){const el=document.getElementById('sk'+k);if(el){el.classList.add('cdcut');setTimeout(()=>el.classList.remove('cdcut'),700)}}}CFX.mana=P.mana}
  if(P.cls==='necro'&&typeof allies!=='undefined'){const n=allies.length;if(n>CFX.allies&&performance.now()-CFX.lastCast>600){allies.slice(CFX.allies).forEach(al=>{if(!al||al.dead)return;svxRune(al.x,al.z,1.1,0x7aff9a,1,2);for(let i=0;i<8;i++)afxPuff('spark',al.x+rnd(-.5,.5),gY(al.x,al.z)+rnd(.2,1.2),al.z+rnd(-.5,.5),.25,0xe8f0d8,.5,{vy:2})})}CFX.allies=n}
  }catch(e){}}}
{const _cw=clearWorld;clearWorld=function(){CFX.trails.forEach(t=>{scene.remove(t.rib.mesh);t.rib.mesh.geometry.dispose();t.rib.mesh.material.dispose()});CFX.trails=[];CFX.allies=0;_cw()}}
