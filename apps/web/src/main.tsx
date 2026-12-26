// WP-2.8 (Ola 2, arreglo de hallazgo amparado por la D-AR-6 ratificada por
// la DH 2026-12-19): tipografías servidas desde el propio sitio (@fontsource,
// con font-display: swap) en lugar de la hoja de estilos externa de
// Google, que frenaba el primer dibujo y le mandaba la IP de quien entra.
// Fraunces variable con eje óptico (opsz 9..144, pesos
// 600/700/800 e itálica 600); Inter, JetBrains Mono y Plus Jakarta Sans en
// 400/500/600/700, solo los subconjuntos latin y latin-ext (WP-2.8b): los
// woff2 no se incrustan en base64 dentro del CSS de la primera carga.
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
// WP-2.8b (Ola 2, corrección 3 de la séptima ronda): solo los subconjuntos
// latin y latin-ext de Inter, JetBrains Mono y Plus Jakarta Sans. Vite estaba
// incrustando en base64 los subconjuntos cirílico y vietnamita dentro del CSS
// que bloquea el primer dibujo (49,7 KB con gzip); con esto queda en ~14 KB.
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-ext-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-ext-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-ext-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-ext-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-ext-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-ext-500.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import '@fontsource/jetbrains-mono/latin-ext-600.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '@fontsource/jetbrains-mono/latin-ext-700.css';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-ext-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-ext-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-ext-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-ext-700.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './styles.css';
import './styles/como-se-ve.css';
import './platform/bootstrap';
import { HASH_BIENVENIDA, tocaBienvenida } from './lib/bienvenida';
import { instalarRenovacion } from './lib/renovarSesion';
import { precargarDestino } from './pantallas';
import { resolverRuta } from './rutas';

instalarRenovacion(); // WP-8.1: antes de cualquier pedido

// WP-2.17: la primera vez en este teléfono, Inicio abre la bienvenida. Reemplaza
// la dirección: «atrás» sale del sitio, no vuelve a una pantalla que no se vio.
if (tocaBienvenida(window.location.hash, () => window.localStorage)) {
  window.history.replaceState(null, '', HASH_BIENVENIDA);
}

// WP-2.2: la pantalla con la que se entra se pide ya, sin esperar el primer dibujo.
precargarDestino(resolverRuta(window.location.hash)?.ruta.destino ?? 'inicio');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// UX-003 (#226): bootstrap offline al final del modulo — el import vive en
// un chunk separado del bloque de imports para no colisionar con el hunk de
// #224 (UX-002, platform/bootstrap) en el 3-way merge de main.tsx. El orden
// de ejecucion se conserva: plataforma primero, offline despues.
import './offline/bootstrapOffline';
