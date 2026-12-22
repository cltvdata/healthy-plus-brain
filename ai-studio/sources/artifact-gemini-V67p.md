# Artifact Gemini · V67p — Sesión de Audio Dual

> Fuente de conocimiento del Motor Local Científico · HEALTHY + BRAIN (C.l.t.v Data)
> Código de artifact: **V67p** · Formato: Audio Dual (Gemini/NotebookLM)

## 1. Identificación

- **Tipo**: Artifact de audio dual generado por Gemini/NotebookLM.
- **Código**: `V67p` (identificador único en la carpeta `sources/`).
- **Tema de la sesión**: *El nervio vago: respiración, exercise snacks y
  coherencia nocturna* — cómo el tono vagal se entrena con tres dosis
  mínimas de respiración nasal (4s inh / 6–8s exh, Nazareth Castellanos,
  Dr. Jack Feldman), micro-sesiones de movimiento (60 s, Dra. Rhonda
  Patrick) y el protocolo haptico de 10 min antes de dormir.
- **Fuentes usadas**: `sources/protocolo-haptico-10min.md`,
  `guides/guia-neurociencia-vagal.md`, `sources/audio-dual-notebooklm.md`.
- **Duración típica**: 14–20 min.
- **Idioma**: español.

## 2. Estructura de la sesión

| Bloque | Duración aproximada | Contenido |
|---|---|---|
| Apertura (Host A) | ~1 min | "¿Puedes entrenar tu sistema nervioso como entrenas un músculo?" |
| Fisiología vagal | ~3 min | SNA simpático/vagal, HRV como biomarcador, rol del nervio vago |
| Respiración 4-6-8 | ~3 min | Nazareth Castellanos + Dr. Feldman: exhalar más largo = parásimpático |
| Exercise snacks | ~2 min | 60 s de movimiento (Dra. Patrick): salto, sentadilla, sprint en sitio |
| Coherencia nocturna | ~3 min | Protocolo haptico 10 min, luz baja, transcripción a RAG |
| Objeción (Host B) | ~2 min | "No tengo tiempo" → la dosificación real: 3 bloques de 3–5 min |
| Cierre + métrica | ~1 min | HRV matutina +15% en 21 días con 3 dosis diarias |

## 3. Cómo se integra en la app

1. **Reproducción**: SafeAudioPlayer sirve `V67p` con metadata (tema,
   duración, token de sesión); el audioContext queda ligado al usuario.
2. **Transcripción RAG**: el Bio-Coach puede responder "me dijiste en V67p
   que la exhalación más larga activaba el tono vagal — explícamelo de forma
   más simple" usando la transcripción indexada.
3. **Trazabilidad**: tag `[artifact: V67p]` en cada respuesta que cite la
   sesión; el código permite auditar qué sesión generó qué respuesta.
4. **Encadenado**: V67p funciona mejor después de N3GS (fibra → vago), no antes.

## 4. Pautas de uso

- **Cuándo escucharlo**: antes del bloque de ejercicio del día, o la noche
  previa al protocolo haptico (dosis de "refuerzo" antes de la práctica).
- **Qué hacer después**: abrir el chat y pedir al Bio-Coach que te diseñe
  tu rutina de 3 dosis diarias de vagal (mañana/mediodía/noche) con los
  tiempos exactos.
- **Métrica de éxito**: HRV matutina sube ≥15% en 21 días manteniendo las
  3 dosis; si no sube, revisar sueño y cafeína primero.
- **Frecuencia**: 1 vez/semana de repaso; la práctica real es lo que sube
  la HRV, la escucha solo calibra.

## 5. Limitaciones

- Contenido educativo generado por IA sobre fuentes propias; no es
  prescripción médica.
- La respiración con pausa prolongada (más de 10 s en la exhalación) puede
  provocar mareo; en personas con hipotensión ortostática: empezar con 4-6,
  nunca con 4-10.
- Embarazo, marcapasos, epilepsia: validar con profesional antes de
  protocolos de respiración profunda o vibración haptica.
- La transcripción puede tener errores; ante duda, verificar contra la
  fuente markdown original.
