/**
 * HEALTHY + BRAIN — Vercel Serverless Function: GET /api/trends
 * Místa la data del motor de World Monitor (misma schema del fallback
 * offline de WorldMonitorTab). Costo: $0 (Vercel Hobby, funciones
 * serverless incluidas).
 */
import { TRENDS } from '../data/trends';

export default function trends(req: unknown, res: any) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json({
    source: 'healthy-brain-vercel',
    generatedAt: new Date().toISOString(),
    trends: TRENDS,
  });
}
