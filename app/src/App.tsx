import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Index from './pages/Index';
import NotFound from './pages/NotFound';
import Layout from './components/Layout';
import { AppRoutes } from './pages/AppPages';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Index />} />
            {/* Redirect to dashboard for quick access */}
            <Route path="/home" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <AppRoutes />
          <Routes>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

// MGX: Accessibility & Analytics
/*
Importe e use estes componentes no layout/root do app:

import SkipToContent from './components/SkipToContent';
import { Analytics } from './lib/analytics';

Exemplo de uso:
<SkipToContent />
<Analytics />
*/
