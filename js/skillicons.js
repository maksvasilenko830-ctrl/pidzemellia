/* skill icons of the 13 other heroes, in the style of the mage's: rendered from the heroes' own models.
   Load after icons2.js and mageicons.js. Turn off: window.NO_SKILLICONS=true before this script. */
if(typeof SKILL_SVG!=='undefined'&&!window.NO_SKILLICONS){
  for(const h of ['tank','assassin','archer','necro','zeus','earth','air','matter','sword2','exile','mech','vamp','wolf'])
    SKILL_SVG[h]=[0,1,2,3,4].map(i=>`<img class="mgi" alt="" src="assets/skills/${h}_${i}.webp">`);
  const st=document.createElement('style');
  st.textContent='.sk:has(.mgi) .ico{inset:0!important;transform:none!important;width:100%;height:100%;filter:none}.sk .ico .mgi{display:block;width:100%;height:100%;object-fit:cover;border-radius:7px}'+
    /* a skill not learned yet: dim and grey, but the picture stays readable (the game dims it three times over) */
    '.sk.lock:has(.mgi){opacity:.92}.sk.lock:has(.mgi) .ico{opacity:1;filter:none}.sk.lock .ico .mgi{filter:grayscale(.7) brightness(.62)}';
  document.head.appendChild(st);
}
