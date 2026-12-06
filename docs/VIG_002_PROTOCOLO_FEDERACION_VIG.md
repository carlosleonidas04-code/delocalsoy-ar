# Protocolo VIG-002: Protocolo de Federación y Gobernanza Territorial VIG-NCAP

**DELocalSoy.AR — Protocolo de Interoperabilidad Federada**  
**Norma Base:** NCAP-R2 & ADR-034/036  
**Acreditación:** Regla R15 Acreditada  
**Versión:** 1.0.0-vig.r2  

---

## 1. Alcance y Objeto del Protocolo

El presente protocolo regula la transmisión e intercambio de datos territoriales entre el **Nodo Valle de Iglesia (`nodo-valle-de-iglesia`)** y los restantes nodos de la red provincial de San Juan (Capital, Caucete, Jáchal, Calingasta), garantizando:

1. **Soberanía Hídrica:** Ningún nodo central puede imponer asignaciones de agua ni alterar los registros locales de turnados comunitarios.
2. **Inmutabilidad Criptográfica:** Todos los relevos de aforo y producción agroecológica van firmados con Ed25519 y con hash SHA-256 verificado.
3. **Transporte SIN TAR:** Todos los intercambios de datos se ejecutan en bundles JSON o archivos planos con tamaño inferior a $1.024.000$ Bytes.
4. **Preservación de Estados Honestos:** Los estados epistémicos (`validado`, `sintetico`, `comunitario`, `pendiente`) no pueden ser homogeneizados ni degradados al sincronizar entre nodos.

---

## 2. Puntos de Articulación Inter-Nodal

- **Eje VIG-Capital (Ruta Nacional 40 / RN 150):** Conexión logística de 180 km entre el oasis productivo cordillerano y el mercado de consumo metropolitano de San Juan Capital.
- **Eje VIG-Jáchal (Ruta Nacional 150 / Cañón del Río Jáchal):** Enlace histórico hídrico y agropecuario de 45 km entre las dos cuencas hermanas.
- **Eje VIG-Calingasta (Ruta Provincial 412):** Corredor cordillerano inter-valles para el turismo de naturaleza y astronomía.

---

## 3. Especificación del Paquete de Sincronización

Cada paquete de sincronización inter-nodal emitido por Valle de Iglesia debe satisfacer el esquema `PaqueteSincronizacionFederadaSchema`:

```typescript
export interface PaqueteVIGSincronizacion {
  idLote: string; // Formato: 'lote-vig-sync-YYYYMMDD-XXXX'
  emisorNodoId: 'nodo-valle-de-iglesia';
  timestamp: string; // ISO 8601
  versionProtocolo: 'NCAP-R2';
  hashBloqueSha256: string; // 64 caracteres hex
  totalElementos: number;
  relevos: RelevoTerritorialNCAPR2[];
  firmaEd25519: string;
}
```
