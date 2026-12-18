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
