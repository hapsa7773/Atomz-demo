'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Line = { key: string; id: string; size: string; colour: string; qty: number };
type State = {
  lines: Line[]; cartOpen: boolean; detail: { id: string; colour?: string } | null; quick: { id: string; colour?: string } | null; toast: string;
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

export const useStore = create<State>()(persist((set) => ({
  lines: [], cartOpen: false, detail: null, quick: null, toast: '',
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
  openDetail: (id, colour) => set({ detail: id ? { id, colour } : null, quick: null }),
  openQuick: (id, colour) => set({ quick: id ? { id, colour } : null }),
  say: (toast) => set({ toast }),
}), { name: 'atomz-cart', storage: createJSONStorage(() => safeStorage), partialize: (s) => ({ lines: s.lines }) as State, skipHydration: true }));
