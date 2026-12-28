'use client';
import { useEffect, useRef, useState } from 'react';
import { byId, inr, shot, viewsOf, type Product } from '@/lib/products';
import { useStore } from '@/lib/store';
import { Heart, Sizes, Swatches } from './Picker';

const keepWords = (name: string) => name.split(' ').map((w, i) => <span key={i}><span className="inline-block">{w}</span> </span>);

/** focus, Escape and scroll lock for every layer that covers the page */
function useLayer(on: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const fn = useRef(close); fn.current = close;
  useEffect(() => {
    if (!on) return;
    const before = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = 'hidden';
    ref.current?.focus();
    const key = (e: KeyboardEvent) => {
      const layers = document.querySelectorAll('[data-layer]');
      if (layers[layers.length - 1] !== ref.current) return;
      if (e.key === 'Escape') fn.current();
      if (e.key === 'Tab') {
        const f = [...ref.current!.querySelectorAll<HTMLElement>('button:not([disabled]),input,a[href]')];
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); if (!document.querySelector('[data-layer]')) document.documentElement.style.overflow = ''; before?.focus({ preventScroll: true }); };
  }, [on]);
  return ref;
}

function Buy({ p, colour, setColour, withQty }: { p: Product; colour: string; setColour: (c: string) => void; withQty?: boolean }) {
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [ask, setAsk] = useState(false);
  const add = useStore((s) => s.add);
  return (
    <div className="[--on:#ece9e2]">
      <p className="mt-7 mb-3 text-sm">Colour: <b>{p.colours.find((c) => c.id === colour)!.name}</b></p>
      <Swatches p={p} value={colour} onChange={setColour} />
      <p className="mt-6 mb-3 text-sm">{p.category === 'lowers' ? 'Waist size' : 'Size'}{size && <>: <b>{size}</b></>}</p>
      <Sizes p={p} value={size} onChange={(s) => { setSize(s); setAsk(false); }} />
      <div className="mt-7 flex gap-3">
        {withQty && (
          <div className="flex items-center border border-ink/30" aria-label="Quantity">
            <button className="h-full w-11 text-xl" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity">−</button>
            <span className="w-7 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
            <button className="h-full w-11 text-xl" onClick={() => setQty(Math.min(10, qty + 1))} aria-label="Increase quantity">+</button>
          </div>
        )}
        <button className="btn btn-dark flex-1" onClick={() => (size ? add(p.id, size, colour, qty) : setAsk(true))}>Add to Cart</button>
      </div>
      <p className="mt-2 min-h-5 text-sm font-semibold" role="status">{ask ? 'Choose a size first.' : ''}</p>
    </div>
  );
}

function Detail({ id, initial }: { id: string; initial?: string }) {
  const p = byId(id)!;
  const [colour, setColour] = useState(initial ?? p.colours[0].id);
  const [view, setView] = useState<string>('front');
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const openDetail = useStore((s) => s.openDetail);
  const saved = useStore((s) => s.wish.includes(id));
  const toggleWish = useStore((s) => s.toggleWish);
  const ref = useLayer(true, () => openDetail(null));
  return (
    <div ref={ref} data-layer tabIndex={-1} role="dialog" aria-modal="true" aria-label={p.name} className="swap fixed inset-0 z-40 overflow-y-auto bg-bone text-ink outline-none">
      <div className="min-h-full lg:grid lg:h-full lg:grid-cols-[1.5fr_1fr]">
        <div className="studio relative flex flex-col lg:h-dvh" style={p.photo ? { background: p.photo } : undefined}>
          <div className="relative h-[62svh] cursor-zoom-in overflow-hidden lg:h-auto lg:flex-1"
            onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
            onPointerLeave={() => setZoom(null)}>
            <img key={view + colour} src={shot(id, colour, view)} alt={`${p.name}, ${view} view`} className={`${p.photo ? '' : 'garment'} absolute inset-0 h-full w-full object-contain transition-transform duration-200`}
              style={zoom ? { transform: 'scale(1.9)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
          </div>
          <div className="flex justify-center gap-2 p-4">
            {viewsOf(p).map((v) => (
              <button key={v.id} onClick={() => setView(v.id)} aria-pressed={view === v.id} aria-label={v.label} className={`studio w-16 border-2 md:w-20 ${view === v.id ? 'border-ink' : 'border-transparent'}`}>
                <img src={shot(id, colour, v.id)} alt="" className="aspect-4/5 w-full object-contain" />
              </button>
            ))}
          </div>
        </div>
        <div className="px-5 py-10 md:px-12 lg:h-dvh lg:overflow-y-auto lg:py-20">
          <h2 className="display text-[2.1rem] md:text-4xl xl:text-5xl">{keepWords(p.name)}</h2>
          <p className="mt-4 text-2xl font-semibold">{inr(p.price)}</p>
          <p className="text-sm text-ink/60">Demo price, inclusive of taxes</p>
          <Buy p={p} colour={colour} setColour={setColour} withQty />
          <button onClick={() => toggleWish(id)} aria-pressed={saved} className="flex items-center gap-2 py-2 text-sm font-semibold"><Heart filled={saved} />{saved ? 'Saved to wishlist' : 'Add to wishlist'}</button>
          <p className="mt-6 max-w-prose leading-relaxed">{p.blurb}</p>
          <ul className="mt-5 border-t border-ink/20">{p.details.map((d) => <li key={d} className="border-b border-ink/20 py-3 text-sm">{d}</li>)}</ul>
          <h3 className="mt-6 font-semibold">Material and care</h3>
          <p className="mt-2 text-sm text-ink/70">Fabric and wash care details are not available for this item yet.</p>
        </div>
      </div>
      <button onClick={() => openDetail(null)} className="btn btn-dark fixed top-3 right-3 !min-h-10 !px-4">Close</button>
    </div>
  );
}

function Quick({ id, initial }: { id: string; initial?: string }) {
  const p = byId(id)!;
  const [colour, setColour] = useState(initial ?? p.colours[0].id);
  const { openQuick, openDetail } = useStore.getState();
  const ref = useLayer(true, () => openQuick(null));
  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-black/70 md:place-items-center md:p-6" onClick={() => openQuick(null)}>
      <div ref={ref} data-layer tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Quick view: ${p.name}`} onClick={(e) => e.stopPropagation()}
        className="swap max-h-[92svh] w-full overflow-y-auto bg-bone text-ink outline-none md:grid md:max-w-4xl md:grid-cols-2">
        <div className="studio relative h-[36svh] md:h-full md:min-h-[34rem]" style={p.photo ? { background: p.photo } : undefined}><img src={shot(id, colour)} alt={p.name} className="absolute inset-0 h-full w-full object-contain" /></div>
        <div className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-4"><h2 className="display text-2xl">{keepWords(p.name)}</h2><button onClick={() => openQuick(null)} className="text-sm font-semibold underline">Close</button></div>
          <p className="mt-3 text-xl font-semibold">{inr(p.price)}</p>
          <Buy p={p} colour={colour} setColour={setColour} />
          <button className="mt-2 text-sm font-semibold underline" onClick={() => openDetail(id, colour)}>View full details</button>
        </div>
      </div>
    </div>
  );
}

function Cart() {
  const { lines, cartOpen, openCart, setQty, remove } = useStore();
  const ref = useLayer(cartOpen, () => openCart(false));
  const [note, setNote] = useState(false);
  const subtotal = lines.reduce((n, l) => n + (byId(l.id)?.price ?? 0) * l.qty, 0);
  if (!cartOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/60" onClick={() => openCart(false)}>
      <div ref={ref} data-layer tabIndex={-1} role="dialog" aria-modal="true" aria-label="Your cart" onClick={(e) => e.stopPropagation()}
        className="swap absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-coal outline-none">
        <div className="flex items-center justify-between border-b border-bone/15 p-5"><h2 className="display text-2xl">Your cart</h2><button onClick={() => openCart(false)} className="text-sm font-semibold underline">Close</button></div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center"><p>Your cart is empty.</p>
            <button className="btn btn-solid" onClick={() => { useStore.getState().go('#/shop/all'); }}>Shop the collection</button></div>
        ) : (
          <ul className="flex-1 overflow-y-auto px-5">
            {lines.map((l) => {
              const p = byId(l.id); if (!p) return null;
              const colour = p.colours.find((c) => c.id === l.colour)?.name;
              return (
                <li key={l.key} className="flex gap-4 border-b border-bone/15 py-5">
                  <span className="studio block h-28 w-22 shrink-0"><img src={shot(l.id, l.colour)} alt="" className="h-full w-full object-contain" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{p.name}</p>
                    <p className="mt-1 text-sm text-concrete">Size {l.size}, {colour}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex items-center border border-bone/25">
                        <button className="size-8" onClick={() => setQty(l.key, l.qty - 1)} disabled={l.qty <= 1} aria-label={`Decrease quantity of ${p.name}`}>−</button>
                        <span className="w-7 text-center text-sm tabular-nums">{l.qty}</span>
                        <button className="size-8" onClick={() => setQty(l.key, l.qty + 1)} aria-label={`Increase quantity of ${p.name}`}>+</button>
                      </div>
                      <button className="text-sm text-concrete underline" onClick={() => remove(l.key)}>Remove</button>
                    </div>
                  </div>
                  <p className="text-sm font-semibold tabular-nums">{inr(p.price * l.qty)}</p>
                </li>
              );
            })}
          </ul>
        )}
        {lines.length > 0 && (
          <div className="border-t border-bone/15 p-5">
            <div className="flex justify-between text-lg font-semibold"><span>Subtotal</span><span className="tabular-nums" data-testid="subtotal">{inr(subtotal)}</span></div>
            <p className="mt-1 text-sm text-concrete">Shipping is calculated at checkout.</p>
            <button className="btn btn-solid mt-4 w-full" onClick={() => setNote(true)}>Checkout</button>
            {note && <p className="mt-3 text-sm text-silver" role="status">This demo stops here. Payments are connected in the live store.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Overlays() {
  const { detail, quick, toast, say } = useStore();
  useEffect(() => { if (!toast) return; const t = setTimeout(() => say(''), 3000); return () => clearTimeout(t); }, [toast, say]);
  return (
    <>
      {detail && <Detail key={detail.id} id={detail.id} initial={detail.colour} />}
      {quick && <Quick key={quick.id} id={quick.id} initial={quick.colour} />}
      <Cart />
      {toast && <p role="status" className="fixed bottom-5 left-1/2 z-50 w-max max-w-[92vw] -translate-x-1/2 bg-bone px-5 py-3 text-sm font-semibold text-ink">{toast}</p>}
    </>
  );
}
