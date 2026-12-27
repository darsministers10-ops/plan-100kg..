/* Figura vectorial de «Ruth», calcada del dibujo original.
   Todas las coordenadas están en MILÍMETROS REALES (figura de 55 mm de alto).
   Se usa en la web (figura que se construye según avanzas) y en la guía PDF
   (plantillas 1:1). */
(function (root) {
  'use strict';

  var C = {
    blanco: '#ffffff',
    carne: '#f3bc9e',
    pelo: '#f6c978',
    naranja: '#e88343',
    verde: '#5aab70',
    blister: '#ece6d6',
    tinta: '#1b120d'
  };

  // Geometría (mm). Origen arriba a la izquierda; x a la derecha, y hacia abajo.
  var G = {
    bata: 'M8.6 18.2C6.6 18.35 4.4 19 2.9 20.3C1 21.9 .1 24.3 .05 27.2C0 29.6 .5 31.3 1.6 32.6C2.2 33.4 2.8 34.3 3 35.3L2.75 44.55C6 45.05 18.2 45.05 21.25 44.55L21.2 35.2C21.7 34.5 22.9 33.6 23.6 32.6C24.3 31.3 24.35 29.6 24.3 27.2C24.25 24.3 23.4 21.9 21.5 20.3C20 19 17.8 18.35 15.6 18.2Q12.1 18.8 8.6 18.2Z',
    piernas: 'M2.75 44.55C6 45.05 18.2 45.05 21.25 44.55L20.75 54.8L3.3 54.8Z',
    zapatoI: 'M3.35 54.8C3.35 52.7 5.3 51.35 7.7 51.35C10.1 51.35 12.05 52.7 12.05 54.8Z',
    zapatoD: 'M12.2 54.8C12.2 52.75 14.15 51.45 16.5 51.45C18.9 51.45 20.75 52.75 20.75 54.8Z',
    camiseta: 'M8.9 18.4L15.34 18.4L12.12 26.05Z',
    cuello: 'M9.5 18.1L14.75 18.1L14.85 19.35C13.4 20 10.9 20 9.4 19.35Z',
    escote: 'M9.45 19.35C10.9 20 13.4 20 14.8 19.35',
    solapaI: 'M8.94 18.5L6.15 21.35L8.85 22.15L7.85 23.15L12.12 27.35L12.12 26.05Z',
    solapaD: 'M15.3 18.5L18.09 21.35L15.39 22.15L16.39 23.15L12.12 27.35L12.12 26.05Z',
    cruz: 'M6 24.6h1.4v1.3h1.3v1.4H7.4v1.3H6v-1.3H4.7v-1.4H6Z',
    lineaCentral: 'M12.12 27.35L12.12 44.95',
    lineaPiernas: 'M12.12 44.95L12.12 54.8',
    mangaI: 'M4.4 22.85C3.55 24.9 3.3 27 3.45 28.6C3.6 29.5 4.2 30.1 5 30.45',
    mangaD: 'M20 24.55C20.35 28 20.55 31.5 20.5 35.1',
    botones: [[11.2, 29.65], [11.2, 35.65], [11.2, 41.55]],
    bolsilloI: { x: 4.15, y: 37.05, w: 5, h: 1.6, r: 1.5 },
    bolsilloD: { x: 15.35, y: 36.75, w: 4.65, h: 1.55, r: -1.5 },
    mano: 'M2.7 33.6C2.5 32 3.6 30.8 5 30.8C6.1 30.8 6.9 31.6 6.9 32.6L6.7 34C6.3 34.9 5.4 35.2 4.5 35.1C3.5 35 2.8 34.5 2.7 33.6Z',
    dedos: 'M3.75 33.05L3.5 34.75M4.85 32.05L4.6 34.65M5.65 31.95L5.35 34.15',
    blisterT: 'translate(6.43 34.08) rotate(44.6)',
    // cabeza
    pelo: 'M2.3 10.7C1.55 8.9 1.6 6.4 2.85 4.15C4.5 1.6 7.4 .25 10.75 .1C12.5 .05 14 .55 15.05 1.3C16.6 1.4 18.6 2 20.1 3.3C21.7 4.8 22.45 7.4 22 10.6L12.1 13.5Z',
    orejaI: 'M3.8 10.25C2.7 9.95 1.95 10.9 2 11.9C2.05 12.95 2.85 13.65 3.95 13.5Z',
    orejaD: 'M20.4 10.3C21.55 10 22.25 10.95 22.15 11.95C22.05 12.95 21.35 13.45 20.3 13.35Z',
    cara: 'M3.55 10.2C3.5 14.9 7 18.5 12.1 18.5C17.2 18.5 20.7 14.9 20.65 10.2C20.6 6.5 17 3.6 12.1 3.6C7.2 3.6 3.6 6.5 3.55 10.2Z',
    flequillo: 'M3.3 10.1L3.6 9.8C6.2 8.7 10.2 7.2 12.6 6.05C14 5.4 15.2 4.8 15.95 4.45C17.4 5.4 19.6 7.5 20.8 9.8L20.9 5.2L12.1 2.4L3 5.6Z',
    lineaFlequillo: 'M3.6 9.8C6.2 8.7 10.2 7.2 12.6 6.05C14 5.4 15.2 4.8 15.95 4.45M15.6 4.55C17.4 5.5 19.7 7.6 20.65 9.65',
    mechon: 'M14.55 8.05C15.05 7.55 15.85 7.6 16.3 8.55',
    ojos: [[9.65, 11.4], [14.55, 11.4]],
    sonrisa: 'M7.5 14.05C8.8 15.9 10.3 16.55 12.1 16.55C13.9 16.55 15.5 15.8 16.75 13.85',
    comisuras: 'M6.75 14.25C7.1 13.95 7.6 13.85 7.95 13.95M16.35 13.75C16.75 13.55 17.25 13.6 17.55 13.85',
    coleta: 'M19.3 12.9L21.3 12.9C21.5 14.5 20.9 16.2 20.6 17C21.2 17.9 21.4 19.4 21.05 20.8C20.6 22.6 19 24.6 18.2 26C17.9 26.6 18.1 27.4 18.5 28C17 27.4 16.2 25.6 16.15 23.6C16.1 21.2 17.2 19 18.2 17.6C18.8 16.6 19.1 14.6 19.3 12.9Z',
    peloBorde: 'M2.3 10.7C1.55 8.9 1.6 6.4 2.85 4.15C4.5 1.6 7.4 .25 10.75 .1C12.5 .05 14 .55 15.05 1.3C16.6 1.4 18.6 2 20.1 3.3C21.7 4.8 22.45 7.4 22 10.6',
    lazoI: 'M7.2 4.5L4.85 4.55L5.8 6.35Z',
    lazoD: 'M7.2 4.5L8.35 2.6L9.55 4.55Z',
    lazoNudo: [7.2, 4.5],
    // silueta exterior completa (para el canto y la plantilla 1:1)
    contornoCabeza: 'M2.3 10.7C1.55 8.9 1.6 6.4 2.85 4.15C4.5 1.6 7.4 .25 10.75 .1C12.5 .05 14 .55 15.05 1.3C16.6 1.4 18.6 2 20.1 3.3C21.7 4.8 22.45 7.4 22 10.6C22.3 11 22.2 11.5 22.15 11.95C22.05 12.95 21.35 13.45 20.12 13.3C18.97 16.39 16 18.5 12.1 18.5C8.2 18.5 5.23 16.39 4.08 13.3C2.85 13.65 2.05 12.95 2 11.9C1.95 11.4 2.05 11 2.3 10.7Z'
  };

  // Capas que se van «construyendo» con los pasos.
  // Cada pieza: modelada (true/false). Rasgos pintados: tinta, canto, ojos, sonrisa, nombre, brillo.
  var TODO = ['bata', 'piernas', 'zapatos', 'ranurasCuerpo', 'cuello', 'camiseta', 'solapas', 'cruz', 'blister', 'mano',
    'cabeza', 'ranurasCabeza', 'coleta', 'lazo', 'sonrisaGrabada',
    'tinta', 'canto', 'ojos', 'sonrisa', 'nombre', 'brillo'];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  /* opts:
       capas: objeto {clave:true} o 'todo'
       fantasma: true -> dibuja contorno discontinuo de lo que falta
       id: prefijo único para defs
       clase, titulo
       marco: 'figura' (por defecto) | 'ajustado'
  */
  function figuraSVG(opts) {
    opts = opts || {};
    var on = {};
    if (opts.capas === 'todo' || !opts.capas) { TODO.forEach(function (k) { on[k] = true; }); }
    else { for (var k in opts.capas) if (opts.capas[k]) on[k] = true; }
    var fantasma = opts.fantasma !== false;
    var uid = opts.id || ('f' + Math.random().toString(36).slice(2, 7));
    var tinta = !!on.tinta;
    var strokeP = tinta ? C.tinta : 'rgba(70,45,30,.38)';
    var swP = tinta ? 0.42 : 0.22;
    var ghost = 'fill="none" stroke="#9fb3a8" stroke-width=".22" stroke-dasharray=".7 .5"';
    var out = [];

    function pieza(clave, d, fill, extra) {
      if (on[clave]) out.push('<path d="' + d + '" fill="' + fill + '" stroke="' + strokeP + '" stroke-width="' + swP + '" stroke-linejoin="round" ' + (extra || '') + '/>');
      else if (fantasma) out.push('<path d="' + d + '" ' + ghost + '/>');
    }
    function linea(modelada, pintada, d, w) {
      if (pintada) out.push('<path d="' + d + '" fill="none" stroke="' + C.tinta + '" stroke-width="' + (w || 0.42) + '" stroke-linecap="round" stroke-linejoin="round"/>');
      else if (modelada) out.push('<path d="' + d + '" fill="none" stroke="rgba(70,45,30,.42)" stroke-width="' + (w ? w * 0.6 : 0.25) + '" stroke-linecap="round"/>');
      else if (fantasma) out.push('<path d="' + d + '" fill="none" stroke="#b8c7bf" stroke-width=".18" stroke-dasharray=".5 .5"/>');
    }

    var vb = opts.marco === 'ajustado' ? '-0.4 -0.4 24.9 55.6' : '-1.5 -1 27.2 57';
    if (!opts.soloContenido) out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' +
      (opts.ancho ? ' width="' + opts.ancho + '"' : '') + (opts.alto ? ' height="' + opts.alto + '"' : '') +
      ' class="' + esc(opts.clase || 'figura') + '" role="img" aria-label="' + esc(opts.titulo || 'Figura de Ruth') + '">');
    if (!opts.soloContenido) out.push('<title>' + esc(opts.titulo || 'Figura de Ruth') + '</title>');
    if (opts.vistaPrevia) out.push('<g opacity="' + (opts.vistaPrevia === true ? .16 : opts.vistaPrevia) + '">' + figuraSVG({ capas: 'todo', fantasma: false, soloContenido: true }) + '</g>');
    out.push('<defs><linearGradient id="' + uid + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>');

    // --- CUERPO ---
    pieza('bata', G.bata, C.blanco);
    pieza('piernas', G.piernas, C.verde);
    pieza('zapatos', G.zapatoI, C.blanco);
    pieza('zapatos', G.zapatoD, C.blanco);
    linea(on.ranurasCuerpo, on.ranurasCuerpo && tinta, G.lineaPiernas);
    pieza('camiseta', G.camiseta, C.naranja);
    pieza('cuello', G.cuello, C.carne, 'stroke-opacity="0"');
    if (on.cuello) linea(true, tinta, G.escote, 0.36);
    pieza('solapas', G.solapaI, C.blanco);
    pieza('solapas', G.solapaD, C.blanco);
    linea(on.ranurasCuerpo, on.ranurasCuerpo && tinta, G.lineaCentral);
    linea(on.ranurasCuerpo, on.ranurasCuerpo && tinta, G.mangaI);
    linea(on.ranurasCuerpo, on.ranurasCuerpo && tinta, G.mangaD);
    // bolsillos
    [G.bolsilloI, G.bolsilloD].forEach(function (b) {
      var t = 'transform="rotate(' + b.r + ' ' + (b.x + b.w / 2) + ' ' + (b.y + b.h / 2) + ')"';
      if (on.ranurasCuerpo) out.push('<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx=".15" fill="none" stroke="' + (tinta ? C.tinta : 'rgba(70,45,30,.42)') + '" stroke-width="' + (tinta ? 0.38 : 0.22) + '" ' + t + '/>');
      else if (fantasma) out.push('<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" ' + ghost + ' ' + t + '/>');
    });
    // botones
    G.botones.forEach(function (p) {
      if (on.ranurasCuerpo) out.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r=".5" fill="' + (tinta ? C.tinta : 'rgba(70,45,30,.25)') + '"/>');
      else if (fantasma) out.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r=".5" ' + ghost + '/>');
    });
    // cruz (sin contorno, como en el dibujo)
    if (on.cruz) out.push('<path d="' + G.cruz + '" fill="' + C.verde + '"/>');
    else if (fantasma) out.push('<path d="' + G.cruz + '" ' + ghost + '/>');
    // nombre
    if (on.nombre) out.push('<text x="13.85" y="30.95" font-family="Nunito, \'Arial Rounded MT Bold\', Arial, sans-serif" font-weight="800" font-size="2.75" textLength="5.35" lengthAdjust="spacingAndGlyphs" fill="' + C.tinta + '">Ruth</text>');
    else if (fantasma) out.push('<rect x="13.85" y="28.9" width="5.35" height="2.05" ' + ghost + '/>');
    // blíster y mano
    if (on.blister) {
      out.push('<g transform="' + G.blisterT + '"><rect x="-2.4" y="-2.9" width="4.8" height="5.8" rx=".75" fill="' + C.blister + '" stroke="' + strokeP + '" stroke-width="' + swP + '"/>');
      [-1.85, 0, 1.85].forEach(function (cy) { [-1.15, 1.15].forEach(function (cx) {
        out.push('<ellipse cx="' + cx + '" cy="' + cy + '" rx=".78" ry=".52" fill="#f7f2e6" stroke="' + strokeP + '" stroke-width="' + (tinta ? 0.32 : 0.18) + '"/>');
      }); });
      out.push('</g>');
    } else if (fantasma) out.push('<g transform="' + G.blisterT + '"><rect x="-2.4" y="-2.9" width="4.8" height="5.8" rx=".75" ' + ghost + '/></g>');
    pieza('mano', G.mano, C.carne);
    if (on.mano) linea(true, tinta, G.dedos, 0.34);

    // --- CABEZA ---
    pieza('coleta', G.coleta, C.pelo);
    pieza('cabeza', G.pelo, C.pelo, 'stroke-opacity="0"');
    if (on.cabeza) {
      out.push('<path d="' + G.orejaI + '" fill="' + C.carne + '" stroke="' + strokeP + '" stroke-width="' + swP + '"/>');
      out.push('<path d="' + G.orejaD + '" fill="' + C.carne + '" stroke="' + strokeP + '" stroke-width="' + swP + '"/>');
      out.push('<path d="' + G.cara + '" fill="' + C.carne + '" stroke="' + strokeP + '" stroke-width="' + swP + '"/>');
      out.push('<path d="' + G.flequillo + '" fill="' + C.pelo + '"/>');
      out.push('<path d="' + G.peloBorde + '" fill="none" stroke="' + strokeP + '" stroke-width="' + swP + '" stroke-linejoin="round"/>');
    } else if (fantasma) out.push('<path d="' + G.contornoCabeza + '" ' + ghost + '/>');
    linea(on.ranurasCabeza, on.ranurasCabeza && tinta, G.lineaFlequillo);
    linea(on.ranurasCabeza, on.ranurasCabeza && tinta, G.mechon, 0.34);
    // lazo
    if (on.lazo) {
      out.push('<path d="' + G.lazoI + '" fill="' + C.naranja + '" stroke="' + strokeP + '" stroke-width="' + swP + '" stroke-linejoin="round"/>');
      out.push('<path d="' + G.lazoD + '" fill="' + C.naranja + '" stroke="' + strokeP + '" stroke-width="' + swP + '" stroke-linejoin="round"/>');
      out.push('<circle cx="' + G.lazoNudo[0] + '" cy="' + G.lazoNudo[1] + '" r=".62" fill="#d97636" stroke="' + strokeP + '" stroke-width="' + swP + '"/>');
    } else if (fantasma) out.push('<path d="' + G.lazoI + G.lazoD + '" ' + ghost + '/>');
    // cara: ojos y sonrisa
    G.ojos.forEach(function (p) {
      if (on.ojos) out.push('<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx=".8" ry="1.15" fill="' + C.tinta + '"/>');
      else if (fantasma && on.cabeza) out.push('<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx=".8" ry="1.15" ' + ghost + '/>');
    });
    if (on.sonrisa) { linea(true, true, G.sonrisa, 0.45); linea(true, true, G.comisuras, 0.36); }
    else if (on.sonrisaGrabada) { linea(true, false, G.sonrisa, 0.45); linea(true, false, G.comisuras, 0.36); }
    else if (fantasma && on.cabeza) { linea(false, false, G.sonrisa); }

    // canto negro exterior
    if (on.canto) {
      ['bata', 'piernas'].forEach(function (k) { if (on[k]) out.push('<path d="' + G[k] + '" fill="none" stroke="' + C.tinta + '" stroke-width=".5" stroke-linejoin="round"/>'); });
      if (on.zapatos) out.push('<path d="' + G.zapatoI + G.zapatoD + '" fill="none" stroke="' + C.tinta + '" stroke-width=".5" stroke-linejoin="round"/>');
      if (on.cabeza) out.push('<path d="' + G.peloBorde + '" fill="none" stroke="' + C.tinta + '" stroke-width=".5"/><path d="M3.55 10.2C3.5 14.9 7 18.5 12.1 18.5C17.2 18.5 20.7 14.9 20.65 10.2" fill="none" stroke="' + C.tinta + '" stroke-width=".45"/>');
    }
    // brillo del barniz
    if (on.brillo) {
      out.push('<path d="M4 6.2C5.2 3.6 7.6 1.9 10.4 1.6" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".5" stroke-linecap="round"/>');
      out.push('<path d="M1.4 26C1.6 23.6 2.6 22 3.9 21.1" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width=".45" stroke-linecap="round"/>');
      out.push('<path d="M4.6 47C5.4 46.2 6.6 45.9 7.6 46" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".4" stroke-linecap="round"/>');
      out.push('<path d="M17.1 20.2C17.8 19.7 18.6 19.6 19.2 19.9" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".35" stroke-linecap="round"/>');
    }
    if (!opts.soloContenido) out.push('</svg>');
    return out.join('');
  }


  /* ---------- Plantillas 1:1 (unidades = mm) ---------- */
  var ROJO = '#d0342c', AZUL = '#2a6fd6', GRIS = '#8a8f8c';
  function corte(d, extra) { return '<path d="' + d + '" fill="none" stroke="' + ROJO + '" stroke-width=".25" stroke-linejoin="round" ' + (extra || '') + '/>'; }
  function junta(d) { return '<path d="' + d + '" fill="none" stroke="' + AZUL + '" stroke-width=".22" stroke-dasharray="1 .6"/>'; }
  function ranura(d, w) { return '<path d="' + d + '" fill="none" stroke="' + GRIS + '" stroke-width="' + (w || .2) + '" stroke-linecap="round"/>'; }
  function marca(x, y) { return '<path d="M' + (x - .7) + ' ' + y + 'h1.4M' + x + ' ' + (y - .7) + 'v1.4" stroke="' + GRIS + '" stroke-width=".15"/>'; }
  function txt(x, y, t, tam, color, anc) { return '<text x="' + x + '" y="' + y + '" font-size="' + (tam || 2.2) + '" font-family="Nunito, Arial, sans-serif" font-weight="700" fill="' + (color || '#333') + '"' + (anc ? ' text-anchor="' + anc + '"' : '') + '>' + esc(t) + '</text>'; }

  function plantillaCuerpo() {
    var o = [];
    o.push(corte(G.bata.replace(/Q12\.1 18\.8 8\.6 18\.2Z$/, 'Q12.1 18.8 8.6 18.2Z')));
    // contorno exterior completo (bata + pantalón + zapatos)
    o.push(corte('M2.75 44.55L3.3 54.8L20.75 54.8L21.25 44.55'));
    o.push(junta('M2.75 44.55C6 45.05 18.2 45.05 21.25 44.55'));
    o.push(junta('M3.35 54.8C3.35 52.7 5.3 51.35 7.7 51.35C10.1 51.35 12.05 52.7 12.05 54.8M12.2 54.8C12.2 52.75 14.15 51.45 16.5 51.45C18.9 51.45 20.75 52.75 20.75 54.8'));
    o.push(ranura(G.lineaCentral + G.lineaPiernas)); o.push(ranura(G.mangaI)); o.push(ranura(G.mangaD));
    [G.bolsilloI, G.bolsilloD].forEach(function (b) { o.push('<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" fill="none" stroke="' + GRIS + '" stroke-width=".2" transform="rotate(' + b.r + ' ' + (b.x + b.w / 2) + ' ' + (b.y + b.h / 2) + ')"/>'); });
    G.botones.forEach(function (p) { o.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r=".5" fill="none" stroke="' + GRIS + '" stroke-width=".18"/>'); });
    o.push('<path d="' + G.camiseta + '" fill="none" stroke="' + GRIS + '" stroke-width=".15" stroke-dasharray=".5 .4"/>');
    o.push('<path d="' + G.solapaI + G.solapaD + '" fill="none" stroke="' + GRIS + '" stroke-width=".15" stroke-dasharray=".5 .4"/>');
    o.push('<path d="' + G.cruz + '" fill="none" stroke="' + GRIS + '" stroke-width=".15" stroke-dasharray=".5 .4"/>');
    o.push('<g transform="' + G.blisterT + '"><rect x="-2.4" y="-2.9" width="4.8" height="5.8" rx=".75" fill="none" stroke="' + GRIS + '" stroke-width=".15" stroke-dasharray=".5 .4"/></g>');
    o.push('<rect x="13.85" y="28.9" width="5.35" height="2.05" fill="none" stroke="' + GRIS + '" stroke-width=".15" stroke-dasharray=".5 .4"/>');
    o.push('<circle cx="12.12" cy="18.5" r=".5" fill="' + AZUL + '"/>');
    return o.join('');
  }
  function plantillaCabeza() {
    var o = [];
    o.push(corte(G.contornoCabeza));
    o.push(junta('M2.3 10.3L3.6 9.8C6.2 8.7 10.2 7.2 12.6 6.05C14 5.4 15.2 4.8 15.95 4.45C17.4 5.5 19.7 7.6 20.65 9.65L22 10.4'));
    o.push(ranura('M3.8 10.25C3.6 11.5 3.7 12.6 3.95 13.5M20.4 10.3C20.6 11.4 20.5 12.4 20.3 13.35'));
    o.push(ranura(G.mechon));
    G.ojos.forEach(function (p) { o.push('<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx=".8" ry="1.15" fill="none" stroke="' + GRIS + '" stroke-width=".15"/>' + marca(p[0], p[1])); });
    o.push(ranura(G.sonrisa, .15)); o.push(ranura(G.comisuras, .15));
    o.push('<path d="' + G.lazoI + G.lazoD + '" fill="none" stroke="' + GRIS + '" stroke-width=".15" stroke-dasharray=".5 .4"/>');
    o.push('<circle cx="12.1" cy="18.5" r=".5" fill="' + AZUL + '"/>');
    return o.join('');
  }
  function pieza(d, bb, x, y, nombre, extra) {
    return '<g transform="translate(' + (x - bb[0]) + ' ' + (y - bb[1]) + ')">' + corte(d) + (extra || '') + '</g>' + txt(x, y + (bb[3] - bb[1]) + 3, nombre, 1.9);
  }
  function caraAmpliada(esc4, conRejilla) {
    // cabeza ampliada (×esc4) con rejilla de 1 mm real
    var k = esc4 || 4, o = [];
    o.push('<g transform="scale(' + k + ') translate(-1.5 0)">');
    o.push(figuraSVG({ capas: { cabeza: 1, ranurasCabeza: 1, tinta: 1, ojos: 1, sonrisa: 1, lazo: 1 }, fantasma: false, soloContenido: true }));
    if (conRejilla !== false) {
      for (var gx = 0; gx <= 21; gx++) o.push('<line x1="' + (gx + 1.5) + '" x2="' + (gx + 1.5) + '" y1="0" y2="19" stroke="' + AZUL + '" stroke-opacity=".35" stroke-width="' + (gx % 5 === 0 ? .06 : .03) + '"/>');
      for (var gy = 0; gy <= 19; gy++) o.push('<line x1="1.5" x2="22.5" y1="' + gy + '" y2="' + gy + '" stroke="' + AZUL + '" stroke-opacity=".35" stroke-width="' + (gy % 5 === 0 ? .06 : .03) + '"/>');
    }
    G.ojos.forEach(function (p) { o.push('<path d="M' + (p[0] - 1.6) + ' ' + p[1] + 'h3.2M' + p[0] + ' ' + (p[1] - 1.8) + 'v3.6" stroke="' + ROJO + '" stroke-width=".06"/>'); });
    o.push('<path d="M9.65 19.6h4.9" stroke="' + ROJO + '" stroke-width=".06"/>' + '<text x="12.1" y="20.6" font-size=".75" text-anchor="middle" fill="' + ROJO + '" font-family="Nunito,Arial" font-weight="700">4,9 mm entre centros</text>');
    o.push('</g>');
    return o.join('');
  }
  function practicaNombre(x, y, ancho, filas) {
    var o = [];
    for (var i = 0; i < filas; i++) {
      var b = y + i * 6;
      o.push('<line x1="' + x + '" x2="' + (x + ancho) + '" y1="' + b + '" y2="' + b + '" stroke="#999" stroke-width=".15"/><line x1="' + x + '" x2="' + (x + ancho) + '" y1="' + (b - 2) + '" y2="' + (b - 2) + '" stroke="#bbb" stroke-width=".1" stroke-dasharray=".6 .4"/>');
    }
    o.push('<text x="' + (x + 1) + '" y="' + y + '" font-family="Nunito, Arial, sans-serif" font-weight="800" font-size="2.75" textLength="5.35" lengthAdjust="spacingAndGlyphs" fill="#1b120d">Ruth</text>');
    return o.join('');
  }
  function regla50(x, y) {
    var o = ['<line x1="' + x + '" x2="' + (x + 50) + '" y1="' + y + '" y2="' + y + '" stroke="#222" stroke-width=".25"/>'];
    for (var i = 0; i <= 50; i++) o.push('<line x1="' + (x + i) + '" x2="' + (x + i) + '" y1="' + y + '" y2="' + (y - (i % 10 === 0 ? 3 : i % 5 === 0 ? 2 : 1)) + '" stroke="#222" stroke-width=".18"/>');
    for (var j = 0; j <= 50; j += 10) o.push(txt(x + j, y + 2.6, String(j), 1.8, '#222', 'middle'));
    return o.join('');
  }

  function plantilla(opts) {
    opts = opts || {};
    var W = 180, H = 182, o = [];
    o.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" ' + (opts.pantalla ? 'style="width:100%;min-width:560px;height:auto;display:block"' : 'width="' + W + 'mm" height="' + H + 'mm"') + ' role="img" aria-label="Plantilla de corte a tamaño real">');
    o.push('<rect width="' + W + '" height="' + H + '" fill="#fff"/>');
    o.push(txt(0, 5, 'Plantilla 1:1 · Muñequito de bata (Ruth) · imprime al 100 %', 3.4, '#1d6a46'));
    o.push(regla50(126, 6)); o.push(txt(176, 11.2, 'debe medir 50 mm', 1.7, '#444', 'end'));
    // leyenda
    o.push('<g transform="translate(0 10)">' + corte('M0 0h6') + txt(7, .8, 'corte', 1.9) + junta('M20 0h6') + txt(27, .8, 'junta entre colores', 1.9) + ranura('M56 0h6') + txt(63, .8, 'ranura / referencia', 1.9) + '<circle cx="93" cy="0" r=".6" fill="' + AZUL + '"/>' + txt(95, .8, 'pasador (Ø 1 mm)', 1.9) + '</g>');
    // fila 1
    o.push('<g transform="translate(2 16)">' + figuraSVG({ capas: 'todo', fantasma: false, soloContenido: true }) + '</g>');
    o.push(txt(2, 76, 'Figura terminada 1:1', 2));
    o.push('<g transform="translate(38 16)">' + plantillaCuerpo() + '</g>');
    o.push(txt(38, 76, 'Cuerpo: bata + pantalón + zapatos (6,6 mm)', 2));
    o.push('<g transform="translate(70 18)">' + plantillaCabeza() + '</g>');
    o.push(txt(72, 42, 'Cabeza: pelo + piel (8,9 mm)', 2));
    // piezas pequeñas
    var px = 102, py = 18;
    o.push(txt(px, py - 3, 'Piezas finas (corta con la cuchilla)', 2.1, '#1d6a46'));
    o.push(pieza(G.camiseta, [8.9, 18.4, 15.32, 26.02], px, py, 'Camiseta 0,6'));
    o.push(pieza(G.cuello, [9.4, 18.1, 14.85, 19.85], px + 10, py, 'Cuello 0,6'));
    o.push(pieza(G.solapaI, [6.15, 18.5, 12.13, 27.35], px + 20, py, 'Solapas 0,6'));
    o.push(pieza(G.solapaD, [12.11, 18.5, 18.09, 27.35], px + 30, py, ''));
    o.push(pieza(G.cruz, [4.7, 24.6, 8.7, 28.6], px + 42, py, 'Cruz 0,6'));
    o.push(pieza(G.lazoI + G.lazoD, [4.85, 2.6, 9.55, 6.35], px + 52, py, 'Lazo 0,8'));
    o.push(pieza(G.coleta, [16.15, 12.9, 21.35, 27.98], px + 64, py, 'Coleta ≈3'));
    o.push(pieza(G.mano, [2.67, 30.8, 6.9, 35.13], px, py + 22, 'Mano 1,2'));
    var bl = '<rect x="0" y="0" width="4.8" height="5.8" rx=".75" fill="none" stroke="' + ROJO + '" stroke-width=".25"/>';
    [1.05, 2.9, 4.75].forEach(function (cy) { [1.25, 3.55].forEach(function (cx) { bl += '<ellipse cx="' + cx + '" cy="' + cy + '" rx=".78" ry=".52" fill="none" stroke="' + GRIS + '" stroke-width=".15"/>'; }); });
    o.push('<g transform="translate(' + (px + 10) + ' ' + (py + 22) + ')">' + bl + '</g>' + txt(px + 10, py + 31, 'Blíster 0,8', 1.9));
    // calibre de bolas
    o.push(txt(px + 24, py + 23, 'Calibre de bolas (Ø mm)', 2, '#1d6a46'));
    var cx = px + 26;
    [[1, 'botón'], [1.2, 'nudo'], [3.2, 'mano'], [6.2, 'coleta']].forEach(function (b) {
      o.push('<circle cx="' + (cx + b[0] / 2) + '" cy="' + (py + 29) + '" r="' + b[0] / 2 + '" fill="none" stroke="#1d6a46" stroke-width=".2"/>' + txt(cx + b[0] / 2, py + 35, num(b[0]), 1.7, '#333', 'middle') + txt(cx + b[0] / 2, py + 37.2, b[1], 1.5, '#666', 'middle'));
      cx += b[0] + 6;
    });
    // fila 2: cara ampliada + práctica del nombre
    o.push(txt(0, 86, 'Cara ampliada ×4 (cada cuadro = 1 mm real): marca los ojos y ensaya la sonrisa', 2.1, '#1d6a46'));
    o.push('<g transform="translate(0 90)">' + caraAmpliada(4) + '</g>');
    o.push(txt(102, 92, 'Practica «Ruth» (2 mm de alto, 5,35 mm de ancho)', 2.1, '#1d6a46'));
    o.push(practicaNombre(102, 100, 76, 9));
    o.push(txt(102, 158, 'Grosores: cuerpo 6,6 mm (3 × 2 €) · cabeza 8,9 mm (3 × 2 € + 1 €)', 1.9));
    o.push(txt(102, 161.5, 'Láminas: 0,6 mm = 6 folios · 0,8 = 8 · 1,2 = 12', 1.9));
    o.push(txt(102, 165, 'Pasador 1 × 10 mm a 3,5 mm de la espalda', 1.9));
    o.push(txt(102, 168.5, 'Clip: punta a 18 mm de los pies, boca hacia abajo', 1.9));
    o.push('</svg>');
    return o.join('');
  }
  function num(n) { return String(n).replace('.', ','); }

  root.FIGURA = { svg: figuraSVG, G: G, C: C, CAPAS: TODO, plantilla: plantilla, plantillaCuerpo: plantillaCuerpo, plantillaCabeza: plantillaCabeza, caraAmpliada: caraAmpliada, practicaNombre: practicaNombre, regla50: regla50 };
})(typeof window !== 'undefined' ? window : globalThis);
