/** Los cuatro datos que ve quien compra (D-MA-15), con sus ayudas. Lo usan el reclamo y «Mis datos de quien vende». */
import type { ReactNode } from 'react';
import type { CampoDelTitular, Escrito } from '../../lib/titulares';

export interface PropsCampo {
  id: string;
  titulo: string;
  ayuda?: ReactNode;
  valor: string;
  alCambiar: (valor: string) => void;
  mal: boolean;
  tipo?: 'text' | 'email' | 'url';
  largo: number;
  completar?: string;
  teclado?: 'numeric' | 'decimal' | 'email' | 'url';
  /** Un número que no se quiere ver sugerido de nuevo en este teléfono. */
  sinCorregir?: boolean;
}

export function Campo({ id, titulo, ayuda, valor, alCambiar, mal, tipo = 'text', largo, completar = 'off', teclado, sinCorregir }: PropsCampo) {
  return (
    <>
      <label htmlFor={id}>{titulo}</label>
      {ayuda !== undefined && (
        <p id={`${id}-ayuda`} className="datos-nota">
          {ayuda}
        </p>
      )}
      <input
        id={id}
        type={tipo}
        className="gestion-campo"
        value={valor}
        maxLength={largo}
        autoComplete={completar}
        inputMode={teclado}
        aria-invalid={mal || undefined}
        aria-describedby={ayuda === undefined ? undefined : `${id}-ayuda`}
        {...(sinCorregir ? { autoCapitalize: 'none', spellCheck: false } : {})}
        onChange={(e) => alCambiar(e.target.value)}
      />
    </>
  );
}

export type GrupoDeCampos = 'persona' | 'contacto';

export function CamposDeQuienVende({
  id,
  escrito,
  alCambiar,
  mal,
  grupos = ['persona', 'contacto'],
  conDataFiscal = false,
}: {
  id: string;
  escrito: Escrito;
  alCambiar: (cambio: Partial<Escrito>) => void;
  mal: string | null;
  grupos?: readonly GrupoDeCampos[];
  conDataFiscal?: boolean;
}) {
  const campo = (nombre: Exclude<CampoDelTitular, 'expediente' | 'domicilio_es_para_reclamos'>) => ({
    id: `${id}-${nombre}`,
    valor: escrito[nombre],
    alCambiar: (valor: string) => alCambiar({ [nombre]: valor }),
    mal: mal === nombre,
  });
  return (
    <>
      {grupos.includes('persona') && (
        <>
          <Campo {...campo('nombre_legal')} titulo="Nombre o razón social" largo={120} />
          <Campo {...campo('cuit')} titulo="CUIT" ayuda="11 números, con o sin guiones." largo={20} teclado="numeric" sinCorregir />
        </>
      )}
      {grupos.includes('contacto') && (
        <>
          <Campo
            {...campo('domicilio')}
            titulo="Domicilio"
            ayuda="Si vendés desde tu casa, podés poner otro para recibir reclamos."
            largo={160}
          />
          <label className="gestion-opcion">
            <input
              type="checkbox"
              checked={escrito.domicilio_es_para_reclamos}
              onChange={(e) => alCambiar({ domicilio_es_para_reclamos: e.target.checked })}
            />
            Es solo para recibir reclamos: no vendo ahí
          </label>
          <Campo
            {...campo('correo_atencion')}
            titulo="Correo de atención"
            ayuda="Puede ser distinto del que usás para entrar."
            tipo="email"
            teclado="email"
            largo={160}
            completar="email"
            sinCorregir
          />
        </>
      )}
      {conDataFiscal && (
        <Campo
          {...campo('data_fiscal_url')}
          titulo="Enlace a tu Data Fiscal (opcional)"
          ayuda="Es el formulario 960 de ARCA. Empieza con https:// y es del sitio de ARCA."
          tipo="url"
          teclado="url"
          largo={500}
          sinCorregir
        />
      )}
    </>
  );
}
