/* =====================================================================
   THE CARDINAL OF THE VOID — sculpted model, two bodies, full animation.
   Stage 1: the Cardinal (js/cb_knight.js). Stage 2, from 60% health: the beast that wore him (js/cb_beast.js).
   Both are skinned models with painted trim-sheet textures. Everything that moves is driven here:
   - core pose: springs on every joint (wind-up, overshoot, settle), one pose per act of cardinal.js;
   - legs: real steps — a planted foot stays where it was put, so feet never slide in any direction;
   - cloth: robe, cape, rags, chain and seal are simulated and pushed out of the legs and the body;
   - the change of stage: he cracks from inside, the plates fly off, the beast tears out of the robe.
   Visual only: health, damage, timings, telegraphs, hitboxes and AI of cardinal.js are untouched.
   ===================================================================== */
const CB={b64:{},t:{},err:{},cb:[],want:0,uFl:{value:0},uFlC:{value:new THREE.Color(1,1,1)},live:null};
function cbRegister(k,b64){CB.b64[k]=b64;cbParse(k)}
function cbLoad(){if(CB.want)return;CB.want=1;['knight','beast'].forEach(k=>{const s=document.createElement('script');s.src='js/cb_'+k+'.js';s.async=false;s.onerror=()=>{CB.err[k]='load';CB.want=0};document.head.appendChild(s)})}
function cbMat(M,k){const env=typeof ENVTEX!=='undefined'&&ENVTEX;['map','emissiveMap','normalMap','metalnessMap','roughnessMap'].forEach(n=>{const t=M[n];if(t){t.encoding=THREE.LinearEncoding;t.anisotropy=4}});
  if(env){M.envMap=env;M.envMapIntensity=1.15}M.emissiveIntensity=1.25;M.userData.rim=.85;M.color.setScalar(1.28);M.userData.paint=.12;M.userData.uDis={value:0};M.userData.uHeat={value:1};
  M.onBeforeCompile=function(sh){if(typeof artPatch==='function')artPatch(sh,this);sh.uniforms.uFl=CB.uFl;sh.uniforms.uFlC=CB.uFlC;sh.uniforms.uDis=this.userData.uDis;sh.uniforms.uHeat=this.userData.uHeat;
    sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uFl,uDis,uHeat;uniform vec3 uFlC;\nvoid main() {')
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance*=uHeat;if(uHeat>1.3){float hc=abs(artN(vArtP*7.)-.5)+abs(artN(vArtP*17.)-.5)*.4;totalEmissiveRadiance+=vec3(.62,.36,1.)*smoothstep(.10,.0,hc)*(uHeat-1.3)*.8;}
      if(uDis>0.){float dd=artN(vArtP*6.)*.65+artN(vArtP*19.)*.35-uDis*1.2+.1;if(dd<0.)discard;totalEmissiveRadiance+=vec3(.72,.48,1.)*smoothstep(.12,0.,dd)*2.6;}`)
      .replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,uFlC,uFl);')};
  M.customProgramCacheKey=()=>'cardboss'+(M.skinning?1:0);if(typeof _polished!=='undefined')_polished.add(M);if(typeof CACHED!=='undefined')CACHED.add(M);return M}
function cbParse(k){try{const src=CB.b64[k];let u8;if(src instanceof ArrayBuffer)u8=new Uint8Array(src);else{const bin=atob(src);u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i)}CB.b64[k]=1;
  new THREE.GLTFLoader().parse(u8.buffer,'',g=>{const T={scene:g.scene,mats:{},shards:[],mesh:{}};g.scene.updateMatrixWorld(true);const drop=[];
    g.scene.traverse(o=>{if(!o.isMesh)return;const M=o.material;T.mats[M.name.replace(/[^a-zA-Z].*$/,'')]=M;if(typeof CACHED!=='undefined')CACHED.add(o.geometry);const root=o.parent&&/^shard/.test(o.parent.name)?o.parent:o;if(/^shard/.test(root.name)){if(!drop.includes(root))drop.push(root)}else T.mesh[o.name]=o});
    drop.forEach(o=>{o.parent.remove(o);T.shards[+o.name.replace(/\D/g,'')]=o});CB.t[k]=T;
    if(CB.t.knight&&CB.t.beast&&!CB.ready)cbReady()},e=>{CB.err[k]=String(e);console.error('cardboss '+k,e)})}catch(e){CB.err[k]=String(e);console.error('cardboss '+k,e)}}
/* the beast wears the same plates and cloth: it borrows the atlas materials of the knight, each body with its own copy (they dissolve separately) */
function cbReady(){const K=CB.t.knight,B=CB.t.beast,by={};K.scene.traverse(o=>{if(o.isMesh)by[o.material.name]=o.material});K.shards.forEach(s=>s.traverse(o=>{if(o.isMesh)by[o.material.name]=o.material}));
  const mk=(n,b)=>{const s=by[n];if(!s)return null;const m=s.clone();m.skinning=b;m.vertexColors=true;m.userData={};m.name=n;return cbMat(m,'')};
  const km={},bm={},sm={};const M=(S,n)=>S[n]||(S[n]=mk(n,S!==sm));
  K.scene.traverse(o=>{if(o.isMesh)o.material=M(km,o.material.name)});K.shards.forEach(s=>s.traverse(o=>{if(o.isMesh)o.material=M(sm,o.material.name)}));
  B.scene.traverse(o=>{if(!o.isMesh)return;if(o.material.name==='flesh'){o.material.skinning=true;bm.flesh=cbMat(o.material,'');o.material=bm.flesh}else o.material=M(bm,o.material.name)});
  K.m=Object.values(km);B.m=Object.values(bm);CB.sm=Object.values(sm);CB.ready=1;CB.cb.splice(0).forEach(f=>{try{f()}catch(e){console.error(e)}})}
const cbSet=(L,n,v)=>L.forEach(m=>{m.userData[n].value=v});

/* ---------- small maths ---------- */
const _kcq=new THREE.Quaternion(),_kcq2=new THREE.Quaternion(),_kcq3=new THREE.Quaternion(),_kce=new THREE.Euler(),_kcv=new THREE.Vector3(),_kcv2=new THREE.Vector3(),_kcv3=new THREE.Vector3(),_kcv4=new THREE.Vector3(),_kcv5=new THREE.Vector3(),_kcm=new THREE.Matrix4(),_kcim=new THREE.Matrix4();
const cbE=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)},cbL=(a,b,k)=>a+(b-a)*k,cbO=x=>1-Math.pow(1-(x<0?0:x>1?1:x),3);
const cbAng=a=>Math.atan2(Math.sin(a),Math.cos(a));

/* ---------- one body ---------- */
class CbRig{
  constructor(k){const T=CB.t[k];this.kind=k;this.beast=k==='beast';this.root=THREE.SkeletonUtils.clone(T.scene);this.mats=T.m;this.b={};
    this.root.traverse(o=>{if(o.isBone)this.b[o.name]=o;if(o.isMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;o.userData.outl=1;o.userData.noMerge=1;if(o.name==='glow')o.castShadow=false}});
    this.rest={};this.abs={};for(const n in this.b){const b=this.b[n];this.rest[n]=b.position.clone();const p=new THREE.Vector3();for(let o=b;o&&o.isBone;o=o.parent)p.add(o.position);this.abs[n]=p}
    this.T={};this.X={};this.V={};
    const core=this.beast?['hips','spine','chest','neck','head','jwL','jwR','hnL','hnR','shL','elL','haL','shR','elR','haR','key','sg','f0aL','f1aL','f2aL','f3aL','f0bL','f1bL','f2bL','f3bL','f0aR','f1aR','f2aR','f3aR','f0bR','f1bR','f2bR','f3bR']:['hips','spine','chest','neck','head','mitre','plL','plR','paL','paR','shL','elL','haL','shR','elR','haR','slL','slR','key','lp0L','lp1L','lp2L','lp0R','lp1R','lp2R'];
    if(this.beast){for(let i=0;i<3;i++)for(let j=0;j<5;j++)core.push('td'+i+'_'+j+'L','td'+i+'_'+j+'R');for(let j=0;j<6;j++)core.push('tl'+j)}
    this.core=core;for(const n of core){this.T[n]=[0,0,0];this.X[n]=[0,0,0];this.V[n]=[0,0,0]}
    this.P=[0,0,0];this.Px=[0,0,0];this.Pv=[0,0,0];
    this.feet=['L','R'].map((s,i)=>{const f=this.abs['ft'+s];return {s,home:f.clone(),x:0,z:0,y:0,fx:0,fz:0,tx:0,tz:0,sw:0,init:false,ph:i*.5,pitch:0}});
    this.gait=0;this.vx=0;this.vz=0;this.lx=null;this.w=11;this.zeta=.72;this.lift=0;this.arm2={L:new THREE.Vector3(),R:new THREE.Vector3()};this.a2t={L:[0,0,0],R:[0,0,0]};
    this.chains=[];const add=(list,kind,o)=>{const n=list.length,L={kind,b:list.map(q=>this.b[q]),n,p:[],q:[],o:Object.assign({st:.10,g:1},o)};L.d=[];L.l=[];
      for(let i=0;i<n;i++){const c=i<n-1?this.rest[list[i+1]].clone():(o.tip||this.rest[list[n-1]]).clone();if(o.tip&&i===n-1)c.copy(o.tip);L.l.push(c.length());L.d.push(c.clone().normalize())}
      L.off=[new THREE.Vector3()];for(let i=0;i<n;i++)L.off.push(L.off[i].clone().addScaledVector(L.d[i],L.l[i]));
      for(let i=0;i<=n;i++){L.p.push(new THREE.Vector3());L.q.push(new THREE.Vector3())}this.chains.push(L);return L};
    this.skirt=[];if(this.beast){for(let c=0;c<10;c++)this.skirt.push(add([0,1,2].map(i=>'sk'+c+'_'+i),'skirt',{st:.13}));for(let c=0;c<5;c++)add([0,1,2,3].map(i=>'cp'+c+'_'+i),'cape',{st:.028});this.rope=8}
    else{for(let c=0;c<12;c++)this.skirt.push(add([0,1,2,3].map(i=>'sk'+c+'_'+i),'skirt',{st:.11}));for(let c=0;c<7;c++)add([0,1,2,3,4].map(i=>'cp'+c+'_'+i),'cape',{st:.034});this.rope=12}
    this.ring=this.skirt.map((L,i)=>{const N=this.skirt[(i+1)%this.skirt.length];return L.off.map((o,j)=>this.jAbs(L,j).distanceTo(this.jAbs(N,j)))});
    this.rp=[];this.rq=[];this.rl=[];for(let i=0;i<=this.rope;i++){this.rp.push(new THREE.Vector3());this.rq.push(new THREE.Vector3());if(i<this.rope-1)this.rl.push(this.abs['ch'+i].distanceTo(this.abs['ch'+(i+1)]))}this.rl.push(this.beast?.16:.17);
    this.ropeOff=this.abs.ch0.clone().sub(this.abs.haR);this.cold=true}
  jAbs(L,j){return this.abs[L.b[0].name].clone().add(L.off[j])}
  s(n,x,y,z){const t=this.T[n];if(t){t[0]=x;t[1]=y;t[2]=z}}
  a(n,x,y,z){const t=this.T[n];if(t){t[0]+=x;t[1]+=y;t[2]+=z}}
  zero(){for(const n of this.core){const t=this.T[n];t[0]=t[1]=t[2]=0}this.P[0]=this.P[1]=this.P[2]=0}
  spring(dt,w,z){const N=Math.max(1,Math.ceil(dt*Math.max(w,24)/.35)),h=dt/N;for(const n of this.core){const T=this.T[n],X=this.X[n],V=this.V[n],slow=/^t[dl]/.test(n)?.5:/^(paL|paR|lp|sl|hn|mitre)/.test(n)?.8:1,W=w*slow;
      for(let i=0;i<3;i++){for(let k=0;k<N;k++){V[i]+=((T[i]-X[i])*W*W-2*z*W*V[i])*h;X[i]+=V[i]*h}}this.b[n].rotation.set(X[0],X[1],X[2])}
    for(let i=0;i<3;i++)for(let k=0;k<N;k++){this.Pv[i]+=((this.P[i]-this.Px[i])*w*w-2*z*w*this.Pv[i])*h;this.Px[i]+=this.Pv[i]*h}
    const r=this.rest.hips;this.b.hips.position.set(r.x+this.Px[0],r.y+this.Px[1],r.z+this.Px[2])}
  /* two bones: joints a (upper) and b (lower), end offset e (lower's local), all in the frame of a's parent */
  ik(a,b,e,target,pole){const A=this.b[a],B=this.b[b],r=A.position,l1=B.position.length(),l2=e.length();_kcv.copy(target).sub(r);let d=_kcv.length();d=Math.min(Math.max(d,Math.abs(l1-l2)*1.02),(l1+l2)*.9985);_kcv.normalize();
    const ca=(l1*l1+d*d-l2*l2)/(2*l1*d),sa=Math.sqrt(Math.max(0,1-ca*ca));_kcv2.copy(pole).addScaledVector(_kcv,-pole.dot(_kcv)).normalize();
    _kcv3.copy(_kcv).multiplyScalar(ca).addScaledVector(_kcv2,sa);_kcv4.copy(B.position).normalize();A.quaternion.setFromUnitVectors(_kcv4,_kcv3);
    _kcv5.copy(_kcv).multiplyScalar(d).addScaledVector(_kcv3,-l1).normalize();_kcq.copy(A.quaternion).invert();_kcv5.applyQuaternion(_kcq);_kcv4.copy(e).normalize();B.quaternion.setFromUnitVectors(_kcv4,_kcv5)}
  /* ---- steps ---- */
  steps(dt,g,m){const sc=g.scale.x,yaw=g.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);const gx=g.position.x,gz=g.position.z;
    if(this.lx==null||Math.hypot(gx-this.lx,gz-this.lz)>2.2){this.lx=gx;this.lz=gz;this.feet.forEach(f=>f.init=false);this.vx=this.vz=0}
    const k=Math.min(1,dt*10);if(dt>0){this.vx+=((gx-this.lx)/dt-this.vx)*k;this.vz+=((gz-this.lz)/dt-this.vz)*k}this.lx=gx;this.lz=gz;
    const sp=Math.hypot(this.vx,this.vz),q=Math.min(1,sp/8),step=this.beast?cbL(1.7,3.7,q):cbL(1.2,2.5,q),fr=sp/(2*step),mv=cbE((sp-.35)/.9);this.sp=sp;this.mv=mv;
    this.gait=(this.gait+fr*dt)%1;const duty=.42+.10*q,hop=this.beast?.62:.34;const lvx=this.vx*c-this.vz*s,lvz=this.vx*s+this.vz*c;this.lvx=lvx;this.lvz=lvz;
    this.feet.forEach((f,i)=>{const hx=gx+(f.home.x*c+f.home.z*s)*sc,hz=gz+(-f.home.x*s+f.home.z*c)*sc;if(!f.init){f.init=true;f.x=hx;f.z=hz;f.sw=0;f.y=0}
      const ph=(this.gait+f.ph)%1;
      if(mv>.15){const sw=ph<duty;if(sw){if(!f.sw){f.sw=1;f.fx=f.x;f.fz=f.z}const t=ph/duty,st=(1-duty)/Math.max(fr,.2)*.5+(1-t)*duty/Math.max(fr,.2);const tx=hx+this.vx*st,tz=hz+this.vz*st,e=cbE(t);f.x=cbL(f.fx,tx,e);f.z=cbL(f.fz,tz,e);f.y=Math.sin(Math.PI*Math.pow(t,.8))*hop*(.6+.5*q);f.pitch=Math.sin(Math.PI*Math.min(1,t*1.15))*.75-(t>.75?(t-.75)*1.5:0)}
        else{if(f.sw){f.sw=0;f.y=0;this.land=1;this.landF=f}const t=(ph-duty)/(1-duty);f.pitch=t>.62?(t-.62)*1.5:Math.max(0,.0)}}
      else{/* standing: a foot that was left behind takes one step home */const er=Math.hypot(hx-f.x,hz-f.z),o=this.feet[1-i];if(f.sw===1){f.sw=2;f.t=.35;f.fx=f.x;f.fz=f.z;f.y0=f.y}else if(!f.sw&&er>.42*(this.beast?1.5:1)&&!o.sw){f.sw=2;f.t=0;f.fx=f.x;f.fz=f.z;f.y0=0}
        if(f.sw===2){f.t+=dt*3.4;const t=Math.min(1,f.t),e=cbE(t);f.x=cbL(f.fx,hx,e);f.z=cbL(f.fz,hz,e);f.y=Math.sin(Math.PI*t)*hop*.5;f.pitch=Math.sin(Math.PI*t)*.4;if(t>=1){f.sw=0;f.y=0;f.pitch=0;this.land=1;this.landF=f}}else f.pitch*=1-k}})}
  legs(g){const sc=g.scale.x,h=this.b.hips;h.updateMatrix();_kcim.copy(h.matrix).invert();const gy=g.position.y;_kcq3.copy(h.quaternion).invert();const yaw=g.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
    for(const f of this.feet){const S=f.s,dx=(f.x-g.position.x)/sc,dz=(f.z-g.position.z)/sc,lx=dx*c-dz*s,lz=dx*s+dz*c,gh=typeof gY==='function'&&!this.free?gY(f.x,f.z)-gY(g.position.x,g.position.z):0;
      let ly=f.home.y+(f.y+gh)/sc;const dang=this.lift;const px=cbL(lx,f.home.x*.9,dang),pz=cbL(lz,f.home.z-.10,dang);ly=cbL(ly,f.home.y+this.Px[1]-.06,dang);const pit=f.pitch*(1-dang)+dang*.7;
      const pole=_kcp1.set((S==='R'?1:-1)*(this.beast?.42:.16),0,1).applyQuaternion(_kcq3);
      if(this.beast){/* toe → hock → knee → hip */const o=_kcp2.copy(this.rest['ft'+S]).negate();/* hock from the toe */o.applyAxisAngle(_kcX,-pit*.75);const tx=px+o.x,ty=ly+Math.sin(Math.max(0,pit))*.03+o.y,tz=pz+o.z;
        const t=_kcp3.set(tx,ty,tz).applyMatrix4(_kcim);this.ik('th'+S,'kn'+S,this.rest['hk'+S],t,pole);_kcq.copy(h.quaternion).multiply(this.b['th'+S].quaternion).multiply(this.b['kn'+S].quaternion).invert();
        this.b['hk'+S].quaternion.copy(_kcq).multiply(_kcq2.setFromAxisAngle(_kcX,-pit*.75));this.b['ft'+S].quaternion.setFromAxisAngle(_kcX,pit*1.15)}
      else{const t=_kcp3.set(px,ly+Math.max(0,pit)*.07,pz).applyMatrix4(_kcim);this.ik('th'+S,'kn'+S,this.rest['ft'+S],t,pole);_kcq.copy(h.quaternion).multiply(this.b['th'+S].quaternion).multiply(this.b['kn'+S].quaternion).invert();this.b['ft'+S].quaternion.copy(_kcq).multiply(_kcq2.setFromAxisAngle(_kcX,pit))}}
    if(this.beast)for(const S of['L','R']){const t=this.arm2[S],w=this.a2t[S];t.x+=(w[0]-t.x)*.14;t.y+=(w[1]-t.y)*.14;t.z+=(w[2]-t.z)*.14;const r=this.abs.chest;this.ik('s2'+S,'e2'+S,this.rest['h2'+S],_kcp3.set(t.x-r.x,t.y-r.y,t.z-r.z),_kcp1.set(S==='R'?1:-1,-.35,-.1))}}
  /* ---- cloth ---- */
  cloth(dt,g){dt=Math.min(dt,.034);const sc=g.scale.x,R=this.root;R.updateMatrixWorld(true);const G=g.matrixWorld;_kcim.copy(G).invert();const t=performance.now()/1000,cold=this.cold,f60=dt*60,damp=Math.pow(.955,f60),gr=-9.5*dt*dt*sc/2.5*1.3;
    const loc=_kcp1,w=_kcp2;const legsL=[];for(const S of['L','R']){const P=['th','kn',this.beast?'hk':'ft'].map(n=>new THREE.Vector3().setFromMatrixPosition(this.b[n+S].matrixWorld).applyMatrix4(_kcim));legsL.push([P[0],P[1],this.beast?.21:.135],[P[1],P[2],this.beast?.15:.125])}
    const hp=_kcp3.copy(this.b.hips.position);
    for(const L of this.chains){const par=L.b[0].parent,pm=par.matrixWorld,r0=L.b[0].position;L.tg=L.tg||L.p.map(()=>new THREE.Vector3());
      for(let j=0;j<=L.n;j++)L.tg[j].copy(L.off[j]).add(r0).applyMatrix4(pm);
      if(cold){for(let j=0;j<=L.n;j++){L.p[j].copy(L.tg[j]);L.q[j].copy(L.tg[j])}}
      L.p[0].copy(L.tg[0]);const cape=L.kind==='cape';
      for(let j=1;j<=L.n;j++){const p=L.p[j],q=L.q[j];w.copy(p).sub(q).multiplyScalar(damp);const mx=.5*sc*f60*.35;if(w.length()>mx)w.setLength(mx);q.copy(p);p.add(w);p.y+=gr*L.o.g;const wd=Math.sin(t*1.7+p.x*.35+j*.6)*.0016*sc*f60*(cape?1.6:.7);p.x+=wd;p.z+=wd*.6;
        const st=1-Math.pow(1-L.o.st*(this.limp?.12:1)*(1.9-1.3*j/L.n),f60);p.lerp(L.tg[j],st);w.copy(p).sub(L.tg[j]);const dv=(this.limp?1.6:cape?.85:.30)*sc*j/L.n+.03*sc;if(w.length()>dv){w.setLength(dv);p.copy(L.tg[j]).add(w)}}}
    for(let it=0;it<4;it++){
      for(let c=0;c<this.skirt.length;c++){const A=this.skirt[c],B=this.skirt[(c+1)%this.skirt.length],rr=this.ring[c];for(let j=1;j<=A.n;j++){w.copy(B.p[j]).sub(A.p[j]);const d=w.length()||1e-6,r=rr[j]*sc;const want=d>r*1.18?r*1.18:d<r*.72?r*.72:d;if(want!==d){w.multiplyScalar((d-want)/d*.45);A.p[j].add(w);B.p[j].sub(w)}}}
      for(const L of this.chains){const cape=L.kind==='cape';for(let j=1;j<=L.n;j++){const p=L.p[j];loc.copy(p).applyMatrix4(_kcim);let hit=false;
          /* out of the legs */
          for(const [a,b,r] of legsL){if(cape)break;w.copy(b).sub(a);const u=Math.max(0,Math.min(1,_kcv.copy(loc).sub(a).dot(w)/(w.lengthSq()+1e-9)));_kcv.copy(a).addScaledVector(w,u);_kcv2.copy(loc).sub(_kcv);_kcv2.y=0;const d=_kcv2.length();if(d<r){const ox=loc.x-hp.x*.0,oz=loc.z-hp.z*.0;/* push away from the hips axis so cloth never crosses a leg */_kcv3.copy(this.jAbs2(L,j)).sub(hp);_kcv3.y=0;_kcv3.normalize();loc.addScaledVector(_kcv3,(r-d));hit=true}}
          /* the cape stays outside the robe and behind the back */
          if(cape){const y=loc.y-this.Px[1],rr=this.beast?.30+.06*Math.max(0,1.5-y):cbSkR(y)*1.16+.02,ex=(loc.x-this.Px[0])/1.04,cz=this.beast?-.16:0,ez=(loc.z-cz-this.Px[2]);const d=Math.hypot(ex,ez);if(d<rr&&y<1.75){const k=rr/(d||1e-6);if(ez<.02){loc.x=this.Px[0]+ex*k*1.04;loc.z=cz+this.Px[2]+ez*k}else loc.z=cz+this.Px[2]-rr*.6;hit=true}if(y>1.2&&!this.beast&&loc.z>-.17+this.Px[2]*.5){loc.z=-.17+this.Px[2]*.5;hit=true}}
          const fl=.035+.01*j;if(loc.y<fl){loc.y=fl;hit=true}
          if(hit)p.copy(loc).applyMatrix4(G);
          w.copy(p).sub(L.p[j-1]);const l=L.l[j-1]*sc;w.setLength(l);p.copy(L.p[j-1]).add(w)}}}
    /* bones from the points */
    for(const L of this.chains){const par=L.b[0].parent;par.getWorldQuaternion(_kcq);for(let j=0;j<L.n;j++){w.copy(L.p[j+1]).sub(L.p[j]).normalize();_kcq2.copy(_kcq).invert();w.applyQuaternion(_kcq2);_kcq3.setFromUnitVectors(L.d[j],w);L.b[j].quaternion.copy(_kcq3);_kcq.multiply(_kcq3)}}
    /* the chain with the seal hangs from the right hand */
    const n=this.rope,rp=this.rp,rq=this.rq,H=this.b.haR.matrixWorld;rp[0].copy(this.ropeOff).applyMatrix4(H);if(cold)for(let i=0;i<=n;i++){rp[i].copy(rp[0]);rp[i].y-=i*.05*sc;rq[i].copy(rp[i])}
    if(this.throwT>0)this.throwT-=dt;const thr=this.throwT>0&&this.thr;
    for(let i=1;i<=n;i++){const p=rp[i],q=rq[i];w.copy(p).sub(q).multiplyScalar(Math.pow(.985,f60));if(w.length()>1.2)w.setLength(1.2);q.copy(p);p.add(w);p.y-=9.5*dt*dt*1.2;if(thr)p.addScaledVector(this.thr,dt*dt*150)}
    for(let it=0;it<9;it++)for(let i=1;i<=n;i++){const a=rp[i-1],b=rp[i];w.copy(b).sub(a);const d=w.length()||1e-6,l=this.rl[i-1]*sc;w.multiplyScalar((d-l)/d);if(i===1)b.sub(w);else{a.addScaledVector(w,.45);b.addScaledVector(w,-.55)}const y=g.position.y+.06*sc;if(b.y<y)b.y=y}
    for(let i=0;i<n;i++){const b=this.b['ch'+i];b.position.copy(rp[i]).applyMatrix4(_kcim);w.copy(rp[i+1]).applyMatrix4(_kcim).sub(b.position).normalize();b.quaternion.setFromUnitVectors(_kcD,w)}
    this.cold=false}
  jAbs2(L,j){L.ab=L.ab||L.off.map((o,i)=>this.jAbs(L,i));return L.ab[j]}
  wp(n,out){return this.b[n].getWorldPosition(out)}
}
const _kcp1=new THREE.Vector3(),_kcp2=new THREE.Vector3(),_kcp3=new THREE.Vector3(),_kcX=new THREE.Vector3(1,0,0),_kcD=new THREE.Vector3(0,-1,0);
const cbSkR=y=>{const t=Math.max(0,Math.min(1,(1.30-y)/1.28));return .175+.10*t+.36*Math.pow(t,1.5)};

/* ---------- the poses. n: act, ph: w(ind-up) a(ctive) r(ecovery), k: 0..1 ---------- */
function cbPose(r,m,n,ph,k,t,look,ctl){const B=r.beast,S=(b,x,y,z)=>r.s(b,x,y,z),A_=(b,x,y,z)=>r.a(b,x,y,z);r.zero();r.w=10;r.zeta=.78;let lift=0;
  const br=Math.sin(t*1.5),mv=r.mv||0,g=(r.gait||0)*Math.PI*2,run=Math.min(1,(r.sp||0)/8),lf=Math.max(-1,Math.min(1,(r.lvz||0)/8)),ls=Math.max(-1,Math.min(1,(r.lvx||0)/8));
  /* arms as sets: [shoulder x,y,z, elbow x, key/hand pitch] */
  let L=B?[-.28,0,-.10,-.45,-.95]:[-.22,0,-.16,-1.18,-1.52],R=B?[-.12,0,.12,-.35,0]:[.06,0,.17,-.32,0];
  let ch=[0,0,0],sp=[0,0,0],hd=[0,0,0],hipY=0,hipZ=0,jaw=.10+.05*Math.sin(t*2.3),claw=.35,a2=0,td=0,hipsR=[0,0,0];
  /* breathing and weight */
  const bk=B?1.6:1;ch[0]+=br*.018*bk;sp[0]+=br*.012*bk;L[0]+=br*.02;R[0]+=Math.sin(t*1.5+.6)*.025;hipY+=br*.006*bk;ch[2]+=Math.sin(t*.7)*.012*bk;
  if(!B)L[4]+=Math.sin(t*.9)*.02;
  /* walking: the body rides the steps */
  const amp=mv*(.55+.6*run);hipY+=(-.022-.030*run+Math.cos(g*2)*(B?.050:.026))*mv-(B?.06*run*mv:0);hipsR[1]+=Math.sin(g)*.13*amp;hipsR[2]+=Math.cos(g)*(B?.075:.04)*amp;ch[1]-=Math.sin(g)*.20*amp;ch[2]-=Math.cos(g)*.05*amp;
  sp[0]+=lf*(B?.30:.17)*mv;sp[2]-=ls*.12*mv;hd[0]-=lf*(B?.22:.10)*mv;R[0]+=Math.sin(g)*(B?.62:.42)*amp;R[3]-=Math.max(0,-Math.sin(g))*.35*amp;L[0]-=Math.sin(g)*(B?.45:.10)*amp;if(!B)L[4]+=Math.sin(g)*.05*amp;
  r.a2t.L=[-.07,1.86+br*.01,.80];r.a2t.R=[.07,1.86+br*.01,.80];
  const w=ph==='w',a=ph==='a',e=cbE(k),o=cbO(k),mix=(P,Q,q)=>P.map((v,i)=>cbL(v,Q[i],q));
  const rec=(strike,q)=>{const kk=cbE(q);L=mix(strike.L||L,L,kk);R=mix(strike.R||R,R,kk);ch=mix(strike.ch||ch,ch,kk);sp=mix(strike.sp||sp,sp,kk);hd=mix(strike.hd||hd,hd,kk);hipY=cbL(strike.y||0,hipY,kk);hipZ=cbL(strike.zz||0,hipZ,kk);jaw=cbL(strike.jaw||0,jaw,kk);claw=cbL(strike.claw??claw,claw,kk)};
  const go=(W,St,ww=17,wa=34)=>{/* wind-up → strike → settle */if(w){const q=cbE(Math.min(1,k*1.15));const I={L,R,ch,sp,hd,y:hipY,zz:hipZ,jaw,claw};rec(W,1-q);r.w=ww}else if(a){rec(St,0);r.w=wa;r.zeta=.62}else{rec(St,k);r.w=11;r.zeta=.8}};
  if(n==='slash'){const v=m.act&&m.act._v!=null?m.act._v:(m.act?(m.act._v=ctl.alt=1-(ctl.alt||0)):0);
    if(!B){v?go({L:[-1.55,0,-1.05,-.95,-2.2],R:[.15,0,.55,-.7,0],ch:[-.05,-.75,.06],sp:[-.10,-.18,0],hd:[0,.6,0],y:-.05},{L:[-1.30,0,.62,-.10,.10],R:[.75,0,.55,-.5,0],ch:[.10,.72,-.05],sp:[.30,.22,0],hd:[-.1,-.55,0],y:-.13,zz:.10})
        :go({L:[-2.75,0,-.32,-.75,-3.0],R:[-.5,0,.5,-.9,0],ch:[-.22,-.45,.08],sp:[-.22,-.1,0],hd:[.12,.35,0],y:.03,zz:-.06},{L:[-1.05,0,.18,-.06,.32],R:[.8,0,.4,-.35,0],ch:[.30,.50,-.05],sp:[.42,.15,0],hd:[-.35,-.4,0],y:-.17,zz:.12})}
    else v?go({L:[-1.35,0,-1.05,-.85,-2.0],R:[-.5,0,.7,-1.0,0],ch:[-.05,-.85,.1],sp:[-.18,-.2,0],hd:[-.1,.65,0],y:-.10,jaw:.35,claw:.5},{L:[-1.35,0,.55,-.05,.15],R:[.7,0,.7,-.7,0],ch:[.12,.80,-.08],sp:[.30,.25,0],hd:[-.25,-.6,0],y:-.24,zz:.14,jaw:.9,claw:.2})
        :go({L:[-2.55,0,-.35,-.85,-2.9],R:[-2.1,0,.5,-.9,0],ch:[-.35,-.3,0],sp:[-.38,0,0],hd:[.15,.2,0],y:.10,zz:-.10,jaw:.5,claw:.6},{L:[-1.0,0,.12,-.05,.42],R:[-.6,0,.2,-.2,0],ch:[.40,.25,0],sp:[.52,.05,0],hd:[-.55,-.2,0],y:-.30,zz:.16,jaw:1,claw:.1});a2=1}
  else if(n==='chain'){go(B?{R:[-2.3,0,.55,-1.15,0],L:[-.2,0,-.5,-.6,-.9],ch:[-.1,.75,-.08],sp:[-.22,.15,0],hd:[0,-.6,0],y:-.06,jaw:.4,claw:.9}:{R:[-2.55,0,.42,-1.15,0],L:[-.1,0,-.35,-1.1,-1.5],ch:[-.1,.60,-.06],sp:[-.12,.1,0],hd:[0,-.45,0],y:-.03},
      B?{R:[-1.55,0,-.12,-.06,0],L:[.5,0,-.5,-.5,-.6],ch:[.12,-.62,.05],sp:[.32,-.15,0],hd:[-.3,.5,0],y:-.22,zz:.12,jaw:1,claw:-.15}:{R:[-1.52,0,-.10,-.05,0],L:[.35,0,-.35,-.9,-1.35],ch:[.08,-.52,.05],sp:[.26,-.1,0],hd:[-.12,.4,0],y:-.11,zz:.08});
    if(a&&m.act&&!m.act._thr){m.act._thr=1;r.throwT=.45;r.thr=new THREE.Vector3(Math.sin(ctl.g.rotation.y),.12,Math.cos(ctl.g.rotation.y))}}
  else if(n==='bell'){/* the staff goes up, rings, and is brought down */const up=B?{L:[-2.45,0,-.45,-.35,-1.9],R:[-.7,0,1.1,-.6,0],ch:[-.25,0,0],sp:[-.25,0,0],hd:[-.35,0,0],y:.06,jaw:.55,claw:.1}:{L:[-2.6,0,-.30,-.35,-1.62],R:[-.5,0,1.05,-.5,0],ch:[-.14,-.1,0],sp:[-.10,0,0],hd:[-.32,0,0],y:.03};
    if(w)go(up,up,14);else if(a&&k<.75){rec(up,0);const s=Math.sin(t*24)*.02;ch[2]+=s;L[2]+=s*2;r.w=16;jaw=.8}else go(up,B?{L:[-.9,0,-.2,-.5,-.6],sp:[.35,0,0],y:-.22,jaw:.9}:{L:[-.75,0,-.12,-1.05,-1.57],R:[.1,0,.5,-.4,0],sp:[.16,0,0],hd:[.1,0,0],y:-.12},14,28);a2=.6}
  else if(n==='seal'){const c=B?{L:[-.9,0,-1.0,-.55,-1.2],R:[-.9,0,1.0,-.55,0],ch:[.05,0,0],sp:[.18,0,0],hd:[-.1,0,0],y:-.28,jaw:.5,claw:-.1}:{L:[-.75,0,-.95,-.55,-1.55],R:[-.95,0,.95,-.45,0],ch:[-.05,0,0],sp:[.10,0,0],hd:[.12,0,0],y:-.14};go(c,c,12,12);const s=Math.sin(t*3)*.08;L[2]-=s;R[2]+=s;a2=1}
  else if(n==='step'){const c={L:[.6,0,-.5,-.9,-.7],R:[.8,0,.5,-.8,0],sp:[.55,0,0],ch:[.15,0,0],hd:[-.45,0,0],y:-.30,jaw:.3,claw:.6};go(c,c,26,30)}
  else if(n==='ult'||n==='roar'){const c=B?{L:[-.75,0,-1.15,-.75,-1.25],R:[-.75,0,1.15,-.95,0],ch:[-.20,0,0],sp:[-.24,0,0],hd:[.10,0,0],y:.02,jaw:1.15,claw:.75}:{L:[-.65,0,-1.30,-.35,-1.6],R:[-.65,0,1.35,-.35,0],ch:[-.22,0,0],sp:[-.20,0,0],hd:[-.30,0,0],y:.20};
    go(c,c,11,13);if(!B)lift=w?e:a?1:1-e;const s=a?Math.sin(t*31)*(B?.022:.006):0;if(a){const q=Math.sin(t*2.1),z=Math.sin(t*1.3+1);L[2]+=q*.12;R[2]-=q*.10;L[0]+=z*.16;R[0]-=z*.18;ch[1]+=q*.10;hd[2]+=z*.08;hd[0]+=q*.07}hd[1]+=s*2;ch[1]+=s;jaw+=s*3;a2=1.2;td=1;r.shk=B&&a}
  else if(n==='kneel'){/* the void breaks him from inside */const c={L:[-.95,0,.35,-1.75,-1.2],R:[-1.05,0,-.35,-1.7,0],ch:[.30,.1,0],sp:[.55,0,0],hd:[.35,0,0],y:-.42,zz:.02};rec(c,1-e);const s=Math.sin(t*43)*.05*k+Math.sin(t*29)*.03*k;ch[1]+=s;ch[2]+=s*.7;hd[2]+=s*2;L[2]+=s;R[2]-=s;r.w=20}
  else if(n==='birth'){/* unfolds from a crouch */const c={L:[-1.35,0,.55,-1.5,-.4],R:[-1.35,0,-.55,-1.6,0],ch:[.45,0,0],sp:[.60,0,0],hd:[.30,0,0],y:-.52,jaw:0,claw:1};rec(c,e);r.w=16;td=e}
  else if(n==='slam'){const up={L:[-2.0,0,-.25,-.8,-1.7],R:[-.2,0,.5,-.6,0],sp:[-.15,0,0],ch:[-.1,0,0],hd:[-.2,0,0],y:.05},dn={L:[-.72,0,-.10,-1.05,-1.57],R:[.15,0,.75,-.4,0],sp:[.14,0,0],hd:[.05,0,0],y:-.13};go(up,dn,9,30)}
  else if(n==='death'){r.limp=1;const c=B?{L:[-.55,0,-.15,-.55,-.05],R:[-.75,0,.35,-.25,0],ch:[.45,.12,.10],sp:[.75,0,0],hd:[.55,.2,.12],y:-.78,zz:-.05,jaw:.75,claw:.05}:{L:[-.85,0,-.05,-1.0,-1.6],R:[.10,0,.18,-.25,0],ch:[.25,0,0],sp:[.55,0,0],hd:[.55,0,0],y:-.62,zz:-.08};rec(c,1-e);r.w=6;r.zeta=.9;a2=-1}
  else if(n){const c=B?{L:[-1.2,0,-.6,-.7,-1.3],R:[-1.6,0,.5,-.7,0],sp:[.05,0,0],y:-.12,jaw:.7,claw:0}:{L:[-.6,0,-.4,-1.0,-1.55],R:[-1.7,0,.35,-.5,0],sp:[.03,0,0],y:-.05};go(c,c,13,16);a2=1}
  /* a blow makes him flinch */
  if(ctl.hurt>0){const h=ctl.hurt;ch[0]-=h*.10;ch[1]+=h*.10*ctl.hs;hd[1]-=h*.22*ctl.hs;sp[2]+=h*.05*ctl.hs}
  /* the head keeps watching the hero */
  hd[1]+=Math.max(-.85,Math.min(.85,look))*.7;const ny=Math.max(-.85,Math.min(.85,look))*.22;
  r.P[1]=hipY;r.P[2]=hipZ;S('hips',hipsR[0],hipsR[1],hipsR[2]);S('spine',sp[0],sp[1],sp[2]);S('chest',ch[0],ch[1],ch[2]);S('neck',hd[0]*.35,ny+hd[1]*.2,hd[2]*.4);S('head',hd[0]*.65,hd[1]*.6,hd[2]*.6);
  S('shL',L[0],L[1],L[2]);S('elL',L[3],0,0);S('shR',R[0],R[1],R[2]);S('elR',R[3],0,0);const body=sp[0]+ch[0]+hipsR[0];S('haL',L[4]-(L[0]+L[3]+body*(n?.0:1)),0,0);S('haR',B?.15:.05,0,0);
  if(B){S('jwL',0,-jaw*.52,-jaw*.05);S('jwR',0,jaw*.52,jaw*.05);S('hnL',0,0,Math.sin(t*1.1)*.012);S('hnR',0,0,-Math.sin(t*1.1)*.012);S('sg',t*.7%6.283,0,0);r.X.sg[0]=r.T.sg[0];r.V.sg[0]=0;
    for(let f=0;f<4;f++){const th=f===3,c=claw+Math.sin(t*1.3+f*.7)*.05,sg=th?-1:1;S('f'+f+'aR',(f-1)*-.05*(1-claw)-(th?.35*claw:0),0,-c*.75*sg*(th?.5:1));S('f'+f+'bR',0,0,-c*1.05*sg*(th?.4:1));S('f'+f+'aL',th?-.3:0,0,1.05*sg*(th?.5:1));S('f'+f+'bL',0,0,1.25*sg*(th?.5:1))}
    const sprd=Math.max(0,a2);if(a2<0){r.a2t.L=[-.35,1.45,.55];r.a2t.R=[.35,1.45,.55]}else if(sprd>0){const q=Math.min(1,sprd)*(ph==='r'?1-e:1);r.a2t.L=[cbL(-.07,-.88,q),cbL(1.86,1.98,q)+Math.sin(t*9)*.02*q,cbL(.80,.66,q)];r.a2t.R=[cbL(.07,.88,q),cbL(1.86,1.98,q)+Math.cos(t*9)*.02*q,cbL(.80,.66,q)]}
    const pw=1+(ctl.ph>=2?.5:0),lunge=a&&/slash|chain/.test(n)?1:0;for(let i=0;i<3;i++)for(let j=0;j<5;j++)for(const s of['L','R']){const sg=s==='R'?1:-1,p=t*(1.25+.2*i)+i*1.7+(sg>0?0:2.1)-j*.75,am=(.05+.045*j)*pw;S('td'+i+'_'+j+s,Math.sin(p)*am+lunge*.26+td*(j<2?-.12:.10),Math.cos(p*.8)*am*sg*.8-lunge*.10*sg,Math.sin(p*.9+1)*am+sg*(td*.14-(r.mv||0)*.05))}
    for(let j=0;j<6;j++){const p=t*1.5-j*.65;S('tl'+j,Math.sin(p*.7)*.05-(j>2?.07:.0)-hipY*.25,Math.sin(p)*(.09+.03*j)+Math.sin(g-j*.6)*.07*amp-ctl.turn*.10,0)}}
  else{const pa=.38;S('paL',L[0]*pa*.8,0,Math.max(-.9,L[2]*.55)+(L[0]<-1.6?-.25:0));S('paR',R[0]*pa*.8,0,Math.min(.9,R[2]*.55)+(R[0]<-1.6?.25:0));S('slL',-Math.max(-2.6,Math.min(.6,L[0]+L[3]))*.42,0,0);S('slR',-Math.max(-2.6,Math.min(.6,R[0]+R[3]))*.42,0,0);
    const op=n==='kneel'?k*.55:.02+Math.max(0,br)*.012;S('plL',0,-op*.9,0);S('plR',0,op*.9,0);for(let j=0;j<3;j++)for(const s of['L','R'])S('lp'+j+s,Math.sin(t*1.6-j*.6)*.05-hd[0]*.35-lf*.12*mv-sp[0]*.2,0,Math.sin(t*1.2-j+(s==='L'?1:0))*.04-ctl.turn*.05)}
  r.lift+=(lift-r.lift)*.18}

/* ---------- the boss: both bodies, shards, moons, the change of stage ---------- */
class CardCtl{
  constructor(g){this.g=g;this.k=new CbRig('knight');this.b=new CbRig('beast');this.b.root.scale.setScalar(1);this.b.root.visible=false;this.k.root.userData.cb=1;g.add(this.k.root,this.b.root);this.form=0;this.tr=-1;this.hurt=0;this.hs=1;this.ph=0;this.turn=0;this.yaw=null;this.act=null;cbSet(this.k.mats,'uDis',0);cbSet(this.b.mats,'uDis',0);cbSet(this.k.mats,'uHeat',1);cbSet(this.b.mats,'uHeat',1);cbSet(CB.sm,'uDis',0);CB.uFl.value=0;
    const u=g.userData;u.shards.forEach((s,i)=>{const c=CB.t.knight.shards[i].clone(true);c.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.outl=1;o.userData.noMerge=1}});c.scale.setScalar(.62);s.userData.sm.add(c)})}
  rig(){return this.form?this.b:this.k}
  update(m,dt,name,ph,k,o={}){const g=this.g,t=performance.now()/1000,u=g.userData;dt=Math.min(dt,.05);if(dt<=0)return;
    const yaw=g.rotation.y;if(this.yaw==null)this.yaw=yaw;const dy=cbAng(yaw-this.yaw)/dt;this.yaw=yaw;this.turn+=(Math.max(-4,Math.min(4,dy))-this.turn)*Math.min(1,dt*7);
    if(m.hitT>0&&!(this.hT>0)){this.hurt=1;this.hs=-this.hs;this.hT=.35}this.hT=(this.hT||0)-dt;this.hurt*=Math.pow(.02,dt*2.2);
    let look=0;if(typeof P!=='undefined'&&P&&!o.nolook)look=cbAng(Math.atan2(P.x-m.x,P.z-m.z)-yaw);
    this.ph=m._ph||0;if(m.cm){const q=m.hp/m.maxHp;this.ph=Math.max(this.ph,q<=.25?2:q<=.6?1:0)}
    if(this.ph>=1&&this.tr<0&&!o.dead){this.tr=0;this.shed=0}
    let n=name,p=ph,q=k;const T1=.72;
    if(this.tr>=0&&this.tr<2.2){this.tr+=dt;const x=this.tr;
      if(x<T1){n='kneel';p='a';q=x/T1;cbSet(this.k.mats,'uHeat',1+q*q*4.5);if(Math.random()<.9){const v=this.k.wp('chest',_kcv5),a=Math.random()*TAU;emit(v.x+Math.sin(a)*3*(1.2-q),v.y+rnd(-2.5,2),v.z+Math.cos(a)*3*(1.2-q),{col:0xb090ff,col2:0xffffff,spd:.2,dx:-Math.sin(a)*4,dz:-Math.cos(a)*4,life:.45,size:.4})}if(typeof shake==='function')shake(.04+q*.08)}
      else{if(!this.shed){this.shed=1;this.burst(m)}const z=x-T1;cbSet(this.k.mats,'uDis',Math.min(1,.12+z*2.4));cbSet(this.b.mats,'uHeat',1+3*Math.max(0,1-z*1.3));cbSet(this.b.mats,'uDis',Math.max(0,.55-z*2.2));
        const s=z<.55?cbL(.55,1.10,cbO(z/.55)):cbL(1.10,1,cbE((z-.55)/.4));this.b.root.scale.setScalar(s*CB_BS);if(z>.45)this.k.root.visible=false;if(z<.38){n='birth';p='a';q=z/.38}else if(!n||n==='roar'){n='roar';p=z<1.25?'a':'r';q=z<1.25?.5:Math.min(1,(z-1.25)/.25)}}
      if(x>=2.2){this.k.root.visible=false;cbSet(this.b.mats,'uDis',0);cbSet(this.b.mats,'uHeat',1);this.b.root.scale.setScalar(CB_BS)}}
    const hot=this.form&&this.tr>=2.2?(this.ph>=2?1.35+.3*Math.sin(t*4):1.05+.12*Math.sin(t*2.2)):0;if(hot&&!o.dead)cbSet(this.b.mats,'uHeat',Math.min(1.29,hot)+(this.ph>=2?.25+.2*Math.sin(t*4):0));
    const run=r=>{const holder=r===this.b?_cbHold.set(g,r.root.scale.x):g;r.steps(dt,holder,m);cbPose(r,m,n,p,q,t,look,this);r.spring(dt,r.w,r.zeta);r.legs(holder);r.root.updateMatrixWorld(true);r.cloth(dt,r===this.b?_cbHold.w(r.root):g)};
    if(this.k.root.visible)run(this.k);if(this.b.root.visible)run(this.b);
    const R=this.rig();if(R.land){R.land=0;if(this.form&&(R.sp||0)>1.2){const f=R.landF;if(typeof dustPuff==='function')dustPuff(f.x,f.z,3,0x2a1a3a,.8);if(typeof shake==='function')shake(.035)}}
    /* points other code asks for: hands, head, chest */
    _kcim.copy(g.matrixWorld).invert();for(const j of CB_PTS)u[j].position.copy(R.b[j].getWorldPosition(_kcv)).applyMatrix4(_kcim);
    /* bell shards: a broken halo behind the head; three black moons in the last phase */
    const cp=u.chest.position,big=this.form?1.55:1;u.orbit.position.set(cp.x,cp.y+(this.form?.62:.62),cp.z-(this.form?.62:.40));
    u.shards.forEach((s,i)=>{const d=s.userData,a=d.a+t*.42,rx=(this.ph>=2?.95:.66)*big,ry=(this.ph>=2?.72:.52)*big;if(!d.fall)s.position.set(Math.sin(a)*rx,Math.cos(a)*ry+Math.sin(t*1.6+i*2)*.03,Math.sin(a*2)*.05);else s.position.y-=dt*(1.6+i);
      s.rotation.set(.12*Math.sin(t+i),.25*Math.sin(t*.8+i*2),-a+Math.PI);d.moon.visible=this.ph>=2;d.sm.visible=this.ph<2;d.moon.rotation.z=a;s.visible=d.alive;const lit=m._bellLit===i;s.scale.setScalar((this.form?1.25:1)*(lit?1.28+.10*Math.sin(t*22):1))});
    u.circle.rotation.z=-t*.3;u.circle.scale.setScalar(this.form?1.35:.95);u.circle.material.opacity=.42+.18*Math.sin(t*2);
    if(Math.random()<(this.form?.55:.22)&&!o.dead){const v=R.wp(this.form?pick(['haL','haR','chest','head','elR','elL']):pick(['chest','haL','head']),_kcv5);afxPuff('wisp',v.x+rnd(-.4,.4),v.y+rnd(-.3,.3),v.z+rnd(-.4,.4),this.form?.5:.32,Math.random()<.5?0x8a6cff:0x2a1048,.8,{vy:.8})}
    /* a trail on the key when it cuts */
    if(n==='slash'&&(p==='a'||(p==='r'&&q<.25))){const v=_kcv5.set(0,0,this.form?1.9:1.45).applyMatrix4(R.b.key.matrixWorld);for(let i=0;i<2;i++)emit(v.x+rnd(-.2,.2),v.y+rnd(-.2,.2),v.z+rnd(-.2,.2),{col:0xd8ccff,col2:0x6a3aff,spd:.6,life:.35,size:.5})}}
  /* the moment he breaks */
  burst(m){this.form=1;const g=this.g,K=this.k,G=CB.t.knight;this.b.root.visible=true;this.b.cold=true;this.b.root.scale.setScalar(.55*CB_BS);const v=K.wp('chest',_kcv5);
    try{bfxBurst(v.x,v.y,v.z,BFX_EL.cardinal,3);afxSoftRing(m.x,m.z,9,CARD_COL,.8,{a:1});shockwave(m.x,m.z,9,CARD_COL,.6);shake(.9);SFX.roar();flash(m.x,m.z,0xb090ff,4)}catch(e){}
    for(let i=0;i<16;i++){const a=i/16*TAU;afxPuff('cloud',m.x+Math.sin(a)*1.6,gY(m.x,m.z)+rnd(.3,4),m.z+Math.cos(a)*1.6,1.3,0x160a24,1.2,{vx:Math.sin(a)*4,vz:Math.cos(a)*4,vy:1})}
    /* the armour he wore is thrown off as real pieces of the model */
    try{const mesh=G.mesh.armor,geo=mesh.geometry,ix=geo.index;for(const [tag,start,n] of CB_RANGES){const pc=CB_DEB[tag];if(!pc)continue;const dg=new THREE.BufferGeometry();for(const a in geo.attributes)if(!/^skin/.test(a))dg.setAttribute(a,geo.attributes[a]);dg.setIndex(new THREE.BufferAttribute(ix.array.slice(start,start+n),1));dg.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.5,0),4);
        const me=new THREE.Mesh(dg,CB.sm.find(q=>q.name==='atlas')||CB.sm[0]);me.userData.outl=1;me.castShadow=true;me.frustumCulled=false;const c=K.abs[pc],hold=new THREE.Group(),b=K.b[pc];me.position.copy(c).negate();hold.add(me);b.matrixWorld.decompose(hold.position,hold.quaternion,hold.scale);
        const o=hold.position.clone().sub(g.position);o.y=0;o.normalize();const vel=new THREE.Vector3(o.x*rnd(4,7)+rnd(-1.5,1.5),rnd(6,11),o.z*rnd(4,7)+rnd(-1.5,1.5)),av=new THREE.Vector3(rnd(-6,6),rnd(-6,6),rnd(-6,6)),q=new THREE.Quaternion();let last=0,s0=hold.scale.x;
        addFx(hold,3.4,(e,k)=>{const d=Math.max(0,Math.min(.05,e.t-last));last=e.t;vel.y-=20*d;hold.position.addScaledVector(vel,d);const y=gY(hold.position.x,hold.position.z)+.35;if(hold.position.y<y){hold.position.y=y;vel.y=Math.abs(vel.y)*.32;vel.x*=.55;vel.z*=.55;av.multiplyScalar(.45)}q.setFromEuler(_kce.set(av.x*d,av.y*d,av.z*d));hold.quaternion.premultiply(q);if(k>.72)hold.scale.setScalar(s0*Math.max(.001,(1-k)/.28))})}}catch(e){console.error(e)}}
}
const CB_BS=1.05,CB_PTS=['hips','spine','chest','neck','head','shL','elL','haL','shR','elR','haR'],CB_DEB={paulL:'paL',paulR:'paR',plateL:'plL',plateR:'plR',mitre:'mitre'};
/* the beast is a little larger than its holder: the leg code works in its own scale */
const _cbHold={position:null,rotation:null,scale:{x:1},matrixWorld:null,set(g,s){this.position=g.position;this.rotation=g.rotation;this.scale={x:g.scale.x*s};this.matrixWorld=g.matrixWorld;return this},w(root){this.matrixWorld=root.matrixWorld;return this}};

function buildCardinal2(){cbLoad();const g=new THREE.Group();g.rotation.order='YXZ';const u=g.userData={rig:'titan',dcol:CARD_COL,Q:newGiantPose(),deathPose:cardDeath2,shards:[]};
  for(const n of CB_PTS){u[n]=new THREE.Object3D();g.add(u[n])}[['hips',1.22],['spine',1.36],['chest',1.62],['neck',1.98],['head',2.1]].forEach(([n,y])=>u[n].position.y=y);
  const orb=new THREE.Group();orb.position.set(0,2.2,-.4);g.add(orb);u.orbit=orb;
  for(let i=0;i<3;i++){const s=new THREE.Group(),sm=new THREE.Group(),moon=new THREE.Group(),mb=new THREE.Mesh(new THREE.SphereGeometry(.2,24,16),brMat('cardMoon',()=>new THREE.MeshBasicMaterial({color:0x030106}))),
      mr=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('ring'),color:0xd8c8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})),mg=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('glow'),color:0x7a4aff,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
    mr.scale.set(.58,.58,1);mg.scale.set(.95,.95,1);mb.userData.outl=1;moon.add(mg,mb,mr);moon.visible=false;s.add(sm,moon);s.userData={sm,moon,a:i/3*TAU,alive:true};orb.add(s);u.shards.push(s)}
  const circ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:afxTex('rune'),color:0x6a4acc,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending}));circ.rotation.x=-Math.PI/2;circ.position.y=.04;circ.userData.outl=1;g.add(circ);u.circle=circ;
  g.scale.setScalar(2.5);
  /* hits light the model up without swapping its materials */
  u.bg={flash(col,dur){CB.fT=CB.fD=Math.max(.07,dur||.08);CB.uFlC.value.set(col===0xffffff?0xd8c8ff:col)}};
  const make=()=>{const c=new CardCtl(g);Object.defineProperty(g,'cb',{value:c,configurable:true});CB.live=c};if(CB.ready)make();else CB.cb.push(make);return g}
{const _up=update;update=function(dt){_up(dt);if(CB.fT>0){CB.fT-=dt;CB.uFl.value=Math.max(0,CB.fT/CB.fD)*.38}else CB.uFl.value=0}}

/* ---------- hooks ---------- */
MOB.cardinal.build=buildCardinal2;MOB.cardinal._bgl=1;if(typeof BGL!=='undefined'){delete BGL.has.cardinal;delete BGL.cfg.cardinal}
TPOSE.cardinal=(m,dt)=>{const c=m.mesh.cb;m.y=0;if(!c||(m.intro>0&&!m._cbIn))return;const A_=AP(m);let n=A_.n;if(!n&&m.castT>0)n='cast';c.update(m,dt,n,A_.ph||'a',A_.k||0)};
/* entrance: darkness, he weaves himself out of stars, then sets the key down and the floor answers */
TINTRO.cardinal=(m,dt,ti,k)=>{m.y=0;if(!m.introFx){m.introFx=1;darkenWorld(true,.55);timers.push({t:4.6,fn:()=>darkenWorld(false)})}
  const c=m.mesh.cb;m.mesh.visible=ti>.6;if(ti>.6&&!m.app){m.app=1;bfxBurst(m.x,gY(m.x,m.z)+2,m.z,BFX_EL.cardinal,2.2);afxSoftRing(m.x,m.z,6,CARD_COL,.8,{a:.9})}
  if(c){const x=ti-.6;cbSet(c.k.mats,'uDis',Math.max(0,1-x/1.7));cbSet(c.k.mats,'uHeat',1+Math.max(0,1.6-x)*1.2);m.mesh.updateMatrixWorld();c.update(m,dt,ti>2.2&&ti<4.4?'slam':'',ti<3.1?'w':ti<3.45?'a':'r',ti<3.1?(ti-2.2)/.9:ti<3.45?(ti-3.1)/.35:(ti-3.45)/.9)}
  if(ti>3.2&&!m.roared){m.roared=1;SFX.roar();shockwave(m.x,m.z,10,CARD_COL,.6);afxSoftRing(m.x,m.z,8,0xffffff,.6,{a:.8});shake(.5)}
  if(m.intro<=dt&&c)cbSet(c.k.mats,'uDis',0)};
/* the end: he sinks, the bell falls, the void leaves him as sparks */
function cardDeath2(c,dt){const g=c.mesh,u=g.userData,b=g.cb;if(!c.init){c.init=1;bfxBurst(g.position.x,g.position.y+4,g.position.z,{c:0xffd890,h:0xffffff},2.6);u.shards.forEach(s=>{s.userData.fall=1});addText(g.position.x,6,g.position.z,'Тиша печатки…','#ffe0a0',2.4);c.fake={x:g.position.x,z:g.position.z,hp:1,maxHp:1,_ph:b?b.ph:0,hitT:0,_bellLit:-1}}
  if(b){b.update(c.fake,dt,'death','a',Math.min(1,c.t/1.1),{dead:1,nolook:1});if(b.tr>=0&&b.tr<2.2)b.tr=2.2,b.k.root.visible=!b.form;const M=b.rig().mats,d=Math.max(0,(c.t-1.9)/2.6);cbSet(M,'uDis',Math.min(1,d));cbSet(M,'uHeat',c.t<1.9?1+c.t*.5:1);cbSet(CB.sm,'uDis',Math.min(1,d*1.2))}
  u.circle.material.opacity*=Math.max(0,1-c.t/2.5);if(c.t>.6&&c.t<4.2&&Math.random()<.8){const p=g.position;emit(p.x+rnd(-1.8,1.8),p.y+rnd(.5,4.5),p.z+rnd(-1.8,1.8),{col:Math.random()<.5?0xffd890:0xb090ff,col2:0xffffff,spd:.6,up:2.2,life:1.1,size:.4})}
  if(c.t>4.9){scene.remove(g);cbSet(CB.sm,'uDis',0);return true}return false}
/* the model starts loading as soon as the portal opens (or the test fight is chosen), so he is ready when he appears */
if(typeof openPortal==='function'){const _op=openPortal;openPortal=function(){cbLoad();return _op.apply(this,arguments)}}
if(typeof buildArea==='function'){const _ba=buildArea;buildArea=function(w,d,kind,bk){if(bk==='abyss')cbLoad();return _ba.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#tSecret,[data-boss="voidlord"]');if(b)cbLoad()},true);
