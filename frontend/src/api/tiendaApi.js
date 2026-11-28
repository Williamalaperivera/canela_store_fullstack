/**
 * Funciones de acceso a la API REST. Cada una corresponde a un endpoint documentado en Swagger.
 * Reciben un "signal" opcional para cancelar la petición si el componente se desmonta.
 */
import { cliente } from './cliente.js';

export const obtenerTienda = (signal) =>
  cliente.get('/tienda', { signal }).then((r) => r.data);

export const obtenerProductos = (filtros = {}, signal) =>
  cliente.get('/productos', { params: filtros, signal }).then((r) => r.data);

export const obtenerProducto = (id, signal) =>
  cliente.get(`/productos/${encodeURIComponent(id)}`, { signal }).then((r) => r.data);

export const obtenerSiluetas = (categoria, signal) =>
  cliente.get('/siluetas', { params: { categoria }, signal }).then((r) => r.data);

export const crearPedido = (pedido) =>
  cliente.post('/pedidos', pedido).then((r) => r.data);

export const obtenerPedido = (id, signal) =>
  cliente.get(`/pedidos/${encodeURIComponent(id)}`, { signal }).then((r) => r.data);
