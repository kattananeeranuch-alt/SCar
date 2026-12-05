'use client';
import { Trash2 } from 'lucide-react';

export default function DeleteButton({
  action, confirmText, label, iconOnly = false,
}: { action: () => Promise<void>; confirmText: string; label?: string; iconOnly?: boolean }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(confirmText)) e.preventDefault();
      }}
    >
      <button
        className={iconOnly ? 'rounded-md p-1.5 text-stone-300 transition hover:bg-rose-50 hover:text-rose-600' : 'btn text-rose-600 hover:bg-rose-50'}
        aria-label={label ?? 'ลบ'}
        title={label ?? 'ลบ'}
      >
        <Trash2 size={16} />
        {!iconOnly && (label ?? 'ลบ')}
      </button>
    </form>
  );
}
