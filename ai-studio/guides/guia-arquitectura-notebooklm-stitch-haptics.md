# Guía de Estudio — Arquitectura NotebookLM × Stitch × Haptics

> Guía de estudio · HEALTHY + BRAIN (C.l.t.v Data) · Cómo se conectan las piezas

## Objetivo

Entender la arquitectura completa de HEALTHY + BRAIN: cómo fluye el
conocimiento (fuentes → audio → transcripción → Bio-Coach → respuesta) y
cómo se ejecuta (UI de Stitch/Pomelli, SafeAudioPlayer, haptics,
Marketplace NTK).

## 1. Las 7 capas

| # | Capa | Tecnología | Rol |
|---|---|---|---|
| 1 | **Fuentes** | Markdown, PDF (`sources/`, `guides/`) | Conocimiento versionado |
| 2 | **Audio Generado** | Gemini/NotebookLM → Artifacts (N3GS, V67p, oz7m) | Audio Dual: dos voces que conversan sobre las fuentes |
| 3 | **Reproducción** | SafeAudioPlayer | Audio restringido por sesión (token/CORS) |
| 4 | **Transcripción RAG** | Whisper o similar → índice | El audio alimenta al Bio-Coach como fuente |
| 5 | **Bio-Coach** | Gemini 2.5 Flash (AI Studio) + config.json | Responde con contexto biométrico + RAG |
| 6 | **UI** | Stitch (Pomelli) → React/TS en `components/` | Bio-Balance, Lens Nutricional, Marketplace, Biblioteca |
| 7 | **Haptics/Audio** | Vibración 1–4 Hz + SafeAudioPlayer | Protocolo haptico 10 min, audio dual de fondo |

**Flujo en una línea**: Fuentes → Gemini/NotebookLM (Audio Dual) →
SafeAudioPlayer (escucha del usuario) → Transcripción → Índice RAG →
Bio-Coach (biométrico + RAG + config.json) → UI (métrica + NTK +
recomendación).

## 2. Flujo en real-time por evento

### Evento A — Foto de comida

1. `Lens Nutricional` (UI) captura la imagen.
2. Bio-Coach (`foodVisionAnalysis`, temp 0.2, application/json) devuelve
   `name, calories, protein, carbs, fats, fiber, bioScore, warnings,
   timing, veredicto, rewardNTK`.
3. UI renderiza la tarjeta (métrica + NTK); si bioScore < 50, banner de
   mejora.

### Evento B — Audio dual

1. SafeAudioPlayer carga el artifact (N3GS, V67p u oz7m) con token de
   sesión.
2. El usuario escucha 10–20 min.
3. El Bio-Coach responde preguntas sobre el audio (transcripción
   indexada).
4. Sugerencia de UI: "¿Quieres una rutina aplicando N3GS?"

### Evento C — Protocolo haptico 10 min

1. UI guía la sesión (conteo + texto).
2. Motor de vibración 1–4 Hz (si el device lo soporta).
3. Bio-Coach registra inicio/fin; UI muestra HRV media de la noche.
4. Día siguiente: cruzar HRV matutina + conciliación.

## 3. Config.json: los 3 perfiles de Gemini

```json
{
  "model": "gemini-2.5-flash",
  "bioCoachChat": {
    "temperature": 0.4,
    "topP": 0.95,
    "topK": 40,
    "maxOutputTokens": 2048,
    "tools": ["googleSearch"]
  },
  "foodVisionAnalysis": {
    "temperature": 0.2,
    "topP": 0.9,
    "topK": 32,
    "responseMimeType": "application/json"
  },
  "deepBiometricSummary": {
    "temperature": 0.3,
    "maxOutputTokens": 3000
  }
}
```

- **bioCoachChat** — conversación; googleSearch; máx. 3
  recomendaciones por respuesta.
- **foodVisionAnalysis** — visión; siempre JSON estricto, sin tools, sin
  texto alrededor.
- **deepBiometricSummary** — consolidado semanal; 3000 tokens; sin
  googleSearch, anclado a los datos del contexto.

## 4. Seguridad y restricciones (C.l.t.v Data)

- **No diagnóstico**: educativo/bienestar; no prescribe, no sustituye a
  un profesional.
- **Datos insuficientes**: imagen borrosa o datos incompletos →
  `status: "datos insuficientes"`; nunca inventar valores.
- **Audio restringido**: SafeAudioPlayer no expone el audio fuera de la
  sesión (token + CORS).
- **Haptics**: vibración 1–4 Hz (baja frecuencia); contraindicaciones:
  embarazo, marcapasos, epilepsia (respiración profunda).
- **RAG versionado**: cada cita lleva `[artifact: N3GS]` (o similar) para
  trazabilidad.
- **Suplementos solo en rango educativo**: creatina 5 g/día, magnesio
  400 mg/día, proteína 1.6 g/kg; señalizar gestación, enfermedad renal,
  menores de 18, interacciones.

## 5. Versionado y mantenimiento

1. **Cambio de fuente**: editar el markdown de `sources/` o `guides/`;
   el audio dual se regenera (misma identidad, nuevo timestamp).
2. **Nuevo artifact**: generar en NotebookLM, transcribir, indexar y
   registrar en este documento + README.md.
3. **Config.json**: cada cambio de parámetros requiere justificación.
4. **UI (Stitch)**: cada iteración se registra en `pomelli-stitch.md`
   (log) con fecha + prompt resumen.
5. **No modificar** nada fuera de `ai-studio/` sin aprobar contra las
   fuentes de este directorio.

## 6. Referentes y fuentes locales

**Fuentes**: sources/audio-dual-notebooklm.md ·
sources/artifact-gemini-N3GS.md · sources/artifact-gemini-V67p.md ·
sources/artifact-gemini-oz7m.md · sources/pomelli-stitch.md ·
sources/protocolo-haptico-10min.md ·
guides/guia-sincronizacion-circadiana.md ·
guides/guia-nutricion-metabolica.md ·
guides/guia-neurociencia-vagal.md ·
guides/guia-hawkins-biometria.md
