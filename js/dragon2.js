/* ===== ICE DRAGON — the user's detailed overhaul model (Pidzemellia_Ice_Dragon_Overhaul) ===== */
/* lay a y-axis mesh flat and point it along heading ang (radians around y) */
function hzBone(m,x,y,z,ang){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ang;m.position.set(0,0,0);m.rotation.set(Math.PI/2,0,0);g.add(m);return g}
function buildDragonOverhaul(){
  // Frost sovereign: layered anatomical silhouette, articulated wing bones and readable armour.
  const ice=0x789fc8,dark=0x172b48,pale=0xd9f2ff,cry=0x9feaff,steel=0x476d99;
  const g=new THREE.Group();g.rotation.order='YXZ';
  const frostMat=mat(ice,.32,.24,.8),scaleMat=mat(0x456b91,.48,.28,.65),bellyMat=mat(0xb9d4e8,.12,.42,.18);
  const add=(o)=>{g.add(o);return o};
  const body=part(capsule(1.12,2.7,24),ice,0,2.35,0);body.rotation.x=Math.PI/2;body.material=frostMat;body.scale.set(1.18,1,1.08);add(body);
  // Segmented armoured underbelly and rib plates.
  for(let i=0;i<8;i++){const z=1.05-i*.43,w=.76-i*.035;const p=part(box(w,.17,.42),0xb8d3e8,0,1.52,z);p.material=bellyMat;p.rotation.x=-.08;add(p);
    const seam=part(box(w*.82,.025,.035),0x6f94b8,0,1.425,z+.02);add(seam)}
  // Overlapping dorsal scales and crystalline spinal crown.
  for(let row=0;row<3;row++)for(let i=0;i<11;i++){const z=1.35-i*.36,x=(row-1)*.52;const sc=part(dod(.22-(row*.025)),row===1?steel:dark,x,3.05+Math.sin(i*.35)*.12,z);sc.scale.set(.8,1.35,1.55);sc.rotation.x=-.18;add(sc)}
  for(let i=0;i<13;i++){const z=1.75-i*.42,h=.45+Math.sin(i/12*Math.PI)*.52;const sp=glow(cone(.16,h,6),i%2?0x8bcfff:cry,0,3.15+h*.42,z);sp.rotation.x=-.18;add(sp)}
  // Shoulder and flank plates, etched rivets.
  [-1,1].forEach(side=>{for(let i=0;i<5;i++){const z=.9-i*.48;const p=part(dod(.28),i%2?dark:steel,side*(.83+Math.sin(i*.3)*.06),2.45,z);p.scale.set(.72,1.25,1.45);p.rotation.z=side*-.24;add(p)}
    for(let i=0;i<4;i++){const rib=part(capsule(.07,.45),pale,side*(.95+i*.04),2.15-i*.12,1.05-i*.52);rib.rotation.z=side*.75;add(rib)}});
  // Long neck with articulated segments and throat armour.
  const neck=new THREE.Group();neck.position.set(0,2.75,1.55);add(neck);
  const neckJoints=[];
  for(let i=0;i<7;i++){const seg=new THREE.Group();seg.position.set(0,i*.34,i*.29);neck.add(seg);neckJoints.push(seg);
    const r=.58-i*.045;seg.add(part(sph(r,16),i%2?ice:steel));
    seg.add(at(part(box(r*1.35,.13,.16),0xc2dff2),0,-r*.55,.08));
    for(let side of [-1,1])seg.add(at(glow(cone(.07,.34,5),cry),side*r*.78,.12,-.02,0,0,side*.4));}
  // Skull, jaw, muzzle, brow ridges, nostrils, cheek armour and teeth.
  const head=new THREE.Group();head.position.set(0,2.35,2.0);neck.add(head);
  head.add(part(sph(.64,20),ice),at(part(box(.78,.34,.92),ice),0,-.17,.48),at(part(box(.58,.22,.78),dark),0,-.38,.86));
  const muzzle=part(box(.62,.28,.72),0x9cbad3,0,-.23,1.0);muzzle.material=scaleMat;head.add(muzzle);
  const jaw=new THREE.Group();jaw.position.set(0,-.36,.62);head.add(jaw);
  jaw.add(at(part(box(.62,.16,.9),0x253c59),0,-.07,.27),at(part(box(.5,.045,.65),0x75b9df),0,-.13,.3));
  for(let k=-3;k<=3;k++){const x=k*.085;head.add(at(part(cone(.045,.19,5),0xf3fbff),x,-.36,1.22,Math.PI));jaw.add(at(part(cone(.04,.16,5),0xf3fbff),x,.04,.62,Math.PI));}
  [-1,1].forEach(side=>{
    const eye=glow(sph(.105,14),0x4feaff,side*.34,.02,.67);head.add(eye);
    const pupil=part(sph(.035,10),0x061629,side*.34,.02,.755);head.add(pupil);
    const brow=part(box(.34,.12,.24),0x315579,side*.34,.2,.62);brow.rotation.z=side*-.18;head.add(brow);
    const nostril=glow(sph(.045,8),0x5ddcff,side*.18,-.16,1.31);head.add(nostril);
    const horn=part(cone(.17,.95,8),pale,side*.42,.47,-.12);horn.rotation.z=side*-.42;horn.rotation.x=-.18;head.add(horn);
    const cheek=part(dod(.25),steel,side*.52,-.13,.24);cheek.scale.set(.7,1.25,1.35);head.add(cheek);
    for(let i=0;i<3;i++){const barb=glow(cone(.07,.38,5),cry,side*(.55+i*.04),-.22-i*.17,.25-i*.2);barb.rotation.z=side*-.7;head.add(barb)}
  });
  head.add(glow(box(.34,.06,.22),0x5eeaff,0,-.12,1.37));
  const eyeLight=new THREE.PointLight(0x4bdcff,1.8,8);eyeLight.position.set(0,.1,.9);head.add(eyeLight);
  // Wing roots, membranes and five articulated-looking finger spars per side.
  const wings=[],wingFingers=[];
  [-1,1].forEach(side=>{
    const w=new THREE.Group();w.position.set(side*.92,3.15,.25);g.add(w);wings.push(w);
    const membraneShape=new THREE.Shape();membraneShape.moveTo(0,0);membraneShape.lineTo(side*2.0,.38);membraneShape.lineTo(side*4.85,.05);membraneShape.lineTo(side*4.45,-.75);membraneShape.lineTo(side*3.65,-1.45);membraneShape.lineTo(side*2.75,-1.12);membraneShape.lineTo(side*1.9,-1.82);membraneShape.lineTo(side*.95,-1.35);membraneShape.lineTo(0,-.78);membraneShape.closePath();
    const membrane=new THREE.Mesh(new THREE.ShapeGeometry(membraneShape,12),new THREE.MeshStandardMaterial({color:0x5d91bd,roughness:.48,metalness:.18,transparent:true,opacity:.83,side:THREE.DoubleSide,emissive:0x123b66,emissiveIntensity:.7}));membrane.rotation.x=-Math.PI/2;membrane.castShadow=true;w.add(membrane);
    const root=hzBone(part(capsule(.16,2.2),dark),side*.9,0,-.05,side*.55+Math.PI/2*side);w.add(root);
    const fingers=[];
    for(let i=0;i<5;i++){const f=new THREE.Group();f.position.set(side*(.15+i*.12),0,-.08);const len=1.35+i*.55;const ang=Math.atan2(side*(.45+i*.72),-len*.76);const bone=hzBone(part(capsule(.055,Math.hypot(.9+i*1.44,len*.76)),i%2?steel:dark),side*(.45+i*.72)/2,0,-len*.38,ang);f.add(bone);
      const tip=hzBone(glow(cone(.075,.32,5),cry),side*(.45+i*.72),0,-len*.76,ang);f.add(tip);
      const vein=hzBone(part(cyl(.018,.012,len*.72,5),0xb8eaff),side*(.25+i*.42)/2,.015,-len*.36,ang*.8);f.add(vein);w.add(f);fingers.push(f)}
    wingFingers.push(fingers);
    const wrist=glow(cone(.12,.55,5),cry,side*4.8,0,-.2);w.add(wrist);
  });
  // Four powerful articulated legs with layered greaves and hooked talons.
  const legs=[];
  const makeLeg=(x,z,front)=>{const hip=new THREE.Group();hip.position.set(x,1.72,z);g.add(hip);legs.push(hip);
    hip.add(part(sph(front?.48:.58,16),ice,0,-.05,0));
    const thigh=part(capsule(front?.3:.38,front?.68:.82),ice,0,-.52,.04);thigh.rotation.x=-.12;hip.add(thigh);
    const knee=part(dod(.28),steel,0,-.93,.16);knee.scale.set(1.15,1.25,1.1);hip.add(knee);
    hip.add(part(capsule(.23,.48),dark,0,-1.18,.08));
    const foot=new THREE.Group();foot.position.set(0,-1.43,.34);hip.add(foot);foot.add(part(sph(.34,12),ice,0,0,.1));
    for(let k=-1;k<=1;k++){const claw=part(cone(.09,.43,6),pale,k*.2,-.08,.42);claw.rotation.x=Math.PI/2.5;foot.add(claw);foot.add(metal(sph(.045,8),0x91b8d5,k*.2,.04,.22))}
    for(let k=-1;k<=1;k++)hip.add(at(part(box(.12,.36,.2),steel),k*.2,-.5,.25,0,0,k*.18));
    return hip};
  const fl=makeLeg(-.92,1.12,true),fr=makeLeg(.92,1.12,true),bl=makeLeg(-.95,-1.12,false),br=makeLeg(.95,-1.12,false);
  // Segmented articulated tail with crystalline blade tip.
  const tail=new THREE.Group();tail.position.set(0,2.35,-1.75);g.add(tail);const tailSegs=[];let parent=tail;
  for(let i=0;i<9;i++){const seg=new THREE.Group();seg.position.set(0,-.025,-.43);parent.add(seg);tailSegs.push(seg);const r=.52-i*.045;
    const s=part(sph(r,14),i%2?ice:dark);s.scale.set(1,.92,1.35);seg.add(s);
    const dorsal=glow(cone(.12,.46-i*.025,5),cry,0,r*.78,-.04);dorsal.rotation.x=-.15;seg.add(dorsal);
    for(let side of [-1,1])seg.add(at(part(dod(.11),steel),side*r*.72,0,-.05,0,0,side*.3));parent=seg;}
  const blade=glow(cone(.34,1.35,5),cry,0,0,-.78);blade.rotation.x=Math.PI;parent.add(blade);
  // Ice crystal mantle around shoulders and chest core.
  for(let side of [-1,1])for(let i=0;i<4;i++){const p=glow(cone(.18-i*.018,.62-i*.06,6),i%2?0x83d9ff:0xcaf5ff,side*(.88+i*.08),2.85-i*.25,1.15-i*.5);p.rotation.z=side*-.35;add(p)}
  const core=glow(dod(.48),0x57ddff,0,2.18,1.18);core.scale.set(.9,1.2,.7);add(core);
  const coreRing=new THREE.Mesh(new THREE.TorusGeometry(.62,.045,8,32),new THREE.MeshBasicMaterial({color:0xb8f4ff,transparent:true,opacity:.8}));coreRing.position.set(0,2.18,1.2);add(coreRing);
  const cl=new THREE.PointLight(0x55cfff,2.5,20);cl.position.set(0,2.35,1.7);add(cl);
  g.userData={wings,wingFingers,head,neck,neckJoints,tail,tailSegs,jaw,core,coreRing,legs,legL:fl,legR:fr,armL:bl,armR:br,quad:1,dragon:1};
  g.scale.setScalar(1.95);return g;
}

/* pick which dragon to build: the classic one or the user's overhaul (test switch on the title screen) */
const _buildDragonClassic=buildDragon;
buildDragon=function(){return window.DRAGON_MODEL==='overhaul'?buildDragonOverhaul():(typeof buildFrostDragon==='function'?buildFrostDragon():_buildDragonClassic())};
