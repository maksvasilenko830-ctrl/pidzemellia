/* ===== CREATURE DETAIL PASS — applied to every mob, elite and boss at spawn =====
   Details are parented to the right bones (arms, knees, head, tail) so they move with the animation. */
function finishCreature(g,type){
  const u=g.userData;if(!u||u.finished)return g;u.finished=1;
  const add=(p,...o)=>{(p||g).add(...o);return o[0]};
  const ice=type&&type.indexOf('ice')===0||type==='frostWolf';
  /* ----- goblins & the warchief ----- */
  if(['goblin','gobArcher','iceGoblin','iceGobArcher','warchief'].includes(type)){
    const plate=ice?0x9fc6dc:0x6a5c4a,lea=ice?0xdfe6ee:0x5a3a22,bone=0xe2d8c0;
    [u.armL,u.armR].forEach((a,i)=>{const s=i?1:-1;
      const p=metal(dome(.1,10),plate,0,.02,0);p.scale.set(1.25,.7,1.05);p.rotation.z=-s*.35;a.add(p);
      a.add(part(cyl(.068,.06,.12,8),lea,0,-.32,0));
      if(!type.includes('Archer'))a.add(at(metal(cone(.03,.1,5),plate),s*.07,.07,0,0,0,-s*.9))});
    // bone necklace with fangs, ragged loincloth, wrapped shins
    add(g,at(part(tor(.17,.016,TAU,4,14),bone),0,.92,.16,Math.PI/2+.5));
    for(let i=0;i<5;i++){const a=(i-2)*.38;add(g,at(part(cone(.02,.08,4),0xf6f0dc),Math.sin(a)*.16,.86-Math.abs(i-2)*.01,.17+Math.cos(a)*.05,Math.PI))}
    for(let i=0;i<3;i++)add(g,at(part(box(.09,.16+i%2*.05,.02),i%2?0x4a3220:0x5e4228),-.09+i*.09,.34,.17,0,0,(i-1)*.12));
    [u.legL,u.legR].forEach(l=>l.add(part(cyl(.075,.07,.1,8),lea,0,-.3,0)));
    if(type.includes('Archer')){add(g,at(part(cyl(.06,.05,.42,8),0x5a3a1a),.1,.8,-.22,0,0,.35));for(let k=0;k<3;k++)add(g,part(box(.03,.08,.005),k%2?0xd0d0d0:0xa02020,.06+k*.025,1.03,-.22))}
    if(u.head)add(u.head,at(part(box(.12,.02,.01),0x2a1a0a),0,.2,.2));
  }
  /* ----- skeletons ----- */
  if(type==='skelWarrior'||type==='skelArcher'||type==='shaman'){
    const rust=0x6a4a30;
    if(u.armR){const p=metal(dome(.1,10),rust,.02,.03,0);p.scale.set(1.2,.7,1);p.rotation.z=-.4;u.armR.add(p);u.armR.add(at(metal(cone(.025,.09,4),rust),.08,.08,0,0,0,-.9))}
    add(g,at(part(box(.24,.32,.02),0x3a2a22),0,1.0,-.16,.1));
    add(g,at(part(box(.2,.1,.02),0x4a3a2a),0,.85,.17));
    add(g,glow(sph(.05,8),type==='shaman'?0x40ff80:0xff4030,0,1.2,0));
    [u.legL,u.legR].forEach(l=>l&&l.add(at(metal(dome(.06,8),rust),0,-.44,.05,Math.PI/2)));
    if(type==='shaman'){for(let i=0;i<6;i++){const a=i/6*TAU;add(g,glow(box(.06,.06,.01),0x40ff80,Math.sin(a)*.33,.6+i%2*.25,Math.cos(a)*.33)).rotation.y=a}
      add(g,at(part(tor(.17,.018,TAU,4,14),0xe2d8c0),0,1.38,.05,Math.PI/2+.3))}
  }
  /* ----- wolves, bears ----- */
  if(type==='wolf'||type==='frostWolf'){
    const fur=type==='frostWolf'?0xe8f0f7:0x5a5a62;
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2,x=Math.cos(a)*.27,z=Math.sin(a)*.28+.3;const p=part(cone(.075,.24,5),fur,x,.9+(i%3)*.07,z);p.rotation.z=Math.cos(a)*.6;p.rotation.x=Math.sin(a)*.5;add(g,p)}
    for(let i=0;i<5;i++)add(g,at(part(cone(.05,.16,4),fur),0,1.04-i*.02,.15-i*.17,-.3));
    if(u.head){for(let k=-1;k<=1;k+=2){add(u.head,at(part(cone(.018,.07,4),0xfaf6ea),k*.05,-.13,.3,Math.PI))}add(u.head,at(part(box(.02,.12,.01),0x3a2a2a),.08,.08,.2,0,0,.4))}
    [u.legL,u.legR,u.armL,u.armR].forEach(l=>{if(!l)return;for(let k=-1;k<=1;k++)l.add(at(part(cone(.015,.06,3),0x222222),k*.03,-.7,.1,Math.PI/2))});
  }
  if((type==='fatBear'||type==='bear3')&&!u.v2){
    const fur=type==='bear3'?0xe8f0f7:0x6a4a30;
    for(let i=0;i<14;i++){const a=i/14*TAU;const p=part(cone(.14,.4,5),fur,Math.cos(a)*.95,1.9+Math.sin(i*2.3)*.2,Math.sin(a)*1.2);p.rotation.z=Math.cos(a)*.9;p.rotation.x=Math.sin(a)*.8;add(g,p)}
    [u.legL,u.legR,u.armL,u.armR].forEach(l=>{if(!l)return;for(let k=-1;k<=1;k++)l.add(at(part(cone(.04,.18,4),0x222222),k*.12,-.75,.35,Math.PI/2))});
    if(type==='bear3'&&u.heads)u.heads.forEach(h=>{[-1,1].forEach(s=>h.add(at(part(cone(.045,.16,4),0xffffff),s*.09,-.2,.48,Math.PI)));h.add(at(part(box(.02,.18,.01),0x8a2020),.18,.15,.36,0,0,.5))});
    if(type==='fatBear')add(g,at(part(box(.4,.05,.02),0x3a2214),.5,2.1,.9,0,.6,.5));
  }
  /* ----- yeti & troll ----- */
  if(type==='yeti'){
    for(let i=0;i<12;i++){const a=i/12*TAU;add(g,at(part(cone(.1,.3,5),0xf4f8fc),Math.cos(a)*.62,1.3+Math.sin(i*1.9)*.35,Math.sin(a)*.5,Math.sin(a)*.6,0,-Math.cos(a)*.6))}
    [u.armL,u.armR].forEach(a=>{for(let k=-1;k<=1;k++)a.add(at(part(cone(.035,.16,4),0x30404a),k*.08,-1.05,.12,Math.PI/2))});
    for(let i=0;i<4;i++)add(g,glow(oct(.09),0x9fe8ff,(i-1.5)*.2,1.9,-.45));
  }
  if(type==='troll'){
    for(let i=0;i<6;i++)add(g,at(glow(oct(.1),0x9fe8ff),(i%3-1)*.22,1.35+Math.floor(i/3)*.2,-.4,0,0,0,[1,2.2,1]));
    [u.elbowL,u.elbowR].forEach(el=>el&&el.add(part(cyl(.1,.09,.1,8),0x5a4a3a,0,-.14,0)));
    if(u.head)add(u.head,at(part(cone(.06,.22,6),0xfaf6ea),-.09,-.12,.22,-.6),at(part(cone(.06,.22,6),0xfaf6ea),.09,-.12,.22,-.6));
  }
  /* ----- scarab, scorpion ----- */
  if(type==='scarab'){
    for(let i=0;i<5;i++){const z=-.28+i*.14;const seam=metal(tor(.33-Math.abs(i-2)*.02,.016,Math.PI,5,18),0x5ac0c4,0,.32,z);add(g,seam)}
    add(g,at(metal(cone(.04,.22,5),0xd4a017),-.1,.48,.55,-.9),at(metal(cone(.04,.22,5),0xd4a017),.1,.48,.55,-.9));
  }
  if(type==='scorpion'&&!u.v2){
    for(let i=0;i<5;i++){const p=metal(dome(.5,12),i%2?0x9c5421:0xd38a38,0,1.18-i*.03,.9-i*.42);p.scale.set(.95-i*.07,.35,.55);add(g,p)}
    [-1,1].forEach(s=>{for(let i=0;i<3;i++)add(g,at(metal(cone(.06,.2,5),0x42240f),s*(.95+i*.09),.98,1.5-i*.18,0,0,-s*.8))});
    if(u.tail)for(let i=0;i<5;i++)u.tail.add(at(metal(cone(.05,.18,5),0xe3a34c),0,.25+i*.3,-.2-i*.12,-.4));
    if(u.head)[-1,1].forEach(s=>u.head.add(at(part(cone(.05,.25,5),0x42240f),s*.12,-.1,.15,1.6,0,s*.3)));
  }
  /* ----- ent / ancient oak ----- */
  if((type==='treant'||type==='ent')&&!u.v2){
    const big=type==='treant';
    for(let i=0;i<9;i++){const a=i/9*TAU;const p=flat(dod(.17),i%2?0x5c4428:0x7c5c32,Math.cos(a)*.44,.5+(i%3)*.55,Math.sin(a)*.4);p.scale.set(.7,1.6,.55);add(g,p)}
    for(let i=0;i<6;i++)add(g,flat(ico(.14,0),0x4a8a2a,Math.cos(i*1.3)*.42,.9+i*.3,Math.sin(i*1.3)*.4));
    for(let i=0;i<5;i++)add(g,glow(sph(.05,8),big?0xffa53a:0xd8ff60,(i-2)*.15,2.2+(i%2)*.2,.44));
    if(u.armL)[u.armL,u.armR].forEach((a,i)=>{const s=i?1:-1;for(let k=0;k<3;k++)a.add(at(flat(cone(.04,.28,4),0x3a2a1a),s*(.2+k*.08),-.4-k*.25,.1,0,0,-s*1.2));a.add(flat(ico(.18,0),0x3f7a2a,s*.25,-.1,0))});
    if(big)for(let i=0;i<8;i++)add(g,at(glow(oct(.06),0xff8a20),rnd(-.4,.4),rnd(.4,2),rnd(.3,.5)));
  }
  /* ----- sand worm ----- */
  if(type==='worm'&&!u.v2){
    (u.segs||[]).forEach((seg,i)=>{for(let k=0;k<6;k++){const a=k/6*TAU,r=(.75-i*.05)*.95;const sp=part(cone(.05,.18,4),0x8a6030,Math.cos(a)*r,seg.position.y,seg.position.z+Math.sin(a)*r*.8);sp.rotation.z=-Math.cos(a)*1.4;sp.rotation.x=Math.sin(a)*1.4;add(g,sp)}});
    if(u.head){for(let i=0;i<14;i++){const a=i/14*TAU;u.head.add(at(part(cone(.03,.16,4),0xfff0d8),Math.cos(a)*.3,.3+Math.sin(a)*.07,Math.sin(a)*.3*.9+.12,.5+Math.PI))}
      [-1,1].forEach(s=>u.head.add(glow(sph(.06,8),0xff3030,s*.32,.1,.2)))}
  }
  /* ----- ice dragon: wing spars and veins, tail ridge, claws ----- */
  if(type==='dragon'&&!u.dragon){
    (u.wings||[]).forEach((w,idx)=>{const s=idx===0?-1:1;
      for(let i=1;i<=4;i++){const rib=metal(cyl(.022,.014,1.1+i*.45,5),0x3c739f,s*(.45+i*.78),.02,-.35-i*.12);rib.rotation.z=-s*.22+Math.PI/2*0;rib.rotation.x=Math.PI/2;rib.rotation.z=s*(.2+i*.12);w.add(rib)}
      for(let i=0;i<5;i++){const v=part(box(.02,.02,.8),0x6ba8d0,s*(.7+i*.65),.015,-.55-i*.18);v.rotation.y=s*.25;w.add(v)}});
    if(u.tail)for(let i=0;i<6;i++){const r=metal(cone(.09,.38,5),0xc8eaff);r.position.set(0,-.04-i*.1,-.5-i*.55);r.rotation.x=-.6;u.tail.add(r)}
    [u.legL,u.legR,u.armL,u.armR].forEach(l=>{if(l)l.add(metal(dome(.22,10),0x477da9,0,-.35,.15))});
  }
  return g;
}

/* ===== merged "fur coat": hundreds of little tufts in ONE mesh (one draw call) ===== */
let FURM=null;
function furMat(){if(!FURM){FURM=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95,metalness:0});CACHED.add(FURM)}return FURM}
function furCoat(n,cx,cy,cz,rx,ry,rz,size,cols,o={}){
  /* each tuft is a flattened, elongated shingle lying on the surface and combed backwards/down */
  const b0=new THREE.IcosahedronGeometry(size,0),base=b0.index?b0.toNonIndexed():b0;base.scale(1,.32,1.9);base.translate(0,size*.05,size*.75);
  const bp=base.attributes.position,cnt=bp.count;const P=new Float32Array(n*cnt*3),C=new Float32Array(n*cnt*3);
  const m4=new THREE.Matrix4(),v=new THREE.Vector3(),nrm=new THREE.Vector3(),t=new THREE.Vector3(),b=new THREE.Vector3(),comb=new THREE.Vector3(0,-(o.down??.45),-1),col=new THREE.Color();
  let seed=Math.abs(Math.round(o.seed||7))%2147483646+1,guard=0;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<n;i++){let dx,dy,dz;do{dx=R()*2-1;dy=R()*2-1;dz=R()*2-1}while((dx*dx+dy*dy+dz*dz>1||dy<(o.minY??-.2)||(o.noFront&&dz>.55&&dy<.4))&&++guard<100000);
    nrm.set(dx/rx,dy/ry,dz/rz).normalize();const d=new THREE.Vector3(dx,dy,dz).normalize();const px=cx+d.x*rx*.97,py=cy+d.y*ry*.97,pz=cz+d.z*rz*.97;
    t.copy(comb).addScaledVector(nrm,-comb.dot(nrm));if(t.lengthSq()<1e-4)t.set(1,0,0);t.normalize();b.crossVectors(nrm,t).normalize();
    const s=.75+R()*.55,lift=.15+R()*.25;
    m4.makeBasis(b.clone().multiplyScalar(s),nrm.clone().multiplyScalar(s).addScaledVector(t,0),t.clone().multiplyScalar(s).addScaledVector(nrm,lift*s));m4.setPosition(px,py,pz);
    col.setHex(cols[Math.floor(R()*cols.length)]);
    for(let k=0;k<cnt;k++){v.fromBufferAttribute(bp,k).applyMatrix4(m4);const j=(i*cnt+k)*3;P[j]=v.x;P[j+1]=v.y;P[j+2]=v.z;C[j]=col.r;C[j+1]=col.g;C[j+2]=col.b}}
  base.dispose();const geo2=new THREE.BufferGeometry();geo2.setAttribute('position',new THREE.BufferAttribute(P,3));geo2.setAttribute('color',new THREE.BufferAttribute(C,3));geo2.computeVertexNormals();
  const m=new THREE.Mesh(geo2,furMat());m.castShadow=true;return m;
}
function clawSet(parent,x,y,z,n,len,col=0x1a1612,spread=.12){for(let k=0;k<n;k++){const c=part(cone(len*.22,len,5),col,x+(k-(n-1)/2)*spread,y,z);c.rotation.x=Math.PI/2+.5;parent.add(c)}}

/* ---------- SANDWORM (mini-boss): ribbed body, belly plates, three-petal toothed maw ---------- */
function buildWorm(){
  const g=new THREE.Group(),skin=0xb88850,skin2=0x9c6c38,ridge=0x6a4420,belly=0xc8a46a;const segs=[];
  let y=0,z=0;
  for(let i=0;i<9;i++){const r=.82-i*.045;const s=part(sph(r,16),i%2?skin:skin2,0,y,z);s.scale.set(1,.72,1);g.add(s);segs.push(s);
    g.add(at(part(tor(r*.9,.045,TAU,5,20),ridge),0,y+r*.5,z,Math.PI/2+.1*i/8));
    const bp=part(box(r*.62,r*.42,.1),belly,0,y+.02,z+r*.92);bp.rotation.x=-.2;g.add(bp);
    for(let k=0;k<5;k++){const a=-Math.PI*.15-k/4*Math.PI*.7;const sp=part(cone(.06,.22,4),0x5a3a18,Math.cos(a)*r*.95,y+r*.3,z+Math.sin(a)*r*.95);sp.rotation.set(Math.sin(a)*-1.1,0,-Math.cos(a)*1.1);g.add(sp)}
    y+=.5-i*.012;z+=.02+i*.045}
  const head=new THREE.Group();head.position.set(0,y+.15,z+.15);head.rotation.x=.45;
  head.add(part(cyl(.72,.6,.5,18),skin),at(part(tor(.68,.08,TAU,5,22),ridge),0,.24,0,Math.PI/2));
  const throat=new THREE.Mesh(cyl(.5,.12,.6,16),new THREE.MeshStandardMaterial({color:0x5a0a0a,emissive:0x3a0404,roughness:.7,side:THREE.DoubleSide}));throat.position.y=.05;head.add(throat);
  for(let ring=0;ring<3;ring++)for(let i=0;i<14;i++){const a=i/14*TAU+ring*.2,r=.46-ring*.11;const t=part(cone(.035,.16,4),0xfff4dc,Math.cos(a)*r,.18-ring*.13,Math.sin(a)*r);t.rotation.set(Math.sin(a)*-1.9,0,Math.cos(a)*1.9);head.add(t)}
  const petals=[];for(let p=0;p<3;p++){const a=p/3*TAU;const pv=new THREE.Group();pv.position.set(Math.cos(a)*.62,.22,Math.sin(a)*.62);pv.rotation.y=-a+Math.PI/2;
    const sl=part(box(.72,.65,.1),skin2,0,.32,0);pv.add(sl,at(part(cone(.36,.32,4),skin2),0,.8,0,0,Math.PI/4),at(part(box(.5,.06,.12),ridge),0,.2,0));
    for(let k=0;k<4;k++)pv.add(at(part(cone(.045,.2,4),0xfff4dc),-.21+k*.14,.35+k%2*.25,-.1,-Math.PI/2));
    head.add(pv);petals.push(pv)}
  petals.forEach(pv=>{pv.rotation.order='YXZ';pv.rotation.x=.55});
  [-1,1].forEach(s=>head.add(glow(sph(.07,8),0xff4020,s*.5,-.1,.55)));
  g.add(head);g.userData={segs,head,petals,v2:1};g.scale.setScalar(1.1);return g;
}

/* ---------- FAT BEAR (mini-boss): shaggy coat, big muzzle, paws with claws, arrow stuck in his back ---------- */
function buildFatBear(white){
  const fur=white?0xe8ecf0:0x6a4a30,fur2=white?0xd0dae4:0x5a3c24,fur3=white?0xf6f8fb:0x7a5638,muzzle=white?0xd8dde2:0xa8845a,dark=0x1a1210;
  const g=new THREE.Group();
  const body=part(sph(1.2,22),fur,0,1.4,0);body.scale.set(1.15,1,1.35);g.add(body);
  g.add(furCoat(420,0,1.45,-.05,1.33,1.02,1.58,.15,[fur,fur2,fur3,fur2],{minY:-.35,noFront:1,seed:11}));
  const belly=part(sph(.95,16),muzzle,0,1.15,.62);belly.scale.set(1,.9,.62);g.add(belly);
  const head=new THREE.Group();head.position.set(0,2.15,1.4);
  head.add(part(sph(.52,18),fur));
  head.add(furCoat(60,0,0,-.05,.55,.52,.5,.13,[fur,fur2,fur3],{minY:-.6,noFront:1,seed:5,comb:.9}));
  const mz=part(capsule(.2,.22,10),muzzle,0,-.12,.45);mz.rotation.x=Math.PI/2;head.add(mz);
  head.add(part(sph(.1,10),dark,0,-.06,.72),at(part(box(.18,.025,.02),dark),0,-.24,.62));
  for(let k=-1;k<=1;k+=2)head.add(at(part(cone(.025,.08,4),0xf8f0e0),k*.07,-.28,.6,Math.PI));
  [-1,1].forEach(s=>{head.add(part(sph(.06,8),dark,s*.19,.1,.43),part(sph(.018,6),0xffffff,s*.19+.02,.12,.48),at(part(box(.13,.035,.04),fur2),s*.2,.19,.44,0,0,s*.25));
    const ear=part(sph(.16,10),fur,s*.36,.4,0);ear.scale.z=.6;head.add(ear,at(part(sph(.09,8),0x8a5a50),s*.36,.4,.07,0,0,0,[1,1,.4]))});
  const leg=(x,z,front)=>{const h=new THREE.Group();h.position.set(x,.85,z);h.add(part(capsule(.31,.38,10),fur,0,-.32,0));
    h.add(furCoat(26,0,-.2,0,.33,.35,.33,.11,[fur,fur2],{minY:-.3,seed:3+Math.round(x*10+z)}));
    const paw=part(sph(.32,10),fur2,0,-.68,.1);paw.scale.set(1,.55,1.2);h.add(paw,at(part(sph(.15,8),0x2a1c16),0,-.78,.25,0,0,0,[1,.4,1]));clawSet(h,0,-.72,.46,4,.16,0xe8dcc0,.11);return h};
  const fl=leg(-.68,.8),fr=leg(.68,.8),bl=leg(-.68,-.78),br=leg(.68,-.78);
  g.add(fl,fr,bl,br,part(sph(.22,8),fur2,0,1.75,-1.62));
  // broken arrow stuck in the back + an old scar
  g.add(at(part(cyl(.025,.025,.9,6),0x6a4a28),.45,2.55,-.3,-.5,0,.3),at(part(box(.12,.18,.01),0xe8e0d0),.62,2.92,-.48,-.5,0,.3),at(part(box(.5,.05,.02),0x3a2214),-.55,2.1,.95,0,-.6,.5));
  g.userData={legL:fl,legR:fr,armL:bl,armR:br,head,quad:1,v2:1};g.scale.setScalar(1.35);return g;
}

/* ---------- THREE-HEADED FROST BEAR (boss): frosted coat, ice armor, snarling heads ---------- */
function buildBear3(){
  const fur=0xf0f4f8,fur2=0xd6e0ea,fur3=0xffffff,dark=0x101418,ice=0x9fe8ff;
  const g=new THREE.Group();
  const body=part(sph(1.1,22),fur,0,1.6,0);body.scale.set(1.2,1,1.5);g.add(body);
  g.add(furCoat(260,0,1.65,-.05,1.3,1.03,1.62,.2,[fur,fur2,fur3,0xc8d4e2],{minY:-.35,noFront:1,seed:21}));
  // ice armor growing out of the spine and shoulders
  for(let i=0;i<9;i++){const h=.45+Math.sin(i/8*Math.PI)*.55;const c=glow(cone(.13+h*.1,h,5),ice,(i%2?.18:-.18),2.55+h*.35-Math.abs(i-4)*.05,1.1-i*.33);c.rotation.x=-.3;c.rotation.z=(i%2?-.25:.25);g.add(c)}
  [-1,1].forEach(s=>{for(let k=0;k<3;k++){const c=glow(oct(.22-k*.04),ice,s*(1.05+k*.08),2.1+k*.15,.75-k*.25);c.scale.y=2;c.rotation.z=-s*.6;g.add(c)}});
  const heads=[];
  [-1,0,1].forEach(s=>{const n=new THREE.Group();n.position.set(s*.75,2.2,1.3);n.rotation.y=s*.35;
    n.add(at(part(capsule(.3,.5,10),fur),0,.1,0,.9));n.add(furCoat(30,0,.15,.05,.36,.42,.4,.12,[fur,fur2,fur3],{minY:-.4,seed:31+s*7}));
    const h=new THREE.Group();h.position.set(0,.35,.45);
    h.add(part(sph(.42,16),fur));h.add(furCoat(34,0,.02,-.06,.43,.42,.4,.1,[fur,fur2,fur3],{minY:-.5,noFront:1,seed:41+s*3,comb:.9}));
    const mz=part(capsule(.17,.18,10),fur2,0,-.08,.36);mz.rotation.x=Math.PI/2;h.add(mz,part(sph(.085,8),dark,0,-.04,.58));
    [-1,1].forEach(e=>{h.add(glow(sph(.065,8),0xff2020,e*.16,.12,.32),at(part(box(.14,.035,.04),fur2),e*.17,.2,.34,0,0,e*-.35));const ear=part(sph(.13,8),fur,e*.28,.32,0);ear.scale.z=.6;h.add(ear)});
    const jaw=new THREE.Group();jaw.position.set(0,-.22,.28);jaw.add(part(box(.28,.07,.32),fur2,0,-.02,0),at(part(box(.22,.04,.24),0x8a2020),0,.03,0));
    for(let k=0;k<4;k++)jaw.add(at(part(cone(.022,.08,4),0xffffff),-.09+k*.06,.07,.12));h.add(jaw);h.userData.jaw=jaw;
    for(let k=-1;k<=1;k+=2)h.add(at(part(cone(.03,.13,4),0xffffff),k*.08,-.14,.47,Math.PI));
    n.add(h);g.add(n);heads.push(h)});
  const leg=(x,z)=>{const h=new THREE.Group();h.position.set(x,1.0,z);h.add(part(capsule(.32,.5,10),fur,0,-.45,0));h.add(furCoat(30,0,-.3,0,.34,.45,.34,.11,[fur,fur2,fur3],{minY:-.4,seed:7+Math.round(x*10+z*3)}));
    const paw=part(sph(.34,10),fur2,0,-.9,.12);paw.scale.set(1,.55,1.2);h.add(paw);clawSet(h,0,-.94,.5,4,.18,0x1a2430,.12);
    h.add(glow(oct(.1),ice,.25,-.2,.2));return h};
  const fl=leg(-.75,.85),fr=leg(.75,.85),bl=leg(-.75,-.9),br=leg(.75,-.9);
  g.add(fl,fr,bl,br,part(sph(.24,8),fur2,0,1.9,-1.78));
  g.userData={legL:fl,legR:fr,armL:bl,armR:br,heads,quad:1,v2:1};g.scale.setScalar(1.7);return g;
}

/* ---------- GIANT SCORPION (boss): segmented carapace, jointed legs, two-jaw pincers, venom stinger ---------- */
function buildScorpion(){
  const shell=0xc8782a,shell2=0xa85e1e,dark=0x5a3010,edge=0xe8a050,g=new THREE.Group();
  const sh=(c)=>mat(c,0,.32,.35);
  const body=part(sph(.9,18),shell,0,.9,.3);body.material=sh(shell);body.scale.set(1.15,.48,1.3);g.add(body);
  // overlapping dorsal plates
  for(let i=0;i<6;i++){const p=part(dome(.62-i*.03,14),i%2?shell2:shell,0,1.1-i*.02,1.05-i*.48);p.material=sh(i%2?shell2:shell);p.scale.set(1.25-i*.06,.42,.62);g.add(p);
    g.add(at(metal(tor(.6-i*.03,.025,Math.PI,4,16),edge),0,1.1-i*.02,1.05-i*.48-.05,0,0,0,[1.25-i*.06,.42,1]))}
  for(let i=0;i<3;i++){const s=part(sph(.72-i*.1,14),i%2?shell2:shell,0,.92,-1.35-i*.55);s.material=sh(i%2?shell2:shell);s.scale.set(1.1,.45,1);g.add(s)}
  // tail: chain of armored segments with spikes, ending in a glowing stinger
  const tail=new THREE.Group();tail.position.set(0,1,-2.4);g.add(tail);
  let py=0,pz=0;for(let i=0;i<6;i++){const a=.35+i*.45;py+=Math.sin(a)*.5;pz+=Math.cos(a)*-.5+.05;const r=.33-i*.03;
    const s=part(capsule(r,r*.9,12),i%2?shell2:shell,0,py,pz);s.material=sh(i%2?shell2:shell);s.rotation.x=-a+Math.PI/2;tail.add(s);
    tail.add(at(metal(tor(r*1.02,.03,TAU,4,14),edge),0,py,pz,-a+Math.PI/2+Math.PI/2));
    tail.add(at(metal(cone(.05,.2,5),dark),0,py+r*.9,pz-.05,-.4))}
  const bulb=part(sph(.3,14),shell,0,py+.15,pz+.3);bulb.material=sh(shell);tail.add(bulb,at(glow(sph(.18,10),0x80ff40),0,py+.12,pz+.42));
  const sting=glow(cone(.1,.7,10),0x80ff40,0,py+.05,pz+.75);sting.rotation.x=2.2;tail.add(sting);
  // pincers: arm segments + fixed upper jaw + hinged lower jaw
  [-1,1].forEach(s=>{const c=new THREE.Group();c.position.set(s*.75,.95,1.05);
    c.add(at(part(capsule(.13,.5,10),shell),s*.22,0,.3,Math.PI/2,0,-s*.5),part(sph(.17,10),dark,s*.42,0,.6));
    c.add(at(part(capsule(.15,.42,10),shell2),s*.5,0,.95,Math.PI/2,0,s*.15));
    const hand=part(sph(.3,14),shell,s*.52,.02,1.35);hand.material=sh(shell);hand.scale.set(.9,.75,1.2);c.add(hand);
    const up=part(cone(.13,.7,8),shell2,s*.62,.06,1.85);up.rotation.set(Math.PI/2,0,-s*.25);c.add(up);
    const lo=part(cone(.11,.6,8),dark,s*.4,-.04,1.8);lo.rotation.set(Math.PI/2,0,s*.35);c.add(lo);
    for(let k=0;k<3;k++)c.add(at(part(cone(.03,.09,4),0xf0e0c0),s*(.5+k*.03),-.02,1.6+k*.12,0,0,s*Math.PI/2));
    g.add(c)});
  // eight jointed legs
  const legs=[];for(let i=0;i<8;i++){const s=i<4?-1:1,z=.75-(i%4)*.42;const l=new THREE.Group();l.position.set(s*.85,.9,z);
    const up=part(capsule(.07,.5,8),shell,s*.3,.15,0);up.rotation.z=-s*1.0;up.material=sh(shell);
    const kn=part(sph(.09,8),dark,s*.55,.32,0);const lo=part(cone(.06,.9,6),shell2,s*.8,-.12,0);lo.rotation.z=Math.PI-s*.35;
    l.add(up,kn,lo,at(metal(cone(.03,.12,4),dark),s*.88,-.6,0,0,0,Math.PI));l.rotation.y=s*((i%4)-1.5)*.2;g.add(l);legs.push(l)}
  // head: eight eyes, mandibles
  const head=new THREE.Group();head.position.set(0,1.05,1.25);
  [[-.16,.1,0,.075],[.16,.1,0,.075],[-.06,.17,.05,.05],[.06,.17,.05,.05],[-.25,.05,-.05,.04],[.25,.05,-.05,.04],[-.3,0,-.12,.035],[.3,0,-.12,.035]].forEach(e=>head.add(glow(sph(e[3],8),0xff2020,e[0],e[1],e[2])));
  [-1,1].forEach(s=>{head.add(at(part(cone(.05,.25,5),dark),s*.1,-.08,.2,1.7,0,s*.35),at(part(cone(.03,.14,4),0xf0e0c0),s*.12,-.12,.32,1.6,0,s*.2))});
  g.add(head);
  g.userData={tail,legs,head,v2:1};g.scale.setScalar(1.6);return g;
}
