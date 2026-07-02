import type { Metadata, Viewport } from 'next';
import { DM_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { Providers } from './providers';
import { AppShell } from '@/components/AppShell';
import { BottomNav } from '@/components/BottomNav';
import { FloatingCartButton } from '@/components/FloatingCartButton';

const dmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700']
});

export const metadata: Metadata = {
  title: 'AvtoTrend Магазин',
  description: 'Telegram Mini App интернет‑магазин автотоваров'
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#141414',
  colorScheme: 'dark'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className={dmSans.className}>
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
        <Providers>
          <AppShell>{children}</AppShell>
          <FloatingCartButton />
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
