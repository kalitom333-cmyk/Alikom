/**
 * Consolidated stubs/adapters for MVP.
 */

// Supplier payment methods (7)
export const SUPPLIER_PAYMENT_METHODS = [
  { id: 'cc_3ds', name: 'Cartão Corporativo (3-D Secure)', compliance_notes: 'PCI-DSS; 3DS', region_notes: '' },
  { id: 'swift', name: 'SWIFT (Transferência internacional)', compliance_notes: 'KYC/AML', region_notes: 'Global' },
  { id: 'paypal_biz', name: 'PayPal Business', compliance_notes: 'KYC; chargeback handling', region_notes: 'Global' },
  { id: 'alipay', name: 'Alipay', compliance_notes: 'CN compliance', region_notes: 'Ásia' },
  { id: 'wise_biz', name: 'Wise Business', compliance_notes: 'KYC; low fees', region_notes: 'Global' },
  { id: 'revolut_biz', name: 'Revolut Business', compliance_notes: 'KYC', region_notes: 'EU/UK' },
  { id: 'pix_local', name: 'Pix/Transferência local (parceiro)', compliance_notes: 'KYC/AML', region_notes: 'Opcional por país' },
];

// Supplier selection by SLA (destination-based)
export type SupplierOption = {
  supplier_name: string;
  carrier: string;
  shipping_method: string;
  estimated_delivery_days: number;
};

type Destination = { destination_country: string; destination_region: string };

export function selectBestSupplierBySLA(dest: Destination): SupplierOption {
  // Simple heuristic: region-based carrier/method with fixed ETA ranges
  const region = dest.destination_region;
  const options: SupplierOption[] = [
    { supplier_name: 'GlobalSupplier A', carrier: pickCarrier(region), shipping_method: 'Express', estimated_delivery_days: pickETA(region, 'Express') },
    { supplier_name: 'GlobalSupplier B', carrier: pickCarrier(region), shipping_method: 'Priority', estimated_delivery_days: pickETA(region, 'Priority') },
    { supplier_name: 'GlobalSupplier C', carrier: pickCarrier(region), shipping_method: 'Standard', estimated_delivery_days: pickETA(region, 'Standard') },
  ];
  return options.sort((a, b) => a.estimated_delivery_days - b.estimated_delivery_days)[0];
}

function pickCarrier(region: string): string {
  const carriers: Record<string, string[]> = {
    'Americas': ['DHL', 'FedEx', 'UPS', 'USPS', 'Correios'],
    'Europe': ['DHL', 'DPD', 'GLS', 'Royal Mail', 'La Poste'],
    'Asia': ['SF Express', 'EMS', 'Japan Post', 'China Post', 'DHL'],
    'Africa': ['DHL', 'Aramex', 'SAPO'],
    'Oceania': ['Australia Post', 'NZ Post', 'DHL'],
  };
  const list = carriers[region] || ['DHL'];
  return list[Math.floor(Math.random() * list.length)];
}

function pickETA(region: string, method: string): number {
  const base: Record<string, [number, number]> = {
    'Express': [3, 6],
    'Priority': [5, 9],
    'Standard': [7, 14],
  };
  const [lo, hi] = base[method] || [7, 14];
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

export type ListingInput = {
  title: string;
  price_usd: number;
  sku?: string;
  store_id?: string;
};

// Shopify & Nuvemshop publish (simulated)
export async function publishToShopify(listing: ListingInput): Promise<{ ok: boolean; id: string }> {
  await sleep(200);
  return { ok: true, id: `shopify_${Math.random().toString(36).slice(2, 8)}` };
}

export async function publishToNuvemshop(listing: ListingInput): Promise<{ ok: boolean; id: string }> {
  await sleep(200);
  return { ok: true, id: `nuvem_${Math.random().toString(36).slice(2, 8)}` };
}

export type Policies = {
  delivery_sla: Record<string, string>;
  return_policy: {
    window_days: number;
    condition: string;
    refund_timeline_days: number;
  };
};

// Chatbot LLM stub: answers "Onde está meu pedido?" with status/SLA and return policy
export async function chatbotWhereIsMyOrder(params: {
  order_id: string;
  status: string;
  destination_region: string;
}): Promise<string> {
  const policies = await loadPolicies();
  const sla = policies?.delivery_sla?.[params.destination_region] || 'N/D';
  const ret = policies?.return_policy;
  const retText = ret
    ? `Devolução: ${ret.window_days} dias; Condição: ${ret.condition}; Reembolso: até ${ret.refund_timeline_days} dias.`
    : '';
  return `Status do pedido ${params.order_id}: ${params.status}. SLA por região: ${sla}. ${retText}`.trim();
}

async function loadPolicies(): Promise<Policies | null> {
  try {
    const r = await fetch('/mock/policies.json');
    if (!r.ok) return null;
    return await r.json() as Policies;
  } catch {
    return null;
  }
}

function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}