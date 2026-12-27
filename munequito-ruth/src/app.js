{
'use strict';
const D = window.GUIA, F = window.FIGURA, DIB = window.DIBUJOS;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (n, d = 2) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: d });
const eur = n => num(n) + ' €';
const rango = (a, b) => (a === b ? eur(a) : num(a) + '–' + eur(b));
const DIAS_SEM = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fFecha = d => DIAS_SEM[d.getDay()] + ' ' + d.getDate() + ' ' + MESES[d.getMonth()];
const fHora = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
const fDur = ms => { const m = Math.round(ms / 60000); const h = Math.floor(m / 60); return h ? h + ' h ' + String(m % 60).padStart(2, '0') + ' min' : m + ' min'; };

/* ------------------------------------------------------------ índices */
const PASOS = [];
D.fases.forEach(f => f.pasos.forEach((p, i) => PASOS.push({ f, p, i })));
const MAT = Object.fromEntries(D.materiales.map(m => [m.id, m]));
const FASE = Object.fromEntries(D.fases.map(f => [f.id, f]));
const COLOR = Object.fromEntries(D.colores.map(c => [c.id, c]));
const usosMat = {};
D.fases.forEach(f => f.pasos.forEach(p => (p.mats || []).forEach(m => { (usosMat[m] = usosMat[m] || new Set()).add(f.num); })));

/* ------------------------------------------------------------ estado */
const KEY = 'ruth-guia-v3';
const def = () => ({ v: 3, pasos: {}, control: {}, mats: {}, precios: {}, notas: {}, inicio: '', timers: [], sesiones: [], activa: null, log: [], opc: true, fase: 'f0', filtro: 'todos', cal: 0, upd: 0 });
let S = def();
try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(def(), JSON.parse(r)); } catch (e) { /* sin almacenamiento */ }

const nube = {
  ref: null, escribiendo: false, pendiente: false, t: null,
  programar() { if (!this.ref) return; clearTimeout(this.t); this.t = setTimeout(() => this.escribir(), 1200); },
  async escribir(reintento) {
    if (!this.ref) return;
    if (this.escribiendo) { this.pendiente = true; return; }
    this.escribiendo = true;
    try { await this.ref.set({ estado: JSON.stringify(S), upd: S.upd }); setSync('nube'); }
    catch (e) {
      if (e && e.code === 'unavailable' && !reintento) { this.escribiendo = false; setTimeout(() => this.escribir(true), 800 + Math.random() * 1200); return; }
      if (e && (e.code === 'invalid_argument' || e.code === 'revoked' || e.code === 'not_granted')) this.ref = null;
      setSync('local');
    }
    this.escribiendo = false;
    if (this.pendiente) { this.pendiente = false; this.escribir(); }
  }
};
function setSync(m) {
  const el = $('#sync'); if (!el) return;
  el.textContent = m === 'nube' ? 'Guardado en tu cuenta' : m === 'cargando' ? 'Conectando…' : 'Guardado en este navegador';
}
async function iniciarNube() {
  try {
    for (let i = 0; i < 12 && !(window.claude && typeof window.claude.use === 'function'); i++) await new Promise(r => setTimeout(r, 250));
    if (!window.claude || typeof window.claude.use !== 'function') return;
    setSync('cargando');
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) { setSync('local'); return; }
    const id = await user.id();
    if (!id) { setSync('local'); return; }
    const ref = db.doc('data/users/' + id + '/progreso');
    let vencido = false;
    const t = setTimeout(() => { vencido = true; setSync('local'); }, 10000);
    const snap = await ref.get();
    clearTimeout(t);
    nube.ref = ref;
    if (snap.exists) {
      const d = snap.data();
      let remoto = null;
      try { remoto = d && d.estado ? JSON.parse(d.estado) : null; } catch (e) { remoto = null; }
      if (remoto && (remoto.upd || 0) > (S.upd || 0)) {
        S = Object.assign(def(), remoto);
        try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
        renderTodo();
        toast('Progreso recuperado de tu cuenta');
      } else if ((S.upd || 0) > ((remoto && remoto.upd) || 0)) nube.escribir();
    } else if (S.upd) nube.escribir();
    if (!vencido) setSync('nube');
  } catch (e) { setSync('local'); }
}

function guardar() {
  S.upd = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  nube.programar();
}
function anotar(t) { S.log.unshift({ t, ts: Date.now() }); if (S.log.length > 150) S.log.length = 150; }

/* ------------------------------------------------------------ cálculos */
const estadoMat = id => S.mats[id] || 'falta';
function stats() {
  let tot = 0, hech = 0;
  for (const { p } of PASOS) { if (p.opcional && !S.pasos[p.id]) continue; tot++; if (S.pasos[p.id]) hech++; }
  return { tot, hech, pct: tot ? Math.round(hech * 100 / tot) : 0 };
}
function statsFase(f) {
  let tot = 0, hech = 0;
  f.pasos.forEach(p => { if (p.opcional && !S.pasos[p.id]) return; tot++; if (S.pasos[p.id]) hech++; });
  const ctot = f.control.length, chech = f.control.filter((_, i) => S.control[f.id + '-' + i]).length;
  const pct = tot + ctot ? Math.round((hech + chech) * 100 / (tot + ctot)) : 0;
  return { tot, hech, ctot, chech, pct, completa: hech === tot && chech === ctot };
}
function siguiente() { for (const x of PASOS) if (!x.p.opcional && !S.pasos[x.p.id]) return x; return null; }
function capasHechas(hastaNum) {
  const c = {};
  for (const { f, p } of PASOS) {
    const ok = hastaNum == null ? S.pasos[p.id] : f.num <= hastaNum && !p.opcional;
    if (ok) (p.capas || []).forEach(k => { c[k] = 1; });
  }
  return c;
}
function presupuesto() {
  const r = { faltaMin: 0, faltaMax: 0, optMin: 0, optMax: 0, cerMin: 0, cerMax: 0, pagado: 0, pedidos: 0, tengo: 0, totalEsenc: 0 };
  for (const m of D.materiales) {
    const e = estadoMat(m.id);
    if (m.esencial) { r.cerMin += m.min; r.cerMax += m.max; r.totalEsenc++; if (e === 'tengo') r.tengo++; }
    if (e === 'pedido') r.pedidos++;
    if (e === 'falta') { if (m.esencial) { r.faltaMin += m.min; r.faltaMax += m.max; } else { r.optMin += m.min; r.optMax += m.max; } }
    const pg = parseFloat(String(S.precios[m.id] || '').replace(',', '.'));
    if (!isNaN(pg)) r.pagado += pg;
  }
  return r;
}
function tiempoInvertido() {
  let ms = S.sesiones.reduce((a, s) => a + (s.b - s.a), 0);
  if (S.activa) ms += Date.now() - S.activa;
  return ms;
}
function fechaDia(n) {
  if (!S.inicio) return null;
  const [y, m, d] = S.inicio.split('-').map(Number);
  if (!y) return null;
  return new Date(y, m - 1, d + (n - 1));
}
const hoyISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const mismoDia = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/* ------------------------------------------------------------ utilidades UI */
let toastT = null;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function modal(titulo, cuerpoHTML, botones) {
  $('#modalT').textContent = titulo;
  $('#modalB').innerHTML = cuerpoHTML;
  const r = $('#modalR'); r.innerHTML = '';
  (botones || [{ t: 'Cerrar' }]).forEach(b => {
    const el = document.createElement('button');
    el.className = 'btn ' + (b.cls || 'sec'); el.textContent = b.t;
    el.addEventListener('click', async () => { if (b.fn) { const seguir = await b.fn(); if (seguir === false) return; } cerrarModal(); });
    r.appendChild(el);
  });
  $('#modal').classList.add('on');
  setTimeout(() => { const f = $('#modalB input, #modalB textarea, #modalR .btn'); if (f) f.focus(); }, 30);
}
function cerrarModal() { $('#modal').classList.remove('on'); }
async function copiar(texto, ok) {
  try { await navigator.clipboard.writeText(texto); toast(ok || 'Copiado'); }
  catch (e) { modal('Copia este texto', '<textarea readonly style="min-height:220px">' + esc(texto) + '</textarea><p class="small muted">Tu navegador no deja copiar automáticamente: selecciónalo y cópialo.</p>'); }
}
let descargas = null;
(async () => {
  for (let i = 0; i < 12 && !(window.claude && typeof window.claude.use === 'function'); i++) await new Promise(r => setTimeout(r, 250));
  try { if (window.claude && typeof window.claude.use === 'function') descargas = await window.claude.use('downloads'); } catch (e) { descargas = null; }
})();
async function descargar(nombre, texto, fallo) {
  if (descargas) {
    try { await descargas.save({ filename: nombre, data: texto }); toast('Guardado: ' + nombre); }
    catch (e) { if (!e || e.code !== 'declined') toast(fallo || 'No se pudo guardar el archivo: usa «Copiar progreso»'); }
    return;
  }
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(texto instanceof Blob ? texto : new Blob([texto], { type: 'application/json' }));
    a.download = nombre; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  } catch (e) { }
}
function anillo(pct, tam, grosor, color, fondo, texto) {
  const r = (tam - grosor) / 2, c = 2 * Math.PI * r, o = c * (1 - pct / 100);
  return '<svg class="ring" viewBox="0 0 ' + tam + ' ' + tam + '" role="img" aria-label="' + pct + ' % completado"><circle cx="' + tam / 2 + '" cy="' + tam / 2 + '" r="' + r + '" fill="none" stroke="' + fondo + '" stroke-width="' + grosor + '"/><circle cx="' + tam / 2 + '" cy="' + tam / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + grosor + '" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + o + '" transform="rotate(-90 ' + tam / 2 + ' ' + tam / 2 + ')"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="' + tam * 0.2 + '" font-weight="900" fill="currentColor">' + esc(texto) + '</text></svg>';
}
function regla() {
  let s = '<svg viewBox="0 -1 9 57" class="ruler-svg" aria-hidden="true" style="height:100%;width:auto;display:block">';
  s += '<rect x="0" y="-1" width="9" height="57" rx="1" fill="#fff4d6"/>';
  for (let i = 0; i <= 55; i++) {
    const L = i % 10 === 0 ? 4.2 : i % 5 === 0 ? 3 : 1.8;
    s += '<line x1="0" x2="' + L + '" y1="' + (55 - i) + '" y2="' + (55 - i) + '" stroke="#6b5a35" stroke-width=".18"/>';
    if (i % 10 === 0 || i === 55) s += '<text x="' + (i === 55 ? 4.4 : 4.8) + '" y="' + (55 - i) + '" font-size="' + (i === 55 ? 2.1 : 2.3) + '" dominant-baseline="central" fill="#6b5a35" font-weight="800" font-family="Nunito,sans-serif">' + i + '</text>';
  }
  return s + '</svg>';
}

/* ------------------------------------------------------------ vista: cabecera */
function renderTop() {
  const st = stats();
  $('#topBar').style.width = st.pct + '%';
  $('#topPct').textContent = st.pct + ' %';
  const p = presupuesto();
  $('#nMat').textContent = p.tengo + '/' + p.totalEsenc;
  $('#nPasos').textContent = st.hech + '/' + st.tot;
}

/* ------------------------------------------------------------ figura 3D */
let modo3d = 'fin', detras3d = false, despiece3d = false, ruth3d = null;
async function montar3D() {
  if (!$('#escena') || !window.RUTH3D) return;
  if (!ruth3d) { ruth3d = await window.RUTH3D.abrir(); if (!ruth3d) { $$('.m3d').forEach(b => b.remove()); return; } }
  const hueco = $('#escena'); if (!hueco) return;
  ruth3d.pintar(modo3d === 'yo' ? capasHechas() : 'todo');
  ruth3d.montar(hueco); hueco.classList.add('lista');
}

/* ------------------------------------------------------------ vista: inicio */
function vInicio() {
  const st = stats(), sig = siguiente(), p = presupuesto();
  const capas = capasHechas();
  const vacio = st.hech === 0;
  const c3 = modo3d === 'yo' ? capas : 'todo';
  let h = '<div class="mat hero"><div class="wrap">';
  h += '<div class="h-tit"><h1>Muñequito de bata de Ruth</h1></div>';
  h += '<div class="h-fig"><div class="escena" id="escena">' + F.svg({ capas: c3, fantasma: true, id: 'hero', titulo: modo3d === 'yo' ? 'Tu figura: ' + st.pct + ' %' : 'La figura terminada', clase: 'plano' }) + '</div>';
  h += '<div class="mandos"><div class="seg2" role="group" aria-label="Qué figura ver"><button data-act="ver-3d" data-v="fin" aria-pressed="' + (modo3d !== 'yo') + '">Terminada</button><button data-act="ver-3d" data-v="yo" aria-pressed="' + (modo3d === 'yo') + '">Como la llevas</button></div>';
  h += '<button class="m3d" data-act="detras-3d" aria-pressed="' + detras3d + '">Detrás</button><button class="m3d" data-act="despiece-3d" aria-pressed="' + despiece3d + '">Piezas</button></div></div>';
  h += '<div class="h-sig">';
  if (sig) {
    h += '<div class="next"><div class="k">' + (vacio ? 'Empieza por aquí' : 'Siguiente paso') + ' · fase ' + sig.f.num + '</div><h3>' + esc(sig.p.t) + '</h3>';
    h += '<div class="row"><a class="btn" href="#fase-' + sig.f.num + '" data-act="ir-paso" data-id="' + sig.p.id + '">Ver el paso</a><button class="btn acc" data-act="taller-abrir">Modo taller</button><button class="btn sec" data-act="marcar" data-id="' + sig.p.id + '">Hecho ✓</button></div></div>';
  } else {
    h += '<div class="next"><div class="k">¡Terminado!</div><h3>Ruth ya está en el bolsillo</h3><p class="small" style="margin:0">Haz una foto junto al dibujo original y guárdala en Progreso.</p></div>';
  }
  h += '</div><div class="h-info"><p class="lead">Figurita de 55 mm en arcilla polimérica que se engancha al bolsillo de la bata. Cada paso lleva su dibujo y sus medidas; al marcarlo, la pieza aparece en «Como la llevas».</p>';
  h += '<div class="stats"><div class="stat"><b>' + st.hech + ' / ' + st.tot + '</b><span>pasos hechos</span></div>';
  h += '<div class="stat"><b>' + p.tengo + ' / ' + p.totalEsenc + '</b><span>materiales clave</span></div>';
  h += '<div class="stat"><b>' + fDur(tiempoInvertido()) + '</b><span>de unas 8–10 h</span></div></div></div>';
  h += '</div></div>';

  // plan por días
  h += '<div class="band"><div class="wrap"><div class="sec-h"><div><h2>Plan de trabajo</h2><p class="muted">8–10 horas activas repartidas en 6 días, con esperas de horno, barniz y epoxi. ' + (S.inicio ? 'Fechas calculadas desde tu Día 1.' : '<a href="#progreso">Pon la fecha de inicio</a> y verás las fechas.') + '</p></div></div><div class="dias">';
  const hoy = new Date();
  D.calendario.forEach(c => {
    const fs = D.fases.filter(f => f.dia === c.dia);
    let tot = 0, hh = 0; fs.forEach(f => { const s = statsFase(f); tot += s.tot + s.ctot; hh += s.hech + s.chech; });
    const pct = tot ? Math.round(hh * 100 / tot) : 0;
    const fd = c.dia === 0 ? null : fechaDia(c.dia);
    const cls = pct === 100 ? 'hecho' : mismoDia(fd, hoy) ? 'hoy' : '';
    h += '<div class="dia ' + cls + '"><div class="d">Día ' + c.dia + '<small>' + (fd ? fFecha(fd) : c.dia === 0 ? 'antes' : '—') + '</small></div>';
    h += '<div><b>' + esc(c.tarea) + '</b><div class="small muted">' + esc(c.tiempo) + ' · ' + fs.map(f => '<a href="#fase-' + f.num + '">fase ' + f.num + '</a>').join(', ') + '</div><div class="mini"><i style="width:' + pct + '%"></i></div></div>';
    h += '<span class="tag ' + (pct === 100 ? 'g' : pct ? 'o' : '') + '">' + (pct === 100 ? 'hecho' : pct + ' %') + '</span></div>';
  });
  h += '</div></div></div>';

  return h;
}

/* ------------------------------------------------------------ vista: materiales */
function vMateriales() {
  const p = presupuesto();
  let h = '<div class="band"><div class="wrap">';
  h += '<div class="sec-h"><div><h2>Materiales y presupuesto</h2><p class="muted">Marca cada cosa como <b>Me falta</b>, <b>Pedido</b> o <b>Lo tengo</b>. Los precios son rangos orientativos con IVA; puedes anotar lo que pagaste.</p></div>';
  h += '<button class="btn" data-act="copiar-compra">Copiar lista de la compra</button></div>';
  h += '<div class="budget">';
  h += '<div class="card"><span>Te falta comprar</span><b>' + rango(p.faltaMin, p.faltaMax) + '</b><span>imprescindible</span></div>';
  h += '<div class="card"><span>Opcionales pendientes</span><b>' + rango(p.optMin, p.optMax) + '</b><span>si los quieres</span></div>';
  h += '<div class="card"><span>Pedidos en camino</span><b>' + p.pedidos + '</b><span>artículos</span></div>';
  h += '<div class="card"><span>Ya pagado</span><b>' + eur(p.pagado) + '</b><span>desde cero: ' + rango(p.cerMin, p.cerMax) + '</span></div>';
  h += '</div>';
  h += '<div class="chips" role="group" aria-label="Filtrar">';
  [['todos', 'Todo'], ['falta', 'Me falta'], ['pedido', 'Pedido'], ['tengo', 'Lo tengo']].forEach(([v, t]) => {
    const n = v === 'todos' ? '' : ' (' + D.materiales.filter(m => (S.opc || m.esencial) && estadoMat(m.id) === v).length + ')';
    h += '<button class="chip" data-act="filtro" data-v="' + v + '" aria-pressed="' + (S.filtro === v) + '">' + t + n + '</button>';
  });
  h += '<button class="chip" data-act="opcionales" aria-pressed="' + !!S.opc + '">Mostrar opcionales</button></div>';
  D.categorias.forEach(cat => {
    const items = D.materiales.filter(m => m.cat === cat.id && (S.opc || m.esencial) && (S.filtro === 'todos' || estadoMat(m.id) === S.filtro));
    if (!items.length) return;
    const tMin = items.filter(m => m.esencial).reduce((a, m) => a + m.min, 0), tMax = items.filter(m => m.esencial).reduce((a, m) => a + m.max, 0);
    h += '<div class="cat-h"><h3>' + esc(cat.nombre) + '</h3><span class="small muted nowrap">imprescindible: ' + rango(tMin, tMax) + '</span></div><div class="mats">';
    items.forEach(m => {
      const e = estadoMat(m.id);
      const usos = usosMat[m.id] ? Array.from(usosMat[m.id]).sort((a, b) => a - b) : [];
      h += '<div class="mat-item ' + e + '"><div><h4>' + esc(m.nombre) + ' ' + (m.esencial ? '' : '<span class="tag">opcional</span>') + (m.enCasa ? ' <span class="tag g">suele haber en casa</span>' : '') + '</h4>';
      h += '<div class="small">' + esc(m.cant) + ' · ' + esc(m.buscar) + '</div>';
      if (usos.length) h += '<div class="tiny muted">Se usa en: ' + usos.map(n => '<a href="#fase-' + n + '">fase ' + n + '</a>').join(', ') + '</div>';
      h += '</div><div class="p">' + (m.max ? rango(m.min, m.max) : 'en casa') + '</div>';
      h += '<div class="meta"><div class="seg" role="group" aria-label="Estado de ' + esc(m.nombre) + '">';
      [['falta', 'Me falta'], ['pedido', 'Pedido'], ['tengo', 'Lo tengo']].forEach(([v, t]) => { h += '<button data-act="estado-mat" data-id="' + m.id + '" data-v="' + v + '" aria-pressed="' + (e === v) + '">' + t + '</button>'; });
      h += '</div>';
      h += '<span class="links">' + m.links.map(l => '<a href="' + esc(l.u) + '" target="_blank" rel="noopener">' + esc(l.t) + ' ↗</a>').join('') + '</span>';
      if (m.max) h += '<label class="paid">Pagado <input type="text" inputmode="decimal" id="pg-' + m.id + '" data-precio="' + m.id + '" value="' + esc(S.precios[m.id] || '') + '" placeholder="€" aria-label="Precio pagado por ' + esc(m.nombre) + '"></label>';
      h += '</div></div>';
    });
    h += '</div>';
  });
  h += '<div class="note"><h4>Dónde comprar</h4><p>FIMO se vende en tiendas de manualidades y bellas artes, papelerías grandes y online. En tienda física eliges bloques blandos, sin grietas. Los enlaces son búsquedas ya preparadas para comparar precio y opiniones.</p></div>';
  h += '</div></div>';
  return h;
}
function listaCompra() {
  const lineas = ['Lista de la compra · Muñequito de bata (Ruth)', ''];
  D.categorias.forEach(cat => {
    const it = D.materiales.filter(m => m.cat === cat.id && estadoMat(m.id) !== 'tengo' && (m.esencial || S.opc) && !(m.enCasa && !m.max));
    if (!it.length) return;
    lineas.push(cat.nombre.toUpperCase());
    it.forEach(m => lineas.push('[ ] ' + m.nombre + ' — ' + m.cant + (m.max ? ' (' + rango(m.min, m.max) + ')' : '') + (m.esencial ? '' : ' · opcional') + (estadoMat(m.id) === 'pedido' ? ' · YA PEDIDO' : '')));
    lineas.push('');
  });
  const p = presupuesto();
  lineas.push('Imprescindible pendiente: ' + rango(p.faltaMin, p.faltaMax));
  return lineas.join('\n');
}

/* ------------------------------------------------------------ vista: pasos */
function vPasos() {
  const f = FASE[S.fase] || D.fases[0];
  const sf = statsFase(f);
  let h = '<div class="band"><div class="wrap">';
  h += '<div class="sec-h"><div><h2>Paso a paso</h2><p class="muted">11 fases con su punto de control. Los dibujos están a escala: en los primeros planos, cada cuadrito es 1 mm. Los temporizadores avisan con sonido.</p></div><button class="btn acc" data-act="taller-abrir">Modo taller (pantalla grande)</button></div>';
  h += '<div class="fases-nav" role="tablist" aria-label="Fases">';
  D.fases.forEach(x => {
    const s = statsFase(x);
    h += '<button role="tab" data-act="fase" data-id="' + x.id + '" aria-current="' + (x.id === f.id) + '" class="' + (s.completa ? 'ok' : '') + '"><b>Fase ' + x.num + (s.completa ? ' ✓' : '') + '</b><span>' + esc(x.titulo) + '</span><div class="mini"><i style="width:' + s.pct + '%"></i></div></button>';
  });
  h += '</div>';

  h += '<div class="card" style="padding:clamp(16px,3vw,28px)">';
  h += '<div class="fase-head"><div><div class="kicker">' + esc(f.etiqueta) + ' · ' + esc(f.tiempo) + '</div><h2 id="fase-titulo">Fase ' + f.num + ' · ' + esc(f.titulo) + '</h2>';
  h += '<p>' + f.intro + '</p>';
  h += '<div class="small"><b>' + sf.hech + ' de ' + sf.tot + ' pasos</b> · control ' + sf.chech + '/' + sf.ctot + '</div><div class="mini" style="max-width:340px"><i style="width:' + sf.pct + '%"></i></div>';
  h += '</div><div class="fig" title="Así queda al terminar esta fase">' + F.svg({ capas: capasHechas(f.num), fantasma: true, vistaPrevia: .12, id: 'ff' + f.num, titulo: 'Al terminar la fase ' + f.num }) + '<div class="tiny muted" style="text-align:center">al terminar</div></div></div>';

  const mats = new Set(); f.pasos.forEach(p => (p.mats || []).forEach(m => mats.add(m)));
  if (mats.size) {
    h += '<div class="small" style="margin-top:12px"><b>Necesitas</b></div><div class="needs">';
    mats.forEach(id => { const m = MAT[id]; if (!m) return; const e = estadoMat(id); h += '<a class="need ' + e + '" href="#materiales" title="' + (e === 'tengo' ? 'Lo tienes' : e === 'pedido' ? 'Pedido' : 'Te falta') + '">' + (e === 'tengo' ? '✓ ' : e === 'pedido' ? '⧗ ' : '! ') + esc(m.nombre.replace(/ \(.*\)$/, '')) + '</a>'; });
    h += '</div>';
  }

  h += '<ol class="pasos">';
  f.pasos.forEach((p, i) => {
    const hecho = !!S.pasos[p.id];
    const dib = DIB.svg(p.id);
    h += '<li class="paso' + (hecho ? ' done' : '') + (dib ? ' con-dib' : '') + '" id="p-' + p.id + '"><input type="checkbox" class="check" id="c-' + p.id + '" data-paso="' + p.id + '"' + (hecho ? ' checked' : '') + ' aria-labelledby="t-' + p.id + '"><div>';
    h += '<div class="num">Paso ' + f.num + '.' + (i + 1) + (p.opcional ? ' · <span class="tag">opcional</span>' : '') + (hecho ? ' · <span class="tag g">' + fFecha(new Date(S.pasos[p.id])) + ' ' + fHora(new Date(S.pasos[p.id])) + '</span>' : '') + '</div>';
    h += '<h4 id="t-' + p.id + '"><label for="c-' + p.id + '" style="cursor:pointer">' + esc(p.t) + '</label></h4><p>' + p.d + '</p>';
    if (p.med) h += '<div>' + p.med.map(x => '<span class="med">' + esc(x) + '</span>').join('') + '</div>';
    if (p.timer) h += '<div class="acts"><button class="btn sm" data-act="timer" data-min="' + p.timer.min + '" data-label="' + esc(p.timer.label) + '">⏱ ' + (p.timer.min >= 60 ? (p.timer.min / 60) + ' h' : p.timer.min + ' min') + ' · ' + esc(p.timer.label) + '</button></div>';
    h += '</div>' + (dib ? '<div class="lam">' + dib + '</div>' : '') + '</li>';
  });
  h += '</ol>';

  h += '<div class="control"><h3>Punto de control</h3><p class="small muted">No pases a la fase siguiente hasta marcarlo todo.</p>';
  f.control.forEach((c, i) => {
    const k = f.id + '-' + i;
    h += '<label><input type="checkbox" class="check" id="k-' + k + '" data-control="' + k + '"' + (S.control[k] ? ' checked' : '') + '><span>' + esc(c) + '</span></label>';
  });
  h += '</div>';
  if (f.falla.length) {
    h += '<details><summary>Si algo falla</summary><div>' + f.falla.map(x => '<p><b>' + esc(x[0]) + ':</b> ' + esc(x[1]) + '</p>').join('') + '</div></details>';
  }
  h += '<details' + (S.notas[f.id] ? ' open' : '') + '><summary>Notas de esta fase</summary><div><textarea id="nota-' + f.id + '" data-nota="' + f.id + '" placeholder="Posición del dial, mezclas, qué cambiarías…">' + esc(S.notas[f.id] || '') + '</textarea></div></details>';
  h += '<details open><summary>Fotos de esta fase</summary><div><p class="small muted">Fotografía cada fase: es tu control de calidad. Se guardan solo en este dispositivo.</p><div class="photos" id="fotos-' + f.id + '"></div>';
  h += '<span class="btn sec sm filebtn" style="margin-top:10px">+ Añadir foto<input type="file" accept="image/*" capture="environment" data-foto="' + f.id + '" aria-label="Añadir foto"></span></div></details>';
  const idx = D.fases.indexOf(f);
  h += '<div class="fase-foot">' + (idx > 0 ? '<button class="btn sec" data-act="fase" data-id="' + D.fases[idx - 1].id + '">← Fase ' + (f.num - 1) + '</button>' : '<span></span>') + (idx < D.fases.length - 1 ? '<button class="btn" data-act="fase" data-id="' + D.fases[idx + 1].id + '">Fase ' + (f.num + 1) + ' →</button>' : '') + '</div>';
  h += '</div></div></div>';
  return h;
}

/* ------------------------------------------------------------ vista: progreso */
function vProgreso() {
  const st = stats();
  let h = '<div class="band"><div class="wrap"><div class="sec-h"><div><h2>Tu progreso</h2><p class="muted">Todo se guarda solo. ' + (nube.ref ? 'Se sincroniza con tu cuenta.' : 'Se guarda en este navegador; usa «Copia de seguridad» para pasarlo a otro dispositivo.') + '</p></div></div>';
  h += '<div class="grid2"><div class="card"><div class="prog-top">' + anillo(st.pct, 150, 16, 'var(--verde2)', 'var(--line)', st.pct + ' %');
  h += '<div><div class="small muted">Pasos</div><div class="clock">' + st.hech + ' / ' + st.tot + '</div><div class="small muted">Fases completas: ' + D.fases.filter(f => statsFase(f).completa).length + ' de ' + D.fases.length + '</div></div></div>';
  h += '<div class="fase-bars" style="margin-top:16px">';
  D.fases.forEach(f => { const s = statsFase(f); h += '<button class="fase-bar" data-act="ir-fase" data-id="' + f.id + '"><div><span>Fase ' + f.num + ' · ' + esc(f.titulo) + '</span><div class="bar"><i style="width:' + s.pct + '%"></i></div></div><em>' + s.pct + ' %</em></button>'; });
  h += '</div></div>';

  h += '<div style="display:grid;gap:16px;align-content:start">';
  h += '<div class="card"><h3>Fecha de inicio</h3><p class="small muted">El Día 1 es el de las pruebas. El calendario de Inicio se ajusta solo.</p><input type="date" id="inicio" value="' + esc(S.inicio) + '" aria-label="Fecha del Día 1">';
  if (S.inicio) { const fin = fechaDia(6); h += '<p class="small" style="margin:8px 0 0">Entrega prevista: <b>' + fFecha(fin) + '</b> (+1 día de colchón).</p>'; }
  h += '</div>';
  h += '<div class="card"><h3>Tiempo de trabajo</h3><div class="clock" id="reloj">' + fDur(tiempoInvertido()) + '</div><p class="small muted">Estimado: 8–10 h activas. ' + S.sesiones.length + ' sesiones.</p>';
  h += '<div class="chips">' + (S.activa ? '<button class="btn acc" data-act="sesion-parar">■ Parar sesión</button>' : '<button class="btn" data-act="sesion-iniciar">▶ Empezar sesión</button>') + (S.sesiones.length ? '<button class="btn sec" data-act="sesion-borrar">Borrar última</button>' : '') + '</div></div>';
  h += '</div></div>';

  h += '<div class="grid2" style="margin-top:16px"><div class="card"><h3>Historial</h3>';
  h += S.log.length ? '<ul class="log">' + S.log.slice(0, 60).map(l => { const d = new Date(l.ts); return '<li><span>' + esc(l.t) + '</span><time>' + fFecha(d) + ' ' + fHora(d) + '</time></li>'; }).join('') + '</ul>' : '<p class="muted small">Aún no hay actividad. Marca tu primer paso.</p>';
  h += '</div><div class="card"><h3>Fotos</h3><p class="small muted">Todas las fotos de las fases (solo en este dispositivo).</p><div class="photos" id="fotos-todas"></div></div></div>';

  h += '<div class="card" style="margin-top:16px"><h3>Copia de seguridad</h3><p class="small muted">Exporta tu progreso (pasos, materiales, notas y tiempos; las fotos no) para guardarlo o pasarlo a otro dispositivo.</p><div class="chips"><button class="btn sec" data-act="exportar">Copiar progreso</button><button class="btn sec" data-act="descargar">Descargar copia (.json)</button><button class="btn sec" data-act="importar">Importar progreso</button><button class="btn sec" data-act="reset" style="color:var(--warn)">Empezar de cero</button></div></div>';
  h += '</div></div>';
  return h;
}

/* ------------------------------------------------------------ vista: referencia */
function vReferencia() {
  const dens = D.resumen.densidad / 1000;
  let h = '<div class="band"><div class="wrap"><div class="sec-h"><div><h2>Medidas y ayuda</h2><p class="muted">Todo lo que consultarás mientras trabajas. Las medidas salen de tu dibujo calcado a escala real.</p></div></div>';
  h += '<div class="chips scroll" style="flex-wrap:nowrap;margin-bottom:8px">' + [['r-piezas', 'Piezas'], ['r-cotas', 'Cotas'], ['r-colores', 'Colores'], ['r-grosores', 'Grosores'], ['r-calibre', 'Calibre 1:1'], ['r-plantilla', 'Plantilla'], ['r-problemas', 'Problemas'], ['r-seguridad', 'Seguridad'], ['r-dibujo', 'Tu dibujo']].map(([id, t]) => '<a class="chip" style="flex:none;text-decoration:none;color:inherit;display:inline-flex;align-items:center" href="#' + id + '" data-act="ancla">' + t + '</a>').join('') + '</div>';

  // piezas
  let total = 0;
  h += '<h3 id="r-piezas" style="margin-top:20px">Despiece (13 piezas)</h3><div class="card scroll"><table class="stack"><thead><tr><th>N.º</th><th>Pieza</th><th>Color</th><th>Medida</th><th>Grosor</th><th>Peso</th><th>Cómo</th></tr></thead><tbody>';
  D.piezas.forEach(p => { const g = p.area * p.esp * dens; total += g; const c = COLOR[p.color]; h += '<tr><td class="n">' + p.n + '</td><td><b>' + esc(p.nombre) + '</b></td><td><span class="sw" style="background:' + c.hex + '"></span>' + esc(c.fimo.replace(/ \+.*/, '')) + '</td><td class="nowrap">' + esc(p.medida) + '</td><td class="nowrap">' + esc(p.grosor) + '</td><td class="n">' + num(g, g < 0.1 ? 2 : 1) + ' g</td><td class="small">' + esc(p.como) + (p.bola ? ' <span class="med">bola Ø ' + num(p.bola, 1) + ' mm</span>' : '') + '</td></tr>'; });
  h += '<tr><td></td><td><b>Total</b></td><td></td><td></td><td></td><td class="n"><b>' + num(total, 1) + ' g</b></td><td class="small">+ clip y epoxi ≈ 13 g. Densidad FIMO soft ' + num(D.resumen.densidad, 1) + ' g/cm³.</td></tr></tbody></table></div>';

  // cotas
  h += '<h3 id="r-cotas" style="margin-top:26px">Cotas clave</h3><div class="grid2"><div class="card scroll"><table><tbody>' + D.cotas.map(c => '<tr><th style="width:34%">' + esc(c[0]) + '</th><td>' + esc(c[1]) + '</td></tr>').join('') + '</tbody></table></div>';
  h += '<div class="card" style="display:grid;place-items:center">' + F.svg({ capas: 'todo', fantasma: false, id: 'cotas', titulo: 'Figura terminada' }).replace('class="figura"', 'class="figura" style="width:min(220px,60vw)"') + '<div class="tiny muted">Figura terminada (vectorial, calcada de tu dibujo)</div></div></div>';

  // colores
  h += '<h3 id="r-colores" style="margin-top:26px">Paleta y mezclas</h3><p class="small muted">El color apenas cambia al hornear, pero la pantalla engaña: compara siempre fichas horneadas con el dibujo impreso a luz natural.</p><div class="colores">';
  D.colores.forEach(c => { h += '<div class="card color"><div class="big" style="background:' + c.hex + '"></div><div><b>' + esc(c.nombre) + '</b><div class="small">' + esc(c.fimo) + '</div><p class="small" style="margin:6px 0">' + esc(c.receta) + '</p><div class="tiny muted">Necesario ≈ ' + num(c.necesario, 2) + ' g · prepara ' + esc(c.preparar) + ' · ' + esc(c.usos) + '</div></div></div>'; });
  h += '</div><div class="note"><h4>Que el blanco no se ensucie</h4><p>Limpia baldosa y herramientas con toallitas sin perfume antes de tocar el blanco, no lo dejes junto al verde o el naranja y guarda cada color por separado en papel de horno.</p></div>';

  // grosores
  h += '<h3 id="r-grosores" style="margin-top:26px">Guías de grosor</h3><div class="grid2"><div class="card scroll"><table class="stack"><thead><tr><th>Grosor</th><th>Para</th><th>Guía (2 pilas)</th></tr></thead><tbody>' + D.grosores.map(g => '<tr><td class="nowrap"><b>' + esc(g.mm) + ' mm</b></td><td>' + esc(g.para) + '</td><td>' + esc(g.guia) + (g.alt ? '<div class="tiny muted">o ' + esc(g.alt) + '</div>' : '') + '</td></tr>').join('') + '</tbody></table></div>';
  h += '<div class="card"><b>Grosor de las monedas de euro</b><table><tbody>' + D.monedas.map(m => '<tr><td>' + esc(m.m) + '</td><td class="n">' + num(m.g) + ' mm</td></tr>').join('') + '</tbody></table><p class="tiny muted" style="margin:6px 0 0">Combínalas para cualquier grosor. Folio de 80 g ≈ 0,1 mm.</p></div></div>';

  // calibre
  const k = S.cal || 3.78;
  h += '<h3 id="r-calibre" style="margin-top:26px">Calibre en pantalla (1:1)</h3><div class="card"><p class="small">Para ver piezas y bolas a tamaño real en esta pantalla, calíbrala una vez: apoya una <b>tarjeta bancaria</b> (85,6 mm) sobre el rectángulo y mueve el control hasta que coincidan. No pongas arcilla sobre la pantalla: compara al lado.</p>';
  h += '<div class="card-cal" id="tarjeta" style="width:' + (85.6 * k) + 'px;height:' + (53.98 * k) + 'px;max-width:100%">tarjeta 85,6 × 54 mm</div>';
  h += '<label class="small"><b>Ajuste</b> <input type="range" id="calib" min="2.4" max="8" step="0.01" value="' + k + '" style="width:min(420px,100%)" aria-label="Calibrar tamaño"></label> <span class="tiny muted" id="calTxt">' + (S.cal ? 'Calibrado: ' + num(S.cal, 2) + ' px/mm' : 'Sin calibrar (estimación)') + '</span>';
  h += '<div class="cal-area" id="calArea" style="margin-top:12px">' + areaCalibre(k) + '</div></div>';

  // plantilla
  h += '<h3 id="r-plantilla" style="margin-top:26px">Plantilla de corte 1:1</h3><div class="card"><p class="small">Descarga el PDF, imprímelo al <b>100 %</b> («tamaño real») en A4 y comprueba que la regla mide 50 mm.</p><button class="btn" data-act="plantilla-pdf">Descargar plantilla en PDF</button><div class="hoja">' + F.plantilla({ pantalla: true }) + '</div></div>';

  // problemas
  h += '<h3 id="r-problemas" style="margin-top:26px">Problemas frecuentes</h3><input type="search" class="search" id="buscaProb" placeholder="Buscar: grietas, barniz, ojos…" aria-label="Buscar problema"><div class="card scroll" style="margin-top:10px"><table class="stack" id="tablaProb"><thead><tr><th>Problema</th><th>Causa probable</th><th>Solución</th></tr></thead><tbody>' + D.problemas.map(p => '<tr><td><b>' + esc(p[0]) + '</b></td><td>' + esc(p[1]) + '</td><td>' + esc(p[2]) + '</td></tr>').join('') + '</tbody></table></div>';

  // seguridad
  h += '<h3 id="r-seguridad" style="margin-top:26px">Seguridad</h3><div class="card"><ul>' + D.seguridad.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul><p class="small muted" style="margin:0">Fuentes de los datos técnicos:</p><ul class="fuentes small">' + D.fuentes.map(f => '<li><a href="' + esc(f.u) + '" target="_blank" rel="noopener">' + esc(f.t) + ' ↗</a></li>').join('') + '</ul></div>';

  h += '<details style="margin-top:26px"><summary>Qué cambió respecto a la guía v2</summary><div class="grid2">' + D.cambios.map(c => '<p class="small" style="margin:0"><b>' + esc(c.t) + '.</b> ' + esc(c.d) + '</p>').join('') + '</div></details>';

  // dibujo
  h += '<h3 id="r-dibujo" style="margin-top:26px">Tu dibujo y la figura de la guía</h3><div class="grid2"><div class="card" style="text-align:center"><img class="drawing" src="' + window.DIBUJO_ORIGINAL + '" alt="Dibujo original de Ruth con bata"><div class="tiny muted">Dibujo original</div></div><div class="card" style="text-align:center">' + F.svg({ capas: 'todo', fantasma: false, id: 'cmp', titulo: 'Figura vectorial' }).replace('class="figura"', 'class="figura" style="width:min(200px,50vw)"') + '<div class="tiny muted">Calco vectorial en milímetros usado en la guía</div></div></div>';
  h += '</div></div>';
  return h;
}
function areaCalibre(k) {
  let h = '<figure><div style="width:' + 27.2 * k + 'px;height:' + 57 * k + 'px">' + F.svg({ capas: 'todo', fantasma: false, id: 'cal' }).replace('class="figura"', 'class="figura" style="width:100%;height:100%"') + '</div>figura 55 mm</figure>';
  [1, 1.2, 2, 3, 3.2, 4, 5, 6, 6.2, 8].forEach(d => { h += '<figure><span class="circ" style="width:' + d * k + 'px;height:' + d * k + 'px"></span><br>Ø ' + num(d, 1) + '</figure>'; });
  [[6.6, 'cuerpo'], [8.9, 'cabeza']].forEach(([g, t]) => { h += '<figure><span style="display:inline-block;width:' + 22 * k + 'px;height:' + g * k + 'px;background:#e4f2e9;border:1.5px solid #1d6a46;border-radius:2px"></span><br>' + num(g, 1) + ' mm · ' + t + '</figure>'; });
  h += '<figure><span style="display:inline-block;width:' + 50 * k + 'px;border-top:2px solid #1d6a46"></span><br>50 mm</figure>';
  return h;
}

/* ------------------------------------------------------------ fotos (IndexedDB) */
const fotos = {
  db: null, ok: null, urls: [],
  async abrir() {
    if (this.ok !== null) return this.ok;
    try {
      this.db = await new Promise((res, rej) => { const r = indexedDB.open('ruth-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
      this.ok = true;
    } catch (e) { this.ok = false; }
    return this.ok;
  },
  os(m) { return this.db.transaction('f', m).objectStore('f'); },
  put(rec) { return new Promise((res, rej) => { const q = this.os('readwrite').put(rec); q.onsuccess = () => res(); q.onerror = () => rej(q.error); }); },
  todas() { return new Promise((res, rej) => { const q = this.os('readonly').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => rej(q.error); }); },
  borrar(id) { return new Promise((res, rej) => { const q = this.os('readwrite').delete(id); q.onsuccess = () => res(); q.onerror = () => rej(q.error); }); }
};
async function comprimir(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
  } finally { URL.revokeObjectURL(url); }
}
async function pintarFotos() {
  const cajas = $$('[id^="fotos-"]');
  if (!cajas.length) return;
  if (!(await fotos.abrir())) { cajas.forEach(c => { c.innerHTML = '<p class="small muted">Este navegador no permite guardar fotos aquí.</p>'; }); $$('[data-foto]').forEach(i => i.closest('.filebtn').remove()); return; }
  let todas = [];
  try { todas = await fotos.todas(); } catch (e) { }
  fotos.urls.forEach(u => URL.revokeObjectURL(u)); fotos.urls = [];
  todas.sort((a, b) => a.ts - b.ts);
  cajas.forEach(c => {
    const fid = c.id.slice(6);
    const lista = fid === 'todas' ? todas : todas.filter(x => x.fase === fid);
    if (!lista.length) { c.innerHTML = '<p class="small muted" style="grid-column:1/-1;margin:0">Sin fotos todavía.</p>'; return; }
    c.innerHTML = lista.map(x => { const u = URL.createObjectURL(x.blob); fotos.urls.push(u); return '<figure><img src="' + u + '" alt="Foto de la fase ' + esc(FASE[x.fase] ? FASE[x.fase].num : '') + '" data-act="ver-foto" data-u="' + u + '"><button data-act="borrar-foto" data-id="' + esc(x.id) + '" aria-label="Borrar foto">×</button></figure>'; }).join('');
  });
}

/* ------------------------------------------------------------ temporizadores */
let actx = null;
const avisados = new Set();
function audio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; } }
function pitido() {
  if (!actx) return;
  try {
    const t = actx.currentTime;
    [0, .35, .7, 1.4, 1.75, 2.1].forEach(d => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = 880; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.35, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .25); o.start(t + d); o.stop(t + d + .3); });
  } catch (e) { }
}
function iniciarTimer(min, label) {
  audio();
  S.timers.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), label, end: Date.now() + min * 60000, dur: min * 60000 });
  anotar('Temporizador: ' + label);
  guardar(); pintarTimers();
  toast('⏱ ' + label + ': ' + (min >= 60 ? fDur(min * 60000) : min + ' min'));
}
function pintarTimers() {
  const c = $('#timers');
  const ahora = Date.now();
  c.innerHTML = S.timers.map(t => {
    const rest = t.end - ahora, fin = rest <= 0;
    let txt;
    if (fin) txt = '¡Listo!';
    else { const s = Math.ceil(rest / 1000), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60; txt = (hh ? hh + ':' + String(mm).padStart(2, '0') : mm) + ':' + String(ss).padStart(2, '0'); }
    const extra = !fin && t.dur >= 7200000 ? ' · ' + fFecha(new Date(t.end)) + ' ' + fHora(new Date(t.end)) : '';
    return '<div class="timer' + (fin ? ' fin' : '') + '" data-tid="' + t.id + '"><div class="tl">' + esc(t.label) + extra + '<b>' + txt + '</b></div>' + (fin ? '' : '<button data-act="timer-mas" data-id="' + t.id + '" aria-label="Añadir 5 minutos">+5</button>') + '<button data-act="timer-quitar" data-id="' + t.id + '" aria-label="Quitar temporizador">' + (fin ? 'OK' : '×') + '</button></div>';
  }).join('');
}
function tic() {
  const ahora = Date.now();
  S.timers.forEach(t => {
    if (t.end <= ahora && !avisados.has(t.id)) {
      avisados.add(t.id);
      if (ahora - t.end < 120000) { pitido(); try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) { } }
      toast('⏰ ' + t.label + ': ¡tiempo!');
    }
  });
  if (S.timers.length) pintarTimers();
  const pend = S.timers.filter(t => t.end <= ahora).length;
  document.title = (pend ? '⏰ ' : '') + 'Muñequito de bata · Ruth';
  if (S.activa) { const r = $('#reloj'); if (r) r.textContent = fDur(tiempoInvertido()); }
}

/* ------------------------------------------------------------ modo taller */
let tallerIdx = 0, wake = null;
function tallerAbrir() {
  const s = siguiente();
  tallerIdx = s ? PASOS.indexOf(s) : PASOS.length - 1;
  $('#taller').classList.add('on');
  document.body.style.overflow = 'hidden'; document.body.classList.add('en-taller');
  tallerPintar();
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { wake = w; }).catch(() => { }); } catch (e) { }
}
function tallerCerrar() {
  $('#taller').classList.remove('on'); document.body.style.overflow = ''; document.body.classList.remove('en-taller');
  try { wake && wake.release(); } catch (e) { } wake = null;
  rerender();
}
function tallerPintar() {
  const x = PASOS[tallerIdx]; if (!x) return;
  const { f, p, i } = x;
  const st = stats();
  $('#tallerBar').style.width = st.pct + '%'; $('#tallerPct').textContent = st.pct + ' %';
  const hecho = !!S.pasos[p.id];
  let h = '<div class="kicker">Fase ' + f.num + ' · ' + esc(f.titulo) + ' — paso ' + (i + 1) + ' de ' + f.pasos.length + (p.opcional ? ' · opcional' : '') + '</div>';
  h += '<h2>' + esc(p.t) + (hecho ? ' <span class="tag g" style="font-size:14px;vertical-align:middle">hecho</span>' : '') + '</h2>';
  const dib = DIB.svg(p.id);
  if (dib) h += '<div class="lam grande">' + dib + '</div>';
  h += '<p>' + p.d + '</p>';
  if (p.med) h += '<div style="margin:8px 0">' + p.med.map(m => '<span class="med" style="font-size:16px">' + esc(m) + '</span>').join('') + '</div>';
  if (p.timer) h += '<p><button class="btn acc" data-act="timer" data-min="' + p.timer.min + '" data-label="' + esc(p.timer.label) + '">⏱ Iniciar ' + (p.timer.min >= 60 ? fDur(p.timer.min * 60000) : p.timer.min + ' min') + ' · ' + esc(p.timer.label) + '</button></p>';
  if (p.mats && p.mats.length) h += '<div class="small muted" style="margin-top:12px">Necesitas</div><div class="needs">' + p.mats.map(id => MAT[id] ? '<span class="need ' + estadoMat(id) + '">' + esc(MAT[id].nombre.replace(/ \(.*\)$/, '')) + '</span>' : '').join('') + '</div>';
  if (p.opcional) h += '<p><button class="btn sec sm" data-act="taller-saltar">Saltar este paso opcional</button></p>';
  const ultimo = f.pasos.length - 1 === i;
  if (ultimo) h += '<div class="control" style="margin-top:20px"><h3>Punto de control de la fase ' + f.num + '</h3>' + f.control.map((c, j) => { const k = f.id + '-' + j; return '<label><input type="checkbox" class="check" id="tk-' + k + '" data-control="' + k + '"' + (S.control[k] ? ' checked' : '') + '><span>' + esc(c) + '</span></label>'; }).join('') + '</div>';
  if (!dib) h += '<div style="max-width:120px;margin:18px auto 0">' + F.svg({ capas: capasHechas(), fantasma: true, vistaPrevia: .12, id: 'tall' }) + '</div>';
  $('#tallerBody').innerHTML = h;
  $('#tallerBody').scrollTop = 0;
  $('[data-act="taller-ant"]').disabled = tallerIdx === 0;
  $('[data-act="taller-hecho"]').textContent = hecho ? 'Siguiente →' : 'Hecho ✓ · siguiente';
}
function tallerAvanzar() {
  let j = tallerIdx + 1;
  while (j < PASOS.length && S.pasos[PASOS[j].p.id]) j++;
  if (j >= PASOS.length) { toast('¡Has llegado al final!'); tallerCerrar(); return; }
  tallerIdx = j; tallerPintar();
}

/* ------------------------------------------------------------ acciones */
function marcarPaso(id, valor) {
  const x = PASOS.find(y => y.p.id === id); if (!x) return;
  const antes = statsFase(x.f).completa;
  if (valor) { S.pasos[id] = Date.now(); anotar('✓ ' + x.f.num + '.' + (x.i + 1) + ' ' + x.p.t); }
  else { delete S.pasos[id]; anotar('↺ Desmarcado ' + x.f.num + '.' + (x.i + 1) + ' ' + x.p.t); }
  guardar();
  if (!antes && statsFase(x.f).completa) { anotar('★ Fase ' + x.f.num + ' completada'); toast('★ ¡Fase ' + x.f.num + ' completada!'); }
}
function marcarControl(k, valor) {
  const fid = k.split('-')[0]; const f = FASE[fid];
  const antes = statsFase(f).completa;
  if (valor) S.control[k] = Date.now(); else delete S.control[k];
  guardar();
  if (!antes && statsFase(f).completa) { anotar('★ Fase ' + f.num + ' completada'); toast('★ ¡Fase ' + f.num + ' completada!'); }
}

let vista = 'inicio';
const VISTAS = { inicio: vInicio, materiales: vMateriales, pasos: vPasos, progreso: vProgreso, referencia: vReferencia };
function render(v) {
  const sec = $('#v-' + v);
  sec.innerHTML = VISTAS[v]();
  if (v === 'pasos' || v === 'progreso') pintarFotos();
  if (v === 'inicio') montar3D();
}
function rerender() {
  const a = document.activeElement, id = a && a.id;
  render(vista); renderTop();
  if (id) { const e = document.getElementById(id); if (e && !$('#taller').classList.contains('on')) e.focus({ preventScroll: true }); }
}
function renderTodo() { rerender(); pintarTimers(); }
function ruta() {
  let h = (location.hash || '#inicio').slice(1), ancla = null;
  if (/^fase-\d+$/.test(h)) { const f = FASE['f' + h.split('-')[1]]; if (f) { S.fase = f.id; } h = 'pasos'; }
  if (/^r-[a-z]+$/.test(h)) { ancla = h; h = 'referencia'; }
  if (!VISTAS[h]) h = 'inicio';
  const cambia = h !== vista || h === 'pasos';
  vista = h;
  $$('[data-view]').forEach(s => { s.hidden = s.dataset.view !== h; });
  $$('nav.tabs a').forEach(a => { if (a.dataset.tab === h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  render(h); renderTop();
  if (ancla) { const e = document.getElementById(ancla); if (e) e.scrollIntoView(); }
  else if (cambia) window.scrollTo(0, 0);
}

document.addEventListener('click', async e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act, id = t.dataset.id;
  switch (a) {
    case 'marcar': marcarPaso(id, true); rerender(); break;
    case 'ir-paso': { const x = PASOS.find(y => y.p.id === id); if (x) { S.fase = x.f.id; setTimeout(() => { const el = document.getElementById('p-' + id); if (el) el.scrollIntoView({ block: 'center' }); }, 60); } break; }
    case 'ver-3d': modo3d = t.dataset.v; rerender(); { const b = $('[data-act="ver-3d"][data-v="' + modo3d + '"]'); if (b) b.focus({ preventScroll: true }); } break;
    case 'detras-3d': detras3d = !detras3d; t.setAttribute('aria-pressed', detras3d); if (ruth3d) ruth3d.mirar(detras3d); break;
    case 'despiece-3d': despiece3d = !despiece3d; t.setAttribute('aria-pressed', despiece3d); if (despiece3d) { detras3d = false; const b = $('[data-act="detras-3d"]'); if (b) b.setAttribute('aria-pressed', false); } if (ruth3d) ruth3d.despiece(despiece3d); break;
    case 'fase': { S.fase = id; guardar(); const destino = '#fase-' + FASE[id].num; if (location.hash !== destino) location.hash = destino; else ruta(); break; }
    case 'ir-fase': location.hash = 'fase-' + FASE[id].num; break;
    case 'filtro': S.filtro = t.dataset.v; guardar(); rerender(); break;
    case 'opcionales': S.opc = !S.opc; guardar(); rerender(); break;
    case 'estado-mat': { const v = t.dataset.v; S.mats[id] = v; anotar((v === 'tengo' ? '✓ Tengo: ' : v === 'pedido' ? '⧗ Pedido: ' : '! Falta: ') + MAT[id].nombre); guardar(); rerender(); break; }
    case 'copiar-compra': copiar(listaCompra(), 'Lista de la compra copiada'); break;
    case 'timer': iniciarTimer(+t.dataset.min, t.dataset.label); break;
    case 'timer-quitar': S.timers = S.timers.filter(x => x.id !== id); avisados.delete(id); guardar(); pintarTimers(); break;
    case 'timer-mas': { const x = S.timers.find(y => y.id === id); if (x) { x.end += 300000; x.dur += 300000; guardar(); pintarTimers(); } break; }
    case 'taller-abrir': tallerAbrir(); break;
    case 'taller-cerrar': tallerCerrar(); break;
    case 'taller-ant': if (tallerIdx > 0) { tallerIdx--; tallerPintar(); } break;
    case 'taller-hecho': { const x = PASOS[tallerIdx]; if (!S.pasos[x.p.id]) marcarPaso(x.p.id, true); renderTop(); tallerAvanzar(); break; }
    case 'taller-saltar': tallerAvanzar(); break;
    case 'sesion-iniciar': S.activa = Date.now(); anotar('▶ Sesión iniciada'); guardar(); rerender(); break;
    case 'sesion-parar': if (S.activa) { S.sesiones.push({ a: S.activa, b: Date.now() }); anotar('■ Sesión de ' + fDur(Date.now() - S.activa)); S.activa = null; guardar(); rerender(); } break;
    case 'sesion-borrar': modal('¿Borrar la última sesión?', '<p>Se quitará del tiempo total.</p>', [{ t: 'Cancelar' }, { t: 'Borrar', cls: 'acc', fn: () => { S.sesiones.pop(); guardar(); rerender(); } }]); break;
    case 'exportar': copiar(JSON.stringify(S, null, 1), 'Progreso copiado al portapapeles'); break;
    case 'descargar': descargar('progreso-ruth-' + hoyISO() + '.json', JSON.stringify(S, null, 1)); break;
    case 'importar': modal('Importar progreso', '<p class="small">Pega aquí el texto exportado o elige el archivo .json.</p><textarea id="impTxt" style="min-height:160px"></textarea><p><input type="file" accept="application/json,.json" id="impFile"></p>', [{ t: 'Cancelar' }, { t: 'Importar', cls: '', fn: importar }]); break;
    case 'reset': modal('¿Empezar de cero?', '<p>Se borran pasos, materiales, notas, tiempos y temporizadores de este navegador' + (nube.ref ? ' y de tu cuenta' : '') + '. Las fotos se conservan. Exporta antes si quieres una copia.</p>', [{ t: 'Cancelar' }, { t: 'Borrar todo', cls: 'acc', fn: () => { S = def(); guardar(); renderTodo(); toast('Progreso reiniciado'); } }]); break;
    case 'plantilla-pdf': plantillaPDF(t); break;
    case 'ver-foto': modal('Foto', '<div class="lightbox"><img src="' + esc(t.dataset.u) + '" alt="Foto ampliada"></div>'); break;
    case 'borrar-foto': modal('¿Borrar esta foto?', '', [{ t: 'Cancelar' }, { t: 'Borrar', cls: 'acc', fn: async () => { try { await fotos.borrar(id); } catch (er) { } pintarFotos(); } }]); break;
    case 'ancla': break;
  }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.paso) { marcarPaso(t.dataset.paso, t.checked); rerender(); return; }
  if (t.dataset.control) { marcarControl(t.dataset.control, t.checked); if ($('#taller').classList.contains('on')) { renderTop(); } else rerender(); return; }
  if (t.dataset.precio) { S.precios[t.dataset.precio] = t.value.trim(); guardar(); rerender(); return; }
  if (t.id === 'inicio') { S.inicio = t.value; anotar('Fecha de inicio: ' + (t.value || '—')); guardar(); rerender(); return; }
  if (t.dataset.foto) {
    const file = t.files && t.files[0]; if (!file) return;
    try { const blob = await comprimir(file); await fotos.put({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), fase: t.dataset.foto, ts: Date.now(), blob }); anotar('📷 Foto en fase ' + FASE[t.dataset.foto].num); guardar(); toast('Foto guardada'); }
    catch (er) { toast('No se pudo guardar la foto'); }
    pintarFotos(); return;
  }
  if (t.id === 'calib') { S.cal = +t.value; guardar(); }
});
let notaT = null;
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.nota) { S.notas[t.dataset.nota] = t.value; clearTimeout(notaT); notaT = setTimeout(guardar, 700); }
  if (t.id === 'calib') { const k = +t.value; const c = $('#tarjeta'); c.style.width = 85.6 * k + 'px'; c.style.height = 53.98 * k + 'px'; $('#calArea').innerHTML = areaCalibre(k); $('#calTxt').textContent = 'Calibrado: ' + num(k, 2) + ' px/mm'; }
  if (t.id === 'buscaProb') { const q = t.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); $$('#tablaProb tbody tr').forEach(r => { r.hidden = q && !r.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q); }); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#modal').classList.contains('on')) cerrarModal(); else if ($('#taller').classList.contains('on')) tallerCerrar(); }
  if ($('#taller').classList.contains('on') && !$('#modal').classList.contains('on') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
    if (e.key === 'ArrowRight') { e.preventDefault(); $('[data-act="taller-hecho"]').click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); $('[data-act="taller-ant"]').click(); }
  }
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') cerrarModal(); });
async function importar() {
  let txt = ($('#impTxt') || {}).value || '';
  const f = $('#impFile') && $('#impFile').files[0];
  if (!txt.trim() && f) txt = await f.text();
  try {
    const o = JSON.parse(txt);
    if (!o || typeof o !== 'object' || o.v !== 3 || typeof o.pasos !== 'object') throw new Error('formato');
    S = Object.assign(def(), o); guardar(); renderTodo(); toast('Progreso importado');
  } catch (e) { toast('Ese texto no es un progreso válido'); return false; }
}
/* PDF A4 con la plantilla a tamaño real: el SVG se dibuja a 400 ppp y se
   incrusta como imagen de 180 × 182 mm exactos. */
async function plantillaPDF(boton) {
  boton.disabled = true;
  try {
    const W = 180, H = 182, k = 400 / 25.4, url = URL.createObjectURL(new Blob([F.plantilla({ pantalla: false })], { type: 'image/svg+xml' }));
    const img = new Image(); await new Promise((ok, mal) => { img.onload = ok; img.onerror = mal; img.src = url; });
    const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    const jpg = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .93))).arrayBuffer());
    const pt = mm => (mm * 72 / 25.4).toFixed(4), enc = new TextEncoder(), trozos = [], pos = []; let n = 0;
    const mete = d => { const b = typeof d === 'string' ? enc.encode(d) : d; trozos.push(b); n += b.length; };
    const obj = (i, cab, flujo) => { pos[i] = n; mete(i + ' 0 obj\n' + cab); if (flujo) { mete('\nstream\n'); mete(flujo); mete('\nendstream'); } mete('\nendobj\n'); };
    const dib = enc.encode('q ' + pt(W) + ' 0 0 ' + pt(H) + ' ' + pt(15) + ' ' + pt(297 - 15 - H) + ' cm /P Do Q');
    mete('%PDF-1.4\n');
    obj(1, '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>');
    obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
    obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + pt(210) + ' ' + pt(297) + ']/Resources<</XObject<</P 4 0 R>>>>/Contents 5 0 R>>');
    obj(4, '<</Type/XObject/Subtype/Image/Width ' + c.width + '/Height ' + c.height + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + jpg.length + '>>', jpg);
    obj(5, '<</Length ' + dib.length + '>>', dib);
    const xref = n; mete('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map(i => String(pos[i]).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n' + xref + '\n%%EOF\n');
    await descargar('plantilla-ruth-1a1.pdf', new Blob(trozos, { type: 'application/pdf' }), 'No se pudo guardar: usa el Anexo A de la guía en PDF');
  } catch (e) { toast('No se pudo crear el PDF: usa el Anexo A de la guía'); }
  boton.disabled = false;
}

/* ------------------------------------------------------------ arranque */
$('#brandFig').innerHTML = F.svg({ capas: 'todo', fantasma: false, id: 'brand', marco: 'ajustado', titulo: 'Ruth' });
window.addEventListener('hashchange', ruta);
ruta();
pintarTimers();
setInterval(tic, 1000);
iniciarNube();
}
