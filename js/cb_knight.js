/* the Cardinal of the Void, knight: sculpted model, loaded on demand (see cardboss.js) */
const CB_RANGES=[["legR", 0, 17274], ["legL", 17274, 17274], ["torso", 34548, 12312], ["plateR", 46860, 4152], ["plateL", 51012, 4152], ["torso", 55164, 11886], ["paulR", 67050, 19494], ["paulL", 86544, 19494], ["armR", 106038, 17580], ["armL", 123618, 17580], ["belt", 141198, 12918], ["head", 154116, 16788], ["mitre", 170904, 19668], ["key", 190572, 16686], ["chain", 207258, 5832]];
/* the model itself is assets/glb/cb_knight.glb (binary) */
fetch('assets/glb/cb_knight.glb').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(ab=>cbRegister("knight",ab)).catch(e=>{console.warn('model knight not loaded',e);CB.err["knight"]='load';CB.want=0});
