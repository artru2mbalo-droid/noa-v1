# Narong Online Academy — Chat Learning Platform (V7.1 MVP)

แพลตฟอร์มแชทเรียนรู้ออนไลน์ พร้อมระบบแบบทดสอบในแชท ยืนยันข้อมูล 14 ฟิลด์ ออกเกียรติบัตร PNG/PDF จากแบบฟอร์มทางการอัตโนมัติ และบันทึกข้อมูล 18 คอลัมน์เชื่อม Google Sheets / Supabase

> **ออกแบบตามมาตรฐาน V7.1:** รองรับการเปิดใช้งานได้ทันทีโดยไม่ต้องติดตั้ง Node.js หรือฐานข้อมูลก่อน

---

## โครงสร้างไฟล์ในโปรเจกต์

- `index.html` — หน้าหลักของแพลตฟอร์มแชทเรียนรู้ออนไลน์ (4 แท็บ: แชทเรียน, ฐานข้อมูล 18 คอลัมน์, ตรวจสอบเกียรติบัตร, ตั้งค่า)
- `css/styles.css` — สไตล์ธีม Navy & Gold ตามอัตลักษณ์ Narong Online Academy (รองรับมือถือ)
- `js/data.js` — 13 หมวดหมู่วิชา, 4 ระดับผู้เรียน, คอร์สมาตรฐานพร้อมคลังข้อสอบ (`AFM6H`, `AIL30H`, `BIZ6H`) และตัวออกแบบคอร์สใหม่ 12 หัวข้อ
- `js/certificate.js` — ระบบเรนเดอร์เกียรติบัตรแบบ Deterministic บน HTML5 Canvas ทับไฟล์ฟอร์มทางการ `assets/NOA_Certificate_Form.webp` (แทนที่เฉพาะ 5 ฟิลด์ที่อนุญาต + ตรวจจับคำต้องห้าม)
- `js/storage.js` — ระบบจัดเก็บทะเบียนในเครื่อง (`localStorage`), สร้าง `Certificate ID` กันซ้ำ, ส่งออก TSV/CSV และส่งข้อมูลไป Google Sheets
- `js/app.js` — State Machine Controller ครบวงจร (`COURSE_DESIGN` → `LEARNING` → `REVIEW` → `TESTING` → `FAILED`/`PASSED` → `DATA_CONFIRMED` → `CERTIFICATE_ISSUED` → `RECORD_READY` → `RECORDED`)
- `assets/NOA_Certificate_Form.webp` — แบบฟอร์มเกียรติบัตรทางการ 16:9
- `apps-script/Code.gs` — สคริปต์สำหรับติดตั้งใน Google Sheets เพื่อรับข้อมูล 18 คอลัมน์และกันรหัสซ้ำอัตโนมัติ
- `supabase/schema.sql` — สคีมา PostgreSQL/Supabase สำหรับขยายสู่ระบบ Production เต็มรูปแบบ

---

## วิธีเปิดใช้งาน

เนื่องจากเบราว์เซอร์บางรุ่นอาจจำกัดการส่งออกภาพจาก Canvas เมื่อเปิดผ่าน `file://` แนะนำให้เปิดผ่าน Local HTTP Server อย่างใดอย่างหนึ่ง เช่น:
- **VS Code Live Server:** คลิกขวาที่ `index.html` → *Open with Live Server*
- หรือ Deploy โฟลเดอร์นี้ขึ้น **Netlify / Vercel / Cloudflare Pages / GitHub Pages** เพื่อใช้งานออนไลน์ผ่าน HTTPS ได้ทันที (รองรับทั้ง Canvas, Clipboard และการเชื่อม Google Sheets เต็มรูปแบบ)

---

## วิธีเชื่อมต่อ Google Sheets (Auto-Sync 18 คอลัมน์)

1. เปิด Google Sheet ของสถาบัน
2. ไปที่เมนู **Extensions → Apps Script**
3. คัดลอกโค้ดทั้งหมดจาก `apps-script/Code.gs` ไปวางแทนที่แล้วกด **Save**
4. กด **Deploy → New deployment → Web app**
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
5. คัดลอก **Web App URL** มาวางในแท็บ **⚙️ ตั้งค่า** ของแพลตฟอร์ม แล้วกด **บันทึก URL** และ **ทดสอบการเชื่อมต่อ**

เมื่อผู้เรียนสอบผ่าน ยืนยันข้อมูล และออกเกียรติบัตรสำเร็จ ระบบจะส่งแถวข้อมูล **18 คอลัมน์** ไปต่อท้าย Google Sheet ให้อัตโนมัติ (โดยไม่บล็อกการออกเกียรติบัตรหากอินเทอร์เน็ตหรือ Sheets ขัดข้อง)

---

## การขยายสู่ระบบ Production (แนะนำในระยะถัดไป)

1. นำไฟล์ `supabase/schema.sql` ไปรันใน **Supabase** เพื่อเปิดใช้งานตาราง `learners`, `courses`, `learning_sessions`, `assessments` (แยกเฉลยไว้ฝั่ง Server 100%) และ `certificates` พร้อม View `v_certificates_18col`
2. จัดทำไฟล์ **Clean Blank Master Template** ของเกียรติบัตรที่ความละเอียดสูง (ไม่มีข้อความ Placeholder ในต้นฉบับ) เพื่อความคมชัดสูงสุดในการพิมพ์ PDF
3. ย้ายการสร้างข้อสอบและตรวจคะแนนไปไว้ที่ Backend API เพื่อป้องกันการเข้าถึงเฉลยจากฝั่งผู้เรียน
