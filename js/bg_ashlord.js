/* ashlord: sculpted model, loaded on demand (needs bossform.js) */
/* the model itself is assets/glb/ashlord.glb (binary, a quarter smaller than text) */
(()=>{const k="ashlord",cfg={"n":75,"sig":98428875,"hide":[6,7,8,9,10,11,12,13,14,15,16,17,18,19,21,26,27,28,29,30,31,32,36,37,38,39,40,41,42,43,44,45,46,47,49,50,51,52,53,54,55,56,60,61,62,63,64,68,69,70,71,72,73,74],"z":{"rim":0.08,"col":1.12,"env":1.0,"em":0.95,"off":[20,22]}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]='load';const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==='function')P.forEach(glbUnmask)};
  fetch('assets/glb/'+k+'.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn('boss model '+k+' not loaded',e);fail()})})();
