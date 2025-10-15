export type Settings = {
  currency: 'USD';
  product_margin_pct: number;
  delivery_margin_pct: number;
  supabaseEnabled: boolean;
};

const SETTINGS_KEY = 'app_settings_v1';

export const DEFAULT_SETTINGS: Settings = {
  currency: 'USD',
  product_margin_pct: 5,
  delivery_margin_pct: 1,
  supabaseEnabled: false,
};

export function getSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function setSettings(partial: Partial<Settings>) {
  const next = { ...getSettings(), ...partial };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}

export function computeSellingPriceUSD(productUnitCostUSD: number, shippingCostUSD: number) {
  const { product_margin_pct, delivery_margin_pct } = getSettings();
  const productMargin = (product_margin_pct / 100) * productUnitCostUSD;
  const deliveryMargin = (delivery_margin_pct / 100) * shippingCostUSD;
  const total = productUnitCostUSD + productMargin + shippingCostUSD + deliveryMargin;
  return Number(total.toFixed(2));
}