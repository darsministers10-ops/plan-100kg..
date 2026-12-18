// Prueba de humo de web/index.html con Playwright.
// Uso: node tests/smoke.mjs [carpeta-capturas]
// DEPS apunta a una carpeta con los paquetes npm descomprimidos (three-0.160.0, postprocessing-6.38.3,
// n8ao-1.10.3, cada uno con su package/), porque el CDN puede no estar accesible aquí.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pageUrl = pathToFileURL(path.join(root, 'web/index.html')).href + '?fixed';
const shots = process.argv[2] || path.join(root, '.shots');
mkdirSync(shots, { recursive: true });
const DEPS = process.env.DEPS;
const PKGS = { 'three@0.160.0': 'three-0.160.0', 'postprocessing@6.38.3': 'postprocessing-6.38.3', 'n8ao@1.10.3': 'n8ao-1.10.3' };

let failed = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) failed++; };

// block: lista de paquetes que no deben cargar ('three' deja la página sin 3D).
async function open(browser, viewport, block = []) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.route('**/*', r => {
    const u = r.request().url(), m = u.match(/^https:\/\/cdn\.jsdelivr\.net\/npm\/([^/]+)\/(.+)$/);
    if (m && PKGS[m[1]] && DEPS && !block.some(b => m[1].startsWith(b + '@'))) {
      const f = path.join(DEPS, PKGS[m[1]], 'package', m[2]);
      if (existsSync(f)) return r.fulfill({ body: readFileSync(f), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
    }
    if (u.startsWith('file:') || (process.env.FONTS && /fonts\.(googleapis|gstatic)\.com/.test(u))) return r.continue();
    return r.abort();
  });
  await page.goto(pageUrl);
  await page.waitForFunction(() => window.__hv && window.__hv.ready, null, { timeout: 90000 });
  return { ctx, page, errors };
}
const introDone = page => page.waitForFunction(() => window.__hv.introDone || document.body.classList.contains('nogl'), null, { timeout: 120000 }).catch(() => console.log('  (la intro no terminó)'));

const scrollTo = async (page, sel, frac = 0) => {
  await page.evaluate(([s, f]) => {
    const el = document.querySelector(s);
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo(0, top + el.offsetHeight * f);
  }, [sel, frac]);
  await page.waitForTimeout(400);
  await page.waitForFunction(() => Math.abs(window.__hv.journey - window.__hv.target) < 0.003, null, { timeout: 60000 }).catch(() => console.log('  (la cámara no llegó del todo)'));
  await page.waitForTimeout(600);
};

const browser = await chromium.launch({ proxy: process.env.FONTS && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined, args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
try {
  const { page, errors, ctx } = await open(browser, { width: 1280, height: 800 });
  ok(await page.evaluate(() => window.__hv.ready === true), 'escena lista (' + await page.evaluate(() => window.__hv.fx) + ')');
  await introDone(page);
  const s0 = await page.evaluate(() => ({ ...window.__hv.stages }));
  ok(s0.posts === 1 && s0.lift === 0, 'arriba del todo el invernadero está montado (posts=' + s0.posts + ', lift=' + s0.lift + ')');
  await page.screenshot({ path: path.join(shots, 'd0-hero.png') });
  await scrollTo(page, '#hero', 0.35);
  await page.screenshot({ path: path.join(shots, 'd0b-vuela.png') });
  await scrollTo(page, '#historia', 0.02);
  const s1 = await page.evaluate(() => ({ ...window.__hv.stages }));
  ok(s1.lift === 0 && s1.posts === 0, 'al empezar la historia el terreno está vacío (lift=' + s1.lift + ', posts=' + s1.posts + ')');
  await page.screenshot({ path: path.join(shots, 'd0c-replanteo.png') });

  for (const [f, name] of [[0.18, 'd1-pilares'], [0.32, 'd2-arcos'], [0.48, 'd3-plastico'], [0.6, 'd4-riego'], [0.74, 'd5-plantas'], [0.9, 'd5b-cosecha']]) {
    await scrollTo(page, '#historia', f);
    await page.screenshot({ path: path.join(shots, name + '.png') });
  }
  await scrollTo(page, '#aerea', 0.25);
  await page.screenshot({ path: path.join(shots, 'd6a-aerea.png') });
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
  await introDone(m.page);
  ok(await m.page.evaluate(() => document.documentElement.scrollWidth <= 390), 'sin scroll horizontal a 390 px');
  await m.page.screenshot({ path: path.join(shots, 'm0-hero.png') });
  await scrollTo(m.page, '#historia', 0.48);
  await m.page.screenshot({ path: path.join(shots, 'm1-plastico.png') });
  await scrollTo(m.page, '#aerea', 0.6);
  await m.page.screenshot({ path: path.join(shots, 'm3-aerea.png') });
  await scrollTo(m.page, '#configurador', 0);
  await m.page.screenshot({ path: path.join(shots, 'm2-config.png') });
  ok(m.errors.length === 0, 'móvil sin errores de script ' + m.errors.join(' | '));
  await m.ctx.close();

  const p = await open(browser, { width: 1280, height: 800 }, ['postprocessing', 'n8ao']);
  await introDone(p.page);
  ok(await p.page.evaluate(() => window.__hv.fx === 'none' && !document.body.classList.contains('nogl')), 'sin posproceso: sigue el 3D con el render simple');
  await scrollTo(p.page, '#historia', 0.48);
  await p.page.screenshot({ path: path.join(shots, 'p1-plastico-simple.png') });
  ok(p.errors.filter(e => !/Posproceso|postprocessing|n8ao|Failed to fetch|Failed to load/i.test(e)).length === 0, 'sin posproceso: sin errores de script ' + p.errors.join(' | '));
  await p.ctx.close();

  const n = await open(browser, { width: 1280, height: 800 }, ['three', 'postprocessing', 'n8ao']);
  ok(await n.page.evaluate(() => document.body.classList.contains('nogl')), 'sin 3D: la página entra en modo sin WebGL');
  await n.page.click('label[for=t-raspa]');
  ok((await n.page.textContent('#o-posts')).trim() === '90', 'sin 3D: el configurador sigue contando');
  ok(n.errors.length === 0, 'sin 3D: sin errores de script ' + n.errors.join(' | '));
  await n.ctx.close();
} finally {
  await browser.close();
}
console.log(failed ? `${failed} fallos` : 'todo OK');
process.exit(failed ? 1 : 0);
