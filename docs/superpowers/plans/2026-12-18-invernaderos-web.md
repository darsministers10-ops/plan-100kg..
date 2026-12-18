# HIPERVERDE (web demo de montaje de invernaderos) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Una página única, cinematográfica, donde un invernadero se monta solo en 3D al hacer scroll, con toma aérea, configurador y "Pide presupuesto".

**Architecture:** Un `web/index.html` autocontenido. Un `<canvas>` fijo detrás del contenido con una escena Three.js; el progreso del scroll ("journey", 0..1) mueve cámara, sol y etapas de montaje. Las secciones bajas son bandas HTML opacas. Estado expuesto en `window.__hv` para las pruebas.

**Tech Stack:** HTML/CSS/JS sin build; Three.js 0.160.0 UMD (`https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js`); Google Fonts (Big Shoulders Display + Archivo); pruebas con Playwright (Chromium preinstalado).

**Spec:** `docs/superpowers/specs/2026-12-18-invernaderos-web-design.md`

## Global Constraints

- Marca inventada "HIPERVERDE"; cifras y plazos marcados como "de ejemplo"; sin teléfonos reales; correo `hola@hiperverde.example`.
- Sin imágenes ni vídeo externos: todo dibujado en código.
- Sin scroll horizontal a 390 px; objetivos táctiles de 44 px; inputs de 16 px; foco visible.
- `prefers-reduced-motion`: sin viento, partículas ni marquesina; el montaje sigue al scroll sin suavizado.
- Sin WebGL: la página se lee entera (cielo en CSS, textos visibles).
- El formulario no envía nada: avisa de que es una demo.

## Review Focus

- Móvil 390×844: sin desbordamiento horizontal y escena más ligera.
- Cambiar el configurador muchas veces seguidas no debe acumular geometría (se libera la anterior).
- Saltar con la rueda de golpe al final de la historia deja todas las etapas a 1.
- Sin WebGL o sin fuentes: la página sigue legible y sin errores de script.
- Redimensionar ventana: canvas y cámara se ajustan.

---

### Task 1: Prueba de humo (Playwright)

**Files:**
- Create: `tests/smoke.mjs`

**Interfaces:**
- Consumes: `window.__hv = { ready:boolean, journey:number, stages:{stake,posts,frame,film,drip,plants,fruit,aerial}, config:{type,spans,bays,cut}, counts:{posts,arches,area,film,days}, rebuilds:number }`
- Produces: `node tests/smoke.mjs` → sale con código 0 y escribe capturas en el scratchpad.

- [ ] Carga `web/index.html` por `file://`, sirviendo three.min.js local vía `page.route`.
- [ ] Asserts: sin `pageerror`; `__hv.ready`; al fondo de la historia todas las etapas = 1; arriba del todo `posts` = 0; elegir "Cristal" → `config.type==='venlo'`; naves 8 → texto de pilares = (8+1)*(bays+1); botón "con esta configuración" rellena `#msg`; enviar formulario muestra `#sent` visible; a 390 px `scrollWidth<=390`; 20 cambios de configurador no suben `renderer.info.memory.geometries` por encima del valor tras el primero + 5.
- [ ] Ejecutar: falla (no existe la página). Commit.

### Task 2: Página, escena y montaje por scroll

**Files:**
- Create: `web/index.html`

- [ ] Estructura: nav fija, hero, historia (etapas Día 1…Día 30 con textos), aérea, configurador, proceso (barras de duración), servicios, contacto, pie.
- [ ] Escena: cielo por shader con colores por hora, sol direccional con sombras, suelo de tierra, `buildGreenhouse(cfg)` → `{group, setStages(s), dispose()}` con pilares (Instanced, caen con rebote), canalones, arcos (Instanced, suben en ola), film por nave (drawRange + ondeo), testeros, goteo, plantas y tomates (Instanced, verde→rojo).
- [ ] Mar de plástico: InstancedMesh de bloques; los que forman "HIPERVERDE" en verde; crecen en onda desde el centro.
- [ ] Cámara por keyframes Catmull-Rom sobre `journey`; tractor SVG fijo abajo que avanza con el scroll y remolca el título de la etapa.
- [ ] Configurador: tipo (multitunel|raspa|venlo), naves 2–8, largo 6–24 vanos de 2,5 m, vista en corte (plano de recorte), arrastrar para girar; recuento calculado del modelo.
- [ ] Ejecutar `node tests/smoke.mjs` → PASS. Revisar capturas. Commit.

### Task 3: Publicar

- [ ] Publicar `web/index.html` como artifact privado; push de la rama.
