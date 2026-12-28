/* =====================================================================
   РЫНОК И ЛАГЕРЬ: новый торговец с прилавком, мудрец-звездочёт, палатка, костёр, телега, фонари, ковры, площадь.
   Только картинка: место торговца, радиус кнопки E, цены, двери и проход не изменены.
   Модели: assets/glb/mk_trader, mk_sage, mk_stall, mk_props. Пока они грузятся (или если не загрузились) стоят старые.
   Выключатель: window.MK_OFF=1.  Подключать после look.js и relic_update.js (можно последним).
   ===================================================================== */
const mkWho=()=>S.running&&typeof P!=='undefined'&&P?P:{x:camera.position.x,z:camera.position.z};
const MK={G:{},Q:{},live:[],v:new THREE.Vector3(),q:new THREE.Quaternion(),dir:'assets/glb/mk_'};
function mkMat(m){if(m.userData.mk)return m;m.userData.mk=1;if(m.map){m.map.encoding=THREE.LinearEncoding;m.map.anisotropy=4}if(m.emissiveMap){m.emissiveMap.encoding=THREE.LinearEncoding;m.emissive=new THREE.Color(1,1,1);m.emissiveIntensity=1.5}
  m.metalness=1;if(typeof ENVTEX!=='undefined'&&ENVTEX){m.envMap=ENVTEX;m.envMapIntensity=.8}m.userData.rim=.08;m.userData.paint=.15;m.userData.lk=1;if(typeof CACHED!=='undefined')CACHED.add(m);m.needsUpdate=true;return m}
function mkLoad(n,cb){if(MK.G[n])return cb&&cb(MK.G[n]);if(MK.Q[n]){cb&&MK.Q[n].push(cb);return}MK.Q[n]=cb?[cb]:[];
  const done=g=>{g.scene.updateMatrixWorld(true);g.scene.traverse(o=>{if(!o.isMesh)return;o.material=mkMat(o.material);o.castShadow=o.receiveShadow=true;if(typeof CACHED!=='undefined')CACHED.add(o.geometry)});MK.G[n]=g.scene;const L=MK.Q[n];MK.Q[n]=null;L.forEach(f=>{try{f(g.scene)}catch(e){console.error('market',e)}})};
  try{new THREE.GLTFLoader().load(MK.dir+n+'.glb',done,undefined,e=>{MK.Q[n]=null;console.warn('market model '+n+' not loaded')})}catch(e){MK.Q[n]=null}}
/* one named object of a sheet as an ordinary mesh */
function mkPiece(n,name){const g=new THREE.Group();const S=MK.G[n];if(S)S.traverse(o=>{if(o.isMesh&&(!name||o.name===name)&&!/Icosphere/.test(o.name)){const m=new THREE.Mesh(o.geometry,o.material);m.castShadow=true;m.receiveShadow=!(n==='stall'&&o.name==='cloth');m.userData.noMerge=1;m.userData.outl=1;g.add(m)}});return g}
/* a living person: bones by name, arms laid by a small solver */
function mkFigure(n){const g=THREE.SkeletonUtils.clone(MK.G[n]),B={};g.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.isMesh){o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.userData.outl=1;o.userData.noMerge=1}});g.userData.B=B;return g}
const _mkA=new THREE.Vector3(),_mkB=new THREE.Vector3(),_mkC=new THREE.Vector3(),_mkQ=new THREE.Quaternion(),_mkQ2=new THREE.Quaternion();
function mkReach(fig,S,x,y,z,k=1){const B=fig.userData.B,H=B['hand'+S],J=[B['elbow'+S],B['arm'+S]];const a0=J.map(j=>j.quaternion.clone());for(let n=0;n<14;n++)for(const j of J){fig.updateMatrixWorld(true);j.getWorldPosition(_mkA);H.getWorldPosition(_mkB).sub(_mkA).normalize();_mkC.set(x,y,z);fig.localToWorld(_mkC).sub(_mkA).normalize();_mkQ.setFromUnitVectors(_mkB,_mkC);j.parent.getWorldQuaternion(_mkQ2);j.quaternion.premultiply(_mkQ2.clone().invert().multiply(_mkQ).multiply(_mkQ2))}
  if(j_elbow(B,S)){}const r=J.map(j=>j.quaternion.clone());if(k<1)J.forEach((j,i)=>j.quaternion.copy(a0[i]).slerp(r[i],k));return r}
function j_elbow(){return false}
function mkPoses(fig,P_){const B=fig.userData.B,J=['armL','elbowL','handL','armR','elbowR','handR'],out={};for(const n in P_){J.forEach(j=>B[j].quaternion.identity());/* bend first, so that the elbow points out and down */
    B.armL.rotation.set(-.55,0,-.25);B.armR.rotation.set(-.55,0,.25);B.elbowL.rotation.set(-1.1,0,0);B.elbowR.rotation.set(-1.1,0,0);const p=P_[n];if(p.L)mkReach(fig,'L',...p.L);if(p.R)mkReach(fig,'R',...p.R);if(p.hL)B.handL.rotation.set(...p.hL);if(p.hR)B.handR.rotation.set(...p.hR);out[n]=J.map(j=>B[j].quaternion.clone())}
  fig.userData.J=J.map(j=>B[j]);fig.userData.PS=out;fig.userData.cur=out[Object.keys(out)[0]].map(q=>q.clone());return out}
const mkFace=(B,yaw,pitch,dt)=>{const h=B.head,n=B.neck,k=1-Math.exp(-5*dt);h.userData.y=(h.userData.y||0)+(yaw-(h.userData.y||0))*k;h.userData.p=(h.userData.p||0)+(pitch-(h.userData.p||0))*k;h.rotation.set(h.userData.p*.7,h.userData.y*.65,0);n.rotation.set(h.userData.p*.3,h.userData.y*.35,0)};
/* ---------- the trader ---------- */
{const _bm=buildMerchant;buildMerchant=function(){const old=_bm.apply(this,arguments);if(window.MK_OFF)return old;const g=new THREE.Group();g.add(old);g.userData.npc=old.userData.npc;let light=null;old.traverse(o=>{if(o.isPointLight)light=o});
  let need=2;const put=()=>{if(--need||g.userData.gone)return;g.remove(old);const st=mkPiece('stall');g.add(st);const f=mkFigure('trader'),h=new THREE.Group();h.position.set(0,0,-.02);h.add(f);f.scale.setScalar(1.06);g.add(h);
    /* the game turns npc after the player by itself; the body turns less, the head more */
    const npc=new THREE.Group();g.add(npc);g.userData.npc=npc;g.userData.fig=f;
    if(light){light.position.set(1.42,2.35,.6);light.intensity=1.1;light.distance=10;g.add(light)}
    mkPoses(f,{desk:{L:[-.40,1.06,.46],R:[.38,1.06,.48],hL:[-1.0,.2,.0],hR:[-1.0,-.2,0]},rub:{L:[-.05,1.24,.42],R:[.05,1.22,.42],hL:[-.3,0,.9],hR:[-.3,0,-.9]},beard:{L:[-.36,1.06,.46],R:[.05,1.44,.26],hL:[-1.0,.2,0],hR:[-.4,0,-1.]},show:{L:[-.40,1.06,.46],R:[.62,1.42,.42],hL:[-1.0,.2,0],hR:[-1.9,0,.3]},hail:{L:[-.38,1.06,.46],R:[.52,1.86,.22],hL:[-1.0,.2,0],hR:[-.3,0,0]}});
    const st_={t:Math.random()*9,next:2,p:'desk',near:0};MK.live.push({g,tick(dt){const u=f.userData,B=u.B;st_.t+=dt;const t=st_.t,W=mkWho(),dx=W.x-g.position.x,dz=W.z-g.position.z,D=Math.hypot(dx,dz),yaw=Math.max(-1.25,Math.min(1.25,Math.atan2(dx,Math.max(.6,dz))));
      const near=D<5.2;if(near&&!st_.near){st_.p='hail';st_.next=1.9}st_.near=near;if((st_.next-=dt)<0){st_.p=S.shop?['show','rub','desk'][Math.random()*3|0]:st_.p==='desk'?['rub','beard','show'][Math.random()*3|0]:'desk';st_.next=st_.p==='desk'?rnd(3,6):rnd(1.8,3)}
      h.rotation.y+=(yaw*.38-h.rotation.y)*(1-Math.exp(-4*dt));mkFace(B,yaw*.55+Math.sin(t*.4)*.08,.10+Math.sin(t*.9)*.03+(st_.p==='hail'?-.10:0),dt);
      const T=u.PS[st_.p],k=1-Math.exp(-6.5*dt);u.J.forEach((j,i)=>{u.cur[i].slerp(T[i],k);j.quaternion.copy(u.cur[i])});
      if(st_.p==='hail')B.handR.rotation.z+=Math.sin(t*9)*.35;if(st_.p==='rub'){B.elbowL.rotation.x+=Math.sin(t*7)*.07;B.elbowR.rotation.x-=Math.sin(t*7)*.07}if(st_.p==='beard')B.elbowR.rotation.x+=Math.sin(t*3.2)*.09;
      const br=Math.sin(t*1.7);B.spine.rotation.set(.05+br*.012,0,Math.sin(t*.6)*.02);B.chest.scale.set(1+br*.008,1,1+br*.012);f.position.y=-.004+br*.003}})};
  mkLoad('stall',put);mkLoad('trader',put);return g}}
/* ---------- the star-gazer ---------- */
{const _bs=buildSage;buildSage=function(){const old=_bs.apply(this,arguments);if(window.MK_OFF)return old;const g=new THREE.Group();g.add(old);let light=null;old.traverse(o=>{if(o.isPointLight)light=o});
  mkLoad('sage',()=>{if(g.userData.gone)return;g.remove(old);const f=mkFigure('sage');g.add(f);f.scale.setScalar(1.06);let staff=null;f.traverse(o=>{if(o.name==='staff')staff=o});if(staff){staff.parent.remove(staff);staff.position.set(.44,1.10,.30);staff.rotation.set(0,.25,-.04);f.add(staff)}
    if(light){light.color.set(0x70b8ff);light.position.set(.46,2.15,.32);light.intensity=.8;g.add(light)}
    mkPoses(f,{rest:{R:[.44,1.12,.22],L:[-.20,1.02,.30],hR:[-.2,0,0],hL:[-1.2,.5,0]},tell:{R:[.44,1.12,.22],L:[-.42,1.38,.40],hR:[-.2,0,0],hL:[-2.0,0,-.2]},beard:{R:[.44,1.12,.22],L:[-.04,1.32,.28],hR:[-.2,0,0],hL:[-.4,0,.9]}});
    const s={t:Math.random()*9,next:3,p:'rest'};MK.live.push({g,tick(dt){const u=f.userData,B=u.B;s.t+=dt;const t=s.t;let yaw=0;{const P=mkWho();yaw=Math.atan2(P.x-g.position.x,P.z-g.position.z)-g.rotation.y;yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));if(Math.hypot(P.x-g.position.x,P.z-g.position.z)>9)yaw=0;yaw=Math.max(-1.2,Math.min(1.2,yaw))}
      if((s.next-=dt)<0){s.p=s.p==='rest'?(Math.random()<.6?'tell':'beard'):'rest';s.next=s.p==='rest'?rnd(3,6):rnd(2,3.4)}mkFace(B,yaw*.8,.08+Math.sin(t*.7)*.04,dt);B.spine.rotation.set(.06+Math.sin(t*1.5)*.012,yaw*.18,0);const T=u.PS[s.p],k=1-Math.exp(-4*dt);u.J.forEach((j,i)=>{u.cur[i].slerp(T[i],k);j.quaternion.copy(u.cur[i])});if(s.p==='tell')B.handL.rotation.x+=Math.sin(t*2.6)*.2;
      if(staff&&Math.random()<dt*5&&typeof emit==='function'){staff.getWorldPosition(MK.v);emit(MK.v.x+rnd(-.12,.12),MK.v.y+1.0+rnd(-.1,.1),MK.v.z+rnd(-.12,.12),{col:0x80c8ff,spd:.15,up:.3,life:.9,size:.10})}}})});
  return g}}
/* ---------- the place itself ---------- */
function mkGlow(x,z,r,col,o){const m=new THREE.Mesh(geo('mkGlow',()=>new THREE.PlaneGeometry(2,2)),new THREE.MeshBasicMaterial({map:MK.gt||(MK.gt=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.42)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);if(typeof CACHED!=='undefined')CACHED.add(t);return t})()),color:col,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,groundY(x,z)+.10,z);m.scale.setScalar(r);m.renderOrder=2;world.add(m);return m}
function mkDress(kind,w,d){if(window.MBG_BUILD)return;const A0=A,zb=-d/2,zf=d/2,start=kind==='start',mz=zb+1.6;
  /* evening in the camp: the lamps and the fire are the light */
  sun.intensity*=.66;hemi.intensity*=.74;sun.color.lerp(new THREE.Color(1,.80,.58),.45);hemi.color.lerp(new THREE.Color(.62,.70,1),.35);
  /* the paved square: lies on the uneven ground */
  if(!MK.ft){MK.ft=new THREE.TextureLoader().load('assets/market_floor.webp');MK.ft.anisotropy=8;if(typeof CACHED!=='undefined')CACHED.add(MK.ft)}
  const pv=(x,z,sx,sz,ro)=>{const g=new THREE.PlaneGeometry(sx,sz,Math.round(sx*1.6),Math.round(sz*1.6));g.rotateX(-Math.PI/2);if(ro)g.rotateY(ro);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,groundY(p.getX(i)+x,p.getZ(i)+z)+.045);g.computeVertexNormals();const m=new THREE.Mesh(g,MK.fm||(MK.fm=(()=>{const q=new THREE.MeshStandardMaterial({map:MK.ft,color:0x6e6a66,transparent:true,roughness:.92,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false});q.userData.lk=1;q.userData.rim=0;q.userData.paint=.1;if(typeof CACHED!=='undefined')CACHED.add(q);return q})()));m.position.set(x,0,z);m.receiveShadow=true;m.renderOrder=1;m.userData.noMerge=1;world.add(m);return m};
  pv(0,mz+2.0,12.5,7.6);if(start){pv(-7,-3.1,5.6,4.6,.4);pv(6.6,4.2,5.4,4.2,-.3)}
  /* grass does not grow through the stones, the carpets and the counter */
  const clear=[[0,mz+1.8,5.4,3.0]];if(start)clear.push([-7,-3.2,2.3,1.9],[6.6,4.2,2.2,1.6],[9.4,4.6,1.6,1.4]);const M4=new THREE.Matrix4(),V3=new THREE.Vector3();
  world.children.forEach(o=>{if(!o.isInstancedMesh||o.userData.noMerge&&o.material!==(typeof LK!=='undefined'&&LK.m?LK.m.grass:0))return;let ch=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);V3.setFromMatrixPosition(M4);if(clear.some(c=>Math.abs(V3.x-c[0])<c[2]&&Math.abs(V3.z-c[1])<c[3])){const e=M4.elements;if(Math.abs(V3.x)>w/2-.4||V3.z<zb-.2)continue;e[0]=e[1]=e[2]=e[4]=e[5]=e[6]=e[8]=e[9]=e[10]=0;e[13]=-50;o.setMatrixAt(i,M4);ch=1}}if(ch)o.instanceMatrix.needsUpdate=true});
  const fill=()=>{if(A!==A0)return;(A.braziers||[]).forEach(b=>{b.children.forEach(c=>{if(c.isMesh)c.visible=false});const g=mkPiece('props','lamp');g.position.set(b.position.x-(b.position.x>0?1:-1)*.48,b.position.y-.02,b.position.z);g.rotation.y=b.position.x>0?0:Math.PI;world.add(g)});
    const at_=(n,x,z,ry=0,s=1,r=0)=>{const g=mkPiece('props',n);g.position.set(x,groundY(x,z)-.02,z);g.rotation.y=ry;g.scale.setScalar(s);world.add(g);if(r)A.obst.push({x,z,r});return g};
    at_('rug',0,mz+3.0,0,1.05).position.y+=.10;
    at_('crates',-3.05,zb+1.35,.25,1.05,1.0);at_('barrels',3.05,zb+1.3,-.2,1.05,.95);at_('sacks',-4.35,zb+1.5,.6,1.05,.7);at_('chest',2.45,mz+1.35,-.45,.95,.6);at_('pots',-2.45,mz+1.45,.3,.95,.55);
    at_('banner',-2.35,zb+.75,.10,1.05);at_('banner',2.35,zb+.75,-.10,1.05);
    at_('lamp',-4.6,mz+1.9,Math.PI,1.1,.3);at_('lamp',4.6,mz+1.9,0,1.1,.3);mkGlow(-5.1,mz+1.9,2.3,0xffa040,.13);mkGlow(5.1,mz+1.9,2.3,0xffa040,.13);mkGlow(0,mz+2.0,3.6,0xffb060,.07);
    at_('cart',start?6.2:6.3,zb+1.9,1.25,1.1,1.2);at_('crate',start?8.2:8.3,zb+1.2,.4,1.0,.6);
    if(start){at_('rug2',-7,-3.3,0,1.05).position.y+=.08;at_('table',-8.35,-4.15,.5,1.05,.7);at_('lamp',-5.2,-5.0,.4,1.05,.3);mkGlow(-4.75,-4.8,2.1,0xffa040,.13);at_('banner',-7.6,zb+.8,.12,1.05);
      at_('fire',6.3,4.0,0,1,.85);at_('log',4.7,4.7,1.1,1.05,.6);at_('log',6.6,5.6,.05,1.05,.6);at_('tent',9.3,4.7,-1.95,1.05,1.35);at_('barrel',-9.0,5.2,0,1,.45);at_('crates',-7.3,5.4,2.9,1,1.0);at_('sacks',-5.7,5.5,1.2,1,.7);A.mkFire={x:6.3,z:4.0,g:mkGlow(6.3,4.0,3.0,0xff7a20,.30)}}
    else{at_('sacks',-7.2,zb+1.3,.3,1.05,.7);at_('barrel',-8.4,zb+1.2,0,1.05,.45);at_('crates',8.0,zf-1.1,3.1,1,1.0);at_('barrel',6.6,zf-1.0,0,1,.45);}
    if(typeof renderer!=='undefined'&&renderer.shadowMap&&renderer.shadowMap.autoUpdate===false)renderer.shadowMap.needsUpdate=true};
  MK.G.props?fill():mkLoad('props',fill)}
{const _ba=buildArea;buildArea=function(w,d,kind){MK.live.length=0;const r=_ba.apply(this,arguments);if(!window.MK_OFF&&(kind==='start'||kind==='corridor'))try{mkDress(kind,w,d)}catch(e){console.error('market',e)}return r}}
{const _aw=animWorld;animWorld=function(dt){const r=_aw.apply(this,arguments);if(MK.live.length&&dt>0&&A){for(const l of MK.live)try{l.tick(Math.min(dt,.05))}catch(e){if(!MK.er){MK.er=1;console.error('market',e)}}
    const f=A.mkFire;if(f){const y=groundY(f.x,f.z);f.g.material.opacity=.26+Math.sin(performance.now()*.011)*.06+Math.sin(performance.now()*.027)*.05;if(Math.random()<dt*46)emit(f.x+rnd(-.28,.28),y+rnd(.08,.3),f.z+rnd(-.28,.28),{col:0xffb040,col2:0xff3a08,spd:.12,up:1.1,vy:rnd(.5,1.2),life:rnd(.35,.7),size:rnd(.22,.42)});if(Math.random()<dt*4)emit(f.x+rnd(-.3,.3),y+.6,f.z+rnd(-.3,.3),{col:0xffd070,spd:.3,up:1.6,vy:rnd(1,2),life:rnd(1,1.8),size:.07})}}return r}}
/* get the models in the menu, so that the camp opens complete */
setTimeout(()=>{if(!window.MK_OFF)['trader','stall','props','sage'].forEach(n=>mkLoad(n))},1800);
