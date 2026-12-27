/** Un número de emergencia: va escrito y se puede tocar para llamar (WP-2.17). */
export function Telefono({ numero }: { numero: '911' | '100' | '144' }) {
  return (
    <a className="telefono" href={`tel:${numero}`}>
      {numero}
    </a>
  );
}
