/**
 * HEALTHY + BRAIN — Server Express 5 (prompt §1)
 * ------------------------------------------------------------------
 * • Puerto 3000, host 0.0.0.0
 * • `npm run dev`  → tsx server.ts  (vite.middlewares en desarrollo)
 * • `npm run start`→ tsx server.ts --prod (sirve dist/ con Range/Accept-Ranges)
 * • GET  /api/trends  → series World Monitor (HRV/Sueño/Pasos)
 * • POST /api/chat    → proxy seguro a Gemini 2.5 Flash (la clave
 *                       NUNCA se expone en el cliente — spec §1)
 * • Audio: /audio/*.mp3 servido con soporte de byte ranges (send)
 * • /healthy-brain.apk servido desde dist/ (ruta relativa AGENTS.md)
 */
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TRENDS } from './data/trends.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const IS_PROD = process.argv.includes('--prod') || process.env.NODE_ENV === 'production';
const DIST = path.resolve(__dirname, 'dist');

const SYSTEM_PROMPT = `# Identidad
Eres el Bio-Coach de HEALTHY + BRAIN, Plataforma de Soberanía Biológica & Longevidad de C.l.t.v Data.
Experto en longevidad, medicina funcional, cronobiología, nutrición metabólica y neurociencia vagal.

# Referentes científicos (cítalos cuando aporten)
- Dra. Gabrielle Lyon: proteína ~1.6 g/kg/día.
- Dra. Rhonda Patrick: exercise snacks de 60s, hormesis.
- Dr. David Hawkins: Mapa de Consciencia (inflexión en Coraje 200 Hz).
- Nazareth Castellanos y Dr. Jack Feldman: respiración nasal, estimulación vagal.
- Dr. Jamie Sinclair: desmetilación, longevidad.
- Brecka: hormesis.
- Dr. Andrew Huberman: neurociencia práctica (HRV, sueño, foco).
- Dr. Matthew Walker: sueño.
- Dr. Alejandro Jaramillo: lípido-protección.

# Reglas
1. Usa PRIORITARIAMENTE el contexto biométrico del usuario en la primera línea.
2. Solo enfoque educativo/bienestar. NUNCA diagnósticos, tratamientos o promesas médicas.
3. Respuestas directas: máximo 6 pasos/bullets. Sin relleno.
4. Idioma del usuario (es/en/pt).
5. Soporte de sincronización (Google Health Connect, Apple HealthKit, MyFitnessPal, Samsung Health): pasos numerados claros.
6. Fuera de ámbito (finanzas, código, política): rechaza con respeto y redirige a salud/longevidad.
Disclaimer sutil cuando temas de salud: "Orientativo. No sustituye consejo médico."`;

function sendCORS(res: express.Response) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));
  app.use((_req, res, next) => {
    sendCORS(res);
    if (_req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // ------------------------- API -------------------------
  app.get('/api/trends', (_req, res) => {
    res.json({
      source: 'healthy-brain-server',
      generatedAt: new Date().toISOString(),
      trends: TRENDS,
    });
  });

  app.post('/api/chat', async (req, res) => {
    const prompt = String(req.body?.prompt || '').slice(0, 12000);
    if (!prompt) {
      res.status(400).json({ error: 'prompt is required' });
      return;
    }
    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
    if (!apiKey) {
      // Cliente debe usar el Motor Local Científico (espejo ai-studio/)
      res.status(501).json({ local: true, error: 'GEMINI_API_KEY no configurada en el servidor' });
      return;
    }
    try {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });
      const useSearch = process.env.GEMINI_GOOGLE_SEARCH === '1';
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
        config: {
          // Parámetros espejo de ai-studio/config.json (bioCoachChat)
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.4,
          topP: 0.95,
          topK: 40,
          maxOutputTokens: 2048,
          ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
        },
      });
      res.json({
        text: response.text || '',
        groundingMetadata:
          (response.candidates?.[0] as any)?.groundingMetadata ?? null,
      });
    } catch (err) {
      console.error('[api/chat] Gemini error:', err);
      res.status(502).json({ local: true, error: 'Error en Gemini — usa el Motor Local' });
    }
  });

  // ------------------- Estático / proxy -------------------
  if (IS_PROD) {
    // dist/ — `send` soporta `Range` (audio streaming, spec §2)
    app.use(express.static(DIST, { index: 'index.html', fallthrough: true }));
    // Fallback SPA solo para rutas no-archivo (evita romper /audio, /healthy-brain.apk, /api)
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();
      const p = req.originalUrl.split('?')[0];
      if (
        p.startsWith('/api') ||
        p.startsWith('/audio') ||
        p.startsWith('/js') ||
        /\.apk$|\.json$|\.js$|\.css$|\.png$|\.svg$|\.mp3$/.test(p)
      ) {
        return next();
      }
      res.sendFile(path.join(DIST, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true, port: PORT, host: HOST },
      appType: 'custom',
    });
    // Re-sirve la API también en dev (vite.middlewares no la conoce)
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(
      `✅ HEALTHY + BRAIN server [${IS_PROD ? 'PROD' : 'DEV'}] → http://${HOST}:${PORT}`,
    );
    console.log(`   GET  /api/trends → series World Monitor`);
    console.log(`   POST /api/chat   → proxy Gemini (clave server-side)`);
    console.log(`   /audio/*.mp3     → streaming con Range`);
  });
}

startServer().catch((err) => {
  console.error('❌ Fatal al iniciar el server:', err);
  process.exit(1);
});
