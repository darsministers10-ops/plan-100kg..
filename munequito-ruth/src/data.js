/* Contenido de la guía «Muñequito de bata · Ruth» (v3).
   Fuente única para la web y para la guía PDF.
   Medidas en mm tomadas de la figura vectorial calcada del dibujo original (figura.js). */
(function (root) {
  'use strict';

  var AMZ = function (q) { return { t: 'Amazon.es', u: 'https://www.amazon.es/s?k=' + encodeURIComponent(q).replace(/%20/g, '+') }; };
  var EBAY = function (q) { return { t: 'eBay.es', u: 'https://www.ebay.es/sch/i.html?_nkw=' + encodeURIComponent(q).replace(/%20/g, '+') }; };
  var STAEDTLER = { t: 'Ficha oficial FIMO soft', u: 'https://www.staedtler.com/uk/en/products/fimo-modelling-clay-accessories/fimo-soft/' };

  var D = {};

  D.version = '3.0';
  D.fecha = 'noviembre 2026';

  D.resumen = {
    alto: 55, ancho: 24.3, arcilla_g: 10, total_g: 13, horas: '8–10 h', dias: '5 días (+1 de colchón)',
    densidad: 1.3
  };

  /* ---------------------------------------------------------------- MATERIALES */
  D.categorias = [
    { id: 'arcilla', nombre: 'Arcilla FIMO soft (bloques de 57 g)' },
    { id: 'herramientas', nombre: 'Herramientas' },
    { id: 'acabado', nombre: 'Pintura, acabado y montaje' }
  ];

  D.materiales = [
    // arcilla
    { id: 'fimo-blanco', cat: 'arcilla', nombre: 'FIMO soft Blanco (0)', cant: '1 bloque', buscar: 'Bata y zapatos. Se usa ≈ 1½ segmentos.', min: 2.2, max: 3.5, esencial: true, links: [AMZ('fimo soft 0 blanco 57g'), EBAY('fimo soft blanco 57g')] },
    { id: 'fimo-carne', cat: 'arcilla', nombre: 'FIMO soft Carne (43)', cant: '1 bloque', buscar: 'Cara, orejas, cuello y mano. A veces agotado: ver mezcla alternativa en Colores.', min: 2.2, max: 3.5, esencial: true, links: [AMZ('fimo soft 43 carne 57g'), EBAY('fimo soft 43')] },
    { id: 'fimo-girasol', cat: 'arcilla', nombre: 'FIMO soft Girasol (16)', cant: '1 bloque', buscar: 'Pelo y coleta (amarillo dorado).', min: 2.2, max: 3.5, esencial: true, links: [AMZ('fimo soft 16 girasol 57g'), EBAY('fimo soft 16 sunflower')] },
    { id: 'fimo-tangerine', cat: 'arcilla', nombre: 'FIMO soft Tangerine (42)', cant: '1 bloque', buscar: 'Camiseta y lazo. Se usa muy poco.', min: 2.2, max: 3.5, esencial: true, links: [AMZ('fimo soft 42 tangerine 57g'), EBAY('fimo soft 42 tangerine')] },
    { id: 'fimo-verde', cat: 'arcilla', nombre: 'FIMO soft Verde tropical (53)', cant: '1 bloque', buscar: 'Pantalón y cruz.', min: 2.2, max: 3.5, esencial: true, links: [AMZ('fimo soft 53 verde tropical 57g'), EBAY('fimo soft 53 tropical green')] },
    { id: 'fimo-caramelo', cat: 'arcilla', nombre: 'FIMO soft Caramelo (7)', cant: '1 bloque', buscar: 'Opcional: matizar la piel, el pelo y el nudo del lazo (en la v2 salía en las recetas pero no en la compra).', min: 2.2, max: 3.5, esencial: false, links: [AMZ('fimo soft 7 caramelo 57g')] },
    { id: 'fimo-gris', cat: 'arcilla', nombre: 'FIMO soft Gris delfín (80)', cant: '1 bloque', buscar: 'Opcional: una pizca en blanco para el blíster crema-gris. Alternativa: blíster blanco pintado.', min: 2.2, max: 3.5, esencial: false, links: [AMZ('fimo soft 80 gris delfin')] },
    // herramientas
    { id: 'set-modelado', cat: 'herramientas', nombre: 'Set de modelado', cant: '1', buscar: 'Punzones de bola de 0,5 a 3 mm, agujas y espátula fina.', min: 5, max: 12, esencial: true, links: [AMZ('set herramientas modelado arcilla polimerica punzones bola')] },
    { id: 'cuchilla', cat: 'herramientas', nombre: 'Bisturí o cúter de precisión', cant: '1 + hojas', buscar: 'Hoja nueva y muy afilada (n.º 11). Los cortes limpios salen con hoja nueva.', min: 4, max: 10, esencial: true, links: [AMZ('cuter precision bisturi manualidades hojas 11')] },
    { id: 'rodillo', cat: 'herramientas', nombre: 'Rodillo acrílico liso', cant: '1', buscar: '≈ 15 cm. Alternativa: vaso de cristal liso y recto.', min: 3, max: 6, esencial: true, links: [AMZ('rodillo acrilico arcilla polimerica')] },
    { id: 'regla', cat: 'herramientas', nombre: 'Regla metálica milimetrada', cant: '1', buscar: '15 cm, con marcas de 0,5 mm si puede ser. Para comprobar cada cota.', min: 2, max: 4, esencial: true, links: [AMZ('regla metalica acero 15 cm')] },
    { id: 'calibre', cat: 'herramientas', nombre: 'Pie de rey (calibre) digital', cant: '1', buscar: 'Opcional pero muy útil: mide grosores de 6,5 y 9 mm y los ojos al décimo.', min: 8, max: 15, esencial: false, links: [AMZ('calibre digital pie de rey 150mm')] },
    { id: 'baldosa', cat: 'herramientas', nombre: 'Baldosa cerámica lisa + papel de horno', cant: '1', buscar: '20 × 20 cm, solo para manualidades. Trabajas y horneas encima sin mover las piezas.', min: 2, max: 5, esencial: true, enCasa: true, links: [] },
    { id: 'termometro', cat: 'herramientas', nombre: 'Termómetro de horno', cant: '1', buscar: 'Imprescindible: los hornos domésticos se desvían 10–20 °C.', min: 5, max: 9, esencial: true, links: [AMZ('termometro horno acero inoxidable')] },
    { id: 'pinzas', cat: 'herramientas', nombre: 'Pinzas de punta fina', cant: '1', buscar: 'Para colocar piezas de 1–4 mm.', min: 3, max: 5, esencial: true, links: [AMZ('pinzas punta fina precision manualidades')] },
    { id: 'lupa', cat: 'herramientas', nombre: 'Lupa con luz', cant: '1', buscar: 'Opcional: lámpara con lupa o gafas de aumento.', min: 8, max: 15, esencial: false, links: [AMZ('lampara lupa led manualidades')] },
    { id: 'bascula', cat: 'herramientas', nombre: 'Báscula de precisión 0,01 g', cant: '1', buscar: 'Opcional: con las plantillas ya no hace falta pesar.', min: 6, max: 10, esencial: false, links: [AMZ('bascula precision 0.01g')] },
    { id: 'alambre', cat: 'herramientas', nombre: 'Alambre de acero o latón 0,8–1 mm', cant: '30 cm', buscar: 'Alambre de bisutería sin plástico, o un clip estirado. Pasador del cuello y refuerzo de piernas.', min: 0, max: 3, esencial: true, enCasa: true, links: [AMZ('alambre bisuteria 1mm acero')] },
    { id: 'monedas', cat: 'herramientas', nombre: 'Monedas para guías de grosor', cant: '6 × 2 €, 2 × 1 €', buscar: 'Dos pilas iguales, una a cada lado del rodillo (ver tabla de grosores).', min: 0, max: 0, esencial: true, enCasa: true, links: [] },
    { id: 'folios', cat: 'herramientas', nombre: 'Folios de 80 g (guías finas)', cant: '20', buscar: '6 folios ≈ 0,6 mm; 8 ≈ 0,8 mm; 12 ≈ 1,2 mm.', min: 0, max: 0, esencial: true, enCasa: true, links: [] },
    { id: 'guantes', cat: 'herramientas', nombre: 'Guantes de nitrilo', cant: '1 caja', buscar: 'Desde el lijado: no dejan grasa ni huellas.', min: 3, max: 6, esencial: false, links: [AMZ('guantes nitrilo talla s')] },
    { id: 'toallitas', cat: 'herramientas', nombre: 'Toallitas sin perfume + cinta de carrocero', cant: '—', buscar: 'Limpiar manos y baldosa entre colores; enmascarar antes de barnizar.', min: 0, max: 3, esencial: true, enCasa: true, links: [] },
    { id: 'pajita', cat: 'herramientas', nombre: 'Tubo de Ø ≈ 11 mm', cant: '1', buscar: 'Opcional: pajita gruesa (bubble tea) o capuchón de rotulador para grabar la sonrisa.', min: 0, max: 0, esencial: false, enCasa: true, links: [] },
    // acabado
    { id: 'acrilico-negro', cat: 'acabado', nombre: 'Acrílico negro mate', cant: '1 tubo', buscar: '20–60 ml. Negro marfil o negro puro.', min: 2, max: 4, esencial: true, links: [AMZ('pintura acrilica negro mate tubo')] },
    { id: 'acrilico-blanco', cat: 'acabado', nombre: 'Acrílico blanco cubriente', cant: '1 tubo', buscar: 'Opcional: correcciones sobre la bata.', min: 2, max: 3, esencial: false, links: [AMZ('pintura acrilica blanco titanio')] },
    { id: 'pinceles', cat: 'acabado', nombre: 'Pinceles de detalle 0, 00 y 000', cant: '1 set', buscar: 'Pelo sintético, punta fina que no abra.', min: 4, max: 8, esencial: true, links: [AMZ('pinceles detalle 000 miniatura')] },
    { id: 'rotulador', cat: 'acabado', nombre: 'Rotulador calibrado Pigma Micron 01 (0,25 mm)', cant: '1', buscar: 'Para «Ruth». El 005 traza 0,20 mm (no 0,05 mm como decía la v2). Pruébalo con el barniz antes.', min: 2, max: 4, esencial: true, links: [AMZ('sakura pigma micron 01 negro'), AMZ('sakura pigma micron 005 negro')] },
    { id: 'lija', cat: 'acabado', nombre: 'Lija al agua 400 / 800 / 1500 / 2000', cant: '1 surtido', buscar: 'Hojas de 9 × 23 cm o surtido para modelismo.', min: 4, max: 7, esencial: true, links: [AMZ('lija al agua surtido 400 800 1500 2000')] },
    { id: 'barniz', cat: 'acabado', nombre: 'Barniz FIMO brillante al agua (35 ml)', cant: '1', buscar: 'Ref. 8704 01. Seca al tacto en ≈ 20 min; duro a las 24 h.', min: 6, max: 12, esencial: true, links: [AMZ('barniz fimo brillante 8704'), STAEDTLER] },
    { id: 'pincel-plano', cat: 'acabado', nombre: 'Pincel plano suave 6–8 mm', cant: '1', buscar: 'Sintético, solo para barniz.', min: 2, max: 4, esencial: true, links: [AMZ('pincel plano sintetico 6mm barniz')] },
    { id: 'alcohol', cat: 'acabado', nombre: 'Alcohol de 96° + bastoncillos', cant: '1', buscar: 'De farmacia. Alisar en crudo y desengrasar antes de pintar.', min: 2, max: 3, esencial: true, enCasa: true, links: [] },
    { id: 'epoxi', cat: 'acabado', nombre: 'Epoxi transparente de 5 minutos', cant: '1', buscar: 'Jeringa doble. Cabeza, punta de la coleta y clip.', min: 4, max: 7, esencial: true, links: [AMZ('adhesivo epoxi 5 minutos transparente jeringa')] },
    { id: 'clip', cat: 'acabado', nombre: 'Pinza de pelo tipo cocodrilo, 1 pala, 32–35 mm', cant: '1 pack', buscar: 'Metálica, pala superior lisa y plana (pensada para pegar lazos). Mejor que la pinza de electrónica.', min: 2, max: 5, esencial: true, links: [AMZ('pinzas cocodrilo pelo metal 32mm manualidades')] },
    { id: 'fieltro', cat: 'acabado', nombre: 'Fieltro fino adhesivo', cant: '1 trozo', buscar: 'Opcional: protege la bata y corrige si la figura se inclina.', min: 1, max: 2, esencial: false, links: [] },
    { id: 'caja', cat: 'acabado', nombre: 'Cajita de regalo + papel de seda', cant: '1', buscar: 'Opcional: presentación.', min: 2, max: 5, esencial: false, links: [] },
    { id: 'decal', cat: 'acabado', nombre: 'Papel calcomanía al agua (inkjet)', cant: '1 hoja', buscar: 'Opcional: alternativa al rotulador para el nombre.', min: 3, max: 6, esencial: false, links: [AMZ('papel calcomania al agua inkjet transparente')] }
  ];

  /* ---------------------------------------------------------------- COLORES */
  D.colores = [
    { id: 'piel', nombre: 'Piel (melocotón)', hex: '#f3bc9e', fimo: 'Carne (43)', receta: 'Puro. Si está agotado: 5 partes de Blanco + 1 de Tangerine + una pizca de Caramelo.', necesario: 2.1, preparar: '1 segmento', usos: 'Cara, orejas, cuello, mano' },
    { id: 'pelo', nombre: 'Pelo (amarillo dorado)', hex: '#f6c978', fimo: 'Girasol (16)', receta: 'Puro. Si queda intenso: una pizca de Blanco. Para dorarlo: 1 parte de Caramelo por cada 8 de Girasol.', necesario: 1.7, preparar: '¾ de segmento', usos: 'Pelo y coleta' },
    { id: 'naranja', nombre: 'Camiseta y lazo', hex: '#e88343', fimo: 'Tangerine (42)', receta: 'Puro. Nudo del lazo: Tangerine + un grano de Caramelo.', necesario: 0.03, preparar: '1 bolita de Ø 6 mm', usos: 'Camiseta, lazo' },
    { id: 'verde', nombre: 'Pantalón y cruz', hex: '#5aab70', fimo: 'Verde tropical (53)', receta: 'Puro. Si es demasiado vivo: 1/8 de Blanco.', necesario: 1.1, preparar: '½ segmento', usos: 'Piernas, cruz' },
    { id: 'blanco', nombre: 'Bata, solapas y zapatos', hex: '#ffffff', fimo: 'Blanco (0)', receta: 'Puro. Se trabaja siempre el primero, con manos limpias.', necesario: 5.0, preparar: '1½ segmentos', usos: 'Bata, solapas, zapatos' },
    { id: 'blister', nombre: 'Blíster (crema claro)', hex: '#ece6d6', fimo: 'Blanco (0) + pizca de Gris delfín (80)', receta: 'Blanco con un grano de gris (y otro de Caramelo si lo tienes). En el dibujo es crema muy claro, no gris.', necesario: 0.03, preparar: '1 bolita de Ø 4 mm', usos: 'Blíster' }
  ];

  /* ---------------------------------------------------------------- GROSORES */
  D.monedas = [
    { m: '1, 2 y 5 cént.', g: 1.67 }, { m: '10 cént.', g: 1.93 }, { m: '20 cént.', g: 2.14 },
    { m: '50 cént.', g: 2.38 }, { m: '1 €', g: 2.33 }, { m: '2 €', g: 2.20 }
  ];
  D.grosores = [
    { mm: '6,6', para: 'Cuerpo (bata + piernas + zapatos)', guia: '3 monedas de 2 € por pila', alt: '50 cént. + 1 € + 10 cént. = 6,64' },
    { mm: '8,9', para: 'Cabeza (pelo + cara)', guia: '3 monedas de 2 € + 1 de 1 € por pila', alt: '4 monedas de 2 € = 8,80' },
    { mm: '≈ 3', para: 'Coleta', guia: 'A mano: algo más gruesa que una moneda de 1 €', alt: '2 monedas de 1 cént. = 3,34 como tope' },
    { mm: '1,2', para: 'Mano', guia: '12 folios por pila', alt: 'bola de Ø 3,2 mm aplastada' },
    { mm: '0,8', para: 'Blíster, alas del lazo', guia: '8 folios por pila', alt: '' },
    { mm: '0,6', para: 'Camiseta, cuello, solapas, cruz', guia: '6 folios por pila', alt: '' }
  ];

  /* ---------------------------------------------------------------- PIEZAS */
  D.piezas = [
    { n: 1, nombre: 'Bata (placa)', color: 'blanco', medida: '24,3 × 26,6 mm', grosor: '6,5 mm', area: 541.8, esp: 6.5, como: 'Lámina de 6,6 mm cortada con la plantilla. Se estrecha a 18,5 mm por debajo de las manos.' },
    { n: 2, nombre: 'Pantalón', color: 'verde', medida: '18,5 × 10,3 mm', grosor: '6,5 mm', area: 132.3, esp: 6.5, como: 'Una sola pieza unida a tope bajo la bata; ranura central. Abajo, los dos arcos de los zapatos.' },
    { n: 3, nombre: 'Zapatos (2)', color: 'blanco', medida: '8,7 × 3,4 mm c/u', grosor: '6,5 mm', area: 46.8, esp: 6.5, como: 'Rellenan los arcos del pantalón. Base recta.' },
    { n: 4, nombre: 'Cabeza: piel', color: 'piel', medida: 'mitad inferior de la cabeza', grosor: '9 mm', area: 176.1, esp: 9, como: 'Cara + orejas. Unida a tope con el pelo por la línea del flequillo.' },
    { n: 5, nombre: 'Cabeza: pelo', color: 'pelo', medida: 'cabeza completa 20,3 × 18,4 mm', grosor: '9 mm', area: 131.4, esp: 9, como: 'Lámina amarilla cortada por la línea del flequillo y luego con el contorno de la cabeza.' },
    { n: 6, nombre: 'Coleta', color: 'pelo', medida: '5,2 × 15 mm', grosor: '≈ 3 mm', area: 42.4, esp: 3, como: 'Gota en forma de llama; cae por delante del hombro izquierdo de Ruth (a tu derecha).', bola: 6.2 },
    { n: 7, nombre: 'Lazo', color: 'naranja', medida: '4,9 × 3,8 mm', grosor: '0,8 mm', area: 5.2, esp: 0.8, como: 'Dos alas triangulares + nudo de Ø 1,2 mm, inclinado ≈ 28°.' },
    { n: 8, nombre: 'Camiseta', color: 'naranja', medida: 'triángulo 6,4 × 7,6 mm', grosor: '0,6 mm', area: 24.6, esp: 0.6, como: 'Vértice hacia abajo, en el escote.' },
    { n: 9, nombre: 'Cuello', color: 'piel', medida: '5,4 × 1,7 mm', grosor: '0,6 mm', area: 8.5, esp: 0.6, como: 'Tira con el borde inferior curvo, sobre la camiseta.' },
    { n: 10, nombre: 'Solapas (2)', color: 'blanco', medida: '6 × 8,9 mm c/u', grosor: '0,6 mm', area: 34.9, esp: 0.6, como: 'Cuello con muesca a cada lado de la camiseta.' },
    { n: 11, nombre: 'Cruz', color: 'verde', medida: '4 × 4 mm, brazos 1,4', grosor: '0,6 mm', area: 9.2, esp: 0.6, como: 'Sin contorno negro (como en el dibujo).' },
    { n: 12, nombre: 'Mano', color: 'piel', medida: '4,2 × 4,3 mm', grosor: '1,2 mm', area: 14.7, esp: 1.2, como: 'Bola de Ø 3,2 mm aplastada, sobre el blíster; 3 rayas de dedos.', bola: 3.2 },
    { n: 13, nombre: 'Blíster', color: 'blister', medida: '4,8 × 5,8 mm', grosor: '0,8 mm', area: 27.4, esp: 0.8, como: 'Esquinas redondeadas, 6 alveolos (2 × 3), girado ≈ 45°.' }
  ];

  D.cotas = [
    ['Alto total', '55 mm (cabeza 18,4 · bata 26,6 · pantalón y zapatos ≈ 10)'],
    ['Ancho máximo', '24,3 mm (a la altura de los codos); 18,5 mm en el bajo'],
    ['Grosor', 'cuerpo 6,5 mm · cabeza 9 mm · coleta ≈ 3 mm encima de la bata'],
    ['Cara', '17,1 mm de ancho; barbilla a 18,5 mm de la coronilla'],
    ['Ojos', '1,6 × 2,3 mm; centros separados 4,9 mm, a 7,1 mm por encima de la barbilla'],
    ['Sonrisa', '9,2 mm de ancho, 2,5 mm de flecha; comisuras 2,6 mm por debajo de los ojos'],
    ['Línea central', 'desde el vértice de la V (27,4 mm) hasta el suelo, a 12,1 mm del borde izquierdo'],
    ['Botones', '3 × Ø 1 mm, 0,9 mm a la izquierda de la línea, a 2,3 / 8,3 / 14,2 mm bajo la V'],
    ['Bolsillos', '5 × 1,6 mm (izq.) y 4,7 × 1,6 mm (dcha.), a ≈ 9,5 mm bajo la V'],
    ['Cruz', 'centro a 5,4 mm a la izquierda de la línea central y 0,7 mm por encima de la V'],
    ['Nombre «Ruth»', '5,35 × 2 mm; empieza 1,7 mm a la derecha de la línea; base 1,3 mm bajo el primer botón'],
    ['Pasador', 'alambre 1 × 10 mm, a 3,5 mm de la espalda: 5 mm en el cuerpo y 5 mm en la cabeza'],
    ['Clip', 'boca hacia abajo, punta a 18 mm de los pies; borde del bolsillo a ≈ 32 mm de los pies']
  ];

  /* ---------------------------------------------------------------- FASES */
  D.fases = [
    {
      id: 'f0', num: 0, titulo: 'Compras y taller', etiqueta: 'Antes de empezar', tiempo: '30 min + pedido', min: 30, dia: 0,
      intro: 'Reúne el material y deja preparado el sitio. Un buen resultado depende más de la limpieza y de la luz que de la habilidad.',
      pasos: [
        { id: 'f0-1', t: 'Revisa la lista de materiales', d: 'Marca en <b>Materiales</b> lo que ya tienes. Pide online lo que falte: suele tardar 2–5 días. La arcilla, mejor en tienda física si puedes (eliges bloques blandos, sin grietas).', mats: [] },
        { id: 'f0-2', t: 'Imprime la plantilla 1:1 y compruébala', d: 'Descárgala en <b>Medidas → Plantilla</b> (es el <b>Anexo A</b> de la guía en PDF) e imprímela al <b>100 %</b> («tamaño real», nunca «ajustar a página»). Mide la regla de control: <b>50 mm exactos</b>. Si mide otra cosa, corrige la escala: 50 ÷ medida × 100 (p. ej. 48 mm → imprime al 104 %).', med: ['regla 50 mm'], mats: ['regla'] },
        { id: 'f0-3', t: 'Prepara las guías de grosor', d: 'Haz <b>dos pilas iguales</b> para cada grosor y sujétalas con cinta para que no resbalen: 3 × 2 € (6,6 mm, cuerpo) y 3 × 2 € + 1 € (8,9 mm, cabeza). Grapa por una esquina tacos de 6, 8 y 12 folios (0,6 / 0,8 / 1,2 mm).', med: ['6,6 mm', '8,9 mm', '0,6 / 0,8 / 1,2 mm'], mats: ['monedas', 'folios'] },
        { id: 'f0-4', t: 'Monta la mesa', d: 'Baldosa lisa limpia (o cristal) con papel de horno; luz fuerte frontal y otra lateral para ver relieves; toallitas sin perfume; plantilla y dibujo original a la vista. Uñas cortas.', mats: ['baldosa', 'toallitas'] },
        { id: 'f0-5', t: 'Elige fecha de inicio', d: 'En <b>Progreso</b> pon la fecha del Día 1 y la web calculará el calendario. Reserva un día de colchón por si repites una pieza.', mats: [] }
      ],
      control: ['Material imprescindible conseguido', 'Plantilla impresa y regla de 50 mm verificada', 'Guías de grosor preparadas'],
      falla: [['La regla impresa no mide 50 mm', 'Desactiva «ajustar a página» y ajusta la escala con la fórmula del paso 2.']]
    },
    {
      id: 'f1', num: 1, titulo: 'Pruebas y calibración', etiqueta: 'Día 1', tiempo: '1,5–2 h', min: 105, dia: 1,
      intro: 'Gasta los errores en piezas que no importan. Lo que aprendas aquí es lo que hará que la pieza final salga a la primera.',
      pasos: [
        { id: 'f1-1', t: 'Calibra el horno', d: 'Termómetro en el centro de la bandeja, a la altura de las piezas. Programa 110 °C, espera 15 min y lee. Ajusta el dial hasta que se estabilice en <b>110 ± 5 °C</b> y <b>anota la posición del dial</b>: el dial suele mentir.', med: ['110 ± 5 °C'], timer: { min: 15, label: 'Precalentado del horno' }, mats: ['termometro'] },
        { id: 'f1-2', t: 'Fichas de color', d: 'Mientras se calienta: de cada color (y de la mezcla de piel si la usas) haz una ficha de 5 × 5 × 1 mm. Hornéalas 15 min a 110 °C y compáralas con el dibujo impreso <b>a luz natural</b>. Ajusta la receta si hace falta.', med: ['5 × 5 × 1 mm'], timer: { min: 15, label: 'Horno: fichas de color' }, mats: ['fimo-blanco', 'fimo-carne', 'fimo-girasol', 'fimo-tangerine', 'fimo-verde'] },
        { id: 'f1-3', t: 'Cara de prueba', d: 'Lámina de Carne de 4 mm (1 € + 1 cént.) recortada con el contorno de la cara de la plantilla (17 × 15 mm), espalda plana. Hornéala 30 min. Sobre ella practicarás ojos y sonrisa.', med: ['17 × 15 × 4 mm'], timer: { min: 30, label: 'Horno: cara de prueba' }, mats: ['fimo-carne'] },
        { id: 'f1-4', t: 'Entrena el trazo en papel', d: 'Sobre la <b>plantilla de cara ampliada</b>: 10 pares de ojos (óvalos de 1,6 × 2,3 mm con centros a 4,9 mm) y 10 sonrisas de 9,2 mm. Prueba también el <b>sello</b>: punzón de bola de 1,5 mm mojado en negro, dos toques seguidos en vertical = ojo perfecto.', med: ['ojos 1,6 × 2,3', 'centros a 4,9 mm', 'sonrisa 9,2 mm'], mats: ['acrilico-negro', 'pinceles', 'set-modelado'] },
        { id: 'f1-5', t: 'Prueba sobre la cara horneada', d: 'Pinta ojos y sonrisa en la cara de prueba. Si la sonrisa a pincel no te sale limpia, ensaya en una ficha cruda la <b>sonrisa grabada</b>: presiona solo la mitad inferior del borde de un tubo de Ø ≈ 11 mm (pajita gruesa) y rellénala luego de negro. Elige el método con el que te quedas.', mats: ['pajita', 'pinceles'] },
        { id: 'f1-6', t: 'Prueba rotulador + barniz', d: 'Lija con 800 una ficha horneada, limpia con alcohol y escribe «Ruth» con el rotulador. Deja secar 1 h y pasa barniz encima: si se corre, en la fase 8 sellarás el nombre «a toques» o con barniz en spray.', med: ['letras de 2 mm'], timer: { min: 60, label: 'Secado de la tinta de prueba' }, mats: ['rotulador', 'barniz', 'lija'] }
      ],
      control: ['Horno estable a 110 ± 5 °C y posición del dial anotada', 'Colores comparados con el dibujo a luz natural', 'Una cara de prueba con ojos simétricos y sonrisa limpia', 'Rotulador probado bajo el barniz'],
      falla: [['La cara de prueba no convence', 'Repite: es la pieza que decide el resultado. Esa mano será la de la figura final.'], ['La ficha blanca amarillea', 'El horno se pasa: baja el dial y usa tienda de aluminio.']]
    },
    {
      id: 'f2', num: 2, titulo: 'Cuerpo', etiqueta: 'Pieza A · Día 2', tiempo: '60–90 min', min: 75, dia: 2,
      intro: 'El cuerpo es un <b>mosaico</b>: bata blanca, pantalón verde y zapatos blancos unidos a tope en una sola lámina de 6,6 mm, cortada con la plantilla. Encima van los detalles finos. Trabaja primero todo el blanco.',
      pasos: [
        { id: 'f2-1', t: 'Acondiciona y lamina el blanco', d: 'Manos y baldosa limpias. Amasa 1½ segmentos de Blanco 2–3 min hasta que doble sin agrietarse. Lamina entre las guías de <b>6,6 mm</b> un rectángulo de ≈ 28 × 30 mm. Guarda una tira de ≈ 20 × 6 mm para los zapatos.', med: ['6,6 mm', '≈ 28 × 30 mm'], mats: ['fimo-blanco', 'rodillo', 'monedas'] },
        { id: 'f2-2', t: 'Corta el bajo de la bata', d: 'Apoya la plantilla y corta <b>solo el borde inferior</b> (la curva del bajo) con la cuchilla en vertical, sin arrastrar. El resto del contorno se corta al final, con todo unido.', mats: ['cuchilla'], capas: [] },
        { id: 'f2-3', t: 'Pantalón con los arcos de los zapatos', d: 'Limpia manos. Lamina Verde a 6,6 mm (tira de ≈ 22 × 12 mm). Corta su borde superior con la curva del bajo y el inferior con los <b>dos arcos</b> de los zapatos (plantilla). Únelo a tope bajo la bata, presionando de lado.', med: ['18,5 mm de ancho'], mats: ['fimo-verde', 'cuchilla'] },
        { id: 'f2-4', t: 'Zapatos y refuerzo', d: 'Aprieta la tira blanca contra los arcos para rellenarlos. <b>Refuerzo</b>: clava dos alambres de 0,8 × 8 mm a caballo de la unión bata-pantalón (4 mm a cada lado, a 3,3 mm de la espalda). Pasa el rodillo una vez, suave, sobre las guías para soldar las juntas.', med: ['2 alambres 0,8 × 8 mm'], mats: ['alambre'], capas: [] },
        { id: 'f2-5', t: 'Corta la silueta completa', d: 'Plantilla encima y corta el contorno entero: hombros redondeados, codos (24,3 mm de ancho), entrada bajo las manos y bajo de 18,5 mm. Retira el sobrante sin levantar la pieza. Redondea apenas las aristas delanteras con el dedo (≈ 0,5 mm).', med: ['24,3 × 36,6 mm'], mats: ['cuchilla'], capas: ['bata', 'piernas', 'zapatos'] },
        { id: 'f2-6', t: 'Solapas, camiseta y cuello', d: 'Láminas de 0,6 mm (6 folios). <b>Camiseta</b> naranja: triángulo 6,4 × 7,6 mm con el vértice hacia abajo en el escote. <b>Cuello</b> de Carne: tira de 5,4 × 1,7 mm con el borde de abajo curvo, sobre la camiseta. <b>Solapas</b> blancas con su muesca, una a cada lado, cerrando la V. Limpia las manos entre colores.', med: ['0,6 mm', 'V a 27,4 mm de la coronilla'], mats: ['fimo-tangerine', 'fimo-carne', 'fimo-blanco'], capas: ['camiseta', 'cuello', 'solapas'] },
        { id: 'f2-7', t: 'Ranuras de la bata', d: 'Con la punta de la cuchilla, ranuras de <b>0,4 mm</b> de fondo: <b>línea central</b> desde la V hasta el suelo (sigue entre las piernas), <b>mangas</b> (curva interior de cada brazo), <b>bolsillos</b> (5 × 1,6 y 4,7 × 1,6 mm). <b>Botones</b>: 3 hoyuelos con punzón de bola de 1 mm, 0,9 mm a la izquierda de la línea.', med: ['0,4 mm de fondo', 'botones a 2,3 / 8,3 / 14,2 mm bajo la V'], mats: ['cuchilla', 'set-modelado'], capas: ['ranurasCuerpo'] },
        { id: 'f2-8', t: 'Cruz verde', d: 'Lámina verde de 0,6 mm; corta un «+» de 4 × 4 mm con brazos de 1,4 mm. Centro a 5,4 mm a la izquierda de la línea central, a la altura del vértice de la V. Presiona y alisa los bordes con la aguja.', med: ['4 × 4 mm', 'brazos 1,4 mm'], mats: ['fimo-verde'], capas: ['cruz'] },
        { id: 'f2-9', t: 'Blíster y mano', d: '<b>Blíster</b>: lámina crema de 0,8 mm, 4,8 × 5,8 mm con esquinas redondeadas; marca 6 alveolos (2 × 3) con punzón de bola de 1 mm. Pégalo girado ≈ 45° sobre el bolsillo izquierdo. <b>Mano</b>: bola de Carne de Ø 3,2 mm aplastada a 1,2 mm encima de la esquina alta del blíster; marca 3 dedos con la aguja.', med: ['4,8 × 5,8 × 0,8 mm', 'mano Ø 3,2 mm'], mats: ['fimo-blanco', 'fimo-carne', 'set-modelado'], capas: ['blister', 'mano'] },
        { id: 'f2-10', t: 'Pasador del cuello', d: 'Alambre de 1 × 10 mm, rayado con la cuchilla para que agarre. Clávalo en el centro del borde del cuello: <b>5 mm dentro y 5 mm fuera</b>, a <b>3,5 mm de la espalda</b>, bien recto.', med: ['1 × 10 mm', '3,5 mm de la espalda'], mats: ['alambre'] },
        { id: 'f2-11', t: 'Repaso antes de hornear', d: 'Pasa un pincel suave con una gota de alcohol para borrar huellas. Compara con la plantilla y quita pelusas con la punta de la aguja. Lo que no alises ahora habrá que lijarlo después.', mats: ['alcohol', 'pinceles'] }
      ],
      control: ['La silueta coincide con la plantilla (± 0,5 mm)', 'Grosor 6,5 mm y espalda plana contra la baldosa', 'Pasador recto, centrado y con 5 mm fuera', 'Ranuras limpias y sin rebabas'],
      falla: [['Las juntas de color se abren', 'Presiona de lado y pasa el rodillo sobre las guías; con alambre de refuerzo la unión queda firme.'], ['El blanco se ensucia', 'Toallita en manos y herramientas; quita motas con la punta de la cuchilla antes de hornear.']]
    },
    {
      id: 'f3', num: 3, titulo: 'Cocción del cuerpo', etiqueta: 'Día 2', tiempo: '≈ 1 h 15 (casi todo espera)', min: 15, dia: 2,
      intro: 'El cuerpo se hornea primero porque después servirá de molde para la cabeza.',
      pasos: [
        { id: 'f3-1', t: 'Precalienta', d: 'Horno a 110 °C (dial en la posición que anotaste), sin ventilador si puedes. Espera a que el termómetro lo confirme.', timer: { min: 15, label: 'Precalentado' }, mats: ['termometro'] },
        { id: 'f3-2', t: 'Coloca sin mover la pieza', d: 'Desliza la baldosa entera al horno: el cuerpo, espalda abajo, no se toca. Cúbrelo con una <b>tienda de aluminio</b> que no roce la pieza (evita que el blanco se tueste).', mats: ['baldosa'] },
        { id: 'f3-3', t: 'Hornea 30–35 min', d: 'No abras antes de los 25 min. Vigila el termómetro de vez en cuando.', timer: { min: 30, label: 'Horno: cuerpo' } },
        { id: 'f3-4', t: 'Enfría', d: 'Apaga y deja la puerta entreabierta 30 min. En caliente la arcilla está blanda: no la muevas.', timer: { min: 30, label: 'Enfriado' } },
        { id: 'f3-5', t: 'Prueba de dureza', d: 'Ya fría, presiona con la uña en el canto de la espalda: si marca, 10 min más <b>a la misma temperatura</b> (nunca más calor).', timer: { min: 10, label: 'Horneado extra' } }
      ],
      control: ['Blanco sin amarillear ni tostarse', 'Sin grietas en las juntas', 'La uña no marca'],
      falla: [['Grietas', 'Arcilla vieja o enfriado brusco: siguiente vez, amasa más y enfría con la puerta entreabierta.'], ['Blanco amarillento', 'Horno caliente o sin tienda de aluminio: revisa el termómetro.']]
    },
    {
      id: 'f4', num: 4, titulo: 'Cabeza (sobre el cuerpo cocido)', etiqueta: 'Pieza B · Día 2', tiempo: '45–60 min', min: 55, dia: 2,
      intro: 'Novedad de esta versión: la cabeza se modela <b>encajada en el pasador del cuerpo ya cocido</b>, separada por papel de horno. Así el agujero, las espaldas coplanares y la coleta apoyada sobre el hombro salen exactos, sin taladrar ni ajustar. La cabeza también es un mosaico: pelo y piel unidos por la línea del flequillo.',
      pasos: [
        { id: 'f4-1', t: 'Prepara el «molde»', d: 'Cuerpo cocido sobre la baldosa, espalda abajo. Dobla en L una tira de papel de horno de 15 × 35 mm: una parte de pie contra el borde del cuello (con un agujerito para el pasador) y la otra tumbada sobre el hombro izquierdo de Ruth (<b>a tu derecha</b>), donde caerá la coleta.', mats: ['baldosa'] },
        { id: 'f4-2', t: 'Lámina bicolor pelo + piel', d: 'Lamina Girasol y Carne a <b>8,9 mm</b> (3 × 2 € + 1 €). Corta el borde inferior del amarillo y el superior de la piel con la <b>línea del flequillo</b> de la plantilla (sube en diagonal de izquierda a derecha y cae en curva por la derecha). Únelos a tope y presiona de lado.', med: ['8,9 mm'], mats: ['fimo-girasol', 'fimo-carne', 'monedas'] },
        { id: 'f4-3', t: 'Corta el contorno de la cabeza', d: 'Plantilla de cabeza encima, con la línea del flequillo alineada a la junta. Corta: coronilla, orejas y mandíbula. La cabeza mide <b>20,3 × 18,4 mm</b>.', med: ['20,3 × 18,4 mm'], mats: ['cuchilla'], capas: ['cabeza'] },
        { id: 'f4-4', t: 'Encájala en el pasador', d: 'Desliza la cabeza por el plano de la baldosa hasta clavarla en el pasador y apoyar la barbilla en el papel del cuello. Las dos espaldas quedan sobre la baldosa: coplanares por construcción.', mats: [] },
        { id: 'f4-5', t: 'Ranuras de la cara', d: 'Con la aguja: repasa la <b>línea del flequillo</b> (la junta) para que quede limpia, el <b>borde de las orejas</b> y el pequeño <b>mechón</b> curvo sobre el ojo derecho del dibujo. Si elegiste la sonrisa grabada, hazla ahora con el tubo (comisuras con la aguja).', mats: ['set-modelado', 'pajita'], capas: ['ranurasCabeza'] },
        { id: 'f4-6', t: 'Coleta', d: 'Bola de Girasol de <b>Ø 6,2 mm</b> → gota en forma de llama de 15 × 5,2 mm y ≈ 3 mm de grosor. Pega la parte alta bajo la oreja derecha del dibujo (izquierda de Ruth) y deja que caiga <b>sobre el papel del hombro</b>; la punta se curva hacia el centro, a 28 mm de la coronilla.', med: ['bola Ø 6,2 mm', '15 × 5,2 × 3 mm'], mats: ['fimo-girasol'], capas: ['coleta'] },
        { id: 'f4-7', t: 'Lazo', d: 'Dos alas triangulares de Tangerine de 0,8 mm y un nudo de Ø 1,2 mm (Tangerine + grano de Caramelo). Arriba a la izquierda del dibujo, inclinado ≈ 28°, a 2,5 mm de la coronilla.', med: ['4,9 × 3,8 mm', 'nudo Ø 1,2 mm'], mats: ['fimo-tangerine'], capas: ['lazo'] },
        { id: 'f4-8', t: 'Alisa', d: 'Pincel con una gota de alcohol sobre la cara (sin borrar la junta). La cara queda lisa: los ojos se pintan después de hornear.', mats: ['alcohol', 'pinceles'] }
      ],
      control: ['Cabeza de 20,3 × 18,4 mm con la junta del flequillo limpia', 'Espaldas de cabeza y cuerpo sobre la baldosa', 'Coleta apoyada sobre el papel del hombro, sin hueco', 'Se parece al dibujo: pelo arriba, orejas y mandíbula de piel'],
      falla: [['La junta pelo-piel se abre', 'Presiona de lado antes de cortar el contorno y pasa el rodillo sobre las guías una vez.'], ['La coleta se hunde', 'Rellena debajo con un poco de papel de horno arrugado hasta la altura justa.']]
    },
    {
      id: 'f5', num: 5, titulo: 'Cocción de la cabeza', etiqueta: 'Día 2', tiempo: '≈ 1 h 30 (casi todo espera)', min: 15, dia: 2,
      intro: 'Se hornea todo junto, tal cual: el cuerpo vuelve a entrar (FIMO admite varias cocciones) y sostiene la coleta.',
      pasos: [
        { id: 'f5-1', t: 'Precalienta', d: '110 °C con el termómetro dentro.', timer: { min: 15, label: 'Precalentado' }, mats: ['termometro'] },
        { id: 'f5-2', t: 'Hornea 40 min', d: 'Desliza la baldosa sin tocar las piezas, con la tienda de aluminio. La cabeza es más gruesa (9 mm): por eso 40 min.', timer: { min: 40, label: 'Horno: cabeza' } },
        { id: 'f5-3', t: 'Enfría', d: 'Puerta entreabierta 30 min.', timer: { min: 30, label: 'Enfriado' } },
        { id: 'f5-4', t: 'Separa y comprueba', d: 'Sujeta el cuerpo y desliza la cabeza hacia arriba por el pasador. Retira el papel. Prueba de dureza con la uña (si marca: 10 min más a 110 °C).', mats: [] }
      ],
      control: ['La cabeza sale y entra en el pasador sin juego', 'Espaldas coplanares al volver a encajarla', 'La coleta toca el hombro en toda su punta'],
      falla: [['La cabeza no sale del pasador', 'Gírala un poco mientras tiras; si hace falta, sujeta el alambre con unos alicates finos.'], ['El papel quedó pegado', 'Humedécelo y retíralo frotando con el dedo; restos finos se lijan con 800.']]
    },
    {
      id: 'f6', num: 6, titulo: 'Lijado y limpieza', etiqueta: 'Día 3', tiempo: '30–40 min', min: 35, dia: 3,
      intro: 'Superficie lista para pintar: mate, lisa y sin grasa.',
      pasos: [
        { id: 'f6-1', t: 'Espaldas', d: 'Pega lija del 400 a la baldosa y frota cada espalda en ochos hasta que quede mate y pareja (será la superficie de pegado del clip). No te pases: el grosor importa.', mats: ['lija'] },
        { id: 'f6-2', t: 'Bordes y huellas', d: 'Con 800 y después 1500, bajo un hilo de agua, suaviza cantos, rebabas y huellas. No lijes los relieves finos ni la cara.', mats: ['lija'] },
        { id: 'f6-3', t: 'Limpia y desengrasa', d: 'Aclara, seca con paño sin pelusa y pasa un bastoncillo con alcohol. Desde ahora, toca las piezas por los cantos o con guantes de nitrilo.', mats: ['alcohol', 'guantes'] },
        { id: 'f6-4', t: 'Prueba de encaje en seco', d: 'Encaja la cabeza: sin juego, espaldas coplanares sobre la baldosa y la coleta apoyada en el hombro. Ajusta con lija si algo roza.', mats: [] }
      ],
      control: ['Cabeza y cuerpo encajan sin juego', 'Espaldas planas y mates', 'Superficies lisas, sin pelusas ni grasa'],
      falla: [['Pelusas incrustadas', 'Sácalas con la punta de la cuchilla y lija 1500 la zona.']]
    },
    {
      id: 'f7', num: 7, titulo: 'Pintura y nombre', etiqueta: 'Día 3', tiempo: '90–120 min', min: 105, dia: 3,
      intro: 'La fase que da vida a la figura. Trabaja con buena luz, apoyando la mano, y descansa la vista cada 45 min.',
      pasos: [
        { id: 'f7-1', t: 'Rellena las ranuras', d: 'Acrílico negro diluido 1:1 con agua. Con el pincel 00 llena todas las ranuras y juntas (línea central, piernas, mangas, bolsillos, botones, solapas, flequillo, orejas, mechón). A los 20–30 s pasa un bastoncillo apenas húmedo por la superficie: el negro queda <b>solo dentro</b>. Repite si hace falta.', mats: ['acrilico-negro', 'pinceles'], capas: ['tinta'] },
        { id: 'f7-2', t: 'Canto negro (recomendado)', d: 'Pinta de negro el canto exterior (el borde de 6,5 y 9 mm) y la mitad del redondeo: desde delante se verá el contorno grueso del dibujo, efecto «pegatina». La cruz no lleva contorno. Si te tiembla el pulso, protege el frente con cinta de carrocero.', opcional: true, mats: ['acrilico-negro', 'pinceles'], capas: ['canto'] },
        { id: 'f7-3', t: 'Marca los ojos', d: 'Con la plantilla de cara, marca con un alfiler los dos centros: <b>separados 4,9 mm</b> y a <b>7,1 mm por encima de la barbilla</b>, simétricos respecto al centro de la cara.', med: ['centros a 4,9 mm', '7,1 mm sobre la barbilla'], mats: ['set-modelado'] },
        { id: 'f7-4', t: 'Ojos', d: 'Punzón de bola de 1,5 mm mojado en negro poco diluido: un toque en el punto y otro 0,7 mm más arriba → óvalo de <b>1,6 × 2,3 mm</b>. O pincel 000. Dos capas finas.', med: ['1,6 × 2,3 mm'], timer: { min: 10, label: 'Secado entre capas (ojos)' }, mats: ['set-modelado', 'pinceles'], capas: ['ojos'] },
        { id: 'f7-5', t: 'Sonrisa', d: 'Pincel 000, un único trazo de izquierda a derecha de <b>9,2 mm</b>, con 2,5 mm de flecha; las comisuras 2,6 mm por debajo de los ojos y una rayita de 1,2 mm en cada extremo. Apoya el meñique en la mesa. (Si la grabaste en crudo, ya está rellena con el paso 1.)', med: ['9,2 mm', 'flecha 2,5 mm'], mats: ['pinceles'], capas: ['sonrisa'] },
        { id: 'f7-6', t: 'Nombre «Ruth»', d: 'Practica 10 veces en la zona de práctica de la plantilla. Luego, con el rotulador, letras de <b>2 mm</b> de alto y 5,35 mm de ancho en el pecho a la derecha del dibujo, empezando 1,7 mm a la derecha de la línea central. Alternativa: calcomanía al agua impresa a ese tamaño.', med: ['5,35 × 2 mm'], timer: { min: 60, label: 'Secado del nombre' }, mats: ['rotulador'], capas: ['nombre'] },
        { id: 'f7-7', t: 'Correcciones y secado', d: 'Pintura fresca: retírala con un palillo húmedo. Seca: tápala con acrílico del color de base o lija 1500 muy suave y repite. Deja secar todo 1 h antes de barnizar.', timer: { min: 60, label: 'Secado antes del barniz' }, mats: ['acrilico-blanco'] }
      ],
      control: ['Ojos simétricos (4,9 mm entre centros)', 'Sonrisa centrada y de trazo limpio', '«Ruth» legible a 30 cm', 'Contornos sin manchas fuera de las ranuras'],
      falla: [['Pintura que corre o transparenta', 'Superficie grasa o pintura muy aguada: limpia con alcohol, menos agua y capas finas.'], ['Cara mal', 'La cabeza es una pieza aparte: puedes repetirla sobre el cuerpo (fases 4–5) en ≈ 2 h.']]
    },
    {
      id: 'f8', num: 8, titulo: 'Barniz', etiqueta: 'Día 4', tiempo: '1 h + 24 h de secado', min: 45, dia: 4,
      intro: 'Protege del roce y del sudor, resalta el color y permite limpiar la figura con un paño húmedo.',
      pasos: [
        { id: 'f8-1', t: 'Enmascara las zonas de pegado', d: 'Cinta de carrocero en ambas espaldas, en el borde del cuello, en la base de la cabeza y en el trozo de hombro donde apoya la punta de la coleta: el epoxi pega mejor sobre arcilla lijada sin barniz.', mats: ['toallitas'] },
        { id: 'f8-2', t: 'Primera capa', d: 'Remueve el barniz (no lo agites: hace burbujas). Capa fina con el pincel plano, sin repasar. Sobre el nombre, <b>a toques</b>, sin arrastrar. Es lechoso al aplicarlo y transparente al secar.', timer: { min: 20, label: 'Secado al tacto (1.ª capa)' }, mats: ['barniz', 'pincel-plano'] },
        { id: 'f8-3', t: 'Segunda capa', d: 'Cruzando la dirección de las pinceladas. Retira acumulaciones de las ranuras con el pincel casi seco.', timer: { min: 20, label: 'Secado al tacto (2.ª capa)' }, mats: ['barniz', 'pincel-plano'], capas: ['brillo'] },
        { id: 'f8-4', t: 'Curado', d: 'Deja las piezas 24 h bajo un vaso invertido para que no caiga polvo.', timer: { min: 1440, label: 'Curado del barniz (24 h)' } }
      ],
      control: ['Sin burbujas ni rayas', 'Sin acumulaciones en las ranuras', 'Brillo uniforme'],
      falla: [['Burbujas o rayas', 'Capa gruesa o repasada: si ya secó, lija 2000 y vuelve a barnizar fino.'], ['El nombre se corrió', 'Corrige con el rotulador cuando seque y séllalo a toques.']]
    },
    {
      id: 'f9', num: 9, titulo: 'Montaje y enganche', etiqueta: 'Día 5', tiempo: '1 h + 24 h de curado', min: 50, dia: 5,
      intro: 'Tres puntos de pegado: el pasador, la punta de la coleta y el clip, que además cruza la unión del cuello por detrás.',
      pasos: [
        { id: 'f9-1', t: 'Prepara superficies', d: 'Quita la cinta. Lija con 400 la pala del clip y limpia metal y arcilla con alcohol.', mats: ['clip', 'lija', 'alcohol'] },
        { id: 'f9-2', t: 'Pega la cabeza', d: 'Mezcla poca epoxi. Una gota en el pasador, otra en el borde del cuello y una mínima bajo la punta de la coleta. Encaja la cabeza, retira el sobrante con un palillo y deja la figura <b>espalda abajo sobre papel de horno</b> en la baldosa para que las espaldas queden coplanares.', timer: { min: 5, label: 'Sujetar la cabeza (epoxi)' }, mats: ['epoxi'] },
        { id: 'f9-3', t: 'Espera antes del clip', d: 'Deja que la epoxi tire al menos 30 min sin mover la figura.', timer: { min: 30, label: 'Epoxi manipulable' } },
        { id: 'f9-4', t: 'Pega el clip', d: 'Figura boca abajo sobre un paño suave. Marca el eje con lápiz. Epoxi en la pala lisa del clip y pégala centrada, <b>con la boca hacia abajo y su punta a 18 mm de los pies</b>: la pala sube por detrás de la cabeza y refuerza el cuello. Un peso ligero encima 10 min.', med: ['punta a 18 mm de los pies'], timer: { min: 10, label: 'Presión del clip' }, mats: ['epoxi', 'clip'] },
        { id: 'f9-5', t: 'Curado completo', d: '24 h antes de usarla.', timer: { min: 1440, label: 'Curado de la epoxi (24 h)' } },
        { id: 'f9-6', t: 'Prueba en el bolsillo', d: 'Engánchala al borde de un bolsillo: cabeza y hombros asoman, el cuerpo cuelga por delante y queda vertical. Si se inclina, pega un trocito de fieltro en la espalda baja.', mats: ['fieltro'], capas: ['montada'] }
      ],
      control: ['Cabeza firme: tirando suave no se mueve', 'El clip sujeta sin dejar marca', 'La figura cuelga vertical'],
      falla: [['Se inclina en el bolsillo', 'Centro de gravedad lejos del clip: fieltro en la espalda baja o recoloca el clip.'], ['La cabeza se despega', 'Lija la zona brillante, limpia con alcohol y repite con epoxi fresca.']]
    },
    {
      id: 'f10', num: 10, titulo: 'Control final y entrega', etiqueta: 'Día 6', tiempo: '15 min', min: 15, dia: 6,
      intro: 'Repaso con la lista de calidad y presentación.',
      pasos: [
        { id: 'f10-1', t: 'Medidas', d: '55 ± 1 mm de alto y 24 ± 1 mm de ancho. Peso total por debajo de 20 g (≈ 13 g con el clip).', med: ['55 × 24 mm', '< 20 g'], mats: ['regla'] },
        { id: 'f10-2', t: 'Color y cara', d: 'Compárala con tu dibujo a luz natural. Ojos simétricos y sonrisa centrada.', mats: [] },
        { id: 'f10-3', t: 'Superficie y limpieza', d: 'Sin bordes que arañen la yema. Pasa un paño húmedo: no pierde color.', mats: [] },
        { id: 'f10-4', t: 'Presentación', d: 'Cajita con papel de seda o algodón y una tarjeta con tu mensaje.', opcional: true, mats: ['caja'] }
      ],
      control: ['Todo lo anterior marcado', 'Foto final junto al dibujo original'],
      falla: []
    }
  ];

  /* ---------------------------------------------------------------- CALENDARIO */
  D.calendario = [
    { dia: 0, tarea: 'Compras y taller (fase 0). Pedido online: 2–5 días.', tiempo: '30 min' },
    { dia: 1, tarea: 'Pruebas y calibración (fase 1).', tiempo: '1,5–2 h' },
    { dia: 2, tarea: 'Cuerpo, cocción, cabeza sobre el cuerpo y cocción (fases 2–5).', tiempo: '3–3,5 h activas + horno' },
    { dia: 3, tarea: 'Lijado y pintura (fases 6–7).', tiempo: '2–2,5 h' },
    { dia: 4, tarea: 'Barniz (fase 8).', tiempo: '1 h + 24 h' },
    { dia: 5, tarea: 'Montaje y clip (fase 9).', tiempo: '1 h + 24 h' },
    { dia: 6, tarea: 'Control final y entrega (fase 10).', tiempo: '15 min' }
  ];

  /* ---------------------------------------------------------------- PROBLEMAS */
  D.problemas = [
    ['Huellas visibles tras cocer', 'Manos grasas o falta de alisado', 'Pincel con alcohol antes de cocer; lija 800–1500 después.'],
    ['Grietas o piezas quebradizas', 'Arcilla vieja, poco amasada o enfriado brusco', 'Amasa más, usa bloques frescos y enfría con la puerta entreabierta.'],
    ['Blanco amarillo o tostado', 'Horno demasiado caliente o sin protección', 'Termómetro, tienda de aluminio y baldosa.'],
    ['Juntas de color abiertas', 'Poca presión lateral', 'Presiona de lado y pasa el rodillo sobre las guías antes de cortar.'],
    ['La coleta se hunde al hornear', 'Falta apoyo', 'Que descanse sobre el papel del hombro; si no, calza con papel arrugado.'],
    ['La cabeza no sale del pasador', 'Arcilla agarrada al alambre', 'Gira suave mientras tiras; alicates finos en el alambre.'],
    ['Pintura que corre o transparenta', 'Superficie grasa o mucha agua', 'Alcohol, menos agua, capas finas.'],
    ['Ojos asimétricos', 'Sin marcas previas', 'Marca centros con alfiler usando la plantilla; usa el sello del punzón.'],
    ['El nombre se corre con el barniz', 'Tinta reactivada por el barniz al agua', 'Primera capa a toques o barniz en spray; pruébalo antes (fase 1).'],
    ['Barniz con burbujas o rayas', 'Barniz agitado, capa gruesa o repasada', 'Remueve sin agitar, capas finas; si seca mal, lija 2000 y repite.'],
    ['Cabeza que se desprende', 'Solo pegamento, sin pasador o sobre barniz', 'Pasador + epoxi sobre arcilla lijada; el clip cruza la unión.'],
    ['La figura se inclina en el bolsillo', 'Centro de gravedad lejos del clip', 'Fieltro en la espalda baja o recoloca el clip.']
  ];

  /* ---------------------------------------------------------------- SEGURIDAD */
  D.seguridad = [
    'La arcilla polimérica no es comestible. Lávate las manos al terminar y no uses utensilios ni bandejas de cocina.',
    'Hornea solo a la temperatura del envase (110 °C para FIMO soft) y ventila. Nunca en microondas. Si humea, apaga y ventila.',
    'Lazo, blíster y botones son piezas pequeñas: no es un juguete ni apto para menores de 3 años.',
    'Epoxi y barniz: ventilación y evita el contacto con la piel; sigue la etiqueta del fabricante.',
    'Consulta si en tu trabajo se permiten accesorios en la bata.'
  ];

  /* ---------------------------------------------------------------- NOVEDADES v3 */
  D.cambios = [
    { t: 'Ojos más juntos', d: 'Medidos sobre el dibujo, los centros están a 4,9 mm, no a 5,7 mm. Con 5,7 mm la cara pierde el gesto.' },
    { t: 'La coleta ya no choca', d: 'Cae por delante de la bata hasta 28 mm. En la v2 la cabeza (base de 5 mm) quedaba por detrás del cuerpo (6,5 mm): la coleta no podía apoyarse. Ahora la cabeza se modela y hornea sobre el cuerpo cocido.' },
    { t: 'Lado de la coleta corregido', d: 'Va a tu derecha mirando de frente (izquierda de Ruth); la v2 lo decía al revés.' },
    { t: 'Silueta calcada', d: 'La bata no es un rectángulo de 24 mm: se ensancha en los codos y baja a 18,5 mm. Plantilla nueva, sacada del dibujo.' },
    { t: 'Pelo y cara fieles', d: 'En el dibujo el pelo no rodea la barbilla: mandíbula y orejas son piel. Cabeza en mosaico pelo + piel.' },
    { t: 'Pesos coherentes', d: 'Recalculados con el área real, el grosor y la densidad de FIMO soft (1,2–1,4 g/cm³): ≈ 10 g de arcilla. En la v2 la cara pesaba 2,6 g y la placa 4 g, imposible a la vez.' },
    { t: 'Rotulador correcto', d: 'El Pigma Micron 005 traza 0,20 mm, no 0,05 mm. Para imitar el «Ruth» del dibujo, mejor el 01 (0,25 mm).' },
    { t: 'Detalles que faltaban', d: '3 botones, orejas, cuello, mechón, comisuras de la sonrisa y blíster crema con 6 alveolos (no gris con 4).' },
    { t: 'Más resistente', d: 'Pantalón de una pieza con ranura (no dos cilindros), alambres de refuerzo en el bajo y clip que cruza el cuello.' },
    { t: 'Clip mejor', d: 'Pinza de pelo tipo cocodrilo de una pala: superficie plana hecha para pegar y dientes suaves con la tela.' },
    { t: 'Sin pulso firme', d: 'Ojos con sello de punzón y sonrisa grabada con un tubo de Ø 11 mm como alternativas al pincel.' },
    { t: 'Presupuesto cuadrado', d: 'La portada decía 55–95 € y la tabla 30–95 €; ahora sale de la lista. Caramelo y Gris pasan a opcionales con su precio.' }
  ];

  D.fuentes = [
    { t: 'FIMO soft: 110 °C durante 30 min (Staedtler)', u: 'https://www.staedtler.com/uk/en/products/fimo-modelling-clay-accessories/fimo-soft/' },
    { t: 'Ficha de seguridad FIMO soft / effect: densidad 1,2–1,4 g/cm³', u: 'https://s3-ap-southeast-2.amazonaws.com/wc-prod-pim/Asset_Documents/FIMO%20Soft%20and%20FIMO%20Effect%20SDS.pdf' },
    { t: 'Sakura Pigma Micron 005 = 0,20 mm (Royal Talens)', u: 'https://www.royaltalens.com/products/sakura-pigma-micron-005-0-20-mm' }
  ];

  root.GUIA = D;
})(typeof window !== 'undefined' ? window : globalThis);
