MVP todo (max 8 code files)
- src/lib/i18n.ts: i18n utility (getTranslation, setLocale, getLocale) with 10 locales; event emitter for reactivity.
- src/lib/supabaseClient.ts: optional Supabase client (stub/conditional); returns null unless enabled in settings.
- src/lib/storage.ts: settings & localStorage persistence (margins, supabaseEnabled); helpers for computing price.
- src/lib/adapters/stubs.ts: consolidated stubs (suppliersGlobal selection by SLA, supplier payment methods, Shopify/Nuvemshop publish, chatbot LLM stub).
- src/components/LanguageSelector.tsx: language selector using i18n util.
- src/components/Layout.tsx: top navigation, language selector, basic shell.
- src/pages/AppPages.tsx: all routes/pages (dashboard, prospecting, catalog, orders, support, settings, marketplace, store onboarding/dashboard/products/orders) and shared hooks (CSV loader).
- src/App.tsx: router wiring with Layout and AppPages routes.

Data to public
- public/data/product_signals_sample.csv: 50 rows, 10 per region.
- public/data/stores_sample.json: 12 stores (multi-region).
- public/mock/policies.json: delivery SLAs and return policy placeholders.

Assumptions
- Default currency USD; margins defaults 5% product + 1% delivery.
- Supabase disabled by default, enabled only when user clicks the MGX “Supabase” button; fallback: localStorage.
- i18n applies to navigation and key headings using pages/common/fields keys; placeholders are identical across locales for MVP.