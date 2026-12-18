// Prueba de humo de web/index.html con Playwright.
// Uso: node tests/smoke.mjs [carpeta-capturas]
// THREE_PATH apunta a un three.min.js local (el CDN puede no estar accesible aquí).
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pageUrl = pathToFileURL(path.join(root, 'web/index.html')).href;
const shots = process.argv[2] || path.join(root, '.shots');
mkdirSync(shots, { recursive: true });
const threeSrc = process.env.THREE_PATH ? readFileSync(process.env.THREE_PATH) : null;

let failed = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) failed++; };

async function open(browser, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/*', r => {
    const u = r.request().url();
    if (u.includes('three@0.160.0/build/three.min.js') && threeSrc) return r.fulfill({ body: threeSrc, contentType: 'text/javascript' });
    if (u.startsWith('file:')) return r.continue();
    return r.abort();
  });
  await page.goto(pageUrl);
  await page.waitForFunction(() => window.__hv && window.__hv.ready, null, { timeout: 60000 });
  return { ctx, page, errors };
}

const scrollTo = async (page, sel, frac = 0) => {
  await page.evaluate(([s, f]) => {
    const el = document.querySelector(s);
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo(0, top + el.offsetHeight * f);
  }, [sel, frac]);
  await page.waitForTimeout(1600);
};

const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
try {
  const { page, errors, ctx } = await open(browser, { width: 1280, height: 800 });
  ok(await page.evaluate(() => window.__hv.ready === true), 'escena lista');
  const s0 = await page.evaluate(() => ({ ...window.__hv.stages }));
  ok(s0.posts === 0, 'arriba del todo no hay pilares (posts=' + s0.posts + ')');
  await page.screenshot({ path: path.join(shots, 'd0-hero.png') });

  for (const [f, name] of [[0.18, 'd1-pilares'], [0.32, 'd2-arcos'], [0.48, 'd3-plastico'], [0.62, 'd4-riego'], [0.78, 'd5-cosecha']]) {
    await scrollTo(page, '#historia', f);
    await page.screenshot({ path: path.join(shots, name + '.png') });
  }
  await scrollTo(page, '#aerea', 0.6);
  await page.screenshot({ path: path.join(shots, 'd6-aerea.png') });
  const sEnd = await page.evaluate(() => ({ ...window.__hv.stages }));
  ok(['posts', 'frame', 'film', 'drip', 'plants', 'fruit'].every(k => sEnd[k] === 1), 'al final de la historia todas las etapas = 1');

  await scrollTo(page, '#configurador', 0);
  await page.click('label[for=t-venlo]');
  await page.waitForTimeout(300);
  ok(await page.evaluate(() => window.__hv.config.type === 'venlo'), 'tipo cristal seleccionado');
  await page.evaluate(() => { const r = document.getElementById('spans'); r.value = 8; r.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(300);
  const posts = await page.evaluate(() => [document.getElementById('o-posts').textContent, window.__hv.config.bays]);
  ok(posts[0].replace(/\D/g, '') === String(9 * (posts[1] + 1)), 'pilares = (8+1)*(vanos+1): ' + posts[0]);
  await page.click('label[for=cut]');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(shots, 'd7-config.png') });

  const g0 = await page.evaluate(() => window.__hv.geometries());
  await page.evaluate(() => {
    const r = document.getElementById('bays');
    for (let i = 0; i < 20; i++) { r.value = 6 + i % 18; r.dispatchEvent(new Event('input', { bubbles: true })); }
  });
  await page.waitForTimeout(300);
  const g1 = await page.evaluate(() => window.__hv.geometries());
  ok(g1 <= g0 + 5, `sin fugas de geometría (${g0} → ${g1})`);

  await page.click('#to-quote');
  await page.waitForTimeout(800);
  ok((await page.inputValue('#msg')).includes('naves'), 'el mensaje se rellena con la configuración');
  await page.fill('#name', 'Prueba');
  await page.fill('#email', 'prueba@example.com');
  await page.click('#send');
  ok(await page.isVisible('#sent'), 'aviso de demo tras enviar');
  await scrollTo(page, '#proceso', 0);
  await page.screenshot({ path: path.join(shots, 'd8-proceso.png') });
  await scrollTo(page, '#contacto', 0);
  await page.screenshot({ path: path.join(shots, 'd9-contacto.png') });
  ok(errors.length === 0, 'sin errores de script ' + errors.join(' | '));
  await ctx.close();

  const m = await open(browser, { width: 390, height: 844 });
  ok(await m.page.evaluate(() => document.documentElement.scrollWidth <= 390), 'sin scroll horizontal a 390 px');
  await m.page.screenshot({ path: path.join(shots, 'm0-hero.png') });
  await scrollTo(m.page, '#historia', 0.48);
  await m.page.screenshot({ path: path.join(shots, 'm1-plastico.png') });
  await scrollTo(m.page, '#configurador', 0);
  await m.page.screenshot({ path: path.join(shots, 'm2-config.png') });
  ok(m.errors.length === 0, 'móvil sin errores de script ' + m.errors.join(' | '));
  await m.ctx.close();
} finally {
  await browser.close();
}
console.log(failed ? `${failed} fallos` : 'todo OK');
process.exit(failed ? 1 : 0);
