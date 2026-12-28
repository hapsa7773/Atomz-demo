'use client';
import type { Product } from '@/lib/products';

export function Swatches({ p, value, onChange, small }: { p: Product; value: string; onChange: (c: string) => void; small?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={`${p.name} colour`}>
      {p.colours.map((c) => (
        <button key={c.id} role="radio" aria-checked={value === c.id} aria-label={c.name} title={c.name} onClick={() => onChange(c.id)}
          className={`rounded-full border p-[3px] ${value === c.id ? 'border-current' : 'border-transparent'}`}>
          <span className={`block rounded-full border border-black/25 ${small ? 'size-4' : 'size-7'}`} style={{ background: c.hex }} />
        </button>
      ))}
    </div>
  );
}

export function Sizes({ p, value, onChange, small }: { p: Product; value: string; onChange: (s: string) => void; small?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={`${p.name} size`}>
      {p.sizes.map((s) => (
        <button key={s} role="radio" aria-checked={value === s} onClick={() => onChange(s)}
          className={`border font-semibold ${small ? 'h-8 min-w-8 px-1.5 text-xs' : 'h-11 min-w-12 px-3 text-sm'} ${value === s ? 'border-current bg-current' : 'border-current/25 hover:border-current'}`}>
          <span className={value === s ? 'text-[var(--on)]' : ''}>{s}</span>
        </button>
      ))}
    </div>
  );
}

export function Heart({ filled }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M12 20.3 4.6 13a4.9 4.9 0 0 1 7-6.9l.4.4.4-.4a4.9 4.9 0 0 1 7 6.9Z" />
    </svg>
  );
}
