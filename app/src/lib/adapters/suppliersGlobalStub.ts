export type SupplierOption = {
  supplier_id: string;
  supplier_name: string;
  supplier_country: string;
  supplier_region: string;
  carrier: string;
  shipping_method: string;
  estimated_delivery_days: number;
  shipping_cost_usd: number;
};

export type Destination = {
  destination_country: string;
  destination_region: string;
};

const SUPPLIER_DB: SupplierOption[] = [
  // Americas
  { supplier_id: 'sup_us_east_a', supplier_name: 'US-East Fulfill A', supplier_country: 'US', supplier_region: 'Américas', carrier: 'UPS', shipping_method: 'Express', estimated_delivery_days: 3, shipping_cost_usd: 15 },
  { supplier_id: 'sup_mx_b', supplier_name: 'MX Supplier B', supplier_country: 'Mexico', supplier_region: 'Américas', carrier: 'DHL', shipping_method: 'Standard', estimated_delivery_days: 6, shipping_cost_usd: 10 },
  { supplier_id: 'sup_br_c', supplier_name: 'BR Supplier C', supplier_country: 'Brazil', supplier_region: 'Américas', carrier: 'Correios', shipping_method: 'Expresso', estimated_delivery_days: 5, shipping_cost_usd: 8 },
  // Europe
  { supplier_id: 'sup_de_a', supplier_name: 'DE Fulfill A', supplier_country: 'Germany', supplier_region: 'Europa', carrier: 'DHL', shipping_method: 'Express', estimated_delivery_days: 2, shipping_cost_usd: 12 },
  { supplier_id: 'sup_pl_b', supplier_name: 'PL Fulfill B', supplier_country: 'Poland', supplier_region: 'Europa', carrier: 'GLS', shipping_method: 'Standard', estimated_delivery_days: 4, shipping_cost_usd: 7 },
  // Asia
  { supplier_id: 'sup_cn_a', supplier_name: 'CN Fulfill A', supplier_country: 'China', supplier_region: 'Ásia', carrier: 'SF Express', shipping_method: 'Express', estimated_delivery_days: 4, shipping_cost_usd: 9 },
  { supplier_id: 'sup_in_b', supplier_name: 'IN Fulfill B', supplier_country: 'India', supplier_region: 'Ásia', carrier: 'Blue Dart', shipping_method: 'Standard', estimated_delivery_days: 7, shipping_cost_usd: 6 },
  // Africa
  { supplier_id: 'sup_za_a', supplier_name: 'ZA Fulfill A', supplier_country: 'South Africa', supplier_region: 'África', carrier: 'Aramex', shipping_method: 'Express', estimated_delivery_days: 5, shipping_cost_usd: 11 },
  // Oceania
  { supplier_id: 'sup_au_a', supplier_name: 'AU Fulfill A', supplier_country: 'Australia', supplier_region: 'Oceania', carrier: 'Australia Post', shipping_method: 'Express', estimated_delivery_days: 3, shipping_cost_usd: 10 },
];

export function getSuppliersForDestination(_dst: Destination): SupplierOption[] {
  // In a real scenario, we would match by region/country. For stub, return all and let the selector choose best.
  return SUPPLIER_DB;
}

export function selectBestSupplierBySLA(dst: Destination): SupplierOption {
  const options = getSuppliersForDestination(dst);
  return options.reduce((best, cur) => (cur.estimated_delivery_days < best.estimated_delivery_days ? cur : best), options[0]);
}