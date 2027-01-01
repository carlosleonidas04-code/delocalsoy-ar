/**
 * Un servidor de correo de prueba: habla SMTP cifrado, como el de un proveedor, y deja
 * cada carta en una carpeta. Nada sale de esta máquina. El certificado se hace al arrancar.
 * Uso: node correo.mjs <puerto> <carpeta>
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { createSecureContext, TLSSocket } from 'node:tls';

const [puerto, carpeta] = process.argv.slice(2);
rmSync(carpeta, { recursive: true, force: true });
mkdirSync(carpeta, { recursive: true });
const [clave, certificado] = [join(carpeta, 'clave.pem'), join(carpeta, 'certificado.pem')];
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', '/CN=recorridos', '-addext', 'subjectAltName=IP:127.0.0.1', '-keyout', clave, '-out', certificado], { stdio: 'ignore' });
const secureContext = createSecureContext({ key: readFileSync(clave), cert: readFileSync(certificado) });

const deQP = (s) => Buffer.from(s.replace(/=\r\n/g, '').replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), 'latin1').toString('utf8');
/** Lo justo para leer lo que manda la plataforma: un asunto y un texto. */
function leer(crudo) {
  const corte = crudo.indexOf('\r\n\r\n');
  const encabezados = crudo.slice(0, corte).replace(/\r\n[ \t]+/g, ' ');
  const de = (n) => new RegExp(`^${n}: (.*)$`, 'im').exec(encabezados)?.[1].trim() ?? '';
  const cuerpo = crudo.slice(corte + 4).replace(/^\.\./gm, '.');
  const modo = de('Content-Transfer-Encoding').toLowerCase();
  const asunto = de('Subject').replace(/\?= =\?/g, '?==?').replace(/=\?UTF-8\?([QB])\?(.*?)\?=/gi, (_, m, t) => (m.toUpperCase() === 'B' ? Buffer.from(t, 'base64').toString('utf8') : deQP(t.replace(/_/g, ' '))));
  return { asunto, texto: modo === 'base64' ? Buffer.from(cuerpo, 'base64').toString('utf8') : modo === 'quoted-printable' ? deQP(cuerpo) : cuerpo };
}

let n = 0;
function atender(cable, cifrado) {
  let pendiente = '';
  let para = '';
  let enCarta = false;
  const decir = (linea) => cable.write(linea + '\r\n');
  cable.setEncoding('latin1');
  cable.on('error', () => cable.destroy());
  cable.on('data', function oir(trozo) {
    pendiente += trozo;
    for (;;) {
      const fin = pendiente.indexOf(enCarta ? '\r\n.\r\n' : '\r\n');
      if (fin < 0) return;
      const dicho = pendiente.slice(0, fin);
      pendiente = pendiente.slice(fin + (enCarta ? 5 : 2));
      if (enCarta) {
        enCarta = false;
        const final = join(carpeta, `${String(++n).padStart(6, '0')}.json`);
        writeFileSync(final + '.tmp', JSON.stringify({ para, ...leer(dicho) }, null, 2), { mode: 0o600 });
        renameSync(final + '.tmp', final);
        decir('250 recibida');
      } else if (/^EHLO/i.test(dicho)) decir(cifrado ? '250-recorridos\r\n250 AUTH PLAIN' : '250-recorridos\r\n250 STARTTLS');
      else if (/^STARTTLS/i.test(dicho)) {
        cable.removeListener('data', oir);
        decir('220 adelante');
        atender(new TLSSocket(cable, { isServer: true, secureContext }), true);
        return;
      } else if (/^QUIT/i.test(dicho)) cable.end('221 chau\r\n');
      // Sin cifrar no se acepta ni la clave ni una carta.
      else if (!cifrado) decir('530 falta cifrar');
      else if (/^AUTH/i.test(dicho)) decir('235 bien');
      else if (/^RCPT/i.test(dicho)) {
        para = /<(.*?)>/.exec(dicho)[1];
        decir('250 bien');
      } else if (/^DATA/i.test(dicho)) {
        enCarta = true;
        decir('354 te escucho');
      } else decir('250 bien');
    }
  });
}
createServer((cable) => {
  cable.write('220 recorridos\r\n');
  atender(cable, false);
}).listen(Number(puerto), '127.0.0.1', () => console.log('correo_listo'));
