'use strict';
/* ECLIPSE FRONTIER — pixel-art top-down MMORPG (offline MVP, simulated online players) */
(() => {
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pick = a => a[Math.floor(Math.random() * a.length)];
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ================= PIXEL SPRITES ================= */
const OUT = '#1a1226';
function outline(c) {
  const w = c.width, h = c.height, g = c.getContext('2d'), d = g.getImageData(0, 0, w, h).data;
  const a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  g.fillStyle = OUT;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (!a(x, y) && (a(x + 1, y) || a(x - 1, y) || a(x, y + 1) || a(x, y - 1))) g.fillRect(x, y, 1, 1);
  return c;
}
function mk(rows, pal, W = 16, noOut) {
  const H = rows.length, c = document.createElement('canvas');
  c.width = W + 2; c.height = H + 2;
  const g = c.getContext('2d');
  rows.forEach((r, y) => { for (let x = 0; x < W; x++) { const ch = r[x]; if (ch && ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x + 1, y + 1, 1, 1); } } });
  return noOut ? c : outline(c);
}
const HUM = [
  '................', '.....hhhhh......', '....hhhhhhh.....', '....hSSSSSh.....', '....hSeSeSh.....', '....hSSSSSh.....',
  '.....SSSSS......', '....ooooooo.....', '...ooooooooo....', '...SooooooooS...', '...SooooooooS...', '....ooooooo.....',
  '....ooo.ooo.....', '....ooo.ooo.....', '....bbb.bbb.....', '...bbbb.bbbb....'];
const LOOKS = {
  novice: { h: '#7a4a24', o: '#d8d2c0' }, swordsman: { h: '#8b2e2e', o: '#b83232' },
  mage: { h: '#e8e8ff', o: '#5a3fb5' }, archer: { h: '#8a5a22', o: '#2f8f4e' },
  acolyte: { h: '#ddd', o: '#f2f2f2' }, thief: { h: '#333', o: '#3d3d4a' }, knight: { h: '#8b2e2e', o: '#9aa0b0' }, wizard: { h: '#fff', o: '#2b3a8f' }, hunter: { h: '#8a5a22', o: '#1f6b3a' }, priest: { h: '#eee', o: '#ffe9a0' }, assassin: { h: '#111', o: '#23232d' },
  npc1: { h: '#222', o: '#c98a2e' }, npc2: { h: '#ccc', o: '#8a8a96' }, npc3: { h: '#a33', o: '#3a6fb5' },
  npc4: { h: '#d4a017', o: '#8b5a2b' }, npc5: { h: '#f5f5f5', o: '#f0f0f0' },
  b1: { h: '#2b6cb0', o: '#c05621' }, b2: { h: '#d69e2e', o: '#2c7a7b' }, b3: { h: '#702459', o: '#4a5568' },
};
const SPR = {};
for (const k in LOOKS) { EFS.build(k, LOOKS[k]); SPR[k] = EFS.frames[k][0]; }
Object.assign(SPR, EFS.WEAPONS);
SPR.jelly = mk(['................', '................', '................', '................', '......gggg......', '....gggggggg....', '...ggwwgggggg...', '..ggwgggggggGg..', '..ggggkgggkgGg..', '..ggggkgggkgGg..', '..gggggggggGGg..', '...ggggggggGG...', '....GGGGGGGG....'],
  { g: '#6fdc6f', G: '#3da63d', w: '#d9ffd9', k: '#173' });
SPR.mushroom = mk(['................', '......rrrr......', '....rrrWWrrr....', '...rrWWrrrrrr...', '..rrrrrrrWWrrr..', '..rWWrrrrrWWrr..', '..rrrrrrrrrrrr..', '...DDDDDDDDDD...', '.....ssssss.....', '.....skssks.....', '.....ssssss.....', '.....ssssss.....', '....ssssssss....'],
  { r: '#d64545', W: '#fff', D: '#a02c2c', s: '#e9d8b4', k: '#222' });
SPR.goblin = mk(['................', '................', '..g..gggggg..g..', '.ggg.gggggg.ggg.', '..ggggggggggggg.', '....gwkggkwgg...', '....gggggggg....', '.....gmmmmg.....', '....bbbbbbbb....', '...bbbbbbbbbb...', '...gbbbbbbbbg...', '....bbbbbbbb....', '....bb....bb....', '...dd......dd...'],
  { g: '#78b63c', w: '#fff', k: '#a00', m: '#2a1a0a', b: '#7a5230', d: '#4a2f18' });
SPR.wolf = mk(['................', '............gg..', '...........gggg.', '..ggg.....ggwkgg', '.gggggggggggggg.', '.gggggggggggggg.', '..gggggggggggg..', '..gg.gg..gg.gg..', '..gg.gg..gg.gg..', '..dd.dd..dd.dd..'],
  { g: '#8d93a3', w: '#fff', k: '#c00', d: '#555a66' });
SPR.skeleton = mk(['.....wwwwww.....', '....wwwwwwww....', '....wkkwwkkw....', '....wkkwwkkw....', '.....wwwwww.....', '.....w.ww.w.....', '......wwww......', '....wwwwwwww....', '...w.wwwwww.w...', '...w.w.ww.w.w...', '...w.wwwwww.w...', '.....wwwwww.....', '.....ww..ww.....', '.....ww..ww.....', '....www..www....'],
  { w: '#e8e4d2', k: '#222' });
SPR.lord = mk(['.a..........a...', '.aa..aaaaaa.aa..', '..aa.aaaaaaaa...', '...aaaaaaaaaa...', '...aarraaarraa..', '...aaaaaaaaaa...', '....aaaaaaaa....', '..cc.aaaaaa.cc..', '.cccaaaAAaaaccc.', '.cccaaaAAaaaccc.', '.ccaaaaAAaaaacc.', '.ccaaaaaaaaaacc.', '..c.aaaaaaaa.c..', '....aaa..aaa....', '....aaa..aaa....', '...aaaa..aaaa...'],
  { a: '#4a4e69', A: '#9a8c98', r: '#ff3b3b', c: '#5b2a86' });
SPR.tree = mk(['................', '.....gggggg.....', '...gggGgggggg...', '..ggGgggggGggg..', '..gggglgggggggg.', '.ggGgggggggGggg.', '.gggggGgggggggg.', '..ggggggggGgggg.', '..gGgggggggggg..', '...gggggGgggg...', '.....GGggGG.....', '.......tt.......', '.......tt.......', '......ttTt......'],
  { g: '#3f8f3a', G: '#2c6b2c', l: '#6bc25b', t: '#6b4423', T: '#4a2f18' });
SPR.deadtree = mk(['................', '..b.....b.......', '..bb...bb..b....', '...bb.bb..bb....', '....bbbb.bb.....', '.....bbbbb......', '......bbb.......', '......bb........', '......bb........', '.....bbb........'],
  { b: '#6b6478' });
SPR.grave = mk(['................', '.....ssssss.....', '....ssSSSSss....', '....sSssssSs....', '....sSsSSsSs....', '....sSssssSs....', '....sSSSSSSs....', '....ssssssss....'], { s: '#8a8fa0', S: '#aab0c4' });
SPR.rock = mk(['................', '................', '.....rrrr.......', '...rrRRrrrr.....', '..rrRrrrrrrr....', '..rrrrrrrrrrr...', '...rrrrrrrrr....'], { r: '#8a8a94', R: '#b4b4c0' });
SPR.shadow = (() => { const c = document.createElement('canvas'); c.width = 14; c.height = 6; const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(2, 0, 10, 6); g.fillRect(0, 1, 14, 4); return c; })();
function tint(src) { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return c; }

/* ================= DATA ================= */
const CAPS = [10, 30, 50], MAXLV = 40;
const need = lv => Math.round(12 * Math.pow(lv, 1.5));
const jneed = jl => Math.round(10 * Math.pow(jl, 1.5));
const STN = ['str', 'agi', 'vit', 'int', 'dex', 'luk'];
const STD = { str: 'ATK/ดาเมจใกล้ตัว', agi: 'FLEE · ความเร็วโจมตี', vit: 'HP · DEF', int: 'MATK · SP', dex: 'HIT · ATK ไกล · ASPD', luk: 'CRIT · FLEE · ATK' };
const statCost = v => Math.floor((v - 1) / 10) + 2;
const ptsGain = lv => Math.floor((lv - 1) / 5) + 3;
const EL = { neutral: 'ไร้ธาตุ', water: 'น้ำ', earth: 'ดิน', fire: 'ไฟ', wind: 'ลม', holy: 'ศักดิ์สิทธิ์', undead: 'อันเดด' };
const STRONG = { fire: 'earth', earth: 'wind', wind: 'water', water: 'fire' };
function elMul(a, d) { if (!a || a === 'neutral') return 1; if (a === d) return .5; if (STRONG[a] === d) return 1.5; if (STRONG[d] === a) return .6; if (a === 'holy' && d === 'undead') return 1.6; if (a === 'fire' && d === 'undead') return 1.3; return 1; }
const SIZEN = { small: 'เล็ก', medium: 'กลาง', large: 'ใหญ่' };
const WSIZE = { fist: { small: 1, medium: 1, large: 1 }, sword: { small: .75, medium: 1, large: .75 }, bow: { small: 1, medium: 1, large: .75 }, dagger: { small: 1, medium: .75, large: .5 }, staff: { small: 1, medium: 1, large: 1 }, mace: { small: 1, medium: .85, large: .7 } };
const SK = {
  pstrike: { n: 'Power Strike', max: 5, type: 'single', mp: [5, 1], cd: 3, mult: [1.3, .15] },
  bash: { n: 'Bash', max: 10, type: 'single', mp: [6, 1], cd: 3, mult: [1.5, .2] },
  guard: { n: 'Guard', max: 5, type: 'buff', mp: [10, 2], cd: 14, dur: [4, 1], need: { bash: 3 }, d: 'ลดดาเมจ 30%+8%/lv' },
  magnum: { n: 'Magnum', max: 5, type: 'aoe', self: true, r: 44, el: 'fire', mp: [16, 3], cd: 8, mult: [1.1, .2], need: { bash: 5 } },
  swordm: { n: 'Sword Mastery', max: 10, type: 'passive', d: 'ATK +4/lv (สายโจมตีกายภาพ)' },
  firebolt: { n: 'Fire Bolt', max: 10, type: 'single', magic: true, el: 'fire', mp: [8, 1.5], cd: 2.2, mult: [1.2, .25] },
  frost: { n: 'Frost Nova', max: 10, type: 'aoe', magic: true, el: 'water', r: 48, mp: [14, 2], cd: 7, mult: [1.0, .2], slow: 3, need: { firebolt: 3 } },
  thunder: { n: 'Thunder Bolt', max: 10, type: 'single', magic: true, el: 'wind', mp: [9, 1.5], cd: 2.5, mult: [1.2, .25] },
  soulp: { n: 'SP Recovery', max: 10, type: 'passive', d: 'ฟื้น SP เร็วขึ้น +6%/lv' },
  dstrafe: { n: 'Double Strafe', max: 10, type: 'single', hits: 2, mp: [8, 1], cd: 3, mult: [.8, .1] },
  ashower: { n: 'Arrow Shower', max: 10, type: 'aoe', r: 52, mp: [14, 1.5], cd: 7, mult: [1.0, .12], need: { dstrafe: 3 } },
  owl: { n: 'Owl Eye', max: 10, type: 'passive', d: 'DEX +1/lv' },
  heal: { n: 'Heal', max: 10, type: 'heal', mp: [10, 3], cd: 2, mult: [4, 8] },
  holylight: { n: 'Holy Light', max: 10, type: 'single', magic: true, el: 'holy', mp: [10, 1.5], cd: 2.5, mult: [1.2, .12] },
  bless: { n: 'Bless', max: 10, type: 'buff', kind: 'bless', mp: [24, 2], cd: 20, dur: [40, 8], need: { heal: 3 }, d: 'STR/DEX/INT +1/lv' },
  divprot: { n: 'Divine Protection', max: 10, type: 'passive', d: 'Soft DEF +3/lv' },
  envenom: { n: 'Envenom', max: 10, type: 'single', mp: [8, 1], cd: 2.5, mult: [1.2, .15], flat: [10, 4] },
  dblatk: { n: 'Double Attack', max: 10, type: 'passive', d: 'โอกาสโจมตีซ้ำ 5%/lv' },
  dodge: { n: 'Improve Dodge', max: 10, type: 'passive', d: 'FLEE +3/lv' },
  whirl: { n: 'Whirl Blade', max: 10, type: 'aoe', self: true, r: 50, mp: [18, 2], cd: 6, mult: [1.4, .2], need: { magnum: 3 } },
  quicken: { n: 'Quicken', max: 5, type: 'buff', kind: 'haste', mp: [30, 5], cd: 40, dur: [20, 10], d: 'ความเร็วโจมตี +30%' },
  meteor: { n: 'Meteor Fall', max: 10, type: 'aoe', magic: true, el: 'fire', r: 62, mp: [30, 4], cd: 12, mult: [2.2, .3], need: { frost: 3 } },
  tstorm: { n: 'Thunder Storm', max: 10, type: 'aoe', magic: true, el: 'wind', r: 56, mp: [24, 3], cd: 9, mult: [1.5, .2], need: { thunder: 3 } },
  falcon: { n: 'Falcon Hit', max: 5, type: 'single', mp: [22, 3], cd: 8, mult: [3, .5] },
  trap: { n: 'Trap Burst', max: 5, type: 'aoe', r: 40, el: 'fire', mp: [18, 2], cd: 8, mult: [1.8, .3] },
  holynova: { n: 'Holy Nova', max: 10, type: 'aoe', magic: true, el: 'holy', self: true, r: 60, mp: [30, 3], cd: 9, mult: [1.8, .25], need: { holylight: 3 } },
  massheal: { n: 'Mass Heal', max: 5, type: 'heal', mp: [40, 6], cd: 5, mult: [8, 12], need: { heal: 5 } },
  shadow: { n: 'Shadow Strike', max: 10, type: 'single', mp: [16, 2], cd: 5, mult: [2.5, .3], need: { envenom: 3 } },
  poisonedge: { n: 'Poison Edge', max: 10, type: 'aoe', self: true, r: 44, mp: [18, 2], cd: 7, mult: [1.5, .2], need: { envenom: 3 } },
};
for (const k in SK) SK[k].id = k;
const JOBS = {
  novice: { n: 'ผู้ฝึกหัด', tier: 0, hp: 45, hpL: 7, mp: 15, mpL: 2, range: 18, aspd: 1.0, w: 'novw', wt: 'fist', type: 'melee', sk: ['pstrike'], d: '' },
  swordsman: { n: 'นักดาบ', tier: 1, from: 'novice', hp: 70, hpL: 14, mp: 12, mpL: 2, range: 20, aspd: .9, w: 'sword', wt: 'sword', type: 'melee', sk: ['bash', 'guard', 'magnum', 'swordm'], d: 'ถึก ตีใกล้ วงกว้าง' },
  mage: { n: 'จอมเวท', tier: 1, from: 'novice', hp: 40, hpL: 7, mp: 35, mpL: 6, range: 95, aspd: 1.1, w: 'staff', wt: 'staff', type: 'magic', sk: ['firebolt', 'frost', 'thunder', 'soulp'], d: 'เวทธาตุ ไฟ/น้ำ/ลม ระยะไกล เปราะ' },
  archer: { n: 'นักธนู', tier: 1, from: 'novice', hp: 50, hpL: 9, mp: 20, mpL: 3, range: 105, aspd: .8, w: 'bow', wt: 'bow', type: 'ranged', sk: ['dstrafe', 'ashower', 'owl'], d: 'ยิงไกล DEX สูง' },
  acolyte: { n: 'อโคไลท์', tier: 1, from: 'novice', hp: 55, hpL: 10, mp: 30, mpL: 4, range: 20, aspd: 1.0, w: 'mace', wt: 'mace', type: 'melee', sk: ['heal', 'holylight', 'bless', 'divprot'], d: 'ฮีลตัวเอง เวทศักดิ์สิทธิ์ บัฟ' },
  thief: { n: 'ขโมย', tier: 1, from: 'novice', hp: 55, hpL: 10, mp: 15, mpL: 2, range: 18, aspd: .65, w: 'dagger', wt: 'dagger', type: 'melee', sk: ['envenom', 'dblatk', 'dodge'], d: 'ตีเร็ว หลบเก่ง ออกคริ' },
  knight: { n: 'อัศวิน', tier: 2, from: 'swordsman', hp: 95, hpL: 18, mp: 15, mpL: 3, range: 22, aspd: .85, w: 'sword', wt: 'sword', type: 'melee', sk: ['bash', 'guard', 'magnum', 'swordm', 'whirl', 'quicken'], d: 'สายถึกอัปเกรด + Quicken' },
  wizard: { n: 'พ่อมด', tier: 2, from: 'mage', hp: 50, hpL: 9, mp: 50, mpL: 8, range: 100, aspd: 1.0, w: 'staff', wt: 'staff', type: 'magic', sk: ['firebolt', 'frost', 'thunder', 'soulp', 'meteor', 'tstorm'], d: 'เวทวงกว้างรุนแรง' },
  hunter: { n: 'นักล่า', tier: 2, from: 'archer', hp: 65, hpL: 11, mp: 28, mpL: 4, range: 115, aspd: .72, w: 'bow', wt: 'bow', type: 'ranged', sk: ['dstrafe', 'ashower', 'owl', 'falcon', 'trap'], d: 'ดาเมจเดี่ยวสูง + กับดักระเบิด' },
  priest: { n: 'นักบวช', tier: 2, from: 'acolyte', hp: 70, hpL: 12, mp: 45, mpL: 6, range: 22, aspd: .95, w: 'mace', wt: 'mace', type: 'melee', sk: ['heal', 'holylight', 'bless', 'divprot', 'holynova', 'massheal'], d: 'ศักดิ์สิทธิ์ล้างอันเดด + ฮีลแรง' },
  assassin: { n: 'แอสซาซิน', tier: 2, from: 'thief', hp: 70, hpL: 12, mp: 22, mpL: 3, range: 18, aspd: .6, w: 'dagger', wt: 'dagger', type: 'melee', sk: ['envenom', 'dblatk', 'dodge', 'shadow', 'poisonedge'], d: 'ตีรัวคริสูง' },
};
const MON = {
  jelly:    { n: 'เจลลี่', lv: 1, hp: 40, atk: 6, def: 0, exp: 10, zeny: 6, spd: 14, r: 6, aggro: 0, card: .04, el: 'water', size: 'small' },
  mushroom: { n: 'เห็ดพิษ', lv: 4, hp: 90, atk: 12, def: 1, exp: 22, zeny: 12, spd: 16, r: 7, aggro: 40, card: .03, el: 'earth', size: 'small' },
  goblin:   { n: 'ก็อบลิน', lv: 8, hp: 260, atk: 26, def: 4, exp: 46, zeny: 28, spd: 26, r: 7, aggro: 70, card: .03, el: 'earth', size: 'medium' },
  wolf:     { n: 'หมาป่า', lv: 12, hp: 520, atk: 46, def: 8, exp: 85, zeny: 45, spd: 42, r: 8, aggro: 90, card: .025, el: 'neutral', size: 'medium' },
  skeleton: { n: 'โครงกระดูก', lv: 16, hp: 1000, atk: 80, def: 14, exp: 140, zeny: 80, spd: 24, r: 7, aggro: 80, card: .02, el: 'undead', size: 'medium' },
  lord:     { n: 'Crypt Lord', lv: 20, hp: 15000, atk: 150, def: 20, exp: 2500, zeny: 3000, spd: 28, r: 15, aggro: 120, card: .15, boss: true, el: 'undead', size: 'large' },
};
for (const k in MON) { const m = MON[k]; m.flee = Math.round(10 + m.lv * 2.5); m.hit = 120 + m.lv * 3; m.mdef = Math.min(60, m.lv * .5); }
const CARDS = {
  jelly: { n: 'การ์ดเจลลี่', e: { hp: 8 } }, mushroom: { n: 'การ์ดเห็ดพิษ', e: { mp: 12 } },
  goblin: { n: 'การ์ดก็อบลิน', e: { dmgM: 10 } }, wolf: { n: 'การ์ดหมาป่า', e: { crit: 4 } },
  skeleton: { n: 'การ์ดโครงกระดูก', e: { def: 6 } }, lord: { n: 'การ์ด Crypt Lord', e: { atk: 12, dmgL: 15 } },
};
const EFN = { hp: 'HP', mp: 'MP', atk: 'ATK', crit: 'CRIT', def: 'DEF', exp: 'EXP', drop: 'DROP', dmgS: 'ดาเมจ vs เล็ก', dmgM: 'ดาเมจ vs กลาง', dmgL: 'ดาเมจ vs ใหญ่' };
const effTxt = (e, m = 1) => Object.entries(e).map(([k, v]) => `${EFN[k]} +${+(v * m).toFixed(1)}${k === 'def' ? '' : '%'}`).join(' ');
const ITEMS = {
  wood: { n: 'ดาบไม้', slot: 'weapon', wlv: 1, atk: 5, price: 0 }, iron: { n: 'ดาบเหล็ก', slot: 'weapon', wlv: 2, atk: 15, price: 1500 },
  steel: { n: 'ดาบเหล็กกล้า', slot: 'weapon', wlv: 3, atk: 35, price: 8000 }, lordb: { n: 'ดาบราชา', slot: 'weapon', wlv: 4, atk: 62, price: 0, rare: true },
  cloth: { n: 'ชุดผ้า', slot: 'armor', def: 3, hp: 30, price: 0 }, leather: { n: 'เกราะหนัง', slot: 'armor', def: 8, hp: 80, price: 1200 },
  plate: { n: 'เกราะเหล็ก', slot: 'armor', def: 18, hp: 200, price: 7500 },
};
const WREF = [2, 3, 5, 7];
const safeLim = i => ITEMS[i.id].slot === 'weapon' ? ({ 1: 7, 2: 6, 3: 5, 4: 4 })[ITEMS[i.id].wlv] : 4;
const refRate = i => { if (i.enh >= 10) return 0; const l = safeLim(i), b = i.enh < l ? 100 : [60, 50, 40, 30, 20, 10, 10, 10, 10, 10][i.enh - l]; return Math.min(100, b + i.pity * 6); };
const MAPS = {
  town: { n: 'เมืองเอคลิปส์', rec: 'ปลอดภัย', c: ['#4f8f3f', '#468339'], mons: [], portals: [{ x: 1000, y: 320, to: 'field1', tx: 40, ty: 320, label: 'ทุ่งเจลลี่' }] },
  field1: { n: 'ทุ่งเจลลี่', rec: 'Lv 1-8', c: ['#4f9a43', '#468c3b'], mons: [['jelly', 16], ['mushroom', 8]],
    portals: [{ x: 24, y: 320, to: 'town', tx: 970, ty: 320, label: 'เมือง' }, { x: 1000, y: 320, to: 'field2', tx: 40, ty: 320, label: 'ป่าก็อบลิน' }] },
  field2: { n: 'ป่าก็อบลิน', rec: 'Lv 8-16', c: ['#3a7a3a', '#337033'], mons: [['goblin', 14], ['wolf', 8]],
    portals: [{ x: 24, y: 320, to: 'field1', tx: 970, ty: 320, label: 'ทุ่งเจลลี่' }, { x: 1000, y: 320, to: 'crypt', tx: 40, ty: 320, label: 'สุสาน' }] },
  crypt: { n: 'สุสานราชา', rec: 'Lv 16+ · บอส', c: ['#3b3a4f', '#34334a'], mons: [['skeleton', 10], ['lord', 1]],
    portals: [{ x: 24, y: 320, to: 'field2', tx: 970, ty: 320, label: 'ป่าก็อบลิน' }] },
};
const MW = 1024, MH = 640;
const NPCS = [
  { id: 'shop', x: 380, y: 215, look: 'npc1', label: 'ร้านค้า' }, { id: 'smith', x: 512, y: 215, look: 'npc2', label: 'ช่างตีเหล็ก' },
  { id: 'job', x: 644, y: 215, look: 'npc3', label: 'ครูฝึก' }, { id: 'quest', x: 430, y: 440, look: 'npc4', label: 'กระดานภารกิจ' },
  { id: 'heal', x: 600, y: 440, look: 'npc5', label: 'หมอ (ฟรี)' },
];
const QUESTS = [
  { id: 'k20', t: 'ปราบมอนสเตอร์ 20 ตัว', need: 20, ev: 'kill', rew: { zeny: 400, potions: 3 } },
  { id: 'gob', t: 'ปราบก็อบลิน 10 ตัว', need: 10, ev: 'kill:goblin', rew: { zeny: 1000, potions: 3 } },
  { id: 'enh', t: 'ตีบวกอุปกรณ์ 1 ครั้ง', need: 1, ev: 'enh', rew: { zeny: 500 } },
  { id: 'boss', t: 'ปราบ Crypt Lord', need: 1, ev: 'kill:lord', rew: { zeny: 3000, potions: 8 } },
];
const BOT_NAMES = ['KuroNeko', 'Mintsy', 'ZeroHour', 'PangYa99', 'SiamKnight', 'Tonkla', 'NightOwl', 'BoomBoom', 'Lunarr', 'Chiko'];
const BOT_SAY = ['ใครว่างจับปาร์ตี้ลงสุสานบ้าง', 'การ์ดหมาป่าดรอปยากมาก T_T', 'ตีบวก +7 พังอีกแล้ว', 'กิลด์ไหนรับสมัครบ้าง', 'ขายดาบเหล็ก ราคาถูก', 'บอสสุสานรีสปอนแล้ว!', 'ออฟไลน์ฟาร์มคุ้มมาก', 'เลเวล 10 เปลี่ยนอาชีพไรดี', 'gg', 'เจลลี่น่ารักจัง ตีไม่ลง', 'ใครมียาเหลือขายบ้าง', 'ดันเจี้ยนวันนี้ดรอปดี'];

/* ================= STATE ================= */
const KEY = 'eclipse_frontier_v3';
let p = null, M = null, T = 0;
const cv = $('#cv'), ctx = cv.getContext('2d'), lo = document.createElement('canvas'), g = lo.getContext('2d');
let LW = 427, LH = 240, DPR = 1, camX = 0, camY = 0, DW = 1280, DH = 720, STG = 1, Z = 3, K = 3, zi = 4; const ZS = [1, 1.25, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8], ST = $('#stage'); let zoomSaved = null; try { zoomSaved = localStorage.getItem('ef_zoom2'); } catch (e) {}
const keys = {};
let floaters = [], parts = [], projs = [], muted = false;

function newPlayer(name) {
  return { name, job: 'novice', lv: 1, exp: 0, jlv: 1, jexp: 0, pts: 24, ptsAll: 24, skp: 1, skpAll: 1, st: { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 }, skl: {}, autoStat: true, autoSkill: true,
    hp: 60, mp: 20, zeny: 300, potions: 5, map: 'town', x: 512, y: 330,
    items: [{ uid: 1, id: 'wood', enh: 0, pity: 0 }, { uid: 2, id: 'cloth', enh: 0, pity: 0 }], uid: 3, eq: { weapon: 1, armor: 2 },
    cards: {}, slots: [], q: { day: '', prog: {}, claimed: {} }, streak: { last: '', n: 0 }, last: Date.now(), auto: true, autoPot: true, kills: 0 };
}
function save() { if (!p) return; p.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
function load() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }

/* ================= STATS ================= */
const itemOf = uid => p.items.find(i => i.uid === uid);
const cardStar = id => { const c = p.cards[id] || 0; return c >= 6 ? 3 : c >= 3 ? 2 : c >= 1 ? 1 : 0; };
const STARM = [0, 1, 1.5, 2];
const slotCount = () => p.lv >= 25 ? 4 : p.lv >= 15 ? 3 : p.lv >= 8 ? 2 : 1;
const jobSk = () => JOBS[p.job].sk;
const sLv = id => jobSk().includes(id) ? (p.skl[id] || 0) : 0;
const skMp = (id, l) => Math.round(SK[id].mp[0] + SK[id].mp[1] * l);
function barSkills() { return jobSk().filter(id => SK[id].type !== 'passive' && sLv(id) > 0).slice(0, 5); }
function recalc() {
  const j = JOBS[p.job], lv = p.lv, w = itemOf(p.eq.weapon), a = itemOf(p.eq.armor), S = Object.assign({}, p.st);
  if (p.bless > 0) { S.str += p.blessLv; S.dex += p.blessLv; S.int += p.blessLv; }
  S.dex += sLv('owl'); p.S = S;
  const ce = { hp: 0, mp: 0, atk: 0, crit: 0, def: 0, exp: 0, drop: 0, dmgS: 0, dmgM: 0, dmgL: 0 };
  p.slots.forEach(id => { const m = STARM[cardStar(id)]; for (const k in CARDS[id].e) ce[k] += CARDS[id].e[k] * m; });
  p.ce = ce;
  const wd = w ? ITEMS[w.id] : null, wBase = wd ? wd.atk + w.enh * WREF[wd.wlv - 1] : 0;
  const melee = Math.floor(S.str + Math.pow(S.str / 10, 2) + S.dex / 5 + S.luk / 5), ranged = Math.floor(S.dex + Math.pow(S.dex / 10, 2) + S.str / 5 + S.luk / 5);
  p.statAtk = j.type === 'ranged' ? ranged : melee;
  p.wAtk = wBase * (1 + (j.type === 'ranged' ? S.dex : S.str) / 200) + (j.type === 'magic' ? 0 : sLv('swordm') * 4);
  p.atk = (p.statAtk + p.wAtk) * (1 + ce.atk / 100);
  p.matkMin = (S.int + Math.pow(S.int / 7, 2) + wBase * .5) * (1 + ce.atk / 100); p.matkMax = (S.int + Math.pow(S.int / 5, 2) + wBase * .6) * (1 + ce.atk / 100);
  p.hit = 175 + lv + S.dex + Math.floor(S.luk / 3);
  p.flee = 100 + lv + S.agi + Math.floor(S.luk / 5) + 3 * sLv('dodge');
  p.crit = 1 + S.luk * .3 + ce.crit;
  p.hard = a ? ITEMS[a.id].def * (1 + .1 * a.enh) + a.enh : 0;
  p.soft = S.vit / 2 + Math.max(S.vit * .3, S.vit * S.vit / 150 - 1) + 3 * sLv('divprot') + ce.def;
  p.mdefv = Math.floor(S.int + S.vit / 5 + S.dex / 5 + lv / 4);
  p.aspd = j.aspd * 100 / (100 + S.agi * .9 + S.dex * .25) / (p.haste > 0 ? 1.3 : 1);
  const ah = a ? ITEMS[a.id].hp * (1 + .1 * a.enh) : 0;
  p.maxHp = Math.round(((j.hp + j.hpL * lv) * (1 + S.vit / 100) + ah) * (1 + ce.hp / 100));
  p.maxMp = Math.round((j.mp + j.mpL * lv) * (1 + S.int / 100) * (1 + ce.mp / 100));
  p.mpReg = .015 * (1 + sLv('soulp') * .06 + S.int / 200); p.hpReg = .012 * (1 + S.vit / 100);
  p.expB = ce.exp / 100; p.dropB = ce.drop / 100;
  p.hp = Math.min(p.hp, p.maxHp); p.mp = Math.min(p.mp, p.maxMp);
}
const SW = { melee: { str: 4, vit: 2.5, dex: 2, agi: 2, luk: 1 }, magic: { int: 4, dex: 2, vit: 1.5, agi: 1, luk: 1 }, ranged: { dex: 4, agi: 3, str: 1, vit: 1.5, luk: 1 } };
function autoStats() {
  let w = SW[JOBS[p.job].type]; if (p.job === 'thief' || p.job === 'assassin') w = { agi: 4, str: 2.5, dex: 2, luk: 2, vit: 1 }; if (p.job === 'acolyte' || p.job === 'priest') w = { int: 3, vit: 3, dex: 1.5, str: 1, agi: 1 };
  for (;;) { let b = null, bs = 1e9; for (const s in w) { const v = p.st[s], c = statCost(v); if (v >= 99 || c > p.pts) continue; if (v / w[s] < bs) { bs = v / w[s]; b = s; } } if (!b) break; p.pts -= statCost(p.st[b]); p.st[b]++; }
  recalc();
}
function skReady(id) { const s = SK[id]; if ((p.skl[id] || 0) >= s.max) return false; if (s.need) for (const k in s.need) if ((p.skl[k] || 0) < s.need[k]) return false; return true; }
function learn(id) { p.skl[id] = (p.skl[id] || 0) + 1; p.skp--; }
function autoLearn() { while (p.skp > 0) { const c = jobSk().filter(skReady); if (!c.length) break; c.sort((a, b) => (p.skl[a] || 0) / SK[a].max - (p.skl[b] || 0) / SK[b].max); learn(c[0]); } recalc(); buildSkillBar(); }

/* ================= UI helpers ================= */
let chTab = 'all'; const chBadge = { w: 0, n: 0 };
function updBadges() { const tot = Object.values(chBadge).reduce((a, b) => a + (b || 0), 0), mb = $('#chmin'); if (mb && $('#chat').classList.contains('min')) mb.textContent = '▴ แชท' + (tot ? ` (${tot > 99 ? '99+' : tot})` : ''); document.querySelectorAll('#chtabs [data-ch]').forEach(b => { const n = chBadge[b.dataset.ch]; const nb = b.querySelector('.nb'); if (nb) nb.textContent = n ? (n > 99 ? '99+' : n) : ''; }); }
function pushLine(d) { const l = $('#chatlog'); l.appendChild(d); while (l.children.length > 60) l.removeChild(l.firstChild); }
function log(msg, cls = '') { const d = document.createElement('div'); d.className = cls + ' ch-s'; d.innerHTML = `<span class="tag ts">[ระบบ]</span> ${msg}`; pushLine(d); }
function chat(name, text, ch, me) { const d = document.createElement('div'); d.className = `ch-${ch}` + (me ? ' me' : ' bot'); d.innerHTML = `<span class="tag t${ch}">[${ch === 'w' ? 'โลก' : 'ใกล้'}]</span> <b>${name}</b>: ${text}`; pushLine(d); if (chTab !== ch && !me) { chBadge[ch]++; updBadges(); } }
function beep(f, d = .06, type = 'square', v = .04) {
  if (muted) return; try {
    const A = beep.a || (beep.a = new (window.AudioContext || window.webkitAudioContext)()); const o = A.createOscillator(), gn = A.createGain();
    o.type = type; o.frequency.value = f; gn.gain.value = v; gn.gain.exponentialRampToValueAtTime(.0001, A.currentTime + d); o.connect(gn); gn.connect(A.destination); o.start(); o.stop(A.currentTime + d);
  } catch (e) {}
}
const floater = (x, y, txt, col = '#fff', big) => floaters.push({ x, y, txt, col, t: 0, big });
function burst(x, y, col, n = 6, sp = 40) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), s = rnd(sp * .3, sp); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, t: 0, life: rnd(.3, .6), col }); } }

/* ================= MAP ================= */
function buildGround(id) {
  const m = MAPS[id], c = document.createElement('canvas'); c.width = MW; c.height = MH; const q = c.getContext('2d'), r = rng(id.length * 7919 + 13);
  for (let ty = 0; ty < MH / 16; ty++) for (let tx = 0; tx < MW / 16; tx++) {
    q.fillStyle = m.c[(tx + ty) % 2 ? 0 : 1]; q.fillRect(tx * 16, ty * 16, 16, 16);
    for (let i = 0; i < 5; i++) { q.fillStyle = r() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; q.fillRect(tx * 16 + ri(0, 14), ty * 16 + ri(0, 14), ri(1, 2), 1); }
    if (id !== 'crypt' && r() < .12) { q.fillStyle = '#2f7a2c'; const x = tx * 16 + ri(2, 12), y = ty * 16 + ri(3, 12); q.fillRect(x, y, 1, 3); q.fillRect(x + 2, y + 1, 1, 2); }
    if (id === 'crypt' && r() < .1) { q.fillStyle = 'rgba(0,0,0,.35)'; const x = tx * 16 + ri(1, 10), y = ty * 16 + ri(1, 12); q.fillRect(x, y, ri(3, 6), 1); q.fillRect(x + 2, y + 1, 1, 3); }
  }
  const path = (x, y, w, h, col) => { for (let yy = y; yy < y + h; yy += 8) for (let xx = x; xx < x + w; xx += 8) { q.fillStyle = col[((xx + yy) / 8 | 0) % 2]; q.fillRect(xx, yy, 8, 8); if (r() < .3) { q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(xx + ri(0, 6), yy + ri(0, 6), 2, 1); } } };
  if (id === 'town') { path(0, 304, MW, 32, ['#b59b72', '#a98f66']); path(240, 120, 544, 420, ['#9a9aa8', '#8f8f9e']); q.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 240; x < 784; x += 32) q.fillRect(x, 120, 1, 420); for (let y = 120; y < 540; y += 16) q.fillRect(240, y, 544, 1);
    // fountain
    for (let a = 0; a < 6.28; a += .08) for (let rr = 0; rr < 22; rr += 2) { q.fillStyle = rr > 18 ? '#c9c9d6' : rr > 3 ? '#4aa3df' : '#9fd8ff'; q.fillRect(512 + Math.cos(a) * rr - 1, 330 + Math.sin(a) * rr * .7 - 1, 2, 2); } }
  else if (id === 'field1' || id === 'field2') path(0, 304, MW, 32, ['#a78d64', '#9c825a']);
  else { path(0, 304, 120, 32, ['#555468', '#4c4b60']); for (let a = 0; a < 6.28; a += .05) { q.fillStyle = '#7a5bbd'; q.fillRect(700 + Math.cos(a) * 90, 320 + Math.sin(a) * 90, 2, 2); q.fillRect(700 + Math.cos(a) * 60, 320 + Math.sin(a) * 60, 2, 2); } }
  return c;
}
function enterMap(id, x, y) {
  p.map = id; p.x = x; p.y = y; p.target = null; p.moveTo = null; p.goNpc = null; projs = []; floaters = []; parts = []; FX.reset();
  const d = MAPS[id], r = rng(id.length * 31 + 5);
  M = { id, d, ground: buildGround(id), mons: [], tele: [], decor: [], bots: [], botT: 0 };
  // decor
  const n = id === 'town' ? 0 : 55;
  for (let i = 0; i < n; i++) {
    const dx = ri(20, MW - 20), dy = ri(20, MH - 10); if (Math.abs(dy - 320) < 34 || dx < 60 || dx > MW - 60) continue;
    if (id === 'crypt') M.decor.push({ k: r() < .55 ? 'grave' : r() < .5 ? 'deadtree' : 'rock', x: dx, y: dy });
    else M.decor.push({ k: r() < .75 ? 'tree' : 'rock', x: dx, y: dy });
  }
  if (id === 'town') for (let i = 0; i < 10; i++) M.decor.push({ k: 'tree', x: ri(20, 220), y: ri(20, 600) }), M.decor.push({ k: 'tree', x: ri(800, 1000), y: ri(20, 600) });
  M.decor.sort((a, b) => a.y - b.y);
  d.mons.forEach(([t, c]) => { for (let i = 0; i < c; i++) spawn(t); });
  // bots (simulated online players)
  const bn = id === 'town' ? 7 : 4;
  for (let i = 0; i < bn; i++) M.bots.push({ name: pick(BOT_NAMES) + ri(1, 99), look: pick(['b1', 'b2', 'b3']), x: ri(150, 870), y: ri(120, 520), tx: 0, ty: 0, w: rnd(0, 3), face: 1, fr: 0 });
  log(`เข้าสู่ <b>${d.n}</b> (${d.rec})`, 'sys');
}
function spawn(t, nearP) {
  const d = MON[t]; let x, y;
  if (d.boss) { x = 700; y = 320; } else do { x = ri(110, MW - 110); y = ri(30, MH - 20); } while (Math.abs(y - 320) < 24 || (nearP && dist({ x, y }, p) < 100));
  const m = { t, d, x, y, hx: x, hy: y, hp: d.hp, max: d.hp, dead: false, rt: 0, cd: rnd(0, 1), agg: 0, slow: 0, flash: 0, w: rnd(0, 4), wx: x, wy: y, face: 1, st: 'chase', ct: 3, phase2: false };
  M.mons.push(m); return m;
}

/* ================= PLAYER ACTIONS ================= */
function calcPlayerDmg(t, sk, sl, basic) {
  const j = JOBS[p.job], magic = sk ? !!sk.magic : j.type === 'magic';
  const mult = sk ? sk.mult[0] + sk.mult[1] * sl : (j.type === 'magic' ? .7 : 1), el = sk && sk.el ? sk.el : 'neutral';
  let dmg = 0, crit = false, miss = false;
  if (magic) dmg = rnd(p.matkMin, p.matkMax) * mult * (100 - t.d.mdef) / 100;
  else {
    if (basic && Math.random() * 100 < p.crit) crit = true;
    if (!crit && Math.random() * 100 >= clamp(80 + p.hit - t.d.flee, 5, 95)) miss = true;
    if (!miss) { let a = p.atk * rnd(.9, 1.1); if (sk && sk.flat) a += sk.flat[0] + sk.flat[1] * sl; const size = t.d.size, sm = WSIZE[j.wt][size] * (1 + (size === 'small' ? p.ce.dmgS : size === 'medium' ? p.ce.dmgM : p.ce.dmgL) / 100);
      dmg = a * mult * sm * (crit ? 1.4 : (100 - t.d.def) / 100); }
  }
  const em = elMul(el, t.d.el); return { dmg: dmg * em, crit, miss, em };
}
function dealDmg(t, sk, sl, basic) {
  if (!t || t.dead) return; t.agg = 6; const r = calcPlayerDmg(t, sk, sl, basic);
  if (r.miss) { floater(t.x, t.y - 14, 'MISS', '#aaa'); return; }
  const d = Math.max(1, Math.round(r.dmg)); t.hp -= d; t.flash = .12;
  floater(t.x, t.y - 14, d + (r.crit ? '!' : '') + (r.em > 1.2 ? '▲' : r.em < .8 ? '▼' : ''), r.crit ? '#ffd24a' : r.em > 1.2 ? '#ff9f5a' : r.em < .8 ? '#9ab' : '#fff', r.crit || r.em > 1.2);
  burst(t.x, t.y - 6, r.crit ? '#ffd24a' : '#fff', r.crit ? 6 : 3); beep(r.crit ? 520 : 300, .05); { const jj = JOBS[p.job]; FX.hit(sk, t, basic, r.crit, { x: p.x, y: p.y, ranged: jj.range > 30, magic: jj.type === 'magic' }); } if (t.hp <= 0) { FX.poof(t.x, t.y, t.t === 'jelly' ? '#6fdc6f' : '#ddd'); kill(t); }
}
function giveExp(b, jx) {
  if (jx === undefined) jx = b;
  if (p.lv < MAXLV) { p.exp += b;
    while (p.lv < MAXLV && p.exp >= need(p.lv)) { p.exp -= need(p.lv); p.lv++; const g = ptsGain(p.lv); p.pts += g; p.ptsAll += g; if (p.autoStat) autoStats(); recalc(); p.hp = p.maxHp; p.mp = p.maxMp;
      log(`⭐ Base Lv ${p.lv}! ได้ Stat Point +${g}`, 'sys'); floater(p.x, p.y - 26, 'LEVEL UP!', '#ffe066', true); FX.levelUp(p.x, p.y); beep(880, .25, 'triangle', .08); buildSkillBar();
      if (p.lv === 8 || p.lv === 15 || p.lv === 25) log('ช่องการ์ดเพิ่มขึ้น 1 ช่อง!', 'sys'); }
    if (p.lv >= MAXLV) p.exp = 0; }
  const cap = CAPS[JOBS[p.job].tier];
  if (p.jlv < cap) { p.jexp += jx;
    while (p.jlv < cap && p.jexp >= jneed(p.jlv)) { p.jexp -= jneed(p.jlv); p.jlv++; p.skp++; p.skpAll++; if (p.autoSkill) autoLearn(); log(`🔷 Job Lv ${p.jlv}! ได้ Skill Point +1`, 'sys');
      if (p.jlv === 10 && p.job === 'novice') log('เปลี่ยนอาชีพได้แล้ว! ไปหา "ครูฝึก" ในเมือง', 'sys'); if (p.jlv === 25 && JOBS[p.job].tier === 1 && p.lv >= 25) log('เปลี่ยนเป็นอาชีพขั้นสูงได้แล้ว! ไปหา "ครูฝึก"', 'sys'); }
    if (p.jlv >= cap) p.jexp = 0; }
}
function questEv(ev) { QUESTS.forEach(q => { if (q.ev === ev || (q.ev === 'kill' && ev.startsWith('kill:'))) p.q.prog[q.id] = Math.min(q.need, (p.q.prog[q.id] || 0) + 1); }); }
function kill(m) {
  m.dead = true; m.rt = m.d.boss ? 60 : rnd(6, 10); p.kills++;
  let e = m.d.exp * (1 + p.expB) * (p.gmExp || 1); if (p.lv > m.d.lv + 10) e *= .2; else if (p.lv > m.d.lv + 6) e *= .5; e = Math.round(e);
  giveExp(e, e); const z = Math.round(rnd(.7, 1.3) * m.d.zeny); p.zeny += z; burst(m.x, m.y - 6, m.t === 'jelly' ? '#6fdc6f' : '#ddd', 12, 55);
  floater(m.x, m.y - 20, `+${e}xp`, '#f6e05e'); log(`ปราบ ${m.d.n} +${e}exp +${z}z`, 'loot');
  if (Math.random() < .08) { const n = ri(1, 2); p.potions += n; log(`ได้ยา x${n}`, 'loot'); }
  if (CARDS[m.t] && Math.random() < m.d.card * (1 + p.dropB)) { p.cards[m.t] = (p.cards[m.t] || 0) + 1; log(`${p.name} ได้รับ <span class="item">[${CARDS[m.t].n}]</span> !!`, 'sys'); beep(1000, .3, 'triangle', .08); floater(m.x, m.y - 30, '🃏 CARD!', '#ff9fff', true); recalc(); }
  if (m.t === 'lord' && Math.random() < .25) { p.items.push({ uid: p.uid++, id: 'lordb', enh: 0, pity: 0 }); log(`${p.name} ได้รับ <span class="item">[ดาบราชา]</span> !!!`, 'sys'); }
  questEv('kill'); questEv('kill:' + m.t); if (p.target === m) p.target = null;
  if (m.temp) M.mons.splice(M.mons.indexOf(m), 1);
}
function hurt(d) {
  if (p.god) return;
  if (p.guard > 0) d *= 1 - p.guardPct / 100; d = Math.max(1, Math.round(d)); p.hp -= d; p.hurtT = 4; floater(p.x, p.y - 20, '-' + d, '#ff6b6b'); beep(140, .08, 'sawtooth'); burst(p.x, p.y - 6, '#e53e3e', 4);
  if (p.hp <= 0) { log('คุณพ่ายแพ้... ฟื้นที่เมือง', 'bad'); p.hp = Math.round(p.maxHp * .5); enterMap('town', 512, 380); }
}
function monHit(m) {
  if (Math.random() * 100 >= clamp(80 + m.d.hit - p.flee, 5, 95)) { floater(p.x, p.y - 20, 'MISS', '#aaa'); return; }
  hurt(m.d.atk * rnd(.9, 1.1) * (100 - clamp(p.hard, 0, 80)) / 100 - p.soft);
}
const nearest = (rg, from = p) => { let b = null, bd = rg; for (const m of M.mons) { if (m.dead) continue; const d = dist(m, from); if (d < bd) { bd = d; b = m; } } return b; };
const ELC = { fire: '#ff7043', water: '#63b3ff', wind: '#9ae6b4', holy: '#fff3a0', earth: '#c9a66b' };
function shoot(t, sk, sl, basic, col, delay = 0) { const mg = JOBS[p.job].type === 'magic', kind = sk ? (sk.id === 'falcon' ? 'falcon' : sk.id === 'thunder' ? 'bolt' : sk.id === 'holylight' ? 'holy' : sk.el === 'fire' ? 'fire' : sk.magic ? 'mag' : 'arrow') : (mg ? 'mag' : 'arrow');
  projs.push({ x: p.x + p.face * 6, y: p.y - 14, t, sk, sl, basic, delay, kind, col: sk && sk.el && ELC[sk.el] || col, a: 0 }); }
function basicAttack(t) {
  const j = JOBS[p.job]; p.atkCd = p.aspd; p.swing = .2; p.face = t.x >= p.x ? 1 : -1;
  const n = (sLv('dblatk') && Math.random() < .05 * sLv('dblatk')) ? 2 : 1;
  for (let i = 0; i < n; i++) { if (j.range > 30) shoot(t, null, 0, true, j.type === 'magic' ? '#f687b3' : '#e8d9a8', i * .11); else dealDmg(t, null, 0, true); }
}
function useSkill(id, auto) {
  const sk = SK[id]; if (!sk) return false; const sl = sLv(id); if (!sl || sk.type === 'passive') return false;
  if ((p.cd[id] || 0) > 0) return false; const mp = skMp(id, sl); if (p.mp < mp) return false; const j = JOBS[p.job], fin = () => { p.mp -= mp; p.cd[id] = sk.cd; };
  if (sk.type === 'heal') { if (auto && p.hp >= p.maxHp) return false; fin(); const amt = Math.floor((p.lv + p.S.int) / 8 * (sk.mult[0] + sk.mult[1] * sl)); p.hp = Math.min(p.maxHp, p.hp + amt); floater(p.x, p.y - 22, '+' + amt, '#68d391', true); burst(p.x, p.y - 8, '#68d391', 6); FX.cast(id, sk, p); beep(700, .15, 'triangle'); return true; }
  if (sk.type === 'buff') { fin(); const dur = sk.dur[0] + sk.dur[1] * sl; if (sk.kind === 'bless') { p.bless = dur; p.blessLv = sl; recalc(); } else if (sk.kind === 'haste') { p.haste = dur; recalc(); } else { p.guard = dur; p.guardPct = Math.min(80, 30 + 8 * sl); }
    floater(p.x, p.y - 26, sk.n.toUpperCase(), '#63b3ff'); FX.cast(sk.kind === 'bless' ? 'bless' : sk.kind === 'haste' ? 'quicken' : 'guard', sk, p); beep(400, .15, 'triangle'); return true; }
  const rg = sk.magic ? Math.max(j.range, 90) : j.range, t = p.target && !p.target.dead ? p.target : nearest(rg + 30);
  if (!t) return false; if (dist(p, t) > rg + t.d.r) { if (!auto) p.target = t; return false; }
  fin(); p.swing = .3; p.face = t.x >= p.x ? 1 : -1; p.atkCd = Math.max(p.atkCd, .4); p.target = t; const proj = j.range > 30 || sk.magic;
  if (sk.type === 'single') { for (let h = 0; h < (sk.hits || 1); h++) { if (proj) shoot(t, sk, sl, false, undefined, h * .12); else dealDmg(t, sk, sl, false); } }
  else { const c = sk.self ? p : t; for (const m of M.mons.slice()) if (!m.dead && dist(m, c) <= sk.r + m.d.r) { dealDmg(m, sk, sl, false); if (sk.slow) m.slow = sk.slow; }
    FX.cast(id, sk, p, t); }
  beep(600, .12, 'sawtooth', .05); return true;
}
function autoCast(t) {
  for (const id of barSkills().slice().reverse()) { const sk = SK[id], sl = sLv(id); if ((p.cd[id] || 0) > 0 || p.mp < skMp(id, sl) || sk.type === 'heal') continue;
    if (sk.type === 'aoe') { const c = M.mons.filter(m => !m.dead && dist(m, sk.self ? p : t) < sk.r).length; if (c < 2 && !t.d.boss) continue; }
    if (sk.type === 'buff') { if (sk.kind === 'bless' && p.bless > 0) continue; if (sk.kind === 'haste' && p.haste > 0) continue; if (!sk.kind && !(p.guard <= 0 && M.mons.some(m => !m.dead && m.agg > 0 && dist(m, p) < 40))) continue; }
    if (useSkill(id, true)) return; }
}
function autoHeal() { if (p.hp < p.maxHp * .55) for (const id of barSkills()) if (SK[id].type === 'heal' && useSkill(id, true)) return; }
function usePotion() { if (p.potions < 1 || p.hp >= p.maxHp || p.potCd > 0) return; p.potions--; p.potCd = 2; const h = Math.round(p.maxHp * .4); p.hp = Math.min(p.maxHp, p.hp + h); floater(p.x, p.y - 22, '+' + h, '#68d391'); burst(p.x, p.y - 8, '#68d391', 8); beep(700, .1, 'triangle'); }

/* ================= UPDATE ================= */
function stepTo(e, tx, ty, sp, dt) { const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d < 1.5) return true; const s = Math.min(d, sp * dt); e.x += dx / d * s; e.y += dy / d * s; if (Math.abs(dx) > .5) e.face = dx > 0 ? 1 : -1; return d - s < 1.5; }
function update(dt) {
  T += dt; const j = JOBS[p.job];
  p.atkCd = Math.max(0, p.atkCd - dt); p.swing = Math.max(0, (p.swing || 0) - dt); p.guard = Math.max(0, (p.guard || 0) - dt); p.potCd = Math.max(0, (p.potCd || 0) - dt);
  FX.update(dt); FX.persist(p, dt, p.moving); p.autoPause = Math.max(0, (p.autoPause || 0) - dt); p.hurtT = Math.max(0, (p.hurtT || 0) - dt);
  for (const k in p.cd) p.cd[k] = Math.max(0, p.cd[k] - dt);
  if (p.bless > 0) { p.bless -= dt; if (p.bless <= 0) { p.bless = 0; recalc(); } } if (p.haste > 0) { p.haste -= dt; if (p.haste <= 0) { p.haste = 0; recalc(); } }
  p.mp = Math.min(p.maxMp, p.mp + p.maxMp * p.mpReg * dt); if (!p.hurtT) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * p.hpReg * dt);
  // keyboard move
  let kx = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0), ky = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0); if (JOY.x || JOY.y) { kx = JOY.x; ky = JOY.y; }
  p.moving = false;
  if (kx || ky) { const l = Math.hypot(kx, ky); p.x += kx / l * 58 * dt; p.y += ky / l * 58 * dt; if (kx) p.face = kx; p.moveTo = null; p.target = null; p.goNpc = null; p.autoPause = 1.5; p.moving = true; }
  else if (p.target && !p.target.dead) {
    const t = p.target, d = dist(p, t), rg = j.range + t.d.r;
    if (d > rg) { stepTo(p, t.x, t.y, 58, dt); p.moving = true; } else { p.face = t.x >= p.x ? 1 : -1; if (p.atkCd <= 0) { basicAttack(t); } }
    if (p.auto && d <= rg + 2) autoCast(t);
  } else {
    p.target = null;
    if (p.moveTo) { p.moving = true; if (stepTo(p, p.moveTo.x, p.moveTo.y, 58, dt)) p.moveTo = null; }
    else if (p.auto && !p.autoPause && M.d.mons.length) { const t = nearest(260); if (t) p.target = t; }
  }
  if (p.autoPot && p.hp < p.maxHp * (p.potPct || 40) / 100) usePotion(); if (p.auto) autoHeal();
  p.x = clamp(p.x, 8, MW - 8); p.y = clamp(p.y, 14, MH - 4);
  // npc / portal
  if (M.id === 'town') for (const n of NPCS) if (p.goNpc === n.id && dist(p, { x: n.x, y: n.y + 12 }) < 26) { p.goNpc = null; p.moveTo = null; openNpc(n.id); }
  for (const pt of M.d.portals) if (dist(p, pt) < 14 && !p.portalCd) { p.portalCd = 1.5; enterMap(pt.to, pt.tx, pt.ty); return; }
  p.portalCd = Math.max(0, (p.portalCd || 0) - dt);
  // projectiles
  for (const q of projs.slice()) { const t = q.t; if (t.dead) { projs.splice(projs.indexOf(q), 1); continue; } if (q.delay > 0) { q.delay -= dt; continue; } const dx = t.x - q.x, dy = t.y - 6 - q.y, d = Math.hypot(dx, dy); q.a = Math.atan2(dy, dx);
    const spd = q.kind === 'bolt' || q.kind === 'holy' ? 1500 : q.kind === 'arrow' ? 300 : q.kind === 'falcon' ? 280 : 220; if (d < 6) { dealDmg(t, q.sk, q.sl, q.basic); projs.splice(projs.indexOf(q), 1); } else { const s = Math.min(d, spd * dt); q.x += dx / d * s; q.y += dy / d * s; FX.projTick(q, dt); } }
  // monsters
  for (const m of M.mons.slice()) {
    if (m.dead) { if (!m.temp) { m.rt -= dt; if (m.rt <= 0) { m.dead = false; m.hp = m.max; m.x = m.hx; m.y = m.hy; m.agg = 0; m.phase2 = false; } } continue; }
    m.slow = Math.max(0, m.slow - dt); m.cd -= dt; m.flash = Math.max(0, m.flash - dt); m.agg = Math.max(0, m.agg - dt); m.w += dt;
    const sp = m.d.spd * (m.slow > 0 ? .4 : 1), d = dist(m, p); if (d < m.d.aggro && !m.d.boss) m.agg = Math.max(m.agg, 3); if (m.d.boss && d < m.d.aggro) m.agg = Math.max(m.agg, 3);
    if (m.d.boss) bossAI(m, dt, sp, d);
    else if (m.agg > 0) { if (d > m.d.r + 9) { stepTo(m, p.x, p.y, sp, dt); } else if (m.cd <= 0) { m.cd = 1.3; monHit(m); } if (dist(m, { x: m.hx, y: m.hy }) > 260) m.agg = 0; }
    else { if (!m.wt || m.wt < T) { m.wt = T + rnd(1.5, 4); m.wx = clamp(m.hx + rnd(-28, 28), 8, MW - 8); m.wy = clamp(m.hy + rnd(-20, 20), 10, MH - 4); } if (Math.random() < .5) stepTo(m, m.wx, m.wy, sp * .4, dt); }
  }
  // telegraphs
  for (const tl of M.tele.slice()) { tl.t += dt; if (tl.t >= tl.dur) { M.tele.splice(M.tele.indexOf(tl), 1);
    if (tl.k === 'c') { if (dist(p, tl) < tl.r) hurt(tl.dmg); burst(tl.x, tl.y, '#ff7043', 14, 60); }
    else { const L = Math.hypot(tl.x2 - tl.x, tl.y2 - tl.y), t = clamp(((p.x - tl.x) * (tl.x2 - tl.x) + (p.y - tl.y) * (tl.y2 - tl.y)) / (L * L), 0, 1); if (Math.hypot(p.x - (tl.x + (tl.x2 - tl.x) * t), p.y - (tl.y + (tl.y2 - tl.y) * t)) < tl.w) hurt(tl.dmg); if (tl.boss && !tl.boss.dead) { tl.boss.x = clamp(tl.x2, 20, MW - 20); tl.boss.y = clamp(tl.y2, 20, MH - 10); burst(tl.boss.x, tl.boss.y, '#ff7043', 10, 50); } } } }
  // bots
  for (const b of M.bots) { b.w += dt; b.fr += dt; if (b.w > 0) { if (!b.mv) { b.tx = clamp(b.x + rnd(-80, 80), 120, 900); b.ty = clamp(b.y + rnd(-60, 60), 100, 540); b.mv = true; } if (stepTo(b, b.tx, b.ty, 22, dt)) { b.mv = false; b.w = -rnd(1, 4); } } }
  M.botT -= dt; if (M.botT < 0) { M.botT = rnd(10, 22); const b = pick(M.bots); if (b) chat(b.name, pick(BOT_SAY), Math.random() < .7 ? 'w' : 'n'); }
  // floaters / parts
  for (const f of floaters) f.t += dt; floaters = floaters.filter(f => f.t < 1);
  for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 60 * dt; } parts = parts.filter(q => q.t < q.life);
}
function bossAI(b, dt, sp, d) {
  if (!b.phase2 && b.hp < b.max * .5) { b.phase2 = true; log('Crypt Lord: "ลุกขึ้นมา ทหารของข้า!"', 'bad'); for (let i = 0; i < 3; i++) { const s = spawn('skeleton'); s.temp = true; s.x = b.x + rnd(-30, 30); s.y = b.y + rnd(-20, 20); s.agg = 10; } }
  if (b.st === 'chase') { b.ct -= dt;
    if (b.agg > 0) { if (d > b.d.r + 10) stepTo(b, p.x, p.y, sp, dt); else if (b.cd <= 0) { b.cd = 1.8; monHit(b); } }
    if (b.ct <= 0 && b.agg > 0) { b.ct = rnd(3, 5); b.st = 'cast'; b.cast = 1.2;
      if (Math.random() < .5) { const n = b.phase2 ? 3 : 1; for (let i = 0; i < n; i++) M.tele.push({ k: 'c', x: clamp(p.x + (i ? rnd(-50, 50) : 0), 10, MW - 10), y: clamp(p.y + (i ? rnd(-40, 40) : 0), 10, MH - 10), r: 36, t: 0, dur: 1.2, dmg: 260 }); }
      else { const a = Math.atan2(p.y - b.y, p.x - b.x); M.tele.push({ k: 'l', x: b.x, y: b.y, x2: b.x + Math.cos(a) * 140, y2: b.y + Math.sin(a) * 140, w: 12, t: 0, dur: 1.2, dmg: 220, boss: b }); } } }
  else { b.cast -= dt; if (b.cast <= 0) b.st = 'chase'; }
}

/* ================= RENDER ================= */
const kFor = i => Math.max(1, Math.round(ZS[i] * STG * DPR));
function applyZoom() { Z = ZS[zi]; K = kFor(zi); LW = Math.ceil(cv.width / K); LH = Math.ceil(cv.height / K); lo.width = LW; lo.height = LH; $('#czp').textContent = Math.round(Z / 3 * 100) + '%'; }
function zoomStep(d) { let n = zi; do { n += d; } while (n >= 0 && n < ZS.length && kFor(n) === K); if (n < 0 || n >= ZS.length) return; zi = n; applyZoom(); try { localStorage.setItem('ef_zoom2', ZS[zi]); } catch (e) {} }
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2); const w = innerWidth, h = innerHeight;
  const bw = (w >= 1100 && h >= 620) ? 1280 : 960, bh = bw * 9 / 16; STG = Math.min(w / bw, h / bh); DW = Math.round(w / STG); DH = Math.round(h / STG);
  ST.style.width = DW + 'px'; ST.style.height = DH + 'px'; ST.style.transform = `translate(-50%,-50%) scale(${STG})`; ST.classList.toggle('sm', bw === 960);
  cv.width = Math.round(DW * STG * DPR); cv.height = Math.round(DH * STG * DPR);
  if (zoomSaved !== null && ZS.indexOf(+zoomSaved) >= 0) { zi = ZS.indexOf(+zoomSaved); zoomSaved = null; } else if (!resize.done) zi = bw === 1280 ? 5 : 3; resize.done = true;
  applyZoom(); $('#rot').classList.toggle('hidden', !(h > w * 1.05));
}
const TINT = {}; const tinted = k => TINT[k] || (TINT[k] = tint(SPR[k]));
function drawSpr(s, x, y, flip, white) {
  const w = s.width, h = s.height; g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1); g.drawImage(white || s, -(w / 2 | 0), -h + 2); g.restore();
}
function drawHuman(x, y, face, look, moving, swing, weapon, name) {
  const fr = moving ? [1, 0, 3, 0][(Math.floor(Math.max(0, T) * 8) % 4 + 4) % 4] : 0, FH = EFS.FH, FW = EFS.FW; g.drawImage(SPR.shadow, Math.round(x) - 7, Math.round(y) - 3);
  g.save(); g.translate(Math.round(x), Math.round(y) - (fr & 1)); if (face < 0) g.scale(-1, 1); const F = EFS.frames[look] || EFS.frames.novice;
  if (weapon && swing <= 0) g.drawImage(SPR[weapon], 4, -20 + (fr & 1 ? 0 : 0));
  g.drawImage(F[fr], -(FW >> 1), -FH + 2);
  if (weapon && swing > 0) { g.save(); g.translate(8, -6); g.rotate(-1.1 + (1 - swing / .3) * 2.3); g.drawImage(SPR[weapon], -3, -14); g.restore(); }
  g.restore();
}
function render() {
  const px = Math.round(p.x), py = Math.round(p.y);
  camX = clamp(px - (LW >> 1), 0, Math.max(0, MW - LW)); camY = clamp(py - (LH >> 1), 0, Math.max(0, MH - LH)); if (MW < LW) camX = Math.round((MW - LW) / 2); if (MH < LH) camY = Math.round((MH - LH) / 2); camX += FX.sx; camY += FX.sy;
  g.fillStyle = '#07070d'; g.fillRect(0, 0, LW, LH); g.save(); g.translate(-camX, -camY); g.drawImage(M.ground, 0, 0);
  // telegraphs
  for (const tl of M.tele) { const a = .25 + .35 * (tl.t / tl.dur); g.fillStyle = `rgba(255,60,40,${a})`;
    if (tl.k === 'c') { for (let y = -tl.r; y <= tl.r; y += 2) { const w = Math.sqrt(tl.r * tl.r - y * y); g.fillRect(Math.round(tl.x - w), Math.round(tl.y + y), Math.round(w * 2), 2); } }
    else { const n = 30; for (let i = 0; i <= n; i++) { const x = tl.x + (tl.x2 - tl.x) * i / n, y = tl.y + (tl.y2 - tl.y) * i / n; g.fillRect(Math.round(x - tl.w), Math.round(y - tl.w), tl.w * 2, tl.w * 2 > 10 ? 4 : 2); g.fillRect(Math.round(x - 1), Math.round(y - tl.w), 2, tl.w * 2); } } }
  // portals
  for (const pt of M.d.portals) { for (let i = 0; i < 12; i++) { const a = T * 2 + i * .52, rr = 9 + (i % 3); g.fillStyle = i % 2 ? '#b794f4' : '#76e4f7'; g.fillRect(Math.round(pt.x + Math.cos(a) * rr), Math.round(pt.y + Math.sin(a) * rr * .8 - 4), 2, 2); } g.fillStyle = 'rgba(160,120,255,.35)'; g.fillRect(pt.x - 6, pt.y - 10, 12, 12); }
  // town buildings
  if (M.id === 'town') for (const n of NPCS) { const hx = n.x - 18, hy = n.y - 40; g.fillStyle = '#c9a66b'; g.fillRect(hx, hy + 14, 36, 22); g.fillStyle = '#8b3a3a'; for (let i = 0; i < 12; i++) g.fillRect(hx - 3 + i, hy + 14 - i, 42 - i * 2, 1 + 0); g.fillStyle = '#a54a4a'; g.fillRect(hx - 2, hy + 2, 40, 12); g.fillStyle = '#6b3a1f'; g.fillRect(hx + 14, hy + 24, 8, 12); g.fillStyle = '#ffe9a8'; g.fillRect(hx + 4, hy + 20, 6, 6); g.fillRect(hx + 26, hy + 20, 6, 6); g.fillStyle = OUT; g.fillRect(hx - 3, hy + 36, 42, 1); }
  // y-sorted drawables
  FX.drawGround(g); const dr = [];
  for (const d of M.decor) if (d.x > camX - 20 && d.x < camX + LW + 20 && d.y > camY - 10 && d.y < camY + LH + 30) dr.push({ y: d.y, f: () => drawSpr(SPR[d.k], d.x, d.y) });
  if (M.id === 'town') for (const n of NPCS) dr.push({ y: n.y + 12, f: () => drawHuman(n.x, n.y + 12, 1, n.look, false, 0, null) });
  for (const b of M.bots) dr.push({ y: b.y, f: () => drawHuman(b.x, b.y, b.face, b.look, b.mv, 0, null) });
  for (const m of M.mons) if (!m.dead) dr.push({ y: m.y, f: () => { const bob = Math.sin(m.w * (m.t === 'jelly' ? 6 : 4)) * (m.t === 'jelly' ? 1.5 : .6); const s = SPR[m.t]; const sc = m.d.boss ? 2 : 1; g.save(); g.translate(Math.round(m.x), Math.round(m.y)); g.drawImage(SPR.shadow, -7 * sc, -3 * sc, 14 * sc, 6 * sc); if (m.face < 0 || (m.agg > 0 && p.x < m.x)) g.scale(-1, 1); g.drawImage(s, -s.width * sc / 2, -s.height * sc + 2 - Math.round(bob), s.width * sc, s.height * sc); if (m.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6; g.drawImage(tinted(m.t), -s.width * sc / 2, -s.height * sc + 2 - Math.round(bob), s.width * sc, s.height * sc); } g.restore();
    const bw = m.d.boss ? 32 : 14, by = Math.round(m.y - s.height * sc - 2); g.fillStyle = '#000'; g.fillRect(Math.round(m.x - bw / 2) - 1, by - 1, bw + 2, 4); g.fillStyle = '#e53e3e'; g.fillRect(Math.round(m.x - bw / 2), by, Math.round(bw * m.hp / m.max), 2);
    if (p.target === m) { g.fillStyle = '#ffe066'; const rr = m.d.r + 3; for (let a = 0; a < 6.28; a += .5) g.fillRect(Math.round(m.x + Math.cos(a + T * 2) * rr), Math.round(m.y + Math.sin(a + T * 2) * rr * .5 - 1), 1, 1); } } });
  dr.push({ y: p.y, f: () => { drawHuman(p.x, p.y, p.face, p.job, p.moving, p.swing, JOBS[p.job].w, p.name); FX.drawDome(g, p, T); } });
  dr.sort((a, b) => a.y - b.y).forEach(d => d.f());
  for (const q of projs) if (!(q.delay > 0)) FX.drawProj(g, q);
  for (const q of parts) { g.globalAlpha = 1 - q.t / q.life; g.fillStyle = q.col; g.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); } g.globalAlpha = 1;
  FX.drawAir(g, T);
  g.restore(); FX.drawScreen(g, LW, LH);
  // composite: pixel-perfect upscale
  ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, cv.width, cv.height); const k = K; ctx.drawImage(lo, 0, 0, LW * k, LH * k);
  // hi-res text overlay
  const S = (x, y) => [(Math.round(x) - camX) * k, (Math.round(y) - camY) * k]; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  const txt = (s, x, y, col, size, bold) => { ctx.font = `${bold ? 'bold ' : ''}${size * (STG * DPR)}px system-ui,sans-serif`; ctx.lineWidth = 3 * (STG * DPR); ctx.strokeStyle = '#000'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); };
  const lab = (s, x, y, bg, fg, size) => { ctx.font = `bold ${size * (STG * DPR)}px system-ui,sans-serif`; const w = ctx.measureText(s).width + 10 * (STG * DPR), h = (size + 6) * (STG * DPR), r = 4 * (STG * DPR); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h * .76, w, h, r); else ctx.rect(x - w / 2, y - h * .76, w, h); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = (STG * DPR); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke(); ctx.fillStyle = fg; ctx.fillText(s, x, y); };
  txt(`${p.name}  Lv.${p.lv}`, ...S(p.x, p.y + 10), '#fff', 11, true); { const [bx, by] = S(p.x, p.y + 13), w = 30 * k; ctx.fillStyle = '#000b'; ctx.fillRect(bx - w / 2 - 1, by - 1, w + 2, 5 * k + 1); ctx.fillStyle = '#e8546a'; ctx.fillRect(bx - w / 2, by, w * p.hp / p.maxHp, 2 * k); ctx.fillStyle = '#4a8fe8'; ctx.fillRect(bx - w / 2, by + 2.5 * k, w * p.mp / p.maxMp, 2 * k); }
  for (const b of M.bots) lab(b.name, ...S(b.x, b.y + 10), '#22304ddd', '#cfe3ff', 10);
  for (const n of NPCS) if (M.id === 'town') lab(n.label, ...S(n.x, n.y + 22), '#1f6b45ee', '#fff', 11);
  for (const pt of M.d.portals) txt('➤ ' + pt.label, ...S(pt.x, pt.y - 16), '#d6bcfa', 11, true);
  for (const m of M.mons) if (!m.dead && (p.target === m || m.d.boss)) txt(`${m.d.n} Lv${m.d.lv} ${EL[m.d.el]}/${SIZEN[m.d.size]}`, ...S(m.x, m.y - (m.d.boss ? 50 : 24)), m.d.boss ? '#ff8a80' : '#fff', m.d.boss ? 13 : 10, true);
  for (const f of floaters) txt(f.txt, ...S(f.x, f.y - f.t * 18), f.col, f.big ? 16 : 12, true);
}

/* ================= HUD ================= */
const ELI = { neutral: '⚪', water: '💧', earth: '⛰', fire: '🔥', wind: '🌀', holy: '✨', undead: '💀' };
const skIcon = id => { const k = SK[id]; if (k.type === 'heal') return '💚'; if (k.type === 'buff') return k.kind === 'haste' ? '⚡' : k.kind === 'bless' ? '✝' : '🛡'; if (k.el === 'fire') return '🔥'; if (k.el === 'water') return '❄'; if (k.el === 'wind') return '🌀'; if (k.el === 'holy') return '✨'; if (k.type === 'aoe') return '💥'; return JOBS[p.job].type === 'ranged' ? '🏹' : '🗡'; };
const mg = $('#mmc').getContext('2d'), pgx = $('#portrait').getContext('2d'); let lastBuff = '', lastTr = '', mmZoom = 1;
function drawMini() {
  const W = 184, H = 118; mg.imageSmoothingEnabled = false; mg.fillStyle = '#0a0f1c'; mg.fillRect(0, 0, W, H);
  const sc = Math.min(W / MW, H / MH) * mmZoom, fw = MW * sc, fh = MH * sc;
  const ox = fw <= W ? (W - fw) / 2 : clamp(W / 2 - p.x * sc, W - fw, 0), oy = fh <= H ? (H - fh) / 2 : clamp(H / 2 - p.y * sc, H - fh, 0), X = x => ox + x * sc, Y = y => oy + y * sc;
  mg.drawImage(M.ground, ox, oy, fw, fh); mg.fillStyle = 'rgba(0,0,0,.25)'; mg.fillRect(0, 0, W, H);
  mg.fillStyle = '#c79bff'; for (const pt of M.d.portals) { mg.fillRect(X(pt.x) - 3, Y(pt.y) - 3, 6, 6); }
  if (M.id === 'town') { mg.fillStyle = '#ffe066'; for (const n of NPCS) mg.fillRect(X(n.x) - 2, Y(n.y) - 2, 4, 4); }
  mg.fillStyle = '#6fb8ff'; for (const b of M.bots) mg.fillRect(X(b.x) - 1, Y(b.y) - 1, 3, 3);
  for (const m of M.mons) { if (m.dead) continue; mg.fillStyle = m.d.boss ? '#ff9f1c' : '#ff5a5a'; const z = m.d.boss ? 6 : 3; mg.fillRect(X(m.x) - z / 2, Y(m.y) - z / 2, z, z); }
  mg.strokeStyle = 'rgba(255,255,255,.45)'; mg.strokeRect(X(camX), Y(camY), LW * sc, LH * sc);
  mg.fillStyle = Math.floor(T * 3) % 2 ? '#fff' : '#ff3b3b'; mg.fillRect(X(p.x) - 2, Y(p.y) - 2, 5, 5);
}
function hud() {
  const j = JOBS[p.job], cap = CAPS[j.tier];
  $('#who').textContent = p.name; $('#job').textContent = j.n; $('#blv').textContent = `Base Lv. ${p.lv}`; $('#jlv').textContent = `Job Lv. ${p.jlv}`;
  $('#b-hp').style.width = p.hp / p.maxHp * 100 + '%'; $('#t-hp').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
  $('#b-mp').style.width = p.mp / p.maxMp * 100 + '%'; $('#t-mp').textContent = `${Math.floor(p.mp)}/${p.maxMp}`;
  const bx = p.lv >= MAXLV ? 100 : p.exp / need(p.lv) * 100, jx = p.jlv >= cap ? 100 : p.jexp / jneed(p.jlv) * 100;
  $('#b-xp').style.width = bx + '%'; $('#t-xp').textContent = p.lv >= MAXLV ? 'MAX' : bx.toFixed(1) + '%'; $('#b-jx').style.width = jx + '%'; $('#t-jx').textContent = p.jlv >= cap ? 'MAX' : jx.toFixed(1) + '%';
  $('#money').innerHTML = `🪙 ${p.zeny.toLocaleString()} &nbsp;🧪 ${p.potions}`;
  const sb = $('#statbtn'); sb.textContent = p.pts > 0 ? `แต้มสถานะ ${p.pts}` : 'สเตตัส'; sb.classList.toggle('has', p.pts > 0);
  const ab = $('#autobtn'); ab.classList.toggle('on', p.auto); ab.innerHTML = `AUTO<br>${p.auto ? 'เปิด' : 'ปิด'}`;
  $('#menugrid [data-a=stats]').classList.toggle('badge', p.pts > 0); $('#menugrid [data-a=skills]').classList.toggle('badge', p.skp > 0 && jobSk().some(skReady));
  $('#menugrid [data-a=quests]').classList.toggle('badge', QUESTS.some(q => (p.q.prog[q.id] || 0) >= q.need && !p.q.claimed[q.id]));
  pgx.imageSmoothingEnabled = false; pgx.clearRect(0, 0, 52, 52); pgx.drawImage(SPR[p.job], 3, 6, 20, 20, 0, 0, 52, 52);
  $('#pty-n').textContent = `👑 ${p.name} Lv.${p.lv}`; $('#p-hp').style.width = p.hp / p.maxHp * 100 + '%'; $('#p-mp').style.width = p.mp / p.maxMp * 100 + '%';
  $('#online').textContent = `● ${M.bots.length + 1} ผู้เล่นในแมพ (จำลอง)`;
  const tg = p.target && !p.target.dead ? p.target : null; $('#target').classList.toggle('hidden', !tg);
  if (tg) { $('#tg-n').innerHTML = `${ELI[tg.d.el]} ${tg.d.n} <small>Lv.${tg.d.lv} · ${SIZEN[tg.d.size]}</small>`; $('#tg-b').style.width = tg.hp / tg.max * 100 + '%'; $('#tg-t').textContent = `${Math.max(0, Math.ceil(tg.hp))}/${tg.max}`; }
  const bf = [[p.guard, '🛡'], [p.bless, '✝'], [p.haste, '⚡']].filter(b => b[0] > 0).map(b => `<div class="buff">${b[1]}<b>${Math.ceil(b[0])}</b></div>`).join(''); if (bf !== lastBuff) { $('#buffs').innerHTML = bf; lastBuff = bf; }
  const dn = QUESTS.filter(q => p.q.claimed[q.id]).length, open = QUESTS.filter(q => !p.q.claimed[q.id]).slice(0, 2);
  const tr = `${dn}/${QUESTS.length} ▸|` + open.map(q => { const pr = p.q.prog[q.id] || 0; return `<div class="${pr >= q.need ? 'done' : ''}"><span>${pr >= q.need ? '❗ ' : ''}${q.t}</span><span>${pr}/${q.need}</span></div>`; }).join(''); if (tr !== lastTr) { $('#tr-t').textContent = tr.split('|')[0]; $('#tr-b').innerHTML = tr.split('|')[1]; lastTr = tr; }
  $('#mmn').textContent = M.d.n; $('#mmco').textContent = `${p.x / 16 | 0}, ${p.y / 16 | 0}`; drawMini();
  document.querySelectorAll('.sk').forEach(e => { const id = p.hb[+e.dataset.r][+e.dataset.i]; if (!id) return; const cd = e.querySelector('.cd');
    if (id === 'pot') { cd.style.height = (p.potCd > 0 ? p.potCd / 2 * 100 : 0) + '%'; e.querySelector('small').textContent = 'ยา×' + p.potions; return; } if (id === 'atk') return;
    const sk = SK[id]; e.classList.toggle('lock', p.mp < skMp(id, sLv(id))); cd.style.height = ((p.cd[id] || 0) > 0 ? p.cd[id] / sk.cd * 100 : 0) + '%'; });
}
const HBN = 9, HBR = 2;
const slotIcon = id => id === 'pot' ? '🧪' : id === 'atk' ? '⚔' : skIcon(id);
const slotName = id => id === 'pot' ? 'ยา' : id === 'atk' ? 'โจมตี' : SK[id].n;
function hbSync() {
  if (!p.hb) p.hb = [];
  while (p.hb.length < HBR) p.hb.push(Array(HBN).fill(null)); p.hb.length = HBR; p.hbSeen = p.hbSeen || {};
  p.hb.forEach(r => r.forEach((id, i) => { if (id && id !== 'pot' && id !== 'atk' && !barSkills().includes(id)) r[i] = null; }));
  const place = id => { for (const r of p.hb) { const k = r.indexOf(null); if (k >= 0) { r[k] = id; return; } } };
  for (const id of barSkills()) if (!p.hbSeen[id]) { p.hbSeen[id] = 1; place(id); }
  for (const id of ['pot', 'atk']) if (!p.hbSeen[id]) { p.hbSeen[id] = 1; let k = -1; for (let i = HBN - 1; i >= 0; i--) if (!p.hb[0][i]) { k = i; break; } if (k >= 0) p.hb[0][k] = id; else place(id); }
}
function buildSkillBar() {
  hbSync(); let h = '';
  for (const r of [1, 0]) { h += `<div class="hrow${r ? ' f' : ''}">`; p.hb[r].forEach((id, i) => { const mp = id && id !== 'pot' && id !== 'atk' ? skMp(id, sLv(id)) : 0;
    h += `<div class="sk${id ? '' : ' empty'}" data-r="${r}" data-i="${i}" data-a="slot" draggable="true"><span class="k">${r ? 'F' : ''}${i + 1}</span>${id ? `${slotIcon(id)}<small>${slotName(id)}</small>${mp ? `<span class="sp">SP${mp}</span>` : ''}` : ''}<div class="cd"></div></div>`; }); h += '</div>'; }
  $('#skills').innerHTML = h;
}
function atkNearest() { const t = p.target && !p.target.dead ? p.target : nearest(300); if (t) { p.target = t; p.moveTo = null; p.autoPause = 0; } }
function hbUse(r, i) { const id = p.hb[r][i]; if (id === 'pot') usePotion(); else if (id === 'atk') atkNearest(); else if (id) useSkill(id); }
function closePicker() { const d = $('#picker'); if (d) d.remove(); }
function openPicker(r, i, el) {
  closePicker(); const d = document.createElement('div'); d.id = 'picker'; ST.appendChild(d); let h = `<b>ช่อง ${r ? 'F' : ''}${i + 1}</b>`;
  [...barSkills(), 'pot', 'atk'].forEach(id => { h += `<div data-pick="${id}">${slotIcon(id)} ${slotName(id)}</div>`; }); h += '<div data-pick="">✖ ล้างช่อง</div>'; d.innerHTML = h;
  const q = el.getBoundingClientRect(), sr = ST.getBoundingClientRect(); d.style.left = clamp((q.left - sr.left) / STG, 4, DW - 170) + 'px'; d.style.bottom = ((sr.bottom - q.top) / STG + 6) + 'px';
  d.onclick = e => { const o = e.target.closest('[data-pick]'); if (!o) return; p.hb[r][i] = o.dataset.pick || null; closePicker(); buildSkillBar(); };
}

/* ================= PANELS ================= */
let cur = null, tab = '';
function openPanel(name, t) { cur = name; if (t) tab = t; renderPanel(); $('#panel').classList.remove('hidden'); }
function closePanel() { cur = null; $('#panel').classList.add('hidden'); }
function openNpc(id) { ({ shop: () => openPanel('shop', 'weapon'), smith: () => openPanel('smith'), job: () => openPanel('job'), quest: () => openPanel('quests'),
  heal: () => { p.hp = p.maxHp; p.mp = p.maxMp; log('หมอรักษาคุณจนเต็ม ❤', 'sys'); floater(p.x, p.y - 20, 'HEAL', '#68d391'); beep(660, .2, 'triangle'); } })[id](); }
const itName = i => `${ITEMS[i.id].n}${i.enh ? ' +' + i.enh : ''}`;
const itStat = i => { const d = ITEMS[i.id]; return d.slot === 'weapon' ? `WLv${d.wlv} · ATK ${d.atk + i.enh * WREF[d.wlv - 1]} · safe +${safeLim(i)}` : `DEF ${(d.def * (1 + .1 * i.enh) + i.enh).toFixed(0)} · HP +${(d.hp * (1 + .1 * i.enh)).toFixed(0)} · safe +4`; };
const smithCost = i => Math.round(Math.max(100, ITEMS[i.id].price * .1) * Math.pow(i.enh + 1, 1.5));
const skDesc = (id, l) => { const s = SK[id]; if (s.type === 'passive') return s.d; const L = Math.max(l, 1), mp = skMp(id, L);
  if (s.type === 'heal') return `ฟื้น HP ตามสูตร (Lv+INT)/8 · SP ${mp} · CD ${s.cd}s`; if (s.type === 'buff') return `${s.d} · ${Math.round(s.dur[0] + s.dur[1] * L)} วิ · SP ${mp}`;
  return `${Math.round((s.mult[0] + s.mult[1] * L) * 100)}%${s.hits ? ' ×' + s.hits : ''}${s.type === 'aoe' ? ' วงกว้าง' : ''}${s.magic ? ' เวท' : ''}${s.el ? ' [' + EL[s.el] + ']' : ''} · SP ${mp} · CD ${s.cd}s`; };
function renderPanel() {
  const T_ = $('#panel-t'), B = $('#panel-b'); let h = '';
  const tabs = arr => `<div class="tabs">${arr.map(([k, n]) => `<button data-a="tab" data-v="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (cur === 'stats') { T_.textContent = '📊 สเตตัส'; const S = p.S;
    h += `<div class="row"><div>Stat Point คงเหลือ: <b class="gold">${p.pts}</b><small>ต้นทุน/แต้ม = floor((ค่า−1)/10)+2 · แจกอัตโนมัติเปิดอยู่ถ้าตั้งค่าไว้</small></div><button data-a="autostat">แจกอัตโนมัติ</button></div>`;
    STN.forEach(s => { const v = p.st[s], c = statCost(v), bonus = S[s] - v; h += `<div class="row"><div><b>${s.toUpperCase()}</b> ${v}${bonus ? `<span class="good"> +${bonus}</span>` : ''}<small>${STD[s]}</small></div><button data-a="stat" data-v="${s}" ${p.pts < c || v >= 99 ? 'disabled' : ''}>+1 (${c})</button></div>`; });
    h += `<h4>ค่าที่คำนวณได้</h4><div class="grid" style="grid-template-columns:repeat(2,1fr)"><div>ATK ${p.atk.toFixed(0)} (stat ${p.statAtk} + อาวุธ ${p.wAtk.toFixed(0)})</div><div>MATK ${p.matkMin.toFixed(0)}–${p.matkMax.toFixed(0)}</div><div>HIT ${p.hit}</div><div>FLEE ${p.flee}</div><div>CRIT ${p.crit.toFixed(1)}%</div><div>ความเร็ว ${(1 / p.aspd).toFixed(2)}/วิ</div><div>DEF ${p.hard.toFixed(0)}% + ${p.soft.toFixed(0)}</div><div>MDEF ${p.mdefv}</div></div>
    <p class="note">โอกาสโดน = 80 + HIT − FLEE ศัตรู (5–95%) · คริติคอลไม่สนใจ FLEE/DEF และแรง ×1.4 (ฐานสูตรจากข้อมูล RO ที่ตรวจสอบได้ บางค่าปรับสมดุลเอง)</p>`; }
  else if (cur === 'skills') { T_.textContent = '✨ สกิล'; h += `<div class="row"><div>Skill Point: <b class="gold">${p.skp}</b> · Job Lv ${p.jlv}/${CAPS[JOBS[p.job].tier]}<small>ลากสกิล (ที่ไม่ใช่ passive) ไปวางที่ Hotbar ด้านล่างได้</small></div><button data-a="autolearn">แจกอัตโนมัติ</button></div>`;
    jobSk().forEach(id => { const s = SK[id], l = p.skl[id] || 0, req = s.need ? Object.entries(s.need).map(([k, v]) => `${SK[k].n} Lv${v}`).join(', ') : '', ok = skReady(id);
      h += `<div class="row" ${s.type !== 'passive' && l ? `draggable="true" data-drag="${id}" title="ลากไปวางที่ Hotbar"` : ''}><div><b>${s.n}</b> <span class="gold">${l}/${s.max}</span>${s.type === 'passive' ? ' <span class="dim">(passive)</span>' : ''}<small>${skDesc(id, l)}${req ? ' · ต้องมี ' + req : ''}</small></div><button data-a="skup" data-v="${id}" ${p.skp > 0 && ok ? '' : 'disabled'}>+1</button></div>`; }); }
  else if (cur === 'bag') { T_.textContent = '🎒 ตัวละคร & กระเป๋า'; const wa = itemOf(p.eq.weapon), ar = itemOf(p.eq.armor);
    h += `<div class="row"><div><b>${p.name}</b> · ${JOBS[p.job].n} Base Lv${p.lv} / Job Lv${p.jlv}<small>ATK ${p.atk.toFixed(0)} · DEF ${p.hard.toFixed(0)}%+${p.soft.toFixed(0)} · CRIT ${p.crit.toFixed(0)}% · EXP +${(p.expB * 100).toFixed(0)}% · DROP +${(p.dropB * 100).toFixed(0)}%</small></div></div>
    <div class="row"><div>⚔ ${wa ? itName(wa) : '-'}<small>${wa ? itStat(wa) : ''}</small></div><div>🛡 ${ar ? itName(ar) : '-'}<small>${ar ? itStat(ar) : ''}</small></div></div><h4>ไอเทมที่มี</h4>`;
    p.items.forEach(i => { const eq = p.eq.weapon === i.uid || p.eq.armor === i.uid; h += `<div class="row"><div>${ITEMS[i.id].slot === 'weapon' ? '⚔' : '🛡'} ${itName(i)}<small>${itStat(i)}</small></div><div>${eq ? '<span class="good">สวมอยู่</span>' : `<button data-a="equip" data-v="${i.uid}">สวม</button>`}</div></div>`; }); }
  else if (cur === 'cards') { T_.textContent = '🃏 สมุดการ์ด'; const sc = slotCount();
    h += `<p class="dim">ช่องการ์ด ${p.slots.length}/${sc} (เพิ่มที่ Lv8/15/25) · ได้การ์ดซ้ำ 3 ใบ = ★★ (x1.5), 6 ใบ = ★★★ (x2)</p><div class="grid">`;
    for (const id in CARDS) { const c = p.cards[id] || 0, st = cardStar(id), eq = p.slots.includes(id);
      h += `<div class="card ${c ? 'own' : ''} ${eq ? 'eq' : ''}"><b>${c ? CARDS[id].n : '???'}</b> ${'★'.repeat(st)}<br><span class="dim">${c ? effTxt(CARDS[id].e, STARM[st]) : 'ยังไม่เคยได้'}</span><br>จำนวน ${c}<br>${c ? (eq ? `<button data-a="uncard" data-v="${id}">ถอด</button>` : `<button data-a="card" data-v="${id}" ${p.slots.length >= sc ? 'disabled' : ''}>ใส่</button>`) : ''}</div>`; }
    h += '</div>'; }
  else if (cur === 'quests') { T_.textContent = '📜 ภารกิจประจำวัน';
    h += '<div class="row"><div>ภารกิจรีเซ็ตทุกวัน · ล็อกอินติดต่อกันได้รางวัลเพิ่ม<small>streak ปัจจุบัน: ' + p.streak.n + ' วัน</small></div></div>';
    QUESTS.forEach(q => { const pr = p.q.prog[q.id] || 0, done = pr >= q.need, cl = p.q.claimed[q.id]; h += `<div class="row"><div>${q.t}<small>${pr}/${q.need} · รางวัล 🪙${q.rew.zeny}${q.rew.potions ? ' 🧪' + q.rew.potions : ''}</small></div><div>${cl ? '<span class="good">รับแล้ว</span>' : `<button data-a="claim" data-v="${q.id}" ${done ? '' : 'disabled'}>รับ</button>`}</div></div>`; }); }
  else if (cur === 'settings') { T_.textContent = '⚙ ตั้งค่า'; const st = ['gen', 'auto', 'data'].includes(tab) ? tab : 'gen'; tab = st;
    const sw = (a, on, t, sub) => `<div class="row"><div>${t}${sub ? `<small>${sub}</small>` : ''}</div><button data-a="${a}" class="${on ? 'on' : 'off'}">${on ? 'เปิด' : 'ปิด'}</button></div>`;
    h += tabs([['gen', '🔊 ทั่วไป'], ['auto', '🤖 ออโต้'], ['data', '💾 ข้อมูล']]);
    if (st === 'gen') h += `<h4>เสียง</h4>${sw('tmute', !muted, 'เสียงเอฟเฟกต์')}<h4>หน้าจอ</h4><div class="row"><div>ซูมกล้อง<small>ล้อเมาส์ / จีบนิ้ว / ปุ่ม + − ที่มุมขวาบน</small></div><div><button data-a="zout">−</button> <button data-a="zin">+</button></div></div>`;
    else if (st === 'auto') { const pp = p.potPct || 40; h += `<h4>ต่อสู้อัตโนมัติ</h4>${sw('tauto', p.auto, 'ออโต้ต่อสู้', 'ตีมอนสเตอร์ ร่ายสกิล และฮีลเอง (ปุ่ม AUTO / Space)')}
    <h4>ยา</h4>${sw('tpot', p.autoPot, 'ใช้ยาอัตโนมัติ')}<div class="row"><div>ใช้ยาเมื่อ HP ต่ำกว่า</div><div>${[20, 40, 60, 80].map(v => `<button data-a="potpct" data-v="${v}" class="${pp === v ? 'on' : 'off'}">${v}%</button>`).join(' ')}</div></div>
    <h4>เลเวลอัพ</h4>${sw('tstat', p.autoStat, 'แจก Stat Point อัตโนมัติ', 'ตามแนวทางของอาชีพ')}${sw('tskill', p.autoSkill, 'แจก Skill Point อัตโนมัติ', 'เรียนสกิลตามลำดับของอาชีพ')}`; }
    else h += `<h4>เซฟ</h4><div class="row"><div>ลบเซฟและเริ่มใหม่<small>ลบข้อมูลทั้งหมดถาวร</small></div><button data-a="reset">ลบเซฟ</button></div><p class="note">ผู้เล่นอื่นที่เห็นเป็นบอตจำลอง ยังไม่ใช่เซิร์ฟเวอร์ออนไลน์จริง</p>`; }
  else if (cur === 'shop') { T_.textContent = '🏪 ร้านค้า'; h += tabs([['weapon', 'อาวุธ'], ['armor', 'เกราะ'], ['potion', 'ยา'], ['sell', 'ขาย']]);
    if (tab === 'potion') h += `<div class="row"><div>🧪 ยาฟื้นฟู (40% HP)<small>50z/ขวด · มี ${p.potions}</small></div><div><button data-a="buyp" data-v="1" ${p.zeny < 50 ? 'disabled' : ''}>x1</button> <button data-a="buyp" data-v="10" ${p.zeny < 500 ? 'disabled' : ''}>x10</button></div></div>`;
    else if (tab === 'sell') { const l = p.items.filter(i => p.eq.weapon !== i.uid && p.eq.armor !== i.uid); h += l.length ? '' : '<p class="dim">ไม่มีของที่ขายได้</p>'; l.forEach(i => { const v = Math.round((ITEMS[i.id].price || 400) * .4 * (1 + i.enh * .5)); h += `<div class="row"><div>${itName(i)}<small>${itStat(i)}</small></div><button data-a="sell" data-v="${i.uid}">ขาย 🪙${v}</button></div>`; }); }
    else Object.entries(ITEMS).filter(([k, v]) => v.slot === tab && v.price > 0).forEach(([k, v]) => { h += `<div class="row"><div>${v.n}<small>${v.slot === 'weapon' ? 'WLv' + v.wlv + ' · ATK ' + v.atk : 'DEF ' + v.def + ' · HP +' + v.hp}</small></div><button data-a="buy" data-v="${k}" ${p.zeny < v.price ? 'disabled' : ''}>🪙 ${v.price}</button></div>`; }); }
  else if (cur === 'smith') { T_.textContent = '🔨 ช่างตีเหล็ก';
    h += '<p class="dim">ตีถึง safe limit สำเร็จ 100% (อาวุธ WLv1/2/3/4 = +7/+6/+5/+4 · เกราะ +4) เกินนั้นเสี่ยง ถ้าพลาดลด −1 (ไม่พังแบบ RO ต้นฉบับ) · pity +6%/ครั้งที่พลาด · สูงสุด +10 · ATK ต่อ +1: WLv1/2/3/4 = 2/3/5/7</p>';
    p.items.forEach(i => { const rate = refRate(i), c = smithCost(i); h += `<div class="row"><div>${itName(i)} <small>${itStat(i)} · ${i.enh >= 10 ? 'MAX' : `โอกาส ${rate}%${i.pity ? ' (pity +' + i.pity * 6 + '%)' : ''} · ค่าตี 🪙${c}`}</small></div><button data-a="enh" data-v="${i.uid}" ${i.enh >= 10 || p.zeny < c ? 'disabled' : ''}>ตีบวก</button></div>`; }); }
  else if (cur === 'job') { T_.textContent = '🎓 ครูฝึก'; const j = JOBS[p.job];
    if (j.tier === 0) { if (p.jlv < 10) h += `<p>กลับมาเมื่อ <b>Job Lv10</b> เพื่อเปลี่ยนอาชีพ (ตอนนี้ Job Lv${p.jlv})</p>`; else { h += '<p>เลือกอาชีพแรก</p>'; Object.entries(JOBS).filter(([k, v]) => v.tier === 1).forEach(([k, v]) => h += `<div class="row"><div><b>${v.n}</b><small>${v.d}</small></div><button data-a="job" data-v="${k}">เลือก</button></div>`); } }
    else if (j.tier === 1) { const nx = Object.entries(JOBS).filter(([k, v]) => v.from === p.job); if (p.jlv < 25 || p.lv < 25) h += `<p>อาชีพขั้นสูงต้อง <b>Job Lv25 และ Base Lv25</b> (ตอนนี้ Base ${p.lv} / Job ${p.jlv})</p>`; else nx.forEach(([k, v]) => h += `<div class="row"><div><b>${v.n}</b><small>${v.d}</small></div><button data-a="job" data-v="${k}">เปลี่ยน</button></div>`); }
    else h += `<p>คุณเป็น <b>${j.n}</b> อาชีพขั้นสูงสุดในเดโมนี้</p>`;
    h += `<div class="row"><div>รีเซ็ตสเตตัส & สกิล<small>คืนแต้มทั้งหมด · ค่าบริการ 🪙${p.lv * 300}</small></div><button data-a="resetall" ${p.zeny < p.lv * 300 ? 'disabled' : ''}>รีเซ็ต</button></div>`; }
  else if (cur === 'gm') { T_.textContent = '🛡 เมนูแอดมิน (GM)'; const b = (v, n, d) => `<button data-a="gm" data-v="${v}">${n}</button>`;
    h += '<p class="note">เมนูทดสอบฝั่งไคลเอนต์ — ใครเปิดซอร์สก็เห็นคำสั่ง ไม่ปลอดภัยสำหรับเกมออนไลน์จริง</p>';
    h += `<div class="gmbar"><span>🛡 โหมดแอดมิน (ทดสอบ)</span><button data-a="gmoff">ปิดโหมดแอดมิน</button></div><h4>ตัวละคร</h4><div class="tabs">${b('lvup', 'Base Lv +1')}${b('lv10', 'Lv 10')}${b('lv25', 'Lv 25')}${b('lvmax', 'Lv MAX')}${b('jlvup', 'Job Lv +1')}${b('pts', 'Stat +20')}${b('skp', 'Skill +10')}${b('heal', 'ฟื้นเต็ม')}${b('god', p.god ? 'อมตะ: เปิด' : 'อมตะ: ปิด')}${b('expx', 'EXP ×10: ' + (p.gmExp > 1 ? 'เปิด' : 'ปิด'))}</div>`;
    h += `<h4>เงินและไอเทม</h4><div class="tabs">${b('zeny', '🪙 +100,000')}${b('potions', '🧪 +50')}${b('cards', 'การ์ดทุกใบ ×3')}${b('items', 'ไอเทมทุกชิ้น')}${b('enh', 'ตีบวกทุกชิ้น +1')}</div>`;
    h += `<h4>อาชีพ (บังคับเปลี่ยน)</h4><div class="tabs">${Object.entries(JOBS).map(([k, v]) => b('job:' + k, v.n)).join('')}</div>`;
    h += `<h4>วาร์ป</h4><div class="tabs">${Object.entries(MAPS).map(([k, v]) => b('map:' + k, v.n)).join('')}</div>`;
    h += `<h4>มอนสเตอร์</h4><div class="tabs">${b('killall', 'ฆ่าทั้งหมดในแมพ')}${Object.entries(MON).map(([k, v]) => b('spawn:' + k, 'เสก ' + v.n)).join('')}</div>`;
    h += `<h4>ภารกิจ</h4><div class="tabs">${b('qdone', 'ทำครบทุกภารกิจ')}${b('qreset', 'รีเซ็ตภารกิจ')}</div>`; }
  else if (cur === 'elem') { T_.textContent = '🔮 ตารางธาตุ'; const E = Object.keys(EL); h += '<p class="dim">แถว = ธาตุโจมตี · คอลัมน์ = ธาตุเป้าหมาย (% ดาเมจ) ตัวเลขเป็นค่าประมาณของเกมนี้ ไม่ใช่ตารางเต็มของ RO</p><table class="et"><tr><th></th>' + E.map(e => `<th>${EL[e]}</th>`).join('') + '</tr>';
    E.forEach(a => { h += `<tr><th>${EL[a]}</th>` + E.map(d => { const v = Math.round(elMul(a, d) * 100); return `<td class="${v > 100 ? 'up' : v < 100 ? 'dn' : ''}">${v}</td>`; }).join('') + '</tr>'; }); h += '</table>';
    h += '<h4>มอนสเตอร์</h4>' + Object.values(MON).map(m => `<div class="row"><div>${m.n} Lv${m.lv}<small>${EL[m.el]} · ขนาด${SIZEN[m.size]} · FLEE ${m.flee}</small></div></div>`).join(''); }
  else if (cur === 'boss') { const m = MON.lord; T_.textContent = '👹 บอส'; h += `<div class="row"><div><b>${m.n}</b> Lv${m.lv}<small>${EL[m.el]} · ขนาด${SIZEN[m.size]} · HP ${m.hp.toLocaleString()} · ATK ${m.atk}<br>อยู่ที่ สุสานราชา · เกิดใหม่ทุก 60 วินาที · มีวงแดงบอกจุดโจมตี หลบให้ทัน<br>ดรอป: การ์ด Crypt Lord (15%) · ดาบราชา (25%) · 🪙 ~${m.zeny}</small></div></div><p class="note">แนะนำ Lv20+ ใช้ธาตุศักดิ์สิทธิ์ (ได้เปรียบ vs อันเดด) และยาเตรียมไว้</p>`; }
  else if (cur === 'help') { T_.textContent = '📖 คู่มือ'; h += `<div class="row"><div>เดิน<small>คลิก/แตะพื้น · WASD/ลูกศร · จอยสติ๊ก (มือถือ)</small></div></div><div class="row"><div>ต่อสู้<small>คลิกมอนสเตอร์เพื่อล็อกเป้า · เปิด AUTO (Space) ให้ตีเอง</small></div></div>
    <div class="row"><div>Hotbar<small>แถวล่างปุ่ม 1-9 · แถวบนปุ่ม F1-F9 · ลากสกิลจากหน้าสกิลลงช่อง · คลิกขวา/กดค้างเพื่อล้างหรือเลือก</small></div></div><div class="row"><div>ปุ่มลัด<small>V สเตตัส · K สกิล · B กระเป๋า · C การ์ด · Q ภารกิจ</small></div></div>`; }
  else if (cur === 'login') { T_.textContent = '🎁 ล็อกอินรายวัน'; h += `<p>ล็อกอินติดต่อกัน <b>${p.streak.n}</b> วัน!</p><p>รางวัล: 🪙${Math.min(7, p.streak.n) * 300}${p.streak.n % 7 === 0 ? ' + 🧪15 (โบนัสวันที่ 7)' : ''}</p><button data-a="loginok">รับรางวัล</button>`; }
  else if (cur === 'offline') { T_.textContent = '🌙 รางวัลตอนออฟไลน์'; h += off; h += '<p><button data-a="close">ตกลง</button></p>'; }
  B.innerHTML = h;
}
let off = '';
function gmDo(v) {
  const [c, x] = v.split(':');
  if (c === 'lvup') giveExp(need(p.lv) - p.exp, 0); else if (c === 'lv10' || c === 'lv25' || c === 'lvmax') { const t = c === 'lvmax' ? MAXLV : +c.slice(2); while (p.lv < t) giveExp(need(p.lv) - p.exp, 0); }
  else if (c === 'jlvup') giveExp(0, jneed(p.jlv) - p.jexp); else if (c === 'pts') { p.pts += 20; p.ptsAll += 20; if (p.autoStat) autoStats(); } else if (c === 'skp') { p.skp += 10; p.skpAll += 10; if (p.autoSkill) autoLearn(); }
  else if (c === 'heal') { p.hp = p.maxHp; p.mp = p.maxMp; } else if (c === 'god') p.god = !p.god; else if (c === 'expx') p.gmExp = p.gmExp > 1 ? 1 : 10;
  else if (c === 'zeny') p.zeny += 100000; else if (c === 'potions') p.potions += 50; else if (c === 'cards') { for (const id in CARDS) p.cards[id] = (p.cards[id] || 0) + 3; recalc(); }
  else if (c === 'items') { for (const id in ITEMS) p.items.push({ uid: p.uid++, id, enh: 0, pity: 0 }); } else if (c === 'enh') { p.items.forEach(i => { if (i.enh < 10) i.enh++; }); recalc(); }
  else if (c === 'job') { p.job = x; p.jlv = 1; p.jexp = 0; p.skp++; p.skpAll++; if (p.autoStat) autoStats(); if (p.autoSkill) autoLearn(); recalc(); p.hp = p.maxHp; p.mp = p.maxMp; buildSkillBar(); }
  else if (c === 'map') { enterMap(x, x === 'town' ? 512 : 70, x === 'town' ? 380 : 320); p.portalCd = 1.5; }
  else if (c === 'killall') { for (const m of M.mons.slice()) if (!m.dead) kill(m); }
  else if (c === 'spawn') { const m = spawn(x); m.x = m.hx = clamp(p.x + 50, 20, MW - 20); m.y = m.hy = p.y; m.temp = true; m.agg = 10; }
  else if (c === 'qdone') QUESTS.forEach(q => { p.q.prog[q.id] = q.need; }); else if (c === 'qreset') p.q = { day: p.q.day, prog: {}, claimed: {} };
  recalc(); buildSkillBar();
}
function act(a, v) {
  if (a === 'close') return closePanel();
  if (a === 'tab') tab = v;
  else if (a === 'stat') { const c = statCost(p.st[v]); if (p.pts >= c && p.st[v] < 99) { p.pts -= c; p.st[v]++; recalc(); } }
  else if (a === 'autostat') autoStats();
  else if (a === 'skup') { if (p.skp > 0 && skReady(v)) { learn(v); recalc(); buildSkillBar(); } }
  else if (a === 'autolearn') autoLearn();
  else if (a === 'equip') { const i = itemOf(+v); p.eq[ITEMS[i.id].slot] = i.uid; recalc(); }
  else if (a === 'card') { if (p.slots.length < slotCount() && !p.slots.includes(v)) p.slots.push(v); recalc(); }
  else if (a === 'uncard') { p.slots = p.slots.filter(x => x !== v); recalc(); }
  else if (a === 'claim') { const q = QUESTS.find(x => x.id === v); if ((p.q.prog[v] || 0) >= q.need && !p.q.claimed[v]) { p.q.claimed[v] = 1; p.zeny += q.rew.zeny; p.potions += q.rew.potions || 0; log(`รับรางวัลภารกิจ: ${q.t}`, 'sys'); beep(800, .2, 'triangle'); } }
  else if (a === 'tauto') p.auto = !p.auto; else if (a === 'potpct') p.potPct = +v; else if (a === 'zout') zoomStep(-1); else if (a === 'zin') zoomStep(1); else if (a === 'tpot') p.autoPot = !p.autoPot; else if (a === 'tmute') muted = !muted; else if (a === 'tstat') p.autoStat = !p.autoStat; else if (a === 'tskill') p.autoSkill = !p.autoSkill;
  else if (a === 'reset') { if (confirm('ลบเซฟทั้งหมด?')) { localStorage.removeItem(KEY); p = null; location.reload(); } return; }
  else if (a === 'buyp') { const n = +v; if (p.zeny >= 50 * n) { p.zeny -= 50 * n; p.potions += n; } }
  else if (a === 'buy') { const d = ITEMS[v]; if (p.zeny >= d.price) { p.zeny -= d.price; const it = { uid: p.uid++, id: v, enh: 0, pity: 0 }; p.items.push(it); p.eq[d.slot] = it.uid; recalc(); log(`ซื้อและสวม ${d.n}`, 'loot'); } }
  else if (a === 'sell') { const i = itemOf(+v); p.zeny += Math.round((ITEMS[i.id].price || 400) * .4 * (1 + i.enh * .5)); p.items = p.items.filter(x => x !== i); }
  else if (a === 'enh') { const i = itemOf(+v), c = smithCost(i); if (i.enh < 10 && p.zeny >= c) { p.zeny -= c; const rate = refRate(i); questEv('enh');
    if (Math.random() * 100 < rate) { i.enh++; i.pity = 0; log(`✨ ตีบวกสำเร็จ! ${itName(i)}`, 'sys'); beep(900, .3, 'triangle', .08); } else { i.pity++; if (i.enh > safeLim(i) - 1 && i.enh > 0) i.enh--; log(`💥 ตีบวกล้มเหลว... ${itName(i)}`, 'bad'); beep(120, .3, 'sawtooth', .08); } recalc(); } }
  else if (a === 'job') { const nj = JOBS[v], j = JOBS[p.job]; if (nj && nj.from === p.job && ((j.tier === 0 && p.jlv >= 10) || (j.tier === 1 && p.jlv >= 25 && p.lv >= 25))) { p.job = v; p.jlv = 1; p.jexp = 0; p.skp++; p.skpAll++; if (p.autoStat) autoStats(); if (p.autoSkill) autoLearn(); recalc(); p.hp = p.maxHp; p.mp = p.maxMp; buildSkillBar(); log(`เปลี่ยนอาชีพเป็น <b>${nj.n}</b>! (Job Lv รีเซ็ตเป็น 1)`, 'sys'); burst(p.x, p.y - 8, '#ffe066', 30, 80); closePanel(); return; } }
  else if (a === 'resetall') { const c = p.lv * 300; if (p.zeny >= c) { p.zeny -= c; p.st = { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 }; p.pts = p.ptsAll; p.skl = {}; p.skp = p.skpAll; if (p.autoStat) autoStats(); if (p.autoSkill) autoLearn(); recalc(); buildSkillBar(); log('รีเซ็ตสเตตัสและสกิลแล้ว', 'sys'); } }
  else if (a === 'gm') gmDo(v);
  else if (a === 'gmopen') { openPanel('gm'); return; }
  else if (a === 'gmoff') { $('#gmbtn').classList.add('hidden'); closePanel(); log('[GM] ปิดโหมดแอดมิน', 'sys'); return; }
  else if (a === 'loginok') { const n = p.streak.n; p.zeny += Math.min(7, n) * 300; if (n % 7 === 0) p.potions += 15; closePanel(); }
  renderPanel();
}

/* ================= INPUT ================= */
function worldPos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (cv.width / r.width) / K + camX, y: (e.clientY - r.top) * (cv.height / r.height) / K + camY }; }
const ptrs = new Map(); let pinchD = 0, zt = 0;
cv.addEventListener('pointerdown', e => {
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (!p || ptrs.size > 1) return; const w = worldPos(e); closePanel();
  let mt = null, bd = 1e9; for (const m of M.mons) if (!m.dead && Math.abs(w.x - m.x) < m.d.r + 8 && w.y < m.y + 4 && w.y > m.y - 20 - m.d.r * 1.5) { const d = dist(w, m); if (d < bd) { bd = d; mt = m; } }
  if (mt) { p.target = mt; p.moveTo = null; p.goNpc = null; return; }
  if (M.id === 'town') for (const n of NPCS) if (Math.abs(w.x - n.x) < 22 && w.y > n.y - 40 && w.y < n.y + 26) { p.goNpc = n.id; p.target = null; p.moveTo = { x: n.x, y: n.y + 24 }; return; }
  p.target = null; p.goNpc = null; p.moveTo = { x: clamp(w.x, 8, MW - 8), y: clamp(w.y, 14, MH - 4) }; p.autoPause = 2.5;
});
addEventListener('keydown', e => {
  if (!p || e.target.tagName === 'INPUT') return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = true;
  if (k.length === 1 && k >= '1' && k <= '9') hbUse(0, +k - 1); else if (/^F[1-9]$/.test(k)) { e.preventDefault(); hbUse(1, +k.slice(1) - 1); } else if (k === ' ') { p.auto = !p.auto; e.preventDefault(); }
  else if (k === '=' || k === '+') zoomStep(1); else if (k === '-') zoomStep(-1); else if (k === 'v') openPanel('stats'); else if (k === 'k') openPanel('skills'); else if (k === 'b') openPanel('bag'); else if (k === 'c') openPanel('cards'); else if (k === 'q') openPanel('quests'); else if (k === 'Escape') closePanel();
  if (k.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; });
{ const setMin = m => { $('#chat').classList.toggle('min', m); $('#chmin').textContent = m ? '▴ แชท' : '▾'; try { localStorage.setItem('ef_chmin', m ? '1' : '0'); } catch (e) {} };
  { const sv = localStorage.getItem('ef_chmin'); setMin(sv === null ? matchMedia('(pointer:coarse)').matches : sv === '1'); } $('#chmin').onclick = e => { e.stopPropagation(); setMin(!$('#chat').classList.contains('min')); }; }
$('#hud').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !p) return; const a = b.dataset.a;
  if (['bag', 'cards', 'quests', 'settings', 'stats', 'skills', 'elem', 'help', 'boss'].includes(a)) openPanel(a); else if (a === 'gmopen') openPanel('gm'); else if (a === 'menu') { const g = $('#menugrid'); g.classList.toggle('hidden'); $('#menubtn').textContent = g.classList.contains('hidden') ? '▲ เมนู' : '▼ เมนู'; } else if (a === 'untarget') p.target = null; else if (a === 'soon') log(`${b.dataset.n} — เร็วๆ นี้ (ต้องมีเซิร์ฟเวอร์ออนไลน์)`, 'sys'); else if (a === 'auto') p.auto = !p.auto; else if (a === 'slot') { if (lpFired) { lpFired = false; return; } const r = +b.dataset.r, i = +b.dataset.i; if (p.hb[r][i]) hbUse(r, i); else openPicker(r, i, b); } });
$('#panel-b').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act(b.dataset.a, b.dataset.v); });
$('#panel-x').onclick = closePanel;
cv.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (!pinchD) pinchD = d; else if (d / pinchD > 1.3) { zoomStep(1); pinchD = d; } else if (d / pinchD < .77) { zoomStep(-1); pinchD = d; } } });
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cv.addEventListener(t, e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinchD = 0; }));
cv.addEventListener('wheel', e => { e.preventDefault(); const n = performance.now(); if (n - zt < 110) return; zt = n; zoomStep(e.deltaY < 0 ? 1 : -1); }, { passive: false });
$("#cz\\+").onclick = () => zoomStep(1); $('#cz-').onclick = () => zoomStep(-1); $('#rot').onclick = () => $('#rot').classList.add('hidden');
const JOY = { x: 0, y: 0 }; const joyEl = $('#joy'), knob = $('#knob'); let jid = null;
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
function jm(e) { const r = joyEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = e.clientX - cx, dy = e.clientY - cy; const m = Math.hypot(dx, dy), mx = r.width / 2 - 10; if (m > mx) { dx *= mx / m; dy *= mx / m; } knob.style.transform = `translate(${dx / STG}px,${dy / STG}px)`; JOY.x = dx / mx; JOY.y = dy / mx; if (Math.hypot(JOY.x, JOY.y) < .2) JOY.x = JOY.y = 0; }
joyEl.addEventListener('pointerdown', e => { jid = e.pointerId; joyEl.setPointerCapture(jid); jm(e); }); joyEl.addEventListener('pointermove', e => { if (e.pointerId === jid) jm(e); });
const ju = e => { if (e.pointerId === jid) { jid = null; JOY.x = JOY.y = 0; knob.style.transform = ''; } }; joyEl.addEventListener('pointerup', ju); joyEl.addEventListener('pointercancel', ju);
$('#chtabs').addEventListener('click', e => { const b = e.target.closest('[data-ch]'); if (!b) return; document.querySelectorAll('#chtabs button').forEach(x => x.classList.toggle('on', x === b)); chTab = b.dataset.ch; $('#chatlog').dataset.f = chTab; chBadge[chTab] = 0; updBadges(); });
let lpFired = false, lpT = 0; const SKB = $('#skills'), slotOf = e => e.target.closest('.sk');
SKB.addEventListener('pointerdown', e => { const b = slotOf(e); if (!b) return; lpFired = false; clearTimeout(lpT); lpT = setTimeout(() => { lpFired = true; openPicker(+b.dataset.r, +b.dataset.i, b); }, 600); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(t => SKB.addEventListener(t, () => clearTimeout(lpT)));
SKB.addEventListener('contextmenu', e => { const b = slotOf(e); if (!b) return; e.preventDefault(); p.hb[+b.dataset.r][+b.dataset.i] = null; buildSkillBar(); });
SKB.addEventListener('dragstart', e => { const b = slotOf(e); if (b) { clearTimeout(lpT); e.dataTransfer.setData('text', `slot:${b.dataset.r}:${b.dataset.i}`); } });
SKB.addEventListener('dragover', e => { const b = slotOf(e); if (b) { e.preventDefault(); document.querySelectorAll('.sk.drop').forEach(x => x.classList.remove('drop')); b.classList.add('drop'); } });
SKB.addEventListener('dragleave', () => document.querySelectorAll('.sk.drop').forEach(x => x.classList.remove('drop')));
SKB.addEventListener('drop', e => { e.preventDefault(); document.querySelectorAll('.sk.drop').forEach(x => x.classList.remove('drop')); const b = slotOf(e); if (!b) return; const r = +b.dataset.r, i = +b.dataset.i, t = e.dataTransfer.getData('text');
  if (t.startsWith('slot:')) { const [, fr, fi] = t.split(':'); const a = p.hb[+fr], c = p.hb[r]; [a[+fi], c[i]] = [c[i], a[+fi]]; } else if (t && (SK[t] || t === 'pot' || t === 'atk')) p.hb[r][i] = t; buildSkillBar(); });
$('#panel-b').addEventListener('dragstart', e => { const r = e.target.closest('[data-drag]'); if (r) e.dataTransfer.setData('text', r.dataset.drag); });
document.addEventListener('pointerdown', e => { if (!e.target.closest('#picker') && !e.target.closest('.sk')) closePicker(); });
$('#pty-h').addEventListener('click', () => { const q = $('#party'); q.classList.toggle('min'); $('#pty-h').textContent = q.classList.contains('min') ? 'ปาร์ตี้ 1 ▼' : 'ปาร์ตี้ 1 ▲'; });
$('#tracker').addEventListener('click', () => openPanel('quests'));
const setZoom = v => { mmZoom = clamp(v, 50, 200) / 100; $('#zr').value = mmZoom * 100; $('#zp').textContent = Math.round(mmZoom * 100) + '%'; };
$('#zr').addEventListener('input', e => setZoom(+e.target.value)); $('#zm-').onclick = () => setZoom(mmZoom * 100 - 10); $('#zm\\+').onclick = () => setZoom(mmZoom * 100 + 10);
let drag = null; const PN = $('#panel'), PH = $('#panel-h');
PH.addEventListener('pointerdown', e => { if (e.target.id === 'panel-x') return; const r = PN.getBoundingClientRect(), sr = ST.getBoundingClientRect(); drag = { dx: (e.clientX - r.left) / STG, dy: (e.clientY - r.top) / STG }; PH.setPointerCapture(e.pointerId); PN.style.transform = 'none'; PN.style.left = (r.left - sr.left) / STG + 'px'; PN.style.top = (r.top - sr.top) / STG + 'px'; });
PH.addEventListener('pointermove', e => { if (drag) { const sr = ST.getBoundingClientRect(); PN.style.left = clamp((e.clientX - sr.left) / STG - drag.dx, 0, DW - 90) + 'px'; PN.style.top = clamp((e.clientY - sr.top) / STG - drag.dy, 0, DH - 40) + 'px'; } });
PH.addEventListener('pointerup', () => { drag = null; });
$('#chatform').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatin').value.trim(); if (!v) return; $('#chatin').value = ''; $('#chatin').blur(); if (v === ';gmstefan') { $('#gmbtn').classList.remove('hidden'); openPanel('gm'); log('[GM] เปิดโหมดแอดมินแล้ว — ปุ่ม 🛡 GM สีแดงอยู่มุมขวาบน (พิมพ์ซ้ำเพื่อปิดโหมด)', 'sys'); return; } const ch = $('#chsel').value; chat(p.name, v.replace(/</g, '&lt;'), ch, true);
  if (Math.random() < .6) setTimeout(() => { if (M && M.bots.length) chat(pick(M.bots).name, pick(['555', 'จริงดิ', 'เห็นด้วย', 'ไปล่าบอสกัน', 'ขอปาร์ตี้ด้วย', 'ได้เลย']), ch); }, rnd(1200, 3000)); });

/* ================= BOOT ================= */
function offlineReward() {
  const mins = Math.min(720, (Date.now() - p.last) / 60000); if (mins < 2) return;
  const tier = p.lv < 8 ? ['jelly', 'mushroom'] : p.lv < 14 ? ['goblin', 'wolf'] : ['skeleton', 'skeleton'], ms = tier.map(t => MON[t]);
  const kills = mins * .25, ex = Math.round(kills * (ms[0].exp + ms[1].exp) / 2 * .8), z = Math.round(kills * (ms[0].zeny + ms[1].zeny) / 2), l0 = p.lv; giveExp(ex); p.zeny += z;
  off = `<p>คุณออฟไลน์ ${Math.floor(mins)} นาที (สูงสุด 12 ชม.)<br>ตัวละครฟาร์มต่อ: <b>${Math.round(kills)}</b> ตัว</p><p class="gold">+${ex} EXP · +${z} 🪙${p.lv > l0 ? ` · เลเวลอัพ ${l0} → ${p.lv}` : ''}</p>`;
}
function daily() {
  const today = new Date().toDateString(); let login = false;
  if (p.q.day !== today) { p.q = { day: today, prog: {}, claimed: {} }; }
  if (p.streak.last !== today) { const y = new Date(Date.now() - 864e5).toDateString(); p.streak.n = p.streak.last === y ? p.streak.n + 1 : 1; p.streak.last = today; login = true; }
  return login;
}
function startGame(pl) {
  p = pl; p.cd = {}; p.god = false; p.gmExp = 1; p.guard = 0; p.guardPct = 0; p.bless = 0; p.haste = 0; if (pl.pts === undefined) { Object.assign(pl, newPlayer(pl.name)); } if (p.autoStat && p.pts > 0 && p.lv === 1 && !p.kills) autoStats(); if (p.autoSkill) autoLearn(); p.atkCd = 0; p.face = 1; p.potCd = 0; recalc(); p.hp = Math.max(1, Math.min(p.hp, p.maxHp));
  $('#start').classList.add('hidden'); resize();
  const login = daily(); let hasOff = false; if (pl.last && Date.now() - pl.last > 120000) { offlineReward(); hasOff = !!off; }
  buildSkillBar(); enterMap(p.map && MAPS[p.map] ? p.map : 'town', p.x || 512, p.y || 330); p.portalCd = 1.5;
  log('ยินดีต้อนรับสู่ <b>Eclipse Frontier</b>! คลิกมอนสเตอร์เพื่อล็อกเป้า · เปิด AUTO ให้ตัวละครฟาร์มเอง', 'sys');
  if (hasOff) openPanel('offline'); else if (login) openPanel('login');
  let last = performance.now(), acc = 0, hudT = 0;
  const loop = now => { const dt = clamp((now - last) / 1000 || 0, 0, .05); last = now; try { update(dt); render(); hudT -= dt; if (hudT <= 0) { hud(); hudT = .08; } } catch (err) { if (!loop.err || Date.now() - loop.err > 3000) { console.error(err); loop.err = Date.now(); } } requestAnimationFrame(loop); };
  requestAnimationFrame(loop); setInterval(save, 5000); addEventListener('beforeunload', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.__G = { get p() { return p; }, get M() { return M; }, update, render, enterMap, giveExp, recalc, act, openPanel, cam: () => ({ camX, camY, K, LW, LH }), useSkill, SPR, SK, JOBS, barSkills, calcPlayerDmg };
}
addEventListener('resize', () => p && resize());
const saved = load();
if (saved) { $('#name-in').value = saved.name; $('#start-btn').textContent = `เล่นต่อ (${saved.name} Lv${saved.lv})`; }
$('#start-btn').onclick = () => { const n = ($('#name-in').value.trim() || 'Hero').slice(0, 12); beep(500, .05); startGame(saved && saved.name === n ? saved : newPlayer(n)); };
})();
