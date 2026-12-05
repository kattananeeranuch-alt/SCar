import type { Metadata, Viewport } from 'next';
import { Noto_Sans_Thai } from 'next/font/google';
import './globals.css';

const font = Noto_Sans_Thai({ subsets: ['thai', 'latin'], variable: '--font-sans', display: 'swap' });

export const metadata: Metadata = {
  title: 'S Car Home Garage',
  description: 'บันทึกรายรับรายจ่ายอู่ซ่อมรถ',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className={`${font.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
