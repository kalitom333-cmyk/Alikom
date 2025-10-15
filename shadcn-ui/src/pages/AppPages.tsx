import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getSettings, setSettings, computeSellingPriceUSD, DEFAULT_SETTINGS } from '@/lib/storage';
import { SUPPLIER_PAYMENT_METHODS } from '@/lib/adapters/paymentsSupplierStub';
import { selectBestSupplierBySLA, SupplierOption } from '@/lib/adapters/suppliersGlobalStub';
import { useI18n } from '@/i18n/i18n';

export function useFetchJSON<T>(url: string) {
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
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [url]);
  return { data, loading, error };
}

type ProductSignal = {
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
};

type Order = {
  order_id: string;
  product_id: string;
  title: string;
  destination_country: string;
  destination_region: string;
  status: 'created' | 'paid' | 'fulfilled' | 'shipped' | 'delivered';
  created_at: string;
};

export function DashboardPage() {
  const { t } = useI18n();
  const { data, loading, error } = useFetchJSON<ProductSignal[]>('/public/mock/product_signals.json');

  const kpis = useMemo(() => {
    if (!data) return null;
    const byRegion: Record<string, { count: number; totalDays: number }> = {};
    data.forEach((p) => {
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
          data.reduce((sum, p) => sum + p.estimated_delivery_days, 0) / data.length
        ).toFixed(2)
      );

    return { avgByRegion, avgGlobal, productsCount: data.length };
  }, [data]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.title', 'KPIs Globais')}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <div>Carregando KPIs...</div>}
          {error && <div className="text-red-600">Erro: {error}</div>}
          {kpis && (
            <div className="space-y-3">
              <div>Tempo médio de entrega global: <span className="font-semibold">{kpis.avgGlobal} dias</span></div>
              <div>Total de produtos sinalizados: <span className="font-semibold">{kpis.productsCount}</span></div>
              <Separator className="my-2" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {kpis.avgByRegion.map((row) => (
                  <Card key={row.region}>
                    <CardHeader>
                      <CardTitle className="text-base">{row.region}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div>Média: <span className="font-semibold">{row.avgDays} dias</span></div>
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

export function ProspeccaoPage() {
  const { t } = useI18n();
  const { data, loading, error } = useFetchJSON<ProductSignal[]>('/public/mock/product_signals.json');
  const [regionFilter, setRegionFilter] = useState<string>('Todas');

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((p) => (regionFilter === 'Todas' ? true : p.destination_region === regionFilter));
  }, [data, regionFilter]);

  const regions = useMemo(() => {
    if (!data) return ['Todas'];
    const set = new Set<string>(['Todas']);
    data.forEach((p) => set.add(p.destination_region));
    return Array.from(set);
  }, [data]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{t('prospeccao.title', 'Prospecção de Produtos (com logística)')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3 mb-3">
            <div className="text-sm text-muted-foreground">Filtro por região/destino:</div>
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Selecione região" />
              </SelectTrigger>
              <SelectContent>
                {regions.map((r) => (
                  <SelectItem value={r} key={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {loading && <div>Carregando produtos...</div>}
          {error && <div className="text-red-600">Erro: {error}</div>}
          {!loading && !error && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fonte</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead>Preço (USD)</TableHead>
                  <TableHead>Região Destino</TableHead>
                  <TableHead>Transportadora</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Entrega Estimada (dias)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.product_id}>
                    <TableCell>{p.source}</TableCell>
                    <TableCell>{p.title}</TableCell>
                    <TableCell>${p.price.toFixed(2)}</TableCell>
                    <TableCell>{p.destination_region}</TableCell>
                    <TableCell>{p.carrier}</TableCell>
                    <TableCell>{p.shipping_method}</TableCell>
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

export function CatalogoPage() {
  const { t } = useI18n();
  const { data, loading, error } = useFetchJSON<ProductSignal[]>('/public/mock/product_signals.json');
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{t('catalogo.title', 'Catálogo & Precificação')}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <div>Carregando catálogo...</div>}
          {error && <div className="text-red-600">Erro: {error}</div>}
          {!loading && !error && data && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Título</TableHead>
                  <TableHead>Unit Cost (USD)</TableHead>
                  <TableHead>Shipping (USD)</TableHead>
                  <TableHead>Preço Venda (USD)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((p) => {
                  const sell = computeSellingPriceUSD(p.price, p.shipping_cost_usd);
                  return (
                    <TableRow key={p.product_id}>
                      <TableCell>{p.title}</TableCell>
                      <TableCell>${p.price.toFixed(2)}</TableCell>
                      <TableCell>${p.shipping_cost_usd.toFixed(2)}</TableCell>
                      <TableCell className="font-semibold">${sell.toFixed(2)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function PedidosPage() {
  const { t } = useI18n();
  const { data: orders, loading, error } = useFetchJSON<Order[]>('/public/mock/orders.json');
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{t('pedidos.title', 'Pedidos & Orquestração')}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <div>Carregando pedidos...</div>}
          {error && <div className="text-red-600">Erro: {error}</div>}
          {!loading && !error && orders && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pedido</TableHead>
                  <TableHead>Produto</TableHead>
                  <TableHead>Destino</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Fornecedor Selecionado</TableHead>
                  <TableHead>SLA (dias)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => {
                  const best: SupplierOption = selectBestSupplierBySLA({
                    destination_country: o.destination_country,
                    destination_region: o.destination_region,
                  });
                  return (
                    <TableRow key={o.order_id}>
                      <TableCell>{o.order_id}</TableCell>
                      <TableCell>{o.title}</TableCell>
                      <TableCell>{o.destination_country} / {o.destination_region}</TableCell>
                      <TableCell>{o.status}</TableCell>
                      <TableCell>{best.supplier_name} ({best.carrier} {best.shipping_method})</TableCell>
                      <TableCell className="font-semibold">{best.estimated_delivery_days}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function SuportePage() {
  const { t } = useI18n();
  const { data: orders } = useFetchJSON<Order[]>('/public/mock/orders.json');
  const [queryId, setQueryId] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);

  function onAsk() {
    if (!orders) {
      setAnswer('Ainda carregando pedidos...');
      return;
    }
    const found = orders.find((o) => o.order_id === queryId);
    if (!found) {
      setAnswer('Pedido não encontrado. Verifique o ID.');
      return;
    }
    const best = selectBestSupplierBySLA({
      destination_country: found.destination_country,
      destination_region: found.destination_region,
    });
    const eta = best.estimated_delivery_days;
    setAnswer(`Status: ${found.status}. Região: ${found.destination_region}. Transportadora: ${best.carrier}. Entrega estimada: ${eta} dias.`);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{t('suporte.title', 'Suporte (Chatbot Simulado)')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm text-muted-foreground">{t('suporte.prompt', 'Pergunte: "Onde está meu pedido?" — Informe o ID abaixo.')}</div>
          <div className="flex items-center gap-2">
            <Input placeholder="ID do pedido" value={queryId} onChange={(e) => setQueryId(e.target.value)} />
            <Button onClick={onAsk}>{t('suporte.consult', 'Consultar')}</Button>
          </div>
          {answer && <div className="p-3 rounded-md bg-muted">{answer}</div>}
          <Separator />
          <div className="text-xs text-muted-foreground">Base de conhecimento (políticas): carregada de /public/mock/policies.json (placeholder até confirmação do cliente).</div>
        </CardContent>
      </Card>
    </div>
  );
}

export function ConfiguracoesPage() {
  const { t, lang, setLang, languages } = useI18n();
  const settings = getSettings();
  const [productMargin, setProductMargin] = useState<number>(settings.product_margin_pct);
  const [deliveryMargin, setDeliveryMargin] = useState<number>(settings.delivery_margin_pct);
  const [supabaseEnabled, setSupabaseEnabled] = useState<boolean>(settings.supabaseEnabled);

  function save() {
    setSettings({ product_margin_pct: productMargin, delivery_margin_pct: deliveryMargin, supabaseEnabled });
    alert('Configurações salvas em localStorage.');
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{t('config.title', 'Configurações')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <div className="text-sm mb-1">{t('config.margins.product', 'Margem de produto (%)')}</div>
              <Input type="number" min={0} value={productMargin} onChange={(e) => setProductMargin(Number(e.target.value))} />
            </div>
            <div>
              <div className="text-sm mb-1">{t('config.margins.delivery', 'Margem de entrega/frete (%)')}</div>
              <Input type="number" min={0} value={deliveryMargin} onChange={(e) => setDeliveryMargin(Number(e.target.value))} />
            </div>
          </div>
          <Separator />
          <div>
            <div className="text-sm mb-2">{t('config.methods.title', 'Métodos de pagamento a fornecedores (stub):')}</div>
            <ul className="list-disc pl-5 text-sm">
              {SUPPLIER_PAYMENT_METHODS.map((m) => (
                <li key={m.id}>
                  <span className="font-medium">{m.name}</span> — {m.compliance_notes} {m.region_notes ? `(${m.region_notes})` : ''}
                </li>
              ))}
            </ul>
          </div>
          <Separator />
          <div className="space-y-2">
            <div className="text-sm">{t('config.persistence', 'Persistência')}</div>
            <div className="text-xs text-muted-foreground">
              {t('config.supabase.hint', 'Padrão: localStorage. Para ativar Supabase, clique no botão "Supabase" no canto superior direito da plataforma MGX e conecte seu projeto.')}
            </div>
            <div className="flex items-center gap-3">
              <label className="text-sm">Supabase ativado (UI):</label>
              <Input type="checkbox" checked={supabaseEnabled} onChange={(e) => setSupabaseEnabled(e.target.checked)} />
            </div>
          </div>
          <Separator />
          <div className="space-y-2">
            <div className="text-sm">{t('config.language', 'Idioma')}</div>
            <Select value={lang} onValueChange={(v) => setLang(v)}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Idioma" />
              </SelectTrigger>
              <SelectContent>
                {languages.map((l) => (
                  <SelectItem key={l} value={l}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={save}>Salvar</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Valores padrão</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm">Moeda padrão: {DEFAULT_SETTINGS.currency}</div>
        </CardContent>
      </Card>
    </div>
  );
}