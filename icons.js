/* Eclipse Frontier — original pixel-art icon set (procedural, 16x16, drawn from scratch with rect/line/circle primitives).
   No emoji, no external images. API:
     ICO.url(name, tint?)  -> data URL (cached)       ICO.h(name, tint?) -> '<i class="pi" ...>' HTML
     ICO.hydrate(root)     -> fills <i class="pi" data-i="name">           ICO.names -> list of glyph names
   tint = optional hex colour that recolours the glyph's main palette (used to make skill variants). */
(function () {
  const S = 16, OUT = '#14101e';
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return rgb(x.map((v, i) => v + (y[i] - v) * t)); };
  const rp = c => ({ h: mix(c, '#ffffff', .62), l: mix(c, '#ffffff', .3), m: c, d: mix(c, '#1a1030', .35), k: mix(c, '#1a1030', .62) });
  const P = {
    gold: rp('#e6b432'), steel: rp('#aeb8cc'), wood: rp('#8b5a2b'), red: rp('#d83a3a'), blue: rp('#3a78e0'), green: rp('#3fb55a'), purple: rp('#8a52d8'),
    ice: rp('#7fd6f6'), fire: rp('#ff7a2a'), brown: rp('#6b4426'), white: rp('#e8ecf6'), dark: rp('#4a3a6a'), pink: rp('#f070b0'), cyan: rp('#2fc0c0'), skin: rp('#f0c898'), yellow: rp('#ffe14a'), grey: rp('#7a8094'), lime: rp('#9be34a'),
  };
  let cx, T = null;
  const px = (x, y, c) => { if (x >= 0 && y >= 0 && x < S && y < S) { cx.fillStyle = c; cx.fillRect(x | 0, y | 0, 1, 1); } };
  const rc = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); };
  const ln = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); };
  const ci = (x, y, r, c) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * .6) px(Math.round(x + i), Math.round(y + j), c); };
  // shaded ball: light from upper-left
  const ball = (x, y, r, p) => { ci(x, y, r, p.m); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = i * i + j * j; if (d > r * r + r * .6) continue; if (d > (r - 1) * (r - 1) && (i + j > 0)) px(x + i, y + j, p.d); else if (i + j < -r * .8 && d < r * r * .7) px(x + i, y + j, p.l); } px(x - Math.round(r * .4), y - Math.round(r * .5), p.h); };
  const tc = p => p; let POST = null;

  const G = {
    sword: () => { const s = P.steel; ln(13, 2, 5, 10, s.m); ln(12, 2, 4, 10, s.l); ln(13, 3, 5, 11, s.d); px(13, 2, s.h); ln(3, 8, 7, 12, P.gold.m); ln(3, 9, 6, 12, P.gold.d); ln(4, 11, 2, 13, P.wood.m); ln(5, 11, 3, 13, P.wood.d); px(2, 14, P.gold.m); },
    dagger: () => { const s = P.steel; ln(12, 3, 7, 8, s.m); ln(11, 3, 6, 8, s.l); ln(12, 4, 7, 9, s.d); ln(5, 8, 9, 10, P.gold.m); ln(6, 10, 3, 13, P.dark.m); px(2, 14, P.gold.m); },
    staff: () => { ln(3, 14, 10, 6, P.wood.m); ln(4, 14, 11, 6, P.wood.d); const o = tc(P.pink); ball(11, 4, 3, o); px(10, 3, '#fff'); ln(8, 8, 12, 8, P.gold.m); },
    mace: () => { ln(3, 14, 9, 8, P.wood.m); ln(4, 14, 10, 8, P.wood.d); const g = P.gold; ball(11, 5, 3, g); px(11, 1, g.l); px(14, 5, g.d); px(8, 5, g.l); px(11, 8, g.d); },
    bow: () => { const b = P.wood; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; const x = Math.round(5 + Math.sin(t) * 6), y = 2 + i; px(x, y, b.m); px(x + 1, y, b.d); } ln(5, 2, 5, 14, '#e8e8f0'); ln(5, 8, 14, 8, P.steel.m); px(14, 7, P.red.m); px(14, 9, P.red.m); px(15, 8, P.steel.h); },
    flask: () => { const g = tc(P.green); rc(6, 2, 4, 2, P.wood.m); rc(7, 4, 2, 3, '#d8f0f6'); for (let y = 7; y <= 13; y++) { const w = 2 + (y - 7); const x0 = 8 - w, x1 = 8 + w; for (let x = x0; x < x1; x++) px(x, y, y > 9 ? g.m : '#d8f0f6'); } rc(3, 13, 10, 1, g.d); px(6, 10, g.h); px(9, 12, g.l); px(5, 11, '#fff'); },
    potion: () => { const r = tc(P.red); rc(6, 1, 4, 2, P.wood.m); rc(7, 3, 2, 2, '#d8f0f6'); ball(8, 10, 4, r); rc(5, 7, 6, 1, '#d8f0f6'); px(6, 9, r.h); px(6, 10, '#fff'); },
    shield: () => { const s = tc(P.blue); for (let y = 2; y <= 14; y++) { const w = y < 9 ? 5 : Math.max(0, 5 - (y - 8)); for (let x = 8 - w; x < 8 + w; x++) px(x, y, x < 8 ? s.l : s.m); } rc(2, 2, 12, 1, P.steel.l); ln(8, 3, 8, 13, P.gold.m); ln(4, 7, 12, 7, P.gold.m); px(5, 4, s.h); },
    helm: () => { const s = P.steel; for (let y = 3; y <= 12; y++) for (let x = 3; x <= 12; x++) { const r = y < 8 ? ((x - 7.5) ** 2 + (y - 8) ** 2 <= 26) : y < 13; if (r) px(x, y, x < 7 ? s.l : s.m); } rc(3, 9, 10, 1, s.d); rc(6, 8, 4, 4, '#1a1226'); rc(7, 4, 2, 3, tc(P.red).m); px(5, 5, s.h); },
    armor: () => { const a = tc(P.steel); rc(4, 3, 8, 11, a.m); rc(4, 3, 3, 11, a.l); rc(2, 3, 3, 4, a.m); rc(11, 3, 3, 4, a.d); rc(6, 2, 4, 2, a.d); rc(7, 5, 2, 7, P.gold.m); rc(4, 11, 8, 1, a.d); px(5, 4, a.h); },
    boots: () => { const b = tc(P.brown); rc(5, 2, 5, 8, b.m); rc(5, 2, 2, 8, b.l); rc(3, 9, 10, 4, b.m); rc(3, 12, 10, 1, b.d); rc(5, 3, 5, 1, P.gold.m); px(4, 10, b.l); },
    glove: () => { const g = tc(P.brown); rc(4, 6, 8, 7, g.m); rc(3, 3, 2, 4, g.m); rc(5, 2, 2, 5, g.l); rc(7, 2, 2, 5, g.m); rc(9, 3, 2, 4, g.m); rc(11, 5, 2, 3, g.d); rc(4, 12, 8, 2, P.steel.m); px(5, 7, g.h); },
    ring: () => { ball(8, 10, 4, P.gold); rc(6, 8, 4, 4, '#0000'); cx.clearRect(6, 9, 4, 3); ci(8, 4, 2, tc(P.red).m); px(7, 3, '#fff'); },
    amulet: () => { ln(4, 1, 8, 8, P.steel.m); ln(12, 1, 8, 8, P.steel.m); ball(8, 11, 3, tc(P.cyan)); ln(6, 8, 10, 8, P.gold.m); px(7, 10, '#fff'); },
    gem: () => { const g = tc(P.cyan); rc(5, 3, 6, 2, g.l); rc(3, 5, 10, 2, g.m); for (let y = 7; y < 14; y++) { const w = Math.max(0, 5 - (y - 7)); rc(8 - w, y, w * 2, 1, y < 10 ? g.m : g.d); } px(6, 4, g.h); px(5, 6, '#fff'); },
    rune: () => { const r = tc(P.purple); rc(3, 2, 10, 12, P.grey.m); rc(3, 2, 10, 2, P.grey.l); rc(3, 12, 10, 2, P.grey.d); ln(8, 4, 8, 12, r.l); ln(8, 6, 5, 9, r.m); ln(8, 6, 11, 9, r.m); px(8, 4, '#fff'); },
    scroll: () => { rc(3, 3, 10, 10, '#f0e2b8'); rc(3, 3, 10, 1, '#fff6d8'); rc(3, 12, 10, 1, '#c8a870'); rc(2, 2, 2, 12, P.wood.l); rc(12, 2, 2, 12, P.wood.l); ln(5, 6, 10, 6, P.brown.m); ln(5, 8, 10, 8, P.brown.m); ln(5, 10, 8, 10, P.brown.m); },
    book: () => { const b = tc(P.blue); rc(3, 2, 10, 12, b.m); rc(3, 2, 2, 12, b.d); rc(5, 3, 7, 10, '#f0e8d0'); rc(4, 13, 9, 1, P.gold.m); ln(6, 6, 10, 6, P.brown.l); ln(6, 8, 10, 8, P.brown.l); px(8, 4, P.gold.m); },
    coin: () => { ball(8, 8, 5, P.gold); ci(8, 8, 3, P.gold.l); rc(7, 5, 2, 6, P.gold.d); px(6, 6, P.gold.h); },
    star: () => { const s = tc(P.gold); const pts = [[8, 1], [10, 6], [15, 6], [11, 9], [13, 14], [8, 11], [3, 14], [5, 9], [1, 6], [6, 6]]; for (let y = 1; y <= 14; y++) for (let x = 1; x <= 15; x++) { /* polygon fill */ let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins; } if (ins) px(x, y, x < 8 ? s.l : s.m); } px(7, 5, s.h); },
    diamond: () => { const d = tc(P.cyan); for (let y = 1; y <= 14; y++) { const w = y <= 7 ? y : 15 - y; rc(8 - w, y, w * 2, 1, y < 8 ? d.l : d.m); } px(7, 4, '#fff'); px(7, 5, d.h); },
    heart: () => { const h = tc(P.red); ci(5, 5, 3, h.m); ci(11, 5, 3, h.m); for (let y = 6; y <= 14; y++) { const w = Math.max(0, 8 - (y - 6)); rc(8 - w, y, w * 2, 1, h.m); } px(4, 4, h.h); px(5, 4, h.l); px(4, 5, h.l); },
    skull: () => { const w = P.white; ball(8, 6, 5, w); rc(5, 9, 6, 4, w.m); rc(6, 12, 1, 2, w.m); rc(9, 12, 1, 2, w.m); rc(4, 5, 3, 3, '#1a1226'); rc(9, 5, 3, 3, '#1a1226'); rc(7, 9, 2, 2, '#1a1226'); },
    crown: () => { const g = P.gold; rc(2, 8, 12, 5, g.m); rc(2, 8, 12, 1, g.l); rc(2, 12, 12, 1, g.d); for (const x of [2, 7, 12]) rc(x, 4, 2, 4, g.m); px(3, 3, g.h); px(8, 2, g.h); px(13, 3, g.h); px(8, 10, tc(P.red).m); px(4, 10, P.cyan.m); px(12, 10, P.cyan.m); },
    flame: () => { const f = tc(P.fire); for (let y = 2; y <= 14; y++) { const t = (y - 2) / 12; const w = Math.round(Math.sin(Math.min(1, t * 1.15) * Math.PI * .85) * 5.5); rc(8 - w + (y < 6 ? 1 : 0), y, w * 2, 1, t > .6 ? mix(f.m, '#ffe066', .4) : f.m); } rc(6, 10, 4, 4, P.yellow.m); rc(7, 11, 2, 3, '#fff6c0'); px(9, 3, f.l); px(8, 2, f.m); },
    snow: () => { const i = tc(P.ice); for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) ln(8 - dx * 6, 8 - dy * 6, 8 + dx * 6, 8 + dy * 6, i.m); ln(8, 2, 8, 14, i.l); ln(2, 8, 14, 8, i.l); ci(8, 8, 1, '#fff'); for (const [x, y] of [[8, 2], [8, 14], [2, 8], [14, 8]]) px(x, y, '#fff'); },
    bolt: () => { const y = tc(P.yellow); const poly = [[9, 1], [3, 9], [7, 9], [5, 15], [13, 6], [8, 6], [11, 1]]; for (let yy = 1; yy <= 15; yy++) for (let x = 2; x <= 14; x++) { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > yy) !== (yj > yy) && x < (xj - xi) * (yy - yi) / (yj - yi) + xi) ins = !ins; } if (ins) px(x, yy, x < 8 ? y.l : y.m); } px(8, 3, '#fff'); },
    storm: () => { const c = P.grey; ball(5, 6, 3, c); ball(10, 5, 4, c); rc(3, 7, 11, 3, c.m); rc(3, 9, 11, 1, c.d); ln(8, 10, 6, 13, P.yellow.m); ln(6, 13, 9, 13, P.yellow.m); ln(9, 13, 7, 15, P.yellow.m); },
    cloud: () => { const c = tc(P.lime); ball(5, 8, 3, c); ball(10, 7, 4, c); rc(3, 9, 11, 3, c.m); rc(3, 11, 11, 1, c.d); px(9, 5, c.h); },
    wind: () => { const w = tc(P.cyan); for (const [y, l, x] of [[4, 9, 2], [8, 11, 2], [12, 8, 3]]) { ln(x, y, x + l, y, w.m); ln(x + l, y, x + l + 2, y - 1, w.l); ln(x + l + 2, y - 1, x + l + 1, y - 3, w.l); } },
    tornado: () => { const w = P.white; for (let i = 0; i < 7; i++) { const wd = 6 - i * .7; rc(Math.round(8 - wd + (i % 2)), 2 + i * 2, Math.round(wd * 2), 1, i % 2 ? w.d : w.l); } px(8, 15, w.d); },
    leaf: () => { const l = tc(P.green); for (let y = 2; y <= 13; y++) { const w = Math.round(Math.sin((y - 2) / 11 * Math.PI) * 5); rc(8 - w, y, w * 2, 1, l.m); rc(8 - w, y, Math.max(1, w), 1, l.l); } ln(8, 3, 8, 14, l.d); px(6, 5, l.h); },
    clover: () => { const l = tc(P.green); for (const [x, y] of [[5, 5], [11, 5], [5, 10], [11, 10]]) ball(x, y, 3, l); ln(8, 8, 8, 15, l.d); px(4, 4, l.h); },
    cross: () => { const g = tc(P.white); rc(6, 1, 4, 14, g.m); rc(2, 5, 12, 4, g.m); rc(6, 1, 1, 14, g.l); rc(2, 5, 12, 1, g.l); rc(9, 1, 1, 14, g.d); rc(2, 8, 12, 1, g.d); rc(7, 6, 2, 2, P.gold.m); },
    sun: () => { const g = tc(P.yellow); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ln(8 + Math.cos(a) * 4, 8 + Math.sin(a) * 4, 8 + Math.cos(a) * 7, 8 + Math.sin(a) * 7, g.m); } ball(8, 8, 3, g); px(7, 7, '#fff'); },
    moon: () => { const m = tc(P.yellow); ball(8, 8, 6, m); cx.globalCompositeOperation = 'destination-out'; ci(11, 6, 5, '#000'); cx.globalCompositeOperation = 'source-over'; },
    halo: () => { const g = tc(P.gold); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; px(Math.round(8 + Math.cos(a) * 6), Math.round(8 + Math.sin(a) * 2.5), i % 3 ? g.m : g.h); } ln(8, 10, 8, 14, P.white.m); ln(5, 12, 11, 12, P.white.m); },
    meteor: () => { const f = P.fire; ln(1, 1, 8, 8, f.m); ln(1, 3, 7, 9, f.d); ln(3, 1, 9, 7, f.l); ball(10, 10, 4, P.brown); px(9, 9, f.l); px(8, 8, f.h); },
    volcano: () => { const b = P.brown; for (let y = 6; y <= 14; y++) { const w = 2 + (y - 6); rc(8 - w, y, w * 2, 1, y < 9 ? b.m : b.d); } rc(6, 6, 4, 1, P.fire.m); px(7, 4, P.fire.m); px(9, 3, P.fire.l); px(8, 2, P.yellow.m); px(6, 5, P.fire.l); },
    arrows: () => { for (const [x, y] of [[3, 2], [8, 1], [12, 4]]) { ln(x, y, x, y + 7, P.wood.m); px(x, y + 8, P.steel.h); px(x - 1, y + 7, P.steel.m); px(x + 1, y + 7, P.steel.m); px(x - 1, y, P.red.m); px(x + 1, y, P.red.m); } ln(1, 14, 14, 14, P.dark.m); },
    target: () => { const r = tc(P.red); ci(8, 8, 6, r.m); ci(8, 8, 4, '#f0f0f0'); ci(8, 8, 2, r.m); px(8, 8, '#fff'); },
    trap: () => { rc(2, 10, 12, 3, P.grey.d); for (let i = 0; i < 6; i++) { px(2 + i * 2, 9, P.steel.h); px(2 + i * 2, 8, P.steel.m); px(3 + i * 2, 9, P.steel.d); } ln(2, 13, 14, 13, P.dark.m); px(8, 6, P.red.m); },
    wing: () => { const w = tc(P.white); for (let i = 0; i < 6; i++) ln(3 + i, 12 - i, 8 + i * 1.3, 3 + i * .6, i % 2 ? w.l : w.m); ln(2, 13, 7, 11, w.d); px(13, 3, w.h); ln(1, 13, 4, 8, w.d); },
    bomb: () => { const b = P.dark; ball(7, 9, 5, rp('#33304a')); ln(10, 4, 12, 2, P.wood.m); px(13, 1, P.yellow.m); px(12, 1, P.fire.m); px(14, 2, P.fire.l); px(5, 7, '#9a98c0'); px(5, 6, '#c8c6f0'); },
    gear: () => { const g = tc(P.steel); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; rc(Math.round(8 + Math.cos(a) * 6) - 1, Math.round(8 + Math.sin(a) * 6) - 1, 2, 2, g.m); } ball(8, 8, 5, g); cx.clearRect(6, 6, 4, 4); px(5, 5, g.h); },
    acid: () => { const a = tc(P.lime); ci(8, 10, 4, a.m); for (let y = 1; y <= 7; y++) { const w = Math.round((y) * .55); rc(8 - w, y, Math.max(1, w * 2), 1, a.m); } px(6, 9, a.h); px(7, 8, '#fff'); px(10, 12, a.d); },
    smoke: () => { const s = P.grey; ball(5, 11, 3, s); ball(10, 9, 4, rp('#a6abc0')); ball(7, 5, 3, rp('#c6cadc')); },
    fist: () => { const s = tc(P.skin); rc(4, 5, 9, 8, s.m); for (let i = 0; i < 4; i++) rc(4 + i * 2, 3, 2, 3, i % 2 ? s.l : s.m); rc(3, 8, 2, 4, s.d); rc(4, 11, 9, 1, s.d); rc(12, 6, 2, 5, s.d); },
    boot2: () => { const b = tc(P.cyan); rc(5, 3, 4, 7, b.m); rc(4, 9, 9, 4, b.m); rc(4, 12, 9, 1, b.d); ln(1, 5, 4, 5, b.l); ln(0, 8, 3, 8, b.l); ln(1, 11, 3, 11, b.l); },
    hourglass: () => { const g = tc(P.gold); rc(3, 1, 10, 2, g.m); rc(3, 13, 10, 2, g.m); for (let y = 3; y < 13; y++) { const w = y < 8 ? 5 - (y - 3) : (y - 8); rc(8 - w, y, Math.max(1, w * 2), 1, '#cfe8f6'); } rc(7, 9, 2, 3, P.yellow.m); },
    stats: () => { rc(2, 9, 3, 5, P.green.m); rc(6, 5, 3, 9, P.blue.m); rc(10, 2, 3, 12, P.red.m); rc(2, 9, 1, 5, P.green.l); rc(6, 5, 1, 9, P.blue.l); rc(10, 2, 1, 12, P.red.l); rc(1, 14, 13, 1, P.grey.m); },
    shop: () => { rc(2, 7, 12, 7, P.wood.m); rc(2, 7, 12, 1, P.wood.l); for (let i = 0; i < 6; i++) rc(2 + i * 2, 3, 2, 4, i % 2 ? P.white.m : P.red.m); rc(2, 3, 12, 1, P.red.l); rc(6, 9, 4, 5, P.brown.d); px(8, 11, P.gold.m); },
    hammer: () => { ln(3, 14, 10, 7, P.wood.m); ln(4, 14, 11, 7, P.wood.d); rc(8, 2, 7, 5, P.steel.m); rc(8, 2, 7, 1, P.steel.h); rc(8, 6, 7, 1, P.steel.d); },
    grad: () => { const c = tc(P.dark); for (let y = 3; y <= 8; y++) { const w = y < 6 ? (y - 3) * 2 + 1 : 7 - (y - 6) * 2; rc(8 - w, y, w * 2, 1, y < 6 ? c.l : c.m); } rc(4, 8, 8, 4, c.d); ln(13, 5, 13, 11, P.gold.m); px(13, 12, P.gold.l); },
    orb: () => { const o = tc(P.purple); ball(8, 7, 5, o); rc(4, 12, 8, 2, P.gold.m); px(6, 5, '#fff'); px(7, 5, o.h); },
    demon: () => { const d = tc(P.red); ball(8, 9, 5, d); ln(3, 2, 5, 6, P.white.m); ln(13, 2, 11, 6, P.white.m); rc(5, 8, 2, 2, P.yellow.m); rc(9, 8, 2, 2, P.yellow.m); rc(6, 12, 4, 1, P.white.m); },
    gift: () => { const g = tc(P.red); rc(2, 6, 12, 8, g.m); rc(2, 6, 12, 2, g.l); rc(7, 6, 2, 8, P.gold.m); rc(2, 9, 12, 1, P.gold.m); ci(5, 4, 2, P.gold.m); ci(11, 4, 2, P.gold.m); },
    pack: () => { const b = tc(P.brown); ball(8, 9, 6, b); rc(5, 3, 6, 2, b.d); rc(5, 9, 6, 5, b.d); rc(6, 10, 4, 3, b.m); rc(7, 6, 2, 2, P.gold.m); },
    mail: () => { rc(2, 4, 12, 9, P.white.m); ln(2, 4, 8, 9, P.grey.m); ln(14, 4, 8, 9, P.grey.m); rc(2, 12, 12, 1, P.white.d); },
    horn: () => { rc(2, 6, 3, 4, P.grey.m); for (let i = 0; i < 6; i++) rc(5 + i, 5 - i * .5, 1, 6 + i, i % 2 ? P.gold.m : P.gold.l); rc(5, 5, 7, 1, P.gold.l); ln(13, 3, 14, 2, P.yellow.m); ln(13, 8, 15, 8, P.yellow.m); },
    wrench: () => { ln(3, 13, 11, 5, P.steel.m); ln(4, 13, 12, 5, P.steel.d); ci(12, 4, 3, P.steel.l); cx.clearRect(12, 2, 3, 2); },
    people: () => { ball(5, 5, 2, P.skin); rc(2, 8, 7, 6, tc(P.blue).m); ball(11, 6, 2, P.skin); rc(9, 9, 6, 5, P.green.m); },
    castle: () => { const g = P.grey; rc(2, 4, 3, 10, g.m); rc(11, 4, 3, 10, g.m); rc(5, 7, 6, 7, g.l); for (const x of [2, 4, 11, 13]) rc(x, 2, 1, 2, g.m); rc(7, 10, 2, 4, P.brown.d); rc(5, 7, 6, 1, g.d); },
    hands: () => { rc(1, 7, 7, 4, P.skin.m); rc(8, 7, 7, 4, P.skin.l); rc(6, 6, 4, 6, P.skin.d); rc(1, 11, 14, 1, P.skin.d); },
    search: () => { ci(7, 7, 4, '#9ad8f0'); cx.clearRect(5, 5, 4, 4); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; px(Math.round(7 + Math.cos(a) * 4.4), Math.round(7 + Math.sin(a) * 4.4), P.steel.m); } ln(10, 10, 14, 14, P.wood.m); ln(11, 10, 14, 13, P.wood.d); px(5, 5, '#fff'); },
    speaker: () => { rc(2, 6, 3, 4, P.grey.m); for (let i = 0; i < 5; i++) rc(5 + i, 6 - i, 1, 4 + i * 2, P.grey.l); ln(11, 6, 11, 10, P.cyan.m); ln(13, 4, 13, 12, P.cyan.m); },
    robot: () => { rc(3, 4, 10, 8, P.steel.m); rc(3, 4, 10, 1, P.steel.h); rc(5, 6, 2, 2, P.cyan.m); rc(9, 6, 2, 2, P.cyan.m); rc(6, 10, 4, 1, P.grey.d); rc(7, 2, 2, 2, P.grey.m); px(7, 1, P.red.m); rc(2, 6, 1, 3, P.grey.m); rc(13, 6, 1, 3, P.grey.m); },
    floppy: () => { rc(2, 2, 12, 12, P.blue.m); rc(4, 2, 7, 4, '#d8dce8'); rc(9, 3, 1, 2, P.grey.d); rc(4, 8, 8, 6, '#f0f0f0'); rc(5, 10, 6, 1, P.grey.l); rc(5, 12, 6, 1, P.grey.l); },
    gearsm: () => G.gear(), exclaim: () => { rc(7, 2, 3, 8, P.yellow.m); rc(7, 2, 1, 8, P.yellow.l); rc(7, 12, 3, 3, P.yellow.m); },
    x: () => { ln(3, 3, 12, 12, P.red.m); ln(4, 3, 13, 12, P.red.m); ln(12, 3, 3, 12, P.red.m); ln(13, 3, 4, 12, P.red.m); },
    arrow: () => { rc(2, 7, 8, 2, P.gold.m); for (let i = 0; i < 5; i++) rc(9 + i, 4 + i, 1, 8 - i * 2, P.gold.l); },
    phone: () => { rc(5, 1, 6, 14, P.grey.d); rc(6, 3, 4, 9, P.cyan.m); px(8, 13, P.white.m); },
    mod: () => { const d = tc(P.purple); for (let y = 2; y <= 13; y++) { const w = y <= 7 ? y - 1 : 14 - y; rc(8 - w, y, w * 2, 1, y < 8 ? d.l : d.m); } rc(7, 6, 2, 2, '#fff'); },
    passive: () => { const s = tc(P.gold); G.star(); },
    spark: () => { const s = tc(P.yellow); ln(8, 1, 8, 15, s.m); ln(1, 8, 15, 8, s.m); ln(4, 4, 12, 12, s.l); ln(12, 4, 4, 12, s.l); ci(8, 8, 2, '#fff'); },
    ore: () => { ball(6, 10, 3, P.grey); ball(11, 9, 3, rp('#8a6a4a')); ball(8, 6, 3, rp('#6a8ab0')); px(7, 5, '#fff'); },
    hide: () => { const h = tc(P.brown); rc(3, 4, 10, 9, h.m); rc(1, 4, 3, 3, h.m); rc(12, 4, 3, 3, h.m); rc(3, 4, 10, 1, h.l); rc(5, 12, 2, 2, h.m); rc(10, 12, 2, 2, h.m); px(5, 7, h.d); px(10, 8, h.d); },
    herb: () => { const l = tc(P.green); ln(8, 14, 8, 6, l.d); for (const [x, y, d] of [[8, 5, 0], [5, 8, -1], [11, 8, 1], [6, 11, -1], [10, 11, 1]]) { ball(x + d, y, 2, l); } },
    fang: () => { const w = tc(P.white); for (let y = 2; y <= 14; y++) { const wd = Math.round((14 - y) / 12 * 3) + 0; rc(6 - wd + (y > 8 ? 1 : 0), y, wd * 2 + 1, 1, y < 6 ? w.l : w.m); } },
    ingot: () => { const g = tc(P.steel); rc(2, 8, 12, 5, g.m); rc(4, 5, 8, 3, g.l); rc(2, 12, 12, 1, g.d); px(5, 6, g.h); },
    wood2: () => { rc(2, 4, 12, 4, P.wood.m); rc(2, 9, 12, 4, P.wood.l); ci(13, 6, 1, P.wood.d); ci(13, 11, 1, P.wood.d); px(5, 6, P.wood.d); px(9, 11, P.wood.d); },
    card: () => { const c = tc(P.purple); rc(3, 1, 10, 14, '#f4ecd0'); rc(4, 2, 8, 12, c.m); ball(8, 8, 3, rp('#f0c040')); px(5, 3, c.h); },

    cape: () => { const c = P.red; rc(4, 2, 8, 2, P.gold.m); for (let y = 4; y <= 14; y++) { const w = 3 + Math.round((y - 4) * .5); rc(8 - w, y, w * 2, 1, y < 9 ? c.m : c.d); } rc(3, 4, 3, 10, c.l); rc(7, 2, 2, 2, P.gold.h); px(6, 13, c.k); px(10, 13, c.k); },
    hat: () => { const h = P.purple; rc(2, 10, 12, 3, h.m); rc(2, 10, 12, 1, h.l); rc(5, 6, 6, 4, h.m); rc(6, 3, 4, 3, h.m); px(8, 1, h.l); px(9, 2, h.d); rc(5, 9, 6, 1, P.gold.m); },
    meat: () => { ci(7, 8, 4, rp('#b8602e').m); ci(6, 7, 2, rp('#d8844a').l); rc(10, 10, 4, 2, P.white.m); ci(14, 10, 1, P.white.l); ci(14, 12, 1, P.white.l); px(5, 6, '#fff'); },
    cloth: () => { rc(2, 4, 12, 9, P.white.m); rc(2, 4, 12, 2, P.white.l); for (let x = 2; x < 14; x += 3) rc(x, 7, 1, 6, P.white.d); rc(2, 12, 12, 1, P.white.d); },
    quiver: () => { rc(5, 5, 6, 10, P.brown.m); rc(5, 5, 2, 10, P.brown.l); rc(5, 5, 6, 1, P.gold.m); for (const x of [6, 8, 10]) { rc(x, 1, 1, 4, P.wood.m); px(x, 1, P.red.m); px(x, 0, P.red.l); } },
    tome: () => { rc(3, 2, 10, 12, P.purple.d); rc(3, 2, 10, 12, P.purple.m); rc(3, 2, 2, 12, P.purple.d); rc(5, 3, 7, 10, P.purple.l); ci(8, 8, 2, P.gold.m); px(8, 8, '#fff'); rc(4, 13, 9, 1, P.gold.m); },
    drop: () => { const w = P.blue; for (let y = 2; y <= 14; y++) { const t = y < 8 ? (y - 2) / 6 * 4 : Math.sqrt(Math.max(0, 25 - (y - 10) * (y - 10) * 1.1)); const wd = Math.round(y < 8 ? t : t); rc(8 - wd, y, wd * 2, 1, y > 11 ? w.d : w.m); } px(6, 10, w.h); px(6, 11, w.l); },
    mountain: () => { const m = P.brown; for (let y = 3; y <= 14; y++) { const w = Math.round((y - 3) * .75); rc(8 - w, y, w * 2, 1, y < 6 ? P.white.m : m.m); } rc(8, 5, 6, 9, m.d); px(8, 3, '#fff'); },
    bones: () => { ln(3, 12, 13, 4, P.white.m); ln(3, 4, 13, 12, P.white.m); ci(3, 12, 1, P.white.l); ci(13, 4, 1, P.white.l); ci(3, 4, 1, P.white.l); ci(13, 12, 1, P.white.l); },
    wing2: () => G.wing(),
    unknown: () => { rc(4, 3, 8, 2, P.grey.m); rc(10, 5, 2, 3, P.grey.m); rc(7, 8, 3, 2, P.grey.m); rc(7, 12, 2, 2, P.grey.m); },
  };
  const alias = { coin: 'coin', zeny: 'coin' };
  const cache = {};
  function draw(name, tint) {
    const key = name + (tint || ''); if (cache[key]) return cache[key];
    const c = document.createElement('canvas'); c.width = c.height = S; cx = c.getContext('2d'); T = tint || null; cx.imageSmoothingEnabled = false;
    (G[name] || G.unknown)(); T = null;
    if (tint) { const im = cx.getImageData(0, 0, S, S), d = im.data, tg = hex(tint); for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const lu = (.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]) / 255, k = .3 + lu * .95; d[i] = d[i] * .4 + tg[0] * k * .6; d[i + 1] = d[i + 1] * .4 + tg[1] * k * .6; d[i + 2] = d[i + 2] * .4 + tg[2] * k * .6; } cx.putImageData(im, 0, 0); }
    // outline pass
    const d = cx.getImageData(0, 0, S, S).data, o = cx.getImageData(0, 0, S, S), a = (x, y) => x >= 0 && y >= 0 && x < S && y < S && d[(y * S + x) * 4 + 3] > 0;
    cx.fillStyle = OUT; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (!a(x, y) && (a(x + 1, y) || a(x - 1, y) || a(x, y + 1) || a(x, y - 1))) cx.fillRect(x, y, 1, 1);
    return (cache[key] = c.toDataURL());
  }
  const url = (n, t) => draw(n, t);
  const h = (n, t, cls = '') => `<i class="pi ${cls}" style="background-image:url(${draw(n, t)})"></i>`;
  const hydrate = root => (root || document).querySelectorAll('i.pi[data-i]').forEach(e => { e.style.backgroundImage = `url(${draw(e.dataset.i, e.dataset.t)})`; e.removeAttribute('data-i'); });
  /*API*/
  /* ---------- mappings used by the game ---------- */
  const ELT = { fire: '#ff6a2a', water: '#4aa8ff', wind: '#5ad88a', earth: '#c08a4a', holy: '#ffd24a', dark: '#a86aff', undead: '#b0a8d0', poison: '#8be33a', neutral: null };
  const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const shade = (c, k) => { if (!c) return null; const a = hex(c); return rgb(a.map(v => v * k + (k > 1 ? 40 : 0))); };
  const FXG = { slash: 'sword', bash: 'shield', quake: 'volcano', whirl: 'tornado', firebolt: 'flame', fire_nova: 'flame', napalm: 'flame', meteor: 'meteor', icebolt: 'snow', ice_nova: 'snow', blizzard: 'snow', bolt: 'bolt', storm: 'storm', arrow: 'bow', arrow_rain: 'arrows', trap: 'trap', falcon: 'wing', heal: 'heart', mass_heal: 'cross', holybeam: 'cross', holy_nova: 'sun', divine: 'sun', stab: 'dagger', smoke: 'smoke', cloud: 'cloud', bomb: 'bomb', cluster: 'bomb', megabomb: 'bomb', acid: 'acid', coil: 'gear' };
  const AURG = { red: 'fist', shield: 'shield', blue: 'boot2', gold: 'halo', green: 'clover', dark: 'moon' }, AURC = { red: '#ff5a3a', shield: '#4a8aff', blue: '#4ad8e8', gold: '#ffd24a', green: '#5ad86a', dark: '#9a5aff' };
  const PASG = { str: 'fist', agi: 'wing', vit: 'heart', int: 'book', dex: 'target', luk: 'clover', atkP: 'sword', matkP: 'staff', critA: 'spark', hpP: 'heart', mpP: 'orb', dr: 'shield', spdP: 'boot2', aspdP: 'hourglass', ls: 'heart', mpRegP: 'drop', hpRegP: 'heart', regen: 'heart', skillP: 'star', healP: 'cross', cdr: 'hourglass', mpc: 'orb', potP: 'potion', fleeA: 'wing', hitA: 'target', reflect: 'shield', all: 'star', shield: 'shield' };
  function skill(sk) { // -> [glyph, tint]
    const h = hash(sk.id), vary = .85 + (h % 5) * .08;
    if (sk.type === 'passive') { const k = Object.keys(sk.mods)[0]; return [PASG[k] || 'passive', null]; }
    if (sk.type === 'mod') return ['mod', shade(ELT[(window.CLS && CLS.SK[sk.of] && CLS.SK[sk.of].el) || 'neutral'] || '#9a7aff', vary)];
    if (sk.type === 'buff') return [AURG[sk.aura] || 'spark', AURC[sk.aura]];
    const g = FXG[sk.fx] || (sk.type === 'heal' ? 'heart' : 'sword'); let t = sk.c === 'poison' ? ELT.poison : sk.c === 'blood' ? '#ff4a5a' : ELT[sk.el || 'neutral'];
    if (sk.type === 'heal') t = '#5ad86a'; return [g, t ? shade(t, vary) : null]; }
  const TIERC = ['#9a7a4a', '#a8693a', '#b87333', '#8a8f9a', '#6a8f6a', '#9aa0b0', '#c0c8d8', '#4a4a5a', '#7ad0e8', '#a89a8a', '#6aa86a', '#9aa0c0', '#d8b04a', '#8ad0f0', '#ff7a3a', '#c83a3a', '#8a7aa8', '#aab0c4', '#d8d8f0', '#7ad040', '#ffd24a', '#ffc040', '#6a9aff', '#c8402a', '#5ad0c0', '#6a4aa0', '#e8c840', '#6ad8e0', '#e0507a', '#b0b0ff', '#e8c070', '#4a2a7a', '#fff0b0', '#ffd8a0', '#e8e8f8', '#ff9a50', '#40e0ff', '#ff5a5a', '#8a5aff', '#ff3a7a'];
  const MATG = { 'เขี้ยว': 'fang', 'กรงเล็บ': 'fang', 'เกล็ด': 'hide', 'หนัง': 'hide', 'ขน': 'cloth', 'เศษกระดูก': 'bones', 'ผลึก': 'gem', 'ของเหลว': 'drop', 'ปีก': 'wing', 'หัวใจ': 'heart', 'ตา': 'orb', 'เปลือก': 'ore' };
  const GRPG = { 'แร่': 'ore', 'สมุนไพร': 'herb', 'ไม้': 'wood2', 'อัญมณี': 'gem', 'ผ้า': 'cloth', 'หนัง': 'hide', 'แก่น': 'orb' };
  function item(d) { // d = ITM.DB entry -> [glyph, tint]
    const tc = TIERC[d.tier != null ? d.tier : 0];
    if (d.slot === 'weapon') return [{ sword: 'sword', staff: 'staff', bow: 'bow', mace: 'mace', dagger: 'dagger', flask: 'flask' }[d.wt] || 'sword', tc];
    if (d.slot === 'off') return [{ shield: 'shield', tome: 'tome', quiver: 'quiver', buckler: 'shield' }[d.ot] || 'shield', tc];
    if (d.slot === 'head') return [d.wgt === 'light' ? 'hat' : 'helm', tc]; if (d.slot === 'body') return ['armor', tc]; if (d.slot === 'gloves') return ['glove', tc]; if (d.slot === 'boots') return ['boots', tc];
    if (d.slot === 'cape') return ['cape', tc]; if (d.slot === 'ring') return ['ring', tc]; if (d.slot === 'amulet') return ['amulet', tc];
    if (d.cat === 'rune') return ['rune', ['#ff7a3a', '#c040ff', '#ff4a5a', '#4a8aff', '#ffe14a', '#4ad8e8', '#8a8f9a', '#ff2a4a', '#9ad8ff', '#7ad040', '#ffd24a', '#ff8ad0', '#8ae8a0', '#c0a070', '#fff', '#5ad86a'][Object.keys(ITM.RUNE).indexOf(d.rune)]];
    if (d.cat === 'potion') { const k = d.use.k; return ['potion', k === 'hp' ? '#ff4a4a' : k === 'mp' ? '#4a8aff' : k === 'both' ? '#c040ff' : k === 'cure' ? '#e8f0ff' : '#ffe14a']; }
    if (d.cat === 'food') return [d.use.mods && Object.keys(d.use.mods).length > 1 ? 'meat' : 'meat', ['#ff8a4a', '#ffc04a', '#8ad060', '#6ab0ff', '#d070ff', '#ff6a8a'][hash(d.id) % 6]];
    if (d.cat === 'scroll') return ['scroll', { town: '#4a8aff', protect: '#ffd24a', buff: '#ff8a4a', bag: '#8ad060', socket: '#c040ff', reroll: '#4ad8e8', resetstat: '#ff4a5a', resetskill: '#ff4a5a' }[d.use.k]];
    if (d.cat === 'box') return ['gift', ['#c9cfdb', '#6fd36f', '#5aa8ff', '#b87aff', '#ffa236', '#ff4f6d'][d.r]];
    if (d.cat === 'stone') return ['gem', ['#c9cfdb', '#6fd36f', '#5aa8ff', '#b87aff', '#ffa236', '#ff4f6d'][d.grade - 1]];
    if (d.cat === 'card') return ['card', TIERC[(hash(d.id) % 40)]];
    if (d.grp === 'drop') { const w = Object.keys(MATG).find(k => d.n.startsWith(k)); return [MATG[w] || 'fang', TIERC[Math.min(39, Math.floor(d.lv * .65))]]; }
    if (d.grp) return [GRPG[d.grp] || 'ore', TIERC[Math.min(39, d.lv)]];
    return ['unknown', null]; }
  const ELG = { neutral: ['star', '#c9cfdb'], water: ['drop', null], earth: ['mountain', null], fire: ['flame', null], wind: ['wind', null], holy: ['cross', '#ffd24a'], undead: ['skull', null], dark: ['moon', '#a86aff'] };
  const el = e => { const [n, t] = ELG[e] || ELG.neutral; return h(n, t, 'el'); };


  /* ---------- UI kit: ornate frames drawn procedurally (border-image sources) ---------- */
  function kit() {
    const mkc = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); const R = (x, y, ww, hh, col) => { q.fillStyle = col; q.fillRect(x, y, ww, hh); }; fn(q, R, w, h); return c.toDataURL(); };
    const frame = (bg, o, gem) => mkc(48, 48, (q, R, W, H) => {
      R(0, 0, W, H, o.out); R(3, 3, W - 6, H - 6, o.m1); R(4, 4, W - 8, H - 8, o.hi); R(5, 5, W - 10, H - 10, o.m2); R(7, 7, W - 14, H - 14, o.in); R(8, 8, W - 16, H - 16, bg);
      // inner bevel lines
      R(8, 8, W - 16, 1, 'rgba(255,255,255,.07)'); R(8, H - 9, W - 16, 1, 'rgba(0,0,0,.4)');
      // corner ornaments (16x16 each, mirrored)
      const corner = (cx, cy, fx, fy) => { const P = (x, y, col) => R(cx + x * fx - (fx < 0 ? 1 : 0), cy + y * fy - (fy < 0 ? 1 : 0), 1, 1, col);
        for (let i = 0; i < 14; i++) { P(i, 1, o.hi); P(1, i, o.hi); } for (let i = 0; i < 9; i++) { P(i + 3, 3, o.m1); P(3, i + 3, o.m1); }
        // diamond jewel
        for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (Math.abs(x) + Math.abs(y) <= 3) P(6 + x, 6 + y, Math.abs(x) + Math.abs(y) === 3 ? o.out : Math.abs(x) + Math.abs(y) === 2 ? o.hi : gem); P(5, 5, '#fff');
        // curl
        for (let i = 0; i < 6; i++) { P(11 + i, 6 - (i > 3 ? 1 : 0), o.hi); P(6 - (i > 3 ? 1 : 0), 11 + i, o.hi); } };
      corner(0, 0, 1, 1); corner(W, 0, -1, 1); corner(0, H, 1, -1); corner(W, H, -1, -1);
      // edge studs
      for (const t of [W / 2 | 0]) { R(t - 1, 2, 3, 3, o.hi); R(t, 3, 1, 1, gem); R(t - 1, H - 5, 3, 3, o.hi); R(t, H - 4, 1, 1, gem); R(2, t - 1, 3, 3, o.hi); R(3, t, 1, 1, gem); R(W - 5, t - 1, 3, 3, o.hi); R(W - 4, t, 1, 1, gem); } });
    const gold = { out: '#1a1008', m1: '#7a5420', hi: '#f0cc6a', m2: '#a8782c', in: '#2a1a08' };
    const stone = { out: '#14120e', m1: '#5a5a58', hi: '#a8a69c', m2: '#7a786e', in: '#2a2824' };
    const root = document.documentElement.style;
    root.setProperty('--fr-panel', `url(${frame('#10162e', gold, '#9a3fe0')})`);
    root.setProperty('--fr-stone', `url(${frame('#3a3a3c', stone, '#c83a3a')})`);
    root.setProperty('--fr-slot', `url(${mkc(24, 24, (q, R, W, H) => { R(0, 0, W, H, '#0a0c16'); R(1, 1, W - 2, H - 2, '#5a4a2a'); R(2, 2, W - 4, H - 4, '#1a1c2c'); R(3, 3, W - 6, H - 6, '#0e1020'); R(2, 2, W - 4, 1, 'rgba(255,255,255,.12)'); R(1, H - 2, W - 2, 1, '#c8a050'); })})`);
    root.setProperty('--fr-hot', `url(${frame('#161a30', { out: '#0c0a10', m1: '#4a4658', hi: '#b8b4c8', m2: '#6a667a', in: '#1c1a28' }, '#3fa0e0')})`);
  }

  window.ICO = { kit, skill, item, el, h2: (pair, cls) => h(pair[0], pair[1], cls), url, h, hydrate, names: Object.keys(G), canvas: (n, t) => { draw(n, t); const c = document.createElement('canvas'); c.width = c.height = S; const im = new Image(); im.src = cache[n + (t || '')]; return im; } };
})();
