/* Passive skills you can see (from the class design document): tank armour waves and stack segments, the werewolf's instinct,
   the vampire's blood threads, the aeromancer's dodge afterimage, matter decay on enemies. Visual only, no mechanics changed. */
const HVZ={pips:null,hp:0,eyes:null,ring:null};
function hvzPip(col){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:afxTex('spark'),color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));s.scale.setScalar(.32);return s}
{const _hp=hurtPlayer;hurtPlayer=function(d,o={}){const before=P&&!P.dead?P.hp:null,inv=P&&P.inv>0;const r=_hp(d,o);try{if(before==null||!P||inv)return r;const lost=before-P.hp;
  if(P.cls==='tank'&&P.lv[0]>0&&lost>0&&!HVZ.noTank){afxSoftRing(P.x,P.z,1.3,0x8ab8ff,.35,{s0:.6,s1:1.3,a:.9});afxPuff('glow',P.x,gY(P.x,P.z)+1.2,P.z,1.4,0x9cc4ff,.25,{});
    const s=o.src&&!o.src.dead?o.src:null;if(s){for(let i=0;i<4;i++)afxPuff('spark',s.x+rnd(-.4,.4),gY(s.x,s.z)+1+rnd(0,.8),s.z+rnd(-.4,.4),.3,0x9cd0ff,.3,{vx:rnd(-2,2),vy:2,vz:rnd(-2,2)})}}
  if(P.cls==='air'&&P.lv[0]>0&&lost<=0&&(d>0||o.pct)){afxSoftRing(P.x,P.z,1.1,0x8af0e0,.3,{s0:.5,s1:1.4,a:.8});let g=null;try{g=bbGhostMesh(P.mesh,0x8af0e0,true)}catch(e){}if(g){g.position.copy(P.mesh.position);scene.add(g);if(typeof BU_TMP!=='undefined')BU_TMP.add(g);timers.push({t:.35,fn:()=>{scene.remove(g);if(typeof BU_TMP!=='undefined')BU_TMP.delete(g)}})}}}catch(e){}return r}}
{const _up=update;update=function(dt){_up(dt);try{if(!P||P.dead||!P.mesh){if(HVZ.pips)HVZ.pips.visible=false;return}const t=performance.now()/1000,y0=gY(P.x,P.z);
  /* tank: one glowing segment per stack of reactive armour, circling the feet */
  if(P.cls==='tank'&&P.lv[0]>0&&!HVZ.noTank){if(!HVZ.pips||!HVZ.pips.parent){HVZ.pips=new THREE.Group();for(let i=0;i<10;i++)HVZ.pips.add(hvzPip(0x8ab8ff));scene.add(HVZ.pips)}HVZ.pips.visible=true;const n=Math.min(10,Math.ceil((P.stacks||[]).length/4));
    HVZ.pips.children.forEach((s,i)=>{s.visible=i<n;const a=t*1.6+i/10*TAU;s.position.set(P.x+Math.sin(a)*.95,y0+.25+Math.sin(t*3+i)*.05,P.z+Math.cos(a)*.95)})}else if(HVZ.pips)HVZ.pips.visible=false;
  /* werewolf: below the instinct threshold the eyes burn and a silver-red ring pulses */
  const inst=P.cls==='wolf'&&P.lv[0]>0&&P.hp<P.maxHp*(typeof hasAug==='function'&&hasAug('wolf_p')?.7:.5);
  if(inst){if(!HVZ.eyes||!HVZ.eyes[0].parent){HVZ.eyes=[hvzPip(0xff4040),hvzPip(0xff4040)];HVZ.eyes.forEach(e=>{e.scale.setScalar(.22);scene.add(e)})}const f=P.mesh.rotation.y,h=(P.form?1.5:1.62)*(P.mesh.scale.y||1);
    HVZ.eyes.forEach((e,i)=>{e.visible=true;const s=i?1:-1;e.position.set(P.x+Math.sin(f)*.28+Math.cos(f)*.07*s,y0+h,P.z+Math.cos(f)*.28-Math.sin(f)*.07*s);e.material.opacity=.7+.3*Math.sin(t*9)});
    if(Math.random()<.12)afxSoftRing(P.x,P.z,1.1,Math.random()<.5?0xd8e4ff:0xff5050,.5,{s0:.8,s1:1.2,a:.5})}else if(HVZ.eyes)HVZ.eyes.forEach(e=>e.visible=false);
  /* vampire: every heal pulls blood threads from the nearest enemy, thicker below 40% health */
  if(P.cls==='vamp'){const dh=P.hp-HVZ.hp;if(dh>P.maxHp*.004){const low=P.hp<P.maxHp*.4,src=mobs.find(m=>!m.dead&&!m.def.prop&&Math.hypot(m.x-P.x,m.z-P.z)<12);
      if(src)for(let i=0;i<(low?5:2);i++){const k=Math.random(),x=lerp(src.x,P.x,k),z=lerp(src.z,P.z,k);afxPuff('glow',x,gY(x,z)+1+Math.sin(k*Math.PI)*.8,z,low?.45:.32,0xe8203a,.4,{vx:(P.x-src.x)*1.5,vz:(P.z-src.z)*1.5})}}}
  HVZ.hp=P.hp;
  /* matter mage: decay stacks crack enemies into floating shards, more stacks — more shards */
  if(P.cls==='matter')for(const m of mobs){if(m.dead||!m.dk||!(m.dk.t>0))continue;if(Math.random()<.05*m.dk.n){const a=rnd(0,TAU),r=(m.r||.8)*.9;afxPuff('spark',m.x+Math.sin(a)*r,gY(m.x,m.z)+rnd(.4,1.8),m.z+Math.cos(a)*r,.18+.04*m.dk.n,0xff7ae0,.5,{vy:1.2})}}
  }catch(e){}}}
{const _cw=clearWorld;clearWorld=function(){_cw();HVZ.pips=null;HVZ.eyes=null}}
