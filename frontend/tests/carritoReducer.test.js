/**
 * Pruebas unitarias del reducer del carrito (función pura, sin interfaz).
 */
import { describe, test, expect } from 'vitest';
import { ACCIONES, carritoReducer, estadoInicial, resumirCarrito } from '../src/context/carritoReducer.js';

const tienda = { precioDetal: 70000, precioMayor: 60000, minimoMayor: 6 };
const z08 = { productoId: 'prod-dama-z08', referencia: 'Z08', titulo: 'Jean Baggy Rígido - Ref. Z08', talla: '10', cantidad: 2 };

describe('carritoReducer', () => {
  test('agrega un producto nuevo', () => {
    const estado = carritoReducer(estadoInicial, { type: ACCIONES.AGREGAR, payload: z08 });
    expect(estado.items).toHaveLength(1);
  });

  test('suma cantidades si el producto y la talla ya están en el carrito', () => {
    let estado = carritoReducer(estadoInicial, { type: ACCIONES.AGREGAR, payload: z08 });
    estado = carritoReducer(estado, { type: ACCIONES.AGREGAR, payload: { ...z08, cantidad: 3 } });
    expect(estado.items).toEqual([{ ...z08, cantidad: 5 }]);
  });

  test('trata la misma referencia en otra talla como una línea distinta', () => {
    let estado = carritoReducer(estadoInicial, { type: ACCIONES.AGREGAR, payload: z08 });
    estado = carritoReducer(estado, { type: ACCIONES.AGREGAR, payload: { ...z08, talla: '12' } });
    expect(estado.items).toHaveLength(2);
  });

  test('elimina la línea cuando la cantidad baja a 0', () => {
    const estado = carritoReducer(
      { items: [z08] },
      { type: ACCIONES.CAMBIAR_CANTIDAD, payload: { productoId: z08.productoId, talla: '10', cantidad: 0 } }
    );
    expect(estado.items).toHaveLength(0);
  });

  test('no modifica el estado anterior (inmutabilidad)', () => {
    const anterior = { items: [z08] };
    carritoReducer(anterior, { type: ACCIONES.VACIAR });
    expect(anterior.items).toHaveLength(1);
  });
});

describe('resumirCarrito', () => {
  test('con 5 prendas cobra al detal e indica cuántas faltan', () => {
    const r = resumirCarrito([{ ...z08, cantidad: 5 }], tienda);
    expect(r).toMatchObject({ esMayor: false, total: 350000, faltanParaMayor: 1 });
  });

  test('con 6 prendas aplica el precio por mayor a todas', () => {
    const r = resumirCarrito([{ ...z08, cantidad: 4 }, { ...z08, talla: '12', cantidad: 2 }], tienda);
    expect(r).toMatchObject({ esMayor: true, precioUnitario: 60000, total: 360000, ahorro: 60000 });
  });
});
