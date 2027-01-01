/** «Qué guardamos y para qué», antes de aceptar. Dice solo lo que hoy es cierto. */
import './ingreso.css';

export const QueGuardamos = ({ visitante = false }: { visitante?: boolean }) => (
  <details className="ingreso-guardamos">
    <summary>Qué guardamos y para qué</summary>
    <ul>
      <li>Tu correo, para que puedas entrar y recuperar la contraseña. No se muestra.</li>
      <li>Tu contraseña, de una forma que nadie puede leer.</li>
      {visitante ? (
        <li>Tu alias, que es lo que se ve, y el lugar donde decís que te movés.</li>
      ) : (
        <li>La zona que declares, si querés. Nunca tu domicilio.</li>
      )}
    </ul>
    <p className="crear-cuenta-vecino__nota">Podés descargar tus datos cuando quieras, desde Mi cuenta.</p>
  </details>
);
