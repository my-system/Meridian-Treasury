import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Public_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const publicSans = Public_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-public-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const APP_URL = process.env.APP_URL || 'https://meridiantreasury.example';

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL.startsWith('http') ? APP_URL : 'https://meridiantreasury.example'),
  title: {
    default: 'Meridian Treasury — Multi-Currency Business Treasury & Interbank FX',
    template: '%s | Meridian Treasury',
  },
  description:
    'Hold local receiving accounts in 7 core currencies, execute interbank FX from 25 bps, and deploy idle reserves into institutional money market funds under one multi-entity ledger.',
  openGraph: {
    title: 'Meridian Treasury — Multi-Currency Business Treasury & Interbank FX',
    description:
      'Institutional multi-currency business treasury, transparent cross-border FX execution, and programmable corporate spend for global and APAC/SEA enterprises.',
    type: 'website',
    siteName: 'Meridian Treasury',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Meridian Treasury — Multi-Currency Business Treasury & Interbank FX',
    description:
      'Multi-currency business treasury, transparent interbank FX from 25 bps, and programmable corporate cards for APAC and global finance teams.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${publicSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#FFFFFF] text-[#0B0F17] antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
