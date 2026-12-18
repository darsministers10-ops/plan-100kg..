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
