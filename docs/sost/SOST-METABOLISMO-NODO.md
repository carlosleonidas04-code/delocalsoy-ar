# SOST-R2 — Metabolismo del nodo (doc rector)

Épica #890 · M-SOST · docs rector del slice SOST-R2. Fuente usada SOLO como inspiración de diseño (patrón IICA, decisión DH 2026-12-08): formulación propia, sin citas literales.

## 1. El nodo como sistema vivo

Cada nodo de la plataforma (piloto en el valle irrigado de la provincia, con sus nodos Capital, Caucete e Iglesia) se lee como un sistema con:

- **Flujos**: agua, energía, materiales, alimentos, personas y residuos (estructura \`FLUJOS_METABOLISMO\`).
- **Forma**: complejidad y mezcla de usos, matriz verde, patrimonio construido, interfaz del oasis (\`COMPLEJIDAD_NODO\`, \`MATRIZ_VERDE\`, \`PATRIMONIO_NODO\`, \`INTERFAZ_OASIS\`).
- **Ambientes**: aire, sonido, riesgos climáticos (\`AMBIENTES_NODO\`, \`RIESGOS_CLIMATICOS\`).

La **coherencia entre forma y flujos** es la lectura de sostenibilidad: una forma compacta y mixta acorta los flujos; una forma dispersa los alarga y encarece. El módulo describe esta coherencia con estados honestos; jamás la puntúa.

## 2. El balance como lectura honesta

El balance del nodo (\`BALANCE_NODO\`) declara para cada flujo su **entrada**, su **uso interno** y su **salida**. Nace \`sin_ingesta\`: solo se completa con ingesta acreditada (compuerta DL-7). Un valor pendiente jamás se muestra como cero (R15).

## 3. Relación con los módulos existentes

| Módulo | Qué aporta | Qué aporta M-SOST |
|---|---|---|
| M-CUENCA / M-CUEN | La cuenca: tramos, zonificación, balance hídrico, actores | El agua URBANA del nodo: consumo, espacios comunes, reúso, huertas |
| M-HQSL | Funciones sociales y proximidad (≤15/≤30 min) | La forma (mezcla de usos) que hace posible la proximidad |
| M-DONUT | Base social y techo ecológico | El metabolismo que conecta ambas caras |
| M-ALUVIÓN / LIC-R4 | Eventos y amenazas | La lectura de riesgos con DOS CARAS (mitigar/adaptar) |
| Corredores IT-R3 | Corredores como hipótesis DH | La matriz verde con el mismo patrón, sin geometría |

## 4. Límite de rol

El metabolismo del nodo se **lee y declara**. La plataforma no opera redes, no recolecta, no administra el riego ni el tránsito, no certifica sostenibilidad de terceros (REGLA_METABOLISMO_LEIDO, LIMITE_DE_ROL).
