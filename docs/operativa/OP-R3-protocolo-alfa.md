# Protocolo de la prueba alfa OP-R3 (una página)

Issue #729, ratificado por la DH el 1-dic-2026. Parte de la épica OPERATIVA #724 (go/no-go 30/12/2026).

## Participantes

P1 (Valle de Iglesia) · P2 (Caucete) · P3 (Capital). En el registro se usa solo P1–P3, nunca el nombre (anti-PII, Ley 25.326 / ADR-027).

## Antes de empezar (lo prepara la DH)

- Un entorno con la API real accesible desde el celular (un Codespaces público alcanza para la primera ronda). Probar el enlace desde un celular antes del día. Cómo se arma, paso a paso: `.devcontainer/alfa/LEEME.md`.
- Celular Android de gama media y datos móviles, no wifi. Si la persona usa el suyo, mejor.
- Cuentas nuevas: cada persona crea la suya en la tarea 1. No se les da usuario.
- Quien observa no ayuda, no señala con el dedo y no explica. Solo mira y anota.

## Cómo se explica (30 segundos, oral)

"Estamos probando la aplicación, no a vos. Si algo no se entiende, el problema es de la aplicación. Voy a anotar cuánto tardás y dónde dudás, sin tu nombre. Podés parar cuando quieras. ¿Te parece bien?" Se registra solo si dice que sí (consentimiento oral).

## Las tres tareas (se las leen una por una)

1. **Crear cuenta y declarar residencia.** "Creá una cuenta y decí en qué zona vivís."
2. **Reportar con ubicación.** "Hay un problema cerca tuyo (una luz apagada, una vereda rota, un bache). Reportalo y marcá dónde está." Cada persona elige un problema real de su zona: P1 uno de camino o ruta en Iglesia, P2 uno de Caucete, P3 uno de Capital.
3. **Ver el estado.** "Fijate en qué estado quedó lo que reportaste." Se espera que vean "Recibido".
4. Solo si hay un acreditado presente: relevamiento de drenaje.

## Qué se anota por persona y tarea

¿Completó sin ayuda? (sí / no) · tiempo en minutos · dónde se trabó (pantalla y qué dijo o hizo).
Si se le ayudó, la tarea cuenta como NO completada.

## Cómo se clasifica cada hallazgo

- **Bloquea:** no pudo seguir o terminó mal sin darse cuenta. Abre su propio issue.
- **Molesta:** lo logró pero dudó, se equivocó o se quejó.
- **Cosmético:** lo notó pero no cambió lo que hizo.

## Qué mirar con atención (riesgos conocidos, sin comprobar)

- Que "un extraño no vea ninguna sigla de ingeniería".
- Que la barra de destinos entre en el ancho del celular (en especial "Preguntar").
- Que el mapa permita elegir un punto público sin sentirse obligado a marcar su casa.
- Que la sesión no se cierre en el medio (el token dura 15 minutos).
- Que el límite de pedidos por minuto no corte a alguien que reintenta.
- Que se entienda qué significa "Recibido" y que el reporte no desapareció.

## Aceptación (de #729)

- Al menos 2 de 3 completan cada tarea sin ayuda.
- 0 hallazgos "bloquea" abiertos al 30/12.
- El resultado se registra como EV (lo asigna el PR de registro, próxima libre EV-210).

## Calendario sugerido

- Hasta el 14/12: confirmar el entorno y que las pantallas del lote P0 están en main.
- 15 al 18/12: primera ronda, una persona por día o las tres en un mismo día.
- 19 al 23/12: corregir los "bloquea".
- 24 al 29/12: segunda ronda corta solo de lo corregido.
- 30/12: go/no-go.

## Registro (copiar una fila por persona y tarea)

| Persona | Tarea | ¿Completó sin ayuda? | Minutos | Dónde se trabó | Clasificación |
|---|---|---|---|---|---|
| P1 | 1 | | | | |
