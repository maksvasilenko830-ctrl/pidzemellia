/* hv1.js — Tank, Assassin, Archer, Mage, Necromancer rebuilt on the hero kit (hvkit.js), after the user's concept sheet. Visual only. */

/* ---------- shared pieces ---------- */
/* a point on the sculpted scalp (head-unit space): polar th from the crown, ph around (pi/2 = front) */
function hvScalp(th,ph,p,k=1){const v=new THREE.Vector3(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));hvHeadF(v,p);return v.multiplyScalar(k)}
/* flat star / sun emblem */
function hvStarG(n,r0,r1,d){return geo('hvstar'+[n,r0,r1,d],()=>{const s=new THREE.Shape();for(let i=0;i<=n*2;i++){const a=i/(n*2)*TAU+Math.PI/2,r=i%2?r1:r0;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
  const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:d*.5,bevelSize:r1*.07,bevelSegments:1});g.translate(0,0,-d/2);g.computeVertexNormals();return g})}
/* heater shield facing +z, height along y: convex front */
function hvHeaterG(w,h,d,bend){return geo('hvheater'+[w,h,d,bend],()=>{const s=new THREE.Shape(),hw=w/2;s.moveTo(-hw,h*.42);s.quadraticCurveTo(0,h*.5,hw,h*.42);s.lineTo(hw,h*.02);s.bezierCurveTo(hw,-h*.3,hw*.35,-h*.47,0,-h*.58);
  s.bezierCurveTo(-hw*.35,-h*.47,-hw,-h*.3,-hw,h*.02);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:d*.35,bevelSize:d*.5,bevelSegments:2,curveSegments:18});
  g.translate(0,0,-d/2);const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);P.setZ(i,P.getZ(i)+bend*(1-Math.pow(x/hw,2))-bend*.25*Math.pow(y/h,2))}g.computeVertexNormals();return g})}
function hvHeaterRim(w,h,bend,k=1.0){const hw=w/2*k,pts=[];const s=new THREE.Shape();s.moveTo(-hw,h*.42*k);s.quadraticCurveTo(0,h*.5*k,hw,h*.42*k);s.lineTo(hw,h*.02*k);s.bezierCurveTo(hw,-h*.3*k,hw*.35,-h*.47*k,0,-h*.58*k);
  s.bezierCurveTo(-hw*.35,-h*.47*k,-hw,-h*.3*k,-hw,h*.02*k);s.closePath();for(const p of s.getSpacedPoints(80))pts.push([p.x,p.y,bend*(1-Math.pow(p.x/(w/2),2))-bend*.25*Math.pow(p.y/h,2)]);return pts}
/* a sword along +y from the grip (y=0): blade length L, width w; guard, grip, pommel */
function hvSword(par,o){const L=o.L||.95,w=o.w||.06,g=hvG(par,0,0,0);const steel=o.steel||hmMat('metal',0xcfd6de),gold=o.gold||hmMat('gold',0xc9973c),lea=o.grip||hmMat('leather',0x3a2418);
  const bl=geo('hvblade'+[L,w,o.curve||0],()=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,L*.78);s.quadraticCurveTo(-w*.45,L*.93,0,L);s.quadraticCurveTo(w*.45,L*.93,w/2,L*.78);s.lineTo(w/2,0);s.closePath();
    const e=new THREE.ExtrudeGeometry(s,{depth:.004,bevelEnabled:true,bevelThickness:.007,bevelSize:w*.32,bevelSegments:1,curveSegments:8});e.translate(0,0,-.002);if(o.curve){const P=e.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setX(i,P.getX(i)+o.curve*Math.pow(y/L,2))}}e.computeVertexNormals();return e});
  const yb=o.gy||.075;hvM(g,bl,steel,0,yb,0);
  hvM(g,box(w*.16,L*.7,.012),hmMat('dark',0x5a626c),0,yb+L*.38,0,0,0,0,{ink:false,shadow:false});
  hvM(g,hvRBox(o.gw||.22,.026,.04,.01),gold,0,yb-.005,0);for(const s of [-1,1])hvM(g,sph(.02,8),gold,s*(o.gw||.22)/2,yb-.005,0,0,0,0,{ink:false});
  hvM(g,hvRBox(w*1.05,.045,.05,.012),gold,0,yb+.025,0,0,0,0,{ink:false});
  hvM(g,hvLimb(o.gl||.17,.017,.019,1.08,.5,10),lea,0,yb-.02,0);
  hvM(g,sph(.028,10),gold,0,yb-.02-(o.gl||.17)-.012,0,0,0,0,{s:[1,.85,1]});
  return g}
/* layered pauldron on an arm bone (sd -1 left / +1 right) */
function hvPauldron(arm,sd,plate,trim,o={}){const r=o.r||.16,g=hvG(arm,sd*(o.x??.02),o.y??.04,o.z||0,0,0,sd*(o.tilt??.32));
  hvM(g,geo('hvpaul'+r,()=>{const s=new THREE.SphereGeometry(r,20,10,0,TAU,0,Math.PI*.56);s.scale(1.18,.82,1.12);return s}),plate,0,0,0);
  hvM(g,geo('hvpaulT'+r,()=>{const t=new THREE.TorusGeometry(r*1.18,.011,6,28);t.rotateX(Math.PI/2);t.scale(1,1,1.12/1.18);return t}),trim,0,r*.82*Math.cos(Math.PI*.56)*-.9,0,0,0,0,{ink:false,shadow:false});
  for(let k=0;k<(o.lames??3);k++){const rr=r*(1.08-k*.07),y=-.035-k*.055;hvM(g,hvPlate(rr*1.12,rr*1.05,.065,Math.PI*1.25,.01,.05,18),plate,0,y,0,0,sd>0?-Math.PI/2:Math.PI/2,0);
    hvM(g,geo('hvlameT'+rr.toFixed(3),()=>{const t=new THREE.TorusGeometry(1,.008,5,24,Math.PI*1.25);t.rotateX(Math.PI/2);t.rotateY(Math.PI/2+Math.PI*1.25/2);t.scale(rr*1.13,1,rr*1.06);return t}),trim,0,y-.032,0,0,sd>0?-Math.PI/2:Math.PI/2,0,{ink:false,shadow:false})}
  return g}
/* beard: a shell round the jaw on the same skull (head-unit space). Its upper edge runs from the sideburns (side) down to the
   mouth corners (front); the mouth stays open; len pulls the chin hair down, thick gives it volume */
function hvBeardG(key,p,o){return geo('hvbeard'+key,()=>{const N=34,M=12,pw=o.pw??1.62,pos=[],uv=[],idx=[],dirs=[],v=new THREE.Vector3();
  for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){const ph=Math.PI/2-pw+2*pw*j/N,fr=Math.max(0,Math.cos(ph-Math.PI/2)),top=lerp(o.side??1.52,o.front??1.98,Math.pow(fr,2.2)),t=i/M,th=lerp(top,2.95,t);
    v.set(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));dirs.push(v.x,v.y,v.z);hvHeadF(v,p);
    const k=1.02+(o.thick||.08)*Math.min(1,t*1.6)+.03*fr*t;v.multiplyScalar(k);v.y-=(o.len||.2)*t*t*(.35+.65*fr);v.z+=(o.len||.2)*.3*t*fr;pos.push(v.x,v.y,v.z);uv.push(j/N*2.5,1-t)}
  for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,d=c+1,cx=(dirs[a*3]+dirs[d*3])/2,cy=(dirs[a*3+1]+dirs[d*3+1])/2,cz=(dirs[a*3+2]+dirs[d*3+2])/2;
    if(cz>.5&&Math.abs(cx)<(o.mouthW||.19)&&cy>-.49&&cy<-.31)continue;idx.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g})}
function hvMustache(par,mat,key,w=.2,droop=.12){for(const s of [-1,1])hvLock(par,mat,'must'+key+s,[[0,-.305,.92],[s*w*.5,-.33,.9],[s*w,-.36-droop*.4,.82],[s*w*1.15,-.38-droop,.72]],.055,.45,{tip:.015,n:6,m:8,ink:false})}
/* locks round the head from the temples (a0, from the front) to the back (a1 = pi): roots on the scalp, falling to 'end' (head-unit y) */
function hvLocksAround(par,mat,key,p,o){const n=o.n||8;for(let i=0;i<n;i++){const t=i/(n-1),a=lerp(o.a0??1.15,o.a1??Math.PI,t),th=lerp(o.th0??1.1,o.th1??1.5,t);
  for(const s of (t>.999?[1]:[-1,1])){const P0=hvScalp(th,Math.PI/2+s*a,p,o.puff??1.06),out=P0.clone().setY(0).normalize(),wv=(i%2?1:-1)*(o.wave??.05),e=o.end??-1.2,ee=e+(o.endVar??.12)*Math.sin(i*2.3+s);
    hvLock(par,mat,key+i+'_'+s,[P0,P0.clone().addScaledVector(out,.12).setY(P0.y-.2),P0.clone().addScaledVector(out,(o.out??.2)+wv).setY(lerp(P0.y,ee,.45)),P0.clone().addScaledVector(out,(o.out??.2)*.85-wv).setY(lerp(P0.y,ee,.78)),P0.clone().addScaledVector(out,(o.out??.2)*1.1).setY(ee)],o.r||.16,o.flat??.42,{tip:o.tip??.03,tw:.5})}}}
/* the usual layered steel limb pieces for armoured heroes */
function hvArmourLimbs(u,M,plate,trim,o={}){const leg=s=>s<0?u.legL:u.legR,kn=s=>s<0?u.kneeL:u.kneeR,ar=s=>s<0?u.armL:u.armR,el=s=>s<0?u.elbowL:u.elbowR;
  for(const s of [-1,1]){hvM(leg(s),hvLimb(M.thigh,o.thR||.1,o.knR||.075,1.07,.3,16),plate,0,0,0);
    hvM(kn(s),geo('hvknee'+(o.knR||.075),()=>{const g=new THREE.SphereGeometry((o.knR||.075)*1.08,14,10,0,TAU,0,Math.PI*.6);g.rotateX(Math.PI/2);g.scale(1,1.1,.8);return g}),plate,0,.01,.03);
    hvM(kn(s),hvLimb(M.shin,o.shR||.074,o.anR||.056,1.1,.25,16),plate,0,-.01,0);
    hvM(ar(s),hvLimb(M.upper,o.uaR||.075,o.elR||.06,1.05,.3,14),plate,0,0,0);
    hvM(el(s),sph((o.elR||.06)*1.1,12),plate,0,0,0);hvM(el(s),hvLimb(M.fore,o.elR||.06,o.wrR||.05,1.06,.25,14),plate,0,-.01,0);
    hvM(el(s),hvLathe('cuff'+(o.wrR||.05),[[(o.wrR||.05)*1.05,-M.fore*.72],[(o.wrR||.05)*1.55,-M.fore-.02],[(o.wrR||.05)*1.45,-M.fore-.03],[(o.wrR||.05)*.95,-M.fore*.72+.01]],16),trim,0,0,0,0,0,0,{shadow:false})}}
const hvFootH=u=>{u.footL.updateMatrixWorld(true);const v=new THREE.Vector3();u.footL.getWorldPosition(v);const par=u.body.parent;const s=par?par.scale.y:1;return Math.max(.03,(v.y-(par?par.position.y:0))/s)};

/* a dagger pointing +z from the grip */
function hvDagger(par,o={}){const g=hvG(par,0,0,0,Math.PI/2,0,0);hvSword(g,Object.assign({L:.5,w:.05,gw:.12,gl:.11,gy:.05},o));return g}
/* recurve bow, vertical (y), belly toward +z, string behind; tips at +-h */
function hvBow(par,o={}){const h=o.h||.66,g=hvG(par,0,0,0),wood=o.wood||hmMat('wood',0x6a4022),tip=o.tip||hmMat('gold',0xc9973c);
  const pts=[[0,h,-.04],[0,h*.86,.03],[0,h*.55,.1],[0,h*.25,.095],[0,.06,.06],[0,0,.055],[0,-.06,.06],[0,-h*.25,.095],[0,-h*.55,.1],[0,-h*.86,.03],[0,-h,-.04]];
  hvM(g,hvTubeG('bow'+h,pts,t=>lerp(.008,.02,1-Math.abs(t-.5)*2)*(Math.abs(t-.5)<.06?1.4:1),7,44,.7),wood,0,0,0);
  hvM(g,hvLimb(.13,.022,.022,1,.5,10),o.grip||hmMat('leather',0x3a2418),0,.065,.055);
  for(const s of [-1,1])hvM(g,cone(.012,.05,6),tip,0,s*h*1.02,-.045,s>0?0:Math.PI,0,0,{ink:false,shadow:false});
  const str=hvM(g,cyl(.0025,.0025,h*2-.02,4),hmMat('cloth',0xe8e0c8),0,0,-.042,0,0,0,{ink:false,shadow:false});return g}
const hvFletchG=()=>geo('hvfletch',()=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.03,.02);s.lineTo(.03,.1);s.lineTo(0,.12);s.closePath();return new THREE.ShapeGeometry(s)});
/* an arrow along +y from the nock (y=0) */
function hvArrow(par,o={}){const L=o.L||.8,g=hvG(par,0,o.y0??-.08,0);hvM(g,cyl(.006,.006,L,6),hmMat('wood',0x8a6a42),0,L/2,0,0,0,0,{ink:false,shadow:false});
  hvM(g,cone(.016,.07,4),hmMat('metal',0xd0d6dc),0,L+.03,0,0,0,0,{ink:false,shadow:false});
  for(let k=0;k<3;k++)hvM(g,hvFletchG(),hmMat('cloth',o.fl||0xb02a22,{side:true}),0,.02,0,0,k/3*TAU,0,{ink:false,shadow:false});
  return g}
/* a gnarled staff along y from bottom y0 to top y1 */
function hvStaffG(key,y0,y1,r0,r1,seed=3){return geo('hvstaff'+key,()=>{const R=hmRnd(seed),pts=[];const n=9;for(let i=0;i<=n;i++){const t=i/n;pts.push([(R()-.5)*.035*(1-t*.3),lerp(y0,y1,t),(R()-.5)*.035])}
  return hvTubeBuild(pts,t=>lerp(r0,r1,t)*(1+.18*Math.max(0,Math.sin(t*31+seed))),9,40,1)})}
/* a small skull (head-unit sphere sculpt + dark sockets), size s */
function hvSkull(par,bone,dark,x,y,z,s=.06,ry=0){const g=hvG(par,x,y,z,0,ry,0);g.scale.setScalar(s);
  hvM(g,hvHeadGeo('skull',{w:.82,d:.95,jaw:.62,chin:.6,cheek:1.3,brow:1.6}),bone,0,.05,0);
  for(const sd of [-1,1])hvM(g,sph(.2,10),dark,sd*.33,.08,.72,0,0,0,{s:[1,.9,.5],ink:false,shadow:false});hvM(g,sph(.1,8),dark,0,-.18,.82,0,0,0,{s:[1,1.2,.5],ink:false,shadow:false});
  hvM(g,hvRBox(.62,.3,.6,.1),bone,0,-.62,.22);for(let i=0;i<6;i++)hvM(g,box(.06,.1,.04),hmMat('bone',0xf0ead8),(i-2.5)*.1,-.5,.52,0,0,0,{ink:false,shadow:false});return g}
/* a chain of links along a path (static) */
function hvLinks(par,mat,pts,r=.018){const cur=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),L=cur.getLength(),n=Math.max(2,Math.floor(L/(r*1.6))),P=new THREE.Vector3(),T=new THREE.Vector3();
  for(let i=0;i<n;i++){const t=i/(n-1);cur.getPointAt(t,P);cur.getTangentAt(t,T);const m=hvM(par,tor(r,r*.28,TAU,4,10),mat,P.x,P.y,P.z,0,0,0,{ink:false,shadow:false});m.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),T));if(i%2)m.rotateZ(Math.PI/2);m.scale.set(1,1.5,1)}}
const hvHood=(H,p,mat,key,o)=>hvM(H.root,hvHoodG(key,p,o),mat,0,0,0);

/* ======================= 1. ТАНК ======================= */
hvWrap('tank',(g,u)=>{
  hvStrip(g);const M=hvMeasure(u),fh=hvFootH(u);
  const ST=hmMat('dark',0x7c8592),ST2=hmMat('dark',0x9099a5),GD=hmMat('gold',0xc9973c),LE=hmMat('leather',0x5a3822),LE2=hmMat('leather',0x3a2618),RED=hmMat('cloth',0x9a1c20,{side:true}),CAPE=hmMat('cloth',0x7a1c1e,{side:true}),LAME=hvLame(0x7c8592,0xc9973c);
  /* torso: breastplate split at the waist, a sun on the chest */
  const cy=-(u.chest.position.y+u.spine.position.y)+.02;
  hvM(u.chest,hvTorsoG('tank',{h:.76,waist:.205,chestW:.31,waistD:.165,chestD:.215,pec:.32,back:.86,shDrop:1.1}),ST,0,cy,0);
  hvM(u.chest,hvStarG(16,.15,.065,.014),GD,0,.1,.262,-.1,0,0);hvM(u.chest,sph(.045,14),GD,0,.1,.272,0,0,0,{s:[1,1,.55]});hvM(u.chest,hvTubeG('tkcirc',Array.from({length:33},(_,i)=>{const a=i/32*TAU;return [Math.cos(a)*.16,.1+Math.sin(a)*.16,.255-.03*Math.pow(Math.cos(a),2)]}),()=>.008,5,64),GD,0,0,0,-.1,0,0,{ink:false,shadow:false});for(let k=0;k<3;k++)hvM(u.chest,hvBand(.215+k*.008,.172+k*.008,.012,.006,30,'tkab'+k),GD,0,cy+.13+k*.07,0,0,0,0,{ink:false,shadow:false});
  hvM(u.chest,hvBand(.29,.2,.018,.014,30,'tk1'),GD,0,.3,0,0,0,0,{ink:false,shadow:false});
  hvM(u.chest,hvBand(.23,.18,.02,.012,30,'tk2'),GD,0,cy+.06,0,0,0,0,{ink:false,shadow:false});
  /* gorget and the red scarf */
  hvM(u.chest,hvBand(.16,.14,.09,.03,24,'tkg'),ST2,0,.37,-.005);hvM(u.chest,hvBand(.165,.145,.014,.01,24,'tkg2'),GD,0,.33,-.005,0,0,0,{ink:false,shadow:false});
  hvM(u.chest,geo('tkscarf',()=>{const t=new THREE.TorusGeometry(.15,.055,10,26);t.rotateX(Math.PI/2);t.scale(1,1.1,.9);return t}),RED,0,.43,.0,-.12,0,0);
  hvChain(u,u.chest,RED,{pts:[[.07,.42,.14],[.1,.34,.2],[.11,.25,.22],[.11,.15,.23],[.1,.06,.22]],r:t=>lerp(.05,.035,t),n:7,m:12,flat:.38,stiff:.5,grav:7,avoid:[{o:u.chest,x:0,y:.12,z:0,r:.24}]});
  /* hips: faulds in three lames that the legs push, a belt */
  for(let k=0;k<3;k++)hvSkirt(u,LAME,{top:.08-k*.085,len:.115,rx:.255+k*.012,rz:.205+k*.012,flare:1.07,rows:3,seg:30,legR:.11,rep:1});
  hvM(u.spine,hvBand(.225,.185,.055,.02,30,'tkbelt'),LE,0,.02,0);hvBuckle(u.spine,GD,0,.02,.19,1.4);
  hvPouch(u.spine,LE2,GD,-.2,-.02,.09,1.1,-.7);hvPouch(u.spine,LE2,GD,.21,-.02,.07,1,.8);
  /* limbs: cuisses, poleyns, greaves, rerebraces, couters, vambraces; sabatons and gauntlets */
  hvArmourLimbs(u,M,ST,GD,{thR:.105,knR:.08,shR:.078,anR:.058,uaR:.08,elR:.064,wrR:.054});
  for(const s of [-1,1]){const kn=s<0?u.kneeL:u.kneeR,ft=s<0?u.footL:u.footR;hvM(kn,hvBand(.06,.06,.012,.008,16,'tkgr'),GD,0,-M.shin*.8,0,0,0,0,{ink:false,shadow:false});
    hvBoot(ft,ST2,{s:1.2,h:fh,sole:LE2});hvM(ft,hvRBox(.12,.05,.14,.02),ST,0,fh*.2,.1,-.25,0,0)}
  const pa=[hvPauldron(u.armL,-1,ST,GD,{r:.17,tilt:.35}),hvPauldron(u.armR,1,ST,GD,{r:.17,tilt:.35})];
  for(const s of [-1,1])hvHand(s<0?u.handL:u.handR,ST,s,{grip:true,glove:ST2,s:1.15});
  /* passive spikes (hidden until stacks show them) */
  const spikes=[];for(const [i,pd] of pa.entries()){const s=i?1:-1;for(let k=0;k<3;k++){const sp=hvM(pd,cone(.022,.16,6),hmMat('metal',0xd8dee6),s*(.04+k*.05),.11-k*.02,-.04+k*.05,0,0,-s*(.4+k*.15),{ink:false});sp.visible=false;spikes.push(sp)}}
  /* head: weathered face, dark wavy hair to the neck, full beard */
  const HP={w:.8,d:.93,jaw:.76,chin:1.15,cheek:1.15,brow:1.35};
  const H=hvHead(u,{key:'tank',size:.142,y:.1,z:.03,skin:0xc08a66,shape:HP,face:{skin:0xc08a66,eye:0x5a3a1c,brow:0x22160e,stubble:0x2a1c12,look:'stern',scar:true},neckY:.12,neckW:1.25});
  const HM_=hvHair(0x4a3020);hvM(H.root,hvHairCap('tank',HP,{front:1.0,side:1.5,back:2.25,puff:1.09,lift:.08,part:1}),HM_,0,0,0,0,0,0,{ink:false,shadow:false});for(let i=0;i<5;i++){const a=(i-2)*.32;const P0=hvScalp(.5,Math.PI/2+a,HP,1.12);hvLock(H.root,HM_,'tkf'+i,[P0,P0.clone().multiplyScalar(1.08).setY(P0.y+.06),hvScalp(1.02,Math.PI/2+a*1.25,HP,1.14),hvScalp(Math.abs(a)<.4?1.08:1.2,Math.PI/2+a*1.8+(a>=0?.42:-.42),HP,1.1)],.2,.38,{tip:.04})}
  hvLocksAround(H.root,HM_,'tk',HP,{a0:1.15,a1:3.14,n:8,th0:1.1,th1:1.5,end:-1.22,r:.17,wave:.06,out:.22});
  hvM(H.root,hvBeardG('tank',HP,{len:.3,thick:.1,side:1.5,front:2.0}),HM_,0,0,0,0,0,0,{ink:false,shadow:false});hvMustache(H.root,HM_,'tk',.2,.12);
  /* cape */
  hvCape(u,CAPE,{w:.62,wb:.92,len:1.22,top:.34,z:-.2,segX:12,segY:12,flare:.9,fold:.03,folds:5});for(const s of [-1,1]){hvM(u.chest,sph(.035,10),GD,s*.27,.33,-.17,0,0,0,{s:[1,1,.6]})}
  /* shield: heater with a steel rim, gold sun and rivets (in the same frame, so every shield effect still applies) */
  if(u.shieldIn){u.shieldIn.children.slice().forEach(c=>{if(!c.userData.hv)u.shieldIn.remove(c)});const sg=hvG(u.shieldIn,0,0,0,-Math.PI/2,0,0);sg.scale.setScalar(1/.82*1.04);
    const W=.94,Ht=1.22,B=.09;hvM(sg,hvHeaterG(W,Ht,.035,B),hmMat('dark',0x2c3440),0,0,0);
    hvM(sg,hvTubeG('tkrim',hvHeaterRim(W,Ht,B,1.0).map(p=>[p[0],p[1],p[2]+.03]),()=>.026,6,160,1),GD,0,0,0);
    hvM(sg,hvStarG(16,.3,.13,.03),GD,0,.04,B+.05);hvM(sg,sph(.08,16),GD,0,.04,B+.055,0,0,0,{s:[1,1,.6]});
    hvM(sg,hvTubeG('tkring',Array.from({length:41},(_,i)=>{const a=i/40*TAU;return [Math.cos(a)*.36,.04+Math.sin(a)*.36,B+.03-.02*Math.pow(Math.cos(a),2)]}),()=>.012,5,80,1),GD,0,0,0,0,0,0,{ink:false});
    hvRivets(sg,ST2,hvHeaterRim(W,Ht,B,.92).filter((_,i)=>i%5===0).map(p=>[p[0],p[1],p[2]+.045]),.016);
    for(let k=0;k<4;k++){const a=k/4*TAU+.4,sp=hvM(sg,cone(.03,.18,6),hmMat('metal',0xd8dee6),Math.cos(a)*.38,.04+Math.sin(a)*.42,B+.03,Math.PI/2,0,0,{ink:false});sp.visible=false;spikes.push(sp)}
    u.tkShield=sg}
  u.tkSpikes=spikes;
  /* longsword in the right fist */
  if(u.weapon)hvSword(u.weapon,{L:1.02,w:.068,gw:.26,gl:.17,gy:.07});
});

/* ======================= 2. ВБИВЦЯ ======================= */
hvWrap('assassin',(g,u)=>{
  hvStrip(g);const LE=hmMat('leather',0x4a3c3c),LE2=hmMat('leather',0x30272a),CL=hmMat('cloth',0x2c2a31),RED=hmMat('cloth',0x6e1018,{side:true}),RED2=hmMat('cloth',0x4a0a12,{side:true}),MT=hmMat('metal',0xc8ced6),DK=hmMat('dark',0x5a5458);
  const B=hvBody(u,{key:'as',sh:[.24,.14],T:{h:.62,waist:.158,chestW:.212,waistD:.128,chestD:.152,pec:.2},mats:{torso:LE,pel:CL,thigh:CL,shin:CL,boot:LE2,upper:CL,fore:LE,hand:LE2,cuff:LE2,sole:LE2},grip:[true,true],bootH:.62,L:{th:.09,kn:.062,an:.044,ua:.06,el:.05,wr:.038,del:.07}});
  const cy=B.cy;
  /* leather plates on the jerkin, crimson piping */
  for(let k=0;k<3;k++)hvM(u.chest,hvBand(.18+k*.012,.142+k*.01,.05,.012,30,'asp'+k),k%2?LE2:LE,0,cy+.2+k*.09,0);
  hvM(u.chest,hvBand(.22,.168,.012,.008,30,'aspipe'),RED,0,cy+.43,0,0,0,0,{ink:false,shadow:false});
  for(const s of [-1,1])hvPauldron(s<0?u.armL:u.armR,s,LE2,RED,{r:.095,tilt:.3,lames:2});
  /* bandolier of throwing knives, belt with a crimson sash */
  hvStrap(u.chest,LE2,'asband',[[.17,.18,.1],[.08,.1,.16],[-.06,-.05,.155],[-.16,-.2,.11]],.034,.008);
  for(let k=0;k<4;k++){const t=k/3,x=lerp(.1,-.1,t),y=lerp(.11,-.1,t);hvM(u.chest,box(.022,.08,.006),MT,x,y,.166,0,0,.6,{ink:false,shadow:false})}
  hvM(u.spine,hvBand(.16,.13,.06,.016,28,'assash'),RED2,0,.0,0);hvM(u.spine,hvBand(.165,.135,.025,.01,28,'asbelt'),LE2,0,-.03,0);hvBuckle(u.spine,DK,0,-.03,.135,1);
  hvChain(u,u.spine,RED2,{pts:[[.11,-.01,.12],[.13,-.1,.13],[.14,-.2,.12]],r:t=>lerp(.032,.024,t),flat:.35,stiff:.6,grav:8,avoid:[{o:u.legR,x:0,y:-.12,z:0,r:.1}]});
  hvPouch(u.spine,LE2,DK,-.15,-.04,.06,.9,-.8);
  /* tattered coat tails, open at the front */
  hvSkirt(u,LE2,{top:.03,len:.56,rx:.18,rz:.15,flare:1.34,open:1.45,jag:.22,rows:8,seg:30,legR:.1,slit:.3,slitFrom:.3});
  /* knee guards, bracer studs */
  for(const s of [-1,1]){hvM(s<0?u.kneeL:u.kneeR,sph(.064,10,),LE,0,.0,.025,0,0,0,{s:[1,1.1,.7]});const el=s<0?u.elbowL:u.elbowR;for(let k=0;k<3;k++)hvM(el,sph(.008,6),DK,0,-.12-k*.06,.05,0,0,0,{ink:false,shadow:false})}
  /* crimson cowl over the shoulders */
  hvMantle(u.chest,RED,'as',{r0:.1,r1:.27,y0:.27,h:.24,dz:.8});
  /* head: hood, black mask over the nose and mouth, sharp eyes */
  const HP={w:.78,d:.92,jaw:.68,chin:1.05,cheek:1.05,brow:1.25};
  const H=hvHead(u,{key:'as',size:.128,skin:0xb08464,shape:HP,face:{skin:0xb08464,eye:0x3a2a1e,brow:0x18120e,look:'stern',mask:0x1a171a,dark:.12}});
  hvM(H.root,hvHairCap('as',HP,{front:1.0,side:1.5,back:2.2,puff:1.06}),hvHair(0x1a1414),0,0,0);
  hvM(H.root,hvBeardG('asmask',HP,{len:.04,thick:.05,side:1.6,front:1.86,mouthW:0}),CL,0,0,0,0,0,0,{ink:false,shadow:false});
  hvHood(H,HP,hmMat('cloth',0x1c1a1e,{side:true}),'as',{open:1.02,k:1.3,peak:.32,low:-1.7});
  hvCape(u,hmMat('cloth',0x2a2228,{side:true}),{w:.34,wb:.5,len:.72,top:.24,z:-.15,segX:8,segY:10,fold:.02,folds:3});
  /* two different daggers */
  if(u.weapon)hvDagger(u.weapon,{L:.5,w:.052,gw:.12,gl:.1,curve:.02,gold:DK});
  if(u.weapon2)hvDagger(u.weapon2,{L:.42,w:.045,gw:.1,gl:.1,curve:-.03,gold:hmMat('dark',0x6a1018)});
});

/* ======================= 3. ЛУЧНИЦЯ ======================= */
hvWrap('archer',(g,u)=>{
  hvStrip(g,c=>u.nock&&c.parent===u.nock&&false);const GR=hmMat('cloth',0x3a5a2e),GR2=hmMat('cloth',0x2e4a26,{side:true}),LE=hmMat('leather',0x5c3a24),LE2=hmMat('leather',0x3e2818),GD=hmMat('gold',0xc9973c);
  const B=hvBody(u,{key:'ar',sh:[.205,.14],T:{h:.6,waist:.118,chestW:.17,waistD:.1,chestD:.13,pec:.42,back:.86,hipW:.175},mats:{torso:GR,pel:LE,thigh:LE,shin:LE,boot:LE2,upper:GR,fore:LE,hand:LE2,cuff:LE2,sole:LE2},grip:[true,false],bootH:.75,
    L:{th:.095,kn:.06,an:.04,ua:.054,el:.044,wr:.033,del:.062}});const cy=B.cy;
  /* leather corset with lacing over the green tunic, a pauldron on the bow arm */
  hvM(u.chest,hvBand(.13,.11,.2,.014,28,'arcor'),LE,0,cy+.16,0);for(let k=0;k<4;k++)hvM(u.chest,box(.05,.004,.004),hmMat('cloth',0xd8c8a0),0,cy+.1+k*.04,.112,0,0,0,{ink:false,shadow:false});
  hvPauldron(u.armL,-1,LE,GD,{r:.09,tilt:.3,lames:2});
  /* short tunic skirt and a belt with pouches */
  hvSkirt(u,GR,{top:.05,len:.24,rx:.145,rz:.122,flare:1.28,rows:4,seg:28,legR:.084});
  hvM(u.spine,hvBand(.135,.112,.03,.012,26,'arbelt'),LE2,0,-.02,0);hvBuckle(u.spine,GD,0,-.02,.112,.9);hvPouch(u.spine,LE2,GD,.13,-.05,.06,.8,.9);hvPouch(u.spine,LE2,GD,-.12,-.05,.07,.7,-.9);
  /* green cloak: hood down round the shoulders, cape behind */
  hvMantle(u.chest,GR2,'ar',{r0:.1,r1:.22,y0:.24,h:.2,dz:.82});hvM(u.chest,geo('arcowl',()=>{const t=new THREE.TorusGeometry(.11,.055,10,24);t.rotateX(Math.PI/2);return t}),GR2,0,.25,-.02);
  hvCape(u,GR2,{w:.36,wb:.62,len:1.0,top:.24,z:-.14,segX:10,segY:12,fold:.025,folds:4});hvM(u.chest,sph(.022,10),GD,.1,.25,.1,0,0,0,{ink:false});
  /* quiver on the back with arrows */
  const q=hvG(u.chest,.08,.02,-.17,.1,0,-.35);hvM(q,hvLimb(.42,.055,.05,1,.5,12),LE,0,.2,0);hvM(q,hvBand(.057,.057,.02,.006,14,'qv'),GD,0,.18,0,0,0,0,{ink:false,shadow:false});
  for(let k=0;k<6;k++){const a=k/6*TAU;const ar=hvG(q,Math.cos(a)*.025,.16,Math.sin(a)*.025,rnd(-.06,.06),0,rnd(-.06,.06));hvM(ar,cyl(.005,.005,.12,5),hmMat('wood',0x8a6a42),0,.06,0,0,0,0,{ink:false,shadow:false});
    for(let f=0;f<3;f++)hvM(ar,hvFletchG(),hmMat('cloth',k%2?0xb02a22:0xe8e0d0,{side:true}),0,.08,0,0,f/3*TAU,0,{ink:false,shadow:false})}
  hvStrap(u.chest,LE2,'arq',[[.17,.2,.08],[.05,.08,.135],[-.08,-.08,.128],[-.15,-.22,.08]],.026,.007);
  /* head: freckles, green eyes, copper hair and a long braid */
  const HP={w:.76,d:.9,jaw:.6,chin:.9,cheek:1.1,brow:.9};
  const H=hvHead(u,{key:'ar',size:.122,skin:0xe6b694,shape:HP,face:{skin:0xe6b694,eye:0x3c8a44,brow:0x8a3a1a,fem:1,blush:0xe08070,lips:0xb04a44,
    paint:(g,P)=>{const r=hmRnd(9);for(let i=0;i<70;i++){const x=(r()-.5)*.6,y=-.05-r()*.22;if(Math.abs(x)<.08&&y>-.1)continue;const [px,py]=P(x,y);g.fillStyle='rgba(150,80,40,.45)';g.beginPath();g.arc(px,py,1.4+r()*1.4,0,TAU);g.fill()}}}});
  const HA=hvHair(0xa4461e);hvM(H.root,hvHairCap('ar',HP,{front:.98,side:1.42,back:2.15,puff:1.1,lift:.06,part:1}),HA,0,0,0,0,0,0,{ink:false,shadow:false});
  hvLocksAround(H.root,HA,'ar',HP,{a0:1.05,a1:1.9,n:4,th0:1.0,th1:1.25,end:-.75,r:.15,wave:.05,out:.14});
  for(let i=0;i<4;i++){const a=(i-1.5)*.3,P0=hvScalp(.55,Math.PI/2+a,HP,1.12);hvLock(H.root,HA,'arf'+i,[P0,hvScalp(.95,Math.PI/2+a*1.2,HP,1.16),hvScalp(1.2,Math.PI/2+a*1.5+(a>0?.35:-.35),HP,1.12)],.17,.36,{tip:.04})}
  hvChain(u,H.root,HA,{pts:[[.1,-.25,-.85],[.25,-.9,-.85],[.38,-1.6,-.55],[.45,-2.3,-.1],[.5,-3.0,.35],[.5,-3.7,.6],[.48,-4.4,.65]],r:t=>lerp(.13,.07,t)*(1+.22*Math.abs(Math.sin(t*30))),n:8,m:40,stiff:.3,grav:8,
    avoid:[{o:u.chest,x:0,y:.12,z:.02,r:.19},{o:u.armL,x:0,y:-.05,z:0,r:.07}]});
  /* bow and the drawn arrow */
  if(u.weapon)hvBow(u.weapon,{h:.66});
  if(u.nock){hvArrow(u.nock,{L:.8,y0:-.08})}
});

/* ======================= 4. МАГ ======================= */
hvWrap('mage',(g,u)=>{
  hvStrip(g);const PU=hmMat('cloth',0x3c2468),PU2=hmMat('cloth',0x2a1848),ROBE=hvTrimCloth(0x3c2468,0xc9a24a,{edges:1,dots:1}),INNER=hvTrimCloth(0x2a1848,0xc9a24a,{hem:.7}),GD=hmMat('gold',0xc9a24a),LE=hmMat('leather',0x3a2418);
  const B=hvBody(u,{key:'mg',sh:[.235,.14],T:{h:.62,waist:.16,chestW:.2,waistD:.13,chestD:.145,pec:.12},mats:{torso:PU,pel:PU2,thigh:PU2,shin:PU2,boot:hmMat('leather',0x2a1e1a),upper:PU,fore:PU,hand:hvSkin(0xd8ae8c),sole:LE},grip:[false,true],bootH:.4});
  const cy=B.cy;
  /* long robe open at the front over a darker inner robe; the legs push both */
  hvSkirt(u,INNER,{top:.06,len:.84,rx:.165,rz:.145,flare:1.42,rows:10,seg:30,legR:.088,rep:3});
  hvSkirt(u,ROBE,{top:.07,len:.86,rx:.172,rz:.152,flare:1.58,open:.55,rows:10,seg:32,legR:.09,rep:1});
  /* bell sleeves with gold hems, a high collar, a belt with a violet gem */
  for(const s of [-1,1]){const el=s<0?u.elbowL:u.elbowR;hvM(el,hvLathe('mgsl',[[.052,.02],[.07,-.12],[.105,-.26],[.125,-.33],[.12,-.345],[.055,-.06]],18),ROBE,0,0,0)}
  hvM(u.chest,hvLathe('mgcol',[[.1,.2],[.118,.26],[.126,.3],[.12,.31],[.104,.25],[.092,.2]],24,v=>{if(v.z>0)v.z*=.6}),PU2,0,0,-.01);
  hvM(u.chest,hvBand(.21,.16,.02,.01,30,'mgtrim'),GD,0,.15,0,0,0,0,{ink:false,shadow:false});
  hvMantle(u.chest,PU,'mg',{r0:.1,r1:.25,y0:.24,h:.22,dz:.8});
  hvM(u.spine,hvBand(.17,.14,.045,.014,28,'mgbelt'),LE,0,-.02,0);hvM(u.spine,hvRBox(.06,.05,.02,.01),GD,0,-.02,.142);hvM(u.spine,oct(.022),hmMat('crystal',0x9a50ff,{ei:.9}),0,-.02,.155,0,0,0,{ink:false});
  hvLinks(u.spine,GD,[[-.12,-.04,.1],[-.06,-.1,.13],[.02,-.11,.14],[.1,-.07,.11]],.012);
  /* head: old, pale blue eyes, long grey hair and beard */
  const HP={w:.78,d:.92,jaw:.7,chin:1,cheek:1.15,brow:1.4};
  const H=hvHead(u,{key:'mg',size:.128,skin:0xd8ae8c,shape:HP,face:{skin:0xd8ae8c,eye:0x7aa6d6,brow:0xc8c8cc,age:1,look:'stern'}});
  const GH=hvHair(0xb8b8c0);hvM(H.root,hvHairCap('mg',HP,{front:.95,side:1.56,back:2.3,puff:1.08,lift:.06}),GH,0,0,0,0,0,0,{ink:false,shadow:false});
  hvLocksAround(H.root,GH,'mg',HP,{a0:1.5,a1:3.14,n:7,th0:1.2,th1:1.55,end:-2.1,r:.17,wave:.07,out:.24,endVar:.3});
  hvM(H.root,hvBeardG('mg',HP,{len:1.25,thick:.12,side:1.62,front:2.02}),GH,0,0,0,0,0,0,{ink:false,shadow:false});hvMustache(H.root,GH,'mg',.22,.3);
  for(const s of [-1,1])hvM(H.root,hvTubeG('mgbrow'+s,[[s*.14,.24,.86],[s*.32,.28,.8],[s*.5,.24,.68]],t=>lerp(.05,.03,t),5,8,.5),GH,0,0,0,0,0,0,{ink:false,shadow:false});
  /* staff: gnarled wood, gold bands, a claw crown holding the violet crystal */
  if(u.weapon){const W=u.weapon;hvM(W,hvStaffG('mg',-1.0,1.18,.03,.026,5),hmMat('wood',0x4a2e1c),0,0,0);for(const y of [.3,.9,1.12])hvM(W,hvBand(.034,.034,.03,.008,12,'mgsb'),GD,0,y,0,0,0,0,{ink:false,shadow:false});
    for(let k=0;k<4;k++){const a=k/4*TAU;hvM(W,hvTubeG('mgclaw',[[0,1.15,0],[.06,1.22,0],[.09,1.32,0],[.05,1.42,0]],t=>lerp(.016,.006,t),5,10),GD,0,0,0,0,a,0)}
    if(u.orb){u.orb.traverse(c=>{if(c.isMesh&&!c.userData.hv){c.geometry=HVK.empty;c.userData.hvHid=1}});hvM(u.orb,oct(.09),hmMat('crystal',0xa060ff,{ei:1.1}),0,0,0,0,.4,0,{s:[1,1.6,1]})}}
});

/* ======================= 5. НЕКРОМАНТ ======================= */
hvWrap('necro',(g,u)=>{
  hvStrip(g);const BK=hmMat('cloth',0x1a181e,{side:true}),BK2=hmMat('cloth',0x26222a),LE=hmMat('leather',0x2a2224),BN=hmMat('bone',0xd8d0b8),DK=hmMat('dark',0x4a4a52),VOID=new THREE.MeshBasicMaterial({color:0x040306});CACHED.add(VOID);
  const B=hvBody(u,{key:'nc',sh:[.235,.14],T:{h:.62,waist:.158,chestW:.21,waistD:.13,chestD:.15,pec:.08},mats:{torso:BK2,pel:BK2,thigh:BK2,shin:BK2,boot:LE,upper:BK2,fore:BK2,hand:hvSkin(0x9aa69e),sole:LE},grip:[false,true],bootH:.45,
    L:{th:.088,kn:.06,an:.042,ua:.062,el:.05,wr:.036,del:.072}});const cy=B.cy;
  /* long tattered robe, chains across the chest, skull on the shoulder */
  hvSkirt(u,BK,{top:.06,len:.86,rx:.16,rz:.14,flare:1.55,rows:10,seg:32,legR:.086,jag:.3,seed:11});
  hvLinks(u.chest,DK,[[-.19,.2,.06],[-.08,.08,.15],[.05,-.04,.15],[.17,-.18,.1]],.016);hvLinks(u.chest,DK,[[.19,.2,.06],[.1,.12,.14],[0,.06,.15]],.014);
  hvSkull(u.armL,BN,VOID,-.02,.06,0,.075,-.4);hvPauldron(u.armR,1,LE,DK,{r:.085,tilt:.3,lames:2});
  hvM(u.spine,hvBand(.15,.125,.04,.012,26,'ncbelt'),LE,0,-.02,0);hvSkull(u.spine,BN,VOID,0,-.02,.13,.045,0);
  hvLinks(u.spine,DK,[[.08,-.04,.11],[.13,-.14,.1],[.15,-.26,.08]],.012);
  hvMantle(u.chest,BK,'nc',{r0:.1,r1:.27,y0:.25,h:.26,dz:.82});
  /* head: deep hood, grey skin, green glowing eyes */
  const HP={w:.76,d:.92,jaw:.6,chin:1.05,cheek:.7,brow:1.5};
  const H=hvHead(u,{key:'nc',size:.126,skin:0x5e6a64,shape:HP,face:{skin:0x5e6a64,eye:0x40ff90,glow:0x40ff90,glowI:2.4,brow:0x2a302a,look:'stern',dark:.3}});
  hvHood(H,HP,hmMat('cloth',0x141216,{side:true}),'nc',{open:.98,k:1.34,peak:.4,low:-1.8});
  /* staff: dark wood with bone rings, a skull with a green flame on top */
  if(u.weapon){const W=u.weapon;hvM(W,hvStaffG('nc',-.95,1.35,.028,.024,8),hmMat('wood',0x2a201c),0,0,0);for(const y of [.2,.7,1.25])hvM(W,hvBand(.032,.032,.03,.008,12,'ncsb'),BN,0,y,0,0,0,0,{ink:false,shadow:false});
    hvSkull(W,BN,hvGlow(0x30ff80,2),0,1.43,0,.08,0)}
});
