import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerProducto } from '../api/tiendaApi.js';
import { usePeticion } from '../hooks/usePeticion.js';
import { useCarrito } from '../context/CarritoContext.jsx';
import { useTienda } from '../context/TiendaContext.jsx';
import { Cargando, MensajeError } from '../components/Estado.jsx';
import { formatoCOP, nombreCorto } from '../utils/formato.js';

export default function DetalleProducto() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agregar } = useCarrito();
  const tienda = useTienda();
  const { datos: producto, cargando, error, recargar } = usePeticion((signal) => obtenerProducto(id, signal), [id]);

  // Estado local del formulario
  const [vista, setVista] = useState('frontal');
  const [talla, setTalla] = useState('');
  const [cantidadTexto, setCantidadTexto] = useState('1'); // texto libre mientras se escribe
  const [aviso, setAviso] = useState('');

  if (cargando) return <Cargando texto="Cargando prenda…" />;
  if (error) return <MensajeError error={error} alReintentar={error.estado === 404 ? null : recargar} />;

  const nombre = nombreCorto(producto.titulo);

  const alAgregar = (evento) => {
    evento.preventDefault();
    const cantidad = Math.min(100, Math.max(1, Number.parseInt(cantidadTexto, 10) || 1));
    setCantidadTexto(String(cantidad));
    if (!talla) {
      setAviso('Elige tu talla antes de añadir la prenda.');
      return;
    }
    agregar({
      productoId: producto.id,
      referencia: producto.referencia,
      titulo: producto.titulo,
      imagen: producto.imagenes.frontal,
      talla,
      cantidad
    });
    setAviso(`Añadiste ${cantidad} × ${nombre} (talla ${talla}) al carrito.`);
  };

  return (
    <article className="detalle">
      <nav className="migas" aria-label="Ruta de navegación">
        <Link to="/">Inicio</Link> <span aria-hidden="true">/</span>{' '}
        <Link to={`/catalogo/${producto.categoria}?silueta=${producto.silueta}`}>{producto.nombreSilueta}</Link>{' '}
        <span aria-hidden="true">/</span> Ref. {producto.referencia}
      </nav>

      <div className="detalle__cuerpo">
        <div className="detalle__galeria">
          <img
            src={vista === 'frontal' ? producto.imagenes.frontal : producto.imagenes.ambosLados}
            alt={`${nombre}, vista ${vista === 'frontal' ? 'frontal' : 'de ambos lados'}`}
            width="600"
            height="900"
          />
          <div className="conmutador" role="group" aria-label="Vista de la foto">
            <button type="button" aria-pressed={vista === 'frontal'} onClick={() => setVista('frontal')}>Frontal</button>
            <button type="button" aria-pressed={vista === 'ambos'} onClick={() => setVista('ambos')}>Ambos lados</button>
          </div>
        </div>

        <form className="detalle__ficha" onSubmit={alAgregar}>
          <p className="sobretitulo">Colección {producto.categoria} · {producto.nombreSilueta}</p>
          <h1>{nombre}</h1>
          <p className="detalle__precio">
            {formatoCOP(producto.precio)} <span className="etiqueta">Ref. {producto.referencia}</span>
          </p>
          <p className="detalle__mayor">
            Desde {tienda.minimoMayor} prendas, todas a {formatoCOP(tienda.precioMayor)}.
          </p>
          <p>{producto.descripcion}</p>

          <fieldset className="tallas">
            <legend>Talla</legend>
            {producto.tallas.map((t) => (
              <label key={t} className="talla">
                <input type="radio" name="talla" value={t} checked={talla === t} onChange={() => { setTalla(t); setAviso(''); }} />
                <span>{t}</span>
              </label>
            ))}
          </fieldset>

          <div className="detalle__compra">
            <label className="cantidad">
              Cantidad
              <input
                type="number"
                min="1"
                max="100"
                inputMode="numeric"
                value={cantidadTexto}
                onChange={(e) => setCantidadTexto(e.target.value.replace(/\D/g, '').slice(0, 3))}
              />
            </label>
            <button type="submit" className="boton">Añadir al carrito</button>
          </div>

          <p className="aviso" role="status" aria-live="polite">{aviso}</p>
          {aviso.startsWith('Añadiste') && (
            <button type="button" className="boton boton--borde" onClick={() => navigate('/carrito')}>
              Ir al carrito
            </button>
          )}
        </form>
      </div>
    </article>
  );
}
