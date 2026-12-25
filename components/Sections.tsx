'use client';
import { useState } from 'react';
import { products, byId, inr, shot } from '@/lib/products';
import { useStore } from '@/lib/store';
import { goTo } from './Nav';

const open = (id: string, c?: string) => useStore.getState().openDetail(id, c);
const H = 'display text-[clamp(2.4rem,6vw,5.5rem)]';

export function NewArrivals() {
  const [a, ...rest] = products.filter((p) => p.tag === 'new');
  return (
    <section id="new" className="bg-bone text-ink">
      <div className="grid lg:grid-cols-2">
        <button onClick={() => open(a.id)} className="studio relative min-h-[70svh] overflow-hidden" aria-label={`View ${a.name}`}>
          <img src={shot(a.id, a.colours[0].id, 'side')} alt={a.name} loading="lazy" className="garment absolute inset-0 h-full w-full object-contain transition duration-700 hover:scale-[1.04]" />
        </button>
        <div className="flex flex-col justify-between gap-12 px-5 py-20 md:px-12">
          <div>
            <h2 className={H}>New<br />arrivals</h2>
            <p className="mt-5 max-w-md text-ink/70">{a.blurb}</p>
            <button onClick={() => open(a.id)} className="btn btn-dark mt-7">View the hoodie</button>
          </div>
          <div className="grid grid-cols-2 gap-5">
            {rest.map((p) => (
              <button key={p.id} onClick={() => open(p.id)} className="group text-left">
                <span className="studio block aspect-4/5 overflow-hidden"><img src={shot(p.id, p.colours[0].id)} alt="" loading="lazy" className="garment h-full w-full object-contain transition duration-500 group-hover:scale-105" /></span>
                <span className="mt-3 block text-sm font-semibold">{p.name}</span>
                <span className="block text-sm">{inr(p.price)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function BestSellers() {
  const list = products.filter((p) => p.tag === 'best');
  return (
    <section id="best" className="px-5 py-24 md:px-10 md:py-32">
      <h2 className={H}>Best sellers</h2>
      <ol className="mt-12 border-t border-bone/15">
        {list.map((p, i) => (
          <li key={p.id} className="border-b border-bone/15">
            <button onClick={() => open(p.id)} className="group grid w-full grid-cols-[auto_5rem_1fr_auto] items-center gap-4 py-4 text-left md:grid-cols-[6rem_11rem_1fr_auto] md:gap-8">
              <span className="display text-3xl text-concrete md:text-6xl" aria-label={`Rank ${i + 1}`}>{i + 1}</span>
              <span className="studio block aspect-square overflow-hidden"><img src={shot(p.id, p.colours[0].id)} alt="" loading="lazy" className="h-full w-full object-contain transition duration-500 group-hover:scale-110" /></span>
              <span className="display text-base md:text-3xl">{p.name}</span>
              <span className="text-sm font-semibold md:text-xl">{inr(p.price)}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-concrete">Ranking is illustrative. A live store would order this from sales.</p>
    </section>
  );
}

export function World() {
  return (
    <section id="world" aria-label="Explore the ATOMZ world">
      <div className="relative min-h-svh overflow-hidden">
        <img src="img/scene/showroom.webp" alt="A concrete showroom with ATOMZ clothing hanging under spotlights" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-12 md:px-10">
          <h2 className={H}>Explore the<br />ATOMZ world</h2>
          <button onClick={() => goTo('collection')} className="btn btn-solid mt-6">Walk the rail</button>
        </div>
      </div>
      <div className="grid md:grid-cols-[3fr_2fr]">
        <figure className="relative"><img src="img/scene/pair.webp" alt="Two garments hanging against a concrete wall" loading="lazy" className="h-full w-full object-cover" /></figure>
        <figure className="relative"><img src="img/scene/fabric.webp" alt="Close view of stitching and drawcords" loading="lazy" className="h-full w-full object-cover" /></figure>
      </div>
    </section>
  );
}

const elements = [
  ['Carbon', '#1b1b1d', 'The base layer. It goes with everything you already own.', 'tee-black'],
  ['Concrete', '#8b8a86', 'City grey, for the days that are mostly pavement.', 'hoodie'],
  ['Chalk', '#e4e1da', 'Clean off-white that lets the cut show.', 'shirt'],
  ['Olive', '#55563f', 'Workwear green, built around pockets.', 'cargo'],
] as const;

export function Story() {
  const [i, setI] = useState(0);
  const [name, , text, id] = elements[i];
  const p = byId(id)!;
  const colour = p.colours.find((c) => c.name === name)!.id;
  return (
    <section id="story" className="grid gap-12 px-5 py-24 md:px-10 md:py-36 lg:grid-cols-2">
      <div>
        <h2 className={H}>Your own<br />element</h2>
        <p className="mt-8 max-w-xl text-xl leading-relaxed md:text-2xl">ATOMZ starts from a simple idea: the same tee reads differently on every person. So we keep the shapes honest and the colours elemental, and leave the expression to you.</p>
        <p className="mt-5 max-w-xl text-concrete">Proposed brand story, for the ATOMZ team to rewrite in their own words.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          {elements.map(([n, hex], k) => (
            <button key={n} onClick={() => setI(k)} aria-pressed={i === k} className={`flex items-center gap-2 border px-4 py-3 text-sm font-semibold ${i === k ? 'border-bone' : 'border-bone/20'}`}>
              <span className="size-4 rounded-full border border-white/30" style={{ background: hex }} />{n}
            </button>
          ))}
        </div>
        <p className="mt-5 min-h-12 max-w-sm text-silver" aria-live="polite">{text}</p>
      </div>
      <button onClick={() => open(id, colour)} className="studio swap relative aspect-4/5 w-full overflow-hidden" aria-label={`View ${p.name} in ${name}`}>
        <img key={id} src={shot(id, colour, 'side')} alt={`${p.name} in ${name}`} loading="lazy" className="garment h-full w-full object-contain" />
      </button>
    </section>
  );
}

const posts = [
  ['tee-graphic', 'carbon', 'detail'], ['hoodie', 'sand', 'side'], ['shirt', 'slate', 'detail'], ['cargo', 'sand', 'side'],
  ['tee-minimal', 'clay', 'front'], ['jacket', 'olive', 'detail'], ['tee-black', 'olive', 'side'], ['hoodie', 'carbon', 'detail'],
] as const;

export function Feed() {
  return (
    <section aria-label="Instagram feed preview" className="pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-10 md:px-10">
        <h2 className={H}>On the feed</h2>
        <p className="max-w-xs text-sm text-concrete">Layout preview. Connect the official ATOMZ Instagram account to show real posts here.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4">
        {posts.map(([id, c, v]) => (
          <button key={id + c + v} onClick={() => (byId(id) ? open(id, c) : goTo('collection'))} aria-label={`Open ${byId(id)?.name ?? 'collection'}`}
            className={`group aspect-square overflow-hidden ${c === 'carbon' || c === 'slate' || c === 'olive' ? 'studio' : 'studio-dark'}`}>
            <img src={shot(id, c, v)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
          </button>
        ))}
      </div>
    </section>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  return (
    <section className="bg-bone px-5 py-24 text-ink md:px-10">
      <h2 className={H}>Hear about<br />drops first</h2>
      {done ? (
        <p className="mt-10 text-xl" role="status">Signed up. In this demo nothing is sent or stored.</p>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setDone(true); }} className="mt-10 flex max-w-2xl flex-col gap-3 sm:flex-row">
          <label htmlFor="email" className="sr-only">Email address</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="min-w-0 flex-1 border-b-2 border-ink bg-transparent py-3 text-lg outline-offset-4 placeholder:text-ink/45" />
          <button className="btn btn-dark">Subscribe</button>
        </form>
      )}
    </section>
  );
}

export function Footer() {
  const say = useStore((s) => s.say);
  const cols = [['Shop', ['All products', 'New arrivals', 'Best sellers']], ['Help', ['Size guide', 'Shipping', 'Returns']], ['Brand', ['Our story', 'Instagram', 'Contact']]] as const;
  const targets: Record<string, string> = { 'All products': 'shop', 'New arrivals': 'new', 'Best sellers': 'best', 'Our story': 'story' };
  return (
    <footer className="overflow-hidden px-5 pt-20 pb-8 md:px-10">
      <div className="grid gap-10 sm:grid-cols-3">
        {cols.map(([h, items]) => (
          <div key={h}>
            <h3 className="font-semibold">{h}</h3>
            <ul className="mt-4 space-y-2 text-concrete">
              {items.map((t) => <li key={t}><button className="hover:text-bone" onClick={() => (targets[t] ? goTo(targets[t]) : say(`${t} will be added with the real store details.`))}>{t}</button></li>)}
            </ul>
          </div>
        ))}
      </div>
      <p aria-hidden className="display mt-20 bg-gradient-to-b from-white via-silver to-[#55575b] bg-clip-text text-[18.5vw] text-transparent">ATOMZ</p>
      <p className="mt-6 text-sm text-concrete">Proposed store experience for ATOMZ. Product images are supplied photos and 3D renders, and products and prices are for demonstration.</p>
    </footer>
  );
}
