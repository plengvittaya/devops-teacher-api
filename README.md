# Centralized Backend API + Live Projector Leaderboard (สำหรับอาจารย์ผู้สอน)

เซิร์ฟเวอร์กลางสำหรับให้นิสิตในรายวิชา 227302 DevOps ยิง API ข้ามโดเมนมาจาก GitHub Pages

## Endpoint ที่มีให้ใช้งาน
- `GET /dashboard` : **หน้าเว็บ Leaderboard สำหรับเปิดบนจอโปรเจกเตอร์** (อัปเดตอัตโนมัติทุก 3 วินาที พร้อมไฮไลต์แถวที่เพิ่งส่งเข้ามาใหม่)
- `GET /?studentId=6602xxxx&name=ชื่อนิสิต` : บันทึกการเช็กอินและนับจำนวนครั้งแยกตามรหัสนิสิต (รองรับทั้ง Redis และ In-memory fallback)
- `GET /leaderboard` : JSON API ข้อมูลอันดับนิสิตทั้งหมด
- `GET /health` : ตรวจสอบสถานะเซิร์ฟเวอร์

## การ Deploy ขึ้น Render / Railway / VM
1. รันด้วย Docker Compose (`docker compose up -d --build`) หรือ Push ขึ้น GitHub แล้วเชื่อมกับ Render Web Service
2. เปิดหน้าจอโปรเจกเตอร์ที่ `https://<backend-url>/dashboard`
3. แจก Public URL (`https://<backend-url>`) ให้นิสิตใส่ในไฟล์ `config.js` ของฝั่ง Frontend
