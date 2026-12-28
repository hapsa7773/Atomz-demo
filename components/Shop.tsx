'use client';
import { products } from '@/lib/products';
import { useStore } from '@/lib/store';
import { CATEGORIES, grid } from './Store';
import ProductCard from './ProductCard';

export default function Shop() {
  const go = useStore((s) => s.go);
  return (
    <section id="shop" className="px-5 py-24 md:px-10 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="display text-[min(2.4rem,10vw)] sm:text-[clamp(2.4rem,6vw,5.5rem)]">Shop the<br />collection</h2>
        <p className="max-w-xs text-sm text-concrete">Demo products and demo prices, shown to illustrate the store. They are not confirmed ATOMZ inventory.</p>
      </div>
      <nav aria-label="Shop by category" className="mt-8 flex flex-wrap gap-2">
        {CATEGORIES.map(([id, label]) => <button key={id} onClick={() => go(`#/shop/${id}`)} className="btn btn-line !min-h-11 !px-4 !text-sm">{label}</button>)}
      </nav>
      <div className={`mt-10 ${grid}`}>
        {products.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
