import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/standard.css';
import './globals.css';
import Preloader from '@/components/Preloader';

export const metadata: Metadata = {
  title: 'ATOMZ — Wear your own element',
  description: 'Proposed online store experience for ATOMZ. Demo products and prices.',
};
export const viewport: Viewport = { themeColor: '#090909' };

/** Runs before the first paint, so the preloader never flashes when it should stay hidden.
 *  Shows on the first load in a tab and on a manual refresh. */
const preload = `(function () {
  var seen = false, reload = false;
  try { seen = sessionStorage.getItem('atomz-preloaded') === '1'; } catch (e) {}
  try { reload = performance.getEntriesByType('navigation')[0].type === 'reload'; } catch (e) {}
  if (seen && !reload) return;
  var root = document.documentElement;
  root.setAttribute('data-preload', '');
  try { sessionStorage.setItem('atomz-preloaded', '1'); } catch (e) {}
  setTimeout(function () { root.removeAttribute('data-preload'); }, 3000);
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: preload }} /></head>
      <body>
        <Preloader />
        {children}
      </body>
    </html>
  );
}
