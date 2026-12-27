/* Un dibujo por paso, sobre la alfombrilla de corte. Todo está en milímetros
   reales y sale de figura.js: si cambia la silueta, cambian los dibujos.
   DIBUJOS.svg('f2-6') -> SVG, o '' si el paso no necesita dibujo. */
(function (root) {
  'use strict';
  var F = root.FIGURA, G = F.G, C = F.C;
  var AM = '#ffd768', TX = '#ffffff', MAT = '#2a7350', TINTA = '#1b120d';
  var ANTES = {}; (function () { var c = {}; root.GUIA.fases.forEach(function (f) { f.pasos.forEach(function (p) { ANTES[p.id] = Object.assign({}, c); if (!p.opcional) (p.capas || []).forEach(function (k) { c[k] = 1; }); }); }); })();
  var u = 1; // 1/46 del ancho del dibujo: mantiene textos y trazos al mismo tamaño en pantalla

  function lamina(titulo, vb, fn) {
    u = vb[2] / 46;
    var x = vb[0], y = vb[1], w = vb[2], h = vb[3], o = [], paso = w > 70 ? 5 : 1, fuerte = paso * 5, i;
    o.push('<svg class="dib" viewBox="' + vb.join(' ') + '" role="img" aria-label="' + titulo.replace(/"/g, '') + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + MAT + '"/><g stroke="#fff" stroke-width="' + .06 * u + '">');
    for (i = Math.ceil(x / paso) * paso; i < x + w; i += paso) o.push('<path d="M' + i + ' ' + y + 'v' + h + '" opacity="' + (i % fuerte ? .1 : .26) + '"/>');
    for (i = Math.ceil(y / paso) * paso; i < y + h; i += paso) o.push('<path d="M' + x + ' ' + i + 'h' + w + '" opacity="' + (i % fuerte ? .1 : .26) + '"/>');
    o.push('</g>', fn(), '</svg>');
    return o.join('');
  }
  function t(x, y, s, a, op) { op = op || {}; return '<text x="' + x + '" y="' + y + '" font-family="Nunito,Arial,sans-serif" font-weight="800" font-size="' + (op.s || 1.9) * u + '" text-anchor="' + (a || 'start') + '" fill="' + (op.c || TX) + '"' + (op.liso ? '' : ' stroke="' + MAT + '" stroke-width="' + .7 * u + '" stroke-linejoin="round" paint-order="stroke"') + '>' + s + '</text>'; }
  function l(d, c, w, ex) { return (!c || c === AM ? '<path d="' + d + '" fill="none" stroke="' + MAT + '" stroke-width="' + ((w || .28) + .5) * u + '" stroke-linecap="round" stroke-linejoin="round" ' + (ex || '') + '/>' : '') + '<path d="' + d + '" fill="none" stroke="' + (c || AM) + '" stroke-width="' + (w || .28) * u + '" stroke-linecap="round" stroke-linejoin="round" ' + (ex || '') + '/>'; }
  function cotaH(a, b, y, s, arriba) { var k = .7 * u; return l('M' + a + ' ' + y + 'H' + b + 'M' + a + ' ' + (y - k) + 'v' + 2 * k + 'M' + b + ' ' + (y - k) + 'v' + 2 * k) + t((a + b) / 2, arriba ? y - 1 * u : y + 2.4 * u, s, 'middle', { c: AM }); }
  function cotaV(x, a, b, s, izq) { var k = .7 * u; return l('M' + x + ' ' + a + 'V' + b + 'M' + (x - k) + ' ' + a + 'h' + 2 * k + 'M' + (x - k) + ' ' + b + 'h' + 2 * k) + t(x + (izq ? -1.1 : 1.1) * u, (a + b) / 2 + .65 * u, s, izq ? 'end' : 'start', { c: AM }); }
  function flecha(x1, y1, x2, y2, c) { var a = Math.atan2(y2 - y1, x2 - x1), k = 1.3 * u, p = function (d) { return (x2 - k * Math.cos(a + d)).toFixed(3) + ' ' + (y2 - k * Math.sin(a + d)).toFixed(3); }; return l('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + p(.5) + 'L' + x2 + ' ' + y2 + 'L' + p(-.5), c || AM, .4); }
  function nota(x, y, s, a, hx, hy) { var d = 'M' + (a === 'end' ? x + .6 * u : a === 'middle' ? x : x - .6 * u) + ' ' + (y - .6 * u) + 'L' + hx + ' ' + hy; return l(d, MAT, .6) + l(d, '#fff', .24) + '<circle cx="' + hx + '" cy="' + hy + '" r="' + .45 * u + '" fill="#fff" stroke="' + TINTA + '" stroke-width="' + .12 * u + '"/>' + t(x, y, s, a); }
  function r(x, y, w, h, f, rx, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + f + '" ' + (ex || '') + '/>'; }
  function brilla(d, tr) { var a = '<path d="' + d + '" fill="none" stroke-linejoin="round" ' + (tr ? 'transform="' + tr + '" ' : ''); return a + 'stroke="' + TINTA + '" stroke-width="' + .95 * u + '"/>' + a + 'stroke="' + AM + '" stroke-width="' + .5 * u + '"/>'; }
  function corte(d) { return l(d, '#ff6a5e', .5, 'stroke-dasharray="' + 1.1 * u + ' ' + .8 * u + '"'); }
  function fig(id, nuevas) { var c = Object.assign({}, ANTES[id]); (nuevas || []).forEach(function (k) { c[k] = 1; }); return F.svg({ capas: c, fantasma: false, soloContenido: true, id: id }); }
  function p(d, f, w) { return '<path d="' + d + '" fill="' + f + '" stroke="' + TINTA + '" stroke-opacity=".55" stroke-width="' + (w || .18) * u + '" stroke-linejoin="round"/>'; }

  // Corte lateral de laminado: dos pilas de guías, la lámina y el rodillo encima.
  function laminar(mm, guia, colores, texto) {
    return lamina('Lámina de ' + texto + ' entre dos pilas de guías con el rodillo encima', [-40, -29, 80, 46], function () {
      var o = [r(-40, 0, 80, 17, '#e9e4d8'), r(-40, 0, 80, .9, '#cfc8b8')], z = 0;
      [-29, 29].forEach(function (cx) { z = 0; guia.forEach(function (g) { o.push(r(cx - 7, -z - g[0], 14, g[0], g[1], .3, 'stroke="#5d5128" stroke-width=".25"')); z += g[0]; }); });
      var n = colores.length, w = 30 / n; colores.forEach(function (c, i) { o.push(r(-15 + i * w, -mm, w, mm, c, .5, 'stroke="' + TINTA + '" stroke-opacity=".5" stroke-width=".25"')); });
      o.push(r(-38, -mm - 9, 76, 9, 'rgba(214,236,245,.72)', 4.5, 'stroke="#fff" stroke-width=".5"'), r(-34, -mm - 7.6, 68, 1.2, 'rgba(255,255,255,.75)', .6));
      o.push(flecha(-6, -mm - 13, 8, -mm - 13), t(-9, -mm - 12.2, 'rodillo', 'end'));
      o.push(l('M17 0V' + -mm + 'M16 0h2M16 ' + -mm + 'h2'), t(0, 6, texto + ' en toda la lámina', 'middle', { c: '#1d5a3d', liso: 1, s: 2 }), t(0, 11, 'guías: ' + guia.txt, 'middle', { c: '#4b5a50', liso: 1, s: 1.75 }));
      return o.join('');
    });
  }
  var M2 = [2.2, '#e2c765'], M1 = [2.33, '#cfd3d4'];
  var G66 = [M2, M2, M2]; G66.txt = '3 monedas de 2 €';
  var G89 = [M2, M2, M2, M1]; G89.txt = '3 de 2 € + 1 de 1 €';

  // Vista lateral con la figura tumbada, espalda sobre la baldosa. x = altura, y = grosor.
  function lateral(titulo, op) {
    return lamina(titulo, [-8, -20, 72, 31], function () {
      var o = [], dx = op.separa || 0;
      o.push(r(-8, 0, 72, 18, '#e9e4d8'), r(-8, 0, 72, .8, '#cfc8b8'));
      if (op.cuerpo !== false) {
        o.push(r(18.6, -6.5, 26, 6.5, '#fff', .8, 'stroke="' + TINTA + '" stroke-width=".3"'), r(44.6, -6.5, 7, 6.5, C.verde, 0, 'stroke="' + TINTA + '" stroke-width=".3"'), r(51.6, -6.5, 3.2, 6.5, '#fff', .6, 'stroke="' + TINTA + '" stroke-width=".3"'));
        o.push(r(13.5, -4, 10, 1, '#59646a', .2));
        o.push(l('M18.6 -4h5M18.6 -3h5', '#8b979c', .12, 'stroke-dasharray=".6 .5"'));
      }
      if (op.papel) o.push(l('M18.1 -.3V-6.9Q18.1 -7 18.4 -7H33', '#c98f4d', .7));
      if (op.cabeza !== false) {
        o.push('<g transform="translate(' + -dx + ' 0)">' + r(0, -9, 18.2, 9, C.carne, 2, 'stroke="' + TINTA + '" stroke-width=".3"') + '<path d="M2 -9H8L6 0H2Q0 0 0 -2V-7Q0 -9 2 -9Z" fill="' + C.pelo + '" stroke="' + TINTA + '" stroke-width=".3"/>');
        if (op.coleta !== false) o.push(p('M13 -9.6C17 -10.6 24 -10.4 28 -7.5C24 -6.7 17 -6.9 13 -7.2Z', C.pelo, .2));
        if (op.hueco) o.push(r(13.2, -4, 5, 1, '#8a5d43', .2));
        o.push('</g>');
      }
      if (op.fn) o.push(op.fn());
      return o.join('');
    });
  }
  function horno(titulo, grados, txt, carpa) {
    return lamina(titulo, [0, 0, 80, 46], function () {
      var o = [r(8, 4, 64, 38, '#d9dedb', 3), r(12, 12, 56, 26, '#2a2320', 2), r(14, 14, 52, 22, '#5b3a26', 1), '<path d="M17 35.2H63" stroke="#f59a3c" stroke-width=".9"/><rect x="14" y="30" width="52" height="6" fill="#f59a3c" opacity=".22"/>'];
      o.push('<circle cx="17" cy="8" r="2.2" fill="#6d7772"/><circle cx="24" cy="8" r="2.2" fill="#6d7772"/>' + l('M17 8V6.3M24 8L25.2 6.8', '#fff', .25));
      o.push(l('M14 32H66', '#c5ccc8', .35), r(24, 29.4, 32, 2.4, '#efe9dc', .3));
      o.push(r(34, 27, 11, 2.4, '#fff', .4), r(45, 27, 3, 2.4, C.verde), r(27.5, 26, 6.3, 3.4, C.carne, .8));
      if (carpa) o.push('<path d="M25.5 29.4L33 20.5L47 20L55 29.4" fill="rgba(225,232,235,.4)" stroke="#e8eef0" stroke-width=".7" stroke-linejoin="round"/>');
      o.push('<circle cx="60" cy="25" r="4.4" fill="#fff" stroke="#6d7772" stroke-width=".6"/>' + l('M60 25L62 22.4', '#d0342c', .4) + '<circle cx="60" cy="25" r=".6" fill="#d0342c"/>');
      o.push(t(68, 9.4, grados, 'end', { c: '#a83a12', liso: 1, s: 2.2 }), t(16, 18.8, txt, 'start', { c: '#ffe2b0', liso: 1, s: 1.8 }));
      return o.join('');
    });
  }
  function detras(fn, titulo, vb) {
    return lamina(titulo, vb || [-20, -2, 64, 59], function () {
      return '<g transform="translate(24.24 0) scale(-1 1)">' + p(G.bata, '#fff') + p(G.piernas, C.verde) + p(G.zapatoI + G.zapatoD, '#fff') + p(G.contornoCabeza, C.carne) + p(G.peloBorde + 'L20.65 9.65C19.7 7.6 17.4 5.5 15.95 4.45C15.2 4.8 14 5.4 12.6 6.05C10.2 7.2 6.2 8.7 3.6 9.8Z', C.pelo) + '</g>' + fn();
    });
  }
  function clipDibujo() { return r(9.1, 4, 6, 33, '#cfd6d9', .8, 'stroke="#59646a" stroke-width=".35"') + r(9.7, 15, 4.8, 21.6, '#e9eef0', .6, 'stroke="#59646a" stroke-width=".3"') + r(8.6, 13.6, 7, 2, '#9aa6ab', 1) + l('M10.2 36.4l.6 .9l.6 -.9l.6 .9l.6 -.9l.6 .9l.6 -.9', '#59646a', .15); }
  var CARA = [-6, -2.4, 44, 26.4];

  var D = {
    'f0-2': function () { return lamina('Regla de control impresa: debe medir 50 mm', [-8, -13, 68, 32], function () { return r(-5, -9, 61, 22, '#fff', .6) + F.regla50(0, 2) + l('M0 -5H50M0 -6v2M50 -6v2', '#d0342c', .3) + t(25, -6, '50 mm exactos', 'middle', { c: '#d0342c', liso: 1 }) + t(25, 10.4, 'impreso al 100 %, sin ajustar a página', 'middle', { c: '#34433a', liso: 1, s: 1.6 }); }); },
    'f0-3': function () {
      return lamina('Guías de grosor: pilas de monedas y tacos de folios', [-2, -14, 76, 28], function () {
        var o = [r(-2, 0, 76, 14, '#e9e4d8'), r(-2, 0, 76, .8, '#cfc8b8')];
        [[4, G66, '6,6 mm', 'cuerpo'], [27, G89, '8,9 mm', 'cabeza']].forEach(function (g) { var z = 0; g[1].forEach(function (m) { o.push(r(g[0], -z - m[0], 17, m[0], m[1], .4, 'stroke="#5d5128" stroke-width=".25"'), t(g[0] + 8.5, -z - .5, m === M1 ? '1 €' : '2 €', 'middle', { c: '#4b3f14', liso: 1, s: 1.05 })); z += m[0]; }); o.push(t(g[0] + 8.5, 5, g[2], 'middle', { c: '#1d5a3d', liso: 1 }), t(g[0] + 8.5, 9.2, g[3], 'middle', { c: '#4b5a50', liso: 1, s: 1.6 })); });
        [[50, 6, '0,6'], [58, 8, '0,8'], [66, 12, '1,2']].forEach(function (f) { o.push(r(f[0], -f[1] * .22, 6, f[1] * .22, '#fff', 0, 'stroke="#8d9a92" stroke-width=".2"')); for (var i = 1; i < f[1]; i++) o.push(l('M' + f[0] + ' ' + -i * .22 + 'h6', '#aab5ae', .04)); o.push(t(f[0] + 3, 5, f[2], 'middle', { c: '#1d5a3d', liso: 1 }), t(f[0] + 3, 9.2, f[1] + '', 'middle', { c: '#4b5a50', liso: 1, s: 1.6 })); });
        o.push(t(61, 12.4, 'folios', 'middle', { c: '#4b5a50', liso: 1, s: 1.6 })); return o.join('');
      });
    },
    'f1-1': function () { return horno('Horno con el termómetro junto a las piezas', '110 ± 5 °C', 'el termómetro, al lado'); },
    'f1-2': function () { return lamina('Fichas de color de 5 por 5 milímetros', [-3, -7, 45, 20], function () { return [['#fff', 'Blanco'], [C.carne, 'Carne'], [C.pelo, 'Girasol'], [C.naranja, 'Naranja'], [C.verde, 'Verde']].map(function (c, i) { return r(i * 8.6, 0, 5, 5, c[0], .5, 'stroke="' + TINTA + '" stroke-opacity=".5" stroke-width=".15"') + t(i * 8.6 + 2.5, 8, c[1], 'middle', { s: 1.7 }); }).join('') + cotaH(0, 5, -1.6, '5 mm', 1) + t(39.4, 11.6, '1 mm de grosor', 'end', { c: AM }); }); },
    'f1-3': function () { return lamina('Cara de prueba de 17 por 15 milímetros', [-8, 0, 40, 23.5], function () { return p(G.cara, C.carne) + cotaH(3.55, 20.65, 20, '17 mm') + cotaV(23, 3.6, 18.5, '15 mm') + t(12.1, 11.8, '4 mm', 'middle', { c: '#6b3d22', liso: 1 }) + t(12.1, 14, 'de grosor', 'middle', { c: '#6b3d22', liso: 1, s: 1.6 }); }); },
    'f1-4': function () { return cara('f1-4', true); },
    'f1-5': function () { return lamina('Sonrisa grabada presionando la mitad inferior de un tubo', CARA, function () { return p(G.cara, C.carne) + '<circle cx="12.1" cy="11.1" r="5.5" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width=".5"/>' + l('M7.6 14.2A5.5 5.5 0 0 0 16.6 14.2', '#8a3f1f', .75) + nota(24, 6, 'tubo Ø 11 mm', 'start', 17.2, 9.2) + nota(24, 17, 'solo este arco', 'start', 15.4, 15.5); }); },
    'f1-6': function () { return nombre('f1-6', false); },
    'f2-1': function () { return laminar(6.6, G66, ['#fff'], '6,6 mm'); },
    'f2-2': function () { return lamina('Corta solo el borde inferior de la lámina blanca', [-14, 15, 52, 38], function () { return p('M-2 17H26V47H-2Z', '#fff') + l(G.bata, '#9fb3a8', .2, 'stroke-dasharray=".8 .7"') + corte('M-2 44.2C6 45.05 18.2 45.05 26 44.2') + cotaH(-2, 26, 49.2, '≈ 28 mm') + nota(27.5, 36, 'corta aquí', 'start', 23, 44.4); }); },
    'f2-3': function () { return lamina('El pantalón verde se une a tope bajo la bata', [-10, 32, 46, 28], function () { return p(G.bata, '#fff') + '<g transform="translate(0 1.6)">' + p('M2.75 44.55C6 45.05 18.2 45.05 21.25 44.55L20.75 54.8C20.75 52.75 18.9 51.45 16.5 51.45C14.15 51.45 12.2 52.75 12.2 54.8L12.05 54.8C12.05 52.7 10.1 51.35 7.7 51.35C5.3 51.35 3.35 52.7 3.35 54.8Z', C.verde) + '</g>' + flecha(0, 50, 0, 46) + cotaH(2.75, 21.25, 41, '18,5 mm', 1) + nota(23.6, 49, 'dos arcos', 'start', 18.4, 53.6); }); },
    'f2-4': function () { return lamina('Zapatos en los arcos y dos alambres de refuerzo', [-10, 33, 48, 27], function () { return fig('f2-4', ['bata', 'piernas', 'zapatos']) + brilla(G.zapatoI) + brilla(G.zapatoD) + l('M7.5 40.6V48.6M16.7 40.6V48.6', '#4b565b', .75) + cotaV(-1.5, 40.6, 48.6, '8 mm', 1) + nota(24, 42, 'alambre', 'start', 16.7, 42.6) + nota(24, 54, 'zapatos', 'start', 19, 53.6); }); },
    'f2-5': function () { return lamina('Contorno completo del cuerpo', [-16, 12.4, 62, 47], function () { return fig('f2-5', ['bata', 'piernas', 'zapatos']) + corte(G.bata.replace('C6 45.05 18.2 45.05 21.25 44.55', 'M21.25 44.55').replace('Z', '')) + corte('M2.75 44.55L3.3 54.8H20.75L21.25 44.55') + cotaH(.05, 24.3, 16.4, '24,3 mm', 1) + cotaV(28, 18.2, 54.8, '36,6 mm') + nota(-2, 47, 'bajo 18,5', 'end', 2.9, 44.6); }); },
    'f2-6': function () { return lamina('Camiseta, cuello y solapas en su sitio', [-4, 14.5, 32, 17], function () { return fig('f2-6', ['camiseta', 'cuello', 'solapas']) + brilla(G.solapaI) + brilla(G.solapaD) + nota(3.5, 17.4, 'cuello', 'end', 10.2, 18.8) + nota(20.6, 17.4, 'camiseta', 'start', 13.3, 21.2) + nota(20.6, 27, 'solapas', 'start', 16.6, 22) + t(-3, 30, 'láminas de 0,6 mm', 'start', { c: AM }); }); },
    'f2-7': function () { return lamina('Línea central, mangas, bolsillos y botones', [-14, 17, 56, 40], function () { return fig('f2-7', ['ranurasCuerpo']) + [G.lineaCentral + G.lineaPiernas, G.mangaI, G.mangaD].map(function (d) { return brilla(d); }).join('') + G.botones.map(function (b) { return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r=".8" fill="' + TINTA + '" stroke="' + AM + '" stroke-width=".35"/>'; }).join('') + [G.bolsilloI, G.bolsilloD].map(function (b) { return r(b.x, b.y, b.w, b.h, 'none', .2, 'stroke="' + AM + '" stroke-width=".5" transform="rotate(' + b.r + ' ' + (b.x + b.w / 2) + ' ' + (b.y + b.h / 2) + ')"'); }).join('') + nota(-1.6, 25, 'manga', 'end', 3.6, 26) + nota(-1.6, 41, 'bolsillo', 'end', 4.4, 38) + nota(26, 25, 'botón 1 mm', 'start', 11.2, 29.65) + nota(26, 48, 'línea', 'start', 12.12, 48) + t(26, 53, '0,4 de fondo', 'start', { c: AM }); }); },
    'f2-8': function () { return lamina('Cruz verde de 4 por 4 milímetros', [-7, 18.5, 30, 17], function () { return fig('f2-8', ['cruz']) + brilla(G.cruz) + cotaH(4.7, 8.7, 30.2, '4 mm') + l('M6.7 23.2H12.12M6.7 22.8v.8M12.12 22.8v.8') + t(9.4, 22.5, '5,4 mm', 'middle', { c: AM, s: 1.7 }) + nota(-.6, 23, 'brazo 1,4', 'end', 6, 25) + l('M6.7 23.2V24.4', AM, .15); }); },
    'f2-9': function () { return lamina('Blíster girado 45 grados y mano encima', [-9, 27, 32, 17], function () { return fig('f2-9', ['blister', 'mano']) + '<g transform="' + G.blisterT + '">' + r(-2.4, -2.9, 4.8, 5.8, 'none', .75, 'stroke="' + AM + '" stroke-width=".35"') + '</g>' + nota(-.8, 30.4, 'mano Ø 3,2', 'end', 4, 32) + nota(-.8, 41, '4,8 × 5,8', 'end', 5.4, 37.2) + nota(13.4, 33.4, '6 alveolos', 'start', 7.6, 33.6); }); },
    'f2-10': function () { return lateral('Pasador clavado en el centro del cuello, visto de lado', { cabeza: false, fn: function () { return cotaH(13.5, 18.6, -9.5, '5 fuera', 1).replace('text-anchor="middle"', 'text-anchor="end"') + cotaH(18.6, 23.5, -9.5, '5 dentro', 1).replace('text-anchor="middle"', 'text-anchor="start"') + l('M11 0V-3.5M10 0h2M10 -3.5h2') + t(9, -1, '3,5 mm', 'end', { c: AM }) + t(28, 6, 'baldosa (espalda abajo)', 'middle', { c: '#4b5a50', liso: 1, s: 1.7 }); } }); },
    'f2-11': function () { return lamina('El cuerpo listo para hornear', [-16, 12.4, 62, 47], function () { return fig('f2-11', []) + r(11.6, 13.5, 1, 9.5, '#59646a', .2, 'opacity=".9"') + nota(27, 24, 'sin huellas', 'start', 21, 27) + nota(27, 50, 'bordes limpios', 'start', 20.9, 50); }); },
    'f3-2': function () { return horno('El cuerpo en el horno bajo una tienda de aluminio', '110 °C', 'aluminio sin tocar la pieza', true); },
    'f4-1': function () { return lateral('Papel de horno en L entre el cuello y la cabeza', { cabeza: false, papel: true, fn: function () { return nota(8, -13, 'papel de pie', 'middle', 18, -6) + nota(40, -13, 'papel sobre el hombro', 'middle', 29, -7.1) + t(28, 6, 'cuerpo ya cocido', 'middle', { c: '#4b5a50', liso: 1, s: 1.7 }); } }); },
    'f4-2': function () { return lamina('Lámina bicolor unida por la línea del flequillo', [-12, -4, 48, 28], function () { var j = 'C6.2 8.7 10.2 7.2 12.6 6.05C14 5.4 15.2 4.8 15.95 4.45C17.4 5.5 19.7 7.6 20.65 9.65'; return p('M-1 -1.5H25V11.6L20.65 9.65C19.7 7.6 17.4 5.5 15.95 4.45C15.2 4.8 14 5.4 12.6 6.05C10.2 7.2 6.2 8.7 3.6 9.8L-1 11.4Z', C.pelo) + p('M-1 11.4L3.6 9.8' + j + 'L25 11.6V20.5H-1Z', C.carne) + corte('M-1 11.4L3.6 9.8' + j + 'L25 11.6') + flecha(-6, 9, -2, 9) + flecha(30, 9, 26, 9) + t(12, 2.2, 'Girasol', 'middle', { c: '#6b4a12', liso: 1 }) + t(12, 16, 'Carne', 'middle', { c: '#6b3d22', liso: 1 }) + t(12, 23, 'une a tope y presiona de lado', 'middle', { s: 1.7 }); }); },
    'f4-3': function () { return lamina('Contorno de la cabeza: 20,3 por 18,4 milímetros', [-10, -4, 46, 28], function () { return F.svg({ capas: { cabeza: 1 }, fantasma: false, soloContenido: true }) + corte(G.contornoCabeza) + cotaH(2, 22.2, 20.2, '20,3 mm') + cotaV(25, .1, 18.5, '18,4 mm'); }); },
    'f4-4': function () { return lateral('La cabeza se desliza sobre la baldosa hasta clavarse en el pasador', { separa: 7, papel: true, hueco: true, coleta: false, fn: function () { return flecha(-4, -12.5, 8, -12.5) + nota(26, -13, 'pasador', 'start', 15, -3.6) + t(28, 6, 'las dos espaldas apoyadas', 'middle', { c: '#4b5a50', liso: 1, s: 1.7 }); } }); },
    'f4-5': function () { return lamina('Repasa flequillo, orejas y mechón', CARA, function () { return fig('f4-5', ['ranurasCabeza']) + brilla(G.lineaFlequillo) + brilla('M3.8 10.25C3.6 11.5 3.7 12.6 3.95 13.5M20.4 10.3C20.6 11.4 20.5 12.4 20.3 13.35') + brilla(G.mechon) + nota(1, 4, 'flequillo', 'end', 5, 9.2) + nota(24, 5.4, 'mechón', 'start', 15.6, 7.8) + nota(24, 16, 'orejas', 'start', 20.5, 12); }); },
    'f4-6': function () { return lamina('Coleta: de bola a llama', [-3, 9, 46, 23], function () { return fig('f4-6', ['coleta']) + brilla(G.coleta) + cotaV(23.6, 12.9, 28, '15 mm') + '<circle cx="37.6" cy="16" r="3.1" fill="' + C.pelo + '" stroke="' + TINTA + '" stroke-width=".15"/>' + flecha(37.6, 20.2, 37.6, 22.8) + t(37.6, 11.8, 'bola Ø 6,2', 'middle') + '<g transform="translate(18.9 10.6)"><path d="' + G.coleta + '" fill="' + C.pelo + '" transform="translate(9 7.5) scale(.5)" stroke="' + TINTA + '" stroke-width=".2"/></g>'; }); },
    'f4-7': function () { return lamina('Lazo inclinado arriba a la izquierda', [-6, -3, 28, 15.5], function () { return fig('f4-7', ['lazo']) + brilla(G.lazoI) + brilla(G.lazoD) + nota(1.2, .2, 'ala 0,8', 'end', 5.2, 4.9) + nota(1.2, 9.5, 'nudo 1,2', 'end', 7.2, 4.6) + t(21.4, -1.2, 'lazo 4,9 × 3,8 mm', 'end', { c: AM }); }); },
    'f5-2': function () { return horno('Cabeza y cuerpo juntos en el horno', '110 °C', '40 min, todo junto', true); },
    'f5-4': function () { return lateral('La cabeza sale deslizándola por el pasador', { separa: 7, hueco: true, fn: function () { return flecha(8, -13.5, -4, -13.5) + t(28, 6, 'sujeta el cuerpo y tira recto', 'middle', { c: '#4b5a50', liso: 1, s: 1.7 }); } }); },
    'f6-1': function () { return detras(function () { return l('M12 33C18 28 18 23 12 23C6 23 6 28 12 33C18 38 18 43 12 43C6 43 6 38 12 33', AM, .6) + l('M12 9.5C16 6.5 16 4 12 4C8 4 8 6.5 12 9.5C16 12.5 16 15 12 15C8 15 8 12.5 12 9.5', AM, .6) + nota(27, 28, 'en ochos', 'start', 16.4, 28) + nota(27, 12, 'lija 400', 'start', 15.4, 12); }, 'Lija las espaldas en ochos'); },
    'f6-4': function () { return lateral('Encaje en seco: espaldas en el mismo plano y coleta apoyada', { fn: function () { return nota(36, -13, 'coleta apoyada', 'start', 26, -7.4) + t(28, 6, 'espaldas en el mismo plano', 'middle', { c: '#1d5a3d', liso: 1, s: 1.8 }); } }); },
    'f7-1': function () { return lamina('El negro queda solo dentro de las ranuras', [-14, 17, 60, 42], function () { return fig('f7-1', ['tinta']) + nota(26, 26, 'pinta', 'start', 12.12, 32) + nota(26, 31, 'espera 20–30 s', 'start', 20.3, 31) + nota(26, 36, 'limpia', 'start', 18, 37.5) + '<g transform="rotate(32 0 46)">' + r(-9, 44.6, 12, 1.1, '#e8d9b5', .5) + '<ellipse cx="3.6" cy="45.15" rx="1.9" ry="1.2" fill="#fff" stroke="#b7b7b7" stroke-width=".2"/></g>'; }); },
    'f7-2': function () { return lamina('Canto exterior pintado de negro', [-16, -3, 57, 61], function () { return fig('f7-2', ['canto']) + nota(27, 24, 'canto negro', 'start', 24.2, 27) + nota(-3, 21, 'cruz sin', 'end', 4.8, 26) + t(-3, 23.6, 'contorno', 'end'); }); },
    'f7-3': function () { return lamina('Centros de los ojos separados 4,9 milímetros', CARA, function () { return fig('f7-3', []) + G.ojos.map(function (o) { return l('M' + (o[0] - .8) + ' ' + o[1] + 'h1.6M' + o[0] + ' ' + (o[1] - .8) + 'v1.6', '#c2261d', .3); }).join('') + l('M9.65 13.2H14.55M9.65 12.7v1M14.55 12.7v1', '#c2261d') + t(12.1, 15.4, '4,9 mm', 'middle', { c: '#a11c14', liso: 1 }) + l('M14.55 11.4H25.5M12.1 18.5H25.5', AM, .15) + cotaV(25, 11.4, 18.5, '7,1 mm'); }); },
    'f7-4': function () { return lamina('Ojo con dos toques de punzón', CARA, function () { return fig('f7-4', ['ojos']) + nota(24, 9.6, '1,6 × 2,3', 'start', 15.2, 11) + '<g transform="translate(-9.6 -9.5)">' + '<circle cx="8.6" cy="14.6" r="1.5" fill="' + TINTA + '"/><circle cx="8.6" cy="22" r="1.5" fill="' + TINTA + '"/><circle cx="8.6" cy="20.7" r="1.5" fill="' + TINTA + '"/></g>' + t(-1, 8.6, '1 toque', 'middle', { s: 1.6 }) + t(-1, 16.4, '2 toques', 'middle', { s: 1.6 }); }); },
    'f7-5': function () { return lamina('Sonrisa de 9,2 milímetros', CARA, function () { return fig('f7-5', ['sonrisa']) + cotaH(7.5, 16.75, 20, '9,2 mm') + l('M16.75 13.85H26M12.1 16.55H26', AM, .15) + cotaV(25.4, 13.9, 16.55, '2,5') + flecha(2.4, 13.4, 5.6, 13.9) + t(1.6, 13.6, 'empieza', 'end', { s: 1.6 }); }); },
    'f7-6': function () { return nombre('f7-6', true); },
    'f8-1': function () { return lateral('Zonas enmascaradas antes de barnizar', { separa: 5, coleta: true, fn: function () { var c = 'stroke="#fff" stroke-width=".2"', k = '#e9b949'; return r(-5, -.9, 18, .9, k, 0, c) + r(18.6, -.9, 36.2, .9, k, 0, c) + r(12.2, -8.6, 1, 8.6, k, 0, c) + r(18.2, -6.5, .9, 6.5, k, 0, c) + r(22, -7.2, 7, .8, k, 0, c) + nota(40, -13, 'cinta en 5 zonas', 'start', 27, -7) + t(28, 6, 'cuellos, espaldas y hombro', 'middle', { c: '#4b5a50', liso: 1, s: 1.7 }); } }); },
    'f8-2': function () { return pinceladas('f8-2', false); },
    'f8-3': function () { return pinceladas('f8-3', true); },
    'f9-2': function () { return lateral('Tres puntos de epoxi para pegar la cabeza', { separa: 6, hueco: true, fn: function () { var g = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="1" fill="#8fd6ff" stroke="#fff" stroke-width=".3"/>'; }; return g(15.2, -3.5) + g(18.6, -5.4) + g(26, -7) + nota(33, -15, 'coleta', 'start', 26, -7) + nota(33, -11, 'cuello y pasador', 'start', 18.8, -5.4) + flecha(-4, -14, 7, -14) + t(28, 6, 'poca epoxi, sobre papel', 'middle', { c: '#4b5a50', liso: 1, s: 1.7 }); } }); },
    'f9-4': function () { return detras(function () { return clipDibujo() + cotaV(27.5, 37, 54.8, '18 mm') + l('M15 37H28.5M20.8 54.8H28.5', AM, .15) + nota(-4, 21, 'cruza el', 'end', 9.6, 18.5) + t(-4, 24, 'cuello', 'end') + nota(-4, 40, 'boca abajo', 'end', 11, 37); }, 'Clip centrado en la espalda, boca hacia abajo'); },
    'f9-6': function () { return lamina('La figura enganchada al borde del bolsillo', [-24, -6, 72, 66], function () { return r(-14, 23, 53, 37, '#f4f6f5', 1.5, 'stroke="#c6cfca" stroke-width=".4"') + r(-14, 23, 53, 5, '#e6ebe8', 1) + l('M-12.5 24.5V60M37.5 24.5V60M-14 28H39', '#a9b5ae', .2, 'stroke-dasharray="1.2 .9"') + fig('f9-6', ['montada', 'canto', 'brillo']) + nota(28, 12, 'asoma', 'start', 21.5, 12) + l('M12.1 -4V58', AM, .2, 'stroke-dasharray="1.5 1"') + t(37, 57, 'vertical', 'end', { c: '#1d5a3d', liso: 1 }); }); },
    'f10-1': function () { return lamina('Medidas finales: 55 por 24 milímetros', [-22, -4, 68, 66], function () { return fig('f10-1', ['canto']) + cotaV(28, 0, 54.8, '55 ± 1 mm') + cotaH(.05, 24.3, 57, '24 ± 1 mm') + t(-4, 30, '&lt; 20 g', 'end', { c: AM, s: 2.4 }); }); }
  };
  function cara(id) { return lamina('Medidas de los ojos y la sonrisa', CARA, function () { return F.svg({ capas: { cabeza: 1, ranurasCabeza: 1, tinta: 1, ojos: 1, sonrisa: 1 }, fantasma: false, soloContenido: true }) + l('M9.65 11.4V-.6M14.55 11.4V-.6', AM, .15) + l('M9.65 0H14.55') + t(24, 1, 'centros a 4,9', 'start', { c: AM }) + l('M14.55 0H23.4', AM, .15) + nota(24, 9.6, '1,6 × 2,3', 'start', 15.2, 11) + cotaH(7.5, 16.75, 20, '9,2 mm'); }); }
  function nombre(id, enBata) {
    return lamina('Ruth: 5,35 por 2 milímetros', [7.4, 25.6, 18.4, 9.4], function () {
      return (enBata ? fig(id, ['nombre']) : r(9.5, 27.2, 14.6, 6.9, '#fff', .3) + '<text x="13.85" y="30.95" font-family="Nunito,Arial,sans-serif" font-weight="800" font-size="2.75" textLength="5.35" lengthAdjust="spacingAndGlyphs" fill="' + TINTA + '">Ruth</text>')
        + l('M13.6 28.95H20M13.6 30.98H20', '#2a6fd6', .16, 'stroke-dasharray=".25 .2"') + l('M20.4 28.95V30.98M20.1 28.95h.6M20.1 30.98h.6', '#c2261d') + t(20.9, 30.3, '2 mm', 'start', { c: '#a11c14', liso: 1 })
        + l('M13.85 32H19.2M13.85 31.7v.6M19.2 31.7v.6', '#c2261d') + t(16.5, 33.2, '5,35 mm', 'middle', { c: '#a11c14', liso: 1 }) + (enBata ? l('M12.12 28.3H13.85M12.12 28v.6M13.85 28v.6', '#c2261d') + t(13, 27.7, '1,7', 'middle', { c: '#a11c14', liso: 1 }) : '');
    });
  }
  function pinceladas(id, cruzada) {
    return lamina(cruzada ? 'Segunda capa cruzada' : 'Primera capa en una sola dirección', [-16, 12.4, 62, 47], function () {
      var o = [fig(id, cruzada ? ['brillo'] : [])], i;
      for (i = 0; i < 6; i++) o.push(l('M' + (4.4 + i * 3.1) + ' 24V43', '#4aa8d8', cruzada ? .35 : .9, 'opacity="' + (cruzada ? .5 : .55) + '"'));
      if (cruzada) for (i = 0; i < 6; i++) o.push(l('M3.4 ' + (25 + i * 3.4) + 'H21', '#4aa8d8', .9, 'opacity=".55"'));
      o.push(cruzada ? flecha(27, 34, 36, 34) : flecha(30, 26, 30, 38), t(27, cruzada ? 31 : 23.6, cruzada ? '2.ª capa' : '1.ª capa'), nota(27, 46, 'nombre: a toques', 'start', 16.5, 30.4));
      return o.join('');
    }).replace('nombre: a toques', 'Ruth: a toques');
  }

  root.DIBUJOS = { svg: function (id) { return D[id] ? D[id]() : ''; }, ids: Object.keys(D) };
})(typeof window !== 'undefined' ? window : globalThis);
