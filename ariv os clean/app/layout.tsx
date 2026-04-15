import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Ariv OS',
  description: 'Internal OS for Ariv Studio founders',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#0a0a0a] text-[#e8e8e8] antialiased">{children}</body>
    </html>
  );
}
