# Web de montaje de invernaderos "HIPERVERDE" — diseño

## Intención
Página demo, exagerada y cinematográfica, para una empresa (inventada) de montaje de
invernaderos. Sirve de inspiración/escaparate, al estilo de los vídeos de referencia
(reserva de tren con vagones en corte; constructora con camión que acompaña el scroll).

## Objetivos
- Efecto "wow": el invernadero se monta solo mientras se hace scroll.
- Que se entienda el servicio (montaje de invernaderos) y acabe en "Pide presupuesto".
- Funciona en móvil (versión más ligera).

## No-objetivos
- No es la web de una empresa real: marca, datos y cifras son de ejemplo.
- Sin backend: el formulario solo muestra confirmación.

## Anti-objetivos
- Que parezca plantilla genérica.
- Que se rompa o vaya a tirones en móvil.

## Restricciones
- Higgsfield con 0 créditos: nada de vídeo/imagen generada con IA; todo se dibuja en
  código (3D en el navegador).
- Un solo HTML autocontenido (librerías por CDN permitido por la plataforma de publicación).

## Enfoques
1. **3D en el navegador con Three.js, guiado por scroll** — elegido. Movimiento real,
   sin assets externos, controlable al detalle.
2. Vídeo IA de fondo con scroll-scrub — descartado: sin créditos.
3. Ilustración SVG/CSS 2D — descartado: menos "locura", sin cámara aérea ni corte 3D.

## Diseño (aprobado)
1. Portada: amanecer sobre tierra vacía; con el scroll se clavan pilares, suben arcos,
   se extiende el plástico (ondea), líneas de goteo, crecen plantas, maduran tomates.
   El sol avanza de amanecer a atardecer.
2. Tractor en la franja inferior que avanza con el scroll y "remolca" el título de
   cada sección.
3. Toma aérea: la cámara sube y aparece un mar de plástico (cientos de invernaderos
   instanciados); el nuestro iluminado.
4. Configurador: tipo (raspa y amagado, multitúnel, cristal), tamaño; el 3D se rehace al
   momento; vista en corte; días de montaje (ejemplo).
5. Proceso en 4 pasos, obras, "Pide presupuesto".
6. Móvil: menos geometría, misma historia.

## Entrega
Artifact privado publicado + fichero en el repo (`web/index.html`).

## v2: más realista e impresionante
Petición: "algo más impresionante y realista". Sin créditos de Higgsfield (un clip de 5 s
costaría unos 35 créditos), así que el salto de realismo se hace en el propio 3D:
- Cielo físico (modelo de Preetham) con nubes; el mismo cielo ilumina la escena como
  mapa de entorno (reflejos en acero, agua y plástico) y da el color del sol.
- Posproceso: oclusión ambiental (N8AO, solo escritorio), niebla atmosférica por
  profundidad con el color del cielo, bloom en HDR (suma), tono ACES, gradación, grano y
  viñeta. Un pase previo recorta valores infinitos (brillos del sol en el agua) para que
  el bloom no ennegrezca la imagen.
- Materiales: acero galvanizado, plástico con fresnel, arrugas y brillo a contraluz,
  cristal, agua animada, hormigón; suelo de arena con piedras, variación a gran escala,
  sombras de los invernaderos vecinos y el mar de plástico pintado hasta el horizonte.
- Finca: balsa, cabezal de riego, camión con los tubos que se va al poner el plástico,
  palés de rollos, tomateras con hojas, tutores y tomates que maduran.
- Cámara: vuelo de entrada desde el aire, ligero movimiento de mano, HUD de dron con
  día, hora y altura.
- Respaldo: si no carga el posproceso, render simple con niebla; si no carga Three.js,
  página sin 3D. Calidad adaptable (baja resolución y quita AO si va lento); `?fixed`
  la fija y `?fx=0` quita el posproceso.

## v3: INVER FILIP, invernaderos tipo Almería y render fotorrealista
Petición: "no monto de semiarco sino normales", "que se vea realista como en los vídeos",
"que se llame Inver Filip". Interpretación: fuera multitúnel y cristal; se montan
invernaderos de **raspa y amagado** y **planos (parral)**. Medidas de ejemplo, a
confirmar: naves de 6 m, pilares cada 4 m, raspa 4,2 m, amagado 3 m, banda 2,9 m,
pies derechos cada 2 m inclinados 1,35 m hacia fuera con vientos a muertos.

- La historia ya no se calcula en el navegador: es una secuencia de 150 fotogramas
  renderizados con Blender (Cycles, `render/escena.py`) y empaquetados en WebP
  (`render/pack.py`). La web los pinta en un lienzo a pantalla completa según el scroll,
  fundiendo cada fotograma con el siguiente. Hay dos juegos: horizontal 1280×720 y
  vertical 648×1152 para móvil (mismo campo horizontal, el invernadero en la mitad de
  arriba para dejar la ficha abajo).
- Guion (fotogramas): llegada aérea 0-18, replanteo 18-30, muertos y perímetro 30-44,
  pilares 44-56, alambrado 56-70, plástico 70-86, bandas y ventanas 86-96, riego 96-106,
  plantación y cosecha 106-123 (dentro del invernadero), corte con fundido y vista aérea
  al atardecer 124-149 en la que los invernaderos forman el nombre INVER FILIP.
- Carga progresiva: primero el fotograma 0, luego uno de cada 18, 6, 3 y el resto, con
  prioridad a los que rodean la posición actual. Sin JS cada etapa enseña su fotograma
  de fondo.
- Los números de las fichas (pies derechos, muertos, pilares, m² de cubierta y banda)
  salen de las mismas fórmulas que el configurador, para el invernadero del render
  (5 naves, 30 × 40 m).
- Configurador: Three.js solo aquí, con cielo físico como entorno, sombras, mar de
  plástico alrededor, pies derechos inclinados con vientos y muertos, malla de alambre
  ("Ver estructura"), bandas con puerta y cultivo. Si no carga Three.js, imagen fija y
  los recuentos siguen funcionando.
- Higgsfield sigue con 0 créditos: no hay vídeo de IA en esta versión.

### v3.1: fotos y vídeo de Higgsfield (plan básico, 70 créditos)
- Inicio: vídeo de dron de 8 s (MAGI-2, 1080p, sin audio) que arranca de una foto aérea
  generada del mar de plástico con una obra a medio montar. Se reproduce una vez detrás
  del título y se funde con el render al empezar a bajar (`HV.video`). Hay versión
  horizontal 1280×720 y recorte vertical 608×1080, en MP4 (H.264) y WebM (VP9): la
  página elige según `canPlayType`. El póster es la misma foto, así que no hay salto.
- Cada ficha de la historia lleva una foto de IA del paso real (estacas y cordel,
  pies derechos con muertos, pilares, alambrado, plástico, bandas, cabezal de riego e
  interior de un parral con tomate) como polaroid que entra al llegar a la etapa y se
  amplía al pulsarla. La del plástico es un clip de 5 s en bucle de ida y vuelta, que
  solo se carga y se mueve mientras su etapa está en pantalla.
- Todo lo generado lleva su etiqueta ("Vídeo generado con IA", "Imagen IA") y el pie lo
  explica: ilustran el trabajo, no son fotos de obras reales. La foto de cosecha se
  repitió porque la primera salió con arcos (semiarco), que no se monta.
- Gasto: 10 imágenes (8,25 créditos), vídeo de inicio 20 y clip del plástico 12,5: 40,75 de 70.

### v3.2: fluidez y menos texto encima (queja: "va como una mierda" y "el texto acapara la simulación")
Medido con Playwright haciendo scroll por la historia (antes → después):
- El lienzo se pintaba a la densidad de la pantalla (2880×1800 en un portátil retina) con fotogramas de
  1280×720: 5 Mpx por fotograma sin ganar detalle. Ahora el lienzo no pasa de la resolución del fotograma
  y el navegador lo escala en la GPU. Escritorio: 70 → 26 ms por fotograma, tareas largas 334 → 0.
- En móvil el navegador descartaba los fotogramas descomprimidos (150 × 3,7 MB no caben) y los volvía a
  descomprimir en el hilo principal al pintarlos: 69 descompresiones de hasta 93 ms en un scroll. Ahora se
  bajan como Blob y se descomprimen con `createImageBitmap` fuera del hilo principal, solo una ventana de
  ±10 fotogramas alrededor de la posición actual (`HV.decoded`). Desde file:// cae a `<img>`.
- Las fichas grandes tapaban el 84-87 % de la pantalla en móvil. Ahora hay una sola ficha compacta fija
  (día, hora, altura, título, una línea, dato y foto de IA que se amplía): 18-20 % en móvil, 12-15 % en
  escritorio, contando la barra de arriba. Los textos largos siguen en la página para lectores de pantalla
  y sin JS. En móvil el título del inicio va abajo para que se vea el vídeo.
- La prueba de humo sirve la página por http (como en producción) y comprueba tamaño del lienzo, parte de
  pantalla tapada y memoria acotada.

## v4: la obra paso a paso con fotos de dron (Higgsfield)

El render de Blender no llegaba al realismo de los vídeos de referencia y el orden de la obra no era el de
Inver Filip. La historia se rehace en el orden que dio el dueño: estudio y planteamiento, cimentación,
muertos, esquineros, cercos, postes, raspa y amagado, llaneo, tejer, palos (subir el invernadero),
plástico, bandas y puertas, ventanas, riego y terminado. "Llanear y tejer", que el dueño nombró aparte,
queda dentro de llaneo y tejer hasta que diga si es otro paso.

- Una toma de dron de una finca vacía en el Campo de Dalías (nano_banana_3, 2048×2048) y cada paso como
  edición de la foto anterior, pidiendo que no cambie nada más. La correlación de fase entre fotos da 0 px
  de desplazamiento: los fundidos entre pasos casan sin saltos.
- Final: vídeo MAGI-2 de 5 s que empieza en la foto del invernadero terminado y se eleva sobre el mar de
  plástico. Su primer fotograma coincide con la foto (diferencia media 6/255, 0 px de desplazamiento).
- Coste: 15 fotos × 0,75 + 12,5 del vídeo = 23,75 créditos; quedan 5,5.
- Web: `web/obra/h` (fotos 2048, vídeo 1440; 14 MB) y `web/obra/v` (fotos 1440, vídeo 900; 7,4 MB) para
  pantallas verticales. 15 fotos (s00-s14) + 33 fotogramas del vídeo (v00-v32) = 48 fotogramas en el mismo
  reproductor de antes. Cada paso se queda quieto la primera mitad de su tramo y se funde con el siguiente
  en la segunda. Zoom lento (hasta ×1,14 en escritorio, ×1,06 en móvil) que se abre del todo al terminar,
  justo donde empieza el vídeo. Lienzo limitado a unos 2 Mpx.
- Se quitan `web/frames` (Blender). `render/` queda como historia del proyecto; `pack.py` ya no aplica.
