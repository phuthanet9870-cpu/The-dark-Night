/* Eclipse Frontier — procedural pixel VFX engine (written from scratch for this game).
   Everything is drawn with integer pixel rects into the low-res world canvas, so effects stay crisp at every zoom.
   Public API (window.FX): cast(id,sk,src,tgt) · hit(sk,tgt,basic,crit,src) · projTick/drawProj · levelUp · poof · persist · update/drawGround/drawAir/drawScreen */
(function () {
  const R2 = Math.random, rnd = (a, b) => a + R2() * (b - a), TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => 1 - (1 - u) * (1 - u), PAL = {
    fire: ['#fffbe0', '#ffe066', '#ffb347', '#ff7043', '#c8321e', '#5a1a1a'],
    ice: ['#ffffff', '#d8f6ff', '#9fe3ff', '#63b3ff', '#3a78d0'],
    bolt: ['#ffffff', '#fff7b0', '#ffe066', '#9ad0ff', '#4a6ad0'],
    holy: ['#ffffff', '#fff8d0', '#ffe9a0', '#ffd24a', '#d9a020'],
    heal: ['#ffffff', '#d8ffe0', '#9af0b0', '#4cd07a', '#1f8f50'],
    poison: ['#f0ffd0', '#b8f060', '#6fd03a', '#3a9a2a', '#1f5a22'],
    dark: ['#f0e0ff', '#c8a0ff', '#8a5ad0', '#4a2f8a', '#1f1240'],
    smoke: ['#d8d8e0', '#a8a8b8', '#7a7a90', '#4a4a5a', '#2a2a36'],
    blue: ['#ffffff', '#d0eaff', '#8ac8ff', '#4a90e8', '#2a50b0'],
    wood: ['#fff0c8', '#e8c890', '#c89a5a'],
    blood: ['#ffffff', '#ffd0d0', '#ff8a8a', '#d03a3a'],
  };
  let parts = [], fx = [], sx = 0, sy = 0, shakeT = 0, shakeA = 0, flash = 0, flashCol = '#fff';
  const add = (k, o) => { fx.push(Object.assign({ k, t: 0, dur: .5, x: 0, y: 0, delay: o && o.delay || 0 }, o)); };
  const P = (o) => { parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, t: 0, life: .5, s0: 2, s1: 1, cols: PAL.fire, fade: false, shape: 'sq', delay: 0 }, o)); };
  const shake = (a, t = .15) => { if (a >= shakeA || shakeT <= 0) { shakeA = a; shakeT = t; } };
  const flashS = (a, col = '#fff') => { flash = Math.max(flash, a); flashCol = col; };
  function embers(x, y, pal, n, sp = 40, up = 30, life = [.3, .7], s = [3, 1], g = -30) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(sp * .2, sp); P({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - up * R2(), g, life: rnd(life[0], life[1]), s0: s[0], s1: s[1], cols: pal }); } }
  function puff(x, y, pal, n, r = 6, rise = 14, life = [.5, 1], s = [4, 8]) { for (let i = 0; i < n; i++) P({ x: x + rnd(-r, r), y: y + rnd(-r * .5, r * .5), vx: rnd(-8, 8), vy: -rnd(rise * .3, rise), drag: 1.2, life: rnd(life[0], life[1]), s0: s[0], s1: s[1], cols: pal, fade: true }); }

  /* ====================== casting (self / area / buff / heal) ====================== */
  const EP = { fire: PAL.fire, water: PAL.ice, wind: PAL.bolt, holy: PAL.holy, poison: PAL.poison, dark: PAL.dark, earth: PAL.wood, neutral: PAL.smoke };
  const palOf = sk => (sk && (sk.c === 'poison' ? PAL.poison : sk.c === 'blood' ? PAL.blood : EP[sk.el])) || PAL.holy;
  const AUR = { red: PAL.fire, shield: PAL.blue, blue: PAL.bolt, gold: PAL.holy, green: PAL.heal, dark: PAL.dark };
  // sk = skill node, src = caster, c = centre point, w = wave index (multi-hit), r = effective radius
  function cast(sk, src, c, w = 0, r) {
    c = c || src; r = r || sk.r || 30; const pal = palOf(sk), f = sk.fx, x = c.x, y = c.y;
    if (sk.type === 'buff') { const a = AUR[sk.aura] || PAL.holy;
      add('ring', { x: src.x, y: src.y, r: 26, col: a[3], col2: a[0], dur: .6, ground: true }); add('pillar', { x: src.x, y: src.y, w: 9, dur: .8, pal: a, soft: true });
      if (sk.aura === 'blue') for (let i = 0; i < 10; i++) add('speedline', { x: src.x + rnd(-14, 14), y: src.y - rnd(2, 22), dur: .35, delay: rnd(0, .2) });
      if (sk.aura === 'shield') { add('burstdome', { x: src.x, y: src.y - 11, dur: .4 }); flashS(.1, '#9fd0ff'); }
      if (sk.aura === 'red') { embers(src.x, src.y - 8, PAL.fire, 14, 50, 40, [.4, .8], [3, 1], 20); shake(1, .12); }
      if (sk.aura === 'dark') puff(src.x, src.y - 6, PAL.dark, 8, 8, 20, [.5, 1]);
      embers(src.x, src.y - 6, a, 12, 24, 36, [.6, 1.1], [2, 1], -20); return; }
    switch (f) {
      case 'heal': case 'mass_heal': { const big = f === 'mass_heal'; add('ring', { x: src.x, y: src.y, r: big ? 42 : 20, col: PAL.heal[2], col2: PAL.heal[0], dur: .6, ground: true }); add('pillar', { x: src.x, y: src.y, w: big ? 12 : 8, dur: .7, pal: PAL.heal, soft: true });
        for (let i = 0; i < (big ? 12 : 6); i++) P({ x: src.x + rnd(-(big ? 22 : 10), big ? 22 : 10), y: src.y - rnd(0, 6), vy: -rnd(14, 30), life: rnd(.7, 1.2), s0: 5, s1: 5, cols: PAL.heal, shape: 'plus', delay: rnd(0, .3) }); return; }
      case 'quake': add('ring', { x, y, r, col: '#e8c890', col2: '#fff', dur: .5, ground: true }); add('ring', { x, y, r: r * .6, col: '#c89a5a', col2: '#ffe9a0', dur: .4, ground: true, delay: .08 }); puff(x, y - 2, ['#c8b890', '#9a8a6a', '#6a5a46'], 12, r * .7, 16, [.5, 1], [3, 6]); shake(3, .25); break;
      case 'whirl': for (let i = 0; i < 3; i++) add('blade', { x, y: y - 8, r: r * .62, a0: i / 3 * TAU, dur: .6, src: c, spin: 11 }); add('ring', { x, y, r, col: '#e8f0ff', col2: '#9fb4d8', dur: .45, ground: true }); shake(1.5, .2); break;
      case 'fire_nova': case 'napalm': add('ring', { x, y, r, col: PAL.fire[2], col2: PAL.fire[0], dur: .5, ground: true }); add('ring', { x, y, r: r * .6, col: PAL.fire[3], col2: PAL.fire[1], dur: .4, ground: true, delay: .06 });
        for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; add('flame', { x: x + Math.cos(a) * r * .8, y: y + Math.sin(a) * r * .8 * .55, dur: .55, h: rnd(14, 24), delay: rnd(0, .2) }); } embers(x, y - 6, PAL.fire, 24, 70, 50, [.5, 1], [3, 1], 40); shake(2, .2); flashS(.2, '#ffb060'); break;
      case 'meteor': add('meteor', { x, y, r, dur: .42 }); break;
      case 'megabomb': explode(x, y, r); break;
      case 'bomb': case 'cluster': { const n = f === 'cluster' ? 5 : 1; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), d = n > 1 ? rnd(0, r * .7) : 0; add('impact', { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .6 - 4, size: 12, pal: PAL.fire, dur: .3, delay: i * .08 }); add('ring', { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .6, r: r * (n > 1 ? .5 : 1), col: PAL.fire[2], col2: PAL.fire[0], dur: .4, ground: true, delay: i * .08 }); } embers(x, y - 4, PAL.fire, 16, 60, 40, [.4, .8], [3, 1], 40); puff(x, y - 4, PAL.smoke, 5, r * .4, 14, [.6, 1.1]); shake(2, .18); break; }
      case 'acid': add('ring', { x, y, r, col: PAL.poison[2], col2: PAL.poison[0], dur: .55, ground: true }); add('cloud', { x, y: y - 3, r: r * .8, dur: .9 }); for (let i = 0; i < 14; i++) P({ x: x + rnd(-r, r) * .8, y: y + rnd(-r, r) * .4, vy: -rnd(6, 20), g: 40, life: rnd(.5, 1), s0: 3, s1: 1, cols: PAL.poison }); break;
      case 'cloud': add('ring', { x, y, r, col: pal[2], col2: pal[0], dur: .6, ground: true }); add('cloud', { x, y: y - 3, r: r * .8, dur: 1 }); puff(x, y, pal, 8, r * .6, 14, [.6, 1.2]); break;
      case 'smoke': puff(x, y - 4, PAL.smoke, 16, r * .7, 14, [.7, 1.4], [5, 10]); add('ring', { x, y, r, col: PAL.smoke[2], col2: PAL.smoke[0], dur: .6, ground: true }); break;
      case 'coil': add('ring', { x, y, r, col: '#e8c84a', col2: '#fff', dur: .5, ground: true }); add('ring', { x, y, r: r * .5, col: '#8a8a96', col2: '#e8e8f0', dur: .4, ground: true, delay: .05 }); embers(x, y - 4, ['#fff', '#ffe066', '#c8a030'], 16, 70, 30, [.3, .6], [2, 1], 60); break;
      case 'icebolt': add('ice', { x, y, r: Math.max(r, 16), dur: .8 }); embers(x, y - 6, PAL.ice, 10, 40, 20, [.3, .6]); break;
      case 'ice_nova': case 'blizzard': add('ring', { x, y, r, col: PAL.ice[2], col2: PAL.ice[0], dur: .55, ground: true }); add('ice', { x, y, r, dur: 1.1 }); for (let i = 0; i < 24; i++) { const a = rnd(0, TAU), d = rnd(0, r); P({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .6, vx: rnd(-6, 6), vy: rnd(-26, -6), life: rnd(.6, 1.1), s0: 2, s1: 1, cols: PAL.ice, shape: 'star' }); } if (f === 'blizzard') add('cloud', { x, y: y - 50, r: r * .9, dur: 1.2, col: 'storm' }); break;
      case 'bolt': add('lightning', { x, y, dur: .3, big: true }); break;
      case 'storm': add('cloud', { x, y: y - 62, r: r * .95, dur: 1.5, col: 'storm' }); for (let i = 0; i < 8; i++) { const a = rnd(0, TAU), d = rnd(0, r * .85); add('lightning', { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .6, dur: .3, delay: .2 + i * .14 }); } break;
      case 'holy_nova': add('ring', { x, y, r, col: PAL.holy[3], col2: PAL.holy[0], dur: .6, ground: true }); add('ring', { x, y, r: r * .5, col: PAL.holy[2], col2: PAL.holy[0], dur: .45, ground: true, delay: .08 }); add('rays', { x, y: y - 8, r, dur: .6 }); embers(x, y - 6, PAL.holy, 18, 60, 36, [.5, 1], [3, 1], -10); flashS(.2, '#fff4c0'); break;
      case 'divine': add('pillar', { x, y, w: 14, dur: .9, pal: PAL.holy, soft: true, tall: 120 }); add('ring', { x, y, r, col: PAL.holy[3], col2: PAL.holy[0], dur: .7, ground: true }); add('rays', { x, y: y - 8, r: r * 1.1, dur: .8 }); flashS(.3, '#fff4c0'); shake(1.5, .2); break;
      case 'holybeam': add('pillar', { x, y, w: 8, dur: .55, pal: PAL.holy }); add('ring', { x, y, r: Math.max(16, r * .6), col: PAL.holy[3], col2: PAL.holy[0], dur: .4, ground: true }); embers(x, y - 6, PAL.holy, 12, 30, 30, [.4, .8]); break;
      case 'arrow_rain': for (let i = 0; i < 16; i++) { const a = rnd(0, TAU), d = Math.sqrt(R2()) * r; add('arrowfall', { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .6, dur: .22, delay: rnd(0, .5) }); } break;
      case 'trap': add('trapburst', { x, y, r, dur: .8 }); break;
      case 'falcon': add('impact', { x, y: y - 6, size: 12, pal: ['#fff', '#fff0c8', '#e8c890'], dur: .26 }); break;
      default: add('ring', { x, y, r: Math.min(r, 40), col: pal[2], col2: pal[0], dur: .35, ground: true }); break;
    }
  }

  /* ====================== hits (at the moment damage lands) ====================== */
  function hit(sk, t, basic, crit, src) {
    const x = t.x, y = t.y - 6, f = sk ? sk.fx : null, dir = src && src.x > t.x ? -1 : 1, pal = palOf(sk);
    const spark = (p2, n = 6) => embers(x, y, p2, n, 50, 16, [.2, .45], [2, 1], 80);
    if (!sk) { // basic attack
      if (src && src.ranged) { add('impact', { x, y, size: 5, pal: src.magic ? PAL.holy : PAL.wood, dur: .2 }); spark(src.magic ? PAL.holy : PAL.wood, 4); }
      else add('slash', { x, y, dir, r: 11, pal: [PAL.smoke[0], '#ffffff', '#cfd8ff'], dur: .16, tilt: rnd(-.5, .5) });
      if (crit) { add('impact', { x, y, size: 11, pal: PAL.holy, dur: .25 }); shake(1.2, .1); } return; }
    if (sk.type === 'aoe') { add('impact', { x, y, size: 6, pal, dur: .18 }); spark(pal, 3); if (crit) { add('impact', { x, y, size: 11, pal: PAL.holy, dur: .25 }); } return; }
    switch (f) {
      case 'slash': add('slash', { x, y, dir, r: sk.big ? 21 : 17, pal: sk.c === 'poison' ? PAL.poison : sk.c === 'blood' ? PAL.blood : sk.c === 'dark' ? PAL.dark : ['#fff', '#ffe9a0', '#ffb347'], dur: .24, tilt: -.3, thick: 2 }); add('impact', { x, y, size: sk.big ? 14 : 10, pal: sk.c === 'poison' ? PAL.poison : PAL.fire, dur: .25 }); spark(sk.c === 'poison' ? PAL.poison : PAL.fire, 8); shake(sk.big ? 3 : 1.5, .14); break;
      case 'stab': add('slash', { x, y, dir, r: 15, pal: sk.c === 'poison' ? PAL.poison : PAL.dark, dur: .2, tilt: .4, thick: 2 }); add('slash', { x, y, dir: -dir, r: 15, pal: sk.c === 'poison' ? PAL.poison : PAL.dark, dur: .2, tilt: -.5, thick: 2, delay: .06 }); spark(pal, 6); break;
      case 'bash': add('ring', { x, y: t.y, r: 22, col: '#ffe9a0', col2: '#fff', dur: .35, ground: true }); add('impact', { x, y, size: 13, pal: ['#fff', '#ffe066', '#ffb347'], dur: .28 }); puff(x, t.y - 2, PAL.smoke, 4, 6, 10, [.3, .6]); shake(2.5, .16); break;
      case 'firebolt': add('flame', { x, y: t.y, dur: .5, h: 22, w: 6 }); add('impact', { x, y, size: 10, pal: PAL.fire, dur: .25 }); add('ring', { x, y: t.y, r: 16, col: PAL.fire[3], col2: PAL.fire[1], dur: .3, ground: true }); spark(PAL.fire, 8); break;
      case 'icebolt': add('impact', { x, y, size: 10, pal: PAL.ice, dur: .25 }); add('ice', { x, y: t.y, r: 12, dur: .7 }); spark(PAL.ice, 8); break;
      case 'bolt': add('lightning', { x, y: t.y, dur: .3, big: true }); break;
      case 'holybeam': add('pillar', { x, y: t.y, w: 8, dur: .5, pal: PAL.holy }); add('ring', { x, y: t.y, r: 16, col: PAL.holy[3], col2: PAL.holy[0], dur: .4, ground: true }); embers(x, y, PAL.holy, 12, 30, 30, [.4, .8]); break;
      case 'arrow': add('impact', { x, y, size: 6, pal: PAL.wood, dur: .18 }); spark(PAL.wood, 4); break;
      case 'falcon': add('impact', { x, y, size: 12, pal: ['#fff', '#fff0c8', '#e8c890'], dur: .26 }); for (let i = 0; i < 8; i++) P({ x, y, vx: rnd(-40, 40), vy: rnd(-40, -4), g: 80, drag: .8, life: rnd(.5, .9), s0: 2, s1: 1, cols: ['#fff', '#e8e8e8', '#c8c8d0'] }); break;
      case 'bomb': case 'cluster': case 'napalm': case 'acid': case 'coil': add('impact', { x, y, size: 10, pal: f === 'acid' ? PAL.poison : f === 'coil' ? ['#fff', '#ffe066'] : PAL.fire, dur: .25 }); spark(f === 'acid' ? PAL.poison : PAL.fire, 6); break;
      default: add('impact', { x, y, size: 8, pal, dur: .2 }); spark(pal, 6);
    }
    if (crit) { add('impact', { x, y, size: 15, pal: PAL.holy, dur: .3 }); shake(1.5, .12); }
  }
  function chain(a, b) { const n = 6; for (let i = 0; i <= n; i++) { const u = i / n; P({ x: a.x + (b.x - a.x) * u + rnd(-2, 2), y: a.y - 8 + (b.y - a.y) * u + rnd(-3, 3), life: .22, s0: 2, s1: 1, cols: PAL.bolt }); } add('impact', { x: b.x, y: b.y - 6, size: 6, pal: PAL.bolt, dur: .15 }); }
  function dotTick(m, d) { const pal = d.c === 'poison' ? PAL.poison : d.c === 'blood' ? PAL.blood : EP[d.el] || PAL.fire; for (let i = 0; i < 3; i++) P({ x: m.x + rnd(-4, 4), y: m.y - rnd(2, 12), vy: -rnd(6, 16), g: d.c === 'blood' ? 60 : 0, life: rnd(.3, .6), s0: 3, s1: 1, cols: pal }); }

  /* ====================== projectiles ====================== */
  function projTick(q, dt) {
    q.fxT = (q.fxT || 0) + dt; const k = q.kind;
    if (k === 'fire') { if (q.fxT > .016) { q.fxT = 0; P({ x: q.x + rnd(-1, 1), y: q.y + rnd(-1, 1), vx: rnd(-6, 6), vy: rnd(-12, 0), life: rnd(.25, .45), s0: 5, s1: 1, cols: PAL.fire, fade: false }); } }
    else if (k === 'ice') { if (q.fxT > .025) { q.fxT = 0; P({ x: q.x, y: q.y, vx: rnd(-6, 6), vy: rnd(-6, 6), life: .4, s0: 3, s1: 1, cols: PAL.ice, shape: 'star' }); } }
    else if (k === 'flask') { if (q.fxT > .04) { q.fxT = 0; P({ x: q.x, y: q.y, vx: rnd(-6, 6), vy: rnd(-10, 0), life: .35, s0: 2, s1: 1, cols: PAL.poison }); } }
    else if (k === 'mag') { if (q.fxT > .03) { q.fxT = 0; P({ x: q.x, y: q.y, vx: rnd(-8, 8), vy: rnd(-8, 8), life: .35, s0: 3, s1: 1, cols: q.pal || PAL.holy }); } }
    else if (k === 'arrow' || k === 'falcon') { if (q.fxT > .02) { q.fxT = 0; P({ x: q.x - Math.cos(q.a) * 5, y: q.y - Math.sin(q.a) * 5, life: .22, s0: 2, s1: 1, cols: ['#ffffff', '#e8e0c0', '#9a9a8a'], fade: true }); } }
  }
  function drawProj(g, q) {
    const x = Math.round(q.x), y = Math.round(q.y), k = q.kind, ca = Math.cos(q.a), sa = Math.sin(q.a);
    if (k === 'fire') { const f = Math.floor(performance.now() / 70) % 2; g.fillStyle = PAL.fire[3]; g.fillRect(x - 3, y - 2, 6, 5); g.fillRect(x - 2, y - 3, 4, 7); g.fillStyle = PAL.fire[2]; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = PAL.fire[1]; g.fillRect(x - 1, y - 1, 2, 2 + f); g.fillStyle = '#fff'; g.fillRect(x, y - 1, 1, 1); }
    else if (k === 'ice') { g.fillStyle = PAL.ice[3]; g.fillRect(x - 1, y - 3, 3, 7); g.fillRect(x - 3, y - 1, 7, 3); g.fillStyle = PAL.ice[0]; g.fillRect(x, y - 2, 1, 5); g.fillRect(x - 2, y, 5, 1); }
    else if (k === 'flask') { const r0 = performance.now() / 90 % 4 | 0; g.fillStyle = '#cfe8f0'; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = '#5ad08a'; g.fillRect(x - 2, y + (r0 & 1), 5, 3 - (r0 & 1)); g.fillStyle = '#8b5a2b'; g.fillRect(x - 1, y - 4, 3, 2); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 1, 1); }
    else if (k === 'mag') { const c = q.pal || (q.col ? ['#fff', '#fff', q.col, q.col] : PAL.holy); g.fillStyle = c[3]; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5); g.fillStyle = c[1]; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = '#fff'; g.fillRect(x, y, 1, 1); }
    else if (k === 'arrow') { for (let i = -4; i <= 3; i++) { g.fillStyle = i === 3 ? '#e8f0ff' : i < -2 ? '#c8323a' : '#c89a5a'; g.fillRect(Math.round(q.x + ca * i), Math.round(q.y + sa * i), 1, 1); } g.fillStyle = '#fff'; g.fillRect(Math.round(q.x + ca * 4), Math.round(q.y + sa * 4), 1, 1); }
    else if (k === 'falcon') { const fl = Math.floor(performance.now() / 60) % 2; g.fillStyle = '#fff'; g.fillRect(x - 3, y - 1, 7, 3); g.fillStyle = '#b89a6a'; g.fillRect(x - 2, y + 1, 5, 1); g.fillStyle = '#e8dcc0'; g.fillRect(x + 3, y - 2, 2, 2); g.fillStyle = '#ffb347'; g.fillRect(x + 5, y - 1, 1, 1);
      g.fillStyle = '#fff'; if (fl) { g.fillRect(x - 3, y - 5, 2, 4); g.fillRect(x - 5, y - 6, 2, 3); } else { g.fillRect(x - 3, y + 2, 2, 3); g.fillRect(x - 5, y + 4, 2, 2); } }
    else if (k === 'bolt' || k === 'holy') { /* instant — drawn by hit effect */ g.fillStyle = k === 'bolt' ? PAL.bolt[2] : PAL.holy[2]; g.fillRect(x - 1, y - 1, 3, 3); }
  }

  /* ====================== misc triggers ====================== */
  function levelUp(x, y) { add('pillar', { x, y, w: 14, dur: 1.1, pal: PAL.holy, soft: true, tall: 130 }); for (let i = 0; i < 4; i++) add('ring', { x, y: y - i * 4, r: 20, col: PAL.holy[2], col2: PAL.holy[0], dur: .9, delay: i * .15, rise: 40, ground: i === 0 }); embers(x, y - 6, PAL.holy, 40, 40, 60, [.8, 1.6], [3, 1], -50); for (let i = 0; i < 8; i++) P({ x: x + rnd(-14, 14), y, vy: -rnd(20, 50), life: rnd(.8, 1.4), s0: 5, s1: 5, cols: PAL.holy, shape: 'star', delay: rnd(0, .5) }); flashS(.25, '#fff4b0'); }
  function poof(x, y, col) { puff(x, y - 2, PAL.smoke, 9, 7, 16, [.35, .8], [4, 8]); embers(x, y - 4, [col || '#fff', '#fff'], 8, 50, 20, [.3, .6], [3, 1], 60); add('impact', { x, y: y - 4, size: 8, pal: PAL.smoke, dur: .22 }); }
  function reset() { parts = []; fx = []; shakeT = 0; sx = sy = 0; flash = 0; }

  /* persistent auras (guard dome / bless sparkle / haste trail) */
  let aT = 0;
  function persist(p, dt, moving) {
    aT += dt; const A = p.auras || {};
    if (aT > .1) { aT = 0;
      if (A.gold) P({ x: p.x + rnd(-8, 8), y: p.y - rnd(0, 4), vy: -rnd(14, 26), life: .9, s0: 2, s1: 1, cols: PAL.holy });
      if (A.green) P({ x: p.x + rnd(-8, 8), y: p.y - rnd(0, 10), vy: -rnd(8, 18), life: .8, s0: 3, s1: 1, cols: PAL.heal, shape: 'plus' });
      if (A.red) P({ x: p.x + rnd(-6, 6), y: p.y - rnd(0, 6), vy: -rnd(16, 30), life: .5, s0: 3, s1: 1, cols: PAL.fire });
      if (A.dark) P({ x: p.x + rnd(-8, 8), y: p.y - rnd(0, 12), vy: -rnd(4, 12), life: .8, s0: 3, s1: 1, cols: PAL.dark });
      if (A.blue && moving) for (let i = 0; i < 2; i++) P({ x: p.x - p.face * 4, y: p.y - rnd(2, 16), vx: -p.face * 20, life: .3, s0: 3, s1: 1, cols: PAL.blue, fade: true }); }
  }
  function drawDome(g, p, T) {
    const a0 = p.auras && p.auras.shield || (p.shieldHp > 0 ? 1 : 0); if (!(a0 > 0)) return; const cx = Math.round(p.x), cy = Math.round(p.y - 11), rx = 15, ry = 19, a = Math.min(1, a0);
    g.save(); g.globalAlpha = .13 * a; g.fillStyle = PAL.blue[3]; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / ry) ** 2)); g.fillRect(cx - w, cy + y, w * 2, 1); }
    g.globalAlpha = .75 * a; g.fillStyle = PAL.blue[1]; for (let i = 0; i < 64; i++) { const an = i / 64 * TAU; g.fillRect(Math.round(cx + Math.cos(an) * rx), Math.round(cy + Math.sin(an) * ry), 1, 1); }
    const sw = (T * 2) % TAU; g.globalAlpha = .9 * a; g.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { const an = sw + i * .09; g.fillRect(Math.round(cx + Math.cos(an) * rx), Math.round(cy + Math.sin(an) * ry), 1, 1); } g.restore();
  }

  /* ====================== update ====================== */
  function update(dt) {
    for (const q of parts) { if (q.delay > 0) { q.delay -= dt; continue; } q.t += dt; if (q.drag) { const d = Math.max(0, 1 - q.drag * dt); q.vx *= d; q.vy *= d; } q.vy += q.g * dt; q.x += q.vx * dt + (q.wob !== undefined ? Math.sin(q.t * 6 + q.wob) * .25 : 0); q.y += q.vy * dt; }
    parts = parts.filter(q => q.t < q.life);
    for (const e of fx) { if (e.delay > 0) { e.delay -= dt; continue; } if (!e.started) { e.started = true; if (e.k === 'lightning') { shake(e.big ? 2.5 : 1.2, .12); flashS(e.big ? .35 : .15, '#e8f0ff'); embers(e.x, e.y - 2, PAL.bolt, e.big ? 18 : 8, 60, 30, [.2, .5], [2, 1], 100); puff(e.x, e.y, PAL.smoke, 3, 4, 8, [.3, .6], [3, 5]); e.pts = bolt(e.x, e.y); } if (e.k === 'arrowfall') { e.sy = e.y - 90; } if (e.k === 'meteor') { e.sx = e.x + 80; e.sy = e.y - 120; } if (e.k === 'trapburst') { } } e.t += dt; if (e.k === 'lightning' && Math.floor(e.t / .06) !== e.fl) { e.fl = Math.floor(e.t / .06); e.pts = bolt(e.x, e.y); }
      if (e.k === 'meteor') { const u = e.t / e.dur; if (u < 1 && R2() < .9) P({ x: e.sx + (e.x - e.sx) * u + rnd(-2, 2), y: e.sy + (e.y - e.sy) * u + rnd(-2, 2), vx: 20, vy: -8, life: rnd(.25, .5), s0: 6, s1: 1, cols: PAL.fire }); if (u >= 1 && !e.done) { e.done = true; explode(e.x, e.y, e.r); } }
      if (e.k === 'arrowfall' && e.t >= e.dur && !e.done) { e.done = true; puff(e.x, e.y, ['#c8b890', '#9a8a6a'], 3, 3, 8, [.2, .4], [2, 3]); embers(e.x, e.y - 1, PAL.wood, 4, 30, 10, [.2, .4], [2, 1], 60); }
      if (e.k === 'trapburst' && e.t > .35 && !e.done) { e.done = true; add('ring', { x: e.x, y: e.y, r: e.r, col: PAL.fire[2], col2: PAL.fire[0], dur: .45, ground: true }); for (let i = 0; i < 10; i++) { const a = rnd(0, TAU), d = rnd(0, e.r * .8); add('flame', { x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d * .6, dur: .5, h: rnd(14, 26), delay: rnd(0, .1) }); } embers(e.x, e.y - 4, PAL.fire, 28, 80, 40, [.4, .9], [3, 1], 50); puff(e.x, e.y - 4, PAL.smoke, 8, e.r * .5, 18, [.6, 1.1]); shake(2.5, .22); flashS(.2, '#ffb347'); }
      if (e.k === 'flame' && R2() < .6) P({ x: e.x + rnd(-3, 3), y: e.y - (e.h || 16) * Math.min(1, e.t / e.dur), vy: -rnd(8, 20), life: rnd(.2, .4), s0: 3, s1: 1, cols: PAL.fire });
      if (e.k === 'blade' && e.src) { e.x = e.src.x; e.y = e.src.y - 8; } }
    fx = fx.filter(e => e.delay > 0 || e.t < e.dur + (e.k === 'trapburst' ? 0 : 0));
    if (shakeT > 0) { shakeT -= dt; const a = Math.round(shakeA * (shakeT > 0 ? 1 : 0)); sx = a ? Math.round(rnd(-a, a)) : 0; sy = a ? Math.round(rnd(-a, a)) : 0; } else { sx = sy = 0; }
    flash = Math.max(0, flash - dt * 1.8);
  }
  function explode(x, y, r) { add('ring', { x, y, r, col: PAL.fire[2], col2: PAL.fire[0], dur: .6, ground: true }); add('ring', { x, y, r: r * .55, col: PAL.fire[3], col2: PAL.fire[1], dur: .45, ground: true }); add('impact', { x, y: y - 6, size: 24, pal: PAL.fire, dur: .35 });
    for (let i = 0; i < 16; i++) { const a = rnd(0, TAU), d = rnd(0, r * .75); add('flame', { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .55, dur: .7, h: rnd(16, 30), w: 6, delay: rnd(0, .18) }); }
    embers(x, y - 6, PAL.fire, 50, 100, 70, [.5, 1.2], [4, 1], 60); puff(x, y - 6, PAL.smoke, 12, r * .6, 20, [.8, 1.5], [5, 10]); shake(4, .35); flashS(.5, '#ffd080'); for (let i = 0; i < 8; i++) P({ x, y, vx: rnd(-60, 60), vy: rnd(-90, -30), g: 200, life: rnd(.5, .9), s0: 3, s1: 2, cols: ['#5a3a22', '#7a5a3a', '#3a2a1a'] }); }
  function bolt(x, y) { const pts = [[x + rnd(-6, 6), y - 120]]; let cx = pts[0][0], cy = pts[0][1]; while (cy < y) { cy += rnd(8, 16); cx += (x - cx) * .25 + rnd(-8, 8); pts.push([cx, Math.min(cy, y)]); } pts[pts.length - 1][0] = x; return pts; }

  /* ====================== drawing ====================== */
  function line(g, x0, y0, x1, y1, w = 1) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx_ = x0 < x1 ? 1 : -1, sy_ = y0 < y1 ? 1 : -1; let er = dx + dy; for (let n = 0; n < 400; n++) { g.fillRect(x0, y0, w, w); if (x0 === x1 && y0 === y1) break; const e2 = 2 * er; if (e2 >= dy) { er += dy; x0 += sx_; } if (e2 <= dx) { er += dx; y0 += sy_; } } }
  const ci = (pal, u) => pal[clamp(Math.floor(u * pal.length), 0, pal.length - 1)];
  function drawFx(g, T, ground) {
    for (const e of fx) {
      if (e.delay > 0 || !!e.ground !== !!ground && (e.k === 'ring')) continue; if (ground && e.k !== 'ring') continue; if (!ground && e.k === 'ring' && e.ground) continue;
      const u = clamp(e.t / e.dur, 0, 1), x = Math.round(e.x), y = Math.round(e.y);
      switch (e.k) {
        case 'ring': { const r = e.r * ease(u), yo = e.rise ? -e.rise * u : 0; g.globalAlpha = (1 - u) * .95; const n = Math.max(24, Math.round(r * 3)); for (let i = 0; i < n; i++) { const a = i / n * TAU; g.fillStyle = (i + Math.floor(T * 20)) % 7 === 0 ? e.col2 : e.col; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + yo + Math.sin(a) * r * .55), 1, 1); if (!e.thin && i % 2 === 0) { g.fillRect(Math.round(x + Math.cos(a) * (r - 1)), Math.round(y + yo + Math.sin(a) * (r - 1) * .55), 1, 1); } }
          if (!e.thin) { g.globalAlpha = (1 - u) * .22; g.fillStyle = e.col; for (let yy = -Math.round(r * .55); yy <= r * .55; yy += 2) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (yy / (r * .55 || 1)) ** 2))); g.fillRect(x - w, Math.round(y + yo + yy), w * 2, 1); } } g.globalAlpha = 1; break; }
        case 'slash': { const n = 26, R = e.r, cx = x - e.dir * R * .55, th = e.thick || 1; g.save(); for (let i = 0; i < n; i++) { const f = i / (n - 1); if (f > u * 1.15) break; const trail = clamp((u * 1.15 - f) / .55, 0, 1), an = e.tilt + (-1.15 + f * 2.3), px = cx + e.dir * Math.cos(an) * R, py = y + Math.sin(an) * R * .95, w = th + (f > .25 && f < .8 ? 1 : 0);
            g.globalAlpha = clamp(1 - trail * .85, .12, 1) * (1 - Math.max(0, u - .7) * 3); g.fillStyle = trail < .12 ? e.pal[0] : trail < .45 ? e.pal[1] : e.pal[2]; g.fillRect(Math.round(px), Math.round(py), w, w); } g.restore(); break; }
        case 'impact': { const s = e.size * (.5 + u * .7), a = 1 - u; g.globalAlpha = a; for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + .39, len = (i & 1 ? s * .55 : s) * (1 - u * .3); g.fillStyle = e.pal[Math.min(e.pal.length - 1, 1 + (i & 1))]; line(g, x + Math.cos(an) * 2, y + Math.sin(an) * 2, x + Math.cos(an) * len, y + Math.sin(an) * len, 1); } const c = Math.max(1, Math.round(s * .35 * (1 - u))); g.fillStyle = e.pal[0]; g.fillRect(x - c, y - c, c * 2, c * 2); g.fillStyle = e.pal[1]; g.fillRect(x - c + 1, y - c + 1, Math.max(1, c * 2 - 2), Math.max(1, c * 2 - 2)); g.fillStyle = '#fff'; g.fillRect(x - (c >> 1), y - (c >> 1), Math.max(1, c), Math.max(1, c)); g.globalAlpha = 1; break; }
        case 'flame': { const h = (e.h || 18) * Math.sin(Math.min(1, u * 1.6) * Math.PI * .5) * (1 - Math.max(0, u - .6) * 1.5), w = e.w || 5; g.globalAlpha = 1 - Math.max(0, u - .7) * 3; for (let r = 0; r < h; r++) { const f = r / h, ww = Math.max(1, Math.round(w * (1 - f * .85) * (.8 + Math.sin(T * 30 + r * .7 + x) * .2))); g.fillStyle = PAL.fire[clamp(Math.floor(f * 4) + 1 - (r < 3 ? 1 : 0), 0, 5)]; g.fillRect(x - (ww >> 1), y - r, ww, 1); } g.fillStyle = PAL.fire[0]; g.fillRect(x, y - Math.round(h * .3), 1, Math.max(1, Math.round(h * .3))); g.globalAlpha = 1; break; }
        case 'lightning': { if (!e.pts) break; const a = 1 - u * u, fl = e.fl % 2; g.globalAlpha = a; for (let i = 1; i < e.pts.length; i++) { g.fillStyle = PAL.bolt[3]; line(g, e.pts[i - 1][0] - 1, e.pts[i - 1][1], e.pts[i][0] - 1, e.pts[i][1], 3); g.fillStyle = PAL.bolt[2]; line(g, e.pts[i - 1][0], e.pts[i - 1][1], e.pts[i][0], e.pts[i][1], 2); g.fillStyle = PAL.bolt[0]; line(g, e.pts[i - 1][0] + (fl ? 0 : 1), e.pts[i - 1][1], e.pts[i][0] + (fl ? 0 : 1), e.pts[i][1], 1); }
          if (e.big && e.pts.length > 4) { const m = e.pts[3]; g.fillStyle = PAL.bolt[2]; line(g, m[0], m[1], m[0] + 14, m[1] + 18, 1); line(g, m[0], m[1], m[0] - 12, m[1] + 22, 1); } g.fillStyle = PAL.bolt[0]; g.fillRect(x - 3, y - 1, 7, 3); g.fillStyle = PAL.bolt[2]; g.fillRect(x - 5, y, 11, 1); g.fillRect(x - 1, y - 3, 3, 7); g.globalAlpha = 1; break; }
        case 'pillar': { const hh = e.tall || 90, w = (e.w || 8) * (1 - u * .5) * Math.min(1, u * 8), a = e.soft ? (1 - u) * .8 : 1 - u * u; for (let yy = 0; yy < hh; yy++) { const f = yy / hh, ww = Math.max(1, Math.round(w * (e.soft ? .6 + f * .4 : 1))); g.globalAlpha = a * (.9 - f * .85); g.fillStyle = e.pal[3]; g.fillRect(x - (ww >> 1) - 1, y - yy, ww + 2, 1); g.fillStyle = e.pal[1]; g.fillRect(x - (ww >> 1), y - yy, ww, 1); g.fillStyle = e.pal[0]; g.fillRect(x - (ww >> 2), y - yy, Math.max(1, ww >> 1), 1); } g.globalAlpha = 1; break; }
        case 'rays': { g.globalAlpha = (1 - u) * .9; const n = 12; for (let i = 0; i < n; i++) { const an = i / n * TAU + u * .6, r0 = 6 + u * 8, r1 = e.r * ease(u); g.fillStyle = i & 1 ? PAL.holy[1] : PAL.holy[3]; line(g, x + Math.cos(an) * r0, y + Math.sin(an) * r0 * .6, x + Math.cos(an) * r1, y + Math.sin(an) * r1 * .6, 1); } g.globalAlpha = 1; break; }
        case 'blade': { const a0 = e.a0 + e.t * e.spin, R = e.r, col = e.col || '#e8f0ff'; g.globalAlpha = 1 - Math.max(0, u - .6) * 2.5; for (let i = 0; i < 9; i++) { const an = a0 - i * .13, px = x + Math.cos(an) * R, py = y + Math.sin(an) * R * .6; g.globalAlpha = (1 - u * .8) * (1 - i / 9); g.fillStyle = i < 2 ? '#fff' : i < 5 ? col : '#8a9cc0'; g.fillRect(Math.round(px), Math.round(py), i < 3 ? 2 : 1, i < 3 ? 2 : 1); } g.globalAlpha = 1; break; }
        case 'cloud': { const storm = e.col === 'storm', a = Math.min(1, u * 5) * (1 - Math.max(0, u - .8) * 5); g.globalAlpha = (storm ? .85 : .55) * a; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + (storm ? 0 : T * .8), rr = e.r * (storm ? .55 : .5) * (.5 + (i % 3) * .25), px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr * .5 + (storm ? 0 : -Math.sin(T * 3 + i) * 2); const s = storm ? 9 : 6; g.fillStyle = storm ? (i % 2 ? '#3a3f5a' : '#575c7a') : (i % 2 ? PAL.poison[3] : PAL.poison[2]); g.fillRect(Math.round(px - s / 2), Math.round(py - s / 2), s, Math.round(s * .7)); if (storm) { g.fillStyle = '#8a90b0'; g.fillRect(Math.round(px - s / 2), Math.round(py - s / 2), s - 2, 1); } } g.globalAlpha = 1; break; }
        case 'ice': { const grow = Math.min(1, u * 5), fade = 1 - Math.max(0, u - .55) / .45, n = 12; g.globalAlpha = fade; for (let i = 0; i < n; i++) { const an = i / n * TAU + .2, rr = e.r * (.45 + (i % 3) * .2), cx = x + Math.cos(an) * rr, cy = y + Math.sin(an) * rr * .55, h = Math.round((8 + (i % 4) * 4) * grow);
            for (let r = 0; r < h; r++) { const w = Math.max(1, Math.round(3 * (1 - r / h) + .5)); g.fillStyle = PAL.ice[r > h * .7 ? 0 : r > h * .35 ? 1 : 2]; g.fillRect(Math.round(cx - w / 2), Math.round(cy - r), w, 1); } g.fillStyle = PAL.ice[4]; g.fillRect(Math.round(cx + 1), Math.round(cy - 2), 1, 2); g.fillRect(Math.round(cx - 1), Math.round(cy), 3, 1); } g.globalAlpha = 1; break; }
        case 'meteor': { if (u >= 1) break; const mx = e.sx + (e.x - e.sx) * u, my = e.sy + (e.y - e.sy) * u; g.fillStyle = PAL.fire[4]; g.fillRect(Math.round(mx) - 6, Math.round(my) - 6, 12, 12); g.fillStyle = PAL.fire[3]; g.fillRect(Math.round(mx) - 5, Math.round(my) - 7, 10, 14); g.fillStyle = PAL.fire[2]; g.fillRect(Math.round(mx) - 4, Math.round(my) - 5, 8, 9); g.fillStyle = PAL.fire[1]; g.fillRect(Math.round(mx) - 2, Math.round(my) - 3, 5, 5); g.fillStyle = '#fff'; g.fillRect(Math.round(mx) - 1, Math.round(my) - 2, 2, 2); g.fillStyle = '#3a2a22'; g.fillRect(Math.round(mx) - 4, Math.round(my) + 2, 3, 2); g.globalAlpha = .4; g.fillStyle = PAL.fire[3]; g.fillRect(x - 9, y - 2, 18, 5); g.globalAlpha = 1; break; }
        case 'arrowfall': { if (e.t > e.dur) break; const sy0 = e.sy, yy = sy0 + (e.y - sy0) * u; g.fillStyle = '#c89a5a'; g.fillRect(x, Math.round(yy) - 5, 1, 5); g.fillStyle = '#c8323a'; g.fillRect(x, Math.round(yy) - 7, 1, 2); g.fillStyle = '#fff'; g.fillRect(x, Math.round(yy), 1, 1); g.globalAlpha = .4; g.fillStyle = '#fff'; g.fillRect(x, Math.round(yy) - 14, 1, 7); g.globalAlpha = 1; break; }
        case 'trapburst': { if (e.t < .35) { const k = Math.floor(T * 14) % 2; g.fillStyle = '#8a8a96'; g.fillRect(x - 5, y - 2, 11, 5); g.fillStyle = k ? '#ff7043' : '#ffb347'; g.fillRect(x - 3, y - 1, 7, 3); g.fillStyle = '#c0c0cc'; for (let i = -4; i <= 4; i += 2) g.fillRect(x + i, y - 4 + (i & 2), 1, 2); } break; }
        case 'speedline': { g.globalAlpha = 1 - u; g.fillStyle = PAL.blue[1]; const l = 10 + Math.round(8 * u); g.fillRect(x - l, y, l, 1); g.fillStyle = '#fff'; g.fillRect(x - 3, y, 3, 1); g.globalAlpha = 1; break; }
        case 'burstdome': { const r = 22 * ease(u); g.globalAlpha = 1 - u; g.fillStyle = PAL.blue[1]; for (let i = 0; i < 48; i++) { const an = i / 48 * TAU; g.fillRect(Math.round(x + Math.cos(an) * r * .8), Math.round(y + Math.sin(an) * r), 1, 1); } g.globalAlpha = 1; break; }
        default: break;
      }
    }
  }
  function drawParts(g) {
    for (const q of parts) { if (q.delay > 0) continue; const u = q.t / q.life, c = q.cols[Math.min(q.cols.length - 1, Math.floor(u * q.cols.length))], s = Math.max(1, Math.round(q.s0 + (q.s1 - q.s0) * u)), x = Math.round(q.x), y = Math.round(q.y); if (q.fade) g.globalAlpha = Math.max(0, 1 - u); g.fillStyle = c;
      if (q.shape === 'plus') { g.fillRect(x - 1, y - 2, 3, 5); g.fillRect(x - 2, y - 1, 5, 3); g.fillStyle = q.cols[0]; g.fillRect(x, y - 1, 1, 3); }
      else if (q.shape === 'star') { g.fillRect(x, y - 3, 1, 7); g.fillRect(x - 3, y, 7, 1); g.fillStyle = q.cols[0]; g.fillRect(x - 1, y - 1, 3, 3); }
      else g.fillRect(x - (s >> 1), y - (s >> 1), s, s); if (q.fade) g.globalAlpha = 1; }
  }

  window.FX = {
    cast, hit, chain, dotTick, projTick, drawProj, levelUp, poof, persist, update, reset, add, shake,
    drawGround: g => drawFx(g, performance.now() / 1000, true),
    drawAir: (g, T) => { drawFx(g, T, false); drawParts(g); },
    drawDome,
    drawScreen(g, w, h) { if (flash > 0) { g.globalAlpha = Math.min(.5, flash); g.fillStyle = flashCol; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } },
    get sx() { return sx; }, get sy() { return sy; },
    count: () => fx.length + parts.length,
  };
})();
