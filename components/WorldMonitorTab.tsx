import React, { useEffect, useMemo, useState } from 'react';
import {
  Globe2,
  Sunrise,
  Wind,
  Users,
  Activity,
  RefreshCw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { BioMetrics } from '../types';
import { AppleHealthDashboard } from './AppleHealthDashboard';
import { GoogleHealthConnectDashboard } from './GoogleHealthConnectDashboard';

/**
 * WorldMonitorTab — contexto global de salud (prompt §6 "World Monitor").
 * Señales ambientales (luz UV, aire, ritmo social) + tendencias
 * biométricas servidas por /api/trends (server) con fallback offline
 * local. Incluye dashboards de sincronización nativa (Apple Health /
 * Google Health Connect).
 */

export interface WorldMonitorTabProps {
  metrics: BioMetrics;
  onAddTokens: (amount: number, reason: string) => void;
}

interface TrendPoint {
  label: string;
  value: number;
}
interface TrendSeries {
  key: string;
  label: string;
  unit: string;
  points: TrendPoint[];
}

// Fallback offline (igual esquema que /api/trends del servidor)
const OFFLINE_TRENDS: TrendSeries[] = [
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

const WORLD_SIGNALS = [
  {
    id: 'uv',
    icon: Sunrise,
    label: 'Ciclo circadiano',
    value: 'Fase diurna activa',
    hint: 'Luz solar 10 min al despertar ancla el reloj biológico (cortisol/HRV).',
    status: 'good' as const,
  },
  {
    id: 'air',
    icon: Wind,
    label: 'Calidad de aire (IA)',
    value: 'Buena para training',
    hint: 'Ventila la habitación antes del entrenamiento indoor (>20 ppm CO2 = caída de foco).',
    status: 'good' as const,
  },
  {
    id: 'social',
    icon: Users,
    label: 'Efecto comunidad',
    value: 'Squads activos: 7d',
    hint: 'Reto de 7 días en curso: la comunidad multiplica la retención ~3x.',
    status: 'warn' as const,
  },
];

export const WorldMonitorTab: React.FC<WorldMonitorTabProps> = ({
  metrics,
  onAddTokens,
}) => {
  const [online, setOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [trends, setTrends] = useState<TrendSeries[]>(OFFLINE_TRENDS);
  const [fetched, setFetched] = useState(false);

  const loadTrends = async () => {
    setFetched(false);
    try {
      const res = await window.fetch('/api/trends');
      if (!res.ok) throw new Error(`http ${res.status}`);
      const data: { series?: TrendSeries[] } = await res.json();
      if (data.series) setTrends(data.series);
      setOnline(true);
      onAddTokens(10, 'World Monitor: sincronización de tendencias global');
    } catch {
      setOnline(false);
      setTrends(OFFLINE_TRENDS);
    } finally {
      setFetched(true);
    }
  };

  useEffect(() => {
    void loadTrends();
    const re = () => setOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
    window.addEventListener('online', re);
    window.addEventListener('offline', re);
    return () => {
      window.removeEventListener('online', re);
      window.removeEventListener('offline', re);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const maxFor = (s: TrendSeries) =>
    s.points.reduce((m, p) => Math.max(m, p.value), 0) || 1;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="relative overflow-hidden rounded-3xl p-6 bg-glass-noir border border-white/10 backdrop-blur-xl flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-bio-green/15 border border-bio-green/30 text-bio-green text-[9px] font-black uppercase tracking-widest mb-3">
            <Globe2 className="w-3 h-3" /> World Monitor
          </span>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">
            Contexto Global + Bio
          </h2>
          <p className="text-xs text-gray-400 leading-relaxed font-medium mt-2 max-w-md">
            Señales ambientales y tus tendencias biométricas de 7 días servidas
            por el motor <code className="text-bio-orange">/api/trends</code>.
          </p>
        </div>
        <button
          onClick={() => void loadTrends()}
          disabled={!fetched}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 text-[9px] font-black uppercase tracking-widest hover:bg-white/10 disabled:opacity-50 flex-shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${fetched ? '' : 'animate-spin'}`} />
          {fetched ? 'Actualizar' : 'Cargando'}
        </button>
      </div>

      {/* Online status */}
      <div
        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-[10px] font-black uppercase tracking-widest ${
          online
            ? 'bg-bio-green/5 border-bio-green/25 text-bio-green'
            : 'bg-bio-orange/5 border-bio-orange/25 text-bio-orange'
        }`}
      >
        {online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
        {online
          ? 'Conectado al motor de tendencias'
          : 'Sin red — usando fallback local del World Monitor'}
      </div>

      {/* World signals */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {WORLD_SIGNALS.map((s) => (
          <div
            key={s.id}
            className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2"
          >
            <div className="flex items-center gap-2">
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  s.status === 'good'
                    ? 'bg-bio-green/10 text-bio-green'
                    : 'bg-bio-orange/10 text-bio-orange'
                }`}
              >
                <s.icon className="w-3.5 h-3.5" />
              </span>
              <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">
                {s.label}
              </span>
            </div>
            <p className="text-xs font-black text-white">{s.value}</p>
            <p className="text-[9px] text-gray-500 leading-snug">{s.hint}</p>
          </div>
        ))}
      </div>

      {/* Trends */}
      <div className="space-y-4">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 flex items-center gap-1.5 px-1">
          <Activity className="w-3.5 h-3.5 text-neuro-blue" /> Tendencias biométricas 7d
        </h3>
        {trends.map((s) => (
          <div key={s.key} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-white">
                {s.label}{' '}
                <span className="text-gray-500">({s.unit})</span>
              </span>
              <span className="text-[9px] font-black text-neuro-blue">
                Promedio {Math.round(s.points.reduce((a, p) => a + p.value, 0) / Math.max(1, s.points.length))} {s.unit}
              </span>
            </div>
            <div className="flex items-end gap-2 h-24">
              {s.points.map((p) => {
                const h = Math.max(8, Math.round((p.value / maxFor(s)) * 100));
                return (
                  <div key={p.label} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-neuro-blue/20 to-neuro-blue/70 transition-all duration-700"
                      style={{ height: `${h}%` }}
                      title={`${p.label}: ${p.value} ${s.unit}`}
                    />
                    <span className="text-[8px] font-black uppercase text-gray-600">
                      {p.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Snapshot actual */}
        <div className="p-4 rounded-2xl bg-black/30 border border-white/5 flex flex-wrap gap-x-8 gap-y-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
          <span>HRV {metrics.hrv} ms</span>
          <span>Bio-Score {metrics.bioScore}/100</span>
          <span>Pasos {metrics.steps.toLocaleString()}</span>
          <span>Sueño {metrics.sleepHours} h</span>
          <span>Glucosa {metrics.glucose} mg/dL</span>
        </div>
      </div>

      {/* Native sync dashboards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AppleHealthDashboard
          lastSync={metrics.sunSync ? 'hoy 07:42' : 'ayer 21:15'}
          onConnect={() =>
            onAddTokens(20, 'Apple Health: intento de sincronización HealthKit')
          }
        />
        <GoogleHealthConnectDashboard
          lastSync={metrics.sunSync ? 'hoy 07:44' : 'hace 2h'}
          onConnect={() =>
            onAddTokens(20, 'Google Health Connect: intento de sincronización')
          }
        />
      </div>
    </div>
  );
};

export default WorldMonitorTab;
