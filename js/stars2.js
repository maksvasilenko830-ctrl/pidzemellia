/* ===== ROOM STARS ON TOP =====
   Three cards under the timer: the task, a progress bar, the count. When a star is earned the card flares,
   a star flies up to the counter and the counter shows what the stars are worth when you leave the room. */
{const st=document.createElement('style');st.textContent=`
#stars2{display:none;flex-direction:column;align-items:center;gap:6px;margin-top:6px;pointer-events:none}
#stars2 .cnt{display:flex;align-items:center;gap:8px;font:800 13px Inter,sans-serif;color:#e8dcc4;text-shadow:0 1px 3px #000}
#stars2 .cnt .ss{font-size:26px;letter-spacing:2px;line-height:1}
#stars2 .cnt .ss i{font-style:normal;color:#5a5060;transition:color .3s,text-shadow .3s}
#stars2 .cnt .ss i.on{color:#ffd166;text-shadow:0 0 12px rgba(255,200,80,.9),0 2px 4px #000}
#stars2 .cnt .ss i.pop{animation:s2pop .7s cubic-bezier(.2,1.6,.4,1)}
#stars2 .cnt em{font-style:normal;color:#ffd166;opacity:.9}
#stars2 .cards{display:flex;gap:8px}
#stars2 .c{position:relative;min-width:132px;padding:5px 9px 6px;border-radius:9px;background:rgba(14,10,18,.74);border:1px solid #3a2e44;font:700 11.5px Inter,sans-serif;color:#d8ccb8;text-align:left;overflow:hidden}
#stars2 .c b{display:flex;justify-content:space-between;gap:8px}#stars2 .c b span{color:#ffd166}
#stars2 .c .bar{height:5px;margin-top:4px;border-radius:3px;background:#2a2230;overflow:hidden}
#stars2 .c .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c88a20,#ffd166);transition:width .25s}
#stars2 .c.ok{border-color:#ffd166;background:linear-gradient(160deg,rgba(80,60,20,.85),rgba(20,14,8,.85))}
#stars2 .c.ok b span{color:#fff}
#stars2 .c.flare{animation:s2flare 1s ease-out}
#stars2 .c.flare::after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,240,180,.75) 50%,transparent 70%);animation:s2shine .8s ease-out forwards}
.s2fly{position:fixed;z-index:30;font-size:34px;color:#ffd166;text-shadow:0 0 16px #ffb020,0 0 4px #fff;pointer-events:none;transition:transform .75s cubic-bezier(.5,-.3,.6,1),opacity .75s}
.s2big{position:fixed;left:50%;top:26%;transform:translate(-50%,-50%) scale(.3);z-index:29;pointer-events:none;font:800 clamp(28px,4.4vw,50px) Cinzel,serif;color:#ffd166;text-shadow:0 0 24px rgba(255,190,60,.9),0 3px 10px #000;opacity:0;animation:s2big 1.6s ease-out forwards;text-align:center}
.s2big small{display:block;font:700 15px Inter,sans-serif;color:#f0e6d0}
@keyframes s2pop{0%{transform:scale(.2) rotate(-90deg)}60%{transform:scale(1.7) rotate(15deg)}100%{transform:scale(1)}}
@keyframes s2flare{0%{box-shadow:0 0 0 rgba(255,209,102,0)}25%{box-shadow:0 0 26px rgba(255,209,102,.95);transform:scale(1.08)}100%{box-shadow:0 0 0 rgba(255,209,102,0);transform:scale(1)}}
@keyframes s2shine{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
@keyframes s2big{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}30%{transform:translate(-50%,-50%) scale(1)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-62%) scale(1)}}
`;document.head.appendChild(st)}
const S2={el:null,prev:null,room:null};
function s2Build(){const top=document.getElementById('top');if(!top)return null;let el=document.getElementById('stars2');
  if(!el){el=document.createElement('div');el.id='stars2';el.innerHTML='<div class="cnt"><span class="ss"><i>★</i><i>★</i><i>★</i></span><em></em></div><div class="cards"></div>';top.appendChild(el)}
  return el}
function s2Prog(t,ok){const m=/(\d+)\s*\/\s*(\d+)/.exec(t);if(m){const a=+m[1],b=+m[2];return b>0?Math.min(1,a/b):ok?1:0}return ok?1:0}
function s2Label(t){return t.replace(/\s*\d+\s*\/\s*\d+\s*$/,'')}
function s2Val(t){const m=/(\d+\s*\/\s*\d+)\s*$/.exec(t);return m?m[1].replace(/\s/g,''):''}
function s2Fly(fromEl,toEl){try{const a=fromEl.getBoundingClientRect(),b=toEl.getBoundingClientRect();const f=document.createElement('div');f.className='s2fly';f.textContent='★';
  f.style.left=(a.left+a.width/2-14)+'px';f.style.top=(a.top+a.height/2-18)+'px';document.body.appendChild(f);
  requestAnimationFrame(()=>{f.style.transform=`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(.6)`;f.style.opacity='.2'});setTimeout(()=>f.remove(),800)}catch(e){}}
function s2Big(n,label){const d=document.createElement('div');d.className='s2big';d.innerHTML='★'.repeat(n)+'<span style="color:#5a5060">'+'★'.repeat(3-n)+'</span><small>Звезда: '+label+'</small>';document.body.appendChild(d);setTimeout(()=>d.remove(),1700)}
function s2Update(){const el=s2Build();if(!el)return;const st=document.getElementById('stars');if(st)st.style.display='none';
  if(!(S.rs&&A&&A.kind==='room'&&P)){el.style.display='none';S2.prev=null;return}
  el.style.display='flex';const s=starState();
  if(S2.room!==S.rs){S2.room=S.rs;S2.prev=s.list.map(x=>x.ok);el.querySelector('.cards').innerHTML=s.list.map(()=>'<div class="c"><b><em></em><span></span></b><div class="bar"><i></i></div></div>').join('')}
  const cards=el.querySelectorAll('.cards .c'),ss=el.querySelectorAll('.ss i');
  s.list.forEach((x,i)=>{const c=cards[i];if(!c)return;c.querySelector('b em').textContent=s2Label(x.t);c.querySelector('b span').textContent=x.ok?'★':s2Val(x.t);
    c.querySelector('.bar i').style.width=Math.round(s2Prog(x.t,x.ok)*100)+'%';c.classList.toggle('ok',x.ok);
    if(x.ok&&S2.prev&&!S2.prev[i]){c.classList.remove('flare');void c.offsetWidth;c.classList.add('flare');const n=s.n;const tgt=ss[Math.max(0,n-1)];
      s2Fly(c,tgt||el);setTimeout(()=>{if(tgt){tgt.classList.remove('pop');void tgt.offsetWidth;tgt.classList.add('pop')}},700);s2Big(n,s2Label(x.t));try{SFX.cap()}catch(e){}}});
  ss.forEach((e,i)=>e.classList.toggle('on',i<s.n));
  el.querySelector('.cnt em').textContent=s.n?'+'+starReward(s.n)+' ● при выходе':'звёзды за комнату';
  S2.prev=s.list.map(x=>x.ok)}
{const _uh=updateHud;updateHud=function(){_uh.apply(this,arguments);try{s2Update()}catch(e){}}}
