import {
  AfterlifeTrainingState,
  GearItem,
  GravityChamberClothing,
  GravityTier,
  KaiPlanet,
  KaiPlanetId,
  PlayerProgress,
  SagaBoss,
  SaiyanClassId,
  SaiyanForm,
  SaiyanFormId,
  TrainingActivityEntry,
  WarriorAlignment,
  WarriorRace,
  WarriorRaceId,
} from '../types/game';
import {
  getActiveFusionConfig,
  getActiveMentorModifiers,
  hasCapsuleTech,
} from './mentorsData';
import {
  DEFAULT_POTENTIAL_UPGRADES,
  getActiveAllyBonuses,
  getActiveZSoulModifiers,
  getPotentialBonuses,
} from './enhancementsData';

export const ASSETS = {
  dojoChamber: '/src/assets/images/dojo_capsule_chamber_1795573600546.jpg',
  arenaWasteland: '/src/assets/images/arena_wasteland_1795573600247.jpg',
  worldTournamentArena: '/src/assets/images/world_tournament_arena_1795641125813.jpg',
  topArena: '/src/assets/images/tournament_of_power_arena_1795641349001.jpg',
  otherworldPalace: '/src/assets/images/otherworld_grand_kai_palace_1796027231244.jpg',
  galaxyCosmos: '/src/assets/images/dragon_galaxy_cosmos_1796027231577.jpg',
  shenronSky: '/src/assets/images/shenron_summon_sky_1796027231417.jpg',
  shenronDragon: '/src/assets/images/shenron_earth_dragon_1796232604576.jpg',
  porungaDragon: '/src/assets/images/porunga_namek_dragon_1796232606054.jpg',
  superShenronDragon: '/src/assets/images/super_shenron_dragon_1796232606192.jpg',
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
    passiveDescription: 'Exclusive Saiyan Zenkai Surge (+8% Base PL breakthroughs) & full Super Saiyan evolution.',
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
    passiveDescription: '+20% Form Mastery XP gains · Access to Super Saiyan, Mystic & Beast evolution.',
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
    passiveDescription: '+15% Ki & Speed drill gains · Focused Turtle & Crane School mastery forms.',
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
    tagline: 'Mystic Dragon Clan & Warrior Clan sages wielding Namekian fusion and Orange Piccolo power.',
    passiveTitle: 'Namekian Resilience',
    passiveDescription: '+15% Endurance gains from drills · Great Namekian, Power Awakening & Orange Piccolo forms.',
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
    passiveDescription: '+15% Strength gains from drills · Shed forms into Golden & Black Evolution.',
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
    tagline: 'Ancient chaotic beings with elastic bodies, boundless stamina, and absorption mastery.',
    passiveTitle: 'Elastic Stamina',
    passiveDescription: '15% lower Dojo stamina cost · Evil, Super, Absorbed & Kid Buu forms.',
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
    tagline: 'Engineered apex combatants powered by perpetual Ki reactors and Cell evolution.',
    passiveTitle: 'Perpetual Reactor',
    passiveDescription: '+12% Power Level & Zeni gains from drills · Imperfect, Semi-Perfect, Perfect & Super Perfect forms.',
    accentColor: '#22D3EE',
    accentText: 'text-cyan-300',
    badgeBg: 'bg-cyan-950/70',
    borderColor: 'border-cyan-500/60',
    baseFormId: 'and_imperfect',
  },
  {
    id: 'god_of_destruction',
    name: 'God of Destruction',
    shortName: 'Destroyer',
    tagline: 'Divine deities of universal erasure wielding Hakai and absolute celestial authority.',
    passiveTitle: 'Hakai Authority',
    passiveDescription: '+30% battle damage, +15% HP regeneration per turn, & divine erasure. Ultra Instinct is their only transformation.',
    accentColor: '#F43F5E',
    accentText: 'text-rose-400',
    badgeBg: 'bg-rose-950/70',
    borderColor: 'border-rose-500/60',
    baseFormId: 'destroyer_base',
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
    description: 'King Kai’s crimson amplification technique unlocked Over 8,000! Scalable from x5 up to x20.',
    perkSummary: '5x–20x Power · +17–30% Strike damage · Scaling HP recoil',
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
    id: 'lssj',
    name: "Broly's Legendary Super Saiyan",
    shortName: 'Broly LSSJ',
    multiplier: 125,
    kiDrainPerTurn: 16,
    hpDrainPerTurn: 0,
    evadeBonus: 0.14,
    unlockPowerLevel: 4200000,
    unlockStat: { stat: 'strength', value: 42, label: '42 Strength' },
    requiresLegendaryBloodline: true,
    auraColor: '#84CC16',
    auraSecondary: '#FACC15',
    accentText: 'text-lime-300',
    borderGlow: 'border-lime-400/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(36deg) saturate(1.45) contrast(1.18) drop-shadow(0 0 20px rgba(132,204,22,0.75))',
    hasLightning: true,
    description:
      "Broly's rare bloodline-exclusive emerald Super Saiyan form surging with overflowing berserker Ki.",
    perkSummary: "125x Power · Broly Legendary Bloodline exclusive",
  },
  {
    id: 'ussj2',
    name: 'Super Saiyan Grade 2 (Super Vegeta)',
    shortName: 'SSJ Grade 2',
    multiplier: 75,
    kiDrainPerTurn: 17,
    hpDrainPerTurn: 0,
    evadeBonus: 0.14,
    unlockPowerLevel: 5500000,
    unlockStat: { stat: 'strength', value: 48, label: '48 Strength' },
    unlockPriorFormMastery: { formId: 'ssj1', level: 1, label: 'SSJ Mastery Lv. 1' },
    auraColor: '#FACC15',
    auraSecondary: '#60A5FA',
    accentText: 'text-amber-200',
    borderGlow: 'border-amber-300/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.15) brightness(1.08) drop-shadow(0 0 18px rgba(250,204,21,0.65))',
    hasLightning: false,
    description: 'Super Vegeta’s Grade 2 ascended state balancing increased power and speed.',
    perkSummary: '75x Power · Balanced power & speed · +14% Evade',
  },
  {
    id: 'ussj',
    name: 'Super Saiyan Grade 3 (Ultra Trunks)',
    shortName: 'SSJ Grade 3',
    multiplier: 90,
    kiDrainPerTurn: 20,
    hpDrainPerTurn: 0,
    evadeBonus: 0.04,
    unlockPowerLevel: 8500000,
    unlockStat: { stat: 'endurance', value: 65, label: '65 Endurance' },
    unlockPriorFormMastery: { formId: 'ussj2', level: 1, label: 'SSJ Grade 2 Lv. 1' },
    auraColor: '#EAB308',
    auraSecondary: '#FEF08A',
    accentText: 'text-yellow-400',
    borderGlow: 'border-yellow-500/70',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.2) brightness(0.95) drop-shadow(0 0 20px rgba(234,179,8,0.7))',
    hasLightning: false,
    description: 'Grade 3 muscular bulk-up pushing raw physical strength to its limit at the cost of agility.',
    perkSummary: '90x Power · Massive Strike damage · Lowered evade',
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
    unlockPriorFormMastery: { formId: 'ussj', level: 1, label: 'SSJ Grade 3 Lv. 1' },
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
    unlockStats: [
      { stat: 'kiControl', value: 220, label: '220 Ki Control' },
      { stat: 'endurance', value: 210, label: '210 Endurance' },
    ],
    unlockPriorFormMastery: { formId: 'ssj4', level: 2, label: 'SSJ4 Mastery Lv. 2' },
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
    id: 'lssj_fp',
    name: "Broly's Legendary Super Saiyan Full Power",
    shortName: 'Broly LSSJ FP',
    multiplier: 650000,
    kiDrainPerTurn: 34,
    hpDrainPerTurn: 0,
    evadeBonus: 0.36,
    unlockPowerLevel: 260000000,
    unlockStats: [
      { stat: 'strength', value: 340, label: '340 Strength' },
      { stat: 'endurance', value: 300, label: '300 Endurance' },
    ],
    unlockPriorFormMastery: { formId: 'lssj', level: 2, label: 'Broly LSSJ Mastery Lv. 2' },
    requiresLegendaryBloodline: true,
    auraColor: '#22C55E',
    auraSecondary: '#FDE047',
    accentText: 'text-lime-200',
    borderGlow: 'border-lime-300/90',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(44deg) saturate(1.65) contrast(1.24) drop-shadow(0 0 28px rgba(34,197,94,0.88))',
    hasLightning: true,
    description:
      "Unfettered zenith of Broly's Legendary Super Saiyan bloodline, exploding with limitless emerald shockwaves.",
    perkSummary: "650,000x Power · Broly Legendary Bloodline exclusive · +36% Evade",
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
    unlockStat: { stat: 'speed', value: 320, label: '320 Speed' },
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
    id: 'half_kaioken',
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
    description: 'King Kai’s crimson amplification technique unlocked Over 8,000! Scalable from x5 up to x20.',
    perkSummary: '5x–20x Power · +17–30% Strike damage · Scaling HP recoil',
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
    id: 'half_lssj',
    name: "Broly's Legendary Super Saiyan (Hybrid)",
    shortName: 'Hybrid LSSJ',
    multiplier: 125,
    kiDrainPerTurn: 16,
    hpDrainPerTurn: 0,
    evadeBonus: 0.14,
    unlockPowerLevel: 3800000,
    unlockStat: { stat: 'strength', value: 38, label: '38 Strength' },
    requiresLegendaryBloodline: true,
    auraColor: '#84CC16',
    auraSecondary: '#FACC15',
    accentText: 'text-lime-300',
    borderGlow: 'border-lime-400/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(36deg) saturate(1.45) contrast(1.18) drop-shadow(0 0 20px rgba(132,204,22,0.75))',
    hasLightning: true,
    description: "Rare hybrid inheritance of Broly's Legendary Super Saiyan emerald rage.",
    perkSummary: "125x Power · Broly Legendary Bloodline exclusive",
  },
  {
    id: 'half_ussj2',
    name: 'Super Saiyan Grade 2 (Ascended)',
    shortName: 'SSJ Grade 2',
    multiplier: 75,
    kiDrainPerTurn: 17,
    hpDrainPerTurn: 0,
    evadeBonus: 0.14,
    unlockPowerLevel: 5500000,
    unlockStat: { stat: 'strength', value: 46, label: '46 Strength' },
    unlockPriorFormMastery: { formId: 'half_ssj1', level: 1, label: 'SSJ Mastery Lv. 1' },
    auraColor: '#FACC15',
    auraSecondary: '#60A5FA',
    accentText: 'text-amber-200',
    borderGlow: 'border-amber-300/75',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.15) brightness(1.08) drop-shadow(0 0 18px rgba(250,204,21,0.65))',
    hasLightning: false,
    description: 'Grade 2 balanced hybrid power and speed expansion.',
    perkSummary: '75x Power · Balanced bulk & speed · +14% Evade',
  },
  {
    id: 'half_ussj',
    name: 'Super Saiyan Grade 3 (Ultra)',
    shortName: 'SSJ Grade 3',
    multiplier: 90,
    kiDrainPerTurn: 19,
    hpDrainPerTurn: 0,
    evadeBonus: 0.04,
    unlockPowerLevel: 8500000,
    unlockStat: { stat: 'endurance', value: 65, label: '65 Endurance' },
    unlockPriorFormMastery: { formId: 'half_ussj2', level: 1, label: 'SSJ Grade 2 Lv. 1' },
    auraColor: '#EAB308',
    auraSecondary: '#FEF08A',
    accentText: 'text-yellow-400',
    borderGlow: 'border-yellow-500/70',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.2) brightness(0.95) drop-shadow(0 0 20px rgba(234,179,8,0.7))',
    hasLightning: false,
    description: 'Grade 3 muscular bulk-up pushing raw hybrid strength to its peak.',
    perkSummary: '90x Power · Massive Strike damage · Lowered evade',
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
    unlockPriorFormMastery: { formId: 'half_ussj', level: 1, label: 'SSJ Grade 3 Lv. 1' },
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
    name: 'Ultimate (Potential Unleashed)',
    shortName: 'Ultimate',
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
    description: 'Elder Kai’s ritual unlocking 100% of a half-breed’s dormant latent power without Super Saiyan strain.',
    perkSummary: '25,000x Power · Mystic aura · +28% Evade',
  },
  {
    id: 'half_lssj_fp',
    name: "Broly's Legendary Full Power (Hybrid)",
    shortName: 'Hybrid LSSJ FP',
    multiplier: 650000,
    kiDrainPerTurn: 34,
    hpDrainPerTurn: 0,
    evadeBonus: 0.36,
    unlockPowerLevel: 260000000,
    unlockStat: { stat: 'strength', value: 335, label: '335 Strength' },
    unlockPriorFormMastery: { formId: 'half_lssj', level: 2, label: 'Hybrid LSSJ Lv. 2' },
    requiresLegendaryBloodline: true,
    auraColor: '#22C55E',
    auraSecondary: '#FDE047',
    accentText: 'text-lime-200',
    borderGlow: 'border-lime-300/90',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(44deg) saturate(1.65) contrast(1.24) drop-shadow(0 0 28px rgba(34,197,94,0.88))',
    hasLightning: true,
    description: "Hybrid mastery channeling Broly's overflowing Legendary emerald energy at peak battle intensity.",
    perkSummary: "650,000x Power · Broly Legendary Bloodline exclusive · +36% Evade",
  },
  {
    id: 'half_beast',
    name: 'Gohan Beast',
    shortName: 'Beast',
    multiplier: 500000,
    kiDrainPerTurn: 32,
    hpDrainPerTurn: 0,
    evadeBonus: 0.48,
    unlockPowerLevel: 220000000,
    unlockStat: { stat: 'strength', value: 320, label: '320 Strength' },
    unlockPriorFormMastery: { formId: 'half_mystic', level: 3, label: 'Ultimate Mastery Lv. 3' },
    auraColor: '#E2E8F0',
    auraSecondary: '#A855F7',
    accentText: 'text-fuchsia-200',
    borderGlow: 'border-fuchsia-400/85',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.35) brightness(1.25) contrast(1.2) drop-shadow(0 0 26px rgba(192,132,252,0.85))',
    hasLightning: true,
    description: 'The ultimate hybrid awakening erupting beyond Ultimate Gohan with piercing silver hair and crimson-violet lightning.',
    perkSummary: '500,000x Power · 48% Autonomous Dodge · Crimson-violet aura',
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
    description: 'King Kai’s crimson amplification mastered by Earth’s finest warriors, scalable from x5 up to x20.',
    perkSummary: '5x–20x Power · Crisp crimson strikes · Scaling HP recoil',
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
    multiplier: 180,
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
    perkSummary: '180x Power · Balanced Ki & Reflexes · +18% Evade',
  },
  {
    id: 'human_no_ego',
    name: 'No Ego Zone (Selflessness State)',
    shortName: 'No Ego',
    multiplier: 20000,
    kiDrainPerTurn: 20,
    hpDrainPerTurn: 0,
    evadeBonus: 0.28,
    unlockPowerLevel: 65000000,
    unlockStat: { stat: 'kiControl', value: 200, label: '200 Ki Control' },
    unlockPriorFormMastery: { formId: 'human_potential', level: 2, label: 'Potential Mastery Lv. 2' },
    auraColor: '#60A5FA',
    auraSecondary: '#E0F2FE',
    accentText: 'text-sky-300',
    borderGlow: 'border-sky-400/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.9) brightness(1.08) drop-shadow(0 0 20px rgba(96,165,250,0.7))',
    hasLightning: true,
    description: 'Krillin’s serene Ki containment eliminating energy leakage and sharpening battle awareness.',
    perkSummary: '20,000x Power · Calm Ki containment · +28% Evade',
  },
  {
    id: 'human_ui',
    name: 'Autonomous Movement (Martial Instinct)',
    shortName: 'Ultra Instinct',
    multiplier: 500000,
    kiDrainPerTurn: 30,
    hpDrainPerTurn: 0,
    evadeBonus: 0.5,
    unlockPowerLevel: 220000000,
    unlockStat: { stat: 'speed', value: 310, label: '310 Speed' },
    unlockPriorFormMastery: { formId: 'human_no_ego', level: 3, label: 'No Ego Mastery Lv. 3' },
    auraColor: '#E2E8F0',
    auraSecondary: '#7DD3FC',
    accentText: 'text-cyan-200',
    borderGlow: 'border-cyan-200/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.18) brightness(1.22) contrast(1.15) drop-shadow(0 0 22px rgba(186,230,253,0.75))',
    hasLightning: true,
    description: 'Master Roshi’s lifelong martial arts pinnacle against Jiren: evading effortlessly on pure instinct.',
    perkSummary: '500,000x Power · 50% Autonomous Dodge',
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
    description: 'King Kai’s amplification balanced by Namekian cellular resilience, scalable from x5 up to x20.',
    perkSummary: '5x–20x Power · Offset recoil with Namekian regen',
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
    name: 'Warrior Assimilation (Nail)',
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
    multiplier: 450,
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
    perkSummary: '450x Power · Bio-electric aura · +18% Evade',
  },
  {
    id: 'nam_potential',
    name: 'Power Awakening (Potential Unleashed)',
    shortName: 'Power Awakening',
    multiplier: 20000,
    kiDrainPerTurn: 22,
    hpDrainPerTurn: 0,
    evadeBonus: 0.25,
    unlockPowerLevel: 65000000,
    unlockStat: { stat: 'endurance', value: 200, label: '200 Endurance' },
    unlockPriorFormMastery: { formId: 'nam_kami', level: 2, label: 'Super Namekian Lv. 2' },
    auraColor: '#FACC15',
    auraSecondary: '#A3E635',
    accentText: 'text-lime-200',
    borderGlow: 'border-lime-300/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(35deg) brightness(1.1) saturate(1.15) drop-shadow(0 0 20px rgba(250,204,21,0.7))',
    hasLightning: false,
    description: 'Shenron’s latent unlock smoothing out Namekian power with radiant yellow-green Ki.',
    perkSummary: '20,000x Power · Smooth Ki flow · +25% Evade',
  },
  {
    id: 'nam_orange',
    name: 'Orange Piccolo (Orange Namekian)',
    shortName: 'Orange Namekian',
    multiplier: 500000,
    kiDrainPerTurn: 28,
    hpDrainPerTurn: 0,
    evadeBonus: 0.42,
    unlockPowerLevel: 220000000,
    unlockStat: { stat: 'strength', value: 310, label: '310 Strength' },
    unlockPriorFormMastery: { formId: 'nam_potential', level: 3, label: 'Power Awakening Lv. 3' },
    auraColor: '#F97316',
    auraSecondary: '#FED7AA',
    accentText: 'text-orange-400',
    borderGlow: 'border-orange-500/85',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(-18deg) saturate(1.65) contrast(1.2) drop-shadow(0 0 24px rgba(249,115,22,0.8))',
    hasLightning: true,
    description: 'Shenron’s "bit extra" evolution—colossal amber frame rivaling God-tier Saiyans.',
    perkSummary: '500,000x Power · Colossal Orange aura · +42% Evade',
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
    unlockStat: { stat: 'strength', value: 220, label: '220 Strength' },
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
    unlockStat: { stat: 'strength', value: 330, label: '330 Strength' },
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
    name: 'Kid Buu (Pure Majin)',
    shortName: 'Kid Buu',
    multiplier: 450000,
    kiDrainPerTurn: 28,
    hpDrainPerTurn: 0,
    evadeBonus: 0.42,
    unlockPowerLevel: 120000000,
    unlockStat: { stat: 'speed', value: 260, label: '260 Speed' },
    unlockPriorFormMastery: { formId: 'maj_gohan', level: 3, label: 'Buuhan Lv. 3' },
    auraColor: '#F472B6',
    auraSecondary: '#EF4444',
    accentText: 'text-rose-400',
    borderGlow: 'border-rose-500/80',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(290deg) saturate(1.65) contrast(1.22) drop-shadow(0 0 22px rgba(244,114,182,0.8))',
    hasLightning: true,
    description: 'Buu’s original, unfiltered primordial form unleashing Planet Burst devastation and erratic dodges.',
    perkSummary: '450,000x Power · Primal Planet Burst · +42% Evade',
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
    name: 'Semi-Perfect Cell',
    shortName: 'Semi-Perfect',
    multiplier: 25,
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
    description: 'Absorbed bio-reactor outputting booming physical power and rapid Big Bang Crash blasts.',
    perkSummary: '25x Power · Reinforced reactor plating',
  },
  {
    id: 'and_perfect',
    name: 'Perfect Cell',
    shortName: 'Perfect',
    multiplier: 1500,
    kiDrainPerTurn: 14,
    hpDrainPerTurn: 0,
    evadeBonus: 0.22,
    unlockPowerLevel: 12000000,
    unlockStat: { stat: 'endurance', value: 70, label: '70 Endurance' },
    unlockPriorFormMastery: { formId: 'and_semi', level: 1, label: 'Semi-Perfect Lv. 1' },
    auraColor: '#FACC15',
    auraSecondary: '#34D399',
    accentText: 'text-emerald-200',
    borderGlow: 'border-emerald-400/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(40deg) contrast(1.15) saturate(1.2) drop-shadow(0 0 20px rgba(52,211,153,0.75))',
    hasLightning: true,
    description: 'Flawless golden-emerald aura uniting Saiyan, Namekian, and Frieza combat cells.',
    perkSummary: '1,500x Power · Flawless martial execution · +22% Evade',
  },
  {
    id: 'and_super_perfect',
    name: 'Super Perfect Cell',
    shortName: 'Super Perfect',
    multiplier: 450000,
    kiDrainPerTurn: 20,
    hpDrainPerTurn: 0,
    evadeBonus: 0.4,
    unlockPowerLevel: 80000000,
    unlockStat: { stat: 'kiControl', value: 210, label: '210 Ki Control' },
    unlockPriorFormMastery: { formId: 'and_perfect', level: 3, label: 'Perfect Form Lv. 3' },
    auraColor: '#FDE047',
    auraSecondary: '#38BDF8',
    accentText: 'text-yellow-300',
    borderGlow: 'border-yellow-400/80',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'contrast(1.2) brightness(1.08) drop-shadow(0 0 22px rgba(96,165,250,0.75))',
    hasLightning: true,
    description: 'Zenkai-reborn perfection crackling with SSJ2-grade electric arcs and Solar Kamehameha power.',
    perkSummary: '450,000x Power · Bio-electric overdrive arcs · +40% Evade',
  },
];

export const DESTROYER_FORMS: SaiyanForm[] = [
  {
    id: 'destroyer_base',
    name: 'Base Destroyer',
    shortName: 'Destroyer Base',
    multiplier: 1,
    kiDrainPerTurn: 0,
    hpDrainPerTurn: 0,
    evadeBonus: 0.1,
    unlockPowerLevel: 0,
    auraColor: '#F43F5E',
    auraSecondary: '#FDA4AF',
    accentText: 'text-rose-400',
    borderGlow: 'border-rose-500/60',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'saturate(1.2) contrast(1.1) drop-shadow(0 0 16px rgba(244,63,94,0.5))',
    hasLightning: false,
    description: 'Foundation of a God of Destruction wielding divine Hakai energy and universal authority.',
    perkSummary: 'Zero Ki drain · Divine Hakai presence',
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
    unlockStat: { stat: 'speed', value: 320, label: '320 Speed' },
    auraColor: '#E2E8F0',
    auraSecondary: '#7DD3FC',
    accentText: 'text-cyan-200',
    borderGlow: 'border-cyan-200/80',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.18) brightness(1.22) contrast(1.15) drop-shadow(0 0 22px rgba(186,230,253,0.75))',
    hasLightning: true,
    description: 'The pinnacle state where body and mind react independently of thought—the sole and exclusive transformation of Gods of Destruction.',
    perkSummary: '500,000x Power · 48% Autonomous Dodge · Exclusive Destroyer Form',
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
  god_of_destruction: DESTROYER_FORMS,
};

export const MAX_GRAVITY_MULTIPLIER = 800;

export function computeGravityTierMetrics(mult: number): {
  gainBoost: number;
  staminaCost: number;
  chamberLabel: string;
} {
  const clamped = Math.max(1, Math.min(MAX_GRAVITY_MULTIPLIER, Math.round(mult)));
  const anchors: Array<{ g: number; boost: number }> = [
    { g: 1, boost: 1 },
    { g: 5, boost: 4 },
    { g: 10, boost: 12 },
    { g: 25, boost: 45 },
    { g: 50, boost: 145 },
    { g: 100, boost: 500 },
    { g: 200, boost: 1400 },
    { g: 400, boost: 3800 },
    { g: 600, boost: 7200 },
    { g: 800, boost: 12000 },
  ];

  let gainBoost = 1;
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    if (clamped >= a.g && clamped <= b.g) {
      const t = (clamped - a.g) / (b.g - a.g);
      gainBoost = Math.round((a.boost + (b.boost - a.boost) * Math.pow(t, 1.2)) * 10) / 10;
      break;
    }
  }
  if (clamped >= 800) gainBoost = 12000;

  const staminaCost =
    clamped <= 100
      ? Math.round(18 + Math.sqrt((clamped - 1) / 99) * 22)
      : Math.round(40 + Math.sqrt((clamped - 100) / 700) * 25);
  const chamberLabel =
    clamped >= 800
      ? 'Ultra Gravity Singularity'
      : clamped >= 600
      ? 'God-Tier Gravity Forge'
      : clamped >= 400
      ? 'Hyper-Extreme Gravity Room'
      : clamped >= 200
      ? 'Hyper-Gravity Chamber'
      : clamped >= 100
      ? 'Extreme Gravity Room'
      : clamped >= 50
      ? 'Heavy Gravity Simulator'
      : clamped >= 10
      ? 'High-Gravity Chamber'
      : clamped >= 2
      ? 'Stepped Gravity Pod'
      : 'Earth Dojo Gravity';

  return { gainBoost, staminaCost, chamberLabel };
}

const BASE_GRAVITY_TIERS: GravityTier[] = Array.from(
  { length: 100 },
  (_, index) => {
    const mult = index + 1;
    const id = `g${mult}`;
    let name = `${mult}x Gravity Chamber`;
    let desc = `Training chamber calibrated to ${mult}x normal gravity. Body must acclimate before stepping to ${mult < 100 ? mult + 1 : 200}x.`;
    if (mult === 1) {
      name = '1x Earth Dojo (Standard)';
      desc = 'Standard planetary gravity ideal for building slow foundational form.';
    } else if (mult === 10) {
      name = '10x King Kai Planet Gravity';
      desc = 'Dense miniature planet gravity that accelerates muscular & Ki conditioning.';
    } else if (mult === 50) {
      name = '50x Heavy Gravity Simulator';
      desc = 'Advanced high-pressure training chamber.';
    } else if (mult === 100) {
      name = '100x Extreme Gravity Room';
      desc = 'Reinforced extreme gravity simulator built to forge elite Super Saiyans before leaping to 200x.';
    }

    const { gainBoost, staminaCost } = computeGravityTierMetrics(mult);
    const costZeni = mult === 1 ? 0 : Math.round(Math.pow(mult, 1.28) * 32);
    const requiredBasePL = mult === 1 ? 0 : Math.round(Math.pow(mult, 1.42) * 18);

    return {
      id,
      name,
      multiplier: mult,
      gainBoost,
      staminaCost,
      costZeni,
      requiredBasePL,
      description: desc,
    };
  }
);

const EXTREME_GRAVITY_MILESTONES: Array<{
  mult: number;
  name: string;
  desc: string;
  costZeni: number;
  requiredBasePL: number;
}> = [
  {
    mult: 200,
    name: '200x Hyper-Gravity Chamber',
    desc: 'Heavy Capsule Corp overhaul pushing mortal bodies past standard Super Saiyan conditioning toward 400x.',
    costZeni: 35000,
    requiredBasePL: 250000,
  },
  {
    mult: 400,
    name: '400x Hyper-Extreme Gravity Room',
    desc: 'Brutal planetary-core gravity calibration modeled after Vegeta’s relentless pre-Buu training regimen.',
    costZeni: 95000,
    requiredBasePL: 3000000,
  },
  {
    mult: 600,
    name: '600x God-Tier Gravity Forge',
    desc: 'Quantum-reinforced chamber compressing space-time weight to temper ascended warriors.',
    costZeni: 240000,
    requiredBasePL: 15000000,
  },
  {
    mult: 800,
    name: '800x Ultra Gravity Singularity',
    desc: 'Apex Capsule Corp gravity singularity built to push warriors into godlike endurance and power.',
    costZeni: 550000,
    requiredBasePL: 45000000,
  },
];

export const GRAVITY_TIERS: GravityTier[] = [
  ...BASE_GRAVITY_TIERS,
  ...EXTREME_GRAVITY_MILESTONES.map((spec) => {
    const { gainBoost, staminaCost } = computeGravityTierMetrics(spec.mult);
    return {
      id: `g${spec.mult}`,
      name: spec.name,
      multiplier: spec.mult,
      gainBoost,
      staminaCost,
      costZeni: spec.costZeni,
      requiredBasePL: spec.requiredBasePL,
      description: spec.desc,
    };
  }),
];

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

export const DEFAULT_PLAYER_BIRTH_YEAR = 732;
export const AGE_INTERVAL_MS = 10 * 60 * 1000; // 1 year of age per 10 minutes
export const AFTERLIFE_DURATION_MS = 30 * 60 * 1000; // 30 minutes
export const GRAND_PRIEST_EXILE_MS = 7 * 24 * 60 * 60 * 1000; // 1 week (7 days)
export const EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE = 5;
export const EARTH_DRAGON_BALL_STONE_DURATION_MS = 15 * 60 * 1000; // 15 minutes
export const MAX_POWER_LEVEL = 5_000_000_000_000_000; // 5 Quadrillion cap
export const GRAND_PRIEST_POWER_LEVEL = 800_000_000_000_000; // 800 Trillion
export const ZENO_BOSS_POWER_LEVEL = 950_000_000_000_000; // 950 Trillion

export const INITIAL_AFTERLIFE_TRAINING: AfterlifeTrainingState = {
  enabled: true,
  powerLevelGained: 0,
  strengthGained: 0,
  kiControlGained: 0,
  speedGained: 0,
  enduranceGained: 0,
  masteryXpGained: 0,
  ticksCompleted: 0,
};

export const DEFAULT_UNLOCKED_KAI_PLANETS: KaiPlanetId[] = ['earth', 'north_kai'];

export const KAI_PLANETS: KaiPlanet[] = [
  {
    id: 'earth',
    name: 'Earth (Kami’s Lookout)',
    kaiMaster: 'Kami & Mr. Popo',
    gravityLabel: '1x Mortal Realm',
    powerMultiplier: 1.0,
    statMultiplier: 1.0,
    masteryBonusXp: 2,
    dragonDropBonus: 0.04,
    costZeni: 0,
    requiredBasePL: 0,
    description: 'Tranquil sky sanctuary ideal for mastering foundational Ki control.',
    accentText: 'text-sky-300',
    borderColor: 'border-sky-500/50',
  },
  {
    id: 'north_kai',
    name: 'North Kai’s Planet',
    kaiMaster: 'North Kai (King Kai)',
    gravityLabel: '10x Spirit Gravity',
    powerMultiplier: 1.35,
    statMultiplier: 1.25,
    masteryBonusXp: 5,
    dragonDropBonus: 0.05,
    costZeni: 0,
    requiredBasePL: 0,
    description: 'King Kai’s miniature planet at the end of Snake Way with 10x gravity.',
    accentText: 'text-emerald-300',
    borderColor: 'border-emerald-500/50',
  },
  {
    id: 'west_kai',
    name: 'West Kai’s Planet',
    kaiMaster: 'West Kai',
    gravityLabel: '10x Spirit Gravity',
    powerMultiplier: 1.38,
    statMultiplier: 1.28,
    masteryBonusXp: 8,
    dragonDropBonus: 0.06,
    costZeni: 3500,
    requiredBasePL: 18000,
    description: 'West Kai’s training world calibrated to 10x spirit gravity.',
    accentText: 'text-cyan-300',
    borderColor: 'border-cyan-500/55',
  },
  {
    id: 'east_kai',
    name: 'East Kai’s Planet',
    kaiMaster: 'East Kai',
    gravityLabel: '10x Spirit Gravity',
    powerMultiplier: 1.42,
    statMultiplier: 1.32,
    masteryBonusXp: 10,
    dragonDropBonus: 0.07,
    costZeni: 12000,
    requiredBasePL: 120000,
    description: 'East Kai’s celestial planet operating under 10x gravity conditioning.',
    accentText: 'text-indigo-300',
    borderColor: 'border-indigo-500/55',
  },
  {
    id: 'south_kai',
    name: 'South Kai’s Planet',
    kaiMaster: 'South Kai',
    gravityLabel: '10x Spirit Gravity',
    powerMultiplier: 1.46,
    statMultiplier: 1.36,
    masteryBonusXp: 12,
    dragonDropBonus: 0.08,
    costZeni: 35000,
    requiredBasePL: 1500000,
    description: 'South Kai’s heavy-tonnage world with 10x spirit gravity.',
    accentText: 'text-orange-300',
    borderColor: 'border-orange-500/60',
  },
  {
    id: 'grand_kai',
    name: 'Grand Kai’s Planet & Palace',
    kaiMaster: 'Grand Kai',
    gravityLabel: '50x Heavenly Zenith',
    powerMultiplier: 4.2,
    statMultiplier: 3.1,
    masteryBonusXp: 18,
    dragonDropBonus: 0.1,
    costZeni: 95000,
    requiredBasePL: 18000000,
    description: 'Palace overlooking all four galaxies operating under magnificent 50x grand gravity.',
    accentText: 'text-yellow-300',
    borderColor: 'border-yellow-500/65',
  },
  {
    id: 'sacred_kai',
    name: 'Sacred World of the Kai',
    kaiMaster: 'Supreme Kai & Elder Kai',
    gravityLabel: '10x Spirit Gravity',
    powerMultiplier: 1.52,
    statMultiplier: 1.42,
    masteryBonusXp: 25,
    dragonDropBonus: 0.14,
    costZeni: 320000,
    requiredBasePL: 120000000,
    description: 'Ancient Kaioshin realm operating under 10x spirit gravity and dormant potential awakening.',
    accentText: 'text-fuchsia-300',
    borderColor: 'border-fuchsia-500/70',
  },
];

export function getKaiPlanetById(planetId?: KaiPlanetId): KaiPlanet {
  return KAI_PLANETS.find((p) => p.id === planetId) ?? KAI_PLANETS[0];
}

export function getActiveKaiPlanet(player: { activeKaiPlanetId?: KaiPlanetId }): KaiPlanet {
  return getKaiPlanetById(player.activeKaiPlanetId);
}

export function isEarthDragonBallsStone(player: {
  dragonBallsStoneUntil?: number | null;
}): boolean {
  return (
    typeof player.dragonBallsStoneUntil === 'number' &&
    Number.isFinite(player.dragonBallsStoneUntil) &&
    player.dragonBallsStoneUntil > Date.now()
  );
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (days > 0) {
    return `${days}d ${hours}h ${String(mins).padStart(2, '0')}m`;
  }
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const SAGA_BOSSES: SagaBoss[] = [
  // Dragon Ball (Original)
  {
    id: 'mercenary_tao',
    name: 'Mercenary Tao',
    title: 'Deadly Red Ribbon Assassin',
    saga: 'Dragon Ball · Commander Red Saga',
    era: 'DB',
    powerLevel: 2100,
    maxHp: 1200,
    attack: 95,
    defense: 38,
    speed: 65,
    rewardPowerBoost: 450,
    rewardZeni: 420,
    rewardSenzu: 1,
    description: 'Master of the Crane School’s Dodon Ray who rides thrown pillars across continents.',
    specialAttack: 'Dodon Ray',
    taunt: '“You dare challenge the world’s deadliest assassin?”',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(310deg) contrast(1.1)',
    auraColor: '#F43F5E',
  },
  {
    id: 'king_piccolo',
    name: 'King Piccolo',
    title: 'Demon King of Earth',
    saga: 'Dragon Ball · King Piccolo Saga',
    era: 'DB',
    powerLevel: 4400,
    maxHp: 2400,
    attack: 165,
    defense: 68,
    speed: 90,
    rewardPowerBoost: 950,
    rewardZeni: 750,
    rewardSenzu: 1,
    description: 'Ancient Namekian half restored to his ruthless prime via Shenron’s wish.',
    specialAttack: 'Explosive Demon Wave',
    taunt: '“Kneel before the Demon King of this world!”',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(110deg) saturate(1.25)',
    auraColor: '#22C55E',
  },
  {
    id: 'piccolo_jr',
    name: 'Piccolo Jr. (23rd Budokai)',
    title: 'Reincarnated Demon Heir',
    saga: 'Dragon Ball · 23rd World Tournament',
    era: 'DB',
    powerLevel: 9800,
    maxHp: 4600,
    attack: 280,
    defense: 120,
    speed: 140,
    rewardPowerBoost: 2400,
    rewardZeni: 1300,
    rewardSenzu: 1,
    description: 'Trained relentlessly to avenge King Piccolo with towering Giant Form and Hyper Explosive Demon Wave.',
    specialAttack: 'Hyper Explosive Demon Wave',
    taunt: '“This arena won’t survive what comes next!”',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(98deg) saturate(1.3)',
    auraColor: '#4ADE80',
  },
  {
    id: 'king_kai_boss',
    name: 'North Kai (King Kai)',
    title: '10x Gravity Master',
    saga: 'DBZ · End of Snake Way',
    era: 'DBZ',
    powerLevel: 14000,
    maxHp: 6200,
    attack: 340,
    defense: 155,
    speed: 175,
    rewardPowerBoost: 3600,
    rewardZeni: 1600,
    rewardSenzu: 1,
    description: 'Guardian of the North Quadrant testing challengers with 10x gravity and Kaioken fundamentals.',
    specialAttack: '10x Gravity Impact',
    taunt: '“Catch Bubbles first, then survive my 10x gravity!”',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(155deg) saturate(1.2)',
    auraColor: '#34D399',
  },

  // Dragon Ball Z
  {
    id: 'raditz',
    name: 'Raditz',
    title: 'Low-Class Saiyan Scout',
    saga: 'DBZ · Saiyan Saga',
    era: 'DBZ',
    powerLevel: 18000,
    maxHp: 7800,
    attack: 410,
    defense: 185,
    speed: 205,
    rewardPowerBoost: 4500,
    rewardZeni: 1800,
    rewardSenzu: 1,
    description: 'Brutal Saiyan vanguard arriving on Earth with Double Sunday energy blasts.',
    specialAttack: 'Double Sunday',
    taunt: '“My scouter says your power level is pathetic!”',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'contrast(1.12)',
    auraColor: '#A855F7',
  },
  {
    id: 'nappa',
    name: 'Nappa',
    title: 'Saiyan Elite General',
    saga: 'DBZ · Saiyan Saga',
    era: 'DBZ',
    powerLevel: 52000,
    maxHp: 19500,
    attack: 780,
    defense: 360,
    speed: 310,
    rewardPowerBoost: 14000,
    rewardZeni: 3200,
    rewardSenzu: 1,
    description: 'Colossal Saiyan veteran capable of leveling entire cities with a two-finger Volcano Explosion.',
    specialAttack: 'Giant Storm',
    taunt: '“Brace yourself—this shockwave flattens mountains!”',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'saturate(1.2) contrast(1.15)',
    auraColor: '#F59E0B',
  },
  {
    id: 'vegeta',
    name: 'Vegeta (Saiyan Saga)',
    title: 'Prince of All Saiyans',
    saga: 'DBZ · Saiyan Saga',
    era: 'DBZ',
    powerLevel: 210000,
    maxHp: 58000,
    attack: 1900,
    defense: 880,
    speed: 740,
    rewardPowerBoost: 65000,
    rewardZeni: 6500,
    rewardSenzu: 1,
    description: 'Proud elite warrior firing planet-shattering Galick Guns with relentless pride.',
    specialAttack: 'Galick Gun',
    taunt: '“I am a Saiyan elite—try stopping my Galick Gun!”',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(210deg) saturate(1.25)',
    auraColor: '#8B5CF6',
  },
  {
    id: 'guldo',
    name: 'Guldo (Ginyu Force)',
    title: 'Time-Freeze Psychic',
    saga: 'DBZ · Namek Ginyu Force',
    era: 'DBZ',
    powerLevel: 440000,
    maxHp: 98000,
    attack: 3000,
    defense: 1450,
    speed: 1180,
    rewardPowerBoost: 120000,
    rewardZeni: 8200,
    rewardSenzu: 1,
    description: 'Stops time while holding his breath to unleash telekinetic Paralysis and spike volleys.',
    specialAttack: 'Time Freeze Psycho Javelin',
    taunt: '“Hold still while I freeze time and pin you down!”',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(92deg) saturate(1.2)',
    auraColor: '#84CC16',
  },
  {
    id: 'recoome',
    name: 'Recoome (Ginyu Force)',
    title: 'Heavy Brawler of the Force',
    saga: 'DBZ · Namek Ginyu Force',
    era: 'DBZ',
    powerLevel: 1150000,
    maxHp: 235000,
    attack: 6800,
    defense: 3400,
    speed: 2250,
    rewardPowerBoost: 320000,
    rewardZeni: 12000,
    rewardSenzu: 1,
    description: 'Theatrical giant whose Recoome Eraser Gun obliterates islands.',
    specialAttack: 'Recoome Eraser Gun',
    taunt: '“The name’s Recoome—and it rhymes with doom!”',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'saturate(1.3) contrast(1.12)',
    auraColor: '#FB923C',
  },
  {
    id: 'burter',
    name: 'Burter (Ginyu Force)',
    title: 'Blue Hurricane',
    saga: 'DBZ · Namek Ginyu Force',
    era: 'DBZ',
    powerLevel: 1650000,
    maxHp: 305000,
    attack: 9400,
    defense: 4000,
    speed: 4800,
    rewardPowerBoost: 480000,
    rewardZeni: 14500,
    rewardSenzu: 1,
    description: 'Fastest speedster in the Ginyu Force, striking with Blue Hurricane Mach kicks.',
    specialAttack: 'Mach Kick Hurricane',
    taunt: '“Nobody in the galaxy is faster than the Blue Hurricane!”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(195deg) saturate(1.2)',
    auraColor: '#38BDF8',
  },
  {
    id: 'jeice',
    name: 'Jeice (Ginyu Force)',
    title: 'Red Magma Crusher',
    saga: 'DBZ · Namek Ginyu Force',
    era: 'DBZ',
    powerLevel: 2150000,
    maxHp: 390000,
    attack: 12000,
    defense: 5100,
    speed: 5500,
    rewardPowerBoost: 680000,
    rewardZeni: 16500,
    rewardSenzu: 1,
    description: 'Second-in-command who hurls blazing Crusher Balls across Planet Namek.',
    specialAttack: 'Crusher Ball',
    taunt: '“Take a taste of the Red Magma’s Crusher Ball!”',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(-30deg) saturate(1.4)',
    auraColor: '#EF4444',
  },
  {
    id: 'ginyu',
    name: 'Captain Ginyu',
    title: 'Commander of the Ginyu Force',
    saga: 'DBZ · Namek Ginyu Force',
    era: 'DBZ',
    powerLevel: 4900000,
    maxHp: 820000,
    attack: 24000,
    defense: 10500,
    speed: 8800,
    rewardPowerBoost: 1800000,
    rewardZeni: 24000,
    rewardSenzu: 1,
    description: 'Frieza’s elite captain commanding Milky Cannon and the dreaded Body Change.',
    specialAttack: 'Milky Cannon',
    taunt: '“Behold the elite pose and might of Captain Ginyu!”',
    imageSrc: ASSETS.baseFighter,
    imageFilter: 'hue-rotate(265deg) saturate(1.35)',
    auraColor: '#C084FC',
  },
  {
    id: 'king_vegeta',
    name: 'King Vegeta',
    title: 'Sovereign of Planet Vegeta',
    saga: 'DBZ · Saiyan Homeworld',
    era: 'DBZ',
    powerLevel: 34000000,
    maxHp: 4400000,
    attack: 96000,
    defense: 41000,
    speed: 35000,
    rewardPowerBoost: 9500000,
    rewardZeni: 42000,
    rewardSenzu: 1,
    description: 'Royal Saiyan monarch wielding Execution Beams beneath Planet Vegeta’s 10x crimson sky.',
    specialAttack: 'Orga Blaster',
    taunt: '“Kneel before the royal crest of Planet Vegeta!”',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(335deg) saturate(1.4) contrast(1.12)',
    auraColor: '#F43F5E',
  },
  {
    id: 'frieza_final',
    name: 'Frieza (100% Final Form)',
    title: 'Emperor of Universe 7',
    saga: 'DBZ · Frieza Saga',
    era: 'DBZ',
    powerLevel: 150000000,
    maxHp: 16500000,
    attack: 310000,
    defense: 130000,
    speed: 112000,
    rewardPowerBoost: 45000000,
    rewardZeni: 65000,
    rewardSenzu: 2,
    description: 'Galactic tyrant unleashing 100% Death Saucers and planet-splitting Death Balls.',
    specialAttack: '100% Death Ball',
    taunt: '“Five minutes until Namek turns to space dust!”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(255deg) saturate(1.45)',
    auraColor: '#A855F7',
  },
  {
    id: 'metal_cooler',
    name: 'Metal Cooler',
    title: 'Big Gete Star Avatar',
    saga: 'DBZ · New Planet Namek',
    era: 'DBZ',
    powerLevel: 820000000,
    maxHp: 82000000,
    attack: 1300000,
    defense: 560000,
    speed: 500000,
    rewardPowerBoost: 240000000,
    rewardZeni: 155000,
    rewardSenzu: 2,
    description: 'Self-repairing chrome tyrant invading New Planet Namek with Instant Transmission and Lock-On Busters.',
    specialAttack: 'Supernova Core',
    taunt: '“The Big Gete Star enabled me to cheat death itself!”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.3) brightness(1.18) contrast(1.22)',
    auraColor: '#CBD5E1',
  },
  {
    id: 'android_17',
    name: 'Android 17',
    title: 'Infinite Energy Cyborg',
    saga: 'DBZ · Android Saga',
    era: 'DBZ',
    powerLevel: 500000000,
    maxHp: 54000000,
    attack: 900000,
    defense: 380000,
    speed: 340000,
    rewardPowerBoost: 150000000,
    rewardZeni: 110000,
    rewardSenzu: 2,
    description: 'Powered by an infinite energy reactor with impenetrable Android Barriers.',
    specialAttack: 'Super Electric Strike',
    taunt: '“My stamina never drops—let’s see how long you last.”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(165deg) saturate(1.15)',
    auraColor: '#22D3EE',
  },
  {
    id: 'cell_perfect',
    name: 'Perfect Cell',
    title: 'Ultimate Bio-Android',
    saga: 'DBZ · Cell Games',
    era: 'DBZ',
    powerLevel: 3800000000,
    maxHp: 350000000,
    attack: 5000000,
    defense: 2200000,
    speed: 1850000,
    rewardPowerBoost: 1100000000,
    rewardZeni: 240000,
    rewardSenzu: 2,
    description: 'Perfected genetic warrior firing Solar Kamehamehas with Saiyan, Namekian, and Frieza DNA.',
    specialAttack: 'Solar Kamehameha',
    taunt: '“Let us test perfection in the Cell Games ring!”',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(84deg) contrast(1.18) saturate(1.25)',
    auraColor: '#10B981',
  },
  {
    id: 'kid_buu',
    name: 'Kid Buu',
    title: 'Pure Primordial Chaos',
    saga: 'DBZ · Majin Buu Saga',
    era: 'DBZ',
    powerLevel: 54000000000,
    maxHp: 3600000000,
    attack: 42000000,
    defense: 18500000,
    speed: 16500000,
    rewardPowerBoost: 16000000000,
    rewardZeni: 550000,
    rewardSenzu: 2,
    description: 'Untamed primal Majin tearing through planets and the Sacred World of the Kai.',
    specialAttack: 'Planet Burst',
    taunt: '“Gyaaaahaha!!”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(295deg) saturate(1.5)',
    auraColor: '#F472B6',
  },

  // Dragon Ball GT
  {
    id: 'ledgic',
    name: 'Ledgic',
    title: 'Strongest Blade of Imecka',
    saga: 'DBGT · Planet Imecka Saga',
    era: 'DBGT',
    powerLevel: 78000000000,
    maxHp: 4900000000,
    attack: 56000000,
    defense: 24500000,
    speed: 22000000,
    rewardPowerBoost: 22000000000,
    rewardZeni: 640000,
    rewardSenzu: 2,
    description: 'Honorable mercenary hired by Don Kee on Planet Imecka who manifests twin energy blades.',
    specialAttack: 'Dual Lancer Cleave',
    taunt: '“Show me the strength of a true Saiyan warrior!”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(42deg) saturate(1.25)',
    auraColor: '#F59E0B',
  },
  {
    id: 'rilldo',
    name: 'General Rilldo (Meta-Rilldo)',
    title: 'Machine Mutant Supreme',
    saga: 'DBGT · Planet M2 Saga',
    era: 'DBGT',
    powerLevel: 170000000000,
    maxHp: 9800000000,
    attack: 112000000,
    defense: 48000000,
    speed: 42000000,
    rewardPowerBoost: 45000000000,
    rewardZeni: 850000,
    rewardSenzu: 2,
    description: 'Dr. Myuu’s strongest cybernetic commander turning entire cities into liquid metal.',
    specialAttack: 'Metal Breath & Drill Beam',
    taunt: '“Every metallic atom on M2 answers to my command!”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.35) contrast(1.22)',
    auraColor: '#94A3B8',
  },
  {
    id: 'lord_luud',
    name: 'Lord Luud',
    title: 'Colossal Machine Idol',
    saga: 'DBGT · Planet Luud Saga',
    era: 'DBGT',
    powerLevel: 380000000000,
    maxHp: 21000000000,
    attack: 230000000,
    defense: 98000000,
    speed: 82000000,
    rewardPowerBoost: 100000000000,
    rewardZeni: 1150000,
    rewardSenzu: 2,
    description: 'Towering mechanical deity fueled by absorbed cultists inside the crystalline Planet Luud temple.',
    specialAttack: 'Luud Crimson Annihilation',
    taunt: '“All energy in this temple feeds Lord Luud!”',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(280deg) saturate(1.45)',
    auraColor: '#C084FC',
  },
  {
    id: 'super_baby_2',
    name: 'Super Baby 2',
    title: 'Tuffle Parasite Sovereign',
    saga: 'DBGT · Baby Saga',
    era: 'DBGT',
    powerLevel: 900000000000,
    maxHp: 46000000000,
    attack: 490000000,
    defense: 210000000,
    speed: 190000000,
    rewardPowerBoost: 240000000000,
    rewardZeni: 1500000,
    rewardSenzu: 2,
    description: 'Tuffle vengeance incarnate channeling Revenge Death Ball from New Planet Plant.',
    specialAttack: 'Revenge Death Ball',
    taunt: '“Feel the hatred of the entire Tuffle race!”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(340deg) saturate(1.3)',
    auraColor: '#EF4444',
  },
  {
    id: 'super_17',
    name: 'Super 17',
    title: 'Ultimate Hell Fighter Fusion',
    saga: 'DBGT · Super 17 Saga',
    era: 'DBGT',
    powerLevel: 2400000000000,
    maxHp: 118000000000,
    attack: 1280000000,
    defense: 540000000,
    speed: 490000000,
    rewardPowerBoost: 650000000000,
    rewardZeni: 2600000,
    rewardSenzu: 2,
    description: 'Dual-reactor Android fusion absorbing energy attacks to unleash Shocking Death Ball.',
    specialAttack: 'Shocking Death Ball',
    taunt: '“Blast me with Ki—you’ll only feed my reactor!”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(185deg) contrast(1.2)',
    auraColor: '#06B6D4',
  },
  {
    id: 'nuova_shenron',
    name: 'Nuova Shenron',
    title: 'Four-Star Solar Dragon',
    saga: 'DBGT · Shadow Dragon Saga',
    era: 'DBGT',
    powerLevel: 5400000000000,
    maxHp: 260000000000,
    attack: 2800000000,
    defense: 1200000000,
    speed: 1250000000,
    rewardPowerBoost: 1500000000000,
    rewardZeni: 4200000,
    rewardSenzu: 2,
    description: 'Honorable golden flame dragon burning hotter than the core of the sun.',
    specialAttack: 'Burst Attack',
    taunt: '“Let us settle this honorably in blinding golden fire!”',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(-14deg) saturate(1.55)',
    auraColor: '#F59E0B',
  },
  {
    id: 'omega_shenron',
    name: 'Omega Shenron',
    title: 'Shadow Dragon of Minus Energy',
    saga: 'DBGT · Shadow Dragon Saga',
    era: 'DBGT',
    powerLevel: 12000000000000,
    maxHp: 560000000000,
    attack: 5800000000,
    defense: 2500000000,
    speed: 2300000000,
    rewardPowerBoost: 3200000000000,
    rewardZeni: 7500000,
    rewardSenzu: 3,
    description: 'All seven Shadow Dragons absorbed into one cataclysmic Minus Energy Karma Ball.',
    specialAttack: 'Minus Energy Power Ball',
    taunt: '“All seven Dragon Balls belong to darkness now!”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(240deg) saturate(1.4)',
    auraColor: '#C084FC',
  },

  // Dragon Ball Super (Beerus & Up — Very Hard Divine Tier)
  {
    id: 'beerus',
    name: 'Beerus (God of Destruction)',
    title: 'Destroyer of Universe 7 (Very Hard)',
    saga: 'DBS · Battle of Gods',
    era: 'DBS',
    powerLevel: 38000000000000,
    maxHp: 1900000000000,
    attack: 18500000000,
    defense: 9200000000,
    speed: 8800000000,
    rewardPowerBoost: 8000000000000,
    rewardZeni: 15000000,
    rewardSenzu: 3,
    description: 'Feline God of Destruction wielding Hakai erasure, Destroyer instinct, and Sphere of Destruction.',
    specialAttack: 'Sphere of Destruction',
    taunt: '“Don’t bore me—only 70% of my Destroyer power will erase a mortal!”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(265deg) saturate(1.5)',
    auraColor: '#A855F7',
  },
  {
    id: 'hit',
    name: 'Hit (Time-Skip Assassin)',
    title: 'Legendary Assassin of U6 (Very Hard)',
    saga: 'DBS · Universe 6 Saga',
    era: 'DBS',
    powerLevel: 80000000000000,
    maxHp: 4200000000000,
    attack: 38000000000,
    defense: 18500000000,
    speed: 24000000000,
    rewardPowerBoost: 16000000000000,
    rewardZeni: 28000000,
    rewardSenzu: 3,
    description: 'Master of Time-Skip who stores skipped moments in a parallel dimension to pierce vitals.',
    specialAttack: 'Time-Skip Molotov',
    taunt: '“Your movements are already frozen in my Time-Skip.”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(235deg) saturate(1.3)',
    auraColor: '#818CF8',
  },
  {
    id: 'fused_zamasu',
    name: 'Fused Zamasu',
    title: 'Immortal Divine Halo (Very Hard)',
    saga: 'DBS · Future Trunks Saga',
    era: 'DBS',
    powerLevel: 155000000000000,
    maxHp: 8500000000000,
    attack: 74000000000,
    defense: 36000000000,
    speed: 33000000000,
    rewardPowerBoost: 32000000000000,
    rewardZeni: 48000000,
    rewardSenzu: 3,
    description: 'Potara fusion radiating Holy Wrath, Blades of Judgment, and relentless divine regeneration.',
    specialAttack: 'Lightning of Absolution',
    taunt: '“Revere this supreme, immortal god—Zero Mortals begins now!”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(110deg) brightness(1.15)',
    auraColor: '#FDE047',
  },
  {
    id: 'jiren',
    name: 'Jiren (Limit-Broken Full Power)',
    title: 'Strongest Mortal of U11 (Very Hard)',
    saga: 'DBS · Tournament of Power',
    era: 'DBS',
    powerLevel: 280000000000000,
    maxHp: 16000000000000,
    attack: 138000000000,
    defense: 68000000000,
    speed: 64000000000,
    rewardPowerBoost: 60000000000000,
    rewardZeni: 95000000,
    rewardSenzu: 4,
    description: 'Pride Trooper titan whose sheer glare deflects Spirit Bombs and crushes entire dimensions.',
    specialAttack: 'Overheat Magnetron',
    taunt: '“Power is absolute. Nothing else matters.”',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(-32deg) saturate(1.7) contrast(1.2)',
    auraColor: '#EF4444',
  },
  {
    id: 'broly_dbs',
    name: 'Broly (Full Power LSSJ)',
    title: 'Legendary Beast of Vampa (Very Hard)',
    saga: 'DBS · Broly Movie',
    era: 'DBS',
    powerLevel: 440000000000000,
    maxHp: 26000000000000,
    attack: 220000000000,
    defense: 105000000000,
    speed: 98000000000,
    rewardPowerBoost: 90000000000000,
    rewardZeni: 165000000,
    rewardSenzu: 4,
    description: 'Shatters dimensions with Gigantic Omegas as his feral rage climbs without limit.',
    specialAttack: 'Gigantic Roar',
    taunt: '“KAKAROT!! GRAAAHHH!!”',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(42deg) saturate(1.65) contrast(1.2)',
    auraColor: '#84CC16',
  },
  {
    id: 'black_frieza',
    name: 'Black Frieza',
    title: 'Ten-Year Hyperbolic Apex (Very Hard)',
    saga: 'DBS · Granolah / Black Frieza',
    era: 'DBS',
    powerLevel: 600000000000000,
    maxHp: 38000000000000,
    attack: 310000000000,
    defense: 148000000000,
    speed: 142000000000,
    rewardPowerBoost: 130000000000000,
    rewardZeni: 320000000,
    rewardSenzu: 4,
    description: 'Obsidian-chrome emperor forged inside a hidden Time Chamber capable of one-shotting Ultra forms.',
    specialAttack: 'Black Emperor Burst',
    taunt: '“Ten years of training—and now I eclipse Gods and Saiyans alike.”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'saturate(0.25) contrast(1.35) brightness(0.9)',
    auraColor: '#CBD5E1',
  },
  {
    id: 'whis',
    name: 'Whis (Angel Attendant)',
    title: 'Master of Autonomous UI (Very Hard)',
    saga: 'DBS · Angel Realm',
    era: 'DBS',
    powerLevel: 760000000000000,
    maxHp: 52000000000000,
    attack: 390000000000,
    defense: 195000000000,
    speed: 225000000000,
    rewardPowerBoost: 180000000000000,
    rewardZeni: 750000000,
    rewardSenzu: 5,
    description: 'Universe 7 Angel teacher dodging nearly every strike effortlessly with autonomous Ultra Instinct.',
    specialAttack: 'Symphonic Angel Strike',
    taunt: '“Oh my, still thinking before your fists move?”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'saturate(0.3) brightness(1.3)',
    auraColor: '#7DD3FC',
  },
  {
    id: 'grand_priest',
    name: 'Grand Priest',
    title: 'Father of Angels (Almost Unbeatable)',
    saga: 'DBS · Zeno’s Palace',
    era: 'DBS',
    powerLevel: GRAND_PRIEST_POWER_LEVEL,
    maxHp: 68000000000000,
    attack: 480000000000,
    defense: 240000000000,
    speed: 280000000000,
    rewardPowerBoost: 250000000000000,
    rewardZeni: 5000000000,
    rewardSenzu: 8,
    description: 'The supreme angelic sovereign—almost unbeatable. Defeating him makes you the New Grand Priest while he vanishes into Otherworld for 1 week.',
    specialAttack: 'Sovereign Angelic Decree',
    taunt: '“Few across all twelve universes can withstand even a single finger of my power.”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(190deg) brightness(1.32) saturate(1.2)',
    auraColor: '#38BDF8',
    isGrandPriest: true,
    isAlmostUnbeatable: true,
  },
  {
    id: 'grand_zeno',
    name: 'Grand Zeno (Omni-King)',
    title: 'Supreme Ruler of All Universes (Very Hard)',
    saga: 'DBS · Omni-King Throne',
    era: 'DBS',
    powerLevel: ZENO_BOSS_POWER_LEVEL,
    maxHp: 95000000000000,
    attack: 620000000000,
    defense: 320000000000,
    speed: 350000000000,
    rewardPowerBoost: 300000000000000,
    rewardZeni: 10000000000,
    rewardSenzu: 10,
    description: 'Supreme Omni-King above all twelve universes. Defeating Zeno ends his reign and crowns you the New Omni-King (if you are Grand Priest, the original Grand Priest returns automatically).',
    specialAttack: 'Multiversal Erase',
    taunt: '“Squish! Let’s see if you can really take the Omni-King’s throne!”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'saturate(1.45) brightness(1.38) drop-shadow(0 0 28px rgba(253,224,71,0.9))',
    auraColor: '#FDE047',
    isZeno: true,
  },
];

export function getSagaBossById(id: string): SagaBoss {
  return SAGA_BOSSES.find((b) => b.id === id) ?? SAGA_BOSSES[0];
}

export function getDefaultAlignmentForRace(raceId: WarriorRaceId): WarriorAlignment {
  return raceId === 'frieza' || raceId === 'majin' ? 'EVIL' : 'GOOD';
}

export function getEffectiveChamberClothing(
  player: Pick<PlayerProgress, 'chamberClothing' | 'wristbandStyle' | 'bootStyle' | 'scouterStyle'>
): GravityChamberClothing {
  const c = player.chamberClothing;
  return {
    shirt: c?.shirt ?? false,
    armor: c?.armor ?? false,
    shortsMode: c?.shortsMode ?? false,
    wristbands: c?.wristbands ?? Boolean(player.wristbandStyle && player.wristbandStyle !== 'none'),
    boots: c?.boots ?? Boolean(player.bootStyle && player.bootStyle !== 'none'),
    scouter: c?.scouter ?? Boolean(player.scouterStyle && player.scouterStyle !== 'none'),
  };
}

export function getEffectiveBattleClothing(
  player: Pick<
    PlayerProgress,
    'battleClothing' | 'outfitStyle' | 'saiyanArmorStyle' | 'wristbandStyle' | 'bootStyle' | 'scouterStyle'
  >
): GravityChamberClothing {
  const c = player.battleClothing;
  const isBareTorsoOutfit =
    player.outfitStyle === 'dbz_majin_pants' || player.outfitStyle === 'gt_ssj4_pants';
  const isShortsOutfit =
    player.outfitStyle === 'db_roshi_aloha' ||
    player.outfitStyle === 'gt_trunks_coat' ||
    player.outfitStyle === 'gt_pan_outfit';
  return {
    shirt: c?.shirt ?? !isBareTorsoOutfit,
    armor: c?.armor ?? Boolean(player.saiyanArmorStyle && player.saiyanArmorStyle !== 'none'),
    shortsMode: c?.shortsMode ?? isShortsOutfit,
    wristbands: c?.wristbands ?? Boolean(player.wristbandStyle && player.wristbandStyle !== 'none'),
    boots: c?.boots ?? Boolean(player.bootStyle && player.bootStyle !== 'none'),
    scouter: c?.scouter ?? Boolean(player.scouterStyle && player.scouterStyle !== 'none'),
  };
}

export function getEffectiveAfterlifeClothing(
  player: Pick<
    PlayerProgress,
    'afterlifeClothing' | 'outfitStyle' | 'saiyanArmorStyle' | 'wristbandStyle' | 'bootStyle' | 'scouterStyle'
  >
): GravityChamberClothing {
  const c = player.afterlifeClothing;
  const isBareTorsoOutfit =
    player.outfitStyle === 'dbz_majin_pants' || player.outfitStyle === 'gt_ssj4_pants';
  const isShortsOutfit =
    player.outfitStyle === 'db_roshi_aloha' ||
    player.outfitStyle === 'gt_trunks_coat' ||
    player.outfitStyle === 'gt_pan_outfit';
  return {
    shirt: c?.shirt ?? !isBareTorsoOutfit,
    armor: c?.armor ?? Boolean(player.saiyanArmorStyle && player.saiyanArmorStyle !== 'none'),
    shortsMode: c?.shortsMode ?? isShortsOutfit,
    wristbands: c?.wristbands ?? Boolean(player.wristbandStyle && player.wristbandStyle !== 'none'),
    boots: c?.boots ?? Boolean(player.bootStyle && player.bootStyle !== 'none'),
    scouter: c?.scouter ?? Boolean(player.scouterStyle && player.scouterStyle !== 'none'),
  };
}

export const INITIAL_PLAYER_PROGRESS: PlayerProgress = {
  warriorName: 'Kakarot',
  raceId: 'saiyan',
  alignment: 'GOOD',
  gender: 'MALE',
  bodyType: 'MEDIUM',
  heightCm: 175,
  weightLbs: 158,
  nameMode: 'CUSTOM',
  firstName: 'Son',
  lastName: 'Goku',
  customName: 'Kakarot',
  hairColor: '#171923',
  eyeColor: '#111827',
  outfitStyle: 'turtle_gi',
  outfitPrimaryColor: '#EA580C',
  outfitSecondaryColor: '#1D4ED8',
  wristbandStyle: 'turtle_bands',
  wristbandColor: '#1D4ED8',
  bootStyle: 'martial_boots',
  bootColor: '#1D4ED8',
  saiyanArmorStyle: 'armor_classic',
  saiyanArmorColor: '#F8FAFC',
  scouterStyle: 'scouter_classic',
  scouterColor: '#EF4444',
  divineRank: 'mortal',
  saiyanClass: 'low_class',
  hasLegendaryBloodline: false,
  basePowerLevel: 50,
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
    destroyer_base: 100,
  },
  activeGravityId: 'g1',
  customGravityMultiplier: 1,
  unlockedGravityIds: ['g1'],
  gravityAcclimation: { 1: 100 },
  ownedGearIds: [],
  totalDrillsCompleted: 0,
  maxWeightLifted: 0,
  maxPushups: 0,
  maxSitups: 0,
  maxSpeedDrills: 0,
  worldYear: 750,
  birthWorldYear: DEFAULT_PLAYER_BIRTH_YEAR,
  ageProgressMs: 0,
  hasImmortality: false,
  hasGodhood: false,
  isDead: false,
  afterlifeEndsAt: null,
  snakeWayProgress: 0,
  afterlifeDeathsCount: 0,
  activeKaiPlanetId: 'earth',
  unlockedKaiPlanetIds: [...DEFAULT_UNLOCKED_KAI_PLANETS],
  activeGalaxyPlanetId: 'dbz_earth',
  unlockedGalaxyPlanetIds: ['dbz_earth'],
  destroyedGalaxyPlanetIds: [],
  planetStorylines: {},
  defeatedBossIds: [],
  bossDefeatCounts: {},
  totalBattlesWon: 0,
  totalDamageDealt: 0,
  nextTournamentYear: 755,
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
  dragonBallsCollected: [],
  namekDragonBallsCollected: [],
  superDragonBallsCollected: [],
  earthDragonBallUses: 0,
  dragonBallsStoneUntil: null,
  wishesGrantedCount: 0,
  porungaWishesCount: 0,
  superShenronWishesCount: 0,
  wishHistory: [],
  isGrandPriest: false,
  isOmniKing: false,
  zenoDefeated: false,
  formerGrandPriestOtherworldEndsAt: null,
  formerGrandPriestReadyToChallenge: false,
  learnedTechniques: ['kamehameha'],
  equippedTechniques: ['kamehameha'],
  techniqueRanks: { kamehameha: 1 },
  timeChamberVisits: 0,
  timeChamberStreak: 0,
  timeChamberCooldownUntil: null,
  claimedMilestoneIds: [],
  activeMentorId: null,
  unlockedMentorIds: [],
  mentorBondLevels: {},
  activeFusionMode: null,
  fusionEndsAt: null,
  fusionCooldownUntil: null,
  ownedCapsuleTechIds: [],
  ownedSpaceshipIds: ['saiyan_pod'],
  activeSpaceshipId: 'saiyan_pod',
  spaceFlightsCompleted: 0,
  lightYearsTraveled: 0,
  unlockedAllyIds: [],
  activeAllyId: null,
  senzuGardenLevel: 1,
  senzuHarvestReadyAt: null,
  potentialUpgrades: { ...DEFAULT_POTENTIAL_UPGRADES },
  activeBounties: [],
  bountiesCompletedCount: 0,
  unlockedZSoulIds: [],
  equippedZSoulIds: [],
  dailySupplyStreak: 0,
  lastDailySupplyDate: null,
  bestGauntletWave: 0,
  totalGauntletWavesCleared: 0,
  trainingActivityLog: [],
  powerHistory: [{ year: 750, basePowerLevel: 1500, effectivePL: 1500 }],
};

export function getEffectiveStats(player: PlayerProgress): {
  strength: number;
  kiControl: number;
  speed: number;
  endurance: number;
  ageVitality: AgeVitalitySummary;
} {
  const ageVitality = getAgeVitalitySummary(player);
  return {
    strength: Math.max(1, Math.round((player.strength ?? 10) * ageVitality.statMultiplier)),
    kiControl: Math.max(1, Math.round((player.kiControl ?? 10) * ageVitality.statMultiplier)),
    speed: Math.max(1, Math.round((player.speed ?? 10) * ageVitality.statMultiplier)),
    endurance: Math.max(1, Math.round((player.endurance ?? 10) * ageVitality.statMultiplier)),
    ageVitality,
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
  return Math.round(baseHp);
}

export function getMaxUnlockedGravity(player: PlayerProgress): number {
  const unlocked = GRAVITY_TIERS.filter((g) => player.unlockedGravityIds.includes(g.id));
  if (unlocked.length === 0) return 1;
  return Math.max(...unlocked.map((g) => g.multiplier));
}

export function getGravityAcclimationPct(
  player: Pick<PlayerProgress, 'gravityAcclimation'>,
  multiplier: number
): number {
  const clamped = Math.max(1, Math.min(MAX_GRAVITY_MULTIPLIER, Math.round(multiplier)));
  if (clamped <= 1) return 100;
  const raw = player.gravityAcclimation?.[clamped];
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function getNextSequentialGravityTier(player: PlayerProgress): GravityTier | null {
  const maxUnlocked = getMaxUnlockedGravity(player);
  if (maxUnlocked >= MAX_GRAVITY_MULTIPLIER) return null;
  return GRAVITY_TIERS.find((g) => g.multiplier > maxUnlocked) ?? null;
}

export function computeGravityAcclimationGain(
  player: PlayerProgress,
  multiplier: number,
  isManualDrill: boolean
): number {
  if (multiplier <= 1) return 0;
  const effectiveStats = getEffectiveStats(player);
  const enduranceBonus = Math.min(12, Math.floor(effectiveStats.endurance / 25));
  const baseGain = isManualDrill ? 34 : 24;
  const stabilizerMult = hasCapsuleTech(player, 'gravity_stabilizer') ? 1.25 : 1;
  return Math.round((baseGain + enduranceBonus) * stabilizerMult);
}

export function computeGravityStrainRisk(
  player: PlayerProgress,
  multiplier: number,
  projectedPostStamina: number
): {
  deathRiskPct: number;
  riskLevel: 'SAFE' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  reason: string;
} {
  if (multiplier <= 1) {
    return {
      deathRiskPct: 0,
      riskLevel: 'SAFE',
      reason: '1x Earth baseline gravity — safe for all training.',
    };
  }
  if (player.isDead || player.hasImmortality || player.hasGodhood) {
    return {
      deathRiskPct: 0,
      riskLevel: 'SAFE',
      reason: player.hasGodhood
        ? 'Divine Godhood transcends mortal physical collapse in extreme gravity.'
        : player.hasImmortality
        ? 'Immortal body endures gravity strain without fatal collapse.'
        : 'Spirit bodies cannot suffer mortal collapse.',
    };
  }

  const acclimationPct = getGravityAcclimationPct(player, multiplier);
  const unacclimatedRatio = Math.max(0, (100 - acclimationPct) / 100);
  const effectiveStats = getEffectiveStats(player);
  const enduranceMitigation = Math.min(0.45, effectiveStats.endurance / 300);

  let risk = 0;
  if (unacclimatedRatio > 0) {
    const gravitySeverity = 4 + Math.min(12, Math.sqrt(multiplier) * 1.15);
    risk += gravitySeverity * unacclimatedRatio * (1 - enduranceMitigation);
  }

  const lowStaminaThreshold = multiplier >= 5 ? 12 : 5;
  if (projectedPostStamina <= lowStaminaThreshold) {
    const fatigueRisk = multiplier >= 20 ? 14 : multiplier >= 5 ? 9 : 4;
    risk += fatigueRisk * (1 - enduranceMitigation * 0.5);
  }

  const stabilizerFactor = hasCapsuleTech(player, 'gravity_stabilizer') ? 0.7 : 1;
  const deathRiskPct = Math.min(32, Math.round(risk * stabilizerFactor));
  if (deathRiskPct <= 0) {
    return {
      deathRiskPct: 0,
      riskLevel: 'SAFE',
      reason: `Body is 100% used to ${multiplier}x gravity with healthy stamina.`,
    };
  }

  const riskLevel =
    deathRiskPct >= 18 ? 'CRITICAL' : deathRiskPct >= 9 ? 'HIGH' : 'MODERATE';

  const parts: string[] = [];
  if (acclimationPct < 100) {
    parts.push(`Body only ${acclimationPct}% used to ${multiplier}x gravity`);
  }
  if (projectedPostStamina <= lowStaminaThreshold) {
    parts.push('dangerously low stamina');
  }

  return {
    deathRiskPct,
    riskLevel,
    reason: `${parts.join(' + ')} — ${deathRiskPct}% fatal collapse risk per session.`,
  };
}

export function getEffectiveGravityConfig(player: PlayerProgress): {
  multiplier: number;
  maxUnlocked: number;
  gainBoost: number;
  staminaCost: number;
  name: string;
  acclimationPct: number;
} {
  const maxUnlocked = Math.min(MAX_GRAVITY_MULTIPLIER, getMaxUnlockedGravity(player));
  const activeTier =
    GRAVITY_TIERS.find((g) => g.id === player.activeGravityId) ?? GRAVITY_TIERS[0];
  const rawMult =
    typeof player.customGravityMultiplier === 'number' && !Number.isNaN(player.customGravityMultiplier)
      ? player.customGravityMultiplier
      : activeTier.multiplier;
  const multiplier = Math.max(1, Math.min(maxUnlocked, Math.round(rawMult)));
  const { gainBoost, staminaCost, chamberLabel } = computeGravityTierMetrics(multiplier);
  const acclimationPct = getGravityAcclimationPct(player, multiplier);

  return {
    multiplier,
    maxUnlocked,
    gainBoost,
    staminaCost,
    name: `${multiplier}x ${chamberLabel}`,
    acclimationPct,
  };
}

/**
 * Shared progression curve: slow, grounded early gains around 1,500 PL,
 * accelerating smoothly through mid-game DBZ and late-game DBGT/DBS thresholds.
 */
export function computeTrainingMomentumMultiplier(
  basePowerLevel: number,
  divineRank?: 'mortal' | 'godhood' | 'senior_god',
  hasGodhood?: boolean
): number {
  const safePL = Math.max(50, Number.isFinite(basePowerLevel) ? basePowerLevel : 50);
  const baseMult =
    safePL < 15000
      ? 0.16 + (safePL / 15000) * 0.84
      : 1 + Math.pow((safePL - 15000) / 10000, 0.36) * 0.32;
  const rankFactor = divineRank === 'senior_god' ? 5.0 : (divineRank === 'godhood' || hasGodhood ? 2.5 : 1.0);
  return baseMult * rankFactor;
}

export type AutoTrainFocus = 'BALANCED' | 'STRENGTH' | 'KI' | 'SPEED' | 'ENDURANCE';

export function computeDojoAutoCycleReward(player: PlayerProgress, focus: AutoTrainFocus) {
  const activeGravity = getEffectiveGravityConfig(player);
  const saiyanTraining = getSaiyanTrainingModifiers(player);
  const gearMultiplier = player.ownedGearIds.reduce((acc, gearId) => {
    const item = TRAINING_GEAR.find((g) => g.id === gearId);
    return acc + (item ? item.gainMultiplierBonus : 0);
  }, 1);
  const race = getRaceById(player.raceId);
  const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.15;
  const majinStaminaFactor = player.raceId === 'majin' ? 0.85 : 1;
  const allyMods = getActiveAllyBonuses(player);
  const potentialBonuses = getPotentialBonuses(player);
  const zSoulMods = getActiveZSoulModifiers(player);
  const staminaCost = Math.max(
    1,
    Math.round(
      activeGravity.staminaCost *
        majinStaminaFactor *
        saiyanTraining.staminaCostMultiplier *
        allyMods.staminaCostMultiplier *
        zSoulMods.dojoStaminaCostMultiplier
    )
  );

  const gravityStatScale = Math.sqrt(activeGravity.multiplier);
  const androidPowerBonus = player.raceId === 'android' ? 1.12 : 1;
  const friezaStrBonus = player.raceId === 'frieza' ? 1.15 : 1;
  const humanKiSpdBonus = player.raceId === 'human' ? 1.15 : 1;
  const namekEndBonus = player.raceId === 'namekian' ? 1.15 : 1;

  const momentumScale = computeTrainingMomentumMultiplier(player.basePowerLevel);
  const activeKai = getKaiPlanetById(player.activeKaiPlanetId);
  const sanctuaryScale = 1 + (activeKai.powerMultiplier - 1) * 0.16;
  const afterlifeMultiplier = player.isDead ? 1.25 : 1;

  const mentorMods = getActiveMentorModifiers(player);

  const isDivineOrImmortal = Boolean(player.hasGodhood || player.hasImmortality);

  const powerGain = isDivineOrImmortal ? 0 : Math.max(
    4,
    Math.round(
      32 *
        activeGravity.gainBoost *
        gearMultiplier *
        formBoost *
        androidPowerBonus *
        saiyanTraining.gainMultiplier *
        sanctuaryScale *
        afterlifeMultiplier *
        momentumScale *
        mentorMods.drillPLMultiplier *
        allyMods.plMultiplier *
        potentialBonuses.basePLMult *
        zSoulMods.dojoPLMultiplier *
        0.55
    )
  );
  const zeniGain = Math.round(
    55 *
      Math.sqrt(activeGravity.gainBoost) *
      androidPowerBonus *
      allyMods.zeniMultiplier *
      zSoulMods.zeniMultiplier
  );

  let strengthGain = isDivineOrImmortal ? 0 : Math.max(1, Math.round(1.8 * gravityStatScale));
  let kiGain = isDivineOrImmortal ? 0 : Math.max(1, Math.round(1.8 * gravityStatScale));
  let speedGain = isDivineOrImmortal ? 0 : Math.max(1, Math.round(1.8 * gravityStatScale));
  let enduranceGain = isDivineOrImmortal ? 0 : Math.max(1, Math.round(1.8 * gravityStatScale));

  if (!isDivineOrImmortal) {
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
  }

  strengthGain = Math.max(
    1,
    Math.round(strengthGain * friezaStrBonus * saiyanTraining.gainMultiplier * potentialBonuses.strEndMult)
  );
  kiGain = Math.max(
    1,
    Math.round(kiGain * humanKiSpdBonus * saiyanTraining.gainMultiplier * potentialBonuses.kiMult)
  );
  speedGain = Math.max(
    1,
    Math.round(speedGain * humanKiSpdBonus * saiyanTraining.gainMultiplier * potentialBonuses.speedMult)
  );
  enduranceGain = Math.max(
    1,
    Math.round(enduranceGain * namekEndBonus * saiyanTraining.gainMultiplier * potentialBonuses.strEndMult)
  );

  const masteryGain = Math.max(
    1,
    Math.round(
      4 *
        (player.raceId === 'half_saiyan' ? 1.2 : 1) *
        saiyanTraining.masteryMultiplier *
        allyMods.masteryMultiplier *
        zSoulMods.dojoMasteryMultiplier
    )
  );

  return {
    powerGain,
    strengthGain,
    kiGain,
    speedGain,
    enduranceGain,
    zeniGain,
    zenkaiGain:
      player.raceId === 'saiyan'
        ? Math.round(6 * 1.15) + allyMods.zenkaiBonus + zSoulMods.dojoZenkaiBonus
        : 0,
    masteryGain,
    staminaCost,
  };
}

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

export function isSaiyanBloodlineRace(raceId: WarriorRaceId): boolean {
  return raceId === 'saiyan' || raceId === 'half_saiyan';
}

export interface SaiyanClassMeta {
  id: SaiyanClassId;
  label: string;
  shortLabel: string;
  description: string;
  startingBasePL: number;
  startingStatBonus: number;
  ssjChance: number;
  rollWeight: number;
  trainingGainMultiplier: number;
  staminaCostMultiplier: number;
  masteryMultiplier: number;
  trainingPaceLabel: string;
  accentText: string;
  badgeBg: string;
  borderColor: string;
}

export const SAIYAN_CLASS_META: Record<SaiyanClassId, SaiyanClassMeta> = {
  low_class: {
    id: 'low_class',
    label: 'Low-Class Warrior',
    shortLabel: 'Low Class',
    description:
      'Humble Saiyan birthrank forged through relentless grit — adapts fastest and trains up easiest.',
    startingBasePL: 1500,
    startingStatBonus: 0,
    ssjChance: 0.45,
    rollWeight: 0.45,
    trainingGainMultiplier: 1.35,
    staminaCostMultiplier: 0.85,
    masteryMultiplier: 1.25,
    trainingPaceLabel: 'Easy Training (+35% PL & Stat Gains · -15% Stamina)',
    accentText: 'text-emerald-300',
    badgeBg: 'bg-emerald-500/15',
    borderColor: 'border-emerald-500/50',
  },
  medium_class: {
    id: 'medium_class',
    label: 'Mid-Class Warrior',
    shortLabel: 'Medium Class',
    description:
      'Seasoned Saiyan soldier with stronger baseline combat power, but harder and slower to train up.',
    startingBasePL: 1850,
    startingStatBonus: 2,
    ssjChance: 0.65,
    rollWeight: 0.35,
    trainingGainMultiplier: 0.8,
    staminaCostMultiplier: 1.15,
    masteryMultiplier: 0.85,
    trainingPaceLabel: 'Slower Training (-20% PL & Stat Gains · +15% Stamina)',
    accentText: 'text-sky-300',
    badgeBg: 'bg-sky-500/15',
    borderColor: 'border-sky-500/50',
  },
  elite_class: {
    id: 'elite_class',
    label: 'Elite-Class Warrior',
    shortLabel: 'Elite Class',
    description:
      'Rare royal-tier Saiyan bloodline with high starting power, but the hardest and slowest to train up.',
    startingBasePL: 2400,
    startingStatBonus: 4,
    ssjChance: 0.85,
    rollWeight: 0.2,
    trainingGainMultiplier: 0.55,
    staminaCostMultiplier: 1.35,
    masteryMultiplier: 0.65,
    trainingPaceLabel: 'Hardest Training (-45% PL & Stat Gains · +35% Stamina)',
    accentText: 'text-amber-300',
    badgeBg: 'bg-amber-500/15',
    borderColor: 'border-amber-500/60',
  },
};

export function getSaiyanClassMeta(saiyanClass?: SaiyanClassId): SaiyanClassMeta | null {
  if (!saiyanClass) return null;
  return SAIYAN_CLASS_META[saiyanClass] ?? SAIYAN_CLASS_META.low_class;
}

export function getSaiyanTrainingModifiers(
  player: Pick<PlayerProgress, 'raceId' | 'saiyanClass'>
): {
  gainMultiplier: number;
  staminaCostMultiplier: number;
  masteryMultiplier: number;
  classMeta: SaiyanClassMeta | null;
} {
  if (!isSaiyanBloodlineRace(player.raceId)) {
    return {
      gainMultiplier: 1,
      staminaCostMultiplier: 1,
      masteryMultiplier: 1,
      classMeta: null,
    };
  }
  const classMeta =
    getSaiyanClassMeta(player.saiyanClass ?? 'low_class') ?? SAIYAN_CLASS_META.low_class;
  return {
    gainMultiplier: classMeta.trainingGainMultiplier,
    staminaCostMultiplier: classMeta.staminaCostMultiplier,
    masteryMultiplier: classMeta.masteryMultiplier,
    classMeta,
  };
}

export const RANDOM_SAIYAN_NAMES = [
  'Kakarot',
  'Broly',
  'Vegeta',
  'Barda',
  'Toma',
  'Paragus',
  'Tarble',
  'Cabba',
  'Caulifla',
  'Kale',
  'Turles',
  'Raditz',
  'Nappa',
  'Fasha',
  'Shugesh',
  'Onio',
] as const;

export function pickRandomSaiyanName(excludeName?: string): string {
  const cleanedExclude = (excludeName ?? '').trim().toLowerCase();
  const candidates = RANDOM_SAIYAN_NAMES.filter(
    (name) => name.toLowerCase() !== cleanedExclude
  );
  const pool = candidates.length > 0 ? candidates : [...RANDOM_SAIYAN_NAMES];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function rollSaiyanBloodline(raceId: WarriorRaceId): {
  saiyanClass?: SaiyanClassId;
  classMeta?: SaiyanClassMeta;
  hasLegendaryBloodline: boolean;
  canAccessSuperSaiyan: boolean;
} {
  if (!isSaiyanBloodlineRace(raceId)) {
    return {
      saiyanClass: undefined,
      classMeta: undefined,
      hasLegendaryBloodline: false,
      canAccessSuperSaiyan: true,
    };
  }
  const r = Math.random();
  const saiyanClass: SaiyanClassId =
    r < SAIYAN_CLASS_META.low_class.rollWeight
      ? 'low_class'
      : r < SAIYAN_CLASS_META.low_class.rollWeight + SAIYAN_CLASS_META.medium_class.rollWeight
      ? 'medium_class'
      : 'elite_class';
  const classMeta = SAIYAN_CLASS_META[saiyanClass];
  // Rare Broly Legendary Super Saiyan bloodline (~20% chance; not every created Saiyan warrior gets it)
  const hasLegendaryBloodline = Math.random() < 0.2;
  // Not every Saiyan / Half-Breed can naturally access Super Saiyan (~55% chance)
  const canAccessSuperSaiyan = Math.random() < 0.55;
  return {
    saiyanClass,
    classMeta,
    hasLegendaryBloodline,
    canAccessSuperSaiyan,
  };
}

export function getRaceById(raceId: WarriorRaceId): WarriorRace {
  return WARRIOR_RACES.find((r) => r.id === raceId) ?? WARRIOR_RACES[0];
}

export function getFormsForRace(raceId: WarriorRaceId): SaiyanForm[] {
  return RACE_FORMS[raceId] ?? SAIYAN_FORMS;
}

export const KAIOKEN_MULTIPLIERS = [5, 10, 15, 20] as const;

export function isKaiokenFormId(id: SaiyanFormId): boolean {
  return (
    id === 'kaioken' ||
    id === 'half_kaioken' ||
    id === 'human_kaioken' ||
    id === 'nam_kaioken'
  );
}

export function getAvailableFormsForPlayer(
  player: Pick<PlayerProgress, 'raceId' | 'hasLegendaryBloodline'>
): SaiyanForm[] {
  return getFormsForRace(player.raceId).filter(
    (form) => !form.requiresLegendaryBloodline || Boolean(player.hasLegendaryBloodline)
  );
}

export function normalizeKaiokenMultiplier(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 5;
  const clamped = Math.max(5, Math.min(20, Math.round(value / 5) * 5));
  return clamped;
}

export function applyKaiokenScaling(form: SaiyanForm, kaiokenMultiplier?: number): SaiyanForm {
  if (!isKaiokenFormId(form.id) || typeof kaiokenMultiplier !== 'number') {
    return form;
  }
  const mult = normalizeKaiokenMultiplier(kaiokenMultiplier);
  const ratio = mult / 20;
  const isHuman = form.id === 'human_kaioken';
  const isNamekian = form.id === 'nam_kaioken';

  const kiDrainPerTurn = isHuman ? Math.round(5 + mult * 0.65) : Math.round(6 + mult * 0.7);
  const hpDrainPerTurn = Number(
    Math.max(0.02, (isNamekian ? 0.015 : 0.022) + ratio * 0.068).toFixed(3)
  );
  const evadeBonus = Number((0.07 + ratio * 0.13 + (isHuman ? 0.01 : 0)).toFixed(2));
  const strikeBonusPct = Math.round(12 + ratio * 18);
  const glowPx = Math.round(16 + ratio * 16);
  const glowAlpha = (0.6 + ratio * 0.3).toFixed(2);
  const sat = (1.3 + ratio * 0.45).toFixed(2);

  return {
    ...form,
    name: isNamekian ? `Namekian Kaioken x${mult}` : `Kaioken x${mult}`,
    shortName: `Kaioken x${mult}`,
    multiplier: mult,
    kiDrainPerTurn,
    hpDrainPerTurn,
    evadeBonus,
    hasLightning: mult >= 20,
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
  meetsAge: boolean;
  meetsBloodline: boolean;
  meetsSuperSaiyanAccess: boolean;
  meetsAll: boolean;
  missingSummary: string;
} {
  if (form.multiplier <= 1) {
    return {
      meetsPL: true,
      meetsStat: true,
      meetsAge: true,
      meetsBloodline: true,
      meetsSuperSaiyanAccess: true,
      meetsAll: true,
      missingSummary: '',
    };
  }
  const effectiveStats = getEffectiveStats(player);
  const meetsAge = !effectiveStats.ageVitality.isTransformLockedByAge;
  const meetsBloodline = !form.requiresLegendaryBloodline || Boolean(player.hasLegendaryBloodline);
  const isSaiyanBloodline = player.raceId === 'saiyan' || player.raceId === 'half_saiyan';
  const isSuperSaiyanGateway = form.id === 'ssj1' || form.id === 'half_ssj1';
  const meetsSuperSaiyanAccess = !isSaiyanBloodline || player.canAccessSuperSaiyan !== false || !isSuperSaiyanGateway;

  const meetsPL = player.basePowerLevel >= form.unlockPowerLevel;
  const statReqs = form.unlockStats ?? (form.unlockStat ? [form.unlockStat] : []);
  const unmetStats = statReqs.filter(
    (req) => effectiveStats[req.stat] < req.value
  );
  const meetsStat = unmetStats.length === 0;
  const missingParts: string[] = [];
  if (!meetsBloodline) {
    missingParts.push('Legendary Super Saiyan Bloodline');
  }
  if (!meetsSuperSaiyanAccess) {
    missingParts.push('Super Saiyan Awakening Required (Use Dragon Balls)');
  }
  if (!meetsAge) {
    missingParts.push(`Age ${AGE_TRANSFORMATION_LOCK_AGE} or younger`);
  }
  if (!meetsPL) {
    missingParts.push(`${formatPowerNumber(form.unlockPowerLevel)} Base PL`);
  }
  unmetStats.forEach((s) => missingParts.push(s.label));
  return {
    meetsPL,
    meetsStat,
    meetsAge,
    meetsBloodline,
    meetsSuperSaiyanAccess,
    meetsAll: meetsBloodline && meetsAge && meetsPL && meetsStat && meetsSuperSaiyanAccess,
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

export function getUnsuppressedPowerLevel(player: PlayerProgress): number {
  const form = getActivePlayerForm(player);
  const masteryLv = getMasteryLevel(player.formMastery[player.activeFormId] ?? 0);
  const masteryBonus = 1 + (masteryLv - 1) * 0.12;
  const fusionConfig = getActiveFusionConfig(player);
  const fusionMult = fusionConfig ? fusionConfig.multiplier : 1;
  const safeBase =
    typeof player.basePowerLevel === 'number' && !Number.isNaN(player.basePowerLevel) && player.basePowerLevel >= 0
      ? Math.min(MAX_POWER_LEVEL, player.basePowerLevel)
      : 1500;
  return Math.min(MAX_POWER_LEVEL, Math.floor(safeBase * form.multiplier * masteryBonus * fusionMult));
}

export function getEffectivePowerLevel(player: PlayerProgress): number {
  const rawPL = getUnsuppressedPowerLevel(player);
  if (
    typeof player.suppressedPowerLevel === 'number' &&
    Number.isFinite(player.suppressedPowerLevel) &&
    player.suppressedPowerLevel >= 1
  ) {
    return Math.min(MAX_POWER_LEVEL, Math.max(1, Math.min(rawPL, Math.floor(player.suppressedPowerLevel))));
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

export function formatFormMultiplier(multiplier: number): string {
  if (multiplier >= 1_000_000_000) {
    return `${formatPowerNumber(multiplier)}x`;
  }
  return `${multiplier.toLocaleString()}x`;
}

export const AGE_STAT_DECLINE_START = 80;
export const AGE_TRANSFORMATION_LOCK_AGE = 90;

export interface AgeVitalitySummary {
  age: number;
  yearsOver80: number;
  isStatDeclining: boolean;
  isTransformLockedByAge: boolean;
  statMultiplier: number;
  statLossPct: number;
}

export function getPlayerAge(player: Pick<PlayerProgress, 'worldYear' | 'birthWorldYear'>): number {
  const worldYr = typeof player.worldYear === 'number' && Number.isFinite(player.worldYear) ? player.worldYear : 750;
  const birthYr =
    typeof player.birthWorldYear === 'number' && Number.isFinite(player.birthWorldYear)
      ? player.birthWorldYear
      : DEFAULT_PLAYER_BIRTH_YEAR;
  return Math.max(1, Math.round(worldYr - birthYr));
}

export function getAgeVitalitySummary(
  player: Pick<PlayerProgress, 'worldYear' | 'birthWorldYear' | 'hasImmortality' | 'hasGodhood'>
): AgeVitalitySummary {
  const age = getPlayerAge(player);
  const isAgeless = Boolean(player.hasImmortality || player.hasGodhood);
  if (isAgeless) {
    return {
      age,
      yearsOver80: 0,
      isStatDeclining: false,
      isTransformLockedByAge: false,
      statMultiplier: 1,
      statLossPct: 0,
    };
  }
  const yearsOver80 = Math.max(0, age - AGE_STAT_DECLINE_START);
  const isStatDeclining = age > AGE_STAT_DECLINE_START;
  const isTransformLockedByAge = age > AGE_TRANSFORMATION_LOCK_AGE;
  const statMultiplier =
    yearsOver80 > 0 ? Math.max(0.2, Number((1 - yearsOver80 * 0.04).toFixed(2))) : 1;
  const statLossPct = Math.round((1 - statMultiplier) * 100);
  return {
    age,
    yearsOver80,
    isStatDeclining,
    isTransformLockedByAge,
    statMultiplier,
    statLossPct,
  };
}

export function getNextBirthWorldYearForYearAdvance(
  prev: Pick<PlayerProgress, 'birthWorldYear' | 'hasImmortality' | 'hasGodhood'>,
  yearsAdvanced = 1
): number {
  const baseBirth =
    typeof prev.birthWorldYear === 'number' && Number.isFinite(prev.birthWorldYear)
      ? prev.birthWorldYear
      : DEFAULT_PLAYER_BIRTH_YEAR;
  // Godhood or Immortality prevents biological aging while still advancing the world timeline
  if (prev.hasImmortality || prev.hasGodhood) {
    return baseBirth + Math.max(0, yearsAdvanced);
  }
  return baseBirth;
}

export function applyLivingYearAgeEffects(
  prev: PlayerProgress,
  nextWorldYear: number,
  currentStats?: {
    strength?: number;
    kiControl?: number;
    speed?: number;
    endurance?: number;
  }
): {
  birthWorldYear: number;
  strength: number;
  kiControl: number;
  speed: number;
  endurance: number;
  activeFormId: SaiyanFormId;
  ageAlertBanner: string | null;
} {
  const yearsAdvanced = Math.max(0, nextWorldYear - prev.worldYear);
  const birthWorldYear = getNextBirthWorldYearForYearAdvance(prev, yearsAdvanced);
  const prevAge = getPlayerAge(prev);
  const nextAge = getPlayerAge({ worldYear: nextWorldYear, birthWorldYear });
  const isAgeless = Boolean(prev.hasImmortality || prev.hasGodhood);

  const baseStrength = currentStats?.strength ?? prev.strength;
  const baseKi = currentStats?.kiControl ?? prev.kiControl;
  const baseSpeed = currentStats?.speed ?? prev.speed;
  const baseEndurance = currentStats?.endurance ?? prev.endurance;

  const shouldDrain = !isAgeless && nextAge > AGE_STAT_DECLINE_START && nextAge > prevAge;
  const drainStat = (val: number) =>
    shouldDrain ? Math.max(1, val - Math.max(1, Math.floor(val * 0.02))) : val;

  const strength = drainStat(baseStrength);
  const kiControl = drainStat(baseKi);
  const speed = drainStat(baseSpeed);
  const endurance = drainStat(baseEndurance);

  const race = getRaceById(prev.raceId);
  const currentForm = getFormById(prev.activeFormId, prev.raceId, prev.kaiokenMultiplier);
  let activeFormId = prev.activeFormId;
  let ageAlertBanner: string | null = null;

  if (!isAgeless && nextAge > AGE_TRANSFORMATION_LOCK_AGE && currentForm.multiplier > 1) {
    activeFormId = race.baseFormId;
    const baseForm = getFormById(race.baseFormId, prev.raceId, prev.kaiokenMultiplier);
    ageAlertBanner = `Age ${nextAge}: Past age 90, mortal bodies lose transformations. Reverted to ${baseForm.shortName} — wish for Youth or adjust Age in Races!`;
  } else if (!isAgeless && prevAge <= AGE_TRANSFORMATION_LOCK_AGE && nextAge > AGE_TRANSFORMATION_LOCK_AGE) {
    ageAlertBanner = `Age ${nextAge}: Past age 90, transformations are sealed due to mortal aging.`;
  } else if (!isAgeless && prevAge <= AGE_STAT_DECLINE_START && nextAge > AGE_STAT_DECLINE_START) {
    ageAlertBanner = `Age ${nextAge}: Past age 80, mortal aging begins draining your core attributes.`;
  }

  return {
    birthWorldYear,
    strength,
    kiControl,
    speed,
    endurance,
    activeFormId,
    ageAlertBanner,
  };
}

export const MAX_TRAINING_ACTIVITY_LOG = 5;

export function recordTrainingActivity(
  existingLog: TrainingActivityEntry[] | undefined,
  entry: Omit<TrainingActivityEntry, 'id' | 'timestamp'> & { timestamp?: string }
): TrainingActivityEntry[] {
  const nextEntry: TrainingActivityEntry = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: entry.title,
    detail: entry.detail,
    category: entry.category,
    timestamp: entry.timestamp ?? new Date().toISOString(),
  };
  return [nextEntry, ...(existingLog ?? [])].slice(0, MAX_TRAINING_ACTIVITY_LOG);
}



