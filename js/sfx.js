/* =====================================================================
   SFX — procedural layered Web Audio synthesis
   ---------------------------------------------------------------------
   play(key, fn, opt)  → one voice through the limiter:
      opt.var  pitch variation (±8–15 %), opt.gap  min seconds between
      repeats, opt.max  concurrent voices of this key, opt.vol  gain.
   Rapid repeats of the same key are attenuated (no "machine gun"),
   there is a global voice cap, and everything goes through a bus with
   a compressor and a small delay-network reverb into the existing
   master gain (so the Music / Effects sliders and Mute keep working).
   Profiles: footsteps (class weight × surface), attacks and impacts per
   class, key skills per class, mob swings and deaths, boss roars,
   windups, slams and phase changes, meteor in/out, victory.
   External files: SFX_FILES[key]=url makes play() use a loaded sample
   instead of the synth whenever one is provided.
   ===================================================================== */
const SX={bus:null,voices:[],last:{},act:{},files:{},buf:{}};
const SFX_FILES={};          /* e.g. SFX_FILES['step_heavy']='assets/sfx/step_heavy.ogg' */
function sxBus(){if(SX.bus||!AC)return SX.bus;const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.18;comp.connect(master);
  const send=AC.createGain();send.gain.value=.16;const pre=AC.createGain();pre.connect(comp);pre.connect(send);
  [[.067,.38,2600],[.113,.32,1900],[.171,.26,1400]].forEach(([d,fb,lp])=>{const dl=AC.createDelay(.5),f=AC.createBiquadFilter(),g=AC.createGain();dl.delayTime.value=d;f.type='lowpass';f.frequency.value=lp;g.gain.value=fb;
    send.connect(dl);dl.connect(f);f.connect(g);g.connect(dl);f.connect(comp)});
  SX.bus=pre;return pre}
/* ---------- primitives (all take a start offset `at` in seconds and a pitch multiplier `p`) ---------- */
function env(g,t,a,dur,vol,curve=1){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(a+.01,dur))}
function sOsc(type,f0,f1,dur,vol,o={}){const t=AC.currentTime+(o.at||0),p=o.p||1,os=AC.createOscillator(),g=AC.createGain();os.type=type;os.frequency.setValueAtTime(f0*p,t);if(f1)os.frequency.exponentialRampToValueAtTime(Math.max(20,f1*p),t+dur);if(o.det)os.detune.value=o.det;
  env(g,t,o.a||.004,dur,vol);let n=os;if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;os.connect(f);n=f}if(o.dist){const w=AC.createWaveShaper();w.curve=distCurve(o.dist);n.connect(w);n=w}
  if(o.vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=o.vib;lg.gain.value=o.vibA||f0*p*.03;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+dur+.05)}
  n.connect(g);g.connect(o.dest||sxBus());os.start(t);os.stop(t+dur+.05);return t+dur}
function sNz(dur,vol,o={}){const t=AC.currentTime+(o.at||0),p=o.p||1,s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.playbackRate.value=o.rate||1;const f=AC.createBiquadFilter();f.type=o.ft||'bandpass';
  f.frequency.setValueAtTime((o.f0||1000)*p,t);if(o.f1)f.frequency.exponentialRampToValueAtTime(Math.max(30,o.f1*p),t+dur);f.Q.value=o.q||1;const g=AC.createGain();env(g,t,o.a||.003,dur,vol);s.connect(f);let n=f;
  if(o.dist){const w=AC.createWaveShaper();w.curve=distCurve(o.dist);f.connect(w);n=w}n.connect(g);g.connect(o.dest||sxBus());s.start(t,Math.random()*.4);s.stop(t+dur+.05);return t+dur}
const _dc={};function distCurve(k){if(_dc[k])return _dc[k];const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/n*2-1;c[i]=(1+k)*x/(1+k*Math.abs(x))}return _dc[k]=c}
/* composite building blocks */
const L={
  thump:(f,dur,vol,o={})=>{sOsc('sine',f,f*.42,dur,vol,o);sNz(.03,vol*.5,{...o,ft:'lowpass',f0:900})},
  whoosh:(f0,f1,dur,vol,o={})=>sNz(dur,vol,{...o,f0,f1,q:o.q||1.4,a:dur*.35}),
  crack:(vol,o={})=>{sNz(.06,vol,{...o,ft:'highpass',f0:2500});sOsc('sawtooth',1200,200,.07,vol*.35,o)},
  twang:(f,vol,o={})=>{sOsc('triangle',f,f*.97,.22,vol,o);sOsc('sawtooth',f*2,f*1.9,.08,vol*.25,{...o,lp:3000})},
  whistle:(f0,f1,dur,vol,o={})=>sOsc('sine',f0,f1,dur,vol,{...o,a:dur*.3,vib:28,vibA:f0*.02}),
  rumble:(dur,vol,o={})=>sNz(dur,vol,{...o,ft:'lowpass',f0:o.f0||220,f1:o.f1||90,a:dur*.15}),
  chime:(f,vol,o={})=>{[1,2.76,5.4,8.9].forEach((m,i)=>sOsc('sine',f*m,0,.6/(1+i*.6),vol/(1+i),{...o,a:.002}))},
  growl:(f,dur,vol,o={})=>{sOsc('sawtooth',f,f*.8,dur,vol,{...o,a:dur*.2,lp:o.lp||700,dist:o.dist||6,vib:o.vib||22,vibA:f*.12});sNz(dur,vol*.5,{...o,f0:f*3,f1:f*2,q:2,a:dur*.2})},
  choir:(f,dur,vol,o={})=>{[0,7,12,16].forEach((st,i)=>{const fr=f*Math.pow(2,st/12);[-9,9].forEach(d=>sOsc('sawtooth',fr,fr,dur,vol*.18,{...o,det:d,a:dur*.35,lp:o.lp||1400}))})},
  zap:(vol,o={})=>{sOsc('square',1800,300,.12,vol*.4,o);sNz(.12,vol,{...o,ft:'highpass',f0:3500,f1:1500});sOsc('sawtooth',90,60,.25,vol*.3,{...o,a:.002})},
  splat:(vol,o={})=>{sNz(.09,vol,{...o,f0:700,f1:250,q:1.5});sOsc('sine',220,90,.07,vol*.4,o)},
  clank:(vol,o={})=>{[1,1.48,2.37].forEach(m=>sOsc('square',520*m,500*m,.09,vol*.18,{...o,lp:4200}));sNz(.05,vol*.6,{...o,ft:'highpass',f0:3000})},
  boom:(vol,o={})=>{sOsc('sine',95,32,.6,vol,o);sNz(.5,vol*.7,{...o,ft:'lowpass',f0:600,f1:80});sNz(.12,vol*.5,{...o,f0:1800,f1:400,q:.8})},
};
/* ---------- limiter ---------- */
function play(key,fn,o={}){if(!AC||muted)return;const now=AC.currentTime;SX.voices=SX.voices.filter(e=>e>now);if(SX.voices.length>=28)return;
  const gap=o.gap??.03;if(SX.last[key]!=null&&now-SX.last[key]<gap)return;const act=(SX.act[key]||[]).filter(e=>e>now);if(act.length>=(o.max||4))return;
  const rep=SX.last[key]!=null&&now-SX.last[key]<.16?.7:1;SX.last[key]=now;const v=o.var??.1,p=1+rnd(-v,v),vol=(o.vol||1)*rep;
  let end=now+.3;if(SX.buf[key]){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=SX.buf[key];s.playbackRate.value=p;g.gain.value=vol;s.connect(g);g.connect(sxBus());s.start();end=now+s.buffer.duration/p}
  else{try{end=fn(p,vol)||end}catch(e){}}
  act.push(end);SX.act[key]=act;SX.voices.push(end)}
/* optional external samples */
function sxLoadFiles(){if(!AC)return;for(const k in SFX_FILES){if(SX.files[k])continue;SX.files[k]=1;fetch(SFX_FILES[k]).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(d=>{SX.buf[k]=d}).catch(()=>{})}}

/* ---------- profiles ---------- */
const SURF={winter:'snow',desert:'sand',ashen:'stone',lair:'stone',crystal:'crystal',sunken:'water',swamp:'mud',celestial:'stone',time:'stone',dead:'stone',blood:'mud',voidb:'stone',heart:'stone'};
const STEP_W={tank:'heavy',sword2:'heavy',mech:'heavy',earth:'heavy',exile:'heavy',assassin:'light',archer:'light',air:'light',vamp:'light',zeus:'mid',mage:'mid',necro:'mid',matter:'mid',wolf:'mid'};
function stepSound(w,surf,vol){const g={heavy:1,mid:.7,light:.45,beast:.6,boss:1.6}[w]||.7;
  play('step_'+w,(p,v)=>{const V=v*.16*g;
    if(w==='boss'){L.boom(V*1.4,{p:p*.8});L.rumble(.5,V,{p})}
    else{L.thump(w==='heavy'?95:w==='light'?170:130,w==='heavy'?.14:.07,V,{p});if(w==='heavy')sNz(.05,V*.25,{p,ft:'highpass',f0:6000});}
    if(surf==='snow')sNz(.09,V*.8,{p,f0:3200,q:.7,rate:.6});else if(surf==='sand')sNz(.1,V*.6,{p,f0:1800,q:.5,rate:.5});else if(surf==='water'||surf==='mud')L.splat(V*.7,{p});
    else if(surf==='crystal')sOsc('sine',2400,2300,.08,V*.3,{p});else if(surf==='stone')sNz(.035,V*.6,{p,ft:'highpass',f0:2500});else sNz(.06,V*.45,{p,f0:1400,q:.6})},{gap:.08,max:3,var:.12,vol})}
function onFootstep(mesh,u,run){if(!P)return;const surf=SURF[A&&A.biome]||'grass';
  if(mesh===P.mesh)stepSound(P.form?'beast':STEP_W[P.cls]||'mid',surf,1+run*.2)}
{const _fp=footprint;footprint=function(x,z,r,side,sc){_fp(x,z,r,side,sc);if(!P)return;const d=Math.hypot(x-P.x,z-P.z);if(d<26)stepSound(sc>1.8?'boss':'heavy',SURF[A&&A.biome]||'grass',Math.max(.25,1-d/26))}}

/* per-class basic attack + impact + skill sounds */
const ATK={
  tank:(p,v)=>{L.whoosh(300,140,.22,v*.3,{p});L.thump(80,.12,v*.15,{p,at:.05})},
  assassin:(p,v)=>{L.whoosh(2600,1200,.1,v*.28,{p,q:2});L.whoosh(3400,1800,.08,v*.18,{p,q:3,at:.06})},
  archer:(p,v)=>{L.twang(196,v*.25,{p});L.whistle(2600,1500,.32,v*.06,{p,at:.03})},
  mage:(p,v)=>{L.whoosh(600,1800,.25,v*.22,{p});sOsc('sine',420,700,.2,v*.1,{p})},
  necro:(p,v)=>{sOsc('sine',330,220,.3,v*.12,{p,vib:7,vibA:8});L.whoosh(900,400,.28,v*.14,{p,q:3})},
  zeus:(p,v)=>L.zap(v*.22,{p}),
  earth:(p,v)=>{L.whoosh(250,120,.2,v*.25,{p});L.thump(140,.06,v*.12,{p})},
  air:(p,v)=>L.whoosh(1400,3200,.2,v*.22,{p,q:.8}),
  matter:(p,v)=>{sOsc('sine',260,900,.18,v*.12,{p});sOsc('sine',1040,180,.2,v*.06,{p,at:.02})},
  sword2:(p,v)=>{L.whoosh(220,90,.45,v*.4,{p,q:1.1});sNz(.08,v*.12,{p,ft:'highpass',f0:4500,at:.04})},
  exile:(p,v)=>{L.whoosh(700,300,.2,v*.25,{p});for(let i=0;i<3;i++)sOsc('square',2600+i*400,2400,.03,v*.04,{p,at:.02+i*.03,lp:5000})},
  mech:(p,v)=>{sNz(.05,v*.35,{p,ft:'highpass',f0:1200});sOsc('square',160,70,.06,v*.12,{p})},
  vamp:(p,v)=>{L.whoosh(3000,1500,.12,v*.25,{p,q:3});sOsc('sine',880,660,.12,v*.04,{p})},
  wolf:(p,v)=>{L.whoosh(1200,500,.15,v*.25,{p});L.growl(110,.18,v*.08,{p})},
  beast:(p,v)=>{L.whoosh(900,350,.18,v*.3,{p});L.growl(80,.25,v*.14,{p})},
};
function sfxImpact(kind,crit,m){play('imp_'+kind,(p,v)=>{const V=v*(crit?.42:.3);
  if(kind==='heavy'){L.thump(70,.18,V,{p});sNz(.08,V*.6,{p,f0:900,f1:300,q:.9,dist:4})}
  else if(kind==='pierce'){sNz(.06,V*.7,{p,ft:'highpass',f0:3000});L.splat(V*.5,{p})}
  else{sOsc('sine',300,90,.18,V*.7,{p});sNz(.15,V*.4,{p,f0:2200,f1:600,q:2})}
  if(crit)L.chime(1500,V*.25,{p,at:.01})},{gap:.035,max:5,var:.12})}
function sfxPlayerHurt(frac){play('phurt',(p,v)=>{L.thump(110,.12,v*.3,{p});sOsc('sawtooth',200,120,.15,v*.08,{p,lp:900});if(frac>.12)L.boom(v*.25,{p})},{gap:.08,max:2,var:.1})}
const SKS={ /* one sound per Z/X/C/V skill; the 4th is the ultimate */
  tank:[(p,v)=>{L.clank(v*.4,{p});L.thump(90,.2,v*.3,{p})},(p,v)=>{L.whoosh(300,900,.4,v*.3,{p});L.thump(70,.2,v*.3,{p,at:.3})},(p,v)=>{L.choir(140,.6,v*.2,{p,lp:900});L.clank(v*.3,{p})},(p,v)=>{L.boom(v*.6,{p,at:.35});L.choir(110,1.1,v*.25,{p,lp:1200})}],
  assassin:[(p,v)=>{L.whistle(3200,1600,.25,v*.1,{p})},(p,v)=>L.whoosh(4000,800,.25,v*.3,{p,q:2}),(p,v)=>{sNz(.5,v*.2,{p,f0:600,f1:200,q:3});sOsc('sine',140,90,.5,v*.12,{p})},(p,v)=>{for(let i=0;i<6;i++)L.whoosh(3500,1500,.1,v*.18,{p,q:3,at:i*.08});L.boom(v*.2,{p,at:.5})}],
  archer:[(p,v)=>{for(let i=0;i<5;i++){L.twang(190+i*8,v*.12,{p,at:i*.04});L.whistle(2800,1400,.3,v*.03,{p,at:.04+i*.04})}},(p,v)=>{L.twang(150,v*.3,{p});L.whistle(3600,900,.5,v*.1,{p,at:.04})},(p,v)=>L.whoosh(800,2400,.2,v*.25,{p}),(p,v)=>{for(let i=0;i<10;i++)L.whistle(3400,1200,.6,v*.03,{p,at:i*.07});L.rumble(1.2,v*.2,{p,at:.4})}],
  mage:[(p,v)=>{L.whoosh(500,1500,.5,v*.25,{p})},(p,v)=>{sOsc('sawtooth',220,240,1.2,v*.08,{p,lp:1800,vib:9,vibA:12});L.whoosh(800,1600,1.2,v*.2,{p})},(p,v)=>{L.choir(260,.6,v*.12,{p,lp:2400});L.chime(880,v*.12,{p})},(p,v)=>{L.choir(180,1.6,v*.2,{p,lp:2000});L.rumble(1.6,v*.3,{p})}],
  necro:[(p,v)=>{L.choir(98,.9,v*.16,{p,lp:700});sNz(.8,v*.12,{p,f0:3000,f1:1200,q:6})},(p,v)=>{sNz(.6,v*.2,{p,f0:400,f1:1200,q:4});sOsc('sine',120,80,.6,v*.12,{p})},(p,v)=>{L.choir(130,.8,v*.14,{p,lp:900});L.chime(620,v*.06,{p})},(p,v)=>{L.choir(73,2,v*.28,{p,lp:800});L.boom(v*.3,{p,at:.5});sNz(1.6,v*.15,{p,f0:2500,f1:900,q:8})}],
  zeus:[(p,v)=>{for(let i=0;i<4;i++)L.zap(v*.18,{p,at:i*.07})},(p,v)=>{L.crack(v*.5,{p,at:.28});L.boom(v*.4,{p,at:.3})},(p,v)=>{L.zap(v*.3,{p});L.whoosh(1500,4000,.2,v*.2,{p})},(p,v)=>{for(let i=0;i<6;i++){L.crack(v*.35,{p,at:i*.1});L.boom(v*.25,{p,at:i*.1+.02})}L.rumble(2.5,v*.3,{p,at:.4})}],
  earth:[(p,v)=>{for(let i=0;i<7;i++)L.thump(160,.1,v*.16,{p,at:i*.06});L.rumble(.6,v*.2,{p})},(p,v)=>{L.rumble(.8,v*.35,{p});L.thump(60,.3,v*.3,{p})},(p,v)=>{for(let i=0;i<3;i++){L.boom(v*.3,{p,at:i*.45});L.rumble(.5,v*.25,{p,at:i*.45})}},(p,v)=>{L.whoosh(200,80,.9,v*.3,{p});L.boom(v*.7,{p,at:.9});L.rumble(1.5,v*.4,{p,at:.9})}],
  air:[(p,v)=>L.whoosh(1000,3500,.4,v*.3,{p,q:.9}),(p,v)=>L.whoosh(2500,500,.5,v*.4,{p,q:.6}),(p,v)=>{sNz(4,v*.2,{p,f0:500,f1:900,q:.7,a:.6});sOsc('sine',180,240,4,v*.05,{p,vib:3,vibA:30})},(p,v)=>{sNz(6,v*.25,{p,f0:400,f1:1200,q:.5,a:1});L.whoosh(800,3000,1,v*.3,{p})}],
  matter:[(p,v)=>{for(let i=0;i<5;i++)sOsc('sine',900+i*120,400,.2,v*.06,{p,at:i*.02})},(p,v)=>{sOsc('sine',60,30,2.5,v*.3,{p,a:.5,vib:6,vibA:10});sNz(2.4,v*.12,{p,f0:300,f1:80,q:2})},(p,v)=>{L.chime(300,v*.2,{p});sNz(.4,v*.2,{p,f0:900,f1:200,q:.6})},(p,v)=>{sOsc('sine',45,25,4,v*.45,{p,a:1,vib:4,vibA:8});sOsc('sawtooth',90,40,4,v*.08,{p,lp:400,a:1});L.boom(v*.6,{p,at:4})}],
  sword2:[(p,v)=>{for(let i=0;i<5;i++)L.whoosh(260,120,.3,v*.25,{p,at:i*.3})},(p,v)=>{L.whoosh(200,600,.5,v*.25,{p});L.boom(v*.45,{p,at:.55})},(p,v)=>{L.growl(130,.7,v*.18,{p,dist:3,lp:1200});L.choir(120,.6,v*.12,{p,lp:900})},(p,v)=>{L.choir(98,1.2,v*.2,{p,lp:1400});L.whoosh(150,60,1,v*.35,{p});L.boom(v*.8,{p,at:1})}],
  exile:[(p,v)=>{for(let i=0;i<4;i++){L.whoosh(800,300,.25,v*.2,{p,at:i*.3});L.clank(v*.08,{p,at:i*.3})}},(p,v)=>{L.clank(v*.25,{p});L.whistle(1800,900,.2,v*.06,{p})},(p,v)=>{L.whoosh(300,1600,.4,v*.3,{p});L.rumble(.6,v*.3,{p,f0:900})},(p,v)=>{L.growl(90,1.2,v*.3,{p,dist:8,lp:1000});L.boom(v*.3,{p})}],
  mech:[(p,v)=>{L.clank(v*.35,{p});for(let i=0;i<3;i++)L.clank(v*.15,{p,at:.12+i*.1})},(p,v)=>{for(let i=0;i<6;i++)sOsc('square',2000,1900,.02,v*.05,{p,at:i*.05})},(p,v)=>{for(let i=0;i<8;i++)L.whoosh(800,2500,.5,v*.1,{p,at:i*.08})},(p,v)=>{L.clank(v*.4,{p});sOsc('sawtooth',60,120,1.2,v*.15,{p,lp:600});L.boom(v*.4,{p,at:.4})}],
  vamp:[(p,v)=>{L.whoosh(2000,800,.3,v*.25,{p,q:3});L.splat(v*.2,{p,at:.05})},(p,v)=>{for(let i=0;i<8;i++)sOsc('sine',5200+rnd(-800,800),4800,.04,v*.04,{p,at:i*.05});L.whoosh(1600,600,.5,v*.2,{p})},(p,v)=>{sOsc('sine',220,110,3,v*.1,{p,vib:5,vibA:15,a:.3});sNz(3,v*.1,{p,f0:500,f1:300,q:4,a:.3})},(p,v)=>{L.choir(110,1.4,v*.22,{p,lp:900});for(let i=0;i<10;i++)sOsc('sine',5000+rnd(-900,900),4500,.04,v*.04,{p,at:.2+i*.06})}],
  wolf:[(p,v)=>{for(let i=0;i<3;i++)L.whoosh(1400,500,.12,v*.25,{p,at:i*.14});L.growl(120,.3,v*.12,{p})},(p,v)=>{L.growl(140,.4,v*.2,{p});L.thump(90,.2,v*.25,{p,at:.45})},(p,v)=>{sOsc('sawtooth',300,520,.4,v*.12,{p,lp:1800,a:.15,vib:5,vibA:18});sOsc('sawtooth',520,380,1,v*.12,{p,lp:1800,at:.4,vib:5,vibA:20})},(p,v)=>{L.growl(70,1.2,v*.35,{p,dist:10});L.boom(v*.3,{p,at:.2})}],
};

/* ---------- legacy SFX names, now layered (same call sites everywhere) ---------- */
const SXC={cls:null};
Object.assign(SFX,{
  swing:()=>play('swing',(p,v)=>(ATK[SXC.cls]||((p,v)=>L.whoosh(1600,700,.14,v*.25,{p})))(p,v),{gap:.04,max:3,var:.12}),
  shoot:()=>play('shoot',(p,v)=>(SXC.cls&&ATK[SXC.cls]?ATK[SXC.cls]:(p,v)=>{L.twang(220,v*.18,{p});L.whistle(2400,1500,.22,v*.04,{p})})(p,v),{gap:.04,max:4,var:.12}),
  orb:()=>play('orb',(p,v)=>(SXC.cls&&ATK[SXC.cls]?ATK[SXC.cls]:(p,v)=>{sOsc('sine',500,900,.15,v*.12,{p});L.whoosh(700,1500,.18,v*.12,{p})})(p,v),{gap:.04,max:4,var:.1}),
  hit:()=>play('hit',(p,v)=>{L.thump(140,.08,v*.18,{p});sNz(.05,v*.15,{p,f0:700})},{gap:.04,max:4,var:.12}),
  big:()=>play('big',(p,v)=>L.boom(v*.42,{p}),{gap:.06,max:3,var:.1}),
  skill:()=>play('skill',(p,v)=>{sOsc('triangle',300,800,.25,v*.12,{p});L.whoosh(600,1400,.25,v*.1,{p})},{gap:.06,max:2,var:.08}),
  hurt:()=>play('hurt',(p,v)=>{L.thump(110,.12,v*.25,{p});sOsc('square',180,110,.14,v*.06,{p,lp:900})},{gap:.08,max:2,var:.1}),
  roar:()=>play('roar',(p,v)=>{L.growl(85,1.1,v*.4,{p});L.rumble(1.1,v*.3,{p})},{gap:.3,max:2,var:.08}),
  boss:()=>play('bossIntro',(p,v)=>{L.choir(65,1.8,v*.3,{p,lp:700});L.boom(v*.4,{p})},{gap:.5,max:1,var:.05}),
  ice:()=>play('ice',(p,v)=>{L.chime(1600,v*.12,{p});sNz(.2,v*.15,{p,ft:'highpass',f0:5000})},{gap:.05,max:3,var:.12}),
  die:()=>play('die',(p,v)=>{sOsc('sawtooth',300,70,1,v*.2,{p,lp:1200});L.choir(110,1.2,v*.12,{p,lp:700})},{gap:.5,max:1,var:.03}),
  crit:()=>play('crit',(p,v)=>{L.chime(1800,v*.16,{p});L.crack(v*.2,{p})},{gap:.05,max:3,var:.1}),
  meteorIn:T=>play('metIn',(p,v)=>{L.whistle(1800,260,T||.6,v*.1,{p});sNz(T||.6,v*.3,{p,f0:300,f1:1400,q:.6,a:(T||.6)*.8})},{gap:.08,max:3,var:.1}),
  meteorHit:r=>play('metHit',(p,v)=>{L.boom(v*.6*Math.min(1.4,.6+(r||3)*.15),{p});L.rumble(1.2,v*.35,{p});for(let i=0;i<5;i++)L.thump(300+i*60,.05,v*.06,{p,at:.12+i*.07})},{gap:.06,max:3,var:.12}),
  victory:()=>play('victory',(p,v)=>{[523,659,784,1047].forEach((f,i)=>sOsc('triangle',f,f,.6,v*.1,{at:i*.13}));L.choir(262,1.6,v*.12,{at:.5,lp:2500})},{gap:2,max:1,var:0}),
});
/* class context: basic attacks pick the class profile through the old call sites */
{const _ba=basicAttack;basicAttack=function(){SXC.cls=P&&(P.form?'beast':P.cls);try{return _ba()}finally{SXC.cls=null}}}
{const _us=useSkill;useSkill=function(i){const c0=P&&P.cds[i+1],n0=P&&P.chg[i+1]?P.chg[i+1].n:null;const r=_us(i);if(!P)return r;
  const cast=P.chg[i+1]?P.chg[i+1].n!==n0:P.cds[i+1]!==c0&&P.cds[i+1]>0;const f=SKS[P.cls]&&SKS[P.cls][i];if(cast&&f)play('sk_'+P.cls+i,(p,v)=>f(p,v),{gap:.1,max:2,var:.08});return r}}

/* ---------- enemies: swings, deaths, boss voices ---------- */
const BOSS_V={dragon:{f:70,t:'ice'},hydra:{f:95,t:'hiss'},ashlord:{f:60,t:'fire'},archon:{f:110,t:'crystal'},leviathan:{f:48,t:'deep'},archangel:{f:150,t:'holy'},deadking:{f:62,t:'bone'},keeper:{f:85,t:'clock'},valdek:{f:58,t:'blood'},sleeper:{f:42,t:'void'},firstgod:{f:36,t:'void'},voidlord:{f:45,t:'void'}};
const bossV=m=>BOSS_V[m.type]||{f:m.def.boss?70:100,t:'beast'};
function bossVoice(m,kind,dist){const bv=bossV(m),vol=Math.max(.35,1-dist/40);
  play('bv_'+kind+'_'+m.type,(p,v)=>{const V=v*vol,f=bv.f;
    if(kind==='roar'){L.growl(f,1.4,V*.45,{p,dist:8});L.rumble(1.4,V*.35,{p});
      if(bv.t==='ice'){L.chime(1200,V*.12,{p,at:.2});sNz(1,V*.12,{p,ft:'highpass',f0:5000,a:.3})}else if(bv.t==='fire')sNz(1.2,V*.25,{p,f0:600,f1:300,q:.5,dist:5})
      else if(bv.t==='holy'||bv.t==='crystal')L.choir(f*2.5,1.4,V*.18,{p,lp:2800});else if(bv.t==='void')sOsc('sine',f*.5,f*.3,2,V*.4,{p,vib:3,vibA:4});else if(bv.t==='hiss')sNz(1.2,V*.3,{p,ft:'highpass',f0:3500,a:.2});
      else if(bv.t==='bone')for(let i=0;i<6;i++)L.clank(V*.06,{p,at:.1+i*.08});else if(bv.t==='clock')for(let i=0;i<8;i++)sOsc('square',2400,2400,.02,V*.06,{p,at:i*.15})}
    else if(kind==='wind'){L.growl(f*1.3,.5,V*.18,{p,dist:4});L.whoosh(200,600,.5,V*.15,{p})}
    else if(kind==='cast'){L.choir(f*1.6,1,V*.16,{p,lp:bv.t==='holy'?3000:1200});sNz(1,V*.14,{p,f0:600,f1:2400,q:3,a:.6})}
    else if(kind==='strike'){L.whoosh(300,90,.4,V*.35,{p});L.boom(V*.4,{p,at:.25})}
    else if(kind==='phase'){L.choir(f,2,V*.3,{p,lp:900});L.boom(V*.5,{p});L.growl(f*.8,1.6,V*.3,{p})}
    else if(kind==='death'){L.growl(f*.9,2.2,V*.4,{p,dist:10});L.rumble(2.5,V*.4,{p});L.choir(f*1.5,2,V*.15,{p,lp:700})}},{gap:.4,max:2,var:.06})}
const ROAR=/roar|rage|transform|final|ult|phase|rise/,STRIKE=/slam|punch|claw|swipe|swing|sweep|tail|exec|lunge|dash|skid|spin|shatter|throw/;
{const _ba=bossAct;bossAct=function(m,name,w,a,r,o){const res=_ba(m,name,w,a,r,o);if(m&&P){const d=Math.hypot(m.x-P.x,m.z-P.z);
  if(ROAR.test(name))bossVoice(m,'roar',d);else if(STRIKE.test(name)){bossVoice(m,'wind',d);timers.push({t:w||.3,fn:()=>{if(!m.dead)bossVoice(m,'strike',Math.hypot(m.x-P.x,m.z-P.z))}})}else bossVoice(m,'cast',d)}return res}}
const mobFam=m=>{const u=m.mesh.userData;return /skel|bone|lich/i.test(m.type)?'bone':u.quad||u.fam==='beast'?'beast':u.fam==='bug'?'bug':/golem|crystal|statue|gargoyle/i.test(m.type)?'stone':/wisp|ghost|wraith|void|spirit/i.test(m.type)?'ghost':'humanoid'};
const MOB_DIE={bone:(p,v)=>{for(let i=0;i<5;i++)L.clank(v*.06,{p,at:i*.05});L.thump(160,.1,v*.1,{p})},beast:(p,v)=>{sOsc('sawtooth',420,180,.35,v*.12,{p,lp:1800,vib:9,vibA:30});L.thump(100,.15,v*.15,{p,at:.25})},
  bug:(p,v)=>{L.splat(v*.25,{p});sNz(.25,v*.1,{p,ft:'highpass',f0:4000})},stone:(p,v)=>{L.rumble(.5,v*.3,{p});for(let i=0;i<4;i++)L.thump(200+i*40,.06,v*.1,{p,at:i*.06})},
  ghost:(p,v)=>{sOsc('sine',700,200,.7,v*.1,{p,vib:6,vibA:30});sNz(.6,v*.08,{p,f0:2400,f1:800,q:6})},humanoid:(p,v)=>{sOsc('sawtooth',240,120,.3,v*.1,{p,lp:1200});L.thump(110,.15,v*.18,{p,at:.2})}};
{const _km=killMob;killMob=function(m,silent,...a){const ok=m&&!m.dead&&!silent&&!m.def.prop&&P;const r=_km(m,silent,...a);if(ok){const d=Math.hypot(m.x-P.x,m.z-P.z);if(m.def.boss)bossVoice(m,'death',d);
  else if(d<22){const f=mobFam(m);play('die_'+f,(p,v)=>MOB_DIE[f](p,v*(m.def.mini?1.6:1)*Math.max(.3,1-d/22)),{gap:.05,max:4,var:.14})}}return r}}
{const _up=update;update=function(dt){_up(dt);if(!P||!AC||muted)return;
  for(const m of mobs){if(m.dead||m.def.prop)continue;const s=m.strike>0;if(s&&!m._sxS){const d=Math.hypot(m.x-P.x,m.z-P.z);if(d<16){const f=mobFam(m),big=m.def.mini||m.def.boss;
      play('matk_'+f,(p,v)=>{const V=v*Math.max(.3,1-d/16)*(big?1.5:1);if(f==='beast'){L.growl(big?90:150,.25,V*.12,{p});L.whoosh(1000,400,.15,V*.2,{p})}else if(f==='ghost')sOsc('sine',500,900,.25,V*.08,{p});else L.whoosh(big?400:1300,big?150:600,big?.3:.15,V*.22,{p})},{gap:.06,max:3,var:.15})}}
    m._sxS=s;if(m.def.boss&&m.p2&&!m._sxP2){m._sxP2=1;bossVoice(m,'phase',Math.hypot(m.x-P.x,m.z-P.z))}}}}
/* ---------- Mute button in the HUD (M key and the settings checkbox stay in sync) ---------- */
function syncMuteUi(){const b=document.getElementById('hudMute');if(b)b.textContent=muted?'🔇 Звук вимкнено':'🔊 Звук';const c=document.getElementById('muteChk');if(c)c.checked=muted}
{const b=document.getElementById('hudMute');if(b)b.onclick=e=>{e.stopPropagation();initAudio();muted=!muted;applyVolumes();syncMuteUi();sxLoadFiles()}}
addEventListener('keydown',e=>{if(e.code==='KeyM')setTimeout(syncMuteUi,0)});
{const c=document.getElementById('muteChk');if(c)c.addEventListener('change',()=>setTimeout(syncMuteUi,0))}
addEventListener('pointerdown',()=>{if(AC)sxLoadFiles()},{once:true});
syncMuteUi();
