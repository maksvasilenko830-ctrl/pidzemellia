/* asVPriest: remastered boss model, loaded on demand (see bossglb.js) */
/* the model itself is assets/glb/asVPriest.glb (binary, a quarter smaller than text) */
(()=>{const k="asVPriest",cfg=null;const fail=()=>{BGL.loading[k]=0;BGL.err[k]='load';const P=BGL.pending[k]||[];BGL.pending[k]=[];if(typeof glbUnmask==='function')P.forEach(glbUnmask)};
  fetch('assets/glb/'+k+'.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>bglRegister(k,ab,cfg)).catch(e=>{console.warn('boss model '+k+' not loaded',e);fail()})})();
