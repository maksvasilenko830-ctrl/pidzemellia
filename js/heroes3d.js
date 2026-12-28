/* ===== HERO MODELS — detailed builds matched to the character portraits ===== */
function sunEmblem(r,col){
  const g=new THREE.Group();
  const c=metal(cyl(r*.42,r*.42,.03,18),col);c.rotation.x=Math.PI/2;g.add(c);
  g.add(at(metal(cyl(r*.2,r*.2,.04,12),0xffe08a),0,0,.015,Math.PI/2));
  for(let i=0;i<12;i++){const a=i/12*TAU,L=i%2?r*.42:r*.6;const ray=metal(cone(r*.1,L,4),col);ray.position.set(Math.cos(a)*(r*.42+L/2),Math.sin(a)*(r*.42+L/2),0);ray.rotation.z=a-Math.PI/2;ray.scale.z=.35;g.add(ray)}
  return g;
}
function skullMesh(s=1,eye=0){
  const g=new THREE.Group(),b=0xe6dfcc;
  const cr=part(sph(.13*s,12),b,0,0,0);cr.scale.set(1,1.02,1.12);g.add(cr);
  g.add(part(box(.15*s,.06*s,.1*s),b,0,-.1*s,.05*s));
  for(let i=-2;i<=2;i++)g.add(part(box(.018*s,.025*s,.02*s),0xfaf6e8,i*.026*s,-.075*s,.105*s));
  [-1,1].forEach(sd=>g.add(eye?glow(sph(.032*s,8),eye,sd*.048*s,.0,.11*s):part(sph(.034*s,8),0x1a1410,sd*.048*s,0,.105*s)));
  g.add(part(cone(.018*s,.04*s,3),0x1a1410,0,-.04*s,.125*s));
  return g;
}
function hairStrands(head,col,n,len,r=.21,from=-1.25,to=1.25,y=-.04,tilt=.25,thick=.048){
  for(let i=0;i<n;i++){const a=from+(to-from)*i/(n-1);const L=len*(1-Math.abs(a)*.12);
    const s=part(capsule(thick,L),col,Math.sin(a)*r,y-L/2,-Math.cos(a)*r*.88);s.rotation.x=tilt;s.rotation.z=-Math.sin(a)*.22;head.add(s)}
}
/* curved, flared cloth that hangs from a pivot at its top edge; jag>0 tears the hem */
const CAPEM={};
function capeMat(col){if(!CAPEM[col]){CAPEM[col]=new THREE.MeshStandardMaterial({color:col,roughness:.95,metalness:0,side:THREE.DoubleSide});CACHED.add(CAPEM[col])}return CAPEM[col]}
function capeGeo(w,h,curve=.12,flare=.35,jag=0){return geo('cape'+[w,h,curve,flare,jag],()=>{const p=new THREE.PlaneGeometry(w,h,8,8);p.translate(0,-h/2,0);const v=p.attributes.position;
  for(let i=0;i<v.count;i++){let x=v.getX(i),y=v.getY(i);const k=-y/h;x*=1+k*flare;const e=x/(w*(1+k*flare)/2);let z=curve*(e*e)+Math.sin(k*Math.PI)*.04-k*.05;
    if(jag&&k>.98){const col=Math.round((e+1)*4);y+=(col%2?jag:jag*.35)}v.setXYZ(i,x,y,z)}p.computeVertexNormals();return p})}
function capeMesh(w,h,col,x,y,z,o={}){const g=new THREE.Group();g.position.set(x,y,z);const m=new THREE.Mesh(capeGeo(w,h,o.curve,o.flare,o.jag),capeMat(col));m.castShadow=true;m.userData.cloth=1;g.add(m);
  if(o.trim){const fl=o.flare??.35,cu=o.curve??.12;for(let i=0;i<9;i++){const k=i/8;g.add(metal(box(w*(1+fl)/8.6,.035,.03),o.trim,(k-.5)*w*(1+fl),-h+.02,-.05+cu*((k-.5)*2)**2))}}
  return g}
function chain(g,x0,y0,z0,x1,y1,z1,n,col=0x6a6a70){
  for(let i=0;i<n;i++){const k=i/(n-1);const l=metal(tor(.035,.011,TAU,4,8),col,lerp(x0,x1,k),lerp(y0,y1,k)-Math.sin(k*Math.PI)*.05,lerp(z0,z1,k));l.rotation.y=i%2?Math.PI/2:0;l.rotation.x=Math.atan2(y1-y0,Math.hypot(x1-x0,z1-z0))+Math.PI/2;g.add(l)}
}
/* ---------- TANK: bearded paladin in steel & gold, sun crest, fur mantle, red scarf ---------- */
function buildTank(){
  const steel=0x8f9aa8,dsteel=0x5a626e,gold=0xc9a248,red=0x8c1c1c,fur=0x5c4a3a,hair=0x24170e;
  const g=humanoid({skin:0xd4a07c,top:steel,pants:0x2a2c34,pants2:steel,boots:dsteel,bootTop:steel,glove:dsteel,shoulder:steel,sleeve:0x4a4e58,w:1.3,bulk:1.12,belt:0x4a2c16,hair,brow:hair,eye:0x4a3020,fingers:1,face:1,lips:0x8a4a3a});
  const u=g.userData,h=u.head;h.scale.setScalar(.86);h.position.y=1.69;
  hairStrands(h,hair,9,.26,.2,-1.3,1.3,-.02,.3,.055);
  h.add(at(part(box(.36,.07,.14),hair),0,.17,.1,-.55),at(part(capsule(.045,.12),hair),-.17,.05,.1,0,0,.3),at(part(capsule(.045,.12),hair),.17,.05,.1,0,0,-.3));
  const beard=part(sph(.16,14),hair,0,-.13,.09);beard.scale.set(1.08,.82,.82);h.add(beard);
  h.add(at(part(capsule(.022,.07),hair),-.045,-.075,.215,0,0,1.25),at(part(capsule(.022,.07),hair),.045,-.075,.215,0,0,-1.25));
  // breastplate, sun crest, banded abdomen, tassets
  const bp=metal(torsoGeo(1.4,.6,1.12),steel,0,.9,0);bp.scale.z=.95;g.add(bp);
  const sun=sunEmblem(.14,gold);sun.position.set(0,1.24,.47);g.add(sun);
  for(let i=0;i<3;i++)g.add(metal(box(.6-i*.05,.065,.08),i%2?steel:dsteel,0,1.0-i*.07,.37-i*.012));
  for(let i=0;i<5;i++)g.add(metal(sph(.022,6),gold,-.2+i*.1,1.06,.415));
  [-1,1].forEach(s=>{g.add(at(metal(box(.22,.28,.05),steel),s*.22,.72,.31,-.12,0,s*.1),at(metal(box(.22,.04,.055),gold),s*.22,.84,.32,-.12,0,s*.1),at(metal(box(.22,.28,.05),dsteel),s*.22,.72,-.29,.12,0,-s*.1))});
  // layered pauldrons + vambraces (follow the arm bones)
  [u.armL,u.armR].forEach((a,i)=>{const s=i?1:-1;
    for(let k=0;k<3;k++){const d=metal(dome(.22-k*.025,16),k===0?steel:dsteel,s*.03,.06-k*.075,0);d.scale.set(1.2,.72,1.08);d.rotation.z=-s*.38;a.add(d)}
    a.add(at(metal(tor(.215,.022,Math.PI,5,16),gold),s*.03,.07,0,Math.PI/2,0,-s*.38));a.add(metal(sph(.04,8),gold,s*.12,.16,0));
    const el=a.userData.elbow;el.add(metal(cyl(.088,.078,.2,12),steel,0,-.16,0),at(metal(tor(.085,.016,TAU,5,14),gold),0,-.07,0,Math.PI/2),at(metal(tor(.08,.014,TAU,5,14),gold),0,-.25,0,Math.PI/2));
    el.add(at(metal(cone(.07,.1,6),steel),0,0,-.07,-Math.PI/2))});
  // fur mantle + scarf + cape
  for(let i=0;i<14;i++){const a=i/14*TAU;const f=flat(dod(.1),i%2?fur:0x6e5a46,Math.cos(a)*.27,1.5+(i%3)*.02,Math.sin(a)*.22-.03);f.scale.set(1.3,.75,1);g.add(f)}
  g.add(at(part(tor(.17,.05,TAU,6,16),red),0,1.53,.02,Math.PI/2),at(part(sph(.07,8),red),.13,1.47,.25),at(part(box(.1,.34,.03),red),.16,1.3,.3,-.25,0,-.2));
  const cape=capeMesh(.8,1.3,0x5a1616,0,1.52,-.36,{curve:.16,flare:.4,trim:gold});g.add(cape);u.cape=cape;
  g.add(at(metal(cyl(.035,.035,.84,8),gold),0,1.53,-.37,0,0,Math.PI/2));
  [u.kneeL,u.kneeR].forEach(k=>{const d=metal(dome(.11,12),steel,0,.02,.06);d.rotation.x=Math.PI/2;k.add(d);k.add(metal(sph(.025,6),gold,0,.02,.17))});
  // shield with sun
  const sh=new THREE.Group(),shI=new THREE.Group();shI.scale.setScalar(.7);sh.add(shI);sh.position.set(-.64,1.0,.4);
  const disc=metal(cyl(.64,.64,.09,32),dsteel);disc.rotation.x=Math.PI/2;
  const face=part(cyl(.57,.57,.02,32),0x24345e,0,0,.05);face.rotation.x=Math.PI/2;
  const ss=sunEmblem(.32,gold);ss.position.z=.07;
  shI.add(disc,face,ss,metal(tor(.64,.055,TAU,6,32),steel,0,0,.03),metal(tor(.5,.018,TAU,4,32),gold,0,0,.065));
  for(let i=0;i<14;i++){const a=i/14*TAU;shI.add(metal(sph(.03,6),gold,Math.cos(a)*.6,Math.sin(a)*.6,.075))}
  g.add(sh);
  // flanged mace
  const piv=new THREE.Group();piv.position.set(.64,1.0,.14);
  const mace=new THREE.Group();mace.rotation.x=Math.PI/2;
  mace.add(part(cyl(.045,.05,1.0,8),0x3a2410,0,.38,0),metal(cyl(.065,.065,.08,8),gold,0,-.1,0),metal(sph(.06,8),gold,0,-.16,0));
  for(let i=0;i<5;i++)mace.add(metal(tor(.05,.01,TAU,4,8),0x2a1a0a,0,.05+i*.08,0).rotateX(Math.PI/2));
  mace.add(metal(cyl(.1,.13,.32,10),0x7a828c,0,.98,0),metal(cone(.08,.16,8),0x9aa3b0,0,1.22,0));
  for(let i=0;i<7;i++){const a=i/7*TAU;const fl=metal(box(.03,.34,.14),0xa8b0ba,Math.cos(a)*.13,.98,Math.sin(a)*.13);fl.rotation.y=-a;mace.add(fl)}
  piv.add(mace);g.add(piv);u.weapon=piv;u.shield=sh;g.scale.setScalar(1.12);return g;
}
/* ---------- ASSASSIN: hooded, masked, red scarf, layered leathers, sword on the back ---------- */
function buildAssassin(){
  const lea=0x2c2326,dark=0x141215,red=0x7c1018,stud=0x8a8078;
  const g=humanoid({skin:0xc8957a,top:lea,pants:0x19171b,boots:0x2a1f18,bootTop:lea,glove:0x1a1618,sleeve:lea,w:.92,belt:0x3a2418,eye:0x6a2a2a,brow:0x111111,fingers:1,face:1});
  const u=g.userData,h=u.head;h.scale.setScalar(.86);h.position.y=1.69;
  const hood=part(sph(.29,18),dark,0,.07,-.11);hood.scale.set(1.06,1.12,1.04);h.add(hood);
  h.add(at(part(cone(.15,.42,10),dark),0,.24,-.26,-1.05));
  const brim=part(tor(.215,.04,Math.PI*1.3,6,18),0x1c181c,0,.03,.13);brim.rotation.z=-.15*Math.PI;h.add(brim);
  h.add(at(part(box(.34,.14,.11),0x0b0a0c),0,-.095,.17),at(part(box(.36,.025,.12),red),0,-.02,.175));
  // scarf + tails
  g.add(at(part(tor(.15,.065,TAU,6,16),red),0,1.52,0,Math.PI/2));
  const sc=part(box(.15,.75,.035),red,.12,1.18,-.32);sc.rotation.set(.28,0,.2);g.add(sc);u.scarf=sc;
  g.add(at(part(box(.12,.55,.03),0x5a0c12),-.05,1.24,-.3,.32,0,-.15));
  // layered leather chest plates with red trim + stitching
  [[1.32,.5],[1.2,.47],[1.08,.43]].forEach(([y,w2],i)=>{g.add(part(box(w2,.11,.06),i%2?0x3a2c2e:lea,0,y,.31-i*.01),part(box(w2,.018,.065),red,0,y-.055,.31-i*.01));for(let k=0;k<6;k++)g.add(part(box(.012,.04,.065),0x6a5a50,-w2/2+.05+k*(w2-.1)/5,y+.02,.32-i*.01))});
  [-1,1].forEach(s=>{g.add(at(part(box(.06,.82,.02),0x3a2418),s*.06,1.15,.34,0,0,s*.55));g.add(metal(box(.07,.06,.03),stud,0,1.14,.36))});
  [-.22,.2,.0].forEach((x,i)=>g.add(part(box(.12,.12,.08),0x4a3220,x,.86,.27-Math.abs(x)*.2)));
  for(let i=0;i<3;i++)g.add(at(metal(box(.025,.16,.01),0xc8ccd0),.28-i*.04,.88,.22,0,0,.2));
  // sword on the back
  const sw=new THREE.Group();sw.position.set(0,1.15,-.33);sw.rotation.z=.62;
  sw.add(part(cyl(.05,.04,1.05,8),0x1c1618,0,-.15,0),metal(cone(.05,.08,8),stud,0,-.71,0).rotateX(Math.PI),metal(box(.26,.04,.05),0x9a8a6a,0,.4,0),part(cyl(.03,.03,.22,6),0x2a1810,0,.53,0),metal(sph(.045,8),0x9a8a6a,0,.66,0));
  g.add(sw);
  // tattered cloak strips
  for(let i=0;i<5;i++){const c=part(box(.14,.75+((i*7)%3)*.12,.03),i%2?0x1a161a:dark,-.28+i*.14,1.02,-.31);c.rotation.x=.14;g.add(c);if(i===2)u.cloak=c}
  // bracers + knee pads
  [u.elbowL,u.elbowR].forEach(el=>{el.add(part(cyl(.078,.07,.18,10),0x3a2a22,0,-.15,0));for(let k=0;k<3;k++)el.add(metal(sph(.018,6),stud,0,-.08-k*.06,.075))});
  [u.kneeL,u.kneeR].forEach(k=>{const d=part(dome(.095,10),0x3a2a22,0,.02,.05);d.rotation.x=Math.PI/2;k.add(d)});
  const r=fixDagger(daggerMesh(1.2));r.position.set(.4,.86,.22);const l=fixDagger(daggerMesh(1.2));l.position.set(-.4,.86,.22);g.add(r,l);
  u.weapon=r;u.weapon2=l;return g;
}
/* ---------- ARCHER: red braid draped over the shoulder, green hooded cloak, leather corset, longbow ---------- */
function buildArcher(){
  const hair=0x8a3418,green=0x2c5a32,dgreen=0x1c3e22,lea=0x5a3a22,dlea=0x3e2818;
  const g=humanoid({skin:0xf0c8a4,top:0x3e5a36,pants:0x3a2c20,boots:0x4a3018,bootTop:lea,glove:lea,sleeve:0x2f5a34,w:.84,bulk:.95,belt:dlea,hair,eye:0x3a7a4a,brow:0x6a2a10,fingers:1,face:1,lips:0xb86060});
  const u=g.userData,h=u.head;h.scale.setScalar(.86);h.position.y=1.69;
  hairStrands(h,hair,7,.16,.2,-1.2,1.2,-.02,.3,.045);
  h.add(at(part(capsule(.04,.14),hair),.17,-.02,.12,0,0,-.15),at(part(box(.3,.06,.1),hair),.03,.16,.12,-.5,0,-.15));
  // braid over the left shoulder down the chest
  const path=[[-.1,-.04,-.17],[-.17,-.14,-.12],[-.22,-.25,-.03],[-.24,-.35,.07],[-.22,-.45,.16],[-.2,-.55,.21],[-.18,-.64,.24],[-.17,-.72,.25]];
  path.forEach(([x,y,z],i)=>{const r=.058-i*.003;h.add(part(sph(r,10),hair,x+(i%2?.012:-.012),y,z));if(i%2)h.add(part(sph(r*.7,8),0x7a2c12,x-(i%2?.02:-.02),y-.04,z))});
  h.add(at(part(tor(.035,.014,TAU,4,10),green),-.17,-.75,.25,Math.PI/2),at(part(cone(.04,.12,6),hair),-.17,-.83,.25,Math.PI));
  // hood down + long cloak
  g.add(at(part(tor(.21,.075,TAU,8,18),green),0,1.5,-.02,Math.PI/2),at(part(box(.4,.32,.07),dgreen),0,1.5,-.27,.5));
  const cl=capeMesh(.62,1.2,dgreen,0,1.52,-.26,{curve:.15,flare:.45});g.add(cl);u.cloak=cl;
  g.add(at(part(box(.68,.05,.04),0xb08a40),0,1.53,-.28));
  // leather corset with lacing + skirt
  const cor=part(torsoGeo(.9,.42,.95),lea,0,.88,0);cor.scale.z=.97;g.add(cor);
  for(let i=0;i<5;i++)g.add(at(part(box(.09,.012,.012),0xe0c890),0,.95+i*.07,.27,0,0,(i%2?.5:-.5)));
  g.add(part(lathe('askirt',[[.27,0],[.37,-.3],[0,-.3]],16),green,0,.95,0));
  // single leather pauldron (bow side) + bracers
  {const d=part(dome(.17,14),lea,-.03,.05,0);d.scale.set(1.15,.7,1.05);d.rotation.z=.4;u.armL.add(d);u.armL.add(at(metal(tor(.165,.014,Math.PI,4,14),0xb08a40),-.03,.06,0,Math.PI/2,0,.4))}
  [u.elbowL,u.elbowR].forEach(el=>{el.add(part(cyl(.072,.064,.18,10),dlea,0,-.15,0),at(part(tor(.07,.012,TAU,4,12),0xb08a40),0,-.08,0,Math.PI/2))});
  g.add(part(box(.14,.13,.08),dlea,.2,.86,.18),at(metal(box(.03,.18,.012),0xc8ccd0),-.2,.82,.2,0,0,-.2));
  // quiver with fletchings
  const q=new THREE.Group();q.position.set(.2,1.18,-.3);q.rotation.z=.35;
  q.add(part(cyl(.1,.085,.66,12),0x6b4423),part(cyl(.105,.105,.05,12),0xb08a40,0,.3,0),part(cyl(.105,.105,.04,12),0xb08a40,0,-.2,0));
  for(let i=0;i<7;i++){const x=-.05+(i%4)*.033,z=(i>3?.03:-.02);q.add(part(box(.012,.32,.012),0xddd2b0,x,.44,z),part(box(.05,.09,.008),i%3?0xc03030:0xf0f0f0,x,.6,z))}
  g.add(q);
  // recurve longbow
  const bw=new THREE.Group();
  const up=part(tor(.42,.028,Math.PI*.55,6,14),0x6a3a1a,0,.32,0);up.rotation.z=-Math.PI*.05;
  const dn=part(tor(.42,.028,Math.PI*.55,6,14),0x6a3a1a,0,-.32,0);dn.rotation.z=Math.PI*.5+Math.PI*.05;dn.scale.y=-1;
  bw.add(part(tor(.62,.03,Math.PI*1.1,6,22),0x7a4a20).rotateZ(-Math.PI/2-.16),part(box(.012,1.3,.012),0xeeeeee),part(cyl(.04,.04,.18,8),0x3a2410,-.01,0,0));
  bw.rotation.y=-Math.PI/2;const piv=new THREE.Group();piv.position.set(-.32,1.08,.42);piv.add(bw);g.add(piv);u.weapon=piv;
  g.scale.setScalar(.98);return g;
}
/* ---------- MAGE: grey-haired archmage, long beard, embroidered violet robes, orb staff ---------- */
function buildMage(){
  const vio=0x3a1f5a,dvio=0x281440,gold=0xc9a248,hair=0xc8c8cc;
  const g=humanoid({skin:0xdcb090,top:vio,pants:0x24143a,boots:0x221830,sleeve:vio,w:1,belt:gold,brow:0xe8e8ec,hair,eye:0x6aa8ff,eyeE:0x1a3a80,fingers:1,face:1,lips:0x9a6a5a});
  const u=g.userData,h=u.head;h.scale.setScalar(.86);h.position.y=1.69;
  hairStrands(h,hair,11,.34,.21,-1.5,1.5,-.02,.18,.05);
  [-1,1].forEach(s=>h.add(at(part(capsule(.045,.28),hair),s*.2,-.14,.04,0,0,s*.12)));
  const bd=part(cone(.16,.6,12),0xe8e8ec,0,-.38,.11);bd.rotation.x=Math.PI+.22;h.add(bd);
  h.add(at(part(cone(.08,.35,8),0xd8d8dc),-.08,-.28,.14,Math.PI+.3,0,-.2),at(part(cone(.08,.35,8),0xd8d8dc),.08,-.28,.14,Math.PI+.3,0,.2));
  h.add(at(part(capsule(.024,.09),0xe8e8ec),-.055,-.075,.215,0,0,1.1),at(part(capsule(.024,.09),0xe8e8ec),.055,-.075,.215,0,0,-1.1));
  // robe with gold trims and embroidered runes down the front
  g.add(part(lathe('robe2',[[.3,0],[.36,-.3],[.47,-.65],[.57,-.92],[0,-.92]],20),dvio,0,.95,0));
  g.add(part(lathe('robeTrim2',[[.575,-.86],[.58,-.92],[.52,-.92],[.52,-.86]],20),gold,0,.95,0),at(part(tor(.43,.014,TAU,4,24),gold),0,.4,0,Math.PI/2));
  const rr=y=>{const t=.95-y;return t<.3?.3+t/.3*.06:t<.65?.36+(t-.3)/.35*.11:.47+(t-.65)/.27*.1};
  for(let y=.12;y<.92;y+=.09){const r=rr(y)+.008;g.add(part(box(.05,.05,.012),gold,0,y,r),part(box(.016,.08,.012),gold,-.05,y,r-.004),part(box(.016,.08,.012),gold,.05,y,r-.004))}
  // high collar, mantle, amulet
  g.add(part(cyl(.2,.16,.2,18,1),vio,0,1.56,0),at(part(tor(.2,.016,TAU,4,20),gold),0,1.66,0,Math.PI/2));
  [u.armL,u.armR].forEach((a,i)=>{const s=i?1:-1;const d=part(dome(.17,14),vio,s*.02,.05,0);d.scale.set(1.2,.75,1.1);d.rotation.z=-s*.35;a.add(d);a.add(at(part(tor(.165,.014,Math.PI,4,14),gold),s*.02,.06,0,Math.PI/2,0,-s*.35));
    a.add(part(lathe('sleeve2',[[.08,0],[.12,-.2],[.17,-.44],[.0,-.44]],12),vio,0,-.2,0),at(part(tor(.16,.012,TAU,4,14),gold),0,-.62,0,Math.PI/2))});
  chain(g,-.16,1.48,.2,.16,1.48,.2,9,gold);g.add(glow(oct(.065),0xb070ff,0,1.3,.34),at(metal(tor(.07,.014,TAU,4,12),gold),0,1.3,.33));
  g.add(part(box(.12,.12,.08),0x3a2418,-.24,.88,.2),part(box(.1,.14,.07),0x5a2a1a,.26,.86,.17));
  // staff: twisted wood, claws gripping a violet orb, orbiting rune ring
  const piv=new THREE.Group();piv.position.set(.52,.95,.26);
  for(let i=0;i<5;i++){const s=part(cyl(.035,.045,.45,7),i%2?0x4a2a14:0x5a3a1c,Math.sin(i*1.7)*.012,-.8+i*.42,Math.cos(i*1.7)*.012);s.rotation.z=(i%2?.04:-.04);piv.add(s)}
  for(let k=0;k<3;k++){const a=k/3*TAU;const c=part(cone(.025,.32,5),0x3a2410,Math.cos(a)*.09,1.2,Math.sin(a)*.09);c.rotation.z=-Math.cos(a)*.45;c.rotation.x=Math.sin(a)*.45;piv.add(c)}
  const orbG=new THREE.Group();orbG.position.y=1.32;
  const core=glow(sph(.13,14),0xb070ff);orbG.add(core,new THREE.Mesh(sph(.21,12),hmat(0x9a50ff,.28,true)),at(glow(tor(.24,.012,TAU,4,24),0xd0a0ff),0,0,0,Math.PI/2.4),at(glow(tor(.28,.008,TAU,4,24),0xd0a0ff),0,0,0,0,0,Math.PI/3));
  piv.add(orbG);u.orb=orbG;
  const l=new THREE.PointLight(0xa060ff,1.1,6);l.position.y=1.32;piv.add(l);
  g.add(piv);u.weapon=piv;return g;
}
/* ---------- NECROMANCER: hooded lich-priest, green eyes, skull pauldrons, chains, spirit fire ---------- */
function buildNecro(){
  const robe=0x1a181e,dark=0x0e0c10,bone=0xe6dfcc,green=0x40ff80;
  const g=humanoid({skin:0x7a867a,top:0x24222a,pants:0x141218,boots:0x221c18,sleeve:0x24222a,w:.95,belt:0x2a3a22,brow:0x101010,eye:green,eyeE:green,fingers:1,face:1,lips:0x3a3a3a,hand:0x7a867a});
  const u=g.userData,h=u.head;h.scale.setScalar(.86);h.position.y=1.69;
  [-1,1].forEach(s=>h.add(at(part(sph(.04,8),0x3a4a3a),s*.11,-.06,.17,0,0,0,[1,1.4,.6])));
  const hood=part(sph(.3,18),dark,0,.08,-.11);hood.scale.set(1.1,1.14,1.04);h.add(hood);
  h.add(at(part(cone(.17,.45,10),dark),0,.26,-.28,-1.0));
  const brim=part(tor(.22,.045,Math.PI*1.3,6,18),0x1a161c,0,.03,.13);brim.rotation.z=-.15*Math.PI;h.add(brim);
  for(let i=0;i<6;i++){const a=-1+i*.4;h.add(at(part(box(.05,.12,.02),dark),Math.sin(a)*.22,-.16,Math.cos(a)*.13+.02,0,0,a*.2))}
  // robe with tattered hem
  g.add(part(lathe('nrobe2',[[.3,0],[.37,-.3],[.49,-.62],[.58,-.9],[0,-.9]],18),robe,0,.95,0));
  for(let i=0;i<10;i++){const a=i/10*TAU;const st=part(box(.13,.22+(i*5%3)*.06,.02),i%2?robe:dark,Math.sin(a)*.57,.0,Math.cos(a)*.57);st.rotation.y=a;g.add(st)}
  g.add(glow(lathe('nrobeTrim2',[[.585,-.84],[.59,-.88],[.54,-.88],[.54,-.84]],18),0x2a8a4a,0,.95,0));
  // ribcage plate, chain across chest, skull belt
  for(let i=0;i<4;i++)g.add(at(part(tor(.19-i*.018,.02,Math.PI,4,12),bone),0,1.08+i*.09,.24-i*.01,0,0,Math.PI));
  g.add(part(box(.04,.36,.03),bone,0,1.22,.29));
  chain(g,-.32,1.42,.18,.24,.95,.3,13,0x5a5a60);
  [-.2,0,.2].forEach((x,i)=>{const s=skullMesh(.55,i===1?green:0);s.position.set(x,.88,.3-Math.abs(x)*.25);g.add(s)});
  // skull pauldrons with bone spikes
  [u.armL,u.armR].forEach((a,i)=>{const s=i?1:-1;const sk=skullMesh(.95,green);sk.position.set(s*.05,.13,.0);sk.rotation.z=-s*.25;a.add(sk);
    for(let k=0;k<3;k++)a.add(at(part(cone(.035,.26,5),bone),s*(.02+k*.06),.2,-.08+k*.07,0,0,-s*(.5+k*.25)));
    a.userData.elbow.add(part(cyl(.072,.064,.16,8),0x2a2a24,0,-.14,0))});
  const cape=capeMesh(.74,1.35,dark,0,1.5,-.28,{curve:.17,flare:.55,jag:.16});g.add(cape);u.cloak=cape;
  // spirit fire in the off hand
  const hf=new THREE.Group();hf.position.set(0,-.43,.05);hf.add(glow(sph(.075,10),green),new THREE.Mesh(sph(.14,10),hmat(green,.3,true)));u.elbowL.add(hf);u.handOrb=hf;
  // orbiting wisps
  const wisps=new THREE.Group();wisps.position.y=1.15;for(let i=0;i<4;i++){const a=i/4*TAU;wisps.add(glow(sph(.045,8),0x80ffb0,Math.cos(a)*.75,Math.sin(i*1.7)*.25,Math.sin(a)*.75))}g.add(wisps);u.wisps=wisps;
  // skull staff
  const piv=new THREE.Group();piv.position.set(.5,.95,.24);
  piv.add(part(cyl(.035,.045,2.1,8),0x2a2420,0,.1,0));
  for(let k=0;k<4;k++)piv.add(at(part(cone(.02,.22,4),bone),Math.cos(k*1.57)*.07,1.05,Math.sin(k*1.57)*.07,Math.sin(k*1.57)*.5,0,-Math.cos(k*1.57)*.5));
  const sk=skullMesh(1.1,green);sk.position.y=1.22;piv.add(sk);
  const orb=glow(oct(.09),green,0,1.5,0);piv.add(orb);u.orb=orb;
  const l=new THREE.PointLight(green,1,6);l.position.y=1.3;piv.add(l);
  g.add(piv);u.weapon=piv;return g;
}
