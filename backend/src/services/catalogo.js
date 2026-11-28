/**
 * Servicio de catálogo: lee los datos de la tienda y ofrece funciones de consulta.
 * Los datos salen del catálogo real de Más Canela Store (js/products.js del sitio en producción),
 * convertidos a JSON para que la API los entregue.
 */
import { readFileSync } from 'node:fs';

const datos = JSON.parse(
  readFileSync(new URL('../data/catalogo.json', import.meta.url), 'utf8')
);

export const tienda = datos.tienda;

/** Convierte una ruta relativa ("images/...") en una URL absoluta servida por esta API. */
export function urlImagen(ruta, baseUrl) {
  return ruta ? `${baseUrl}/${ruta}` : null;
}

function conUrls(producto, baseUrl) {
  return {
    ...producto,
    imagenes: {
      frontal: urlImagen(producto.imagenes.frontal, baseUrl),
      ambosLados: urlImagen(producto.imagenes.ambosLados, baseUrl)
    }
  };
}

/** Lista productos, con filtros opcionales por categoría, silueta y texto de búsqueda. */
export function listarProductos({ categoria, silueta, q } = {}, baseUrl = '') {
  const texto = q?.trim().toLowerCase();
  return datos.productos
    .filter((p) => !categoria || p.categoria === categoria)
    .filter((p) => !silueta || p.silueta === silueta)
    .filter((p) => !texto || `${p.titulo} ${p.referencia} ${p.nombreSilueta}`.toLowerCase().includes(texto))
    .map((p) => conUrls(p, baseUrl));
}

export function buscarProducto(id, baseUrl = '') {
  const producto = datos.productos.find((p) => p.id === id);
  return producto ? conUrls(producto, baseUrl) : null;
}

/** Siluetas de una categoría con el número de referencias de cada una. */
export function listarSiluetas(categoria, baseUrl = '') {
  return datos.siluetas
    .filter((s) => !categoria || s.categoria === categoria)
    .map((s) => ({
      ...s,
      guiaTallas: urlImagen(s.guiaTallas, baseUrl),
      totalReferencias: datos.productos.filter(
        (p) => p.categoria === s.categoria && p.silueta === s.clave
      ).length
    }));
}

export const CATEGORIAS = ['dama', 'caballero'];
