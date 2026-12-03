import {
  AllyId,
  BountyKind,
  PlayerProgress,
  PotentialUpgradeId,
  WarriorBounty,
} from '../types/game';

export interface ZFighterAlly {
  id: AllyId;
  name: string;
  title: string;
  assistName: string;
  assistSummary: string;
  passiveSummary: string;
  requiredBasePL: number;
  costZeni: number;
  cooldownTurns: number;
  damageScale: number;
  healHpPct: number;
  restoreKiPct: number;
  blindTurns: number;
  evadeBoost: number;
  zenkaiBoost: number;
  piercesBarrier: boolean;
  beamColor: string;
  beamSecondary: string;
  dojoZeniBonusPct: number;
  dojoPLBonusPct: number;
  dojoStaminaDiscountPct: number;
  dojoMasteryBonusPct: number;
  dojoZenkaiBonus: number;
}

export const Z_FIGHTER_ALLIES: ZFighterAlly[] = [
  {
    id: 'krillin',
    name: 'Krillin',
    title: 'Earth’s Tactical Veteran',
    assistName: 'Destructo Disc & Senzu Toss',
    assistSummary: 'Barrier-piercing disc strike + heals 18% HP mid-battle',
    passiveSummary: '+15% Zeni payouts in Dojo training',
    requiredBasePL: 500,
    costZeni: 1200,
    cooldownTurns: 3,
    damageScale: 0.14,
    healHpPct: 0.18,
    restoreKiPct: 0.1,
    blindTurns: 0,
    evadeBoost: 0,
    zenkaiBoost: 0,
    piercesBarrier: true,
    beamColor: '#FACC15',
    beamSecondary: '#FEF08A',
    dojoZeniBonusPct: 15,
    dojoPLBonusPct: 0,
    dojoStaminaDiscountPct: 0,
    dojoMasteryBonusPct: 0,
    dojoZenkaiBonus: 0,
  },
  {
    id: 'piccolo',
    name: 'Piccolo',
    title: 'Namekian Strategist',
    assistName: 'Makankosappo Twin Piercer',
    assistSummary: 'Pierces enemy guard + restores 20% HP and 15% Ki',
    passiveSummary: '+10% Base PL & +10% Form Mastery XP in Dojo',
    requiredBasePL: 3500,
    costZeni: 4500,
    cooldownTurns: 3,
    damageScale: 0.17,
    healHpPct: 0.2,
    restoreKiPct: 0.15,
    blindTurns: 0,
    evadeBoost: 0.2,
    zenkaiBoost: 0,
    piercesBarrier: true,
    beamColor: '#A855F7',
    beamSecondary: '#FDE047',
    dojoZeniBonusPct: 0,
    dojoPLBonusPct: 10,
    dojoStaminaDiscountPct: 0,
    dojoMasteryBonusPct: 10,
    dojoZenkaiBonus: 0,
  },
  {
    id: 'trunks',
    name: 'Future Trunks',
    title: 'Time-Patrol Swordsman',
    assistName: 'Burning Attack Flash',
    assistSummary: 'High-impact golden blast + blinds enemy (-65% attack) for 1 turn',
    passiveSummary: '+18% Form Mastery XP & +10% Zeni in Dojo',
    requiredBasePL: 25000,
    costZeni: 18000,
    cooldownTurns: 3,
    damageScale: 0.2,
    healHpPct: 0.08,
    restoreKiPct: 0.12,
    blindTurns: 1,
    evadeBoost: 0.25,
    zenkaiBoost: 0,
    piercesBarrier: false,
    beamColor: '#F59E0B',
    beamSecondary: '#C084FC',
    dojoZeniBonusPct: 10,
    dojoPLBonusPct: 5,
    dojoStaminaDiscountPct: 0,
    dojoMasteryBonusPct: 18,
    dojoZenkaiBonus: 0,
  },
  {
    id: 'android18',
    name: 'Android 18',
    title: 'Infinite Energy Striker',
    assistName: 'Infinite Photon Blitz',
    assistSummary: 'Rapid energy combo + restores 45% Max Ki immediately',
    passiveSummary: '-12% Dojo Stamina Cost & +12% Zeni payouts',
    requiredBasePL: 120000,
    costZeni: 45000,
    cooldownTurns: 3,
    damageScale: 0.21,
    healHpPct: 0.1,
    restoreKiPct: 0.45,
    blindTurns: 0,
    evadeBoost: 0.2,
    zenkaiBoost: 0,
    piercesBarrier: false,
    beamColor: '#38BDF8',
    beamSecondary: '#E0F2FE',
    dojoZeniBonusPct: 12,
    dojoPLBonusPct: 8,
    dojoStaminaDiscountPct: 12,
    dojoMasteryBonusPct: 0,
    dojoZenkaiBonus: 0,
  },
  {
    id: 'vegeta',
    name: 'Vegeta',
    title: 'Saiyan Rival Prince',
    assistName: 'Big Bang Finale',
    assistSummary: 'Devastating piercing blast + +25% Saiyan Zenkai charge',
    passiveSummary: '+15% Drill Base PL & +6 Zenkai per Dojo drill',
    requiredBasePL: 800000,
    costZeni: 120000,
    cooldownTurns: 3,
    damageScale: 0.25,
    healHpPct: 0,
    restoreKiPct: 0.2,
    blindTurns: 0,
    evadeBoost: 0.15,
    zenkaiBoost: 25,
    piercesBarrier: true,
    beamColor: '#3B82F6',
    beamSecondary: '#FACC15',
    dojoZeniBonusPct: 0,
    dojoPLBonusPct: 15,
    dojoStaminaDiscountPct: 0,
    dojoMasteryBonusPct: 8,
    dojoZenkaiBonus: 6,
  },
  {
    id: 'goku',
    name: 'Son Goku',
    title: 'Earth’s Mightiest Hero',
    assistName: 'Instant Kamehameha',
    assistSummary: 'Apex barrier-shattering Kamehameha + +50% Evade + 25% Ki restore',
    passiveSummary: '+22% Drill Base PL & +15% Form Mastery XP',
    requiredBasePL: 5000000,
    costZeni: 350000,
    cooldownTurns: 3,
    damageScale: 0.3,
    healHpPct: 0.12,
    restoreKiPct: 0.25,
    blindTurns: 1,
    evadeBoost: 0.5,
    zenkaiBoost: 15,
    piercesBarrier: true,
    beamColor: '#0EA5E9',
    beamSecondary: '#F8FAFC',
    dojoZeniBonusPct: 10,
    dojoPLBonusPct: 22,
    dojoStaminaDiscountPct: 8,
    dojoMasteryBonusPct: 15,
    dojoZenkaiBonus: 4,
  },
];

export function getAllyById(id: AllyId | null | undefined): ZFighterAlly | undefined {
  if (!id) return undefined;
  return Z_FIGHTER_ALLIES.find((a) => a.id === id);
}

export function sanitizeUnlockedAllies(raw: unknown): AllyId[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set(Z_FIGHTER_ALLIES.map((a) => a.id));
  return Array.from(
    new Set(raw.filter((id): id is AllyId => typeof id === 'string' && valid.has(id as AllyId)))
  );
}

export function getActiveAllyBonuses(player: Pick<PlayerProgress, 'activeAllyId'>): {
  ally: ZFighterAlly | undefined;
  plMultiplier: number;
  zeniMultiplier: number;
  staminaCostMultiplier: number;
  masteryMultiplier: number;
  zenkaiBonus: number;
} {
  const ally = getAllyById(player.activeAllyId);
  if (!ally) {
    return {
      ally: undefined,
      plMultiplier: 1,
      zeniMultiplier: 1,
      staminaCostMultiplier: 1,
      masteryMultiplier: 1,
      zenkaiBonus: 0,
    };
  }
  return {
    ally,
    plMultiplier: 1 + ally.dojoPLBonusPct / 100,
    zeniMultiplier: 1 + ally.dojoZeniBonusPct / 100,
    staminaCostMultiplier: Math.max(0.7, 1 - ally.dojoStaminaDiscountPct / 100),
    masteryMultiplier: 1 + ally.dojoMasteryBonusPct / 100,
    zenkaiBonus: ally.dojoZenkaiBonus,
  };
}

export interface SenzuGardenConfig {
  level: number;
  beansPerHarvest: number;
  growthDurationMs: number;
  upgradeCostZeni: number;
  requiredBasePL: number;
}

export const MAX_SENZU_GARDEN_LEVEL = 5;

export const SENZU_GARDEN_TIERS: SenzuGardenConfig[] = [
  { level: 1, beansPerHarvest: 1, growthDurationMs: 60_000, upgradeCostZeni: 0, requiredBasePL: 0 },
  { level: 2, beansPerHarvest: 2, growthDurationMs: 52_000, upgradeCostZeni: 2200, requiredBasePL: 1500 },
  { level: 3, beansPerHarvest: 3, growthDurationMs: 45_000, upgradeCostZeni: 8500, requiredBasePL: 18000 },
  { level: 4, beansPerHarvest: 4, growthDurationMs: 38_000, upgradeCostZeni: 28000, requiredBasePL: 250000 },
  { level: 5, beansPerHarvest: 5, growthDurationMs: 30_000, upgradeCostZeni: 80000, requiredBasePL: 2000000 },
];

export function getSenzuGardenConfig(level: number | undefined): SenzuGardenConfig {
  const safeLv =
    typeof level === 'number' && Number.isFinite(level)
      ? Math.max(1, Math.min(MAX_SENZU_GARDEN_LEVEL, Math.round(level)))
      : 1;
  return SENZU_GARDEN_TIERS[safeLv - 1] ?? SENZU_GARDEN_TIERS[0];
}

export interface PotentialUpgradeMeta {
  id: PotentialUpgradeId;
  name: string;
  effectLabel: string;
  description: string;
  baseCostZeni: number;
  baseRequiredPL: number;
}

export const MAX_POTENTIAL_LEVEL = 10;

export const POTENTIAL_UPGRADES: PotentialUpgradeMeta[] = [
  {
    id: 'muscle_density',
    name: 'Muscle Density Conditioning',
    effectLabel: '+6% Strength & Endurance drill gains per rank',
    description: 'Condenses muscle fibers under high gravity to multiply physical training gains.',
    baseCostZeni: 900,
    baseRequiredPL: 1500,
  },
  {
    id: 'ki_compression',
    name: 'Ki Compression Core',
    effectLabel: '+120 Max Ki & +6% Ki Control gains per rank',
    description: 'Expands your internal Ki reservoir and sharpens signature beam efficiency.',
    baseCostZeni: 1000,
    baseRequiredPL: 1500,
  },
  {
    id: 'autonomous_reflex',
    name: 'Autonomous Combat Reflex',
    effectLabel: '+1.5% Battle Dodge & +6% Speed gains per rank',
    description: 'Trains subconscious reaction timing so limbs evade lethal strikes automatically.',
    baseCostZeni: 1100,
    baseRequiredPL: 2500,
  },
  {
    id: 'spirit_resonance',
    name: 'Spirit & Zenkai Resonance',
    effectLabel: '+8% Dojo Base PL gains per rank',
    description: 'Harmonizes mind and body to convert every gravity drill into explosive Base PL.',
    baseCostZeni: 1400,
    baseRequiredPL: 4000,
  },
];

export const DEFAULT_POTENTIAL_UPGRADES: Record<PotentialUpgradeId, number> = {
  muscle_density: 0,
  ki_compression: 0,
  autonomous_reflex: 0,
  spirit_resonance: 0,
};

export function sanitizePotentialUpgrades(raw: unknown): Record<PotentialUpgradeId, number> {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const clamp = (val: unknown) =>
    typeof val === 'number' && Number.isFinite(val)
      ? Math.max(0, Math.min(MAX_POTENTIAL_LEVEL, Math.round(val)))
      : 0;
  return {
    muscle_density: clamp(src.muscle_density),
    ki_compression: clamp(src.ki_compression),
    autonomous_reflex: clamp(src.autonomous_reflex),
    spirit_resonance: clamp(src.spirit_resonance),
  };
}

export function getPotentialUpgradeCost(meta: PotentialUpgradeMeta, currentLevel: number): {
  costZeni: number;
  requiredBasePL: number;
} {
  const lv = Math.max(0, Math.min(MAX_POTENTIAL_LEVEL, currentLevel));
  return {
    costZeni: Math.round(meta.baseCostZeni * Math.pow(1.72, lv)),
    requiredBasePL: Math.round(meta.baseRequiredPL * Math.pow(2.15, lv)),
  };
}

export function getPotentialBonuses(player: Pick<PlayerProgress, 'potentialUpgrades'>): {
  strEndMult: number;
  kiMult: number;
  speedMult: number;
  basePLMult: number;
  battleEvadeBonus: number;
  techDamageMult: number;
} {
  const levels = sanitizePotentialUpgrades(player.potentialUpgrades);
  return {
    strEndMult: 1 + levels.muscle_density * 0.06,
    kiMult: 1 + levels.ki_compression * 0.06,
    speedMult: 1 + levels.autonomous_reflex * 0.06,
    basePLMult: 1 + levels.spirit_resonance * 0.08,
    battleEvadeBonus: levels.autonomous_reflex * 0.015,
    techDamageMult: 1 + levels.ki_compression * 0.04,
  };
}

const BOUNTY_TEMPLATES: Array<{
  kind: BountyKind;
  title: string;
  description: (target: number) => string;
  baseTarget: number;
  zenMult: number;
  plFactor: number;
  senzu: number;
}> = [
  {
    kind: 'DRILLS',
    title: 'Gravity Chamber Grind',
    description: (t) => `Complete ${t} manual or auto-training Gravity Drills.`,
    baseTarget: 12,
    zenMult: 1,
    plFactor: 0.04,
    senzu: 1,
  },
  {
    kind: 'BATTLES',
    title: 'Saga Combat Victor',
    description: (t) => `Win ${t} battle${t > 1 ? 's' : ''} in the Saga Battles Arena.`,
    baseTarget: 2,
    zenMult: 1.35,
    plFactor: 0.06,
    senzu: 1,
  },
  {
    kind: 'PLANET_OR_SPAR',
    title: 'Off-World & Master Conditioning',
    description: (t) => `Train on a Galaxy Planet or spar with your Mentor ${t} times.`,
    baseTarget: 3,
    zenMult: 1.15,
    plFactor: 0.045,
    senzu: 0,
  },
  {
    kind: 'REST_OR_HARVEST',
    title: 'Ki Recovery & Senzu Care',
    description: (t) => `Rest/Meditate or harvest Korin’s Senzu Greenhouse ${t} times.`,
    baseTarget: 3,
    zenMult: 0.9,
    plFactor: 0.035,
    senzu: 1,
  },
  {
    kind: 'DRAGON_SEARCH',
    title: 'Radar Expedition',
    description: (t) => `Launch ${t} Dragon Radar searches across Earth, Namek, or Super realms.`,
    baseTarget: 2,
    zenMult: 1.1,
    plFactor: 0.04,
    senzu: 1,
  },
];

export function generateWarriorBounties(basePowerLevel: number): WarriorBounty[] {
  const safePL = Math.max(1500, Number.isFinite(basePowerLevel) ? basePowerLevel : 1500);
  const shuffled = [...BOUNTY_TEMPLATES].sort(() => Math.random() - 0.5).slice(0, 3);
  const scaleZeni = Math.round(650 + Math.sqrt(safePL) * 14);
  const stamp = Date.now();
  return shuffled.map((tpl, idx) => {
    const target = tpl.baseTarget;
    return {
      id: `bounty_${tpl.kind}_${stamp}_${idx}`,
      kind: tpl.kind,
      title: tpl.title,
      description: tpl.description(target),
      progress: 0,
      target,
      rewardZeni: Math.round(scaleZeni * tpl.zenMult),
      rewardBasePL: Math.max(250, Math.round(safePL * tpl.plFactor)),
      rewardSenzu: tpl.senzu,
      claimed: false,
    };
  });
}

export function sanitizeBounties(raw: unknown, basePowerLevel: number): WarriorBounty[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return generateWarriorBounties(basePowerLevel);
  }
  const validKinds = new Set<BountyKind>([
    'DRILLS',
    'BATTLES',
    'PLANET_OR_SPAR',
    'REST_OR_HARVEST',
    'DRAGON_SEARCH',
  ]);
  const cleaned = raw
    .filter((item): item is WarriorBounty => {
      if (!item || typeof item !== 'object') return false;
      const b = item as WarriorBounty;
      return (
        typeof b.id === 'string' &&
        validKinds.has(b.kind) &&
        typeof b.title === 'string' &&
        typeof b.description === 'string' &&
        typeof b.target === 'number' &&
        Number.isFinite(b.target) &&
        b.target > 0
      );
    })
    .slice(0, 3)
    .map((b) => ({
      ...b,
      progress: Math.max(0, Math.min(b.target, Math.round(b.progress || 0))),
      rewardZeni: Math.max(100, Math.round(b.rewardZeni || 500)),
      rewardBasePL: Math.max(100, Math.round(b.rewardBasePL || 200)),
      rewardSenzu: Math.max(0, Math.round(b.rewardSenzu || 0)),
      claimed: Boolean(b.claimed),
    }));
  return cleaned.length > 0 ? cleaned : generateWarriorBounties(basePowerLevel);
}

export function advanceBounties(
  bounties: WarriorBounty[] | undefined,
  kind: BountyKind,
  amount: number = 1
): WarriorBounty[] | undefined {
  if (!Array.isArray(bounties) || bounties.length === 0) return bounties;
  let changed = false;
  const next = bounties.map((b) => {
    if (b.kind !== kind || b.claimed || b.progress >= b.target) return b;
    changed = true;
    return {
      ...b,
      progress: Math.min(b.target, b.progress + amount),
    };
  });
  return changed ? next : bounties;
}
