export const TOURNAMENT_GAP_YEARS = 5;

export interface TournamentFighter {
  id: string;
  name: string;
  title: string;
  powerLevel: number;
  style: string;
  auraColor: string;
  accentText: string;
}

export const WORLD_TOURNAMENT_FIGHTERS: TournamentFighter[] = [
  {
    id: 'wt_nam',
    name: 'Nam',
    title: 'Desert Monk',
    powerLevel: 1850,
    style: 'Aerial Cross-Arm Strike',
    auraColor: '#F59E0B',
    accentText: 'text-amber-300',
  },
  {
    id: 'wt_yamcha',
    name: 'Yamcha',
    title: 'Desert Bandit',
    powerLevel: 4200,
    style: 'Wolf Fang Fist',
    auraColor: '#FB923C',
    accentText: 'text-orange-300',
  },
  {
    id: 'wt_krillin',
    name: 'Krillin',
    title: 'Orin Temple Prodigy',
    powerLevel: 32000,
    style: 'Destructo Disc',
    auraColor: '#38BDF8',
    accentText: 'text-sky-300',
  },
  {
    id: 'wt_tien',
    name: 'Tien Shinhan',
    title: 'Crane School Master',
    powerLevel: 85000,
    style: 'Tri-Beam Cannon',
    auraColor: '#34D399',
    accentText: 'text-emerald-300',
  },
  {
    id: 'wt_piccolo',
    name: 'Piccolo',
    title: 'Namekian Strategist',
    powerLevel: 38000000,
    style: 'Special Beam Cannon',
    auraColor: '#84CC16',
    accentText: 'text-lime-300',
  },
  {
    id: 'wt_android18',
    name: 'Android 18',
    title: 'Perpetual Fighter',
    powerLevel: 620000000,
    style: 'Endless Energy Barrage',
    auraColor: '#22D3EE',
    accentText: 'text-cyan-300',
  },
  {
    id: 'wt_vegeta',
    name: 'Vegeta',
    title: 'Saiyan Prince',
    powerLevel: 42000000000,
    style: 'Final Flash',
    auraColor: '#3B82F6',
    accentText: 'text-blue-300',
  },
  {
    id: 'wt_goku',
    name: 'Goku',
    title: 'Earth’s Defender',
    powerLevel: 78000000000,
    style: 'Instant Kamehameha',
    auraColor: '#FACC15',
    accentText: 'text-amber-200',
  },
];

export interface OtherworldTournamentFighter {
  id: string;
  name: string;
  quadrant: string;
  powerLevel: number;
  signatureMove: string;
  auraColor: string;
  accentText: string;
}

export const OTHERWORLD_TOURNAMENT_FIGHTERS: OtherworldTournamentFighter[] = [
  {
    id: 'ow_chapuchai',
    name: 'Chapuchai',
    quadrant: 'East Quadrant',
    powerLevel: 850000,
    signatureMove: 'Multi-Split Gale Rush',
    auraColor: '#22D3EE',
    accentText: 'text-cyan-300',
  },
  {
    id: 'ow_arqua',
    name: 'Arqua',
    quadrant: 'East Quadrant',
    powerLevel: 32000000,
    signatureMove: 'Aqua Ring Whirlpool',
    auraColor: '#38BDF8',
    accentText: 'text-sky-300',
  },
  {
    id: 'ow_caterpy',
    name: 'Caterpy',
    quadrant: 'South Quadrant',
    powerLevel: 210000000,
    signatureMove: 'Metamorphic Silk Bind',
    auraColor: '#84CC16',
    accentText: 'text-lime-300',
  },
  {
    id: 'ow_maraikoh',
    name: 'Maraikoh',
    quadrant: 'West Quadrant',
    powerLevel: 1150000000,
    signatureMove: 'Meteorite Slam',
    auraColor: '#FB923C',
    accentText: 'text-orange-300',
  },
  {
    id: 'ow_olibu',
    name: 'Olibu',
    quadrant: 'North Quadrant',
    powerLevel: 6500000000,
    signatureMove: 'Ancient Hero Barrage',
    auraColor: '#34D399',
    accentText: 'text-emerald-300',
  },
  {
    id: 'ow_pikkon',
    name: 'Pikkon',
    quadrant: 'West Quadrant Champion',
    powerLevel: 36000000000,
    signatureMove: 'Thunder Flash',
    auraColor: '#2DD4BF',
    accentText: 'text-teal-200',
  },
];

export interface TopUniverseFighter {
  id: string;
  name: string;
  universe: number;
  role: string;
  powerLevel: number;
  signatureMove: string;
  auraColor: string;
  isVeryHard?: boolean;
  accentText: string;
}

export const TOURNAMENT_OF_POWER_ROSTER: TopUniverseFighter[] = [
  {
    id: 'top_bergamo',
    name: 'Bergamo',
    universe: 9,
    role: 'Trio of Danger Leader',
    powerLevel: 550000000000,
    signatureMove: 'Wolfgang Penetrator',
    auraColor: '#38BDF8',
    accentText: 'text-sky-300',
  },
  {
    id: 'top_ribrianne',
    name: 'Ribrianne',
    universe: 2,
    role: 'Maiden Squadron Captain',
    powerLevel: 2800000000000,
    signatureMove: 'Pretty Love Cannon',
    auraColor: '#F472B6',
    accentText: 'text-pink-300',
  },
  {
    id: 'top_obni',
    name: 'Obni',
    universe: 10,
    role: 'U10 Ace Tactician',
    powerLevel: 12000000000000,
    signatureMove: 'Internal Feint Mirage',
    auraColor: '#34D399',
    accentText: 'text-emerald-300',
  },
  {
    id: 'top_anilaza',
    name: 'Anilaza',
    universe: 3,
    role: '4-Warrior Fusion Colossus',
    powerLevel: 38000000000000,
    signatureMove: 'Warp Punch & Reactor Roar',
    auraColor: '#A855F7',
    isVeryHard: true,
    accentText: 'text-violet-300',
  },
  {
    id: 'top_kefla',
    name: 'Kefla (SSJ2)',
    universe: 6,
    role: 'Universe 6 Potara Fusion',
    powerLevel: 95000000000000,
    signatureMove: 'Gigantic Burst',
    auraColor: '#84CC16',
    isVeryHard: true,
    accentText: 'text-lime-300',
  },
  {
    id: 'top_dyspo',
    name: 'Dyspo (Super Maximum Speed)',
    universe: 11,
    role: 'Pride Troopers Sonic Ace',
    powerLevel: 165000000000000,
    signatureMove: 'Circle Flash',
    auraColor: '#C084FC',
    isVeryHard: true,
    accentText: 'text-purple-300',
  },
  {
    id: 'top_toppo',
    name: 'Toppo (God of Destruction)',
    universe: 11,
    role: 'Pride Troopers Destroyer',
    powerLevel: 240000000000000,
    signatureMove: 'Sphere of Destruction',
    auraColor: '#A855F7',
    isVeryHard: true,
    accentText: 'text-rose-300',
  },
  {
    id: 'top_jiren',
    name: 'Jiren (Limit-Broken Full Power)',
    universe: 11,
    role: 'Strongest Mortal of the 12 Universes',
    powerLevel: 340000000000000,
    signatureMove: 'Overheat Magnetron',
    auraColor: '#EF4444',
    isVeryHard: true,
    accentText: 'text-red-300',
  },
];
