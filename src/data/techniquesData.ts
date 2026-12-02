import { KiTechnique, KiTechniqueId } from '../types/game';

export const MAX_EQUIPPED_TECHNIQUES = 3;
export const MAX_TECHNIQUE_RANK = 5;

export const SIGNATURE_TECHNIQUES: KiTechnique[] = [
  {
    id: 'kamehameha',
    name: 'Kamehameha',
    origin: 'Turtle School',
    effectType: 'BURST',
    kiCost: 22,
    cooldownTurns: 1,
    powerScale: 2.35,
    costZeni: 450,
    requiredBasePL: 120,
    summary: 'Signature focused energy wave scaling strongly with Ki Control.',
    battleLine: 'fires a roaring blue Kamehameha wave',
  },
  {
    id: 'galick_gun',
    name: 'Galick Gun',
    origin: 'Royal Saiyan Lineage',
    effectType: 'BURST',
    kiCost: 24,
    cooldownTurns: 1,
    powerScale: 2.45,
    costZeni: 950,
    requiredBasePL: 450,
    summary: 'Violet Saiyan burst that deals +30% bonus damage when below 50% HP.',
    battleLine: 'unleashes a royal violet Galick Gun',
  },
  {
    id: 'solar_flare',
    name: 'Solar Flare (Taiyoken)',
    origin: 'Crane & Turtle Art',
    effectType: 'BLIND',
    kiCost: 16,
    cooldownTurns: 3,
    powerScale: 0.75,
    costZeni: 1400,
    requiredBasePL: 800,
    summary: 'Blinds the enemy with dazzling light, cutting their next attack by 75%.',
    battleLine: 'erupts with a blinding Solar Flare',
  },
  {
    id: 'masenko',
    name: 'Masenko',
    origin: 'Demon & Gohan Style',
    effectType: 'AFTERIMAGE',
    kiCost: 18,
    cooldownTurns: 1,
    powerScale: 2.05,
    costZeni: 2200,
    requiredBasePL: 1800,
    summary: 'Rapid overhead Ki flash that boosts your evasion by +40% for the turn.',
    battleLine: 'snaps off a blazing golden Masenko',
  },
  {
    id: 'special_beam_cannon',
    name: 'Special Beam Cannon',
    origin: 'Namekian Makankosappo',
    effectType: 'PIERCE',
    kiCost: 30,
    cooldownTurns: 2,
    powerScale: 2.75,
    costZeni: 6500,
    requiredBasePL: 8000,
    summary: 'Spiraling drill beam that pierces 65% of enemy armor and guard.',
    battleLine: 'fires a piercing spiral Special Beam Cannon',
  },
  {
    id: 'instant_transmission',
    name: 'Instant Transmission Strike',
    origin: 'Planet Yardrat',
    effectType: 'AFTERIMAGE',
    kiCost: 26,
    cooldownTurns: 2,
    powerScale: 2.6,
    costZeni: 22000,
    requiredBasePL: 120000,
    summary: 'Warps directly behind the foe for a critical hit and +65% evade next turn.',
    battleLine: 'warps with Instant Transmission for a point-blank strike',
  },
  {
    id: 'final_flash',
    name: 'Final Flash',
    origin: 'Ascended Saiyan Mastery',
    effectType: 'BURST',
    kiCost: 42,
    cooldownTurns: 3,
    powerScale: 3.45,
    costZeni: 55000,
    requiredBasePL: 1500000,
    summary: 'Colossal golden cannon dealing massive concentrated beam damage.',
    battleLine: 'channels a planet-shaking golden Final Flash',
  },
  {
    id: 'spirit_bomb',
    name: 'Spirit Bomb (Genki Dama)',
    origin: 'King Kai’s Planet',
    effectType: 'ANTI_EVIL',
    kiCost: 45,
    cooldownTurns: 3,
    powerScale: 3.35,
    costZeni: 140000,
    requiredBasePL: 8000000,
    summary: 'Gathers cosmic life energy; deals +45% extra damage against ruthless tyrants.',
    battleLine: 'hurls a radiant cosmic Spirit Bomb',
  },
  {
    id: 'dragon_fist',
    name: 'Dragon Fist',
    origin: 'Golden Dragon Technique',
    effectType: 'PIERCE',
    kiCost: 50,
    cooldownTurns: 3,
    powerScale: 3.85,
    costZeni: 480000,
    requiredBasePL: 250000000,
    summary: 'Manifests a roaring golden dragon that pierces defense with hybrid force.',
    battleLine: 'lunges forward in a blazing Dragon Fist',
  },
  {
    id: 'hakai',
    name: 'Hakai (Energy of Destruction)',
    origin: 'Destroyer Divine Art',
    effectType: 'DESTRUCTION',
    kiCost: 60,
    cooldownTurns: 4,
    powerScale: 4.3,
    costZeni: 1500000,
    requiredBasePL: 5000000000,
    requiresGodhood: true,
    summary: 'Divine annihilation wave that ignores barriers and erases 6% extra enemy max HP.',
    battleLine: 'channels violet Hakai destruction energy',
  },
];

export function getTechniqueById(id: KiTechniqueId): KiTechnique | undefined {
  return SIGNATURE_TECHNIQUES.find((tech) => tech.id === id);
}

export function getTechniqueRank(
  techniqueRanks: Record<string, number> | undefined,
  techId: KiTechniqueId
): number {
  const raw = techniqueRanks?.[techId];
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1;
  return Math.max(1, Math.min(MAX_TECHNIQUE_RANK, Math.round(raw)));
}

export function getTechniqueUpgradeCost(tech: KiTechnique, currentRank: number): number {
  return Math.round(tech.costZeni * (0.9 + currentRank * 0.75));
}

export function getTechniqueDamageMultiplier(tech: KiTechnique, rank: number): number {
  const rankBonus = 1 + (Math.max(1, rank) - 1) * 0.16;
  return Number((tech.powerScale * rankBonus).toFixed(2));
}

export function sanitizeLearnedTechniques(raw: unknown): KiTechniqueId[] {
  if (!Array.isArray(raw)) return ['kamehameha'];
  const validIds = new Set(SIGNATURE_TECHNIQUES.map((t) => t.id));
  const filtered = raw.filter(
    (id): id is KiTechniqueId => typeof id === 'string' && validIds.has(id as KiTechniqueId)
  );
  return filtered.length > 0 ? Array.from(new Set(filtered)) : ['kamehameha'];
}

export function sanitizeEquippedTechniques(
  raw: unknown,
  learned: KiTechniqueId[]
): KiTechniqueId[] {
  if (!Array.isArray(raw)) {
    return learned.slice(0, MAX_EQUIPPED_TECHNIQUES);
  }
  const learnedSet = new Set(learned);
  const filtered = raw.filter(
    (id): id is KiTechniqueId => typeof id === 'string' && learnedSet.has(id as KiTechniqueId)
  );
  const unique = Array.from(new Set(filtered)).slice(0, MAX_EQUIPPED_TECHNIQUES);
  return unique.length > 0 ? unique : learned.slice(0, 1);
}

export function sanitizeTechniqueRanks(
  raw: unknown,
  learned: KiTechniqueId[]
): Record<string, number> {
  const result: Record<string, number> = {};
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  for (const id of learned) {
    const val = src[id];
    result[id] =
      typeof val === 'number' && Number.isFinite(val)
        ? Math.max(1, Math.min(MAX_TECHNIQUE_RANK, Math.round(val)))
        : 1;
  }
  return result;
}
