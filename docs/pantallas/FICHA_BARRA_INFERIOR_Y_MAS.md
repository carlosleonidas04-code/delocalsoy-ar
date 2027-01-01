# Ficha: la barra de abajo y «Más»

Estado: PROPUESTA. La forma de la barra la eligió la DH en el hilo el 1-ene-2027 (19:13, «Reportar al centro») y a las 19:18 pidió «armar y adelantar mercado en la barra inferior y más reordenado también, dejémoslo como si estuviera en pleno funcionamiento» (transcripto con la ortografía corregida). Las ocho reglas del §2 esperan su firma. Nada de esto está programado.

Lienzo: https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP (versión 1798842730-46a6). La barra está en las 435 pantallas. «Más» se abre con `#artboard-ola2-mas`.

## 1. Por qué cambia

- Hoy la barra es Inicio · Mapa · Preguntar · Más · Portal. En el código es solo texto y mide 45 px (main 65d8623, medido a 390 px).
- El mercado, con 178 de las 435 pantallas del lienzo, era la fila 10 de las 40 de «Más».
- Dos de los cinco lugares eran para leer (Preguntar y Portal), y ninguno para hacer.

## 2. Reglas

1. **D-BN-1.** La barra es **Mi lugar · Mapa · Reportar · Mercado · Más**, en ese orden, igual en todas las pantallas y sin cifras ni avisos encima. Reemplaza las opciones A y B de la D-AR-7.
2. **D-BN-2.** Reportar va al centro, redondo y más grande, y sale de la cabecera. Es una acción, no un destino por encima de los demás: los otros cuatro botones siguen iguales entre sí. Reemplaza lo resuelto en el #945 y el #950.
3. **D-BN-3.** Portal deja de ser el quinto botón y pasa a «Más», en «Entender». Reemplaza el veredicto del 11-dic-2026.
4. **D-BN-4.** Preguntar deja la barra y pasa a «Más», en «Mejorar tu lugar». Reemplaza el mismo veredicto del 11-dic-2026, que lo tenía como uno de los cinco.
5. **D-BN-5.** Mercado está en la barra desde el primer día en que la barra nueva se vea, también donde las compras no abrieron. Es una excepción a la regla de `docs/DOMINIOS.md` (un módulo entra a la navegación solo con sus columnas cerradas), solo para Mercado, y termina sola cuando Mercado cierre sus columnas. **La barra nueva no sale hasta que la portada del mercado (5.10) esté programada**: hoy `#/mercado` no existe. Qué muestra esa portada:
   - Donde las compras no abrieron: la portada y las vidrieras se miran igual, con «Las compras en {lugar} todavía no abrieron» arriba, y no se puede pedir. La especificación del 5.10 (§6) ya pone esa frase en la página de cada comercio; esta regla la suma a la portada.
   - Donde no hay ningún comercio cargado: «Todavía no hay nada en la vidriera.», «No quiere decir que no se venda ni se haga nada: nadie lo cargó todavía.» y el botón «Sumar un comercio o un oficio», como ya dice `FICHAS_PANTALLAS_MERCADO.md`.
6. **D-BN-6.** «Más» se ordena por lo que la persona quiere hacer, no por planos: buscar; mejorar tu lugar; cuidarnos y aprender; comprar y vender; lo tuyo; entender; si tenés un rol. Reemplaza el orden del WP-2.15.
7. **D-BN-7.** Una fila de «Más» aparece recién cuando su pantalla está programada. Sigue como estaba.
8. **D-BN-8.** El código no se toca hasta el go/no-go del 31-ene-2027. Sigue como estaba. Se programa después, cuando también esté la portada del mercado (D-BN-5), en un solo PR.

**Lo que se cambia al firmar.** Seis reglas ya firmadas: las opciones de la D-AR-7 (D-BN-1), Reportar en la cabecera (D-BN-2), Portal en la barra (D-BN-3), Preguntar en la barra (D-BN-4), la entrada a la navegación de `docs/DOMINIOS.md` (D-BN-5) y el orden de «Más» (D-BN-6).

**La prueba con personas.** La D-AR-7 dejaba la barra con Mercado como una hipótesis, a probar con personas después del go y antes de decidir. Con esta ficha se decide antes de esa prueba. Lo que queda es mirarla con vecinos en la primera beta en que salga, y volver a decidir si no la entienden.

## 3. Qué botón queda marcado

| Botón | Pantallas |
|---|---|
| Mi lugar | La portada del lugar, las cinco preguntas, el detalle de un reporte y los murales |
| Mapa | El mapa, la lista y la comparación de lugares, y la planificación |
| Reportar | Los tres pasos de reportar |
| Mercado | Comprar, vender, repartir, alojarse, ferias, inmuebles y turismo |
| Más | Cuidados, apoyos, horas, voluntariado, lo social, trabajo y estudio, organizaciones, decidir juntos, «Mis murales», cuenta, contraseña y correo, roles, Preguntar y Portal |

Qué sigue igual que en `main` (`navegacionIA.ts`, `destinoEnBarra`) y qué cambia:

- **Igual:** la ficha del lugar con sus preguntas, el reporte y los murales marcan el primer botón, que hoy se llama Inicio. Pasar de una pregunta a otra no cambia el botón, tampoco en «Qué circula». Recuperar la contraseña y el correo marcan Más.
- **Cambia:** lo del mercado que hoy marca Más («Mi comercio», ofertas, promociones, datos de quien vende) pasa a marcar Mercado. El Portal y sus pantallas, y Preguntar, pasan a marcar Más. Reportar marca su propio botón. Lo que es de quien modera («Comprobar titulares», «Ofertas frenadas») sigue en Más.
- **Ingresar y crear la cuenta** se abren hoy adentro de otra pantalla y queda marcado el botón de esa pantalla. En el dibujo van solas y no marcan ninguno.

## 4. Cómo se ve

- Cada botón tiene dibujo y nombre. El marcado lleva una pastilla de color detrás del dibujo y el nombre en negrita: no depende solo del color. Lleva `aria-current="page"`.
- La barra mide 72 px y cada botón ocupa todo ese alto. Reportar mide 56 px y sobresale 24 px.
- Lo último de cada pantalla deja aire para que Reportar no lo tape. La fila «Botón de arrepentimiento» mide 72 px, con el texto en la parte de arriba.
- Letra de 14 px. Con la letra agrandada desde «Cómo se ve», entra hasta 19 px en 360 px de ancho y hasta 16 px en 320 px (medición aproximada en el dibujo; repetirla en el código).
- Contraste medido: nombres sin marcar 10.79 a 1; dibujo sobre la pastilla 12.6 a 1.

## 5. «Más»: textos, en orden

Están las 40 filas de antes y se suman Preguntar y Portal. «Relevamiento» pasa a llamarse «Planificación del lugar», que es el título de su pantalla. La fila 42, «Botón de arrepentimiento», sigue al pie de la pantalla.

Esas 40 filas son las del dibujo. En el programa (`masIndice.ts`) hay tres más con otro nombre, y ninguna se pierde:

| Fila de hoy | A dónde va |
|---|---|
| Comercios | A «Mercado», que muestra los comercios del lugar |
| Ofertas | A «Mercado», que muestra lo que venden |
| Ofrecer un producto de un lugar | Queda en «Si vendés o repartís», con el mismo nombre, después de «Mi comercio». No está en el dibujo ni en la lista de abajo |

```text
Más
[ Buscar en toda la plataforma ] → ola2-buscar
Mejorar tu lugar
[ Planificación del lugar ] → ola4-hub
  Veredas, luz, sombra, agua y cómo cambiarlos
[ Decidir juntos ] → decidir-temas
  Temas, asambleas y acuerdos
[ Mis reportes ] → ola2-micuenta
  En qué quedó lo que contaste
[ Preguntar ] → preg-1-preguntar
  Respuestas sobre tu lugar, con la fuente
[ Información de Caucete ] → ola3-milugar
  Qué hay, qué pasa y quién lo cuida
Cuidarnos y aprender
[ Lo social en tu lugar ] → soc-inicio
[ Cuidados ] → ola5-cuidados
[ Voluntariado ] → ola5-voluntariado
[ Dar y reusar ] → ola5-dar
[ Mis horas ] → ola5-mishoras
[ Trabajo y estudio ] → est-inicio
[ Organizaciones ] → org-lista
[ Mi organización ] → org-panel
Comprar y vender
[ Mercado ] → ola5-mercado
[ Qué circula en tu lugar ] → ola5-circula
[ Ferias ] → ola5-ferias
[ Dónde quedarse ] → ola5-alojamientos
[ Comprar entre varios ] → ola5-compras
[ Pedidos de instituciones ] → ola5-instituciones
Lo que comprás
[ Mis pedidos ] → ola5-mispedidos
[ Mi lista ] → ola5-lista
[ Comercios que sigo ] → ola5-sigo
  Sus promociones y ofertas nuevas
[ Cómo me gusta comprar ] → ola5-preferencias
  Lo que usa la vidriera para vos
Si vendés o repartís
[ Mi comercio ] → ola5-micomercio
[ Repartir para un comercio ] → ola5-entrarreparto
[ Mis repartos ] → ola5-misrepartos
  Los comercios para los que repartís
Lo tuyo
[ Mi cuenta ] → ola2-micuenta
[ Avisos para mí ] → ola2-avisos
[ Lo que me importa ] → vec-importa
  Temas y lugares que seguís
[ Avisos de lo que sigo ] → vec-avisos
  Reportes, propuestas e ideas
[ Mis murales ] → mur-mio
[ Cómo se ve ] → ola2-accesibilidad
Entender
[ Portal ] → portal-inicio
  Qué es DELocalSoy y qué cubre
[ Recorrido por los nodos ] → ola3-donde
  Del país a tu barrio
[ Datos abiertos ] → ola2-datos
[ Libro de sellos ] → ola2-sellos
[ Ayuda ] → ola2-ayuda
[ Privacidad y condiciones ] → ola2-privacidad
Si tenés un rol
[ Gestión (solo con rol) ] → ola2-gestion-lista
[ Herramientas por rol ] → rol-inicio
```

## 6. Aceptación

- La barra es la misma en todas las pantallas y en los dos temas.
- Reportar se puede tocar con una mano en 320, 360 y 390 px, y no tapa ningún botón ni texto al llegar al final de la pantalla.
- El orden del teclado es el que se ve. El foco se ve sobre Reportar.
- Los enlaces viejos siguen abriendo: `#inicio` (Mi lugar), `#portal`, `#preguntar`, `#mi-comercio` y `#productos-comercio` (Mi comercio), y `#mercado-proximidad` (los comercios del mercado).
- Pasar entre las cinco preguntas del lugar no cambia el botón marcado.
- Mercado nunca abre una pantalla vacía: en un lugar sin abrir y en uno sin comercios se ven los textos de la D-BN-5.
- Ninguna fila de «Más» lleva a una pantalla vacía.

## 7. Qué toca al programarla

`apps/web/src/components/NavDestinos.tsx`, `lib/navegacionIA.ts`, `components/TopBarHeader.tsx`, `lib/masIndice.ts`, `styles.css` y `styles/como-se-ve.css`, con sus pruebas y los recorridos que tocan Reportar en la cabecera o Portal en la barra. El número de paquete lo pone el plan de lanzamiento.
