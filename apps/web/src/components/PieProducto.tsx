/** Pie de toda la interfaz, con la entrada a Transparencia (CARCASA-2 CA-R3 #802). */
import { PIE_PRODUCTO } from '../lib/productoTexto';

export function PieProducto() {
  return (
    <footer>
      <p>{PIE_PRODUCTO}</p>
      <p className="pie-transparencia">
        <a href="#lab">Transparencia</a>
      </p>
    </footer>
  );
}
