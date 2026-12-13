/**
 * Privacidad de fotos del Mercado de Proximidad (D-MK-7 / MP-5):
 * La carga de fotografías permanece deshabilitada en v1 hasta contar con
 * borrado automático de metadatos de ubicación en el servidor (v1.1).
 * Se retiró toda referencia al endpoint paralelo retirado (D-MK-1).
 */

export const FOTO_PAUSADA_EXIF_MSG =
  'Carga de fotos pausada en v1 hasta contar con eliminación automática de ubicación y metadatos en el servidor.';

export async function uploadProductPhotoFromDevice(): Promise<{
  ok: false;
  error: string;
}> {
  return { ok: false, error: FOTO_PAUSADA_EXIF_MSG };
}
