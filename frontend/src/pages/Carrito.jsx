import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCarrito } from '../context/CarritoContext.jsx';
import { useTienda } from '../context/TiendaContext.jsx';
import { crearPedido } from '../api/tiendaApi.js';
import { formatoCOP, nombreCorto } from '../utils/formato.js';

export default function Carrito() {
  const { items, resumen, cambiarCantidad, quitar, vaciar } = useCarrito();
  const tienda = useTienda();
  const navigate = useNavigate();
  const [ciudad, setCiudad] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <section className="vacio">
        <h1>Tu carrito está vacío</h1>
        <p>Explora las colecciones y añade tus jeans favoritos.</p>
        <Link to="/catalogo/dama" className="boton">Ver colección Dama</Link>{' '}
        <Link to="/catalogo/caballero" className="boton boton--borde">Ver colección Caballero</Link>
      </section>
    );
  }

  const progreso = Math.min(100, (resumen.totalUnidades / tienda.minimoMayor) * 100);

  // Envía el carrito a la API (POST /api/pedidos), que valida y calcula el total definitivo
  const confirmar = async () => {
    setEnviando(true);
    setError('');
    const ventana = window.open('', '_blank'); // se abre ya, dentro del clic, para que el navegador no la bloquee
    try {
      const pedido = await crearPedido({
        ciudad,
        items: items.map(({ productoId, talla, cantidad }) => ({ productoId, talla, cantidad }))
      });
      if (ventana) ventana.location.href = pedido.whatsappUrl;
      else window.location.href = pedido.whatsappUrl;
      vaciar();
      navigate(`/pedido/${pedido.id}`, { state: { pedido } });
    } catch (err) {
      ventana?.close();
      setError(err.detalles?.join(' ') || err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="carrito" aria-labelledby="carrito-titulo">
      <h1 id="carrito-titulo">Tu carrito</h1>

      <div className="carrito__cuerpo">
        <ul className="lineas">
          {items.map((it) => (
            <li key={`${it.productoId}-${it.talla}`} className="linea">
              <Link to={`/producto/${it.productoId}`} className="linea__foto">
                <img src={it.imagen} alt="" width="80" height="120" />
              </Link>
              <div className="linea__info">
                <p className="linea__nombre">{nombreCorto(it.titulo)}</p>
                <p className="linea__meta">Ref. {it.referencia} · Talla {it.talla}</p>
                <div className="paso" role="group" aria-label={`Cantidad de ${it.referencia} talla ${it.talla}`}>
                  <button type="button" aria-label="Quitar una" onClick={() => cambiarCantidad(it.productoId, it.talla, it.cantidad - 1)}>−</button>
                  <span>{it.cantidad}</span>
                  <button type="button" aria-label="Añadir una" onClick={() => cambiarCantidad(it.productoId, it.talla, it.cantidad + 1)}>+</button>
                </div>
              </div>
              <div className="linea__fin">
                <p>{formatoCOP(resumen.precioUnitario * it.cantidad)}</p>
                <button type="button" className="enlace" onClick={() => quitar(it.productoId, it.talla)}>Eliminar</button>
              </div>
            </li>
          ))}
        </ul>

        <aside className="resumen" aria-label="Resumen del pedido">
          <div className="meta-mayor">
            <p data-testid="mensaje-mayor">
              {resumen.esMayor
                ? `¡Precio por mayor activado! Ahorras ${formatoCOP(resumen.ahorro)}.`
                : `Te faltan ${resumen.faltanParaMayor} prendas para el precio por mayor.`}
            </p>
            <div className="barra" role="progressbar" aria-valuemin="0" aria-valuemax={tienda.minimoMayor} aria-valuenow={Math.min(resumen.totalUnidades, tienda.minimoMayor)}>
              <span style={{ width: `${progreso}%` }} />
            </div>
          </div>

          <dl>
            <div><dt>Prendas</dt><dd>{resumen.totalUnidades}</dd></div>
            <div><dt>Precio por prenda</dt><dd>{formatoCOP(resumen.precioUnitario)}</dd></div>
            <div className="resumen__total"><dt>Total</dt><dd data-testid="total">{formatoCOP(resumen.total)}</dd></div>
          </dl>
          <p className="resumen__nota">El envío se cotiza por WhatsApp según tu ciudad.</p>

          <label className="campo">
            Ciudad de entrega
            <input type="text" value={ciudad} onChange={(e) => setCiudad(e.target.value)} placeholder="Ej.: Bogotá" maxLength={80} />
          </label>

          {error && <p className="estado--error" role="alert">{error}</p>}
          <button type="button" className="boton boton--ancho" onClick={confirmar} disabled={enviando}>
            {enviando ? 'Registrando pedido…' : 'Confirmar pedido por WhatsApp'}
          </button>
        </aside>
      </div>
    </section>
  );
}
