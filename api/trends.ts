/**
 * HEALTHY + BRAIN — Vercel Serverless Function: GET /api/trends
 * Misma data del motor de World Monitor (misma schema del fallback
 * offline de WorldMonitorTab). Costo: $0 (Vercel Hobby, funciones
 * serverless incluidas).
 *
 * Nota: la data va inline (no importa ../data/trends) porque el runtime
 * ESM de Vercel no resolvía el módulo fuera de /var/task/api.
 */
const TRENDS = [
  {
    key: 'hrv',
    label: 'HRV',
    unit: 'ms',
    points: [
      { label: 'Lun', value: 52 },
      { label: 'Mar', value: 55 },
      { label: 'Mié', value: 58 },
      { label: 'Jue', value: 54 },
      { label: 'Vie', value: 61 },
      { label: 'Sáb', value: 66 },
      { label: 'Dom', value: 70 },
    ],
  },
  {
    key: 'sleep',
    label: 'Sueño',
    unit: 'h',
    points: [
      { label: 'Lun', value: 6.4 },
      { label: 'Mar', value: 7.1 },
      { label: 'Mié', value: 6.8 },
      { label: 'Jue', value: 7.5 },
      { label: 'Vie', value: 8.2 },
      { label: 'Sáb', value: 8.6 },
      { label: 'Dom', value: 7.9 },
    ],
  },
  {
    key: 'steps',
    label: 'Pasos',
    unit: 'k',
    points: [
      { label: 'Lun', value: 5.2 },
      { label: 'Mar', value: 6.8 },
      { label: 'Mié', value: 7.4 },
      { label: 'Jue', value: 4.9 },
      { label: 'Vie', value: 6.1 },
      { label: 'Sáb', value: 10.4 },
      { label: 'Dom', value: 8.7 },
    ],
  },
];

export default function trends(req: unknown, res: any) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json({
    source: 'healthy-brain-vercel',
    generatedAt: new Date().toISOString(),
    trends: TRENDS,
    series: TRENDS,
  });
}
