import { GalaxyPlanet, PlayerProgress, SpaceshipId } from '../types/game';
import { computeTrainingMomentumMultiplier } from './gameData';

export interface SpaceshipSpec {
  id: SpaceshipId;
  name: string;
  hullClass: string;
  speedMultiplier: number;
  transitPLBonusPct: number;
  acclimationBonus: number;
  radarBonusPct: number;
  requiredBasePL: number;
  costZeni: number;
  primaryColor: string;
  accentColor: string;
  thrusterColor: string;
  description: string;
}

export const SPACESHIPS: SpaceshipSpec[] = [
  {
    id: 'saiyan_pod',
    name: 'Saiyan Attack Pod',
    hullClass: 'Single-Seat Sphere',
    speedMultiplier: 1.0,
    transitPLBonusPct: 0,
    acclimationBonus: 0,
    radarBonusPct: 0,
    requiredBasePL: 0,
    costZeni: 0,
    primaryColor: '#E2E8F0',
    accentColor: '#EF4444',
    thrusterColor: '#F59E0B',
    description:
      'Compact Saiyan spherical invasion pod with reinforced crimson viewport and sub-light boosters.',
  },
  {
    id: 'namek_cruiser',
    name: 'Namekian Bio-Cruiser',
    hullClass: 'Tri-Fin Explorer',
    speedMultiplier: 1.4,
    transitPLBonusPct: 20,
    acclimationBonus: 0,
    radarBonusPct: 3,
    requiredBasePL: 5000,
    costZeni: 3200,
    primaryColor: '#34D399',
    accentColor: '#A7F3D0',
    thrusterColor: '#2DD4BF',
    description:
      'Voice-responsive Namekian vessel tuned for silent warp cruising and Dragon Radar resonance.',
  },
  {
    id: 'capsule_ship',
    name: 'Capsule Spaceship',
    hullClass: 'Gravity Training Wing',
    speedMultiplier: 1.85,
    transitPLBonusPct: 45,
    acclimationBonus: 10,
    radarBonusPct: 4,
    requiredBasePL: 75000,
    costZeni: 14000,
    primaryColor: '#F8FAFC',
    accentColor: '#0284C7',
    thrusterColor: '#38BDF8',
    description:
      'Dr. Briefs’ iconic dome cruiser fitted with an onboard gravity bay—conditions your body during every flight.',
  },
  {
    id: 'gt_grand_tour',
    name: 'Grand Tour Tac-Ship',
    hullClass: 'Deep-Space Interceptor',
    speedMultiplier: 2.35,
    transitPLBonusPct: 75,
    acclimationBonus: 6,
    radarBonusPct: 8,
    requiredBasePL: 1500000,
    costZeni: 65000,
    primaryColor: '#CBD5E1',
    accentColor: '#F59E0B',
    thrusterColor: '#FB923C',
    description:
      'Twin-wing Grand Tour starship engineered for cross-quadrant hyper-jumps and Black Star tracking.',
  },
  {
    id: 'whis_cube',
    name: 'Angel Cosmic Cube',
    hullClass: 'Dimensional Transport',
    speedMultiplier: 3.2,
    transitPLBonusPct: 120,
    acclimationBonus: 12,
    radarBonusPct: 12,
    requiredBasePL: 120000000,
    costZeni: 350000,
    primaryColor: '#A5F3FC',
    accentColor: '#FDE047',
    thrusterColor: '#C084FC',
    description:
      'Celestial hyper-dimensional cube gliding seamlessly between mortal galaxies, Beerus’s nebula, and Zeno’s realm.',
  },
];

export function getSpaceshipById(id?: SpaceshipId | string | null): SpaceshipSpec {
  return SPACESHIPS.find((s) => s.id === id) ?? SPACESHIPS[0];
}

export function sanitizeOwnedSpaceships(raw: unknown): SpaceshipId[] {
  const valid = new Set(SPACESHIPS.map((s) => s.id));
  const list = Array.isArray(raw)
    ? raw.filter((id): id is SpaceshipId => typeof id === 'string' && valid.has(id as SpaceshipId))
    : [];
  if (!list.includes('saiyan_pod')) {
    list.unshift('saiyan_pod');
  }
  return Array.from(new Set(list));
}

export function computeRouteDistanceLy(fromPlanet: GalaxyPlanet, toPlanet: GalaxyPlanet): number {
  const dx = toPlanet.mapX - fromPlanet.mapX;
  const dy = toPlanet.mapY - fromPlanet.mapY;
  const rawDist = Math.hypot(dx, dy);
  return Math.max(18, Math.round(rawDist * 24));
}

export function computeShipFlightDurationMs(ship: SpaceshipSpec, distanceLy: number): number {
  const baseMs = 2600 + Math.min(3400, distanceLy * 1.65);
  return Math.max(2100, Math.min(5800, Math.round(baseMs / ship.speedMultiplier)));
}

export function computeFlightTrainingBonus(
  player: Pick<PlayerProgress, 'basePowerLevel' | 'divineRank' | 'hasGodhood'>,
  ship: SpaceshipSpec,
  destination: GalaxyPlanet,
  distanceLy: number
): {
  powerGain: number;
  statGain: number;
  acclimationGain: number;
} {
  const momentum = computeTrainingMomentumMultiplier(
    player.basePowerLevel,
    player.divineRank,
    player.hasGodhood
  );
  const transitScale = 1 + ship.transitPLBonusPct / 100;
  const distanceFactor = Math.max(0.8, Math.min(2.2, distanceLy / 520));
  const worldFactor = Math.pow(Math.max(1, destination.powerMultiplier), 0.72);

  const powerGain = Math.max(
    12,
    Math.round(45 * momentum * transitScale * distanceFactor * worldFactor)
  );
  const statGain = Math.max(1, Math.round(1.5 * transitScale * distanceFactor));

  return {
    powerGain,
    statGain,
    acclimationGain: ship.acclimationBonus,
  };
}
