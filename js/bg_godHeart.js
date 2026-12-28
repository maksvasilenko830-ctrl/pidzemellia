/* godHeart: sculpted model, loaded on demand (needs bossform.js) */
/* the model itself is assets/glb/godHeart.glb (binary, a quarter smaller than text) */
(()=>{const k="godHeart",cfg={"n":17,"sig":-755056712,"hide":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16],"z":{"rim":0.15,"col":0.72,"env":0.9,"em":0.8,"colf":1.1,"off":[]}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]='load';const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==='function')P.forEach(glbUnmask)};
  fetch('assets/glb/'+k+'.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn('boss model '+k+' not loaded',e);fail()})})();
