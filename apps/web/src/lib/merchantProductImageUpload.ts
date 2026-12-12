/**
 * Carga y optimización directa de fotografías de productos desde galería o cámara
 * del dispositivo — DELocalSoy.AR.
 *
 * Redimensiona y recomprime mediante canvas eliminando metadatos de la cámara.
 * Intenta subir al servidor (/api/merchant-products/photos) y, si la ruta aún no
 * está habilitada en esta instancia, conserva la vista optimizada en el dispositivo
 * declarándolo honestamente.
 */

export interface UploadedProductPhotoResult {
  id: string;
  url: string;
  bytes: number;
  mime: string;
  storageMode: 'server' | 'local_device';
}

const ALLOWED_INPUT_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const MAX_DIMENSION = 960;
const MAX_SERVER_BYTES = 880 * 1024;
const MAX_LOCAL_DRAFT_BYTES = 280 * 1024;

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No pudimos leer esa imagen desde tu dispositivo.'));
    };
    img.src = objectUrl;
  });
}

export async function compressDeviceImageToDataUrl(
  file: File,
  maxBytes: number = MAX_SERVER_BYTES
): Promise<{ dataUrl: string; bytes: number; mime: string }> {
  if (file.type && !ALLOWED_INPUT_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Elegí una fotografía JPG, PNG o WebP válida.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('La foto seleccionada supera los 15 MB. Elegí una imagen más liviana.');
  }

  const img = await loadImageElement(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;
  if (!srcWidth || !srcHeight) {
    throw new Error('La fotografía seleccionada no tiene dimensiones válidas.');
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(srcWidth, srcHeight));
  const targetWidth = Math.max(1, Math.round(srcWidth * scale));
  const targetHeight = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Tu navegador no pudo preparar la fotografía para guardarla.');
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const attempts: Array<{ mime: string; quality: number }> = [
    { mime: 'image/webp', quality: 0.82 },
    { mime: 'image/webp', quality: 0.68 },
    { mime: 'image/jpeg', quality: 0.8 },
    { mime: 'image/jpeg', quality: 0.65 },
    { mime: 'image/jpeg', quality: 0.5 },
  ];

  for (const attempt of attempts) {
    const dataUrl = canvas.toDataURL(attempt.mime, attempt.quality);
    if (!dataUrl.startsWith(`data:${attempt.mime};base64,`)) {
      continue;
    }
    const base64Len = dataUrl.split(',')[1]?.length ?? 0;
    const approxBytes = Math.ceil((base64Len * 3) / 4);
    if (approxBytes <= maxBytes) {
      return { dataUrl, bytes: approxBytes, mime: attempt.mime };
    }
  }

  throw new Error(
    'La fotografía sigue siendo demasiado pesada tras optimizarla. Probá con otra toma.'
  );
}

export async function uploadProductPhotoFromDevice(
  file: File,
  token: string | null
): Promise<UploadedProductPhotoResult> {
  const compressed = await compressDeviceImageToDataUrl(file, MAX_SERVER_BYTES);

  if (token) {
    try {
      const response = await fetch('/api/merchant-products/photos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ dataUrl: compressed.dataUrl }),
      });

      if (response.ok) {
        const json = (await response.json().catch(() => ({}))) as {
          id?: string;
          url?: string;
          bytes?: number;
          mime?: string;
        };
        if (json.url && json.id) {
          return {
            id: json.id,
            url: json.url,
            bytes: Number(json.bytes ?? compressed.bytes),
            mime: String(json.mime ?? compressed.mime),
            storageMode: 'server',
          };
        }
      } else if (response.status !== 404 && response.status !== 501) {
        const errJson = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'No se pudo guardar la fotografía en el servidor.');
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('servidor')) {
        throw err;
      }
      // Si el servidor de fotos todavía no está montado, se conserva versión compacta local
    }
  }

  const localCompact =
    compressed.bytes <= MAX_LOCAL_DRAFT_BYTES
      ? compressed
      : await compressDeviceImageToDataUrl(file, MAX_LOCAL_DRAFT_BYTES);

  return {
    id: `foto-loc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    url: localCompact.dataUrl,
    bytes: localCompact.bytes,
    mime: localCompact.mime,
    storageMode: 'local_device',
  };
}

export async function deleteUploadedProductPhoto(
  photoUrl: string,
  token: string | null
): Promise<void> {
  if (!token || !photoUrl.startsWith('/api/merchant-products/photos/')) {
    return;
  }
  const filename = photoUrl.split('/').pop();
  if (!filename) return;
  try {
    await fetch(`/api/merchant-products/photos/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // Limpieza no bloqueante
  }
}
