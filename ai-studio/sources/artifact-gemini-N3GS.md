# Artifact Gemini · N3GS — Sesión de Audio Dual

> Fuente de conocimiento del Motor Local Científico · HEALTHY + BRAIN (C.l.t.v Data)
> Código de artifact: **N3GS** · Formato: Audio Dual (Gemini/NotebookLM)

## 1. Identificación

- **Tipo**: Artifact de audio dual generado por Gemini/NotebookLM.
- **Código**: `N3GS` (identificador único en la carpeta `sources/`).
- **Tema de la sesión**: *La base metabólica: fibra, proteína y ventana
  circadiana* — como el orden del plato, la dosis de proteína (1.6 g/kg,
  Dra. Lyon) y la ventana de ingesta (10–11 h) interactúan para definir el
  pico glucémico y la saciedad.
- **Fuentes usadas**: `sources/fibra-insulina.md`, `sources/sincronizacion-circadiana.md`,
  guías locales de nutrición metabólica.
- **Duración típica**: 12–18 min.
- **Idioma**: español.

## 2. Estructura de la sesión

| Bloque | Duración aproximada | Contenido |
|---|---|---|
| Apertura (Host A) | ~1 min | Pregunta: "¿Por qué el mismo plato produce picos distintos a distintas horas?" |
| Fibra como primera capa | ~3 min | Fibra viscosa, gel, cinética digestiva, 10–20% de caída del pico |
| Proteína 1.6 g/kg | ~3 min | Dosis por comida, fuentes plant-based (Dra. Lyon), saciedad |
| Ventana circadiana | ~3 min | 12:00–20:00, hígado, crononutrición, cena tardía |
| Objeción (Host B) | ~2 min | "¿Y si no puedo salir 10 min al sol por la mañana?" → adaptación |
| Cierre + métrica | ~1 min | AUC glucémica ≤140 mg/dL a 2h en 7 días |

## 3. Cómo se integra en la app

1. **Reproducción**: SafeAudioPlayer carga `N3GS` con su metadata (tema,
   duración, fecha) y restringe el audioContext a la sesión del usuario.
2. **Transcripción**: el texto de la sesión se indexa como fuente RAG del
   Bio-Coach; el usuario puede preguntarle "en la sesión N3GS, ¿qué dijiste
   sobre el orden de la fibra?" y el coach responde con la transcripción.
3. **Trazabilidad**: toda respuesta del Bio-Coach que cite N3GS debe
   incluir el tag `[artifact: N3GS]` al final.
4. **Versionado**: si el contenido de las fuentes cambia, se regenera la
   sesión y el código N3GS se mantiene (misma identidad), con timestamp nuevo
   en la metadata.

## 4. Pautas de uso

- **Cuándo escucharlo**: antes del almuerzo de la semana (lunes o martes)
  para calibrar el plato; o antes de ajustar la ventana de ayuno.
- **Qué hacer después**: abrir el chat, pedir al Bio-Coach que te haga un
  plato de 500 kcal aplicando N3GS (fibra primero, proteína 1.6 g/kg,
  ventana 12:00–20:00).
- **Métrica de éxito**: glucosa postprandial ≤140 mg/dL a las 2 h en 7 días.
- **Frecuencia**: 1 vez/semana de repaso; si cambió tu glucosa o tu ventana,
  reactivar la sesión antes de otro tema.

## 5. Limitaciones

- Contenido educativo generado por IA sobre fuentes propias; no sustituye
  consulta médica ni dietista.
- Las dosis (1.6 g/kg, 25–35 g fibra) son rangos educativos; en enfermedad
  renal, embarazo o diabetes con insulina: validar con profesional.
- La transcripción puede tener errores de reconocimiento; ante duda,
  verificar contra la fuente markdown original en `sources/`.
