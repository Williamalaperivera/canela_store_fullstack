/**
 * Pruebas de componentes con React Testing Library.
 * La API se simula (mock) para probar la interfaz sin depender del servidor.
 */
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { TiendaProvider } from '../src/context/TiendaContext.jsx';
import { CarritoProvider } from '../src/context/CarritoContext.jsx';
import * as api from '../src/api/tiendaApi.js';

vi.mock('../src/api/tiendaApi.js');

const producto = {
  id: 'prod-dama-z08',
  referencia: 'Z08',
  titulo: 'Jean Baggy Rígido - Ref. Z08',
  categoria: 'dama',
  silueta: 'baggy',
  nombreSilueta: 'Baggy Rígido',
  precio: 70000,
  descripcion: 'Denim rígido de tiro alto.',
  imagenes: { frontal: 'http://api/z08.webp', ambosLados: 'http://api/z08-ambas.webp' },
  tallas: ['6', '8', '10'],
  destacado: true
};

function renderizar(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <TiendaProvider>
        <CarritoProvider>
          <App />
        </CarritoProvider>
      </TiendaProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  api.obtenerTienda.mockResolvedValue({ nombre: 'Más Canela Store', eslogan: 'x', precioDetal: 70000, precioMayor: 60000, minimoMayor: 6 });
  api.obtenerProducto.mockResolvedValue(producto);
  api.obtenerSiluetas.mockResolvedValue([
    { categoria: 'dama', clave: 'baggy', nombre: 'Baggy Rígido', etiqueta: 'TENDENCIA', descripcion: 'd', guiaTallas: null, totalReferencias: 1 }
  ]);
  api.obtenerProductos.mockResolvedValue({ total: 1, productos: [producto] });
});

describe('Catálogo', () => {
  test('muestra las referencias que entrega la API', async () => {
    renderizar('/catalogo/dama');
    expect(await screen.findByRole('heading', { name: 'Jean Baggy Rígido' })).toBeInTheDocument();
    expect(api.obtenerProductos).toHaveBeenCalledWith({ categoria: 'dama', silueta: undefined }, expect.any(AbortSignal));
  });

  test('al elegir una silueta vuelve a consultar la API con ese filtro', async () => {
    const usuario = userEvent.setup();
    renderizar('/catalogo/dama');
    await usuario.click(await screen.findByRole('button', { name: /Baggy Rígido/ }));
    expect(api.obtenerProductos).toHaveBeenLastCalledWith({ categoria: 'dama', silueta: 'baggy' }, expect.any(AbortSignal));
  });

  test('una categoría inexistente muestra la página 404', () => {
    renderizar('/catalogo/ninos');
    expect(screen.getByRole('heading', { name: 'Esta página no existe' })).toBeInTheDocument();
  });

  test('si la API falla, informa el error y permite reintentar', async () => {
    api.obtenerProductos.mockRejectedValueOnce(new Error('No pudimos conectarnos con la tienda.'));
    renderizar('/catalogo/dama');
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectarnos');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Jean Baggy Rígido' })).toBeInTheDocument();
  });
});

describe('Detalle y carrito', () => {
  test('exige elegir talla antes de añadir', async () => {
    const usuario = userEvent.setup();
    renderizar('/producto/prod-dama-z08');
    await usuario.click(await screen.findByRole('button', { name: 'Añadir al carrito' }));
    expect(screen.getByRole('status')).toHaveTextContent('Elige tu talla');
    expect(screen.getByTestId('contador-carrito')).toHaveTextContent('0');
  });

  test('añadir 6 prendas actualiza el contador y activa el precio por mayor', async () => {
    const usuario = userEvent.setup();
    renderizar('/producto/prod-dama-z08');
    await usuario.click(await screen.findByLabelText('10'));
    const cantidad = screen.getByLabelText('Cantidad');
    await usuario.clear(cantidad);
    await usuario.type(cantidad, '6');
    await usuario.click(screen.getByRole('button', { name: 'Añadir al carrito' }));
    expect(screen.getByTestId('contador-carrito')).toHaveTextContent('6');

    await usuario.click(screen.getByRole('button', { name: 'Ir al carrito' }));
    expect(await screen.findByTestId('mensaje-mayor')).toHaveTextContent('Precio por mayor activado');
    expect(within(screen.getByTestId('total')).getByText(/360\.000/)).toBeInTheDocument();
  });
});
