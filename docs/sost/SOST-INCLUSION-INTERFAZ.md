# SOST-R4b — Inclusión e interfaz del oasis (doc rector)

Épica #890 · M-SOST · docs rector del slice SOST-R4 (parte 2). Fuente usada SOLO como inspiración de diseño (patrón IICA).

## 1. Hábitat e inclusión: exclusión multidimensional

La exclusión en el nodo se lee en **seis dimensiones** que se refuerzan entre sí:

1. acceso limitado a ingresos y trabajo;
2. condiciones de vivienda inadecuadas o inseguras;
3. infraestructura y servicios deficientes o ausentes;
4. mayor exposición a riesgos ambientales y de salud;
5. barreras físicas del barrio que dificultan la movilidad;
6. desigualdad que retroalimenta todas las anteriores.

Toda lectura de inclusión es **agregada con k-anonimato ≥5** (ADR-069): la métrica mide al nodo, jamás a las personas (REGLA_ANTI_PII). La complejidad y la mezcla de usos (\`COMPLEJIDAD_NODO\`) se leen como garantía de cohesión: la homogeneidad forzada produce guetos.

## 2. Interfaz del oasis: más ciudad y más campo

Los cuatro bordes (\`INTERFAZ_OASIS\`) —frutihortícola, pedemonte, llanura árida, corredor fluvial— son **transiciones**, no fracturas:

- el límite entre oasis y llanura se mantiene **nítido** para conservar la complejidad de ambos;
- la **conectividad** entre ellos se mantiene amable: alimentos, trabajo, agua y biodiversidad cruzan el borde;
- el borde de pedemonte se lee con cautela de escurrimiento (DOS CARAS con RIESGOS_CLIMATICOS).

## 3. El suelo como patrimonio

El suelo del nodo es **stock patrimonial**, no flujo de producción: se valora, se cuida y se reutiliza antes que recalificar. La vacancia declarada (\`PATRIMONIO_NODO\`) es la primera oportunidad de la ciudad existente. La plataforma jamás media en mercados de suelo ni avala valorizaciones (LIMITE_DE_ROL, REGLA_COMPLEJIDAD_POR_CATEGORIAS).
