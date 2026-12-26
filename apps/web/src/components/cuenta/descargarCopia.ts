import { clienteCuenta } from './clienteCuenta';

/** Baja la copia con el día en el nombre: el código de cuenta no queda en la carpeta de descargas. */
export async function descargarCopia(): Promise<void> {
  const datos = await clienteCuenta.exportarDatos();
  const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `delocalsoy-mis-datos-${new Date().toLocaleDateString('sv-SE')}.json`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}
