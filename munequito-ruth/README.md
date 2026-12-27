# Muñequito de bata · Ruth (guía v3)

Figurita de 55 mm en arcilla polimérica (FIMO soft) para enganchar al bolsillo de la bata.

| Archivo | Qué es |
|---|---|
| `index.html` | Web de seguimiento (con `three.min.js` al lado para el 3D): paso a paso con casillas, temporizadores con aviso, modo taller (un paso cada vez, pantalla encendida), materiales con estado y presupuesto, progreso (calendario, tiempo, historial, fotos por fase), medidas, calibre 1:1 en pantalla y plantilla imprimible. Funciona sin conexión: ábrelo con doble clic o publícalo con GitHub Pages. |
| `Guia_Munequito_Bata_Ruth_v3.pdf` | Guía mejorada (33 páginas A4) con despiece 1:1, medidas, 11 fases ilustradas, hoja de progreso y **plantilla 1:1** (Anexo A, imprime al 100 %; la regla de control mide 50 mm). |
| `src/data.js` | Todo el contenido (fases, pasos, materiales, colores, piezas, problemas). Fuente única para la web y el PDF. |
| `src/figura.js` | La figura calcada del dibujo original en milímetros reales, por capas, y las plantillas de corte. |
| `src/dibujos.js` | Un dibujo a escala por paso (los de la web y el modo taller), generados desde `figura.js`. |
| `src/ruth3d.js` + `three.min.js` | Figura 3D de la portada, extruida con los grosores reales. Sin WebGL se ve el dibujo plano. `three.min.js` (r159, licencia MIT) debe ir junto a `index.html`. |
| `src/app.*` | Interfaz de la web. |
| `src/guia.html` | Maquetación de la guía PDF. |

## Regenerar

```bash
node scripts/build.mjs   # index.html
node scripts/pdf.mjs     # Guia_Munequito_Bata_Ruth_v3.pdf (necesita Playwright + Chromium)
```

## El progreso

Se guarda solo en el navegador (`localStorage`); en la versión publicada en Claude se sincroniza además con tu cuenta. Para pasarlo a otro dispositivo: **Progreso → Copia de seguridad**. Las fotos se guardan solo en el dispositivo donde se hacen.

## Qué cambia respecto a la v2

Ojos a 4,9 mm entre centros (no 5,7), coleta en el lado correcto y apoyada sobre la bata (la cabeza se modela sobre el cuerpo ya cocido), silueta calcada del dibujo, cabeza en mosaico pelo + piel, pesos recalculados (≈ 10 g de arcilla), rotulador Pigma Micron 01 (el 005 traza 0,20 mm, no 0,05), botones, orejas, cuello y blíster de 6 alveolos, pantalón de una pieza con refuerzo, pinza de pelo tipo cocodrilo y presupuesto coherente.
