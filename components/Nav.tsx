'use client';
import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { Heart } from './Picker';

const links = [['Collection', 'collection'], ['Shop', 'shop'], ['New arrivals', 'new'], ['World', 'world'], ['Story', 'story']];
export const goTo = (id: string) => {
  if (useStore.getState().route) useStore.getState().go('');
  document.getElementById(id)?.scrollIntoView();
};

export default function Nav() {
  const count = useStore((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const openCart = useStore((s) => s.openCart);
  const saved = useStore((s) => s.wish.length);
  const go_ = useStore((s) => s.go);
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    useStore.persist.rehydrate();
    const on = () => setSolid((document.getElementById('collection')?.getBoundingClientRect().top ?? 999) < 70);
    on(); addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  const go = (id: string) => { setMenu(false); goTo(id); };
  return (
    <header className={`fixed inset-x-0 top-0 z-30 transition-colors duration-300 ${solid || menu ? 'bg-ink/95 backdrop-blur' : ''}`}>
      <div className="flex h-18 items-center justify-between px-5 md:px-10">
        <button onClick={() => { setMenu(false); go_(''); scrollTo(0, 0); }} className="display text-xl min-[360px]:text-2xl" aria-label="ATOMZ, back to top">ATOMZ</button>
        <nav className="hidden gap-9 text-sm md:flex">
          {links.map(([t, id]) => <button key={id} onClick={() => go(id)} className="text-bone/75 hover:text-bone">{t}</button>)}
        </nav>
        <div className="flex items-center gap-3 text-sm min-[360px]:gap-5">
          <button onClick={() => { setMenu(false); go_('#/wishlist'); }} className="flex items-center gap-1 font-semibold" aria-label={`Open wishlist, ${saved} items`}><Heart filled={saved > 0} />{saved}</button>
          <button onClick={() => openCart(true)} className="font-semibold" aria-label={`Open cart, ${count} items`}>Cart ({count})</button>
          <button onClick={() => setMenu(!menu)} className="md:hidden" aria-expanded={menu}>{menu ? 'Close' : 'Menu'}</button>
        </div>
      </div>
      {menu && (
        <nav className="flex flex-col gap-1 px-5 pb-6 md:hidden">
          {links.map(([t, id]) => <button key={id} onClick={() => go(id)} className="display py-2 text-left text-2xl">{t}</button>)}
        </nav>
      )}
    </header>
  );
}
