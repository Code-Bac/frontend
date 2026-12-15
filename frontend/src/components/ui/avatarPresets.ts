export type AvatarKey =
  | 'omar'
  | 'salma'
  | 'youssef'
  | 'mariam'
  | 'karim'
  | 'kamal'
  | 'nourhan'
  | 'yasmin'
  | 'farida'
  | 'jana'
  | 'malak'
  | 'adam'
  | 'ziad'
  | 'ali'
  | 'seif'
  | 'hazem'
  | 'hamza'
  | 'mostafa'
  | 'noha'
  | 'reem'
  | 'huda';

export interface AvatarPalette {
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle:
    | 'parted'
    | 'bun'
    | 'curly'
    | 'bob'
    | 'beanie'
    | 'short'
    | 'long'
    | 'hijab'
    | 'braids'
    | 'spiky'
    | 'afro'
    | 'cap';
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
  yasmin: {
    skin: '#F5D2BE',
    skinShade: '#D9A78B',
    hair: '#2B211C',
    hairStyle: 'long',
    outfit: '#8D78B8',
    accent: '#F3D4FE',
    collar: 'hoodie',
  },
  farida: {
    skin: '#EFC2A6',
    skinShade: '#CC9170',
    hair: '#314C56',
    hairStyle: 'hijab',
    outfit: '#D98C74',
    accent: '#FFF0A8',
    collar: 'crew',
  },
  jana: {
    skin: '#F7D8C4',
    skinShade: '#DEB096',
    hair: '#5B392A',
    hairStyle: 'curly',
    outfit: '#508D83',
    accent: '#DFF3F7',
    collar: 'hoodie',
  },
  malak: {
    skin: '#F1C6AA',
    skinShade: '#CF9675',
    hair: '#3A281E',
    hairStyle: 'braids',
    outfit: '#C3698A',
    accent: '#FFFFFF',
    collar: 'crew',
  },
  adam: {
    skin: '#F2CCB4',
    skinShade: '#D49E80',
    hair: '#34251E',
    hairStyle: 'spiky',
    outfit: '#287A91',
    accent: '#DFF3F7',
    collar: 'tie',
  },
  ziad: {
    skin: '#B97E5F',
    skinShade: '#88573F',
    hair: '#211A17',
    hairStyle: 'afro',
    outfit: '#7C6FA8',
    accent: '#F3D4FE',
    collar: 'crew',
  },
  ali: {
    skin: '#F5D2BE',
    skinShade: '#D9A78B',
    hair: '#292523',
    hairStyle: 'cap',
    outfit: '#5B8A65',
    accent: '#FFF0A8',
    collar: 'hoodie',
  },
  seif: {
    skin: '#EFC2A6',
    skinShade: '#CC9170',
    hair: '#5A3A28',
    hairStyle: 'parted',
    outfit: '#C06D45',
    accent: '#FFFFFF',
    collar: 'vest',
  },
  hazem: {
    skin: '#F5D2BE',
    skinShade: '#D9A78B',
    hair: '#32231D',
    hairStyle: 'curly',
    outfit: '#365F9B',
    accent: '#FFFFFF',
    collar: 'tie',
  },
  hamza: {
    skin: '#D6A27F',
    skinShade: '#A97554',
    hair: '#261D19',
    hairStyle: 'short',
    outfit: '#397B70',
    accent: '#DFF3F7',
    collar: 'hoodie',
  },
  mostafa: {
    skin: '#F1C6AA',
    skinShade: '#CF9675',
    hair: '#493024',
    hairStyle: 'beanie',
    outfit: '#B45F55',
    accent: '#FFFFFF',
    collar: 'crew',
  },
  noha: {
    skin: '#F3CCB5',
    skinShade: '#D6A184',
    hair: '#4B3026',
    hairStyle: 'bob',
    outfit: '#548E9C',
    accent: '#DFF3F7',
    collar: 'crew',
  },
  reem: {
    skin: '#F7D8C4',
    skinShade: '#DEB096',
    hair: '#30231F',
    hairStyle: 'bun',
    outfit: '#C0788C',
    accent: '#FFFFFF',
    collar: 'hoodie',
  },
  huda: {
    skin: '#EFC2A6',
    skinShade: '#CC9170',
    hair: '#455969',
    hairStyle: 'hijab',
    outfit: '#B88C47',
    accent: '#FFF0A8',
    collar: 'crew',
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
