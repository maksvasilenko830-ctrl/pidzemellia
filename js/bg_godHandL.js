/* godHandL: sculpted model, loaded on demand (needs bossform.js) */
/* the model itself is assets/glb/godHandL.glb (binary, a quarter smaller than text) */
(()=>{const k="godHandL",cfg={"n":61,"sig":1830027866,"hide":[1,2,3,4,5,6,7,8,9,12,13,15,16,18,19,20,23,24,26,27,29,30,31,34,35,37,38,40,41,42,45,46,48,49,51,52,53,56,57,59,60],"z":{"rim":0.15,"col":0.5,"env":0.6,"em":1.0,"colf":1.1,"off":[]}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]='load';const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==='function')P.forEach(glbUnmask)};
  fetch('assets/glb/'+k+'.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn('boss model '+k+' not loaded',e);fail()})})();
