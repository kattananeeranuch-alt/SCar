'use client';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card mx-auto mt-10 max-w-md p-8 text-center">
      <h2 className="text-base font-semibold">เกิดข้อผิดพลาด</h2>
      <p className="mt-2 break-words text-sm text-stone-500">
        {error.message || 'โหลดข้อมูลไม่สำเร็จ ลองใหม่อีกครั้ง'}
      </p>
      <p className="mt-1 text-xs text-stone-400">ตรวจสอบว่าตั้งค่า Supabase และรัน schema.sql แล้ว</p>
      <button onClick={reset} className="btn btn-primary mt-5">ลองใหม่</button>
    </div>
  );
}
