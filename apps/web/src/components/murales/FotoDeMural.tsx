/** La foto de un mural: la que ve cualquiera va como una imagen; la que no, se pide con la cuenta (WP-3.10). */
import { useEffect, useState } from 'react';
import { conPermiso } from '../../lib/gestion';
import './murales.css';

const camino = (id: string, medida: 400 | 1200): string => `/api/fotos/${encodeURIComponent(id)}/${medida}`;

export function FotoDeMural({ id, donde, chica = false }: { id: string; donde: string; chica?: boolean }) {
  return (
    <img
      className={chica ? 'mural-foto mural-foto--chica' : 'mural-foto'}
      src={camino(id, chica ? 400 : 1200)}
      {...(chica ? { loading: 'lazy' as const } : { srcSet: `${camino(id, 400)} 400w, ${camino(id, 1200)} 1200w`, sizes: '(max-width: 720px) 100vw, 680px' })}
      // En la lista el nombre y la calle ya están escritos al lado.
      alt={chica ? '' : `El mural de ${donde}`}
    />
  );
}

export function FotoConPermiso({ id, que }: { id: string; que: string }) {
  const [url, setUrl] = useState<string | 'falla' | null>(null);
  useEffect(() => {
    let vivo = true;
    let hecha: string | null = null;
    setUrl(null);
    fetch(camino(id, 1200), { headers: conPermiso() })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error('foto'))))
      .then(
        (foto) => {
          if (!vivo) return;
          hecha = URL.createObjectURL(foto);
          setUrl(hecha);
        },
        () => vivo && setUrl('falla'),
      );
    return () => {
      vivo = false;
      if (hecha !== null) URL.revokeObjectURL(hecha);
    };
  }, [id]);
  if (url === null) return <p role="status">Abriendo la foto…</p>;
  return url === 'falla' ? <p>No pudimos abrir {que}.</p> : <img className="mural-foto" src={url} alt={que} />;
}
