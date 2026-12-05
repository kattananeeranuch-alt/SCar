import { parseISO } from 'date-fns';

export const baht = (n: number) =>
  new Intl.NumberFormat('th-TH', { maximumFractionDigits: 2 }).format(n || 0);

export const bahtSign = (n: number) => `฿${baht(n)}`;

export const thDate = (s: string) =>
  parseISO(s).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });

export const normalizePlate = (s: string) => s.replace(/[\s\-]/g, '').toUpperCase();

export const vehicleHref = (plate: string, province?: string | null) =>
  `/vehicle?plate=${encodeURIComponent(plate)}&province=${encodeURIComponent(province ?? '')}`;

export const profitClass = (n: number) => (n >= 0 ? 'text-emerald-700' : 'text-rose-600');
