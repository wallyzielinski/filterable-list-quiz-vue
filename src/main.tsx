import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import './styles/main.scss';
import printStylesUrl from './styles/print.scss?url';

// print.scss is the whole stylesheet built with `$print: true`, so it wins over main.scss
// when printing. Vite can't add a `media` attribute to an imported stylesheet, hence the link.
const printStyles = document.createElement('link');
printStyles.rel = 'stylesheet';
printStyles.media = 'print';
printStyles.href = printStylesUrl;
document.head.append(printStyles);

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
