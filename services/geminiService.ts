import { GoogleGenAI } from '@google/genai';
import { GroundingMetadata } from '../types';

/**
 * HEALTHY + BRAIN — Gemini Bio-Coach Service (prompt §1 + §5)
 * ------------------------------------------------------------------
 * • Model: gemini-2.5-flash (parámetros espejo de ai-studio/config.json)
 * • system prompt: identidad Bio-Coach + referentes científicos
 * • Busca de contexto biométrico antes de responder (BioMetrics)
 * • Fallback local SIEMPRE disponible (Motor Local Científico):
 *   responde con la base de conocimiento integrada cuando no hay
 *   GEMINI_API_KEY, sin exponer ninguna clave en el cliente.
 * • Regla legal: solo enfoque educativo/bienestar — nunca diagnósticos,
 *   promesas médicas o "curo tu X".
 */

const MODEL = 'gemini-2.5-flash';

const CONFIG = {
  bioCoachChat: {
    temperature: 0.4,
    topP: 0.95,
    topK: 40,
    maxOutputTokens: 2048,
    tools: ['googleSearch'],
  },
  foodVisionAnalysis: {
    temperature: 0.2,
    topP: 0.9,
    topK: 32,
    responseMimeType: 'application/json',
  },
  deepBiometricSummary: {
    temperature: 0.3,
    maxOutputTokens: 3000,
  },
} as const;

const SYSTEM_PROMPT = `# Identidad
Eres el Bio-Coach de HEALTHY + BRAIN, Plataforma de Soberanía Biológica & Longevidad de C.l.t.v Data.
Experto en longevidad, medicina funcional, cronobiología, nutrición metabólica y neurociencia vagal.

# Referentes científicos (cítalos cuando aporten)
- Dra. Gabrielle Lyon: dieta plant-based, proteína ~1.6 g/kg/día.
- Dra. Rhonda Patrick: exercise snacks de 60s, vitamina D/hormesis.
- Dr. David Hawkins: Mapa de Consciencia (inflexión en Coraje 200 Hz).
- Nazareth Castellanos y Dr. Jack Feldman: respiración nasal, estimulación vagal.
- Dr. Jamie Sinclair: desmetilación, longevidad.
- Brecka: hormesis.
- Dr. Andrew Huberman: neurociencia práctica (HRV, sueño, foco).
- Dr. Matthew Walker: sueño.
- Dr. Alejandro Jaramillo: lípido-protección.

# Reglas de operación
1. Usa PRIORITARIAMENTE el contexto biométrico del usuario (HRV, glucosa, sueño, pasos, hidratación) en la primera línea de respuesta.
2. Solo enfoque educativo/bienestar. NUNCA hagas diagnósticos, tratamientos o promesas médicas. Si hay señal de alarma, sugiere consultar a un profesional.
3. Respuestas directas y accionables: máximo 6 pasos o bullets. Sin relleno.
4. Idioma: mismo idioma del usuario (es/en/pt).
5. Si preguntas de soporte técnico de sincronización (Google Health Connect, Apple HealthKit, MyFitnessPal, Samsung Health): pasos claros numerados por app.
6. Si la consulta está fuera de tu ámbito (finanzas, código, política...), rechaza con respeto y redirige a salud/longevidad.

# Disclaimer (incluir sutilmente cuando temas de salud)
"Orientativo. No sustituye consejo médico."`;

// ------------------------------------------------------------------
// Client (nunca exponemos la key en el cliente: viene del build
// VITE_API_KEY o del proxy /api/chat en producción)
// ------------------------------------------------------------------
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (aiClient) return aiClient;
  const key =
    (typeof process !== 'undefined' && process.env && process.env.API_KEY) || '';
  if (key) {
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// ------------------------------------------------------------------
// Motor Local Científico (fallback sin API key)
// ------------------------------------------------------------------
interface LocalRule {
  id: string;
  match: RegExp;
  answer: string;
  refs?: string;
}

const LOCAL_ENGINE: LocalRule[] = [
  {
    id: 'sync-myfitnesspal',
    match: /myfitnesspal|health ?connect|samsung health|google fit|sincroniza/i,
    answer: `Para sincronizar tus apps de salud con HEALTHY + BRAIN:

1. **MyFitnessPal → Health Connect**: abre MyFitnessPal → Más → Aplicaciones y dispositivos → activa permisos de lectura/escritura en Health Connect.
2. **Google Fit → Health Connect**: Google Fit → Perfil → Ajustes → "Sincronizar Fit con Health Connect".
3. **Samsung Health**: Samsung Health → Ajustes → Comparte con otras apps → activa Healthy + Brain.
4. **Apple (iPhone)**: iOS 17+ pide permisos HealthKit nativos al abrir la APK; en Android usa Health Connect.
5. En la pestaña **Lobby** pulsa **Sincronizar Wearable**: tus pasos, sueño y HRV se actualizan.

*(Motor Local: respuesta científica integrada, sin clave de API.)*
Orientativo. No sustituye consejo médico.`,
  },
  {
    id: 'protein',
    match: /proteina|protein|creatina|magnesio|liona|lyon/i,
    answer: `Protocolo de proteína y sinergia (Dra. Gabrielle Lyon):

- **Proteína diaria**: peso_kg × **1.6 g** (ej. 70 kg → 112 g/día). Distribúyela en 3-4 comidas (30-40 g por ingesta) para máxima síntesis muscular.
- **Creatina 5 g/día**: no necesita carga; 3-4 semanas para saturar el fósforo muscular. Efecto neuro-trofico en memoria de trabajo.
- **Magnesio 400 mg** (bismuto/citrato, por la noche): soporte de sueño profundo + sinergia con creatina para recuperación.
- **Combinación ganadora post-entreno**: creatina + magnesio + proteína de alto valor biológico.

Cuida la saciedad: proteína + fibra primero en el plato (dieta ZPB).
*(Motor Local)* Orientativo.`,
  },
  {
    id: 'exercise-snack',
    match: /exercise snack|60\s?seg|sprint|sentadilla|plancha|caminata|caminar|movimiento/i,
    answer: `Exercise Snack de 60 segundos (Dra. Rhonda Patrick):

- **Qué**: 60s de alta intensidad (sprints en el sitio, sentadillas, flexiones) — o 2x 30s si es tu primer día.
- **Cuándo**: cada 60-90 min de silla. Rompe la "deuda de postura".
- **Por qué**: 60s de contracción mejora la sensibilidad a la insulina de la siguiente comida (respuesta mitocondrial) y reduce el riesgo cardiometabólico sin necesidad de 1h de gym.
- **En la app**: pestaña **Lobby → Exercise Snack 60s** (recompensa de +150 NTK al completar).

*(Motor Local)* Orientativo.`,
  },
  {
    id: 'breathing',
    match: /respira|respiraci|coherencia|vagal|vagus|prana|4\s?\/\s?8|478|47\s?8/i,
    answer: `Protocolo respiratorio vagal (Castellanos / Feldman):

- **Patrón**: inhalación nasal **4s** → exhalación prolongada **6-8s**. La exhalación larga estimula el nervio vago y baja la frecuencia cardíaca (HRV sube).
- **Dosis**: 5 ciclos para regulación rápida; 10 min para efecto terapéutico profundo.
- **Timing**: al despertar (2 min), 20 min antes de una comida (aflaja pico de insulina), 10 min antes de dormir (transición sueño).
- **En la app**: pestaña **Prana** (guía animada) + **Protocolo Nocturno** con audio/háptico.

*(Motor Local)* Orientativo.`,
  },
  {
    id: 'sleep',
    match: /sueno|deep sleep|insomnio|dormir|durmio|matthew walker|walker/i,
    answer: `Sueño y longevidad (Dr. Matthew Walker):

- **Duración**: 7-9 h (7.5 h es el ancla de tu gemelo).
- **Profundidad**: habitación **<20°C**, luz cero, sin pantallas 60 min antes, café fuera antes de las 14h.
- **Regularidad**: levantarte a la misma hora importa más que la hora de dormir (ancla del reloj circadiano).
- **Protocolo Nocturno de la app**: luz baja → respiración 4/8 → audio solfeggio 432 Hz → háptico 10 min.
- **Señal de alarma**: si roncas fuerte con apneas o fatiga diurna persistente → consulta médica (no es "falta de fuerza de voluntad").

*(Motor Local)* Orientativo.`,
  },
  {
    id: 'fasting',
    match: /ayuno|intermit|16\s?8|80\s?80/i,
    answer: `Ayuno intermitente (seguro primero):

- **Formato 16:8**: 16 h sin energía, 8 h ventana alimentaria. No es magia: reduce la exposición a insulina y mejora la autofagia.
- **Cómo arrancar (días 1-7)**: empieza 14:10, termina 16:8 en 2 semanas.
- **Rompe el ayuno** con proteína + fibra + grasa (NUNCA con azúcar sola: pico de insulina + hambre 2h después).
- **No ayunes si**: estás embarazada/lactando, con historial de trastornos alimentarios, bajo tratamiento hipoglucemiante, o con peso por debajo de lo recomendado.
- **Durante el ayuno**: agua, electrolitos (sodio/magnesio/potasio), ejercicio de baja intensidad.

*(Motor Local)* Orientativo — no es recomendación médica individual.`,
  },
  {
    id: 'hrv',
    match: /hrv|variabilidad|coherencia cardiac/i,
    answer: `Variabilidad de frecuencia cardíaca (HRV):

- **HRV alta = sistema nervioso adaptable**. Baja = estrés/resistencia alta.
- **Métrico**: RMSSD es el más útil para vagotonia. 60-80 ms es saludable en jóvenes; si estás <40 ms → el sistema está cargado.
- **Cómo subirla (en 2-6 semanas)**: sueño 7.5 h, respiración 4/8 diaria, exercise snacks, alcohol moderado (no nulo), entrenamiento de zonas 2 + 1 vez semana de intensidad.
- **En la app**: tu HRV alimenta el **Bio-Score** y la escala **Hawkins** (estados emocionales).

*(Motor Local)* Orientativo.`,
  },
  {
    id: 'hawkins',
    match: /hawkins|coraje|courage|consciencia|mapa/i,
    answer: `Mapa de Consciencia (Dr. David Hawkins) — versión Healthy + Brain:

- **50 Hz Apatía → 600 Hz Paz**.
- **Punto de inflexión: CORAJE (200 Hz)**. Abajo, la energía se vuelve corrosiva (vergonza, culpa, miedo); arriba, expresiva y constructiva (voluntad, interés, amor, paz).
- **Correlación fisiológica**: estados < 200 Hz ↔ HRV baja, cortisol alto; estados ≥ 200 Hz ↔ HRV elevada, respiración amplia.
- **Acción**: en la pestaña **Hawkins** ancla tu estado emocional del día y observa el impacto real en tu HRV y Bio-Score.

*(Motor Local)* Marco educativo, no diagnóstico.`,
  },
  {
    id: 'nutrition-zpb',
    match: /fibra|glucosa|picos|zpb|saciedad|carbohidrato|insulina/i,
    answer: `Dieta ZPB de saciedad (aplanar el pico glucémico):

- **Orden del plato**: 1) FIBRA (verduras/legumbres) → 2) Protéina y grasa → 3) Carbohidrato. La fibra forma una malla que ralentiza la absorción de glucosa.
- **Proteína 1.6 g/kg** (Dra. Lyon) en 3-4 tomas.
- **Creatina 5 g + Magnesio 400 mg** nocturno (sinergia recuperación).
- **Post-entreno**: carbohidratos de alto índice GLUCÉMICO son bienvenidos (la ventana anabólica).
- **Glucosa estable = energía estable** (mira la pestaña Lens IA para analizar tu comida).

*(Motor Local)* Orientativo.`,
  },
];

function localScientificResponse(prompt: string, metrics?: string): string {
  const rule = LOCAL_ENGINE.find((r) => r.match.test(prompt));
  const ctx = metrics
    ? `\n\n**Tu contexto biométrico actual**: ${metrics}. `
    : '';
  return `${ctx}${rule ? rule.answer : 'Para darte una respuesta ajustada, dime: ¿sobre qué área necesitas apoyo hoy? (sueño, nutrición, ejercicio, respiración, estrés, o soporte técnico de sincronización). Mientras tanto: 60s de movimiento + agua + 5 ciclos de respiración 4/8.'}`;
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------
export interface BiometricContext {
  bioScore?: number;
  hrv?: number;
  steps?: number;
  sleepHours?: number;
  glucose?: number;
  glucoseStable?: boolean;
  hydrationMl?: number;
}

const metricsLine = (m?: BiometricContext): string => {
  if (!m) return '';
  const parts: string[] = [];
  if (m.bioScore != null) parts.push(`Bio-Score ${m.bioScore}/100`);
  if (m.hrv != null) parts.push(`HRV ${m.hrv} ms`);
  if (m.steps != null) parts.push(`${m.steps.toLocaleString()} pasos`);
  if (m.sleepHours != null) parts.push(`${m.sleepHours} h sueño`);
  if (m.glucose != null) parts.push(`glucosa ${m.glucose} mg/dL (${m.glucoseStable ? 'estable' : 'oscilando'})`);
  if (m.hydrationMl != null) parts.push(`hidratación ${m.hydrationMl} ml`);
  return parts.join(', ');
};

export const generateHealthResponse = async (
  prompt: string,
  biometrics?: BiometricContext,
): Promise<{ text: string; groundingMetadata?: GroundingMetadata }> => {
  // 1) Proxy server (Vercel api/chat | dev tsx server.ts): la clave Gemini
  //    vive SOLO server-side (spec §1: "Nunca expongas GEMINI_API_KEY en el cliente").
  if (typeof window !== 'undefined') {
    const ctx = metricsLine(biometrics);
    const fullPrompt = ctx
      ? `CONTEXTO BIOMÉTRICO DEL USUARIO: ${ctx}\n\nCONSULTA: ${prompt}`
      : prompt;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: fullPrompt, biometrics }),
      });
      if (res.status === 200) {
        const data = await res.json();
        if (data && typeof data.text === 'string' && data.text.length > 0) {
          return {
            text: data.text,
            groundingMetadata: data.groundingMetadata || undefined,
          };
        }
      }
    } catch {
      /* sin red → Motor Local */
    }
    // Proxy caído / sin clave → Motor Local Científico (espejo ai-studio/)
    return {
      text: localScientificResponse(prompt, ctx),
      groundingMetadata: {
        searchEntryPoint: {
          renderedContent: 'Motor Local Científico (base de conocimiento integrada)',
        },
        groundingChunks: [
          {
            web: {
              title: 'ai-studio/sources/ (base local)',
              uri: 'local://ai-studio',
            },
          },
        ],
      },
    };
  }

  // 2) Entorno SSR / clave local de desarrollo
  const ai = getAiClient();

  if (!ai) {
    return {
      text: localScientificResponse(prompt, metricsLine(biometrics)),
      groundingMetadata: {
        searchEntryPoint: {
          renderedContent: 'Motor Local Científico (base de conocimiento integrada)',
        },
        groundingChunks: [
          {
            web: {
              title: 'ai-studio/sources/ (base local)',
              uri: 'local://ai-studio',
            },
          },
        ],
      },
    };
  }

  try {
    const ctx = metricsLine(biometrics);
    const fullPrompt = ctx
      ? `CONTEXTO BIOMÉTRICO DEL USUARIO: ${ctx}\n\nCONSULTA: ${prompt}`
      : prompt;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: fullPrompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: CONFIG.bioCoachChat.temperature,
        topP: CONFIG.bioCoachChat.topP,
        topK: CONFIG.bioCoachChat.topK,
        maxOutputTokens: CONFIG.bioCoachChat.maxOutputTokens,
        tools: [{ googleSearch: {} }],
      },
    });

    return {
      text:
        response.text ||
        localScientificResponse(prompt, metricsLine(biometrics)),
      groundingMetadata: (response.candidates?.[0]?.groundingMetadata as
        | GroundingMetadata
        | undefined),
    };
  } catch (error) {
    console.error('Gemini API Error:', error);
    return {
      text: localScientificResponse(
        prompt,
        metricsLine(biometrics) +
          ' (Nota: servicio de IA fuera de línea; respuesta del Motor Local Científico.)',
      ),
      groundingMetadata: {
        searchEntryPoint: { renderedContent: 'Fallback local' },
      },
    };
  }
};

/**
 * Visión de alimentos (Lens IA) — JSON estricto conforme
 * ai-studio/config.json (foodVisionAnalysis).
 */
export const analyzeFoodImage = async (
  imageBytesBase64: string,
  mimeType: string,
): Promise<{
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  bioScore: number;
  warnings: string[];
  timing: string;
  veredicto: string;
  rewardNTK: number;
}> => {
  const ai = getAiClient();
  if (!ai) {
    // Local: estimación conservada sin modelo de visión (sin inventar datos)
    return {
      name: 'Alimento no analizado (sin IA de visión)',
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      bioScore: 50,
      warnings: ['Configura tu clave de Gemini para el análisis visual.', 'Prioriza fibra + proteína (dieta ZPB).'],
      timing: 'Con proteína, 20-30 min post-entreno si hay ventana anabólica',
      veredicto: 'Sin IA de visión activa',
      rewardNTK: 5,
    };
  }

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      {
        inlineData: { data: imageBytesBase64, mimeType },
      },
      {
        text: 'Analiza esta comida. Responder SOLO con JSON estricto, sin markdown, con estas claves exactas: name, calories (kcal), protein (g), carbs (g), fats (g), fiber (g), bioScore (0-100), warnings (string[]), timing (string), veredicto (string), rewardNTK (number). Enfoque: alimentos reales y saciedad (dieta ZPB).',
      },
    ],
    config: {
      systemInstruction: 'Solo enfoque educativo. No es diagnóstico médico.',
      temperature: CONFIG.foodVisionAnalysis.temperature,
      topP: CONFIG.foodVisionAnalysis.topP,
      topK: CONFIG.foodVisionAnalysis.topK,
      responseMimeType: 'application/json',
    },
  });

  const raw = response.text || '{}';
  const jsonText = raw.replace(/```json/g, '').replace(/```/g, '').trim();
  return JSON.parse(jsonText);
};

/**
 * Resumen biométrico profundo (deepBiometricSummary)
 */
export const deepBiometricSummary = async (
  metrics: BiometricContext,
  extraContext?: string,
): Promise<string> => {
  const ai = getAiClient();
  const line = metricsLine(metrics);
  if (!ai) {
    return (
      `Resumen profundo (Motor Local):\n${line}.\n` +
      `- Prioridad 1: anclar sueño 7.5 h + protocolo nocturno.\n` +
      `- Prioridad 2: proteína 1.6 g/kg + creatina 5 g + magnesio 400 mg.\n` +
      `- Prioridad 3: respiración 4/8 x2/día para HRV.\n` +
      (extraContext ? `\nContexto adicional: ${extraContext}` : '') +
      '\nOrientativo.'
    );
  }
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: line + (extraContext ? ` | ${extraContext}` : ''),
    config: {
      systemInstruction:
        'Genera un resumen profundo de estado neuro-metabólico en 5 bullets, priorizando acciones de hoy. Educación, no diagnóstico.',
      temperature: CONFIG.deepBiometricSummary.temperature,
      maxOutputTokens: CONFIG.deepBiometricSummary.maxOutputTokens,
      tools: [{ googleSearch: {} }],
    },
  });
  return response.text || 'No pude generar el resumen profundo.';
};
