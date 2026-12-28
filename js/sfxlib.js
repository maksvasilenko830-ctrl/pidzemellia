/* =====================================================================
   SFXLIB — recorded CC0 samples on top of the synth engine (sfx.js)
   ---------------------------------------------------------------------
   • Five sound sheets (assets/sfx/sfx_*.mp3), timings in SFX_LIB
     (js/sfxbank.js). Loaded after the first click/key, decoded once.
   • smp(key, o): plays a random variant of a bank through the limiter:
       o.rate pitch, o.var pitch spread (±8–15 %), o.vol, o.voice → voice
       bus, o.lp low-pass for distance, o.at delay, o.gap/o.max anti-spam.
     Returns false while sheets are not ready, so callers fall back to synth.
   • Mix: SFX bus (Effects slider) and VOICE bus (Voices slider) both end
     in a brick-wall limiter; music is routed into it too. Gain is ducked
     when many voices overlap so mass AoE never turns into crackle.
   • Optional files: SFX_FILES[key]=url (sfx.js) still overrides a key.
   ===================================================================== */
const SL={ready:{},buf:{},loading:false,last:{},act:{},lim:null,vbus:null,vg:null,ducks:[]};
if(PREFS.voice==null)PREFS.voice=.85;if(PREFS.callouts==null)PREFS.callouts=true;
const SHEET_URL=g=>`assets/sfx/sfx_${g}.mp3`;
function slRoute(){if(SL.lim||!AC)return;const lim=AC.createDynamicsCompressor();lim.threshold.value=-2.5;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.1;lim.connect(AC.destination);
  try{master.disconnect()}catch(e){}master.connect(lim);SL.lim=lim;
  const vg=AC.createGain();vg.gain.value=muted?0:PREFS.voice*.75;const vc=AC.createDynamicsCompressor();vc.threshold.value=-18;vc.ratio.value=3;vc.connect(vg);vg.connect(lim);SL.vbus=vc;SL.vg=vg;
  if(typeof MUS!=='undefined'&&MUS.gain&&!MUS._lim){try{MUS.gain.disconnect()}catch(e){}MUS.gain.connect(lim);MUS._lim=1}}
function slLoad(){if(SL.loading||!AC)return;SL.loading=true;slRoute();
  const dec=(g,b)=>new Promise((res,rej)=>AC.decodeAudioData(b,res,rej)).then(d=>{SL.buf[g]=d;SL.ready[g]=1}).catch(()=>{});
  const G=['hit','step','voice','skill','mon'];
  if(location.protocol==='file:'){  /* local file: fetch is blocked, so read the embedded copy */
    const go=()=>G.forEach(g=>{const s=window.SFX_DATA&&SFX_DATA[g];if(!s)return;const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);dec(g,u.buffer)});
    if(window.SFX_DATA)go();else{const sc=document.createElement('script');sc.src='js/sfxdata.js';sc.onload=go;document.head.appendChild(sc)}return}
  G.forEach(g=>fetch(SHEET_URL(g)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>dec(g,b)).catch(()=>{}))}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{initAudio();slLoad()},{once:false,passive:true}));
{const _av=applyVolumes;applyVolumes=function(){_av();if(SL.vg)SL.vg.gain.value=muted?0:PREFS.voice*.75}}
/* main sample player */
function smp(key,o={}){if(!AC||muted)return false;const L=SFX_LIB[key];if(!L||!L.length)return false;slRoute();
  const now=AC.currentTime,gap=o.gap??.035;if(SL.last[key]!=null&&now-SL.last[key]<gap)return true;
  const act=(SL.act[key]||[]).filter(e=>e>now);if(act.length>=(o.max||4))return true;
  const all=SL.ducks=SL.ducks.filter(e=>e>now);if(all.length>26)return true;
  let i=Math.random()*L.length|0;if(L.length>1&&i===SL['li'+key])i=(i+1)%L.length;SL['li'+key]=i;const [g,st,du]=L[i];const b=SL.buf[g];if(!b)return false;
  const v=o.var??.1,rate=(o.rate||1)*(1+rnd(-v,v)),t=now+(o.at||0);
  const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const gn=AC.createGain();
  const rep=SL.last[key]!=null&&now-SL.last[key]<.15?.72:1,duck=1/(1+Math.max(0,all.length-8)*.05);gn.gain.value=(o.vol??1)*rnd(.9,1.08)*rep*duck;
  let n=s;if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f);n=f}n.connect(gn);
  gn.connect(o.voice?SL.vbus:o.direct?master:(typeof sxBus==='function'?sxBus():master));  /* direct: hero hits skip the bus compressor so they keep their punch */
  const len=Math.min(du,o.dur||du);s.start(t,st,len+.02);if(o.fade){gn.gain.setValueAtTime(gn.gain.value,t+len*.6);gn.gain.linearRampToValueAtTime(0,t+len)}
  const end=t+len/rate;SL.last[key]=now;act.push(end);SL.act[key]=act;SL.ducks.push(end);return true}
const distVol=(x,z,R=22)=>P?Math.max(0,1-Math.hypot(x-P.x,z-P.z)/R):1;
const distLp=(x,z)=>P?Math.max(900,9000-Math.hypot(x-P.x,z-P.z)*320):9000;

/* ---------- hero voice profiles: bank set + pitch ---------- */
const HV={tank:{g:'m',r:.92},assassin:{g:'m',r:1.08},archer:{g:'f',r:1},mage:{g:'m',r:.88},necro:{g:'m',r:.8},zeus:{g:'m',r:.86},earth:{g:'m',r:.9},air:{g:'f',r:1.1},matter:{g:'m',r:1.02},
  sword2:{g:'m',r:.84},exile:{g:'m',r:.8},mech:{g:'m',r:1.05},vamp:{g:'m',r:.94},wolf:{g:'m',r:.86}};
function heroVoice(kind,o={}){if(!P)return;const h=HV[P.cls]||{g:'m',r:1};if(P.form&&kind!=='death'){smp('b_wolf',{rate:.8,vol:.8,voice:1,gap:.6,max:1});return}
  const k=h.g==='f'?{atk:'vf_atk',big:'vf_atk',hurt:'vf_hurt',death:'vf_hurt',win:'vf_win',grunt:'vf_atk'}[kind]:{atk:'vm_atk',big:'vm_big',hurt:'vm_hurt',death:'vm_death',win:'vm_win',grunt:'vm_grunt'}[kind];
  smp(k,{rate:h.r*(kind==='death'?.92:1),vol:o.vol??.9,voice:1,var:.06,gap:o.gap??.5,max:1})}

/* ---------- hits: light / cut / pierce / crush / magic (+ crit layer) ---------- */
const CUT_CLS={assassin:1,vamp:1,wolf:1,exile:1,sword2:1},CRUSH_CLS={tank:1,earth:1,mech:1};
{const _si=sfxImpact;sfxImpact=function(kind,crit,m){let k=kind==='heavy'?(CUT_CLS[P&&P.cls]?'cut':'crush'):kind==='pierce'?(P&&P.cls==='archer'?'pierce':'cut'):kind;
  const big=m&&m.def&&(m.def.boss||m.def.mini),R=big?.85:1;let ok=false;
  if(k==='crush')ok=smp('h_crush',{rate:R,vol:crit?2.3:1.8,gap:.04,max:4,direct:1});
  else if(k==='cut')ok=smp('h_cut',{rate:R*1.05,vol:crit?2.3:1.75,gap:.04,max:4,direct:1});
  else if(k==='pierce')ok=smp('h_light',{rate:1.1,vol:1.9,gap:.04,max:4,direct:1})&&smp('h_cut',{rate:1.4,vol:.8,gap:.04,max:3,direct:1});
  else if(k==='magic')ok=smp('magic_hit',{rate:R,vol:1.4,gap:.05,max:3,direct:1});
  else if(k==='light')ok=smp('h_light',{vol:1.15,gap:.05,max:3,direct:1});
  if(m&&m.mesh&&m.mesh.userData&&/skel|bone|lich/i.test(m.type))smp('b_bones',{vol:.6,gap:.06,max:3});
  if(crit)smp('ring',{rate:1.2,vol:.6,gap:.1,max:2,direct:1});
  if(!ok||kind==='heavy'||crit)_si(kind,crit,m)}}
{const _ph=sfxPlayerHurt;sfxPlayerHurt=function(frac){_ph(frac);if(frac>.06)heroVoice('hurt',{gap:.9,vol:.8});smp('h_crush',{rate:.9,vol:.5,gap:.08,max:2})}}

/* ---------- footsteps: recorded surface + armor layer; bosses heavier ---------- */
{const _st=stepSound;stepSound=function(w,surf,vol){const key='st_'+(surf==='mud'?'grass':surf==='crystal'?'stone':surf==='grass'?'grass':surf);
  const rate={heavy:.82,mid:1,light:1.15,beast:.9,boss:.55}[w]||1,v=({heavy:.75,mid:.55,light:.4,beast:.5,boss:1}[w]||.5)*(vol||1);
  const ok=smp(SFX_LIB[key]?key:'st_stone',{rate,vol:v,gap:.07,max:3,var:.12});if(w==='heavy')smp('st_armor',{rate:.95,vol:.25,gap:.07,max:2});
  if(!ok||w==='boss')_st(w,surf,w==='boss'?vol:vol*.35)}}

/* ---------- class attacks and skills: recorded layer per class / element ---------- */
const ATK_S={tank:['swing',.8],assassin:['swing',1.3],archer:['bow',1],sword2:['swing',.62],exile:['chain',1],vamp:['swing',1.2],wolf:['swing',1],beast:['swing',.85],mech:['tech',1.5]};
{const _sw=SFX.swing,_sh=SFX.shoot;SFX.swing=function(){const c=ATK_S[SXC.cls]||(!SXC.cls?['swing',1]:null);if(c)smp(c[0],{rate:c[1],vol:1.5,gap:.05,max:3,direct:1});if(SXC.cls==='exile')smp('swing',{rate:1.1,vol:1,gap:.05,max:3,direct:1});return _sw()};
  SFX.shoot=function(){if(SXC.cls==='archer'||!SXC.cls)smp('bow',{rate:SXC.cls?1:1.15,vol:1.4,gap:.05,max:3,direct:1});return _sh()}}
/* one recorded layer per skill: [bank, rate, delay] (+ the synth profile from sfx.js) */
const SK_S={
  tank:[['h_metal',.8],['swing',.7],['unsheathe',.9],['quake',1,.35]],
  assassin:[['swing',1.4],['teleport',1.1],['blood',1],['swing',1.5]],
  archer:[['bow',1],['bow',.85],['wind',1.2],['bow',1.1]],
  mage:[['fire_cast',1],['fire_cast',.8],['fire_cast',.9],['summon',1.1]],
  necro:[['summon',1],['dark_cast',1],['heal',.8],['summon',.8]],
  zeus:[['zap',1],['thunder',1,.25],['zap',1.2],['thunder',.9]],
  earth:[['earth_cast',1],['earth_hit',.8],['quake',1],['quake',.8]],
  air:[['wind',1.1],['wind',.85],['wind',.7],['wind',.6]],
  matter:[['void_cast',1.1],['void_cast',.7],['frost_cast',.8],['dark_cast',.7]],
  sword2:[['swing',.6],['swing',.7],['unsheathe',.8],['unsheathe',.7]],
  exile:[['chain',1],['chain',.9],['fire_cast',.9],['fire_boom',.8]],
  mech:[['tech',1],['tech',1.3],['rocket',1.1],['tech',.8]],
  vamp:[['blood',1],['b_bat',1.1],['blood',.8],['b_bat',.9]],
  wolf:[['swing',1.1],['b_wolf',1.1],['b_wolf',.9],['b_wolf',.75]]};
{const _us=useSkill;useSkill=function(i){const c0=P&&P.cds[i+1],n0=P&&P.chg[i+1]?P.chg[i+1].n:null;const r=_us(i);if(!P)return r;
  const cast=P.chg[i+1]?P.chg[i+1].n!==n0:P.cds[i+1]!==c0&&P.cds[i+1]>0;if(!cast)return r;const s=SK_S[P.cls]&&SK_S[P.cls][i];if(s)smp(s[0],{rate:s[1],at:s[2]||0,vol:i===3?1:.85,gap:.1,max:2});
  if(i===3){heroVoice('big',{gap:.3});if(typeof callout==='function')callout(P,heroLine('ult'),{col:P.c.color,big:1})}else if(Math.random()<.35)heroVoice('atk',{gap:1.2,vol:.7});return r}}
/* heavy swings of the greatsword / shield get an effort grunt */
{const _ba=basicAttack;basicAttack=function(){const r=_ba();if(P&&(P.cls==='sword2'||P.cls==='tank')&&Math.random()<.3)heroVoice('grunt',{gap:1.4,vol:.6});return r}}
/* hero death and victory voices */
{const _pd=playerDie;playerDie=function(msg){const was=P&&P.dead;const r=_pd(msg);if(P&&P.dead&&!was){heroVoice('death',{gap:.1});if(typeof callout==='function')callout(P,heroLine('death'),{col:'#ff6060'})}return r}}
{const _v=SFX.victory;SFX.victory=function(){_v();setTimeout(()=>heroVoice('win',{gap:.1}),350)}}
/* meteor + element impacts */
{const _mi=SFX.meteorIn,_mh=SFX.meteorHit;SFX.meteorIn=function(T){_mi(T);smp('fire_cast',{rate:.7,vol:.7,gap:.08,max:3})};SFX.meteorHit=function(r){_mh(r);smp('fire_boom',{rate:.85,vol:1,gap:.06,max:3});smp('earth_hit',{rate:.8,vol:.6,at:.08,gap:.06,max:3})}}
{const _b=SFX.big;SFX.big=function(){smp('fire_boom',{rate:1.1,vol:.55,gap:.08,max:3});return _b()}}
{const _i=SFX.ice;SFX.ice=function(){smp('frost_hit',{vol:.7,gap:.06,max:3});return _i()}}

/* ---------- bosses and mobs: recorded voices per creature profile ---------- */
const BVP={dragon:'dragon',hydra:'beast',leviathan:'beast',ashlord:'demon',valdek:'demon',firstgod:'demon',voidlord:'demon',sleeper:'ghost',deadking:'undead',archangel:'holy',archon:'holy',keeper:'giant',
  warchief:'orc',troll:'giant',yeti:'beast',ent:'giant',treant:'giant',fatBear:'beast',worm:'bug',shaman:'orc',scorpion:'bug'};
function voiceProfile(m){if(BVP[m.type])return BVP[m.type];const t=m.type;
  if(/skel|bone|lich|dead|zomb|undead/i.test(t))return 'undead';if(/ghost|wraith|shade|spirit|void|vd|wisp/i.test(t))return 'ghost';if(/golem|giant|ogre|troll|titan|colos|knight|guard/i.test(t))return 'giant';
  if(/spider|bug|scarab|scorp|beetle|crab|worm|wasp/i.test(t))return 'bug';if(/wolf|hound|bear|beast|cat|lion|boar|raptor|drake|serp|hydra|frog|croc/i.test(t))return 'beast';if(/slime|jelly|ooze/i.test(t))return 'slime';
  if(/bat/i.test(t))return 'bat';if(/priest|seraph|angel|archon|oracle/i.test(t))return 'holy';return m.def.boss?'demon':'orc'}
const VBANK={ /* kind → [bank, rate] per profile */
  demon:{roar:['b_demon',.85],wind:['b_demonf',.9],strike:['b_demonf',.8],cast:['b_demonl',.9],phase:['b_demonl',.8],death:['b_demond',.85],aggro:['b_demonl',.9],hurt:['b_demonf',1],atk:['b_demonf',1]},
  orc:{roar:['b_orc',1],wind:['b_orcg',1],strike:['b_orc',1],cast:['b_orcg',1.05],phase:['b_orcl',1],death:['b_orcd',1],aggro:['b_orc',1],hurt:['b_orcg',1.1],atk:['b_orcg',1.05]},
  beast:{roar:['b_roar',.85],wind:['b_snarl',.9],strike:['b_growl',.8],cast:['b_snarl',.85],phase:['b_roar',.75],death:['b_roar',.7],aggro:['b_roar',.95],hurt:['b_growl',1.1],atk:['b_growl',1]},
  giant:{roar:['b_giant',.85],wind:['b_giant',.9],strike:['b_giant',.8],cast:['b_giant',.95],phase:['b_roar',.7],death:['b_giant',.7],aggro:['b_giant',.9],hurt:['b_giant',1.05],atk:['b_giant',1]},
  undead:{roar:['b_undead',.75],wind:['b_undead',.85],strike:['b_undead',.8],cast:['b_ghost',.8],phase:['b_ghost',.7],death:['b_undeadd',.75],aggro:['b_undead',.85],hurt:['b_undead',1],atk:['b_undead',1]},
  ghost:{roar:['b_ghost',.8],wind:['b_ghost',.9],strike:['b_ghost',.85],cast:['b_ghost',.75],phase:['b_ghost',.65],death:['b_ghost',.6],aggro:['b_ghost',.9],hurt:['b_ghost',1.1],atk:['b_ghost',1]},
  holy:{roar:['heal',.6],wind:['magic_cast',.8],strike:['h_metal',.7],cast:['heal',.75],phase:['summon',.8],death:['heal',.5],aggro:['heal',.7],hurt:['h_metal',1],atk:['magic_cast',1]},
  bug:{roar:['b_bug',.8],wind:['b_bug',.9],strike:['b_bug',.85],cast:['b_bug',.9],phase:['b_bug',.7],death:['b_bug',.8],aggro:['b_bug',.9],hurt:['b_bug',1.1],atk:['b_bug',1]},
  slime:{roar:['b_slime',.8],wind:['b_slime',.9],strike:['b_slime',.8],cast:['b_slime',.9],phase:['b_slime',.7],death:['b_slime',.7],aggro:['b_slime',.9],hurt:['b_slime',1.1],atk:['b_slime',1]},
  bat:{roar:['b_bat',.9],wind:['b_bat',1],strike:['b_bat',1],cast:['b_bat',1],phase:['b_bat',.8],death:['b_bat',.8],aggro:['b_bat',1],hurt:['b_bat',1.2],atk:['b_bat',1.1]},
  dragon:{roar:['b_roar',.66],wind:['b_snarl',.7],strike:['b_growl',.62],cast:['d_hiss',.8],phase:['b_roar',.58],death:['b_roar',.5],aggro:['b_roar',.7],hurt:['b_growl',.8],atk:['b_growl',.7]}};
function creatureVoice(m,kind,o={}){const p=voiceProfile(m),b=VBANK[p]&&VBANK[p][kind];if(!b)return false;const big=m.def.boss?.82:m.def.mini?.9:1;
  return smp(b[0],{rate:b[1]*big*(o.rate||1),vol:(o.vol??1)*distVol(m.x,m.z,m.def.boss?60:26),lp:distLp(m.x,m.z),voice:1,gap:o.gap??.25,max:o.max||2,var:.08})}
/* the dragon's own layered voice */
const DRG={};
function dragonVoice(m,name,w,a){const v=distVol(m.x,m.z,70);
  if(name==='roar'||name==='rage'){smp('b_roar',{rate:.62,vol:v,voice:1,gap:.5,max:1});smp('b_growl',{rate:.55,vol:v*.7,at:.15,voice:1,gap:.5,max:1});smp('d_flap',{rate:.8,vol:v*.5,at:.3,gap:.4,max:2})}
  else if(name==='breath'){smp('d_hiss',{rate:.75,vol:v,dur:w||1,voice:1,gap:.5,max:1,fade:1});smp('d_breath',{rate:.85,vol:v,at:w||1,gap:.4,max:2});smp('b_snarl',{rate:.6,vol:v*.8,at:(w||1)*.8,voice:1,gap:.4,max:1})}
  else if(name==='gust'){for(let i=0;i<3;i++)smp('d_flap',{rate:.75+i*.05,vol:v,at:i*.42,gap:.2,max:3});smp('wind',{rate:.6,vol:v*.8,at:(w||.8),gap:.3,max:2})}
  else if(name==='tail'){smp('swing',{rate:.45,vol:v,at:(w||.4)*.8,gap:.3,max:2});smp('h_crush',{rate:.55,vol:v,at:(w||.4)+.05,gap:.3,max:2})}
  else if(name==='slam'){smp('b_growl',{rate:.6,vol:v,voice:1,gap:.4,max:1});smp('d_land',{rate:.9,vol:v,at:(w||.6)+.1,gap:.4,max:2})}
  else smp('b_growl',{rate:.62,vol:v,voice:1,gap:.4,max:1})}
{const _ba=bossAct;bossAct=function(m,name,w,a,r,o){if(m&&P&&m.type==='dragon'){m._sxDr=1;dragonVoice(m,name,w,a)}SL.curAct=name;try{return _ba(m,name,w,a,r,o)}finally{SL.curAct=null}}}
{const _bv=bossVoice;bossVoice=function(m,kind,dist){if(m.type==='dragon'&&kind!=='death'&&kind!=='phase')return;   /* dragonVoice covers it */
  const ok=creatureVoice(m,kind==='roar'?'roar':kind,{gap:.35});if(!ok)return _bv(m,kind,dist);
  if(kind==='strike'||kind==='death'||kind==='phase')_bv(m,kind,dist)}}  /* synth sub-bass layer stays under heavy moments */
/* mobs: attack grunts, hurt, death, aggro of elites; dragon flaps and landing */
{const _km=killMob;killMob=function(m,silent,...a){const ok=m&&!m.dead&&!silent&&!m.def.prop&&P;const r=_km(m,silent,...a);if(ok&&!m.def.boss){creatureVoice(m,'death',{vol:m.def.mini?1:.65,gap:.06,max:4});if(m.def.mini&&typeof callout==='function')callout(m,bossLine(m,'death'),{col:'#ffb060'})}return r}}
{const _up=update;update=function(dt){_up(dt);if(!P||!AC||muted)return;
  for(const m of mobs){if(m.dead||m.def.prop)continue;const s=m.strike>0;
    if(s&&!m._slS&&Math.random()<(m.def.mini||m.def.boss?.7:.25))creatureVoice(m,'atk',{vol:.75,gap:.12,max:3});m._slS=s;
    if(m.hitT>.15&&!m._slH&&Math.random()<.3&&!m.def.boss)creatureVoice(m,'hurt',{vol:.55,gap:.1,max:3});m._slH=m.hitT>.15;
    if(m.def.mini&&!(m.intro>0)&&!m._slA){m._slA=1;creatureVoice(m,'aggro',{vol:1,gap:.2});if(typeof callout==='function')callout(m,bossLine(m,'aggro'),{col:'#ffb060'})}
    if(m.def.boss&&!(m.intro>0)&&!m._slA){m._slA=1;if(typeof callout==='function')setTimeout(()=>{if(!m.dead)callout(m,bossLine(m,'aggro'),{col:'#ff5040',big:1})},400)}
    if(m.def.boss&&m.p2&&!m._slP2){m._slP2=1;if(typeof callout==='function')callout(m,bossLine(m,'phase'),{col:'#ff5040',big:1})}
    if(m.type==='dragon'){const fly=(m.y||0)>.4||m.intro>0||(m.act&&m.act.name==='gust'&&m.act.t<m.act.w+m.act.a);
      if(fly){m._slF=(m._slF||0)-dt;if(m._slF<=0){m._slF=.62;smp('d_flap',{rate:rnd(.72,.85),vol:distVol(m.x,m.z,70)*.8,gap:.25,max:3,dur:.7,fade:1})}}
      if((m._slY||0)>1.2&&(m.y||0)<.25){smp('d_land',{rate:.85,vol:1,gap:.4,max:2});if(typeof SFX.big==='function')SFX.big()}m._slY=m.y||0}}}}

/* ---------- settings: Voices slider + callouts toggle (Music/Effects/Mute already exist) ---------- */
{const box=document.getElementById('volSfx');if(box&&!document.getElementById('volVoice')){const row=box.closest('.sl');
  const v=document.createElement('div');v.className='sl';v.innerHTML='<span>Голоси й крики</span><input type="range" id="volVoice" min="0" max="1" step="0.05">';row.after(v);
  const c=document.createElement('label');c.className='chk';c.innerHTML='<input type="checkbox" id="callChk"> Текстові репліки босів і героїв';const mute=document.getElementById('muteChk');(mute?mute.closest('label'):v).after(c);
  const vv=document.getElementById('volVoice'),cc=document.getElementById('callChk');vv.value=PREFS.voice;cc.checked=PREFS.callouts!==false;
  vv.oninput=e=>{PREFS.voice=+e.target.value;applyVolumes();savePrefs()};cc.onchange=e=>{PREFS.callouts=e.target.checked;savePrefs()}}}
{const _rs=renderSettings;renderSettings=function(){_rs();const vv=document.getElementById('volVoice'),cc=document.getElementById('callChk');if(vv)vv.value=PREFS.voice;if(cc)cc.checked=PREFS.callouts!==false}}
