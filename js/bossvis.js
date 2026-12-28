/* Visual passports of the bosses: details from the design document, and a visible change of look with every phase. */

/* every new phase shows on the body: a pulsing core light and embers that rise faster and thicker */
{const _up=update;update=function(dt){_up(dt);try{for(const m of mobs){if(m.dead||!m.def||!(m.def.boss||m.def.mini)||!(m._ph>0)||m.type==='bkNode')continue;const el=bfxEl(m),k=Math.min(3,m._ph),r=m.r||2;
    m._pvT=(m._pvT||0)-dt;if(m._pvT<=0){m._pvT=.16/k;const a=Math.random()*TAU,rr=r*(.3+Math.random()*.7);afxPuff(Math.random()<.55?'spark':'glow',m.x+Math.sin(a)*rr,gY(m.x,m.z)+Math.random()*r*2.2,m.z+Math.cos(a)*rr,.28+.12*k,el.h||el.c,.8,{vy:1.4+k*.8})}
    if(!m._pvG&&m.mesh){const bb=new THREE.Box3().setFromObject(m.mesh),h=(bb.max.y-bb.min.y)||3,s=m.mesh.scale.y||1;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:el.c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
      sp.position.y=h*.55/s;sp.userData.h=h/s;m.mesh.add(sp);m._pvG=sp}
    if(m._pvG){const t=performance.now()/1000,sp=m._pvG,h=sp.userData.h;sp.scale.setScalar(h*(.3+.08*k)*(1+.12*Math.sin(t*(3+k*2))));sp.material.opacity=.13+.06*k+.05*Math.sin(t*(3+k*2));sp.material.color.setHex(k>=2?(el.h||el.c):el.c)}}}catch(e){}}}

/* ====================================================================================
   21. КАРДИНАЛ ПОРОЖНЕЧІ — mitre and hood over a void face, torn burgundy vestments, smoke at the hem,
       dark ribbons once he renounces his name; too-long arms, a narrow body, gliding instead of walking
   ==================================================================================== */
function cvMitre(){const buf=new ArtBuf(),G=new THREE.BoxGeometry(.3,.62,.2,4,12,2),P=G.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i)+.31,t=y/.62;P.setX(i,P.getX(i)*(1-t*t*.8));P.setZ(i,P.getZ(i)*(1-t*.5));P.setY(i,y)}G.computeVertexNormals();
  buf.addGeo(G,new THREE.Matrix4(),(c,lv,nv)=>{const band=Math.abs(lv.x)<.03||lv.y<.07||(lv.y>.2&&lv.y<.24);c.set(band?0xb8903a:0x3c0816).multiplyScalar(.75+.3*Math.max(0,nv.y)+.2*artN3(lv.x*9,lv.y*9,lv.z*9))});G.dispose();
  const cr=new THREE.BoxGeometry(.03,.12,.03);buf.addGeo(cr,new THREE.Matrix4().setPosition(0,.68,0),c=>c.set(0xb8903a));cr.dispose();const cb=new THREE.BoxGeometry(.09,.025,.03);buf.addGeo(cb,new THREE.Matrix4().setPosition(0,.7,0),c=>c.set(0xb8903a));cb.dispose();return buf.build()}
function cvTornLathe(r0,r1,y0,y1,ph0,phL,seed,colOut,colIn,jag){const prof=[],NY=12;for(let k=NY;k>=0;k--){const t=k/NY;prof.push(new THREE.Vector2(r0+(r1-r0)*Math.pow(t,1.25),y0+(y1-y0)*t))}
  const G=new THREE.LatheGeometry(prof,40,ph0,phL),P=G.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),y=P.getY(i),t=(y-y0)/(y1-y0),an=Math.atan2(x,z),f=1+Math.sin(an*9)*.07*t;P.setX(i,x*f);P.setZ(i,z*f);
    if(t>.86){const cut=jag*Math.pow(artN3(an*3+seed,seed,1),2)*1.6;P.setY(i,y-(y1-y0)*Math.min(cut,(t-.86)))}}G.computeVertexNormals();
  const buf=new ArtBuf();buf.addGeo(G,new THREE.Matrix4(),(c,lv,nv)=>{const t=(lv.y-y0)/(y1-y0),an=Math.atan2(lv.x,lv.z),fold=Math.sin(an*9)*.5+.5;c.set(colOut).lerp(_ac(afxDark(colOut,.4)),fold*.5).multiplyScalar(.8+.3*artN3(lv.x*6,lv.y*5,lv.z*6)).lerp(_ac(0x0a0408),t>.9?.5:0)});
  const Gi=G.clone();Gi.scale(.97,1,.97);const ix=Gi.index.array;for(let i=0;i<ix.length;i+=3){const a=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=a}Gi.computeVertexNormals();buf.addGeo(Gi,new THREE.Matrix4(),c=>c.set(colIn));G.dispose();Gi.dispose();return buf.build()}
function cvRibbon(){const g=new THREE.PlaneGeometry(.11,1,1,14);g.translate(0,-.5,0);const base=g.attributes.position.array.slice();g.userData={base};return g}
{const _b=MOB.cardinal.build;MOB.cardinal.build=function(){const g=_b(),u=g.userData;try{const robeM=vcMat('cvRobe',{rim:.45,r:.75,side:THREE.DoubleSide});
  if(u.mask)u.mask.visible=false;if(u.voidFace){u.voidFace.visible=true;u.voidFace.scale.set(1.05,1.45,1.1);const pts=[];for(let i=0;i<3;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.012,6,4),baGlow(0xe8f0ff));p.userData.outl=1;u.voidFace.add(p);pts.push(p)}u.cvPts=pts;cvShiftPts(u)}
  const mit=new THREE.Mesh(cvMitre(),vcMat('cvMitre',{rim:.6,r:.5}));mit.position.set(0,.27,-.01);mit.castShadow=true;u.head.add(mit);u.mitre=mit;
  const hood=new THREE.Mesh(new THREE.SphereGeometry(.2,16,10,Math.PI/2+.9,TAU-1.8,0,Math.PI*.7),robeM);hood.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(hood.geometry.attributes.position.count*3).map((v,i)=>[.2,.03,.07][i%3]),3));
  hood.position.set(0,.1,-.03);hood.scale.set(1.12,1.25,1.2);u.head.add(hood);u.hood=hood;
  const moz=new THREE.Mesh(cvTornLathe(.13,.46,.36,-.08,0,TAU,3,0x4a0c1c,0x12060a,.8),robeM);moz.castShadow=true;u.chest.add(moz);
  const outer=new THREE.Mesh(cvTornLathe(.28,.78,.06,-1.06,Math.PI*.12,Math.PI*1.76,7,0x420a18,0x0e0508,1),robeM);outer.castShadow=true;u.hips.add(outer);
  const rm=new THREE.MeshBasicMaterial({map:afxTex('rune'),color:0x7a4ab8,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});
  [[-.4,-.55,.38],[.42,-.7,.36],[-.2,-.85,.62]].forEach(([x,y,z],i)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(.22,.22),rm);q.position.set(x,y,z);q.lookAt(x*3,y,z*3);u.hips.add(q)});
  if(u.shL)u.shL.scale.set(1,1.16,1);if(u.shR)u.shR.scale.set(1,1.16,1);if(u.chest)u.chest.scale.x*=.9;
  const ribM=new THREE.MeshBasicMaterial({color:0x14081e,side:THREE.DoubleSide,transparent:true,opacity:.92});u.ribbons=[];
  for(let i=0;i<6;i++){const r=new THREE.Mesh(cvRibbon(),ribM);r.position.set((i/5-.5)*.5,.3-Math.abs(i/5-.5)*.15,-.2);r.visible=false;r.userData.ph=i*1.3;u.chest.add(r);u.ribbons.push(r)}
  }catch(e){console.error(e)}return g}}
function cvShiftPts(u){if(!u.cvPts)return;u.cvPts.forEach((p,i)=>{p.position.set(rnd(-.06,.06),rnd(-.05,.09),.135+rnd(0,.01))})}
{const _p=TPOSE.cardinal;TPOSE.cardinal=function(m,dt){_p(m,dt);const u=m.mesh.userData,ph=m._ph||0,t=performance.now()/1000;try{
  if(u.mask)u.mask.visible=false;if(u.voidFace)u.voidFace.visible=true;if(u.slit)u.slit.visible=true;
  /* it glides: the legs hang still under the robe */
  ['thL','thR'].forEach(j=>{if(u[j])u[j].rotation.x*=.2});['knL','knR'].forEach(j=>{if(u[j])u[j].rotation.x=Math.max(0,u[j].rotation.x*.2)});
  if(ph>=1&&u.mitre&&u.mitre.visible){u.mitre.visible=false;if(u.hood)u.hood.visible=false;cvShiftPts(u);const v=new THREE.Vector3();u.head.getWorldPosition(v);for(let i=0;i<10;i++)afxPuff('cloud',v.x+rnd(-.6,.6),v.y+rnd(0,1),v.z+rnd(-.6,.6),.9,0x1a0a24,.9,{vy:1.5})}
  if(u.ribbons){const L=ph>=2?1.9:1.3;u.ribbons.forEach((r,i)=>{r.visible=ph>=1;if(!r.visible)return;const P=r.geometry.attributes.position,B=r.geometry.userData.base;
    for(let k=0;k<P.count;k++){const v=-B[k*3+1];P.setXYZ(k,B[k*3]+Math.sin(t*2.6+v*5+r.userData.ph)*.18*v,-v*L,-v*(.55+.25*Math.sin(t*1.7+r.userData.ph))-Math.sin(t*3+v*4+i)*.08*v)}P.needsUpdate=true})}
  if(Math.random()<(ph>=2?.7:.4)){const a=Math.random()*TAU,R=1.75;afxPuff('cloud',m.x+Math.sin(a)*R,gY(m.x,m.z)+.25,m.z+Math.cos(a)*R,.8,0x160a20,1.1,{vy:.45})}
  if(Math.random()<.02){const hs=[u.haL,u.haR,u.head,u.hips].filter(Boolean),v=new THREE.Vector3();pick(hs).getWorldPosition(v);for(let i=0;i<5;i++)afxPuff('cloud',v.x+rnd(-.3,.3),v.y+rnd(-.3,.3),v.z+rnd(-.3,.3),.7,0x0a0410,.6,{vy:.6})}
  }catch(e){}}}

/* ====================================================================================
   helpers for the passports
   ==================================================================================== */
function bvBox(o){o.updateWorldMatrix(true,true);const inv=new THREE.Matrix4().copy(o.matrixWorld).invert(),b=new THREE.Box3(),tb=new THREE.Box3(),m4=new THREE.Matrix4();
  o.traverse(c=>{if(c.isMesh&&c.geometry){if(!c.geometry.boundingBox)c.geometry.computeBoundingBox();tb.copy(c.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv,c.matrixWorld));b.union(tb)}});return b}
function bvGlowEye(parent,x,y,z,r,col){const e=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),baGlow(col));e.position.set(x,y,z);e.userData.outl=1;parent.add(e);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.setScalar(r*7);e.add(s);return e}
function bvEyes(head,col,r,spread=.22,up=.12,z0=.01){if(!head)return[];const b=bvBox(head),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());return[-1,1].map(k=>bvGlowEye(head,c.x+k*s.x*spread,c.y+s.y*up,b.max.z-z0-r*.4,r||s.x*.06,col))}
function bvWrap(type,fn){const M=MOB[type];if(!M)return;const _b=M.build;M.build=function(...a){const g=_b(...a);try{fn(g,g.userData)}catch(e){console.error('bv',type,e)}return g}}
function bvMat(col,o={}){return brMat('bv'+col+(o.e||0),()=>new THREE.MeshStandardMaterial({color:col,roughness:o.r??.6,metalness:o.m??.1,emissive:o.e?col:0,emissiveIntensity:o.e||0}))}
const bvIce=()=>brMat('bvIce',()=>new THREE.MeshStandardMaterial({color:0xbfe8ff,emissive:0x2a6a9a,emissiveIntensity:.5,roughness:.1,metalness:.1,transparent:true,opacity:.9}));
function bvRune(parent,x,y,z,s,col,ry=0){const q=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:afxTex('rune'),color:col,transparent:true,opacity:.15,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));q.position.set(x,y,z);q.rotation.y=ry;parent.add(q);return q}
/* fur that reads dark and dangerous: darken greyish materials on this one model */
function bvDarkFur(g,hue=.07,k=.42){const done=new Map(),hsl={};g.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const m=o.material;if(m.isMeshBasicMaterial||m.transparent||(m.emissive&&m.emissiveIntensity>.3&&m.emissive.getHex()))return;
  if(!m.color)return;m.color.getHSL(hsl);if(hsl.s>.32||hsl.l<.2)return;let c=done.get(m);if(!c){c=m.clone();c.color.setHSL(hue,.22,Math.max(.08,hsl.l*k));done.set(m,c)}o.material=c})}
/* per-frame look updates (phase-driven) */
{const _up=update;update=function(dt){_up(dt);try{for(const m of mobs){const u=m.mesh&&m.mesh.userData;if(u&&u.bvTick&&!m.dead)u.bvTick(m,dt,m._ph||0)}}catch(e){}}}

/* ===== МІНІБОСИ ===== */
bvWrap('warchief',(g,u)=>{const hb=bvBox(u.head),c=hb.getCenter(new THREE.Vector3()),s=hb.getSize(new THREE.Vector3());
  const patch=new THREE.Mesh(new THREE.CircleGeometry(s.x*.12,12),bvMat(0x140c08));patch.position.set(c.x+s.x*.2,c.y+s.y*.12,hb.max.z+.005);u.head.add(patch);
  const strap=new THREE.Mesh(new THREE.TorusGeometry(s.x*.52,s.x*.025,4,24),bvMat(0x1a120c));strap.position.set(c.x,c.y+s.y*.12,c.z);strap.rotation.set(Math.PI/2-.35,0,.3);u.head.add(strap);
  const scar=new THREE.Mesh(new THREE.PlaneGeometry(s.x*.03,s.y*.35),bvMat(0xd89a80));scar.position.set(c.x-s.x*.2,c.y+s.y*.1,hb.max.z+.006);scar.rotation.z=.4;u.head.add(scar);
  const ab=bvBox(u.armL),ac=ab.getCenter(new THREE.Vector3());const sk=new THREE.Group(),bone=bvMat(0xe0d6b8);sk.add(new THREE.Mesh(new THREE.SphereGeometry(s.x*.32,10,8),bone));const jw=new THREE.Mesh(new THREE.BoxGeometry(s.x*.4,s.x*.18,s.x*.3),bone);jw.position.set(0,-s.x*.25,s.x*.08);sk.add(jw);
  [-1,1].forEach(k=>{const e=new THREE.Mesh(new THREE.SphereGeometry(s.x*.08,6,5),bvMat(0x0a0606));e.position.set(k*s.x*.12,0,s.x*.27);sk.add(e)});sk.position.set(ac.x,ab.max.y+s.x*.1,ac.z);u.armL.add(sk);
  const red=bvEyes(u.head,0xff3020,s.x*.045,.2,.12);red[1].visible=false});
bvWrap('shaman',(g,u)=>{const hb=bvBox(u.head),c=hb.getCenter(new THREE.Vector3()),s=hb.getSize(new THREE.Vector3());
  const mask=new THREE.Mesh(new THREE.SphereGeometry(s.x*.5,12,8,Math.PI/2-1,2,.6,1.5),bvMat(0xd8c89a,{r:.8}));mask.position.set(c.x,c.y,c.z);u.head.add(mask);bvEyes(u.head,0xffb030,s.x*.06,.18,.08,-.02);
  u.bvTick=(m,dt,ph)=>{if(Math.random()<.5+ph*.2){const v=new THREE.Vector3();(u.weapon||u.armR).getWorldPosition(v);const a=performance.now()/300+Math.random()*TAU,r=.5+ph*.4;afxPuff('spark',v.x+Math.sin(a)*r,v.y+rnd(-.3,1),v.z+Math.cos(a)*r,.22,0xe8c080,.6,{vx:Math.cos(a)*2,vz:-Math.sin(a)*2,vy:.4})}}});
bvWrap('troll',(g,u)=>{const t=u.torso||g,tb=bvBox(t),c=tb.getCenter(new THREE.Vector3()),s=tb.getSize(new THREE.Vector3());
  for(let i=0;i<7;i++){const h=s.y*rnd(.18,.36),cn=new THREE.Mesh(new THREE.ConeGeometry(h*.28,h,5),bvIce());const side=i<3?-1:i<6?1:0;cn.position.set(c.x+side*s.x*rnd(.25,.42),tb.max.y-h*.1,c.z-s.z*rnd(.1,.35));cn.rotation.set(-rnd(.2,.6),0,side*rnd(.3,.7));t.add(cn)}
  bvEyes(u.head,0x8fe8ff,0,.2,.1);const cr=new THREE.Mesh(new THREE.PlaneGeometry(s.x*.6,s.y*.6),new THREE.MeshBasicMaterial({map:crackTex(),color:0x8fe8ff,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false}));cr.position.set(c.x,c.y,tb.max.z+.01);t.add(cr);
  u.bvTick=(m,dt,ph)=>{cr.material.opacity=.12+ph*.35+.08*Math.sin(performance.now()/200)}});
function bvTreeLook(g,u,big){const fb=bvBox(u.face||u.head),c=fb.getCenter(new THREE.Vector3()),s=fb.getSize(new THREE.Vector3()),F=u.face||u.head;
  bvEyes(F,big?0xffd870:0x9aff70,s.x*.07,.2,.15,-.02);const cap=bvMat(big?0xb86a3a:0xc84a3a),stem=bvMat(0xe8dcc0),moss=bvMat(0x4a7a2a,{r:.95});
  for(let i=0;i<5;i++){const k=i%2?1:-1,x=c.x+k*s.x*rnd(.55,.8),y=c.y-s.y*rnd(.3,1.3),z=fb.max.z-s.z*rnd(.1,.4);const mu=new THREE.Group(),st=new THREE.Mesh(new THREE.CylinderGeometry(s.x*.025,s.x*.03,s.x*.12,6),stem),cp=new THREE.Mesh(new THREE.SphereGeometry(s.x*.08,8,5,0,TAU,0,Math.PI/2),cap);cp.position.y=s.x*.06;mu.add(st,cp);mu.position.set(x,y,z);mu.rotation.z=k*.5;F.add(mu)}
  for(let i=0;i<6;i++){const mo=new THREE.Mesh(new THREE.IcosahedronGeometry(s.x*rnd(.07,.14),0),moss);mo.position.set(c.x+rnd(-.9,.9)*s.x,c.y+s.y*rnd(.3,.9),fb.max.z-s.z*rnd(.2,.5));mo.scale.y=.5;F.add(mo)}
  const runes=[];if(big){[[-.75,-.7],[.75,-.7],[0,-1.25],[0,-1.9],[-.55,-1.7],[.55,-1.7]].forEach(([x,y])=>runes.push(bvRune(F,c.x+x*s.x,c.y+y*s.y,fb.max.z+.02,s.x*.32,0xd8ff70)))}
  u.bvTick=(m,dt,ph)=>{const t=performance.now()/1000;runes.forEach((r,i)=>{r.material.opacity=(i<2+ph*2?.35+ph*.18:.06)+.1*Math.sin(t*2+i)})}}
bvWrap('ent',(g,u)=>bvTreeLook(g,u,false));
bvWrap('worm',(g,u)=>{const hb=bvBox(u.head),c=hb.getCenter(new THREE.Vector3()),s=hb.getSize(new THREE.Vector3()),tooth=bvMat(0xf0e6cc,{r:.4});
  for(let ring=0;ring<2;ring++){const R=Math.min(s.x,s.z)*(.36-ring*.09),n=12-ring*2;for(let i=0;i<n;i++){const a=i/n*TAU+ring*.2,tt=new THREE.Mesh(new THREE.ConeGeometry(R*.12,R*.5,4),tooth);tt.position.set(c.x+Math.cos(a)*R,hb.max.y-s.y*(.04+ring*.06),c.z+Math.sin(a)*R);tt.lookAt(c.x,hb.max.y-s.y*.4,c.z);tt.rotateX(Math.PI/2);u.head.add(tt)}}
  const whM=bvMat(0x3a2a1a);for(let i=0;i<4;i++){const a=i/4*TAU+.4,R=Math.min(s.x,s.z)*.5,w=new THREE.Mesh(curveGeo([[0,0,0],[Math.cos(a)*.3,.25,Math.sin(a)*.3],[Math.cos(a)*.7,.2,Math.sin(a)*.7]],.03,.006,8,4),whM);w.position.set(c.x+Math.cos(a)*R,hb.max.y-s.y*.15,c.z+Math.sin(a)*R);u.head.add(w)}
  (u.segs||[]).forEach((sg,i)=>{if(i%2)return;const sb=bvBox(sg),sc=sb.getCenter(new THREE.Vector3()),ss=sb.getSize(new THREE.Vector3());for(let k=0;k<3;k++){const p=new THREE.Mesh(new THREE.BoxGeometry(ss.x*.32,ss.y*.18,ss.z*.08),bvMat(0x6a4a28,{r:.9}));const a=(k-1)*.7;p.position.set(sc.x+Math.sin(a)*ss.x*.45,sc.y,sc.z+Math.cos(a)*ss.z*.48);p.rotation.y=a;sg.add(p)}})});
function bvBearLook(g,u,three){bvDarkFur(g,.07,three?.36:.42);const heads=(u.heads&&u.heads.length?u.heads:[u.head]).filter(Boolean);
  const wp=heads.map(h=>{const v=new THREE.Vector3();h.getWorldPosition(v);return v.x});const order=heads.map((h,i)=>i).sort((a,b)=>wp[a]-wp[b]);
  heads.forEach((h,i)=>{const rank=order.indexOf(i),center=three&&rank===1;const col=!three?0xff3020:rank===0?0xff4040:rank===2?0x9fe8ff:0xffd870;bvEyes(h,col,0,.18,.15);if(center)h.scale.multiplyScalar(1.18)});
  if(!three){const b=bvBox(g),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());const sp=new THREE.Group();const sh=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.4,5),bvMat(0x5a4028));sh.position.y=.7;const tp=new THREE.Mesh(new THREE.ConeGeometry(.07,.3,4),bvMat(0x9aa0a8,{m:.7}));tp.position.y=1.5;sp.add(sh,tp);
    sp.position.set(c.x+s.x*.15,b.max.y-s.y*.15,c.z-s.z*.15);sp.rotation.set(-.6,0,.5);g.add(sp)}
  (u.lf||[]).map(l=>l&&l.isObject3D?l:l&&(l.paw||l.mid)).filter(Boolean).forEach(l=>{const lb=bvBox(l),lc=lb.getCenter(new THREE.Vector3()),ls=lb.getSize(new THREE.Vector3());for(let k=-1;k<=1;k++){const cl=new THREE.Mesh(new THREE.ConeGeometry(ls.x*.07,ls.x*.32,4),bvMat(0x1a1410,{r:.4}));cl.position.set(lc.x+k*ls.x*.2,lb.min.y+ls.x*.05,lb.max.z);cl.rotation.x=Math.PI/2.2;l.add(cl)}})}
bvWrap('fatBear',(g,u)=>bvBearLook(g,u,false));

/* ===== ОСНОВНІ БОСИ ===== */
bvWrap('treant',(g,u)=>bvTreeLook(g,u,true));
bvWrap('bear3',(g,u)=>bvBearLook(g,u,true));
bvWrap('scorpion',(g,u)=>{if(u.claws&&u.claws[0]){const cw=u.claws[0].hand||u.claws[0].el||u.claws[0];if(cw&&cw.scale)cw.scale.multiplyScalar(1.25)}const hb=bvBox(u.head),c=hb.getCenter(new THREE.Vector3()),s=hb.getSize(new THREE.Vector3());
  for(let i=0;i<4;i++)bvGlowEye(u.head,c.x+(i-1.5)*s.x*.12,hb.max.y-s.y*.1,c.z+s.z*(.2+(i%2)*.06),s.x*.035,0x9a40ff);
  u.bvTick=(m,dt,ph)=>{const t=performance.now()/1000;if(u.venomLight&&u.venomLight.isLight)u.venomLight.intensity=(u._vl0??(u._vl0=u.venomLight.intensity))*(1+ph*.7)*(1+.2*Math.sin(t*6));if(u.stingTip)u.stingTip.scale.setScalar(1+ph*.18+.08*Math.sin(t*8))}});
bvWrap('dragon',(g,u)=>{u.bvTick=(m,dt,ph)=>{const t=performance.now()/1000;if(u.veinMat)u.veinMat.emissiveIntensity=1+ph*.7+.25*Math.sin(t*3);if(u.coreHalo)u.coreHalo.scale.setScalar(1+ph*.25+.06*Math.sin(t*4))}});

/* ===== ТИТАНИ ===== */
bvWrap('ashlord',(g,u)=>{const hb=bvBox(u.head),c=hb.getCenter(new THREE.Vector3()),s=hb.getSize(new THREE.Vector3()),iron=bvMat(0x1a1210,{m:.6,r:.5});
  for(let i=0;i<7;i++){const a=i/7*TAU,h=s.y*(i%2?.45:.7),sp=new THREE.Mesh(new THREE.ConeGeometry(s.x*.07,h,4),iron);sp.position.set(c.x+Math.sin(a)*s.x*.42,hb.max.y+h*.35,c.z+Math.cos(a)*s.z*.42);sp.rotation.set(Math.cos(a)*.25,0,-Math.sin(a)*.25);u.head.add(sp)}
  const band=new THREE.Mesh(new THREE.TorusGeometry(s.x*.46,s.x*.05,4,20),iron);band.position.set(c.x,hb.max.y-s.y*.05,c.z);band.rotation.x=Math.PI/2;u.head.add(band);bvEyes(u.head,0xff7020,0,.18,.06);
  u.bvTick=(m,dt,ph)=>{const P_=u.plates||[];const want=ph>=2?10:ph>=1?5:0;for(let i=0;i<want&&i<P_.length;i++){const p=P_[i];if(p&&p.visible){p.visible=false;const v=new THREE.Vector3();p.getWorldPosition(v);for(let k=0;k<4;k++)afxPuff(k?'cloud':'flame',v.x,v.y,v.z,.6,k?0x2a201c:0xff6020,.7,{vx:rnd(-2,2),vy:2,vz:rnd(-2,2)})}}
    if(u.core)u.core.scale.setScalar(1+ph*.3+.08*Math.sin(performance.now()/150))}});
bvWrap('archon',(g,u)=>{const hb=bvBox(u.head),c=hb.getCenter(new THREE.Vector3()),s=hb.getSize(new THREE.Vector3()),cm=brMat('bvCrys',()=>new THREE.MeshStandardMaterial({color:0xc8a0ff,emissive:0x6a30c0,emissiveIntensity:.7,roughness:.05,metalness:.2,transparent:true,opacity:.9}));
  for(let i=0;i<5;i++){const a=(i/4-.5)*1.6,h=s.y*(i===2?1:.65),cr=new THREE.Mesh(new THREE.OctahedronGeometry(s.x*.12,0),cm);cr.scale.set(1,h/(s.x*.12)*.5,1);cr.position.set(c.x+Math.sin(a)*s.x*.38,hb.max.y+h*.3,c.z-Math.cos(a)*s.z*.1);cr.rotation.z=-a*.5;u.head.add(cr)}
  [[u.shL,-1],[u.shR,1]].forEach(([sh,k])=>{if(!sh)return;for(let i=0;i<3;i++){const cr=new THREE.Mesh(new THREE.OctahedronGeometry(.09+i*.02,0),cm);cr.scale.y=2.4;cr.position.set(k*.05*i,.12+i*.03,-.05+i*.05);cr.rotation.z=-k*(.4+i*.25);sh.add(cr)}});
  const sym=new THREE.Sprite(new THREE.SpriteMaterial({map:bbSymTex('triangle'),color:0xd0a0ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));sym.position.set(c.x,c.y+s.y*.3,c.z-s.z*.8);sym.scale.setScalar(s.x*3);u.head.add(sym);
  u.bvTick=(m,dt,ph)=>{const casting=m.act&&/beam|ult|point|absorb|blink/.test(m.act.name||'');sym.material.opacity+=((casting?.85:0)-sym.material.opacity)*Math.min(1,dt*6);sym.material.rotation+=dt*(1+ph);if(u.core)u.core.scale.setScalar(1+ph*.22+.06*Math.sin(performance.now()/180))}});
bvWrap('deadking',(g,u)=>{bvEyes(u.head,0x60ffb0,0,.2,.08);if(u.crown){const cb=bvBox(u.crown),cc=cb.getCenter(new THREE.Vector3()),cs=cb.getSize(new THREE.Vector3());for(let i=0;i<5;i++){const a=i/5*TAU,f=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('flame'),color:0x50ff9a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));f.position.set(cc.x+Math.sin(a)*cs.x*.4,cb.max.y+cs.y*.3,cc.z+Math.cos(a)*cs.z*.4);f.scale.set(cs.x*.25,cs.y*.6,1);u.crown.add(f)}}
  let ghost=false;u.bvTick=(m,dt,ph)=>{if(ph>=1&&!ghost){ghost=true;(u.cape||[]).forEach(cp=>(cp.traverse?cp:{traverse:()=>{}}).traverse(o=>{if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial){const mm=o.material.clone();mm.transparent=true;mm.opacity=.6;if(mm.emissive){mm.emissive.setHex(0x1a7a4a);mm.emissiveIntensity=.8}o.material=mm}}))}}});
bvWrap('valdek',(g,u)=>{if(u.chest){const cb=bvBox(u.chest),c=cb.getCenter(new THREE.Vector3()),s=cb.getSize(new THREE.Vector3());const col=new THREE.Mesh(new THREE.CylinderGeometry(s.x*.42,s.x*.3,s.y*.7,16,1,true,Math.PI*.55,Math.PI*.9),brMat('bvCollar',()=>new THREE.MeshStandardMaterial({color:0x4a0a14,roughness:.5,side:THREE.DoubleSide})));
    col.position.set(c.x,cb.max.y+s.y*.25,c.z-s.z*.05);u.chest.add(col);const trim=new THREE.Mesh(new THREE.TorusGeometry(s.x*.42,.012,4,24,Math.PI*.9),bvMat(0xc8c8d0,{m:.9,r:.2}));trim.position.set(c.x,cb.max.y+s.y*.6,c.z-s.z*.05);trim.rotation.set(Math.PI/2,0,Math.PI*.05);u.chest.add(trim)}
  bvEyes(u.head,0xff2030,0,.2,.1);u.bvTick=(m,dt,ph)=>{if(ph>=2&&u.wings)u.wings.forEach(o=>{if(o.w)o.w.visible=true})}});
bvWrap('archangel',(g,u)=>{const shards=[];if(u.head){for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.TetrahedronGeometry(.06,0),bvMat(0xffd870,{e:1.2,m:.8}));s.visible=false;u.head.add(s);shards.push(s)}}
  u.bvTick=(m,dt,ph)=>{const t=performance.now()/1000;shards.forEach((s,i)=>{s.visible=ph>=1;const a=t*(.8+ph*.3)+i/6*TAU;s.position.set(Math.cos(a)*.42,.34+Math.sin(t*2+i)*.04,-.12+Math.sin(a)*.42*.3);s.rotation.set(t*2,t*3,0)})}});
bvWrap('keeper',(g,u)=>{u.bvTick=(m,dt,ph)=>{if(u.trings)u.trings.forEach((r,i)=>{r.children[0].rotation.z+=dt*ph*(i?-.5:.5)*(ph>=2?-1:1)})}});
bvWrap('sleeper',(g,u)=>{u.bvTick=(m,dt,ph)=>{if(!u.eyes)return;const k=1+ph*.18;u.eyes.forEach(o=>{const s=o.e.userData.s0||(o.e.userData.s0=o.e.scale.x);o.e.scale.setScalar(s*k)})}});
/* the First God: rings of symbols turning round its eye and heart */
{const _o=AI.firstgod;AI.firstgod=function(m,dt,c){const r=_o(m,dt,c);try{const G=m.G;if(G&&!G.bvRings){G.bvRings=[];[[G.eye&&G.eye.g,3.2],[G.heart&&G.heart.g,2.6]].forEach(([o,R])=>{if(!o)return;for(let i=0;i<3;i++){const ring=new THREE.Group(),tor=new THREE.Mesh(new THREE.TorusGeometry(R+i*.6,.04,4,64),baGlow(i===1?0xffd870:0xff5030));ring.add(tor);
      for(let k=0;k<8;k++){const a=k/8*TAU,sp=new THREE.Sprite(new THREE.SpriteMaterial({map:bbSymTex(['circle','line','triangle'][k%3]),color:0xffc080,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.position.set(Math.cos(a)*(R+i*.6),Math.sin(a)*(R+i*.6),0);sp.scale.setScalar(.7);ring.add(sp)}
      ring.rotation.set(rnd(0,TAU),rnd(0,TAU),0);o.add(ring);G.bvRings.push({ring,sp:(.2+i*.12)*(i%2?-1:1)})}})}
    if(G&&G.bvRings){const ph=m.phase||1;G.bvRings.forEach(o=>{o.ring.rotation.z+=dt*o.sp*ph;o.ring.rotation.x+=dt*o.sp*.3})}}catch(e){}return r}}
/* an open boss is easy to read: stars circle over its head while it is stunned, a gold ring pulses while it takes extra damage */
{const _up=update;update=function(dt){_up(dt);try{const t=performance.now()/1000;for(const m of mobs){if(m.dead||!m.def||!(m.def.boss||m.def.mini)||!m.mesh||m.type==='bkNode')continue;const open=m.stun>0||m._vulnT>0;
  if(open&&!m._stG){const bb=new THREE.Box3().setFromObject(m.mesh),s=m.mesh.scale.y||1,g=new THREE.Group();g.position.y=(bb.max.y-gY(m.x,m.z))/s+.2/s;for(let i=0;i<4;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:bfxSpikeTex(),color:0xffe080,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp.scale.setScalar(.7/s);g.add(sp)}g.userData.r=Math.max(.6,(m.r||1.5)*.55)/s;m.mesh.add(g);m._stG=g}
  if(m._stG){const g=m._stG;g.visible=open;if(open){g.children.forEach((sp,i)=>{const a=t*3+i/4*TAU;sp.position.set(Math.cos(a)*g.userData.r,Math.sin(t*5+i)*.08,Math.sin(a)*g.userData.r);sp.material.rotation=t*4+i});
    if(m._vulnT>0&&Math.random()<.25)afxSoftRing(m.x,m.z,(m.r||1.5)*1.3,0xffd070,.4,{s0:.9,s1:1.15,a:.7})}}}}catch(e){}}}
