/* vdSoul: sculpted model, loaded on demand (needs bossform.js); the model is assets/glb/vdSoul.glb */
(()=>{const k="vdSoul",cfg={"n":21,"sig":-1430602062,"hide":[1,2,3,4,5,7,8,10,11,12,13,14,15,16,17,18,19,20],"z":{"off":[],"col":0.9}};const fail=()=>{BGL.loading[k]=0;BGL.err[k]="load";const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==="function")P.forEach(glbUnmask)};
  fetch("assets/glb/"+k+".glb").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn("model "+k+" not loaded",e);fail()})})();
