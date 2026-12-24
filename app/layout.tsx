import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/standard.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'ATOMZ — Wear your own element',
  description: 'Proposed online store experience for ATOMZ. Demo products and prices.',
};
export const viewport: Viewport = { themeColor: '#090909' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
