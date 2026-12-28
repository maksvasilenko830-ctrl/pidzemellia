/* batm: sculpted model, loaded on demand (needs bossform.js); the model is assets/glb/batm.glb */
(()=>{const k="batm",cfg={"n":6,"sig":-1935904255,"hide":[1,3,5],"z":{"off":[],"col":1.1,"colf":1.9}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]="load";const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==="function")P.forEach(glbUnmask)};
  fetch("assets/glb/"+k+".glb").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn("model "+k+" not loaded",e);fail()})})();
