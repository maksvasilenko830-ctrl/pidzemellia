/* =====================================================================
   BOSSES AND MINI-BOSSES REMASTERED (Blender pipeline, bossremesh.py).
   Each boss's procedural model was dumped part by part and rebuilt as ONE smooth skinned surface with baked
   shading; its bones are the original parts, so every pose, act, telegraph and effect of the boss rig drives it
   unchanged. The build is seeded (the same random layout as the dump), the merged parts are hidden (layer 31, so
   their children such as glowing eyes stay), glows/transparent/additive parts are kept as they were.
   If a build ever differs from the dump (node signature), the boss keeps its old model.
   Visual only: no stats, timings, hitboxes or AI are touched.
   ===================================================================== */
const BGL={b64:{},cfg:{},has:{},tm:{},ready:{},parsing:{},pending:{},err:{},bad:{},loading:{}};
function bglHash(s){let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h}
/* js/bg_index.js lists every remastered boss (small); each model's data (js/bg_<type>.js) is loaded only when needed */
function bglIndex(map){for(const k in map){BGL.cfg[k]=map[k];BGL.has[k]=1;if(BGL.wrapOne)BGL.wrapOne(k)}}
function bglRegister(k,b64,cfg){BGL.b64[k]=b64;if(cfg)BGL.cfg[k]=cfg;BGL.has[k]=1;BGL.loading[k]=0;if(BGL.wrapOne)BGL.wrapOne(k);if(BGL.want&&BGL.want[k])bglEnsure(k)}
function bglLoad(k){if(BGL.b64[k]||BGL.loading[k]||!BGL.has[k])return;BGL.loading[k]=1;(BGL.want||(BGL.want={}))[k]=1;
  if(typeof BGL_CFG!=='undefined'&&k in BGL_CFG){const fail=()=>{BGL.loading[k]=0;BGL.err[k]='load';const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==='function')P.forEach(glbUnmask)};
    fetch('assets/glb/'+k+'.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,BGL_CFG[k])).catch(e=>{console.warn('model '+k+' not loaded',e);fail()});return}
  const s=document.createElement('script');s.src='js/bg_'+k+'.js';s.async=true;s.onerror=()=>{BGL.loading[k]=0;BGL.err[k]='load';const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==='function')P.forEach(glbUnmask)};document.head.appendChild(s)}
function bglSeed(k){let s=0x9e3779b9^(k.split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7));return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function bglEnsure(k){if(BGL.ready[k]||BGL.parsing[k]||!THREE.GLTFLoader)return;if(!BGL.b64[k]){bglLoad(k);return}BGL.parsing[k]=1;
  try{const src=BGL.b64[k];let u8;if(src instanceof ArrayBuffer)u8=new Uint8Array(src);else{const bin=atob(src);u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i)}
    new THREE.GLTFLoader().parse(u8.buffer,'',g=>{const T=g.scene;T.updateMatrixWorld(true);const L=[];
      T.traverse(o=>{if(!o.isSkinnedMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];
        ms.forEach(m=>{if(m.map)m.map.encoding=THREE.LinearEncoding;const env=typeof ENVTEX!=='undefined'&&ENVTEX;
          if(m.metalnessMap){m.metalness=1;if(env){m.envMap=env;m.envMapIntensity=.8}}else if(m.metalness>.4&&env){m.envMap=env;m.envMapIntensity=.8}
          m.userData.rim=.15;m.userData.paint=.3;m.needsUpdate=true});
        L.push({geo:o.geometry,mat:o.material,bones:o.skeleton.bones.map(b=>parseInt(String(b.name).replace(/^\D+/,''),10))})});
      BGL.tm[k]=L;BGL.ready[k]=true;BGL.parsing[k]=0;BGL.b64[k]=1;
      const P=BGL.pending[k]||[];BGL.pending[k]=[];for(const gg of P){try{if(gg.userData&&!gg.userData.bg)bglBind(k,gg)}catch(e){console.error('boss glb bind '+k,e)}if(typeof glbUnmask==='function')glbUnmask(gg)}
    },e=>{BGL.err[k]=String(e);BGL.parsing[k]=0;console.error('boss glb '+k,e);const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==='function')P.forEach(glbUnmask)})}catch(e){BGL.err[k]=String(e);BGL.parsing[k]=0}}
/* ink outline for skinned meshes (same look as addOutline's inverted hull, but it follows the bones) */
let _bglOutl=null;
function bglOutlineMat(){if(_bglOutl)return _bglOutl;const m=new THREE.MeshBasicMaterial({color:typeof TOON_INK!=='undefined'?TOON_INK:0x1a1410,side:THREE.BackSide});m.skinning=true;m.userData.isOutline=1;
  m.onBeforeCompile=sh=>{sh.uniforms.uThick={value:.0036};sh.vertexShader='uniform float uThick;\n'+sh.vertexShader.replace('#include <project_vertex>','vec3 objectNormal=vec3(normal);\n#include <skinnormal_vertex>\nvec4 mvPosition=modelViewMatrix*vec4(transformed,1.0);vec3 onrm=normalize(normalMatrix*objectNormal);mvPosition.xyz+=onrm*uThick*max(4.0,-mvPosition.z);gl_Position=projectionMatrix*mvPosition;')};
  m.customProgramCacheKey=()=>'inkOutlineSk';if(typeof CACHED!=='undefined')CACHED.add(m);return _bglOutl=m}
const _bglZero=new THREE.Matrix4().makeScale(0,0,0),_bglM=new THREE.Matrix4();
/* bone matrices: a part that the rig hides (visible=false) or drops out of the scene collapses with it */
function bglSkelUpdate(g){return function(){const bones=this.bones,inv=this.boneInverses,arr=this.boneMatrices;
  for(let i=0;i<bones.length;i++){let b=bones[i],ok=true,top=b;for(let o=b;o;o=o.parent){if(!o.visible){ok=false;break}top=o;if(o===g)break}
    if(ok&&top!==g&&!top.isScene)ok=false;(ok?_bglM.multiplyMatrices(b.matrixWorld,inv[i]):_bglZero).toArray(arr,i*16)}
  if(this.boneTexture!==undefined&&this.boneTexture!==null)this.boneTexture.needsUpdate=true}}
function bglSig(nodes){return bglHash(nodes.map(o=>o.type).join(','))}
function bglBind(k,g){const T=BGL.tm[k],cfg=BGL.cfg[k]||{},u=g.userData;if(!T||!u._bglNodes)return false;const nodes=u._bglNodes,W=u._bglW;
  if((cfg.n&&cfg.n!==nodes.length)||(cfg.sig!=null&&cfg.sig!==u._bglSig)){if(!BGL.bad[k]){BGL.bad[k]=1;console.warn('boss glb '+k+': build differs from the remaster, old model kept')}return false}
  const BM=new THREE.Matrix4(),meshes=[],holder=new THREE.Group();holder.name='bgl_'+k;
  const outl=typeof PREFS==='undefined'||PREFS.outline!==false;
  for(const t of T){const bones=t.bones.map(i=>nodes[i]||g),sk=new THREE.Skeleton(bones,t.bones.map(i=>new THREE.Matrix4().copy(W[i]||W[0]).invert()));sk.update=bglSkelUpdate(g);
    const o=new THREE.SkinnedMesh(t.geo,Array.isArray(t.mat)?t.mat.map(m=>m.clone()):t.mat.clone());o.bind(sk,BM);
    o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;o.userData.outl=1;o.userData.bgl=1;holder.add(o);meshes.push(o);
    if(outl){const ol=new THREE.SkinnedMesh(t.geo,bglOutlineMat());ol.bind(sk,BM);ol.frustumCulled=false;ol.castShadow=false;ol.receiveShadow=false;ol.userData.isOutline=1;ol.raycast=()=>{};holder.add(ol)}}
  /* hide the merged parts only (their children, e.g. glowing eyes, stay); no ink hull on them */
  for(const i of (cfg.hide||[])){const o=nodes[i];if(o&&o.isMesh){o.layers.set(31);o.userData.bglHidden=1;o.userData.outl=o.userData.outl||1;o.castShadow=false;o.receiveShadow=false;o.raycast=()=>{}}}
  for(const o of nodes){if(o&&o.children)for(const c of o.children)if(c.userData&&c.userData.isOutline&&o.userData.bglHidden)c.layers.set(31)}
  g.add(holder);u.bg=new BglCtl(g,meshes);return true}
class BglCtl{constructor(g,meshes){this.g=g;this.meshes=meshes;this.flashT=0;this.mats=null;BGL_LIVE.add(this)}
  collectMats(){if(this.mats)return this.mats;const L=[];for(const o of this.meshes)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m&&m.emissive)L.push(m)});return this.mats=L}
  flash(col,dur){this.flashT=Math.max(this.flashT,dur||.08);this.flashCol=new THREE.Color(col);this.flashDur=dur||.08;
    for(const m of this.collectMats()){if(!m.userData._fe){m.userData._fe=m.emissive.clone();m.userData._fi=m.emissiveIntensity}}}
  step(dt){if(this.flashT<=0)return;this.flashT-=dt;const k=Math.max(0,this.flashT/this.flashDur);
    for(const m of this.collectMats()){const e0=m.userData._fe;if(!e0)continue;if(this.flashT<=0){m.emissive.copy(e0);m.emissiveIntensity=m.userData._fi;m.userData._fe=null}else{m.emissive.copy(e0).lerp(this.flashCol,.85*k);m.emissiveIntensity=Math.max(m.userData._fi,.9*k)}}}}
const BGL_LIVE=new Set();
/* seeded build (same random layout as the dump), node list and world matrices kept for the bind */
function bglBuildWith(k,fn,self,args){if(!BGL.has[k]||window.BGL_OFF)return fn.apply(self,args);const R=Math.random;Math.random=bglSeed(k);let g;try{g=fn.apply(self,args)}finally{Math.random=R}
  if(!g||!g.userData)return g;const u=g.userData;g.updateMatrixWorld(true);const nodes=[];g.traverse(o=>nodes.push(o));
  u._bglNodes=nodes;u._bglW=nodes.map(o=>o.matrixWorld.clone());u._bglSig=bglSig(nodes);
  if(BGL.ready[k]){try{bglBind(k,g)}catch(e){console.error('boss glb bind '+k,e)}}else{if(typeof glbMaskVis==='function')glbMaskVis(g,(typeof MOB!=='undefined'&&MOB[k]&&MOB[k].boss)?15000:5000);bglEnsure(k);(BGL.pending[k]||(BGL.pending[k]=[])).push(g)}
  return g}
/* boss parts built by their own functions (the First God's stone hands) */
const BGL_FN={godHandL:['godHand',s=>s<0?'godHandL':'godHandR'],godHandR:['godHand',s=>s<0?'godHandL':'godHandR']};
const BGL_EXTRA={firstgod:['godHandL','godHandR']};
if(typeof MOB!=='undefined'){
  const wrap=k=>{const F=BGL_FN[k];if(F){const f=window[F[0]];if(typeof f!=='function'||f._bgl)return;const w=function(){return bglBuildWith(F[1].apply(this,arguments),f,this,arguments)};w._bgl=1;window[F[0]]=w;return}
    const d=MOB[k];if(!d||!d.build||d._bgl)return;const _b=d.build;d._bgl=1;
    d.build=function(){return bglBuildWith(k,_b,this,arguments)}};
  BGL.wrapOne=wrap}
/* hit flashes: skinned meshes glow instead of swapping material (a plain material would drop them to the bind pose) */
if(typeof flashObj==='function'){const _fo=flashObj;flashObj=function(holder,mesh,col=0xffffff,dur=.07){const u=mesh&&mesh.userData;
  if(u&&u.bg){const now=performance.now();if(holder._flLast&&now-holder._flLast<(holder.def&&holder.def.boss?260:110))return;holder._flLast=now;u.bg.flash(col,dur);return}
  return _fo(holder,mesh,col,dur)}}
{const _up=update;update=function(dt){_up(dt);try{for(const c of BGL_LIVE){c.step(Math.min(dt,.05));if(c.flashT<=0&&!c.g.parent)BGL_LIVE.delete(c)}}catch(e){}}}
/* when a land is built, parse its bosses and mini-bosses (one after another), so their first spawn rarely waits */
BGL.queue=[];
function bglPump(){if(!BGL.queue.length)return;if(Object.keys(BGL.parsing).some(k=>BGL.parsing[k])){setTimeout(bglPump,250);return}
  const k=BGL.queue.shift();if(!BGL.ready[k])bglEnsure(k);setTimeout(bglPump,BGL.queue.length?350:0)}
if(typeof buildArea==='function'){const _ba=buildArea;buildArea=function(w,d,kind,bk){const r=_ba.apply(this,arguments);
  try{const B=typeof BIOMES!=='undefined'&&BIOMES[bk];if(B){const want=[];const add=v=>{if(typeof v==='string'){if(BGL.has[v]&&!BGL.ready[v]&&want.indexOf(v)<0)want.push(v)}else if(Array.isArray(v))v.forEach(add);else if(v&&typeof v==='object')Object.values(v).forEach(add)};
    add(B.boss);add(B.special);add(B.elite);add(B.elites);add(B);if(BGL_EXTRA[B.boss])add(BGL_EXTRA[B.boss]);const fresh=want.filter(k=>BGL.queue.indexOf(k)<0);if(fresh.length){BGL.queue.unshift(...fresh);setTimeout(bglPump,60)}}}catch(e){}
  return r}}
