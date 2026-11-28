import { Router } from 'express';
import { tienda, listarProductos, buscarProducto, listarSiluetas, CATEGORIAS } from '../services/catalogo.js';

const router = Router();

// URL base pública de la API, para devolver enlaces absolutos a las imágenes
const baseUrl = (req) => process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`;

// GET /api/tienda → datos generales y política de precios
router.get('/tienda', (req, res) => {
  res.json(tienda);
});

// GET /api/productos?categoria=dama&silueta=baggy&q=z08
router.get('/productos', (req, res) => {
  const { categoria, silueta, q } = req.query;
  if (categoria && !CATEGORIAS.includes(categoria)) {
    return res.status(400).json({ error: `Categoría inválida. Use: ${CATEGORIAS.join(', ')}.` });
  }
  const productos = listarProductos({ categoria, silueta, q }, baseUrl(req));
  res.json({ total: productos.length, productos });
});

// GET /api/productos/:id
router.get('/productos/:id', (req, res) => {
  const producto = buscarProducto(req.params.id, baseUrl(req));
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado.' });
  res.json(producto);
});

// GET /api/siluetas?categoria=caballero
router.get('/siluetas', (req, res) => {
  const { categoria } = req.query;
  if (categoria && !CATEGORIAS.includes(categoria)) {
    return res.status(400).json({ error: `Categoría inválida. Use: ${CATEGORIAS.join(', ')}.` });
  }
  res.json(listarSiluetas(categoria, baseUrl(req)));
});

export default router;
