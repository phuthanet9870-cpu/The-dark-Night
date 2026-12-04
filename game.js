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
  npc1: { h: '#222', o: '#c98a2e' }, npc2: { h: '#ccc', o: '#8a8a96' }, npc3: { h: '#a33', o: '#3a6fb5' },
  npc4: { h: '#d4a017', o: '#8b5a2b' }, npc5: { h: '#f5f5f5', o: '#f0f0f0' },
  b1: { h: '#2b6cb0', o: '#c05621' }, b2: { h: '#d69e2e', o: '#2c7a7b' }, b3: { h: '#702459', o: '#4a5568' },
};
const SPR = {};
for (const k in LOOKS) SPR[k] = mk(HUM, { h: LOOKS[k].h, S: '#f2c9a0', e: '#222', o: LOOKS[k].o, b: '#4a2f18' });
SPR.sword = mk(['.......w', '......ww', '.....ww.', 'w...ww..', '.wwww...', '..kk....', '.kk.....', 'kk......'], { w: '#e8eef5', k: '#8b5a2b' }, 8);
SPR.staff = mk(['..oo....', '..oo....', '...b....', '...b....', '...b....', '...b....', '...b....', '...b....'], { o: '#f687b3', b: '#8b5a2b' }, 8);
SPR.bow = mk(['..bb....', '.b.s....', 'b..s....', 'b..s....', 'b..s....', '.b.s....', '..bb....', '........'], { b: '#c68642', s: '#eee' }, 8);
SPR.novw = mk(['......w.', '.....w..', '....w...', '...w....', '..k.....', '.k......', 'k.......', '........'], { w: '#c0c0c0', k: '#8b5a2b' }, 8);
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
const MAXLV = 30;
const need = lv => Math.round(12 * Math.pow(lv, 1.5));
const JOBS = {
  novice: { n: 'ผู้ฝึกหัด', hp: 60, hpL: 8, mp: 20, mpL: 2, atk: 6, atkL: 2, def: 1, defL: .5, range: 18, aspd: .9, w: 'novw', sk: [{ n: 'Power Strike', mp: 6, cd: 3, type: 'single', mult: 1.9, minLv: 1 }] },
  swordsman: { n: 'นักดาบ', hp: 100, hpL: 16, mp: 20, mpL: 2, atk: 8, atkL: 3.5, def: 3, defL: 1.2, range: 20, aspd: .85, w: 'sword', sk: [
    { n: 'Bash', mp: 8, cd: 3, type: 'single', mult: 2.4, minLv: 10 },
    { n: 'Guard', mp: 12, cd: 14, type: 'buff', minLv: 10 },
    { n: 'Magnum', mp: 24, cd: 8, type: 'aoe', self: true, r: 44, mult: 2.2, minLv: 20 }] },
  mage: { n: 'จอมเวท', hp: 55, hpL: 8, mp: 50, mpL: 6, atk: 8, atkL: 4.5, def: 1, defL: .5, range: 95, aspd: 1.05, w: 'staff', sk: [
    { n: 'Fire Bolt', mp: 10, cd: 2.5, type: 'single', mult: 2.7, minLv: 10 },
    { n: 'Frost Nova', mp: 18, cd: 7, type: 'aoe', r: 48, mult: 1.6, slow: 3, minLv: 10 },
    { n: 'Meteor', mp: 40, cd: 15, type: 'aoe', r: 60, mult: 3.4, minLv: 20 }] },
  archer: { n: 'นักธนู', hp: 70, hpL: 11, mp: 30, mpL: 3, atk: 8, atkL: 4, def: 2, defL: .8, range: 105, aspd: .7, w: 'bow', sk: [
    { n: 'Double Strafe', mp: 8, cd: 3, type: 'single', mult: 1.2, hits: 2, minLv: 10 },
    { n: 'Arrow Rain', mp: 20, cd: 8, type: 'aoe', r: 52, mult: 1.7, minLv: 10 },
    { n: 'Falcon Hit', mp: 30, cd: 12, type: 'single', mult: 4.4, minLv: 20 }] },
};
const MON = {
  jelly:    { n: 'เจลลี่', lv: 1, hp: 40, atk: 6, def: 0, exp: 10, zeny: 6, spd: 14, r: 6, aggro: 0, card: .04 },
  mushroom: { n: 'เห็ดพิษ', lv: 4, hp: 90, atk: 12, def: 1, exp: 22, zeny: 12, spd: 16, r: 7, aggro: 40, card: .03 },
  goblin:   { n: 'ก็อบลิน', lv: 8, hp: 260, atk: 26, def: 4, exp: 46, zeny: 28, spd: 26, r: 7, aggro: 70, card: .03 },
  wolf:     { n: 'หมาป่า', lv: 12, hp: 520, atk: 46, def: 8, exp: 85, zeny: 45, spd: 42, r: 8, aggro: 90, card: .025 },
  skeleton: { n: 'โครงกระดูก', lv: 16, hp: 1000, atk: 80, def: 14, exp: 140, zeny: 80, spd: 24, r: 7, aggro: 80, card: .02 },
  lord:     { n: 'Crypt Lord', lv: 20, hp: 15000, atk: 150, def: 20, exp: 2500, zeny: 3000, spd: 28, r: 15, aggro: 120, card: .15, boss: true },
};
const CARDS = {
  jelly: { n: 'การ์ดเจลลี่', e: { hp: 8 } }, mushroom: { n: 'การ์ดเห็ดพิษ', e: { mp: 12 } },
  goblin: { n: 'การ์ดก็อบลิน', e: { atk: 6 } }, wolf: { n: 'การ์ดหมาป่า', e: { crit: 4 } },
  skeleton: { n: 'การ์ดโครงกระดูก', e: { def: 6 } }, lord: { n: 'การ์ด Crypt Lord', e: { atk: 12, exp: 10 } },
};
const EFN = { hp: 'HP', mp: 'MP', atk: 'ATK', crit: 'CRIT', def: 'DEF', exp: 'EXP', drop: 'DROP' };
const effTxt = (e, m = 1) => Object.entries(e).map(([k, v]) => `${EFN[k]} +${+(v * m).toFixed(1)}${k === 'def' ? '' : '%'}`).join(' ');
const ITEMS = {
  wood: { n: 'ดาบไม้', slot: 'weapon', atk: 5, price: 0 }, iron: { n: 'ดาบเหล็ก', slot: 'weapon', atk: 15, price: 1500 },
  steel: { n: 'ดาบเหล็กกล้า', slot: 'weapon', atk: 35, price: 8000 }, lordb: { n: 'ดาบราชา', slot: 'weapon', atk: 62, price: 0, rare: true },
  cloth: { n: 'ชุดผ้า', slot: 'armor', def: 3, hp: 30, price: 0 }, leather: { n: 'เกราะหนัง', slot: 'armor', def: 8, hp: 80, price: 1200 },
  plate: { n: 'เกราะเหล็ก', slot: 'armor', def: 18, hp: 200, price: 7500 },
};
const RATE = [100, 100, 100, 90, 80, 65, 50, 40, 30, 20];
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
const KEY = 'eclipse_frontier_v2';
let p = null, M = null, T = 0;
const cv = $('#cv'), ctx = cv.getContext('2d'), lo = document.createElement('canvas'), g = lo.getContext('2d');
let SC = 3, LW = 400, LH = 225, DPR = 1, camX = 0, camY = 0;
const keys = {};
let floaters = [], parts = [], projs = [], muted = false;

function newPlayer(name) {
  return { name, job: 'novice', lv: 1, exp: 0, hp: 68, mp: 22, zeny: 300, potions: 5, map: 'town', x: 512, y: 330,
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
function recalc() {
  const j = JOBS[p.job], lv = p.lv, w = itemOf(p.eq.weapon), a = itemOf(p.eq.armor);
  const ce = { hp: 0, mp: 0, atk: 0, crit: 0, def: 0, exp: 0, drop: 0 };
  p.slots.forEach(id => { const m = STARM[cardStar(id)]; for (const k in CARDS[id].e) ce[k] += CARDS[id].e[k] * m; });
  const wa = w ? ITEMS[w.id].atk * (1 + .12 * w.enh) + w.enh * 1.5 : 0;
  const ad = a ? ITEMS[a.id].def * (1 + .1 * a.enh) + a.enh : 0, ah = a ? ITEMS[a.id].hp * (1 + .1 * a.enh) : 0;
  p.maxHp = Math.round((j.hp + j.hpL * lv + ah) * (1 + ce.hp / 100));
  p.maxMp = Math.round((j.mp + j.mpL * lv) * (1 + ce.mp / 100));
  p.atk = (j.atk + j.atkL * lv + wa) * (1 + ce.atk / 100);
  p.def = j.def + j.defL * lv + ad + ce.def;
  p.crit = 5 + ce.crit; p.expB = ce.exp / 100; p.dropB = ce.drop / 100;
  p.hp = Math.min(p.hp, p.maxHp); p.mp = Math.min(p.mp, p.maxMp);
}

/* ================= UI helpers ================= */
function log(msg, cls = '') { const d = document.createElement('div'); d.className = cls; d.innerHTML = msg; const l = $('#chatlog'); l.appendChild(d); while (l.children.length > 40) l.removeChild(l.firstChild); }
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
  p.map = id; p.x = x; p.y = y; p.target = null; p.moveTo = null; p.goNpc = null; projs = []; floaters = []; parts = [];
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
  $('#mapname').innerHTML = `${d.n}<br><small class="dim">${d.rec}</small>`;
  log(`เข้าสู่ <b>${d.n}</b> (${d.rec})`, 'sys');
}
function spawn(t, nearP) {
  const d = MON[t]; let x, y;
  if (d.boss) { x = 700; y = 320; } else do { x = ri(110, MW - 110); y = ri(30, MH - 20); } while (Math.abs(y - 320) < 24 || (nearP && dist({ x, y }, p) < 100));
  const m = { t, d, x, y, hx: x, hy: y, hp: d.hp, max: d.hp, dead: false, rt: 0, cd: rnd(0, 1), agg: 0, slow: 0, flash: 0, w: rnd(0, 4), wx: x, wy: y, face: 1, st: 'chase', ct: 3, phase2: false };
  M.mons.push(m); return m;
}

/* ================= PLAYER ACTIONS ================= */
const skills = () => JOBS[p.job].sk;
function dealDmg(t, mult, o = {}) {
  if (!t || t.dead) return;
  let b = p.atk * mult * rnd(.9, 1.1), crit = Math.random() * 100 < p.crit; if (crit) b *= 1.6;
  const dmg = Math.max(1, Math.round(b - t.d.def * .5));
  t.hp -= dmg; t.agg = 6; t.flash = .12; floater(t.x, t.y - 14, dmg + (crit ? '!' : ''), crit ? '#ffd24a' : '#fff', crit); burst(t.x, t.y - 6, crit ? '#ffd24a' : '#fff', crit ? 6 : 3);
  beep(crit ? 520 : 300, .05);
  if (t.hp <= 0) kill(t);
}
function giveExp(n) {
  if (p.lv >= MAXLV) return; p.exp += n;
  while (p.lv < MAXLV && p.exp >= need(p.lv)) { p.exp -= need(p.lv); p.lv++; recalc(); p.hp = p.maxHp; p.mp = p.maxMp; log(`⭐ เลเวลอัพ! Lv ${p.lv}`, 'sys'); floater(p.x, p.y - 26, 'LEVEL UP!', '#ffe066', true); burst(p.x, p.y - 8, '#ffe066', 24, 70); beep(880, .25, 'triangle', .08); buildSkillBar();
    if (p.lv === 10 && p.job === 'novice') log('คุณเปลี่ยนอาชีพได้แล้ว! ไปหา "ครูฝึก" ในเมือง', 'sys'); if (p.lv === slotCount() * 0 + 8 || p.lv === 15 || p.lv === 25) log('ช่องการ์ดเพิ่มขึ้น 1 ช่อง!', 'sys'); }
  if (p.lv >= MAXLV) p.exp = 0;
}
function questEv(ev) { QUESTS.forEach(q => { if (q.ev === ev || (q.ev === 'kill' && ev.startsWith('kill:'))) p.q.prog[q.id] = Math.min(q.need, (p.q.prog[q.id] || 0) + 1); }); }
function kill(m) {
  m.dead = true; m.rt = m.d.boss ? 60 : rnd(6, 10); p.kills++;
  let e = m.d.exp * (1 + p.expB); if (p.lv > m.d.lv + 10) e *= .2; else if (p.lv > m.d.lv + 6) e *= .5; e = Math.round(e);
  giveExp(e); const z = Math.round(rnd(.7, 1.3) * m.d.zeny); p.zeny += z; burst(m.x, m.y - 6, m.t === 'jelly' ? '#6fdc6f' : '#ddd', 12, 55);
  floater(m.x, m.y - 20, `+${e}xp`, '#f6e05e'); log(`ปราบ ${m.d.n} +${e}exp +${z}z`, 'loot');
  if (Math.random() < .08) { const n = ri(1, 2); p.potions += n; log(`ได้ยา x${n}`, 'loot'); }
  if (CARDS[m.t] && Math.random() < m.d.card * (1 + p.dropB)) { p.cards[m.t] = (p.cards[m.t] || 0) + 1; log(`🃏 ได้ <b>${CARDS[m.t].n}</b>!!`, 'sys'); beep(1000, .3, 'triangle', .08); floater(m.x, m.y - 30, '🃏 CARD!', '#ff9fff', true); recalc(); }
  if (m.t === 'lord' && Math.random() < .25) { p.items.push({ uid: p.uid++, id: 'lordb', enh: 0, pity: 0 }); log('⚔ ได้ <b>ดาบราชา</b>!!!', 'sys'); }
  questEv('kill'); questEv('kill:' + m.t); if (p.target === m) p.target = null;
  if (m.temp) M.mons.splice(M.mons.indexOf(m), 1);
}
function hurt(d) {
  if (p.guard > 0) d *= .5; d = Math.max(1, Math.round(d)); p.hp -= d; p.hurtT = 4; floater(p.x, p.y - 20, '-' + d, '#ff6b6b'); beep(140, .08, 'sawtooth'); burst(p.x, p.y - 6, '#e53e3e', 4);
  if (p.hp <= 0) { log('คุณพ่ายแพ้... ฟื้นที่เมือง', 'bad'); p.hp = Math.round(p.maxHp * .5); enterMap('town', 512, 380); }
}
const nearest = (rg, from = p) => { let b = null, bd = rg; for (const m of M.mons) { if (m.dead) continue; const d = dist(m, from); if (d < bd) { bd = d; b = m; } } return b; };
function shoot(t, mult, col) { projs.push({ x: p.x, y: p.y - 8, t, mult, col, a: 0 }); }
function basicAttack(t) {
  const j = JOBS[p.job]; p.atkCd = j.aspd; p.swing = .2; p.face = t.x >= p.x ? 1 : -1;
  if (j.range > 30) shoot(t, 1, p.job === 'mage' ? '#f687b3' : '#e8d9a8'); else dealDmg(t, 1);
}
function useSkill(i, auto) {
  const sk = skills()[i]; if (!sk || p.lv < sk.minLv || p.cd[i] > 0 || p.mp < sk.mp) return false;
  const j = JOBS[p.job];
  if (sk.type === 'buff') { p.mp -= sk.mp; p.cd[i] = sk.cd; p.guard = 6; floater(p.x, p.y - 26, 'GUARD', '#63b3ff'); burst(p.x, p.y - 8, '#63b3ff', 12); beep(400, .15, 'triangle'); return true; }
  const t = p.target && !p.target.dead ? p.target : nearest(j.range + 30);
  if (!t) return false; if (dist(p, t) > j.range + t.d.r) { if (!auto) p.target = t; return false; }
  p.mp -= sk.mp; p.cd[i] = sk.cd; p.swing = .3; p.face = t.x >= p.x ? 1 : -1; p.atkCd = Math.max(p.atkCd, .4); p.target = t;
  if (sk.type === 'single') { for (let h = 0; h < (sk.hits || 1); h++) { if (j.range > 30) setTimeout(() => shoot(t, sk.mult, '#ffd24a'), h * 120); else dealDmg(t, sk.mult); } }
  else { const c = sk.self ? p : t; for (const m of M.mons.slice()) if (!m.dead && dist(m, c) <= sk.r + m.d.r) { dealDmg(m, sk.mult); if (sk.slow) m.slow = sk.slow; }
    for (let a = 0; a < 6.28; a += .35) parts.push({ x: c.x + Math.cos(a) * sk.r * .8, y: c.y + Math.sin(a) * sk.r * .8, vx: Math.cos(a) * 20, vy: Math.sin(a) * 20, t: 0, life: .5, col: sk.slow ? '#9fd8ff' : '#ffb347' }); }
  beep(600, .12, 'sawtooth', .05); return true;
}
function usePotion() { if (p.potions < 1 || p.hp >= p.maxHp || p.potCd > 0) return; p.potions--; p.potCd = 2; const h = Math.round(p.maxHp * .4); p.hp = Math.min(p.maxHp, p.hp + h); floater(p.x, p.y - 22, '+' + h, '#68d391'); burst(p.x, p.y - 8, '#68d391', 8); beep(700, .1, 'triangle'); }

/* ================= UPDATE ================= */
function stepTo(e, tx, ty, sp, dt) { const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d < 1.5) return true; const s = Math.min(d, sp * dt); e.x += dx / d * s; e.y += dy / d * s; if (Math.abs(dx) > .5) e.face = dx > 0 ? 1 : -1; return d - s < 1.5; }
function update(dt) {
  T += dt; const j = JOBS[p.job];
  p.atkCd = Math.max(0, p.atkCd - dt); p.swing = Math.max(0, (p.swing || 0) - dt); p.guard = Math.max(0, (p.guard || 0) - dt); p.potCd = Math.max(0, (p.potCd || 0) - dt);
  p.autoPause = Math.max(0, (p.autoPause || 0) - dt); p.hurtT = Math.max(0, (p.hurtT || 0) - dt);
  for (let i = 0; i < 3; i++) p.cd[i] = Math.max(0, p.cd[i] - dt);
  p.mp = Math.min(p.maxMp, p.mp + p.maxMp * .015 * dt); if (!p.hurtT) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * .012 * dt);
  // keyboard move
  let kx = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0), ky = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0);
  p.moving = false;
  if (kx || ky) { const l = Math.hypot(kx, ky); p.x += kx / l * 58 * dt; p.y += ky / l * 58 * dt; if (kx) p.face = kx; p.moveTo = null; p.target = null; p.goNpc = null; p.autoPause = 1.5; p.moving = true; }
  else if (p.target && !p.target.dead) {
    const t = p.target, d = dist(p, t), rg = j.range + t.d.r;
    if (d > rg) { stepTo(p, t.x, t.y, 58, dt); p.moving = true; } else { p.face = t.x >= p.x ? 1 : -1; if (p.atkCd <= 0) { basicAttack(t); } }
    if (p.auto && d <= rg + 2) { const s = skills(); for (let i = s.length - 1; i >= 0; i--) { const sk = s[i]; if (p.lv < sk.minLv || p.cd[i] > 0 || p.mp < sk.mp) continue;
      if (sk.type === 'aoe') { const c = M.mons.filter(m => !m.dead && dist(m, sk.self ? p : t) < sk.r).length; if (c < 2 && !t.d.boss) continue; }
      if (sk.type === 'buff' && !(M.mons.some(m => !m.dead && m.agg > 0 && dist(m, p) < 40))) continue; if (useSkill(i, true)) break; } }
  } else {
    p.target = null;
    if (p.moveTo) { p.moving = true; if (stepTo(p, p.moveTo.x, p.moveTo.y, 58, dt)) p.moveTo = null; }
    else if (p.auto && !p.autoPause && M.d.mons.length) { const t = nearest(260); if (t) p.target = t; }
  }
  if (p.autoPot && p.hp < p.maxHp * .4) usePotion();
  p.x = clamp(p.x, 8, MW - 8); p.y = clamp(p.y, 14, MH - 4);
  // npc / portal
  if (M.id === 'town') for (const n of NPCS) if (p.goNpc === n.id && dist(p, { x: n.x, y: n.y + 12 }) < 26) { p.goNpc = null; p.moveTo = null; openNpc(n.id); }
  for (const pt of M.d.portals) if (dist(p, pt) < 14 && !p.portalCd) { p.portalCd = 1.5; enterMap(pt.to, pt.tx, pt.ty); return; }
  p.portalCd = Math.max(0, (p.portalCd || 0) - dt);
  // projectiles
  for (const q of projs.slice()) { const t = q.t; if (t.dead) { projs.splice(projs.indexOf(q), 1); continue; } const dx = t.x - q.x, dy = t.y - 6 - q.y, d = Math.hypot(dx, dy); q.a = Math.atan2(dy, dx);
    if (d < 6) { dealDmg(t, q.mult); projs.splice(projs.indexOf(q), 1); } else { q.x += dx / d * 220 * dt; q.y += dy / d * 220 * dt; } }
  // monsters
  for (const m of M.mons.slice()) {
    if (m.dead) { if (!m.temp) { m.rt -= dt; if (m.rt <= 0) { m.dead = false; m.hp = m.max; m.x = m.hx; m.y = m.hy; m.agg = 0; m.phase2 = false; } } continue; }
    m.slow = Math.max(0, m.slow - dt); m.cd -= dt; m.flash = Math.max(0, m.flash - dt); m.agg = Math.max(0, m.agg - dt); m.w += dt;
    const sp = m.d.spd * (m.slow > 0 ? .4 : 1), d = dist(m, p); if (d < m.d.aggro && !m.d.boss) m.agg = Math.max(m.agg, 3); if (m.d.boss && d < m.d.aggro) m.agg = Math.max(m.agg, 3);
    if (m.d.boss) bossAI(m, dt, sp, d);
    else if (m.agg > 0) { if (d > m.d.r + 9) { stepTo(m, p.x, p.y, sp, dt); } else if (m.cd <= 0) { m.cd = 1.3; hurt(m.d.atk * rnd(.9, 1.1) - p.def * .6); } if (dist(m, { x: m.hx, y: m.hy }) > 260) m.agg = 0; }
    else { if (!m.wt || m.wt < T) { m.wt = T + rnd(1.5, 4); m.wx = clamp(m.hx + rnd(-28, 28), 8, MW - 8); m.wy = clamp(m.hy + rnd(-20, 20), 10, MH - 4); } if (Math.random() < .5) stepTo(m, m.wx, m.wy, sp * .4, dt); }
  }
  // telegraphs
  for (const tl of M.tele.slice()) { tl.t += dt; if (tl.t >= tl.dur) { M.tele.splice(M.tele.indexOf(tl), 1);
    if (tl.k === 'c') { if (dist(p, tl) < tl.r) hurt(tl.dmg); burst(tl.x, tl.y, '#ff7043', 14, 60); }
    else { const L = Math.hypot(tl.x2 - tl.x, tl.y2 - tl.y), t = clamp(((p.x - tl.x) * (tl.x2 - tl.x) + (p.y - tl.y) * (tl.y2 - tl.y)) / (L * L), 0, 1); if (Math.hypot(p.x - (tl.x + (tl.x2 - tl.x) * t), p.y - (tl.y + (tl.y2 - tl.y) * t)) < tl.w) hurt(tl.dmg); if (tl.boss && !tl.boss.dead) { tl.boss.x = clamp(tl.x2, 20, MW - 20); tl.boss.y = clamp(tl.y2, 20, MH - 10); burst(tl.boss.x, tl.boss.y, '#ff7043', 10, 50); } } } }
  // bots
  for (const b of M.bots) { b.w += dt; b.fr += dt; if (b.w > 0) { if (!b.mv) { b.tx = clamp(b.x + rnd(-80, 80), 120, 900); b.ty = clamp(b.y + rnd(-60, 60), 100, 540); b.mv = true; } if (stepTo(b, b.tx, b.ty, 22, dt)) { b.mv = false; b.w = -rnd(1, 4); } } }
  M.botT -= dt; if (M.botT < 0) { M.botT = rnd(10, 22); const b = pick(M.bots); if (b) log(`<b>${b.name}</b>: ${pick(BOT_SAY)}`, 'bot'); }
  // floaters / parts
  for (const f of floaters) f.t += dt; floaters = floaters.filter(f => f.t < 1);
  for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 60 * dt; } parts = parts.filter(q => q.t < q.life);
}
function bossAI(b, dt, sp, d) {
  if (!b.phase2 && b.hp < b.max * .5) { b.phase2 = true; log('Crypt Lord: "ลุกขึ้นมา ทหารของข้า!"', 'bad'); for (let i = 0; i < 3; i++) { const s = spawn('skeleton'); s.temp = true; s.x = b.x + rnd(-30, 30); s.y = b.y + rnd(-20, 20); s.agg = 10; } }
  if (b.st === 'chase') { b.ct -= dt;
    if (b.agg > 0) { if (d > b.d.r + 10) stepTo(b, p.x, p.y, sp, dt); else if (b.cd <= 0) { b.cd = 1.8; hurt(b.d.atk * rnd(.9, 1.1) - p.def * .6); } }
    if (b.ct <= 0 && b.agg > 0) { b.ct = rnd(3, 5); b.st = 'cast'; b.cast = 1.2;
      if (Math.random() < .5) { const n = b.phase2 ? 3 : 1; for (let i = 0; i < n; i++) M.tele.push({ k: 'c', x: clamp(p.x + (i ? rnd(-50, 50) : 0), 10, MW - 10), y: clamp(p.y + (i ? rnd(-40, 40) : 0), 10, MH - 10), r: 36, t: 0, dur: 1.2, dmg: 260 }); }
      else { const a = Math.atan2(p.y - b.y, p.x - b.x); M.tele.push({ k: 'l', x: b.x, y: b.y, x2: b.x + Math.cos(a) * 140, y2: b.y + Math.sin(a) * 140, w: 12, t: 0, dur: 1.2, dmg: 220, boss: b }); } } }
  else { b.cast -= dt; if (b.cast <= 0) b.st = 'chase'; }
}

/* ================= RENDER ================= */
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2); const w = innerWidth, h = innerHeight;
  SC = Math.max(2, Math.floor(Math.min(w / 400, h / 225))); LW = Math.ceil(w / SC); LH = Math.ceil(h / SC);
  lo.width = LW; lo.height = LH; cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
}
const TINT = {}; const tinted = k => TINT[k] || (TINT[k] = tint(SPR[k]));
function drawSpr(s, x, y, flip, white) {
  const w = s.width, h = s.height; g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1); g.drawImage(white || s, -(w / 2 | 0), -h + 2); g.restore();
}
function drawHuman(x, y, face, look, moving, swing, weapon, name) {
  const bob = moving && Math.floor(T * 8) % 2 ? 1 : 0; g.drawImage(SPR.shadow, Math.round(x) - 7, Math.round(y) - 3);
  g.save(); g.translate(Math.round(x), Math.round(y) - bob); if (face < 0) g.scale(-1, 1); g.drawImage(SPR[look], -9, -16);
  if (weapon) { const off = swing > 0 ? 3 : 0; g.drawImage(SPR[weapon], 4 + off, -14 + (swing > 0 ? 2 : 0)); } g.restore();
}
function render() {
  camX = clamp(p.x - LW / 2, 0, Math.max(0, MW - LW)); camY = clamp(p.y - LH / 2, 0, Math.max(0, MH - LH)); if (MW < LW) camX = (MW - LW) / 2; if (MH < LH) camY = (MH - LH) / 2;
  camX = Math.round(camX); camY = Math.round(camY);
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
  const dr = [];
  for (const d of M.decor) if (d.x > camX - 20 && d.x < camX + LW + 20 && d.y > camY - 10 && d.y < camY + LH + 30) dr.push({ y: d.y, f: () => drawSpr(SPR[d.k], d.x, d.y) });
  if (M.id === 'town') for (const n of NPCS) dr.push({ y: n.y + 12, f: () => drawHuman(n.x, n.y + 12, 1, n.look, false, 0, null) });
  for (const b of M.bots) dr.push({ y: b.y, f: () => drawHuman(b.x, b.y, b.face, b.look, b.mv, 0, null) });
  for (const m of M.mons) if (!m.dead) dr.push({ y: m.y, f: () => { const bob = Math.sin(m.w * (m.t === 'jelly' ? 6 : 4)) * (m.t === 'jelly' ? 1.5 : .6); const s = SPR[m.t]; const sc = m.d.boss ? 2 : 1; g.save(); g.translate(Math.round(m.x), Math.round(m.y)); g.drawImage(SPR.shadow, -7 * sc, -3 * sc, 14 * sc, 6 * sc); if (m.face < 0 || (m.agg > 0 && p.x < m.x)) g.scale(-1, 1); g.drawImage(s, -s.width * sc / 2, -s.height * sc + 2 - Math.round(bob), s.width * sc, s.height * sc); if (m.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6; g.drawImage(tinted(m.t), -s.width * sc / 2, -s.height * sc + 2 - Math.round(bob), s.width * sc, s.height * sc); } g.restore();
    const bw = m.d.boss ? 32 : 14, by = Math.round(m.y - s.height * sc - 2); g.fillStyle = '#000'; g.fillRect(Math.round(m.x - bw / 2) - 1, by - 1, bw + 2, 4); g.fillStyle = '#e53e3e'; g.fillRect(Math.round(m.x - bw / 2), by, Math.round(bw * m.hp / m.max), 2);
    if (p.target === m) { g.fillStyle = '#ffe066'; const rr = m.d.r + 3; for (let a = 0; a < 6.28; a += .5) g.fillRect(Math.round(m.x + Math.cos(a + T * 2) * rr), Math.round(m.y + Math.sin(a + T * 2) * rr * .5 - 1), 1, 1); } } });
  dr.push({ y: p.y, f: () => { drawHuman(p.x, p.y, p.face, p.job, p.moving, p.swing, JOBS[p.job].w, p.name); if (p.guard > 0) { g.fillStyle = 'rgba(99,179,255,.35)'; g.fillRect(Math.round(p.x) - 8, Math.round(p.y) - 18, 16, 20); } } });
  dr.sort((a, b) => a.y - b.y).forEach(d => d.f());
  for (const q of projs) { g.fillStyle = q.col; g.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 1, 3, 3); g.fillStyle = '#fff'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
  for (const q of parts) { g.globalAlpha = 1 - q.t / q.life; g.fillStyle = q.col; g.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); } g.globalAlpha = 1;
  g.restore();
  // composite: pixel-perfect upscale
  ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, cv.width, cv.height); const k = SC * DPR; ctx.drawImage(lo, 0, 0, LW * k, LH * k);
  // hi-res text overlay
  const S = (x, y) => [(x - camX) * k, (y - camY) * k]; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  const txt = (s, x, y, col, size, bold) => { ctx.font = `${bold ? 'bold ' : ''}${size * DPR}px system-ui,sans-serif`; ctx.lineWidth = 3 * DPR; ctx.strokeStyle = '#000'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); };
  txt(p.name, ...S(p.x, p.y + 9), '#fff', 11); for (const b of M.bots) txt(b.name, ...S(b.x, b.y + 9), '#90cdf4', 10);
  for (const n of NPCS) if (M.id === 'town') txt(n.label, ...S(n.x, n.y + 21), '#ffe066', 11, true);
  for (const pt of M.d.portals) txt('➤ ' + pt.label, ...S(pt.x, pt.y - 16), '#d6bcfa', 11, true);
  for (const m of M.mons) if (!m.dead && (p.target === m || m.d.boss)) txt(`${m.d.n} Lv${m.d.lv}`, ...S(m.x, m.y - (m.d.boss ? 50 : 24)), m.d.boss ? '#ff8a80' : '#fff', m.d.boss ? 13 : 10, true);
  for (const f of floaters) txt(f.txt, ...S(f.x, f.y - f.t * 18), f.col, f.big ? 16 : 12, true);
}

/* ================= HUD ================= */
function hud() {
  const j = JOBS[p.job]; $('#who').textContent = `${p.name} · ${j.n} Lv${p.lv}`;
  $('#b-hp').style.width = p.hp / p.maxHp * 100 + '%'; $('#t-hp').textContent = `HP ${Math.ceil(p.hp)}/${p.maxHp}`;
  $('#b-mp').style.width = p.mp / p.maxMp * 100 + '%'; $('#t-mp').textContent = `MP ${Math.floor(p.mp)}/${p.maxMp}`;
  const n = p.lv >= MAXLV ? 1 : need(p.lv); $('#b-xp').style.width = (p.lv >= MAXLV ? 100 : p.exp / n * 100) + '%'; $('#t-xp').textContent = p.lv >= MAXLV ? 'MAX' : `EXP ${p.exp}/${n}`;
  $('#money').innerHTML = `🪙 ${p.zeny.toLocaleString()} · 🧪 ${p.potions}`;
  $('#autobtn').classList.toggle('on', p.auto); $('#autobtn').textContent = p.auto ? '⚔ AUTO: เปิด' : '⚔ AUTO: ปิด';
  document.querySelectorAll('.sk').forEach(e => { const i = +e.dataset.i; if (i === 3) { e.querySelector('.cd').style.height = (p.potCd > 0 ? p.potCd / 2 * 100 : 0) + '%'; e.querySelector('.n').textContent = '🧪 ' + p.potions; return; }
    const sk = skills()[i]; if (!sk) return; e.classList.toggle('lock', p.lv < sk.minLv || p.mp < sk.mp); e.querySelector('.cd').style.height = (p.cd[i] > 0 ? p.cd[i] / sk.cd * 100 : 0) + '%'; });
}
function buildSkillBar() {
  const s = skills(); let h = '';
  for (let i = 0; i < 3; i++) { const sk = s[i]; h += sk ? `<div class="sk" data-i="${i}" data-a="skill"><span class="k">${i + 1}</span>${sk.n}<br><small>${sk.minLv > p.lv ? 'Lv' + sk.minLv : sk.mp + 'mp'}</small><div class="cd"></div></div>` : ''; }
  h += `<div class="sk" data-i="3" data-a="pot"><span class="k">4</span><span class="n"></span><small>ยา</small><div class="cd"></div></div>`;
  $('#skills').innerHTML = h;
}

/* ================= PANELS ================= */
let cur = null, tab = '';
function openPanel(name, t) { cur = name; if (t) tab = t; renderPanel(); $('#panel').classList.remove('hidden'); }
function closePanel() { cur = null; $('#panel').classList.add('hidden'); }
function openNpc(id) { ({ shop: () => openPanel('shop', 'weapon'), smith: () => openPanel('smith'), job: () => openPanel('job'), quest: () => openPanel('quests'),
  heal: () => { p.hp = p.maxHp; p.mp = p.maxMp; log('หมอรักษาคุณจนเต็ม ❤', 'sys'); floater(p.x, p.y - 20, 'HEAL', '#68d391'); beep(660, .2, 'triangle'); } })[id](); }
const itName = i => `${ITEMS[i.id].n}${i.enh ? ' +' + i.enh : ''}`;
const itStat = i => { const d = ITEMS[i.id]; return d.slot === 'weapon' ? `ATK ${(d.atk * (1 + .12 * i.enh) + i.enh * 1.5).toFixed(0)}` : `DEF ${(d.def * (1 + .1 * i.enh) + i.enh).toFixed(0)} · HP +${(d.hp * (1 + .1 * i.enh)).toFixed(0)}`; };
const smithCost = i => Math.round(Math.max(100, ITEMS[i.id].price * .1) * Math.pow(i.enh + 1, 1.5));
function renderPanel() {
  const T_ = $('#panel-t'), B = $('#panel-b'); let h = '';
  const tabs = (arr) => `<div class="tabs">${arr.map(([k, n]) => `<button data-a="tab" data-v="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (cur === 'bag') { T_.textContent = '🎒 ตัวละคร & กระเป๋า'; const wa = itemOf(p.eq.weapon), ar = itemOf(p.eq.armor);
    h += `<div class="row"><div><b>${p.name}</b> · ${JOBS[p.job].n} Lv${p.lv}<small>ATK ${p.atk.toFixed(0)} · DEF ${p.def.toFixed(0)} · CRIT ${p.crit.toFixed(0)}% · EXP +${(p.expB * 100).toFixed(0)}% · DROP +${(p.dropB * 100).toFixed(0)}%</small></div></div>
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
  else if (cur === 'settings') { T_.textContent = '⚙ ตั้งค่า';
    h += `<div class="row"><div>ใช้ยาอัตโนมัติ (HP&lt;40%)</div><button data-a="tpot">${p.autoPot ? 'เปิด' : 'ปิด'}</button></div><div class="row"><div>เสียง</div><button data-a="tmute">${muted ? 'ปิด' : 'เปิด'}</button></div>
    <div class="row"><div>ลบเซฟและเริ่มใหม่<small>ลบข้อมูลทั้งหมดถาวร</small></div><button data-a="reset">ลบเซฟ</button></div>
    <p class="note">ผู้เล่นอื่นที่เห็นเป็นบอตจำลอง ยังไม่ใช่เซิร์ฟเวอร์ออนไลน์จริง</p>`; }
  else if (cur === 'shop') { T_.textContent = '🏪 ร้านค้า'; h += tabs([['weapon', 'อาวุธ'], ['armor', 'เกราะ'], ['potion', 'ยา'], ['sell', 'ขาย']]);
    if (tab === 'potion') h += `<div class="row"><div>🧪 ยาฟื้นฟู (40% HP)<small>50z/ขวด · มี ${p.potions}</small></div><div><button data-a="buyp" data-v="1" ${p.zeny < 50 ? 'disabled' : ''}>x1</button> <button data-a="buyp" data-v="10" ${p.zeny < 500 ? 'disabled' : ''}>x10</button></div></div>`;
    else if (tab === 'sell') { const l = p.items.filter(i => p.eq.weapon !== i.uid && p.eq.armor !== i.uid); h += l.length ? '' : '<p class="dim">ไม่มีของที่ขายได้</p>'; l.forEach(i => { const v = Math.round((ITEMS[i.id].price || 400) * .4 * (1 + i.enh * .5)); h += `<div class="row"><div>${itName(i)}<small>${itStat(i)}</small></div><button data-a="sell" data-v="${i.uid}">ขาย 🪙${v}</button></div>`; }); }
    else Object.entries(ITEMS).filter(([k, v]) => v.slot === tab && v.price > 0).forEach(([k, v]) => { h += `<div class="row"><div>${v.n}<small>${v.slot === 'weapon' ? 'ATK ' + v.atk : 'DEF ' + v.def + ' · HP +' + v.hp}</small></div><button data-a="buy" data-v="${k}" ${p.zeny < v.price ? 'disabled' : ''}>🪙 ${v.price}</button></div>`; }); }
  else if (cur === 'smith') { T_.textContent = '🔨 ช่างตีเหล็ก';
    h += '<p class="dim">+1~+3 สำเร็จ 100% · ตั้งแต่ +5 ถ้าพลาดจะลดเลเวล −1 · ยิ่งพลาดยิ่งมีโบนัสโอกาส (pity +6%/ครั้ง) · สูงสุด +10</p>';
    p.items.forEach(i => { const rate = i.enh >= 10 ? 0 : Math.min(100, RATE[i.enh] + i.pity * 6), c = smithCost(i); h += `<div class="row"><div>${itName(i)} <small>${itStat(i)} · ${i.enh >= 10 ? 'MAX' : `โอกาส ${rate}%${i.pity ? ' (pity +' + i.pity * 6 + '%)' : ''} · ค่าตี 🪙${c}`}</small></div><button data-a="enh" data-v="${i.uid}" ${i.enh >= 10 || p.zeny < c ? 'disabled' : ''}>ตีบวก</button></div>`; }); }
  else if (cur === 'job') { T_.textContent = '🎓 ครูฝึก';
    if (p.job !== 'novice') h += `<p>คุณเป็น <b>${JOBS[p.job].n}</b> แล้ว สกิลที่ 3 ปลดล็อกที่ Lv20</p>`;
    else if (p.lv < 10) h += `<p>กลับมาเมื่อถึง <b>Lv10</b> เพื่อเปลี่ยนอาชีพ (ตอนนี้ Lv${p.lv})</p>`;
    else { h += '<p>เลือกเส้นทางของคุณ (เปลี่ยนฟรีครั้งเดียวในเดโมนี้)</p>'; [['swordsman', '⚔ นักดาบ — ถึกอึด ตีใกล้ สกิลถล่มวงกว้าง'], ['mage', '🔮 จอมเวท — ดาเมจเวทสูง ระยะไกล แต่เปราะ'], ['archer', '🏹 นักธนู — ยิงไกลเร็ว คริสูง']].forEach(([k, d]) => h += `<div class="row"><div>${d}</div><button data-a="job" data-v="${k}">เลือก</button></div>`); } }
  else if (cur === 'login') { T_.textContent = '🎁 ล็อกอินรายวัน'; h += `<p>ล็อกอินติดต่อกัน <b>${p.streak.n}</b> วัน!</p><p>รางวัล: 🪙${Math.min(7, p.streak.n) * 300}${p.streak.n % 7 === 0 ? ' + 🧪15 (โบนัสวันที่ 7)' : ''}</p><button data-a="loginok">รับรางวัล</button>`; }
  else if (cur === 'offline') { T_.textContent = '🌙 รางวัลตอนออฟไลน์'; h += off; h += '<p><button data-a="close">ตกลง</button></p>'; }
  B.innerHTML = h;
}
let off = '';
function act(a, v) {
  if (a === 'close') return closePanel();
  if (a === 'tab') tab = v;
  else if (a === 'equip') { const i = itemOf(+v); p.eq[ITEMS[i.id].slot] = i.uid; recalc(); }
  else if (a === 'card') { if (p.slots.length < slotCount() && !p.slots.includes(v)) p.slots.push(v); recalc(); }
  else if (a === 'uncard') { p.slots = p.slots.filter(x => x !== v); recalc(); }
  else if (a === 'claim') { const q = QUESTS.find(x => x.id === v); if ((p.q.prog[v] || 0) >= q.need && !p.q.claimed[v]) { p.q.claimed[v] = 1; p.zeny += q.rew.zeny; p.potions += q.rew.potions || 0; log(`รับรางวัลภารกิจ: ${q.t}`, 'sys'); beep(800, .2, 'triangle'); } }
  else if (a === 'tpot') p.autoPot = !p.autoPot; else if (a === 'tmute') muted = !muted;
  else if (a === 'reset') { if (confirm('ลบเซฟทั้งหมด?')) { localStorage.removeItem(KEY); p = null; location.reload(); } return; }
  else if (a === 'buyp') { const n = +v; if (p.zeny >= 50 * n) { p.zeny -= 50 * n; p.potions += n; } }
  else if (a === 'buy') { const d = ITEMS[v]; if (p.zeny >= d.price) { p.zeny -= d.price; const it = { uid: p.uid++, id: v, enh: 0, pity: 0 }; p.items.push(it); p.eq[d.slot] = it.uid; recalc(); log(`ซื้อและสวม ${d.n}`, 'loot'); } }
  else if (a === 'sell') { const i = itemOf(+v); p.zeny += Math.round((ITEMS[i.id].price || 400) * .4 * (1 + i.enh * .5)); p.items = p.items.filter(x => x !== i); }
  else if (a === 'enh') { const i = itemOf(+v), c = smithCost(i); if (i.enh < 10 && p.zeny >= c) { p.zeny -= c; const rate = Math.min(100, RATE[i.enh] + i.pity * 6); questEv('enh');
    if (Math.random() * 100 < rate) { i.enh++; i.pity = 0; log(`✨ ตีบวกสำเร็จ! ${itName(i)}`, 'sys'); beep(900, .3, 'triangle', .08); } else { i.pity++; if (i.enh >= 5) i.enh--; log(`💥 ตีบวกล้มเหลว... ${itName(i)}`, 'bad'); beep(120, .3, 'sawtooth', .08); } recalc(); } }
  else if (a === 'job') { if (p.job === 'novice' && p.lv >= 10) { p.job = v; recalc(); p.hp = p.maxHp; p.mp = p.maxMp; buildSkillBar(); log(`เปลี่ยนอาชีพเป็น <b>${JOBS[v].n}</b>!`, 'sys'); burst(p.x, p.y - 8, '#ffe066', 30, 80); closePanel(); return; } }
  else if (a === 'loginok') { const n = p.streak.n; p.zeny += Math.min(7, n) * 300; if (n % 7 === 0) p.potions += 15; closePanel(); }
  renderPanel();
}

/* ================= INPUT ================= */
function worldPos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / SC + camX, y: (e.clientY - r.top) / SC + camY }; }
cv.addEventListener('pointerdown', e => {
  if (!p) return; const w = worldPos(e); closePanel();
  let mt = null, bd = 1e9; for (const m of M.mons) if (!m.dead && Math.abs(w.x - m.x) < m.d.r + 8 && w.y < m.y + 4 && w.y > m.y - 20 - m.d.r * 1.5) { const d = dist(w, m); if (d < bd) { bd = d; mt = m; } }
  if (mt) { p.target = mt; p.moveTo = null; p.goNpc = null; return; }
  if (M.id === 'town') for (const n of NPCS) if (Math.abs(w.x - n.x) < 22 && w.y > n.y - 40 && w.y < n.y + 26) { p.goNpc = n.id; p.target = null; p.moveTo = { x: n.x, y: n.y + 24 }; return; }
  p.target = null; p.goNpc = null; p.moveTo = { x: clamp(w.x, 8, MW - 8), y: clamp(w.y, 14, MH - 4) }; p.autoPause = 2.5;
});
addEventListener('keydown', e => {
  if (!p || e.target.tagName === 'INPUT') return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = true;
  if (k === '1' || k === '2' || k === '3') useSkill(+k - 1); else if (k === '4') usePotion(); else if (k === ' ') { p.auto = !p.auto; e.preventDefault(); }
  else if (k === 'b') openPanel('bag'); else if (k === 'c') openPanel('cards'); else if (k === 'q') openPanel('quests'); else if (k === 'Escape') closePanel();
  if (k.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; });
$('#hud').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !p) return; const a = b.dataset.a;
  if (a === 'bag' || a === 'cards' || a === 'quests' || a === 'settings') openPanel(a); else if (a === 'auto') p.auto = !p.auto; else if (a === 'skill') useSkill(+b.dataset.i); else if (a === 'pot') usePotion(); });
$('#panel-b').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act(b.dataset.a, b.dataset.v); });
$('#panel-x').onclick = closePanel;
$('#chatform').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatin').value.trim(); if (!v) return; $('#chatin').value = ''; $('#chatin').blur(); log(`<b>${p.name}</b>: ${v.replace(/</g, '&lt;')}`, 'me');
  if (Math.random() < .6) setTimeout(() => { if (M && M.bots.length) log(`<b>${pick(M.bots).name}</b>: ${pick(['555', 'จริงดิ', 'เห็นด้วย', 'ไปล่าบอสกัน', 'ขอปาร์ตี้ด้วย', 'ได้เลย'])}`, 'bot'); }, rnd(1200, 3000)); });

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
  p = pl; p.cd = [0, 0, 0]; p.atkCd = 0; p.face = 1; p.potCd = 0; recalc(); p.hp = Math.max(1, Math.min(p.hp, p.maxHp));
  $('#start').classList.add('hidden'); resize();
  const login = daily(); let hasOff = false; if (pl.last && Date.now() - pl.last > 120000) { offlineReward(); hasOff = !!off; }
  buildSkillBar(); enterMap(p.map && MAPS[p.map] ? p.map : 'town', p.x || 512, p.y || 330); p.portalCd = 1.5;
  log('ยินดีต้อนรับสู่ <b>Eclipse Frontier</b>! คลิกมอนสเตอร์เพื่อล็อกเป้า · เปิด AUTO ให้ตัวละครฟาร์มเอง', 'sys');
  if (hasOff) openPanel('offline'); else if (login) openPanel('login');
  let last = performance.now(), acc = 0, hudT = 0;
  const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); render(); hudT -= dt; if (hudT <= 0) { hud(); hudT = .08; if (cur && !['smith', 'shop', 'job'].includes(cur)) {} } requestAnimationFrame(loop); };
  requestAnimationFrame(loop); setInterval(save, 5000); addEventListener('beforeunload', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.__G = { get p() { return p; }, get M() { return M; }, update, render, enterMap, giveExp, recalc };
}
addEventListener('resize', () => p && resize());
const saved = load();
if (saved) { $('#name-in').value = saved.name; $('#start-btn').textContent = `เล่นต่อ (${saved.name} Lv${saved.lv})`; }
$('#start-btn').onclick = () => { const n = ($('#name-in').value.trim() || 'Hero').slice(0, 12); beep(500, .05); startGame(saved && saved.name === n ? saved : newPlayer(n)); };
})();
