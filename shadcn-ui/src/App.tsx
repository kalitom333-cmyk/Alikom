import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Index from './pages/Index';
import NotFound from './pages/NotFound';
import Layout from './components/Layout';
import { DashboardPage, ProspeccaoPage, CatalogoPage, PedidosPage, SuportePage, ConfiguracoesPage } from './pages/AppPages';
import MarketplacePage from './pages/Marketplace';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/prospeccao" element={<ProspeccaoPage />} />
            <Route path="/catalogo" element={<CatalogoPage />} />
            <Route path="/pedidos" element={<PedidosPage />} />
            <Route path="/suporte" element={<SuportePage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/configuracoes" element={<ConfiguracoesPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;