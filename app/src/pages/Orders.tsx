import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { getTranslation as t } from '@/lib/i18n';

type OrderItem = {
  id?: string;
  store_id: string;
  product_id: string;
  quantity: number;
  status: string;
  created_at?: string;
};

const apiBase = '/.netlify/functions';

declare global {
  interface Window {
    __supabaseToken?: string;
  }
}

function getAuthHeader(): Record<string, string> {
  const token = window.__supabaseToken || localStorage.getItem('supabase_jwt') || '';
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function OrdersPage() {
  const { toast } = useToast();
  const [storeId, setStoreId] = useState<string>('');
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [productId, setProductId] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('1');

  async function loadOrders(selStore: string) {
    if (!selStore) return;
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(`${apiBase}/orders?store_id=${encodeURIComponent(selStore)}`, {
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      const arr: OrderItem[] = j.items || [];
      setItems(arr);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to load orders';
      setError(msg);
      toast({ title: t('orders.errors.load_failed', 'Erro ao carregar pedidos'), description: msg, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (storeId) loadOrders(storeId);
  }, [storeId]);

  async function onCreate() {
    const qNum = Number(quantity);
    if (!storeId) {
      toast({ title: t('orders.errors.store_required', 'Selecione uma loja'), variant: 'destructive' });
      return;
    }
    if (!productId || productId.trim().length < 2) {
      toast({ title: t('orders.errors.product_required', 'Informe o ID do produto'), variant: 'destructive' });
      return;
    }
    if (!Number.isFinite(qNum) || qNum <= 0) {
      toast({ title: t('orders.errors.quantity_invalid', 'Quantidade inválida'), variant: 'destructive' });
      return;
    }
    try {
      const r = await fetch(`${apiBase}/orders?store_id=${encodeURIComponent(storeId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader(), 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify({ store_id: storeId, product_id: productId.trim(), quantity: qNum, status: 'created' }),
      });
      if (!r.ok) {
        const msg = `HTTP ${r.status}`;
        toast({ title: t('orders.errors.create_failed', 'Falha ao criar pedido'), description: msg, variant: 'destructive' });
        return;
      }
      const j = await r.json();
      const created: OrderItem = j.item || j;
      setItems((prev) => [created, ...prev]);
      setProductId('');
      setQuantity('1');
      toast({ title: t('orders.success.created', 'Pedido criado'), description: created.id ?? '' });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Erro inesperado';
      toast({ title: t('orders.errors.create_unexpected', 'Erro inesperado ao criar pedido'), description: msg, variant: 'destructive' });
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle>{t('pages.pedidos', 'Pedidos')}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <div className="text-sm mb-1">Store ID</div>
              <Input value={storeId} onChange={(e) => setStoreId(e.target.value)} placeholder="Ex. S-123456" />
            </div>
            <div>
              <div className="text-sm mb-1">Product ID</div>
              <Input value={productId} onChange={(e) => setProductId(e.target.value)} placeholder="Ex. P-abcdef" />
            </div>
            <div>
              <div className="text-sm mb-1">Quantity</div>
              <Input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="1" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => loadOrders(storeId)} disabled={!storeId || loading}>Atualizar</Button>
            <Button onClick={onCreate} disabled={!storeId || loading}>{t('common.save', 'Salvar')}</Button>
          </div>
          <Separator />
          {loading && <div>Loading orders...</div>}
          {error && <div className="text-red-600">Error: {error}</div>}
          {!loading && !error && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((o) => (
                  <TableRow key={o.id ?? `${o.store_id}-${o.product_id}-${o.quantity}`}>
                    <TableCell>{o.id ?? '-'}</TableCell>
                    <TableCell>{o.product_id}</TableCell>
                    <TableCell>{o.quantity}</TableCell>
                    <TableCell className="font-semibold">{o.status}</TableCell>
                  </TableRow>
                ))}
                {!items.length && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-sm text-muted-foreground">Nenhum pedido para a loja informada.</TableCell>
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