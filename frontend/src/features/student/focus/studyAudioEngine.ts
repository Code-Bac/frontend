import type { SoundTrackId } from './soundCatalog';

interface ActiveSoundGraph {
  trackId: SoundTrackId;
  gain: GainNode;
  cleanup: () => void;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function createNoiseBuffer(
  ctx: AudioContext,
  kind: 'white' | 'pink' | 'brown',
  seconds = 4,
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    if (kind === 'white') {
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
    } else if (kind === 'pink') {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 2.8;
      }
    }
  }

  return buffer;
}

function buildNoiseGraph(
  ctx: AudioContext,
  dest: AudioNode,
  kind: 'white' | 'pink' | 'brown',
  filterType: BiquadFilterType,
  frequency: number,
  q: number,
  level: number,
  lfo?: { rateHz: number; depth: number },
): () => void {
  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, kind, 4);
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = frequency;
  filter.Q.value = q;

  const amp = ctx.createGain();
  amp.gain.value = level;

  src.connect(filter);
  filter.connect(amp);
  amp.connect(dest);

  let lfoOsc: OscillatorNode | null = null;
  let lfoGain: GainNode | null = null;
  if (lfo) {
    lfoOsc = ctx.createOscillator();
    lfoOsc.type = 'sine';
    lfoOsc.frequency.value = lfo.rateHz;
    lfoGain = ctx.createGain();
    lfoGain.gain.value = lfo.depth;
    lfoOsc.connect(lfoGain);
    lfoGain.connect(amp.gain);
    lfoOsc.start();
  }

  src.start();

  return () => {
    try {
      src.stop();
      src.disconnect();
    } catch {
      // ignore already-stopped nodes
    }
    try {
      lfoOsc?.stop();
      lfoOsc?.disconnect();
      lfoGain?.disconnect();
    } catch {
      // ignore
    }
    filter.disconnect();
    amp.disconnect();
  };
}

function buildLofiChordsGraph(ctx: AudioContext, dest: AudioNode): () => void {
  // Warm Rhodes-style chill chord loop (Cmaj7 -> Am7 -> Fmaj7 -> G6) + subtle vinyl bed
  const chords = [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66, 329.63],
  ];

  const masterFilter = ctx.createBiquadFilter();
  masterFilter.type = 'lowpass';
  masterFilter.frequency.value = 1100;
  masterFilter.Q.value = 0.8;
  masterFilter.connect(dest);

  const vinylCleanup = buildNoiseGraph(ctx, dest, 'pink', 'bandpass', 2400, 1.4, 0.045);

  const activeOscs = new Set<OscillatorNode>();
  let chordIndex = 0;
  let stopped = false;

  const triggerChord = () => {
    if (stopped) return;
    const notes = chords[chordIndex % chords.length]!;
    chordIndex += 1;
    const now = ctx.currentTime;
    const duration = 3.6;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 4, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.065, now + 0.25);
      env.gain.exponentialRampToValueAtTime(0.025, now + duration * 0.7);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(env);
      env.connect(masterFilter);
      activeOscs.add(osc);

      osc.onended = () => {
        activeOscs.delete(osc);
        osc.disconnect();
        env.disconnect();
      };

      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  };

  triggerChord();
  const intervalId = window.setInterval(triggerChord, 3400);

  return () => {
    stopped = true;
    window.clearInterval(intervalId);
    activeOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    });
    activeOscs.clear();
    vinylCleanup();
    masterFilter.disconnect();
  };
}

function buildPadGraph(
  ctx: AudioContext,
  dest: AudioNode,
  freqs: number[],
  filterCutoff: number,
  swellHz: number,
  level: number,
): () => void {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterCutoff;

  const padGain = ctx.createGain();
  padGain.gain.value = level;

  filter.connect(padGain);
  padGain.connect(dest);

  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = swellHz;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = level * 0.25;
  lfo.connect(lfoGain);
  lfoGain.connect(padGain.gain);
  lfo.start();

  const oscs = freqs.map((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.detune.value = idx % 2 === 0 ? -3 : 3;
    osc.connect(filter);
    osc.start();
    return osc;
  });

  return () => {
    oscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    });
    try {
      lfo.stop();
      lfo.disconnect();
      lfoGain.disconnect();
    } catch {
      // ignore
    }
    filter.disconnect();
    padGain.disconnect();
  };
}

function buildTrackGraph(ctx: AudioContext, dest: AudioNode, trackId: SoundTrackId): () => void {
  switch (trackId) {
    case 'lofi':
      return buildLofiChordsGraph(ctx, dest);
    case 'rain': {
      const bed = buildNoiseGraph(ctx, dest, 'pink', 'bandpass', 1400, 0.55, 0.42);
      const mist = buildNoiseGraph(ctx, dest, 'white', 'highpass', 3200, 0.7, 0.06);
      return () => {
        bed();
        mist();
      };
    }
    case 'brown':
      return buildNoiseGraph(ctx, dest, 'brown', 'lowpass', 360, 0.6, 0.55);
    case 'cafe': {
      const room = buildNoiseGraph(ctx, dest, 'brown', 'bandpass', 520, 0.9, 0.34, {
        rateHz: 0.22,
        depth: 0.06,
      });
      const chatter = buildNoiseGraph(ctx, dest, 'pink', 'bandpass', 1200, 1.4, 0.14, {
        rateHz: 0.37,
        depth: 0.05,
      });
      return () => {
        room();
        chatter();
      };
    }
    case 'alpha':
      // Gentle harmonic drone with subtle 10Hz alpha beat
      return buildPadGraph(ctx, dest, [200, 210, 300, 400], 900, 0.15, 0.14);
    case 'ocean':
      return buildNoiseGraph(ctx, dest, 'pink', 'lowpass', 720, 0.7, 0.36, {
        rateHz: 0.11,
        depth: 0.2,
      });
    case 'pink':
      return buildNoiseGraph(ctx, dest, 'pink', 'lowpass', 1800, 0.5, 0.38);
    case 'night': {
      const breeze = buildNoiseGraph(ctx, dest, 'pink', 'lowpass', 480, 0.9, 0.22, {
        rateHz: 0.09,
        depth: 0.09,
      });
      const shimmer = buildPadGraph(ctx, dest, [329.63, 493.88], 700, 0.08, 0.055);
      return () => {
        breeze();
        shimmer();
      };
    }
    case 'sleepPad':
      return buildPadGraph(ctx, dest, [110, 164.81, 220, 261.63], 520, 0.07, 0.16);
  }
}

export class StudyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private active: ActiveSoundGraph | null = null;
  private volume = 0.65;
  private muted = false;
  private fadeTimerId: number | null = null;
  private pendingStopCleanups = new Map<number, () => void>();

  private ensureContext(): AudioContext | null {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    const Ctor = getAudioContextCtor();
    if (!Ctor) return null;

    try {
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : this.volume;
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.masterGain = master;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      return ctx;
    } catch {
      return null;
    }
  }

  private clearFadeTimer() {
    if (this.fadeTimerId !== null) {
      window.clearTimeout(this.fadeTimerId);
      this.fadeTimerId = null;
    }
  }

  private applyMasterGain(rampSeconds = 0.08) {
    if (!this.ctx || !this.masterGain) return;
    const target = this.muted ? 0 : this.volume;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, Math.max(0.02, rampSeconds / 3));
  }

  playTrack(trackId: SoundTrackId): void {
    this.clearFadeTimer();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (this.active?.trackId === trackId) {
      this.applyMasterGain(0.15);
      return;
    }

    this.stopTrack();
    this.applyMasterGain(0.1);

    const trackGain = ctx.createGain();
    const now = ctx.currentTime;
    trackGain.gain.setValueAtTime(0.0001, now);
    trackGain.gain.linearRampToValueAtTime(1, now + 0.35);
    trackGain.connect(this.masterGain);

    const cleanup = buildTrackGraph(ctx, trackGain, trackId);
    this.active = {
      trackId,
      gain: trackGain,
      cleanup: () => {
        cleanup();
        trackGain.disconnect();
      },
    };
  }

  stopTrack(): void {
    this.clearFadeTimer();
    if (!this.active) return;
    const current = this.active;
    this.active = null;

    if (this.ctx) {
      const now = this.ctx.currentTime;
      try {
        current.gain.gain.cancelScheduledValues(now);
        current.gain.gain.setTargetAtTime(0.0001, now, 0.06);
      } catch {
        // ignore
      }
      const timerId = window.setTimeout(() => {
        this.pendingStopCleanups.delete(timerId);
        current.cleanup();
      }, 220);
      this.pendingStopCleanups.set(timerId, current.cleanup);
    } else {
      current.cleanup();
    }
  }

  setVolume(normalizedVolume: number): void {
    this.volume = Math.max(0, Math.min(1, normalizedVolume));
    this.applyMasterGain(0.08);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyMasterGain(0.08);
  }

  fadeOutAndStop(durationSeconds = 6, onComplete?: () => void): void {
    this.clearFadeTimer();
    if (!this.active || !this.ctx) {
      this.stopTrack();
      onComplete?.();
      return;
    }

    const target = this.active;
    const now = this.ctx.currentTime;
    const safeDuration = Math.max(0.2, durationSeconds);
    target.gain.gain.cancelScheduledValues(now);
    target.gain.gain.setValueAtTime(target.gain.gain.value, now);
    target.gain.gain.linearRampToValueAtTime(0.0001, now + safeDuration);

    this.fadeTimerId = window.setTimeout(() => {
      this.fadeTimerId = null;
      if (this.active === target) {
        this.active = null;
      }
      target.cleanup();
      onComplete?.();
    }, safeDuration * 1000);
  }

  playCompletionChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;

    const now = ctx.currentTime;
    const notes = [587.33, 880.0]; // Soft D5 -> A5 bell

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.18;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16 * Math.max(0.3, this.volume), start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(start);
      osc.stop(start + 1.0);
    });
  }

  dispose(): void {
    this.clearFadeTimer();
    this.pendingStopCleanups.forEach((cleanup, timerId) => {
      window.clearTimeout(timerId);
      cleanup();
    });
    this.pendingStopCleanups.clear();
    if (this.active) {
      this.active.cleanup();
      this.active = null;
    }
    if (this.ctx) {
      const ctx = this.ctx;
      this.ctx = null;
      this.masterGain = null;
      void ctx.close().catch(() => {});
    }
  }
}
