import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, CheckCheck, Trophy } from 'lucide-react';
import { SAGA_BOSSES, TRAINING_GEAR, Z_FIGHTERS, getAvailableFormsForPlayer } from '../data/gameData';
import { ActiveTab, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';
import { QuickRouteBar } from './QuickRouteBar';

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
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

export const ACHIEVEMENTS_LIST: AchievementItem[] = [
  // Original 9 Achievements
  {
    id: 'first_form',
    title: 'Ascended Awakening',
    description: 'Unlock an evolved transformation for your warrior race.',
    rewardTitle: 'The Awakened',
    statBonus: { strength: 15, zeni: 1000 },
    isCompleted: (p) =>
      getAvailableFormsForPlayer(p).filter((f) => p.unlockedForms.includes(f.id)).length > 1,
  },
  {
    id: 'lift_million',
    title: 'Titan of Strength',
    description: 'Lift 1 Million lbs in the Weight Lifting drill.',
    rewardTitle: 'Titan of Iron',
    statBonus: { strength: 50, endurance: 30, zeni: 25000 },
    isCompleted: (p) => p.maxWeightLifted >= 1000000,
  },
  {
    id: 'unlock_all_forms',
    title: 'Peak Evolution',
    description: 'Unlock every transformation in your warrior race lineage.',
    rewardTitle: 'Legendary Warrior',
    statBonus: { strength: 150, kiControl: 150, speed: 150, endurance: 150, zeni: 500000 },
    isCompleted: (p) => getAvailableFormsForPlayer(p).every((f) => p.unlockedForms.includes(f.id)),
  },
  {
    id: 'gt_conqueror',
    title: 'Shadow Dragon Slayer',
    description: 'Defeat all 4 Dragon Ball GT villains: General Rilldo, Super Baby 2, Super 17, and Omega Shenron.',
    rewardTitle: 'GT Legend',
    statBonus: { strength: 120, kiControl: 120, speed: 120, endurance: 120, zeni: 350000 },
    isCompleted: (p) =>
      ['rilldo', 'baby_vegeta', 'super_17', 'omega_shenron'].every((id) =>
        p.defeatedBossIds.includes(id)
      ),
  },
  {
    id: 'hundred_battles',
    title: 'Wasteland Veteran',
    description: 'Defeat every major Saga boss across DBZ, GT, and Super.',
    rewardTitle: 'Universe Conqueror',
    statBonus: { strength: 100, speed: 100, zeni: 100000 },
    isCompleted: (p) =>
      SAGA_BOSSES.filter((b) => !b.isUndefeatable && !b.isNearImpossible).every((b) =>
        p.defeatedBossIds.includes(b.id)
      ),
  },
  {
    id: 'z_fighter_champion',
    title: 'Earth’s Finest Sparrer',
    description: 'Defeat all 8 Z Fighters: Yamcha, Krillin, Tien, Piccolo, Trunks, Gohan, Vegeta, and Goku.',
    rewardTitle: 'Z-Fighter Champion',
    statBonus: { strength: 90, kiControl: 90, speed: 90, endurance: 90, zeni: 250000 },
    isCompleted: (p) => Z_FIGHTERS.every((zf) => p.defeatedBossIds.includes(zf.id)),
  },
  {
    id: 'dragon_wishmaker',
    title: 'Dragon Wishmaker',
    description: 'Collect all 7 Dragon Balls and summon Shenron to grant a wish.',
    rewardTitle: 'Dragon Blessed',
    statBonus: { strength: 80, kiControl: 80, speed: 80, endurance: 80, zeni: 200000 },
    isCompleted: (p) => p.wishesGrantedCount >= 1,
  },
  {
    id: 'world_tournament_champion',
    title: 'Tenkaichi Budokai Champion',
    description: 'Win a World Martial Arts Tournament Grand Finals bracket.',
    rewardTitle: 'World Champion',
    statBonus: { strength: 75, kiControl: 75, speed: 75, endurance: 75, zeni: 150000 },
    isCompleted: (p) => (p.tournamentsWon ?? 0) >= 1,
  },
  {
    id: 'top_champion',
    title: 'Savior of Universe 7',
    description: 'Lead Universe 7 to victory in the 80-fighter Tournament of Power.',
    rewardTitle: 'Universe 7 Savior',
    statBonus: { strength: 160, kiControl: 160, speed: 160, endurance: 160, zeni: 500000 },
    isCompleted: (p) => (p.topWins ?? 0) >= 1,
  },

  // 50 New Achievements: Power Level Milestones (8)
  {
    id: 'pl_10k',
    title: 'Beyond Low-Class',
    description: 'Reach 10,000 Base Power Level through disciplined training.',
    rewardTitle: 'Rising Elite',
    statBonus: { strength: 10, speed: 10, zeni: 2500 },
    isCompleted: (p) => p.basePowerLevel >= 10_000,
  },
  {
    id: 'pl_100k',
    title: 'Captain Ginyu Tier',
    description: 'Reach 100,000 Base Power Level.',
    rewardTitle: 'Ginyu Force Threat',
    statBonus: { strength: 20, kiControl: 20, zeni: 10000 },
    isCompleted: (p) => p.basePowerLevel >= 100_000,
  },
  {
    id: 'pl_1m',
    title: 'Galactic Overlord',
    description: 'Reach 1,000,000 Base Power Level.',
    rewardTitle: 'Millionaire of Ki',
    statBonus: { strength: 35, kiControl: 35, speed: 35, zeni: 30000 },
    isCompleted: (p) => p.basePowerLevel >= 1_000_000,
  },
  {
    id: 'pl_100m',
    title: 'Namek Legend',
    description: 'Reach 100,000,000 Base Power Level.',
    rewardTitle: 'Namekian Storm',
    statBonus: { strength: 60, kiControl: 60, endurance: 60, zeni: 120000 },
    isCompleted: (p) => p.basePowerLevel >= 100_000_000,
  },
  {
    id: 'pl_1b',
    title: 'Billion-Class Aura',
    description: 'Reach 1,000,000,000 (1B) Base Power Level.',
    rewardTitle: 'Solar Demigod',
    statBonus: { strength: 90, kiControl: 90, speed: 90, endurance: 90, zeni: 250000 },
    isCompleted: (p) => p.basePowerLevel >= 1_000_000_000,
  },
  {
    id: 'pl_100b',
    title: 'Cosmic Cataclysm',
    description: 'Reach 100,000,000,000 (100B) Base Power Level.',
    rewardTitle: 'Galaxy Breaker',
    statBonus: { strength: 130, kiControl: 130, speed: 130, endurance: 130, zeni: 600000 },
    isCompleted: (p) => p.basePowerLevel >= 100_000_000_000,
  },
  {
    id: 'pl_1t',
    title: 'Trillion-Power Sovereign',
    description: 'Reach 1,000,000,000,000 (1T) Base Power Level.',
    rewardTitle: 'Dimensional Monarch',
    statBonus: { strength: 180, kiControl: 180, speed: 180, endurance: 180, zeni: 1500000 },
    isCompleted: (p) => p.basePowerLevel >= 1_000_000_000_000,
  },
  {
    id: 'pl_100t',
    title: 'Angel Realm Transcendent',
    description: 'Reach 100,000,000,000,000 (100T) Base Power Level.',
    rewardTitle: 'Angel Peer',
    statBonus: { strength: 250, kiControl: 250, speed: 250, endurance: 250, zeni: 5000000 },
    isCompleted: (p) => p.basePowerLevel >= 100_000_000_000_000,
  },

  // Dojo Drills & Weight Lifting (8)
  {
    id: 'drills_10',
    title: 'Dedicated Disciple',
    description: 'Complete 10 training drills in the Capsule Dojo.',
    rewardTitle: 'Dojo Disciple',
    statBonus: { strength: 8, endurance: 8, zeni: 1500 },
    isCompleted: (p) => p.totalDrillsCompleted >= 10,
  },
  {
    id: 'drills_50',
    title: 'Capsule Gym Regular',
    description: 'Complete 50 training drills in the Capsule Dojo.',
    rewardTitle: 'Iron Regular',
    statBonus: { strength: 25, kiControl: 25, speed: 25, endurance: 25, zeni: 12000 },
    isCompleted: (p) => p.totalDrillsCompleted >= 50,
  },
  {
    id: 'drills_150',
    title: 'Relentless Ascetic',
    description: 'Complete 150 training drills in the Capsule Dojo.',
    rewardTitle: 'Chamber Ascetic',
    statBonus: { strength: 55, kiControl: 55, speed: 55, endurance: 55, zeni: 45000 },
    isCompleted: (p) => p.totalDrillsCompleted >= 150,
  },
  {
    id: 'drills_500',
    title: 'Eternal Martial Artist',
    description: 'Complete 500 training drills in the Capsule Dojo.',
    rewardTitle: 'Grandmaster of Sweat',
    statBonus: { strength: 120, kiControl: 120, speed: 120, endurance: 120, zeni: 180000 },
    isCompleted: (p) => p.totalDrillsCompleted >= 500,
  },
  {
    id: 'lift_5k',
    title: 'Steel Crusher',
    description: 'Lift 5,000 lbs in the Weight Lifting drill.',
    rewardTitle: 'Steel Crusher',
    statBonus: { strength: 18, endurance: 12, zeni: 4000 },
    isCompleted: (p) => p.maxWeightLifted >= 5_000,
  },
  {
    id: 'lift_50k',
    title: 'Gravity Defier',
    description: 'Lift 50,000 lbs in the Weight Lifting drill.',
    rewardTitle: 'Gravity Lifter',
    statBonus: { strength: 35, endurance: 25, zeni: 15000 },
    isCompleted: (p) => p.maxWeightLifted >= 50_000,
  },
  {
    id: 'pushups_100',
    title: 'Century Pushup Master',
    description: 'Complete 100 pushups in a single Pushup drill.',
    rewardTitle: 'Iron Arms',
    statBonus: { strength: 22, endurance: 22, zeni: 6500 },
    isCompleted: (p) => p.maxPushups >= 100,
  },
  {
    id: 'situps_100',
    title: 'Adamantium Core',
    description: 'Complete 100 situps in a single Situp drill.',
    rewardTitle: 'Adamantium Core',
    statBonus: { endurance: 30, strength: 15, zeni: 6500 },
    isCompleted: (p) => p.maxSitups >= 100,
  },

  // Speed, Stats & Zenkai (8)
  {
    id: 'speed_drill_50',
    title: 'Afterimage Reflexes',
    description: 'Achieve a score of 50 or higher in the Speed Reflex drill.',
    rewardTitle: 'Afterimage Striker',
    statBonus: { speed: 30, kiControl: 15, zeni: 8000 },
    isCompleted: (p) => p.maxSpeedDrills >= 50,
  },
  {
    id: 'speed_drill_100',
    title: 'Instant Transmission Ace',
    description: 'Achieve a score of 100 or higher in the Speed Reflex drill.',
    rewardTitle: 'Flash Step Master',
    statBonus: { speed: 65, kiControl: 30, zeni: 35000 },
    isCompleted: (p) => p.maxSpeedDrills >= 100,
  },
  {
    id: 'stat_strength_500',
    title: 'Shattering Blow',
    description: 'Raise your Strength attribute to 500 or higher.',
    rewardTitle: 'Fist of Ruin',
    statBonus: { strength: 60, zeni: 40000 },
    isCompleted: (p) => p.strength >= 500,
  },
  {
    id: 'stat_ki_500',
    title: 'Master of Ki Waves',
    description: 'Raise your Ki Control attribute to 500 or higher.',
    rewardTitle: 'Ki Sovereign',
    statBonus: { kiControl: 60, zeni: 40000 },
    isCompleted: (p) => p.kiControl >= 500,
  },
  {
    id: 'stat_speed_500',
    title: 'Faster Than Light',
    description: 'Raise your Speed attribute to 500 or higher.',
    rewardTitle: 'Light-Speed Phantom',
    statBonus: { speed: 60, zeni: 40000 },
    isCompleted: (p) => p.speed >= 500,
  },
  {
    id: 'stat_endurance_500',
    title: 'Unbreakable Body',
    description: 'Raise your Endurance attribute to 500 or higher.',
    rewardTitle: 'Immortal Bulwark',
    statBonus: { endurance: 60, zeni: 40000 },
    isCompleted: (p) => p.endurance >= 500,
  },
  {
    id: 'stat_all_1000',
    title: 'Supreme Martial Paragon',
    description: 'Reach 1,000+ in Strength, Ki Control, Speed, and Endurance simultaneously.',
    rewardTitle: 'Perfected Vessel',
    statBonus: { strength: 150, kiControl: 150, speed: 150, endurance: 150, zeni: 300000 },
    isCompleted: (p) =>
      p.strength >= 1000 && p.kiControl >= 1000 && p.speed >= 1000 && p.endurance >= 1000,
  },
  {
    id: 'zenkai_10',
    title: 'Near-Death Evolution',
    description: 'Trigger 10 Zenkai power surges in training or battle.',
    rewardTitle: 'Zenkai Berserker',
    statBonus: { strength: 45, endurance: 45, zeni: 30000 },
    isCompleted: (p) => p.zenkaiCount >= 10,
  },

  // Gravity, Gear & Ki Mastery (8)
  {
    id: 'gravity_10x',
    title: "King Kai's Planet",
    description: 'Unlock 10x King Kai Gravity training.',
    rewardTitle: 'North Kai Initiate',
    statBonus: { strength: 12, endurance: 12, zeni: 2000 },
    isCompleted: (p) => p.unlockedGravityIds.includes('g10'),
  },
  {
    id: 'gravity_100x',
    title: '100G Capsule Veteran',
    description: 'Unlock the 100x Capsule Gravity Room.',
    rewardTitle: '100G Survivor',
    statBonus: { strength: 30, speed: 30, endurance: 30, zeni: 15000 },
    isCompleted: (p) => p.unlockedGravityIds.includes('g100'),
  },
  {
    id: 'gravity_300x',
    title: 'Hyperbolic Time Master',
    description: 'Unlock the 300x Hyperbolic Chamber.',
    rewardTitle: 'Time Chamber Walker',
    statBonus: { strength: 65, kiControl: 65, speed: 65, endurance: 65, zeni: 75000 },
    isCompleted: (p) => p.unlockedGravityIds.includes('g300'),
  },
  {
    id: 'gravity_500x',
    title: 'Beerus Planet Initiate',
    description: 'Unlock the 500x Divine Beerus Realm.',
    rewardTitle: 'God-Tier Trainee',
    statBonus: { strength: 120, kiControl: 120, speed: 120, endurance: 120, zeni: 250000 },
    isCompleted: (p) => p.unlockedGravityIds.includes('g500'),
  },
  {
    id: 'gear_half',
    title: 'Armory Enthusiast',
    description: 'Collect at least 6 different Capsule Corp training gear items.',
    rewardTitle: 'Gear Tactician',
    statBonus: { strength: 30, kiControl: 30, zeni: 25000 },
    isCompleted: (p) => p.ownedGearIds.length >= 6,
  },
  {
    id: 'gear_all',
    title: 'Supreme Capsule Quartermaster',
    description: 'Own every piece of weighted training gear and divine regalia.',
    rewardTitle: 'Master Outfitter',
    statBonus: { strength: 140, kiControl: 140, speed: 140, endurance: 140, zeni: 500000 },
    isCompleted: (p) => TRAINING_GEAR.every((g) => p.ownedGearIds.includes(g.id)),
  },
  {
    id: 'mastery_lv3',
    title: 'Refined Aura',
    description: 'Reach Form Mastery Level 3 on any transformation.',
    rewardTitle: 'Aura Specialist',
    statBonus: { kiControl: 35, speed: 25, zeni: 18000 },
    isCompleted: (p) => Object.values(p.formMastery ?? {}).some((xp) => xp >= 170),
  },
  {
    id: 'mastery_lv5_3',
    title: 'Grandmaster of Forms',
    description: 'Achieve maximum Form Mastery Level 5 on at least 3 different forms.',
    rewardTitle: 'Form Perfector',
    statBonus: { strength: 110, kiControl: 110, speed: 110, endurance: 110, zeni: 300000 },
    isCompleted: (p) =>
      Object.values(p.formMastery ?? {}).filter((xp) => xp >= 400).length >= 3,
  },

  // Saga & Boss Combat (8)
  {
    id: 'battles_10',
    title: 'Battle Tested',
    description: 'Win 10 battles across Saga, Sparring, or Tournaments.',
    rewardTitle: 'Arena Brawler',
    statBonus: { strength: 20, speed: 20, zeni: 8000 },
    isCompleted: (p) => (p.totalBattlesWon ?? 0) >= 10,
  },
  {
    id: 'battles_50',
    title: 'Seasoned Brawler',
    description: 'Win 50 battles across Saga, Sparring, or Tournaments.',
    rewardTitle: 'Battle Hardened',
    statBonus: { strength: 55, kiControl: 55, speed: 55, zeni: 65000 },
    isCompleted: (p) => (p.totalBattlesWon ?? 0) >= 50,
  },
  {
    id: 'battles_200',
    title: 'Warlord of the Arena',
    description: 'Win 200 battles across Saga, Sparring, or Tournaments.',
    rewardTitle: 'Undying Warlord',
    statBonus: { strength: 130, kiControl: 130, speed: 130, endurance: 130, zeni: 320000 },
    isCompleted: (p) => (p.totalBattlesWon ?? 0) >= 200,
  },
  {
    id: 'damage_1m',
    title: 'Mega-Impact Striker',
    description: 'Deal 1,000,000 cumulative damage to rivals.',
    rewardTitle: 'Heavy Hitter',
    statBonus: { strength: 25, kiControl: 25, zeni: 15000 },
    isCompleted: (p) => (p.totalDamageDealt ?? 0) >= 1_000_000,
  },
  {
    id: 'damage_1b',
    title: 'Planetary Devastator',
    description: 'Deal 1,000,000,000 (1B) cumulative damage to rivals.',
    rewardTitle: 'Cataclysmic Force',
    statBonus: { strength: 95, kiControl: 95, zeni: 220000 },
    isCompleted: (p) => (p.totalDamageDealt ?? 0) >= 1_000_000_000,
  },
  {
    id: 'z_early_clear',
    title: 'Earth & Namek Defender',
    description: 'Defeat Raditz, Vegeta, and Frieza (Final Form) in Saga Battles.',
    rewardTitle: 'Namek Hero',
    statBonus: { strength: 40, kiControl: 40, endurance: 40, zeni: 35000 },
    isCompleted: (p) =>
      ['raditz', 'vegeta', 'frieza'].every((id) => p.defeatedBossIds.includes(id)),
  },
  {
    id: 'z_late_clear',
    title: 'Cell & Buu Vanquisher',
    description: 'Defeat both Perfect Cell and Kid Buu in Saga Battles.',
    rewardTitle: 'Z Era Savior',
    statBonus: { strength: 85, kiControl: 85, speed: 85, zeni: 180000 },
    isCompleted: (p) => ['cell', 'buu'].every((id) => p.defeatedBossIds.includes(id)),
  },
  {
    id: 'jiren_slayer',
    title: 'Pride Trooper Conqueror',
    description: 'Defeat Jiren (Full Power) in the Saga Battle Arena.',
    rewardTitle: 'Limit Breaker',
    statBonus: { strength: 150, kiControl: 150, speed: 150, endurance: 150, zeni: 450000 },
    isCompleted: (p) => p.defeatedBossIds.includes('jiren'),
  },

  // Dragon Balls, Shenron Quests & Blessings (6)
  {
    id: 'earth_db_set',
    title: 'Earth Dragon Radar Ace',
    description: 'Hold all 7 Earth Dragon Balls simultaneously.',
    rewardTitle: 'Radar Hunter',
    statBonus: { speed: 35, kiControl: 35, zeni: 30000 },
    isCompleted: (p) => p.dragonBallsCollected.length >= 7,
  },
  {
    id: 'namek_db_set',
    title: 'Guardian of Namek',
    description: 'Collect all 7 Namekian Dragon Balls or summon Porunga.',
    rewardTitle: 'Porunga Chosen',
    statBonus: { kiControl: 65, endurance: 65, zeni: 120000 },
    isCompleted: (p) =>
      (p.namekDragonBallsCollected?.length ?? 0) >= 7 || (p.porungaWishesCount ?? 0) >= 1,
  },
  {
    id: 'super_db_set',
    title: 'Multiversal Sphere Hunter',
    description: 'Collect all 7 Super Dragon Balls or summon Super Shenron.',
    rewardTitle: 'Cosmic Seeker',
    statBonus: { strength: 120, kiControl: 120, speed: 120, endurance: 120, zeni: 400000 },
    isCompleted: (p) =>
      (p.superDragonBallsCollected?.length ?? 0) >= 7 || (p.superShenronWishesCount ?? 0) >= 1,
  },
  {
    id: 'shenron_quest_3',
    title: 'Dragon Summoner',
    description: 'Have 3 total wishes granted by Shenron, Porunga, or Super Shenron.',
    rewardTitle: 'Wish Seeker',
    statBonus: { strength: 90, kiControl: 90, speed: 90, endurance: 90, zeni: 250000 },
    isCompleted: (p) => p.wishesGrantedCount >= 3,
  },
  {
    id: 'wish_5',
    title: "Eternal Dragon's Favorite",
    description: 'Have 5 total wishes granted by Shenron, Porunga, or Super Shenron.',
    rewardTitle: 'Wish Whisperer',
    statBonus: { strength: 110, kiControl: 110, speed: 110, endurance: 110, zeni: 350000 },
    isCompleted: (p) => p.wishesGrantedCount >= 5,
  },
  {
    id: 'divine_blessings',
    title: 'Immortal Deity',
    description: 'Possess both Eternal Immortality and Godhood Ascension simultaneously.',
    rewardTitle: 'Immortal God',
    statBonus: { strength: 175, kiControl: 175, speed: 175, endurance: 175, zeni: 600000 },
    isCompleted: (p) => p.hasImmortality && p.hasGodhood,
  },

  // Tournaments, Suppression & Economy (4)
  {
    id: 'budokai_3',
    title: 'Dynasty of the Ring',
    description: 'Win 3 World Martial Arts Tournament championships.',
    rewardTitle: 'Budokai Dynasty',
    statBonus: { strength: 95, speed: 95, endurance: 95, zeni: 280000 },
    isCompleted: (p) => (p.tournamentsWon ?? 0) >= 3,
  },
  {
    id: 'top_3',
    title: 'Multiverse Undefeated',
    description: 'Win the 80-fighter Tournament of Power 3 times.',
    rewardTitle: 'Multiversal Ace',
    statBonus: { strength: 200, kiControl: 200, speed: 200, endurance: 200, zeni: 800000 },
    isCompleted: (p) => (p.topWins ?? 0) >= 3,
  },
  {
    id: 'suppress_to_1',
    title: 'Phantom Presence',
    description: 'Master Ki control by suppressing your Combat Power Level down to 1.',
    rewardTitle: 'Zero Signature',
    statBonus: { kiControl: 50, speed: 50, zeni: 25000 },
    isCompleted: (p) => p.suppressedPowerLevel === 1,
  },
  {
    id: 'zeni_millionaire',
    title: 'Capsule Corp Tycoon',
    description: 'Hold at least 1,000,000 Zeni in your reserve.',
    rewardTitle: 'Zeni Magnate',
    statBonus: { strength: 40, kiControl: 40, speed: 40, endurance: 40, zeni: 100000 },
    isCompleted: (p) => p.zeni >= 1_000_000,
  },

  // Cosmic & Omni-King Challenges (2)
  {
    id: 'defeat_grand_priest',
    title: 'Defeat the Grand Priest',
    description: 'Defeat the Grand Priest in Saga Battles to claim his celestial mantle.',
    rewardTitle: 'Supreme Angel Slayer',
    statBonus: { strength: 350, kiControl: 350, speed: 350, endurance: 350, zeni: 15000000 },
    isCompleted: (p) => p.defeatedBossIds.includes('grand_priest') || Boolean(p.isGrandPriest),
  },
  {
    id: 'defeat_grand_zeno',
    title: 'Defeat Grand Zeno',
    description: 'Defeat the Omni-King Grand Zeno in Saga Battles and banish him to the Afterlife.',
    rewardTitle: 'Omni-King Conqueror',
    statBonus: { strength: 600, kiControl: 600, speed: 600, endurance: 600, zeni: 50000000 },
    isCompleted: (p) => p.defeatedBossIds.includes('grand_zeno') || Boolean(p.isGrandZeno),
  },
];

function getAchievementTargetTab(id: string): { tab: ActiveTab; label: string } {
  if (id.includes('form') || id.includes('ssj') || id.includes('mastery')) {
    return { tab: 'FORMS', label: 'Transformations' };
  }
  if (id.includes('dragon') || id.includes('wish') || id.includes('godhood') || id.includes('immortal')) {
    return { tab: 'DRAGON_BALLS', label: 'Dragon Balls' };
  }
  if (id.includes('tournament') || id.includes('top_')) {
    return { tab: 'TOURNAMENT', label: 'Tournaments' };
  }
  if (
    id.includes('battle') ||
    id.includes('boss') ||
    id.includes('saga') ||
    id.includes('gt_') ||
    id.includes('z_fighter') ||
    id.includes('jiren') ||
    id.includes('beerus') ||
    id.includes('frieza') ||
    id.includes('cell') ||
    id.includes('buu') ||
    id.includes('afterlife') ||
    id.includes('grand_priest') ||
    id.includes('grand_zeno')
  ) {
    return { tab: 'BATTLES', label: 'Saga Battles' };
  }
  if (id.includes('planet')) {
    return { tab: 'PLANETS', label: 'Galaxy Map' };
  }
  if (id.includes('otherworld') || id.includes('kai')) {
    return { tab: 'OTHERWORLD', label: 'Otherworld' };
  }
  return { tab: 'DOJO', label: 'Go Train in Dojo' };
}

type AchievementFilter = 'ALL' | 'READY' | 'CLAIMED' | 'LOCKED';

interface AchievementsViewProps {
  player: PlayerProgress;
  onClaimAchievement: (achievementId: string, statBonus: AchievementItem['statBonus']) => void;
  onClaimAllAchievements?: (items: AchievementItem[]) => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  player,
  onClaimAchievement,
  onClaimAllAchievements,
  onNavigateTab,
}) => {
  const [filter, setFilter] = useState<AchievementFilter>('ALL');

  const counts = useMemo(() => {
    let ready = 0;
    let claimed = 0;
    let locked = 0;
    for (const ach of ACHIEVEMENTS_LIST) {
      const isClaimed = !!player.claimedAchievements[ach.id];
      const isUnlocked = ach.isCompleted(player);
      if (isClaimed) claimed += 1;
      else if (isUnlocked) ready += 1;
      else locked += 1;
    }
    return { total: ACHIEVEMENTS_LIST.length, ready, claimed, locked };
  }, [player]);

  const readyItems = useMemo(
    () =>
      ACHIEVEMENTS_LIST.filter(
        (ach) => ach.isCompleted(player) && !player.claimedAchievements[ach.id]
      ),
    [player]
  );

  const filteredAchievements = useMemo(() => {
    return ACHIEVEMENTS_LIST.filter((ach) => {
      const isClaimed = !!player.claimedAchievements[ach.id];
      const isUnlocked = ach.isCompleted(player);
      if (filter === 'READY') return isUnlocked && !isClaimed;
      if (filter === 'CLAIMED') return isClaimed;
      if (filter === 'LOCKED') return !isUnlocked && !isClaimed;
      return true;
    });
  }, [filter, player]);

  const handleClaimAll = () => {
    if (readyItems.length === 0) return;
    soundEngine.playVictory();
    if (onClaimAllAchievements) {
      onClaimAllAchievements(readyItems);
      return;
    }
    for (const ach of readyItems) {
      onClaimAchievement(ach.id, ach.statBonus);
    }
  };

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-white">Warrior Achievements</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              <span>Complete grand milestones to claim permanent stat buffs &amp; cosmetic titles</span>
            </p>
          </div>
          <div className="flex items-center gap-5 text-right">
            {counts.ready > 0 && (
              <div>
                <p className="text-xs text-slate-400">Ready to Claim</p>
                <p className="font-mono-tabular text-sm font-semibold text-emerald-300">
                  {counts.ready}
                </p>
              </div>
            )}
            <div>
              <p className="text-xs text-slate-400">Unlocked Titles</p>
              <p className="font-mono-tabular text-sm font-semibold text-amber-300">
                {counts.claimed} / {counts.total}
              </p>
            </div>
          </div>
        </div>

        {onNavigateTab && (
          <QuickRouteBar
            title="Unlock More Titles In:"
            onNavigate={onNavigateTab}
            routes={[
              { tab: 'DOJO', label: 'Training Dojo' },
              { tab: 'FORMS', label: 'Transformations' },
              { tab: 'BATTLES', label: 'Saga Battles' },
              { tab: 'TOURNAMENT', label: 'Tournaments' },
              { tab: 'DRAGON_BALLS', label: 'Dragon Balls' },
              { tab: 'MISSIONS', label: 'Daily Missions' },
            ]}
          />
        )}
      </div>

      {/* Category Filter Bar & Claim All Ready */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] p-1.5 w-fit">
          {(
            [
              { id: 'ALL', label: `All (${counts.total})` },
              { id: 'READY', label: `Ready (${counts.ready})` },
              { id: 'CLAIMED', label: `Claimed (${counts.claimed})` },
              { id: 'LOCKED', label: `Locked (${counts.locked})` },
            ] as Array<{ id: AchievementFilter; label: string }>
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFilter(tab.id);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {readyItems.length > 0 && (
          <button
            type="button"
            onClick={handleClaimAll}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
          >
            <CheckCheck className="h-4 w-4" />
            Claim All Ready ({readyItems.length})
          </button>
        )}
      </div>

      {filteredAchievements.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-8 text-center text-xs text-slate-400">
          No achievements in this filter yet. Keep training and conquering rivals!
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredAchievements.map((ach) => {
            const completed = ach.isCompleted(player);
            const claimed = !!player.claimedAchievements[ach.id];
            const routeHint = getAchievementTargetTab(ach.id);

            return (
              <article
                key={ach.id}
                className={`flex flex-col justify-between rounded-xl border p-4 ${
                  claimed
                    ? 'border-emerald-500/40 bg-emerald-500/5'
                    : completed
                    ? 'border-amber-500/60 bg-[#162033]'
                    : 'border-slate-800 bg-[#111827]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg tracking-wide text-white">{ach.title}</h3>
                      <p className="text-xs text-slate-300 mt-0.5">{ach.description}</p>
                    </div>
                    <span
                      className={`font-mono-tabular text-xs font-semibold whitespace-nowrap shrink-0 ${
                        claimed
                          ? 'text-emerald-400'
                          : completed
                          ? 'text-amber-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {claimed ? 'CLAIMED' : completed ? 'UNLOCKED' : 'LOCKED'}
                    </span>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-2.5 text-xs space-y-1">
                    <p className="text-amber-400 font-semibold">Title Reward: &ldquo;{ach.rewardTitle}&rdquo;</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-slate-300">
                      {ach.statBonus.strength && <span>+{ach.statBonus.strength} Strength</span>}
                      {ach.statBonus.kiControl && <span>+{ach.statBonus.kiControl} Ki</span>}
                      {ach.statBonus.speed && <span>+{ach.statBonus.speed} Speed</span>}
                      {ach.statBonus.endurance && <span>+{ach.statBonus.endurance} Endurance</span>}
                      {ach.statBonus.zeni && <span>+{ach.statBonus.zeni.toLocaleString()} Zeni</span>}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-1 flex items-center gap-2">
                  {claimed ? (
                    <div className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
                      <Check className="h-4 w-4" />
                      Buff Applied
                    </div>
                  ) : completed ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playVictory();
                        onClaimAchievement(ach.id, ach.statBonus);
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                    >
                      <Trophy className="h-4 w-4" />
                      Claim &ldquo;{ach.rewardTitle}&rdquo; Buff
                    </button>
                  ) : (
                    <>
                      <div className="flex-1 flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-400">
                        Milestone Pending
                      </div>
                      {onNavigateTab && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onNavigateTab(routeHint.tab);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-amber-300 hover:border-amber-400/60 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                        >
                          {routeHint.label}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
