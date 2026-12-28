/* godSkull: sculpted model, loaded on demand (needs bossform.js) */
/* the model itself is assets/glb/godSkull.glb (binary, a quarter smaller than text) */
(()=>{const k="godSkull",cfg={"n":22,"sig":1158319169,"hide":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21],"z":{"rim":0.15,"col":0.52,"env":0.5,"em":1.0,"colf":1.1,"off":[]}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]='load';const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==='function')P.forEach(glbUnmask)};
  fetch('assets/glb/'+k+'.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn('boss model '+k+' not loaded',e);fail()})})();
