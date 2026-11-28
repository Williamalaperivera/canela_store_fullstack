import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { TiendaProvider } from './context/TiendaContext.jsx';
import { CarritoProvider } from './context/CarritoContext.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <TiendaProvider>
        <CarritoProvider>
          <App />
        </CarritoProvider>
      </TiendaProvider>
    </BrowserRouter>
  </StrictMode>
);
