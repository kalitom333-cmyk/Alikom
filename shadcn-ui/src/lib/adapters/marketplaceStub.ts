/**
 * Marketplace stub with localStorage fallback.
 * - Lists stores from public mock or localStorage
 * - Allows creating a new store (local only)
 */
export type Store = {
  store_id: string;
  store_name: string;
  created_at: string;
};

const LS_KEY = 'ds_stores_v1';

export async function loadStores(): Promise<Store[]> {
  try {
    const local = localStorage.getItem(LS_KEY);
    if (local) return JSON.parse(local);
  } catch (err) {
    // LocalStorage or JSON parse failed; continue with mock fetch fallback
    console.debug('loadStores: localStorage read/parse failed', err);
  }
  // fallback to public mock if exists
  try {
    const r = await fetch('/public/mock/stores.json');
    if (r.ok) {
      const arr = await r.json();
      return arr as Store[];
    }
  } catch (err) {
    // Mock fetch failed; return empty list
    console.debug('loadStores: fetch /public/mock/stores.json failed', err);
  }
  return [];
}

export async function createStore(store_name: string): Promise<Store> {
  const current = await loadStores();
  const newStore: Store = {
    store_id: `S-${Math.random().toString(36).slice(2, 8)}`,
    store_name,
    created_at: new Date().toISOString(),
  };
  const next = [newStore, ...current];
  localStorage.setItem(LS_KEY, JSON.stringify(next));
  return newStore;
}