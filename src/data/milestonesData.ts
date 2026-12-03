import { PlayerProgress } from '../types/game';
import { getGravityAcclimationPct, getMasteryLevel } from './gameData';
import { getPlanetStoryProgress, isKingOfSaiyans } from './planetStorylines';

export interface WarriorMilestone {
  id: string;
  title: string;
  category: 'TRAINING' | 'COMBAT' | 'COSMOS';
  description: string;
  rewardZeni: number;
  rewardBasePL: number;
  rewardSenzu: number;
  evaluate: (player: PlayerProgress) => {
    completed: boolean;
    progressLabel: string;
    progressPct: number;
  };
}

export const WARRIOR_MILESTONES: WarriorMilestone[] = [
  {
    id: 'drills_15',
    title: 'Dedicated Martial Artist',
    category: 'TRAINING',
    description: 'Complete 15 training drills in the Dojo or across the galaxy.',
    rewardZeni: 1200,
    rewardBasePL: 250,
    rewardSenzu: 1,
    evaluate: (player) => {
      const done = player.totalDrillsCompleted;
      return {
        completed: done >= 15,
        progressLabel: `${Math.min(15, done)} / 15 drills`,
        progressPct: Math.min(100, Math.round((done / 15) * 100)),
      };
    },
  },
  {
    id: 'gravity_10x',
    title: '10x Gravity Acclimated',
    category: 'TRAINING',
    description: 'Unlock 10x Gravity and reach 100% body acclimation at 10x.',
    rewardZeni: 2500,
    rewardBasePL: 1200,
    rewardSenzu: 1,
    evaluate: (player) => {
      const unlocked = player.unlockedGravityIds.includes('g10');
      const pct = unlocked ? getGravityAcclimationPct(player, 10) : 0;
      return {
        completed: unlocked && pct >= 100,
        progressLabel: unlocked ? `${pct}% acclimated at 10x` : '10x locked',
        progressPct: unlocked ? pct : 0,
      };
    },
  },
  {
    id: 'learn_3_techniques',
    title: 'Ki Arsenal Specialist',
    category: 'TRAINING',
    description: 'Master at least 3 Signature Ki Techniques in the Dojo Arsenal.',
    rewardZeni: 3500,
    rewardBasePL: 2400,
    rewardSenzu: 1,
    evaluate: (player) => {
      const count = player.learnedTechniques?.length ?? 1;
      return {
        completed: count >= 3,
        progressLabel: `${Math.min(3, count)} / 3 learned`,
        progressPct: Math.min(100, Math.round((count / 3) * 100)),
      };
    },
  },
  {
    id: 'time_chamber_1',
    title: 'Survivor of the White Void',
    category: 'TRAINING',
    description: 'Complete at least 1 compressed year inside the Hyperbolic Time Chamber.',
    rewardZeni: 6000,
    rewardBasePL: 15000,
    rewardSenzu: 2,
    evaluate: (player) => {
      const visits = player.timeChamberVisits ?? 0;
      return {
        completed: visits >= 1,
        progressLabel: `${Math.min(1, visits)} / 1 chamber year`,
        progressPct: visits >= 1 ? 100 : 0,
      };
    },
  },
  {
    id: 'defeat_vegeta_saiyan',
    title: 'Defender of Earth',
    category: 'COMBAT',
    description: 'Defeat Vegeta (Saiyan Saga) in Saga Battles.',
    rewardZeni: 5000,
    rewardBasePL: 10000,
    rewardSenzu: 1,
    evaluate: (player) => {
      const won = player.defeatedBossIds.includes('vegeta_saiyan');
      return {
        completed: won,
        progressLabel: won ? 'Vegeta defeated' : 'Undefeated',
        progressPct: won ? 100 : 0,
      };
    },
  },
  {
    id: 'wastes_survivor',
    title: 'Hardened in the Wastes',
    category: 'COSMOS',
    description: 'Chart Planet Vegeta or survive being thrown into the Wastes of Vegeta.',
    rewardZeni: 18000,
    rewardBasePL: 150000,
    rewardSenzu: 2,
    evaluate: (player) => {
      const veg = getPlanetStoryProgress(player, 'dbz_vegeta');
      const charted = player.unlockedGalaxyPlanetIds.includes('dbz_vegeta');
      const endured = (veg.wastesExileCount ?? 0) > 0 || veg.status === 'EXILED' || isKingOfSaiyans(player);
      return {
        completed: charted || endured,
        progressLabel: endured ? 'Wastes endured' : charted ? 'Vegeta charted' : 'Chart Planet Vegeta',
        progressPct: charted || endured ? 100 : 0,
      };
    },
  },
  {
    id: 'unseat_king_vegeta',
    title: 'Sovereign of the Saiyans',
    category: 'COSMOS',
    description: 'Defeat King Vegeta in the Saiyan Palace to claim the Saiyan Throne.',
    rewardZeni: 50000,
    rewardBasePL: 850000,
    rewardSenzu: 2,
    evaluate: (player) => {
      const king = isKingOfSaiyans(player) || player.defeatedBossIds.includes('king_vegeta');
      return {
        completed: king,
        progressLabel: king ? 'Throne claimed' : 'King Vegeta awaits',
        progressPct: king ? 100 : 0,
      };
    },
  },
  {
    id: 'defeat_frieza',
    title: 'Fall of the Galactic Tyrant',
    category: 'COMBAT',
    description: 'Defeat Frieza (Final Form) on Planet Namek.',
    rewardZeni: 120000,
    rewardBasePL: 4500000,
    rewardSenzu: 2,
    evaluate: (player) => {
      const won = player.defeatedBossIds.includes('frieza_final');
      return {
        completed: won,
        progressLabel: won ? 'Frieza defeated' : 'Undefeated',
        progressPct: won ? 100 : 0,
      };
    },
  },
  {
    id: 'summon_dragon',
    title: 'Keeper of the Eternal Dragon',
    category: 'COSMOS',
    description: 'Collect 7 Dragon Balls and grant at least 1 wish.',
    rewardZeni: 15000,
    rewardBasePL: 25000,
    rewardSenzu: 2,
    evaluate: (player) => {
      const wishes =
        player.wishesGrantedCount +
        player.porungaWishesCount +
        player.superShenronWishesCount;
      return {
        completed: wishes >= 1,
        progressLabel: `${Math.min(1, wishes)} / 1 wish granted`,
        progressPct: wishes >= 1 ? 100 : 0,
      };
    },
  },
  {
    id: 'win_world_tournament',
    title: 'Tenkaichi Budokai Champion',
    category: 'COMBAT',
    description: 'Win a World Martial Arts Tournament bracket.',
    rewardZeni: 25000,
    rewardBasePL: 40000,
    rewardSenzu: 2,
    evaluate: (player) => {
      const won = player.tournamentsWon >= 1;
      return {
        completed: won,
        progressLabel: `${Math.min(1, player.tournamentsWon)} / 1 title`,
        progressPct: won ? 100 : 0,
      };
    },
  },
  {
    id: 'master_ascended_form',
    title: 'Perfected Transformation',
    category: 'TRAINING',
    description: 'Reach 100% Mastery on any unlocked non-base transformation.',
    rewardZeni: 45000,
    rewardBasePL: 350000,
    rewardSenzu: 2,
    evaluate: (player) => {
      const baseIds = new Set([
        'base',
        'half_base',
        'human_base',
        'nam_base',
        'fr_first',
        'maj_fat',
        'and_imperfect',
        'destroyer_base',
      ]);
      const mastered = Object.entries(player.formMastery).some(
        ([formId, xp]) => !baseIds.has(formId) && getMasteryLevel(xp) >= 100
      );
      return {
        completed: mastered,
        progressLabel: mastered ? 'Form mastered' : 'Train a form to 100%',
        progressPct: mastered ? 100 : 0,
      };
    },
  },
  {
    id: 'gravity_100x',
    title: '100x Extreme Gravity Master',
    category: 'TRAINING',
    description: 'Unlock 100x Gravity and reach 100% acclimation.',
    rewardZeni: 250000,
    rewardBasePL: 2500000,
    rewardSenzu: 3,
    evaluate: (player) => {
      const unlocked = player.unlockedGravityIds.includes('g100');
      const pct = unlocked ? getGravityAcclimationPct(player, 100) : 0;
      return {
        completed: unlocked && pct >= 100,
        progressLabel: unlocked ? `${pct}% acclimated at 100x` : '100x locked',
        progressPct: unlocked ? pct : 0,
      };
    },
  },
  {
    id: 'gravity_800x',
    title: '800x Ultra Gravity Master',
    category: 'TRAINING',
    description: 'Unlock 800x Gravity and reach 100% acclimation.',
    rewardZeni: 1500000,
    rewardBasePL: 25000000,
    rewardSenzu: 5,
    evaluate: (player) => {
      const unlocked = player.unlockedGravityIds.includes('g800');
      const pct = unlocked ? getGravityAcclimationPct(player, 800) : 0;
      return {
        completed: unlocked && pct >= 100,
        progressLabel: unlocked ? `${pct}% acclimated at 800x` : '800x locked',
        progressPct: unlocked ? pct : 0,
      };
    },
  },
];

export function sanitizeClaimedMilestones(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set(WARRIOR_MILESTONES.map((m) => m.id));
  return Array.from(
    new Set(raw.filter((id): id is string => typeof id === 'string' && valid.has(id)))
  );
}
