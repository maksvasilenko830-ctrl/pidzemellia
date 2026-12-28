/* the Cardinal of the Void, beast: sculpted model, loaded on demand (see cardboss.js) */
/* the model itself is assets/glb/cb_beast.glb (binary) */
fetch('assets/glb/cb_beast.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>cbRegister("beast",ab)).catch(e=>{console.warn('model beast not loaded',e);CB.err["beast"]='load';CB.want=0});
