/** Formatea un valor en pesos colombianos: 70000 → "$ 70.000" */
export const formatoCOP = (valor) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

/** Quita el sufijo " - Ref. Z08" del título para mostrar solo el nombre de la prenda. */
export const nombreCorto = (titulo) => titulo.replace(/\s*-\s*Ref\..*$/i, '');
