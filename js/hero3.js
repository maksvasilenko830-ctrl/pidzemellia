/* =====================================================================
   THE NEW HEROES — sculpted models (js/hg_<class>.js) with their own movement. Needs mage3.js.
   One rig for all (springs on the body, two-bone arms and legs, planted feet, simulated cloth and hair);
   every hero brings a table of poses and a function that says which of them is played now.
   Visual only: stats, damage, timings and hitboxes are untouched.
   ===================================================================== */
const H3={D:{},K:['P','hr','sp','ch','hd','R','Rf','Rp','L','Lf','Lp','cL','cR'],v:[...Array(8)].map(()=>new THREE.Vector3()),q:new THREE.Quaternion(),m:new THREE.Matrix4()};
const H3B={P:[0,0,0],hr:[0,0,0],sp:[.02,0,0],ch:[0,0,0],hd:[.02,0,0],R:[.40,.98,.12],Rf:[.05,-.92,.35],Rp:[-1,0,.1],L:[-.40,.98,.12],Lf:[-.05,-.92,.35],Lp:[1,0,.1],cL:[.5,.35],cR:[.5,.35]};
/* poses every hero shares until its own table says otherwise */
const H3S={hit:{P:[0,-.04,-.07],sp:[-.30,.12,.05],hd:[.30,0,.1]},
  knees:{P:[0,-.46,-.06],hr:[.12,0,0],sp:[.36,.05,0],hd:[.45,0,.1],R:[.34,.86,.30],Rf:[0,-.7,.7],L:[-.30,.84,.34],Lf:[.2,-.7,.7]},
  fall:{P:[-.05,-.76,-.02],hr:[1.18,.15,-.1],sp:[.35,.1,0],hd:[.25,.4,0],R:[.46,.16,.72],Rf:[.3,-.05,1],Rp:[0,-1,0],L:[-.40,.14,.72],Lf:[-.3,-.05,1],Lp:[0,-1,0]}};
/* a blade direction b in a pose gives the turn of the hand */
function h3Fix(P){for(const n in P){const p=P[n],X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];if(p.Rb){p.Rf=p.Rf||(P.rest||{}).Rf||H3B.Rf;p.Rp=X(p.Rf,p.Rb);delete p.Rb}if(p.Lb){p.Lf=p.Lf||(P.rest||{}).Lf||H3B.Lf;p.Lp=X(p.Lb,p.Lf);delete p.Lb}}return P}
class H3Rig extends MageRig{
  constructor(g,ctl,D){super(g,ctl);this.D=D;h3Fix(D.P);this.PS=Object.assign({},H3S,D.P);const R=this.rest=Object.assign({},H3B,D.P.rest);this.T={};this.x={};this.v={};for(const k of H3.K){this.T[k]=R[k].slice();this.x[k]=R[k].slice();this.v[k]=R[k].map(()=>0)}
    const B=this.B;this.fg={};for(const S of'LR')this.fg[S]={f:[0,1,2,3].map(i=>[B['fa'+i+S],B['fb'+i+S]]),t:[B['ta'+S],B['tb'+S]]};
    this.chains=(D.chains||[]).map(c=>new MgChain(this,c[0],new THREE.Vector3(...c[1]),c[2]||{})).filter(c=>c.n>1);
    this.cl=ctl.cloths;this.tw=0;this.feet.forEach(f=>f.hx=(f.s==='L'?-1:1)*(D.stance||.115));this.st={};this.lq=new THREE.Quaternion();this.rq=new THREE.Quaternion();this.lt=new THREE.Vector3();this.rt=new THREE.Vector3()}
  to(p,w=1){if(typeof p==='string')p=this.PS[p];if(!p||w<=0)return;for(const k in p){const t=this.T[k],a=p[k];if(!t||!a.length)continue;for(let i=0;i<t.length;i++)t[i]+=(a[i]-t[i])*w}}
  tl(t,K,w=1){let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const A=K[i],C=K[Math.min(i+1,K.length-1)],k=C[0]>A[0]?mgE((t-A[0])/(C[0]-A[0])):0,a=this.PS[A[1]],b=this.PS[C[1]],o={};for(const n of H3.K){const x=a[n]||(b[n]&&this.T[n].slice()),y=b[n]||(a[n]&&this.T[n].slice());if(x)o[n]=x.map((v,j)=>v+(y[j]-v)*k)}this.to(o,w)}
  steps(dt,s2){super.steps(dt,this.tw?{yaw:s2.yaw+this.tw,vx:s2.vx,vz:s2.vz,turn:0}:s2)}
  tick(dt,o,ow){const u=this.u,s2=u.s2,T=this.T,D=this.D;if(!s2)return;this.ti+=dt;const t=this.ti;this.steps(dt,s2);const mv=this.mv,run=Math.min(1,this.sp/6.2),br=Math.sin(t*1.8),id=1-mv,R=this.rest;
    for(const k of H3.K)for(let i=0;i<R[k].length;i++)T[k][i]=R[k][i];
    T.P[1]+=br*.006*id;T.P[0]+=Math.sin(t*.55)*.016*id;T.hr[2]+=Math.sin(t*.55)*.02*id;T.sp[0]+=br*.013;T.ch[0]+=br*.015;T.hd[1]+=(Math.sin(t*.43)*.18+Math.sin(t*.97)*.07)*id;T.hd[0]+=Math.sin(t*.61)*.03;T.L[1]+=Math.sin(t*1.8+.7)*.010;T.R[1]+=Math.sin(t*1.8+.3)*.010;T.cL[0]+=Math.sin(t*2.1)*.06*id;T.cR[0]+=Math.sin(t*1.7)*.06*id;
    const c={w:11,z:.74,lift:0,heat:1,wind:0,t,dt,mv,run,id,o,ow,s2,f:Math.max(-1,Math.min(1,this.lvz/6)),s:Math.max(-1,Math.min(1,this.lvx/6))};
    if(mv>0){if(this.PS.run)this.to(this.PS.run,mv*(.45+.55*run));const ph=this.gait*Math.PI*2,sn=Math.sin(ph)*(c.f>=-.1?1:-1),c2=Math.cos(ph*2),A=D.arm||.24;T.sp[0]+=(c.f*(D.lean||.20)-.06)*mv*run;T.sp[2]+=-c.s*.12*mv;T.hr[1]+=(-sn*.17+c.s*.5)*mv;T.sp[1]+=(sn*.28-c.s*.45)*mv;T.hd[1]+=-(T.hr[1]+T.sp[1])*.8*mv;T.hr[2]+=Math.cos(ph)*.05*mv;T.P[1]+=(-.05*run+c2*(D.bob||.034)*(.5+run))*mv;
      T.L[2]+=-sn*A*(D.armL??1)*run*mv;T.L[1]+=Math.abs(sn)*.05*(D.armL??1)*mv;T.R[2]+=sn*A*(D.armR??1)*run*mv;T.R[1]+=Math.abs(sn)*.05*(D.armR??1)*mv;c.w=15}
    T.sp[2]+=Math.max(-.12,Math.min(.12,-s2.turn*.02));
    const st=o.strike||0;c.hitNew=st>this.sL+.2;if(c.hitNew){this.at=0;this.ak=(this.ak+1)%6}this.sL=st;this.at+=dt;c.at=this.at;
    const sk=s2.sk;if(sk&&sk!==this.skRef){this.skRef=sk;this.skT=0;this.skI=sk.i;c.skNew=1}this.skT=(this.skT==null?9:this.skT)+dt;c.sT=this.skT;c.si=this.skI;c.ch=ow&&ow.ch;c.dash=ow&&ow.dash;c.buff=(ow&&ow.buff)||{};
    const busy=ow&&(ow.ch||ow.swing>0||ow.dash||this.skT<1);if(mv>.1||busy){this.breakT=5+Math.random()*4;if(this.brk<9)this.brk=9}if((this.breakT-=dt)<0){this.brk=0;this.brkK=Math.random();this.breakT=9+Math.random()*7}if(this.brk<9)this.brk+=dt;c.brk=this.brk;c.tw=null;
    D.act(this,T,c);if(c.dash&&this.PS.dash&&!c.noDash){this.to('dash',1);c.w=30}
    const vic=Math.min(1,o.victory||0);if(vic>0&&this.PS.win)this.to('win',vic);const hit=Math.min(1,o.hit||0);if(hit>0&&!c.noHit){this.to('hit',hit*.8);c.w=Math.max(c.w,30)}
    if(this.dead!=null){const d=this.dead;this.tl(d,[[0,'hit'],[.18,'hit'],[.55,'knees'],[1.05,'knees'],[1.6,'fall'],[9,'fall']],1);c.w=d<1.05?14:10;c.z=.8;c.lift=0;c.heat=Math.max(.05,1-d*.7);c.tw=null;this.down=mgE((d-1.05)/.5)}else this.down=0;
    const N=Math.max(1,Math.ceil(dt*c.w/.3)),h=dt/N;for(const k of H3.K){const tt=T[k],x=this.x[k],v=this.v[k],W=k==='hd'?c.w*.8:k[0]==='c'?c.w*1.2:c.w;for(let i=0;i<tt.length;i++)for(let n=0;n<N;n++){v[i]+=((tt[i]-x[i])*W*W-2*c.z*W*v[i])*h;x[i]+=v[i]*h}}
    this.lift+=(c.lift-this.lift)*(1-Math.exp(-9*dt));this.heat+=(c.heat-this.heat)*(1-Math.exp(-14*dt));this.wind=(this.wind||0)+(c.wind-(this.wind||0))*(1-Math.exp(-4*dt));this.tw=c.tw==null?0:c.tw;this.cx=c;
    this.pose(dt);if(D.after)D.after(this,c,dt);if(this.fol){const g=this.g;g.updateMatrixWorld(true);for(const [a,b] of this.fol){const p=a.parent;if(!p)continue;H3.m.copy(p.matrixWorld).invert().multiply(b.matrixWorld).decompose(a.position,a.quaternion,H3.v[7])}}for(const m of this.c.collectMats())if(m.userData.uHeat)m.userData.uHeat.value=.85+.25*Math.min(this.heat,6)}
  pose(dt){const u=this.u,x=this.x,R0=this.R0,g=this.g,V=MG.v,sc=g.scale.x;
    u.body.position.y=0;u.body.rotation.set(0,u.body.rotation.y,0);
    u.hips.position.set(R0.hips.x+x.P[0],R0.hips.y+x.P[1],R0.hips.z+x.P[2]);u.hips.rotation.set(x.hr[0],x.hr[1]+(this.tw||0),x.hr[2]);u.spine.rotation.set(x.sp[0]*.55,x.sp[1]*.5,x.sp[2]*.5);u.chest.rotation.set(x.sp[0]*.45+x.ch[0],x.sp[1]*.5+x.ch[1],x.sp[2]*.5+x.ch[2]);u.chest.scale.set(1,1,1);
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
    const hq=(q,f,p,sg)=>{const Y=V[11].set(f[0],f[1],f[2]).normalize().negate(),X=V[10].set(p[0]*sg,p[1]*sg,p[2]*sg);X.addScaledVector(Y,-X.dot(Y)).normalize();const Z=V[12].crossVectors(X,Y);q.setFromRotationMatrix(MG.m[4].makeBasis(X,Y,Z))};
    hq(this.rq,x.Rf,x.Rp,-1);hq(this.lq,x.Lf,x.Lp,1);this.rt.set(...x.R);this.lt.set(...x.L);if(this.D.hands)this.D.hands(this,this.cx);
    if(this.tw){const q=H3.q.setFromAxisAngle(H3.v[7].set(0,1,0),this.tw);this.rt.applyQuaternion(q);this.lt.applyQuaternion(q);this.rq.premultiply(q);this.lq.premultiply(q)}
    this.arm('R',this.rt,this.rq,Mc,Cinv,qC,qCi);this.arm('L',this.lt,this.lq,Mc,Cinv,qC,qCi);
    for(const S of'LR'){const c0=x['c'+S],sg=S==='L'?1:-1,F=this.fg[S];F.f.forEach((f,i)=>{if(!f[0])return;const k=Math.max(-.1,c0[0]+.08*i*c0[0]);f[0].rotation.set((i-1.5)*-.10*(1-Math.min(1,c0[0])),0,k*sg);f[1]&&f[1].rotation.set(0,0,k*1.15*sg)});if(F.t[0]){F.t[0].rotation.set(0,.2*sg,c0[1]*sg);F.t[1].rotation.set(0,0,c0[1]*.9*sg)}const pa=this.B['pa'+S];if(pa)pa.quaternion.identity().slerp(u['arm'+S].quaternion,.34)}
    this.save()}
  save(){const S=this.snap||(this.snap=[...HGL_BONES.filter(n=>n!=='body'&&this.u[n]).map(n=>this.u[n]),this.u.weapon].filter(Boolean).map(o=>[o,new THREE.Vector3(),new THREE.Quaternion()]));for(const [o,p,q] of S){p.copy(o.position);q.copy(o.quaternion)}}
  cloth(dt){if(this.D.robe)return MageRig.prototype.cloth.call(this,dt);const c=this.c,mesh=this.g,sc=mesh.scale.x;if(dt<=0)return;mesh.updateMatrixWorld(true);const cols=c.colliders(),t=this.ti,ground=x=>(typeof gY==='function'?gY(x.x,x.z):mesh.position.y),W=this.wind||0;const wind=(this.wv||(this.wv=new THREE.Vector3())).set(Math.sin(t*.7)*.9+Math.sin(t*2.3)*.4,W*(5+2*Math.sin(t*3)),Math.cos(t*.5)*.7),f=dt*60,lim=this.dead>1.0;
    for(const C of this.cl){const o=(this.D.cl||{})[C.prefix]||{};C.step(dt,cols,ground,wind);if(!lim){const M=C.P[0].b.parent.matrixWorld,v=MG.v[0],k=o.pull??.05;for(const p of C.P)if(!p.pin)p.x.lerp(v.copy(p.rest).applyMatrix4(M),1-Math.pow(1-k*(1.5-p.r/C.R),f));if(o.back){const I=MG.m[4].copy(this.u.hips.matrixWorld).invert(),H=this.u.hips.matrixWorld;for(const p of C.P){if(p.pin)continue;v.copy(p.x).applyMatrix4(I);if(v.z>-o.back){v.z=-o.back;p.x.copy(v.applyMatrix4(H))}}}}C.apply()}
    for(const ch of this.chains)ch.step(dt,sc)}
}
/* a rigid piece of the model in the hand: bow, sword, hammer ... */
function h3Piece(rig,name,parent,o={}){let f=null;HGL.tm[rig.c.cls].scene.traverse(q=>{if(q.isMesh&&q.name===name)f=q});if(!f)return null;const src=rig.wsrc||(rig.wsrc=f.material.clone()),M=rig.mk(src);M.userData.rim=.08;const m=new THREE.Mesh(f.geometry,M);m.name='h3_'+name;m.castShadow=!o.glow;m.receiveShadow=true;m.frustumCulled=false;m.userData.outl=1;m.userData.noMerge=1;m.userData.hv=1;const g=new THREE.Group();g.add(m);g.name='h3g_'+name;parent.add(g);g.mesh=m;return g}
/* basis: where the piece's own x, y, z point in the frame of the hand */
function h3Set(g,p,x,y,z){g.position.set(...p);g.quaternion.setFromRotationMatrix(H3.m.makeBasis(H3.v[0].set(...x),H3.v[1].set(...y),H3.v[2].set(...z)))}
/* the left hand joins the right one on a long haft: s metres from it towards the head of the weapon, k 0..1 */
function h3Two(r,s,k,phi=-.5){if(k<=.001)return;const v=H3.v,q=H3.q.copy(r.rq).multiply(h3Two.q.setFromAxisAngle(v[7].set(0,0,1),phi));const gp=v[4].set(-.030,-.088,.010).applyQuaternion(r.rq).add(r.rt),ax=v[5].set(0,0,1).applyQuaternion(r.rq);gp.addScaledVector(ax,s).sub(v[6].set(.030,-.088,.010).applyQuaternion(q));r.lt.lerp(gp,k);r.lq.slerp(q,k)}
h3Two.q=new THREE.Quaternion();
/* a soft trail drawn between two points of a blade */
function h3Trail(r,col,N=46){const g=new THREE.BufferGeometry(),P_=new Float32Array(N*6),A=new Float32Array(N*2),K=[];g.setAttribute('position',new THREE.BufferAttribute(P_,3));g.setAttribute('a',new THREE.BufferAttribute(A,1));const uv=new Float32Array(N*2);for(let i=0;i<N;i++){uv[i*2]=0;uv[i*2+1]=1}g.setAttribute('k',new THREE.BufferAttribute(uv,1));const ix=[];for(let i=0;i<N-1;i++){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(col)}},vertexShader:'attribute float a,k;varying float A,K;void main(){A=a;K=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying float A,K;uniform vec3 c;void main(){float e=pow(clamp(K,0.,1.),2.2)*(1.-.55*smoothstep(.94,1.,K));gl_FragColor=vec4(c*(1.+K*.6),clamp(A*A,0.,1.)*e*.42);}',transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));m.frustumCulled=false;m.renderOrder=8;m.userData.outl=1;m.userData.noMerge=1;m.userData.hv=1;r.g.add(m);m.visible=false;
  const L=[],R_=10,U=(N-1)/(R_-1),cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);return{m,push(p,q,on,dt){L.unshift({p:p.clone(),q:q.clone(),a:on?1:0});if(L.length>R_)L.length=R_;let any=0;const E=i=>L[Math.max(0,Math.min(i,L.length-1))];for(let i=0;i<N;i++){const f=i/U,b=Math.floor(f),t=f-b,A0=E(b-1),B=E(b),C=E(b+1),D_=E(b+2);const a=Math.min(B.a,t>0?C.a:1)*(1-i/(N-1));any=Math.max(any,a);let n=i*6;for(const k of['p','q'])for(const x of['x','y','z'])P_[n++]=cr(A0[k][x],B[k][x],C[k][x],D_[k][x],t);A[i*2]=A[i*2+1]=a}m.visible=any>.01;if(m.visible){g.attributes.position.needsUpdate=g.attributes.a.needsUpdate=true}},col(h){m.material.uniforms.c.value.set(h)}}}
/* ---------- THE HUNTRESS: bow in the left hand, the arrow comes from the quiver, the string bends to her fingers ---------- */
H3.D.archer={lean:.24,bob:.040,armL:.35,stance:.12,cl:{cape:{pull:.030,back:.13},skirt:{pull:.12}},
  chains:[[['ht0','ht1','ht2','ht3','ht4','ht5'],[-.01,-.09,.02],{st:.07,g:1}],[['lkL0','lkL1','lkL2'],[0,-.08,0],{st:.12,g:.9}],[['lkR0','lkR1','lkR2'],[0,-.08,0],{st:.12,g:.9}]],
  P:{rest:{hr:[0,.22,0],sp:[.03,.10,0],hd:[.02,-.24,.03],L:[-.40,1.00,.17],Lf:[.02,-.62,.78],Lp:[1,-.1,0],cL:[1.25,.8],R:[.37,.98,.05],Rf:[-.15,-.95,.2],Rp:[-1,0,-.1],cR:[.35,.3]},
    run:{P:[0,-.04,.02],sp:[.12,0,0],hd:[-.08,0,0],hr:[0,0,0],L:[-.40,1.03,.13],Lf:[.10,-.30,.95],Lp:[.9,-.35,0],R:[.34,1.05,.12],Rf:[0,-.4,.9],cR:[.9,.6]},
    aim:{P:[0,-.05,-.02],hr:[0,.55,0],sp:[.02,.70,.03],hd:[.02,-1.02,.06],L:[-.13,1.47,.62],Lf:[-.05,0,1],Lp:[1,0,0],R:[.085,1.50,.055],Rf:[-.72,.05,.68],Rp:[-.6,-.1,-.7],cR:[1.15,.4]},
    loose:{P:[0,-.05,.0],hr:[0,.55,0],sp:[0,.80,.03],hd:[.02,-1.10,.06],L:[-.15,1.45,.60],Lf:[-.05,-.12,1],Lp:[1,0,0],R:[.26,1.52,-.20],Rf:[-.35,.35,-.2],Rp:[-.6,.2,.7],cR:[.15,.1]},
    reach:{hr:[0,.45,0],sp:[-.06,.55,.02],hd:[.06,-.80,.05],L:[-.24,1.32,.50],Lf:[.0,-.18,1],Lp:[1,0,0],R:[.02,1.80,-.17],Rf:[-.55,-.35,-.7],Rp:[-.3,-.7,.4],cR:[.7,.4]},
    nock:{hr:[0,.5,0],sp:[.02,.62,.02],hd:[.10,-.88,.05],L:[-.15,1.42,.58],Lf:[0,-.05,1],Lp:[1,0,0],R:[-.03,1.42,.36],Rf:[-.75,.0,.6],Rp:[-.6,-.1,-.7],cR:[1.05,.4]},
    fanA:{P:[0,-.12,.02],hr:[0,.5,0],sp:[.10,.62,.25],hd:[0,-.95,-.05],L:[-.10,1.32,.62],Lf:[0,-.05,1],Lp:[.35,-.95,0],R:[.14,1.33,.02],Rf:[-.72,.0,.68],Rp:[-.3,-.9,-.3],cR:[1.1,.4]},
    fanB:{P:[0,-.12,.05],hr:[0,.5,0],sp:[.06,.80,.25],hd:[0,-1.1,-.05],L:[-.12,1.30,.62],Lf:[0,-.10,1],Lp:[.35,-.95,0],R:[.38,1.34,-.20],Rf:[.2,.3,-.6],Rp:[-.2,-.9,.2],cR:[.1,.1]},
    kick:{P:[0,-.10,-.16],hr:[0,.55,0],sp:[-.22,.82,.05],hd:[.18,-1.12,.05],L:[-.16,1.56,.56],Lf:[-.05,.30,1],Lp:[1,0,0],R:[.34,1.50,-.30],Rf:[-.1,.3,-.7],Rp:[-.6,.1,.7],cR:[.1,.1]},
    twirl:{P:[0,.05,0],sp:[-.10,0,0],hd:[-.05,0,0],L:[-.58,1.40,.12],Lf:[-.85,.2,.4],Lp:[.4,0,-.9],R:[.56,1.46,.05],Rf:[.9,.25,.2],Rp:[0,-1,0],cR:[.05,.05]},
    sky:{P:[0,-.14,-.03],hr:[.0,.50,0],sp:[-.26,.66,.05],hd:[-.22,-.95,.08],L:[-.12,1.78,.46],Lf:[0,.62,.78],Lp:[1,0,0],R:[.10,1.52,.04],Rf:[-.62,.35,.62],Rp:[-.6,-.1,-.7],cR:[1.1,.4]},
    skyL:{P:[0,-.13,-.02],hr:[.0,.50,0],sp:[-.24,.74,.05],hd:[-.22,-1.0,.08],L:[-.13,1.76,.46],Lf:[0,.58,.80],Lp:[1,0,0],R:[.22,1.45,-.14],Rf:[-.3,.4,-.1],Rp:[-.6,.1,.6],cR:[.25,.1]},
    dash:{P:[0,-.16,.12],sp:[.46,.1,0],hd:[-.38,0,0],L:[-.42,1.05,-.28],Lf:[-.1,-.4,-.9],Lp:[1,0,0],R:[.40,1.02,-.25],Rf:[.1,-.4,-.9]},
    look:{sp:[-.02,-.15,0],hd:[-.10,-.45,.06],R:[.14,1.80,.24],Rf:[-.92,.1,.1],Rp:[0,-1,.2],cR:[.0,.1]},
    test:{hr:[0,.3,0],sp:[.06,.2,0],hd:[.30,-.1,.10],L:[-.10,1.26,.42],Lf:[.35,-.1,.9],Lp:[.9,.3,-.3],R:[.09,1.30,.30],Rf:[-.8,.1,.5],Rp:[-.5,0,-.8],cR:[.9,.4]},
    win:{sp:[-.12,0,0],hd:[-.22,-.1,0],L:[-.42,1.92,.12],Lf:[-.1,.95,.2],Lp:[1,0,.2],R:[.30,1.12,.22],Rf:[-.7,.1,.4],Rp:[-.2,-.2,-1],cR:[1.2,.8]}},
  bind(r,u){r.bow=h3Piece(r,'bow',u.handL);/* limbs along the thumb, the arrow along the forearm */h3Set(r.bow,[.026,-.080,.010],[1,0,0],[0,0,1],[0,-1,0]);r.arrow=h3Piece(r,'arrow',r.bow);r.arrow.visible=false;
    const M=new THREE.MeshBasicMaterial({color:0xe8e0c8});r.str=[1,-1].map(()=>{const g=new THREE.CylinderGeometry(.0032,.0032,1,5).translate(0,.5,0),m=new THREE.Mesh(g,M);m.frustumCulled=false;m.userData.outl=1;m.userData.hv=1;r.bow.add(m);return m});r.strC=M;r.nk=new THREE.Vector3(0,0,-.035);r.dr=0},
  act(r,T,c){const cd=Math.max(.28,(c.ow&&c.ow.cd)||.45),q=Math.min(1.25,cd/.42),a=c.at/q,S=r.st;c.arrow=0;c.draw=0;
    /* basic shot: loose, back to the quiver, nock, draw again; she lowers the bow when nobody is shot at */
    const held=c.ow&&typeof P!=='undefined'&&c.ow===P&&typeof mouseDown!=='undefined'&&mouseDown;S.h=held?.55:Math.max(0,(S.h||0)-c.dt);
    if(c.at<1.5){const W=c.at<.75||S.h>0?1:1-mgE((c.at-.75)/.5);r.tl(a,[[0,'loose'],[.07,'loose'],[.17,'reach'],[.21,'reach'],[.30,'nock'],[.40,'aim'],[3,'aim']],W);c.w=a<.45?32:18;c.z=.72;c.arrow=a>.19&&a<9&&W>.5?1:0;c.draw=a>.29?Math.min(1,(a-.29)/.10):0;if(a<.10)c.heat=2}
    if(c.si===0&&c.sT<.75){const W=1-mgE((c.sT-.42)/.3);r.tl(c.sT,[[0,'fanA'],[.05,'fanB'],[.5,'fanB']],W);c.w=34;c.z=.62;c.arrow=c.draw=0}
    if(c.si===1&&c.sT<.9){const W=1-mgE((c.sT-.50)/.35);r.tl(c.sT,[[0,'aim'],[.05,'kick'],[.22,'kick'],[.6,'loose']],W);c.w=36;c.z=.55;c.heat=3;c.arrow=c.draw=0}
    if(c.si===2&&c.sT<.62){const k=c.sT/.62;c.tw=-mgE(k)*Math.PI*2;r.to('twirl',1-mgE((k-.75)/.25));c.lift=k<.7?.8:0;T.P[1]+=Math.sin(Math.PI*Math.min(1,k*1.1))*.22;c.w=30;c.wind=1}
    if(c.buff.evade>0){c.wind=Math.max(c.wind,.35);T.sp[2]+=Math.sin(c.t*5)*.05;T.P[1]+=Math.abs(Math.sin(c.t*5))*.02}
    if(c.ch&&c.ch.type==='barrage'){const p=(c.t*7.5)%1;r.tl(p,[[0,'skyL'],[.25,'skyL'],[.7,'sky'],[1,'sky']],1);c.w=38;c.z=.7;c.arrow=p>.3?1:0;c.draw=p<.12?0:Math.min(1,(p-.12)/.55);c.heat=2.5;c.wind=.3}
    if(c.brk<4){const b=c.brk,W=mgE(b/.6)*(1-mgE((b-3)/.7));r.to(r.brkK<.5?'look':'test',W);c.w=8;if(r.brkK>=.5)c.draw=Math.max(0,Math.sin((b-1)*2.4))*.35*W}
    if(c.dash)c.arrow=0},
  after(r,c,dt){const u=r.u,B=r.bow;if(!B)return;u.handR.updateWorldMatrix(true,false);B.updateWorldMatrix(true,false);const p=H3.v[4].set(-.030,-.092,.018).applyMatrix4(u.handR.matrixWorld);B.worldToLocal(p);
    const d=r.dead!=null?0:c.draw,rest=H3.v[5].set(0,0,-.035);r.dr+=(d-r.dr)*(1-Math.exp(-(d<r.dr?70:26)*dt));const k=Math.min(1,r.dr*1.15);if(p.z>-.04||p.length()>1.1)r.nk.lerp(rest,.6);else r.nk.copy(rest).lerp(p,k);const tw=(1-k)*Math.max(0,.12-(c.at||9))*.25*Math.sin(c.at*260);r.nk.x+=tw;
    const bend=k*.10;B.mesh.scale.set(1,1-bend*.35,1+bend*2.2);[1,-1].forEach((s,i)=>{const m=r.str[i],q=H3.v[6].set(0,s*.655*(1-bend*.35),-.034*(1+bend*2.2)).sub(r.nk),l=q.length();m.position.copy(r.nk);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(H3.v[7].set(0,1,0),q.multiplyScalar(1/l))});
    r.arrow.visible=!!c.arrow&&k>.12&&r.dead==null;if(r.arrow.visible){r.arrow.position.copy(r.nk);const t=H3.v[6].set(.012,.028,.02).sub(r.nk).normalize();r.arrow.quaternion.setFromUnitVectors(H3.v[7].set(0,0,1),t)}}};
/* ---------- THE SHIELD OF THE OUTPOST: heavy steps, the shield leads, the sword follows ---------- */
H3.D.tank={lean:.16,bob:.050,armL:.25,armR:.7,arm:.20,stance:.165,cl:{cape:{pull:.030,back:.15},tab:{pull:.14}},
  P:{rest:{P:[0,-.03,0],hr:[0,-.12,0],sp:[.05,-.10,0],hd:[.0,.20,0],R:[.46,.98,.06],Rf:[.15,-.88,-.30],Rb:[.32,-.42,.85],cR:[1.35,.8],L:[-.36,1.12,.34],Lf:[.72,-.05,.55],Lp:[.50,0,-.85],cL:[1.35,.8]},
    run:{P:[0,-.07,.02],hr:[0,0,0],sp:[.16,-.12,0],hd:[-.08,.1,0],R:[.50,1.02,-.05],Rf:[.20,-.55,.60],Rb:[.25,-.45,-.85],L:[-.30,1.18,.38],Lf:[.72,.05,.55],Lp:[.50,0,-.85]},
    upW:{P:[0,.0,-.04],sp:[-.16,-.55,-.05],hd:[.05,.45,0],R:[.36,1.80,-.10],Rf:[.05,.65,-.25],Rb:[-.10,-.25,-.95],L:[-.32,1.18,.42]},
    up:{P:[0,-.12,.12],hr:[.05,.15,0],sp:[.34,.50,.06],hd:[-.15,-.35,0],R:[.02,1.02,.62],Rf:[-.30,-.45,.84],Rb:[-.25,-.30,.90],L:[-.46,1.16,.10],Lf:[.60,-.2,.5]},
    sideW:{P:[0,-.05,-.02],sp:[.05,.62,0],hd:[0,-.5,0],R:[-.16,1.30,.40],Rf:[-.85,.10,.35],Rb:[-.75,.35,-.45],L:[-.44,1.10,.20]},
    side:{P:[0,-.09,.09],sp:[.14,-.62,-.05],hd:[0,.45,0],R:[.66,1.22,.34],Rf:[.75,-.05,.65],Rb:[.80,-.02,.60],L:[-.30,1.15,.40]},
    bashW:{P:[0,-.06,-.08],sp:[-.05,.50,0],hd:[0,-.35,0],L:[-.34,1.20,.14],Lf:[.62,.1,.7],Lp:[.6,0,-.8],R:[.50,1.05,-.15]},
    bash:{P:[0,-.10,.18],hr:[.04,-.10,0],sp:[.22,-.55,0],hd:[-.05,.45,0],L:[-.10,1.32,.66],Lf:[.60,.1,.78],Lp:[.35,-.05,-.95],R:[.54,1.10,-.20],Rf:[.2,-.5,-.4],Rb:[.3,.3,-.9]},
    whirl:{P:[0,-.12,0],sp:[.06,0,0],hd:[0,0,0],L:[-.66,1.26,.22],Lf:[-.60,.05,.75],Lp:[.95,0,.35],R:[.68,1.22,.12],Rf:[.95,-.05,.2],Rb:[.95,-.02,.25],cR:[1.35,.8]},
    ram:{P:[0,-.20,.20],hr:[.10,0,0],sp:[.52,-.25,0],hd:[-.42,.2,0],L:[-.12,1.22,.62],Lf:[.75,.05,.55],Lp:[.25,.05,-.97],R:[.48,1.00,-.35],Rf:[.1,-.45,-.8],Rb:[.2,.1,-.97]},
    wall:{P:[0,-.24,.02],hr:[0,-.20,0],sp:[.24,-.22,0],hd:[-.12,.38,0],L:[-.10,1.12,.52],Lf:[.88,-.05,.35],Lp:[.20,.02,-.98],R:[.46,1.42,-.02],Rf:[.05,.45,.3],Rb:[-.35,.35,.87]},
    slamU:{P:[0,.06,-.06],sp:[-.34,0,0],hd:[-.22,0,0],R:[.13,1.98,-.02],Rf:[-.10,.80,-.30],Rb:[0,-.10,-1],L:[-.14,1.92,.06],Lf:[.35,.80,.1],Lp:[.3,.0,-1]},
    slamD:{P:[0,-.34,.14],hr:[.12,0,0],sp:[.62,0,0],hd:[-.25,0,0],R:[.10,.66,.66],Rf:[-.10,-.80,.55],Rb:[0,-.75,.66],L:[-.24,.78,.58],Lf:[.5,-.6,.6],Lp:[.6,.2,-.75]},
    dash:{},
    knock:{sp:[.02,-.10,0],hd:[.12,-.18,0],R:[.20,1.24,.46],Rf:[-.62,.2,.75],Rb:[-.62,.75,.2],L:[-.28,1.18,.36]},
    neck:{sp:[-.05,0,0],hd:[-.15,.40,.28],R:[.40,1.05,.18]},
    win:{sp:[-.14,0,0],hd:[-.22,0,0],R:[.36,1.95,.12],Rf:[.05,.95,.1],Rb:[.05,.98,.2],L:[-.40,1.12,.30]}},
  bind(r,u){r.sword=h3Piece(r,'sword',u.handR);h3Set(r.sword,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.shield=h3Piece(r,'shield',u.handL);/* the face of the shield looks away from the palm */h3Set(r.shield,[-.075,-.075,.0],[0,1,0],[0,0,1],[-1,0,0]);const c=r.shield.quaternion.clone();h3Set(r.shield,[-.028,-.075,.0],[0,-1,0],[0,0,1],[-1,0,0]);r.shield.scale.setScalar(.80);r.fol=[[u.weapon,r.sword]]},
  act(r,T,c){const a=c.at,k=r.ak%3,ow=c.ow;
    if(a<.72){const W=1-mgE((a-.42)/.28);if(k===0)r.tl(a,[[0,'upW'],[.05,'upW'],[.15,'up'],[.45,'up']],W);else if(k===1)r.tl(a,[[0,'sideW'],[.05,'sideW'],[.16,'side'],[.45,'side']],W);else r.tl(a,[[0,'bashW'],[.05,'bashW'],[.14,'bash'],[.45,'bash']],W);c.w=26;c.z=.66}
    if(ow&&ow.spin>0){/* the game itself turns him */r.to('whirl',1);c.w=22;c.heat=2.5}
    if(c.buff.wall>0){r.to('wall',c.mv>.3?.75:1);c.w=16;c.heat=1.8+.5*Math.sin(c.t*5);T.P[1]*=1-.5*c.mv}
    if(c.dash){r.to('ram',1);c.w=34;c.noDash=1}else if(c.si===1&&c.sT<.45){r.to('ram',1-mgE((c.sT-.2)/.25));c.w=22}
    if(c.ch&&c.ch.type==='slam'){const t=c.ch.t||0;r.tl(t,[[0,'rest'],[.22,'slamU'],[.52,'slamU'],[.64,'slamD'],[9,'slamD']],1);c.w=t>.5?40:20;c.z=.62;c.heat=1+3*Math.min(1,t/.5);r.slT=0}else if(r.slT!=null&&r.slT<.5){r.slT+=c.dt;r.to('slamD',1-mgE(r.slT/.45))}
    if(ow&&ow.y>.1){c.lift=Math.max(c.lift,Math.min(1,ow.y))}
    if(c.brk<4){const b=c.brk,W=mgE(b/.6)*(1-mgE((b-3)/.7));if(r.brkK<.55){r.to('knock',W);const h=Math.max(0,Math.sin((b-.8)*5.2))*(b>.8&&b<2.6?1:0);T.R[2]+=.07*h;T.L[2]-=.02*h}else{r.to('neck',W);T.hd[2]+=Math.sin(b*2.2)*.25*W}c.w=9}}};
H3S.rest={};
/* ---------- THE NAMELESS: low, quick, two curved blades, the scarf trails behind ---------- */
H3.D.assassin={lean:.30,bob:.034,armL:.15,armR:.15,stance:.135,cl:{cape:{pull:.026,back:.13},skirt:{pull:.10}},
  chains:[[['scL0','scL1','scL2','scL3','scL4'],[-.02,-.22,-.02],{st:.045,g:.8}],[['scR0','scR1','scR2','scR3','scR4'],[.02,-.22,-.02],{st:.045,g:.8}]],
  P:{rest:{P:[0,-.10,0],hr:[.04,.30,0],sp:[.14,.05,0],hd:[-.12,-.32,.03],R:[.34,1.05,.24],Rf:[-.10,-.30,.95],Rb:[-.35,.55,.75],cR:[1.35,.8],L:[-.40,1.00,.12],Lf:[.10,-.80,.50],Lb:[-.1,-.55,-.85],cL:[1.35,.8]},
    run:{P:[0,-.13,.04],hr:[.06,0,0],sp:[.34,0,0],hd:[-.36,0,0],R:[.40,1.04,-.34],Rf:[.15,-.35,-.92],Rb:[.25,.60,-.60],L:[-.40,1.04,-.34],Lf:[-.15,-.35,-.92],Lb:[-.25,-.6,.5]},
    s1a:{P:[0,-.10,-.05],sp:[.02,-.75,0],hd:[-.02,.6,0],R:[.42,1.30,-.18],Rf:[-.1,.05,1],Rb:[-.1,-.1,1],L:[-.22,1.30,.34],Lf:[.6,.2,.7],Lb:[-.3,-.5,.8]},
    s1:{P:[0,-.16,.22],hr:[.05,.35,0],sp:[.28,.60,0],hd:[-.22,-.85,0],R:[.02,1.34,.72],Rf:[-.12,.0,1],Rb:[-.05,.75,.65],L:[-.44,1.12,-.10],Lf:[-.3,-.5,.5],Lb:[-.3,-.4,-.8]},
    s2a:{P:[0,-.12,0],sp:[.12,.70,0],hd:[0,-.55,0],L:[-.30,1.62,.02],Lf:[.1,.8,.3],Lb:[-.5,.2,-.8],R:[.36,1.10,.20]},
    s2:{P:[0,-.18,.16],sp:[.34,-.55,.08],hd:[-.2,.45,0],L:[.20,1.00,.56],Lf:[.70,-.35,.6],Lb:[.5,-.7,-.3],R:[.46,1.16,-.16],Rf:[.2,-.2,.5],Rb:[.4,.6,-.6]},
    s3a:{P:[0,-.08,-.06],sp:[-.10,0,0],hd:[.05,0,0],R:[.50,1.58,.05],Rf:[.3,.7,.3],Rb:[.5,.4,-.75],L:[-.50,1.58,.05],Lf:[-.3,.7,.3],Lb:[-.5,-.2,.8]},
    s3:{P:[0,-.20,.20],sp:[.42,0,0],hd:[-.32,0,0],R:[-.16,1.08,.60],Rf:[-.75,-.25,.62],Rb:[-.6,-.2,.75],L:[.16,1.16,.56],Lf:[.75,-.25,.62],Lb:[.6,.2,-.75]},
    thrA:{P:[0,-.08,-.10],sp:[-.12,-.75,-.05],hd:[.05,.6,0],R:[.46,1.68,-.24],Rf:[.1,.75,-.3],Rb:[.1,-.2,-.95]},
    thr:{P:[0,-.16,.20],hr:[.04,.3,0],sp:[.36,.70,.05],hd:[-.25,-.9,0],R:[.04,1.28,.72],Rf:[-.2,-.10,.98],Rb:[-.6,.3,.7],cR:[.15,.1],L:[-.44,1.20,-.18],Lf:[-.5,-.2,.3]},
    rage:{P:[0,-.18,0],hr:[0,0,0],sp:[-.18,0,0],hd:[-.30,0,0],R:[.48,1.02,.16],Rf:[.45,-.60,.65],Rb:[.55,.55,.6],L:[-.48,1.02,.16],Lf:[-.45,-.60,.65],Lb:[-.4,-.5,-.75]},
    storm:{P:[0,-.14,0],hr:[0,0,0],sp:[.16,0,0],hd:[-.10,0,0],R:[.66,1.22,.05],Rf:[.95,-.05,.1],Rb:[.15,.1,.98],L:[-.66,1.22,.05],Lf:[-.95,-.05,.1],Lb:[.15,.1,.98]},
    dash:{P:[0,-.26,.20],hr:[.12,0,0],sp:[.62,0,0],hd:[-.60,0,0],R:[.34,1.10,-.42],Rf:[.1,-.05,-1],Rb:[.1,.7,-.1],L:[-.34,1.10,-.42],Lf:[-.1,-.05,-1],Lb:[-.1,-.7,.1]},
    flip:{sp:[.10,.10,0],hd:[.20,-.15,0],R:[.20,1.28,.40],Rf:[-.45,.45,.75],Rb:[-.5,.6,-.3],cR:[.6,.4]},
    low:{P:[0,-.30,0],sp:[.28,.1,0],hd:[-.28,.3,0],R:[.30,.86,.36],Rf:[-.1,-.6,.8],Rb:[-.7,.3,.5]},
    win:{P:[0,-.02,0],sp:[-.05,.25,0],hd:[.10,-.45,0],R:[.06,1.42,.36],Rf:[-.7,.5,.4],Rb:[-.7,-.5,.2],L:[-.40,.98,-.10]}},
  bind(r,u){r.dR=h3Piece(r,'dagger',u.handR);h3Set(r.dR,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.dL=h3Piece(r,'dagger',u.handL);h3Set(r.dL,[.030,-.088,.010],[1,0,0],[0,0,-1],[0,1,0]);r.fol=[[u.weapon,r.dR],[u.weapon2,r.dL]]},
  act(r,T,c){const q=Math.min(1.3,Math.max(.55,((c.ow&&c.ow.cd)||.35)/.35)),a=c.at/q,k=r.ak%4,ow=c.ow;
    if(a<.62){const W=1-mgE((a-.34)/.26),K=k===0?['s1a','s1']:k===1?['s2a','s2']:k===2?['s3a','s3']:['s1a','s3'];r.tl(a,[[0,K[0]],[.035,K[0]],[.105,K[1]],[.4,K[1]]],W);c.w=36;c.z=.64;if(k===3&&a<.26)c.tw=-mgE(a/.26)*Math.PI*2}
    if(c.si===0&&c.sT<.7){r.tl(c.sT,[[0,'thrA'],[.04,'thrA'],[.12,'thr'],[.5,'thr']],1-mgE((c.sT-.40)/.28));c.w=36;c.z=.6;r.thrown=.55}r.thrown=Math.max(0,(r.thrown||0)-c.dt);
    if(c.si===2&&c.sT<.8){r.to('rage',1-mgE((c.sT-.5)/.28));c.w=24;c.heat=4;c.wind=.5}
    if(c.buff.frenzy>0){c.heat=Math.max(c.heat,2.4+.8*Math.sin(c.t*9));T.P[1]-=.02;T.sp[0]+=.04}
    if(c.ch&&c.ch.type==='storm'){r.stA=(r.stA||0)+c.dt*13;c.tw=-r.stA;r.to('storm',1);c.w=20;c.heat=4;c.wind=.6}else r.stA=0;
    if(c.brk<4){const b=c.brk,W=mgE(b/.5)*(1-mgE((b-3)/.7));if(r.brkK<.6){r.to('flip',W);r.flipA=b>.7&&b<2.8?(b-.7)*Math.PI*2*1.9:0}else r.to('low',W);c.w=10}else r.flipA=0},
  after(r,c){r.dR.visible=!(r.thrown>.0);const m=r.dR.mesh;m.rotation.set(0,0,r.flipA||0)}};
/* ---------- THE WHISPERER: leans on the staff, calls the dead with an open palm ---------- */
const H3SL=[[['sl0L','sl1L'],[0,-.03,-.10],{st:.07,g:1.2}],[['sl0R','sl1R'],[0,-.03,-.10],{st:.07,g:1.2}]];
H3.D.necro={robe:1,lean:.12,bob:.022,armL:.6,armR:0,arm:.16,stance:.11,
  chains:[...H3SL,[['hlL0','hlL1','hlL2'],[0,-.12,0],{st:.09,g:.9}],[['hlR0','hlR1','hlR2'],[0,-.12,0],{st:.09,g:.9}]],
  P:{rest:{P:[0,-.03,.02],sp:[.13,-.04,0],hd:[.02,.05,.05],R:[.38,1.14,.27],Rf:[-.15,-.25,.95],Rb:[.03,1,.04],cR:[1.3,.8],L:[-.34,1.10,.30],Lf:[.35,-.10,.95],Lp:[.35,.85,0],cL:[.55,.35]},
    run:{P:[0,-.06,.03],sp:[.24,0,0],hd:[-.12,0,0],R:[.38,1.12,.16],Rf:[-.1,-.35,.9],Rb:[.10,.90,.42],L:[-.38,1.02,.06],Lf:[-.05,-.72,.5],Lp:[1,0,.1]},
    c1a:{sp:[-.05,-.42,0],hd:[0,.3,0],R:[.44,1.42,-.06],Rf:[0,.1,.95],Rb:[.10,.95,-.30]},
    c1:{P:[0,-.06,.08],sp:[.26,.42,0],hd:[-.08,-.3,0],R:[.18,1.30,.56],Rf:[-.15,.0,1],Rb:[-.05,.70,.70],L:[-.44,1.06,-.10],Lf:[-.3,-.6,.1],Lp:[1,0,0]},
    c2:{P:[0,-.05,.07],sp:[.20,-.48,0],hd:[-.05,.35,0],L:[-.02,1.38,.60],Lf:[.05,.75,.6],Lp:[0,-.4,1],cL:[.45,.2],R:[.46,1.10,.02]},
    raiseA:{P:[0,-.26,.06],hr:[.08,0,0],sp:[.55,.15,0],hd:[-.20,-.1,0],L:[-.26,.70,.52],Lf:[-.15,-.45,.85],Lp:[.1,.9,.35],cL:[.7,.4],R:[.40,1.02,.36],Rb:[-.05,.98,.12]},
    raiseB:{P:[0,.02,-.02],sp:[-.20,.05,0],hd:[-.28,0,0],L:[-.36,1.78,.34],Lf:[-.15,.90,.35],Lp:[.2,-.3,1],cL:[.95,.5],R:[.42,1.46,.20],Rf:[0,.2,.95],Rb:[.05,1,-.08]},
    auraA:{P:[0,.03,0],sp:[-.12,0,0],hd:[-.15,0,0],R:[.30,1.62,.30],Rf:[-.1,.5,.8],Rb:[0,1,0],L:[-.52,1.50,.10],Lf:[-.7,.5,.3],Lp:[.3,.8,.2]},
    aura:{P:[0,-.12,.04],sp:[.22,0,0],hd:[.10,0,0],R:[.24,1.06,.40],Rf:[-.2,-.3,.9],Rb:[0,1,0],L:[-.58,1.16,.22],Lf:[-.75,-.05,.55],Lp:[.0,-1,.1],cL:[.05,.05]},
    pray:{P:[0,-.03,.02],sp:[.10,0,0],hd:[.28,0,0],R:[.14,1.36,.36],Rf:[-.40,.30,.80],Rb:[-.05,1,-.25],L:[-.16,1.36,.40],Lf:[.35,.85,.35],Lp:[1,-.1,.1],cL:[.05,.05]},
    drA:{P:[0,-.16,-.05],sp:[.20,-.3,0],hd:[.1,.2,0],R:[.44,.98,.10],Rf:[0,-.4,.9],Rb:[.12,.95,-.25],L:[-.40,.88,.30],Lf:[-.1,-.5,.8],Lp:[.3,.9,.3]},
    dr:{P:[0,.05,0],sp:[-.30,0,0],hd:[-.42,0,0],R:[.32,1.84,.16],Rf:[-.2,.20,.95],Rb:[0,1,-.12],L:[-.46,1.86,.16],Lf:[-.25,.95,.1],Lp:[.3,.2,1],cL:[.35,.2]},
    whisper:{sp:[.10,.10,-.05],hd:[.05,-.55,.22],R:[.36,1.20,.26],L:[-.26,1.42,.36],Lf:[.3,.8,.5],Lp:[.6,.2,-.7],cL:[.4,.3]},
    beard:{sp:[.12,.02,0],hd:[.12,.12,.04],L:[-.02,1.42,.27],Lf:[.6,.7,-.1],Lp:[.1,-.1,-1],cL:[.8,.5]},
    win:{sp:[-.12,0,0],hd:[-.2,0,0],R:[.40,1.62,.18],Rf:[0,.4,.9],Rb:[.05,1,0],L:[-.50,1.60,.20],Lf:[-.5,.8,.3],Lp:[.3,.2,1]}},
  bind(r,u){r.staff=h3Piece(r,'staff',u.handR);h3Set(r.staff,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.staff.scale.setScalar(.86);const o=r.tip=new THREE.Object3D();o.position.set(0,.84,.05);r.staff.add(o);r.fol=[[u.weapon,r.staff]];if(u.orb)r.fol.push([u.orb,o]);const l=r.light=new THREE.PointLight(0x50ff9a,.3,3,2);o.add(l)},
  act(r,T,c){const a=c.at,k=r.ak%2;if(a<.55){const W=1-mgE((a-.30)/.24);if(k===0)r.tl(a,[[0,'c1a'],[.03,'c1a'],[.10,'c1'],[.4,'c1']],W);else r.to('c2',W);c.w=30;c.z=.68;c.heat=1+2.5*W}
    if(c.sT<1.5&&c.si>=0){const t=c.sT;if(c.si===0){r.tl(t,[[0,'raiseA'],[.10,'raiseA'],[.42,'raiseB'],[.9,'raiseB']],1-mgE((t-.85)/.4));c.w=18}
      if(c.si===1){r.tl(t,[[0,'auraA'],[.06,'auraA'],[.18,'aura'],[.8,'aura']],1-mgE((t-.60)/.35));c.w=26;c.z=.62}
      if(c.si===2){r.to('pray',mgE(t/.12)*(1-mgE((t-.75)/.35)));c.w=18}
      if(c.si===3){r.tl(t,[[0,'drA'],[.12,'drA'],[.38,'dr'],[1.2,'dr']],1-mgE((t-1.05)/.4));c.w=20;c.wind=t>.2?1:.3}
      if(t<1)c.heat=4;c.wind=Math.max(c.wind,.35)}
    if(c.brk<4){const b=c.brk,W=mgE(b/.6)*(1-mgE((b-3)/.7));if(r.brkK<.6){r.to('whisper',W);c.heat=1+1.5*W}else{r.to('beard',W);T.L[1]-=.10*Math.max(0,Math.sin((b-.6)*3))*W}c.w=7}},
  after(r,c){if(r.light)r.light.intensity=.18+.30*Math.min(4,r.heat-1)+.08*Math.sin(c.t*7)}};
/* ---------- THE THUNDERER: a banished storm god; stands like a statue, strikes like weather ---------- */
H3.D.zeus={lean:.16,bob:.034,armL:1,armR:.25,arm:.24,stance:.135,cl:{cape:{pull:.03,back:.14},skirt:{pull:.10}},
  P:{rest:{P:[0,0,0],hr:[0,-.12,0],sp:[-.05,.10,0],hd:[-.03,.05,0],R:[.50,1.18,.24],Rf:[-.10,-.05,.95],Rb:[.04,1,.02],cR:[1.35,.8],L:[-.35,1.05,.10],Lf:[.55,-.45,.45],Lp:[.55,.6,-.5],cL:[1.0,.6]},
    run:{P:[0,-.05,.03],sp:[.20,0,0],hd:[-.16,0,0],R:[.46,1.00,-.02],Rf:[.08,-.85,.45],Rb:[-.10,.42,.90],L:[-.42,1.08,.10],Lf:[.05,-.45,.80],Lp:[1,0,.1],cL:[1.1,.7]},
    b1a:{P:[0,-.03,-.08],hr:[0,-.15,0],sp:[-.06,-.60,0],hd:[0,.55,0],R:[.50,1.42,-.24],Rf:[-.05,-.5,.7],Rb:[-.05,.10,1],L:[-.18,1.42,.52],Lf:[.1,.35,.9],Lp:[.3,-.6,.7],cL:[.2,.15]},
    b1:{P:[0,-.12,.18],hr:[.04,.35,0],sp:[.26,.62,0],hd:[-.18,-.85,0],R:[.10,1.40,.68],Rf:[-.15,-.65,.75],Rb:[-.03,.10,1],L:[-.48,1.16,-.12],Lf:[-.4,-.5,.3],cL:[1.2,.7]},
    b2a:{P:[0,-.04,-.04],sp:[-.10,.55,.03],hd:[0,-.45,0],L:[-.34,1.62,-.06],Lf:[.2,.8,.2],Lp:[.2,-.2,.95],cL:[.6,.4],R:[.52,1.20,.10]},
    b2:{P:[0,-.08,.12],sp:[.18,-.58,0],hd:[-.10,.50,0],L:[-.02,1.46,.70],Lf:[.05,.55,.82],Lp:[.1,-.75,.6],cL:[.05,.1],R:[.54,1.14,-.06]},
    chainA:{P:[0,.02,-.06],hr:[0,-.25,0],sp:[-.16,-.55,0],hd:[-.02,.62,0],R:[.52,1.66,-.10],Rf:[-.1,.2,.8],Rb:[-.10,.95,-.30],L:[-.30,1.36,.44],Lf:[.1,.2,.95],Lp:[.6,-.5,.5],cL:[.2,.15]},
    chain:{P:[0,-.10,.18],hr:[.03,.30,0],sp:[.18,.60,0],hd:[-.12,-.80,0],R:[.10,1.52,.66],Rf:[-.10,-.75,.65],Rb:[0,.08,1],L:[-.60,1.34,-.05],Lf:[-.8,.2,.3],Lp:[.2,-.2,.95],cL:[.1,.1]},
    skyA:{P:[0,.10,-.02],sp:[-.28,-.10,0],hd:[-.45,.05,0],R:[.26,1.98,.08],Rf:[0,.35,.90],Rb:[0,1,-.10],L:[-.50,1.30,.24],Lf:[-.5,.3,.7],Lp:[.3,.5,.8],cL:[.15,.1]},
    sky:{P:[0,-.24,.16],hr:[.12,0,0],sp:[.60,.10,0],hd:[-.42,0,0],R:[.14,.98,.62],Rf:[-.1,-.60,.72],Rb:[0,-.30,1],L:[-.44,1.24,-.26],Lf:[-.4,.1,-.6],cL:[.1,.1]},
    stepP:{P:[0,-.30,.10],hr:[.16,0,0],sp:[.52,.15,0],hd:[-.55,-.1,0],R:[.52,1.06,-.24],Rf:[.2,-.5,.6],Rb:[.25,.35,-.9],L:[-.24,.58,.46],Lf:[-.05,-.90,.45],Lp:[.2,.4,1],cL:[.25,.2]},
    wrathA:{P:[0,-.20,0],sp:[.42,0,0],hd:[-.05,0,0],R:[.34,1.02,.34],Rf:[-.2,-.4,.9],Rb:[-.2,.95,.15],L:[-.32,1.02,.38],Lf:[.2,-.4,.9],Lp:[.2,.9,.3],cL:[1.2,.8]},
    wrath:{P:[0,.02,0],hr:[-.05,0,0],sp:[-.34,0,0],hd:[-.42,0,0],R:[.46,1.98,.06],Rf:[.1,.4,.85],Rb:[.16,1,-.10],L:[-.52,1.92,.08],Lf:[-.30,.95,.10],Lp:[.35,.1,.95],cL:[.10,.05]},
    dash:{P:[0,-.18,.14],sp:[.50,0,0],hd:[-.42,0,0],R:[.42,1.06,-.26],Rf:[.1,-.45,.5],Rb:[.1,.5,.85],L:[-.40,1.06,-.26],Lf:[-.1,-.4,-.9]},
    play:{sp:[-.04,-.18,0],hd:[.16,-.38,.05],L:[-.20,1.32,.42],Lf:[.05,.45,.85],Lp:[.35,.85,-.4],cL:[.45,.3]},
    beard:{sp:[-.04,.05,0],hd:[-.06,.25,.05],L:[-.03,1.47,.26],Lf:[.65,.65,.0],Lp:[.1,-.1,-1],cL:[.75,.45]},
    win:{sp:[-.20,0,0],hd:[-.26,0,0],R:[.40,1.92,.08],Rf:[0,.35,.9],Rb:[.1,1,0],L:[-.36,1.04,.10],Lf:[.55,-.45,.45],Lp:[.55,.6,-.5],cL:[1.2,.8]}},
  bind(r,u){r.w=h3Piece(r,'trident',u.handR);h3Set(r.w,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.fol=[[u.weapon,r.w]];const o=r.tip=new THREE.Object3D();o.position.set(0,.88,0);r.w.add(o);r.ti2=[-1,1].map(q=>{const t=new THREE.Object3D();t.position.set(q*.116,.98,0);r.w.add(t);return t});const l=r.light=new THREE.PointLight(0x78c0ff,.3,4,2);o.add(l)},
  act(r,T,c){const a=c.at,k=r.ak%2;if(a<.6){const W=1-mgE((a-.32)/.26),K=k?['b2a','b2']:['b1a','b1'];r.tl(a,[[0,K[0]],[.03,K[0]],[.10,K[1]],[.5,K[1]]],W);c.w=32;c.z=.66;c.heat=1+2.5*W}
    if(c.sT<1.6&&c.si>=0){const t=c.sT;
      if(c.si===0){r.tl(t,[[0,'chainA'],[.04,'chainA'],[.12,'chain'],[.6,'chain']],1-mgE((t-.50)/.32));c.w=34;c.z=.62}
      if(c.si===1){r.tl(t,[[0,'skyA'],[.19,'skyA'],[.30,'sky'],[.8,'sky']],1-mgE((t-.62)/.34));c.w=t<.2?30:40;c.z=.64}
      if(c.si===2){r.to('stepP',1-mgE((t-.30)/.32));c.w=36;c.z=.60;c.wind=t<.3?.8:0}
      if(c.si===3){r.tl(t,[[0,'wrathA'],[.10,'wrathA'],[.30,'wrath'],[1.5,'wrath']],1-mgE((t-1.15)/.4));c.w=22;c.z=.6;c.lift=t>.12&&t<1.15?.55:0;c.wind=t>.15&&t<1.3?1:.2;T.L[1]+=.02*Math.sin(c.t*40);T.R[1]+=.02*Math.cos(c.t*37)}
      if(t<1)c.heat=4}
    if(c.brk<4){const b=c.brk,W=mgE(b/.6)*(1-mgE((b-3)/.7));if(r.brkK<.65){r.to('play',W);r.spark=W;c.heat=1+1.5*W}else{r.to('beard',W);T.L[1]-=.07*Math.max(0,Math.sin((b-.6)*3))*W}c.w=8}else r.spark=0},
  after(r,c,dt){const Z=r.u.zeusL;if(Z&&Z.intensity>.4)Z.intensity=.4;if(r.light)r.light.intensity=.15+.25*Math.min(4,r.heat-1)+(Math.random()<.05?.5:0);if(typeof afxBolt!=='function'||r.dead!=null)return;const V=H3.v,bt=(a,b,w,j)=>afxBolt(a.x,a.y,a.z,b.x,b.y,b.z,0xa8dcff,.10,w,j);
    if(Math.random()<dt*(r.heat>1.6?16:2.2)){const s=Math.random()<.5?0:1;r.ti2[s].getWorldPosition(V[4]);r.tip.getWorldPosition(V[5]);bt(V[4],V[5],.05,.035)}
    if(r.spark>.8&&Math.random()<dt*16){r.u.handL.getWorldPosition(V[4]);V[5].copy(V[4]);V[4].x+=(Math.random()-.5)*.22;V[4].y+=.10+Math.random()*.12;V[4].z+=(Math.random()-.5)*.22;bt(V[5],V[4],.035,.03)}}};
/* the static that crawls over him: thin threads close to the body instead of wide bolts */
if(typeof lightning==='function'&&typeof afxBolt==='function'){const _lt=lightning;lightning=function(x0,y0,z0,x1,y1,z1){if(Math.hypot(x1-x0,y1-y0,z1-z0)<1.9&&window.HGL&&HGL.ready.zeus){afxBolt(x0,y0,z0,x1,y1,z1,0x9ad4ff,.14,.055,.06);return}return _lt.apply(this,arguments)}}
/* ---------- THE STONE GIANT: slow and heavy, the hammer does the talking ---------- */
H3.D.earth={lean:.24,bob:.050,armL:1.1,armR:.10,arm:.24,stance:.165,cl:{cape:{pull:.04,back:.17},skirt:{pull:.20}},
  chains:[[['bd0','bd1','bd2','bd3'],[0,-.12,.02],{st:.10,g:1.1}],[['bsL0','bsL1','bsL2'],[0,-.12,.02],{st:.10,g:1.1}],[['bsR0','bsR1','bsR2'],[0,-.12,.02],{st:.10,g:1.1}]],
  P:{rest:{P:[0,-.05,0],hr:[.02,.10,0],sp:[.06,.06,0],hd:[.02,-.12,0],R:[.50,1.14,.28],Rf:[-.10,.30,.95],Rb:[.24,.72,-.62],cR:[1.35,.8],L:[-.50,.98,.14],Lf:[.05,-.92,.35],Lp:[1,0,.25],cL:[.75,.5]},
    run:{P:[0,-.10,.03],sp:[.24,0,0],hd:[-.18,0,0],R:[.50,1.14,.24],Rb:[.24,.72,-.62],L:[-.50,1.02,.12],Lf:[.10,-.55,.75],Lp:[1,0,.1],cL:[1.2,.8]},
    topA:{P:[0,.03,-.06],hr:[-.04,0,0],sp:[-.34,-.12,0],hd:[-.02,.10,0],R:[.20,1.84,.02],Rf:[0,.60,.75],Rb:[.06,.72,-.62]},
    top:{P:[0,-.24,.14],hr:[.14,0,0],sp:[.58,.06,0],hd:[-.38,0,0],R:[.10,.80,.56],Rf:[0,-.86,-.42],Rb:[0,-.42,.90]},
    sdA:{P:[0,-.08,-.04],hr:[0,-.20,0],sp:[.05,-.80,.05],hd:[-.02,.80,0],R:[.52,1.22,-.16],Rf:[.35,-.35,-.6],Rb:[.55,.62,-.55]},
    sd:{P:[0,-.16,.16],hr:[.06,.25,0],sp:[.30,.55,-.06],hd:[-.20,-.65,0],R:[-.04,1.00,.56],Rf:[-.40,-.85,.10],Rb:[-.25,.05,.97]},
    wallA:{P:[0,-.30,.02],hr:[.12,0,0],sp:[.55,-.30,0],hd:[-.42,.2,0],R:[.30,.74,.20],Rf:[0,-1,.05],Rb:[.25,-.35,.85]},
    wall:{P:[0,.05,-.02],sp:[-.30,.12,0],hd:[-.12,0,0],R:[.22,1.66,.40],Rf:[-.05,.55,.80],Rb:[.05,.85,-.50],L:[-.24,1.62,.50],Lf:[.10,.85,.50],Lp:[.15,-.50,.85],cL:[.25,.2]},
    mtA:{P:[0,-.06,0],sp:[.20,0,0],hd:[.05,0,0],R:[.40,1.06,.36],Rf:[0,-.3,.9],Rb:[.1,.9,.3],L:[-.38,1.00,.36],Lf:[.1,-.2,.95],Lp:[.2,.95,.2],cL:[.4,.3]},
    mt:{P:[0,.05,-.03],sp:[-.34,0,0],hd:[-.38,0,0],R:[.42,1.94,.02],Rf:[.05,.65,.70],Rb:[.10,.80,-.55],L:[-.44,1.94,.12],Lf:[-.15,.95,.10],Lp:[.25,.55,.80],cL:[.35,.25]},
    dash:{P:[0,-.22,.16],sp:[.52,.25,0],hd:[-.40,-.2,0],L:[-.30,1.16,.40],Lf:[.5,.2,.8],Lp:[.8,-.2,-.5],cL:[1.3,.8]},
    chew:{sp:[.10,.05,0],hd:[.14,.10,0],L:[-.08,1.36,.36],Lf:[.55,.45,.45],Lp:[.3,.2,-1],cL:[1.0,.6]},
    lift:{sp:[.02,.18,0],hd:[.10,-.25,0],R:[.40,1.10,.44],Rf:[-.1,-.15,.95],Rb:[-.10,.98,.10],L:[-.34,1.10,.44]},
    win:{P:[0,-.02,0],sp:[-.24,0,0],hd:[-.28,0,0],R:[.44,1.92,.06],Rf:[0,.5,.8],Rb:[.05,.9,-.3],L:[-.50,1.30,.24],Lf:[.2,.7,.5],Lp:[.7,-.3,.5],cL:[1.35,.8]}},
  bind(r,u){r.w=h3Piece(r,'hammer',u.handR);h3Set(r.w,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.fol=[[u.weapon,r.w]];const o=r.tip=new THREE.Object3D();o.position.set(0,.845,0);r.w.add(o);r.peb=[0,1,2].map(i=>h3Piece(r,'peb'+i,r.g));r.po=0;r.two=0},
  hands(r,c){h3Two(r,.34,r.two||0,-.55)},
  act(r,T,c){const cd=Math.max(.6,Math.min(1.3,((c.ow&&c.ow.cd)||.7)/.7)),a=c.at/cd,k=r.ak%2;let two=0;c.w*=.9;c.bang=0;
    if(a<.72){const W=1-mgE((a-.38)/.32);r.tl(a,k?[[0,'sdA'],[.05,'sdA'],[.14,'sd'],[.6,'sd']]:[[0,'topA'],[.05,'topA'],[.14,'top'],[.6,'top']],W);c.w=30;c.z=.62;two=W;c.heat=1+2*W;if(!k&&a>.13&&a<.2)c.bang=1}
    if(c.sT<2&&c.si>=0){const t=c.sT;
      if(c.si===0){r.tl(t,[[0,'topA'],[.05,'topA'],[.13,'top'],[.8,'top']],1-mgE((t-.55)/.4));c.w=34;c.z=.6;two=1-mgE((t-.5)/.4);if(t>.13&&t<.22)c.bang=1.4}
      if(c.si===1){r.tl(t,[[0,'wallA'],[.10,'wallA'],[.26,'wall'],[.9,'wall']],1-mgE((t-.60)/.4));c.w=26;c.z=.62;two=t<.10?1:Math.max(0,1-(t-.10)/.08)}
      if(c.si===2){const n=(typeof hasAug==='function'&&hasAug('earth_c'))?5:3,D=n*.45,p=t%.45;if(t<D+.4){const W=1-mgE((t-D+.1)/.45),q=t<D?p:.2;r.tl(q,[[0,'top'],[.16,'top'],[.32,'topA'],[.41,'topA'],[.45,'top']],W);c.w=34;c.z=.62;two=W;if(t<D&&p<.10)c.bang=1.6}}
      if(c.si===3){r.tl(t,[[0,'mtA'],[.14,'mtA'],[.40,'mt'],[.80,'mt'],[.92,'top'],[1.6,'top']],1-mgE((t-1.35)/.45));c.w=t<.8?14:38;c.z=.64;two=t<.78?0:Math.min(1,(t-.78)/.06)*(1-mgE((t-1.3)/.4));c.wind=t<.9?.8:0;if(t<.8){const q=.012*Math.min(1,t*2);T.R[1]+=q*Math.sin(c.t*52);T.L[1]+=q*Math.cos(c.t*47)}if(t>.90&&t<1)c.bang=2}
      if(t<1.2)c.heat=4}
    if(c.brk<4){const b=c.brk,W=mgE(b/.7)*(1-mgE((b-3)/.8));if(r.brkK<.5){r.to('chew',W);T.L[1]-=.08*Math.max(0,Math.sin((b-.6)*3))*W}else{r.to('lift',W);two=W;T.R[1]+=.05*Math.sin(b*3)*W}c.w=7}
    r.two=two},
  after(r,c,dt){/* the hammer's own dust, and the stones that never leave him */
    if(c.bang&&!r.bg&&typeof afxPuff==='function'){r.tip.getWorldPosition(H3.v[4]);const p=H3.v[4],s=c.bang,y=typeof gY==='function'?gY(p.x,p.z):0;for(let i=0;i<5+s*2;i++){const a=i*1.1+r.ti;afxPuff('cloud',p.x+Math.cos(a)*.25,y+.12,p.z+Math.sin(a)*.25,.26*s,i%2?0x8f7656:0xa89070,.6,{vx:Math.cos(a)*1.8*s,vz:Math.sin(a)*1.8*s,vy:.5,alpha:.7})}if(typeof afxSoftRing==='function')afxSoftRing(p.x,p.z,1.1*s,0xffb050,.3,{a:.7})}r.bg=c.bang;
    const h=Math.min(4,r.heat-1);r.po+=dt*(.7+h*1.6);const d=r.dead!=null?Math.min(1,r.dead):0;r.peb.forEach((p,i)=>{if(!p)return;const a=r.po+i*2.094,R=.66+.06*Math.sin(r.ti*1.3+i)+h*.05;p.position.set(Math.cos(a)*R,(1.12+.16*Math.sin(r.ti*1.1+i*2.1)+h*.12)*(1-d)+.04*d,Math.sin(a)*R);p.rotation.set(r.ti*.7+i,r.ti*.9,0);p.scale.setScalar(1+h*.12)})}};
/* ---------- THE WIND'S DAUGHTER: weightless, everything about her keeps moving after she stops ---------- */
H3.D.air={robe:1,lean:.10,bob:.022,armL:.5,armR:.2,arm:.18,stance:.095,
  chains:[...[0,1,2].map(i=>[[0,1,2,3,4].map(j=>`hb${i}_${j}`),[0,-.15,0],{st:.045,g:.62}]),...['L','R'].map(s=>[[0,1,2,3].map(j=>`hl${s}${j}`),[0,-.12,0],{st:.06,g:.7}]),[['sl0L','sl1L'],[0,-.03,-.1],{st:.07,g:1}],[['sl0R','sl1R'],[0,-.03,-.1],{st:.07,g:1}]],
  P:{rest:{P:[0,.02,0],hr:[0,-.10,.02],sp:[-.02,.08,.02],hd:[.02,-.02,-.04],R:[.24,1.12,.34],Rf:[-.80,.25,.45],Rb:[.18,.95,.05],cR:[1.25,.8],L:[-.40,1.04,.02],Lf:[-.35,-.75,.45],Lp:[.6,-.2,-.6],cL:[.15,.1]},
    run:{P:[0,-.02,.03],sp:[.18,0,0],hd:[-.14,0,0],R:[.34,1.06,.10],Rf:[-.2,-.45,.8],Rb:[.20,.80,.45],L:[-.46,1.10,-.22],Lf:[-.5,-.35,-.7],Lp:[.5,-.8,0],cL:[.12,.1]},
    a1a:{P:[0,0,-.05],sp:[-.05,-.72,-.05],hd:[0,.62,0],R:[.52,1.34,-.14],Rf:[.55,.10,-.3],Rb:[.25,.85,-.40],L:[-.20,1.34,.42],Lf:[.1,.4,.9],Lp:[.4,-.5,.7],cL:[.12,.1]},
    a1:{P:[0,-.03,.12],hr:[0,.30,0],sp:[.14,.66,.06],hd:[-.08,-.80,0],R:[-.02,1.32,.62],Rf:[-.75,.10,.55],Rb:[-.10,.85,.35],L:[-.50,1.18,-.16],Lf:[-.6,-.2,-.4],Lp:[.4,-.9,.1],cL:[.12,.1]},
    a2:{P:[0,-.03,.10],hr:[0,-.25,0],sp:[.10,-.55,-.06],hd:[-.06,.60,0],R:[.52,1.36,.40],Rf:[.55,.15,.75],Rb:[.30,.90,-.05],L:[-.34,1.10,.26],cL:[.12,.1]},
    cresA:{P:[0,-.06,-.06],hr:[0,-.2,0],sp:[.08,-.85,0],hd:[-.05,.80,0],R:[-.20,1.10,.34],Rf:[-.85,-.35,.1],Rb:[-.30,.55,-.75],L:[-.42,1.36,.20],Lf:[-.6,.3,.6],Lp:[.4,-.8,.3],cL:[.1,.1]},
    cres:{P:[0,.04,.12],hr:[0,.25,0],sp:[-.10,.50,0],hd:[-.02,-.60,0],R:[.40,1.62,.50],Rf:[.30,.55,.75],Rb:[.55,.75,-.30],L:[-.52,1.06,-.18],Lf:[-.6,-.5,-.4],Lp:[.4,-.8,0],cL:[.1,.1]},
    gustA:{P:[0,-.04,-.10],sp:[-.12,0,0],hd:[.04,0,0],R:[.30,1.44,.06],Rf:[.1,.75,.5],Rb:[.80,.30,-.3],L:[-.30,1.42,.08],Lf:[-.1,.75,.5],Lp:[.5,-.4,.7],cL:[.1,.1]},
    gust:{P:[0,-.10,.18],hr:[.05,0,0],sp:[.30,0,0],hd:[-.24,0,0],R:[.20,1.36,.68],Rf:[0,.65,.72],Rb:[.72,.45,-.40],L:[-.16,1.34,.68],Lf:[.05,.88,.42],Lp:[.05,-.42,.9],cL:[.02,.05]},
    torA:{P:[0,-.16,0],sp:[.36,-.30,0],hd:[-.05,.2,0],R:[.30,.82,.36],Rf:[-.2,-.8,.4],Rb:[.45,-.35,.75],L:[-.36,.90,.10],Lf:[-.4,-.8,.3],Lp:[.6,-.3,-.7],cL:[.1,.1]},
    tor:{P:[0,.10,0],sp:[-.22,.10,0],hd:[-.30,0,0],R:[.34,1.86,.18],Rf:[0,.85,.35],Rb:[.60,.45,.35],L:[-.46,1.56,.24],Lf:[-.45,.75,.4],Lp:[.4,.35,.8],cL:[.1,.1]},
    eye:{P:[0,.08,0],hr:[-.06,0,0],sp:[-.24,0,0],hd:[-.20,0,0],R:[.62,1.46,.04],Rf:[.90,.28,.15],Rb:[-.20,.95,.10],L:[-.62,1.48,.04],Lf:[-.90,.30,.15],Lp:[.25,.90,.3],cL:[.08,.05]},
    dash:{P:[0,-.10,.14],sp:[.40,0,0],hd:[-.34,0,0],R:[.40,1.10,-.34],Rf:[.2,-.3,-.9],Rb:[.3,.9,-.2],L:[-.40,1.10,-.34],Lf:[-.2,-.3,-.9]},
    cool:{sp:[-.03,.05,.03],hd:[.05,-.12,.10],R:[.17,1.36,.30],Rf:[-.62,.58,.10],Rb:[.45,.80,.20]},
    catch:{sp:[-.05,-.20,0],hd:[-.08,-.42,0],L:[-.38,1.44,.36],Lf:[-.15,.55,.8],Lp:[.35,.85,-.45],cL:[.25,.15]},
    win:{P:[0,.05,0],sp:[-.12,.15,0],hd:[-.16,-.1,.06],R:[.20,1.74,.24],Rf:[-.35,.80,.3],Rb:[.70,.5,.2],L:[-.50,1.14,.06],Lf:[-.6,-.5,.4],Lp:[.6,-.6,-.2],cL:[.1,.1]}},
  bind(r,u){r.w=h3Piece(r,'fan',u.handR);h3Set(r.w,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.fol=[[u.weapon,r.w]];const o=r.tip=new THREE.Object3D();o.position.set(0,.42,0);r.w.add(o);r.w.scale.setScalar(.84);r.op=1;r.opT=1;r.fz=0},
  act(r,T,c){const cd=Math.max(.6,Math.min(1.3,((c.ow&&c.ow.cd)||.45)/.45)),a=c.at/cd,k=r.ak%2;r.opT=1;T.L[0]+=.02*Math.sin(c.t*1.1);T.L[1]+=.03*Math.sin(c.t*1.4);c.wind=Math.max(c.wind,.10+.08*Math.sin(c.t*.9));
    if(c.mv<.3&&!(c.ow&&c.ow.dead))T.P[1]+=.012*Math.sin(c.t*1.6);
    if(a<.5){const W=1-mgE((a-.24)/.26);r.tl(a,k?[[0,'a1'],[.09,'a2'],[.4,'a2']]:[[0,'a1a'],[.03,'a1a'],[.10,'a1'],[.4,'a1']],W);c.w=32;c.z=.64;c.heat=1+2*W}
    if(c.sT<1.4&&c.si>=0){const t=c.sT;
      if(c.si===0){r.tl(t,[[0,'cresA'],[.05,'cresA'],[.14,'cres'],[.6,'cres']],1-mgE((t-.46)/.34));c.w=36;c.z=.58;if(t<.40)c.tw=mgE(t/.40)*Math.PI*2*(t<.40?1:0)}
      if(c.si===1){r.tl(t,[[0,'gustA'],[.06,'gustA'],[.15,'gust'],[.7,'gust']],1-mgE((t-.55)/.35));c.w=36;c.z=.60}
      if(c.si===2){r.tl(t,[[0,'torA'],[.08,'torA'],[.30,'tor'],[1,'tor']],1-mgE((t-.75)/.4));c.w=24;c.z=.6;c.lift=t>.12&&t<.7?.7:0;if(t<.62)c.tw=mgE(t/.62)*Math.PI*4}
      if(c.si===3&&!c.ch){r.to('eye',1-mgE((t-.6)/.4));c.w=20}
      if(t<.9){c.heat=4;c.wind=1}}
    if(c.ch&&c.ch.type==='eye'){r.to('eye',1);T.R[1]+=.06*Math.sin(c.t*2.2);T.L[1]+=.06*Math.sin(c.t*2.2+1.3);T.sp[1]+=.18*Math.sin(c.t*1.7);c.w=12;c.lift=.85;c.heat=4;c.wind=1.2}
    if(c.brk<4){const b=c.brk,W=mgE(b/.6)*(1-mgE((b-3)/.7));if(r.brkK<.55){r.to('cool',W);r.fz=Math.sin(b*9)*.30*W}else{r.to('catch',W);r.opT=W>.5?.12:1;r.fz=0;if(W>.7&&Math.random()<c.dt*9&&typeof afxPuff==='function'){r.u.handL.getWorldPosition(H3.v[4]);const p=H3.v[4];afxPuff('wisp',p.x,p.y+.12,p.z,.12,0x9af0ff,.6,{vy:.5})}}c.w=8}else r.fz=0},
  after(r,c,dt){r.op+=(r.opT-r.op)*(1-Math.exp(-14*dt));const m=r.w.mesh;m.scale.set(1,1,Math.max(.05,r.op));m.rotation.set(0,r.fz||0,0);
    if(typeof afxPuff==='function'&&r.dead==null&&(c.sT<.5||c.at<.22||c.ch)&&Math.random()<dt*34){r.tip.getWorldPosition(H3.v[4]);const p=H3.v[4];afxPuff('wisp',p.x,p.y,p.z,.20,Math.random()<.5?0xc8f8ff:0x6ad8ea,.35,{vx:Math.sin(c.t*20)*.8,vz:Math.cos(c.t*20)*.8,vy:.4,alpha:.6})}}};
/* ---------- THE UNMAKER: no weapon, a small black hole that never leaves his hand ---------- */
const H3HOLE={v:'varying vec2 vU;void main(){vU=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);float s=length(modelMatrix[0].xyz);c.xy+=position.xy*s;c.z+=.02;gl_Position=projectionMatrix*c;}',
  f:`varying vec2 vU;uniform float uT,uK;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=vU;float r=length(p);if(r>1.)discard;float c=.30;float core=1.-smoothstep(c-.02,c+.012,r);float ring=exp(-pow((r-c-.035)/.026,2.));float ca=cos(.42),sa=sin(.42);vec2 q=vec2(ca*p.x+sa*p.y,(-sa*p.x+ca*p.y)*3.4);float e=length(q),a=atan(q.y,q.x);float sw=n(vec2(a*2.6-uT*3.2+e*7.,e*9.))*.6+n(vec2(a*5.-uT*5.+e*11.,e*17.))*.5;float d=smoothstep(.34,.44,e)*(1.-smoothstep(.62,.98,e))*(.35+1.1*sw);d*=1.-core*step(0.,q.y);
  float up=exp(-pow((r-c-.095)/.040,2.))*(.35+.5*n(vec2(atan(p.y,p.x)*3.-uT*2.,2.)));float halo=exp(-r*3.2)*(1.-smoothstep(.7,1.,r))*.55;vec3 hot=vec3(1.,.86,1.),mg=vec3(1.,.26,.88),vi=vec3(.45,.16,1.);vec3 col=mix(mg,hot,clamp(d*.8+.2*sin(a),0.,1.))*d+hot*ring*1.1+mg*up+vi*halo;float al=clamp(max(core*(1.-d),max(max(d,ring),max(up,halo))),0.,1.);gl_FragColor=vec4(col*uK/max(al,.001),al*smoothstep(1.,.86,r));}`};
function h3Hole(){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{uT:{value:0},uK:{value:.85}},vertexShader:H3HOLE.v,fragmentShader:H3HOLE.f,transparent:true,depthWrite:false}));m.frustumCulled=false;m.renderOrder=9;m.userData.outl=1;m.userData.noMerge=1;m.userData.hv=1;return m}
H3.D.matter={robe:1,lean:.10,bob:.018,armL:.6,armR:.15,arm:.16,stance:.10,
  chains:[[['sl0L','sl1L'],[0,-.03,-.1],{st:.07,g:1.1}],[['sl0R','sl1R'],[0,-.03,-.1],{st:.07,g:1.1}]],
  P:{rest:{P:[0,0,0],sp:[.04,-.08,0],hd:[.10,.14,-.05],R:[.30,1.16,.38],Rf:[-.12,.05,.95],Rp:[-.05,1,-.05],cR:[.38,.30],L:[-.38,1.02,.08],Lf:[-.05,-.85,.35],Lp:[1,-.1,-.2],cL:[.35,.3]},
    run:{P:[0,-.02,.04],sp:[.18,0,0],hd:[-.08,0,0],R:[.40,1.14,.24],L:[-.46,1.06,-.18],Lf:[-.4,-.5,-.6],Lp:[.6,-.6,.1],cL:[.2,.15]},
    b1a:{sp:[-.04,-.45,0],hd:[.02,.35,0],R:[.44,1.40,-.02],Rf:[.1,.6,.4],Rp:[-.3,-.2,.9],cR:[.3,.2]},
    b1:{P:[0,-.03,.12],sp:[.18,.50,0],hd:[-.08,-.50,0],R:[.08,1.40,.68],Rf:[0,.55,.8],Rp:[0,-.8,.55],cR:[.02,.05],L:[-.46,1.10,-.12]},
    b2a:{sp:[-.04,.45,0],hd:[.02,-.35,0],L:[-.44,1.40,-.02],Lf:[-.1,.6,.4],Lp:[.3,-.2,.9],cL:[.3,.2]},
    b2:{P:[0,-.03,.12],sp:[.18,-.50,0],hd:[-.08,.45,0],L:[-.06,1.40,.68],Lf:[0,.55,.8],Lp:[0,-.8,.55],cL:[.02,.05],R:[.42,1.18,.10]},
    shA:{P:[0,-.04,-.05],sp:[.02,-.70,0],hd:[0,.62,0],R:[.60,1.42,.02],Rf:[.75,.35,.25],Rp:[-.2,-.1,.95],cR:[.5,.3]},
    sh:{P:[0,-.03,.12],hr:[0,.25,0],sp:[.12,.62,0],hd:[-.05,-.70,0],R:[-.22,1.36,.56],Rf:[-.70,.30,.6],Rp:[-.55,-.4,-.4],cR:[.03,.05],L:[-.48,1.14,-.10],Lf:[-.5,-.5,.2],cL:[.1,.1]},
    welA:{P:[0,.02,-.03],sp:[-.18,-.15,0],hd:[-.28,.05,0],R:[.32,1.80,.20],Rf:[0,.90,.35],Rp:[-.1,.45,.85],cR:[.45,.3],L:[-.40,1.10,.20]},
    wel:{P:[0,-.12,.12],sp:[.34,.20,0],hd:[-.14,-.1,0],R:[.16,1.10,.66],Rf:[0,.30,.95],Rp:[0,-.95,.3],cR:[.05,.05],L:[-.40,1.30,-.06],Lf:[-.5,.2,-.2],cL:[.2,.15]},
    pet:{P:[0,-.03,.10],hr:[0,.25,0],sp:[.10,.48,0],hd:[-.05,-.60,0],R:[.06,1.46,.70],Rf:[0,.10,1],Rp:[-.75,-.55,0],cR:[.55,.40],L:[-.50,1.30,-.14],Lf:[-.5,.4,-.2],Lp:[.2,-.8,.6],cL:[.2,.15]},
    sinA:{P:[0,-.10,0],sp:[.20,0,0],hd:[.20,0,0],R:[.24,1.20,.40],Rf:[-.30,.45,.8],Rp:[-.95,.1,-.2],cR:[.15,.1],L:[-.24,1.20,.40],Lf:[.30,.45,.8],Lp:[.95,.1,-.2],cL:[.15,.1]},
    sinB:{P:[0,.05,-.02],sp:[-.24,0,0],hd:[-.32,0,0],R:[.34,1.84,.22],Rf:[-.10,.95,.2],Rp:[-.75,.55,.1],cR:[.15,.1],L:[-.34,1.84,.22],Lf:[.10,.95,.2],Lp:[.75,.55,.1],cL:[.15,.1]},
    sin:{P:[0,-.12,.18],sp:[.32,0,0],hd:[-.26,0,0],R:[.20,1.38,.70],Rf:[.10,.75,.6],Rp:[-.25,-.6,.75],cR:[.0,.05],L:[-.20,1.38,.70],Lf:[-.10,.75,.6],Lp:[.25,-.6,.75],cL:[.0,.05]},
    dash:{P:[0,-.08,.12],sp:[.36,0,0],hd:[-.28,0,0],R:[.30,1.10,.30],L:[-.44,1.12,-.32],Lf:[-.3,-.2,-.9],cL:[.15,.1]},
    gaze:{sp:[.10,-.12,0],hd:[.24,-.22,.10],R:[.16,1.28,.40],Rf:[-.30,.20,.9],cR:[.35,.28],L:[-.14,1.22,.44],Lf:[.45,.25,.8],Lp:[.4,.9,-.1],cL:[.35,.25]},
    hand:{sp:[.04,.05,0],hd:[.18,.20,-.08],L:[-.12,1.38,.34],Lf:[.25,.85,.35],Lp:[.4,.2,-.9],cL:[.15,.12]},
    win:{P:[0,.03,0],sp:[-.16,0,0],hd:[-.18,0,0],R:[.40,1.72,.24],Rf:[0,.75,.5],Rp:[-.2,.8,.4],cR:[.4,.3],L:[-.46,1.30,.24],Lf:[-.4,.4,.8],Lp:[.3,.85,.1],cL:[.3,.2]}},
  bind(r,u){r.cr=[0,1,2,3,4].map(i=>h3Piece(r,'cr'+i,r.g));r.hole=h3Hole();r.g.add(r.hole);r.hs=.01;r.po=0;r.pp=new THREE.Vector3(.3,1.4,.4);const l=r.light=new THREE.PointLight(0xe050ff,.3,3.2,2);r.hole.add(l);if(u.orbit)r.fol=[]},
  act(r,T,c){const cd=Math.max(.6,Math.min(1.3,((c.ow&&c.ow.cd)||.5)/.5)),a=c.at/cd,k=r.ak%2;c.hs=1;c.mid=0;c.pt=0;c.wind=Math.max(c.wind,.05);T.R[1]+=.02*Math.sin(c.t*1.5);if(c.mv<.3)T.P[1]+=.008*Math.sin(c.t*1.3);
    if(a<.5){const W=1-mgE((a-.26)/.24),K=k?['b2a','b2']:['b1a','b1'];r.tl(a,[[0,K[0]],[.03,K[0]],[.10,K[1]],[.4,K[1]]],W);c.w=32;c.z=.64;c.heat=1+2*W;c.hs=k?1:1+.5*W}
    if(c.sT<1.6&&c.si>=0){const t=c.sT;
      if(c.si===0){r.tl(t,[[0,'shA'],[.05,'shA'],[.15,'sh'],[.6,'sh']],1-mgE((t-.45)/.32));c.w=36;c.z=.6;c.pt=1-mgE((t-.5)/.4)}
      if(c.si===1){r.tl(t,[[0,'welA'],[.10,'welA'],[.24,'wel'],[.8,'wel']],1-mgE((t-.62)/.36));c.w=30;c.z=.62;c.hs=t<.16?1.8:t<.26?1.2:.02}
      if(c.si===2){r.to('pet',1-mgE((t-.52)/.34));c.w=30;c.z=.62;c.hs=.35;r.st.sq=mgE((t-.12)/.12)*(1-mgE((t-.5)/.2));T.cR[0]+=.9*r.st.sq;T.cR[1]+=.5*r.st.sq}
      if(c.si===3){r.tl(t,[[0,'sinA'],[.10,'sinA'],[.34,'sinB'],[.46,'sinB'],[.60,'sin'],[1.3,'sin']],1-mgE((t-1.05)/.4));c.w=26;c.z=.62;c.lift=t>.1&&t<.9?.5:0;c.mid=1;c.hs=t<.56?.8+t*4.2:.02;c.pt=t<.6?1:0;c.wind=1}
      if(t<1.1)c.heat=4}
    if(c.brk<4){const b=c.brk,W=mgE(b/.7)*(1-mgE((b-3)/.7));if(r.brkK<.6){r.to('gaze',W);c.mid=W;c.hs=1+.7*W}else{r.to('hand',W);T.cL[0]+=.5*Math.max(0,Math.sin(b*4))*W}c.w=8}},
  after(r,c,dt){/* the hole hangs over the right palm, or between both when he feeds it */
    const g=r.g,u=r.u,V=H3.v;g.updateMatrixWorld(true);const p=V[4].set(0,-.09,0).applyMatrix4(u.handR.matrixWorld),q=V[5].set(0,-.09,0).applyMatrix4(u.handL.matrixWorld);const pn=V[6].set(-1,0,0).transformDirection(u.handR.matrixWorld);p.addScaledVector(pn,.15);const m=c.mid||0;if(m>0){q.addScaledVector(V[7].set(1,0,0).transformDirection(u.handL.matrixWorld),.1);q.add(p).multiplyScalar(.5);p.lerp(q,m)}g.worldToLocal(p);r.pp.lerp(p,1-Math.exp(-26*dt));r.hole.position.copy(r.pp);
    const dead=r.dead!=null;r.hs+=((dead?.001:(c.hs||1))-r.hs)*(1-Math.exp(-13*dt));r.hole.scale.setScalar(Math.max(.001,.165*r.hs*(1+.04*Math.sin(r.ti*7))));r.hole.visible=r.hs>.04;r.hole.material.uniforms.uT.value=r.ti;r.light.intensity=.18+.30*Math.min(3,r.hs);
    const h=Math.min(4,r.heat-1);r.po+=dt*(.55+h*1.5);const d=dead?Math.min(1,r.dead):0,pt=c.pt||0;r.ptk=(r.ptk||0)+(pt-(r.ptk||0))*(1-Math.exp(-12*dt));r.cr.forEach((s,i)=>{if(!s)return;const a=r.po+i*1.2566,R=(.72+.06*Math.sin(r.ti*.9+i*2))*(1-.45*r.ptk),y=1.30+.22*Math.sin(r.ti*.8+i*2.5)+h*.05;s.position.set(Math.cos(a)*R+r.pp.x*r.ptk*.8,y*(1-d)+.05*d+(r.pp.y-1.3)*r.ptk*.8,Math.sin(a)*R+r.pp.z*r.ptk*.8);s.rotation.set(.35*Math.sin(r.ti+i)+(d*1.5),a,.35+r.ptk*.9)});
    if(typeof afxPuff==='function'&&!dead&&r.hs>.5&&Math.random()<dt*(3+h*6)){V[4].copy(r.pp);g.localToWorld(V[4]);const a=Math.random()*6.28,R=.35;afxPuff('spark',V[4].x+Math.cos(a)*R,V[4].y+(Math.random()-.5)*.3,V[4].z+Math.sin(a)*R,.07,0xff80f0,.32,{vx:-Math.cos(a)*R*3,vz:-Math.sin(a)*R*3,vy:0})}}};
/* ---------- THE SELLSWORD: the sword is heavier than he is, so he lets it lead ---------- */
H3.D.sword2={lean:.22,bob:.040,armL:1.05,armR:.12,arm:.26,stance:.135,cl:{cape:{pull:.03,back:.15},skirt:{pull:.12}},
  chains:[[['nkL0','nkL1','nkL2'],[0,-.10,.01],{st:.08,g:1}],[['nkR0','nkR1','nkR2'],[0,-.10,.01],{st:.08,g:1}]],
  P:{rest:{P:[.03,-.02,0],hr:[0,-.16,.05],sp:[-.02,.10,-.05],hd:[.02,.05,.07],R:[.40,1.36,.30],Rf:[-.12,.42,.85],Rb:[.10,.46,-.88],cR:[1.35,.8],L:[-.36,1.02,.12],Lf:[.50,-.50,.40],Lp:[.55,.6,-.5],cL:[1.0,.6]},
    run:{P:[0,-.08,.03],sp:[.26,0,0],hd:[-.20,0,0],R:[.42,1.34,.26],Rb:[.12,.46,-.88],L:[-.46,1.04,.12],Lf:[.05,-.50,.80],Lp:[1,0,.1],cL:[1.2,.8]},
    d1a:{P:[0,-.06,-.06],hr:[0,-.20,0],sp:[-.10,-.75,.05],hd:[0,.74,0],R:[.46,1.58,-.10],Rf:[.20,.50,-.10],Rb:[.45,.50,-.75]},
    d1:{P:[0,-.18,.18],hr:[.06,.35,0],sp:[.34,.62,-.05],hd:[-.22,-.80,0],R:[-.10,1.02,.56],Rf:[-.50,-.80,.15],Rb:[-.55,-.10,.82]},
    d2a:{P:[0,-.08,-.04],hr:[0,.20,0],sp:[.05,.80,-.05],hd:[-.02,-.72,0],R:[-.14,1.30,.30],Rf:[-.75,-.05,-.20],Rb:[-.55,.30,-.75]},
    d2:{P:[0,-.14,.16],hr:[.04,-.25,0],sp:[.22,-.55,.05],hd:[-.14,.62,0],R:[.40,1.22,.56],Rf:[.30,-.45,.65],Rb:[.62,.10,.75]},
    ovA:{P:[0,.05,-.08],hr:[-.04,0,0],sp:[-.38,-.05,0],hd:[.02,.03,0],R:[.14,1.90,.02],Rf:[0,.65,.65],Rb:[.03,.60,-.80]},
    ov:{P:[0,-.26,.18],hr:[.14,0,0],sp:[.58,.05,0],hd:[-.40,0,0],R:[.08,.84,.62],Rf:[0,-.90,-.30],Rb:[0,-.22,.97]},
    spin:{P:[0,-.14,0],sp:[.10,.35,0],hd:[-.06,-.25,0],R:[.34,1.10,.52],Rf:[.15,-.75,.40],Rb:[.62,-.02,.78]},
    air:{P:[0,.04,0],hr:[-.10,0,0],sp:[-.46,0,0],hd:[-.02,0,0],R:[.12,1.92,-.04],Rf:[0,.70,.55],Rb:[0,.45,-.90]},
    cryA:{P:[0,-.20,0],sp:[.44,.10,0],hd:[.10,0,0],R:[.40,1.00,.34],Rf:[0,-.4,.85],Rb:[.2,.9,.3],L:[-.36,.96,.30],Lf:[.2,-.5,.8],Lp:[.4,.8,.2],cL:[1.35,.8]},
    cry:{P:[0,-.02,-.02],sp:[-.36,-.12,0],hd:[-.50,.05,0],R:[.36,1.94,.10],Rf:[0,.45,.85],Rb:[.10,1,-.15],L:[-.58,1.20,-.06],Lf:[-.55,-.45,.35],Lp:[.6,-.3,-.6],cL:[1.4,.9]},
    gi:{P:[0,-.02,-.04],hr:[-.04,0,0],sp:[-.30,0,0],hd:[-.12,0,0],R:[.10,1.88,.16],Rf:[0,.55,.80],Rb:[0,1,-.10]},
    dash:{P:[0,-.20,.16],sp:[.54,.20,0],hd:[-.42,-.15,0],R:[.40,1.10,-.22],Rf:[.1,-.6,-.1],Rb:[.20,.15,-.95],L:[-.34,1.10,.34],Lf:[.3,-.1,.9]},
    toss:{sp:[-.04,-.10,0],hd:[-.10,-.05,.04]},
    plant:{P:[0,-.03,-.02],sp:[.12,0,0],hd:[-.04,-.10,.03],R:[.06,1.22,.42],Rf:[-.10,-.60,.70],Rb:[0,-1,-.02],L:[-.08,1.27,.40],Lf:[.35,-.55,.65],Lp:[.3,-.8,-.4],cL:[.6,.4]},
    win:{P:[0,0,0],sp:[-.18,0,0],hd:[-.20,0,.05],R:[.42,1.92,.06],Rf:[0,.45,.85],Rb:[.18,1,-.05],L:[-.36,1.02,.12],Lf:[.5,-.5,.4],Lp:[.55,.6,-.5],cL:[1.1,.7]}},
  bind(r,u){r.w=h3Piece(r,'sword',u.handR);h3Set(r.w,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.fol=[[u.weapon,r.w]];const o=r.tip=new THREE.Object3D();o.position.set(0,1.40,0);r.w.add(o);r.two=0;r.tr=null},
  hands(r,c){h3Two(r,-.19,r.two||0,-.45)},
  act(r,T,c){const ow=c.ow,cd=Math.max(.7,Math.min(1.3,((ow&&ow.cd)||.7)/.7)),a=c.at/cd;let two=0;c.swing=0;if(c.hitNew)r.k3=ow&&ow.hc?(ow.castT>0?2:ow.hc%2):r.ak%3;const k=r.k3||0;
    if(a<.80){const W=1-mgE((a-.42)/.36),K=k===2?['ovA','ov']:k===1?['d1a','d1']:['d2a','d2'];r.tl(a,[[0,K[0]],[.05,K[0]],[.15,K[1]],[.6,K[1]]],W);c.w=31;c.z=.60;two=W;c.heat=1+(k===2?3:1.2)*W;c.swing=a>.04&&a<.24?1:0}
    if(c.buff.cry>0){c.heat=Math.max(c.heat,2.2+.6*Math.sin(c.t*8));T.P[1]-=.03}
    if(c.si===2&&c.sT<1.3){const t=c.sT;r.tl(t,[[0,'cryA'],[.10,'cryA'],[.24,'cry'],[1.2,'cry']],1-mgE((t-.75)/.4));c.w=26;c.z=.6;c.heat=5;c.wind=t<.8?.9:0;if(t>.2&&t<.8)T.hd[1]+=.03*Math.sin(c.t*60)}
    const ch=c.ch&&c.ch.type;
    if(ch==='spin2'){r.to('spin',1);two=1;c.w=26;c.swing=1;c.heat=3;c.wind=.5;T.P[1]+=.03*Math.sin(c.t*12)}
    if(ch==='leap2'){const q=c.ch.t/(c.ch.dur||.55);r.tl(q,[[0,'cryA'],[.10,'cryA'],[.35,'air'],[.74,'air'],[1,'ov']],1);two=1;c.w=30;c.z=.64;c.lift=q<.92?1:0;c.heat=4;c.swing=q>.7?1:0;r.ld=.0001}
    else if(r.ld>0){r.ld+=c.dt;if(r.ld<.55){r.to('ov',1-mgE((r.ld-.25)/.3));two=1-mgE((r.ld-.25)/.3);c.w=34}else r.ld=0}
    if(ch==='giant'){const q=c.ch.t;r.tl(q,[[0,'ovA'],[.25,'gi'],[.80,'gi'],[1.0,'ov'],[3,'ov']],1);two=1;c.w=q<.8?12:36;c.z=.66;c.heat=6;c.wind=q<1?.9:0;if(q<.85){T.R[0]+=.012*Math.sin(c.t*55);T.P[1]+=.05*Math.min(1,q)}r.gi=.0001}
    else if(r.gi>0){r.gi+=c.dt;if(r.gi<.7){r.to('ov',1-mgE((r.gi-.3)/.4));two=1-mgE((r.gi-.3)/.4)}else r.gi=0}
    if(c.brk<4){const b=c.brk,W=mgE(b/.6)*(1-mgE((b-3)/.7));if(r.brkK<.5){r.to('plant',W);c.w=7}else{r.to('toss',W);T.R[1]+=.05*Math.max(0,Math.sin(b*4))*W;c.w=9}}
    r.two=two},
  after(r,c,dt){/* a ribbon of light behind the edge */
    const T=r.tr||(r.tr=h3Trail(r,0xffd9a0));r.w.updateWorldMatrix(true,false);T.push(H3.v[4].set(0,.55,0).applyMatrix4(r.w.matrixWorld),H3.v[5].set(0,1.48,0).applyMatrix4(r.w.matrixWorld),c.swing&&r.dead==null?1:0,dt)}};
/* ---------- THE BRANDED: hunched, breathing through iron, both blades always moving ---------- */
H3.D.exile={lean:.28,bob:.044,armL:.9,armR:.9,arm:.24,stance:.150,cl:{cape:{pull:.026,back:.14},skirt:{pull:.10}},
  chains:[[['chL0','chL1','chL2','chL3'],[0,-.085,0],{st:.03,g:1.3}],[['chR0','chR1','chR2','chR3'],[0,-.085,0],{st:.03,g:1.3}]],
  P:{rest:{P:[0,-.09,0],hr:[.04,.22,0],sp:[.20,.02,0],hd:[-.10,-.22,.03],R:[.48,1.00,.22],Rf:[.02,-.70,.60],Rb:[-.08,.30,.92],cR:[1.35,.8],L:[-.48,1.02,.12],Lf:[-.05,-.85,.35],Lb:[-.10,.10,.98],cL:[1.35,.8]},
    run:{P:[0,-.13,.04],sp:[.34,0,0],hd:[-.32,0,0],R:[.50,1.04,-.06],Rf:[.15,-.80,-.35],Rb:[.25,-.25,-.92],L:[-.50,1.04,-.06],Lf:[-.15,-.80,-.35],Lb:[-.25,-.25,-.92]},
    r1a:{P:[0,-.08,-.05],sp:[-.02,-.75,.05],hd:[-.04,.68,0],R:[.58,1.56,-.18],Rf:[.55,.45,-.10],Rb:[.25,.55,-.80],L:[-.30,1.24,.34],Lf:[.1,-.1,.95],Lb:[-.2,.95,.1]},
    r1:{P:[0,-.18,.20],hr:[.06,.35,0],sp:[.34,.62,-.04],hd:[-.24,-.85,0],R:[-.14,1.10,.62],Rf:[-.65,-.50,.55],Rb:[-.50,.10,.80],L:[-.52,1.18,-.16],Lf:[-.6,-.3,-.2],Lb:[-.3,.4,-.85]},
    l1a:{P:[0,-.08,-.05],sp:[-.02,.75,-.05],hd:[-.04,-.68,0],L:[-.58,1.56,-.18],Lf:[-.55,.45,-.10],Lb:[-.25,.55,-.80],R:[.30,1.24,.34],Rf:[-.1,-.1,.95],Rb:[.2,.95,.1]},
    l1:{P:[0,-.18,.20],hr:[.06,-.35,0],sp:[.34,-.62,.04],hd:[-.24,.85,0],L:[.14,1.10,.62],Lf:[.65,-.50,.55],Lb:[.50,.10,.80],R:[.52,1.18,-.16],Rf:[.6,-.3,-.2],Rb:[.3,.4,-.85]},
    xA:{P:[0,-.04,-.08],sp:[-.24,0,0],hd:[-.02,0,0],R:[.44,1.86,-.04],Rf:[.1,.75,.3],Rb:[.25,.35,-.90],L:[-.44,1.86,-.04],Lf:[-.1,.75,.3],Lb:[-.25,.35,-.90]},
    x:{P:[0,-.26,.20],hr:[.12,0,0],sp:[.56,0,0],hd:[-.44,0,0],R:[-.10,.94,.60],Rf:[-.40,-.85,.10],Rb:[-.45,-.20,.85],L:[.10,1.02,.56],Lf:[.40,-.85,.10],Lb:[.45,-.20,.85]},
    whirl:{P:[0,-.18,0],hr:[0,0,.06],sp:[.18,0,.10],hd:[-.10,0,-.06],R:[.70,1.34,.10],Rf:[.95,.05,.20],Rb:[.45,.12,.88],L:[-.70,1.08,-.04],Lf:[-.95,-.15,.05],Lb:[-.45,-.05,-.88]},
    thrA:{P:[0,-.08,-.12],hr:[0,-.20,0],sp:[-.14,-.80,0],hd:[.02,.72,0],R:[.56,1.66,-.26],Rf:[.25,.80,-.20],Rb:[.1,.25,-.95],L:[-.16,1.40,.50],Lf:[.1,.2,.95],Lb:[-.3,.9,-.1]},
    thr:{P:[0,-.20,.24],hr:[.05,.35,0],sp:[.40,.72,0],hd:[-.28,-.95,0],R:[.02,1.34,.76],Rf:[-.10,-.05,1],Rb:[-.2,.9,.2],cR:[.45,.3],L:[-.52,1.20,-.18]},
    pull:{P:[0,-.24,-.02],hr:[.05,-.1,0],sp:[.20,-.30,0],hd:[-.16,.25,0],R:[.36,1.06,.24],Rf:[.05,-.35,.9],Rb:[-.1,.9,.35],cR:[1.4,.9],L:[-.46,1.14,.20]},
    flA:{P:[0,.06,-.06],sp:[-.36,0,0],hd:[.02,0,0],R:[.30,1.92,.02],Rf:[-.05,.65,.60],Rb:[.05,.65,-.75],L:[-.30,1.92,.02],Lf:[.05,.65,.60],Lb:[-.05,.65,-.75]},
    fl:{P:[0,-.40,.16],hr:[.18,0,0],sp:[.70,0,0],hd:[-.62,0,0],R:[.24,.62,.56],Rf:[-.05,-.75,.62],Rb:[-.02,-.75,.62],L:[-.24,.62,.56],Lf:[.05,-.75,.62],Lb:[.02,-.75,.62]},
    rageA:{P:[0,-.26,0],sp:[.60,0,0],hd:[.20,0,0],R:[.22,1.04,.40],Rf:[-.55,.05,.7],Rb:[-.4,.85,.1],L:[-.22,1.00,.42],Lf:[.55,.05,.7],Lb:[.4,.85,.1]},
    rage:{P:[0,-.06,0],hr:[-.04,0,0],sp:[-.36,0,0],hd:[-.46,0,0],R:[.66,1.18,-.06],Rf:[.60,-.55,.30],Rb:[.55,.30,.70],L:[-.66,1.18,-.06],Lf:[-.60,-.55,.30],Lb:[-.55,.30,.70]},
    dash:{P:[0,-.24,.20],hr:[.10,0,0],sp:[.58,0,0],hd:[-.54,0,0],R:[.44,1.08,-.36],Rf:[.2,-.35,-.85],Rb:[.2,.2,-.95],L:[-.44,1.08,-.36],Lf:[-.2,-.35,-.85],Lb:[-.2,.2,-.95]},
    hone:{P:[0,-.10,0],sp:[.22,0,0],hd:[.16,.05,0],R:[.10,1.16,.44],Rf:[-.60,.05,.70],Rb:[-.45,.85,.15],L:[-.12,1.12,.40],Lf:[.60,.0,.70],Lb:[.60,.75,.15]},
    wrist:{sp:[.14,.10,0],hd:[.26,-.10,.05],R:[.12,1.18,.40],Rf:[-.55,.35,.65],Rb:[-.2,.4,.85]},
    win:{P:[0,-.03,0],sp:[-.14,0,0],hd:[-.12,0,0],R:[.50,1.80,.04],Rf:[.1,.6,.7],Rb:[.30,.95,-.1],L:[-.50,1.02,.16],Lf:[-.05,-.85,.35],Lb:[-.1,.1,.98]}},
  bind(r,u){r.wR=h3Piece(r,'blade',u.handR);h3Set(r.wR,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.wL=h3Piece(r,'blade',u.handL);h3Set(r.wL,[.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.fol=[[u.weapon,r.wR],[u.weapon2,r.wL]].filter(q=>q[0]);r.gone=0;const l=r.light=new THREE.PointLight(0xff7020,.25,3.4,2);l.position.set(0,1.2,.3);r.g.add(l)},
  act(r,T,c){const ow=c.ow,cd=Math.max(.6,Math.min(1.3,((ow&&ow.cd)||.55)/.55)),a=c.at/cd,k=r.ak%3;c.sR=c.sL=0;const rage=c.buff.rage>0;
    T.P[1]+=.010*Math.sin(c.t*2.6)*(1-c.mv);T.sp[0]+=.020*Math.sin(c.t*2.6);
    if(rage){c.heat=Math.max(c.heat,3+.8*Math.sin(c.t*10));T.sp[0]+=.05;T.P[1]-=.03;c.wind=Math.max(c.wind,.35)}
    if(a<.6){const W=1-mgE((a-.32)/.27),K=k===0?['r1a','r1']:k===1?['l1a','l1']:['xA','x'];r.tl(a,[[0,K[0]],[.035,K[0]],[.11,K[1]],[.5,K[1]]],W);c.w=35;c.z=.60;c.heat=Math.max(c.heat,1+2*W);if(a<.20){c.sR=k!==1;c.sL=k!==0}}
    if(c.sT<1.8&&c.si>=0){const t=c.sT;
      if(c.si===1){r.tl(t,[[0,'thrA'],[.05,'thrA'],[.13,'thr'],[.20,'thr'],[.32,'pull'],[.9,'pull']],1-mgE((t-.50)/.34));c.w=36;c.z=.60;r.gone=t>.07&&t<.34?1:0}
      if(c.si===2){r.tl(t,[[0,'flA'],[.07,'flA'],[.17,'fl'],[1,'fl']],1-mgE((t-.62)/.36));c.w=36;c.z=.62;c.sR=c.sL=t>.05&&t<.20;c.wind=t<.7?.8:0}
      if(c.si===3){r.tl(t,[[0,'rageA'],[.16,'rageA'],[.34,'rage'],[1.4,'rage']],1-mgE((t-1.05)/.4));c.w=26;c.z=.6;c.wind=t>.2&&t<1.2?1.2:.2;if(t>.3&&t<1){T.hd[1]+=.03*Math.sin(c.t*64);T.R[1]+=.01*Math.sin(c.t*58);T.L[1]+=.01*Math.cos(c.t*61)}}
      if(t<1.1)c.heat=6}if(c.si!==1)r.gone=0;
    if(ow&&ow.spin>0&&c.si===0){r.to('whirl',1);c.w=26;c.sR=c.sL=1;c.heat=6;c.wind=.6;T.P[1]+=.04*Math.sin(c.t*14)}
    if(c.brk<4){const b=c.brk,W=mgE(b/.5)*(1-mgE((b-3)/.6));if(r.brkK<.6){r.to('hone',W);const s=Math.sin(b*7);T.L[1]+=.08*s*W;T.L[0]+=.03*s*W;if(s>.2&&s<.9&&W>.8&&Math.random()<c.dt*22&&typeof afxPuff==='function'){r.wR.updateWorldMatrix(true,false);const p=H3.v[4].set(0,.32,0).applyMatrix4(r.wR.matrixWorld);afxPuff('spark',p.x,p.y,p.z,.07,0xffb050,.25,{vx:Math.random()-.5,vz:Math.random()-.5,vy:-.6})}}else r.to('wrist',W);c.w=10}},
  after(r,c,dt){r.wR.visible=!(r.gone>0);const tr=r.trs||(r.trs=[h3Trail(r,0xff8a3a),h3Trail(r,0xff8a3a)]);[[r.wR,c.sR],[r.wL,c.sL]].forEach(([w,s],i)=>{w.updateWorldMatrix(true,false);tr[i].push(H3.v[4].set(0,.24,.02).applyMatrix4(w.matrixWorld),H3.v[5].set(0,.72,-.03).applyMatrix4(w.matrixWorld),s&&r.dead==null&&w.visible,dt)});
    const h=Math.min(5,r.heat-1);r.light.intensity=(r.dead!=null?.05:.16)+.16*h+.05*Math.sin(r.ti*13)*Math.min(1,.4+h);
    if(typeof afxPuff==='function'&&r.dead==null&&Math.random()<dt*(3.5+h*9)){/* embers lift off the hem and the blades */const g=r.g,q=Math.random();if(q<.55){const a=Math.PI+(Math.random()-.5)*2.4;H3.v[4].set(Math.sin(a)*.36,.42+Math.random()*.1,Math.cos(a)*.34);g.localToWorld(H3.v[4])}else H3.v[4].set(0,.2+Math.random()*.45,.03).applyMatrix4((q<.78?r.wR:r.wL).matrixWorld);const p=H3.v[4];afxPuff('spark',p.x,p.y,p.z,.045+.03*Math.random(),Math.random()<.6?0xff7a20:0xffc060,.7,{vx:(Math.random()-.5)*.5,vz:(Math.random()-.5)*.5,vy:.7+Math.random()*.5})}}};
/* ---------- THE TINKERER: never still, always fixing something; the boiler breathes with him ---------- */
H3.D.mech={lean:.20,bob:.046,armL:1.05,armR:.25,arm:.24,stance:.140,cl:{skirt:{pull:.32}},
  P:{rest:{P:[0,-.04,0],hr:[0,-.10,0],sp:[.04,.10,0],hd:[.02,-.02,.04],R:[.40,1.10,.34],Rf:[-.10,-.20,.95],Rb:[-.25,.95,.05],cR:[1.25,.8],L:[-.38,1.00,.20],Lf:[.20,-.65,.55],Lp:[.9,.2,-.2],cL:[.7,.5]},
    run:{P:[0,-.08,.03],sp:[.22,0,0],hd:[-.16,0,0],R:[.40,1.12,.26],Rf:[-.05,-.05,.98],Rb:[-.10,1,.05],L:[-.46,1.04,.10],Lf:[.05,-.45,.80],Lp:[1,0,.1],cL:[1.1,.7]},
    aim:{P:[0,-.06,.02],hr:[0,-.18,0],sp:[.06,-.28,0],hd:[.02,.42,-.04],R:[.16,1.36,.62],Rf:[-.10,.02,1],Rb:[-.10,1,0],L:[-.04,1.26,.52],Lf:[.45,.10,.85],Lp:[.55,.80,-.35],cL:[.8,.5]},
    kick:{P:[0,-.05,-.05],sp:[-.08,-.34,0],hd:[-.02,.40,-.04],R:[.20,1.46,.48],Rf:[-.10,.32,.92],Rb:[-.10,.95,-.30],L:[-.04,1.30,.44]},
    kneel:{P:[0,-.40,.06],hr:[.10,.20,0],sp:[.52,.20,0],hd:[-.12,-.20,0],R:[.22,.62,.56],Rf:[-.10,-.75,.62],Rb:[-.35,.55,.60],L:[-.18,.56,.56],Lf:[.20,-.70,.65],Lp:[.8,.1,-.4],cL:[.6,.4]},
    ham:{P:[0,-.38,.04],hr:[.10,.20,0],sp:[.40,.05,0],hd:[-.10,-.15,0],R:[.34,1.02,.44],Rf:[-.05,-.15,.95],Rb:[-.10,.95,.10],L:[-.18,.58,.56],Lf:[.20,-.70,.65],Lp:[.8,.1,-.4],cL:[.6,.4]},
    tosA:{P:[0,-.10,-.08],sp:[.16,.55,0],hd:[0,-.45,0],L:[-.46,.92,-.34],Lf:[-.1,-.75,-.60],Lp:[.4,.4,.8],cL:[.7,.5],R:[.42,1.14,.28]},
    tos:{P:[0,-.10,.16],hr:[.04,-.2,0],sp:[.22,-.50,0],hd:[-.10,.42,0],L:[-.10,1.14,.70],Lf:[.05,.30,.95],Lp:[.15,.95,-.2],cL:[.05,.05],R:[.50,1.12,.04]},
    rkA:{P:[0,-.20,0],sp:[.36,.10,0],hd:[-.02,0,0],L:[-.24,1.24,.32],Lf:[.35,.45,.6],Lp:[.6,-.2,-.6],cL:[1.2,.8]},
    rk:{P:[0,-.02,.02],sp:[-.16,.10,0],hd:[-.22,-.05,0],L:[-.36,1.92,.24],Lf:[-.05,.92,.35],Lp:[.3,-.4,.85],cL:[1.3,.8],R:[.46,1.10,.24]},
    call:{P:[0,-.04,0],sp:[-.10,.10,0],hd:[-.20,.05,0],L:[-.06,1.58,.22],Lf:[.60,.70,.10],Lp:[.2,.1,-.95],cL:[.5,.3],R:[.46,1.10,.20]},
    pt:{P:[0,-.08,.12],hr:[0,-.2,0],sp:[.14,-.45,0],hd:[-.10,.45,0],L:[-.04,1.46,.70],Lf:[.02,.05,1],Lp:[.4,-.85,0],cL:[.10,.6],R:[.52,1.16,.02]},
    dash:{P:[0,-.18,.14],sp:[.44,0,0],hd:[-.36,0,0],R:[.40,1.16,-.10],Rf:[0,-.3,.9],Rb:[0,.9,.3],L:[-.40,1.08,-.30],Lf:[-.1,-.4,-.9]},
    oil:{sp:[.12,.10,.03],hd:[.24,-.30,.10],R:[.28,1.14,.40],Rf:[-.45,.05,.85],Rb:[-.35,.90,.05],L:[.12,1.26,.30],Lf:[.80,-.10,.25],Lp:[.3,-.6,-.6],cL:[.8,.5]},
    gog:{sp:[-.02,.05,0],hd:[-.06,-.05,-.06],L:[-.11,1.74,.22],Lf:[.35,.80,.05],Lp:[.4,.0,-.9],cL:[.5,.3]},
    win:{P:[0,0,0],sp:[-.14,0,0],hd:[-.18,0,.06],R:[.40,1.76,.24],Rf:[0,.85,.4],Rb:[-.25,.4,-.85],L:[-.36,1.04,.12],Lf:[.5,-.5,.4],Lp:[.55,.6,-.5],cL:[1.1,.7]}},
  bind(r,u){r.w=h3Piece(r,'gun',u.handR);h3Set(r.w,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.fol=[[u.weapon,r.w]];const o=r.tip=new THREE.Object3D();o.position.set(0,.09,.45);r.w.add(o);
    r.g1=h3Piece(r,'gear',u.chest);r.g2=h3Piece(r,'gear2',u.chest);const B=r.c.B.chest,y0=1.34;r.g1.position.set(-.118,1.330-y0,-.262);r.g1.rotation.set(0,-Math.PI/2,0);r.g2.position.set(-.118,1.235-y0,-.262);r.g2.rotation.set(0,-Math.PI/2,0);r.gv=0;r.steam=0;
    r.ch=[[.060,1.735,-.235],[-.060,1.650,-.235]].map(p=>{const q=new THREE.Object3D();q.position.set(p[0],p[1]-y0,p[2]);u.chest.add(q);return q})},
  act(r,T,c){const cd=Math.max(.5,Math.min(1.3,((c.ow&&c.ow.cd)||.35)/.35)),a=c.at/cd;c.mz=0;
    const held=c.ow&&typeof P!=='undefined'&&c.ow===P&&typeof mouseDown!=='undefined'&&mouseDown;r.st.h=c.at<.05?.9:Math.max(held?.4:0,(r.st.h||0)-c.dt);
    if(r.st.h>0){const W=Math.min(1,r.st.h/.3);r.to('aim',W);if(a<.30)r.to('kick',(a<.03?a/.03:1-mgE((a-.05)/.25))*.85*W);c.w=a<.3?38:22;c.z=.66;c.heat=1+(a<.2?2.5:0);if(a<.06)c.mz=1}
    if(c.sT<1.6&&c.si>=0){const t=c.sT;
      if(c.si===0){r.tl(t,[[0,'kneel'],[.18,'kneel'],[.26,'ham'],[.34,'kneel'],[.44,'ham'],[.52,'kneel'],[.62,'ham'],[.70,'kneel'],[1,'kneel']],1-mgE((t-.78)/.32));c.w=26;c.z=.7}
      if(c.si===1){r.tl(t,[[0,'tosA'],[.07,'tosA'],[.18,'tos'],[.6,'tos']],1-mgE((t-.42)/.32));c.w=30;c.z=.62}
      if(c.si===2){r.tl(t,[[0,'rkA'],[.10,'rkA'],[.24,'rk'],[1,'rk']],1-mgE((t-.66)/.36));c.w=26;c.z=.6;if(t>.18&&t<.8)T.P[1]-=.03*Math.abs(Math.sin(t*26))}
      if(c.si===3){r.tl(t,[[0,'call'],[.42,'call'],[.58,'pt'],[1.3,'pt']],1-mgE((t-1.0)/.4));c.w=24;c.z=.62}
      if(t<1){c.heat=4;r.steam=1}}
    if(c.brk<4){const b=c.brk,W=mgE(b/.6)*(1-mgE((b-3)/.7));if(r.brkK<.6){r.to('oil',W);T.L[1]+=.025*Math.sin(b*8)*W;T.R[1]+=.01*Math.sin(b*8+1)*W}else{r.to('gog',W);T.L[1]+=.02*Math.sin(b*6)*W}c.w=10}
    T.sp[0]+=.010*Math.sin(c.t*3.6);T.P[1]+=.004*Math.sin(c.t*7.2)},
  after(r,c,dt){const h=Math.min(4,r.heat-1),dead=r.dead!=null;r.gv+=((dead?0:1.6+h*5+r.mv*3)-r.gv)*(1-Math.exp(-5*dt));r.ga=(r.ga||0)+r.gv*dt;r.g1.mesh.rotation.z=r.ga;r.g2.mesh.rotation.z=-r.ga*1.4+.16;r.steam=Math.max(0,r.steam-dt*1.5);
    if(typeof afxPuff!=='function'||dead)return;const V=H3.v[4];
    if(Math.random()<dt*(1.6+r.steam*22+r.mv*2+h*3)){const q=r.ch[Math.random()<.65?0:1];q.getWorldPosition(V);afxPuff('cloud',V.x,V.y+.03,V.z,.10+.10*r.steam,0xd8d4cc,.9,{vx:(Math.random()-.5)*.3,vz:(Math.random()-.5)*.3,vy:1.0+r.steam,alpha:.35})}
    if(c.mz&&!r.mzP){r.tip.updateWorldMatrix(true,false);V.setFromMatrixPosition(r.tip.matrixWorld);afxPuff('glow',V.x,V.y,V.z,.26,0xffc060,.07,{vy:0});for(let i=0;i<3;i++)afxPuff('cloud',V.x,V.y,V.z,.09,0xb8b0a4,.45,{vx:(Math.random()-.5)*.8,vz:(Math.random()-.5)*.8,vy:.6,alpha:.45});r.k=(r.k||0)+1}r.mzP=c.mz}};
/* ---------- THE COUNT: courteous, unhurried, then suddenly somewhere else ---------- */
H3.D.vamp={lean:.14,bob:.026,armL:.6,armR:.3,arm:.20,stance:.105,cl:{cape:{pull:.022,back:.15},skirt:{pull:.10}},
  chains:[[['pt0','pt1','pt2','pt3'],[0,-.11,0],{st:.06,g:1}]],
  P:{rest:{P:[0,.01,0],hr:[0,-.22,0],sp:[-.05,.14,0],hd:[-.04,.10,-.03],R:[.42,1.02,.26],Rf:[.05,-.55,.75],Rb:[.18,-.55,.75],cR:[1.25,.8],L:[-.20,1.10,-.22],Lf:[.75,-.45,-.15],Lp:[-.2,.1,-1],cL:[.45,.3]},
    run:{P:[0,-.04,.04],sp:[.20,0,0],hd:[-.16,0,0],R:[.44,1.02,-.16],Rf:[.1,-.70,-.40],Rb:[.25,-.35,-.88],L:[-.36,1.18,.24],Lf:[.45,.10,.75],Lp:[.6,-.4,-.6],cL:[.35,.25]},
    lnA:{P:[0,-.04,-.10],hr:[0,-.35,0],sp:[-.06,-.40,0],hd:[-.02,.65,0],R:[.42,1.42,-.10],Rf:[-.05,-.75,.60],Rb:[-.12,.10,1],L:[-.40,1.48,-.22],Lf:[-.4,.7,-.2],Lp:[.3,.2,.9],cL:[.3,.25]},
    ln:{P:[.02,-.20,.30],hr:[.03,.30,0],sp:[.24,.55,0],hd:[-.20,-.75,0],R:[.12,1.36,.78],Rf:[-.02,-.72,.66],Rb:[-.02,.08,1],L:[-.60,1.36,-.34],Lf:[-.6,.35,-.5],Lp:[.4,-.5,.7],cL:[.2,.2]},
    cuA:{P:[0,-.05,-.04],sp:[-.02,-.55,0],hd:[0,.55,0],R:[.56,1.58,-.04],Rf:[.35,.45,.35],Rb:[.55,.65,-.55],L:[-.36,1.20,-.10]},
    cu:{P:[0,-.12,.18],hr:[0,.25,0],sp:[.16,.58,-.03],hd:[-.12,-.72,0],R:[-.12,1.16,.62],Rf:[-.70,-.15,.60],Rb:[-.75,-.05,.62],L:[-.58,1.24,-.20],Lf:[-.6,.1,-.4],cL:[.2,.2]},
    bcA:{P:[0,-.06,0],sp:[.04,.60,0],hd:[-.02,-.58,0],R:[-.18,1.36,.42],Rf:[-.80,.10,.10],Rb:[-.75,.35,-.40]},
    bc:{P:[0,-.10,.16],hr:[0,-.2,0],sp:[.06,-.45,0],hd:[-.05,.50,0],R:[.56,1.44,.44],Rf:[.60,.10,.70],Rb:[.72,.20,.60],L:[-.38,1.18,.10],Lf:[-.1,-.3,.9]},
    spA:{P:[0,-.04,-.10],sp:[-.16,.60,-.04],hd:[.02,-.50,0],L:[-.50,1.72,-.26],Lf:[-.15,.75,-.25],Lp:[.3,.3,.9],cL:[1.0,.6],R:[.40,1.12,.28],Rb:[.1,-.2,1]},
    sp:{P:[0,-.14,.22],hr:[.04,-.3,0],sp:[.32,-.68,.04],hd:[-.22,.72,0],L:[-.02,1.32,.76],Lf:[.05,-.02,1],Lp:[.2,-.9,.3],cL:[.03,.05],R:[.54,1.08,-.16],Rf:[.2,-.5,.4],Rb:[.35,-.2,-.8]},
    wrap:{P:[0,-.16,0],hr:[.05,0,0],sp:[.30,0,0],hd:[.10,0,0],R:[-.14,1.30,.34],Rf:[-.85,.30,.25],Rb:[-.1,-.95,-.1],L:[.14,1.38,.38],Lf:[.85,.30,.25],Lp:[.2,-.2,-.9],cL:[.4,.3]},
    drn:{P:[0,-.05,.04],hr:[0,-.10,0],sp:[-.12,-.30,0],hd:[-.10,.30,.05],L:[-.18,1.56,.62],Lf:[.05,.45,.88],Lp:[.25,.80,-.5],cL:[.75,.5],R:[.54,.98,.02],Rf:[.1,-.8,.2],Rb:[.45,-.6,.5]},
    niA:{P:[0,-.24,0],sp:[.52,0,0],hd:[.30,0,0],R:[.06,1.14,.42],Rf:[-.75,.05,.6],Rb:[-.2,-.9,.2],L:[-.06,1.18,.42],Lf:[.75,.05,.6],Lp:[.2,-.1,-.9],cL:[.6,.4]},
    ni:{P:[0,.05,0],hr:[-.05,0,0],sp:[-.34,0,0],hd:[-.34,0,0],R:[.72,1.46,-.04],Rf:[.90,.10,.25],Rb:[.45,.80,.30],L:[-.72,1.46,-.04],Lf:[-.90,.20,.25],Lp:[.15,.75,.6],cL:[.55,.4]},
    dash:{P:[0,-.12,.18],sp:[.46,.2,0],hd:[-.40,-.15,0],R:[.40,1.10,-.34],Rf:[.1,-.3,-.9],Rb:[.2,.1,-.95],L:[-.10,1.36,.36],Lf:[.85,.1,.3],Lp:[.1,-.2,-.9],cL:[.6,.4]},
    glass:{sp:[-.05,-.05,.02],hd:[.06,-.34,.08],R:[.22,1.32,.38],Rf:[-.40,.25,.85],Rb:[-.55,.80,.15],L:[-.02,1.44,.42],Lf:[.55,.45,.55],Lp:[-.1,.6,-.7],cL:[.20,.15]},
    bow:{P:[0,-.05,-.03],hr:[.12,0,0],sp:[.46,.10,0],hd:[.12,0,0],L:[-.14,1.12,.34],Lf:[.80,-.15,.45],Lp:[.2,-.2,-.9],cL:[.2,.15],R:[.60,1.10,.10],Rf:[.65,-.45,.35],Rb:[.6,.05,.5]},
    win:{P:[0,.01,0],sp:[-.10,.10,0],hd:[-.14,-.05,0],R:[.40,1.60,.30],Rf:[-.05,.35,.9],Rb:[-.05,1,-.1],L:[-.20,1.10,-.22],Lf:[.75,-.45,-.15],Lp:[-.2,.1,-1]}},
  bind(r,u){r.w=h3Piece(r,'rapier',u.handR);h3Set(r.w,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.fol=[[u.weapon,r.w]];r.wg=['wingR','wingL'].map(n=>{const g=h3Piece(r,n,u.chest);g.visible=false;return g});r.wk=0},
  act(r,T,c){const ow=c.ow,cd=Math.max(.55,Math.min(1.3,((ow&&ow.cd)||.42)/.42)),a=c.at/cd,k=r.ak%3;c.sw=0;const night=c.buff.night>0;
    if(night){c.heat=Math.max(c.heat,2.6+.5*Math.sin(c.t*5));c.wind=Math.max(c.wind,.3);if(c.mv<.4&&a>.6)c.lift=.18;T.P[1]+=.02*Math.sin(c.t*2.6)}
    if(a<.55){const W=1-mgE((a-.28)/.26),K=k===0?['lnA','ln']:k===1?['cuA','cu']:['bcA','bc'];r.tl(a,[[0,K[0]],[.025,K[0]],[.085,K[1]],[.5,K[1]]],W);c.w=40;c.z=.62;c.heat=Math.max(c.heat,1+2*W);c.sw=a>.02&&a<.18?1:0}
    if(c.sT<1.6&&c.si>=0){const t=c.sT;
      if(c.si===0){r.tl(t,[[0,'spA'],[.07,'spA'],[.15,'sp'],[.6,'sp']],1-mgE((t-.42)/.32));c.w=36;c.z=.60}
      if(c.si===1){if(t<.62)r.to('wrap',1);else r.to('ni',.45*(1-mgE((t-.62)/.4)));c.w=30;c.wind=t<.9?1:0}
      if(c.si===3){r.tl(t,[[0,'niA'],[.14,'niA'],[.34,'ni'],[1.3,'ni']],1-mgE((t-1.0)/.4));c.w=24;c.z=.58;c.lift=t>.16&&t<1.2?.75:0;c.wind=t>.1&&t<1.3?1.1:.2}
      if(t<1)c.heat=5}
    if(c.ch&&c.ch.type==='drain'){r.to('drn',1);const q=Math.sin(c.t*6);T.cL[0]+=.25*q;T.L[1]+=.02*q;T.hd[0]-=.04*Math.sin(c.t*3);c.w=14;c.heat=3.5+q;c.wind=.5}
    if(c.brk<4){const b=c.brk,W=mgE(b/.7)*(1-mgE((b-3)/.8));if(r.brkK<.6){r.to('glass',W);T.L[0]+=.10*Math.sin(b*3)*W}else r.to('bow',W);c.w=7}},
  after(r,c,dt){const tr=r.tr||(r.tr=h3Trail(r,0xff3a50));r.w.updateWorldMatrix(true,false);tr.push(H3.v[4].set(0,.45,0).applyMatrix4(r.w.matrixWorld),H3.v[5].set(0,1.06,0).applyMatrix4(r.w.matrixWorld),c.sw&&r.dead==null?1:0,dt);
    /* his own wings take the place of the flat ones for the hour of the night */
    const ow=c.ow,on=c.buff.night>0&&r.dead==null;if(typeof P!=='undefined'&&P&&ow===P&&P.vwings)for(const o of P.vwings)o.w.visible=false;r.wk+=((on?1:0)-r.wk)*(1-Math.exp(-(on?7:5)*dt));const k=r.wk,fl=Math.sin(r.ti*(r.mv>.3?8:3.4)),op=.15+.85*mgE(k);r.wg.forEach((g,i)=>{const s=i?-1:1;g.visible=k>.03;if(!g.visible)return;g.position.set(s*.075,.07,-.165);g.scale.setScalar(.78*(.25+.75*k));g.rotation.set(-.10+.05*fl,s*(.62+1.0*(1-op)+.22*fl*(1-.3*c.mv)),s*(.10*fl+.10))});
    if(on&&typeof afxPuff==='function'&&Math.random()<dt*9){r.wg[Math.random()<.5?0:1].getWorldPosition(H3.v[4]);const p=H3.v[4];afxPuff('glow',p.x+(Math.random()-.5)*1.8,p.y+(Math.random()-.3)*.9,p.z+(Math.random()-.5)*.6,.09,0x90101e,.6,{vy:.4,alpha:.6})}}};
/* ---------- THE PACK'S SON: low, wide, sniffs the wind; the axe in one hand, the claws on the other ---------- */
H3.D.wolf={lean:.36,bob:.052,armL:1,armR:.9,arm:.28,stance:.165,cl:{cape:{pull:.03,back:.15},skirt:{pull:.12}},
  P:{rest:{P:[0,-.13,0],hr:[.06,.24,0],sp:[.26,-.02,0],hd:[-.18,-.22,.02],R:[.50,.98,.24],Rf:[.05,-.70,.60],Rb:[-.15,.45,.85],cR:[1.35,.8],L:[-.48,1.00,.26],Lf:[.10,-.55,.78],Lp:[.7,.15,-.6],cL:[.55,.4]},
    run:{P:[0,-.18,.05],hr:[.08,0,0],sp:[.42,0,0],hd:[-.42,0,0],R:[.50,1.00,-.04],Rf:[.15,-.75,-.20],Rb:[.25,-.10,-.92],L:[-.50,1.00,.06],Lf:[-.05,-.60,.60],Lp:[.8,.1,-.4],cL:[.7,.5]},
    axA:{P:[0,-.08,-.06],hr:[0,-.20,0],sp:[-.14,-.70,.04],hd:[-.02,.64,0],R:[.50,1.74,-.18],Rf:[.20,.65,-.05],Rb:[.25,.45,-.85],L:[-.24,1.22,.44],Lf:[.1,.1,.95],Lp:[.3,-.85,.2],cL:[.4,.3]},
    ax:{P:[0,-.24,.22],hr:[.10,.35,0],sp:[.48,.62,-.04],hd:[-.36,-.80,0],R:[-.10,.96,.62],Rf:[-.40,-.85,.10],Rb:[-.40,-.10,.90],L:[-.54,1.16,-.14],Lf:[-.5,-.3,-.2],cL:[.9,.6]},
    clA:{P:[0,-.10,-.04],hr:[0,.20,0],sp:[0,.75,-.04],hd:[-.06,-.66,0],L:[-.60,1.52,-.16],Lf:[-.50,.50,.10],Lp:[.4,-.2,.85],cL:[.45,.3],R:[.36,1.12,.34]},
    cl:{P:[0,-.22,.22],hr:[.08,-.35,0],sp:[.40,-.62,.05],hd:[-.30,.80,0],L:[.18,1.04,.64],Lf:[.60,-.35,.70],Lp:[.6,-.4,-.6],cL:[.55,.35],R:[.56,1.12,-.14],Rf:[.4,-.5,.1],Rb:[.4,.3,-.85]},
    xA:{P:[0,-.06,-.08],sp:[-.28,0,0],hd:[-.04,0,0],R:[.52,1.76,-.06],Rf:[.25,.65,.15],Rb:[.30,.40,-.85],L:[-.54,1.72,-.04],Lf:[-.25,.75,.15],Lp:[.4,-.1,.9],cL:[.45,.3]},
    x:{P:[0,-.28,.24],hr:[.12,0,0],sp:[.60,0,0],hd:[-.50,0,0],R:[-.12,.90,.60],Rf:[-.55,-.80,.10],Rb:[-.50,-.10,.85],L:[.12,.98,.62],Lf:[.55,-.65,.45],Lp:[.7,-.3,-.6],cL:[.5,.35]},
    poA:{P:[0,-.42,-.06],hr:[.20,0,0],sp:[.62,0,0],hd:[-.70,0,0],R:[.40,.56,.36],Rf:[.05,-.70,.65],Rb:[.1,.3,.9],L:[-.40,.52,.42],Lf:[-.05,-.72,.65],Lp:[.3,-.6,-.7],cL:[.4,.3]},
    po:{P:[0,.02,.10],hr:[-.05,0,0],sp:[.20,0,0],hd:[-.40,0,0],R:[.42,1.70,.46],Rf:[.05,.45,.80],Rb:[.1,.65,-.60],L:[-.36,1.62,.62],Lf:[-.05,.50,.85],Lp:[.1,-.80,.5],cL:[.35,.25]},
    howA:{P:[0,-.26,0],hr:[.08,0,0],sp:[.58,0,0],hd:[.10,0,0],R:[.42,.92,.26],L:[-.42,.92,.28],Lf:[-.05,-.75,.6]},
    how:{P:[0,-.05,-.02],hr:[-.06,0,0],sp:[-.42,0,0],hd:[-.74,0,0],R:[.60,1.02,-.10],Rf:[.45,-.75,.10],Rb:[.45,.25,.80],L:[-.60,1.02,-.10],Lf:[-.45,-.75,.10],Lp:[.5,-.2,.8],cL:[.6,.4]},
    turn:{P:[0,-.40,0],hr:[.20,0,0],sp:[.80,.15,0],hd:[.30,-.1,0],R:[.16,1.02,.42],Rf:[-.70,.20,.55],Rb:[-.3,.85,.1],L:[-.12,1.10,.40],Lf:[.65,.45,.45],Lp:[.3,-.1,-.9],cL:[.8,.5]},
    dash:{P:[0,-.30,.22],hr:[.14,0,0],sp:[.62,0,0],hd:[-.62,0,0],R:[.46,1.06,-.36],Rf:[.2,-.35,-.85],Rb:[.2,.2,-.95],L:[-.32,.92,.46],Lf:[0,-.4,.9],Lp:[.5,-.7,-.3]},
    sniff:{P:[0,-.24,.04],sp:[.44,.25,0],hd:[-.46,-.55,.12]},
    lick:{sp:[.20,.08,0],hd:[.12,.10,.08],L:[-.10,1.38,.36],Lf:[.35,.60,.55],Lp:[.35,.1,-.9],cL:[.8,.5]},
    win:{P:[0,-.04,0],sp:[-.36,0,0],hd:[-.66,0,0],R:[.50,1.84,.02],Rf:[.1,.65,.6],Rb:[.30,.85,-.35],L:[-.56,1.10,.02],Lf:[-.45,-.65,.2],Lp:[.5,-.2,.8],cL:[.7,.5]}},
  bind(r,u){r.w=h3Piece(r,'axe',u.handR);h3Set(r.w,[-.030,-.088,.010],[1,0,0],[0,0,1],[0,-1,0]);r.fol=[[u.weapon,r.w]]},
  act(r,T,c){const ow=c.ow,cd=Math.max(.6,Math.min(1.3,((ow&&ow.cd)||.42)/.42)),a=c.at/cd,k=r.ak%3;c.sR=c.sL=0;T.P[1]+=.012*Math.sin(c.t*2.9)*(1-c.mv);T.sp[0]+=.020*Math.sin(c.t*2.9);
    if(a<.55){const W=1-mgE((a-.29)/.26),K=k===0?['axA','ax']:k===1?['clA','cl']:['xA','x'];r.tl(a,[[0,K[0]],[.03,K[0]],[.10,K[1]],[.5,K[1]]],W);c.w=37;c.z=.60;c.heat=1+2*W;if(a<.19){c.sR=k!==1;c.sL=k!==0}}
    if(c.sT<1.8&&c.si>=0){const t=c.sT;
      if(c.si===0){const n=(typeof hasAug==='function'&&hasAug('wolf_z'))?5:3,q=t/.14,i=Math.floor(q),p=q-i;if(t<n*.14+.3){const j=Math.min(i,n-1),K=j%3===0?['axA','ax']:j%3===1?['clA','cl']:['xA','x'],W=1-mgE((t-n*.14)/.3);r.tl(i<n?p:1,[[0,K[0]],[.18,K[0]],[.62,K[1]],[1,K[1]]],W);c.w=46;c.z=.62;c.sR=i<n&&j%3!==1;c.sL=i<n&&j%3!==0}}
      if(c.si===2){r.tl(t,[[0,'howA'],[.12,'howA'],[.32,'how'],[1.3,'how']],1-mgE((t-.95)/.4));c.w=24;c.z=.6;c.wind=t>.2&&t<1?.8:0;if(t>.3&&t<1)T.hd[1]+=.035*Math.sin(c.t*52)}
      if(c.si===3){r.to('turn',1-mgE((t-.5)/.4));c.w=22;T.P[0]+=.012*Math.sin(c.t*70)}
      if(t<1)c.heat=4}
    const po=c.ch&&c.ch.type==='pounce';if(po){const q=c.ch.t/(c.ch.dur||.45);r.tl(q,[[0,'poA'],[.12,'poA'],[.34,'po'],[.72,'po'],[1,'x']],1);c.w=34;c.z=.62;c.lift=q>.12&&q<.9?1:0;c.sR=c.sL=q>.72;c.heat=4;r.ld=.0001}else if(r.ld>0){r.ld+=c.dt;if(r.ld<.5){r.to('x',1-mgE((r.ld-.2)/.3));c.w=34}else r.ld=0}
    if(c.brk<4){const b=c.brk,W=mgE(b/.6)*(1-mgE((b-3)/.7));if(r.brkK<.65){r.to('sniff',W);T.hd[1]+=.45*Math.sin(b*1.8)*W;T.hd[0]+=.05*Math.sin(b*14)*W}else{r.to('lick',W);T.L[1]+=.05*Math.sin(b*4)*W}c.w=9}},
  after(r,c,dt){const tr=r.trs||(r.trs=[h3Trail(r,0xffd8a0),h3Trail(r,0xffb070)]),V=H3.v;r.w.updateWorldMatrix(true,false);tr[0].push(V[4].set(0,.34,.12).applyMatrix4(r.w.matrixWorld),V[5].set(0,.46,.25).applyMatrix4(r.w.matrixWorld),c.sR&&r.dead==null?1:0,dt);const h=r.u.handL;h.updateWorldMatrix(true,false);tr[1].push(V[4].set(-.04,-.10,0).applyMatrix4(h.matrixWorld),V[5].set(-.02,-.24,0).applyMatrix4(h.matrixWorld),c.sL&&r.dead==null?1:0,dt)}};

/* the tank had his own rig: he now gets the common joints like everyone else */
if(CLASSES.tank&&HGL.b64&&HGL.b64.tank===undefined){}
{const _b=CLASSES.tank&&CLASSES.sword2&&CLASSES.sword2.build,_t=CLASSES.tank&&CLASSES.tank.build;if(_b)CLASSES.tank.build=function(){if(!(HGL.b64&&HGL.b64.tank)||window.H3_NOTANK)return _t.apply(this,arguments);const off=window.HGL_OFF;window.HGL_OFF=1;let g;try{g=_b.call(this)}finally{window.HGL_OFF=off}
    const u=g.userData;u.cls=u.style='tank';u.shield=new THREE.Group();u.handL.add(u.shield);u.shieldIn=u.shield;g.scale.setScalar(1.10);g.updateMatrixWorld(true);u._hglG0=g.matrixWorld.clone();u._hglRest=new Map();for(const n of HGL_BONES){const o=u[n];if(o)u._hglRest.set(o,{p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()})}
    if(HGL.ready.tank)hglBind('tank',g);else{glbMaskVis(g,6000);hglEnsure('tank');(HGL.pending.tank||(HGL.pending.tank=[])).push(g)}return g}}
/* ---------- binding ---------- */
{const _hb=hglBind;hglBind=function(cls,g){const r=_hb(cls,g),D=H3.D[cls];if(!D||!r)return r;const u=g.userData,c=u.hg;try{
    if(!c.B.ta||1){}if(!c.B.taL)return r;c._mats=null;const seen=new Map(),mk=m=>{if(!seen.has(m))seen.set(m,mgMat(m.clone()));return seen.get(m)};
    for(const o of c.meshes){o.material=mk(o.material);if(o.name==='glow')o.castShadow=false;o.userData.outl=1;o.userData.noMerge=1}
    const mg=new H3Rig(g,c,D);mg.mk=mk;const hide=o=>{if(!o)return;if(u.follow)u.follow=u.follow.filter(f=>f.o!==o);o.traverse(q=>{if(q.isPointLight)q.intensity=0});Object.defineProperty(o,'visible',{configurable:true,get(){return false},set(){}})};u._staff=null;
    for(const k of['weapon','weapon2','orb','handOrb','nock','gear','orbit','shield','shieldIn'])if(!(D.keep||[]).includes(k))hide(u[k]);D.bind(mg,u,mk);u.mg=mg;mg.mats=[...seen.values()];if(D.mat)mg.mats.forEach(D.mat);
    c.collectMats=()=>mg.mats;c.restore=()=>{};c.flash=(col,dur)=>{c.flashT=Math.max(c.flashT,dur||.08);c.flashDur=dur||.08;for(const m of mg.mats)m.userData.uFlC.value.set(col)};
    c.flashStep=dt=>{if(c.flashT<=0)return;c.flashT-=dt;const k=Math.max(0,c.flashT/c.flashDur);for(const m of mg.mats)m.userData.uFl.value=.7*k};
    c.update=(mesh,o,dt)=>{dt=Math.min(Math.max(dt||0,0),.05);c.t+=dt;c.sc=mesh.scale.x||1;const ow=typeof r2Owner==='function'?r2Owner(mesh):null;if(mg.dead!=null&&!(ow&&ow.dead)){mg.dead=null}mg.tick(dt,o||{},ow);mg.cloth(dt);c.flashStep(dt);c.last=HGL_FRAME};
    c.clothTick=(m,dt)=>{if(mg.dead==null)mg.cloth(Math.min(dt,.05))}}catch(e){console.error('hero3 '+cls,e)}return r}}
