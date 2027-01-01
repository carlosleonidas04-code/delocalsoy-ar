/** «Olvidé mi contraseña». `aparte`: hay algo a medio escribir en esta pantalla y no se tiene que perder. */
import './ingreso.css';

export const OlvideMiClave = ({ aparte = false }: { aparte?: boolean }) => (
  <p className="ingreso-olvide">
    <a href="#/recuperar" {...(aparte ? { target: '_blank', rel: 'noopener' } : {})}>
      Olvidé mi contraseña{aparte && ' (se abre aparte)'}
    </a>
  </p>
);
