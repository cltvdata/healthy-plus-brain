import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, CheckCircle2, Zap } from 'lucide-react';

/**
 * ExerciseSnackModal — Exercise Snack de 60s (Dra. Rhonda Patrick).
 * Temporizador visual de 60 segundos; al completar otorga +150 NTK.
 * Protocolo: 60s de actividad intensa (sprints, sentadillas, flexiones)
 * cada 60-90 min para romper la inactividad y disparar la respuesta
 * mitocondrial / sensibilidad a la insulina.
 */

export interface ExerciseSnackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (rewardNTK: number, reason: string) => void;
  durationSec?: number;
  rewardNTK?: number;
}

export const ExerciseSnackModal: React.FC<ExerciseSnackModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  durationSec = 60,
  rewardNTK = 150,
}) => {
  const [remaining, setRemaining] = useState(durationSec);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    stopTimer();
    setRunning(false);
    setStarted(false);
    setRemaining(durationSec);
  }, [durationSec, stopTimer]);

  useEffect(() => {
    if (!isOpen) reset();
    return stopTimer;
  }, [isOpen, reset, stopTimer]);

  // Background silence rule: if the tab hides while running, pause.
  useEffect(() => {
    if (!isOpen) return;
    const onVis = () => {
      if (document.hidden && running) {
        stopTimer();
        setRunning(false);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [isOpen, running, stopTimer]);

  if (!isOpen) return null;

  const start = () => {
    setStarted(true);
    setRunning(true);
    setRemaining(durationSec);
    stopTimer();
    timerRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          stopTimer();
          setRunning(false);
          onComplete(
            rewardNTK,
            'Exercise Snack 60s completado (Dra. Rhonda Patrick)',
          );
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  };

  const progress = durationSec - remaining;
  const pct = Math.round((progress / durationSec) * 100);
  const R = 54;
  const CIRC = 2 * Math.PI * R;
  const dash = CIRC * (1 - (remaining / durationSec));
  const done = remaining === 0 && started;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#0B0E14] border border-white/10 rounded-3xl max-w-sm w-full p-6 space-y-5 relative shadow-2xl">
        <button
          onClick={() => {
            onClose();
            reset();
          }}
          className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 text-gray-500 hover:text-white transition-colors text-xs font-black"
          aria-label="Cerrar"
        >
          ✕
        </button>

        <div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-bio-orange/15 border border-bio-orange/30 text-bio-orange text-[9px] font-black uppercase tracking-widest mb-3">
            <Zap className="w-3 h-3" /> Protocolo Dra. Rhonda Patrick
          </span>
          <h3 className="text-xl font-black uppercase italic tracking-tight text-white">
            Exercise Snack 60s
          </h3>
          <p className="text-[11px] text-gray-400 leading-relaxed mt-2">
            60 segundos de intensidad real (sprints en el sitio, sentadillas o
            flexiones). Rompe la inactividad, dispara la respuesta
            mitocondrial y mejora la sensibilidad a la insulina.{' '}
            <span className="text-bio-orange font-bold">
              +{rewardNTK} NTK al completar.
            </span>
          </p>
        </div>

        {/* Visual timer */}
        <div className="relative w-44 h-44 mx-auto">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={R}
              fill="none"
              stroke="#1f2937"
              strokeWidth="10"
            />
            <circle
              cx="64"
              cy="64"
              r={R}
              fill="none"
              stroke={done ? '#13ec5b' : '#00d1ff'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={dash}
              style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {done ? (
              <CheckCircle2 className="w-10 h-10 text-bio-green" />
            ) : (
              <>
                <span className="text-4xl font-black text-white tabular-nums">
                  {remaining}
                </span>
                <span className="text-[9px] font-black uppercase tracking-widest text-gray-500 mt-1">
                  {running ? 'En progreso' : started ? 'En pausa' : 'Listo'}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-gray-600 pt-1">
          <span>{pct}% del snack</span>
          <span>60s / mitocondrias / insulina</span>
        </div>

        {!done && (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                onClose();
                reset();
              }}
              className="py-3 rounded-xl border border-white/10 text-gray-400 font-black text-[10px] uppercase tracking-widest hover:bg-white/5 transition-all"
            >
              Cancelar
            </button>
            <button
              onClick={start}
              className="py-3 rounded-xl bg-bio-orange text-dark font-black text-[10px] uppercase tracking-widest shadow-lg shadow-bio-orange/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 stroke-[3]" />
              {running ? 'Reiniciar' : 'Comenzar'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExerciseSnackModal;
