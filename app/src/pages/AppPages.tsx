import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { getTranslation as t } from '@/lib/i18n';
import { computeSellingPriceUSD, getSettings, setSettings, DEFAULT_SETTINGS } from '@/lib/storage';
import { SUPPLIER_PAYMENT_METHODS, selectBestSupplierBySLA, chatbotWhereIsMyOrder } from '@/lib/adapters/stubs';
import { toast } from '@/components/ui/sonner';
import OrdersPage from './Orders';

type SignalRow = {
  source: string;
  product_id: string;
  title: string;
  price: number;
  currency: 'USD';
  sales_count: number;
  sales_velocity: number;
  rating: number;
  ad_engagement: number;
  trend_score: number;
  margin_estimate: number;
  competitor_count: number;
  collected_at: string;
  destination_country: string;
  destination_region: string;
  supplier_country: string;
  supplier_region: string;
  carrier: string;
  shipping_method: string;
  estimated_delivery_days: number;
  shipping_cost_usd: number;
  delivery_margin_pct: number;
  product_margin_pct: number;
  store_id: string;
  store_name: string;
};

type Store = {
  store_id: string;
  store_name: string;
  owner_name: string;
  country: string;
  region: string;
  supported_languages: string[];
  currency: 'USD';
  created_at: string;
};

function useFetchText(url: string) {
  const [data, setData] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(url)
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const t = await r.text();
        if (active) setData(t);
      })
      .catch((e: unknown) => active && setError(e instanceof Error ? e.message : 'Unknown error'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [url]);
  return { data, loading, error };
}

function useFetchJSON<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(url)
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = await r.json();
        if (active) setData(j);
      })
      .catch((e: unknown) => active && setError(e instanceof Error ? e.message : 'Unknown error'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [url]);
  return { data, loading, error };
}

function parseCSV(text: string): SignalRow[] {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cols = splitCSV(line);
    const temp: Record<string, string> = {};
    headers.forEach((h, i) => (temp[h] = cols[i] ?? ''));
    const row: SignalRow = {
      source: temp['source'],
      product_id: temp['product_id'],
      title: temp['title'],
      price: Number(temp['price']),
      currency: 'USD',
      sales_count: Number(temp['sales_count']),
      sales_velocity: Number(temp['sales_velocity']),
      rating: Number(temp['rating']),
      ad_engagement: Number(temp['ad_engagement']),
      trend_score: Number(temp['trend_score']),
      margin_estimate: Number(temp['margin_estimate']),
      competitor_count: Number(temp['competitor_count']),
      collected_at: temp['collected_at'],
      destination_country: temp['destination_country'],
      destination_region: temp['destination_region'],
      supplier_country: temp['supplier_country'],
      supplier_region: temp['supplier_region'],
      carrier: temp['carrier'],
      shipping_method: temp['shipping_method'],
      estimated_delivery_days: Number(temp['estimated_delivery_days']),
      shipping_cost_usd: Number(temp['shipping_cost_usd']),
      delivery_margin_pct: Number(temp['delivery_margin_pct']),
      product_margin_pct: Number(temp['product_margin_pct']),
      store_id: temp['store_id'],
      store_name: temp['store_name'],
    };
    return row;
  });
}

// Basic CSV split supporting commas inside quotes
function splitCSV(line: string): string[] {
  const res: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === ',' && !inQuotes) {
      res.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  res.push(cur);
  return res.map((s) => s.trim());
}

/* PAGES */

export function DashboardPage() {
  const { data: text, loading, error } = useFetchText('/data/product_signals_sample.csv');
  const rows: SignalRow[] = useMemo(() => (text ? parseCSV(text) : []), [text]);

  const kpis = useMemo(() => {
    if (!rows.length) return null;
    const byRegion: Record<string, { count: number; totalDays: number }> = {};
    rows.forEach((p) => {
      byRegion[p.destination_region] ??= { count: 0, totalDays: 0 };
      byRegion[p.destination_region].count += 1;
      byRegion[p.destination_region].totalDays += p.estimated_delivery_days;
    });
    const avgByRegion = Object.entries(byRegion).map(([region, v]) => ({
      region,
      avgDays: Number((v.totalDays / v.count).toFixed(2)),
    }));
    const avgGlobal =
      Number(
        (
          rows.reduce((sum, p) => sum + p.estimated_delivery_days, 0) / rows.length
        ).toFixed(2)
      );

    return { avgByRegion, avgGlobal, productsCount: rows.length };
  }, [rows]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('pages.dashboard')}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <div>Loading KPIs...</div>}
          {error && <div className="text-red-600">Error: {error}</div>}
          {kpis && (
            <div className="space-y-3">
              <div>Avg delivery (global): <span className="font-semibold">{kpis.avgGlobal} days</span></div>
              <div>Total signals: <span className="font-semibold">{kpis.productsCount}</span></div>
              <Separator className="my-2" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {kpis.avgByRegion.map((row) => (
                  <Card key={row.region}>
                    <CardHeader>
                      <CardTitle className="text-base">{row.region}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div>Avg: <span className="font-semibold">{row.avgDays} days</span></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function ProspectingPage() {
  const { data: text, loading, error } = useFetchText('/data/product_signals_sample.csv');
  const rows: SignalRow[] = useMemo(() => (text ? parseCSV(text) : []), [text]);
  const [regionFilter, setRegionFilter] = useState<string>('All');

  const regions = useMemo(() => {
    const set = new Set<string>(['All']);
    rows.forEach((p) => set.add(p.destination_region));
    return Array.from(set);
  }, [rows]);

  const filtered = useMemo(() => {
    return rows.filter((r) => (regionFilter === 'All' ? true : r.destination_region === regionFilter));
  }, [rows, regionFilter]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>{t('pages.prospeccao')}</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 mb-3">
            <div className="text-sm text-muted-foreground">Region filter</div>
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                {regions.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {loading && <div>Loading products...</div>}
          {error && <div className="text-red-600">Error: {error}</div>}
          {!loading && !error && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>{t('fields.price_usd')}</TableHead>
                  <TableHead>{t('fields.shipping_method')}</TableHead>
                  <TableHead>{t('fields.carrier')}</TableHead>
                  <TableHead>{t('fields.estimated_delivery_days')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.product_id}>
                    <TableCell>{p.title}</TableCell>
                    <TableCell>${p.price.toFixed(2)}</TableCell>
                    <TableCell>{p.shipping_method}</TableCell>
                    <TableCell>{p.carrier}</TableCell>
                    <TableCell>{p.estimated_delivery_days}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/** Catalog integrated to Netlify Functions backend. */
type ProductItem = {
  store_id: string;
  product_id: string;
  title: string;
  price_usd: number;
  active?: boolean;
  i18n?: Record<string, string>;
};

export function CatalogPage() {
  const { data: stores, loading: storesLoading, error: storesError } = useFetchJSON<Store[]>('/data/stores_sample.json');
  const [storeId, setStoreId] = useState<string>('');
  const [items, setItems] = useState<ProductItem[]>([]);
  const [listLoading, setListLoading] = useState<boolean>(false);
  const [listError, setListError] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState<string>('');
  const [price, setPrice] = useState<string>('0');
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    if (!storeId && stores && stores.length > 0) {
      setStoreId(stores[0].store_id);
    }
  }, [stores, storeId]);

  async function loadCatalog(selStore: string) {
    if (!selStore) return;
    setListLoading(true);
    setListError(null);
    try {
      const r = await fetch(`/.netlify/functions/catalog?store_id=${encodeURIComponent(selStore)}&page_size=20`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      const arr: ProductItem[] = j.items || [];
      setItems(arr);
    } catch (e: unknown) {
      setListError(e instanceof Error ? e.message : 'Failed to load catalog');
      toast('Erro ao carregar catálogo');
    } finally {
      setListLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog(storeId);
  }, [storeId]);

  async function onCreate() {
    const trimmed = title.trim();
    const priceNum = Number(price);
    // Basic validations with i18n messages
    if (!storeId) {
      toast(t('catalog.errors.store_required', 'Selecione uma loja'));
      return;
    }
    if (trimmed.length < 3) {
      toast(t('catalog.errors.title_required', 'Título obrigatório (mín. 3 caracteres)'));
      return;
    }
    if (!isFinite(priceNum) || priceNum <= 0) {
      toast(t('catalog.errors.price_invalid', 'Preço deve ser maior que zero'));
      return;
    }
    setSaving(true);
    try {
      const body = {
        store_id: storeId,
        title: trimmed,
        price_usd: priceNum,
        i18n: { 'pt-BR': trimmed },
      };
      const r = await fetch('/.netlify/functions/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        const msg = `HTTP ${r.status}`;
        toast(t('catalog.errors.create_failed', 'Falha ao criar produto') + ` (${msg})`);
        return;
      }
      const created = await r.json();
      toast(t('catalog.success.created', 'Produto criado com sucesso'));
      // Prepend new item and refresh list
      setItems((prev) => [{ store_id: storeId, product_id: created.product_id, title: created.title, price_usd: created.price_usd, i18n: created.i18n }, ...prev]);
      setTitle('');
      setPrice('0');
    } catch {
      toast(t('catalog.errors.create_unexpected', 'Erro inesperado ao criar produto'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>{t('pages.catalogo')}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {/* Store selector */}
          <div className="flex items-center gap-3">
            <div className="text-sm text-muted-foreground">Loja</div>
            <Select value={storeId} onValueChange={setStoreId}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Selecione a loja" />
              </SelectTrigger>
              <SelectContent>
                {storesLoading && <div className="p-2 text-sm">Carregando lojas...</div>}
                {storesError && <div className="p-2 text-sm text-red-600">Erro: {storesError}</div>}
                {!storesLoading && !storesError && stores && stores.map((s) => (
                  <SelectItem key={s.store_id} value={s.store_id}>{s.store_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => loadCatalog(storeId)} disabled={!storeId || listLoading}>Atualizar</Button>
          </div>

          {/* Create product form */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <div className="text-sm mb-1">Título</div>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('catalog.form.title', 'Título do produto')} />
            </div>
            <div>
              <div className="text-sm mb-1">Preço (USD)</div>
              <Input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
            </div>
            <div className="flex items-end">
              <Button onClick={onCreate} disabled={saving || !storeId}>{saving ? 'Salvando...' : t('common.save')}</Button>
            </div>
          </div>

          <Separator />

          {/* List */}
          {listLoading && <div>Loading catalog...</div>}
          {listError && <div className="text-red-600">Error: {listError}</div>}
          {!listLoading && !listError && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Unit Cost (USD)</TableHead>
                  <TableHead>Selling (USD)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((p) => {
                  const sell = computeSellingPriceUSD(p.price_usd, 0);
                  return (
                    <TableRow key={p.product_id}>
                      <TableCell>{p.title}</TableCell>
                      <TableCell>${p.price_usd.toFixed(2)}</TableCell>
                      <TableCell className="font-semibold">${sell.toFixed(2)}</TableCell>
                    </TableRow>
                  );
                })}
                {!items.length && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-sm text-muted-foreground">Nenhum produto cadastrado para a loja selecionada.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* Router wrapper component to be used in App.tsx */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/prospecting" element={<ProspectingPage />} />
      <Route path="/catalog" element={<CatalogPage />} />
      <Route path="/orders" element={<OrdersPage />} />
      {/* existing pages */}
      <Route path="/support" element={<div />} />
      <Route path="/settings" element={<div />} />
      <Route path="/marketplace" element={<div />} />
      <Route path="/store/new" element={<div />} />
      <Route path="/store/:id/dashboard" element={<div />} />
      <Route path="/store/:id/products" element={<div />} />
      <Route path="/store/:id/orders" element={<div />} />
    </Routes>
  );
}