/* =====================================================================
   THE ARCHMAGE — sculpted model (js/hg_mage.js) with its own movement.
   The game's old joints (u.hips, u.armL ...) stay in place, so every other system keeps working; here they get a new pose:
   - springs on the whole body: wind-up, overshoot, settle; one pose per act (staff, throw, beam, breath, ascension ...);
   - hands and staff by inverse kinematics; the staff is held in the closed hand and stands on the ground at rest;
   - real steps: a planted foot stays where it was put in any direction of movement;
   - robe, cape, sleeves and beard are simulated; the cape is kept outside the robe.
   Visual only: stats, damage, timings and hitboxes are untouched.
   ===================================================================== */
const MG={X:new THREE.Vector3(1,0,0),D:new THREE.Vector3(0,-1,0),v:[...Array(14)].map(()=>new THREE.Vector3()),q:[...Array(8)].map(()=>new THREE.Quaternion()),m:[...Array(5)].map(()=>new THREE.Matrix4()),live:new Set()};
const mgE=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)},mgL=(a,b,k)=>a+(b-a)*k;
/* ---------- material: painted texture, rim light, flash, glow boost ---------- */
function mgMat(m){const env=typeof ENVTEX!=='undefined'&&ENVTEX;['map','emissiveMap','normalMap','metalnessMap','roughnessMap'].forEach(n=>{const t=m[n];if(t){t.encoding=THREE.LinearEncoding;t.anisotropy=4}});
  m.vertexColors=true;if(env){m.envMap=env;m.envMapIntensity=1.05}m.metalness=.92;m.roughness=1;m.emissive=new THREE.Color(1,1,1);m.emissiveIntensity=1.05;m.color.setScalar(.95);
  m.userData={rim:.42,paint:.08,uFl:{value:0},uFlC:{value:new THREE.Color(1,1,1)},uHeat:{value:1}};
  m.onBeforeCompile=function(sh){if(typeof artPatch==='function')artPatch(sh,this);const U=this.userData;sh.uniforms.uFl=U.uFl;sh.uniforms.uFlC=U.uFlC;sh.uniforms.uHeat=U.uHeat;
    sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uFl,uHeat;uniform vec3 uFlC;\nvoid main() {').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=uHeat;')
      .replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,uFlC,uFl);')};
  m.customProgramCacheKey=()=>'mage3'+(m.skinning?1:0);if(typeof _polished!=='undefined')_polished.add(m);m.needsUpdate=true;return m}

/* ---------- poses. All positions in metres in the body's frame: x right (staff side), y up from the ground, z forward ---------- */
const MGP={
  rest:{P:[0,0,0],hr:[0,0,0],sp:[.02,0,0],ch:[0,0,0],hd:[.03,0,0],R:[.40,1.10,.17],S:[.05,1,.02],L:[-.31,1.10,.27],Lf:[.10,.12,1],Lp:[.05,1,-.10],c:[.45,.35]},
  run:{P:[0,-.05,.02],sp:[.17,0,0],hd:[-.10,0,0],R:[.37,1.06,.10],S:[.14,.86,.50],L:[-.36,1.02,.10],Lf:[-.05,-.62,.6],Lp:[1,-.1,.1],c:[.7,.4]},
  thrustW:{sp:[-.10,-.35,0],R:[.42,1.32,-.06],S:[.15,1,-.28],L:[-.30,1.15,.35]},
  thrust:{P:[0,-.05,.08],sp:[.20,-.42,0],hd:[-.05,.25,0],R:[.20,1.30,.52],S:[-.12,.72,.72],L:[-.42,1.05,-.10],Lf:[-.3,-.6,-.2],Lp:[1,0,0],c:[.6,.4]},
  palm:{P:[0,-.04,.07],sp:[.16,.50,0],hd:[-.03,-.35,0],L:[-.06,1.40,.58],Lf:[.05,.85,.45],Lp:[0,-.4,1],c:[.1,.05],R:[.46,1.06,-.06],S:[.18,1,-.10]},
  sweepW:{sp:[0,-.50,0],R:[.52,1.35,.08],S:[.55,.8,-.1]},
  sweep:{P:[0,-.03,.05],sp:[.12,.45,0],hd:[0,-.3,0],R:[.12,1.30,.50],S:[-.55,.62,.55],L:[-.44,1.20,.05],Lf:[-.7,.1,.3],Lp:[0,1,0],c:[.2,.1]},
  gather:{P:[0,-.06,-.05],sp:[-.26,-.50,-.06],hd:[.10,.35,0],L:[-.36,1.84,-.10],Lf:[-.1,.85,-.45],Lp:[.1,.45,.9],c:[.35,.2],R:[.42,1.14,.24],S:[.1,1,.16]},
  hurl:{P:[0,-.10,.14],sp:[.36,.55,.05],hd:[-.20,-.35,0],L:[.04,1.22,.60],Lf:[.1,-.35,.95],Lp:[0,-1,-.3],c:[.05,.0],R:[.48,1.04,-.12],S:[.22,1,-.22]},
  beam:{P:[0,-.13,-.05],sp:[.10,.46,0],ch:[0,.10,0],hd:[.06,-.48,0],R:[.17,1.07,-.03],S:[-.15,.13,1],on:1,c:[1.25,.8]},
  inhale:{P:[0,.02,-.06],sp:[-.28,0,0],hd:[-.38,0,0],L:[-.30,1.30,.28],Lf:[.2,.7,.5],Lp:[.3,.3,-1],R:[.50,1.18,-.10],S:[.4,.9,-.25]},
  breath:{P:[0,-.10,.10],sp:[.34,.10,0],hd:[-.22,-.06,0],L:[-.20,1.42,.44],Lf:[.35,.35,.85],Lp:[.9,-.1,-.35],c:[.35,.2],R:[.54,1.12,-.22],S:[.5,.82,-.42]},
  asc:{P:[0,.02,0],hr:[.05,0,0],sp:[-.10,0,0],hd:[-.12,0,0],L:[-.62,1.56,.18],Lf:[-.65,.35,.35],Lp:[.2,1,.1],c:[.2,.1],R:[.58,1.42,.14],S:[.30,1,.02]},
  callW:{sp:[-.24,-.2,0],hd:[-.2,0,0],R:[.40,1.78,.02],S:[.05,1,-.15],L:[-.55,1.75,.10],Lf:[-.2,.9,.1],Lp:[.3,.2,1]},
  call:{P:[0,-.05,.05],sp:[.30,.15,0],hd:[.12,-.1,0],R:[.30,1.36,.46],S:[-.08,.62,.78],L:[-.26,1.18,.58],Lf:[0,-.6,.8],Lp:[0,-.9,-.5],c:[.05,0]},
  mana0:{P:[0,.02,0],sp:[-.12,0,0],hd:[-.25,0,0],R:[.34,1.42,.26],S:[0,1,0],L:[-.18,1.52,.34],Lf:[.3,.9,.2],Lp:[.9,0,.3]},
  mana1:{P:[0,-.10,.02],sp:[.16,0,0],hd:[.05,0,0],R:[.33,1.06,.28],S:[0,1,0],L:[-.06,1.34,.27],Lf:[.95,.1,.1],Lp:[0,0,-1],c:[.3,.2]},
  hit:{P:[0,-.04,-.07],sp:[-.30,.12,.05],hd:[.30,0,.1],L:[-.42,1.30,.25],R:[.46,1.12,.10],S:[.25,1,.1]},
  win:{sp:[-.12,0,0],hd:[-.25,0,0],R:[.40,1.72,.12],S:[.05,1,.02],L:[-.52,1.35,.20],Lf:[-.6,.5,.4],Lp:[.2,1,0]},
  dash:{P:[0,-.14,.12],sp:[.42,0,0],hd:[-.32,0,0],R:[.46,1.0,-.22],S:[.3,.45,.8],L:[-.46,1.05,-.25],Lf:[-.3,-.5,-.7],Lp:[1,0,0]},
  beardA:{sp:[.05,.05,0],hd:[.10,.12,.05],L:[-.03,1.44,.245],Lf:[.55,.80,-.1],Lp:[.1,-.1,-1],c:[.75,.5]},
  beardB:{sp:[.06,.05,0],hd:[.14,.10,.04],L:[-.02,1.22,.30],Lf:[.75,.35,.1],Lp:[.1,0,-1],c:[.95,.6]},
  gaze:{sp:[-.02,-.18,0],hd:[-.24,-.38,-.08],R:[.36,1.20,.26],S:[-.10,1,.06],L:[-.24,1.30,.36],Lf:[.6,.7,.3],Lp:[.6,-.1,-.4]},
  knees:{P:[0,-.46,-.06],hr:[.12,0,0],sp:[.36,.05,0],hd:[.45,0,.1],R:[.34,1.00,.30],S:[-.10,1,-.02],L:[.16,1.02,.34],Lf:[.9,.2,.1],Lp:[0,-.1,-1],c:[1.2,.8]},
  fall:{P:[-.05,-.76,-.02],hr:[1.18,.15,-.1],sp:[.35,.1,0],hd:[.25,.4,0],R:[.46,.16,.80],S:[.25,.05,1],L:[-.40,.14,.72],Lf:[-.3,-.05,1],Lp:[0,-1,0],c:[.3,.2]}};
const MGK=['P','hr','sp','ch','hd','R','S','L','Lf','Lp','c'];
function mgTL(t,K){let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[Math.min(i+1,K.length-1)];return [MGP[a[1]],MGP[b[1]],b[0]>a[0]?mgE((t-a[0])/(b[0]-a[0])):0]}

/* ---------- a hanging chain of joints (beard, sleeves) ---------- */
class MgChain{constructor(r,names,tip,o){this.r=r;this.b=names.map(n=>r.B[n]).filter(Boolean);this.o=Object.assign({st:.10,g:1},o);this.n=this.b.length;this.rest=this.b.map(b=>b.position.clone());this.d=[];this.l=[];
    for(let i=0;i<this.n;i++){const c=i<this.n-1?this.rest[i+1].clone():tip.clone();this.l.push(c.length());this.d.push(c.normalize())}
    this.p=[...Array(this.n+1)].map(()=>new THREE.Vector3());this.q=[...Array(this.n+1)].map(()=>new THREE.Vector3());this.t=[...Array(this.n+1)].map(()=>new THREE.Vector3());this.cold=true}
  step(dt,sc){const [w,v]=MG.v,Q=MG.q[0],Q2=MG.q[1],Q3=MG.q[2],par=this.b[0].parent;par.updateWorldMatrix(true,false);const M=par.matrixWorld,f=dt*60;
    w.copy(this.rest[0]);this.t[0].copy(w).applyMatrix4(M);for(let i=0;i<this.n;i++){w.addScaledVector(this.d[i],this.l[i]);this.t[i+1].copy(w).applyMatrix4(M)}
    if(this.cold||this.p[0].distanceTo(this.t[0])>2){for(let i=0;i<=this.n;i++){this.p[i].copy(this.t[i]);this.q[i].copy(this.t[i])}this.cold=false}
    this.p[0].copy(this.t[0]);const da=Math.pow(.90,f);
    for(let i=1;i<=this.n;i++){const p=this.p[i],q=this.q[i];w.copy(p).sub(q).multiplyScalar(da);if(w.length()>.25)w.setLength(.25);q.copy(p);p.add(w);p.y-=9.8*dt*dt*this.o.g*sc;p.lerp(this.t[i],1-Math.pow(1-this.o.st,f));
      if(this.o.lim){v.copy(p).applyMatrix4(MG.m[4].copy(this.o.lim.parent.matrixWorld).invert());if(this.o.fix(v,i))p.copy(v.applyMatrix4(this.o.lim.parent.matrixWorld))}
      w.copy(p).sub(this.p[i-1]).setLength(this.l[i-1]*sc);p.copy(this.p[i-1]).add(w)}
    par.getWorldQuaternion(Q);for(let i=0;i<this.n;i++){w.copy(this.p[i+1]).sub(this.p[i]).normalize();Q2.copy(Q).invert();w.applyQuaternion(Q2);Q3.setFromUnitVectors(this.d[i],w);this.b[i].quaternion.copy(Q3);Q.multiply(Q3)}}}

class MageRig{
  constructor(g,ctl){this.g=g;const u=this.u=g.userData;this.c=ctl;const B=this.B=Object.assign({},ctl.B);this.T={};this.x={};this.v={};
    for(const k of MGK){const r=(MGP.rest[k]||[0,0,0]);this.T[k]=r.slice();this.x[k]=r.slice();this.v[k]=r.map(()=>0)}
    this.R0={hips:u.hips.position.clone(),spine:u.spine.position.clone(),chest:u.chest.position.clone(),neck:u.neck.position.clone(),head:u.head.position.clone()};
    for(const s of'LR')for(const n of['leg','knee','foot','arm','elbow','hand'])this.R0[n+s]=u[n+s].position.clone();
    this.feet=['L','R'].map((s,i)=>({s,hx:(s==='L'?-1:1)*.115,x:0,z:0,y:0,fx:0,fz:0,sw:0,ph:i*.5,pitch:0,init:false}));this.gait=0;this.w=12;this.z=.72;this.lift=0;this.ti=Math.random()*20;this.act=null;this.at=9;this.ak=0;this.sL=0;this.callT=9;this.manaT=9;this.breakT=6+Math.random()*4;this.brk=9;this.spin=0;this.heat=1;this.yaw=0;
    this.fing=[0,1,2,3].map(i=>[B['fa'+i+'L'],B['fb'+i+'L']]);this.th=[B.taL,B.tbL];
    const ch=u.chest;this.chains=[new MgChain(this,['bd0','bd1','bd2','bd3'],new THREE.Vector3(0,-.13,.0),{st:.10,g:.9,lim:B.bd0?{parent:ch}:null,fix:(v,i)=>{/* chest frame: keep the beard in front of the breast */const m=[0,.13,.195,.225,.225][i],ax=Math.abs(v.x);let h=false;if(v.y<.24&&v.z<m&&v.z>-.2){v.z=m;h=true}if(ax>.10){v.x*=.10/ax;h=true}return h}}),
      new MgChain(this,['sl0L','sl1L'],new THREE.Vector3(0,-.03,-.10),{st:.07,g:1.2}),new MgChain(this,['sl0R','sl1R'],new THREE.Vector3(0,-.03,-.10),{st:.07,g:1.2})].filter(c=>c.n>1);
    this.halo=B.halo;this.haloP=B.halo?B.halo.position.clone():null;this.snap=null;this.robe=ctl.cloths.find(c=>c.prefix==='robe');this.cape=ctl.cloths.find(c=>c.prefix==='cape');this.last=0}
  /* blend the target toward a pose */
  to(p,w=1){if(!p||w<=0)return;for(const k in p){const t=this.T[k],a=p[k];if(!t||!a.length)continue;for(let i=0;i<t.length;i++)t[i]+=(a[i]-t[i])*w}}
  tl(t,K,w=1){const [a,b,k]=mgTL(t,K);const o={};for(const n of MGK){const x=a[n],y=b[n];if(x&&y)o[n]=x.map((v,i)=>v+(y[i]-v)*k);else if(x&&k<.5)o[n]=x;else if(y&&k>=.5)o[n]=y}this.to(o,w)}
  steps(dt,s2){const g=this.g,sc=g.scale.x,yaw=s2.yaw,c=Math.cos(yaw),s=Math.sin(yaw),gx=g.position.x,gz=g.position.z,vx=s2.vx,vz=s2.vz,sp=Math.hypot(vx,vz),q=Math.min(1,sp/6.2),step=mgL(.48,1.02,q),fr=sp/(2*step),mv=mgE((sp-.35)/.9);
    if(this.lx!=null&&Math.hypot(gx-this.lx,gz-this.lz)>1.6)this.feet.forEach(f=>f.init=false);this.lx=gx;this.lz=gz;this.sp=sp;this.mv=mv;this.gait=(this.gait+fr*dt)%1;const duty=.44+.22*q;this.lvx=vx*c-vz*s;this.lvz=vx*s+vz*c;
    this.feet.forEach((f,i)=>{const hx=gx+f.hx*c*sc,hz=gz-f.hx*s*sc;if(!f.init){f.init=true;f.x=hx;f.z=hz;f.sw=0;f.y=0}const ph=(this.gait+f.ph)%1;
      if(mv>.15){if(ph<duty){if(f.sw!==1){f.sw=1;f.fx=f.x;f.fz=f.z}const t=ph/duty,ahead=(1-duty)/Math.max(fr,.2)*.5+(1-t)*duty/Math.max(fr,.2),e=mgE(t);f.x=mgL(f.fx,hx+vx*ahead,e);f.z=mgL(f.fz,hz+vz*ahead,e);f.y=Math.sin(Math.PI*Math.pow(t,.8))*(.08+.07*q);f.pitch=Math.sin(Math.PI*Math.min(1,t*1.15))*.6-(t>.75?(t-.75)*1.2:0)}
        else{f.sw=0;f.y=0;const t=(ph-duty)/(1-duty);f.pitch=t>.6?(t-.6)*1.2:0}}
      else{const er=Math.hypot(hx-f.x,hz-f.z),o=this.feet[1-i];if(f.sw===1){f.sw=2;f.t=.35;f.fx=f.x;f.fz=f.z}else if(!f.sw&&er>.15&&!(o.sw)){f.sw=2;f.t=0;f.fx=f.x;f.fz=f.z}
        if(f.sw===2){f.t+=dt*4.6;const t=Math.min(1,f.t),e=mgE(t);f.x=mgL(f.fx,hx,e);f.z=mgL(f.fz,hz,e);f.y=Math.sin(Math.PI*t)*.07;f.pitch=Math.sin(Math.PI*t)*.4;if(t>=1){f.sw=0;f.y=0;f.pitch=0}}else f.pitch*=Math.max(0,1-dt*10)}})}
  /* two-bone solve in the frame of a's parent; zRef: the direction the lower joint's local z should face */
  ik(A,Bn,E,tgt,pole,zU,zL){const [r,d,p,a,b,tx,ty,tz]=MG.v.slice(4),M=MG.m[3];const l1=Bn.position.length(),l2=E.length();d.copy(tgt).sub(A.position);let L=d.length();L=Math.min(Math.max(L,Math.abs(l1-l2)*1.05),(l1+l2)*.998);d.normalize();
    const ca=(l1*l1+L*L-l2*l2)/(2*l1*L),sa=Math.sqrt(Math.max(0,1-ca*ca));p.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();a.copy(d).multiplyScalar(ca).addScaledVector(p,sa);b.copy(d).multiplyScalar(L).addScaledVector(a,-l1).normalize();
    /* upper: local -y along a, z near zU */
    const mk=(dir,z,q)=>{ty.copy(dir).negate();tz.copy(z).addScaledVector(ty,-z.dot(ty));if(tz.lengthSq()<1e-6)tz.set(0,0,1).addScaledVector(ty,-ty.z);tz.normalize();tx.crossVectors(ty,tz);q.setFromRotationMatrix(M.makeBasis(tx,ty,tz))};
    mk(a,zU,A.quaternion);mk(b,zL,MG.q[4]);Bn.quaternion.copy(A.quaternion).invert().multiply(MG.q[4]);return {a,b}}
  tick(dt,o,ow){const u=this.u,s2=u.s2,T=this.T,g=this.g;if(!s2)return;this.ti+=dt;const t=this.ti;this.steps(dt,s2);const mv=this.mv,run=Math.min(1,this.sp/6.2),br=Math.sin(t*1.7);
    for(const k of MGK){const r=MGP.rest[k];for(let i=0;i<r.length;i++)T[k][i]=r[i]}let w=11,z=.74,lift=0,heat=1,wind=0;
    /* idle: breath, weight from foot to foot, a look around, now and then he strokes the beard or gazes into the crystal */
    const id=1-mv;T.P[1]+=br*.006*id;T.P[0]+=Math.sin(t*.55)*.018*id;T.hr[2]+=Math.sin(t*.55)*.022*id;T.sp[0]+=br*.014;T.ch[0]+=br*.016;T.hd[1]+=(Math.sin(t*.43)*.16+Math.sin(t*.97)*.06)*id;T.hd[0]+=Math.sin(t*.61)*.03;T.L[1]+=Math.sin(t*1.7+.7)*.012;T.L[0]+=Math.sin(t*.8)*.01;
    T.c[0]+=Math.sin(t*2.1)*.12*id;
    const busy=ow&&(ow.ch||ow.swing>0||(ow.buff&&ow.buff.asc>0)||ow.dash||(s2.sk));if(mv>.1||busy){this.breakT=5+Math.random()*4;if(this.brk<4)this.brk=9}
    if((this.breakT-=dt)<0){this.brk=0;this.brkK=Math.random()<.6?0:1;this.breakT=9+Math.random()*6}
    if(this.brk<4){this.brk+=dt;const b=this.brk,W=mgE(b/.6)*(1-mgE((b-3.0)/.7));if(this.brkK===0){this.to(MGP.beardA,W);this.to(MGP.beardB,W*(.5-.5*Math.cos(Math.max(0,b-.6)*2.9)));if(b>3.7)this.brk=9}else{this.to(MGP.gaze,W);heat=1+1.2*W;if(b>3.7)this.brk=9}w=7}
    /* walking and running */
    if(mv>0){this.to(MGP.run,mv);const f=Math.max(-1,Math.min(1,this.lvz/6)),s=Math.max(-1,Math.min(1,this.lvx/6)),ph=this.gait*Math.PI*2,sn=Math.sin(ph),c2=Math.cos(ph*2);
      T.sp[0]+=(f*.16-.10)*mv*run+(f<0?-.12*mv:0);T.sp[2]+=-s*.12*mv;T.hr[1]+=(-sn*.16*(f>=0?1:-1)+s*.5)*mv;T.sp[1]+=(sn*.26*(f>=0?1:-1)-s*.45)*mv;T.hd[1]+=-(T.hr[1]+T.sp[1])*.8*mv;T.hr[2]+=Math.cos(ph)*.05*mv;
      T.P[1]+=(-.055*run+c2*.032*(.5+run))*mv;T.L[2]+=(-sn*.24*run)*mv;T.L[1]+=Math.abs(sn)*.05*mv;T.R[2]+=(sn*.07)*mv;T.R[1]+=c2*.015*mv;w=15}
    /* a turn leans the body in */
    T.sp[2]+=Math.max(-.12,Math.min(.12,-s2.turn*.02));
    /* basic attack: three alternating moves */
    const st=o.strike||0;if(st>this.sL+.2){this.at=0;this.ak=(this.ak+1)%3}this.sL=st;this.at+=dt;const at=this.at;
    if(at<.5){const W=1-mgE((at-.24)/.24);w=34;z=.66;if(this.ak===0)this.tl(at,[[0,'thrustW'],[.07,'thrust'],[.3,'thrust']],W);else if(this.ak===1)this.to(MGP.palm,W);else this.tl(at,[[0,'sweepW'],[.10,'sweep'],[.3,'sweep']],W);heat=Math.max(heat,1+2.2*W)}
    /* skills */
    const sk=s2.sk,ch=ow&&ow.ch,asc=!!(ow&&ow.buff&&ow.buff.asc>0);let sT=sk?sk.t:9,si=sk?sk.i:-1;if(sk&&sk!==this.skRef){this.skRef=sk;this.skT=0;this.skI=sk.i}this.skT=(this.skT==null?9:this.skT)+dt;sT=this.skT;si=this.skI;
    if(si===0&&sT<.75){const W=1-mgE((sT-.42)/.3);this.tl(sT,[[0,'gather'],[.09,'gather'],[.17,'hurl'],[.5,'hurl']],W);w=30;z=.62;heat=Math.max(heat,1+1.5*W)}
    if(ch&&ch.type==='beam'){this.to(MGP.beam,1);this.wB=1;w=24;const s=Math.sin(t*47)*.006;T.R[0]+=s;T.R[1]+=Math.sin(t*39)*.005;T.P[2]-=.03+.012*Math.sin(t*9);T.sp[0]+=.02*Math.sin(t*7);heat=4}
    if(ch&&ch.type==='breath'){const q=ch.t||0;this.tl(q,[[0,'inhale'],[.05,'inhale'],[.16,'breath'],[1.2,'breath']],1);w=26;T.hd[1]+=Math.sin(t*5)*.05;T.sp[0]+=Math.sin(t*31)*.008;heat=2}
    if(asc){lift=1;this.to(MGP.asc,1);w=8;T.P[1]+=Math.sin(t*1.6)*.03;T.sp[2]+=Math.sin(t*1.1)*.04;T.L[1]+=Math.sin(t*1.9)*.04;T.R[1]+=Math.sin(t*1.9+1)*.03;heat=2.6;wind=1;const vf=Math.max(-1,Math.min(1,this.lvz/6)),vs=Math.max(-1,Math.min(1,this.lvx/6));T.hr[0]+=vf*.30;T.hr[2]-=vs*.22;T.hd[0]-=vf*.25;
      if(this.callT<.6){this.tl(this.callT,[[0,'callW'],[.10,'callW'],[.20,'call'],[.6,'call']],1-mgE((this.callT-.34)/.24));w=28;z=.6;heat=5}}
    this.callT+=dt;
    if(this.manaT<1.0){this.tl(this.manaT,[[0,'mana0'],[.26,'mana0'],[.40,'mana1'],[1,'mana1']],1-mgE((this.manaT-.62)/.36));w=22;heat=Math.max(heat,3)}this.manaT+=dt;
    if(ow&&ow.dash){this.to(MGP.dash,1);w=30}
    const vic=Math.min(1,o.victory||0);if(vic>0)this.to(MGP.win,vic);
    const hit=Math.min(1,o.hit||0);if(hit>0){this.to(MGP.hit,hit*.8);w=Math.max(w,30)}
    if(this.dead!=null){const D=this.dead;this.tl(D,[[0,'hit'],[.18,'hit'],[.55,'knees'],[1.05,'knees'],[1.6,'fall'],[9,'fall']],1);w=D<1.05?14:10;z=.8;lift=0;heat=Math.max(.05,1-D*.7);this.down=mgE((D-1.05)/.5)}else this.down=0;
    /* springs */
    const N=Math.max(1,Math.ceil(dt*w/.3)),h=dt/N;for(const k of MGK){const tt=T[k],x=this.x[k],v=this.v[k],W=k==='hd'?w*.8:k==='c'?w*1.2:w;for(let i=0;i<tt.length;i++)for(let n=0;n<N;n++){v[i]+=((tt[i]-x[i])*W*W-2*z*W*v[i])*h;x[i]+=v[i]*h}}
    this.lift+=(lift-this.lift)*(1-Math.exp(-7*dt));this.heat+=(heat-this.heat)*(1-Math.exp(-14*dt));this.wind=(this.wind||0)+(wind-(this.wind||0))*(1-Math.exp(-4*dt));
    this.pose(dt,ch&&ch.type==='beam');this.halos(dt,asc);for(const m of this.c.collectMats())if(m.userData.uHeat)m.userData.uHeat.value=.85+.25*Math.min(this.heat,5)}
  pose(dt,beam){const u=this.u,x=this.x,R0=this.R0,g=this.g,V=MG.v,sc=g.scale.x;
    u.body.position.y=0;u.body.rotation.set(0,u.body.rotation.y,0);
    u.hips.position.set(R0.hips.x+x.P[0],R0.hips.y+x.P[1],R0.hips.z+x.P[2]);u.hips.rotation.set(...x.hr);u.spine.rotation.set(x.sp[0]*.55,x.sp[1]*.5,x.sp[2]*.5);u.chest.rotation.set(x.sp[0]*.45+x.ch[0],x.sp[1]*.5+x.ch[1],x.sp[2]*.5+x.ch[2]);u.chest.scale.set(1,1,1);
    u.neck.rotation.set(x.hd[0]*.45-x.sp[0]*.3,x.hd[1]*.45,x.hd[2]*.5);u.head.rotation.set(x.hd[0]*.55-x.sp[0]*.25,x.hd[1]*.55,x.hd[2]*.5);
    const Mh=MG.m[0].compose(u.hips.position,u.hips.quaternion,MG.v[13].set(1,1,1)),Ms=MG.m[1].compose(u.spine.position,u.spine.quaternion,MG.v[13]),Mc=MG.m[2].compose(u.chest.position,u.chest.quaternion,MG.v[13]);
    const Hinv=this.Hi||(this.Hi=new THREE.Matrix4()),Cinv=this.Ci||(this.Ci=new THREE.Matrix4());Ms.premultiply(Mh);Mc.premultiply(Ms);Hinv.copy(Mh).invert();Cinv.copy(Mc).invert();const qC=this.qC||(this.qC=new THREE.Quaternion()),qCi=this.qCi||(this.qCi=new THREE.Quaternion());qC.setFromRotationMatrix(Mc);qCi.copy(qC).invert();const qHi=this.qHi||(this.qHi=new THREE.Quaternion());qHi.setFromRotationMatrix(Mh).invert();
    /* legs: feet planted in the world */
    const yaw=g.rotation.y+u.body.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw),gy=g.position.y,gG=typeof gY==='function'?gY(g.position.x,g.position.z):gy;
    for(const f of this.feet){const S=f.s,L=this.lift,sd=S==='L'?-1:1;const dx=(f.x-g.position.x)/sc,dz=(f.z-g.position.z)/sc;let lx=dx*c-dz*s,lz=dx*s+dz*c,ly=.10+(f.y+(typeof gY==='function'?gY(f.x,f.z)-gG:0)+Math.max(0,f.pitch)*.07)/sc,pit=f.pitch;
      if(L>.001){const dang=S==='R'?[.12,.30,.16]:[-.12,.12,-.14];lx=mgL(lx,dang[0],L);ly=mgL(ly,dang[1]+x.P[1]*.6+Math.sin(this.ti*1.3+sd)*.015,L);lz=mgL(lz,dang[2],L);pit=mgL(pit,S==='R'?.9:1.2,L)}
      if(this.down>0){const k=this.down;ly=mgL(ly,.09,k);lz=mgL(lz,-.62,k);pit=mgL(pit,1.35,k)}else if(this.dead>.3){const k=mgE((this.dead-.3)/.3);lz=mgL(lz,S==='L'?-.36:.10,k);pit=mgL(pit,S==='L'?1.1:0,k)}
      const t=V[0].set(lx,ly,lz).applyMatrix4(Hinv),pole=V[1].set(sd*.18,0,1).applyQuaternion(qHi),fw=V[2].set(0,0,1).applyQuaternion(qHi);
      this.ik(u['leg'+S],u['knee'+S],R0['foot'+S],t,pole,fw,fw);const Q=MG.q[5].setFromRotationMatrix(Mh).multiply(u['leg'+S].quaternion).multiply(u['knee'+S].quaternion).invert();u['foot'+S].quaternion.copy(Q).multiply(MG.q[6].setFromAxisAngle(MG.X,pit))}
    /* staff hand */
    const sd=V[0].set(...x.S).normalize(),H=u.handR,grip=V[1].set(...x.R),sh=V[2].copy(u.armR.position).applyMatrix4(Mc),fd=V[3].copy(grip).sub(sh).normalize();
    const S_=this.S_||(this.S_={d:new THREE.Vector3(),p:new THREE.Vector3(),q:new THREE.Quaternion()});S_.d.copy(sd);S_.p.copy(grip);
    /* fingers point across the staff, away from the shoulder; the palm grips it 8 cm below the wrist */
    const hq=this.hq||(this.hq=new THREE.Quaternion());{const Z=V[12].copy(sd),Y=V[11].set(fd.x*.6-.25,fd.y*.4,fd.z+.35).negate();if(beam)Y.set(.25,.95,-.1);Y.addScaledVector(Z,-Y.dot(Z)).normalize();const X=V[10].crossVectors(Y,Z);hq.setFromRotationMatrix(MG.m[4].makeBasis(X,Y,Z))}
    const wr=this.wr||(this.wr=new THREE.Vector3());wr.set(-.030,-.078,0).applyQuaternion(hq).negate().add(grip);
    this.arm('R',wr,hq,Mc,Cinv,qC,qCi);
    /* free hand: on the shaft for the beam, otherwise by the pose */
    const lq=this.lq||(this.lq=new THREE.Quaternion()),lt=this.lt||(this.lt=new THREE.Vector3());{const Y=V[11].set(...x.Lf).normalize().negate(),X=V[10].set(...x.Lp);X.addScaledVector(Y,-X.dot(Y)).normalize();const Z=V[12].crossVectors(X,Y);lq.setFromRotationMatrix(MG.m[4].makeBasis(X,Y,Z));lt.set(...x.L)}
    this.two=(this.two||0)+((beam?1:0)-(this.two||0))*(1-Math.exp(-14*dt));if(this.two>.01){const Z=V[12].copy(S_.d),Y=V[11].set(-.35,.9,0).addScaledVector(Z,-V[11].dot(Z)).normalize(),X=V[10].crossVectors(Y,Z);const q=MG.q[7].setFromRotationMatrix(MG.m[4].makeBasis(X,Y,Z));const p=V[9].copy(S_.p).addScaledVector(S_.d,.40);p.sub(V[8].set(.028,-.078,0).applyQuaternion(q));lq.slerp(q,this.two);lt.lerp(p,this.two)}
    this.arm('L',lt,lq,Mc,Cinv,qC,qCi);
    const cu=x.c[0];this.fing.forEach((f,i)=>{if(!f[0])return;const k=Math.max(-.1,cu+.08*i*cu);f[0].rotation.set((i-1.5)*-.10*(1-Math.min(1,cu)),0,k);f[1]&&f[1].rotation.set(0,0,k*1.15)});if(this.th[0]){this.th[0].rotation.set(0,.2,x.c[1]);this.th[1].rotation.set(0,0,x.c[1]*.9)}
    for(const S of'LR'){const pa=this.B['pa'+S];if(pa){pa.quaternion.identity().slerp(u['arm'+S].quaternion,.34)}}
    /* the staff itself */
    const W=u.weapon;if(W&&this.staff){const q=S_.q;{const Z=V[12].set(0,0,1).addScaledVector(S_.d,-S_.d.z).normalize(),X=V[10].crossVectors(S_.d,Z);q.setFromRotationMatrix(MG.m[4].makeBasis(X,S_.d,Z))}
      const by=MG.q[7].setFromAxisAngle(V[9].set(0,1,0),u.body.rotation.y);W.position.copy(S_.p).applyQuaternion(by);W.quaternion.copy(by).multiply(q);W.scale.setScalar(1)}
    this.save()}
  arm(S,wr,hq,Mc,Cinv,qC,qCi){const u=this.u,V=MG.v,sd=S==='L'?-1:1;const t=V[0].copy(wr).applyMatrix4(Cinv),pole=V[1].set(sd*.75,-.75,-.45).applyQuaternion(qCi),sh=V[2].copy(u['arm'+S].position).applyMatrix4(Mc);
    const hor=Math.hypot(wr.x-sh.x,wr.z-sh.z)*2.2,zU=V[3].set(0,.0,1);zU.applyQuaternion(qCi);const zL=this.zL||(this.zL=new THREE.Vector3());zL.set(0,Math.max(0,hor),.6).normalize().applyQuaternion(qCi);const zu=this.zU||(this.zU=new THREE.Vector3());zu.copy(zU);
    this.ik(u['arm'+S],u['elbow'+S],this.R0['hand'+S],t,pole,zu,zL);const Q=MG.q[5].copy(qC).multiply(u['arm'+S].quaternion).multiply(u['elbow'+S].quaternion).invert();u['hand'+S].quaternion.copy(Q).multiply(hq)}
  halos(dt,asc){const h=this.halo;this.spin+=dt*(.25+.9*(this.heat-1)*.6+(asc?1.6:0));if(h){const k=1+.14*Math.min(1,(this.heat-1)/2)+(asc?.45:0);this.hk=(this.hk||1)+(k-(this.hk||1))*(1-Math.exp(-6*dt));h.rotation.set(0,0,-this.spin);h.scale.setScalar(this.hk*(1-.9*mgE(((this.dead??0)-.6)/.8)));h.position.copy(this.haloP);h.position.y+=Math.sin(this.ti*1.4)*.012+.10*(this.hk-1);h.position.z-=.10*(this.hk-1)}
    if(this.orbit)this.orbit.rotation.y+=dt*(1.2+2.2*(this.heat-1));if(this.crystal){this.crystal.rotation.y+=dt*(.6+1.5*(this.heat-1));const s=1+.05*Math.sin(this.ti*3)+.10*Math.min(3,this.heat-1);this.crystal.scale.setScalar(s)}
    if(this.light){this.light.intensity=.55+.5*Math.min(4,this.heat-1)}}
  save(){const S=this.snap||(this.snap=[...HGL_BONES.filter(n=>n!=='body').map(n=>[this.u[n],new THREE.Vector3(),new THREE.Quaternion()]),[this.u.weapon,new THREE.Vector3(),new THREE.Quaternion()]]);for(const [o,p,q] of S){p.copy(o.position);q.copy(o.quaternion)}}
  apply(){if(!this.snap)return;const b=this.u.body;b.position.y=0;b.rotation.x=b.rotation.z=0;this.u.chest.scale.set(1,1,1);for(const [o,p,q] of this.snap){o.position.copy(p);o.quaternion.copy(q)}}
  cloth(dt){const c=this.c,mesh=this.g,sc=mesh.scale.x;if(dt<=0)return;mesh.updateMatrixWorld(true);const cols=c.colliders(),t=this.ti,ground=x=>(typeof gY==='function'?gY(x.x,x.z):mesh.position.y),W=this.wind||0;
    const wind=(this.wv||(this.wv=new THREE.Vector3())).set(Math.sin(t*.7)*.9+Math.sin(t*2.3)*.4,W*(5+2*Math.sin(t*3)),Math.cos(t*.5)*.7);const f=dt*60;
    const pull=(C,k)=>{const M=C.P[0].b.parent.matrixWorld,v=MG.v[0];for(const p of C.P)if(!p.pin)p.x.lerp(v.copy(p.rest).applyMatrix4(M),1-Math.pow(1-k*(1.5-p.r/C.R),f))};
    const lim=this.dead>1.0;
    if(this.robe){this.robe.step(dt,cols.slice(0,1),ground,wind);if(!lim){pull(this.robe,.10);this.robeFit(sc,ground)}}
    if(this.cape){this.cape.step(dt,cols,ground,wind);if(!lim)pull(this.cape,.035);if(this.robe&&!lim)this.capeOut()}
    if(this.robe)this.robe.apply();if(this.cape)this.cape.apply();for(const ch of this.chains)ch.step(dt,sc)}
  /* the robe always goes round the legs: every column keeps its own direction from the hips and reaches past the leg behind it */
  robeFit(sc,ground){const R=this.robe,C=R.C,u=this.u,H=MG.v[0],p0=MG.v[1],p1=MG.v[2],p2=MG.v[3];u.hips.getWorldPosition(H);const e=u.hips.matrixWorld.elements,yw=Math.atan2(e[8],e[10]),cy=Math.cos(yw),sy=Math.sin(yw);const S=this.ls||(this.ls=[...Array(18)].map(()=>[0,0,0,0]));let n=0;
    for(const s of'LR'){u['leg'+s].getWorldPosition(p0);u['knee'+s].getWorldPosition(p1);u['foot'+s].getWorldPosition(p2);for(let i=0;i<9;i++){const k=i/8,a=k<.5?p0:p1,b=k<.5?p1:p2,q=k<.5?k*2:k*2-1,wx=mgL(a.x,b.x,q)-H.x,wz=mgL(a.z,b.z,q)-H.z,o=S[n++];o[0]=(wx*cy-wz*sy)/sc;o[2]=(wx*sy+wz*cy)/sc;o[1]=mgL(a.y,b.y,q);o[3]=mgL(.10,.085,k)+(i===8?.05:0)}}
    for(let c=0;c<C;c++){const az=c/C*Math.PI*2,nx=Math.sin(az),nz=-Math.cos(az);let pr=0,py=0;for(let r=0;r<R.R;r++){const p=R.P[r*C+c],rest=Math.hypot(p.rest.x,p.rest.z);let wx=(p.x.x-H.x),wz=(p.x.z-H.z),lx=(wx*cy-wz*sy)/sc,lz=(wx*sy+wz*cy)/sc,rad=lx*nx+lz*nz,tan=lx*-nz+lz*nx;if(r===0){pr=rad;py=p.x.y;continue}
        let need=rest*.82;for(const s of S){const d=s[0]*nx+s[2]*nz;if(d<.02)continue;const dy=Math.abs(s[1]-p.x.y)/sc;if(dy>.24)continue;const l=Math.abs(s[0]*-nz+s[2]*nx);if(l>.23)continue;const w=(1-mgE((dy-.10)/.14))*(1-mgE((l-.10)/.13));need=Math.max(need,rest*.82+(d+s[3]+.045-rest*.82)*w)}
        need=Math.min(need,.66);rad=Math.max(need,Math.min(rad,rest*1.25+.05));rad=Math.min(rad,pr+.24);const tl=.10*r/R.R;tan=Math.max(-tl,Math.min(tl,tan));const L=R.P[r*C+c].rest.distanceTo(R.P[(r-1)*C+c].rest),dr=rad-pr,down=Math.sqrt(Math.max(L*L-dr*dr,L*L*.45));
        lx=nx*rad-nz*tan;lz=nz*rad+nx*tan;const X=H.x+(lx*cy+lz*sy)*sc,Z=H.z+(-lx*sy+lz*cy)*sc;let Y=Math.max(p.x.y,py-down*sc*1.03);Y=Math.min(Y,py-down*sc*.6);Y=Math.max(Y,ground({x:X,z:Z,y:0})+.03);
        p.xp.x+=(X-p.x.x)*.9;p.xp.y+=(Y-p.x.y)*.9;p.xp.z+=(Z-p.x.z)*.9;p.x.set(X,Y,Z);pr=rad;py=Y}}}
  /* the cape hangs outside the robe: at each height the robe's own ring gives the radius to stay beyond */
  capeOut(){const R=this.robe,C=this.cape,M=this.u.hips.matrixWorld,I=MG.m[4].copy(M).invert(),v=MG.v[0],w=MG.v[1],rc=R.C;for(const p of R.P){(p.l2=p.l2||new THREE.Vector3()).copy(p.x).applyMatrix4(I)}
    for(const p of C.P){if(p.pin)continue;v.copy(p.x).applyMatrix4(I);let r=0;while(r<R.R-1&&R.P[(r+1)*rc].l2.y>v.y)r++;const a=((Math.atan2(v.x,-v.z)/(Math.PI*2)+1)%1)*rc,c0=Math.floor(a)%rc,c1=(c0+1)%rc,k=a-Math.floor(a),q0=R.P[r*rc+c0].l2,q1=R.P[r*rc+c1].l2,r1=Math.min(R.R-1,r+1),q2=R.P[r1*rc+c0].l2,q3=R.P[r1*rc+c1].l2;
      const kk=r1>r?Math.max(0,Math.min(1,(q0.y-v.y)/Math.max(.01,q0.y-q2.y))):0,rad=mgL(mgL(Math.hypot(q0.x,q0.z),Math.hypot(q1.x,q1.z),k),mgL(Math.hypot(q2.x,q2.z),Math.hypot(q3.x,q3.z),k),kk)+.055,d=Math.hypot(v.x,v.z);
      if(v.y>.12){if(v.z>-.17){v.z=-.17;p.x.copy(v.applyMatrix4(M))}continue}
      if(d<rad||v.z>-.03){let x=v.x/(d||1),z=v.z/(d||1);if(z>-.12){z=-.12;const n=Math.hypot(x,z);x/=n;z/=n}const e=Math.max(d,rad);v.x=x*e;v.z=z*e;p.x.copy(v.applyMatrix4(M))}}}
}

/* ---------- binding ---------- */
{const _hb=hglBind;hglBind=function(cls,g){const r=_hb(cls,g);if(cls!=='mage'||!r)return r;const u=g.userData,c=u.hg;try{
    c._mats=null;const seen=new Map(),mk=m=>{if(!seen.has(m))seen.set(m,mgMat(m));return seen.get(m)};
    for(const o of c.meshes){o.material=mk(o.material);if(o.name==='glow')o.castShadow=false;o.userData.outl=1;o.userData.noMerge=1}
    const mg=u.mg=new MageRig(g,c);
    /* the staff: its own mesh in the old weapon holder, the crystal and its orbit under the old orb (effects start from it) */
    const W=u.weapon,src=HGL.tm.mage.scene,get=n=>{let f=null;src.traverse(o=>{if(o.isMesh&&o.name===n)f=o});if(!f)return null;const m=new THREE.Mesh(f.geometry,mk(f.material.clone()));m.name='mg_'+n;m.castShadow=n==='staff';m.frustumCulled=false;m.userData.outl=1;m.userData.noMerge=1;m.userData.hv=1;return m};
    u._staff=null;if(u.follow)u.follow=u.follow.filter(f=>f.o!==W);W.traverse(o=>{if(o.isMesh||o.isSprite||o.isPoints||o.isLine)o.visible=false;if(o.isPointLight){o.color.setHex(0xff9a50);o.distance=5;o.position.set(0,.9,0);mg.light=o}});
    mg.staff=get('staff');W.add(mg.staff);u.orb.position.set(0,.90,0);u.orb.scale.setScalar(1);mg.crystal=get('crystal');mg.orbit=get('orbit');u.orb.add(mg.crystal,mg.orbit);mg.mats=[...seen.values()];
    c.collectMats=()=>mg.mats;c.restore=()=>{};c.flash=(col,dur)=>{c.flashT=Math.max(c.flashT,dur||.08);c.flashDur=dur||.08;for(const m of mg.mats)m.userData.uFlC.value.set(col)};
    c.flashStep=dt=>{if(c.flashT<=0)return;c.flashT-=dt;const k=Math.max(0,c.flashT/c.flashDur);for(const m of mg.mats)m.userData.uFl.value=.7*k};
    c.update=(mesh,o,dt)=>{dt=Math.min(Math.max(dt||0,0),.05);c.t+=dt;c.sc=mesh.scale.x||1;const ow=typeof r2Owner==='function'?r2Owner(mesh):null;if(mg.dead!=null&&!(ow&&ow.dead)){mg.dead=null}mg.tick(dt,o||{},ow);mg.cloth(dt);c.flashStep(dt);c.last=HGL_FRAME};
    c.clothTick=(m,dt)=>{if(mg.dead==null)mg.cloth(Math.min(dt,.05))}}catch(e){console.error('mage rig',e)}return r}}
if(typeof r2Apply==='function'){const _ra=r2Apply;r2Apply=function(mesh,u,s2){_ra(mesh,u,s2);if(u&&u.mg)u.mg.apply()}}
/* anim2 writes the old pose on the bones and calls r2Apply itself; the controller then runs from hg.update */
{const _up=update;update=function(dt){_up(dt);try{if(P&&P.mesh&&P.mesh.userData.mg){const g=P.mesh.userData.mg;if(P.dead&&P.deathT!=null){if(g.dead==null)g.dead=0;P.mesh.rotation.x=0;P.mesh.rotation.z=0;P.mesh.position.y=gY(P.x,P.z)-Math.max(0,P.deathT-2.4)*.3;const d=Math.min(.05,dt);g.dead+=d;if(P.mesh.userData.s2){P.mesh.userData.s2.vx=P.mesh.userData.s2.vz=0}g.tick(d,{},P);g.cloth(d)}}}catch(e){if(!MG.err){MG.err=1;console.error('mage death',e)}}}}
/* moves that are not in the skill list */
{const _m=meteor;meteor=function(x,z){const r=_m(x,z);try{const g=P&&P.mesh&&P.mesh.userData.mg;if(g)g.callT=0}catch(e){}return r}}
{const _p=usePassive;usePassive=function(){const c=P&&P.cds?P.cds[0]:0;const r=_p.apply(this,arguments);try{if(P&&P.cls==='mage'&&P.cds[0]>c+.01){const g=P.mesh.userData.mg;if(g)g.manaT=0;if(typeof mgMana==='function')mgMana(P)}}catch(e){}return r}}
