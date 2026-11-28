import { Router } from 'express';
import { crearPedido, obtenerPedido, calcularPrecios, ErrorValidacion } from '../services/pedidos.js';

const router = Router();

// GET /api/precios?unidades=6 → tarifa que aplicaría a esa cantidad de prendas
router.get('/precios', (req, res) => {
  const unidades = Number(req.query.unidades);
  if (!Number.isInteger(unidades) || unidades < 0) {
    return res.status(400).json({ error: 'El parámetro "unidades" debe ser un entero mayor o igual a 0.' });
  }
  res.json(calcularPrecios(unidades));
});

// POST /api/pedidos → valida el carrito, calcula precios y devuelve el enlace de WhatsApp
router.post('/pedidos', (req, res) => {
  try {
    const pedido = crearPedido(req.body);
    res.status(201).location(`/api/pedidos/${pedido.id}`).json(pedido);
  } catch (error) {
    if (error instanceof ErrorValidacion) {
      return res.status(400).json({ error: error.message, detalles: error.detalles });
    }
    throw error;
  }
});

// GET /api/pedidos/:id
router.get('/pedidos/:id', (req, res) => {
  const pedido = obtenerPedido(req.params.id);
  if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado.' });
  res.json(pedido);
});

export default router;
