/* =====================================================================
   A RANDOM FINAL — the last land of a run is not always the Ice Dragon's lair.
   · Ice Dragon: his lair, straight into the fight (as before);
   · Fallen Archangel: the whole Celestial land — two rooms, then the Archangel;
   · The One Who Sleeps Beneath: the whole Void land — two rooms, then the Sleeper.
   The land of the final is kept out of the middle of the run. A final boss is as tough
   as the dragon and ends the run like the dragon does (the portal and the Heart
   of the Earth can still open after him).
   ===================================================================== */
const FINALS=[{boss:'dragon',land:'lair',w:.4},{boss:'archangel',land:'celestial',w:.3},{boss:'sleeper',land:'voidb',w:.3}];
/* health of each final (difficulty multiplies it): measured so that each takes about as long as the dragon */
const FINAL_HP={archangel:62000,sleeper:52000};
function pickFinal(){if(window.FORCE_FINAL){const f=FINALS.find(q=>q.boss===window.FORCE_FINAL);if(f)return f}let r=Math.random()*FINALS.reduce((a,f)=>a+f.w,0);for(const f of FINALS){r-=f.w;if(r<=0)return f}return FINALS[0]}
{const _rr=rollRoute;rollRoute=function(){_rr();const f=pickFinal();S.final=f.boss;
  if(f.land!=='lair'){const pool=shuffle(NEW_LANDS.filter(l=>l!==f.land));STAGE_BIOME[1]=pool[0];STAGE_BIOME[2]=pool[1];
    const used=new Set([].concat(MISSIONS[1]||[],MISSIONS[2]||[],MISSIONS[3]||[])),rest=shuffle(MIS_POOL.filter(x=>!used.has(x))),any=shuffle(MIS_POOL.slice());
    MISSIONS[4]=[rest[0]||any[0],any.find(x=>x!==(rest[0]||any[0]))]}
  STAGE_BIOME[3]=f.land}}
/* the final boss: the dragon's health, the epic theme, a banner that says it is the last fight */
const isFinalBoss=m=>!!(m&&m.def&&m.def.boss&&S.stage===4&&S.final&&S.final!=='dragon'&&m.type===S.final&&!S.voidRun&&!S.godRun);
{const _sp=spawnMob;spawnMob=function(type,x,z,o){const m=_sp(type,x,z,o);if(isFinalBoss(m)){m.hp=m.maxHp=(FINAL_HP[m.type]||42000)*diffInfo().hp;m.finalBoss=1;try{setTheme('dragon')}catch(e){}}return m}}
{const _er=enterRoom;enterRoom=function(){const r=_er();try{if(S.stage===4&&S.final&&S.final!=='dragon'&&S.room===3&&A&&A.kind==='boss'){const d=MOB[S.final];
    banner('Фінальний бос: '+(d?d.name:''),'Останній бій забігу');$('stageTxt').textContent='Фінал · '+(BIOMES[STAGE_BIOME[3]]?BIOMES[STAGE_BIOME[3]].name:'')}}catch(e){}return r}}
/* beating the final boss ends the run like the dragon (with the same chance of a portal or the Heart's rift) */
{const _bd=bossDead;bossDead=function(m){if(!isFinalBoss(m))return _bd(m);
  S.boss=null;$('bossWrap').style.display='none';mobs.slice().forEach(o=>{if(!o.def.prop&&o!==m)killMob(o,true)});S.finalWin=m.def.name;S.phase='cleared';dragonVictory(m)}}
{const _bn=banner;banner=function(a,b){if(S.finalWin&&typeof b==='string'&&b.indexOf('Крижаного дракона переможено')>=0)b=S.finalWin+' — переможено';return _bn(a,b)}}
{const _go=gameOver;gameOver=function(win){const r=_go(win);try{if(win&&S.finalWin&&P&&!S.voidWin&&!S.godWin)$('overP').textContent=`Ти переміг фінального боса — ${S.finalWin} — героєм «${P.c.name}». Рівень ${P.lvl}, золото: ${S.gold}.`}catch(e){}return r}}
{const _sg=startGame;startGame=function(cls,quick){S.finalWin=null;return _sg(cls,quick)}}
/* the title line names the possible finals */
{const tag=document.querySelector('#title .tag');if(tag&&tag.textContent.indexOf('Фінал')<0)tag.textContent=tag.textContent.replace(/\s*Шлях лежить до лігва Крижаного дракона\.?/,'').replace(/\.?\s*$/,'')+'. Фінал щоразу інший: лігво Крижаного дракона, небо Падшого Архангела або безодня Того, що спить під світом.'}
