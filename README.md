# Eclipse Frontier

เกม MMORPG แนว pixel art 2D top-down เล่นบนเว็บ (MVP เดโมออฟไลน์) ไม่ต้อง build

## เล่น
```bash
python3 -m http.server 8080
```
เปิด http://localhost:8080 (หรือเปิด `index.html` ตรงๆ ก็ได้)

## ควบคุม
- คลิก/แตะพื้น = เดิน · คลิกมอนสเตอร์ = ล็อกเป้า · คลิก NPC ในเมือง = คุย
- WASD/ลูกศร = เดินเอง · `1-3` สกิล · `4` ยา · `Space` เปิด/ปิดออโต้
- `B` กระเป๋า · `C` การ์ด · `Q` ภารกิจ

## หน้าตา/UX
HUD ปรับตามภาพอ้างอิงของ MMORPG แนว RO: Basic Info (Base/Job Lv, HP/SP/EXP, ปุ่มแต้มสถานะ), กรอบเป้าหมาย, มินิแมพพร้อมซูม, ภารกิจ, แชทหลายแท็บ, Hotbar 2 แถว (1-9 / F1-F9) ลากสกิลวางได้, ปุ่ม AUTO/ตั้งค่า, เมนูกริด, ป้ายชื่อ NPC. ปุ่มที่ติดป้าย "เร็วๆ นี้" (ปาร์ตี้/กิลด์/ตลาด ฯลฯ) ยังไม่มีฟังก์ชัน

## ระบบที่มี (แนว Ragnarok — ยกมาเฉพาะ "กลไก" ตั้งชื่อและอาร์ตเป็นของเราเอง)
- **Stat 6 ตัว** STR/AGI/VIT/INT/DEX/LUK · แจกด้วย Stat Point (ต้นทุน floor((ค่า−1)/10)+2, ได้ floor((Lv−1)/5)+3 ต่อเลเวล) · มีปุ่มแจกอัตโนมัติ
- **สูตรคำนวณ** HIT=175+Lv+DEX+⌊LUK/3⌋, FLEE=100+Lv+AGI+⌊LUK/5⌋, โอกาสโดน=80+HIT−FLEE (5–95%), CRIT ไม่สนใจ FLEE/DEF ×1.4, ATK/MATK จาก stat, Soft DEF จาก VIT, ASPD จาก AGI/DEX
- **Base Level / Job Level** แยกกัน · Job Level ให้ Skill Point · สกิลมีเลเวลและเงื่อนไขต้องมี (prerequisite)
- **สายอาชีพ 2 ชั้น** Novice → Swordsman/Mage/Archer/Acolyte/Thief → Knight/Wizard/Hunter/Priest/Assassin (10 อาชีพ, ~30 สกิล)
- **ธาตุ** (ไร้ธาตุ/น้ำ/ดิน/ไฟ/ลม/ศักดิ์สิทธิ์/อันเดด) และ **ขนาดมอนสเตอร์** (เล็ก/กลาง/ใหญ่) × ชนิดอาวุธ
- **ตีบวก** แบบ safe limit (อาวุธ WLv1-4 = +7/+6/+5/+4, เกราะ +4) + pity
- การ์ดดรอป (มีโบนัสดาเมจต่อขนาดมอนสเตอร์), ออโต้ตี/ออโต้สกิล/ฮีล/ยา, ภารกิจรายวัน, ล็อกอินรายวัน, รางวัลออฟไลน์, 4 แผนที่, บอสมี telegraph

## ที่ยังไม่ใช่ของ RO จริง / ยังไม่มี
- **ตารางธาตุและตาราง size เป็นค่าประมาณ** (ยืนยันทิศทางได้ แต่ตัวเลขทุกช่องไม่ได้ตรวจกับต้นฉบับ) · ตีบวกพลาดแล้วลด −1 ไม่ใช่พังไอเทม
- ไม่มี: ปาร์ตี้/กิลด์/WoE/PvP, คลัง Kafra, สัตว์เลี้ยง/พาหนะ, ระบบคราฟต์, การ์ดบนช่องอุปกรณ์ (ของเราใช้ช่องการ์ดรวม), มอนสเตอร์/ไอเทมระดับหลายพันรายการ
- **ยังไม่ใช่ออนไลน์จริง** ผู้เล่นอื่นและแชทโลกเป็นบอตจำลอง ต้องเพิ่ม server (WebSocket)

## v5 — classes, items, world
- **Classes (classes.js):** 6 classes × 2 career paths, each ~45 skill-tree nodes (core skills, modifier nodes, passive stat nodes).
- **Items (items.js):** 1,300+ item ids (W/A/R/C/E/M/K/S prefixes), 6 rarities, refine +0…+20 with breakage and protection scrolls, random extra options, rune sockets + rune merging, sets with 2/4/6-piece bonuses, consumables/materials/cards.
- **World (world.js):** 40 maps in 4 regions (each map up to 3072×1920 px), ~115 monsters generated from level curves, 4 hub towns with a warp NPC.
- `icons.js` (original procedural pixel icons) is drafted but not yet wired in — planned as phase 4 (replace all emoji in UI).
- Saves use key `eclipse_frontier_v5` (older saves are not compatible).
