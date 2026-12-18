// Prueba de humo de web/index.html (INVER FILIP) con Playwright.
// Uso: node tests/smoke.mjs [carpeta-capturas]
// La página se sirve por http desde aquí mismo, como en producción: desde file:// no se puede usar fetch
// y el reproductor caería a su modo de vista previa.
// DEPS apunta a una carpeta con three descomprimido (three-0.160.0/package/...), porque el CDN puede no
// estar accesible aquí. FONTS=1 deja pasar las fuentes de Google por el proxy.
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync, createReadStream } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const web = path.join(root, 'web');
const TYPES = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm', '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
  const f = path.join(web, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  let st; try { st = f.startsWith(web) && statSync(f); } catch { st = null; }
  if (!st || !st.isFile()) { res.writeHead(404); return res.end(); }
  const type = TYPES[path.extname(f)] || 'application/octet-stream', m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (m) {
    const a = m[1] ? +m[1] : 0, b = m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
    res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${a}-${b}/${st.size}`, 'accept-ranges': 'bytes', 'content-length': b - a + 1 });
    return createReadStream(f, { start: a, end: b }).pipe(res);
  }
  res.writeHead(200, { 'content-type': type, 'content-length': st.size, 'accept-ranges': 'bytes' });
  createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = 'http://127.0.0.1:' + server.address().port;
const pageUrl = origin + '/index.html?fixed';
const shots = process.argv[2] || path.join(root, '.shots');
mkdirSync(shots, { recursive: true });
const DEPS = process.env.DEPS;
const N = 150;

let failed = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) failed++; };
const benign = e => /Failed to load resource|GPU stall|GL Driver/.test(e);

async function open(browser, viewport, { block3 = false, js = true } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, javaScriptEnabled: js });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !benign(m.text())) errors.push('console: ' + m.text()); });
  await page.route('**/*', r => {
    const u = r.request().url(), m = u.match(/^https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.+)$/);
    if (m && DEPS && !block3) {
      const f = path.join(DEPS, 'three-0.160.0', 'package', m[1]);
      if (existsSync(f)) return r.fulfill({ body: readFileSync(f), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
    }
    if (u.startsWith(origin) || (process.env.FONTS && /fonts\.(googleapis|gstatic)\.com/.test(u))) return r.continue();
    return r.abort();
  });
  await page.goto(pageUrl);
  if (js) await page.waitForFunction(() => window.__hv && window.__hv.ready, null, { timeout: 60000 });
  return { ctx, page, errors };
}
const allLoaded = page => page.waitForFunction(n => window.__hv.loaded >= n, N, { timeout: 120000 }).catch(() => console.log('  (no cargaron todos los fotogramas)'));
const cfgReady = page => page.waitForFunction(() => window.__hv.cfg3d !== 'loading', null, { timeout: 60000 }).catch(() => {});

const scrollTo = async (page, sel, frac = 0) => {
  await page.evaluate(([s, f]) => {
    const el = document.querySelector(s);
    scrollTo(0, el.getBoundingClientRect().top + scrollY + el.offsetHeight * f);
  }, [sel, frac]);
  await page.waitForTimeout(300);
  await page.waitForFunction(() => Math.abs(window.__hv.frame - window.__hv.target) < .01, null, { timeout: 20000 }).catch(() => console.log('  (el fotograma no llegó)'));
  await page.waitForTimeout(400);
  return page.evaluate(() => ({ frame: window.__hv.frame, drawn: window.__hv.drawn }));
};
// parte de la pantalla (%) que tapan la ficha, la barra de arriba y la etiqueta de IA
const covered = page => page.evaluate(() => {
  const vw = innerWidth, vh = innerHeight; let a = 0;
  for (const e of document.querySelectorAll('#ficha,.nav,#vtag')) {
    const st = getComputedStyle(e); if (st.display === 'none' || st.visibility === 'hidden' || +st.opacity === 0) continue;
    const r = e.getBoundingClientRect();
    a += Math.max(0, Math.min(vw, r.right) - Math.max(0, r.left)) * Math.max(0, Math.min(vh, r.bottom) - Math.max(0, r.top));
  }
  return Math.round(a / (vw * vh) * 100);
});
// el lienzo no debe tener más píxeles que el fotograma que pinta: el navegador lo escala gratis
const canvasOk = page => page.evaluate(() => { const c = document.getElementById('film'), w = window.__hv.set === 'v' ? 648 * 1152 : 1280 * 720; return { ok: c.width * c.height <= w * 1.02, px: c.width + '×' + c.height }; });
// fórmulas del configurador, iguales que en la página
const SPAN = 6, BAY = 4;
const per = (s, b) => 2 * (Math.floor(b * BAY / 2) + 1) + 2 * (Math.floor(s * SPAN / 2) - 1);
const digits = t => +t.replace(/\D/g, '');

const browser = await chromium.launch({ proxy: process.env.FONTS && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined, args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
try {
  // ---- escritorio ----
  const { page, errors, ctx } = await open(browser, { width: 1280, height: 800 });
  ok(await page.evaluate(() => window.__hv.set === 'h' && window.__hv.drawn >= 0), 'escritorio: fotogramas horizontales y primer fotograma pintado');
  let cz = await canvasOk(page);
  ok(cz.ok, 'escritorio: el lienzo no pasa de la resolución del fotograma (' + cz.px + ')');
  await allLoaded(page);
  ok(await page.evaluate(n => window.__hv.loaded === n, N), 'cargan los ' + N + ' fotogramas (' + await page.evaluate(() => window.__hv.loaded) + ')');
  const dec = await page.evaluate(() => window.__hv.decoded);
  ok(dec > 0 && dec <= 2 * 10 * 2 + 2, 'solo una ventana de fotogramas descomprimidos en memoria (' + dec + ')');
  ok(await page.evaluate(() => document.querySelectorAll('[data-c]')[0].textContent.replace(/\D/g, '') === '1200'), 'la historia enseña los números del invernadero del render');
  const vid = await page.waitForFunction(() => { const v = document.getElementById('herovid'); return v.readyState >= 2 && { src: v.currentSrc, o: window.__hv.video }; }, null, { timeout: 20000 }).then(h => h.jsonValue()).catch(() => null);
  ok(vid && /video\/hero-h\.(mp4|webm)$/.test(vid.src) && vid.o === 1, 'vídeo del inicio cargado y visible (' + (vid && vid.src.split('/').pop()) + ')');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(shots, 'd0-hero.png') });
  let r = await scrollTo(page, '#hero', 0.5);
  ok(r.frame > 3 && r.frame < 18, 'el héroe baja con la cámara (fotograma ' + r.frame.toFixed(1) + ')');
  ok(await page.evaluate(() => window.__hv.video === 0 && document.getElementById('herovid').paused), 'al bajar, el vídeo se funde con el render y se para');
  await page.screenshot({ path: path.join(shots, 'd1-baja.png') });
  const stops = [[0.04, 18, 30, 'd2-replanteo'], [0.17, 30, 44, 'd3-perimetro'], [0.3, 44, 56, 'd4-pilares'], [0.42, 56, 70, 'd5-alambrado'], [0.56, 70, 86, 'd6-plastico'], [0.68, 86, 96, 'd7-ventanas'], [0.77, 96, 106, 'd8-riego'], [0.92, 106, 123, 'd9-cosecha']];
  for (const [f, a, b, name] of stops) {
    r = await scrollTo(page, '#historia', f);
    ok(r.frame >= a && r.frame <= b, `${name}: fotograma ${r.frame.toFixed(1)} entre ${a} y ${b}`);
    if (name === 'd6-plastico') await page.waitForFunction(() => document.querySelector('#f-ph video.on'), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(700);
    const fi = await page.evaluate(() => ({ t: document.getElementById('f-t').textContent, img: document.querySelector('#f-ph img').complete && document.querySelector('#f-ph img').naturalWidth > 0 }));
    ok(fi.img && fi.t.length > 2, `${name}: ficha "${fi.t}" con su foto`);
    if (name === 'd6-plastico') ok(await page.evaluate(() => !!document.querySelector('#f-ph video.on')), 'la ficha del plástico enseña el vídeo');
    const cv = await covered(page);
    ok(cv <= 15, `${name}: el texto tapa el ${cv} % de la pantalla`);
    await page.screenshot({ path: path.join(shots, name + '.png') });
  }
  await scrollTo(page, '#historia', 0.04);
  await page.waitForTimeout(800);
  await page.click('#f-ph');
  await page.waitForFunction(() => { const i = document.getElementById('lb-img'); return document.getElementById('lb').open && i.complete && i.naturalWidth > 0; }, null, { timeout: 10000 }).catch(() => {});
  ok(await page.evaluate(() => document.getElementById('lb').open && /IA/.test(document.getElementById('lb-cap').textContent)), 'la foto se amplía con su aviso de IA');
  await page.screenshot({ path: path.join(shots, 'd2b-foto.png') });
  await page.keyboard.press('Escape');
  ok(await page.evaluate(() => !document.getElementById('lb').open), 'Escape cierra la foto');
  ok(await page.evaluate(() => document.getElementById('ficha').classList.contains('on')), 'ficha visible durante la historia');
  r = await scrollTo(page, '#aerea', 0.5);
  ok(r.frame >= 124, 'vista aérea tras el corte (fotograma ' + r.frame.toFixed(1) + ')');
  await page.screenshot({ path: path.join(shots, 'd10-aerea.png') });
  r = await scrollTo(page, '#aerea', 0.92);
  ok(r.frame > 147, 'al final de la vista aérea, último fotograma (' + r.frame.toFixed(1) + ')');
  await page.screenshot({ path: path.join(shots, 'd11-nombre.png') });

  await scrollTo(page, '#configurador', 0);
  await cfgReady(page);
  ok(await page.evaluate(() => window.__hv.cfg3d === 'ok'), 'configurador 3D listo');
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(shots, 'd12-config.png') });
  await page.click('label[for=t-plano]');
  await page.evaluate(() => { const e = document.getElementById('spans'); e.value = 8; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(300);
  const c = await page.evaluate(() => ({ ...window.__hv.config, per: document.getElementById('o-per').textContent, ins: document.getElementById('o-ins').textContent }));
  ok(c.type === 'plano', 'tipo plano seleccionado');
  ok(digits(c.per) === per(8, c.bays), `pies derechos = perímetro / 2 m: ${c.per}`);
  ok(digits(c.ins) === (2 * 8 - 1) * (c.bays - 1), `pilares interiores: ${c.ins}`);
  await page.click('label[for=bare]');
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(shots, 'd13-estructura.png') });
  const g0 = await page.evaluate(() => window.__hv.geometries());
  await page.evaluate(() => {
    const e = document.getElementById('bays');
    for (let i = 0; i < 20; i++) { e.value = 5 + i % 25; e.dispatchEvent(new Event('input', { bubbles: true })); }
  });
  await page.waitForTimeout(300);
  const g1 = await page.evaluate(() => window.__hv.geometries());
  ok(g1 <= g0 + 2, `sin fugas de geometría (${g0} → ${g1})`);
  await page.click('#to-quote');
  await page.waitForTimeout(800);
  ok((await page.inputValue('#msg')).includes('Plano'), 'el mensaje se rellena con la configuración');
  await page.fill('#name', 'Prueba');
  await page.fill('#email', 'prueba@example.com');
  await page.click('#send');
  ok(await page.isVisible('#sent'), 'aviso tras enviar');
  await scrollTo(page, '#proceso', 0);
  await page.screenshot({ path: path.join(shots, 'd14-proceso.png') });
  await scrollTo(page, '#contacto', 0);
  await page.screenshot({ path: path.join(shots, 'd15-contacto.png') });
  ok(/generados con IA/.test(await page.textContent('footer')), 'el pie avisa de las imágenes de IA');
  ok(errors.length === 0, 'sin errores de script ' + errors.join(' | '));
  await ctx.close();

  // ---- móvil ----
  const m = await open(browser, { width: 390, height: 844 });
  const set = await m.page.evaluate(() => window.__hv.set);
  ok(set === 'v' || !existsSync(path.join(root, 'web/frames/v/f000.webp')), 'móvil: fotogramas verticales (' + set + ')');
  ok(await m.page.evaluate(() => document.documentElement.scrollWidth <= 390), 'sin scroll horizontal a 390 px');
  ok(await m.page.evaluate(() => /video\/hero-v\./.test(document.getElementById('herovid').src)), 'móvil: vídeo del inicio en vertical');
  await m.page.waitForTimeout(2500);
  await m.page.screenshot({ path: path.join(shots, 'm0-hero.png') });
  cz = await canvasOk(m.page);
  ok(cz.ok, 'móvil: el lienzo no pasa de la resolución del fotograma (' + cz.px + ')');
  for (const [f, name] of [[0.08, 'm1-replanteo'], [0.3, 'm1b-pilares'], [0.56, 'm2-plastico'], [0.92, 'm3-cosecha']]) {
    await scrollTo(m.page, '#historia', f);
    await m.page.waitForTimeout(500);
    const cv = await covered(m.page);
    ok(cv <= 35, `móvil ${name}: el texto tapa el ${cv} % de la pantalla`);
    await m.page.screenshot({ path: path.join(shots, name + '.png') });
  }
  await scrollTo(m.page, '#aerea', 0.92);
  await m.page.screenshot({ path: path.join(shots, 'm4-nombre.png') });
  await scrollTo(m.page, '#configurador', 0);
  await cfgReady(m.page);
  await m.page.waitForTimeout(600);
  await m.page.screenshot({ path: path.join(shots, 'm5-config.png') });
  ok(m.errors.length === 0, 'móvil sin errores de script ' + m.errors.join(' | '));
  await m.ctx.close();

  // ---- sin Three.js: la historia sigue y el configurador cuenta ----
  const n = await open(browser, { width: 1280, height: 800 }, { block3: true });
  await cfgReady(n.page);
  ok(await n.page.evaluate(() => window.__hv.cfg3d === 'fail' && document.getElementById('configurador').classList.contains('no3d')), 'sin 3D: el configurador pasa a imagen fija');
  await n.page.click('label[for=t-plano]');
  ok(digits(await n.page.textContent('#o-per')) === per(5, 10), 'sin 3D: el configurador sigue contando');
  r = await scrollTo(n.page, '#historia', 0.56);
  ok(r.frame >= 70 && r.frame <= 86, 'sin 3D: la historia sigue con los fotogramas');
  ok(n.errors.filter(e => !/three|Sin vista 3D|Failed to fetch|dynamically imported/i.test(e)).length === 0, 'sin 3D: sin errores de script ' + n.errors.join(' | '));
  await n.ctx.close();

  // ---- sin JavaScript: se leen las etapas con su imagen fija ----
  const s = await open(browser, { width: 1280, height: 800 }, { js: false });
  ok(await s.page.isVisible('#historia .cap >> nth=4'), 'sin JS: se ven las fichas de la historia');
  ok(await s.page.isVisible('#historia .ph img >> nth=4'), 'sin JS: se ven las fotos de los pasos');
  ok(await s.page.evaluate(() => getComputedStyle(document.querySelector('.stage')).backgroundImage.includes('frames/h/')), 'sin JS: cada etapa tiene su fotograma de fondo');
  await s.page.evaluate(() => document.querySelectorAll('.stage')[4].scrollIntoView());
  await s.page.waitForTimeout(500);
  await s.page.screenshot({ path: path.join(shots, 'n1-sinjs.png') });
  await s.ctx.close();
} finally {
  await browser.close();
  server.close();
}
console.log(failed ? `${failed} fallos` : 'todo OK');
process.exit(failed ? 1 : 0);
