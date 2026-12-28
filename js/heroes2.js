/* =====================================================================
   HEROES II — nine new heroes: Thunderer, Geomancer, Aeromancer,
   Matter Mage, Greatsword, Exile (chained blades), Mechanic,
   Vampire and Werewolf. Models, basic attacks, passives, skills,
   ultimates, sage augments, aim shapes, SVG icons and portraits
   rendered from the 3D models.
   ===================================================================== */
const _hv=new THREE.Vector3();
const gyP=()=>gY(P.x,P.z)+P.y;
const lead2=(a,d)=>({x:clamp(P.x+a.x*Math.min(a.d,d),-A.w/2+1,A.w/2-1),z:clamp(P.z+a.z*Math.min(a.d,d),-A.d/2+1,A.d/2-1)});
function hitLine(x,z,ux,uz,len,wid,D,o){let n=0;mobs.slice().forEach(m=>{if(!targetable(m)&&!(m.def.prop&&!m.dead))return;if(inRect(m.x,m.z,x,z,ux,uz,len,wid+m.r)){hurtMob(m,D,o);n++}});return n}
function hitCone(x,z,ux,uz,r,sp,D,o){mobs.slice().forEach(m=>{if(m.dead||m.untarget)return;const dx=m.x-x,dz=m.z-z,d=Math.hypot(dx,dz);if(d<r+m.r&&(d<m.r+.5||Math.acos(clamp((dx*ux+dz*uz)/(d||1),-1,1))<sp/2+.1))hurtMob(m,D,o)})}
function pullMobs(x,z,r,str,dt,boss=0){mobs.forEach(m=>{if(!targetable(m)||(m.def.boss&&!boss))return;const dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz);if(d<r&&d>.5){const k=str*(m.def.mini?.4:m.def.boss?.08:1)*dt;m.x+=dx/d*Math.min(k,d-.4);m.z+=dz/d*Math.min(k,d-.4)}})}
function skyBolt(x,z,col=0xbfe6ff){const g=gY(x,z);lightning(x+rnd(-1,1),g+16,z+rnd(-1,1),x,g+.2,z);lightning(x+rnd(-1,1),g+13,z+rnd(-1,1),x,g+.2,z);flash(x,z,col,3);sparks(x,g+.3,z,col,14,7);emit(x,g+.3,z,{n:14,col,col2:0xffffff,spd:4,up:2,life:.4,size:.4})}
const rockMat=()=>brMat('h2rock',()=>{const t=texFrom(barkCanvas(),1,1);return new THREE.MeshStandardMaterial({color:0x8a6a48,map:t,bumpMap:t,bumpScale:.06,roughness:.95,flatShading:true})});

/* =====================================================================
   MODELS
   ===================================================================== */
function bolt3(col=0xbfe6ff,s=1){const g=new THREE.Group();[[0,0,.3],[.12,.32,-.45],[-.06,.62,.35],[.08,.92,-.3]].forEach(([x,y,r],i)=>g.add(at(glow(box(.07*s,.36*s,.05*s),col),x*s,y*s,0,0,0,r)));g.add(at(glow(cone(.08*s,.25*s,4),0xffffff),.1*s,1.16*s,0));return g}
function chestDef(g,skin,w){[-1,1].forEach(s=>{g.add(at(part(sph(.13,12),skin),s*.115*w,1.36,.3*w,0,0,s*.15,[1.2,.55,.4]));for(let k=0;k<3;k++)g.add(at(part(box(.085,.065,.05),skin),s*.05,1.13-k*.085,.27*w-k*.01))});g.add(at(part(box(.02,.26,.03),0x000000),0,1.1,.27*w))}
function buildZeus(){const gold=0xe6bd58,wh=0xf3efe4,skin=0xcf9e7c;
  const g=humanoid({skin,top:skin,pants:wh,boots:0x7a5a34,sleeve:skin,w:1.08,bulk:1.04,belt:gold,brow:0xf4f4f4,hair:0xf4f4f4,eye:0x9ad8ff,eyeE:0x4aa8ff,fingers:1,face:1,lips:0xa87060});
  chestDef(g,skin,1.08);const u=g.userData,h=u.head;h.scale.setScalar(.95);h.position.y=1.7;hairStrands(h,0xf4f4f4,13,.44,.21,-1.6,1.6,-.02,.22,.056);
  const bd=part(cone(.15,.4,12),0xf4f4f4,0,-.3,.12);bd.rotation.x=Math.PI+.24;h.add(bd);[-1,1].forEach(s=>h.add(at(part(capsule(.06,.3),0xeeeeee),s*.14,-.24,.12,0,0,s*.25)));
  const cr=new THREE.Group();cr.add(at(metal(tor(.22,.016,TAU,4,24),gold),0,0,0,Math.PI/2));for(let i=0;i<14;i++){const a=i/14*TAU;if(a>2.6&&a<3.7)continue;cr.add(at(metal(sph(.045,6),gold),Math.cos(a)*.22,.02,Math.sin(a)*.22,0,-a,.6,[1.5,.5,.9]))}cr.position.set(0,.14,0);h.add(cr);
  g.add(part(lathe('toga1',[[.31,0],[.36,-.25],[.44,-.62],[0,-.62]],18),wh,0,.96,0),at(metal(tor(.42,.02,TAU,4,22),gold),0,.36,0,Math.PI/2));
  const dr=part(box(.2,.95,.36),wh,-.04,1.28,.02);dr.rotation.z=.55;g.add(dr);g.add(at(metal(cyl(.07,.07,.04,12),gold),-.26,1.55,.17,Math.PI/2),glow(sph(.035,8),0x4aa8ff,-.26,1.55,.2));
  [u.elbowL,u.elbowR].forEach(e=>{e.add(metal(cyl(.085,.075,.2,10),gold,0,-.18,0));e.add(at(glow(box(.012,.16,.01),0x8ad0ff),0,-.18,.08))});
  [u.kneeL,u.kneeR].forEach(k=>k.add(metal(cyl(.08,.07,.18,8),0x8a6a40,0,-.3,0)));
  const b=bolt3();b.position.set(0,-.32,.05);b.rotation.x=.2;u.elbowR.add(b);u.weapon=b;const l=new THREE.PointLight(0x80c8ff,.9,6);l.position.set(0,1.2,0);g.add(l);u.zeusL=l;return g}
function buildEarth(){const brn=0x6a4a2a,moss=0x4a6a2a,gold=0xb08a40;
  const g=humanoid({skin:0xb08060,top:brn,pants:0x3a2a1a,boots:0x2a1a10,sleeve:brn,w:1.1,bulk:1.05,belt:0x3a2a18,brow:0x4a3020,hair:0x4a3020,eye:0xd8a040,eyeE:0x8a5010,fingers:1,face:1});
  const u=g.userData,h=u.head;h.scale.setScalar(.95);h.position.y=1.68;const bd=part(cone(.14,.38,10),0x4a3020,0,-.28,.12);bd.rotation.x=Math.PI+.2;h.add(bd);for(let i=0;i<3;i++)h.add(at(metal(tor(.04,.012,TAU,4,8),gold),0,-.42-i*.06,.15+i*.02,Math.PI/2));
  h.add(part(sph(.24,12),moss,0,.05,-.05),at(part(cone(.25,.32,10),moss),0,.2,-.12,-.5));
  g.add(part(lathe('erobe',[[.3,0],[.37,-.3],[.5,-.7],[.58,-.92],[0,-.92]],18),brn,0,.95,0),part(lathe('erobeT',[[.59,-.86],[.6,-.92],[.53,-.92],[.53,-.86]],18),moss,0,.95,0));
  for(let i=0;i<6;i++)g.add(at(part(box(.12,.3,.05),moss),(i-2.5)*.15,.22,.5-Math.abs(i-2.5)*.03,0,0,0));
  const rm=rockMat();[u.armL,u.armR].forEach((a,i)=>{const s=i?1:-1;a.add(at(new THREE.Mesh(dod(.17),rm),s*.03,.06,0,0,0,0,[1.3,.8,1.1]));a.add(at(new THREE.Mesh(dod(.08),rm),s*.1,.2,-.05))});
  for(let i=0;i<4;i++)g.add(at(glow(oct(.04),0xffa030),rnd(-.2,.2),rnd(1.1,1.4),.25));
  const st=new THREE.Group();st.position.set(.5,.95,.24);st.add(part(cyl(.04,.05,1.9,7),0x4a3018,0,.15,0),at(new THREE.Mesh(dod(.16),rm),0,1.18,0),glow(oct(.09),0xffa030,0,1.18,.12));
  const orb=new THREE.Group();orb.position.y=1.2;for(let i=0;i<4;i++){const r=new THREE.Mesh(dod(.07),rm);r.position.set(Math.cos(i*1.57)*.32,0,Math.sin(i*1.57)*.32);orb.add(r)}st.add(orb);u.orbit=orb;g.add(st);u.weapon=st;return g}
function buildAir(){const sky=0xbfe8f0,wh=0xf4f8fa,teal=0x4ab8c8,silver=0xc8d8e8;
  const g=humanoid({skin:0xf0d0c0,top:0x7ac0d4,pants:0x4a7a88,boots:0x3a5a68,sleeve:0x9ad0e0,glove:0xe8f4f8,w:.92,bulk:.9,belt:teal,brow:0xb8c8d8,hair:silver,eye:0x80f0ff,eyeE:0x40c0d0,fingers:1,face:1,lips:0xc88080});
  const u=g.userData,h=u.head;h.scale.setScalar(.95);h.position.y=1.7;hairStrands(h,silver,15,.7,.2,-1.7,1.7,-.02,.32,.05);h.add(at(metal(tor(.2,.012,TAU,4,24),teal),0,.12,0,Math.PI/2.2));
  g.add(part(lathe('arobe',[[.27,0],[.33,-.3],[.46,-.7],[.56,-.92],[0,-.92]],18),0xe8f4f8,0,.95,0),part(lathe('arobeT',[[.565,-.84],[.57,-.92],[.5,-.92],[.5,-.84]],18),teal,0,.95,0),part(lathe('arobeB',[[.31,-.02],[.33,-.1],[.27,-.1],[.27,-.02]],16),teal,0,.95,0));
  for(let i=0;i<3;i++){const r=capeMesh(.12,.9-i*.15,teal,-.18+i*.18,1.0,-.24,{curve:.05,flare:.6,jag:.06});r.rotation.x=.15;g.add(r);(u.ribbons=u.ribbons||[]).push(r)}
  [u.armL,u.armR].forEach((a,i)=>{const s=i?1:-1;for(let k=0;k<5;k++)a.add(at(part(cone(.05,.32,4),wh),s*(.08+k*.04),.12-k*.03,-.06,0,0,s*(1.2+k*.2)))});
  const fan=new THREE.Group();for(let i=0;i<7;i++)fan.add(at(part(box(.07,.5,.01),i%2?wh:sky),0,.22,0,0,0,(i-3)*.2));fan.add(at(metal(tor(.05,.01,TAU,4,8),teal),0,0,.01));fan.position.set(0,-.33,.06);fan.rotation.x=Math.PI/2;u.elbowR.add(fan);u.weapon=fan;
  const sw=new THREE.Group();for(let i=0;i<2;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.45+i*.15,.015,4,40,4.4),bmat(0xd8fcff,.5,true));r.rotation.x=Math.PI/2;r.position.y=.08+i*.14;sw.add(r)}g.add(sw);u.swirl=sw;return g}
function buildMatter(){const dk=0x1a1022,mag=0xe04ab0,cy=0x40f0e0;
  const g=humanoid({skin:0xb8a8c0,top:dk,pants:0x120a18,boots:0x1a1020,sleeve:dk,w:1,belt:0x2a1a30,brow:0x2a2030,eye:0xff80e0,eyeE:0xe04ab0,fingers:1,face:1,noFace:0});
  const u=g.userData,h=u.head;h.scale.setScalar(.95);h.position.y=1.69;h.add(glow(oct(.035),cy,0,.12,.2));
  g.add(part(lathe('mrobe',[[.3,0],[.35,-.3],[.48,-.68],[.56,-.92],[0,-.92]],6),dk,0,.95,0));
  for(let i=0;i<6;i++){const a=i/6*TAU;g.add(at(glow(box(.015,.6,.01),i%2?mag:cy),Math.sin(a)*.47,.42,Math.cos(a)*.47,0,a,0))}
  g.add(part(cyl(.22,.18,.22,6),dk,0,1.57,0),at(glow(tor(.21,.01,TAU,3,6),mag),0,1.68,0,Math.PI/2));
  [u.elbowL,u.elbowR].forEach((e,i)=>{e.add(metal(cyl(.09,.08,.24,6),0x2a2a34,0,-.2,0),glow(sph(.05,8),i?cy:mag,0,-.32,.06))});
  const orb=new THREE.Group();orb.position.y=1.45;[oct(.1),box(.13,.13,.13),dod(.09),new THREE.TetrahedronGeometry(.11)].forEach((q,i)=>{const m=new THREE.Mesh(q,new THREE.MeshStandardMaterial({color:i%2?mag:cy,emissive:i%2?mag:cy,emissiveIntensity:.8,roughness:.2,metalness:.5,flatShading:true}));m.position.set(Math.cos(i*1.57)*.62,Math.sin(i)*.1,Math.sin(i*1.57)*.62);orb.add(m)});g.add(orb);u.orbit=orb;return g}
function buildSword2(){const steel=0x8a8e96,red=0x7a1a1a,fur=0x5a4a3a;
  const g=humanoid({skin:0xc89878,top:0x3a2a2a,pants:0x2a2222,boots:0x1e1a18,sleeve:0x3a2a2a,w:1.16,bulk:1.1,belt:0x3a2414,brow:0x3a2a20,hair:0x2a2018,eye:0x6a8aa8,fingers:1,face:1});
  const u=g.userData,h=u.head;h.scale.setScalar(.95);h.position.y=1.7;h.add(metal(dome(.25,14),steel,0,.03,0),metal(box(.06,.22,.04),steel,0,.02,.23),metal(box(.5,.04,.04),0x6a6e76,0,.12,0));
  const am=mat(steel,0,.3,.8);[u.armL,u.armR].forEach((a,i)=>{const s=i?1:-1;const p=new THREE.Mesh(dome(.2,12),am);p.scale.set(1.35,.8,1.2);p.rotation.z=-s*.35;p.position.y=.05;a.add(p);for(let k=0;k<3;k++)a.add(at(new THREE.Mesh(dome(.2-k*.03,10),am),s*.02,-.04-k*.07,0,0,0,-s*.5,[1.2,.6,1.1]))});
  g.add(new THREE.Mesh(sculptBox(.58,.46,.2,(v,hx,hy,hz)=>{if(v.z>0)v.z+=.05*(1-Math.abs(v.x)/hx)}),am));g.children[g.children.length-1].position.set(0,1.25,.14);
  g.add(at(part(sph(.32,10),fur),0,1.52,-.08,0,0,0,[1.5,.5,1.1]));const sc=capeMesh(.8,1.3,red,0,1.5,-.22,{jag:.08,trim:0x5a4a3a});g.add(sc);u.cape=sc.children[0];
  [u.kneeL,u.kneeR].forEach(k=>k.add(metal(cyl(.11,.1,.24,8),steel,0,-.22,.02)));[u.elbowL,u.elbowR].forEach(e=>e.add(metal(cyl(.09,.08,.22,8),steel,0,-.18,0)));
  const sw=new THREE.Group();sw.add(part(cyl(.035,.035,.5,8),0x2a1a10,0,-.1,0),metal(box(.5,.07,.08),0xb08a40,0,.17,0),metal(sph(.06,8),0xb08a40,0,-.37,0),new THREE.Mesh(sculptBox(.2,1.75,.04,(v,hx,hy)=>{const k=(v.y+hy)/(2*hy);if(k>.88)v.x*=(1-k)/.12;v.y+=hy}),mat(0xc8ccd4,0,.25,.9)));
  sw.children[3].position.y=.2;sw.add(at(glow(box(.03,1.4,.05),0xffa040),0,1,0));sw.position.set(0,-.31,.04);sw.rotation.x=Math.PI/2;u.elbowR.add(sw);u.weapon=sw;return g}
function buildExile(){const skin=0xc89878,blue=0x2a6ad8,ld=0x3a2414,gold=0xb08a40;
  const g=humanoid({skin,top:skin,pants:0x2a1e18,boots:0x2a1a10,sleeve:skin,w:1.12,bulk:1.08,belt:ld,brow:0x1a1410,eye:0xd8a040,eyeE:0x8a4010,fingers:1,face:1});
  chestDef(g,skin,1.12);const u=g.userData,h=u.head;h.scale.setScalar(.95);h.position.y=1.7;const bd=part(cone(.17,.36,10),0x1a1410,0,-.26,.12);bd.rotation.x=Math.PI+.15;h.add(bd);
  h.add(at(glow(box(.04,.36,.01),blue),-.06,.08,.2,0,0,.05),at(glow(box(.03,.3,.01),blue),-.14,.02,.17,0,-.5,.05));
  g.add(at(glow(box(.05,.7,.01),blue),-.08,1.3,.25,0,0,.15),at(glow(box(.04,.5,.01),blue),.14,1.28,.24,0,0,-.2));
  const sp=part(box(.08,1,.03),ld,.02,1.3,.26);sp.rotation.z=.6;g.add(sp);const sp2=part(box(.08,1,.03),ld,.02,1.3,-.2);sp2.rotation.z=.6;g.add(sp2);
  u.armL.add(at(metal(dome(.2,12),0x5a5a62),-.04,.06,0,0,0,.4,[1.4,.85,1.2]),at(metal(cone(.04,.2,5),gold),-.14,.18,0,0,0,.6));
  g.add(part(lathe('exskirt',[[.3,0],[.34,-.18],[.4,-.42],[0,-.42]],10),0x5a4a3a,0,.98,0));for(let i=0;i<8;i++){const a=i/8*TAU;g.add(at(part(box(.12,.32,.03),ld),Math.sin(a)*.38,.68,Math.cos(a)*.38,0,a,0))}
  const blade=()=>{const b=new THREE.Group();b.add(part(cyl(.03,.03,.22,6),ld,0,-.05,0),new THREE.Mesh(sculptBox(.14,.62,.03,(v,hx,hy)=>{v.y+=hy;v.x+=Math.pow((v.y)/(2*hy),2)*.18}),mat(0x9aa0a8,0,.3,.85)),at(glow(box(.02,.5,.035),0xff7a20),.06,.32,0));b.children[1].position.y=.06;return b};
  [[u.elbowR,1],[u.elbowL,-1]].forEach(([e,s])=>{const b=blade();b.position.set(0,-.31,.05);b.rotation.x=Math.PI/2;e.add(b);if(s>0)u.weapon=b;else u.weapon2=b;for(let k=0;k<6;k++)e.add(at(metal(tor(.03,.009,TAU,4,8),0x6a6a70),.06*Math.cos(k*1.2),-.05-k*.045,.06*Math.sin(k*1.2),Math.PI/2,0,k))});return g}
function buildMech(){const br=0xb08a40,ld=0x5a3a22,stl=0x6a6e76;
  const g=humanoid({skin:0xd0a080,top:0x5a6a4a,pants:0x3a3a30,boots:0x2a2018,sleeve:0x5a6a4a,w:1,belt:ld,brow:0x6a3a1a,hair:0xa04a20,eye:0x4a3020,fingers:1,face:1});
  const u=g.userData,h=u.head;h.scale.setScalar(.95);h.position.y=1.69;h.add(part(box(.36,.07,.05),0x2a2a2a,0,.1,.18));[-1,1].forEach(s=>h.add(at(metal(cyl(.06,.06,.06,12),br),s*.08,.1,.21,Math.PI/2),at(glow(cyl(.045,.045,.02,12),0x60e0ff),s*.08,.1,.245,Math.PI/2)));
  g.add(part(box(.42,.6,.04),ld,0,1.0,.27));const bp=new THREE.Group();bp.position.set(0,1.3,-.33);bp.add(metal(box(.5,.56,.3),stl),metal(cyl(.06,.07,.5,8),0x3a3a3a,.16,.4,0),glow(sph(.06,8),0xff8030,-.12,.1,.16));const gr=tmGear(.14,0xc89a40);gr.position.set(-.1,.15,.16);bp.add(gr);u.gear=gr;g.add(bp);
  [u.elbowR].forEach(e=>{e.add(metal(cyl(.09,.08,.26,8),br,0,-.18,0));for(let k=0;k<3;k++)e.add(at(metal(tor(.085,.012,TAU,4,10),stl),0,-.1-k*.08,0,Math.PI/2))});u.armR.add(at(metal(dome(.17,10),br),0,.05,0,0,0,0,[1.3,.8,1.1]));
  const gun=new THREE.Group();gun.add(metal(box(.1,.16,.3),stl,0,0,.08),at(metal(cyl(.035,.035,.34,8),0x2a2a2a),0,.04,.32,Math.PI/2),at(metal(cyl(.06,.06,.12,8),br),0,-.02,.0,Math.PI/2),part(box(.06,.18,.08),ld,0,-.14,-.02));gun.position.set(0,-.31,.06);u.elbowR.add(gun);u.weapon=gun;
  g.add(at(metal(box(.05,.34,.05),stl),-.3,.85,.18,0,0,.3));return g}
function buildVamp(){const red=0x7a0a18,blk=0x14080c,wh=0xe8e0dc,silver=0xd0d0d8;
  const g=humanoid({skin:0xe8dcd6,top:red,pants:blk,boots:blk,sleeve:red,w:.98,belt:0x2a1010,collar:wh,brow:0xb0b0b8,hair:silver,eye:0xff2030,eyeE:0xff0010,fingers:1,face:1,lips:0x8a1020});
  const u=g.userData,h=u.head;h.scale.setScalar(.95);h.position.y=1.7;hairStrands(h,silver,11,.5,.2,-1.3,1.3,-.02,.2,.045);[-1,1].forEach(s=>h.add(at(part(cone(.008,.04,3),0xffffff),s*.025,-.1,.19,Math.PI)));
  g.add(part(lathe('vcoat2',[[.29,0],[.35,-.3],[.44,-.7],[.5,-.92],[0,-.92]],18),red,0,.95,0),part(lathe('vcoatT',[[.5,-.86],[.51,-.92],[.45,-.92],[.45,-.86]],18),blk,0,.95,0));
  [-1,1].forEach(s=>g.add(at(part(box(.2,.34,.02),wh),s*.14,1.7,-.12,-.3,s*.6,0)));g.add(at(part(cone(.05,.12,4),0xb0101a),0,1.36,.24,Math.PI));const cp=capeMesh(.9,1.45,blk,0,1.5,-.2,{flare:.5,jag:.12,trim:red});g.add(cp);u.cape=cp.children[0];
  const rp=new THREE.Group();rp.add(at(metal(tor(.07,.012,TAU,4,12),0xc8a040),0,0,0,Math.PI/2),part(cyl(.02,.02,.16,6),blk,0,-.08,0),metal(box(.022,1.2,.012),0xd8d8e0,0,.62,0),at(glow(box(.008,1,.014),0xff2030),0,.6,.004));rp.position.set(0,-.31,.04);rp.rotation.x=Math.PI/2;u.elbowR.add(rp);u.weapon=rp;return g}
function buildWolfMan(){const fur=0x5a4a3a,ld=0x4a3020;
  const g=humanoid({skin:0xc09070,top:0x3a3a2a,pants:0x2a2418,boots:0x2a1a10,sleeve:0x3a3a2a,w:1.1,bulk:1.06,belt:ld,brow:0x2a2018,hair:0x2a2018,eye:0xffc030,eyeE:0xa06010,fingers:1,face:1});
  const u=g.userData,h=u.head;h.scale.setScalar(.95);h.position.y=1.69;const bd=part(cone(.15,.3,10),0x2a2018,0,-.25,.12);bd.rotation.x=Math.PI+.15;h.add(bd);h.add(at(part(box(.02,.12,.01),0x8a4a3a),.1,.04,.2,0,0,.4));
  const hood=new THREE.Group();hood.add(at(part(sph(.27,12),fur),0,.05,-.06,0,0,0,[1,.95,1.1]),part(sculptBox(.2,.14,.3,(v,hx,hy,hz)=>{if(v.z>0)v.x*=1-.5*v.z/hz}),fur,0,.2,.12),part(cone(.06,.16,4),fur,-.12,.32,0),part(cone(.06,.16,4),fur,.12,.32,0),glow(sph(.025,6),0xffc030,-.06,.25,.22),glow(sph(.025,6),0xffc030,.06,.25,.22));h.add(hood);
  const cl=capeMesh(.85,1.3,fur,0,1.5,-.2,{jag:.1,flare:.5});g.add(cl);u.cape=cl.children[0];g.add(at(part(sph(.3,10),fur),0,1.5,-.05,0,0,0,[1.5,.45,1.1]));
  g.add(at(part(box(.1,.9,.03),ld),0,1.25,.25,0,0,.55));for(let i=0;i<3;i++)g.add(at(part(cone(.02,.08,4),0xf0e8d8),-.15+i*.09,1.42-i*.11,.27,0,0,Math.PI));
  const ax=new THREE.Group();ax.add(part(cyl(.03,.035,.8,6),0x3a2614,0,.2,0),new THREE.Mesh(sculptBox(.32,.3,.04,(v,hx)=>{v.y*=.55+.45*Math.max(0,v.x)/hx}),mat(0x8a8e96,0,.3,.8)));ax.children[1].position.set(.14,.52,0);ax.position.set(0,-.31,.05);ax.rotation.x=Math.PI/2;u.elbowR.add(ax);u.weapon=ax;
  u.elbowL.add(at(part(cone(.02,.12,4),0x2a2a2a),.04,-.36,.06,1.6),at(part(cone(.02,.12,4),0x2a2a2a),-.02,-.36,.06,1.6));return g}
function buildWerewolfForm(){return beast({key:'wwf',col:0x2a2420,mat:HS(0x2a2420,{r:.9}),len:2.5,h:1.15,w:.62,eye:0xffc030,mane:0x1e1a16,s:1.05,extra:(g,u,sk)=>{for(let i=0;i<8;i++)g.add(at(part(cone(.06,.35,4),0x1e1a16),rnd(-.25,.25),1.55,.6-i*.2,-.5));for(let i=0;i<4;i++)u.legs[i].userData.knee.add(at(part(cone(.03,.14,4),0xe8e0d0),0,-.5,.12,1.8))}})}
function buildMechBot(){const g=golem({kind:'brass',s:1.9});const u=g.userData;[-1,1].forEach(s=>{const c=new THREE.Group();c.add(metal(box(.32,.3,.5),0x6a6e76),at(metal(cyl(.07,.07,.6,8),0x2a2a2a),-.06,0,.35,Math.PI/2),at(metal(cyl(.07,.07,.6,8),0x2a2a2a),.06,0,.35,Math.PI/2),glow(sph(.05,6),0xff6020,0,.12,.2));c.position.set(s*.95,2.15,0);g.add(c)});
  u.head.add(glow(box(.3,.06,.05),0x60e0ff,0,.02,.25));return g}
function buildTurret(){const g=new THREE.Group(),st=0x6a6e76,br=0xb08a40;for(let i=0;i<3;i++){const a=i/3*TAU;g.add(at(metal(cyl(.04,.05,.9,6),st),Math.cos(a)*.28,.36,Math.sin(a)*.28,Math.sin(a)*.4,0,-Math.cos(a)*.4))}
  const hd=new THREE.Group();hd.position.y=.82;hd.add(metal(cyl(.24,.28,.22,10),br),metal(box(.3,.22,.36),st,0,.18,.05),at(metal(cyl(.045,.045,.6,8),0x2a2a2a),-.08,.18,.4,Math.PI/2),at(metal(cyl(.045,.045,.6,8),0x2a2a2a),.08,.18,.4,Math.PI/2),glow(sph(.05,8),0xff3020,0,.32,.15));g.add(hd);g.userData={head:hd};return g}

/* =====================================================================
   CLASSES
   ===================================================================== */
Object.assign(CLASSES,{
  zeus:{name:'Громовержец',role:'Молнии, прыгающие между врагами',build:buildZeus,color:'#4aa8ff',hp:450,mp:360,mpr:5.5,dmg:38,cd:.55,spd:6.2,armor:1,stats:['Цепные молнии','Броня 1'],anim:'stab',
    passive:{n:'Статическое поле',max:4,d:'Каждый твой навык бьёт всех врагов в радиусе 9 м на 3 / 4 / 5 / 6% их текущего здоровья (боссам — в 5 раз меньше)'},
    sk:[{k:'Z',n:'Цепная молния',m:[35,40,45,50],cd:[6,5.5,5,4.5],max:4,d:'Молния бьёт врага у курсора и перескакивает ещё на 3 / 4 / 5 / 7 врагов'},
      {k:'X',n:'Удар с неба',m:[45,50,55,60],cd:[7,6.5,6,5.5],max:4,d:'Через 0.3 с молния падает под курсор: большой урон и оглушение в радиусе 2.4 м'},
      {k:'C',n:'Громовой шаг',m:[30,30,30,30],cd:[9,8,7,6],max:4,d:'Переносишься молнией к курсору (до 10 м), бьёшь всех на пути и получаешь +60% скорости на 2 с'},
      {k:'V',n:'Гнев Олимпа',m:[120,140,160],cd:[55,48,40],max:3,ult:1,d:'Молнии бьют ВСЕХ врагов вокруг (до 24 м), потом 4 с грозовая буря сама выбирает цели'}]},
  earth:{name:'Геомант',role:'Маг земли: шипы, стены, землетрясения',build:buildEarth,color:'#b07a3a',hp:560,mp:320,mpr:5,dmg:40,cd:.7,spd:5.8,armor:3,stats:['Каменная кожа','Броня 3'],anim:'stab',
    passive:{n:'Каменная кожа',max:4,d:'Каждые 10 / 9 / 8 / 7 с тебя покрывает каменный щит, поглощающий 8 / 12 / 16 / 20% макс. здоровья'},
    sk:[{k:'Z',n:'Каменные шипы',m:[35,40,45,50],cd:[6,5.5,5,4.5],max:4,d:'Ряд шипов прорывается из земли к курсору (11 м): урон и подбрасывание'},
      {k:'X',n:'Каменная стена',m:[40,40,45,45],cd:[14,13,12,11],max:4,d:'Стена под курсором поперёк направления: держит врагов 5 / 6 / 7 / 8 с, а тех, кто стоял на ней, бьёт и отбрасывает'},
      {k:'C',n:'Землетрясение',m:[50,55,60,65],cd:[12,11,10,9],max:4,d:'Три ударные волны вокруг тебя (6 м): урон и замедление'},
      {k:'V',n:'Падение горы',m:[130,150,170],cd:[55,48,40],max:3,ult:1,d:'Под курсор падает скала: огромный урон в радиусе 5.5 м, оглушение, потом 8 обломков разлетаются вокруг'}]},
  air:{name:'Аэромантка',role:'Волшебница ветра: скорость, порыв, смерчи',build:buildAir,color:'#7ad0e0',hp:400,mp:340,mpr:5.5,dmg:34,cd:.42,spd:7.2,armor:1,stats:['Очень быстрая','Броня 1'],anim:'stab',
    passive:{n:'Попутный ветер',max:4,d:'+5 / 8 / 11 / 14% скорости бега и 5 / 8 / 11 / 14% шанс увернуться от удара'},
    sk:[{k:'Z',n:'Ветряное лезвие',m:[30,35,40,45],cd:[5,4.5,4,3.5],max:4,d:'Огромное лезвие ветра летит сквозь всех врагов'},
      {k:'X',n:'Порыв',m:[35,35,40,40],cd:[8,7.5,7,6.5],max:4,d:'Конус ветра (7.5 м) далеко отбрасывает врагов и прерывает их удары'},
      {k:'C',n:'Смерч',m:[50,55,60,65],cd:[12,11,10,9],max:4,d:'Смерч ползёт к курсору 4 с, затягивает врагов и крутит их'},
      {k:'V',n:'Око урагана',m:[120,135,150],cd:[55,48,40],max:3,ult:1,d:'6 / 7 / 8 с ты — сердце урагана: враги в радиусе 7 м кружат вокруг и получают урон, ты быстрее на 30%'}]},
  matter:{name:'Маг материи',role:'Гравитация, распад и окаменение',build:buildMatter,color:'#e04ab0',hp:420,mp:380,mpr:6,dmg:37,cd:.6,spd:6.2,armor:1,stats:['Распад врагов','Броня 1'],anim:'stab',
    passive:{n:'Распад материи',max:4,d:'Твои удары накладывают распад (до 5 стаков, 5 с): каждый стак увеличивает урон по врагу на 3 / 4 / 5 / 6%'},
    sk:[{k:'Z',n:'Осколки',m:[30,35,40,45],cd:[5,4.5,4,3.5],max:4,d:'5 осколков материи летят веером и возвращаются, ударяя дважды'},
      {k:'X',n:'Гравитационный колодец',m:[45,50,55,60],cd:[11,10,9,8],max:4,d:'Поле под курсором 2.5 с стягивает врагов в центр, потом раздавливает их'},
      {k:'C',n:'Окаменение',m:[45,50,55,60],cd:[13,12,11,10],max:4,d:'Превращает врагов в круге 3 м в камень на 1.4 / 1.7 / 2 / 2.3 с и бьёт их'},
      {k:'V',n:'Сингулярность',m:[130,150,170],cd:[60,52,44],max:3,ult:1,d:'Чёрная дыра под курсором 4 с затягивает всех и рвёт их на части, а в конце взрывается'}]},
  sword2:{name:'Мечник',role:'Двуручный меч: тяжело, широко, медленно',build:buildSword2,color:'#c89040',hp:820,mp:160,mpr:3,dmg:80,cd:1.2,spd:5.5,armor:4,mr:4,ma:2.6,stats:['Тяжёлый широкий удар','Броня 4'],anim:'swing',swingT:.45,
    passive:{n:'Тяжёлый замах',max:4,d:'Каждый 3-й удар — замах из-за головы: 160 / 180 / 200 / 220% урона, ударная волна и оглушение'},
    sk:[{k:'Z',n:'Стальной вихрь',m:[35,35,40,40],cd:[9,8,7,6],max:4,d:'1.6 с крутится с мечом, ударяя всех в радиусе 4.5 м'},
      {k:'X',n:'Разлом',m:[30,30,35,35],cd:[10,9,8,7],max:4,tmp:1,d:'Прыжок к курсору (до 9 м): удар по кругу 4 м и трещина вперёд'},
      {k:'C',n:'Боевой клич',m:[40,40,40,40],cd:[18,17,16,15],max:4,d:'На 6 с: −30% получаемого урона, +20% урона, враги рядом оглушены на 0.6 с'},
      {k:'V',n:'Кара великана',m:[100,110,120],cd:[45,38,32],max:3,ult:1,d:'Замах 1 с — и призрачный меч-великан падает за курсором: прямоугольник 14×5 м, огромный урон, оглушение'}]},
  exile:{name:'Изгнанник',role:'Клинки на цепях: досягаемость и ярость',build:buildExile,color:'#d0502a',hp:700,mp:200,mpr:3.5,dmg:52,cd:.55,spd:6.4,armor:3,mr:4.4,ma:1.5,stats:['Цепные клинки','Броня 3'],anim:'swing',
    passive:{n:'Огненные цепи',max:4,d:'Каждый 4-й удар поджигает врагов (20 / 25 / 30 / 35% урона в секунду, 3 с) и подтягивает их к тебе'},
    sk:[{k:'Z',n:'Вихрь клинков',m:[30,35,40,45],cd:[7,6.5,6,5.5],max:4,d:'Клинки кружат вокруг на цепях (5 м): 4 удара'},
      {k:'X',n:'Гарпун',m:[25,25,30,30],cd:[8,7,6,5],max:4,tmp:1,d:'Бросаешь клинок к курсору (12 м): если попал — подтягиваешь себя к врагу и бьёшь'},
      {k:'C',n:'Огненная волна',m:[40,45,50,55],cd:[10,9,8,7],max:4,d:'Клинки бьют в землю: огненный конус 8 м, враги горят'},
      {k:'V',n:'Гнев изгнанника',m:[100,110,120],cd:[50,44,38],max:3,ult:1,d:'8 / 9 / 10 с ярости: +50% урона, +30% скорости атаки, 12% вампиризма, удары пылают вокруг тебя, тебя нельзя замедлить'}]},
  mech:{name:'Механик',role:'Турели, мины, ракеты и мех',build:buildMech,color:'#d8a030',hp:520,mp:260,mpr:4.5,dmg:30,cd:.28,spd:6.3,armor:2,stats:['Строит турели','Броня 2'],anim:'stab',
    passive:{n:'Инженерия',max:4,d:'Турели и мех прочнее и бьют сильнее на 15 / 30 / 45 / 60%; одновременно можно иметь 2 / 2 / 3 / 3 турели'},
    sk:[{k:'Z',n:'Турель',m:[40,40,45,45],cd:[10,9,8,7],max:4,d:'Ставишь пулемётную турель под курсором на 20 с'},
      {k:'X',n:'Мина-паук',m:[30,30,35,35],cd:[6,5.5,5,4.5],max:4,d:'Механический паук бежит к ближайшему врагу и взрывается (3 м)'},
      {k:'C',n:'Ракетный залп',m:[50,55,60,65],cd:[11,10,9,8],max:4,d:'8 ракет падают вокруг курсора'},
      {k:'V',n:'Мех «Колосс»',m:[130,140,150],cd:[60,52,45],max:3,ult:1,d:'Вызывает боевого робота на 20 / 25 / 30 с: пушки, ракеты, много брони'}]},
  vamp:{name:'Вампир',role:'Кровь, летучие мыши и вечный голод',build:buildVamp,color:'#b01838',hp:520,mp:240,mpr:4,dmg:44,cd:.48,spd:6.7,armor:2,mr:2.4,ma:1.6,stats:['Вампиризм','Броня 2'],anim:'stab',vampCap:.09,
    passive:{n:'Жажда крови',max:4,d:'Все удары лечат тебя на 8 / 11 / 14 / 18% урона (вдвое больше, когда здоровья меньше 40%)'},
    sk:[{k:'Z',n:'Кровавое копьё',m:[30,35,40,45],cd:[5,4.5,4,3.5],max:4,d:'Копьё из крови пробивает всех и лечит тебя'},
      {k:'X',n:'Рой летучих мышей',m:[30,30,30,30],cd:[8,7,6,5],max:4,tmp:1,d:'Рассыпаешься на летучих мышей и летишь к курсору (10 м) неуязвимым, кусая всех на пути'},
      {k:'C',n:'Иссушение',m:[45,50,55,60],cd:[12,11,10,9],max:4,d:'3 с тянешь кровь из 3 / 3 / 4 / 4 ближайших врагов и лечишься'},
      {k:'V',n:'Повелитель ночи',m:[110,125,140],cd:[55,48,40],max:3,ult:1,d:'8 с: крылья летучей мыши, +30% скорости, кровавая аура 6 м иссушает врагов, вампиризм ×2'}]},
  wolf:{name:'Оборотень',role:'Охотник, который становится волком',build:buildWolfMan,color:'#9a8058',hp:640,mp:180,mpr:3.5,dmg:48,cd:.55,spd:6.6,armor:3,mr:2.4,ma:1.8,stats:['Превращение в волка','Броня 3'],anim:'swing',
    passive:{n:'Звериный инстинкт',max:4,d:'Когда здоровья меньше 50%: +20 / 30 / 40 / 50% скорости атаки и +1% здоровья в секунду'},
    sk:[{k:'Z',n:'Разрыв',m:[25,30,35,40],cd:[6,5.5,5,4.5],max:4,d:'Три удара когтями конусом: урон и кровотечение'},
      {k:'X',n:'Прыжок хищника',m:[25,25,30,30],cd:[8,7,6,5],max:4,tmp:1,d:'Прыжок к курсору (до 9 м): урон по кругу и замедление'},
      {k:'C',n:'Вой',m:[40,45,50,55],cd:[16,15,14,13],max:4,d:'Вой оглушает врагов рядом и зовёт 1 / 2 / 2 / 3 волков на 15 с'},
      {k:'V',n:'Перевоплощение',m:[100,110,120],cd:[50,44,38],max:3,ult:1,d:'12 / 14 / 16 с ты — огромный волк: +40% урона, −25% получаемого урона, +25% скорости, широкие удары когтями с кровотечением и вампиризмом'}]}
});
Object.assign(AUGS,{
  zeus:[['P','zeus_p','Висока напруга','Статичне поле б’є в радіусі 13 м і на 3% сильніше'],['Z','zeus_z','Нескінченний ланцюг','+4 перескоки і без ослаблення'],['X','zeus_x','Грозова хмара','Після удару 3 с над місцем висить хмара і б’є блискавками'],['C','zeus_c','Подвійний крок','Громовий крок має 2 заряди'],['V','zeus_v','Друга хвиля','Через 1.5 с Гнів Олімпу б’є вдруге']],
  earth:[['P','earth_p','Гірська плоть','Щит поглинає вдвічі більше і відновлюється на 3 с швидше'],['Z','earth_z','Подвійний ряд','Шипи б’ють двома рядами віялом'],['X','earth_x','Фортеця','Стіна довша вдвічі і стоїть на 4 с довше'],['C','earth_c','Розлом землі','Землетрус має 5 хвиль і оглушує'],['V','earth_v','Гірський обвал','Падають три скелі замість однієї']],
  air:[['P','air_p','Невагомість','Ухилення +7% і ще +10% швидкості'],['Z','air_z','Віяло лез','Вилітають три леза віялом'],['X','air_x','Буревій','Порив удвічі ширший і оглушує 1 с'],['C','air_c','Близнюки','Два смерчі замість одного'],['V','air_v','Шторм','Око урагану має радіус 10 м і б’є на 50% сильніше']],
  matter:[['P','matter_p','Повний розпад','До 8 стаків розпаду замість 5'],['Z','matter_z','Рій осколків','9 осколків замість 5'],['X','matter_x','Колапс','Колодязь розчавлює вдвічі сильніше'],['C','matter_c','Кам’яний сад','Скам’янілі вороги після кінця розбиваються, ранячи сусідів'],['V','matter_v','Горизонт подій','Сингулярність тягне і б’є в радіусі 10 м']],
  sword2:[['P','sword2_p','Кожен другий','Важкий розмах — кожен 2-й удар'],['Z','sword2_z','Торнадо сталі','Вихор триває 2.6 с і тягне ворогів'],['X','sword2_x','Подвійний розлам','Розлам має 2 заряди'],['C','sword2_c','Незламний','Клич дає −50% урону і триває 9 с'],['V','sword2_v','Два велетні','Падають два мечі хрестом']],
  exile:[['P','exile_p','Пекельні ланцюги','Підпал кожного 2-го удару'],['Z','exile_z','Смертельний вир','Вир робить 7 ударів'],['X','exile_x','Ланцюговий ривок','Гарпун має 2 заряди'],['C','exile_c','Пекельна хвиля','Хвиля вдвічі довша і лишає палаючу землю'],['V','exile_v','Безмежний гнів','Гнів триває на 5 с довше']],
  mech:[['P','mech_p','Конвеєр','+1 турель понад ліміт'],['Z','mech_z','Важка турель','Турелі стріляють розривними снарядами'],['X','mech_x','Виводок','Вилітають 3 міни-павуки'],['C','mech_c','Килимове бомбардування','16 ракет замість 8'],['V','mech_v','Колос II','Мех живе на 15 с довше і стріляє частіше']],
  vamp:[['P','vamp_p','Нескінченна спрага','Вампіризм +6% і ліміт лікування вищий'],['Z','vamp_z','Три списи','Вилітають три списи віялом'],['X','vamp_x','Кривавий слід','Кажани лишають криваву калюжу, що ранить'],['C','vamp_c','Ненаситність','Висмоктує 6 ворогів'],['V','vamp_v','Вічна ніч','Володар ночі триває 13 с']],
  wolf:[['P','wolf_p','Альфа','Інстинкт діє вже нижче 70% здоров’я'],['Z','wolf_z','Шматування','Розрив б’є 5 разів'],['X','wolf_x','Подвійний стрибок','Стрибок має 2 заряди'],['C','wolf_c','Зграя','Виття кличе ще 2 вовків'],['V','wolf_v','Довга ніч','Вовча форма триває на 6 с довше']]
});
const AUG_CHG={zeus_c:[3,2],sword2_x:[2,2],exile_x:[2,2],wolf_x:[2,2]};
$('augList').addEventListener('click',()=>{if(P&&AUG_CHG[P.aug]&&!P.chg[AUG_CHG[P.aug][0]]){const [i,n]=AUG_CHG[P.aug];P.chg[i]={n,max:n}}});
Object.assign(AIM,{
  zeus:[{t:'ground',r:3,range:12},{t:'ground',r:()=>2.4*SA(),range:12},{t:'line',len:10,w:2},{t:'self',r:24}],
  earth:[{t:'line',len:11,w:2},{t:'ground',r:()=>hasAug('earth_x')?6:3,range:12},{t:'self',r:()=>6*SA()},{t:'ground',r:()=>5.5*SA(),range:14}],
  air:[{t:'line',len:16,w:2.2},{t:'cone',r:7.5,sp:1.2},{t:'line',len:10,w:3},{t:'self',r:()=>hasAug('air_v')?10:7}],
  matter:[{t:'cone',r:9,sp:1.1},{t:'ground',r:()=>4*SA(),range:12},{t:'ground',r:()=>3*SA(),range:12},{t:'ground',r:()=>(hasAug('matter_v')?10:7)*SA(),range:13}],
  sword2:[{t:'self',r:()=>4.5*SA()},{t:'ground',r:()=>4*SA(),range:9},{t:'self',r:5},{t:'line',len:14,w:5}],
  exile:[{t:'self',r:()=>5*SA()},{t:'line',len:12,w:1.4},{t:'cone',r:()=>(hasAug('exile_c')?16:8)*SA(),sp:.9},{t:'self',r:4.5}],
  mech:[{t:'ground',r:1.2,range:6},{t:'self',r:3},{t:'ground',r:()=>4*SA(),range:12},{t:'self',r:2.5}],
  vamp:[{t:'line',len:18,w:1.4},{t:'line',len:10,w:2},{t:'self',r:9},{t:'self',r:6}],
  wolf:[{t:'cone',r:3.4,sp:1.6},{t:'ground',r:2.5,range:9},{t:'self',r:6},{t:'self',r:3}]
});

/* =====================================================================
   BASIC ATTACKS, PASSIVES AND DAMAGE HOOKS
   ===================================================================== */
const BA2={
  zeus(a,D){P.swing=.2;SFX.orb();let t=mobAt(mw.x,mw.z,2.6);if(!t||Math.hypot(t.x-P.x,t.z-P.z)>11)t=nearest(P.x+a.x*4,P.z+a.z*4,1,7)[0];const hx=P.x+a.x*.6,hz=P.z+a.z*.6,hy=gyP()+1.5;
    if(t&&Math.hypot(t.x-P.x,t.z-P.z)<12){lightning(hx,hy,hz,t.x,gY(t.x,t.z)+1.1,t.z);hurtMob(t,D,{basic:1,col:'#bfe6ff'});sparks(t.x,gY(t.x,t.z)+1.1,t.z,0xbfe6ff,6,5);
      if((P.atkA||1)>1)dmgArea(t.x,t.z,(P.atkA-1)*5,D*.5,{nocrit:1,basic:1})}else{const d=Math.min(a.d,9);lightning(hx,hy,hz,P.x+a.x*d,gY(P.x,P.z)+.3,P.z+a.z*d)}},
  earth(a,D){P.swing=.25;SFX.orb();const m=new THREE.Mesh(dod(.22),rockMat());shoot({mesh:grp(m),x:P.x+a.x*.7,z:P.z+a.z*.7,h:1.3,vx:a.x*17,vz:a.z*17,dmg:D,from:'p',life:.9,r:.45,basic:1,splash:1.4*(P.atkA||1),sc:0xc89050,trail:0x8a6a48,spin:1})},
  air(a,D){P.swing=.15;SFX.swing();const c=new THREE.Mesh(new THREE.TorusGeometry(.45,.06,4,20,Math.PI),bmat(0xd8fcff,.85,true));c.rotation.x=-Math.PI/2;shoot({mesh:grp(c),x:P.x+a.x*.6,z:P.z+a.z*.6,h:1.2,vx:a.x*26,vz:a.z*26,dmg:D,from:'p',life:.55,r:.6,basic:1,trail:0xd8fcff,splash:(P.atkA||1)>1?(P.atkA-1)*5:0})},
  matter(a,D){P.swing=.2;SFX.orb();shoot({mesh:grp(glow(oct(.16),0xe04ab0),new THREE.Mesh(sph(.3,10),bmat(0x40f0e0,.25,true))),x:P.x+a.x*.7,z:P.z+a.z*.7,h:1.3,vx:a.x*18,vz:a.z*18,dmg:D,from:'p',life:.85,r:.45,basic:1,trail:0xe04ab0,spin:1,splash:(P.atkA||1)>1?(P.atkA-1)*5:0})},
  sword2(a,D){P.hc=(P.hc||0)+1;const n=hasAug('sword2_p')?2:3;if(P.lv[0]>0&&P.hc%n===0){const L=P.lv[0];P.swing=.45;P.castT=.3;meleeSwing(P.c.mr+1,P.c.ma+.6,D*[1.6,1.8,2,2.2][L-1],0xffc060,1);const x=P.x+a.x*2.5,z=P.z+a.z*2.5;
      timers.push({t:.12,fn:()=>{shockwave(x,z,3.5,0xffc060,.45);dustPuff(x,z,10,0x7a6a50,1.2);shake(.25);dmgArea(x,z,3.5*SA(),D*.6,{stun:.6,nocrit:1})}})}
    else{P.swing=.45;meleeSwing(P.c.mr,P.c.ma,D,0xffe0a0)}},
  exile(a,D){P.alt=!P.alt;P.lc=(P.lc||0)+1;const fire=P.lv[0]>0&&P.lc%(hasAug('exile_p')?2:4)===0,rage=P.buff.rage>0;P.swing=.22;
    meleeSwing(P.c.mr,rage?TAU:P.c.ma,D,fire||rage?0xff7a20:0xffd0a0);chainLash(a,fire||rage);
    if(fire){const L=P.lv[0];mobs.forEach(m=>{if(!targetable(m))return;const dx=m.x-P.x,dz=m.z-P.z,d=Math.hypot(dx,dz);if(d<P.c.mr+m.r&&(rage||Math.acos(clamp((dx*a.x+dz*a.z)/(d||1),-1,1))<.9)){m.burn={dps:D*[.2,.25,.3,.35][L-1],t:3,acc:0,col:'#ff8040'};if(!m.def.boss&&!m.def.mini&&d>1.5){m.x-=dx/d*1.6;m.z-=dz/d*1.6}}});flameBurst(P.x+a.x*2,P.z+a.z*2,1.6)}},
  mech(a,D){P.swing=.1;SFX.shoot();shoot({mesh:grp(metal(cyl(.04,.04,.25,6),0xd8a040)),x:P.x+a.x*.7,z:P.z+a.z*.7,h:1.25,vx:a.x*32+rnd(-1,1),vz:a.z*32+rnd(-1,1),dmg:D,from:'p',life:.55,r:.3,basic:1,pierceN:1,pierceK:.6,trail:0xffc060,splash:(P.atkA||1)>1?(P.atkA-1)*4:0});sparks(P.x+a.x*.9,gyP()+1.25,P.z+a.z*.9,0xffd080,3,4)},
  vamp(a,D){P.swing=.2;meleeSwing(P.c.mr,P.c.ma,D,0xff3040,0)},
  wolf(a,D){if(P.form){P.swing=.22;P.alt=!P.alt;meleeSwing(3.4,2.6,D,0xffd080,0);mobs.forEach(m=>{if(targetable(m)&&Math.hypot(m.x-P.x,m.z-P.z)<3.4+m.r)m.burn={dps:D*.18,t:3,acc:0,col:'#ff4040'}});return}P.swing=.24;meleeSwing(P.c.mr,P.c.ma,D,0xffe0b0,0)}
};
{const _ba=basicAttack;basicAttack=function(){const f=BA2[P.cls];if(!f)return _ba();const inst=P.cls==='wolf'&&P.lv[0]>0&&P.hp<P.maxHp*(hasAug('wolf_p')?.7:.5)?[.2,.3,.4,.5][P.lv[0]-1]:0;
  P.atkCd=P.baseCd/(P.asMul+(P.buff.frenzy>0?P.bv.frenzyA:0)+(P.buff.rage>0?.3:0)+inst+(P.form?.25:0));f(aimDir(),P.dmg)}}
function chainLash(a,hot){const b=new THREE.Group();const bl=new THREE.Mesh(sculptBox(.16,.7,.03,(v,hx,hy)=>{v.y+=hy;v.x+=Math.pow(v.y/(2*hy),2)*.2}),mat(0x9aa0a8,0,.3,.85));bl.rotation.x=Math.PI/2;b.add(bl);if(hot)b.add(at(glow(box(.03,.03,.6),0xff7a20),0,0,.3));
  const R=P.c.mr*(P.atkA||1),ang=Math.atan2(a.x,a.z)+(P.alt?.5:-.5),sx=P.x,sz=P.z;addFx(b,.22,(e,k)=>{const r=Math.sin(k*Math.PI)*R,an=ang-(P.alt?1:-1)*k*1;const x=sx+Math.sin(an)*r,z=sz+Math.cos(an)*r;b.position.set(x,gY(x,z)+1.2,z);b.rotation.y=an;
    if(Math.random()<.9)emit(x,gY(x,z)+1.2,z,{col:hot?0xff7a20:0xd0d0d8,spd:.2,life:.2,size:.25})})}
const PAS2={
  earth(dt,mv,L){if(P.shield2>0)return;P.stT=(P.stT||0)+dt;if(P.stT>=[10,9,8,7][L-1]-(hasAug('earth_p')?3:0)){P.stT=0;P.shield2=P.maxHp*[.08,.12,.16,.2][L-1]*(hasAug('earth_p')?2:1);stoneShell(true);addText(P.x,2.8,P.z,'Кам’яна шкіра','#e0b080',1)}},
  air(dt,mv,L){if(mv&&Math.random()<dt*6)emit(P.x,gY(P.x,P.z)+.4,P.z,{col:0xd8fcff,spd:1,up:.6,life:.4,size:.3})},
  wolf(dt,mv,L){if(P.hp<P.maxHp*(hasAug('wolf_p')?.7:.5)){P.hp=Math.min(P.maxHp,P.hp+P.maxHp*.01*dt);if(Math.random()<dt*4)emit(P.x,gY(P.x,P.z)+1.6,P.z,{col:0xffc030,spd:.5,up:1,life:.4,size:.3})}}
};
{const _ps=passives;passives=function(dt,mv){_ps(dt,mv);const f=PAS2[P.cls];if(f&&P.lv[0]>0)f(dt,mv,P.lv[0])}}
function stoneShell(on){const u=P.mesh.userData;if(on&&!u.shell){const s=new THREE.Group();for(let i=0;i<10;i++){const a=i/10*TAU,m=new THREE.Mesh(dod(.22),rockMat());m.position.set(Math.cos(a)*.55,.5+(i%3)*.45,Math.sin(a)*.55);s.add(m)}P.mesh.add(s);u.shell=s}
  if(!on&&u.shell){const p=u.shell;P.mesh.remove(p);u.shell=null;emit(P.x,gY(P.x,P.z)+1,P.z,{n:20,col:0x8a6a48,spd:4,up:2,life:.5,size:.4,grav:9})}}
/* hero damage modifiers: decay stacks, rage, wolf form, war cry, vampire thirst, static field */
{const _hm=hurtMob;hurtMob=function(m,d,o={}){if(!P||!m||m.dead)return _hm(m,d,o);
  if(P.cls==='matter'&&m.dk&&m.dk.t>0)d*=1+m.dk.n*[.03,.04,.05,.06][Math.max(0,P.lv[0]-1)];
  if(!o.ally){if(P.buff.rage>0)d*=1.5;if(P.form)d*=1.4;if(P.buff.cry>0)d*=1.2}
  const r=_hm(m,d,o);if(!r)return r;
  if(P.cls==='matter'&&P.lv[0]>0&&!o.dot&&!o.ally){const mx=hasAug('matter_p')?8:5;m.dk=m.dk&&m.dk.t>0?m.dk:{n:0,t:0};m.dk.n=Math.min(mx,m.dk.n+1);m.dk.t=5;if(Math.random()<.4)emit(m.x,gY(m.x,m.z)+1.5,m.z,{col:0xe04ab0,spd:.6,up:1,life:.4,size:.25})}
  if(!o.ally&&!o.dot){let v=0;if(P.cls==='vamp'&&P.lv[0]>0)v+=[.08,.11,.14,.18][P.lv[0]-1]*(P.hp<P.maxHp*.4?2:1)+(hasAug('vamp_p')?.06:0);if(P.buff.night>0)v*=2;if(P.buff.rage>0)v+=.12;if(P.form)v+=.1;
    if(v){const h=r*v;P.hp=Math.min(P.maxHp,P.hp+h);if(Math.random()<.3)emit(m.x,gY(m.x,m.z)+1,m.z,{n:3,col:0xc01020,spd:0,dx:(P.x-m.x)*2,dz:(P.z-m.z)*2,life:.4,size:.25,drag:1})}}
  return r}}
{const _h=hurtPlayer;hurtPlayer=function(d,o={}){if(!P||P.dead||P.inv>0)return _h(d,o);
  if(P.cls==='air'&&P.lv[0]>0&&Math.random()<[.05,.08,.11,.14][P.lv[0]-1]+(hasAug('air_p')?.07:0)){addText(P.x,2.4,P.z,'Ухилилась','#d8fcff',.9);emit(P.x,gY(P.x,P.z)+1,P.z,{n:8,col:0xd8fcff,spd:2,life:.3,size:.3});return}
  if(P.buff.cry>0)d*=1-(hasAug('sword2_c')?.5:.3);if(P.form)d*=.75;if(P.buff.rage>0){o=Object.assign({},o,{slow:0,root:0})}
  if(P.shield2>0&&d>0){const ab=Math.min(P.shield2,d);P.shield2-=ab;d-=ab;emit(P.x,gY(P.x,P.z)+1,P.z,{n:4,col:0xc89050,spd:2,life:.3,size:.3});if(P.shield2<=0)stoneShell(false);if(d<=0&&!o.pct)return}
  return _h(d,o)}}
{const _us=useSkill;useSkill=function(i){const before=P&&P.cds[i+1],ch=P&&P.chg[i+1]?P.chg[i+1].n:null;_us(i);if(!P)return;const cast=(P.chg[i+1]?P.chg[i+1].n!==ch:P.cds[i+1]!==before&&P.cds[i+1]>0);
  if(cast&&P.cls==='zeus'&&P.lv[0]>0){const L=P.lv[0],R=hasAug('zeus_p')?13:9,pc=[.03,.04,.05,.06][L-1]+(hasAug('zeus_p')?.03:0);mobs.slice().forEach(m=>{if(!targetable(m)||Math.hypot(m.x-P.x,m.z-P.z)>R)return;const dd=m.hp*pc*(m.def.boss?.2:1);hurtMob(m,dd/P.dmgMul,{nocrit:1,dot:1,col:'#9fd8ff'});
    if(Math.random()<.5)lightning(P.x,gyP()+1.6,P.z,m.x,gY(m.x,m.z)+1.2,m.z)});ringFx(P.x,P.z,R,0x80c8ff,.4)}}}

/* =====================================================================
   SKILLS
   ===================================================================== */
function chainBolt(x0,y0,z0,first,n,D,falloff){const hit=new Set();let cur=first,px=x0,py=y0,pz=z0;for(let i=0;i<=n&&cur;i++){const c=cur,ii=i,fx=px,fy=py,fz=pz;hit.add(c);
    timers.push({t:i*.07,fn:()=>{if(c.dead)return;lightning(fx,fy,fz,c.x,gY(c.x,c.z)+1.2,c.z);hurtMob(c,D*Math.pow(falloff,ii),{nocrit:0,col:'#bfe6ff'});sparks(c.x,gY(c.x,c.z)+1.2,c.z,0xbfe6ff,10,6)}});
    px=c.x;py=gY(c.x,c.z)+1.2;pz=c.z;cur=mobs.filter(m=>targetable(m)&&!hit.has(m)&&Math.hypot(m.x-c.x,m.z-c.z)<7.5).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[0]}}
function rockSpike(x,z,s=1){const m=new THREE.Mesh(cone(.45*s,2.2*s,6),rockMat()),b=gY(x,z);m.rotation.set(rnd(-.2,.2),rnd(0,3),rnd(-.2,.2));addFx(m,1.1,(e,k)=>{const up=k<.12?k/.12:k>.7?1-(k-.7)/.3:1;m.position.set(x,b-1.2*s+1.3*s*up,z)});dustPuff(x,z,4,0x7a5a3a,.9)}
function tornadoMesh(s=1){const g=new THREE.Group();for(let i=0;i<6;i++){const r=new THREE.Mesh(new THREE.TorusGeometry((.35+i*.28)*s,.06*s,4,24,4.6),bmat(0xd8fcff,.55-i*.05,true));r.rotation.x=Math.PI/2;r.position.y=i*.55*s;g.add(r)}return g}
function stoneTint(m,T){if(m.stoneG)return;const g=new THREE.Mesh(dod(1),new THREE.MeshStandardMaterial({color:0x8a8478,roughness:1,flatShading:true,transparent:true,opacity:.85}));const s=m.r*1.5;g.scale.set(s,s*1.6,s);g.position.y=s*.9/m.mesh.scale.x;g.scale.multiplyScalar(1/m.mesh.scale.x);m.mesh.add(g);m.stoneG=g;
  timers.push({t:T,fn:()=>{if(m.mesh)m.mesh.remove(g);m.stoneG=null;if(!m.dead){burst(m.x,m.z,10,0x8a8478,.6);if(hasAug('matter_c'))dmgArea(m.x,m.z,2.5,P.dmg*1.2,{nocrit:1})}}})}
function mobsAround(x,z,r){return mobs.filter(m=>targetable(m)&&Math.hypot(m.x-x,m.z-z)<r+m.r)}
Object.assign(SK,{
  zeus:[
    (L,a,D)=>{const t=mobAt(mw.x,mw.z,3.5)||nearest(P.x,P.z,1,12)[0];if(!t){lightning(P.x,gyP()+1.5,P.z,P.x+a.x*8,gY(P.x,P.z)+.3,P.z+a.z*8);return}const z=hasAug('zeus_z');chainBolt(P.x,gyP()+1.6,P.z,t,[3,4,5,7][L-1]+(z?4:0),D*[1.6,1.9,2.2,2.5][L-1],z?1:.9);SFX.big()},
    (L,a,D)=>{const t=lead2(a,12),R=2.4*SA();teleFxP(t.x,t.z,R,.3,0x80c8ff);timers.push({t:.3,fn:()=>{skyBolt(t.x,t.z);shockwave(t.x,t.z,R,0xbfe6ff,.35);shake(.2);SFX.big();dmgArea(t.x,t.z,R,D*[2.4,3,3.6,4.2][L-1],{stun:.6,nocrit:1,col:'#bfe6ff'});
      if(hasAug('zeus_x')){const cl=grp(...[0,1,2,3].map(i=>new THREE.Mesh(sph(1.2,10),bmat(0x3a4a6a,.7,false)))) ;cl.children.forEach((c,i)=>c.position.set(Math.cos(i*1.6)*1.3,0,Math.sin(i*1.6)*1.3));let tk=0;addFx(cl,3,(e,k)=>{cl.position.set(t.x,gY(t.x,t.z)+7,t.z);tk-=1/60;if(tk<=0){tk=.35;const v=mobsAround(t.x,t.z,3.5);const m=v[Math.floor(Math.random()*v.length)];if(m){lightning(t.x,gY(t.x,t.z)+6.5,t.z,m.x,gY(m.x,m.z)+1,m.z);hurtMob(m,D*.6,{nocrit:1,col:'#bfe6ff'})}}})}}})},
    (L,a,D)=>{const t=lead2(a,10),sx=P.x,sz=P.z,dx=t.x-sx,dz=t.z-sz,d=Math.hypot(dx,dz)||1;lightning(sx,gyP()+1.2,sz,t.x,gY(t.x,t.z)+1.2,t.z);lightning(sx,gyP()+.6,sz,t.x,gY(t.x,t.z)+.6,t.z);
      emit(sx,gyP()+1,sz,{n:20,col:0xbfe6ff,spd:3,up:1,life:.4,size:.4});P.x=t.x;P.z=t.z;P.inv=Math.max(P.inv,.25);P.buff.spd=2;hitLine(sx,sz,dx/d,dz/d,d,2,D*[1.2,1.5,1.8,2.2][L-1],{nocrit:1,col:'#bfe6ff',stun:.3});flash(t.x,t.z,0x80c8ff,2);SFX.big()},
    (L,a,D)=>{const wave=()=>{const v=mobsAround(P.x,P.z,24);banner('Гнів Олімпу!','');v.forEach((m,i)=>timers.push({t:i*.035,fn:()=>{if(m.dead)return;skyBolt(m.x,m.z);hurtMob(m,D*[3,4,5][L-1],{nocrit:1,big:1,col:'#bfe6ff'})}}));shake(.5);SFX.boss()};
      P.castT=1;wave();if(hasAug('zeus_v'))timers.push({t:1.5,fn:wave});for(let i=0;i<16;i++)timers.push({t:.8+i*.25,fn:()=>{if(!P||P.dead)return;const v=mobsAround(P.x,P.z,12),m=v[Math.floor(Math.random()*v.length)];if(m){skyBolt(m.x,m.z);hurtMob(m,D*.8,{nocrit:1,col:'#bfe6ff'})}else{const x=P.x+rnd(-8,8),z=P.z+rnd(-8,8);skyBolt(x,z)}}})}
  ],
  earth:[
    (L,a,D)=>{const rows=hasAug('earth_z')?[-.35,0,.35]:[0];rows.forEach(off=>{const an=Math.atan2(a.x,a.z)+off,ux=Math.sin(an),uz=Math.cos(an);for(let i=1;i<=7;i++){const x=P.x+ux*i*1.6,z=P.z+uz*i*1.6;timers.push({t:i*.06,fn:()=>{rockSpike(x,z,1+i*.05);
      mobsAround(x,z,1.2).forEach(m=>{if(m.sp1===P.skN)return;m.sp1=P.skN;hurtMob(m,D*[1.6,2,2.4,2.8][L-1],{stun:.5,nocrit:1,col:'#e0b080'});if(!m.def.boss&&!m.def.mini){m.y=1.2;timers.push({t:.3,fn:()=>{m.y=0}})}})}})}});P.skN=(P.skN||0)+1;SFX.big();shake(.2)},
    (L,a,D)=>{const t=lead2(a,12),len=hasAug('earth_x')?12:6,T=[5,6,7,8][L-1]+(hasAug('earth_x')?4:0),px=-a.z,pz=a.x,obs=[];for(let k=-len/2;k<=len/2;k+=1){const x=clamp(t.x+px*k,-A.w/2+.5,A.w/2-.5),z=clamp(t.z+pz*k,-A.d/2+.5,A.d/2-.5);
      const m=new THREE.Mesh(cone(.6,2.6,6),rockMat()),b=gY(x,z);m.rotation.y=rnd(0,3);scene.add(m);const ob={x,z,r:.65};A.obst.push(ob);obs.push(ob);addFx(m,T,(e,k2)=>{const up=Math.min(1,e.t*6)*(k2>.92?(1-k2)/.08:1);m.position.set(x,b-1.3+1.3*up,z)});
      mobsAround(x,z,1).forEach(m=>{hurtMob(m,D*[1.2,1.4,1.6,1.8][L-1],{kb:3,kx:x-pz*2*Math.sign(a.d),kz:z+px*2,nocrit:1})})}dustPuff(t.x,t.z,16,0x7a5a3a,1.4);shake(.25);SFX.big();timers.push({t:T,fn:()=>{if(A)A.obst=A.obst.filter(o=>!obs.includes(o))}})},
    (L,a,D)=>{const n=hasAug('earth_c')?5:3,R=6*SA();for(let i=0;i<n;i++)timers.push({t:i*.45,fn:()=>{if(!P||P.dead)return;shockwave(P.x,P.z,R,0xc89050,.45);ringFx(P.x,P.z,R,0x8a6a48,.4);dustPuff(P.x,P.z,18,0x7a5a3a,1.6);shake(.3);
      for(let k=0;k<6;k++){const an=k/6*TAU+i;rockSpike(P.x+Math.cos(an)*R*.6,P.z+Math.sin(an)*R*.6,.6)}dmgArea(P.x,P.z,R,D*[.8,1,1.2,1.4][L-1],{slow:1.5,nocrit:1,stun:hasAug('earth_c')?.5:0,col:'#e0b080'})}});SFX.big()},
    (L,a,D)=>{const t=lead2(a,14),n=hasAug('earth_v')?3:1;P.castT=.8;for(let j=0;j<n;j++){const x=clamp(t.x+(j?rnd(-5,5):0),-A.w/2+2,A.w/2-2),z=clamp(t.z+(j?rnd(-4,4):0),-A.d/2+2,A.d/2-2),R=5.5*SA(),T=.9+j*.35;teleFxP(x,z,R,T,0xc89050);
      const rk=new THREE.Mesh(dod(2.4),rockMat());addFx(rk,T,(e,k)=>{rk.position.set(x,gY(x,z)+(1-k)*26+1.5,z);rk.rotation.x+=.05;rk.rotation.z+=.03});
      timers.push({t:T,fn:()=>{shockwave(x,z,R,0xc89050,.6);flash(x,z,0xffa040,3);dustPuff(x,z,40,0x7a5a3a,2.2);shake(.8);SFX.big();dmgArea(x,z,R,D*[5,6.5,8][L-1],{stun:1.5,big:1,nocrit:1,col:'#e0b080'});
        const crater=new THREE.Mesh(dod(2.2),rockMat());crater.position.set(x,gY(x,z)-.6,z);addFx(crater,4,(e,k)=>{crater.position.y=gY(x,z)-.6-k*1.6});
        for(let i=0;i<8;i++){const an=i/8*TAU;shoot({mesh:grp(new THREE.Mesh(dod(.35),rockMat())),x,z,h:1,vx:Math.sin(an)*16,vz:Math.cos(an)*16,dmg:D*1.2,from:'p',life:.6,r:.55,pierce:1,spin:1,trail:0x8a6a48})}}})}}
  ],
  air:[
    (L,a,D)=>{const fan=hasAug('air_z')?[-.3,0,.3]:[0];fan.forEach(o=>{const an=Math.atan2(a.x,a.z)+o,ux=Math.sin(an),uz=Math.cos(an);const c=new THREE.Mesh(new THREE.TorusGeometry(1.2,.12,4,24,Math.PI),bmat(0xd8fcff,.85,true));c.rotation.x=-Math.PI/2;
      shoot({mesh:grp(c,at(new THREE.Mesh(new THREE.TorusGeometry(1,.05,4,24,Math.PI),bmat(0xffffff,.9,true)),0,0,0,-Math.PI/2)),x:P.x+ux,z:P.z+uz,h:1.1,vx:ux*24,vz:uz*24,dmg:D*[1.8,2.2,2.6,3][L-1],from:'p',life:.7,r:1.3,pierce:1,big:1,trail:0xd8fcff})});SFX.swing()},
    (L,a,D)=>{const w=hasAug('air_x')?2.2:1.2;coneTeleP(P.x,P.z,Math.atan2(-a.z,a.x),w,7.5,.12,0xd8fcff);for(let i=0;i<40;i++){const an=Math.atan2(a.x,a.z)+rnd(-w/2,w/2),sp=rnd(10,18);emit(P.x,gyP()+rnd(.4,1.6),P.z,{col:0xd8fcff,spd:0,dx:Math.sin(an)*sp,dz:Math.cos(an)*sp,life:.45,size:.4,drag:.96})}
      hitCone(P.x,P.z,a.x,a.z,7.5,w,D*[1,1.2,1.4,1.6][L-1],{kb:6,kx:P.x,kz:P.z,nocrit:1,stun:hasAug('air_x')?1:.2,col:'#d8fcff'});SFX.swing()},
    (L,a,D)=>{const t=lead2(a,10);const mk=(off)=>{const tw=tornadoMesh(1);let x=P.x,z=P.z,tk=0;const tx=t.x+off*-a.z*3,tz=t.z+off*a.x*3;addFx(tw,4,(e,k)=>{const sp=6/60;const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz);if(d>.2){x+=dx/d*Math.min(sp,d);z+=dz/d*Math.min(sp,d)}tw.position.set(x,gY(x,z),z);tw.rotation.y+=.3;
      pullMobs(x,z,4.5,7,1/60);tk-=1/60;if(tk<=0){tk=.25;dmgArea(x,z,2.2,D*[.4,.5,.6,.7][L-1],{nocrit:1,col:'#d8fcff'})}emit(x+rnd(-1,1),gY(x,z)+rnd(0,3),z+rnd(-1,1),{col:0xc8e8f0,spd:2,up:1,life:.4,size:.4})})};mk(0);if(hasAug('air_c'))mk(1);SFX.big()},
    (L,a,D)=>{endCh();const R=hasAug('air_v')?10:7;P.ch={type:'eye',t:0,dur:[6,7,8][L-1],tick:0,L,D,R,mesh:tornadoMesh(2.2)};P.ch.mesh.children.forEach(r=>r.material.opacity*=.5);scene.add(P.ch.mesh);P.buff.spd=P.ch.dur;SFX.boss();addText(P.x,3,P.z,'Око урагану','#d8fcff',1.2)}
  ],
  matter:[
    (L,a,D)=>{const n=hasAug('matter_z')?9:5;for(let i=0;i<n;i++){const an=Math.atan2(a.x,a.z)+(i-(n-1)/2)*.16;shoot({mesh:grp(glow(new THREE.TetrahedronGeometry(.22),i%2?0xe04ab0:0x40f0e0)),x:P.x,z:P.z,h:1.3,vx:Math.sin(an)*20,vz:Math.cos(an)*20,dmg:D*[1,1.2,1.4,1.6][L-1],from:'p',life:.5,r:.5,pierce:1,ret:1,spin:1,trail:i%2?0xe04ab0:0x40f0e0})}SFX.orb()},
    (L,a,D)=>{const t=lead2(a,12),R=4*SA(),g=new THREE.Group();const d1=new THREE.Mesh(new THREE.RingGeometry(.4,R,48,1,0,5),bmat(0xe04ab0,.35,true)),d2=new THREE.Mesh(new THREE.CircleGeometry(.8,24),bmat(0x100010,.95));[d1,d2].forEach(q=>{q.rotation.x=-Math.PI/2;g.add(q)});
      addFx(g,2.5,(e,k)=>{g.position.set(t.x,gY(t.x,t.z)+.15,t.z);d1.rotation.z+=.15;pullMobs(t.x,t.z,R+1.5,7,1/60);if(Math.random()<.8){const an=rnd(0,TAU),r=rnd(1,R);emit(t.x+Math.cos(an)*r,gY(t.x,t.z)+.3,t.z+Math.sin(an)*r,{col:0xe04ab0,spd:0,dx:-Math.cos(an)*r*2,dz:-Math.sin(an)*r*2,life:.4,size:.35})}});
      timers.push({t:2.5,fn:()=>{shockwave(t.x,t.z,R,0xe04ab0,.5);flash(t.x,t.z,0xe04ab0,3);shake(.35);SFX.big();dmgArea(t.x,t.z,R+.5,D*[2,2.5,3,3.5][L-1]*(hasAug('matter_x')?2:1),{nocrit:1,big:1,col:'#ff80e0'})}})},
    (L,a,D)=>{const t=lead2(a,12),R=3*SA(),T=[1.4,1.7,2,2.3][L-1];ringFx(t.x,t.z,R,0xc8c0b0,.5);emit(t.x,gY(t.x,t.z)+.5,t.z,{n:40,col:0xb8b0a0,col2:0x40f0e0,spd:4,up:2,life:.6,size:.5});
      mobsAround(t.x,t.z,R).forEach(m=>{hurtMob(m,D*[1.2,1.5,1.8,2][L-1],{stun:T,nocrit:1,col:'#d8d0c0'});if(!m.def.boss)stoneTint(m,m.def.mini?T*.5:T)});SFX.skill()},
    (L,a,D)=>{const t=lead2(a,13),R=(hasAug('matter_v')?10:7)*SA(),g=new THREE.Group(),core=new THREE.Mesh(sph(1.2,20),new THREE.MeshBasicMaterial({color:0x000000})),halo=new THREE.Mesh(new THREE.TorusGeometry(1.8,.25,8,40),bmat(0xe04ab0,.8,true)),disk=new THREE.Mesh(new THREE.RingGeometry(1.4,4,48),bmat(0x40f0e0,.35,true));
      halo.rotation.x=Math.PI/2;disk.rotation.x=-Math.PI/2+.3;g.add(core,halo,disk);let tk=0;P.castT=1;
      addFx(g,4,(e,k)=>{g.position.set(t.x,gY(t.x,t.z)+2.4,t.z);halo.rotation.z+=.2;disk.rotation.z-=.1;g.scale.setScalar(.4+Math.min(1,e.t*2)*.6);pullMobs(t.x,t.z,R,12,1/60,1);tk-=1/60;if(tk<=0){tk=.25;dmgArea(t.x,t.z,R*.6,D*[.6,.8,1][L-1],{nocrit:1,col:'#ff80e0'})}
        for(let i=0;i<3;i++){const an=rnd(0,TAU),r=rnd(2,R);emit(t.x+Math.cos(an)*r,gY(t.x,t.z)+rnd(.3,3),t.z+Math.sin(an)*r,{col:pick([0xe04ab0,0x40f0e0]),spd:0,dx:-Math.cos(an)*r*2.2,dz:-Math.sin(an)*r*2.2,vy:1,life:.45,size:.35})}});
      timers.push({t:4,fn:()=>{shockwave(t.x,t.z,R,0xe04ab0,.7);flash(t.x,t.z,0xffffff,5);shake(.8);SFX.big();dmgArea(t.x,t.z,R,D*[3,4,5][L-1],{nocrit:1,big:1,col:'#ff80e0'})}});SFX.boss()}
  ],
  sword2:[
    (L,a,D)=>{endCh();const dur=hasAug('sword2_z')?2.6:1.6;P.ch={type:'spin2',t:0,dur,tick:0,L,D};P.spin=P.spinMax=dur;SFX.swing()},
    (L,a,D)=>{const t=lead2(a,9);P.ch={type:'leap2',t:0,dur:.55,sx:P.x,sz:P.z,tx:t.x,tz:t.z,L,D,ux:a.x,uz:a.z,lock:1};P.inv=Math.max(P.inv,.6);dustPuff(P.x,P.z,8)},
    (L,a,D)=>{const T=hasAug('sword2_c')?9:6;P.buff.cry=T;P.castT=.8;SFX.roar();shockwave(P.x,P.z,5,0xffc060,.5);ringFx(P.x,P.z,5,0xffc060,.6);dmgArea(P.x,P.z,5,D*.3,{stun:.6,nocrit:1});addText(P.x,3,P.z,'Бойовий клич!','#ffd080',1.3)},
    (L,a,D)=>{endCh();P.ch={type:'giant',t:0,L,D,ux:a.x,uz:a.z,lock:1,x:P.x,z:P.z};P.castT=1;SFX.boss()}
  ],
  exile:[
    (L,a,D)=>{const n=hasAug('exile_z')?7:4,R=5*SA();P.spin=P.spinMax=n*.3;for(let i=0;i<n;i++)timers.push({t:i*.3,fn:()=>{if(!P||P.dead)return;ringFx(P.x,P.z,R,0xff7a20,.35);for(let k=0;k<2;k++)chainLash({x:Math.sin(i*2+k*Math.PI),z:Math.cos(i*2+k*Math.PI),d:5},P.buff.rage>0);
      for(let q=0;q<16;q++){const an=q/16*TAU;emit(P.x+Math.cos(an)*R*.8,gyP()+1.1,P.z+Math.sin(an)*R*.8,{col:0xffa040,spd:0,dx:-Math.sin(an)*6,dz:Math.cos(an)*6,life:.25,size:.35})}dmgArea(P.x,P.z,R,D*[.9,1.1,1.3,1.5][L-1],{nocrit:1,col:'#ffb080'});SFX.swing()}})},
    (L,a,D)=>{const len=12,ux=a.x,uz=a.z,sx=P.x,sz=P.z;let tgt=null,best=99;mobs.forEach(m=>{if(!targetable(m))return;if(inRect(m.x,m.z,sx,sz,ux,uz,len,1.4+m.r)){const d=(m.x-sx)*ux+(m.z-sz)*uz;if(d<best){best=d;tgt=m}}});
      const b=new THREE.Mesh(sculptBox(.16,.7,.03,(v,hx,hy)=>{v.y+=hy}),mat(0x9aa0a8,0,.3,.85));b.rotation.x=Math.PI/2;const w=grp(b);w.rotation.y=Math.atan2(ux,uz);const dist=tgt?best:len;
      addFx(w,.2,(e,k)=>{const d=k*dist;w.position.set(sx+ux*d,gY(sx,sz)+1.2,sz+uz*d);emit(sx+ux*d,gY(sx,sz)+1.2,sz+uz*d,{col:0xd0d0d8,spd:0,life:.3,size:.2})});
      if(tgt)timers.push({t:.2,fn:()=>{if(tgt.dead)return;const dd=Math.max(0,dist-1.2);P.dash={roll:0,T:.2,vx:ux*dd/.2,vz:uz*dd/.2,t:.2,dmg:0,hit:new Set()};P.inv=Math.max(P.inv,.3);timers.push({t:.2,fn:()=>{hurtMob(tgt,D*[1.6,2,2.3,2.6][L-1],{nocrit:1,stun:.5,col:'#ffb080'});flameBurst(tgt.x,tgt.z,1.4);shake(.2);SFX.hit()}})}})},
    (L,a,D)=>{const len=(hasAug('exile_c')?16:8)*SA(),an=Math.atan2(-a.z,a.x);P.castT=.4;coneTeleP(P.x,P.z,an,.9,len,.15,0xff7a20);for(let i=1;i<=6;i++){const x=P.x+a.x*len*i/6,z=P.z+a.z*len*i/6;timers.push({t:i*.05,fn:()=>{flameBurst(x,z,1+i*.25);if(hasAug('exile_c'))fireZone(x,z,1.4,3,D*.25)}})}
      hitCone(P.x,P.z,a.x,a.z,len,.9,D*[1.4,1.7,2,2.3][L-1],{nocrit:1,burn:{dps:D*.25,t:3,col:'#ff8040'},col:'#ffb080'});shake(.3);SFX.big()},
    (L,a,D)=>{P.buff.rage=[8,9,10][L-1]+(hasAug('exile_v')?5:0);P.castT=1;SFX.roar();shockwave(P.x,P.z,6,0xff4010,.6);flash(P.x,P.z,0xff4010,4);shake(.5);banner('Гнів вигнанця!','');const r=new THREE.Mesh(new THREE.RingGeometry(.8,1.05,32),bmat(0xff4010,.7,true));r.rotation.x=-Math.PI/2;r.position.y=.08;P.mesh.add(r);timers.push({t:P.buff.rage,fn:()=>{if(P)P.mesh.remove(r)}})}
  ],
  mech:[
    (L,a,D)=>{const t=lead2(a,6),lim=([2,2,3,3][P.lv[0]-1]||2)+(hasAug('mech_p')?1:0),mine=allies.filter(q=>q.kind==='turret'&&!q.dead);if(mine.length>=lim)killAlly(mine[0]);const ml=1+(P.lv[0]?[.15,.3,.45,.6][P.lv[0]-1]:0);
      const m=buildTurret();const tu=spawnAlly('turret',t.x,t.z,{mesh:m,maxHp:(260+60*L)*stageMul()*ml,dmg:D*[.4,.45,.5,.55][L-1]*ml,acd:.3,rng:12,sight:13,r:.6,spd:0,life:20,
        atkFn:(q,tg,ux,uz,dmg)=>{const ex=hasAug('mech_z');shoot({mesh:grp(glow(sph(ex?.14:.08,6),0xffc060)),x:q.x+ux*.6,z:q.z+uz*.6,h:1,vx:ux*34,vz:uz*34,dmg,from:'p',ally:1,life:.5,r:.35,trail:0xffc060,splash:ex?1.6:0,sc:0xffa040});sparks(q.x+ux*.8,gY(q.x,q.z)+1,q.z+uz*.8,0xffd080,3,4);if(Math.random()<.4)SFX.shoot()},
        upd:(q,dt)=>{const h=q.mesh.userData.head;if(q.tgt)h.rotation.y=Math.atan2(q.tgt.x-q.x,q.tgt.z-q.z);else h.rotation.y+=dt;q.mesh.rotation.y=0}});
      dustPuff(t.x,t.z,8,0x6a6a6a);SFX.skill()},
    (L,a,D)=>{const n=hasAug('mech_x')?3:1;for(let j=0;j<n;j++){const sp=bug({key:'mspd',kind:'spider',col:0x6a6e76,mat:HS(0x6a6e76,{r:.3,m:.85}),eye:0xff3020,s:.55});let x=P.x+rnd(-.5,.5),z=P.z+rnd(-.5,.5),t=0,tg=null;
      addFx(sp,4,(e,k)=>{t+=1/60;if(!tg||tg.dead)tg=nearest(x,z,1,16)[0];if(tg){const dx=tg.x-x,dz=tg.z-z,d=Math.hypot(dx,dz);x+=dx/d*11/60;z+=dz/d*11/60;sp.rotation.y=Math.atan2(dx,dz);sp.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*30+i)*.6);
        if(d<tg.r+.6&&!sp.boom){sp.boom=1;e.t=e.life}}sp.position.set(x,gY(x,z),z);if(e.t>=e.life-1/60||sp.boom){if(!sp.done){sp.done=1;flameBurst(x,z,3);shockwave(x,z,3,0xffa040,.4);shake(.2);SFX.big();dmgArea(x,z,3*SA(),D*[2,2.4,2.8,3.2][L-1],{nocrit:1,big:1})}}})}},
    (L,a,D)=>{const t=lead2(a,12),n=hasAug('mech_c')?16:8,R=4*SA();for(let i=0;i<n;i++){const x=clamp(t.x+rnd(-R,R),-A.w/2+1,A.w/2-1),z=clamp(t.z+rnd(-R,R),-A.d/2+1,A.d/2-1),T=.6+i*.08;teleFxP(x,z,1.8,T,0xffa040);
      const rk=grp(metal(cyl(.08,.08,.6,6),0x8a8e96),glow(cone(.08,.2,6),0xff3020,0,.4,0));rk.rotation.x=Math.PI;addFx(rk,T,(e,k)=>{rk.position.set(x,gY(x,z)+(1-k)*20,z);emit(x,gY(x,z)+(1-k)*20+.4,z,{col:0xffa040,spd:.2,life:.3,size:.4})});
      timers.push({t:T,fn:()=>{flameBurst(x,z,1.8);dmgArea(x,z,1.8,D*[.8,.9,1,1.2][L-1],{nocrit:1});if(i%3===0)shake(.15)}})}SFX.shoot()},
    (L,a,D)=>{allies.filter(q=>q.kind==='mechbot').forEach(killAlly);const ml=1+(P.lv[0]?[.15,.3,.45,.6][P.lv[0]-1]:0),fast=hasAug('mech_v');const t=lead2(a,4);flash(t.x,t.z,0xffc060,4);shockwave(t.x,t.z,5,0xffc060,.6);
      const bot=spawnAlly('mechbot',t.x,t.z,{mesh:buildMechBot(),maxHp:(1600+500*L)*stageMul()*ml,dmg:D*[.9,1.1,1.3][L-1]*ml,acd:fast?.4:.6,rng:10,sight:14,r:1.4,spd:4.6,life:[20,25,30][L-1]+(fast?15:0),thorns:.2,
        atkFn:(q,tg,ux,uz,dmg)=>{[-1,1].forEach(s=>shoot({mesh:grp(glow(sph(.16,8),0xffa040)),x:q.x+ux*1+uz*s*1.4,z:q.z+uz*1-ux*s*1.4,h:3.2,vx:ux*30,vz:uz*30,dmg,from:'p',ally:1,life:.6,r:.5,splash:1.6,sc:0xffa040,trail:0xffa040}));SFX.shoot();
          q.rk=(q.rk||0)+1;if(q.rk%5===0){for(let i=0;i<5;i++){const x=tg.x+rnd(-2.5,2.5),z=tg.z+rnd(-2.5,2.5),T=.7+i*.1;teleFxP(x,z,1.6,T,0xffa040);timers.push({t:T,fn:()=>{flameBurst(x,z,1.6);dmgArea(x,z,1.6,dmg*.8,{nocrit:1,ally:1})}})}}}});
      bot.mesh.scale.multiplyScalar(.2);addFx(new THREE.Object3D(),.6,(e,k)=>{bot.mesh.scale.setScalar(1.9*(.2+.8*k))});banner('Мех «Колос»!','');SFX.boss()}
  ],
  vamp:[
    (L,a,D)=>{const fan=hasAug('vamp_z')?[-.25,0,.25]:[0];fan.forEach(o=>{const an=Math.atan2(a.x,a.z)+o;shoot({mesh:grp(at(glow(cone(.14,1.4,5),0xc01020),0,0,0,Math.PI/2)),x:P.x,z:P.z,h:1.3,vx:Math.sin(an)*26,vz:Math.cos(an)*26,dmg:D*[2,2.4,2.8,3.2][L-1],from:'p',life:.7,r:.6,pierce:1,big:1,trail:0xc01020,ho:{heal:.3}})});SFX.orb()},
    (L,a,D)=>{const t=lead2(a,10),sx=P.x,sz=P.z,dx=t.x-sx,dz=t.z-sz,d=Math.hypot(dx,dz)||1;P.mesh.visible=false;P.inv=Math.max(P.inv,.55);P.batT=.5;const bats=[];for(let i=0;i<12;i++){const b=batMesh();b.scale.setScalar(1.4);bats.push(b);const o={ph:rnd(0,TAU),off:rnd(-1.2,1.2),h:rnd(.8,2)};
      addFx(b,.5,(e,k)=>{const x=sx+dx*k+Math.sin(k*9+o.ph)*o.off,z=sz+dz*k+Math.cos(k*9+o.ph)*o.off;b.position.set(x,gY(x,z)+o.h,z);b.rotation.y=Math.atan2(dx,dz);const f=Math.sin(e.t*40)*.9;b.children[1].rotation.z=f;b.children[2].rotation.z=-f})}
      hitLine(sx,sz,dx/d,dz/d,d,2.2,D*[1,1.3,1.6,2][L-1],{nocrit:1,heal:.2,col:'#ff6070'});P.dash={roll:0,T:.5,vx:dx/.5,vz:dz/.5,t:.5,dmg:0,hit:new Set()};
      if(hasAug('vamp_x'))for(let k=1;k<=4;k++)enemyZoneP(sx+dx*k/4,sz+dz*k/4,1.4,4,D*.3,0x8a0010);timers.push({t:.5,fn:()=>{if(P){P.mesh.visible=true;emit(P.x,gY(P.x,P.z)+1,P.z,{n:24,col:0x8a0010,spd:3,up:2,life:.5,size:.4})}}});SFX.big()},
    (L,a,D)=>{endCh();const n=hasAug('vamp_c')?6:[3,3,4,4][L-1];P.ch={type:'drain',t:0,dur:3,tick:0,L,D,tg:nearest(P.x,P.z,n,9)};P.castT=3;SFX.boss()},
    (L,a,D)=>{const T=hasAug('vamp_v')?13:8;P.buff.night=T;P.buff.spd=T*.5;P.castT=1;SFX.roar();flash(P.x,P.z,0xc01020,4);shockwave(P.x,P.z,6,0xc01020,.6);banner('Володар ночі','');
      const wm=brMat('pvw',()=>new THREE.MeshStandardMaterial({color:0x1a0408,emissive:0x5a0010,emissiveIntensity:.5,side:THREE.DoubleSide,roughness:.7}));const ws=[];[-1,1].forEach(s=>{const w=new THREE.Group();const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(s*1.3,.6);sh.lineTo(s*1.7,.1);sh.lineTo(s*1.3,-.2);sh.lineTo(s*1.1,-.6);sh.lineTo(s*.7,-.3);sh.lineTo(s*.4,-.7);sh.lineTo(0,-.4);w.add(new THREE.Mesh(new THREE.ShapeGeometry(sh),wm));w.position.set(s*.12,1.45,-.25);P.mesh.add(w);ws.push({w,s})});P.vwings=ws;
      timers.push({t:T,fn:()=>{if(P&&P.vwings){P.vwings.forEach(o=>P.mesh.remove(o.w));P.vwings=null}}})}
  ],
  wolf:[
    (L,a,D)=>{const n=hasAug('wolf_z')?5:3;for(let i=0;i<n;i++)timers.push({t:i*.14,fn:()=>{if(!P||P.dead)return;P.swing=.2;P.alt=!P.alt;slashFx(P.x,gyP(),P.z,Math.atan2(-a.z,a.x)+(i%2?.3:-.3),3.4,1.6,0xffd0a0,0);
      hitCone(P.x,P.z,a.x,a.z,3.4,1.6,D*[.8,.95,1.1,1.25][L-1],{nocrit:0,burn:{dps:D*.15,t:3,col:'#ff4040'},col:'#ffd0a0'});SFX.swing()}})},
    (L,a,D)=>{const t=lead2(a,9);P.ch={type:'pounce',t:0,dur:.45,sx:P.x,sz:P.z,tx:t.x,tz:t.z,L,D,lock:1};P.inv=Math.max(P.inv,.5);SFX.roar()},
    (L,a,D)=>{P.castT=1;SFX.roar();shockwave(P.x,P.z,6,0xffc030,.6);ringFx(P.x,P.z,6,0xffc030,.6);dmgArea(P.x,P.z,6,D*.4,{stun:[.8,1,1.2,1.4][L-1],nocrit:1});
      const n=[1,2,2,3][L-1]+(hasAug('wolf_c')?2:0);for(let i=0;i<n;i++){const an=i/n*TAU,x=P.x+Math.cos(an)*2,z=P.z+Math.sin(an)*2;const mesh=tintBuild(MOB.wolf.build,0x8a8070,.3);spawnAlly('wolfpet',x,z,{mesh,maxHp:(240+50*L)*stageMul(),dmg:D*.35,acd:.8,rng:1.4,r:.5,spd:8.5,life:15})}},
    (L,a,D)=>{wolfForm(true,[12,14,16][L-1]+(hasAug('wolf_v')?6:0))}
  ]
});
function enemyZoneP(x,z,r,t,dmg,col){zones.push({x,z,r,t,tick:0,dmg});const g=new THREE.Mesh(new THREE.CircleGeometry(r,32),bmat(col,.4,true));g.rotation.x=-Math.PI/2;g.position.set(x,gY(x,z)+.1,z);addFx(g,t,(e,k)=>{g.material.opacity=.4*(1-k*k)})}
function wolfForm(on,T){const u0=P.mesh;if(on){if(P.form)return;const w=buildWerewolfForm();w.rotation.order='YXZ';P.humanMesh=P.mesh;scene.remove(P.mesh);scene.add(w);P.mesh=w;P.form=1;P.formT=T;P.buff.spd=T;
    emit(P.x,gY(P.x,P.z)+1.2,P.z,{n:60,col:0x3a3028,col2:0xffc030,spd:5,up:3,life:.8,size:.8,grow:1});shockwave(P.x,P.z,6,0xffc030,.6);flash(P.x,P.z,0xffc030,3);SFX.roar();shake(.4);banner('Перевтілення!','');w.scale.setScalar(.4);addFx(new THREE.Object3D(),.5,(e,k)=>{if(P.form)w.scale.setScalar(1.05*(.4+.6*k))})}
  else{if(!P.form)return;scene.remove(P.mesh);P.mesh=P.humanMesh;scene.add(P.mesh);P.form=0;emit(P.x,gY(P.x,P.z)+1.2,P.z,{n:40,col:0x3a3028,spd:4,up:2,life:.6,size:.6,grow:1})}}

/* ---------- channels ---------- */
const CH2={
  eye(c,dt){const R=c.R;c.mesh.position.set(P.x,gY(P.x,P.z),P.z);c.mesh.rotation.y+=dt*4;const pw=hasAug('air_v')?1.5:1;
    mobs.forEach(m=>{if(!targetable(m)||m.def.boss)return;const dx=m.x-P.x,dz=m.z-P.z,d=Math.hypot(dx,dz);if(d<R&&d>.5){const k=(m.def.mini?.3:1)*dt;m.x+=(-dz/d*6-dx/d*(d-R*.55)*1.5)*k;m.z+=(dx/d*6-dz/d*(d-R*.55)*1.5)*k}});
    c.tick-=dt;if(c.tick<=0){c.tick=.3;dmgArea(P.x,P.z,R,c.D*[.5,.65,.8][c.L-1]*pw,{nocrit:1,col:'#d8fcff'})}if(typeof HUR==='undefined'||!HUR.list.some(q=>q.c===c))for(let i=0;i<3;i++){const an=rnd(0,TAU),r=rnd(1,R);emit(P.x+Math.cos(an)*r,gY(P.x,P.z)+rnd(.2,3),P.z+Math.sin(an)*r,{col:0xd8fcff,spd:0,dx:-Math.sin(an)*8,dz:Math.cos(an)*8,life:.35,size:.4})}
    if(c.t>=c.dur)endCh()},
  spin2(c,dt){c.tick-=dt;const R=4.5*SA();if(c.tick<=0){c.tick=.3;slashFx(P.x,gyP(),P.z,rnd(0,TAU),R,TAU,0xffe0a0,1);dmgArea(P.x,P.z,R,c.D*[.6,.7,.8,.9][c.L-1],{nocrit:1});SFX.swing();if(hasAug('sword2_z'))pullMobs(P.x,P.z,8,5,.3)}if(c.t>=c.dur){P.spin=0;endCh()}},
  leap2(c,dt){const k=Math.min(1,c.t/c.dur);P.x=lerp(c.sx,c.tx,k);P.z=lerp(c.sz,c.tz,k);P.y=Math.sin(k*Math.PI)*3;P.swing=.3;
    if(k>=1){P.y=0;const R=4*SA();shockwave(P.x,P.z,R,0xffc060,.5);dustPuff(P.x,P.z,20,0x7a6a50,1.6);shake(.4);SFX.big();dmgArea(P.x,P.z,R,c.D*[1.8,2.1,2.4,2.6][c.L-1],{nocrit:1,big:1,stun:.5});
      for(let i=1;i<=6;i++){const x=P.x+c.ux*i*1.4,z=P.z+c.uz*i*1.4;timers.push({t:i*.05,fn:()=>{dustPuff(x,z,4,0x7a6a50,1);burst(x,z,3,0x6a5a4a,.3)}})}hitLine(P.x,P.z,c.ux,c.uz,8.4,1.8,c.D*1.2,{nocrit:1});endCh()}},
  giant(c,dt){if(!c.mesh){const g=new THREE.Group(),bm=new THREE.MeshStandardMaterial({color:0xffe8b0,emissive:0xffb040,emissiveIntensity:1.2,transparent:true,opacity:.75});g.add(new THREE.Mesh(sculptBox(1.6,12,.3,(v,hx,hy)=>{const k=(v.y+hy)/(2*hy);if(k>.9)v.x*=(1-k)/.1;v.y+=hy}),bm),new THREE.Mesh(box(4,.6,.6),bm),new THREE.Mesh(box(.5,2.4,.5),bm));
      g.children[1].position.y=-.3;g.children[2].position.y=-1.5;c.mesh=g;scene.add(g);c.ang=Math.atan2(c.ux,c.uz);const n=hasAug('sword2_v')?2:1;c.n=n;lineTeleP(P.x,P.z,c.ux,c.uz,14,5,1,0xffc060);if(n>1)lineTeleP(P.x+c.ux*7-c.uz*7,P.z+c.uz*7+c.ux*7,c.uz,-c.ux,14,5,1,0xffc060)}
    P.swing=c.t<1?.45:0;const k=Math.min(1,c.t/1),g=c.mesh;g.position.set(P.x+c.ux*1.5,gY(P.x,P.z)+.5,P.z+c.uz*1.5);g.rotation.set(0,c.ang,0);g.rotateX(-(1-sstep(k))*1.6+Math.PI/2*sstep(Math.max(0,(c.t-.75)/.25))*0+(c.t<1?0:0));
    g.rotation.order='YXZ';g.rotation.x=c.t<.8?-1.2*sstep(c.t/.8):-1.2+((c.t-.8)/.2)*(1.2+Math.PI/2);if(c.t>=1&&!c.hit){c.hit=1;g.rotation.x=Math.PI/2;shake(1);flash(P.x+c.ux*7,P.z+c.uz*7,0xffc060,5);SFX.big();
      const D=c.D*[5,6.5,8][c.L-1];hitLine(P.x,P.z,c.ux,c.uz,14,5,D,{nocrit:1,big:1,stun:1.5,col:'#ffd080'});for(let i=1;i<=7;i++)dustPuff(P.x+c.ux*i*2,P.z+c.uz*i*2,8,0x8a7a5a,1.6);
      if(c.n>1)hitLine(P.x+c.ux*7-c.uz*7,P.z+c.uz*7+c.ux*7,c.uz,-c.ux,14,5,D,{nocrit:1,big:1,stun:1.5,col:'#ffd080'})}
    if(c.t>=1.6)endCh()},
  drain(c,dt){c.tick-=dt;c.tg=c.tg.filter(m=>targetable(m)&&Math.hypot(m.x-P.x,m.z-P.z)<12);c.tg.forEach(m=>{if(Math.random()<.5)lightning(P.x,gyP()+1.3,P.z,m.x,gY(m.x,m.z)+1.1,m.z);if(Math.random()<.4)emit(m.x,gY(m.x,m.z)+1,m.z,{col:0xc01020,spd:0,dx:(P.x-m.x)*2.5,dz:(P.z-m.z)*2.5,life:.4,size:.3,drag:1})});
    if(c.tick<=0){c.tick=.3;c.tg.forEach(m=>hurtMob(m,c.D*[.3,.36,.42,.5][c.L-1],{nocrit:1,heal:.6,col:'#ff6070'}))}if(c.t>=c.dur||!c.tg.length)endCh()},
  pounce(c,dt){const k=Math.min(1,c.t/c.dur);P.x=lerp(c.sx,c.tx,k);P.z=lerp(c.sz,c.tz,k);P.y=Math.sin(k*Math.PI)*2;if(k>=1){P.y=0;shockwave(P.x,P.z,2.5,0xffc030,.4);dustPuff(P.x,P.z,10);SFX.hit();dmgArea(P.x,P.z,2.5,c.D*[1.4,1.7,2,2.3][c.L-1],{nocrit:1,slow:2});endCh()}}
};
{const _uc=updateChannel;updateChannel=function(c,dt){const f=CH2[c.type];if(f){c.t+=dt;f(c,dt);return}_uc(c,dt)}}
/* per-frame hero visuals: Zeus sparks, geomancer orbit, ribbons, matter orbit, wolf legs, rage glow, vampire aura */
{const _up=update;update=function(dt){_up(dt);if(!P||!S.running||P.dead)return;const u=P.mesh.userData,t=performance.now()/1000;
  if(u.orbit){u.orbit.rotation.y+=dt*1.5;u.orbit.rotation.x=Math.sin(t)*.2}if(u.swirl){u.swirl.rotation.y+=dt*3}const mvd=Math.hypot(P.x-(P.lpx??P.x),P.z-(P.lpz??P.z))/Math.max(dt,1e-3);P.lpx=P.x;P.lpz=P.z;if(u.ribbons)u.ribbons.forEach((r,i)=>{r.rotation.x=.15+Math.sin(t*3+i)*.15+(mvd>1?.4:0)});if(u.gear)u.gear.rotation.z+=dt*3;
  if(P.cls==='zeus'){if(Math.random()<dt*5){const an=rnd(0,TAU);lightning(P.x+Math.cos(an)*.3,gyP()+rnd(.6,1.6),P.z+Math.sin(an)*.3,P.x+Math.cos(an)*.9,gyP()+rnd(.4,1.8),P.z+Math.sin(an)*.9)}if(u.zeusL)u.zeusL.intensity=.6+Math.random()*.6}
  if(P.cls==='wolf'&&P.form){P.formT-=dt;const mv=mvd>1;(u.legs||[]).forEach((l,i)=>{l.rotation.x=mv?Math.sin(P.walk*2.2+(i%2?Math.PI:0)+(i>1?.6:0))*.6:0});if(u.jaw)u.jaw.rotation.x=P.swing>0?.6:.05;if(P.formT<=0)wolfForm(false)}
  if(P.buff.rage>0&&Math.random()<.6)emit(P.x+rnd(-.4,.4),gyP()+rnd(.3,1.8),P.z+rnd(-.4,.4),{col:0xff5010,col2:0xffd060,spd:.5,up:2,life:.4,size:.35});
  if(P.buff.night>0){P.vnT=(P.vnT||0)-dt;if(P.vnT<=0){P.vnT=.5;const L=P.lv[4]||1;mobsAround(P.x,P.z,6).forEach(m=>{hurtMob(m,P.dmg*[.6,.8,1][L-1]*.5,{nocrit:1,heal:.4,col:'#ff6070'});emit(m.x,gY(m.x,m.z)+1,m.z,{n:3,col:0xc01020,spd:0,dx:(P.x-m.x)*2,dz:(P.z-m.z)*2,life:.4,size:.3})});ringFx(P.x,P.z,6,0xc01020,.4)}
    if(P.vwings){const f=Math.sin(t*6)*.35;P.vwings.forEach(o=>o.w.rotation.y=-o.s*(.2+f))}}
  if(P.batT>0){P.batT-=dt;P.mesh.visible=false}
  if(P.cls==='matter')mobs.forEach(m=>{if(m.dk&&m.dk.t>0){m.dk.t-=dt}})}}
{const _sg=startGame;startGame=function(cls,quick){if(P&&P.form){scene.remove(P.mesh);P.mesh=P.humanMesh;P.form=0}_sg(cls,quick)}}

/* =====================================================================
   SKILL ICONS (SVG) AND PORTRAITS RENDERED FROM THE MODELS
   ===================================================================== */
const GL={bolt:'<path d="M13 1L4 13h6l-2 10 10-13h-6l3-9z"/>',chain:'<path d="M3 20l5-6-3-1 6-6-2-1 5-5" stroke="currentColor" stroke-width="2.2" fill="none"/><circle cx="3" cy="20" r="2"/><circle cx="20" cy="2" r="1.6"/>',
  cloud:'<path d="M6 11a4 4 0 017-3 3.5 3.5 0 015 3.5A3 3 0 0117 17H7a3 3 0 01-1-6z"/><path d="M11 17l-2 5 4-3-1 4" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  step:'<path d="M2 18l6-4 3 3 5-6" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M14 4l-4 6h4l-2 5 6-7h-4l2-4z"/>',
  storm:'<path d="M4 9a4 4 0 016-3 4 4 0 017 1 3 3 0 01-1 6H6a3 3 0 01-2-4z"/><path d="M7 15l-2 4M12 15l-2 6M17 15l-2 4" stroke="currentColor" stroke-width="1.8"/>',
  static:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M13 5l-5 8h4l-2 6 6-8h-4l2-6z"/>',
  spikes:'<path d="M1 22l3-9 3 9zM7 22l4-14 4 14zM14 22l3-8 3 8zM19 22l2-5 2 5z"/>',wall:'<path d="M2 8h9v5H2zM13 8h9v5h-9zM2 15h5v5H2zM9 15h7v5H9zM18 15h4v5h-4zM6 2h12v4H6z"/>',
  quake:'<path d="M2 18h5l2-4 3 6 2-8 2 6h6" stroke="currentColor" stroke-width="2" fill="none"/><path d="M4 9a10 10 0 0116 0M7 11a6 6 0 0110 0" stroke="currentColor" stroke-width="1.4" fill="none"/>',
  boulder:'<path d="M6 4l8-2 6 5 1 8-5 6-9 1-5-6 1-8z"/><path d="M8 9l4 3-2 5M15 7l-2 5" stroke="#000" stroke-opacity=".4" stroke-width="1.2" fill="none"/>',
  stoneskin:'<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M8 9l3 2-1 4 4-2 2 3" stroke="#000" stroke-opacity=".35" stroke-width="1.3" fill="none"/>',
  crescent:'<path d="M3 18C6 9 14 4 22 4 15 7 10 12 7 21z"/>',gust:'<path d="M2 8h12a3 3 0 10-3-3M2 13h17a3 3 0 11-3 3M2 18h9" stroke="currentColor" stroke-width="2" fill="none"/>',
  tornado:'<path d="M2 4h20M4 8h16M7 12h11M9 16h7M11 20h4" stroke="currentColor" stroke-width="2.2"/>',eye:'<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 4a8 8 0 018 8M12 20a8 8 0 01-8-8M4 12a8 8 0 018-8" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="12" cy="12" r="3"/>',
  feather:'<path d="M20 2C10 4 5 10 4 20l2 2c2-7 6-11 12-13l-5-1 6-3z"/>',shards:'<path d="M3 13l5-6 2 7zM10 6l6-4-1 8zM13 14l8-3-3 7zM5 20l6-4 1 6z"/>',
  well:'<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="3"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5" stroke="currentColor" stroke-width="1.6"/>',
  petrify:'<path d="M12 3a4 4 0 014 4c0 2-1 3-2 4h3l2 10H5l2-10h3c-1-1-2-2-2-4a4 4 0 014-4z"/><path d="M9 15l3 2 3-3" stroke="#000" stroke-opacity=".4" stroke-width="1.2" fill="none"/>',
  hole:'<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="11" ry="4" fill="none" stroke="currentColor" stroke-width="1.6" transform="rotate(-20 12 12)"/>',decay:'<path d="M12 2l3 7 7 1-5 5 2 7-7-4-7 4 2-7-5-5 7-1z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.5"/>',
  spin:'<path d="M12 3a9 9 0 017.8 4.5M21 12a9 9 0 01-4.5 7.8M12 21a9 9 0 01-7.8-4.5M3 12a9 9 0 014.5-7.8" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M19 3v5h-5z"/>',
  leap:'<path d="M3 20c3-10 9-15 18-16" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="3 2"/><path d="M15 15l6 6M18 13l3 3M13 18l3 3"/><circle cx="18" cy="18" r="2"/>',
  shout:'<path d="M3 9h4l7-5v16l-7-5H3z"/><path d="M17 8a5 5 0 010 8M19.5 5.5a9 9 0 010 13" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  gsword:'<path d="M21 1l2 2-13 13-2-2z"/><path d="M4 13l7 7-2 2-7-7z"/><path d="M5 18l1 1-4 4-1-1z"/>',heavy:'<path d="M12 2l3 9h-6z"/><rect x="10.5" y="11" width="3" height="9"/><path d="M4 21h16" stroke="currentColor" stroke-width="2"/><path d="M6 17a7 7 0 0112 0" stroke="currentColor" stroke-width="1.4" fill="none"/>',
  whirl:'<circle cx="12" cy="12" r="3"/><path d="M12 9C12 4 17 2 21 4M15 12c5 0 7 5 5 9M12 15c0 5-5 7-9 5M9 12c-5 0-7-5-5-9" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  hook:'<path d="M3 21l9-9" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 1.5"/><path d="M12 12l8-9c2 3 1 7-2 9l-3-1z"/>',flame:'<path d="M12 2c1 5 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-7 0 3 1 4 2 4 0-4-1-6 1-9z"/>',
  rage:'<path d="M4 20l2-9 3 4 3-11 3 11 3-4 2 9z"/>',firechain:'<path d="M5 19l14-14" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/><path d="M17 2c0 3 4 3 4 7a4 4 0 01-8 0c0-2 2-3 2-5 1 2 2 2 2-2z"/>',
  turret:'<path d="M8 22l2-7h4l2 7zM6 9h10v6H6z"/><path d="M16 11h7v2h-7z"/><circle cx="9" cy="12" r="1.2" fill="#000"/>',mine:'<circle cx="12" cy="12" r="5"/><path d="M7 10L2 6M7 14l-5 4M17 10l5-4M17 14l5 4M9 16l-2 6M15 16l2 6" stroke="currentColor" stroke-width="1.6"/>',
  rockets:'<path d="M5 2l3 4v8H2V6zM12 4l3 4v8H9V8zM19 2l3 4v8h-6V6z"/><path d="M3 16l2 5 2-5M10 18l2 5 2-5M17 16l2 5 2-5" stroke="currentColor" stroke-width="1.2" fill="none"/>',
  robot:'<rect x="6" y="3" width="12" height="8" rx="1"/><rect x="4" y="12" width="16" height="7"/><path d="M7 19v3M17 19v3"/><rect x="8" y="5.5" width="8" height="2.5" fill="#000" fill-opacity=".45"/>',gear:'<path d="M12 7a5 5 0 100 10 5 5 0 000-10zM11 1h2l1 3 3-1 1 2-2 2 2 2-1 2-3-1-1 3h-2l-1-3-3 1-1-2 2-2-2-2 1-2 3 1z"/>',
  drop:'<path d="M12 2c3 6 7 9 7 14a7 7 0 01-14 0c0-5 4-8 7-14z"/>',spear:'<path d="M2 22l14-14M14 4l6-2-2 6-3 1-2-2z" stroke="currentColor" stroke-width="2.2"/>',bat:'<path d="M12 9l2-2 1 2c3-2 6-2 9 1-3 0-4 2-4 4-2-1-3 0-4 2-1-1-2-2-4-2-2 0-3 1-4 2-1-2-2-3-4-2 0-2-1-4-4-4 3-3 6-3 9-1l1-2z"/>',
  fang:'<path d="M4 4h16c0 6-3 9-5 9l-1 8-2-6-2 6-1-8c-2 0-5-3-5-9z"/>',moon:'<path d="M15 2a10 10 0 100 20A8 8 0 0115 2z"/><circle cx="17" cy="9" r="1.4"/><circle cx="18.5" cy="14" r="1"/>',
  claw:'<path d="M4 3c4 5 5 11 4 18M10 2c4 6 5 12 4 20M16 3c4 5 5 11 4 18" stroke="currentColor" stroke-width="2.4" fill="none"/>',pounce:'<path d="M2 20c4-9 10-14 20-15" stroke="currentColor" stroke-width="1.8" fill="none" stroke-dasharray="3 2"/><path d="M14 14c3 1 5 4 5 8M18 12c3 1 4 3 4 6"/>',
  howl:'<path d="M9 22l1-7-4-3 2-5 3-2 2-4 1 4 4 3-2 3 1 4-4 1-1 6z"/><circle cx="19" cy="4" r="3" fill="none" stroke="currentColor" stroke-width="1.4"/>',wolf:'<path d="M3 3l5 6h8l5-6-1 9-3 4-2 5h-6l-2-5-3-4z"/><circle cx="9" cy="12" r="1.2" fill="#000"/><circle cx="15" cy="12" r="1.2" fill="#000"/>',
  instinct:'<path d="M2 12c3-6 7-8 10-8s7 2 10 8c-3 6-7 8-10 8S5 18 2 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7l2 5-2 5-2-5z"/>'};
const sico=n=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" style="color:#ecd08e;filter:drop-shadow(0 0 4px rgba(255,210,130,.45))">${GL[n]||GL.bolt}</svg>`;
const SKILL_SVG={zeus:['static','chain','cloud','step','storm'],earth:['stoneskin','spikes','wall','quake','boulder'],air:['feather','crescent','gust','tornado','eye'],matter:['decay','shards','well','petrify','hole'],
  sword2:['heavy','spin','leap','shout','gsword'],exile:['firechain','whirl','hook','flame','rage'],mech:['gear','turret','mine','rockets','robot'],vamp:['drop','spear','bat','fang','moon'],wolf:['instinct','claw','pounce','howl','wolf']};
for(const k in SKILL_SVG)SKILL_SVG[k]=SKILL_SVG[k].map(sico);
function renderHeroPortraits(keys){const W=256,H=320,rt=new THREE.WebGLRenderTarget(W,H),ps=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W/H,.1,50);
  ps.add(new THREE.HemisphereLight(0xfff0e0,0x302028,1.1));const dl=new THREE.DirectionalLight(0xffffff,1.4);dl.position.set(2,3,4);ps.add(dl);const rim=new THREE.DirectionalLight(0xffffff,1.2);rim.position.set(-3,2,-3);ps.add(rim);
  const buf=new Uint8Array(W*H*4),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');const prevCol=new THREE.Color();renderer.getClearColor(prevCol);const prevA=renderer.getClearAlpha();
  for(const k of keys){const c=CLASSES[k];const m=c.build();ps.add(m);rim.color.set(c.color);m.rotation.y=-.42;cam.position.set(1.1,1.75,5.6);cam.lookAt(0,1.05,0);
    renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(ps,cam);renderer.readRenderTargetPixels(rt,0,0,W,H,buf);renderer.setRenderTarget(null);ps.remove(m);
    const gr=g.createRadialGradient(W/2,H*.38,10,W/2,H*.45,W*.8);gr.addColorStop(0,c.color);gr.addColorStop(1,'#120c14');g.fillStyle=gr;g.fillRect(0,0,W,H);const id=g.createImageData(W,H);
    for(let y=0;y<H;y++)id.data.set(buf.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;tmp.getContext('2d').putImageData(id,0,0);g.drawImage(tmp,0,0);
    const v=g.createLinearGradient(0,H*.6,0,H);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(8,6,10,.75)');g.fillStyle=v;g.fillRect(0,0,W,H);PORTRAITS[k]=cv.toDataURL('image/jpeg',.88)}
  renderer.setClearColor(prevCol,prevA);rt.dispose()}
const NEW_HEROES=['zeus','earth','air','matter','sword2','exile','mech','vamp','wolf'];
try{renderHeroPortraits(NEW_HEROES)}catch(e){console.warn('portraits',e)}
$('cards').innerHTML=Object.keys(CLASSES).map(k=>{const c=CLASSES[k];return `<button class="card" data-c="${k}"><div class="ico" style="background:radial-gradient(circle at 50% 40%,${c.color},#140f18 75%)">${PORTRAITS[k]?`<img src="${PORTRAITS[k]}" alt="${c.name}">`:`<h2>${c.name[0]}</h2>`}</div><h2>${c.name}</h2><div class="role">${c.role}</div>
  <div class="st"><span>Здоров’я</span><span>${c.hp}</span><span>Мана</span><span>${c.mp}</span><span>Урон</span><span>${c.dmg}</span><span>Атак/сек</span><span>${(1/c.cd).toFixed(1)}</span><span>Швидкість</span><span>${c.spd}</span><span>Інше</span><span>${c.stats.join(' · ')}</span></div>
  <ul>${skList(c)}</ul></button>`}).join('');

/* ---------- an item for your units ---------- */
ICO.banner='<path d="M5 2v20" stroke="#8a6a3a" stroke-width="1.6"/><path d="M6 3h13l-3 4 3 4H6z" fill="var(--c)"/><path d="M9 6l1.5 1.5L13 5" stroke="#fff" stroke-width="1" fill="none"/>';
ICO.crownU='<path d="M3 18l1-10 5 4 3-7 3 7 5-4 1 10z" fill="#e0b84a"/><path d="M3 18h18v3H3z" fill="var(--c)"/><circle cx="12" cy="13" r="1.6" fill="var(--c)"/>';
ITEM.banner={n:'Знамено полководця',p:420,s:{unit:.2,hp:120},c:'#e0b84a',ico:'banner',cat:'util'};
ITEM.legion={n:'Корона легіону',fee:520,need:['banner','plates','ring'],s:{unit:.5,hp:260,armor:3,mpr:1.5},c:'#ffd060',big:1,ico:'crownU',cat:'util'};
if(!COMPS.includes('banner'))COMPS.push('banner');if(!RECIPES.includes('legion'))RECIPES.push('legion');
STAT_TXT.unit=v=>`+${Math.round(v*100)}% сили твоїх юнітів (здоров’я й урон)`;
{const _cs=computeStats;computeStats=function(){_cs();if(P)P.unitHalo=P.unitMul>1}}
