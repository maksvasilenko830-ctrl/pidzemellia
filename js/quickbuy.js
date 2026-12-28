/* ===== QUICK BUY (like Dota) =====
   In the shop: right-click an item (or the ⚡ button in its card) to put it into quick buy, up to 3 items.
   The panel under the gold shows what is still missing, piece by piece; a piece you can already afford glows.
   At the merchant press B (or click the panel, or the button at the top of the shop) — the game buys every
   piece you can afford, in recipe order, and assembles the item as soon as all of its parts are in the bag. */
const QB={max:3};
function qbList(){if(!P)return [];return P.qb||(P.qb=[])}
function qbToggle(id){if(!ITEM[id]||!P)return;const L=qbList(),i=L.indexOf(id);
  if(i>=0)L.splice(i,1);else{if(L.length>=QB.max)L.shift();L.push(id)}
  try{SFX.click&&SFX.click()}catch(e){}qbRender();if(S.shop){renderShop()}}
/* the next piece to buy for target id with the bag inv (a copy): an affordable sub-recipe whole, else its parts */
function qbNext(id,inv,gold){const it=ITEM[id];if(!it)return null;
  if(!it.need)return gold>=it.p?id:null;
  const whole=missingCost(id,inv.slice());if(whole.cost<=gold)return id;
  for(const c of it.need){const k=inv.indexOf(c);if(k>=0){inv.splice(k,1);continue}
    const n=qbNext(c,inv,gold);if(n)return n;
    if(ITEM[c].need){const r=missingCost(c,inv);inv.splice(0,inv.length,...r.inv)}}
  return null}
/* pieces of target id, flattened: [{id,own}] */
function qbParts(id){const out=[],inv=P.items.slice();
  const walk=c=>{const k=inv.indexOf(c);if(k>=0){inv.splice(k,1);out.push({id:c,own:1});return}
    const it=ITEM[c];if(it.need)it.need.forEach(walk);else out.push({id:c,own:0})};
  const it=ITEM[id];if(!it)return out;if(!it.need)return [{id,own:P.items.includes(id)?1:0}];it.need.forEach(walk);return out}
function qbCanAny(){const L=qbList();for(const id of L)if(qbNext(id,P.items.slice(),S.gold))return true;return false}
function qbBuy(){if(!P)return 0;let n=0,guard=20;
  while(guard-->0){let did=false;
    for(const id of qbList().slice()){const nx=qbNext(id,P.items.slice(),S.gold);if(!nx)continue;
      const before=P.items.length,g0=S.gold;
      if(!ITEM[nx].need&&P.items.length>=6){shopMsg&&shopMsg('Сумка полна: продай что-нибудь');continue}
      buyItem(nx);if(S.gold<g0){n++;did=true;if(nx===id){const L=qbList();L.splice(L.indexOf(id),1);banner&&banner(ITEM[id].n,'собран из быстрой покупки')}break}}
    if(!did)break}
  if(n){try{SFX.buy()}catch(e){}}qbRender();return n}
/* ---------- HUD panel ---------- */
{const st=document.createElement('style');st.textContent=`
#qbHud{display:flex;flex-direction:column;gap:4px;margin-top:6px;pointer-events:auto}
#qbHud .qb{display:flex;align-items:center;gap:4px;padding:3px 6px 3px 3px;border-radius:8px;background:rgba(14,10,18,.72);border:1px solid #3a2e44;cursor:pointer;font:700 11.5px Inter,sans-serif;color:#e8dcc4;text-shadow:none}
#qbHud .qb.can{border-color:#ffd166;box-shadow:0 0 10px rgba(255,209,102,.45);animation:qbGlow 1.2s ease-in-out infinite}
#qbHud .qb .main{position:relative}#qbHud .qb .parts{display:flex;gap:2px}
#qbHud .qb .p{opacity:.35;filter:grayscale(1)}#qbHud .qb .p.own{opacity:1;filter:none}#qbHud .qb .p.next{opacity:1;filter:none;outline:2px solid #ffd166;border-radius:5px}
#qbHud .qb em{font-style:normal;margin-left:3px;color:#ffd166}#qbHud .qb small{display:block;font-weight:600;font-size:10px;opacity:.7}
#qbHud .hint{font:600 10.5px Inter,sans-serif;opacity:.75}
@keyframes qbGlow{50%{box-shadow:0 0 18px rgba(255,209,102,.8)}}
#qbShop{display:flex;align-items:center;gap:10px;padding:6px 10px;margin:0 0 8px;border-radius:10px;background:rgba(255,209,102,.07);border:1px dashed #6a5530;font:600 13px Inter,sans-serif;color:#e8dcc4}
#qbShop .qi{display:flex;align-items:center;gap:4px;padding:2px 6px 2px 2px;border-radius:8px;background:#1c1622;border:1px solid #3a2e44;cursor:pointer}
#qbShop button.go{margin-left:auto;padding:6px 12px;border-radius:8px;border:1px solid #a07a30;background:#3a2a10;color:#ffd166;font-weight:700;cursor:pointer}
#qbShop button.go:disabled{opacity:.4;cursor:default}
.stile.qbOn{outline:2px solid #ffd166;outline-offset:-2px}.stile.qbOn::after{content:'⚡';position:absolute;top:1px;right:3px;font-size:12px;color:#ffd166}
.stile{position:relative}
.tipQb{margin-top:8px;width:100%;padding:6px;border-radius:8px;border:1px solid #6a5530;background:#2a2010;color:#ffd166;font-weight:700;cursor:pointer}`;document.head.appendChild(st)}
function qbRender(){let el=document.getElementById('qbHud');
  if(!el){const inv=document.getElementById('invHud');if(!inv)return;el=document.createElement('div');el.id='qbHud';inv.parentNode.insertBefore(el,inv.nextSibling);
    el.addEventListener('click',e=>{const q=e.target.closest('.qb');if(!q)return;if(nearMerchant()){qbBuy()}else banner('Быстрая покупка','Подойди к торговцу и нажми B')})}
  if(!P){el.innerHTML='';return}
  const L=qbList();if(!L.length){el.innerHTML='';return}
  const near=typeof nearMerchant==='function'&&nearMerchant();
  el.innerHTML=L.map(id=>{const parts=qbParts(id),nx=qbNext(id,P.items.slice(),S.gold),miss=missingCost(id,P.items.slice()).cost;
    return `<div class="qb${nx?' can':''}" title="${ITEM[id].n}"><span class="main">${icon(id,26)}</span><span class="parts">${parts.slice(0,7).map(p=>`<span class="p${p.own?' own':''}${!p.own&&p.id===nx?' next':''}">${icon(p.id,18)}</span>`).join('')}</span><em>● ${miss}</em></div>`}).join('')
    +`<div class="hint">${qbCanAny()?(near?'B — купить доступное':'Можно купить — иди к торговцу'):'⚡ быстрая покупка'}</div>`}
/* ---------- the shop: right click = quick buy, a strip on top, a button in the card ---------- */
{const shop=document.getElementById('shop');
  shop.addEventListener('contextmenu',e=>{const t=e.target.closest('[data-buy]');if(!t)return;e.preventDefault();qbToggle(t.dataset.buy)});
  shop.addEventListener('click',e=>{const q=e.target.closest('[data-qb]');if(q){e.stopPropagation();qbToggle(q.dataset.qb);return}
    const g=e.target.closest('#qbShop .go');if(g){e.stopPropagation();qbBuy();renderShop()}},true)}
{const _rs=renderShop;renderShop=function(){_rs.apply(this,arguments);try{
  const L=qbList();document.querySelectorAll('#shopGrid .stile').forEach(t=>t.classList.toggle('qbOn',L.includes(t.dataset.buy)));
  let bar=document.getElementById('qbShop');const main=document.querySelector('#shop .shopMain');
  if(!bar&&main){bar=document.createElement('div');bar.id='qbShop';main.insertBefore(bar,main.firstChild)}
  if(bar)bar.innerHTML=L.length?`<b>⚡ Быстрая покупка</b>${L.map(id=>`<span class="qi" data-qb="${id}" title="Убрать">${icon(id,24)}<small>● ${missingCost(id,P.items.slice()).cost}</small></span>`).join('')}<button class="go" ${qbCanAny()?'':'disabled'}>Купить доступное (B)</button>`
    :`<span style="opacity:.75">⚡ Правый клик по предмету — в быструю покупку. Потом в бою видно, чего не хватает, а у торговца B докупит части.</span>`;
  qbRender()}catch(e){}}}
{const _rt=renderTip;renderTip=function(id,sell){_rt.apply(this,arguments);try{if(!id||!ITEM[id]||sell!=null)return;const box=document.getElementById('shopTip');if(!box)return;
  const on=qbList().includes(id);box.insertAdjacentHTML('beforeend',`<button class="tipQb" data-qb="${id}">${on?'✕ Убрать из быстрой покупки':'⚡ В быструю покупку (правый клик)'}</button>`)}catch(e){}}}
addEventListener('keydown',e=>{if(e.code!=='KeyB'||!P||!S.running||e.repeat)return;
  if(!qbList().length)return;if(nearMerchant()||S.shop){const n=qbBuy();if(S.shop)renderShop();if(!n)banner('Быстрая покупка','Пока не хватает золота')}});
{const _uh=updateHud;let k=0;updateHud=function(){_uh.apply(this,arguments);if((k++%6)===0)try{qbRender()}catch(e){}}}
