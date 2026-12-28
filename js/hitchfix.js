/* ===== HITCH FIX: no more half-second freezes =====
   The short freezes come from the GPU building a new shader the first time something is drawn (a skill effect,
   a new enemy, a boss model), and from boss models being unpacked at the moment the boss appears.
   1. Shader status is no longer read back right after compiling, so the browser can build shaders in the background.
   2. Every material the game has drawn is remembered. At the start of each room (new lights and fog make new
      shader versions) all of them are compiled at once while the room fades in, and a few frames later drawn once
      into a tiny hidden target, which also builds their shadow versions and uploads their textures.
   3. Boss and mini-boss models that were downloaded ahead are also unpacked ahead, in idle time, and warmed the
      same way, so a boss appears without a stall.
   The FPS meter now also counts freezes (frames over 100 ms) and shows how many new shaders the last one built. */
if(!/[?&]shaderdebug/.test(location.search))try{renderer.debug.checkShaderErrors=false}catch(e){}
const HW={mats:new Map(),last:0,pending:0,draw:0,g:null,rt:null,geo:null,sgeo:{},n:0,frz:0,frzMs:0,frzProg:0};
function hwKind(o){return o.isSkinnedMesh?'skin':o.isInstancedMesh?'inst':o.isSprite?'sprite':o.isPoints?'points':o.isLine?'line':o.isMesh?'mesh':''}
function hwAdd(o,m){const k=hwKind(o);if(!k||!m||m.isOutline===1)return;const key=m.uuid+k;if(HW.mats.has(key))return;
  if(HW.mats.size>900)HW.mats.delete(HW.mats.keys().next().value);
  HW.mats.set(key,{m,k,nb:o.isSkinnedMesh&&o.skeleton?o.skeleton.bones.length:0,cs:!!o.castShadow,px:null})}
function hwScan(root){root.traverse(o=>{if(!o.visible)return;const ms=o.material;if(!ms)return;if(Array.isArray(ms))ms.forEach(m=>hwAdd(o,m));else hwAdd(o,ms)})}
function hwGeo(){if(HW.geo)return HW.geo;const g=new THREE.BoxGeometry(.001,.001,.001);return HW.geo=g}
function hwSkinGeo(){if(HW.sgeo.g)return HW.sgeo.g;const g=hwGeo().clone();const n=g.attributes.position.count;
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Uint16Array(n*4),4));const w=new Float32Array(n*4);for(let i=0;i<n;i++)w[i*4]=1;g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(w,4));return HW.sgeo.g=g}
function hwProxy(e){if(e.px)return e.px;let o;const m=e.m;
  try{if(e.k==='skin'){const bones=[];for(let i=0;i<Math.max(1,e.nb);i++){const b=new THREE.Bone();if(i)bones[0].add(b);bones.push(b)}o=new THREE.SkinnedMesh(hwSkinGeo(),m);o.add(bones[0]);o.bind(new THREE.Skeleton(bones))}
    else if(e.k==='inst'){o=new THREE.InstancedMesh(hwGeo(),m,1)}
    else if(e.k==='sprite'){o=new THREE.Sprite(m)}
    else if(e.k==='points'){o=new THREE.Points(hwGeo(),m)}
    else if(e.k==='line'){o=new THREE.LineSegments(hwGeo(),m)}
    else o=new THREE.Mesh(hwGeo(),m)}catch(q){return null}
  o.frustumCulled=false;o.castShadow=e.cs;o.renderOrder=-1e4;o.userData.hwProxy=1;return e.px=o}
function hwGroup(){const g=HW.g||(HW.g=new THREE.Group());g.clear();for(const e of HW.mats.values()){const p=hwProxy(e);if(p)g.add(p)}
  const x=typeof P!=='undefined'&&P?P.x:0,z=typeof P!=='undefined'&&P?P.z:0;g.position.set(x,-.6,z);return g}
/* step 1: compile everything (no drawing) */
function hwCompile(){if(!HW.mats.size)return;const g=hwGroup();scene.add(g);const t=performance.now();try{renderer.compile(scene,camera)}catch(e){}scene.remove(g);HW.cms=Math.round(performance.now()-t)}
/* step 2: draw once into a tiny target: shadow versions + texture uploads */
function hwDraw(){if(!HW.mats.size)return;const g=hwGroup();if(!HW.rt)HW.rt=new THREE.WebGLRenderTarget(8,8);
  const prev=renderer.getRenderTarget(),ar=renderer.info.autoReset;scene.add(g);const t=performance.now();
  try{renderer.setRenderTarget(HW.rt);_hwRender(scene,camera)}catch(e){}renderer.setRenderTarget(prev);scene.remove(g);renderer.info.autoReset=ar;HW.dms=Math.round(performance.now()-t)}
let _hwRender=null;
{_hwRender=renderer.render.bind(renderer);const inner=renderer.render;renderer.render=function(sc,cam){
  if(sc===scene){if(HW.pending===1){HW.pending=2;hwCompile();HW.draw=18}else if(HW.draw>0&&--HW.draw===0)hwDraw()}
  const p0=renderer.info.programs.length;const r=inner.call(renderer,sc,cam);const p1=renderer.info.programs.length;
  if(sc===scene){if(p1>HW.last){try{hwScan(scene)}catch(e){}}HW.frameProg=(HW.frameProg||0)+(p1-p0);HW.last=p1}
  return r}}
/* new room: warm everything the game has drawn so far */
{const _er=enterRoom;enterRoom=function(){const r=_er.apply(this,arguments);HW.pending=1;return r}}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);HW.pending=1;return r}}
/* boss models downloaded ahead: unpack them in idle time and register their materials */
function hwModel(k){if(!BGL.ready[k]||HW['m_'+k])return;HW['m_'+k]=1;const L=BGL.tm[k]||[];
  for(const it of L){const ms=Array.isArray(it.mat)?it.mat:[it.mat];const fake={isSkinnedMesh:true,isMesh:true,skeleton:{bones:it.bones},castShadow:true};for(const m of ms)hwAdd(fake,m)}
  try{if(typeof bglOutlineMat==='function')hwAdd({isSkinnedMesh:true,isMesh:true,skeleton:{bones:(L[0]&&L[0].bones)||[0]},castShadow:false},bglOutlineMat())}catch(e){}
  HW.draw=Math.max(HW.draw,1);if(HW.pending!==1){HW.pending=1}}
const HW_Q=[];let hwBusy=0;
function hwPump(){if(hwBusy||!HW_Q.length)return;const k=HW_Q.shift();if(BGL.ready[k]){hwModel(k);setTimeout(hwPump,50);return}
  if(!BGL.b64[k]||BGL.parsing[k]){setTimeout(hwPump,400);HW_Q.push(k);return}
  hwBusy=1;const w=()=>{try{bglEnsure(k)}catch(e){}const chk=()=>{if(BGL.ready[k]){hwBusy=0;hwModel(k);setTimeout(hwPump,300)}else if(BGL.err[k]||!BGL.parsing[k]){hwBusy=0;setTimeout(hwPump,300)}else setTimeout(chk,100)};chk()};
  (window.requestIdleCallback||setTimeout)(w,{timeout:1500})}
{const _rg=bglRegister;bglRegister=function(k){const r=_rg.apply(this,arguments);try{if(!BGL.ready[k]&&HW_Q.indexOf(k)<0){HW_Q.push(k);setTimeout(hwPump,200)}}catch(e){}return r}}
/* hero model and anything already parsed */
setTimeout(()=>{try{for(const k in BGL.ready)if(BGL.ready[k])hwModel(k)}catch(e){}},3000);
/* ---------- freeze counter in the FPS meter ---------- */
{let lt=0;const _u=update;update=function(){const t=performance.now();if(lt&&S.running&&!S.paused){const d=t-lt;if(d>100&&d<5000){HW.frz++;HW.frzMs=Math.round(d);HW.frzProg=HW.frameProgPrev||0}}lt=t;HW.frameProgPrev=HW.frameProg||0;HW.frameProg=0;return _u.apply(this,arguments)}}
function hwLine(){return HW.frz?`фризы ${HW.frz} · последний ${HW.frzMs} мс${HW.frzProg?` (+${HW.frzProg} шейд.)`:''}`:'фризов нет'}
