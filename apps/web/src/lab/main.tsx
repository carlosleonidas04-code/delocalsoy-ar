// WP-2.4 (Ola 2, D-AR-8 ratificada por la DH 2026-12-19): el laboratorio
// pasa a ser una entrada aparte de Vite (lab.html). El producto (index.html)
// ya no monta el laboratorio: #lab redirige acá. La alfa no usa el
// laboratorio, y el chunk de entrada del producto queda sin código de src/lab.
// WP-2.8 (Ola 2, arreglo de hallazgo, D-AR-6): tipografías servidas desde el
// propio sitio, igual que la entrada del producto (los mismos 14 imports
// @fontsource con font-display: swap; ver src/main.tsx).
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
import { App } from '../App';
import '../styles.css';
import '../platform/bootstrap';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App modoLab />
  </React.StrictMode>,
);

// Paridad con la entrada del producto (main.tsx): bootstrap offline al final
// del módulo, en un chunk separado del bloque de imports.
import '../offline/bootstrapOffline';
