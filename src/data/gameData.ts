import {
  AfterlifeTrainingSession,
  GearItem,
  GravityTier,
  KaiPlanet,
  KaiPlanetId,
  PlayerProgress,
  RaceCombatSkills,
  SagaBoss,
  SaiyanForm,
  SaiyanFormId,
  TournamentFighter,
  WarriorRace,
  WarriorRaceId,
} from '../types/game';
import {
  INITIAL_OTHERWORLD_TRAINING,
  SpiritMultiplierSummary,
  getSpiritMultiplierSummary,
  sanitizeOtherworldTraining,
} from './otherworldTrainingData';

export const ASSETS = {
  dojoChamber: '/src/assets/images/dojo_capsule_chamber_1795573600546.jpg',
  wastelandArena: '/src/assets/images/arena_wasteland_1795573600247.jpg',
  worldTournamentArena: '/src/assets/images/world_tournament_arena_1795641125813.jpg',
  tournamentOfPowerArena: '/src/assets/images/tournament_of_power_arena_1795641349001.jpg',
  baseFighter: '/src/assets/images/saiyan_base_fighter_1795573601349.jpg',
  ssjFighter: '/src/assets/images/saiyan_ssj_fighter_1795573601744.jpg',
  blueFighter: '/src/assets/images/saiyan_blue_fighter_1795573601978.jpg',
  mythicalSsj5Fighter: '/src/assets/images/mythical_ssj5_fighter_1795643342937.jpg',
} as const;

export const WARRIOR_RACES: WarriorRace[] = [
  {
    id: 'saiyan',
    name: 'Saiyan',
    shortName: 'Saiyan',
    tagline: 'Warrior race forged by Zenkai breakthroughs and Super Saiyan evolution.',
    passiveTitle: 'Zenkai Boost',
    passiveDescription: 'Exclusive Saiyan Zenkai Surge, near-death powerups, and revival breakthroughs.',
    accentColor: '#F59E0B',
    accentText: 'text-amber-300',
    badgeBg: 'bg-amber-950/70',
    borderColor: 'border-amber-500/60',
    baseFormId: 'base',
  },
  {
    id: 'half_saiyan',
    name: 'Half-Breed Saiyan',
    shortName: 'Half-Saiyan',
    tagline: 'Hybrid prodigies possessing dormant rage and exceptional Super Saiyan & Mystic potential.',
    passiveTitle: 'Hybrid Potential',
    passiveDescription: '+20% Form Mastery XP gains · Access to Super Saiyan & Mystic evolution.',
    accentColor: '#3B82F6',
    accentText: 'text-blue-300',
    badgeBg: 'bg-blue-950/70',
    borderColor: 'border-blue-500/60',
    baseFormId: 'half_base',
  },
  {
    id: 'human',
    name: 'Earthling (Human)',
    shortName: 'Human',
    tagline: 'Disciplined Earth martial artists who refine technique, speed, and Ki efficiency.',
    passiveTitle: 'Martial Prodigy',
    passiveDescription: '+15% Ki & Speed drill gains · 20% lower transformation Ki drain.',
    accentColor: '#38BDF8',
    accentText: 'text-sky-300',
    badgeBg: 'bg-sky-950/70',
    borderColor: 'border-sky-500/60',
    baseFormId: 'human_base',
  },
  {
    id: 'namekian',
    name: 'Namekian',
    shortName: 'Namekian',
    tagline: 'Mystic Dragon Clan & Warrior Clan sages wielding Namekian fusion and regeneration.',
    passiveTitle: 'Namekian Regeneration',
    passiveDescription: 'Restores +3% Max HP every battle turn · +15% Endurance gains.',
    accentColor: '#10B981',
    accentText: 'text-emerald-300',
    badgeBg: 'bg-emerald-950/70',
    borderColor: 'border-emerald-500/60',
    baseFormId: 'nam_base',
  },
  {
    id: 'frieza',
    name: 'Frieza Race',
    shortName: 'Frieza Race',
    tagline: 'Galactic prodigies who shed suppressed shells to unleash Golden and Black forms.',
    passiveTitle: 'Tyrant Prodigy',
    passiveDescription: '+10% battle damage · +15% Strength gains from drills.',
    accentColor: '#C084FC',
    accentText: 'text-purple-300',
    badgeBg: 'bg-purple-950/70',
    borderColor: 'border-purple-500/60',
    baseFormId: 'fr_first',
  },
  {
    id: 'majin',
    name: 'Majin',
    shortName: 'Majin',
    tagline: 'Ancient chaotic beings with elastic bodies, rapid healing, and absorption power.',
    passiveTitle: 'Elastic Regeneration',
    passiveDescription: 'Restores +4% Max HP every battle turn · 15% lower Dojo stamina cost.',
    accentColor: '#F472B6',
    accentText: 'text-pink-300',
    badgeBg: 'bg-pink-950/70',
    borderColor: 'border-pink-500/60',
    baseFormId: 'maj_fat',
  },
  {
    id: 'android',
    name: 'Bio-Android',
    shortName: 'Bio-Android',
    tagline: 'Engineered apex combatants powered by perpetual Ki reactors and perfection.',
    passiveTitle: 'Perpetual Reactor',
    passiveDescription: 'Recovers +5 Battle Ki every turn · +12% Power & Zeni from drills.',
    accentColor: '#22D3EE',
    accentText: 'text-cyan-300',
    badgeBg: 'bg-cyan-950/70',
    borderColor: 'border-cyan-500/60',
    baseFormId: 'and_imperfect',
  },
];

export const SAIYAN_FORMS: SaiyanForm[] = [
  {
    id: 'base',
    name: 'Base Saiyan',
    shortName: 'Base',
    multiplier: 1,
    kiDrainPerTurn: 0,
    hpDrainPerTurn: 0,
    evadeBonus: 0.05,
    unlockPowerLevel: 0,
    auraColor: '#94A3B8',
    auraSecondary: '#E2E8F0',
    accentText: 'text-slate-200',
    borderGlow: 'border-slate-500/50',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'none',
    hasLightning: false,
    description: 'Balanced martial foundation with steady Ki recovery and zero stamina drain.',
    perkSummary: 'Zero Ki drain · Steady Zenkai buildup',
  },
  {
    id: 'kaioken',
    name: 'Kaioken x5',
    shortName: 'Kaioken x5',
    multiplier: 5,
    kiDrainPerTurn: 8,
    hpDrainPerTurn: 0.033,
    evadeBonus: 0.08,
    unlockPowerLevel: 8000,
    unlockStat: { stat: 'kiControl', value: 14, label: '14 Ki Control' },
    auraColor: '#EF4444',
    auraSecondary: '#FCA5A5',
    accentText: 'text-red-400',
    borderGlow: 'border-red-500/60',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'saturate(1.35) contrast(1.08) drop-shadow(0 0 18px rgba(239,68,68,0.65))',
    hasLightning: false,
    description: 'King Kai’s crimson amplification technique unlocked Over 8,000! Scalable from x5 up to x100.',
    perkSummary: '5x–100x Power · +13–30% Strike damage · Scaling HP recoil',
  },
  {
    id: 'ssj1',
    name: 'Super Saiyan',
    shortName: 'SSJ',
    multiplier: 50,
    kiDrainPerTurn: 14,
    hpDrainPerTurn: 0,
    evadeBonus: 0.12,
    unlockPowerLevel: 3000000,
    unlockStat: { stat: 'strength', value: 32, label: '32 Strength' },
    auraColor: '#FACC15',
    auraSecondary: '#FEF08A',
    accentText: 'text-amber-300',
    borderGlow: 'border-amber-400/70',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'none',
    hasLightning: false,
    description: 'The legendary 50x golden awakening (3M Base → 150M PL) triggered by intense training and Saiyan fury.',
    perkSummary: '50x Power · Blazing golden Ki surge',
  },
  {
    id: 'ussj',
    name: 'Ultra Super Saiyan (Grade 3)',
    shortName: 'USSJ',
    multiplier: 80,
    kiDrainPerTurn: 18,
    hpDrainPerTurn: 0,
    evadeBonus: 0.04,
    unlockPowerLevel: 6000000,
    unlockStat: { stat: 'strength', value: 55, label: '55 Strength' },
    unlockPriorFormMastery: { formId: 'ssj1', level: 1, label: 'SSJ Mastery Lv. 1' },
    auraColor: '#EAB308',
    auraSecondary: '#FEF08A',
    accentText: 'text-yellow-400',
    borderGlow: 'border-yellow-500/70',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.2) brightness(0.95) drop-shadow(0 0 20px rgba(234,179,8,0.7))',
    hasLightning: false,
    description: 'Grade 3 muscular bulk-up pushing raw physical strength to its limit at the cost of agility.',
    perkSummary: '80x Power · Massive Strike damage · Lowered evade',
  },
  {
    id: 'ussj2',
    name: 'Super Saiyan Grade 2 (Ascended)',
    shortName: 'USSJ2',
    multiplier: 95,
    kiDrainPerTurn: 19,
    hpDrainPerTurn: 0,
    evadeBonus: 0.14,
    unlockPowerLevel: 9000000,
    unlockStat: { stat: 'endurance', value: 70, label: '70 Endurance' },
    unlockPriorFormMastery: { formId: 'ussj', level: 1, label: 'USSJ Mastery Lv. 1' },
    auraColor: '#FACC15',
    auraSecondary: '#60A5FA',
    accentText: 'text-amber-200',
    borderGlow: 'border-amber-300/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.15) brightness(1.08) drop-shadow(0 0 18px rgba(250,204,21,0.65))',
    hasLightning: false,
    description: 'Grade 2 balanced power and speed expansion without sacrificing reflexes.',
    perkSummary: '95x Power · Balanced bulk & speed · +14% Evade',
  },
  {
    id: 'ssj2',
    name: 'Super Saiyan 2',
    shortName: 'SSJ2',
    multiplier: 100,
    kiDrainPerTurn: 20,
    hpDrainPerTurn: 0,
    evadeBonus: 0.16,
    unlockPowerLevel: 15000000,
    unlockStat: { stat: 'speed', value: 75, label: '75 Speed' },
    unlockPriorFormMastery: { formId: 'ussj2', level: 1, label: 'USSJ2 Mastery Lv. 1' },
    auraColor: '#FDE047',
    auraSecondary: '#60A5FA',
    accentText: 'text-yellow-300',
    borderGlow: 'border-yellow-300/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.12) brightness(1.06) drop-shadow(0 0 18px rgba(96,165,250,0.55))',
    hasLightning: true,
    description: 'Ascended 100x state (15M Base → 1.5B PL) with crackling bio-electric lightning and razor reflexes.',
    perkSummary: '100x Power · Electric counter arcs · 16% Evade',
  },
  {
    id: 'ssj3',
    name: 'Super Saiyan 3',
    shortName: 'SSJ3',
    multiplier: 400,
    kiDrainPerTurn: 30,
    hpDrainPerTurn: 0,
    evadeBonus: 0.18,
    unlockPowerLevel: 45000000,
    unlockStat: { stat: 'endurance', value: 140, label: '140 Endurance' },
    unlockPriorFormMastery: { formId: 'ssj2', level: 2, label: 'SSJ2 Mastery Lv. 2' },
    auraColor: '#F59E0B',
    auraSecondary: '#FEF08A',
    accentText: 'text-amber-400',
    borderGlow: 'border-amber-500/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'saturate(1.3) contrast(1.15) hue-rotate(-6deg)',
    hasLightning: true,
    description: 'Draws out every drop of latent Saiyan blood (45M Base → 18B PL), unleashing earth-shaking strikes.',
    perkSummary: '400x Power · Massive Kamehameha surge',
  },
  {
    id: 'ssj4',
    name: 'Super Saiyan 4',
    shortName: 'SSJ4',
    multiplier: 4000,
    kiDrainPerTurn: 26,
    hpDrainPerTurn: 0,
    evadeBonus: 0.22,
    unlockPowerLevel: 60000000,
    unlockStat: { stat: 'strength', value: 200, label: '200 Strength' },
    unlockPriorFormMastery: { formId: 'ssj3', level: 2, label: 'SSJ3 Mastery Lv. 2' },
    auraColor: '#DC2626',
    auraSecondary: '#F59E0B',
    accentText: 'text-red-500',
    borderGlow: 'border-red-500/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'saturate(1.8) contrast(1.25) hue-rotate(-22deg) drop-shadow(0 0 22px rgba(220,38,38,0.75))',
    hasLightning: true,
    description: 'Primal Golden Oozaru power mastered in human form (60M Base → 240B PL) with crimson fur and ferocity.',
    perkSummary: '4,000x Power · Primal fury · +22% Evade',
  },
  {
    id: 'ssg',
    name: 'Super Saiyan God',
    shortName: 'SSJ God',
    multiplier: 20000,
    kiDrainPerTurn: 24,
    hpDrainPerTurn: 0,
    evadeBonus: 0.24,
    unlockPowerLevel: 80000000,
    unlockBossId: 'buu',
    unlockBossName: 'Kid Buu',
    auraColor: '#F43F5E',
    auraSecondary: '#FB923C',
    accentText: 'text-rose-400',
    borderGlow: 'border-rose-500/75',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'saturate(1.45) contrast(1.1) hue-rotate(-14deg) drop-shadow(0 0 22px rgba(244,63,94,0.7))',
    hasLightning: false,
    description: 'Divine crimson flame Ki (80M Base → 1.6T PL) that heals wounds and elevates agility to godlike levels.',
    perkSummary: '20,000x Power · Restores 4% HP per turn',
  },
  {
    id: 'ssb',
    name: 'Super Saiyan Blue',
    shortName: 'SSJ Blue',
    multiplier: 100000,
    kiDrainPerTurn: 32,
    hpDrainPerTurn: 0,
    evadeBonus: 0.28,
    unlockPowerLevel: 120000000,
    unlockStat: { stat: 'kiControl', value: 260, label: '260 Ki Control' },
    unlockPriorFormMastery: { formId: 'ssg', level: 2, label: 'SSJ God Mastery Lv. 2' },
    auraColor: '#38BDF8',
    auraSecondary: '#BAE6FD',
    accentText: 'text-sky-400',
    borderGlow: 'border-sky-400/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'none',
    hasLightning: true,
    description: 'Super Saiyan fused with calm God Ki precision (120M Base → 12T PL) for overwhelming energy mastery.',
    perkSummary: '100,000x Power · +25% Ki Blast damage',
  },
  {
    id: 'ssb_kaioken',
    name: 'Super Saiyan Blue Kaioken x20',
    shortName: 'SSB Kaioken x20',
    multiplier: 300000,
    kiDrainPerTurn: 38,
    hpDrainPerTurn: 0.04,
    evadeBonus: 0.32,
    unlockPowerLevel: 180000000,
    unlockStats: [
      { stat: 'kiControl', value: 280, label: '280 Ki Control' },
      { stat: 'endurance', value: 260, label: '260 Endurance' },
    ],
    unlockPriorFormMastery: { formId: 'ssb', level: 2, label: 'SSJ Blue Mastery Lv. 2' },
    auraColor: '#38BDF8',
    auraSecondary: '#EF4444',
    accentText: 'text-sky-300',
    borderGlow: 'border-red-400/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter:
      'saturate(1.35) contrast(1.12) drop-shadow(0 0 18px rgba(56,189,248,0.85)) drop-shadow(0 0 28px rgba(239,68,68,0.75))',
    hasLightning: true,
    description:
      'Stacking twenty-fold Kaioken atop calm God Ki precision (180M Base → 54T PL), unleashing dual crimson-cyan fury at steep physical strain.',
    perkSummary: '300,000x Power · +25% Ki Blast & +20% Strike dmg · 4% HP recoil/turn',
  },
  {
    id: 'ui',
    name: 'Ultra Instinct',
    shortName: 'Ultra Instinct',
    multiplier: 500000,
    kiDrainPerTurn: 36,
    hpDrainPerTurn: 0,
    evadeBonus: 0.48,
    unlockPowerLevel: 250000000,
    unlockBossId: 'jiren',
    unlockBossName: 'Jiren (Full Power)',
    unlockPriorFormMastery: { formId: 'ssb', level: 3, label: 'SSJ Blue Mastery Lv. 3' },
    auraColor: '#E2E8F0',
    auraSecondary: '#7DD3FC',
    accentText: 'text-cyan-200',
    borderGlow: 'border-cyan-200/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.18) brightness(1.22) contrast(1.15) drop-shadow(0 0 22px rgba(186,230,253,0.75))',
    hasLightning: true,
    description: 'The pinnacle state (250M Base → 125T PL) where body and mind react independently of thought.',
    perkSummary: '500,000x Power · 48% Autonomous Dodge',
  },
  {
    id: 'ssj5',
    name: 'Mythical Super Saiyan 5',
    shortName: 'Mythical SSJ5',
    multiplier: 1000000,
    kiDrainPerTurn: 42,
    hpDrainPerTurn: 0,
    evadeBonus: 0.45,
    unlockPowerLevel: 350000000,
    unlockStats: [
      { stat: 'strength', value: 380, label: '380 Strength' },
      { stat: 'kiControl', value: 380, label: '380 Ki Control' },
      { stat: 'speed', value: 380, label: '380 Speed' },
      { stat: 'endurance', value: 420, label: '420 Endurance' },
    ],
    unlockPriorFormMastery: { formId: 'ui', level: 2, label: 'Ultra Instinct Mastery Lv. 2' },
    auraColor: '#E2E8F0',
    auraSecondary: '#FDE68A',
    accentText: 'text-slate-100',
    borderGlow: 'border-slate-200/85',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'drop-shadow(0 0 24px rgba(226,232,240,0.75))',
    hasLightning: true,
    description:
      'A mythical primal evolution uniting silver Oozaru fur, transcendent cosmic Ki, and mythic white-gold lightning.',
    perkSummary: '1,000,000x Power · Mythic primal surge · 45% Evade',
  },
  {
    id: 'ui_ssj5',
    name: 'Ultra Instinct Super Saiyan 5',
    shortName: 'UI SSJ5',
    multiplier: 5000000,
    kiDrainPerTurn: 46,
    hpDrainPerTurn: 0,
    evadeBonus: 0.55,
    unlockPowerLevel: 500000000,
    unlockStats: [
      { stat: 'strength', value: 460, label: '460 Strength' },
      { stat: 'kiControl', value: 460, label: '460 Ki Control' },
      { stat: 'speed', value: 460, label: '460 Speed' },
      { stat: 'endurance', value: 520, label: '520 Endurance' },
    ],
    unlockPriorFormMastery: { formId: 'ssj5', level: 2, label: 'Mythical SSJ5 Mastery Lv. 2' },
    auraColor: '#38BDF8',
    auraSecondary: '#E2E8F0',
    accentText: 'text-cyan-300',
    borderGlow: 'border-cyan-300/90',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'saturate(0.3) brightness(1.35) drop-shadow(0 0 28px rgba(56,189,248,0.85))',
    hasLightning: true,
    description: 'Autonomous divine instinct merged with transcendent primal SSJ5 power (5,000,000x multiplier).',
    perkSummary: '5,000,000x Power · Undefeatable against mortal rivals · 55% Evade',
  },
  {
    id: 'ssj6',
    name: 'Super Saiyan 6',
    shortName: 'SSJ6',
    multiplier: 50000000,
    kiDrainPerTurn: 52,
    hpDrainPerTurn: 0,
    evadeBonus: 0.6,
    unlockPowerLevel: 2000000000,
    unlockStats: [
      { stat: 'strength', value: 650, label: '650 Strength' },
      { stat: 'kiControl', value: 650, label: '650 Ki Control' },
      { stat: 'speed', value: 650, label: '650 Speed' },
      { stat: 'endurance', value: 720, label: '720 Endurance' },
    ],
    unlockPriorFormMastery: { formId: 'ui_ssj5', level: 2, label: 'UI SSJ5 Mastery Lv. 2' },
    auraColor: '#C084FC',
    auraSecondary: '#F472B6',
    accentText: 'text-purple-300',
    borderGlow: 'border-purple-400/90',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(270deg) saturate(1.7) drop-shadow(0 0 30px rgba(192,132,252,0.9))',
    hasLightning: true,
    description: 'Legendary Super Saiyan 6 dimensional transcendence (50,000,000x multiplier).',
    perkSummary: '50,000,000x Power · Cosmic void aura · 60% Evade',
  },
  {
    id: 'ui2',
    name: 'Ultra Instinct 2',
    shortName: 'UI 2',
    multiplier: 500000000,
    kiDrainPerTurn: 56,
    hpDrainPerTurn: 0,
    evadeBonus: 0.7,
    unlockPowerLevel: 12000000000,
    unlockStats: [
      { stat: 'strength', value: 900, label: '900 Strength' },
      { stat: 'kiControl', value: 900, label: '900 Ki Control' },
      { stat: 'speed', value: 1050, label: '1,050 Speed' },
      { stat: 'endurance', value: 1100, label: '1,100 Endurance' },
    ],
    unlockPriorFormMastery: { formId: 'ssj6', level: 3, label: 'SSJ6 Mastery Lv. 3' },
    auraColor: '#E0F2FE',
    auraSecondary: '#818CF8',
    accentText: 'text-sky-200',
    borderGlow: 'border-sky-300',
    imageSrc: ASSETS.blueFighter,
    imageFilter:
      'saturate(0.12) brightness(1.42) contrast(1.2) drop-shadow(0 0 34px rgba(186,230,253,0.95))',
    hasLightning: true,
    description:
      'Perfected Ultra Instinct 2 surpassing Super Saiyan 6—pure silver divine autonomy at 500,000,000x multiplier.',
    perkSummary: '500,000,000x Power · Perfected Autonomous Dodge · 70% Evade',
  },
];

export const HALF_SAIYAN_FORMS: SaiyanForm[] = [
  {
    id: 'half_base',
    name: 'Half-Breed Saiyan',
    shortName: 'Base',
    multiplier: 1,
    kiDrainPerTurn: 0,
    hpDrainPerTurn: 0,
    evadeBonus: 0.05,
    unlockPowerLevel: 0,
    auraColor: '#3B82F6',
    auraSecondary: '#93C5FD',
    accentText: 'text-blue-300',
    borderGlow: 'border-blue-500/50',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'none',
    hasLightning: false,
    description: 'Hybrid Earth-Saiyan martial foundation with latent fury and rapid growth.',
    perkSummary: 'Zero Ki drain · +20% Form Mastery XP gains',
  },
  {
    id: 'half_ssj1',
    name: 'Super Saiyan (Half-Breed)',
    shortName: 'SSJ',
    multiplier: 50,
    kiDrainPerTurn: 14,
    hpDrainPerTurn: 0,
    evadeBonus: 0.12,
    unlockPowerLevel: 2500000,
    unlockStat: { stat: 'strength', value: 30, label: '30 Strength' },
    auraColor: '#FACC15',
    auraSecondary: '#FEF08A',
    accentText: 'text-amber-300',
    borderGlow: 'border-amber-400/70',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'none',
    hasLightning: false,
    description: 'The legendary golden awakening unlocked by hybrid fury and emotion.',
    perkSummary: '50x Power · Golden hybrid aura',
  },
  {
    id: 'half_ussj',
    name: 'Ultra Super Saiyan (Grade 3)',
    shortName: 'USSJ',
    multiplier: 80,
    kiDrainPerTurn: 18,
    hpDrainPerTurn: 0,
    evadeBonus: 0.04,
    unlockPowerLevel: 5500000,
    unlockStat: { stat: 'strength', value: 50, label: '50 Strength' },
    unlockPriorFormMastery: { formId: 'half_ssj1', level: 1, label: 'SSJ Mastery Lv. 1' },
    auraColor: '#EAB308',
    auraSecondary: '#FEF08A',
    accentText: 'text-yellow-400',
    borderGlow: 'border-yellow-500/70',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.2) brightness(0.95) drop-shadow(0 0 20px rgba(234,179,8,0.7))',
    hasLightning: false,
    description: 'Grade 3 muscular bulk-up pushing raw hybrid strength to its peak.',
    perkSummary: '80x Power · Massive Strike damage',
  },
  {
    id: 'half_ussj2',
    name: 'Super Saiyan Grade 2 (Ascended)',
    shortName: 'USSJ2',
    multiplier: 95,
    kiDrainPerTurn: 19,
    hpDrainPerTurn: 0,
    evadeBonus: 0.14,
    unlockPowerLevel: 8500000,
    unlockStat: { stat: 'endurance', value: 65, label: '65 Endurance' },
    unlockPriorFormMastery: { formId: 'half_ussj', level: 1, label: 'USSJ Mastery Lv. 1' },
    auraColor: '#FACC15',
    auraSecondary: '#60A5FA',
    accentText: 'text-amber-200',
    borderGlow: 'border-amber-300/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.15) brightness(1.08) drop-shadow(0 0 18px rgba(250,204,21,0.65))',
    hasLightning: false,
    description: 'Grade 2 balanced hybrid power and speed expansion.',
    perkSummary: '95x Power · Balanced bulk & speed · +14% Evade',
  },
  {
    id: 'half_ssj2',
    name: 'Super Saiyan 2',
    shortName: 'SSJ2',
    multiplier: 120,
    kiDrainPerTurn: 20,
    hpDrainPerTurn: 0,
    evadeBonus: 0.18,
    unlockPowerLevel: 14000000,
    unlockStat: { stat: 'speed', value: 70, label: '70 Speed' },
    unlockPriorFormMastery: { formId: 'half_ussj2', level: 1, label: 'USSJ2 Mastery Lv. 1' },
    auraColor: '#FDE047',
    auraSecondary: '#60A5FA',
    accentText: 'text-yellow-300',
    borderGlow: 'border-yellow-300/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.12) brightness(1.06) drop-shadow(0 0 18px rgba(96,165,250,0.55))',
    hasLightning: true,
    description: 'Sparkling bio-electric SSJ2 state awakened by protective hybrid rage (120x multiplier).',
    perkSummary: '120x Power · Electric counter arcs · +18% Evade',
  },
  {
    id: 'half_mystic',
    name: 'Mystic Potential Unleashed',
    shortName: 'Mystic',
    multiplier: 25000,
    kiDrainPerTurn: 24,
    hpDrainPerTurn: 0,
    evadeBonus: 0.28,
    unlockPowerLevel: 65000000,
    unlockStat: { stat: 'kiControl', value: 200, label: '200 Ki Control' },
    unlockPriorFormMastery: { formId: 'half_ssj2', level: 2, label: 'SSJ2 Mastery Lv. 2' },
    auraColor: '#3B82F6',
    auraSecondary: '#93C5FD',
    accentText: 'text-blue-400',
    borderGlow: 'border-blue-400/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(1.3) contrast(1.12) drop-shadow(0 0 22px rgba(59,130,246,0.75))',
    hasLightning: true,
    description: 'Elder Kai ritual unlocking 100% of a half-breed’s dormant latent power without transforming.',
    perkSummary: '25,000x Power · Mystic blue aura · +28% Evade',
  },
  {
    id: 'half_ultimate',
    name: 'Ultimate Half-Breed',
    shortName: 'Ultimate',
    multiplier: 200000,
    kiDrainPerTurn: 32,
    hpDrainPerTurn: 0,
    evadeBonus: 0.35,
    unlockPowerLevel: 150000000,
    unlockStat: { stat: 'strength', value: 310, label: '310 Strength' },
    unlockPriorFormMastery: { formId: 'half_mystic', level: 2, label: 'Mystic Mastery Lv. 2' },
    auraColor: '#F59E0B',
    auraSecondary: '#3B82F6',
    accentText: 'text-amber-300',
    borderGlow: 'border-amber-400/85',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(1.5) contrast(1.2) drop-shadow(0 0 25px rgba(245,158,11,0.8))',
    hasLightning: true,
    description: 'The supreme hybrid zenith combining Super Saiyan lineage with Elder Kai mystic awakening (200,000x multiplier).',
    perkSummary: '200,000x Power · Supreme hybrid zenith · +35% Evade',
  },
  {
    id: 'half_beast',
    name: 'Beast Awakening',
    shortName: 'Beast',
    multiplier: 500000,
    kiDrainPerTurn: 32,
    hpDrainPerTurn: 0,
    evadeBonus: 0.48,
    unlockPowerLevel: 250000000,
    unlockBossId: 'jiren',
    unlockBossName: 'Jiren (Full Power)',
    unlockPriorFormMastery: { formId: 'half_ultimate', level: 3, label: 'Ultimate Mastery Lv. 3' },
    auraColor: '#E2E8F0',
    auraSecondary: '#A855F7',
    accentText: 'text-fuchsia-200',
    borderGlow: 'border-fuchsia-400/85',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.35) brightness(1.25) contrast(1.2) drop-shadow(0 0 26px rgba(192,132,252,0.85))',
    hasLightning: true,
    description: 'A dormant hybrid beast roaring past human and Saiyan bounds with piercing silver-violet lightning.',
    perkSummary: '500,000x Power · 48% Autonomous Dodge · Crimson-violet aura',
  },
  {
    id: 'half_true_beast',
    name: 'True Beast Perfection',
    shortName: 'True Beast',
    multiplier: 5000000,
    kiDrainPerTurn: 38,
    hpDrainPerTurn: 0,
    evadeBonus: 0.55,
    unlockPowerLevel: 450000000,
    unlockStat: { stat: 'strength', value: 460, label: '460 Strength' },
    unlockPriorFormMastery: { formId: 'half_beast', level: 2, label: 'Beast Lv. 2' },
    auraColor: '#C084FC',
    auraSecondary: '#E2E8F0',
    accentText: 'text-purple-200',
    borderGlow: 'border-purple-300/90',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(245deg) brightness(1.22) saturate(1.35) drop-shadow(0 0 30px rgba(192,132,252,0.9))',
    hasLightning: true,
    description: 'Harnessing razor Beast fury at total emotional clarity without losing a shred of speed.',
    perkSummary: '5,000,000x Power · 55% Dodge · Perfected Beast focus',
  },
  {
    id: 'half_astral_beast',
    name: 'Astral Hybrid Apex',
    shortName: 'Astral Hybrid',
    multiplier: 60000000,
    kiDrainPerTurn: 46,
    hpDrainPerTurn: 0,
    evadeBonus: 0.61,
    unlockPowerLevel: 1800000000,
    unlockStat: { stat: 'kiControl', value: 650, label: '650 Ki Control' },
    unlockPriorFormMastery: { formId: 'half_true_beast', level: 2, label: 'True Beast Lv. 2' },
    auraColor: '#38BDF8',
    auraSecondary: '#C084FC',
    accentText: 'text-cyan-200',
    borderGlow: 'border-cyan-300/90',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(205deg) brightness(1.25) saturate(1.4) drop-shadow(0 0 34px rgba(56,189,248,0.92))',
    hasLightning: true,
    description: 'Fusing mystic spirit harmony and primal hybrid rage across cosmic dimensions.',
    perkSummary: '60,000,000x Power · 61% Dodge · Astral hybrid surge',
  },
  {
    id: 'half_celestial_zenith',
    name: 'Celestial Hybrid Zenith',
    shortName: 'Celestial Zenith',
    multiplier: 500000000,
    kiDrainPerTurn: 54,
    hpDrainPerTurn: 0,
    evadeBonus: 0.68,
    unlockPowerLevel: 12000000000,
    unlockStats: [
      { stat: 'strength', value: 920, label: '920 Strength' },
      { stat: 'speed', value: 920, label: '920 Speed' },
    ],
    unlockPriorFormMastery: { formId: 'half_astral_beast', level: 3, label: 'Astral Hybrid Lv. 3' },
    auraColor: '#FDE047',
    auraSecondary: '#C084FC',
    accentText: 'text-amber-200',
    borderGlow: 'border-amber-300',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'saturate(0.45) brightness(1.38) contrast(1.2) drop-shadow(0 0 40px rgba(253,224,71,0.96))',
    hasLightning: true,
    description: 'The ultimate Half-Breed destiny—unlimited potential crystallized into sovereign autonomous perfection.',
    perkSummary: '500,000,000x Power · 68% Autonomous Dodge',
  },
];

export const HUMAN_FORMS: SaiyanForm[] = [
  {
    id: 'human_base',
    name: 'Earthling Martial Artist',
    shortName: 'Base',
    multiplier: 1,
    kiDrainPerTurn: 0,
    hpDrainPerTurn: 0,
    evadeBonus: 0.06,
    unlockPowerLevel: 0,
    auraColor: '#38BDF8',
    auraSecondary: '#E0F2FE',
    accentText: 'text-sky-200',
    borderGlow: 'border-sky-500/50',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'none',
    hasLightning: false,
    description: 'Refined Turtle & Crane School martial fundamentals with crisp Ki balance.',
    perkSummary: 'Zero Ki drain · +15% Ki & Speed training gains',
  },
  {
    id: 'human_kaioken',
    name: 'Kaioken x5',
    shortName: 'Kaioken x5',
    multiplier: 5,
    kiDrainPerTurn: 7,
    hpDrainPerTurn: 0.033,
    evadeBonus: 0.09,
    unlockPowerLevel: 8000,
    unlockStat: { stat: 'kiControl', value: 14, label: '14 Ki Control' },
    auraColor: '#EF4444',
    auraSecondary: '#FCA5A5',
    accentText: 'text-red-400',
    borderGlow: 'border-red-500/60',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'saturate(1.35) contrast(1.08) drop-shadow(0 0 18px rgba(239,68,68,0.65))',
    hasLightning: false,
    description: 'King Kai’s crimson amplification mastered by Earth’s finest warriors, scalable from x5 up to x100.',
    perkSummary: '5x–100x Power · Crisp crimson strikes · Scaling HP recoil',
  },
  {
    id: 'human_buff',
    name: 'Max Power (Full Muscle)',
    shortName: 'Max Power',
    multiplier: 40,
    kiDrainPerTurn: 12,
    hpDrainPerTurn: 0,
    evadeBonus: 0.1,
    unlockPowerLevel: 2500000,
    unlockStat: { stat: 'strength', value: 30, label: '30 Strength' },
    auraColor: '#F59E0B',
    auraSecondary: '#FDE68A',
    accentText: 'text-amber-300',
    borderGlow: 'border-amber-400/70',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'contrast(1.18) saturate(1.2) drop-shadow(0 0 18px rgba(245,158,11,0.65))',
    hasLightning: false,
    description: 'Master Roshi’s explosive 100% muscle expansion shattering physical limits.',
    perkSummary: '40x Power · Heavy Turtle School impact',
  },
  {
    id: 'human_four_witches',
    name: 'Four Witches Technique',
    shortName: 'Four Witches',
    multiplier: 85,
    kiDrainPerTurn: 15,
    hpDrainPerTurn: 0,
    evadeBonus: 0.15,
    unlockPowerLevel: 6000000,
    unlockStat: { stat: 'speed', value: 55, label: '55 Speed' },
    unlockPriorFormMastery: { formId: 'human_buff', level: 1, label: 'Max Power Mastery Lv. 1' },
    auraColor: '#22C55E',
    auraSecondary: '#BBF7D0',
    accentText: 'text-emerald-300',
    borderGlow: 'border-emerald-400/70',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(95deg) saturate(1.25) drop-shadow(0 0 18px rgba(34,197,94,0.65))',
    hasLightning: false,
    description: 'Crane School’s multi-limb combat stance unleashing relentless rapid combos.',
    perkSummary: '85x Power · +15% Evade · Rapid volley pressure',
  },
  {
    id: 'human_potential',
    name: 'Guru’s Potential Unleashed',
    shortName: 'Potential',
    multiplier: 140,
    kiDrainPerTurn: 16,
    hpDrainPerTurn: 0,
    evadeBonus: 0.18,
    unlockPowerLevel: 15000000,
    unlockStat: { stat: 'kiControl', value: 80, label: '80 Ki Control' },
    unlockPriorFormMastery: { formId: 'human_four_witches', level: 1, label: 'Four Witches Mastery Lv. 1' },
    auraColor: '#FB923C',
    auraSecondary: '#FED7AA',
    accentText: 'text-orange-300',
    borderGlow: 'border-orange-400/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(-14deg) saturate(1.2) drop-shadow(0 0 18px rgba(251,146,60,0.65))',
    hasLightning: true,
    description: 'Grand Elder Guru’s dormant potential awakening surging with pure Earthling spirit.',
    perkSummary: '140x Power · Balanced Ki & Reflexes · +18% Evade',
  },
  {
    id: 'human_no_ego',
    name: 'No Ego Zone',
    shortName: 'No Ego',
    multiplier: 450,
    kiDrainPerTurn: 20,
    hpDrainPerTurn: 0,
    evadeBonus: 0.22,
    unlockPowerLevel: 45000000,
    unlockStat: { stat: 'kiControl', value: 145, label: '145 Ki Control' },
    unlockPriorFormMastery: { formId: 'human_potential', level: 2, label: 'Potential Mastery Lv. 2' },
    auraColor: '#60A5FA',
    auraSecondary: '#E0F2FE',
    accentText: 'text-sky-300',
    borderGlow: 'border-sky-400/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.9) brightness(1.08) drop-shadow(0 0 20px rgba(96,165,250,0.7))',
    hasLightning: true,
    description: 'Serene Ki containment eliminating wasted energy and sharpening battle awareness.',
    perkSummary: '450x Power · Calm Ki containment · +22% Evade',
  },
  {
    id: 'human_ultimate',
    name: 'Ultimate Earthling',
    shortName: 'Ultimate',
    multiplier: 18000,
    kiDrainPerTurn: 22,
    hpDrainPerTurn: 0,
    evadeBonus: 0.26,
    unlockPowerLevel: 75000000,
    unlockBossId: 'buu',
    unlockBossName: 'Kid Buu',
    unlockPriorFormMastery: { formId: 'human_no_ego', level: 2, label: 'No Ego Mastery Lv. 2' },
    auraColor: '#E2E8F0',
    auraSecondary: '#93C5FD',
    accentText: 'text-slate-100',
    borderGlow: 'border-slate-300/80',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'contrast(1.15) brightness(1.15) saturate(0.65) drop-shadow(0 0 22px rgba(226,232,240,0.75))',
    hasLightning: true,
    description: 'Elder Kai’s mystic ritual drawing 100% of an Earthling’s latent might without strain.',
    perkSummary: '18,000x Power · Mystic silver aura · +26% Evade',
  },
  {
    id: 'human_god_ki',
    name: 'Divine Ki Disciple',
    shortName: 'Divine Ki',
    multiplier: 95000,
    kiDrainPerTurn: 26,
    hpDrainPerTurn: 0,
    evadeBonus: 0.3,
    unlockPowerLevel: 120000000,
    unlockStat: { stat: 'kiControl', value: 260, label: '260 Ki Control' },
    unlockPriorFormMastery: { formId: 'human_ultimate', level: 2, label: 'Ultimate Mastery Lv. 2' },
    auraColor: '#38BDF8',
    auraSecondary: '#BAE6FD',
    accentText: 'text-sky-400',
    borderGlow: 'border-sky-400/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'none',
    hasLightning: true,
    description: 'Mortal discipline elevated by Angel-tier God Ki mastery.',
    perkSummary: '95,000x Power · +25% Ki Blast damage',
  },
  {
    id: 'human_ui',
    name: 'Autonomous Ultra Instinct',
    shortName: 'Ultra Instinct',
    multiplier: 500000,
    kiDrainPerTurn: 30,
    hpDrainPerTurn: 0,
    evadeBonus: 0.5,
    unlockPowerLevel: 250000000,
    unlockBossId: 'jiren',
    unlockBossName: 'Jiren (Full Power)',
    unlockPriorFormMastery: { formId: 'human_god_ki', level: 3, label: 'Divine Ki Mastery Lv. 3' },
    auraColor: '#E2E8F0',
    auraSecondary: '#7DD3FC',
    accentText: 'text-cyan-200',
    borderGlow: 'border-cyan-200/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.18) brightness(1.22) contrast(1.15) drop-shadow(0 0 22px rgba(186,230,253,0.75))',
    hasLightning: true,
    description: 'Master Roshi’s & Angels’ ultimate martial pinnacle: moving purely on instinct.',
    perkSummary: '500,000x Power · 50% Autonomous Dodge',
  },
  {
    id: 'human_seraphic',
    name: 'Seraphic Martial Zen',
    shortName: 'Seraphic Zen',
    multiplier: 5000000,
    kiDrainPerTurn: 38,
    hpDrainPerTurn: 0,
    evadeBonus: 0.56,
    unlockPowerLevel: 450000000,
    unlockStat: { stat: 'kiControl', value: 460, label: '460 Ki Control' },
    unlockPriorFormMastery: { formId: 'human_ui', level: 2, label: 'Ultra Instinct Lv. 2' },
    auraColor: '#38BDF8',
    auraSecondary: '#FEF08A',
    accentText: 'text-sky-200',
    borderGlow: 'border-sky-300/90',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'brightness(1.25) saturate(1.1) drop-shadow(0 0 28px rgba(56,189,248,0.9))',
    hasLightning: true,
    description: 'Mortal martial zen elevated to celestial harmony, matching mythic Saiyan realms.',
    perkSummary: '5,000,000x Power · 56% Dodge · Seraphic Ki focus',
  },
  {
    id: 'human_astral_apex',
    name: 'Astral Ki Transcendence',
    shortName: 'Astral Apex',
    multiplier: 60000000,
    kiDrainPerTurn: 46,
    hpDrainPerTurn: 0,
    evadeBonus: 0.62,
    unlockPowerLevel: 1800000000,
    unlockStat: { stat: 'speed', value: 650, label: '650 Speed' },
    unlockPriorFormMastery: { formId: 'human_seraphic', level: 2, label: 'Seraphic Zen Lv. 2' },
    auraColor: '#C084FC',
    auraSecondary: '#38BDF8',
    accentText: 'text-indigo-200',
    borderGlow: 'border-indigo-300/90',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(195deg) brightness(1.18) saturate(1.25) drop-shadow(0 0 32px rgba(192,132,252,0.9))',
    hasLightning: true,
    description: 'Pure spirit energy forged into an astral warrior state surpassing mortal cosmos limits.',
    perkSummary: '60,000,000x Power · 62% Dodge · Astral spirit edge',
  },
  {
    id: 'human_eternal_zen',
    name: 'Eternal Earthling Sovereign',
    shortName: 'Eternal Zen',
    multiplier: 500000000,
    kiDrainPerTurn: 55,
    hpDrainPerTurn: 0,
    evadeBonus: 0.68,
    unlockPowerLevel: 12000000000,
    unlockStats: [
      { stat: 'kiControl', value: 920, label: '920 Ki Control' },
      { stat: 'speed', value: 920, label: '920 Speed' },
    ],
    unlockPriorFormMastery: { formId: 'human_astral_apex', level: 3, label: 'Astral Apex Lv. 3' },
    auraColor: '#FDE047',
    auraSecondary: '#E0F2FE',
    accentText: 'text-amber-200',
    borderGlow: 'border-amber-300',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'saturate(0.35) brightness(1.38) contrast(1.18) drop-shadow(0 0 38px rgba(253,224,71,0.95))',
    hasLightning: true,
    description: 'The absolute pinnacle of Earthling martial discipline—flawless stillness and limitless output.',
    perkSummary: '500,000,000x Power · 68% Autonomous Dodge',
  },
];

export const NAMEKIAN_FORMS: SaiyanForm[] = [
  {
    id: 'nam_base',
    name: 'Namekian Warrior',
    shortName: 'Base',
    multiplier: 1,
    kiDrainPerTurn: 0,
    hpDrainPerTurn: 0,
    evadeBonus: 0.05,
    unlockPowerLevel: 0,
    auraColor: '#10B981',
    auraSecondary: '#A7F3D0',
    accentText: 'text-emerald-300',
    borderGlow: 'border-emerald-500/50',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(105deg) saturate(1.15)',
    hasLightning: false,
    description: 'Focused Namekian fighter harnessing inner stillness and cellular regeneration.',
    perkSummary: 'Zero Ki drain · Regenerates +3% HP per battle turn',
  },
  {
    id: 'nam_kaioken',
    name: 'Namekian Kaioken x5',
    shortName: 'Kaioken x5',
    multiplier: 5,
    kiDrainPerTurn: 8,
    hpDrainPerTurn: 0.022,
    evadeBonus: 0.08,
    unlockPowerLevel: 8000,
    unlockStat: { stat: 'kiControl', value: 14, label: '14 Ki Control' },
    auraColor: '#EF4444',
    auraSecondary: '#34D399',
    accentText: 'text-rose-400',
    borderGlow: 'border-rose-500/60',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(30deg) saturate(1.4) drop-shadow(0 0 18px rgba(239,68,68,0.65))',
    hasLightning: false,
    description: 'King Kai’s amplification balanced by Namekian cellular resilience, scalable from x5 up to x100.',
    perkSummary: '5x–100x Power · Offset recoil with Namekian regen',
  },
  {
    id: 'nam_giant',
    name: 'Great Namekian (Giant)',
    shortName: 'Great Namekian',
    multiplier: 45,
    kiDrainPerTurn: 14,
    hpDrainPerTurn: 0,
    evadeBonus: 0.06,
    unlockPowerLevel: 2500000,
    unlockStat: { stat: 'endurance', value: 30, label: '30 Endurance' },
    auraColor: '#22C55E',
    auraSecondary: '#86EFAC',
    accentText: 'text-green-300',
    borderGlow: 'border-green-500/70',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(100deg) contrast(1.2) saturate(1.3) drop-shadow(0 0 18px rgba(34,197,94,0.65))',
    hasLightning: false,
    description: 'Colossal expansion multiplying physical force and battlefield dominance.',
    perkSummary: '45x Power · Towering physical might',
  },
  {
    id: 'nam_nail',
    name: 'Warrior Assimilation',
    shortName: 'Nail Fusion',
    multiplier: 95,
    kiDrainPerTurn: 16,
    hpDrainPerTurn: 0,
    evadeBonus: 0.14,
    unlockPowerLevel: 6000000,
    unlockStat: { stat: 'strength', value: 55, label: '55 Strength' },
    unlockPriorFormMastery: { formId: 'nam_giant', level: 1, label: 'Great Namekian Lv. 1' },
    auraColor: '#34D399',
    auraSecondary: '#E2E8F0',
    accentText: 'text-emerald-200',
    borderGlow: 'border-emerald-400/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(95deg) saturate(1.2) drop-shadow(0 0 18px rgba(52,211,153,0.65))',
    hasLightning: false,
    description: 'Merging with Namek’s strongest defender to unlock elite battle instincts.',
    perkSummary: '95x Power · +14% Evade · Balanced warrior spirit',
  },
  {
    id: 'nam_kami',
    name: 'Kamiccolo (Super Namekian)',
    shortName: 'Super Namekian',
    multiplier: 160,
    kiDrainPerTurn: 18,
    hpDrainPerTurn: 0,
    evadeBonus: 0.18,
    unlockPowerLevel: 15000000,
    unlockStat: { stat: 'kiControl', value: 78, label: '78 Ki Control' },
    unlockPriorFormMastery: { formId: 'nam_nail', level: 1, label: 'Nail Fusion Lv. 1' },
    auraColor: '#FDE047',
    auraSecondary: '#34D399',
    accentText: 'text-lime-300',
    borderGlow: 'border-lime-400/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(65deg) contrast(1.15) drop-shadow(0 0 20px rgba(163,230,53,0.7))',
    hasLightning: true,
    description: 'The Nameless Namekian reunited—ancient wisdom and explosive Special Beam power.',
    perkSummary: '160x Power · Bio-electric aura · +18% Evade',
  },
  {
    id: 'nam_red_eye',
    name: 'Red-Eyed Namekian',
    shortName: 'Red-Eyed',
    multiplier: 460,
    kiDrainPerTurn: 24,
    hpDrainPerTurn: 0,
    evadeBonus: 0.2,
    unlockPowerLevel: 45000000,
    unlockStat: { stat: 'endurance', value: 140, label: '140 Endurance' },
    unlockPriorFormMastery: { formId: 'nam_kami', level: 2, label: 'Super Namekian Lv. 2' },
    auraColor: '#EF4444',
    auraSecondary: '#10B981',
    accentText: 'text-red-400',
    borderGlow: 'border-red-500/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(-25deg) contrast(1.25) saturate(1.5) drop-shadow(0 0 20px rgba(239,68,68,0.7))',
    hasLightning: true,
    description: 'Ancient Namekian bloodline fury radiating crimson lightning and ferocity.',
    perkSummary: '460x Power · Piercing Demon-Clan strikes',
  },
  {
    id: 'nam_potential',
    name: 'Power Awakening',
    shortName: 'Awakened',
    multiplier: 19000,
    kiDrainPerTurn: 22,
    hpDrainPerTurn: 0,
    evadeBonus: 0.25,
    unlockPowerLevel: 75000000,
    unlockBossId: 'buu',
    unlockBossName: 'Kid Buu',
    unlockPriorFormMastery: { formId: 'nam_red_eye', level: 2, label: 'Red-Eyed Lv. 2' },
    auraColor: '#FACC15',
    auraSecondary: '#A3E635',
    accentText: 'text-lime-200',
    borderGlow: 'border-lime-300/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(35deg) brightness(1.1) saturate(1.15) drop-shadow(0 0 20px rgba(250,204,21,0.7))',
    hasLightning: false,
    description: 'Shenron’s latent unlock smoothing out Namekian power with radiant emerald-gold Ki.',
    perkSummary: '19,000x Power · Smooth Ki flow · +25% Evade',
  },
  {
    id: 'nam_orange',
    name: 'Orange Namekian',
    shortName: 'Orange',
    multiplier: 105000,
    kiDrainPerTurn: 28,
    hpDrainPerTurn: 0,
    evadeBonus: 0.29,
    unlockPowerLevel: 120000000,
    unlockStat: { stat: 'strength', value: 255, label: '255 Strength' },
    unlockPriorFormMastery: { formId: 'nam_potential', level: 2, label: 'Awakened Lv. 2' },
    auraColor: '#F97316',
    auraSecondary: '#FED7AA',
    accentText: 'text-orange-400',
    borderGlow: 'border-orange-500/85',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(-18deg) saturate(1.65) contrast(1.2) drop-shadow(0 0 24px rgba(249,115,22,0.8))',
    hasLightning: true,
    description: 'Shenron’s "bit extra" evolution—massive amber frame rivaling Super Saiyan Blue.',
    perkSummary: '105,000x Power · Colossal Orange aura',
  },
  {
    id: 'nam_god',
    name: 'Dragon God Ascendant',
    shortName: 'Dragon God',
    multiplier: 500000,
    kiDrainPerTurn: 32,
    hpDrainPerTurn: 0,
    evadeBonus: 0.46,
    unlockPowerLevel: 250000000,
    unlockBossId: 'jiren',
    unlockBossName: 'Jiren (Full Power)',
    unlockPriorFormMastery: { formId: 'nam_orange', level: 3, label: 'Orange Namekian Lv. 3' },
    auraColor: '#34D399',
    auraSecondary: '#FDE047',
    accentText: 'text-emerald-200',
    borderGlow: 'border-emerald-300/85',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(-55deg) brightness(1.18) saturate(1.25) drop-shadow(0 0 24px rgba(52,211,153,0.8))',
    hasLightning: true,
    description: 'Supreme Namekian pinnacle resonating directly with the Eternal Dragon’s celestial Ki.',
    perkSummary: '500,000x Power · 46% Dodge · Eternal Dragon Ki',
  },
  {
    id: 'nam_namek_sage',
    name: 'Divine Dragon Sage',
    shortName: 'Dragon Sage',
    multiplier: 5000000,
    kiDrainPerTurn: 38,
    hpDrainPerTurn: 0,
    evadeBonus: 0.52,
    unlockPowerLevel: 450000000,
    unlockStat: { stat: 'endurance', value: 460, label: '460 Endurance' },
    unlockPriorFormMastery: { formId: 'nam_god', level: 2, label: 'Dragon God Lv. 2' },
    auraColor: '#10B981',
    auraSecondary: '#FEF08A',
    accentText: 'text-emerald-200',
    borderGlow: 'border-emerald-300/90',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(-45deg) brightness(1.22) saturate(1.45) drop-shadow(0 0 28px rgba(16,185,129,0.9))',
    hasLightning: true,
    description: 'Ancient Namekian sage mastery fusing Porunga’s emerald resonance with limitless Ki regeneration.',
    perkSummary: '5,000,000x Power · 52% Dodge · Sacred sage regen',
  },
  {
    id: 'nam_eternal_emerald',
    name: 'Eternal Emerald Avatar',
    shortName: 'Emerald Avatar',
    multiplier: 60000000,
    kiDrainPerTurn: 46,
    hpDrainPerTurn: 0,
    evadeBonus: 0.58,
    unlockPowerLevel: 1800000000,
    unlockStat: { stat: 'kiControl', value: 650, label: '650 Ki Control' },
    unlockPriorFormMastery: { formId: 'nam_namek_sage', level: 2, label: 'Dragon Sage Lv. 2' },
    auraColor: '#34D399',
    auraSecondary: '#38BDF8',
    accentText: 'text-teal-200',
    borderGlow: 'border-teal-300/90',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(115deg) brightness(1.18) saturate(1.4) drop-shadow(0 0 34px rgba(52,211,153,0.9))',
    hasLightning: true,
    description: 'Cosmic manifestation of the Namekian Guardian Spirit wielding overwhelming Special Beam power.',
    perkSummary: '60,000,000x Power · 58% Dodge · Emerald avatar aura',
  },
  {
    id: 'nam_zalama_heir',
    name: 'Zalama’s Cosmic Heir',
    shortName: 'Zalama Heir',
    multiplier: 500000000,
    kiDrainPerTurn: 55,
    hpDrainPerTurn: 0,
    evadeBonus: 0.65,
    unlockPowerLevel: 12000000000,
    unlockStats: [
      { stat: 'endurance', value: 920, label: '920 Endurance' },
      { stat: 'kiControl', value: 920, label: '920 Ki Control' },
    ],
    unlockPriorFormMastery: { formId: 'nam_eternal_emerald', level: 3, label: 'Emerald Avatar Lv. 3' },
    auraColor: '#FDE047',
    auraSecondary: '#10B981',
    accentText: 'text-lime-200',
    borderGlow: 'border-lime-300',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(75deg) brightness(1.35) saturate(1.45) drop-shadow(0 0 40px rgba(163,230,53,0.95))',
    hasLightning: true,
    description: 'Inheriting Dragon God Zalama’s Super Dragon Ball essence for transcendent cosmic might.',
    perkSummary: '500,000,000x Power · 65% Dodge · Zalama essence',
  },
];

export const FRIEZA_FORMS: SaiyanForm[] = [
  {
    id: 'fr_first',
    name: 'First Form (Suppressed)',
    shortName: '1st Form',
    multiplier: 1,
    kiDrainPerTurn: 0,
    hpDrainPerTurn: 0,
    evadeBonus: 0.06,
    unlockPowerLevel: 0,
    auraColor: '#C084FC',
    auraSecondary: '#F3E8FF',
    accentText: 'text-purple-300',
    borderGlow: 'border-purple-500/50',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(235deg) saturate(1.2)',
    hasLightning: false,
    description: 'Compact armor-clad state suppressing monstrous natural galactic power.',
    perkSummary: 'Zero Ki drain · +10% Battle Damage passive',
  },
  {
    id: 'fr_second',
    name: 'Second Form',
    shortName: '2nd Form',
    multiplier: 6,
    kiDrainPerTurn: 8,
    hpDrainPerTurn: 0,
    evadeBonus: 0.07,
    unlockPowerLevel: 8000,
    unlockStat: { stat: 'strength', value: 14, label: '14 Strength' },
    auraColor: '#A855F7',
    auraSecondary: '#E9D5FF',
    accentText: 'text-purple-400',
    borderGlow: 'border-purple-500/65',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(245deg) contrast(1.18) saturate(1.35) drop-shadow(0 0 18px rgba(168,85,247,0.65))',
    hasLightning: false,
    description: 'Towering transformation unleashing brutal horn-charged physical intimidation.',
    perkSummary: '6x Power · Crushing tyrant force',
  },
  {
    id: 'fr_third',
    name: 'Third Form',
    shortName: '3rd Form',
    multiplier: 45,
    kiDrainPerTurn: 13,
    hpDrainPerTurn: 0,
    evadeBonus: 0.13,
    unlockPowerLevel: 2500000,
    unlockStat: { stat: 'speed', value: 30, label: '30 Speed' },
    auraColor: '#E879F9',
    auraSecondary: '#FAE8FF',
    accentText: 'text-fuchsia-300',
    borderGlow: 'border-fuchsia-400/70',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(250deg) saturate(1.3) drop-shadow(0 0 18px rgba(232,121,249,0.65))',
    hasLightning: false,
    description: 'Hyper-aggressive form built for rapid-fire Crazy Finger Beam barrages.',
    perkSummary: '45x Power · High-velocity beam pressure',
  },
  {
    id: 'fr_final',
    name: 'Final Form (True Body)',
    shortName: 'Final Form',
    multiplier: 105,
    kiDrainPerTurn: 15,
    hpDrainPerTurn: 0,
    evadeBonus: 0.18,
    unlockPowerLevel: 6000000,
    unlockStat: { stat: 'kiControl', value: 55, label: '55 Ki Control' },
    unlockPriorFormMastery: { formId: 'fr_third', level: 1, label: '3rd Form Lv. 1' },
    auraColor: '#F8FAFC',
    auraSecondary: '#C084FC',
    accentText: 'text-slate-100',
    borderGlow: 'border-purple-300/75',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(65deg) saturate(0.85) brightness(1.1) drop-shadow(0 0 20px rgba(192,132,252,0.7))',
    hasLightning: true,
    description: 'Sleek, unrestrained true body radiating terrifying precision and Death Beams.',
    perkSummary: '105x Power · Precision Death Beam aura · +18% Evade',
  },
  {
    id: 'fr_100pct',
    name: '100% Full Power',
    shortName: '100% Power',
    multiplier: 175,
    kiDrainPerTurn: 24,
    hpDrainPerTurn: 0,
    evadeBonus: 0.14,
    unlockPowerLevel: 15000000,
    unlockStat: { stat: 'strength', value: 80, label: '80 Strength' },
    unlockPriorFormMastery: { formId: 'fr_final', level: 1, label: 'Final Form Lv. 1' },
    auraColor: '#C084FC',
    auraSecondary: '#F472B6',
    accentText: 'text-fuchsia-300',
    borderGlow: 'border-fuchsia-500/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(260deg) contrast(1.25) saturate(1.45) drop-shadow(0 0 22px rgba(217,70,239,0.75))',
    hasLightning: true,
    description: 'Maximum muscular output pushing the True Body past every safety limit.',
    perkSummary: '175x Power · Overwhelming destructive output',
  },
  {
    id: 'fr_fifth',
    name: 'Fifth Form (Super Evolution)',
    shortName: '5th Form',
    multiplier: 480,
    kiDrainPerTurn: 22,
    hpDrainPerTurn: 0,
    evadeBonus: 0.2,
    unlockPowerLevel: 45000000,
    unlockStat: { stat: 'endurance', value: 140, label: '140 Endurance' },
    unlockPriorFormMastery: { formId: 'fr_100pct', level: 2, label: '100% Power Lv. 2' },
    auraColor: '#A855F7',
    auraSecondary: '#38BDF8',
    accentText: 'text-violet-300',
    borderGlow: 'border-violet-400/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(48deg) contrast(1.22) saturate(1.3) drop-shadow(0 0 22px rgba(139,92,246,0.75))',
    hasLightning: true,
    description: 'Cooler’s armored apex evolution combining razor crown plating with relentless power.',
    perkSummary: '480x Power · Armored apex frame · +20% Evade',
  },
  {
    id: 'fr_golden',
    name: 'Golden Form',
    shortName: 'Golden',
    multiplier: 22000,
    kiDrainPerTurn: 28,
    hpDrainPerTurn: 0,
    evadeBonus: 0.25,
    unlockPowerLevel: 80000000,
    unlockBossId: 'buu',
    unlockBossName: 'Kid Buu',
    unlockPriorFormMastery: { formId: 'fr_fifth', level: 2, label: '5th Form Lv. 2' },
    auraColor: '#FACC15',
    auraSecondary: '#FEF08A',
    accentText: 'text-yellow-300',
    borderGlow: 'border-yellow-400/85',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'saturate(1.6) contrast(1.15) brightness(1.08) drop-shadow(0 0 24px rgba(250,204,21,0.85))',
    hasLightning: true,
    description: 'Radiant golden evolution forged through intense mental imagery to rival God-tier power.',
    perkSummary: '22,000x Power · Blazing Golden brilliance',
  },
  {
    id: 'fr_true_golden',
    name: 'True Golden Mastery',
    shortName: 'True Golden',
    multiplier: 110000,
    kiDrainPerTurn: 20,
    hpDrainPerTurn: 0,
    evadeBonus: 0.3,
    unlockPowerLevel: 120000000,
    unlockStat: { stat: 'kiControl', value: 260, label: '260 Ki Control' },
    unlockPriorFormMastery: { formId: 'fr_golden', level: 2, label: 'Golden Form Lv. 2' },
    auraColor: '#FDE047',
    auraSecondary: '#FFFFFF',
    accentText: 'text-amber-200',
    borderGlow: 'border-amber-300/85',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'saturate(1.75) brightness(1.15) contrast(1.15) drop-shadow(0 0 26px rgba(253,224,71,0.9))',
    hasLightning: true,
    description: 'Zero stamina waste—complete mental control perfecting the Golden state.',
    perkSummary: '110,000x Power · Reduced Ki drain · +30% Evade',
  },
  {
    id: 'fr_black',
    name: 'Black Evolution',
    shortName: 'Black Form',
    multiplier: 520000,
    kiDrainPerTurn: 28,
    hpDrainPerTurn: 0,
    evadeBonus: 0.45,
    unlockPowerLevel: 250000000,
    unlockBossId: 'jiren',
    unlockBossName: 'Jiren (Full Power)',
    unlockPriorFormMastery: { formId: 'fr_true_golden', level: 3, label: 'True Golden Lv. 3' },
    auraColor: '#1E293B',
    auraSecondary: '#C084FC',
    accentText: 'text-slate-100',
    borderGlow: 'border-purple-400/90',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'grayscale(0.75) contrast(1.4) brightness(0.85) drop-shadow(0 0 24px rgba(192,132,252,0.85))',
    hasLightning: true,
    description: 'Ten years of dimensional training distilled into obsidian-black supremacy.',
    perkSummary: '520,000x Power · 45% Dodge · Obsidian apex aura',
  },
  {
    id: 'fr_true_black',
    name: 'Absolute Obsidian Overlord',
    shortName: 'True Black',
    multiplier: 5200000,
    kiDrainPerTurn: 38,
    hpDrainPerTurn: 0,
    evadeBonus: 0.52,
    unlockPowerLevel: 450000000,
    unlockStat: { stat: 'strength', value: 460, label: '460 Strength' },
    unlockPriorFormMastery: { formId: 'fr_black', level: 2, label: 'Black Form Lv. 2' },
    auraColor: '#7C3AED',
    auraSecondary: '#E2E8F0',
    accentText: 'text-purple-200',
    borderGlow: 'border-purple-400/90',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'grayscale(0.65) contrast(1.45) brightness(0.95) drop-shadow(0 0 28px rgba(124,58,237,0.9))',
    hasLightning: true,
    description: 'Refining Black Evolution into pure dark-star compression without an ounce of wasted Ki.',
    perkSummary: '5,200,000x Power · 52% Dodge · Dark-star compression',
  },
  {
    id: 'fr_cosmic_emperor',
    name: 'Cosmic Void Emperor',
    shortName: 'Void Emperor',
    multiplier: 65000000,
    kiDrainPerTurn: 46,
    hpDrainPerTurn: 0,
    evadeBonus: 0.58,
    unlockPowerLevel: 1800000000,
    unlockStat: { stat: 'kiControl', value: 650, label: '650 Ki Control' },
    unlockPriorFormMastery: { formId: 'fr_true_black', level: 2, label: 'True Black Lv. 2' },
    auraColor: '#C084FC',
    auraSecondary: '#FDE047',
    accentText: 'text-fuchsia-200',
    borderGlow: 'border-fuchsia-400/90',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(250deg) contrast(1.32) saturate(1.45) drop-shadow(0 0 34px rgba(192,132,252,0.92))',
    hasLightning: true,
    description: 'Sovereign of cosmic darkness fusing golden brilliance with obsidian destruction.',
    perkSummary: '65,000,000x Power · 58% Dodge · Void Sovereign aura',
  },
  {
    id: 'fr_astral_tyrant',
    name: 'Astral Singularity Tyrant',
    shortName: 'Astral Tyrant',
    multiplier: 520000000,
    kiDrainPerTurn: 55,
    hpDrainPerTurn: 0,
    evadeBonus: 0.65,
    unlockPowerLevel: 12000000000,
    unlockStats: [
      { stat: 'strength', value: 920, label: '920 Strength' },
      { stat: 'kiControl', value: 920, label: '920 Ki Control' },
    ],
    unlockPriorFormMastery: { formId: 'fr_cosmic_emperor', level: 3, label: 'Void Emperor Lv. 3' },
    auraColor: '#0F172A',
    auraSecondary: '#A855F7',
    accentText: 'text-violet-200',
    borderGlow: 'border-violet-300',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'grayscale(0.55) contrast(1.5) brightness(1.1) drop-shadow(0 0 40px rgba(168,85,247,0.98))',
    hasLightning: true,
    description: 'Apex mutation of the Frieza clan warping space around a zero-gravity singularity core.',
    perkSummary: '520,000,000x Power · 65% Dodge · Singularity core',
  },
];

export const MAJIN_FORMS: SaiyanForm[] = [
  {
    id: 'maj_fat',
    name: 'Innocent Majin',
    shortName: 'Innocent',
    multiplier: 1,
    kiDrainPerTurn: 0,
    hpDrainPerTurn: 0,
    evadeBonus: 0.05,
    unlockPowerLevel: 0,
    auraColor: '#F472B6',
    auraSecondary: '#FBCFE8',
    accentText: 'text-pink-300',
    borderGlow: 'border-pink-500/50',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(285deg) saturate(1.25)',
    hasLightning: false,
    description: 'Playful yet deceptively resilient elastic body with innate regeneration.',
    perkSummary: 'Zero Ki drain · Regenerates +4% HP per battle turn',
  },
  {
    id: 'maj_evil',
    name: 'Evil Unleashed',
    shortName: 'Evil Majin',
    multiplier: 8,
    kiDrainPerTurn: 8,
    hpDrainPerTurn: 0,
    evadeBonus: 0.1,
    unlockPowerLevel: 8000,
    unlockStat: { stat: 'speed', value: 14, label: '14 Speed' },
    auraColor: '#A855F7',
    auraSecondary: '#F472B6',
    accentText: 'text-purple-300',
    borderGlow: 'border-purple-500/65',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(265deg) contrast(1.25) brightness(0.92) drop-shadow(0 0 18px rgba(168,85,247,0.65))',
    hasLightning: false,
    description: 'Expelling pure malice as steaming dark pink Ki to heighten speed and ruthlessness.',
    perkSummary: '8x Power · Agile dark steam strikes',
  },
  {
    id: 'maj_super',
    name: 'Super Majin',
    shortName: 'Super Majin',
    multiplier: 55,
    kiDrainPerTurn: 14,
    hpDrainPerTurn: 0,
    evadeBonus: 0.13,
    unlockPowerLevel: 3000000,
    unlockStat: { stat: 'strength', value: 32, label: '32 Strength' },
    auraColor: '#EC4899',
    auraSecondary: '#FCE7F3',
    accentText: 'text-pink-400',
    borderGlow: 'border-pink-400/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(280deg) saturate(1.4) drop-shadow(0 0 18px rgba(236,72,153,0.7))',
    hasLightning: false,
    description: 'Tall, streamlined combat chassis built purely for overwhelming destruction.',
    perkSummary: '55x Power · Elastic assault barrage',
  },
  {
    id: 'maj_gotenks',
    name: 'Fused-Absorption (Vest)',
    shortName: 'Buutenks',
    multiplier: 115,
    kiDrainPerTurn: 17,
    hpDrainPerTurn: 0,
    evadeBonus: 0.17,
    unlockPowerLevel: 9000000,
    unlockStat: { stat: 'kiControl', value: 58, label: '58 Ki Control' },
    unlockPriorFormMastery: { formId: 'maj_super', level: 1, label: 'Super Majin Lv. 1' },
    auraColor: '#F43F5E',
    auraSecondary: '#FACC15',
    accentText: 'text-rose-300',
    borderGlow: 'border-rose-400/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(295deg) saturate(1.45) contrast(1.12) drop-shadow(0 0 20px rgba(244,63,94,0.7))',
    hasLightning: true,
    description: 'Absorbing fusion tactics—unleashes Super Ghost Kamikaze tricks and lightning speed.',
    perkSummary: '115x Power · Tactical Ghost Ki · +17% Evade',
  },
  {
    id: 'maj_gohan',
    name: 'Ultimate Absorption (Gi)',
    shortName: 'Buuhan',
    multiplier: 420,
    kiDrainPerTurn: 20,
    hpDrainPerTurn: 0,
    evadeBonus: 0.21,
    unlockPowerLevel: 35000000,
    unlockStat: { stat: 'kiControl', value: 135, label: '135 Ki Control' },
    unlockPriorFormMastery: { formId: 'maj_gotenks', level: 2, label: 'Buutenks Lv. 2' },
    auraColor: '#EC4899',
    auraSecondary: '#FB923C',
    accentText: 'text-pink-300',
    borderGlow: 'border-pink-400/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(305deg) saturate(1.5) contrast(1.18) drop-shadow(0 0 22px rgba(236,72,153,0.75))',
    hasLightning: true,
    description: 'Mystic intellect merged with Majin regeneration for near-unstoppable dominance.',
    perkSummary: '420x Power · Mystic Majin surge · +21% Evade',
  },
  {
    id: 'maj_kid',
    name: 'Pure Majin (Kid Form)',
    shortName: 'Pure Majin',
    multiplier: 4200,
    kiDrainPerTurn: 24,
    hpDrainPerTurn: 0,
    evadeBonus: 0.26,
    unlockPowerLevel: 55000000,
    unlockStat: { stat: 'speed', value: 195, label: '195 Speed' },
    unlockPriorFormMastery: { formId: 'maj_gohan', level: 2, label: 'Buuhan Lv. 2' },
    auraColor: '#F472B6',
    auraSecondary: '#EF4444',
    accentText: 'text-rose-400',
    borderGlow: 'border-rose-500/80',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(290deg) saturate(1.65) contrast(1.22) drop-shadow(0 0 22px rgba(244,114,182,0.8))',
    hasLightning: true,
    description: 'Unfiltered primordial chaos capable of Planet Burst devastation and erratic dodges.',
    perkSummary: '4,200x Power · Primal Planet Burst · +26% Evade',
  },
  {
    id: 'maj_dark',
    name: 'Demon Realm Majin',
    shortName: 'Demon Majin',
    multiplier: 21000,
    kiDrainPerTurn: 25,
    hpDrainPerTurn: 0,
    evadeBonus: 0.28,
    unlockPowerLevel: 80000000,
    unlockBossId: 'buu',
    unlockBossName: 'Kid Buu',
    unlockPriorFormMastery: { formId: 'maj_kid', level: 2, label: 'Pure Majin Lv. 2' },
    auraColor: '#9333EA',
    auraSecondary: '#F472B6',
    accentText: 'text-purple-300',
    borderGlow: 'border-purple-500/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(55deg) saturate(1.5) contrast(1.2) drop-shadow(0 0 22px rgba(147,51,234,0.8))',
    hasLightning: true,
    description: 'Void Ki extracted from the Demon Realm amplifying every elastic blow.',
    perkSummary: '21,000x Power · Demon Void Ki · +28% Evade',
  },
  {
    id: 'maj_grand',
    name: 'Grand Supreme Awakening',
    shortName: 'Grand Kai',
    multiplier: 105000,
    kiDrainPerTurn: 24,
    hpDrainPerTurn: 0,
    evadeBonus: 0.31,
    unlockPowerLevel: 120000000,
    unlockStat: { stat: 'kiControl', value: 260, label: '260 Ki Control' },
    unlockPriorFormMastery: { formId: 'maj_dark', level: 2, label: 'Demon Majin Lv. 2' },
    auraColor: '#38BDF8',
    auraSecondary: '#F9A8D4',
    accentText: 'text-sky-300',
    borderGlow: 'border-sky-400/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(105deg) brightness(1.12) saturate(1.25) drop-shadow(0 0 24px rgba(56,189,248,0.8))',
    hasLightning: true,
    description: 'Awakening the dormant sacred God Ki of the Grand Supreme Kai within Majin.',
    perkSummary: '105,000x Power · Sacred Kai divinity',
  },
  {
    id: 'maj_ultra',
    name: 'Ultra Majin',
    shortName: 'Ultra Majin',
    multiplier: 500000,
    kiDrainPerTurn: 30,
    hpDrainPerTurn: 0,
    evadeBonus: 0.46,
    unlockPowerLevel: 250000000,
    unlockBossId: 'jiren',
    unlockBossName: 'Jiren (Full Power)',
    unlockPriorFormMastery: { formId: 'maj_grand', level: 3, label: 'Grand Kai Lv. 3' },
    auraColor: '#F472B6',
    auraSecondary: '#BAE6FD',
    accentText: 'text-pink-200',
    borderGlow: 'border-pink-300/90',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(90deg) brightness(1.2) contrast(1.18) drop-shadow(0 0 26px rgba(244,114,182,0.85))',
    hasLightning: true,
    description: 'Pure cosmic Majin perfection blending autonomous reflexes with boundless regeneration.',
    perkSummary: '500,000x Power · 46% Dodge · Cosmic chaos',
  },
  {
    id: 'maj_primordial',
    name: 'Primordial Star Majin',
    shortName: 'Star Majin',
    multiplier: 5000000,
    kiDrainPerTurn: 38,
    hpDrainPerTurn: 0,
    evadeBonus: 0.52,
    unlockPowerLevel: 450000000,
    unlockStat: { stat: 'endurance', value: 460, label: '460 Endurance' },
    unlockPriorFormMastery: { formId: 'maj_ultra', level: 2, label: 'Ultra Majin Lv. 2' },
    auraColor: '#EC4899',
    auraSecondary: '#38BDF8',
    accentText: 'text-pink-200',
    borderGlow: 'border-pink-300/90',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(115deg) brightness(1.22) saturate(1.5) drop-shadow(0 0 28px rgba(236,72,153,0.9))',
    hasLightning: true,
    description: 'Awakening the ancient star-forged Majin essence existing since the dawn of the cosmos.',
    perkSummary: '5,000,000x Power · 52% Dodge · Primordial regen',
  },
  {
    id: 'maj_astral_chaos',
    name: 'Astral Chaos Incarnate',
    shortName: 'Astral Chaos',
    multiplier: 60000000,
    kiDrainPerTurn: 46,
    hpDrainPerTurn: 0,
    evadeBonus: 0.58,
    unlockPowerLevel: 1800000000,
    unlockStat: { stat: 'speed', value: 650, label: '650 Speed' },
    unlockPriorFormMastery: { formId: 'maj_primordial', level: 2, label: 'Star Majin Lv. 2' },
    auraColor: '#F472B6',
    auraSecondary: '#FDE047',
    accentText: 'text-rose-200',
    borderGlow: 'border-rose-300/90',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(285deg) brightness(1.2) saturate(1.6) drop-shadow(0 0 34px rgba(244,114,182,0.92))',
    hasLightning: true,
    description: 'Unpredictable dimensional Majin form bending reality with every elastic strike.',
    perkSummary: '60,000,000x Power · 58% Dodge · Dimensional chaos',
  },
  {
    id: 'maj_eternal_majin',
    name: 'Eternal Cosmic Majin',
    shortName: 'Eternal Majin',
    multiplier: 500000000,
    kiDrainPerTurn: 55,
    hpDrainPerTurn: 0,
    evadeBonus: 0.65,
    unlockPowerLevel: 12000000000,
    unlockStats: [
      { stat: 'endurance', value: 920, label: '920 Endurance' },
      { stat: 'speed', value: 920, label: '920 Speed' },
    ],
    unlockPriorFormMastery: { formId: 'maj_astral_chaos', level: 3, label: 'Astral Chaos Lv. 3' },
    auraColor: '#F9A8D4',
    auraSecondary: '#FFFFFF',
    accentText: 'text-pink-100',
    borderGlow: 'border-pink-200',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(295deg) brightness(1.38) contrast(1.2) drop-shadow(0 0 40px rgba(249,168,212,0.95))',
    hasLightning: true,
    description: 'Supreme synthesis of Sacred Grand Kai wisdom and primordial Majin vitality.',
    perkSummary: '500,000,000x Power · 65% Dodge · Eternal cosmic aura',
  },
];

export const ANDROID_FORMS: SaiyanForm[] = [
  {
    id: 'and_imperfect',
    name: 'Imperfect Bio-Chassis',
    shortName: 'Imperfect',
    multiplier: 1,
    kiDrainPerTurn: 0,
    hpDrainPerTurn: 0,
    evadeBonus: 0.05,
    unlockPowerLevel: 0,
    auraColor: '#22D3EE',
    auraSecondary: '#6EE7B7',
    accentText: 'text-cyan-300',
    borderGlow: 'border-cyan-500/50',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(140deg) saturate(1.15)',
    hasLightning: false,
    description: 'Bio-engineered fighter housing infinite energy cells and combat data from Earth’s legends.',
    perkSummary: 'Zero Ki drain · Recovers +5 Battle Ki every turn',
  },
  {
    id: 'and_semi',
    name: 'Semi-Perfect Reactor',
    shortName: 'Semi-Perfect',
    multiplier: 10,
    kiDrainPerTurn: 6,
    hpDrainPerTurn: 0,
    evadeBonus: 0.09,
    unlockPowerLevel: 8000,
    unlockStat: { stat: 'strength', value: 14, label: '14 Strength' },
    auraColor: '#10B981',
    auraSecondary: '#38BDF8',
    accentText: 'text-emerald-300',
    borderGlow: 'border-emerald-500/65',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(125deg) contrast(1.2) saturate(1.3) drop-shadow(0 0 18px rgba(16,185,129,0.65))',
    hasLightning: false,
    description: 'Upgraded bio-reactor outputting booming physical power and rapid Big Bang Crash blasts.',
    perkSummary: '10x Power · Reinforced reactor plating',
  },
  {
    id: 'and_super',
    name: 'Infinite Reactor Overclock',
    shortName: 'Overclock',
    multiplier: 55,
    kiDrainPerTurn: 10,
    hpDrainPerTurn: 0,
    evadeBonus: 0.14,
    unlockPowerLevel: 3000000,
    unlockStat: { stat: 'kiControl', value: 32, label: '32 Ki Control' },
    auraColor: '#06B6D4',
    auraSecondary: '#A5F3FC',
    accentText: 'text-cyan-300',
    borderGlow: 'border-cyan-400/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(130deg) saturate(1.35) drop-shadow(0 0 18px rgba(6,182,212,0.7))',
    hasLightning: false,
    description: 'Dual infinite energy engines spinning beyond maximum tolerance.',
    perkSummary: '55x Power · Perpetual energy surge',
  },
  {
    id: 'and_perfect',
    name: 'Perfect Form',
    shortName: 'Perfect',
    multiplier: 130,
    kiDrainPerTurn: 14,
    hpDrainPerTurn: 0,
    evadeBonus: 0.19,
    unlockPowerLevel: 12000000,
    unlockStat: { stat: 'endurance', value: 70, label: '70 Endurance' },
    unlockPriorFormMastery: { formId: 'and_super', level: 1, label: 'Overclock Lv. 1' },
    auraColor: '#FACC15',
    auraSecondary: '#34D399',
    accentText: 'text-emerald-200',
    borderGlow: 'border-emerald-400/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(40deg) contrast(1.15) saturate(1.2) drop-shadow(0 0 20px rgba(52,211,153,0.75))',
    hasLightning: true,
    description: 'Flawless golden-emerald aura uniting Saiyan, Namekian, and Frieza combat cells.',
    perkSummary: '130x Power · Flawless martial execution · +19% Evade',
  },
  {
    id: 'and_super_perfect',
    name: 'Super Perfect Form',
    shortName: 'Super Perfect',
    multiplier: 460,
    kiDrainPerTurn: 20,
    hpDrainPerTurn: 0,
    evadeBonus: 0.22,
    unlockPowerLevel: 45000000,
    unlockStat: { stat: 'kiControl', value: 140, label: '140 Ki Control' },
    unlockPriorFormMastery: { formId: 'and_perfect', level: 2, label: 'Perfect Form Lv. 2' },
    auraColor: '#FDE047',
    auraSecondary: '#38BDF8',
    accentText: 'text-yellow-300',
    borderGlow: 'border-yellow-400/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.2) brightness(1.08) drop-shadow(0 0 22px rgba(96,165,250,0.75))',
    hasLightning: true,
    description: 'Hyper-charged perfection crackling with electric arcs for Solar Kamehameha domination.',
    perkSummary: '460x Power · Bio-electric overdrive arcs',
  },
  {
    id: 'and_x',
    name: 'Cell-X Evolution',
    shortName: 'Cell-X',
    multiplier: 20000,
    kiDrainPerTurn: 22,
    hpDrainPerTurn: 0,
    evadeBonus: 0.25,
    unlockPowerLevel: 75000000,
    unlockBossId: 'buu',
    unlockBossName: 'Kid Buu',
    unlockPriorFormMastery: { formId: 'and_super_perfect', level: 2, label: 'Super Perfect Lv. 2' },
    auraColor: '#EF4444',
    auraSecondary: '#22D3EE',
    accentText: 'text-rose-300',
    borderGlow: 'border-rose-500/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(155deg) contrast(1.25) saturate(1.4) drop-shadow(0 0 22px rgba(239,68,68,0.75))',
    hasLightning: true,
    description: 'Dark-matter bio-core pushing synthetic evolution past mortal limits.',
    perkSummary: '20,000x Power · Hyper-evolved dark reactor',
  },
  {
    id: 'and_max',
    name: 'Max Overload Core',
    shortName: 'Max Core',
    multiplier: 105000,
    kiDrainPerTurn: 24,
    hpDrainPerTurn: 0,
    evadeBonus: 0.28,
    unlockPowerLevel: 120000000,
    unlockStat: { stat: 'strength', value: 255, label: '255 Strength' },
    unlockPriorFormMastery: { formId: 'and_x', level: 2, label: 'Cell-X Lv. 2' },
    auraColor: '#DC2626',
    auraSecondary: '#FB923C',
    accentText: 'text-red-400',
    borderGlow: 'border-red-500/85',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(-22deg) saturate(1.75) contrast(1.28) drop-shadow(0 0 24px rgba(220,38,38,0.85))',
    hasLightning: true,
    description: 'Colossal crimson bio-reactor outputting planet-splitting Disaster Waves.',
    perkSummary: '105,000x Power · Crimson reactor fury',
  },
  {
    id: 'and_god',
    name: 'Omega Quantum Core',
    shortName: 'Omega Core',
    multiplier: 500000,
    kiDrainPerTurn: 26,
    hpDrainPerTurn: 0,
    evadeBonus: 0.46,
    unlockPowerLevel: 250000000,
    unlockBossId: 'jiren',
    unlockBossName: 'Jiren (Full Power)',
    unlockPriorFormMastery: { formId: 'and_max', level: 3, label: 'Max Core Lv. 3' },
    auraColor: '#22D3EE',
    auraSecondary: '#FFFFFF',
    accentText: 'text-cyan-200',
    borderGlow: 'border-cyan-300/90',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'brightness(1.18) contrast(1.18) drop-shadow(0 0 26px rgba(34,211,238,0.85))',
    hasLightning: true,
    description: 'Self-sustaining quantum singularity predicting every rival strike before it lands.',
    perkSummary: '500,000x Power · 46% Predictive Dodge',
  },
  {
    id: 'and_singularity',
    name: 'Quantum Singularity Frame',
    shortName: 'Singularity',
    multiplier: 5000000,
    kiDrainPerTurn: 34,
    hpDrainPerTurn: 0,
    evadeBonus: 0.54,
    unlockPowerLevel: 450000000,
    unlockStat: { stat: 'kiControl', value: 460, label: '460 Ki Control' },
    unlockPriorFormMastery: { formId: 'and_god', level: 2, label: 'Omega Core Lv. 2' },
    auraColor: '#06B6D4',
    auraSecondary: '#A5F3FC',
    accentText: 'text-cyan-200',
    borderGlow: 'border-cyan-300/90',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(15deg) brightness(1.25) contrast(1.2) drop-shadow(0 0 28px rgba(6,182,212,0.92))',
    hasLightning: true,
    description: 'Infinite reactor matrix drawing zero-point cosmic energy for relentless precision.',
    perkSummary: '5,000,000x Power · 54% Predictive Dodge',
  },
  {
    id: 'and_infinite_god',
    name: 'Infinite Omni-Reactor',
    shortName: 'Omni-Reactor',
    multiplier: 60000000,
    kiDrainPerTurn: 42,
    hpDrainPerTurn: 0,
    evadeBonus: 0.6,
    unlockPowerLevel: 1800000000,
    unlockStat: { stat: 'strength', value: 650, label: '650 Strength' },
    unlockPriorFormMastery: { formId: 'and_singularity', level: 2, label: 'Singularity Lv. 2' },
    auraColor: '#38BDF8',
    auraSecondary: '#34D399',
    accentText: 'text-sky-200',
    borderGlow: 'border-sky-300/90',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(165deg) brightness(1.22) saturate(1.4) drop-shadow(0 0 34px rgba(56,189,248,0.92))',
    hasLightning: true,
    description: 'Hyper-evolved bio-chassis synchronizing Saiyan, Namekian, and God DNA at peak harmony.',
    perkSummary: '60,000,000x Power · 60% Predictive Dodge',
  },
  {
    id: 'and_celestial_core',
    name: 'Celestial Hyper-Core',
    shortName: 'Celestial Core',
    multiplier: 500000000,
    kiDrainPerTurn: 50,
    hpDrainPerTurn: 0,
    evadeBonus: 0.66,
    unlockPowerLevel: 12000000000,
    unlockStats: [
      { stat: 'kiControl', value: 920, label: '920 Ki Control' },
      { stat: 'strength', value: 920, label: '920 Strength' },
    ],
    unlockPriorFormMastery: { formId: 'and_infinite_god', level: 3, label: 'Omni-Reactor Lv. 3' },
    auraColor: '#67E8F9',
    auraSecondary: '#FFFFFF',
    accentText: 'text-cyan-100',
    borderGlow: 'border-cyan-200',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(180deg) brightness(1.38) contrast(1.22) drop-shadow(0 0 40px rgba(103,232,249,0.96))',
    hasLightning: true,
    description: 'The ultimate synthetic perfection—perpetual quantum calculation with godlike battle instincts.',
    perkSummary: '500,000,000x Power · 66% Predictive Dodge',
  },
];

export const RACE_FORMS: Record<WarriorRaceId, SaiyanForm[]> = {
  saiyan: SAIYAN_FORMS,
  half_saiyan: HALF_SAIYAN_FORMS,
  human: HUMAN_FORMS,
  namekian: NAMEKIAN_FORMS,
  frieza: FRIEZA_FORMS,
  majin: MAJIN_FORMS,
  android: ANDROID_FORMS,
};

export const GRAVITY_TIERS: GravityTier[] = [
  {
    id: 'g1',
    name: '1x Earth Dojo',
    multiplier: 1,
    gainBoost: 1,
    staminaCost: 20,
    costZeni: 0,
    requiredBasePL: 0,
    description: 'Standard planetary gravity ideal for building crisp foundational form.',
  },
  {
    id: 'g10',
    name: '10x King Kai Planet',
    multiplier: 10,
    gainBoost: 18,
    staminaCost: 24,
    costZeni: 550,
    requiredBasePL: 3500,
    description: 'Dense miniature planet gravity that accelerates muscular & Ki conditioning.',
  },
  {
    id: 'g100',
    name: '100x Capsule Gravity Room',
    multiplier: 100,
    gainBoost: 320,
    staminaCost: 28,
    costZeni: 3500,
    requiredBasePL: 50000,
    description: 'Bulma’s reinforced gravity simulator built to forge Super Saiyans.',
  },
  {
    id: 'g300',
    name: '300x Hyperbolic Chamber',
    multiplier: 300,
    gainBoost: 2800,
    staminaCost: 34,
    costZeni: 28000,
    requiredBasePL: 2500000,
    description: 'A year of intense training compressed into a single day beyond time.',
  },
  {
    id: 'g500',
    name: '500x Divine Beerus Realm',
    multiplier: 500,
    gainBoost: 18000,
    staminaCost: 40,
    costZeni: 200000,
    requiredBasePL: 25000000,
    description: 'Celestial training dimension supervised for mastering God Ki and Ultra Instinct.',
  },
];

export const DEFAULT_UNLOCKED_KAI_PLANETS: KaiPlanetId[] = [
  'earth',
  'north_kai',
  'south_kai',
  'east_kai',
  'west_kai',
];

export const KAI_PLANETS: KaiPlanet[] = [
  {
    id: 'earth',
    name: 'Earth Capsule Dojo',
    kaiMaster: 'Capsule Corp',
    quadrantLabel: 'Mortal Realm · Baseline',
    gravityNote: 'Standard Environment',
    description: 'Home training facility on Earth with balanced drills and no Kai aura modifiers.',
    powerMultiplier: 1,
    strengthMultiplier: 1,
    kiMultiplier: 1,
    speedMultiplier: 1,
    enduranceMultiplier: 1,
    zeniMultiplier: 1,
    masteryBonusXp: 0,
    staminaCostMultiplier: 1,
    dragonDropBonus: 0,
    requiredBasePL: 0,
    costZeni: 0,
    accentText: 'text-slate-200',
    borderColor: 'border-slate-700',
    badgeBg: 'bg-slate-800/70',
  },
  {
    id: 'north_kai',
    name: "North Kai's Planet",
    kaiMaster: 'King Kai (North Kai)',
    quadrantLabel: 'North Quadrant · Other World',
    gravityNote: 'Dense Mini-Planetoid',
    description:
      'King Kai’s compact grassy world at the end of Snake Way—ideal for Spirit Bomb focus, Ki Control, and Kaioken conditioning.',
    powerMultiplier: 1.25,
    strengthMultiplier: 1.15,
    kiMultiplier: 1.4,
    speedMultiplier: 1.15,
    enduranceMultiplier: 1.3,
    zeniMultiplier: 1.1,
    masteryBonusXp: 3,
    staminaCostMultiplier: 1,
    dragonDropBonus: 0,
    requiredBasePL: 0,
    costZeni: 0,
    accentText: 'text-sky-300',
    borderColor: 'border-sky-500/60',
    badgeBg: 'bg-sky-500/15',
  },
  {
    id: 'south_kai',
    name: "South Kai's Planet",
    kaiMaster: 'South Kai',
    quadrantLabel: 'South Quadrant · Other World',
    gravityNote: '40-Ton Iron Grounds',
    description:
      'Brutal strength-forging sanctuary where South Kai stacks colossal weighted cuffs to skyrocket raw Strength and Endurance.',
    powerMultiplier: 1.45,
    strengthMultiplier: 1.65,
    kiMultiplier: 1.1,
    speedMultiplier: 1.1,
    enduranceMultiplier: 1.4,
    zeniMultiplier: 1.15,
    masteryBonusXp: 3,
    staminaCostMultiplier: 1.05,
    dragonDropBonus: 0,
    requiredBasePL: 0,
    costZeni: 0,
    accentText: 'text-amber-300',
    borderColor: 'border-amber-500/60',
    badgeBg: 'bg-amber-500/15',
  },
  {
    id: 'east_kai',
    name: "East Kai's Planet",
    kaiMaster: 'East Kai',
    quadrantLabel: 'East Quadrant · Other World',
    gravityNote: 'Supersonic Sky Circuits',
    description:
      'High-velocity racing world overseen by East Kai—sharpens footwork, afterimage speed, and tournament prize instincts.',
    powerMultiplier: 1.45,
    strengthMultiplier: 1.15,
    kiMultiplier: 1.2,
    speedMultiplier: 1.7,
    enduranceMultiplier: 1.15,
    zeniMultiplier: 1.3,
    masteryBonusXp: 3,
    staminaCostMultiplier: 0.95,
    dragonDropBonus: 0,
    requiredBasePL: 0,
    costZeni: 0,
    accentText: 'text-cyan-300',
    borderColor: 'border-cyan-500/60',
    badgeBg: 'bg-cyan-500/15',
  },
  {
    id: 'west_kai',
    name: "West Kai's Planet",
    kaiMaster: 'West Kai',
    quadrantLabel: 'West Quadrant · Other World',
    gravityNote: 'Pikkon’s Proving Grounds',
    description:
      'Fierce martial dojo rivaling North Kai—accelerates Form Mastery XP and balanced offensive speed for Super Kaioken forms.',
    powerMultiplier: 1.55,
    strengthMultiplier: 1.35,
    kiMultiplier: 1.25,
    speedMultiplier: 1.35,
    enduranceMultiplier: 1.25,
    zeniMultiplier: 1.2,
    masteryBonusXp: 7,
    staminaCostMultiplier: 1,
    dragonDropBonus: 0,
    requiredBasePL: 0,
    costZeni: 0,
    accentText: 'text-emerald-300',
    borderColor: 'border-emerald-500/60',
    badgeBg: 'bg-emerald-500/15',
  },
  {
    id: 'grand_kai',
    name: "Grand Kai's Planet",
    kaiMaster: 'Grand Kai',
    quadrantLabel: 'Other World Summit · Heaven',
    gravityNote: 'Grand Tournament Sanctuary',
    description:
      'Celestial paradise overlooking all four quadrants where elite heroes train—doubles Power Level yield and lowers Stamina drain.',
    powerMultiplier: 2.1,
    strengthMultiplier: 1.65,
    kiMultiplier: 1.65,
    speedMultiplier: 1.65,
    enduranceMultiplier: 1.65,
    zeniMultiplier: 1.5,
    masteryBonusXp: 11,
    staminaCostMultiplier: 0.85,
    dragonDropBonus: 0.05,
    requiredBasePL: 15000,
    costZeni: 2000,
    accentText: 'text-purple-300',
    borderColor: 'border-purple-500/65',
    badgeBg: 'bg-purple-500/15',
  },
  {
    id: 'supreme_kai',
    name: "Supreme Kai's Planet",
    kaiMaster: 'Shin & Elder Kai',
    quadrantLabel: 'Sacred World of the Kais',
    gravityNote: 'Z-Sword & Ultimate Ritual',
    description:
      'The transcendent Sacred Realm outside the universe—massive Power, All-Stat, Form Mastery, and Dragon Radar amplification.',
    powerMultiplier: 3.2,
    strengthMultiplier: 2.2,
    kiMultiplier: 2.4,
    speedMultiplier: 2.2,
    enduranceMultiplier: 2.2,
    zeniMultiplier: 2.0,
    masteryBonusXp: 18,
    staminaCostMultiplier: 0.8,
    dragonDropBonus: 0.12,
    requiredBasePL: 100000,
    costZeni: 12000,
    accentText: 'text-rose-300',
    borderColor: 'border-rose-400/70',
    badgeBg: 'bg-rose-500/15',
  },
];

export function getActiveKaiPlanet(player: PlayerProgress): KaiPlanet {
  const targetId = player.activeKaiPlanetId ?? 'earth';
  return KAI_PLANETS.find((p) => p.id === targetId) ?? KAI_PLANETS[0];
}

export const TRAINING_GEAR: GearItem[] = [
  {
    id: 'wristbands',
    name: 'Weighted Wristbands (100 kg)',
    costZeni: 350,
    gainMultiplierBonus: 0.35,
    statBonusLabel: '+35% Drill Gains · +6 Strength',
    bonusStrength: 6,
    bonusKiControl: 2,
    bonusSpeed: 4,
    bonusEndurance: 3,
  },
  {
    id: 'turtle_gi',
    name: 'Orange Turtle School Gi',
    costZeni: 900,
    gainMultiplierBonus: 0.5,
    statBonusLabel: '+50% Drill Gains · +10 Str · +8 Ki/Spd/End',
    bonusStrength: 10,
    bonusKiControl: 8,
    bonusSpeed: 8,
    bonusEndurance: 8,
  },
  {
    id: 'shell',
    name: 'Turtle Hermit Weighted Shell',
    costZeni: 1800,
    gainMultiplierBonus: 0.65,
    statBonusLabel: '+65% Drill Gains · +14 Endurance',
    bonusStrength: 10,
    bonusKiControl: 6,
    bonusSpeed: 8,
    bonusEndurance: 14,
  },
  {
    id: 'piccolo_cape',
    name: 'Piccolo’s Weighted Cape & Turban',
    costZeni: 4500,
    gainMultiplierBonus: 0.95,
    statBonusLabel: '+95% Drill Gains · +20 End · +18 Ki',
    bonusStrength: 16,
    bonusKiControl: 18,
    bonusSpeed: 12,
    bonusEndurance: 20,
  },
  {
    id: 'saiyan_armor',
    name: 'Capsule Battle Suit',
    costZeni: 12000,
    gainMultiplierBonus: 1.4,
    statBonusLabel: '+140% Drill Gains · +28 All Stats',
    bonusStrength: 28,
    bonusKiControl: 28,
    bonusSpeed: 28,
    bonusEndurance: 28,
  },
  {
    id: 'yardrat_armor',
    name: 'Yardratian Spirit Armor',
    costZeni: 28000,
    gainMultiplierBonus: 1.95,
    statBonusLabel: '+195% Drill Gains · +48 Ki · +44 Speed',
    bonusStrength: 24,
    bonusKiControl: 48,
    bonusSpeed: 44,
    bonusEndurance: 30,
  },
  {
    id: 'trunks_jacket',
    name: 'Capsule Corp Future Jacket',
    costZeni: 52000,
    gainMultiplierBonus: 2.6,
    statBonusLabel: '+260% Drill Gains · +56 Speed · +42 Str/End',
    bonusStrength: 42,
    bonusKiControl: 40,
    bonusSpeed: 56,
    bonusEndurance: 42,
  },
  {
    id: 'whis_gi',
    name: 'Whis-Signed Divine Gi',
    costZeni: 95000,
    gainMultiplierBonus: 3.5,
    statBonusLabel: '+350% Drill Gains · +75 Ki & Speed',
    bonusStrength: 50,
    bonusKiControl: 75,
    bonusSpeed: 75,
    bonusEndurance: 55,
  },
  {
    id: 'supreme_kai_vestments',
    name: 'Supreme Kai Sacred Vestments',
    costZeni: 185000,
    gainMultiplierBonus: 4.8,
    statBonusLabel: '+480% Drill Gains · +115 Ki · +95 End',
    bonusStrength: 75,
    bonusKiControl: 115,
    bonusSpeed: 90,
    bonusEndurance: 95,
  },
  {
    id: 'gt_gi',
    name: 'GT Grand Tour Martial Gi',
    costZeni: 340000,
    gainMultiplierBonus: 6.5,
    statBonusLabel: '+650% Drill Gains · +135 Speed · +130 End',
    bonusStrength: 125,
    bonusKiControl: 115,
    bonusSpeed: 135,
    bonusEndurance: 130,
  },
  {
    id: 'vegito_gi',
    name: 'Potara Fusion Tunic & Sash',
    costZeni: 650000,
    gainMultiplierBonus: 9.0,
    statBonusLabel: '+900% Drill Gains · +180 All Stats',
    bonusStrength: 180,
    bonusKiControl: 180,
    bonusSpeed: 180,
    bonusEndurance: 180,
  },
  {
    id: 'god_of_destruction_attire',
    name: 'Destroyer God Regalia',
    costZeni: 1200000,
    gainMultiplierBonus: 13.0,
    statBonusLabel: '+1,300% Drill Gains · +280 All Stats',
    bonusStrength: 280,
    bonusKiControl: 280,
    bonusSpeed: 280,
    bonusEndurance: 280,
  },
];

export const SAGA_BOSSES: SagaBoss[] = [
  {
    id: 'raditz',
    name: 'Raditz',
    saga: 'Saiyan Arrival',
    difficultyTier: 1,
    difficultyLabel: 'Tier I · Hard',
    powerLevel: 1500,
    maxHp: 6500,
    attackPower: 300,
    signatureMove: 'Double Sunday',
    rewardZeni: 700,
    rewardSenzu: 1,
    rewardPowerBoost: 1200,
    accentColor: '#A855F7',
    avatarInitials: 'RD',
    description: 'Ruthless Saiyan scout testing your guard timing and fundamentals under Earth’s sky.',
    baseAge: 28,
  },
  {
    id: 'vegeta',
    name: 'Vegeta',
    saga: 'Saiyan Saga',
    difficultyTier: 2,
    difficultyLabel: 'Tier II · Hard',
    powerLevel: 18000,
    maxHp: 45000,
    attackPower: 640,
    signatureMove: 'Galick Gun',
    rewardZeni: 3200,
    rewardSenzu: 1,
    rewardPowerBoost: 6000,
    accentColor: '#3B82F6',
    avatarInitials: 'VG',
    description: 'The Prince of all Saiyans—unyielding pride boosts his ferocity when pushed below 50% HP.',
    baseAge: 29,
  },
  {
    id: 'frieza',
    name: 'Frieza (Final Form)',
    saga: 'Namek Saga',
    difficultyTier: 3,
    difficultyLabel: 'Tier III · Very Hard',
    powerLevel: 120000000,
    maxHp: 450000,
    attackPower: 1350,
    signatureMove: 'Death Beam Volley',
    rewardZeni: 18000,
    rewardSenzu: 2,
    rewardPowerBoost: 250000,
    accentColor: '#EC4899',
    avatarInitials: 'FR',
    description: 'Galactic tyrant at 100% Namek power (120M)—demands Super Saiyan mastery and disciplined defense.',
    baseAge: 62,
  },
  {
    id: 'cell',
    name: 'Perfect Cell',
    saga: 'Cell Games',
    difficultyTier: 4,
    difficultyLabel: 'Tier IV · Very Hard',
    powerLevel: 1500000000,
    maxHp: 4500000,
    attackPower: 2800,
    signatureMove: 'Solar Kamehameha',
    rewardZeni: 72000,
    rewardSenzu: 2,
    rewardPowerBoost: 1200000,
    accentColor: '#10B981',
    avatarInitials: 'CL',
    description: 'Bio-engineered perfection with cellular regeneration every 3 turns and crushing Solar Kamehamehas.',
    baseAge: 6,
  },
  {
    id: 'buu',
    name: 'Kid Buu',
    saga: 'Majin Saga',
    difficultyTier: 5,
    difficultyLabel: 'Tier V · Extreme',
    powerLevel: 18000000000,
    maxHp: 45000000,
    attackPower: 5800,
    signatureMove: 'Planet Burst',
    rewardZeni: 230000,
    rewardSenzu: 3,
    rewardPowerBoost: 4500000,
    accentColor: '#F472B6',
    avatarInitials: 'KB',
    description: 'Pure chaotic destruction with 4% Majin regeneration every 3 turns and erratic Planet Burst charges.',
    ageLabel: '5M+ yrs',
  },
  {
    id: 'rilldo',
    name: 'General Rilldo',
    saga: 'GT · Machine Mutant Saga',
    difficultyTier: 6,
    difficultyLabel: 'Tier VI · Extreme',
    powerLevel: 45000000000,
    maxHp: 120000000,
    attackPower: 7600,
    signatureMove: 'Hyper Metal Drill',
    rewardZeni: 380000,
    rewardSenzu: 3,
    rewardPowerBoost: 9500000,
    accentColor: '#94A3B8',
    avatarInitials: 'GR',
    description: 'Metallic alloy armor resists Strike Combos by 20%—melt him down with Kamehameha blasts!',
    baseAge: 42,
  },
  {
    id: 'baby_vegeta',
    name: 'Super Baby 2',
    saga: 'GT · Baby Saga',
    difficultyTier: 7,
    difficultyLabel: 'Tier VII · Brutal',
    powerLevel: 180000000000,
    maxHp: 400000000,
    attackPower: 10800,
    signatureMove: 'Revenge Death Ball',
    rewardZeni: 580000,
    rewardSenzu: 3,
    rewardPowerBoost: 24000000,
    accentColor: '#EAB308',
    avatarInitials: 'BV',
    description: 'Enrages early at 60% HP and drains 8 Ki on unguarded hits while charging Revenge Death Balls.',
    baseAge: 38,
  },
  {
    id: 'super_17',
    name: 'Super 17',
    saga: 'GT · Super 17 Saga',
    difficultyTier: 8,
    difficultyLabel: 'Tier VIII · Brutal',
    powerLevel: 500000000000,
    maxHp: 1200000000,
    attackPower: 15500,
    signatureMove: 'Shocking Death Ball',
    rewardZeni: 840000,
    rewardSenzu: 4,
    rewardPowerBoost: 45000000,
    accentColor: '#6366F1',
    avatarInitials: 'S17',
    description: 'Absorbs Kamehameha energy blasts to heal and enrages at 60% HP! Rely on Strike Combos.',
    baseAge: 26,
  },
  {
    id: 'omega_shenron',
    name: 'Omega Shenron',
    saga: 'GT · Shadow Dragon Saga',
    difficultyTier: 9,
    difficultyLabel: 'Tier IX · Nightmare',
    powerLevel: 2400000000000,
    maxHp: 3500000000,
    attackPower: 23500,
    signatureMove: 'Minus Energy Power Ball',
    rewardZeni: 1100000,
    rewardSenzu: 4,
    rewardPowerBoost: 75000000,
    accentColor: '#06B6D4',
    avatarInitials: 'OS',
    description: 'Shadow Dragon born of negative Dragon Ball energy; enrages below 60% HP with Minus Energy Power Balls.',
    ageLabel: 'Ancient',
  },
  {
    id: 'jiren',
    name: 'Jiren (Full Power)',
    saga: 'Tournament of Power',
    difficultyTier: 10,
    difficultyLabel: 'Tier X · Nightmare',
    powerLevel: 15000000000000,
    maxHp: 8000000000,
    attackPower: 38000,
    signatureMove: 'Overheat Magnetron',
    rewardZeni: 1500000,
    rewardSenzu: 5,
    rewardPowerBoost: 120000000,
    accentColor: '#EF4444',
    avatarInitials: 'JR',
    description: 'Enraged Ki barrier cuts incoming damage by 30%, burns extra Ki each turn, and unleashes lethal pressure.',
    baseAge: 45,
  },
  {
    id: 'grand_priest',
    name: 'Grand Priest',
    saga: 'Super · Angel Realm',
    difficultyTier: 11,
    difficultyLabel: 'Tier XI · Near-Impossible',
    powerLevel: 950000000000000,
    maxHp: 2500000000000,
    attackPower: 68000,
    signatureMove: 'Angel Void Erasure',
    rewardZeni: 25000000,
    rewardSenzu: 15,
    rewardPowerBoost: 5000000000,
    accentColor: '#38BDF8',
    avatarInitials: 'GP',
    description: 'Father of the Angels with an astronomical 2.5T HP pool, Autonomous Angel Instinct dodges, and 78% aura mitigation — nearly impossible to defeat.',
    isNearImpossible: true,
    ageLabel: 'Eons',
  },
  {
    id: 'grand_zeno',
    name: 'Grand Zeno',
    saga: 'Super · Omni-King Palace',
    difficultyTier: 12,
    difficultyLabel: 'Tier XII · Unbeatable',
    powerLevel: 9000000000000000,
    maxHp: 9000000000000,
    attackPower: 250000,
    signatureMove: 'Erase Everything',
    rewardZeni: 0,
    rewardSenzu: 0,
    rewardPowerBoost: 0,
    accentColor: '#A855F7',
    avatarInitials: 'GZ',
    description: 'The Supreme Omni-King of all twelve universes. Completely immune to all damage and can never be defeated.',
    isUndefeatable: true,
    ageLabel: 'Timeless',
  },
];

export const Z_FIGHTERS: SagaBoss[] = [
  {
    id: 'zf_yamcha',
    name: 'Yamcha',
    saga: 'Z Fighters · Turtle School',
    category: 'Z_FIGHTER',
    difficultyTier: 1,
    difficultyLabel: 'Tier I · Warmup',
    powerLevel: 1480,
    maxHp: 3000,
    attackPower: 235,
    signatureMove: 'Wolf Fang Fist',
    rewardZeni: 550,
    rewardSenzu: 1,
    rewardPowerBoost: 900,
    accentColor: '#F97316',
    avatarInitials: 'YM',
    description: 'Swift desert bandit turned Z Fighter—tests new trainees with rapid Wolf Fang Fist flurries.',
    baseAge: 24,
  },
  {
    id: 'zf_krillin',
    name: 'Krillin',
    saga: 'Z Fighters · Turtle School',
    category: 'Z_FIGHTER',
    difficultyTier: 2,
    difficultyLabel: 'Tier II · Challenger',
    powerLevel: 75000,
    maxHp: 18500,
    attackPower: 540,
    signatureMove: 'Destructo Disc',
    rewardZeni: 2400,
    rewardSenzu: 1,
    rewardPowerBoost: 4500,
    accentColor: '#FB923C',
    avatarInitials: 'KR',
    description: 'Earth’s strongest human! His razor-sharp Destructo Disc slices partially through Guard stances.',
    baseAge: 25,
  },
  {
    id: 'zf_tien',
    name: 'Tien Shinhan',
    saga: 'Z Fighters · Crane School',
    category: 'Z_FIGHTER',
    difficultyTier: 3,
    difficultyLabel: 'Tier III · Hard',
    powerLevel: 1200000,
    maxHp: 95000,
    attackPower: 1080,
    signatureMove: 'Neo Tri-Beam',
    rewardZeni: 9000,
    rewardSenzu: 2,
    rewardPowerBoost: 18000,
    accentColor: '#22C55E',
    avatarInitials: 'TN',
    description: 'Relentless martial arts master whose Neo Tri-Beam delivers explosive Ki pressure.',
    baseAge: 27,
  },
  {
    id: 'zf_piccolo',
    name: 'Piccolo',
    saga: 'Z Fighters · Namekian Sage',
    category: 'Z_FIGHTER',
    difficultyTier: 4,
    difficultyLabel: 'Tier IV · Very Hard',
    powerLevel: 450000000,
    maxHp: 1150000,
    attackPower: 2250,
    signatureMove: 'Special Beam Cannon',
    rewardZeni: 48000,
    rewardSenzu: 2,
    rewardPowerBoost: 450000,
    accentColor: '#10B981',
    avatarInitials: 'PC',
    description: 'Kami-fused Namekian tactician who regenerates 3% HP every 3 turns and charges piercing Special Beam Cannons.',
    baseAge: 18,
  },
  {
    id: 'zf_trunks',
    name: 'Future Trunks',
    saga: 'Z Fighters · Capsule Corp',
    category: 'Z_FIGHTER',
    difficultyTier: 5,
    difficultyLabel: 'Tier V · Very Hard',
    powerLevel: 1100000000,
    maxHp: 5400000,
    attackPower: 4100,
    signatureMove: 'Burning Attack',
    rewardZeni: 135000,
    rewardSenzu: 2,
    rewardPowerBoost: 1100000,
    accentColor: '#A855F7',
    avatarInitials: 'TR',
    description: 'Time-traveling Super Saiyan swordsman combining disciplined guard breaking with Burning Attack blasts.',
    baseAge: 17,
  },
  {
    id: 'zf_gohan',
    name: 'Ultimate Gohan',
    saga: 'Z Fighters · Mystic Unleashed',
    category: 'Z_FIGHTER',
    difficultyTier: 6,
    difficultyLabel: 'Tier VI · Extreme',
    powerLevel: 32000000000,
    maxHp: 36000000,
    attackPower: 6900,
    signatureMove: 'Burst Kamehameha',
    rewardZeni: 320000,
    rewardSenzu: 3,
    rewardPowerBoost: 6800000,
    accentColor: '#38BDF8',
    avatarInitials: 'GH',
    description: 'Elder Kai’s unleashed potential grants tireless speed and relentless Burst Kamehameha barrages.',
    baseAge: 18,
  },
  {
    id: 'zf_vegeta',
    name: 'Vegeta (Z Fighter)',
    saga: 'Z Fighters · Saiyan Prince',
    category: 'Z_FIGHTER',
    difficultyTier: 8,
    difficultyLabel: 'Tier VIII · Brutal',
    powerLevel: 4500000000000,
    maxHp: 320000000,
    attackPower: 13800,
    signatureMove: 'Final Flash',
    rewardZeni: 720000,
    rewardSenzu: 4,
    rewardPowerBoost: 42000000,
    accentColor: '#3B82F6',
    avatarInitials: 'VG',
    description: 'The Prince of Saiyans sparring at full pride—enrages below 60% HP with devastating Final Flash volleys.',
    baseAge: 30,
  },
  {
    id: 'zf_goku',
    name: 'Goku (Z Fighter)',
    saga: 'Z Fighters · Earth’s Champion',
    category: 'Z_FIGHTER',
    difficultyTier: 9,
    difficultyLabel: 'Tier IX · Nightmare',
    powerLevel: 10000000000000,
    maxHp: 1450000000,
    attackPower: 29000,
    signatureMove: 'Super Kamehameha',
    rewardZeni: 1250000,
    rewardSenzu: 5,
    rewardPowerBoost: 85000000,
    accentColor: '#F59E0B',
    avatarInitials: 'GK',
    description: 'Martial arts legend who uses Instant Transmission to occasionally evade Strike Combos while charging Super Kamehameha.',
    baseAge: 25,
  },
];

export const DEFAULT_PLAYER_BIRTH_YEAR = 732;

export const INITIAL_PLAYER_PROGRESS: PlayerProgress = {
  warriorName: 'Kakarot',
  raceId: 'saiyan',
  basePowerLevel: 1500,
  strength: 10,
  kiControl: 10,
  speed: 10,
  endurance: 10,
  maxKi: 100,
  stamina: 100,
  maxStamina: 100,
  zeni: 250,
  senzuBeans: 2,
  zenkaiCharge: 0,
  zenkaiCount: 0,
  activeFormId: 'base',
  kaiokenMultiplier: 5,
  suppressedPowerLevel: null,
  unlockedForms: ['base'],
  formMastery: {
    base: 100,
    half_base: 100,
    human_base: 100,
    nam_base: 100,
    fr_first: 100,
    maj_fat: 100,
    and_imperfect: 100,
  },
  activeGravityId: 'g1',
  customGravityMultiplier: 1,
  unlockedGravityIds: ['g1'],
  activeKaiPlanetId: 'earth',
  unlockedKaiPlanetIds: [...DEFAULT_UNLOCKED_KAI_PLANETS],
  ownedGearIds: [],
  defeatedBossIds: [],
  totalDrillsCompleted: 0,
  maxWeightLifted: 0,
  maxPushups: 0,
  maxSitups: 0,
  maxSpeedDrills: 0,
  dailyClaims: {},
  lastClaimDate: '',
  claimedAchievements: {},
  dragonBallsCollected: [],
  namekDragonBallsCollected: [],
  superDragonBallsCollected: [],
  earthDragonBallUses: 0,
  hasImmortality: false,
  hasGodhood: false,
  wishesGrantedCount: 0,
  wishHistory: [],
  totalBattlesWon: 0,
  totalDamageDealt: 0,
  bossDefeatCounts: {},
  isDead: false,
  afterlifeEndsAt: null,
  afterlifeDeathsCount: 0,
  otherworldTraining: INITIAL_OTHERWORLD_TRAINING,
  worldYear: 750,
  birthWorldYear: DEFAULT_PLAYER_BIRTH_YEAR,
  nextTournamentYear: 750,
  tournamentEdition: 21,
  tournamentsWon: 0,
  tournamentsEntered: 0,
  tournamentHistory: [],
  topWins: 0,
  topEntered: 0,
  topHistory: [],
  otherworldWins: 0,
  otherworldEntered: 0,
  otherworldHistory: [],
};

export const AFTERLIFE_DURATION_MS = 1 * 60 * 60 * 1000; // 1 hour

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }
  if (mins > 0) {
    return `${mins}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${secs}s`;
}

export function getEffectiveStats(player: PlayerProgress): {
  strength: number;
  kiControl: number;
  speed: number;
  endurance: number;
  spirit: SpiritMultiplierSummary;
} {
  const spirit = getSpiritMultiplierSummary(player);
  return {
    strength: Math.max(1, Math.round((player.strength ?? 10) * spirit.strengthMult)),
    kiControl: Math.max(1, Math.round((player.kiControl ?? 10) * spirit.kiMult)),
    speed: Math.max(1, Math.round((player.speed ?? 10) * spirit.speedMult)),
    endurance: Math.max(1, Math.round((player.endurance ?? 10) * spirit.enduranceMult)),
    spirit,
  };
}

export function computePlayerMaxHp(player: PlayerProgress): number {
  const effectiveStats = getEffectiveStats(player);
  const trainingVolume =
    (player.totalDrillsCompleted ?? 0) * 12 +
    (player.maxWeightLifted > 0 ? Math.sqrt(player.maxWeightLifted) * 6 : 0) +
    (player.maxPushups ?? 0) * 2 +
    (player.maxSitups ?? 0) * 2 +
    (player.maxSpeedDrills ?? 0) * 2;
  const baseHp =
    350 +
    effectiveStats.endurance * 25 +
    Math.sqrt(player.basePowerLevel ?? 1500) * 10 +
    trainingVolume;
  const withImmortality = player.hasImmortality ? baseHp * 1.3 : baseHp;
  return Math.round(withImmortality * effectiveStats.spirit.maxHpMult);
}

export const INITIAL_AFTERLIFE_TRAINING: AfterlifeTrainingSession = {
  enabled: true,
  powerLevelGained: 0,
  strengthGained: 0,
  kiControlGained: 0,
  speedGained: 0,
  enduranceGained: 0,
  masteryXpGained: 0,
  ticksCompleted: 0,
};

export function getMaxUnlockedGravity(player: PlayerProgress): number {
  const unlocked = GRAVITY_TIERS.filter((g) => player.unlockedGravityIds.includes(g.id));
  if (unlocked.length === 0) return 1;
  return Math.max(...unlocked.map((g) => g.multiplier));
}

export function getEffectiveGravityConfig(player: PlayerProgress): {
  multiplier: number;
  maxUnlocked: number;
  gainBoost: number;
  staminaCost: number;
  name: string;
} {
  const maxUnlocked = getMaxUnlockedGravity(player);
  const activeTier =
    GRAVITY_TIERS.find((g) => g.id === player.activeGravityId) ?? GRAVITY_TIERS[0];
  const rawMult =
    typeof player.customGravityMultiplier === 'number' && !Number.isNaN(player.customGravityMultiplier)
      ? player.customGravityMultiplier
      : activeTier.multiplier;
  const multiplier = Math.max(1, Math.min(maxUnlocked, Math.round(rawMult)));

  // Piecewise smooth curve across canonical gravity tier anchors (1, 10, 100, 300, 500)
  const anchors: Array<{ g: number; boost: number }> = [
    { g: 1, boost: 1 },
    { g: 10, boost: 18 },
    { g: 100, boost: 320 },
    { g: 300, boost: 2800 },
    { g: 500, boost: 18000 },
  ];

  let gainBoost = 1;
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    if (multiplier >= a.g && multiplier <= b.g) {
      const t = (multiplier - a.g) / (b.g - a.g);
      gainBoost = Math.round((a.boost + (b.boost - a.boost) * Math.pow(t, 1.35)) * 10) / 10;
      break;
    }
  }
  if (multiplier >= 500) gainBoost = 18000;

  const staminaCost = Math.round(20 + Math.sqrt(multiplier / 500) * 20);
  const chamberLabel =
    multiplier >= 500
      ? 'Divine Beerus Realm'
      : multiplier >= 300
      ? 'Hyperbolic Gravity'
      : multiplier >= 100
      ? 'Capsule Gravity Chamber'
      : multiplier >= 10
      ? 'High-Gravity Pod'
      : 'Earth Dojo Gravity';

  return {
    multiplier,
    maxUnlocked,
    gainBoost,
    staminaCost,
    name: `${multiplier}x ${chamberLabel}`,
  };
}

export function computeAfterlifeTickRates(player: PlayerProgress) {
  const activeGravity = getEffectiveGravityConfig(player);
  const gravityFactor = Math.min(4.5, Math.sqrt(activeGravity.gainBoost));
  const baseStatStep = Math.max(1, Math.round(gravityFactor * 0.65));
  const safeBasePL =
    typeof player.basePowerLevel === 'number' && Number.isFinite(player.basePowerLevel)
      ? Math.min(player.basePowerLevel, 1e24)
      : 1500;

  const owState = sanitizeOtherworldTraining(player.otherworldTraining);
  const masterId = owState.activeMasterId;

  const powerGain = Math.max(
    60,
    Math.round(
      (75 + safeBasePL * 0.0018) *
        gravityFactor *
        (masterId === 'grand_kai' ? 1.32 : 1.15) *
        (player.raceId === 'android' ? 1.12 : 1)
    )
  );
  const strengthGain = Math.max(
    1,
    Math.round(
      baseStatStep *
        (player.raceId === 'frieza' ? 1.15 : 1) *
        (masterId === 'south_kai' ? 1.6 : 1)
    )
  );
  const kiGain = Math.max(
    1,
    Math.round(
      baseStatStep *
        (player.raceId === 'human' ? 1.15 : 1) *
        (masterId === 'west_kai' ? 1.6 : 1)
    )
  );
  const speedGain = Math.max(
    1,
    Math.round(
      baseStatStep *
        (player.raceId === 'human' ? 1.15 : 1) *
        (masterId === 'east_kai' ? 1.6 : 1)
    )
  );
  const enduranceGain = Math.max(
    1,
    Math.round(
      baseStatStep *
        (player.raceId === 'namekian' ? 1.15 : 1) *
        (masterId === 'grand_kai' ? 1.6 : 1)
    )
  );
  const masteryGain = masterId === 'west_kai' ? 2 : 1;
  const zenkaiGain = player.raceId === 'saiyan' ? 1 : 0;
  const spiritXpGain = 5;

  return {
    powerGain,
    strengthGain,
    kiGain,
    speedGain,
    enduranceGain,
    masteryGain,
    zenkaiGain,
    spiritXpGain,
    masterId,
  };
}

export type AutoTrainFocus = 'BALANCED' | 'STRENGTH' | 'KI' | 'SPEED' | 'ENDURANCE';

export function computeDojoAutoCycleReward(player: PlayerProgress, focus: AutoTrainFocus) {
  const activeGravity = getEffectiveGravityConfig(player);
  const kaiPlanet = getActiveKaiPlanet(player);
  const gearMultiplier = player.ownedGearIds.reduce((acc, gearId) => {
    const item = TRAINING_GEAR.find((g) => g.id === gearId);
    return acc + (item ? item.gainMultiplierBonus : 0);
  }, 1);
  const race = getRaceById(player.raceId);
  const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.15;
  const majinStaminaFactor = player.raceId === 'majin' ? 0.85 : 1;
  const staminaCost = Math.max(
    1,
    Math.round(activeGravity.staminaCost * majinStaminaFactor * kaiPlanet.staminaCostMultiplier)
  );

  const gravityStatScale = Math.sqrt(activeGravity.multiplier);
  const androidPowerBonus = player.raceId === 'android' ? 1.12 : 1;
  const friezaStrBonus = player.raceId === 'frieza' ? 1.15 : 1;
  const humanKiSpdBonus = player.raceId === 'human' ? 1.15 : 1;
  const namekEndBonus = player.raceId === 'namekian' ? 1.15 : 1;

  const powerGain = Math.round(
    120 * activeGravity.gainBoost * gearMultiplier * formBoost * kaiPlanet.powerMultiplier * androidPowerBonus
  );
  const zeniGain = Math.round(
    55 * Math.sqrt(activeGravity.gainBoost) * kaiPlanet.zeniMultiplier * androidPowerBonus
  );

  let strengthGain = Math.max(1, Math.round(1.8 * gravityStatScale));
  let kiGain = Math.max(1, Math.round(1.8 * gravityStatScale));
  let speedGain = Math.max(1, Math.round(1.8 * gravityStatScale));
  let enduranceGain = Math.max(1, Math.round(1.8 * gravityStatScale));

  if (focus === 'STRENGTH') {
    strengthGain = Math.max(2, Math.round(4 * gravityStatScale));
    enduranceGain = Math.max(1, Math.round(1.8 * gravityStatScale));
    kiGain = 1;
    speedGain = 1;
  } else if (focus === 'KI') {
    kiGain = Math.max(2, Math.round(4 * gravityStatScale));
    enduranceGain = Math.max(1, Math.round(1.8 * gravityStatScale));
    strengthGain = 1;
    speedGain = 1;
  } else if (focus === 'SPEED') {
    speedGain = Math.max(2, Math.round(4 * gravityStatScale));
    strengthGain = Math.max(1, Math.round(1.8 * gravityStatScale));
    kiGain = 1;
    enduranceGain = 1;
  } else if (focus === 'ENDURANCE') {
    enduranceGain = Math.max(2, Math.round(4 * gravityStatScale));
    strengthGain = Math.max(1, Math.round(1.8 * gravityStatScale));
    kiGain = 1;
    speedGain = 1;
  }

  strengthGain = Math.max(1, Math.round(strengthGain * kaiPlanet.strengthMultiplier * friezaStrBonus));
  kiGain = Math.max(1, Math.round(kiGain * kaiPlanet.kiMultiplier * humanKiSpdBonus));
  speedGain = Math.max(1, Math.round(speedGain * kaiPlanet.speedMultiplier * humanKiSpdBonus));
  enduranceGain = Math.max(1, Math.round(enduranceGain * kaiPlanet.enduranceMultiplier * namekEndBonus));

  const baseMasteryGain = 3 + Math.ceil(kaiPlanet.masteryBonusXp * 0.5);
  const masteryGain =
    player.raceId === 'half_saiyan' ? Math.round(baseMasteryGain * 1.2) : baseMasteryGain;

  return {
    powerGain,
    strengthGain,
    kiGain,
    speedGain,
    enduranceGain,
    zeniGain,
    zenkaiGain: player.raceId === 'saiyan' ? Math.round(6 * 1.15) : 0,
    masteryGain,
    staminaCost,
  };
}

export const TOURNAMENT_GAP_YEARS = 5;
export const TOURNAMENT_TIME_YEAR_MS = 22_000;

export const WEIGHT_MILESTONES_LBS = [
  5,
  50,
  500,
  5000,
  50000,
  250000,
  1000000,
];

export function getLiftCapacityLbs(player: PlayerProgress): number {
  const effectivePL = getEffectivePowerLevel(player);
  const effectiveStats = getEffectiveStats(player);
  const capacity =
    25 + effectiveStats.strength * 2.5 * Math.pow(Math.max(1, effectivePL / 1500), 0.55);
  return Math.min(2000000, Math.max(25, Math.round(capacity)));
}

export function getRaceById(raceId: WarriorRaceId): WarriorRace {
  return WARRIOR_RACES.find((r) => r.id === raceId) ?? WARRIOR_RACES[0];
}

export function getFormsForRace(raceId: WarriorRaceId): SaiyanForm[] {
  return RACE_FORMS[raceId] ?? SAIYAN_FORMS;
}

export const KAIOKEN_MULTIPLIERS = [
  5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100,
] as const;

export function isKaiokenFormId(id: SaiyanFormId): boolean {
  return id === 'kaioken' || id === 'human_kaioken' || id === 'nam_kaioken';
}

export function normalizeKaiokenMultiplier(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 5;
  const clamped = Math.max(5, Math.min(100, Math.round(value / 5) * 5));
  return clamped;
}

export function applyKaiokenScaling(form: SaiyanForm, kaiokenMultiplier?: number): SaiyanForm {
  if (!isKaiokenFormId(form.id) || typeof kaiokenMultiplier !== 'number') {
    return form;
  }
  const mult = normalizeKaiokenMultiplier(kaiokenMultiplier);
  const ratio = mult / 100;
  const isHuman = form.id === 'human_kaioken';
  const isNamekian = form.id === 'nam_kaioken';

  const kiDrainPerTurn = isHuman ? Math.round(5 + mult * 0.28) : Math.round(6 + mult * 0.3);
  const hpDrainPerTurn = Number(
    Math.max(0.02, (isNamekian ? 0.015 : 0.025) + ratio * 0.145).toFixed(3)
  );
  const evadeBonus = Number((0.07 + ratio * 0.17 + (isHuman ? 0.01 : 0)).toFixed(2));
  const strikeBonusPct = Math.round(12 + ratio * 18);
  const glowPx = Math.round(16 + ratio * 18);
  const glowAlpha = (0.6 + ratio * 0.32).toFixed(2);
  const sat = (1.3 + ratio * 0.45).toFixed(2);

  return {
    ...form,
    name: isNamekian ? `Namekian Kaioken x${mult}` : `Kaioken x${mult}`,
    shortName: `Kaioken x${mult}`,
    multiplier: mult,
    kiDrainPerTurn,
    hpDrainPerTurn,
    evadeBonus,
    hasLightning: mult >= 50,
    imageFilter: isNamekian
      ? `hue-rotate(30deg) saturate(${sat}) drop-shadow(0 0 ${glowPx}px rgba(239,68,68,${glowAlpha}))`
      : `saturate(${sat}) contrast(1.08) drop-shadow(0 0 ${glowPx}px rgba(239,68,68,${glowAlpha}))`,
    perkSummary: `${mult}x Power · +${strikeBonusPct}% Strike damage · ${(hpDrainPerTurn * 100).toFixed(1)}% HP recoil`,
  };
}

export function getFormById(
  id: SaiyanFormId,
  raceId?: WarriorRaceId,
  kaiokenMultiplier?: number
): SaiyanForm {
  if (raceId) {
    const raceMatch = getFormsForRace(raceId).find((f) => f.id === id);
    if (raceMatch) return applyKaiokenScaling(raceMatch, kaiokenMultiplier);
  }
  for (const forms of Object.values(RACE_FORMS)) {
    const found = forms.find((f) => f.id === id);
    if (found) return applyKaiokenScaling(found, kaiokenMultiplier);
  }
  const fallback = raceId ? getFormsForRace(raceId)[0] : SAIYAN_FORMS[0];
  return applyKaiokenScaling(fallback, kaiokenMultiplier);
}

export function getActivePlayerForm(player: PlayerProgress): SaiyanForm {
  return getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
}

export function getMasteryLevel(xp: number): number {
  if (xp >= 400) return 5;
  if (xp >= 280) return 4;
  if (xp >= 170) return 3;
  if (xp >= 80) return 2;
  return 1;
}

export function meetsFormPowerAndStatRequirements(
  player: PlayerProgress,
  form: SaiyanForm
): {
  meetsPL: boolean;
  meetsStat: boolean;
  meetsAll: boolean;
  missingSummary: string;
} {
  if (form.multiplier <= 1) {
    return { meetsPL: true, meetsStat: true, meetsAll: true, missingSummary: '' };
  }
  const effectiveStats = getEffectiveStats(player);
  const meetsPL = player.basePowerLevel >= form.unlockPowerLevel;
  const statReqs = form.unlockStats ?? (form.unlockStat ? [form.unlockStat] : []);
  const unmetStats = statReqs.filter(
    (req) => Math.max(player[req.stat], effectiveStats[req.stat]) < req.value
  );
  const meetsStat = unmetStats.length === 0;
  const missingParts: string[] = [];
  if (!meetsPL) {
    missingParts.push(`${formatPowerNumber(form.unlockPowerLevel)} Base PL`);
  }
  unmetStats.forEach((s) => missingParts.push(s.label));
  return {
    meetsPL,
    meetsStat,
    meetsAll: meetsPL && meetsStat,
    missingSummary: missingParts.join(', '),
  };
}

export function getTransformationAttemptInfo(
  player: PlayerProgress,
  form: SaiyanForm
): {
  meetsReqs: boolean;
  missingSummary: string;
  successChance: number;
  strainStaminaCost: number;
} {
  const reqCheck = meetsFormPowerAndStatRequirements(player, form);
  if (form.multiplier <= 1) {
    return {
      meetsReqs: true,
      missingSummary: '',
      successChance: 100,
      strainStaminaCost: 0,
    };
  }

  const masteryLv = getMasteryLevel(player.formMastery[form.id] ?? 0);
  const masteryBaseOdds: Record<number, number> = {
    1: 58,
    2: 72,
    3: 84,
    4: 94,
    5: 100,
  };
  let chance = masteryBaseOdds[masteryLv] ?? 58;

  if (form.multiplier >= 100000) chance -= 10;
  else if (form.multiplier >= 10000) chance -= 6;
  else if (form.multiplier >= 400) chance -= 3;

  const effectiveStats = getEffectiveStats(player);
  const plSurplusRatio =
    form.unlockPowerLevel > 0 ? player.basePowerLevel / form.unlockPowerLevel : 2;
  const plSurplusBonus = Math.min(8, Math.max(0, Math.floor((plSurplusRatio - 1) * 5)));
  const kiControlBonus = Math.min(8, Math.floor(effectiveStats.kiControl / 45));
  const fatiguePenalty = player.stamina < 25 ? 18 : 0;

  chance = masteryLv >= 5 ? 100 : Math.max(25, Math.min(100, chance + plSurplusBonus + kiControlBonus - fatiguePenalty));

  return {
    meetsReqs: reqCheck.meetsAll,
    missingSummary: reqCheck.missingSummary,
    successChance: chance,
    strainStaminaCost: 8,
  };
}

export const RACE_COMBAT_SKILLS: Record<WarriorRaceId, RaceCombatSkills> = {
  saiyan: {
    strikeName: 'Saiyan Rush Combo',
    ringBlowName: 'Meteor Crash',
    blastName: 'Kamehameha',
    guardName: 'Saiyan Guard',
    strikeMultiplier: 1.06,
    blastMultiplier: 1.04,
    ringPushBonus: 2,
    ringKiCost: 25,
    blastKiCost: 35,
    perkNote: '+6% Strike damage · +2% Ring Push',
  },
  human: {
    strikeName: 'Wolf Fang Fist',
    ringBlowName: 'Explosive Wave',
    blastName: 'Neo Tri-Beam',
    guardName: 'Turtle Guard',
    strikeMultiplier: 1.02,
    blastMultiplier: 1.05,
    ringPushBonus: 4,
    ringKiCost: 20,
    blastKiCost: 28,
    perkNote: '-7 Blast Ki cost · +4% Ring Push',
  },
  namekian: {
    strikeName: 'Mystic Arm Flurry',
    ringBlowName: 'Demon Hand Thrust',
    blastName: 'Special Beam Cannon',
    guardName: 'Namekian Guard',
    strikeMultiplier: 1.0,
    blastMultiplier: 1.12,
    ringPushBonus: 3,
    ringKiCost: 25,
    blastKiCost: 35,
    perkNote: '+12% Piercing Blast damage',
  },
  frieza: {
    strikeName: 'Emperor Tail Rush',
    ringBlowName: 'Psychic Shockwave',
    blastName: 'Death Beam Barrage',
    guardName: 'Tyrant Barrier',
    strikeMultiplier: 1.04,
    blastMultiplier: 1.08,
    ringPushBonus: 3,
    ringKiCost: 24,
    blastKiCost: 32,
    perkNote: '+8% Blast damage · Tyrant precision',
  },
  majin: {
    strikeName: 'Elastic Chaos Assault',
    ringBlowName: 'Candy Spin Slam',
    blastName: 'Vanishing Ball',
    guardName: 'Elastic Absorb',
    strikeMultiplier: 1.05,
    blastMultiplier: 1.05,
    ringPushBonus: 5,
    ringKiCost: 25,
    blastKiCost: 35,
    perkNote: '+5% Elastic Ring Knockback',
  },
  half_saiyan: {
    strikeName: 'Hybrid Rush Combo',
    ringBlowName: 'Super Explosive Wave',
    blastName: 'Father-Son Kamehameha',
    guardName: 'Hybrid Guard',
    strikeMultiplier: 1.08,
    blastMultiplier: 1.06,
    ringPushBonus: 3,
    ringKiCost: 22,
    blastKiCost: 32,
    perkNote: '+8% Strike & +6% Blast damage · Hybrid rage',
  },
  android: {
    strikeName: 'Bio-Cell Blitz',
    ringBlowName: 'Barrier Impact',
    blastName: 'Solar Kamehameha',
    guardName: 'Energy Barrier',
    strikeMultiplier: 1.04,
    blastMultiplier: 1.1,
    ringPushBonus: 3,
    ringKiCost: 22,
    blastKiCost: 30,
    perkNote: '-5 Blast Ki · +10% Solar Blast',
  },
};

export function getRaceCombatSkills(raceId: WarriorRaceId): RaceCombatSkills {
  return RACE_COMBAT_SKILLS[raceId] ?? RACE_COMBAT_SKILLS.saiyan;
}

export function getCombatModifiers(
  player: PlayerProgress,
  form: SaiyanForm,
  options?: { maxEvadeCap?: number }
) {
  const effStats = getEffectiveStats(player);
  const maxEvadeCap = options?.maxEvadeCap ?? 0.68;
  const godhoodDodgeBonus = player.hasGodhood ? 0.1 : 0;
  const godhoodDmgBonus = player.hasGodhood ? 1.2 : 1;
  const raceDmgBonus = player.raceId === 'frieza' ? 1.1 : 1;

  const baseEvade = Math.min(
    maxEvadeCap,
    form.evadeBonus * 0.8 +
      effStats.speed * 0.00024 +
      godhoodDodgeBonus +
      effStats.spirit.evadeBonus
  );
  const isAutonomousForm = form.evadeBonus >= 0.45;
  const specialEvadeRetention = isAutonomousForm ? 0.58 : 0.32;

  const kaiokenStrikeBonus =
    form.id === 'ssb_kaioken'
      ? 1.2
      : isKaiokenFormId(form.id)
      ? 1.12 + (form.multiplier / 100) * 0.18
      : 1;

  const blueBlastBonus =
    form.id === 'ssb' ||
    form.id === 'ssb_kaioken' ||
    form.id === 'human_god_ki' ||
    form.id === 'human_seraphic'
      ? 1.25
      : 1;

  const ssgHealPct = form.id === 'ssg' ? 0.04 : 0;
  const raceHealPct =
    player.raceId === 'majin' ? 0.04 : player.raceId === 'namekian' ? 0.03 : 0;
  const immortalHealPct = player.hasImmortality ? 0.08 : 0;
  const spiritHealPct = effStats.spirit.spiritRegenPct;

  const baseKiDrain =
    player.raceId === 'human' ? form.kiDrainPerTurn * 0.8 : form.kiDrainPerTurn;
  const effectiveKiDrain = Math.round(baseKiDrain * effStats.spirit.kiDrainMult);
  const androidKiGain = player.raceId === 'android' ? 5 : 0;

  return {
    effStats,
    baseEvade,
    specialEvadeRetention,
    isAutonomousForm,
    godhoodDodgeBonus,
    godhoodDmgBonus,
    raceDmgBonus,
    kaiokenStrikeBonus,
    blueBlastBonus,
    ssgHealPct,
    raceHealPct,
    immortalHealPct,
    spiritHealPct,
    effectiveKiDrain,
    androidKiGain,
  };
}

export function getUnsuppressedPowerLevel(player: PlayerProgress): number {
  const form = getActivePlayerForm(player);
  const masteryLv = getMasteryLevel(player.formMastery[player.activeFormId] ?? 0);
  const masteryBonus = 1 + (masteryLv - 1) * 0.12;
  const godhoodBonus = player.hasGodhood ? 1.5 : 1;
  const spirit = getSpiritMultiplierSummary(player);
  const safeBase =
    typeof player.basePowerLevel === 'number' && !Number.isNaN(player.basePowerLevel) && player.basePowerLevel >= 0
      ? player.basePowerLevel
      : 1500;
  return Math.floor(safeBase * form.multiplier * masteryBonus * godhoodBonus * spirit.powerMult);
}

export function getEffectivePowerLevel(player: PlayerProgress): number {
  const rawPL = getUnsuppressedPowerLevel(player);
  if (
    typeof player.suppressedPowerLevel === 'number' &&
    Number.isFinite(player.suppressedPowerLevel) &&
    player.suppressedPowerLevel >= 1
  ) {
    return Math.max(1, Math.min(rawPL, Math.floor(player.suppressedPowerLevel)));
  }
  return rawPL;
}

export function formatPowerNumber(num: number): string {
  if (typeof num !== 'number' || Number.isNaN(num)) return 'NaN';
  if (!Number.isFinite(num)) return '∞';
  if (num >= 1e30) return num.toExponential(2);
  if (num >= 1e27) return `${(num / 1e27).toFixed(2)}Oc`;
  if (num >= 1e24) return `${(num / 1e24).toFixed(2)}Sp`;
  if (num >= 1e21) return `${(num / 1e21).toFixed(2)}Sx`;
  if (num >= 1e18) return `${(num / 1e18).toFixed(2)}Qi`;
  if (num >= 1_000_000_000_000_000) return `${(num / 1_000_000_000_000_000).toFixed(2)}Qa`;
  if (num >= 1_000_000_000_000) return `${(num / 1_000_000_000_000).toFixed(2)}T`;
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  return num.toLocaleString('en-US');
}

export interface WarriorRank {
  title: string;
  minPL: number;
  badgeBg: string;
  textColor: string;
  borderColor: string;
}

const RANK_TIER_STYLES: Array<Omit<WarriorRank, 'title'>> = [
  { minPL: 0, badgeBg: 'bg-slate-800', textColor: 'text-slate-300', borderColor: 'border-slate-700' },
  { minPL: 5000, badgeBg: 'bg-emerald-950/80', textColor: 'text-emerald-300', borderColor: 'border-emerald-700/60' },
  { minPL: 25000, badgeBg: 'bg-blue-950/80', textColor: 'text-blue-300', borderColor: 'border-blue-700/60' },
  { minPL: 100000, badgeBg: 'bg-indigo-950/80', textColor: 'text-indigo-300', borderColor: 'border-indigo-700/60' },
  { minPL: 500000, badgeBg: 'bg-amber-950/80', textColor: 'text-amber-300', borderColor: 'border-amber-600/60' },
  { minPL: 2000000, badgeBg: 'bg-rose-950/80', textColor: 'text-rose-300', borderColor: 'border-rose-600/60' },
  { minPL: 10000000, badgeBg: 'bg-purple-950/80', textColor: 'text-purple-300', borderColor: 'border-purple-600/60' },
  { minPL: 50000000, badgeBg: 'bg-amber-500/20', textColor: 'text-amber-300', borderColor: 'border-amber-400' },
];

const RACE_RANK_TITLES: Record<WarriorRaceId, string[]> = {
  saiyan: [
    'Low-Class Saiyan',
    'Mid-Class Saiyan',
    'Saiyan Elite',
    'Super Saiyan Warrior',
    'Ascended Super Saiyan',
    'Legendary Super Saiyan',
    'Super Saiyan God',
    'Ultra Instinct Saiyan',
  ],
  human: [
    'Earthling Martial Artist',
    'Earthling Dojo Master',
    'Human Z-Fighter',
    'Earthling Prodigy',
    'Grandmaster Earthling',
    'Ultimate Earthling',
    'Divine Ki Earthling',
    'Ultra Instinct Earthling',
  ],
  namekian: [
    'Namekian Warrior',
    'Namekian Dragon Clan',
    'Super Namekian',
    'Fused Namekian Sage',
    'Awakened Namekian',
    'Orange Namekian',
    'Divine Namekian',
    'Namekian Dragon God',
  ],
  frieza: [
    'Frieza Race Warrior',
    'Frieza Race Enforcer',
    'Frieza Clan Tyrant',
    'Final Form Frieza Race',
    'Frieza Race Emperor',
    'Golden Frieza Race',
    'Destroyer-Tier Frieza Race',
    'Black Frieza Race Sovereign',
  ],
  majin: [
    'Innocent Majin',
    'Evil Majin',
    'Super Majin',
    'Awakened Majin',
    'Pure Majin',
    'Demon Realm Majin',
    'Destroyer Majin',
    'Ultra Majin',
  ],
  android: [
    'Imperfect Bio-Android',
    'Semi-Perfect Bio-Android',
    'Overclocked Bio-Android',
    'Perfect Bio-Android',
    'Super Perfect Bio-Android',
    'Cell-X Bio-Android',
    'Max Core Bio-Android',
    'Omega Bio-Android',
  ],
  half_saiyan: [
    'Half-Breed Prodigy',
    'Hybrid Fighter',
    'Super Saiyan Hybrid',
    'Ascended Half-Breed',
    'Super Saiyan 2 Hybrid',
    'Mystic Half-Breed',
    'Ultimate Hybrid Zenith',
    'Ultra Instinct Half-Breed',
  ],
};

export function getRanksForRace(raceId: WarriorRaceId = 'saiyan'): WarriorRank[] {
  const titles = RACE_RANK_TITLES[raceId] ?? RACE_RANK_TITLES.saiyan;
  return RANK_TIER_STYLES.map((style, idx) => ({
    ...style,
    title: titles[idx] ?? titles[0],
  }));
}

export const WARRIOR_RANKS: WarriorRank[] = getRanksForRace('saiyan');

export function getWarriorRank(powerLevel: number, raceId: WarriorRaceId = 'saiyan'): WarriorRank {
  const titles = RACE_RANK_TITLES[raceId] ?? RACE_RANK_TITLES.saiyan;
  let matchedIdx = 0;
  for (let i = 0; i < RANK_TIER_STYLES.length; i++) {
    if (powerLevel >= RANK_TIER_STYLES[i].minPL) {
      matchedIdx = i;
    }
  }
  return {
    ...RANK_TIER_STYLES[matchedIdx],
    title: titles[matchedIdx] ?? titles[0],
  };
}

export const TOURNAMENT_CHALLENGERS: TournamentFighter[] = [
  {
    id: 'wmt_jackie_chun',
    name: 'Jackie Chun',
    originLabel: 'Budokai Legend · Turtle Style',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 2,
    difficultyLabel: 'Tier II · Master',
    powerLevel: 12000,
    maxHp: 14000,
    attackPower: 430,
    signatureMove: 'MAX Power Kamehameha',
    accentColor: '#F59E0B',
    avatarInitials: 'JC',
    description: 'Disguised martial arts grandmaster wielding Sleepy Boy hypnosis and lightning-fast counter footwork.',
    ringPushResist: 1.1,
  },
  {
    id: 'wmt_nam',
    name: 'Nam',
    originLabel: 'Budokai Contender · Aerial Monk',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 1,
    difficultyLabel: 'Tier I · Challenger',
    powerLevel: 2200,
    maxHp: 3400,
    attackPower: 250,
    signatureMove: 'Cross-Arm Dive',
    accentColor: '#38BDF8',
    avatarInitials: 'NM',
    description: 'Focused desert warrior fighting for his village with soaring leaps and precise ring-edge awareness.',
    ringPushResist: 1.0,
  },
  {
    id: 'wmt_king_chappa',
    name: 'King Chappa',
    originLabel: 'Budokai Former Champion',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 2,
    difficultyLabel: 'Tier II · Veteran',
    powerLevel: 9500,
    maxHp: 11000,
    attackPower: 380,
    signatureMove: 'Eight-Arm Fist',
    accentColor: '#F97316',
    avatarInitials: 'KC',
    description: 'Undefeated past tournament victor whose eight-arm flurry threatens instant Ring Outs.',
    ringPushResist: 1.05,
  },
  {
    id: 'wmt_giran',
    name: 'Giran',
    originLabel: 'Budokai Monster Division',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 1,
    difficultyLabel: 'Tier I · Heavyweight',
    powerLevel: 3100,
    maxHp: 4900,
    attackPower: 270,
    signatureMove: 'Merry-Go-Round Gum',
    accentColor: '#10B981',
    avatarInitials: 'GR',
    description: 'Heavy-scaled bruiser who anchors near the ring center and traps nimble rivals with elastic gum.',
    ringPushResist: 1.22,
  },
  {
    id: 'wmt_tambourine',
    name: 'Tambourine',
    originLabel: 'Demon Clan Assassin',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 2,
    difficultyLabel: 'Tier II · Ruthless',
    powerLevel: 24000,
    maxHp: 22000,
    attackPower: 560,
    signatureMove: 'Demon Wing Barrage',
    accentColor: '#22C55E',
    avatarInitials: 'TB',
    description: 'Winged Demon Clan striker hunting World Tournament finalists with diving aerial rushes.',
    ringPushResist: 0.95,
  },
  {
    id: 'wmt_hercule',
    name: 'Hercule Satan',
    originLabel: 'World Champion · Satan City',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 1,
    difficultyLabel: 'Tier I · Showman',
    powerLevel: 1500,
    maxHp: 2600,
    attackPower: 195,
    signatureMove: 'Dynamite Kick',
    accentColor: '#EAB308',
    avatarInitials: 'HS',
    description: 'Reigning crowd-favorite World Champion with booming theatrics and surprising ring survival.',
    ringPushResist: 0.9,
    baseAge: 36,
  },
  {
    id: 'wmt_videl',
    name: 'Videl',
    originLabel: 'Budokai Challenger · Orange Star',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 2,
    difficultyLabel: 'Tier II · Nimble',
    powerLevel: 16500,
    maxHp: 16500,
    attackPower: 490,
    signatureMove: 'Eagle Kick Rush',
    accentColor: '#EC4899',
    avatarInitials: 'VD',
    description: 'Fierce flight-trained martial artist combining relentless kicks with sharp defensive timing.',
    ringPushResist: 0.95,
    baseAge: 18,
  },
  {
    id: 'wmt_mighty_mask',
    name: 'Mighty Mask',
    originLabel: 'Budokai Mystery Entrant',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 4,
    difficultyLabel: 'Tier IV · Wildcard',
    powerLevel: 26000000,
    maxHp: 1450000,
    attackPower: 2550,
    signatureMove: 'Twin Super Ki Volley',
    accentColor: '#A855F7',
    avatarInitials: 'MM',
    description: 'Suspiciously agile masked contender hiding twin Super Saiyan energy blasts inside one robe.',
    ringPushResist: 0.92,
    baseAge: 9,
  },
  {
    id: 'wmt_spopovich',
    name: 'Spopovich',
    originLabel: 'Budokai Majin Contender',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 3,
    difficultyLabel: 'Tier III · Berserker',
    powerLevel: 420000,
    maxHp: 240000,
    attackPower: 1220,
    signatureMove: 'Majin Crasher',
    accentColor: '#EF4444',
    avatarInitials: 'SP',
    description: 'Mark-empowered brawler who shrugs off heavy strikes and relentlessly pushes rivals toward the edge.',
    ringPushResist: 1.18,
    baseAge: 34,
  },
  {
    id: 'wmt_pikkon',
    name: 'Pikkon',
    originLabel: 'Other World Tournament Champion',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 5,
    difficultyLabel: 'Tier V · Extreme',
    powerLevel: 480000000,
    maxHp: 12500000,
    attackPower: 4900,
    signatureMove: 'Thunder Flash',
    accentColor: '#34D399',
    avatarInitials: 'PK',
    description: 'West Quadrant champion from the Other World Budokai—unleashes scorching Thunder Flash knockbacks.',
    ringPushResist: 1.12,
    baseAge: 120,
  },
  {
    id: 'wmt_uub',
    name: 'Uub',
    originLabel: '28th Budokai Prodigy',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 6,
    difficultyLabel: 'Tier VI · Extreme',
    powerLevel: 1900000000,
    maxHp: 46000000,
    attackPower: 7100,
    signatureMove: 'Latent Majin Wave',
    accentColor: '#F472B6',
    avatarInitials: 'UB',
    description: 'Pure-hearted village prodigy whose dormant Majin power explodes as tournament rounds intensify.',
    ringPushResist: 1.05,
    baseAge: 10,
  },
  {
    id: 'wmt_frost',
    name: 'Frost',
    originLabel: 'Universe 6 Tournament Tactician',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 6,
    difficultyLabel: 'Tier VI · Ruthless',
    powerLevel: 3100000000,
    maxHp: 64000000,
    attackPower: 8200,
    signatureMove: 'Chaos Beam',
    accentColor: '#60A5FA',
    avatarInitials: 'FS',
    description: 'Cunning tournament duelist from Universe 6 who exploits momentary lapses in ring footwork.',
    ringPushResist: 1.0,
    baseAge: 58,
  },
  {
    id: 'wmt_cabba',
    name: 'Cabba',
    originLabel: 'Universe 6 Sadala Elite',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 7,
    difficultyLabel: 'Tier VII · Brutal',
    powerLevel: 9200000000,
    maxHp: 170000000,
    attackPower: 10200,
    signatureMove: 'Galick Cannon',
    accentColor: '#818CF8',
    avatarInitials: 'CB',
    description: 'Honorable Universe 6 Saiyan whose Super Saiyan surges test both ring discipline and raw power.',
    ringPushResist: 1.05,
    baseAge: 17,
  },
  {
    id: 'wmt_hit',
    name: 'Hit',
    originLabel: 'Universe 6 Ace · Time-Skip',
    sourceCategory: 'BUDOKAI',
    difficultyTier: 9,
    difficultyLabel: 'Tier IX · Nightmare',
    powerLevel: 145000000000,
    maxHp: 980000000,
    attackPower: 22500,
    signatureMove: 'Time-Skip Flash Fist',
    accentColor: '#C084FC',
    avatarInitials: 'HT',
    description: 'Legendary Universe 6 champion whose 0.5-second Time-Skip strikes shatter unprepared guards.',
    ringPushResist: 1.15,
    baseAge: 1000,
  },
];

export function getPlayerAge(player: Pick<PlayerProgress, 'worldYear' | 'birthWorldYear'>): number {
  const worldYr = typeof player.worldYear === 'number' && Number.isFinite(player.worldYear) ? player.worldYear : 750;
  const birthYr =
    typeof player.birthWorldYear === 'number' && Number.isFinite(player.birthWorldYear)
      ? player.birthWorldYear
      : DEFAULT_PLAYER_BIRTH_YEAR;
  return Math.max(1, Math.round(worldYr - birthYr));
}

export function getFighterAgeText(
  fighter: { baseAge?: number; ageLabel?: string },
  worldYear = 750
): string {
  if (fighter.ageLabel) return fighter.ageLabel;
  if (typeof fighter.baseAge === 'number' && Number.isFinite(fighter.baseAge)) {
    const yearsPassed = Math.max(0, worldYear - 750);
    return `${Math.max(1, Math.round(fighter.baseAge + yearsPassed))} yrs`;
  }
  return 'Unknown Age';
}

export function getAllTournamentEligibleFighters(): TournamentFighter[] {
  const fromSaga: TournamentFighter[] = SAGA_BOSSES.filter(
    (b) => !b.isUndefeatable && !b.isNearImpossible
  ).map((b) => ({
    id: b.id,
    name: b.name,
    originLabel: `Saga Fighter · ${b.saga}`,
    sourceCategory: 'SAGA_BOSS',
    difficultyTier: b.difficultyTier,
    difficultyLabel: b.difficultyLabel,
    powerLevel: b.powerLevel,
    maxHp: b.maxHp,
    attackPower: b.attackPower,
    signatureMove: b.signatureMove,
    accentColor: b.accentColor,
    avatarInitials: b.avatarInitials,
    description: b.description,
    ringPushResist: Math.min(1.25, 0.95 + b.difficultyTier * 0.03),
    baseAge: b.baseAge,
    ageLabel: b.ageLabel,
  }));

  const fromZ: TournamentFighter[] = Z_FIGHTERS.map((z) => ({
    id: z.id,
    name: z.name,
    originLabel: `Z Fighter · ${z.saga.replace('Z Fighters · ', '')}`,
    sourceCategory: 'Z_FIGHTER',
    difficultyTier: z.difficultyTier,
    difficultyLabel: z.difficultyLabel,
    powerLevel: z.powerLevel,
    maxHp: z.maxHp,
    attackPower: z.attackPower,
    signatureMove: z.signatureMove,
    accentColor: z.accentColor,
    avatarInitials: z.avatarInitials,
    description: z.description,
    ringPushResist: Math.min(1.22, 0.94 + z.difficultyTier * 0.03),
    baseAge: z.baseAge,
    ageLabel: z.ageLabel,
  }));

  return [...TOURNAMENT_CHALLENGERS, ...fromZ, ...fromSaga];
}

function shuffleCopy<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function drawRandomTournamentPool(poolSize = 12): TournamentFighter[] {
  const all = getAllTournamentEligibleFighters();
  const sagaAndZ = shuffleCopy(
    all.filter((f) => f.sourceCategory === 'SAGA_BOSS' || f.sourceCategory === 'Z_FIGHTER')
  );
  const budokai = shuffleCopy(all.filter((f) => f.sourceCategory === 'BUDOKAI'));

  // Guarantee a rich mix of random Saga/Z Fighters and World Tournament contenders
  const pickedSaga = sagaAndZ.slice(0, Math.min(5, sagaAndZ.length));
  const pickedBudokai = budokai.slice(0, Math.min(5, budokai.length));
  const chosenIds = new Set([...pickedSaga, ...pickedBudokai].map((f) => f.id));

  const remaining = shuffleCopy(all.filter((f) => !chosenIds.has(f.id)));
  const combined = [...pickedSaga, ...pickedBudokai, ...remaining].slice(0, poolSize);
  return shuffleCopy(combined);
}

export function getScaledSagaBoss(boss: SagaBoss, worldYear: number): SagaBoss {
  const yearsPassed = Math.max(0, worldYear - 750);
  if (yearsPassed === 0 || boss.isUndefeatable) return boss;

  // Bounded logarithmic progression keeps later world years rewarding without overflowing to Infinity
  const logFactor = Math.log1p(yearsPassed / 12);
  const tierFactor = 1 + boss.difficultyTier * 0.035;
  const plMultiplier = Math.min(3.5, 1 + logFactor * 0.45 * tierFactor);
  const hpMultiplier = Math.min(2.6, 1 + logFactor * 0.32 * tierFactor);
  const atkMultiplier = Math.min(2.1, 1 + logFactor * 0.22 * tierFactor);

  return {
    ...boss,
    powerLevel: Math.round(boss.powerLevel * plMultiplier),
    maxHp: Math.round(boss.maxHp * hpMultiplier),
    attackPower: Math.round(boss.attackPower * atkMultiplier),
  };
}


