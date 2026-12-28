/* htMemory: sculpted model, loaded on demand (needs bossform.js); the model is assets/glb/htMemory.glb */
(()=>{const k="htMemory",cfg={"n":16,"sig":1498191911,"hide":[1,2,3,4,5,7,8,10,11,12,13,14,15],"z":{"off":[],"col":0.62}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]="load";const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==="function")P.forEach(glbUnmask)};
  fetch("assets/glb/"+k+".glb").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn("model "+k+" not loaded",e);fail()})})();
