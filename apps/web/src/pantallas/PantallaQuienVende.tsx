/**
 * Datos de quien vende (5.7, parte C; D-MA-15): a quién se le compra y dónde
 * reclamar, sin cuenta y de a un comercio. No se guardan en el teléfono.
 */
import { useState } from 'react';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { DatosALaVista } from '../components/titulares/DatosALaVista';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { enlaceDeWhatsapp, telefonoALaVista } from '../lib/comercioPropio';
import { fechaCorta } from '../lib/fechas';
import { hashDeComercio } from '../lib/navegacionIA';
import { cuitConGuiones, hashBloquear, leerFicha, leerQuienVende, type QuienVende } from '../lib/titulares';

type Datos = Extract<QuienVende, { puede_vender: true }>;

const paraCopiar = (d: Datos, comercio: string): string =>
  [
    `Comercio: ${comercio}`,
    `Nombre o razón social: ${d.nombre_legal}`,
    `CUIT: ${cuitConGuiones(d.cuit ?? '')}`,
    `${d.domicilio_es_para_reclamos ? 'Domicilio para reclamos' : 'Domicilio'}: ${d.domicilio}`,
    `Correo de atención: ${d.correo_atencion}`,
  ].join('\n');

function Copiar({ texto }: { texto: string }) {
  const [quedo, setQuedo] = useState<'si' | 'no' | null>(null);
  return (
    <p>
      <button
        type="button"
        className="datos-boton"
        onClick={() => {
          // Sin permiso o sin https, el navegador no deja copiar.
          Promise.resolve(navigator.clipboard?.writeText(texto) ?? Promise.reject(new Error('sin portapapeles'))).then(
            () => setQuedo('si'),
            () => setQuedo('no'),
          );
        }}
      >
        {quedo === 'si' ? '✓ Copiados' : 'Copiar los datos'}
      </button>
      <span role="status" className={quedo === 'no' ? 'datos-nota' : 'sr-only'}>
        {quedo === 'si' && 'Datos copiados.'}
        {quedo === 'no' && ' No se pudieron copiar. Seleccionalos y copialos a mano.'}
      </span>
    </p>
  );
}

function Vende({ d, comercio }: { d: Datos; comercio: string }) {
  return (
    <>
      <DatosALaVista datos={d} comercio={comercio} />
      {d.domicilio_es_para_reclamos && <p>No vende en ese domicilio: lo declaró para recibir reclamos.</p>}
      {typeof d.whatsapp === 'string' && (
        <p>
          <a className="datos-enlace" href={enlaceDeWhatsapp(d.whatsapp)} target="_blank" rel="noopener noreferrer nofollow">
            Escribirle por WhatsApp
          </a>
          <span className="datos-nota"> Al {telefonoALaVista(d.whatsapp)}. Se abre afuera de la plataforma: lo que arreglen ahí no lo vemos.</span>
        </p>
      )}
      <Copiar texto={paraCopiar(d, comercio)} />
      <h3>Qué comprobamos</h3>
      <dl className="titular-datos">
        <div>
          <dt>Titular</dt>
          <dd>comprobado el {fechaCorta(d.comprobado_en) ?? 'sin fecha'}</dd>
        </div>
        <div>
          <dt>Domicilio y correo</dt>
          <dd>los declara el comercio</dd>
        </div>
      </dl>
      {d.cobra_por_aca && <p>Cobra por acá: le pagás directo a su cuenta, que está a nombre del titular.</p>}
      {d.data_fiscal_url !== null && (
        <p>
          <a className="datos-enlace" href={d.data_fiscal_url} target="_blank" rel="noopener noreferrer nofollow">
            Ver su Data Fiscal
          </a>
          <span className="datos-nota"> Se abre la página de ARCA, afuera de la plataforma.</span>
        </p>
      )}
      <p className="datos-nota">
        Usalos solo para tu compra o para reclamar. No aparecen en los listados ni en los buscadores.
      </p>
    </>
  );
}

export default function PantallaQuienVende({ comercioId }: { comercioId: string }) {
  const ficha = useLectura(leerFicha, comercioId);
  const lectura = useLectura(leerQuienVende, comercioId);
  const alComercio = hashDeComercio(comercioId) ?? '#mas';
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={alComercio}>
          Al comercio
        </a>
      </p>
      <TituloDePantalla>Datos de quien vende</TituloDePantalla>
      <p>Los tenés antes de comprar, para saber a quién le comprás y dónde reclamar.</p>
      {lectura.falla?.codigo === '404' ? (
        <p>No encontramos este comercio. Puede que ya no esté publicado.</p>
      ) : (
        <SeccionDeLectura<QuienVende>
          id="quien-vende"
          titulo="Quién es"
          lectura={lectura}
          espera="Cargando los datos…"
          vacio=""
          estaVacia={() => false}
          lleno={(d) =>
            d.puede_vender ? (
              <Vende d={d} comercio={ficha.datos?.titulo ?? 'sin nombre a la vista'} />
            ) : (
              <>
                <p>
                  <strong>Todavía no puede vender por acá.</strong>
                </p>
                <p>Falta comprobar quién es o completar algo que se pide para vender. Mientras tanto no mostramos datos.</p>
                <p>Podés ver la ficha. Los pedidos se habilitan cuando esté todo.</p>
                <p>
                  <a className="datos-enlace" href="#mercado-proximidad">
                    Buscar en otro lado
                  </a>
                </p>
              </>
            )
          }
        />
      )}
      {ficha.datos !== null && (
        <p>
          <a className="datos-enlace" href={hashBloquear(comercioId)}>
            Bloquear a este comercio
          </a>
        </p>
      )}
    </div>
  );
}
