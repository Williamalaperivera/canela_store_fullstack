import { Link } from 'react-router-dom';
import { API_URL } from '../api/cliente.js';
import { useTienda } from '../context/TiendaContext.jsx';
import { formatoCOP } from '../utils/formato.js';

const COLECCIONES = [
  { clave: 'dama', nombre: 'Dama', texto: 'Palazzo, baggy, ochentero y más' },
  { clave: 'caballero', nombre: 'Caballero', texto: 'Skinny, baggy y bermudas' }
];

export default function Inicio() {
  const tienda = useTienda();

  return (
    <section className="inicio" aria-labelledby="inicio-titulo">
      <p className="sobretitulo">Catálogo exclusivo premium</p>
      <h1 id="inicio-titulo">Jeans para cada versión de ti</h1>
      <p className="inicio__texto">
        Elige una colección para ver sus siluetas y referencias. Al detal a {formatoCOP(tienda.precioDetal)}; desde{' '}
        {tienda.minimoMayor} prendas, combinando dama y caballero, todas a {formatoCOP(tienda.precioMayor)}.
      </p>

      <div className="colecciones">
        {COLECCIONES.map((c) => (
          <Link key={c.clave} to={`/catalogo/${c.clave}`} className="coleccion">
            <span className="coleccion__circulo">
              <img src={`${API_URL}/images/categorias/categoria-${c.clave}-320.webp`} alt="" width="160" height="160" />
            </span>
            <span className="coleccion__nombre">{c.nombre}</span>
            <span className="coleccion__texto">{c.texto}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
