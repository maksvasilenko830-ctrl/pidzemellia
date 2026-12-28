/* =====================================================================
   ART STYLE — one painted-toon look for heroes, monsters, bosses and lands
   1. Shading. Every standard material gets: soft two-step cel light from
      the sun and lamps (instead of plastic gradients), a brushed colour
      variation that sticks to each object like paint, and a rim of sky
      light on silhouettes. No textures needed, no extra draw calls.
   2. Picture. Bloom on everything that glows (magic, eyes, fire, runes),
      a gentle grade (warm lights, cool shadows, richer colour) and a
      vignette. Turned off in the fast mode.
   ===================================================================== */
const ARTU={uArtRim:{value:new THREE.Color(0xa8c4ee)},uArtRimK:{value:.34},uArtPaint:{value:1}};
const ART_PARS=`
uniform vec3 uArtRim;uniform float uArtRimK;uniform float uArtPaint;varying vec3 vArtP;
float artH(vec3 p){p=fract(p*.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float artN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
  return mix(mix(mix(artH(i),artH(i+vec3(1.,0.,0.)),f.x),mix(artH(i+vec3(0.,1.,0.)),artH(i+vec3(1.,1.,0.)),f.x),f.y),
             mix(mix(artH(i+vec3(0.,0.,1.)),artH(i+vec3(1.,0.,1.)),f.x),mix(artH(i+vec3(0.,1.,1.)),artH(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float artRamp(float x){return smoothstep(-.05,.12,x)*.6+smoothstep(.36,.56,x)*.4;}
vec3 artRimL(vec3 n){float fr=1.0-saturate(dot(n,normalize(vViewPosition)));return uArtRim*(fr*fr*fr)*uArtRimK;}
`;
const ART_PAINT=`
  { float an=artN(vArtP*3.1)*.62+artN(vArtP*9.3+7.0)*.38; float ak=uArtPaint*(1.0-metalness*.55);
    diffuseColor.rgb*=mix(1.0,.83+.34*an,ak);
    diffuseColor.rgb*=mix(vec3(1.0),mix(vec3(.95,.99,1.06),vec3(1.06,1.0,.93),artN(vArtP*1.15+3.0)),ak); }
`;
const ART_LIGHT=THREE.ShaderChunk.lights_physical_pars_fragment.replace(
  'float dotNL = saturate( dot( geometry.normal, directLight.direction ) );',
  'float dotNL = artRamp( dot( geometry.normal, directLight.direction ) );');
function artPatch(sh,m){
  if(m&&m.userData&&m.userData.art===false)return;
  sh.uniforms.uArtRim=ARTU.uArtRim;sh.uniforms.uArtRimK=m&&m.userData&&m.userData.rim!=null?{value:m.userData.rim}:ARTU.uArtRimK;
  /* models with painted textures (Blender heroes and bosses) take only a little of the brushed variation: on a face it reads as blotches */
  sh.uniforms.uArtPaint=m&&m.userData&&m.userData.paint!=null?{value:m.userData.paint*ARTU.uArtPaint.value}:ARTU.uArtPaint;
  sh.vertexShader='varying vec3 vArtP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvArtP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+ART_PARS)
    .replace('#include <lights_physical_pars_fragment>',ART_LIGHT)
    .replace('#include <color_fragment>','#include <color_fragment>\n'+ART_PAINT)
    .replace('vec3 outgoingLight = reflectedLight.directDiffuse','vec3 outgoingLight = artRimL(normal) + reflectedLight.directDiffuse');
}
THREE.MeshStandardMaterial.prototype.onBeforeCompile=function(sh){artPatch(sh,this)};
/* grass already bends in the wind: keep its own hook and add the paint on top */
{const _sw=swayMat;swayMat=function(m){_sw(m);const f=m.onBeforeCompile;m.onBeforeCompile=function(sh){f.call(this,sh);artPatch(sh,this)};return m}}
/* materials built before this file loaded compile again with the new look */
for(const k in MC){const m=MC[k];if(m&&m.isMeshStandardMaterial)m.needsUpdate=true}
scene.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial)m.needsUpdate=true});

/* ---------- picture: bloom + grade + vignette ---------- */
const ART_GRADE={uniforms:{tDiffuse:{value:null},uImp:{value:0},uImpInv:{value:0},uImpCol:{value:new THREE.Color(1,1,1)},uImpDark:{value:new THREE.Color(.03,.02,.05)},uTone:{value:1},uExp:{value:1.0},uSat:{value:1.04},uCon:{value:1.08},uVig:{value:.75},uLift:{value:-.01},
    uWarm:{value:new THREE.Vector3(1.04,1.0,.93)},uCool:{value:new THREE.Vector3(.93,.98,1.08)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  /* filmic curve first: bright cloth and snow roll off softly instead of clipping to flat white */
  fragmentShader:`uniform sampler2D tDiffuse;uniform float uImp,uImpInv;uniform vec3 uImpCol,uImpDark;uniform float uTone,uExp,uSat,uCon,uVig,uLift;uniform vec3 uWarm,uCool;varying vec2 vUv;
  float kn(float x){return x<.76?x:.76+.24*(1.-exp(-(x-.76)/.24));}
  /* soft shoulder on the brightest channel: stacked fire stays orange and lightning stays blue instead of
     turning flat white; a third of the per-channel curve lets the very hottest cores go pale */
  vec3 knee(vec3 x){float m=max(x.r,max(x.g,x.b));vec3 hue=m>.76?x*(kn(m)/m):x;vec3 per=vec3(kn(x.r),kn(x.g),kn(x.b));return mix(hue,per,.3);}
  void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;if(uTone>.5)c=knee(c*uExp);float l=dot(c,vec3(.2126,.7152,.0722));
    c=mix(vec3(l),c,uSat);c=(c-.5)*uCon+.5+uLift;c*=mix(uCool,uWarm,smoothstep(.05,.8,l));
    vec2 d=vUv-.5;c*=1.0-uVig*dot(d,d);
    /* anime impact frame: the picture snaps to two flat tones (inverted on alternate frames) */
    if(uImp>0.){float l2=dot(c,vec3(.299,.587,.114)),t2=smoothstep(.3,.42,l2);vec3 ink=mix(uImpDark,uImpCol,uImpInv>.5?1.-t2:t2);c=mix(c,ink,uImp);}
    gl_FragColor=vec4(max(c,0.0),1.0);}`};
const ARTP={comp:null,bloom:null,grade:null,busy:false,failed:false,lv:typeof PREFS!=='undefined'&&PREFS.artLv===1?1:2};
/* cost control: level 2 = smoothing (MSAA) at up to 1.25x pixels; level 1 = no MSAA at 1x pixels.
   High-DPI screens are already sharp, so they get 2 samples instead of 4 */
const artPr=()=>Math.min(renderer.getPixelRatio(),ARTP.lv>=2?1.25:1);
const artSamples=()=>ARTP.lv>=2?(artPr()>1.1?2:4):0;
const artPostOn=()=>!ARTP.failed&&PREFS.quality!=='low'&&PREFS.artPost!==false&&!!THREE.EffectComposer;
function artPostSize(){if(!ARTP.comp)return;ARTP.comp.setPixelRatio(artPr());ARTP.comp.setSize(innerWidth,innerHeight)}
function artPostDrop(){const c=ARTP.comp;if(!c)return;try{c.renderTarget1.dispose();c.renderTarget2.dispose();ARTP.bloom&&ARTP.bloom.dispose&&ARTP.bloom.dispose()}catch(e){}ARTP.comp=ARTP.bloom=ARTP.grade=null}
function artPostInit(){if(ARTP.comp)return;const pr=artPr(),w=Math.max(2,innerWidth*pr|0),h=Math.max(2,innerHeight*pr|0);
  /* HDR buffer where the GPU allows it: glows can go above white, so only real light sources bloom */
  const hdr=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float');ARTP.hdr=hdr;const type=hdr?THREE.HalfFloatType:THREE.UnsignedByteType;
  let rt;const ns=artSamples();if(ns>0&&renderer.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget){rt=new THREE.WebGLMultisampleRenderTarget(w,h,{format:THREE.RGBAFormat,type});rt.samples=ns}
  else rt=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type});
  const c=new THREE.EffectComposer(renderer,rt);c.addPass(new THREE.RenderPass(scene,camera));
  const b=new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),hdr?.7:.5,.55,hdr?1.15:.93);if(hdr&&b.highPassUniforms)b.highPassUniforms.smoothWidth.value=.35;c.addPass(b);
  const g=new THREE.ShaderPass(ART_GRADE);g.uniforms.uTone.value=hdr?1:0;c.addPass(g);ARTP.comp=c;ARTP.bloom=b;ARTP.grade=g;artPostSize()}
{const _r=renderer.render.bind(renderer);
  renderer.render=function(sc,cam){
    if(ARTP.busy||sc!==scene||cam!==camera||renderer.getRenderTarget()!==null||!artPostOn())return _r(sc,cam);
    ARTP.busy=true;try{artPostInit();ARTP.comp.render();ARTP.fails=0}catch(e){ARTP.fails=(ARTP.fails||0)+1;if(ARTP.fails<4)console.warn('post frame skipped',e&&e.message);else{console.error(e);ARTP.failed=true}try{_r(sc,cam)}catch(q){}}finally{ARTP.busy=false}}}
addEventListener('resize',artPostSize);
{const _rs=resize;resize=function(){_rs();artPostSize()}}

/* if the full picture costs too much (under ~48 FPS for 4 s of play), drop the smoothing and render the
   post-processing at 1x pixels — before the general guard in perf.js switches the whole game to the fast mode */
{let acc=0,n=0,slow=0,last=performance.now();
  const tick=()=>{const now=performance.now(),dt=now-last;last=now;
    if(ARTP.lv>=2&&ARTP.comp&&typeof S!=='undefined'&&S.running&&!S.paused&&dt<500&&PREFS.autoLow!==false){acc+=dt;n++;if(acc>2000){const fps=n*1000/acc;acc=0;n=0;slow=fps<48?slow+1:0;
      if(slow>=2){ARTP.lv=1;PREFS.artLv=1;try{savePrefs()}catch(e){}artPostDrop()}}}
    requestAnimationFrame(tick)};requestAnimationFrame(tick)}
/* choosing "high quality" by hand brings the full picture back */
{const q=document.getElementById('qHigh');if(q)q.addEventListener('click',()=>{ARTP.lv=2;PREFS.artLv=2;try{savePrefs()}catch(e){}artPostDrop()})}
