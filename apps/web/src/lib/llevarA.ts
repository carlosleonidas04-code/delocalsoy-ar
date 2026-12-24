/** Lleva a una sección de la pantalla: la muestra y pone el foco en su título. */
export function llevarA(id: string): void {
  const seccion = document.getElementById(id);
  if (seccion === null) return;
  if (seccion instanceof HTMLDetailsElement) seccion.open = true;
  const titulo = seccion.querySelector<HTMLElement>('h2') ?? seccion;
  titulo.tabIndex = -1;
  titulo.focus({ preventScroll: true });
  // La barra de arriba queda fija: sin este margen tapa el título.
  seccion.style.scrollMarginTop = '6rem';
  const conMovimiento = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  seccion.scrollIntoView({ behavior: conMovimiento ? 'smooth' : 'instant', block: 'start' });
}
