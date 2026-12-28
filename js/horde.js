/* =====================================================================
   HORDE — the creatures of the new lands. Parametric body plans
   (humanoids, golems, beasts, bugs, flyers, serpents, frogs), weapon and
   armour kits, combat roles (leapers, casters, summoners, burrowers,
   leeches, swoopers, blinkers, healers, statues, watchers, splitters),
   a skill system for elites and the nine new mini-bosses.
   All custom geometry is cached per creature type.
   ===================================================================== */
const HS=(c,o={})=>stdMat('h'+c+'|'+(o.r??'')+(o.m??'')+(o.e??'')+(o.flat?'f':''),c,o);
const SCL=(c,k)=>scaledMat('m'+c+k,c,2,3,{r:.55,m:.1,bump:.04});
const GLO=(c,i=1.8)=>glowMat('h'+c+i,c,i);
const DBL=c=>brMat('dbl'+c,()=>new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:.85}));
const TR=(c,op=.55)=>brMat('tr'+c+op,()=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.6,transparent:true,opacity:op,roughness:.3,depthWrite:false}));
const bladeGeo=(len,w)=>geo('bl'+len+w,()=>sculptBox(w,len,.035,(v,hx,hy)=>{const k=(v.y+hy)/(2*hy);if(k>.78)v.x*=Math.max(.05,(1-k)/.22);v.y+=hy;if(Math.abs(v.z)>.01)v.z*=1-.6*Math.abs(v.x)/hx}));

/* ---------- weapons (long axis +y, grip at origin) ---------- */
const W={
  sword(c,gc){return grp(part(cyl(.03,.03,.22,6),0x2a1a10,0,-.08,0),metal(box(.26,.04,.05),0xb08a40,0,.04,0),MS(bladeGeo(.95,.1),gc?GLO(gc,1.2):mat(c,0,.3,.8),0,.05,0))},
  greatsword(c,gc){return grp(part(cyl(.035,.035,.42,6),0x2a1a10,0,-.18,0),metal(box(.42,.06,.07),0x5a4a40,0,.04,0),MS(bladeGeo(1.55,.18),gc?GLO(gc,1.1):mat(c,0,.3,.8),0,.06,0))},
  axe(c,gc){const h=MS(geo('axeh',()=>sculptBox(.42,.36,.05,(v,hx,hy)=>{if(v.x<0)v.y*=.35+.65*(v.x+hx)/hx*0;else v.y*=1+v.x/hx*.4})),mat(c,0,.3,.8),.2,.62,0);return grp(part(cyl(.03,.035,1,6),0x3a2614,0,.25,0),h)},
  greataxe(c,gc){const hm_=mat(c,0,.3,.8),hg=geo('gaxeh',()=>sculptBox(.55,.6,.06,(v,hx,hy)=>{v.y*=.55+.45*Math.abs(v.x)/hx}));return grp(part(cyl(.035,.04,1.8,6),0x2a1a10,0,.55,0),MS(hg,hm_,.3,1.25,0),MS(hg,hm_,-.3,1.25,0),metal(cone(.05,.25,5),0x6a6a70,0,1.6,0))},
  spear(c,gc){return grp(part(cyl(.025,.025,2,6),0x4a3420,0,.4,0),gc?glow(cone(.06,.32,4),gc,0,1.55,0):metal(cone(.06,.32,4),c,0,1.55,0))},
  trident(c,gc){const g=grp(part(cyl(.025,.025,2,6),c,0,.4,0),metal(box(.36,.04,.04),c,0,1.42,0));for(let k=-1;k<=1;k++)g.add(metal(cone(.035,.32,4),c,k*.16,1.6+(k?0:.06),0));return g},
  staff(c,gc){const g=grp(part(cyl(.03,.035,2,6),c||0x3a2614,0,.25,0));g.add(gc?glow(ico(.13,1),gc,0,1.32,0):part(sph(.12,8),0xe0d6c0,0,1.32,0));g.add(metal(tor(.14,.02,TAU,4,12),0x8a7a5a,0,1.2,0,));return g},
  skullstaff(c,gc){return grp(part(cyl(.03,.035,2,6),0x2a1a10,0,.25,0),part(sph(.13,10),0xe0d6c0,0,1.33,0),glow(sph(.035,6),gc||0x60ff80,-.05,1.35,.1),glow(sph(.035,6),gc||0x60ff80,.05,1.35,.1),part(cone(.03,.22,4),0xe0d6c0,-.12,1.45,0,0,0,.5),part(cone(.03,.22,4),0xe0d6c0,.12,1.45,0,0,0,-.5))},
  scythe(c,gc){return grp(part(cyl(.03,.03,2,6),0x2a1a10,0,.3,0),MS(geo('scyb',()=>curveGeo([[0,0,0],[.35,.05,0],[.7,-.15,0],[.95,-.5,0]],.06,.005,12,4)),gc?GLO(gc,1.2):mat(c,0,.3,.8),0,1.28,0))},
  mace(c){const g=grp(part(cyl(.03,.035,.8,6),0x3a2614,0,.2,0),metal(ico(.16,0),c,0,.68,0));for(let k=0;k<6;k++){const a=k/6*TAU;g.add(metal(cone(.035,.14,4),c,Math.cos(a)*.16,.68,Math.sin(a)*.16,Math.sin(a)*1.5,0,-Math.cos(a)*1.5))}return g},
  hammer(c,gc){return grp(part(cyl(.035,.04,1.3,6),0x3a2614,0,.4,0),metal(box(.5,.3,.3),c,0,1.05,0),gc?glow(box(.52,.06,.32),gc,0,1.05,0):null)},
  claws(c,gc){const g=new THREE.Group();for(let k=-1;k<=1;k++)g.add(at(gc?glow(cone(.025,.32,4),gc):metal(cone(.025,.32,4),c),k*.04,.12,.06,.5));return g},
  censer(c,gc){return grp(part(cyl(.006,.006,.5,3),0x8a7a5a,0,-.25,0),metal(sph(.11,8),c||0xb08a40,0,-.52,0),glow(sph(.06,6),gc||0xffd060,0,-.52,0))},
  rapier(c){return grp(metal(tor(.08,.015,TAU,4,12),0xc0a060,0,0,0,Math.PI/2),part(cyl(.025,.025,.18,6),0x2a1a10,0,-.08,0),metal(box(.025,1.1,.015),c,0,.6,0))},
  shovel(c){return grp(part(cyl(.03,.03,1.7,6),0x4a3420,0,.4,0),metal(box(.36,.42,.03),c||0x6a6a62,0,1.4,0))},
  anchor(c){const g=grp(metal(cyl(.05,.05,1.6,6),c,0,.5,0),metal(tor(.12,.03,TAU,4,12),c,0,1.36,0),MS(geo('anch',()=>curveGeo([[-.55,.15,0],[-.35,-.15,0],[0,-.28,0],[.35,-.15,0],[.55,.15,0]],.05,.05,12,6)),mat(c,0,.4,.7),0,-.2,0));g.add(metal(cone(.07,.2,4),c,-.56,-.02,0,0,0,.6),metal(cone(.07,.2,4),c,.56,-.02,0,0,0,-.6));return g},
  lantern(c,gc){return grp(part(cyl(.006,.006,.2,3),0x3a3a3a,0,-.1,0),metal(cyl(.1,.12,.26,6),0x2a2a2a,0,-.32,0),glow(sph(.08,6),gc||0x60ff80,0,-.32,0))},
  cleaver(c){return grp(part(cyl(.035,.035,.36,6),0x2a1a10,0,-.1,0),MS(geo('clv',()=>sculptBox(.5,.75,.05,(v,hx,hy)=>{v.y+=hy;if(v.x<0&&v.y>hy)v.x*=.6})),mat(c,0,.35,.7),.12,.08,0))},
  bow(c){const g=new THREE.Group();g.add(bowGroup(c||0x4a2e14,.55));return g}
};
const VERT={staff:1,skullstaff:1,spear:1,trident:1,scythe:1,censer:1,lantern:1,shovel:1};

/* ---------- humanoid kit ---------- */
function hm(o){
  const g=humanoid({w:o.w||1,bulk:o.bulk||1,skin:o.skin||0x8a7a6a,top:o.top||0x4a3a2a,pants:o.pants||o.top||0x3a2a1a,pants2:o.pants2,boots:o.boots||0x2a1a10,bootTop:o.bootTop,belt:o.belt||0x2a1a10,collar:o.collar,
    shoulder:o.shoulder,sleeve:o.sleeve,glove:o.glove,hand:o.hand,eye:o.eye||0x1a1a1a,eyeE:o.eyeE||0,brow:o.brow,hair:o.hair,face:o.face,noFace:o.noFace,fingers:o.fingers});
  const u=g.userData,hd=u.head;
  if(o.skinMat){const sk=o.skinMat;g.traverse(c=>{if(c.isMesh&&c.material.color&&c.material.color.getHex()===o.skin&&!c.material.emissive.getHex())c.material=sk})}
  if(o.glowEyes){hd.add(glow(sph(.045,6),o.glowEyes,-.08,.02,.2),glow(sph(.045,6),o.glowEyes,.08,.02,.2))}
  const H={
    great(){hd.add(metal(cyl(.25,.24,.42,12),o.armor||0x5a5a62,0,.03,0),part(box(.3,.03,.05),0x050505,0,.04,.24),metal(cone(.26,.12,12),o.armor||0x5a5a62,0,.3,0))},
    horned(){hd.add(metal(dome(.25,12),o.armor||0x3a3a40,0,.04,0));[-1,1].forEach(s=>hd.add(MS(geo('horn'+s,()=>curveGeo([[s*.18,.12,0],[s*.38,.25,-.02],[s*.46,.5,-.1],[s*.36,.7,-.2]],.06,.008,10,6)),HS(o.hornC||0xd8ccb0,{r:.5}))))},
    crown(){const c=o.crownC||0xffc850;hd.add(metal(tor(.21,.03,TAU,4,16),c,0,.2,0,Math.PI/2));for(let k=0;k<6;k++){const a=k/6*TAU;hd.add(metal(cone(.035,.16,4),c,Math.cos(a)*.21,.3,Math.sin(a)*.21))}},
    hood(){hd.add(part(sph(.27,12),o.hoodC||o.top,0,.03,-.04),part(cone(.28,.4,10),o.hoodC||o.top,0,.22,-.1,-.4));hd.add(part(sph(.2,10),0x050505,0,-.02,.07,0,0,0,[1,1,.6]));if(o.glowEyes)hd.children.slice(-3).forEach(()=>{})},
    fish(){hd.children.forEach(c=>c.visible=false);const fm=o.skinMat||HS(o.skin);hd.add(MS(sphZ(12),fm,0,0,.05,.2,.22,.32),MS(geo('fjaw',()=>sculptBox(.3,.08,.32,(v)=>{v.x*=1-Math.max(0,v.z)*1.2})),fm,0,-.13,.12));
      [-1,1].forEach(s=>{hd.add(part(sph(.07,8),0xe8e0a0,s*.17,.06,.14),glow(sph(.035,6),o.eye||0x40e0ff,s*.2,.06,.17));hd.add(at(part(cone(.08,.3,4),o.fin||0x3a7a8a),s*.2,.02,-.1,0,0,s*1.6))});hd.add(at(part(cone(.1,.35,4),o.fin||0x3a7a8a),0,.25,-.1,-.4))},
    crystal(){for(let k=0;k<5;k++)hd.add(at(GLM(o.crys||0xa060ff),(k-2)*.08,.22,-.05,-.3,0,(k-2)*.25,[.06,.25+Math.abs(2-k)*-.03+.1,.06]))},
    halo(){hd.add(at(glow(tor(.24,.025,TAU,4,24),o.haloC||0xffe080),0,.42,-.06,Math.PI/2+.25))},
    mask(){hd.add(part(sph(.225,14),o.maskC||0xe8dcc0,0,0,.02,0,0,0,[1,1.08,1.04]),glow(box(.07,.025,.02),o.glowEyes||0xff3020,-.08,.03,.225),glow(box(.07,.025,.02),o.glowEyes||0xff3020,.08,.03,.225))},
    skull(){hd.children.forEach(c=>c.visible=false);hd.add(at(part(sph(.2,14),0xe8e2cf),0,0,0,0,0,0,[1,1.08,1.05]),part(box(.18,.07,.14),0xe8e2cf,0,-.16,.04),glow(sph(.045,6),o.glowEyes||0xff3030,-.07,.01,.16),glow(sph(.045,6),o.glowEyes||0xff3030,.07,.01,.16))},
    tricorn(){hd.add(part(cyl(.34,.34,.04,3),0x1a1410,0,.2,0),part(cyl(.17,.2,.2,10),0x1a1410,0,.3,0))},
    veil(){hd.add(MS(cone(.35,1.1,12),TR(0xf0e8e8,.35),0,-.25,-.02))},
    hollow(){hd.children.forEach(c=>c.visible=false);hd.add(metal(cyl(.24,.23,.45,12),o.armor||0x2a2632,0,.03,0),glow(sph(.08,8),o.glowEyes||0xb050ff,-.07,.04,.2),glow(sph(.08,8),o.glowEyes||0xb050ff,.07,.04,.2),glow(box(.05,.25,.02),o.glowEyes||0xb050ff,0,-.06,.235))},
    cowl(){hd.add(part(sph(.26,12),o.hoodC||0x1a1a1a,0,.04,-.03))},
    horns(){[-1,1].forEach(s=>hd.add(MS(geo('dh'+s,()=>curveGeo([[s*.12,.15,0],[s*.28,.32,-.08],[s*.32,.55,-.25]],.05,.006,10,6)),HS(o.hornC||0x1a1210,{r:.4}))))}
  };
  if(o.headless){hd.visible=false;g.add(glow(cyl(.08,.08,.04,8),o.glowEyes||0xff4020,0,1.56,0))}
  (o.helm?[].concat(o.helm):[]).forEach(k=>H[k]&&H[k]());
  if(o.armor){const am=mat(o.armor,0,.32,.75);[u.armL,u.armR].forEach((a,i)=>{const s=i?1:-1;const p=new THREE.Mesh(dome(.15,12),am);p.scale.set(1.3,.75,1.15);p.rotation.z=-s*.3;p.position.y=.04;a.add(p);if(o.spikes)a.add(at(metal(cone(.04,.18,4),o.armor),s*.05,.14,0,0,0,-s*.4))});
    g.add(MS(geo('chest'+(o.w||1),()=>sculptBox(.5*(o.w||1),.42,.18,(v,hx,hy,hz)=>{if(v.z>0)v.z+=.05*(1-Math.abs(v.x)/hx)})),am,0,1.24,.14));[u.kneeL,u.kneeR].forEach(k=>k.add(metal(cyl(.1,.09,.2,8),o.armor,0,-.22,.02)));
    [u.elbowL,u.elbowR].forEach(e=>e.add(metal(cyl(.08,.07,.17,8),o.armor,0,-.15,0)))}
  if(o.robe){g.add(part(lathe('robe'+(o.w||1),[[.3,0],[.36,-.35],[.48*(o.w||1),-.88],[0,-.88]],14),o.robe,0,.96,0));if(o.robeTrim)g.add(part(tor(.47*(o.w||1),.025,TAU,4,20),o.robeTrim,0,.1,0,Math.PI/2))}
  if(o.cape){const c=new THREE.Mesh(geo('capeg',()=>{const p=new THREE.PlaneGeometry(.72,1.35,1,4);p.translate(0,-.675,0);return p}),DBL(o.cape));c.position.set(0,1.46,-.2);c.rotation.x=.12;g.add(c);u.cape=c}
  if(o.wings){const wg=J(g,0,1.3,-.2),wl=J(wg,-.1),wr=J(wg,.1),wm=o.wingMat||DBL(o.wingC||0xe8e4dc);const n=o.wings==='six'?3:1;
    [[wl,-1],[wr,1]].forEach(([w,s])=>{for(let p=0;p<n;p++){const pg=J(w,0,p*.25-.1*(n-1),0);pg.rotation.z=s*(-.25+p*.35);
      const segs=o.wings==='broken'?4:6;for(let k=0;k<segs;k++){const f=new THREE.Mesh(geo('feath',()=>{const q=new THREE.PlaneGeometry(.18,.9);q.translate(0,-.4,0);return q}),wm);f.position.set(s*(.15+k*.16),.35-k*.02,-k*.02);f.rotation.z=s*(.4+k*.14);if(o.wings==='broken'&&k===2)f.scale.y=.4;pg.add(f)}}});u.wings=[wl,wr];u.wl=wl;u.wr=wr}
  if(o.cracks){const gm=GLO(o.cracks,2);for(let k=0;k<6;k++)g.add(at(new THREE.Mesh(box(.02,.28,.02),gm),rnd(-.2,.2),rnd(1.05,1.45),.27,0,0,rnd(-1,1)));[u.armL,u.armR,u.legL,u.legR].forEach(l=>l.add(at(new THREE.Mesh(box(.02,.22,.02),gm),0,-.18,.08,0,0,.3)))}
  if(o.horns&&!o.helm)H.horns();
  if(o.fins){g.add(at(part(cone(.15,.6,4),o.fins),0,1.3,-.25,-.6));[u.elbowL,u.elbowR].forEach(e=>e.add(at(part(cone(.06,.3,4),o.fins),0,-.12,-.08,-.9)))}
  if(o.crys){[u.armL,u.armR].forEach(a=>a.add(at(GLM(o.crys),0,.15,-.02,0,0,0,[.08,.3,.08])));for(let k=0;k<3;k++)g.add(at(GLM(o.crys),(k-1)*.15,1.45,-.22,-.6,0,(k-1)*.3,[.08,.35,.08]))}
  if(o.weeds){const wm=DBL(0x2a5a3a);for(let k=0;k<5;k++){const s=new THREE.Mesh(geo('weed',()=>{const q=new THREE.PlaneGeometry(.06,.5);q.translate(0,-.25,0);return q}),wm);s.position.set(rnd(-.25,.25),rnd(.9,1.4),rnd(-.1,.2));g.add(s)}}
  if(o.ribs){for(let i=0;i<4;i++)g.add(at(part(tor(.17-i*.015,.02,Math.PI*1.3,4,10),0xe8e2cf),0,1.08+i*.1,.04,Math.PI/2,0,-Math.PI*.15))}
  const wk=o.weapon;if(wk&&W[wk]){const w=W[wk](o.wcol||0x9a9aa2,o.wglow);w.position.set(0,-.31,.02);if(!VERT[wk])w.rotation.x=Math.PI/2;else w.rotation.x=.15;if(wk==='claws'){w.rotation.x=0}
    if(wk==='bow'){u.elbowL.add(w);w.rotation.x=Math.PI/2}else u.elbowR.add(w);u.weapon=w;if(o.wscale)w.scale.setScalar(o.wscale)}
  if(o.weapon2&&W[o.weapon2]){const w=W[o.weapon2](o.wcol||0x9a9aa2,o.wglow);w.position.set(0,-.31,.02);if(!VERT[o.weapon2])w.rotation.x=Math.PI/2;u.elbowL.add(w)}
  if(o.shield){const sh=new THREE.Group();sh.add(metal(cyl(.32,.32,.05,14),o.shield),metal(sph(.07,8),0xc0a060,0,.03,0));sh.rotation.x=Math.PI/2;sh.position.set(-.06,-.2,.12);u.elbowL.add(sh)}
  if(o.extra)o.extra(g,u);
  g.scale.setScalar(o.s||1);return g}
function GLM(c){return new THREE.Mesh(oct(1),brMat('gcr'+c,()=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.9,roughness:.1,transparent:true,opacity:.88})))}

/* ---------- golem rig (same joint names as a humanoid, so walking and swings work) ---------- */
const GOLEM_K={
  magma:{m:()=>HS(0x1e1816,{r:.75,flat:1}),core:0xff5a10,acc(g,u,o){const gm=GLO(0xff5010,2);for(let k=0;k<9;k++)g.add(at(new THREE.Mesh(box(.04,.4,.04),gm),rnd(-.4,.4),rnd(1,1.8),.35,0,0,rnd(-1,1)))}},
  mineral:{m:()=>HS(0x5a5468,{r:.8,flat:1}),core:0x60e0ff,acc(g,u,o){[u.armL,u.armR,u.torso].forEach(p=>{for(let k=0;k<3;k++)p.add(at(GLM(pick([0xa060ff,0x40e0ff])),rnd(-.25,.25),rnd(0,.3),rnd(-.4,-.1),rnd(-.5,.5),0,rnd(-.5,.5),[.1,.4,.1]))})}},
  coral:{m:()=>HS(0x8a6a5a,{r:.7,flat:1}),core:0x40e0ff,acc(g,u,o){const cs=[0xff7a8a,0xff9a40,0xb060ff];for(let k=0;k<7;k++){const c=pick(cs);g.add(at(part(cone(.06,.5,5),c),rnd(-.5,.5),rnd(1.3,2),rnd(-.4,0),rnd(-.6,.6),0,rnd(-.6,.6)))}g.add(at(part(sph(.22,10),0xe8c8b0),.45,1.7,.2,0,0,0,[1,.4,1]))}},
  marble:{m:()=>HS(0xe8e2d6,{r:.5}),core:0xffd060,acc(g,u,o){g.add(metal(tor(.5,.04,TAU,4,20),0xffc850,0,1.35,0,Math.PI/2))}},
  brass:{m:()=>HS(0x9a7a3a,{r:.35,m:.85,env:.8}),core:0x60c0ff,acc(g,u,o){const gr=tmGear(.32,0xc89a40);gr.position.set(0,1.45,.42);g.add(gr);u.gear=gr}},
  bone:{m:()=>HS(0xd8ccb0,{r:.8}),core:0xff2a10,acc(g,u,o){for(let i=0;i<4;i++)g.add(at(part(tor(.42-i*.04,.04,Math.PI*1.2,4,12),0xd8ccb0),0,1.2+i*.16,.05,Math.PI/2,0,-Math.PI*.1))}},
  stone:{m:()=>HS(0x3a3430,{r:.9,flat:1}),core:0xff2a10,acc(g,u,o){const gm=GLO(0xff2a10,1.2);for(let k=0;k<6;k++)g.add(at(new THREE.Mesh(box(.03,.35,.03),gm),rnd(-.4,.4),rnd(1,1.8),.36,0,0,rnd(-1,1)))}},
  flesh:{m:()=>HS(0x7a3a34,{r:.45}),core:0xff3020,acc(g,u,o){for(let k=0;k<8;k++)g.add(part(sph(rnd(.12,.26),8),0x8a4a40,rnd(-.5,.5),rnd(.9,1.9),rnd(-.4,.4)))}}
};
function golem(o){const K=GOLEM_K[o.kind],sm=K.m(),g=new THREE.Group();g.rotation.order='YXZ';const u={};
  const torso=new THREE.Group();torso.position.y=1.35;g.add(torso);torso.add(MS(dod(.62),sm,0,.1,0,1.25,1,.9),MS(dod(.45),sm,0,.55,.05,1.4,.8,1),MS(dod(.36),sm,0,-.38,.05));
  if(K.core)torso.add(glow(sph(.18,10),K.core,0,.2,.48));u.torso=torso;
  const head=J(g,0,2.02,.22);head.add(MS(dod(.26),sm,0,0,0,1,.9,1.1),glow(sph(.04,6),K.core,-.09,.02,.22),glow(sph(.04,6),K.core,.09,.02,.22));u.head=head;
  const arm=s=>{const sh=J(g,s*.82,1.78,0);sh.add(MS(dod(.36),sm,0,0,0));sh.add(MS(dod(.28),sm,0,-.38,0,.9,1.25,.9));const el=J(sh,0,-.72,0);el.add(MS(dod(.26),sm,0,-.28,0,.9,1.3,.9),MS(dod(.34),sm,0,-.68,.04));sh.userData.elbow=el;return sh};
  const leg=s=>{const hp=J(g,s*.34,.9,0);hp.add(MS(dod(.3),sm,0,-.18,0));const kn=J(hp,0,-.45,0);kn.add(MS(box(.36,.42,.36),sm,0,-.2,0),MS(box(.44,.16,.58),sm,0,-.38,.08));hp.userData.knee=kn;return hp};
  u.armL=arm(-1);u.armR=arm(1);u.elbowL=u.armL.userData.elbow;u.elbowR=u.armR.userData.elbow;u.legL=leg(-1);u.legR=leg(1);u.kneeL=u.legL.userData.knee;u.kneeR=u.legR.userData.knee;g.userData=u;
  K.acc(g,u,o);if(o.weapon&&W[o.weapon]){const w=W[o.weapon](o.wcol||0x3a3a3a,o.wglow);w.position.set(0,-.7,.1);w.rotation.x=Math.PI/2;w.scale.setScalar(o.wscale||1.6);u.elbowR.add(w);u.weapon=w}
  if(o.horns)[-1,1].forEach(s=>head.add(MS(geo('gh'+s,()=>curveGeo([[s*.15,.15,0],[s*.4,.3,-.05],[s*.5,.6,-.2],[s*.35,.85,-.3]],.09,.01,10,6)),HS(0x0e0a08,{r:.4}))));
  if(o.apron)g.add(part(box(.8,.9,.05),0x3a2014,0,1.05,.5));if(o.extra)o.extra(g,u);g.scale.setScalar(o.s||1.3);return g}

/* ---------- beast rig (four legs, jaw, tail) ---------- */
function beast(o){const k=o.key,L=o.len||1.6,H=o.h||.75,Wd=o.w||.45,sk=o.mat||HS(o.col||0x5a4a3a,{r:.7}),g=new THREE.Group();g.rotation.order='YXZ';const u={quad:1,fam:'beast'};
  g.add(MS(sphZ(14),sk,0,H,0,Wd,Wd*.92,L*.55),MS(sphZ(12),sk,0,H+.05,L*.3,Wd*1.1,Wd*1.02,L*.3));
  const hd=J(g,0,H+Wd*.55,L*.62);u.head=hd;hd.add(MS(geo(k+'sk',()=>sculptBox(Wd*.95,Wd*.7,Wd*1.1,(v,hx,hy,hz)=>{if(v.z>0){v.x*=1-.45*v.z/hz;v.y*=1-.35*v.z/hz;v.y-=.05*v.z/hz}})),sk,0,0,Wd*.3));
  const jaw=J(hd,0,-Wd*.22,Wd*.2);jaw.add(MS(geo(k+'jw',()=>sculptBox(Wd*.7,Wd*.16,Wd*.9,(v,hx,hy,hz)=>{if(v.z>0)v.x*=1-.5*v.z/hz})),sk,0,0,Wd*.35));u.jaw=jaw;
  for(let i=0;i<4;i++){hd.add(part(cone(.025,.1,4),0xf0e8d8,(i<2?-1:1)*Wd*.22,-Wd*.2,Wd*(.55+(i%2)*.15),Math.PI))}
  [-1,1].forEach(s=>{hd.add(glow(sph(Wd*.08,6),o.eye||0xff3020,s*Wd*.3,Wd*.12,Wd*.62));if(o.ears!==false)hd.add(part(cone(Wd*.12,Wd*.35,4),o.col||0x5a4a3a,s*Wd*.3,Wd*.38,0,-.3,0,s*-.3))});
  if(o.horns)[-1,1].forEach(s=>hd.add(MS(geo(k+'hr'+s,()=>curveGeo([[s*Wd*.3,Wd*.3,0],[s*Wd*.6,Wd*.6,-Wd*.3],[s*Wd*.5,Wd*1.1,-Wd*.8]],Wd*.12,.01,10,6)),HS(o.horns,{r:.4}))));
  u.legs=[];[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([sx,sz],i)=>{const hp=J(g,sx*Wd*.68,H,sz*L*.36);hp.add(MS(geo(k+'ul',()=>limbGeo(new V3(0,.05,0),new V3(0,-H*.55,sz>0?.05:-.08),Wd*.32,Wd*.2,.15,8)),sk));
    const kn=J(hp,0,-H*.55,sz>0?.05:-.08);kn.add(MS(geo(k+'ll',()=>limbGeo(new V3(0,0,0),new V3(0,-H*.42,.04),Wd*.18,Wd*.12,.05,8)),sk),part(sph(Wd*.16,8),o.paw||0x2a2020,0,-H*.43,.08,0,0,0,[1,.6,1.3]));
    hp.userData.knee=kn;u.legs.push(hp)});
  const tb=J(g,0,H+.05,-L*.55);u.tail=tb;let prev=tb;u.tailSeg=[];for(let i=0;i<4;i++){const s=J(prev,0,0,i?-L*.16:0);s.add(MS(sph(Wd*(.18-i*.03),8),sk,0,0,-L*.08,1,1,1.8));u.tailSeg.push(s);prev=s}
  if(o.spikes){const sm=brMat('bsp'+o.spikes,()=>new THREE.MeshStandardMaterial({color:o.spikes,emissive:o.spikes,emissiveIntensity:.8,roughness:.1,transparent:true,opacity:.9}));for(let i=0;i<7;i++){const c=new THREE.Mesh(oct(1),sm);c.scale.set(Wd*.12,Wd*.5,Wd*.12);c.position.set(rnd(-.08,.08),H+Wd*.85,L*(.4-i*.12));c.rotation.set(rnd(-.4,.4),0,rnd(-.3,.3));g.add(c)}}
  if(o.fire){const gm=GLO(o.fire,2);for(let i=0;i<8;i++)g.add(at(new THREE.Mesh(box(.03,.03,L*.25),gm),rnd(-Wd*.6,Wd*.6),H+rnd(-.1,Wd*.6),rnd(-L*.4,L*.4),rnd(-.3,.3),rnd(-.5,.5),0));u.fireC=o.fire}
  if(o.bony){for(let i=0;i<5;i++)g.add(at(part(tor(Wd*.95,.03,Math.PI*1.2,4,12),0xe8e2cf),0,H,L*(.3-i*.15),0,Math.PI/2,Math.PI*.4))}
  if(o.mane)hd.add(MS(geo(k+'mn',()=>new THREE.SphereGeometry(Wd*.75,10,8)),HS(o.mane,{r:1,flat:1}),0,.05,-Wd*.2,1,1.1,.8));
  if(o.wings){const wl=J(g,-Wd*.6,H+Wd*.6,L*.15),wr=J(g,Wd*.6,H+Wd*.6,L*.15),wm=DBL(o.wings);[[wl,-1],[wr,1]].forEach(([w,s])=>{for(let k2=0;k2<5;k2++){const f=new THREE.Mesh(geo('feath2',()=>{const q=new THREE.PlaneGeometry(.22,1.1);q.translate(0,-.5,0);return q}),wm);f.position.set(s*(.12+k2*.2),.4,-k2*.06);f.rotation.z=s*(1.3+k2*.12);w.add(f)}});u.wings=[wl,wr];u.wl=wl;u.wr=wr}
  if(o.extra)o.extra(g,u,sk);g.userData=u;g.scale.setScalar(o.s||1);return g}

/* ---------- bugs: spiders, crabs, beetles, scorpions ---------- */
function bug(o){const k=o.key,g=new THREE.Group();g.rotation.order='YXZ';const u={quad:1,fam:'bug',legs:[]},sk=o.mat||HS(o.col||0x3a3a2a,{r:.5,m:.2}),h=o.h||.45,kind=o.kind;
  const bw=kind==='crab'?.55:kind==='beetle'?.42:.32;
  g.add(MS(sphZ(12),sk,0,h,.1,bw,bw*.75,kind==='crab'?.4:.35));
  if(kind==='spider'||kind==='beetle'){const ab=MS(sphZ(14),o.abMat||sk,0,h+.08,-.55,bw*1.35,bw*1.1,.6);g.add(ab);u.ab=ab}
  if(kind==='beetle'){g.add(MS(geo(k+'shell',()=>new THREE.SphereGeometry(1,14,8,0,TAU,0,Math.PI/2)),o.shellMat||sk,0,h+.02,-.3,bw*1.2,bw*.9,.85))}
  if(kind==='scorp'){let prev=J(g,0,h+.05,-.35);u.tailSeg=[];for(let i=0;i<6;i++){const s=J(prev,0,i?.18:0,i?-.12:0);s.rotation.x=i?-.45:0;s.add(MS(sphZ(8),sk,0,0,0,.14-i*.012,.12-i*.01,.13));u.tailSeg.push(s);prev=s}
    prev.add(at(glow(cone(.05,.3,5),o.sting||0x80ff30),0,.08,.12,1));g.add(MS(sphZ(12),sk,0,h,-.3,bw*.9,bw*.7,.32))}
  const hd=J(g,0,h,.42);u.head=hd;hd.add(MS(sph(bw*.55,10),sk,0,0,.05));for(let i=0;i<(kind==='spider'?6:2);i++)hd.add(glow(sph(.03,6),o.eye||0xff3020,(i%2?1:-1)*(.05+Math.floor(i/2)*.05),.08+Math.floor(i/2)*.03,bw*.5));
  if(kind!=='crab')[-1,1].forEach(s=>hd.add(at(part(cone(.03,.18,4),o.fang||0x1a1a1a),s*.07,-.06,.22,1.9,0,s*.3)));
  const n=kind==='spider'||kind==='scorp'?4:3,span=kind==='crab'?.7:kind==='beetle'?.5:.75;
  for(let i=0;i<n;i++)[-1,1].forEach(s=>{const z=.25-i*(.5/(n-1||1));const hp=J(g,s*bw*.8,h,z);hp.rotation.y=s*(i-(n-1)/2)*-.35;
    hp.add(MS(geo(k+'fe'+s,()=>limbGeo(new V3(0,0,0),new V3(s*span*.55,.28,0),.045,.035,.1,6)),sk));const kn=J(hp,s*span*.55,.28,0);kn.add(MS(geo(k+'ti'+s,()=>limbGeo(new V3(0,0,0),new V3(s*span*.45,-(h+.28),0),.035,.012,.05,6)),sk));u.legs.push(hp)});
  if(kind==='crab'||kind==='scorp'){u.claws=[];[-1,1].forEach(s=>{const c=J(g,s*bw*.7,h,.45);c.rotation.y=-s*.4;c.add(MS(geo(k+'ca'+s,()=>limbGeo(new V3(0,0,0),new V3(0,0,.45),.06,.05,.1,6)),sk));const pin=J(c,0,0,.45);
    pin.add(MS(sphZ(10),sk,0,0,.15,.13,.1,.2));const up=J(pin,0,.04,.2);up.add(MS(geo(k+'pu',()=>sculptBox(.07,.05,.3,(v,hx,hy,hz)=>{v.y+=Math.max(0,v.z)*.1})),sk,0,0,.12));const lo=J(pin,0,-.04,.2);lo.add(MS(geo(k+'pl',()=>sculptBox(.07,.05,.28,()=>{})),sk,0,0,.12));c.userData.up=up;u.claws.push(c)});
    if(kind==='crab')[-1,1].forEach(s=>hd.add(part(cyl(.015,.015,.2,4),o.col,s*.08,.12,.1),glow(sph(.035,6),o.eye||0xffd040,s*.08,.24,.1)))}
  if(o.crys){for(let i=0;i<5;i++)g.add(at(GLM(o.crys),rnd(-.2,.2),h+bw*.8+.1,-.2-i*.12,rnd(-.5,.5),0,rnd(-.4,.4),[.06,.3,.06]))}
  if(o.extra)o.extra(g,u,sk);g.userData=u;g.scale.setScalar(o.s||1);return g}

/* ---------- flyers: bats, wisps, jellyfish, wraiths, eyes, raptors ---------- */
function flyer(o){const k=o.key,g=new THREE.Group();g.rotation.order='YXZ';const u={quad:1,fam:'fly',hover:o.hover??1.4,flap:o.flap??14,amp:o.amp??.8,kind:o.kind},c=o.col||0x2a1a1e,sk=o.mat||HS(c,{r:.6});
  if(o.kind==='bat'){g.add(MS(sphZ(10),sk,0,0,0,.18,.18,.28),MS(sph(.14,10),sk,0,.05,.28));[-1,1].forEach(s=>{g.add(part(cone(.05,.16,4),c,s*.07,.2,.27));g.add(glow(sph(.025,6),o.eye||0xff3020,s*.05,.08,.4))});
    const wm=DBL(o.wcol||c);[-1,1].forEach(s=>{const w=J(g,s*.15,.02,0);const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(s*.6,.25);sh.lineTo(s*.85,.05);sh.lineTo(s*.62,-.02);sh.lineTo(s*.5,-.2);sh.lineTo(s*.3,-.08);sh.lineTo(s*.15,-.22);sh.lineTo(0,-.12);
      w.add(at(MS(geo(k+'wg'+s,()=>new THREE.ShapeGeometry(sh)),wm),0,0,0,-Math.PI/2));if(s<0)u.wl=w;else u.wr=w});if(o.fire)g.add(glow(sph(.1,6),o.fire,0,0,-.05))}
  else if(o.kind==='wisp'){const core=glow(ico(.22,1),o.glow||0xffe080);g.add(core,MS(sph(.4,12),TR(o.glow||0xffe080,.25)));for(let i=0;i<4;i++){const t=MS(geo(k+'tn'+i,()=>curveGeo([[0,0,0],[Math.cos(i)*.2,-.3,Math.sin(i)*.2],[Math.cos(i)*.1,-.8,Math.sin(i)*.1]],.06,.005,8,5)),TR(o.glow||0xffe080,.5));g.add(t)}u.core=core;u.amp=0}
  else if(o.kind==='jelly'){const bell=MS(geo('jbell',()=>new THREE.SphereGeometry(.5,16,10,0,TAU,0,Math.PI*.55)),TR(o.glow||0x60e0ff,.55));g.add(bell,glow(sph(.18,10),o.glow||0x60e0ff,0,.05,0));u.bell=bell;u.tents=[];
    for(let i=0;i<8;i++){const a=i/8*TAU,t=J(g,Math.cos(a)*.35,-.05,Math.sin(a)*.35);t.add(MS(geo('jt',()=>curveGeo([[0,0,0],[.04,-.4,0],[-.03,-.8,0],[.02,-1.2,0]],.035,.004,10,4)),TR(o.glow||0x60e0ff,.6)));u.tents.push(t)}u.amp=0}
  else if(o.kind==='wraith'){const rm=o.mat||TR(c,.8);g.add(MS(geo('wrobe',()=>new THREE.ConeGeometry(.42,1.5,12,1,true)),rm,0,.1,0,1,1,1),MS(sph(.24,12),rm,0,.95,.02));g.add(part(sph(.19,10),0x050505,0,.93,.1,0,0,0,[1,1,.6]),glow(sph(.035,6),o.eye||0x80e0ff,-.07,.95,.24),glow(sph(.035,6),o.eye||0x80e0ff,.07,.95,.24));
    const arms=[];[-1,1].forEach(s=>{const a=J(g,s*.3,.7,.05);a.add(MS(geo('warm',()=>curveGeo([[0,0,0],[0,-.2,.18],[0,-.4,.32]],.07,.03,6,5)),rm));a.add(at(part(cone(.02,.16,4),0x202020),0,-.45,.38,1.2));arms.push(a)});u.warms=arms;u.amp=0;
    for(let i=0;i<4;i++)g.add(MS(geo('wtail'+i,()=>curveGeo([[Math.cos(i*1.6)*.25,-.6,Math.sin(i*1.6)*.25],[Math.cos(i*1.6)*.18,-1,Math.sin(i*1.6)*.18],[0,-1.3,0]],.08,.005,8,5)),rm))}
  else if(o.kind==='eye'){const ball=J(g,0,0,0);ball.add(MS(sph(.45,16),HS(0xe8d8d0,{r:.35})),MS(sph(.2,12),GLO(o.glow||0xb050ff,1.6),0,0,.33,1,1,.5),part(sph(.09,8),0x050505,0,0,.43,0,0,0,[1,1,.4]));u.ball=ball;
    g.add(MS(geo('elid',()=>new THREE.SphereGeometry(.5,14,8,0,TAU,0,Math.PI*.42)),sk,0,0,0,1,1,1));u.tents=[];for(let i=0;i<6;i++){const a=i/6*TAU,t=J(g,Math.cos(a)*.3,-.2,Math.sin(a)*.3-.15);t.add(MS(geo('etn',()=>curveGeo([[0,0,0],[0,-.35,-.1],[0,-.7,0],[0,-1,.1]],.06,.008,10,5)),sk));u.tents.push(t)}u.amp=0}
  else if(o.kind==='raptor'){g.add(MS(sphZ(12),sk,0,0,0,.25,.25,.45),MS(sph(.17,10),sk,0,.12,.45));g.add(part(cone(.05,.22,4),o.beak||0xd8a040,0,.08,.66,Math.PI/2+.3),glow(sph(.03,6),o.eye||0xffd040,-.08,.17,.55),glow(sph(.03,6),o.eye||0xffd040,.08,.17,.55));
    const wm=DBL(o.wcol||c);[-1,1].forEach(s=>{const w=J(g,s*.2,.08,.05);for(let i=0;i<6;i++){const f=new THREE.Mesh(geo('rf',()=>{const q=new THREE.PlaneGeometry(.2,.75);q.translate(0,-.35,0);q.rotateX(-Math.PI/2);return q}),wm);f.position.set(s*(.1+i*.15),0,-.05-i*.03);f.rotation.y=s*(-1.2-i*.08);w.add(f)}if(s<0)u.wl=w;else u.wr=w});
    g.add(MS(geo('rtail',()=>new THREE.ConeGeometry(.2,.6,6)),wm,0,0,-.6,-Math.PI/2));[-1,1].forEach(s=>g.add(part(cone(.03,.2,4),0x2a2020,s*.1,-.25,.1,Math.PI)));u.flap=9;u.amp=.6}
  if(o.extra)o.extra(g,u,sk);g.userData=u;g.scale.setScalar(o.s||1);return g}

/* ---------- serpents: leeches, worms, eels, tentacles, roots ---------- */
function serpent(o){const k=o.key,g=new THREE.Group();g.rotation.order='YXZ';const u={quad:1,fam:o.vert?'tent':'snake',seg:[]},sk=o.mat||HS(o.col||0x3a2a2a,{r:.45}),n=o.n||6,r0=o.r||.22;
  let prev=J(g,0,o.vert?0:r0*1.1,o.vert?0:r0*n*.55);if(o.vert){g.add(MS(geo('tmnd',()=>new THREE.SphereGeometry(.6,12,6,0,TAU,0,Math.PI/2)),HS(o.mound||0x2a2420,{r:1,flat:1}),0,0,0,1,.35,1))}
  for(let i=0;i<n;i++){const s=J(prev,0,o.vert&&i?r0*1.5*(1-i/n*.3):0,o.vert?0:(i?-r0*1.3:0));const rr=r0*(o.vert?1-i/n*.75:(i<1?1:1-(i-1)/n*.6));s.add(MS(o.vert?sph(rr,10):sphZ(10),sk,0,0,0,...(o.vert?[1,1.2,1]:[rr,rr*.9,rr*1.1])));
    if(o.rings)s.add(part(tor(rr*.98,rr*.12,TAU,4,14),o.rings,0,0,0,o.vert?Math.PI/2:0));if(o.thorns&&i%2)s.add(at(part(cone(rr*.25,rr*.8,4),o.thorns),rr*.8,0,0,0,0,-1.4));
    if(o.glowSeg&&i%2)s.add(at(glow(box(rr*.15,rr*.15,rr*1.2),o.glowSeg),0,rr*.75,0));u.seg.push(s);prev=s}
  const hd=o.vert?u.seg[n-1]:u.seg[0];u.head=hd;
  if(o.mouth==='ring'){hd.add(MS(tor(r0*.7,r0*.15,TAU,6,16),HS(0x5a2020),0,0,r0*.95));for(let i=0;i<8;i++){const a=i/8*TAU;hd.add(at(part(cone(r0*.08,r0*.35,4),0xf0e8d8),Math.cos(a)*r0*.55,Math.sin(a)*r0*.55,r0*.9,Math.PI/2,0,0))}}
  if(o.mouth==='jaw'){[-1,1].forEach(s=>hd.add(at(part(cone(r0*.18,r0*1.1,4),0x1a1210),s*r0*.45,0,r0*1.1,Math.PI/2,0,s*.4)));hd.add(glow(sph(r0*.12,6),o.eye||0xff5010,-r0*.4,r0*.45,r0*.75),glow(sph(r0*.12,6),o.eye||0xff5010,r0*.4,r0*.45,r0*.75))}
  if(o.mouth==='eel'){hd.add(MS(geo(k+'eh',()=>sculptBox(r0*1.6,r0*1,r0*2.2,(v,hx,hy,hz)=>{if(v.z>0){v.x*=1-.4*v.z/hz;v.y*=1-.3*v.z/hz}})),sk,0,0,r0*.9),glow(sph(r0*.14,6),o.eye||0x40e0ff,-r0*.55,r0*.3,r0*1.4),glow(sph(r0*.14,6),o.eye||0x40e0ff,r0*.55,r0*.3,r0*1.4))}
  if(o.vert&&o.suckers)u.seg.forEach((s,i)=>{if(i%2===0)s.add(part(sph(r0*.18*(1-i/n*.6),6),o.suckers,0,0,r0*.8*(1-i/n*.7)))});
  if(o.extra)o.extra(g,u,sk);g.userData=u;g.scale.setScalar(o.s||1);return g}

/* ---------- frogs ---------- */
function frog(o){const g=new THREE.Group();g.rotation.order='YXZ';const u={quad:1,fam:'frog'},sk=o.mat||HS(o.col||0x4a7a2a,{r:.3,m:.05});
  const body=J(g,0,.35,0);body.add(MS(sphZ(12),sk,0,0,0,.42,.3,.45),MS(sph(.34,12),sk,0,.08,.35,1.15,.7,1),part(sph(.3,10),o.belly||0xd8d090,0,-.08,.12,0,0,0,[1.2,.6,1.3]));u.body=body;
  [-1,1].forEach(s=>{body.add(part(sph(.11,10),o.col||0x4a7a2a,s*.2,.25,.42),glow(sph(.07,8),o.eye||0xffd040,s*.22,.28,.48),part(sph(.035,6),0x050505,s*.23,.29,.54))});
  body.add(part(box(.5,.02,.05),0x1a1a10,0,-.02,.66));const thr=part(sph(.18,10),o.sac||0xe8d080,0,-.14,.5,0,0,0,[1.2,.8,1]);body.add(thr);u.sac=thr;
  if(o.spots){const sm=GLO(o.spots,1.4);for(let i=0;i<7;i++)body.add(at(new THREE.Mesh(sph(.05,6),sm),rnd(-.3,.3),.22,rnd(-.3,.3)))}
  u.hips=[];[-1,1].forEach(s=>{const hp=J(g,s*.32,.32,-.25);hp.add(MS(sphZ(8),sk,0,0,.05,.1,.12,.25));const kn=J(hp,0,-.05,.28);kn.add(MS(sphZ(8),sk,0,-.08,-.18,.08,.08,.24),part(box(.22,.04,.3),o.col||0x4a7a2a,0,-.22,-.05));hp.userData.knee=kn;hp.rotation.x=.8;kn.rotation.x=-2.2;u.hips.push(hp);
    g.add(MS(geo('ffl',()=>limbGeo(new V3(0,0,0),new V3(0,-.3,.08),.05,.035,.1,6)),sk,s*.24,.33,.3))});
  g.userData=u;g.scale.setScalar(o.s||1);return g}

/* ---------- reskins and phantoms ---------- */
function tintBuild(fn,col,amt,em){const g=fn();const mp=new Map(),tc=new THREE.Color(col);g.traverse(c=>{if(!c.isMesh||!c.material||!c.material.color)return;let M=mp.get(c.material);if(!M){M=c.material.clone();M.color.lerp(tc,amt);if(em&&M.emissive)M.emissive.set(em),M.emissiveIntensity=.25;mp.set(c.material,M)}c.material=M});return g}
function phantomOfPlayer(){const cls=P?P.cls:'tank';const fn={tank:buildTank,assassin:buildAssassin,archer:buildArcher,mage:buildMage,necro:buildNecro}[cls]||CLASSES[cls].build;const g=fn();const m=brMat('phant',()=>new THREE.MeshStandardMaterial({color:0x140a20,emissive:0x6a20c0,emissiveIntensity:.55,roughness:.3,transparent:true,opacity:.78}));
  g.traverse(c=>{if(c.isMesh)c.material=m});return g}

/* =====================================================================
   COMBAT ROLES (normal enemies)
   ===================================================================== */
AI.leap=function(m,dt,c){
  if(m.st==='hop'){m.t+=dt;const k=Math.min(1,m.t/m.T);m.x=lerp(m.sx,m.lx,k);m.z=lerp(m.sz,m.lz,k);m.y=Math.sin(k*Math.PI)*m.H;
    if(k>=1){m.st='idle';m.y=0;dustPuff(m.x,m.z,4,0x4a5a2a);if(m.def.puddle)enemyZone(m.x,m.z,1.2,3.5,cDmg()*.3,{col:m.def.pc||0x80ff30});if(hitsPlayer(m.x,m.z,m.r+.5))hurtPlayer(m.dmg,{src:m,poison:m.def.psn?{dps:cDmg()*.25,t:3}:null})}return}
  if(m.atk>0){m.atk-=dt;if(m.atk<=0&&c.d<m.def.rng+m.r+.5){if(c.ally)hurtAlly(c.ally,m.dmg,m);else if(c.npc)hurtNpc(m.dmg);else hurtPlayer(m.dmg,{src:m})}return}
  if(cd(m,'hop',dt)&&c.d>1.8){setCd(m,'hop',rnd(1.1,1.7));m.st='hop';m.t=0;m.T=.5;m.H=1.3;m.sx=m.x;m.sz=m.z;const d=Math.min(c.d-.6,6);m.lx=m.x+c.ux*d;m.lz=m.z+c.uz*d;return}
  if(c.d<1.8&&m.cd<=0){m.atk=m.atkMax=.35;m.cd=m.def.cd}};
AI.caster=function(m,dt,c){const D=m.def;
  if(m.atk>0){m.atk-=dt;return}
  if(cd(m,'cast',dt)&&c.d<14&&!c.ally){setCd(m,'cast',D.castCd||4.2);m.castT=.8;m.atk=.6;const t=lead(m.x,m.z,9,.8);const fx=D.fx||'curse',col=D.pc||0x80ff30;
    aoeCircle(clamp(t.x,-A.w/2+1,A.w/2-1),clamp(t.z,-A.d/2+1,A.d/2-1),D.castR||2.2,1.1,m.dmg*1.15,{col,col2:col,debris:0x2a2a2a,slow:fx==='curse'||fx==='frost'?1.6:0,poison:fx==='curse'||fx==='blood'?{dps:cDmg()*.28,t:3}:null,
      onHit:(x,z)=>{if(fx==='fire'){flameBurst(x,z,2);enemyZone(x,z,1.6,2.5,cDmg()*.45,{col:0xff5020})}else emit(x,gY(x,z)+.4,z,{n:24,col,col2:0x101010,spd:3,up:2,life:.6,size:.5,grow:1})}});return}
  if(m.cd<=0&&c.d<12){m.cd=D.cd*rnd(.9,1.2);m.castT=.4;const tg=c.ally||c.npc?{x:c.tx,z:c.tz}:lead(m.x,m.z,11,.5);eShoot(m.x,m.z,tg.x,tg.z,11,m.dmg*.75,{col:D.pc||0x80ff30,size:.2,trail:D.pc||0x80ff30})}
  if(c.d>10)moveMob(m,c.ux,c.uz,c.sp,dt);else if(c.d<6)moveMob(m,-c.ux,-c.uz,c.sp*.7,dt);else moveMob(m,-c.uz*m.strafe,c.ux*m.strafe,c.sp*.45,dt)};
AI.summoner=function(m,dt,c){const D=m.def;
  if(cd(m,'summon',dt)){setCd(m,'summon',D.sumCd||9);m.castT=1;m.atk=.8;const n=D.sumN||2;ringFx(m.x,m.z,2.5,D.pc||0x60ff80,.6);
    for(let i=0;i<n;i++){const a=rnd(0,TAU),x=m.x+Math.cos(a)*2,z=m.z+Math.sin(a)*2;emit(x,gY(x,z)+.3,z,{n:18,col:D.pc||0x60ff80,col2:0x101010,spd:2,up:3,life:.6,size:.4});const s=spawnMob(D.minion,x,z);s.summoned=1}return}
  AI.caster(m,dt,c)};
AI.burrow=function(m,dt,c){const D=m.def;
  if(m.st==='idle'||m.st==='under'){if(m.st==='idle'){m.st='under';m.t=rnd(1.8,2.8);m.untarget=true;m.mound=moundMesh(D.mound||0x3a2a1a);scene.add(m.mound)}
    m.y=-4;moveMob(m,c.ux,c.uz,c.sp*1.2,dt);mndEns(m).position.set(m.x,gY(m.x,m.z),m.z);m.mound.rotation.y+=dt*3;if(Math.random()<.3)burst(m.x,m.z,1,D.mound||0x3a2a1a,.2);
    m.t-=dt;if(m.t<=0||c.d<1.2){m.st='rise';m.t=.75;aoeCircle(m.x,m.z,1.6,.75,m.dmg*1.3,{kb:3,kbFrom:m,root:D.root||0,col:D.pc||0xff5020,debris:D.mound||0x3a2a1a})}return}
  if(m.st==='rise'){m.t-=dt;if(m.t<=0){m.st='up';m.t=3;m.untarget=false;scene.remove(m.mound);m.mound=null}return}
  if(m.st==='up'){m.t-=dt;m.y=Math.min(0,m.y+dt*14);if(m.y>=0){if(m.atk>0){m.atk-=dt;if(m.atk<=0&&c.d<2.4)hurtPlayer(m.dmg,{src:m})}else if(c.d<2.4&&m.cd<=0){m.atk=m.atkMax=.4;m.cd=1.2}
      else if(D.spit&&cd(m,'spit',dt)){setCd(m,'spit',1.4);const t=lead(m.x,m.z,12);eShoot(m.x,m.z,t.x,t.z,12,m.dmg*.7,{col:D.pc,size:.25,h:1.6,onEnd:D.pc===0xff5020?(x,z)=>enemyZone(x,z,1.2,2,cDmg()*.4,{col:0xff5020}):null})}}
    if(m.t<=0){m.st='down';m.t=.5}return}
  if(m.st==='down'){m.t-=dt;m.y-=dt*10;if(m.t<=0)m.st='idle'}};
AI.turret=function(m,dt,c){const D=m.def;
  if(m.st==='idle'||m.st==='under'){if(m.st==='idle'){m.st='under';m.t=rnd(1,1.8);m.untarget=true;m.mound=moundMesh(D.mound||0x1a1420);scene.add(m.mound)}m.y=-4;
    if(c.d>4.5)moveMob(m,c.ux,c.uz,c.sp*1.4,dt);mndEns(m).position.set(m.x,gY(m.x,m.z),m.z);m.t-=dt;if(m.t<=0){m.st='rise';m.t=.7;aoeCircle(m.x,m.z,1.5,.7,m.dmg,{col:D.pc||0x40e0ff,debris:D.mound||0x1a1420})}return}
  if(m.st==='rise'){m.t-=dt;if(m.t<=0){m.st='up';m.t=6.5;m.untarget=false;scene.remove(m.mound);m.mound=null}return}
  if(m.st==='up'){m.t-=dt;m.y=Math.min(0,m.y+dt*12);if(m.atk>0)m.atk-=dt;else if(cd(m,'slam',dt)&&c.d<7.5){setCd(m,'slam',1.8);m.atk=m.atkMax=.75;m.face=Math.atan2(c.ux,c.uz);aoeLine(m.x,m.z,c.ux,c.uz,7,1.5,.75,m.dmg*1.2,{col:D.pc||0x40e0ff,debris:0x2a3a3a})}
    if(m.t<=0||c.d>11){m.st='down';m.t=.5}return}
  if(m.st==='down'){m.t-=dt;m.y-=dt*9;if(m.t<=0)m.st='idle'}};
AI.leech=function(m,dt,c){
  if(m.att){if(P.dead||P.dash||P.inv>0||m.attT<=0||c.ally||c.npc){m.att=0;m.stun=.8;const a=rnd(0,TAU);m.kb={x:Math.cos(a)*6,z:Math.sin(a)*6,t:.25};m.untarget=false;return}
    m.attT-=dt;m.x=P.x+Math.sin(m.attA)*.45;m.z=P.z+Math.cos(m.attA)*.45;m.y=.8;m.noRot=1;if(cd(m,'drain',dt)){setCd(m,'drain',.5);hurtPlayer(m.dmg*.3,{});m.hp=Math.min(m.maxHp,m.hp+m.dmg*.6);emit(P.x,gY(P.x,P.z)+1,P.z,{n:4,col:0xa01010,spd:1,up:1,life:.4,size:.3})}return}
  m.noRot=0;m.y=0;if(c.d<1&&!c.ally&&!c.npc&&m.cd<=0&&!P.dash){m.att=1;m.attT=5;m.attA=rnd(0,TAU);m.cd=3;addText(P.x,2.6,P.z,'П’явка!','#ff6060',1);return}moveMob(m,c.ux,c.uz,c.sp,dt)};
AI.web=function(m,dt,c){const D=m.def;
  if(m.atk>0){m.atk-=dt;if(m.atk<=0&&c.d<m.def.rng+m.r+.5)hurtPlayer(m.dmg,{src:m,poison:D.psn?{dps:cDmg()*.2,t:3}:null});return}
  if(cd(m,'web',dt)&&c.d>2.5&&c.d<10&&!c.ally){setCd(m,'web',D.webCd||5);m.castT=.3;const t=lead(m.x,m.z,10);const col=D.pc||0xe8e8e0;
    eShoot(m.x,m.z,t.x,t.z,10,m.dmg*.5,{col,size:.22,h:.7,slow:1.2,onEnd:(x,z)=>{enemyZone(x,z,1.6,4,cDmg()*.2,{col,slow:1});if(D.stunWeb&&Math.hypot(P.x-x,P.z-z)<1.8){P.rootT=Math.max(P.rootT,.7);addText(P.x,2.8,P.z,'Пастка!','#80e0ff',1)}}});return}
  if(c.d>m.def.rng+m.r*.4)moveMob(m,c.ux,c.uz,c.sp,dt);else if(m.cd<=0){m.atk=m.atkMax=.35;m.cd=D.cd}};
AI.swoop=function(m,dt,c){const u=m.mesh.userData;
  if(m.st==='wind'){m.t-=dt;if(m.t<=0){m.st='dive';m.t=m.dvT;m.hitP=0}return}
  if(m.st==='dive'){m.t-=dt;moveMob(m,m.cx,m.cz,17,dt);u.hover=lerp(u.hover,.4,Math.min(1,dt*8));if(m.def.trail&&Math.random()<.5)enemyZone(m.x,m.z,.8,1.4,cDmg()*.35,{col:m.def.trail});
    if(!m.hitP&&hitsPlayer(m.x,m.z,m.r+.5)){hurtPlayer(m.dmg*1.2,{src:m});m.hitP=1}if(m.t<=0){m.st='idle'}return}
  u.hover=lerp(u.hover,u.hover0||(u.hover0=u.hover),Math.min(1,dt*2));
  if(cd(m,'dive',dt)&&c.d<11&&c.d>2.5&&!c.ally&&!c.npc){setCd(m,'dive',rnd(2.6,3.6));m.st='wind';m.t=.6;m.cx=c.ux;m.cz=c.uz;m.dvT=Math.min(.7,(c.d+3)/17);lineTele(m.x,m.z,c.ux,c.uz,c.d+3,1.2,.6,m.def.trail||0xff3020);return}
  if(c.d<1.6&&m.cd<=0){m.cd=m.def.cd;if(c.ally)hurtAlly(c.ally,m.dmg,m);else if(c.npc)hurtNpc(m.dmg);else hurtPlayer(m.dmg*.7,{src:m})}
  const want=c.d>6?.8:c.d<4?-.6:0;moveMob(m,-c.uz*m.strafe+c.ux*want,c.ux*m.strafe+c.uz*want,c.sp,dt)};
AI.pulse=function(m,dt,c){const D=m.def;if(m.atk>0){m.atk-=dt;return}
  if(cd(m,'pulse',dt)&&c.d<4){setCd(m,'pulse',D.pulseCd||3.6);m.atk=.9;m.castT=.9;const col=D.pc||0x60e0ff;aoeCircle(m.x,m.z,2.7,.85,m.dmg*1.1,{col,col2:col,debris:0,root:D.stun?.8:0,slow:D.stun?0:1.2,
    onHit:(x,z)=>{for(let i=0;i<4;i++){const a=rnd(0,TAU);lightning(x,gY(x,z)+1,z,x+Math.cos(a)*2.5,gY(x,z)+.3,z+Math.sin(a)*2.5)}}});return}
  if(c.d>2.6)moveMob(m,c.ux,c.uz,c.sp,dt);else moveMob(m,-c.uz*m.strafe,c.ux*m.strafe,c.sp*.4,dt)};
AI.blink=function(m,dt,c){const D=m.def;
  if(m.st==='gone'){m.t-=dt;if(m.t<=0){m.st='idle';m.untarget=false;m.mesh.visible=true;ringFx(m.x,m.z,1.4,D.pc||0x80e0ff,.4);if(!c.ally&&!c.npc){m.atk=m.atkMax=.5;m.face=Math.atan2(P.x-m.x,P.z-m.z);aoeCircle(m.x+c.ux*1.2,m.z+c.uz*1.2,1.6,.5,m.dmg*1.2,{col:D.pc||0x80e0ff,debris:0})}}return}
  if(m.atk>0){m.atk-=dt;return}
  if(cd(m,'blink',dt)&&c.d>3&&c.d<16&&!c.ally&&!c.npc){setCd(m,'blink',D.blinkCd||rnd(3.5,5));emit(m.x,gY(m.x,m.z)+1,m.z,{n:20,col:D.pc||0x80e0ff,col2:0x101020,spd:2.5,up:1,life:.5,size:.5,grow:1});
    const a=rnd(0,TAU);m.x=clamp(P.x+Math.cos(a)*2.4,-A.w/2+1,A.w/2-1);m.z=clamp(P.z+Math.sin(a)*2.4,-A.d/2+1,A.d/2-1);m.st='gone';m.t=.35;m.untarget=true;m.mesh.visible=false;return}
  AI.melee(m,dt,c)};
AI.charger=function(m,dt,c){const D=m.def;
  if(m.st==='wind'){m.t-=dt;if(m.t<=0){m.st='charge';m.t=.42;m.hitP=0}return}
  if(m.st==='charge'){m.t-=dt;moveMob(m,m.cx,m.cz,D.chSpd||18,dt);if(D.trail&&Math.random()<.6)enemyZone(m.x,m.z,.9,1.8,cDmg()*.4,{col:D.trail});if(Math.random()<.5)dustPuff(m.x,m.z,1);
    if(!m.hitP&&hitsPlayer(m.x,m.z,m.r+.4)){hurtPlayer(m.dmg*1.3,{kbx:m.cx,kbz:m.cz,kb:4,src:m});m.hitP=1}if(m.t<=0)m.st='idle';return}
  if(cd(m,'charge',dt)&&c.d>3.5&&c.d<11&&!c.ally&&!c.npc){setCd(m,'charge',rnd(4,6));m.st='wind';m.t=.55;m.cx=c.ux;m.cz=c.uz;m.face=Math.atan2(c.ux,c.uz);lineTele(m.x,m.z,c.ux,c.uz,8,1.4,.55,D.trail||0xff3020);return}
  AI.melee(m,dt,c)};
AI.healer=function(m,dt,c){const D=m.def;if(m.atk>0){m.atk-=dt;return}
  if(cd(m,'heal',dt)){setCd(m,'heal',3.8);let best=null,bk=.95;for(const o of mobs){if(o.dead||o.def.prop||o===m||o.def.boss)continue;const k=o.hp/o.maxHp;if(k<bk&&Math.hypot(o.x-m.x,o.z-m.z)<10){bk=k;best=o}}
    if(best){m.castT=.8;m.atk=.5;best.hp=Math.min(best.maxHp,best.hp+best.maxHp*.25);const col=D.pc||0xffd060;lightning(m.x,gY(m.x,m.z)+1.4,m.z,best.x,gY(best.x,best.z)+1.2,best.z);ringFx(best.x,best.z,1.4,col,.5);emit(best.x,gY(best.x,best.z)+1,best.z,{n:16,col,spd:1,up:2,life:.6,size:.35});addText(best.x,2.6,best.z,'+'+Math.round(best.maxHp*.25),'#90ff90',.8);return}}
  if(m.cd<=0&&c.d<11){m.cd=D.cd;m.castT=.3;eShoot(m.x,m.z,P.x,P.z,10,m.dmg*.6,{col:D.pc||0xffd060,size:.16})}
  if(c.d<7)moveMob(m,-c.ux,-c.uz,c.sp,dt);else if(c.d>11)moveMob(m,c.ux,c.uz,c.sp,dt)};
AI.statue=function(m,dt,c){if(m.dormant==null){m.dormant=1}
  if(m.dormant){if(c.d<6||m.hp<m.maxHp*.98){m.dormant=0;m.awakeT=7;SFX.dig();dustPuff(m.x,m.z,10,0x8a8a8a,1);addText(m.x,3,m.z,'Оживає!','#d8d8ff',1);m.cd=.2}return}
  m.awakeT-=dt;if(m.awakeT<=0&&c.d>8){m.dormant=1;return}m.haste=Math.max(m.haste,.1);AI.melee(m,dt,c)};
AI.watcher=function(m,dt,c){const D=m.def;
  if(m.st==='gone'){m.t-=dt;if(m.t<=0){m.st='idle';m.untarget=false;m.mesh.visible=true;const a=rnd(0,TAU);m.x=clamp(P.x+Math.cos(a)*rnd(9,12),-A.w/2+1,A.w/2-1);m.z=clamp(P.z+Math.sin(a)*rnd(9,12),-A.d/2+1,A.d/2-1);emit(m.x,gY(m.x,m.z)+1,m.z,{n:16,col:D.pc||0xd060ff,spd:2,up:1,life:.5,size:.4})}return}
  if(c.d<4.5&&!c.ally){m.st='gone';m.t=.8;m.untarget=true;m.mesh.visible=false;emit(m.x,gY(m.x,m.z)+1,m.z,{n:20,col:D.pc||0xd060ff,col2:0x000000,spd:3,up:1,life:.5,size:.5,grow:1});return}
  if(m.cd<=0&&c.d<15){m.cd=D.cd;m.castT=.5;const t=lead(m.x,m.z,8,.6);eShoot(m.x,m.z,t.x,t.z,8,m.dmg,{col:D.pc||0xd060ff,size:.28,life:3})}
  if(c.d>12)moveMob(m,c.ux,c.uz,c.sp,dt)};
AI.splitter=function(m,dt,c){if(m.blinkT==null)m.blinkT=rnd(2,4);m.blinkT-=dt;if(m.blinkT<=0){m.blinkT=rnd(2.5,4);m.mesh.visible=!m.mesh.visible;if(!m.mesh.visible)timers.push({t:.12,fn:()=>{if(!m.dead)m.mesh.visible=true}})}AI.melee(m,dt,c)};

/* =====================================================================
   ELITE & MINI-BOSS SKILLS — each returns its cooldown when cast
   ===================================================================== */
const ESK={
  cleave(m,c){if(c.d>3.9*m.sc)return 0;m.atk=m.atkMax=.55;m.face=Math.atan2(c.ux,c.uz);aoeCone(m.x,m.z,c.ux,c.uz,2,3.9*m.sc,.55,m.dmg*1.25,{col2:m.def.col});SFX.swing();return 2.3},
  slam(m,c){if(c.d>4.6*m.sc)return 0;m.atk=m.atkMax=.75;aoeCircle(m.x,m.z,3.6*m.sc,.75,m.dmg*1.4,{kb:4,kbFrom:m,col2:m.def.col,debris:m.def.debris||0x5a4a3a,onHit:(x,z)=>shockwave(x,z,3.6*m.sc,m.def.col,.45)});return 4.5},
  charge(m,c){if(c.d<4||c.d>15)return 0;m.st='skWind';m.t=.7;m.cx=c.ux;m.cz=c.uz;m.face=Math.atan2(c.ux,c.uz);lineTele(m.x,m.z,c.ux,c.uz,12,2.2,.7,m.def.col);SFX.roar();return 6},
  leap(m,c){if(c.d<3.5||c.d>14)return 0;const t=lead(m.x,m.z,14);m.st='skLeap';m.t=0;m.sx=m.x;m.sz=m.z;m.lx=clamp(t.x,-A.w/2+1,A.w/2-1);m.lz=clamp(t.z,-A.d/2+1,A.d/2-1);aoeCircle(m.lx,m.lz,3*m.sc,.95,m.dmg*1.5,{kb:4,kbFrom:{x:m.lx,z:m.lz},col2:m.def.col,debris:m.def.debris||0x5a4a3a});return 6.5},
  volley(m,c){if(c.d>14)return 0;m.castT=.5;m.atk=.4;const t=lead(m.x,m.z,11),b=Math.atan2(t.x-m.x,t.z-m.z);for(let k=-2;k<=2;k++){const a=b+k*.2;eShoot(m.x,m.z,m.x+Math.sin(a)*10,m.z+Math.cos(a)*10,11,m.dmg*.75,{col:m.def.col,size:.22,trail:m.def.col})}return 2.8},
  nova(m,c){m.castT=.7;m.atk=.6;ringFx(m.x,m.z,2,m.def.col,.5);timers.push({t:.55,fn:()=>{if(m.dead)return;for(let i=0;i<14;i++){const a=i/14*TAU+(m.novaO=(m.novaO||0)+.2);eShoot(m.x,m.z,m.x+Math.cos(a)*10,m.z+Math.sin(a)*10,9,m.dmg*.7,{col:m.def.col,size:.22})}}});return 6.5},
  rain(m,c){if(c.d>16)return 0;m.castT=.9;m.atk=.6;const n=3+Math.floor(m.sc*1.5);for(let i=0;i<n;i++){const x=clamp(P.x+(i?rnd(-4,4):0),-A.w/2+1,A.w/2-1),z=clamp(P.z+(i?rnd(-4,4):0),-A.d/2+1,A.d/2-1);aoeCircle(x,z,1.9,1+i*.12,m.dmg*1.1,{col:m.def.col,col2:m.def.col,debris:m.def.debris||0x3a3a3a})}return 5.5},
  meteor(m,c){if(c.d>18)return 0;m.castT=1;m.atk=.7;for(let i=0;i<3;i++){const t=lead(m.x,m.z,20,1);const x=clamp(t.x+rnd(-3,3)*(i?1:0),-A.w/2+1,A.w/2-1),z=clamp(t.z+rnd(-3,3)*(i?1:0),-A.d/2+1,A.d/2-1),T=1.3+i*.3;meteorFx(x,z,2.4,T,1);aoeCircle(x,z,2.4,T,m.dmg*1.6,{col:0xff5020,col2:0xffa040,onHit:(x,z)=>{flameBurst(x,z,2.4);enemyZone(x,z,1.8,3,cDmg()*.5,{col:0xff5020})}})}return 7.5},
  summon(m,c){const D=m.def;if(!D.minion)return 0;m.castT=1;m.atk=.8;ringFx(m.x,m.z,3,D.col,.6);const n=D.sumN||3;for(let i=0;i<n;i++){const a=i/n*TAU,x=m.x+Math.cos(a)*2.4,z=m.z+Math.sin(a)*2.4;emit(x,gY(x,z)+.3,z,{n:18,col:D.col,col2:0x101010,spd:2,up:3,life:.6,size:.45});spawnMob(Array.isArray(D.minion)?pick(D.minion):D.minion,x,z)}return 12},
  heal(m,c){let n=0;for(const o of mobs){if(o.dead||o.def.prop||o.def.boss)continue;if(Math.hypot(o.x-m.x,o.z-m.z)<9&&o.hp<o.maxHp){o.hp=Math.min(o.maxHp,o.hp+o.maxHp*(o===m?.08:.2));n++;emit(o.x,gY(o.x,o.z)+1,o.z,{n:10,col:0x90ff90,spd:1,up:2,life:.6,size:.3})}}if(!n)return 0;m.castT=.8;m.atk=.5;ringFx(m.x,m.z,9,0x90ff90,.6);return 8},
  blink(m,c){if(c.d<3&&Math.random()<.5||c.d>16)return 0;emit(m.x,gY(m.x,m.z)+1,m.z,{n:30,col:m.def.col,col2:0x000000,spd:3,up:1,life:.5,size:.6,grow:1});const a=Math.atan2(P.z-m.z,P.x-m.x)+Math.PI+rnd(-.8,.8);
    m.x=clamp(P.x+Math.cos(a)*3,-A.w/2+1,A.w/2-1);m.z=clamp(P.z+Math.sin(a)*3,-A.d/2+1,A.d/2-1);ringFx(m.x,m.z,1.6,m.def.col,.4);m.atk=m.atkMax=.55;m.face=Math.atan2(P.x-m.x,P.z-m.z);aoeCircle(m.x,m.z,2.4*m.sc,.55,m.dmg*1.2,{col2:m.def.col,debris:0});return 5},
  beam(m,c){if(c.d>15)return 0;m.st='skBeam';m.t=1;m.cx=c.ux;m.cz=c.uz;m.face=Math.atan2(c.ux,c.uz);m.castT=1.2;aoeLine(m.x,m.z,c.ux,c.uz,15,1.7,1,m.dmg*1.8,{col:m.def.col,debris:0});
    timers.push({t:1,fn:()=>{if(m.dead)return;const g=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,15),bmat(m.def.col,.8,true));const ang=Math.atan2(m.cx,m.cz);g.position.set(m.x+m.cx*7.5,gY(m.x,m.z)+1.2,m.z+m.cz*7.5);g.rotation.y=ang;addFx(g,.35,(e,k)=>{g.scale.set(1-k,1-k,1);g.material.opacity=.8*(1-k)})}});return 6},
  curse(m,c){if(c.d>14)return 0;m.castT=.8;m.atk=.5;const col=m.def.col;aoeCircle(P.x,P.z,2.6,1.2,m.dmg*.9,{col,col2:col,poison:{dps:cDmg()*.5,t:4},slow:2,debris:0,onHit:(x,z)=>emit(x,gY(x,z)+.5,z,{n:30,col,col2:0x000000,spd:3,up:2,life:.7,size:.5,grow:1})});return 5.5},
  pull(m,c){if(c.d>12)return 0;m.castT=1.6;m.atk=1.4;const x=m.x,z=m.z,col=m.def.col;teleFx(x,z,7,1.4,col);addText(x,3.2,z,'Тягне!','#d0a0ff',1.2);
    let t=0;const f={x,z,t:1.4,fn:null};const pull=(e,k)=>{if(P&&!P.dead&&!P.inv){const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d<8&&d>.6){P.x+=dx/d*5.5*(1/60);P.z+=dz/d*5.5*(1/60)}}};const g=new THREE.Mesh(new THREE.RingGeometry(.5,7,40,1,0,4.6),bmat(col,.25,true));g.rotation.x=-Math.PI/2;g.position.set(x,gY(x,z)+.15,z);
    addFx(g,1.4,(e,k)=>{g.rotation.z+=.12;pull(e,k)});timers.push({t:1.45,fn:()=>{if(m.dead)return;shockwave(x,z,3,col,.4);if(hitsPlayer(x,z,3))hurtPlayer(m.dmg*1.5,{kb:3,kbFrom:{x,z}})}});return 9},
  roots(m,c){if(c.d>14)return 0;m.castT=.7;m.atk=.5;const col=m.def.rootC||0x5a3a22;for(let i=0;i<3;i++)aoeCircle(clamp(P.x+(i?rnd(-3,3):0),-A.w/2+1,A.w/2-1),clamp(P.z+(i?rnd(-3,3):0),-A.d/2+1,A.d/2-1),1.8,1+i*.1,m.dmg,{root:1,col:0x8a5a20,debris:col,onHit:(x,z)=>rootSpikes(x,z,1.8)});return 5},
  whirl(m,c){if(c.d>8)return 0;m.st='skWhirl';m.t=2.2;m.spinRot=1;SFX.swing();return 8.5},
  shield(m,c){if(m.hp>m.maxHp*.85)return 0;m.shieldT=4.5;m.castT=.6;const b=new THREE.Mesh(sph(1.6*m.sc,16),hmat(m.def.col,.25,true));m.mesh.add(b);b.position.y=1.2/m.mesh.scale.x;b.scale.setScalar(1/m.mesh.scale.x);timers.push({t:4.5,fn:()=>m.mesh.remove(b)});addText(m.x,3.2,m.z,'Щит!','#c0e0ff',1.1);return 13},
  clone(m,c){if(m.clone||m.cloned>1)return 0;m.cloned=(m.cloned||0)+1;m.castT=.8;for(let i=0;i<2;i++){const a=rnd(0,TAU),x=m.x+Math.cos(a)*2.5,z=m.z+Math.sin(a)*2.5;const k=m.def.cloneOf||'phantom';const s=spawnMob(k,x,z);s.clone=1;s.hp=s.maxHp=m.maxHp*(k==='phantom'?.12:.15);s.dmg=m.dmg*.5;
      s.mesh.traverse(q=>{if(q.isMesh&&q.material&&!q.material._ph){const mm=q.material.clone();mm.transparent=true;mm.opacity=.55;mm._ph=1;q.material=mm}});emit(x,gY(x,z)+1,z,{n:20,col:m.def.col,spd:2,up:1,life:.5,size:.5})}return 15},
  execute(m,c){if(c.d>11)return 0;m.atk=m.atkMax=1.2;m.face=Math.atan2(c.ux,c.uz);aoeLine(m.x,m.z,c.ux,c.uz,10,3,1.2,m.dmg*2.4,{col:0xff2020,debris:m.def.debris||0x3a3a3a});banner('Страта!','Відійди з лінії');return 8},
  roar(m,c){m.castT=1;m.atk=.9;SFX.roar();ringFx(m.x,m.z,10,m.def.col,.6);shockwave(m.x,m.z,9,m.def.col,.6);mobs.forEach(o=>{if(!o.def.boss&&!o.def.prop&&Math.hypot(o.x-m.x,o.z-m.z)<12)o.haste=5});m.enr=6;return 14},
  drain(m,c){if(c.d>9)return 0;m.st='skDrain';m.t=2.4;m.castT=2.4;addText(P.x,2.8,P.z,'Висмоктує!','#ff6060',1.1);return 10},
  bombs(m,c){if(c.d>15)return 0;m.castT=.9;m.atk=.6;for(let i=0;i<3;i++){const x=clamp(P.x+rnd(-3.5,3.5),-A.w/2+1,A.w/2-1),z=clamp(P.z+rnd(-3.5,3.5),-A.d/2+1,A.d/2-1);const b=grp(metal(sph(.28,10),0x6a5a30),glow(sph(.08,6),0xff3020,0,.3,0));b.position.set(x,gY(x,z)+.28,z);
      addFx(b,2.2,(e,k)=>{b.children[1].material.emissiveIntensity=1+Math.sin(e.t*(8+k*30))*1});aoeCircle(x,z,2.2,2.2,m.dmg*1.5,{col:m.def.col,col2:0xffa040,onHit:(x,z)=>{flameBurst(x,z,2);sparks(x,gY(x,z)+.5,z,0xffc060,14,7)}})}return 7},
  hook(m,c){if(c.d<3||c.d>13)return 0;m.atk=m.atkMax=.7;m.face=Math.atan2(c.ux,c.uz);const ux=c.ux,uz=c.uz,x0=m.x,z0=m.z;aoeLine(x0,z0,ux,uz,13,1.6,.7,m.dmg*1.2,{col:m.def.col,debris:0});
    timers.push({t:.72,fn:()=>{if(m.dead||!P||P.dead)return;if(inRect(P.x,P.z,x0,z0,ux,uz,13,1.6+P.r)){const dx=m.x-P.x,dz=m.z-P.z,d=Math.hypot(dx,dz)||1;P.kb={x:dx/d*14,z:dz/d*14,t:.3};addText(P.x,2.8,P.z,'Гак!','#a0d8ff',1.1)}}});return 7},
  gust(m,c){if(c.d>8)return 0;m.atk=m.atkMax=.7;aoeCone(m.x,m.z,c.ux,c.uz,1.6,8,.7,m.dmg*.9,{col2:m.def.col,kbx:c.ux,kbz:c.uz,kb:7});return 6},
  scream(m,c){if(c.d>9)return 0;m.castT=.8;m.atk=.7;aoeCone(m.x,m.z,c.ux,c.uz,1.5,9,.7,m.dmg*.8,{col2:m.def.col,slow:2.5,col:m.def.col});SFX.roar();return 6},
  eggs(m,c){m.castT=1;m.atk=.8;for(let i=0;i<3;i++){const a=rnd(0,TAU),x=clamp(m.x+Math.cos(a)*3,-A.w/2+1,A.w/2-1),z=clamp(m.z+Math.sin(a)*3,-A.d/2+1,A.d/2-1);const e=glow(sph(.35,10),m.def.col);e.scale.set(1,1.3,1);e.position.set(x,gY(x,z)+.4,z);
      addFx(e,2.4,(q,k)=>{e.scale.set(1+Math.sin(q.t*12)*.08,1.3,1)});timers.push({t:2.4,fn:()=>{if(!A||m.dead&&Math.random()<.3)return;burst(x,z,8,m.def.col,.4);for(let j=0;j<2;j++)spawnMob(m.def.eggMob||'crBeetle',x+rnd(-.5,.5),z+rnd(-.5,.5))}})}return 11},
  toss(m,c){if(c.d>14)return 0;m.atk=m.atkMax=.6;const t=lead(m.x,m.z,9,1),x=clamp(t.x,-A.w/2+1,A.w/2-1),z=clamp(t.z,-A.d/2+1,A.d/2-1),T=1.1,sx=m.x,sz=m.z,col=m.def.tossC||m.def.col;
    const o=glow(ico(.3,1),col);addFx(o,T,(e,k)=>{o.position.set(lerp(sx,x,k),gY(lerp(sx,x,k),lerp(sz,z,k))+1.5+Math.sin(k*Math.PI)*4,lerp(sz,z,k));o.rotation.x+=.2});
    aoeCircle(x,z,2.2,T,m.dmg*1.3,{col,col2:col,onHit:(x,z)=>{emit(x,gY(x,z)+.3,z,{n:30,col,col2:0x101010,spd:4,up:3,life:.6,size:.5});enemyZone(x,z,2,4,cDmg()*.55,{col,slow:m.def.tossSlow?1:0})}});return 3.2},
  spikes(m,c){if(c.d>14)return 0;m.atk=m.atkMax=.6;m.castT=.6;const n=6,ux=c.ux,uz=c.uz;for(let i=1;i<=n;i++){const x=m.x+ux*i*1.8,z=m.z+uz*i*1.8;aoeCircle(clamp(x,-A.w/2+1,A.w/2-1),clamp(z,-A.d/2+1,A.d/2-1),1.3,.55+i*.09,m.dmg*1.1,{col:m.def.col,col2:m.def.col,debris:m.def.debris||0x3a3a3a,onHit:m.def.spikeFx?((x,z)=>m.def.spikeFx(x,z)):null})}return 4.5},
  graves(m,c){if(c.d>14)return 0;m.castT=1;m.atk=.7;for(let i=0;i<4;i++){const x=clamp(P.x+(i?rnd(-4,4):0),-A.w/2+1,A.w/2-1),z=clamp(P.z+(i?rnd(-4,4):0),-A.d/2+1,A.d/2-1);aoeCircle(x,z,1.7,1.1+i*.1,m.dmg,{root:1,col:0x60ff80,debris:0x3a3a2a,onHit:(x,z)=>{for(let k=0;k<4;k++){const h=grp(part(cyl(.03,.03,.5,4),0xe8e2cf),part(sph(.06,6),0xe8e2cf,0,.27,0));const px=x+rnd(-1,1),pz=z+rnd(-1,1),b=gY(px,pz);addFx(h,1.2,(e,k2)=>{h.position.set(px,b-.3+Math.min(1,k2*4)*.5*(k2<.8?1:(1-k2)*5),pz)})}}})}
    if(Math.random()<.5)spawnMob('dkSkel',m.x+rnd(-2,2),m.z+rnd(-2,2));return 7}
};
AI.skills=function(m,dt,c){const D=m.def;m.sc=m.sc||D.sc||1;
  if(m.shieldT>0)m.shieldT-=dt;if(m.enr>0)m.enr-=dt;
  if(D.regen&&m.hp<m.maxHp){m.hp=Math.min(m.maxHp,m.hp+m.maxHp*D.regen*dt);if(Math.random()<dt*2)emit(m.x,gY(m.x,m.z)+1.2,m.z,{col:0x80ff60,spd:.5,up:1,life:.5,size:.3})}
  if(D.trail&&m.moving&&Math.random()<dt*5)enemyZone(m.x,m.z,1,2,cDmg()*.4,{col:D.trail});
  if(D.aura&&cd(m,'aura',dt)){setCd(m,'aura',1);if(hitsPlayer(m.x,m.z,3.2*m.sc))hurtPlayer(m.dmg*.25,{});ringFx(m.x,m.z,3.2*m.sc,D.aura,.4)}
  if(m.st==='skWind'){m.t-=dt;if(m.t<=0){m.st='skCharge';m.t=.55;m.hitP=0}return}
  if(m.st==='skCharge'){moveMob(m,m.cx,m.cz,20,dt);m.t-=dt;if(Math.random()<.5)dustPuff(m.x,m.z,1);if(D.trail&&Math.random()<.7)enemyZone(m.x,m.z,1,2.4,cDmg()*.45,{col:D.trail});
    if(!m.hitP&&hitsPlayer(m.x,m.z,m.r+.5)){hurtPlayer(m.dmg*1.4,{kbx:m.cx,kbz:m.cz,kb:5,src:m});m.hitP=1}if(m.t<=0)m.st='idle';return}
  if(m.st==='skLeap'){m.t+=dt;const k=Math.min(1,m.t/.95);m.x=lerp(m.sx,m.lx,k);m.z=lerp(m.sz,m.lz,k);m.y=Math.sin(k*Math.PI)*4;if(k>=1){m.st='idle';m.y=0;shake(.3);SFX.big()}return}
  if(m.st==='skWhirl'){m.t-=dt;moveMob(m,c.ux,c.uz,c.sp*.8,dt);m.mesh.rotation.y+=dt*14;if(cd(m,'wh',dt)){setCd(m,'wh',.35);ringFx(m.x,m.z,2.6*m.sc,D.col,.3);if(hitsPlayer(m.x,m.z,2.6*m.sc))hurtPlayer(m.dmg*.55,{src:m})}if(m.t<=0){m.st='idle';m.spinRot=0}return}
  if(m.st==='skBeam'){m.t-=dt;if(m.t<=0)m.st='idle';return}
  if(m.st==='skDrain'){m.t-=dt;const d=Math.hypot(P.x-m.x,P.z-m.z);if(d<11&&!P.dead){if(cd(m,'dr',dt)){setCd(m,'dr',.4);hurtPlayer(m.dmg*.3,{});m.hp=Math.min(m.maxHp,m.hp+m.dmg*.8)}if(Math.random()<.7)lightning(m.x,gY(m.x,m.z)+1.4,m.z,P.x,gY(P.x,P.z)+1.1,P.z)}else m.t=0;if(m.t<=0)m.st='idle';return}
  if(m.atk>0){m.atk-=dt;if(m.atk<=0&&m.pendHit){m.pendHit=0;if(c.d<D.rng+m.r+.8){if(c.ally)hurtAlly(c.ally,m.dmg,m);else if(c.npc)hurtNpc(m.dmg);else hurtPlayer(m.dmg,{src:m})}}return}
  const sk=D.sk;for(const id of sk)m.cds[id]=(m.cds[id]??rnd(1,3))-dt;m.skT=(m.skT??rnd(.6,1.4))-dt;
  if(m.skT<=0&&!c.ally&&!c.npc){const st=Math.floor(Math.random()*sk.length);for(let i=0;i<sk.length;i++){const id=sk[(st+i)%sk.length];if(m.cds[id]>0)continue;const r=ESK[id](m,c);if(r){m.cds[id]=r*(m.enr>0?.75:1)*(m.champ?.85:1);m.skT=D.gap||1;return}}}
  if(D.style==='range'){if(c.d>11)moveMob(m,c.ux,c.uz,c.sp,dt);else if(c.d<6)moveMob(m,-c.ux,-c.uz,c.sp*.8,dt);else moveMob(m,-c.uz*m.strafe,c.ux*m.strafe,c.sp*.5,dt);
    if(m.cd<=0&&c.d<13){m.cd=D.cd||2;m.castT=.4;const tg=c.ally||c.npc?{x:c.tx,z:c.tz}:lead(m.x,m.z,11,.5);eShoot(m.x,m.z,tg.x,tg.z,11,m.dmg*.7,{col:D.col,size:.22,trail:D.col})}return}
  if(c.d>D.rng+m.r*.4)moveMob(m,c.ux,c.uz,c.sp*(m.enr>0?1.3:1),dt);else if(m.cd<=0){m.atk=m.atkMax=.45;m.pendHit=1;m.cd=D.cd||1.4}};

/* damage hooks: shields, frontal guards, stone skin, vampires */
{const _hm=hurtMob;hurtMob=function(m,d,o={}){if(m&&!m.dead&&!m.def.prop){if(m.shieldT>0)d*=.4;if(m.dormant)d*=.5;
  if(m.def.guard&&!o.dot&&P&&!(m.atk>0)){const f=m.mesh.rotation.y,dx=P.x-m.x,dz=P.z-m.z,l=Math.hypot(dx,dz)||1;if((dx*Math.sin(f)+dz*Math.cos(f))/l>.5){d*=.45;if(Math.random()<.25)addText(m.x,2.3,m.z,'Блок','#c8d8ff',.8)}}}return _hm(m,d,o)}}
{const _hp=hurtPlayer;hurtPlayer=function(d,o={}){const s=o.src;if(s&&s.def&&s.def.vamp&&!s.dead&&P&&!P.dead&&!(P.inv>0)){s.hp=Math.min(s.maxHp,s.hp+d*s.def.vamp);emit(s.x,gY(s.x,s.z)+1.2,s.z,{n:3,col:0xc01020,spd:.8,up:1,life:.4,size:.25})}return _hp(d,o)}}
/* splitting and exploding corpses */
{const _km=killMob;killMob=function(m,silent){const sp=!silent&&m&&!m.dead&&m.def&&m.def.split&&!m.child,bo=!silent&&m&&!m.dead&&m.def&&m.def.deathBoom;const x=m&&m.x,z=m&&m.z,t=m&&m.type;_km(m,silent);
  if(sp)for(let i=0;i<2;i++){const c=spawnMob(t,x+rnd(-1,1),z+rnd(-1,1));c.child=1;c.hp=c.maxHp=c.maxHp*.35;c.mesh.scale.multiplyScalar(.72);c.mesh.userData.base=c.mesh.scale.x;c.r*=.75;emit(x,gY(x,z)+1,z,{n:16,col:0x80b0ff,spd:3,up:1,life:.4,size:.4})}
  if(bo){const col=m.def.deathBoom;aoeCircle(x,z,2.3,.7,cDmg()*1.4,{col,col2:col,debris:0x5a2a2a,onHit:(x,z)=>emit(x,gY(x,z)+.5,z,{n:30,col,col2:0x200000,spd:5,up:2,life:.6,size:.5})})}}}

/* poses for the non-humanoid body plans */
{const _pe=poseExtra;poseExtra=function(m,dt){_pe(m,dt);const u=m.mesh.userData;if(!u.fam)return;const t=performance.now()/1000+(u.seed||(u.seed=Math.random()*50));
  if(u.fam==='fly'){const amp=u.amp*(m.st==='dive'?.3:1),f=Math.sin(t*u.flap)*amp;if(u.wl){u.wl.rotation.z=f;u.wr.rotation.z=-f}m.mesh.position.y+=u.hover+Math.sin(t*2.2)*.15;m.mesh.rotation.x=m.st==='dive'?.5:m.moving?.18:0;
    if(u.bell){const k=1+Math.sin(t*3)*.12;u.bell.scale.set(k,1/k,k);u.tents.forEach((q,i)=>{q.rotation.x=Math.sin(t*3+i)*.25;q.rotation.z=Math.cos(t*2.6+i)*.25})}
    if(u.tents&&u.ball){u.tents.forEach((q,i)=>{q.rotation.x=Math.sin(t*2.4+i*1.1)*.4});if(P){const a=Math.atan2(P.x-m.x,P.z-m.z)-m.mesh.rotation.y;u.ball.rotation.y=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-.6,.6)}}
    if(u.warms){const atk=m.castT>0||m.atk>0;u.warms.forEach((a,i)=>{a.rotation.x=atk?-1.2:Math.sin(t*1.6+i)*.15})}
    if(u.core)u.core.rotation.y+=dt*2}
  else if(u.fam==='snake'){const s=m.moving?1:.35;u.seg.forEach((q,i)=>{q.rotation.y=Math.sin(t*6-i*.9)*.35*s});if(m.att&&u.seg[0])u.seg[0].rotation.x=-.4}
  else if(u.fam==='tent'){const atk=m.atk>0&&m.atkMax?1-m.atk/m.atkMax:0;u.seg.forEach((q,i)=>{q.rotation.x=Math.sin(t*2.2-i*.6)*.18+(atk?(atk<.7?-.18*atk:.5):0);q.rotation.z=Math.cos(t*1.7-i*.5)*.15})}
  else if(u.fam==='frog'){const hop=m.st==='hop';u.hips.forEach(h=>{h.rotation.x=hop?-.2:.8;h.userData.knee.rotation.x=hop?-.4:-2.2});u.body.rotation.x=hop?-.35:0;u.sac.scale.setScalar(1+Math.max(0,Math.sin(t*4))*.35)}
  else if(u.fam==='beast'||u.fam==='bug'){const atk=m.atk>0&&m.atkMax?1-m.atk/m.atkMax:0;if(u.jaw)u.jaw.rotation.x=atk>0?(atk<.6?atk*.9:.2):Math.max(0,Math.sin(t*1.3))*.05;if(u.head)u.head.rotation.x=atk>0?(atk<.6?-.3*atk:.35):Math.sin(t*1.1)*.04;
    if(u.tailSeg&&u.fam==='beast')u.tailSeg.forEach((q,i)=>{q.rotation.y=Math.sin(t*3+i*.6)*.25;q.rotation.x=-.15});if(u.tailSeg&&u.fam==='bug')u.tailSeg.forEach((q,i)=>{if(i)q.rotation.x=-.45-(atk>0?.25:0)+Math.sin(t*2+i)*.04});
    if(u.claws)u.claws.forEach((q,i)=>{q.userData.up.rotation.x=-.3-Math.max(0,Math.sin(t*3+i*2))*.3-(atk>0?.4:0)});if(u.ab)u.ab.position.y+=Math.sin(t*3)*.002;
    if(u.fireC&&Math.random()<.3)emit(m.x+rnd(-.4,.4),gY(m.x,m.z)+.9,m.z+rnd(-.4,.4),{col:u.fireC,col2:0xffd060,spd:.4,up:1.6,life:.5,size:.35});if(u.wl){const f=Math.sin(t*2)*.1;u.wl.rotation.z=f;u.wr.rotation.z=-f}}}}

/* =====================================================================
   THE ROSTER — names, bodies, roles and stats
   ===================================================================== */
function defs(o){for(const k in o){const d=o[k];MOB[k]=Object.assign({hp:1,dmg:1,spd:4.5,r:.5,rng:1.3,cd:1.2,ai:'melee'},d,{build:d.b,name:d.n})}}
const ELITE={mini:1,gold:100,ai:'skills',hp:24,dmg:2,spd:4.4,r:1,rng:2.4,cd:1.4,introT:1.1};
const BOSSM={mini:1,gold:160,ai:'skills',hp:46,dmg:2.2,spd:4,r:1.4,rng:3,cd:1.5,introT:1.6,gap:.8,sc:1.25};
const E=o=>Object.assign({},ELITE,o),MB=o=>Object.assign({},BOSSM,o);
const zSk=0x7a8a5a,zCl=0x3a3a28;
defs({
  /* ----- swamp ----- */
  swZombie:{n:'Болотний зомбі',b:()=>hm({key:'swz',skin:zSk,top:zCl,pants:0x2a2a1e,boots:0x1a1a12,eye:0xc8ff60,eyeE:1.5,ribs:1,weeds:1,extra:(g,u)=>{u.head.add(part(box(.22,.06,.03),0x2a0a0a,0,-.12,.2));u.armL.rotation.z=.2}}),hp:1.3,dmg:1,spd:3.3,r:.5,rng:1.3,cd:1.3},
  swFrog:{n:'Отруйна жаба',b:()=>frog({col:0x3a7a2a,belly:0xd8c060,spots:0xb0ff30,eye:0xffd040,s:1.15}),hp:.6,dmg:.8,spd:5.5,r:.5,rng:1.2,cd:1,ai:'leap',puddle:1,psn:1,pc:0x80ff30},
  swWitch:{n:'Болотна відьма',b:()=>hm({skin:0x8a9a6a,top:0x2a3020,robe:0x1e2a18,robeTrim:0x5a7a2a,helm:'hood',hoodC:0x1e2a18,glowEyes:0xb0ff40,weapon:'skullstaff',wglow:0xb0ff40,fingers:1}),hp:.8,dmg:.8,spd:3.8,ai:'caster',fx:'curse',pc:0x9aff40,cd:2.6},
  swSpider:{n:'Гнилий павук',b:()=>bug({key:'sws',kind:'spider',col:0x3a3a24,abMat:HS(0x4a3a20,{r:.4}),eye:0xc8ff40,s:1.1}),hp:.7,dmg:.8,spd:6.2,r:.55,rng:1.3,cd:1,ai:'web',pc:0xd0e0b0,psn:1},
  swLeech:{n:'Болотна п’явка',b:()=>serpent({key:'swl',col:0x2a1a1a,mat:HS(0x2a1416,{r:.25,m:.2}),n:5,r:.17,rings:0x4a2020,mouth:'ring'}),hp:.55,dmg:.9,spd:6.5,r:.4,ai:'leech'},
  swRoot:{n:'Кореневий монстр',b:()=>serpent({key:'swr',vert:1,mat:barkMat('swr',0x3a2a1a,1,2),n:7,r:.24,thorns:0x2a1a10,mound:0x2a2418}),hp:1,dmg:1.1,spd:4.5,r:.6,ai:'burrow',root:.7,mound:0x2a2418,pc:0x8a5a20},
  swExec:E({n:'Болотний кат',b:()=>hm({skin:0x6a7a5a,top:0x2a2a1e,pants:0x1e1e14,helm:'hood',hoodC:0x1a1a12,glowEyes:0xc0ff40,weapon:'greataxe',wcol:0x5a5a50,bulk:1.25,w:1.15,s:1.45,weeds:1}),hp:26,dmg:2.2,sk:['cleave','charge','slam','execute'],col:0x9aff40,debris:0x3a3a24}),
  swShaman:E({n:'Отруйний шаман',b:()=>hm({skin:0x6a8a5a,top:0x3a4a2a,robe:0x2a3a1e,helm:'horned',hornC:0x6a5a40,armor:0x3a3a2a,glowEyes:0x80ff30,weapon:'skullstaff',wglow:0x80ff30,s:1.3}),hp:20,style:'range',sk:['summon','curse','toss','blink'],minion:['swFrog','swZombie'],col:0x80ff30,tossC:0x80ff30,cd:2.2}),
  swTroll:E({n:'Заражений троль',b:()=>tintBuild(buildTroll,0x6a8a3a,.55),hp:30,dmg:2.3,spd:3.9,r:1.2,rng:2.8,regen:.012,sk:['slam','leap','roar'],col:0x80ff30,debris:0x3a4a24}),
  swHag:MB({n:'Мулова Карга',b:()=>hm({skin:0x7a8a6a,top:0x2a2418,robe:0x2a2a1a,robeTrim:0x4a5a2a,hair:0x8a8a7a,helm:'hood',hoodC:0x1e1e14,glowEyes:0xb0ff40,weapon:'skullstaff',wglow:0x9aff40,fingers:1,w:1.15,s:1.85,weeds:1,
    extra:(g,u)=>{const c=grp(MS(sph(.42,12),HS(0x1a1a1a,{m:.6,r:.4}),0,0,0,1,.85,1),glow(cyl(.36,.36,.04,14),0x80ff30,0,.32,0));c.position.set(0,1.2,-.5);g.add(c);u.head.add(at(part(cone(.04,.2,5),0x7a8a6a),0,-.03,.28,Math.PI/2.4))}}),
    hp:50,style:'range',sk:['toss','summon','curse','pull','roots'],minion:['swLeech','swFrog'],col:0x80ff30,tossC:0x80ff30,tossSlow:1,cd:2,spd:3.6}),
  /* ----- ashen ----- */
  asDemon:{n:'Лавовий демон',b:()=>hm({skin:0x2a1a16,top:0x1a1210,pants:0x1a1210,boots:0x0e0a08,eye:0xff8020,eyeE:2,horns:1,hornC:0x0e0a08,cracks:0xff5a10,weapon:'claws',wglow:0xff7020}),hp:1.1,dmg:1.05,spd:5},
  asBat:{n:'Вогняний кажан',b:()=>flyer({key:'asb',kind:'bat',col:0x2a1410,wcol:0x5a1a08,eye:0xffa020,fire:0xff6010,s:1.4,hover:1.8}),hp:.5,dmg:.8,spd:6.5,r:.45,ai:'swoop',cd:1.2,trail:0xff5020},
  asGolem:{n:'Магмовий голем',b:()=>golem({kind:'magma',s:1.3}),hp:3.4,dmg:1.8,spd:3.3,r:.9,rng:2,cd:1.6,ai:'heavy'},
  asWarrior:{n:'Попелястий воїн',b:()=>hm({skin:0x3a2a24,top:0x2a2220,armor:0x2a2626,spikes:1,helm:'great',eye:0xff6020,eyeE:2,weapon:'sword',wcol:0x4a4040,wglow:0xff6020,shield:0x2a2626,cracks:0xff4010}),hp:1.5,dmg:1.1,spd:4.2,guard:1},
  asWorm:{n:'Вогняний черв’як',b:()=>serpent({key:'asw',vert:1,mat:HS(0x2a1a14,{r:.6,flat:1}),n:6,r:.28,rings:0x1a1010,glowSeg:0xff6010,mouth:'jaw',mound:0x2a1a14}),hp:1,dmg:1.1,spd:4.5,r:.6,ai:'burrow',spit:1,pc:0xff5020,mound:0x2a1a14},
  asPriest:{n:'Демонічний жрець',b:()=>hm({skin:0x5a2a20,top:0x3a0a08,robe:0x2a0606,robeTrim:0xffa020,horns:1,helm:'horns',glowEyes:0xff8020,weapon:'staff',wglow:0xff5010,fingers:1}),hp:.8,dmg:.85,spd:3.8,ai:'caster',fx:'fire',pc:0xff5020,cd:2.6},
  asKnight:E({n:'Магмовий лицар',b:()=>hm({skin:0x2a1a16,top:0x1a1616,armor:0x1e1a1a,spikes:1,helm:['great','horns'],hornC:0x0e0a08,eye:0xff6020,eyeE:2,weapon:'greatsword',wcol:0x3a3030,wglow:0xff5010,cracks:0xff5010,cape:0x3a0a06,s:1.45,bulk:1.2}),hp:30,dmg:2.3,guard:1,sk:['cleave','charge','slam'],col:0xff5020,trail:0xff5020,debris:0x2a1a14}),
  asVPriest:E({n:'Вулканічний жрець',b:()=>hm({skin:0x5a2a20,top:0x2a0606,robe:0x1a0404,robeTrim:0xff6010,helm:['crown','horns'],crownC:0x2a1a14,glowEyes:0xff8020,weapon:'staff',wglow:0xff7020,s:1.35}),hp:22,style:'range',sk:['meteor','volley','summon','rain'],minion:['asDemon','asBat'],col:0xff6020,cd:2}),
  asBeast:E({n:'Вогняний звір',b:()=>beast({key:'asbe',col:0x1e1412,mat:HS(0x1e1412,{r:.6,flat:1}),len:2,h:.85,w:.5,fire:0xff6010,eye:0xffa020,horns:0x0e0a08,s:1.4}),hp:24,dmg:2,spd:6,r:1.1,trail:0xff5020,sk:['charge','leap','cleave'],col:0xff5020}),
  asSmith:MB({n:'Пекельний Коваль',b:()=>golem({kind:'magma',s:1.75,horns:1,apron:1,weapon:'hammer',wcol:0x2a2222,wglow:0xff6010,wscale:1.8}),hp:56,dmg:2.4,spd:3.6,r:1.5,aura:0xff5020,sk:['slam','spikes','toss','summon','charge'],minion:'asGolem',sumN:1,col:0xff5020,tossC:0xff7020,debris:0x2a1a14,
    spikeFx:(x,z)=>{flameBurst(x,z,1.3);enemyZone(x,z,1.1,2.5,cDmg()*.45,{col:0xff5020})}}),
  /* ----- crystal ----- */
  crSpider:{n:'Кристалічний павук',b:()=>bug({key:'crs',kind:'spider',col:0x2a2438,abMat:brMat('crab',()=>new THREE.MeshStandardMaterial({color:0x6040a0,emissive:0x4020a0,emissiveIntensity:.5,roughness:.15,transparent:true,opacity:.9})),crys:0xa060ff,eye:0x60e0ff,s:1.1}),hp:.75,dmg:.8,spd:6,r:.55,ai:'web',pc:0x80d0ff,stunWeb:1,webCd:5.5},
  crBeetle:{n:'Підземний жук',b:()=>bug({key:'crb',kind:'beetle',col:0x1e1a28,shellMat:HS(0x3a2a5a,{r:.2,m:.6,env:.8}),eye:0x60e0ff,s:.95}),hp:.45,dmg:.6,spd:7.4,r:.45,ai:'pack',cd:.8},
  crKnight:{n:'Кристалічний лицар',b:()=>hm({skin:0x5a5a7a,top:0x2a2a3a,armor:0x4a4a6a,helm:['great','crystal'],crys:0xa060ff,eye:0x60e0ff,eyeE:2,weapon:'sword',wcol:0x80a0ff,wglow:0x9a70ff,shield:0x3a3a5a}),hp:1.55,dmg:1.1,spd:4,guard:1},
  crWraith:{n:'Енергетична примара',b:()=>flyer({key:'crw',kind:'wisp',glow:0x60e0ff,s:1.2,hover:1.5}),hp:.6,dmg:.85,spd:4,r:.45,ai:'pulse',pc:0x60e0ff,stun:1},
  crGolem:{n:'Мінеральний голем',b:()=>golem({kind:'mineral',s:1.35}),hp:3.5,dmg:1.8,spd:3.2,r:.9,rng:2,cd:1.6,ai:'heavy'},
  crRaptor:{n:'Кристалічний хижак',b:()=>beast({key:'crr',col:0x2a2438,mat:HS(0x2a2438,{r:.4,m:.3}),len:1.7,h:.7,w:.4,spikes:0xa060ff,eye:0x60e0ff,s:1.1}),hp:.9,dmg:1,spd:7.8,r:.6,rng:1.4,cd:.9,ai:'charger',chSpd:19},
  crGuard:E({n:'Кристалічний охоронець',b:()=>golem({kind:'mineral',s:1.6,extra:(g,u)=>{const sh=grp(MS(cyl(.6,.6,.12,6),HS(0x3a3450,{flat:1})),at(GLM(0xa060ff),0,.1,0,0,0,0,[.25,.25,.25]));sh.rotation.x=Math.PI/2;sh.position.set(0,-.6,.2);u.elbowL.add(sh)}}),hp:32,dmg:2.1,spd:3.6,r:1.3,guard:1,sk:['slam','shield','nova','spikes'],col:0xa060ff,debris:0x4a4060}),
  crMage:E({n:'Призматичний маг',b:()=>hm({skin:0xc8c0e8,top:0x3a2a6a,robe:0x2a1a5a,robeTrim:0x60e0ff,helm:['hood','halo'],hoodC:0x2a1a5a,haloC:0x60e0ff,glowEyes:0x60e0ff,weapon:'staff',wglow:0xa060ff,crys:0x60e0ff,s:1.3}),hp:20,style:'range',sk:['beam','clone','blink','volley'],cloneOf:'crMage',col:0x9a70ff,cd:2}),
  crScorp:E({n:'Великий кристалічний скорпіон',b:()=>bug({key:'crsc',kind:'scorp',col:0x2a2440,mat:HS(0x2a2440,{r:.25,m:.4,env:.8}),crys:0xa060ff,sting:0x60e0ff,eye:0x60e0ff,s:1.6}),hp:28,dmg:2.1,spd:5,r:1.2,sk:['cleave','charge','spikes'],col:0x80a0ff,debris:0x4a4060}),
  crQueen:MB({n:'Жеодова Матка',b:()=>bug({key:'crq',kind:'beetle',col:0x2a2240,shellMat:HS(0x4a3080,{r:.15,m:.5,env:1}),abMat:brMat('qab',()=>new THREE.MeshStandardMaterial({color:0xa070ff,emissive:0x6030c0,emissiveIntensity:.7,roughness:.2,transparent:true,opacity:.85})),crys:0xa060ff,eye:0x60e0ff,s:2.2}),
    hp:52,dmg:2.2,spd:4.2,r:1.6,rng:2.6,sk:['eggs','spikes','charge','nova','slam'],eggMob:'crBeetle',col:0xa060ff,debris:0x4a4060}),
  /* ----- sunken ----- */
  snFish:{n:'Риболюд',b:()=>hm({skin:0x4a8a8a,skinMat:SCL(0x4a8a8a,'f'),top:0x2a4a4a,pants:0x2a3a3a,boots:0x2a4a4a,helm:'fish',fin:0x2a7a8a,fins:0x2a7a8a,eye:0xd0ff40,weapon:'spear',wcol:0x8a9a9a}),hp:1,dmg:1,spd:4.6},
  snHunter:{n:'Морський мисливець',b:()=>hm({skin:0x3a6a8a,skinMat:SCL(0x3a6a8a,'h'),top:0x1a3a4a,helm:'fish',fin:0x1a5a7a,fins:0x1a5a7a,eye:0xffe040,weapon:'trident',wcol:0x9aa0a8,w:.9}),hp:.9,dmg:1,spd:5.8,ai:'charger',chSpd:17},
  snCoral:{n:'Кораловий голем',b:()=>golem({kind:'coral',s:1.35}),hp:3.4,dmg:1.7,spd:3.2,r:.9,rng:2,cd:1.6,ai:'heavy'},
  snJelly:{n:'Глибинна медуза',b:()=>flyer({key:'snj',kind:'jelly',glow:0x60e0ff,s:1.25,hover:1.6}),hp:.6,dmg:.85,spd:3.4,r:.5,ai:'pulse',pc:0x80e0ff,stun:1},
  snCrab:{n:'Морський краб',b:()=>bug({key:'snc',kind:'crab',col:0xa04a30,mat:HS(0xa04a30,{r:.35,m:.2}),eye:0x101010,s:1.35}),hp:1.8,dmg:1.1,spd:3.9,r:.7,rng:1.4,guard:1},
  snDrowned:{n:'Утоплений лицар',b:()=>hm({skin:0x6a8a80,top:0x2a3a34,armor:0x4a5a50,helm:'great',eye:0x40e0ff,eyeE:2,weapon:'greatsword',wcol:0x6a7a70,weeds:1,cape:0x1a3a34,bulk:1.1}),hp:1.6,dmg:1.25,spd:3.6,rng:1.7,cd:1.5},
  snTentacle:{n:'Глибинне щупальце',b:()=>serpent({key:'snt',vert:1,mat:HS(0x2a3a5a,{r:.3,m:.1}),n:8,r:.26,suckers:0xd8a0b0,mound:0x1a2a34}),hp:1.2,dmg:1.1,spd:4,r:.6,ai:'turret',pc:0x40e0ff,mound:0x1a2a34},
  snRoyal:E({n:'Королівський риболюд',b:()=>hm({skin:0x3a7a7a,skinMat:SCL(0x3a7a7a,'r'),top:0x1a3a4a,armor:0xc8a040,helm:['fish','crown'],fin:0x2a6a8a,fins:0x2a6a8a,eye:0xd0ff40,weapon:'trident',wcol:0xffc850,cape:0x1a4a6a,s:1.45}),hp:26,dmg:2.1,sk:['summon','charge','roar','cleave'],minion:'snFish',col:0x40e0ff}),
  snLevi:E({n:'Панцирний левіафан',b:()=>serpent({key:'snlv',mat:SCL(0x2a4a5a,'lv'),n:8,r:.42,rings:0x6a7a6a,mouth:'eel',eye:0x40e0ff,s:1.25}),hp:30,dmg:2.2,spd:4.4,r:1.2,guard:1,sk:['charge','slam','shield'],col:0x40e0ff}),
  snOracle:E({n:'Глибинний оракул',b:()=>hm({skin:0x5a8a9a,skinMat:SCL(0x5a8a9a,'o'),top:0x1a2a4a,robe:0x142040,robeTrim:0x40e0ff,helm:['fish','crown'],crownC:0xff7a8a,fin:0x40a0c0,eye:0x80ffff,weapon:'staff',wglow:0x40e0ff,s:1.3}),hp:20,style:'range',sk:['pull','clone','volley','curse'],cloneOf:'snOracle',col:0x40e0ff,cd:2}),
  snCaptain:MB({n:'Утоплений Капітан',b:()=>hm({skin:0x6a8a80,top:0x1a2a3a,pants:0x1a1a22,boots:0x1a1410,belt:0x3a2a14,helm:'tricorn',eye:0x40e0ff,eyeE:2.5,weapon:'anchor',wcol:0x3a4a4a,wscale:1.5,weeds:1,cape:0x14202a,bulk:1.3,w:1.15,s:1.85,hair:0x2a3a3a}),
    hp:54,dmg:2.3,spd:3.8,r:1.4,sk:['hook','spikes','summon','pull','slam'],minion:['snDrowned','snFish'],col:0x40e0ff,debris:0x2a3a3a}),
  /* ----- celestial ----- */
  clFallen:{n:'Падший ангел',b:()=>hm({skin:0xd8d0c8,top:0x8a8070,pants:0x6a6050,armor:0xb09a60,helm:'halo',haloC:0x8a7a5a,glowEyes:0xffffff,wings:'broken',wingC:0xb8b0a0,weapon:'sword',wcol:0xd8d0c0}),hp:1.1,dmg:1.05,spd:5.2},
  clKnight:{n:'Небесний лицар',b:()=>hm({skin:0xe8d8c0,top:0xf0e8d0,armor:0xe0b850,helm:['great','halo'],glowEyes:0xffe080,weapon:'spear',wcol:0xffd060,shield:0xe0b850,cape:0xf0f0f0}),hp:1.6,dmg:1.1,spd:4,guard:1},
  clSpirit:{n:'Світловий дух',b:()=>flyer({key:'cls',kind:'wisp',glow:0xffe080,s:1.15,hover:1.6}),hp:.6,dmg:.85,spd:4.4,r:.45,ai:'pulse',pc:0xffe080},
  clArcher:{n:'Небесний лучник',b:()=>hm({skin:0xe8d8c0,top:0xf0e8d0,armor:0xd8b060,helm:'halo',weapon:'bow',wcol:0xc8a040}),hp:.7,dmg:.75,spd:4.2,ai:'ranged',cd:2.8,pc:0xffe080},
  clStatue:{n:'Кам’яний охоронець',b:()=>golem({kind:'marble',s:1.35}),hp:3,dmg:1.8,spd:3.6,r:.9,rng:2,cd:1.4,ai:'statue'},
  clRaptor:{n:'Крилатий хижак',b:()=>flyer({key:'clr',kind:'raptor',col:0xd8c8a0,wcol:0xf0e8d8,eye:0xffd040,s:1.35,hover:1.7}),hp:.8,dmg:.95,spd:6.2,r:.5,ai:'swoop',cd:1.1},
  clArchon:E({n:'Золотий архонт',b:()=>hm({skin:0xffd060,top:0xc8a040,armor:0xffc850,helm:['mask','halo'],maskC:0xffd878,glowEyes:0xffffff,weapon:'spear',wglow:0xffe080,cape:0xf8f0e0,s:1.45}),hp:24,style:'range',sk:['beam','nova','shield','rain'],col:0xffe080,cd:2}),
  clSeraph:E({n:'Падший серафим',b:()=>hm({skin:0xc8c0b8,top:0x3a3040,armor:0x8a7040,helm:'halo',haloC:0x6a5a4a,glowEyes:0xffffff,wings:'six',wingC:0x4a4048,weapon:'sword',wglow:0xffe8b0,s:1.4}),hp:24,dmg:2.1,sk:['blink','volley','rain','cleave'],col:0xfff0c0}),
  clExec:E({n:'Небесний кат',b:()=>hm({skin:0xe0d0b8,top:0xd8c8a0,armor:0xffc850,helm:['great','halo'],glowEyes:0xffe080,weapon:'greataxe',wcol:0xf0e0b0,wglow:0xffe080,bulk:1.3,w:1.2,s:1.6}),hp:32,dmg:2.4,spd:4,r:1.3,sk:['cleave','leap','slam','execute'],col:0xffe080,debris:0xd8d0c0}),
  clSphinx:MB({n:'Небесний Сфінкс',b:()=>beast({key:'clsx',col:0xd8b060,mat:HS(0xd8b060,{r:.4,m:.3}),len:2.2,h:.95,w:.55,mane:0xffd060,wings:0xf8f0e0,eye:0x60c0ff,ears:false,s:1.75,extra:(g,u)=>{u.head.add(part(box(.55,.5,.08),0x1a3a8a,0,.1,-.15),metal(cone(.08,.35,4),0xffc850,0,.45,0))}}),
    hp:52,dmg:2.3,spd:5,r:1.6,sk:['leap','beam','gust','nova','rain'],col:0xffe080,debris:0xd8d0c0}),
  /* ----- dead kingdom ----- */
  dkSkel:{n:'Скелет-лицар',b:()=>buildSkeleton({helm:1,eyes:0xff3030}),hp:1.3,dmg:1.05,spd:4.3,guard:1},
  dkArcher:{n:'Мертвий лучник',b:()=>buildSkeleton({bow:1,eyes:0xff3030}),hp:.7,dmg:.7,spd:3.8,ai:'ranged',cd:3,pc:0xff4040,burst:3,band:[7,11]},
  dkNecro:{n:'Некромант',b:()=>hm({skin:0xb8b0a8,top:0x141014,robe:0x0e0a0e,robeTrim:0x8a0a10,helm:'hood',hoodC:0x0e0a0e,glowEyes:0x60ff80,weapon:'skullstaff',wglow:0x60ff80,fingers:1}),hp:.9,dmg:.8,spd:3.8,ai:'summoner',minion:'dkSkel',sumN:2,pc:0x60ff80,cd:2.8},
  dkGhost:{n:'Примара',b:()=>flyer({key:'dkg',kind:'wraith',col:0xa8b8c8,mat:TR(0x8a9aaa,.5),eye:0x80e0ff,s:1.1,hover:.7}),hp:.6,dmg:.9,spd:4.6,r:.45,ai:'blink',pc:0x9ad0ff},
  dkRot:{n:'Гнилий лицар',b:()=>hm({skin:0x6a7a5a,top:0x3a3a2a,armor:0x4a4434,helm:'great',eye:0xa0ff40,eyeE:2,weapon:'mace',wcol:0x4a4a40,bulk:1.2,w:1.1,ribs:1}),hp:1.9,dmg:1.25,spd:3.5,rng:1.6,cd:1.5},
  dkHound:{n:'Кістяний пес',b:()=>beast({key:'dkh',col:0x3a302a,mat:HS(0x3a302a,{r:.85}),len:1.45,h:.7,w:.27,bony:1,eye:0xff3020,ears:false,s:1.1,extra:(g,u)=>{for(let i=0;i<6;i++)g.add(at(part(cone(.04,.22,4),0xe8e2cf),0,.95,.45-i*.17,-.4))}}),hp:.75,dmg:.9,spd:7.8,r:.55,rng:1.4,cd:.9,ai:'pack'},
  dkMonk:{n:'Проклятий чернець',b:()=>hm({skin:0xa8a098,top:0x2a2420,robe:0x1e1a16,robeTrim:0x5a4a30,helm:'hood',hoodC:0x1e1a16,glowEyes:0xffd060,weapon:'censer',wglow:0xff6040}),hp:.9,dmg:.7,spd:3.8,ai:'healer',pc:0xff8040,cd:2.4},
  dkExec:E({n:'Королівський кат',b:()=>hm({skin:0xb8a898,top:0x1a1010,pants:0x0e0a0a,helm:'hood',hoodC:0x0a0606,glowEyes:0xff2020,weapon:'greataxe',wcol:0x3a3a3a,bulk:1.3,w:1.2,s:1.5}),hp:30,dmg:2.4,sk:['execute','cleave','charge'],col:0xff3030,debris:0x3a3a3a}),
  dkHeadless:E({n:'Лицар без голови',b:()=>hm({skin:0x3a3a3a,top:0x1a1a1e,armor:0x2a2a30,spikes:1,headless:1,glowEyes:0xff4020,weapon:'sword',wcol:0x6a6a70,wglow:0xff6040,cape:0x3a0a0a,s:1.45,extra:(g,u)=>{const sk=grp(part(sph(.2,12),0xe8e2cf),glow(sph(.05,6),0xff4020,-.07,.02,.16),glow(sph(.05,6),0xff4020,.07,.02,.16),glow(sph(.24,10),0xff5020));sk.children[3].material=TR(0xff5020,.35);sk.position.set(0,-.38,.12);u.elbowL.add(sk)}}),
    hp:28,dmg:2.2,sk:['charge','whirl','summon','cleave'],minion:'dkSkel',sumN:2,col:0xff4020}),
  dkElder:E({n:'Старший некромант',b:()=>hm({skin:0xa8a098,top:0x0e0a0e,robe:0x0a060a,robeTrim:0x60ff80,helm:['mask','crown'],maskC:0xe8e2cf,crownC:0xe8e2cf,glowEyes:0x60ff80,weapon:'skullstaff',wglow:0x60ff80,cape:0x1a0a1a,s:1.4}),hp:22,style:'range',sk:['summon','curse','nova','heal'],minion:['dkSkel','dkArcher'],col:0x60ff80,cd:2}),
  dkWarden:MB({n:'Могильний Сторож',b:()=>hm({skin:0x8a9a80,top:0x2a2a22,pants:0x1e1e18,helm:'hood',hoodC:0x1a1a14,glowEyes:0x60ff80,weapon:'shovel',wcol:0x5a5a52,weapon2:'lantern',wglow:0x60ff80,bulk:1.4,w:1.25,s:1.95,ribs:1}),
    hp:55,dmg:2.4,spd:3.7,r:1.5,sk:['graves','slam','toss','summon','cleave'],minion:['dkSkel','dkHound'],col:0x60ff80,tossC:0x60ff80,debris:0x3a3a2a}),
  /* ----- broken timeline ----- */
  tmWraith:{n:'Часова примара',b:()=>flyer({key:'tmw',kind:'wraith',col:0x6080ff,mat:TR(0x5070e0,.55),eye:0xc0e0ff,s:1.1,hover:.8}),hp:.6,dmg:.9,spd:4.8,r:.45,ai:'blink',pc:0x80b0ff,blinkCd:3},
  tmKnight:{n:'Механічний лицар',b:()=>hm({skin:0x9a7a3a,top:0x6a5a3a,armor:0xb08a40,helm:'great',eye:0x60c0ff,eyeE:2,weapon:'sword',wcol:0x8a8a90,shield:0x9a7a3a,extra:(g,u)=>{const gr=tmGear(.14,0xc89a40);gr.position.set(0,1.25,.3);g.add(gr);u.gear=gr}}),hp:1.6,dmg:1.1,spd:3.8,guard:1},
  tmSplit:{n:'Роздвоєна істота',b:()=>hm({skin:0x7a6aa0,top:0x3a2a5a,pants:0x2a1a4a,glowEyes:0xc0a0ff,weapon:'claws',wglow:0xa080ff,extra:(g)=>{const ghost=new THREE.Mesh(sph(.5,10),TR(0x8060ff,.18));ghost.position.set(.15,1.1,-.1);ghost.scale.set(.8,1.6,.6);g.add(ghost)}}),hp:1,dmg:1,spd:5,ai:'splitter',split:1},
  tmRaptor:{n:'Часовий хижак',b:()=>beast({key:'tmr',col:0x2a2a4a,mat:HS(0x2a2a4a,{r:.3,m:.4}),len:1.7,h:.7,w:.38,spikes:0x60c0ff,eye:0x60c0ff,s:1.05}),hp:.85,dmg:1,spd:8.2,r:.55,rng:1.4,cd:.9,ai:'blink',pc:0x60c0ff,blinkCd:4},
  tmSpider:{n:'Годинниковий павук',b:()=>bug({key:'tms',kind:'spider',col:0x8a6a30,mat:HS(0x8a6a30,{r:.3,m:.8}),abMat:brMat('clkab',()=>new THREE.MeshStandardMaterial({map:clockTex(),roughness:.5,metalness:.3})),eye:0x60c0ff,s:1.1}),hp:.75,dmg:.8,spd:6,r:.55,ai:'web',pc:0x80b0ff,stunWeb:1},
  tmFrozen:{n:'Застиглий воїн',b:()=>hm({skin:0x8a98b8,top:0x6a7898,armor:0x7a88a8,helm:'great',eye:0xc0e0ff,eyeE:1.5,weapon:'greatsword',wcol:0x9aa8c8,wglow:0x80b0ff}),hp:1.5,dmg:1.3,spd:4.2,ai:'statue',rng:1.6},
  tmExec:E({n:'Часовий кат',b:()=>hm({skin:0x6a5a3a,top:0x1a1a2a,armor:0x9a7a3a,helm:'mask',maskC:0xe8dcc0,glowEyes:0x60c0ff,weapon:'scythe',wglow:0x60c0ff,cape:0x1a1a3a,s:1.45}),hp:28,dmg:2.3,sk:['blink','cleave','rain','execute'],col:0x60c0ff}),
  tmGuard:E({n:'Механічний охоронець',b:()=>golem({kind:'brass',s:1.6}),hp:32,dmg:2.2,spd:3.6,r:1.3,guard:1,sk:['slam','charge','shield','bombs'],col:0x60c0ff,debris:0x5a4a30}),
  tmPara:E({n:'Парадоксальна істота',b:()=>flyer({key:'tmp',kind:'eye',col:0x2a2a4a,glow:0x60c0ff,s:1.5,hover:1.6,extra:(g)=>{for(let i=0;i<3;i++){const r=new THREE.Mesh(tor(.7+i*.15,.02,TAU,4,30),TR(0x80b0ff,.6));r.rotation.set(rnd(0,3),rnd(0,3),0);g.add(r)}}}),hp:22,style:'range',sk:['clone','nova','heal','blink'],cloneOf:'tmPara',col:0x80b0ff,cd:2}),
  tmClock:MB({n:'Божевільний Годинникар',b:()=>hm({skin:0x9a7a3a,top:0x5a4a2a,armor:0xb08a40,helm:'mask',maskC:0xc8b080,glowEyes:0x60c0ff,weapon:'hammer',wcol:0x6a6a70,wglow:0x60c0ff,bulk:1.2,s:1.7,
    extra:(g,u)=>{const cl=new THREE.Mesh(new THREE.CircleGeometry(.4,24),brMat('clkm',()=>new THREE.MeshStandardMaterial({map:clockTex(),roughness:.6})));cl.position.set(0,1.3,-.3);cl.rotation.y=Math.PI;g.add(cl);[-1,1].forEach(s=>{const a=grp(metal(cyl(.04,.04,.8,6),0x8a8a90,0,-.4,0),metal(box(.12,.12,.12),0xb08a40,0,-.82,0));a.position.set(s*.3,1.4,-.25);a.rotation.z=s*.9;a.rotation.x=-.4;g.add(a)});const gr=tmGear(.2,0xc89a40);gr.position.set(0,1.25,.3);g.add(gr);u.gear=gr}}),
    hp:50,style:'range',sk:['bombs','summon','spikes','blink','nova'],minion:'tmSpider',sumN:3,col:0x60c0ff,cd:1.8,spd:4}),
  /* ----- blood citadel ----- */
  blWarrior:{n:'Вампірський воїн',b:()=>hm({skin:0xe0d8d4,top:0x1a1012,armor:0x2a1a1e,helm:'cowl',hoodC:0x0a0808,eye:0xff2020,eyeE:2,weapon:'sword',wcol:0x8a8a90,cape:0x3a0408,face:1,hair:0x0a0808}),hp:1.2,dmg:1.05,spd:5.2,vamp:.4},
  blBat:{n:'Кажан-мутант',b:()=>flyer({key:'blb',kind:'bat',col:0x2a0a0e,wcol:0x4a0a12,eye:0xff2020,s:1.6,hover:1.8}),hp:.6,dmg:.9,spd:6.4,r:.5,ai:'swoop',cd:1.1,vamp:.5},
  blWraith:{n:'Кров’яна примара',b:()=>flyer({key:'blw',kind:'wraith',col:0x8a0a14,mat:TR(0x8a0a14,.6),eye:0xff4040,s:1.1,hover:.8}),hp:.6,dmg:.9,spd:4.6,r:.45,ai:'blink',pc:0xff3040,vamp:.6},
  blServant:{n:'Вампірський слуга',b:()=>hm({skin:0xd0c8c4,top:0x2a2a2a,pants:0x1a1a1a,eye:0xff3030,eyeE:2,weapon:'claws',wcol:0xd8d0c8,face:1,hair:0x3a3a3a,w:.9}),hp:.6,dmg:.85,spd:6.4,ai:'pack',vamp:.4},
  blNoble:{n:'Проклятий аристократ',b:()=>hm({skin:0xe8e0dc,top:0x3a0a14,pants:0x1a1014,belt:0xc8a040,collar:0xe8e0dc,eye:0xff2020,eyeE:2,weapon:'rapier',wcol:0xc0c0c8,cape:0x14060a,face:1,hair:0x1a1010}),hp:.85,dmg:.85,spd:4.2,ai:'caster',fx:'blood',pc:0xff2040,cd:2.4},
  blSpider:{n:'Кривавий павук',b:()=>bug({key:'bls',kind:'spider',col:0x3a0a10,abMat:brMat('blab',()=>new THREE.MeshStandardMaterial({color:0x8a0a14,emissive:0x4a0004,roughness:.2,metalness:.2})),eye:0xff3030,s:1.1}),hp:.75,dmg:.85,spd:6,r:.55,ai:'web',pc:0xc01020},
  blKnight:E({n:'Вампірський лицар',b:()=>hm({skin:0xe0d8d4,top:0x1a0a0e,armor:0x2a0a10,spikes:1,helm:['great','horns'],hornC:0x1a0a0e,eye:0xff2020,eyeE:2,weapon:'greatsword',wcol:0x6a6a70,wglow:0xff2040,cape:0x4a0408,s:1.45}),hp:28,dmg:2.2,vamp:.5,sk:['cleave','charge','drain'],col:0xff2040}),
  blExec:E({n:'Кривавий кат',b:()=>hm({skin:0xc8b0a8,top:0x5a0a10,pants:0x2a0a0a,helm:'hood',hoodC:0x3a0408,glowEyes:0xff2020,weapon:'cleaver',wcol:0x8a8a8a,bulk:1.35,w:1.25,s:1.55}),hp:32,dmg:2.5,sk:['slam','execute','roar','cleave'],col:0xff2020,debris:0x4a0a0a}),
  blWitch:E({n:'Стародавня вампірська відьма',b:()=>hm({skin:0xd8d0cc,top:0x2a0a14,robe:0x1a0408,robeTrim:0xff2040,helm:['hood','crown'],hoodC:0x1a0408,crownC:0x8a0a14,glowEyes:0xff2040,weapon:'staff',wglow:0xff2040,fingers:1,s:1.35}),hp:22,style:'range',sk:['rain','summon','curse','drain'],minion:'blBat',col:0xff2040,cd:2}),
  blBride:MB({n:'Кривава Наречена',b:()=>{const g=hm({skin:0xf0e8e4,top:0xe8e0e0,robe:0xd8c8c8,robeTrim:0x8a0a14,helm:'veil',glowEyes:0xff2030,hair:0x0a0808,face:1,weapon:'claws',wglow:0xff2040,w:.9,s:1.75});g.userData.hover=.5;return g},
    hp:50,dmg:2.2,spd:4.8,r:1.3,vamp:.4,sk:['scream','blink','summon','drain','curse'],minion:'blBat',sumN:3,col:0xff2040}),
  /* ----- the void ----- */
  vdBeing:{n:'Безтілесна істота',b:()=>flyer({key:'vdb',kind:'wraith',col:0x3a1a5a,mat:TR(0x3a1060,.6),eye:0xd060ff,s:1.1,hover:.8}),hp:.6,dmg:.9,spd:4.8,r:.45,ai:'blink',pc:0xb050ff},
  vdShadow:{n:'Тіньова копія',b:()=>phantomOfPlayer(),hp:.85,dmg:1,spd:5.6},
  vdKnight:{n:'Порожній лицар',b:()=>hm({skin:0x1a1424,top:0x1a1424,armor:0x241e30,helm:'hollow',glowEyes:0xb050ff,weapon:'sword',wcol:0x3a3048,wglow:0xb050ff,shield:0x241e30,cracks:0x9040ff}),hp:1.6,dmg:1.1,spd:3.9,guard:1},
  vdTentacle:{n:'Чорне щупальце',b:()=>serpent({key:'vdt',vert:1,mat:HS(0x0e0a14,{r:.25,m:.3}),n:8,r:.26,suckers:0xb050ff,mound:0x140e1e}),hp:1.1,dmg:1.1,spd:4,r:.6,ai:'turret',pc:0xb050ff,mound:0x140e1e},
  vdTwisted:{n:'Спотворений монстр',b:()=>beast({key:'vdtw',col:0x2a1a3a,mat:HS(0x2a1a3a,{r:.5}),len:1.9,h:.85,w:.5,eye:0xd060ff,horns:0x0a0610,s:1.2,extra:(g,u,sk)=>{for(let i=0;i<3;i++){const l=MS(geo('vdx'+i,()=>curveGeo([[0,0,0],[.3,.3,.1],[.7,.1,.2],[.9,-.6,.1]],.06,.02,8,5)),sk,(i-1)*.25,.95,.2);l.rotation.y=i*1.3;g.add(l)}g.add(MS(sph(.18,10),GLO(0xb050ff,1.4),0,1.1,-.3))}}),hp:1.4,dmg:1.15,spd:5.6,r:.7,rng:1.5,ai:'charger',trail:0x8020ff},
  vdEater:{n:'Пожирач світла',b:()=>flyer({key:'vde',kind:'eye',col:0x14101e,glow:0xd060ff,s:1.1,hover:1.4}),hp:.8,dmg:.9,spd:3.6,r:.5,ai:'watcher',pc:0xd060ff,cd:2.2},
  vdKnightE:E({n:'Безоднійний лицар',b:()=>hm({skin:0x1a1424,top:0x14101e,armor:0x1e1828,spikes:1,helm:'hollow',glowEyes:0xd060ff,weapon:'greatsword',wcol:0x2a2236,wglow:0xb050ff,cracks:0xb050ff,cape:0x1a0a2a,s:1.5}),hp:30,dmg:2.3,guard:1,sk:['cleave','blink','pull','charge'],col:0xb050ff}),
  vdSoul:E({n:'Пожирач душ',b:()=>flyer({key:'vds',kind:'wraith',col:0x2a0a4a,mat:TR(0x2a0a4a,.7),eye:0xff60ff,s:1.6,hover:1,extra:(g)=>{for(let i=0;i<5;i++)g.add(at(part(tor(.06,.02,TAU,4,8),0x5a5a62),rnd(-.4,.4),rnd(-.6,.6),rnd(-.3,.3),rnd(0,3),rnd(0,3)))}}),hp:22,style:'range',sk:['drain','summon','nova','curse'],minion:'vdBeing',col:0xd060ff,cd:2}),
  vdWatcher:E({n:'Той, хто дивиться',b:()=>flyer({key:'vdw',kind:'eye',col:0x0e0a14,glow:0xff40ff,s:1.9,hover:1.8}),hp:24,style:'range',sk:['beam','curse','blink','pull'],col:0xff40ff,cd:1.8}),
  vdHerald:MB({n:'Вісник Кінця',b:()=>flyer({key:'vdh',kind:'wraith',col:0x0e0616,mat:TR(0x14081e,.85),eye:0xff60ff,s:2.1,hover:1.1,extra:(g,u)=>{const rg=J(g,0,1.5,-.2);for(let i=0;i<3;i++){const r=new THREE.Mesh(tor(.45+i*.14,.03,TAU,4,30),GLO(0xb050ff,1.5));r.rotation.x=Math.PI/2+i*.2;rg.add(r)}u.core=rg}}),
    hp:50,style:'range',sk:['pull','clone','volley','rain','blink'],cloneOf:'phantom',col:0xb050ff,cd:1.8}),
  /* ----- heart of the earth ----- */
  htFaceless:{n:'Безликий',b:()=>hm({skin:0x8a8078,top:0x2a2420,pants:0x1e1a16,noFace:1,w:.85,s:1.25,extra:(g,u)=>{u.head.scale.set(.9,1.3,.9);u.armL.scale.y=1.3;u.armR.scale.y=1.3}}),hp:1.2,dmg:1.15,spd:4.8,ai:'blink',pc:0x6a4a40,blinkCd:4.5},
  htMartyr:{n:'Кам’яний мученик',b:()=>hm({skin:0x5a5048,top:0x3a3430,armor:0x3a3430,helm:'great',noFace:1,eye:0xff2a10,eyeE:1.5,bulk:1.2,extra:(g)=>{for(let i=0;i<4;i++)g.add(part(box(.2,.2,.1),0x3a3430,rnd(-.25,.25),rnd(.6,1.5),.25))}}),hp:2,dmg:1.2,spd:3.3,guard:1,rng:1.5},
  htParasite:{n:'Кореневий паразит',b:()=>serpent({key:'htp',vert:1,mat:barkMat('htp',0x3a2018,1,2),n:7,r:.22,thorns:0x5a1a10,mound:0x2a1a14}),hp:.9,dmg:1.1,spd:4.8,r:.55,ai:'burrow',root:.8,mound:0x2a1a14,pc:0xff2a10},
  htEater:{n:'Пожирач плоті',b:()=>golem({kind:'flesh',s:1.45}),hp:3.6,dmg:1.9,spd:2.9,r:1,rng:2,cd:1.7,ai:'heavy',deathBoom:0x8a1a10},
  htWatcher:{n:'Тіньовий спостерігач',b:()=>flyer({key:'htw',kind:'wraith',col:0x0a0606,mat:TR(0x0a0404,.85),eye:0xff2a10,s:1.3,hover:.6}),hp:.8,dmg:1,spd:3.8,r:.45,ai:'watcher',pc:0xff3010,cd:2.4},
  htGuard:{n:'Стародавній охоронець',b:()=>golem({kind:'stone',s:1.5}),hp:3.8,dmg:2,spd:3.2,r:1,rng:2.1,cd:1.6,ai:'statue'},
  htExec:E({n:'Безіменний кат',b:()=>golem({kind:'stone',s:1.75,weapon:'greataxe',wcol:0x3a3430,wscale:1.3}),hp:34,dmg:2.5,spd:3.7,r:1.4,sk:['execute','cleave','slam','charge'],col:0xff2a10,debris:0x3a3430}),
  htPrime:E({n:'Першородний страж',b:()=>golem({kind:'bone',s:1.75}),hp:36,dmg:2.4,spd:3.4,r:1.4,sk:['slam','spikes','shield','leap'],col:0xff2a10,debris:0x8a7a60}),
  htMemory:E({n:'Пожирач спогадів',b:()=>flyer({key:'htm',kind:'wraith',col:0xd8d0c8,mat:TR(0xc8c0b8,.55),eye:0xff2a10,s:1.6,hover:.9}),hp:26,style:'range',sk:['clone','curse','blink','nova'],cloneOf:'phantom',col:0xff4020,cd:2,introT:1.6}),
  /* phantom copy of the hero (used by memory eaters, the herald and bosses) */
  phantom:{n:'Примарна копія',b:()=>phantomOfPlayer(),hp:1,dmg:1,spd:5.4,ai:'melee'}
});
Object.assign(MOB.swHag,{name:'Мулова Карга'});
