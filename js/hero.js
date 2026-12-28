// Hero equipment catalog (data-driven; add items here + image in hero/ to expand).
// slot: right/left/head/body/pet. Body+head are whole-outfit images (49). route: knight/mage/pet.
// reqLevel: must have beaten AI at this level. reqSolved: cumulative puzzles solved.
window.HERO_ITEMS=[
 // Knight right hand: 6 sword tiers
 {id:'sword_wood',slot:'right',route:'knight',price:80,reqLevel:0,zh:'木劍',en:'Wooden Sword'},
 {id:'sword_iron',slot:'right',route:'knight',price:300,reqLevel:2,zh:'鐵劍',en:'Iron Sword'},
 {id:'sword_steel',slot:'right',route:'knight',price:600,reqLevel:4,zh:'鋼劍',en:'Steel Sword'},
 {id:'sword_gold',slot:'right',route:'knight',price:1000,reqLevel:6,zh:'金劍',en:'Golden Sword'},
 {id:'sword_dragon',slot:'right',route:'knight',price:2000,reqLevel:8,zh:'龍鱗劍',en:'Dragon Sword'},
 {id:'sword_holy',slot:'right',route:'knight',price:4000,reqLevel:10,zh:'傳說聖劍',en:'Holy Sword'},
 // Knight left hand
 {id:'shield_leather',slot:'left',route:'knight',price:100,reqLevel:0,zh:'皮盾',en:'Leather Shield'},
 {id:'shield_iron',slot:'left',route:'knight',price:350,reqLevel:3,zh:'鐵盾',en:'Iron Shield'},
 {id:'shield_knight',slot:'left',route:'knight',price:700,reqLevel:6,zh:'騎士盾',en:'Knight Shield'},
 // Knight head
 {id:'cap_cloth',slot:'head',route:'knight',price:60,reqLevel:0,zh:'布帽',en:'Cloth Cap'},
 {id:'helm_iron',slot:'head',route:'knight',price:300,reqLevel:3,zh:'鐵盔',en:'Iron Helmet'},
 {id:'helm_knight',slot:'head',route:'knight',price:800,reqLevel:6,zh:'騎士盔',en:'Knight Helmet'},
 // Knight body + cape
 {id:'armor_leather',slot:'body',route:'knight',price:200,reqLevel:1,zh:'皮甲',en:'Leather Armor'},
 {id:'armor_chain',slot:'body',route:'knight',price:800,reqLevel:5,zh:'鎖子甲',en:'Chainmail Armor'},
 {id:'armor_dragon',slot:'body',route:'knight',price:2000,reqLevel:8,zh:'龍鱗甲',en:'Dragon Armor'},
 // Mage right hand: 4 staff tiers
 {id:'staff_apprentice',slot:'right',route:'mage',price:150,reqSolved:0,zh:'學徒法杖',en:'Apprentice Staff'},
 {id:'staff_crystal',slot:'right',route:'mage',price:700,reqSolved:150,zh:'水晶法杖',en:'Crystal Staff'},
 {id:'staff_star',slot:'right',route:'mage',price:2000,reqSolved:300,zh:'星辰法杖',en:'Star Staff'},
 {id:'staff_legend',slot:'right',route:'mage',price:3500,reqSolved:500,zh:'傳說法杖',en:'Legendary Staff'},
 // Mage left/head/body/cape
 {id:'book_magic',slot:'left',route:'mage',price:100,reqSolved:0,zh:'魔法書',en:'Magic Book'},
 {id:'orb_crystal',slot:'left',route:'mage',price:400,reqSolved:50,zh:'水晶球',en:'Crystal Orb'},
 {id:'orb_star',slot:'left',route:'mage',price:900,reqSolved:300,zh:'星辰水晶球',en:'Star Crystal Orb'},
 {id:'hat_apprentice',slot:'head',route:'mage',price:60,reqSolved:0,zh:'學徒帽',en:'Apprentice Hat'},
 {id:'hat_mage',slot:'head',route:'mage',price:300,reqSolved:50,zh:'法師帽',en:'Mage Hat'},
 {id:'hat_star',slot:'head',route:'mage',price:800,reqSolved:300,zh:'星空法師帽',en:'Starry Wizard Hat'},
 {id:'robe_apprentice',slot:'body',route:'mage',price:150,reqSolved:0,zh:'學徒法袍',en:'Apprentice Robe'},
 {id:'robe_mage',slot:'body',route:'mage',price:600,reqSolved:150,zh:'法師袍',en:'Mage Robe'},
 {id:'robe_star',slot:'body',route:'mage',price:1800,reqSolved:500,zh:'星空法袍',en:'Starry Robe'},
 // Pets
 {id:'pet_cat',slot:'pet',route:'pet',price:200,zh:'小貓',en:'Kitten'},
 {id:'pet_owl',slot:'pet',route:'pet',price:500,zh:'貓頭鷹',en:'Owl'},
 {id:'pet_dragon',slot:'pet',route:'pet',price:1200,reqSolved:100,zh:'小龍',en:'Baby Dragon'},
 {id:'pet_unicorn',slot:'pet',route:'pet',price:2500,reqSolved:300,zh:'獨角獸',en:'Unicorn'}
];
window.HERO_SETS=[
 {id:'knight1',route:'knight',tier:1,items:['sword_wood','shield_leather','cap_cloth','armor_leather'],zh:'見習騎士',en:'Knight Squire'},
 {id:'knight2',route:'knight',tier:2,items:['sword_steel','shield_iron','helm_iron','armor_chain'],zh:'精英騎士',en:'Elite Knight'},
 {id:'knight3',route:'knight',tier:3,items:['sword_gold','shield_knight','helm_knight','armor_chain'],zh:'屠龍騎士',en:'Dragon Knight'},
 {id:'mage1',route:'mage',tier:1,items:['staff_apprentice','book_magic','hat_apprentice','robe_apprentice'],zh:'學徒法師',en:'Apprentice Mage'},
 {id:'mage2',route:'mage',tier:2,items:['staff_crystal','orb_crystal','hat_mage','robe_mage'],zh:'大法師',en:'Archmage'},
 {id:'mage3',route:'mage',tier:3,items:['staff_star','orb_star','hat_star','robe_star'],zh:'傳奇法師',en:'Legendary Mage'}
];
window.HERO_BODIES={none:64.1,armor_leather:64.2,armor_chain:67.0,armor_dragon:80.7,robe_apprentice:64.2,robe_mage:70.9,robe_star:69.4};
window.HERO_BODY_IMG=function(body,head){body=body||'none';head=head||'none';return 'body_'+body+(head==='none'?'':'_'+head)};
window.HERO_CAPE_REFUND={cape_red:500,cape_star:600};
// Layer anchors on hero stage (percent of stage; stage aspect 78/108).
// w: width %, cx: center x %, y: anchor y % (top edge, or bottom edge if anchor:'bottom')
window.HERO_ANCHORS={
 cape:{w:72,cx:50,y:31,z:1},
 base:{w:62.4,cx:50,y:3.7,z:2},
 body:{w:59,cx:50,y:31.5,z:3},
 robe:{w:64,cx:50,y:30.6,z:3},
 head:{w:35,cx:50,y:22.4,z:5,anchor:'bottom'},
 hat:{w:64,cx:50,y:22,z:5,anchor:'bottom'},
 helmKnight:{w:34.6,cx:50,y:36.6,z:5,anchor:'bottom'},
 right:{w:24.4,cx:19.2,y:79.6,z:4,anchor:'bottom',rot:8},
 staff:{w:21.8,cx:19.2,y:79.6,z:4,anchor:'bottom',rot:8},
 left:{w:38.5,cx:83.3,y:48.1,z:4},
 orb:{w:29.5,cx:84.6,y:44.4,z:4},
 pet:{w:32,cx:82,y:97.2,z:6,anchor:'bottom'}
};
// Per-item anchors verified by PIL composite check (2026-12-27): sword/staff grip in right hand,
// blade tilts outward (rot negative), hats above eyes, body gear fits torso.
window.HERO_ITEM_ANCHORS={
 sword_wood:{w:20,cx:20.5,y:71.4,z:4,anchor:'bottom',rot:-7},
 sword_iron:{w:20,cx:20.5,y:71.1,z:4,anchor:'bottom',rot:-7},
 sword_steel:{w:23,cx:20.5,y:70.6,z:4,anchor:'bottom',rot:-7},
 sword_gold:{w:26,cx:20.5,y:71.1,z:4,anchor:'bottom',rot:-7},
 sword_dragon:{w:27,cx:20.5,y:71.7,z:4,anchor:'bottom',rot:-7},
 sword_holy:{w:25,cx:20.5,y:71.3,z:4,anchor:'bottom',rot:-7},
 staff_apprentice:{w:23,cx:21.5,y:97,z:4,anchor:'bottom',rot:-4},
 staff_crystal:{w:25,cx:21.5,y:97,z:4,anchor:'bottom',rot:-4},
 staff_star:{w:31,cx:21.5,y:97,z:4,anchor:'bottom',rot:-4},
 staff_legend:{w:28,cx:21.5,y:97,z:4,anchor:'bottom',rot:-4},
 shield_leather:{w:33,cx:79,y:42.3,z:4},
 shield_iron:{w:33,cx:79,y:42.3,z:4},
 shield_knight:{w:33,cx:79,y:42.3,z:4},
 book_magic:{w:30,cx:79,y:45,z:4,rot:-8},
 orb_crystal:{w:27,cx:80.5,y:37.9,z:4},
 orb_star:{w:29,cx:80.5,y:37.9,z:4},
 pet_cat:{w:34,cx:82,y:98.5,z:7,anchor:'bottom'},
 pet_owl:{w:34,cx:82,y:98.5,z:7,anchor:'bottom'},
 pet_dragon:{w:34,cx:82,y:98.5,z:7,anchor:'bottom'},
 pet_unicorn:{w:34,cx:82,y:98.5,z:7,anchor:'bottom'}
};
window.HERO_QUESTS=[
 {id:'q_solve1',coins:50,check:'solved>=1',zh:'解開第 1 題',en:'Solve your 1st puzzle'},
 {id:'q_solve5',coins:50,check:'solved>=5',zh:'累計解 5 題',en:'Solve 5 puzzles'},
 {id:'q_solve10',coins:80,check:'solved>=10',zh:'累計解 10 題',en:'Solve 10 puzzles'},
 {id:'q_solve20',coins:100,check:'solved>=20',zh:'累計解 20 題',en:'Solve 20 puzzles'},
 {id:'q_win1',coins:80,check:'wins>=1',zh:'贏第 1 局 AI',en:'Win your 1st AI game'},
 {id:'q_games3',coins:40,check:'games>=3',zh:'跟 AI 下完 3 局',en:'Finish 3 AI games'},
 {id:'q_buy1',coins:50,check:'owned>=1',zh:'買第 1 件裝備',en:'Buy your 1st item'}
];
window.HERO_MILESTONES=[
 {id:'m_games10',coins:50,check:'games>=10',zh:'累計下完 10 局',en:'Finish 10 games'},
 {id:'m_games50',coins:100,check:'games>=50',zh:'累計下完 50 局',en:'Finish 50 games'},
 {id:'m_games100',coins:200,check:'games>=100',zh:'累計下完 100 局',en:'Finish 100 games'},
 {id:'m_solved100',coins:100,check:'solved>=100',zh:'累計解 100 題',en:'Solve 100 puzzles'},
 {id:'m_solved300',coins:200,check:'solved>=300',zh:'累計解 300 題',en:'Solve 300 puzzles'},
 {id:'m_solved600',coins:400,check:'solved>=600',zh:'累計解 600 題',en:'Solve 600 puzzles'},
 {id:'m_streak3',coins:50,check:'streak>=3',zh:'連續玩 3 天',en:'Play 3 days in a row'},
 {id:'m_streak7',coins:150,check:'streak>=7',zh:'連續玩 7 天',en:'Play 7 days in a row'}
];
