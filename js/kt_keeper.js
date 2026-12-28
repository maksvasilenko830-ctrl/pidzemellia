/* the Keeper of Time: sculpted model, loaded on demand (see keepboss.js) */
/* the model itself is assets/glb/kt_keeper.glb (binary) */
fetch('assets/glb/kt_keeper.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>ktRegister("keeper",ab)).catch(e=>{console.warn('model keeper not loaded',e);KT.err["keeper"]='load';KT.want=0});
