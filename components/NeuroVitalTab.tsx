import React, { useMemo } from 'react';
import {
  Brain,
  Activity,
  Moon,
  Coffee,
  Droplet,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { BioMetrics } from '../types';

/**
 * NeuroVitalTab — estado neuro-metabólico (prompt §2.6 + §6).
 * Visualización del estado neuro-metabólico: glucógeno, enfoque
 * cognitivo, sueño profundo y resumen cognitivo generado a partir
 * del contexto biométrico del usuario.
 */

export interface NeuroVitalTabProps {
  metrics: BioMetrics;
  onAddTokens: (amount: number, reason: string) => void;
  locked?: boolean;
}

interface VitalMeter {
  id: string;
  label: string;
  icon: React.ElementType;
  pct: number;
  note: string;
  tone: 'good' | 'warn' | 'bad';
}

export const NeuroVitalTab: React.FC<NeuroVitalTabProps> = ({
  metrics,
  onAddTokens,
  locked = false,
}) => {
  const meters: VitalMeter[] = useMemo(() => {
    const glycogen = Math.max(
      5,
      Math.min(100, Math.round(metrics.bioScore * 0.7 + metrics.steps / 200)),
    );
    const focus = Math.max(
      5,
      Math.min(100, Math.round(metrics.hrv * 0.9 + (metrics.glucoseStable ? 10 : -8))),
    );
    const deepSleep = Math.max(
      5,
      Math.min(100, Math.round(metrics.sleepHours * 12)),
    );

    const tone = (v: number): 'good' | 'warn' | 'bad' =>
      v >= 65 ? 'good' : v >= 40 ? 'warn' : 'bad';

    return [
      {
        id: 'glycogen',
        label: 'Glucógeno cerebral',
        icon: Coffee,
        pct: glycogen,
        tone: tone(glycogen),
        note:
          glycogen >= 65
            ? 'Reservas de glucosa cerebral bien cargadas. Ventana óptima para trabajo profundo.'
            : glycogen >= 40
              ? 'Reservas moderadas. Prioriza proteína + creatina 5 g y evita picos glucémicos.'
              : 'Reservas bajas. Anticipa fatiga mental: carbohidratos post-entreno y hidratación.',
      },
      {
        id: 'focus',
        label: 'Enfoque cognitivo',
        icon: Brain,
        pct: focus,
        tone: tone(focus),
        note:
          metrics.glucoseStable
            ? 'Glucosa estable → atención sostenida disponible.'
            : 'Oscilación glucémica activa: espera 20-30 min tras comer antes de sesiones de foco.',
      },
      {
        id: 'deep',
        label: 'Sueño profundo',
        icon: Moon,
        pct: deepSleep,
        tone: tone(deepSleep),
        note:
          metrics.sleepHours >= 7.5
            ? 'Duración sólida. Optimiza la fase profunda con habitación <20°C y luz fuera.'
            : 'Déficit de sueño acumulado. El protocolo nocturno (Walker + haptics) es prioritario hoy.',
      },
      {
        id: 'hydr',
        label: 'Hidratación',
        icon: Droplet,
        pct: Math.max(5, Math.min(100, Math.round(metrics.hydrationMl / 20))),
        tone: metrics.hydrationMl >= 1500 ? 'good' : 'warn',
        note:
          metrics.hydrationMl >= 1500
            ? 'Líquidos en rango. Mantén ritmo de 400-500 ml cada 2-3 h.'
            : 'Carga de agua insuficiente para el peso corporal estimado (+400 ml sugerido).',
      },
    ];
  }, [metrics]);

  // Resumen cognitivo generado localmente (fallback sin IA)
  const summary = useMemo(() => {
    const parts: string[] = [];
    if (metrics.glucoseStable) {
      parts.push('Tu glucosa está estable: el cerebro tiene combustible limpio.');
    } else {
      parts.push(
        'Glucosa con oscilación: usa fibra al inicio del plato para aplanar el pico.',
      );
    }
    if (metrics.sleepHours >= 7.5) {
      parts.push('Sueño duradero; prioriza ahora la profundidad (protocolo nocturno).');
    } else {
      parts.push('Sueño corto: la deuda de sueño está taxando memoria y HRV.');
    }
    if (typeof window !== 'undefined') {
      const streak = parseInt(localStorage.getItem('hb_streak') || '0', 10);
      if (streak > 0) {
        parts.push(`Racha activa de ${streak} días: protégelos con Streak Shield.`);
      }
    }
    if (parts.length === 0) {
      parts.push('Sincroniza tu wearable para armar este resumen con tus datos reales.');
    }
    return parts.join(' ');
  }, [metrics]);

  if (locked) {
    return (
      <div className="rounded-3xl border border-bio-orange/30 bg-bio-orange/5 p-8 text-center space-y-3">
        <AlertTriangle className="w-10 h-10 text-bio-orange mx-auto" />
        <h3 className="text-lg font-black uppercase text-white">
          Récord histórico en pausa
        </h3>
        <p className="text-xs text-gray-400 leading-relaxed max-w-sm mx-auto">
          Tu prueba free terminó. El Gemelo Neuro-Vital conserva todos tus
          datos: renueva tu membresía para recuperar el acceso al historial y
          al progreso biométrico completo.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="relative overflow-hidden rounded-3xl p-6 bg-glass-noir border border-white/10 backdrop-blur-xl">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-neuro-blue/10 rounded-full blur-3xl pointer-events-none" />
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-neuro-blue/15 border border-neuro-blue/30 text-neuro-blue text-[9px] font-black uppercase tracking-widest mb-3">
          <Activity className="w-3 h-3" /> Gemelo Digital Neuro-Metabólico
        </span>
        <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">
          NeuroVital 2026
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed font-medium mt-2">
          Estado neuro-metabólico: glucógeno, enfoque cognitivo, sueño profundo
          e hidratación — sintetizados de tu contexto biométrico en vivo.
        </p>
      </div>

      {/* Meters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {meters.map((m) => {
          const toneClass =
            m.tone === 'good'
              ? 'text-bio-green'
              : m.tone === 'warn'
                ? 'text-bio-orange'
                : 'text-red-400';
          const barClass =
            m.tone === 'good'
              ? 'bg-bio-green'
              : m.tone === 'warn'
                ? 'bg-bio-orange'
                : 'bg-red-500';
          return (
            <div
              key={m.id}
              className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-300">
                  <m.icon className={`w-4 h-4 ${toneClass}`} />
                  {m.label}
                </span>
                <span className={`text-lg font-black tabular-nums ${toneClass}`}>
                  {m.pct}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-black/40 overflow-hidden">
                <div
                  className={`h-full rounded-full ${barClass} transition-all duration-700`}
                  style={{ width: `${m.pct}%` }}
                />
              </div>
              <p className="text-[10px] text-gray-500 leading-snug">{m.note}</p>
            </div>
          );
        })}
      </div>

      {/* Cognitivo summary */}
      <div className="p-5 rounded-2xl bg-black/30 border border-white/10 space-y-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-bio-green" />
          <h4 className="text-[10px] font-black uppercase tracking-widest text-white">
            Resumen cognitivo (Motor Local)
          </h4>
        </div>
        <p className="text-xs text-gray-300 leading-relaxed">{summary}</p>
        <button
          onClick={() =>
            onAddTokens(15, 'Revisión NeuroVital: análisis del estado neuro-metabólico')
          }
          className="px-3 py-2 rounded-xl bg-neuro-blue/10 border border-neuro-blue/30 text-neuro-blue text-[9px] font-black uppercase tracking-widest hover:bg-neuro-blue/20 transition-all"
        >
          Confirmar revisión (+15 NTK)
        </button>
      </div>

      <p className="text-[9px] text-gray-600 leading-relaxed">
        Estimación educativa orientativa a partir de métricas auto-reportadas y
        wearables. No es diagnóstico médico.
      </p>
    </div>
  );
};

export default NeuroVitalTab;
