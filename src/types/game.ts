export type GameScreen = 'TITLE_MENU' | 'PLAYING';

export type ActiveTab =
  | 'DOJO'
  | 'FORMS'
  | 'RACES'
  | 'BATTLES'
  | 'PLANETS'
  | 'OTHERWORLD'
  | 'TOURNAMENT'
  | 'DRAGON_BALLS';

export type SagaEra = 'DB' | 'DBZ' | 'DBGT' | 'DBS';

export type WarriorRaceId =
  | 'saiyan'
  | 'half_saiyan'
  | 'human'
  | 'namekian'
  | 'frieza'
  | 'majin'
  | 'android';

export interface WarriorRace {
  id: WarriorRaceId;
  name: string;
  shortName: string;
  tagline: string;
  passiveTitle: string;
  passiveDescription: string;
  accentColor: string;
  accentText: string;
  badgeBg: string;
  borderColor: string;
  baseFormId: SaiyanFormId;
}

export type SaiyanClassId = 'low_class' | 'medium_class' | 'elite_class';

export type SaiyanFormId =
  | 'base'
  | 'kaioken'
  | 'ssj1'
  | 'lssj'
  | 'ussj'
  | 'ussj2'
  | 'ssj2'
  | 'ssj3'
  | 'ssj4'
  | 'ssg'
  | 'ssb'
  | 'ssb_kaioken'
  | 'lssj_fp'
  | 'ui'
  | 'ssj5'
  | 'ui_ssj5'
  | 'ssj6'
  | 'ui2'
  | 'divine_ssj'
  | 'half_base'
  | 'half_kaioken'
  | 'half_ssj1'
  | 'half_lssj'
  | 'half_ussj'
  | 'half_ussj2'
  | 'half_ssj2'
  | 'half_mystic'
  | 'half_ultimate'
  | 'half_beast'
  | 'half_lssj_fp'
  | 'half_true_beast'
  | 'half_astral_beast'
  | 'half_celestial_zenith'
  | 'human_base'
  | 'human_kaioken'
  | 'human_buff'
  | 'human_four_witches'
  | 'human_potential'
  | 'human_no_ego'
  | 'human_ultimate'
  | 'human_god_ki'
  | 'human_ui'
  | 'human_seraphic'
  | 'human_astral_apex'
  | 'human_eternal_zen'
  | 'nam_base'
  | 'nam_kaioken'
  | 'nam_giant'
  | 'nam_nail'
  | 'nam_kami'
  | 'nam_red_eye'
  | 'nam_potential'
  | 'nam_orange'
  | 'nam_god'
  | 'nam_namek_sage'
  | 'nam_eternal_emerald'
  | 'nam_zalama_heir'
  | 'fr_first'
  | 'fr_second'
  | 'fr_third'
  | 'fr_final'
  | 'fr_100pct'
  | 'fr_fifth'
  | 'fr_golden'
  | 'fr_true_golden'
  | 'fr_black'
  | 'fr_true_black'
  | 'fr_cosmic_emperor'
  | 'fr_astral_tyrant'
  | 'maj_fat'
  | 'maj_evil'
  | 'maj_super'
  | 'maj_gotenks'
  | 'maj_gohan'
  | 'maj_kid'
  | 'maj_dark'
  | 'maj_grand'
  | 'maj_ultra'
  | 'maj_primordial'
  | 'maj_astral_chaos'
  | 'maj_eternal_majin'
  | 'and_imperfect'
  | 'and_semi'
  | 'and_super'
  | 'and_perfect'
  | 'and_super_perfect'
  | 'and_x'
  | 'and_max'
  | 'and_god'
  | 'and_singularity'
  | 'and_infinite_god'
  | 'and_celestial_core';

export interface FormStatRequirement {
  stat: 'strength' | 'kiControl' | 'speed' | 'endurance';
  value: number;
  label: string;
}

export interface SaiyanForm {
  id: SaiyanFormId;
  name: string;
  shortName: string;
  multiplier: number;
  kiDrainPerTurn: number;
  hpDrainPerTurn: number;
  evadeBonus: number;
  unlockPowerLevel: number;
  unlockStat?: FormStatRequirement;
  unlockStats?: FormStatRequirement[];
  unlockPriorFormMastery?: {
    formId: SaiyanFormId;
    level: number;
    label: string;
  };
  requiresLegendaryBloodline?: boolean;
  requiresGodhood?: boolean;
  auraColor: string;
  auraSecondary: string;
  accentText: string;
  borderGlow: string;
  imageSrc: string;
  imageFilter: string;
  hasLightning: boolean;
  description: string;
  perkSummary: string;
}

export interface GravityTier {
  id: string;
  name: string;
  multiplier: number;
  gainBoost: number;
  staminaCost: number;
  costZeni: number;
  requiredBasePL: number;
  description: string;
}

export interface GearItem {
  id: string;
  name: string;
  costZeni: number;
  gainMultiplierBonus: number;
  statBonusLabel: string;
  bonusStrength: number;
  bonusKiControl: number;
  bonusSpeed: number;
  bonusEndurance: number;
}

export type KaiPlanetId =
  | 'earth'
  | 'north_kai'
  | 'south_kai'
  | 'east_kai'
  | 'west_kai'
  | 'grand_kai'
  | 'sacred_kai';

export type OtherworldKaiMasterId =
  | 'north_kai'
  | 'south_kai'
  | 'west_kai'
  | 'east_kai'
  | 'grand_kai'
  | 'supreme_kai';

export interface KaiPlanet {
  id: KaiPlanetId;
  name: string;
  kaiMaster: string;
  gravityLabel: string;
  powerMultiplier: number;
  statMultiplier: number;
  masteryBonusXp: number;
  dragonDropBonus: number;
  costZeni: number;
  requiredBasePL: number;
  description: string;
  accentText: string;
  borderColor: string;
}

export interface GalaxyPlanet {
  id: string;
  name: string;
  era: 'DBZ' | 'DBGT' | 'DBS';
  quadrant: string;
  gravityLabel: string;
  powerMultiplier: number;
  statMultiplier: number;
  zeniMultiplier: number;
  zenkaiBonusPct?: number;
  dragonDropBonus: number;
  requiredBasePL: number;
  travelCostZeni: number;
  description: string;
  bossId: string;
  bossName: string;
  accentText: string;
  borderColor: string;
  mapX: number;
  mapY: number;
  planetSize: 'sm' | 'md' | 'lg' | 'xl';
  planetSurface: string;
  planetAtmosphere: string;
  hasRing?: boolean;
  hasHalo?: boolean;
}

export interface SagaBoss {
  id: string;
  name: string;
  title: string;
  saga: string;
  era: SagaEra;
  powerLevel: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  rewardPowerBoost: number;
  rewardZeni: number;
  rewardSenzu: number;
  description: string;
  specialAttack: string;
  taunt: string;
  imageSrc: string;
  imageFilter: string;
  auraColor: string;
  isUndefeatable?: boolean;
  isGrandPriest?: boolean;
  isAlmostUnbeatable?: boolean;
}

export type DragonType = 'EARTH' | 'NAMEK' | 'SUPER';

export interface WishHistoryEntry {
  wishTitle: string;
  grantedAt: string;
  dragonType: DragonType;
  outcomeSummary: string;
}

export interface TournamentHistoryEntry {
  edition: number;
  year: number;
  championName: string;
  playerPlacement: string;
  finalOpponentName: string;
  prizeZeni: number;
  winMethod: string;
}

export interface TopHistoryEntry {
  edition: number;
  winningUniverse: number;
  playerPlacement: string;
  eliminatedCount: number;
  prizeZeni: number;
  mvpName: string;
}

export interface OtherworldTournamentEntry {
  edition: number;
  championName: string;
  playerPlacement: string;
  finalOpponentName: string;
  prizeZeni: number;
  winMethod: string;
}

export interface AfterlifeTrainingState {
  enabled: boolean;
  powerLevelGained: number;
  strengthGained: number;
  kiControlGained: number;
  speedGained: number;
  enduranceGained: number;
  masteryXpGained: number;
  ticksCompleted: number;
}

export interface OtherworldMasterProgress {
  xp: number;
  drillsCompleted: number;
}

export interface OtherworldTrainingState {
  activeMasterId: OtherworldKaiMasterId;
  masterProgress: Record<OtherworldKaiMasterId, OtherworldMasterProgress>;
}

export type TrainingActivityCategory =
  | 'GRAVITY'
  | 'FORM'
  | 'MASTERY'
  | 'GEAR'
  | 'ZENKAI'
  | 'DRILL'
  | 'REALM'
  | 'BATTLE'
  | 'WISH';

export interface TrainingActivityEntry {
  id: string;
  title: string;
  detail: string;
  category: TrainingActivityCategory;
  timestamp: string;
}

export interface PowerHistoryEntry {
  year: number;
  basePowerLevel: number;
  effectivePL: number;
}

export interface PlayerProgress {
  warriorName: string;
  raceId: WarriorRaceId;
  saiyanClass?: SaiyanClassId;
  hasLegendaryBloodline?: boolean;
  basePowerLevel: number;
  strength: number;
  kiControl: number;
  speed: number;
  endurance: number;
  maxKi: number;
  stamina: number;
  maxStamina: number;
  zeni: number;
  senzuBeans: number;
  zenkaiCharge: number;
  zenkaiCount: number;
  activeFormId: SaiyanFormId;
  kaiokenMultiplier: number;
  suppressedPowerLevel: number | null;
  unlockedForms: SaiyanFormId[];
  formMastery: Record<string, number>;
  activeGravityId: string;
  customGravityMultiplier: number;
  unlockedGravityIds: string[];
  ownedGearIds: string[];
  totalDrillsCompleted: number;
  maxWeightLifted: number;
  maxPushups: number;
  maxSitups: number;
  maxSpeedDrills: number;
  worldYear: number;
  birthWorldYear: number;
  hasImmortality: boolean;
  hasGodhood: boolean;
  isDead: boolean;
  deathCause?: 'BATTLE' | 'NATURAL';
  afterlifeEndsAt: number | null;
  afterlifeFallenTo?: string;
  afterlifeDeathsCount: number;
  afterlifeTraining?: AfterlifeTrainingState;
  otherworldTraining?: OtherworldTrainingState;
  activeKaiPlanetId: KaiPlanetId;
  unlockedKaiPlanetIds: KaiPlanetId[];
  activeGalaxyPlanetId: string;
  unlockedGalaxyPlanetIds: string[];
  defeatedBossIds: string[];
  bossDefeatCounts: Record<string, number>;
  totalBattlesWon: number;
  totalDamageDealt: number;
  nextTournamentYear: number;
  tournamentEdition: number;
  tournamentsWon: number;
  tournamentsEntered: number;
  tournamentHistory: TournamentHistoryEntry[];
  topWins: number;
  topEntered: number;
  topHistory: TopHistoryEntry[];
  otherworldWins: number;
  otherworldEntered: number;
  otherworldHistory: OtherworldTournamentEntry[];
  dragonBallsCollected: number[];
  namekDragonBallsCollected: number[];
  superDragonBallsCollected: number[];
  earthDragonBallUses: number;
  dragonBallsStoneUntil: number | null;
  wishesGrantedCount: number;
  porungaWishesCount: number;
  superShenronWishesCount: number;
  wishHistory: WishHistoryEntry[];
  isGrandPriest: boolean;
  formerGrandPriestOtherworldEndsAt: number | null;
  formerGrandPriestReadyToChallenge: boolean;
  trainingActivityLog?: TrainingActivityEntry[];
  powerHistory: PowerHistoryEntry[];
}
