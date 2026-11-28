/**
 * Reducer del carrito (se usa con useReducer). Es una función pura:
 * recibe el estado actual y una acción, y devuelve el nuevo estado sin modificar el anterior.
 */
export const ACCIONES = {
  AGREGAR: 'AGREGAR',
  CAMBIAR_CANTIDAD: 'CAMBIAR_CANTIDAD',
  QUITAR: 'QUITAR',
  VACIAR: 'VACIAR'
};

export const estadoInicial = { items: [] };

const mismaLinea = (a, b) => a.productoId === b.productoId && a.talla === b.talla;

export function carritoReducer(estado, accion) {
  switch (accion.type) {
    case ACCIONES.AGREGAR: {
      const nuevo = accion.payload; // { productoId, referencia, titulo, imagen, talla, cantidad }
      const existe = estado.items.some((it) => mismaLinea(it, nuevo));
      return {
        ...estado,
        items: existe
          ? estado.items.map((it) => (mismaLinea(it, nuevo) ? { ...it, cantidad: it.cantidad + nuevo.cantidad } : it))
          : [...estado.items, nuevo]
      };
    }
    case ACCIONES.CAMBIAR_CANTIDAD: {
      const { productoId, talla, cantidad } = accion.payload;
      if (cantidad < 1) {
        return { ...estado, items: estado.items.filter((it) => !mismaLinea(it, { productoId, talla })) };
      }
      return {
        ...estado,
        items: estado.items.map((it) => (mismaLinea(it, { productoId, talla }) ? { ...it, cantidad } : it))
      };
    }
    case ACCIONES.QUITAR:
      return { ...estado, items: estado.items.filter((it) => !mismaLinea(it, accion.payload)) };
    case ACCIONES.VACIAR:
      return estadoInicial;
    default:
      throw new Error(`Acción desconocida: ${accion.type}`);
  }
}

/**
 * Resumen de precios del carrito según la política de la tienda.
 * Es una vista previa: el valor definitivo lo calcula la API al registrar el pedido.
 */
export function resumirCarrito(items, tienda) {
  const totalUnidades = items.reduce((suma, it) => suma + it.cantidad, 0);
  const esMayor = totalUnidades >= tienda.minimoMayor;
  const precioUnitario = esMayor ? tienda.precioMayor : tienda.precioDetal;
  return {
    totalUnidades,
    esMayor,
    precioUnitario,
    total: precioUnitario * totalUnidades,
    ahorro: esMayor ? (tienda.precioDetal - tienda.precioMayor) * totalUnidades : 0,
    faltanParaMayor: Math.max(tienda.minimoMayor - totalUnidades, 0)
  };
}
