/* portraits of all heroes : cards of the menu and the round portrait in battle.
   The pictures themselves now come from assets/portraits (portraits.js); this file keeps the framing and
   puts the picture into every hero card, also into cards drawn later. */
(()=>{if(typeof PORTRAITS==='undefined')return;
const st=document.createElement('style');st.textContent='.card .ico img.hic{object-position:50% 18%;filter:none}.card:hover .ico img.hic{filter:brightness(1.12)}#portrait img{object-position:50% 20%;transform:scale(1.25);transform-origin:50% 30%;filter:none}';document.head.appendChild(st);
const src=k=>(typeof PT_DIR!=='undefined'?PT_DIR+k+'.webp':PORTRAITS[k]);
function put(){document.querySelectorAll('.card[data-c]').forEach(b=>{const k=b.dataset.c,box=b.querySelector('.ico');if(!box||!(k in CLASSES))return;let i=box.querySelector('img');if(!i){box.textContent='';i=document.createElement('img');box.appendChild(i)}const s=src(k);if(!i.classList.contains('hic')||i.getAttribute('src')!==s){i.className='hic';i.src=s;i.alt=''}})}
put();const cards=document.getElementById('cards');if(cards)new MutationObserver(put).observe(cards,{childList:true});
window.addEventListener('load',put);
})();
