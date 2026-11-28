import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useCarrito } from '../context/CarritoContext.jsx';
import { useTienda } from '../context/TiendaContext.jsx';

export default function Plantilla() {
  const { resumen } = useCarrito();
  const tienda = useTienda();
  const { pathname } = useLocation();

  // Al cambiar de página, volver al inicio de la vista
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className="encabezado">
        <div className="encabezado__barra contenedor">
          <Link to="/" className="marca" aria-label={`${tienda.nombre}, ir al inicio`}>
            <span className="marca__mas">Más</span> Canela
            <small>Store</small>
          </Link>
          <nav aria-label="Principal">
            <ul className="menu">
              <li><NavLink to="/catalogo/dama">Dama</NavLink></li>
              <li><NavLink to="/catalogo/caballero">Caballero</NavLink></li>
              <li>
                <NavLink to="/carrito" className="menu__carrito" aria-label={`Carrito, ${resumen.totalUnidades} prendas`}>
                  Carrito <span className="burbuja" data-testid="contador-carrito">{resumen.totalUnidades}</span>
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main id="contenido" className="contenedor">
        <Outlet />
      </main>

      <footer className="pie">
        <div className="contenedor">
          <p className="pie__marca">{tienda.nombre}</p>
          <p>{tienda.eslogan}</p>
          <p className="pie__nota">Versión académica en React consumiendo la API REST del catálogo.</p>
        </div>
      </footer>
    </>
  );
}
