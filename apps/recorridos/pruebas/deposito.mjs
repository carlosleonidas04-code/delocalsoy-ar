// Un depósito de fotos de mentira, en la memoria: compilada, la API no acepta una carpeta.
import { createServer } from 'node:http';

const guardado = new Map();
createServer(async (pedido, respuesta) => {
  const cual = new URL(pedido.url, 'http://deposito').pathname;
  if (pedido.method === 'PUT') {
    const partes = [];
    for await (const parte of pedido) partes.push(parte);
    guardado.set(cual, Buffer.concat(partes));
    respuesta.end();
  } else if (pedido.method === 'DELETE') {
    guardado.delete(cual);
    respuesta.writeHead(204).end();
  } else if (guardado.has(cual)) {
    respuesta.end(guardado.get(cual));
  } else {
    // La lista vacía alcanza: el worker no encuentra nada suelto para borrar.
    respuesta.writeHead(cual.split('/').length > 2 ? 404 : 200, { 'Content-Type': 'application/xml' }).end('<ListBucketResult></ListBucketResult>');
  }
}).listen(Number(process.argv[2]), '127.0.0.1', () => console.log('deposito_listo'));
