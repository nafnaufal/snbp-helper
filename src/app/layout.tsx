import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Banding Prodi SNBP',
  description:
    'Bandingkan daya tampung, peminat, dan jumlah diterima prodi SNBP 2021–2026. Lengkap dengan mapel pendukung, UKT, aturan provinsi, dan jadwal SNPMB 2027.',
};

export const viewport: Viewport = {
  themeColor: '#eeece6',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className={geistSans.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
