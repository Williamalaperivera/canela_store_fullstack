/** Indicadores reutilizables de carga y error para las vistas que consultan la API. */
export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="estado" role="status" aria-live="polite">
      <span className="estado__giro" aria-hidden="true" />
      {texto}
    </div>
  );
}

export function MensajeError({ error, alReintentar }) {
  return (
    <div className="estado estado--error" role="alert">
      <p>{error?.message ?? 'Algo salió mal.'}</p>
      {alReintentar && (
        <button type="button" className="boton boton--borde" onClick={alReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}
