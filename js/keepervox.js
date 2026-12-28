/* =====================================================================
   ГОЛОС ХРАНИТЕЛЯ ВРЕМЕНИ (2.7): появление, вторая стадия, касты, ульта, смерть,
   а если Кардинал уже был побеждён в этом профиле — реплика о нём сразу после появления.
   Клипы: assets/voice/keeper_<ключ>.mp3 (тот же голос, ElevenLabs).
   ===================================================================== */
Object.assign(VOX_CLIPS,{
  'keeper.intro':['keeper_intro.mp3','Ещё один смертный у моих врат. Я видел твой приход задолго до твоего рождения.',6.7],
  'keeper.cardinal':['keeper_cardinal.mp3','Ты встречал Кардинала. Он оставил тебя в живых — значит, оставил мне. Как всегда.',7.4],
  'keeper.phase':['keeper_phase.mp3','Довольно. Теперь ты увидишь время таким, каким его вижу я.',5.2],
  'keeper.rewind':['keeper_rewind.mp3','Назад. Этот миг принадлежит мне.',3.2],
  'keeper.gears':['keeper_gears.mp3','Слышишь шестерни? Они отсчитывают твой конец.',3.9],
  'keeper.hands':['keeper_hands.mp3','Стрелки повинуются только мне.',2.6],
  'keeper.twelve':['keeper_twelve.mp3','Двенадцать ударов. Последний — твой.',3.4],
  'keeper.ult':['keeper_ult.mp3','Я — Хранитель Времени. Склонись перед вечностью!',5.1],
  'keeper.kill':['keeper_kill.mp3','Твоё время вышло. Я лишь закрыл книгу.',3.8],
  'keeper.death':['keeper_death.mp3','Время не умирает... Мы ещё встретимся. Вчера.',4.7]});
VOX_WHO.keeper={n:'Хранитель Времени',c:'#60b8ff'};
VOX_BOSS.keeper={ph:b=>b.p2?1:0,at:{1:'phase'},tick(b,st){
  /* after the entrance line: a word about the Cardinal, once, if the hero has beaten him */
  if(!st.card&&b.intro<=0){st.card=1;try{const d=profGet();if(d.bosses.cardinal||d.bosses.voidlord)vox('keeper.cardinal',{pri:3,who:b,queue:true,ttl:12000})}catch(e){}}}};
/* casts that speak */
{const say={rewind:'rewind',gears:'gears',clockhands:'hands',hands:'hands',twelve:'twelve'};
  KEEP.skills.forEach(s=>{const k=say[s.id];if(!k)return;const g=s.go;s.go=function(m,c){const r=g.call(this,m,c);if(r!==false&&Math.random()<.75)vox('keeper.'+k,{pri:3,who:m,cd:14,queue:true,ttl:4000});return r}});
  const u=KEEP.ult;KEEP.ult=function(m,c){const r=u.call(this,m,c);vox('keeper.ult',{pri:4,who:m,force:1});return r}}
