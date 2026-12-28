/* ===== WEATHER: rain + thunder, sandstorm, blizzard ===== */
const WX={kind:'none',rain:null,thunderT:0,baseHemi:1,baseSun:1};
const RAINN=1400;
(function(){const g=new THREE.BufferGeometry(),p=new Float32Array(RAINN*6);g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.LineBasicMaterial({color:0xaac4e0,transparent:true,opacity:.45,depthWrite:false});
  WX.rain=new THREE.LineSegments(g,m);WX.rain.frustumCulled=false;WX.rain.visible=false;scene.add(WX.rain);WX.rp=p;
  for(let i=0;i<RAINN;i++)p[i*6+1]=-99})();
function setWeather(kind){
  WX.kind=kind;WX.rain.visible=kind==='rain';WX.baseHemi=hemi.intensity;WX.baseSun=sun.intensity;
  if(kind==='rain'){hemi.intensity*=.62;sun.intensity*=.45;scene.fog.color.lerp(new THREE.Color(0x5a6a70),.6);scene.background.lerp(new THREE.Color(0x4a5560),.7);scene.fog.near*=.7;scene.fog.far*=.8;WX.baseHemi=hemi.intensity;WX.baseSun=sun.intensity;
    const p=WX.rp;for(let i=0;i<RAINN;i++){const x=rnd(-25,25),y=rnd(0,16),z=rnd(-18,18);p[i*6]=x;p[i*6+1]=y;p[i*6+2]=z;p[i*6+3]=x;p[i*6+4]=y-.6;p[i*6+5]=z}}
  if(kind==='sand'){scene.fog.color.set(0xc8a060);scene.background.set(0xc8a060);scene.fog.near=6;scene.fog.far=42;sun.intensity*=.7;WX.baseSun=sun.intensity}
  if(kind==='blizzard'){scene.fog.color.set(0xdde8f2);scene.background.set(0xdde8f2);scene.fog.near=8;scene.fog.far=46;sun.intensity*=.75;WX.baseSun=sun.intensity;if(particles)particles.storm=1}
  setAmbience(kind==='none'?(A&&A.biome==='winter'?'wind':'none'):kind);
}
function weatherLabel(){return {rain:'Дощ і гроза',sand:'Піщана буря',blizzard:'Хуртовина'}[WX.kind]||''}
function updateWeather(dt){
  if(WX.kind==='rain'&&P){const p=WX.rp,wx=WIND.x*WIND.str*3,wz=WIND.z*WIND.str*3,cx=P.x,cz=P.z;
    for(let i=0;i<RAINN;i++){let y=p[i*6+1]-dt*22;let x=p[i*6]+wx*dt,z=p[i*6+2]+wz*dt;
      if(y<gY(x,z)){if(Math.random()<.08)emit(x,gY(x,z)+.05,z,{col:0xc8d8f0,spd:1.2,vy:1.2,up:1,life:.2,size:.15,grav:9});y=rnd(10,16);x=cx+rnd(-25,25);z=cz+rnd(-18,18)}
      if(x-cx>26)x-=52;if(x-cx<-26)x+=52;if(z-cz>19)z-=38;if(z-cz<-19)z+=38;
      p[i*6]=x;p[i*6+1]=y;p[i*6+2]=z;p[i*6+3]=x-wx*.03;p[i*6+4]=y-.7;p[i*6+5]=z-wz*.03}
    WX.rain.geometry.attributes.position.needsUpdate=true;
    WX.thunderT-=dt;if(WX.thunderT<=0){WX.thunderT=rnd(7,16);WX.flash=.35;timers.push({t:rnd(.3,1.2),fn:()=>{noise(1.6,.5,90,.4);tone(48,1.4,'sawtooth',.12,.7)}})}
    if(WX.flash>0){WX.flash-=dt;hemi.intensity=WX.baseHemi*(1+(WX.flash>.2||WX.flash<.1?2.5:.3))}else hemi.intensity=WX.baseHemi}
  if(WX.kind==='sand'&&P){WX.acc=(WX.acc||0)+dt*(PREFS.quality==='low'?60:130);const _n=Math.min(12,Math.floor(WX.acc));WX.acc-=_n;for(let k=0;k<_n;k++)emit(P.x-WIND.x*14+rnd(-6,6),gY(P.x,P.z)+rnd(.2,4),P.z-WIND.z*14+rnd(-12,12),{col:0x5a4224,col2:0x4a3820,spd:.2,dx:WIND.x*14,dz:WIND.z*14,vy:.2,life:1.6,size:rnd(1,1.9),drag:1,wind:2})}
  if(WX.kind==='blizzard'&&P){const gust=1+Math.sin(performance.now()*.0007)*.28;WX.acc=(WX.acc||0)+dt*(PREFS.quality==='low'?90:200);const _n=Math.min(14,Math.floor(WX.acc));WX.acc-=_n;for(let k=0;k<_n;k++)emit(P.x-WIND.x*12+rnd(-7,7),gY(P.x,P.z)+rnd(.5,6),P.z-WIND.z*12+rnd(-12,12),{col:0xffffff,spd:.2,dx:WIND.x*15*gust,dz:WIND.z*15*gust,vy:-.65,life:1.5,size:rnd(.18,.42),drag:1,wind:3});if(Math.random()<dt*.8)emit(P.x-WIND.x*15+rnd(-10,10),gY(P.x,P.z)+rnd(1,5),P.z-WIND.z*15+rnd(-14,14),{col:0xeaf6ff,spd:.1,dx:WIND.x*22*gust,dz:WIND.z*22*gust,vy:-.2,life:.8,size:rnd(.5,.9),drag:1,wind:4})}
}
function rollWeather(biome,kind){
  if(kind==='corridor'||kind==='start')return 'none';
  if(biome==='forest')return Math.random()<.5?'rain':'none';
  if(biome==='desert')return Math.random()<.55?'sand':'none';
  if(biome==='winter')return Math.random()<.6?'blizzard':'none';
  if(biome==='lair')return 'blizzard';return 'none';
}
