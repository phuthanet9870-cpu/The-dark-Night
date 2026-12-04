/* Eclipse Frontier — high-detail character sprite sheets (procedural pixel art)
   Each character: 24x34 px body (≈2x the old 16x16 detail), 3-tone shading, hair/eyes/armor/accessories,
   4 animation frames (idle, walk-A, idle, walk-B). Generated at load, so no binary assets are needed;
   export with window.EFS.exportSheet() to get a PNG sprite sheet. */
(function () {
  const W = 24, H = 38, OY = 9, FW = W + 2, FH = H + 2, OUT = '#1a1226';
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  // 4-tone ramp with hue shift (warm highlights, cool shadows)
  const ramp = c => { const a = hex(c); return { h: rgb([a[0] + (255 - a[0]) * .5, a[1] + (255 - a[1]) * .48, a[2] + (255 - a[2]) * .42]), l: rgb([a[0] + (255 - a[0]) * .24, a[1] + (255 - a[1]) * .22, a[2] + (255 - a[2]) * .2]), m: c, d: rgb([a[0] * .68, a[1] * .66, a[2] * .76 + 6]), x: rgb([a[0] * .44, a[1] * .42, a[2] * .55 + 10]) }; };

  function outline(c) {
    const w = c.width, h = c.height, g = c.getContext('2d'), d = g.getImageData(0, 0, w, h).data;
    const a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    g.fillStyle = OUT;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x + 1, y) || a(x - 1, y) || a(x, y + 1) || a(x, y - 1))) g.fillRect(x, y, 1, 1);
    return c;
  }

  /* ---- look definitions (extends LOOKS from game.js: h=hair colour, o=outfit colour) ---- */
  const DEF = { skin: '#f4cfa6', eye: '#3a5fb0', hair: 'short', pants: null, boots: '#5a3a22', belt: '#4a2f18', trim: '#d9b14a', acc: null };
  const X = {
    novice: { hair: 'short', trim: '#8a6a3a', acc: 'scarf', scarf: '#c9a14a', eye: '#4a7a3a' },
    swordsman: { hair: 'spiky', trim: '#f0cf6a', acc: 'headband', band: '#c8323a', plate: '#aeb6c6', pads: '#aeb6c6', boots: '#3b2a22', eye: '#8a2e2e', pants: '#4a2a2a' },
    mage: { h: '#d86aa8', hair: 'long', trim: '#e6c84a', acc: 'hat', hat: '#5a3fb5', robe: true, eye: '#7a4fd0', star: true },
    archer: { hair: 'pony', trim: '#d8c27a', acc: 'cap', hat: '#2f8f4e', feather: '#e8e8e8', quiver: true, eye: '#2f8f4e', boots: '#6a4a2a', pants: '#5a4a2a' },
    acolyte: { hair: 'short', trim: '#e6c84a', acc: 'hood', hood: '#f2f2f2', robe: true, cross: '#d9b14a', eye: '#6a9ad0', boots: '#8a6a3a' },
    thief: { hair: 'short', trim: '#c23a4a', acc: 'hood', hood: '#3d3d4a', mask: '#2d2d38', belt2: '#c23a4a', eye: '#e8d04a', pants: '#2d2d38', boots: '#222' },
    knight: { hair: 'short', trim: '#e6c84a', acc: 'helm', helm: '#aab2c4', plume: '#c8323a', plate: '#aab2c4', pads: '#aab2c4', cape: '#8b2e2e', boots: '#555c6c', pants: '#444a5a', eye: '#2f5fa0' },
    wizard: { h: '#c4cce8', hair: 'long', trim: '#f0d060', acc: 'hat', hat: '#243a8f', tall: true, robe: true, cape: '#1b2a6f', eye: '#e8d04a', star: true },
    hunter: { hair: 'pony', trim: '#c9a050', acc: 'cap', hat: '#4a6a2a', feather: '#c8323a', quiver: true, cape: '#3d5a24', fur: '#e8dcc0', eye: '#2f8f4e', boots: '#4a3622', pants: '#4a3a24' },
    priest: { hair: 'short', trim: '#f0d060', acc: 'mitre', hood: '#fff6d8', robe: true, cross: '#c9a14a', halo: true, eye: '#d0a030', stole: '#c8323a', boots: '#b89a5a' },
    assassin: { hair: 'spiky', trim: '#b02a3a', acc: 'hood', hood: '#1f1f28', mask: '#15151c', belt2: '#b02a3a', cross2: true, scarf: '#b02a3a', eye: '#ff4a4a', pants: '#1f1f28', boots: '#15151c' },
    warrior: { hair: 'spiky', trim: '#f0cf6a', acc: 'headband', band: '#c8323a', plate: '#aeb6c6', pads: '#aeb6c6', boots: '#3b2a22', eye: '#8a2e2e', pants: '#4a2a2a', cape: '#7a2020' },
    cleric: { hair: 'short', trim: '#e6c84a', acc: 'hood', hood: '#f2f2f2', robe: true, cross: '#d9b14a', eye: '#6a9ad0', boots: '#8a6a3a', stole: '#4a7ad0' },
    rogue: { hair: 'short', trim: '#c23a4a', acc: 'hood', hood: '#3d3d4a', mask: '#2d2d38', belt2: '#c23a4a', eye: '#e8d04a', pants: '#2d2d38', boots: '#222', scarf: '#c23a4a' },
    alchemist: { hair: 'spiky', trim: '#7ad0a0', acc: 'goggles', band: '#6a4a2a', apron: '#e8e0c8', eye: '#3fc08a', pants: '#4a3a5a', boots: '#4a3622', belt2: '#d9b14a' },
    npc1: { hair: 'short', acc: 'cap', hat: '#8a5a2a', apron: '#f0e6d0', eye: '#4a4a4a' },
    npc2: { hair: 'bald', apron: '#6a6a74', beard: '#8a5a2a', pads: '#777', eye: '#333' },
    npc3: { hair: 'spiky', acc: 'headband', band: '#2b6cb0', eye: '#2b6cb0', plate: '#8a93a8' },
    npc4: { hair: 'long', acc: 'cap', hat: '#d4a017', trim: '#fff0a0', eye: '#8a5a22' },
    npc5: { hair: 'pony', robe: true, trim: '#c9a14a', acc: 'hood', hood: '#ffffff', cross: '#c9a14a', eye: '#6a9ad0' },
    b1: { hair: 'spiky', acc: 'headband', band: '#e0e0e0', plate: '#b0b0c0' }, b2: { hair: 'long', acc: 'hat', hat: '#2c7a7b', robe: true }, b3: { hair: 'pony', acc: 'hood', hood: '#4a5568', mask: '#333' },
  };

  function drawHumanFrame(o, frame) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y + OY, w, h); };
    const P = (x, y, col) => R(x, y, 1, 1, col);
    // shaded block: highlight left+top, shadow right+bottom
    const SR = (x, y, w, h, r) => { R(x, y, w, h, r.m); R(x, y, 1, h, r.l); R(x, y, w, 1, r.l); R(x + w - 1, y, 1, h, r.d); R(x, y + h - 1, w, 1, r.d); if (w > 3) R(x + w - 2, y + 1, 1, h - 2, r.d); P(x, y, r.h); };
    const hairR = ramp(o.h), skin = ramp(o.skin), out = ramp(o.o), boots = ramp(o.boots), trim = ramp(o.trim), pants = ramp(o.pants || ramp(o.o).d);
    const swing = frame === 1 ? 1 : frame === 3 ? -1 : 0; // arm swing
    const lift = frame === 1 ? 1 : 0, lift2 = frame === 3 ? 1 : 0; // leg lift

    /* ---------- back layer ---------- */
    if (o.cape) { const cp = ramp(o.cape); SR(4, 13, 16, 14 + (o.robe ? 1 : 0), cp); R(4, 26, 16, 1, trim.m); }
    if (o.quiver) { SR(17, 10, 3, 10, ramp('#7a4a22')); P(17, 9, '#e8e8e8'); P(18, 8, '#c8323a'); P(19, 9, '#e8e8e8'); P(19, 8, '#c8323a'); }
    if (o.hair === 'long') { SR(4, 6, 16, 14, hairR); }
    if (o.hair === 'pony') { SR(18, 6, 3, 9, hairR); P(19, 15, hairR.d); R(17, 6, 2, 2, trim.m); }
    if (o.acc === 'hood' && !o.mask) { /* hood drape behind */ }
    if (o.acc === 'hood') { const hd = ramp(o.hood); SR(4, 5, 16, 11, hd); }
    if (o.scarf && o.acc !== 'hood') { /* tail behind */ }

    /* ---------- legs ---------- */
    if (!o.robe) {
      SR(8, 22 + lift, 4, 5 - lift, pants); SR(12, 22 + lift2, 4, 5 - lift2, pants);
    } else { R(9, 24, 6, 3, pants.d); }
    // boots
    SR(7, 26 + lift * 0 - lift, 5, 3 + lift, boots); SR(12, 26 - lift2, 5, 3 + lift2, boots);
    P(8, 26 - lift, boots.h); P(13, 26 - lift2, boots.h);

    /* ---------- torso ---------- */
    SR(6, 13, 12, 9, out);
    if (o.robe) { SR(5, 20, 14, 7, out); R(5, 26, 14, 1, trim.m); R(5, 26, 14, 1, trim.m); R(12, 20, 1, 7, out.d); for (let i = 0; i < 5; i++) P(7 + i * 3, 25, out.d); }
    if (o.plate) { const pl = ramp(o.plate); SR(7, 14, 10, 6, pl); R(11, 14, 2, 6, pl.l); P(11, 15, pl.h); R(7, 19, 10, 1, pl.d); }
    if (o.apron) { SR(8, 15, 8, 8, ramp(o.apron)); R(8, 15, 8, 1, ramp(o.apron).d); }
    if (o.cross) { R(11, 15, 2, 5, ramp(o.cross).m); R(9, 16, 6, 2, ramp(o.cross).m); R(11, 15, 1, 5, ramp(o.cross).h); }
    if (o.stole) { SR(10, 13, 4, 14, ramp(o.stole)); R(10, 13, 4, 1, trim.m); }
    if (o.cross2) { for (let i = 0; i < 8; i++) { P(7 + i, 13 + i, trim.m); P(16 - i, 13 + i, trim.d); } }
    if (!o.robe) { R(6, 19, 12, 2, ramp(o.belt).m); R(6, 19, 12, 1, ramp(o.belt).l); R(11, 19, 2, 2, ramp('#d9b14a').h); P(11, 19, '#fff6c0'); if (o.belt2) R(6, 20, 12, 1, ramp(o.belt2).m); }
    else { R(6, 19, 12, 1, trim.m); }
    // collar / trim
    R(9, 13, 6, 1, trim.l);
    if (o.fur) { SR(5, 12, 14, 3, ramp(o.fur)); for (let i = 0; i < 7; i++) P(5 + i * 2, 15, ramp(o.fur).d); }
    if (o.scarf && o.acc !== 'hood') { SR(8, 12, 8, 2, ramp(o.scarf)); SR(15, 13, 3, 6, ramp(o.scarf)); }
    // neck
    R(10, 12, 4, 1, skin.d);

    /* ---------- arms ---------- */
    const sl = o.robe ? out : out; const aL = 14 + swing, aR = 14 - swing;
    SR(3, aL, 3, 6, sl); SR(18, aR, 3, 6, sl);
    R(3, aL + 5, 3, 1, trim.m); R(18, aR + 5, 3, 1, trim.m);
    SR(3, aL + 6, 3, 3, skin); SR(18, aR + 6, 3, 3, skin);
    if (o.pads) { const pd = ramp(o.pads); SR(2, 12, 5, 3, pd); SR(17, 12, 5, 3, pd); P(3, 12, pd.h); P(18, 12, pd.h); }

    /* ---------- head ---------- */
    const rows = [[8, 15], [6, 17], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [6, 17], [7, 16], [9, 14]];
    rows.forEach((r, i) => R(r[0], 1 + i, r[1] - r[0] + 1, 1, skin.m));
    rows.forEach((r, i) => { P(r[1], 1 + i, skin.d); if (i > 2) P(r[0], 1 + i, skin.l); });
    R(9, 11, 6, 1, skin.d);
    // hair (front)
    const hr = hairR;
    if (o.hair !== 'bald') {
      R(8, 1, 8, 1, hr.m); R(6, 2, 12, 1, hr.m); R(5, 3, 14, 1, hr.m); R(5, 4, 14, 1, hr.m);
      R(9, 2, 5, 1, hr.h); R(7, 3, 4, 1, hr.l); R(12, 3, 2, 1, hr.l); R(15, 3, 3, 1, hr.d); R(6, 4, 12, 1, hr.d); R(17, 2, 1, 1, hr.d);
      // fringe teeth
      [5, 8, 10, 13, 16].forEach(x => { R(x, 5, 2, 1, hr.m); P(x, 5, hr.l); }); R(5, 5, 1, 4, hr.m); R(18, 5, 1, 4, hr.d); R(5, 5, 1, 1, hr.l);
      if (o.hair === 'spiky') { [[7, 0], [10, -1], [13, 0], [16, 0], [6, 1], [17, 1]].forEach(([x, y]) => { R(x, y, 2, 2, hr.m); P(x, y, hr.l); }); P(10, -2, hr.m); P(11, -2, hr.l); }
      if (o.hair === 'long') { R(4, 5, 2, 12, hr.m); R(18, 5, 2, 12, hr.d); R(4, 5, 1, 12, hr.l); }
      if (o.hair === 'pony') { R(18, 4, 2, 3, hr.d); }
      if (o.hair === 'short') { P(4, 6, hr.d); P(19, 6, hr.d); }
    }
    // face
    R(8, 6, 2, 1, hr.d); R(14, 6, 2, 1, hr.d); // brows
    const eye = ramp(o.eye);
    R(8, 7, 2, 1, '#2a1f33'); R(8, 8, 2, 1, eye.m); R(14, 7, 2, 1, '#2a1f33'); R(14, 8, 2, 1, eye.m);
    P(8, 7, '#fff'); P(14, 7, '#fff'); P(9, 8, eye.h); P(15, 8, eye.h);
    P(12, 9, skin.d); R(7, 9, 2, 1, '#f0a0a0'); R(15, 9, 2, 1, '#f0a0a0');
    R(11, 10, 2, 1, '#b04a4a');
    if (o.beard) { const bd = ramp(o.beard); R(7, 9, 10, 2, bd.m); R(8, 11, 8, 2, bd.m); R(10, 13, 4, 1, bd.d); R(9, 10, 6, 1, bd.d); R(11, 10, 2, 1, '#b04a4a'); }
    if (o.mask) { const mk = ramp(o.mask); R(6, 9, 12, 3, mk.m); R(6, 9, 12, 1, mk.l); R(6, 11, 12, 1, mk.d); R(9, 12, 6, 1, mk.d); P(6, 9, mk.h); }

    /* ---------- headgear ---------- */
    if (o.acc === 'headband') { const b = ramp(o.band); R(5, 4, 14, 2, b.m); R(5, 4, 14, 1, b.l); R(5, 5, 14, 1, b.d); R(19, 4, 4, 2, b.m); R(21, 6, 2, 3, b.d); R(20, 3, 2, 1, b.l); R(11, 4, 2, 2, trim.l); }
    if (o.acc === 'goggles') { const b = ramp(o.band); R(5, 4, 14, 2, b.m); R(5, 4, 14, 1, b.l); R(6, 2, 5, 3, '#9ad8c8'); R(13, 2, 5, 3, '#9ad8c8'); R(6, 2, 5, 1, '#e8fff8'); R(13, 2, 5, 1, '#e8fff8'); R(5, 2, 1, 3, trim.d); R(11, 3, 2, 1, trim.d); R(18, 2, 1, 3, trim.d); P(7, 3, '#fff'); P(14, 3, '#fff'); }
    if (o.acc === 'hat') {
      const ht = ramp(o.hat), tall = o.tall;
      SR(3, 3, 18, 2, ht); R(3, 4, 18, 1, ht.d); R(6, 2, 12, 1, ht.m); R(7, 1, 10, 1, ht.m); R(8, 0, 8, 1, ht.m); R(9, -1, 6, 1, ht.m); R(10, -2, 4, 1, ht.m);
      if (tall) { R(10, -3, 3, 1, ht.m); R(11, -4, 3, 1, ht.d); R(12, -5, 2, 1, ht.d); }
      else { R(11, -3, 3, 1, ht.d); R(13, -4, 2, 1, ht.d); }
      R(6, 2, 12, 1, trim.m); P(7, 2, trim.h); R(7, 1, 1, 3, ht.l);
      if (o.star) { P(12, tall ? -1 : 0, '#fff6a0'); R(11, tall ? 0 : 1, 3, 1, '#ffe066'); P(12, tall ? 1 : 2, '#ffe066'); }
    }
    if (o.acc === 'cap') {
      const ht = ramp(o.hat); R(5, 1, 14, 1, ht.m); SR(5, 1, 14, 3, ht); R(4, 3, 16, 2, ht.m); R(4, 4, 16, 1, ht.d); R(4, 3, 16, 1, ht.l);
      if (o.feather) { const f = ramp(o.feather); R(17, -2, 2, 5, f.m); P(18, -3, f.l); P(19, -1, f.d); P(17, 2, f.d); P(18, 3, '#fff'); }
    }
    if (o.acc === 'hood') {
      const hd = ramp(o.hood); R(4, 0, 16, 1, 'rgba(0,0,0,0)');
      SR(4, 1, 16, 4, hd); R(5, 0, 14, 1, hd.m); R(7, -1, 10, 1, hd.m); R(8, -2, 8, 1, hd.m);
      R(4, 5, 3, 5, hd.m); R(17, 5, 3, 5, hd.d); R(4, 5, 1, 5, hd.l);
      R(7, 5, 10, 1, hd.d); // shadow under hood edge
      if (o.trim) { R(5, 4, 14, 1, trim.m); }
      // eyes shadowed slightly
      if (o.mask) { R(8, 6, 8, 1, '#00000055'); }
    }
    if (o.acc === 'helm') {
      const hm = ramp(o.helm), pl = ramp(o.plume); SR(4, 0, 16, 5, hm); R(6, -1, 12, 1, hm.m); R(8, -2, 8, 1, hm.l);
      R(4, 4, 16, 1, hm.d); R(4, 5, 3, 5, hm.m); R(4, 5, 1, 5, hm.l); R(17, 5, 3, 5, hm.d); R(11, 0, 2, 5, hm.l); // nose guard & cheek guards
      R(9, 5, 6, 1, '#1f2230'); P(11, -2, trim.h); R(11, -5, 3, 3, pl.m); R(12, -6, 3, 2, pl.l); R(13, -4, 3, 2, pl.d); R(14, -3, 2, 3, pl.d);
    }
    if (o.acc === 'mitre') {
      const hd = ramp(o.hood); SR(6, -1, 12, 6, hd); R(8, -3, 8, 2, hd.m); R(10, -4, 4, 1, hd.m); R(6, 3, 12, 2, trim.m); R(11, -3, 2, 5, ramp(o.cross).m); R(10, -1, 4, 1, ramp(o.cross).m);
      R(4, 5, 2, 7, hd.m); R(18, 5, 2, 7, hd.d); P(4, 5, hd.l);
    }
    if (o.halo) { R(8, -7, 8, 1, '#ffe066'); P(7, -6, '#ffe066'); P(16, -6, '#ffe066'); R(8, -5, 8, 1, '#c9a14a'); R(9, -6, 6, 1, 'rgba(255,240,160,.35)'); }
    return c;
  }

  const SHEETS = {}, FRAMES = {};
  function build(k, look) {
    const o = Object.assign({}, DEF, { h: look.h, o: look.o }, X[k] || {});
    const sh = document.createElement('canvas'); sh.width = FW * 4; sh.height = FH; const sg = sh.getContext('2d'); FRAMES[k] = [];
    for (let f = 0; f < 4; f++) {
      const fr = document.createElement('canvas'); fr.width = FW; fr.height = FH; const fg = fr.getContext('2d');
      fg.drawImage(drawHumanFrame(o, f), 1, 1); outline(fr); FRAMES[k].push(fr); sg.drawImage(fr, f * FW, 0);
    }
    SHEETS[k] = sh; return sh;
  }

  /* ---- weapons (18x18, grip at lower-left) ---- */
  function weapon(type) {
    const c = document.createElement('canvas'); c.width = 18; c.height = 18; const g = c.getContext('2d');
    const P = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    const L = (x0, y0, x1, y1, cols) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); cols.forEach(([dx, dy, col]) => P(x + dx, y + dy, col)); } };
    const steel = ramp('#c8d0e0'), wood = ramp('#8b5a2b'), gold = ramp('#e6c84a');
    if (type === 'sword' || type === 'novw') {
      const s = type === 'novw' ? ramp('#b0b8c8') : steel, len = type === 'novw' ? 7 : 11;
      L(15, 15 - len - 1 + 2, 6 + (11 - len) * 0, 10 + 0, [[0, 0, s.l], [1, 0, s.m], [0, 1, s.d]]); // blade
      L(16, 1, 7, 10, [[-1, 0, s.h]]);
      L(5, 8, 10, 13, [[0, 0, gold.m], [1, 0, gold.l]]); // guard (perp)
      L(6, 11, 3, 14, [[0, 0, wood.m], [1, 0, wood.d]]); P(2, 15, gold.m); P(2, 16, gold.d);
    } else if (type === 'dagger') {
      L(14, 3, 8, 9, [[0, 0, steel.l], [1, 0, steel.m], [0, 1, steel.d]]); L(7, 8, 11, 12, [[0, 0, gold.m]]); L(7, 11, 4, 14, [[0, 0, '#3a2a1a'], [1, 0, '#22180f']]); P(3, 15, gold.m);
    } else if (type === 'staff') {
      L(4, 16, 12, 5, [[0, 0, wood.m], [1, 0, wood.d], [-1, 0, wood.l]]); // shaft
      const o = ramp('#f687b3'); [[12, 2], [13, 2], [12, 3], [13, 3], [11, 3], [14, 3], [12, 1], [13, 4], [12, 4]].forEach(([x, y]) => P(x, y, o.m)); P(12, 2, '#fff'); P(13, 3, o.d); P(11, 3, o.d); P(14, 3, o.d); P(12, 1, o.l); P(12, 4, o.d); P(13, 4, o.d);
      L(10, 6, 14, 5, [[0, 0, gold.m]]); P(10, 6, gold.l);
    } else if (type === 'mace') {
      L(4, 16, 11, 8, [[0, 0, wood.m], [1, 0, wood.d]]);
      for (let y = 2; y < 8; y++) for (let x = 9; x < 15; x++) if ((x - 11.5) ** 2 + (y - 5) ** 2 < 9) P(x, y, gold.m); P(10, 3, gold.h); P(11, 3, gold.l); P(13, 6, gold.d); P(12, 7, gold.d); P(12, 5, '#fff3b0');
      P(11, 1, gold.l); P(15, 5, gold.d);
    } else if (type === 'flask') {
      L(3, 16, 8, 11, [[0, 0, '#3a2a1a'], [1, 0, '#22180f']]);
      for (let y = 4; y < 12; y++) for (let x = 7; x < 16; x++) if ((x - 11.5) ** 2 + (y - 9) ** 2 < 14) P(x, y, y > 8 ? '#5ad08a' : '#cfe8f0'); P(10, 6, '#fff'); P(9, 8, '#e8fff8'); P(13, 10, '#2f9f5a'); P(11, 3, '#8b5a2b'); P(12, 3, '#8b5a2b'); P(11, 2, '#c8a060'); P(12, 2, '#c8a060');
    } else if (type === 'bow') {
      const bw = ramp('#c68642');
      for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI, x = Math.round(5 + Math.sin(t) * 7), y = Math.round(2 + i); P(x, y, bw.m); P(x + 1, y, bw.d); P(x - 1, y, bw.l); }
      for (let y = 2; y <= 16; y++) P(5, y, '#f0f0f0'); P(11, 9, gold.l); L(5, 9, 15, 9, [[0, 0, '#c0c0c0']]); P(16, 9, '#fff'); P(15, 8, '#c8323a'); P(15, 10, '#c8323a');
    }
    return outline(c);
  }

  const WEAPONS = {}; ['sword', 'novw', 'dagger', 'staff', 'mace', 'bow', 'flask'].forEach(t => WEAPONS[t] = weapon(t));

  window.EFS = {
    FW, FH, build, WEAPONS, sheets: SHEETS, frames: FRAMES,
    exportSheet(keys, scale = 1) { // returns a PNG data URL of the full character sprite sheet (rows = characters, cols = 4 frames)
      const ks = keys || Object.keys(SHEETS); const c = document.createElement('canvas'); c.width = FW * 4 * scale; c.height = FH * ks.length * scale; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      ks.forEach((k, i) => g.drawImage(SHEETS[k], 0, i * FH * scale, FW * 4 * scale, FH * scale)); return c.toDataURL('image/png');
    },
  };
})();
