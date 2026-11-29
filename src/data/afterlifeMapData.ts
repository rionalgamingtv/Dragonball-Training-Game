import { KaiPlanetId, OtherworldKaiMasterId, PlayerProgress } from '../types/game';
import {
  KAI_PLANETS,
  TRAINING_GEAR,
  getEffectiveGravityConfig,
  getRaceById,
  getSaiyanTrainingModifiers,
} from './gameData';

export type AfterlifeRegion =
  | 'ALL'
  | 'CHECK_IN'
  | 'QUADRANT_KAIS'
  | 'TRAINING_GROUNDS'
  | 'SACRED_REALM';

export interface AfterlifeMapNode {
  id: string;
  name: string;
  shortName: string;
  region: Exclude<AfterlifeRegion, 'ALL'>;
  regionLabel: string;
  guardianName: string;
  environmentNote: string;
  description: string;
  trainingFocusLabel: string;
  drillName: string;
  mapX: number;
  mapY: number;
  radius: number;
  nodeColor: string;
  glowColor: string;
  accentText: string;
  borderColor: string;
  kaiPlanetId?: KaiPlanetId;
  otherworldMasterId?: OtherworldKaiMasterId;
  // Relative multipliers when running an Afterlife Map drill at this node
  powerBias: number;
  strBias: number;
  kiBias: number;
  spdBias: number;
  endBias: number;
  masteryBonus: number;
  spiritXpBonus: number;
  staminaCostFactor: number;
  zeniMultiplier: number;
  isTrainingGrounds?: boolean;
  supportsTournament?: boolean;
}

export interface AfterlifeMapPath {
  from: string;
  to: string;
  style?: 'SOLID' | 'SERPENT' | 'KAI_KAI';
}

export const AFTERLIFE_MAP_NODES: AfterlifeMapNode[] = [
  {
    id: 'check_in_station',
    name: "King Yemma's Check-In Station",
    shortName: 'Check-In Station',
    region: 'CHECK_IN',
    regionLabel: 'Otherworld Entry · Soul Judgment',
    guardianName: 'King Yemma & Ogre Clerks',
    environmentNote: 'Mahogany Desk & Halo Gate',
    description:
      'The marble reception terminal of Otherworld where King Yemma weighs mortal deeds, stamps travel passes to Heaven or Hell, and guards the entrance to Snake Way.',
    trainingFocusLabel: 'Spirit Discipline & Endurance Conditioning',
    drillName: 'Mahogany Gate Guarding',
    mapX: 120,
    mapY: 290,
    radius: 17,
    nodeColor: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.45)',
    accentText: 'text-amber-300',
    borderColor: 'border-amber-500/60',
    powerBias: 1.15,
    strBias: 1.15,
    kiBias: 1.15,
    spdBias: 1.05,
    endBias: 1.35,
    masteryBonus: 3,
    spiritXpBonus: 8,
    staminaCostFactor: 0.9,
    zeniMultiplier: 1.1,
  },
  {
    id: 'hell_hfil',
    name: 'Hell (HFIL)',
    shortName: 'Hell (HFIL)',
    region: 'CHECK_IN',
    regionLabel: 'Lower Otherworld · Blood Pond & Needle Peaks',
    guardianName: 'Goz & Mez (Oni Wardens)',
    environmentNote: 'Underneath the Yellow Cloud Sea',
    description:
      'Beneath the golden cloud blanket lies HFIL—where fallen villains are confined and spirits endure Blood Pond currents, Needle Mountain sprints, and Oni gauntlet sparring.',
    trainingFocusLabel: 'Extreme Endurance & Brutal Combat Forging',
    drillName: 'Oni Wardens Gauntlet',
    mapX: 125,
    mapY: 468,
    radius: 17,
    nodeColor: '#EF4444',
    glowColor: 'rgba(239, 68, 68, 0.48)',
    accentText: 'text-rose-300',
    borderColor: 'border-rose-500/60',
    powerBias: 1.35,
    strBias: 1.45,
    kiBias: 1.1,
    spdBias: 1.15,
    endBias: 1.65,
    masteryBonus: 5,
    spiritXpBonus: 12,
    staminaCostFactor: 1.1,
    zeniMultiplier: 1.25,
  },
  {
    id: 'snake_way',
    name: 'Snake Way (Serpent Road)',
    shortName: 'Snake Way',
    region: 'CHECK_IN',
    regionLabel: 'Yellow Cloud Sea Crossing',
    guardianName: 'Princess Snake’s Illusion & Cloud Sea',
    environmentNote: '1,000,000 km Endless Trail',
    description:
      'The legendary winding stone dragon spanning a million kilometers over the Yellow Cloud Sea—forging unmatched stamina, travel pace, and Ki breath control.',
    trainingFocusLabel: 'Long-Distance Speed & Spirit Stamina',
    drillName: 'Million-KM Serpent Sprint',
    mapX: 285,
    mapY: 315,
    radius: 16,
    nodeColor: '#EAB308',
    glowColor: 'rgba(234, 179, 8, 0.45)',
    accentText: 'text-yellow-300',
    borderColor: 'border-yellow-500/60',
    powerBias: 1.25,
    strBias: 1.1,
    kiBias: 1.2,
    spdBias: 1.55,
    endBias: 1.45,
    masteryBonus: 4,
    spiritXpBonus: 10,
    staminaCostFactor: 0.85,
    zeniMultiplier: 1.15,
  },
  {
    id: 'north_kai_planet',
    name: "North Kai's Planet",
    shortName: "North Kai's Planet",
    region: 'QUADRANT_KAIS',
    regionLabel: 'North Quadrant · Other World',
    guardianName: 'King Kai (North Kai), Bubbles & Gregory',
    environmentNote: '10G Compact Grassy World',
    description:
      'King Kai’s iconic 10x-gravity planetoid at the end of Snake Way—home of the Kaioken, the Spirit Bomb, Bubbles-chasing agility, and Gregory hammer-dodging.',
    trainingFocusLabel: 'Kaioken Ki Control, Bubbles Agility & 10G Power',
    drillName: 'Bubbles & Gregory 10G Trial',
    mapX: 478,
    mapY: 178,
    radius: 19,
    nodeColor: '#38BDF8',
    glowColor: 'rgba(56, 189, 248, 0.5)',
    accentText: 'text-sky-300',
    borderColor: 'border-sky-500/60',
    kaiPlanetId: 'north_kai',
    powerBias: 1.3,
    strBias: 1.2,
    kiBias: 1.45,
    spdBias: 1.25,
    endBias: 1.35,
    masteryBonus: 5,
    spiritXpBonus: 12,
    staminaCostFactor: 1.0,
    zeniMultiplier: 1.15,
  },
  {
    id: 'west_kai_planet',
    name: "West Kai's Planet",
    shortName: "West Kai's Planet",
    region: 'QUADRANT_KAIS',
    regionLabel: 'West Quadrant · Other World',
    guardianName: 'West Kai (Pikkon’s Mentor)',
    environmentNote: 'Twin-Flame Martial Sanctuary',
    description:
      'Rival quadrant to North Kai where Pikkon honed his Thunder Flash—specializes in disciplined Ki resonance, rapid Form Mastery, and Super Kaioken equilibrium.',
    trainingFocusLabel: 'Form Mastery XP, Ki Flow & West Kai Spirit XP',
    drillName: 'Twin-Flame Ki Resonance',
    mapX: 365,
    mapY: 102,
    radius: 17,
    nodeColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.48)',
    accentText: 'text-emerald-300',
    borderColor: 'border-emerald-500/60',
    kaiPlanetId: 'west_kai',
    otherworldMasterId: 'west_kai',
    powerBias: 1.55,
    strBias: 1.35,
    kiBias: 1.4,
    spdBias: 1.35,
    endBias: 1.25,
    masteryBonus: 9,
    spiritXpBonus: 15,
    staminaCostFactor: 1.0,
    zeniMultiplier: 1.2,
  },
  {
    id: 'east_kai_planet',
    name: "East Kai's Planet",
    shortName: "East Kai's Planet",
    region: 'QUADRANT_KAIS',
    regionLabel: 'East Quadrant · Other World',
    guardianName: 'East Kai (Celestial Speedmaster)',
    environmentNote: 'Supersonic Cloud Ring Circuits',
    description:
      'A sleek celestial raceway overseen by East Kai—sharpens vanishing strikes, high-speed evasive footwork, and relentless Afterimage blitzes.',
    trainingFocusLabel: 'Maximum Speed, Crit Reflex & East Kai Spirit XP',
    drillName: 'Supersonic Ring Blitz',
    mapX: 635,
    mapY: 98,
    radius: 17,
    nodeColor: '#22D3EE',
    glowColor: 'rgba(34, 211, 238, 0.48)',
    accentText: 'text-cyan-300',
    borderColor: 'border-cyan-500/60',
    kaiPlanetId: 'east_kai',
    otherworldMasterId: 'east_kai',
    powerBias: 1.45,
    strBias: 1.2,
    kiBias: 1.25,
    spdBias: 1.75,
    endBias: 1.2,
    masteryBonus: 6,
    spiritXpBonus: 15,
    staminaCostFactor: 0.95,
    zeniMultiplier: 1.3,
  },
  {
    id: 'south_kai_planet',
    name: "South Kai's Planet",
    shortName: "South Kai's Planet",
    region: 'QUADRANT_KAIS',
    regionLabel: 'South Quadrant · Other World',
    guardianName: 'South Kai (Champion of Heavy Training)',
    environmentNote: '40-Ton Weighted Iron Sanctuary',
    description:
      'Heavy-gravity stone temple where South Kai piles 10-ton spirit weights onto each limb to forge overwhelming physical strike power and durability.',
    trainingFocusLabel: 'Raw Strength, Strike Power & South Kai Spirit XP',
    drillName: '40-Ton Limb Press',
    mapX: 628,
    mapY: 286,
    radius: 17,
    nodeColor: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.48)',
    accentText: 'text-amber-300',
    borderColor: 'border-amber-500/60',
    kaiPlanetId: 'south_kai',
    otherworldMasterId: 'south_kai',
    powerBias: 1.45,
    strBias: 1.75,
    kiBias: 1.1,
    spdBias: 1.15,
    endBias: 1.45,
    masteryBonus: 6,
    spiritXpBonus: 15,
    staminaCostFactor: 1.05,
    zeniMultiplier: 1.15,
  },
  {
    id: 'grand_kai_planet',
    name: "Grand Kai's Planet",
    shortName: "Grand Kai's Planet",
    region: 'QUADRANT_KAIS',
    regionLabel: 'Other World Summit · Heaven',
    guardianName: 'Grand Kai (Overseer of the Four Kais)',
    environmentNote: 'Celestial Mansion & Golden Clouds',
    description:
      'The luminous paradise crowning all four quadrants—where Earth’s greatest legends gather to meditate, reduce Stamina fatigue, and earn Grand Kai’s mentorship.',
    trainingFocusLabel: 'All-Around Power Surge, Endurance & Grand Kai Spirit XP',
    drillName: 'Celestial Summit Sparring',
    mapX: 492,
    mapY: 344,
    radius: 21,
    nodeColor: '#A855F7',
    glowColor: 'rgba(168, 85, 247, 0.52)',
    accentText: 'text-purple-300',
    borderColor: 'border-purple-500/65',
    kaiPlanetId: 'grand_kai',
    otherworldMasterId: 'grand_kai',
    powerBias: 2.1,
    strBias: 1.65,
    kiBias: 1.65,
    spdBias: 1.65,
    endBias: 1.7,
    masteryBonus: 12,
    spiritXpBonus: 22,
    staminaCostFactor: 0.85,
    zeniMultiplier: 1.5,
    supportsTournament: true,
  },
  {
    id: 'afterlife_training_grounds',
    name: 'Afterlife Training Grounds',
    shortName: 'Afterlife Grounds',
    region: 'TRAINING_GROUNDS',
    regionLabel: 'Otherworld Arena & Halo Sparring Complex',
    guardianName: 'Pikkon, Olibu & Celestial Instructors',
    environmentNote: 'Zero-Limits Spirit Sparring Fields',
    description:
      'The dedicated Afterlife Training Grounds adjacent to Grand Kai’s Palace—featuring multi-quadrant sparring rings, weighted boulder fields, and the Otherworld Tournament Stadium.',
    trainingFocusLabel: 'Balanced Spirit Drills, All Stats & Tournament Prep',
    drillName: 'Otherworld Champions Spar',
    mapX: 788,
    mapY: 292,
    radius: 21,
    nodeColor: '#34D399',
    glowColor: 'rgba(52, 211, 153, 0.5)',
    accentText: 'text-emerald-300',
    borderColor: 'border-emerald-400/70',
    powerBias: 1.85,
    strBias: 1.55,
    kiBias: 1.55,
    spdBias: 1.55,
    endBias: 1.55,
    masteryBonus: 11,
    spiritXpBonus: 20,
    staminaCostFactor: 0.85,
    zeniMultiplier: 1.45,
    isTrainingGrounds: true,
    supportsTournament: true,
  },
  {
    id: 'supreme_kai_planet',
    name: "Supreme Kai's Planet",
    shortName: 'Sacred Kai World',
    region: 'SACRED_REALM',
    regionLabel: 'Sacred World of the Kais · Kaioshinkai',
    guardianName: 'Shin (East Supreme Kai), Kibito & Elder Kai',
    environmentNote: 'Z-Sword Plateau & Ultimate Ritual',
    description:
      'Floating serenely outside the mortal cosmos and Otherworld alike, the Sacred World of the Kais houses the legendary Z-Sword cliffs and Elder Kai’s Potential Unleashed ritual.',
    trainingFocusLabel: 'Transcendent PL, Mastery XP & Ultimate Ki Focus',
    drillName: 'Z-Sword & Elder Kai Ritual Drill',
    mapX: 885,
    mapY: 118,
    radius: 22,
    nodeColor: '#FB7185',
    glowColor: 'rgba(251, 113, 133, 0.52)',
    accentText: 'text-rose-300',
    borderColor: 'border-rose-400/70',
    kaiPlanetId: 'supreme_kai',
    powerBias: 3.1,
    strBias: 2.1,
    kiBias: 2.35,
    spdBias: 2.1,
    endBias: 2.1,
    masteryBonus: 18,
    spiritXpBonus: 28,
    staminaCostFactor: 0.8,
    zeniMultiplier: 2.0,
  },
];

export const AFTERLIFE_MAP_PATHS: AfterlifeMapPath[] = [
  { from: 'check_in_station', to: 'hell_hfil', style: 'SOLID' },
  { from: 'check_in_station', to: 'snake_way', style: 'SERPENT' },
  { from: 'snake_way', to: 'north_kai_planet', style: 'SERPENT' },
  { from: 'north_kai_planet', to: 'west_kai_planet', style: 'SOLID' },
  { from: 'north_kai_planet', to: 'east_kai_planet', style: 'SOLID' },
  { from: 'north_kai_planet', to: 'grand_kai_planet', style: 'SOLID' },
  { from: 'west_kai_planet', to: 'grand_kai_planet', style: 'SOLID' },
  { from: 'east_kai_planet', to: 'south_kai_planet', style: 'SOLID' },
  { from: 'south_kai_planet', to: 'grand_kai_planet', style: 'SOLID' },
  { from: 'grand_kai_planet', to: 'afterlife_training_grounds', style: 'SOLID' },
  { from: 'south_kai_planet', to: 'afterlife_training_grounds', style: 'SOLID' },
  { from: 'east_kai_planet', to: 'afterlife_training_grounds', style: 'SOLID' },
  { from: 'afterlife_training_grounds', to: 'supreme_kai_planet', style: 'KAI_KAI' },
  { from: 'grand_kai_planet', to: 'supreme_kai_planet', style: 'KAI_KAI' },
];

export function getAfterlifeNodeById(nodeId: string): AfterlifeMapNode {
  return (
    AFTERLIFE_MAP_NODES.find((node) => node.id === nodeId) ??
    AFTERLIFE_MAP_NODES.find((node) => node.id === 'afterlife_training_grounds') ??
    AFTERLIFE_MAP_NODES[0]
  );
}

export function getAfterlifeNodeByKaiPlanet(kaiPlanetId: KaiPlanetId): AfterlifeMapNode | undefined {
  return AFTERLIFE_MAP_NODES.find((node) => node.kaiPlanetId === kaiPlanetId);
}

export function computeAfterlifeNodeDrillReward(
  player: PlayerProgress,
  node: AfterlifeMapNode
) {
  const activeGravity = getEffectiveGravityConfig(player);
  const saiyanTraining = getSaiyanTrainingModifiers(player);
  const gearMultiplier = player.ownedGearIds.reduce((acc, gearId) => {
    const item = TRAINING_GEAR.find((g) => g.id === gearId);
    return acc + (item ? item.gainMultiplierBonus : 0);
  }, 1);
  const race = getRaceById(player.raceId);
  const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.18;
  const legacyMult = Math.max(1, player.legacyMultiplier ?? 1);
  const haloSpiritBonus = player.isDead ? 1.25 : 1;

  const linkedKai = node.kaiPlanetId
    ? KAI_PLANETS.find((k) => k.id === node.kaiPlanetId)
    : undefined;
  const kaiPowerMult = linkedKai ? Math.max(1, linkedKai.powerMultiplier) : 1;

  const staminaCost = Math.max(
    4,
    Math.round(
      Math.max(9, activeGravity.staminaCost * 1.1) *
        node.staminaCostFactor *
        (player.raceId === 'majin' ? 0.85 : 1) *
        saiyanTraining.staminaCostMultiplier
    )
  );

  const basePLStep = Math.max(240, Math.round(player.basePowerLevel * 0.015));
  const powerGain = Math.max(
    70,
    Math.round(
      basePLStep *
        Math.sqrt(activeGravity.gainBoost) *
        gearMultiplier *
        formBoost *
        Math.max(node.powerBias, kaiPowerMult) *
        haloSpiritBonus *
        legacyMult *
        saiyanTraining.gainMultiplier *
        0.5
    )
  );

  const gravStatScale = Math.sqrt(activeGravity.multiplier);
  const baseStat = 3.2 * gravStatScale;
  const strengthGain = Math.max(
    2,
    Math.round(
      baseStat *
        node.strBias *
        (player.raceId === 'frieza' ? 1.15 : 1) *
        haloSpiritBonus *
        saiyanTraining.gainMultiplier
    )
  );
  const kiGain = Math.max(
    2,
    Math.round(
      baseStat *
        node.kiBias *
        (player.raceId === 'human' ? 1.15 : 1) *
        haloSpiritBonus *
        saiyanTraining.gainMultiplier
    )
  );
  const speedGain = Math.max(
    2,
    Math.round(
      baseStat *
        node.spdBias *
        (player.raceId === 'human' ? 1.15 : 1) *
        haloSpiritBonus *
        saiyanTraining.gainMultiplier
    )
  );
  const enduranceGain = Math.max(
    2,
    Math.round(
      baseStat *
        node.endBias *
        (player.raceId === 'namekian' ? 1.15 : 1) *
        haloSpiritBonus *
        saiyanTraining.gainMultiplier
    )
  );

  const zeniGain = Math.max(
    55,
    Math.round(135 * Math.sqrt(activeGravity.gainBoost) * node.zeniMultiplier)
  );

  const masteryGain = Math.max(
    4,
    Math.round(
      (5 + node.masteryBonus) *
        (player.raceId === 'half_saiyan' ? 1.2 : 1) *
        saiyanTraining.masteryMultiplier
    )
  );

  const spiritXpGain = player.isDead
    ? Math.max(8, Math.round(node.spiritXpBonus * (player.raceId === 'saiyan' ? 1.05 : 1)))
    : 0;

  const targetMasterId: OtherworldKaiMasterId =
    node.otherworldMasterId ?? (player.otherworldTraining?.activeMasterId ?? 'grand_kai');

  return {
    powerGain,
    strengthGain,
    kiGain,
    speedGain,
    enduranceGain,
    zeniGain,
    masteryGain,
    spiritXpGain,
    targetMasterId,
    staminaCost,
    zenkaiGain: player.raceId === 'saiyan' ? 8 : 0,
  };
}
