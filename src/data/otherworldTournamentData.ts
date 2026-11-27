import {
  OtherworldFighter,
  OtherworldQuadrant,
  PlayerProgress,
} from '../types/game';
import { computePlayerMaxHp } from './gameData';

export const OTHERWORLD_QUADRANT_META: Record<
  OtherworldQuadrant,
  { label: string; kaiName: string; accentText: string; badgeBg: string; borderColor: string }
> = {
  NORTH: {
    label: 'North Galaxy',
    kaiName: 'North Kai (King Kai)',
    accentText: 'text-sky-300',
    badgeBg: 'bg-sky-500/15',
    borderColor: 'border-sky-500/50',
  },
  SOUTH: {
    label: 'South Galaxy',
    kaiName: 'South Kai',
    accentText: 'text-amber-300',
    badgeBg: 'bg-amber-500/15',
    borderColor: 'border-amber-500/50',
  },
  EAST: {
    label: 'East Galaxy',
    kaiName: 'East Kai',
    accentText: 'text-rose-300',
    badgeBg: 'bg-rose-500/15',
    borderColor: 'border-rose-500/50',
  },
  WEST: {
    label: 'West Galaxy',
    kaiName: 'West Kai',
    accentText: 'text-emerald-300',
    badgeBg: 'bg-emerald-500/15',
    borderColor: 'border-emerald-500/50',
  },
};

export const OTHERWORLD_FIGHTERS: OtherworldFighter[] = [
  {
    id: 'ow_pikkon',
    name: 'Pikkon (Paikuhan)',
    quadrant: 'WEST',
    quadrantLabel: 'West Galaxy · Ace',
    title: 'West Quadrant Champion',
    archetype: 'CHAMPION',
    difficultyTier: 8,
    difficultyLabel: 'Tier VIII · Finalist Ace',
    powerLevel: 1_200_000_000,
    maxHp: 38_000_000,
    attackPower: 8_800,
    hpWeight: 1.06,
    atkWeight: 1.05,
    defenseRating: 0.14,
    evadeChance: 0.14,
    signatureMove: 'Thunder Flash',
    specialPerk: 'Discards Weighted Armor at 60% HP (+14% Attack & Speed).',
    accentColor: '#10B981',
    avatarInitials: 'PK',
    description:
      'Stoic champion of the West Quadrant who defeated Cell in Hell and pushes even Super Saiyans to the brink with blazing Thunder Flash bursts.',
    baseAge: 120,
  },
  {
    id: 'ow_goku',
    name: 'Goku (Otherworld Halo)',
    quadrant: 'NORTH',
    quadrantLabel: 'North Galaxy · Ace',
    title: 'Master of Instant Transmission',
    archetype: 'CHAMPION',
    difficultyTier: 8,
    difficultyLabel: 'Tier VIII · Finalist Ace',
    powerLevel: 1_250_000_000,
    maxHp: 37_000_000,
    attackPower: 8_950,
    hpWeight: 1.04,
    atkWeight: 1.06,
    defenseRating: 0.12,
    evadeChance: 0.17,
    signatureMove: 'Super Kaioken Kamehameha',
    specialPerk: 'Instant Transmission weaves around 17% of unguarded strikes.',
    accentColor: '#F59E0B',
    avatarInitials: 'GK',
    description:
      'North Kai’s finest spirit warrior blending effortless martial arts adaptability with explosive Super Kaioken bursts.',
    baseAge: 25,
  },
  {
    id: 'ow_olibu',
    name: 'Olibu',
    quadrant: 'NORTH',
    quadrantLabel: 'North Galaxy · Legend',
    title: 'Ancient Earth Hero',
    archetype: 'ALL_ROUNDER',
    difficultyTier: 7,
    difficultyLabel: 'Tier VII · Grandmaster',
    powerLevel: 850_000_000,
    maxHp: 31_000_000,
    attackPower: 7_900,
    hpWeight: 1.02,
    atkWeight: 1.0,
    defenseRating: 0.13,
    evadeChance: 0.12,
    signatureMove: 'Heroic Spirit Rush',
    specialPerk: 'Ten millennia of Other World discipline grants balanced guard penetration.',
    accentColor: '#38BDF8',
    avatarInitials: 'OL',
    description:
      'Legendary Earth hero from millennia past who fought Pikkon nearly to a stalemate in the Other World Tournament.',
    ageLabel: '10,000+ yrs',
  },
  {
    id: 'ow_maraikoh',
    name: 'Maraikoh',
    quadrant: 'WEST',
    quadrantLabel: 'West Galaxy · Titan',
    title: 'Horned Heavyweight',
    archetype: 'HEAVYWEIGHT',
    difficultyTier: 6,
    difficultyLabel: 'Tier VI · Powerhouse',
    powerLevel: 540_000_000,
    maxHp: 26_500_000,
    attackPower: 7_200,
    hpWeight: 1.18,
    atkWeight: 1.04,
    defenseRating: 0.16,
    evadeChance: 0.05,
    signatureMove: 'Giga Meteor Tackle',
    specialPerk: 'High armor plating shrugs off 16% of light strike damage.',
    accentColor: '#EC4899',
    avatarInitials: 'MK',
    description:
      'Colossal horned juggernaut from West Galaxy who forced Goku into Super Saiyan through sheer physical density.',
    baseAge: 340,
  },
  {
    id: 'ow_froug',
    name: 'Froug',
    quadrant: 'SOUTH',
    quadrantLabel: 'South Galaxy · Colossal',
    title: 'Expanding Giant',
    archetype: 'HEAVYWEIGHT',
    difficultyTier: 6,
    difficultyLabel: 'Tier VI · Powerhouse',
    powerLevel: 510_000_000,
    maxHp: 28_000_000,
    attackPower: 6_850,
    hpWeight: 1.22,
    atkWeight: 0.98,
    defenseRating: 0.15,
    evadeChance: 0.04,
    signatureMove: 'Titan Breath Shockwave',
    specialPerk: 'Inflated giant stance adds +22% Vitality with lower agility.',
    accentColor: '#84CC16',
    avatarInitials: 'FG',
    description:
      'Massive South Quadrant amphibian who expands to towering proportions to overwhelm challengers.',
    baseAge: 450,
  },
  {
    id: 'ow_arqua',
    name: 'Arqua',
    quadrant: 'EAST',
    quadrantLabel: 'East Galaxy · Tactician',
    title: 'Hydro Arena Master',
    archetype: 'TECHNICIAN',
    difficultyTier: 5,
    difficultyLabel: 'Tier V · Tactician',
    powerLevel: 430_000_000,
    maxHp: 21_500_000,
    attackPower: 6_500,
    hpWeight: 0.96,
    atkWeight: 1.02,
    defenseRating: 0.1,
    evadeChance: 0.15,
    signatureMove: 'Aqua Vortex Cannon',
    specialPerk: 'Fluid water-aura counters reduce incoming Ki Blast impact slightly.',
    accentColor: '#06B6D4',
    avatarInitials: 'AQ',
    description:
      'Sleek East Quadrant tactician who transforms the battlefield into swirling currents to outmaneuver brawlers.',
    baseAge: 280,
  },
  {
    id: 'ow_chapuchai',
    name: 'Chapuchai',
    quadrant: 'EAST',
    quadrantLabel: 'East Galaxy · Blitz',
    title: 'Multi-Body Speedster',
    archetype: 'SPEEDSTER',
    difficultyTier: 5,
    difficultyLabel: 'Tier V · Speedster',
    powerLevel: 410_000_000,
    maxHp: 19_000_000,
    attackPower: 6_650,
    hpWeight: 0.88,
    atkWeight: 1.06,
    defenseRating: 0.08,
    evadeChance: 0.18,
    signatureMove: 'Hyper Split Flurry',
    specialPerk: 'Splitting afterimages give 18% evasion with lighter stamina armor.',
    accentColor: '#F43F5E',
    avatarInitials: 'CP',
    description:
      'Tiny East Kai prodigy who multiplies across the ring faster than untrained eyes can track.',
    baseAge: 190,
  },
  {
    id: 'ow_torbie',
    name: 'Torbie',
    quadrant: 'SOUTH',
    quadrantLabel: 'South Galaxy · Striker',
    title: 'Armored Wing Duelist',
    archetype: 'ALL_ROUNDER',
    difficultyTier: 5,
    difficultyLabel: 'Tier V · Contender',
    powerLevel: 390_000_000,
    maxHp: 20_500_000,
    attackPower: 6_350,
    hpWeight: 0.98,
    atkWeight: 1.0,
    defenseRating: 0.11,
    evadeChance: 0.12,
    signatureMove: 'Sonic Wing Slash',
    specialPerk: 'Disciplined aerial dives maintain steady offense without wild swings.',
    accentColor: '#A855F7',
    avatarInitials: 'TB',
    description:
      'Chivalrous insectoid champion of South Kai known for crisp aerial feints and razor carapace kicks.',
    baseAge: 160,
  },
  {
    id: 'ow_caterpy',
    name: 'Caterpy',
    quadrant: 'SOUTH',
    quadrantLabel: 'South Galaxy · Trickster',
    title: 'Metamorphosis Contender',
    archetype: 'TECHNICIAN',
    difficultyTier: 4,
    difficultyLabel: 'Tier IV · Wildcard',
    powerLevel: 260_000_000,
    maxHp: 17_000_000,
    attackPower: 5_400,
    hpWeight: 0.95,
    atkWeight: 0.96,
    defenseRating: 0.12,
    evadeChance: 0.13,
    signatureMove: 'Bupa Cocoon Shock',
    specialPerk: 'Regenerates +2% HP inside his silky defensive weaves every few turns.',
    accentColor: '#22C55E',
    avatarInitials: 'CT',
    description:
      'Deceptively clever South Quadrant fighter who frustrates heavy hitters with tickle traps and silk cocoons.',
    baseAge: 140,
  },
  {
    id: 'ow_tolby',
    name: 'Tolby',
    quadrant: 'SOUTH',
    quadrantLabel: 'South Galaxy · Knight',
    title: 'Twin-Blade Paladin',
    archetype: 'ALL_ROUNDER',
    difficultyTier: 4,
    difficultyLabel: 'Tier IV · Veteran',
    powerLevel: 290_000_000,
    maxHp: 18_500_000,
    attackPower: 5_750,
    hpWeight: 1.0,
    atkWeight: 0.98,
    defenseRating: 0.13,
    evadeChance: 0.1,
    signatureMove: 'Aegis Lance Combo',
    specialPerk: 'Balanced shield-and-lance spacing reduces burst swings.',
    accentColor: '#EAB308',
    avatarInitials: 'TL',
    description:
      'Honorable four-armed guardian of South Kai’s inner ring who fights with methodical precision.',
    baseAge: 210,
  },
  {
    id: 'ow_tapkar',
    name: 'Tapkar',
    quadrant: 'WEST',
    quadrantLabel: 'West Galaxy · Sprinter',
    title: 'Supersonic Striker',
    archetype: 'SPEEDSTER',
    difficultyTier: 3,
    difficultyLabel: 'Tier III · Challenger',
    powerLevel: 195_000_000,
    maxHp: 14_500_000,
    attackPower: 5_100,
    hpWeight: 0.86,
    atkWeight: 1.01,
    defenseRating: 0.08,
    evadeChance: 0.16,
    signatureMove: 'Mach Dash Uppercut',
    specialPerk: 'Lightning sprint opens fights cleanly while trading away raw durability.',
    accentColor: '#34D399',
    avatarInitials: 'TK',
    description:
      'Wind-cutting West Galaxy runner whose blinding sprints test any opponent’s reaction speed.',
    baseAge: 175,
  },
  {
    id: 'ow_papoi',
    name: 'Papoi',
    quadrant: 'SOUTH',
    quadrantLabel: 'South Galaxy · Bruiser',
    title: 'Other World Brawler',
    archetype: 'HEAVYWEIGHT',
    difficultyTier: 3,
    difficultyLabel: 'Tier III · Challenger',
    powerLevel: 215_000_000,
    maxHp: 16_500_000,
    attackPower: 5_000,
    hpWeight: 1.12,
    atkWeight: 0.95,
    defenseRating: 0.12,
    evadeChance: 0.06,
    signatureMove: 'Cyclone Slam',
    specialPerk: 'Sturdy frame absorbs heavy punishment during early bracket bouts.',
    accentColor: '#FB923C',
    avatarInitials: 'PP',
    description:
      'Boisterous South Quadrant powerhouse eager to prove strength alone can claim Grand Kai’s crown.',
    baseAge: 310,
  },
];

export function getOtherworldFighterAgeText(
  fighter: { baseAge?: number; ageLabel?: string },
  worldYear = 750
): string {
  if (fighter.ageLabel) return fighter.ageLabel;
  if (typeof fighter.baseAge === 'number' && Number.isFinite(fighter.baseAge)) {
    const yearsPassed = Math.max(0, worldYear - 750);
    return `${Math.max(1, Math.round(fighter.baseAge + yearsPassed))} yrs`;
  }
  return 'Timeless';
}

export function getBalancedOtherworldStats(
  fighter: OtherworldFighter,
  player: PlayerProgress,
  effectivePL: number,
  roundIndex: 0 | 1 | 2,
  mode: 'BALANCED' | 'CANON'
): { powerLevel: number; maxHp: number; attackPower: number } {
  if (mode === 'CANON') {
    return {
      powerLevel: fighter.powerLevel,
      maxHp: fighter.maxHp,
      attackPower: fighter.attackPower,
    };
  }

  const playerHp = computePlayerMaxHp(player);
  const roundPLMult = roundIndex === 0 ? 0.78 : roundIndex === 1 ? 0.96 : 1.14;
  const tierFactor = 0.92 + fighter.difficultyTier * 0.015;
  const scaledPL = Math.max(1500, Math.round(effectivePL * roundPLMult * tierFactor));

  const roundHpMult = roundIndex === 0 ? 0.96 : roundIndex === 1 ? 1.24 : 1.52;
  const scaledHp = Math.max(950, Math.round(playerHp * roundHpMult * fighter.hpWeight));

  const roundAtkMult = roundIndex === 0 ? 0.145 : roundIndex === 1 ? 0.172 : 0.198;
  const scaledAtk = Math.max(85, Math.round(playerHp * roundAtkMult * fighter.atkWeight));

  return {
    powerLevel: scaledPL,
    maxHp: scaledHp,
    attackPower: scaledAtk,
  };
}

export function drawOtherworldBracketPool(): OtherworldFighter[] {
  const arr = [...OTHERWORLD_FIGHTERS];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
