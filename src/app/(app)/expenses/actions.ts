'use server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/supabase';

export async function addExpense(fd: FormData) {
  const row = {
    expense_date: String(fd.get('expense_date') ?? ''),
    category: String(fd.get('category') ?? '').trim() || 'อื่นๆ',
    amount: Number(fd.get('amount')) || 0,
    note: String(fd.get('note') ?? '').trim() || null,
  };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(row.expense_date) || row.amount <= 0) {
    throw new Error('กรอกวันที่และจำนวนเงินให้ถูกต้อง');
  }
  const { error } = await db().from('expenses').insert(row);
  if (error) throw new Error(error.message);
  revalidatePath('/', 'layout');
}

export async function deleteExpense(id: string) {
  const { error } = await db().from('expenses').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/', 'layout');
}
