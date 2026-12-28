'use client';
import { useEffect, useRef, useState } from 'react';
import { products, inr, shot, type Colour, type Product } from '@/lib/products';
import { useStore } from '@/lib/store';
import { Sizes } from './Picker';

const tabs = [['all', 'Everything'], ['tees', 'T-Shirts'], ['hoodies', 'Hoodies'], ['lowers', 'Lowers'], ['shirts', 'Shirts'], ['jackets', 'Jackets']] as const;

/** One garment on its hanger, with its swing tag underneath. */
function Hung({ p, colour, delay, dragged }: { p: Product; colour: Colour; delay: number; dragged: () => boolean }) {
  const [size, setSize] = useState('');
  const [ask, setAsk] = useState(false);
  const { add, openDetail } = useStore.getState();
  return (
    <div style={{ animationDelay: `${delay}ms` }} className="group relative w-[68vw] shrink-0 text-center sm:w-[340px]">
      <button className="relative z-20 block w-full origin-[50%_26px]" style={{ transform: 'rotate(var(--swing, 0deg))' }}
        onClick={() => { if (!dragged()) openDetail(p.id, colour.id); }} aria-label={`${p.name} in ${colour.name}, ${inr(p.price)}. View details`}>
        <img src={shot(p.id, colour.id)} alt="" draggable={false} width={800} height={1000}
          className="pointer-events-none aspect-4/5 w-full origin-top object-contain transition duration-500 group-hover:scale-[1.04] group-hover:rotate-[1.2deg] group-hover:brightness-110" />
      </button>
      {/* swing tag */}
      <div className="relative mx-auto mt-4 w-64 bg-bone px-4 pt-5 pb-4 text-ink [--on:#ece9e2]">
        <span aria-hidden className="absolute top-2 left-1/2 size-2 -translate-x-1/2 rounded-full bg-ink/80" />
        <p className="text-sm font-semibold">{p.name}</p>
        <p className="text-xs text-ink/65">{colour.name}</p>
        <p className="display mt-2 text-2xl">{inr(p.price)}</p>
        <div className="mt-3 flex justify-center"><Sizes small p={p} value={size} onChange={(s) => { setSize(s); setAsk(false); }} /></div>
        <button className="btn btn-dark mt-3 !min-h-10 w-full !text-sm" onClick={() => (size ? add(p.id, size, colour.id) : setAsk(true))}>Add to Cart</button>
        <p className="mt-1 min-h-4 text-xs font-semibold" role="status">{ask ? 'Choose a size first.' : ''}</p>
      </div>
    </div>
  );
}

/** A shop rail you slide sideways; the hangers swing with the speed of the slide. */
export default function Rail() {
  const [tab, setTab] = useState<(typeof tabs)[number][0]>('all');
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, x: 0, start: 0, moved: 0 });
  // only photographed pieces hang here: one hanger for every colour
  const list = products.filter((p) => p.photo && (tab === 'all' || p.category === tab)).flatMap((p) => p.colours.map((colour) => ({ p, colour })));

  useEffect(() => {
    const el = track.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = el.scrollLeft, angle = 0, vel = 0, raf = 0;
    const tick = () => {
      const d = el.scrollLeft - last; last = el.scrollLeft;
      vel += -angle * 0.035 + Math.max(-30, Math.min(30, d)) * 0.012;
      vel *= 0.93; angle += vel;
      if (!reduce) el.style.setProperty('--swing', `${Math.max(-7, Math.min(7, angle))}deg`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => { track.current?.scrollTo({ left: 0 }); }, [tab]);
  const nudge = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.6, behavior: 'smooth' });

  return (
    <section id="collection" className="studio-dark relative py-24 md:py-32">
      <div className="flex flex-col gap-8 px-5 md:flex-row md:items-end md:justify-between md:px-10">
        <div>
          <h2 className="display text-[clamp(2.4rem,6vw,5.5rem)]">The rail</h2>
          <p className="mt-4 max-w-md text-bone/70">Slide it sideways, like the rail in a store. Tap a piece to see it up close.</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm" role="tablist" aria-label="Collections">
          {tabs.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={`border-b-2 pb-2 font-semibold ${tab === id ? 'border-bone' : 'border-transparent text-bone/55 hover:text-bone'}`}>{label}</button>
          ))}
        </div>
      </div>

      <div className="relative mt-14">
        {/* the steel rod */}
        <div aria-hidden className="absolute inset-x-0 top-[22px] z-10 h-[9px] bg-gradient-to-b from-white via-[#a9abaf] to-[#45464a] shadow-[0_10px_14px_rgb(0_0_0/.5)]" />
        <div ref={track} className="hide-scroll flex cursor-grab overflow-x-auto px-[4vw] select-none active:cursor-grabbing"
          onPointerDown={(e) => { if (e.pointerType !== 'mouse') return; drag.current = { down: true, x: e.clientX, start: track.current!.scrollLeft, moved: 0 }; }}
          onPointerMove={(e) => { const d = drag.current; if (!d.down) return; const dx = e.clientX - d.x; d.moved = Math.max(d.moved, Math.abs(dx)); track.current!.scrollLeft = d.start - dx; }}
          onPointerUp={() => (drag.current.down = false)} onPointerLeave={() => (drag.current.down = false)}>
          <div key={tab} className="swap mx-auto flex">
            {list.map(({ p, colour }, i) => <Hung key={p.id + colour.id} p={p} colour={colour} delay={i * 60} dragged={() => { const m = drag.current.moved >= 8; drag.current.moved = 0; return m; }} />)}
          </div>
        </div>
      </div>
      <div className="mt-10 flex justify-center gap-3">
        <button className="btn btn-line" onClick={() => nudge(-1)}>Previous</button>
        <button className="btn btn-line" onClick={() => nudge(1)}>Next</button>
      </div>
    </section>
  );
}
