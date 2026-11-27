// ด่านตรวจว่าแพ็กเกจที่จะส่งออกมีแต่ของที่ตั้งใจเปิด ไม่มีเอกสารภายในหลุดไปด้วย
//   node scripts/check-package.mjs
//
// ทำไมต้องมี ผู้ใช้สั่ง 2026-11-27 ว่าข้อมูลบริษัทห้ามหลุดออกไปเด็ดขาด
// ก่อนตั้ง files ใน package.json การ publish จะส่งทั้ง repo 1,292 ไฟล์ 24.4 MB
// รวมกติกาธุรกิจของ One CMS และ AI Adoption Tracker เอกสารภายใน และรหัสไฟล์ Figma
// ลบของที่ publish ไปแล้วออกจาก registry ไม่ได้จริง จึงต้องกันที่ด่านนี้ ไม่ใช่กันด้วยความระมัดระวัง
import { execFileSync } from 'node:child_process'

// npm ใส่สามไฟล์นี้ให้เสมอ ไม่ว่าจะตั้ง files ว่าอะไร
const ALWAYS = new Set(['package.json', 'README.md', 'LICENSE'])
const ALLOWED_PREFIX = 'dist/'
// ตาข่ายชั้นสอง เผื่อ files ถูกแก้จนรั่ว ชื่อพวกนี้ต้องไม่โผล่ในแพ็กเกจเด็ดขาด
const NEVER = [/^context\//, /^docs\//, /^candidates\//, /^scripts\//, /^prototype\//, /^\.storybook\//, /^foundations\//, /^molecules\//, /^organisms\//, /^tokens\/figma/, /^\.env/, /AGENTS\.md$/, /CLAUDE\.md$/]

const raw = execFileSync('npm', ['pack', '--dry-run', '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
const info = JSON.parse(raw)[0]
const files = info.files.map((f) => f.path)

const outside = files.filter((f) => !ALWAYS.has(f) && !f.startsWith(ALLOWED_PREFIX))
const forbidden = files.filter((f) => NEVER.some((re) => re.test(f)))

if (forbidden.length > 0) {
  console.error(`✗ แพ็กเกจมีไฟล์ที่ห้ามส่งออก ${forbidden.length} ไฟล์`)
  for (const f of forbidden.slice(0, 20)) console.error(`  - ${f}`)
  process.exit(1)
}
if (outside.length > 0) {
  console.error(`✗ แพ็กเกจมีไฟล์นอก ${ALLOWED_PREFIX} ${outside.length} ไฟล์ ต้องอยู่ใน files ของ package.json เท่านั้น`)
  for (const f of outside.slice(0, 20)) console.error(`  - ${f}`)
  process.exit(1)
}
const mb = (info.unpackedSize / 1024 / 1024).toFixed(1)
console.log(`✓ แพ็กเกจมี ${files.length} ไฟล์ ${mb} MB อยู่ใน ${ALLOWED_PREFIX} ทั้งหมด ไม่มีเอกสารภายในหลุด`)
