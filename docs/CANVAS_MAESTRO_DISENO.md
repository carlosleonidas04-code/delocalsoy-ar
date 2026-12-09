# Canvas Maestro de Diseño Territorial — DELocalSoy.AR

**Documento Rector:** `docs/CANVAS_MAESTRO_DISENO.md`  
**Acreditación:** Regla R15 (Acreditación Documentada y Empírica)  
**Versión:** 1.0.0-canonica  
**Framework:** React 18+ · Tailwind CSS · TypeScript · PostGIS SRID 4326  

---

## 1. Visión General del Canvas Maestro

El **Canvas Maestro de Diseño** es la interfaz central de auditoría visual, cartográfica, epistémica y criptográfica de DELocalSoy.AR. Articula los 5 nodos territoriales de la provincia de San Juan (Capital, Valle de Iglesia, Caucete, Jáchal, Calingasta) y garantiza la aplicación estricta del estándar ético de 4 señales independientes.

El Canvas Maestro está estructurado en **5 Pestañas Declaradas y Acreditadas**:

1. **Pestaña 1: Tokens & Patrones (P-01 a P-10)**
   - Catálogo vivo de los 43 tokens `--honest-*` (§3B).
   - Implementación y pruebas de los 10 patrones de diseño territorial.
   - Demostración de tipografía sin "pill boxes" cosméticos.

2. **Pestaña 2: Estados Epistémicos Honestos**
   - Validación empírica de los 4 estados: *Validado* (`#00A86B`), *Sintético* (`#FFC72C`), *Comunitario* (`#E06D53`), *Pendiente* (`#94A3B8`).
   - Verificación de contraste WCAG AA $\ge$ 4.5:1 con tipografía de alto contraste.
   - Despliegue simultáneo de 4 señales: color, geometría de borde, glifo y microcopia.

3. **Pestaña 3: Nodos Federados & Red Territorial**
   - Topología de los 5 nodos de la red San Juan.
   - Centroides WGS-84, subnodos y corredores de articulación inter-nodal.
   - Monitor de telemetría y estado de consenso federado.

4. **Pestaña 4: Cartografía Sensible (SRID 4326)**
   - Visualización de capas cartográficas vectoriales y cuencas hídricas.
   - Modos de privacidad territorial: `PUBLICO`, `COMUNITARIO_PROTEGIDO`, `RESERVADO_SENSIBLE`.
   - Protección contra extracción masiva de coordenadas de saberes ancestrales o recursos hídricos vulnerables.

5. **Pestaña 5: Trazabilidad Criptográfica & Registro R15**
   - Cadena de custodia con sumas de verificación SHA-256 por cada relevo.
   - Firmas Ed25519 acreditadas por asambleas o auditores técnicos.
   - Exportador transportable SIN TAR con límites $< 1.024.000$ Bytes.

---

## 2. Especificación de Componentes en `apps/web/src/components/canvas-maestro/`

| Componente | Archivo | Responsabilidad |
| :--- | :--- | :--- |
| **CanvasMaestroDiseno** | `CanvasMaestroDiseno.tsx` | Contenedor principal orquestador con selector de pestañas accesible |
| **TabTokensYPatrones** | `TabTokensYPatrones.tsx` | Explorador interactivo de los 43 tokens y patrones P-01 a P-10 |
| **TabEstadosHonestos** | `TabEstadosHonestos.tsx` | Simulador y contrastador WCAG AA de los 4 estados epistémicos |
| **TabNodosFederados** | `TabNodosFederados.tsx` | Mapa interactivo de nodos provinciales y telemetría de red |
| **TabCartografiaSensible** | `TabCartografiaSensible.tsx` | Control de capas WGS-84 y niveles de privacidad territorial |
| **TabTrazabilidadCripto** | `TabTrazabilidadCripto.tsx` | Verificador de hashes SHA-256 y validador de contratos Zod |

---

## 3. Conformidad Epistémica & Scope-Guard #134

Este diseño cumple íntegramente las restricciones del Scope-Guard #134, garantizando que todos los elementos sean funcionales, libres de dead clicks y listos para producción.
