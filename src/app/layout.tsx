import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import AuthGate from '@/components/AuthGate';
import { Frame } from '@/components/ui';

export const metadata: Metadata = { title: 'School Tracker', description: 'School Visit & Lead Management' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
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
