import React, { useState } from 'react';
import {
  Moon,
  Wind,
  Brain,
  Check,
  Play,
  Zap,
  Shield,
} from 'lucide-react';
import { globalAudio } from '../services/globalAudio';
import { SafeAudioPlayer, SafeTrack } from './SafeAudioPlayer';

/**
 * SleepProtocolModal — Protocolo nocturno de Healthy + Brain.
 * 1) Luz baja / pantallas fuera  →  2) Respiración 4/8 vagal
 *  3) Audio solfeggio (528/432) o sintetizador  →  4) Haptico 10 min
 * Referentes: Dr. Matthew Walker (sueño), Nazareth Castellanos y
 * Dr. Jack Feldman (respiración nasal / estimulación vagal),
 * protocolo háptico de 10 min (ai-studio/sources/protocolo-haptico-10min.md).
 *
 * Audio NUNCA se reproduce con await bloqueante; el motor singleton
 * gestiona fallback, background silence y limpieza silenciosa.
 */

export interface SleepProtocolModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTokens: (amount: number, reason: string) => void;
}

const SLEEP_TRACKS: SafeTrack[] = [
  { src: '/audio/cancion2.mp3', label: 'Deep Sleep 432', meta: 'Transición nocturna' },
  { src: '/audio/UndertheRiveBreath.mp3', label: 'Under The Rive — Breath', meta: 'Ritmo respiratorio 4/8' },
  { src: '/audio/DeepSleepTransition.mp3', label: 'Deep Sleep Transition', meta: 'Baja cortical' },
];

const STEPS = [
  {
    icon: Moon,
    title: 'Luz & entorno',
    body: 'Pantallas fuera o filtro ámbar total. Luz tenue cálida (<200 lúx, temperatura 2700K). Habitación <20°C.',
    ntk: 20,
  },
  {
    icon: Wind,
    title: 'Respiración nasal 4/8',
    body: 'Inhala 4s por nariz, exhala 8s (prolongada). 5 ciclos. Estimulación vagal (Castellanos / Feldman).',
    ntk: 30,
  },
  {
    icon: Brain,
    title: 'Audio solfeggio',
    body: 'Reproduce 1-3 min del track nocturno o el sintetizador 432 Hz si no hay red. Volumen bajo, sin sábanas de ruido.',
    ntk: 30,
  },
  {
    icon: Zap,
    title: 'Háptico 10 min',
    body: 'Vibración guiada de baja frecuencia antes del sueño: ancla el cuerpo, cierra el sistema simpático.',
    ntk: 40,
  },
];

export const SleepProtocolModal: React.FC<SleepProtocolModalProps> = ({
  isOpen,
  onClose,
  onAddTokens,
}) => {
  const [completed, setCompleted] = useState<number[]>([]);
  const [hapticRunning, setHapticRunning] = useState(false);

  if (!isOpen) return null;

  const toggleStep = (i: number) => {
    setCompleted((prev) => {
      if (prev.includes(i)) return prev.filter((x) => x !== i);
      onAddTokens(STEPS[i].ntk, `Protocolo Nocturno: ${STEPS[i].title}`);
      return [...prev, i];
    });
  };

  const runHaptics = () => {
    setHapticRunning(true);
    const end = Date.now() + 10 * 60 * 1000;
    const pattern: number[] = [];
    let t = 0;
    while (t < 60_000) {
      pattern.push(80, 120, 80, 1500);
      t += 1880;
    }
    globalAudio.haptic(pattern.slice(0, 24));
    const iv = setInterval(() => {
      globalAudio.haptic([60, 90, 60]);
    }, 5000);
    setTimeout(() => {
      clearInterval(iv);
      setHapticRunning(false);
    }, Math.min(60_000, end - Date.now()));
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 overflow-y-auto">
      <div className="min-h-full flex items-start justify-center p-4 pt-10 pb-24">
        <div className="bg-[#0B0E14] border border-indigo-500/20 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 text-gray-500 hover:text-white transition-colors text-xs font-black"
            aria-label="Cerrar"
          >
            ✕
          </button>

          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center">
              <Moon className="w-5 h-5 text-indigo-300" />
            </span>
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight text-white">
                Protocolo Nocturno
              </h3>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                Walker + Feldman + Solfeggio — {completed.length}/{STEPS.length} completado
              </p>
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-2.5">
            {STEPS.map((s, i) => {
              const done = completed.includes(i);
              return (
                <button
                  key={s.title}
                  onClick={() => toggleStep(i)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3 ${
                    done
                      ? 'bg-bio-green/5 border-bio-green/30'
                      : 'bg-white/[0.03] border-white/10 hover:border-indigo-400/30'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      done ? 'bg-bio-green/15 text-bio-green' : 'bg-white/5 text-gray-400'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4 stroke-[3]" /> : <s.icon className="w-4 h-4" />}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-white uppercase tracking-wide">
                        {s.title}
                      </span>
                      <span className="text-[9px] font-black text-bio-orange">+{s.ntk} NTK</span>
                    </span>
                    <span className="block text-[10px] text-gray-400 leading-relaxed mt-1">
                      {s.body}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Haptic control */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Shield className="w-4 h-4 text-bio-orange flex-shrink-0" />
              <p className="text-[10px] text-gray-300 leading-snug">
                Pulso háptico 10 min: {hapticRunning ? 'EN EJECUCIÓN' : 'inactivo'}
              </p>
            </div>
            <button
              onClick={() => (hapticRunning ? setHapticRunning(false) : runHaptics())}
              className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all flex-shrink-0 ${
                hapticRunning
                  ? 'bg-red-500/10 border-red-500/30 text-red-300'
                  : 'bg-bio-orange/10 border-bio-orange/30 text-bio-orange'
              }`}
            >
              {hapticRunning ? 'Detener' : 'Iniciar'}
            </button>
          </div>

          {/* Audio engine */}
          <SafeAudioPlayer tracks={SLEEP_TRACKS} compact showHaptics />

          <p className="text-[9px] text-gray-600 leading-relaxed">
            Disclaimer: protocolo orientativo de bienestar. No sustituye consejo
            médico. Si los problemas de sueño persisten, consulta a un especialista.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SleepProtocolModal;
