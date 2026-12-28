/* voidEye: sculpted model, loaded on demand (needs bossform.js) */
/* the model itself is assets/glb/voidEye.glb (binary, a quarter smaller than text) */
(()=>{const k="voidEye",cfg={"n":6,"sig":2024323393,"hide":[1,2,3,4,5],"z":{"rim":0.25,"col":1.1,"env":1.0,"em":1.2,"colf":1.1,"off":[]}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]='load';const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==='function')P.forEach(glbUnmask)};
  fetch('assets/glb/'+k+'.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn('boss model '+k+' not loaded',e);fail()})})();
