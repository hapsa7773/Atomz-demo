'use client';
import { useState } from 'react';
import { inr, shot, type Product } from '@/lib/products';
import { useStore } from '@/lib/store';
import { Sizes, Swatches } from './Picker';

export default function ProductCard({ p }: { p: Product }) {
  const [colour, setColour] = useState(p.colours[0].id);
  const [size, setSize] = useState('');
  const [ask, setAsk] = useState(false);
  const { add, openDetail, openQuick } = useStore.getState();
  const name = p.colours.find((c) => c.id === colour)!.name;
  return (
    <article className="flex flex-col [--on:#090909]">
      <div className="studio group relative aspect-4/5 overflow-hidden" style={p.photo ? { background: p.photo } : undefined}>
        <button onClick={() => openDetail(p.id, colour)} className="absolute inset-0" aria-label={`View ${p.name}`}>
          <img src={shot(p.id, colour)} alt={`${p.name} in ${name}`} loading="lazy" className={`${p.photo ? '' : 'garment'} absolute inset-0 h-full w-full object-contain transition duration-500 group-hover:opacity-0`} />
          <img src={shot(p.id, colour, p.photo ? 'all' : 'side')} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain opacity-0 transition duration-500 group-hover:opacity-100" />
        </button>
        <button onClick={() => openQuick(p.id, colour)} className="btn btn-dark absolute right-3 bottom-3 !min-h-10 !px-4 !text-sm md:translate-y-2 md:opacity-0 md:transition md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">Quick View</button>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <h3 className="font-semibold"><button className="text-left hover:underline" onClick={() => openDetail(p.id, colour)}>{p.name}</button></h3>
        <p className="font-semibold tabular-nums">{inr(p.price)}</p>
      </div>
      <div className="mt-3 flex items-center gap-3"><Swatches small p={p} value={colour} onChange={setColour} /><span className="text-sm text-concrete">{name}</span></div>
      <div className="mt-3"><Sizes small p={p} value={size} onChange={(s) => { setSize(s); setAsk(false); }} /></div>
      <button className="btn btn-line mt-4 w-full" onClick={() => (size ? add(p.id, size, colour) : setAsk(true))}>Add to Cart</button>
      <p className="mt-2 min-h-5 text-sm text-silver" role="status">{ask ? 'Choose a size first.' : ''}</p>
    </article>
  );
}
