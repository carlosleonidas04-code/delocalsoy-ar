export function getMapsApiKey(): string | undefined {
  return process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY;
}

export interface TransientFrameResult {
  mimeType: string;
  base64Data: string;
}

export async function fetchTransientStreetViewFrame(opts: {
  lat?: number;
  lng?: number;
  panoId?: string;
  heading: number;
  pitch: number;
  fov: number;
  mapsKey: string;
}): Promise<TransientFrameResult | null> {
  const url = new URL('https://maps.googleapis.com/maps/api/streetview');
  url.searchParams.append('size', '640x400');
  if (opts.panoId) {
    url.searchParams.append('pano', opts.panoId);
  } else if (opts.lat !== undefined && opts.lng !== undefined) {
    url.searchParams.append('location', `${opts.lat},${opts.lng}`);
  } else {
    return null;
  }
  url.searchParams.append('heading', String(Math.max(0, Math.min(360, opts.heading))));
  url.searchParams.append('pitch', String(Math.max(-90, Math.min(90, opts.pitch))));
  url.searchParams.append('fov', String(Math.max(10, Math.min(120, opts.fov))));
  url.searchParams.append('return_error_code', 'true');
  url.searchParams.append('key', opts.mapsKey);
  url.searchParams.append('solution_id', 'gmp_mcp_codeassist_v1_aistudio');

  const response = await fetch(url.toString(), {
    headers: {
      'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
    },
  });

  if (response.status === 429) {
    throw new Error('GMP_QUOTA_EXCEEDED');
  }
  if (!response.ok) {
    return null;
  }

  const contentType = response.headers.get('content-type') || 'image/jpeg';
  if (!contentType.startsWith('image/')) {
    return null;
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  return {
    mimeType: contentType,
    base64Data: buffer.toString('base64'),
  };
}

export function parseDataUrlImage(dataUrl?: string): TransientFrameResult | null {
  if (!dataUrl) return null;
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  return {
    mimeType: match[1],
    base64Data: match[2],
  };
}
