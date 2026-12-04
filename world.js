/* Eclipse Frontier — world data: 4 regions, 40 maps, ~100 monsters (generated from tables). window.WORLD
   Monster stats follow level curves (hp/atk/def/exp/zeny) with per-archetype multipliers; sprites are archetype + palette shift. */
(function () {
  const REGIONS = [
    { id: 'plains', n: 'ที่ราบเอคลิปส์', lv: [1, 17], c: '#7bd88f' }, { id: 'dusk', n: 'ป่าสนธยา', lv: [16, 33], c: '#9a7bd8' },
    { id: 'sun', n: 'ทะเลทรายสุริยันและภูผาน้ำแข็ง', lv: [31, 49], c: '#e8c36a' }, { id: 'abyss', n: 'แดนอเวจีเอ็กไลป์ส', lv: [47, 62], c: '#e0566a' },
  ];
  /* archetype multipliers: hp, atk, def, spd, r(adius), aggro */
  const AR = { jelly: [1, .8, .3, 14, 6, 0], mushroom: [1.1, 1, .5, 16, 7, 40], goblin: [1.1, 1.05, .8, 26, 7, 70], wolf: [1.2, 1.15, .7, 42, 8, 90], skeleton: [1.3, 1.2, 1, 24, 7, 80], bat: [.7, .9, .4, 48, 6, 90],
    spider: [.9, 1.15, .6, 38, 7, 85], golem: [2, 1.1, 1.6, 15, 9, 50], ghost: [.8, 1.2, .3, 30, 7, 80], snake: [.9, 1.1, .6, 30, 7, 70], scorpion: [1.1, 1.2, 1.2, 28, 7, 75], plant: [1.2, .9, .8, 10, 7, 55], imp: [.9, 1.3, .6, 36, 7, 95] };
  // theme: ground colours, speck, grass tuft, path colours, blots (cosmetic pools), decor kinds
  const TH = {
    meadow: { c: ['#4f9a43', '#468c3b'], tuft: '#2f7a2c', path: ['#a78d64', '#9c825a'], blots: [['#4aa3df', 3, 40, 90, 'pond']], dec: [['tree', 3], ['rock', 1], ['flower', 1]] },
    flowers: { c: ['#58a64a', '#4f9a43'], tuft: '#e86aa8', path: ['#a78d64', '#9c825a'], blots: [['#4aa3df', 2, 40, 80, 'pond']], dec: [['tree', 1], ['flower', 4], ['rock', 1]] },
    forest: { c: ['#3a7a3a', '#337033'], tuft: '#255a25', path: ['#7a6446', '#6e5a3e'], blots: [['#2f6a8a', 2, 40, 70, 'pond']], dec: [['tree', 5], ['rock', 1]] },
    hills: { c: ['#6b9a4a', '#628f43'], tuft: '#4a7a30', path: ['#a08a64', '#948058'], blots: [['#8a8a94', 5, 30, 70, 'rockfield']], dec: [['rock', 3], ['tree', 2]] },
    swamp: { c: ['#3c6a4a', '#35604a'], tuft: '#7a9a3a', path: ['#5a5a3a', '#4e4e34'], blots: [['#2a5a50', 7, 50, 120, 'pond'], ['#5a7a2a', 4, 30, 70, 'pond']], dec: [['deadtree', 3], ['bigshroom', 1], ['rock', 1]] },
    farm: { c: ['#8a9a4a', '#82924a'], tuft: '#c8b040', path: ['#a58a5a', '#9a8050'], blots: [['#6a5a30', 6, 40, 90, 'patch']], dec: [['tree', 1], ['rock', 1], ['deadtree', 1], ['flower', 1]] },
    cave: { c: ['#4a4a58', '#444452'], tuft: null, path: ['#5a5a6a', '#505060'], blots: [['#2a2a38', 8, 40, 100, 'patch'], ['#3a5a8a', 2, 30, 60, 'pond']], dec: [['rock', 5], ['crystal', 1]] },
    canyon: { c: ['#a87a54', '#9c6f4c'], tuft: '#7a5a3a', path: ['#c0996a', '#b48e60'], blots: [['#7a5a40', 7, 40, 100, 'patch']], dec: [['rock', 4], ['deadtree', 1]] },
    crypt: { c: ['#3b3a4f', '#34334a'], tuft: null, path: ['#555468', '#4c4b60'], blots: [['#242238', 6, 40, 90, 'patch']], dec: [['grave', 4], ['deadtree', 2], ['rock', 1]] },
    mushroom: { c: ['#5a4a7a', '#524470'], tuft: '#c870d8', path: ['#7a6a8a', '#6e5e80'], blots: [['#3a2a5a', 6, 40, 90, 'patch']], dec: [['bigshroom', 5], ['rock', 1]] },
    ruins: { c: ['#6a6a60', '#625f58'], tuft: '#4a6a3a', path: ['#8a8a7a', '#807f70'], blots: [['#4a4a44', 6, 30, 70, 'patch']], dec: [['pillar', 3], ['rock', 2], ['deadtree', 1]] },
    lake: { c: ['#5a8a9a', '#528090'], tuft: '#a0d8e8', path: ['#8a9aa4', '#7e8e98'], blots: [['#2a5a9a', 6, 70, 150, 'pond']], dec: [['deadtree', 2], ['rock', 2], ['crystal', 1]] },
    shadow: { c: ['#2a3a3a', '#253434'], tuft: '#3a5a5a', path: ['#3a4a4a', '#344444'], blots: [['#101a1a', 7, 40, 100, 'patch']], dec: [['deadtree', 5], ['grave', 1], ['rock', 1]] },
    crystal: { c: ['#4a4a78', '#444470'], tuft: null, path: ['#6a6a98', '#60608e'], blots: [['#8a6ad8', 5, 30, 60, 'patch']], dec: [['crystal', 6], ['rock', 1]] },
    temple: { c: ['#6a5a48', '#625442'], tuft: null, path: ['#8a7a60', '#7e6e56'], blots: [['#4a3a2a', 5, 30, 60, 'patch']], dec: [['pillar', 4], ['rock', 1]] },
    desert: { c: ['#d4b26a', '#cba862'], tuft: '#a07a3a', path: ['#e0c080', '#d4b474'], blots: [['#b8924a', 8, 50, 120, 'patch']], dec: [['cactus', 3], ['rock', 2], ['deadtree', 1]] },
    oasis: { c: ['#d8c27a', '#cfb872'], tuft: '#4a9a3a', path: ['#e0c88a', '#d4bc7e'], blots: [['#3aa8d8', 3, 50, 100, 'pond']], dec: [['palm', 4], ['cactus', 1], ['rock', 1]] },
    tomb: { c: ['#b8985a', '#ae8e52'], tuft: null, path: ['#d0b078', '#c4a46c'], blots: [['#6a5a38', 5, 40, 90, 'patch']], dec: [['pillar', 3], ['rock', 2], ['cactus', 1]] },
    mine: { c: ['#6a5a50', '#62524a'], tuft: null, path: ['#8a7a6a', '#7e6e5e'], blots: [['#3a3028', 6, 40, 90, 'patch']], dec: [['rock', 5], ['crystal', 2]] },
    snow: { c: ['#e4eaf2', '#dae2ec'], tuft: '#b8c8dc', path: ['#c8d4e2', '#bcc8d8'], blots: [['#9ac8e8', 4, 40, 90, 'pond']], dec: [['pine', 5], ['rock', 1]] },
    glacier: { c: ['#b8dcf0', '#acd2ea'], tuft: '#ffffff', path: ['#d8eefa', '#cce4f2'], blots: [['#5a9ad8', 5, 50, 110, 'pond']], dec: [['crystal', 3], ['pine', 2], ['rock', 1]] },
    icecave: { c: ['#7a9ac0', '#7292b8'], tuft: null, path: ['#9ab8d8', '#90b0d0'], blots: [['#4a6a98', 6, 40, 90, 'patch']], dec: [['crystal', 5], ['rock', 2]] },
    fort: { c: ['#7a7a84', '#72727c'], tuft: '#5a6a4a', path: ['#9a9aa4', '#90909a'], blots: [['#5a5a64', 5, 30, 70, 'patch']], dec: [['pillar', 3], ['rock', 2], ['pine', 1]] },
    peak: { c: ['#a8b4c4', '#9eaabc'], tuft: '#ffffff', path: ['#c8d2e0', '#bcc6d6'], blots: [['#7a8aa0', 5, 40, 90, 'patch']], dec: [['pine', 3], ['crystal', 2], ['rock', 2]] },
    lava: { c: ['#4a2a2a', '#442626'], tuft: null, path: ['#6a3a30', '#5e332a'], blots: [['#ff6a1a', 7, 40, 100, 'lava'], ['#2a1414', 4, 30, 70, 'patch']], dec: [['ember', 5], ['deadtree', 1]] },
    volcano: { c: ['#3a2a2e', '#342428'], tuft: null, path: ['#5a3a3a', '#4e3030'], blots: [['#ff5a10', 9, 50, 120, 'lava']], dec: [['ember', 5], ['rock', 2]] },
    hell: { c: ['#4a2a3a', '#442634'], tuft: '#a03a4a', path: ['#6a3a4a', '#5e3442'], blots: [['#a01a2a', 6, 40, 90, 'lava'], ['#1a0a14', 4, 30, 70, 'patch']], dec: [['deadtree', 3], ['grave', 2], ['ember', 2]] },
    bone: { c: ['#6a6458', '#625c50'], tuft: '#d8d4c0', path: ['#8a8470', '#7e7864'], blots: [['#4a4438', 6, 30, 80, 'patch']], dec: [['bones', 5], ['grave', 2], ['deadtree', 1]] },
    tower: { c: ['#2a2a4a', '#262644'], tuft: null, path: ['#4a4a7a', '#424270'], blots: [['#14142a', 5, 40, 80, 'patch']], dec: [['pillar', 4], ['crystal', 2]] },
    abyss: { c: ['#241a3a', '#201634'], tuft: '#6a3aa8', path: ['#3a2a5a', '#34264e'], blots: [['#0a0614', 8, 50, 120, 'patch'], ['#7a3ad8', 3, 30, 50, 'lava']], dec: [['crystal', 3], ['deadtree', 2], ['ember', 1]] },
    void: { c: ['#16122a', '#120e24'], tuft: '#4a2a98', path: ['#2a2048', '#241a40'], blots: [['#000000', 9, 60, 140, 'patch'], ['#a03aff', 4, 30, 60, 'lava']], dec: [['crystal', 4], ['pillar', 2]] },
    gate: { c: ['#2a1a30', '#26162c'], tuft: '#ff3a6a', path: ['#4a2a4a', '#422444'], blots: [['#ff3a6a', 5, 30, 60, 'lava'], ['#0a0410', 5, 50, 100, 'patch']], dec: [['pillar', 4], ['ember', 3], ['crystal', 1]] },
    town: { c: ['#4f8f3f', '#468339'], tuft: '#2f7a2c', path: ['#b59b72', '#a98f66'], blots: [], dec: [['tree', 1]] },
    town2: { c: ['#4a7a4a', '#437043'], tuft: '#2f6a2f', path: ['#a58e6e', '#9a8464'], blots: [], dec: [['tree', 1], ['pine', 1]] },
    town3: { c: ['#d4b26a', '#cba862'], tuft: '#a07a3a', path: ['#e0c080', '#d4b474'], blots: [], dec: [['palm', 1], ['cactus', 1]] },
    town4: { c: ['#3a2a2e', '#342428'], tuft: null, path: ['#6a4a4a', '#5e4040'], blots: [['#ff6a1a', 2, 30, 50, 'lava']], dec: [['ember', 1], ['deadtree', 1]] },
  };
  /* maps: [id, name, region, theme, [w,h], lv0, lv1, element, [[arch,name,hue(deg),el,size] x3], boss?[arch,name,hue,el] , minion arch] */
  const L = [];
  const M = (...a) => L.push(a);
  const big = [3072, 1920], mid = [2560, 1600], arena = [2304, 1440], tn = [1536, 960];
  // ---- region 1: plains ----
  M('town', 'เมืองเอคลิปส์', 0, 'town', tn, 1, 1, 'neutral', null);
  M('field1', 'ทุ่งเจลลี่', 0, 'meadow', big, 1, 5, 'water', [['jelly', 'เจลลี่', 0, 'water', 'small'], ['mushroom', 'เห็ดพิษ', 0, 'earth', 'small'], ['jelly', 'เจลลี่ทอง', 50, 'holy', 'small']], null, null, { jelly: 'jelly', mushroom: 'mushroom', 2: 'jl2' });
  M('flowers', 'ทุ่งดอกไม้', 0, 'flowers', big, 3, 7, 'earth', [['plant', 'ดอกไม้กัดคน', 330, 'earth', 'small'], ['jelly', 'เจลลี่ชมพู', 300, 'water', 'small'], ['bat', 'ผึ้งยักษ์', 50, 'wind', 'small']]);
  M('field2', 'ป่าก็อบลิน', 0, 'forest', big, 6, 10, 'earth', [['goblin', 'ก็อบลิน', 0, 'earth', 'medium'], ['wolf', 'หมาป่า', 0, 'neutral', 'medium'], ['goblin', 'ก็อบลินนักธนู', 40, 'earth', 'medium']]);
  M('wolfhill', 'เนินหมาป่า', 0, 'hills', big, 8, 12, 'neutral', [['wolf', 'หมาป่าเทา', 20, 'neutral', 'medium'], ['wolf', 'หมาป่าไฟ', 180, 'fire', 'medium'], ['goblin', 'ก็อบลินนักรบ', 320, 'earth', 'medium']], ['wolf', 'ฟรอสต์ฟัง ราชาหมาป่า', 200, 'water']);
  M('marsh', 'หนองน้ำเงียบ', 0, 'swamp', big, 10, 13, 'water', [['jelly', 'เจลลี่หนอง', 120, 'water', 'small'], ['snake', 'งูหนอง', 90, 'earth', 'medium'], ['plant', 'ต้นไม้กลืนกิน', 90, 'earth', 'medium']]);
  M('farm', 'ฟาร์มร้าง', 0, 'farm', big, 11, 14, 'earth', [['mushroom', 'เห็ดทุ่งนา', 40, 'earth', 'small'], ['skeleton', 'หุ่นไล่กา', 30, 'neutral', 'medium'], ['wolf', 'หมาจรจัด', 40, 'neutral', 'medium']]);
  M('batcave', 'ถ้ำค้างคาว', 0, 'cave', mid, 12, 15, 'neutral', [['bat', 'ค้างคาว', 270, 'wind', 'small'], ['bat', 'ค้างคาวเลือด', 340, 'neutral', 'small'], ['spider', 'แมงมุมถ้ำ', 260, 'neutral', 'small']]);
  M('canyon1', 'หุบเขาลมกรด', 0, 'canyon', big, 13, 16, 'wind', [['scorpion', 'แมงป่องหิน', 20, 'earth', 'medium'], ['golem', 'หินเดินได้', 30, 'earth', 'large'], ['bat', 'เหยี่ยวพายุ', 190, 'wind', 'small']]);
  M('crypt', 'สุสานราชา', 0, 'crypt', arena, 16, 20, 'undead', [['skeleton', 'โครงกระดูก', 0, 'undead', 'medium'], ['ghost', 'วิญญาณสุสาน', 220, 'undead', 'medium'], ['skeleton', 'โครงกระดูกเกราะ', 220, 'undead', 'medium']], ['lord', 'Crypt Lord', 0, 'undead'], 'skeleton');
  // ---- region 2: dusk ----
  M('dusk_v', 'หมู่บ้านสนธยา', 1, 'town2', tn, 16, 16, 'neutral', null);
  M('duskwood', 'ป่าสนธยา', 1, 'forest', big, 16, 20, 'earth', [['wolf', 'หมาป่าสนธยา', 250, 'dark', 'medium'], ['goblin', 'ก็อบลินป่าลึก', 160, 'earth', 'medium'], ['plant', 'เถาวัลย์กัด', 100, 'earth', 'medium']]);
  M('shroomland', 'ป่าเห็ดยักษ์', 1, 'mushroom', big, 18, 22, 'earth', [['mushroom', 'เห็ดม่วง', 270, 'earth', 'small'], ['mushroom', 'เห็ดสปอร์', 150, 'earth', 'medium'], ['plant', 'ดอกเห็ดเวท', 300, 'earth', 'medium']]);
  M('poison', 'หนองพิษ', 1, 'swamp', big, 20, 24, 'earth', [['snake', 'งูพิษเขียว', 100, 'earth', 'medium'], ['jelly', 'เมือกพิษ', 90, 'earth', 'small'], ['scorpion', 'แมงป่องพิษ', 90, 'earth', 'medium']], ['snake', 'ราชินีงูพิษ', 60, 'earth'], 'snake');
  M('spiderwood', 'ป่าแมงมุม', 1, 'shadow', big, 22, 26, 'earth', [['spider', 'แมงมุมป่า', 280, 'earth', 'medium'], ['spider', 'แมงมุมพิษ', 100, 'earth', 'medium'], ['bat', 'ค้างคาวป่า', 270, 'wind', 'small']]);
  M('ruins1', 'ซากปรักหักพังโบราณ', 1, 'ruins', big, 24, 28, 'neutral', [['golem', 'โกเลมหิน', 30, 'earth', 'large'], ['skeleton', 'ทหารผี', 200, 'undead', 'medium'], ['ghost', 'วิญญาณนักรบ', 200, 'undead', 'medium']]);
  M('spiritlake', 'ทะเลสาบวิญญาณ', 1, 'lake', big, 26, 30, 'water', [['ghost', 'วิญญาณน้ำ', 190, 'water', 'medium'], ['jelly', 'เมือกน้ำแข็ง', 200, 'water', 'small'], ['snake', 'งูทะเลสาบ', 190, 'water', 'medium']]);
  M('forbidden', 'ป่าต้องห้าม', 1, 'shadow', big, 27, 31, 'dark', [['wolf', 'หมาป่าเงา', 260, 'dark', 'medium'], ['imp', 'อิมป์ป่า', 280, 'dark', 'small'], ['plant', 'ต้นไม้อาถรรพ์', 250, 'dark', 'large']]);
  M('crystalcave', 'ถ้ำผลึก', 1, 'crystal', mid, 28, 32, 'neutral', [['golem', 'โกเลมผลึก', 270, 'neutral', 'large'], ['bat', 'ค้างคาวผลึก', 200, 'neutral', 'small'], ['spider', 'แมงมุมแก้ว', 190, 'neutral', 'medium']]);
  M('temple', 'วิหารใต้ดิน', 1, 'temple', arena, 30, 34, 'holy', [['skeleton', 'ผู้พิทักษ์วิหาร', 40, 'undead', 'medium'], ['ghost', 'วิญญาณนักบวช', 50, 'holy', 'medium'], ['golem', 'รูปปั้นเฝ้าวิหาร', 40, 'neutral', 'large']], ['golem', 'พระเจ้าหินแห่งวิหาร', 40, 'neutral'], 'ghost');
  // ---- region 3: sun & ice ----
  M('desert_p', 'ด่านทะเลทราย', 2, 'town3', tn, 31, 31, 'neutral', null);
  M('desert', 'ทะเลทรายสุริยัน', 2, 'desert', big, 31, 35, 'fire', [['scorpion', 'แมงป่องทราย', 40, 'earth', 'medium'], ['snake', 'งูเห่าทราย', 40, 'earth', 'medium'], ['wolf', 'หมาจิ้งจอกทราย', 40, 'earth', 'medium']]);
  M('oasis', 'โอเอซิสเงียบ', 2, 'oasis', big, 33, 37, 'water', [['plant', 'ต้นปาล์มกัด', 100, 'earth', 'large'], ['jelly', 'เมือกโอเอซิส', 170, 'water', 'small'], ['bat', 'นกแร้ง', 40, 'wind', 'medium']]);
  M('tomb', 'สุสานฟาโรห์', 2, 'tomb', mid, 35, 39, 'undead', [['skeleton', 'มัมมี่', 40, 'undead', 'medium'], ['scorpion', 'แมงป่องทอง', 50, 'earth', 'medium'], ['ghost', 'วิญญาณฟาโรห์', 50, 'undead', 'medium']], ['skeleton', 'ฟาโรห์ผู้ตื่นขึ้น', 45, 'undead'], 'skeleton');
  M('minevalley', 'หุบเขาเหมือง', 2, 'mine', mid, 37, 41, 'earth', [['golem', 'โกเลมแร่', 20, 'earth', 'large'], ['goblin', 'ก็อบลินคนงานเหมือง', 20, 'earth', 'medium'], ['bat', 'ค้างคาวเหมือง', 20, 'neutral', 'small']]);
  M('snowmt', 'ภูเขาหิมะ', 2, 'snow', big, 39, 43, 'water', [['wolf', 'หมาป่าหิมะ', 200, 'water', 'medium'], ['goblin', 'ก็อบลินหิมะ', 190, 'water', 'medium'], ['bat', 'นกหิมะ', 190, 'wind', 'small']]);
  M('glacier', 'ธารน้ำแข็ง', 2, 'glacier', big, 41, 45, 'water', [['golem', 'โกเลมน้ำแข็ง', 190, 'water', 'large'], ['ghost', 'วิญญาณน้ำแข็ง', 190, 'water', 'medium'], ['wolf', 'หมาป่าน้ำแข็ง', 190, 'water', 'medium']]);
  M('icecave', 'ถ้ำน้ำแข็ง', 2, 'icecave', mid, 43, 47, 'water', [['spider', 'แมงมุมน้ำแข็ง', 190, 'water', 'medium'], ['bat', 'ค้างคาวน้ำแข็ง', 190, 'water', 'small'], ['golem', 'ก้อนน้ำแข็งเดินได้', 190, 'water', 'large']]);
  M('fortress', 'ป้อมปราการร้าง', 2, 'fort', big, 44, 48, 'neutral', [['skeleton', 'ทหารป้อม', 220, 'undead', 'medium'], ['golem', 'หุ่นเกราะ', 230, 'neutral', 'large'], ['imp', 'อิมป์ป้อม', 250, 'dark', 'small']]);
  M('godpeak', 'ยอดเขาเทพเจ้า', 2, 'peak', arena, 46, 50, 'holy', [['bat', 'นกเทพ', 50, 'holy', 'medium'], ['golem', 'ผู้พิทักษ์ยอดเขา', 200, 'holy', 'large'], ['ghost', 'วิญญาณเทวา', 55, 'holy', 'medium']], ['golem', 'ไททันแห่งยอดเขา', 195, 'water'], 'bat');
  // ---- region 4: abyss ----
  M('front', 'ค่ายแนวหน้า', 3, 'town4', tn, 47, 47, 'neutral', null);
  M('lavaland', 'ทุ่งลาวา', 3, 'lava', big, 47, 51, 'fire', [['imp', 'อิมป์ไฟ', 0, 'fire', 'small'], ['golem', 'โกเลมลาวา', 10, 'fire', 'large'], ['scorpion', 'แมงป่องลาวา', 10, 'fire', 'medium']]);
  M('volcano', 'ภูเขาไฟคำราม', 3, 'volcano', big, 49, 53, 'fire', [['wolf', 'หมาป่าเพลิง', 5, 'fire', 'medium'], ['bat', 'นกฟีนิกซ์น้อย', 15, 'fire', 'medium'], ['golem', 'หินหลอมเหลว', 15, 'fire', 'large']], ['wolf', 'เซอร์เบอรัสไฟ', 5, 'fire'], 'imp');
  M('shadowwood', 'ป่าเงามืด', 3, 'shadow', big, 51, 55, 'dark', [['ghost', 'เงาอำมหิต', 270, 'dark', 'medium'], ['wolf', 'หมาป่าความมืด', 270, 'dark', 'medium'], ['plant', 'ต้นไม้ดูดวิญญาณ', 270, 'dark', 'large']]);
  M('hellswamp', 'หนองนรก', 3, 'hell', big, 53, 56, 'dark', [['snake', 'งูนรก', 340, 'dark', 'medium'], ['imp', 'ปีศาจหนอง', 340, 'dark', 'small'], ['jelly', 'เมือกนรก', 340, 'dark', 'small']]);
  M('boneland', 'แดนกระดูก', 3, 'bone', big, 54, 58, 'undead', [['skeleton', 'ทหารกระดูกดำ', 270, 'undead', 'medium'], ['skeleton', 'อัศวินกระดูก', 350, 'undead', 'large'], ['ghost', 'วิญญาณพยาบาท', 280, 'undead', 'medium']], ['skeleton', 'ราชากระดูกอเวจี', 280, 'undead'], 'skeleton');
  M('darktower', 'หอคอยมืด', 3, 'tower', mid, 56, 59, 'dark', [['imp', 'ผู้ใช้เวทมืด', 270, 'dark', 'medium'], ['golem', 'ผู้พิทักษ์หอคอย', 260, 'dark', 'large'], ['bat', 'อสูรปีก', 280, 'dark', 'medium']]);
  M('abysscastle', 'ปราสาทอเวจี', 3, 'abyss', big, 57, 60, 'dark', [['skeleton', 'ทหารปราสาท', 290, 'dark', 'large'], ['ghost', 'วิญญาณอเวจี', 290, 'dark', 'medium'], ['imp', 'ปีศาจอเวจี', 300, 'dark', 'medium']]);
  M('voidrift', 'รอยแยกว่างเปล่า', 3, 'void', big, 58, 61, 'dark', [['ghost', 'เงาว่างเปล่า', 260, 'dark', 'medium'], ['spider', 'แมงมุมมิติ', 270, 'dark', 'large'], ['imp', 'ปีศาจมิติ', 270, 'dark', 'medium']]);
  M('eclipsegate', 'ประตูเอ็กไลป์ส', 3, 'gate', arena, 60, 63, 'dark', [['imp', 'ผู้เฝ้าประตู', 340, 'dark', 'large'], ['skeleton', 'ทหารสุริยุปราคา', 330, 'dark', 'large'], ['ghost', 'ผู้ถูกสาป', 320, 'dark', 'medium']], ['imp', 'เอ็กไลป์ส ราชาแห่งความมืด', 320, 'dark'], 'ghost');

  const hpF = lv => 30 + 2.4 * Math.pow(lv, 2.3), atkF = lv => 8 + 1.9 * Math.pow(lv, 1.45), defF = lv => Math.min(50, lv * .85), expF = lv => Math.round(1.6 * Math.pow(lv, 1.5) + 6), zF = lv => Math.round(4 + lv * 1.6 + lv * lv * .05);
  const MON = {}, MAPS = {}, ORDER = []; const seenK = {};
  const mkMon = (key, arch, name, hue, el, size, lv, boss) => { const a = AR[arch] || AR.goblin;
    MON[key] = { n: name, lv, hp: Math.round(hpF(lv) * a[0] * (boss ? 5 : 1)), atk: Math.round(atkF(lv) * a[1] * (boss ? 1.7 : 1)), def: Math.round(defF(lv) * a[2] * (boss ? .8 : 1)), exp: Math.round(expF(lv) * (boss ? 14 : 1) * (size === 'large' ? 1.4 : 1)), zeny: Math.round(zF(lv) * (boss ? 25 : 1)), spd: a[3], r: boss ? 15 : a[4], aggro: boss ? 120 : a[5], card: boss ? .12 : Math.max(.012, .05 - lv * .0007), el, size: boss ? 'large' : size, arch, hue, boss: !!boss }; };
  // keep legacy monster keys/stats for the original six
  const LEG = { jelly: ['jelly', 'เจลลี่', 0, 'water', 'small', 1], mushroom: ['mushroom', 'เห็ดพิษ', 0, 'earth', 'small', 4], goblin: ['goblin', 'ก็อบลิน', 0, 'earth', 'medium', 8], wolf: ['wolf', 'หมาป่า', 0, 'neutral', 'medium', 12], skeleton: ['skeleton', 'โครงกระดูก', 0, 'undead', 'medium', 16] };
  L.forEach((a, mi) => { const [id, n, rg, th, sz, lv0, lv1, el, mons, boss, minion] = a, T = TH[th], town = !mons;
    const d = { id, n, region: rg, theme: th, w: sz[0], h: sz[1], lv0, lv1, rec: town ? 'ปลอดภัย' : `Lv ${lv0}-${lv1}${boss ? ' · บอส' : ''}`, c: T.c, mons: [], portals: [], town, idx: mi, boss: null };
    if (!town) { mons.forEach((m, i) => { const lv = Math.round(lv0 + (lv1 - lv0) * (mons.length > 1 ? i / (mons.length - 1) : 0)); let key = m[0] === 'jelly' && m[1] === 'เจลลี่' ? 'jelly' : m[0] === 'mushroom' && m[1] === 'เห็ดพิษ' && id === 'field1' ? 'mushroom' : m[0] === 'goblin' && m[1] === 'ก็อบลิน' ? 'goblin' : m[0] === 'wolf' && m[1] === 'หมาป่า' ? 'wolf' : m[0] === 'skeleton' && m[1] === 'โครงกระดูก' ? 'skeleton' : id + '_' + i;
        if (!MON[key]) { mkMon(key, m[0], m[1], m[2], m[3], m[4], lv, false); if (LEG[key]) { Object.assign(MON[key], { lv: LEG[key][5] }); const lv2 = LEG[key][5], a2 = AR[m[0]]; Object.assign(MON[key], { hp: Math.round(hpF(lv2) * a2[0]), atk: Math.round(atkF(lv2) * a2[1]), def: Math.round(defF(lv2) * a2[2]), exp: expF(lv2), zeny: zF(lv2) }); } }
        d.mons.push([key, Math.max(5, Math.round((sz[0] * sz[1]) / 1e6 * (i === 2 ? 2 : 3.5) * (th === 'cave' ? .8 : 1)))]); });
      if (boss) { const key = boss[0] === 'lord' ? 'lord' : id + '_boss'; mkMon(key, boss[0] === 'lord' ? 'skeleton' : boss[0], boss[1], boss[2], boss[3], 'large', lv1 + 2, true); if (key === 'lord') { Object.assign(MON.lord, { hp: 15000, atk: 150, def: 20, lv: 20, exp: 2500, zeny: 3000, arch: 'lord', hue: 0 }); } MON[key].minion = minion || 'skeleton'; d.mons.push([key, 1]); d.boss = key; } }
    MAPS[id] = d; ORDER.push(id); });
  ORDER.forEach((id, i) => { const d = MAPS[id], pv = MAPS[ORDER[i - 1]], nx = MAPS[ORDER[i + 1]];
    if (pv) d.portals.push({ x: 24, y: d.h / 2, to: pv.id, tx: pv.w - 70, ty: pv.h / 2, label: pv.n }); if (nx) d.portals.push({ x: d.w - 24, y: d.h / 2, to: nx.id, tx: 70, ty: nx.h / 2, label: nx.n }); });
  const HUB = REGIONS.map((r, i) => ORDER.find(id => MAPS[id].region === i && MAPS[id].town));
  window.WORLD = { REGIONS, MON, MAPS, ORDER, TH, HUB, AR };
})();
