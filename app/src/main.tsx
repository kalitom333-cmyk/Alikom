import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);


// MGX: Accessibility & Analytics
/*
Importe e use estes componentes no layout/root do app:

import SkipToContent from './components/SkipToContent';
import { Analytics } from './lib/analytics';

Exemplo de uso:
<SkipToContent />
<Analytics />
*/
