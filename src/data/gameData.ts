import {
  AfterlifeTrainingState,
  GearItem,
  GravityTier,
  KaiPlanet,
  KaiPlanetId,
  PlayerProgress,
  SagaBoss,
  SaiyanClassId,
  SaiyanForm,
  SaiyanFormId,
  TrainingActivityEntry,
  WarriorRace,
  WarriorRaceId,
} from '../types/game';

export const ASSETS = {
  dojoChamber: '/src/assets/images/dojo_capsule_chamber_1795573600546.jpg',
  arenaWasteland: '/src/assets/images/arena_wasteland_1795573600247.jpg',
  worldTournamentArena: '/src/assets/images/world_tournament_arena_1795641125813.jpg',
  topArena: '/src/assets/images/tournament_of_power_arena_1795641349001.jpg',
  otherworldPalace: '/src/assets/images/otherworld_grand_kai_palace_1796027231244.jpg',
  galaxyCosmos: '/src/assets/images/dragon_galaxy_cosmos_1796027231577.jpg',
  shenronSky: '/src/assets/images/shenron_summon_sky_1796027231417.jpg',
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
    tagline: 'Mystic Dragon Clan & Warrior Clan sages wielding Namekian fusion and Dragon forms.',
    passiveTitle: 'Namekian Resilience',
    passiveDescription: '+15% Endurance gains from drills · Great Namekian, Orange & Dragon Ascendant forms.',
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
    tagline: 'Ancient chaotic beings with elastic bodies, boundless stamina, and cosmic evolution.',
    passiveTitle: 'Elastic Stamina',
    passiveDescription: '15% lower Dojo stamina cost · Pure, Dark & Cosmic Majin forms.',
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
    tagline: 'Engineered apex combatants powered by perpetual Ki reactors and quantum perfection.',
    passiveTitle: 'Perpetual Reactor',
    passiveDescription: '+12% Power Level & Zeni gains from drills · Infinite Reactor & Singularity forms.',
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
  {
    id: 'divine_ssj',
    name: 'Divine Super Saiyan',
    shortName: 'Divine SSJ',
    multiplier: 20_000_000_000_000,
    kiDrainPerTurn: 60,
    hpDrainPerTurn: 0,
    evadeBonus: 0.78,
    unlockPowerLevel: 30_000_000_000,
    unlockStats: [
      { stat: 'strength', value: 1200, label: '1,200 Strength' },
      { stat: 'kiControl', value: 1200, label: '1,200 Ki Control' },
      { stat: 'speed', value: 1250, label: '1,250 Speed' },
      { stat: 'endurance', value: 1300, label: '1,300 Endurance' },
    ],
    unlockPriorFormMastery: { formId: 'ui2', level: 3, label: 'UI 2 Mastery Lv. 3' },
    auraColor: '#FDE047',
    auraSecondary: '#38BDF8',
    accentText: 'text-amber-200',
    borderGlow: 'border-amber-300',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter:
      'saturate(1.25) brightness(1.38) contrast(1.18) drop-shadow(0 0 36px rgba(253,224,71,0.95)) drop-shadow(0 0 22px rgba(56,189,248,0.8))',
    hasLightning: true,
    description:
      'Absolute apex of Saiyan divinity unlocked through transcendent training and UI 2 Mastery Lv. 3. Celestial golden-prism Ki multiplying combat power by 20 trillion.',
    perkSummary: '20,000,000,000,000x Power · Celestial apex · 78% Evade',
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
    description: 'King Kai’s crimson amplification technique unlocked Over 8,000! Scalable from x5 up to x100.',
    perkSummary: '5x–100x Power · +13–30% Strike damage · Scaling HP recoil',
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
    unlockStat: { stat: 'strength', value: 330, label: '330 Strength' },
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
    unlockStat: { stat: 'kiControl', value: 220, label: '220 Ki Control' },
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
    unlockStat: { stat: 'speed', value: 320, label: '320 Speed' },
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
    unlockStat: { stat: 'endurance', value: 215, label: '215 Endurance' },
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
    unlockStat: { stat: 'endurance', value: 320, label: '320 Endurance' },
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
    unlockStat: { stat: 'kiControl', value: 215, label: '215 Ki Control' },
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
    unlockStat: { stat: 'endurance', value: 320, label: '320 Endurance' },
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
    unlockStat: { stat: 'strength', value: 215, label: '215 Strength' },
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
    unlockStat: { stat: 'kiControl', value: 320, label: '320 Ki Control' },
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
export const AFTERLIFE_DURATION_MS = 30 * 60 * 1000; // 30 minutes
export const GRAND_PRIEST_EXILE_MS = 7 * 24 * 60 * 60 * 1000; // 1 week (7 days)
export const EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE = 5;
export const EARTH_DRAGON_BALL_STONE_DURATION_MS = 15 * 60 * 1000; // 15 minutes
export const GRAND_PRIEST_POWER_LEVEL = 1.5e22;
export const ZENO_BOSS_POWER_LEVEL = 9.99e24;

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
    description: 'King Kai’s miniature planet at the end of Snake Way.',
    accentText: 'text-emerald-300',
    borderColor: 'border-emerald-500/50',
  },
  {
    id: 'west_kai',
    name: 'West Kai’s Planet',
    kaiMaster: 'West Kai',
    gravityLabel: 'Sonic Gale Track',
    powerMultiplier: 1.85,
    statMultiplier: 1.6,
    masteryBonusXp: 8,
    dragonDropBonus: 0.06,
    costZeni: 3500,
    requiredBasePL: 18000,
    description: 'Home of Pikkon’s mentor, built for blinding speed and reflex conditioning.',
    accentText: 'text-cyan-300',
    borderColor: 'border-cyan-500/55',
  },
  {
    id: 'east_kai',
    name: 'East Kai’s Planet',
    kaiMaster: 'East Kai',
    gravityLabel: 'Precision Circuit',
    powerMultiplier: 2.35,
    statMultiplier: 1.9,
    masteryBonusXp: 10,
    dragonDropBonus: 0.07,
    costZeni: 12000,
    requiredBasePL: 120000,
    description: 'High-speed celestial track sharpening Ki efficiency and form retention.',
    accentText: 'text-indigo-300',
    borderColor: 'border-indigo-500/55',
  },
  {
    id: 'south_kai',
    name: 'South Kai’s Planet',
    kaiMaster: 'South Kai',
    gravityLabel: '40-Ton Spirit Arena',
    powerMultiplier: 2.9,
    statMultiplier: 2.4,
    masteryBonusXp: 12,
    dragonDropBonus: 0.08,
    costZeni: 35000,
    requiredBasePL: 1500000,
    description: 'Heavy-tonnage world forging raw Strength and physical resilience.',
    accentText: 'text-orange-300',
    borderColor: 'border-orange-500/60',
  },
  {
    id: 'grand_kai',
    name: 'Grand Kai’s Planet & Palace',
    kaiMaster: 'Grand Kai',
    gravityLabel: 'Heavenly Zenith',
    powerMultiplier: 4.2,
    statMultiplier: 3.1,
    masteryBonusXp: 18,
    dragonDropBonus: 0.1,
    costZeni: 95000,
    requiredBasePL: 18000000,
    description: 'Palace overlooking all four galaxies and host to the Otherworld Tournament.',
    accentText: 'text-yellow-300',
    borderColor: 'border-yellow-500/65',
  },
  {
    id: 'sacred_kai',
    name: 'Sacred World of the Kai',
    kaiMaster: 'Supreme Kai & Elder Kai',
    gravityLabel: 'Kaioshin Sanctuary',
    powerMultiplier: 6.5,
    statMultiplier: 4.4,
    masteryBonusXp: 25,
    dragonDropBonus: 0.14,
    costZeni: 320000,
    requiredBasePL: 120000000,
    description: 'Ancient Kaioshin realm of the Z-Sword and dormant potential awakening.',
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
    powerLevel: 1800,
    maxHp: 750,
    attack: 62,
    defense: 24,
    speed: 45,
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
    powerLevel: 3800,
    maxHp: 1450,
    attack: 110,
    defense: 42,
    speed: 62,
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
    powerLevel: 8500,
    maxHp: 2800,
    attack: 185,
    defense: 75,
    speed: 95,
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
    powerLevel: 12000,
    maxHp: 3600,
    attack: 220,
    defense: 95,
    speed: 120,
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
    powerLevel: 15000,
    maxHp: 4500,
    attack: 260,
    defense: 110,
    speed: 135,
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
    powerLevel: 42000,
    maxHp: 11000,
    attack: 490,
    defense: 210,
    speed: 210,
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
    powerLevel: 180000,
    maxHp: 32000,
    attack: 1200,
    defense: 520,
    speed: 480,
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
    powerLevel: 380000,
    maxHp: 58000,
    attack: 1900,
    defense: 900,
    speed: 780,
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
    powerLevel: 950000,
    maxHp: 135000,
    attack: 4200,
    defense: 2100,
    speed: 1450,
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
    powerLevel: 1400000,
    maxHp: 175000,
    attack: 5800,
    defense: 2400,
    speed: 3200,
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
    powerLevel: 1850000,
    maxHp: 220000,
    attack: 7400,
    defense: 3000,
    speed: 3600,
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
    powerLevel: 4200000,
    maxHp: 460000,
    attack: 14500,
    defense: 6200,
    speed: 5800,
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
    powerLevel: 28000000,
    maxHp: 2400000,
    attack: 58000,
    defense: 24000,
    speed: 22000,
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
    powerLevel: 120000000,
    maxHp: 8500000,
    attack: 180000,
    defense: 75000,
    speed: 68000,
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
    powerLevel: 680000000,
    maxHp: 42000000,
    attack: 760000,
    defense: 320000,
    speed: 310000,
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
    powerLevel: 420000000,
    maxHp: 28000000,
    attack: 520000,
    defense: 220000,
    speed: 210000,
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
    powerLevel: 3200000000,
    maxHp: 185000000,
    attack: 2900000,
    defense: 1250000,
    speed: 1100000,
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
    powerLevel: 45000000000,
    maxHp: 1900000000,
    attack: 24000000,
    defense: 10500000,
    speed: 9800000,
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
    powerLevel: 72000000000,
    maxHp: 2900000000,
    attack: 36000000,
    defense: 15500000,
    speed: 14500000,
    rewardPowerBoost: 26000000000,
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
    powerLevel: 180000000000,
    maxHp: 6800000000,
    attack: 82000000,
    defense: 36000000,
    speed: 31000000,
    rewardPowerBoost: 65000000000,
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
    powerLevel: 540000000000,
    maxHp: 18000000000,
    attack: 210000000,
    defense: 92000000,
    speed: 74000000,
    rewardPowerBoost: 185000000000,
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
    powerLevel: 1200000000000,
    maxHp: 38000000000,
    attack: 440000000,
    defense: 180000000,
    speed: 165000000,
    rewardPowerBoost: 420000000000,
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
    powerLevel: 8500000000000,
    maxHp: 220000000000,
    attack: 2600000000,
    defense: 1100000000,
    speed: 980000000,
    rewardPowerBoost: 3000000000000,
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
    powerLevel: 38000000000000,
    maxHp: 900000000000,
    attack: 10500000000,
    defense: 4500000000,
    speed: 4800000000,
    rewardPowerBoost: 14000000000000,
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
    powerLevel: 240000000000000,
    maxHp: 5200000000000,
    attack: 58000000000,
    defense: 25000000000,
    speed: 22000000000,
    rewardPowerBoost: 85000000000000,
    rewardZeni: 7500000,
    rewardSenzu: 3,
    description: 'All seven Shadow Dragons absorbed into one cataclysmic Minus Energy Karma Ball.',
    specialAttack: 'Minus Energy Power Ball',
    taunt: '“All seven Dragon Balls belong to darkness now!”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(240deg) saturate(1.4)',
    auraColor: '#C084FC',
  },

  // Dragon Ball Super
  {
    id: 'beerus',
    name: 'Beerus (God of Destruction)',
    title: 'Destroyer of Universe 7',
    saga: 'DBS · Battle of Gods',
    era: 'DBS',
    powerLevel: 1800000000000000,
    maxHp: 36000000000000,
    attack: 420000000000,
    defense: 190000000000,
    speed: 175000000000,
    rewardPowerBoost: 650000000000000,
    rewardZeni: 15000000,
    rewardSenzu: 3,
    description: 'Feline God of Destruction wielding Hakai erasure and Beerus Balls.',
    specialAttack: 'Sphere of Destruction',
    taunt: '“Show me a fight worth delaying my nap for.”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(265deg) saturate(1.5)',
    auraColor: '#A855F7',
  },
  {
    id: 'hit',
    name: 'Hit (Time-Skip Assassin)',
    title: 'Legendary Assassin of U6',
    saga: 'DBS · Universe 6 Saga',
    era: 'DBS',
    powerLevel: 12000000000000000,
    maxHp: 210000000000000,
    attack: 2400000000000,
    defense: 1100000000000,
    speed: 1450000000000,
    rewardPowerBoost: 4500000000000000,
    rewardZeni: 28000000,
    rewardSenzu: 3,
    description: 'Master of Time-Skip who stores skipped moments in a parallel dimension.',
    specialAttack: 'Time-Skip Molotov',
    taunt: '“Your movements are already frozen in my Time-Skip.”',
    imageSrc: ASSETS.blueFighter,
    imageFilter: 'hue-rotate(235deg) saturate(1.3)',
    auraColor: '#818CF8',
  },
  {
    id: 'fused_zamasu',
    name: 'Fused Zamasu',
    title: 'Immortal Divine Halo',
    saga: 'DBS · Future Trunks Saga',
    era: 'DBS',
    powerLevel: 75000000000000000,
    maxHp: 1200000000000000,
    attack: 13500000000000,
    defense: 6200000000000,
    speed: 5800000000000,
    rewardPowerBoost: 28000000000000000,
    rewardZeni: 48000000,
    rewardSenzu: 3,
    description: 'Potara fusion radiating Holy Wrath and Blades of Judgment.',
    specialAttack: 'Lightning of Absolution',
    taunt: '“Revere this supreme, immortal god!”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'hue-rotate(110deg) brightness(1.15)',
    auraColor: '#FDE047',
  },
  {
    id: 'jiren',
    name: 'Jiren (Limit-Broken Full Power)',
    title: 'Strongest Mortal of U11',
    saga: 'DBS · Tournament of Power',
    era: 'DBS',
    powerLevel: 1200000000000000000,
    maxHp: 18000000000000000,
    attack: 195000000000000,
    defense: 92000000000000,
    speed: 88000000000000,
    rewardPowerBoost: 450000000000000000,
    rewardZeni: 95000000,
    rewardSenzu: 4,
    description: 'Pride Trooper titan whose sheer glare deflects Spirit Bombs.',
    specialAttack: 'Overheat Magnetron',
    taunt: '“Power is absolute. Nothing else matters.”',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(-32deg) saturate(1.7) contrast(1.2)',
    auraColor: '#EF4444',
  },
  {
    id: 'broly_dbs',
    name: 'Broly (Full Power LSSJ)',
    title: 'Legendary Beast of Vampa',
    saga: 'DBS · Broly Movie',
    era: 'DBS',
    powerLevel: 6500000000000000000,
    maxHp: 85000000000000000,
    attack: 920000000000000,
    defense: 410000000000000,
    speed: 390000000000000,
    rewardPowerBoost: 2400000000000000000,
    rewardZeni: 165000000,
    rewardSenzu: 4,
    description: 'Shatters dimensions with Gigantic Omegas as his power climbs endlessly.',
    specialAttack: 'Gigantic Roar',
    taunt: '“KAKAROT!! GRAAAHHH!!”',
    imageSrc: ASSETS.ssjFighter,
    imageFilter: 'hue-rotate(42deg) saturate(1.65) contrast(1.2)',
    auraColor: '#84CC16',
  },
  {
    id: 'black_frieza',
    name: 'Black Frieza',
    title: 'Ten-Year Hyperbolic Apex',
    saga: 'DBS · Granolah / Black Frieza',
    era: 'DBS',
    powerLevel: 45000000000000000000,
    maxHp: 520000000000000000,
    attack: 5800000000000000,
    defense: 2600000000000000,
    speed: 2500000000000000,
    rewardPowerBoost: 16000000000000000000,
    rewardZeni: 320000000,
    rewardSenzu: 4,
    description: 'Obsidian-chrome emperor forged inside a hidden Time Chamber.',
    specialAttack: 'Black Emperor Burst',
    taunt: '“Ten years of training—and now I rule the cosmos.”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'saturate(0.25) contrast(1.35) brightness(0.9)',
    auraColor: '#CBD5E1',
  },
  {
    id: 'whis',
    name: 'Whis (Angel Attendant)',
    title: 'Master of Autonomous Ultra Instinct',
    saga: 'DBS · Angel Realm',
    era: 'DBS',
    powerLevel: 320000000000000000000,
    maxHp: 3400000000000000000,
    attack: 38000000000000000,
    defense: 19000000000000000,
    speed: 22000000000000000,
    rewardPowerBoost: 110000000000000000000,
    rewardZeni: 750000000,
    rewardSenzu: 5,
    description: 'Universe 7 Angel teacher dodging nearly every strike effortlessly.',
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
    maxHp: 140000000000000000000,
    attack: 1600000000000000000,
    defense: 950000000000000000,
    speed: 1200000000000000000,
    rewardPowerBoost: 4000000000000000000000,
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
    title: 'Undefeatable Ruler of All Universes',
    saga: 'DBS · Omni-King Throne',
    era: 'DBS',
    powerLevel: ZENO_BOSS_POWER_LEVEL,
    maxHp: 999999999999999999999,
    attack: 999999999999999999999,
    defense: 999999999999999999999,
    speed: 999999999999999999999,
    rewardPowerBoost: 0,
    rewardZeni: 0,
    rewardSenzu: 0,
    description: 'Absolute Omni-King who can NEVER be defeated in combat. Use Earth, Namek, or Super Dragon Balls to surpass his Power Level!',
    specialAttack: 'Multiversal Erase',
    taunt: '“Bye-bye! You’re fun, so let’s play—but nobody can beat Zeno!”',
    imageSrc: ASSETS.mythicalSsj5Fighter,
    imageFilter: 'saturate(1.45) brightness(1.38) drop-shadow(0 0 28px rgba(253,224,71,0.9))',
    auraColor: '#FDE047',
    isUndefeatable: true,
  },
];

export function getSagaBossById(id: string): SagaBoss {
  return SAGA_BOSSES.find((b) => b.id === id) ?? SAGA_BOSSES[0];
}

export const INITIAL_PLAYER_PROGRESS: PlayerProgress = {
  warriorName: 'Kakarot',
  raceId: 'saiyan',
  saiyanClass: 'low_class',
  hasLegendaryBloodline: false,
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
  ownedGearIds: [],
  totalDrillsCompleted: 0,
  maxWeightLifted: 0,
  maxPushups: 0,
  maxSitups: 0,
  maxSpeedDrills: 0,
  worldYear: 750,
  birthWorldYear: DEFAULT_PLAYER_BIRTH_YEAR,
  hasImmortality: false,
  hasGodhood: false,
  isDead: false,
  afterlifeEndsAt: null,
  afterlifeDeathsCount: 0,
  activeKaiPlanetId: 'earth',
  unlockedKaiPlanetIds: [...DEFAULT_UNLOCKED_KAI_PLANETS],
  activeGalaxyPlanetId: 'dbz_earth',
  unlockedGalaxyPlanetIds: ['dbz_earth'],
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
  formerGrandPriestOtherworldEndsAt: null,
  formerGrandPriestReadyToChallenge: false,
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
  const staminaCost = Math.max(
    1,
    Math.round(
      activeGravity.staminaCost *
        majinStaminaFactor *
        saiyanTraining.staminaCostMultiplier
    )
  );

  const gravityStatScale = Math.sqrt(activeGravity.multiplier);
  const androidPowerBonus = player.raceId === 'android' ? 1.12 : 1;
  const friezaStrBonus = player.raceId === 'frieza' ? 1.15 : 1;
  const humanKiSpdBonus = player.raceId === 'human' ? 1.15 : 1;
  const namekEndBonus = player.raceId === 'namekian' ? 1.15 : 1;

  const earlyDamping =
    player.basePowerLevel < 15000
      ? 0.35 + (player.basePowerLevel / 15000) * 0.65
      : 1;
  const afterlifeMultiplier = player.isDead ? 1.25 : 1;

  const powerGain = Math.max(
    5,
    Math.round(
      24 *
        activeGravity.gainBoost *
        gearMultiplier *
        formBoost *
        androidPowerBonus *
        saiyanTraining.gainMultiplier *
        afterlifeMultiplier *
        earlyDamping *
        0.45
    )
  );
  const zeniGain = Math.round(
    55 *
      Math.sqrt(activeGravity.gainBoost) *
      androidPowerBonus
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

  strengthGain = Math.max(
    1,
    Math.round(strengthGain * friezaStrBonus * saiyanTraining.gainMultiplier)
  );
  kiGain = Math.max(
    1,
    Math.round(kiGain * humanKiSpdBonus * saiyanTraining.gainMultiplier)
  );
  speedGain = Math.max(
    1,
    Math.round(speedGain * humanKiSpdBonus * saiyanTraining.gainMultiplier)
  );
  enduranceGain = Math.max(
    1,
    Math.round(enduranceGain * namekEndBonus * saiyanTraining.gainMultiplier)
  );

  const masteryGain = Math.max(
    1,
    Math.round(
      4 *
        (player.raceId === 'half_saiyan' ? 1.2 : 1) *
        saiyanTraining.masteryMultiplier
    )
  );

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
} {
  if (!isSaiyanBloodlineRace(raceId)) {
    return {
      saiyanClass: undefined,
      classMeta: undefined,
      hasLegendaryBloodline: false,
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
  return {
    saiyanClass,
    classMeta,
    hasLegendaryBloodline,
  };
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
  meetsAge: boolean;
  meetsBloodline: boolean;
  meetsAll: boolean;
  missingSummary: string;
} {
  if (form.multiplier <= 1) {
    return {
      meetsPL: true,
      meetsStat: true,
      meetsAge: true,
      meetsBloodline: true,
      meetsAll: true,
      missingSummary: '',
    };
  }
  const effectiveStats = getEffectiveStats(player);
  const meetsAge = !effectiveStats.ageVitality.isTransformLockedByAge;
  const meetsBloodline = !form.requiresLegendaryBloodline || Boolean(player.hasLegendaryBloodline);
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
    meetsAll: meetsBloodline && meetsAge && meetsPL && meetsStat,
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
  const safeBase =
    typeof player.basePowerLevel === 'number' && !Number.isNaN(player.basePowerLevel) && player.basePowerLevel >= 0
      ? player.basePowerLevel
      : 1500;
  return Math.floor(safeBase * form.multiplier * masteryBonus);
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



