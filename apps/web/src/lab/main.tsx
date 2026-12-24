// WP-2.4 (Ola 2, D-AR-8 ratificada por la DH 2026-12-19): el laboratorio
// pasa a ser una entrada aparte de Vite (lab.html). El producto (index.html)
// ya no monta el laboratorio: #lab redirige acá. La alfa no usa el
// laboratorio, y el chunk de entrada del producto queda sin código de src/lab.
// WP-2.8 (Ola 2, arreglo de hallazgo, D-AR-6): tipografías servidas desde el
// propio sitio, igual que la entrada del producto (los mismos 26 imports
// @fontsource con font-display: swap; ver src/main.tsx). WP-2.8b: solo los
// subconjuntos latin y latin-ext, sin incrustar woff2 en el CSS.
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
import { AppLaboratorio } from './AppLaboratorio';
import '../styles.css';
import '../platform/bootstrap';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppLaboratorio />
  </React.StrictMode>,
);

// Paridad con la entrada del producto (main.tsx): bootstrap offline al final
// del módulo, en un chunk separado del bloque de imports.
import '../offline/bootstrapOffline';
