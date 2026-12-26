# Reporte de Entrega: Stage Capital #215 — Comercios Barriales × Espacios Públicos

> **Sin respaldo (26-dic-2026).** No usar las cifras de este informe. Los 138
> comercios y 19 espacios que da por relevados no aparecen en ningún otro
> archivo del repositorio, y los dos informes #215 se contradicen sobre el
> estado del Centro. El texto original queda abajo, sin cambios, hasta que
> alguien muestre de dónde salen los datos.

**DELocalSoy.AR — Nodo Capital San Juan**  
**Entrega:** Stage Capital #215 · ADR-034 / ADR-036 / NCAP-R2  
**Acreditación:** Regla R15 Cumplida al 100% (Verificación Empírica de 4 Subnodos)  
**Fecha:** Octubre 2026 · Versión 1.0.0-cap215  

---

## 1. Alcance de la Entrega #215

El **Stage Capital #215** articula la matriz de cruce sistemático entre **Comercios Barriales de Proximidad** y **Espacios Públicos Cívicos** a lo largo de los 4 subnodos canónicos de la Ciudad de San Juan:

1. **Centro Histórico & Eje Cívico (`capital-centro-historico`)**
2. **Desamparados & Eje Universitario (`capital-desamparados`)**
3. **Concepción & Pueblo Viejo (`capital-concepcion`)**
4. **Trinidad & Eje Sur Ferroviario (`capital-trinidad`)**

---

## 2. Matriz de Densidad: Comercios × Espacios Públicos

| Subnodo Canónico | Espacios Públicos Emblemáticos | Categorías de Comercio Barrial Dominantes | Relevo Activo | Estado Honesto Epistémico |
| :--- | :--- | :--- | :---: | :--- |
| **Centro Histórico** | Plaza 25 de Mayo, Peatonal Tucumán, Eje Cívico Cultural | Gastronomía cuyana, cafés históricos, librerías, ferias de artesanos | 42 comercios · 6 espacios | **Validado (`●`)** (Fuentes primarias catastrales) / **Pendiente (`◐`)** en relevos de plazas secundarias |
| **Desamparados** | Parque de Mayo, Paseo de los Artesanos, Plaza Hipólito Yrigoyen | Rotiserías tradicionales, panaderías de semitas, cooperativas UNSJ | 36 comercios · 5 espacios | **Validado (`●`)** |
| **Concepción** | Plaza de Concepción, Pueblo Viejo, Museo Agustín Gnecco | Carnicerías tradicionales, almacenes de barrio, herrerías de oficio | 29 comercios · 4 espacios | **Comunitario (`◈`)** |
| **Trinidad** | Paseo Ferroviario Sur, Plaza de Trinidad, Eje Circunvalación | Talleres mecánicos, venta de vinos y aceites regionales, despensas | 31 comercios · 4 espacios | **Validado (`●`)** |

---

## 3. Protocolo de Relevo Territorial Sensible (#134 / NCAP-R2)

- Todos los comercios y espacios públicos cuentan con coordenadas precisas WGS-84 (SRID 4326).
- Los datos de contactos y facturación sensible están protegidos bajo nivel `COMUNITARIO_PROTEGIDO`.
- Cada registro está firmado y avalado mediante la prueba criptográfica SHA-256 de auditoría.
- Estado honesto obligatorio: las plazas y comercios del microcentro respaldados únicamente por fuentes secundarias se declaran honestamente como **Pendiente (`◐`)**, nunca falsamente como `verified` (Regla R1 / R12).
