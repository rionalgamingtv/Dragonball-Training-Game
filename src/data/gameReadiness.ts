import { ActiveTab, PlayerProgress, SaiyanForm } from '../types/game';
import {
  Z_FIGHTERS,
  getAgeVitalitySummary,
  getAvailableFormsForPlayer,
  getEffectiveGravityConfig,
  getEffectiveStats,
  getMasteryLevel,
  isEarthDragonBallsStone,
  requiresDragonBallToUnlockForm,
} from './gameData';

export interface AccessibilitySettings {
  textScale: 'STANDARD' | 'LARGE';
  highContrast: boolean;
  reducedMotion: boolean;
  showKeyboardHints: boolean;
}

export const A11Y_STORAGE_KEY = 'saiyan_ascent_a11y_v1';

export const DEFAULT_A11Y_SETTINGS: AccessibilitySettings = {
  textScale: 'STANDARD',
  highContrast: false,
  reducedMotion: false,
  showKeyboardHints: true,
};

export function loadAccessibilitySettings(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return DEFAULT_A11Y_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
    return {
      textScale: parsed.textScale === 'LARGE' ? 'LARGE' : 'STANDARD',
      highContrast: Boolean(parsed.highContrast),
      reducedMotion: Boolean(parsed.reducedMotion),
      showKeyboardHints:
        typeof parsed.showKeyboardHints === 'boolean' ? parsed.showKeyboardHints : true,
    };
  } catch {
    return DEFAULT_A11Y_SETTINGS;
  }
}

export function saveAccessibilitySettings(settings: AccessibilitySettings): void {
  try {
    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export interface GameNavDestination {
  id: ActiveTab;
  label: string;
  shortLabel: string;
  shortcut: string;
  tier: 'CORE' | 'REALM';
  description: string;
}

export const GAME_NAV_DESTINATIONS: GameNavDestination[] = [
  {
    id: 'DOJO',
    label: 'Training Dojo',
    shortLabel: 'Training',
    shortcut: '1',
    tier: 'CORE',
    description: 'Manual & Auto drills, 30-year dashboard, gravity, Kai planets & gear',
  },
  {
    id: 'FORMS',
    label: 'Transformations',
    shortLabel: 'Forms',
    shortcut: '2',
    tier: 'CORE',
    description: 'Unlock and activate racial transformations and Kaioken scaling',
  },
  {
    id: 'BATTLES',
    label: 'Saga Battles',
    shortLabel: 'Battles',
    shortcut: '3',
    tier: 'CORE',
    description: 'Challenge Z Fighters, DBZ/GT/Super bosses, and Planet bosses',
  },
  {
    id: 'TOURNAMENT',
    label: 'Tournaments',
    shortLabel: 'Tournaments',
    shortcut: '4',
    tier: 'CORE',
    description: 'World Martial Arts, Tournament of Power, and Otherworld Tournament',
  },
  {
    id: 'DRAGON_BALLS',
    label: 'Dragon Balls',
    shortLabel: 'Dragon Balls',
    shortcut: '5',
    tier: 'CORE',
    description: 'Scan Earth, Namek & Super Dragon Balls and summon Eternal Dragons',
  },
  {
    id: 'MISSIONS',
    label: 'Daily Missions',
    shortLabel: 'Dailies',
    shortcut: '6',
    tier: 'CORE',
    description: 'Claim daily milestone Zeni & Zenkai plus Korin’s Senzu Farm',
  },
  {
    id: 'ACHIEVEMENTS',
    label: 'Achievements',
    shortLabel: 'Achievements',
    shortcut: '7',
    tier: 'CORE',
    description: 'Claim permanent attribute buffs and warrior titles',
  },
  {
    id: 'PLANETS',
    label: 'Galaxy & Afterlife Maps',
    shortLabel: 'Maps',
    shortcut: '8',
    tier: 'REALM',
    description: 'Travel 26 DBZ/GT/Super worlds or explore the Afterlife & Kai realms',
  },
  {
    id: 'OTHERWORLD',
    label: 'Otherworld Spirit',
    shortLabel: 'Otherworld',
    shortcut: '9',
    tier: 'REALM',
    description: 'Afterlife map, Kai planets, Training Grounds & 4 Kai Spirit Trials',
  },
  {
    id: 'UNIVERSE',
    label: 'Universe Rankings',
    shortLabel: 'Universe',
    shortcut: '0',
    tier: 'REALM',
    description: 'Global leaderboard, cosmic rivals, and Retire & Legacy restart',
  },
];

export interface DailyMissionSpec {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  rewardZeni: number;
  rewardZenkai: number;
  targetTab: ActiveTab;
  actionLabel: string;
}

export function getDailyMissionSpecs(player: PlayerProgress): DailyMissionSpec[] {
  const totalDragonBallsHeld =
    player.dragonBallsCollected.length +
    (player.namekDragonBallsCollected?.length ?? 0) +
    (player.superDragonBallsCollected?.length ?? 0);
  const activeMasteryLv = getMasteryLevel(player.formMastery[player.activeFormId] ?? 0);
  const unlockedRaceFormCount = getAvailableFormsForPlayer(player).filter((f) =>
    player.unlockedForms.includes(f.id)
  ).length;
  const gravityMult = Math.floor(getEffectiveGravityConfig(player).multiplier);
  const zFightersDefeated = Z_FIGHTERS.filter((zf) =>
    player.defeatedBossIds.includes(zf.id)
  ).length;
  const totalOtherworldDrills = Object.values(
    player.otherworldTraining?.masterProgress ?? {}
  ).reduce((sum, entry) => sum + (entry?.drillsCompleted ?? 0), 0);
  const totalTournamentsEntered =
    (player.tournamentsEntered ?? 0) +
    (player.topEntered ?? 0) +
    (player.otherworldEntered ?? 0);

  return [
    {
      id: 'drill_master',
      title: 'Capsule Workout',
      description: 'Complete at least 3 training drills.',
      target: 3,
      current: Math.min(3, player.totalDrillsCompleted),
      rewardZeni: 1500,
      rewardZenkai: 25,
      targetTab: 'DOJO',
      actionLabel: 'Go Train in Dojo',
    },
    {
      id: 'heavy_lifter',
      title: 'Heavy Metal Lift',
      description: 'Lift 500 lbs or heavier in the weight lifting drill.',
      target: 500,
      current: Math.min(500, player.maxWeightLifted),
      rewardZeni: 2500,
      rewardZenkai: 35,
      targetTab: 'DOJO',
      actionLabel: 'Open Weight Lifting',
    },
    {
      id: 'pushup_king',
      title: 'Endurance Pushups',
      description: 'Complete a full set of 50 pushups.',
      target: 50,
      current: Math.min(50, player.maxPushups),
      rewardZeni: 1200,
      rewardZenkai: 20,
      targetTab: 'DOJO',
      actionLabel: 'Open Pushup Drill',
    },
    {
      id: 'core_situp_grind',
      title: 'Iron Core Situps',
      description: 'Complete at least 50 situps in the Situp conditioning drill.',
      target: 50,
      current: Math.min(50, player.maxSitups),
      rewardZeni: 1800,
      rewardZenkai: 25,
      targetTab: 'DOJO',
      actionLabel: 'Open Situp Drill',
    },
    {
      id: 'reflex_blitz',
      title: 'Hyperspeed Reflexes',
      description: 'Score 25 or higher in the Speed Reflex training drill.',
      target: 25,
      current: Math.min(25, player.maxSpeedDrills),
      rewardZeni: 2200,
      rewardZenkai: 30,
      targetTab: 'DOJO',
      actionLabel: 'Open Speed Training',
    },
    {
      id: 'chamber_veteran',
      title: 'Gravity Room Grind',
      description: 'Complete at least 15 total training drills in the Dojo.',
      target: 15,
      current: Math.min(15, player.totalDrillsCompleted),
      rewardZeni: 6000,
      rewardZenkai: 45,
      targetTab: 'DOJO',
      actionLabel: 'Go Train in Dojo',
    },
    {
      id: 'ki_suppression_control',
      title: 'Zero Presence Control',
      description: 'Suppress your Combat Power Level all the way down to 1 (via Fighter Card).',
      target: 1,
      current: player.suppressedPowerLevel === 1 ? 1 : 0,
      rewardZeni: 3500,
      rewardZenkai: 35,
      targetTab: 'DOJO',
      actionLabel: 'Adjust Ki Suppression',
    },
    {
      id: 'form_mastery_practice',
      title: 'Aura Refinement',
      description: 'Reach Form Mastery Lv. 2 or higher on your active form.',
      target: 2,
      current: Math.min(2, activeMasteryLv),
      rewardZeni: 4500,
      rewardZenkai: 40,
      targetTab: 'FORMS',
      actionLabel: 'Open Transformations',
    },
    {
      id: 'gear_collector',
      title: 'Capsule Armory',
      description: 'Equip at least 2 Capsule Corp weighted training gear items.',
      target: 2,
      current: Math.min(2, player.ownedGearIds.length),
      rewardZeni: 4000,
      rewardZenkai: 30,
      targetTab: 'DOJO',
      actionLabel: 'Visit Capsule Gear',
    },
    {
      id: 'saga_champion',
      title: 'Saga Challenger',
      description: 'Defeat at least 1 Saga rival in the arena.',
      target: 1,
      current: Math.min(1, player.defeatedBossIds.length),
      rewardZeni: 5000,
      rewardZenkai: 50,
      targetTab: 'BATTLES',
      actionLabel: 'Go to Saga Battles',
    },
    {
      id: 'battle_hardened',
      title: 'Combat Veteran',
      description: 'Win at least 5 battles across Saga, Sparring, or Tournaments.',
      target: 5,
      current: Math.min(5, player.totalBattlesWon ?? 0),
      rewardZeni: 8500,
      rewardZenkai: 55,
      targetTab: 'BATTLES',
      actionLabel: 'Go to Saga Battles',
    },
    {
      id: 'dragon_seeker',
      title: 'Dragon Radar Sweep',
      description: 'Hold at least 3 Dragon Balls across Earth, Namekian, or Super sets.',
      target: 3,
      current: Math.min(3, totalDragonBallsHeld),
      rewardZeni: 10000,
      rewardZenkai: 60,
      targetTab: 'DRAGON_BALLS',
      actionLabel: 'Open Dragon Balls',
    },
    {
      id: 'gravity_conditioning',
      title: 'High-G Conditioning',
      description: 'Train under at least 10x Gravity in the Gravity Chamber.',
      target: 10,
      current: Math.min(10, gravityMult),
      rewardZeni: 3500,
      rewardZenkai: 35,
      targetTab: 'DOJO',
      actionLabel: 'Set Gravity Chamber',
    },
    {
      id: 'spartan_pushups',
      title: '100-Rep Pushup Set',
      description: 'Reach 100 pushups in a single Pushup training drill.',
      target: 100,
      current: Math.min(100, player.maxPushups),
      rewardZeni: 3200,
      rewardZenkai: 35,
      targetTab: 'DOJO',
      actionLabel: 'Open Pushup Drill',
    },
    {
      id: 'gravity_titan_lift',
      title: 'Gravity Titan Lift',
      description: 'Lift 5,000 lbs or heavier in the Weight Lifting drill.',
      target: 5000,
      current: Math.min(5000, player.maxWeightLifted),
      rewardZeni: 5500,
      rewardZenkai: 45,
      targetTab: 'DOJO',
      actionLabel: 'Open Weight Lifting',
    },
    {
      id: 'dojo_workhorse',
      title: 'Relentless Martial Artist',
      description: 'Complete at least 50 total training drills in the Dojo.',
      target: 50,
      current: Math.min(50, player.totalDrillsCompleted),
      rewardZeni: 15000,
      rewardZenkai: 75,
      targetTab: 'DOJO',
      actionLabel: 'Go Train in Dojo',
    },
    {
      id: 'form_awakener',
      title: 'Evolved Warrior',
      description: 'Unlock at least 2 transformations in your warrior race lineage.',
      target: 2,
      current: Math.min(2, unlockedRaceFormCount),
      rewardZeni: 6000,
      rewardZenkai: 45,
      targetTab: 'FORMS',
      actionLabel: 'Open Transformations',
    },
    {
      id: 'peak_mastery',
      title: 'Perfected Aura',
      description: 'Reach Form Mastery Lv. 4 or higher on your active transformation.',
      target: 4,
      current: Math.min(4, activeMasteryLv),
      rewardZeni: 9000,
      rewardZenkai: 55,
      targetTab: 'FORMS',
      actionLabel: 'Open Transformations',
    },
    {
      id: 'z_fighter_sparring',
      title: 'Z-Fighter Sparring',
      description: 'Defeat at least 2 Z-Fighters in Saga Battles.',
      target: 2,
      current: Math.min(2, zFightersDefeated),
      rewardZeni: 7000,
      rewardZenkai: 50,
      targetTab: 'BATTLES',
      actionLabel: 'Spar Z-Fighters',
    },
    {
      id: 'combat_streak_10',
      title: 'Ten-Win Veteran',
      description: 'Win at least 10 total battles across Saga, Sparring, or Tournaments.',
      target: 10,
      current: Math.min(10, player.totalBattlesWon ?? 0),
      rewardZeni: 14000,
      rewardZenkai: 70,
      targetTab: 'BATTLES',
      actionLabel: 'Go to Saga Battles',
    },
    {
      id: 'galaxy_explorer',
      title: 'Galactic Explorer',
      description: 'Unlock at least 3 worlds on the Galaxy Map.',
      target: 3,
      current: Math.min(3, (player.unlockedGalaxyPlanetIds ?? []).length),
      rewardZeni: 7500,
      rewardZenkai: 50,
      targetTab: 'PLANETS',
      actionLabel: 'Open Galaxy Map',
    },
    {
      id: 'otherworld_pilgrim',
      title: 'Kai Realm Disciple',
      description: 'Complete at least 3 spirit drills on Kai planets in the Afterlife.',
      target: 3,
      current: Math.min(3, totalOtherworldDrills),
      rewardZeni: 8000,
      rewardZenkai: 50,
      targetTab: 'OTHERWORLD',
      actionLabel: 'Visit Otherworld',
    },
    {
      id: 'tournament_contender',
      title: 'Tournament Contender',
      description: 'Enter at least 1 World Budokai, Tournament of Power, or Otherworld Tournament.',
      target: 1,
      current: Math.min(1, totalTournamentsEntered),
      rewardZeni: 9500,
      rewardZenkai: 60,
      targetTab: 'TOURNAMENT',
      actionLabel: 'Enter Tournament',
    },
    {
      id: 'dragon_wishmaker_daily',
      title: 'Dragon Wish Blessing',
      description: 'Have at least 1 wish granted by Shenron, Porunga, or Super Shenron.',
      target: 1,
      current: Math.min(1, player.wishesGrantedCount),
      rewardZeni: 12000,
      rewardZenkai: 65,
      targetTab: 'DRAGON_BALLS',
      actionLabel: 'Open Dragon Balls',
    },
  ];
}

export function getUnlockableFormsForPlayer(player: PlayerProgress): SaiyanForm[] {
  const ageVitality = getAgeVitalitySummary(player);
  if (ageVitality.isTransformLockedByAge) return [];
  const effectiveStats = getEffectiveStats(player);
  const forms = getAvailableFormsForPlayer(player);
  return forms.filter((form) => {
    if (player.unlockedForms.includes(form.id)) return false;
    if (form.requiresGodhood && !player.hasGodhood) return false;
    if (requiresDragonBallToUnlockForm(player, form)) return false;
    if (player.basePowerLevel < form.unlockPowerLevel) return false;
    const statReqs = form.unlockStats ?? (form.unlockStat ? [form.unlockStat] : []);
    const meetsStats = statReqs.every(
      (req) => effectiveStats[req.stat] >= req.value
    );
    if (!meetsStats) return false;
    if (form.unlockBossId && !player.defeatedBossIds.includes(form.unlockBossId)) return false;
    if (
      form.unlockPriorFormMastery &&
      getMasteryLevel(player.formMastery[form.unlockPriorFormMastery.formId] ?? 0) <
        form.unlockPriorFormMastery.level
    ) {
      return false;
    }
    return true;
  });
}

export interface AchievementLike {
  id: string;
  title: string;
  rewardTitle: string;
  statBonus: {
    strength?: number;
    kiControl?: number;
    speed?: number;
    endurance?: number;
    zeni?: number;
  };
  isCompleted: (player: PlayerProgress) => boolean;
}

export function getGameReadiness<T extends AchievementLike>(
  player: PlayerProgress,
  achievementsList: T[]
) {
  const todayStr = new Date().toISOString().split('T')[0];
  const dailyClaims = player.lastClaimDate === todayStr ? player.dailyClaims : {};
  const dailySpecs = getDailyMissionSpecs(player);
  const claimableDailies = dailySpecs.filter(
    (m) => m.current >= m.target && !dailyClaims[m.id]
  );
  const senzuFarmReady = player.speed >= 120 && !dailyClaims['senzu_farm'];
  const claimableDailyCount = claimableDailies.length + (senzuFarmReady ? 1 : 0);
  const claimedDailyCount =
    dailySpecs.filter((m) => !!dailyClaims[m.id]).length + (dailyClaims['senzu_farm'] ? 1 : 0);

  const claimableAchievements = achievementsList.filter(
    (ach) => ach.isCompleted(player) && !player.claimedAchievements?.[ach.id]
  );
  const claimedAchievementsCount = achievementsList.filter(
    (ach) => !!player.claimedAchievements?.[ach.id]
  ).length;

  const unlockableForms = getUnlockableFormsForPlayer(player);

  const earthReady =
    player.dragonBallsCollected.length >= 7 && !isEarthDragonBallsStone(player);
  const namekReady = (player.namekDragonBallsCollected?.length ?? 0) >= 7;
  const superReady = (player.superDragonBallsCollected?.length ?? 0) >= 7;

  const tournamentOpen = player.worldYear >= player.nextTournamentYear;

  return {
    unlockableForms,
    dailySpecs,
    claimableDailies,
    senzuFarmReady,
    claimableDailyCount,
    claimedDailyCount,
    totalDailiesCount: dailySpecs.length + 1,
    claimableAchievements,
    claimedAchievementsCount,
    totalAchievementsCount: achievementsList.length,
    dragonBallsReady: {
      earth: earthReady,
      namek: namekReady,
      super: superReady,
      any: earthReady || namekReady || superReady,
    },
    tournamentOpen,
  };
}
