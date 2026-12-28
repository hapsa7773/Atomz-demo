'use client';
import { useEffect, useRef, useState } from 'react';
import { byId, products } from '@/lib/products';
import { useStore } from '@/lib/store';
import ProductCard from './ProductCard';

export const CATEGORIES = [['all', 'All Products'], ['tees', 'T-Shirts'], ['hoodies', 'Hoodies'], ['lowers', 'Lowers & Joggers'], ['shirts', 'Shirts'], ['jackets', 'Jackets']] as const;
export const grid = 'grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-6 md:gap-y-14 lg:grid-cols-3';
const SORTS = [['featured', 'Featured'], ['new', 'Newest'], ['low', 'Price: low to high'], ['high', 'Price: high to low']];
const field = 'h-11 min-w-0 flex-1 border border-bone/30 bg-ink px-3 text-sm md:flex-none';

/** category and wishlist pages, laid over the homepage so its 3D scene is never rebuilt */
export default function Store() {
  const route = useStore((s) => s.route);
  const wish = useStore((s) => s.wish);
  const go = useStore((s) => s.go);
  const [sort, setSort] = useState('featured');
  const [colour, setColour] = useState('');
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => {
      const hash = location.hash;
      const id = hash.startsWith('#/product/') ? hash.slice(10) : '';
      if (byId(id)) useStore.setState({ detail: { id }, quick: null });
      else useStore.setState({ route: /^#\/(shop|wishlist)/.test(hash) ? hash : '', detail: null, quick: null });
    };
    read();
    addEventListener('popstate', read);
    return () => removeEventListener('popstate', read);
  }, []);

  useEffect(() => {
    setColour('');
    box.current?.scrollTo(0, 0);
    if (!route) return;
    document.documentElement.style.overflow = 'hidden';
    box.current?.focus({ preventScroll: true });
    return () => { document.documentElement.style.overflow = ''; };
  }, [route]);

  if (!route) return null;
  const wishlist = route === '#/wishlist';
  const cat = CATEGORIES.find(([id]) => route === `#/shop/${id}`) ?? CATEGORIES[0];
  const inPage = products.filter((p) => (wishlist ? wish.includes(p.id) : cat[0] === 'all' || p.category === cat[0]));
  const colours = [...new Set(inPage.flatMap((p) => p.colours.map((c) => c.name)))].sort();
  const list = inPage.filter((p) => !colour || p.colours.some((c) => c.name === colour));
  if (sort === 'new') list.sort((a, b) => Number(b.tag === 'new') - Number(a.tag === 'new'));
  if (sort === 'low') list.sort((a, b) => a.price - b.price);
  if (sort === 'high') list.sort((a, b) => b.price - a.price);
  const title = wishlist ? 'Wishlist' : cat[1];

  return (
    <div data-layer className="fixed inset-0 z-20 bg-ink">
      <div ref={box} tabIndex={-1} role="region" aria-label={title} className="absolute inset-x-0 top-18 bottom-0 overflow-y-auto overscroll-contain px-4 pb-24 outline-none md:px-10">
        <button onClick={() => go('')} className="mt-2 py-2 text-sm text-silver underline">Back to home</button>
        <h1 className="display mt-4 text-[clamp(2rem,6vw,4.5rem)]">{title}</h1>
        <nav aria-label="Categories" className="hide-scroll -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {CATEGORIES.map(([id, label]) => {
            const on = !wishlist && cat[0] === id;
            return <button key={id} onClick={() => go(`#/shop/${id}`)} aria-current={on ? 'page' : undefined} className={`btn !min-h-11 shrink-0 !px-4 !text-sm ${on ? 'btn-solid' : 'btn-line'}`}>{label}</button>;
          })}
        </nav>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select aria-label="Filter by colour" value={colour} onChange={(e) => setColour(e.target.value)} className={field}>
            <option value="">All colours</option>
            {colours.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value)} className={field}>
            {SORTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <p className="w-full text-sm text-concrete md:ml-auto md:w-auto" role="status">{list.length} {list.length === 1 ? 'product' : 'products'}</p>
        </div>
        {list.length ? (
          <div className={`mt-6 xl:grid-cols-4 ${grid}`}>{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <div className="mt-16 flex flex-col items-start gap-5">
            <p>{wishlist ? 'Nothing saved yet. Tap the heart on a product to keep it here.' : 'No products in this colour.'}</p>
            <button className="btn btn-solid" onClick={() => (wishlist ? go('#/shop/all') : setColour(''))}>{wishlist ? 'Browse all products' : 'Show all colours'}</button>
          </div>
        )}
        <p className="mt-16 text-sm text-concrete">Demo products and demo prices. They are not confirmed ATOMZ inventory.</p>
      </div>
    </div>
  );
}
