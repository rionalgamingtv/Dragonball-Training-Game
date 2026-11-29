export type GameScreen = 'TITLE_MENU' | 'PLAYING';

export type ActiveTab =
  | 'DOJO'
  | 'PLANETS'
  | 'OTHERWORLD'
  | 'FORMS'
  | 'BATTLES'
  | 'TOURNAMENT'
  | 'UNIVERSE'
  | 'DRAGON_BALLS'
  | 'MISSIONS'
  | 'ACHIEVEMENTS';

export type WarriorRaceId =
  | 'saiyan'
  | 'half_saiyan'
  | 'human'
  | 'namekian'
  | 'frieza'
  | 'majin'
  | 'android';

export type SaiyanClassId = 'low_class' | 'medium_class' | 'elite_class';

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
  baseFormId: string;
}

export type SaiyanFormId = string;

export interface SaiyanForm {
  id: SaiyanFormId;
  name: string;
  shortName: string;
  multiplier: number;
  kiDrainPerTurn: number;
  hpDrainPerTurn: number;
  evadeBonus: number;
  unlockPowerLevel: number;
  unlockStat?: {
    stat: 'strength' | 'kiControl' | 'speed' | 'endurance';
    value: number;
    label: string;
  };
  unlockStats?: Array<{
    stat: 'strength' | 'kiControl' | 'speed' | 'endurance';
    value: number;
    label: string;
  }>;
  unlockBossId?: string;
  unlockBossName?: string;
  unlockPriorFormMastery?: {
    formId: SaiyanFormId;
    level: number;
    label: string;
  };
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

export type KaiPlanetId =
  | 'earth'
  | 'north_kai'
  | 'south_kai'
  | 'east_kai'
  | 'west_kai'
  | 'grand_kai'
  | 'supreme_kai';

export interface KaiPlanet {
  id: KaiPlanetId;
  name: string;
  kaiMaster: string;
  quadrantLabel: string;
  gravityNote: string;
  description: string;
  powerMultiplier: number;
  strengthMultiplier: number;
  kiMultiplier: number;
  speedMultiplier: number;
  enduranceMultiplier: number;
  zeniMultiplier: number;
  masteryBonusXp: number;
  staminaCostMultiplier: number;
  dragonDropBonus: number;
  requiredBasePL: number;
  costZeni: number;
  accentText: string;
  borderColor: string;
  badgeBg: string;
}

export type PlanetEra = 'DBZ' | 'DBGT' | 'DBS';

export interface GalaxyPlanet {
  id: string;
  name: string;
  era: PlanetEra;
  sectorLabel: string;
  gravityLabel: string;
  description: string;
  mapX: number;
  mapY: number;
  planetRadius: number;
  planetColor: string;
  accentColor: string;
  accentText: string;
  borderColor: string;
  hasRings?: boolean;
  ringColor?: string;
  powerMultiplier: number;
  statMultiplier: number;
  zeniMultiplier: number;
  masteryBonusXp: number;
  staminaCostMultiplier: number;
  dragonDropBonus: number;
  zenkaiBonusPct?: number;
  requiredBasePL: number;
  travelCostZeni: number;
  boss: SagaBoss;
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

export interface SagaBoss {
  id: string;
  name: string;
  saga: string;
  category?: 'VILLAIN' | 'Z_FIGHTER';
  difficultyTier: number;
  difficultyLabel: string;
  powerLevel: number;
  maxHp: number;
  attackPower: number;
  signatureMove: string;
  rewardZeni: number;
  rewardSenzu: number;
  rewardPowerBoost: number;
  accentColor: string;
  avatarInitials: string;
  description: string;
  isNearImpossible?: boolean;
  isUndefeatable?: boolean;
  baseAge?: number;
  maxAge?: number;
  ageLabel?: string;
  activeFormName?: string;
  trainingLevel?: number;
}

export interface TournamentFighter {
  id: string;
  name: string;
  originLabel: string;
  sourceCategory: 'SAGA_BOSS' | 'Z_FIGHTER' | 'BUDOKAI';
  difficultyTier: number;
  difficultyLabel: string;
  powerLevel: number;
  maxHp: number;
  attackPower: number;
  signatureMove: string;
  accentColor: string;
  avatarInitials: string;
  description: string;
  ringPushResist: number;
  baseAge?: number;
  ageLabel?: string;
}

export interface TournamentRecord {
  edition: number;
  year: number;
  championName: string;
  playerPlacement: 'Champion' | 'Finalist' | 'Semifinalist' | 'Quarterfinalist';
  finalOpponentName: string;
  prizeZeni: number;
  winMethod: string;
}

export type TopUniverseNumber = 2 | 3 | 4 | 6 | 7 | 9 | 10 | 11;

export interface TopParticipant {
  id: string;
  name: string;
  universe: TopUniverseNumber;
  role: string;
  signatureMove: string;
  difficultyTier: number;
  canonPowerLevel: number;
  accentColor: string;
  avatarInitials: string;
  description: string;
  waveStage: 1 | 2 | 3; // 1 = Opening Brawl, 2 = Mid-Tournament, 3 = Climax Aces
  assistLabel?: string;
  baseAge?: number;
  ageLabel?: string;
}

export interface TopUniverseInfo {
  universe: TopUniverseNumber;
  name: string;
  teamName: string;
  destroyer: string;
  kai: string;
  angel: string;
  accentColor: string;
  accentText: string;
  borderColor: string;
}

export interface TopRecord {
  runNumber: number;
  won: boolean;
  eliminationsByPlayer: number;
  universesErased: number;
  finalOpponentName: string;
  prizeZeni: number;
  minutesSurvived: number;
}

export type DragonBallSetType = 'EARTH' | 'NAMEK' | 'SUPER';

export type OtherworldQuadrant = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';

export type OtherworldArchetype =
  | 'CHAMPION'
  | 'SPEEDSTER'
  | 'HEAVYWEIGHT'
  | 'TECHNICIAN'
  | 'ALL_ROUNDER';

export type OtherworldKaiMasterId = 'grand_kai' | 'south_kai' | 'east_kai' | 'west_kai';

export interface OtherworldKaiProgress {
  xp: number;
  drillsCompleted: number;
}

export interface OtherworldTrainingState {
  activeMasterId: OtherworldKaiMasterId;
  masterProgress: Record<OtherworldKaiMasterId, OtherworldKaiProgress>;
}

export interface OtherworldFighter {
  id: string;
  name: string;
  quadrant: OtherworldQuadrant;
  quadrantLabel: string;
  title: string;
  archetype: OtherworldArchetype;
  difficultyTier: number;
  difficultyLabel: string;
  powerLevel: number;
  maxHp: number;
  attackPower: number;
  hpWeight: number;
  atkWeight: number;
  defenseRating: number;
  evadeChance: number;
  signatureMove: string;
  specialPerk: string;
  accentColor: string;
  avatarInitials: string;
  description: string;
  baseAge?: number;
  ageLabel?: string;
}

export interface OtherworldTournamentRecord {
  edition: number;
  championName: string;
  playerPlacement: 'Grand Kai Champion' | 'Finalist' | 'Semifinalist' | 'Quarterfinalist';
  finalOpponentName: string;
  prizeZeni: number;
  winMethod: string;
  inAfterlife: boolean;
}

export interface WishHistoryEntry {
  wishTitle: string;
  grantedAt: string;
  dragonType?: DragonBallSetType;
  outcomeSummary?: string;
}

export interface RetiredWarriorRecord {
  id: string;
  warriorName: string;
  raceId: WarriorRaceId;
  retiredAtAge: number;
  retiredAtWorldYear: number;
  effectivePowerLevel: number;
  basePowerLevel: number;
  peakFormName: string;
  tournamentsWon: number;
  topWins: number;
  otherworldWins: number;
  totalBattlesWon: number;
  legacyBonusPct: number;
  retiredAtIso: string;
}

export interface RandomUniverseFighter {
  id: string;
  name: string;
  raceId: WarriorRaceId;
  title: string;
  formName: string;
  origin: string;
  signatureMove: string;
  powerLevel: number;
  basePowerLevel?: number;
  formId?: SaiyanFormId;
  trainingSessions?: number;
  recentAwakening?: string;
  baseAge: number;
  maxAge: number;
  accentColor: string;
  avatarInitials: string;
}

export interface NpcFighterTrainingState {
  trainingLevel: number;
  formIndex: number;
}

export type TrainingActivityCategory =
  | 'GRAVITY'
  | 'FORM'
  | 'MASTERY'
  | 'REALM'
  | 'GEAR'
  | 'ZENKAI'
  | 'DRILL';

export interface TrainingActivityEntry {
  id: string;
  title: string;
  detail?: string;
  timestamp: string;
  category: TrainingActivityCategory;
}

export interface PlayerProgress {
  warriorName: string;
  raceId: WarriorRaceId;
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
  zenkaiCharge: number; // 0 to 100
  zenkaiCount: number;
  activeFormId: SaiyanFormId;
  kaiokenMultiplier: number;
  suppressedPowerLevel?: number | null;
  unlockedForms: SaiyanFormId[];
  formMastery: Record<SaiyanFormId, number>; // XP 0..500 -> Lv 1..5
  activeGravityId: string;
  customGravityMultiplier?: number;
  unlockedGravityIds: string[];
  activeKaiPlanetId?: KaiPlanetId;
  unlockedKaiPlanetIds?: KaiPlanetId[];
  activeGalaxyPlanetId?: string;
  unlockedGalaxyPlanetIds?: string[];
  ownedGearIds: string[];
  defeatedBossIds: string[];
  totalDrillsCompleted: number;
  maxWeightLifted: number;
  maxPushups: number;
  maxSitups: number;
  maxSpeedDrills: number;
  dailyClaims: Record<string, boolean>; // e.g. { drill: true, weight: true, battle: true }
  lastClaimDate: string; // YYYY-MM-DD
  claimedAchievements: Record<string, boolean>;
  dragonBallsCollected: number[]; // 1..7
  namekDragonBallsCollected?: number[]; // 1..7
  superDragonBallsCollected?: number[]; // 1..7
  earthDragonBallUses?: number;
  dragonBallsStoneUntil?: number | null;
  hasImmortality: boolean;
  hasGodhood: boolean;
  wishesGrantedCount: number;
  porungaWishesCount?: number;
  superShenronWishesCount?: number;
  wishHistory?: Array<WishHistoryEntry | string>;
  totalBattlesWon: number;
  totalDamageDealt: number;
  bossDefeatCounts: Record<string, number>;
  isDead: boolean;
  afterlifeEndsAt: number | null;
  afterlifeDeathsCount: number;
  afterlifeFallenTo?: string;
  deathCause?: 'BATTLE' | 'NATURAL';
  afterlifeTraining?: AfterlifeTrainingSession;
  otherworldTraining?: OtherworldTrainingState;
  worldYear: number;
  birthWorldYear?: number;
  nextTournamentYear: number;
  tournamentEdition: number;
  tournamentsWon: number;
  tournamentsEntered: number;
  tournamentHistory: TournamentRecord[];
  topWins: number;
  topEntered: number;
  topHistory: TopRecord[];
  otherworldWins?: number;
  otherworldEntered?: number;
  otherworldHistory?: OtherworldTournamentRecord[];
  retiredWarriors?: RetiredWarriorRecord[];
  legacyMultiplier?: number;
  randomUniverseFighters?: RandomUniverseFighter[];
  sagaFighterTraining?: Record<string, NpcFighterTrainingState>;
  isGrandPriest?: boolean;
  isGrandZeno?: boolean;
  zenoAfterlifeEndsAt?: number | null;
  trainingActivityLog?: TrainingActivityEntry[];
  saiyanClass?: SaiyanClassId;
  canBecomeSuperSaiyan?: boolean;
  powerHistory?: Array<{ year: number; basePowerLevel: number; effectivePL: number }>;
}

export interface AfterlifeTrainingSession {
  enabled: boolean;
  powerLevelGained: number;
  strengthGained: number;
  kiControlGained: number;
  speedGained: number;
  enduranceGained: number;
  masteryXpGained: number;
  ticksCompleted: number;
}

export interface RaceCombatSkills {
  strikeName: string;
  ringBlowName: string;
  blastName: string;
  guardName: string;
  strikeMultiplier: number;
  blastMultiplier: number;
  ringPushBonus: number;
  ringKiCost: number;
  blastKiCost: number;
  perkNote: string;
}
