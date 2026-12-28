/* =====================================================================
   LANDS — ten new biomes: nine lands for stages 2-3 and the secret Heart
   of the Earth. Each land has its own palette, ground, architecture,
   living environment (water, lava, crystals, gears, bats, crows…),
   particles, ambience and music.
   ===================================================================== */
const NEW_LANDS=['swamp','ashen','crystal','sunken','celestial','dead','time','blood','voidb'];
const CLASSIC_LANDS=['forest','desert','winter'];
function landDef(o){return Object.assign({hpReg:1,mpReg:1,fogN:16,fogF:60},o)}
Object.assign(BIOMES,{
  swamp:landDef({name:'Прокляті болота',ground:[0x2f3a1f,0x3a4526,0x26301a,0x434a2a],dirt:0x2b261a,sky:0x1e2a1c,fog:0x3a5232,fogN:12,fogF:52,hemi:[0xb0c8a0,0x1a2412,.72],sun:[0xd6e6a8,.62],rock:0x3a3e30,
    bossFog:0x1c2c18,bossSky:0x0e160c,bossGround:[0x232c16,0x2c341c,0x1c2412,0x343a20],acc:0x7aff40,part:'spores',amb:'swamp',
    pool:[['swZombie',26],['swFrog',18],['swWitch',11],['swSpider',16],['swLeech',12],['swRoot',10]],elites:['swExec','swShaman','swTroll'],special:'swHag',boss:'hydra',mobs:{basic:'swZombie',ranged:'swWitch',fast:'swFrog'}}),
  ashen:landDef({name:'Вулканічні землі',ground:[0x6a6460,0x76706a,0x5c5652,0x827a72],dirt:0x4e423a,sky:0x3a1c14,fog:0x6e5246,fogN:26,fogF:86,hemi:[0xfff0e2,0x3a2a24,.95],sun:[0xffe6c8,1.25],rock:0x2a2422,
    bossFog:0x4a2c22,bossSky:0x26100a,bossGround:[0x56504c,0x625a56,0x4a4442,0x6c645e],acc:0xff6020,part:'ash',amb:'lava',hpReg:.8,hpTxt:'Спека',
    pool:[['asDemon',26],['asBat',16],['asGolem',8],['asWarrior',18],['asWorm',12],['asPriest',12]],elites:['asKnight','asVPriest','asBeast'],special:'asSmith',boss:'ashlord',mobs:{basic:'asDemon',ranged:'asPriest',fast:'asBat'}}),
  crystal:landDef({name:'Кришталеві печери',ground:[0x2c283a,0x342e46,0x242032,0x3c3252],dirt:0x1e1a2a,sky:0x0c0a18,fog:0x261c44,fogN:18,fogF:62,hemi:[0xa498ff,0x101020,.7],sun:[0xb8a8ff,.62],rock:0x3a3450,
    bossFog:0x1a1236,bossSky:0x08061a,bossGround:[0x24203a,0x2c2644,0x1c1830,0x342c4c],acc:0xa060ff,part:'motes',amb:'cave',mpReg:1.2,
    pool:[['crSpider',16],['crBeetle',20],['crKnight',18],['crWraith',14],['crGolem',8],['crRaptor',14]],elites:['crGuard','crMage','crScorp'],special:'crQueen',boss:'archon',mobs:{basic:'crKnight',ranged:'crWraith',fast:'crBeetle'}}),
  sunken:landDef({name:'Затонула імперія',ground:[0x3c5a62,0x44646e,0x345058,0x4c6a6a],dirt:0x6a7a6c,sky:0x06202e,fog:0x0e4058,fogN:11,fogF:48,hemi:[0x88d4ff,0x0a2028,.8],sun:[0xa0e4ff,.72],rock:0x3a5058,
    bossFog:0x082e44,bossSky:0x031420,bossGround:[0x2c4a54,0x34545e,0x26424a,0x3c5a5c],acc:0x40e0ff,part:'bubbles',amb:'water',
    pool:[['snFish',22],['snHunter',14],['snCoral',7],['snJelly',13],['snCrab',14],['snDrowned',14],['snTentacle',9]],elites:['snRoyal','snLevi','snOracle'],special:'snCaptain',boss:'leviathan',mobs:{basic:'snFish',ranged:'snJelly',fast:'snHunter'}}),
  celestial:landDef({name:'Небесні руїни',ground:[0xcfc4ac,0xc2b8a0,0xd8ceb8,0xb8ac94],dirt:0xd8b870,sky:0xbcd8f4,fog:0xe2eef8,fogN:30,fogF:92,hemi:[0xfff0dc,0x6a5a40,.62],sun:[0xffe8b8,.82],rock:0xd4ccbc,
    bossFog:0x8a7aa0,bossSky:0x5a5080,bossGround:[0xc8c0ae,0xbab29e,0xd2cab6,0xb0a690],acc:0xffd060,part:'gold',amb:'wind',
    pool:[['clFallen',22],['clKnight',16],['clSpirit',14],['clArcher',16],['clStatue',8],['clRaptor',14]],elites:['clArchon','clSeraph','clExec'],special:'clSphinx',boss:'archangel',mobs:{basic:'clFallen',ranged:'clArcher',fast:'clRaptor'}}),
  dead:landDef({name:'Мертве королівство',ground:[0x2c2c2e,0x363638,0x242426,0x3c3836],dirt:0x2a2420,sky:0x1a0a0c,fog:0x2c1a1e,fogN:14,fogF:56,hemi:[0xc8a8b0,0x14080a,.6],sun:[0xff7070,.66],rock:0x3a3a3e,
    bossFog:0x2a0e12,bossSky:0x120406,bossGround:[0x242426,0x2c2a2c,0x1c1c1e,0x322e2e],acc:0xff3030,part:'ashdark',amb:'crypt',
    pool:[['dkSkel',20],['dkArcher',15],['dkNecro',8],['dkGhost',12],['dkRot',13],['dkHound',18],['dkMonk',8]],elites:['dkExec','dkHeadless','dkElder'],special:'dkWarden',boss:'deadking',mobs:{basic:'dkSkel',ranged:'dkArcher',fast:'dkHound'}}),
  time:landDef({name:'Пустка часу',ground:[0x2e2c42,0x383452,0x26243a,0x403c5a],dirt:0x4a4062,sky:0x0e0a22,fog:0x2a2448,fogN:18,fogF:64,hemi:[0xa8bcff,0x18102a,.7],sun:[0xccb4ff,.72],rock:0x4a4660,
    bossFog:0x1a1438,bossSky:0x080418,bossGround:[0x26243a,0x302c48,0x201e32,0x38344e],acc:0x60c0ff,part:'rewind',amb:'void',
    pool:[['tmWraith',14],['tmKnight',18],['tmSplit',16],['tmRaptor',16],['tmSpider',16],['tmFrozen',10]],elites:['tmExec','tmGuard','tmPara'],special:'tmClock',boss:'keeper',mobs:{basic:'tmKnight',ranged:'tmWraith',fast:'tmRaptor'}}),
  blood:landDef({name:'Кривава цитадель',ground:[0x3c1c1e,0x4a2226,0x301618,0x52262a],dirt:0x6a1018,sky:0x1a0406,fog:0x3a0a10,fogN:14,fogF:56,hemi:[0xffa8a8,0x200406,.6],sun:[0xff4a4a,.72],rock:0x4a2a2c,
    bossFog:0x2a0408,bossSky:0x120203,bossGround:[0x321618,0x3c1c20,0x281214,0x442024],acc:0xff2040,part:'blood',amb:'crypt',hpReg:.85,hpTxt:'Прокляття крові',
    pool:[['blWarrior',22],['blBat',16],['blWraith',12],['blServant',18],['blNoble',12],['blSpider',14]],elites:['blKnight','blExec','blWitch'],special:'blBride',boss:'valdek',mobs:{basic:'blWarrior',ranged:'blNoble',fast:'blServant'}}),
  voidb:landDef({name:'Порожнеча',ground:[0x1a1622,0x221c2c,0x14101a,0x282034],dirt:0x2e2444,sky:0x05030a,fog:0x160e24,fogN:16,fogF:58,hemi:[0xb898ff,0x08040e,.66],sun:[0xa888ff,.6],rock:0x241c32,
    bossFog:0x10081c,bossSky:0x030206,bossGround:[0x16121e,0x1c1626,0x100c16,0x221a2c],acc:0xb050ff,part:'voidm',amb:'void',mpReg:.8,mpTxt:'Порожнеча',
    pool:[['vdBeing',16],['vdShadow',10],['vdKnight',16],['vdTentacle',10],['vdTwisted',14],['vdEater',12]],elites:['vdKnightE','vdSoul','vdWatcher'],special:'vdHerald',boss:'sleeper',mobs:{basic:'vdShadow',ranged:'vdEater',fast:'vdBeing'}}),
  heart:landDef({name:'Серце Землі',ground:[0x201816,0x281e1a,0x1a1210,0x2e201c],dirt:0x2a1410,sky:0x050202,fog:0x1c0e0b,fogN:11,fogF:46,hemi:[0xc88878,0x0a0404,.5],sun:[0xff5a3a,.5],rock:0x2a2220,
    bossFog:0x140806,bossSky:0x030101,bossGround:[0x1a1412,0x221a16,0x140e0c,0x281c18],acc:0xff2a10,part:'dust',amb:'heart',hpReg:.6,mpReg:.8,hpTxt:'Серце Землі',mpTxt:'Серце Землі',
    pool:[['htFaceless',20],['htMartyr',14],['htParasite',14],['htEater',10],['htWatcher',12],['htGuard',8]],elites:['htExec','htPrime','htMemory'],special:'htMemory',boss:'firstgod',mobs:{basic:'htFaceless',ranged:'htWatcher',fast:'htParasite'}})
});
NEW_LANDS.concat(['heart']).forEach(k=>Object.defineProperty(BIOMES[k],'elite',{get(){return pick(this.elites)},configurable:true}));

/* ---------- music & weather for the new lands ---------- */
Object.assign(THEMES,{
  swamp:{bpm:88,root:50,scale:[0,1,3,5,6,8,10],prog:[0,5,1,4],drums:1,arp:4,lead:.5},
  ashen:{bpm:118,root:45,scale:[0,1,4,5,7,8,10],prog:[0,1,6,5],drums:3,arp:1,lead:.8,brass:1},
  crystal:{bpm:100,root:57,scale:[0,2,4,6,7,9,11],prog:[0,4,5,3],drums:1,bell:1,arp:4,lead:.5},
  sunken:{bpm:90,root:48,scale:[0,2,3,5,7,9,10],prog:[0,6,5,3],drums:1,bell:1,arp:3,lead:.45,choir:1},
  celestial:{bpm:96,root:55,scale:[0,2,4,5,7,9,11],prog:[0,4,5,3],drums:1,bell:1,arp:2,lead:.6,choir:1},
  dead:{bpm:90,root:46,scale:[0,1,3,5,7,8,11],prog:[0,5,6,4],drums:2,arp:1,lead:.6,choir:1},
  time:{bpm:110,root:52,scale:[0,2,3,6,7,9,10],prog:[0,3,6,2],drums:1,bell:1,arp:4,lead:.55},
  blood:{bpm:104,root:47,scale:[0,1,3,5,7,8,11],prog:[0,6,4,5],drums:2,arp:2,lead:.7,brass:1},
  voidb:{bpm:72,root:43,scale:[0,1,3,6,7,8,10],prog:[0,1,6,0],drums:0,arp:1,lead:.4,choir:1},
  heart:{bpm:62,root:38,scale:[0,1,3,5,6,8,10],prog:[0,1,0,6],drums:3,arp:1,lead:.35,choir:1}
});
{const _rw=rollWeather;rollWeather=function(b,k){if(k!=='corridor'&&k!=='start'&&b==='swamp')return Math.random()<.4?'rain':'none';return _rw(b,k)}}
const AMBX={swamp:[.1,320,1.2],lava:[.16,150,.7],cave:[.05,900,3],water:[.14,260,.5],crypt:[.07,500,2],void:[.08,120,3],heart:[.12,70,1.5]};
function setAmbX(k){const m=AMBX[k];if(!m||typeof AMB==='undefined'||!AMB.g)return;AMB.vol=m[0];AMB.f.frequency.value=m[1];AMB.f.Q.value=m[2];applyVolumes()}

/* ---------- ground textures ---------- */
const speck=(g,n,a,b,s0=1,s1=3)=>{for(let i=0;i<n;i++){const v=a+Math.random()*(b-a)|0;g.fillStyle=`rgb(${v},${v},${v})`;const s=rnd(s0,s1);g.fillRect(Math.random()*256,Math.random()*256,s,s)}};
const blobs=(g,n,col,r0,r1)=>{g.fillStyle=col;for(let i=0;i<n;i++){g.beginPath();g.arc(Math.random()*256,Math.random()*256,rnd(r0,r1),0,TAU);g.fill()}};
function tiles(g,cw,ch,gap,v0,v1,off,grout='#6a6a6a'){g.fillStyle=grout;g.fillRect(0,0,256,256);
  for(let y=0;y<256;y+=ch)for(let x=-cw;x<256+cw;x+=cw){const ox=off&&((y/ch)&1)?cw/2:0,v=v0+Math.random()*(v1-v0)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x+ox+gap/2,y+gap/2,cw-gap,ch-gap)}}
function cracks(g,n,col,w=1.5){g.strokeStyle=col;g.lineWidth=w;for(let i=0;i<n;i++){let x=Math.random()*256,y=Math.random()*256;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=rnd(-18,18);y+=rnd(-18,18);g.lineTo(x,y)}g.stroke()}}
const GROUND_TEX={
  swamp(g){speck(g,3500,165,240);blobs(g,70,'rgba(30,40,15,.32)',4,14);blobs(g,30,'rgba(255,255,255,.18)',3,8);g.strokeStyle='rgba(40,60,20,.3)';g.lineWidth=2;for(let i=0;i<40;i++){g.beginPath();const x=Math.random()*256,y=Math.random()*256;g.moveTo(x,y);g.quadraticCurveTo(x+rnd(-20,20),y+rnd(-20,20),x+rnd(-30,30),y+rnd(-30,30));g.stroke()}},
  ashen(g){g.fillStyle='#9a9a9a';g.fillRect(0,0,256,256);speck(g,3000,120,210);cracks(g,40,'rgba(20,10,10,.6)',2);blobs(g,40,'rgba(40,30,30,.3)',5,16)},
  crystal(g){speck(g,3000,170,245);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;for(let i=0;i<70;i++){const x=Math.random()*256,y=Math.random()*256,a=rnd(0,TAU),l=rnd(6,22);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}blobs(g,30,'rgba(60,50,80,.25)',4,12)},
  sunken(g){speck(g,3000,180,245);g.strokeStyle='rgba(120,120,120,.22)';g.lineWidth=2;for(let y=0;y<256;y+=10){g.beginPath();for(let x=0;x<=256;x+=8)g.lineTo(x,y+Math.sin(x*.06+y)*3);g.stroke()}
    for(let i=0;i<6;i++){const x=Math.random()*200,y=Math.random()*200;g.fillStyle='rgba(90,90,90,.35)';g.fillRect(x,y,rnd(20,50),rnd(14,30))}},
  celestial(g){tiles(g,64,64,2,220,250,false,'#b8b0a8');g.strokeStyle='rgba(120,110,100,.3)';g.lineWidth=1;for(let i=0;i<18;i++){g.beginPath();let x=Math.random()*256,y=Math.random()*256;g.moveTo(x,y);for(let k=0;k<5;k++){x+=rnd(-25,25);y+=rnd(-25,25);g.lineTo(x,y)}g.stroke()}
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;for(let x=0;x<256;x+=64)for(let y=0;y<256;y+=64){g.beginPath();g.arc(x+32,y+32,10,0,TAU);g.stroke()}},
  dead(g){g.fillStyle='#9a9a9a';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=16)for(let x=0;x<276;x+=18){const v=175+Math.random()*60|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.ellipse(x+((y/16)&1?9:0),y+8,8,6.5,rnd(-.3,.3),0,TAU);g.fill()}speck(g,800,90,170)},
  time(g){tiles(g,64,64,2,190,235,false);g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1.5;for(let x=0;x<256;x+=128)for(let y=0;y<256;y+=128){g.beginPath();g.arc(x+64,y+64,40,0,TAU);g.stroke();for(let k=0;k<12;k++){const a=k/12*TAU;g.beginPath();g.moveTo(x+64+Math.cos(a)*34,y+64+Math.sin(a)*34);g.lineTo(x+64+Math.cos(a)*40,y+64+Math.sin(a)*40);g.stroke()}}},
  blood(g){tiles(g,64,32,3,170,230,true);blobs(g,24,'rgba(60,0,0,.25)',3,10);speck(g,900,140,220)},
  voidb(g){speck(g,3500,150,235);g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1;for(let i=0;i<16;i++){g.beginPath();const y0=Math.random()*256;for(let x=0;x<=256;x+=8)g.lineTo(x,y0+Math.sin(x*.05+i)*10);g.stroke()}},
  heart(g){speck(g,3000,140,230);g.strokeStyle='rgba(60,20,15,.45)';for(let i=0;i<26;i++){let x=Math.random()*256,y=Math.random()*256,a=rnd(0,TAU);g.lineWidth=rnd(1,3);g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){a+=rnd(-.6,.6);x+=Math.cos(a)*9;y+=Math.sin(a)*9;g.lineTo(x,y)}g.stroke()}}
};
{const _dt=detailTex;detailTex=function(k){const p=GROUND_TEX[k];if(!p)return _dt(k);const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);p(g);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(10,7);t.anisotropy=4;return t}}

/* ---------- shared canvas textures ---------- */
const CTX={};
function canvasTex(key,n,paint,rep){if(CTX[key])return CTX[key];const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');paint(g,n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep,rep);CACHED.add(t);return CTX[key]=t}
const crackTex=()=>canvasTex('crack',256,(g,n)=>{g.clearRect(0,0,n,n);g.shadowColor='#fff';g.shadowBlur=8;g.strokeStyle='#fff';
  for(let i=0;i<6;i++){let x=n/2,y=n/2,a=i/6*TAU+rnd(-.3,.3);g.lineWidth=rnd(2,4);g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){a+=rnd(-.5,.5);x+=Math.cos(a)*14;y+=Math.sin(a)*14;g.lineTo(x,y);if(Math.random()<.3){g.moveTo(x,y);g.lineTo(x+rnd(-14,14),y+rnd(-14,14));g.moveTo(x,y)}}g.stroke()}});
const lavaTex=()=>canvasTex('lava',256,(g,n)=>{g.fillStyle='#7a1806';g.fillRect(0,0,n,n);for(let i=0;i<220;i++){const x=Math.random()*n,y=Math.random()*n,r=rnd(4,20);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,230,120,.9)');gr.addColorStop(.5,'rgba(255,120,20,.5)');gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
  g.strokeStyle='rgba(30,6,2,.75)';g.lineWidth=3;for(let i=0;i<26;i++){let x=Math.random()*n,y=Math.random()*n;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=rnd(-20,20);y+=rnd(-20,20);g.lineTo(x,y)}g.stroke()}},2);
const causticTex=()=>canvasTex('caus',256,(g,n)=>{g.fillStyle='#000';g.fillRect(0,0,n,n);g.strokeStyle='rgba(255,255,255,.55)';g.shadowColor='#fff';g.shadowBlur=6;
  for(let i=0;i<46;i++){g.lineWidth=rnd(1,3);g.beginPath();let x=Math.random()*n,y=Math.random()*n;g.moveTo(x,y);for(let k=0;k<4;k++){const cx=x+rnd(-40,40),cy=y+rnd(-40,40);x+=rnd(-50,50);y+=rnd(-50,50);g.quadraticCurveTo(cx,cy,x,y)}g.stroke()}},3);
const runeTex=()=>canvasTex('rune',256,(g,n)=>{g.clearRect(0,0,n,n);g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=6;g.lineWidth=4;g.beginPath();g.arc(128,128,118,0,TAU);g.stroke();g.lineWidth=2;g.beginPath();g.arc(128,128,96,0,TAU);g.stroke();
  for(let k=0;k<16;k++){const a=k/16*TAU,x=128+Math.cos(a)*107,y=128+Math.sin(a)*107;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(-5,-6);g.lineTo(5,0);g.lineTo(-5,6);if(k%2){g.moveTo(0,-7);g.lineTo(0,7)}g.stroke();g.restore()}
  g.beginPath();for(let k=0;k<=5;k++){const a=k*2/5*TAU-Math.PI/2;g.lineTo(128+Math.cos(a)*88,128+Math.sin(a)*88)}g.stroke()});
const clockTex=()=>canvasTex('clock',256,(g,n)=>{g.fillStyle='#e8dcc0';g.beginPath();g.arc(128,128,124,0,TAU);g.fill();g.strokeStyle='#3a2a10';g.lineWidth=6;g.stroke();g.fillStyle='#2a1a08';g.font='bold 26px serif';g.textAlign='center';g.textBaseline='middle';
  ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((s,k)=>{const a=k/12*TAU-Math.PI/2;g.fillText(s,128+Math.cos(a)*96,128+Math.sin(a)*96)});g.strokeStyle='rgba(40,30,20,.6)';g.lineWidth=2;cracks(g,4,'rgba(40,30,20,.7)',2)});
const glyphTex=()=>canvasTex('glyph',128,(g,n)=>{g.fillStyle='#111';g.fillRect(0,0,n,n);g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=4;g.lineWidth=3;for(let r=0;r<5;r++)for(let c=0;c<2;c++){const x=26+c*64,y=14+r*25;g.beginPath();g.moveTo(x-8,y);g.lineTo(x+8,y);g.moveTo(x,y-8);g.lineTo(x+rnd(-8,8),y+8);if(Math.random()<.5){g.moveTo(x-8,y+6);g.lineTo(x-2,y-6)}g.stroke()}});
const portraitTex=i=>canvasTex('port'+i,128,(g,n)=>{g.fillStyle=['#2a0a0e','#140a1a','#1a1010'][i];g.fillRect(0,0,n,n);g.fillStyle='#0a0a0a';g.beginPath();g.ellipse(64,58,30,40,0,0,TAU);g.fill();
  g.fillStyle='#d8ccc4';g.beginPath();g.ellipse(64,62,19,25,0,0,TAU);g.fill();g.fillStyle='#ff2020';g.fillRect(55,57,6,3);g.fillRect(67,57,6,3);g.fillStyle='#200';g.fillRect(58,75,12,2);
  g.fillStyle='#1a1a1a';g.beginPath();g.moveTo(34,128);g.quadraticCurveTo(64,84,94,128);g.fill();g.fillStyle='#8a0010';g.fillRect(60,96,8,10)});

/* ---------- prop toolkit ---------- */
const LM=(k,c,o={})=>stdMat('L'+k,c,o);
const PM=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,s)=>at(MS(g,m),x,y,z,rx,ry,rz,s);
function glowMat(k,c,ei=1.6,op){return brMat('gl'+k,()=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:ei,roughness:.35,transparent:op!=null,opacity:op??1}))}
function addMat(k,c,op=.6){return brMat('ad'+k,()=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}))}
function decal(x,z,size,tex,col,op,rot){const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:tex,color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.rotation.z=rot??rnd(0,TAU);m.position.set(x,gY(x,z)+.07,z);m.renderOrder=2;world.add(m);return m}
function twistedTree(s,col,moss,ember){const g=new THREE.Group(),bm=barkMat('tw'+col,col,1,3);
  const tr=[[0,0,0],[rnd(-.3,.3),1.1,rnd(-.3,.3)],[rnd(-.6,.6),2.2,rnd(-.5,.5)],[rnd(-.9,.9),3.1,rnd(-.7,.7)]];g.add(MS(curveGeo(tr,.38,.08,14,8),bm));
  for(let i=0;i<5;i++){const p=tr[1+(i%3)],a=rnd(0,TAU),L=rnd(1,1.9);const br=[p,[p[0]+Math.cos(a)*L*.5,p[1]+rnd(.1,.5),p[2]+Math.sin(a)*L*.5],[p[0]+Math.cos(a)*L,p[1]+rnd(-.3,.7),p[2]+Math.sin(a)*L]];
    g.add(MS(curveGeo(br,.12,.02,8,5),bm));if(ember)g.add(PM(sph(.06,6),glowMat('emb',0xff6010,2),br[2][0],br[2][1],br[2][2]));
    if(moss)for(let k=0;k<3;k++){const q=br[1+(k%2)],h=rnd(.5,1.2);g.add(PM(box(.03,h,.14),LM('moss'+moss,moss,{r:1}),q[0]+rnd(-.1,.1),q[1]-h/2,q[2],0,rnd(0,3)))}}
  for(let i=0;i<4;i++){const a=i/4*TAU+rnd(-.3,.3);g.add(MS(curveGeo([[0,.5,0],[Math.cos(a)*.6,.25,Math.sin(a)*.6],[Math.cos(a)*1.15,-.05,Math.sin(a)*1.15]],.15,.04,6,5),bm))}
  g.scale.setScalar(s);g.userData.sway=1;return g}
function crystalCluster(s,col,n=6,op=.85){const g=new THREE.Group(),m=brMat('cc'+col,()=>new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.55,roughness:.08,metalness:.2,transparent:true,opacity:op,envMap:ENVTEX,envMapIntensity:1.2}));
  for(let i=0;i<n;i++){const h=rnd(.8,2.4)*(i?1:1.5),r=rnd(.14,.3)*(i?1:1.4),c=new THREE.Group();c.add(PM(cyl(r,r*1.1,h,6),m,0,h/2,0),PM(cone(r,r*1.8,6),m,0,h+r*.9,0));
    c.rotation.set(rnd(-.5,.5)*(i?1:.3),rnd(0,3),rnd(-.5,.5)*(i?1:.3));c.position.set(rnd(-.4,.4)*(i?1:0),0,rnd(-.4,.4)*(i?1:0));g.add(c)}
  g.add(PM(dod(.45),LM('ccr',0x2a2438,{flat:1}),0,.1,0,0,0,0,[1.2,.5,1.2]));g.scale.setScalar(s);g.userData.cmat=m;return g}
function ruinColumn(h,col,cap,broken){const g=new THREE.Group(),m=LM('col'+col,col,{r:.55}),cm=cap?LM('cap'+cap,cap,{r:.3,m:.8,env:.8}):m;
  const pts=[[.42,0],[.42,.18],[.32,.26],[.3,h*.5],[.28,h-.3],[.36,h-.2],[.36,h]];g.add(MS(lathe('rc'+h.toFixed(1),pts.map(p=>[p[0],p[1]]),16),m));
  g.add(PM(box(.95,.22,.95),m,0,.11,0));if(!broken)g.add(PM(box(.9,.2,.9),cm,0,h+.1,0));else{g.add(PM(dod(.3),m,rnd(-.8,.8),.2,rnd(-.8,.8)))}
  for(let k=0;k<8;k++){const a=k/8*TAU;g.add(PM(box(.04,h*.8,.06),LM('cold'+col,new THREE.Color(col).multiplyScalar(.8).getHex()),Math.cos(a)*.3,h*.48,Math.sin(a)*.3,0,-a))}return g}
function stoneStatue(col,opt={}){const g=humanoid({w:1.15,skin:col,top:col,pants:col,boots:col,belt:col,collar:col,noFace:opt.noFace,face:!opt.noFace,hair:opt.noFace?null:col,eye:opt.eye||col,eyeE:opt.eye?1.5:0});
  g.traverse(c=>{if(c.isMesh&&!(opt.eye&&c.material.emissive&&c.material.emissive.getHex()))c.material=LM('stat'+col,col,{r:.9,flat:1})});
  const u=g.userData;u.armR.rotation.x=-2.6;u.armL.rotation.x=-.2;u.armL.rotation.z=.3;
  if(opt.weapon==='trident'){const t=new THREE.Group();t.add(PM(cyl(.04,.04,2.4,6),LM('stat'+col,col),0,.4,0));for(let k=-1;k<=1;k++)t.add(PM(cone(.05,.35,5),LM('stat'+col,col),k*.14,1.75,0));t.position.set(0,-.31,0);u.elbowR.add(t)}
  if(opt.weapon==='sword'){u.elbowR.add(PM(box(.08,1.6,.03),LM('stat'+col,col),0,.5,0))}
  if(opt.wings){[-1,1].forEach(s=>{const w=PM(new THREE.PlaneGeometry(1.6,1.2),brMat('swing'+col,()=>new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide,roughness:.9})),s*.8,1.55,-.25,0,s*.5,s*.25);g.add(w)})}
  if(opt.hood){g.add(PM(cone(.5,1.7,10,1,true),LM('stat'+col,col),0,.95,0));u.head.add(PM(sph(.27,10),LM('stat'+col,col),0,.05,-.04))}
  const ped=new THREE.Group();ped.add(PM(box(1.3,.7,1.3),LM('ped'+col,new THREE.Color(col).multiplyScalar(.75).getHex(),{flat:1}),0,.35,0));g.position.y=.7;ped.add(g);ped.scale.setScalar(opt.s||1.5);return ped}
function arch(w,h,col,pointed){const sh=new THREE.Shape();sh.moveTo(-w/2-.4,0);sh.lineTo(-w/2-.4,h+(pointed?w*.7:w*.5)+.4);sh.lineTo(w/2+.4,h+(pointed?w*.7:w*.5)+.4);sh.lineTo(w/2+.4,0);sh.lineTo(w/2,0);sh.lineTo(w/2,h);
  if(pointed){sh.quadraticCurveTo(w/2,h+w*.45,0,h+w*.7);sh.quadraticCurveTo(-w/2,h+w*.45,-w/2,h)}else sh.absarc(0,h,w/2,0,Math.PI,false);sh.lineTo(-w/2,0);sh.lineTo(-w/2-.4,0);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:.55,bevelEnabled:false});geo.translate(0,0,-.27);return MS(geo,LM('arch'+col,col,{r:.85,flat:1}))}
function floatBob(o,amp=.35,spd=1){const y0=o.position.y,ph=rnd(0,9);A.env.push((dt,t)=>{o.position.y=y0+Math.sin(t*spd+ph)*amp;o.rotation.y+=dt*.15*spd})}
function lightAt(x,y,z,col,int,dist){const l=new THREE.PointLight(col,int,dist,1.6);l.position.set(x,y,z);world.add(l);return l}
function waterDisc(x,z,r,matKey,col,op=.86){let h=0;for(let k=0;k<8;k++){const a=k/8*TAU;h+=gY(x+Math.cos(a)*r*.8,z+Math.sin(a)*r*.8)}h=h/8+.05;
  const m=new THREE.Mesh(new THREE.CircleGeometry(r,40),brMat('wat'+matKey,()=>new THREE.MeshStandardMaterial({color:col,roughness:.08,metalness:.55,transparent:true,opacity:op,envMap:ENVTEX,envMapIntensity:.7})));
  m.rotation.x=-Math.PI/2;m.position.set(x,h,z);m.receiveShadow=true;world.add(m);A.water.push({x,z,r,h});return m}

/* ---------- swamp ---------- */
function swMush(s){const g=new THREE.Group(),st=LM('msst',0xb8b090,{r:.8});const lean=rnd(-.25,.25);
  g.add(MS(curveGeo([[0,0,0],[lean*.5,.9,0],[lean,1.8,0]],.22,.15,8,8),st));const cap=PM(sph(1,16),LM('mscap',0x5a2a5a,{r:.6}),lean,1.85,0,0,0,0,[1,.42,1]);g.add(cap);
  g.add(PM(cone(.95,.3,16),LM('msgill',0xc8b8a0),lean,1.72,0,Math.PI));for(let i=0;i<9;i++){const a=rnd(0,TAU),r=rnd(.2,.8);g.add(PM(sph(rnd(.06,.12),6),glowMat('msp',0x9aff5a,1.3),lean+Math.cos(a)*r,1.85+Math.sqrt(Math.max(0,1-r*r))*.4,Math.sin(a)*r))}
  g.scale.setScalar(s);return g}
function swHut(){const g=new THREE.Group(),wd=barkMat('hut',0x4a3a28,2,2);for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])g.add(PM(cyl(.09,.11,1.4,6),wd,x*1.1,.7,z*1.1));
  g.add(PM(box(2.6,.15,2.6),wd,0,1.45,0),PM(box(2.2,1.5,2.2),wd,0,2.25,0),PM(cone(1.95,1.5,4),LM('thatch',0x3a3020,{r:1}),0,3.7,0,0,Math.PI/4));
  g.add(PM(box(.6,1,.05),LM('dark',0x0a0806),0,2.05,1.11),PM(box(.4,.35,.05),glowMat('hutw',0x9aff40,1.2),.7,2.5,1.11));
  for(let i=0;i<3;i++){const sk=PM(sph(.12,8),LM('bone',0xe0d6c0),-.9+i*.3,1.1,1.32);g.add(sk,PM(cyl(.005,.005,.4,3),LM('dark',0x0a0806),-.9+i*.3,1.3,1.32))}
  const caul=new THREE.Group();caul.add(PM(sph(.45,12),LM('iron',0x1a1a1a,{m:.6,r:.5}),0,.4,0,0,0,0,[1,.8,1]),PM(cyl(.38,.38,.05,14),glowMat('brew',0x60ff20,1.4),0,.68,0));caul.position.set(1.9,0,.6);g.add(caul);
  g.userData.brew=caul;return g}
function swGrave(){const g=new THREE.Group(),m=LM('grv',0x5a5e52,{flat:1,r:.95});if(Math.random()<.5){g.add(PM(box(.7,1.1,.18),m,0,.45,0),PM(cyl(.35,.35,.18,12,1,false,0,Math.PI),m,0,1,0,Math.PI/2))}else g.add(PM(box(.16,1.3,.16),m,0,.55,0),PM(box(.7,.16,.16),m,0,.9,0));
  g.add(PM(box(.5,.04,.3),LM('moss'+0x3a5a20,0x3a5a20,{r:1}),0,.9,.05));g.rotation.set(rnd(-.25,.25),0,rnd(-.25,.25));return g}
function swPlant(){const g=new THREE.Group();for(let i=0;i<3;i++){const h=rnd(.5,1.1),a=rnd(0,TAU);g.add(MS(curveGeo([[0,0,0],[Math.cos(a)*.15,h*.6,Math.sin(a)*.15],[Math.cos(a)*.25,h,Math.sin(a)*.25]],.035,.02,6,4),LM('stalk',0x2a4a1a)));g.add(PM(sph(.11,8),glowMat('bulb',pick([0xb040ff,0x80ff30]),1.4),Math.cos(a)*.25,h,Math.sin(a)*.25))}return g}
function rootArc(col,s=1){const g=new THREE.Group(),bm=barkMat('rt'+col,col,1,2);for(let i=0;i<3;i++){const a=rnd(0,TAU),L=rnd(1.2,2.4);g.add(MS(curveGeo([[0,-.2,0],[Math.cos(a)*L*.3,rnd(.5,1),Math.sin(a)*L*.3],[Math.cos(a)*L,-.2,Math.sin(a)*L]],.16,.07,10,6),bm))}g.scale.setScalar(s);return g}
function swBridge(len){const g=new THREE.Group(),wd=barkMat('brd',0x5a4630,1,1);for(let i=0;i<len;i++)if(Math.random()>.15)g.add(PM(box(.4,.08,1.6),wd,i*.5-len*.25,.25+Math.sin(i/len*Math.PI)*.25,0,0,0,rnd(-.06,.06)));
  [-.75,.75].forEach(z=>{g.add(PM(box(len*.5,.06,.06),wd,0,.75,z))});return g}

/* ---------- ashen ---------- */
function asRock(s){const g=new THREE.Group();g.add(PM(dod(.9),LM('obs',0x1a1414,{flat:1,r:.7}),0,.4,0,rnd(0,3),rnd(0,3),0,[rnd(.9,1.4),rnd(.7,1.2),rnd(.9,1.3)]));
  for(let i=0;i<3;i++)g.add(PM(oct(rnd(.12,.22)),glowMat('magma',0xff5a10,1.8),rnd(-.5,.5),rnd(.3,.8),rnd(-.5,.5)));g.scale.setScalar(s);return g}
function asSpire(s){const g=new THREE.Group(),m=LM('obsg',0x120e10,{r:.18,m:.4,env:.6});g.add(PM(cone(.6,rnd(3,5),5),m,0,2,0,rnd(-.12,.12),rnd(0,3),rnd(-.12,.12)));
  for(let i=0;i<3;i++){const h=rnd(1,2);g.add(PM(cone(.25,h,5),m,rnd(-.8,.8),h/2,rnd(-.8,.8),rnd(-.3,.3),0,rnd(-.3,.3)))}g.add(PM(oct(.2),glowMat('magma',0xff5a10,1.8),0,.2,.5));g.scale.setScalar(s);return g}
function asWall(){const g=new THREE.Group(),m=LM('fort',0x3a3230,{flat:1,r:.9});let x=-2;for(let i=0;i<5;i++){const h=rnd(1,2.6);if(Math.random()<.2){x+=.9;continue}g.add(PM(box(.9,h,.8),m,x,h/2,0,0,0,rnd(-.04,.04)));if(h>2)g.add(PM(box(.4,.4,.8),m,x-.2,h+.2,0));x+=.92}
  g.add(PM(new THREE.PlaneGeometry(.7,1.2),brMat('banner',()=>new THREE.MeshStandardMaterial({color:0x5a0a06,side:THREE.DoubleSide,roughness:1})),0,1.6,.42));return g}
function lavaPool(x,z,r){const tex=lavaTex();const m=new THREE.Mesh(new THREE.CircleGeometry(r,36),brMat('lavam',()=>new THREE.MeshStandardMaterial({color:0x5a1004,map:tex,emissive:0xff4a10,emissiveMap:tex,emissiveIntensity:1.5,roughness:.6})));
  m.rotation.x=-Math.PI/2;let h=0;for(let k=0;k<6;k++){const a=k/6*TAU;h+=gY(x+Math.cos(a)*r*.7,z+Math.sin(a)*r*.7)}m.position.set(x,h/6+.06,z);world.add(m);
  for(let k=0;k<Math.round(r*4);k++){const a=k/(r*4)*TAU;const rk=PM(dod(rnd(.25,.45)),LM('obs',0x1a1414,{flat:1}),x+Math.cos(a)*r,gY(x+Math.cos(a)*r,z+Math.sin(a)*r)+.05,z+Math.sin(a)*r,rnd(0,3),rnd(0,3),0);world.add(noShadow(rk))}
  A.lava.push({x,z,r});return m}

/* ---------- crystal ---------- */
function crTree(){const g=new THREE.Group(),bm=LM('crtr',0x1e1a28,{flat:1});g.add(MS(curveGeo([[0,0,0],[.2,1.2,0],[-.1,2.4,.1]],.25,.1,10,6),bm));
  for(let i=0;i<10;i++){const a=rnd(0,TAU),r=rnd(.3,1),h=rnd(2,3.2);const c=PM(oct(rnd(.15,.32)),brMat('crleaf',()=>new THREE.MeshStandardMaterial({color:0x60e0ff,emissive:0x2090ff,emissiveIntensity:.8,roughness:.1,transparent:true,opacity:.85})),Math.cos(a)*r,h,Math.sin(a)*r);c.scale.y=1.8;g.add(c)}return g}
function crStalag(s){const g=new THREE.Group(),m=LM('stal',0x4a4258,{flat:1});g.add(PM(cone(.4,rnd(1.6,3),7),m,0,1.1,0));g.add(PM(cone(.18,1,6),m,.45,.5,.1));g.scale.setScalar(s);return g}
function crMine(){const g=new THREE.Group(),wd=barkMat('mine',0x5a4632,1,2);g.add(PM(box(.22,2.6,.22),wd,-1.1,1.3,0),PM(box(.22,2.6,.22),wd,1.1,1.3,0),PM(box(2.6,.22,.24),wd,0,2.6,0));
  const lan=new THREE.Group();lan.add(PM(cyl(.1,.12,.25,6),LM('iron',0x1a1a1a,{m:.6,r:.5})),PM(sph(.08,6),glowMat('lant',0xffb050,2)));lan.position.set(.6,2.3,.15);g.add(lan);
  for(let i=-3;i<=3;i++)g.add(PM(box(.15,.06,1),wd,0,.03,i*.6+.3));[-.35,.35].forEach(x=>g.add(PM(box(.05,.06,4.2),LM('rail',0x3a3a40,{m:.8,r:.4}),x,.08,.3)));
  const cart=new THREE.Group();cart.add(PM(box(.8,.5,1),LM('iron',0x1a1a1a,{m:.6,r:.5}),0,.45,0));for(let i=0;i<4;i++)cart.add(PM(oct(.14),glowMat('ore',0xa060ff,1.2),rnd(-.25,.25),.75,rnd(-.3,.3)));cart.position.set(0,0,1.6);g.add(cart);return g}

/* ---------- sunken ---------- */
function snStatue(){return stoneStatue(0x6a8a86,{weapon:'trident',s:1.6})}
function snShip(){const g=new THREE.Group(),wd=barkMat('ship',0x3a3026,3,1);const hull=PM(sph(1,18,),wd,0,.3,0,0,0,0,[1.1,.9,3.2]);hull.geometry=new THREE.SphereGeometry(1,18,10,0,TAU,Math.PI/2,Math.PI/2);g.add(hull);
  for(let i=-2;i<=2;i++)g.add(PM(tor(1.05,.06,Math.PI,5,12),wd,0,.3,i*1.1,0,0,Math.PI));g.add(PM(cyl(.1,.12,4,8),wd,0,1.8,.4,.5,0,.3));
  g.add(PM(new THREE.PlaneGeometry(1.4,1.6),brMat('sail',()=>new THREE.MeshStandardMaterial({color:0x8a8070,side:THREE.DoubleSide,roughness:1,transparent:true,opacity:.85})),.5,2.4,.6,.5,.4,.3));
  g.rotation.z=.35;g.position.y=-.2;const w=new THREE.Group();w.add(g);return w}
function snCoral(col,s=1){const g=new THREE.Group(),m=LM('coral'+col,col,{r:.75,e:new THREE.Color(col).multiplyScalar(.12).getHex()});
  const branch=(x,y,z,a,b,len,r,d)=>{const ex=x+Math.sin(a)*Math.cos(b)*len,ey=y+Math.cos(a)*len,ez=z+Math.sin(a)*Math.sin(b)*len;g.add(MS(curveGeo([[x,y,z],[(x+ex)/2+rnd(-.1,.1),(y+ey)/2,(z+ez)/2],[ex,ey,ez]],r,r*.6,5,6),m));
    if(d>0)for(let k=0;k<2;k++)branch(ex,ey,ez,a+rnd(.2,.6)*(k?1:-1),b+rnd(-1,1),len*.72,r*.65,d-1);else g.add(PM(sph(r*1.3,6),m,ex,ey,ez))};
  for(let i=0;i<3;i++)branch(0,0,0,rnd(-.3,.3),rnd(0,TAU),rnd(.6,.9),.09,2);g.scale.setScalar(s);return g}
function snShell(){const g=new THREE.Group(),m=LM('shell',0xe8c8b0,{r:.4});for(let i=0;i<9;i++){const a=(i-4)*.17;g.add(PM(cone(.16,1.4,5),m,Math.sin(a)*.6,.25,-Math.cos(a)*.05,Math.PI/2-.25,0,a))}
  g.add(PM(sph(.6,14),LM('shellin',0xffe0e8,{r:.2,m:.3}),0,.1,.35,0,0,0,[1,.3,.7]),PM(sph(.16,10),glowMat('pearl',0xf0f8ff,1.2),0,.25,.4));return g}
function snKelp(){const g=new THREE.Group(),m=brMat('kelp',()=>new THREE.MeshStandardMaterial({color:0x2a6a3a,roughness:.9,side:THREE.DoubleSide}));for(let i=0;i<4;i++){const h=rnd(1.5,3.2),pts=[];for(let k=0;k<=5;k++)pts.push([Math.sin(k*.9+i)*.15,k/5*h,Math.cos(k*.7+i)*.1]);g.add(MS(curveGeo(pts.map(p=>p),.05,.02,10,4),m));
  for(let k=1;k<5;k++)g.add(PM(new THREE.PlaneGeometry(.18,.35),m,pts[k][0]+.1,pts[k][1],pts[k][2],0,rnd(0,3),.5))}g.userData.sway=1;return g}

/* ---------- celestial ---------- */
function clTemple(){const g=new THREE.Group(),m=LM('marb',0xf0ece2,{r:.45}),gd=LM('gold',0xffc850,{m:.85,r:.3,env:.9});g.add(PM(box(4.2,.3,3.2),m,0,.15,0),PM(box(3.8,.3,2.8),m,0,.45,0));
  for(const [x,z] of [[-1.6,-1.1],[1.6,-1.1],[-1.6,1.1],[1.6,1.1]]){const br=Math.random()<.4,c=ruinColumn(br?rnd(1,2):3,0xf0ece2,0xffc850,br);c.position.set(x,.6,z);g.add(c)}
  g.add(PM(box(4,.25,.5),gd,0,3.7,-1.1),PM(box(4,.4,.6),m,0,3.4,-1.1));return g}
function clStatue(){return stoneStatue(0xeae4d6,{weapon:'sword',wings:1,s:1.7})}
function clDebris(){const g=new THREE.Group(),m=LM('marb',0xf0ece2,{r:.45});g.add(PM(box(rnd(1,2),rnd(.4,.8),rnd(1,1.6)),m,0,0,0,rnd(-.3,.3),rnd(0,3),rnd(-.3,.3)));const c=ruinColumn(1.3,0xf0ece2,0xffc850,true);c.position.set(0,.2,0);c.rotation.z=rnd(-.6,.6);g.add(c);
  g.add(PM(dod(.35),LM('rocku',0x8a7a6a,{flat:1}),0,-.45,0,0,0,0,[1.4,1,1.2]));return g}
function clTower(){const g=new THREE.Group(),m=LM('marb',0xf0ece2,{r:.45}),gd=LM('gold',0xffc850,{m:.85,r:.3,env:.9});const h=rnd(6,10);g.add(PM(cyl(.6,.8,h,10),m,0,h/2,0),PM(sph(.75,12),gd,0,h+.2,0,0,0,0,[1,1.3,1]),PM(cone(.12,1.6,6),gd,0,h+1.6,0));
  for(let k=0;k<3;k++)g.add(PM(tor(.68,.06,TAU,6,20),gd,0,h*(.3+k*.25),0,Math.PI/2));return g}
function cloudPuff(s){const g=new THREE.Group(),m=brMat('cloud',()=>new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xdfe8f4,emissiveIntensity:.35,roughness:1,transparent:true,opacity:.88}));for(let i=0;i<6;i++)g.add(PM(sph(rnd(1,2),10),m,rnd(-2.5,2.5),rnd(-.4,.6),rnd(-1.5,1.5),0,0,0,[1,.6,1]));g.scale.setScalar(s);return g}

/* ---------- dead kingdom ---------- */
function dkTomb(){const g=new THREE.Group(),m=LM('tomb',0x55555a,{flat:1,r:.95});const k=Math.random();
  if(k<.35){g.add(PM(box(.7,1.1,.2),m,0,.5,0),PM(cyl(.35,.35,.2,12,1,false,0,Math.PI),m,0,1.05,0,Math.PI/2))}else if(k<.7)g.add(PM(box(.17,1.5,.17),m,0,.7,0),PM(box(.8,.17,.17),m,0,1.05,0));else g.add(PM(box(.45,.3,.45),m,0,.15,0),PM(cone(.22,1.8,4),m,0,1.2,0,0,Math.PI/4));
  g.rotation.set(rnd(-.2,.2),rnd(0,3),rnd(-.2,.2));return g}
function dkCathedral(){const g=new THREE.Group(),m=LM('cath',0x3a383c,{flat:1,r:.9});g.add(arch(1.6,2.4,0x3a383c,true));const w=arch(1.2,2,0x3a383c,true);w.position.x=2.6;g.add(w);
  const rose=new THREE.Group();rose.add(PM(tor(.6,.09,TAU,6,24),m),PM(new THREE.CircleGeometry(.58,24),glowMat('rose',0xff2020,.9,.85)));for(let k=0;k<8;k++)rose.add(PM(box(.04,1.1,.05),m,0,0,.02,0,0,k/8*Math.PI));rose.position.set(1.3,4.6,0);g.add(rose);
  g.add(PM(box(5.8,.5,.6),m,1.3,5.6,0),PM(box(.6,5.8,.6),m,-1.6,2.9,0));return g}
function dkCrypt(){const g=new THREE.Group(),m=LM('tomb',0x55555a,{flat:1,r:.95});g.add(PM(box(2.2,1.8,2.6),m,0,.9,0),PM(new THREE.CylinderGeometry(.01,1.6,1,4,1),m,0,2.3,0,0,Math.PI/4,0,[1,1,1.2]),PM(box(.9,1.3,.05),LM('dark',0x0a0806),0,.65,1.31));
  [-.8,.8].forEach(x=>g.add(PM(cyl(.04,.04,1.4,6),LM('iron',0x1a1a1a,{m:.6,r:.5}),x,.7,1.5),PM(sph(.1,8),glowMat('gflame',0x60ff80,2),x,1.45,1.5)));return g}
function dkFence(){const g=new THREE.Group(),m=LM('iron',0x1a1a1a,{m:.6,r:.5});for(let i=0;i<7;i++)g.add(PM(cyl(.025,.025,1.3,5),m,i*.3-.9,.65,0),PM(cone(.05,.16,4),m,i*.3-.9,1.36,0));g.add(PM(box(2.1,.05,.05),m,0,1.05,0),PM(box(2.1,.05,.05),m,0,.3,0));g.rotation.z=rnd(-.1,.1);return g}
function dkLantern(col){const g=new THREE.Group(),m=LM('iron',0x1a1a1a,{m:.6,r:.5});g.add(PM(cyl(.05,.07,2.2,6),m,0,1.1,0),PM(box(.4,.06,.06),m,.18,2.15,0),PM(cyl(.12,.1,.3,6),m,.34,1.95,0),PM(sph(.08,6),glowMat('lan'+col,col,2.2),.34,1.95,0));return g}
function dkGargoyle(){const g=new THREE.Group(),m=LM('garg',0x48464c,{flat:1});g.add(PM(box(.9,.8,.9),m,0,.4,0),PM(sph(.4,10),m,0,1.15,0,0,0,0,[1,.9,1.2]),PM(sph(.22,8),m,0,1.55,.25),PM(cone(.05,.2,4),m,-.12,1.75,.25),PM(cone(.05,.2,4),m,.12,1.75,.25));
  [-1,1].forEach(s=>g.add(PM(new THREE.PlaneGeometry(.9,.7),brMat('gwing',()=>new THREE.MeshStandardMaterial({color:0x48464c,side:THREE.DoubleSide,flatShading:true})),s*.5,1.3,-.2,0,s*.6,s*.3)));g.add(PM(sph(.04,6),glowMat('ge',0xff3020,2),-.07,1.6,.42),PM(sph(.04,6),glowMat('ge',0xff3020,2),.07,1.6,.42));return g}

/* ---------- time ---------- */
function tmGear(r,col=0xb08a40){const g=new THREE.Group(),m=LM('brass'+col,col,{m:.85,r:.35,env:.8});g.add(PM(cyl(r,r,.25,24),m,0,0,0,Math.PI/2),PM(cyl(r*.25,r*.25,.4,12),LM('steel',0x5a5a62,{m:.9,r:.3}),0,0,0,Math.PI/2));
  const n=Math.round(r*8);for(let k=0;k<n;k++){const a=k/n*TAU;g.add(PM(box(r*.22,r*.22,.25),m,Math.cos(a)*r*1.06,Math.sin(a)*r*1.06,0,0,0,a))}
  for(let k=0;k<5;k++){const a=k/5*TAU;g.add(PM(new THREE.CylinderGeometry(r*.28,r*.28,.3,10),LM('dark',0x0a0806),Math.cos(a)*r*.6,Math.sin(a)*r*.6,0,Math.PI/2))}return g}
function tmTower(){const g=new THREE.Group(),m=LM('tmst',0x4a4660,{flat:1,r:.85});g.add(PM(box(2,6,2),m,0,3,0),PM(box(2.4,.4,2.4),m,0,6.1,0),PM(box(1.2,1.4,1.2),m,.3,7,0,0,.2,.3));
  const face=PM(new THREE.CircleGeometry(.85,32),brMat('clockf',()=>new THREE.MeshStandardMaterial({map:clockTex(),roughness:.6})),0,4.8,1.02);g.add(face);
  const hm=LM('dark',0x0a0806),h1=new THREE.Group(),h2=new THREE.Group();h1.add(PM(box(.06,.55,.02),hm,0,.25,0));h2.add(PM(box(.04,.75,.02),hm,0,.35,0));h1.position.set(0,4.8,1.05);h2.position.set(0,4.8,1.06);g.add(h1,h2);g.userData.hands=[h1,h2];return g}
function tmFloat(){const g=new THREE.Group(),m=LM('tmst',0x4a4660,{flat:1});g.add(PM(box(rnd(1.4,2.4),.4,rnd(1.2,2)),m,0,0,0));for(let k=0;k<4;k++)g.add(PM(box(.8,.18,.35),m,.3,.3+k*.22,-.4+k*.3));g.add(PM(dod(.4),m,0,-.4,0,0,0,0,[1.4,1,1.2]));return g}
function tmRift(){const g=new THREE.Group(),m=addMat('rift',0x80b0ff,.75);const sh=new THREE.Shape();sh.moveTo(0,0);for(let k=1;k<=8;k++)sh.lineTo((k%2?.18:-.12)*(1-Math.abs(k-4)/5),k*.4);for(let k=7;k>=0;k--)sh.lineTo((k%2?.08:-.05),k*.4);
  g.add(MS(new THREE.ShapeGeometry(sh),m));g.add(PM(new THREE.PlaneGeometry(1.4,3.6),addMat('riftg',0x4060ff,.18),0,1.6,-.01));g.userData.rift=m;return g}
function tmHourglass(){const g=new THREE.Group(),fr=LM('brass'+0xb08a40,0xb08a40,{m:.85,r:.35}),gl=brMat('glass',()=>new THREE.MeshStandardMaterial({color:0xdfefff,transparent:true,opacity:.35,roughness:.05,metalness:.1,envMap:ENVTEX}));
  g.add(PM(cyl(.6,.6,.12,12),fr,0,.06,0),PM(cyl(.6,.6,.12,12),fr,0,2.2,0),PM(cone(.5,1,14),gl,0,1.65,0,Math.PI),PM(cone(.5,1,14),gl,0,.62,0),PM(cone(.3,.5,12),LM('sand',0xe0c080),0,.37,0));
  for(let k=0;k<3;k++){const a=k/3*TAU;g.add(PM(cyl(.04,.04,2.1,6),fr,Math.cos(a)*.55,1.13,Math.sin(a)*.55))}return g}

/* ---------- blood ---------- */
function blFountain(){const g=new THREE.Group(),m=LM('rstone',0x5a2a2c,{r:.6});g.add(MS(lathe('bfnt',[[0,0],[1.5,0],[1.6,.5],[1.4,.55],[1.35,.2],[.3,.25],[.25,1.6],[.6,1.8],[.6,1.9],[.15,2],[.12,2.6]],18),m));
  g.add(PM(cyl(1.35,1.35,.05,24),brMat('bloodw',()=>new THREE.MeshStandardMaterial({color:0x5a0008,roughness:.15,metalness:.4,emissive:0x2a0004})),0,.45,0),PM(cyl(.55,.55,.04,16),brMat('bloodw',()=>null),0,1.86,0));g.userData.fount=1;return g}
function blCandle(){const g=new THREE.Group(),m=LM('iron',0x1a1a1a,{m:.6,r:.5}),wx=LM('wax',0xe8e0cc);g.add(PM(cyl(.04,.08,1.8,6),m,0,.9,0),PM(box(.9,.04,.04),m,0,1.75,0));const fl=[];
  for(let k=-1;k<=1;k++){g.add(PM(cyl(.04,.04,.25,6),wx,k*.42,1.9,0));const f=PM(cone(.035,.12,6),glowMat('flm',0xffa040,2.4),k*.42,2.09,0);g.add(f);fl.push(f)}g.userData.flames=fl;return g}
function blPortrait(){const g=new THREE.Group(),gd=LM('gold',0xffc850,{m:.85,r:.3,env:.9});g.add(PM(box(1.3,1.7,.08),gd,0,1.9,0),PM(new THREE.PlaneGeometry(1.08,1.48),brMat('pt'+(rnd(0,3)|0),()=>new THREE.MeshStandardMaterial({map:portraitTex(rnd(0,3)|0),roughness:.8})),0,1.9,.05));
  g.add(PM(box(.08,2.2,.08),barkMat('easel',0x2a1a10,1,1),-.4,1,-.3,.2),PM(box(.08,2.2,.08),barkMat('easel',0x2a1a10,1,1),.4,1,-.3,.2));return g}
function blHedge(){const g=new THREE.Group();for(let i=0;i<4;i++)g.add(PM(ico(rnd(.45,.65),1),LM('hedge',0x141a12,{flat:1,r:1}),i*.7-1,.45,rnd(-.1,.1)));for(let i=0;i<8;i++)g.add(PM(sph(.07,6),LM('rose',pick([0x8a0010,0x1a0004]),{r:.5}),rnd(-1.2,1.3),rnd(.4,1),rnd(-.3,.4)));return g}
function blCoffin(){const sh=new THREE.Shape();sh.moveTo(0,-1.1);sh.lineTo(.36,-.5);sh.lineTo(.26,1.1);sh.lineTo(-.26,1.1);sh.lineTo(-.36,-.5);sh.lineTo(0,-1.1);const geo=new THREE.ExtrudeGeometry(sh,{depth:.45,bevelEnabled:false});
  const g=new THREE.Group(),m=barkMat('coff',0x2a1010,1,2);g.add(PM(geo,m,0,0,0,-Math.PI/2));const lid=PM(geo,m,.45,.55,0,-Math.PI/2,0,.5,[1,1,.25]);g.add(lid);return g}
function blTower(){const g=new THREE.Group(),m=LM('rtow',0x4a2224,{flat:1,r:.9});const h=rnd(6,9);g.add(PM(cyl(1,1.2,h,8),m,0,h/2,0),PM(cone(1.4,2.4,8),LM('rroof',0x1a0808),0,h+1.2,0));for(let k=0;k<3;k++)g.add(PM(box(.3,.5,.05),glowMat('twin',0xff5030,1.4),0,h*(.4+k*.18),1.05));return g}

/* ---------- void ---------- */
function vdShard(){const g=new THREE.Group(),k=Math.random();const rk=LM('vrock',0x2a2232,{flat:1});g.add(PM(cone(1.1,1.6,6),rk,0,-.8,0,Math.PI));
  if(k<.4){g.add(PM(cyl(1.1,1.1,.12,6),LM('vgrass',0x3a6a2a,{flat:1}),0,.06,0),PM(cyl(.08,.1,1,6),barkMat('vtree',0x4a3424,1,1),.3,.6,0),PM(ico(.45,0),LM('vleaf',0x4a8a3a,{flat:1}),.3,1.2,0))}
  else if(k<.7){for(let i=0;i<4;i++)g.add(PM(box(.5,.3,.3),LM('vbrick',0x7a5040,{flat:1}),-.4+i%2*.5,.15+Math.floor(i/2)*.31,0))}else g.add(PM(oct(.4),glowMat('vcr',0xb050ff,1.3),0,.4,0,0,0,0,[1,2,1]));return g}
function vdMonolith(){const g=new THREE.Group();g.add(PM(box(1,3.6,.5),LM('vmono',0x0c0a10,{r:.25,m:.3}),0,1.8,0),PM(new THREE.PlaneGeometry(.7,3),brMat('vglyph',()=>new THREE.MeshBasicMaterial({map:glyphTex(),color:0xb050ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})),0,1.8,.26));return g}
function vdPortal(){const g=new THREE.Group();g.add(PM(tor(1.3,.14,TAU,8,36),glowMat('vport',0xb050ff,1.6),0,1.7,0),PM(new THREE.CircleGeometry(1.2,32),brMat('vdisc',()=>new THREE.MeshBasicMaterial({color:0x0a0014,side:THREE.DoubleSide})),0,1.7,0));
  const sw=PM(new THREE.RingGeometry(.2,1.15,32,1,0,4.4),addMat('vsw',0xc070ff,.5),0,1.7,.02);g.add(sw);g.userData.swirl=sw;return g}
function vdEyes(){const g=new THREE.Group(),m=glowMat('veye',0xd060ff,2.4);g.add(PM(sph(.13,8),m,-.25,0,0,0,0,0,[1.4,.6,1]),PM(sph(.13,8),m,.25,0,0,0,0,0,[1.4,.6,1]));g.userData.eyes=1;return g}

/* ---------- heart of the earth ---------- */
function htRib(s){const g=new THREE.Group();g.add(MS(curveGeo([[0,0,0],[.6,3,0],[0,6,0],[-1.8,8,0]],.55,.22,16,8),LM('bone',0xd8ccb0,{r:.8})));g.scale.setScalar(s);return g}
function htRoot(){return rootArc(0x2a1e16,rnd(1.4,2))}
function htOrgan(s){const g=new THREE.Group(),m=brMat('organ',()=>new THREE.MeshStandardMaterial({color:0x3a0c0a,emissive:0x5a0804,emissiveIntensity:.5,roughness:.35,metalness:.1}));const core=PM(sph(1,16),m,0,.8,0,0,0,0,[1,1.2,.9]);g.add(core);
  for(let i=0;i<6;i++){const a=rnd(0,TAU);g.add(MS(curveGeo([[0,.8,0],[Math.cos(a)*1.1,rnd(.3,1.4),Math.sin(a)*1.1],[Math.cos(a)*2,-.1,Math.sin(a)*2]],.12,.05,10,6),m))}g.scale.setScalar(s);g.userData.organ=core;return g}
function htBone(){const g=new THREE.Group(),m=LM('bone',0xd8ccb0,{r:.8});if(Math.random()<.5){g.add(PM(cyl(.22,.22,3.2,8),m,0,.3,0,0,0,Math.PI/2),PM(sph(.42,10),m,-1.7,.3,0),PM(sph(.42,10),m,1.7,.3,0))}
  else{g.add(PM(sph(1,14),m,0,.6,0,0,0,0,[1.2,1,1.3]),PM(box(1.2,.6,1),m,0,.1,.8),PM(sph(.25,8),LM('dark',0x0a0806),-.4,.7,1.05),PM(sph(.25,8),LM('dark',0x0a0806),.4,.7,1.05))}g.rotation.z=rnd(-.2,.2);return g}

/* =====================================================================
   REALM — per-land outer scenery, room/arena dressing and environment
   ===================================================================== */
const REALM={
  swamp:{outer:()=>Math.random()<.7?twistedTree(rnd(1.2,1.7),0x2a2418,0x4a5a3a):swMush(rnd(1.2,1.8)),
    room(dark,put){put(()=>twistedTree(rnd(.7,1),0x2a2418,0x4a5a3a),6,.5,3);put(()=>swMush(rnd(.6,1)),6,.6,2);put(swGrave,10,.3,1);put(swPlant,14,0,.5);put(()=>rootArc(0x2a1e14),5,0,2);put(()=>ruinColumn(rnd(1.2,2.6),0x4a5040,0,true),3,.5,3);
      const h=placeFree(4,30,8);if(h)addProp(swHut(),h.x,h.z,1.6,rnd(0,TAU));for(let i=0;i<4;i++){const p=placeFree(4,30,7);if(p){const r=rnd(2,3.4);waterDisc(p.x,p.z,r,'sw',0x1c2a14);for(let k=0;k<5;k++){const a=rnd(0,TAU),rr=rnd(0,r*.8);const lp=PM(new THREE.CircleGeometry(rnd(.2,.35),10),LM('lily',0x3a6a2a),p.x+Math.cos(a)*rr,A.water[A.water.length-1].h+.02,p.z+Math.sin(a)*rr,-Math.PI/2);world.add(lp)}if(i===0&&Math.random()<.6)addProp(swBridge(9),p.x,p.z,0,rnd(0,3))}}
      grass(380,[0x3a4a22,0x4a5a2a,0x2a3a1a],.45)},
    arena(){for(let i=0;i<10;i++){const a=i/10*TAU;addProp(twistedTree(rnd(.9,1.2),0x241e14,0x3a4a2a),Math.cos(a)*17,Math.sin(a)*12,.5)}for(let i=0;i<8;i++){const p=placeFree(2,30,9);if(p)addProp(swGrave(),p.x,p.z,.3)}},
    setup(kind){A.env.push(swampTick)}},
  ashen:{outer:()=>Math.random()<.5?asSpire(rnd(1,1.6)):Math.random()<.5?asRock(rnd(1.4,2.2)):twistedTree(rnd(1.1,1.5),0x0e0a08,0,1),
    room(dark,put){put(()=>asRock(rnd(.6,1.1)),8,.8,2);put(()=>asSpire(rnd(.5,.8)),5,.5,2);put(()=>twistedTree(rnd(.7,.95),0x0e0a08,0,1),5,.5,3);const w=placeFree(4,30,8);if(w)addProp(asWall(),w.x,w.z,1.6);
      for(let i=0;i<3;i++){const p=placeFree(3.5,30,8);if(p)lavaPool(p.x,p.z,rnd(1.8,3))}
      [-1,1].forEach(s=>{for(let x=-A.w/2+5;x<A.w/2-5;x+=rnd(5,9))if(Math.random()<.6)lavaPool(x,s*(A.d/2-2.2),rnd(1.5,2.4))});
      for(let i=0;i<6;i++){const p=placeFree(2,30,6);if(p){A.vents.push({x:p.x,z:p.z});decal(p.x,p.z,2.6,crackTex(),0xff5010,.9)}}
      for(let i=0;i<12;i++){const p=placeFree(1,20,4);if(p)decal(p.x,p.z,rnd(2,4),crackTex(),0xff4010,.55)}},
    arena(){for(let i=0;i<12;i++){const a=i/12*TAU;addProp(asSpire(rnd(.7,1)),Math.cos(a)*18,Math.sin(a)*12.5,.6)}for(let i=0;i<4;i++){const a=i/4*TAU+.4;lavaPool(Math.cos(a)*14,Math.sin(a)*9.5,2.2)}for(let i=0;i<14;i++){const p=placeFree(1,20,4);if(p)decal(p.x,p.z,rnd(2.5,4.5),crackTex(),0xff4010,.6)}},
    setup(kind){lightAt(0,6,0,0xff7a30,.8,40);A.env.push(ashenTick)}},
  crystal:{outer:()=>Math.random()<.7?crystalCluster(rnd(1.2,2.2),pick([0xa060ff,0x40e0ff,0x60ffd0])):crStalag(rnd(1.4,2.2)),
    room(dark,put){put(()=>crystalCluster(rnd(.6,1.1),pick([0xa060ff,0x40e0ff,0x60ffd0])),9,.6,2);put(()=>crStalag(rnd(.6,1)),7,.5,2);put(crTree,4,.4,3);const mn=placeFree(4,30,8);if(mn)addProp(crMine(),mn.x,mn.z,1.3);
      const p=placeFree(4,30,8);if(p){const w=waterDisc(p.x,p.z,rnd(2.5,3.5),'cr',0x101830,.92);const rg=PM(new THREE.RingGeometry(A.water[A.water.length-1].r-.15,A.water[A.water.length-1].r,40),addMat('crlk',0x40e0ff,.5),p.x,w.position.y+.01,p.z,-Math.PI/2);world.add(rg)}
      const ar=placeFree(3,30,8);if(ar){const g=arch(1.8,2.2,0x3a3450,false);addProp(grp(g,PM(new THREE.CircleGeometry(.35,16),glowMat('crgl',0xa060ff,1.8),0,3.25,.29)),ar.x,ar.z,1)}},
    arena(){for(let i=0;i<10;i++){const a=i/10*TAU;addProp(crystalCluster(rnd(1.1,1.5),i%2?0xa060ff:0x40e0ff),Math.cos(a)*17,Math.sin(a)*12,.8)}},
    setup(kind){lightAt(-10,5,0,0xa060ff,1.1,30);lightAt(10,5,0,0x40e0ff,1.1,30);A.env.push(crystalTick);
      world.traverse(o=>{if(o.userData.cmat&&A.pulse.length<30)A.pulse.push({o,x:0,z:0})})}},
  sunken:{outer:()=>{const k=Math.random();return k<.35?ruinColumn(rnd(2,5),0x6a8a86,0,Math.random()<.5):k<.6?snCoral(pick([0xff7a8a,0xff9a40,0xb060ff]),rnd(1.5,2.4)):k<.8?snKelp():stoneStatue(0x5a7a76,{weapon:'trident',s:2.2})},
    room(dark,put){put(()=>ruinColumn(rnd(1.5,3.5),0x6a8a86,0,Math.random()<.6),6,.5,3);put(()=>snCoral(pick([0xff7a8a,0xff9a40,0xb060ff,0xffd040]),rnd(.7,1.1)),10,.3,1.5);put(snKelp,12,0,1);put(snShell,4,.6,2);
      const s=placeFree(4,30,8);if(s)addProp(snShip(),s.x,s.z,2,rnd(0,3));const st=placeFree(3,30,8);if(st)addProp(snStatue(),st.x,st.z,.9);const w=placeFree(4,30,8);if(w){const a=arch(1.6,2.2,0x5a7a76,false);addProp(a,w.x,w.z,1.2)}
      put(()=>{const g=new THREE.Group();g.add(MS(lathe('amph',[[0,0],[.18,.05],[.28,.4],[.2,.7],[.08,.8],[.12,.9]],12),LM('clay',0x8a5a3a)));g.rotation.z=Math.random()<.5?1.4:0;return g},6,0,1)},
    arena(){for(let i=0;i<12;i++){const a=i/12*TAU;addProp(ruinColumn(rnd(3,5.5),0x6a8a86,0,i%3===0),Math.cos(a)*17,Math.sin(a)*12,.6)}},
    setup(kind){const c=new THREE.Mesh(new THREE.PlaneGeometry(A.w+12,A.d+12),new THREE.MeshBasicMaterial({map:causticTex(),color:0x60c8e8,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false}));
      c.rotation.x=-Math.PI/2;c.position.y=1.4;world.add(c);const c2=c.clone();c2.material=c.material.clone();c2.material.map=causticTex().clone();c2.material.map.needsUpdate=true;c2.material.map.repeat.set(2.2,2.2);c2.position.y=1.5;world.add(c2);
      for(let i=0;i<7;i++){const r=PM(new THREE.PlaneGeometry(rnd(2,4),24),addMat('ray',0x80d8ff,.07),rnd(-A.w/2,A.w/2),10,rnd(-A.d/2,A.d/2),0,rnd(-.4,.4),rnd(-.25,.25));world.add(r)}
      lightAt(0,8,0,0x40c0ff,.9,40);A.caus=[c,c2];A.env.push(sunkenTick);uwFx(true)}},
  celestial:{outer:()=>Math.random()<.45?clTower():Math.random()<.5?cloudPuff(rnd(.8,1.3)):ruinColumn(rnd(2,5),0xf0ece2,0xffc850,Math.random()<.4),
    room(dark,put){put(()=>ruinColumn(rnd(1.4,3.4),0xf0ece2,0xffc850,Math.random()<.5),7,.5,3);const t=placeFree(4.5,30,9);if(t)addProp(clTemple(),t.x,t.z,2.3);put(clStatue,2,.9,3);
      for(let i=0;i<3;i++){const p=placeFree(2,30,7);if(p){const d=decal(p.x,p.z,rnd(3,4.5),runeTex(),0xffd060,.55);A.env.push((dt)=>{d.rotation.z+=dt*.2})}}
      for(let i=0;i<4;i++){const p=placeFree(2,30,6);if(p){const d=clDebris();d.position.set(p.x,gY(p.x,p.z)+rnd(2.5,4.5),p.z);world.add(noShadow(d));floatBob(d,.4,.8)}}},
    arena(){for(let i=0;i<8;i++){const a=i/8*TAU;addProp(ruinColumn(4.2,0xf0ece2,0xffc850,i%3===1),Math.cos(a)*16,Math.sin(a)*11,.6)}const d=decal(0,0,14,runeTex(),0xffd060,.35);A.env.push(dt=>{d.rotation.z+=dt*.08})},
    setup(kind){const og=outerGround();if(og){og.position.y=-34;og.material=brMat('cloudfloor',()=>new THREE.MeshStandardMaterial({color:0xf4f8ff,emissive:0xc8d8ee,emissiveIntensity:.55,roughness:1}))}
      for(let i=0;i<14;i++){const a=rnd(0,TAU),r=rnd(Math.max(A.w,A.d)*.7,Math.max(A.w,A.d)*1.1);const c=cloudPuff(rnd(1.4,2.6));c.position.set(Math.cos(a)*r,rnd(-18,-8),Math.sin(a)*r);world.add(noShadow(c));floatBob(c,.6,.3)}
      for(let i=0;i<6;i++){const r=PM(new THREE.PlaneGeometry(rnd(2,3),26),addMat('gray',0xfff0b0,.08),rnd(-A.w/2,A.w/2),11,rnd(-A.d/2,A.d/2),0,rnd(-.4,.4),rnd(-.2,.2));world.add(r)}A.env.push(celestialTick)}},
  dead:{outer:()=>Math.random()<.5?twistedTree(rnd(1.1,1.5),0x141212,0):Math.random()<.5?dkCathedral():dkTomb(),
    room(dark,put){put(dkTomb,16,.3,1);put(()=>twistedTree(rnd(.7,1),0x141212,0),5,.5,3);put(dkFence,5,0,2);put(()=>dkLantern(pick([0xff3020,0x60ff80])),6,.2,2);put(dkGargoyle,3,.6,2);
      const c=placeFree(4,30,8);if(c)addProp(dkCrypt(),c.x,c.z,1.6,rnd(0,TAU));const ca=placeFree(4,30,9);if(ca)addProp(dkCathedral(),ca.x,ca.z,1.5);grass(160,[0x3a3a32,0x2a2a24],.3)},
    arena(){for(let i=0;i<8;i++){const a=i/8*TAU;addProp(dkGargoyle(),Math.cos(a)*16,Math.sin(a)*11,.6)}for(let i=0;i<12;i++){const p=placeFree(1.5,30,8);if(p)addProp(dkTomb(),p.x,p.z,.3)}},
    setup(kind){lightAt(0,10,-8,0xff2020,.9,50);A.env.push(deadTick)}},
  time:{outer:()=>{const k=Math.random();if(k<.4){const g=tmGear(rnd(1.5,3));g.rotation.y=rnd(0,3);g.position.y=rnd(2,5);const w=new THREE.Group();w.add(g);w.userData.gear=g;return w}return k<.65?tmTower():tmFloat()},
    room(dark,put){put(()=>{const g=new THREE.Group(),gr=tmGear(rnd(.6,1.2));gr.rotation.x=-Math.PI/2;gr.position.y=.15;g.add(gr);g.userData.gear=gr;return g},4,0,2);put(tmHourglass,2,.6,3);put(tmRift,4,0,2);put(()=>ruinColumn(rnd(1.4,3),0x4a4660,0x60c0ff,Math.random()<.6),5,.5,3);
      const t=placeFree(3,30,9);if(t)addProp(tmTower(),t.x,t.z,1.5);for(let i=0;i<4;i++){const p=placeFree(2,30,6);if(p){const f=tmFloat();f.position.set(p.x,gY(p.x,p.z)+rnd(2.5,4.5),p.z);world.add(noShadow(f));floatBob(f,.5,.6)}}
      for(let i=0;i<2;i++){const p=placeFree(3,30,7);if(p){const slow=i===0,r=3.2;A.tz.push({x:p.x,z:p.z,r,k:slow?.6:1.35});const d=decal(p.x,p.z,r*2,runeTex(),slow?0xa060ff:0x40e0ff,.6);A.env.push(dt=>{d.rotation.z+=dt*(slow?-.15:.9)})}}},
    arena(){for(let i=0;i<6;i++){const a=i/6*TAU;const g=tmGear(rnd(1.6,2.4));g.position.set(Math.cos(a)*18,3.5,Math.sin(a)*12.5);g.rotation.y=-a;world.add(noShadow(g));A.env.push(dt=>{g.rotation.z+=dt*(i%2?.3:-.3)})}},
    setup(kind){lightAt(0,7,0,0x60a0ff,1,40);A.env.push(timeTick)}},
  blood:{outer:()=>Math.random()<.55?blTower():crystalCluster(rnd(1,1.8),0xff2040),
    room(dark,put){put(blCandle,7,.2,2);put(blPortrait,3,.5,2);put(()=>crystalCluster(rnd(.6,1),0xff2040),5,.5,2);put(blHedge,5,.6,2);put(blCoffin,4,.5,2);
      const f=placeFree(3.5,30,8);if(f)addProp(blFountain(),f.x,f.z,1.7);
      const cg=new THREE.PlaneGeometry(A.w+2,3.2,Math.round(A.w),4);cg.rotateX(-Math.PI/2);const cpp=cg.attributes.position;for(let i=0;i<cpp.count;i++)cpp.setY(i,gY(cpp.getX(i),cpp.getZ(i))+.05);cg.computeVertexNormals();
      const cp=new THREE.Mesh(cg,LM('carpet',0x6a0a12,{r:1}));cp.receiveShadow=true;world.add(cp)},
    arena(){for(let i=0;i<10;i++){const a=i/10*TAU;addProp(blCandle(),Math.cos(a)*15,Math.sin(a)*10.5,.2)}const f=blFountain();addProp(f,0,-A.d/2+4,1.7)},
    setup(kind){lightAt(0,8,0,0xff2030,1,40);A.env.push(bloodTick)}},
  voidb:{outer:()=>Math.random()<.4?vdMonolith():Math.random()<.5?crystalCluster(rnd(1,1.8),0x8a20ff,6,.95):(()=>{const g=vdShard();g.position.y=rnd(1,4);const w=new THREE.Group();w.add(g);w.userData.shard=g;return w})(),
    room(dark,put){put(vdMonolith,4,.6,3);put(()=>crystalCluster(rnd(.6,1),0x8a20ff,5,.95),7,.5,2);const pt=placeFree(3,30,8);if(pt)addProp(vdPortal(),pt.x,pt.z,1.4);
      for(let i=0;i<6;i++){const p=placeFree(2,30,6);if(p){const s=vdShard();s.position.set(p.x,gY(p.x,p.z)+rnd(2.5,5),p.z);world.add(noShadow(s));floatBob(s,.6,.5)}}
      for(let i=0;i<10;i++){const p=placeFree(1,20,4);if(p)decal(p.x,p.z,rnd(2.5,4.5),crackTex(),0xb050ff,.5)}},
    arena(){for(let i=0;i<8;i++){const a=i/8*TAU;addProp(vdMonolith(),Math.cos(a)*16,Math.sin(a)*11,.6)}},
    setup(kind){const og=outerGround();if(og){og.position.y=-40;og.material=LM('voidfl',0x020104,{r:1})}
      for(let i=0;i<16;i++){const a=rnd(0,TAU),r=rnd(Math.max(A.w,A.d)*.65,Math.max(A.w,A.d)*.9);const e=vdEyes();e.position.set(Math.cos(a)*r,rnd(-6,3),Math.sin(a)*r);e.lookAt(0,0,0);world.add(e);A.eyes=(A.eyes||[]).concat([e])}
      for(let i=0;i<10;i++){const s=vdShard();const a=rnd(0,TAU),r=rnd(A.w*.6,A.w*.9);s.position.set(Math.cos(a)*r,rnd(-10,-2),Math.sin(a)*r);world.add(noShadow(s));floatBob(s,.8,.3)}
      lightAt(0,6,0,0x9040ff,1.1,40);A.env.push(voidTick)}},
  heart:{outer:()=>Math.random()<.6?htRib(rnd(1,1.4)):htRoot(),
    room(dark,put){put(htRoot,6,0,2);put(htBone,6,.8,2);put(()=>stoneStatue(0x3a3430,{noFace:1,hood:1,s:1.7}),3,.8,3);put(()=>{const g=vdMonolith();g.children[1].material=brMat('hglyph',()=>new THREE.MeshBasicMaterial({map:glyphTex(),color:0xff3010,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.6}));return g},3,.6,3);
      put(()=>htOrgan(rnd(.6,1)),3,1,3);for(let i=0;i<10;i++){const p=placeFree(1,20,4);if(p)decal(p.x,p.z,rnd(2.5,5),crackTex(),0xff2a10,.35)}const p=placeFree(4,30,8);if(p)waterDisc(p.x,p.z,3,'ht',0x050202,.95)},
    arena(){},
    setup(kind){const og=outerGround();if(og)og.material=LM('hfl',0x080404,{r:1});lightAt(0,4,0,0xff2010,.7,30);A.env.push(heartTick)}}
};
function outerGround(){return world.children.find(o=>o.geometry&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===260)}
/* underwater screen overlay */
const UWD=(()=>{const d=document.createElement('div');d.id='uwFx';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;display:none;background:radial-gradient(ellipse at 50% 0%,rgba(80,200,255,.16),rgba(0,40,70,.28) 70%,rgba(0,20,40,.5));mix-blend-mode:normal;animation:uwave 6s ease-in-out infinite';
  document.body.appendChild(d);const st=document.createElement('style');st.textContent='@keyframes uwave{0%,100%{opacity:.85;transform:scale(1.02) translateY(0)}50%{opacity:1;transform:scale(1.04) translateY(-6px)}}';document.head.appendChild(st);return d})();
function uwFx(on){UWD.style.display=on?'block':'none'}

/* buildArea: borrow the outer ring for the land's own scenery, then dress the room */
{const _ba=buildArea;buildArea=function(w,d,kind,bk){const R=REALM[bk];uwFx(false);
  if(!R){_ba(w,d,kind,bk);A.env=[];A.water=[];A.lava=[];A.tz=[];A.pulse=[];A.vents=[];return}
  const pc=propCrystal;propCrystal=R.outer;
  try{_ba(w,d,kind,bk)}finally{propCrystal=pc}
  envInit();
  const fm=A.floor.material,rf={swamp:[.35,.15],celestial:[.42,.08],blood:[.6,.1],voidb:[.5,.15],crystal:[.45,.15],time:[.6,.15]}[bk];if(rf){fm.roughness=rf[0];fm.metalness=rf[1]}
  world.children.forEach(o=>{if(o.userData&&o.userData.gear){const g=o.userData.gear;A.env.push(dt=>{g.rotation.z+=dt*.25})}if(o.userData&&o.userData.shard)floatBob(o.userData.shard,.5,.5)});
  R.setup&&R.setup(kind);if(kind==='boss'){hemi.intensity*=1.55;sun.intensity*=1.5}
  world.traverse(o=>{const u=o.userData;if(!u)return;if(u.hands)A.env.push((dt,t)=>{u.hands[0].rotation.z=-t*.05;u.hands[1].rotation.z=-t*.6});if(u.flames)A.env.push((dt,t)=>{u.flames.forEach((f,i)=>f.scale.set(1,.8+Math.sin(t*13+i*2)*.25+Math.random()*.1,1))});
    if(u.swirl)A.env.push(dt=>{u.swirl.rotation.z+=dt*2});if(u.rift){const rm=u.rift,id=o.id;A.env.push((dt,t)=>{rm.opacity=.55+Math.sin(t*9+id)*.25})}if(u.brew)A.brews=(A.brews||[]).concat([u.brew]);if(u.organ){const c=u.organ;A.env.push((dt,t)=>{const k=1+Math.pow(Math.max(0,Math.sin(t*5.6)),8)*.12;c.scale.set(k,1.2*k,.9*k)})}if(u.fount)A.founts=(A.founts||[]).concat([o])});
  if(kind!=='corridor'&&kind!=='start')setAmbX(BIOMES[bk].amb)}}
function envInit(){if(!A)return;A.env=A.env||[];A.water=A.water||[];A.lava=A.lava||[];A.tz=A.tz||[];A.pulse=A.pulse||[];A.vents=A.vents||[]}
{const _sp=scatterProps;scatterProps=function(bk,dark){const R=REALM[bk];envInit();if(!R)return _sp(bk,dark);
  const put=(fn,n,r,minD=2)=>{for(let i=0;i<n;i++){const p=placeFree(minD);if(p)addProp(fn(),p.x,p.z,r)}};R.room(dark,put)}}
{const _bd=bossDecor;bossDecor=function(bk){const R=REALM[bk];envInit();if(!R)return _bd(bk);R.arena()}}
{const _sw=setWeather;setWeather=function(k){_sw(k);if(k==='none'&&A&&REALM[A.biome]&&A.kind!=='corridor'&&A.kind!=='start')setAmbX(BIOMES[A.biome].amb)}}
/* particles of the new lands */
const PKIND={spores:{n:220,col:0xa8e060,size:.16,op:.8,mv:'float',spd:.3},ash:{n:420,col:0x8a8480,size:.12,op:.7,mv:'fall',spd:.6},motes:{n:200,col:0xb090ff,size:.14,op:.85,mv:'rise',spd:.4},bubbles:{n:240,col:0xd8f4ff,size:.13,op:.6,mv:'rise',spd:1.2},
  gold:{n:200,col:0xffe090,size:.14,op:.8,mv:'float',spd:.35},ashdark:{n:300,col:0x2a2628,size:.13,op:.75,mv:'fall',spd:.5},rewind:{n:220,col:0x90b8ff,size:.12,op:.8,mv:'rise',spd:.9},blood:{n:260,col:0x8a0010,size:.1,op:.8,mv:'fall',spd:2.2},
  voidm:{n:260,col:0xb060ff,size:.13,op:.8,mv:'swirl',spd:.6},dust:{n:200,col:0x7a5a50,size:.1,op:.6,mv:'float',spd:.12}};
{const _mp=makeParticles;makeParticles=function(kind,w,d){const k=PKIND[kind];if(!k)return _mp(kind,w,d);const n=PREFS.quality==='low'?k.n*.4|0:k.n;
  const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=rnd(-w/2-6,w/2+6);p[i*3+1]=rnd(0,12);p[i*3+2]=rnd(-d/2-6,d/2+6)}g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const pts=new THREE.Points(g,new THREE.PointsMaterial({color:k.col,size:k.size,transparent:true,opacity:k.op,depthWrite:false}));world.add(pts);particles={pts,kind,w,d}}}
{const _upd=updateParticles;updateParticles=function(dt,t){if(!particles)return;const k=PKIND[particles.kind];if(!k)return _upd(dt,t);
  const a=particles.pts.geometry.attributes.position,W2=particles.w/2+6,D2=particles.d/2+6,wx=WIND.x*WIND.str,wz=WIND.z*WIND.str,sp=k.spd;
  for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);
    if(k.mv==='fall'){y-=dt*sp*(1+(i%5)*.15);x+=(Math.sin(t+i)*.3+wx*1.5)*dt;z+=wz*1.5*dt}
    else if(k.mv==='rise'){y+=dt*sp*(1+(i%4)*.2);x+=Math.sin(t*1.3+i)*dt*.3;z+=Math.cos(t+i*.7)*dt*.2}
    else if(k.mv==='swirl'){const ang=Math.atan2(z,x)+dt*sp*.15,r=Math.hypot(x,z);x=Math.cos(ang)*r;z=Math.sin(ang)*r;y+=Math.sin(t*2+i)*dt*.4}
    else{x+=(Math.sin(t*.7+i)*.5+wx)*dt*sp*2;z+=(Math.cos(t*.6+i*1.3)*.5+wz)*dt*sp*2;y+=Math.sin(t+i)*dt*.25}
    if(y<0)y=12;if(y>12)y=0;if(x>W2)x=-W2;if(x<-W2)x=W2;if(z>D2)z=-D2;if(z<-D2)z=D2;a.setXYZ(i,x,y,z)}a.needsUpdate=true}}

/* ---------- living environment ---------- */
function ripple(x,y,z,s=1,col=0xd8f0ff){const m=new THREE.Mesh(geo('ripple',()=>new THREE.RingGeometry(.82,1,28)),bmat(col,.45));m.rotation.x=-Math.PI/2;m.position.set(x,y+.02,z);m.renderOrder=3;
  addFx(m,.9,(e,k)=>{m.scale.setScalar(s*(.3+k*1.6));m.material.opacity=.45*(1-k)})}
function inWater(x,z){if(!A||!A.water)return null;for(const w of A.water)if(Math.hypot(x-w.x,z-w.z)<w.r-.2)return w;return null}
let rippleT=0;
function waterReact(dt){if(!A.water||!A.water.length||!P)return;rippleT-=dt;if(rippleT>0)return;rippleT=.14;
  const moving=Math.hypot(P.vx||0,P.vz||0)>1;const w=inWater(P.x,P.z);if(w&&moving){ripple(P.x,w.h,P.z,1);emit(P.x,w.h+.1,P.z,{n:4,col:0xc8e8ff,col2:0x608a70,spd:1.6,vy:2.2,up:1,life:.4,size:.2,grav:10})}
  let c=0;for(const m of mobs){if(c>3)break;if(m.dead||m.def.prop||!m.moving)continue;const ww=inWater(m.x,m.z);if(ww&&Math.random()<.35){ripple(m.x,ww.h,m.z,m.r*1.6);c++}}}
function lavaHurt(dt){if(!A.lava||!A.lava.length||!P||P.dead||P.y>.6)return;A.lavaT=(A.lavaT||0)-dt;const inL=A.lava.some(l=>Math.hypot(P.x-l.x,P.z-l.z)<l.r-.25);if(!inL)return;
  if(Math.random()<.5)emit(P.x,gY(P.x,P.z)+.3,P.z,{col:0xff7020,col2:0xffd060,spd:1,up:2,life:.4,size:.35});if(A.lavaT<=0){A.lavaT=.45;hurtPlayer(cDmg()*.75,{});addText(P.x,2.8,P.z,'Лава!','#ff8040',.9)}}
function swampTick(dt,t){if(Math.random()<dt*6&&A.water.length){const w=pick(A.water),a=rnd(0,TAU),r=rnd(0,w.r*.8);const x=w.x+Math.cos(a)*r,z=w.z+Math.sin(a)*r;emit(x,w.h+.05,z,{n:3,col:0x6a8a40,spd:.4,vy:.6,up:.3,life:.5,size:.25});if(Math.random()<.4)ripple(x,w.h,z,.5,0x8aaa60)}
  if(A.brews)A.brews.forEach(b=>{if(Math.random()<dt*5){const p=b.getWorldPosition(_wq);emit(p.x,p.y+.7,p.z,{col:0x80ff30,col2:0x204010,spd:.4,up:1.4,life:.9,size:.4,grow:1})}});
  if(P&&Math.random()<dt*3)emit(P.x+rnd(-9,9),gY(P.x,P.z)+rnd(.5,2),P.z+rnd(-7,7),{col:0xc8ff60,spd:.8,up:.3,life:1.2,size:.12})}
function ashenTick(dt,t){lavaTex().offset.set(t*.02,t*.013);if(P&&Math.random()<dt*14){const x=P.x+rnd(-14,14),z=P.z+rnd(-10,10);emit(x,gY(x,z)+.2,z,{col:0xff6010,col2:0xffc040,spd:.3,up:2.5,vy:1.5,life:1.4,size:.14,wind:1})}
  for(const l of A.lava)if(Math.random()<dt*2*l.r){const a=rnd(0,TAU),r=rnd(0,l.r*.8);emit(l.x+Math.cos(a)*r,gY(l.x,l.z)+.2,l.z+Math.sin(a)*r,{n:3,col:0xffa030,col2:0xff3000,spd:1.5,vy:3,up:1,life:.5,size:.25,grav:8})}
  A.ventT=(A.ventT??4)-dt;if(A.ventT<=0&&A.vents.length&&P&&S.phase!=='corridor'){A.ventT=rnd(3.5,6);const near=A.vents.filter(v=>Math.hypot(v.x-P.x,v.z-P.z)<14);if(near.length){const v=pick(near);aoeCircle(v.x,v.z,1.9,1.2,cDmg()*1.1,{col:0xff5020,col2:0xffa040,debris:0x2a1a14,onHit:(x,z)=>{flameBurst(x,z,1.9);emit(x,gY(x,z)+.3,z,{n:30,col:0xff7020,col2:0xffe080,spd:2,up:7,vy:6,life:.8,size:.6,grav:4})}})}}
  lavaHurt(dt)}
function crystalTick(dt,t){for(const p of A.pulse){const m=p.o.userData.cmat;m.emissiveIntensity=.45+Math.sin(t*1.6+p.o.id)*.25}
  A.pulseT=(A.pulseT??6)-dt;if(A.pulseT<=0&&P&&S.phase!=='corridor'&&A.pulse.length){A.pulseT=rnd(6,9);const near=A.pulse.filter(p=>{const q=p.o.getWorldPosition(_wq);p.x=q.x;p.z=q.z;return Math.abs(q.x)<A.w/2&&Math.abs(q.z)<A.d/2&&Math.hypot(q.x-P.x,q.z-P.z)<11});
    if(near.length){const p=pick(near),m=p.o.userData.cmat;m.emissiveIntensity=2;aoeCircle(p.x,p.z,3.4,1.3,cDmg()*.9,{slow:1.5,col:0xa060ff,col2:0x60e0ff,debris:0x6040a0,onHit:(x,z)=>{shockwave(x,z,3.4,0x80c0ff,.5);emit(x,gY(x,z)+.5,z,{n:30,col:0xc0a0ff,col2:0x60e0ff,spd:5,up:1,life:.5,size:.35})}})}}
  if(P&&Math.random()<dt*4)emit(P.x+rnd(-10,10),gY(P.x,P.z)+.1,P.z+rnd(-8,8),{col:pick([0xa060ff,0x60e0ff]),spd:.2,up:1.2,vy:.6,life:1.6,size:.12})}
function sunkenTick(dt,t){if(A.caus){A.caus[0].material.map.offset.set(t*.013,t*.009);A.caus[1].material.map.offset.set(-t*.01,t*.012)}
  if(P&&Math.random()<dt*10){const x=P.x+rnd(-12,12),z=P.z+rnd(-9,9);emit(x,gY(x,z)+.1,z,{col:0xd8f4ff,spd:.2,up:.3,vy:1.6,life:2,size:rnd(.08,.2),drag:1})}
  if(P&&Math.hypot(P.vx||0,P.vz||0)>1&&Math.random()<dt*8)emit(P.x,gY(P.x,P.z)+rnd(.5,1.6),P.z,{col:0xe0f8ff,spd:.3,up:.3,vy:1.2,life:1,size:.12})}
function celestialTick(dt,t){if(P&&Math.random()<dt*5)emit(P.x+rnd(-12,12),gY(P.x,P.z)+rnd(.3,3),P.z+rnd(-9,9),{col:0xffe080,col2:0xffffff,spd:.3,up:.4,life:1.6,size:.14,wind:2})}
function deadTick(dt,t){if(!A.crows){A.crows=[];for(let i=0;i<5;i++){const b=crowMesh();b.userData.c={x:rnd(-A.w/3,A.w/3),z:rnd(-A.d/3,A.d/3),r:rnd(3,7),h:rnd(5,8),ph:rnd(0,TAU),s:rnd(.5,.9)};world.add(b);A.crows.push(b)}}
  for(const b of A.crows){const c=b.userData.c,a=t*c.s+c.ph;b.position.set(c.x+Math.cos(a)*c.r,c.h+Math.sin(t*2+c.ph)*.3,c.z+Math.sin(a)*c.r);b.rotation.y=-a;const f=Math.sin(t*14+c.ph)*.7;b.children[1].rotation.z=f;b.children[2].rotation.z=-f}
  if(P&&Math.random()<dt*3){const x=P.x+rnd(-12,12),z=P.z+rnd(-9,9);emit(x,gY(x,z)+.1,z,{col:0x3a3a3e,spd:.3,up:.2,life:2.4,size:1.6,grow:.6,drag:.98,wind:.6})}}
function crowMesh(){const g=new THREE.Group(),m=LM('crow',0x0a0a0c,{r:.7});g.add(PM(sph(.12,8),m,0,0,0,0,0,0,[1,.8,2]));[-1,1].forEach(s=>{const w=new THREE.Group();w.add(PM(box(.45,.02,.16),m,s*.22,0,0));g.add(w)});g.add(PM(cone(.03,.1,4),LM('beak',0x2a2a20),0,0,.26,Math.PI/2));return g}
function timeTick(dt,t){if(P&&Math.random()<dt*8){const x=P.x+rnd(-12,12),z=P.z+rnd(-9,9);emit(x,gY(x,z)+rnd(2,4),z,{col:pick([0x80b0ff,0xc0a0ff]),spd:.1,up:.1,vy:-1.2,life:1.6,size:.12})}}
function bloodTick(dt,t){if(!A.bats){A.bats=[];for(let i=0;i<7;i++){const b=batMesh();b.userData.c={x:rnd(-A.w/3,A.w/3),z:rnd(-A.d/3,A.d/3),r:rnd(2,6),h:rnd(3.5,6),ph:rnd(0,TAU),s:rnd(1,1.8)};world.add(b);A.bats.push(b)}}
  for(const b of A.bats){const c=b.userData.c,a=t*c.s+c.ph;b.position.set(c.x+Math.cos(a)*c.r,c.h+Math.sin(t*3+c.ph)*.5,c.z+Math.sin(a*1.3)*c.r);b.rotation.y=-a;const f=Math.sin(t*22+c.ph)*.9;b.children[1].rotation.z=f;b.children[2].rotation.z=-f}
  if(A.founts)A.founts.forEach(f=>{if(Math.random()<dt*14)emit(f.position.x+rnd(-.1,.1),f.position.y+2.6,f.position.z+rnd(-.1,.1),{col:0xb00010,col2:0x400004,spd:1.4,vy:3,up:1,life:.7,size:.18,grav:9})});
  if(P&&Math.random()<dt*4){const x=P.x+rnd(-12,12),z=P.z+rnd(-9,9);emit(x,gY(x,z)+5,z,{col:0x9a0010,spd:.1,vy:-5,life:.9,size:.1,grav:4})}}
function batMesh(){const g=new THREE.Group(),m=LM('batb',0x140608,{r:.7}),wm=brMat('batw',()=>new THREE.MeshStandardMaterial({color:0x2a0a0e,side:THREE.DoubleSide,roughness:.8}));g.add(PM(sph(.1,8),m,0,0,0,0,0,0,[1,.9,1.4]));
  [-1,1].forEach(s=>{const w=new THREE.Group();const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(s*.45,.12);sh.lineTo(s*.5,-.05);sh.lineTo(s*.35,-.02);sh.lineTo(s*.25,-.12);sh.lineTo(s*.12,-.04);sh.lineTo(0,-.06);w.add(PM(new THREE.ShapeGeometry(sh),wm,0,0,0,-Math.PI/2));g.add(w)});return g}
function voidTick(dt,t){if(A.eyes)A.eyes.forEach((e,i)=>{const bl=(Math.sin(t*.7+i*3.1)>.96)?.1:1;e.scale.set(1,bl,1)});
  if(P&&Math.random()<dt*9){const a=rnd(0,TAU),r=rnd(2,10);emit(P.x+Math.cos(a)*r,gY(P.x,P.z)+rnd(.2,2.5),P.z+Math.sin(a)*r,{col:pick([0xb050ff,0x5020a0]),spd:0,dx:-Math.sin(a)*1.5,dz:Math.cos(a)*1.5,vy:.3,life:1.4,size:.16})}}
function heartTick(dt,t){A.beatT=(A.beatT??1)-dt;if(A.beatT<=0){const fast=S.boss&&S.boss.type==='firstgod'?(S.boss.phase>=3?.62:S.boss.phase>=2?.8:.95):1.15;A.beatT=fast;
    tone(44,.32,'sine',.22,.6);timers.push({t:.22,fn:()=>tone(38,.4,'sine',.18,.6)});shake(.04);if(A.cracksM)A.cracksM.forEach(c=>c.material.opacity=.6)}
  if(P&&Math.random()<dt*3){const x=P.x+rnd(-12,12),z=P.z+rnd(-9,9);emit(x,gY(x,z)+rnd(.5,3),z,{col:0x6a4a40,spd:.05,up:.05,vy:.05,life:3,size:.12,drag:1})}}
{const _up=update;update=function(dt){_up(dt);if(!A||!S.running)return;const t=performance.now()/1000;
  if(A.env)for(const f of A.env)f(dt,t);waterReact(dt);
  if(A.tz&&A.tz.length&&P){for(const m of mobs){if(m.dead||m.def.prop||m.def.boss)continue;for(const z of A.tz)if(Math.hypot(m.x-z.x,m.z-z.z)<z.r){if(z.k<1)m.slow=Math.max(m.slow,.1);else m.haste=Math.max(m.haste,.1)}}}}}
/* time zones change the hero's speed for one frame at a time */
{const _up=update;update=function(dt){let k=1;if(A&&A.tz&&P)for(const z of A.tz)if(Math.hypot(P.x-z.x,P.z-z.z)<z.r)k*=z.k;
  if(k===1||!P)return _up(dt);const base=P.spdMul,mod=base*k;P.spdMul=mod;_up(dt);if(P&&P.spdMul===mod)P.spdMul=base;
  if(P&&Math.random()<dt*6)emit(P.x,gY(P.x,P.z)+1,P.z,{col:k<1?0xa060ff:0x40e0ff,spd:.5,up:.5,life:.5,size:.25})}}
