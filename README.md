# S Car Home Garage — ระบบรายรับรายจ่ายอู่ซ่อมรถ

Next.js 15 + Supabase + Tailwind + Recharts  ·  เข้าเว็บด้วย PIN (ไม่มีระบบสมัคร/ล็อกอินผู้ใช้)

## ฟีเจอร์
- **ภาพรวม**: การ์ดรายรับ / ต้นทุน / ค่าใช้จ่ายอื่น / กำไรสุทธิ, กราฟแท่ง+เส้น, กราฟวงกลม 2 อัน
  เลือกดูได้ วัน / สัปดาห์ / เดือน / ปี / กำหนดช่วงเอง (มีปุ่มก่อนหน้า–ถัดไป)
- **งานซ่อม**: บันทึกยี่ห้อ ทะเบียน จังหวัด + รายการซ่อม (ต้นทุน, ราคาสุทธิ, กำไรคำนวณอัตโนมัติ, หมายเหตุ) แล้วสรุปรวมตามต้นแบบในสมุด
- **ค้นหารถ**: ค้นด้วยทะเบียน / ยี่ห้อ / ชื่อลูกค้า / เบอร์โทร → ดูประวัติทุกครั้งที่เคยซ่อม
  และตอนกรอกทะเบียนในหน้าเพิ่มงาน จะขึ้นแจ้งทันทีว่า "ลูกค้าเก่า เข้ามาแล้วกี่ครั้ง"
- **ค่าใช้จ่ายอื่น**: ค่าเช่า ค่าไฟ ค่าแรง ฯลฯ (หักออกจากกำไรสุทธิในหน้าภาพรวม)

## ตั้งค่า

### 1) Supabase
1. สร้างโปรเจกต์ที่ supabase.com (แนะนำ region Singapore)
2. SQL Editor → วางไฟล์ `supabase/schema.sql` → Run
3. Project Settings → API → คัดลอก **Project URL** และ **service_role key**

### 2) รันในเครื่อง
```bash
cp .env.example .env.local   # แล้วแก้ค่าข้างใน
npm install
npm run dev
```

### 3) Deploy ขึ้น Vercel
1. push โค้ดขึ้น GitHub
2. Vercel → Add New Project → เลือก repo
3. Environment Variables (ใส่ 4 ตัว):

| ชื่อ | ค่า |
|---|---|
| `APP_PIN` | PIN สำหรับเข้าเว็บ |
| `AUTH_SECRET` | สตริงสุ่มยาว ๆ (`openssl rand -hex 32`) |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key |

4. Deploy

## ความปลอดภัย
- ทุกหน้าและทุก API ถูกป้องกันด้วย middleware ถ้าไม่มีคุกกี้ที่ถูกต้องจะเด้งไปหน้า PIN
- คุกกี้เป็น httpOnly เก็บค่าแฮชของ PIN + AUTH_SECRET (ไม่เก็บ PIN ตรง ๆ) อายุ 30 วัน
- ตาราง Supabase เปิด RLS โดยไม่มี policy และเว็บใช้ service_role key ฝั่งเซิร์ฟเวอร์เท่านั้น
  (ห้ามตั้งชื่อ env ขึ้นต้น `NEXT_PUBLIC_`)
- เปลี่ยน PIN: แก้ `APP_PIN` แล้ว redeploy → ทุกเครื่องต้องใส่ PIN ใหม่
- ควรใช้ PIN 6 หลักขึ้นไป เพราะไม่มีระบบล็อกเมื่อใส่ผิดหลายครั้ง

## โครงสร้าง
```
middleware.ts            ตรวจ PIN ทุก request
supabase/schema.sql      สร้างตาราง jobs, job_items, expenses
src/app/login            หน้าใส่ PIN
src/app/(app)/           หน้าหลักหลังเข้าสู่ระบบ (ภาพรวม, jobs, search, vehicle, expenses)
src/lib/                 period (วัน/สัปดาห์/เดือน/ปี), stats, data, format
```
