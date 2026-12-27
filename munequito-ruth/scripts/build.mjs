// Ensambla munequito-ruth/index.html (un solo archivo, funciona sin servidor).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = f => readFileSync(join(raiz, f), 'utf8');
const img = readFileSync(join(raiz, 'src/dibujo-original.png')).toString('base64');
const scriptSeguro = s => s.replace(/<\/script/gi, '<\\/script');
let html = leer('src/app.html');
const reemplazos = {
  '/*__CSS__*/': leer('src/app.css'),
  '/*__DATA__*/': scriptSeguro(leer('src/data.js')),
  '/*__FIGURA__*/': scriptSeguro(leer('src/figura.js')),
  '/*__DIBUJOS__*/': scriptSeguro(leer('src/dibujos.js')),
  '/*__RUTH3D__*/': scriptSeguro(leer('src/ruth3d.js')),
  '/*__IMG__*/': 'data:image/png;base64,' + img,
  '/*__APP__*/': scriptSeguro(leer('src/app.js'))
};
for (const [k, v] of Object.entries(reemplazos)) {
  if (!html.includes(k)) throw new Error('Falta marcador ' + k);
  html = html.split(k).join(v);
}
writeFileSync(join(raiz, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(1), 'KB');
