// WP-2.8 (Ola 2, arreglo de hallazgo amparado por la D-AR-6 ratificada por
// la DH 2026-12-19): tipografías servidas desde el propio sitio (@fontsource,
// con font-display: swap) en lugar de la hoja de estilos de
// fonts.googleapis.com, que frenaba el primer dibujo y le mandaba la IP de
// quien entra a Google. Fraunces variable con eje óptico (opsz 9..144, pesos
// 600/700/800 e itálica 600); Inter, JetBrains Mono y Plus Jakarta Sans en
// 400/500/600/700.
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './styles.css';
import './platform/bootstrap';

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
