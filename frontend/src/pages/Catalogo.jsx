/**
 * Catálogo de una colección. Lee la categoría de la URL (/catalogo/dama) y la silueta
 * del parámetro de búsqueda (?silueta=baggy), de modo que cada filtro tiene su propio enlace.
 */
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { obtenerProductos, obtenerSiluetas } from '../api/tiendaApi.js';
import { usePeticion } from '../hooks/usePeticion.js';
import TarjetaProducto from '../components/TarjetaProducto.jsx';
import { Cargando, MensajeError } from '../components/Estado.jsx';
import NoEncontrado from './NoEncontrado.jsx';

const NOMBRES = { dama: 'Dama', caballero: 'Caballero' };

export default function Catalogo() {
  const { categoria } = useParams();
  const [parametros, setParametros] = useSearchParams();
  const silueta = parametros.get('silueta') ?? '';

  const siluetas = usePeticion((signal) => obtenerSiluetas(categoria, signal), [categoria]);
  const productos = usePeticion(
    (signal) => obtenerProductos({ categoria, silueta: silueta || undefined }, signal),
    [categoria, silueta]
  );

  if (!NOMBRES[categoria]) return <NoEncontrado />;

  const elegir = (clave) => setParametros(clave ? { silueta: clave } : {});
  const actual = siluetas.datos?.find((s) => s.clave === silueta);
  const total = siluetas.datos?.reduce((suma, s) => suma + s.totalReferencias, 0);

  return (
    <section aria-labelledby="catalogo-titulo">
      <nav className="migas" aria-label="Ruta de navegación">
        <Link to="/">Inicio</Link> <span aria-hidden="true">/</span> {NOMBRES[categoria]}
      </nav>
      <h1 id="catalogo-titulo">Colección {NOMBRES[categoria]}</h1>

      {siluetas.datos && (
        <div className="pildoras" role="group" aria-label="Filtrar por silueta">
          <button type="button" className="pildora" aria-pressed={!silueta} onClick={() => elegir('')}>
            Todas <span>{total}</span>
          </button>
          {siluetas.datos.map((s) => (
            <button
              key={s.clave}
              type="button"
              className="pildora"
              aria-pressed={silueta === s.clave}
              onClick={() => elegir(s.clave)}
            >
              {s.nombre} <span>{s.totalReferencias}</span>
            </button>
          ))}
        </div>
      )}

      {actual && (
        <div className="banner-silueta">
          <p className="sobretitulo">{actual.etiqueta}</p>
          <h2>{actual.nombre}</h2>
          <p>{actual.descripcion}</p>
          {actual.guiaTallas && (
            <a href={actual.guiaTallas} target="_blank" rel="noreferrer" className="enlace">
              Ver guía de tallas
            </a>
          )}
        </div>
      )}

      {productos.cargando && <Cargando texto="Cargando referencias…" />}
      {productos.error && <MensajeError error={productos.error} alReintentar={productos.recargar} />}
      {productos.datos && !productos.cargando && (
        <>
          <p className="conteo" aria-live="polite">{productos.datos.total} referencias</p>
          <div className="rejilla">
            {productos.datos.productos.map((p) => (
              <TarjetaProducto key={p.id} producto={p} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
