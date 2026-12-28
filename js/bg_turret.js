/* turret: sculpted model, loaded on demand (needs bossform.js); the model is assets/glb/turret.glb */
(()=>{const k="turret",cfg={"n":10,"sig":1074801573,"hide":[1,2,3,5,6,7,8,9],"z":{"off":[],"col":1.0}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]="load";const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==="function")P.forEach(glbUnmask)};
  fetch("assets/glb/"+k+".glb").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn("model "+k+" not loaded",e);fail()})})();
