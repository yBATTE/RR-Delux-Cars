import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App.jsx';
import { StockProvider } from './stock/StockProvider.jsx';
import './styles/base.css';
import './styles/catalog.css';
import './styles/layout.css';
import './styles/brand.css';
import './styles/lux.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <StockProvider>
      <App />
    </StockProvider>
  </BrowserRouter>,
);
