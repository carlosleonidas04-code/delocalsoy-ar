-- Cierre de deuda territorial Tanda 1 (veredicto DH 15/12/2026): cod_ase de
-- departamento BAHRA/INDEC para nodos. Los 18 códigos se derivan de los
-- external_id BAHRA/Georef ya ratificados en las seeds (prefijo de 5 dígitos);
-- Capital queda NULL honesto (sin external_id ratificado, R15).
ALTER TABLE "nodos" ADD COLUMN "cod_ase" TEXT;
