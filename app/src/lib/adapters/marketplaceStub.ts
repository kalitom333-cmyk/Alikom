/* Reescrito: usa Netlify Functions em vez de mock local */
export type Product = {
  id?: string;
  store_id: string;
  title: string;
  price_usd: number;
  sku?: string;
  created_at?: string;
};

const apiBase = '/.netlify/functions';

declare global {
  interface Window {
    __supabaseToken?: string;
  }
}

const getAuthHeader = (): Record<string, string> => {
  const token = window.__supabaseToken || localStorage.getItem('supabase_jwt') || '';
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export async function listProducts(storeId: string): Promise<Product[]> {
  const res = await fetch(`${apiBase}/catalog?store_id=${encodeURIComponent(storeId)}`, {
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
  });
  if (!res.ok) throw new Error(`Catalog list failed: ${res.status}`);
  const data: { items: Product[] } = await res.json();
  return data.items ?? [];
}

export async function createProduct(input: Product): Promise<Product> {
  const res = await fetch(`${apiBase}/catalog?store_id=${encodeURIComponent(input.store_id)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
    body: JSON.stringify({ store_id: input.store_id, title: input.title, price_usd: input.price_usd, sku: input.sku }),
  });
  if (!res.ok) throw new Error(`Catalog create failed: ${res.status}`);
  const data: { item: Product } = await res.json();
  return data.item;
}