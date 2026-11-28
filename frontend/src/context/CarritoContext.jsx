/**
 * Contexto del carrito (Context API + useReducer).
 * Cualquier componente puede leer el carrito o modificarlo con useCarrito(),
 * y el contenido se guarda en localStorage para no perderlo al recargar.
 */
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { ACCIONES, carritoReducer, estadoInicial, resumirCarrito } from './carritoReducer.js';
import { useTienda } from './TiendaContext.jsx';

const CLAVE = 'canela_react_carrito';
const CarritoContext = createContext(null);

function cargarGuardado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(guardado?.items) ? guardado : estadoInicial;
  } catch {
    return estadoInicial;
  }
}

export function CarritoProvider({ children }) {
  const [estado, dispatch] = useReducer(carritoReducer, undefined, cargarGuardado);
  const tienda = useTienda();

  // Persistencia: cada vez que cambia el carrito se guarda en el navegador
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch {
      /* almacenamiento no disponible (modo privado): el carrito sigue funcionando en memoria */
    }
  }, [estado]);

  // useMemo evita recalcular el valor del contexto (y re-renderizar consumidores) sin necesidad
  const valor = useMemo(
    () => ({
      items: estado.items,
      resumen: resumirCarrito(estado.items, tienda),
      agregar: (item) => dispatch({ type: ACCIONES.AGREGAR, payload: item }),
      cambiarCantidad: (productoId, talla, cantidad) =>
        dispatch({ type: ACCIONES.CAMBIAR_CANTIDAD, payload: { productoId, talla, cantidad } }),
      quitar: (productoId, talla) => dispatch({ type: ACCIONES.QUITAR, payload: { productoId, talla } }),
      vaciar: () => dispatch({ type: ACCIONES.VACIAR })
    }),
    [estado, tienda]
  );

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}

export function useCarrito() {
  const contexto = useContext(CarritoContext);
  if (!contexto) throw new Error('useCarrito debe usarse dentro de <CarritoProvider>');
  return contexto;
}
