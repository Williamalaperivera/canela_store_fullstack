/**
 * Hook personalizado para hacer una petición a la API cuando el componente se monta
 * o cuando cambian sus dependencias. Combina useState y useEffect y cancela la
 * petición anterior con AbortController para evitar resultados desactualizados.
 *
 * Uso: const { datos, cargando, error, recargar } = usePeticion((signal) => obtenerProducto(id, signal), [id]);
 */
import { useCallback, useEffect, useState } from 'react';

export function usePeticion(funcion, dependencias = []) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controlador = new AbortController();
    setCargando(true);
    setError(null);

    funcion(controlador.signal)
      .then((resultado) => setDatos(resultado))
      .catch((err) => {
        if (!controlador.signal.aborted) setError(err);
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false);
      });

    // Limpieza: si cambian las dependencias o se desmonta el componente, se cancela la petición
    return () => controlador.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, intento]);

  const recargar = useCallback(() => setIntento((n) => n + 1), []);

  return { datos, cargando, error, recargar };
}
