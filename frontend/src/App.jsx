/**
 * Mapa de rutas de la aplicación (React Router).
 * Todas las páginas comparten el diseño de <Plantilla> (encabezado + pie) mediante <Outlet>.
 */
import { Routes, Route } from 'react-router-dom';
import Plantilla from './components/Plantilla.jsx';
import Inicio from './pages/Inicio.jsx';
import Catalogo from './pages/Catalogo.jsx';
import DetalleProducto from './pages/DetalleProducto.jsx';
import Carrito from './pages/Carrito.jsx';
import PedidoConfirmado from './pages/PedidoConfirmado.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Plantilla />}>
        <Route index element={<Inicio />} />
        <Route path="catalogo/:categoria" element={<Catalogo />} />
        <Route path="producto/:id" element={<DetalleProducto />} />
        <Route path="carrito" element={<Carrito />} />
        <Route path="pedido/:id" element={<PedidoConfirmado />} />
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
