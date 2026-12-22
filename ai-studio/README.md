# ai-studio/ — Base de Conocimiento Versionada · HEALTHY + BRAIN

> Plataforma de **Soberanía Biológica & Longevidad** · Agencia **C.l.t.v Data**
> Motor: **Gemini 2.5 Flash** (Google AI Studio) + **Motor Local Científico** (offline).
> Este directorio es autocontenido: `services/geminiService.ts` lo consume en
> runtime (config.json, system-prompt, few-shot) y el Motor Local lee `sources/`
> y `guides/` cuando no hay API key.

## Índice de archivos

### Raíz

| Archivo | Descripción |
|---|---|
| `config.json` | Parámetros de decodificación por modo: `bioCoachChat` (temp 0.4, googleSearch), `foodVisionAnalysis` (temp 0.2, JSON estricto) y `deepBiometricSummary` (temp 0.3, 3000 tokens). |
| `system-prompt.md` | Identidad del Bio-Coach: referentes científicos (Jaramillo, Lyon, Patrick, Hawkins, Castellanos, Feldman, Sinclair, Brecka, Huberman, Walker), reglas inegociables, formato de respuesta y límites de seguridad. |
| `chatbot-instructions.txt` | Reglas operativas del chatbot: prioridades por tipo de entrada, tono/idioma, seguridad, mapa de cobertura del **Motor Local Científico** (fallback offline) y modos por perfil. |
| `few-shot-examples.json` | 5 ejemplos few-shot: análisis biométrico (HRV baja + sueño corto), ayuno 16:8 (seguridad), World Monitor, visión de alimentos (JSON estricto) y rechazo educado fuera de dominio. |

### `sources/` — Motor Local Científico (bases de conocimiento)

| Archivo | Descripción |
|---|---|
| `sources/sincronizacion-circadiana.md` | Relojes circadianos: luz matutina, crononutrición, ventana de ingesta, luz nocturna y el vínculo con HRV y glucosa. |
| `sources/fibra-insulina.md` | La fibra como primera capa del plato: cinética digestiva, orden de ingesta, dieta ZPB, SCFAs y errores de dosis. |
| `sources/audio-dual-notebooklm.md` | Qué es una sesión de Audio Dual (Gemini/NotebookLM), cómo se integra en SafeAudioPlayer y pautas de uso y seguridad. |
| `sources/artifact-gemini-N3GS.md` | Artifact N3GS: sesión de Audio Dual sobre la base metabólica (fibra, proteína 1.6 g/kg, ventana circadiana), integración y métrica de éxito. |
| `sources/artifact-gemini-V67p.md` | Artifact V67p: sesión de Audio Dual sobre el nervio vago (respiración 4-6-8, exercise snacks, coherencia nocturna), integración y métrica. |
| `sources/artifact-gemini-oz7m.md` | Artifact oz7m: sesión de Audio Dual sobre el Mapa de Hawkins y su correlación con HRV; umbral de Coraje (200 Hz) y check-in de decisión. |
| `sources/pomelli-stitch.md` | Pomelli (proyecto de HEALTHY + BRAIN en Google Stitch): componentes de UI, convenciones de diseño y flujo de integración Stitch → repo → app. |
| `sources/mapa-consciencia-hawkins.md` | Mapa de Consciencia de Hawkins: 15 niveles (Apatía 50 Hz → Paz 600 Hz), el punto de inflexión Coraje (200 Hz) y su correlación con HRV y SNA. |
| `sources/protocolo-haptico-10min.md` | Protocolo haptico de 10 min: respiración 4-8, vibración 1–4 Hz, relajación progresiva; mecanismo, contraindicaciones e integración en la app. |

### `guides/` — Guías de estudio (protocolos accionables)

| Archivo | Descripción |
|---|---|
| `guides/guia-sincronizacion-circadiana.md` | Protocolo de 7 días para calibrar el reloj: luz matutina, ventana de ingesta, cutoff de cafeína, cena tardía y checklist medible. |
| `guides/guia-nutricion-metabolica.md` | 4 pilares: proteína 1.6 g/kg (Dra. Lyon), fibra 25–35 g, creatina 5 g/día, magnesio 400 mg/día + filtro ZPB de etiquetas y plan semanal. |
| `guides/guia-neurociencia-vagal.md` | 3 dosis diarias de tono vagal: respiración 4-6-8, exercise snack de 60 s (Dra. Patrick), coherencia nocturna y chéck de estado Hawkins. |
| `guides/guia-hawkins-biometria.md` | El Mapa de Hawkins operado contra la HRV: check-in antes de decidir, umbral de Coraje (200 Hz), NTK por cruce del umbral y protocolo de 7 días. |
| `guides/guia-arquitectura-notebooklm-stitch-haptics.md` | Arquitectura completa: 7 capas (fuentes → audio → RAG → Bio-Coach → UI → haptics), perfiles de config.json, seguridad y versionado. |

### `README.md`

| Archivo | Descripción |
|---|---|
| `README.md` | Este índice: un archivo, una línea. |

## Reglas de uso (resumen)

1. **El Bio-Coach** consume `config.json` + `system-prompt.md` + `few-shot-examples.json`
   por `services/geminiService.ts` (runtime).
2. **El Motor Local** (offline) consume `sources/*.md` + `guides/*.md` como base
   de conocimiento cuando no hay API key.
3. **Cada recomendación** del Bio-Coach debe citar un fuente local o un
   referente científico (Jaramillo, Lyon, Patrick, Hawkins, Castellanos,
   Feldman, Sinclair, Brecka, Huberman, Walker).
4. **No modificar** archivos fuera de `ai-studio/` sin aprobar contra las
   fuentes de este directorio.
5. **Seguridad**: solo contenido educativo/bienestar; no diagnóstico; no
   prescripción; datos insuficientes → `status: "datos insuficientes"`.
