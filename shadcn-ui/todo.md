# MVP Todo

This MVP implements a prototype web frontend for "Dropshipping 100% Autônomo" with Shadcn-ui + React + TypeScript + Tailwind. It focuses on scaffold, navigation, mock data, localStorage persistence (default), optional Supabase toggle UI (stub only), and pages with loading/error states.

Code files to create (<= 8):
1) src/components/Layout.tsx
   - App shell with top navigation to: Dashboard, Prospecção, Catálogo, Pedidos, Suporte, Configurações.
   - Displays currency = USD and links.
2) src/lib/storage.ts
   - localStorage persistence for settings (product_margin_pct=5, delivery_margin_pct=1, currency=USD).
   - Supabase toggle flag (stub).
3) src/lib/adapters/suppliersGlobalStub.ts
   - Global supplier selection stub; returns suppliers with estimated_delivery_days, shipping_method, carrier, shipping_cost_usd for a destination.
4) src/lib/adapters/paymentsSupplierStub.ts
   - List of 7 supplier payment methods with compliance/auth notes (stub).
5) src/pages/AppPages.tsx
   - Defines page components for Dashboard, Prospecção, Catálogo, Pedidos, Suporte, Configurações with loading/error states and mock integration.

Data mock files (counted separately, but kept total files <= 8 by planning 5 code + 3 data = 8):
6) public/mock/product_signals.json
   - Synthetic dataset across regions with logistics fields and margins in USD.
7) public/mock/orders.json
   - Synthetic orders with destination and status.
8) public/mock/policies.json
   - Placeholder policies for Suporte chatbot base.

Existing files to update:
- index.html: set title to "Dropshipping Autônomo - MGX"
- src/pages/Index.tsx: redirect to /dashboard
- src/App.tsx: add routes to pages & wrap with Layout

Notes:
- Default persistence: localStorage. If the user enables Supabase via the top-right MGX button, we can later switch to CRUD layer without external backends.
- No external API calls; use adapters stubs and mock data.
- Currency is USD throughout.
- Pricing: product price + 5% product margin + shipping_cost_usd + 1% delivery margin.