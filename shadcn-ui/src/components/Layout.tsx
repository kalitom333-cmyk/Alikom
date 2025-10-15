import { PropsWithChildren } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import LanguageSelector from '@/components/LanguageSelector';
import { useI18n } from '@/i18n/i18n';

const NAV_ITEMS = [
  { to: '/dashboard', key: 'nav.dashboard', fallback: 'Dashboard' },
  { to: '/prospeccao', key: 'nav.prospeccao', fallback: 'Prospecção' },
  { to: '/catalogo', key: 'nav.catalogo', fallback: 'Catálogo' },
  { to: '/pedidos', key: 'nav.pedidos', fallback: 'Pedidos' },
  { to: '/suporte', key: 'nav.suporte', fallback: 'Suporte' },
  { to: '/marketplace', key: 'nav.marketplace', fallback: 'Marketplace' },
  { to: '/configuracoes', key: 'nav.configuracoes', fallback: 'Configurações' }
];

export default function Layout({ children }: PropsWithChildren) {
  const location = useLocation();
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="w-full border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="https://public-frontend-cos.metadl.com/mgx/img/favicon.png"
              alt="MGX"
              className="w-6 h-6"
            />
            <span className="font-semibold">Dropshipping Autônomo</span>
            <Badge variant="secondary">{t('common.currency.usd', 'USD')}</Badge>
          </div>
          <nav className="flex items-center gap-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'px-3 py-2 rounded-md text-sm hover:bg-muted transition-colors',
                  location.pathname === item.to ? 'bg-muted font-medium' : 'text-muted-foreground'
                )}
              >
                {t(item.key, item.fallback)}
              </Link>
            ))}
            <LanguageSelector />
          </nav>
        </div>
      </header>
      <Separator />
      <main className="mx-auto max-w-7xl w-full px-4 py-6">{children}</main>
      <footer className="mt-auto border-t bg-card">
        <div className="mx-auto max-w-7xl px-4 py-3 text-xs text-muted-foreground">
          Protótipo (frontend) — Sem chamadas reais. Persistência padrão: localStorage. Supabase opcional via botão na plataforma MGX.
        </div>
      </footer>
    </div>
  );
}