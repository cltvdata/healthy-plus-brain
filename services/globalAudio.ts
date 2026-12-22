/**
 * HEALTHY + BRAIN — Global Audio Engine (Singleton)
 * ------------------------------------------------------------------
 * Prioridades críticas (prompt de desarrollo §2):
 *  1. HTML5 <audio> con fallback controlado por `srcList`.
 *  2. Manejador estricto `onError`: ante fallos de red o fuente
 *     inválida → detener reproducción y limpiar buffer SILENCIOSAMENTE
 *     (sin zumbidos / ruido estático).
 *  3. Gesto de usuario en móvil (Android/iOS): NO `await` bloqueante
 *     antes de `audio.play()`; `unlockAudioEngine()` dispara en
 *     segundo plano y `.load()` se ejecuta antes de reproducir.
 *  4. Background Silence: `document.visibilitychange` (hidden) y
 *     `pagehide` pausan/detienen TODO el audio de inmediato.
 *     (NO se usa `window.blur`: en Chrome Android producía falsas
 *      pausas al presionar Play.)
 *  5. Modo sintetizador Web Audio API (frecuencias solfeggio 528/432)
 *     como último fallback si todas las fuentes HTML5 fallan.
 */

export interface AudioEngineSnapshot {
  state: 'idle' | 'playing' | 'paused' | 'synth' | 'error';
  currentSrc: string | null;
  synthFreq: number | null;
  srcIndex: number;
  srcCount: number;
}

type EngineListener = (snap: AudioEngineSnapshot) => void;

const LISTENERS = new Set<EngineListener>();
const HAPTIC_GUARD = typeof navigator !== 'undefined' && 'vibrate' in navigator;

function emit(): void {
  const snapshot: AudioEngineSnapshot =
    typeof globalAudio !== 'undefined' && globalAudio
      ? globalAudio.snapshot()
      : {
          state: 'idle',
          currentSrc: null,
          synthFreq: null,
          srcIndex: 0,
          srcCount: 0,
        };
  LISTENERS.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      /* listener error never breaks the engine */
    }
  });
}

function safeVibrate(pattern: number | number[]): void {
  if (HAPTIC_GUARD) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* vibrate unsupported — silent */
    }
  }
}

class GlobalAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private synthOsc: OscillatorNode | null = null;
  private synthGain: GainNode | null = null;

  private srcList: string[] = [];
  private srcIndex: number = 0;
  private state: AudioEngineSnapshot['state'] = 'idle';
  private currentSrc: string | null = null;
  private synthFreq: number | null = null;
  private backgroundLocked = false;
  private bound = false;

  constructor() {
    if (typeof document !== 'undefined' && !this.bound) {
      this.bound = true;
      document.addEventListener('visibilitychange', this.onVisibility);
      window.addEventListener('pagehide', this.onPageHide, { once: true });
    }
  }

  // ---------- Public API ----------

  /**
   * Destraba el AudioContext DENTRO de un handler de click/touch.
   * Nunca bloqueante: resume() se dispara y no se espera.
   */
  unlockAudioEngine(): void {
    try {
      if (typeof window === 'undefined') return;
      const Ctx: typeof AudioContext | undefined =
        window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return;
      if (!this.audioCtx) {
        this.audioCtx = new Ctx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume().catch(() => undefined);
      }
      this.backgroundLocked = false;
    } catch {
      /* AudioContext creation failed — synth unavailable, silent */
    }
  }

  subscribe(fn: EngineListener): () => void {
    LISTENERS.add(fn);
    fn(this.snapshot());
    return () => {
      LISTENERS.delete(fn);
    };
  }

  snapshot(): AudioEngineSnapshot {
    return {
      state: this.state,
      currentSrc: this.currentSrc,
      synthFreq: this.synthFreq,
      srcIndex: this.srcIndex,
      srcCount: this.srcList.length,
    };
  }

  setSourceList(srcList: string[]): void {
    this.srcList = srcList.filter(Boolean);
    this.srcIndex = 0;
  }

  /**
   * Reproduce el track actual de `srcList` (o uno explícito) con
   * fallback en cadena. Llamar SIEMPRE dentro de un gesto de usuario
   * la primera vez en móvil. Nunca bloqueante.
   */
  playTrack(explicitSrc?: string): void {
    this.unlockAudioEngine();
    this.stopSynth();

    if (explicitSrc) {
      this.srcList = [
        explicitSrc,
        ...this.srcList.filter((s) => s !== explicitSrc),
      ];
      this.srcIndex = 0;
    }

    if (this.srcList.length === 0) {
      // Sin fuentes HTML5: intentamos sintetizador.
      if (!this.startSynth(528)) this.setState('idle');
      return;
    }

    const src = this.srcList[this.srcIndex % this.srcList.length];
    this.playSrc(src);
  }

  resume(): void {
    this.unlockAudioEngine();
    if (this.audio) {
      void this.audio.play().catch(() => this.failover());
      if (this.state !== 'idle') this.setState('playing');
    } else if (this.synthFreq) {
      this.startSynth(this.synthFreq);
    }
  }

  pause(): void {
    if (this.audio) {
      this.audio.pause();
    }
    this.stopSynth();
    if (this.state === 'playing' || this.state === 'synth') {
      this.setState('paused');
    }
  }

  /**
   * Detención total y silenciosa: detiene audio + synth, limpia buffer.
   * Se usa ante errores crónicos y en background.
   */
  stopAll(reason: 'user' | 'background' | 'pagehide' | 'error' = 'user'): void {
    try {
      if (this.audio) {
        this.audio.pause();
        this.audio.removeAttribute('src');
        try {
          this.audio.load();
        } catch {
          /* clear failed silently by design */
        }
        this.audio = null;
      }
    } catch {
      /* never throw from stop path */
    }
    this.stopSynth();
    this.currentSrc = null;
    this.synthFreq = null;
    if (reason === 'background' || reason === 'pagehide') {
      this.backgroundLocked = true;
    }
    this.setState('idle');
    safeVibrate(10);
  }

  /** Cambia manualmente de pista (siguiente de la lista). */
  nextTrack(): void {
    if (this.srcList.length === 0) return;
    this.srcIndex = (this.srcIndex + 1) % this.srcList.length;
    this.playTrack();
  }

  previousTrack(): void {
    if (this.srcList.length === 0) return;
    this.srcIndex =
      (this.srcIndex - 1 + this.srcList.length) % this.srcList.length;
    this.playTrack();
  }

  /**
   * Sintetizador Web Audio (528 Hz / 432 Hz). Último refugio cuando las
   * fuentes HTML5 no responden.
   */
  startSynth(freq = 528, gainDb = -18): boolean {
    this.unlockAudioEngine();
    const ctx = this.audioCtx;
    if (!ctx) {
      this.setState('error');
      return false;
    }
    this.stopSynth();
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      const target = Math.pow(10, gainDb / 20);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(target, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.synthOsc = osc;
      this.synthGain = gain;
      this.synthFreq = freq;
      this.currentSrc = `synth://${freq}hz`;
      this.setState('synth');
      return true;
    } catch {
      this.synthOsc = null;
      this.synthGain = null;
      this.synthFreq = null;
      return false;
    }
  }

  stopSynth(): void {
    try {
      if (this.synthOsc && this.audioCtx) {
        const gain = this.synthGain;
        if (gain) {
          gain.gain.cancelScheduledValues(this.audioCtx.currentTime);
          gain.gain.setValueAtTime(gain.gain.value, this.audioCtx.currentTime);
          gain.gain.linearRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.15);
        }
        this.synthOsc.stop(this.audioCtx.currentTime + 0.2);
      }
    } catch {
      /* synth stop failures are silent by design */
    }
    this.synthOsc = null;
    this.synthGain = null;
    this.synthFreq = null;
  }

  haptic(pattern: number | number[]): void {
    safeVibrate(pattern);
  }

  // ---------- Internals ----------

  private playSrc(src: string): void {
    // Recreamos el elemento fresco: evita buffers corruptos/zumbidos.
    this.teardownAudio();

    if (typeof Audio === 'undefined') {
      this.failover();
      return;
    }

    const el = new Audio();
    el.preload = 'auto';
    el.volume = 0.85;
    el.crossOrigin = 'anonymous';
    el.src = src;

    const onError = () => {
      el.removeEventListener('playing', onPlaying);
      this.failover();
    };
    const onPlaying = () => {
      this.setState('playing');
    };

    el.addEventListener('error', onError);
    el.addEventListener('playing', onPlaying, { once: true });
    el.addEventListener('ended', () => {
      // Avanza a la siguiente fuente de la lista (loop musical).
      this.srcIndex = (this.srcIndex + 1) % Math.max(1, this.srcList.length);
      this.playTrack();
    });

    this.audio = el;
    this.currentSrc = src;

    try {
      el.load(); // .load() ANTES de play() (regla de desarrollo §2)
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        // play() puede rechazar si el gesto no registró; fallback controlado.
        p.catch(() => this.failover());
      }
    } catch {
      this.failover();
    }
  }

  /**
   * Failover controlado: siguiente fuente de srcList → sinte → idle.
   * Siempre SILENCIOSO: sin alertas, sin ruido.
   */
  private failover(): void {
    this.stopAll('error');
    if (this.srcList.length > 1) {
      this.srcIndex = (this.srcIndex + 1) % this.srcList.length;
      this.playTrack();
      return;
    }
    // Último refugio: sintetizador 528 Hz.
    if (!this.startSynth(528)) {
      this.setState('idle');
    }
  }

  private teardownAudio(): void {
    if (this.audio) {
      this.audio.pause();
      try {
        this.audio.removeAttribute('src');
        this.audio.load();
      } catch {
        /* silent */
      }
      this.audio = null;
    }
  }

  // ---------- Background Silence ----------

  private onVisibility = (): void => {
    if (document.hidden) {
      this.stopAll('background');
    }
  };

  private onPageHide = (): void => {
    this.stopAll('pagehide');
  };

  private setState(state: AudioEngineSnapshot['state']): void {
    if (this.state !== state) {
      this.state = state;
      emit();
    }
  }
}

/**
 * Instancia singleton compartida por TODOS los reproductores de la app
 * (SafeAudioPlayer, SleepProtocolModal, BreathingTab, etc.).
 */
export const globalAudio = new GlobalAudioEngine();
export default globalAudio;
