/**
 * Un dato cargado por una persona solo se vuelve enlace si abre una página.
 * El resto (`javascript:`, `data:`) puede ejecutar código con la sesión de quien
 * lo toca. El servidor ya no los acepta; esto cubre lo guardado de antes.
 */
export const enlaceWeb = (url: string | null | undefined): string | undefined =>
  url != null && /^https?:\/\/[^\s]+$/i.test(url.trim()) ? url.trim() : undefined;
