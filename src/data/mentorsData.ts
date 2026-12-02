import {
  CapsuleTechId,
  FusionModeId,
  LivingMentorId,
  PlayerProgress,
} from '../types/game';

export const MAX_MENTOR_BOND_LEVEL = 5;

export interface LivingMentor {
  id: LivingMentorId;
  name: string;
  title: string;
  location: string;
  requiredBasePL: number;
  unlockCostZeni: number;
  drillPLBonusPct: number;
  masteryBonusPct: number;
  battleDefensePct: number;
  battleEvadePct: number;
  specialtyStat: 'strength' | 'kiControl' | 'speed' | 'endurance' | 'all';
  passiveSummary: string;
  sparQuote: string;
}

export const LIVING_MENTORS: LivingMentor[] = [
  {
    id: 'roshi',
    name: 'Master Roshi',
    title: 'Turtle Hermit Grandmaster',
    location: 'Kame House',
    requiredBasePL: 50,
    unlockCostZeni: 200,
    drillPLBonusPct: 16,
    masteryBonusPct: 10,
    battleDefensePct: 5,
    battleEvadePct: 4,
    specialtyStat: 'kiControl',
    passiveSummary: '+16% Drill PL (scales with Bond) · +10% Form Mastery · Turtle School Ki control',
    sparQuote: '“Move well, study well, play well, eat well, and rest plenty—that is the Turtle Hermit way!”',
  },
  {
    id: 'korin',
    name: 'Master Korin',
    title: 'Sacred Tower Immortal',
    location: 'Korin Tower',
    requiredBasePL: 500,
    unlockCostZeni: 750,
    drillPLBonusPct: 22,
    masteryBonusPct: 14,
    battleDefensePct: 8,
    battleEvadePct: 10,
    specialtyStat: 'speed',
    passiveSummary: '+22% Drill PL · +10% Battle Evasion · Sprints & stamina conditioning',
    sparQuote: '“If you want the Sacred Water, predict my movements before my staff even shifts!”',
  },
  {
    id: 'piccolo',
    name: 'Piccolo',
    title: 'Demon Clan Tactician',
    location: 'Rocky Wastelands',
    requiredBasePL: 5000,
    unlockCostZeni: 3500,
    drillPLBonusPct: 30,
    masteryBonusPct: 20,
    battleDefensePct: 18,
    battleEvadePct: 8,
    specialtyStat: 'endurance',
    passiveSummary: '+30% Drill PL · +18% Battle Guard & Endurance · +20% Mastery XP',
    sparQuote: '“Stop hesitating! Dodge with your instincts, not your eyes!”',
  },
  {
    id: 'vegeta',
    name: 'Vegeta',
    title: 'Prince of All Saiyans',
    location: '300x Capsule Gravity Wing',
    requiredBasePL: 150000,
    unlockCostZeni: 18000,
    drillPLBonusPct: 42,
    masteryBonusPct: 25,
    battleDefensePct: 14,
    battleEvadePct: 10,
    specialtyStat: 'strength',
    passiveSummary: '+42% Drill PL · +25% Mastery XP · Relentless Strength & Zenkai grit',
    sparQuote: '“Push past your limits or step out of my gravity room!”',
  },
  {
    id: 'elder_kai',
    name: 'Elder Kai',
    title: '15th Generation Supreme Kai',
    location: 'Sacred World of the Kai',
    requiredBasePL: 15000000,
    unlockCostZeni: 85000,
    drillPLBonusPct: 55,
    masteryBonusPct: 45,
    battleDefensePct: 16,
    battleEvadePct: 14,
    specialtyStat: 'all',
    passiveSummary: '+55% Drill PL · +45% Form Mastery XP · Latent potential awakening',
    sparQuote: '“Sit still while I draw out power beyond your ordinary transformations!”',
  },
  {
    id: 'whis',
    name: 'Whis',
    title: 'Angel Attendant of Universe 7',
    location: 'Beerus’s Temple',
    requiredBasePL: 5000000000,
    unlockCostZeni: 650000,
    drillPLBonusPct: 85,
    masteryBonusPct: 60,
    battleDefensePct: 22,
    battleEvadePct: 28,
    specialtyStat: 'all',
    passiveSummary: '+85% Drill PL · +28% Autonomous Battle Evasion · Divine Angelic insight',
    sparQuote: '“Let your body react on its own without wasting a single thought.”',
  },
];

export interface FusionModeConfig {
  id: FusionModeId;
  name: string;
  subtitle: string;
  multiplier: number;
  damageReductionPct: number;
  durationMs: number;
  cooldownMs: number;
  requiredBasePL: number;
  costZeni: number;
  description: string;
}

export const FUSION_MODES: FusionModeConfig[] = [
  {
    id: 'METAMORAN',
    name: 'Metamoran Fusion Dance',
    subtitle: '2.5x Combat Power Surge',
    multiplier: 2.5,
    damageReductionPct: 0.08,
    durationMs: 45_000,
    cooldownMs: 120_000,
    requiredBasePL: 50_000,
    costZeni: 0,
    description:
      'Synchronize your ki in a flawless Metamoran Fusion Dance for 45 seconds of 2.5x Combat PL and Ki surge.',
  },
  {
    id: 'POTARA',
    name: 'Potara Earring Fusion',
    subtitle: '3.2x Supreme Combat Power Surge',
    multiplier: 3.2,
    damageReductionPct: 0.16,
    durationMs: 60_000,
    cooldownMs: 180_000,
    requiredBasePL: 2_500_000,
    costZeni: 12_000,
    description:
      'Clasp twin Kaioshin Potara Earrings for 60 seconds of 3.2x Combat PL and 16% battle damage mitigation.',
  },
];

export interface CapsuleTechUpgrade {
  id: CapsuleTechId;
  name: string;
  category: string;
  requiredBasePL: number;
  costZeni: number;
  effectSummary: string;
}

export const CAPSULE_TECH_UPGRADES: CapsuleTechUpgrade[] = [
  {
    id: 'med_pod',
    name: 'Auto-Med Stamina Pod',
    category: 'Recovery Systems',
    requiredBasePL: 250,
    costZeni: 1800,
    effectSummary: 'Permanently grants +30 Max Stamina and +25% faster Meditation recovery.',
  },
  {
    id: 'ki_capacitor',
    name: 'High-Yield Ki Capacitor',
    category: 'Bio-Energy',
    requiredBasePL: 1500,
    costZeni: 4200,
    effectSummary: 'Grants +250 Max Ki and boosts Ki restored by Charge & Guard in Saga Battles.',
  },
  {
    id: 'scouter_mk2',
    name: 'Tactical Scouter Mk. II',
    category: 'Combat Telemetry',
    requiredBasePL: 12000,
    costZeni: 11000,
    effectSummary: '+15% Critical Strike chance in Saga Battles and +20% Boss Zeni payouts.',
  },
  {
    id: 'gravity_stabilizer',
    name: 'Gravity Stabilizer Core',
    category: 'Chamber Engineering',
    requiredBasePL: 45000,
    costZeni: 24000,
    effectSummary: 'Reduces Gravity Collapse fatal risk by 30% and speeds body acclimation by +25%.',
  },
];

export function getLivingMentorById(id: LivingMentorId | null | undefined): LivingMentor | undefined {
  if (!id) return undefined;
  return LIVING_MENTORS.find((m) => m.id === id);
}

export function getMentorBondLevel(
  bondMap: Record<string, number> | undefined,
  mentorId: LivingMentorId
): number {
  const raw = bondMap?.[mentorId];
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1;
  return Math.max(1, Math.min(MAX_MENTOR_BOND_LEVEL, Math.round(raw)));
}

export function getActiveMentorModifiers(player: Pick<PlayerProgress, 'activeMentorId' | 'mentorBondLevels'>): {
  mentor: LivingMentor | undefined;
  bondLevel: number;
  drillPLMultiplier: number;
  masteryMultiplier: number;
  battleDefenseReduction: number;
  battleEvadeBonus: number;
} {
  const mentor = getLivingMentorById(player.activeMentorId);
  if (!mentor) {
    return {
      mentor: undefined,
      bondLevel: 0,
      drillPLMultiplier: 1,
      masteryMultiplier: 1,
      battleDefenseReduction: 0,
      battleEvadeBonus: 0,
    };
  }
  const bondLevel = getMentorBondLevel(player.mentorBondLevels, mentor.id);
  const bondScale = 1 + (bondLevel - 1) * 0.2;
  return {
    mentor,
    bondLevel,
    drillPLMultiplier: 1 + (mentor.drillPLBonusPct / 100) * bondScale,
    masteryMultiplier: 1 + (mentor.masteryBonusPct / 100) * bondScale,
    battleDefenseReduction: Math.min(0.4, (mentor.battleDefensePct / 100) * bondScale),
    battleEvadeBonus: Math.min(0.4, (mentor.battleEvadePct / 100) * bondScale),
  };
}

export function getActiveFusionConfig(
  player: Pick<PlayerProgress, 'activeFusionMode' | 'fusionEndsAt'>,
  nowMs: number = Date.now()
): FusionModeConfig | null {
  if (!player.activeFusionMode || !player.fusionEndsAt || player.fusionEndsAt <= nowMs) {
    return null;
  }
  return FUSION_MODES.find((f) => f.id === player.activeFusionMode) ?? null;
}

export function hasCapsuleTech(
  player: Pick<PlayerProgress, 'ownedCapsuleTechIds'>,
  techId: CapsuleTechId
): boolean {
  return Array.isArray(player.ownedCapsuleTechIds) && player.ownedCapsuleTechIds.includes(techId);
}

export function sanitizeUnlockedMentors(raw: unknown): LivingMentorId[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set(LIVING_MENTORS.map((m) => m.id));
  return Array.from(
    new Set(raw.filter((id): id is LivingMentorId => typeof id === 'string' && valid.has(id as LivingMentorId)))
  );
}

export function sanitizeMentorBonds(
  raw: unknown,
  unlocked: LivingMentorId[]
): Record<string, number> {
  const result: Record<string, number> = {};
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  for (const id of unlocked) {
    const val = src[id];
    result[id] =
      typeof val === 'number' && Number.isFinite(val)
        ? Math.max(1, Math.min(MAX_MENTOR_BOND_LEVEL, Math.round(val)))
        : 1;
  }
  return result;
}

export function sanitizeCapsuleTechIds(raw: unknown): CapsuleTechId[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set(CAPSULE_TECH_UPGRADES.map((t) => t.id));
  return Array.from(
    new Set(raw.filter((id): id is CapsuleTechId => typeof id === 'string' && valid.has(id as CapsuleTechId)))
  );
}
