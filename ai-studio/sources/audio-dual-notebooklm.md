# Audio Dual — NotebookLM en HEALTHY + BRAIN

> Fuente de conocimiento del Motor Local Científico · HEALTHY + BRAIN (C.l.t.v Data)

## 1. Qué es una sesión de Audio Dual

Una sesión de **Audio Dual** es un formato de audio generado por **Gemini /
NotebookLM** en el que **dos voces sintéticas** — el "anfitrión" y el
"interlocutor" — sostienen una conversación estilo podcast sobre el contenido
cargado en el cuaderno (NotebookLM). No es una lectura en voz alta: es una
diálogo con preguntas, objeciones y ejemplos que emerge del material fuente.
En la jerga del ecosistema Gemini, estas sesiones de audio generadas se
designan **artifacts** (ver artifact-gemini-N3GS.md, V67p, oz7m).

Cada sesión de Audio Dual nace de:
1. **Fuentes cargadas** en el cuaderno (markdown, PDF, transcripciones).
2. **Preguntas/guiones** que el anfitrión debe cubrir (temas, profundización).
3. **Generación** por Gemini con dos roles conversacionales (host A / host B).

## 2. Diferencia con un "resumen" o un "script"

| Formato | Origen | Uso |
|---|---|---|
| Resumen | Modelo | Lectura rápida, 1 voz |
| Script | Modelo | Narración única, tono monótono |
| **Audio Dual** | Dos modelos/roles | Diálogo, retención alta, formato consumo |

La clave es la **retención**: la conversación doble obliga al modelo a
sintetizar dos perspectivas (apoyar, objetar, ejemplificar), lo que produce
un audio más denso y memorable que una lectura plana.

## 3. Integración en la app (SafeAudioPlayer)

El reproductor **SafeAudioPlayer** de HEALTHY + BRAIN es el módulo que carga
y reproduce estas sesiones de audio dual con las siguientes garantías:

- **Playback seguro**: el audio se sirve desde storage local o CDN con
  restricción de CORS al dominio de la app; no hay `eval` ni `innerHTML`.
- **Contenido restringido**: el audio solo se asocia a una sesión de usuario
  específica (token); no es pública.
- **Transcripción indexada**: cada sesión de Audio Dual se transcribe
  (whisper o similar) y el texto se indexa como **fuente** del Bio-Coach
  (RAG). Es decir, el audio alimenta al coach: el usuario escucha, y el
  Bio-Coach puede responder preguntas "sobre lo que acabas de escuchar".
- **Metadata por sesión**: código de artifact (N3GS, V67p, oz7m…), tema,
  duración, idioma, fecha, fuentes usadas.

## 4. Pautas de uso (protocolo)

1. **10–20 min al día, en un momento de baja carga cognitiva** (despues del
   ejercicio, camino al trabajo, antes de dormir con volumen bajo).
2. **No multitarea**: el audio dual está diseñado para ser escuchado, no
   para sonar de fondo. Pausa, escucha, procesa.
3. **Preguntar al Bio-Coach**: despues de la sesion, abre el chat y pregunta
   algo especifico del audio ("me explicaste el rol de la fibra en el pico
   glucemico — dame un ejemplo aplicable a mi almuerzo de hoy"). El coach
   responde usando la transcripción de la sesion como fuente.
4. **Ritmo**: 1 sesion nueva por dia, max 3 por semana de temas nuevos; el resto
   son repaso de las mismas fuentes (spaced repetition auditiva).
5. **Registro anotar 1–2 lineas** despues de cada sesion: que se llevo
   adelante, que se descartó, que se va a medir.

## 5. Limitaciones de seguridad

- El audio dual es **contenido educativo generado por IA sobre fuentes
  propias**. No sustituye una consulta medica.
- Verifica las cifras en fuentes primarias antes de actuar (dosis de
  suplementos, ventanas de ayuno, etc.).
- El Bio-Coach, al citar una sesion de Audio Dual, debe etiquetarla con el
  código de artifact (N3GS, V67p, oz7m) para trazabilidad.

## 6. Cadena completa en la arquitectura

```
Fuentes (markdown) -> Gemini/NotebookLM -> Audio Dual (artifact)
  -> SafeAudioPlayer (reproduccion) -> Transcripcion (RAG)
  -> Bio-Coach (contexto) -> Respuesta al usuario (con [artifact: XX])
```
