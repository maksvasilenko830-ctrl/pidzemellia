/* vdWatcher: sculpted model, loaded on demand (needs bossform.js); the model is assets/glb/vdWatcher.glb */
(()=>{const k="vdWatcher",cfg={"n":18,"sig":-994149333,"hide":[2,3,4,5,7,9,11,13,15,17],"z":{"off":[],"col":0.9}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]="load";const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==="function")P.forEach(glbUnmask)};
  fetch("assets/glb/"+k+".glb").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn("model "+k+" not loaded",e);fail()})})();
