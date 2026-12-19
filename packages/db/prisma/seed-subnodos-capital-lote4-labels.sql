-- Corrección de nombre público del lote 4 NCAP-R2 (datos de la Ola 0,
-- #1044): ronda 3 del veedor Claude
-- (claude/REVISION_OLA0_PR1041_1042_1043.md §7 bis). La semilla del lote 4
-- (#1049) usó como label público el nombre del ÁREA FUNCIONAL del contrato
-- («Concepción & Pueblo Viejo» / «Trinidad & Eje Sur Ferroviario»). El
-- nombre público del distrito es «Concepción» / «Trinidad», como los
-- distritos PEC 2025 («Centro», «Desamparados») y como dice el catálogo
-- web; ese label se ve en el selector de residencia al crear la cuenta
-- (CrearCuentaVecino.tsx), tarea 1 de la alfa en Capital. El nombre del
-- área funcional sigue viviendo SOLO en el contrato
-- packages/contracts/src/nodoCapital.ts (SUBNODOS_CAPITAL_REGISTRO), que NO
-- cambia en esta corrección.
-- Como la semilla original es ON CONFLICT (key) DO NOTHING, corregir su
-- texto no arregla las bases donde ya corrió (la DH la corrió dos veces
-- sobre su base local): por eso esta corrección es un UPDATE idempotente,
-- que sirve tanto para bases frescas (cadena completa de db:seed) como
-- para bases ya sembradas. Sin PII; sin sellos nuevos (la matriz no tiene
-- sello de corrección de label y no se extiende en este PR de datos).

UPDATE subnodos
SET label = 'Concepción', updated_at = '2026-12-19T16:00:00Z'
WHERE key = 'sj_capital_concepcion' AND nodo_key = 'capital';

UPDATE subnodos
SET label = 'Trinidad', updated_at = '2026-12-19T16:00:00Z'
WHERE key = 'sj_capital_trinidad' AND nodo_key = 'capital';
