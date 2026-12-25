/** Para quien tiene el rol y todavía no activó el segundo paso: qué le falta y dónde se activa. */
export const FaltaSegundoPaso = ({ enLaCuenta = false }: { enLaCuenta?: boolean }) => (
  <p>
    <strong>
      Para moderar o administrar, activá el segundo paso{' '}
      {enLaCuenta ? 'más abajo, en «Tus datos»' : <>en <a href="#/mi">Mi cuenta</a></>}.
    </strong>{' '}
    Hasta entonces entrás como cualquier vecino.
  </p>
);
