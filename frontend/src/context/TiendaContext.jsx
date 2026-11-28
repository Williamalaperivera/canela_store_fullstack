/**
 * Contexto de la tienda: carga una sola vez los datos generales (nombre, WhatsApp, precios)
 * desde la API y los comparte con cualquier componente sin pasarlos por props.
 */
import { createContext, useContext, useEffect, useState } from 'react';
import { obtenerTienda } from '../api/tiendaApi.js';

// Valores por defecto mientras responde la API (iguales a la política vigente)
export const TIENDA_POR_DEFECTO = {
  nombre: 'Más Canela Store',
  eslogan: 'Moda para cada versión de ti',
  precioDetal: 70000,
  precioMayor: 60000,
  minimoMayor: 6
};

const TiendaContext = createContext(TIENDA_POR_DEFECTO);

export function TiendaProvider({ children }) {
  const [tienda, setTienda] = useState(TIENDA_POR_DEFECTO);

  useEffect(() => {
    const controlador = new AbortController();
    obtenerTienda(controlador.signal)
      .then(setTienda)
      .catch(() => {}); // si falla, se conservan los valores por defecto
    return () => controlador.abort();
  }, []);

  return <TiendaContext.Provider value={tienda}>{children}</TiendaContext.Provider>;
}

export const useTienda = () => useContext(TiendaContext);
