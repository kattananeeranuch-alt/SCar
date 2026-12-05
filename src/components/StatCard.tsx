export default function StatCard({
  label, value, sub, dark = false,
}: { label: string; value: string; sub?: string; dark?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${dark ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-200 bg-white'}`}>
      <p className={`text-xs ${dark ? 'text-stone-400' : 'text-stone-500'}`}>{label}</p>
      <p className="num mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">{value}</p>
      {sub && <p className={`mt-1 text-xs ${dark ? 'text-stone-400' : 'text-stone-400'}`}>{sub}</p>}
    </div>
  );
}
