/**
 * HEALTHY + BRAIN — Series de tendencias para World Monitor.
 * Misma schema que el fallback offline de WorldMonitorTab
 * (GET /api/trends → `{ trends: TrendSeries[] }`).
 */
export interface TrendPoint {
  label: string;
  value: number;
}

export interface TrendSeries {
  key: string;
  label: string;
  unit: string;
  points: TrendPoint[];
}

const WEEK = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const;

export const TRENDS: TrendSeries[] = [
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

export const WEEK_LABELS = WEEK;
