import { KaiPlanetId, OtherworldKaiMasterId, PlayerProgress } from '../types/game';
import { getKaiPlanetById } from './gameData';
import { getOtherworldKaiMaster } from './otherworldTrainingData';

export interface AfterlifeMapNode {
  id: string;
  name: string;
  shortName: string;
  zone: 'ENTRANCE' | 'QUADRANT_KAI' | 'GRAND_PALACE' | 'TRAINING_GROUNDS' | 'LOWER_REALM';
  coordinatesLabel: string;
  mapX: number;
  mapY: number;
  nodeColor: string;
  kaiPlanetId?: KaiPlanetId;
  masterId?: OtherworldKaiMasterId;
  powerMultiplier: number;
  statMultiplier: number;
  masteryBonusXp: number;
  spiritXpBonus: number;
  staminaCost: number;
  description: string;
  trainingFocus: string;
  accentText: string;
  borderColor: string;
}

export const AFTERLIFE_MAP_NODES: AfterlifeMapNode[] = [
  {
    id: 'king_yemma',
    name: 'King Yemma’s Check-In Station',
    shortName: 'Check-In Station',
    zone: 'ENTRANCE',
    coordinatesLabel: 'Upper Threshold · Soul Gate',
    mapX: 13,
    mapY: 60,
    nodeColor: '#CBD5E1',
    powerMultiplier: 1.15,
    statMultiplier: 1.1,
    masteryBonusXp: 4,
    spiritXpBonus: 12,
    staminaCost: 16,
    description: 'The marble bureaucracy hall where souls are judged before crossing Snake Way or descending to HFIL.',
    trainingFocus: 'Spirit Foundation & Soul Composure',
    accentText: 'text-slate-200',
    borderColor: 'border-slate-500/60',
  },
  {
    id: 'snake_way',
    name: 'Snake Way (1,000,000 km Road)',
    shortName: 'Snake Way',
    zone: 'ENTRANCE',
    coordinatesLabel: 'Golden Cloud Skyway',
    mapX: 31,
    mapY: 56,
    nodeColor: '#F59E0B',
    powerMultiplier: 1.3,
    statMultiplier: 1.25,
    masteryBonusXp: 5,
    spiritXpBonus: 18,
    staminaCost: 20,
    description: 'Endless golden serpent skyway stretching above the clouds of HFIL toward North Kai’s world.',
    trainingFocus: 'High-Speed Spirit Sprint & Endurance',
    accentText: 'text-amber-300',
    borderColor: 'border-amber-500/60',
  },
  {
    id: 'north_kai_planet',
    name: 'North Kai’s Planet (10x)',
    shortName: 'North Kai',
    zone: 'QUADRANT_KAI',
    coordinatesLabel: 'North Quadrant · End of Snake Way',
    mapX: 50,
    mapY: 50,
    nodeColor: '#10B981',
    kaiPlanetId: 'north_kai',
    masterId: 'north_kai',
    powerMultiplier: 1.65,
    statMultiplier: 1.45,
    masteryBonusXp: 8,
    spiritXpBonus: 26,
    staminaCost: 20,
    description: 'King Kai’s compact planetoid with Bubbles, Gregory, and 10x gravity ideal for mastering Kaioken.',
    trainingFocus: 'Kaioken Control & 10x Spirit Conditioning',
    accentText: 'text-emerald-300',
    borderColor: 'border-emerald-500/60',
  },
  {
    id: 'west_kai_planet',
    name: 'West Kai’s Planet',
    shortName: 'West Kai',
    zone: 'QUADRANT_KAI',
    coordinatesLabel: 'West Quadrant · Sonic Track',
    mapX: 20,
    mapY: 31,
    nodeColor: '#38BDF8',
    kaiPlanetId: 'west_kai',
    masterId: 'west_kai',
    powerMultiplier: 2.0,
    statMultiplier: 1.75,
    masteryBonusXp: 10,
    spiritXpBonus: 32,
    staminaCost: 22,
    description: 'Homeworld of Pikkon’s mentor, famed for blindingly fast afterimage races and West Galaxy champions.',
    trainingFocus: 'Lightning Reflexes & Pikkon-Tier Speed',
    accentText: 'text-sky-300',
    borderColor: 'border-sky-500/60',
  },
  {
    id: 'east_kai_planet',
    name: 'East Kai’s Planet',
    shortName: 'East Kai',
    zone: 'QUADRANT_KAI',
    coordinatesLabel: 'East Quadrant · Ki Spire',
    mapX: 80,
    mapY: 33,
    nodeColor: '#22D3EE',
    kaiPlanetId: 'east_kai',
    masterId: 'east_kai',
    powerMultiplier: 2.35,
    statMultiplier: 2.0,
    masteryBonusXp: 12,
    spiritXpBonus: 38,
    staminaCost: 22,
    description: 'High-velocity racetrack realm refining Ki efficiency, clean beam precision, and rapid stamina focus.',
    trainingFocus: 'Ki Resonance & Stamina Economy',
    accentText: 'text-cyan-300',
    borderColor: 'border-cyan-500/60',
  },
  {
    id: 'south_kai_planet',
    name: 'South Kai’s Planet',
    shortName: 'South Kai',
    zone: 'QUADRANT_KAI',
    coordinatesLabel: 'South Quadrant · Heavy Arena',
    mapX: 74,
    mapY: 57,
    nodeColor: '#FB923C',
    kaiPlanetId: 'south_kai',
    masterId: 'south_kai',
    powerMultiplier: 2.8,
    statMultiplier: 2.4,
    masteryBonusXp: 14,
    spiritXpBonus: 44,
    staminaCost: 26,
    description: 'Heavy-tonnage world of Papoi where South Kai stacks 40-ton wrist and ankle weights onto contenders.',
    trainingFocus: '40-Ton Strength & Heavy Endurance',
    accentText: 'text-orange-300',
    borderColor: 'border-orange-500/60',
  },
  {
    id: 'grand_kai_palace',
    name: 'Grand Kai’s Planet & Palace',
    shortName: 'Grand Kai Palace',
    zone: 'GRAND_PALACE',
    coordinatesLabel: 'Heavenly Zenith · Citadel',
    mapX: 50,
    mapY: 18,
    nodeColor: '#FACC15',
    kaiPlanetId: 'grand_kai',
    masterId: 'grand_kai',
    powerMultiplier: 4.0,
    statMultiplier: 3.1,
    masteryBonusXp: 20,
    spiritXpBonus: 62,
    staminaCost: 28,
    description: 'Emerald and gold palace floating atop Heaven where the Grand Kai presides over all four quadrants.',
    trainingFocus: 'Grand Kai Stewardship & Multi-Form Mastery',
    accentText: 'text-yellow-300',
    borderColor: 'border-yellow-500/65',
  },
  {
    id: 'otherworld_tournament_grounds',
    name: 'Otherworld Tournament Grounds',
    shortName: 'Tournament Grounds',
    zone: 'TRAINING_GROUNDS',
    coordinatesLabel: 'Grand Kai Stadium Ring',
    mapX: 33,
    mapY: 17,
    nodeColor: '#FBBF24',
    kaiPlanetId: 'grand_kai',
    masterId: 'grand_kai',
    powerMultiplier: 4.4,
    statMultiplier: 3.35,
    masteryBonusXp: 22,
    spiritXpBonus: 68,
    staminaCost: 28,
    description: 'Colossal celestial budokai ring outside Grand Kai’s Palace where Pikkon, Olibu, and dead legends clash.',
    trainingFocus: 'Otherworld Budokai Sparring & Ring Mastery',
    accentText: 'text-amber-300',
    borderColor: 'border-amber-400/70',
  },
  {
    id: 'otherworld_training_grounds',
    name: 'Otherworld Training Grounds',
    shortName: 'Training Grounds',
    zone: 'TRAINING_GROUNDS',
    coordinatesLabel: 'Celestial Sparring Wing',
    mapX: 67,
    mapY: 18,
    nodeColor: '#34D399',
    kaiPlanetId: 'grand_kai',
    masterId: 'grand_kai',
    powerMultiplier: 4.8,
    statMultiplier: 3.6,
    masteryBonusXp: 24,
    spiritXpBonus: 72,
    staminaCost: 30,
    description: 'Dedicated high-spirit sparring grounds outside Grand Kai’s Palace where dead warriors push past mortal limits.',
    trainingFocus: 'Heavy Spirit Combos & Breakthrough Conditioning',
    accentText: 'text-emerald-200',
    borderColor: 'border-emerald-400/70',
  },
  {
    id: 'sacred_kai_realm',
    name: 'Sacred World of the Kai',
    shortName: 'Sacred Kai Realm',
    zone: 'GRAND_PALACE',
    coordinatesLabel: 'Kaioshin Realm · Outer Cosmos',
    mapX: 88,
    mapY: 14,
    nodeColor: '#E879F9',
    kaiPlanetId: 'sacred_kai',
    masterId: 'supreme_kai',
    powerMultiplier: 6.4,
    statMultiplier: 4.5,
    masteryBonusXp: 30,
    spiritXpBonus: 90,
    staminaCost: 32,
    description: 'Supreme Kai’s divine sanctuary of the Z-Sword and Elder Kai’s hidden-potential awakening.',
    trainingFocus: 'Supreme Kai Spirit Awakening & Z-Sword Mastery',
    accentText: 'text-fuchsia-300',
    borderColor: 'border-fuchsia-500/70',
  },
  {
    id: 'hell_hfil',
    name: 'HFIL / Hell (Below the Clouds)',
    shortName: 'HFIL / Hell',
    zone: 'LOWER_REALM',
    coordinatesLabel: 'Below Golden Clouds · Blood Pond',
    mapX: 25,
    mapY: 84,
    nodeColor: '#FB7185',
    powerMultiplier: 2.2,
    statMultiplier: 1.9,
    masteryBonusXp: 11,
    spiritXpBonus: 30,
    staminaCost: 24,
    description: 'Home For Infinite Losers: gnarled needle mountains beneath Snake Way where Frieza, Cell, and fallen villains relentlessly spar.',
    trainingFocus: 'Ruthless Zenkai & Villain Survival Drills',
    accentText: 'text-rose-300',
    borderColor: 'border-rose-500/60',
  },
];

export function getAfterlifeNodeById(nodeId: string): AfterlifeMapNode {
  return AFTERLIFE_MAP_NODES.find((n) => n.id === nodeId) ?? AFTERLIFE_MAP_NODES[0];
}

export function computeAfterlifeNodeDrillReward(
  player: PlayerProgress,
  node: AfterlifeMapNode
) {
  const activeKai = getKaiPlanetById(node.kaiPlanetId ?? player.activeKaiPlanetId);
  const targetMasterId: OtherworldKaiMasterId =
    node.masterId ?? player.otherworldTraining?.activeMasterId ?? 'north_kai';
  const masterMeta = getOtherworldKaiMaster(targetMasterId);

  const earlyDamping =
    player.basePowerLevel < 15000
      ? 0.45 + (player.basePowerLevel / 15000) * 0.55
      : 1;
  const deadSpiritBonus = player.isDead ? 1.35 : 1.0;

  const powerGain = Math.max(
    20,
    Math.round(
      (55 + Math.pow(Math.max(1500, player.basePowerLevel), 0.46) * 1.15) *
        node.powerMultiplier *
        deadSpiritBonus *
        earlyDamping
    )
  );

  const statBase = Math.max(
    2,
    Math.round(2.5 * node.statMultiplier * (player.isDead ? 1.25 : 1))
  );

  return {
    targetMasterId,
    masterName: masterMeta.name,
    activeKaiName: activeKai.name,
    powerGain,
    strengthGain: statBase + (targetMasterId === 'south_kai' ? 2 : 0),
    kiGain: statBase + (targetMasterId === 'east_kai' || targetMasterId === 'supreme_kai' ? 2 : 0),
    speedGain: statBase + (targetMasterId === 'west_kai' ? 2 : 0),
    enduranceGain: statBase + (targetMasterId === 'north_kai' ? 2 : 0),
    zeniGain: Math.round(110 * node.powerMultiplier),
    zenkaiGain: player.raceId === 'saiyan' ? 12 : 0,
    masteryGain: node.masteryBonusXp,
    spiritXpGain: player.isDead ? node.spiritXpBonus : Math.round(node.spiritXpBonus * 0.4),
    staminaCost: node.staminaCost,
  };
}
