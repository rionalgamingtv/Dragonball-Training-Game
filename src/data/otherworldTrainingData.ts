import {
  OtherworldKaiMasterId,
  OtherworldTrainingState,
  PlayerProgress,
} from '../types/game';

export interface OtherworldKaiRankTier {
  rank: 1 | 2 | 3;
  title: string;
  requiredXp: number;
  statMultiplier: number;
  powerMultiplier?: number;
  bonusLabel: string;
}

export interface OtherworldKaiMaster {
  id: OtherworldKaiMasterId;
  name: string;
  title: string;
  quadrantLabel: string;
  planetName: string;
  spiritMultiplierName: string;
  primaryStatLabel: string;
  trialName: string;
  trialDescription: string;
  trialStaminaCost: number;
  description: string;
  accentText: string;
  borderColor: string;
  badgeBg: string;
  accentHex: string;
  ranks: [OtherworldKaiRankTier, OtherworldKaiRankTier, OtherworldKaiRankTier];
}

export const INITIAL_OTHERWORLD_TRAINING: OtherworldTrainingState = {
  activeMasterId: 'south_kai',
  masterProgress: {
    south_kai: { xp: 0, drillsCompleted: 0 },
    east_kai: { xp: 0, drillsCompleted: 0 },
    west_kai: { xp: 0, drillsCompleted: 0 },
    grand_kai: { xp: 0, drillsCompleted: 0 },
  },
};

export const OTHERWORLD_KAI_MASTERS: OtherworldKaiMaster[] = [
  {
    id: 'south_kai',
    name: 'South Kai',
    title: 'South Quadrant Overseer',
    quadrantLabel: 'South Quadrant · Iron Grounds',
    planetName: "South Kai's Planet",
    spiritMultiplierName: 'Iron Spirit Might',
    primaryStatLabel: 'Spirit Strength Multiplier',
    trialName: '40-Ton Spirit Cuffs',
    trialDescription:
      'Channel your spirit under crushing Otherworld weights to forge colossal physical Strength and heavy Strike impact.',
    trialStaminaCost: 16,
    description:
      'Stern master of the South Quadrant who straps 40-ton spirit weights onto deceased warriors to multiply raw Strength.',
    accentText: 'text-amber-300',
    borderColor: 'border-amber-500/60',
    badgeBg: 'bg-amber-500/12',
    accentHex: '#F59E0B',
    ranks: [
      {
        rank: 1,
        title: 'Iron Spirit I',
        requiredXp: 100,
        statMultiplier: 1.2,
        bonusLabel: '1.20x Strength',
      },
      {
        rank: 2,
        title: 'Iron Spirit II',
        requiredXp: 300,
        statMultiplier: 1.4,
        bonusLabel: '1.40x Strength · +12% Strike Damage',
      },
      {
        rank: 3,
        title: 'Iron Titan III',
        requiredXp: 600,
        statMultiplier: 1.65,
        bonusLabel: '1.65x Strength · +20% Strike Damage',
      },
    ],
  },
  {
    id: 'east_kai',
    name: 'East Kai',
    title: 'East Quadrant Overseer',
    quadrantLabel: 'East Quadrant · Sky Circuits',
    planetName: "East Kai's Planet",
    spiritMultiplierName: 'Gale Spirit Velocity',
    primaryStatLabel: 'Spirit Speed Multiplier',
    trialName: 'Celestial Sky Sprint',
    trialDescription:
      'Dash through high-velocity spirit rings to multiply Speed, reflex evasion, and critical strike precision.',
    trialStaminaCost: 14,
    description:
      'Hyper-competitive speedster of the East Quadrant whose racing tracks sharpen spiritual velocity beyond mortal reflexes.',
    accentText: 'text-cyan-300',
    borderColor: 'border-cyan-500/60',
    badgeBg: 'bg-cyan-500/12',
    accentHex: '#22D3EE',
    ranks: [
      {
        rank: 1,
        title: 'Gale Step I',
        requiredXp: 100,
        statMultiplier: 1.2,
        bonusLabel: '1.20x Speed',
      },
      {
        rank: 2,
        title: 'Gale Step II',
        requiredXp: 300,
        statMultiplier: 1.4,
        bonusLabel: '1.40x Speed · +5% Evade',
      },
      {
        rank: 3,
        title: 'Flash Sovereign III',
        requiredXp: 600,
        statMultiplier: 1.65,
        bonusLabel: '1.65x Speed · +8% Evade & Crit',
      },
    ],
  },
  {
    id: 'west_kai',
    name: 'West Kai',
    title: 'West Quadrant Overseer',
    quadrantLabel: 'West Quadrant · Gale Dojo',
    planetName: "West Kai's Planet",
    spiritMultiplierName: 'Celestial Spirit Flow',
    primaryStatLabel: 'Spirit Ki Control Multiplier',
    trialName: 'Twin-Flame Ki Resonance',
    trialDescription:
      'Compress and release spirit aura at peak resonance to multiply Ki Control, Blast damage, and Ki efficiency.',
    trialStaminaCost: 15,
    description:
      'Mentor of Pikkon and martial tactician of the West Quadrant who refines pure spiritual Ki containment and Blast potency.',
    accentText: 'text-emerald-300',
    borderColor: 'border-emerald-500/60',
    badgeBg: 'bg-emerald-500/12',
    accentHex: '#10B981',
    ranks: [
      {
        rank: 1,
        title: 'Spirit Flow I',
        requiredXp: 100,
        statMultiplier: 1.2,
        bonusLabel: '1.20x Ki Control',
      },
      {
        rank: 2,
        title: 'Spirit Flow II',
        requiredXp: 300,
        statMultiplier: 1.4,
        bonusLabel: '1.40x Ki Control · -12% Ki Drain',
      },
      {
        rank: 3,
        title: 'Astral Conduit III',
        requiredXp: 600,
        statMultiplier: 1.65,
        bonusLabel: '1.65x Ki Control · -20% Ki Drain & +15% Blast Dmg',
      },
    ],
  },
  {
    id: 'grand_kai',
    name: 'Grand Kai',
    title: 'Supreme Overseer of the Four Quadrants',
    quadrantLabel: 'Heaven Summit · Grand Kai Planet',
    planetName: "Grand Kai's Planet",
    spiritMultiplierName: 'Sovereign Spirit Harmony',
    primaryStatLabel: 'Spirit Endurance & Power Multiplier',
    trialName: 'Summit Halo Enlightenment',
    trialDescription:
      'Synchronize celestial rhythm at Grand Kai’s Summit to multiply Endurance, Max HP, Combat Power Level, and turn regen.',
    trialStaminaCost: 18,
    description:
      'Ruler of all four Quadrant Kais who unlocks the deepest Halo-forged Endurance, Combat Power, and celestial vitality.',
    accentText: 'text-purple-300',
    borderColor: 'border-purple-500/60',
    badgeBg: 'bg-purple-500/12',
    accentHex: '#C084FC',
    ranks: [
      {
        rank: 1,
        title: 'Halo Harmony I',
        requiredXp: 120,
        statMultiplier: 1.2,
        powerMultiplier: 1.15,
        bonusLabel: '1.20x Endurance · 1.15x Combat Power',
      },
      {
        rank: 2,
        title: 'Halo Harmony II',
        requiredXp: 350,
        statMultiplier: 1.4,
        powerMultiplier: 1.3,
        bonusLabel: '1.40x Endurance · 1.30x Power · +15% Max HP & +3% Regen',
      },
      {
        rank: 3,
        title: 'Grand Halo Apex III',
        requiredXp: 700,
        statMultiplier: 1.65,
        powerMultiplier: 1.5,
        bonusLabel: '1.65x Endurance · 1.50x Power · +25% Max HP & +5% Regen',
      },
    ],
  },
];

export function sanitizeOtherworldTraining(
  raw?: Partial<OtherworldTrainingState> | null
): OtherworldTrainingState {
  const validIds: OtherworldKaiMasterId[] = ['south_kai', 'east_kai', 'west_kai', 'grand_kai'];
  const activeMasterId: OtherworldKaiMasterId =
    raw?.activeMasterId && validIds.includes(raw.activeMasterId)
      ? raw.activeMasterId
      : INITIAL_OTHERWORLD_TRAINING.activeMasterId;

  const sanitizeProgress = (id: OtherworldKaiMasterId) => {
    const entry = raw?.masterProgress?.[id];
    const xp =
      typeof entry?.xp === 'number' && Number.isFinite(entry.xp) && entry.xp >= 0
        ? Math.floor(entry.xp)
        : 0;
    const drillsCompleted =
      typeof entry?.drillsCompleted === 'number' &&
      Number.isFinite(entry.drillsCompleted) &&
      entry.drillsCompleted >= 0
        ? Math.floor(entry.drillsCompleted)
        : 0;
    return { xp, drillsCompleted };
  };

  return {
    activeMasterId,
    masterProgress: {
      south_kai: sanitizeProgress('south_kai'),
      east_kai: sanitizeProgress('east_kai'),
      west_kai: sanitizeProgress('west_kai'),
      grand_kai: sanitizeProgress('grand_kai'),
    },
  };
}

export function getOtherworldKaiMaster(id: OtherworldKaiMasterId): OtherworldKaiMaster {
  return OTHERWORLD_KAI_MASTERS.find((m) => m.id === id) ?? OTHERWORLD_KAI_MASTERS[0];
}

export function getKaiRankForXp(masterId: OtherworldKaiMasterId, xp: number): {
  rank: 0 | 1 | 2 | 3;
  rankLabel: string;
  currentTier: OtherworldKaiRankTier | null;
  nextTier: OtherworldKaiRankTier | null;
  progressPct: number;
  xpToNext: number;
} {
  const master = getOtherworldKaiMaster(masterId);
  const safeXp = Math.max(0, Math.floor(xp));
  const [t1, t2, t3] = master.ranks;

  if (safeXp >= t3.requiredXp) {
    return {
      rank: 3,
      rankLabel: t3.title,
      currentTier: t3,
      nextTier: null,
      progressPct: 100,
      xpToNext: 0,
    };
  }
  if (safeXp >= t2.requiredXp) {
    const span = t3.requiredXp - t2.requiredXp;
    return {
      rank: 2,
      rankLabel: t2.title,
      currentTier: t2,
      nextTier: t3,
      progressPct: Math.min(100, Math.round(((safeXp - t2.requiredXp) / span) * 100)),
      xpToNext: t3.requiredXp - safeXp,
    };
  }
  if (safeXp >= t1.requiredXp) {
    const span = t2.requiredXp - t1.requiredXp;
    return {
      rank: 1,
      rankLabel: t1.title,
      currentTier: t1,
      nextTier: t2,
      progressPct: Math.min(100, Math.round(((safeXp - t1.requiredXp) / span) * 100)),
      xpToNext: t2.requiredXp - safeXp,
    };
  }
  return {
    rank: 0,
    rankLabel: 'Unawakened',
    currentTier: null,
    nextTier: t1,
    progressPct: Math.min(100, Math.round((safeXp / t1.requiredXp) * 100)),
    xpToNext: t1.requiredXp - safeXp,
  };
}

export interface SpiritMultiplierSummary {
  strengthMult: number;
  speedMult: number;
  kiMult: number;
  enduranceMult: number;
  powerMult: number;
  strikeDamageMult: number;
  evadeBonus: number;
  critBonus: number;
  blastDamageMult: number;
  kiDrainMult: number;
  maxHpMult: number;
  spiritRegenPct: number;
  haloBonusActive: boolean;
  anyUnlocked: boolean;
  ranks: Record<OtherworldKaiMasterId, 0 | 1 | 2 | 3>;
}

export function getSpiritMultiplierSummary(player: PlayerProgress): SpiritMultiplierSummary {
  const state = sanitizeOtherworldTraining(player.otherworldTraining);
  const haloBonusActive = Boolean(player.isDead);
  const haloAdd = haloBonusActive ? 0.1 : 0;

  const southRank = getKaiRankForXp('south_kai', state.masterProgress.south_kai.xp);
  const eastRank = getKaiRankForXp('east_kai', state.masterProgress.east_kai.xp);
  const westRank = getKaiRankForXp('west_kai', state.masterProgress.west_kai.xp);
  const grandRank = getKaiRankForXp('grand_kai', state.masterProgress.grand_kai.xp);

  const strengthMult =
    southRank.currentTier != null
      ? Number((southRank.currentTier.statMultiplier + haloAdd).toFixed(2))
      : 1;
  const speedMult =
    eastRank.currentTier != null
      ? Number((eastRank.currentTier.statMultiplier + haloAdd).toFixed(2))
      : 1;
  const kiMult =
    westRank.currentTier != null
      ? Number((westRank.currentTier.statMultiplier + haloAdd).toFixed(2))
      : 1;
  const enduranceMult =
    grandRank.currentTier != null
      ? Number((grandRank.currentTier.statMultiplier + haloAdd).toFixed(2))
      : 1;
  const powerMult =
    grandRank.currentTier?.powerMultiplier != null
      ? Number((grandRank.currentTier.powerMultiplier + (haloBonusActive ? 0.08 : 0)).toFixed(2))
      : 1;

  const strikeDamageMult = southRank.rank >= 3 ? 1.2 : southRank.rank === 2 ? 1.12 : 1;
  const evadeBonus = eastRank.rank >= 3 ? 0.08 : eastRank.rank === 2 ? 0.05 : 0;
  const critBonus = eastRank.rank >= 3 ? 0.08 : 0;
  const blastDamageMult = westRank.rank >= 3 ? 1.15 : 1;
  const kiDrainMult = westRank.rank >= 3 ? 0.8 : westRank.rank === 2 ? 0.88 : 1;
  const maxHpMult = grandRank.rank >= 3 ? 1.25 : grandRank.rank === 2 ? 1.15 : 1;
  const spiritRegenPct = grandRank.rank >= 3 ? 0.05 : grandRank.rank === 2 ? 0.03 : 0;

  return {
    strengthMult,
    speedMult,
    kiMult,
    enduranceMult,
    powerMult,
    strikeDamageMult,
    evadeBonus,
    critBonus,
    blastDamageMult,
    kiDrainMult,
    maxHpMult,
    spiritRegenPct,
    haloBonusActive,
    anyUnlocked:
      southRank.rank > 0 || eastRank.rank > 0 || westRank.rank > 0 || grandRank.rank > 0,
    ranks: {
      south_kai: southRank.rank,
      east_kai: eastRank.rank,
      west_kai: westRank.rank,
      grand_kai: grandRank.rank,
    },
  };
}
