# Más Canela Store · Full stack (React + API REST)

Versión académica de la tienda **Más Canela Store** construida para la Actividad 4 de *Aplicaciones Web II*.
Separa la aplicación en dos partes que se comunican por HTTP:

| Parte | Tecnología | Carpeta |
|---|---|---|
| **Back-end** – API REST documentada con Swagger (OpenAPI 3) | Node.js, Express, swagger-ui-express | `backend/` |
| **Front-end** – interfaz de usuario | React, React Router, Axios, Context API, Vite | `frontend/` |
| **Documento** – marco conceptual en Normas APA 7 | Word | `docs/` |

El catálogo (42 referencias, 8 siluetas, precios al detal y por mayor) es el de la tienda real
publicada en <https://mascanelastore.com.co/>, que sigue siendo un sitio independiente en HTML, CSS y JavaScript.

---

## Requisitos

- Node.js 20 o superior (incluye npm).

## Ejecutar en local

Abre **dos terminales**.

**1. API (puerto 3000)**

```bash
cd backend
npm install
npm start
```

- Documentación interactiva Swagger: <http://localhost:3000/api/docs>
- Especificación OpenAPI en JSON: <http://localhost:3000/api/openapi.json>

**2. Front-end (puerto 5173)**

```bash
cd frontend
npm install
cp .env.example .env      # en Windows: copy .env.example .env
npm run dev
```

Abre <http://localhost:5173>.

## Pruebas

```bash
cd backend && npm test     # node:test + supertest (11 pruebas de la API)
cd frontend && npm test    # Vitest + React Testing Library (13 pruebas de la interfaz)
```

---

## Endpoints de la API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/tienda` | Datos de la tienda y política de precios |
| GET | `/api/productos?categoria=&silueta=&q=` | Lista de productos con filtros |
| GET | `/api/productos/{id}` | Detalle de un producto |
| GET | `/api/siluetas?categoria=` | Siluetas con número de referencias |
| GET | `/api/precios?unidades=` | Tarifa para una cantidad de prendas |
| POST | `/api/pedidos` | Registra un pedido y devuelve el enlace de WhatsApp |
| GET | `/api/pedidos/{id}` | Consulta un pedido registrado |

Regla de negocio: **$70.000 COP** por prenda al detal; desde **6 prendas** (mezclando dama y caballero) todas
pasan a **$60.000 COP**. El cálculo definitivo lo hace la API, no el navegador.

## Rutas del front-end

| Ruta | Página |
|---|---|
| `/` | Inicio con las colecciones Dama y Caballero |
| `/catalogo/:categoria?silueta=` | Catálogo filtrable por silueta |
| `/producto/:id` | Detalle con vistas, tallas y cantidad |
| `/carrito` | Carrito con barra de precio por mayor y confirmación |
| `/pedido/:id` | Confirmación del pedido |
| `*` | Página 404 |

## Estructura

```text
canela_store_fullstack/
├── backend/
│   ├── public/images/        # Fotos WebP del catálogo
│   ├── src/
│   │   ├── app.js            # Configuración de Express, CORS, Swagger y rutas
│   │   ├── server.js         # Arranque del servidor
│   │   ├── data/catalogo.json
│   │   ├── docs/openapi.js   # Especificación OpenAPI 3
│   │   ├── routes/           # catalogo.js, pedidos.js
│   │   └── services/         # Lógica de catálogo y de pedidos
│   └── tests/api.test.js
├── frontend/
│   ├── src/
│   │   ├── api/              # Cliente Axios y funciones por endpoint
│   │   ├── components/       # Plantilla, TarjetaProducto, Estado
│   │   ├── context/          # TiendaContext, CarritoContext, carritoReducer
│   │   ├── hooks/usePeticion.js
│   │   ├── pages/            # Inicio, Catalogo, DetalleProducto, Carrito, PedidoConfirmado, NoEncontrado
│   │   ├── App.jsx           # Rutas
│   │   └── main.jsx
│   ├── tests/
│   └── vercel.json
├── docs/                     # Documento Word y capturas
└── render.yaml               # Despliegue de la API en Render
```

## Despliegue

1. **API en Render:** New → Blueprint → selecciona este repositorio (usa `render.yaml`).
   Al terminar, copia la URL pública (por ejemplo `https://canela-store-api.onrender.com`).
2. **Front-end en Vercel:** New Project → este repositorio → *Root Directory* `frontend`.
   Agrega la variable de entorno `VITE_API_URL` con la URL de la API y despliega.
   `vercel.json` redirige todas las rutas a `index.html` para que React Router funcione al recargar.
3. En Render, define `CORS_ORIGIN` con la URL de Vercel para que solo ese origen pueda consumir la API.
