/* hv2.js — Thunderer, Geomancer, Aeromancer, Matter Mage, Swordsman rebuilt on the hero kit, after the user's concept sheet. Visual only. */

/* ======================= 6. ГРОМОВЕРЖЕЦЬ ======================= */
hvWrap('zeus',(g,u)=>{
  hvStrip(g);const NV=hmMat('cloth',0x22305a),NV2=hmMat('cloth',0x161c34),COAT=hvTrimCloth(0x22305a,0xa8b8d4,{edges:1}),SL=hmMat('metal',0xb8c4d6),BS=hmMat('dark',0x5a6a8a),LE=hmMat('leather',0x1c1a20),GL=hvGlow(0x6ab8ff,2);
  const B=hvBody(u,{key:'ze',sh:[.245,.14],T:{h:.62,waist:.162,chestW:.218,waistD:.128,chestD:.152,pec:.22},mats:{torso:NV,pel:NV2,thigh:NV2,shin:NV2,boot:LE,upper:NV,fore:NV,hand:hvSkin(0xd2a688),cuff:SL,sole:LE},grip:[false,true],bootH:.62});
  const cy=B.cy;
  /* long navy coat open at the front, silver edges; a high collar, a sash belt */
  hvSkirt(u,COAT,{top:.06,len:.72,rx:.18,rz:.152,flare:1.45,open:1.05,rows:9,seg:30,legR:.098,rep:1});
  hvM(u.chest,hvLathe('zecol',[[.11,.2],[.13,.27],[.15,.33],[.145,.34],[.118,.26],[.1,.2]],24,v=>{if(v.z>0)v.z*=.55}),NV,0,0,-.01);
  for(let k=0;k<2;k++)hvM(u.chest,hvBand(.2+k*.02,.155+k*.015,.012,.007,30,'zet'+k),SL,0,cy+.25+k*.18,0,0,0,0,{ink:false,shadow:false});
  hvM(u.spine,hvBand(.172,.138,.05,.016,28,'zebelt'),LE,0,-.02,0);hvM(u.spine,hvRBox(.07,.06,.02,.01),SL,0,-.02,.14);hvM(u.spine,box(.012,.04,.006),GL,0,-.02,.152,0,0,.5,{ink:false,shadow:false});
  /* blue-steel pauldrons with lightning grooves, glowing bracer bands */
  for(const s of [-1,1]){const pd=hvPauldron(s<0?u.armL:u.armR,s,BS,SL,{r:.11,tilt:.3,lames:2});hvM(pd,box(.006,.08,.006),GL,s*.04,.02,.1,0,0,s*.6,{ink:false,shadow:false});
    const el=s<0?u.elbowL:u.elbowR;for(let k=0;k<2;k++)hvM(el,hvBand(.044,.044,.012,.006,14,'zebr'),GL,0,-.17-k*.07,0,0,0,0,{ink:false,shadow:false})}
  /* head: stern, blue eyes, long blue-black hair swept back by the wind */
  const HP={w:.78,d:.92,jaw:.7,chin:1.1,cheek:1.1,brow:1.2};
  const H=hvHead(u,{key:'ze',size:.13,skin:0xd2a688,shape:HP,face:{skin:0xd2a688,eye:0x4a86c8,brow:0x1a1e2a,look:'stern',stubble:0x2a2a34}});
  const HA=hvHair(0x232a40);hvM(H.root,hvHairCap('ze',HP,{front:.95,side:1.45,back:2.25,puff:1.1,lift:.1}),HA,0,0,0,0,0,0,{ink:false,shadow:false});
  hvLocksAround(H.root,HA,'ze',HP,{a0:1.4,a1:3.14,n:7,th0:1.1,th1:1.5,end:-1.9,r:.18,wave:.08,out:.28,endVar:.25});
  for(let i=0;i<5;i++){const a=(i-2)*.28,P0=hvScalp(.5,Math.PI/2+a,HP,1.14);hvLock(H.root,HA,'zef'+i,[P0,P0.clone().multiplyScalar(1.1).setY(P0.y+.12),hvScalp(.9,Math.PI/2+a*1.4+(a>=0?.3:-.3),HP,1.2),hvScalp(1.3,Math.PI/2+a*1.8+(a>=0?.6:-.6),HP,1.15)],.2,.36,{tip:.04})}
  for(const s of [-1,1])hvChain(u,H.root,HA,{pts:[[s*.35,-.3,-.75],[s*.42,-.9,-.95],[s*.46,-1.5,-1.1],[s*.48,-2.1,-1.2],[s*.5,-2.7,-1.25]],r:t=>lerp(.14,.04,t),flat:.45,stiff:.3,grav:6,avoid:[{o:u.chest,x:0,y:.1,z:0,r:.2}]});
  /* the lightning staff: dark steel shaft, silver bands, a forked head with glowing tips */
  if(u.weapon){const W=u.weapon;hvM(W,cyl(.02,.022,1.25,10),BS,0,.42,0);for(const y of [-.12,.3,.75,1.02])hvM(W,hvBand(.026,.026,.03,.008,12,'zesb'),SL,0,y,0,0,0,0,{ink:false,shadow:false});
    hvM(W,sph(.035,12),SL,0,1.07,0);for(const s of [-1,0,1]){hvM(W,hvTubeG('zefork'+s,[[0,1.08,0],[s*.07,1.15,0],[s*.1,1.22,0],[s*.06,1.3,0]],t=>lerp(.016,.005,t),5,10),SL,0,0,0);hvM(W,oct(.022),GL,s*.06,1.31,0,0,0,0,{ink:false,shadow:false})}}
});

/* ======================= 7. ГЕОМАНТ ======================= */
hvWrap('earth',(g,u)=>{
  hvStrip(g);const BR=hmMat('dark',0x9a7442),BR2=hmMat('dark',0x7a5a34),STN=hmMat('stone',0x7e6e5c),LE=hmMat('leather',0x4a3420),CL=hmMat('cloth',0x5a4a38),LAME=hvLame(0x9a7442,0xd8b060),AMB=hvGlow(0xffa040,1.8);
  const B=hvBody(u,{key:'ea',sh:[.275,.14],T:{h:.64,waist:.195,chestW:.258,waistD:.155,chestD:.182,pec:.32,back:.88},mats:{torso:BR,pel:CL,thigh:CL,shin:CL,boot:BR2,upper:hvSkin(0x8a6648),fore:hvSkin(0x8a6648),hand:hvSkin(0x8a6648),cuff:BR,sole:LE},grip:[false,true],bootH:.68,
    L:{th:.108,kn:.074,an:.052,ua:.078,el:.064,wr:.05,del:.09},handS:1.2,footS:1.2});const cy=B.cy;
  /* bronze breastplate with stone inlays and amber seams; stone pauldrons with rough rocks */
  hvM(u.chest,hvStarG(6,.09,.05,.012),hmMat('gold',0xd8b060),0,.06,.29,-.08,0,0);hvM(u.chest,oct(.03),AMB,0,.06,.305,0,0,0,{ink:false,shadow:false});
  for(let k=0;k<3;k++)hvM(u.chest,hvBand(.21+k*.012,.17+k*.01,.014,.008,30,'eab'+k),hmMat('gold',0xd8b060),0,cy+.14+k*.07,0,0,0,0,{ink:false,shadow:false});
  for(const s of [-1,1]){const pd=hvPauldron(s<0?u.armL:u.armR,s,STN,BR,{r:.15,tilt:.3,lames:2});hvM(pd,dod(.07),STN,s*.03,.1,.0,.3,.5,.2);hvM(pd,dod(.05),STN,s*.08,.06,.07,.5,.2,.4);
    hvM(pd,box(.008,.09,.006),AMB,s*.05,.05,.12,0,0,s*.5,{ink:false,shadow:false});
    const el=s<0?u.elbowL:u.elbowR;hvM(el,hvLimb(.24,.07,.06,1.04,.4,14),BR,0,-.04,0);hvM(el,hvBand(.072,.072,.016,.008,14,'eabr'),hmMat('gold',0xd8b060),0,-.06,0,0,0,0,{ink:false,shadow:false});
    hvM(s<0?u.kneeL:u.kneeR,dod(.075),STN,0,.0,.03,.3,.2,.1)}
  /* bronze faulds in lames, a heavy belt with a stone buckle */
  for(let k=0;k<3;k++)hvSkirt(u,LAME,{top:.08-k*.085,len:.12,rx:.21+k*.012,rz:.17+k*.012,flare:1.08,rows:3,seg:30,legR:.12,rep:1});
  hvM(u.spine,hvBand(.205,.165,.06,.02,28,'eabelt'),LE,0,0,0);hvM(u.spine,dod(.045),STN,0,0,.17,.2,.3,0);
  /* head: bald, weathered stone-brown skin, heavy brow, amber eyes */
  const HP={w:.82,d:.94,jaw:.82,chin:1.2,cheek:1.25,brow:1.8};
  const H=hvHead(u,{key:'ea',size:.132,skin:0x8a6648,shape:HP,neckW:1.35,face:{skin:0x8a6648,eye:0xffa040,glow:0xff9a30,glowI:.9,brow:0x2a1c12,look:'stern',stubble:0x3a2a1c,age:1,
    paint:(g,P)=>{g.strokeStyle='rgba(60,40,25,.45)';g.lineWidth=2;for(const [a,b,c,d] of [[-.5,.4,-.3,.2],[.35,.45,.5,.25],[-.2,-.6,-.05,-.75]]){const [x0,y0]=P(a,b),[x1,y1]=P(c,d);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}}}});
  /* bronze circlet with an amber stone and glowing earth runes on the bald scalp (so the head isn't a plain ball from the top camera) */
  {hvM(H.root,geo('eacirc',()=>hvTubeBuild(Array.from({length:25},(_,i)=>hvScalp(.98,Math.PI/2+i/24*TAU,HP,1.035)),()=>.017,6,64)),BR,0,0,0,0,0,0,{ink:false,shadow:false});
   const gp=hvScalp(.98,Math.PI/2,HP,1.075);hvM(H.root,dod(.026),AMB,gp.x,gp.y,gp.z,0,0,0,{ink:false,shadow:false});
   for(const [ph,d] of [[Math.PI/2,0],[Math.PI/2+1.25,1],[Math.PI/2-1.25,-1],[-Math.PI/2,2]])hvM(H.root,geo('earune'+d,()=>hvTubeBuild([hvScalp(.16,ph,HP,1.012),hvScalp(.42,ph+.22,HP,1.012),hvScalp(.62,ph-.16,HP,1.012),hvScalp(.82,ph+.12,HP,1.012)],t=>.012*(1-t*.35),5,24)),AMB,0,0,0,0,0,0,{ink:false,shadow:false})}
  {const BH=hvHair(0x2a1c12);hvM(H.root,hvBeardG('ea',HP,{len:.16,thick:.08,side:1.6,front:2.02}),BH,0,0,0,0,0,0,{ink:false,shadow:false});hvMustache(H.root,BH,'ea',.2,.1)}
  /* the stone maul: bronze-banded haft, a great rock head with amber runes */
  if(u.weapon){const W=u.weapon;hvM(W,cyl(.032,.036,1.85,10),hmMat('wood',0x4a3020),0,.12,0);for(const y of [-.6,-.1,.5,.95])hvM(W,hvBand(.04,.04,.04,.01,12,'easb'),BR,0,y,0,0,0,0,{ink:false,shadow:false});
    hvM(W,hvRBox(.42,.3,.32,.07),STN,0,1.15,0);hvM(W,hvRBox(.46,.08,.36,.03),BR,0,1.15,0);for(const s of [-1,1]){hvM(W,dod(.08),STN,s*.2,1.22,.05,.3,s,.2);hvM(W,box(.006,.16,.006),AMB,s*.12,1.15,.165,0,0,s*.4,{ink:false,shadow:false})}}
});

/* ======================= 8. АЕРОМАНТКА ======================= */
hvWrap('air',(g,u)=>{
  hvStrip(g);const NV=hmMat('cloth',0x1e2c58),NV2=hmMat('cloth',0x152042),DRESS=hvTrimCloth(0x1e2c58,0xc8d4ec,{edges:1,dots:1}),SKY=hmMat('silk',0x9ad2f4,{side:true}),SL=hmMat('metal',0xd0d8e4),LEG=hmMat('cloth',0xe8ecf4),BT=hmMat('leather',0x1c2440);
  const B=hvBody(u,{key:'ai',sh:[.2,.14],T:{h:.6,waist:.112,chestW:.162,waistD:.096,chestD:.126,pec:.42,back:.86,hipW:.168},mats:{torso:NV,pel:NV2,thigh:LEG,shin:LEG,boot:BT,upper:SKY,fore:hvSkin(0xf0d2c2),hand:hvSkin(0xf0d2c2),cuff:SL,sole:BT},grip:[false,true],bootH:.82,
    L:{th:.088,kn:.056,an:.038,ua:.05,el:.042,wr:.031,del:.058}});const cy=B.cy;
  /* long dress slit at the front, silver embroidery; a silver corset belt */
  hvSkirt(u,DRESS,{top:.05,len:.8,rx:.15,rz:.13,flare:1.5,open:.75,rows:10,seg:30,legR:.09,rep:1});
  hvM(u.spine,hvBand(.122,.104,.07,.012,26,'aicor'),SL,0,.0,0);hvM(u.spine,oct(.02),hmMat('crystal',0x8ad8ff,{ei:.9}),0,.0,.108,0,0,0,{ink:false});
  hvM(u.chest,hvBand(.17,.135,.012,.006,28,'aitr'),SL,0,cy+.48,0,0,0,0,{ink:false,shadow:false});
  /* the sky-blue shawl: a light cape and two ribbons that ride the wind */
  hvCape(u,SKY,{w:.32,wb:.66,len:1.15,top:.23,z:-.13,segX:10,segY:12,fold:.03,folds:4,flare:1.3});
  for(const s of [-1,1])hvChain(u,s<0?u.armL:u.armR,SKY,{pts:[[0,-.02,-.05],[s*.05,-.2,-.12],[s*.08,-.42,-.18],[s*.1,-.64,-.22],[s*.11,-.86,-.24]],r:t=>lerp(.035,.02,t),flat:.25,stiff:.2,grav:3,damp:.94});
  for(const s of [-1,1])hvPauldron(s<0?u.armL:u.armR,s,SL,SL,{r:.075,tilt:.3,lames:1});
  /* head: fair, ice-blue eyes, long silver-white hair */
  const HP={w:.76,d:.9,jaw:.58,chin:.9,cheek:1.05,brow:.85};
  const H=hvHead(u,{key:'ai',size:.122,skin:0xf0d2c2,shape:HP,face:{skin:0xf0d2c2,eye:0x6ac0f4,brow:0xc8ccd8,fem:1,blush:0xf0a0a0,lips:0xc86a78}});
  const HA=hvHair(0xd8dce8);hvM(H.root,hvHairCap('ai',HP,{front:.95,side:1.42,back:2.2,puff:1.1,lift:.08,part:1}),HA,0,0,0,0,0,0,{ink:false,shadow:false});
  hvLocksAround(H.root,HA,'ai',HP,{a0:1.15,a1:1.9,n:4,th0:1.0,th1:1.25,end:-1.6,r:.15,wave:.06,out:.15});
  for(let i=0;i<4;i++){const a=(i-1.5)*.3,P0=hvScalp(.55,Math.PI/2+a,HP,1.12);hvLock(H.root,HA,'aif'+i,[P0,hvScalp(.95,Math.PI/2+a*1.2,HP,1.16),hvScalp(1.2,Math.PI/2+a*1.5+(a>0?.35:-.35),HP,1.12)],.17,.36,{tip:.04})}
  for(let i=0;i<3;i++){const x=(i-1)*.35;hvChain(u,H.root,HA,{pts:[[x,-.1,-.85],[x*1.1,-.9,-1.0],[x*1.15,-1.8,-1.05],[x*1.2,-2.7,-1.0],[x*1.2,-3.6,-.95],[x*1.2,-4.4,-.9]],r:t=>lerp(.2,.05,t),flat:.4,stiff:.32,grav:5,damp:.93,avoid:[{o:u.chest,x:0,y:.05,z:0,r:.18}]})}
  /* a silver fan of wind */
  if(u.weapon){const W=u.weapon;for(let k=0;k<9;k++){const a=(k-4)/4*.6;const r=hvG(W,0,0,0,0,0,-a);hvM(r,box(.006,.33,.004),SL,0,.165,0,0,0,0,{ink:false,shadow:false})}
    hvM(W,geo('aifan2',()=>{const s=new THREE.Shape();s.moveTo(0,0);for(let k=0;k<=16;k++){const a=(k-8)/8*.6;s.lineTo(Math.sin(a)*.34,Math.cos(a)*.34)}s.lineTo(0,0);return new THREE.ShapeGeometry(s)}),SKY,0,0,.003,0,0,0,{ink:false,shadow:false})}
});

/* ======================= 9. МАГ МАТЕРІЇ ======================= */
hvWrap('matter',(g,u)=>{
  hvStrip(g);const PU=hmMat('cloth',0x3c2060),PU2=hmMat('cloth',0x22143a),COAT=hvTrimCloth(0x3c2060,0x9a5ae8,{edges:1}),CR=hmMat('crystal',0x9a50ff,{ei:.6}),GL=hvGlow(0xb070ff,2),LE=hmMat('leather',0x241c26),DK=hmMat('dark',0x4a3a60);
  const B=hvBody(u,{key:'mt',sh:[.238,.14],T:{h:.62,waist:.158,chestW:.212,waistD:.128,chestD:.15,pec:.18},mats:{torso:PU,pel:PU2,thigh:PU2,shin:PU2,boot:LE,upper:PU,fore:PU2,hand:LE,cuff:DK,sole:LE},grip:[false,false],bootH:.6});
  const cy=B.cy;
  /* violet coat with glowing seams, crystal shoulder plates */
  hvSkirt(u,COAT,{top:.06,len:.7,rx:.176,rz:.15,flare:1.42,open:1.0,rows:9,seg:30,legR:.096,rep:1});
  for(const s of [-1,1]){hvM(u.chest,box(.006,.34,.006),GL,s*.07,cy+.26,.155,0,0,0,{ink:false,shadow:false});const ar=s<0?u.armL:u.armR;
    hvM(ar,oct(.09),CR,s*.02,.06,0,0,.3,s*.4,{s:[1.2,.7,1]});hvM(ar,oct(.05),CR,s*.07,.02,.05,.4,.2,s*.6)}
  hvM(u.spine,hvBand(.168,.136,.045,.014,28,'mtbelt'),LE,0,-.02,0);hvM(u.spine,box(.05,.05,.05),CR,0,-.02,.15,.6,.6,0);
  hvMantle(u.chest,PU,'mt',{r0:.1,r1:.25,y0:.25,h:.2,dz:.8});
  /* head: hood up, dark hair, violet eyes */
  const HP={w:.78,d:.92,jaw:.68,chin:1.05,cheek:1.1,brow:1.25};
  const H=hvHead(u,{key:'mt',size:.128,skin:0xc8a088,shape:HP,face:{skin:0xc8a088,eye:0xb070ff,glow:0xa060ff,glowI:1.2,brow:0x1e1622,look:'stern',stubble:0x2a2030,dark:.08}});
  const HA=hvHair(0x221a26);hvM(H.root,hvHairCap('mt',HP,{front:.95,side:1.45,back:2.2,puff:1.07}),HA,0,0,0,0,0,0,{ink:false,shadow:false});
  for(let i=0;i<4;i++){const a=(i-1.5)*.34,P0=hvScalp(.6,Math.PI/2+a,HP,1.1);hvLock(H.root,HA,'mtf'+i,[P0,hvScalp(1.0,Math.PI/2+a*1.3,HP,1.14),hvScalp(1.3,Math.PI/2+a*1.6+(a>0?.3:-.3),HP,1.1)],.16,.36,{tip:.04})}
  hvHood(H,HP,hmMat('cloth',0x34204e,{side:true}),'mt',{open:1.1,k:1.3,peak:.22,low:-1.6});
});

/* ======================= 10. МЕЧНИК ======================= */
hvWrap('sword2',(g,u)=>{
  hvStrip(g);const CO=hmMat('leather',0x3a2a24),CO2=hmMat('leather',0x2a1e1a),RED=hmMat('cloth',0x7a1418,{side:true}),SH=hmMat('cloth',0xdcd6cc),TR=hmMat('cloth',0x2c2826),BT=hmMat('leather',0x3e2a1a),ST=hmMat('metal',0xc8d0d8),GD=hmMat('gold',0xb08a3a);
  const B=hvBody(u,{key:'sw',sh:[.25,.14],T:{h:.62,waist:.165,chestW:.222,waistD:.13,chestD:.155,pec:.24},mats:{torso:CO,pel:TR,thigh:TR,shin:TR,boot:BT,upper:CO,fore:CO2,hand:CO2,cuff:CO2,sole:BT},grip:[true,true],bootH:.66});
  const cy=B.cy;
  /* white shirt open at the neck between the coat fronts */
  hvM(u.chest,hvPlate(.105,.155,.36,1.1,.01,.06,12),SH,0,cy+.42,.0);
  /* long coat with a crimson lining showing at the front */
  hvSkirt(u,CO,{top:.06,len:.78,rx:.18,rz:.152,flare:1.48,open:1.0,rows:9,seg:30,legR:.1,lining:hvLining(0x7a1418,'cloth')});
  hvM(u.chest,hvLathe('swcol',[[.12,.2],[.14,.26],[.16,.31],[.155,.32],[.13,.25],[.11,.2]],24,v=>{if(v.z>0)v.z*=.5}),CO,0,0,-.01);
  hvM(u.chest,geo('swscarf',()=>{const t=new THREE.TorusGeometry(.11,.045,10,24);t.rotateX(Math.PI/2);return t}),RED,0,.24,0);
  /* belts and a shoulder guard */
  hvM(u.spine,hvBand(.175,.142,.045,.014,28,'swbelt'),BT,0,-.02,0);hvBuckle(u.spine,GD,0,-.02,.142,1.1);hvM(u.spine,hvBand(.18,.146,.03,.012,28,'swbelt2',),BT,0,-.09,.0,.0,0,.12);
  hvPauldron(u.armL,-1,CO2,GD,{r:.11,tilt:.32,lames:3});hvStrap(u.chest,BT,'swstr',[[-.2,.2,.06],[-.08,.08,.155],[.08,-.08,.15],[.18,-.2,.08]],.03,.008);
  /* head: dark messy hair, stubble, a steady look */
  const HP={w:.78,d:.92,jaw:.72,chin:1.1,cheek:1.1,brow:1.3};
  const H=hvHead(u,{key:'sw',size:.13,skin:0xc89a7a,shape:HP,face:{skin:0xc89a7a,eye:0x4a3020,brow:0x1a120e,look:'stern',stubble:0x2a1e16}});
  const HA=hvHair(0x221812);hvM(H.root,hvHairCap('sw',HP,{front:.98,side:1.45,back:2.15,puff:1.1,lift:.12}),HA,0,0,0,0,0,0,{ink:false,shadow:false});
  hvLocksAround(H.root,HA,'sw',HP,{a0:1.3,a1:3.14,n:7,th0:1.1,th1:1.5,end:-1.25,r:.16,wave:.07,out:.2});
  for(let i=0;i<6;i++){const a=(i-2.5)*.27,P0=hvScalp(.45,Math.PI/2+a,HP,1.15);hvLock(H.root,HA,'swf'+i,[P0,P0.clone().multiplyScalar(1.12).setY(P0.y+.1),hvScalp(.92,Math.PI/2+a*1.3,HP,1.22),hvScalp(1.22,Math.PI/2+a*1.5+(i%2?.2:-.2),HP,1.14)],.19,.36,{tip:.035})}
  /* the greatsword */
  if(u.weapon)hvSword(u.weapon,{L:1.75,w:.095,gw:.36,gl:.34,gy:.12,steel:ST,gold:GD});
});
