# Artifact Gemini · oz7m — Sesión de Audio Dual

> Fuente de conocimiento del Motor Local Científico · HEALTHY + BRAIN (C.l.t.v Data)
> Código de artifact: **oz7m** · Formato: Audio Dual (Gemini/NotebookLM)

## 1. Identificación

- **Tipo**: Artifact de audio dual generado por Gemini/NotebookLM.
- **Código**: `oz7m` (identificador único en la carpeta `sources/`).
- **Tema de la sesión**: *Estado interno y rendimiento: el Mapa de
  Consciencia de Hawkins y su correlación con HRV* — qué son los estados
  (apartía 50 Hz → paz 600 Hz), el punto de inflexión en Coraje (200 Hz),
  por qué el coraje hacia adentro (ira interna, culpa, miedo) arrastra la
  HRV hacia abajo y el coraje hacia afuera (acción, franqueza) la sube.
- **Fuentes usadas**: `sources/mapa-consciencia-hawkins.md`,
  `guides/guia-hawkins-biometria.md`, `sources/protocolo-haptico-10min.md`.
- **Duración típica**: 12–18 min.
- **Idioma**: español.

## 2. Estructura de la sesión

| Bloque | Duración aproximada | Contenido |
|---|---|---|
| Apertura (Host A) | ~1 min | "¿Tu decisión de hoy la tomaste con coraje o con miedo disfrazado?" |
| El Mapa de Hawkins | ~3 min | 15 niveles, escala de Hz, el umbral de 200 Hz (Coraje) |
| Destructivo vs. constructivo | ~3 min | Ira interna = culpa/miedo; ira externa = acción; la bifurcación |
| HRV como espejo | ~3 min | Tono vagal y estado: por qué el miedo baja la HRV y el coraje la sube |
| Objeción (Host B) | ~2 min | "¿No es esto misticismo?" → respuesta: metáfora operacional del SNA, no dogma |
| Cierre + métrica | ~1 min | Check-in Hawkins antes de cada decisión; HRV ±20% como eco del estado |

## 3. Cómo se integra en la app

1. **Reproducción**: SafeAudioPlayer sirve `oz7m` con metadata y restricción
   por sesión; el audioContext no es público.
2. **Transcripción RAG**: el Bio-Coach cita `oz7m` cuando el usuario describe
   un estado emocional y su HRV ("siento rabia, mi HRV está en 35 ms");
   el coach conecta: "estás bajo el umbral de 200 Hz (Coraje); primero
   respira (4-8), luego decide".
3. **Trazabilidad**: tag `[artifact: oz7m]` en cada respuesta que cite la
   sesión; permite auditar que el consejo proviene de una fuente versionada.
4. **Encadenado**: oz7m es la sesión de cierre de la trilogía (N3GS → V67p →
   oz7m): primero el plato, luego el vago, después el estado.

## 4. Pautas de uso

- **Cuándo escucharlo**: un domingo por la noche (cierre de semana) o antes
  de una decisión importante (contrato, conversación difícil, compra grande).
- **Qué hacer después**: en el chat, al Bio-Coach: "hazme un check-in Hawkins
  ahora mismo y dame una respiración de 5 min para cruzar el umbral".
- **Métrica de éxito**: en 14 días, el usuario toma 3 decisiones
  "bajo el umbral" (rabia interna, evasión) menos por semana que la
  semana base; HRV matutina estable o en alza.
- **Frecuencia**: 1 vez/quincena; es una sesión de calibración, no de contenido.

## 5. Limitaciones

- El Mapa de Hawkins es un **modelo experiencial/operacional**, no una
  escala psicométrica validada; las "Hz" son una metáfora de densidad del
  estado, no una medida física. Úsalo como metáfora del tono del SNA.
- No sustituye evaluación psicológica; si el estado destructivo es crónico
  (insomnio, ansiedad severa, irritabilidad prolongada): profesional de salud.
- La transcripción puede tener errores de reconocimiento; ante duda,
  verificar contra la fuente markdown original en `sources/`.
