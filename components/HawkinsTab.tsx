import React, { useMemo, useState } from 'react';
import { Flame, Brain, HeartPulse, ArrowUp, ArrowDown } from 'lucide-react';
import { BioMetrics } from '../types';

/**
 * HawkinsTab — Mapeo Somático: Mapa de Consciencia del Dr. David Hawkins
 * (prompt §2.3). Selector interactivo 50 Hz Apatía → 600 Hz Paz, con
 * impacto DINÁMICO en HRV y Bio-Score. Punto de inflexión:
 * **Coraje (200 Hz)** — umbral entre emociones destructivas (hacia
 * adentro) y constructivas (hacia afuera).
 *
 * Correlación neurofisiológica: estados < 200 Hz se asocian con
 * activación simpática/dysregulación y HRV baja; estados ≥ 200 Hz con
 * predominancia parasimpática (activación vagal) y HRV elevada.
 */

export interface HawkinsLevel {
  hz: number;
  name: string;
  quality: 'destructive' | 'constructive';
  hrvDelta: number; // delta pts de HRV aplicada
  bioDelta: number; // delta pts de Bio-Score aplicada
  ntk: number; // recompensa por anclar el estado
  blurb: string;
}

const SCALE: HawkinsLevel[] = [
  { hz: 50, name: 'Apatía', quality: 'destructive', hrvDelta: -12, bioDelta: -4, ntk: 5, blurb: 'Ningún deseo de participar. El cuerpo se apaga; HRV cae por flatness simpática.' },
  { hz: 75, name: 'Vergüenza', quality: 'destructive', hrvDelta: -10, bioDelta: -3, ntk: 5, blurb: 'Sentimiento de defecto propio. Cortisol de fondo, sueño fragmentado.' },
  { hz: 100, name: 'Culpa', quality: 'destructive', hrvDelta: -9, bioDelta: -3, ntk: 5, blurb: 'Carga retroactiva. La rumiación consume glucógeno cerebral.' },
  { hz: 125, name: 'Miedo', quality: 'destructive', hrvDelta: -8, bioDelta: -2, ntk: 5, blurb: 'Activación simpática pura. HRV baja, foco estriado en amenaza.' },
  { hz: 150, name: 'Deseo', quality: 'destructive', hrvDelta: -5, bioDelta: -1, ntk: 8, blurb: 'Hambre insatisfecha. Motor de conducta pero coste de cortisol moderado.' },
  { hz: 175, name: 'Orgullo', quality: 'destructive', hrvDelta: -3, bioDelta: 0, ntk: 10, blurb: 'Ego defensivo. Primer paso hacia la autoafirmación sana (cuidado con el enfriamiento).' },
  { hz: 200, name: 'CORAJE', quality: 'constructive', hrvDelta: +6, bioDelta: +2, ntk: 25, blurb: '⚡ PUNTO DE INFLEXIÓN. Aquí la emoción se vuelve energética, no corrosiva.' },
  { hz: 250, name: 'Neutralidad', quality: 'constructive', hrvDelta: +4, bioDelta: +1, ntk: 10, blurb: 'Equilibrio observacional. Ventana ideal para decidir con datos, no con reactividad.' },
  { hz: 310, name: 'Voluntad', quality: 'constructive', hrvDelta: +6, bioDelta: +2, ntk: 15, blurb: 'Dirección con calma. El sistema nervioso apoya el plan en vez de sabotearlo.' },
  { hz: 375, name: 'Interés', quality: 'constructive', hrvDelta: +7, bioDelta: +2, ntk: 15, blurb: 'Curiosidad viva. Dopamina por descubrimiento, no por recompensa.' },
  { hz: 425, name: 'Diligencia', quality: 'constructive', hrvDelta: +8, bioDelta: +3, ntk: 20, blurb: 'Compromiso con el oficio. La práctica diaria deja de ser fricción.' },
  { hz: 500, name: 'Amor', quality: 'constructive', hrvDelta: +10, bioDelta: +3, ntk: 25, blurb: 'Conexión abierta. La presión arterial baja, la respiración se amplía.' },
  { hz: 550, name: 'Alegría', quality: 'constructive', hrvDelta: +12, bioDelta: +4, ntk: 30, blurb: 'Felicidad expresiva. La coherencia cardíaca se vuelve fácil de sostener.' },
  { hz: 600, name: 'PAZ', quality: 'constructive', hrvDelta: +15, bioDelta: +5, ntk: 40, blurb: 'Sereno y anclado. La base sobre la que se entrena el Bio-Score.' },
];

export interface HawkinsTabProps {
  metrics: BioMetrics;
  onUpdateMetrics: (updated: Partial<BioMetrics>) => void;
  onAddTokens: (amount: number, reason: string) => void;
}

export const HawkinsTab: React.FC<HawkinsTabProps> = ({
  metrics,
  onUpdateMetrics,
  onAddTokens,
}) => {
  const [selected, setSelected] = useState<HawkinsLevel>(SCALE[6]); // Coraje por defecto

  const applyLevel = (lvl: HawkinsLevel) => {
    setSelected(lvl);
    onUpdateMetrics({
      hrv: Math.max(10, Math.min(140, metrics.hrv + lvl.hrvDelta)),
      bioScore: Math.max(0, Math.min(100, metrics.bioScore + lvl.bioDelta)),
    });
    onAddTokens(lvl.ntk, `Inclención Hawkins → ${lvl.name} (${lvl.hz} Hz)`);
  };

  const stats = useMemo(
    () => ({
      hrvNow: metrics.hrv,
      scoreNow: metrics.bioScore,
    }),
    [metrics.hrv, metrics.bioScore],
  );

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl p-6 bg-glass-noir border border-white/10 backdrop-blur-xl">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-[9px] font-black uppercase tracking-widest mb-3">
          <Brain className="w-3 h-3" /> Mapeo Somático — Dr. David Hawkins
        </span>
        <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">
          Conciencia & HRV
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed font-medium mt-2">
          Elige tu estado emocional dominante y observa el impacto
          fisiológico correlacionado en tu HRV y Bio-Score. El mapa va de la{' '}
          <span className="text-red-300 font-black">Apatía (50 Hz)</span> a la{' '}
          <span className="text-bio-green font-black">Paz (600 Hz)</span>.
        </p>
      </div>

      {/* Live readout */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
          <p className="text-[9px] font-black uppercase tracking-widest text-gray-500 flex items-center gap-1.5">
            <HeartPulse className="w-3 h-3 text-bio-orange" /> HRV actual
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white tabular-nums">
              {stats.hrvNow}
            </span>
            <span className="text-[10px] text-gray-500 font-black uppercase">
              ms
            </span>
            <span
              className={`text-[9px] font-black uppercase flex items-center gap-0.5 ${
                selected.hrvDelta >= 0 ? 'text-bio-green' : 'text-red-400'
              }`}
            >
              {selected.hrvDelta >= 0 ? (
                <ArrowUp className="w-3 h-3" />
              ) : (
                <ArrowDown className="w-3 h-3" />
              )}
              {selected.hrvDelta >= 0 ? '+' : ''}
              {selected.hrvDelta}
            </span>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
          <p className="text-[9px] font-black uppercase tracking-widest text-gray-500">
            Bio-Score actual
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white tabular-nums">
              {stats.scoreNow}
            </span>
            <span className="text-[10px] text-gray-500 font-black uppercase">
              / 100
            </span>
            <span
              className={`text-[9px] font-black uppercase flex items-center gap-0.5 ${
                selected.bioDelta >= 0 ? 'text-bio-green' : 'text-red-400'
              }`}
            >
              {selected.bioDelta >= 0 ? (
                <ArrowUp className="w-3 h-3" />
              ) : (
                <ArrowDown className="w-3 h-3" />
              )}
              {selected.bioDelta >= 0 ? '+' : ''}
              {selected.bioDelta}
            </span>
          </div>
        </div>
      </div>

      {/* Scale */}
      <div className="space-y-2">
        {SCALE.map((lvl) => {
          const active = selected.hz === lvl.hz;
          const destructive = lvl.quality === 'destructive';
          return (
            <button
              key={lvl.hz}
              onClick={() => applyLevel(lvl)}
              className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border transition-all text-left ${
                active
                  ? destructive
                    ? 'bg-red-500/10 border-red-400/50 shadow-lg shadow-red-500/10'
                    : 'bg-bio-green/10 border-bio-green/50 shadow-lg shadow-bio-green/10'
                  : destructive
                    ? 'bg-white/[0.02] border-white/5 hover:border-red-400/25'
                    : 'bg-white/[0.02] border-white/5 hover:border-bio-green/25'
              }`}
            >
              <div className="w-16 text-right flex-shrink-0">
                <span
                  className={`text-lg font-black tabular-nums ${
                    destructive ? 'text-red-300/80' : 'text-bio-green/90'
                  }`}
                >
                  {lvl.hz}
                </span>
                <span className="block text-[7px] font-black uppercase tracking-widest text-gray-600">
                  Hz
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[11px] font-black uppercase tracking-wide ${
                      active ? 'text-white' : 'text-gray-300'
                    }`}
                  >
                    {lvl.name}
                  </span>
                  {lvl.hz === 200 && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-bio-orange/15 border border-bio-orange/40 text-bio-orange text-[7px] font-black uppercase animate-pulse">
                      <Flame className="w-2.5 h-2.5" /> Punto de inflexión
                    </span>
                  )}
                </div>
                {active && (
                  <p className="text-[10px] text-gray-400 leading-snug mt-1">
                    {lvl.blurb}
                  </p>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                <span
                  className={`text-[9px] font-black tabular-nums ${
                    destructive ? 'text-red-300/70' : 'text-bio-green/80'
                  }`}
                >
                  {lvl.hrvDelta >= 0 ? '+' : ''}
                  {lvl.hrvDelta} HRV
                </span>
                <span className="block text-[8px] font-black text-bio-orange mt-0.5">
                  +{lvl.ntk} NTK
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-[9px] text-gray-600 leading-relaxed">
        Marco educativo de correlación emocional-fisiológica. No es un
        instrumento médico. El punto de inflexión (Coraje 200 Hz) marca el
        cambio de la energía interna destructiva a la expresión externa
        constructiva.
      </p>
    </div>
  );
};

export default HawkinsTab;
