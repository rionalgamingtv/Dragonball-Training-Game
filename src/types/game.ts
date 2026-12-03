export type GameScreen = 'TITLE_MENU' | 'CHARACTER_CREATION' | 'PLAYING';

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
  | 'android'
  | 'god_of_destruction';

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

export type WarriorGender = 'MALE' | 'FEMALE';

export type WarriorBodyType = 'NORMAL' | 'MEDIUM' | 'BULKY';

export type WarriorNameMode = 'FIRST_LAST' | 'CUSTOM';

export type SaiyanFormId =
  | 'base'
  | 'kaioken'
  | 'ssj1'
  | 'lssj'
  | 'ussj2'
  | 'ussj'
  | 'ssj2'
  | 'ssj3'
  | 'ssj4'
  | 'ssg'
  | 'ssb'
  | 'ssb_kaioken'
  | 'lssj_fp'
  | 'ui'
  | 'half_base'
  | 'half_kaioken'
  | 'half_ssj1'
  | 'half_lssj'
  | 'half_ussj2'
  | 'half_ussj'
  | 'half_ssj2'
  | 'half_mystic'
  | 'half_beast'
  | 'half_lssj_fp'
  | 'human_base'
  | 'human_kaioken'
  | 'human_buff'
  | 'human_four_witches'
  | 'human_potential'
  | 'human_no_ego'
  | 'human_ui'
  | 'nam_base'
  | 'nam_kaioken'
  | 'nam_giant'
  | 'nam_nail'
  | 'nam_kami'
  | 'nam_potential'
  | 'nam_orange'
  | 'fr_first'
  | 'fr_second'
  | 'fr_third'
  | 'fr_final'
  | 'fr_100pct'
  | 'fr_fifth'
  | 'fr_golden'
  | 'fr_true_golden'
  | 'fr_black'
  | 'maj_fat'
  | 'maj_evil'
  | 'maj_super'
  | 'maj_gotenks'
  | 'maj_gohan'
  | 'maj_kid'
  | 'and_imperfect'
  | 'and_semi'
  | 'and_perfect'
  | 'and_super_perfect'
  | 'destroyer_base';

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

export type PlanetStoryStatus = 'UNAWARE' | 'NOTICED' | 'EXILED' | 'CONQUERED' | 'REMATCH_READY';

export interface PlanetStoryProgress {
  status: PlanetStoryStatus;
  noticedAt?: number;
  conqueredAt?: number;
  rulerTitle?: string;
  rematchEndsAt?: number | null;
  rematchReady?: boolean;
  throneDefenses?: number;
  wastesExileCount?: number;
}

export interface PlanetStorylineConfig {
  planetId: string;
  arcTitle: string;
  antagonistName: string;
  bossId: string;
  noticeEffectivePL: number;
  noticeBasePL?: number;
  enforcesExile: boolean;
  unawareSummary: string;
  noticeTitle: string;
  noticeDialogue: string;
  exileBanNote?: string;
  victoryTitle: string;
  victoryEpilogue: string;
  rematchDelayMs?: number;
  rematchLabel?: string;
  rematchDialogue?: string;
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
  isZeno?: boolean;
  isGrandPriest?: boolean;
  isAlmostUnbeatable?: boolean;
}

export type WarriorAlignment = 'GOOD' | 'EVIL';

export type KingYemmaVerdict = 'PENDING' | 'OTHERWORLD' | 'HFIL';

export type AfterlifeRealmZone =
  | 'CHECK_IN'
  | 'HFIL'
  | 'SNAKE_WAY'
  | 'KAI_REALM'
  | 'GRAND_KAI_PALACE'
  | 'TRAINING_GROUNDS';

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

export type AfterlifeAutoFocus =
  | 'BALANCED'
  | 'STRENGTH'
  | 'KI'
  | 'SPEED'
  | 'ENDURANCE'
  | 'MASTERY';

export interface AfterlifeTrainingState {
  enabled: boolean;
  focus?: AfterlifeAutoFocus;
  targetNodeId?: string;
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
  | 'WISH'
  | 'TECHNIQUE'
  | 'CHAMBER'
  | 'MENTOR'
  | 'FUSION'
  | 'SPACE'
  | 'ALLY'
  | 'BOUNTY'
  | 'SUPPLY'
  | 'ZSOUL';

export type SpaceshipId =
  | 'saiyan_pod'
  | 'namek_cruiser'
  | 'capsule_ship'
  | 'gt_grand_tour'
  | 'whis_cube';

export interface ActiveShipFlight {
  fromPlanetId: string;
  toPlanetId: string;
  shipId: SpaceshipId;
  startedAt: number;
  arrivalAt: number;
  distanceLy: number;
}

export type LivingMentorId =
  | 'roshi'
  | 'korin'
  | 'piccolo'
  | 'vegeta'
  | 'elder_kai'
  | 'whis';

export type FusionModeId = 'METAMORAN' | 'POTARA';

export type CapsuleTechId =
  | 'med_pod'
  | 'ki_capacitor'
  | 'scouter_mk2'
  | 'gravity_stabilizer';

export type TechniqueEffectType =
  | 'BURST'
  | 'PIERCE'
  | 'BLIND'
  | 'ANTI_EVIL'
  | 'AFTERIMAGE'
  | 'DESTRUCTION';

export type KiTechniqueId =
  | 'kamehameha'
  | 'galick_gun'
  | 'masenko'
  | 'solar_flare'
  | 'special_beam_cannon'
  | 'final_flash'
  | 'spirit_bomb'
  | 'instant_transmission'
  | 'dragon_fist'
  | 'hakai';

export interface KiTechnique {
  id: KiTechniqueId;
  name: string;
  origin: string;
  effectType: TechniqueEffectType;
  kiCost: number;
  cooldownTurns: number;
  powerScale: number;
  costZeni: number;
  requiredBasePL: number;
  requiresGodhood?: boolean;
  summary: string;
  battleLine: string;
}

export type AllyId =
  | 'krillin'
  | 'piccolo'
  | 'trunks'
  | 'android18'
  | 'vegeta'
  | 'goku';

export type PotentialUpgradeId =
  | 'muscle_density'
  | 'ki_compression'
  | 'autonomous_reflex'
  | 'spirit_resonance';

export type ZSoulId =
  | 'goku_never_give_up'
  | 'vegeta_saiyan_pride'
  | 'piccolo_tactical_mind'
  | 'android_infinite_core'
  | 'whis_ultra_flow'
  | 'zeno_omni_blessing';

export type BountyKind =
  | 'DRILLS'
  | 'BATTLES'
  | 'PLANET_OR_SPAR'
  | 'REST_OR_HARVEST'
  | 'DRAGON_SEARCH';

export interface WarriorBounty {
  id: string;
  kind: BountyKind;
  title: string;
  description: string;
  progress: number;
  target: number;
  rewardZeni: number;
  rewardBasePL: number;
  rewardSenzu: number;
  claimed: boolean;
}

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
  alignment?: WarriorAlignment;
  gender?: WarriorGender;
  bodyType?: WarriorBodyType;
  heightCm?: number;
  weightLbs?: number;
  nameMode?: WarriorNameMode;
  firstName?: string;
  lastName?: string;
  customName?: string;
  hairColor?: string;
  eyeColor?: string;
  outfitStyle?: string;
  outfitPrimaryColor?: string;
  outfitSecondaryColor?: string;
  wristbandStyle?: string;
  wristbandColor?: string;
  bootStyle?: string;
  bootColor?: string;
  saiyanArmorStyle?: string;
  saiyanArmorColor?: string;
  scouterStyle?: string;
  scouterColor?: string;
  chamberClothing?: GravityChamberClothing;
  battleClothing?: GravityChamberClothing;
  afterlifeClothing?: GravityChamberClothing;
  divineRank?: 'mortal' | 'godhood' | 'senior_god';
  saiyanClass?: SaiyanClassId;
  hasLegendaryBloodline?: boolean;
  canAccessSuperSaiyan?: boolean;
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
  gravityAcclimation?: Record<number, number>;
  ownedGearIds: string[];
  totalDrillsCompleted: number;
  maxWeightLifted: number;
  maxPushups: number;
  maxSitups: number;
  maxSpeedDrills: number;
  worldYear: number;
  birthWorldYear: number;
  ageProgressMs?: number;
  hasImmortality: boolean;
  hasGodhood: boolean;
  isDead: boolean;
  deathCause?: 'BATTLE' | 'NATURAL' | 'GRAVITY';
  yemmaVerdict?: KingYemmaVerdict;
  afterlifeLocation?: AfterlifeRealmZone;
  snakeWayProgress?: number;
  afterlifeEndsAt: number | null;
  afterlifeFallenTo?: string;
  afterlifeDeathsCount: number;
  afterlifeTraining?: AfterlifeTrainingState;
  otherworldTraining?: OtherworldTrainingState;
  activeKaiPlanetId: KaiPlanetId;
  unlockedKaiPlanetIds: KaiPlanetId[];
  activeGalaxyPlanetId: string;
  unlockedGalaxyPlanetIds: string[];
  destroyedGalaxyPlanetIds?: string[];
  planetStorylines?: Record<string, PlanetStoryProgress>;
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
  isOmniKing?: boolean;
  zenoDefeated?: boolean;
  formerGrandPriestOtherworldEndsAt: number | null;
  formerGrandPriestReadyToChallenge: boolean;
  learnedTechniques?: KiTechniqueId[];
  equippedTechniques?: KiTechniqueId[];
  techniqueRanks?: Record<string, number>;
  timeChamberVisits?: number;
  timeChamberStreak?: number;
  timeChamberCooldownUntil?: number | null;
  claimedMilestoneIds?: string[];
  activeMentorId?: LivingMentorId | null;
  unlockedMentorIds?: LivingMentorId[];
  mentorBondLevels?: Record<string, number>;
  activeFusionMode?: FusionModeId | null;
  fusionEndsAt?: number | null;
  fusionCooldownUntil?: number | null;
  ownedCapsuleTechIds?: CapsuleTechId[];
  ownedSpaceshipIds?: SpaceshipId[];
  activeSpaceshipId?: SpaceshipId;
  spaceFlightsCompleted?: number;
  lightYearsTraveled?: number;
  unlockedAllyIds?: AllyId[];
  activeAllyId?: AllyId | null;
  senzuGardenLevel?: number;
  senzuHarvestReadyAt?: number | null;
  potentialUpgrades?: Record<PotentialUpgradeId, number>;
  activeBounties?: WarriorBounty[];
  bountiesCompletedCount?: number;
  unlockedZSoulIds?: ZSoulId[];
  equippedZSoulIds?: ZSoulId[];
  dailySupplyStreak?: number;
  lastDailySupplyDate?: string | null;
  bestGauntletWave?: number;
  totalGauntletWavesCleared?: number;
  trainingActivityLog?: TrainingActivityEntry[];
  powerHistory: PowerHistoryEntry[];
}

export type RestMethod = 'SLEEP' | 'MEDITATE';

export type TrainingSpeed = 'SLOW' | 'MEDIUM' | 'FAST';

export type WarriorTrainingPose =
  | 'IDLE'
  | 'STRIKE'
  | 'KI_CHARGE'
  | 'WEIGHTS'
  | 'PUSHUPS'
  | 'SITUPS'
  | 'SPEED'
  | 'MEDITATE'
  | 'SLEEP'
  | 'GRAVITY'
  | 'TRANSFORMING';

export interface WarriorVisualAction {
  pose: WarriorTrainingPose;
  label: string;
  expiresAt: number;
  weightLbs?: number;
}

export interface GravityChamberClothing {
  shirt: boolean;
  armor: boolean;
  shortsMode: boolean;
  wristbands: boolean;
  boots: boolean;
  scouter: boolean;
}


