/* ===== ITEMS: components + recipes ===== */
/* item icons: small hand-drawn SVGs, tinted by each item's colour (--c) */
const ICO={
  sword:'<path d="M20 2l2 2-11.5 11.5-2-2z" fill="#e8eef4"/><path d="M20 2l2 2-11.5 11.5" fill="none" stroke="var(--c)" stroke-width=".9"/><path d="M4.5 13l6.5 6.5-1.6 1.6-6.5-6.5z" fill="#e0b84a"/><path d="M6 17l1 1-3.6 3.6-1-1z" fill="#6b4a2a"/><circle cx="2.6" cy="21.4" r="1.3" fill="#e0b84a"/>',
  katana:'<path d="M22 1.5C18 7 13 11.3 8 14.6l1.6 1.6C14.4 12.8 19 8.2 22.8 2.6z" fill="#eef3f8"/><path d="M22 1.5C18 7 13 11.3 8 14.6" fill="none" stroke="var(--c)" stroke-width="1"/><ellipse cx="8.4" cy="16" rx="2.3" ry="1.2" transform="rotate(-45 8.4 16)" fill="#d9a83a"/><path d="M7.6 17.2l1 1-5 5-1-1z" fill="#2a1a2a"/><path d="M6.4 18.4l.8.8M5.2 19.6l.8.8M4 20.8l.8.8" stroke="var(--c)" stroke-width=".8"/>',
  dagger:'<path d="M18 3.5l2.5 2.5-7.5 7.5-2.5-2.5z" fill="#e8eef4"/><path d="M8 11l5 5-1.4 1.4-5-5z" fill="var(--c)"/><path d="M8.2 15.8l1 1-4.6 4.6-1-1z" fill="#5a3a22"/>',
  staff:'<path d="M4 22L15.5 8.5" stroke="#8a5a2a" stroke-width="2.2" stroke-linecap="round"/><circle cx="17.5" cy="6.5" r="3.6" fill="var(--c)"/><circle cx="16.3" cy="5.3" r="1.2" fill="#fff" opacity=".75"/><path d="M14 9.5l-1.6-3.2M14.5 10l3.4 1.3" stroke="#c9a24a" stroke-width="1.2" stroke-linecap="round"/>',
  orb:'<circle cx="12" cy="12" r="8.5" fill="var(--c)"/><circle cx="12" cy="12" r="8.5" fill="none" stroke="#fff" stroke-opacity=".35"/><circle cx="9" cy="8.8" r="2.6" fill="#fff" opacity=".6"/><path d="M5 15c4 3 10 3 14 0" stroke="#fff" stroke-opacity=".3" fill="none"/>',
  gem:'<path d="M12 2l8.5 6.5-3.3 13H6.8L3.5 8.5z" fill="var(--c)"/><path d="M3.5 8.5h17M12 2l-3 6.5 3 13 3-13z" stroke="#fff" stroke-opacity=".45" fill="none"/>',
  ring:'<circle cx="12" cy="14.5" r="6.5" fill="none" stroke="#e0b84a" stroke-width="2.6"/><path d="M12 2.5l3.6 3.6L12 9.7 8.4 6.1z" fill="var(--c)" stroke="#fff" stroke-opacity=".5"/>',
  amulet:'<path d="M4 2.5Q12 13 20 2.5" fill="none" stroke="#e0b84a" stroke-width="1.6"/><path d="M12 10.5c4.2 3.8 4.4 7.7 0 11-4.4-3.3-4.2-7.2 0-11z" fill="var(--c)" stroke="#e0b84a"/><circle cx="11" cy="15" r="1.1" fill="#fff" opacity=".7"/>',
  boots:'<path d="M7 2.5h6.5v9.5l6.2 3c1.5.8 2.3 2 2.3 3.3V20H5v-4.5l2-1.5z" fill="var(--c)"/><path d="M5 20h17v1.8H5z" fill="#3a2a1a"/><path d="M7 6h6.5" stroke="#000" stroke-opacity=".3"/>',
  wingboots:'<path d="M6 4h6v9l6 3c1.4.7 2 1.8 2 3V20H4v-4.4l2-1.4z" fill="var(--c)"/><path d="M4 20h16v1.8H4z" fill="#2a2a3a"/><path d="M12 6l9-4-3 4 4-1-3 4 3 0-6 3" fill="#fff" opacity=".85"/>',
  gloves:'<path d="M6 21.5V13c0-1.2.5-2 1.5-2.3V5.5a1.5 1.5 0 013 0V10V4a1.5 1.5 0 013 0v6V5a1.5 1.5 0 013 0v7.5l1.4-1.6c1-1.1 2.8-.2 2.2 1.3L16.5 18v3.5z" fill="var(--c)"/><path d="M6 18.5h10.5" stroke="#000" stroke-opacity=".35"/>',
  belt:'<rect x="1.5" y="9" width="21" height="6" rx="1.2" fill="var(--c)"/><rect x="8.5" y="7" width="7" height="10" rx="1" fill="none" stroke="#e0b84a" stroke-width="1.8"/><path d="M12 9v6" stroke="#e0b84a" stroke-width="1.4"/>',
  shield:'<path d="M12 1.8l8.5 3.2v6.2c0 5.6-3.6 9.6-8.5 11.1-4.9-1.5-8.5-5.5-8.5-11.1V5z" fill="var(--c)" stroke="#e0b84a" stroke-width="1.2"/><path d="M12 6v12M7 11h10" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/>',
  armor:'<path d="M5.5 3.5h3.5l3 2.2 3-2.2h3.5l2.5 4.3-2.3 2.2v9.2c-2 2-4.3 3-6.7 3s-4.7-1-6.7-3V10L3 7.8z" fill="var(--c)" stroke="#e0b84a"/><path d="M12 6v15.5M7 12h10" stroke="#000" stroke-opacity=".3"/>',
  hourglass:'<path d="M5.5 2h13M5.5 22h13" stroke="#e0b84a" stroke-width="2"/><path d="M7 3c0 4 3.5 6 4.3 9C10.5 15 7 17 7 21h10c0-4-3.5-6-4.3-9C13.5 9 17 7 17 3z" fill="none" stroke="#e0b84a" stroke-width="1.2"/><path d="M8.6 5h6.8L12 10zM8.5 20.5h7L12 16.5z" fill="var(--c)"/>',
  book:'<rect x="4" y="2.5" width="15" height="19" rx="1.6" fill="var(--c)"/><path d="M19 4.5v15.5h1.5V4.5z" fill="#f2e8d0"/><circle cx="11.5" cy="12" r="3.6" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.2"/><path d="M11.5 8.4v7.2M7.9 12h7.2" stroke="#fff" stroke-opacity=".5"/>',
  hammer:'<rect x="10.8" y="9" width="2.6" height="13.5" rx="1" fill="#8a5a2a"/><rect x="3" y="2.5" width="18" height="7.5" rx="1.6" fill="var(--c)" stroke="#e0b84a"/><path d="M7.5 2.5v7.5M16.5 2.5v7.5" stroke="#000" stroke-opacity=".3" stroke-width="1.3"/>',
  eye:'<path d="M1.5 12c3-5.2 7-7.6 10.5-7.6S19.5 6.8 22.5 12c-3 5.2-7 7.6-10.5 7.6S4.5 17.2 1.5 12z" fill="#f4f0ff"/><circle cx="12" cy="12" r="4.3" fill="var(--c)"/><path d="M12 8.3v7.4" stroke="#120a1a" stroke-width="1.6"/>',
  fang:'<path d="M7.5 2c5.5 0 9 3.2 9 7.4 0 5-2.3 9.4-6.6 12.6 1-5.2.2-9.3-2-12.4C6.6 7.3 5.6 4.2 7.5 2z" fill="#f4efe2"/><path d="M10.6 14.5c1.3 1.6 1.6 3.3 0 4.6-1.4-1.3-1.2-3 0-4.6z" fill="var(--c)"/>',
  heart:'<path d="M12 21.3S3.5 15.6 3.5 9.8A4.6 4.6 0 0112 7.1a4.6 4.6 0 018.5 2.7c0 5.8-8.5 11.5-8.5 11.5z" fill="var(--c)" stroke="#fff" stroke-opacity=".4"/><circle cx="8.3" cy="9.6" r="1.5" fill="#fff" opacity=".6"/>',
  scythe:'<path d="M5 22.5L14 3.5" stroke="#5a3a22" stroke-width="2" stroke-linecap="round"/><path d="M14 3.5c4.4-2.2 8.4-.6 9.5 2.6-3.4-1.2-6.6-.8-10 1.4z" fill="var(--c)" stroke="#fff" stroke-opacity=".5"/>',
  chalice:'<path d="M5.5 2.5h13c0 5.3-2.8 8.7-6.5 8.7S5.5 7.8 5.5 2.5z" fill="#e0b84a"/><path d="M7 4h10c-.4 3.2-2.3 5.4-5 5.4S7.4 7.2 7 4z" fill="var(--c)"/><rect x="11" y="11" width="2" height="7" fill="#e0b84a"/><ellipse cx="12" cy="19.8" rx="5" ry="1.8" fill="#e0b84a"/>',
  prism:'<path d="M12 2l9.5 18.5h-19z" fill="var(--c)" stroke="#fff" stroke-opacity=".6"/><path d="M12 2l-2 18.5" stroke="#fff" stroke-opacity=".45"/><path d="M14 13l8 2M14 14.5l8 4" stroke="#ffe066" stroke-width="1"/>',
  potion:'<path d="M9.2 2h5.6v2h-1v4.2l5.2 8.3c1.2 2-.3 4.5-2.6 4.5H7.6c-2.3 0-3.8-2.5-2.6-4.5l5.2-8.3V4h-1z" fill="#e8f2ff" fill-opacity=".35" stroke="#fff" stroke-opacity=".7"/><path d="M6.3 14.5h11.4l.9 1.5c1 1.7-.2 3.6-2 3.6H7.4c-1.8 0-3-1.9-2-3.6z" fill="var(--c)"/>',
  feather:'<path d="M12 1.5c2.2 4.2 6.3 6.5 6.3 11.5a6.3 6.3 0 01-12.6 0c0-3.2 2-5.3 3.1-6.4 0 2.1 1 3.3 2.1 3.3-1-3.2 0-6.3 1.1-8.4z" fill="var(--c)"/><path d="M12 9.5c1.2 2 2.6 3.2 2.6 5.5a2.6 2.6 0 01-5.2 0c0-1.5 1-2.5 1.6-3" fill="#ffe08a"/>',
  axe:'<rect x="11" y="6" width="2.4" height="16.5" rx="1" fill="#8a5a2a"/><path d="M13.4 4c5 0 8.4 2.7 8.4 6.2 0 2.8-2.2 5-5.4 5.6-.4-2.3-1.4-3.7-3-4.3z" fill="var(--c)" stroke="#fff" stroke-opacity=".5"/><path d="M11 4c-5 0-8.4 2.7-8.4 6.2 0 2.8 2.2 5 5.4 5.6.4-2.3 1.4-3.7 3-4.3z" fill="var(--c)" stroke="#fff" stroke-opacity=".5"/>'
};
Object.assign(ICO,{
 whet:'<path d="M3 15.5l11-11 6.5 6.5-11 11z" fill="#8a909a" stroke="#c8ccd4" stroke-width=".8"/><path d="M6 15.5l8-8" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/><path d="M18 2l1 2.4L21.4 5 19 6l-1 2.4L17 6l-2.4-1L17 4.4z" fill="var(--c)"/>',
 lens:'<circle cx="10" cy="10" r="7" fill="var(--c)" fill-opacity=".35" stroke="#e0b84a" stroke-width="2"/><path d="M15 15l6.5 6.5" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/><path d="M6.5 8a4 4 0 014-3.5" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" fill="none"/>',
 charm:'<path d="M5 2.5Q12 10 19 2.5" fill="none" stroke="#e0b84a" stroke-width="1.5"/><path d="M12 8l6 6.5-6 7.5-6-7.5z" fill="var(--c)" stroke="#fff" stroke-opacity=".5"/><path d="M12 8v14M6 14.5h12" stroke="#fff" stroke-opacity=".3"/>',
 bolt:'<path d="M14 1.5L4.5 13.5h6l-2 9 10-12.5h-6.2z" fill="var(--c)" stroke="#fff" stroke-opacity=".6"/>',
 flame:'<path d="M12 1.8c1.6 4 6.6 6 6.6 12a6.6 6.6 0 01-13.2 0c0-3.4 2-5.6 3.2-6.8.1 2.3 1 3.5 2.3 3.5-.8-3.2.1-6.4 1.1-8.7z" fill="var(--c)"/><path d="M12 11.5c1.1 1.8 2.6 2.9 2.6 5.1a2.6 2.6 0 01-5.2 0c0-1.4.9-2.4 1.5-3" fill="#ffe08a"/>',
 crown:'<path d="M2.5 18.5L4 7l4.6 4.6L12 4l3.4 7.6L20 7l1.5 11.5z" fill="#e0b84a" stroke="#fff3c0" stroke-opacity=".6"/><path d="M2.5 18.5h19v3h-19z" fill="var(--c)"/><circle cx="12" cy="14" r="1.8" fill="var(--c)"/>',
 skull:'<path d="M12 2.5c-5 0-8 3.3-8 7.6 0 2.7 1.3 4.6 3 5.6V19h10v-3.3c1.7-1 3-2.9 3-5.6 0-4.3-3-7.6-8-7.6z" fill="#efe8d8"/><circle cx="8.8" cy="10.5" r="2.1" fill="var(--c)"/><circle cx="15.2" cy="10.5" r="2.1" fill="var(--c)"/><path d="M9 19v2.5M12 19v2.5M15 19v2.5" stroke="#efe8d8" stroke-width="1.4"/>',
 whirl:'<path d="M3 4.5h18M5 9h14M7.5 13.5h10M10 18h6M12 22h3" stroke="var(--c)" stroke-width="2.4" stroke-linecap="round"/><path d="M4.5 4.8c3.5 1.6 11.5 1.6 15 0M7 9.3c3 1.2 7 1.2 10 0" stroke="#fff" stroke-opacity=".55" fill="none"/>',
 aethr:'<circle cx="12" cy="12" r="9" fill="var(--c)" fill-opacity=".22" stroke="var(--c)" stroke-width="1.2"/><path d="M12 4.5l4.5 7.5-4.5 7.5-4.5-7.5z" fill="var(--c)" stroke="#fff" stroke-opacity=".7"/><circle cx="12" cy="12" r="1.8" fill="#fff"/>',
 bow:'<path d="M6 2.5c8 3 8 16 0 19" fill="none" stroke="#8a5a2a" stroke-width="2.2"/><path d="M6 2.5v19" stroke="#ddd" stroke-width=".8"/><path d="M4 12h16" stroke="#e8eef4" stroke-width="1.4"/><path d="M20 12l-3.5-2.4v4.8z" fill="var(--c)"/>',
 flag:'<path d="M5 2v20" stroke="#8a6a3a" stroke-width="1.6"/><path d="M6 3h13l-3 4 3 4H6z" fill="var(--c)"/><path d="M9 5l3 4 3-4" stroke="#fff" stroke-opacity=".6" fill="none"/>',
 mirror:'<ellipse cx="12" cy="10" rx="6.5" ry="8" fill="var(--c)" fill-opacity=".45" stroke="#e0b84a" stroke-width="1.8"/><path d="M12 18v4.5M9 22.5h6" stroke="#e0b84a" stroke-width="1.8"/><path d="M9 6.5l4 6" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/>',
 plate2:'<path d="M5.5 3.5h3.5l3 2.2 3-2.2h3.5l2.5 4.3-2.3 2.2v9.2c-2 2-4.3 3-6.7 3s-4.7-1-6.7-3V10L3 7.8z" fill="var(--c)" stroke="#ffe08a"/><path d="M12 8l1.5 3 3.2.4-2.4 2.2.6 3.2-2.9-1.6-2.9 1.6.6-3.2-2.4-2.2 3.2-.4z" fill="#fff3c0"/>'
});
/* =====================================================================
   ITEMS — three tiers. Most of a hero's damage comes from what he buys:
   parts (cheap, one stat) → assembled items (two parts + recipe, stronger than both) →
   legendary items (an assembled item + a part + recipe) with a unique effect.
   cat: atk / mag / def / util (shop sections). fx: unique effect (see itemfx.js).
   ===================================================================== */
const ITEM={
  // ---- parts
  sword:{n:'Залізний меч',p:350,s:{dmg:15},c:'#c0c8d0',ico:'sword',cat:'atk'},
  whet:{n:'Точильний камінь',p:400,s:{basic:.12},c:'#c8d0d8',ico:'whet',cat:'atk'},
  gloves:{n:'Рукавиці спритності',p:350,s:{as:.12},c:'#e0a040',ico:'gloves',cat:'atk'},
  bandit:{n:'Кинджал бандита',p:400,s:{crit:.06},c:'#ffd040',ico:'dagger',cat:'atk'},
  blood:{n:'Кривавий камінь',p:400,s:{vamp:.03},c:'#c01830',ico:'gem',cat:'atk'},
  heavy:{n:'Важка сокира',p:350,s:{aoe:.12},c:'#c07040',ico:'axe',cat:'atk'},
  charm:{n:'Талісман люті',p:500,s:{amp:.07},c:'#ff5a3a',ico:'charm',cat:'atk'},
  tome:{n:'Том розлому',p:450,s:{skill:.12},c:'#7050d0',ico:'book',cat:'mag'},
  focus:{n:'Око чарівника',p:400,s:{mcrit:.06},c:'#c060ff',ico:'eye',cat:'mag'},
  leech:{n:'Амулет п’явки',p:400,s:{mvamp:.03},c:'#9a40c0',ico:'amulet',cat:'mag'},
  crystal:{n:'Кристал мани',p:250,s:{mp:110},c:'#4080ff',ico:'gem',cat:'mag'},
  sage:{n:'Камінь мудрості',p:250,s:{mpr:1.5},c:'#60a0ff',ico:'orb',cat:'mag'},
  lens:{n:'Лінза розлому',p:350,s:{spell:.12},c:'#80c8ff',ico:'lens',cat:'mag'},
  rune:{n:'Руна часу',p:450,s:{cdr:.05},c:'#b080ff',ico:'hourglass',cat:'mag'},
  belt:{n:'Пояс сили',p:300,s:{hp:160},c:'#d04040',ico:'belt',cat:'def'},
  plates:{n:'Броньовані пластини',p:300,s:{armor:3},c:'#8a96a8',ico:'armor',cat:'def'},
  ring:{n:'Кільце регенерації',p:250,s:{hpr:2},c:'#50d070',ico:'ring',cat:'def'},
  boots:{n:'Чоботи мандрівника',p:300,s:{ms:.06},c:'#a07850',ico:'boots',cat:'util'},
  // ---- assembled
  fang:{n:'Ікло вампіра',fee:300,need:['blood','sword'],s:{vamp:.07,dmg:26},c:'#c02040',big:1,ico:'fang',cat:'atk'},
  dblade:{n:'Клинок дракона',fee:450,need:['bandit','sword'],s:{crit:.12,critMul:2.3,dmg:28},c:'#ffb020',big:1,ico:'sword',cat:'atk'},
  katana:{n:'Катана сьогуна',fee:450,need:['bandit','gloves'],s:{crit:.12,as:.2,basic:.12},c:'#ff4a6a',big:1,ico:'katana',cat:'atk'},
  hunter:{n:'Лук мисливця',fee:450,need:['whet','gloves'],s:{basic:.24,as:.15},c:'#9aff70',big:1,ico:'bow',cat:'atk'},
  warlord:{n:'Прапор воєводи',fee:500,need:['charm','sword'],s:{amp:.14,dmg:18},c:'#ff7a3a',big:1,ico:'flag',cat:'atk'},
  reaper:{n:'Коса жнеця',fee:500,need:['rune','bandit'],s:{cdr:.06,crit:.08,dmg:22},c:'#d090ff',big:1,ico:'scythe',cat:'atk'},
  quake:{n:'Молот землетрусу',fee:400,need:['heavy','belt'],s:{aoe:.25,hp:220,dmg:18},c:'#d08a3a',big:1,ico:'hammer',cat:'atk'},
  wisdom:{n:'Посох мудрості',fee:450,need:['tome','focus'],s:{skill:.26,mcrit:.12},c:'#a070ff',big:1,ico:'staff',cat:'mag'},
  archstaff:{n:'Посох архімага',fee:450,need:['rune','crystal'],s:{cdr:.12,mp:160,skill:.14},c:'#b080ff',big:1,ico:'staff',cat:'mag'},
  prism:{n:'Призма архонта',fee:500,need:['focus','rune'],s:{mcrit:.16,mcritMul:2.2,cdr:.05},c:'#ff60e0',big:1,ico:'prism',cat:'mag'},
  soul:{n:'Чаша душ',fee:400,need:['leech','sage'],s:{mvamp:.07,mpr:2.5,skill:.08},c:'#8a30c0',big:1,ico:'chalice',cat:'mag'},
  mirror:{n:'Дзеркало чарів',fee:450,need:['lens','tome'],s:{skill:.2,spell:.2},c:'#60d0ff',big:1,ico:'mirror',cat:'mag'},
  eye:{n:'Око бурі',fee:350,need:['crystal','sage'],s:{mp:260,mpr:4},c:'#3060ff',big:1,ico:'orb',cat:'mag'},
  titan:{n:'Серце титана',fee:450,need:['belt','ring'],s:{hp:460,hprPct:.004},c:'#ff5050',big:1,ico:'heart',cat:'def'},
  aegis:{n:'Кіраса вартового',fee:400,need:['plates','belt'],s:{armor:8,hp:260},c:'#9aa8c0',big:1,ico:'shield',cat:'def'},
  storm:{n:'Буревій',fee:350,need:['gloves','boots'],s:{as:.22,ms:.08},c:'#40c0e0',big:1,ico:'wingboots',cat:'util'},
  // ---- legendary (unique effects in itemfx.js)
  thunder:{n:'Громовий молот',fee:750,need:['storm','sword'],s:{as:.3,dmg:22},fx:'chain',c:'#7ad8ff',big:1,leg:1,ico:'bolt',cat:'atk'},
  inferno:{n:'Пекельний клинок',fee:800,need:['dblade','charm'],s:{dmg:32,crit:.14,critMul:2.5,amp:.06},fx:'burn',c:'#ff6a20',big:1,leg:1,ico:'flame',cat:'atk'},
  cleaver:{n:'Сокира розрубу',fee:700,need:['quake','whet'],s:{aoe:.3,dmg:26,basic:.12,hp:220},fx:'cleave',c:'#e08a40',big:1,leg:1,ico:'axe',cat:'atk'},
  tempest:{n:'Око урагану',fee:800,need:['hunter','katana'],s:{basic:.32,as:.3,crit:.16},fx:'frenzy',c:'#80ffd0',big:1,leg:1,ico:'whirl',cat:'atk'},
  godslayer:{n:'Боговбивця',fee:900,need:['warlord','reaper'],s:{amp:.2,dmg:30,crit:.08,cdr:.06,boss:.3},c:'#ffd040',big:1,leg:1,ico:'sword',cat:'atk'},
  bloodlord:{n:'Корона Кривавого Лорда',fee:800,need:['fang','soul'],s:{vamp:.1,mvamp:.1,dmg:22,skill:.14},fx:'blood',c:'#ff2040',big:1,leg:1,ico:'crown',cat:'atk'},
  crown:{n:'Корона архімага',fee:900,need:['archstaff','wisdom'],s:{skill:.36,cdr:.15,mp:220,mcost:.2},c:'#c890ff',big:1,leg:1,ico:'crown',cat:'mag'},
  doom:{n:'Перст долі',fee:800,need:['prism','tome'],s:{skill:.24,mcrit:.2,mcritMul:2.4},fx:'execute',c:'#ff40c0',big:1,leg:1,ico:'skull',cat:'mag'},
  aether:{n:'Ефірне серце',fee:800,need:['mirror','eye'],s:{skill:.26,spell:.3,mp:320,mpr:3},fx:'aether',c:'#80e8ff',big:1,leg:1,ico:'aethr',cat:'mag'},
  titanplate:{n:'Плита безсмертного',fee:900,need:['aegis','titan'],s:{armor:14,hp:700,hprPct:.004},fx:'aegis',c:'#ffe08a',big:1,leg:1,ico:'plate2',cat:'def'}
};
/* unique effects, as the shop and tooltips describe them */
const ITEM_FX={chain:{n:'Ланцюгова блискавка',d:'Кожна третя базова атака, що влучила, б’є блискавкою ще до 4 ворогів поруч — 70% урону кожному.'},
  burn:{n:'Пекельний вогонь',d:'Базові атаки підпалюють: 30% урону за секунду протягом 3 с.'},
  cleave:{n:'Розруб',d:'Базові атаки зачіпають ворогів у радіусі 2.5 м від цілі — 50% урону.'},
  frenzy:{n:'Буря ударів',d:'Кожне влучання базовою атакою дає +3% швидкості атаки на 3 с, до +30%.'},
  blood:{n:'Спрага',d:'Вампіризм лікує вдвічі більше за секунду (межа лікування подвоєна).'},
  execute:{n:'Вирок',d:'Скіли завдають +35% урону ворогам, у яких менше 40% здоров’я.'},
  aether:{n:'Ефірний потік',d:'Кожен скіл лікує 3% здоров’я і повертає 4% мани.'},
  aegis:{n:'Безсмертя',d:'Раз за локацію смертельний удар не вбиває: лишаєшся з 40% здоров’я і на 1.5 с невразливий.'}};
const COMPS=['sword','whet','gloves','bandit','blood','heavy','charm','tome','focus','leech','crystal','sage','lens','rune','belt','plates','ring','boots'];
const RECIPES=['fang','dblade','katana','hunter','warlord','reaper','quake','wisdom','archstaff','prism','soul','mirror','eye','titan','aegis','storm'];
const LEGENDS=['thunder','inferno','cleaver','tempest','godslayer','bloodlord','crown','doom','aether','titanplate'];
const CONSUM=[
  {id:'pot',n:'Зілля лікування',d:'Повністю відновлює здоров’я і ману',p:75,f:()=>{P.hp=P.maxHp;P.mana=P.maxMana},c:'#ff4060',ico:'potion'},
  {id:'elixA',n:'Еліксир сили',d:'+20% до всього урону до кінця наступної локації',p:180,f:()=>{P.elix=Object.assign(P.elix||{},{amp:1})},c:'#ff8a30',ico:'potion'},
  {id:'elixD',n:'Еліксир стійкості',d:'−20% отриманого урону до кінця наступної локації',p:160,f:()=>{P.elix=Object.assign(P.elix||{},{def:1})},c:'#60a0ff',ico:'potion'},
  {id:'life',n:'Серце фенікса',d:'+1 життя (максимум 2 покупки)',p:520,max:2,f:()=>S.lives++,c:'#ff9a30',ico:'feather'}
];
const pc=v=>Math.round(v*100);
const STAT_TXT={dmg:v=>'+'+v+' урону',amp:v=>'+'+pc(v)+'% до всього урону',skill:v=>'+'+pc(v)+'% урону скілів',basic:v=>'+'+pc(v)+'% урону базових атак',boss:v=>'+'+pc(v)+'% урону по босах і міні-босах',
  as:v=>'+'+pc(v)+'% шв. атаки',hp:v=>'+'+v+' здоров’я',mp:v=>'+'+v+' мани',hpr:v=>'+'+v+' здоров’я/с',mpr:v=>'+'+v+' мани/с',
  crit:v=>'+'+pc(v)+'% шансу криту',critMul:v=>'крит ×'+v,vamp:v=>pc(v)+'% вампіризму',armor:v=>'+'+v+' броні',ms:v=>'+'+pc(v)+'% шв. руху',cdr:v=>'−'+pc(v)+'% перезарядки',
  hprPct:v=>'+'+(v*100).toFixed(1)+'% здоров’я/с',aoe:v=>'+'+pc(v)+'% площі атак',spell:v=>'+'+pc(v)+'% площі скілів',mvamp:v=>pc(v)+'% маг. вампіризму',mcrit:v=>'+'+pc(v)+'% маг. криту',mcritMul:v=>'маг. крит ×'+v,
  mcost:v=>'−'+pc(v)+'% мани на скіли'};
const statLine=it=>Object.entries(it.s).map(([k,v])=>STAT_TXT[k]?STAT_TXT[k](v):'').filter(Boolean).join(', ');
/* full price; the price still to pay with what is in the bag (parts of parts count too) */
function itemCost(id){const it=ITEM[id];if(!it.need)return it.p;return it.fee+it.need.reduce((a,c)=>a+itemCost(c),0)}
function missingCost(id,inv){inv=inv||P.items.slice();const it=ITEM[id];let cost=it.fee;
  for(const c of it.need){const i=inv.indexOf(c);if(i>=0){inv.splice(i,1);continue}
    if(ITEM[c].need){const r=missingCost(c,inv);cost+=r.cost;inv=r.inv}else cost+=ITEM[c].p}
  return {cost,inv}}
const itemTier=id=>{const it=ITEM[id];if(!it)return 0;if(it.relic)return 4;if(it.leg||(it.need&&it.need.some(c=>ITEM[c]&&ITEM[c].need)))return 3;if(it.need)return 2;return it.p>=1500?3:1};
const TIER_N=['','Частина','Збірний предмет','Легендарний предмет','Реліквія'];
function buyItem(id){
  const it=ITEM[id];if(!it)return;
  if(!it.need){if(P.items.length>=6)return shopMsg('Інвентар повний (6 слотів). Продай щось.');if(S.gold<it.p)return shopMsg('Не вистачає золота');S.gold-=it.p;P.items.push(id)}
  else{const {cost,inv}=missingCost(id);if(S.gold<cost)return shopMsg('Не вистачає золота: треба ще ● '+(cost-S.gold));if(inv.length>=6)return shopMsg('Інвентар повний (6 слотів)');S.gold-=cost;P.items=inv.concat(id);SFX.cap();shopFlash(id)}
  SFX.buy();computeStats();renderShop();updateHud();
}
function sellItem(i){const id=P.items[i];if(!id)return;S.gold+=Math.floor(itemCost(id)*.5);P.items.splice(i,1);SFX.coin();computeStats();renderShop();updateHud()}
let shopMsgT;function shopMsg(t){const e=$('shopMsg');e.textContent=t;clearTimeout(shopMsgT);shopMsgT=setTimeout(()=>e.textContent='',2600)}
const svgIco=(ico,c,sz,big)=>`<span class="iic${big?' big':''}" style="--c:${c}${sz?';width:'+sz+'px;height:'+sz+'px':''}"><svg viewBox="0 0 24 24">${ICO[ico]||ICO.orb}</svg></span>`;
const icon=(id,sz)=>{const it=ITEM[id];return svgIco(it.ico,it.c,sz,it.big)};

/* ---------- the shop, laid out like a MOBA shop: tabs, a grid of items, a tooltip on hover, the bag on the right */
const SHOP={tab:'parts',hover:null,pin:null};
const SHOP_TABS=[['parts','Частини'],['rec','Збірні'],['leg','Легендарні'],['cons','Витратне']];
const SHOP_CATS=[['atk','Атака'],['mag','Магія'],['def','Захист'],['util','Корисне']];
function shopLists(){const comps=COMPS.filter(id=>ITEM[id]&&itemTier(id)===1),rec=RECIPES.filter(id=>ITEM[id]),leg=LEGENDS.filter(id=>ITEM[id]);
  for(const id of COMPS)if(ITEM[id]&&itemTier(id)===3&&!leg.includes(id))leg.push(id);return {comps,rec,leg}}
const usedIn=id=>Object.keys(ITEM).filter(k=>ITEM[k].need&&ITEM[k].need.includes(id));
function tileHtml(id){const it=ITEM[id],full=itemCost(id),miss=it.need?missingCost(id).cost:full,own=P.items.includes(id),ready=it.need&&miss<full,poor=S.gold<miss;
  return `<button class="stile${poor?' poor':''}${ready?' ready':''}${own?' own':''}" data-buy="${id}" data-tip="${id}">${icon(id,46)}<em>● ${miss}</em></button>`}
function renderShop(){
  $('shopGold').textContent='● '+S.gold;
  const {comps,rec,leg}=shopLists();
  $('shopTabs').innerHTML=SHOP_TABS.map(([k,n])=>`<button class="stab${SHOP.tab===k?' on':''}" data-tab="${k}">${n}</button>`).join('');
  let g='';
  if(SHOP.tab==='parts'){for(const [c,n] of SHOP_CATS){const L=comps.filter(id=>(ITEM[id].cat||'util')===c);if(L.length)g+=`<h4>${n}</h4><div class="sgrid">${L.map(tileHtml).join('')}</div>`}}
  else if(SHOP.tab==='rec'){for(const [c,n] of SHOP_CATS){const L=rec.filter(id=>(ITEM[id].cat||'util')===c);if(L.length)g+=`<h4>${n}</h4><div class="sgrid">${L.map(tileHtml).join('')}</div>`}}
  else if(SHOP.tab==='leg'){g+=`<h4>Легендарні — кожен має унікальну силу</h4><div class="sgrid">${leg.map(tileHtml).join('')}</div>`}
  else{g+=`<h4>Витратне</h4><div class="scons">${CONSUM.map((c,i)=>{const lv=P.lvls[c.id]||0,maxed=c.max&&lv>=c.max,act=c.id.startsWith('elix')&&P.elix&&P.elix[c.id==='elixA'?'amp':'def'];
    return `<button class="row" data-cons="${i}" ${maxed||act||S.gold<c.p?'data-poor':''}>${svgIco(c.ico,c.c)}<span><b>${c.n}</b><small>${c.d}</small></span><em>${maxed?'максимум':act?'уже діє':'● '+c.p}</em></button>`}).join('')}</div>`}
  $('shopGrid').innerHTML=g;
  let inv='';for(let i=0;i<6;i++){const id=P.items[i];inv+=id?`<button class="slotI" data-sell="${i}" data-tip="${id}" data-tipsell="${i}">${icon(id,40)}<small>● ${Math.floor(itemCost(id)*.5)}</small></button>`:`<div class="slotI empty">порожньо</div>`}
  $('invList').innerHTML=inv;
  renderTip(SHOP.pin||SHOP.hover);
}
function partTree(id,own,depth){const it=ITEM[id];if(!it.need)return '';return `<div class="tree d${depth}">${it.need.map(c=>{const i=own.indexOf(c),has=i>=0;if(has)own.splice(i,1);
    return `<div class="tnode${has?' ok':''}">${icon(c,26)}<span>${ITEM[c].n}<small>${has?'є в сумці':'● '+itemCost(c)}</small></span></div>${!has&&ITEM[c].need?partTree(c,own,depth+1):''}`}).join('')}<div class="tnode fee"><span class="feei">✦</span><span>Рецепт<small>● ${it.fee}</small></span></div></div>`}
function renderTip(id,sell){const box=$('shopTip');if(!box)return;
  if(!id||!ITEM[id]){box.innerHTML=`<div class="tipHint"><b>Наведи на предмет</b><span>Тут з’являться його характеристики, з чого він складається і у що входить. Клік — купити. Клік по предмету в сумці — продати за половину ціни.</span></div>`;return}
  const it=ITEM[id],t=itemTier(id),full=itemCost(id),miss=it.need?missingCost(id).cost:full,fx=it.fx&&ITEM_FX[it.fx];
  const ups=usedIn(id).filter(k=>ITEM[k]);
  box.innerHTML=`<div class="tipHead">${icon(id,54)}<div><b style="color:${it.c}">${it.n}</b><span class="tier t${t}">${TIER_N[t]}</span></div><em>● ${sell!=null?Math.floor(full*.5):miss}${sell==null&&miss<full?`<small>повна ціна ● ${full}</small>`:''}${sell!=null?'<small>ціна продажу</small>':''}</em></div>
    <ul class="tipStats">${Object.entries(it.s).map(([k,v])=>STAT_TXT[k]?`<li>${STAT_TXT[k](v)}</li>`:'').join('')}</ul>
    ${fx?`<div class="tipFx"><b>${fx.n}</b><span>${fx.d}</span></div>`:''}
    ${it.need?`<div class="tipSub">Складається з:</div>${partTree(id,P.items.slice(),0)}`:''}
    ${ups.length?`<div class="tipSub">Входить у:</div><div class="tipUps">${ups.map(k=>`<button class="upI" data-tip="${k}" data-buy="${k}" title="${ITEM[k].n}">${icon(k,30)}</button>`).join('')}</div>`:''}
    <div class="tipFoot">${sell!=null?'Клік — продати':S.gold>=miss?(it.need&&miss<full?'Клік — зібрати':'Клік — купити'):'Не вистачає ● '+(miss-S.gold)}</div>`}
function shopFlash(id){const t=document.querySelector(`#invList [data-tip="${id}"]`);if(t){t.classList.add('flash');setTimeout(()=>t.classList.remove('flash'),600)}}
$('shop').addEventListener('click',e=>{
  const tb=e.target.closest('[data-tab]');if(tb){SHOP.tab=tb.dataset.tab;SHOP.pin=null;renderShop();return}
  const b=e.target.closest('[data-buy],[data-sell],[data-cons]');if(!b)return;
  if(b.dataset.buy)buyItem(b.dataset.buy);
  else if(b.dataset.sell!=null){SHOP.hover=null;sellItem(+b.dataset.sell)}
  else{const c=CONSUM[+b.dataset.cons],lv=P.lvls[c.id]||0;if(c.max&&lv>=c.max)return;if(c.id.startsWith('elix')&&P.elix&&P.elix[c.id==='elixA'?'amp':'def'])return shopMsg('Цей еліксир уже діє');if(S.gold<c.p)return shopMsg('Не вистачає золота');S.gold-=c.p;P.lvls[c.id]=lv+1;c.f();SFX.buy();renderShop();updateHud()}
});
$('shop').addEventListener('pointerover',e=>{const t=e.target.closest('[data-tip]');if(!t)return;const id=t.dataset.tip;if(SHOP.hover===id&&!t.dataset.tipsell)return;SHOP.hover=id;renderTip(id,t.dataset.tipsell!=null?+t.dataset.tipsell:null)});
function openShop(){S.shop=true;SHOP.hover=null;SHOP.pin=null;renderShop();$('shop').classList.add('on')}
function closeShop(){S.shop=false;$('shop').classList.remove('on');last=performance.now()}
$('shopClose').onclick=closeShop;
function renderInvHud(){$('invHud').innerHTML=P.items.map(id=>icon(id,26)).join('')}
