/* Ruth en 3D: extruye las mismas siluetas en milímetros de figura.js con los
   grosores reales de la guía (cuerpo 6,5 · cabeza 9 · coleta 3 · piezas finas 0,6–1,2).
   Carga three.min.js bajo demanda; si no hay WebGL la web se queda con el dibujo 2D. */
(function (root) {
  'use strict';
  var F = root.FIGURA, G = F.G, C = F.C, T = null;

  // Junta pelo-piel: la cabeza es un mosaico, así que cada color es una pieza completa.
  var JUNTA_ID = 'M2.3 10.7L3.6 9.8C6.2 8.7 10.2 7.2 12.6 6.05C14 5.4 15.2 4.8 15.95 4.45C17.4 5.5 19.7 7.6 20.65 9.65L22 10.6';
  var PIEL = JUNTA_ID + 'C22.3 11 22.2 11.5 22.15 11.95C22.05 12.95 21.35 13.45 20.12 13.3C18.97 16.39 16 18.5 12.1 18.5C8.2 18.5 5.23 16.39 4.08 13.3C2.85 13.65 2.05 12.95 2 11.9C1.95 11.4 2.05 11 2.3 10.7Z';
  var PELO = G.peloBorde + 'L20.65 9.65C19.7 7.6 17.4 5.5 15.95 4.45C15.2 4.8 14 5.4 12.6 6.05C10.2 7.2 6.2 8.7 3.6 9.8Z';
  var OREJAS = 'M3.8 10.25C3.6 11.5 3.7 12.6 3.95 13.5M20.4 10.3C20.6 11.4 20.5 12.4 20.3 13.35';

  function trazos(d) { // -> [{cerrado, seg:[{t:'L'|'C'|'Q', p:[...]}], ini}]
    var tk = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)/g), i = 0, x = 0, y = 0, out = [], cur = null, c = '';
    var n = function () { return parseFloat(tk[i++]); };
    while (i < tk.length) {
      if (/[a-zA-Z]/.test(tk[i])) c = tk[i++];
      if (c === 'M') { x = n(); y = n(); cur = { ini: [x, y], seg: [], cerrado: false }; out.push(cur); c = 'L'; }
      else if (c === 'L') { x = n(); y = n(); cur.seg.push({ t: 'L', p: [x, y] }); }
      else if (c === 'H' || c === 'h') { x = c === 'H' ? n() : x + n(); cur.seg.push({ t: 'L', p: [x, y] }); }
      else if (c === 'V' || c === 'v') { y = c === 'V' ? n() : y + n(); cur.seg.push({ t: 'L', p: [x, y] }); }
      else if (c === 'C') { var a = [n(), n(), n(), n(), n(), n()]; x = a[4]; y = a[5]; cur.seg.push({ t: 'C', p: a }); }
      else if (c === 'Q') { var q = [n(), n(), n(), n()]; x = q[2]; y = q[3]; cur.seg.push({ t: 'Q', p: q }); }
      else if (c === 'Z' || c === 'z') { cur.cerrado = true; x = cur.ini[0]; y = cur.ini[1]; }
      else throw new Error('trazo ' + c);
    }
    return out;
  }
  function camino(tr, clase) {
    var s = new clase(); s.moveTo(tr.ini[0], -tr.ini[1]);
    tr.seg.forEach(function (g) {
      var p = g.p;
      if (g.t === 'L') s.lineTo(p[0], -p[1]);
      else if (g.t === 'C') s.bezierCurveTo(p[0], -p[1], p[2], -p[3], p[4], -p[5]);
      else s.quadraticCurveTo(p[0], -p[1], p[2], -p[3]);
    });
    return s;
  }

  function cargar() {
    if (root.THREE) return Promise.resolve(root.THREE);
    return new Promise(function (ok, mal) {
      var s = document.createElement('script'); s.src = 'three.min.js';
      s.onload = function () { root.THREE ? ok(root.THREE) : mal(new Error('three')); }; s.onerror = mal;
      document.head.appendChild(s);
    });
  }

  function crear() {
    var lienzo = document.createElement('canvas');
    lienzo.className = 'lienzo3d'; lienzo.tabIndex = 0;
    lienzo.setAttribute('role', 'img');
    lienzo.setAttribute('aria-label', 'Figura de Ruth en 3D. Arrastra o usa las flechas izquierda y derecha para girarla.');
    var ren = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
    ren.setPixelRatio(Math.min(2, root.devicePixelRatio || 1));
    ren.toneMapping = T.NoToneMapping;
    var esc = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 10, 600);

    // Entorno de estudio: cúpula clara con dos ventanas, para que el barniz tenga algo que reflejar.
    var est = new T.Scene();
    est.add(new T.Mesh(new T.SphereGeometry(50, 24, 12), new T.MeshBasicMaterial({ color: 0xb9beb9, side: T.BackSide })));
    [[-26, 22, 26, 20, 30, 5], [30, 10, 18, 9, 34, 2.6], [0, 40, 0, 40, 40, 2]].forEach(function (v) {
      var m = new T.Mesh(new T.PlaneGeometry(v[3], v[4]), new T.MeshBasicMaterial({ color: new T.Color(v[5], v[5], v[5]), side: T.DoubleSide }));
      m.position.set(v[0], v[1], v[2]); m.lookAt(0, 0, 0); est.add(m);
    });
    var pm = new T.PMREMGenerator(ren); esc.environment = pm.fromScene(est, .03).texture; pm.dispose();
    var sol = new T.DirectionalLight(0xfff6ea, .95); sol.position.set(-40, 50, 80); esc.add(sol);
    var rel = new T.DirectionalLight(0xffffff, .75); rel.position.set(60, 20, 70); esc.add(rel);

    var fig = new T.Group(), piezas = [], lineas = [];
    var centro = new T.Group(); centro.add(fig); esc.add(centro); fig.position.set(-12.12, 27.4, -4.5);

    var negro = new T.MeshPhysicalMaterial({ color: C.tinta, roughness: .45, clearcoat: .35, clearcoatRoughness: .3, envMapIntensity: .3 });
    var surco = new T.MeshStandardMaterial({ color: '#8c7060', roughness: .9 });
    var fantasma = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .13, depthWrite: false });
    var metal = new T.MeshStandardMaterial({ color: 0xd3d8da, metalness: .95, roughness: .28 });

    function barro(color) { return new T.MeshPhysicalMaterial({ color: color, roughness: .55, clearcoat: 0, clearcoatRoughness: .18, envMapIntensity: .78 }); }
    /* capa: clave de progreso · dz/dy: hacia dónde se separa en el despiece */
    function anadir(malla, capa, color, sep) {
      var g = new T.Group(); g.add(malla); fig.add(g);
      malla.userData.barro = barro(color);
      piezas.push({ g: g, m: malla, capa: capa, sep: sep || [0, 0, 0] });
      return g;
    }
    function placa(d, z, alto, capa, color, sep, bisel) {
      var b = bisel == null ? .28 : bisel, bt = Math.min(alto * .3, .55);
      var formas = trazos(d).map(function (t) { return camino(t, T.Shape); });
      var geo = new T.ExtrudeGeometry(formas, { depth: alto - 2 * bt, bevelEnabled: true, bevelSize: b, bevelOffset: -b, bevelThickness: bt, bevelSegments: 4, curveSegments: 18 });
      geo.translate(0, 0, bt);
      var m = new T.Mesh(geo); m.position.z = z;
      return anadir(m, capa, color, sep);
    }
    function linea(d, z, r, capa, pintura, grupo) {
      trazos(d).forEach(function (t) {
        var pts = camino(t, T.Path).getPoints(14).map(function (p) { return new T.Vector3(p.x, p.y, 0); });
        var lim = pts.filter(function (p, i) { return !i || p.distanceTo(pts[i - 1]) > .01; });
        var c = new T.CurvePath(); for (var i = 1; i < lim.length; i++) c.add(new T.LineCurve3(lim[i - 1], lim[i]));
        var m = new T.Mesh(new T.TubeGeometry(c, Math.max(8, lim.length * 2), r, 6, false)); m.position.z = z; m.scale.z = .45;
        [0, lim.length - 1].forEach(function (k) { var e = new T.Mesh(new T.SphereGeometry(r, 8, 6)); e.position.copy(lim[k]); m.add(e); });
        grupo.add(m); lineas.push({ m: m, capa: capa, pintura: pintura });
      });
    }
    function punto(x, y, z, rx, ry, capa, pintura, grupo) {
      var m = new T.Mesh(new T.SphereGeometry(1, 20, 14)); m.position.set(x, -y, z); m.scale.set(rx, ry, .22); grupo.add(m);
      lineas.push({ m: m, capa: capa, pintura: pintura });
    }

    // --- cuerpo ---
    var bata = placa(G.bata, 0, 6.5, 'bata', C.blanco, [0, 0, 0]);
    placa(G.piernas.replace('L20.75 54.8L3.3 54.8Z', 'L20.75 54.8C20.75 52.75 18.9 51.45 16.5 51.45C14.15 51.45 12.2 52.75 12.2 54.8L12.05 54.8C12.05 52.7 10.1 51.35 7.7 51.35C5.3 51.35 3.35 52.7 3.35 54.8L3.3 54.8Z'), 0, 6.5, 'piernas', C.verde, [0, -6, 0]);
    placa(G.zapatoI + G.zapatoD, 0, 6.5, 'zapatos', C.blanco, [0, -11, 0]);
    placa(G.camiseta, 6.3, .8, 'camiseta', C.naranja, [0, 0, 8], .06);
    placa(G.cuello, 6.9, .6, 'cuello', C.carne, [0, 2, 13], .06);
    placa(G.solapaI + G.solapaD, 6.3, 1.15, 'solapas', C.blanco, [0, 0, 17], .13);
    placa(G.cruz, 6.3, .8, 'cruz', C.verde, [-2, 0, 10], .06).children[0].userData.sinCanto = true;
    linea(G.lineaCentral, 6.5, .2, 'ranurasCuerpo', 'tinta', bata);
    linea(G.mangaI + G.mangaD, 6.5, .2, 'ranurasCuerpo', 'tinta', bata);
    linea('M12.12 44.95L12.12 51.6', 6.5, .2, 'ranurasCuerpo', 'tinta', piezas[1].g);
    G.botones.forEach(function (p) { punto(p[0], p[1], 6.5, .52, .52, 'ranurasCuerpo', 'tinta', bata); });
    [G.bolsilloI, G.bolsilloD].forEach(function (b) {
      var a = b.r * Math.PI / 180, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      var e = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(function (s) { var u = s[0] * b.w / 2, v = s[1] * b.h / 2; return (cx + u * Math.cos(a) - v * Math.sin(a)).toFixed(3) + ' ' + (cy + u * Math.sin(a) + v * Math.cos(a)).toFixed(3); });
      linea('M' + e.join('L'), 6.5, .18, 'ranurasCuerpo', 'tinta', bata);
    });
    // nombre: la tinta es una calcomanía sobre la bata
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 224;
    var tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    function rotular() {
      var x = cv.getContext('2d'); x.clearRect(0, 0, 512, 224); x.fillStyle = C.tinta; x.font = '800 200px Nunito, "Arial Rounded MT Bold", Arial, sans-serif';
      x.textBaseline = 'alphabetic'; var w = x.measureText('Ruth').width; x.save(); x.scale(496 / w, 1); x.fillText('Ruth', 8 * w / 496, 180); x.restore(); tex.needsUpdate = true;
    }
    rotular(); if (document.fonts && document.fonts.load) document.fonts.load('800 40px Nunito').then(function () { rotular(); pedir(); }, function () { });
    var nombre = new T.Mesh(new T.PlaneGeometry(5.6, 2.45), new T.MeshBasicMaterial({ map: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
    nombre.position.set(16.55, -30.15, 6.56); bata.add(nombre);
    // blíster y mano
    var bl = placa('M-1.65 -2.9L1.65 -2.9Q2.4 -2.9 2.4 -2.15L2.4 2.15Q2.4 2.9 1.65 2.9L-1.65 2.9Q-2.4 2.9 -2.4 2.15L-2.4 -2.15Q-2.4 -2.9 -1.65 -2.9Z', 0, .9, 'blister', C.blister, [-4, 0, 14], .13);
    bl.children[0].position.set(6.43, -34.08, 6.4); bl.children[0].rotation.z = -44.6 * Math.PI / 180;
    [-1.85, 0, 1.85].forEach(function (y) { [-1.15, 1.15].forEach(function (x) {
      var m = new T.Mesh(new T.SphereGeometry(1, 16, 10)); m.position.set(x, y, .85); m.scale.set(.78, .55, .4); m.userData.barro = barro('#f7f2e6'); bl.children[0].add(m);
      var aro = new T.Mesh(new T.TorusGeometry(1, .13, 6, 24)); aro.position.set(x, y, .9); aro.scale.set(.8, .57, .6); bl.children[0].add(aro);
      piezas.push({ m: m, capa: 'blister' }); lineas.push({ m: aro, capa: 'blister', pintura: 'tinta' });
    }); });
    var mano = placa(G.mano, 7.1, 1.3, 'mano', C.carne, [-4, 0, 20], .16);
    linea(G.dedos, 8.42, .15, 'mano', 'tinta', mano);

    // --- cabeza ---
    var sube = 9;
    var piel = placa(PIEL, 0, 9, 'cabeza', C.carne, [0, sube, 0]);
    placa(PELO, 0, 9, 'cabeza', C.pelo, [0, sube + 6, 0]);
    linea(OREJAS, 9, .17, 'ranurasCabeza', 'tinta', piel);
    linea(G.mechon, 9, .16, 'ranurasCabeza', 'tinta', piezas[piezas.length - 1].g);
    placa(G.coleta, 6.55, 3.1, 'coleta', C.pelo, [9, 2, 6], .3);
    var lazo = placa(G.lazoI + G.lazoD, 8.9, .95, 'lazo', C.naranja, [-5, sube + 8, 8], .12);
    var nudo = new T.Mesh(new T.SphereGeometry(.72, 18, 12)); nudo.position.set(G.lazoNudo[0], -G.lazoNudo[1], 9.75); nudo.userData.barro = barro('#d97636'); lazo.add(nudo);
    piezas.push({ m: nudo, capa: 'lazo' });
    G.ojos.forEach(function (p) { punto(p[0], p[1], 9, .8, 1.15, 'ojos', 'ojos', piel); });
    linea(G.sonrisa, 9, .22, 'sonrisa', 'sonrisa', piel); linea(G.comisuras, 9, .18, 'sonrisa', 'sonrisa', piel);

    // --- clip: boca hacia abajo, punta a 18 mm de los pies ---
    var clip = new T.Group(); fig.add(clip);
    function caja(w, h, d, x, y, z, rx) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), metal); m.position.set(x, y, z); m.rotation.x = rx || 0; clip.add(m); return m; }
    caja(6, 33, .6, 12.12, -20.5, -.32); caja(5, 21, .6, 12.12, -26.2, -2, -.12); caja(5, 9, .6, 12.12, -9, -3.6, .42);
    var eje = new T.Mesh(new T.CylinderGeometry(.9, .9, 6.6, 16), metal); eje.rotation.z = Math.PI / 2; eje.position.set(12.12, -15, -1.9); clip.add(eje);

    // sombra de apoyo
    var sc = document.createElement('canvas'); sc.width = sc.height = 128; var sx = sc.getContext('2d'), gr = sx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(6,22,14,.62)'); gr.addColorStop(1, 'rgba(6,22,14,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
    var som = new T.Mesh(new T.PlaneGeometry(38, 20), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
    som.rotation.x = -Math.PI / 2; som.position.y = -27.7; centro.add(som);

    // --- estado ---
    var giro = -.42, metaGiro = -.42, incl = .06, metaIncl = .06, sep = 0, metaSep = 0, tocado = false, vivo = false, raf = 0, t0 = 0, visible = true;
    var quieto = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function pintar(capas) {
      var on = function (k) { return capas === 'todo' || !!capas[k]; };
      piezas.forEach(function (p) {
        var h = on(p.capa), m = p.m, b = m.userData.barro;
        b.clearcoat = on('brillo') ? .9 : 0; b.roughness = on('brillo') ? .42 : .72;
        m.material = !h ? fantasma : Array.isArray(m.geometry.groups) && m.geometry.groups.length ? [b, on('canto') && !m.userData.sinCanto ? negro : b] : b;
      });
      lineas.forEach(function (l) {
        l.m.visible = on(l.capa) && !(l.pintura !== 'tinta' && !on(l.pintura));
        var mat = on(l.pintura) ? negro : surco; l.m.material = mat; l.m.children.forEach(function (c) { c.material = mat; });
      });
      nombre.visible = on('nombre'); clip.visible = on('montada');
      pedir();
    }
    function tamano() {
      var w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
      var pr = ren.getPixelRatio(); if (lienzo.width === Math.round(w * pr) && lienzo.height === Math.round(h * pr)) return;
      ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    function cuadro(t) {
      raf = 0; if (!lienzo.isConnected || !visible || document.hidden) { vivo = false; return; }
      var dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; tamano();
      if (!tocado && !quieto) metaGiro = -.1 + Math.sin(t / 2600) * .55;
      var k = quieto ? 1 : 1 - Math.exp(-dt * 9);
      giro += (metaGiro - giro) * k; incl += (metaIncl - incl) * k; sep += (metaSep - sep) * (quieto ? 1 : 1 - Math.exp(-dt * 5));
      centro.rotation.set(incl, giro, 0);
      piezas.forEach(function (p) { if (p.g) p.g.position.set(p.sep[0] * sep, p.sep[1] * sep, p.sep[2] * sep); });
      clip.position.z = -10 * sep; som.material.opacity = 1 - sep;
      var alto = 58.5 + 29 * sep, ancho = 31 + 16 * sep, tg = Math.tan(cam.fov * Math.PI / 360);
      cam.position.set(0, 1.5 * sep, Math.max(alto / 2 / tg, ancho / 2 / tg / cam.aspect) + 5); cam.lookAt(0, 1.5 * sep, 0);
      ren.render(esc, cam);
      if ((!tocado && !quieto) || Math.abs(metaGiro - giro) > .001 || Math.abs(metaIncl - incl) > .001 || Math.abs(metaSep - sep) > .001) pedir(); else vivo = false;
    }
    function pedir() { if (!raf) { vivo = true; raf = requestAnimationFrame(cuadro); } }

    var id = null, px = 0, py = 0;
    lienzo.addEventListener('pointerdown', function (e) { id = e.pointerId; px = e.clientX; py = e.clientY; tocado = true; try { lienzo.setPointerCapture(id); } catch (x) { } });
    lienzo.addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; metaGiro += (e.clientX - px) * .012; if (e.pointerType === 'mouse') metaIncl = Math.max(-.5, Math.min(.7, metaIncl + (e.clientY - py) * .006)); px = e.clientX; py = e.clientY; pedir(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { lienzo.addEventListener(n, function () { id = null; }); });
    lienzo.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); tocado = true; metaGiro += e.key === 'ArrowLeft' ? -.35 : .35; pedir(); } });
    new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; if (visible) pedir(); }).observe(lienzo);
    new ResizeObserver(pedir).observe(lienzo);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pedir(); });

    return {
      lienzo: lienzo, pintar: pintar,
      despiece: function (v) { metaSep = v ? 1 : 0; if (v) { tocado = true; metaGiro = -.75; metaIncl = .12; } pedir(); },
      mirar: function (detras) { tocado = true; metaGiro = detras ? Math.PI - .45 : -.25; metaIncl = .06; pedir(); },
      montar: function (hueco) { if (lienzo.parentNode !== hueco) hueco.appendChild(lienzo); pedir(); }
    };
  }

  var promesa = null;
  root.RUTH3D = {
    abrir: function () {
      if (!promesa) promesa = cargar().then(function (t) { T = t; return crear(); }).catch(function () { return null; });
      return promesa;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
