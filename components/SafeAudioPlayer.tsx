import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  Square,
  SkipForward,
  SkipBack,
  Waves,
  Volume2,
  Zap,
} from 'lucide-react';
import { globalAudio, AudioEngineSnapshot } from '../services/globalAudio';
import { SafeImage } from './SafeImage';

/**
 * SafeAudioPlayer — UI oficial de audio de la app (prompt §2-§6).
 * Consume el motor singleton `globalAudio`:
 *  - Fallback en cadena de fuentes (srcList)
 *  - Fallback sintetizador Web Audio (528/432 Hz)
 *  - Background Silence (visibilitychange/pagehide)
 *  - Sin `await` bloqueante antes de play()
 * Rutas limpias de audio (sin espacios): /audio/cancion1..4.mp3,
 * /audio/UndertheRiveBreath.mp3.
 */

export interface SafeTrack {
  src: string;
  label: string;
  meta?: string;
}

const DEFAULT_TRACKS: SafeTrack[] = [
  { src: '/audio/cancion1.mp3', label: 'Alpha Flow 528', meta: 'Coherencia vagal' },
  { src: '/audio/cancion2.mp3', label: 'Deep Sleep 432', meta: 'Sueño profundo' },
  { src: '/audio/cancion3.mp3', label: 'Harmonic Reset', meta: 'Recuperación CNS' },
  { src: '/audio/cancion4.mp3', label: 'Theta Bridge', meta: 'Transición nocturna' },
  { src: '/audio/UndertheRiveBreath.mp3', label: 'Under The Rive — Breath', meta: 'Ritmo respiratorio' },
];

export interface SafeAudioPlayerProps {
  tracks?: SafeTrack[];
  showHaptics?: boolean;
  compact?: boolean;
  /** Frecuencia del sinte fallback (defecto 528 Hz). */
  synthFreq?: number;
  autoPlayOnMount?: boolean;
}

export const SafeAudioPlayer: React.FC<SafeAudioPlayerProps> = ({
  tracks = DEFAULT_TRACKS,
  showHaptics = true,
  compact = false,
  synthFreq = 528,
  autoPlayOnMount = false,
}) => {
  const [snap, setSnap] = useState<AudioEngineSnapshot>(() => globalAudio.snapshot());
  const [hapticsOn, setHapticsOn] = useState(true);
  const [synthOn, setSynthOn] = useState(false);

  useEffect(() => {
    globalAudio.setSourceList(
      tracks.map((t) => t.src),
    );
    const unsub = globalAudio.subscribe(setSnap);
    return () => {
      unsub();
    };
  }, [tracks]);

  const play = () => {
    // Dentro del gesto de usuario: desbloquea sin awaitar.
    globalAudio.unlockAudioEngine();
    if (hapticsOn) globalAudio.haptic(12);
    if (synthOn || snap.state === 'synth') {
      globalAudio.startSynth(synthFreq);
    } else {
      globalAudio.playTrack();
    }
  };

  const isPlaying = snap.state === 'playing' || snap.state === 'synth';
  const isPaused = snap.state === 'paused';

  const currentTrack = useMemo(
    () => tracks[snap.srcIndex % Math.max(1, tracks.length)],
    [snap.srcIndex, tracks],
  );

  return (
    <div
      className={`rounded-3xl border border-white/10 bg-[#0B0E14]/90 backdrop-blur-xl p-4 sm:p-5 shadow-[0_10px_40px_rgba(0,0,0,0.45)] ${
        compact ? '' : 'space-y-4'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-neuro-blue/10 border border-neuro-blue/25 flex items-center justify-center flex-shrink-0">
            <Waves className="w-5 h-5 text-neuro-blue" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">
              Bio-Audio Engine v2
            </p>
            <div className="flex items-center gap-2">
              <SafeImage
                src={currentTrack?.label?.toLowerCase().includes('breath')
                  ? '/images/breath.png'
                  : '/images/audio.png'}
                fallbackSrc={['/images/icon.png']}
                className="w-5 h-5 rounded-md object-cover"
                alt=""
                hideOnError
              />
              <p className="text-xs font-bold text-white truncate">{currentTrack?.label}</p>
              {snap.synthFreq && (
                <span className="px-1.5 py-0.5 rounded-md bg-bio-green/10 border border-bio-green/25 text-bio-green text-[8px] font-black uppercase">
                  Sinte {snap.synthFreq} Hz
                </span>
              )}
              {(snap.state === 'playing' || snap.state === 'synth') && (
                <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
                  <span className="w-0.5 h-2 bg-bio-green animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-0.5 h-3 bg-bio-green animate-bounce" style={{ animationDelay: '120ms' }} />
                  <span className="w-0.5 h-1.5 bg-bio-green animate-bounce" style={{ animationDelay: '240ms' }} />
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {showHaptics && (
            <button
              onClick={() => {
                const next = !hapticsOn;
                setHapticsOn(next);
                if (next) globalAudio.haptic([20, 40, 20]);
              }}
              title="Haptics"
              className={`p-2 rounded-xl border transition-all ${
                hapticsOn
                  ? 'bg-bio-orange/10 border-bio-orange/30 text-bio-orange'
                  : 'bg-white/5 border-white/10 text-gray-500'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => setSynthOn((s) => !s)}
            title={`Sintetizador ${synthFreq} Hz (fallback sin red)`}
            className={`p-2 rounded-xl border transition-all ${
              synthOn
                ? 'bg-neuro-blue/10 border-neuro-blue/30 text-neuro-blue'
                : 'bg-white/5 border-white/10 text-gray-500'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Transport */}
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          onClick={() => {
            globalAudio.unlockAudioEngine();
            globalAudio.previousTrack();
          }}
          className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white transition-all flex-shrink-0"
          aria-label="Pista anterior"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        {isPlaying ? (
          <button
            onClick={() => {
              globalAudio.pause();
              if (hapticsOn) globalAudio.haptic(8);
            }}
            className="p-4 rounded-2xl bg-neuro-blue text-dark shadow-lg shadow-neuro-blue/25 hover:scale-105 active:scale-95 transition-all flex-shrink-0"
            aria-label="Pausar"
          >
            <Pause className="w-6 h-6 stroke-[3]" />
          </button>
        ) : (
          <button
            onClick={play}
            className="p-4 rounded-2xl bg-bio-green text-dark shadow-lg shadow-bio-green/25 hover:scale-105 active:scale-95 transition-all flex-shrink-0"
            aria-label="Reproducir"
          >
            <Play className="w-6 h-6 stroke-[3]" />
          </button>
        )}

        <button
          onClick={() => {
            globalAudio.unlockAudioEngine();
            globalAudio.nextTrack();
          }}
          className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white transition-all flex-shrink-0"
          aria-label="Pista siguiente"
        >
          <SkipForward className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            globalAudio.stopAll('user');
            globalAudio.haptic(30);
          }}
          className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-red-400 transition-all flex-shrink-0"
          aria-label="Detener"
        >
          <Square className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Progress / status line */}
      <div className="flex items-center justify-between pt-2 text-[9px] font-black uppercase tracking-widest text-gray-600">
        <span className="flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isPlaying ? 'bg-bio-green animate-pulse' : 'bg-gray-700'
            }`}
          />
          {snap.state === 'playing' && 'Reproduciendo'}
          {snap.state === 'synth' && 'Sintetizador activo'}
          {snap.state === 'paused' && 'En pausa'}
          {snap.state === 'idle' && 'Listo'}
          {snap.state === 'error' && 'Fallo controlado'}
        </span>
        <span>
          Track {snap.srcCount ? (snap.srcIndex % snap.srcCount) + 1 : 0}/{snap.srcCount || 0} •
          Background Silence ACTIVO
        </span>
      </div>

      {!compact && (
        <p className="text-[9px] text-gray-600 leading-relaxed border-t border-white/5 pt-3">
          Motor singleton con fallback en cadena + sintetizador {synthFreq} Hz. El audio se
          detiene SIEMPRE al minimizar la app (visibilitychange/pagehide). Sin zumbidos:
          todo error limpia el buffer de forma silenciosa.
        </p>
      )}
    </div>
  );
};

export default SafeAudioPlayer;
