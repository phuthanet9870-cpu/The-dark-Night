/* Eclipse Frontier — item database & rules (generated from tables at load time; no external data).
   Item ids look like W0001 (weapon) A0123 (armour) R0042 (rune) C0007 (consumable) M0100 (material) K0012 (card) S0003 (set piece).
   Public API: window.ITM */
(function () {
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- tables ---------- */
  const RAR = [
    { n: 'ธรรมดา', c: '#c9cfdb', aff: 0, sock: 0, mul: 1 }, { n: 'ไม่ธรรมดา', c: '#6fd36f', aff: 1, sock: 0, mul: 1.1 }, { n: 'หายาก', c: '#5aa8ff', aff: 2, sock: 1, mul: 1.25 },
    { n: 'มหากาพย์', c: '#b87aff', aff: 3, sock: 2, mul: 1.45 }, { n: 'ตำนาน', c: '#ffa236', aff: 4, sock: 2, mul: 1.7 }, { n: 'เทพนิยาย', c: '#ff4f6d', aff: 5, sock: 3, mul: 2 },
  ];
  const CAT = { weapon: 'อาวุธ', off: 'มือรอง', head: 'หมวก', body: 'เกราะ', gloves: 'ถุงมือ', boots: 'รองเท้า', cape: 'ผ้าคลุม', ring: 'แหวน', amulet: 'สร้อยคอ', rune: 'รูน', potion: 'ยา', food: 'อาหาร/ยาเสริม', scroll: 'สกรอลล์', box: 'กล่องสุ่ม', stone: 'วัสดุตีบวก', mat: 'วัตถุดิบ', card: 'การ์ด' };
  const EQ = ['weapon', 'off', 'head', 'body', 'gloves', 'boots', 'cape', 'ring', 'amulet'];
  const SLOTN = { weapon: 'อาวุธ', off: 'มือรอง', head: 'หัว', body: 'ตัว', gloves: 'มือ', boots: 'เท้า', cape: 'หลัง', ring: 'แหวน 1', ring2: 'แหวน 2', amulet: 'คอ' };
  const CLASSES = ['warrior', 'mage', 'archer', 'cleric', 'rogue', 'alchemist'];
  const THEME = ['ฝึกหัด', 'ไม้โอ๊ค', 'ทองแดง', 'หนังหมาป่า', 'เหล็กหยาบ', 'ป่าลึก', 'เงินเงา', 'เหล็กดำ', 'สายลม', 'ศิลาหิน', 'เกล็ดงู', 'อัศวินสนาม', 'ทองเหลือง', 'น้ำแข็ง', 'เปลวเพลิง', 'โลหิต', 'สุสาน', 'เหล็กกล้า', 'จันทรา', 'พิษมรณะ',
    'ทองคำ', 'สุริยัน', 'พายุฟ้า', 'เขี้ยวมังกร', 'ผู้พิทักษ์', 'เงามืด', 'ราชัน', 'ไมธริล', 'อัญมณี', 'วิญญาณ', 'ทะเลทราย', 'ก้นบึ้ง', 'เทวา', 'ดาวตก', 'อมตะ', 'ออริคาลคัม', 'อีเทอร์', 'สุริยุปราคา', 'มหาจักรวาล', 'เอ็กไลป์ส'];
  const rarOfTheme = t => t < 6 ? 0 : t < 14 ? 1 : t < 24 ? 2 : t < 32 ? 3 : t < 38 ? 4 : 5;
  const lvOfTheme = t => Math.round(1 + t * 59 / 39);

  /* extra option pool: key -> [label, unit, lo, hi (at Lv60), decimals] */
  const AFF = {
    atkP: ['ATK', '%', 2, 14, 0], matkP: ['MATK', '%', 2, 14, 0], aspdP: ['ความเร็วโจมตี', '%', 2, 12, 0], critA: ['CRIT', '', 2, 18, 0], fleeA: ['FLEE', '', 3, 30, 0], hitA: ['HIT', '', 3, 30, 0], spdP: ['ความเร็วเดิน', '%', 2, 10, 0],
    dr: ['ลดดาเมจรับ', '%', 1, 7, 0], hpP: ['HP สูงสุด', '%', 2, 14, 0], mpP: ['SP สูงสุด', '%', 2, 14, 0], mpRegP: ['ฟื้น SP', '%', 5, 40, 0], hpRegP: ['ฟื้น HP', '%', 5, 40, 0], regen: ['ฟื้น HP/วิ', '%', .1, .8, 1],
    ls: ['ดูดเลือด', '%', .5, 4, 1], skillP: ['ดาเมจสกิล', '%', 2, 14, 0], healP: ['พลังฮีล', '%', 3, 20, 0], cdr: ['ลดคูลดาวน์', '%', 1, 8, 0], mpc: ['ลดค่า SP สกิล', '%', 2, 12, 0], potP: ['ยาแรงขึ้น', '%', 5, 40, 0],
    str: ['STR', '', 1, 9, 0], agi: ['AGI', '', 1, 9, 0], vit: ['VIT', '', 1, 9, 0], int: ['INT', '', 1, 9, 0], dex: ['DEX', '', 1, 9, 0], luk: ['LUK', '', 1, 9, 0], all: ['ทุกสเตตัส', '', 1, 4, 0],
    expB: ['EXP', '%', 1, 8, 0], dropB: ['ดรอปไอเทม', '%', 1, 10, 0], hpF: ['HP', '', 20, 600, 0], mpF: ['SP', '', 8, 160, 0], defF: ['DEF', '', 1, 14, 0], atkF: ['ATK อาวุธ', '', 2, 60, 0],
  };
  const AFFW = { atkP: 3, matkP: 3, aspdP: 2, critA: 3, fleeA: 2, hitA: 2, spdP: 1, dr: 1.5, hpP: 3, mpP: 2, mpRegP: 1.5, hpRegP: 1.5, regen: 1, ls: 1, skillP: 2, healP: 1, cdr: 1.2, mpc: 1.2, potP: 1, str: 2, agi: 2, vit: 2, int: 2, dex: 2, luk: 2, all: .5, expB: .6, dropB: .6, hpF: 2.5, mpF: 1.5, defF: 2, atkF: 2 };
  const AFFPOOL = Object.keys(AFF);
  const fmtAff = (k, v) => { const a = AFF[k]; return `${a[0]} +${a[4] ? v.toFixed(a[4]) : Math.round(v)}${a[1]}`; };
  const rollAff = (lv, used) => { const pool = AFFPOOL.filter(k => !used.includes(k)); let tot = 0; pool.forEach(k => tot += AFFW[k]); let r = Math.random() * tot, k = pool[0]; for (const q of pool) { r -= AFFW[q]; if (r <= 0) { k = q; break; } } const a = AFF[k], sc = clamp(lv / 60, .12, 1), v = a[2] + (a[3] - a[2]) * sc * rnd(.5, 1); return { k, v: a[4] ? Math.round(v * 10 ** a[4]) / 10 ** a[4] : Math.max(1, Math.round(v)) }; };

  /* runes: 16 kinds × 6 ranks  (key -> [name, label, unit, per-rank values]) */
  const RUNE = {
    ansu: ['อันซู', 'atkP', [2, 4, 6, 9, 12, 16]], berka: ['เบอร์กา', 'matkP', [2, 4, 6, 9, 12, 16]], cael: ['เคล', 'hpP', [3, 5, 8, 11, 15, 20]], dagaz: ['ดากัซ', 'mpP', [3, 5, 8, 11, 15, 20]],
    eihw: ['เอห์ว', 'critA', [2, 4, 6, 9, 12, 16]], fehu: ['เฟฮู', 'aspdP', [2, 3, 5, 7, 9, 12]], gebo: ['เกโบ', 'dr', [1, 2, 3, 4, 6, 8]], hagal: ['ฮากัล', 'ls', [.5, 1, 1.5, 2, 3, 4]],
    isa: ['อิสะ', 'cdr', [1, 2, 3, 4, 6, 8]], jera: ['เจรา', 'expB', [1, 2, 3, 4, 6, 8]], kaun: ['เคาน์', 'dropB', [1, 2, 3, 5, 7, 10]], laguz: ['ลากุซ', 'skillP', [2, 4, 6, 9, 12, 16]],
    mann: ['แมนน์', 'spdP', [1, 2, 3, 4, 6, 8]], naud: ['เนาด์', 'regen', [.1, .2, .3, .45, .6, .8]], othal: ['โอทัล', 'all', [1, 1, 2, 3, 4, 6]], perth: ['เพิร์ธ', 'healP', [3, 6, 9, 13, 18, 24]],
  };
  const RANKN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

  /* ---------- DB ---------- */
  const DB = {}, ORDER = []; const cnt = {};
  const nid = (L) => { cnt[L] = (cnt[L] || 0) + 1; return L + String(cnt[L]).padStart(4, '0'); };
  const price = (lv, r) => Math.round((lv * lv * 7 + 30) * RAR[r].mul * RAR[r].mul);
  const add = (L, o) => { const id = nid(L); o.id = id; DB[id] = o; ORDER.push(id); return o; };
  const wScale = t => 5 + 4.4 * t + .09 * t * t, aScale = t => 2 + .55 * t, hScale = t => 20 + 11 * t + .4 * t * t;

  const WT = { warrior: ['sword', 'ดาบ'], mage: ['staff', 'คทา'], archer: ['bow', 'ธนู'], cleric: ['mace', 'กระบอง'], rogue: ['dagger', 'กริช'], alchemist: ['flask', 'ขวดเล่นแร่'] };
  const WIMP = { sword: { atkP: 1 }, staff: { matkP: 2 }, bow: { critA: 1 }, mace: { healP: 3 }, dagger: { aspdP: 1 }, flask: { potP: 4 } };
  CLASSES.forEach(c => { for (let t = 0; t < 40; t++) { const r = rarOfTheme(t), lv = lvOfTheme(t), [wt, noun] = WT[c];
    add('W', { n: `${noun}${THEME[t]}`, cat: 'weapon', slot: 'weapon', wt, cls: [c], r, lv, atk: Math.round(wScale(t) * (wt === 'dagger' ? .85 : wt === 'staff' ? .9 : 1)), imp: r >= 3 ? { ...WIMP[wt] } : null, price: price(lv, r), tier: t }); } });

  const WGT = { heavy: ['heavy', 'หนัก', 1.3, 1.2, .6, .8, ['warrior', 'cleric']], medium: ['medium', 'กลาง', 1, 1, 1, 1, ['archer', 'rogue', 'alchemist', 'warrior']], light: ['light', 'เบา', .6, .8, 1.5, 1.4, ['mage', 'cleric', 'rogue', 'alchemist']] };
  const PART = { head: ['หมวก', 'หมวกเหล็ก', .55], body: ['เสื้อ', 'เกราะ', 1], gloves: ['ถุงมือ', 'ถุงมือ', .35], boots: ['รองเท้า', 'รองเท้า', .35] };
  const ARM_N = { heavy: { head: 'หมวกเกราะ', body: 'เกราะเหล็ก', gloves: 'ถุงมือเหล็ก', boots: 'รองเท้าเหล็ก' }, medium: { head: 'หมวกหนัง', body: 'เกราะหนัง', gloves: 'ถุงมือหนัง', boots: 'รองเท้าหนัง' }, light: { head: 'ฮู้ดผ้า', body: 'ชุดคลุม', gloves: 'ถุงมือผ้า', boots: 'รองเท้าผ้า' } };
  const tiers28 = Array.from({ length: 28 }, (_, i) => Math.round(i * 39 / 27));
  for (const w in WGT) for (const sl in PART) tiers28.forEach(t => { const [, , dm, hm, mm, mdm, cls] = WGT[w], r = rarOfTheme(t), lv = lvOfTheme(t), pw = PART[sl][2];
    add('A', { n: `${ARM_N[w][sl]}${THEME[t]}`, cat: sl, slot: sl, wgt: w, cls, r, lv, def: Math.round(aScale(t) * dm * pw * 10) / 10, mdef: Math.round(aScale(t) * mdm * pw * .7 * 10) / 10, hp: Math.round(hScale(t) * hm * pw), mp: Math.round(hScale(t) * mm * pw * .18), price: price(lv, r) * pw, tier: t }); });
  const OFF = { shield: ['โล่', ['warrior', 'cleric'], { def: 1.1, hp: .5, mp: 0 }], tome: ['คัมภีร์', ['mage', 'cleric', 'alchemist'], { def: .2, hp: .2, mp: 1 }], quiver: ['กระบอกลูกธนู', ['archer'], { def: .3, hp: .3, mp: .2 }], buckler: ['โล่เล็ก', ['rogue', 'alchemist'], { def: .6, hp: .3, mp: .2 }] };
  for (const k in OFF) tiers28.forEach(t => { const [n, cls, f] = OFF[k], r = rarOfTheme(t), lv = lvOfTheme(t);
    add('A', { n: `${n}${THEME[t]}`, cat: 'off', slot: 'off', ot: k, cls, r, lv, def: Math.round(aScale(t) * f.def * .9 * 10) / 10, mdef: Math.round(aScale(t) * .35 * 10) / 10, hp: Math.round(hScale(t) * f.hp * .5), mp: Math.round(hScale(t) * f.mp * .25), price: price(lv, r) * .7, tier: t, imp: r >= 3 && k === 'quiver' ? { critA: 2 } : r >= 3 && k === 'tome' ? { matkP: 2 } : null }); });
  for (let t = 0; t < 40; t++) { const r = rarOfTheme(t), lv = lvOfTheme(t); add('A', { n: `ผ้าคลุม${THEME[t]}`, cat: 'cape', slot: 'cape', cls: null, r, lv, def: Math.round(aScale(t) * .3 * 10) / 10, mdef: Math.round(aScale(t) * .4 * 10) / 10, hp: Math.round(hScale(t) * .25), mp: Math.round(hScale(t) * .05), fleeF: Math.round(lv / 4), price: price(lv, r) * .6, tier: t }); }
  const ACC_STAT = ['str', 'agi', 'vit', 'int', 'dex', 'luk'];
  for (let t = 0; t < 40; t++) { const r = rarOfTheme(t), lv = lvOfTheme(t), st = ACC_STAT[t % 6];
    add('A', { n: `แหวน${THEME[t]}`, cat: 'ring', slot: 'ring', cls: null, r, lv, def: 0, hp: Math.round(hScale(t) * .12), imp: { [st]: Math.max(1, Math.round(1 + lv / 8)) }, price: price(lv, r) * .8, tier: t });
    add('A', { n: `แหวนมงคล${THEME[t]}`, cat: 'ring', slot: 'ring', cls: null, r, lv, def: 0, mp: Math.round(hScale(t) * .1), imp: { [ACC_STAT[(t + 1) % 6]]: Math.max(1, Math.round(1 + lv / 10)), [ACC_STAT[(t + 4) % 6]]: Math.max(1, Math.round(1 + lv / 10)) }, price: price(lv, r), tier: t });
    add('A', { n: `สร้อยมงคล${THEME[t]}`, cat: 'amulet', slot: 'amulet', cls: null, r, lv, def: 0, hp: Math.round(hScale(t) * .1), imp: { [ACC_STAT[(t + 2) % 6]]: Math.max(1, Math.round(1 + lv / 10)), [ACC_STAT[(t + 5) % 6]]: Math.max(1, Math.round(1 + lv / 10)) }, price: price(lv, r), tier: t });
    add('A', { n: `สร้อย${THEME[t]}`, cat: 'amulet', slot: 'amulet', cls: null, r, lv, def: 0, mp: Math.round(hScale(t) * .08), imp: { [ACC_STAT[(t + 3) % 6]]: Math.max(1, Math.round(1 + lv / 8)) }, price: price(lv, r) * .8, tier: t }); }

  /* ---------- sets (12 sets x 6 pieces, boss-dropped) ---------- */
  const SETS = {};
  const SETDEF = [['warrior', 'ชุดจอมทัพเพลิงคลั่ง', 'Berserk Warlord', 30, 4, { atkP: 8, ls: 2 }, { atkP: 18, critA: 8, hpP: 10 }], ['warrior', 'ชุดอัศวินผู้พิทักษ์', 'Bulwark Knight', 34, 4, { dr: 4, hpP: 6 }, { dr: 9, hpP: 18, vit: 10 }],
    ['mage', 'ชุดจอมเวทอัคคีพิโรธ', 'Pyre Magus', 30, 4, { matkP: 8, skillP: 6 }, { matkP: 20, skillP: 14, mpP: 10 }], ['mage', 'ชุดจอมเวทฟ้าคะนอง', 'Stormcaller', 34, 4, { cdr: 4, matkP: 6 }, { cdr: 10, matkP: 18, int: 10 }],
    ['archer', 'ชุดพรานเงาไพร', 'Shadow Ranger', 30, 4, { critA: 6, aspdP: 4 }, { critA: 16, aspdP: 10, atkP: 12 }], ['archer', 'ชุดนายพรานสายลม', 'Windwalker', 34, 4, { spdP: 6, fleeA: 12 }, { spdP: 12, fleeA: 30, dex: 10 }],
    ['cleric', 'ชุดนักบุญแสงจันทร์', 'Moon Saint', 30, 4, { healP: 10, mpRegP: 20 }, { healP: 24, mpP: 15, regen: .5 }], ['cleric', 'ชุดผู้พิพากษาสุริยัน', 'Sun Judge', 34, 4, { skillP: 6, matkP: 6 }, { skillP: 14, matkP: 16, hpP: 10 }],
    ['rogue', 'ชุดโจรราตรี', 'Night Stalker', 30, 4, { critA: 6, aspdP: 4 }, { critA: 18, aspdP: 10, ls: 2 }], ['rogue', 'ชุดนักฆ่าพิษงู', 'Venom Fang', 34, 4, { atkP: 6, hitA: 12 }, { atkP: 14, hitA: 30, skillP: 10 }],
    ['alchemist', 'ชุดนักเล่นแร่เพลิงเหนียว', 'Napalm Artisan', 30, 4, { skillP: 6, potP: 20 }, { skillP: 16, potP: 50, mpC: 0, mpc: 10 }], ['alchemist', 'ชุดวิศวกรเครื่องกล', 'Gear Engineer', 34, 4, { atkP: 5, cdr: 3 }, { atkP: 14, cdr: 9, dex: 10 }]];
  SETDEF.forEach(([c, n, en, lvB, r, b2, b6], si) => { const sid = 'set' + si, pcs = []; const wt = WT[c][0], wgt = c === 'warrior' || c === 'cleric' ? 'heavy' : c === 'mage' ? 'light' : 'medium'; SETS[sid] = { n, en, cls: c, pcs, b: { 2: b2, 4: { ...b2 }, 6: b6 } };
    const t0 = Math.round((lvB - 1) * 39 / 59) + (si % 2 ? 6 : 0), r2 = si % 2 ? 5 : 4, lv = lvOfTheme(Math.min(39, t0)), t = Math.min(39, t0);
    [['weapon', 'อาวุธ'], ['head', 'หมวก'], ['body', 'เกราะ'], ['gloves', 'ถุงมือ'], ['boots', 'รองเท้า'], ['cape', 'ผ้าคลุม']].forEach(([sl, sn]) => { const pw = sl === 'weapon' ? 1 : sl === 'body' ? 1 : sl === 'head' ? .55 : sl === 'cape' ? .3 : .35, dm = WGT[wgt][2], hm = WGT[wgt][3];
      const it = { n: `${n.replace('ชุด', sn)}`, cat: sl, slot: sl, cls: [c], r: r2, lv, set: sid, tier: t, price: price(lv, r2) * 2, imp: null };
      if (sl === 'weapon') { it.wt = wt; it.atk = Math.round(wScale(t) * 1.15); it.imp = { ...WIMP[wt] }; } else { it.def = Math.round(aScale(t) * dm * pw * 1.15 * 10) / 10; it.mdef = Math.round(aScale(t) * .6 * pw * 10) / 10; it.hp = Math.round(hScale(t) * hm * pw * 1.15); it.mp = Math.round(hScale(t) * .18 * pw); }
      pcs.push(add('S', it).id); }); });

  /* ---------- runes ---------- */
  for (const k in RUNE) RUNE[k][2].forEach((v, i) => add('R', { n: `รูน${RUNE[k][0]} ขั้น ${RANKN[i]}`, cat: 'rune', rune: k, rank: i + 1, r: Math.min(5, i), lv: 1 + i * 8, mod: { [RUNE[k][1]]: v }, price: Math.round(300 * 3 ** i), stack: true }));

  /* ---------- consumables ---------- */
  const POT = [['ยาเลือดเล็ก', 'hp', 60, 40], ['ยาเลือดกลาง', 'hp', 180, 120], ['ยาเลือดใหญ่', 'hp', 450, 300], ['ยาเลือดพิเศษ', 'hp', 1000, 700], ['ยาเลือดบริสุทธิ์', 'hp', 2200, 1500], ['ยาเลือดทิพย์', 'hp', 4500, 3200], ['ยาเลือดเทพ', 'hp', 9000, 6000], ['ยาเลือดจักรวาล', 'hp', 18000, 12000],
    ['ยาน้ำเงินเล็ก', 'mp', 30, 50], ['ยาน้ำเงินกลาง', 'mp', 90, 150], ['ยาน้ำเงินใหญ่', 'mp', 220, 380], ['ยาน้ำเงินพิเศษ', 'mp', 500, 900], ['ยาน้ำเงินบริสุทธิ์', 'mp', 1100, 2000], ['ยาน้ำเงินทิพย์', 'mp', 2400, 4200],
    ['ยาผสมเล็ก', 'both', 150, 200], ['ยาผสมกลาง', 'both', 500, 700], ['ยาผสมใหญ่', 'both', 1500, 2200], ['ยาผสมเทพ', 'both', 5000, 7500], ['ยาล้างสถานะ', 'cure', 0, 100], ['ยาชุบชีวิต', 'full', 0, 5000]];
  POT.forEach(([n, k, a, pr], i) => add('C', { n, cat: 'potion', use: { k, v: a, pct: k === 'both' ? 0 : 0 }, r: Math.min(5, Math.floor(i / 4)), lv: 1 + i * 3, price: pr, stack: true }));
  const FOODT = [['str', 'STR'], ['agi', 'AGI'], ['vit', 'VIT'], ['int', 'INT'], ['dex', 'DEX'], ['luk', 'LUK']], FD = ['ขนมปังแรง', 'ซุปบำรุง', 'เนื้อย่างพลัง'];
  FOODT.forEach(([k, n], i) => FD.forEach((f, j) => add('C', { n: `${f}${n}`, cat: 'food', use: { k: 'buff', dur: 600 + j * 600, mods: { [k]: 3 + j * 4 } }, r: j * 2, lv: 1 + j * 18, price: 400 * (j + 1) ** 2, stack: true })));
  [['ขนมหวานเสริมโจมตี', { atkP: 6 }], ['ขนมหวานเสริมเวท', { matkP: 6 }], ['น้ำผึ้งเสริมความเร็ว', { aspdP: 8 }], ['น้ำผึ้งเสริมวิ่ง', { spdP: 10 }], ['ซุปป้องกัน', { dr: 5 }], ['ซุปพลังชีวิต', { hpP: 10 }], ['ชาเพิ่มสมาธิ', { mpP: 10 }], ['ชาคืนพลัง', { mpRegP: 40 }], ['เหล้าบ้าระห่ำ', { atkP: 12, dr: -3 }], ['ไวน์โชคดี', { critA: 8, luk: 4 }],
    ['ยาฮอร์โมนนักล่า', { dropB: 15 }], ['ยาเร่งเรียนรู้', { expB: 15 }], ['ยาอัศวิน', { atkP: 10, hpP: 10 }], ['ยาจอมเวท', { matkP: 10, mpP: 10 }], ['ยานักสู้', { critA: 10, aspdP: 6 }], ['ยานักบุญ', { healP: 20, regen: .3 }]].forEach(([n, m], i) => add('C', { n, cat: 'food', use: { k: 'buff', dur: 900, mods: m }, r: 2 + (i % 3), lv: 10 + i * 3, price: 1500 + i * 400, stack: true }));
  add('C', { n: 'ผงกันแตก (กันพัง/ลดระดับ)', cat: 'scroll', use: { k: 'protect' }, r: 3, lv: 1, price: 8000, stack: true });
  add('C', { n: 'สกรอลล์กลับเมือง', cat: 'scroll', use: { k: 'town' }, r: 0, lv: 1, price: 200, stack: true });
  add('C', { n: 'สกรอลล์เพิ่ม EXP 50% (30นาที)', cat: 'scroll', use: { k: 'buff', dur: 1800, mods: { expB: 50 } }, r: 3, lv: 1, price: 6000, stack: true });
  add('C', { n: 'สกรอลล์เพิ่มดรอป 50% (30นาที)', cat: 'scroll', use: { k: 'buff', dur: 1800, mods: { dropB: 50 } }, r: 3, lv: 1, price: 6000, stack: true });
  add('C', { n: 'สกรอลล์ฟื้นฟูสเตตัส', cat: 'scroll', use: { k: 'resetstat' }, r: 4, lv: 1, price: 40000, stack: true });
  add('C', { n: 'สกรอลล์ล้างสกิล', cat: 'scroll', use: { k: 'resetskill' }, r: 4, lv: 1, price: 40000, stack: true });
  add('C', { n: 'ตั๋วขยายกระเป๋า +10 ช่อง', cat: 'scroll', use: { k: 'bag', v: 10 }, r: 2, lv: 1, price: 20000, stack: true });
  add('C', { n: 'สกรอลล์เจาะช่องรูน', cat: 'scroll', use: { k: 'socket' }, r: 4, lv: 1, price: 60000, stack: true });
  add('C', { n: 'สกรอลล์รีโรลออปชั่น', cat: 'scroll', use: { k: 'reroll' }, r: 4, lv: 1, price: 30000, stack: true });
  for (let i = 0; i < 6; i++) add('C', { n: `กล่องอุปกรณ์${RAR[i].n}`, cat: 'box', use: { k: 'gearbox', rar: i }, r: i, lv: 1 + i * 8, price: 1000 * 4 ** i, stack: true });
  for (let i = 0; i < 3; i++) add('C', { n: `กล่องรูน ขั้น ${RANKN[i * 2]}-${RANKN[i * 2 + 1]}`, cat: 'box', use: { k: 'runebox', rank: i * 2 + 1 }, r: i * 2, lv: 1 + i * 16, price: 3000 * 5 ** i, stack: true });
  /* refine stones: 6 grades */
  ['หินตีบวกขั้นต้น', 'หินตีบวกกลาง', 'หินตีบวกสูง', 'หินตีบวกเลิศ', 'หินตีบวกตำนาน', 'หินตีบวกเทพ'].forEach((n, i) => add('E', { n, cat: 'stone', grade: i + 1, r: i, lv: 1, price: 150 * 3 ** i, stack: true }));

  /* ---------- generic gathering materials ---------- */
  const GAT = { แร่: ['ทองแดง', 'ดีบุก', 'เหล็ก', 'เงิน', 'ทองคำ', 'ไมธริล', 'ออริคาลคัม', 'ดาวตก', 'เอเทอร์', 'เอ็กไลป์ส'], สมุนไพร: ['ใบสด', 'รากไม้', 'ดอกหอม', 'เห็ดพิษ', 'ใบจันทรา', 'ผลสุริยัน', 'หญ้าพายุ', 'ดอกน้ำแข็ง', 'ตะไคร่วิญญาณ', 'ผลเอเทอร์'], ไม้: ['ไม้โอ๊ค', 'ไม้เมเปิล', 'ไม้ดำ', 'ไม้โบราณ', 'ไม้เทพ', 'ไม้แข็ง'], อัญมณี: ['ควอตซ์', 'โอปอล', 'ทับทิม', 'ไพลิน', 'มรกต', 'อเมทิสต์', 'เพชร', 'หินจันทรา', 'หินสุริยัน', 'หินเอ็กไลป์ส'], ผ้า: ['ผ้าฝ้าย', 'ผ้าไหม', 'ผ้าเงา', 'ผ้าเวท', 'ผ้าเทวา', 'ด้ายมังกร'], หนัง: ['หนังกระต่าย', 'หนังหมาป่า', 'หนังหมี', 'หนังงู', 'หนังมังกร', 'หนังเงามืด'], แก่น: ['แก่นไฟ', 'แก่นน้ำแข็ง', 'แก่นสายฟ้า', 'แก่นดิน', 'แก่นแสง', 'แก่นมืด', 'แก่นลม', 'แก่นพิษ', 'แก่นวิญญาณ', 'แก่นจักรวาล'] };
  for (const g in GAT) GAT[g].forEach((n, i) => add('M', { n: `${g}${n}`, cat: 'mat', grp: g, r: Math.min(5, Math.floor(i / 2)), lv: 1 + i * 6, price: 20 + i * i * 25, stack: true }));

  /* ---------- monster-derived items (cards + 3 drop materials each). call ITM.reg(MON) once monsters exist ---------- */
  const MATSUF = ['เขี้ยว', 'กรงเล็บ', 'เกล็ด', 'หนัง', 'ขน', 'เศษกระดูก', 'ผลึก', 'ของเหลว', 'ปีก', 'หัวใจ', 'ตา', 'เปลือก'];
  function reg(MON) {
    for (const k in MON) { const m = MON[k]; if (m.mats) continue; m.mats = []; const base = m.n.replace(/\s*\(.*\)/, '');
      for (let i = 0; i < (m.boss ? 4 : 3); i++) { const o = add('M', { n: `${MATSUF[(k.length * 7 + i * 5 + m.lv) % MATSUF.length]}${base}`, cat: 'mat', grp: 'drop', mon: k, r: m.boss ? 4 : clamp(Math.floor(m.lv / 14), 0, 3), lv: m.lv, price: Math.round(10 + m.lv * (6 + i * 5) * (m.boss ? 4 : 1)), stack: true, chance: i === 0 ? .5 : i === 1 ? .22 : .06 }); m.mats.push(o.id); }
      add('K', { n: `การ์ด${base}`, cat: 'card', mon: k, r: m.boss ? 5 : clamp(Math.floor(m.lv / 14), 0, 4), lv: m.lv, price: 0, noBag: true }); }
  }

  /* ---------- instances ---------- */
  const mk = (id, o) => { const d = DB[id]; const it = { id, enh: 0, pity: 0 }; if (d.stack) { it.qty = 1; return Object.assign(it, o); }
    if (EQ.includes(d.slot)) { const rr = RAR[d.r]; it.aff = []; for (let i = 0; i < rr.aff; i++) { const a = rollAff(d.lv, it.aff.map(x => x.k)); it.aff.push(a); } it.sock = Array(rr.sock + (Math.random() < .08 && d.r >= 2 ? 1 : 0)).fill(null); }
    return Object.assign(it, o); };
  /* total effective stats of one equipment instance (enhancement, affixes, runes, implicit) */
  function eff(it) {
    const d = DB[it.id], e = it.enh | 0, mods = {}, addm = (k, v) => { mods[k] = (mods[k] || 0) + v; };
    if (d.imp) for (const k in d.imp) addm(k, d.imp[k]); (it.aff || []).forEach(a => addm(a.k, a.v)); (it.sock || []).forEach(rk => { if (rk) { const r = DB[rk]; for (const k in r.mod) addm(k, r.mod[k]); } });
    const wm = 1 + .07 * e + (e > 10 ? .06 * (e - 10) : 0), am = 1 + .08 * e + (e > 10 ? .04 * (e - 10) : 0);
    const out = { atk: d.atk ? d.atk * wm + (mods.atkF || 0) : 0, def: d.def != null ? d.def * am + (mods.defF || 0) + (e ? e * .6 : 0) : 0, mdef: (d.mdef || 0) * am, hp: (d.hp || 0) * (1 + .1 * e) + (mods.hpF || 0), mp: (d.mp || 0) * (1 + .06 * e) + (mods.mpF || 0), flee: d.fleeF || 0, mods };
    delete mods.atkF; delete mods.defF; delete mods.hpF; delete mods.mpF; return out;
  }
  function setBonus(ids) { const cnt = {}, mods = {}, act = []; ids.forEach(id => { const s = DB[id] && DB[id].set; if (s) cnt[s] = (cnt[s] || 0) + 1; });
    for (const s in cnt) { const S = SETS[s]; [2, 4, 6].forEach(n => { if (cnt[s] >= n) { const b = S.b[n]; act.push(`${S.n} (${n})`); for (const k in b) mods[k] = (mods[k] || 0) + (n === 4 ? b[k] * .7 : b[k]); } }); }
    return { mods, act, cnt }; }
  const nameOf = it => { const d = DB[it.id]; return `${d.n}${it.enh ? ' +' + it.enh : ''}${it.qty > 1 ? ' ×' + it.qty : ''}`; };
  /* ---------- refining (+0 .. +20) ---------- */
  const REF = [100, 100, 100, 100, 100, 90, 80, 70, 60, 50, 42, 35, 30, 25, 20, 16, 12, 9, 7, 5];   // success % for enh -> enh+1
  const refRate = it => clamp(REF[it.enh] + Math.min(20, (it.pity || 0) * 3), 1, 100);
  const breakP = e => e < 10 ? 0 : Math.min(40, 6 + (e - 10) * 3.5);   // chance (%) the item shatters on failure
  const refStone = it => Math.min(6, 1 + Math.floor(it.enh / 4));       // stone grade needed
  const refCost = it => { const d = DB[it.id]; return Math.round(Math.max(100, d.price * .06) * (it.enh + 1) ** 1.35); };
  const runeMerge = (r1) => { const d = DB[r1]; if (!d || d.rank >= 6) return null; return ORDER.find(i => DB[i].rune === d.rune && DB[i].rank === d.rank + 1); };
  const runeOf = (k, rank) => ORDER.find(i => DB[i].rune === k && DB[i].rank === rank);
  /* ---------- drops ---------- */
  const byLv = {}; // candidate pools built lazily
  function pool(slotKinds, lv, cls) { return ORDER.filter(id => { const d = DB[id]; return !d.set && (d.slot && EQ.includes(d.slot) || d.slot === 'ring2') && d.lv <= lv + 3 && d.lv >= lv - 9 && (!d.cls || !cls || d.cls.includes(cls) || Math.random() < .25); }); }
  function rollGear(lv, cls, minR) { const P = pool(null, lv, cls).filter(id => DB[id].r >= (minR || 0)); if (!P.length) return null; const w = P.map(id => 1 / (1 + (lv - DB[id].lv) * .25 + Math.abs(DB[id].r - Math.floor(lv / 12)) * .5)); let t = w.reduce((a, b) => a + b, 0), r = Math.random() * t; for (let i = 0; i < P.length; i++) { r -= w[i]; if (r <= 0) return mk(P[i]); } return mk(P[0]); }
  const matIds = k => (window.ITM && DB) ? ORDER.filter(i => DB[i].mon === k && DB[i].cat === 'mat') : [];
  function drops(mon, key, boost, cls) { // returns list of instances
    const out = [], b = 1 + boost; const lv = mon.lv;
    (mon.mats || []).forEach(id => { if (Math.random() < DB[id].chance * b * (mon.boss ? 1.6 : 1)) out.push(mk(id, { qty: mon.boss ? ri(1, 3) : 1 })); });
    if (Math.random() < .07 * b) { const ps = ORDER.filter(i => DB[i].cat === 'potion' && DB[i].lv <= lv && DB[i].lv >= lv - 18 && DB[i].use.k !== 'full' && DB[i].use.k !== 'cure'); if (ps.length) out.push(mk(pick(ps), { qty: ri(1, 3) })); }
    if (Math.random() < .018 * b) { const g = rollGear(lv, cls); if (g) out.push(g); }
    if (Math.random() < .012 * b) { const rk = clamp(Math.floor(lv / 14), 0, 5) + 1 - (Math.random() < .5 ? 1 : 0); const rid = runeOf(pick(Object.keys(RUNE)), clamp(rk, 1, 6)); if (rid) out.push(mk(rid, { qty: 1 })); }
    if (Math.random() < .03 * b) { const ss = ORDER.filter(i => DB[i].cat === 'stone' && DB[i].grade <= 1 + Math.floor(lv / 14)); out.push(mk(pick(ss), { qty: 1 })); }
    if (Math.random() < .05 * b) { const gs = ORDER.filter(i => DB[i].grp && DB[i].grp !== 'drop' && DB[i].lv <= lv + 6 && DB[i].lv >= lv - 18); if (gs.length) out.push(mk(pick(gs), { qty: ri(1, 2) })); }
    if (mon.boss) { const g = rollGear(lv, cls, 2); if (g && Math.random() < .5) out.push(g); const sets = ORDER.filter(i => DB[i].set && DB[i].lv <= lv + 8 && DB[i].lv >= lv - 12); if (sets.length && Math.random() < .12 * b) out.push(mk(pick(sets))); const bx = ORDER.find(i => DB[i].use && DB[i].use.k === 'gearbox' && DB[i].use.rar === clamp(Math.floor(lv / 12) + 1, 1, 5)); if (bx) out.push(mk(bx, { qty: 1 })); }
    return out;
  }
  const count = () => ORDER.length;
  window.ITM = { DB, ORDER, RAR, CAT, EQ, SLOTN, AFF, fmtAff, rollAff, RUNE, RANKN, SETS, mk, eff, setBonus, nameOf, REF, refRate, breakP, refStone, refCost, runeMerge, runeOf, drops, reg, rollGear, count, CLASSES,
    byCat: c => ORDER.filter(i => DB[i].cat === c), summary() { const o = {}; ORDER.forEach(i => { o[DB[i].cat] = (o[DB[i].cat] || 0) + 1; }); return o; } };
})();
