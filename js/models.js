/* ===== MODELS ===== */
/* Anatomical torso: a lathe profile (V-taper) that is then sculpted —
   flattened front-to-back, chest and pectoral shelf pushed forward,
   shoulder blades and spine groove at the back, broad trapezius line.
   This replaces the old round "bucket" for every humanoid. */
function torsoGeo(w,h,bulk=1){return geo('torsoA'+[w,h,bulk],()=>{
  const pts=[[.0001,0],[.27*w,0],[.3*w,h*.16],[.265*w*bulk,h*.42],[.31*w*bulk,h*.62],[.36*w*bulk,h*.8],[.37*w*bulk,h*.88],[.28*w,h*.96],[.14*w,h*.995],[.0001,h]];
  const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),24,0,Math.PI*2);const v=g.attributes.position;
  for(let i=0;i<v.count;i++){let x=v.getX(i),y=v.getY(i),z=v.getZ(i);const k=y/h,r=Math.hypot(x,z)||1e-4,cz=z/r,cx=x/r;
    z*=.78;                                                     /* flatter front-to-back */
    if(cz>0){const chest=Math.max(0,Math.sin(clamp((k-.52)/.38,0,1)*Math.PI));z+=chest*.06*w*bulk*cz*cz;      /* pectoral shelf */
      const abs=Math.max(0,Math.sin(clamp((k-.12)/.4,0,1)*Math.PI));z+=abs*.015*w*cz*cz*(1+.5*Math.cos(k*30)); /* ab ridges */
      if(Math.abs(cx)<.12&&k>.25&&k<.85)z-=.012*w}                /* sternum line */
    else{const bl=Math.max(0,Math.sin(clamp((k-.6)/.3,0,1)*Math.PI));z-=bl*.035*w*bulk*cz*cz*(Math.abs(cx)>.15?1:.4); /* shoulder blades, spine groove */}
    if(k>.72){x*=1+.07*Math.min(1,(k-.72)/.16)}                 /* broader shoulders */
    v.setXYZ(i,x,y,z)}
  g.computeVertexNormals();return g})}
/* generic humanoid with knees & elbows. o: skin, top, pants, boots, glove, belt, w, eye, eyeE, hair, noFace */
function humanoid(o){
  const g=new THREE.Group(),w=o.w||1;g.rotation.order='YXZ';
  const leg=side=>{const hip=new THREE.Group();hip.position.set(side*.13*w,.92,0);
    hip.add(part(capsule(.105*w,.22),o.pants,0,-.2,0));
    const knee=new THREE.Group();knee.position.set(0,-.42,0);hip.add(knee);
    knee.add(part(sph(.09*w,10),o.pants2||o.pants,0,0,.01));
    knee.add(part(capsule(.085*w,.2),o.pants2||o.pants,0,-.19,0));
    if(o.bootTop)knee.add(part(cyl(.108*w,.098*w,.17,10),o.bootTop,0,-.3,0));
    knee.add(part(box(.18*w,.13,.31),o.boots,0,-.435,.055),part(box(.17*w,.05,.1),o.boots,0,-.47,.2));
    hip.userData.knee=knee;return hip};
  const legL=leg(-1),legR=leg(1);
  const pelvis=part(sph(.26*w,14),o.pants,0,.93,0);pelvis.scale.set(1.05,.55,.85);
  const torso=part(torsoGeo(w,.66,o.bulk||1),o.top,0,.84,0);
  const belt=part(cyl(.29*w,.29*w,.09,16),o.belt||0x3a2614,0,.93,0);
  const buckle=metal(box(.1,.08,.04),0xd4a017,0,.93,.28*w);
  const collar=part(tor(.15*w,.04,TAU,6,16),o.collar||o.top,0,1.5,0);collar.rotation.x=Math.PI/2;
  const neck=part(cyl(.075,.085,.14,10),o.skin,0,1.53,0);
  const head=new THREE.Group();head.position.set(0,1.72,0);
  const skull=part(sph(.22,18),o.skin);skull.scale.set(1,1.08,1.02);head.add(skull);
  head.add(at(part(sph(.13,12),o.skin),0,-.1,.06,0,0,0,[1,.75,1]));
  if(!o.noFace){
    const eyeC=o.eye||0x1a1a1a;
    head.add(part(sph(.042,8),0xffffff,-.08,.02,.18),part(sph(.042,8),0xffffff,.08,.02,.18));
    head.add(part(sph(.025,8),eyeC,-.08,.02,.216,o.eyeE||0),part(sph(.025,8),eyeC,.08,.02,.216,o.eyeE||0));
    head.add(at(part(box(.09,.022,.03),o.brow||0x3a2a1a),-.08,.075,.2,0,0,.12),at(part(box(.09,.022,.03),o.brow||0x3a2a1a),.08,.075,.2,0,0,-.12));
    head.add(at(part(cone(.035,.09,6),o.skin),0,-.03,.23,Math.PI/2));
    head.add(part(box(.08,.015,.02),0x7a3a2a,0,-.1,.2));
    head.add(part(sph(.05,8),o.skin,-.215,0,0),part(sph(.05,8),o.skin,.215,0,0));
    if(o.face){head.add(at(part(box(.095,.03,.03),o.skin),-.08,.05,.197),at(part(box(.095,.03,.03),o.skin),.08,.05,.197));
      head.add(at(part(sph(.05,8),o.skin),-.12,-.04,.15,0,0,0,[1,.7,.8]),at(part(sph(.05,8),o.skin),.12,-.04,.15,0,0,0,[1,.7,.8]));
      head.add(at(part(box(.075,.022,.03),o.lips||0x9a5a4a),0,-.105,.205),at(part(sph(.018,6),0x3a2a2a),-.02,-.06,.255),at(part(sph(.018,6),0x3a2a2a),.02,-.06,.255))}
  }
  if(o.hair){const h=part(sph(.235,16),o.hair,0,.07,-.04);h.scale.set(1.04,.85,1);head.add(h)}
  const arm=side=>{const sh=new THREE.Group();sh.position.set(side*.34*w,1.42,0);
    sh.add(part(sph(.1*w,12),o.shoulder||o.top));
    sh.add(part(capsule(.074*w,.16),o.sleeve||o.top,0,-.15,0));
    const el=new THREE.Group();el.position.set(0,-.3,0);sh.add(el);
    el.add(part(sph(.066*w,8),o.sleeve||o.top));
    el.add(part(capsule(.064*w,.15),o.glove||o.sleeve||o.top,0,-.14,0));
    if(o.fingers){const hc=o.hand||o.glove||o.skin;const palm=part(box(.1*w,.1,.06),hc,0,-.31,.01);el.add(palm);
      for(let f=0;f<4;f++){const fi=part(capsule(.017*w,.05),hc,(-.033+f*.022)*w,-.39,.025);fi.rotation.x=.35;el.add(fi)}
      const th=part(capsule(.019*w,.045),hc,side*-.055*w,-.33,.045);th.rotation.z=side*.6;th.rotation.x=.4;el.add(th)}
    else el.add(part(sph(.07*w,10),o.hand||o.skin,0,-.31,.01),part(box(.05*w,.06,.08),o.hand||o.skin,side*-.035*w,-.29,.05));
    sh.userData.elbow=el;return sh};
  const armL=arm(-1),armR=arm(1);
  g.add(legL,legR,pelvis,torso,belt,buckle,collar,neck,head,armL,armR);
  g.userData={legL,legR,kneeL:legL.userData.knee,kneeR:legR.userData.knee,armL,armR,elbowL:armL.userData.elbow,elbowR:armR.userData.elbow,head,torso};
  return g;
}
function bowGroup(c=0x6b4423,s=.62){
  const b=new THREE.Group(),arc=part(tor(s,.03,Math.PI*1.1,6,20),c);arc.rotation.z=-Math.PI/2-.16;b.add(arc);
  b.add(part(box(.012,s*2,.012),0xeeeeee),metal(box(.05,.16,.05),0x3a2a1a,s*-.02,0,0));b.rotation.y=-Math.PI/2;return b;
}
function daggerMesh(s=1,col=0xdfe4ea,edge=0xff5050){
  return grp(metal(box(.07*s,.025*s,.62*s),col,0,0,.36*s),glow(box(.02*s,.03*s,.58*s),edge,0,.008,.36*s),metal(cone(.045*s,.14*s,4),col,0,0,.72*s),part(box(.24*s,.05*s,.06*s),0x7a1a1a,0,0,.04*s),part(cyl(.025*s,.025*s,.16*s,6),0x2a1a10,0,0,-.07*s));
}
function fixDagger(d){d.children[2].rotation.x=Math.PI/2;d.children[4].rotation.x=Math.PI/2;return d}


/* ---------- MOBS ---------- */
function buildGoblin(v={}){
  const skin=v.skin||0x6f9a3a,cloth=v.cloth||0x6b4a2a;
  const g=new THREE.Group();
  const leg=s=>{const h=new THREE.Group();h.position.set(s*.12,.5,0);h.add(part(capsule(.07,.22),skin,0,-.2,0),part(box(.13,.08,.24),0x3a2a18,0,-.45,.05));return h};
  const legL=leg(-1),legR=leg(1);
  const torso=part(torsoGeo(.85,.5,1.1),cloth,0,.42,0);torso.rotation.x=.35;
  const belly=part(sph(.2,12),skin,0,.62,.16);belly.scale.set(1,.9,.7);
  const loin=part(box(.3,.22,.05),0x4a3220,0,.42,.16);
  const head=new THREE.Group();head.position.set(0,1.08,.2);
  const sk=part(sph(.25,16),skin);sk.scale.set(1.15,.95,1.05);head.add(sk);
  head.add(at(part(cone(.07,.42,6),skin),-.3,.06,-.02,0,.3,1.3),at(part(cone(.07,.42,6),skin),.3,.06,-.02,0,-.3,-1.3));
  head.add(at(part(cone(.055,.22,6),skin),0,-.02,.32,Math.PI/2.2));
  head.add(glow(sph(.05,8),v.eyes||0xffd23a,-.1,.06,.22),glow(sph(.05,8),v.eyes||0xffd23a,.1,.06,.22));
  head.add(at(part(box(.12,.025,.03),0x1a2a0a),-.1,.12,.22,0,0,-.4),at(part(box(.12,.025,.03),0x1a2a0a),.1,.12,.22,0,0,.4));
  head.add(part(box(.18,.03,.03),0x2a0a0a,0,-.13,.22),at(part(cone(.02,.07,4),0xffffee),-.05,-.1,.23,Math.PI),at(part(cone(.02,.07,4),0xffffee),.05,-.1,.23,Math.PI));
  if(v.hood)head.add(at(part(cone(.3,.4,10),v.hoodC||0x3a4a2a),0,.2,-.05,-.3));
  if(v.fur)head.add(at(part(tor(.24,.07,TAU,6,14),0xe8e8f0),0,-.12,0,Math.PI/2));
  const arm=s=>{const a=new THREE.Group();a.position.set(s*.24,.84,.14);a.add(part(capsule(.055,.32),skin,0,-.22,0),part(sph(.065,8),skin,0,-.44,0));return a};
  const armL=arm(-1),armR=arm(1);
  g.add(legL,legR,torso,belly,loin,head,armL,armR);
  let weapon;
  if(v.bow){weapon=new THREE.Group();weapon.position.set(-.26,.62,.4);weapon.add(bowGroup(0x4a2e14,.42));}
  else if(v.spear){weapon=new THREE.Group();weapon.position.set(.3,.6,.2);weapon.add(part(cyl(.025,.025,1.5,6),0x5a3a1c,0,.2,0),metal(cone(.06,.25,4),0xa0a0a0,0,1.05,0));weapon.rotation.x=1.1}
  else{weapon=new THREE.Group();weapon.position.set(.3,.5,.25);weapon.add(part(cyl(.03,.03,.3,6),0x3a2a18,0,0,0),metal(box(.05,.34,.2),v.blade||0x8a7a6a,0,.3,.05));weapon.rotation.x=.9}
  g.add(weapon);
  g.userData={legL,legR,armL,armR,head,weapon};g.scale.setScalar(v.scale||1);return g;
}
function buildWolf(col=0x6a6a70,dark=0x3a3a40){
  const g=new THREE.Group();
  const body=part(capsule(.27,.6,12),col,0,.78,0);body.rotation.x=Math.PI/2;
  const chest=part(sph(.33,12),col,0,.82,.32);chest.scale.set(.95,1,1);
  const mane=part(sph(.3,10),dark,0,.92,.38);mane.scale.set(1,1,.6);
  const head=new THREE.Group();head.position.set(0,1.05,.7);
  head.add(at(part(sph(.21,12),col),0,0,0,0,0,0,[1,.9,1.05]),part(box(.15,.13,.3),col,0,-.05,.22),part(sph(.045,8),0x111111,0,-.01,.38),part(box(.13,.04,.22),0xeeeeee,0,-.11,.2));
  head.add(at(part(cone(.065,.17,4),dark),-.11,.19,-.03,-.2),at(part(cone(.065,.17,4),dark),.11,.19,-.03,-.2));
  head.add(glow(sph(.035,6),0xffcc33,-.09,.05,.16),glow(sph(.035,6),0xffcc33,.09,.05,.16));
  const leg=(x,z)=>{const h=new THREE.Group();h.position.set(x,.72,z);h.add(part(capsule(.06,.42),col,0,-.32,0),part(sph(.075,8),dark,0,-.66,.03));return h};
  const fl=leg(-.15,.35),fr=leg(.15,.35),bl=leg(-.15,-.3),br=leg(.15,-.3);
  const tail=at(part(capsule(.06,.42),dark),0,.88,-.55,-2.2);
  g.add(body,chest,mane,head,fl,fr,bl,br,tail);
  g.userData={legL:fl,legR:fr,armL:bl,armR:br,head,tail,quad:1};return g;
}
function buildScarab(){
  const g=new THREE.Group();
  const shell=part(dome(.42,16),0x1a5a6a);shell.material=mat(0x1a5a6a,0,.25,.6);shell.scale.set(.9,.75,1.15);shell.position.y=.3;
  g.add(shell,metal(box(.02,.32,.9),0x0a2a3a,0,.48,0).rotation&&metal(box(.02,.02,.9),0x0a2a3a,0,.6,0));
  const head=part(sph(.18,10),0x0a2a30,0,.3,.48);g.add(head,at(metal(cone(.05,.3,6),0xd4a017),0,.42,.6,-.7));
  g.add(at(part(cone(.03,.18,4),0x111111),-.08,.26,.64,Math.PI/2,0,.3),at(part(cone(.03,.18,4),0x111111),.08,.26,.64,Math.PI/2,0,-.3));
  const legs=[];for(let i=0;i<6;i++){const s=i<3?-1:1,z=-.25+(i%3)*.25;const l=new THREE.Group();l.position.set(s*.3,.25,z);l.add(at(part(cyl(.02,.02,.4,4),0x111111),s*.15,-.08,0,0,0,s*1.1));g.add(l);legs.push(l)}
  g.add(glow(sph(.03,6),0xff4040,-.08,.34,.62),glow(sph(.03,6),0xff4040,.08,.34,.62));
  g.userData={legs};return g;
}
function buildSkeleton(v={}){
  const bone=0xe8e2cf,dark=0x8a8270;const g=new THREE.Group();
  const leg=s=>{const h=new THREE.Group();h.position.set(s*.12,.9,0);h.add(part(cyl(.04,.035,.42,6),bone,0,-.22,0),part(sph(.05,6),bone,0,-.44,0),part(cyl(.035,.03,.38,6),bone,0,-.64,0),part(box(.1,.05,.2),bone,0,-.86,.05));return h};
  const legL=leg(-1),legR=leg(1);
  g.add(part(box(.32,.1,.16),bone,0,.92,0),part(cyl(.035,.035,.55,6),dark,0,1.2,-.04));
  for(let i=0;i<4;i++){const r=part(tor(.16-i*.015,.022,Math.PI*1.4,4,10),bone,0,1.08+i*.1,0);r.rotation.set(Math.PI/2,0,-Math.PI*.2);g.add(r)}
  const head=new THREE.Group();head.position.set(0,1.62,0);
  head.add(at(part(sph(.19,14),bone),0,0,0,0,0,0,[1,1.08,1.05]),part(box(.18,.07,.14),bone,0,-.16,.04),glow(sph(.045,6),v.eyes||0xff3030,-.07,.01,.16),glow(sph(.045,6),v.eyes||0xff3030,.07,.01,.16),part(box(.04,.05,.03),0x222,0,-.07,.18));
  if(v.helm)head.add(metal(dome(.22,12),0x6a5a40,0,.03,0));
  const arm=s=>{const a=new THREE.Group();a.position.set(s*.26,1.42,0);a.add(part(sph(.06,6),bone),part(cyl(.035,.03,.3,6),bone,0,-.17,0),part(cyl(.03,.025,.28,6),bone,0,-.45,0),part(sph(.045,6),bone,0,-.62,0));return a};
  const armL=arm(-1),armR=arm(1);
  g.add(legL,legR,head,armL,armR);
  let weapon;
  if(v.bow){weapon=new THREE.Group();weapon.position.set(-.3,1.1,.4);weapon.add(bowGroup(0x3a2a1a,.5))}
  else{weapon=new THREE.Group();weapon.position.set(.3,.85,.2);weapon.add(metal(box(.06,.75,.02),0x9a8a6a,0,.45,0),part(box(.2,.05,.05),0x5a4a2a,0,.08,0));weapon.rotation.x=.8;
    const sh=part(cyl(.26,.26,.05,12),0x6a4a2a,-.33,1.0,.22);sh.rotation.x=Math.PI/2;g.add(sh,metal(sph(.07,8),0x9a8a6a,-.33,1.0,.25))}
  g.add(weapon);if(v.robe)g.add(part(lathe('srobe',[[.25,0],[.32,-.4],[.4,-.85],[0,-.85]],12),v.robe,0,1.2,0));
  g.userData={legL,legR,armL,armR,head,weapon};g.scale.setScalar(v.scale||1);return g;
}
function buildYeti(){
  const g=new THREE.Group(),fur=0xeef2f6,face=0x6a8aa8;
  const body=part(sph(.65,14),fur,0,1.3,0);body.scale.set(1.05,1.2,.9);
  const head=new THREE.Group();head.position.set(0,2.15,.25);
  head.add(part(sph(.34,12),fur),at(part(sph(.24,10),face),0,-.04,.18,0,0,0,[1,.9,.6]),glow(sph(.045,6),0x50c0ff,-.09,.04,.32),glow(sph(.045,6),0x50c0ff,.09,.04,.32),part(box(.18,.04,.03),0x223344,0,-.12,.31));
  head.add(at(part(cone(.07,.3,6),0xddccaa),-.25,.22,0,0,0,.6),at(part(cone(.07,.3,6),0xddccaa),.25,.22,0,0,0,-.6));
  const arm=s=>{const a=new THREE.Group();a.position.set(s*.62,1.75,0);a.add(part(capsule(.17,.55),fur,0,-.45,0),part(sph(.2,8),face,0,-.92,.05));return a};
  const leg=s=>{const h=new THREE.Group();h.position.set(s*.3,.75,0);h.add(part(capsule(.18,.35),fur,0,-.35,0),part(box(.3,.14,.4),face,0,-.7,.08));return h};
  const armL=arm(-1),armR=arm(1),legL=leg(-1),legR=leg(1);
  g.add(body,head,armL,armR,legL,legR);g.userData={legL,legR,armL,armR,head};return g;
}

/* ---------- ELITES ---------- */
function buildWarchief(){
  const g=buildGoblin({skin:0x557a2c,cloth:0x5a1a1a,scale:1.75});const u=g.userData;
  u.head.add(metal(dome(.27,14),0x5a5a60,0,.08,0));
  u.head.add(at(metal(tor(.2,.04,Math.PI*.7,6,10),0xddd0b0),-.26,.25,0,0,0,.4),at(metal(tor(.2,.04,Math.PI*.7,6,10),0xddd0b0),.26,.25,0,0,Math.PI,-.4));
  u.head.add(part(box(.04,.18,.01),0xc02020,-.13,0,.25),part(box(.04,.18,.01),0xc02020,.13,0,.25));
  g.add(at(part(sph(.15,8),0xeeeedd),-.32,.92,0),at(part(sph(.15,8),0xeeeedd),.32,.92,0));
  g.remove(u.weapon);const ax=new THREE.Group();ax.position.set(.34,.55,.22);
  ax.add(part(cyl(.035,.035,1.1,6),0x4a2a14,0,.35,0),metal(box(.06,.4,.4),0x8a8a90,0,.85,.2),metal(box(.06,.3,.3),0x8a8a90,0,.85,-.15));ax.rotation.x=.9;g.add(ax);u.weapon=ax;
  return g;
}
function buildShaman(){
  const g=buildSkeleton({robe:0x5a2a6a,eyes:0x40ff80,scale:1.45});const u=g.userData;
  u.head.add(at(part(tor(.2,.08,TAU,8,14),0xe0d0a0),0,.12,0,Math.PI/2),part(sph(.17,10),0xe0d0a0,0,.18,0),glow(oct(.05),0x40ff80,0,.2,.2));
  g.remove(u.weapon);const st=new THREE.Group();st.position.set(.35,.9,.25);
  st.add(part(cyl(.03,.04,1.6,6),0x4a3220,0,.2,0),glow(oct(.15),0x40ff80,0,1.1,0),at(metal(tor(.16,.02,TAU),0xd4a017),0,1.1,0,Math.PI/2));
  const l=new THREE.PointLight(0x40ff80,1,6);l.position.y=1.1;st.add(l);g.add(st);u.weapon=st;
  return g;
}
function buildTroll(){
  const g=humanoid({skin:0x6a9ac0,top:0x6a9ac0,pants:0x4a5a6a,boots:0x6a9ac0,w:1.6,bulk:1.25,belt:0x3a2a1a,eye:0x00e0ff,eyeE:0x0090ff,brow:0x2a4a6a});
  const u=g.userData;
  g.add(part(box(.6,.4,.04),0x8a7a6a,0,.8,.3));
  u.head.add(at(part(cone(.04,.14,5),0xffffee),-.08,-.13,.2,-.4),at(part(cone(.04,.14,5),0xffffee),.08,-.13,.2,-.4),at(part(capsule(.06,.1),0x5a8ab0),0,-.02,.25,Math.PI/2));
  g.add(part(sph(.2,10),0xeef2f6,-.55,1.48,0),part(sph(.2,10),0xeef2f6,.55,1.48,0));
  const club=new THREE.Group();club.position.set(.62,.85,.2);
  club.add(part(cyl(.06,.12,1.2,8),0x4a3a2a,0,.4,0),glow(oct(.22),0x9fe8ff,0,1.05,0),glow(oct(.14),0x9fe8ff,.12,.9,.08),glow(oct(.12),0x9fe8ff,-.1,.95,-.06));club.rotation.x=.9;
  g.add(club);u.weapon=club;g.scale.setScalar(1.7);return g;
}
function buildTreant(big){
  const bark=big?0x3a2a1c:0x5a4028,leaf=big?0x2a4a1a:0x3f7a2a,eye=big?0xff8a20:0xc8ff40;
  const g=new THREE.Group();
  const trunk=part(lathe('trunk',[[.55,0],[.45,.6],[.4,1.4],[.45,2.2],[.3,2.8],[0,2.9]],12),bark,0,0,0);trunk.material=mat(bark,0,.95,0,true);
  g.add(trunk);
  for(let i=0;i<7;i++){const a=i/7*TAU;const r=at(flat(cone(.16,.9,5),bark),Math.cos(a)*.55,.25,Math.sin(a)*.55,0,0,0);r.rotation.z=Math.cos(a)*1.1;r.rotation.x=-Math.sin(a)*1.1;g.add(r)}
  const head=new THREE.Group();head.position.set(0,1.95,.38);
  head.add(glow(sph(.09,8),eye,-.16,0,0),glow(sph(.09,8),eye,.16,0,0),part(box(.3,.08,.05),0x1a0a05,0,-.28,0),at(part(box(.14,.04,.05),0x1a0a05),-.17,.13,0,0,0,-.4),at(part(box(.14,.04,.05),0x1a0a05),.17,.13,0,0,0,.4));
  if(big)head.add(part(box(.36,.18,.05),0x0a0502,0,-.3,0));
  g.add(head);
  const crown=[[0,3.2,0,1.1],[-.8,2.9,.1,.85],[.8,2.95,-.1,.85],[0,2.85,-.7,.8],[.2,3.6,.1,.7],[-.4,3.4,.5,.6]];
  crown.forEach(([x,y,z,s])=>{const f=flat(ico(s*(big?1.15:1),1),leaf,x,y,z);g.add(f)});
  if(big)for(let i=0;i<6;i++)g.add(flat(ico(.18,0),0x8a6a20,rnd(-1,1),rnd(2.5,3.6),rnd(-.7,.7)));
  if(big)for(let i=0;i<5;i++)g.add(flat(ico(.22,0),0x4a7a2a,rnd(-.5,.5),rnd(.3,2),rnd(-.5,.5)));
  const arm=s=>{const a=new THREE.Group();a.position.set(s*.45,2.1,0);
    a.add(at(flat(cyl(.12,.18,1.3,6),bark),s*.15,-.55,0,0,0,s*.25));
    for(let k=-1;k<=1;k++)a.add(at(flat(cone(.06,.45,4),bark),s*.35+k*.08,-1.3,.1*k,Math.PI,0,0));return a};
  const armL=arm(-1),armR=arm(1);g.add(armL,armR);
  const legL=new THREE.Group(),legR=new THREE.Group();
  g.userData={armL,armR,head,legL,legR};g.scale.setScalar(big?2.3:1.55);return g;
}
function buildWorm(){
  const g=new THREE.Group(),skin=0xc89858,belly=0xe0c088;const segs=[];
  for(let i=0;i<7;i++){const r=.75-i*.05;const s=part(sph(r,14),i%2?skin:0xb88848,0,i*.62,-i*.12+Math.pow(i,1.6)*.05);s.scale.set(1,.8,1);g.add(s);segs.push(s);
    g.add(at(part(tor(r*.98,.05,TAU,4,16),0x8a6030),0,i*.62+.25,s.position.z,Math.PI/2))}
  const head=new THREE.Group();head.position.set(0,4.3,.4);
  head.add(at(part(cyl(.6,.5,.4,14),skin),0,0,0,.5),at(glow(cyl(.38,.2,.3,14),0x8a1010),0,.12,.1,.5));
  for(let i=0;i<10;i++){const a=i/10*TAU;head.add(at(part(cone(.06,.25,4),0xffffee),Math.cos(a)*.42,.25+Math.sin(a)*.1,Math.sin(a)*.42*.9+.1,.5+Math.PI,0,0))}
  g.add(head);g.userData={segs,head};g.scale.setScalar(1.15);return g;
}
function moundMesh(col=0xc8a46a){return grp(at(flat(dome(1.3,10),col),0,0,0,0,0,0,[1,.35,1]),flat(dod(.3),col,.9,.1,.3),flat(dod(.25),col,-.8,.1,-.4))}
function buildFatBear(white){
  const fur=white?0xe8ecf0:0x6a4a30,dark=white?0xc0c8d0:0x4a3220;
  const g=new THREE.Group();
  const body=part(sph(1.2,18),fur,0,1.4,0);body.scale.set(1.15,1,1.35);
  const belly=part(sph(.9,14),dark,0,1.2,.6);belly.scale.set(1,.9,.6);
  const head=new THREE.Group();head.position.set(0,2.2,1.35);
  head.add(part(sph(.5,14),fur),part(sph(.24,10),dark,0,-.1,.42),part(sph(.08,8),0x111111,0,-.05,.62),glow(sph(.06,6),0x331100,-.2,.15,.38),glow(sph(.06,6),0x331100,.2,.15,.38),part(sph(.15,8),fur,-.35,.38,0),part(sph(.15,8),fur,.35,.38,0));
  const leg=(x,z)=>{const h=new THREE.Group();h.position.set(x,.8,z);h.add(part(capsule(.28,.35),fur,0,-.35,0),part(sph(.3,8),dark,0,-.68,.1));return h};
  const fl=leg(-.65,.75),fr=leg(.65,.75),bl=leg(-.65,-.75),br=leg(.65,-.75);
  g.add(body,belly,head,fl,fr,bl,br,part(sph(.2,8),fur,0,1.7,-1.6));
  g.userData={legL:fl,legR:fr,armL:bl,armR:br,head,quad:1};g.scale.setScalar(1.35);return g;
}

/* ---------- STAGE BOSSES ---------- */
function buildScorpion(){
  const shell=0xc8782a,dark=0x6a3a14,g=new THREE.Group();
  const body=part(sph(.9,16),shell,0,.9,.3);body.material=mat(shell,0,.35,.3);body.scale.set(1.1,.5,1.3);g.add(body);
  for(let i=0;i<3;i++){const s=part(sph(.75-i*.12,12),i%2?dark:shell,0,.9,-.8-i*.6);s.scale.set(1.1,.45,1);g.add(s)}
  const tail=new THREE.Group();tail.position.set(0,1,-2.3);g.add(tail);
  const tailSegs=[];let px=0,py=0,pz=0;
  for(let i=0;i<5;i++){const a=.4+i*.5;py+=Math.sin(a)*.55;pz+=Math.cos(a)*-.55+.05;const s=part(sph(.32-i*.03,10),i%2?dark:shell,0,py,pz);tail.add(s);tailSegs.push(s)}
  const sting=glow(cone(.14,.6,8),0x80ff40,0,py+.2,pz+.45);sting.rotation.x=2.3;tail.add(sting);
  [-1,1].forEach(s=>{const c=new THREE.Group();c.position.set(s*.7,.95,1.1);
    c.add(at(part(capsule(.12,.6),shell),s*.2,0,.35,Math.PI/2,0,-s*.4),part(sph(.24,10),shell,s*.45,0,.85));
    c.add(at(part(box(.12,.12,.5),dark),s*.55,0,1.15,0,s*.3,0),at(part(box(.1,.1,.45),dark),s*.35,0,1.15,0,-s*.3,0));g.add(c)});
  const legs=[];for(let i=0;i<8;i++){const s=i<4?-1:1,z=.6-(i%4)*.45;const l=new THREE.Group();l.position.set(s*.8,.85,z);
    l.add(at(part(cyl(.06,.05,.8,6),dark),s*.35,.05,0,0,0,-s*1.0),at(part(cyl(.05,.03,.8,6),shell),s*.75,-.45,0,0,0,-s*.3));g.add(l);legs.push(l)}
  const head=new THREE.Group();head.position.set(0,1.05,1.2);head.add(glow(sph(.07,6),0xff2020,-.15,.1,0),glow(sph(.07,6),0xff2020,.15,.1,0),glow(sph(.05,6),0xff2020,-.05,.16,.05),glow(sph(.05,6),0xff2020,.05,.16,.05));g.add(head);
  g.userData={tail,legs,head};g.scale.setScalar(1.6);return g;
}
function buildBear3(){
  const fur=0xf0f4f8,dark=0xc8d0d8,g=new THREE.Group();
  const body=part(sph(1.1,18),fur,0,1.6,0);body.scale.set(1.2,1,1.5);g.add(body);
  const heads=[];
  [-1,0,1].forEach(s=>{const n=new THREE.Group();n.position.set(s*.75,2.2,1.3);n.rotation.y=s*.35;
    n.add(at(part(capsule(.28,.5),fur),0,.1,0,.9));
    const h=new THREE.Group();h.position.set(0,.35,.45);
    h.add(part(sph(.4,14),fur),part(sph(.2,10),dark,0,-.08,.35),part(sph(.07,8),0x111111,0,-.02,.55),glow(sph(.06,6),0xff2020,-.16,.12,.3),glow(sph(.06,6),0xff2020,.16,.12,.3),part(sph(.12,8),fur,-.28,.3,0),part(sph(.12,8),fur,.28,.3,0));
    const jaw=part(box(.3,.08,.3),0x8a2020,0,-.22,.3);h.add(jaw);
    for(let k=-1;k<=1;k+=2)h.add(at(part(cone(.03,.1,4),0xffffff),k*.08,-.17,.45,Math.PI));
    n.add(h);g.add(n);heads.push(h)});
  const leg=(x,z)=>{const h=new THREE.Group();h.position.set(x,1.0,z);h.add(part(capsule(.3,.5),fur,0,-.45,0),part(sph(.32,8),dark,0,-.88,.12));return h};
  const fl=leg(-.75,.85),fr=leg(.75,.85),bl=leg(-.75,-.9),br=leg(.75,-.9);
  g.add(fl,fr,bl,br,part(sph(.22,8),fur,0,1.9,-1.75));
  for(let i=0;i<6;i++)g.add(glow(oct(.15),0x9fe8ff,rnd(-.6,.6),2.6,rnd(-.8,.8)));
  g.userData={legL:fl,legR:fr,armL:bl,armR:br,heads,quad:1};g.scale.setScalar(1.7);return g;
}
function wingGeo(){return geo('wing',()=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(4,1.2);s.lineTo(5.2,.2);s.lineTo(4.2,-.4);s.lineTo(3.6,-1.4);s.lineTo(2.6,-.8);s.lineTo(1.8,-1.8);s.lineTo(1,-.9);s.lineTo(0,-.8);return new THREE.ShapeGeometry(s)})}
function buildDragon(){
  const ice=0x6aa8e0,dark=0x1f4a7a,pale=0xd8eeff,cry=0xbff4ff,g=new THREE.Group();g.rotation.order='YXZ';
  const body=part(capsule(1.15,2.6,18),ice,0,2.4,0);body.rotation.x=Math.PI/2;body.material=mat(ice,0,.28,.4);g.add(body);
  for(let i=0;i<7;i++){const p=part(box(1.3-i*.06,.18,.5),pale,0,1.32+Math.sin(i*.45)*.05,1.5-i*.5);p.rotation.x=.08;g.add(p)}
  for(let i=0;i<9;i++){const h=.55+Math.sin(i/8*Math.PI)*.5;g.add(at(glow(cone(.16+h*.08,h,5),cry),0,3.45+h*.3-i*.02,1.6-i*.48,-.35));
    if(i%2===0){g.add(at(part(dod(.22),dark),-.85,2.6,1.4-i*.5),at(part(dod(.22),dark),.85,2.6,1.4-i*.5))}}
  const core=glow(sph(.42,14),0x60e0ff,0,2.0,1.5);g.add(core);const cl=new THREE.PointLight(0x60d0ff,1.8,16);cl.position.set(0,2.2,2.2);g.add(cl);
  // neck
  const neck=new THREE.Group();neck.position.set(0,2.9,1.7);g.add(neck);
  for(let i=0;i<6;i++){neck.add(part(sph(.64-i*.05,12),i%2?ice:dark,0,i*.42,i*.3));neck.add(at(glow(cone(.08,.35,4),cry),0,i*.42+.55,i*.3-.15,-.5))}
  // head
  const head=new THREE.Group();head.position.set(0,2.75,1.95);neck.add(head);
  head.add(at(part(box(.85,.55,1.0),ice),0,.05,.1),at(part(box(.62,.38,.85),ice),0,-.02,.85),at(part(box(.9,.12,.4),dark),0,.32,.2,-.15));
  head.add(glow(sph(.14,10),0x40f0ff,-.34,.18,.5),glow(sph(.14,10),0x40f0ff,.34,.18,.5),at(part(box(.03,.18,.04),0x001020),-.34,.18,.63),at(part(box(.03,.18,.04),0x001020),.34,.18,.63));
  const el=new THREE.PointLight(0x40f0ff,1.2,6);el.position.set(0,.2,.9);head.add(el);
  head.add(at(glow(box(.5,.2,.6),0x60e8ff),0,-.15,.75));
  [[.28,.4,-.25,-1.0,0,0,1.1],[-.28,.4,-.25,-1.0,0,0,1.1],[.45,.2,-.15,-1.2,0,-.6,.8],[-.45,.2,-.15,-1.2,0,.6,.8],[.2,.5,.1,-.6,0,0,.5],[-.2,.5,.1,-.6,0,0,.5]].forEach(([x,y,z,rx,ry,rz,L])=>head.add(at(part(cone(.09,L,6),pale),x,y,z,rx,ry,rz)));
  for(let k=-3;k<=3;k++)head.add(at(part(cone(.055,.24,4),0xffffff),k*.085,-.24,1.0+Math.abs(k)*-.06,Math.PI));
  [-1,1].forEach(sd=>head.add(at(part(cone(.07,.34,4),0xffffff),sd*.24,-.28,.9,Math.PI)));
  const jaw=new THREE.Group();jaw.position.set(0,-.22,.3);head.add(jaw);
  jaw.add(at(part(box(.55,.16,.95),dark),0,-.06,.45));for(let k=-3;k<=3;k++)jaw.add(at(part(cone(.05,.2,4),0xffffff),k*.08,.1,.8-Math.abs(k)*.06));
  jaw.add(at(glow(box(.4,.05,.7),0x60e0ff),0,.02,.4));
  // wings with finger bones
  const wings=[];[-1,1].forEach(s=>{const w=new THREE.Group();w.position.set(s*.9,3.3,.6);
    const m=new THREE.Mesh(wingGeo(),new THREE.MeshStandardMaterial({color:0x9fd8ff,transparent:true,opacity:.72,side:THREE.DoubleSide,roughness:.35,emissive:0x1a5a9a,emissiveIntensity:.55}));m.rotation.x=-Math.PI/2;if(s<0)m.scale.x=-1;m.castShadow=true;w.add(m);
    w.add(at(part(cyl(.1,.07,2.6,6),dark),s*1.3,0,-.6,0,s*.45,Math.PI/2));
    w.add(at(glow(cone(.07,.35,4),cry),s*5.2,0,-.2,0,0,-s*Math.PI/2));
    g.add(w);wings.push(w)});
  const leg=(x,z,front)=>{const h=new THREE.Group();h.position.set(x,1.7,z);h.add(part(sph(.5,10),ice,0,-.1,0),part(capsule(.32,.75),ice,0,-.7,front?.1:-.1),part(sph(.4,8),dark,0,-1.25,.15));
    for(let k=-1;k<=1;k++)h.add(at(part(cone(.065,.3,4),0xffffff),k*.16,-1.4,.55,Math.PI/2));return h};
  const fl=leg(-1,1.2,1),fr=leg(1,1.2,1),bl=leg(-1,-1.3),br=leg(1,-1.3);g.add(fl,fr,bl,br);
  const tail=new THREE.Group();tail.position.set(0,2.2,-1.9);g.add(tail);
  for(let i=0;i<8;i++){tail.add(part(sph(.62-i*.065,10),i%2?ice:dark,Math.sin(i*.6)*.4,-i*.12,-i*.6));if(i%2===0)tail.add(at(glow(cone(.08,.4,4),cry),Math.sin(i*.6)*.4,-i*.12+.5,-i*.6,-.4))}
  tail.add(at(glow(cone(.35,1.1,4),cry),Math.sin(4.8)*.4,-1,-5,-Math.PI/2));
  // High-readability frost wyrm finish: plated brow, cheek armor, layered neck scales and visible talons.
  for(let side of [-1,1]){
    head.add(at(metal(dome(.22,12),0x9fc8e8),side*.43,.08,.28,0,0,side*.18));
    head.add(at(metal(cone(.13,.62,8),0xd8efff),side*.28,.48,-.08,-.28,0,side*.28));
    head.add(at(glow(sph(.075,10),0x6ff7ff),side*.34,.2,.61));
    for(let j=0;j<5;j++){
      const plate=metal(dome(.18,10),j%2?0x9bc8e8:0x477da9);
      plate.position.set(side*(.48+j*.045),2.65-j*.22,1.05-j*.47);
      plate.scale.set(1.05,.48,.7);g.add(plate);
    }
    // articulated wing spars and luminous ice membranes
    for(let j=0;j<4;j++){
      const rib=part(cyl(.035,.025,2.1-j*.25,7),0xc9eaff);
      rib.position.set(side*(1.15+j*.75),3.25-j*.13,.5-j*.42);
      rib.rotation.z=side*(.42+j*.12);g.add(rib);
    }
    for(let leg of [fl,bl]){
      leg.add(metal(dome(.22,10),0x477da9,side*.08,-.35,.15));
      for(let claw=-1;claw<=1;claw++)leg.add(at(glow(cone(.055,.24,5),0xdff8ff),claw*.16,-1.42,.58,Math.PI/2));
    }
  }
  // Distinct nostrils, jawline and forehead crest make the face readable at gameplay scale.
  head.add(glow(sph(.055,8),0x8ffaff,-.13,-.02,1.13),glow(sph(.055,8),0x8ffaff,.13,-.02,1.13));
  head.add(metal(dome(.2,12),0x477da9,0,.42,-.22));
  g.userData={wings,head,neck,tail,jaw,core,legL:fl,legR:fr,armL:bl,armR:br,quad:1};g.scale.setScalar(1.95);return g;
}
function iceBallMesh(){return grp(glow(ico(.9,1),0xbff4ff),new THREE.Mesh(sph(1.4,12),hmat(0x80d8ff,.25,true)),at(glow(oct(.5),0xffffff),.5,.3,.2))}
function buildReaper(){
  const g=new THREE.Group();
  g.add(part(lathe('reap',[[.75,0],[.55,.8],[.42,1.7],[.3,2.2],[0,2.35]],14),0x0c0a10,0,0,0,0x1a0628));
  g.add(part(sph(.36,14),0x0c0a10,0,2.35,-.05));
  g.add(glow(sph(.07,8),0xc070ff,-.12,2.36,.28),glow(sph(.07,8),0xc070ff,.12,2.36,.28));
  const sc=new THREE.Group();sc.position.set(.7,1.4,.2);sc.add(part(cyl(.04,.04,2.6,6),0x2a1a10));
  sc.add(metal(box(.05,.18,1.1),0xc8c8d8,0,1.2,.5));sc.rotation.z=-.15;g.add(sc);
  const l=new THREE.PointLight(0xa040ff,1.4,7);l.position.y=2;g.add(l);g.scale.setScalar(1.5);return g;
}
function buildMerchant(){
  const g=new THREE.Group();
  const m=humanoid({skin:0xd9a77c,top:0xc79a2b,pants:0x4a3020,boots:0x3a2214,sleeve:0xa07a1a,w:1.2,bulk:1.2,belt:0x7a2b1a,hair:0x2a1a10});
  m.userData.head.add(part(cyl(.36,.36,.05,18),0x7a2b1a,0,.14,0),part(cyl(.22,.26,.28,16),0x7a2b1a,0,.28,0));
  m.userData.head.add(at(part(box(.22,.1,.05),0x2a1a10),0,-.12,.2));
  g.add(m);g.userData.npc=m;
  g.add(part(box(3,.9,1),0x6b4423,0,.45,1.1),part(box(3.2,.1,1.2),0x8a5a2b,0,.92,1.1));
  for(let i=0;i<4;i++){const c=[0xff4040,0x40a0ff,0x50e070,0xffd040][i];g.add(part(sph(.13,10),c,-1.1+i*.7,1.1,1.1,c&0x7f7f7f),part(cyl(.04,.04,.1,6),0xdddddd,-1.1+i*.7,1.25,1.1))}
  for(let i=0;i<6;i++)g.add(part(box(.6,.08,1.9),i%2?0xe8dcc0:0xa02a2a,-1.5+i*.6,2.6,.4));
  g.add(part(cyl(.05,.05,2.6,6),0x4a3020,-1.6,1.3,1.4),part(cyl(.05,.05,2.6,6),0x4a3020,1.6,1.3,1.4));
  g.add(part(box(.6,.6,.6),0x7a5530,2.2,.3,-.2),part(box(.5,.5,.5),0x6a4520,2.1,.85,-.1),part(cyl(.3,.3,.7,10),0x6b4423,-2.2,.35,0));
  g.add(glow(sph(.14,10),0xffc860,1.6,2.2,1.5));
  const l=new THREE.PointLight(0xffb050,1.3,9);l.position.set(1.6,2.1,1.6);g.add(l);
  return g;
}
function buildTraveler(){
  const g=humanoid({skin:0xe0b090,top:0x8a6a4a,pants:0x4a3a2a,boots:0x3a2a1a,w:1,hair:0x6a4a2a,belt:0x3a2a1a});
  g.userData.head.add(part(cyl(.32,.32,.04,16),0x6a5030,0,.14,0),part(cyl(.18,.2,.2,12),0x6a5030,0,.24,0));
  g.add(at(part(box(.5,.6,.3),0x6a4a2a),0,1.15,-.35));
  const st=part(cyl(.03,.03,1.8,6),0x5a3a1c,.45,.9,.2);g.add(st);
  return g;
}
function buildChest(){
  const g=new THREE.Group();
  g.add(part(box(.9,.5,.6),0x7a4a22,0,.25,0));
  const lid=part(cyl(.3,.3,.9,12,1),0x8a5a2a,0,.5,0);lid.geometry=geo('lid',()=>new THREE.CylinderGeometry(.3,.3,.9,12,1,false,0,Math.PI));lid.rotation.z=Math.PI/2;lid.rotation.y=Math.PI/2;
  g.add(lid,metal(box(.94,.06,.64),0x9a8a5a,0,.15,0),metal(box(.08,.55,.64),0x9a8a5a,-.3,.3,0),metal(box(.08,.55,.64),0x9a8a5a,.3,.3,0),metal(box(.14,.16,.06),0xd4a017,0,.45,.31));
  return g;
}
function potionMesh(col){return grp(glow(sph(.18,12),col,0,.2,0),part(cyl(.06,.07,.14,8),0xdddddd,0,.42,0),part(cyl(.07,.06,.06,8),0x7a4a22,0,.51,0))}

/* ---------- PROPS ---------- */
function propTree(s=1){const g=new THREE.Group();
  g.add(at(flat(cyl(.18,.3,2.2,7),0x5a3a22),0,1.1,0));
  const cols=[0x3f7a2a,0x4a8a30,0x356a24,0x5a9a38];
  [[0,2.6,0,1.25],[-.6,2.2,.3,.9],[.6,2.3,-.2,.95],[.1,3.3,.1,.85],[0,2.2,-.6,.8]].forEach(([x,y,z,r])=>g.add(flat(ico(r,1),pick(cols),x,y,z)));
  g.scale.setScalar(s);g.userData.sway=1;return g}
function propDeadTree(s=1){const g=new THREE.Group();const c=0x2a1e18;
  g.add(at(flat(cyl(.15,.32,2.8,6),c),0,1.4,0));
  for(let i=0;i<5;i++){const a=rnd(0,TAU);g.add(at(flat(cyl(.04,.1,1.4,5),c),Math.cos(a)*.4,2+rnd(0,.8),Math.sin(a)*.4,Math.sin(a)*.9,0,-Math.cos(a)*.9))}
  g.scale.setScalar(s);return g}
function propPine(s=1,snow=true){const g=new THREE.Group();
  g.add(at(flat(cyl(.15,.22,1.2,6),0x4a3022),0,.6,0));
  [[1.4,1.6,1.2],[1.1,1.4,2.0],[.8,1.2,2.7],[.45,.9,3.3]].forEach(([r,h,y])=>{g.add(flat(cone(r,h,8),0x2a5a3a,0,y,0));if(snow)g.add(flat(cone(r*.7,h*.45,8),0xf4f8fc,0,y+h*.32,0))});
  g.scale.setScalar(s);g.userData.sway=1;return g}
function propCactus(s=1){const g=new THREE.Group(),c=0x4a7a3a;
  g.add(part(capsule(.25,1.8),c,0,1.15,0));
  [[-1,.9],[1,1.3]].forEach(([d,y])=>{g.add(at(part(capsule(.15,.4),c),d*.42,y,0,0,0,d*Math.PI/2),part(capsule(.15,.45),c,d*.62,y+.35,0))});
  g.add(part(sph(.1,8),0xff6aa0,0,2.3,0));g.scale.setScalar(s);return g}
function propRock(col,s=1){const g=new THREE.Group();const r=flat(dod(.8),col);r.scale.set(rnd(.8,1.4),rnd(.6,1),rnd(.8,1.3));r.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));r.position.y=.3;g.add(r);
  if(Math.random()<.6)g.add(at(flat(dod(.45),col),rnd(-.7,.7),.15,rnd(-.7,.7)));g.scale.setScalar(s);return g}
function propBush(){const g=new THREE.Group();for(let i=0;i<3;i++)g.add(flat(ico(rnd(.35,.55),1),pick([0x3a7a2a,0x4a8a34,0x2f6a22]),rnd(-.4,.4),.3,rnd(-.4,.4)));
  if(Math.random()<.5)for(let i=0;i<4;i++)g.add(part(sph(.06,6),0xc02040,rnd(-.4,.4),rnd(.4,.7),rnd(-.4,.4)));return g}
function propMushroom(glowy){const g=new THREE.Group();const n=1+Math.floor(Math.random()*3);
  for(let i=0;i<n;i++){const s=rnd(.6,1.2),x=rnd(-.3,.3),z=rnd(-.3,.3);g.add(part(cyl(.06*s,.08*s,.35*s,8),0xf0e8d8,x,.17*s,z));
    const cap=glowy?glow(dome(.2*s,10),0x40ffb0,x,.33*s,z):part(dome(.2*s,10),0xc02a2a,x,.33*s,z);g.add(cap);
    if(!glowy)for(let k=0;k<3;k++)g.add(part(sph(.03*s,6),0xffffff,x+rnd(-.1,.1)*s,.45*s,z+rnd(-.1,.1)*s))}
  return g}
function propLog(){return grp(at(flat(cyl(.3,.32,2.4,8),0x5a3a22),0,.3,0,0,0,Math.PI/2),at(part(cyl(.25,.25,.02,8),0xb08a5a),1.21,.3,0,0,0,Math.PI/2))}
function propPillar(col,h){const g=new THREE.Group();g.add(part(box(1.1,.3,1.1),col,0,.15,0),flat(cyl(.4,.45,h,8),col,0,h/2+.3,0));if(h>2.5)g.add(part(box(1,.3,1),col,0,h+.45,0));else g.add(flat(dod(.35),col,.6,.2,.4));return g}
function propBones(){const g=new THREE.Group(),b=0xe8e2cf;g.add(at(part(sph(.15,10),b),0,.13,0,0,0,0,[1,1,1.1]),glow(sph(.03,6),0x200000,-.05,.15,.13),glow(sph(.03,6),0x200000,.05,.15,.13));
  for(let i=0;i<3;i++)g.add(at(part(cyl(.025,.025,.5,5),b),rnd(-.4,.4),.04,rnd(-.4,.4),Math.PI/2,rnd(0,3),0));return g}
function propCrystal(){const g=new THREE.Group();for(let i=0;i<4;i++){const c=glow(oct(rnd(.25,.5)),pick([0x9fe8ff,0x7ad0ff,0xc8f4ff]),rnd(-.3,.3),.4,rnd(-.3,.3));c.scale.y=rnd(1.8,3);c.rotation.set(rnd(-.4,.4),rnd(0,3),rnd(-.4,.4));g.add(c)}return g}
function propBrazier(col=0xff8a30){const g=new THREE.Group();g.add(metal(cyl(.08,.12,1.1,8),0x3a3030,0,.55,0),metal(cyl(.4,.2,.3,10),0x4a3a30,0,1.2,0),glow(cone(.3,.6,8),col,0,1.6,0));
  const l=new THREE.PointLight(col,1.4,11,1.6);l.position.y=1.9;g.add(l);g.userData.flame=g.children[2];g.userData.light=l;return g}
function propIcicle(){const c=glow(cone(.25,rnd(1.5,3),6),0xbfe8ff);c.position.y=c.geometry.parameters.height/2;return grp(c)}

/* ---------- NECROMANCER & SUMMONS ---------- */
function buildGigaSkel(){
  const g=buildSkeleton({helm:1,eyes:0x40ff80,scale:2.1});const u=g.userData;
  const sh=new THREE.Group();sh.position.set(-.38,1.0,.3);
  const s=part(box(.55,.8,.06),0x3a4a3a);sh.add(s,metal(box(.6,.06,.08),0x8a8a90,0,.38,0),metal(box(.6,.06,.08),0x8a8a90,0,-.38,0),glow(sph(.08,8),0x40ff80,0,0,.05));
  g.add(sh);
  for(let i=0;i<6;i++){const a=i/6*TAU;g.add(at(part(cone(.04,.22,4),0xe8e2cf),Math.cos(a)*.2,1.25,Math.sin(a)*.2-.05,Math.sin(a)*1.2,0,-Math.cos(a)*1.2))}
  g.add(at(new THREE.Mesh(new THREE.RingGeometry(.6,.68,32),bmat(0x40ff80,.6,true)),0,.05,0,-Math.PI/2));
  return g;
}
function buildEagle(){
  const g=new THREE.Group(),b=0x6a4a2a;
  const body=part(capsule(.16,.4,10),b,0,0,0);body.rotation.x=Math.PI/2;g.add(body);
  g.add(part(sph(.15,10),0xf4f0e8,0,.08,.33),at(part(cone(.05,.16,6),0xffc030),0,.05,.5,Math.PI/2+.4),glow(sph(.025,6),0xffd030,-.07,.12,.42),glow(sph(.025,6),0xffd030,.07,.12,.42));
  g.add(at(part(box(.22,.04,.3),b),0,0,-.38,-.1));
  const wings=[];[-1,1].forEach(s=>{const w=new THREE.Group();w.position.set(s*.12,.05,0);
    w.add(at(part(box(.65,.04,.34),0x5a3a1c),s*.33,0,0),at(part(box(.3,.03,.26),0x3a2410),s*.75,0,-.05));g.add(w);wings.push(w)});
  g.userData={wings};g.scale.setScalar(1.3);return g;
}
function buildBarrel(col,sym){
  const g=new THREE.Group();
  g.add(part(lathe('barrel'+col,[[0,0],[.38,0],[.46,.3],[.48,.45],[.46,.6],[.38,.9],[0,.9]],14),col));
  [.12,.45,.78].forEach(y=>g.add(metal(tor(y===.45?.485:.43,.025,TAU,4,20),0x5a5a60,0,y,0)).children);
  g.children.slice(1).forEach(c=>c.rotation.x=Math.PI/2);
  if(sym==='hp')g.add(glow(box(.32,.04,.1),0xffffff,0,.92,0),glow(box(.1,.04,.32),0xffffff,0,.92,0));
  else g.add(at(glow(sph(.12,10),0xd0e8ff),0,.95,0,0,0,0,[1,.5,1]),at(glow(cone(.09,.16,8),0xd0e8ff),0,.98,-.1,-Math.PI/2));
  return g;
}
function buildSage(){
  const g=humanoid({skin:0xe0b898,top:0x2a4a8a,pants:0x1a2a5a,boots:0x2a2420,sleeve:0x2a4a8a,w:1,belt:0xd4a017,brow:0xeeeeee,hair:0xeeeeee});
  const u=g.userData;
  g.add(part(lathe('srobe2',[[.3,0],[.38,-.35],[.5,-.92],[0,-.92]],16),0x22407a,0,.95,0));
  u.head.add(at(part(cone(.18,.6,12),0xeeeeee),0,-.38,.1,Math.PI+.2));
  const st=new THREE.Group();st.position.set(-.5,.95,.2);st.add(part(cyl(.04,.05,2,8),0x5a3a1c,0,.1,0));
  const orb=glow(sph(.16,12),0xffd060,0,1.2,0);st.add(orb);const l=new THREE.PointLight(0xffc040,1.2,7);l.position.y=1.2;st.add(l);g.add(st);
  const book=new THREE.Group();book.position.set(.55,1.5,.4);book.add(part(box(.4,.06,.3),0x7a1a1a),part(box(.36,.07,.27),0xf4ecd8,0,.01,0));g.add(book);
  g.userData.book=book;g.userData.orb=orb;
  return g;
}
