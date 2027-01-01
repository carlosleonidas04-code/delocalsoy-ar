# Red de puntos georreferenciados de San Juan · tanda 1

Mandato DH 25-dic-2026: «cargar distintas referencias de GEOSanJuan para ir
armando una red de puntos georreferenciados en San Juan», destino este repo,
mix inicial. Veredicto al firmar el dossier: tabla nueva `puntos_referencia`
+ coordenadas solo de fuentes libres verificadas. Dossier de trabajo:
canvas `red-puntos-georreferenciados-sanjuan`.

## Hallazgo que cambia el cómo (no el qué)

Los [Términos y Condiciones de GEOSanJuan](https://sanjuan.geodestinos.ar/site-content/78-geosanjuan/67-terminos-y-condiciones-de-uso)
(última actualización 23-06-2022) prohíben «la descarga masiva o interactiva
por cualquier medio de los datos de las ubicaciones y su posterior
utilización con cualquier fin, ya sea de carácter gratuito o comercial», y
permiten publicar coordenadas solo «de ubicaciones en particular» citando la
fuente, nunca «de forma masiva». Su robots.txt bloquea además los bots de IA
(GPTBot, PerplexityBot, AnthropicBot, Google-Extended, CCBot y otros).

**Decisión DH 25-dic-2026:** por ahora nada desde ahí. Las coordenadas de la
red salen de fuentes libres; GEOSanJuan queda como referencia documentada
(sus listados públicos por categoría dicen qué existe). La revisión de los
~1.400 puntos GSN ya cargados en tandas anteriores citando fichas, y un
eventual pedido de autorización al creador del directorio, quedan anotados
como decisión abierta de la DH (no frenan esta tanda: no se copia ninguna
coordenada del directorio).

## Fuentes y licencias

| Fuente | Licencia | Uso en la red |
| --- | --- | --- |
| API Georef (datos.gob.ar, BAHRA/INDEC/IGN) | CC BY 4.0 Ar | base territorial ya cargada; no se re-procesa |
| Wikipedia (es) | CC BY-SA | tanda 1: las 13 coordenadas verificadas una por una |
| GEOSanJuan | T&C: solo uso particular con cita | referencia documentada, sin datos |
| OpenStreetMap / Wikidata | ODbL / CC0 | bloqueados desde el entorno de armado; vías futuras |

## Tanda 1: 13 puntos (migración `20261225210000_puntos_referencia`, seed `seed-puntos-referencia-t1.sql`)

| key | Punto | Tipo | Departamento | Lat | Lng | Fuente |
| --- | --- | --- | --- | --- | --- | --- |
| pr_capital_plaza_25_de_mayo | Plaza 25 de Mayo | espacio_verde | capital | -31.536944 | -68.525000 | [Wikipedia](https://es.wikipedia.org/wiki/Plaza_25_de_Mayo_(San_Juan)) |
| pr_capital_parque_de_mayo | Parque de Mayo | espacio_verde | capital | -31.533056 | -68.540833 | [Wikipedia](https://es.wikipedia.org/wiki/Parque_de_Mayo_(San_Juan)) |
| pr_capital_centro_civico | Centro cívico de San Juan | organismo_publico | capital | -31.536667 | -68.537500 | [Wikipedia](https://es.wikipedia.org/wiki/Centro_C%C3%ADvico_de_San_Juan) |
| pr_capital_hospital_rawson | Hospital Dr. Guillermo Rawson | salud | capital | -31.539444 | -68.513056 | [Wikipedia](https://es.wikipedia.org/wiki/Hospital_Rawson) |
| pr_capital_hospital_marcial_quiroga | Hospital Marcial Quiroga | salud | rivadavia | -31.530000 | -68.595833 | [Wikipedia](https://es.wikipedia.org/wiki/Hospital_Marcial_Quiroga) |
| pr_ullum_represa_ullum | Represa Ullum | energia | ullum | -31.466667 | -68.666667 | [Wikipedia](https://es.wikipedia.org/wiki/Embalse_Quebrada_de_Ullum) |
| pr_valle_fertil_ischigualasto | Parque provincial Ischigualasto | area_protegida | valle_fertil | -30.116667 | -67.911944 | [Wikipedia](https://es.wikipedia.org/wiki/Ischigualasto) |
| pr_jachal_embalse_cuesta_del_viento | Embalse Cuesta del Viento | energia | iglesia | -30.183333 | -69.066667 | [Wikipedia](https://es.wikipedia.org/wiki/Embalse_Cuesta_del_Viento) |
| pr_calingasta_casleo | Complejo astronómico El Leoncito | ciencia | calingasta | -31.798611 | -69.295556 | [Wikipedia](https://es.wikipedia.org/wiki/Complejo_Astron%C3%B3mico_El_Leoncito) |
| pr_calingasta_cerro_mercedario | Cerro Mercedario | accidente_geografico | calingasta | -31.978889 | -70.112778 | [Wikipedia](https://es.wikipedia.org/wiki/Cerro_Mercedario) |
| pr_zonda_quebrada_de_zonda | Quebrada de Zonda | accidente_geografico | zonda | -31.555833 | -68.692778 | [Wikipedia](https://es.wikipedia.org/wiki/Quebrada_de_Zonda) |
| pr_caucete_oratorio_difunta_correa | Oratorio de la Difunta Correa | culto | caucete | -31.735000 | -67.981667 | [Wikipedia](https://es.wikipedia.org/wiki/Oratorio_de_la_Difunta_Correa) |
| pr_caucete_vallecito | Vallecito (santuario) | culto | caucete | -31.738611 | -67.987222 | [Wikipedia](https://es.wikipedia.org/wiki/Vallecito) |

Doble pertenencia declarada en `nota`: Ischigualasto (Valle Fértil e
Iglesia) y Quebrada de Zonda (Zonda y Rivadavia), según los artículos citados.

**Corrección del 26-dic-2026.** Comparados con los límites departamentales del
IGN, dos puntos tenían mal el departamento: el Hospital Marcial Quiroga está en
Rivadavia (a 2,6 km de Capital) y el Embalse Cuesta del Viento, en Iglesia. Las
coordenadas y las `key` no cambian. El punto de la Quebrada de Zonda cae en
Rivadavia, a unos 600 m del límite: queda en Zonda, con la doble pertenencia ya
declarada, hasta que alguien lo confirme.

## Los 19 departamentos no van en esta tabla

Ya tienen centro oficial ratificado (WP-0.12, `seed-centros-departamentos.sql`):
la red no pisa los puntos de los nodos.

## Tanda 2 (declarada, sin coordenada verificada todavía)

Aeropuerto Internacional de San Juan (Las Chacritas, 9 de Julio), Represa
Punta Negra, Represa Los Caracoles, Universidad Nacional de San Juan,
Universidad Católica de Cuyo, Estadio del Bicentenario, Estadio Aldo
Cantoni, Termas de Pismanta, Teatro del Bicentenario, Casa de Gobierno,
Convento de Santo Domingo, museo/bodega Santiago Graffigna. Los artículos
existen pero no exponen la línea de coordenadas, o el punto no tiene
artículo: sin coordenada verificada no va (R15/ADR-036).

## GEOSanJuan como referencia documentada (conteos del 25-dic-2026)

Hoja de ruta para tandas futuras por categoría (listados públicos):

- [Plazas, Parques y Paseos](https://sanjuan.geodestinos.ar/cat/espacios-verdes) (191)
- [Hospitales / Atención de la Salud](https://sanjuan.geodestinos.ar/cat/salud) (157)
- [Escuelas / Establecimientos Educativos](https://sanjuan.geodestinos.ar/cat/educacion) (967)
- [Iglesias / Lugares de culto](https://sanjuan.geodestinos.ar/cat/religion) (356)
- [Museos](https://sanjuan.geodestinos.ar/cat/museos) (24), [Bibliotecas](https://sanjuan.geodestinos.ar/cat/bibliotecas) (18)
- [Diques, Embalses y Represas](https://sanjuan.geodestinos.ar/cat/diques-embalses-y-represas) (16)
- [Cines y Teatros](https://sanjuan.geodestinos.ar/cat/cines-y-teatros) (14), [Astronomía](https://sanjuan.geodestinos.ar/cat/astronomia) (7), [Aeropuertos y Aeroclubes](https://sanjuan.geodestinos.ar/cat/aeropuertos-y-aeroclubes) (10)
- [Organismos y Servicios Públicos](https://sanjuan.geodestinos.ar/cat/organismos-y-servicios-publicos) (386), [Deportes / Clubes](https://sanjuan.geodestinos.ar/cat/deportes-clubes) (233)
- [Índice de categorías](https://sanjuan.geodestinos.ar/cat/): Lugares Históricos (14), Esculturas y Monumentos (10), Áreas Protegidas (6), Estaciones de Ferrocarril (2), Puentes y vados (3), Accidentes/Puntos Geográficos (3)

La categoría Barrios, Edificios y Consorcios (1.682 fichas) ya está cargada
(tandas GSN del 15/12 y 16/12) y no se re-procesa.

## Reglas de esta red

1. Coordenadas solo de fuentes libres, verificadas una por una, en vivo.
   6 decimales, patrón del catálogo.
2. R15 por fila: `external_source`, `external_id` y `fuente_url` obligatorios.
3. ADR-036: nada se declara oficial si no lo es; sin punto verificado, no va.
4. Sin sellos nuevos hasta que una pantalla o API lea la tabla (patrón
   `seed-subnodos-puntos-geosanjuan.sql`).
5. Idempotencia: `ON CONFLICT (key) DO NOTHING`; el seed se re-ejecuta sin
   duplicar (test real).
