import { Router, type Request, type Response } from 'express';
import { aXml, leerFiltro, leerJurisdiccion, leerPedido, leerPedidos, leerServicios, PedidoInvalido } from '../lib/georeport.js';

/**
 * WP-3.6 (ola 3, D-AR-11): los reportes públicos de la Capital en el formato
 * abierto Open311 GeoReport v2, de solo lectura. Contesta como pide el estándar
 * y no con el sobre `{ success, data }` del resto de la API.
 */
const router: Router = Router();

function contestar(res: Response, formato: string, raiz: string, elemento: string, filas: readonly object[]): void {
  if (formato === 'xml') res.type('text/xml; charset=utf-8').send(aXml(raiz, elemento, filas));
  else res.json(filas);
}

const ruta =
  (raiz: string, elemento: string, leer: (req: Request) => Promise<readonly object[]>) =>
  async (req: Request, res: Response): Promise<void> => {
    const { formato } = req.params;
    try {
      if (formato !== 'xml' && formato !== 'json') throw new PedidoInvalido(400, 'el formato es .xml o .json');
      leerJurisdiccion(req.query);
      contestar(res, formato, raiz, elemento, await leer(req));
    } catch (err) {
      const invalido = err instanceof PedidoInvalido;
      if (!invalido) console.error('[georeport]', err instanceof Error ? err.message : String(err));
      const codigo = invalido ? err.codigo : 500;
      res.status(codigo);
      contestar(res, formato, 'errors', 'error', [{ code: codigo, description: invalido ? err.message : 'no pudimos leer los reportes: probá de nuevo en un rato' }]);
    }
  };

router.get('/services.:formato', ruta('services', 'service', leerServicios));
router.get('/requests.:formato', ruta('service_requests', 'request', (req) => leerPedidos(leerFiltro(req.query))));
router.get('/requests/:id.:formato', ruta('service_requests', 'request', (req) => leerPedido(req.params.id)));

export default router;
