/** Los campos de una oferta (5.8, parte B), según sea un producto, una comida o un trabajo. */
import * as C from '../../lib/cargarOferta';
import type { CampoDeOferta, Donde, Formulario } from '../../lib/cargarOferta';
import { Campo } from '../titulares/CamposDeQuienVende';
import { DiaUHora, TextoLargo, UnaDeLaLista, UnaDeVarias, Varias } from './Preguntas';

const NOMBRE: Record<Formulario['tipo'], { titulo: string; ayuda: string }> = {
  producto: { titulo: 'Nombre de la oferta', ayuda: 'Entre 3 y 120 letras.' },
  comida: { titulo: '¿Qué es?', ayuda: 'Ej.: empanadas de carne, la docena.' },
  trabajo: { titulo: '¿Qué hacés?', ayuda: 'Ej.: instalación de enchufes.' },
};

interface Props {
  f: Formulario;
  alCambiar: (cambio: Partial<Formulario>) => void;
  mal: CampoDeOferta | null;
  donde: Donde;
  /** Una nueva pregunta que lo escrito es público; una que ya se publicó, no. */
  esNueva: boolean;
}

/** Una oferta de antes puede traer un valor que ya no se ofrece: se ve igual. */
const conElDeAntes = (opciones: ReadonlyArray<readonly [string, string]>, valor: string, texto: (v: string) => string) =>
  valor === '' || opciones.some(([v]) => v === valor) ? opciones : [...opciones, [valor, texto(valor)] as const];

export function CamposDeOferta({ f, alCambiar, mal, donde, esNueva }: Props) {
  const de = <K extends CampoDeOferta>(campo: K) => ({ id: `oferta-${campo}`, mal: mal === campo });
  const texto = (campo: { [K in CampoDeOferta]: Formulario[K] extends string ? K : never }[CampoDeOferta]) => ({
    ...de(campo),
    valor: f[campo] as string,
    alCambiar: (v: string) => alCambiar({ [campo]: v }),
  });
  const elegir = (campo: Parameters<typeof texto>[0]) => ({ ...de(campo), valor: f[campo] as string, alElegir: (v: string) => alCambiar({ [campo]: v }) });
  const esProducto = f.tipo === 'producto';
  const esTrabajo = f.tipo === 'trabajo';
  const pidePrecio = !f.sin_cargo && !(esTrabajo && (f.cobra === 'presupuesto' || f.cobra === ''));
  const conPrecio = C.llevaPrecio(f);

  return (
    <>
      <Campo {...texto('nombre')} {...NOMBRE[f.tipo]} largo={120} />
      {esProducto && (
        <UnaDeLaLista
          {...elegir('categoria')}
          titulo="Rubro (opcional)"
          // El servidor no deja sacar el rubro de una que ya está: se cambia por otro.
          sinElegir={esNueva || f.categoria === '' ? 'Sin elegir' : undefined}
          opciones={conElDeAntes(C.RUBROS, f.categoria, (v) => v.replace(/_/g, ' '))}
        />
      )}
      {esTrabajo && <UnaDeVarias {...elegir('cobra')} titulo="¿Cómo cobrás?" opciones={C.COMO_COBRA} />}

      {pidePrecio && (
        <>
          <Campo
            {...texto('precio')}
            titulo="Precio (opcional)"
            ayuda={`El precio final, en pesos y con impuestos. Si lo dejás vacío, se ve «${esTrabajo ? 'A convenir' : 'Precio a consultar'}».`}
            largo={20}
            teclado="decimal"
          />
          <p className="datos-nota" aria-live="polite">
            {C.seVaAVer(f)}
          </p>
        </>
      )}
      {esProducto && (
        <label className="gestion-opcion">
          <input type="checkbox" checked={f.sin_cargo} onChange={(e) => alCambiar({ sin_cargo: e.target.checked })} />
          Es sin cargo
        </label>
      )}
      {conPrecio && (
        <>
          <Campo
            {...texto('sin_impuestos')}
            titulo="Precio sin impuestos nacionales"
            ayuda="Está en tu factura. Si no sabés cuál es, preguntale a tu contador."
            largo={20}
            teclado="decimal"
          />
          {!esTrabajo && <UnaDeLaLista {...elegir('unidad')} titulo="¿Precio de qué?" sinElegir="Elegí una" opciones={conElDeAntes(C.UNIDADES_DE[f.tipo], f.unidad, (v) => C.UNIDADES[v as keyof typeof C.UNIDADES])} />}
          {C.llevaContenido(f) && (
            <>
              <Campo
                {...texto('contenido')}
                titulo={`¿Cuánto trae ${f.unidad === 'docena' ? 'la docena' : 'cada una'}? (opcional)`}
                ayuda="El peso, el volumen o el largo, por ejemplo 720 gramos. Lo pide la ley para comparar precios. Si no se pesa ni se mide, dejalo vacío."
                largo={12}
                teclado="decimal"
              />
              <UnaDeLaLista {...elegir('medida')} titulo="En qué medida" opciones={C.MEDIDAS} />
              <p className="datos-nota" aria-live="polite">
                {C.seVaAMedir(f)}
              </p>
            </>
          )}
        </>
      )}

      {f.tipo === 'comida' && (
        <>
          <UnaDeVarias {...elegir('para')} titulo="¿Para cuándo?" opciones={C.PARA_CUANDO} />
          <DiaUHora {...texto('pedir_hasta')} titulo="Se pide hasta las" tipo="time" />
          <Varias
            {...de('contiene')}
            titulo="¿Qué tiene?"
            ayuda="Le sirve a quien tiene una alergia. Si no marcás nada, dice «Sin dato»."
            opciones={C.QUE_TIENE}
            valores={f.contiene}
            alCambiar={(contiene) => alCambiar({ contiene })}
          />
        </>
      )}

      {esProducto && (
        <>
          <UnaDeVarias {...elegir('arrepentimiento')} titulo="Si se arrepienten" ayuda="Se lo decimos antes de comprar." opciones={C.ARREPENTIRSE} />
          {f.arrepentimiento === 'no_tiene' && (
            <UnaDeVarias {...elegir('sin_arrepentimiento_por')} titulo="¿Por qué no tiene arrepentimiento?" opciones={C.POR_QUE_NO} />
          )}
          <UnaDeVarias {...elegir('condicion')} titulo="¿Es nuevo o usado?" opciones={C.CONDICIONES} />
          <p className="datos-nota" aria-live="polite">
            {C.GARANTIA[f.condicion] ?? ''}
          </p>
          {conPrecio && (
            <label className="gestion-opcion">
              <input type="checkbox" checked={f.en_cuotas} onChange={(e) => alCambiar({ en_cuotas: e.target.checked })} />
              También lo vendo en cuotas
            </label>
          )}
          {conPrecio && f.en_cuotas && (
            <>
              <Campo {...texto('cuotas')} titulo="Cantidad de cuotas" largo={2} teclado="numeric" />
              <Campo {...texto('cuota')} titulo="Monto de cada una" largo={20} teclado="decimal" />
              <Campo {...texto('cft')} titulo="Costo financiero total anual, en %" ayuda="Si es sin interés, poné 0." largo={8} teclado="decimal" />
            </>
          )}
        </>
      )}

      {esTrabajo && (
        <>
          <Varias {...de('incluye')} titulo="¿Qué incluye?" opciones={C.QUE_INCLUYE} valores={f.incluye} alCambiar={(incluye) => alCambiar({ incluye })} />
          <UnaDeVarias {...elegir('hasta_donde')} titulo="¿Hasta dónde vas?" opciones={C.hastaDonde(donde)} />
        </>
      )}

      <Varias {...de('formas')} titulo="¿Cómo se consigue?" opciones={C.FORMAS_DE[f.tipo]} valores={f.formas} alCambiar={(formas) => alCambiar({ formas })} />
      {f.formas.includes('por_encargo') && (
        <UnaDeLaLista
          {...elegir('anticipacion')}
          titulo="¿Con cuánta anticipación?"
          sinElegir="Elegí una"
          opciones={conElDeAntes(C.ANTICIPACION, f.anticipacion, (v) => `${v} días`)}
        />
      )}
      {esProducto && (
        <>
          <label className="gestion-opcion">
            <input type="checkbox" checked={f.grande} onChange={(e) => alCambiar({ grande: e.target.checked })} />
            Es grande: no entra en una moto
          </label>
          {f.grande && <p className="datos-nota">El envío se arregla con vos antes de confirmar.</p>}
        </>
      )}

      <TextoLargo
        {...texto('descripcion')}
        titulo={esProducto ? 'Qué es (opcional)' : 'Contá un poco más (opcional)'}
        ayuda={esProducto ? 'Qué trae, de qué tamaño es. Sin teléfonos ni direcciones.' : 'Sin nombres, teléfonos ni direcciones.'}
        largo={600}
      />

      {esProducto && (
        <>
          <UnaDeVarias {...elegir('hoy')} titulo="¿Cómo está hoy?" opciones={[...C.COMO_ESTA_HOY, ['', 'Prefiero no decirlo']]} />
          <UnaDeVarias
            {...elegir('se_hace_en')}
            titulo="¿Dónde se hace?"
            ayuda="Los vecinos lo leen como algo que dice el comercio."
            opciones={conElDeAntes(C.dondeSeHace(donde), f.se_hace_en, () => 'Donde estaba antes el comercio')}
          />
          <details className="oferta-mas" open={f.desde !== '' || f.hasta !== '' || f.meses.length > 0 || mal === 'hasta' || mal === 'desde' || undefined}>
            <summary>Fechas y temporada (opcional)</summary>
            <div className="oferta-dos">
              <DiaUHora {...texto('desde')} titulo="Se ofrece desde" tipo="date" />
              <DiaUHora {...texto('hasta')} titulo="Hasta" tipo="date" />
            </div>
            <Varias
              {...de('meses')}
              titulo="¿En qué meses?"
              ayuda="Si es todo el año, no marques nada."
              clase="oferta-meses"
              opciones={C.MESES.map((m, i) => [String(i + 1), m] as const)}
              valores={f.meses.map(String)}
              alCambiar={(meses) => alCambiar({ meses: meses.map(Number) })}
            />
          </details>
        </>
      )}

      {f.tipo === 'comida' && esNueva && (
        <label className="gestion-opcion">
          <input id="oferta-es_publico" type="checkbox" checked={f.es_publico} aria-invalid={mal === 'es_publico' || undefined} onChange={(e) => alCambiar({ es_publico: e.target.checked })} />
          Lo que cuento es público y no puse datos de personas.
        </label>
      )}
    </>
  );
}
