'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Line = { key: string; id: string; size: string; colour: string; qty: number };
type State = {
  lines: Line[]; cartOpen: boolean; detail: { id: string; colour?: string } | null; quick: { id: string; colour?: string } | null; toast: string;
  wish: string[]; route: string;
  toggleWish: (id: string) => void; go: (route: string) => void;
  add: (id: string, size: string, colour: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void; remove: (key: string) => void;
  openCart: (v: boolean) => void; openDetail: (id: string | null, colour?: string) => void; openQuick: (id: string | null, colour?: string) => void;
  say: (t: string) => void;
};
const memory = new Map<string, string>();
const safeStorage = {
  getItem: (k: string) => { try { return localStorage.getItem(k); } catch { return memory.get(k) ?? null; } },
  setItem: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { memory.set(k, v); } },
  removeItem: (k: string) => { try { localStorage.removeItem(k); } catch { memory.delete(k); } },
};

/** '#/shop/hoodies', '#/wishlist' and '#/product/<id>' give the store real back-button history */
const url = (hash: string, state: object | null, replace = false) => {
  try { history[replace ? 'replaceState' : 'pushState'](state, '', hash || location.pathname + location.search); } catch { /* sandboxed preview */ }
};

export const useStore = create<State>()(persist((set, get) => ({
  lines: [], cartOpen: false, detail: null, quick: null, toast: '', wish: [], route: '',
  toggleWish: (id) => set((s) => ({ wish: s.wish.includes(id) ? s.wish.filter((w) => w !== id) : [...s.wish, id] })),
  go: (route) => { url(route, null); set({ route, detail: null, quick: null, cartOpen: false }); },
  add: (id, size, colour, qty = 1) => set((s) => {
    const key = `${id}|${size}|${colour}`;
    const has = s.lines.find((l) => l.key === key);
    const lines = has ? s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(10, l.qty + qty) } : l))
      : [...s.lines, { key, id, size, colour, qty: Math.min(10, qty) }];
    return { lines, cartOpen: true, quick: null };
  }),
  setQty: (key, qty) => set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(10, qty)) } : l)) })),
  remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
  openCart: (v) => set({ cartOpen: v }),
  openDetail: (id, colour) => {
    if (id) url(`#/product/${id}`, { product: true }, !!get().detail);
    else if (get().detail) { if (history.state?.product) history.back(); else url(get().route, null, true); }
    set({ detail: id ? { id, colour } : null, quick: null });
  },
  openQuick: (id, colour) => set({ quick: id ? { id, colour } : null }),
  say: (toast) => set({ toast }),
}), { name: 'atomz-cart-2', storage: createJSONStorage(() => safeStorage), partialize: (s) => ({ lines: s.lines, wish: s.wish }) as State, skipHydration: true }));
