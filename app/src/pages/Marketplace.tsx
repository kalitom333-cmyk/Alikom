import { useEffect, useMemo, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { loadStores, createStore, Store } from '@/lib/adapters/marketplaceStub';
import { useI18n } from '@/i18n/i18n';
import { useFetchJSON } from './AppPages';

type ProductSignal = {
  product_id: string;
  title: string;
  price: number;
  shipping_cost_usd: number;
  estimated_delivery_days: number;
};

type Order = {
  order_id: string;
  title: string;
  destination_country: string;
  destination_region: string;
  status: string;
};

export default function MarketplacePage() {
  const { t } = useI18n();
  const [tab, setTab] = useState('stores');

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{t('marketplace.title', 'Marketplace')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="stores">{t('marketplace.tab.stores', 'Stores')}</TabsTrigger>
              <TabsTrigger value="new">{t('marketplace.tab.new', 'Create Store')}</TabsTrigger>
              <TabsTrigger value="products">{t('marketplace.tab.products', 'Products')}</TabsTrigger>
              <TabsTrigger value="orders">{t('marketplace.tab.orders', 'Orders')}</TabsTrigger>
            </TabsList>
            <TabsContent value="stores" className="mt-4">
              <StoresTab />
            </TabsContent>
            <TabsContent value="new" className="mt-4">
              <CreateStoreTab />
            </TabsContent>
            <TabsContent value="products" className="mt-4">
              <ProductsTab />
            </TabsContent>
            <TabsContent value="orders" className="mt-4">
              <OrdersTab />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function StoresTab() {
  const { t } = useI18n();
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStores().then((s) => setStores(s)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading stores...</div>;

  if (!stores.length) return <div className="text-sm text-muted-foreground">{t('marketplace.empty', 'No stores yet. Create one to get started.')}</div>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>{t('marketplace.form.store_name', 'Store name')}</TableHead>
          <TableHead>Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {stores.map((s) => (
          <TableRow key={s.store_id}>
            <TableCell>{s.store_id}</TableCell>
            <TableCell>{s.store_name}</TableCell>
            <TableCell>{new Date(s.created_at).toLocaleString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function CreateStoreTab() {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  async function onCreate() {
    if (!name.trim()) return;
    setSaving(true);
    const store = await createStore(name.trim());
    setSaving(false);
    setDone(store.store_id);
    setName('');
  }

  return (
    <div className="max-w-md space-y-3">
      <div className="text-sm">{t('marketplace.form.store_name', 'Store name')}</div>
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('marketplace.form.store_name', 'Store name')} />
      <Button onClick={onCreate} disabled={saving}>
        {t('marketplace.form.create', 'Create')}
      </Button>
      {done && <div className="text-green-600 text-sm">Created store {done}</div>}
    </div>
  );
}

function ProductsTab() {
  const { data, loading, error } = useFetchJSON<ProductSignal[]>('/public/mock/product_signals.json');
  return (
    <div>
      {loading && <div>Loading products...</div>}
      {error && <div className="text-red-600">Error: {error}</div>}
      {!loading && !error && data && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Unit Cost (USD)</TableHead>
              <TableHead>Shipping (USD)</TableHead>
              <TableHead>ETA (days)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.slice(0, 12).map((p) => (
              <TableRow key={p.product_id}>
                <TableCell>{p.title}</TableCell>
                <TableCell>${p.price.toFixed(2)}</TableCell>
                <TableCell>${p.shipping_cost_usd.toFixed(2)}</TableCell>
                <TableCell>{p.estimated_delivery_days}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

function OrdersTab() {
  const { data, loading, error } = useFetchJSON<Order[]>('/public/mock/orders.json');
  return (
    <div>
      {loading && <div>Loading orders...</div>}
      {error && <div className="text-red-600">Error: {error}</div>}
      {!loading && !error && data && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Destination</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((o) => (
              <TableRow key={o.order_id}>
                <TableCell>{o.order_id}</TableCell>
                <TableCell>{o.title}</TableCell>
                <TableCell>{o.destination_country} / {o.destination_region}</TableCell>
                <TableCell>{o.status}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}