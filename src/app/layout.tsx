import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import AuthGate from '@/components/AuthGate';
import { Frame } from '@/components/ui';

export const metadata: Metadata = {
  title: 'SchoolTrack TN',
  description: 'School Visit & Lead Management',
  manifest: '/manifest.json',

  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SchoolTrack TN',
  },

  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <Frame>
            <AuthGate>{children}</AuthGate>
          </Frame>
        </StoreProvider>
      </body>
    </html>
  );
}