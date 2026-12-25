import React from 'react';
import { createRoot } from 'react-dom/client';
import { StudioHome } from './StudioHome.jsx';
import './tokens-monochrome.css';
import './shopify-skeleton.css';
import './supply-chain-finance.css';
import './yandex-brand-themes.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StudioHome />
  </React.StrictMode>,
);
