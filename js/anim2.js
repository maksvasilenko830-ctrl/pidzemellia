/* =====================================================================
   ANIM 2 — the animation brain for every hero on the rig-2 skeleton
   ---------------------------------------------------------------------
   Layers, bottom to top:
     locomotion  stride-matched legs (no sliding), hips toward the travel
                 direction, chest toward the aim, bob, sway, breathing
     manner      each class stands, walks and holds its weapon its own way
     hold        stances that last: channels (beam, breath, barrage…) and
                 buffs (wall, frenzy, rage, flight…)
     skill       a keyframed move for every Z X C V of all 14 heroes:
                 anticipation → wind-up → release → recovery, with props
                 (the tank's shield grows and turns gold for the spin…)
     attack      the class's basic attack, alternating left / right
     hit         the snap back from a blow
   Everything is damped toward its target, so nothing ever teleports.
   ===================================================================== */
const R2STYLE={
  tank:{stride:1.02,runSpd:5.6,turn:13,crouch:.28,armSwing:.34,lean:.12,bob:.055,stance:.1},
  assassin:{stride:1.18,runSpd:6.4,turn:18,crouch:.5,armSwing:.5,lean:.22,bob:.035,stance:.13},
  archer:{stride:1.12,runSpd:6.2,turn:15,crouch:.18,armSwing:.42,lean:.13,bob:.045,stance:.08},
  mage:{stride:.95,runSpd:5.6,turn:11,crouch:.08,armSwing:.22,lean:.06,bob:.035,stance:.05},
  necro:{stride:.9,runSpd:5.4,turn:10,crouch:.16,armSwing:.16,lean:.14,bob:.028,stance:.06,hunch:.16},
  zeus:{stride:1.05,runSpd:6,turn:14,crouch:.12,armSwing:.38,lean:.1,bob:.045,stance:.09},
  earth:{stride:.98,runSpd:5.4,turn:11,crouch:.35,armSwing:.4,lean:.16,bob:.06,stance:.14},
  air:{stride:1.1,runSpd:6.4,turn:16,crouch:.05,armSwing:.3,lean:.08,bob:.05,stance:.05},
  matter:{stride:1.0,runSpd:5.8,turn:12,crouch:.1,armSwing:.22,lean:.08,bob:.035,stance:.07},
  sword2:{stride:1.1,runSpd:6,turn:14,crouch:.3,armSwing:.36,lean:.14,bob:.05,stance:.12},
  exile:{stride:1.12,runSpd:6.2,turn:15,crouch:.36,armSwing:.42,lean:.18,bob:.045,stance:.12},
  mech:{stride:1.0,runSpd:5.8,turn:12,crouch:.22,armSwing:.3,lean:.1,bob:.05,stance:.1},
  vamp:{stride:1.08,runSpd:6.2,turn:16,crouch:.1,armSwing:.3,lean:.06,bob:.035,stance:.06},
  wolf:{stride:1.15,runSpd:6.4,turn:16,crouch:.45,armSwing:.5,lean:.24,bob:.055,stance:.14,hunch:.12}};
/* how each class holds its arms when calm (L = the -x side, R = the +x side) */
const R2REST={
  tank:{aLx:-.12,aLz:.34,aLy:.5,eLx:-1.3,aRx:-.1,aRz:-.2,aRy:-.15,eRx:-.45,wRx:1.05,wRz:.1,sL:.45,sR:1},
  assassin:{aLx:-.35,aLz:.1,eLx:-1.25,wLx:.5,aRx:-.35,aRz:-.1,eRx:-1.25,wRx:.5,sL:.8,sR:.8},
  archer:{aLx:-.2,aLz:.12,eLx:-.5,wLx:.2,aRx:-.05,aRz:-.08,eRx:-.35,sL:.6,sR:1},
  mage:{aLx:-.08,aLz:.08,eLx:-.4,aRx:-.25,aRz:-.12,eRx:-.95,wRx:.3,sL:1,sR:.35},
  necro:{aLx:-.15,aLz:.12,eLx:-.7,wLx:.3,aRx:-.3,aRz:-.1,eRx:-1.0,wRx:.25,sL:.7,sR:.3},
  zeus:{aLx:-.1,aLz:.1,eLx:-.5,aRx:-.2,aRz:-.15,eRx:-.8,wRx:.2,sL:1,sR:.6},
  earth:{aLx:-.2,aLz:.25,eLx:-.9,aRx:-.2,aRz:-.25,eRx:-.9,sL:.8,sR:.8},
  air:{aLx:-.1,aLz:-.15,eLx:-.6,aRx:-.25,aRz:.05,eRx:-.9,wRx:.3,sL:.8,sR:.5},
  matter:{aLx:-.25,aLz:.15,eLx:-1.0,wLx:-.3,aRx:-.25,aRz:-.15,eRx:-1.0,wRx:-.3,sL:.4,sR:.4},
  sword2:{aLx:-.35,aLz:.35,eLx:-1.0,aRx:-.35,aRz:-.3,eRx:-.9,wRx:.6,sL:.4,sR:.5},
  exile:{aLx:-.3,aLz:.15,eLx:-1.1,wLx:.4,aRx:-.3,aRz:-.15,eRx:-1.1,wRx:.4,sL:.8,sR:.8},
  mech:{aLx:-.1,aLz:.1,eLx:-.5,aRx:-.55,aRz:-.1,eRx:-1.15,wRx:-.1,sL:1,sR:.25},
  vamp:{aLx:-.05,aLz:.08,eLx:-.3,aRx:-.25,aRz:-.1,eRx:-.9,wRx:.4,sL:.6,sR:.5},
  wolf:{aLx:-.4,aLz:-.25,eLx:-1.0,wLx:.3,aRx:-.4,aRz:.25,eRx:-1.0,wRx:.3,sL:.9,sR:.9},
  def:{aLx:-.1,aLz:.1,eLx:-.4,aRx:-.1,aRz:-.1,eRx:-.4,sL:1,sR:1}};
const R2KEYS=['bx','bz','by','hy','hx','hz','sy','sx','sz','cy','cx','cz','nx','ny','lLx','lLz','lKx','lFx','rLx','rLz','rKx','rFx','aLx','aLy','aLz','eLx','wLx','wLz','aRx','aRy','aRz','eRx','wRx','wRy','wRz'];
function r2Pose(){const p={};for(const k of R2KEYS)p[k]=0;return p}
function r2Keys(K,p){let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],f=clamp((p-a[0])/Math.max(1e-4,b[0]-a[0]),0,1),e=f*f*(3-2*f),o={};
  for(const k in b[1])o[k]=lerp(a[1][k]??0,b[1][k],e);for(const k in a[1])if(!(k in o))o[k]=a[1][k]*(1-e);return o}
const _M=(...a)=>Object.assign({},...a);
/* ---------- shared poses ---------- */
const PZ={
  armsUp:{aLx:-2.9,aLz:-.2,eLx:-.2,aRx:-2.9,aRz:.2,eRx:-.2,sx:-.14,nx:-.3},
  armsWide:{aLx:-1.1,aLz:-1.15,eLx:-.25,aRx:-1.1,aRz:1.15,eRx:-.25,sx:-.1,nx:-.15},
  push:{aLx:-1.5,aLz:.2,eLx:-.12,aRx:-1.5,aRz:-.2,eRx:-.12,wLx:-.5,wRx:-.5,sx:.2,nx:.05},
  slam:{aLx:-.5,aLz:.12,eLx:-.3,aRx:-.5,aRz:-.12,eRx:-.3,sx:.5,by:-.14,nx:.25,lLx:-.55,lKx:1.0,lFx:-.45,rLx:-.2,rKx:.7,rFx:-.5},
  pointR:{aRx:-1.55,aRz:-.04,eRx:-.05,wRx:0,sy:-.25,sx:.06},
  raiseR:{aRx:-2.95,aRz:.12,eRx:-.12,wRx:-.2,sx:-.1,nx:-.25},
  windR:{aRx:-2.5,aRz:.6,aRy:.4,eRx:-1.7,sy:.65,sx:-.12,aLx:-.6,aLz:-.2},
  throwR:{aRx:-.55,aRz:-.35,eRx:-.08,wRx:.3,sy:-.55,sx:.3,aLx:.2,aLz:-.3},
  crouch:{by:-.2,sx:.4,lLx:-.55,lKx:1.1,lFx:-.55,rLx:-.55,rKx:1.1,rFx:-.55},
  lev:{by:.42,lLx:-.25,lKx:.7,lFx:.4,rLx:.12,rKx:.45,rFx:.4},
  howl:{nx:-.8,sx:-.4,aLx:-.5,aLz:-.8,eLx:-.6,aRx:-.5,aRz:.8,eRx:-.6,by:-.05},
  kneel:{by:-.34,lLx:-1.35,lKx:1.5,lFx:-.15,rLx:.35,rKx:1.45,rFx:.55,sx:.3},
  spinOut:{aLx:-1.45,aLz:-1.3,eLx:-.05,aRx:-1.45,aRz:1.3,eRx:-.05,sx:-.06},
  lunge:{lLx:-.85,lKx:.6,lFx:.25,rLx:.55,rKx:.15,rFx:-.4,by:-.1,sx:.35}};
/* ---------- basic attacks ---------- */
const R2BASIC={
  tank:[[[0,{aRx:-.2,aRz:-.15,eRx:-.6,wRx:.4}],[.14,{aRx:-2.55,aRz:-.75,aRy:.3,eRx:-1.45,wRx:-.35,sy:.5,sx:-.08,cy:.2,aLx:-.55,aLz:.25,eLx:-1.2}],[.48,{aRx:-.35,aRz:.55,aRy:-.6,eRx:-.15,wRx:.35,sy:-.55,sx:.18,cy:-.25,hy:-.15,aLx:-.25,aLz:.3,eLx:-1.1}],[1,{aRx:-.1,aRz:.25,aRy:-.3,eRx:-.35,wRx:.45,sy:-.3,sx:.08,aLx:-.35,aLz:.25,eLx:-1.1}]],
        [[0,{aRx:-.2,aRz:.3,eRx:-.6,wRx:.4}],[.14,{aRx:-1.55,aRz:.95,aRy:-.9,eRx:-1.8,wRx:.2,wRz:-.4,sy:-.55,cy:-.2,aLx:-.4,aLz:.2,eLx:-1.15}],[.5,{aRx:-1.25,aRz:-.9,aRy:.65,eRx:-.15,wRx:.1,wRz:.3,sy:.6,sx:.12,cy:.25,hy:.12,aLx:-.3,aLz:.35,eLx:-1.05}],[1,{aRx:-.6,aRz:-.45,aRy:.3,eRx:-.4,wRx:.35,sy:.25,aLx:-.35,aLz:.25,eLx:-1.1}]]],
  sword2:[[[0,{}],[.16,{aRx:-2.7,aRz:.3,eRx:-1.3,aLx:-2.6,aLz:-.2,eLx:-1.4,sy:.55,sx:-.15,by:.02}],[.5,{aRx:-.3,aRz:-.45,eRx:-.15,aLx:-.35,aLz:.35,eLx:-.25,sy:-.6,sx:.4,by:-.1,hy:-.2}],[1,{aRx:-.4,aRz:-.3,eRx:-.5,aLx:-.4,aLz:.3,eLx:-.6,sy:-.3,sx:.2}]],
          [[0,{}],[.16,{aRx:-1.4,aRz:1.1,eRx:-1.6,aLx:-1.5,aLz:.9,eLx:-1.7,sy:-.7,sx:.05}],[.5,{aRx:-1.3,aRz:-.9,eRx:-.2,aLx:-1.2,aLz:-.7,eLx:-.3,sy:.75,sx:.2,hy:.2}],[1,{aRx:-.7,aRz:-.4,eRx:-.6,aLx:-.7,aLz:-.3,eLx:-.7,sy:.3}]]],
  assassin:[[[0,{}],[.16,{aRx:.35,aRz:-.2,eRx:-1.7,wRx:.6,sy:.4,sx:.1}],[.45,_M(PZ.lunge,{aRx:-1.55,aRz:.1,eRx:-.05,wRx:-.2,sy:-.45,sx:.4})],[1,{aRx:-.8,eRx:-.8,sy:-.15,sx:.2}]],
            [[0,{}],[.16,{aLx:.35,aLz:.2,eLx:-1.7,wLx:.6,sy:-.4,sx:.1}],[.45,_M(PZ.lunge,{aLx:-1.55,aLz:-.1,eLx:-.05,wLx:-.2,sy:.45,sx:.4,lLx:.55,lKx:.15,lFx:-.4,rLx:-.85,rKx:.6,rFx:.25})],[1,{aLx:-.8,eLx:-.8,sy:.15,sx:.2}]]],
  exile:[[[0,{}],[.16,{aRx:-2.2,aRz:.7,eRx:-1.2,sy:.5}],[.5,{aRx:-.4,aRz:-.6,eRx:-.1,sy:-.55,sx:.3}],[1,{aRx:-.6,aRz:-.3,eRx:-.6}]],
         [[0,{}],[.16,{aLx:-2.2,aLz:-.7,eLx:-1.2,sy:-.5}],[.5,{aLx:-.4,aLz:.6,eLx:-.1,sy:.55,sx:.3}],[1,{aLx:-.6,aLz:.3,eLx:-.6}]]],
  wolf:[[[0,{}],[.15,{aRx:-2.4,aRz:.8,eRx:-1.0,wRx:-.4,sy:.55,sx:-.05}],[.45,_M(PZ.lunge,{aRx:-.3,aRz:-.7,eRx:-.2,wRx:.4,sy:-.6,sx:.45})],[1,{aRx:-.6,aRz:-.2,eRx:-.8}]],
        [[0,{}],[.15,{aLx:-2.4,aLz:-.8,eLx:-1.0,wLx:-.4,sy:-.55,sx:-.05}],[.45,_M(PZ.lunge,{aLx:-.3,aLz:.7,eLx:-.2,wLx:.4,sy:.6,sx:.45,lLx:.55,lKx:.15,lFx:-.4,rLx:-.85,rKx:.6,rFx:.25})],[1,{aLx:-.6,aLz:.2,eLx:-.8}]]],
  earth:[[[0,{}],[.2,{aRx:.3,aRz:-.3,eRx:-1.9,sy:.5,sx:-.05}],[.45,_M(PZ.lunge,{aRx:-1.55,aRz:.05,eRx:-.1,sy:-.5,sx:.35})],[1,{aRx:-.6,eRx:-1}]],
         [[0,{}],[.2,{aLx:.3,aLz:.3,eLx:-1.9,sy:-.5,sx:-.05}],[.45,_M(PZ.lunge,{aLx:-1.55,aLz:-.05,eLx:-.1,sy:.5,sx:.35,lLx:.55,lKx:.15,lFx:-.4,rLx:-.85,rKx:.6,rFx:.25})],[1,{aLx:-.6,eLx:-1}]]],
  /* casters: the weapon hand goes up, gathers, thrusts toward the aim */
  cast:[[[0,{}],[.22,{aRx:-2.2,aRz:.2,eRx:-1.1,wRx:-.3,sx:-.1,sy:.25}],[.5,{aRx:-1.55,aRz:-.05,eRx:-.08,wRx:-.1,sx:.18,sy:-.2}],[1,{aRx:-.9,eRx:-.6,sx:.06}]],
        [[0,{}],[.22,{aLx:-2.1,aLz:-.2,eLx:-1.0,sx:-.1,sy:-.25}],[.5,{aLx:-1.55,aLz:.05,eLx:-.08,sx:.18,sy:.2}],[1,{aLx:-.9,eLx:-.6,sx:.06}]]],
  mech:[[[0,{aRx:-1.5,eRx:-.15,wRx:0,sy:-.15}],[.12,{aRx:-1.35,eRx:-.35,wRx:-.25,sx:-.08,sy:-.1}],[.5,{aRx:-1.5,eRx:-.12,wRx:0,sy:-.15}],[1,{aRx:-1.2,eRx:-.5}]]]};
R2BASIC.vamp=R2BASIC.assassin;R2BASIC.mage=R2BASIC.cast;R2BASIC.necro=R2BASIC.cast;R2BASIC.zeus=R2BASIC.cast;R2BASIC.air=R2BASIC.cast;R2BASIC.matter=R2BASIC.cast;
/* ---------- skills: [Z, X, C, V] for every class ---------- */
/* Skill moves. The game fires instant skills on the very frame of the key press, so their release pose
   comes on the first frames (k≈.13) with the wind-up as the starting pose and a long follow-through after.
   Delayed skills keep their build-up: Zeus's sky strike lands at .3 s, the falling mountain at .9 s,
   the earthquake pounds at 0 / .45 / .9 s. Channels and buffs hand over to the lasting stances below. */
const R2SK={
  tank:[{d:1.35},{d:.35,k:[[0,{}],[.15,{}],[1,{}]]},
    {d:.6,k:[[0,_M(PZ.crouch,{aLx:-.7,aLy:.3})],[.18,_M(PZ.crouch,{aLx:-1.3,aLy:.55,aLz:-.05,eLx:-1.0})],[.7,_M(PZ.crouch,{aLx:-1.3,aLy:.55,aLz:-.05,eLx:-1.0})],[1,{}]]},{d:.9}],
  assassin:[
    {d:.55,k:[[0,_M(PZ.windR,{aRx:-2.7})],[.13,PZ.throwR],[.45,_M(PZ.throwR,{sx:.25})],[1,{}]]},
    {d:.4,k:[[0,_M(PZ.crouch,{aLx:.6,aRx:.6,eLx:-.4,eRx:-.4})],[.7,_M(PZ.crouch,{aLx:.8,aRx:.8,sx:.6})],[1,{}]]},
    {d:.7,k:[[0,{}],[.2,{aLx:-1.2,aLz:-.6,eLx:-1.6,aRx:-1.2,aRz:.6,eRx:-1.6,sx:-.25,nx:-.35,by:-.05}],[.75,{aLx:-1.2,aLz:-.6,eLx:-1.6,aRx:-1.2,aRz:.6,eRx:-1.6,sx:-.25,nx:-.35,by:-.05}],[1,{}]]},
    {d:1.0,k:[[0,_M(PZ.crouch,PZ.spinOut)],[.2,_M(PZ.spinOut,{by:.08})],[1,PZ.spinOut]]}],
  archer:[
    {d:.55,k:[[0,{aLx:-1.45,aLz:-.5,eLx:-.05,aRx:-1.35,aRz:.5,eRx:-1.9,sy:-.6,sx:-.08}],[.13,{aLx:-1.45,aLz:-.6,eLx:-.05,aRx:-.9,aRz:.9,eRx:-.4,sy:-.65}],[.5,{aLx:-1.3,aLz:-.5,eLx:-.1,aRx:-.7,aRz:1.0,eRx:-.3,sy:-.55}],[1,{}]]},
    {d:.65,k:[[0,{aLx:-1.5,aLz:-.15,eLx:-.02,aRx:-1.3,aRz:.3,eRx:-2.1,sy:-.75,sx:-.2,lLx:-.5,lKx:.5,rLx:.4,rKx:.1,by:-.06}],[.13,{aLx:-1.5,eLx:-.02,aRx:-.5,aRz:1.1,eRx:-.3,sy:-.6,sx:-.3,lLx:-.5,lKx:.5,rLx:.4,rKx:.1,by:-.06}],[.5,{aLx:-1.2,eLx:-.1,aRx:-.4,aRz:1.0,eRx:-.3,sy:-.5,sx:-.2}],[1,{}]]},
    {d:.6,k:[[0,{}],[.25,{aLx:-.8,aLz:-1.0,eLx:-.3,aRx:-.8,aRz:1.0,eRx:-.3,sx:-.2,by:.12}],[1,{}]]},
    {d:.4,k:[[0,{}],[.5,{aLx:-1.5,eLx:-.02,aRx:-1.35,eRx:-1.9,sy:-.6}],[1,{}]]}],
  mage:[
    {d:.6,k:[[0,_M(PZ.raiseR,{aLx:-1.0,aLz:-.5,eLx:-.6})],[.15,{aRx:-1.2,aRz:-.1,eRx:-.05,sx:.3,sy:-.3,aLx:-.4,aLz:-.2}],[.55,{aRx:-1.0,aRz:-.05,eRx:-.2,sx:.2,sy:-.2}],[1,{}]]},
    {d:.25,k:[[0,{}],[1,{aRx:-1.55,eRx:-.05,aLx:-1.4,aLz:.3,eLx:-.4,sx:.1}]]},
    {d:.25,k:[[0,{}],[1,{aLx:-1.6,aLz:.05,eLx:-.05,wLx:-.6,aRx:-.3,eRx:-.8,sx:.22,sy:.35}]]},
    {d:1.0,k:[[0,_M(PZ.crouch,{aRx:-.6,eRx:-.8})],[.25,_M(PZ.lev,PZ.armsUp)],[1,PZ.lev]]}],
  necro:[
    {d:.9,k:[[0,_M(PZ.raiseR,{aLx:-1.2,aLz:-.6,eLx:-.6})],[.16,_M(PZ.slam,{aRx:-.9,eRx:-.1})],[.6,_M(PZ.slam,{aRx:-.9,eRx:-.1})],[1,{}]]},
    {d:.6,k:[[0,{aRx:-1.9,eRx:-.7}],[.15,{aRx:-1.3,aRz:.05,eRx:-.1,wRx:.7,sx:.15}],[.6,{aRx:-1.3,aRz:.05,eRx:-.1,wRx:.7,sx:.15}],[1,{}]]},
    {d:.8,k:[[0,{}],[.18,_M(PZ.armsWide,{nx:-.35,by:.05})],[.75,_M(PZ.armsWide,{nx:-.35,by:.05})],[1,{}]]},
    {d:1.4,k:[[0,_M(PZ.crouch,{aLx:-.6,aRx:-.6})],[.18,_M(PZ.lev,PZ.armsUp,{by:.6})],[.7,_M(PZ.lev,PZ.armsWide)],[1,{}]]}],
  zeus:[
    {d:.55,k:[[0,{aRx:-.4,aRz:.6,eRx:-1.6,sy:.5}],[.12,_M(PZ.pointR,{aLx:-.3,aLz:-.4})],[.6,_M(PZ.pointR,{aLx:-.3,aLz:-.4})],[1,{}]]},
    {d:.6,k:[[0,{}],[.28,_M(PZ.raiseR,{aLx:-.5,aLz:-.6})],[.5,_M(PZ.slam,{aRx:-.8})],[.75,_M(PZ.slam,{aRx:-.8})],[1,{}]]},
    {d:.35,k:[[0,_M(PZ.crouch,{aLx:.5,aRx:.5})],[.6,_M(PZ.crouch,{sx:.6,aLx:.9,aRx:.9})],[1,{}]]},
    {d:1.2,k:[[0,_M(PZ.crouch,{aLx:-.5,aRx:-.5})],[.15,_M(PZ.lev,PZ.armsUp,{by:.5})],[.8,_M(PZ.lev,PZ.armsWide,{by:.5})],[1,{}]]}],
  earth:[
    {d:.7,k:[[0,_M(PZ.armsUp,{by:.15,lLx:-.6,lKx:.9})],[.14,PZ.slam],[.55,PZ.slam],[1,{}]]},
    {d:.7,k:[[0,{aLx:.4,aRx:.4,eLx:-1.3,eRx:-1.3,by:-.15,sx:.4}],[.18,_M(PZ.armsUp,{by:.05})],[.6,_M(PZ.armsUp,{by:.05})],[1,{}]]},
    {d:1.3,k:[[0,_M(PZ.armsUp,{by:.2})],[.05,PZ.slam],[.2,_M(PZ.armsUp,{by:.25})],[.35,PZ.slam],[.53,_M(PZ.armsUp,{by:.25})],[.69,PZ.slam],[.85,PZ.slam],[1,{}]]},
    {d:1.25,k:[[0,{}],[.14,_M(PZ.armsUp,{nx:-.5})],[.62,_M(PZ.armsUp,{nx:-.5,by:.06})],[.72,_M(PZ.slam,{aLx:-1.6,aRx:-1.6,eLx:-.1,eRx:-.1})],[.88,_M(PZ.slam,{aLx:-1.6,aRx:-1.6,eLx:-.1,eRx:-.1})],[1,{}]]}],
  air:[
    {d:.5,k:[[0,{aRx:-1.6,aRz:1.2,eRx:-.6,sy:.8}],[.14,{aRx:-1.5,aRz:-1.1,eRx:-.1,sy:-.7,sx:.15}],[.5,{aRx:-1.3,aRz:-1.0,eRx:-.2,sy:-.6,sx:.1}],[1,{}]]},
    {d:.5,k:[[0,{aLx:.3,aRx:.3,eLx:-1.6,eRx:-1.6,sx:-.15}],[.14,PZ.push],[.55,PZ.push],[1,{}]]},
    {d:.8,k:[[0,PZ.armsWide],[.18,_M(PZ.pointR,{by:.05})],[.7,_M(PZ.pointR,{by:.05})],[1,{}]]},
    {d:.9,k:[[0,{}],[.4,_M(PZ.lev,PZ.armsWide,{by:.55})],[1,_M(PZ.lev,PZ.armsWide,{by:.5})]]}],
  matter:[
    {d:.5,k:[[0,{aRx:-1.4,aRz:1.1,eRx:-.5,sy:.7}],[.14,{aRx:-1.4,aRz:-.9,eRx:-.1,sy:-.6,sx:.12}],[.5,{aRx:-1.2,aRz:-.8,eRx:-.2,sy:-.5,sx:.1}],[1,{}]]},
    {d:.7,k:[[0,_M(PZ.raiseR,{wRx:-.8})],[.15,{aRx:-2.0,eRx:-1.2,wRx:.9,sx:.1}],[.7,{aRx:-2.0,eRx:-1.2,wRx:.9,sx:.1}],[1,{}]]},
    {d:.6,k:[[0,{}],[.15,_M(PZ.pointR,{aLx:-.8,aLz:-.3,eLx:-.6})],[.7,_M(PZ.pointR,{aLx:-.8,aLz:-.3,eLx:-.6})],[1,{}]]},
    {d:1.0,k:[[0,{aLx:-1.4,aLz:.75,eLx:-1.0,aRx:-1.4,aRz:-.75,eRx:-1.0,sx:-.1,by:.08}],[.15,PZ.push],[.75,PZ.push],[1,{}]]}],
  sword2:[{d:1.6},{d:.8},
    {d:.8,k:[[0,_M(PZ.crouch,{aLx:.3,aRx:.3})],[.18,{aLx:-.3,aLz:-.9,eLx:-.6,aRx:-2.9,aRz:.2,eRx:-.15,sx:-.35,nx:-.55}],[.75,{aLx:-.3,aLz:-.9,eLx:-.6,aRx:-2.9,aRz:.2,eRx:-.15,sx:-.35,nx:-.55}],[1,{}]]},
    {d:1.3}],
  exile:[
    {d:1.0,k:[[0,_M(PZ.crouch,PZ.spinOut)],[.2,PZ.spinOut],[.8,PZ.spinOut],[1,{}]]},
    {d:.55,k:[[0,PZ.windR],[.13,PZ.throwR],[.45,{aRx:-.8,aRz:.4,eRx:-1.6,sx:-.15}],[1,{}]]},
    {d:.7,k:[[0,_M(PZ.armsUp,{by:.15})],[.15,_M(PZ.slam,{aLx:-.9,aRx:-.9})],[.6,_M(PZ.slam,{aLx:-.9,aRx:-.9})],[1,{}]]},
    {d:1.0,k:[[0,{}],[.2,PZ.howl],[.7,_M(PZ.armsWide,{sx:.1,by:-.06})],[1,{}]]}],
  mech:[
    {d:.9,k:[[0,{}],[.2,_M(PZ.kneel,{aRx:-1.0,eRx:-.3,wRx:.4})],[.75,PZ.kneel],[1,{}]]},
    {d:.5,k:[[0,{aLx:.5,aLz:-.1,eLx:-.4,sy:-.3}],[.14,{aLx:-1.3,aLz:.1,eLx:-.1,sy:.3,sx:.15}],[.5,{aLx:-1.1,aLz:.1,eLx:-.2,sy:.2,sx:.1}],[1,{}]]},
    {d:.7,k:[[0,{}],[.15,{aLx:-2.9,aLz:-.15,eLx:-.1,sx:-.15,nx:-.4}],[.75,{aLx:-2.9,aLz:-.15,eLx:-.1,sx:-.15,nx:-.4}],[1,{}]]},
    {d:1.0,k:[[0,{}],[.2,{aLx:-2.9,aLz:-.2,eLx:-.1,nx:-.45,sx:-.15}],[.6,_M(PZ.pointR,{aLx:-1.3,aLz:-.5})],[1,{}]]}],
  vamp:[
    {d:.6,k:[[0,PZ.windR],[.13,PZ.throwR],[.5,_M(PZ.throwR,{sx:.2})],[1,{}]]},
    {d:.5,k:[[0,_M(PZ.crouch,PZ.armsWide)],[1,_M(PZ.armsWide,{by:.2})]]},
    {d:.4,k:[[0,{}],[1,_M(PZ.push,{wLx:.4,wRx:.4,sx:.12})]]},
    {d:1.0,k:[[0,_M(PZ.crouch,{aLx:.4,aRx:.4})],[.25,_M(PZ.lev,PZ.armsWide,{by:.35})],[.8,_M(PZ.lev,PZ.armsWide,{by:.35})],[1,{}]]}],
  wolf:[
    {d:.75,k:[[0,{aRx:-2.4,aRz:.8,eRx:-1.0,sy:.5}],[.1,_M(PZ.lunge,{aRx:-.3,aRz:-.7,sy:-.5})],[.25,{aLx:-2.4,aLz:-.8,eLx:-1.0,sy:-.5}],[.38,_M(PZ.lunge,{aLx:-.3,aLz:.7,sy:.5})],[.55,_M(PZ.armsUp,{sx:-.2})],[.7,_M(PZ.slam,{aLx:-1.0,aRx:-1.0})],[1,{}]]},
    {d:.6},
    {d:1.1,k:[[0,{}],[.15,PZ.howl],[.85,PZ.howl],[1,{}]]},
    {d:.8,k:[[0,{}],[.5,_M(PZ.howl,{by:-.1})],[1,{}]]}]};
/* ---------- stances that last ---------- */
const R2HOLD={
  'ch:beam':{aRx:-1.55,aRz:-.02,eRx:-.05,wRx:0,aLx:-1.45,aLz:.35,eLx:-.35,sx:.12,sy:-.15,lLx:-.35,lKx:.35,rLx:.25,rKx:.1},
  'ch:breath':{aLx:-1.6,aLz:.05,eLx:-.05,wLx:-.6,aRx:-.3,aRz:-.2,eRx:-.8,sx:.25,sy:.35,nx:.1,lLx:-.4,lKx:.4,rLx:.3,rKx:.1},
  'ch:barrage':{aLx:-1.5,aLz:-.1,eLx:-.02,sy:-.6,sx:-.05},
  'ch:spin2':_M(PZ.spinOut,{aLx:-1.3,aLz:-.2,eLx:-.4,aRx:-1.3,aRz:1.2,eRx:-.1,sx:-.1}),
  'ch:leap2':{aLx:-2.8,aLz:-.2,eLx:-.4,aRx:-2.8,aRz:.2,eRx:-.4,sx:-.2,lLx:-.9,lKx:1.4,rLx:-.4,rKx:1.2},
  'ch:giant':{aLx:-2.95,aLz:-.1,eLx:-.25,aRx:-2.95,aRz:.1,eRx:-.25,sx:-.3,nx:-.4,lLx:-.3,lKx:.4,rLx:.3,rKx:.2},
  'ch:pounce':{aLx:-2.2,aLz:-.6,eLx:-.6,aRx:-2.2,aRz:.6,eRx:-.6,sx:.5,lLx:-1.1,lKx:1.5,rLx:.5,rKx:.6},
  'ch:eye':_M(PZ.lev,PZ.armsWide,{by:.45}),
  'ch:storm':_M(PZ.crouch,PZ.spinOut,{by:.04}),
  'ch:drain':_M(PZ.push,{wLx:.5,wRx:.5,sx:.1}),
  'buff:frenzy':{by:-.12,sx:.32,aLx:-.9,aLz:-.1,eLx:-1.5,wLx:.9,aRx:-.9,aRz:.1,eRx:-1.5,wRx:.9,lLx:-.35,lKx:.7,lFx:-.35,rLx:-.35,rKx:.7,rFx:-.35},
  'buff:asc':_M(PZ.lev,{aLx:-.9,aLz:-.9,eLx:-.3,aRx:-1.8,aRz:.4,eRx:-.3,by:.2}),
  'buff:cry':{sx:-.12,nx:-.15,aLz:-.2,aRz:.2},
  'buff:rage':{by:-.1,sx:.3,aLx:-.6,aLz:-.5,eLx:-1.0,aRx:-.6,aRz:.5,eRx:-1.0},
  'buff:night':_M(PZ.lev,{by:.25,aLx:-.4,aLz:-.7,aRx:-.4,aRz:.7}),
  'buff:evade':{by:-.05,sx:.1},
  'tank:wall':_M(PZ.crouch,{by:-.12,aLx:-1.25,aLz:-.05,aLy:.55,eLx:-1.0,aRx:-2.2,aRz:-.45,eRx:-1.45,wRx:-.2,sx:.2,sy:.3,nx:-.08}),
  'tank:spin':{aLx:-1.3,aLz:.32,aLy:.2,eLx:-.4,aRx:-1.3,aRz:-.32,aRy:-.2,eRx:-.4,wRx:1.55,sx:-.08,cx:-.05,lLz:-.22,rLz:.22,by:-.06},
  'tank:dash':{aLx:-1.3,aLz:.25,aLy:.4,eLx:-1.1,aRx:.5,aRz:-.25,eRx:-.9,sx:.45,cx:.12,nx:-.3,sy:.25},
  'tank:slamUp':{aLx:-2.9,aLz:-.2,eLx:-.35,aRx:-2.9,aRz:.2,eRx:-.35,sx:-.25,nx:-.2},
  'tank:slamDown':{aLx:-1.05,aLz:-.2,eLx:-.2,aRx:-1.05,aRz:.2,eRx:-.2,sx:.55,nx:.15}};
function r2Hold(cls,ow){if(!ow)return null;const c=ow.ch,b=ow.buff||{};
  if(cls==='tank'){if(ow.spin>0)return R2HOLD['tank:spin'];if(ow.dash&&ow.dash.roll)return R2HOLD['tank:dash'];
    if(c&&c.type==='slam'){const t=c.t||0;return t<.6?r2Keys([[0,{}],[.4,R2HOLD['tank:slamUp']],[1,R2HOLD['tank:slamUp']]],clamp(t/.6,0,1)):R2HOLD['tank:slamDown']}
    if(b.wall>0)return R2HOLD['tank:wall']}
  if(c&&R2HOLD['ch:'+c.type])return R2HOLD['ch:'+c.type];
  for(const k of ['frenzy','asc','rage','night','cry','evade'])if(b[k]>0)return R2HOLD['buff:'+k];
  if(ow.dash&&!ow.dash.roll)return _M(PZ.crouch,{aLx:.6,aRx:.6,sx:.55});
  return null}
function r2Owner(mesh){if(typeof P!=='undefined'&&P&&P.mesh===mesh)return P;return mesh.userData.ownerRef||null}
const R2T={m:new THREE.Matrix4(),v:new THREE.Vector3(),q:new THREE.Quaternion(),s:new THREE.Vector3(),v2:new THREE.Vector3(),tc:new THREE.Color(),te:new THREE.Color()};

function anim2(mesh,o,dt){
  const u=mesh.userData;dt=Math.min(Math.max(dt,0),.05);const D=u.dims,cls=u.cls||'def';
  const s2=u.s2||(u.s2={t:Math.random()*10,yaw:mesh.rotation.y,pyaw:mesh.rotation.y,ph:0,px:mesh.position.x,pz:mesh.position.z,vx:0,vz:0,spd:0,acc:0,mv:0,hyaw:0,turn:0,dir:1,J:r2Pose(),
    wa:0,wk:0,wh:0,strikeLast:0,combo:0,step:0,cape:{b:0,bv:0,s:0,sv:0},tab:0,tabv:0,sk:null});
  s2.t+=dt;const t=s2.t,ow=r2Owner(mesh),Y=R2STYLE[cls]||R2STYLE.tank,RS=R2REST[cls]||R2REST.def;
  /* --- motion, measured from the root --- */
  const px=mesh.position.x,pz=mesh.position.z,inv=1/Math.max(dt,1e-3);let vx=(px-s2.px)*inv,vz=(pz-s2.pz)*inv;const dist=Math.hypot(px-s2.px,pz-s2.pz);s2.px=px;s2.pz=pz;
  if(vx*vx+vz*vz>1200){vx=vz=0}
  s2.vx=_damp(s2.vx,vx,12,dt);s2.vz=_damp(s2.vz,vz,12,dt);const sp=Math.hypot(s2.vx,s2.vz),ps=s2.spd;s2.spd=sp;s2.acc=_damp(s2.acc,(sp-ps)*inv,6,dt);
  /* --- visible facing turns smoothly toward the aim (spins and charges stay instant) --- */
  const aim=mesh.rotation.y,ch=ow&&ow.ch,spin=ow&&ow.spin>0,dash=ow&&ow.dash;
  if(spin||(ch&&/ram|slam|spin2|pounce|leap2/.test(ch.type))||s2.first==null){s2.yaw=aim;s2.first=1}else s2.yaw+=angD(aim,s2.yaw)*(1-Math.exp(-Y.turn*dt));
  const tr=angD(s2.yaw,s2.pyaw)*inv;s2.pyaw=s2.yaw;s2.turn=_damp(s2.turn,clamp(tr,-10,10),8,dt);
  /* --- locomotion: legs follow the movement, the phase follows the distance --- */
  const mv=(o.moving&&sp>.35)||dash?1:0;s2.mv=_damp(s2.mv,mv,9,dt);const k=s2.mv,idle=1-k,run=clamp(sp/Y.runSpd,0,1.4);
  let ma=sp>.3?angD(Math.atan2(s2.vx,s2.vz),s2.yaw):0,dir=1;if(Math.abs(ma)>1.95){ma=angD(ma,Math.PI);dir=-1}
  s2.dir=_damp(s2.dir,dir,8,dt);s2.hyaw=_damp(s2.hyaw,clamp(ma,-1.2,1.2)*k,9,dt);
  const stride=Y.stride*(1+.3*Math.min(1,run));s2.ph+=dist/stride*Math.PI*(dir<0?-1:1);
  const ph=s2.ph,A=Math.asin(clamp(stride*.5/D.legLen,0,.9))*k;const T=r2Pose();
  const crouch=Y.crouch*(idle*.6+.4);
  const legP=(sd)=>{const p=sd<0?ph:ph+Math.PI,sn=Math.sin(p),cs=Math.cos(p),sw=Math.max(0,cs);
    const th=-A*sn-crouch*.3;const kn=(sw*(1.05+.45*Math.min(1,run))+Math.max(0,sn)*Math.max(0,-cs)*.22)*k+crouch*.62+.05;
    const ft=-(th+kn)-(Math.max(0,-sn)*.28*k)+Math.max(0,sn)*.12*k;return [th,kn,ft]};
  [T.lLx,T.lKx,T.lFx]=legP(-1);[T.rLx,T.rKx,T.rFx]=legP(1);T.lLz=-Y.stance*idle;T.rLz=Y.stance*idle;
  const sn=Math.sin(ph),c2=Math.cos(2*ph),rk=Math.min(1,run);T.hy=s2.hyaw+sn*(.13+.05*rk)*k;T.hz=sn*.07*k+Math.sin(t*.55)*.02*idle;
  const breath=Math.sin(t*1.9),breath2=Math.sin(t*.95);
  T.by=Y.bob*1.3*c2*k*(1+.4*Math.min(1,run))-.92*(1-Math.cos(crouch*.3))+breath2*.006*idle;
  T.sy=-s2.hyaw*.82-sn*(.2+.06*rk)*k;T.sx=(Y.lean+.1*Math.min(1,run))*k+clamp(s2.acc*.01,-.06,.08)+.03*idle+(Y.hunch||0);T.sz=-T.hz*.6;
  T.cy=-sn*.06*k;T.cx=breath*.012*idle;
  T.nx=-T.sx*.6+Math.sin(t*1.3)*.02*idle+(Y.hunch||0)*.3+c2*.03*k;T.ny=-(T.sy+T.cy)*.4+Math.sin(t*.45)*.12*idle;
  /* arms: the class's rest grip plus a swing opposite to the legs */
  const asw=Math.max(Y.armSwing,.3)*(1+.5*Math.min(1,run))*k;
  T.aLx=RS.aLx+sn*asw*(RS.sL??1);T.aLy=RS.aLy||0;T.aLz=RS.aLz;T.eLx=RS.eLx-Math.max(0,-sn)*.28*k;T.wLx=RS.wLx||0;T.wLz=RS.wLz||0;
  T.aRx=RS.aRx-sn*asw*(RS.sR??1);T.aRy=RS.aRy||0;T.aRz=RS.aRz-.03*breath*idle;T.eRx=RS.eRx-Math.max(0,sn)*.3*k-.04*breath*idle;T.wRx=RS.wRx||0;T.wRz=RS.wRz||0;
  /* --- layers --- */
  const strike=clamp(o.strike||0,0,1),hit=clamp(o.hit||0,0,1),vic=clamp(o.victory||0,0,1);let rate=22;
  /* hold: channels and buffs */
  const hold=r2Hold(cls,ow);s2.wh=_damp(s2.wh,hold?1:0,hold?16:6,dt);if(hold)s2.hold=hold;
  if(s2.hold&&s2.wh>.01)for(const key in s2.hold)if(key in T)T[key]=lerp(T[key],s2.hold[key],s2.wh);
  /* skill choreography */
  const sk=s2.sk;let skp=-1,skDef=null;
  if(sk){sk.t+=dt;skDef=(R2SK[cls]||[])[sk.i];const d=skDef&&skDef.d||.6;skp=sk.t/d;if(skp>=1){s2.sk=null}}
  const skOn=skDef&&skDef.k&&skp>=0&&skp<1;s2.wk=_damp(s2.wk,skOn?1:0,skOn?24:7,dt);
  if(skOn)s2.skPose=r2Keys(skDef.k,skp);
  if(s2.skPose&&s2.wk>.01){for(const key in s2.skPose)if(key in T)T[key]=lerp(T[key],s2.skPose[key],s2.wk);rate=Math.max(rate,26)}
  /* basic attack */
  let atk=null;
  if(strike>0){if(s2.strikeLast<=0||strike>s2.strikeLast+.2)s2.combo++;const p=1-strike;
    if(cls==='archer')atk=r2Bow(u,s2,p,ow);
    else{const B=R2BASIC[cls]||R2BASIC.cast;atk=r2Keys(B[s2.combo%B.length],p)}
    rate=36}
  else if(cls==='archer'&&ow&&ow===P&&typeof mouseDown!=='undefined'&&mouseDown&&ow.atkCd>0)atk=r2Bow(u,s2,1,ow);
  s2.strikeLast=strike;s2.wa=_damp(s2.wa,atk?1:0,atk?40:7,dt);if(atk)s2.atk=atk;
  if(s2.atk&&s2.wa>.01)for(const key in s2.atk)if(key in T)T[key]=lerp(T[key],s2.atk[key],s2.wa);
  if(vic>0){const V=_M(PZ.raiseR,{aLx:-.6,eLx:-1.2,sx:-.12,nx:-.25});for(const key in V)T[key]=lerp(T[key],V[key],vic)}
  if(hit>0){T.sx-=.4*hit;T.nx-=.35*hit;T.aLz-=.3*hit;T.aRz+=.3*hit;T.eLx-=.4*hit;T.eRx-=.3*hit;T.by-=.05*hit;rate=30}
  /* --- damped application --- */
  const J=s2.J;
  for(const key of R2KEYS){const r=key[0]==='l'||key[0]==='r'?28:key==='by'?16:rate;J[key]=_damp(J[key],T[key],r,dt)}
  const bank=clamp(-s2.turn*sp*.01,-.18,.18);J.bz=_damp(J.bz,bank,8,dt);J.bx=_damp(J.bx,(hit>0?-.18*hit:0),14,dt);
  s2.aim=aim;r2Apply(mesh,u,s2);
  /* --- cloth, props, attachments, footsteps --- */
  const cp=s2.cape,tb=clamp(sp*.11,0,.95)+clamp(s2.acc*.03,-.25,.35)+(spin?.9:0)+(J.by>.2?.3:0),ts=clamp(-s2.turn*.15,-.6,.6);
  cp.bv+=((tb-cp.b)*48-cp.bv*8)*dt;cp.b+=cp.bv*dt;cp.sv+=((ts-cp.s)*38-cp.sv*7)*dt;cp.s+=cp.sv*dt;
  if(u.cape&&!u.converted){u.cape.rotation.x=.08+cp.b*.55+Math.sin(t*2.1)*.03+Math.abs(Math.sin(ph))*.05*k;u.cape.rotation.z=cp.s*.25}
  else if(u.cape&&u.cape.rotation){if(u.cape.userData.r0==null)u.cape.userData.r0=u.cape.rotation.x;u.cape.rotation.x=u.cape.userData.r0+cp.b*.45+Math.sin(t*2.1)*.025;u.cape.rotation.z=cp.s*.2}
  if(u.cloak&&u.cloak.rotation){if(u.cloak.userData.r0==null)u.cloak.userData.r0=u.cloak.rotation.x;u.cloak.rotation.x=u.cloak.userData.r0+cp.b*.5+Math.sin(t*1.7)*.03}
  r2ClothStep(mesh,u,s2,t,dt);
  const legSw=(J.lLx-J.rLx)*.5;s2.tabv+=((-Math.min(J.lLx,J.rLx)*.7-cp.b*.2-s2.tab)*60-s2.tabv*9)*dt;s2.tab+=s2.tabv*dt;
  if(u.tabard)u.tabard.rotation.set(-Math.max(0,s2.tab)+.05,0,legSw*.15);if(u.tabardB)u.tabardB.rotation.set(-(Math.max(0,cp.b*.5+Math.max(J.lLx,J.rLx)*.4)),Math.PI,0);
  if(u.scarf&&u.scarf.rotation){if(u.scarf.userData.r0==null)u.scarf.userData.r0=u.scarf.rotation.clone();const r0=u.scarf.userData.r0;u.scarf.rotation.set(r0.x-cp.b*.6-Math.abs(Math.sin(ph))*.08*k,r0.y,r0.z+cp.s*.3+Math.sin(t*2.4)*.04)}
  const fx=R2FX[cls];if(fx)try{fx(mesh,u,ow,s2,dt,skp,skDef)}catch(e){}
  r2Follow(mesh,u,ow);
  if(k>.4){const stp=Math.floor((ph+.25)/Math.PI);if(stp!==s2.step){s2.step=stp;if(typeof onFootstep==='function')onFootstep(mesh,u,run);
    if(ow===P&&R2FP){const f=(stp&1)?(u.footR||u.kneeR):(u.footL||u.kneeL);if(f){f.getWorldPosition(R2T.v);R2FP(R2T.v.x,R2T.v.z,s2.yaw+s2.hyaw,(stp&1)?1:-1,run)}}}}
}
/* write the damped joint values onto the bones (also used after the frame's game code, so nothing overrides the pose) */
function r2Apply(mesh,u,s2){const J=s2.J,t=s2.t,idle=1-s2.mv,br=Math.sin(t*1.9);
  u.body.rotation.set(J.bx,angD(s2.yaw,s2.aim==null?mesh.rotation.y:s2.aim),J.bz);u.body.position.y=J.by;
  u.hips.rotation.set(J.hx,J.hy,J.hz);u.spine.rotation.set(J.sx,J.sy,J.sz);u.chest.rotation.set(J.cx,J.cy,J.cz);
  u.chest.scale.set(1+br*.008*idle,1+br*.012*idle,1+br*.01*idle);
  if(u.neck)u.neck.rotation.set(J.nx*.5,J.ny*.5,0);u.head.rotation.set(J.nx*.5,J.ny*.5,Math.sin(t*.7)*.02*idle);
  u.legL.rotation.set(J.lLx,0,J.lLz);u.legR.rotation.set(J.rLx,0,J.rLz);if(u.kneeL){u.kneeL.rotation.x=Math.max(0,J.lKx);u.kneeR.rotation.x=Math.max(0,J.rKx)}
  if(u.footL){u.footL.rotation.x=J.lFx;u.footR.rotation.x=J.rFx}
  u.armL.rotation.set(J.aLx,J.aLy,J.aLz);u.elbowL.rotation.x=Math.min(0,J.eLx);if(u.handL)u.handL.rotation.set(J.wLx,0,J.wLz);
  u.armR.rotation.set(J.aRx,J.aRy,J.aRz);u.elbowR.rotation.x=Math.min(0,J.eRx);if(u.handR)u.handR.rotation.set(J.wRx,J.wRy,J.wRz);
  if(u.sword)u.sword.rotation.set(Math.PI/2,0,0);
  if(u.wRest)for(const w of u.wRest){w.o.position.copy(w.p);w.o.quaternion.copy(w.q)}}
/* objects held at the root (shield, staff, bow) follow their bone through a fixed grip */
const R2FRONT={p:new THREE.Vector3(0,1.26,.68),q:new THREE.Quaternion()};
function r2Follow(mesh,u,ow){if(!u.follow||!u.follow.length)return;mesh.updateMatrixWorld(true);R2T.m.copy(mesh.matrixWorld).invert();const inv=R2T.m.clone(),s2=u.s2;
  for(const f of u.follow){if(f.skip&&f.skip(ow))continue;if(f.key==='shield'&&ow&&ow.ch&&ow.ch.type==='slam')continue;
    R2T.m.copy(inv).multiply(f.bone.matrixWorld).multiply(f.off);R2T.m.decompose(R2T.v,R2T.q,R2T.s);
    /* tank spin: the shield leaves the forearm and is held out in front with both hands, bigger */
    if(f.key==='shield'&&s2){const g=s2.grab||0;if(g>.001){R2T.v.lerp(R2FRONT.p,g);R2T.q.slerp(R2FRONT.q,g)}
      const wall=ow&&ow.buff&&ow.buff.wall>0;if(!wall&&!(ow&&ow.ch&&ow.ch.type==='ram'))f.o.scale.setScalar(1+.6*(s2.grow||0))}
    f.o.position.copy(R2T.v);f.o.quaternion.copy(R2T.q)}}
/* archer: draw the string after every shot, release exactly when the arrow leaves */
function r2Bow(u,s2,p,ow){const cd=ow&&ow.atkCd!=null?ow.atkCd:0,full=Math.max(.2,(ow&&ow.cd)||.6);
  /* p<.25: the release (string snaps forward); afterwards a new arrow is drawn back to the cheek */
  const draw=p<.25?1-p/.25:clamp(1-cd/full,0,1);if(u.nock)u.nock.visible=p>=.25||draw>.15;
  return {aLx:-1.48,aLz:-.12,aLy:0,eLx:-.03,wLx:0,aRx:lerp(-1.25,-1.42,draw),aRz:lerp(.15,.55,draw),aRy:0,eRx:lerp(-.9,-2.1,draw),wRx:-.1,sy:lerp(-.35,-.72,draw),sx:-.04,cy:-.1,nx:.02}}
/* cloth: old capes (userData.cloth) and new panels bend at the hem with inertia */
function r2ClothStep(mesh,u,s2,t,dt){if(!u._r2c){u._r2c=[];mesh.traverse(c=>{if(c.isMesh&&(c.userData.r2cloth||c.userData.cloth)&&c.geometry&&c.geometry.attributes.position){c.geometry=c.geometry.clone();const P0=c.geometry.attributes.position;c.userData.rest=Float32Array.from(P0.array);
      let mn=1e9,mx=-1e9;for(let i=0;i<P0.count;i++){mn=Math.min(mn,P0.getY(i));mx=Math.max(mx,P0.getY(i))}c.userData.top=c.userData.r2cloth?0:mx;c.userData.h=Math.max(.01,(c.userData.r2cloth?0:mx)-mn);if(!c.userData.clothK)c.userData.clothK=1;u._r2c.push(c)}})}
  const cp=s2.cape,sp=s2.spd,wave=.03+Math.min(.08,sp*.012);
  for(const c of u._r2c){const P0=c.geometry.attributes.position,r=c.userData.rest,h=c.userData.h,top=c.userData.top,kk=c.userData.clothK;
    for(let i=0;i<P0.count;i++){const x=r[i*3],y=r[i*3+1],z=r[i*3+2],k=Math.min(1,Math.max(0,(top-y)/h)),k2=k*k;
      P0.array[i*3]=x+cp.s*.18*k2*kk+Math.sin(t*3.3+k*3+x*2)*.01*k;
      P0.array[i*3+1]=y+Math.abs(cp.b)*.1*k2*kk;
      P0.array[i*3+2]=z+Math.sin(t*5.2-k*5+x*4)*wave*k*kk-cp.b*.12*k2*kk}
    P0.needsUpdate=true;if(((s2.cn=(s2.cn||0)+1)&1)===0)c.geometry.computeVertexNormals()}}

/* =====================================================================
   PROPS & EFFECTS that make each skill readable
   ===================================================================== */
/* give an object its own materials once, so glowing it does not light up every other model */
/* a prop gets its own copies of its materials before it is tinted. If the hit/cast flash is on at
   that moment, the copy is made from the real material (kept in the flash list) — never from the shared
   flash material — and the flash list is pointed at the copy, so the flash ends on the tinted copy */
function r2FlashEntry(c){if(typeof FLASHED==='undefined')return null;for(const h of FLASHED){const L=h._flMap;if(!L)continue;for(const q of L)if(q[0]===c)return q}return null}
function r2Own(o){if(!o||o.userData._own)return o;o.traverse(c=>{if(c.isMesh&&c.material&&!Array.isArray(c.material)&&!c.userData.isOutline){const fe=r2FlashEntry(c),base=fe?fe[1]:c.material,m=base.clone();
    if(fe)fe[1]=m;else c.material=m;c.userData._ownMat=m;c.userData.baseCol=m.color.clone();c.userData.baseEm=(m.emissive||new THREE.Color()).clone();c.userData.baseEI=m.emissiveIntensity||0}});o.userData._own=1;return o}
function r2Tint(o,col,emis,k,colK){if(!o)return;r2Own(o);const C=R2T.tc.set(col),E=R2T.te.set(emis);
  o.traverse(c=>{const m=c.userData._ownMat;if(!c.isMesh||!m||c.userData.isOutline||!c.userData.baseCol)return;m.color.copy(c.userData.baseCol).lerp(C,colK??k);if(m.emissive){m.emissive.copy(c.userData.baseEm).lerp(E,k);m.emissiveIntensity=lerp(c.userData.baseEI||1,1.25,k)}})}
function r2At(o,x=0,y=0,z=0){R2T.v2.set(x,y,z);return o.localToWorld(R2T.v2)}
const R2FX={
  /* TANK — spin: he takes the shield in both hands, it grows, turns to gold and sweeps a golden circle */
  tank(mesh,u,ow,s2,dt){const sh=u.shield;if(!sh)return;const spin=ow&&ow.spin>0,wall=ow&&ow.buff&&ow.buff.wall>0,slam=ow&&ow.ch&&ow.ch.type==='slam',dash=ow&&ow.dash&&ow.dash.roll;
    s2.grab=_damp(s2.grab||0,spin?1:0,spin?16:7,dt);s2.gold=_damp(s2.gold||0,spin||slam?1:0,spin||slam?10:4,dt);s2.ice=_damp(s2.ice||0,wall||dash?1:0,6,dt);s2.grow=_damp(s2.grow||0,spin?1:0,spin?12:5,dt);
    const g=s2.gold,ic=s2.ice;
    if(g>.01||ic>.01||s2.tinted){if(g>=ic)r2Tint(u.shieldIn,0xffc848,0xff8a10,g*.5,g*.92);else r2Tint(u.shieldIn,0xbfe2ff,0x66b8ff,ic*.8,ic*.25);s2.tinted=g>.01||ic>.01}
    if(spin&&Math.random()<.9){const rim=r2At(u.shieldIn,(Math.random()-.5)*.9,.08,(Math.random()-.5)*.9);emit(rim.x,rim.y,rim.z,{n:2,col:0xffe08a,col2:0xfff6d8,spd:1.2,up:.6,life:.35,size:.32,drag:.9})}
    /* the golden shield leaves a sweeping arc at its own height as he turns */
    if(spin){s2.spinT=(s2.spinT||0)-dt;if(s2.spinT<=0){s2.spinT=.05;const c=r2At(u.shieldIn),f=Math.atan2(c.x-ow.x,c.z-ow.z);if(typeof toonCrescent==='function')toonCrescent(ow.x,c.y,ow.z,f-Math.PI/2,1.55+s2.grow*.35,1.25,0xffc23a,.2)}}
    if(dash&&Math.random()<.8){const f=r2At(u.shieldIn,0,.1,0);emit(f.x,f.y,f.z,{n:2,col:0xbfe2ff,col2:0xffffff,spd:1.5,life:.3,size:.35,drag:.9})}
    if(wall&&Math.random()<.35){const f=r2At(u.shieldIn,(Math.random()-.5)*.8,.1,(Math.random()-.5)*.8);emit(f.x,f.y,f.z,{col:0xbfe2ff,spd:.2,up:.8,life:.6,size:.28})}},
  assassin(mesh,u,ow,s2,dt){const fr=ow&&ow.buff&&ow.buff.frenzy>0;s2.fr=_damp(s2.fr||0,fr?1:0,6,dt);
    if(s2.fr>.01||s2.frT){r2Tint(u.weapon,0xff4a4a,0xff1a1a,s2.fr*.9,s2.fr*.4);r2Tint(u.weapon2,0xff4a4a,0xff1a1a,s2.fr*.9,s2.fr*.4);s2.frT=s2.fr>.01}
    if(fr&&Math.random()<.5)[u.weapon,u.weapon2].forEach(w=>{if(!w)return;const p=r2At(w,0,0,.5);emit(p.x,p.y,p.z,{col:0xff2020,col2:0x600000,spd:.5,up:.3,life:.35,size:.22})});
    if(ow&&ow.dash&&Math.random()<.9){const p=r2At(u.chest);emit(p.x,p.y-.3,p.z,{n:2,col:0x1a0a10,col2:0x801020,spd:.6,up:.2,life:.5,size:.6,grow:1.3,drag:.9})}},
  archer(mesh,u,ow,s2,dt,skp,sd){if(u.nock&&!(ow&&ow.swing>0)&&!(ow===P&&typeof mouseDown!=='undefined'&&mouseDown))u.nock.visible=s2.sk&&s2.sk.i!==2&&s2.wk>.5;
    if(u.nock&&s2.sk&&s2.sk.i===1){r2Tint(u.nock,0x9dff6a,0x50ff40,1,.6)}else if(u.nock&&u.nock.userData._own)r2Tint(u.nock,0xffffff,0x000000,0,0);
    if(ow&&ow.buff&&ow.buff.evade>0&&Math.random()<.6){const f=r2At(Math.random()<.5?u.handL:u.footR||u.handR);emit(f.x,f.y,f.z,{col:0x9dffb0,col2:0xe8fff0,spd:.4,up:.4,life:.45,size:.3})}},
  mage(mesh,u,ow,s2,dt,skp){const casting=s2.wa>.3||s2.wk>.3||(ow&&ow.ch);const orb=u.orb;if(orb){const s=1+(casting?.5:0)+Math.sin(s2.t*6)*.06;orb.scale.setScalar(_damp(orb.scale.x,s,10,dt))}
    if(s2.sk&&s2.sk.i===0&&skp<.6&&orb){const p=r2At(orb);for(let i=0;i<2;i++)emit(p.x+rnd(-.2,.2),p.y+rnd(-.1,.2),p.z+rnd(-.2,.2),{col:0xffa030,col2:0xff4010,spd:.6,up:1.2,life:.4,size:.35})}
    if(ow&&ow.buff&&ow.buff.asc>0&&Math.random()<.5){const p=r2At(u.footL||u.kneeL);emit(p.x+rnd(-.4,.4),p.y,p.z+rnd(-.4,.4),{col:0xb070ff,col2:0xe8d0ff,spd:.3,vy:-1.5,life:.5,size:.35})}},
  necro(mesh,u,ow,s2,dt,skp){const orb=u.orb;const on=s2.wa>.3||s2.wk>.3;if(orb)orb.scale.setScalar(_damp(orb.scale.x,on?1.7:1,8,dt));
    if(s2.sk&&(s2.sk.i===0||s2.sk.i===3)&&skp>.2&&skp<.9&&Math.random()<.8){const p=r2At(mesh);emit(p.x+rnd(-1.2,1.2),p.y+.1,p.z+rnd(-1.2,1.2),{col:0x60ff90,col2:0x103a20,spd:.2,up:2.2,life:.7,size:.4})}},
  zeus(mesh,u,ow,s2,dt){if((s2.wa>.3||s2.wk>.3)&&Math.random()<.7){const h=r2At(Math.random()<.5?u.handR:u.handL);emit(h.x,h.y,h.z,{col:0xbfe6ff,col2:0x4aa0ff,spd:2.5,life:.15,size:.25,drag:.85})}},
  earth(mesh,u,ow,s2,dt){if(s2.wk>.5&&Math.random()<.4){const h=r2At(Math.random()<.5?u.handR:u.handL);emit(h.x,h.y,h.z,{col:0x9a7a50,col2:0x5a4a3a,spd:1.2,vy:-2,life:.4,size:.3})}},
  air(mesh,u,ow,s2,dt){if((s2.wk>.3||(ow&&ow.ch&&ow.ch.type==='eye'))&&Math.random()<.7){const a=s2.t*9,p=r2At(mesh);emit(p.x+Math.cos(a)*1.1,p.y+.6+Math.sin(s2.t*3)*.4,p.z+Math.sin(a)*1.1,{col:0xe8fcff,col2:0x9fe8f0,spd:.3,up:.4,life:.4,size:.3})}},
  matter(mesh,u,ow,s2,dt){const o=u.orb;if(o)o.rotation.y+=dt*(s2.wk>.3?9:1.5);if(s2.sk&&s2.sk.i===3&&s2.wk>.3&&Math.random()<.8){const h=r2At(u.handR);emit(h.x,h.y,h.z,{col:0xc040ff,col2:0x40f0e0,spd:.8,life:.3,size:.3})}},
  sword2(mesh,u,ow,s2,dt){const g=ow&&ow.ch&&ow.ch.type==='giant';s2.gl=_damp(s2.gl||0,g?1:0,5,dt);if(s2.gl>.01||s2.glT){r2Tint(u.weapon,0xfff0c0,0xffb040,s2.gl,s2.gl*.3);s2.glT=s2.gl>.01}
    if(g&&Math.random()<.8){const p=r2At(u.weapon,0,.9,0);emit(p.x,p.y,p.z,{col:0xffd080,col2:0xfff6e0,spd:1,up:1,life:.4,size:.35})}},
  exile(mesh,u,ow,s2,dt){const r=ow&&ow.buff&&ow.buff.rage>0;if(r&&Math.random()<.7)[u.weapon,u.weapon2].forEach(w=>{if(!w)return;const p=r2At(w,0,.3,0);emit(p.x,p.y,p.z,{col:0xff8030,col2:0xffd060,spd:.6,up:1.4,life:.4,size:.32})})},
  mech(mesh,u,ow,s2,dt){if(ow&&ow.swing>0&&ow.swing>.8*(ow.c.swingT||.22)&&u.weapon){const p=r2At(u.weapon,0,0,.45);emit(p.x,p.y,p.z,{n:3,col:0xffe080,col2:0xff8020,spd:3,life:.08,size:.3,drag:.8})}},
  vamp(mesh,u,ow,s2,dt){if(ow&&ow.ch&&ow.ch.type==='drain'&&Math.random()<.6){const h=r2At(Math.random()<.5?u.handL:u.handR);emit(h.x,h.y,h.z,{col:0xff2030,col2:0x600010,spd:.4,up:.2,life:.4,size:.3})}},
  wolf(mesh,u,ow,s2,dt){if(s2.sk&&s2.sk.i===0&&s2.wk>.4&&Math.random()<.6){const h=r2At(Math.random()<.5?u.handR:u.handL);emit(h.x,h.y,h.z,{col:0xff6060,col2:0xffffff,spd:1.4,life:.2,size:.25,drag:.85})}}};

/* =====================================================================
   HOOKS
   ===================================================================== */
{const _an=animate;animate=function(mesh,o,dt){if(mesh&&mesh.userData&&mesh.userData.rig2)return anim2(mesh,o||{},dt);return _an(mesh,o,dt)}}
/* a successful skill starts its move on whoever cast it (the hero, or the partner's figure online) */
{const _us=useSkill;useSkill=function(i){const c0=P&&P.cds[i+1],ch=P&&P.chg&&P.chg[i+1],n0=ch?ch.n:null,me=P;const r=_us(i);
  try{if(me&&me.mesh&&me.mesh.userData.rig2){const cast=ch?ch.n!==n0:me.cds[i+1]!==c0;if(cast){const s2=me.mesh.userData.s2;if(s2)s2.sk={i,t:0}}}}catch(e){}return r}}
if(typeof netReplay==='function'){const _nr=netReplay;netReplay=function(st,ev,...a){try{if(ev&&ev[0]==='c'&&st&&st.rp&&st.rp.mesh&&st.rp.mesh.userData.s2)st.rp.mesh.userData.s2.sk={i:ev[1],t:0}}catch(e){}return _nr(st,ev,...a)}}
if(typeof netMakeRP==='function'){const _mk=netMakeRP;netMakeRP=function(...a){const rp=_mk.apply(this,a);try{if(rp&&rp.mesh)rp.mesh.userData.ownerRef=rp}catch(e){}return rp}}
/* after the whole frame's game code, put the hero's pose back (old code still writes a few joints directly) */
{const _up=update;update=function(dt){_up(dt);if(P&&P.mesh&&P.mesh.userData.rig2&&P.mesh.userData.s2&&!P.dead){try{r2Apply(P.mesh,P.mesh.userData,P.mesh.userData.s2);r2Follow(P.mesh,P.mesh.userData,P)}catch(e){}}}}
/* footprints come from the real feet for rig-2 heroes */
let R2FP=null;
{const _fp=footprint;R2FP=(x,z,r,s,run)=>_fp(x,z,r,s,(run>1?1.15:1)*1.12);footprint=function(x,z,r,s,sc){if(typeof P!=='undefined'&&P&&P.mesh&&P.mesh.userData.rig2&&x===P.x&&z===P.z)return;return _fp(x,z,r,s,sc)}}
/* the archer gets an arrow in her drawing hand */
{const b=CLASSES.archer&&CLASSES.archer.build;if(b)CLASSES.archer.build=function(...a){const g=b.apply(this,a);const u=g.userData;if(u&&u.handR){const ar=new THREE.Group();
  ar.add(part(cyl(.012,.012,.78,5),0x8a6a40,0,.3,0),metal(cone(.03,.09,5),0xd8dde4,0,.73,0));[-1,0,1].forEach(i=>{const f=part(box(.002,.1,.05),0xe8e0d0,0,-.05,0);f.rotation.y=i*2.09;ar.add(f)});
  ar.rotation.x=Math.PI/2;ar.position.set(0,-.06,.05);ar.visible=false;u.handR.add(ar);u.nock=ar}return g}}
