/* leviathan: sculpted model, loaded on demand (needs bossform.js) */
/* the model itself is assets/glb/leviathan.glb (binary, a quarter smaller than text) */
(()=>{const k="leviathan",cfg={"n":65,"sig":-1335405670,"hide":[16,17,19,20,24,25,26,27,28,29,30,32,33,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64],"z":{"rim":0.22,"col":1.25,"env":1.2,"em":1.1,"off":[21,34]}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]='load';const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==='function')P.forEach(glbUnmask)};
  fetch('assets/glb/'+k+'.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn('boss model '+k+' not loaded',e);fail()})})();
