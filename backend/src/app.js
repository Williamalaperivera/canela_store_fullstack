/**
 * Configuración de la aplicación Express (separada de server.js para poder probarla con supertest).
 */
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { fileURLToPath } from 'node:url';
import catalogoRoutes from './routes/catalogo.js';
import pedidosRoutes from './routes/pedidos.js';
import { openapi } from './docs/openapi.js';

export function crearApp() {
  const app = express();

  // Orígenes permitidos para el front-end (React). Ej.: CORS_ORIGIN=https://canela-react.vercel.app
  const origenes = (process.env.CORS_ORIGIN || '*').split(',').map((o) => o.trim());
  app.use(cors({ origin: origenes.includes('*') ? '*' : origenes }));
  app.use(express.json({ limit: '50kb' }));

  // Imágenes del catálogo (WebP) con caché de un día
  app.use('/images', express.static(fileURLToPath(new URL('../public/images', import.meta.url)), { maxAge: '1d' }));

  // Documentación interactiva con Swagger UI y especificación en JSON
  app.get('/api/openapi.json', (req, res) => res.json(openapi));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'API Más Canela Store' }));

  // Rutas de la API REST
  app.get('/api/salud', (req, res) => res.json({ estado: 'ok' }));
  app.use('/api', catalogoRoutes);
  app.use('/api', pedidosRoutes);

  app.get('/', (req, res) => res.redirect('/api/docs'));

  // 404 para rutas de la API que no existen
  app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));

  // Manejo centralizado de errores
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  });

  return app;
}
