/* =====================================================================
   CALLOUTS — short battle lines above bosses, mini-bosses and the hero
   callout(target, text, {col, big}) — target is a mob, P, or {x,z,y}.
   Anti-spam: global gap, per-source cooldown, at most 3 on screen.
   Off with the "Текстові репліки" setting (PREFS.callouts).
   ===================================================================== */
const CO={els:[],lastAny:0,src:new WeakMap(),root:null};
function coRoot(){if(CO.root)return CO.root;const d=document.createElement('div');d.id='callouts';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden';document.body.appendChild(d);
  const st=document.createElement('style');st.textContent=`.co{position:absolute;transform:translate(-50%,-100%) scale(.6);opacity:0;font:700 17px/1.15 Georgia,serif;color:#fff;text-align:center;max-width:260px;white-space:normal;
    padding:4px 10px;border-radius:9px;background:rgba(12,8,14,.62);border:1px solid var(--cc,#ffb060);text-shadow:0 2px 0 #000,0 0 8px var(--cc,#ffb060);transition:opacity .18s,transform .18s}
    .co.on{opacity:1;transform:translate(-50%,-100%) scale(1)}.co.big{font-size:22px;padding:6px 14px}.co.out{opacity:0;transform:translate(-50%,-130%) scale(.95)}`;document.head.appendChild(st);CO.root=d;return d}
const _cv=new THREE.Vector3();
function callout(t,text,o={}){if(PREFS.callouts===false||!text||!t||!camera)return;const now=performance.now();
  if(now-CO.lastAny<(o.big?250:700))return;const last=CO.src.get(t)||0;if(now-last<(o.big?2500:5000))return;CO.src.set(t,now);CO.lastAny=now;
  while(CO.els.length>=3){const e=CO.els.shift();e.el.remove()}
  const el=document.createElement('div');el.className='co'+(o.big?' big':'');el.textContent=text;el.style.setProperty('--cc',o.col||'#ffb060');coRoot().appendChild(el);
  const e={el,t,born:now,life:o.big?2600:2100,h:o.h||(t===P?2.6:t.def?(t.def.boss?6.5:t.def.mini?4.2:2.6):2.5)};CO.els.push(e);requestAnimationFrame(()=>el.classList.add('on'))}
function coTick(){const now=performance.now();for(const e of CO.els){const t=e.t,x=t.x,z=t.z,y=(typeof gY==='function'?gY(x,z):0)+(t.y||0)+e.h;_cv.set(x,y,z).project(camera);
    const vis=_cv.z<1&&_cv.x>-1.2&&_cv.x<1.2&&_cv.y>-1.2&&_cv.y<1.2;e.el.style.display=vis?'block':'none';e.el.style.left=((_cv.x+1)/2*innerWidth)+'px';e.el.style.top=((1-_cv.y)/2*innerHeight)+'px';
    if(now-e.born>e.life-250)e.el.classList.add('out');if(now-e.born>e.life||(t.dead&&t!==P&&now-e.born>900)){e.el.remove();e.dead=1}}
  CO.els=CO.els.filter(e=>!e.dead);requestAnimationFrame(coTick)}
requestAnimationFrame(coTick);
const pickL=a=>a[Math.random()*a.length|0];
/* original lines — bosses by type, then generic by voice profile */
const BL={
  dragon:{aggro:['Ти прийшов у мій лід, смертний?','Мої крила старші за твої королівства!'],phase:['Холод не знає пощади!','Тепер ти побачиш справжню зиму!'],death:['Лід… тане…']},
  hydra:{aggro:['Голів у мене більше, ніж у тебе надій!'],phase:['Відрубай одну — виростуть дві!'],death:['Болото… забере… тебе…']},
  ashlord:{aggro:['Вогонь пам’ятає твоє ім’я!','Згориш, як усі до тебе!'],phase:['Попіл — це лише початок!'],death:['Полум’я… згасає…']},
  archon:{aggro:['Кристал бачить кожен твій крок.'],phase:['Світло розколеться — і поріже тебе!'],death:['Грані… тріскають…']},
  leviathan:{aggro:['Глибина кличе тебе вниз!'],phase:['Відчуй вагу всього океану!'],death:['Хвилі… стихають…']},
  archangel:{aggro:['Тобі не місце в небесах!'],phase:['Небо винесе тобі вирок!'],death:['Крила… падають…']},
  deadking:{aggro:['Мої піддані давно чекають на тебе.'],phase:['Встаньте, мертві! Ваш король кличе!'],death:['Корона… порох…']},
  keeper:{aggro:['Твій час уже вичерпано.'],phase:['Я поверну стрілки назад!'],death:['Механізм… зупинився…']},
  valdek:{aggro:['Кров кличе кров!'],phase:['Ти тільки розлютив мене!'],death:['Ще… не… кінець…']},
  sleeper:{aggro:['Хто потривожив мій сон?'],phase:['Прокидайся, порожнечо!'],death:['Знову… темрява…']},
  firstgod:{aggro:['Я був тут до першого світанку.','Схились перед Першим!'],phase:['Світ народився з мого гніву!'],death:['Навіть боги… падають…']},
  voidlord:{aggro:['Ласкаво просимо в Безодню.'],phase:['Порожнеча голодна!'],death:['Безодня… пам’ятатиме…']}};
const PL_={demon:{aggro:['Свіжа душа!','Ти — мій!'],phase:['Тепер я злий по-справжньому!'],death:['Неможливо…']},
  orc:{aggro:['Розчавлю!','Свіже м’ясо!','До бою!'],phase:['Гррр! Досить ігор!'],death:['Хто… ти такий…']},
  beast:{aggro:['Гррраааа!'],phase:['Аррргх!'],death:['Скі-і-і…']},giant:{aggro:['Мале… тендітне…','Розтопчу!'],phase:['ЗЛИЙ!'],death:['Падаю…']},
  undead:{aggro:['Приєднуйся до нас…','Мертві не сплять.'],phase:['Кістки пам’ятають!'],death:['Нарешті… спокій…']},
  ghost:{aggro:['Ти мене не бачиш…'],phase:['Холод могили!'],death:['Розвіююсь…']},holy:{aggro:['На коліна!'],phase:['Світло спалить тебе!'],death:['Світло… меркне…']},
  bug:{aggro:['Ссссс!'],phase:['Ккрр-ррк!'],death:['Ссс…']},slime:{aggro:['Бульк!'],phase:['Буль-буль!'],death:['Плюх…']},bat:{aggro:['Ііііі!'],phase:['Ііі!'],death:['…']}};
function bossLine(m,ev){const b=BL[m.type];if(b&&b[ev])return pickL(b[ev]);const p=PL_[typeof voiceProfile==='function'?voiceProfile(m):'orc']||PL_.orc;return p[ev]?pickL(p[ev]):''}
const HL={ult:{tank:['Стіна не впаде!','За світло!'],assassin:['Тінь — моя зброя.','Не встигнеш моргнути!'],archer:['Жодна стріла не схибить!','Дощ зі стріл!'],mage:['Згоріть!','Вогонь, до мене!'],
    necro:['Встаньте, слуги мої!','Смерть працює на мене!'],zeus:['Гнів Олімпу!','Небо на моєму боці!'],earth:['Гори, до мене!','Земля, прокинься!'],air:['Буря, танцюй!','Вітер, неси їх!'],
    matter:['Матеріє, згорнися!','Усе впаде в центр!'],sword2:['Кара велетня!','Розрубаю навпіл!'],exile:['Гнів вигнанця!','Ланцюги, рвіть!'],mech:['Колос, у бій!','Інженерія перемагає!'],
    vamp:['Ніч належить мені!','Ваша кров — моя!'],wolf:['Звір прокидається!','Ауууу!']},
  crit:['Отримуй!','Ось так!','Влучно!','Нищівно!'],death:['Ще не кінець…','Я повернусь…','Ох… темно…'],win:['Перемога!','Так закінчують легенди!']};
function heroLine(ev){if(ev==='ult')return pickL((HL.ult[P&&P.cls])||['Вперед!']);return pickL(HL[ev]||['!'])}
/* hero crits (rare, with cooldown) and victory line */
{let _ct=0;const _c=SFX.crit;SFX.crit=(...a)=>{const r=_c(...a);const now=performance.now();if(P&&now-_ct>7000&&Math.random()<.35){_ct=now;callout(P,heroLine('crit'),{col:'#ffcf40'})}return r}}
{const _bd=bossDead;bossDead=function(m,...a){if(m)callout(m,bossLine(m,'death'),{col:'#ff5040',big:1});setTimeout(()=>{if(P&&!P.dead)callout(P,heroLine('win'),{col:'#ffd060',big:1})},1300);return _bd(m,...a)}}
