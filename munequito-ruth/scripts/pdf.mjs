// Genera la guía en PDF (A4) a partir de src/guia.html con Chromium (Playwright).
import { createRequire } from 'node:module';
// Playwright se resuelve como módulo CommonJS (instalación global o local).
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require.resolve('playwright', { paths: [process.cwd(), ...(process.env.NODE_PATH || '').split(':'), '/opt/node-tools/node_modules'] }))); }
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const salida = process.argv[2] || join(raiz, 'Guia_Munequito_Bata_Ruth_v3.pdf');
const b = await chromium.launch();
const p = await b.newPage();
const errores = [];
p.on('pageerror', e => errores.push(e.message));
p.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
await p.goto(pathToFileURL(join(raiz, 'src/guia.html')).href);
await p.waitForFunction(() => document.title === 'listo', null, { timeout: 15000 });
await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: salida, format: 'A4', printBackground: true, preferCSSPageSize: true });
await b.close();
if (errores.length) { console.error(errores.join('\n')); process.exit(1); }
console.log('PDF:', salida);
