/**
 * Pruebas de integración de la API REST con node:test + supertest.
 * Ejecutar: npm test
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { crearApp } from '../src/app.js';
import { calcularPrecios } from '../src/services/pedidos.js';

const app = crearApp();

describe('Reglas de precios', () => {
  test('menos de 6 prendas se cobran al detal', () => {
    const r = calcularPrecios(5);
    assert.equal(r.tarifa, 'detal');
    assert.equal(r.total, 350000);
    assert.equal(r.faltanParaMayor, 1);
  });

  test('desde 6 prendas aplica el precio por mayor y se informa el ahorro', () => {
    const r = calcularPrecios(6);
    assert.equal(r.tarifa, 'mayor');
    assert.equal(r.precioUnitario, 60000);
    assert.equal(r.total, 360000);
    assert.equal(r.ahorro, 60000);
  });
});

describe('GET /api/productos', () => {
  test('devuelve los 42 productos del catálogo', async () => {
    const res = await request(app).get('/api/productos').expect(200);
    assert.equal(res.body.total, 42);
    assert.match(res.body.productos[0].imagenes.frontal, /^http:\/\/.+\/images\/.+\.webp$/);
  });

  test('filtra por categoría y silueta', async () => {
    const res = await request(app).get('/api/productos?categoria=caballero&silueta=bermuda').expect(200);
    assert.ok(res.body.total > 0);
    assert.ok(res.body.productos.every((p) => p.categoria === 'caballero' && p.silueta === 'bermuda'));
  });

  test('rechaza una categoría inválida con 400', async () => {
    await request(app).get('/api/productos?categoria=ninos').expect(400);
  });

  test('responde 404 si el producto no existe', async () => {
    await request(app).get('/api/productos/no-existe').expect(404);
  });
});

describe('GET /api/siluetas', () => {
  test('incluye el número de referencias por silueta', async () => {
    const res = await request(app).get('/api/siluetas?categoria=dama').expect(200);
    assert.equal(res.body.length, 5);
    const total = res.body.reduce((s, x) => s + x.totalReferencias, 0);
    assert.equal(total, 24);
  });
});

describe('POST /api/pedidos', () => {
  test('crea el pedido, aplica precio por mayor y genera el enlace de WhatsApp', async () => {
    const res = await request(app)
      .post('/api/pedidos')
      .send({
        ciudad: 'Medellín',
        items: [
          { productoId: 'prod-dama-z08', talla: '10', cantidad: 4 },
          { productoId: 'prod-caballero-g01', talla: '32', cantidad: 2 }
        ]
      })
      .expect(201);
    assert.equal(res.body.resumen.tarifa, 'mayor');
    assert.equal(res.body.resumen.total, 360000);
    assert.match(res.body.whatsappUrl, /^https:\/\/wa\.me\/573117166610\?text=/);
    assert.match(res.headers.location, /^\/api\/pedidos\//);

    const consulta = await request(app).get(res.headers.location).expect(200);
    assert.equal(consulta.body.codigo, res.body.codigo);
  });

  test('rechaza tallas inexistentes y cantidades inválidas', async () => {
    const res = await request(app)
      .post('/api/pedidos')
      .send({ items: [{ productoId: 'prod-dama-z08', talla: '50', cantidad: 0 }] })
      .expect(400);
    assert.equal(res.body.detalles.length, 2);
  });

  test('rechaza un pedido vacío', async () => {
    await request(app).post('/api/pedidos').send({ items: [] }).expect(400);
  });
});

describe('Documentación', () => {
  test('publica la especificación OpenAPI', async () => {
    const res = await request(app).get('/api/openapi.json').expect(200);
    assert.equal(res.body.openapi, '3.0.3');
    assert.ok(res.body.paths['/api/pedidos'].post);
  });
});
