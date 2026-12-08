export type AvatarKey = 'omar' | 'salma' | 'youssef' | 'mariam' | 'karim' | 'kamal' | 'nourhan';

export interface AvatarPalette {
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: 'parted' | 'bun' | 'curly' | 'bob' | 'beanie' | 'short';
  outfit: string;
  accent: string;
  collar: 'vest' | 'crew' | 'tie' | 'hoodie';
  crown?: boolean;
}

export const AVATAR_PRESETS: Record<AvatarKey, AvatarPalette> = {
  omar: {
    skin: '#F5D2BE',
    skinShade: '#D9A78B',
    hair: '#5A3A28',
    hairStyle: 'parted',
    outfit: '#4B5054',
    accent: '#FFFFFF',
    collar: 'vest',
  },
  salma: {
    skin: '#F3CCB5',
    skinShade: '#D6A184',
    hair: '#6B4226',
    hairStyle: 'bun',
    outfit: '#E89B2D',
    accent: '#FFF0A8',
    collar: 'crew',
  },
  youssef: {
    skin: '#F2CCB4',
    skinShade: '#D49E80',
    hair: '#2B2B2B',
    hairStyle: 'curly',
    outfit: '#273E41',
    accent: '#E89B2D',
    collar: 'tie',
  },
  mariam: {
    skin: '#F7D8C4',
    skinShade: '#DEB096',
    hair: '#E3D3A3',
    hairStyle: 'bob',
    outfit: '#7EC4B6',
    accent: '#EFF4F8',
    collar: 'hoodie',
  },
  karim: {
    skin: '#F1C6AA',
    skinShade: '#CF9675',
    hair: '#3A281E',
    hairStyle: 'beanie',
    outfit: '#E68A2E',
    accent: '#FFFFFF',
    collar: 'hoodie',
  },
  kamal: {
    skin: '#F4CEB8',
    skinShade: '#D8A286',
    hair: '#222222',
    hairStyle: 'short',
    outfit: '#7C6FA8',
    accent: '#F3D4FE',
    collar: 'crew',
    crown: true,
  },
  nourhan: {
    skin: '#EFC2A6',
    skinShade: '#CC9170',
    hair: '#3B261D',
    hairStyle: 'bob',
    outfit: '#273E41',
    accent: '#DFF3F7',
    collar: 'crew',
    crown: true,
  },
};

export const ILLUSTRATION_TOKENS = {
  specular: '#FFFFFF',
  skinHighlight: '#FFF0E5',
  cheekBlush: '#E88B8B',
  eyeInk: '#020101',
  mouthInk: '#706155',
  beanieMain: '#E89B2D',
  beanieBand: '#C97D1A',
  crownFill: '#F5B82E',
  crownStroke: '#C98A12',
  shadeDark: '#020101',
};
