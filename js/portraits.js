/* =====================================================================
   ПОРТРЕТЫ: один стиль для всех 14 героев (меню выбора, лобби, тренировка, HUD, диалоги перед боссом).
   Портреты боссов — файлы assets/bosses/<босс>.jpg, они заменены новыми с теми же именами, код для них не нужен.
   window.PT_ANIME=1 — вернуть в диалоги прежние аниме-кадры героев.
   ===================================================================== */
const PT_DIR='assets/portraits/';
for(const k of Object.keys(CLASSES)){const src=PT_DIR+k+'.webp';Object.defineProperty(PORTRAITS,k,{configurable:true,enumerable:true,get:()=>src,set(){}});if(typeof MENU_PORT!=='undefined')MENU_PORT.done[k]=1;document.querySelectorAll('#cards [data-c="'+k+'"] img').forEach(i=>{i.src=src})}
if(typeof comicShow==='function'){const _c=comicShow;comicShow=function(boss,hero){const r=_c.apply(this,arguments);if(r&&!window.PT_ANIME){const p=document.querySelector('#cmStrip .cmP.hero');if(p)p.querySelectorAll('.bg,.fg').forEach(e=>{e.style.backgroundImage="url('"+PT_DIR+hero+".webp')"})}return r}}
