import { Link } from 'react-router-dom';
import { formatoCOP, nombreCorto } from '../utils/formato.js';

export default function TarjetaProducto({ producto }) {
  return (
    <article className="tarjeta">
      <Link to={`/producto/${producto.id}`} className="tarjeta__enlace">
        <div className="tarjeta__foto">
          <img
            src={producto.imagenes.frontal}
            alt={`${nombreCorto(producto.titulo)} para ${producto.categoria}, Ref. ${producto.referencia}`}
            loading="lazy"
            width="400"
            height="600"
          />
          <span className="tarjeta__ref">Ref. {producto.referencia}</span>
        </div>
        <div className="tarjeta__info">
          <p className="tarjeta__silueta">{producto.nombreSilueta}</p>
          <h3>{nombreCorto(producto.titulo)}</h3>
          <p className="tarjeta__precio">{formatoCOP(producto.precio)}</p>
        </div>
      </Link>
    </article>
  );
}
