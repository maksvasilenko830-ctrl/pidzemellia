/* ===== GRAPHICS SETTINGS + FPS METER =====
   Presets Ultra / High / Medium / Low and every switch on its own: render scale, shadows (off / low / high, and
   who casts them), post effects (glow and colour grade), smoothing, outlines, weather, particles, light from effects.
   The FPS meter (F2 or the checkbox) shows frames per second, the slowest frame, and where the time goes:
   game logic, drawing, and how many draw calls the picture needs.
   A busy room needs ~1000 draw calls; shadows add ~25% of them and outlines ~20%, so on Medium only the hero,
   bosses and mini-bosses cast shadows and on Low there are no shadows, no outlines and no post effects. */
const GFX_PRE={
  ultra:{scale:1,cap:1.75,shadow:2,cast:'all',post:1,aa:1,outline:1,weather:1,parts:1,lights:4},
  high:{scale:1,cap:1.25,shadow:2,cast:'all',post:1,aa:1,outline:1,weather:1,parts:1,lights:4},
  medium:{scale:1,cap:1,shadow:1,cast:'big',post:1,aa:0,outline:1,weather:1,parts:.7,lights:2},
  low:{scale:.75,cap:1,shadow:0,cast:'none',post:0,aa:0,outline:0,weather:0,parts:.4,lights:0}};
const GFX_NAMES={ultra:'Ультра',high:'Высокие',medium:'Средние',low:'Низкие',custom:'Свои'};
if(!PREFS.gfx){PREFS.gfx=Object.assign({preset:PREFS.quality==='low'?'low':'high'},GFX_PRE[PREFS.quality==='low'?'low':'high'])}
const G_=()=>PREFS.gfx;PREFS.autoLow=false;
function gfxApply(full){const g=G_();
  PREFS.quality=(g.preset==='low'||(!g.post&&!g.shadow))?'low':'high';
  PREFS.artPost=!!g.post;PREFS.outline=!!g.outline;
  try{renderer.setPixelRatio(Math.max(.5,Math.min(devicePixelRatio||1,g.cap||1)*(g.scale||1)))}catch(e){}
  try{sun.castShadow=g.shadow>0;const sz=g.shadow>=2?2048:1024;if(sun.shadow.mapSize.x!==sz){sun.shadow.mapSize.set(sz,sz);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}catch(e){}
  try{if(typeof ARTP!=='undefined'){const lv=g.aa?2:1;if(ARTP.lv!==lv){ARTP.lv=lv;PREFS.artLv=lv;if(typeof artPostDrop==='function')artPostDrop()}if(!g.post&&typeof artPostDrop==='function')artPostDrop()}}catch(e){}
  try{if(typeof _outlMat!=='undefined'&&_outlMat)_outlMat.visible=!!g.outline;if(typeof _bglOutl!=='undefined'&&_bglOutl)_bglOutl.visible=!!g.outline}catch(e){}
  try{if(typeof LB!=='undefined'&&LB.K!==g.lights){LB.K=g.lights;for(const l of LB.slots.splice(g.lights))if(l.parent)l.parent.remove(l)}}catch(e){}
  if(!g.weather&&typeof WX!=='undefined'&&WX.kind&&WX.kind!=='none')try{setWeather('none')}catch(e){}
  gfxCasters();try{resize()}catch(e){}try{savePrefs()}catch(e){}gfxUI()}
/* who casts shadows: all / big (hero, bosses, mini-bosses) / none */
function gfxCastOf(m){const c=G_().cast;return c==='all'||(c==='big'&&m&&m.def&&(m.def.boss||m.def.mini))}
function gfxCasters(){const c=G_().cast;if(typeof scene==='undefined')return;
  const keep=new Set();if(c==='big'){if(typeof P!=='undefined'&&P&&P.mesh)keep.add(P.mesh);if(typeof mobs!=='undefined')for(const m of mobs)if(m&&m.mesh&&gfxCastOf(m))keep.add(m.mesh);
    if(typeof NET!=='undefined'&&NET&&NET.peers)for(const k in NET.peers){const q=NET.peers[k];if(q&&q.mesh)keep.add(q.mesh)}}
  const walk=(o,on)=>{if(keep.has(o))on=true;if(o.isMesh||o.isInstancedMesh){if(o.userData._cs==null)o.userData._cs=o.castShadow;o.castShadow=(c==='all'||on)&&o.userData._cs}for(const ch of o.children)walk(ch,on)};
  walk(scene,c==='all')}
function gfxMobCast(m){if(!m||!m.mesh)return;const on=gfxCastOf(m);m.mesh.traverse(o=>{if(o.isMesh){if(o.userData._cs==null)o.userData._cs=o.castShadow;o.castShadow=on&&o.userData._cs}})}
{const _sp=spawnMob;spawnMob=function(){const m=_sp.apply(this,arguments);try{if(G_().cast!=='all')gfxMobCast(m)}catch(e){}return m}}
{const _ba=buildArea;buildArea=function(){const r=_ba.apply(this,arguments);try{if(G_().cast!=='all')gfxCasters()}catch(e){}return r}}
{const _sw=setWeather;setWeather=function(kind){if(!G_().weather&&kind!=='none')kind='none';return _sw.call(this,kind)}}
{const _em=emit;emit=function(x,y,z,o){const f=G_().parts;if(f<1&&o){if(o.n>1)o=Object.assign({},o,{n:Math.max(1,Math.round(o.n*f))});else if(Math.random()>f)return}return _em.call(this,x,y,z,o)}}
/* old buttons keep working */
{const h=document.getElementById('qHigh'),l=document.getElementById('qLow');if(h)h.addEventListener('click',()=>gfxPreset('high'));if(l)l.addEventListener('click',()=>gfxPreset('low'))}
function gfxPreset(k){PREFS.gfx=Object.assign({preset:k},GFX_PRE[k],{fps:G_().fps});gfxApply(true)}
function gfxSet(key,val){const g=G_();g[key]=val;g.preset='custom';for(const k in GFX_PRE){const p=GFX_PRE[k];if(Object.keys(p).every(q=>p[q]===g[q])){g.preset=k;break}}gfxApply(true)}
/* ---------- the settings block ---------- */
{const st=document.createElement('style');st.textContent=`
#gfxBox{display:flex;flex-direction:column;gap:7px;margin:4px 0 8px}
#gfxBox .pr{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#gfxBox .pr button{padding:7px 4px;border-radius:8px;border:1px solid #4a3a2a;background:#1e1712;color:#e8dcc4;font:700 13px Inter,sans-serif;cursor:pointer}
#gfxBox .pr button.sel{border-color:#ffd166;background:#3a2a10;color:#ffd166}
#gfxBox .row{display:flex;align-items:center;justify-content:space-between;gap:10px;font:600 13px Inter,sans-serif;color:#e8dcc4}
#gfxBox .row select,#gfxBox .row input[type=range]{width:170px}#gfxBox .row select{background:#1e1712;color:#e8dcc4;border:1px solid #4a3a2a;border-radius:6px;padding:3px}
#gfxBox .row em{font-style:normal;opacity:.7;min-width:44px;text-align:right}#gfxBox small{opacity:.65;font-size:11.5px}
#fpsMeter{position:fixed;left:8px;top:8px;z-index:60;pointer-events:none;font:700 12px/1.35 ui-monospace,Consolas,monospace;color:#d8ffd8;background:rgba(0,0,0,.62);padding:5px 8px;border-radius:7px;white-space:pre;display:none}
#fpsMeter b{font-size:15px}`;document.head.appendChild(st)}
function gfxUI(){const set=document.getElementById('setScr');if(!set)return;let box=document.getElementById('gfxBox');
  if(!box){const old=document.getElementById('qHigh');const pres=old&&old.closest('.presets');box=document.createElement('div');box.id='gfxBox';
    if(pres){pres.style.display='none';pres.after(box)}else set.querySelector('.box').appendChild(box);
    box.innerHTML=`<div class="pr">${['ultra','high','medium','low'].map(k=>`<button data-gp="${k}">${GFX_NAMES[k]}</button>`).join('')}</div>
    <div class="row"><span>Разрешение отрисовки</span><input type="range" id="gScale" min="0.5" max="1" step="0.05"><em id="gScaleV"></em></div>
    <div class="row"><span>Тени</span><select id="gShadow"><option value="0">Выкл</option><option value="1">Низкие</option><option value="2">Высокие</option></select></div>
    <div class="row"><span>Тени отбрасывают</span><select id="gCast"><option value="all">Все</option><option value="big">Герой и боссы</option><option value="none">Никто</option></select></div>
    <div class="row"><span>Частицы и эффекты</span><input type="range" id="gParts" min="0.25" max="1" step="0.05"><em id="gPartsV"></em></div>
    <div class="row"><span>Свет от эффектов</span><select id="gLights"><option value="0">Выкл</option><option value="2">2</option><option value="4">4</option></select></div>
    <label class="chk"><input type="checkbox" id="gPost"> Свечение и цветокоррекция</label>
    <label class="chk"><input type="checkbox" id="gAA"> Сглаживание</label>
    <label class="chk"><input type="checkbox" id="gOutl"> Контуры персонажей</label>
    <label class="chk"><input type="checkbox" id="gWx"> Погода (дождь, бури, снег)</label>
    <label class="chk"><input type="checkbox" id="gFps"> Счётчик FPS (F2)</label>
    <small id="gNote"></small>`;
    box.addEventListener('click',e=>{const b=e.target.closest('[data-gp]');if(b)gfxPreset(b.dataset.gp)});
    const on=(id,ev,fn)=>document.getElementById(id).addEventListener(ev,fn);
    on('gScale','input',e=>gfxSet('scale',+e.target.value));on('gParts','input',e=>gfxSet('parts',+e.target.value));
    on('gShadow','change',e=>gfxSet('shadow',+e.target.value));on('gCast','change',e=>gfxSet('cast',e.target.value));on('gLights','change',e=>gfxSet('lights',+e.target.value));
    on('gPost','change',e=>gfxSet('post',e.target.checked?1:0));on('gAA','change',e=>gfxSet('aa',e.target.checked?1:0));on('gOutl','change',e=>gfxSet('outline',e.target.checked?1:0));
    on('gWx','change',e=>gfxSet('weather',e.target.checked?1:0));on('gFps','change',e=>{G_().fps=e.target.checked;try{savePrefs()}catch(q){}fpsShow()});
    const oc=document.getElementById('outlChk');if(oc){const l=oc.closest('label');if(l)l.style.display='none'}}
  const g=G_(),$$=id=>document.getElementById(id);
  box.querySelectorAll('[data-gp]').forEach(b=>b.classList.toggle('sel',b.dataset.gp===g.preset));
  $$('gScale').value=g.scale;$$('gScaleV').textContent=Math.round(g.scale*100)+'%';$$('gParts').value=g.parts;$$('gPartsV').textContent=Math.round(g.parts*100)+'%';
  $$('gShadow').value=String(g.shadow);$$('gCast').value=g.cast;$$('gLights').value=String(g.lights);
  $$('gPost').checked=!!g.post;$$('gAA').checked=!!g.aa;$$('gAA').disabled=!g.post;$$('gOutl').checked=!!g.outline;$$('gWx').checked=!!g.weather;$$('gFps').checked=!!g.fps;
  $$('gNote').textContent=(g.preset==='custom'?'Свои настройки. ':'Пресет: '+GFX_NAMES[g.preset]+'. ')+'Свет от эффектов меняется со следующей комнаты.'}
/* ---------- FPS meter ---------- */
const FPSM={el:null,fr:[],last:0,logic:0,draw:0,n:0,calls:0,t0:performance.now()};
function fpsShow(){if(!FPSM.el){FPSM.el=document.createElement('div');FPSM.el.id='fpsMeter';document.body.appendChild(FPSM.el)}FPSM.el.style.display=G_().fps?'block':'none'}
{const _u=update;update=function(){if(!G_().fps)return _u.apply(this,arguments);const t=performance.now();const r=_u.apply(this,arguments);FPSM.logic+=performance.now()-t;return r}}
{const _a=animWorld;animWorld=function(){if(!G_().fps)return _a.apply(this,arguments);const t=performance.now();const r=_a.apply(this,arguments);FPSM.logic+=performance.now()-t;return r}}
{const _rr=renderer.render.bind(renderer);renderer.render=function(sc,cam){if(!G_().fps||sc!==scene)return _rr(sc,cam);
  const t=performance.now();if(FPSM.last)FPSM.fr.push(t-FPSM.last);FPSM.last=t;const ar=renderer.info.autoReset;renderer.info.autoReset=false;renderer.info.reset();
  const r=_rr(sc,cam);FPSM.draw+=performance.now()-t;FPSM.calls+=renderer.info.render.calls;FPSM.n++;renderer.info.autoReset=ar;
  if(t-FPSM.t0>500){const fr=FPSM.fr,avg=fr.reduce((a,b)=>a+b,0)/Math.max(1,fr.length),worst=Math.max(0,...fr),n=Math.max(1,FPSM.n);
    const fps=avg>0?1000/avg:0,col=fps>=55?'#8f8':fps>=35?'#ff8':'#f88';
    FPSM.el&&(FPSM.el.innerHTML=`<b style="color:${col}">${fps.toFixed(0)} FPS</b>  кадр ${avg.toFixed(1)} мс (худший ${worst.toFixed(0)})\nлогика ${(FPSM.logic/n).toFixed(1)} мс · отрисовка ${(FPSM.draw/n).toFixed(1)} мс\nвызовов ${Math.round(FPSM.calls/n)} · ${GFX_NAMES[G_().preset]} · ${(renderer.getPixelRatio()*100).toFixed(0)}%${typeof hwLine==='function'?'\n'+hwLine():''}`);
    FPSM.fr=[];FPSM.logic=FPSM.draw=FPSM.calls=FPSM.n=0;FPSM.t0=t}
  return r}}
addEventListener('keydown',e=>{if(e.code==='F2'&&!e.repeat){e.preventDefault();G_().fps=!G_().fps;try{savePrefs()}catch(q){}fpsShow();gfxUI()}});
fpsShow();setTimeout(()=>{try{gfxApply()}catch(e){console.warn('gfx',e)}},0);
