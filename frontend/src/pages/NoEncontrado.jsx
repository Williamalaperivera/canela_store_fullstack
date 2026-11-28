import { Link } from 'react-router-dom';

export default function NoEncontrado() {
  return (
    <section className="vacio">
      <p className="sobretitulo">Error 404</p>
      <h1>Esta página no existe</h1>
      <p>Puede que el enlace esté mal escrito o que la referencia ya no esté disponible.</p>
      <Link to="/" className="boton">Volver al inicio</Link>
    </section>
  );
}
