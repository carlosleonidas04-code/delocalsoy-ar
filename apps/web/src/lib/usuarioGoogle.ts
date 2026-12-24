/**
 * La parte de la cuenta de Google que leen los paneles que la usaban. La sesión
 * de Google está deshabilitada (decisión DH 2026-11-03), así que nunca hay una;
 * el tipo reemplaza al del paquete firebase, que ya no se instala.
 */
export interface User {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}
