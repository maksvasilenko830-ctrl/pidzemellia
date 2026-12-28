/* ===== MUSIC: procedural soundtrack with themes per biome / boss / menu ===== */
const PREFS={music:.6,sfx:.8,quality:'high',cine:true,aimCast:true};
try{Object.assign(PREFS,JSON.parse(localStorage.getItem('dng_prefs')||'{}'))}catch(e){}
function savePrefs(){try{localStorage.setItem('dng_prefs',JSON.stringify(PREFS))}catch(e){}}
const MUS={gain:null,theme:'menu',want:'menu',next:0,step:0,timer:null};
const N=s=>440*Math.pow(2,(s-69)/12);// midi to Hz
const THEMES={
  menu:  {bpm:70, root:50,scale:[0,2,3,5,7,8,10],prog:[0,5,3,6],drums:0,bell:1,arp:4,lead:.5},
  camp:  {bpm:84, root:55,scale:[0,2,4,5,7,9,11],prog:[0,3,4,0],drums:0,bell:1,arp:2,lead:.4},
  forest:{bpm:100,root:55,scale:[0,2,3,5,7,9,10],prog:[0,3,6,4],drums:1,arp:2,lead:.6},
  desert:{bpm:104,root:53,scale:[0,1,4,5,7,8,10],prog:[0,1,0,6],drums:2,arp:2,lead:.7},
  winter:{bpm:96, root:52,scale:[0,2,3,5,7,8,10],prog:[0,5,2,6],drums:1,bell:1,arp:4,lead:.5},
  boss:  {bpm:136,root:45,scale:[0,2,3,5,7,8,11],prog:[0,5,6,4],drums:3,arp:1,lead:.8,brass:1},
  dragon:{bpm:144,root:43,scale:[0,1,3,5,7,8,11],prog:[0,6,5,4],drums:3,arp:1,lead:.9,brass:1,choir:1}
};
function mOsc(type,f,t,dur,vol,o={}){
  const ac=AC,osc=ac.createOscillator(),g=ac.createGain();osc.type=type;osc.frequency.setValueAtTime(f,t);if(o.det)osc.detune.value=o.det;
  if(o.slide)osc.frequency.exponentialRampToValueAtTime(Math.max(20,f*o.slide),t+dur);
  const a=o.att||.005;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  let node=osc;if(o.lp){const f2=ac.createBiquadFilter();f2.type='lowpass';f2.frequency.value=o.lp;f2.Q.value=o.q||.7;osc.connect(f2);node=f2}
  node.connect(g);g.connect(MUS.tg||MUS.gain);osc.start(t);osc.stop(t+dur+.05);
}
function mNoise(t,dur,vol,type,freq,q=1){const ac=AC,s=ac.createBufferSource();s.buffer=noiseBuf;const f=ac.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
  const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);s.connect(f);f.connect(g);g.connect(MUS.tg||MUS.gain);s.loop=dur>.25;s.start(t,rnd(0,.3));s.stop(t+dur+.02)}
function hash1(n){const s=Math.sin(n*91.7)*43758.5;return s-Math.floor(s)}
function playStep(step,t){
  const th=THEMES[MUS.theme],spb=60/th.bpm/4,bar=Math.floor(step/16),st=step%16,deg=th.prog[bar%th.prog.length];
  MUS.tg=themeGain(MUS.theme,th);if(th.drive)return playDrive(step,t,th);
  const tone=(d,oct=0)=>{const n=th.scale.length;const i=((d%n)+n)%n,o=Math.floor(d/n);return N(th.root+th.scale[i]+12*(o+oct))};
  if(st===0){[0,2,4].forEach((k,j)=>{mOsc('sawtooth',tone(deg+k,1),t,spb*16,.022,{att:.6,lp:900+(th.brass?600:0),det:j*7-7});mOsc('sawtooth',tone(deg+k,1),t,spb*16,.018,{att:.7,lp:700,det:9-j*5})});
    if(th.choir)mOsc('triangle',tone(deg,2),t,spb*16,.03,{att:1});}
  if(st%8===0)mOsc('triangle',tone(deg,-1),t,spb*7,.12,{lp:400});
  if(th.drums>=3&&st%4===2)mOsc('triangle',tone(deg,-1),t,spb*2,.08,{lp:300});
  if(st%th.arp===0){const seq=[0,2,4,7,4,2];const d=deg+seq[(st/th.arp)%seq.length];
    if(th.bell)mOsc('sine',tone(d,2),t,spb*6,.035,{}),mOsc('sine',tone(d,3)*1.5,t,spb*3,.01,{});else mOsc('triangle',tone(d,2),t,spb*3,.045,{lp:2600})}
  // lead melody, deterministic per 2-bar phrase
  if(st%4===0&&hash1(bar%4*17+st)<th.lead){const d=deg+[0,2,4,5,7,4,2,1][Math.floor(hash1(bar*3+st)*8)];
    mOsc(th.brass?'sawtooth':'square',tone(d,2),t,spb*(th.brass?3.5:2.5),th.brass?.035:.025,{lp:th.brass?1800:2200,att:.02})}
  // drums
  const dr=th.drums;
  if(dr){if(st===0||(dr>=3&&(st===8||st===10))||(dr===2&&st===7))mKick(t,dr>=3?.72:.58);
    if(dr>=1&&(st===4||st===12))mSnare(t,dr>=3?.36:.27);
    if(st%2===0)mBass(t,tone(deg,-2)*(st%8===6?2:1),spb*1.5,.08+dr*.02,600+dr*220);
    if(dr===2&&(st===3||st===10||st===14))mOsc('sine',320,t,.12,.12,{slide:.6});
    if(dr>=1&&st%2===0)mNoise(t,.04,dr>=3?.07:.04,'highpass',7000)}
}
function startMusic(){
  if(MUS.timer||!AC)return;
  MUS.gain=AC.createGain();MUS.gain.gain.value=PREFS.music*.55;MUS.gain.connect(AC.destination);
  master.gain.value=PREFS.sfx*.75;
  MUS.next=AC.currentTime+.1;
  MUS.timer=setInterval(()=>{if(!AC)return;
    if(muted||S.paused){MUS.next=AC.currentTime+.1;return}
    while(MUS.next<AC.currentTime+.15){
      if(MUS.step%16===0&&MUS.want!==MUS.theme){MUS.theme=MUS.want;MUS.step=0}
      playStep(MUS.step,MUS.next);MUS.next+=60/THEMES[MUS.theme].bpm/4;MUS.step++}
  },30);
  startAmbience();
}
function setTheme(t){if(THEMES[t])MUS.want=t}
function applyVolumes(){if(MUS.gain)MUS.gain.gain.value=muted?0:PREFS.music*.55;if(master)master.gain.value=muted?0:PREFS.sfx*.75;if(AMB.g)AMB.g.gain.value=muted?0:AMB.vol*PREFS.sfx}
/* ambience loop (rain / wind / sandstorm) */
const AMB={g:null,f:null,vol:0};
function startAmbience(){if(!AC||AMB.g)return;const s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;AMB.f=AC.createBiquadFilter();AMB.f.type='bandpass';AMB.f.frequency.value=600;AMB.f.Q.value=.5;
  AMB.g=AC.createGain();AMB.g.gain.value=0;s.connect(AMB.f);AMB.f.connect(AMB.g);AMB.g.connect(AC.destination);s.start()}
function setAmbience(kind){if(!AMB.g)return;const m={rain:[.22,1400,.4],sand:[.28,500,.6],blizzard:[.25,800,.8],wind:[.06,400,.5],none:[0,600,.5]}[kind||'none'];AMB.vol=m[0];AMB.f.frequency.value=m[1];AMB.f.Q.value=m[2];applyVolumes()}

/* per-theme level so every land sits at a similar loudness */
function themeGain(k,th){MUS.tgs=MUS.tgs||{};let g=MUS.tgs[k];if(!g||g._g!==MUS.gain){g=AC.createGain();g.connect(MUS.gain);g._g=MUS.gain;MUS.tgs[k]=g}g.gain.value=th.lv||1;return g}
/* ===== DRIVE: energetic sectioned arrangement (menu = epic, forest = rock) =====
   4-bar sections: 0 hook A · 1 answer B · 2 breakdown with snare roll · 3 hook A an octave up */
function mKick(t,v){const ac=AC,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(155,t);o.frequency.exponentialRampToValueAtTime(46,t+.12);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(g);g.connect(MUS.tg||MUS.gain);o.start(t);o.stop(t+.5);
  mNoise(t,.02,v*.35,'highpass',3000)}
function mSnare(t,v){mNoise(t,.22,v,'bandpass',2100,.7);mNoise(t,.08,v*.55,'highpass',6000);mOsc('triangle',200,t,.13,v*.8,{slide:.55})}
function mHat(t,v,open){mNoise(t,open?.3:.045,v,'highpass',open?7000:9000,.8)}
function mTom(t,f,v){mOsc('sine',f,t,.34,v,{slide:.55});mNoise(t,.06,v*.3,'bandpass',f*5,1.2)}
function mCrash(t,v){mNoise(t,1.5,v,'highpass',5000,.5);mNoise(t,.5,v*.45,'bandpass',3300,.5)}
function mBass(t,f,dur,v,bright){const ac=AC,o=ac.createOscillator(),o2=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain(),g2=ac.createGain();
  o.type='sawtooth';o2.type='square';o.frequency.value=f;o2.frequency.value=f/2;g2.gain.value=.5;
  fl.type='lowpass';fl.Q.value=4;fl.frequency.setValueAtTime(bright,t);fl.frequency.exponentialRampToValueAtTime(160,t+Math.max(.06,dur*.9));
  o.connect(fl);o2.connect(g2);g2.connect(fl);fl.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  g.connect(MUS.tg||MUS.gain);o.start(t);o2.start(t);o.stop(t+dur+.03);o2.stop(t+dur+.03)}
function mDelay(spb){if(!MUS.dsend||MUS.dsend._g!==MUS.gain){const ac=AC,d=ac.createDelay(1.5),fb=ac.createGain(),lp=ac.createBiquadFilter(),snd=ac.createGain();
    snd.gain.value=.5;fb.gain.value=.34;lp.type='lowpass';lp.frequency.value=2400;snd.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(MUS.gain);
    MUS.dsend=snd;snd._g=MUS.gain;snd._d=d}
  MUS.dsend._d.delayTime.value=Math.min(1.4,spb*3);return MUS.dsend}
function mLead(t,f,dur,v,type,lp,send){const ac=AC,o=ac.createOscillator(),o2=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain();
  o.type=type;o2.type=type;o.frequency.value=f;o2.frequency.value=f;o2.detune.value=9;lfo.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(14,t+Math.min(.35,dur*.6));
  lfo.connect(lg);lg.connect(o.detune);lg.connect(o2.detune);fl.type='lowpass';fl.frequency.value=lp;fl.Q.value=1.2;o.connect(fl);o2.connect(fl);fl.connect(g);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.setValueAtTime(v*.85,t+dur*.7);g.gain.exponentialRampToValueAtTime(.001,t+dur+.08);
  g.connect(MUS.tg||MUS.gain);if(send)g.connect(send);[o,o2,lfo].forEach(x=>{x.start(t);x.stop(t+dur+.12)})}
const DRIVE={
  epic:{K:[0,3,8,11],S:[8],G:[15],H:2,hv:.05,open:[],toms:[[12,150],[13,130],[14,110],[15,92]],
    bass:st=>st%4!==1?(st===8?12:0):null,bassLen:1,bassV:.2,bright:1100,
    ost:{every:1,seq:[0,2,4,2,7,4,2,4],oct:1,type:'sawtooth',v:.032,lp:1700,len:1.2},stab:null,
    lead:{type:'sawtooth',v:.075,lp:2000,oct:2},pad:.017,taiko:[0,6,10]},
  rock:{K:[0,7,8,10],S:[4,12],G:[11,15],H:1,hv:.04,open:[14],toms:[[12,180],[13,150],[14,125],[15,100]],
    bass:st=>st%2===0?(st===6||st===14?12:st===10?4:0):null,bassLen:1.6,bassV:.21,bright:1500,
    ost:{every:1,seq:[0,2,4,7,4,2,7,9],oct:2,type:'triangle',v:.045,lp:3200,len:1.4},stab:{at:[2,6,10,14],v:.026,lp:2600},
    lead:{type:'square',v:.06,lp:2600,oct:2},pad:.015,taiko:null}
};
const MEL_A=[[[0,4,3],[3,5,1],[4,4,2],[6,2,2],[8,0,4],[12,2,2],[14,4,2]],[[0,2,6],[6,4,2],[8,3,4],[12,2,4]],[[0,4,3],[3,5,1],[4,7,4],[8,6,2],[10,4,2],[12,5,4]],[[0,4,4],[4,2,4],[8,1,4],[12,0,4]]];
const MEL_B=[[[0,7,2],[2,6,2],[4,4,2],[6,6,2],[8,7,4],[12,9,4]],[[0,7,2],[2,6,2],[4,4,4],[8,2,2],[10,4,2],[12,5,4]],[[0,4,2],[2,5,2],[4,7,2],[6,9,2],[8,11,6],[14,9,2]],[[0,7,8],[8,4,4],[12,2,4]]];
function playDrive(step,t,th){
  const D=DRIVE[th.drive],spb=60/th.bpm/4,bar=Math.floor(step/16),st=step%16,deg=th.prog[bar%th.prog.length],sec=(bar>>2)%4,bi=bar%4,last=bi===3;
  const tone=(d,oct=0)=>{const n=th.scale.length;const i=((d%n)+n)%n,o=Math.floor(d/n);return N(th.root+th.scale[i]+12*(o+oct))};
  const brk=sec===2;
  /* drums */
  if(st===0&&bi===0&&!brk)mCrash(t,.16);
  if(brk){if(st===0||st===8)mKick(t,.75);
    if(last){if(st%2===0||st>=8)mSnare(t,.08+st*.018)}else if(st%4===2)mHat(t,.035)}
  else{if(D.K.includes(st))mKick(t,.85);
    if(D.S.includes(st))mSnare(t,th.drive==='epic'?.5:.42);
    if(D.G.includes(st))mSnare(t,.09);
    if(st%D.H===0)mHat(t,D.open.includes(st)?.09:(st%4===0?D.hv*1.4:D.hv),D.open.includes(st));
    if(D.taiko&&D.taiko.includes(st))mTom(t,st===0?95:120,.32);
    if(last)D.toms.forEach(([s2,f])=>{if(s2===st)mTom(t,f,.4)})}
  /* bass */
  const bs=D.bass(st);
  if(bs!=null&&(!brk||st%8===0))mBass(t,tone(deg,-2)*(bs===12?2:bs===4?1.5:1),spb*(brk?7:D.bassLen),brk?D.bassV*.8:D.bassV,brk?600:D.bright);
  /* chord pad */
  if(st===0)[0,2,4].forEach((k,j)=>mOsc('sawtooth',tone(deg+k,1),t,spb*16,D.pad*(brk?1.4:1),{att:.35,lp:brk?800:1300,det:j*6-6}));
  /* ostinato / arp */
  const O=D.ost;if(st%O.every===0&&(!brk||st%2===0)){const d=deg+O.seq[st%O.seq.length];mOsc(O.type,tone(d,O.oct),t,spb*O.len,O.v*(st%4===0?1.25:1)*(brk?.8:1),{lp:O.lp,att:.004})}
  if(D.stab&&!brk&&D.stab.at.includes(st))[0,2,4].forEach((k,j)=>mOsc('sawtooth',tone(deg+k,1),t,spb*.9,D.stab.v,{lp:D.stab.lp,att:.003,det:j*5-5}));
  /* lead */
  if(!brk){const L=D.lead,mel=sec===1?MEL_B:MEL_A,up=sec===3?1:0,send=mDelay(spb);
    for(const [s2,d,len] of mel[bi])if(s2===st){mLead(t,tone(deg+d,L.oct+up),spb*len*.92,L.v*(up?.85:1),L.type,L.lp+(up?400:0),send);
      if(sec===3)mLead(t,tone(deg+d,L.oct-1),spb*len*.92,L.v*.45,'triangle',1800,null)}}
}
/* loudness trim per theme (measured offline): every land lands at about -26…-31 dB RMS */
{const LV={boss:1.16,dragon:1.16,ashen:1.16,desert:1.5,swamp:2.1,celestial:1.9,dead:1.58,time:1.88,blood:1.5,heart:1.3,winter:2,crystal:1.8,sunken:1.8,camp:3.1,voidb:3};
  const apply=()=>{for(const k in LV)if(THEMES[k]&&THEMES[k].lv==null)THEMES[k].lv=LV[k]};apply();addEventListener('load',apply)}
Object.assign(THEMES.menu,{bpm:96,root:50,scale:[0,2,3,5,7,8,10],prog:[0,5,3,6],drive:'epic'});
Object.assign(THEMES.forest,{bpm:128,root:55,scale:[0,2,3,5,7,9,10],prog:[0,6,3,4],drive:'rock'});
