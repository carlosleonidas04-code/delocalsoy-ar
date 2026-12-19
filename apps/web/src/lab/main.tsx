// WP-2.4 (Ola 2, D-AR-8 ratificada por la DH 2026-12-19): el laboratorio
// pasa a ser una entrada aparte de Vite (lab.html). El producto (index.html)
// ya no monta el laboratorio: #lab redirige acá. La alfa no usa el
// laboratorio, y el chunk de entrada del producto queda sin código de src/lab.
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
