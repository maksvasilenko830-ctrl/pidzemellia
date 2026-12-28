/* =====================================================================
   СЕЛЕНА, ЛУННЫЙ ЗВЕРЬ — босс Лунной долины. Три фазы, у каждой свои приёмы (ни один не повторяет других боссов):
   1. Жрица с луком: серебряная стрела, после которой остаётся лунная нить-стена; полумесяцы-бумеранги;
      «лунный суд» — вся земля под луной горит, кроме тени полумесяца; сёстры-отражения; лунный прилив, который тянет к луне.
   2. Зверь на четырёх лапах: цепь прыжков; «круг охоты» — она обегает героя серебряной оградой и прорывается насквозь;
      вой стаи; когти и удар хвостом.
   3. Затмение: арену видно только в трёх лунных кругах, тьма жжёт; Селена видна лишь в свете; рывок из темноты;
      падение луны (один круг краснеет и взрывается); если в отряде Оборотень — она замирает и зовёт его (окно для удара).
   Ульта «Лунная охота»: шесть рывков через всю арену. Перед смертью к ней возвращается лицо.
   ===================================================================== */
const SLM={skin:()=>TM('slskin',0xe2dcea,{r:.42}),robe:()=>TM('slrobe',0xbac6e2,{r:.55}),robe2:()=>TM('slrobe2',0x2c3662,{r:.6}),silver:()=>TM('slsil',0xd6deee,{m:.85,r:.22,env:.9}),hair:()=>TM('slhair',0xd8e0f4,{r:.35}),
  fur:()=>TM('slfur',0xbcc6e0,{r:.8}),fur2:()=>TM('slfur2',0x5e6888,{r:.85}),belly:()=>TM('slbel',0xe0e6f4,{r:.8}),dark:()=>TM('sldark',0x262c46,{r:.6}),glow:()=>TG(0xbcd8ff,2.4),glow2:()=>TG(0xe8f2ff,3)};
const slV2=pts=>pts.map(p=>new THREE.Vector2(p[0],p[1]));
function buildSelena(scale=2.1,clone){const T=o=>clone?TR(0xbcd0ff,.42):o;
  return giantRig({s:scale,dcol:0xbcd8ff,dress(g,u){const sk=T(SLM.skin()),rb=T(SLM.robe()),rb2=T(SLM.robe2()),sv=T(SLM.silver()),hr=T(SLM.hair()),gl=SLM.glow(),dk=T(SLM.dark());
    /* the priestess. Indigo underdress to the ground; a silver over-robe open at the front; a girdle; ribbons */
    u.hips.add(MS(new THREE.LatheGeometry(slV2([[.19,.1],[.24,-.1],[.3,-.5],[.38,-.9],[.4,-.98],[.001,-.98]]),20),rb2));
    u.hips.add(MS(new THREE.LatheGeometry(slV2([[.22,.12],[.29,-.06],[.37,-.45],[.48,-.86],[.55,-.97]]),22,.55,TAU-1.1),rb));
    u.hips.add(MS(new THREE.LatheGeometry(slV2([[.535,-.93],[.56,-.975],[.545,-.985]]),22,.55,TAU-1.1),sv));
    u.hips.add(MS(tor(.25,.03,TAU,6,24),sv,0,.04,0,Math.PI/2),MS(sph(.05,8),gl,0,.04,.25));
    [-1,1].forEach(s_=>{u.hips.add(MS(box(.07,.8,.012),rb2,s_*.06,-.38,.27,.06,0,s_*.04),MS(box(.08,.05,.016),sv,s_*.06,-.8,.29,.06,0,s_*.04))});
    u.spine.add(MS(limbGeo(new V3(0,0,0),new V3(0,.42,0),.18,.215,.05,12),rb2));
    u.chest.add(MS(sculptBox(.44,.4,.27,(v,hx,hy,hz)=>{if(v.z>0)v.z+=.06*(1-Math.abs(v.x)/hx)*(v.y>0?1:.3);if(v.y>0)v.x*=1-.22*v.y/hy;if(v.y<-hy*.6)v.x*=.9}),rb2,0,.07,0));
    const pec=new THREE.Group();pec.add(MS(tor(.1,.02,Math.PI*1.3,5,18),sv,0,0,0,0,0,Math.PI*.85),MS(sph(.034,8),gl,0,-.01,.012));pec.position.set(0,.13,.165);u.chest.add(pec);
    u.chest.add(MS(new THREE.LatheGeometry(slV2([[.17,.3],[.2,.36],[.215,.43],[.17,.46]]),16),sv));
    /* head: a narrow pale face, brows, glowing eyes, a crescent circlet, a veil, hair to the waist with two locks in front */
    const hd=u.head;hd.add(MS(sph(.13,18),sk,0,.08,0,1,1.22,1.05),MS(sculptBox(.11,.08,.11,(v)=>{if(v.y<0)v.x*=.5}),sk,0,-.04,.045),MS(cone(.018,.06,5),sk,0,.06,.135,Math.PI/2+.25));
    [-1,1].forEach(s_=>{hd.add(MS(sph(.022,8),clone?TG(0xffffff,3):SLM.glow2(),s_*.047,.1,.118,1.4,.6,1),MS(box(.05,.008,.01),dk,s_*.048,.135,.122,0,0,s_*-.15))});
    hd.add(MS(sph(.15,16),hr,0,.13,-.025,1.04,.86,1.08));
    const circ=new THREE.Group();circ.add(MS(tor(.152,.011,TAU,5,28),sv,0,0,0,Math.PI/2),MS(tor(.06,.013,Math.PI*1.3,5,16),gl,0,.065,.148,0,0,Math.PI*.85));circ.position.set(0,.17,0);circ.rotation.x=-.22;hd.add(circ);u.circlet=circ;
    const hm_=clone?TR(0xbcd0ff,.35):brMat('slhair2',()=>new THREE.MeshStandardMaterial({color:0xd8e0f4,side:THREE.DoubleSide,roughness:.4,emissive:0x24345a,emissiveIntensity:.25}));u.hairS=[];
    for(let i=0;i<13;i++){const a=(i-6)*.26,L=Math.abs(i-6)<3?1.05:.85,st=J(hd,Math.sin(a)*.13,.11,-.05-Math.cos(a)*.08);st.rotation.set(.16,a,0);st.add(MS(geo('slhs'+L,()=>{const q=new THREE.PlaneGeometry(.085,L,1,5);q.translate(0,-L/2,0);const p=q.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k);p.setX(k,p.getX(k)*(1-.5*(-y/L)));p.setZ(k,-.06*Math.sin(-y/L*3))}q.computeVertexNormals();return q}),hm_));u.hairS.push(st)}
    [-1,1].forEach(s_=>{const st=J(hd,s_*.12,.06,.03);st.rotation.set(-.05,0,s_*.08);st.add(MS(geo('slhf',()=>{const q=new THREE.PlaneGeometry(.06,.62,1,4);q.translate(0,-.31,0);return q}),hm_));u.hairS.push(st)});
    const veil=J(hd,0,.16,-.08);veil.add(MS(geo('slveilh',()=>{const q=new THREE.PlaneGeometry(.5,.9,1,4);q.translate(0,-.42,0);return q}),clone?TR(0xbcd0ff,.25):brMat('slveil2',()=>new THREE.MeshStandardMaterial({color:0xe0e8fa,transparent:true,opacity:.45,side:THREE.DoubleSide,roughness:.4,emissive:0x40608a,emissiveIntensity:.35}))));veil.rotation.x=.25;u.veil=veil;
    /* shoulders: layered silver plates like feathers; bell sleeves silver outside, indigo inside */
    [[u.shL,-1],[u.shR,1]].forEach(([a,s_])=>{a.add(MS(dome(.12,12),sv,0,.04,0,1.25,.75,1.15));for(let k=0;k<3;k++)a.add(MS(sculptBox(.16,.03,.1,(v,hx)=>{v.y-=.04*(v.x/hx)*(v.x/hx)}),sv,s_*.05,-.02-k*.06,0,0,0,s_*(.5+k*.18)));a.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.5,.02),.068,.058,.06,8),rb))});
    [u.elL,u.elR].forEach(e=>{e.add(MS(geo('slslv2',()=>{const q=new THREE.ConeGeometry(.16,.55,14,1,true);q.translate(0,-.22,0);return q}),rb,0,-.04,0),MS(geo('slslv3',()=>{const q=new THREE.ConeGeometry(.15,.53,14,1,true);q.translate(0,-.22,0);return q}),brMat('slin',()=>new THREE.MeshStandardMaterial({color:0x2c3662,side:THREE.BackSide,roughness:.6})),0,-.04,0),MS(tor(.155,.012,TAU,4,20),sv,0,-.5,0,Math.PI/2))});
    [u.haL,u.haR].forEach(h=>{h.add(MS(sph(.045,8),sk,0,-.04,0,.8,1.25,.9));for(let k=0;k<4;k++)h.add(MS(cyl(.008,.006,.09,4),sk,(k-1.5)*.019,-.11,.015))});
    const bow=new THREE.Group(),bm=clone?TR(0xbcd0ff,.5):SLM.silver();const arc=MS(tor(.9,.034,Math.PI*1.15,6,28),bm);arc.rotation.z=-Math.PI/2-.2;bow.add(arc);bow.add(MS(box(.01,1.62,.01),gl));
    [-1,1].forEach(s_=>bow.add(MS(geo('sltip',()=>curveGeo([[0,0,0],[.05,.12,0],[.02,.26,0]],.03,.004,8,4)),bm,-.32,s_*.78,0,0,0,s_>0?0:Math.PI)));bow.add(MS(cyl(.04,.04,.24,8),dk,-.88,0,0),MS(sph(.05,8),gl,-.9,.16,0),MS(sph(.05,8),gl,-.9,-.16,0));
    for(let k=0;k<2;k++)bow.add(MS(tor(.12,.01,Math.PI*1.2,4,10),gl,-.9,(k?-1:1)*.35,0,0,Math.PI/2,0));
    bow.rotation.set(0,-Math.PI/2,0);bow.position.set(0,-.1,.02);u.haL.add(bow);u.bow=bow;
    const qv=new THREE.Group();qv.add(MS(cyl(.08,.065,.62,10),dk,0,0,0),MS(tor(.08,.012,TAU,4,14),sv,0,.3,0,Math.PI/2),MS(tor(.07,.01,TAU,4,14),sv,0,-.28,0,Math.PI/2));for(let k=0;k<5;k++)qv.add(MS(cyl(.008,.008,.5,4),sv,(k-2)*.025,.42,0),MS(cone(.022,.08,4),gl,(k-2)*.025,.7,0));qv.position.set(.15,.1,-.19);qv.rotation.z=-.35;u.chest.add(qv);
    [u.thL,u.thR].forEach(t=>t.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.46,.02),.075,.06,.06,8),rb2)));[u.knL,u.knR].forEach(k=>k.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.43,0),.058,.048,.04,8),rb2)));[u.ftL,u.ftR].forEach(f=>f.add(MS(sculptBox(.08,.05,.22,(v,hx,hy,hz)=>{if(v.z>0)v.x*=1-.4*v.z/hz}),sv,0,-.02,.05)));
    const cape=J(u.chest,0,.36,-.16);u.cape=[];let prev=cape;const cm=clone?TR(0xbcd0ff,.3):brMat('slveil',()=>new THREE.MeshStandardMaterial({color:0xc8d4ee,transparent:true,opacity:.82,side:THREE.DoubleSide,roughness:.5,emissive:0x2a4070,emissiveIntensity:.3}));
    for(let i=0;i<5;i++){const s_=J(prev,0,i?-.3:0,0);s_.add(MS(new THREE.PlaneGeometry(.6+i*.08,.32),cm,0,-.15,0));u.cape.push(s_);prev=s_}
    /* the beast: a great silver wolf with a dark back, a heavy mane, a crescent on the brow; hidden until the second phase */
    if(!clone){const bs=new THREE.Group();bs.visible=false;g.add(bs);u.beast=bs;const fu=SLM.fur(),f2=SLM.fur2(),be=SLM.belly();const B={};
      const body=J(bs,0,1.1,0);B.body=body;
      body.add(MS(sphZ(20),fu,0,0,-.15,.44,.42,.82),MS(sphZ(20),fu,0,.1,.48,.5,.5,.55));
      body.add(MS(sphZ(16),f2,0,.2,0,.3,.28,.95),MS(sphZ(16),be,0,-.2,.18,.34,.26,.75));
      for(let i=0;i<11;i++)body.add(MS(cone(.07,.34,5),f2,rnd(-.06,.06),.5+.05*Math.sin(i*.6),.75-i*.15,-1.2+i*.05,0,rnd(-.2,.2)));
      for(let i=0;i<10;i++){const a=(i/9-.5)*2.4;body.add(MS(cone(.08,.3,5),fu,Math.sin(a)*.46,Math.cos(a)*.3-.05,.55,0,0,-Math.sin(a)*1.4))}
      const nk=J(body,0,.3,.9);nk.rotation.x=-.35;B.neck=nk;nk.add(MS(sphZ(16),fu,0,.05,.16,.34,.38,.42));
      for(let i=0;i<16;i++){const a=(i/15)*TAU;nk.add(MS(cone(.1,.52,5),i%3?fu:f2,Math.sin(a)*.3,.05+Math.cos(a)*.3,-.05+rnd(-.05,.1),-1.4+Math.cos(a)*.3,0,-Math.sin(a)*1.2))}
      const bh=J(nk,0,.1,.48);B.head=bh;bh.add(MS(sphZ(16),fu,0,.03,.05,.22,.19,.24));
      bh.add(MS(sphZ(14),f2,0,-.04,.36,.11,.09,.24),MS(sph(.04,8),dk,0,-.0,.6));
      const bj=J(bh,0,-.13,.22);B.jaw=bj;bj.add(MS(sphZ(12),f2,0,0,.15,.09,.04,.21));
      for(let k=0;k<8;k++){bh.add(part(cone(.016,.07,4),0xf4f0e8,(k%2?1:-1)*.075,-.13,.24+Math.floor(k/2)*.08,Math.PI));bj.add(part(cone(.014,.06,4),0xf4f0e8,(k%2?1:-1)*.065,.05,.05+Math.floor(k/2)*.08))}
      [-1,1].forEach(s_=>{bh.add(MS(sph(.034,8),SLM.glow2(),s_*.12,.07,.24,1.5,.6,1),MS(geo('slear',()=>sculptBox(.1,.24,.05,(v,hx,hy)=>{v.x*=1-.85*Math.max(0,v.y/hy)})),fu,s_*.13,.26,-.04,-.2,0,s_*-.25));bh.add(MS(cone(.06,.22,5),fu,s_*.2,-.05,-.02,0,0,s_*1.7))});
      const mk=new THREE.Mesh(new THREE.PlaneGeometry(.18,.18),brMat('slmark',()=>new THREE.MeshBasicMaterial({map:crescentTex(),color:0xe8f2ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})));mk.position.set(0,.2,.2);mk.rotation.x=-.6;bh.add(mk);
      B.legs=[];[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([sx,sz])=>{const hp=J(body,sx*.34,-.12,sz*.66);const fr=sz>0;hp.add(MS(limbGeo(new V3(0,.18,0),new V3(0,-.48,fr?.04:-.16),fr?.18:.24,.12,.1,10),fu));
        hp.add(MS(cone(.06,.22,5),fu,sx*.08,-.25,fr?-.12:.1,fr?.9:-.9,0,0));
        const kn=J(hp,0,-.48,fr?.04:-.16);kn.add(MS(limbGeo(new V3(0,0,0),new V3(0,-.46,fr?.02:.12),.1,.075,.04,8),f2));const pw=J(kn,0,-.47,fr?.03:.13);pw.add(MS(sph(.1,8),f2,0,0,.04,1,.55,1.35));for(let k=0;k<4;k++)pw.add(part(cone(.016,.08,4),0xf4f0e8,(k-1.5)*.038,-.02,.16,Math.PI/2));
        hp.userData.kn=kn;hp.userData.pw=pw;hp.userData.sz=sz;B.legs.push(hp)});
      const tl=J(body,0,.2,-.95);B.tail=[];let pv=tl;for(let i=0;i<6;i++){const s_=J(pv,0,0,i?-.24:0);s_.add(MS(sph(.17-i*.012,8),i>3?be:fu,0,0,-.12,1,1,1.6));if(i%2)s_.add(MS(cone(.08,.3,5),fu,0,.08,-.1,-1.4,0,0));B.tail.push(s_);pv=s_}
      u.B=B}}})}
MOB.selena=titanDef({build:()=>buildSelena(2.1),name:'Селена, Лунный Зверь',spd:3.6,r:1.8,rng:4,ai:'selena',introT:4,col:0xbcd8ff,stageHp:1.25,dmg:2.7,
  cam:{dur:4.6,R:15,H:5,lookH:4.2,orbitAt:1.4,spd:.3}});
MOB.selenaRefl={build:()=>buildSelena(1.75,1),name:'Сестра-отражение',hp:1,dmg:1.3,spd:0,r:1.2,ai:'idle',gold:0};

/* ---------- pieces of her moves ---------- */
const SLC=0xdce8ff;
function slArrow(m,x,z,ux,uz,len,dmg,thread){const ar=new THREE.Group();ar.add(new THREE.Mesh(new THREE.BoxGeometry(.12,.12,2.4),bmat(0xffffff,.95,true)),new THREE.Mesh(new THREE.BoxGeometry(.45,.45,3.4),bmat(SLC,.45,true)));ar.rotation.y=Math.atan2(ux,uz);
  addFx(ar,.28,(e,k)=>{const d=k*len,px=x+ux*d,pz=z+uz*d;ar.position.set(px,gY(px,pz)+1.4,pz);emit(px,gY(px,pz)+1.4,pz,{col:SLC,spd:.5,up:.3,life:.3,size:.35})});
  timers.push({t:.02,fn:()=>{if(enemyCanHit()&&inRect(P.x,P.z,x,z,ux,uz,len,1.3+P.r)){hurtPlayer(dmg,{kbx:ux,kbz:uz,kb:3})}}});
  if(thread){/* the moon thread stays as a thin burning wall */const T=3.6,ln=new THREE.Mesh(new THREE.BoxGeometry(.14,1.6,len),bmat(SLC,.7,true));ln.rotation.y=Math.atan2(ux,uz);let tk=0;
    addFx(ln,T,(e,k)=>{ln.position.set(x+ux*len/2,gY(x,z)+.8,z+uz*len/2);ln.material.opacity=.7*(1-k*k)*(.8+.2*Math.sin(e.t*30));tk-=1/60;
      if(Math.random()<.5){const d=rnd(0,len);emit(x+ux*d,gY(x+ux*d,z+uz*d)+rnd(.2,1.6),z+uz*d,{col:SLC,spd:.2,up:.4,life:.4,size:.2})}
      if(tk<=0&&enemyCanHit()&&inRect(P.x,P.z,x,z,ux,uz,len,.5+P.r)){tk=.45;hurtPlayer(cDmg()*1.1,{});addText(P.x,2.8,P.z,'Лунная нить','#dce8ff',.8)}})}}
function slInCircle(x,z){const C=A&&A.moon&&A.moon.circles;if(!C)return true;return C.some(c=>Math.hypot(x-c.x,z-c.z)<c.r)}
function slEyes(m){if(m.eyes)return m.eyes;const g=new THREE.Group();[-1,1].forEach(s=>{const e=new THREE.Sprite(new THREE.SpriteMaterial({map:moonSoftTex(),color:0xe8f2ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));e.scale.set(.7,.35,1);e.position.x=s*.45;g.add(e)});world.add(g);m.eyes=g;return g}
function slSetForm(m,beast){const u=m.mesh.userData;u.form2=beast;u.hips.visible=!beast;if(u.beast)u.beast.visible=beast;u.noLegs=beast;m.r=beast?2.4:1.8}
function slEclipseOn(m){const M=A.moon;if(!M)return;M.eclipse=1;M.L0={sun:sun.intensity,hemi:hemi.intensity,fogN:scene.fog.near,fogF:scene.fog.far,fogC:scene.fog.color.getHex()};
  const C=M.circles=[];for(let i=0;i<3;i++){const a=i/3*TAU+rnd(-.3,.3),x=Math.sin(a)*A.w*.22,z=Math.cos(a)*A.d*.22;const d=decal(x,z,7.2,moonSoftTex(),0xdce8ff,.55,0);const rg=new THREE.Mesh(new THREE.RingGeometry(3.3,3.6,48),bmat(0xe8f2ff,.6,true));rg.rotation.x=-Math.PI/2;world.add(rg);
    const l=new THREE.PointLight(0xdce8ff,2.4,10,1.4);world.add(l);C.push({x,z,r:3.5,d,rg,l,vx:rnd(-.6,.6),vz:rnd(-.6,.6),red:0})}
  M.tk=0}
function slEclipseOff(){const M=A&&A.moon;if(!M||!M.eclipse)return;M.eclipse=0;if(M.L0){sun.intensity=M.L0.sun;hemi.intensity=M.L0.hemi;scene.fog.near=M.L0.fogN;scene.fog.far=M.L0.fogF;scene.fog.color.setHex(M.L0.fogC)}
  (M.circles||[]).forEach(c=>{world.remove(c.d);world.remove(c.rg);world.remove(c.l)});M.circles=null}
function slEclipseTick(m,dt){const M=A.moon;if(!M||!M.eclipse||!M.circles)return;const L=M.L0;sun.intensity+=(L.sun*.1-sun.intensity)*Math.min(1,dt*2);hemi.intensity+=(L.hemi*.16-hemi.intensity)*Math.min(1,dt*2);scene.fog.near=8;scene.fog.far=34;scene.fog.color.lerp(new THREE.Color(0x02040a),Math.min(1,dt*2));
  const t=performance.now()/1000;M.circles.forEach((c,i)=>{c.x+=c.vx*dt;c.z+=c.vz*dt;if(Math.abs(c.x)>A.w/2-4)c.vx*=-1;if(Math.abs(c.z)>A.d/2-4)c.vz*=-1;const y=gY(c.x,c.z);c.d.position.set(c.x,y+.08,c.z);c.rg.position.set(c.x,y+.1,c.z);c.l.position.set(c.x,y+5,c.z);
    const col=c.red>0?0xff4050:0xdce8ff;c.rg.material.color.setHex(col);c.d.material.color.setHex(col);c.l.color.setHex(col);c.rg.material.opacity=.45+.2*Math.sin(t*3+i)});
  /* the dark bites anyone outside the moonlight */
  M.tk-=dt;if(M.tk<=0){M.tk=.6;if(P&&!P.dead&&enemyCanHit()&&!slInCircle(P.x,P.z)){hurtPlayer(cDmg()*.45,{});addText(P.x,2.8,P.z,'Тьма','#6a7aa0',.8)}}
  /* she is only seen in the light; in the dark, two eyes */
  const vis=slInCircle(m.x,m.z)||m.act&&(m.act.name==='call'||m.act.name==='dash');m.mesh.visible=vis||m.dead;const e=slEyes(m);e.visible=!vis&&!m.dead;if(e.visible){const u=m.mesh.userData,p=(u.B?u.B.head:u.head).getWorldPosition(_wq);e.position.copy(p);e.lookAt(camera.position)}}

const SEL1={gap:1.15,ultAt:[],skills:[
  {id:'arrow',cd:[5.5,4.5],first:1.5,go(m,c){bossAct(m,'draw',1,.35,.4,{block:1,face:facing(m,c)});const n=m.p3?2:1;for(let i=0;i<n;i++){const t=i?lead(m.x,m.z,40,1):{x:P.x,z:P.z},dx=t.x-m.x,dz=t.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,len=32;
      lineTele(m.x,m.z,ux,uz,len,1.2,1,SLC);timers.push({t:1,fn:()=>{if(!m.dead)slArrow(m,m.x,m.z,ux,uz,len,m.dmg*1.8,true)}})}SFX.orb&&SFX.orb()}},
  {id:'boom',cd:[7,6],first:3,go(m,c){bossAct(m,'throw',.45,.3,.4,{block:1,face:facing(m,c)});const a=Math.atan2(c.ux,c.uz);timers.push({t:.45,fn:()=>{if(m.dead)return;mnCrescent(m,null,null,a-.5,13,m.dmg*1.2,1);mnCrescent(m,null,null,a+.5,13,m.dmg*1.2,-1)}})}},
  {id:'judge',cd:[15,12],first:6,go(m,c){bossAct(m,'pray',.6,2.1,.5,{block:1});banner('Лунный суд','Спрячься в тени полумесяца');const cx=P.x,cz=P.z,R=10,a=rnd(0,TAU),sx=clamp(cx+Math.sin(a)*3,-A.w/2+2,A.w/2-2),sz=clamp(cz+Math.cos(a)*3,-A.d/2+2,A.d/2-2),ox=Math.sin(a+1.2)*1.1,oz=Math.cos(a+1.2)*1.1;
      const lit=decal(cx,cz,R*2,moonSoftTex(),0xdce8ff,.0,0);const sh=new THREE.Shape();sh.absarc(0,0,2.7,0,TAU,false);const ho=new THREE.Path();ho.absarc(ox,-oz,2.1,0,TAU,true);sh.holes.push(ho);
      const cr=new THREE.Mesh(new THREE.ShapeGeometry(sh,40),new THREE.MeshBasicMaterial({color:0x050812,transparent:true,opacity:.0,depthWrite:false}));cr.rotation.x=-Math.PI/2;cr.position.set(sx,gY(sx,sz)+.1,sz);cr.renderOrder=4;world.add(cr);
      addFx(new THREE.Object3D(),2.7,(e,k)=>{lit.material.opacity=.15+.55*k;cr.material.opacity=Math.min(.85,k*2)});
      timers.push({t:2.7,fn:()=>{world.remove(lit);world.remove(cr);if(m.dead||!P)return;const inCr=Math.hypot(P.x-sx,P.z-sz)<2.7&&Math.hypot(P.x-(sx+ox),P.z-(sz+oz))>2.1;
        for(let i=0;i<8;i++){const q=rnd(0,TAU),r=rnd(0,R);lightColumn(cx+Math.sin(q)*r,cz+Math.cos(q)*r,1,SLC,.5)}flash(cx,cz,SLC,5);shake(.3);
        if(enemyCanHit()&&Math.hypot(P.x-cx,P.z-cz)<R&&!inCr){hurtPlayer(m.dmg*2.4,{});addText(P.x,3,P.z,'Суд луны!','#ffffff',1.3)}else if(inCr)addText(P.x,3,P.z,'В тени','#8a96b8',1)}})}},
  {id:'sisters',cd:[18,15],first:9,go(m,c){bossAct(m,'pray',.5,.8,.4,{block:1});banner('Сёстры-отражения','Три стрелы сразу — смотри на линии');const pos=[];for(let i=0;i<2;i++){const a=Math.atan2(P.x-m.x,P.z-m.z)+(i?1.6:-1.6),x=clamp(P.x+Math.sin(a)*9,-A.w/2+2,A.w/2-2),z=clamp(P.z+Math.cos(a)*9,-A.d/2+2,A.d/2-2);
      const r=spawnMob('selenaRefl',x,z);r.hp=r.maxHp=m.maxHp*.02;r.until=4;r.mesh.userData.rig='titan';emit(x,gY(x,z)+2,z,{n:30,col:SLC,spd:4,up:2,life:.6,size:.5});pos.push(r)}
    timers.push({t:.9,fn:()=>{if(m.dead||!P)return;const shots=[m].concat(pos.filter(r=>!r.dead));shots.forEach(s=>{const dx=P.x-s.x,dz=P.z-s.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;s.face=Math.atan2(ux,uz);lineTele(s.x,s.z,ux,uz,30,1.1,1.1,SLC);timers.push({t:1.1,fn:()=>{if(!m.dead)slArrow(m,s.x,s.z,ux,uz,30,m.dmg*1.4,false)}})})}})}},
  {id:'tide',cd:[16,13],first:11,go(m,c){if(!A.moon)return false;bossAct(m,'pray',.6,3,.5,{block:1});banner('Лунный прилив','Луна тянет к себе — ищи брешь в волнах');const mp=A.moon.moon.position,L=Math.hypot(mp.x,mp.z)||1,ux=-mp.x/L,uz=-mp.z/L,W=Math.max(A.w,A.d);
      addFx(new THREE.Object3D(),3.2,(e,k)=>{if(P&&!P.dead&&!(P.inv>0)){P.x-=ux*2.6/60;P.z-=uz*2.6/60}if(Math.random()<.6&&P)emit(P.x,gY(P.x,P.z)+1,P.z,{col:SLC,spd:0,dx:-ux*4,dz:-uz*4,life:.4,size:.3})});
      for(let i=0;i<2;i++)timers.push({t:.4+i*1.4,fn:()=>{if(!m.dead&&P)movingWave(P.x-ux*W*.6,P.z-uz*W*.6,ux,uz,W*1.2,W,11,m.dmg*1.4,0xa8c4ff,{h:1.3,warn:.9})}})}}]};
const SEL2={gap:.95,ultAt:[],skills:[
  {id:'pounce',cd:[7,6],first:1.5,go(m,c){bossAct(m,'pounce',.3,2.6,.4,{block:1});const leap=i=>{if(m.dead||!P)return;const t=lead(m.x,m.z,14,.8),x=clamp(t.x,-A.w/2+2,A.w/2-2),z=clamp(t.z,-A.d/2+2,A.d/2-2),sx=m.x,sz=m.z,big=i===2;m.face=Math.atan2(x-sx,z-sz);
      aoeCircle(x,z,big?4.2:3,.75,m.dmg*(big?1.8:1.3),{kb:4,kbFrom:{x,z},col:SLC,col2:0xffffff,debris:0x3a4258,onHit:(x,z)=>{shockwave(x,z,big?6:4,SLC,.5);shake(big?.45:.25);decal(x,z,big?6:4,crackTex(),SLC,.5)}});
      addFx(new THREE.Object3D(),.75,(e,k)=>{if(m.dead)return;m.x=lerp(sx,x,k);m.z=lerp(sz,z,k);m.y=Math.sin(k*Math.PI)*(big?6:4)})};for(let i=0;i<3;i++)timers.push({t:.3+i*.85,fn:()=>leap(i)})}},
  {id:'circle',cd:[14,12],first:5,go(m,c){bossAct(m,'run',.2,2.4,.4,{block:1});banner('Круг охоты','Не пересекай серебряную ограду — она прорвётся насквозь');const cx=P.x,cz=P.z,R=7,a0=Math.atan2(m.x-cx,m.z-cz),dir=Math.random()<.5?1:-1;
      const ring=new THREE.Mesh(new THREE.RingGeometry(R-.25,R+.25,64,1,0,.01),bmat(SLC,.75,true));ring.rotation.x=-Math.PI/2;ring.position.set(cx,gY(cx,cz)+.2,cz);world.add(ring);let tk=0,inside=Math.hypot(P.x-cx,P.z-cz)<R;
      addFx(new THREE.Object3D(),1.6,(e,k)=>{if(m.dead)return;const a=a0+dir*k*TAU;m.x=clamp(cx+Math.sin(a)*R,-A.w/2+1,A.w/2-1);m.z=clamp(cz+Math.cos(a)*R,-A.d/2+1,A.d/2-1);m.face=a+dir*Math.PI/2;
        ring.geometry.dispose();ring.geometry=new THREE.RingGeometry(R-.25,R+.25,64,1,dir>0?Math.PI/2-a:Math.PI/2-a0,Math.max(.01,k*TAU));if(dir>0)ring.rotation.z=0;if(Math.random()<.8)dustPuff(m.x,m.z,1,0xb8c8e8,.8)});
      addFx(new THREE.Object3D(),5.4,(e,k)=>{if(k>.96)world.remove(ring);if(e.t<1.6||!P||P.dead)return;ring.material.opacity=.75*(1-k);const now=Math.hypot(P.x-cx,P.z-cz)<R;tk-=1/60;if(now!==inside&&tk<=0&&enemyCanHit()){tk=.5;hurtPlayer(m.dmg*.9,{});addText(P.x,2.8,P.z,'Ограда!','#dce8ff',.9)}inside=now});
      timers.push({t:1.7,fn:()=>{if(m.dead||!P)return;const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;lineTele(m.x,m.z,ux,uz,2*R+2,2.4,.55,SLC);
        timers.push({t:.55,fn:()=>{if(m.dead)return;const sx=m.x,sz=m.z,L=2*R+2;aoeLine(sx,sz,ux,uz,L,2.4,0,m.dmg*1.7,{col:SLC,debris:0});addFx(new THREE.Object3D(),.35,(e,k)=>{if(!m.dead){m.x=clamp(sx+ux*L*k,-A.w/2+1,A.w/2-1);m.z=clamp(sz+uz*L*k,-A.d/2+1,A.d/2-1)}})}})}})}},
  {id:'howl',cd:[20,16],first:8,go(m,c){bossAct(m,'howl',.4,1.3,.4,{block:1});banner('Вой стаи','Луна вышла — волки быстрее');SFX.roar&&SFX.roar();shockwave(m.x,m.z,9,SLC,.7);if(A.moon){A.moon.lit=1;A.moon.t=10}
      for(let i=0;i<3;i++){const a=i/3*TAU+rnd(0,1),x=clamp(P.x+Math.sin(a)*8,-A.w/2+1,A.w/2-1),z=clamp(P.z+Math.cos(a)*8,-A.d/2+1,A.d/2-1);timers.push({t:.5+i*.25,fn:()=>{if(m.dead||!A)return;const w=spawnMob('mnWolf',x,z);w.until=16;w.hp=w.maxHp=w.maxHp*2;w.haste=8;emit(x,gY(x,z)+.5,z,{n:20,col:SLC,spd:2,up:1,life:.6,size:.5,grow:1})}})}}},
  {id:'rend',cd:[4.5,3.8],max:7,go(m,c){bossAct(m,'rend',.35,.6,.4,{block:1,face:facing(m,c)});const a=Math.atan2(c.ux,c.uz);aoeCone(m.x,m.z,c.ux,c.uz,1.9,6.2,.55,m.dmg*1.35,{col2:SLC});
      timers.push({t:.7,fn:()=>{if(!m.dead)aoeCone(m.x,m.z,-Math.sin(a),-Math.cos(a),1.6,7,.4,m.dmg*1.1,{col2:SLC})}})}}]};
const SEL3={gap:.9,ultAt:[.12],skills:[
  {id:'lunge',cd:[4.5,3.8],first:1.2,go(m,c){bossAct(m,'dash',.85,.4,.4,{block:1,face:facing(m,c)});const e=slEyes(m);e.scale.setScalar(1.6);SFX.roar&&SFX.roar();timers.push({t:.05,fn:()=>{if(m.dead||!P)return;const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,L=d+5;lineTele(m.x,m.z,ux,uz,L,2.2,.8,0xe8f2ff);
      timers.push({t:.8,fn:()=>{if(m.dead)return;e.scale.setScalar(1);const sx=m.x,sz=m.z;aoeLine(sx,sz,ux,uz,L,2.2,0,m.dmg*1.6,{col:SLC,debris:0});addFx(new THREE.Object3D(),.3,(q,k)=>{if(!m.dead){m.x=clamp(sx+ux*L*k,-A.w/2+1,A.w/2-1);m.z=clamp(sz+uz*L*k,-A.d/2+1,A.d/2-1)}})}})}})}},
  {id:'moonfall',cd:[10,8],first:4,go(m,c){const C=A.moon&&A.moon.circles;if(!C)return false;bossAct(m,'howl',.3,1,.3,{block:1});let tg=C.find(q=>Math.hypot(P.x-q.x,P.z-q.z)<q.r)||pick(C);tg.red=1;banner('Падение луны','Красный круг взорвётся — беги в другой');
      timers.push({t:2.2,fn:()=>{tg.red=0;if(m.dead||!P)return;flash(tg.x,tg.z,0xff4050,5);shockwave(tg.x,tg.z,tg.r+1,0xff4050,.6);for(let i=0;i<5;i++)lightColumn(tg.x+rnd(-2,2),tg.z+rnd(-2,2),.9,0xff6070,.5);shake(.4);
        if(enemyCanHit()&&Math.hypot(P.x-tg.x,P.z-tg.z)<tg.r+.5)hurtPlayer(m.dmg*2.2,{});const a=rnd(0,TAU);tg.x=clamp(Math.sin(a)*A.w*.3,-A.w/2+4,A.w/2-4);tg.z=clamp(Math.cos(a)*A.d*.3,-A.d/2+4,A.d/2-4)}})}},
  {id:'pounce3',cd:[9,8],first:6,go(m,c){return SEL2.skills[0].go(m,c)}},
  {id:'rend3',cd:[5,4],max:7,go(m,c){return SEL2.skills[3].go(m,c)}}],
  ult(m){bossAct(m,'dash',.6,6,.6,{block:1});banner('Лунная охота','Шесть рывков через всю арену');camShot('pull',{dur:4,inT:.6,out:1,up:9,back:8,wmax:.8});
    for(let i=0;i<6;i++)timers.push({t:.5+i*.9,fn:()=>{if(m.dead||!P)return;const a=rnd(0,TAU),ux=Math.sin(a),uz=Math.cos(a),L=Math.max(A.w,A.d)*1.15,sx=clamp(P.x-ux*L*.5,-A.w/2+1,A.w/2-1),sz=clamp(P.z-uz*L*.5,-A.d/2+1,A.d/2-1);
      lineTele(sx,sz,ux,uz,L,2.6,.75,0xe8f2ff);timers.push({t:.75,fn:()=>{if(m.dead)return;aoeLine(sx,sz,ux,uz,L,2.6,0,m.dmg*1.5,{col:SLC,debris:0});m.x=clamp(sx+ux*L,-A.w/2+1,A.w/2-1);m.z=clamp(sz+uz*L,-A.d/2+1,A.d/2-1);for(let k=0;k<8;k++){const d=k/8*L;emit(sx+ux*d,gY(sx,sz)+1,sz+uz*d,{n:3,col:SLC,spd:2,up:1,life:.4,size:.5})}}})}})}};

AI.selena=function(m,dt,c){const k=m.hp/m.maxHp,u=m.mesh.userData;m.ph=m.ph||1;
  if(m.ph===1&&k<.66&&!m.act){m.ph=2;bossAct(m,'turn',.2,3,.5,{block:1});m.untarget=true;banner('Лунный Зверь','Жрица исчезает — остаётся зверь');shotFocus(m,{lookH:4,zoom:3,dur:3,pri:2});SFX.big&&SFX.big();
    timers.push({t:1.6,fn:()=>{if(m.dead)return;slSetForm(m,true);flash(m.x,m.z,SLC,6);shockwave(m.x,m.z,10,SLC,.7);shake(.5);emit(m.x,gY(m.x,m.z)+2,m.z,{n:60,col:SLC,col2:0xffffff,spd:6,up:3,life:.8,size:.6});m.spd=m.def.spd*1.45;SFX.roar&&SFX.roar()}});
    timers.push({t:3.4,fn:()=>{m.untarget=false}});return}
  if(m.ph===2&&k<.33&&!m.act){m.ph=3;m.p2=1;bossAct(m,'howl',.3,2.6,.5,{block:1});banner('Затмение','Луну закрыло — держись лунных кругов');slEclipseOn(m);SFX.roar&&SFX.roar();return}
  if(m.ph===3)slEclipseTick(m,dt);
  /* the werewolf: once, in the dark, she stops and calls him by a name he never heard */
  if(m.ph===3&&!m.called&&!m.act&&P&&P.cls==='wolf'){m.called=1;bossAct(m,'call',.2,3.4,.4,{block:1});m.vulnT=3.6;banner('…Это ты?','Она зовёт Оборотня — бей, пока стоит');addText(m.x,6,m.z,'Я так долго тебя искала…','#e8f2ff',1.6);return}
  if(m.vulnT>0)m.vulnT-=dt;
  const B=m.ph===1?SEL1:m.ph===2?SEL2:SEL3;if(brain(m,dt,c,B))return;
  if(m.ph===1){if(c.d<7)moveMob(m,-c.ux,-c.uz,c.sp,dt);else if(c.d>12)moveMob(m,c.ux,c.uz,c.sp,dt);else moveMob(m,-c.uz,c.ux,c.sp*.5,dt)}
  else if(m.ph===2){if(c.d>4)moveMob(m,c.ux,c.uz,c.sp*1.2,dt)}
  else{const a=Math.atan2(m.x-P.x,m.z-P.z)+dt*.7,tx=P.x+Math.sin(a)*8.5,tz=P.z+Math.cos(a)*8.5,dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz)||1;moveMob(m,dx/d,dz/d,c.sp,dt)}};
{const _hm=hurtMob;hurtMob=function(m,d,o={}){if(m&&m.type==='selena'&&m.vulnT>0){d*=1.5}return _hm(m,d,o)}}
/* death: the light comes back, and for a moment so does her face */
{const _km=killMob;killMob=function(m,silent){const isS=m&&m.type==='selena'&&!m.dead;if(isS){try{slEclipseOff();if(m.eyes){world.remove(m.eyes);m.eyes=null}slSetForm(m,false);m.mesh.visible=true}catch(e){}}const r=_km(m,silent);
  if(isS&&!silent){const line=P&&P.cls==='archer'?'Этот лук… откуда он у тебя?':P&&P.cls==='wolf'?'Я снова ошиблась… прости меня.':'Вы не видели охотника… с таким луком?';timers.push({t:.8,fn:()=>{banner(line,'');if(m.mesh)addText(m.x,5,m.z,line,'#e8f2ff',1.4)}})}return r}}
/* entrance: she comes down a column of moonlight */
TINTRO.selena=(m,dt,ti,k)=>{m.y=(1-sstep(Math.min(1,k*1.4)))*9;if(Math.random()<.9){const a=rnd(0,TAU),r=rnd(0,2.4);emit(m.x+Math.cos(a)*r,gY(m.x,m.z)+rnd(0,8),m.z+Math.sin(a)*r,{col:SLC,spd:.2,up:.2,vy:-2,life:.8,size:.35})}
  if(!m.col0){m.col0=1;lightColumn(m.x,m.z,2.2,SLC,3.2)}if(ti>3&&!m.roared){m.roared=1;SFX.big&&SFX.big();shockwave(m.x,m.z,10,SLC,.7);decal(m.x,m.z,10,crescentTex(),SLC,.5);shake(.35)}};
/* poses: the priestess on two legs, the beast on four */
TPOSE.selena=TPOSE.selenaRefl=(m,dt)=>{const a=AP(m),u=m.mesh.userData,t=performance.now()/1000,T={};
  if(u.hairS)u.hairS.forEach((s,i)=>{s.rotation.x=.18+Math.sin(t*1.6+i*.5)*.06+(m.moving?.25:0);s.rotation.z=Math.sin(t*1.1+i)*.05});if(u.cape)u.cape.forEach((s,i)=>{s.rotation.x=(i?.08:.12)+Math.sin(t*1.8-i*.7)*.06+(m.moving?.2:0)});
  if(!u.form2){if(m.intro>0){T.sLx=T.sRx=-.4;T.hx=-.25;T.hover=.3}
    else if(a.n==='draw'){T.sLx=-1.6;T.sLz=-.1;T.eL=0;T.sRx=-1.5;T.sRz=.25;T.eR=a.ph===0?-.8-a.k*.9:-.3;T.twist=-.35;T.hx=-.05}
    else if(a.n==='throw'){T.sRx=a.ph===0?-2.6:-1.2;T.sRz=.4;T.eR=-.3;T.twist=a.ph===0?-.5:.4}
    else if(a.n==='pray'){T.sLx=T.sRx=-2.8;T.sLz=-.35;T.sRz=.35;T.hx=-.45;T.hover=.25+Math.sin(t*2)*.05}
    else if(a.n==='turn'){T.crouch=.7;T.lean=.5;T.sLx=T.sRx=-.6;T.hx=.4;T.twist=Math.sin(t*30)*.1}
    else{T.sLx=-.5;T.eL=-.4;T.sRx=-.15}
    poseGiant(m,dt,T);if(u.bow)u.bow.rotation.z=a.n==='draw'?0:.25;return}
  /* beast */
  const B=u.B;if(!B)return;const mv=m.moving?1:0,ph=(m.walk||0)*.9,run=a.n==='run'||a.n==='dash';
  B.legs.forEach((l,i)=>{const sz=l.userData.sz,off=(i===0||i===3)?0:Math.PI,s=Math.sin(ph*(run?1.6:1)+off)*(mv||run?1:0);l.rotation.x=s*.6;l.userData.kn.rotation.x=Math.max(0,-s)*.7+(a.n==='pounce'?-.4:0);l.userData.pw.rotation.x=-s*.3});
  const pit=a.n==='pounce'?(m.y>.5?-.35:.25):a.n==='howl'?.0:0;B.body.rotation.x+=(pit-B.body.rotation.x)*Math.min(1,dt*10);B.body.position.y=1.05+(a.n==='pounce'&&m.y<.2?-.18:0)+Math.abs(Math.sin(ph))*.05*mv;
  B.neck.rotation.x=a.n==='howl'||a.n==='call'?-.9:a.n==='rend'?.25:-.05+Math.sin(t*1.2)*.04;B.jaw.rotation.x=a.n==='howl'||a.n==='rend'||a.n==='dash'?.55:Math.max(0,Math.sin(t*1.5))*.05;
  B.tail.forEach((s,i)=>{s.rotation.y=Math.sin(t*3+i*.6)*.25*(1+mv);s.rotation.x=-.15-(a.n==='rend'&&a.ph>0?.6:0)});if(a.n==='rend'){B.legs[a.ph===0?0:1].rotation.x=-1.2}
  if(a.n==='call'){B.body.rotation.x=.2;B.neck.rotation.x=-.4}};

/* ---------- training, the boss test list, the codex and the comic ---------- */
if(typeof TEST_BOSSES!=='undefined'&&!TEST_BOSSES.some(b=>b[0]==='selena'))TEST_BOSSES.push(['selena','Селена, Лунный Зверь','moon']);
if(typeof CX_SECTIONS!=='undefined'){const add=(sec,e)=>{const S_=CX_SECTIONS.find(q=>q.id===sec);if(!S_||CX_ALL[e.id])return;e.sec=sec;S_.e.push(e);CX_ALL[e.id]=e};
  add('bosses',{id:'b_selena',boss:'selena',t:'Селена, Лунный Зверь',sub:'Лунная долина',b:[`Когда-то — Селена, жрица луны из приграничной деревни над Лесом. Она любила охотника, который ушёл в Подземелье и не вернулся. Селена спустилась искать его и дошла до места, где сквозь трещину в мире видно луну. Там она нашла только его лук.`,`В ту ночь она молила луну никогда не заходить, пока она ищет. Луна согласилась — и забрала у неё человеческое лицо. Теперь она кусает охотников: в каждом ищет того, кого потеряла, и каждый раз ошибается.`,`В бою три облика: жрица с луком, зверь на четырёх лапах и затмение, где арену видно только в лунных кругах. Если в отряде [[h_wolf|Оборотень]] — в темноте она замрёт и позовёт его.`]});
  add('lands',{id:'l_moon',land:'moon',t:'Лунная долина',sub:'Земля, где луна не заходит',b:[`Серебряная трава, туман по колено, зеркальное озеро, в котором отражается не то, что стоит на берегу. Руины храма луны, волчьи курганы, луки, воткнутые в землю там, где погибли охотники.`,`Когда облако закрывает луну, враги слабеют. Когда луна светит — становятся быстрее. Здесь живут лунные волки, олени-призраки, жрицы-сновидицы и охотники, не справившиеся с проклятием. Хозяйка долины — [[b_selena|Селена]].`]})}
if(typeof CM_BOSS!=='undefined')CM_BOSS.selena={a:'Ты пахнешь лесом… и чужой кровью. Ты не он.',c:'Я буду кусать, пока не найду. Пока луна светит — я ищу.',
  h:{wolf:['Это ты меня укусила. Я пришёл закончить.','Ты пришёл… Я знала, что ты придёшь. Ты мой.'],archer:['Этот лук мне достался от охотника с севера.','Этот лук… Откуда он у тебя?!']}};
if(typeof CM_SPEC_EMO!=='undefined')CM_SPEC_EMO.selena={wolf:'angry',archer:'shock'};
if(typeof BGL!=='undefined'&&BGL.wrapOne&&BGL.has.selena)BGL.wrapOne('selena');
