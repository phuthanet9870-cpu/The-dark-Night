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
  novice: { h: '#7a4a24', o: '#d8d2c0' }, warrior: { h: '#8b2e2e', o: '#b83232' }, cleric: { h: '#ddd', o: '#f2f2f2' }, rogue: { h: '#333', o: '#3d3d4a' }, alchemist: { h: '#6a4a8a', o: '#3f8f6a' }, swordsman: { h: '#8b2e2e', o: '#b83232' },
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
SPR.bat = mk(['................', '................', '.bb..........bb.', 'bbbb........bbbb', 'bbdbb..bb..bbdbb', 'bbddbbbbbbbbddbb', '.bbddbbbbbbddbb.', '..bbbbebbebbbb..', '...bbbbbbbbbb...', '....bwbbbbwb....', '.....bbbbbb.....', '......bddb......'], { b: '#6a5a8a', d: '#3a2f5a', e: '#ff4a4a', w: '#fff' });
SPR.spider = mk(['................', '.d............d.', '.dd..dbbbbd..dd.', '..dd.dbeebd.dd..', 'd..ddbbbbbbdd..d', '.dd.dbbbbbbd.dd.', '...dddbbbbddd...', '..d..dbbbbd..d..', '.dd...dbbd...dd.', '.d............d.'], { b: '#5a4a3a', d: '#2f2418', e: '#ff3b3b' });
SPR.golem = mk(['................', '.....rrrrrr.....', '....rRRrrrrr....', '....rreerreer...', '...rrrrrrrrrrr..', '..rrRRrrrrrrrr..', '.rrrRrrrrrrrrrr.', '.rr.rrrrRrrr.rr.', '.rr.rrrrrrrr.rr.', '.rr.rrrrrrrr.rr.', '.RR..rrrrrr..RR.', '.....rr..rr.....', '....rrr..rrr....', '....rrr..rrr....'], { r: '#8a8a94', R: '#b4b4c0', e: '#ffd24a' });
SPR.ghost = mk(['................', '.....wwwwww.....', '....wwwwwwww....', '...wwwwwwwwww...', '...wwkkwwkkww...', '...wwkkwwkkww...', '...wwwwwwwwww...', '...wwwwmmwwww...', '...wwwwwwwwww...', '...wwwwwwwwww...', '...ww.wwww.ww...', '....w..ww..w....'], { w: '#cfe8ff', k: '#243a6a', m: '#243a6a' });
SPR.snake = mk(['................', '.....ssss.......', '....ssssss......', '....sesses......', '....ssssss....w.', '.....ssss.....w.', '......ssssssss..', '..ssssssddddss..', '.ssddssssssss...', '.ssssss.........', '..ssssssssss....', '....dddddddd....'], { s: '#5ab04a', d: '#2f6a2a', e: '#ffec3b', w: '#ff4a6a' });
SPR.scorpion = mk(['..........cc....', '.........cccc...', '.........c..cc..', '....bbbbb...cc..', '..cbbbbbbb.cc...', '.cc.bbebbebc....', 'cc..bbbbbbb.....', 'c...bdbbbdb.....', '....d.d.d.d.....'], { b: '#b0742e', c: '#7a4a1a', d: '#4a2a0a', e: '#111' });
SPR.plant = mk(['................', '....pp....pp....', '...pppp..pppp...', '..ppyyppppyypp..', '..ppyyppppyypp..', '...pppp..pppp...', '....pp.gg.pp....', '.......gg.......', '...ll..gg..ll...', '..llll.gg.llll..', '...ll..gg..ll...', '.......gg.......', '......gggg......'], { p: '#e0457a', y: '#ffe14a', g: '#3a8a3a', l: '#4aaa4a' });
SPR.imp = mk(['..h..........h.', '..hh..aaaa..hh..', '...hh.aaaa.hh...', '....aaaaaaaa....', '....aeeaaeea....', '....aaaaaaaa....', '....aammmmaa....', '...aaaaaaaaaa...', '..waaaaaaaaaaw..', '.ww.aaaaaaaa.ww.', '.w..aa....aa..w.', '....dd....dd....'], { a: '#c0392b', h: '#ffd24a', e: '#ffec3b', m: '#3a0a0a', w: '#7a1a1a', d: '#5a1a1a' });
SPR.cactus = mk(['....cc..........', '....cc..cc......', '.cc.cc..cc......', '.cc.cc..cc......', '.cccccccc.......', '....cccc........', '....cccc........', '....cccc........', '...cccccc.......'], { c: '#4a9a3a' });
SPR.pine = mk(['.......p........', '......ppp.......', '.....ppppp......', '......ppp.......', '.....ppppp......', '....ppppppp.....', '.....ppppp......', '....ppppppp.....', '...ppppppppp....', '.......tt.......', '.......tt.......'], { p: '#2f6a4a', t: '#5a3a22' });
SPR.crystal = mk(['.......c........', '......cCc.......', '......cCc..c....', '..c...cCc.cCc...', '.cCc.ccCcc.cCc..', '.cCcccCCCccCc...', '..cCcCCCCCcc....', '..ccccCCCccc....', '...cccccccc.....'], { c: '#8a6ad8', C: '#cfc0ff' });
SPR.bigshroom = mk(['................', '....mmmmmmmm....', '..mmmMMmmmmmmm..', '.mmMMmmmmmmMMmm.', '.mmmmmmmmmmmmmm.', '..DDDDDDDDDDDD..', '......ssss......', '......ssss......', '.....ssssss.....'], { m: '#a84ad8', M: '#e0a0ff', D: '#6a2a98', s: '#e9d8b4' });
SPR.ember = mk(['................', '.....o..........', '....oOo...o.....', '...oOOOo.oOo....', '..rrOOOrrrOr....', '.rrrrOOrrrrrr...', '.rrrrrrrrrrrr...', '..rrrrrrrrrr....'], { r: '#4a2a22', o: '#ff7a1a', O: '#ffd24a' });
SPR.pillar = mk(['..pppppppppp....', '..PPPPPPPPPP....', '...pPpppppp.....', '...pPpppppp.....', '...pPpppppp.....', '...pPpppppp.....', '...pPpppppp.....', '..pppppppppp....'], { p: '#9a9aa8', P: '#c8c8d4' });
SPR.palm = mk(['..gg....gg......', '.gggg..gggg.....', '..gggggggg......', '....gggg........', '.....tt.........', '.....tt.........', '.....tt.........', '....tt..........', '....tt..........'], { g: '#3aa23a', t: '#8a5a2a' });
SPR.flower = mk(['................', '....p..y........', '...pyp.pyp......', '....p...p.......', '....g...g.......', '....gg.g........', '.....ggg........'], { p: '#ff7ab0', y: '#ffe14a', g: '#3a8a3a' });
SPR.bones = mk(['................', '....w...........', '...www..w.......', '..w.w..www......', '.wwwwwww.w.w....', '..w..w..www.....', '.......w..w.....'], { w: '#e8e4d2' });
SPR.shadow = (() => { const c = document.createElement('canvas'); c.width = 14; c.height = 6; const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(2, 0, 10, 6); g.fillRect(0, 1, 14, 4); return c; })();
function recolor(src, hue, sat = 1, lum = 1) { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const q = c.getContext('2d'); q.drawImage(src, 0, 0); const im = q.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3] || (d[i] < 40 && d[i + 1] < 36 && d[i + 2] < 56)) continue; let r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255; const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2; let h = 0, s = 0;
    if (mx !== mn) { const df = mx - mn; s = l > .5 ? df / (2 - mx - mn) : df / (mx + mn); h = mx === r ? (gg - b) / df + (gg < b ? 6 : 0) : mx === gg ? (b - r) / df + 2 : (r - gg) / df + 4; h *= 60; }
    h = (h + hue) % 360; s = Math.min(1, s * sat); const L = Math.min(1, l * lum), q2 = L < .5 ? L * (1 + s) : L + s - L * s, p2 = 2 * L - q2, f = t => { t = (t + 360) % 360; return t < 60 ? p2 + (q2 - p2) * t / 60 : t < 180 ? q2 : t < 240 ? p2 + (q2 - p2) * (240 - t) / 60 : p2; };
    d[i] = Math.round((s ? f(h + 120) : L) * 255); d[i + 1] = Math.round((s ? f(h) : L) * 255); d[i + 2] = Math.round((s ? f(h - 120) : L) * 255); }
  q.putImageData(im, 0, 0); return c; }
for (const k in WORLD.MON) if (!SPR[k]) { const m = WORLD.MON[k]; SPR[k] = m.hue ? recolor(SPR[m.arch] || SPR.goblin, m.hue, 1, m.el === 'dark' ? .8 : 1) : (SPR[m.arch] || SPR.goblin); }
function tint(src) { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return c; }

/* ================= DATA ================= */
const JCAP = 60, MAXLV = 60;
const need = lv => Math.round(12 * Math.pow(lv, 1.5));
const jneed = jl => Math.round(10 * Math.pow(jl, 1.5));
const STN = ['str', 'agi', 'vit', 'int', 'dex', 'luk'];
const STD = { str: 'ATK/ดาเมจใกล้ตัว', agi: 'FLEE · ความเร็วโจมตี', vit: 'HP · DEF', int: 'MATK · SP', dex: 'HIT · ATK ไกล · ASPD', luk: 'CRIT · FLEE · ATK' };
const statCost = v => Math.floor((v - 1) / 10) + 2;
const ptsGain = lv => Math.floor((lv - 1) / 5) + 3;
const EL = { neutral: 'ไร้ธาตุ', water: 'น้ำ', earth: 'ดิน', fire: 'ไฟ', wind: 'ลม', holy: 'ศักดิ์สิทธิ์', undead: 'อันเดด', dark: 'ความมืด' };
const STRONG = { fire: 'earth', earth: 'wind', wind: 'water', water: 'fire' };
function elMul(a, d) { if (!a || a === 'neutral') return 1; if (a === d) return .5; if (STRONG[a] === d) return 1.5; if (STRONG[d] === a) return .6; if (a === 'holy' && d === 'undead') return 1.6; if (a === 'fire' && d === 'undead') return 1.3; return 1; }
const SIZEN = { small: 'เล็ก', medium: 'กลาง', large: 'ใหญ่' };
const WSIZE = { fist: { small: 1, medium: 1, large: 1 }, sword: { small: .75, medium: 1, large: .75 }, bow: { small: 1, medium: 1, large: .75 }, dagger: { small: 1, medium: .75, large: .5 }, staff: { small: 1, medium: 1, large: 1 }, mace: { small: 1, medium: .85, large: .7 } };
const { SK, JOBS, MODN } = CLS;
const MON = WORLD.MON; for (const k in MON) { const m = MON[k]; m.flee = Math.round(10 + m.lv * 2.5); m.hit = 120 + m.lv * 3; m.mdef = Math.min(60, m.lv * .5); }
const CARDS = {}; { const EFS_ = [{ hp: 8 }, { mp: 12 }, { dmgM: 10 }, { crit: 4 }, { def: 6 }, { atk: 6 }, { exp: 5 }, { drop: 5 }, { dmgS: 10 }, { dmgL: 10 }, { hp: 6, def: 3 }, { atk: 4, crit: 2 }]; let ci = 0;
  for (const k in MON) { const m = MON[k], sc = 1 + m.lv / 45, base = EFS_[ci++ % EFS_.length], e = {}; for (const q in base) e[q] = +(base[q] * (q === 'def' ? 1 + m.lv / 30 : sc)).toFixed(1); CARDS[k] = { n: 'การ์ด' + m.n.replace(/\s*\(.*\)/, ''), e: m.boss ? { atk: 8 + m.lv / 8 | 0, dmgL: 10 + m.lv / 4 | 0 } : e }; }
  CARDS.lord.e = { atk: 12, dmgL: 15 }; }
const EFN = { hp: 'HP', mp: 'MP', atk: 'ATK', crit: 'CRIT', def: 'DEF', exp: 'EXP', drop: 'DROP', dmgS: 'ดาเมจ vs เล็ก', dmgM: 'ดาเมจ vs กลาง', dmgL: 'ดาเมจ vs ใหญ่' };
const effTxt = (e, m = 1) => Object.entries(e).map(([k, v]) => `${EFN[k]} +${+(v * m).toFixed(1)}${k === 'def' ? '' : '%'}`).join(' ');
ITM.reg(MON);
const { DB, RAR, EQ } = ITM, STONE = [null, ...[1, 2, 3, 4, 5, 6].map(gr => ITM.ORDER.find(i => DB[i].cat === 'stone' && DB[i].grade === gr))];
const POTS = ITM.ORDER.filter(i => DB[i].cat === 'potion'), PROT = ITM.ORDER.find(i => DB[i].use && DB[i].use.k === 'protect'), POT1 = POTS[0];
const canEq = d => (!d.cls || d.cls.includes(p.job)) && p.lv >= d.lv;
const itName = i => ITM.nameOf(i), itHtml = i => `<span style="color:${RAR[DB[i.id].r].c}">${itName(i)}</span>`;
const itemCount = id => { const x = p.items.find(i => i.id === id); return x ? x.qty : 0; };
const removeItem = i => { for (const s in p.eq) if (p.eq[s] === i.uid) delete p.eq[s]; p.items = p.items.filter(x => x !== i); };
const takeItem = (i, n = 1) => { if (i.qty > n) i.qty -= n; else removeItem(i); };
function addItem(inst) { const d = DB[inst.id]; if (d.stack) { const ex = p.items.find(x => x.id === inst.id); if (ex) { ex.qty += inst.qty || 1; return true; } }
  if (p.items.length >= p.bagMax) { log('กระเป๋าเต็ม! ของที่เก็บไม่ได้จะหายไป', 'bad'); return false; } inst.uid = p.uid++; p.items.push(inst); return true; }
const giveId = (id, n = 1) => { const it = ITM.mk(id); if (it.qty !== undefined) it.qty = n; return addItem(it); };
const potList = () => p.items.filter(i => DB[i.id].cat === 'potion' && (DB[i.id].use.k === 'hp' || DB[i.id].use.k === 'both')).sort((a, b) => DB[a.id].use.v - DB[b.id].use.v);
const nPot = () => potList().reduce((a, i) => a + i.qty, 0);
const MAPS = WORLD.MAPS, REGIONS = WORLD.REGIONS, HUB = WORLD.HUB; let MW = 1024, MH = 640;
const NPCS = [
  { id: 'shop', x: 380, y: 215, look: 'npc1', label: 'ร้านค้า' }, { id: 'smith', x: 512, y: 215, look: 'npc2', label: 'ช่างตีเหล็ก' },
  { id: 'job', x: 644, y: 215, look: 'npc3', label: 'ครูฝึก' }, { id: 'quest', x: 430, y: 440, look: 'npc4', label: 'กระดานภารกิจ' },
  { id: 'heal', x: 600, y: 440, look: 'npc5', label: 'หมอ (ฟรี)' }, { id: 'warp', x: 515, y: 440, look: 'npc3', label: 'ช่างวาร์ป' },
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
const KEY = 'eclipse_frontier_v5';
let p = null, M = null, T = 0;
const cv = $('#cv'), ctx = cv.getContext('2d'), lo = document.createElement('canvas'), g = lo.getContext('2d');
let LW = 427, LH = 240, DPR = 1, camX = 0, camY = 0, DW = 1280, DH = 720, STG = 1, Z = 3, K = 3, Kt = 3, zLast = 0, zi = 4; const ZS = [1, 1.25, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8], ST = $('#stage'); let zoomSaved = null; try { zoomSaved = localStorage.getItem('ef_zoom2'); } catch (e) {}
const keys = {};
let floaters = [], parts = [], projs = [], muted = false, timers = []; const later = (d, fn) => timers.push({ d, fn });

function newPlayer(name, job = 'warrior') {
  job = JOBS[job] ? job : 'warrior'; const wt = ITM.ORDER.find(i => DB[i].slot === 'weapon' && DB[i].cls[0] === job && DB[i].tier === 0), wg = job === 'warrior' || job === 'cleric' ? 'heavy' : job === 'mage' ? 'light' : 'medium', body = ITM.ORDER.find(i => DB[i].slot === 'body' && DB[i].wgt === wg && DB[i].tier === 0);
  const pl = { name, job, build: 0, buffs: {}, cb: {}, shieldHp: 0, lv: 1, exp: 0, jlv: 1, jexp: 0, pts: 24, ptsAll: 24, skp: 1, skpAll: 1, st: { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 }, skl: {}, autoStat: true, autoSkill: true,
    hp: 60, mp: 20, zeny: 300, map: 'town', x: 768, y: 540, items: [], uid: 1, eq: {}, bagMax: 100, prot: false,
    cards: {}, slots: [], q: { day: '', prog: {}, claimed: {} }, streak: { last: '', n: 0 }, last: Date.now(), auto: true, autoPot: true, kills: 0 };
  const w = ITM.mk(wt), b = ITM.mk(body); w.uid = pl.uid++; b.uid = pl.uid++; w.aff = []; b.aff = []; pl.items.push(w, b); pl.eq.weapon = w.uid; pl.eq.body = b.uid;
  const pt = ITM.mk(POT1, { qty: 10 }); pt.uid = pl.uid++; pl.items.push(pt); return pl;
}
function save() { if (!p) return; p.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
function load() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }

/* ================= STATS ================= */
const itemOf = uid => p.items.find(i => i.uid === uid);
const cardStar = id => { const c = p.cards[id] || 0; return c >= 6 ? 3 : c >= 3 ? 2 : c >= 1 ? 1 : 0; };
const STARM = [0, 1, 1.5, 2];
const slotCount = () => p.lv >= 25 ? 4 : p.lv >= 15 ? 3 : p.lv >= 8 ? 2 : 1;
const jobSk = () => JOBS[p.job].sk;
const MODK = Object.keys(MODN), STATK = ['str', 'agi', 'vit', 'int', 'dex', 'luk'];
const sLv = id => (p.skl && p.skl[id]) || 0;
const modv = (m, l) => m[0] + m[1] * l;
const MM0 = { dmg: 0, cd: 0, x: 0 };
const mm = id => (p.mm && p.mm[id]) || MM0;
const skMp = (id, l) => Math.max(1, Math.round((SK[id].mp[0] + SK[id].mp[1] * l) * (1 - (p.pm ? p.pm.mpc : 0) / 100)));
const isAct = id => { const t = SK[id].type; return t !== 'passive' && t !== 'mod'; };
function barSkills() { return jobSk().filter(id => isAct(id) && sLv(id) > 0); }
function gatherMods() {
  const pm = {}; MODK.forEach(k => pm[k] = 0); const mmx = {};
  const add = (mods, l, f = 1) => { for (const k in mods) { const v = modv(mods[k], l) * f; if (k === 'all') STATK.forEach(s => pm[s] += v); else pm[k] += v; } };
  for (const id of jobSk()) { const l = sLv(id); if (!l) continue; const s = SK[id];
    if (s.type === 'passive') add(s.mods, l); else if (s.type === 'mod') { const o = mmx[s.of] || (mmx[s.of] = { dmg: 0, cd: 0, x: 0 }); o[{ a: 'dmg', b: 'cd', c: 'x' }[s.k]] += l; } }
  p.mm = mmx;
  for (const id in p.buffs) { const b = p.buffs[id]; if (b.t > 0 && SK[id]) add(SK[id].mods, b.lv, 1 + (mmx[id] ? mmx[id].dmg * .06 : 0)); }
  return pm;
}
function equipTotals() { const t = { atk: 0, def: 0, mdef: 0, hp: 0, mp: 0, flee: 0, mods: {} }, ids = [];
  for (const s in p.eq) { const it = itemOf(p.eq[s]); if (!it) continue; const d = DB[it.id]; if (!canEq(d)) continue; ids.push(it.id); const e = ITM.eff(it); t.atk += e.atk; t.def += e.def; t.mdef += e.mdef; t.hp += e.hp; t.mp += e.mp; t.flee += e.flee; for (const k in e.mods) t.mods[k] = (t.mods[k] || 0) + e.mods[k]; }
  const sb = ITM.setBonus(ids); for (const k in sb.mods) t.mods[k] = (t.mods[k] || 0) + sb.mods[k]; t.sets = sb.act; return t; }
function recalc() {
  const j = JOBS[p.job], lv = p.lv, S = Object.assign({}, p.st);
  const pm = p.pm = gatherMods(); const addm = (mods, f = 1) => { for (const k in mods) { const v = mods[k] * f; if (k === 'all') STATK.forEach(s => pm[s] += v); else pm[k] = (pm[k] || 0) + v; } };
  for (const id in p.cb) if (p.cb[id].t > 0 && DB[id]) addm(DB[id].use.mods);
  const eqT = p.eqT = equipTotals(); addm(eqT.mods); STATK.forEach(s => S[s] += pm[s]); p.S = S;
  const ce = { hp: 0, mp: 0, atk: 0, crit: 0, def: 0, exp: 0, drop: 0, dmgS: 0, dmgM: 0, dmgL: 0 };
  p.slots.forEach(id => { const m = STARM[cardStar(id)]; for (const k in CARDS[id].e) ce[k] += CARDS[id].e[k] * m; });
  p.ce = ce;
  const wBase = eqT.atk;
  const melee = Math.floor(S.str + Math.pow(S.str / 10, 2) + S.dex / 5 + S.luk / 5), ranged = Math.floor(S.dex + Math.pow(S.dex / 10, 2) + S.str / 5 + S.luk / 5);
  p.statAtk = j.type === 'ranged' ? ranged : melee;
  p.wAtk = wBase * (1 + (j.type === 'ranged' ? S.dex : S.str) / 200);
  p.atk = (p.statAtk + p.wAtk) * (1 + ce.atk / 100) * (1 + pm.atkP / 100);
  const mq = (1 + ce.atk / 100) * (1 + pm.matkP / 100);
  p.matkMin = (S.int + Math.pow(S.int / 7, 2) + wBase * .5) * mq; p.matkMax = (S.int + Math.pow(S.int / 5, 2) + wBase * .6) * mq;
  p.hit = 175 + lv + S.dex + Math.floor(S.luk / 3) + pm.hitA;
  p.flee = 100 + lv + S.agi + Math.floor(S.luk / 5) + pm.fleeA + eqT.flee;
  p.crit = 1 + S.luk * .3 + ce.crit + pm.critA;
  p.hard = 78 * eqT.def / (eqT.def + 70);
  p.soft = S.vit / 2 + Math.max(S.vit * .3, S.vit * S.vit / 150 - 1) + ce.def;
  p.mdefv = Math.floor(S.int + S.vit / 5 + S.dex / 5 + lv / 4 + eqT.mdef);
  p.aspd = j.aspd * 100 / (100 + S.agi * .9 + S.dex * .25) / (1 + clamp(pm.aspdP, -50, 150) / 100);
  const ah = eqT.hp;
  p.maxHp = Math.round(((j.hp + j.hpL * lv) * (1 + S.vit / 100) + ah) * (1 + (ce.hp + pm.hpP) / 100));
  p.maxMp = Math.round(((j.mp + j.mpL * lv) * (1 + S.int / 100) + eqT.mp) * (1 + (ce.mp + pm.mpP) / 100));
  p.mpReg = .015 * (1 + pm.mpRegP / 100 + S.int / 200); p.hpReg = .012 * (1 + S.vit / 100) * (1 + pm.hpRegP / 100);
  p.expB = (ce.exp + (pm.expB || 0)) / 100; p.dropB = (ce.drop + (pm.dropB || 0)) / 100;
  p.spd = 58 * (1 + clamp(pm.spdP, -50, 100) / 100); p.dr = clamp(pm.dr, -60, 80); p.ls = pm.ls; p.reflect = pm.reflect; p.skillP = pm.skillP; p.healP = pm.healP; p.cdr = clamp(pm.cdr, 0, 60); p.regenP = pm.regen; p.potP = pm.potP;
  p.hp = Math.min(p.hp, p.maxHp); p.mp = Math.min(p.mp, p.maxMp);
}
function autoStats() {
  const w = JOBS[p.job].br[p.build || 0].sw;
  for (;;) { let b = null, bs = 1e9; for (const s in w) { const v = p.st[s], c = statCost(v); if (v >= 99 || c > p.pts) continue; if (v / w[s] < bs) { bs = v / w[s]; b = s; } } if (!b) break; p.pts -= statCost(p.st[b]); p.st[b]++; }
  recalc();
}
function skDesc(id, l) { const s = SK[id]; let t = s.d || ''; if (s.mult) t += ` · ดาเมจ ${Math.round((s.mult[0] + s.mult[1] * (l - 1)) * 100)}% ATK`; if (s.cd) t += ` · คูลดาวน์ ${s.cd}s`; return t; }
function skReady(id) { const s = SK[id], l = sLv(id); if (l >= s.max || p.lv < s.lv) return false; if (s.need) for (const k in s.need) if (sLv(k) < s.need[k]) return false; return true; }
function learn(id) { p.skl[id] = sLv(id) + 1; p.skp--; }
const skRank = id => { const s = SK[id]; return s.type === 'mod' ? 1 + 'abc'.indexOf(s.k) : /^[a-z]\d_/.test(id) ? 4 : 0; };
function autoLearn() {
  const j = JOBS[p.job], b = j.br[p.build || 0], mine = b.ord.slice().sort((x, y) => skRank(x) - skRank(y) || SK[x].t - SK[y].t);
  const pass = (list, cap) => { let any = true; while (p.skp > 0 && any) { any = false; for (const id of list) { if (p.skp <= 0) break; if (skReady(id) && sLv(id) < Math.min(cap, SK[id].max)) { learn(id); any = true; } } } };
  for (const cap of [2, 3, 5]) pass(mine, cap);
  recalc(); buildSkillBar();
}

/* ================= UI helpers ================= */
let chTab = 'all'; const chBadge = { w: 0, n: 0 };
function updBadges() { const tot = Object.values(chBadge).reduce((a, b) => a + (b || 0), 0), mb = $('#chmin'); if (mb && $('#chat').classList.contains('min')) mb.textContent = '▴ แชท' + (tot ? ` (${tot > 99 ? '99+' : tot})` : ''); document.querySelectorAll('#chtabs [data-ch]').forEach(b => { const n = chBadge[b.dataset.ch]; const nb = b.querySelector('.nb'); if (nb) nb.textContent = n ? (n > 99 ? '99+' : n) : ''; }); }
function pushLine(d) { const l = $('#chatlog'); l.appendChild(d); while (l.children.length > 60) l.removeChild(l.firstChild); }
const IC = s => String(s).replace(/\{\{(\w+)\}\}/g, (m, n) => ICO.h(n)), ic = (n, t) => ICO.h(n, t);
function log(msg, cls = '') { msg = IC(msg); const d = document.createElement('div'); d.className = cls + ' ch-s'; d.innerHTML = `<span class="tag ts">[ระบบ]</span> ${msg}`; pushLine(d); }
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
  const m = MAPS[id], T_ = WORLD.TH[m.theme], c = document.createElement('canvas'); c.width = MW; c.height = MH; const q = c.getContext('2d'), r = rng(id.length * 7919 + 13), cy = MH / 2 | 0;
  for (let ty = 0; ty < MH / 16; ty++) for (let tx = 0; tx < MW / 16; tx++) {
    q.fillStyle = T_.c[(tx + ty) % 2 ? 0 : 1]; q.fillRect(tx * 16, ty * 16, 16, 16);
    for (let i = 0; i < 3; i++) { q.fillStyle = r() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; q.fillRect(tx * 16 + ri(0, 14), ty * 16 + ri(0, 14), ri(1, 2), 1); }
    if (T_.tuft && r() < .1) { q.fillStyle = T_.tuft; const x = tx * 16 + ri(2, 12), y = ty * 16 + ri(3, 12); q.fillRect(x, y, 1, 3); q.fillRect(x + 2, y + 1, 1, 2); }
    else if (!T_.tuft && r() < .06) { q.fillStyle = 'rgba(0,0,0,.3)'; const x = tx * 16 + ri(1, 10), y = ty * 16 + ri(1, 12); q.fillRect(x, y, ri(3, 6), 1); q.fillRect(x + 2, y + 1, 1, 3); } }
  // cosmetic blots: ponds / lava / patches
  const blob = (bx, by, rad, col, kind) => { for (let a = 0; a < 6.3; a += .1) { const rr = rad * (.75 + .25 * Math.sin(a * 3 + bx)); for (let k = 0; k < rr; k += 3) { q.fillStyle = col; q.fillRect(bx + Math.cos(a) * k - 2, by + Math.sin(a) * k * .62 - 2, 5, 5); } }
    if (kind === 'pond' || kind === 'lava') { q.fillStyle = kind === 'lava' ? 'rgba(255,230,120,.35)' : 'rgba(255,255,255,.18)'; for (let i = 0; i < rad / 6; i++) q.fillRect(bx + ri(-rad * .6, rad * .6), by + ri(-rad * .3, rad * .3), ri(3, 8), 1); q.fillStyle = kind === 'lava' ? 'rgba(80,20,0,.5)' : 'rgba(0,30,60,.25)'; for (let a = 0; a < 6.3; a += .12) q.fillRect(bx + Math.cos(a) * rad * .8, by + Math.sin(a) * rad * .5, 3, 2); } };
  const area = MW * MH / 1e6; if (!m.town) T_.blots.forEach(([col, n, r0, r1, kind]) => { for (let i = 0; i < Math.round(n * area / 3); i++) { const bx = ri(80, MW - 80), by = ri(60, MH - 60); if (Math.abs(by - cy) < (r1 * .6 + 40) || bx < 160 || bx > MW - 160) continue; blob(bx, by, ri(r0, r1), col, kind); M_blots.push({ x: bx, y: by, r: r1 * .5, kind }); } });
  const path = (x, y, w, h, col) => { for (let yy = y; yy < y + h; yy += 8) for (let xx = x; xx < x + w; xx += 8) { q.fillStyle = col[((xx + yy) / 8 | 0) % 2]; q.fillRect(xx, yy, 8, 8); if (r() < .3) { q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(xx + ri(0, 6), yy + ri(0, 6), 2, 1); } } };
  path(0, cy - 16, MW, 32, T_.path);
  if (m.town) { const ox = (MW - 1024) / 2 | 0, oy = (MH - 640) / 2 | 0; path(ox + 240, oy + 120, 544, 420, ['#9a9aa8', '#8f8f9e']); q.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 240; x < 784; x += 32) q.fillRect(ox + x, oy + 120, 1, 420); for (let y = 120; y < 540; y += 16) q.fillRect(ox + 240, oy + y, 544, 1);
    for (let a = 0; a < 6.28; a += .08) for (let rr = 0; rr < 22; rr += 2) { q.fillStyle = rr > 18 ? '#c9c9d6' : rr > 3 ? '#4aa3df' : '#9fd8ff'; q.fillRect(ox + 512 + Math.cos(a) * rr - 1, oy + 330 + Math.sin(a) * rr * .7 - 1, 2, 2); } }
  if (m.boss) { const bx = MW * .72 | 0; for (let a = 0; a < 6.28; a += .04) { q.fillStyle = '#7a5bbd'; q.fillRect(bx + Math.cos(a) * 130, cy + Math.sin(a) * 130, 2, 2); q.fillRect(bx + Math.cos(a) * 80, cy + Math.sin(a) * 80, 2, 2); } }
  return c;
}
let M_blots = [];
function enterMap(id, x, y) {
  const d = MAPS[id]; MW = d.w; MH = d.h; M_blots = []; p.map = id; (p.seen = p.seen || {})[id] = 1; p.x = clamp(x, 8, MW - 8); p.y = clamp(y, 14, MH - 4); p.target = null; p.moveTo = null; p.goNpc = null; projs = []; floaters = []; parts = []; timers = []; FX.reset();
  const r = rng(id.length * 31 + 5), ground = buildGround(id), cy = MH / 2;
  M = { id, d, ground, mons: [], tele: [], decor: [], bots: [], botT: 0, npcs: d.town ? NPCS.map(n => ({ ...n, x: n.x + (MW - 1024) / 2, y: n.y + (MH - 640) / 2 })) : [], blots: M_blots };
  const T_ = WORLD.TH[d.theme], tot = T_.dec.reduce((a, b) => a + b[1], 0), pickD = () => { let q = r() * tot; for (const [k, w] of T_.dec) { q -= w; if (q <= 0) return k; } return T_.dec[0][0]; };
  const n = Math.round(MW * MH / 11000 * (d.town ? .25 : 1));
  for (let i = 0; i < n; i++) { const dx = ri(20, MW - 20), dy = ri(20, MH - 10); if (Math.abs(dy - cy) < 34 || dx < 60 || dx > MW - 60) continue; if (d.town && dx > (MW - 1024) / 2 + 220 && dx < (MW + 1024) / 2 - 220 && dy > (MH - 640) / 2 + 100 && dy < (MH + 640) / 2 - 90) continue; if (M.blots.some(b => b.kind !== 'patch' && Math.hypot(dx - b.x, (dy - b.y) * 1.5) < b.r)) continue; M.decor.push({ k: pickD(), x: dx, y: dy }); }
  M.decor.sort((a, b) => a.y - b.y);
  d.mons.forEach(([t, c]) => { for (let i = 0; i < c; i++) spawn(t); });
  const bn = d.town ? 8 : 4;
  for (let i = 0; i < bn; i++) M.bots.push({ name: pick(BOT_NAMES) + ri(1, 99), look: pick(['b1', 'b2', 'b3']), x: ri(150, MW - 150), y: ri(120, MH - 120), tx: 0, ty: 0, w: rnd(0, 3), face: 1, fr: 0 });
  log(`เข้าสู่ <b>${d.n}</b> (${d.rec}) · ${REGIONS[d.region].n}`, 'sys');
}
function spawn(t, nearP) {
  const d = MON[t]; let x, y, tries = 0;
  if (d.boss) { x = MW * .72; y = MH / 2; } else do { x = ri(110, MW - 110); y = ri(30, MH - 20); tries++; } while ((Math.abs(y - MH / 2) < 24 || (nearP && dist({ x, y }, p) < 100) || (M.blots && M.blots.some(b => b.kind !== 'patch' && Math.hypot(x - b.x, (y - b.y) * 1.5) < b.r))) && tries < 30);
  const m = { t, d, x, y, hx: x, hy: y, hp: d.hp, max: d.hp, dead: false, rt: 0, cd: rnd(0, 1), agg: 0, slow: 0, flash: 0, w: rnd(0, 4), wx: x, wy: y, face: 1, st: 'chase', ct: 3, phase2: false };
  M.mons.push(m); return m;
}

/* ================= PLAYER ACTIONS ================= */
function calcPlayerDmg(t, sk, sl, basic, mmult = 1) {
  const j = JOBS[p.job], magic = sk ? !!sk.magic : j.type === 'magic', m = sk ? mm(sk.id) : MM0;
  let mult = (sk ? sk.mult[0] + sk.mult[1] * sl : (j.type === 'magic' ? .7 : 1)) * mmult;
  if (sk) { mult *= (1 + p.skillP / 100) * (1 + m.dmg * .07); if (sk.exec && t.hp / t.max < .35) mult *= 1 + sk.exec / 100; }
  const el = sk && sk.el ? sk.el : 'neutral';
  let dmg = 0, crit = false, miss = false;
  if (magic) dmg = rnd(p.matkMin, p.matkMax) * mult * (100 - t.d.mdef) / 100;
  else {
    const cc = p.crit + (sk ? (sk.crit || 0) + (sk.type === 'single' && !(sk.st && (sk.st.dot || sk.st.stun || sk.st.slow)) ? m.x * 4 : 0) : 0);
    if (Math.random() * 100 < cc) crit = true;
    if (!crit && Math.random() * 100 >= clamp(80 + p.hit - t.d.flee, 5, 95)) miss = true;
    if (!miss) { const a = p.atk * rnd(.9, 1.1), size = t.d.size, sm = WSIZE[j.wt][size] * (1 + (size === 'small' ? p.ce.dmgS : size === 'medium' ? p.ce.dmgM : p.ce.dmgL) / 100);
      dmg = a * mult * sm * (crit ? 1.4 : (100 - t.d.def) / 100); }
  }
  const em = elMul(el, t.d.el); return { dmg: dmg * em, crit, miss, em };
}
function dealDmg(t, sk, sl, basic, mmult = 1, chained = false) {
  if (!t || t.dead) return; t.agg = 6; const r = calcPlayerDmg(t, sk, sl, basic, mmult);
  if (r.miss) { floater(t.x, t.y - 14, 'MISS', '#aaa'); return; }
  const d = Math.max(1, Math.round(r.dmg)); t.hp -= d; t.flash = .12;
  floater(t.x, t.y - 14, d + (r.crit ? '!' : '') + (r.em > 1.2 ? '▲' : r.em < .8 ? '▼' : ''), r.crit ? '#ffd24a' : r.em > 1.2 ? '#ff9f5a' : r.em < .8 ? '#9ab' : '#fff', r.crit || r.em > 1.2);
  burst(t.x, t.y - 6, r.crit ? '#ffd24a' : '#fff', r.crit ? 6 : 3); beep(r.crit ? 520 : 300, .05);
  { const jj = JOBS[p.job]; FX.hit(sk, t, basic, r.crit, { x: p.x, y: p.y, ranged: jj.range > 30, magic: jj.type === 'magic' }); }
  const ls = p.ls + (sk && sk.ls || 0); if (ls > 0 && p.hp < p.maxHp) { const h = Math.max(1, Math.round(d * ls / 100)); p.hp = Math.min(p.maxHp, p.hp + h); if (!chained && h > 1) floater(p.x, p.y - 22, '+' + h, '#68d391'); }
  if (sk && sk.st && t.hp > 0) { const m = mm(sk.id), kx = 1 + m.x * .1, st = sk.st;
    if (st.slow) t.slow = Math.max(t.slow || 0, (st.slow[0] + st.slow[1] * sl) * kx);
    if (st.stun) t.stun = Math.max(t.stun || 0, (st.stun[0] + st.stun[1] * sl) * kx * (t.d.boss ? .35 : 1));
    if (st.dot) { const base = sk.magic ? (p.matkMin + p.matkMax) / 2 : p.atk; t.dot = { dps: base * (st.dot[0] + st.dot[1] * sl) * (1 + p.skillP / 100) * (1 + m.dmg * .07), t: st.dot[2] * kx, el: sk.el || 'neutral', c: sk.c, acc: 0 }; } }
  if (sk && sk.chain && !chained && t.hp > -1e9) { const o = M.mons.filter(x => !x.dead && x !== t && dist(x, t) < 56).sort((a, b) => dist(a, t) - dist(b, t)).slice(0, sk.chain);
    o.forEach((x, i) => { later(.07 + i * .07, () => { FX.chain(t, x); dealDmg(x, sk, sl, false, .7, true); }); }); }
  if (t.hp <= 0) { FX.poof(t.x, t.y, t.t === 'jelly' ? '#6fdc6f' : '#ddd'); kill(t); }
}
function dotHit(m) {
  const dt = m.dot, em = elMul(dt.el === 'neutral' ? 'neutral' : dt.el, m.d.el), d = Math.max(1, Math.round(dt.dps * .5 * em)); m.hp -= d; m.flash = .08; m.agg = Math.max(m.agg, 3);
  const col = dt.c === 'poison' ? '#9be35a' : dt.c === 'blood' ? '#ff5a5a' : dt.el === 'fire' ? '#ff9f5a' : dt.el === 'holy' ? '#ffe28a' : dt.el === 'water' ? '#9fd8ff' : '#c8f08a'; floater(m.x + rnd(-4, 4), m.y - 10, d, col);
  FX.dotTick(m, dt); if (m.hp <= 0) { FX.poof(m.x, m.y, col); kill(m); }
}
function giveExp(b, jx) {
  if (jx === undefined) jx = b;
  if (p.lv < MAXLV) { p.exp += b;
    while (p.lv < MAXLV && p.exp >= need(p.lv)) { p.exp -= need(p.lv); p.lv++; const g = ptsGain(p.lv); p.pts += g; p.ptsAll += g; if (p.autoStat) autoStats(); recalc(); p.hp = p.maxHp; p.mp = p.maxMp;
      log(`{{star}} Base Lv ${p.lv}! ได้ Stat Point +${g}`, 'sys'); floater(p.x, p.y - 26, 'LEVEL UP!', '#ffe066', true); FX.levelUp(p.x, p.y); beep(880, .25, 'triangle', .08); if (p.lv % 2 === 0) { p.skp++; p.skpAll++; } if (p.autoSkill) autoLearn(); buildSkillBar();
      if (p.lv === 8 || p.lv === 15 || p.lv === 25) log('ช่องการ์ดเพิ่มขึ้น 1 ช่อง!', 'sys'); }
    if (p.lv >= MAXLV) p.exp = 0; }
  const cap = JCAP;
  if (p.jlv < cap) { p.jexp += jx;
    while (p.jlv < cap && p.jexp >= jneed(p.jlv)) { p.jexp -= jneed(p.jlv); p.jlv++; p.skp++; p.skpAll++; if (p.autoSkill) autoLearn(); log(`{{diamond}} Job Lv ${p.jlv}! ได้ Skill Point +1`, 'sys');
 }
    if (p.jlv >= cap) p.jexp = 0; }
}
function questEv(ev) { QUESTS.forEach(q => { if (q.ev === ev || (q.ev === 'kill' && ev.startsWith('kill:'))) p.q.prog[q.id] = Math.min(q.need, (p.q.prog[q.id] || 0) + 1); }); }
function kill(m) {
  m.dead = true; m.rt = m.d.boss ? 60 : rnd(6, 10); p.kills++;
  let e = m.d.exp * (1 + p.expB) * (p.gmExp || 1); if (p.lv > m.d.lv + 10) e *= .2; else if (p.lv > m.d.lv + 6) e *= .5; e = Math.round(e);
  giveExp(e, e); const z = Math.round(rnd(.7, 1.3) * m.d.zeny); p.zeny += z; burst(m.x, m.y - 6, m.t === 'jelly' ? '#6fdc6f' : '#ddd', 12, 55);
  floater(m.x, m.y - 20, `+${e}xp`, '#f6e05e'); log(`ปราบ ${m.d.n} +${e}exp +${z}z`, 'loot');
  for (const it of ITM.drops(m.d, m.t, p.dropB, p.job)) { const d = DB[it.id]; if (addItem(it)) { const q = it.qty > 1 ? ' ×' + it.qty : ''; if (d.r >= 2 || d.cat === 'rune' || d.set) { log(`${p.name} ได้รับ <span class="item" style="color:${RAR[d.r].c}">[${d.n}]</span>${q} !!`, 'sys'); beep(1000, .3, 'triangle', .08); floater(m.x, m.y - 30, d.n, RAR[d.r].c, true); } else log(`ได้ ${itHtml(it)}${q}`, 'loot'); } }
  if (CARDS[m.t] && Math.random() < m.d.card * (1 + p.dropB)) { p.cards[m.t] = (p.cards[m.t] || 0) + 1; log(`${p.name} ได้รับ <span class="item">[${CARDS[m.t].n}]</span> !!`, 'sys'); beep(1000, .3, 'triangle', .08); floater(m.x, m.y - 30, '[CARD]', '#ff9fff', true); recalc(); }
  questEv('kill'); questEv('kill:' + m.t); if (p.target === m) p.target = null;
  if (m.temp) M.mons.splice(M.mons.indexOf(m), 1);
}
function hurt(d, src) {
  if (p.god) return; const full = d; d *= 1 - p.dr / 100; d = Math.max(1, Math.round(d));
  if (p.shieldHp > 0) { const a = Math.min(p.shieldHp, d); p.shieldHp -= a; d -= a; if (a) floater(p.x, p.y - 28, '-' + a, '#9fd0ff'); }
  if (src && src.hp > 0 && p.reflect > 0) { const rd = Math.max(1, Math.round(full * p.reflect / 100)); src.hp -= rd; src.flash = .1; floater(src.x, src.y - 12, rd, '#ffd0a0'); if (src.hp <= 0) kill(src); }
  if (d <= 0) return; p.hp -= d; p.hurtT = 4; floater(p.x, p.y - 20, '-' + d, '#ff6b6b'); beep(140, .08, 'sawtooth'); burst(p.x, p.y - 6, '#e53e3e', 4);
  if (p.hp <= 0) { log('คุณพ่ายแพ้... ฟื้นที่เมือง', 'bad'); p.hp = Math.round(p.maxHp * .5); goHub(); }
}
function monHit(m) {
  if (Math.random() * 100 >= clamp(80 + m.d.hit - p.flee, 5, 95)) { floater(p.x, p.y - 20, 'MISS', '#aaa'); return; }
  hurt(m.d.atk * rnd(.9, 1.1) * (100 - clamp(p.hard, 0, 80)) / 100 - p.soft, m);
}
const nearest = (rg, from = p) => { let b = null, bd = rg; for (const m of M.mons) { if (m.dead) continue; const d = dist(m, from); if (d < bd) { bd = d; b = m; } } return b; };
const ELC = { fire: '#ff7043', water: '#63b3ff', wind: '#9ae6b4', holy: '#fff3a0', earth: '#c9a66b' };
function shoot(t, sk, sl, basic, col, delay = 0) { const j = JOBS[p.job], kind = sk ? (sk.proj || 'mag') : (j.w === 'flask' ? 'flask' : j.type === 'magic' ? 'mag' : 'arrow');
  projs.push({ x: p.x + p.face * 6, y: p.y - 14, t, sk, sl, basic, delay, kind, col: sk && sk.el && ELC[sk.el] || col, a: 0 }); }
function basicAttack(t) {
  const j = JOBS[p.job]; p.atkCd = p.aspd; p.swing = .2; p.face = t.x >= p.x ? 1 : -1;
  if (j.range > 30) shoot(t, null, 0, true, j.type === 'magic' ? '#f687b3' : '#e8d9a8', 0); else dealDmg(t, null, 0, true);
}
function aoeAt(sk, sl, c) {
  const m = mm(sk.id), r = sk.r * (1 + m.x * .06), waves = sk.hits || 1;
  for (let w = 0; w < waves; w++) { const run = () => { if (!M || !p) return; const cc = sk.self ? p : c; FX.cast(sk, p, cc, w, r); for (const x of M.mons.slice()) if (!x.dead && dist(x, cc) <= r + x.d.r) dealDmg(x, sk, sl, false); }; if (w === 0) run(); else later(w * .24, run); }
}
function useSkill(id, auto) {
  const sk = SK[id]; if (!sk || !isAct(id)) return false; const sl = sLv(id); if (!sl) return false;
  if ((p.cd[id] || 0) > 0) return false; const mp = skMp(id, sl); if (p.mp < mp) return false;
  const j = JOBS[p.job], m = mm(id), fin = () => { p.mp -= mp; p.cd[id] = sk.cd * (1 - p.cdr / 100) * (1 - m.cd * .05); };
  if (sk.type === 'heal') { if (auto && p.hp >= p.maxHp) return false; fin(); const amt = Math.floor((p.lv + p.S.int) / 8 * (sk.mult[0] + sk.mult[1] * sl) * (1 + p.healP / 100) * (1 + m.dmg * .07 + m.x * .05)); p.hp = Math.min(p.maxHp, p.hp + amt); floater(p.x, p.y - 22, '+' + amt, '#68d391', true); burst(p.x, p.y - 8, '#68d391', 6); FX.cast(sk, p, p); beep(700, .15, 'triangle'); return true; }
  if (sk.type === 'buff') { fin(); const dur = (sk.dur[0] + sk.dur[1] * sl) * (1 + m.x * .08); p.buffs[id] = { t: dur, lv: sl }; recalc(); if (sk.mods.shield) p.shieldHp = Math.max(p.shieldHp || 0, p.maxHp * modv(sk.mods.shield, sl) * (1 + m.dmg * .06) / 100);
    floater(p.x, p.y - 26, sk.n.toUpperCase(), '#63b3ff'); FX.cast(sk, p, p); beep(400, .15, 'triangle'); return true; }
  const rg = sk.rng || (sk.magic || sk.proj ? Math.max(j.range, 90) : j.range), t = p.target && !p.target.dead ? p.target : nearest(rg + 30);
  if (!t) return false; if (dist(p, t) > rg + t.d.r) { if (!auto) p.target = t; return false; }
  fin(); p.swing = .3; p.face = t.x >= p.x ? 1 : -1; p.atkCd = Math.max(p.atkCd, .4); p.target = t;
  if (sk.type === 'single') { const ranged = !!sk.proj || sk.magic || j.range > 30; for (let h = 0; h < (sk.hits || 1); h++) { if (ranged) shoot(t, sk, sl, false, undefined, h * .12); else if (h === 0) { dealDmg(t, sk, sl, false); } else later(h * .09, () => dealDmg(t, sk, sl, false)); } }
  else if (sk.proj) shoot(t, sk, sl, false, undefined, 0);
  else aoeAt(sk, sl, { x: t.x, y: t.y });
  beep(600, .12, 'sawtooth', .05); return true;
}
function autoCast(t) {
  const list = barSkills().filter(id => SK[id].type !== 'heal').sort((a, b) => SK[b].t - SK[a].t);
  for (const id of list) { const sk = SK[id], sl = sLv(id); if ((p.cd[id] || 0) > 0 || p.mp < skMp(id, sl)) continue;
    if (sk.type === 'aoe') { const c = sk.self ? p : t, r = sk.r * (1 + mm(id).x * .06); if (M.mons.filter(x => !x.dead && dist(x, c) < r).length < 2 && !t.d.boss) continue; }
    if (sk.type === 'buff') { if (p.buffs[id] && p.buffs[id].t > 0) continue; if (sk.ab === 'hurt' && !(t.d.boss || (p.hp < p.maxHp * .75 && M.mons.some(x => !x.dead && x.agg > 0 && dist(x, p) < 60)))) continue; }
    if (useSkill(id, true)) return; }
}
function autoHeal() { if (p.hp < p.maxHp * .55) for (const id of barSkills().slice().reverse()) if (SK[id].type === 'heal' && useSkill(id, true)) return; }
function goHub() { const reg = MAPS[p.map] ? MAPS[p.map].region : 0, h = MAPS[HUB[reg]]; enterMap(h.id, h.w / 2, h.h / 2 + 70); p.portalCd = 1.5; }
function usePotion() { if (p.hp >= p.maxHp || p.potCd > 0) return; const L = potList(); if (!L.length) return; const miss = p.maxHp - p.hp, it = L.find(i => DB[i.id].use.v * (1 + p.potP / 100) >= miss * .6 || (DB[i.id].use.k === 'both' && DB[i.id].use.v >= miss * .6)) || L[L.length - 1];
  const u = DB[it.id].use, h = Math.round(u.v * (1 + p.potP / 100)); takeItem(it); p.potCd = 2; p.hp = Math.min(p.maxHp, p.hp + h); if (u.k === 'both') p.mp = Math.min(p.maxMp, p.mp + Math.round(h * .6)); floater(p.x, p.y - 22, '+' + h, '#68d391'); burst(p.x, p.y - 8, '#68d391', 8); beep(700, .1, 'triangle'); }


/* ================= UPDATE ================= */
function stepTo(e, tx, ty, sp, dt) { const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d < 1.5) return true; const s = Math.min(d, sp * dt); e.x += dx / d * s; e.y += dy / d * s; if (Math.abs(dx) > .5) e.face = dx > 0 ? 1 : -1; return d - s < 1.5; }
function update(dt) {
  T += dt; const j = JOBS[p.job];
  p.atkCd = Math.max(0, p.atkCd - dt); p.swing = Math.max(0, (p.swing || 0) - dt); p.potCd = Math.max(0, (p.potCd || 0) - dt);
  FX.update(dt); FX.persist(p, dt, p.moving); p.autoPause = Math.max(0, (p.autoPause || 0) - dt); p.hurtT = Math.max(0, (p.hurtT || 0) - dt);
  for (const k in p.cd) p.cd[k] = Math.max(0, p.cd[k] - dt);
  { let dirty = false, au = {}; for (const id in p.buffs) { const b = p.buffs[id]; b.t -= dt; if (b.t <= 0) { delete p.buffs[id]; dirty = true; if (SK[id].mods.shield) p.shieldHp = 0; } else if (SK[id].aura) au[SK[id].aura] = 1; } p.auras = au; for (const id in p.cb) { p.cb[id].t -= dt; if (p.cb[id].t <= 0) { delete p.cb[id]; dirty = true; } } if (dirty) recalc(); if (p.regenP > 0) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * p.regenP / 100 * dt); }
  for (const tm of timers.slice()) { tm.d -= dt; if (tm.d <= 0) { timers.splice(timers.indexOf(tm), 1); tm.fn(); } }
  p.mp = Math.min(p.maxMp, p.mp + p.maxMp * p.mpReg * dt); if (!p.hurtT) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * p.hpReg * dt);
  // keyboard move
  let kx = (keys.d || keys.ArrowRight ? 1 : 0) - (keys.a || keys.ArrowLeft ? 1 : 0), ky = (keys.s || keys.ArrowDown ? 1 : 0) - (keys.w || keys.ArrowUp ? 1 : 0); if (JOY.x || JOY.y) { kx = JOY.x; ky = JOY.y; }
  p.moving = false;
  if (kx || ky) { const l = Math.hypot(kx, ky); p.x += kx / l * p.spd * dt; p.y += ky / l * p.spd * dt; if (kx) p.face = kx; p.moveTo = null; p.target = null; p.goNpc = null; p.autoPause = 1.5; p.moving = true; }
  else if (p.target && !p.target.dead) {
    const t = p.target, d = dist(p, t), rg = j.range + t.d.r;
    if (d > rg) { stepTo(p, t.x, t.y, p.spd, dt); p.moving = true; } else { p.face = t.x >= p.x ? 1 : -1; if (p.atkCd <= 0) { basicAttack(t); } }
    if (p.auto && d <= rg + 2) autoCast(t);
  } else {
    p.target = null;
    if (p.moveTo) { p.moving = true; if (stepTo(p, p.moveTo.x, p.moveTo.y, p.spd, dt)) p.moveTo = null; }
    else if (p.auto && !p.autoPause && M.d.mons.length) { const t = nearest(260); if (t) p.target = t; else if (p.roam !== false) { const f = nearest(5000); if (f) { p.moving = true; p.face = f.x >= p.x ? 1 : -1; stepTo(p, f.x, f.y, p.spd, dt); } } }
  }
  if (p.autoPot && p.hp < p.maxHp * (p.potPct || 40) / 100) usePotion(); if (p.auto) autoHeal();
  p.x = clamp(p.x, 8, MW - 8); p.y = clamp(p.y, 14, MH - 4);
  // npc / portal
  if (M.d.town) for (const n of M.npcs) if (p.goNpc === n.id && dist(p, { x: n.x, y: n.y + 12 }) < 26) { p.goNpc = null; p.moveTo = null; openNpc(n.id); }
  for (const pt of M.d.portals) if (dist(p, pt) < 14 && !p.portalCd) { p.portalCd = 1.5; enterMap(pt.to, pt.tx, pt.ty); return; }
  p.portalCd = Math.max(0, (p.portalCd || 0) - dt);
  // projectiles
  for (const q of projs.slice()) { const t = q.t; if (t.dead) { projs.splice(projs.indexOf(q), 1); continue; } if (q.delay > 0) { q.delay -= dt; continue; } const dx = t.x - q.x, dy = t.y - 6 - q.y, d = Math.hypot(dx, dy); q.a = Math.atan2(dy, dx);
    const spd = q.kind === 'bolt' || q.kind === 'holy' ? 1500 : q.kind === 'arrow' ? 300 : q.kind === 'falcon' ? 280 : q.kind === 'flask' ? 200 : 220; if (d < 6) { if (q.sk && q.sk.type === 'aoe') aoeAt(q.sk, q.sl, { x: t.x, y: t.y }); else dealDmg(t, q.sk, q.sl, q.basic); projs.splice(projs.indexOf(q), 1); } else { const s = Math.min(d, spd * dt); q.x += dx / d * s; q.y += dy / d * s; FX.projTick(q, dt); } }
  // monsters
  for (const m of M.mons.slice()) {
    if (m.dead) { if (!m.temp) { m.rt -= dt; if (m.rt <= 0) { m.dead = false; m.hp = m.max; m.x = m.hx; m.y = m.hy; m.agg = 0; m.phase2 = false; } } continue; }
    m.slow = Math.max(0, m.slow - dt); if (m.dot) { m.dot.t -= dt; m.dot.acc += dt; if (m.dot.acc >= .5) { m.dot.acc -= .5; dotHit(m); if (m.dead) continue; } if (m.dot.t <= 0) m.dot = null; } if (m.stun > 0) { m.stun -= dt; m.w += dt; m.cd -= dt; continue; } m.cd -= dt; m.flash = Math.max(0, m.flash - dt); m.agg = Math.max(0, m.agg - dt); m.w += dt;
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
  for (const b of M.bots) { b.w += dt; b.fr += dt; if (b.w > 0) { if (!b.mv) { b.tx = clamp(b.x + rnd(-80, 80), 120, MW - 120); b.ty = clamp(b.y + rnd(-60, 60), 100, MH - 100); b.mv = true; } if (stepTo(b, b.tx, b.ty, 22, dt)) { b.mv = false; b.w = -rnd(1, 4); } } }
  M.botT -= dt; if (M.botT < 0) { M.botT = rnd(10, 22); const b = pick(M.bots); if (b) chat(b.name, pick(BOT_SAY), Math.random() < .7 ? 'w' : 'n'); }
  // floaters / parts
  for (const f of floaters) f.t += dt; floaters = floaters.filter(f => f.t < 1);
  for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 60 * dt; } parts = parts.filter(q => q.t < q.life);
}
function bossAI(b, dt, sp, d) {
  if (!b.phase2 && b.hp < b.max * .5) { b.phase2 = true; log(b.d.n + ': "ลุกขึ้นมา ทหารของข้า!"', 'bad'); for (let i = 0; i < 3; i++) { const s = spawn(MAPS[M.id].mons.find(q => !MON[q[0]].boss)[0]); s.temp = true; s.x = b.x + rnd(-30, 30); s.y = b.y + rnd(-20, 20); s.agg = 10; } }
  if (b.st === 'chase') { b.ct -= dt;
    if (b.agg > 0) { if (d > b.d.r + 10) stepTo(b, p.x, p.y, sp, dt); else if (b.cd <= 0) { b.cd = 1.8; monHit(b); } }
    if (b.ct <= 0 && b.agg > 0) { b.ct = rnd(3, 5); b.st = 'cast'; b.cast = 1.2;
      if (Math.random() < .5) { const n = b.phase2 ? 3 : 1; for (let i = 0; i < n; i++) M.tele.push({ k: 'c', x: clamp(p.x + (i ? rnd(-50, 50) : 0), 10, MW - 10), y: clamp(p.y + (i ? rnd(-40, 40) : 0), 10, MH - 10), r: 36, t: 0, dur: 1.2, dmg: Math.round(b.d.atk * 1.7) }); }
      else { const a = Math.atan2(p.y - b.y, p.x - b.x); M.tele.push({ k: 'l', x: b.x, y: b.y, x2: b.x + Math.cos(a) * 140, y2: b.y + Math.sin(a) * 140, w: 12, t: 0, dur: 1.2, dmg: Math.round(b.d.atk * 1.45), boss: b }); } } }
  else { b.cast -= dt; if (b.cast <= 0) b.st = 'chase'; }
}

/* ================= RENDER ================= */
const kFor = i => Math.max(1, Math.round(ZS[i] * STG * DPR));
function setScale(k) { K = k; LW = Math.ceil(cv.width / K); LH = Math.ceil(cv.height / K); if (lo.width !== LW) lo.width = LW; if (lo.height !== LH) lo.height = LH; }
function applyZoom(snap) { Z = ZS[zi]; Kt = kFor(zi); if (snap) setScale(Kt); $('#czp').textContent = Math.round(Z / 3 * 100) + '%'; }
function zoomStep(d) { let n = zi; do { n += d; } while (n >= 0 && n < ZS.length && kFor(n) === Kt); if (n < 0 || n >= ZS.length) return; zi = n; applyZoom(); try { localStorage.setItem('ef_zoom2', ZS[zi]); } catch (e) {} }
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2); const w = innerWidth, h = innerHeight;
  const big = w >= 1100 && h >= 620, touch = matchMedia('(pointer:coarse)').matches, bw = big ? 1280 : 960, bh = bw * 9 / 16;
  STG = touch ? Math.min(w / bw, h / bh) : Math.max(.62, Math.min(1, w / 1500, h / 840)); DW = Math.round(w / STG); DH = Math.round(h / STG);
  ST.style.width = DW + 'px'; ST.style.height = DH + 'px'; ST.style.transform = `translate(-50%,-50%) scale(${STG})`; ST.classList.toggle('sm', touch ? bw === 960 : DW < 1100);
  cv.width = Math.round(DW * STG * DPR); cv.height = Math.round(DH * STG * DPR);
  if (zoomSaved !== null && ZS.indexOf(+zoomSaved) >= 0) { zi = ZS.indexOf(+zoomSaved); zoomSaved = null; } else if (!resize.done) zi = bw === 1280 ? 5 : 3; resize.done = true;
  applyZoom(true); $('#rot').classList.toggle('hidden', !(h > w * 1.05));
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
  if (K !== Kt) { const now = performance.now(), dz = Math.min(.05, (now - (zLast || now)) / 1000); zLast = now; const nk = K + (Kt - K) * Math.min(1, dz * 11); setScale(Math.abs(Kt - nk) < .02 ? Kt : nk); } else zLast = 0;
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
  if (M.d.town) for (const n of M.npcs) { const hx = n.x - 18, hy = n.y - 40; g.fillStyle = '#c9a66b'; g.fillRect(hx, hy + 14, 36, 22); g.fillStyle = '#8b3a3a'; for (let i = 0; i < 12; i++) g.fillRect(hx - 3 + i, hy + 14 - i, 42 - i * 2, 1 + 0); g.fillStyle = '#a54a4a'; g.fillRect(hx - 2, hy + 2, 40, 12); g.fillStyle = '#6b3a1f'; g.fillRect(hx + 14, hy + 24, 8, 12); g.fillStyle = '#ffe9a8'; g.fillRect(hx + 4, hy + 20, 6, 6); g.fillRect(hx + 26, hy + 20, 6, 6); g.fillStyle = OUT; g.fillRect(hx - 3, hy + 36, 42, 1); }
  // y-sorted drawables
  FX.drawGround(g); const dr = [];
  for (const d of M.decor) if (d.x > camX - 20 && d.x < camX + LW + 20 && d.y > camY - 10 && d.y < camY + LH + 30) dr.push({ y: d.y, f: () => drawSpr(SPR[d.k], d.x, d.y) });
  if (M.d.town) for (const n of M.npcs) dr.push({ y: n.y + 12, f: () => drawHuman(n.x, n.y + 12, 1, n.look, false, 0, null) });
  for (const b of M.bots) dr.push({ y: b.y, f: () => drawHuman(b.x, b.y, b.face, b.look, b.mv, 0, null) });
  for (const m of M.mons) if (!m.dead) dr.push({ y: m.y, f: () => { const bob = Math.sin(m.w * (m.d.arch === 'jelly' ? 6 : 4)) * (m.d.arch === 'jelly' ? 1.5 : .6); const s = SPR[m.t]; const sc = m.d.boss ? 2 : 1; g.save(); g.translate(Math.round(m.x), Math.round(m.y)); g.drawImage(SPR.shadow, -7 * sc, -3 * sc, 14 * sc, 6 * sc); if (m.face < 0 || (m.agg > 0 && p.x < m.x)) g.scale(-1, 1); g.drawImage(s, -s.width * sc / 2, -s.height * sc + 2 - Math.round(bob), s.width * sc, s.height * sc); if (m.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6; g.drawImage(tinted(m.t), -s.width * sc / 2, -s.height * sc + 2 - Math.round(bob), s.width * sc, s.height * sc); } g.restore();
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
  for (const n of M.npcs) if (M.d.town) lab(n.label, ...S(n.x, n.y + 22), '#1f6b45ee', '#fff', 11);
  for (const pt of M.d.portals) txt('» ' + pt.label, ...S(pt.x, pt.y - 16), '#d6bcfa', 11, true);
  for (const m of M.mons) if (!m.dead && (p.target === m || m.d.boss)) txt(`${m.d.n} Lv${m.d.lv} ${EL[m.d.el]}/${SIZEN[m.d.size]}`, ...S(m.x, m.y - (m.d.boss ? 50 : 24)), m.d.boss ? '#ff8a80' : '#fff', m.d.boss ? 13 : 10, true);
  for (const f of floaters) txt(f.txt, ...S(f.x, f.y - f.t * 18), f.col, f.big ? 16 : 12, true);
}

/* ================= HUD ================= */
const ELI = new Proxy({}, { get: (_, e) => ICO.el(e) });
const skIcon = id => ICO.h2(ICO.skill(SK[id]));
const mg = $('#mmc').getContext('2d'), pgx = $('#portrait').getContext('2d'); let lastBuff = '', lastTr = '', mmZoom = 1;
function drawMini() {
  const W = 184, H = 118; mg.imageSmoothingEnabled = false; mg.fillStyle = '#0a0f1c'; mg.fillRect(0, 0, W, H);
  const sc = Math.min(W / MW, H / MH) * mmZoom, fw = MW * sc, fh = MH * sc;
  const ox = fw <= W ? (W - fw) / 2 : clamp(W / 2 - p.x * sc, W - fw, 0), oy = fh <= H ? (H - fh) / 2 : clamp(H / 2 - p.y * sc, H - fh, 0), X = x => ox + x * sc, Y = y => oy + y * sc;
  mg.drawImage(M.ground, ox, oy, fw, fh); mg.fillStyle = 'rgba(0,0,0,.25)'; mg.fillRect(0, 0, W, H);
  mg.fillStyle = '#c79bff'; for (const pt of M.d.portals) { mg.fillRect(X(pt.x) - 3, Y(pt.y) - 3, 6, 6); }
  if (M.d.town) { mg.fillStyle = '#ffe066'; for (const n of M.npcs) mg.fillRect(X(n.x) - 2, Y(n.y) - 2, 4, 4); }
  mg.fillStyle = '#6fb8ff'; for (const b of M.bots) mg.fillRect(X(b.x) - 1, Y(b.y) - 1, 3, 3);
  for (const m of M.mons) { if (m.dead) continue; mg.fillStyle = m.d.boss ? '#ff9f1c' : '#ff5a5a'; const z = m.d.boss ? 6 : 3; mg.fillRect(X(m.x) - z / 2, Y(m.y) - z / 2, z, z); }
  mg.strokeStyle = 'rgba(255,255,255,.45)'; mg.strokeRect(X(camX), Y(camY), LW * sc, LH * sc);
  mg.fillStyle = Math.floor(T * 3) % 2 ? '#fff' : '#ff3b3b'; mg.fillRect(X(p.x) - 2, Y(p.y) - 2, 5, 5);
}
function hud() {
  const j = JOBS[p.job], cap = JCAP;
  $('#who').textContent = p.name; $('#job').textContent = j.n; $('#blv').textContent = `Base Lv. ${p.lv}`; $('#jlv').textContent = `Job Lv. ${p.jlv}`;
  $('#b-hp').style.width = p.hp / p.maxHp * 100 + '%'; $('#t-hp').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
  $('#b-mp').style.width = p.mp / p.maxMp * 100 + '%'; $('#t-mp').textContent = `${Math.floor(p.mp)}/${p.maxMp}`;
  $('#vialHP i').style.height = p.hp / p.maxHp * 100 + '%'; $('#vialSP i').style.height = p.mp / p.maxMp * 100 + '%';
  $('#hotbar').style.setProperty('--xp', (p.lv >= MAXLV ? 100 : p.exp / need(p.lv) * 100) + '%');
  const bx = p.lv >= MAXLV ? 100 : p.exp / need(p.lv) * 100, jx = p.jlv >= cap ? 100 : p.jexp / jneed(p.jlv) * 100;
  $('#b-xp').style.width = bx + '%'; $('#t-xp').textContent = p.lv >= MAXLV ? 'MAX' : bx.toFixed(1) + '%'; $('#b-jx').style.width = jx + '%'; $('#t-jx').textContent = p.jlv >= cap ? 'MAX' : jx.toFixed(1) + '%';
  $('#money').innerHTML = IC(`{{coin}} ${p.zeny.toLocaleString()} &nbsp;{{potion}} ${nPot()}`);
  const sb = $('#statbtn'); sb.textContent = p.pts > 0 ? `แต้มสถานะ ${p.pts}` : 'สเตตัส'; sb.classList.toggle('has', p.pts > 0);
  const ab = $('#autobtn'); ab.classList.toggle('on', p.auto); ab.innerHTML = `AUTO<br>${p.auto ? 'เปิด' : 'ปิด'}`;
  $('#menugrid [data-a=stats]').classList.toggle('badge', p.pts > 0); $('#menugrid [data-a=skills]').classList.toggle('badge', p.skp > 0 && jobSk().some(skReady));
  $('#menugrid [data-a=quests]').classList.toggle('badge', QUESTS.some(q => (p.q.prog[q.id] || 0) >= q.need && !p.q.claimed[q.id]));
  pgx.imageSmoothingEnabled = false; pgx.clearRect(0, 0, 52, 52); pgx.drawImage(SPR[p.job], 3, 6, 20, 20, 0, 0, 52, 52);
  $('#pty-n').innerHTML = IC(`{{crown}} ${p.name} Lv.${p.lv}`); $('#p-hp').style.width = p.hp / p.maxHp * 100 + '%'; $('#p-mp').style.width = p.mp / p.maxMp * 100 + '%';
  $('#online').textContent = `● ${M.bots.length + 1} ผู้เล่นในแมพ (จำลอง)`;
  const tg = p.target && !p.target.dead ? p.target : null; $('#target').classList.toggle('hidden', !tg);
  if (tg) { $('#tg-n').innerHTML = `${ELI[tg.d.el]} ${tg.d.n} <small>Lv.${tg.d.lv} · ${SIZEN[tg.d.size]}</small>`; $('#tg-b').style.width = tg.hp / tg.max * 100 + '%'; $('#tg-t').textContent = `${Math.max(0, Math.ceil(tg.hp))}/${tg.max}`; }
  const bf = Object.entries(p.buffs).filter(([id, b]) => b.t > 0).map(([id, b]) => `<div class="buff" title="${SK[id].n}">${skIcon(id)}<b>${Math.ceil(b.t)}</b></div>`).join('') + (p.shieldHp > 0 ? `<div class="buff" title="โล่">{{shield}}<b>${Math.ceil(p.shieldHp)}</b></div>` : ''); if (bf !== lastBuff) { $('#buffs').innerHTML = IC(bf); lastBuff = bf; }
  const dn = QUESTS.filter(q => p.q.claimed[q.id]).length, open = QUESTS.filter(q => !p.q.claimed[q.id]).slice(0, 2);
  const tr = `${dn}/${QUESTS.length} ▸|` + open.map(q => { const pr = p.q.prog[q.id] || 0; return `<div class="${pr >= q.need ? 'done' : ''}"><span>${pr >= q.need ? '{{exclaim}} ' : ''}${q.t}</span><span>${pr}/${q.need}</span></div>`; }).join(''); if (tr !== lastTr) { $('#tr-t').textContent = tr.split('|')[0]; $('#tr-b').innerHTML = IC(tr.split('|')[1]); lastTr = tr; }
  $('#mmn').textContent = M.d.n; $('#mmco').textContent = `${p.x / 16 | 0}, ${p.y / 16 | 0}`; drawMini();
  document.querySelectorAll('.sk').forEach(e => { const id = p.hb[+e.dataset.r][+e.dataset.i]; if (!id) return; const cd = e.querySelector('.cd');
    if (id === 'pot') { cd.style.height = (p.potCd > 0 ? p.potCd / 2 * 100 : 0) + '%'; e.querySelector('small').textContent = 'ยา×' + nPot(); return; } if (id === 'atk') return;
    const sk = SK[id]; e.classList.toggle('lock', p.mp < skMp(id, sLv(id))); cd.style.height = ((p.cd[id] || 0) > 0 ? p.cd[id] / sk.cd * 100 : 0) + '%'; });
}
const HBN = 9, HBR = 2;
const slotIcon = id => id === 'pot' ? ICO.h('potion', '#ff4a4a') : id === 'atk' ? ICO.h('sword') : skIcon(id);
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
  $('#skills').innerHTML = h; const hc = $('#hbclone'); if (hc) hc.innerHTML = h;
}
function atkNearest() { const t = p.target && !p.target.dead ? p.target : nearest(300); if (t) { p.target = t; p.moveTo = null; p.autoPause = 0; } }
function hbUse(r, i) { const id = p.hb[r][i]; if (id === 'pot') usePotion(); else if (id === 'atk') atkNearest(); else if (id) useSkill(id); }
function closePicker() { const d = $('#picker'); if (d) d.remove(); }
function openPicker(r, i, el) {
  closePicker(); const d = document.createElement('div'); d.id = 'picker'; ST.appendChild(d); let h = `<b>ช่อง ${r ? 'F' : ''}${i + 1}</b>`;
  [...barSkills(), 'pot', 'atk'].forEach(id => { h += `<div data-pick="${id}">${slotIcon(id)} ${slotName(id)}</div>`; }); h += '<div data-pick="">{{x}} ล้างช่อง</div>'; d.innerHTML = IC(h);
  const q = el.getBoundingClientRect(), sr = ST.getBoundingClientRect(); d.style.left = clamp((q.left - sr.left) / STG, 4, DW - 170) + 'px'; d.style.bottom = ((sr.bottom - q.top) / STG + 6) + 'px';
  d.onclick = e => { const o = e.target.closest('[data-pick]'); if (!o) return; p.hb[r][i] = o.dataset.pick || null; closePicker(); buildSkillBar(); };
}

/* ================= PANELS ================= */
let cur = null, tab = '', skSel = null;
function openPanel(name, t) { cur = name; if (t) tab = t; renderPanel(); $('#panel').classList.remove('hidden'); }
function closePanel() { cur = null; $('#panel').classList.add('hidden'); }
function openNpc(id) { ({ shop: () => openPanel('shop', 'potion'), smith: () => openPanel('smith'), job: () => openPanel('job'), quest: () => openPanel('quests'),
  warp: () => openPanel('warp'), heal: () => { p.hp = p.maxHp; p.mp = p.maxMp; log('หมอรักษาคุณจนเต็ม {{heart}}', 'sys'); floater(p.x, p.y - 20, 'HEAL', '#68d391'); beep(660, .2, 'triangle'); } })[id](); }
function useItem(it) { const d = DB[it.id], u = d.use; if (!u) return false; const K = u.k;
  if (K === 'hp' || K === 'both') { if (p.hp >= p.maxHp) return false; const h = Math.round(u.v * (1 + p.potP / 100)); p.hp = Math.min(p.maxHp, p.hp + h); if (K === 'both') p.mp = Math.min(p.maxMp, p.mp + Math.round(h * .6)); floater(p.x, p.y - 22, '+' + h, '#68d391'); }
  else if (K === 'mp') { if (p.mp >= p.maxMp) return false; p.mp = Math.min(p.maxMp, p.mp + u.v); floater(p.x, p.y - 22, '+' + u.v + ' SP', '#63b3ff'); }
  else if (K === 'full') { p.hp = p.maxHp; p.mp = p.maxMp; } else if (K === 'cure') { p.hurtT = 0; }
  else if (K === 'buff') { p.cb[it.id] = { t: u.dur }; recalc(); log(`ใช้ ${d.n}`, 'sys'); }
  else if (K === 'town') { goHub(); } else if (K === 'bag') { p.bagMax += u.v; }
  else if (K === 'gearbox') { const g_ = ITM.rollGear(p.lv, p.job, u.rar); if (!g_ || p.items.length >= p.bagMax) return false; addItem(g_); log(`เปิดกล่อง ได้ ${itHtml(g_)}`, 'sys'); }
  else if (K === 'runebox') { const rid = ITM.runeOf(Object.keys(ITM.RUNE)[Math.floor(Math.random() * 16)], Math.min(6, u.rank + (Math.random() < .3 ? 1 : 0))); giveId(rid, 1); log(`เปิดกล่อง ได้ ${DB[rid].n}`, 'sys'); }
  else if (K === 'resetstat') { p.st = { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 }; p.pts = p.ptsAll; if (p.autoStat) autoStats(); recalc(); }
  else if (K === 'resetskill') { p.skl = {}; p.buffs = {}; p.shieldHp = 0; p.skp = p.skpAll; recalc(); if (p.autoSkill) autoLearn(); buildSkillBar(); }
  else return false; takeItem(it); beep(600, .1, 'triangle'); return true; }
function doRefine(i) { if (!i || i.enh >= 20) return; const c = ITM.refCost(i), st = p.items.find(x => x.id === STONE[ITM.refStone(i)]); if (!st || p.zeny < c) return;
  p.zeny -= c; takeItem(st); questEv('enh'); const pr = p.prot ? p.items.find(x => x.id === PROT) : null;
  if (Math.random() * 100 < ITM.refRate(i)) { i.enh++; i.pity = 0; log(`ตีบวกสำเร็จ! ${itHtml(i)}`, 'sys'); beep(900, .3, 'triangle', .08); if (i.enh >= 10) floater(p.x, p.y - 30, itName(i), '#ffd24a', true); }
  else { i.pity++; beep(120, .3, 'sawtooth', .08);
    if (i.enh >= 7 && pr) { takeItem(pr); log(`ตีบวกล้มเหลว แต่ผงกันแตกปกป้อง ${itHtml(i)} ไว้`, 'bad'); }
    else if (i.enh >= 10 && Math.random() * 100 < ITM.breakP(i.enh)) { const nm = itName(i); removeItem(i); smSel = 0; log(`${nm} แตกสลาย!`, 'bad'); floater(p.x, p.y - 30, 'แตกสลาย!', '#ff4f6d', true); }
    else if (i.enh >= 7) { i.enh--; log(`ตีบวกล้มเหลว ลดเหลือ +${i.enh} ${itHtml(i)}`, 'bad'); } else log(`ตีบวกล้มเหลว (ไม่เสียระดับ) ${itHtml(i)}`, 'bad'); }
  recalc(); }
const STAT_L = { atkP: 'ATK', matkP: 'MATK' };
function itDesc(i) { const d = DB[i.id], e = EQ.includes(d.slot) ? ITM.eff(i) : null, R = RAR[d.r]; let s = `<div class="idet"><b style="color:${R.c}">${itName(i)}</b> <span class="dim">#${i.id} · ${R.n} · ${ITM.CAT[d.cat]}${d.set ? ' · ' + ITM.SETS[d.set].n : ''}</span>`;
  if (d.lv > 1 || d.cls) s += `<div class="${canEq(d) || !EQ.includes(d.slot) ? 'dim' : 'bad'}">${d.lv > 1 ? 'ต้อง Lv ' + d.lv : ''}${d.cls ? ' · ' + d.cls.map(c => JOBS[c].n).join('/') : ''}</div>`;
  if (e) { const L = []; if (e.atk) L.push(`พลังอาวุธ <b>${Math.round(e.atk)}</b>`); if (e.def) L.push(`DEF ${e.def.toFixed(1)}`); if (e.mdef) L.push(`MDEF ${e.mdef.toFixed(1)}`); if (e.hp) L.push(`HP +${Math.round(e.hp)}`); if (e.mp) L.push(`SP +${Math.round(e.mp)}`); if (e.flee) L.push(`FLEE +${e.flee}`); s += `<div>${L.join(' · ')}</div>`;
    if (d.imp) s += `<div class="good">${Object.entries(d.imp).map(([k, v]) => ITM.fmtAff(k, v)).join(' · ')}</div>`; if (i.aff && i.aff.length) s += `<div style="color:#8fd0ff">${i.aff.map(a => ITM.fmtAff(a.k, a.v)).join('<br>')}</div>`;
    if (i.sock && i.sock.length) s += `<div>ช่องรูน: ${i.sock.map(r => r ? `<span style="color:${RAR[DB[r].r].c}">[${DB[r].n}]</span>` : '[ว่าง]').join(' ')}</div>`; if (d.set) { const S = ITM.SETS[d.set]; s += `<div class="dim">เซ็ต ${S.n}: ${S.pcs.map(id => { const have = Object.values(p.eq).some(u => itemOf(u) && itemOf(u).id === id); return `<span class="${have ? 'good' : 'dim'}">${DB[id].n.split(' ').pop()}</span>`; }).join(' / ')}<br>2 ชิ้น: ${Object.entries(S.b[2]).map(([k, v]) => ITM.fmtAff(k in ITM.AFF ? k : 'atkP', v)).join(', ')} · 6 ชิ้น: ${Object.entries(S.b[6]).map(([k, v]) => ITM.fmtAff(k in ITM.AFF ? k : 'atkP', v)).join(', ')}</div>`; } }
  else if (d.rune) s += `<div class="good">${Object.entries(d.mod).map(([k, v]) => ITM.fmtAff(k, v)).join(' · ')} <span class="dim">(ใส่ช่องรูนที่ช่างตีเหล็ก)</span></div>`;
  else if (d.use) { const u = d.use; s += `<div class="good">${u.k === 'hp' ? 'ฟื้น HP ' + u.v : u.k === 'mp' ? 'ฟื้น SP ' + u.v : u.k === 'both' ? 'ฟื้น HP ' + u.v + ' / SP ' + Math.round(u.v * .6) : u.k === 'buff' ? Object.entries(u.mods).map(([k, v]) => ITM.fmtAff(k, v)).join(' ') + ' · ' + Math.round(u.dur / 60) + ' นาที' : u.k === 'full' ? 'ฟื้นเต็ม HP/SP' : u.k === 'cure' ? 'ล้างสถานะ' : u.k === 'town' ? 'วาร์ปกลับเมือง' : u.k === 'protect' ? 'กันพัง/ลดระดับตอนตีบวก (ใช้ที่ช่างตีเหล็ก)' : u.k === 'gearbox' ? 'สุ่มอุปกรณ์ ' + RAR[u.rar].n + '+' : u.k === 'runebox' ? 'สุ่มรูน ขั้น ' + u.rank + '+' : u.k === 'bag' ? 'ขยายกระเป๋า +' + u.v : u.k === 'socket' ? 'เจาะช่องรูนเพิ่ม (ช่างตีเหล็ก)' : u.k === 'reroll' ? 'สุ่มออปชั่นใหม่ (ช่างตีเหล็ก)' : u.k === 'resetstat' ? 'รีเซ็ตสเตตัส' : u.k === 'resetskill' ? 'รีเซ็ตสกิล' : ''}</div>`; }
  else if (d.grade) s += `<div class="dim">ใช้ตีบวก ระดับ +${(d.grade - 1) * 4}→+${d.grade * 4}</div>`;
  s += `<div class="dim">ราคาขาย {{coin}}${sellPrice(i)}</div></div>`; return s; }
const sellPrice = i => Math.max(1, Math.round((DB[i.id].price || 10) * .3 * (1 + (i.enh || 0) * .4))) * (i.qty || 1);
const BAGT = [['eq', 'อุปกรณ์'], ['use', 'ยา/ไอเทมใช้'], ['mat', 'วัตถุดิบ'], ['rune', 'รูน/หิน'], ['all', 'ทั้งหมด']];
const bagFilter = t => i => { const c = DB[i.id].cat; return t === 'all' || (t === 'eq' ? EQ.includes(DB[i.id].slot) : t === 'use' ? ['potion', 'food', 'scroll', 'box'].includes(c) : t === 'mat' ? c === 'mat' : c === 'rune' || c === 'stone'); };
function loginRewards() {
  const Z = v => ({ ic: ICO.h('coin', null, ''), n: v >= 1000 ? v / 1000 + 'k' : v, t: v + ' Zeny', r: 4, go: () => { p.zeny += v; } });
  const I = (id, n, r) => id ? ({ ic: ICO.h2(ICO.item(DB[id])), n: n, t: DB[id].n + ' ×' + n, r: r || DB[id].r, go: () => giveId(id, n) }) : Z(500);
  const G = r => ({ ic: ICO.h('gift', null, ''), n: '1', t: 'กล่องอุปกรณ์ ' + RAR[r].n, r, go: () => { const g_ = ITM.rollGear(Math.max(1, p.lv), p.job, r); if (g_) addItem(g_); } });
  const P = (k, n) => I(POTS[Math.min(k, POTS.length - 1)], n);
  return [P(0, 10), I(STONE[1], 3), Z(3000), P(1, 10), I(STONE[1], 5), Z(5000), P(1, 20), I(STONE[2], 3), Z(8000), P(2, 10), I(STONE[2], 5), G(2),
    P(2, 20), I(STONE[3], 3), Z(12000), P(3, 10), I(STONE[3], 5), Z(20000), P(3, 20), I(STONE[4], 2), Z(30000), P(4, 10), I(STONE[4], 4), G(3)];
}
let invSel = 0, smSel = 0, invPage = 0, invSort = true, shPage = 0;
function renderPanel() {
  const T_ = $('#panel-t'), B = $('#panel-b'); let h = '';
  const tabs = arr => `<div class="tabs">${arr.map(([k, n]) => `<button data-a="tab" data-v="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (cur === 'stats') { T_.innerHTML = '{{stats}} สเตตัส'; const S = p.S;
    h += `<div class="row"><div>Stat Point คงเหลือ: <b class="gold">${p.pts}</b><small>ต้นทุน/แต้ม = floor((ค่า−1)/10)+2 · แจกอัตโนมัติเปิดอยู่ถ้าตั้งค่าไว้</small></div><button data-a="autostat">แจกอัตโนมัติ</button></div>`;
    STN.forEach(s => { const v = p.st[s], c = statCost(v), bonus = S[s] - v; h += `<div class="row"><div><b>${s.toUpperCase()}</b> ${v}${bonus ? `<span class="good"> +${bonus}</span>` : ''}<small>${STD[s]}</small></div><button data-a="stat" data-v="${s}" ${p.pts < c || v >= 99 ? 'disabled' : ''}>+1 (${c})</button></div>`; });
    h += `<h4>ค่าที่คำนวณได้</h4><div class="grid" style="grid-template-columns:repeat(2,1fr)"><div>ATK ${p.atk.toFixed(0)} (stat ${p.statAtk} + อาวุธ ${p.wAtk.toFixed(0)})</div><div>MATK ${p.matkMin.toFixed(0)}–${p.matkMax.toFixed(0)}</div><div>HIT ${p.hit}</div><div>FLEE ${p.flee}</div><div>CRIT ${p.crit.toFixed(1)}%</div><div>ความเร็ว ${(1 / p.aspd).toFixed(2)}/วิ</div><div>DEF ${p.hard.toFixed(0)}% + ${p.soft.toFixed(0)}</div><div>MDEF ${p.mdefv}</div></div>
    <p class="note">โอกาสโดน = 80 + HIT − FLEE ศัตรู (5–95%) · คริติคอลไม่สนใจ FLEE/DEF และแรง ×1.4 (ฐานสูตรจากข้อมูล RO ที่ตรวจสอบได้ บางค่าปรับสมดุลเอง)</p>`; }
  else if (cur === 'skills') { T_.innerHTML = '{{spark}} สกิล'; const j = JOBS[p.job], pi = p.build || 0, rc = p.lv * 200;
    const all = j.sk.filter(id => SK[id].path === pi), sel = skSel && all.includes(skSel) ? skSel : (all.find(id => sLv(id)) || all[0]);
    const TY = { passive: 'พาสซีฟ', mod: 'ปรับแต่งสกิล', buff: 'บัฟ', heal: 'ฮีล', single: 'โจมตีเดี่ยว', aoe: 'โจมตีวง' };
    h += `<div class="skwin"><div class="sktree" id="sktree"><div class="sktop"><span>{{spark}} Skill Point <b class="gold">${p.skp}</b> · ${j.n} Job Lv ${p.jlv}/${JCAP}</span><span class="skbtns"><button data-a="skreset" ${p.zeny < rc ? 'disabled' : ''}>รีเซ็ต {{coin}}${rc}</button><button data-a="autolearn">ออโต้อัพสกิล</button></span></div><svg class="skarr" id="skarr"></svg>`;
    for (let t = 1; t <= 4; t++) { const nodes = all.filter(id => SK[id].t === t).sort((a, b) => skRank(a) - skRank(b) || SK[a].ord - SK[b].ord); if (!nodes.length) continue;
      h += `<div class="skrow"><div class="skt">ขั้น ${t} · Lv ${[1, 8, 15, 25][t - 1]}+</div><div class="skrowi">` + nodes.map(id => { const s = SK[id], l = sLv(id), st = l >= s.max ? 'max' : skReady(id) && p.skp > 0 ? 'ready' : l ? 'has' : skReady(id) ? 'open' : 'lock', pre = [...Object.keys(s.need || {}), ...(s.of ? [s.of] : [])].filter(k => all.includes(k));
        return `<div class="sknw"><div class="sknode ${st} ${isAct(id) ? 'act' : ''} ${sel === id ? 'sel' : ''}" data-a="sknode" data-v="${id}" data-pre="${pre.join(',')}" ${isAct(id) && l ? `draggable="true" data-drag="${id}"` : ''}><span class="ic">${skIcon(id)}</span></div><div class="sklv">Lv ${l}/${s.max}</div><button class="skplus" data-a="skup" data-v="${id}" ${p.skp > 0 && skReady(id) ? '' : 'disabled'}>+</button></div>`; }).join('') + '</div></div>'; }
    const s = SK[sel], l = sLv(sel), req = s.need ? Object.entries(s.need).map(([k, v]) => `${SK[k].n} Lv${v}`).join(', ') : '';
    h += `</div><div class="skside"><div class="skbox skname">${skIcon(sel)}<div><b>${s.n}</b><small>${TY[s.type]} · Lv ${l}/${s.max}${isAct(sel) ? ' · ใช้ SP ' + skMp(sel, Math.max(1, l)) : ''}</small></div></div><div class="skbox skdesc"><h4>ความสามารถ / รายละเอียด</h4><div>${skDesc(sel, Math.max(1, l))}</div>${l && l < s.max ? `<div class="dim">เลเวลถัดไป: ${skDesc(sel, l + 1)}</div>` : ''}<div class="dim">ต้อง Base Lv ${s.lv}${req ? ' · ต้องมี ' + req : ''}</div></div><div class="skbox"><h4>Hotbar (ลากสกิลมาวาง)</h4><div id="hbclone" class="hbclone"></div></div></div></div>`; }
  else if (cur === 'bag') { T_.innerHTML = 'CHARACTER · INVENTORY'; const BT = [['all', 'ทั้งหมด'], ['eq', 'อุปกรณ์'], ['use', 'ใช้'], ['mat', 'วัตถุดิบ'], ['rune', 'รูน/หิน']]; const t = BT.some(x => x[0] === tab) ? tab : 'all'; tab = t; const eqT = p.eqT, eqd = Object.values(p.eq);
    const slot = (s) => { const it = p.eq[s] && itemOf(p.eq[s]); return `<div class="eqs2 s-${s} ${it ? 'has r' + DB[it.id].r : ''} ${it && invSel === it.uid ? 'sel' : ''}" ${it ? `data-a="isel" data-v="${it.uid}" title="${itName(it)}"` : ''}>${it ? ICO.h2(ICO.item(DB[it.id])) : `<small>${ITM.SLOTN[s]}</small>`}</div>`; };
    const sil = `<svg class="sil" viewBox="0 0 60 120"><g fill="#0b0a12" stroke="#4a4258" stroke-width="1"><circle cx="30" cy="16" r="10"/><path d="M14 32 Q30 26 46 32 L50 70 L42 72 L40 56 L40 112 L32 112 L30 78 L28 112 L20 112 L20 56 L18 72 L10 70 Z"/></g></svg>`;
    h += `<div class="bagwin"><div class="bw chr"><div class="bwh">CHARACTER</div><div class="bwlv">LV ${p.lv} · ${p.name}</div><div class="eqmap">${sil}${['head', 'cape', 'body', 'gloves', 'boots'].map(slot).join('')}${['off', 'weapon', 'ring', 'ring2', 'amulet'].map(slot).join('')}</div>`;
    const st = p.st, rows = [['HP', p.maxHp], ['SP', p.maxMp], ['ATK', p.atk.toFixed(0)], ['DEF', p.hard.toFixed(0) + '%+' + p.soft.toFixed(0)], ['CRIT', p.crit.toFixed(0) + '%'], ['HIT', p.hit | 0], ['FLEE', p.flee | 0], ['STR/AGI/VIT', `${st.str}/${st.agi}/${st.vit}`], ['INT/DEX/LUK', `${st.int}/${st.dex}/${st.luk}`], ['EXP / DROP', `+${(p.expB * 100).toFixed(0)}% / +${(p.dropB * 100).toFixed(0)}%`]];
    h += `<div class="bwh sm">ข้อมูลพื้นฐาน</div><div class="stl">${rows.map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>${eqT.sets.length ? `<div class="dim">เซ็ต: ${eqT.sets.join(', ')}</div>` : ''}</div>`;
    const L = p.items.filter(bagFilter(t)); if (invSort) L.sort((a, b) => DB[b.id].r - DB[a.id].r || DB[b.id].lv - DB[a.id].lv); const PG = 20, np = Math.max(1, Math.ceil(L.length / PG)); invPage = Math.min(invPage, np - 1);
    const cur_ = itemOf(invSel); if (cur_ && !p.items.includes(cur_)) invSel = 0; const si = invSel && itemOf(invSel);
    h += `<div class="bw det"><div class="bwh">รายละเอียด</div>`;
    if (si) { const d = DB[si.id], on = eqd.includes(si.uid); h += `<div class="itd">${itDesc(si)}</div><div class="skbtns wrap">`;
      if (EQ.includes(d.slot)) h += on ? `<button data-a="unequip" data-v="${si.uid}">ถอด</button>` : `<button data-a="equip" data-v="${si.uid}" ${canEq(d) ? '' : 'disabled'}>สวม</button>`;
      if (d.use && !['protect', 'socket', 'reroll'].includes(d.use.k)) h += `<button data-a="useit" data-v="${si.uid}">ใช้</button>${si.qty > 4 ? `<button data-a="useit" data-v="${si.uid}:10">ใช้ ×10</button>` : ''}`;
      if (!on && !d.noBag) h += `<button data-a="sellit" data-v="${si.uid}">ขาย {{coin}}${sellPrice(si)}</button>`; h += `</div>`; } else h += `<p class="dim">แตะไอเทมเพื่อดูรายละเอียด<br>✔ = สวมใส่อยู่</p>`;
    h += `</div><div class="bw inv"><div class="bwh">INVENTORY</div><div class="itabs">${BT.map(([k, n]) => `<button data-a="tab" data-v="${k}" class="${t === k ? 'on' : ''}">${n}</button>`).join('')}</div><div class="igrid">`;
    const pg = L.slice(invPage * PG, invPage * PG + PG); for (let k = 0; k < PG; k++) { const i = pg[k]; if (!i) { h += `<div class="islot e"></div>`; continue; } const d = DB[i.id]; h += `<div class="islot r${d.r} ${invSel === i.uid ? 'sel' : ''}" data-a="isel" data-v="${i.uid}" title="${itName(i)}">${ICO.h2(ICO.item(d))}${eqd.includes(i.uid) ? '<em class="ck">✔</em>' : ''}${i.qty > 1 ? `<b class="qn">${i.qty}</b>` : ''}${i.enh ? `<b class="en">+${i.enh}</b>` : ''}</div>`; }
    h += `</div><div class="ipg"><button data-a="ipg" data-v="-1" ${invPage <= 0 ? 'disabled' : ''}>«</button><span>${invPage + 1} / ${np}</span><button data-a="ipg" data-v="1" ${invPage >= np - 1 ? 'disabled' : ''}>»</button><small>${p.items.length}/${p.bagMax}</small></div><div class="ifoot"><button data-a="isort" class="${invSort ? 'on' : ''}" title="จัดเรียง">{{star}} เรียง</button><div class="gold2">{{coin}} ${p.zeny.toLocaleString()}</div></div></div></div>`; }
  else if (cur === 'cards') { T_.innerHTML = '{{card}} สมุดการ์ด'; const sc = slotCount();
    h += `<p class="dim">ช่องการ์ด ${p.slots.length}/${sc} (เพิ่มที่ Lv8/15/25) · ได้การ์ดซ้ำ 3 ใบ = {{star}}{{star}} (x1.5), 6 ใบ = {{star}}{{star}}{{star}} (x2)</p><div class="grid">`;
    for (const id in CARDS) { const c = p.cards[id] || 0, st = cardStar(id), eq = p.slots.includes(id);
      h += `<div class="card ${c ? 'own' : ''} ${eq ? 'eq' : ''}"><b>${c ? CARDS[id].n : '???'}</b> ${'{{star}}'.repeat(st)}<br><span class="dim">${c ? effTxt(CARDS[id].e, STARM[st]) : 'ยังไม่เคยได้'}</span><br>จำนวน ${c}<br>${c ? (eq ? `<button data-a="uncard" data-v="${id}">ถอด</button>` : `<button data-a="card" data-v="${id}" ${p.slots.length >= sc ? 'disabled' : ''}>ใส่</button>`) : ''}</div>`; }
    h += '</div>'; }
  else if (cur === 'quests') { T_.innerHTML = '{{scroll}} ภารกิจประจำวัน';
    h += '<div class="row"><div>ภารกิจรีเซ็ตทุกวัน · ล็อกอินติดต่อกันได้รางวัลเพิ่ม<small>streak ปัจจุบัน: ' + p.streak.n + ' วัน</small></div></div>';
    QUESTS.forEach(q => { const pr = p.q.prog[q.id] || 0, done = pr >= q.need, cl = p.q.claimed[q.id]; h += `<div class="row"><div>${q.t}<small>${pr}/${q.need} · รางวัล {{coin}}${q.rew.zeny}${q.rew.potions ? ' {{potion}}' + q.rew.potions : ''}</small></div><div>${cl ? '<span class="good">รับแล้ว</span>' : `<button data-a="claim" data-v="${q.id}" ${done ? '' : 'disabled'}>รับ</button>`}</div></div>`; }); }
  else if (cur === 'settings') { T_.innerHTML = '{{gear}} ตั้งค่า'; const st = ['gen', 'auto', 'data'].includes(tab) ? tab : 'gen'; tab = st;
    const sw = (a, on, t, sub) => `<div class="row"><div>${t}${sub ? `<small>${sub}</small>` : ''}</div><button data-a="${a}" class="${on ? 'on' : 'off'}">${on ? 'เปิด' : 'ปิด'}</button></div>`;
    h += tabs([['gen', '{{speaker}} ทั่วไป'], ['auto', '{{robot}} ออโต้'], ['data', '{{floppy}} ข้อมูล']]);
    if (st === 'gen') h += `<h4>เสียง</h4>${sw('tmute', !muted, 'เสียงเอฟเฟกต์')}<h4>หน้าจอ</h4><div class="row"><div>ซูมกล้อง<small>ล้อเมาส์ / จีบนิ้ว / ปุ่ม + − ที่มุมขวาบน</small></div><div><button data-a="zout">−</button> <button data-a="zin">+</button></div></div>`;
    else if (st === 'auto') { const pp = p.potPct || 40; h += `<h4>ต่อสู้อัตโนมัติ</h4>${sw('tauto', p.auto, 'ออโต้ต่อสู้', 'ตีมอนสเตอร์ ร่ายสกิล และฮีลเอง (ปุ่ม AUTO / Space)')}${sw('troam', p.roam !== false, 'เดินหามอนสเตอร์อัตโนมัติ', 'แมพกว้างมาก: ออโต้จะเดินไปหามอนสเตอร์ที่ใกล้ที่สุดเอง')}
    <h4>ยา</h4>${sw('tpot', p.autoPot, 'ใช้ยาอัตโนมัติ')}<div class="row"><div>ใช้ยาเมื่อ HP ต่ำกว่า</div><div>${[20, 40, 60, 80].map(v => `<button data-a="potpct" data-v="${v}" class="${pp === v ? 'on' : 'off'}">${v}%</button>`).join(' ')}</div></div>
    <h4>เลเวลอัพ</h4>${sw('tstat', p.autoStat, 'แจก Stat Point อัตโนมัติ', 'ตามแนวทางของอาชีพ')}${sw('tskill', p.autoSkill, 'แจก Skill Point อัตโนมัติ', 'เรียนสกิลตามลำดับของอาชีพ')}`; }
    else h += `<h4>เซฟ</h4><div class="row"><div>ลบเซฟและเริ่มใหม่<small>ลบข้อมูลทั้งหมดถาวร</small></div><button data-a="reset">ลบเซฟ</button></div><p class="note">ผู้เล่นอื่นที่เห็นเป็นบอตจำลอง ยังไม่ใช่เซิร์ฟเวอร์ออนไลน์จริง</p>`; }
  else if (cur === 'shop') { T_.innerHTML = 'SHOP'; const ST = [['potion', 'ยา', 'potion'], ['food', 'อาหาร', 'meat'], ['scroll', 'สกรอลล์', 'scroll'], ['weapon', 'อาวุธ', 'sword'], ['off', 'มือรอง', 'shield'], ['head', 'หมวก', 'hat'], ['body', 'เกราะ', 'armor'], ['gloves', 'มือ', 'glove'], ['boots', 'เท้า', 'boot'], ['sell', 'ขาย', 'coin']]; if (!ST.some(x => x[0] === tab)) tab = 'potion';
    h += `<div class="shwin"><div class="shtabs">${ST.map(([k, n, ic_]) => `<button data-a="tab" data-v="${k}" class="${tab === k ? 'on' : ''}"><i class="pi" data-ic="${ic_}">{{${ic_}}}</i><span>${n}</span></button>`).join('')}</div><div class="shmain"><div class="shtop"><span>{{coin}} ${p.zeny.toLocaleString()}</span><span>กระเป๋า ${p.items.length}/${p.bagMax}</span></div>`;
    if (tab === 'sell') { h += '<div class="shlist">'; const l = p.items.filter(i => !Object.values(p.eq).includes(i.uid) && !DB[i.id].noBag); const lowR = l.filter(i => EQ.includes(DB[i.id].slot) && DB[i.id].r <= 1);
      h += `<div class="row"><div>ขายอุปกรณ์ธรรมดา/ไม่ธรรมดาทั้งหมด<small>${lowR.length} ชิ้น · {{coin}}${lowR.reduce((a, i) => a + sellPrice(i), 0)}</small></div><button data-a="sellbulk" ${lowR.length ? '' : 'disabled'}>ขายทั้งหมด</button></div>`;
      h += l.length ? '' : '<p class="dim">ไม่มีของที่ขายได้</p>'; l.sort((a, b) => DB[b.id].r - DB[a.id].r).slice(0, 80).forEach(i => { h += `<div class="row"><div>${itHtml(i)}<small>${DB[i.id].lv > 1 ? 'Lv' + DB[i.id].lv : ''}</small></div><button data-a="sellit" data-v="${i.uid}">ขาย {{coin}}${sellPrice(i)}</button></div>`; }); h += '</div>'; }
    else { let L = ITM.ORDER.filter(id => { const d = DB[id]; if (tab === 'potion') return d.cat === 'potion' && d.lv <= p.lv + 6 && d.use.k !== 'full'; if (tab === 'food') return d.cat === 'food' && d.lv <= p.lv + 4 && d.r <= 3; if (tab === 'scroll') return (d.cat === 'scroll' && ['town', 'protect', 'buff', 'bag', 'socket', 'reroll'].includes(d.use.k) && d.price <= 70000) || (d.cat === 'stone' && d.grade <= 2 + Math.floor(p.lv / 15)); return d.slot === tab && !d.set && d.r <= 2 && d.lv <= p.lv + 4 && d.lv >= p.lv - 14 && (!d.cls || d.cls.includes(p.job)); }).slice(0, 60);
      const PGN = 8, np = Math.max(1, Math.ceil(L.length / PGN)); shPage = Math.min(shPage, np - 1);
      if (!L.length) h += '<p class="dim">ไม่มีสินค้าที่เหมาะกับเลเวลนี้</p>';
      h += '<div class="shgrid">' + L.slice(shPage * PGN, shPage * PGN + PGN).map(id => { const d = DB[id], pr = Math.round(d.price * (d.stack ? 1.4 : 2.2)), info = [d.lv > 1 ? 'Lv' + d.lv : '', d.atk ? 'ATK ' + d.atk : '', d.def ? 'DEF ' + d.def : '', d.hp ? 'HP ' + d.hp : '', d.use && d.use.v ? '+' + d.use.v : ''].filter(Boolean);
        return `<div class="shcard"><div class="shl"><span>${info[0] || ' '}</span><span>${info[1] || ''}</span></div><div class="shic r${d.r}">${ICO.h2(ICO.item(d))}</div><div class="shn" style="color:${RAR[d.r].c === '#ffffff' ? '#3a2a14' : ''}">${d.n}</div><div class="shs">${info.slice(1).join(' · ') || '#' + id}</div><div class="shb"><button data-a="buyi" data-v="${id}:1" ${p.zeny < pr ? 'disabled' : ''}>{{coin}} ${pr}</button>${d.stack ? `<button data-a="buyi" data-v="${id}:10" ${p.zeny < pr * 10 ? 'disabled' : ''}>×10</button>` : ''}</div></div>`; }).join('') + '</div>';
      h += `<div class="shpg"><button data-a="shpg" data-v="-1" ${shPage <= 0 ? 'disabled' : ''}>◀</button><span>PAGE ${shPage + 1}/${np}</span><button data-a="shpg" data-v="1" ${shPage >= np - 1 ? 'disabled' : ''}>▶</button></div>`; }
    h += `</div></div>`; }
  else if (cur === 'smith') { T_.innerHTML = 'ช่างตีเหล็ก'; const SM = [['ref', 'ตีบวก'], ['sock', 'ช่องรูน'], ['rune', 'รวมรูน'], ['opt', 'ออปชั่น']]; if (!SM.some(x => x[0] === tab)) tab = 'ref'; h += tabs(SM);
    const gear = p.items.filter(i => EQ.includes(DB[i.id].slot)).sort((a, b) => (Object.values(p.eq).includes(b.uid) ? 1 : 0) - (Object.values(p.eq).includes(a.uid) ? 1 : 0) || DB[b.id].r - DB[a.id].r);
    if (tab === 'rune') { const rs = p.items.filter(i => DB[i.id].cat === 'rune').sort((a, b) => DB[a.id].rune.localeCompare(DB[b.id].rune) || DB[a.id].rank - DB[b.id].rank);
      h += '<p class="dim">รวมรูนชนิดเดียวกัน 3 ดอก → ขั้นถัดไป 1 ดอก (ค่าบริการตามขั้น)</p>'; if (!rs.length) h += '<p class="dim">ยังไม่มีรูน — ได้จากมอนสเตอร์และกล่องรูน</p>';
      rs.forEach(i => { const d = DB[i.id], c = 500 * 3 ** d.rank, nx = ITM.runeMerge(i.id); h += `<div class="row"><div>${itHtml(i)}<small>${Object.entries(d.mod).map(([k, v]) => ITM.fmtAff(k, v)).join(' ')}</small></div>${nx ? `<button data-a="rmerge" data-v="${i.uid}" ${i.qty >= 3 && p.zeny >= c ? '' : 'disabled'}>รวม 3→1 {{coin}}${c}</button>` : '<span class="gold">MAX</span>'}</div>`; }); }
    else { const sel = gear.find(i => i.uid === smSel);
      h += `<div class="invl">` + (gear.length ? gear.map(i => `<div class="irow ${smSel === i.uid ? 'sel' : ''}" data-a="ssel" data-v="${i.uid}"><span style="color:${RAR[DB[i.id].r].c}">${ICO.h2(ICO.item(DB[i.id]))} ${itName(i)}</span><small>${Object.values(p.eq).includes(i.uid) ? 'สวมอยู่' : ''}</small></div>`).join('') : '<p class="dim">ไม่มีอุปกรณ์</p>') + `</div>`;
      if (sel) { h += itDesc(sel);
        if (tab === 'ref') { const c = ITM.refCost(sel), g_ = ITM.refStone(sel), st = STONE[g_], have = itemCount(st), pr = itemCount(PROT);
          if (sel.enh >= 20) h += '<p class="gold">ตีบวกสูงสุด +20 แล้ว</p>'; else h += `<div class="row"><div>ตีบวก +${sel.enh} → +${sel.enh + 1}<small>โอกาส <b>${ITM.refRate(sel)}%</b>${sel.pity ? ` (pity +${Math.min(20, sel.pity * 3)}%)` : ''} · ถ้าพลาด: ${sel.enh < 7 ? 'ไม่เสียระดับ' : sel.enh < 10 ? 'ลด 1 ระดับ' : `ลด 1 ระดับ / แตกสลาย ${ITM.breakP(sel.enh).toFixed(0)}%`}<br>ต้องใช้ ${DB[st].n} ×1 (มี ${have}) · {{coin}}${c}</small></div><button data-a="refine" data-v="${sel.uid}" ${have && p.zeny >= c ? '' : 'disabled'}>ตีบวก</button></div>
            <div class="row"><div>ใช้ผงกันแตกอัตโนมัติ<small>มี ${pr} ผง · ป้องกันแตก/ลดระดับเมื่อพลาด</small></div><button data-a="tprot" class="${p.prot ? 'on' : 'off'}">${p.prot ? 'เปิด' : 'ปิด'}</button></div>`; }
        else if (tab === 'sock') { const sc = DB[ITM.ORDER.find(x => DB[x].use && DB[x].use.k === 'socket')], maxS = 4; const ru = p.items.filter(i => DB[i.id].cat === 'rune');
          sel.sock = sel.sock || []; sel.sock.forEach((r, k) => { h += `<div class="row"><div>ช่อง ${k + 1}: ${r ? `<span style="color:${RAR[DB[r].r].c}">${DB[r].n}</span>` : '<span class="dim">ว่าง</span>'}</div>${r ? `<button data-a="unsock" data-v="${sel.uid}:${k}" ${p.zeny >= 1500 * DB[r].rank ? '' : 'disabled'}>ถอดรูน {{coin}}${1500 * DB[r].rank}</button>` : `<div>${ru.slice(0, 8).map(x => `<button data-a="dosock" data-v="${sel.uid}:${k}:${x.uid}">${DB[x.id].n}</button>`).join(' ') || '<span class="dim">ไม่มีรูน</span>'}</div>`}</div>`; });
          h += `<div class="row"><div>เจาะช่องเพิ่ม (${sel.sock.length}/${maxS})<small>ใช้ ${sc.n} ×1 (มี ${itemCount(sc.id)})</small></div><button data-a="addsock" data-v="${sel.uid}" ${sel.sock.length < maxS && itemCount(sc.id) ? '' : 'disabled'}>เจาะ</button></div>`; }
        else { const sc = ITM.ORDER.find(x => DB[x].use && DB[x].use.k === 'reroll'), n = itemCount(sc); h += (sel.aff && sel.aff.length ? '' : '<p class="dim">ไอเทมนี้ไม่มีออปชั่นเสริม</p>'); (sel.aff || []).forEach((a, k) => { h += `<div class="row"><div style="color:#8fd0ff">${ITM.fmtAff(a.k, a.v)}</div><button data-a="reroll" data-v="${sel.uid}:${k}" ${n && p.zeny >= 3000 ? '' : 'disabled'}>รีโรล {{coin}}3000 (มีสกรอลล์ ${n})</button></div>`; }); } } } }
  else if (cur === 'warp') { T_.innerHTML = 'ช่างวาร์ป'; h += `<p class="dim">เดินทางไปยังแมพที่เคยไปแล้ว · ค่าบริการ {{coin}} ตามภูมิภาค</p>`;
    REGIONS.forEach((R, ri_) => { const L = WORLD.ORDER.filter(k => MAPS[k].region === ri_ && p.seen && p.seen[k]); h += `<h4 style="color:${R.c}">${R.n} (Lv ${R.lv[0]}-${R.lv[1]})</h4>`; if (!L.length) h += '<p class="dim">ยังไม่เคยไปที่นี่</p>';
      L.forEach(k => { const mp = MAPS[k], c = mp.town ? 0 : 60 * (ri_ + 1) + mp.lv0 * 8; h += `<div class="row"><div>${mp.n}<small>${mp.rec}${mp.boss ? ' · มีบอส' : ''}</small></div><button data-a="warpto" data-v="${k}" ${p.zeny < c || k === M.id ? 'disabled' : ''}>${k === M.id ? 'อยู่ที่นี่' : c ? '{{coin}}' + c : 'ฟรี'}</button></div>`; }); }); }
  else if (cur === 'job') { T_.innerHTML = '{{grad}} ครูฝึก'; const j = JOBS[p.job];
    h += `<div class="row"><div><b>${ic(j.icon)} ${j.n} (${j.e})</b><small>${j.role} · ${j.d}</small></div></div>`;
    j.br.forEach((b, k) => { h += `<div class="row"><div><b>${ic(b.i)} ${b.t}</b> <span class="dim">${b.n}</span><small>${b.d}</small></div><button data-a="setbuild" data-v="${k}" ${(p.build || 0) === k || p.zeny < p.lv * 300 ? 'disabled' : ''}>${(p.build || 0) === k ? 'สายปัจจุบัน' : 'เรียนสายนี้ {{coin}}' + p.lv * 300}</button></div>`; });
    h += `<p class="dim">สายอาชีพจะไม่แสดงในหน้าสกิล ต้องเรียนกับครูฝึกเท่านั้น การเปลี่ยนสายจะรีเซ็ตสกิลทั้งหมด</p>`;
    h += `<div class="row"><div>รีเซ็ตสเตตัส & สกิล<small>คืนแต้มทั้งหมด · ค่าบริการ {{coin}}${p.lv * 300}</small></div><button data-a="resetall" ${p.zeny < p.lv * 300 ? 'disabled' : ''}>รีเซ็ต</button></div>`; }
  else if (cur === 'gm') { T_.innerHTML = '{{shield}} เมนูแอดมิน (GM)'; const b = (v, n, d) => `<button data-a="gm" data-v="${v}">${n}</button>`;
    h += '<p class="note">เมนูทดสอบฝั่งไคลเอนต์ — ใครเปิดซอร์สก็เห็นคำสั่ง ไม่ปลอดภัยสำหรับเกมออนไลน์จริง</p>';
    h += `<div class="gmbar"><span>{{shield}} โหมดแอดมิน (ทดสอบ)</span><button data-a="gmoff">ปิดโหมดแอดมิน</button></div><h4>ตัวละคร</h4><div class="tabs">${b('lvup', 'Base Lv +1')}${b('lv10', 'Lv 10')}${b('lv25', 'Lv 25')}${b('lvmax', 'Lv MAX')}${b('jlvup', 'Job Lv +1')}${b('pts', 'Stat +20')}${b('skp', 'Skill +30')}${b('heal', 'ฟื้นเต็ม')}${b('god', p.god ? 'อมตะ: เปิด' : 'อมตะ: ปิด')}${b('expx', 'EXP ×10: ' + (p.gmExp > 1 ? 'เปิด' : 'ปิด'))}</div>`;
    h += `<h4>เงินและไอเทม</h4><div class="tabs">${b('zeny', '{{coin}} +100,000')}${b('potions', 'ยา ×50 หลายระดับ')}${b('cards', 'การ์ดทุกใบ ×3')}${b('items', 'สุ่มอุปกรณ์ทุกระดับ')}${b('kit', 'ชุดตีบวก/รูน')}${b('enh', 'ตีบวกทุกชิ้น +1')}${b('box', 'กล่องทุกชนิด')}</div>`;
    h += `<h4>อาชีพ (บังคับเปลี่ยน)</h4><div class="tabs">${Object.entries(JOBS).map(([k, v]) => b('job:' + k, ic(v.icon) + ' ' + v.n)).join('')}</div>`;
    h += `<h4>วาร์ป</h4><div class="tabs">${WORLD.ORDER.map(k => b('map:' + k, MAPS[k].n)).join('')}</div>`;
    h += `<h4>มอนสเตอร์</h4><div class="tabs">${b('killall', 'ฆ่าทั้งหมดในแมพ')}${Object.entries(MON).filter(([k, v]) => v.lv >= p.lv - 8 && v.lv <= p.lv + 12 || v.boss).slice(0, 30).map(([k, v]) => b('spawn:' + k, 'เสก ' + v.n)).join('')}</div>`;
    h += `<h4>ภารกิจ</h4><div class="tabs">${b('qdone', 'ทำครบทุกภารกิจ')}${b('qreset', 'รีเซ็ตภารกิจ')}</div>`; }
  else if (cur === 'elem') { T_.innerHTML = '{{orb}} ตารางธาตุ'; const E = Object.keys(EL); h += '<p class="dim">แถว = ธาตุโจมตี · คอลัมน์ = ธาตุเป้าหมาย (% ดาเมจ) ตัวเลขเป็นค่าประมาณของเกมนี้ ไม่ใช่ตารางเต็มของ RO</p><table class="et"><tr><th></th>' + E.map(e => `<th>${EL[e]}</th>`).join('') + '</tr>';
    E.forEach(a => { h += `<tr><th>${EL[a]}</th>` + E.map(d => { const v = Math.round(elMul(a, d) * 100); return `<td class="${v > 100 ? 'up' : v < 100 ? 'dn' : ''}">${v}</td>`; }).join('') + '</tr>'; }); h += '</table>';
    h += '<h4>มอนสเตอร์</h4>' + Object.values(MON).map(m => `<div class="row"><div>${m.n} Lv${m.lv}<small>${EL[m.el]} · ขนาด${SIZEN[m.size]} · FLEE ${m.flee}</small></div></div>`).join(''); }
  else if (cur === 'boss') { T_.innerHTML = 'บอส'; h += '<p class="dim">บอสเกิดใหม่ทุก 60 วินาที · มีวงแดงบอกจุดโจมตี หลบให้ทัน · ดรอปอุปกรณ์หายาก/เซ็ต/การ์ด</p>';
    WORLD.ORDER.filter(k => MAPS[k].boss).forEach(k => { const mp = MAPS[k], m = MON[mp.boss]; h += `<div class="row"><div><b>${m.n}</b> Lv${m.lv}<small>${EL[m.el]} · HP ${m.hp.toLocaleString()} · ATK ${m.atk} · อยู่ที่ ${mp.n} (${REGIONS[mp.region].n})</small></div></div>`; }); }
  else if (cur === 'help') { T_.innerHTML = '{{book}} คู่มือ'; h += `<div class="row"><div>เดิน<small>คลิก/แตะพื้น · WASD/ลูกศร · จอยสติ๊ก (มือถือ)</small></div></div><div class="row"><div>ต่อสู้<small>คลิกมอนสเตอร์เพื่อล็อกเป้า · เปิด AUTO (Space) ให้ตีเอง</small></div></div>
    <div class="row"><div>Hotbar<small>แถวล่างปุ่ม 1-9 · แถวบนปุ่ม F1-F9 · ลากสกิลจากหน้าสกิลลงช่อง · คลิกขวา/กดค้างเพื่อล้างหรือเลือก</small></div></div><div class="row"><div>ปุ่มลัด<small>V สเตตัส · K สกิล · B กระเป๋า · C การ์ด · Q ภารกิจ</small></div></div>`; }
  else if (cur === 'login') { T_.innerHTML = 'LOGIN REWARDS'; const day = (p.streak.n - 1) % 24 + 1, got = p.streak.claim === new Date().toDateString(), R = loginRewards();
    h += `<div class="lgwin"><div class="lgrib">Login Rewards</div><div class="lgnote">ล็อกอินติดต่อกัน <b>${p.streak.n}</b> วัน · รอบที่ ${Math.floor((p.streak.n - 1) / 24) + 1}</div><div class="lggrid">` + R.map((r, i) => { const d = i + 1, st = d < day || (d === day && got) ? 'done' : d === day ? 'now' : 'lock';
      return `<div class="lgday ${st}"><div class="lgd">Day ${d}</div><div class="lgc r${r.r || 0}">${r.ic}${st === 'done' ? '<em class="ck">✔</em>' : ''}<b>${r.n}</b></div></div>`; }).join('') + `</div><div class="lgfoot"><button class="lgclaim" data-a="loginok" ${got ? 'disabled' : ''}>${got ? 'รับแล้ว' : 'Claim'}</button></div></div>`; }
  else if (cur === 'offline') { T_.innerHTML = '{{moon}} รางวัลตอนออฟไลน์'; h += off; h += '<p><button data-a="close">ตกลง</button></p>'; }
  B.innerHTML = IC(h); T_.innerHTML = IC(T_.innerHTML); $('#panel').classList.toggle('wide', cur === 'skills' || cur === 'bag' || cur === 'shop'); $('#panel').classList.toggle('skp', cur === 'skills');
  if (cur === 'skills') { buildSkillBar(); skArrows(); }
}
function skArrows() { const T = $('#sktree'), sv = $('#skarr'); if (!T || !sv) return; const tr = T.getBoundingClientRect(), k = (STG || 1); let d = ''; sv.setAttribute('width', T.scrollWidth); sv.setAttribute('height', T.scrollHeight);
  T.querySelectorAll('.sknode[data-pre]').forEach(n => { if (!n.dataset.pre) return; const b = n.getBoundingClientRect(); n.dataset.pre.split(',').forEach(pid => { const q = T.querySelector(`.sknode[data-v="${pid}"]`); if (!q) return; const a = q.getBoundingClientRect(), x1 = (a.left + a.width / 2 - tr.left) / k, y1 = (a.bottom - tr.top) / k + 14, x2 = (b.left + b.width / 2 - tr.left) / k, y2 = (b.top - tr.top) / k, my = (y1 + y2) / 2, on = sLv(pid) > 0; d += `<path d="M${x1},${y1} V${y1 + 4} H${x2} V${y2 - 3}" class="${on ? 'on' : ''}"/><path d="M${x2 - 4},${y2 - 6} L${x2},${y2 - 1} L${x2 + 4},${y2 - 6}" class="hd ${on ? 'on' : ''}"/>`; }); }); sv.innerHTML = d; }
const skTip = document.createElement('div'); skTip.id = 'sktip'; skTip.className = 'hidden'; $('#panel').appendChild(skTip);
$('#panel-b').addEventListener('mouseover', e => { const n = e.target.closest('.sknode'); if (!n || cur !== 'skills') { skTip.classList.add('hidden'); return; } const id = n.dataset.v, s = SK[id], l = sLv(id); skTip.innerHTML = IC(`<b>${skIcon(id)} ${s.n}</b> <span class="gold">Lv ${l}/${s.max}</span><div>${skDesc(id, Math.max(1, l))}</div>${l && l < s.max ? `<div class="dim">ถัดไป: ${skDesc(id, l + 1)}</div>` : ''}<div class="dim">${isAct(id) ? 'ใช้ SP ' + skMp(id, Math.max(1, l)) + ' · ' : ''}ต้อง Base Lv ${s.lv}</div>`); skTip.classList.remove('hidden'); });
$('#panel-b').addEventListener('mousemove', e => { if (skTip.classList.contains('hidden')) return; const r = $('#panel').getBoundingClientRect(); const k = STG || 1; skTip.style.left = Math.min((e.clientX - r.left) / k + 14, r.width / k - 250) + 'px'; skTip.style.top = (e.clientY - r.top) / k + 14 + 'px'; });
$('#panel-b').addEventListener('mouseleave', () => skTip.classList.add('hidden'));
$('#panel-b').addEventListener('click', () => skTip.classList.add('hidden'), true);
let off = '';
function gmDo(v) {
  const [c, x] = v.split(':');
  if (c === 'lvup') giveExp(need(p.lv) - p.exp, 0); else if (c === 'lv10' || c === 'lv25' || c === 'lvmax') { const t = c === 'lvmax' ? MAXLV : +c.slice(2); while (p.lv < t) giveExp(need(p.lv) - p.exp, 0); }
  else if (c === 'jlvup') giveExp(0, jneed(p.jlv) - p.jexp); else if (c === 'pts') { p.pts += 20; p.ptsAll += 20; if (p.autoStat) autoStats(); } else if (c === 'skp') { p.skp += 30; p.skpAll += 30; if (p.autoSkill) autoLearn(); }
  else if (c === 'heal') { p.hp = p.maxHp; p.mp = p.maxMp; } else if (c === 'god') p.god = !p.god; else if (c === 'expx') p.gmExp = p.gmExp > 1 ? 1 : 10;
  else if (c === 'zeny') p.zeny += 100000; else if (c === 'potions') { POTS.slice(0, 8).forEach(id => giveId(id, 50)); } else if (c === 'cards') { for (const id in CARDS) p.cards[id] = (p.cards[id] || 0) + 3; recalc(); }
  else if (c === 'items') { for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) { const g_ = ITM.rollGear(Math.max(1, p.lv), p.job, r); if (g_) addItem(g_); } } else if (c === 'kit') { STONE.slice(1).forEach(id => giveId(id, 99)); giveId(PROT, 30); ITM.ORDER.filter(x => DB[x].use && ['socket', 'reroll'].includes(DB[x].use.k)).forEach(x => giveId(x, 20)); Object.keys(ITM.RUNE).forEach(k => giveId(ITM.runeOf(k, 1), 9)); p.zeny += 500000; } else if (c === 'box') { ITM.ORDER.filter(x => DB[x].cat === 'box').forEach(x => giveId(x, 5)); } else if (c === 'enh') { p.items.forEach(i => { if (EQ.includes(DB[i.id].slot) && i.enh < 20) i.enh++; }); recalc(); }
  else if (c === 'job') { p.job = x; p.skl = {}; p.buffs = {}; p.shieldHp = 0; p.build = 0; p.skp = p.skpAll; p.hb = null; p.hbSeen = {}; recalc(); if (p.autoStat) autoStats(); if (p.autoSkill) autoLearn(); recalc(); p.hp = p.maxHp; p.mp = p.maxMp; buildSkillBar(); }
  else if (c === 'map') { const t = MAPS[x]; enterMap(x, t.town ? t.w / 2 : 90, t.town ? t.h / 2 + 70 : t.h / 2); p.portalCd = 1.5; }
  else if (c === 'killall') { for (const m of M.mons.slice()) if (!m.dead) kill(m); }
  else if (c === 'spawn') { const m = spawn(x); m.x = m.hx = clamp(p.x + 50, 20, MW - 20); m.y = m.hy = p.y; m.temp = true; m.agg = 10; }
  else if (c === 'qdone') QUESTS.forEach(q => { p.q.prog[q.id] = q.need; }); else if (c === 'qreset') p.q = { day: p.q.day, prog: {}, claimed: {} };
  recalc(); buildSkillBar();
}
function act(a, v) {
  if (a === 'close') return closePanel();
  if (a === 'tab') { tab = v; invPage = 0; shPage = 0; }
  else if (a === 'stat') { const c = statCost(p.st[v]); if (p.pts >= c && p.st[v] < 99) { p.pts -= c; p.st[v]++; recalc(); } }
  else if (a === 'autostat') autoStats();
  else if (a === 'skup') { if (p.skp > 0 && skReady(v)) { learn(v); recalc(); buildSkillBar(); } }
  else if (a === 'autolearn') autoLearn();
  else if (a === 'uncard') { p.slots = p.slots.filter(x => x !== v); recalc(); }
  else if (a === 'claim') { const q = QUESTS.find(x => x.id === v); if ((p.q.prog[v] || 0) >= q.need && !p.q.claimed[v]) { p.q.claimed[v] = 1; p.zeny += q.rew.zeny; if (q.rew.potions) giveId(POTS[0], q.rew.potions); log(`รับรางวัลภารกิจ: ${q.t}`, 'sys'); beep(800, .2, 'triangle'); } }
  else if (a === 'tauto') p.auto = !p.auto; else if (a === 'troam') p.roam = p.roam === false; else if (a === 'potpct') p.potPct = +v; else if (a === 'zout') zoomStep(-1); else if (a === 'zin') zoomStep(1); else if (a === 'tpot') p.autoPot = !p.autoPot; else if (a === 'tmute') muted = !muted; else if (a === 'tstat') p.autoStat = !p.autoStat; else if (a === 'tskill') p.autoSkill = !p.autoSkill;
  else if (a === 'reset') { if (confirm('ลบเซฟทั้งหมด?')) { localStorage.removeItem(KEY); p = null; location.reload(); } return; }
  else if (a === 'warpto') { const mp = MAPS[v], c = mp.town ? 0 : 60 * (mp.region + 1) + mp.lv0 * 8; if (p.seen[v] && p.zeny >= c) { p.zeny -= c; closePanel(); enterMap(v, mp.town ? mp.w / 2 : 90, mp.town ? mp.h / 2 + 70 : mp.h / 2); p.portalCd = 1.5; return; } }
  else if (a === 'ipg') invPage = Math.max(0, invPage + +v); else if (a === 'shpg') shPage = Math.max(0, shPage + +v); else if (a === 'isort') invSort = !invSort;
  else if (a === 'isel') invSel = +v; else if (a === 'ssel') smSel = +v;
  else if (a === 'equip') { const i = itemOf(+v), d = DB[i.id]; if (canEq(d)) { let s = d.slot; if (s === 'ring') s = !p.eq.ring ? 'ring' : !p.eq.ring2 ? 'ring2' : 'ring'; p.eq[s] = i.uid; recalc(); } }
  else if (a === 'unequip') { for (const s in p.eq) if (p.eq[s] === +v) delete p.eq[s]; recalc(); }
  else if (a === 'useit') { const [u, n] = v.split(':'); for (let k = 0; k < (+n || 1); k++) { const i = itemOf(+u); if (!i || !useItem(i)) break; } }
  else if (a === 'sellit') { const i = itemOf(+v); if (i && !Object.values(p.eq).includes(i.uid)) { p.zeny += sellPrice(i); removeItem(i); if (invSel === +v) invSel = 0; } }
  else if (a === 'sellbulk') { p.items.filter(i => !Object.values(p.eq).includes(i.uid) && EQ.includes(DB[i.id].slot) && DB[i.id].r <= 1).forEach(i => { p.zeny += sellPrice(i); removeItem(i); }); }
  else if (a === 'buyi') { const [id, n] = v.split(':'), d = DB[id], q = +n, pr = Math.round(d.price * (d.stack ? 1.4 : 2.2)) * q; if (p.zeny >= pr && (d.stack ? p.items.some(x => x.id === id) : true ? p.items.length < p.bagMax || d.stack : false)) { p.zeny -= pr; const it = ITM.mk(id); if (d.stack) it.qty = q; if (!addItem(it)) p.zeny += pr; else log(`ซื้อ ${itHtml(it)}`, 'loot'); } else if (p.items.length >= p.bagMax) log('กระเป๋าเต็ม', 'bad'); }
  else if (a === 'tprot') p.prot = !p.prot;
  else if (a === 'refine') doRefine(itemOf(+v));
  else if (a === 'rmerge') { const i = itemOf(+v), c = 500 * 3 ** DB[i.id].rank, nx = ITM.runeMerge(i.id); if (nx && i.qty >= 3 && p.zeny >= c) { p.zeny -= c; takeItem(i, 3); giveId(nx, 1); log(`รวมรูนสำเร็จ: ${DB[nx].n}`, 'sys'); beep(900, .2, 'triangle'); } }
  else if (a === 'addsock') { const i = itemOf(+v), sc = p.items.find(x => DB[x.id].use && DB[x.id].use.k === 'socket'); if (i && sc && i.sock.length < 4) { takeItem(sc); i.sock.push(null); log('เจาะช่องรูนสำเร็จ', 'sys'); } }
  else if (a === 'dosock') { const [u, k, r] = v.split(':').map(Number), i = itemOf(u), ru = itemOf(r); if (i && ru && !i.sock[k]) { i.sock[k] = ru.id; takeItem(ru); recalc(); beep(700, .15, 'triangle'); } }
  else if (a === 'unsock') { const [u, k] = v.split(':').map(Number), i = itemOf(u), r = i.sock[k], c = 1500 * DB[r].rank; if (r && p.zeny >= c) { p.zeny -= c; i.sock[k] = null; giveId(r, 1); recalc(); } }
  else if (a === 'reroll') { const [u, k] = v.split(':').map(Number), i = itemOf(u), sc = p.items.find(x => DB[x.id].use && DB[x.id].use.k === 'reroll'); if (i && sc && p.zeny >= 3000) { p.zeny -= 3000; takeItem(sc); i.aff[k] = ITM.rollAff(DB[i.id].lv, i.aff.map((x, j) => j === k ? '' : x.k)); recalc(); log(`รีโรลออปชั่น: ${ITM.fmtAff(i.aff[k].k, i.aff[k].v)}`, 'sys'); } }
  else if (a === 'setbuild') { const k = +v, fee = p.lv * 300; if (k === (p.build || 0)) return; if (p.zeny < fee) { log('ค่าเรียนไม่พอ', 'bad'); return; } p.zeny -= fee; p.build = k; p.skl = {}; p.buffs = {}; p.shieldHp = 0; p.skp = p.skpAll; skSel = null; recalc(); if (p.autoSkill) autoLearn(); if (p.autoStat && p.pts > 0) autoStats(); recalc(); buildSkillBar(); log(`เรียนสายอาชีพ: <b>${JOBS[p.job].br[k].t}</b> (รีเซ็ตสกิล)`, 'sys'); }
  else if (a === 'sknode') { skSel = v; }
  else if (a === 'skreset') { const c = p.lv * 200; if (p.zeny >= c) { p.zeny -= c; p.skl = {}; p.buffs = {}; p.shieldHp = 0; p.skp = p.skpAll; recalc(); if (p.autoSkill) autoLearn(); buildSkillBar(); log('รีเซ็ตสกิลแล้ว', 'sys'); } }
  else if (a === 'resetall') { const c = p.lv * 300; if (p.zeny >= c) { p.zeny -= c; p.st = { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 }; p.pts = p.ptsAll; p.skl = {}; p.skp = p.skpAll; if (p.autoStat) autoStats(); if (p.autoSkill) autoLearn(); recalc(); buildSkillBar(); log('รีเซ็ตสเตตัสและสกิลแล้ว', 'sys'); } }
  else if (a === 'gm') gmDo(v);
  else if (a === 'gmopen') { openPanel('gm'); return; }
  else if (a === 'gmoff') { $('#gmbtn').classList.add('hidden'); closePanel(); log('[GM] ปิดโหมดแอดมิน', 'sys'); return; }
  else if (a === 'loginok') { if (p.streak.claim === new Date().toDateString()) return; p.streak.claim = new Date().toDateString(); const r = loginRewards()[(p.streak.n - 1) % 24]; r.go(); log(`รางวัลล็อกอินวันที่ ${(p.streak.n - 1) % 24 + 1}: <b>${r.t}</b>`, 'sys'); beep(700, .1, 'triangle'); hud(); closePanel(); }
  renderPanel();
}

/* ================= INPUT ================= */
function worldPos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (cv.width / r.width) / K + camX, y: (e.clientY - r.top) * (cv.height / r.height) / K + camY }; }
const ptrs = new Map(); let pinchD = 0, zt = 0;
cv.addEventListener('pointerdown', e => {
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (!p || ptrs.size > 1) return; const w = worldPos(e); closePanel();
  let mt = null, bd = 1e9; for (const m of M.mons) if (!m.dead && Math.abs(w.x - m.x) < m.d.r + 8 && w.y < m.y + 4 && w.y > m.y - 20 - m.d.r * 1.5) { const d = dist(w, m); if (d < bd) { bd = d; mt = m; } }
  if (mt) { p.target = mt; p.moveTo = null; p.goNpc = null; return; }
  if (M.d.town) for (const n of M.npcs) if (Math.abs(w.x - n.x) < 22 && w.y > n.y - 40 && w.y < n.y + 26) { p.goNpc = n.id; p.target = null; p.moveTo = { x: n.x, y: n.y + 24 }; return; }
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
let lpFired = false, lpT = 0; const SKB = $('#skills'), onB = (t, f) => { SKB.addEventListener(t, f); $('#panel-b').addEventListener(t, f); }, slotOf = e => e.target.closest('.sk');
onB('pointerdown', e => { const b = slotOf(e); if (!b) return; lpFired = false; clearTimeout(lpT); lpT = setTimeout(() => { lpFired = true; openPicker(+b.dataset.r, +b.dataset.i, b); }, 600); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(t => onB(t, () => clearTimeout(lpT)));
onB('contextmenu', e => { const b = slotOf(e); if (!b) return; e.preventDefault(); p.hb[+b.dataset.r][+b.dataset.i] = null; buildSkillBar(); });
onB('dragstart', e => { const b = slotOf(e); if (b) { clearTimeout(lpT); e.dataTransfer.setData('text', `slot:${b.dataset.r}:${b.dataset.i}`); } });
onB('dragover', e => { const b = slotOf(e); if (b) { e.preventDefault(); document.querySelectorAll('.sk.drop').forEach(x => x.classList.remove('drop')); b.classList.add('drop'); } });
onB('dragleave', () => document.querySelectorAll('.sk.drop').forEach(x => x.classList.remove('drop')));
onB('drop', e => { e.preventDefault(); document.querySelectorAll('.sk.drop').forEach(x => x.classList.remove('drop')); const b = slotOf(e); if (!b) return; const r = +b.dataset.r, i = +b.dataset.i, t = e.dataTransfer.getData('text');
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
$('#chatform').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatin').value.trim(); if (!v) return; $('#chatin').value = ''; $('#chatin').blur(); if (v === ';gmstefan') { $('#gmbtn').classList.remove('hidden'); openPanel('gm'); log('[GM] เปิดโหมดแอดมินแล้ว — ปุ่ม {{shield}} GM สีแดงอยู่มุมขวาบน (พิมพ์ซ้ำเพื่อปิดโหมด)', 'sys'); return; } const ch = $('#chsel').value; chat(p.name, v.replace(/</g, '&lt;'), ch, true);
  if (Math.random() < .6) setTimeout(() => { if (M && M.bots.length) chat(pick(M.bots).name, pick(['555', 'จริงดิ', 'เห็นด้วย', 'ไปล่าบอสกัน', 'ขอปาร์ตี้ด้วย', 'ได้เลย']), ch); }, rnd(1200, 3000)); });

/* ================= BOOT ================= */
function offlineReward() {
  const mins = Math.min(720, (Date.now() - p.last) / 60000); if (mins < 2) return;
  const mp_ = WORLD.ORDER.map(k => MAPS[k]).filter(q => !q.town && q.lv0 <= p.lv + 2 && q.lv1 >= p.lv - 6).pop() || MAPS.field1, ms = mp_.mons.filter(q => !MON[q[0]].boss).slice(0, 2).map(q => MON[q[0]]); if (ms.length < 2) ms.push(ms[0]);
  const kills = mins * .25, ex = Math.round(kills * (ms[0].exp + ms[1].exp) / 2 * .8), z = Math.round(kills * (ms[0].zeny + ms[1].zeny) / 2), l0 = p.lv; giveExp(ex); p.zeny += z;
  off = `<p>คุณออฟไลน์ ${Math.floor(mins)} นาที (สูงสุด 12 ชม.)<br>ตัวละครฟาร์มต่อ: <b>${Math.round(kills)}</b> ตัว</p><p class="gold">+${ex} EXP · +${z} {{coin}}${p.lv > l0 ? ` · เลเวลอัพ ${l0} → ${p.lv}` : ''}</p>`;
}
function daily() {
  const today = new Date().toDateString(); let login = false;
  if (p.q.day !== today) { p.q = { day: today, prog: {}, claimed: {} }; }
  if (p.streak.last !== today) { const y = new Date(Date.now() - 864e5).toDateString(); p.streak.n = p.streak.last === y ? p.streak.n + 1 : 1; p.streak.last = today; login = true; }
  return login;
}
function startGame(pl) {
  p = pl; p.cd = {}; p.god = false; p.gmExp = 1; p.buffs = {}; p.shieldHp = 0; p.auras = {}; p.build = p.build || 0; if (!JOBS[p.job]) p.job = 'warrior'; p.cb = p.cb || {}; p.bagMax = p.bagMax || 100; if (pl.pts === undefined) { Object.assign(pl, newPlayer(pl.name)); } if (p.autoStat && p.pts > 0 && p.lv === 1 && !p.kills) autoStats(); if (p.autoSkill) autoLearn(); p.atkCd = 0; p.face = 1; p.potCd = 0; recalc(); p.hp = Math.max(1, Math.min(p.hp, p.maxHp));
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
let pickCls = 'warrior';
const drawPortrait = (cv0, look, w) => { const c = cv0.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, cv0.width, cv0.height); const F = EFS.frames[look] || EFS.frames.novice; if (F && F[0]) { const f = F[0]; c.drawImage(f, 0, 0, f.width, f.height, (cv0.width - f.width * 2) / 2, 0, f.width * 2, f.height * 2); } };
function buildPicker() { const box = $('#clspick'); box.innerHTML = Object.values(JOBS).map(j => `<div class="ccard${j.id === pickCls ? ' on' : ''}" data-c="${j.id}"><canvas width="52" height="78" data-look="${j.look}"></canvas><b>${ic(j.icon)} ${j.n}</b><small>${j.e}</small><i>${j.role}</i><span>${ic(j.br[0].i)} ${j.br[0].t}<br>${ic(j.br[1].i)} ${j.br[1].t}</span></div>`).join('');
  box.querySelectorAll('canvas').forEach(c => drawPortrait(c, c.dataset.look)); box.querySelectorAll('.ccard').forEach(e => e.onclick = () => { pickCls = e.dataset.c; beep(600, .04); box.querySelectorAll('.ccard').forEach(x => x.classList.toggle('on', x === e)); $('#clsinfo').innerHTML = `<b>${ic(JOBS[pickCls].icon)} ${JOBS[pickCls].n}</b> — ${JOBS[pickCls].d}`; }); $('#clsinfo').innerHTML = `<b>${ic(JOBS[pickCls].icon)} ${JOBS[pickCls].n}</b> — ${JOBS[pickCls].d}`; }
ICO.kit(); ICO.hydrate(); buildPicker();
if (saved && saved.job && JOBS[saved.job]) { $('#name-in').value = saved.name; $('#start-btn').textContent = `เล่นต่อ (${saved.name} Lv${saved.lv})`; pickCls = saved.job; buildPicker(); }
$('#start-btn').onclick = () => { const n = ($('#name-in').value.trim() || 'Hero').slice(0, 12); beep(500, .05); startGame(saved && saved.job && JOBS[saved.job] && saved.name === n ? saved : newPlayer(n, pickCls)); };
})();
