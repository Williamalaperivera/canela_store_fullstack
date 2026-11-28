/**
 * Reglas de negocio de los pedidos.
 * - Precio al detal: $70.000 COP por unidad.
 * - Precio por mayor: $60.000 COP por unidad desde 6 unidades (mezclando dama y caballero).
 * El cálculo se hace en el servidor para que el cliente no pueda alterar los precios.
 */
import { randomUUID } from 'node:crypto';
import { tienda, buscarProducto } from './catalogo.js';

const pedidos = new Map(); // almacenamiento en memoria (suficiente para la demostración)

export class ErrorValidacion extends Error {
  constructor(mensaje, detalles = []) {
    super(mensaje);
    this.detalles = detalles;
  }
}

/** Calcula la tarifa que aplica según el total de unidades. */
export function calcularPrecios(totalUnidades) {
  const esMayor = totalUnidades >= tienda.minimoMayor;
  const precioUnitario = esMayor ? tienda.precioMayor : tienda.precioDetal;
  return {
    totalUnidades,
    tarifa: esMayor ? 'mayor' : 'detal',
    precioUnitario,
    total: precioUnitario * totalUnidades,
    ahorro: esMayor ? (tienda.precioDetal - tienda.precioMayor) * totalUnidades : 0,
    faltanParaMayor: esMayor ? 0 : tienda.minimoMayor - totalUnidades
  };
}

const formatoCOP = (valor) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

/** Arma el mensaje y el enlace de WhatsApp con el detalle del pedido. */
export function enlaceWhatsApp(pedido) {
  const { resumen } = pedido;
  const lineas = pedido.items.map(
    (it, i) =>
      `${i + 1}. *${it.titulo}*\n   • Talla: ${it.talla}\n   • Cantidad: ${it.cantidad}\n   • Subtotal: ${formatoCOP(it.subtotal)}`
  );
  const mensaje = [
    `Hola, ${tienda.nombre}. Quiero confirmar este pedido (código ${pedido.codigo}):`,
    '',
    ...lineas,
    '',
    `*Total prendas:* ${resumen.totalUnidades}`,
    `*Tarifa aplicada:* ${resumen.tarifa === 'mayor' ? 'Precio por mayor' : 'Precio al detal'} (${formatoCOP(resumen.precioUnitario)} c/u)`,
    resumen.ahorro ? `*Ahorro:* ${formatoCOP(resumen.ahorro)}` : null,
    `*Total:* ${formatoCOP(resumen.total)}`,
    pedido.ciudad ? `*Ciudad de entrega:* ${pedido.ciudad}` : null
  ].filter((l) => l !== null);
  return `https://wa.me/${tienda.whatsapp}?text=${encodeURIComponent(mensaje.join('\n'))}`;
}

/** Valida los ítems recibidos, calcula precios y registra el pedido. */
export function crearPedido({ items, ciudad } = {}) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ErrorValidacion('El pedido debe incluir al menos un producto.');
  }

  const errores = [];
  const normalizados = items.map((item, i) => {
    const producto = buscarProducto(item?.productoId);
    const cantidad = Number(item?.cantidad);
    if (!producto) errores.push(`items[${i}]: el producto "${item?.productoId}" no existe.`);
    else if (!producto.tallas.includes(String(item.talla)))
      errores.push(`items[${i}]: la talla "${item.talla}" no está disponible para ${producto.referencia}.`);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 100)
      errores.push(`items[${i}]: la cantidad debe ser un número entero entre 1 y 100.`);
    return { producto, talla: String(item?.talla), cantidad };
  });
  if (errores.length) throw new ErrorValidacion('Hay datos inválidos en el pedido.', errores);

  const totalUnidades = normalizados.reduce((suma, it) => suma + it.cantidad, 0);
  const resumen = calcularPrecios(totalUnidades);

  const pedido = {
    id: randomUUID(),
    codigo: `MC-${String(pedidos.size + 1).padStart(4, '0')}`,
    fecha: new Date().toISOString(),
    ciudad: typeof ciudad === 'string' ? ciudad.trim().slice(0, 80) : '',
    items: normalizados.map(({ producto, talla, cantidad }) => ({
      productoId: producto.id,
      referencia: producto.referencia,
      titulo: producto.titulo,
      talla,
      cantidad,
      precioUnitario: resumen.precioUnitario,
      subtotal: resumen.precioUnitario * cantidad
    })),
    resumen
  };
  pedido.whatsappUrl = enlaceWhatsApp(pedido);
  pedidos.set(pedido.id, pedido);
  return pedido;
}

export const obtenerPedido = (id) => pedidos.get(id) ?? null;
