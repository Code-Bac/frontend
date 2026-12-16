export interface SkinTonePalette {
  highlight: string;
  mid: string;
  shadow: string;
  earInner: string;
  blush: string;
}

export type SkinToneKey =
  | 'fairRosy'
  | 'fairWarm'
  | 'lightWheat'
  | 'lightOlive'
  | 'mediumWheat'
  | 'warmTan'
  | 'richBrown'
  | 'deepEspresso';

export const SOFT_CLAY_SKIN_TONES: Record<SkinToneKey, SkinTonePalette> = {
  fairRosy: {
    highlight: '#FFF2EB',
    mid: '#F8D4C2',
    shadow: '#DFAC95',
    earInner: '#D4927B',
    blush: '#F28B82',
  },
  fairWarm: {
    highlight: '#FFF3E4',
    mid: '#F6D5B8',
    shadow: '#DCA985',
    earInner: '#CF936D',
    blush: '#F08E80',
  },
  lightWheat: {
    highlight: '#FBEBD8',
    mid: '#EBC29F',
    shadow: '#CE9B74',
    earInner: '#BC835C',
    blush: '#E88578',
  },
  lightOlive: {
    highlight: '#F5E4CE',
    mid: '#E2B892',
    shadow: '#C29169',
    earInner: '#AE7A53',
    blush: '#DF7F74',
  },
  mediumWheat: {
    highlight: '#ECCFB1',
    mid: '#D5A379',
    shadow: '#B37E56',
    earInner: '#9C6843',
    blush: '#D6756A',
  },
  warmTan: {
    highlight: '#DFBA95',
    mid: '#C48D63',
    shadow: '#9E6A44',
    earInner: '#875432',
    blush: '#C96A60',
  },
  richBrown: {
    highlight: '#BC8D6B',
    mid: '#9B6847',
    shadow: '#76492D',
    earInner: '#5E361E',
    blush: '#B35952',
  },
  deepEspresso: {
    highlight: '#986C51',
    mid: '#774C34',
    shadow: '#543220',
    earInner: '#3E2214',
    blush: '#9C4842',
  },
};

export type SoftClayHairStyle =
  | 'side-part'
  | 'male-curly'
  | 'tousled'
  | 'cap-tufts'
  | 'wavy-short'
  | 'fade'
  | 'beanie-tufts'
  | 'swept-wavy'
  | 'swept-back'
  | 'fluffy'
  | 'short-coils'
  | 'middle-part'
  | 'quiff'
  | 'high-bun'
  | 'braids'
  | 'bob'
  | 'female-curly'
  | 'ponytail-bangs'
  | 'long-wavy'
  | 'wavy-bob'
  | 'double-buns'
  | 'afro-natural';

export type SoftClayOutfitStyle =
  | 'blazer'
  | 'crewneck'
  | 'hoodie'
  | 'crewneck-tee'
  | 'cardigan'
  | 'polo'
  | 'turtleneck'
  | 'striped'
  | 'varsity'
  | 'henley'
  | 'gold-trim';

export type SoftClayGlassesStyle = 'round-dark' | 'rect-dark' | 'round-gold' | 'rect-thin';
export type SoftClaySmileStyle = 'warm' | 'grin' | 'gentle';

export interface SoftClayAvatarSpec {
  id: SoftClayAvatarKey;
  gender: 'male' | 'female';
  skin: SkinToneKey;
  hairStyle?: SoftClayHairStyle;
  hairColor?: [string, string, string];
  hijab?: {
    colors: [string, string, string];
    undercap: string;
  };
  hat?: {
    type: 'cap' | 'beanie';
    colors: [string, string, string];
  };
  headphones?: {
    band: string;
    cup: string;
    cupDark: string;
  };
  glasses?: SoftClayGlassesStyle;
  beard?: boolean;
  earrings?: 'gold-studs';
  outfitStyle: SoftClayOutfitStyle;
  outfitColor: [string, string, string];
  accentColor: string;
  smile: SoftClaySmileStyle;
}

export type SoftClayMaleKey =
  | 'male-1'
  | 'male-2'
  | 'male-3'
  | 'male-4'
  | 'male-5'
  | 'male-6'
  | 'male-7'
  | 'male-8'
  | 'male-9'
  | 'male-10'
  | 'male-11'
  | 'male-12'
  | 'male-13'
  | 'male-14'
  | 'male-15';

export type SoftClayFemaleKey =
  | 'female-1'
  | 'female-2'
  | 'female-3'
  | 'female-4'
  | 'female-5'
  | 'female-6'
  | 'female-7'
  | 'female-8'
  | 'female-9'
  | 'female-10'
  | 'female-11'
  | 'female-12'
  | 'female-13'
  | 'female-14'
  | 'female-15';

export type SoftClayAvatarKey = SoftClayMaleKey | SoftClayFemaleKey;

export const SOFT_CLAY_MALE_AVATARS: readonly SoftClayAvatarSpec[] = [
  {
    id: 'male-1',
    gender: 'male',
    skin: 'lightWheat',
    hairStyle: 'side-part',
    hairColor: ['#5D4037', '#3E2723', '#271713'],
    outfitStyle: 'blazer',
    outfitColor: ['#475569', '#334155', '#1E293B'],
    accentColor: '#F8FAFC',
    smile: 'warm',
  },
  {
    id: 'male-2',
    gender: 'male',
    skin: 'warmTan',
    hairStyle: 'male-curly',
    hairColor: ['#3E2B26', '#261916', '#140C0A'],
    outfitStyle: 'crewneck',
    outfitColor: ['#10B981', '#059669', '#047857'],
    accentColor: '#A7F3D0',
    smile: 'grin',
  },
  {
    id: 'male-3',
    gender: 'male',
    skin: 'fairWarm',
    hairStyle: 'tousled',
    hairColor: ['#5A3D2E', '#3D271C', '#24150E'],
    outfitStyle: 'hoodie',
    outfitColor: ['#3B5284', '#263861', '#182544'],
    accentColor: '#F8F4EC',
    glasses: 'round-dark',
    smile: 'gentle',
  },
  {
    id: 'male-4',
    gender: 'male',
    skin: 'lightOlive',
    hairStyle: 'cap-tufts',
    hairColor: ['#4A3528', '#33231A', '#1E140E'],
    hat: { type: 'cap', colors: ['#2A9D8F', '#1F7A6F', '#14554D'] },
    outfitStyle: 'crewneck',
    outfitColor: ['#E9B44C', '#D19628', '#A87318'],
    accentColor: '#FEF3C7',
    smile: 'warm',
  },
  {
    id: 'male-5',
    gender: 'male',
    skin: 'mediumWheat',
    hairStyle: 'wavy-short',
    hairColor: ['#363230', '#211E1D', '#121010'],
    headphones: { band: '#475569', cup: '#FB7185', cupDark: '#E11D48' },
    outfitStyle: 'crewneck',
    outfitColor: ['#1D6A73', '#134E56', '#0B353B'],
    accentColor: '#99F6E4',
    smile: 'grin',
  },
  {
    id: 'male-6',
    gender: 'male',
    skin: 'richBrown',
    hairStyle: 'fade',
    hairColor: ['#2E2522', '#1C1614', '#0F0B0A'],
    outfitStyle: 'crewneck-tee',
    outfitColor: ['#E76F51', '#CC5335', '#A33E25'],
    accentColor: '#FFFFFF',
    smile: 'warm',
  },
  {
    id: 'male-7',
    gender: 'male',
    skin: 'fairRosy',
    hairStyle: 'beanie-tufts',
    hairColor: ['#6B442A', '#4D2F1C', '#331E11'],
    hat: { type: 'beanie', colors: ['#9F3A52', '#7D283D', '#5A1929'] },
    outfitStyle: 'cardigan',
    outfitColor: ['#6B7F59', '#4F6140', '#38462C'],
    accentColor: '#FAF5EB',
    smile: 'gentle',
  },
  {
    id: 'male-8',
    gender: 'male',
    skin: 'fairWarm',
    hairStyle: 'swept-wavy',
    hairColor: ['#F0CB78', '#D6A64D', '#AE802E'],
    outfitStyle: 'polo',
    outfitColor: ['#60A5FA', '#3B82F6', '#2563EB'],
    accentColor: '#EFF6FF',
    smile: 'warm',
  },
  {
    id: 'male-9',
    gender: 'male',
    skin: 'lightOlive',
    hairStyle: 'swept-back',
    hairColor: ['#332F2E', '#1E1B1A', '#110F0F'],
    glasses: 'rect-dark',
    outfitStyle: 'cardigan',
    outfitColor: ['#7E4A73', '#5E3255', '#421F3B'],
    accentColor: '#FFFFFF',
    smile: 'gentle',
  },
  {
    id: 'male-10',
    gender: 'male',
    skin: 'warmTan',
    hairStyle: 'fluffy',
    hairColor: ['#7A4B31', '#59331E', '#3D2112'],
    outfitStyle: 'hoodie',
    outfitColor: ['#2D6A4F', '#1F4E3A', '#133527'],
    accentColor: '#E9F5EE',
    smile: 'warm',
  },
  {
    id: 'male-11',
    gender: 'male',
    skin: 'deepEspresso',
    hairStyle: 'short-coils',
    hairColor: ['#292220', '#181312', '#0D0A09'],
    outfitStyle: 'turtleneck',
    outfitColor: ['#EFE8DC', '#DDD2BF', '#C2B49D'],
    accentColor: '#FFFFFF',
    smile: 'gentle',
  },
  {
    id: 'male-12',
    gender: 'male',
    skin: 'lightWheat',
    hairStyle: 'middle-part',
    hairColor: ['#754B34', '#543322', '#382014'],
    outfitStyle: 'striped',
    outfitColor: ['#2B4570', '#1E3254', '#13223B'],
    accentColor: '#F8FAFC',
    smile: 'warm',
  },
  {
    id: 'male-13',
    gender: 'male',
    skin: 'warmTan',
    hairStyle: 'quiff',
    hairColor: ['#422E24', '#2B1D16', '#1A100B'],
    outfitStyle: 'varsity',
    outfitColor: ['#C83E4D', '#A32B38', '#7D1D28'],
    accentColor: '#FAF3E6',
    smile: 'grin',
  },
  {
    id: 'male-14',
    gender: 'male',
    skin: 'lightOlive',
    hairStyle: 'side-part',
    hairColor: ['#3D302A', '#261D19', '#16100D'],
    beard: true,
    outfitStyle: 'henley',
    outfitColor: ['#5C7A99', '#425E7A', '#2D4359'],
    accentColor: '#E2E8F0',
    smile: 'gentle',
  },
  {
    id: 'male-15',
    gender: 'male',
    skin: 'richBrown',
    hairStyle: 'male-curly',
    hairColor: ['#2C201C', '#1A1210', '#0D0807'],
    glasses: 'round-gold',
    outfitStyle: 'hoodie',
    outfitColor: ['#D96B38', '#B85122', '#8F3C16'],
    accentColor: '#FEF3C7',
    smile: 'warm',
  },
];

export const SOFT_CLAY_FEMALE_AVATARS: readonly SoftClayAvatarSpec[] = [
  {
    id: 'female-1',
    gender: 'female',
    skin: 'lightWheat',
    hijab: {
      colors: ['#8FB3A2', '#6C9180', '#4E7060'],
      undercap: '#F6EFE6',
    },
    outfitStyle: 'crewneck',
    outfitColor: ['#D47A5E', '#B55D42', '#8F442D'],
    accentColor: '#FCEEE9',
    smile: 'warm',
  },
  {
    id: 'female-2',
    gender: 'female',
    skin: 'lightOlive',
    hairStyle: 'high-bun',
    hairColor: ['#7A4F35', '#593621', '#3B2214'],
    outfitStyle: 'gold-trim',
    outfitColor: ['#DF9A36', '#BF7B1E', '#965E12'],
    accentColor: '#FDE68A',
    smile: 'warm',
  },
  {
    id: 'female-3',
    gender: 'female',
    skin: 'fairWarm',
    hijab: {
      colors: ['#DCA6AE', '#BC808A', '#965E68'],
      undercap: '#FFF6F7',
    },
    glasses: 'round-dark',
    outfitStyle: 'crewneck',
    outfitColor: ['#F3ECE1', '#DFD5C5', '#C4B7A4'],
    accentColor: '#FFFFFF',
    smile: 'gentle',
  },
  {
    id: 'female-4',
    gender: 'female',
    skin: 'mediumWheat',
    hairStyle: 'braids',
    hairColor: ['#452D24', '#2E1C16', '#1A0F0B'],
    outfitStyle: 'crewneck',
    outfitColor: ['#B55D7A', '#94435E', '#702E44'],
    accentColor: '#FCE7F3',
    smile: 'grin',
  },
  {
    id: 'female-5',
    gender: 'female',
    skin: 'fairRosy',
    hairStyle: 'bob',
    hairColor: ['#3E3335', '#271F21', '#151011'],
    outfitStyle: 'crewneck',
    outfitColor: ['#9B82C9', '#7C62AD', '#5E468C'],
    accentColor: '#EDE9FE',
    smile: 'warm',
  },
  {
    id: 'female-6',
    gender: 'female',
    skin: 'warmTan',
    hairStyle: 'female-curly',
    hairColor: ['#4E3224', '#341F15', '#1F110B'],
    outfitStyle: 'crewneck',
    outfitColor: ['#267A82', '#1B5E66', '#11444A'],
    accentColor: '#CCFBF1',
    smile: 'grin',
  },
  {
    id: 'female-7',
    gender: 'female',
    skin: 'lightOlive',
    hijab: {
      colors: ['#3E5675', '#2A3F5B', '#1B2B40'],
      undercap: '#EDE2D2',
    },
    outfitStyle: 'hoodie',
    outfitColor: ['#DCCAB4', '#C4AF95', '#A68F74'],
    accentColor: '#FAF6F0',
    smile: 'warm',
  },
  {
    id: 'female-8',
    gender: 'female',
    skin: 'fairRosy',
    hairStyle: 'ponytail-bangs',
    hairColor: ['#A64B32', '#7F3420', '#592113'],
    headphones: { band: '#64748B', cup: '#6EE7B7', cupDark: '#10B981' },
    outfitStyle: 'crewneck',
    outfitColor: ['#475569', '#334155', '#1E293B'],
    accentColor: '#E2E8F0',
    smile: 'warm',
  },
  {
    id: 'female-9',
    gender: 'female',
    skin: 'warmTan',
    hairStyle: 'long-wavy',
    hairColor: ['#633D29', '#452819', '#2B170D'],
    outfitStyle: 'crewneck',
    outfitColor: ['#F08280', '#D4605E', '#B04442'],
    accentColor: '#FFE4E6',
    smile: 'warm',
  },
  {
    id: 'female-10',
    gender: 'female',
    skin: 'lightOlive',
    hairStyle: 'wavy-bob',
    hairColor: ['#734A32', '#52321F', '#361F12'],
    glasses: 'round-dark',
    outfitStyle: 'cardigan',
    outfitColor: ['#7FA38B', '#60826C', '#456350'],
    accentColor: '#FFFFFF',
    smile: 'gentle',
  },
  {
    id: 'female-11',
    gender: 'female',
    skin: 'richBrown',
    hijab: {
      colors: ['#C4A488', '#A68366', '#826348'],
      undercap: '#F5ECE2',
    },
    outfitStyle: 'crewneck',
    outfitColor: ['#1B8A6B', '#126B52', '#0B4D3A'],
    accentColor: '#D1FAE5',
    smile: 'warm',
  },
  {
    id: 'female-12',
    gender: 'female',
    skin: 'fairWarm',
    hairStyle: 'long-wavy',
    hairColor: ['#F3CF7A', '#D6AA4F', '#AD832E'],
    outfitStyle: 'crewneck',
    outfitColor: ['#5BB5A2', '#3F9684', '#2B7566'],
    accentColor: '#CCFBF1',
    smile: 'warm',
  },
  {
    id: 'female-13',
    gender: 'female',
    skin: 'mediumWheat',
    hairStyle: 'double-buns',
    hairColor: ['#402A22', '#291913', '#170D09'],
    outfitStyle: 'crewneck',
    outfitColor: ['#7F8EC9', '#6170AD', '#47558C'],
    accentColor: '#E0E7FF',
    smile: 'grin',
  },
  {
    id: 'female-14',
    gender: 'female',
    skin: 'lightWheat',
    hijab: {
      colors: ['#943B4E', '#732838', '#521925'],
      undercap: '#F7EFE8',
    },
    glasses: 'rect-thin',
    outfitStyle: 'polo',
    outfitColor: ['#E5D9C8', '#CEBEA9', '#B3A18B'],
    accentColor: '#FAF6F0',
    smile: 'gentle',
  },
  {
    id: 'female-15',
    gender: 'female',
    skin: 'deepEspresso',
    hairStyle: 'afro-natural',
    hairColor: ['#302420', '#1E1513', '#100A09'],
    earrings: 'gold-studs',
    outfitStyle: 'crewneck',
    outfitColor: ['#F2A93B', '#D4891F', '#AB6A10'],
    accentColor: '#FEF3C7',
    smile: 'grin',
  },
];

export const SOFT_CLAY_MALE_KEYS: readonly SoftClayMaleKey[] = SOFT_CLAY_MALE_AVATARS.map(
  (a) => a.id as SoftClayMaleKey,
);

export const SOFT_CLAY_FEMALE_KEYS: readonly SoftClayFemaleKey[] = SOFT_CLAY_FEMALE_AVATARS.map(
  (a) => a.id as SoftClayFemaleKey,
);

export const SOFT_CLAY_AVATARS_BY_ID: Record<SoftClayAvatarKey, SoftClayAvatarSpec> = [
  ...SOFT_CLAY_MALE_AVATARS,
  ...SOFT_CLAY_FEMALE_AVATARS,
].reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SoftClayAvatarKey, SoftClayAvatarSpec>,
);

export function isSoftClayAvatarKey(key?: string | null): key is SoftClayAvatarKey {
  return Boolean(key && Object.prototype.hasOwnProperty.call(SOFT_CLAY_AVATARS_BY_ID, key));
}
