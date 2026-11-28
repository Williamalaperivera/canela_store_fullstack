import { Link, useLocation, useParams } from 'react-router-dom';
import { obtenerPedido } from '../api/tiendaApi.js';
import { usePeticion } from '../hooks/usePeticion.js';
import { Cargando, MensajeError } from '../components/Estado.jsx';
import { formatoCOP } from '../utils/formato.js';

export default function PedidoConfirmado() {
  const { id } = useParams();
  const { state } = useLocation();
  // Si llegamos desde el carrito, el pedido viene en el estado de la navegación; si no, se consulta a la API
  const consulta = usePeticion(
    (signal) => (state?.pedido ? Promise.resolve(state.pedido) : obtenerPedido(id, signal)),
    [id]
  );

  if (consulta.cargando) return <Cargando texto="Consultando pedido…" />;
  if (consulta.error) return <MensajeError error={consulta.error} />;
  const pedido = consulta.datos;

  return (
    <section className="confirmado">
      <p className="sobretitulo">Pedido {pedido.codigo}</p>
      <h1>¡Gracias por tu pedido!</h1>
      <p>
        Registramos {pedido.resumen.totalUnidades} prendas por {formatoCOP(pedido.resumen.total)}
        {pedido.resumen.tarifa === 'mayor' ? ' con precio por mayor' : ''}. Termina la compra en el chat de WhatsApp que se abrió.
      </p>
      <div className="confirmado__acciones">
        <a href={pedido.whatsappUrl} target="_blank" rel="noreferrer" className="boton">Abrir WhatsApp de nuevo</a>
        <Link to="/" className="boton boton--borde">Seguir comprando</Link>
      </div>
    </section>
  );
}
