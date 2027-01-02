/** Los filtros de la vidriera. Se aplican al tocarlos y quedan en la dirección (5.10). */
import { TAXONOMIA_DIRECTORIO_CANONICA } from '@delocalsoy/contracts';
import { useState } from 'react';
import * as M from '../../lib/mercado';
import { Marca } from '../murales/Formulario';
import { Grupo, Opcion } from './Piezas';

const DE_LA_A_LA_Z = [...TAXONOMIA_DIRECTORIO_CANONICA].sort((a, b) => a.name.localeCompare(b.name, 'es'));
/** Los 11 y los de adentro: quien llega desde «Los rubros» ve puesto el que eligió. */
export const nombreDelRubro = (codigo: string): string | null =>
  TAXONOMIA_DIRECTORIO_CANONICA.flatMap((r) => [r, ...r.subcategories]).find((r) => r.code === codigo)?.name ?? null;

export function Filtros({ e, que, departamento, alCambiar }: { e: M.Eleccion; que: M.QueSeVe; departamento: string | null; alCambiar: (cambio: M.Eleccion) => void }) {
  const [abiertos, setAbiertos] = useState(false);
  const puestos = que === 'comercios' ? (e.rubro === undefined ? 0 : 1) : M.cuantosPuestos(e);
  const marca = (k: 'hoy_hay' | 'sin_cargo' | 'promocion', texto: string) => (
    <Marca valor={e[k] === true} alCambiar={(v) => alCambiar({ [k]: v ? true : undefined })}>
      {texto}
    </Marca>
  );
  return (
    <>
      <button type="button" className="datos-boton" aria-expanded={abiertos} aria-controls="mercado-filtros" onClick={() => setAbiertos(!abiertos)}>
        {abiertos ? 'Cerrar los filtros' : 'Filtrar'}
        {puestos > 0 && ` · ${M.cuantos(puestos, 'puesto', 'puestos')}`}
      </button>
      <div id="mercado-filtros" hidden={!abiertos}>
        <label htmlFor="mercado-rubro">Rubro</label>
        <select id="mercado-rubro" value={e.rubro ?? ''} onChange={(ev) => alCambiar({ rubro: ev.target.value === '' ? undefined : ev.target.value })}>
          <option value="">Todos los rubros</option>
          {DE_LA_A_LA_Z.map((r) => (
            <optgroup key={r.code} label={r.name}>
              <option value={r.code}>{r.name}: todo</option>
              {[...r.subcategories].sort((a, b) => a.name.localeCompare(b.name, 'es')).map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {que === 'ofertas' && (
          <>
            <Grupo titulo="Cómo se consigue">
              {([['Todas', undefined], ['En el local', 'en_el_local'], ['Por encargo', 'por_encargo']] as const).map(([texto, forma]) => (
                <Opcion key={texto} puesta={e.forma === forma} alTocar={() => alCambiar({ forma })}>
                  {texto}
                </Opcion>
              ))}
            </Grupo>
            <Grupo titulo="Dónde se hace">
              {([['Todo', undefined], ...(departamento === null ? [] : [[`En ${departamento}`, 'departamento'] as const]), ['En San Juan', 'san_juan']] as const).map(([texto, se_hace]) => (
                <Opcion key={texto} puesta={e.se_hace === se_hace} alTocar={() => alCambiar({ se_hace })}>
                  {texto}
                </Opcion>
              ))}
            </Grupo>
            {marca('hoy_hay', 'Solo lo que está disponible')}
            {marca('sin_cargo', 'Solo lo que es sin cargo')}
            {marca('promocion', 'Solo lo que tiene promoción')}
          </>
        )}
        {puestos > 0 && (
          <button type="button" className="datos-boton" onClick={() => alCambiar({ rubro: undefined, hoy_hay: undefined, sin_cargo: undefined, promocion: undefined, se_hace: undefined, forma: undefined })}>
            Sacar todos los filtros
          </button>
        )}
      </div>
    </>
  );
}
