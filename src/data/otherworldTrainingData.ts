import {
  AfterlifeAutoFocus,
  OtherworldKaiMasterId,
  OtherworldTrainingState,
  PlayerProgress,
} from '../types/game';
import { getAfterlifeNodeById } from './afterlifeMapData';
import { computeTrainingMomentumMultiplier } from './gameData';

export interface KaiRankTier {
  rank: number;
  title: string;
  minXp: number;
  bonusLabel: string;
}

export interface OtherworldKaiMaster {
  id: OtherworldKaiMasterId;
  name: string;
  title: string;
  planetName: string;
  spiritMultiplierName: string;
  focusLabel: string;
  description: string;
  accentText: string;
  borderColor: string;
  powerScale: number;
  strengthWeight: number;
  kiWeight: number;
  speedWeight: number;
  enduranceWeight: number;
  masteryBonus: number;
  ranks: KaiRankTier[];
}

export const OTHERWORLD_KAI_MASTERS: OtherworldKaiMaster[] = [
  {
    id: 'north_kai',
    name: 'North Kai (King Kai)',
    title: 'Master of Kaioken & Spirit Bomb',
    planetName: 'North Kai’s Planet (10x Gravity)',
    spiritMultiplierName: '10x Spirit Conditioning',
    focusLabel: '+Power & Endurance',
    description: 'Catch Bubbles, bonk Gregory, and refine Kaioken control on King Kai’s 10x gravity world.',
    accentText: 'text-emerald-300',
    borderColor: 'border-emerald-500/60',
    powerScale: 1.0,
    strengthWeight: 1.0,
    kiWeight: 1.15,
    speedWeight: 1.0,
    enduranceWeight: 1.3,
    masteryBonus: 6,
    ranks: [
      { rank: 1, title: 'Bubble-Chaser Initiate', minXp: 0, bonusLabel: '+10% Kaioken Stability' },
      { rank: 2, title: 'Gregory Striker', minXp: 120, bonusLabel: '+15% Spirit Power Gain' },
      { rank: 3, title: 'Kaioken Disciple', minXp: 300, bonusLabel: '+25% Kaioken & Form XP' },
      { rank: 4, title: 'Spirit Bomb Keeper', minXp: 600, bonusLabel: '+35% Otherworld Power Yield' },
    ],
  },
  {
    id: 'west_kai',
    name: 'West Kai',
    title: 'Mentor of Pikkon',
    planetName: 'West Kai’s Planet',
    spiritMultiplierName: 'Gale Reflex Mastery',
    focusLabel: '+Speed & Evasion',
    description: 'Competitive rival to King Kai whose high-tempo drills forge blindingly fast Afterimage dashes.',
    accentText: 'text-sky-300',
    borderColor: 'border-sky-500/60',
    powerScale: 1.15,
    strengthWeight: 1.0,
    kiWeight: 1.0,
    speedWeight: 1.6,
    enduranceWeight: 1.0,
    masteryBonus: 7,
    ranks: [
      { rank: 1, title: 'West Galaxy Runner', minXp: 0, bonusLabel: '+12% Speed Training Gain' },
      { rank: 2, title: 'Hyper-Tornado Striker', minXp: 140, bonusLabel: '+22% Speed Training Gain' },
      { rank: 3, title: 'Thunder Flash Contender', minXp: 340, bonusLabel: '+35% Speed & Ki Gain' },
      { rank: 4, title: 'West Quadrant Champion', minXp: 680, bonusLabel: '+45% Spirit Tempo Yield' },
    ],
  },
  {
    id: 'east_kai',
    name: 'East Kai',
    title: 'Sovereign of Speed & Ki Focus',
    planetName: 'East Kai’s Planet',
    spiritMultiplierName: 'Precision Ki Circuit',
    focusLabel: '+Ki Control & Mastery',
    description: 'Demanding speedway tactician who sharpens Ki conservation and rapid transformation flow.',
    accentText: 'text-cyan-300',
    borderColor: 'border-cyan-500/60',
    powerScale: 1.25,
    strengthWeight: 0.95,
    kiWeight: 1.65,
    speedWeight: 1.25,
    enduranceWeight: 1.0,
    masteryBonus: 9,
    ranks: [
      { rank: 1, title: 'Circuit Cadet', minXp: 0, bonusLabel: '+15% Ki Control Gain' },
      { rank: 2, title: 'Precision Channeler', minXp: 150, bonusLabel: '+25% Ki & Mastery Gain' },
      { rank: 3, title: 'Azure Velocity Ace', minXp: 360, bonusLabel: '+38% Form Mastery Yield' },
      { rank: 4, title: 'East Galaxy Sovereign', minXp: 720, bonusLabel: '+50% Ki Precision Yield' },
    ],
  },
  {
    id: 'south_kai',
    name: 'South Kai',
    title: 'Master of Heavy Tonnage',
    planetName: 'South Kai’s Planet',
    spiritMultiplierName: '40-Ton Spirit Iron',
    focusLabel: '+Strength & Power',
    description: 'Proud powerhouse trainer who stacks colossal celestial weights on fallen warriors.',
    accentText: 'text-orange-300',
    borderColor: 'border-orange-500/60',
    powerScale: 1.35,
    strengthWeight: 1.7,
    kiWeight: 0.95,
    speedWeight: 0.95,
    enduranceWeight: 1.35,
    masteryBonus: 8,
    ranks: [
      { rank: 1, title: '10-Ton Bearer', minXp: 0, bonusLabel: '+15% Strength Gain' },
      { rank: 2, title: '40-Ton Crusher', minXp: 160, bonusLabel: '+28% Strength & Endurance' },
      { rank: 3, title: 'South Galaxy Titan', minXp: 400, bonusLabel: '+42% Heavy Power Yield' },
      { rank: 4, title: 'Colossus of Heaven', minXp: 760, bonusLabel: '+55% Raw Might Yield' },
    ],
  },
  {
    id: 'grand_kai',
    name: 'Grand Kai',
    title: 'Overseer of the Four Quadrants',
    planetName: 'Grand Kai’s Planet & Palace',
    spiritMultiplierName: 'Heavenly Palace Rhythm',
    focusLabel: 'All Stats + Tournament Prep',
    description: 'Headmaster of the Otherworld Training Grounds and host of the Otherworld Budokai.',
    accentText: 'text-yellow-300',
    borderColor: 'border-yellow-500/65',
    powerScale: 1.65,
    strengthWeight: 1.35,
    kiWeight: 1.35,
    speedWeight: 1.35,
    enduranceWeight: 1.35,
    masteryBonus: 12,
    ranks: [
      { rank: 1, title: 'Palace Guest', minXp: 0, bonusLabel: '+20% Balanced Spirit Gains' },
      { rank: 2, title: 'Grand Kai Contender', minXp: 180, bonusLabel: '+35% All-Stat Gains' },
      { rank: 3, title: 'Heavenly Hall Vanguard', minXp: 450, bonusLabel: '+50% Form Mastery XP' },
      { rank: 4, title: 'Grand Kai’s Chosen', minXp: 850, bonusLabel: '+70% Otherworld Yield' },
    ],
  },
  {
    id: 'supreme_kai',
    name: 'Supreme Kai (Shin & Elder Kai)',
    title: 'Keeper of the Sacred World',
    planetName: 'Sacred World of the Kai',
    spiritMultiplierName: 'Divine Z-Sword Ritual',
    focusLabel: 'Peak Power & Divine Mastery',
    description: 'Train with the Z-Sword and Elder Kai’s latent potential unlock in the Kaioshin Realm.',
    accentText: 'text-fuchsia-300',
    borderColor: 'border-fuchsia-500/70',
    powerScale: 2.1,
    strengthWeight: 1.5,
    kiWeight: 1.65,
    speedWeight: 1.5,
    enduranceWeight: 1.5,
    masteryBonus: 16,
    ranks: [
      { rank: 1, title: 'Z-Sword Wielder', minXp: 0, bonusLabel: '+25% Divine Ki Control' },
      { rank: 2, title: 'Katchin Breaker', minXp: 220, bonusLabel: '+45% All-Stat Yield' },
      { rank: 3, title: 'Elder Kai Ritualist', minXp: 520, bonusLabel: '+65% Form Mastery XP' },
      { rank: 4, title: 'Kaioshin Ascendant', minXp: 980, bonusLabel: '+95% Spirit Power Yield' },
    ],
  },
];

export function getOtherworldKaiMaster(masterId?: OtherworldKaiMasterId): OtherworldKaiMaster {
  return (
    OTHERWORLD_KAI_MASTERS.find((m) => m.id === masterId) ?? OTHERWORLD_KAI_MASTERS[0]
  );
}

export function sanitizeOtherworldTraining(
  raw?: Partial<OtherworldTrainingState> | null
): OtherworldTrainingState {
  const validIds: OtherworldKaiMasterId[] = [
    'north_kai',
    'south_kai',
    'west_kai',
    'east_kai',
    'grand_kai',
    'supreme_kai',
  ];
  const activeMasterId: OtherworldKaiMasterId =
    raw?.activeMasterId && validIds.includes(raw.activeMasterId)
      ? raw.activeMasterId
      : 'north_kai';

  const masterProgress = {} as Record<OtherworldKaiMasterId, { xp: number; drillsCompleted: number }>;
  for (const id of validIds) {
    const entry = raw?.masterProgress?.[id];
    masterProgress[id] = {
      xp: typeof entry?.xp === 'number' && Number.isFinite(entry.xp) && entry.xp >= 0 ? Math.round(entry.xp) : 0,
      drillsCompleted:
        typeof entry?.drillsCompleted === 'number' &&
        Number.isFinite(entry.drillsCompleted) &&
        entry.drillsCompleted >= 0
          ? Math.round(entry.drillsCompleted)
          : 0,
    };
  }

  return {
    activeMasterId,
    masterProgress,
  };
}

export function getKaiRankForXp(masterId: OtherworldKaiMasterId, xp: number) {
  const master = getOtherworldKaiMaster(masterId);
  let currentTier = master.ranks[0];
  let nextTier: KaiRankTier | null = null;
  for (let i = 0; i < master.ranks.length; i++) {
    if (xp >= master.ranks[i].minXp) {
      currentTier = master.ranks[i];
      nextTier = master.ranks[i + 1] ?? null;
    }
  }
  return {
    rank: currentTier.rank,
    currentTier,
    nextTier,
  };
}

export function computeAfterlifeTickRates(player: PlayerProgress) {
  const ow = sanitizeOtherworldTraining(player.otherworldTraining);
  const master = getOtherworldKaiMaster(ow.activeMasterId);
  const masterXp = ow.masterProgress[master.id]?.xp ?? 0;
  const rankInfo = getKaiRankForXp(master.id, masterXp);
  const rankBoost = 1 + (rankInfo.rank - 1) * 0.22;

  const focus: AfterlifeAutoFocus = player.afterlifeTraining?.focus ?? 'BALANCED';
  const defaultNodeId =
    player.afterlifeLocation === 'GRAND_KAI_PALACE'
      ? 'grand_kai_palace'
      : player.afterlifeLocation === 'TRAINING_GROUNDS'
      ? 'otherworld_training_grounds'
      : player.afterlifeLocation === 'SNAKE_WAY'
      ? 'snake_way'
      : 'north_kai_planet';
  const targetNodeId = player.afterlifeTraining?.targetNodeId || defaultNodeId;
  const targetNode = getAfterlifeNodeById(targetNodeId);
  const realmBoost = 1 + Math.max(0, targetNode.powerMultiplier - 1) * 0.45;

  const momentumScale = computeTrainingMomentumMultiplier(player.basePowerLevel);

  const powerGain = Math.max(
    12,
    Math.round(52 * momentumScale * master.powerScale * rankBoost * realmBoost)
  );

  const strMult = focus === 'STRENGTH' ? 1.85 : 1;
  const kiMult = focus === 'KI' ? 1.85 : 1;
  const spdMult = focus === 'SPEED' ? 1.85 : 1;
  const endMult = focus === 'ENDURANCE' ? 1.85 : 1;
  const mastMult = focus === 'MASTERY' ? 2 : 1;

  return {
    masterId: master.id,
    masterName: master.name,
    focus,
    targetNodeId,
    realmName: targetNode.shortName,
    powerGain,
    strengthGain: Math.max(1, Math.round(2 * master.strengthWeight * rankBoost * strMult)),
    kiGain: Math.max(1, Math.round(2 * master.kiWeight * rankBoost * kiMult)),
    speedGain: Math.max(1, Math.round(2 * master.speedWeight * rankBoost * spdMult)),
    enduranceGain: Math.max(1, Math.round(2 * master.enduranceWeight * rankBoost * endMult)),
    zenkaiGain: player.raceId === 'saiyan' ? 8 : 0,
    masteryGain: Math.round(master.masteryBonus * mastMult),
    spiritXpGain: 14,
  };
}

export function computeHfilTickRates(player: PlayerProgress) {
  const focus: AfterlifeAutoFocus = player.afterlifeTraining?.focus ?? 'BALANCED';
  const momentumScale = computeTrainingMomentumMultiplier(player.basePowerLevel);
  const powerGain = Math.max(10, Math.round(42 * momentumScale));

  return {
    focus,
    powerGain,
    strengthGain: focus === 'STRENGTH' ? 5 : 3,
    kiGain: focus === 'KI' ? 4 : 1,
    speedGain: focus === 'SPEED' ? 4 : 1,
    enduranceGain: focus === 'ENDURANCE' ? 5 : 3,
    zenkaiGain: player.raceId === 'saiyan' ? 10 : 0,
    masteryGain: focus === 'MASTERY' ? 10 : 5,
  };
}

