/**
 * Especificación OpenAPI 3.0 de la API (la que muestra Swagger UI en /api/docs).
 */
const Error = {
  type: 'object',
  properties: {
    error: { type: 'string', example: 'Producto no encontrado.' },
    detalles: { type: 'array', items: { type: 'string' } }
  }
};

const categoria = {
  name: 'categoria',
  in: 'query',
  schema: { type: 'string', enum: ['dama', 'caballero'] },
  description: 'Colección a consultar'
};

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'API Más Canela Store',
    version: '1.0.0',
    description:
      'API REST del catálogo de jeans de Más Canela Store. Permite consultar productos y siluetas, ' +
      'calcular la tarifa al detal o por mayor y registrar pedidos que se confirman por WhatsApp.',
    contact: { name: 'Más Canela Store', url: 'https://mascanelastore.com.co/' }
  },
  servers: [{ url: '/', description: 'Servidor actual' }],
  tags: [
    { name: 'Catálogo', description: 'Productos, siluetas y datos de la tienda' },
    { name: 'Pedidos', description: 'Cálculo de precios y registro de pedidos' }
  ],
  paths: {
    '/api/tienda': {
      get: {
        tags: ['Catálogo'],
        summary: 'Datos de la tienda y política de precios',
        responses: { 200: { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/Tienda' } } } } }
      }
    },
    '/api/productos': {
      get: {
        tags: ['Catálogo'],
        summary: 'Lista los productos del catálogo',
        parameters: [
          categoria,
          { name: 'silueta', in: 'query', schema: { type: 'string', example: 'baggy' }, description: 'Clave de la silueta' },
          { name: 'q', in: 'query', schema: { type: 'string', example: 'Z08' }, description: 'Texto a buscar en título o referencia' }
        ],
        responses: {
          200: {
            description: 'Lista de productos',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    total: { type: 'integer', example: 24 },
                    productos: { type: 'array', items: { $ref: '#/components/schemas/Producto' } }
                  }
                }
              }
            }
          },
          400: { description: 'Categoría inválida', content: { 'application/json': { schema: Error } } }
        }
      }
    },
    '/api/productos/{id}': {
      get: {
        tags: ['Catálogo'],
        summary: 'Obtiene un producto por su identificador',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'prod-dama-z08' } }],
        responses: {
          200: { description: 'Producto encontrado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Producto' } } } },
          404: { description: 'No existe', content: { 'application/json': { schema: Error } } }
        }
      }
    },
    '/api/siluetas': {
      get: {
        tags: ['Catálogo'],
        summary: 'Lista las siluetas (con su número de referencias)',
        parameters: [categoria],
        responses: {
          200: { description: 'OK', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Silueta' } } } } }
        }
      }
    },
    '/api/precios': {
      get: {
        tags: ['Pedidos'],
        summary: 'Calcula la tarifa para una cantidad de prendas',
        parameters: [{ name: 'unidades', in: 'query', required: true, schema: { type: 'integer', minimum: 0, example: 6 } }],
        responses: {
          200: { description: 'Tarifa calculada', content: { 'application/json': { schema: { $ref: '#/components/schemas/Resumen' } } } },
          400: { description: 'Parámetro inválido', content: { 'application/json': { schema: Error } } }
        }
      }
    },
    '/api/pedidos': {
      post: {
        tags: ['Pedidos'],
        summary: 'Registra un pedido y devuelve el enlace de WhatsApp',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/NuevoPedido' },
              example: {
                ciudad: 'Bogotá',
                items: [
                  { productoId: 'prod-dama-z08', talla: '10', cantidad: 4 },
                  { productoId: 'prod-caballero-g01', talla: '32', cantidad: 2 }
                ]
              }
            }
          }
        },
        responses: {
          201: { description: 'Pedido creado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pedido' } } } },
          400: { description: 'Datos inválidos', content: { 'application/json': { schema: Error } } }
        }
      }
    },
    '/api/pedidos/{id}': {
      get: {
        tags: ['Pedidos'],
        summary: 'Consulta un pedido registrado',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          200: { description: 'Pedido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pedido' } } } },
          404: { description: 'No existe', content: { 'application/json': { schema: Error } } }
        }
      }
    }
  },
  components: {
    schemas: {
      Tienda: {
        type: 'object',
        properties: {
          nombre: { type: 'string', example: 'Más Canela Store' },
          eslogan: { type: 'string' },
          whatsapp: { type: 'string', example: '573117166610' },
          correo: { type: 'string', format: 'email' },
          moneda: { type: 'string', example: 'COP' },
          precioDetal: { type: 'integer', example: 70000 },
          precioMayor: { type: 'integer', example: 60000 },
          minimoMayor: { type: 'integer', example: 6 }
        }
      },
      Producto: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'prod-dama-z08' },
          referencia: { type: 'string', example: 'Z08' },
          titulo: { type: 'string', example: 'Jean Baggy Rígido - Ref. Z08' },
          categoria: { type: 'string', enum: ['dama', 'caballero'] },
          silueta: { type: 'string', example: 'baggy' },
          nombreSilueta: { type: 'string', example: 'Baggy Rígido' },
          precio: { type: 'integer', example: 70000 },
          descripcion: { type: 'string' },
          imagenes: {
            type: 'object',
            properties: { frontal: { type: 'string', format: 'uri' }, ambosLados: { type: 'string', format: 'uri' } }
          },
          tallas: { type: 'array', items: { type: 'string' }, example: ['6', '8', '10', '12', '14', '16'] },
          destacado: { type: 'boolean' }
        }
      },
      Silueta: {
        type: 'object',
        properties: {
          categoria: { type: 'string' },
          clave: { type: 'string', example: 'baggy' },
          nombre: { type: 'string', example: 'Baggy Rígido' },
          etiqueta: { type: 'string' },
          descripcion: { type: 'string' },
          guiaTallas: { type: 'string', format: 'uri', nullable: true },
          totalReferencias: { type: 'integer', example: 6 }
        }
      },
      Resumen: {
        type: 'object',
        properties: {
          totalUnidades: { type: 'integer', example: 6 },
          tarifa: { type: 'string', enum: ['detal', 'mayor'] },
          precioUnitario: { type: 'integer', example: 60000 },
          total: { type: 'integer', example: 360000 },
          ahorro: { type: 'integer', example: 60000 },
          faltanParaMayor: { type: 'integer', example: 0 }
        }
      },
      NuevoPedido: {
        type: 'object',
        required: ['items'],
        properties: {
          ciudad: { type: 'string', example: 'Bogotá' },
          items: {
            type: 'array',
            minItems: 1,
            items: {
              type: 'object',
              required: ['productoId', 'talla', 'cantidad'],
              properties: {
                productoId: { type: 'string' },
                talla: { type: 'string' },
                cantidad: { type: 'integer', minimum: 1, maximum: 100 }
              }
            }
          }
        }
      },
      Pedido: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          codigo: { type: 'string', example: 'MC-0001' },
          fecha: { type: 'string', format: 'date-time' },
          ciudad: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                productoId: { type: 'string' },
                referencia: { type: 'string' },
                titulo: { type: 'string' },
                talla: { type: 'string' },
                cantidad: { type: 'integer' },
                precioUnitario: { type: 'integer' },
                subtotal: { type: 'integer' }
              }
            }
          },
          resumen: { $ref: '#/components/schemas/Resumen' },
          whatsappUrl: { type: 'string', format: 'uri' }
        }
      }
    }
  }
};
