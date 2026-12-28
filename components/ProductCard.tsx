'use client';
import { useState } from 'react';
import { inr, shot, type Product } from '@/lib/products';
import { useStore } from '@/lib/store';
import { Heart, Sizes, Swatches } from './Picker';

export default function ProductCard({ p }: { p: Product }) {
  const [colour, setColour] = useState(p.colours[0].id);
  const [size, setSize] = useState('');
  const [ask, setAsk] = useState(false);
  const saved = useStore((s) => s.wish.includes(p.id));
  const { add, openDetail, openQuick, toggleWish } = useStore.getState();
  const name = p.colours.find((c) => c.id === colour)!.name;
  return (
    <article className="flex min-w-0 flex-col [--on:#090909]">
      <div className="studio group relative aspect-4/5 overflow-hidden" style={p.photo ? { background: p.photo } : undefined}>
        <button onClick={() => openDetail(p.id, colour)} className="absolute inset-0" aria-label={`View ${p.name}`}>
          <img src={shot(p.id, colour)} alt={`${p.name} in ${name}`} loading="lazy" className={`${p.photo ? '' : 'garment'} absolute inset-0 h-full w-full object-contain transition duration-500 group-hover:opacity-0`} />
          <img src={shot(p.id, colour, p.photo ? 'all' : 'side')} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain opacity-0 transition duration-500 group-hover:opacity-100" />
        </button>
        <button onClick={() => toggleWish(p.id)} aria-pressed={saved} aria-label={`${saved ? 'Remove' : 'Save'} ${p.name}${saved ? ' from' : ' to'} wishlist`} className="absolute top-2 right-2 grid size-10 place-items-center rounded-full bg-bone/90 text-ink"><Heart filled={saved} /></button>
        <button onClick={() => openQuick(p.id, colour)} className="btn btn-dark absolute right-2 bottom-2 !min-h-10 !px-3 !text-xs md:right-3 md:bottom-3 md:!px-4 md:!text-sm md:translate-y-2 md:opacity-0 md:transition md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">Quick View</button>
      </div>
      <div className="mt-3 flex flex-col gap-1 text-sm md:mt-4 md:flex-row md:items-start md:justify-between md:gap-4 md:text-base">
        <h3 className="font-semibold"><button className="text-left hover:underline" onClick={() => openDetail(p.id, colour)}>{p.name}</button></h3>
        <p className="font-semibold tabular-nums">{inr(p.price)}</p>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 md:mt-3 md:gap-3"><Swatches small p={p} value={colour} onChange={setColour} /><span className="text-sm text-concrete">{name}</span></div>
      <button className="mt-1 self-start py-1 text-sm text-silver underline" onClick={() => openDetail(p.id, colour)}>View Details</button>
      <div className="mt-2 hidden md:block"><Sizes small p={p} value={size} onChange={(s) => { setSize(s); setAsk(false); }} /></div>
      <button className="btn btn-line mt-auto w-full !px-2 md:hidden" onClick={() => openQuick(p.id, colour)}>Add to Cart</button>
      <button className="btn btn-line mt-3 !hidden w-full md:!inline-flex" onClick={() => (size ? add(p.id, size, colour) : setAsk(true))}>Add to Cart</button>
      <p className="mt-2 hidden min-h-5 text-sm text-silver md:block" role="status">{ask ? 'Choose a size first.' : ''}</p>
    </article>
  );
}
