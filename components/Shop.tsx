import { products } from '@/lib/products';
import ProductCard from './ProductCard';

export default function Shop() {
  return (
    <section id="shop" className="px-5 py-24 md:px-10 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="display text-[clamp(2.4rem,6vw,5.5rem)]">Shop the<br />collection</h2>
        <p className="max-w-xs text-sm text-concrete">Demo products and demo prices, shown to illustrate the store. They are not confirmed ATOMZ inventory.</p>
      </div>
      <div className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
