import type { Carta } from '@delocalsoy/correo';

/** Lo que dice cada correo (8.2). Nunca el nombre de la persona, ni nada que no sepa quien lo abre. */
const PIE = '\n\nDELocalSoy.AR\nNunca te pedimos la contraseña ni un código por correo, por teléfono ni por mensaje.\nEste correo se manda solo: nadie lee las respuestas.';
const carta = (asunto: string, ...parrafos: string[]): Omit<Carta, 'para'> => ({ asunto, texto: parrafos.join('\n\n') + PIE });

export const cartas = {
  contrasena: (enlace: string) =>
    carta(
      'Elegí una contraseña nueva',
      'Alguien pidió cambiar la contraseña de tu cuenta. Si fuiste vos, abrí este enlace:',
      enlace,
      'Sirve una sola vez y vence en 1 hora. Si pediste más de uno, usá el último.',
      'Si no fuiste vos, no hagas nada: tu contraseña sigue igual.',
    ),
  /** Pidió recuperarla y nunca confirmó el correo. */
  sinConfirmar: (sitio: string) =>
    carta(
      'No podemos cambiar tu contraseña por correo',
      'Alguien pidió cambiar la contraseña de una cuenta hecha con este correo. Como el correo nunca se confirmó, no sabemos si la cuenta es tuya y no la podemos abrir por acá.',
      'Si te acordás de la contraseña, entrá y confirmá el correo desde «Mi cuenta»:',
      `${sitio}/#/mi`,
      'Si no hiciste ninguna cuenta, no hace falta que hagas nada.',
    ),
  confirmar: (enlace: string) =>
    carta(
      'Confirmá tu correo',
      'Con este correo se hizo una cuenta en DELocalSoy.AR. Si es tuya, abrí este enlace y tocá «Confirmar mi correo»:',
      enlace,
      'Sirve una sola vez y vence en 3 días. Con el correo confirmado podés recuperar la contraseña si un día la perdés.',
      'Si no hiciste ninguna cuenta, no abras el enlace.',
    ),
  cambiar: (enlace: string) =>
    carta('Confirmá tu correo nuevo', 'Pediste que tu cuenta use este correo. Para cambiarlo, abrí este enlace y tocá «Usar este correo»:', enlace, 'Sirve una sola vez y vence en 1 día. Hasta entonces, seguís entrando con el de antes.', 'Si no fuiste vos, no toques nada: la cuenta sigue con el correo de antes.'),
  /** El correo nuevo ya es de otra cuenta. Lo sabe solo quien abre ese correo. */
  yaTieneCuenta: () =>
    carta('Este correo ya tiene una cuenta', 'Alguien pidió usar este correo en otra cuenta. No se puede, porque ya hay una hecha con él.', 'Si fuiste vos, usá otro correo o entrá con la cuenta que ya tenés. Si no fuiste vos, no hace falta que hagas nada.'),
  avisoCambio: (sitio: string) =>
    carta(
      'Pidieron cambiar el correo de tu cuenta',
      'Alguien entró a tu cuenta y pidió que use otro correo. Si fuiste vos, no hace falta que hagas nada.',
      'Si no fuiste vos, cambiá tu contraseña ahora. Eso frena el cambio y cierra todas las sesiones:',
      `${sitio}/#/recuperar`,
      'Hacelo enseguida. Cuando acepten el cambio desde el otro correo, con este ya no se puede recuperar la cuenta.',
    ),
  noFuiYo: (enlace: string) =>
    carta(
      'Pidieron sacar el segundo paso de tu cuenta',
      'Alguien que sabe tu contraseña dice que perdió el teléfono y los códigos de repuesto, y pidió entrar sin ellos. En 24 horas se lo podemos sacar.',
      'Si no fuiste vos, abrí este enlace ahora y tocá «No fui yo». Se cancela:',
      enlace,
      'Si fuiste vos, no hace falta que hagas nada: te avisamos cuando puedas entrar.',
    ),
  sinSegundoPaso: (sitio: string) =>
    carta(
      'Ya podés entrar con tu contraseña',
      'Sacamos el segundo paso de tu cuenta y cerramos todas las sesiones. Entrá con tu contraseña y activalo de nuevo desde «Mi cuenta»:',
      `${sitio}/#/mi/segundo-paso`,
      'Si no lo pediste vos, cambiá tu contraseña ahora:',
      `${sitio}/#/recuperar`,
    ),
  noComprobado: () =>
    carta('No pudimos comprobar que la cuenta es tuya', 'Pediste entrar sin el segundo paso. No pudimos comprobar que la cuenta es tuya, así que no cambiamos nada.', 'Podés pedirlo de nuevo desde Ingresar.'),
  avisoContrasena: (sitio: string) =>
    carta('Tu contraseña cambió', 'La contraseña de tu cuenta cambió recién. Si fuiste vos, no hace falta que hagas nada.', 'Si no fuiste vos, pedí una nueva ahora:', `${sitio}/#/recuperar`),
};
