export type SoundCategory = 'focus' | 'sleep';

export type SoundTrackId =
  'lofi' | 'rain' | 'brown' | 'cafe' | 'alpha' | 'ocean' | 'pink' | 'night' | 'sleepPad';

export interface SoundTrackMeta {
  id: SoundTrackId;
  category: SoundCategory;
  tone: 'ice' | 'butter' | 'lavender';
  iconName: 'music' | 'cloud-rain' | 'waves' | 'coffee' | 'sparkles' | 'wind' | 'moon' | 'radio';
  headphonesHint?: boolean;
}

export const SOUND_TRACKS: readonly SoundTrackMeta[] = [
  // Focus tracks
  {
    id: 'lofi',
    category: 'focus',
    tone: 'lavender',
    iconName: 'music',
  },
  {
    id: 'rain',
    category: 'focus',
    tone: 'ice',
    iconName: 'cloud-rain',
  },
  {
    id: 'brown',
    category: 'focus',
    tone: 'butter',
    iconName: 'radio',
  },
  {
    id: 'cafe',
    category: 'focus',
    tone: 'butter',
    iconName: 'coffee',
  },
  {
    id: 'alpha',
    category: 'focus',
    tone: 'ice',
    iconName: 'sparkles',
    headphonesHint: true,
  },

  // Sleep & wind-down tracks
  {
    id: 'ocean',
    category: 'sleep',
    tone: 'ice',
    iconName: 'waves',
  },
  {
    id: 'pink',
    category: 'sleep',
    tone: 'lavender',
    iconName: 'radio',
  },
  {
    id: 'night',
    category: 'sleep',
    tone: 'ice',
    iconName: 'wind',
  },
  {
    id: 'sleepPad',
    category: 'sleep',
    tone: 'lavender',
    iconName: 'moon',
  },
] as const;

export function getTrackMeta(id: SoundTrackId | null): SoundTrackMeta | undefined {
  if (!id) return undefined;
  return SOUND_TRACKS.find((t) => t.id === id);
}

export function formatClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
