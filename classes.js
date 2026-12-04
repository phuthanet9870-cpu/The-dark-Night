/* Eclipse Frontier — class & skill data (6 starting classes × 3 build branches × 5 skills = 90 skills).
   Skill fields:  br=branch index · t=tier(1-4, sets base-level requirement) · max · type single|aoe|heal|buff|passive
   mp:[a,b] (a+b·Lv) · cd · mult:[a,b] (damage multiplier a+b·Lv) · hits · el · magic · r(radius) · self(aoe centred on caster) · proj(projectile kind)
   st:{slow,stun,dot:[a,b,dur]} status on enemies · ls lifesteal% · exec bonus% vs <35% HP · chain n extra targets · crit flat crit% for the skill
   buff/passive: mods {key:[a,b]} (a+b·Lv) · dur:[a,b] · aura (visual) · ab auto-cast rule (combat|hurt) · need:{skill:Lv} · fx visual profile */
(function () {
  const TLV = [1, 8, 15, 25];
  const SK = {};
  const S = (id, br, t, n, o) => { SK[id] = Object.assign({ id, br, t, n, lv: TLV[t - 1], max: 5, type: 'single', mp: [8, 1.2], cd: 3, mult: [1.2, .2] }, o); };
  const P = (id, br, t, n, mods, o) => S(id, br, t, n, Object.assign({ type: 'passive', mods }, o));
  const B = (id, br, t, n, mp, cd, dur, mods, o) => S(id, br, t, n, Object.assign({ type: 'buff', self: true, mp, cd, dur, mods, ab: 'combat' }, o));

  /* ================= WARRIOR ================= */
  S('w_slash', 0, 1, 'Power Strike', { mp: [6, 1], cd: 2.5, mult: [1.2, .2], fx: 'slash', c: 'fire', d: 'ฟันหนักใส่ศัตรูเดี่ยว' });
  S('w_rend', 0, 2, 'Rend', { mp: [9, 1.2], cd: 5, mult: [.7, .1], st: { dot: [.14, .035, 6] }, fx: 'slash', c: 'blood', need: { w_slash: 2 }, d: 'ฟันให้เลือดไหล ดาเมจต่อเนื่อง 6 วิ' });
  P('w_blood', 0, 2, 'Bloodthirst', { ls: [1, 1.1] }, { need: { w_slash: 2 }, d: 'ดูดเลือดจากดาเมจที่ทำได้ทุกครั้ง' });
  B('w_rage', 0, 3, 'Berserk', [18, 2], 28, [12, 2], { atkP: [15, 5], aspdP: [8, 3], dr: [-10, 0] }, { aura: 'red', need: { w_rend: 2 }, d: 'คลั่ง: โจมตีแรงและเร็ว แต่เจ็บตัวมากขึ้น' });
  S('w_exec', 0, 4, 'Executioner', { mp: [22, 2], cd: 9, mult: [2.0, .35], exec: 120, crit: 20, fx: 'slash', c: 'fire', big: 1, need: { w_rage: 2 }, d: 'ปลิดชีพ: ดาเมจพุ่งสูงใส่ศัตรูเลือดต่ำกว่า 35%' });
  S('w_bash', 1, 1, 'Shield Bash', { mp: [7, 1], cd: 5, mult: [1.0, .12], st: { stun: [.8, .2] }, fx: 'bash', d: 'กระแทกโล่ ทำให้ศัตรูมึน' });
  B('w_guard', 1, 1, 'Iron Guard', [10, 2], 14, [8, 1.5], { dr: [22, 5] }, { aura: 'shield', ab: 'hurt', d: 'ตั้งการ์ด ลดดาเมจที่ได้รับ' });
  P('w_hardy', 1, 1, 'Toughness', { hpP: [4, 3], dr: [1, 1] }, { d: 'ร่างกายถึก HP สูงขึ้น ลดดาเมจรับ' });
  S('w_quake', 1, 2, 'Ground Slam', { type: 'aoe', self: true, r: 42, mp: [14, 2], cd: 8, mult: [1.0, .15], st: { slow: [2.5, .3] }, fx: 'quake', need: { w_bash: 2 }, d: 'ทุบพื้นเป็นวง ศัตรูช้าลง' });
  B('w_bastion', 1, 4, 'Bastion', [35, 5], 60, [8, 2], { dr: [35, 5], reflect: [30, 10], shield: [15, 5] }, { max: 3, aura: 'shield', ab: 'hurt', need: { w_quake: 3, w_guard: 3 }, d: 'ปราการ: โล่ดูดดาเมจ ลดดาเมจ และสะท้อนกลับ' });
  P('w_mastery', 2, 1, 'Sword Mastery', { atkP: [3, 2.5] }, { d: 'เชี่ยวชาญดาบ ATK สูงขึ้น' });
  S('w_cleave', 2, 1, 'Cleave', { type: 'aoe', self: true, r: 38, mp: [9, 1.4], cd: 4.5, mult: [.85, .12], fx: 'whirl', c: 'white', d: 'ฟาดรอบตัว' });
  P('w_focus', 2, 2, 'Deadly Focus', { critA: [2, 2], hitA: [3, 3] }, { need: { w_mastery: 2 }, d: 'สมาธิ: คริติคอลและแม่นยำขึ้น' });
  B('w_cry', 2, 3, 'Battle Cry', [16, 2], 24, [14, 2], { aspdP: [10, 3], spdP: [10, 2], atkP: [5, 2] }, { aura: 'blue', need: { w_focus: 2 }, d: 'ตะโกนศึก: โจมตีเร็ว วิ่งเร็ว' });
  S('w_blade', 2, 4, 'Blade Storm', { type: 'aoe', self: true, r: 58, hits: 3, mp: [30, 4], cd: 22, mult: [.7, .1], fx: 'whirl', c: 'fire', big: 1, need: { w_cleave: 3, w_cry: 2 }, d: 'พายุใบมีด หมุนฟัน 3 ครั้ง' });

  /* ================= MAGE ================= */
  const M = { magic: true };
  S('m_fire', 0, 1, 'Fire Bolt', { ...M, el: 'fire', proj: 'fire', mp: [8, 1.2], cd: 2.2, mult: [1.2, .25], fx: 'firebolt', d: 'ลูกไฟพุ่งใส่เป้าหมาย' });
  S('m_ignite', 0, 2, 'Ignite', { ...M, el: 'fire', proj: 'fire', mp: [10, 1.3], cd: 6, mult: [.7, .12], st: { dot: [.16, .04, 6] }, fx: 'firebolt', need: { m_fire: 2 }, d: 'จุดไฟให้ลุกไหม้ ดาเมจต่อเนื่อง' });
  S('m_inferno', 0, 2, 'Inferno', { ...M, type: 'aoe', el: 'fire', r: 42, mp: [16, 2], cd: 7, mult: [1.0, .2], st: { dot: [.1, .03, 4] }, fx: 'fire_nova', need: { m_fire: 3 }, d: 'เปลวเพลิงระเบิดเป็นวง' });
  P('m_pyro', 0, 3, 'Pyromania', { matkP: [3, 2.5] }, { need: { m_ignite: 2 }, d: 'หลงใหลไฟ MATK สูงขึ้น' });
  S('m_meteor', 0, 4, 'Meteor Fall', { ...M, type: 'aoe', el: 'fire', r: 64, mp: [34, 4], cd: 14, mult: [2.2, .35], fx: 'meteor', need: { m_inferno: 3, m_pyro: 2 }, d: 'อุกกาบาตหล่นใส่ศัตรู' });
  S('m_frost', 1, 1, 'Frost Bolt', { ...M, el: 'water', proj: 'ice', mp: [8, 1.2], cd: 2.4, mult: [1.1, .22], st: { slow: [2, .3] }, fx: 'icebolt', d: 'หอกน้ำแข็ง ทำให้ช้า' });
  S('m_nova', 1, 2, 'Frost Nova', { ...M, type: 'aoe', self: true, el: 'water', r: 48, mp: [14, 2], cd: 8, mult: [.9, .18], st: { slow: [3, .4] }, fx: 'ice_nova', need: { m_frost: 2 }, d: 'คลื่นน้ำแข็งรอบตัว' });
  S('m_freeze', 1, 2, 'Deep Freeze', { ...M, el: 'water', proj: 'ice', mp: [16, 2], cd: 10, mult: [1.0, .15], st: { stun: [1.2, .25] }, fx: 'icebolt', need: { m_frost: 3 }, d: 'แช่แข็งเป้าหมายจนขยับไม่ได้' });
  B('m_armor', 1, 3, 'Ice Armor', [16, 2], 22, [14, 2], { dr: [15, 4], shield: [8, 3] }, { aura: 'blue', ab: 'hurt', need: { m_nova: 2 }, d: 'เกราะน้ำแข็ง ลดดาเมจและมีโล่' });
  S('m_blizzard', 1, 4, 'Blizzard', { ...M, type: 'aoe', el: 'water', r: 58, hits: 3, mp: [34, 4], cd: 16, mult: [.8, .12], st: { slow: [3, .3] }, fx: 'blizzard', need: { m_freeze: 3, m_armor: 2 }, d: 'พายุหิมะ ถล่ม 3 ระลอก' });
  S('m_bolt', 2, 1, 'Thunder Bolt', { ...M, el: 'wind', proj: 'bolt', mp: [8, 1.2], cd: 2.5, mult: [1.2, .24], fx: 'bolt', d: 'สายฟ้าฟาดเป้าหมาย' });
  S('m_chain', 2, 2, 'Chain Lightning', { ...M, el: 'wind', proj: 'bolt', mp: [14, 1.6], cd: 6, mult: [1.1, .18], chain: 3, fx: 'bolt', need: { m_bolt: 2 }, d: 'สายฟ้ากระโดดต่อไปอีก 3 เป้าหมาย' });
  P('m_over', 2, 2, 'Overload', { skillP: [3, 2.5] }, { need: { m_bolt: 2 }, d: 'ชาร์จพลังเกิน ดาเมจสกิลทุกชนิดสูงขึ้น' });
  B('m_surge', 2, 3, 'Arcane Surge', [20, 2], 30, [14, 2], { matkP: [12, 4], cdr: [10, 3], mpRegP: [20, 10] }, { aura: 'blue', need: { m_over: 2 }, d: 'พลังอาคมพลุ่งพล่าน คูลดาวน์ลด ฟื้น SP เร็ว' });
  S('m_storm', 2, 4, 'Thunder Storm', { ...M, type: 'aoe', el: 'wind', r: 58, mp: [30, 4], cd: 13, mult: [1.4, .22], fx: 'storm', need: { m_chain: 3, m_surge: 2 }, d: 'พายุฟ้าผ่ากลางสนามรบ' });

  /* ================= ARCHER ================= */
  S('a_aimed', 0, 1, 'Piercing Shot', { proj: 'arrow', mp: [6, 1], cd: 2.8, mult: [1.3, .2], fx: 'arrow', d: 'ยิงธนูเจาะเกราะ' });
  S('a_head', 0, 2, 'Headshot', { proj: 'arrow', mp: [12, 1.5], cd: 7, mult: [1.9, .3], crit: 30, fx: 'arrow', need: { a_aimed: 2 }, d: 'ยิงหัว: โอกาสคริติคอลสูง' });
  P('a_eagle', 0, 2, 'Eagle Eye', { hitA: [4, 3], critA: [2, 1.5], dex: [1, 1] }, { d: 'สายตาเหยี่ยว แม่นและคริติคอลขึ้น' });
  B('a_focus', 0, 3, 'Focus', [18, 2], 26, [15, 2], { critA: [12, 3], atkP: [8, 3] }, { aura: 'gold', need: { a_head: 2 }, d: 'โฟกัสเป้า ATK และคริติคอลพุ่ง' });
  S('a_dead', 0, 4, 'Deadeye', { proj: 'arrow', mp: [34, 3], cd: 16, mult: [3.4, .55], exec: 150, crit: 40, fx: 'arrow', big: 1, need: { a_head: 3, a_focus: 2 }, d: 'นัดเดียวจอด โดยเฉพาะศัตรูเลือดต่ำ' });
  S('a_double', 1, 1, 'Double Strafe', { proj: 'arrow', hits: 2, mp: [8, 1], cd: 3, mult: [.8, .12], fx: 'arrow', d: 'ยิงสองดอกติด' });
  S('a_volley', 1, 2, 'Arrow Rain', { type: 'aoe', r: 52, mp: [14, 1.6], cd: 7, mult: [1.0, .14], fx: 'arrow_rain', need: { a_double: 2 }, d: 'ฝนธนูตกลงเป็นวง' });
  S('a_triple', 1, 2, 'Triple Volley', { proj: 'arrow', hits: 3, mp: [14, 1.5], cd: 5, mult: [.6, .09], fx: 'arrow', need: { a_double: 3 }, d: 'ยิงรัวสามดอก' });
  P('a_swift', 1, 3, 'Swift Draw', { aspdP: [4, 3], spdP: [2, 1] }, { need: { a_triple: 2 }, d: 'ชักธนูเร็ว ยิงถี่ขึ้น' });
  S('a_storm', 1, 4, 'Arrow Storm', { type: 'aoe', r: 62, hits: 3, mp: [32, 4], cd: 18, mult: [.8, .12], fx: 'arrow_rain', big: 1, need: { a_volley: 3, a_swift: 2 }, d: 'พายุธนู 3 ระลอก' });
  S('a_trap', 2, 1, 'Blast Trap', { type: 'aoe', el: 'fire', r: 40, mp: [14, 2], cd: 8, mult: [1.6, .28], fx: 'trap', d: 'กับดักระเบิด' });
  S('a_snare', 2, 2, 'Frost Trap', { type: 'aoe', el: 'water', r: 44, mp: [14, 1.8], cd: 9, mult: [.8, .12], st: { slow: [4, .4], stun: [.8, .1] }, fx: 'ice_nova', need: { a_trap: 2 }, d: 'กับดักน้ำแข็ง ศัตรูช้าและมึน' });
  S('a_poison', 2, 2, 'Poison Arrow', { proj: 'arrow', mp: [10, 1.2], cd: 5, mult: [.8, .12], st: { dot: [.14, .035, 7] }, fx: 'arrow', c: 'poison', d: 'ธนูอาบยาพิษ' });
  S('a_falcon', 2, 3, 'Falcon Strike', { proj: 'falcon', mp: [22, 3], cd: 8, mult: [2.8, .45], fx: 'falcon', need: { a_poison: 2 }, d: 'ส่งเหยี่ยวโฉบเป้าหมาย' });
  B('a_ghost', 2, 4, 'Phantom Step', [20, 2], 22, [10, 2], { fleeA: [20, 6], spdP: [18, 3], critA: [5, 2] }, { aura: 'dark', ab: 'hurt', need: { a_snare: 2, a_falcon: 2 }, d: 'ย่องเงียบ หลบง่ายและวิ่งเร็ว' });

  /* ================= CLERIC ================= */
  S('c_heal', 0, 1, 'Heal', { type: 'heal', self: true, mp: [10, 3], cd: 2, mult: [4, 7], fx: 'heal', d: 'ฟื้นฟู HP ตัวเอง' });
  B('c_regen', 0, 2, 'Renewal', [16, 2], 18, [12, 2], { regen: [1.5, .5] }, { aura: 'green', ab: 'hurt', need: { c_heal: 2 }, d: 'พรฟื้นฟู: HP ค่อยๆ ฟื้นทุกวินาที' });
  P('c_mend', 0, 2, 'Mending', { healP: [4, 4], mpRegP: [4, 3] }, { need: { c_heal: 2 }, d: 'พลังฮีลแรงขึ้น ฟื้น SP เร็วขึ้น' });
  S('c_mass', 0, 3, 'Mass Heal', { type: 'heal', self: true, mp: [36, 5], cd: 8, mult: [8, 12], fx: 'mass_heal', need: { c_heal: 4 }, d: 'ฮีลครั้งใหญ่' });
  B('c_aegis', 0, 4, 'Divine Aegis', [34, 4], 36, [15, 2], { shield: [18, 5], regen: [1, .3] }, { aura: 'gold', ab: 'hurt', need: { c_mass: 2, c_regen: 3 }, d: 'โล่ศักดิ์สิทธิ์ดูดซับดาเมจพร้อมฟื้น HP' });
  S('c_smite', 1, 1, 'Smite', { ...M, el: 'holy', proj: 'holy', mp: [8, 1.2], cd: 2.4, mult: [1.2, .22], fx: 'holybeam', d: 'แสงศักดิ์สิทธิ์ลงทัณฑ์' });
  S('c_judge', 1, 2, 'Judgement', { ...M, el: 'holy', proj: 'holy', mp: [16, 2], cd: 8, mult: [1.9, .3], st: { stun: [.7, .15] }, exec: 60, fx: 'holybeam', need: { c_smite: 2 }, d: 'พิพากษา: ดาเมจหนัก ทำให้มึน' });
  S('c_nova', 1, 2, 'Holy Nova', { ...M, type: 'aoe', self: true, el: 'holy', r: 54, mp: [20, 2.5], cd: 9, mult: [1.3, .2], fx: 'holy_nova', need: { c_smite: 3 }, d: 'คลื่นแสงรอบตัว' });
  P('c_zeal', 1, 3, 'Zeal', { matkP: [3, 2], atkP: [2, 2] }, { need: { c_judge: 2 }, d: 'ศรัทธาแรงกล้า ATK/MATK สูงขึ้น' });
  S('c_wrath', 1, 4, 'Divine Wrath', { ...M, type: 'aoe', el: 'holy', r: 56, hits: 3, mp: [34, 4], cd: 16, mult: [.9, .14], fx: 'divine', need: { c_nova: 3, c_zeal: 2 }, d: 'พระพิโรธ แสงสวรรค์ 3 ระลอก' });
  B('c_bless', 2, 1, 'Bless', [16, 2], 22, [40, 8], { str: [1, 1], dex: [1, 1], int: [1, 1], atkP: [2, 1.5], matkP: [2, 1.5] }, { aura: 'gold', d: 'อวยพร สเตตัสและพลังโจมตีเพิ่ม' });
  B('c_haste', 2, 2, 'Hasten', [18, 2], 26, [20, 3], { aspdP: [10, 3], spdP: [10, 2] }, { aura: 'blue', need: { c_bless: 2 }, d: 'เร่งความเร็วโจมตีและเดิน' });
  P('c_faith', 2, 2, 'Faith', { hpP: [3, 3], mpP: [3, 3] }, { d: 'ศรัทธา HP/SP สูงสุดเพิ่มขึ้น' });
  B('c_ward', 2, 3, 'Holy Ward', [22, 3], 24, [12, 2], { dr: [20, 5], reflect: [10, 4] }, { aura: 'shield', ab: 'hurt', need: { c_faith: 2 }, d: 'ปราการศักดิ์สิทธิ์ ลดดาเมจและสะท้อน' });
  B('c_grace', 2, 4, 'Grace', [40, 4], 50, [25, 3], { cdr: [15, 4], mpRegP: [40, 15], mpc: [10, 4], regen: [.6, .2] }, { aura: 'gold', need: { c_haste: 3, c_ward: 2 }, d: 'พระคุณ: คูลดาวน์ลด SP ฟื้นไว ใช้สกิลถูกลง' });

  /* ================= ROGUE ================= */
  S('r_stab', 0, 1, 'Backstab', { mp: [6, 1], cd: 2.6, mult: [1.4, .2], crit: 20, fx: 'stab', d: 'แทงข้างหลัง คริติคอลง่าย' });
  P('r_lethal', 0, 2, 'Lethal Edge', { critA: [3, 2.5], atkP: [0, 1] }, { d: 'คมมีดถึงตาย คริติคอลสูงขึ้น' });
  S('r_shadow', 0, 2, 'Shadow Strike', { hits: 2, mp: [14, 1.8], cd: 6, mult: [1.0, .16], crit: 25, fx: 'slash', c: 'dark', need: { r_stab: 2 }, d: 'ฟันเงา 2 ครั้งติด' });
  S('r_exec', 0, 3, 'Assassinate', { mp: [22, 3], cd: 10, mult: [2.6, .42], exec: 100, crit: 30, fx: 'stab', c: 'dark', need: { r_shadow: 2 }, d: 'ลอบสังหาร เฉือนศัตรูอ่อนแรง' });
  S('r_death', 0, 4, 'Death Mark', { mp: [36, 3], cd: 18, mult: [4, .6], exec: 180, crit: 40, st: { stun: [1, .1] }, fx: 'slash', c: 'dark', big: 1, need: { r_exec: 3, r_lethal: 3 }, d: 'ตราแห่งความตาย ดาเมจมหาศาลและมึน' });
  P('r_dodge', 1, 1, 'Evasion', { fleeA: [4, 3.2] }, { d: 'หลบหลีก FLEE สูงขึ้น' });
  S('r_smoke', 1, 2, 'Smoke Bomb', { type: 'aoe', self: true, r: 40, mp: [12, 1.5], cd: 10, mult: [.4, .06], st: { slow: [3.5, .3] }, fx: 'smoke', need: { r_dodge: 2 }, d: 'ระเบิดควัน ศัตรูช้าลง' });
  B('r_cloak', 1, 2, 'Shadow Cloak', [16, 2], 20, [10, 2], { fleeA: [25, 7], spdP: [15, 3] }, { aura: 'dark', ab: 'hurt', need: { r_dodge: 2 }, d: 'ม่านเงา หลบง่ายและวิ่งเร็ว' });
  S('r_flurry', 1, 3, 'Blade Flurry', { hits: 4, mp: [18, 2], cd: 6, mult: [.55, .08], fx: 'stab', need: { r_cloak: 2 }, d: 'ฟันรัว 4 ครั้ง' });
  S('r_dance', 1, 4, 'Blade Dance', { type: 'aoe', self: true, r: 52, hits: 3, mp: [30, 4], cd: 18, mult: [.8, .12], fx: 'whirl', c: 'dark', big: 1, need: { r_flurry: 3, r_smoke: 2 }, d: 'ร่ายรำใบมีดรอบตัว' });
  S('r_envenom', 2, 1, 'Envenom', { mp: [8, 1.2], cd: 3, mult: [1.1, .15], st: { dot: [.14, .035, 6] }, fx: 'slash', c: 'poison', d: 'ฟันอาบพิษ' });
  S('r_toxic', 2, 2, 'Toxic Cloud', { type: 'aoe', r: 44, mp: [16, 2], cd: 9, mult: [.3, .05], st: { dot: [.17, .04, 6] }, fx: 'cloud', need: { r_envenom: 2 }, d: 'หมอกพิษเป็นวง' });
  P('r_coat', 2, 2, 'Venom Coating', { skillP: [3, 2.5], ls: [0, .5] }, { need: { r_envenom: 2 }, d: 'เคลือบพิษ ดาเมจสกิลและดูดเลือด' });
  B('r_adren', 2, 3, 'Adrenaline', [20, 2], 30, [14, 2], { aspdP: [15, 4], atkP: [6, 2] }, { aura: 'red', need: { r_coat: 2 }, d: 'อะดรีนาลีนพุ่ง โจมตีเร็วขึ้นมาก' });
  S('r_plague', 2, 4, 'Plague', { type: 'aoe', r: 58, mp: [34, 4], cd: 18, mult: [.6, .1], st: { dot: [.3, .06, 8], slow: [3, .2] }, fx: 'cloud', big: 1, need: { r_toxic: 3, r_adren: 2 }, d: 'โรคระบาด พิษแรงลามทั่ววง' });

  /* ================= ALCHEMIST ================= */
  const X = { proj: 'flask' };
  S('x_bomb', 0, 1, 'Fire Bomb', { ...X, type: 'aoe', el: 'fire', r: 28, mp: [8, 1.2], cd: 3, mult: [1.2, .2], fx: 'bomb', d: 'ขว้างระเบิดไฟ' });
  S('x_cluster', 0, 2, 'Cluster Bomb', { ...X, type: 'aoe', el: 'fire', r: 44, hits: 2, mp: [16, 2], cd: 7, mult: [.8, .13], fx: 'cluster', need: { x_bomb: 2 }, d: 'ระเบิดลูกรวม 2 ระลอก' });
  S('x_napalm', 0, 2, 'Napalm', { ...X, type: 'aoe', el: 'fire', r: 50, mp: [18, 2], cd: 10, mult: [.6, .1], st: { dot: [.17, .04, 6] }, fx: 'napalm', need: { x_bomb: 3 }, d: 'เพลิงเหนียว ลุกไหม้ต่อเนื่อง' });
  P('x_demo', 0, 3, 'Demolition', { skillP: [4, 3], atkP: [0, 1] }, { need: { x_cluster: 2 }, d: 'ผู้เชี่ยวชาญวัตถุระเบิด' });
  S('x_nuke', 0, 4, 'Mega Bomb', { ...X, type: 'aoe', el: 'fire', r: 72, mp: [38, 4], cd: 20, mult: [3.0, .5], fx: 'megabomb', need: { x_napalm: 3, x_demo: 2 }, d: 'ระเบิดมหาประลัย' });
  S('x_flask', 1, 1, 'Healing Flask', { type: 'heal', self: true, mp: [9, 2.5], cd: 2.5, mult: [3, 6], fx: 'heal', d: 'ดื่มยาฟื้นฟู HP' });
  B('x_elixir', 1, 2, 'Battle Elixir', [16, 2], 26, [30, 5], { atkP: [8, 3], aspdP: [6, 2], hitA: [5, 2] }, { aura: 'green', need: { x_flask: 2 }, d: 'ยาเสริมพลังต่อสู้' });
  P('x_potmaster', 1, 2, 'Potion Master', { potP: [10, 8], healP: [3, 3] }, { need: { x_flask: 2 }, d: 'ยาทุกชนิดฟื้นฟูแรงขึ้น' });
  B('x_skin', 1, 3, 'Stoneskin Potion', [20, 3], 24, [14, 2], { dr: [25, 5], shield: [6, 3] }, { aura: 'shield', ab: 'hurt', need: { x_potmaster: 2 }, d: 'ยาผิวหิน ลดดาเมจและมีโล่' });
  B('x_grand', 1, 4, 'Grand Elixir', [40, 4], 55, [25, 3], { all: [2, 1], atkP: [8, 3], matkP: [8, 3], regen: [.8, .25] }, { aura: 'green', need: { x_elixir: 3, x_skin: 2 }, d: 'น้ำยาอมตะ เสริมทุกสเตตัสและฟื้น HP' });
  S('x_acid', 2, 1, 'Acid Flask', { ...X, mp: [8, 1.1], cd: 3, mult: [1.0, .15], st: { dot: [.14, .035, 6], slow: [2, .2] }, fx: 'acid', d: 'ขวดกรดกัดกร่อน' });
  S('x_shock', 2, 2, 'Shock Coil', { type: 'aoe', el: 'wind', r: 38, mp: [16, 2], cd: 9, mult: [.9, .15], st: { stun: [1, .2] }, fx: 'coil', need: { x_acid: 2 }, d: 'ขดลวดช็อตไฟฟ้า ศัตรูมึน' });
  S('x_cryo', 2, 2, 'Cryo Flask', { ...X, type: 'aoe', el: 'water', r: 46, mp: [14, 1.8], cd: 8, mult: [.9, .14], st: { slow: [4, .4] }, fx: 'ice_nova', need: { x_acid: 2 }, d: 'ขวดแช่แข็ง' });
  P('x_gear', 2, 3, 'Tinker Gear', { aspdP: [3, 2.5], critA: [2, 1.5] }, { need: { x_shock: 2 }, d: 'เฟืองกลปรับแต่ง โจมตีเร็วขึ้น' });
  B('x_over', 2, 4, 'Overclock', [30, 3], 40, [14, 2], { aspdP: [22, 5], cdr: [15, 4] }, { aura: 'blue', need: { x_gear: 2, x_cryo: 2 }, d: 'โอเวอร์คล็อก เร่งทุกอย่างสุดขีด' });


  /* ===== extra hand-authored skills for the second path of each class ===== */
  S('w_charge', 1, 2, 'Shield Charge', { mp: [10, 1.4], cd: 6, mult: [1.1, .15], st: { stun: [.6, .1], slow: [2, .2] }, fx: 'bash', need: { w_bash: 2 }, d: 'พุ่งชนด้วยโล่ ศัตรูมึนและช้า' });
  P('w_oath', 1, 2, 'Iron Oath', { hpP: [3, 2], dr: [1, .8], reflect: [2, 1.5] }, { d: 'คำสาบานเหล็ก ถึกและสะท้อนดาเมจเล็กน้อย' });
  B('w_second', 1, 3, 'Second Wind', [16, 2], 30, [8, 1], { regen: [2, .6] }, { aura: 'green', ab: 'hurt', need: { w_guard: 2 }, d: 'ลมหายใจที่สอง ฟื้น HP ต่อเนื่อง' });
  S('w_hammer', 1, 3, 'Hammer Fall', { mp: [20, 2], cd: 12, mult: [2.4, .4], st: { stun: [1, .15] }, fx: 'bash', big: 1, need: { w_charge: 2 }, d: 'ทุบค้อนลงหนักๆ มึนนาน' });
  S('w_stomp', 1, 3, 'Titan Stomp', { type: 'aoe', self: true, r: 50, mp: [24, 3], cd: 14, mult: [1.4, .2], st: { slow: [3, .3], stun: [.6, .1] }, fx: 'quake', big: 1, need: { w_quake: 2 }, d: 'กระทืบพื้นสะเทือนทั้งสนาม' });
  S('m_lance', 1, 2, 'Ice Lance', { ...M, el: 'water', proj: 'ice', mp: [12, 1.6], cd: 4, mult: [1.5, .25], crit: 0, fx: 'icebolt', need: { m_frost: 2 }, d: 'หอกน้ำแข็งเจาะลึก' });
  S('m_squall', 1, 2, 'Snow Squall', { ...M, type: 'aoe', el: 'water', r: 44, mp: [14, 1.8], cd: 9, mult: [.8, .13], st: { slow: [3, .3] }, fx: 'blizzard', need: { m_frost: 2 }, d: 'พายุหิมะย่อมๆ หน่วงศัตรู' });
  P('m_winter', 1, 2, 'Winter Mind', { matkP: [2, 2], mpRegP: [5, 4] }, { d: 'จิตแห่งฤดูหนาว MATK สูง ฟื้น SP เร็ว' });
  S('m_prison', 1, 3, 'Glacial Prison', { ...M, type: 'aoe', self: true, el: 'water', r: 42, mp: [26, 3], cd: 13, mult: [1.0, .15], st: { stun: [1.5, .25] }, fx: 'ice_nova', big: 1, need: { m_nova: 2 }, d: 'คุกน้ำแข็ง ศัตรูรอบตัวแข็งค้าง' });
  S('m_comet', 1, 3, 'Glacial Comet', { ...M, el: 'water', proj: 'ice', mp: [26, 3], cd: 12, mult: [2.8, .45], fx: 'icebolt', need: { m_lance: 2 }, d: 'ดาวหางน้ำแข็งพุ่งใส่เป้าหมาย' });
  S('a_net', 2, 1, 'Net Trap', { type: 'aoe', r: 36, mp: [12, 1.5], cd: 9, mult: [.5, .08], st: { stun: [1.2, .2] }, fx: 'trap', c: 'ice', d: 'กับดักตาข่าย ศัตรูขยับไม่ได้' });
  S('a_spike', 2, 2, 'Spike Trap', { type: 'aoe', r: 34, mp: [16, 2], cd: 10, mult: [2.0, .35], fx: 'trap', need: { a_net: 2 }, d: 'กับดักหนามแหลม ดาเมจหนัก' });
  P('a_hawk', 2, 2, 'Hawk Sight', { hitA: [3, 3], critA: [1, 1.5], dex: [1, 1] }, { d: 'สายตาเหยี่ยว แม่นยำขึ้น' });
  B('a_camo', 2, 3, 'Camouflage', [18, 2], 24, [12, 2], { fleeA: [18, 5], critA: [10, 3] }, { aura: 'dark', ab: 'hurt', need: { a_hawk: 2 }, d: 'พรางตัว หลบง่ายและคริติคอลสูง' });
  B('a_bond', 2, 3, 'Beast Bond', [20, 2], 28, [16, 2], { atkP: [10, 3], aspdP: [6, 2] }, { aura: 'green', need: { a_spike: 2 }, d: 'พันธะสัตว์ร้าย ได้รับพลังจากเพื่อนสี่ขา' });
  S('c_flame', 0, 2, 'Holy Flame', { ...M, type: 'aoe', el: 'holy', r: 42, mp: [18, 2], cd: 8, mult: [.9, .15], st: { dot: [.14, .035, 5] }, fx: 'holy_nova', need: { c_smite: 2 }, d: 'เปลวศักดิ์สิทธิ์ลุกไหม้' });
  S('c_chastise', 0, 2, 'Chastise', { ...M, el: 'holy', proj: 'holy', mp: [12, 1.5], cd: 5, mult: [1.4, .22], st: { slow: [2.5, .3] }, fx: 'holybeam', need: { c_smite: 2 }, d: 'ตีสั่งสอน ศัตรูช้าลง' });
  B('c_blade', 0, 3, 'Spirit Blade', [20, 2], 26, [16, 2], { atkP: [8, 3], matkP: [8, 3], ls: [3, 1] }, { aura: 'gold', need: { c_zeal: 2 }, d: 'ดาบวิญญาณ ดาเมจและดูดเลือด' });
  S('c_pillar', 0, 3, 'Pillar of Light', { ...M, type: 'aoe', el: 'holy', r: 40, mp: [24, 3], cd: 11, mult: [1.6, .25], st: { stun: [.9, .15] }, fx: 'divine', need: { c_flame: 2 }, d: 'เสาแสงถล่มลงมา' });
  P('c_sanct', 0, 3, 'Sanctified', { matkP: [2, 2], critA: [1, 1], skillP: [2, 2] }, { need: { c_judge: 2 }, d: 'ชำระล้าง ดาเมจศักดิ์สิทธิ์แรงขึ้น' });
  S('r_spit', 2, 1, 'Venom Spit', { proj: 'arrow', mp: [8, 1], cd: 3, mult: [.9, .14], st: { dot: [.15, .04, 6], slow: [2, .2] }, fx: 'arrow', c: 'poison', d: 'พ่นพิษใส่ศัตรู' });
  S('r_stink', 2, 2, 'Stink Bomb', { type: 'aoe', r: 42, mp: [14, 1.8], cd: 9, mult: [.35, .06], st: { slow: [3.5, .3], dot: [.12, .03, 5] }, fx: 'cloud', need: { r_spit: 2 }, d: 'ระเบิดเหม็น ศัตรูช้าและป่วย' });
  P('r_blight', 2, 2, 'Blight', { skillP: [2, 2], ls: [0, .6] }, { d: 'โรคร้ายกัดกร่อน ดาเมจสกิลสูง' });
  B('r_aura', 2, 3, 'Toxic Aura', [18, 2], 22, [12, 2], { reflect: [15, 5], fleeA: [8, 3] }, { aura: 'green', ab: 'hurt', need: { r_blight: 2 }, d: 'ออร่าพิษ สะท้อนความเจ็บปวด' });
  S('r_epidemic', 2, 3, 'Epidemic', { type: 'aoe', self: true, r: 50, mp: [26, 3], cd: 14, mult: [.4, .07], st: { dot: [.22, .05, 7] }, fx: 'cloud', need: { r_stink: 2 }, d: 'โรคระบาดรอบตัว' });
  S('x_toss', 1, 1, 'Potion Toss', { ...X, type: 'aoe', el: 'water', r: 26, mp: [8, 1.1], cd: 3, mult: [1.1, .17], fx: 'bomb', c: 'water', d: 'ขว้างขวดยาใส่ศัตรู' });
  B('x_tonic', 1, 2, 'Regen Tonic', [16, 2], 22, [14, 2], { regen: [1.2, .4] }, { aura: 'green', ab: 'hurt', need: { x_flask: 2 }, d: 'ยาบำรุง ฟื้น HP ต่อเนื่อง' });
  P('x_vigor', 1, 2, 'Vigor', { hpP: [3, 3], healP: [2, 2] }, { d: 'ร่างกายแกร่งจากยา' });
  B('x_ward', 1, 3, 'Warding Draught', [20, 3], 24, [12, 2], { dr: [15, 4], reflect: [8, 3] }, { aura: 'shield', ab: 'hurt', need: { x_vigor: 2 }, d: 'ยาป้องกัน ลดและสะท้อนดาเมจ' });
  B('x_tinct', 1, 3, 'Tincture of Power', [22, 3], 28, [16, 2], { atkP: [8, 3], matkP: [8, 3], critA: [5, 2] }, { aura: 'red', need: { x_elixir: 2 }, d: 'ยาเข้มข้น เพิ่มพลังโจมตีทุกชนิด' });

  /* ================= CLASSES: 2 paths each ================= */
  const JOBS = {}, PATHMAP = { warrior: [[0, 2], [1]], mage: [[0, 2], [1]], archer: [[0, 1], [2]], cleric: [[1], [0, 2]], rogue: [[0, 1], [2]], alchemist: [[0, 2], [1]] };
  const PX = { warrior: 'w_', mage: 'm_', archer: 'a_', cleric: 'c_', rogue: 'r_', alchemist: 'x_' };
  // remap old branch ids → 2 path indexes. skills authored with br=old branch; new extras already carry their path-old-branch id
  const J = (id, o) => { const j = Object.assign({ id, look: id }, o); j.sk = Object.keys(SK).filter(k => k.startsWith(PX[id])); const map = PATHMAP[id]; j.sk.forEach(k => { const s = SK[k]; s.path = map.findIndex(a => a.includes(s.br)); if (s.path < 0) throw new Error('bad path ' + k); }); JOBS[id] = j; };
  J('warrior', { n: 'นักรบ', e: 'Warrior', icon: 'sword', role: 'แนวหน้า ถึก ตีใกล้', diff: 1, hp: 85, hpL: 15, mp: 12, mpL: 2, range: 20, aspd: .9, w: 'sword', wt: 'sword', type: 'melee', d: 'ผู้กล้าแห่งแนวหน้า เลือกเป็นนักรบคลั่งหรือผู้พิทักษ์โล่',
    br: [{ n: 'Berserker', t: 'ปรมาจารย์ดาบคลั่ง', i: 'heart', d: 'ดาเมจสูง ดูดเลือด คริติคอล ตีวงกว้าง ตะโกนศึก', sw: { str: 4, agi: 2.5, vit: 2, dex: 2, luk: 1 } }, { n: 'Guardian', t: 'ผู้พิทักษ์โล่', i: 'shield', d: 'ถึกสุดๆ โล่ มึน กระทืบ สะท้อนดาเมจ', sw: { vit: 4, str: 3, dex: 1, agi: 1 } }] });
  J('mage', { n: 'จอมเวท', e: 'Mage', icon: 'staff', role: 'เวทระยะไกล ดาเมจสูง เปราะบาง', diff: 2, hp: 40, hpL: 7, mp: 38, mpL: 6, range: 95, aspd: 1.1, w: 'staff', wt: 'staff', type: 'magic', d: 'ผู้ควบคุมธาตุ เลือกสายไฟ-สายฟ้า หรือสายน้ำแข็ง',
    br: [{ n: 'Elementalist', t: 'จอมธาตุไฟ-สายฟ้า', i: 'flame', d: 'ไฟเผา อุกกาบาต สายฟ้ากระโดด เสริมพลังเวท', sw: { int: 4, dex: 2, agi: 1.5, vit: 1.5 } }, { n: 'Cryomancer', t: 'จอมน้ำแข็ง', i: 'snow', d: 'หน่วง แช่แข็ง คุมสนามรบ เกราะน้ำแข็ง', sw: { int: 4, dex: 2.5, vit: 2, agi: 1 } }] });
  J('archer', { n: 'นักธนู', e: 'Archer', icon: 'bow', role: 'ยิงไกล ว่องไว คริติคอล', diff: 2, hp: 50, hpL: 9, mp: 22, mpL: 3, range: 105, aspd: .8, w: 'bow', wt: 'bow', type: 'ranged', d: 'นักยิงแม่นปืน เลือกสายพลแม่นธนูรัวยิง หรือนักวางกับดัก',
    br: [{ n: 'Sharpshooter', t: 'พลแม่นธนู', i: 'target', d: 'ยิงหนัก ยิงรัว ฝนธนู คริติคอลสูง', sw: { dex: 4, agi: 3, luk: 2, str: 1, vit: 1 } }, { n: 'Trapper', t: 'นักวางกับดัก', i: 'trap', d: 'กับดัก พิษ เหยี่ยว พรางตัว', sw: { dex: 4, int: 1.5, agi: 2, luk: 2, vit: 1.5 } }] });
  J('cleric', { n: 'นักบวช', e: 'Cleric', icon: 'cross', role: 'ฮีล เสริมพลัง ตีศักดิ์สิทธิ์', diff: 2, hp: 60, hpL: 11, mp: 34, mpL: 5, range: 20, aspd: 1.0, w: 'mace', wt: 'mace', type: 'melee', d: 'ผู้รับใช้แสงสว่าง เลือกสายผู้พิพากษา หรือสายผู้รักษา-สนับสนุน',
    br: [{ n: 'Templar', t: 'ผู้พิพากษา', i: 'sun', d: 'เวทศักดิ์สิทธิ์โจมตี พิพากษา เสาแสง ดาบวิญญาณ', sw: { int: 4, dex: 2, vit: 2, str: 1 } }, { n: 'Saint', t: 'ผู้รักษา-สนับสนุน', i: 'heart', d: 'ฮีลแรง โล่ศักดิ์สิทธิ์ อวยพร เร่งความเร็ว', sw: { int: 3.5, vit: 3, dex: 1.5, agi: 1.5 } }] });
  J('rogue', { n: 'โจร', e: 'Rogue', icon: 'dagger', role: 'ตีเร็ว คริติคอล หลบเก่ง', diff: 3, hp: 55, hpL: 10, mp: 18, mpL: 3, range: 18, aspd: .62, w: 'dagger', wt: 'dagger', type: 'melee', d: 'นักฆ่าเงามืด เลือกสายลอบสังหาร-เงา หรือสายวางยาพิษ',
    br: [{ n: 'Shadowblade', t: 'ดาบเงา', i: 'skull', d: 'คริติคอล ปลิดชีพ หลบหลีก ฟันรัว ใบมีดหมุน', sw: { agi: 4.5, str: 3, luk: 2.5, dex: 2, vit: 1.5 } }, { n: 'Poisoner', t: 'นักวางยา', i: 'skull', d: 'พิษต่อเนื่อง หมอกพิษ โรคระบาด', sw: { agi: 3.5, dex: 3, str: 2.5, luk: 2, vit: 1 } }] });
  J('alchemist', { n: 'นักเล่นแร่แปรธาตุ', e: 'Alchemist', icon: 'flask', role: 'ระเบิด ยา และเครื่องกล', diff: 3, hp: 60, hpL: 11, mp: 26, mpL: 4, range: 85, aspd: .95, w: 'flask', wt: 'mace', type: 'ranged', d: 'นักทดลองสุดแปลก เลือกสายระเบิด-เครื่องกล หรือสายปรุงยา',
    br: [{ n: 'Demolitionist', t: 'นักระเบิด-ประดิษฐ์', i: 'bomb', d: 'ระเบิด เพลิงเหนียว กรด ช็อตไฟฟ้า โอเวอร์คล็อก', sw: { dex: 4, int: 2.5, agi: 2, vit: 1.5, str: 1 } }, { n: 'Brewer', t: 'นักปรุงยา', i: 'potion', d: 'ฮีล เสริมพลัง ผิวหิน ยาอมตะ', sw: { int: 3, vit: 3, dex: 2.5, agi: 1.5 } }] });

  /* ================= GENERATED NODES (modifiers + stat nodes), ~45 per path ================= */
  const ROM = ['I', 'II', 'III', 'IV', 'V'];
  const STATN = [['Brawn', { atkP: [2, 1.5] }, 'ATK'], ['Arcana', { matkP: [2, 1.5] }, 'MATK'], ['Vitality', { hpP: [3, 2] }, 'HP'], ['Wellspring', { mpP: [3, 2] }, 'SP'], ['Precision', { hitA: [3, 2], critA: [1, .8] }, 'แม่นยำ'], ['Reflex', { fleeA: [3, 2] }, 'หลบ'], ['Swiftness', { aspdP: [2, 1.2] }, 'ความเร็วโจมตี'], ['Fleetfoot', { spdP: [3, 1.5] }, 'ความเร็วเดิน'], ['Resilience', { dr: [1, .8] }, 'ลดดาเมจ'], ['Recovery', { hpRegP: [10, 6] }, 'ฟื้น HP'], ['Insight', { mpRegP: [10, 6] }, 'ฟื้น SP'], ['Mastery', { skillP: [2, 1.3] }, 'ดาเมจสกิล'], ['Focus', { critA: [1.5, 1] }, 'CRIT'], ['Bulwark', { dr: [.6, .6], hpP: [2, 1.5] }, 'ถึก'], ['Efficiency', { mpc: [2, 1.5] }, 'ประหยัด SP'], ['Tempo', { cdr: [2, 1.2] }, 'ลดคูลดาวน์']];
  const STATN_PRI = { warrior: [0, 2, 8, 6, 11, 12, 9, 4], mage: [1, 11, 3, 10, 14, 15, 5, 8], archer: [4, 6, 12, 0, 11, 5, 7, 15], cleric: [1, 2, 8, 9, 3, 11, 15, 10], rogue: [6, 12, 5, 0, 4, 11, 7, 9], alchemist: [11, 2, 0, 1, 15, 6, 8, 3] };
  const modAdd = (cid, pi, parent, kind, n) => {
    const p = SK[parent], tag = { a: p.type === 'buff' ? 'Potency' : p.type === 'heal' ? 'Amplify' : 'Might', b: 'Haste', c: p.type === 'buff' ? 'Duration' : p.type === 'heal' ? 'Efficiency' : p.type === 'aoe' ? 'Reach' : p.st && p.st.dot ? 'Venom' : p.st && (p.st.stun || p.st.slow) ? 'Control' : 'Precision' }[kind];
    const desc = { a: p.type === 'buff' ? 'ผลของบัฟแรงขึ้น +6%/Lv' : p.type === 'heal' ? 'ฮีลแรงขึ้น +7%/Lv' : 'ดาเมจ +7%/Lv', b: 'คูลดาวน์ −5%/Lv', c: p.type === 'buff' ? 'ระยะเวลาบัฟ +8%/Lv' : p.type === 'heal' ? 'ฮีลแรงขึ้น +5%/Lv' : p.type === 'aoe' ? 'รัศมีกว้างขึ้น +6%/Lv' : p.st && p.st.dot ? 'พิษ/ไฟต่อเนื่องแรงขึ้น +10%/Lv' : p.st && (p.st.stun || p.st.slow) ? 'ระยะเวลามึน/หน่วง +10%/Lv' : 'คริติคอล +4/Lv' }[kind];
    const id = parent + '_' + kind;
    SK[id] = { id, type: 'mod', of: parent, k: kind, br: p.br, path: pi, t: Math.min(4, p.t + (kind === 'a' ? 0 : 1)), lv: TLV[Math.min(3, p.t - 1 + (kind === 'a' ? 0 : 1))], max: 5, n: p.n + ': ' + tag, need: { [parent]: kind === 'a' ? 2 : 3 }, d: desc, mp: [0, 0], cd: 0, icon: p.fx };
    JOBS[cid].sk.push(id);
  };
  const statAdd = (cid, pi, tmpl, tier, idx) => {
    const [nm, mods, lab] = STATN[tmpl], id = `${cid[0]}${pi}_${nm.toLowerCase()}_${tier}`;
    const scale = [1, 1.5, 2][tier];
    const m = {}; for (const k in mods) m[k] = [mods[k][0] * scale, mods[k][1] * scale];
    SK[id] = { id, type: 'passive', br: pi, path: pi, t: 1 + tier + (tier ? 0 : 0), lv: TLV[Math.min(3, tier + 1)] > 1 ? [1, 8, 15][tier] : 1, max: 5, n: `${nm} ${ROM[tier]}`, mods: m, mp: [0, 0], cd: 0, need: tier ? { [`${cid[0]}${pi}_${nm.toLowerCase()}_${tier - 1}`]: 3 } : undefined, d: `${lab} สูงขึ้น (โหนดสเตตัส)` };
    JOBS[cid].sk.push(id);
  };
  for (const cid in JOBS) {
    const j = JOBS[cid];
    for (let pi = 0; pi < 2; pi++) {
      const core = j.sk.filter(k => SK[k].path === pi && SK[k].type !== 'mod');
      let n = core.length;
      for (const k of core.slice()) { const s = SK[k]; if (s.type === 'passive') continue; ['a', 'b', 'c'].forEach(kind => { modAdd(cid, pi, k, kind); n++; }); }
      const pri = STATN_PRI[cid]; let c = 0, tier = 0, ti = 0;
      while (n < 45) { const tmpl = pri[(ti + pi * 3) % pri.length]; const t2 = Math.floor(ti / pri.length); statAdd(cid, pi, tmpl, Math.min(2, t2), c); n++; ti++; if (ti > 40) break; }
    }
  }
  for (const cid in JOBS) { const j = JOBS[cid]; j.sk.forEach((k, i) => { SK[k].ord = i; }); j.br.forEach((b, i) => { b.ord = j.sk.filter(k => SK[k].path === i); }); }

  const MODN = { atkP: ['ATK', '%'], matkP: ['MATK', '%'], aspdP: ['ความเร็วโจมตี', '%'], critA: ['CRIT', ''], fleeA: ['FLEE', ''], hitA: ['HIT', ''], spdP: ['ความเร็วเดิน', '%'], dr: ['ลดดาเมจรับ', '%'], hpP: ['HP สูงสุด', '%'], mpP: ['SP สูงสุด', '%'], mpRegP: ['ฟื้น SP', '%'], hpRegP: ['ฟื้น HP', '%'], regen: ['ฟื้น HP/วิ', '% ของสูงสุด'], ls: ['ดูดเลือด', '%'], reflect: ['สะท้อนดาเมจ', '%'], skillP: ['ดาเมจสกิล', '%'], healP: ['พลังฮีล', '%'], cdr: ['ลดคูลดาวน์', '%'], mpc: ['ลดค่า SP สกิล', '%'], shield: ['โล่ดูดซับ', '% ของ HP'], potP: ['ยาฟื้นฟูแรงขึ้น', '%'], str: ['STR', ''], agi: ['AGI', ''], vit: ['VIT', ''], int: ['INT', ''], dex: ['DEX', ''], luk: ['LUK', ''], all: ['ทุกสเตตัส', ''] };
  window.CLS = { SK, JOBS, MODN, ORDER: ['warrior', 'mage', 'archer', 'cleric', 'rogue', 'alchemist'] };
})();
