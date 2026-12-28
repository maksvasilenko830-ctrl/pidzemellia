/* hv3.js — Exile, Mechanic, Vampire, Werewolf rebuilt on the hero kit, after the user's concept sheet. Visual only. */

/* a curved hook blade along +y from the grip, bending toward +x (chain blades, claw swords) */
function hvHookBlade(par,o={}){const g=hvG(par,0,0,0),L=o.L||.6,c=o.c||.18,st=o.steel||hmMat('metal',0xc8d0d8),gr=o.grip||hmMat('leather',0x3a2a20),tr=o.trim||hmMat('dark',0x8a6a3a);
  const bl=geo('hvhook'+[L,c],()=>{const s=new THREE.Shape(),w=.05;s.moveTo(-w/2,0);s.quadraticCurveTo(-w*.6+c*.2,L*.6,c,L);s.quadraticCurveTo(c*.45+w*.2,L*.55,w/2,0);s.closePath();
    const e=new THREE.ExtrudeGeometry(s,{depth:.004,bevelEnabled:true,bevelThickness:.006,bevelSize:.012,bevelSegments:1,curveSegments:12});e.translate(0,0,-.002);e.computeVertexNormals();return e});
  hvM(g,bl,st,0,.06,0);hvM(g,hvRBox(.08,.022,.034,.008),tr,0,.05,0);hvM(g,hvLimb(.14,.016,.018,1.06,.5,10),gr,0,.04,0);hvM(g,tor(.018,.006,TAU,5,12),tr,0,-.11,0,Math.PI/2,0,0,{ink:false});return g}

/* ======================= 11. ВИГНАНЕЦЬ ======================= */
hvWrap('exile',(g,u)=>{
  hvStrip(g);const GY=hmMat('cloth',0x55555e,{side:true}),GY2=hmMat('cloth',0x3a3a42,{side:true}),DK=hmMat('cloth',0x26262c),LE=hmMat('leather',0x3e3026),BZ=hmMat('dark',0x9a7a4a),CH=hmMat('dark',0x6a6a70);
  const B=hvBody(u,{key:'ex',sh:[.238,.14],T:{h:.62,waist:.158,chestW:.212,waistD:.128,chestD:.15,pec:.16},mats:{torso:DK,pel:DK,thigh:DK,shin:DK,boot:LE,upper:DK,fore:LE,hand:LE,cuff:BZ,sole:LE},grip:[true,true],bootH:.6});
  const cy=B.cy;
  /* layered rags: a ragged coat, a wrapped sash, straps with bronze buckles */
  hvSkirt(u,GY2,{top:.05,len:.6,rx:.178,rz:.15,flare:1.4,open:1.2,jag:.35,rows:8,seg:30,legR:.098,seed:5});
  hvM(u.spine,hvBand(.165,.135,.08,.016,28,'exsash'),GY,0,.0,0);for(const y of [-.03,.04])hvM(u.spine,hvBand(.17,.14,.018,.01,28,'exstr'+y),LE,0,y,0);hvBuckle(u.spine,BZ,.05,-.03,.138,1);
  hvStrap(u.chest,LE,'exs1',[[-.2,.2,.06],[-.08,.06,.155],[.08,-.1,.15],[.18,-.22,.08]],.03,.008);hvStrap(u.chest,LE,'exs2',[[.2,.2,.06],[.08,.06,.155],[-.08,-.1,.15],[-.18,-.22,.08]],.03,.008);
  hvBuckle(u.chest,BZ,0,-.02,.162,1.1);
  for(const s of [-1,1]){const pd=hvPauldron(s<0?u.armL:u.armR,s,LE,BZ,{r:.1,tilt:.3,lames:2});const el=s<0?u.elbowL:u.elbowR;for(let k=0;k<4;k++)hvM(el,hvBand(.047,.047,.018,.008,12,'exwr'+k),GY,0,-.06-k*.05,0,0,k*.4,.12,{shadow:false})}
  /* grey cloak: mantle, ragged cape, the hood up and a cloth mask */
  hvMantle(u.chest,GY,'ex',{r0:.1,r1:.28,y0:.26,h:.26,dz:.8});
  hvCape(u,GY2,{w:.4,wb:.7,len:1.0,top:.23,z:-.15,segX:10,segY:12,fold:.03,folds:5});
  const HP={w:.78,d:.92,jaw:.7,chin:1.05,cheek:1.05,brow:1.35};
  const H=hvHead(u,{key:'ex',size:.128,skin:0x9a7a62,shape:HP,face:{skin:0x9a7a62,eye:0x8a9aa0,brow:0x1e1a18,look:'stern',mask:0x2a2a30,dark:.25,scar:true}});
  hvM(H.root,hvBeardG('exmask',HP,{len:.05,thick:.06,side:1.6,front:1.88,mouthW:0}),GY2,0,0,0);
  hvHood(H,HP,hmMat('cloth',0x4a4a52,{side:true}),'ex',{open:1.0,k:1.32,peak:.3,low:-1.75});
  /* chain blades: hooked steel with a short chain from the pommel */
  for(const [w,s] of [[u.weapon,1],[u.weapon2,-1]]){if(!w)continue;hvHookBlade(w,{L:.62,c:.2,trim:BZ});const ch=hvG(w,0,-.12,0);hvLinks(ch,CH,[[0,0,0],[.02,-.08,.02],[.03,-.16,.0],[.01,-.24,-.02]],.014)}
});

/* ======================= 12. МЕХАНІК ======================= */
hvWrap('mech',(g,u)=>{
  hvStrip(g);const CO=hmMat('leather',0x5c3a22),CO2=hmMat('leather',0x3e2818),SH=hmMat('cloth',0x8a7a5a),TR=hmMat('cloth',0x4a3c2c),BS=hmMat('gold',0xb88a3a),STL=hmMat('dark',0x5a5e66),TEAL=hmMat('crystal',0x40d0c0,{ei:.5}),WD=hmMat('wood',0x5a3a22);
  const B=hvBody(u,{key:'me',sh:[.25,.14],T:{h:.62,waist:.172,chestW:.222,waistD:.14,chestD:.16,pec:.2},mats:{torso:SH,pel:TR,thigh:TR,shin:TR,boot:CO2,upper:CO,fore:CO,hand:CO2,cuff:BS,sole:CO2},grip:[false,true],bootH:.62});
  const cy=B.cy;
  /* leather coat over a work shirt, an apron of tools, brass fittings */
  hvM(u.chest,hvPlate(.2,.16,.5,4.2,.012,.04,24,'mevest'),CO,0,cy+.3,0,0,Math.PI,0);
  hvSkirt(u,CO,{top:.05,len:.52,rx:.18,rz:.152,flare:1.35,open:1.25,rows:7,seg:30,legR:.1});
  hvM(u.spine,hvBand(.18,.148,.05,.016,28,'mebelt'),CO2,0,-.02,0);hvBuckle(u.spine,BS,0,-.02,.148,1.2);
  hvPouch(u.spine,CO2,BS,.17,-.05,.06,1,.9);hvPouch(u.spine,CO2,BS,-.16,-.05,.07,.9,-.9);hvM(u.spine,hvRBox(.03,.16,.02,.008),STL,.12,-.12,.1,0,0,.2);
  hvStrap(u.chest,CO2,'mes1',[[-.18,.22,.08],[-.1,.05,.165],[-.06,-.15,.16]],.03,.008);hvStrap(u.chest,CO2,'mes2',[[.18,.22,.08],[.1,.05,.165],[.06,-.15,.16]],.03,.008);
  for(const s of [-1,1])hvM(u.chest,sph(.016,8),BS,s*.08,.0,.168,0,0,0,{ink:false});
  /* the brass arm on the left: plates, pistons, a heavy fist */
  {const el=u.elbowL;hvM(el,hvLimb(.28,.06,.054,1.04,.4,14),BS,0,-.02,0);for(const s of [-1,1])hvM(el,cyl(.008,.008,.22,6),STL,s*.045,-.14,.03,0,0,0,{ink:false,shadow:false});
    hvPauldron(u.armL,-1,BS,STL,{r:.11,tilt:.3,lames:2})}
  hvPauldron(u.armR,1,CO2,BS,{r:.095,tilt:.3,lames:2});
  /* backpack: a boiler with pipes and a gear (the gear anchor keeps turning if the old code turns it) */
  const bp=hvG(u.chest,0,.02,-.19);hvM(bp,hvRBox(.26,.3,.14,.03),CO2,0,0,0);hvM(bp,cyl(.07,.07,.28,14),BS,0,.02,-.04,0,0,Math.PI/2);
  for(const s of [-1,1])hvM(bp,hvTubeG('mepipe'+s,[[s*.08,.14,0],[s*.1,.24,.02],[s*.12,.3,.08],[s*.13,.32,.16]],()=>.014,6,10),STL,0,0,0);
  const gearP=u.gear||bp;hvM(gearP===bp?bp:gearP,geo('megear',()=>{const s=new THREE.Shape();for(let i=0;i<=24;i++){const a=i/24*TAU,r=i%2?.075:.06;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
    const e=new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false});e.translate(0,0,-.01);return e}),BS,0,gearP===bp?.05:0,gearP===bp?-.085:0);
  /* head: short brown hair, a trimmed beard, brass goggles on the forehead */
  const HP={w:.8,d:.93,jaw:.76,chin:1.1,cheek:1.15,brow:1.3};
  const H=hvHead(u,{key:'me',size:.13,skin:0xc8966c,shape:HP,face:{skin:0xc8966c,eye:0x5a3a20,brow:0x3a2416,look:'smirk',stubble:0x4a3020}});
  const HA=hvHair(0x4a2e1c);hvM(H.root,hvHairCap('me',HP,{front:1.0,side:1.5,back:2.15,puff:1.08,lift:.06}),HA,0,0,0,0,0,0,{ink:false,shadow:false});
  hvM(H.root,hvBeardG('me',HP,{len:.12,thick:.07,side:1.55,front:2.02}),HA,0,0,0,0,0,0,{ink:false,shadow:false});hvMustache(H.root,HA,'me',.18,.06);
  hvM(H.root,geo('megstrap',()=>{const g=new THREE.TorusGeometry(1.08,.05,6,40);g.rotateX(Math.PI/2);g.scale(.8,1,.93);return g}),CO2,0,.42,0,-.25,0,0);
  for(const s of [-1,1]){const gg=hvG(H.root,s*.3,.5,.78,-.55,0,0);hvM(gg,cyl(.2,.2,.18,16),BS,0,0,0,Math.PI/2,0,0);hvM(gg,cyl(.16,.16,.02,16),TEAL,0,0,.1,Math.PI/2,0,0,{ink:false})}
  /* the brass pistol: barrel forward (+z), a drum, a wooden grip */
  if(u.weapon){const W=u.weapon;hvM(W,cyl(.026,.03,.42,12),BS,0,.0,.25,Math.PI/2,0,0);hvM(W,cyl(.045,.045,.09,10),STL,0,.0,.07,Math.PI/2,0,0);hvM(W,hvRBox(.04,.15,.06,.012),WD,0,-.1,-.02,.35,0,0);
    for(const z of [.18,.38])hvM(W,hvBand(.033,.033,.02,.008,12,'mebb'+z),STL,0,0,z,Math.PI/2,0,0,{ink:false,shadow:false});hvM(W,oct(.016),TEAL,0,.035,.33,0,0,0,{ink:false})}
});

/* ======================= 13. ВАМПІР ======================= */
hvWrap('vamp',(g,u)=>{
  hvStrip(g);const BK=hmMat('silk',0x1a161e,{side:true}),BK2=hmMat('cloth',0x141218),RED=hmMat('silk',0x9a1424,{side:true}),VST=hmMat('silk',0x4a0c18),WH=hmMat('silk',0xe8e2dc),SL=hmMat('metal',0xc8ccd4),BT=hmMat('leather',0x121014),RUBY=hmMat('crystal',0xff2a40,{ei:.8});
  const B=hvBody(u,{key:'va',sh:[.235,.14],T:{h:.62,waist:.15,chestW:.205,waistD:.124,chestD:.148,pec:.2},mats:{torso:VST,pel:BK2,thigh:BK2,shin:BK2,boot:BT,upper:BK,fore:BK,hand:hvSkin(0xe6dcd8),cuff:WH,sole:BT},grip:[false,true],bootH:.7});
  const cy=B.cy;
  /* the cravat and a ruby pin; the coat's black lapels over the vest */
  hvM(u.chest,hvLathe('vacrav',[[.0001,.2],[.05,.19],[.06,.12],[.045,.05],[.0001,.04]],12,v=>{v.z*=.6}),WH,0,0,.12);hvM(u.chest,oct(.018),RUBY,0,.12,.165,0,0,0,{ink:false});
  for(const s of [-1,1])hvM(u.chest,hvPlate(.2,.155,.42,.85,.012,.05,10),BK,0,cy+.36,0,0,s*.75,0);
  /* long coat with a red lining, the great collar standing behind the head */
  hvSkirt(u,hmMat('silk',0x1a161e),{top:.06,len:.88,rx:.176,rz:.15,flare:1.55,open:1.0,rows:10,seg:30,legR:.098,backLen:.08,lining:hvLining(0x9a1424)});
  hvM(u.chest,hvLathe('vacol3',[[.12,.21],[.145,.27],[.17,.32],[.19,.36],[.185,.37],[.16,.32],[.135,.27],[.11,.21]],28,v=>{const r=Math.hypot(v.x,v.z)||1;v.y+=(v.y-.2)*.7*Math.max(0,-v.z/r);v.z*=v.z>0?.8:1.05},Math.PI*.2,Math.PI*1.6),RED,0,0,-.02);
  hvM(u.spine,hvBand(.158,.13,.035,.012,28,'vabelt'),BT,0,-.02,0);hvM(u.spine,hvRBox(.05,.04,.016,.008),SL,0,-.02,.13);
  for(let k=0;k<3;k++)hvM(u.chest,sph(.01,8),SL,.03,cy+.2+k*.07,.15,0,0,0,{ink:false,shadow:false});
  /* head: pale, red eyes, fangs, black hair slicked back with a widow's peak */
  const HP={w:.76,d:.92,jaw:.66,chin:1.15,cheek:1.2,brow:1.15};
  const H=hvHead(u,{key:'va',size:.128,skin:0xe6dcd8,shape:HP,face:{skin:0xe6dcd8,eye:0xff2a3a,glow:0xff2030,glowI:.9,brow:0x141018,look:'smirk',lips:0x8a2a34,fangs:1,slit:1}});
  const HA=hvHair(0x141118);hvM(H.root,hvHairCap('va',HP,{front:.88,side:1.42,back:2.15,puff:1.06}),HA,0,0,0,0,0,0,{ink:false,shadow:false});
  for(let i=0;i<7;i++){const a=(i-3)*.3,P0=hvScalp(.75,Math.PI/2+a,HP,1.07);hvLock(H.root,HA,'vab'+i,[P0,hvScalp(.4,Math.PI/2+a*.6,HP,1.1),hvScalp(.6,-Math.PI/2+a*.5,HP,1.1),hvScalp(1.3,-Math.PI/2+a*.6,HP,1.08),hvScalp(1.7,-Math.PI/2+a*.5,HP,1.04)],.15,.42,{tip:.05})}
  /* the rapier: a silver cup guard, a ruby pommel */
  if(u.weapon){const W=u.weapon;hvM(W,geo('varap',()=>new THREE.CylinderGeometry(.004,.011,1.1,6)),SL,0,.67,0);hvM(W,geo('vacup',()=>{const s=new THREE.SphereGeometry(.075,16,8,0,TAU,0,Math.PI*.45);s.rotateX(Math.PI);return s}),SL,0,.12,0,Math.PI,0,0);
    hvM(W,hvLimb(.12,.014,.016,1.06,.5,10),BT,0,.11,0);hvM(W,oct(.024),RUBY,0,-.03,0,0,0,0,{ink:false});hvM(W,hvTubeG('vaknuck',[[0,.1,.07],[.0,.03,.1],[0,-.03,.04]],()=>.006,5,10),SL,0,0,0)}
});

/* ======================= 14. ПЕРЕВЕРТЕНЬ ======================= */
hvWrap('wolf',(g,u)=>{
  hvStrip(g);const FUR=hmMat('fur',0x8a8478),FUR2=hmMat('fur',0x5e584e),LE=hmMat('leather',0x4a3020),LE2=hmMat('leather',0x2e2016),TR=hmMat('cloth',0x3a2e26),SK=hvSkin(0xb88664),BN=hmMat('bone',0xe0d8c4),AMB=hvGlow(0xffb030,1.4);
  const B=hvBody(u,{key:'wo',sh:[.26,.14],T:{h:.62,waist:.172,chestW:.235,waistD:.138,chestD:.165,pec:.34},mats:{torso:SK,pel:TR,thigh:TR,shin:TR,boot:FUR2,upper:SK,fore:SK,hand:SK,cuff:LE,sole:LE2},grip:[false,true],bootH:.5,
    L:{th:.1,kn:.068,an:.048,ua:.072,el:.058,wr:.044,del:.084}});const cy=B.cy;
  /* a leather harness over the bare chest, fur kilt, wrapped forearms, bone talismans */
  hvStrap(u.chest,LE,'wos1',[[-.22,.22,.06],[-.1,.06,.17],[.06,-.12,.165],[.18,-.25,.09]],.035,.009);hvStrap(u.chest,LE,'wos2',[[.22,.22,.06],[.1,.06,.17],[-.06,-.12,.165],[-.18,-.25,.09]],.035,.009);
  hvM(u.chest,sph(.03,10),BN,0,-.03,.172,0,0,0,{s:[1,1.2,.6]});
  for(const s of [-1,1]){hvM(u.chest,sph(.05,12),SK,s*.076,.072,.13,0,0,s*.16,{s:[1.75,.72,.5]})}
  hvSkirt(u,FUR,{top:.06,len:.36,rx:.18,rz:.15,flare:1.3,rows:5,seg:28,legR:.11,jag:.3,seed:3});
  hvM(u.spine,hvBand(.18,.148,.055,.018,28,'wobelt'),LE2,0,-.01,0);hvM(u.spine,hvRBox(.06,.06,.02,.01),BN,0,-.01,.15);
  for(const s of [-1,1]){const el=s<0?u.elbowL:u.elbowR;for(let k=0;k<4;k++)hvM(el,hvBand(.052,.052,.02,.008,12,'wowr'+k),LE,0,-.1-k*.045,0,0,k*.5,.1,{shadow:false})}
  /* the wolf pelt: a fur cape whose head is worn as a hood */
  /* the pelt lies over the shoulders and the back and is open at the front, so the bare chest shows (no band across it) */
  {const mg=hvLathe('mantlewo2',[[.115,.285],[.16,.255],[.29,.19],[.325,.1],[.31,.02]],30,v=>{v.z*=.84;if(v.z<0)v.z*=1.1},1.05,TAU-2.1);hvM(u.chest,mg,FUR,0,0,0);hvM(u.chest,mg,hvLining(0x5e584e,'fur'),0,0,0,0,0,0,{ink:false,shadow:false})}
  hvCape(u,hmMat('fur',0x7a7468,{side:true}),{w:.46,wb:.7,len:.95,top:.24,z:-.17,segX:12,segY:10,fold:.06,folds:6,curl:.04});
  const HP={w:.8,d:.93,jaw:.78,chin:1.12,cheek:1.2,brow:1.5};
  const H=hvHead(u,{key:'wo',size:.132,skin:0xb88664,shape:HP,face:{skin:0xb88664,eye:0xffb030,glow:0xffa020,glowI:.8,brow:0x2a1c12,look:'stern',stubble:0x3a2818,
    paint:(g,P)=>{g.strokeStyle='rgba(150,25,20,.75)';g.lineWidth=5;g.lineCap='round';for(const s of [-1,1])for(let k=0;k<3;k++){const [x0,y0]=P(s*(.28+k*.07),-.02),[x1,y1]=P(s*(.36+k*.07),-.3);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}}}});
  const HA=hvHair(0x3a2818);hvM(H.root,hvHairCap('wo',HP,{front:1.0,side:1.5,back:2.2,puff:1.08}),HA,0,0,0,0,0,0,{ink:false,shadow:false});
  hvLocksAround(H.root,HA,'wo',HP,{a0:1.4,a1:3.14,n:6,th0:1.15,th1:1.5,end:-1.5,r:.17,wave:.08,out:.22});
  /* a short rough beard and a drooping moustache: a hardened hunter, not a boy */
  hvM(H.root,hvBeardG('wo',HP,{len:.075,thick:.055,side:1.56,front:1.98}),HA,0,0,0,0,0,0,{ink:false,shadow:false});hvMustache(H.root,HA,'wo',.17,.07);
  /* the wolf's head over the hood: skull cap, snout above the brow, ears, fangs */
  {const wh=hvG(H.root,0,.55,-.05);hvM(wh,hvHoodG('wohood',HP,{open:1.05,k:1.22,peak:.12,low:-1.3}),FUR,0,-.55,.05);
    hvM(wh,geo('wosnout',()=>{const s=new THREE.SphereGeometry(1,16,12),P=s.attributes.position,v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);if(v.z>0)v.z*=1.9;v.y*=v.z>0?1-v.z*.18:1;P.setXYZ(i,v.x,v.y,v.z)}s.computeVertexNormals();return s}),FUR,0,.42,.62,-.25,0,0,{s:[.38,.3,.42]});
    hvM(wh,sph(.09,10),hmMat('dark',0x1a1414),0,.36,1.36,0,0,0,{s:[1.2,.8,1],ink:false});
    for(const s of [-1,1]){hvM(wh,cone(.16,.4,6),FUR,s*.5,.85,-.1,-.2,0,s*-.35);hvM(wh,cone(.045,.2,5),BN,s*.22,.18,1.0,Math.PI+.25,0,0,{ink:false,shadow:false});hvM(wh,sph(.06,8),AMB,s*.24,.6,.92,0,0,0,{ink:false,shadow:false})}}
  /* the curved claw blade */
  if(u.weapon)hvHookBlade(u.weapon,{L:.66,c:.26,trim:BN,grip:LE2});
});

/* ======================= the werewolf form (V): a hunched grey beast on two legs, like the concept ======================= */
function hvWerewolf(){const d={hip:1.12,spine:.12,chest:.42,neck:.2,head:.14,legX:.17,thigh:.5,shin:.58,shX:.36,shY:.2,upper:.42,fore:.44};
  const R=r2Skeleton(d),g=R.g,u=R.u;u.cls='wolf';u.style='wolf';u.hvDyn=[];u.ww=1;
  const FUR=hmMat('fur',0x6c665e),FUR2=hmMat('fur',0x4a4540),FUR3=hmMat('fur',0x9e978c),PAD=hmMat('leather',0x2a2424),CLAW=hmMat('bone',0xeae2cc),LE=hmMat('leather',0x3a2618),EYE=hvGlow(0xffb030,2.4),RED=hmMat('cloth',0x8a2a2a);
  /* hunch: the upper body tips forward from the waist; the arms get a counter-tilt so they hang in front, the head looks ahead */
  const hA=hvG(u.chest,0,-.5,0,.32,0,0),hB=hvG(hA,0,.5,0);
  for(const b of [u.armL,u.armR]){const base=hvG(hB,b.position.x,b.position.y,b.position.z,-.36,0,0);u.chest.remove(b);b.position.set(0,0,0);base.add(b)}
  u.chest.remove(u.neck);hB.add(u.neck);u.neck.position.set(0,.25,.13);
  const cy=-(d.chest+d.spine)+.02;
  hvM(u.hips,sph(1,18),FUR2,0,.02,0,0,0,0,{s:[.22,.16,.18]});
  hvM(hB,hvTorsoG('ww',{h:.78,waist:.21,chestW:.36,waistD:.17,chestD:.27,pec:.45,back:.98,shDrop:1.3}),FUR,0,cy,0);
  hvM(hB,sph(1,16),FUR2,0,.14,-.12,0,0,0,{s:[.3,.22,.2]});hvM(hB,sph(1,14),FUR3,0,-.02,.15,0,0,0,{s:[.21,.25,.12]});
  for(const s of [-1,1])hvM(hB,sph(1,14),FUR,s*.3,.17,0,0,0,0,{s:[.15,.12,.15]});
  hvM(u.neck,hvLimb(.3,.12,.15,1,.3,14),FUR,0,.18,.0,-.35,0,0);
  for(let i=0;i<15;i++){const a=(i/14-.5)*Math.PI*1.45,x=Math.sin(a)*.25,z=Math.cos(a)*.19-.04;hvLock(hB,i%4?FUR2:FUR,'wwm'+i,[[x*.8,.34,z*.8],[x*1.15,.3,z*1.2],[x*1.3,.16,z*1.35],[x*1.25,0,z*1.3]],.07,.5,{tip:.012,ink:true})}
  /* head: long skull, snout with a black nose, a jaw that opens to bite, fangs, ears, glowing eyes */
  const hd=hvG(u.head,0,.04,.04,-.28,0,0);hd.scale.setScalar(1.12);hvM(hd,sph(1,18),FUR,0,.02,0,0,0,0,{s:[.16,.15,.18]});
  hvM(hd,geo('wwsnout',()=>{const s=new THREE.SphereGeometry(1,16,12),P=s.attributes.position,v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);if(v.z>0){v.z*=2.2;v.x*=1-v.z*.18;v.y*=1-v.z*.22}P.setXYZ(i,v.x,v.y,v.z)}s.computeVertexNormals();return s}),FUR,0,-.03,.12,.08,0,0,{s:[.1,.085,.13]});
  hvM(hd,sph(.035,10),PAD,0,-.01,.405,0,0,0,{s:[1.3,.9,1],ink:false});
  const jaw=hvG(hd,0,-.07,.08);hvM(jaw,geo('wwjaw',()=>{const s=new THREE.SphereGeometry(1,14,10),P=s.attributes.position,v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);if(v.z>0){v.z*=2.3;v.x*=1-v.z*.2}P.setXYZ(i,v.x,v.y,v.z)}s.computeVertexNormals();return s}),FUR2,0,-.01,.06,0,0,0,{s:[.075,.04,.11]});
  hvM(jaw,box(.08,.01,.18),RED,0,.02,.12,0,0,0,{ink:false,shadow:false});
  for(const s of [-1,1]){hvM(hd,cone(.014,.07,5),CLAW,s*.045,-.08,.3,Math.PI,0,0,{ink:false,shadow:false});hvM(jaw,cone(.011,.05,5),CLAW,s*.035,.03,.22,0,0,0,{ink:false,shadow:false});
    hvM(hd,sph(.022,10),EYE,s*.075,.05,.16,0,0,0,{s:[1.2,.8,1],ink:false,shadow:false});hvM(hd,box(.07,.016,.04),FUR2,s*.07,.08,.16,0,0,s*.35,{ink:false,shadow:false});
    hvM(hd,geo('wwear',()=>{const c=new THREE.ConeGeometry(.055,.17,6);c.scale(1,1,.5);return c}),FUR,s*.1,.17,-.04,-.35,0,-s*.3);
    for(let k=0;k<3;k++)hvLock(hd,FUR3,'wwck'+s+k,[[s*.13,-.02-k*.03,.06],[s*.19,-.05-k*.04,.02],[s*.22,-.1-k*.04,-.03]],.035,.5,{tip:.008})}
  u.jaw=jaw;u.hvDyn.push({tick(dt,S){const wa=S?(S.wa||0):0,t=performance.now()/1000;jaw.rotation.x=.1+.55*wa+.04*Math.sin(t*3.1)}});
  /* arms: heavy fur, big paws with bone claws */
  for(const s of [-1,1]){const ar=s<0?u.armL:u.armR,el=s<0?u.elbowL:u.elbowR,hn=s<0?u.handL:u.handR;
    hvM(ar,sph(.13,14),FUR,0,0,0,0,0,0,{s:[1.1,1.05,1.1]});hvM(ar,hvLimb(d.upper,.115,.085,1.15,.3,14),FUR,0,0,0);hvM(el,sph(.09,12),FUR2,0,0,0);hvM(el,hvLimb(d.fore,.092,.065,1.16,.25,14),FUR,0,0,0);
    for(let k=0;k<3;k++)hvLock(el,FUR3,'wwel'+s+k,[[0,-.02-k*.05,-.07],[s*.02,-.08-k*.05,-.13],[s*.03,-.16-k*.05,-.15]],.035,.5,{tip:.008});
    const p=hvG(hn,0,0,0);hvM(p,hvRBox(.12,.13,.07,.03),FUR2,0,-.06,0);
    for(let f=0;f<4;f++){const fx=(f-1.5)*.03;const fg=hvG(p,fx,-.12,.01,.35,0,0);hvM(fg,hvLimb(.08,.016,.013,1,.4,8),FUR2,0,0,0,0,0,0,{shadow:false});hvM(fg,cone(.012,.07,5),CLAW,0,-.11,.012,Math.PI-.4,0,0,{ink:false,shadow:false})}
    const th=hvG(p,-s*.06,-.05,.03,-.3,0,s*.6);hvM(th,hvLimb(.06,.016,.013,1,.4,8),FUR2,0,0,0,0,0,0,{shadow:false});hvM(th,cone(.011,.06,5),CLAW,0,-.09,.01,Math.PI-.4,0,0,{ink:false,shadow:false})}
  /* legs: thick thighs, long shanks, paws */
  for(const s of [-1,1]){const lg=s<0?u.legL:u.legR,kn=s<0?u.kneeL:u.kneeR,ft=s<0?u.footL:u.footR;
    hvM(lg,hvLimb(d.thigh,.17,.11,1.2,.3,14),FUR,0,0,0);for(let k=0;k<3;k++)hvLock(kn,FUR2,'wwkn'+s+k,[[s*.03*(k-1),.02,-.08],[s*.04*(k-1),-.06,-.13],[s*.05*(k-1),-.14,-.13]],.035,.5,{tip:.008});hvM(kn,sph(.1,12),FUR,0,0,0);hvM(kn,hvLimb(d.shin,.095,.06,1.12,.22,14),FUR2,0,0,0);
    const pw=hvG(ft,0,.03,.04);hvM(pw,hvRBox(.15,.07,.24,.03),FUR2,0,0,.04);for(let f=0;f<4;f++)hvM(pw,cone(.013,.07,5),CLAW,(f-1.5)*.035,-.015,.18,Math.PI/2+.25,0,0,{ink:false,shadow:false})}
  /* torn kilt, a strap left over from the man, the bushy tail */
  hvSkirt(u,LE,{top:.05,len:.32,rx:.24,rz:.2,flare:1.25,rows:5,seg:28,legR:.15,jag:.4,seed:9});
  hvM(u.spine,hvBand(.24,.2,.05,.016,28,'wwbelt'),LE,0,.0,0);
  hvChain(u,u.hips,FUR,{pts:[[0,.06,-.2],[0,.04,-.45],[0,-.08,-.7],[0,-.26,-.9],[0,-.46,-1.02],[0,-.66,-1.08]],r:t=>lerp(.09,.045,t)*(1+.75*Math.sin(Math.min(1,t*1.15)*Math.PI)),n:9,m:20,stiff:.35,grav:6,damp:.92,ink:true});
  g.updateMatrixWorld(true);return g}
{const _bw=buildWerewolfForm;buildWerewolfForm=function(){try{return hvWerewolf()}catch(e){console.error('hv werewolf',e);return _bw()}}}
