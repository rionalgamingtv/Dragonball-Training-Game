export const TOURNAMENT_GAP_YEARS = 5;

export interface TournamentFighter {
  id: string;
  name: string;
  title: string;
  powerLevel: number;
  style: string;
  accentText: string;
}

export const WORLD_TOURNAMENT_FIGHTERS: TournamentFighter[] = [
  {
    id: 'wt_nam',
    name: 'Nam',
    title: 'Desert Monk',
    powerLevel: 1200,
    style: 'Aerial Cross-Arm Strike',
    accentText: 'text-amber-300',
  },
  {
    id: 'wt_yamcha',
    name: 'Yamcha',
    title: 'Desert Bandit',
    powerLevel: 2600,
    style: 'Wolf Fang Fist',
    accentText: 'text-orange-300',
  },
  {
    id: 'wt_krillin',
    name: 'Krillin',
    title: 'Orin Temple Prodigy',
    powerLevel: 18000,
    style: 'Destructo Disc',
    accentText: 'text-sky-300',
  },
  {
    id: 'wt_tien',
    name: 'Tien Shinhan',
    title: 'Crane School Master',
    powerLevel: 45000,
    style: 'Tri-Beam Cannon',
    accentText: 'text-emerald-300',
  },
  {
    id: 'wt_piccolo',
    name: 'Piccolo',
    title: 'Namekian Strategist',
    powerLevel: 22000000,
    style: 'Special Beam Cannon',
    accentText: 'text-lime-300',
  },
  {
    id: 'wt_android18',
    name: 'Android 18',
    title: 'Perpetual Fighter',
    powerLevel: 380000000,
    style: 'Endless Energy Barrage',
    accentText: 'text-cyan-300',
  },
  {
    id: 'wt_vegeta',
    name: 'Vegeta',
    title: 'Saiyan Prince',
    powerLevel: 25000000000,
    style: 'Final Flash',
    accentText: 'text-blue-300',
  },
  {
    id: 'wt_goku',
    name: 'Goku',
    title: 'Earth’s Defender',
    powerLevel: 45000000000,
    style: 'Instant Kamehameha',
    accentText: 'text-amber-200',
  },
];

export interface OtherworldTournamentFighter {
  id: string;
  name: string;
  quadrant: string;
  powerLevel: number;
  signatureMove: string;
  accentText: string;
}

export const OTHERWORLD_TOURNAMENT_FIGHTERS: OtherworldTournamentFighter[] = [
  {
    id: 'ow_chapuchai',
    name: 'Chapuchai',
    quadrant: 'East Quadrant',
    powerLevel: 450000,
    signatureMove: 'Multi-Split Gale Rush',
    accentText: 'text-cyan-300',
  },
  {
    id: 'ow_arqua',
    name: 'Arqua',
    quadrant: 'East Quadrant',
    powerLevel: 18000000,
    signatureMove: 'Aqua Ring Whirlpool',
    accentText: 'text-sky-300',
  },
  {
    id: 'ow_caterpy',
    name: 'Caterpy',
    quadrant: 'South Quadrant',
    powerLevel: 120000000,
    signatureMove: 'Metamorphic Silk Bind',
    accentText: 'text-lime-300',
  },
  {
    id: 'ow_maraikoh',
    name: 'Maraikoh',
    quadrant: 'West Quadrant',
    powerLevel: 650000000,
    signatureMove: 'Meteorite Slam',
    accentText: 'text-orange-300',
  },
  {
    id: 'ow_olibu',
    name: 'Olibu',
    quadrant: 'North Quadrant',
    powerLevel: 3200000000,
    signatureMove: 'Ancient Hero Barrage',
    accentText: 'text-emerald-300',
  },
  {
    id: 'ow_pikkon',
    name: 'Pikkon',
    quadrant: 'West Quadrant Champion',
    powerLevel: 18000000000,
    signatureMove: 'Thunder Flash',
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
  accentText: string;
}

export const TOURNAMENT_OF_POWER_ROSTER: TopUniverseFighter[] = [
  {
    id: 'top_bergamo',
    name: 'Bergamo',
    universe: 9,
    role: 'Trio of Danger Leader',
    powerLevel: 250000000000,
    signatureMove: 'Wolfgang Penetrator',
    accentText: 'text-sky-300',
  },
  {
    id: 'top_ribrianne',
    name: 'Ribrianne',
    universe: 2,
    role: 'Maiden Squadron Captain',
    powerLevel: 1200000000000,
    signatureMove: 'Pretty Love Cannon',
    accentText: 'text-pink-300',
  },
  {
    id: 'top_obni',
    name: 'Obni',
    universe: 10,
    role: 'U10 Ace Tactician',
    powerLevel: 8500000000000,
    signatureMove: 'Internal Feint Mirage',
    accentText: 'text-emerald-300',
  },
  {
    id: 'top_anilaza',
    name: 'Anilaza',
    universe: 3,
    role: '4-Warrior Fusion Colossus',
    powerLevel: 90000000000000,
    signatureMove: 'Warp Punch & Reactor Roar',
    accentText: 'text-violet-300',
  },
  {
    id: 'top_kefla',
    name: 'Kefla (SSJ2)',
    universe: 6,
    role: 'Universe 6 Potara Fusion',
    powerLevel: 4800000000000000,
    signatureMove: 'Gigantic Burst',
    accentText: 'text-lime-300',
  },
  {
    id: 'top_dyspo',
    name: 'Dyspo (Super Maximum Speed)',
    universe: 11,
    role: 'Pride Troopers Sonic Ace',
    powerLevel: 15000000000000000,
    signatureMove: 'Circle Flash',
    accentText: 'text-purple-300',
  },
  {
    id: 'top_toppo',
    name: 'Toppo (Destroyer Candidate)',
    universe: 11,
    role: 'Pride Troopers Leader',
    powerLevel: 220000000000000000,
    signatureMove: 'Sphere of Destruction',
    accentText: 'text-rose-300',
  },
  {
    id: 'top_jiren',
    name: 'Jiren (Limit-Broken Full Power)',
    universe: 11,
    role: 'Strongest Mortal of the 12 Universes',
    powerLevel: 1200000000000000000,
    signatureMove: 'Overheat Magnetron',
    accentText: 'text-red-300',
  },
];
