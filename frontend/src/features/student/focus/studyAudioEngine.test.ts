import { afterEach, describe, expect, it, vi } from 'vitest';
import { StudyAudioEngine } from './studyAudioEngine';

function createMockAudioContextClass() {
  const createdGains: Array<{
    gain: {
      value: number;
      cancelScheduledValues: ReturnType<typeof vi.fn>;
      setValueAtTime: ReturnType<typeof vi.fn>;
      linearRampToValueAtTime: ReturnType<typeof vi.fn>;
      exponentialRampToValueAtTime: ReturnType<typeof vi.fn>;
      setTargetAtTime: ReturnType<typeof vi.fn>;
    };
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];

  const createdSources: Array<{
    buffer: unknown;
    loop: boolean;
    connect: ReturnType<typeof vi.fn>;
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];

  const closeSpy = vi.fn().mockResolvedValue(undefined);

  class MockAudioContext {
    sampleRate = 44100;
    currentTime = 1;
    state: AudioContextState = 'running';
    destination = {};
    resume = vi.fn().mockResolvedValue(undefined);
    close = closeSpy;

    createGain() {
      const node = {
        gain: {
          value: 1,
          cancelScheduledValues: vi.fn(),
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
          setTargetAtTime: vi.fn(),
        },
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      createdGains.push(node);
      return node;
    }

    createBuffer(_channels: number, length: number) {
      return {
        getChannelData: () => new Float32Array(length),
      };
    }

    createBufferSource() {
      const src = {
        buffer: null,
        loop: false,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
      };
      createdSources.push(src);
      return src;
    }

    createBiquadFilter() {
      return {
        type: 'lowpass',
        frequency: { value: 440 },
        Q: { value: 1 },
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    createOscillator() {
      return {
        type: 'sine',
        frequency: { value: 220, setValueAtTime: vi.fn() },
        detune: { value: 0, setValueAtTime: vi.fn() },
        onended: null as null | (() => void),
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
      };
    }
  }

  return { MockAudioContext, createdGains, createdSources, closeSpy };
}

describe('StudyAudioEngine', () => {
  const originalAudioContext = (window as unknown as { AudioContext?: unknown }).AudioContext;

  afterEach(() => {
    vi.useRealTimers();
    (window as unknown as { AudioContext?: unknown }).AudioContext = originalAudioContext;
  });

  it('degrades gracefully when AudioContext is unavailable', () => {
    (window as unknown as { AudioContext?: unknown }).AudioContext = undefined;
    const engine = new StudyAudioEngine();
    expect(() => engine.playTrack('rain')).not.toThrow();
    expect(() => engine.setVolume(0.5)).not.toThrow();
    expect(() => engine.fadeOutAndStop(1)).not.toThrow();
    expect(() => engine.playCompletionChime()).not.toThrow();
    expect(() => engine.dispose()).not.toThrow();
  });

  it('ramps per-track gain on fadeOutAndStop without spiking masterGain, and flushes pending stops on dispose', () => {
    vi.useFakeTimers();
    const { MockAudioContext, createdGains, createdSources, closeSpy } =
      createMockAudioContextClass();
    (window as unknown as { AudioContext?: unknown }).AudioContext = MockAudioContext;

    const engine = new StudyAudioEngine();
    engine.playTrack('brown');

    // createdGains[0] = masterGain, createdGains[1] = trackGain
    const masterGain = createdGains[0]!;
    const trackGain = createdGains[1]!;
    expect(createdSources.length).toBe(1);

    const onDone = vi.fn();
    engine.fadeOutAndStop(2, onDone);

    // Master gain must NOT be ramped to 0.0001; track gain must be ramped
    expect(masterGain.gain.linearRampToValueAtTime).not.toHaveBeenCalled();
    expect(trackGain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0.0001, 3);

    vi.advanceTimersByTime(2000);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(createdSources[0]!.stop).toHaveBeenCalledTimes(1);
    expect(trackGain.disconnect).toHaveBeenCalledTimes(1);

    // Start another track, stop it, and dispose before 220ms cleanup delay -> must flush synchronously
    engine.playTrack('pink');
    const secondSource = createdSources[1]!;
    engine.stopTrack();
    expect(secondSource.stop).not.toHaveBeenCalled();

    engine.dispose();
    expect(secondSource.stop).toHaveBeenCalledTimes(1);
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });
});
