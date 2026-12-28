/* =====================================================================
   BOSS FORM — sculpted bodies for the bosses on the game's own skeletons.
   js/bg_<boss>.js files marked with z carry a baked atlas (colour, relief, metal, light) and a flutter channel (uv2):
   leaves, fur, cloth and feathers move by themselves, painted light breathes, the ink outline is off for them.
   Visual only: health, damage, timings, hitboxes and AI are untouched. Load it right after js/bg_index.js.
   ===================================================================== */
const BZ={T:{value:0},live:new Set()};
function bzMat(M,z,U){const env=typeof ENVTEX!=='undefined'&&ENVTEX;['map','emissiveMap','normalMap','metalnessMap','roughnessMap'].forEach(n=>{const t=M[n];if(t&&!t._bz){t._bz=1;t.encoding=THREE.LinearEncoding;t.anisotropy=4;t.needsUpdate=true}});
  M.metalness=1;M.roughness=1;if(env){M.envMap=env;M.envMapIntensity=z.env||1.1}M.emissive=new THREE.Color(1,1,1);M.emissiveIntensity=z.em||1.25;M.color.setScalar(z.col||1.28);M.vertexColors=true;const leaf=/_leaf/.test(M.name)||z.lf&&/_cloth/.test(M.name);if(leaf){M.normalMap=null;M.metalnessMap=null;M.metalness=0;M.roughnessMap=null;M.roughness=.92;M.envMapIntensity*=.6;M.emissiveMap=null;M.emissive.setScalar(0);if(z.colf)M.color.setScalar(z.colf)}
  M.userData={rim:leaf?0:/_cloth/.test(M.name)?(z.rimc||0):z.rim==null?.7:z.rim,paint:z.paint==null?.10:z.paint};
  M.onBeforeCompile=function(sh){if(typeof artPatch==='function')artPatch(sh,this);sh.uniforms.uBt=BZ.T;sh.uniforms.uBf=U.f;sh.uniforms.uBc=U.c;sh.uniforms.uBw=U.w;sh.uniforms.uBh=U.h;
    sh.vertexShader='attribute vec2 uv2;uniform float uBt,uBw;\n'+sh.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
      {float bw=uv2.x*uBw,bp=uv2.y*6.2832;transformed+=bw*vec3(sin(uBt*1.7+bp+position.y*.9)+.45*sin(uBt*4.3+bp*2.3+position.x*2.),.35*sin(uBt*2.3+bp*1.7+position.x),cos(uBt*1.4+bp+position.y*.8)+.4*sin(uBt*3.7+bp*3.1+position.z*2.));}`);
    sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uBt,uBf,uBh;uniform vec3 uBc;\nvoid main() {')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=uBh*(.88+.12*sin(uBt*2.1));')
      .replace('#include <normal_fragment_begin>',leaf?THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - 1\.0/,'1.0'):'#include <normal_fragment_begin>')
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.directSpecular='+(leaf?'vec3(0.);':/_cloth/.test(M.name)?'min(reflectedLight.directSpecular,vec3(.22));':'min(reflectedLight.directSpecular,vec3(1.6));'))
      .replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,uBc,uBf);')};
  M.customProgramCacheKey=()=>'bossform'+(M.side===2?1:0)+(leaf?'l':/_cloth/.test(M.name)?'c':'');if(typeof _polished!=='undefined')_polished.add(M);M.needsUpdate=true;return M}
if(typeof bglBind==='function'){const _b=bglBind;bglBind=function(k,g){const ok=_b.apply(this,arguments),z=(BGL.cfg[k]||{}).z,B=g.userData.bg;
  if(ok&&z&&B)try{const U={f:{value:0},c:{value:new THREE.Color(1,1,1)},w:{value:1},h:{value:1}};B.bz=U;B.meshes.forEach(o=>{(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>bzMat(m,z,U))});
    (z.off||[]).forEach(i=>{const o=g.userData._bglNodes[i];if(o)o.layers.set(31)});
    if(!z.ink&&B.meshes[0])B.meshes[0].parent.children.forEach(o=>{if(o.userData.isOutline)o.visible=false});
    B.flash=function(col,dur){this.flashT=Math.max(this.flashT,dur||.08);this.flashDur=dur||.08;U.c.value.set(col)};
    B.step=function(dt){if(this.flashT<=0)return;this.flashT-=dt;U.f.value=.62*Math.max(0,this.flashT/this.flashDur)};
    if(z.fx&&typeof BZFX!=='undefined'&&BZFX[z.fx])BZFX[z.fx](g,U)}catch(e){console.error('bossform '+k,e)}
  return ok}}
{const _u=update;update=function(dt){_u.apply(this,arguments);BZ.T.value+=Math.min(dt,.05)}}
/* parts that had no slot for a sculpted model: the Sleeper, its sky eye, and the eye, heart and skull of the First God */
if(typeof bglIndex==='function'&&typeof BGL_FN!=='undefined'){try{BGL_FN.godHeart=['godHeart',()=>'godHeart'];BGL_EXTRA.firstgod=[...new Set([].concat(BGL_EXTRA.firstgod||[],['godHeart','godEye','godSkull']))];BGL_EXTRA.sleeper=['voidEye'];
  /* the Sleeper is laid out at random: put its eyes, feelers and drifting islands where the sculpted model expects them */
  {const d=typeof MOB!=='undefined'&&MOB.sleeper,E=[[1.0867,0.8484,1.0269,0.2339,0.2034,-0.0501,0.9494],[-1.4919,0.8645,0.4527,0.2567,-0.3434,0.0982,0.8981],[-1.5089,0.5171,0.3974,0.2591,-0.3555,0.1032,0.8921],[-1.4926,1.138,0.4506,0.2568,-0.3439,0.0983,0.8979],[-0.6202,-0.5024,1.2914,0.2248,-0.1072,0.0249,0.9682],[0.5603,-0.2933,1.3121,0.2241,0.0962,-0.0222,0.9696],[1.4401,0.6167,0.5808,0.2513,0.315,-0.0869,0.9111],[0.7346,-0.5801,1.2447,0.2263,0.1287,-0.0302,0.965],[0.8854,0.6489,1.167,0.229,0.1587,-0.0379,0.9597],[-0.9241,-0.0228,1.1437,0.2298,-0.1668,0.04,0.958],[1.4821,0.4186,0.4807,0.2555,0.3373,-0.0956,0.901],[1.0669,-0.2721,1.043,0.2334,0.1987,-0.0488,0.9506],[-1.3628,-0.5998,0.7194,0.2456,-0.283,0.0752,0.9241],[1.0845,1.0714,1.0288,0.2339,0.2029,-0.05,0.9496]],T=[[1.4,-0.8,0.0,0.2287,0.6691,0.2287,0.6691],[1.0724,-0.8,0.7714,0.182,0.414,0.0849,0.8878],[0.2431,-0.8,1.1818,0.227,0.0849,0.0199,0.97],[-0.7,-0.8,1.0393,0.3872,-0.2371,-0.1038,0.8849],[-1.3156,-0.8,0.4104,0.2801,-0.539,-0.1961,0.7698],[-1.3156,-0.8,-0.4104,-0.1089,0.8042,0.1555,-0.5631],[-0.7,-0.8,-1.0393,-0.0933,0.901,0.3481,-0.2414],[0.2431,-0.8,-1.1818,0.0341,0.9166,0.3902,0.0802],[1.0724,-0.8,-0.7714,0.16,0.8389,0.3431,0.3912]],O=[[4.2,-0.784,0.0],[2.1,1.0841,3.6373],[-2.1,1.0563,3.6373],[-4.2,-0.5831,0.0],[-2.1,-0.7059,-3.6373],[2.1,0.5297,-3.6373]];
   if(d&&d.build&&!d._bzLay&&!BGL.has.sleeper){d._bzLay=1;const _b=d.build;d.build=function(){const g=_b.apply(this,arguments);try{const u=g.userData,put=(o,a)=>{o.position.set(a[0],a[1],a[2]);if(a.length>3)o.quaternion.set(a[3],a[4],a[5],a[6])};
     u.eyes.forEach((o,i)=>E[i]&&put(o.e,E[i]));u.tend.forEach((o,i)=>T[i]&&o.segs[0].parent&&put(o.segs[0].parent,T[i]));u.orb.children.forEach((o,i)=>{if(O[i])put(o,O[i]);while(o.children.length>1)o.remove(o.children[1])})}catch(e){console.error('sleeper layout',e)}return g}}}
  const add={};for(const k of['sleeper','godHeart','godEye','godSkull','voidEye'])if(!BGL.has[k])add[k]={};bglIndex(add);
  /* a part already standing in the arena: bind it as if it had just been built at the origin */
  const slot=(k,g)=>{if(!g||g.userData._bz)return;g.userData._bz=1;if(!BGL.has[k]||g.userData._bglNodes)return;const p=g.position.clone(),q=g.quaternion.clone(),s=g.scale.clone(),par=g.parent;if(par)par.remove(g);g.position.set(0,0,0);g.quaternion.identity();g.scale.setScalar(1);try{bglBuildWith(k,()=>g,null,[])}finally{g.position.copy(p);g.quaternion.copy(q);g.scale.copy(s);if(par)par.add(g);g.updateMatrixWorld(true)}};
  window.bzSlot=slot;
  /* the great eye over the arena in the second half of the fight: a picture only, it does not hit */
  const skyEye=m=>{const e=new THREE.Group(),mt=new THREE.MeshBasicMaterial(),S_=r=>new THREE.Mesh(new THREE.SphereGeometry(r,8,6),mt),b=S_(3.2),i=S_(1.8),p=S_(.8),lt=S_(3.4),lb=S_(3.4);i.position.z=2.1;p.position.z=3;e.add(b,i,p,lt,lb);e.position.set(0,15,-A.d/2+2);scene.add(e);m.bigEye=e;m.lids=[lt,lb];m.lidK=0;A.bigEye=e;try{SFX.big();shake(.5)}catch(q){}};window.bzSkyEye=skyEye;
  {const _u=update;update=function(dt){_u.apply(this,arguments);try{const m=S.boss;if(m&&m.type==='firstgod'){if(typeof A!=='undefined'&&A&&A.godSkull){if(!A.godSkull.userData._bz&&BGL.has.godSkull&&A.godSkull.parent)for(const c of A.godSkull.parent.children)if(c!==A.godSkull&&Math.abs(c.position.x)<9.5&&Math.abs(c.position.z+A.d/2+1.5)<.3&&c.rotation.z<-.2)c.visible=false;slot('godSkull',A.godSkull)}if(m.G&&m.G.eye)slot('godEye',m.G.eye.g)}else if(m&&m.type==='sleeper'){if(!m.bigEye&&!m.dead&&!(m.intro>0)&&m.hp<m.maxHp*.5&&BGL.has.voidEye){bglEnsure('voidEye');if(BGL.ready.voidEye)skyEye(m)}if(m.bigEye)slot('voidEye',m.bigEye)}}catch(e){if(!window._bzE){window._bzE=1;console.error('boss slots',e)}}}}
}catch(e){console.error('boss slots',e)}}
