import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SemurgWings Backend',
  description: 'Backend service for SemurgWings storytelling platform.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
