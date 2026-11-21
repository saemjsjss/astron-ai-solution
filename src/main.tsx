import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource-variable/geist';
import './index.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
