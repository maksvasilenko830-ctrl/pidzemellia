/* snLevi: sculpted model, loaded on demand (needs bossform.js); the model is assets/glb/snLevi.glb */
(()=>{const k="snLevi",cfg={"n":29,"sig":804919094,"hide":[3,4,6,7,9,10,12,13,15,16,18,19,21,22,24,25,26,27,28],"z":{"off":[],"col":0.9}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]="load";const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==="function")P.forEach(glbUnmask)};
  fetch("assets/glb/"+k+".glb").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn("model "+k+" not loaded",e);fail()})})();
