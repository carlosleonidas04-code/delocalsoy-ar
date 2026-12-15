-- Cierre de deuda territorial Tanda 1 — veredictos DH 15/12/2026:
-- (1) cod_ase de departamento para nodos: prefijo de 5 dígitos tomado de los
--     external_id BAHRA/Georef ya ratificados en las seeds (nada inventado).
--     Capital no tiene ningún external_id ratificado → NULL honesto (R15).
-- (2) Alto de Sierra Este: cod_ase BAHRA 70063010 (Componente, 9 de Julio) +
--     centroide de fuente alternativa Wikipedia es (ratificado DH, patrón
--     #1016). Alto de Sierra (Santa Lucía) queda NULL: su artículo no publica
--     coordenadas y NO recibe el 70063010.
-- (3) Barrios GSN: quedan NULL sin fuente oficial (veredicto DH, ADR-036).
-- Idempotencia: UPDATEs con valor fijo por key.

UPDATE nodos SET cod_ase = '70007' WHERE key = 'albardon';
UPDATE nodos SET cod_ase = '70014' WHERE key = 'angaco';
UPDATE nodos SET cod_ase = '70021' WHERE key = 'calingasta';
UPDATE nodos SET cod_ase = '70035' WHERE key = 'caucete';
UPDATE nodos SET cod_ase = '70042' WHERE key = 'chimbas';
UPDATE nodos SET cod_ase = '70049' WHERE key = 'iglesia';
UPDATE nodos SET cod_ase = '70056' WHERE key = 'jachal';
UPDATE nodos SET cod_ase = '70063' WHERE key = 'nueve_de_julio';
UPDATE nodos SET cod_ase = '70070' WHERE key = 'pocito';
UPDATE nodos SET cod_ase = '70077' WHERE key = 'rawson';
UPDATE nodos SET cod_ase = '70084' WHERE key = 'rivadavia';
UPDATE nodos SET cod_ase = '70091' WHERE key = 'san_martin';
UPDATE nodos SET cod_ase = '70098' WHERE key = 'santa_lucia';
UPDATE nodos SET cod_ase = '70105' WHERE key = 'sarmiento';
UPDATE nodos SET cod_ase = '70112' WHERE key = 'ullum';
UPDATE nodos SET cod_ase = '70119' WHERE key = 'valle_fertil';
UPDATE nodos SET cod_ase = '70126' WHERE key = 'veinticinco_de_mayo';
UPDATE nodos SET cod_ase = '70133' WHERE key = 'zonda';

-- Alto de Sierra Este (veredicto DH 15/12/2026): cod_ase + punto de fuente
-- alternativa ratificada (pareja lat/lng, provenancia declarada, R15).
UPDATE subnodos SET lat = -31.5383, lng = -68.4136, external_id = '70063010', external_source = 'wikipedia_es' WHERE key = 'sj_nueve_de_julio_alto_de_sierra_este';
