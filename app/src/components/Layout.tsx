import { PropsWithChildren } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import LanguageSelector from '@/components/LanguageSelector';
import { getTranslation as t } from '@/lib/i18n';

const NAV_ITEMS = [
  { to: '/dashboard', key: 'pages.dashboard', fallback: 'dashboard' },
  { to: '/prospecting', key: 'pages.prospeccao', fallback: 'prospeccao' },
  { to: '/catalog', key: 'pages.catalogo', fallback: 'catalogo' },
  { to: '/orders', key: 'pages.pedidos', fallback: 'pedidos' },
  { to: '/support', key: 'pages.suporte', fallback: 'suporte' },
  { to: '/marketplace', key: 'pages.marketplace', fallback: 'marketplace' },
  { to: '/settings', key: 'pages.configuracoes', fallback: 'configuracoes' },
];

export default function Layout({ children }: PropsWithChildren) {
  const location = useLocation();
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
            <Badge variant="secondary">USD</Badge>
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
                {t(item.key)}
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
          Protótipo (frontend) — Persistência padrão: localStorage. Supabase opcional via botão na plataforma MGX.
        </div>
      </footer>
    </div>
  );
}