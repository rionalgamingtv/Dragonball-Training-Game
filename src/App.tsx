import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Crown,
  Dices,
  Dna,
  Eye,
  Flame,
  Globe2,
  Lock,
  Orbit,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FighterStage } from './components/FighterStage';
import { DrillRewardPayload, TrainingDojo } from './components/TrainingDojo';
import { TransformationTree } from './components/TransformationTree';
import { RacesView } from './components/RacesView';
import { SagaBattleArena } from './components/SagaBattleArena';
import { GalaxyMapView } from './components/GalaxyMapView';
import { AfterlifeView } from './components/AfterlifeView';
import { TournamentsView } from './components/TournamentsView';
import { DragonBallsView, DragonWishId } from './components/DragonBallsView';
import { VolumeSettingsModal } from './components/VolumeSettingsModal';
import { ProfileModal } from './components/ProfileModal';
import { AccessibilityModal } from './components/AccessibilityModal';
import {
  OfflineIndicator,
  Windows11InstallButton,
  Windows11InstallerModal,
} from './components/Windows11InstallerModal';
import { CharacterCreatorScreen } from './components/CharacterCreatorScreen';
import {
  CharacterDraft,
  clampHeightCm,
  clampWeightLbs,
  isValidHexColor,
  resolveCharacterName,
} from './data/characterCreationData';
import {
  AccessibilitySettings,
  GAME_NAV_DESTINATIONS,
  getPlayerReadinessItems,
  loadAccessibilitySettings,
  saveAccessibilitySettings,
} from './data/gameReadiness';
import {
  AFTERLIFE_DURATION_MS,
  AGE_INTERVAL_MS,
  AGE_TRANSFORMATION_LOCK_AGE,
  ASSETS,
  AutoTrainFocus,
  DEFAULT_PLAYER_BIRTH_YEAR,
  DEFAULT_UNLOCKED_KAI_PLANETS,
  EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE,
  EARTH_DRAGON_BALL_STONE_DURATION_MS,
  GRAND_PRIEST_EXILE_MS,
  GRAVITY_TIERS,
  INITIAL_AFTERLIFE_TRAINING,
  INITIAL_PLAYER_PROGRESS,
  KAI_PLANETS,
  MAX_GRAVITY_MULTIPLIER,
  MAX_POWER_LEVEL,
  MAX_TRAINING_ACTIVITY_LOG,
  RACE_FORMS,
  SAGA_BOSSES,
  TRAINING_GEAR,
  WARRIOR_RACES,
  ZENO_BOSS_POWER_LEVEL,
  applyLivingYearAgeEffects,
  computeDojoAutoCycleReward,
  computeGravityAcclimationGain,
  computeGravityStrainRisk,
  computeTrainingMomentumMultiplier,
  formatDurationClock,
  formatFormMultiplier,
  formatPowerNumber,
  getActiveKaiPlanet,
  getAvailableFormsForPlayer,
  getDefaultAlignmentForRace,
  getEffectiveGravityConfig,
  getEffectivePowerLevel,
  getFormById,
  getFormsForRace,
  getGravityAcclimationPct,
  getKaiPlanetById,
  getMasteryLevel,
  getMaxUnlockedGravity,
  getNextSequentialGravityTier,
  getPlayerAge,
  getRaceById,
  getSaiyanClassMeta,
  getSaiyanTrainingModifiers,
  getTransformationAttemptInfo,
  getUnsuppressedPowerLevel,
  isEarthDragonBallsStone,
  isKaiokenFormId,
  isSaiyanBloodlineRace,
  meetsFormPowerAndStatRequirements,
  normalizeKaiokenMultiplier,
  pickRandomSaiyanName,
  recordTrainingActivity,
  rollSaiyanBloodline,
} from './data/gameData';
import {
  GALAXY_PLANETS,
  canDestroyGalaxyPlanet,
  computePlanetaryTrainingReward,
  getActiveGalaxyPlanet,
  getGalaxyPlanetById,
  isGalaxyPlanetDestroyed,
} from './data/galaxyPlanets';
import {
  AfterlifeMapNode,
  computeAfterlifeNodeDrillReward,
  getAfterlifeNodeById,
} from './data/afterlifeMapData';
import {
  computeAfterlifeTickRates,
  computeHfilTickRates,
  getOtherworldKaiMaster,
  sanitizeOtherworldTraining,
} from './data/otherworldTrainingData';
import {
  PLANET_STORYLINES,
  evaluatePlanetStorylineTriggers,
  getPlanetStoryConfig,
  getPlanetStoryProgress,
  isExiledFromPlanet,
  isKingOfSaiyans,
  sanitizePlanetStorylines,
} from './data/planetStorylines';
import {
  MAX_EQUIPPED_TECHNIQUES,
  MAX_TECHNIQUE_RANK,
  getTechniqueById,
  getTechniqueRank,
  getTechniqueUpgradeCost,
  sanitizeEquippedTechniques,
  sanitizeLearnedTechniques,
  sanitizeTechniqueRanks,
} from './data/techniquesData';
import { WARRIOR_MILESTONES, sanitizeClaimedMilestones } from './data/milestonesData';
import {
  computeFlightTrainingBonus,
  computeRouteDistanceLy,
  computeShipFlightDurationMs,
  getSpaceshipById,
  sanitizeOwnedSpaceships,
} from './data/spaceshipsData';
import {
  CAPSULE_TECH_UPGRADES,
  FUSION_MODES,
  MAX_MENTOR_BOND_LEVEL,
  getActiveFusionConfig,
  getActiveMentorModifiers,
  getLivingMentorById,
  getMentorBondLevel,
  hasCapsuleTech,
  sanitizeCapsuleTechIds,
  sanitizeMentorBonds,
  sanitizeUnlockedMentors,
} from './data/mentorsData';
import {
  MAX_POTENTIAL_LEVEL,
  MAX_SENZU_GARDEN_LEVEL,
  POTENTIAL_UPGRADES,
  advanceBounties,
  generateWarriorBounties,
  getActiveAllyBonuses,
  getAllyById,
  getPotentialBonuses,
  getPotentialUpgradeCost,
  getSenzuGardenConfig,
  sanitizeBounties,
  sanitizePotentialUpgrades,
  sanitizeUnlockedAllies,
} from './data/enhancementsData';
import { TOURNAMENT_GAP_YEARS } from './data/tournamentData';
import {
  ActiveShipFlight,
  ActiveTab,
  AfterlifeAutoFocus,
  AfterlifeRealmZone,
  AllyId,
  CapsuleTechId,
  DragonType,
  FusionModeId,
  GalaxyPlanet,
  GameScreen,
  GravityChamberClothing,
  KaiPlanetId,
  KingYemmaVerdict,
  KiTechniqueId,
  LivingMentorId,
  OtherworldKaiMasterId,
  OtherworldTournamentEntry,
  OtherworldTrainingState,
  PlayerProgress,
  PotentialUpgradeId,
  PowerHistoryEntry,
  RestMethod,
  SagaBoss,
  SaiyanClassId,
  SaiyanFormId,
  SpaceshipId,
  TopHistoryEntry,
  TournamentHistoryEntry,
  TrainingActivityEntry,
  TrainingSpeed,
  WarriorAlignment,
  WarriorBodyType,
  WarriorGender,
  WarriorNameMode,
  WarriorRaceId,
  WarriorTrainingPose,
  WarriorVisualAction,
  WishHistoryEntry,
} from './types/game';
import { VolumeSettings, soundEngine } from './utils/sound';

const SAVE_KEY = 'saiyan_ascent_save_v1';

const ALL_VALID_FORM_IDS = new Set<SaiyanFormId>(
  Object.values(RACE_FORMS)
    .flat()
    .map((f) => f.id)
);

const TAB_ICON_MAP: Record<ActiveTab, React.ComponentType<{ className?: string }>> = {
  DOJO: Flame,
  FORMS: Sparkles,
  RACES: Dna,
  BATTLES: Swords,
  PLANETS: Globe2,
  OTHERWORLD: Orbit,
  TOURNAMENT: Trophy,
  DRAGON_BALLS: Compass,
};

function appendPowerHistory(
  existing: PowerHistoryEntry[],
  snapshot: PowerHistoryEntry
): PowerHistoryEntry[] {
  const cleaned = existing.filter((entry) => entry.year !== snapshot.year);
  return [...cleaned, snapshot].slice(-60);
}

function createFreshWarriorProgress(
  warriorName = INITIAL_PLAYER_PROGRESS.warriorName,
  raceId: WarriorRaceId = 'saiyan',
  ageYears = 18,
  appearance?: Partial<CharacterDraft>
): PlayerProgress {
  const chosenRace = getRaceById(raceId);
  const bloodline = rollSaiyanBloodline(chosenRace.id);
  const startBasePL = 50;
  const statBonus = bloodline.classMeta?.startingStatBonus ?? 0;
  const clampedAge = Math.max(1, Math.min(9999, Math.round(ageYears)));
  const resolvedName = appearance
    ? resolveCharacterName({
        nameMode: appearance.nameMode,
        firstName: appearance.firstName,
        lastName: appearance.lastName,
        customName: appearance.customName,
        fallback: warriorName,
      })
    : warriorName.trim() || 'Kakarot';

  const fresh: PlayerProgress = {
    ...INITIAL_PLAYER_PROGRESS,
    warriorName: resolvedName,
    raceId: chosenRace.id,
    alignment: appearance?.alignment ?? getDefaultAlignmentForRace(chosenRace.id),
    gender: appearance?.gender ?? INITIAL_PLAYER_PROGRESS.gender,
    bodyType: appearance?.bodyType ?? INITIAL_PLAYER_PROGRESS.bodyType,
    heightCm: clampHeightCm(
      appearance?.heightCm ?? INITIAL_PLAYER_PROGRESS.heightCm ?? 175
    ),
    weightLbs: clampWeightLbs(
      appearance?.weightLbs ?? INITIAL_PLAYER_PROGRESS.weightLbs ?? 158
    ),
    nameMode: appearance?.nameMode ?? INITIAL_PLAYER_PROGRESS.nameMode,
    firstName: appearance?.firstName?.trim() || INITIAL_PLAYER_PROGRESS.firstName,
    lastName: appearance?.lastName?.trim() || INITIAL_PLAYER_PROGRESS.lastName,
    customName:
      appearance?.customName?.trim() ||
      (appearance?.nameMode === 'FIRST_LAST' ? resolvedName : resolvedName),
    hairColor: isValidHexColor(appearance?.hairColor)
      ? appearance.hairColor
      : INITIAL_PLAYER_PROGRESS.hairColor,
    eyeColor: isValidHexColor(appearance?.eyeColor)
      ? appearance.eyeColor
      : INITIAL_PLAYER_PROGRESS.eyeColor,
    outfitStyle: appearance?.outfitStyle || INITIAL_PLAYER_PROGRESS.outfitStyle,
    outfitPrimaryColor: isValidHexColor(appearance?.outfitPrimaryColor)
      ? appearance.outfitPrimaryColor
      : INITIAL_PLAYER_PROGRESS.outfitPrimaryColor,
    outfitSecondaryColor: isValidHexColor(appearance?.outfitSecondaryColor)
      ? appearance.outfitSecondaryColor
      : INITIAL_PLAYER_PROGRESS.outfitSecondaryColor,
    wristbandStyle: appearance?.wristbandStyle || INITIAL_PLAYER_PROGRESS.wristbandStyle,
    wristbandColor: isValidHexColor(appearance?.wristbandColor)
      ? appearance.wristbandColor
      : INITIAL_PLAYER_PROGRESS.wristbandColor,
    bootStyle: appearance?.bootStyle || INITIAL_PLAYER_PROGRESS.bootStyle,
    bootColor: isValidHexColor(appearance?.bootColor)
      ? appearance.bootColor
      : INITIAL_PLAYER_PROGRESS.bootColor,
    saiyanArmorStyle: appearance?.saiyanArmorStyle || INITIAL_PLAYER_PROGRESS.saiyanArmorStyle,
    saiyanArmorColor: isValidHexColor(appearance?.saiyanArmorColor)
      ? appearance.saiyanArmorColor
      : INITIAL_PLAYER_PROGRESS.saiyanArmorColor,
    scouterStyle: appearance?.scouterStyle || INITIAL_PLAYER_PROGRESS.scouterStyle,
    scouterColor: isValidHexColor(appearance?.scouterColor)
      ? appearance.scouterColor
      : INITIAL_PLAYER_PROGRESS.scouterColor,
    saiyanClass: bloodline.saiyanClass,
    hasLegendaryBloodline: bloodline.hasLegendaryBloodline,
    canAccessSuperSaiyan: bloodline.canAccessSuperSaiyan,
    birthWorldYear: INITIAL_PLAYER_PROGRESS.worldYear - clampedAge,
    basePowerLevel: startBasePL,
    strength: 10 + statBonus,
    kiControl: 10 + statBonus,
    speed: 10 + statBonus,
    endurance: 10 + statBonus,
    activeFormId: chosenRace.baseFormId,
    unlockedForms: [chosenRace.baseFormId],
    formMastery: {
      ...INITIAL_PLAYER_PROGRESS.formMastery,
      [chosenRace.baseFormId]: 100,
    },
    gravityAcclimation: { 1: 100 },
    isDead: false,
    afterlifeEndsAt: null,
    afterlifeFallenTo: undefined,
    deathCause: undefined,
    yemmaVerdict: undefined,
    afterlifeLocation: undefined,
    snakeWayProgress: 0,
    afterlifeTraining: undefined,
    otherworldTraining: sanitizeOtherworldTraining(undefined),
    unlockedKaiPlanetIds: [...DEFAULT_UNLOCKED_KAI_PLANETS],
    unlockedGalaxyPlanetIds: ['dbz_earth'],
    planetStorylines: {},
    defeatedBossIds: [],
    bossDefeatCounts: {},
    tournamentHistory: [],
    topHistory: [],
    otherworldHistory: [],
    dragonBallsCollected: [],
    namekDragonBallsCollected: [],
    superDragonBallsCollected: [],
    wishHistory: [],
    learnedTechniques: ['kamehameha'],
    equippedTechniques: ['kamehameha'],
    techniqueRanks: { kamehameha: 1 },
    unlockedAllyIds: [],
    activeAllyId: null,
    senzuGardenLevel: 1,
    senzuHarvestReadyAt: null,
    potentialUpgrades: sanitizePotentialUpgrades(undefined),
    activeBounties: generateWarriorBounties(startBasePL),
    bountiesCompletedCount: 0,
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
    trainingActivityLog: [],
    powerHistory: [
      {
        year: INITIAL_PLAYER_PROGRESS.worldYear,
        basePowerLevel: startBasePL,
        effectivePL: startBasePL,
      },
    ],
  };

  return fresh;
}

function sanitizeBallArray(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const valid = raw.filter(
    (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 7
  );
  return Array.from(new Set(valid)).sort((a, b) => a - b);
}

function loadSavedProgress(): { progress: PlayerProgress; hasSave: boolean } {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      return {
        progress: createFreshWarriorProgress(),
        hasSave: false,
      };
    }

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const now = Date.now();
    const validRaceId: WarriorRaceId =
      typeof parsed.raceId === 'string' &&
      WARRIOR_RACES.some((r) => r.id === parsed.raceId)
        ? (parsed.raceId as WarriorRaceId)
        : 'saiyan';
    const race = getRaceById(validRaceId);
    const raceFormIds = new Set(getFormsForRace(validRaceId).map((f) => f.id));

    const rawUnlockedForms = Array.isArray(parsed.unlockedForms)
      ? parsed.unlockedForms.filter(
          (fid): fid is SaiyanFormId =>
            typeof fid === 'string' && ALL_VALID_FORM_IDS.has(fid as SaiyanFormId)
        )
      : [race.baseFormId];
    const unlockedSet = new Set<SaiyanFormId>(rawUnlockedForms);
    unlockedSet.add(race.baseFormId);
    const unlockedForms = Array.from(unlockedSet);

    const validGravitySet = new Set(GRAVITY_TIERS.map((g) => g.id));
    const unlockedGravityIds = Array.isArray(parsed.unlockedGravityIds)
      ? parsed.unlockedGravityIds.filter(
          (gid): gid is string => typeof gid === 'string' && validGravitySet.has(gid)
        )
      : ['g1'];
    if (!unlockedGravityIds.includes('g1')) {
      unlockedGravityIds.unshift('g1');
    }

    const activeGravityId =
      typeof parsed.activeGravityId === 'string' &&
      unlockedGravityIds.includes(parsed.activeGravityId)
        ? parsed.activeGravityId
        : 'g1';

    const unlockedTierMults = GRAVITY_TIERS.filter((g) =>
      unlockedGravityIds.includes(g.id)
    ).map((g) => g.multiplier);
    const maxUnlockedGrav =
      unlockedTierMults.length > 0 ? Math.max(...unlockedTierMults) : 1;
    const activeTierMult =
      GRAVITY_TIERS.find((g) => g.id === activeGravityId)?.multiplier ?? 1;
    const rawCustomGrav =
      typeof parsed.customGravityMultiplier === 'number' &&
      Number.isFinite(parsed.customGravityMultiplier)
        ? parsed.customGravityMultiplier
        : activeTierMult;
    const customGravityMultiplier = Math.max(
      1,
      Math.min(maxUnlockedGrav, Math.round(rawCustomGrav))
    );

    const gravityAcclimation: Record<number, number> = { 1: 100 };
    if (parsed.gravityAcclimation && typeof parsed.gravityAcclimation === 'object') {
      Object.entries(parsed.gravityAcclimation as Record<string, unknown>).forEach(([k, v]) => {
        const gNum = Number(k);
        if (
          Number.isInteger(gNum) &&
          gNum >= 1 &&
          gNum <= MAX_GRAVITY_MULTIPLIER &&
          typeof v === 'number' &&
          Number.isFinite(v)
        ) {
          gravityAcclimation[gNum] = Math.max(0, Math.min(100, Math.round(v)));
        }
      });
    }
    for (const tier of GRAVITY_TIERS) {
      if (tier.multiplier < maxUnlockedGrav && typeof gravityAcclimation[tier.multiplier] !== 'number') {
        gravityAcclimation[tier.multiplier] = 100;
      }
    }
    gravityAcclimation[1] = 100;

    const validGearSet = new Set(TRAINING_GEAR.map((g) => g.id));
    const ownedGearIds = Array.isArray(parsed.ownedGearIds)
      ? Array.from(
          new Set(
            parsed.ownedGearIds.filter(
              (gid): gid is string => typeof gid === 'string' && validGearSet.has(gid)
            )
          )
        )
      : [];

    const sanitizeFiniteNumber = (val: unknown, fallback: number, min = 0): number =>
      typeof val === 'number' && Number.isFinite(val) && val >= min ? val : fallback;

    const sanitizedMaxStamina = sanitizeFiniteNumber(
      parsed.maxStamina,
      INITIAL_PLAYER_PROGRESS.maxStamina,
      10
    );

    const rawFormMastery =
      parsed.formMastery && typeof parsed.formMastery === 'object'
        ? (parsed.formMastery as Record<string, unknown>)
        : {};
    const sanitizedFormMastery: Record<string, number> = {
      ...INITIAL_PLAYER_PROGRESS.formMastery,
    };
    for (const [k, v] of Object.entries(rawFormMastery)) {
      if (
        ALL_VALID_FORM_IDS.has(k as SaiyanFormId) &&
        typeof v === 'number' &&
        Number.isFinite(v) &&
        v >= 0
      ) {
        sanitizedFormMastery[k] = Math.min(500, Math.round(v));
      }
    }

    const validCategories = new Set([
      'GRAVITY',
      'FORM',
      'MASTERY',
      'GEAR',
      'ZENKAI',
      'DRILL',
      'REALM',
      'BATTLE',
      'WISH',
      'TECHNIQUE',
      'CHAMBER',
      'MENTOR',
      'FUSION',
      'SPACE',
      'ALLY',
      'BOUNTY',
    ]);
    const trainingActivityLog: TrainingActivityEntry[] = Array.isArray(
      parsed.trainingActivityLog
    )
      ? parsed.trainingActivityLog
          .filter(
            (entry): entry is TrainingActivityEntry =>
              Boolean(entry) &&
              typeof entry === 'object' &&
              typeof (entry as TrainingActivityEntry).id === 'string' &&
              typeof (entry as TrainingActivityEntry).title === 'string' &&
              typeof (entry as TrainingActivityEntry).detail === 'string' &&
              typeof (entry as TrainingActivityEntry).timestamp === 'string' &&
              typeof (entry as TrainingActivityEntry).category === 'string' &&
              validCategories.has((entry as TrainingActivityEntry).category)
          )
          .slice(0, MAX_TRAINING_ACTIVITY_LOG)
      : [];

    const validSaiyanClasses: SaiyanClassId[] = [
      'low_class',
      'medium_class',
      'elite_class',
    ];
    let saiyanClass: SaiyanClassId | undefined = undefined;
    if (isSaiyanBloodlineRace(validRaceId)) {
      saiyanClass =
        typeof parsed.saiyanClass === 'string' &&
        validSaiyanClasses.includes(parsed.saiyanClass as SaiyanClassId)
          ? (parsed.saiyanClass as SaiyanClassId)
          : rollSaiyanBloodline(validRaceId).saiyanClass;
    }

    const hasLegendaryBloodline = isSaiyanBloodlineRace(validRaceId)
      ? typeof parsed.hasLegendaryBloodline === 'boolean'
        ? parsed.hasLegendaryBloodline
        : rollSaiyanBloodline(validRaceId).hasLegendaryBloodline
      : false;

    const canAccessSuperSaiyan = isSaiyanBloodlineRace(validRaceId)
      ? typeof parsed.canAccessSuperSaiyan === 'boolean'
        ? parsed.canAccessSuperSaiyan
        : rollSaiyanBloodline(validRaceId).canAccessSuperSaiyan
      : true;

    const worldYear = sanitizeFiniteNumber(
      parsed.worldYear,
      INITIAL_PLAYER_PROGRESS.worldYear,
      1
    );
    const birthWorldYear =
      typeof parsed.birthWorldYear === 'number' && Number.isFinite(parsed.birthWorldYear)
        ? Math.round(parsed.birthWorldYear)
        : DEFAULT_PLAYER_BIRTH_YEAR;

    const basePowerLevel = Math.min(
      MAX_POWER_LEVEL,
      sanitizeFiniteNumber(
        parsed.basePowerLevel,
        INITIAL_PLAYER_PROGRESS.basePowerLevel,
        1500
      )
    );

    const rawCandidateFormId =
      typeof parsed.activeFormId === 'string' &&
      unlockedForms.includes(parsed.activeFormId as SaiyanFormId) &&
      raceFormIds.has(parsed.activeFormId as SaiyanFormId)
        ? (parsed.activeFormId as SaiyanFormId)
        : race.baseFormId;
    const candidateFormMeta = getFormById(rawCandidateFormId, validRaceId);
    const candidateActiveFormId =
      candidateFormMeta.requiresLegendaryBloodline && !hasLegendaryBloodline
        ? race.baseFormId
        : rawCandidateFormId;

    const alignment: WarriorAlignment =
      parsed.alignment === 'GOOD' || parsed.alignment === 'EVIL'
        ? parsed.alignment
        : getDefaultAlignmentForRace(validRaceId);

    const hasImmortality = Boolean(parsed.hasImmortality);
    const hasGodhood = Boolean(parsed.hasGodhood);
    const isDivineOrImmortal = hasImmortality || hasGodhood;

    // Afterlife & King Yemma sanitization: HFIL & PENDING souls stay dead until Dragon Balls revive them; only GOOD Otherworld spirits auto-revive after 30m.
    // Gods and Immortals cannot be judged by King Yemma or forced into HFIL.
    const rawCandidateYemma: KingYemmaVerdict =
      parsed.yemmaVerdict === 'PENDING' ||
      parsed.yemmaVerdict === 'OTHERWORLD' ||
      parsed.yemmaVerdict === 'HFIL'
        ? parsed.yemmaVerdict
        : alignment === 'EVIL'
        ? 'HFIL'
        : 'OTHERWORLD';
    const rawYemmaVerdict: KingYemmaVerdict =
      isDivineOrImmortal && (rawCandidateYemma === 'PENDING' || rawCandidateYemma === 'HFIL')
        ? 'OTHERWORLD'
        : rawCandidateYemma;
    const rawAfterlifeEndsAt =
      typeof parsed.afterlifeEndsAt === 'number' && Number.isFinite(parsed.afterlifeEndsAt)
        ? Math.min(parsed.afterlifeEndsAt, now + AFTERLIFE_DURATION_MS)
        : null;
    const isDead =
      Boolean(parsed.isDead) &&
      (rawYemmaVerdict === 'PENDING' ||
        rawYemmaVerdict === 'HFIL' ||
        !rawAfterlifeEndsAt ||
        rawAfterlifeEndsAt > now);
    const yemmaVerdict = isDead ? rawYemmaVerdict : undefined;
    const afterlifeEndsAt =
      isDead && yemmaVerdict === 'OTHERWORLD' ? rawAfterlifeEndsAt : null;
    const validAfterlifeZones = new Set<AfterlifeRealmZone>([
      'CHECK_IN',
      'HFIL',
      'SNAKE_WAY',
      'KAI_REALM',
      'GRAND_KAI_PALACE',
      'TRAINING_GROUNDS',
    ]);
    const rawZone =
      typeof parsed.afterlifeLocation === 'string' &&
      validAfterlifeZones.has(parsed.afterlifeLocation as AfterlifeRealmZone)
        ? (parsed.afterlifeLocation as AfterlifeRealmZone)
        : undefined;
    const afterlifeLocation: AfterlifeRealmZone | undefined = !isDead
      ? undefined
      : yemmaVerdict === 'HFIL'
      ? 'HFIL'
      : yemmaVerdict === 'PENDING'
      ? 'CHECK_IN'
      : rawZone && rawZone !== 'HFIL'
      ? rawZone
      : 'CHECK_IN';
    const snakeWayProgress = isDead
      ? Math.max(0, Math.min(100, sanitizeFiniteNumber(parsed.snakeWayProgress, 0, 0)))
      : 0;
    const afterlifeFallenTo =
      isDead && typeof parsed.afterlifeFallenTo === 'string'
        ? parsed.afterlifeFallenTo
        : undefined;
    const deathCause =
      isDead &&
      (parsed.deathCause === 'BATTLE' ||
        parsed.deathCause === 'NATURAL' ||
        parsed.deathCause === 'GRAVITY')
        ? parsed.deathCause
        : undefined;
    const rawAfterlife =
      parsed.afterlifeTraining && typeof parsed.afterlifeTraining === 'object'
        ? (parsed.afterlifeTraining as Record<string, unknown>)
        : undefined;
    const rawAfterlifeFocus = rawAfterlife?.focus;
    const afterlifeFocus: AfterlifeAutoFocus =
      rawAfterlifeFocus === 'STRENGTH' ||
      rawAfterlifeFocus === 'KI' ||
      rawAfterlifeFocus === 'SPEED' ||
      rawAfterlifeFocus === 'ENDURANCE' ||
      rawAfterlifeFocus === 'MASTERY'
        ? rawAfterlifeFocus
        : 'BALANCED';
    const afterlifeTraining = rawAfterlife
      ? {
          enabled:
            typeof rawAfterlife.enabled === 'boolean'
              ? Boolean(rawAfterlife.enabled)
              : isDead,
          focus: afterlifeFocus,
          targetNodeId:
            typeof rawAfterlife.targetNodeId === 'string'
              ? rawAfterlife.targetNodeId
              : undefined,
          powerLevelGained: sanitizeFiniteNumber(rawAfterlife.powerLevelGained, 0),
          strengthGained: sanitizeFiniteNumber(rawAfterlife.strengthGained, 0),
          kiControlGained: sanitizeFiniteNumber(rawAfterlife.kiControlGained, 0),
          speedGained: sanitizeFiniteNumber(rawAfterlife.speedGained, 0),
          enduranceGained: sanitizeFiniteNumber(rawAfterlife.enduranceGained, 0),
          masteryXpGained: sanitizeFiniteNumber(rawAfterlife.masteryXpGained, 0),
          ticksCompleted: sanitizeFiniteNumber(rawAfterlife.ticksCompleted, 0),
        }
      : isDead
      ? { ...INITIAL_AFTERLIFE_TRAINING }
      : undefined;

    // Kai planets
    const validKaiSet = new Set(KAI_PLANETS.map((k) => k.id));
    const unlockedKaiPlanetIds = Array.isArray(parsed.unlockedKaiPlanetIds)
      ? Array.from(
          new Set([
            ...DEFAULT_UNLOCKED_KAI_PLANETS,
            ...parsed.unlockedKaiPlanetIds.filter(
              (id): id is KaiPlanetId => typeof id === 'string' && validKaiSet.has(id as KaiPlanetId)
            ),
          ])
        )
      : [...DEFAULT_UNLOCKED_KAI_PLANETS];
    const activeKaiPlanetId: KaiPlanetId =
      typeof parsed.activeKaiPlanetId === 'string' &&
      unlockedKaiPlanetIds.includes(parsed.activeKaiPlanetId as KaiPlanetId)
        ? (parsed.activeKaiPlanetId as KaiPlanetId)
        : 'earth';

    // Galaxy planets
    const validGalaxySet = new Set(GALAXY_PLANETS.map((p) => p.id));
    const destroyedGalaxyPlanetIds = Array.isArray(parsed.destroyedGalaxyPlanetIds)
      ? Array.from(
          new Set(
            parsed.destroyedGalaxyPlanetIds.filter(
              (id): id is string =>
                typeof id === 'string' && validGalaxySet.has(id) && canDestroyGalaxyPlanet(id)
            )
          )
        )
      : [];
    const unlockedGalaxyPlanetIds = Array.isArray(parsed.unlockedGalaxyPlanetIds)
      ? Array.from(
          new Set([
            'dbz_earth',
            ...parsed.unlockedGalaxyPlanetIds.filter(
              (id): id is string => typeof id === 'string' && validGalaxySet.has(id)
            ),
          ])
        )
      : ['dbz_earth'];
    const rawActiveGalaxyPlanetId =
      typeof parsed.activeGalaxyPlanetId === 'string' &&
      unlockedGalaxyPlanetIds.includes(parsed.activeGalaxyPlanetId)
        ? parsed.activeGalaxyPlanetId
        : 'dbz_earth';
    let activeGalaxyPlanetId = rawActiveGalaxyPlanetId;
    if (destroyedGalaxyPlanetIds.includes(activeGalaxyPlanetId)) {
      const surviving = unlockedGalaxyPlanetIds.find(
        (id) => !destroyedGalaxyPlanetIds.includes(id)
      );
      if (surviving) {
        activeGalaxyPlanetId = surviving;
      } else {
        activeGalaxyPlanetId = 'dbz_king_kai';
        if (!unlockedGalaxyPlanetIds.includes('dbz_king_kai')) {
          unlockedGalaxyPlanetIds.push('dbz_king_kai');
        }
      }
    }

    // Boss tracking
    const validBossIds = new Set(SAGA_BOSSES.map((b) => b.id));
    const defeatedBossIds = Array.isArray(parsed.defeatedBossIds)
      ? Array.from(
          new Set(
            parsed.defeatedBossIds.filter(
              (id): id is string => typeof id === 'string' && validBossIds.has(id)
            )
          )
        )
      : [];
    const bossDefeatCounts: Record<string, number> = {};
    if (parsed.bossDefeatCounts && typeof parsed.bossDefeatCounts === 'object') {
      for (const [k, v] of Object.entries(parsed.bossDefeatCounts as Record<string, unknown>)) {
        if (validBossIds.has(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          bossDefeatCounts[k] = Math.round(v);
        }
      }
    }

    // Dragon Balls stone state (clamped to 15-minute ceiling)
    const rawStoneUntil =
      typeof parsed.dragonBallsStoneUntil === 'number' &&
      Number.isFinite(parsed.dragonBallsStoneUntil) &&
      parsed.dragonBallsStoneUntil > now
        ? Math.min(parsed.dragonBallsStoneUntil, now + EARTH_DRAGON_BALL_STONE_DURATION_MS)
        : null;
    const earthDragonBallUses = rawStoneUntil
      ? EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE
      : Math.min(
          EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE - 1,
          sanitizeFiniteNumber(parsed.earthDragonBallUses, 0, 0)
        );

    // Grand Priest exile check
    const isGrandPriest = Boolean(parsed.isGrandPriest);
    const rawExileEnds =
      typeof parsed.formerGrandPriestOtherworldEndsAt === 'number' &&
      Number.isFinite(parsed.formerGrandPriestOtherworldEndsAt)
        ? parsed.formerGrandPriestOtherworldEndsAt
        : null;
    const exileExpired = isGrandPriest && rawExileEnds !== null && now >= rawExileEnds;
    const formerGrandPriestOtherworldEndsAt =
      isGrandPriest && rawExileEnds !== null && !exileExpired ? rawExileEnds : null;
    const formerGrandPriestReadyToChallenge = isGrandPriest
      ? Boolean(parsed.formerGrandPriestReadyToChallenge) || exileExpired
      : false;

    const gender: WarriorGender =
      parsed.gender === 'FEMALE' || parsed.gender === 'MALE' ? parsed.gender : 'MALE';
    const bodyType: WarriorBodyType =
      parsed.bodyType === 'NORMAL' ||
      parsed.bodyType === 'MEDIUM' ||
      parsed.bodyType === 'BULKY'
        ? parsed.bodyType
        : 'MEDIUM';
    const heightCm = clampHeightCm(
      typeof parsed.heightCm === 'number' ? parsed.heightCm : 175
    );
    const weightLbs = clampWeightLbs(
      typeof parsed.weightLbs === 'number' ? parsed.weightLbs : 158
    );
    const nameMode: WarriorNameMode =
      parsed.nameMode === 'FIRST_LAST' || parsed.nameMode === 'CUSTOM'
        ? parsed.nameMode
        : 'CUSTOM';
    const firstName =
      typeof parsed.firstName === 'string' && parsed.firstName.trim()
        ? parsed.firstName.trim().slice(0, 14)
        : 'Son';
    const lastName =
      typeof parsed.lastName === 'string' && parsed.lastName.trim()
        ? parsed.lastName.trim().slice(0, 14)
        : 'Goku';
    const fallbackWarriorName =
      typeof parsed.warriorName === 'string' && parsed.warriorName.trim()
        ? parsed.warriorName.trim().slice(0, 28)
        : INITIAL_PLAYER_PROGRESS.warriorName;
    const customName =
      typeof parsed.customName === 'string' && parsed.customName.trim()
        ? parsed.customName.trim().slice(0, 24)
        : fallbackWarriorName;
    const hairColor = isValidHexColor(parsed.hairColor) ? parsed.hairColor : '#171923';
    const eyeColor = isValidHexColor(parsed.eyeColor) ? parsed.eyeColor : '#111827';
    const outfitStyle = typeof parsed.outfitStyle === 'string' ? parsed.outfitStyle : INITIAL_PLAYER_PROGRESS.outfitStyle;
    const outfitPrimaryColor = isValidHexColor(parsed.outfitPrimaryColor) ? parsed.outfitPrimaryColor : INITIAL_PLAYER_PROGRESS.outfitPrimaryColor;
    const outfitSecondaryColor = isValidHexColor(parsed.outfitSecondaryColor) ? parsed.outfitSecondaryColor : INITIAL_PLAYER_PROGRESS.outfitSecondaryColor;
    const wristbandStyle = typeof parsed.wristbandStyle === 'string' ? parsed.wristbandStyle : INITIAL_PLAYER_PROGRESS.wristbandStyle;
    const wristbandColor = isValidHexColor(parsed.wristbandColor) ? parsed.wristbandColor : INITIAL_PLAYER_PROGRESS.wristbandColor;
    const bootStyle = typeof parsed.bootStyle === 'string' ? parsed.bootStyle : INITIAL_PLAYER_PROGRESS.bootStyle;
    const bootColor = isValidHexColor(parsed.bootColor) ? parsed.bootColor : INITIAL_PLAYER_PROGRESS.bootColor;
    const saiyanArmorStyle = typeof parsed.saiyanArmorStyle === 'string' ? parsed.saiyanArmorStyle : INITIAL_PLAYER_PROGRESS.saiyanArmorStyle;
    const saiyanArmorColor = isValidHexColor(parsed.saiyanArmorColor) ? parsed.saiyanArmorColor : INITIAL_PLAYER_PROGRESS.saiyanArmorColor;
    const scouterStyle = typeof parsed.scouterStyle === 'string' ? parsed.scouterStyle : INITIAL_PLAYER_PROGRESS.scouterStyle;
    const scouterColor = isValidHexColor(parsed.scouterColor) ? parsed.scouterColor : INITIAL_PLAYER_PROGRESS.scouterColor;
    const rawChamberCloth =
      parsed.chamberClothing && typeof parsed.chamberClothing === 'object'
        ? (parsed.chamberClothing as Record<string, unknown>)
        : null;
    const chamberClothing: GravityChamberClothing | undefined = rawChamberCloth
      ? {
          shirt: Boolean(rawChamberCloth.shirt),
          armor: Boolean(rawChamberCloth.armor),
          shortsMode: Boolean(rawChamberCloth.shortsMode),
          wristbands:
            typeof rawChamberCloth.wristbands === 'boolean'
              ? rawChamberCloth.wristbands
              : Boolean(wristbandStyle && wristbandStyle !== 'none'),
          boots:
            typeof rawChamberCloth.boots === 'boolean'
              ? rawChamberCloth.boots
              : Boolean(bootStyle && bootStyle !== 'none'),
          scouter:
            typeof rawChamberCloth.scouter === 'boolean'
              ? rawChamberCloth.scouter
              : Boolean(scouterStyle && scouterStyle !== 'none'),
        }
      : undefined;
    const rawBattleCloth =
      parsed.battleClothing && typeof parsed.battleClothing === 'object'
        ? (parsed.battleClothing as Record<string, unknown>)
        : null;
    const battleClothing: GravityChamberClothing | undefined = rawBattleCloth
      ? {
          shirt: Boolean(rawBattleCloth.shirt),
          armor: Boolean(rawBattleCloth.armor),
          shortsMode: Boolean(rawBattleCloth.shortsMode),
          wristbands:
            typeof rawBattleCloth.wristbands === 'boolean'
              ? rawBattleCloth.wristbands
              : Boolean(wristbandStyle && wristbandStyle !== 'none'),
          boots:
            typeof rawBattleCloth.boots === 'boolean'
              ? rawBattleCloth.boots
              : Boolean(bootStyle && bootStyle !== 'none'),
          scouter:
            typeof rawBattleCloth.scouter === 'boolean'
              ? rawBattleCloth.scouter
              : Boolean(scouterStyle && scouterStyle !== 'none'),
        }
      : undefined;
    const rawAfterlifeCloth =
      parsed.afterlifeClothing && typeof parsed.afterlifeClothing === 'object'
        ? (parsed.afterlifeClothing as Record<string, unknown>)
        : null;
    const afterlifeClothing: GravityChamberClothing | undefined = rawAfterlifeCloth
      ? {
          shirt: Boolean(rawAfterlifeCloth.shirt),
          armor: Boolean(rawAfterlifeCloth.armor),
          shortsMode: Boolean(rawAfterlifeCloth.shortsMode),
          wristbands:
            typeof rawAfterlifeCloth.wristbands === 'boolean'
              ? rawAfterlifeCloth.wristbands
              : Boolean(wristbandStyle && wristbandStyle !== 'none'),
          boots:
            typeof rawAfterlifeCloth.boots === 'boolean'
              ? rawAfterlifeCloth.boots
              : Boolean(bootStyle && bootStyle !== 'none'),
          scouter:
            typeof rawAfterlifeCloth.scouter === 'boolean'
              ? rawAfterlifeCloth.scouter
              : Boolean(scouterStyle && scouterStyle !== 'none'),
        }
      : undefined;
    const unlockedMentorIds = sanitizeUnlockedMentors(parsed.unlockedMentorIds);
    const mentorBondLevels = sanitizeMentorBonds(parsed.mentorBondLevels, unlockedMentorIds);
    const activeMentorId =
      typeof parsed.activeMentorId === 'string' &&
      unlockedMentorIds.includes(parsed.activeMentorId as LivingMentorId)
        ? (parsed.activeMentorId as LivingMentorId)
        : null;
    const rawFusionEndsAt =
      typeof parsed.fusionEndsAt === 'number' &&
      Number.isFinite(parsed.fusionEndsAt) &&
      parsed.fusionEndsAt > now
        ? parsed.fusionEndsAt
        : null;
    const activeFusionMode =
      rawFusionEndsAt &&
      (parsed.activeFusionMode === 'METAMORAN' || parsed.activeFusionMode === 'POTARA')
        ? (parsed.activeFusionMode as FusionModeId)
        : null;
    const fusionCooldownUntil =
      typeof parsed.fusionCooldownUntil === 'number' &&
      Number.isFinite(parsed.fusionCooldownUntil) &&
      parsed.fusionCooldownUntil > now
        ? parsed.fusionCooldownUntil
        : null;
    const ownedCapsuleTechIds = sanitizeCapsuleTechIds(parsed.ownedCapsuleTechIds);
    const ownedSpaceshipIds = sanitizeOwnedSpaceships(parsed.ownedSpaceshipIds);
    const activeSpaceshipId =
      typeof parsed.activeSpaceshipId === 'string' &&
      ownedSpaceshipIds.includes(parsed.activeSpaceshipId as SpaceshipId)
        ? (parsed.activeSpaceshipId as SpaceshipId)
        : 'saiyan_pod';

    const sanitizedProgress: PlayerProgress = {
      warriorName: fallbackWarriorName,
      raceId: validRaceId,
      gender,
      bodyType,
      heightCm,
      weightLbs,
      nameMode,
      firstName,
      lastName,
      customName,
      hairColor,
      eyeColor,
      outfitStyle,
      outfitPrimaryColor,
      outfitSecondaryColor,
      wristbandStyle,
      wristbandColor,
      bootStyle,
      bootColor,
      saiyanArmorStyle,
      saiyanArmorColor,
      scouterStyle,
      scouterColor,
      chamberClothing,
      battleClothing,
      afterlifeClothing,
      saiyanClass,
      hasLegendaryBloodline,
      canAccessSuperSaiyan,
      basePowerLevel,
      strength: sanitizeFiniteNumber(parsed.strength, INITIAL_PLAYER_PROGRESS.strength, 1),
      kiControl: sanitizeFiniteNumber(parsed.kiControl, INITIAL_PLAYER_PROGRESS.kiControl, 1),
      speed: sanitizeFiniteNumber(parsed.speed, INITIAL_PLAYER_PROGRESS.speed, 1),
      endurance: sanitizeFiniteNumber(parsed.endurance, INITIAL_PLAYER_PROGRESS.endurance, 1),
      maxKi: sanitizeFiniteNumber(parsed.maxKi, INITIAL_PLAYER_PROGRESS.maxKi, 10),
      stamina: Math.min(
        sanitizedMaxStamina,
        sanitizeFiniteNumber(parsed.stamina, INITIAL_PLAYER_PROGRESS.stamina, 0)
      ),
      maxStamina: sanitizedMaxStamina,
      zeni: sanitizeFiniteNumber(parsed.zeni, INITIAL_PLAYER_PROGRESS.zeni, 0),
      senzuBeans: sanitizeFiniteNumber(
        parsed.senzuBeans,
        INITIAL_PLAYER_PROGRESS.senzuBeans,
        0
      ),
      zenkaiCharge: sanitizeFiniteNumber(parsed.zenkaiCharge, 0, 0),
      zenkaiCount: sanitizeFiniteNumber(parsed.zenkaiCount, 0, 0),
      activeFormId: candidateActiveFormId,
      kaiokenMultiplier: normalizeKaiokenMultiplier(parsed.kaiokenMultiplier),
      suppressedPowerLevel:
        typeof parsed.suppressedPowerLevel === 'number' &&
        Number.isFinite(parsed.suppressedPowerLevel) &&
        parsed.suppressedPowerLevel >= 1
          ? Math.min(MAX_POWER_LEVEL, Math.floor(parsed.suppressedPowerLevel))
          : null,
      unlockedForms,
      formMastery: sanitizedFormMastery,
      activeGravityId,
      customGravityMultiplier,
      unlockedGravityIds,
      gravityAcclimation,
      ownedGearIds,
      totalDrillsCompleted: sanitizeFiniteNumber(parsed.totalDrillsCompleted, 0, 0),
      maxWeightLifted: sanitizeFiniteNumber(parsed.maxWeightLifted, 0, 0),
      maxPushups: sanitizeFiniteNumber(parsed.maxPushups, 0, 0),
      maxSitups: sanitizeFiniteNumber(parsed.maxSitups, 0, 0),
      maxSpeedDrills: sanitizeFiniteNumber(parsed.maxSpeedDrills, 0, 0),
      worldYear,
      birthWorldYear,
      ageProgressMs:
        typeof parsed.ageProgressMs === 'number' &&
        Number.isFinite(parsed.ageProgressMs) &&
        parsed.ageProgressMs >= 0
          ? Math.min(AGE_INTERVAL_MS - 1, Math.round(parsed.ageProgressMs))
          : 0,
      hasImmortality,
      hasGodhood,
      alignment,
      isDead,
      deathCause,
      afterlifeEndsAt,
      afterlifeFallenTo,
      afterlifeDeathsCount: sanitizeFiniteNumber(parsed.afterlifeDeathsCount, 0, 0),
      yemmaVerdict,
      afterlifeLocation,
      snakeWayProgress,
      afterlifeTraining,
      otherworldTraining: sanitizeOtherworldTraining(
        parsed.otherworldTraining as Partial<OtherworldTrainingState> | undefined
      ),
      activeKaiPlanetId,
      unlockedKaiPlanetIds,
      activeGalaxyPlanetId,
      unlockedGalaxyPlanetIds,
      destroyedGalaxyPlanetIds,
      planetStorylines: sanitizePlanetStorylines(
        parsed.planetStorylines,
        defeatedBossIds,
        now
      ),
      defeatedBossIds,
      bossDefeatCounts,
      totalBattlesWon: sanitizeFiniteNumber(parsed.totalBattlesWon, 0, 0),
      totalDamageDealt: sanitizeFiniteNumber(parsed.totalDamageDealt, 0, 0),
      nextTournamentYear: sanitizeFiniteNumber(
        parsed.nextTournamentYear,
        worldYear + TOURNAMENT_GAP_YEARS,
        1
      ),
      tournamentEdition: sanitizeFiniteNumber(parsed.tournamentEdition, 21, 1),
      tournamentsWon: sanitizeFiniteNumber(parsed.tournamentsWon, 0, 0),
      tournamentsEntered: sanitizeFiniteNumber(parsed.tournamentsEntered, 0, 0),
      tournamentHistory: Array.isArray(parsed.tournamentHistory)
        ? (parsed.tournamentHistory as TournamentHistoryEntry[]).slice(0, 15)
        : [],
      topWins: sanitizeFiniteNumber(parsed.topWins, 0, 0),
      topEntered: sanitizeFiniteNumber(parsed.topEntered, 0, 0),
      topHistory: Array.isArray(parsed.topHistory)
        ? (parsed.topHistory as TopHistoryEntry[]).slice(0, 15)
        : [],
      otherworldWins: sanitizeFiniteNumber(parsed.otherworldWins, 0, 0),
      otherworldEntered: sanitizeFiniteNumber(parsed.otherworldEntered, 0, 0),
      otherworldHistory: Array.isArray(parsed.otherworldHistory)
        ? (parsed.otherworldHistory as OtherworldTournamentEntry[]).slice(0, 15)
        : [],
      dragonBallsCollected: sanitizeBallArray(parsed.dragonBallsCollected),
      namekDragonBallsCollected: sanitizeBallArray(parsed.namekDragonBallsCollected),
      superDragonBallsCollected: sanitizeBallArray(parsed.superDragonBallsCollected),
      earthDragonBallUses,
      dragonBallsStoneUntil: rawStoneUntil,
      wishesGrantedCount: sanitizeFiniteNumber(parsed.wishesGrantedCount, 0, 0),
      porungaWishesCount: sanitizeFiniteNumber(parsed.porungaWishesCount, 0, 0),
      superShenronWishesCount: sanitizeFiniteNumber(parsed.superShenronWishesCount, 0, 0),
      wishHistory: Array.isArray(parsed.wishHistory)
        ? (parsed.wishHistory as WishHistoryEntry[]).slice(0, 20)
        : [],
      isGrandPriest,
      formerGrandPriestOtherworldEndsAt,
      formerGrandPriestReadyToChallenge,
      isOmniKing: Boolean(parsed.isOmniKing),
      zenoDefeated: Boolean(parsed.zenoDefeated),
      learnedTechniques: sanitizeLearnedTechniques(parsed.learnedTechniques),
      equippedTechniques: sanitizeEquippedTechniques(
        parsed.equippedTechniques,
        sanitizeLearnedTechniques(parsed.learnedTechniques)
      ),
      techniqueRanks: sanitizeTechniqueRanks(
        parsed.techniqueRanks,
        sanitizeLearnedTechniques(parsed.learnedTechniques)
      ),
      timeChamberVisits: sanitizeFiniteNumber(parsed.timeChamberVisits, 0, 0),
      timeChamberStreak: Math.min(2, sanitizeFiniteNumber(parsed.timeChamberStreak, 0, 0)),
      timeChamberCooldownUntil:
        typeof parsed.timeChamberCooldownUntil === 'number' &&
        Number.isFinite(parsed.timeChamberCooldownUntil) &&
        parsed.timeChamberCooldownUntil > now
          ? parsed.timeChamberCooldownUntil
          : null,
      claimedMilestoneIds: sanitizeClaimedMilestones(parsed.claimedMilestoneIds),
      activeMentorId,
      unlockedMentorIds,
      mentorBondLevels,
      activeFusionMode,
      fusionEndsAt: rawFusionEndsAt,
      fusionCooldownUntil,
      ownedCapsuleTechIds,
      ownedSpaceshipIds,
      activeSpaceshipId,
      spaceFlightsCompleted: sanitizeFiniteNumber(parsed.spaceFlightsCompleted, 0, 0),
      lightYearsTraveled: sanitizeFiniteNumber(parsed.lightYearsTraveled, 0, 0),
      unlockedAllyIds: sanitizeUnlockedAllies(parsed.unlockedAllyIds),
      activeAllyId:
        typeof parsed.activeAllyId === 'string' &&
        sanitizeUnlockedAllies(parsed.unlockedAllyIds).includes(parsed.activeAllyId as AllyId)
          ? (parsed.activeAllyId as AllyId)
          : null,
      senzuGardenLevel: Math.max(
        1,
        Math.min(MAX_SENZU_GARDEN_LEVEL, sanitizeFiniteNumber(parsed.senzuGardenLevel, 1, 1))
      ),
      senzuHarvestReadyAt:
        typeof parsed.senzuHarvestReadyAt === 'number' &&
        Number.isFinite(parsed.senzuHarvestReadyAt)
          ? parsed.senzuHarvestReadyAt
          : null,
      potentialUpgrades: sanitizePotentialUpgrades(parsed.potentialUpgrades),
      activeBounties: sanitizeBounties(parsed.activeBounties, basePowerLevel),
      bountiesCompletedCount: sanitizeFiniteNumber(parsed.bountiesCompletedCount, 0, 0),
      trainingActivityLog,
      powerHistory: [],
    };

    const currentActiveForm = getFormById(
      sanitizedProgress.activeFormId,
      sanitizedProgress.raceId,
      sanitizedProgress.kaiokenMultiplier
    );
    if (!meetsFormPowerAndStatRequirements(sanitizedProgress, currentActiveForm).meetsAll) {
      sanitizedProgress.activeFormId = race.baseFormId;
    }
    if (
      sanitizedProgress.activeGalaxyPlanetId !== 'dbz_vegeta' &&
      isExiledFromPlanet(sanitizedProgress, sanitizedProgress.activeGalaxyPlanetId)
    ) {
      sanitizedProgress.activeGalaxyPlanetId = 'dbz_earth';
    }

    const sanitizedHistory: PowerHistoryEntry[] = Array.isArray(parsed.powerHistory)
      ? parsed.powerHistory
          .filter(
            (entry): entry is PowerHistoryEntry =>
              Boolean(entry) &&
              typeof entry === 'object' &&
              typeof (entry as PowerHistoryEntry).year === 'number' &&
              Number.isFinite((entry as PowerHistoryEntry).year) &&
              typeof (entry as PowerHistoryEntry).basePowerLevel === 'number' &&
              Number.isFinite((entry as PowerHistoryEntry).basePowerLevel) &&
              typeof (entry as PowerHistoryEntry).effectivePL === 'number' &&
              Number.isFinite((entry as PowerHistoryEntry).effectivePL)
          )
          .map((entry) => ({
            year: entry.year,
            basePowerLevel: Math.min(MAX_POWER_LEVEL, entry.basePowerLevel),
            effectivePL: Math.min(MAX_POWER_LEVEL, entry.effectivePL),
          }))
          .slice(-60)
      : [];

    sanitizedProgress.powerHistory =
      sanitizedHistory.length > 0
        ? sanitizedHistory
        : [
            {
              year: sanitizedProgress.worldYear,
              basePowerLevel: sanitizedProgress.basePowerLevel,
              effectivePL: getEffectivePowerLevel(sanitizedProgress),
            },
          ];

    return {
      progress: sanitizedProgress,
      hasSave: true,
    };
  } catch {
    return {
      progress: createFreshWarriorProgress(),
      hasSave: false,
    };
  }
}

export default function App() {
  const initial = useMemo(() => loadSavedProgress(), []);
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [activeTab, setActiveTab] = useState<ActiveTab>('DOJO');
  const [player, setPlayer] = useState<PlayerProgress>(initial.progress);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [pendingBattleBossId, setPendingBattleBossId] = useState<string | null>(null);
  const [pendingBattleIsRematch, setPendingBattleIsRematch] = useState<boolean>(false);
  const [titleAgeDraft, setTitleAgeDraft] = useState<string>(() =>
    String(getPlayerAge(initial.progress))
  );
  const [hasExistingSave, setHasExistingSave] = useState<boolean>(initial.hasSave);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundEngine.enabled);
  const [volumeSettings, setVolumeSettings] = useState<VolumeSettings>(() =>
    soundEngine.getVolumes()
  );
  const [volumeModalOpen, setVolumeModalOpen] = useState<boolean>(false);
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);
  const [a11ySettings, setA11ySettings] = useState<AccessibilitySettings>(() =>
    loadAccessibilitySettings()
  );
  const [a11yModalOpen, setA11yModalOpen] = useState<boolean>(false);
  const [win11InstallerOpen, setWin11InstallerOpen] = useState<boolean>(false);
  const [activeFlight, setActiveFlight] = useState<ActiveShipFlight | null>(null);
  const lastCompletedFlightKeyRef = useRef<number | null>(null);
  const [transformFlashKey, setTransformFlashKey] = useState<number>(0);
  const [shakeKey, setShakeKey] = useState<number>(0);
  const [visualAction, setVisualAction] = useState<WarriorVisualAction | null>(null);
  const visualActionTimerRef = useRef<number | null>(null);
  const autoPoseCycleRef = useRef<number>(0);
  const latestPlayerRef = useRef<PlayerProgress>(player);
  latestPlayerRef.current = player;
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [trainingMode, setTrainingMode] = useState<'MANUAL' | 'AUTO'>('MANUAL');
  const [autoTrainingActive, setAutoTrainingActive] = useState<boolean>(false);
  const [autoTrainingFocus, setAutoTrainingFocus] = useState<AutoTrainFocus>('BALANCED');
  const [trainingSpeed, setTrainingSpeed] = useState<TrainingSpeed>('MEDIUM');
  const [autoRestMode, setAutoRestMode] = useState<RestMethod>('SLEEP');
  const [autoSleepLowStamina, setAutoSleepLowStamina] = useState<boolean>(true);
  const [isAutoSleeping, setIsAutoSleeping] = useState<boolean>(false);
  const [autoTrainStats, setAutoTrainStats] = useState<{
    cycles: number;
    totalPowerGained: number;
    statusText: string;
  }>({
    cycles: 0,
    totalPowerGained: 0,
    statusText: 'Ready to begin automatic chamber training.',
  });

  const triggerVisualAction = useCallback(
    (pose: WarriorTrainingPose, label: string, durationMs = 2600, weightLbs?: number) => {
      if (visualActionTimerRef.current !== null) {
        window.clearTimeout(visualActionTimerRef.current);
      }
      setVisualAction({
        pose,
        label,
        expiresAt: Date.now() + durationMs,
        weightLbs,
      });
      visualActionTimerRef.current = window.setTimeout(() => {
        setVisualAction((curr) =>
          curr && curr.expiresAt <= Date.now() + 50 ? null : curr
        );
      }, durationMs + 60);
    },
    []
  );

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(player));
    } catch {
      // Ignore storage quota errors
    }
  }, [player]);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    soundEngine.setAmbientActive(screen === 'PLAYING');
  }, [screen]);

  useEffect(() => {
    if (screen !== 'TITLE_MENU') {
      setTitleAgeDraft(String(getPlayerAge(player)));
    }
  }, [screen, player.worldYear, player.birthWorldYear]);

  useEffect(() => {
    saveAccessibilitySettings(a11ySettings);
    const root = document.documentElement;
    root.classList.toggle('a11y-compact-text', a11ySettings.textScale === 'COMPACT');
    root.classList.toggle('a11y-large-text', a11ySettings.textScale === 'LARGE');
    root.classList.toggle('a11y-high-contrast', a11ySettings.highContrast);
    root.classList.toggle('a11y-reduced-motion', a11ySettings.reducedMotion);
  }, [a11ySettings]);

  const showTemporaryBanner = useCallback((msg: string) => {
    setBannerMessage(msg);
    window.setTimeout(() => {
      setBannerMessage((curr) => (curr === msg ? null : curr));
    }, 5200);
  }, []);

  // Live 1-second clock + automated revival / stone expiry / Former Grand Priest exile timer + 10-minute active aging
  useEffect(() => {
    const ticker = window.setInterval(() => {
      const t = Date.now();
      setNowMs(t);

      setPlayer((prev) => {
        let next = prev;
        let changed = false;

        if (
          prev.isDead &&
          prev.yemmaVerdict === 'OTHERWORLD' &&
          prev.afterlifeEndsAt &&
          t >= prev.afterlifeEndsAt
        ) {
          changed = true;
          next = {
            ...next,
            isDead: false,
            afterlifeEndsAt: null,
            afterlifeFallenTo: undefined,
            deathCause: undefined,
            yemmaVerdict: undefined,
            afterlifeLocation: undefined,
            snakeWayProgress: 0,
            afterlifeTraining: undefined,
            stamina: next.maxStamina,
            trainingActivityLog: recordTrainingActivity(next.trainingActivityLog, {
              title: 'Revived from Otherworld',
              detail: 'Otherworld Spirit cleared · Returned to living realm',
              category: 'REALM',
            }),
          };
          soundEngine.playVictory();
          showTemporaryBanner(
            'Revived from Otherworld! Otherworld Spirit removed — you have returned to the living realm.'
          );
        }

        if (prev.dragonBallsStoneUntil && t >= prev.dragonBallsStoneUntil) {
          changed = true;
          next = {
            ...next,
            dragonBallsStoneUntil: null,
            earthDragonBallUses: 0,
          };
          showTemporaryBanner('Earth Dragon Balls have recovered from stone and scattered!');
        }

        if (
          prev.isGrandPriest &&
          prev.formerGrandPriestOtherworldEndsAt &&
          !prev.formerGrandPriestReadyToChallenge &&
          t >= prev.formerGrandPriestOtherworldEndsAt
        ) {
          changed = true;
          next = {
            ...next,
            formerGrandPriestOtherworldEndsAt: null,
            formerGrandPriestReadyToChallenge: true,
            trainingActivityLog: recordTrainingActivity(next.trainingActivityLog, {
              title: 'Former Grand Priest Returned',
              detail: '1-week Otherworld exile ended · Ready to challenge your title',
              category: 'BATTLE',
            }),
          };
          showTemporaryBanner(
            'Alert: The Former Grand Priest has emerged from 1 week in Otherworld to challenge your Grand Priest title!'
          );
        }

        // Planetary challenger rematch timers (e.g., King Vegeta returning after 30 days)
        if (next.planetStorylines) {
          let storyUpdated = false;
          const nextStories = { ...next.planetStorylines };
          let nextLog = next.trainingActivityLog;
          for (const [planetId, storyEntry] of Object.entries(nextStories)) {
            const storyCfg = getPlanetStoryConfig(planetId);
            if (
              storyCfg?.rematchDelayMs &&
              storyEntry.status === 'CONQUERED' &&
              storyEntry.rematchEndsAt &&
              !storyEntry.rematchReady &&
              t >= storyEntry.rematchEndsAt
            ) {
              storyUpdated = true;
              nextStories[planetId] = {
                ...storyEntry,
                status: 'REMATCH_READY',
                rematchEndsAt: null,
                rematchReady: true,
              };
              nextLog = recordTrainingActivity(nextLog, {
                title: storyCfg.rematchLabel ?? `${storyCfg.antagonistName} Returned`,
                detail: storyCfg.rematchDialogue ?? 'Ready to challenge you for the throne!',
                category: 'BATTLE',
              });
              showTemporaryBanner(
                storyCfg.rematchDialogue ??
                  `${storyCfg.antagonistName} has returned to challenge you for the throne!`
              );
            }
          }
          if (storyUpdated) {
            changed = true;
            next = {
              ...next,
              planetStorylines: nextStories,
              trainingActivityLog: nextLog,
            };
          }
        }

        if (next.activeFusionMode && next.fusionEndsAt && t >= next.fusionEndsAt) {
          changed = true;
          const expiredFusion = FUSION_MODES.find((f) => f.id === next.activeFusionMode);
          next = {
            ...next,
            activeFusionMode: null,
            fusionEndsAt: null,
          };
          showTemporaryBanner(
            `${expiredFusion?.name ?? 'Fusion'} wore off — Fusion cooldown is now active.`
          );
        }

        if (screen === 'PLAYING') {
          changed = true;
          let nextAgeProgress = (next.ageProgressMs ?? 0) + 1000;
          if (nextAgeProgress >= AGE_INTERVAL_MS) {
            nextAgeProgress -= AGE_INTERVAL_MS;
            const nextWorldYear = next.worldYear + 1;
            const ageEffects = applyLivingYearAgeEffects(next, nextWorldYear);
            const nextAge = getPlayerAge({
              worldYear: nextWorldYear,
              birthWorldYear: ageEffects.birthWorldYear,
            });
            const updatedState: PlayerProgress = {
              ...next,
              worldYear: nextWorldYear,
              birthWorldYear: ageEffects.birthWorldYear,
              ageProgressMs: nextAgeProgress,
              strength: ageEffects.strength,
              kiControl: ageEffects.kiControl,
              speed: ageEffects.speed,
              endurance: ageEffects.endurance,
              activeFormId: ageEffects.activeFormId,
              powerHistory: next.powerHistory,
            };
            updatedState.powerHistory = appendPowerHistory(next.powerHistory, {
              year: nextWorldYear,
              basePowerLevel: next.basePowerLevel,
              effectivePL: getEffectivePowerLevel(updatedState),
            });
            next = updatedState;
            if (ageEffects.ageAlertBanner) {
              showTemporaryBanner(ageEffects.ageAlertBanner);
            } else if (!next.hasImmortality && !next.hasGodhood) {
              showTemporaryBanner(
                `10 minutes elapsed — ${next.warriorName} aged +1 year (Age ${nextAge} · Year ${nextWorldYear}).`
              );
            }
          } else {
            next = {
              ...next,
              ageProgressMs: nextAgeProgress,
            };
          }
        }

        return changed ? next : prev;
      });
    }, 1000);

    return () => window.clearInterval(ticker);
  }, [screen, showTemporaryBanner]);

  // Evaluate planetary storyline triggers (e.g., King Vegeta noticing your power and exiling you from Planet Vegeta)
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const evalRes = evaluatePlanetStorylineTriggers(player, Date.now());
    if (!evalRes.changed) return;

    setPlayer((prev) => {
      const reEval = evaluatePlanetStorylineTriggers(prev, Date.now());
      if (!reEval.changed) return prev;
      let nextLog = prev.trainingActivityLog;
      for (const alert of reEval.triggeredAlerts) {
        nextLog = recordTrainingActivity(nextLog, {
          title: alert.title,
          detail: `${alert.planetName} · ${alert.exiled ? 'Exiled until ruler defeated' : 'Storyline triggered'}`,
          category: 'REALM',
        });
      }
      return {
        ...prev,
        planetStorylines: reEval.nextStorylines,
        activeGalaxyPlanetId: reEval.nextActivePlanetId,
        trainingActivityLog: nextLog,
      };
    });

    if (evalRes.triggeredAlerts.length > 0) {
      const firstAlert = evalRes.triggeredAlerts[0];
      soundEngine.playStrike(false);
      showTemporaryBanner(`${firstAlert.title} ${firstAlert.message}`);
    }
  }, [
    screen,
    player.basePowerLevel,
    player.activeFormId,
    player.kaiokenMultiplier,
    player.suppressedPowerLevel,
    player.unlockedGalaxyPlanetIds,
    player.activeGalaxyPlanetId,
    player.defeatedBossIds,
    showTemporaryBanner,
  ]);

  // Keyboard shortcuts 1-8
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const handleShortcutKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (profileModalOpen || volumeModalOpen || a11yModalOpen || win11InstallerOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }
      const matched = GAME_NAV_DESTINATIONS.find((dest) => dest.shortcut === e.key);
      if (matched) {
        e.preventDefault();
        soundEngine.playClick();
        setActiveTab(matched.id);
      }
    };
    window.addEventListener('keydown', handleShortcutKey);
    return () => window.removeEventListener('keydown', handleShortcutKey);
  }, [screen, profileModalOpen, volumeModalOpen, a11yModalOpen, win11InstallerOpen]);

  // Automatic Afterlife / HFIL / Kai Realm training loop
  const isAfterlifeAutoActive = Boolean(
    screen === 'PLAYING' &&
      (player.isDead
        ? player.yemmaVerdict !== 'PENDING' && player.afterlifeTraining?.enabled !== false
        : player.afterlifeTraining?.enabled === true)
  );

  const afterlifeIntervalMs =
    trainingSpeed === 'FAST' ? 1200 : trainingSpeed === 'SLOW' ? 5000 : 3000;

  useEffect(() => {
    if (!isAfterlifeAutoActive) return;

    const timer = window.setInterval(() => {
      setPlayer((prev) => {
        if (prev.isDead && prev.yemmaVerdict === 'PENDING') return prev;
        const currAfterlife = prev.afterlifeTraining ?? {
          ...INITIAL_AFTERLIFE_TRAINING,
          enabled: prev.isDead,
        };
        if (prev.isDead ? currAfterlife.enabled === false : !currAfterlife.enabled) {
          return prev;
        }

        const isHfil = prev.isDead && prev.yemmaVerdict === 'HFIL';
        const hfilRates = isHfil ? computeHfilTickRates(prev) : null;
        const owRates = !isHfil ? computeAfterlifeTickRates(prev) : null;

        const powerGain = hfilRates ? hfilRates.powerGain : owRates!.powerGain;
        const strengthGain = hfilRates ? hfilRates.strengthGain : owRates!.strengthGain;
        const kiGain = hfilRates ? hfilRates.kiGain : owRates!.kiGain;
        const speedGain = hfilRates ? hfilRates.speedGain : owRates!.speedGain;
        const enduranceGain = hfilRates ? hfilRates.enduranceGain : owRates!.enduranceGain;
        const zenkaiGain = hfilRates ? hfilRates.zenkaiGain : owRates!.zenkaiGain;
        const masteryGain = hfilRates ? hfilRates.masteryGain : owRates!.masteryGain;

        const ow = sanitizeOtherworldTraining(prev.otherworldTraining);
        let nextOw: OtherworldTrainingState = ow;
        if (owRates) {
          const masterCurr = ow.masterProgress[owRates.masterId] ?? { xp: 0, drillsCompleted: 0 };
          nextOw = {
            activeMasterId: ow.activeMasterId,
            masterProgress: {
              ...ow.masterProgress,
              [owRates.masterId]: {
                xp: masterCurr.xp + owRates.spiritXpGain,
                drillsCompleted: masterCurr.drillsCompleted + 1,
              },
            },
          };
        }

        let nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + powerGain);
        let nextZenkai = prev.zenkaiCharge + zenkaiGain;
        let nextZenkaiCount = prev.zenkaiCount;
        let nextLog = prev.trainingActivityLog;

        if (prev.raceId === 'saiyan' && nextZenkai >= 100) {
          nextZenkai -= 100;
          nextZenkaiCount += 1;
          const zenkaiBonus = Math.round(nextBasePL * 0.08);
          nextBasePL = Math.min(MAX_POWER_LEVEL, nextBasePL + zenkaiBonus);
          nextLog = recordTrainingActivity(nextLog, {
            title: isHfil ? `HFIL Zenkai #${nextZenkaiCount}` : `Otherworld Zenkai #${nextZenkaiCount}`,
            detail: `+${formatPowerNumber(zenkaiBonus)} Base PL`,
            category: 'ZENKAI',
          });
        }

        const currMastery = prev.formMastery[prev.activeFormId] ?? 0;
        const nextMastery = Math.min(500, currMastery + masteryGain);

        const nextSnakeWay =
          prev.isDead && !isHfil && (currAfterlife.targetNodeId === 'snake_way' || prev.afterlifeLocation === 'SNAKE_WAY')
            ? Math.min(100, (prev.snakeWayProgress ?? 0) + 15)
            : prev.snakeWayProgress;

        const nextState: PlayerProgress = {
          ...prev,
          basePowerLevel: nextBasePL,
          strength: prev.strength + strengthGain,
          kiControl: prev.kiControl + kiGain,
          maxKi: prev.maxKi + kiGain * 2,
          speed: prev.speed + speedGain,
          endurance: prev.endurance + enduranceGain,
          zenkaiCharge: nextZenkai,
          zenkaiCount: nextZenkaiCount,
          snakeWayProgress: nextSnakeWay,
          formMastery: {
            ...prev.formMastery,
            [prev.activeFormId]: nextMastery,
          },
          otherworldTraining: nextOw,
          afterlifeTraining: {
            ...currAfterlife,
            enabled: true,
            powerLevelGained: currAfterlife.powerLevelGained + powerGain,
            strengthGained: currAfterlife.strengthGained + strengthGain,
            kiControlGained: currAfterlife.kiControlGained + kiGain,
            speedGained: currAfterlife.speedGained + speedGain,
            enduranceGained: currAfterlife.enduranceGained + enduranceGain,
            masteryXpGained: currAfterlife.masteryXpGained + masteryGain,
            ticksCompleted: currAfterlife.ticksCompleted + 1,
          },
          trainingActivityLog: nextLog,
          powerHistory: prev.powerHistory,
        };

        nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
          year: prev.worldYear,
          basePowerLevel: nextBasePL,
          effectivePL: getEffectivePowerLevel(nextState),
        });

        return nextState;
      });
    }, afterlifeIntervalMs);

    return () => window.clearInterval(timer);
  }, [isAfterlifeAutoActive, afterlifeIntervalMs]);

  const afterlifeTicksRef = useRef<number>(player.afterlifeTraining?.ticksCompleted ?? 0);
  useEffect(() => {
    const ticks = player.afterlifeTraining?.ticksCompleted ?? 0;
    if (!isAfterlifeAutoActive || ticks === afterlifeTicksRef.current) {
      afterlifeTicksRef.current = ticks;
      return;
    }
    afterlifeTicksRef.current = ticks;
    const focus = player.afterlifeTraining?.focus ?? 'BALANCED';
    const isHfil = player.isDead && player.yemmaVerdict === 'HFIL';
    const realmLabel = isHfil
      ? 'HFIL Auto-Train'
      : `Afterlife · ${computeAfterlifeTickRates(player).realmName}`;
    const poses: Array<{ pose: WarriorTrainingPose; label: string; weightLbs?: number }> =
      focus === 'STRENGTH'
        ? [
            { pose: 'WEIGHTS', label: `${realmLabel} · Weighted Spirit Press`, weightLbs: 10000 },
            { pose: 'PUSHUPS', label: `${realmLabel} · Spirit Pushups` },
          ]
        : focus === 'KI'
        ? [
            { pose: 'KI_CHARGE', label: `${realmLabel} · Spirit Ki Focus` },
            { pose: 'MEDITATE', label: `${realmLabel} · Soul Meditation` },
          ]
        : focus === 'SPEED'
        ? [{ pose: 'SPEED', label: `${realmLabel} · Snake Way Dash` }]
        : focus === 'ENDURANCE'
        ? [
            { pose: 'GRAVITY', label: `${realmLabel} · Gravity Conditioning` },
            { pose: 'SITUPS', label: `${realmLabel} · Core Conditioning` },
          ]
        : focus === 'MASTERY'
        ? [
            { pose: 'TRANSFORMING', label: `${realmLabel} · Form Aura Surge` },
            { pose: 'KI_CHARGE', label: `${realmLabel} · Ki Refinement` },
          ]
        : [
            { pose: 'STRIKE', label: `${realmLabel} · Spirit Sparring` },
            { pose: 'KI_CHARGE', label: `${realmLabel} · Ki Meditation` },
            { pose: 'WEIGHTS', label: `${realmLabel} · Kai Gravity Weights`, weightLbs: 5000 },
            { pose: 'SPEED', label: `${realmLabel} · Afterimage Dash` },
            { pose: 'MEDITATE', label: `${realmLabel} · Soul Focus` },
          ];
    if (isAutoSleeping) return;
    const picked = poses[ticks % poses.length];
    triggerVisualAction(
      picked.pose,
      picked.label,
      Math.max(1000, afterlifeIntervalMs - 200),
      picked.weightLbs
    );
  }, [
    isAfterlifeAutoActive,
    isAutoSleeping,
    afterlifeIntervalMs,
    player.afterlifeTraining?.ticksCompleted,
    player.afterlifeTraining?.focus,
    player.isDead,
    player.yemmaVerdict,
    triggerVisualAction,
  ]);

  // Automatic sleep when stamina is low (works in Manual, Afterlife, and Dojo Auto-Training when Sleep rest is active)
  const activeGravityCfg = getEffectiveGravityConfig(player);
  const activeSaiyanMods = getSaiyanTrainingModifiers(player);
  const activeMajinStamFactor = player.raceId === 'majin' ? 0.85 : 1;
  const activeDojoDrillCost = Math.max(
    1,
    Math.round(
      activeGravityCfg.staminaCost * activeMajinStamFactor * activeSaiyanMods.staminaCostMultiplier
    )
  );
  const activeAutoCycleCost = computeDojoAutoCycleReward(player, autoTrainingFocus).staminaCost;
  const isAutoDojoRunning = trainingMode === 'AUTO' && autoTrainingActive;
  const lowStaminaThreshold = Math.min(
    Math.max(1, player.maxStamina - 1),
    Math.max(
      20,
      Math.round(player.maxStamina * 0.25),
      (isAutoDojoRunning ? activeAutoCycleCost : activeDojoDrillCost) - 1
    )
  );

  useEffect(() => {
    const autoBlockedByMeditate = isAutoDojoRunning && autoRestMode === 'MEDITATE';
    if (
      screen !== 'PLAYING' ||
      !autoSleepLowStamina ||
      autoBlockedByMeditate ||
      player.hasGodhood ||
      player.hasImmortality
    ) {
      if (isAutoSleeping) setIsAutoSleeping(false);
      return;
    }

    if (!isAutoSleeping && player.stamina <= lowStaminaThreshold) {
      setIsAutoSleeping(true);
      triggerVisualAction('SLEEP', 'Auto-Sleeping · Low Stamina', 2400);
      showTemporaryBanner('Stamina is low — Auto-Sleeping to recover!');
    } else if (isAutoSleeping && player.stamina >= player.maxStamina) {
      setIsAutoSleeping(false);
      soundEngine.playVictory();
      showTemporaryBanner('Auto-Sleep complete: Stamina 100% restored (+1 Endurance)!');
    }
  }, [
    screen,
    autoSleepLowStamina,
    isAutoDojoRunning,
    autoRestMode,
    player.stamina,
    player.maxStamina,
    player.hasGodhood,
    player.hasImmortality,
    isAutoSleeping,
    lowStaminaThreshold,
    triggerVisualAction,
    showTemporaryBanner,
  ]);

  useEffect(() => {
    if (!isAutoSleeping || !isAutoDojoRunning) return;
    setAutoTrainStats((s) => ({
      ...s,
      statusText: `Auto-Sleeping to recover Stamina (${Math.round(player.stamina)}/${player.maxStamina})...`,
    }));
  }, [isAutoSleeping, isAutoDojoRunning, player.stamina, player.maxStamina]);

  const autoSleepIntervalMs =
    trainingSpeed === 'FAST' ? 750 : trainingSpeed === 'SLOW' ? 1250 : 950;

  useEffect(() => {
    if (screen !== 'PLAYING' || !isAutoSleeping) return;
    const sleepTimer = window.setInterval(() => {
      triggerVisualAction('SLEEP', 'Auto-Sleeping · Recovering Stamina', autoSleepIntervalMs + 600);
      setPlayer((prev) => {
        if (prev.stamina >= prev.maxStamina) return prev;
        const step = hasCapsuleTech(prev, 'med_pod') ? 34 : 24;
        const recovered = Math.min(prev.maxStamina, prev.stamina + step);
        const wokeUp = recovered >= prev.maxStamina;
        return {
          ...prev,
          stamina: recovered,
          endurance: wokeUp ? prev.endurance + 1 : prev.endurance,
          zenkaiCharge:
            wokeUp && prev.raceId === 'saiyan'
              ? Math.min(99, prev.zenkaiCharge + 6)
              : prev.zenkaiCharge,
        };
      });
    }, autoSleepIntervalMs);
    return () => window.clearInterval(sleepTimer);
  }, [screen, isAutoSleeping, autoSleepIntervalMs, triggerVisualAction]);

  const dojoAutoIntervalMs =
    trainingSpeed === 'FAST' ? 1500 : trainingSpeed === 'SLOW' ? 6500 : 4000;

  // Automatic Dojo training loop when Auto Training is enabled
  useEffect(() => {
    if (
      screen !== 'PLAYING' ||
      trainingMode !== 'AUTO' ||
      !autoTrainingActive ||
      isAutoSleeping ||
      player.isDead
    ) {
      return;
    }

    const visualDurationMs = Math.max(1000, dojoAutoIntervalMs - 200);
    const dojoAutoTimer = window.setInterval(() => {
      const curr = latestPlayerRef.current;
      const reward = computeDojoAutoCycleReward(curr, autoTrainingFocus);
      const currLowThresh = Math.min(
        Math.max(1, curr.maxStamina - 1),
        Math.max(20, Math.round(curr.maxStamina * 0.25), reward.staminaCost - 1)
      );

      if (!curr.hasGodhood && !curr.hasImmortality) {
        if (autoRestMode === 'SLEEP' && (autoSleepLowStamina ? curr.stamina <= currLowThresh : curr.stamina < reward.staminaCost)) {
          if (autoSleepLowStamina) {
            setIsAutoSleeping(true);
            triggerVisualAction('SLEEP', 'Auto-Sleeping · Low Stamina', 2400);
            setAutoTrainStats((s) => ({
              ...s,
              statusText: `Auto-Sleeping to recover Stamina (${Math.round(curr.stamina)}/${curr.maxStamina})...`,
            }));
            return;
          }
          const sleepStep = hasCapsuleTech(curr, 'med_pod') ? 44 : 34;
          const recovered = Math.min(curr.maxStamina, curr.stamina + sleepStep);
          triggerVisualAction('SLEEP', 'Auto-Sleeping · Recovering Stamina', visualDurationMs);
          setAutoTrainStats((s) => ({
            ...s,
            statusText: `Auto-Sleeping to recover Stamina (${Math.round(recovered)}/${curr.maxStamina})...`,
          }));
          setPlayer((prev) => ({
            ...prev,
            stamina: Math.min(prev.maxStamina, prev.stamina + (hasCapsuleTech(prev, 'med_pod') ? 44 : 34)),
            endurance: prev.endurance + 1,
          }));
          return;
        }

        if (autoRestMode === 'MEDITATE' && curr.stamina < reward.staminaCost) {
          const medStep = hasCapsuleTech(curr, 'med_pod') ? 38 : 30;
          const recovered = Math.min(curr.maxStamina, curr.stamina + medStep);
          triggerVisualAction('MEDITATE', 'Auto-Meditating · Recovering Stamina', visualDurationMs);
          setAutoTrainStats((s) => ({
            ...s,
            statusText: `Auto-Meditating to recover Stamina (${Math.round(recovered)}/${curr.maxStamina})...`,
          }));
          setPlayer((prev) => ({
            ...prev,
            stamina: Math.min(prev.maxStamina, prev.stamina + (hasCapsuleTech(prev, 'med_pod') ? 38 : 30)),
            kiControl: prev.kiControl + 1,
            maxKi: prev.maxKi + 2,
          }));
          return;
        }
      }

      const activeGrav = getEffectiveGravityConfig(curr);
      const postStamina =
        curr.hasGodhood || curr.hasImmortality
          ? curr.stamina
          : Math.max(0, curr.stamina - reward.staminaCost);
      const strain = computeGravityStrainRisk(curr, activeGrav.multiplier, postStamina);
      const willDieFromGravity =
        !curr.isDead &&
        !curr.hasImmortality &&
        !curr.hasGodhood &&
        strain.deathRiskPct > 0 &&
        Math.random() * 100 < strain.deathRiskPct;

      if (willDieFromGravity) {
        setAutoTrainStats((s) => ({
          ...s,
          statusText: `FATAL COLLAPSE at ${activeGrav.multiplier}x Gravity! Sent to King Yemma.`,
        }));
        setPlayer((prev) => ({
          ...prev,
          isDead: true,
          deathCause: 'GRAVITY',
          afterlifeEndsAt: null,
          afterlifeFallenTo: `${activeGrav.multiplier}x Gravity Training`,
          afterlifeDeathsCount: prev.afterlifeDeathsCount + 1,
          yemmaVerdict: 'PENDING',
          afterlifeLocation: 'CHECK_IN',
          snakeWayProgress: 0,
          afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING },
          stamina: prev.maxStamina,
          trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
            title: `Died in ${activeGrav.multiplier}x Gravity Training`,
            detail: 'Crushed by gravity strain — awaiting King Yemma’s judgment',
            category: 'GRAVITY',
          }),
        }));
        return;
      }

      const prevAcclimation = getGravityAcclimationPct(curr, activeGrav.multiplier);
      const acclimationGain = computeGravityAcclimationGain(curr, activeGrav.multiplier, false);
      const nextAcclimation = Math.min(100, prevAcclimation + acclimationGain);

      const autoPoses: Array<{ pose: WarriorTrainingPose; label: string; weightLbs?: number }> =
        autoTrainingFocus === 'STRENGTH'
          ? [
              { pose: 'WEIGHTS', label: `Auto-Training · Pressing Weights (${activeGrav.multiplier}x G)`, weightLbs: 5000 },
              { pose: 'PUSHUPS', label: `Auto-Training · Gravity Pushups (${activeGrav.multiplier}x G)` },
            ]
          : autoTrainingFocus === 'KI'
          ? [
              { pose: 'KI_CHARGE', label: `Auto-Training · Ki Condensation (${activeGrav.multiplier}x G)` },
              { pose: 'MEDITATE', label: `Auto-Training · Spirit Focus (${activeGrav.multiplier}x G)` },
            ]
          : autoTrainingFocus === 'SPEED'
          ? [{ pose: 'SPEED', label: `Auto-Training · Afterimage Dash (${activeGrav.multiplier}x G)` }]
          : autoTrainingFocus === 'ENDURANCE'
          ? [
              { pose: 'GRAVITY', label: `Auto-Training · ${activeGrav.multiplier}x Gravity Strain` },
              { pose: 'SITUPS', label: `Auto-Training · Core Situps (${activeGrav.multiplier}x G)` },
            ]
          : [
              { pose: 'STRIKE', label: `Auto-Training · Shadow Spar (${activeGrav.multiplier}x G)` },
              { pose: 'WEIGHTS', label: `Auto-Training · Barbell Press (${activeGrav.multiplier}x G)`, weightLbs: 1000 },
              { pose: 'KI_CHARGE', label: `Auto-Training · Ki Surge (${activeGrav.multiplier}x G)` },
              { pose: 'PUSHUPS', label: `Auto-Training · Gravity Pushups (${activeGrav.multiplier}x G)` },
              { pose: 'SPEED', label: `Auto-Training · Speed Dash (${activeGrav.multiplier}x G)` },
            ];
      const chosenAuto = autoPoses[autoPoseCycleRef.current % autoPoses.length];
      autoPoseCycleRef.current += 1;
      triggerVisualAction(
        chosenAuto.pose,
        chosenAuto.label,
        Math.max(1000, dojoAutoIntervalMs - 150),
        chosenAuto.weightLbs
      );

      setAutoTrainStats((s) => ({
        cycles: s.cycles + 1,
        totalPowerGained: s.totalPowerGained + reward.powerGain,
        statusText: `Auto-Trained (${autoTrainingFocus} · ${trainingSpeed} · ${activeGrav.multiplier}x): +${formatPowerNumber(reward.powerGain)} PL · Body ${nextAcclimation}% used`,
      }));

      setPlayer((prev) => {
        const pReward = computeDojoAutoCycleReward(prev, autoTrainingFocus);
        const pGrav = getEffectiveGravityConfig(prev);
        const pPostStamina =
          prev.hasGodhood || prev.hasImmortality
            ? prev.stamina
            : Math.max(0, prev.stamina - pReward.staminaCost);
        const isSaiyan = prev.raceId === 'saiyan';
        const pPrevAccl = getGravityAcclimationPct(prev, pGrav.multiplier);
        const pAcclGain = computeGravityAcclimationGain(prev, pGrav.multiplier, false);
        const pNextAccl = Math.min(100, pPrevAccl + pAcclGain);
        const nextGravityAcclimation = {
          ...(prev.gravityAcclimation ?? { 1: 100 }),
          [pGrav.multiplier]: pNextAccl,
        };

        const {
          powerGain,
          strengthGain,
          kiGain,
          speedGain,
          enduranceGain,
          zeniGain,
          zenkaiGain,
          masteryGain,
        } = pReward;

        let nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + powerGain);
        const extraGravityZenkai = isSaiyan && pPrevAccl < 100 ? 10 : 0;
        let nextZenkai = prev.zenkaiCharge + zenkaiGain + extraGravityZenkai;
        let nextZenkaiCount = prev.zenkaiCount;

        let nextLog = prev.trainingActivityLog;
        if (pGrav.multiplier > 1 && pPrevAccl < 100 && pNextAccl >= 100) {
          const nextTier = GRAVITY_TIERS.find((g) => g.multiplier > pGrav.multiplier);
          nextLog = recordTrainingActivity(nextLog, {
            title: `Body Acclimated to ${pGrav.multiplier}x Gravity`,
            detail: nextTier
              ? `Ready to advance to ${nextTier.multiplier}x Gravity`
              : `Mastered maximum ${MAX_GRAVITY_MULTIPLIER}x Gravity`,
            category: 'GRAVITY',
          });
        }

        if (isSaiyan && nextZenkai >= 100) {
          nextZenkai -= 100;
          nextZenkaiCount += 1;
          const zenkaiBonus = Math.round(nextBasePL * 0.08);
          nextBasePL = Math.min(MAX_POWER_LEVEL, nextBasePL + zenkaiBonus);
          nextLog = recordTrainingActivity(nextLog, {
            title: `Zenkai Breakthrough #${nextZenkaiCount}`,
            detail: `+${formatPowerNumber(zenkaiBonus)} Base PL`,
            category: 'ZENKAI',
          });
        }

        const autoMentorMods = getActiveMentorModifiers(prev);
        const adjustedMasteryGain = Math.max(
          1,
          Math.round(masteryGain * autoMentorMods.masteryMultiplier)
        );
        const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;
        const nextMasteryXp = Math.min(500, currentMastery + adjustedMasteryGain);
        const prevMasteryRank = getMasteryLevel(currentMastery);
        const nextMasteryRank = getMasteryLevel(nextMasteryXp);
        if (nextMasteryRank > prevMasteryRank) {
          const activeForm = getFormById(prev.activeFormId, prev.raceId, prev.kaiokenMultiplier);
          nextLog = recordTrainingActivity(nextLog, {
            title:
              nextMasteryRank >= 5
                ? `Mastered ${activeForm.name} (Max Rank)`
                : `${activeForm.shortName} Mastery Rank ${nextMasteryRank}`,
            detail: `Auto-Training (${autoTrainingFocus})`,
            category: 'MASTERY',
          });
        }

        const nextDrillsTotal = prev.totalDrillsCompleted + 1;
        if ([10, 25, 50, 100, 250, 500, 1000].includes(nextDrillsTotal)) {
          nextLog = recordTrainingActivity(nextLog, {
            title: `Completed ${nextDrillsTotal} Training Drills`,
            detail: `Auto-Training (${autoTrainingFocus})`,
            category: 'DRILL',
          });
        }

        const nextFormMastery = {
          ...prev.formMastery,
          [prev.activeFormId]: nextMasteryXp,
        };

        const nextState: PlayerProgress = {
          ...prev,
          basePowerLevel: nextBasePL,
          strength: prev.strength + strengthGain,
          kiControl: prev.kiControl + kiGain,
          maxKi: prev.maxKi + kiGain * 2,
          speed: prev.speed + speedGain,
          endurance: prev.endurance + enduranceGain,
          stamina: pPostStamina,
          zeni: prev.zeni + zeniGain,
          zenkaiCharge: nextZenkai,
          zenkaiCount: nextZenkaiCount,
          gravityAcclimation: nextGravityAcclimation,
          totalDrillsCompleted: nextDrillsTotal,
          activeBounties: advanceBounties(prev.activeBounties, 'DRILLS', 1),
          trainingActivityLog: nextLog,
          formMastery: nextFormMastery,
          powerHistory: prev.powerHistory,
        };

        nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
          year: prev.worldYear,
          basePowerLevel: nextBasePL,
          effectivePL: getEffectivePowerLevel(nextState),
        });

        return nextState;
      });
    }, dojoAutoIntervalMs);

    return () => window.clearInterval(dojoAutoTimer);
  }, [
    screen,
    trainingMode,
    autoTrainingActive,
    isAutoSleeping,
    player.isDead,
    autoTrainingFocus,
    autoRestMode,
    autoSleepLowStamina,
    trainingSpeed,
    dojoAutoIntervalMs,
    triggerVisualAction,
  ]);

  const prevDeadRef = useRef(false);
  const prevGravityDeathRef = useRef(false);
  useEffect(() => {
    if (player.isDead && !prevDeadRef.current) {
      setAutoTrainingActive(false);
    }
    prevDeadRef.current = Boolean(player.isDead);

    const diedFromGravity = Boolean(player.isDead && player.deathCause === 'GRAVITY');
    if (diedFromGravity && !prevGravityDeathRef.current) {
      setAutoTrainingActive(false);
      setShakeKey((k) => k + 1);
      soundEngine.playStrike(false);
      showTemporaryBanner(
        `Crushed in ${player.afterlifeFallenTo ?? 'Gravity Training'}! Report to King Yemma’s Check-In Station in Otherworld.`
      );
    }
    prevGravityDeathRef.current = diedFromGravity;
  }, [player.isDead, player.deathCause, player.afterlifeFallenTo, showTemporaryBanner]);

  const handleChangeTrainingMode = useCallback((mode: 'MANUAL' | 'AUTO') => {
    setTrainingMode(mode);
    if (mode === 'MANUAL') {
      setAutoTrainingActive(false);
    }
  }, []);

  const handleSelectForm = (formId: SaiyanFormId): { ok: boolean; message: string } => {
    if (!player.unlockedForms.includes(formId)) {
      return { ok: false, message: 'Form is not unlocked yet.' };
    }
    const form = getFormById(formId, player.raceId, player.kaiokenMultiplier);
    if (player.activeFormId === formId) {
      return { ok: true, message: `Already in ${form.shortName}.` };
    }

    const attempt = getTransformationAttemptInfo(player, form);
    if (!attempt.meetsReqs) {
      soundEngine.playStrike(false);
      setShakeKey((k) => k + 1);
      const msg = attempt.missingSummary
        ? `Cannot transform into ${form.shortName}: requires ${attempt.missingSummary}.`
        : `Cannot transform into ${form.shortName} right now.`;
      showTemporaryBanner(msg);
      return { ok: false, message: msg };
    }

    const masteryGain = Math.round(6 * (player.raceId === 'half_saiyan' ? 1.2 : 1));
    const roll = Math.random() * 100;
    if (form.multiplier > 1 && roll > attempt.successChance) {
      soundEngine.playStrike(false);
      setShakeKey((k) => k + 1);
      setPlayer((prev) => {
        const oldXp = prev.formMastery[formId] ?? 0;
        const nextXp = Math.min(500, oldXp + masteryGain);
        const oldRank = getMasteryLevel(oldXp);
        const newRank = getMasteryLevel(nextXp);
        const nextLog =
          newRank > oldRank
            ? recordTrainingActivity(prev.trainingActivityLog, {
                title:
                  newRank >= 5
                    ? `Mastered ${form.name} (Max Rank)`
                    : `${form.shortName} Mastery Rank ${newRank}`,
                detail: 'Transformation Conditioning',
                category: 'MASTERY',
              })
            : prev.trainingActivityLog;
        return {
          ...prev,
          stamina: Math.max(0, prev.stamina - attempt.strainStaminaCost),
          trainingActivityLog: nextLog,
          formMastery: {
            ...prev.formMastery,
            [formId]: nextXp,
          },
        };
      });
      const msg = `Transformation failed! Struggled to ignite ${form.shortName} (${attempt.successChance}% odds) — +${masteryGain} Mastery XP gained.`;
      showTemporaryBanner(msg);
      return { ok: false, message: msg };
    }

    soundEngine.playTransform();
    setTransformFlashKey((k) => k + 1);
    setShakeKey((k) => k + 1);
    triggerVisualAction('TRANSFORMING', `Transforming · ${form.shortName}`, 1500);
    setPlayer((prev) => {
      const oldXp = prev.formMastery[formId] ?? 0;
      const nextXp = Math.min(500, oldXp + (form.multiplier > 1 ? masteryGain : 0));
      const oldRank = getMasteryLevel(oldXp);
      const newRank = getMasteryLevel(nextXp);
      const nextLog =
        newRank > oldRank
          ? recordTrainingActivity(prev.trainingActivityLog, {
              title:
                newRank >= 5
                  ? `Mastered ${form.name} (Max Rank)`
                  : `${form.shortName} Mastery Rank ${newRank}`,
              detail: 'Transformation Mastery',
              category: 'MASTERY',
            })
          : prev.trainingActivityLog;
      return {
        ...prev,
        activeFormId: formId,
        trainingActivityLog: nextLog,
        formMastery: {
          ...prev.formMastery,
          [formId]: nextXp,
        },
      };
    });
    const msg = `Transformed into ${form.name} (${formatFormMultiplier(form.multiplier)} Power)!`;
    showTemporaryBanner(msg);
    return { ok: true, message: msg };
  };

  const handleSelectKaiokenMultiplier = (multiplier: number) => {
    const raceForms = getFormsForRace(player.raceId);
    const kaiokenForm = raceForms.find((f) => isKaiokenFormId(f.id));
    if (!kaiokenForm || !player.unlockedForms.includes(kaiokenForm.id)) return;
    const reqCheck = meetsFormPowerAndStatRequirements(player, kaiokenForm);
    if (!reqCheck.meetsAll) {
      soundEngine.playStrike(false);
      setShakeKey((k) => k + 1);
      showTemporaryBanner(
        !reqCheck.meetsAge
          ? `Cannot ignite Kaioken: after age ${AGE_TRANSFORMATION_LOCK_AGE}, transformations are sealed due to age. Reset your age in Races or Profile!`
          : `Cannot ignite Kaioken: requires ${reqCheck.missingSummary}.`
      );
      return;
    }
    const normalized = normalizeKaiokenMultiplier(multiplier);
    if (player.activeFormId === kaiokenForm.id && player.kaiokenMultiplier === normalized) return;
    soundEngine.playTransform();
    setTransformFlashKey((k) => k + 1);
    setShakeKey((k) => k + 1);
    triggerVisualAction('TRANSFORMING', `Igniting Kaioken x${normalized}`, 1400);
    setPlayer((prev) => ({
      ...prev,
      activeFormId: kaiokenForm.id,
      kaiokenMultiplier: normalized,
    }));
    showTemporaryBanner(`Kaioken pushed to x${normalized} (${normalized}x Power)!`);
  };

  const handleSetSuppressedPowerLevel = (targetPL: number | null) => {
    soundEngine.playClick();
    setPlayer((prev) => {
      const maxPL = getUnsuppressedPowerLevel(prev);
      if (targetPL === null) {
        if (prev.suppressedPowerLevel == null) return prev;
        showTemporaryBanner(
          `Ki Suppression released! Combat Power restored to ${formatPowerNumber(maxPL)}.`
        );
        return {
          ...prev,
          suppressedPowerLevel: null,
        };
      }
      const clamped = Math.max(1, Math.min(maxPL, Math.floor(targetPL)));
      if (clamped >= maxPL) {
        showTemporaryBanner(`Combat Power raised to full ${formatPowerNumber(maxPL)}.`);
        return {
          ...prev,
          suppressedPowerLevel: null,
        };
      }
      showTemporaryBanner(
        clamped === 1
          ? 'Power Level suppressed down to 1! Scouters can barely detect your presence.'
          : `Power Level suppressed to ${formatPowerNumber(clamped)} (Max ${formatPowerNumber(maxPL)}).`
      );
      return {
        ...prev,
        suppressedPowerLevel: clamped,
      };
    });
  };

  const handleUpdateChamberClothing = (
    updater: (prev: PlayerProgress) => Partial<PlayerProgress>
  ) => {
    setPlayer((prev) => ({
      ...prev,
      ...updater(prev),
    }));
  };

  const handleUnlockForm = (formId: SaiyanFormId) => {
    if (player.unlockedForms.includes(formId)) return;
    const form = getFormById(formId, player.raceId, player.kaiokenMultiplier);
    const reqCheck = meetsFormPowerAndStatRequirements(player, form);
    if (!reqCheck.meetsAll) {
      soundEngine.playStrike(false);
      showTemporaryBanner(
        !reqCheck.meetsAge
          ? `Cannot unlock ${form.shortName}: after age ${AGE_TRANSFORMATION_LOCK_AGE}, transformations are sealed due to age. Reset your age in Races or Profile!`
          : `Cannot unlock ${form.shortName}: requires ${reqCheck.missingSummary}.`
      );
      return;
    }

    if (form.unlockPriorFormMastery) {
      const priorXp = player.formMastery[form.unlockPriorFormMastery.formId] ?? 0;
      if (getMasteryLevel(priorXp) < form.unlockPriorFormMastery.level) {
        soundEngine.playStrike(false);
        showTemporaryBanner(
          `Cannot unlock ${form.shortName}: requires ${form.unlockPriorFormMastery.label}.`
        );
        return;
      }
    }

    soundEngine.playTransform();
    setTransformFlashKey((k) => k + 1);
    setShakeKey((k) => k + 1);
    triggerVisualAction('TRANSFORMING', `Awakened ${form.shortName}!`, 1700);
    setPlayer((prev) => ({
      ...prev,
      unlockedForms: [...prev.unlockedForms, formId],
      activeFormId: formId,
      formMastery: {
        ...prev.formMastery,
        [formId]: Math.max(20, prev.formMastery[formId] ?? 0),
      },
      trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
        title: `Unlocked ${form.name}`,
        detail: `${formatFormMultiplier(form.multiplier)} Power Multiplier`,
        category: 'FORM',
      }),
    }));
    showTemporaryBanner(
      `Awakened ${form.name}! Combat power multiplied by ${formatFormMultiplier(form.multiplier)}.`
    );
  };

  const handleUpdateIdentity = useCallback(
    (warriorName: string, raceId: WarriorRaceId, ageYears?: number) => {
      const cleanedName = warriorName.trim() || 'Kakarot';
      const lockedAttempt = hasExistingSave && raceId !== player.raceId;
      const effectiveRaceId = hasExistingSave ? player.raceId : raceId;
      const targetRace = getRaceById(effectiveRaceId);
      const targetForms = getFormsForRace(effectiveRaceId);
      const isTargetSaiyanBlood = isSaiyanBloodlineRace(effectiveRaceId);
      const rolledBloodline = isTargetSaiyanBlood ? rollSaiyanBloodline(effectiveRaceId) : null;

      setPlayer((prev) => {
        const resolvedRaceId = hasExistingSave ? prev.raceId : effectiveRaceId;
        const resolvedRace = getRaceById(resolvedRaceId);
        const resolvedForms = getFormsForRace(resolvedRaceId);
        const isResolvedSaiyanBlood = isSaiyanBloodlineRace(resolvedRaceId);
        const raceChanged = prev.raceId !== resolvedRaceId;
        const isFreshWarrior =
          prev.totalDrillsCompleted === 0 && prev.ownedGearIds.length === 0;

        const nextSaiyanClass = isResolvedSaiyanBlood
          ? raceChanged || !prev.saiyanClass
            ? rolledBloodline?.saiyanClass
            : prev.saiyanClass
          : undefined;
        const nextLegendaryBloodline = isResolvedSaiyanBlood
          ? raceChanged
            ? Boolean(rolledBloodline?.hasLegendaryBloodline)
            : Boolean(prev.hasLegendaryBloodline)
          : false;
        const nextCanAccessSuperSaiyan = isResolvedSaiyanBlood
          ? raceChanged || typeof prev.canAccessSuperSaiyan !== 'boolean'
            ? Boolean(rolledBloodline?.canAccessSuperSaiyan)
            : prev.canAccessSuperSaiyan
          : true;
        const nextClassMeta = getSaiyanClassMeta(nextSaiyanClass);

        const unlockedSet = new Set(prev.unlockedForms);
        unlockedSet.add(resolvedRace.baseFormId);
        if (!nextLegendaryBloodline) {
          unlockedSet.delete('lssj');
          unlockedSet.delete('lssj_fp');
          unlockedSet.delete('half_lssj');
          unlockedSet.delete('half_lssj_fp');
        }
        const nextUnlocked = Array.from(unlockedSet);

        let nextActiveFormId = prev.activeFormId;
        if (raceChanged) {
          const unlockedForRace = resolvedForms.filter(
            (f) =>
              unlockedSet.has(f.id) &&
              (!f.requiresLegendaryBloodline || nextLegendaryBloodline)
          );
          nextActiveFormId =
            unlockedForRace.length > 0
              ? unlockedForRace[unlockedForRace.length - 1].id
              : resolvedRace.baseFormId;
        } else {
          const activeMeta = getFormById(nextActiveFormId, resolvedRaceId);
          if (activeMeta.requiresLegendaryBloodline && !nextLegendaryBloodline) {
            nextActiveFormId = resolvedRace.baseFormId;
          }
        }

        const nextBirthWorldYear =
          typeof ageYears === 'number' && Number.isFinite(ageYears) && ageYears >= 1
            ? prev.worldYear - Math.min(9999, Math.round(ageYears))
            : prev.birthWorldYear;

        const effectiveAgeAfterUpdate = getPlayerAge({
          worldYear: prev.worldYear,
          birthWorldYear: nextBirthWorldYear,
        });
        if (
          !prev.hasImmortality &&
          !prev.hasGodhood &&
          effectiveAgeAfterUpdate > AGE_TRANSFORMATION_LOCK_AGE
        ) {
          nextActiveFormId = resolvedRace.baseFormId;
        }

        const applyFreshClassStats = raceChanged && isFreshWarrior;
        const nextBasePL = applyFreshClassStats
          ? nextClassMeta?.startingBasePL ?? INITIAL_PLAYER_PROGRESS.basePowerLevel
          : prev.basePowerLevel;
        const nextStatBonus = nextClassMeta?.startingStatBonus ?? 0;
        const nextAlignment: WarriorAlignment =
          raceChanged && isFreshWarrior && !prev.isDead
            ? getDefaultAlignmentForRace(resolvedRaceId)
            : prev.alignment ?? getDefaultAlignmentForRace(resolvedRaceId);

        return {
          ...prev,
          warriorName: cleanedName,
          raceId: resolvedRaceId,
          alignment: nextAlignment,
          saiyanClass: nextSaiyanClass,
          hasLegendaryBloodline: nextLegendaryBloodline,
          canAccessSuperSaiyan: nextCanAccessSuperSaiyan,
          basePowerLevel: nextBasePL,
          strength: applyFreshClassStats ? 10 + nextStatBonus : prev.strength,
          kiControl: applyFreshClassStats ? 10 + nextStatBonus : prev.kiControl,
          speed: applyFreshClassStats ? 10 + nextStatBonus : prev.speed,
          endurance: applyFreshClassStats ? 10 + nextStatBonus : prev.endurance,
          birthWorldYear: nextBirthWorldYear,
          unlockedForms: nextUnlocked,
          activeFormId: nextActiveFormId,
          formMastery: {
            ...prev.formMastery,
            [resolvedRace.baseFormId]: Math.max(100, prev.formMastery[resolvedRace.baseFormId] ?? 100),
          },
        };
      });

      if (lockedAttempt) {
        showTemporaryBanner(
          'Race is permanent once a character is created — even the Dragon Balls cannot switch species.'
        );
        return;
      }

      const ageSuffix =
        typeof ageYears === 'number' ? ` · ${Math.min(9999, Math.round(ageYears))} yrs` : '';
      const bloodlineNote =
        rolledBloodline?.classMeta && player.raceId !== effectiveRaceId && targetForms.length > 0
          ? ` · ${rolledBloodline.classMeta.shortLabel}${
              rolledBloodline.hasLegendaryBloodline
                ? " + Broly's Legendary SSJ Bloodline!"
                : ''
            }`
          : '';
      showTemporaryBanner(
        `Warrior updated: ${cleanedName} (${targetRace.name}${ageSuffix}${bloodlineNote})`
      );
    },
    [hasExistingSave, player.raceId, showTemporaryBanner]
  );

  const handleUpdateAlignment = useCallback(
    (alignment: WarriorAlignment) => {
      if (player.isDead) {
        showTemporaryBanner(
          "Cannot change Soul Alignment after death — King Yemma judges your living deeds!"
        );
        return;
      }
      soundEngine.playClick();
      setPlayer((prev) => {
        if (prev.isDead) return prev;
        return {
          ...prev,
          alignment,
        };
      });
      showTemporaryBanner(
        player.hasGodhood || player.hasImmortality
          ? `Soul Alignment set to ${alignment === 'EVIL' ? 'Evil (Villain)' : 'Good (Hero)'} — with Godhood/Immortality, King Yemma cannot judge you or force you into HFIL.`
          : alignment === 'EVIL'
          ? 'Soul Alignment set to Evil (Villain): if you die, King Yemma sends you straight to HFIL.'
          : 'Soul Alignment set to Good (Hero): if you die, King Yemma allows you into Otherworld.'
      );
    },
    [player.hasGodhood, player.hasImmortality, player.isDead, showTemporaryBanner]
  );

  const handleCompleteDrill = (reward: DrillRewardPayload) => {
    if (player.isDead) {
      soundEngine.playStrike(false);
      showTemporaryBanner(
        'You are dead! You cannot train in the Gravity Chamber until after you revive.'
      );
      return;
    }
    setShakeKey((k) => k + 1);
    if (reward.weightLiftedLbs) {
      triggerVisualAction(
        'WEIGHTS',
        `Completed ${reward.weightLiftedLbs.toLocaleString()} lbs Lift`,
        2200,
        reward.weightLiftedLbs
      );
    } else if (reward.pushupsCount) {
      triggerVisualAction('PUSHUPS', `Completed ${reward.pushupsCount} Pushups`, 2200);
    } else if (reward.situpsCount) {
      triggerVisualAction('SITUPS', `Completed ${reward.situpsCount} Situps`, 2200);
    } else if (typeof reward.speedScore === 'number') {
      triggerVisualAction('SPEED', `Afterimage Speed Drill (${reward.speedScore} hits)`, 2200);
    } else if (reward.kiGain > reward.strengthGain) {
      triggerVisualAction('KI_CHARGE', 'Ki Surge Drill Complete', 2000);
    } else {
      triggerVisualAction('STRIKE', 'Gravity Spar Drill Complete', 2000);
    }
    setPlayer((prev) => {
      if (prev.isDead) return prev;
      const androidPowerBonus = prev.raceId === 'android' ? 1.12 : 1;
      const friezaStrBonus = prev.raceId === 'frieza' ? 1.15 : 1;
      const humanKiSpdBonus = prev.raceId === 'human' ? 1.15 : 1;
      const namekEndBonus = prev.raceId === 'namekian' ? 1.15 : 1;
      const isSaiyan = prev.raceId === 'saiyan';

      // Keep early 1x gains slow and scale smoothly through DBZ/DBGT/DBS tiers
      const momentumScale = computeTrainingMomentumMultiplier(prev.basePowerLevel);
      const activeGalaxy = getActiveGalaxyPlanet(prev);
      const activeKai = getActiveKaiPlanet(prev);
      const mentorMods = getActiveMentorModifiers(prev);
      const allyMods = getActiveAllyBonuses(prev);
      const potentialBonuses = getPotentialBonuses(prev);
      const worldBonus = 1 + (activeGalaxy.powerMultiplier - 1) * 0.25 + (activeKai.powerMultiplier - 1) * 0.16;

      const activeGravMultiplier = prev.customGravityMultiplier ?? 1;
      const gravityGainFactor = 0.5 + (activeGravMultiplier * 0.45);
      const isDivineOrImmortal = Boolean(prev.hasGodhood || prev.hasImmortality);
      const powerGain = isDivineOrImmortal ? 0 : Math.max(
        2,
        Math.round(
          reward.powerGain *
            androidPowerBonus *
            0.45 *
            gravityGainFactor *
            momentumScale *
            worldBonus *
            mentorMods.drillPLMultiplier *
            allyMods.plMultiplier *
            potentialBonuses.basePLMult
        )
      );
      const strengthGain = isDivineOrImmortal
        ? 0
        : Math.round(reward.strengthGain * friezaStrBonus * potentialBonuses.strEndMult);
      const kiGain = isDivineOrImmortal
        ? 0
        : Math.round(reward.kiGain * humanKiSpdBonus * potentialBonuses.kiMult);
      const speedGain = isDivineOrImmortal
        ? 0
        : Math.round(reward.speedGain * humanKiSpdBonus * potentialBonuses.speedMult);
      const enduranceGain = isDivineOrImmortal
        ? 0
        : Math.round(reward.enduranceGain * namekEndBonus * potentialBonuses.strEndMult);
      const zeniGain = Math.round(
        reward.zeniGain * androidPowerBonus * activeGalaxy.zeniMultiplier * allyMods.zeniMultiplier
      );
      const staminaCost =
        prev.hasGodhood || prev.hasImmortality
          ? 0
          : Math.max(1, Math.round(reward.staminaCost * allyMods.staminaCostMultiplier));
      const postStamina = (prev.hasGodhood || prev.hasImmortality) ? prev.stamina : Math.max(0, prev.stamina - staminaCost);
      const activeGrav = getEffectiveGravityConfig(prev);
      const strain = computeGravityStrainRisk(prev, activeGrav.multiplier, postStamina);

      if (
        !prev.isDead &&
        !prev.hasImmortality &&
        !prev.hasGodhood &&
        strain.deathRiskPct > 0 &&
        Math.random() * 100 < strain.deathRiskPct
      ) {
        return {
          ...prev,
          isDead: true,
          deathCause: 'GRAVITY',
          afterlifeEndsAt: null,
          afterlifeFallenTo: `${activeGrav.multiplier}x Gravity Training`,
          afterlifeDeathsCount: prev.afterlifeDeathsCount + 1,
          yemmaVerdict: 'PENDING',
          afterlifeLocation: 'CHECK_IN',
          snakeWayProgress: 0,
          afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING },
          stamina: prev.maxStamina,
          trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
            title: `Died in ${activeGrav.multiplier}x Gravity Training`,
            detail: 'Crushed by extreme gravity strain — sent to King Yemma’s Check-In Station',
            category: 'GRAVITY',
          }),
        };
      }

      const prevAcclimation = getGravityAcclimationPct(prev, activeGrav.multiplier);
      const acclimationGain = computeGravityAcclimationGain(prev, activeGrav.multiplier, true);
      const nextAcclimation = Math.min(100, prevAcclimation + acclimationGain);
      const nextGravityAcclimation = {
        ...(prev.gravityAcclimation ?? { 1: 100 }),
        [activeGrav.multiplier]: nextAcclimation,
      };

      const allyZenkai = isSaiyan ? getActiveAllyBonuses(prev).zenkaiBonus : 0;
      const zenkaiGain = isSaiyan
        ? Math.round(reward.zenkaiGain * 1.15) + (prevAcclimation < 100 ? 12 : 0) + allyZenkai
        : 0;

      let nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + powerGain);
      let nextZenkai = prev.zenkaiCharge + zenkaiGain;
      let nextZenkaiCount = prev.zenkaiCount;

      let nextLog = prev.trainingActivityLog;
      if (activeGrav.multiplier > 1 && prevAcclimation < 100 && nextAcclimation >= 100) {
        const nextTier = GRAVITY_TIERS.find((g) => g.multiplier > activeGrav.multiplier);
        nextLog = recordTrainingActivity(nextLog, {
          title: `Body Acclimated to ${activeGrav.multiplier}x Gravity`,
          detail: nextTier
            ? `Ready to advance to ${nextTier.multiplier}x Gravity`
            : `Mastered maximum ${MAX_GRAVITY_MULTIPLIER}x Gravity`,
          category: 'GRAVITY',
        });
      }
      if (isSaiyan && nextZenkai >= 100) {
        nextZenkai -= 100;
        nextZenkaiCount += 1;
        const zenkaiBonus = Math.round(nextBasePL * 0.08);
        nextBasePL = Math.min(MAX_POWER_LEVEL, nextBasePL + zenkaiBonus);
        showTemporaryBanner(
          `Zenkai Breakthrough! Base Power surged by +${formatPowerNumber(zenkaiBonus)}.`
        );
        nextLog = recordTrainingActivity(nextLog, {
          title: `Zenkai Breakthrough #${nextZenkaiCount}`,
          detail: `+${formatPowerNumber(zenkaiBonus)} Base PL`,
          category: 'ZENKAI',
        });
      }

      const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;
      const nextMasteryXp = Math.min(
        500,
        currentMastery +
          Math.max(
            1,
            Math.round(
              5 *
                (prev.raceId === 'half_saiyan' ? 1.2 : 1) *
                mentorMods.masteryMultiplier *
                allyMods.masteryMultiplier
            )
          )
      );
      const prevMasteryRank = getMasteryLevel(currentMastery);
      const nextMasteryRank = getMasteryLevel(nextMasteryXp);
      if (nextMasteryRank > prevMasteryRank) {
        const activeForm = getFormById(prev.activeFormId, prev.raceId, prev.kaiokenMultiplier);
        nextLog = recordTrainingActivity(nextLog, {
          title:
            nextMasteryRank >= 5
              ? `Mastered ${activeForm.name} (Max Rank)`
              : `${activeForm.shortName} Mastery Rank ${nextMasteryRank}`,
          detail: `${activeGrav.multiplier}x Gravity Drill`,
          category: 'MASTERY',
        });
      }

      const nextDrillsTotal = prev.totalDrillsCompleted + 1;
      if (prev.totalDrillsCompleted === 0) {
        nextLog = recordTrainingActivity(nextLog, {
          title: 'Completed First Dojo Drill',
          detail: `${activeGrav.multiplier}x Gravity · +${formatPowerNumber(powerGain)} PL`,
          category: 'DRILL',
        });
      } else if ([10, 25, 50, 100, 250, 500, 1000].includes(nextDrillsTotal)) {
        nextLog = recordTrainingActivity(nextLog, {
          title: `Completed ${nextDrillsTotal} Training Drills`,
          detail: `${activeGrav.multiplier}x Gravity Chamber`,
          category: 'DRILL',
        });
      }

      if (reward.weightLiftedLbs && reward.weightLiftedLbs > (prev.maxWeightLifted ?? 0)) {
        nextLog = recordTrainingActivity(nextLog, {
          title: `Lifted ${reward.weightLiftedLbs.toLocaleString()} lbs (New Record)`,
          detail: `${activeGrav.multiplier}x Gravity`,
          category: 'DRILL',
        });
      }
      if ((prev.maxPushups ?? 0) === 0 && reward.pushupsCount) {
        nextLog = recordTrainingActivity(nextLog, {
          title: 'Completed 100 Pushups Set',
          detail: `${activeGrav.multiplier}x Gravity`,
          category: 'DRILL',
        });
      }
      if ((prev.maxSitups ?? 0) === 0 && reward.situpsCount) {
        nextLog = recordTrainingActivity(nextLog, {
          title: 'Completed 100 Situps Set',
          detail: `${activeGrav.multiplier}x Gravity`,
          category: 'DRILL',
        });
      }
      if (
        reward.speedScore &&
        reward.speedScore >= 10 &&
        reward.speedScore > (prev.maxSpeedDrills ?? 0)
      ) {
        nextLog = recordTrainingActivity(nextLog, {
          title: `Speed Record: ${reward.speedScore} Afterimages`,
          detail: `${activeGrav.multiplier}x Gravity`,
          category: 'DRILL',
        });
      }

      const nextFormMastery = {
        ...prev.formMastery,
        [prev.activeFormId]: nextMasteryXp,
      };

      const ow = sanitizeOtherworldTraining(prev.otherworldTraining);
      const activeMasterId = ow.activeMasterId ?? 'north_kai';
      const masterCurr = ow.masterProgress[activeMasterId] ?? { xp: 0, drillsCompleted: 0 };
      const nextOw = isDivineOrImmortal ? {
        activeMasterId,
        masterProgress: {
          ...ow.masterProgress,
          [activeMasterId]: {
            xp: masterCurr.xp + 40,
            drillsCompleted: masterCurr.drillsCompleted + 1,
          },
        },
      } : ow;

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        strength: prev.strength + strengthGain,
        kiControl: prev.kiControl + kiGain,
        maxKi: prev.maxKi + kiGain * 2,
        speed: prev.speed + speedGain,
        endurance: prev.endurance + enduranceGain,
        stamina: postStamina,
        zeni: prev.zeni + zeniGain,
        zenkaiCharge: nextZenkai,
        zenkaiCount: nextZenkaiCount,
        gravityAcclimation: nextGravityAcclimation,
        totalDrillsCompleted: nextDrillsTotal,
        maxWeightLifted: Math.max(prev.maxWeightLifted ?? 0, reward.weightLiftedLbs ?? 0),
        maxPushups: Math.max(prev.maxPushups ?? 0, reward.pushupsCount ?? 0),
        maxSitups: Math.max(prev.maxSitups ?? 0, reward.situpsCount ?? 0),
        maxSpeedDrills: Math.max(prev.maxSpeedDrills ?? 0, reward.speedScore ?? 0),
        activeBounties: advanceBounties(prev.activeBounties, 'DRILLS', 1),
        trainingActivityLog: nextLog,
        formMastery: nextFormMastery,
        otherworldTraining: nextOw,
        powerHistory: prev.powerHistory,
      };

      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });

      return nextState;
    });
  };

  const handleSelectGravity = (gravityId: string) => {
    if (player.isDead) {
      showTemporaryBanner(
        'You are dead! Gravity Chamber controls are locked until after you revive.'
      );
      return;
    }
    const tier = GRAVITY_TIERS.find((g) => g.id === gravityId);
    if (!tier) return;
    setPlayer((prev) => {
      if (prev.isDead || !prev.unlockedGravityIds.includes(gravityId)) return prev;
      return {
        ...prev,
        activeGravityId: gravityId,
        customGravityMultiplier: tier.multiplier,
      };
    });
  };

  const handleSetCustomGravity = (multiplier: number) => {
    if (player.isDead) {
      showTemporaryBanner(
        'You are dead! Gravity Chamber controls are locked until after you revive.'
      );
      return;
    }
    setPlayer((prev) => {
      if (prev.isDead) return prev;
      const maxUnlocked = getMaxUnlockedGravity(prev);
      const clamped = Math.max(1, Math.min(maxUnlocked, Math.round(multiplier)));
      const matchingTier =
        [...GRAVITY_TIERS]
          .reverse()
          .find((g) => prev.unlockedGravityIds.includes(g.id) && clamped >= g.multiplier) ??
        GRAVITY_TIERS[0];
      return {
        ...prev,
        activeGravityId: matchingTier.id,
        customGravityMultiplier: clamped,
      };
    });
  };

  const handleBuyGravity = (gravityId: string) => {
    if (player.isDead) {
      showTemporaryBanner(
        'You are dead! You cannot calibrate new Gravity levels until after you revive.'
      );
      return;
    }
    const tier = GRAVITY_TIERS.find((g) => g.id === gravityId);
    if (!tier) return;
    const maxUnlocked = getMaxUnlockedGravity(player);
    if (player.unlockedGravityIds.includes(gravityId)) return;
    const expectedNext = getNextSequentialGravityTier(player);
    if (!expectedNext || tier.id !== expectedNext.id) {
      showTemporaryBanner(
        expectedNext
          ? `Advance sequentially! Unlock ${expectedNext.multiplier}x Gravity first.`
          : `Maximum ${MAX_GRAVITY_MULTIPLIER}x Gravity already unlocked.`
      );
      return;
    }
    const currentAcclimation = getGravityAcclimationPct(player, maxUnlocked);
    if (currentAcclimation < 100) {
      showTemporaryBanner(
        `Body is only ${currentAcclimation}% used to ${maxUnlocked}x Gravity — reach 100% acclimation before moving to ${tier.multiplier}x!`
      );
      return;
    }
    if (player.zeni < tier.costZeni || player.basePowerLevel < tier.requiredBasePL) {
      showTemporaryBanner(
        `Need ${formatPowerNumber(tier.requiredBasePL)} Base PL and ${tier.costZeni.toLocaleString()} Zeni for ${tier.multiplier}x Gravity.`
      );
      return;
    }

    soundEngine.playTransform();
    setPlayer((prev) => {
      const currMax = getMaxUnlockedGravity(prev);
      const currExpectedNext = getNextSequentialGravityTier(prev);
      if (
        prev.isDead ||
        prev.unlockedGravityIds.includes(gravityId) ||
        !currExpectedNext ||
        tier.id !== currExpectedNext.id ||
        getGravityAcclimationPct(prev, currMax) < 100 ||
        prev.zeni < tier.costZeni ||
        prev.basePowerLevel < tier.requiredBasePL
      ) {
        return prev;
      }
      return {
        ...prev,
        zeni: prev.zeni - tier.costZeni,
        unlockedGravityIds: [...prev.unlockedGravityIds, gravityId],
        activeGravityId: gravityId,
        customGravityMultiplier: tier.multiplier,
        gravityAcclimation: {
          ...(prev.gravityAcclimation ?? { 1: 100 }),
          [tier.multiplier]: 0,
        },
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Stepped Up to ${tier.multiplier}x Gravity`,
          detail: `${tier.name} · ${tier.gainBoost}x Yield (0% Body Acclimation)`,
          category: 'GRAVITY',
        }),
      };
    });
    showTemporaryBanner(
      `Advanced to ${tier.name}! Train carefully until your body gets 100% used to ${tier.multiplier}x gravity.`
    );
  };

  const handleBuyGear = (gearId: string) => {
    const item = TRAINING_GEAR.find((g) => g.id === gearId);
    if (!item) return;
    setPlayer((prev) => {
      if (prev.ownedGearIds.includes(gearId) || prev.zeni < item.costZeni) return prev;
      return {
        ...prev,
        zeni: prev.zeni - item.costZeni,
        ownedGearIds: [...prev.ownedGearIds, gearId],
        strength: prev.strength + item.bonusStrength,
        kiControl: prev.kiControl + item.bonusKiControl,
        speed: prev.speed + item.bonusSpeed,
        endurance: prev.endurance + item.bonusEndurance,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Equipped ${item.name}`,
          detail: item.statBonusLabel,
          category: 'GEAR',
        }),
      };
    });
    showTemporaryBanner(`Equipped ${item.name}!`);
  };

  const handleRestRecover = (method: RestMethod = 'MEDITATE') => {
    setIsAutoSleeping(false);
    setPlayer((prev) => {
      if (method === 'SLEEP') {
        const nextZenkai =
          prev.raceId === 'saiyan' ? Math.min(99, prev.zenkaiCharge + 6) : prev.zenkaiCharge;
        return {
          ...prev,
          stamina: prev.maxStamina,
          endurance: prev.endurance + 1,
          zenkaiCharge: nextZenkai,
          activeBounties: advanceBounties(prev.activeBounties, 'REST_OR_HARVEST', 1),
        };
      }
      const currMastery = prev.formMastery[prev.activeFormId] ?? 0;
      return {
        ...prev,
        stamina: prev.maxStamina,
        kiControl: prev.kiControl + 2,
        maxKi: prev.maxKi + 4,
        formMastery: {
          ...prev.formMastery,
          [prev.activeFormId]: Math.min(500, currMastery + 6),
        },
        activeBounties: advanceBounties(prev.activeBounties, 'REST_OR_HARVEST', 1),
      };
    });
    triggerVisualAction(
      method === 'SLEEP' ? 'SLEEP' : 'MEDITATE',
      method === 'SLEEP' ? 'Sleeping · Deep Rest' : 'Meditating · Ki Rest',
      2800
    );
    showTemporaryBanner(
      method === 'SLEEP'
        ? 'Deep Sleep Rest: Stamina 100% restored (+1 Endurance & Zenkai recovery)!'
        : 'Meditation Rest: Stamina 100% restored (+2 Ki Control & +6 Form Mastery XP)!'
    );
  };

  const handleUseSenzu = () => {
    setPlayer((prev) => {
      if (prev.senzuBeans <= 0) return prev;
      return {
        ...prev,
        senzuBeans: prev.senzuBeans - 1,
        stamina: prev.maxStamina,
      };
    });
  };

  const handleBuySenzu = () => {
    setPlayer((prev) => {
      if (prev.zeni < 300) return prev;
      return {
        ...prev,
        zeni: prev.zeni - 300,
        senzuBeans: prev.senzuBeans + 1,
      };
    });
  };

  // ----- Galaxy Map & Spaceship Travel Handlers -----
  const completeShipFlight = useCallback(
    (flightToComplete: ActiveShipFlight) => {
      if (lastCompletedFlightKeyRef.current === flightToComplete.startedAt) return;
      lastCompletedFlightKeyRef.current = flightToComplete.startedAt;
      setActiveFlight(null);

      const destination = getGalaxyPlanetById(flightToComplete.toPlanetId);
      const ship = getSpaceshipById(flightToComplete.shipId);

      soundEngine.playVictory();
      setPlayer((prev) => {
        const bonus = computeFlightTrainingBonus(
          prev,
          ship,
          destination,
          flightToComplete.distanceLy
        );
        const nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + bonus.powerGain);
        const activeGrav = getEffectiveGravityConfig(prev);
        const currAcclim = getGravityAcclimationPct(prev, activeGrav.multiplier);
        const nextGravityAcclimation =
          bonus.acclimationGain > 0 && currAcclim < 100
            ? {
                ...(prev.gravityAcclimation ?? { 1: 100 }),
                [activeGrav.multiplier]: Math.min(100, currAcclim + bonus.acclimationGain),
              }
            : prev.gravityAcclimation;

        const nextState: PlayerProgress = {
          ...prev,
          activeGalaxyPlanetId: destination.id,
          basePowerLevel: nextBasePL,
          strength: prev.strength + bonus.statGain,
          kiControl: prev.kiControl + bonus.statGain,
          maxKi: prev.maxKi + bonus.statGain * 2,
          speed: prev.speed + bonus.statGain,
          endurance: prev.endurance + bonus.statGain,
          gravityAcclimation: nextGravityAcclimation,
          spaceFlightsCompleted: (prev.spaceFlightsCompleted ?? 0) + 1,
          lightYearsTraveled: (prev.lightYearsTraveled ?? 0) + flightToComplete.distanceLy,
          trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
            title: `Landed on ${destination.name.split(' (')[0]} (${ship.name})`,
            detail: `${flightToComplete.distanceLy} LY · +${formatPowerNumber(bonus.powerGain)} Transit PL`,
            category: 'SPACE',
          }),
          powerHistory: prev.powerHistory,
        };
        nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
          year: prev.worldYear,
          basePowerLevel: nextBasePL,
          effectivePL: getEffectivePowerLevel(nextState),
        });

        const evalRes = evaluatePlanetStorylineTriggers(nextState, Date.now());
        if (evalRes.changed && evalRes.triggeredAlerts.length > 0) {
          const alert = evalRes.triggeredAlerts[0];
          showTemporaryBanner(`${alert.title} ${alert.message}`);
          return {
            ...nextState,
            planetStorylines: evalRes.nextStorylines,
            activeGalaxyPlanetId: evalRes.nextActivePlanetId,
            trainingActivityLog: recordTrainingActivity(nextState.trainingActivityLog, {
              title: alert.title,
              detail: `${alert.planetName} · ${alert.exiled ? 'Exiled until ruler defeated' : 'Storyline triggered'}`,
              category: 'REALM',
            }),
          };
        }

        const inWastes =
          destination.id === 'dbz_vegeta' && isExiledFromPlanet(nextState, 'dbz_vegeta');
        showTemporaryBanner(
          inWastes
            ? `Landed in the Wastes of Vegeta via ${ship.name} (+${formatPowerNumber(bonus.powerGain)} Flight PL).`
            : `Docked at ${destination.name.split(' (')[0]} via ${ship.name} (+${formatPowerNumber(bonus.powerGain)} Flight PL)!`
        );
        return nextState;
      });
    },
    [showTemporaryBanner]
  );

  useEffect(() => {
    if (!activeFlight) return;
    const remainingMs = Math.max(0, activeFlight.arrivalAt - Date.now());
    const timer = window.setTimeout(() => {
      completeShipFlight(activeFlight);
    }, remainingMs + 30);
    return () => window.clearTimeout(timer);
  }, [activeFlight, completeShipFlight]);

  const handleBuyOrSelectSpaceship = (shipId: SpaceshipId) => {
    if (activeFlight) return;
    const ship = getSpaceshipById(shipId);
    const owned = sanitizeOwnedSpaceships(player.ownedSpaceshipIds);
    if (owned.includes(shipId)) {
      if (player.activeSpaceshipId === shipId) return;
      setPlayer((prev) => ({
        ...prev,
        activeSpaceshipId: shipId,
      }));
      showTemporaryBanner(`Boarded ${ship.name} (${ship.speedMultiplier}x Warp).`);
      return;
    }

    if (player.basePowerLevel < ship.requiredBasePL || player.zeni < ship.costZeni) {
      showTemporaryBanner(
        `Need ${formatPowerNumber(ship.requiredBasePL)} Base PL and ${ship.costZeni.toLocaleString()} Zeni for ${ship.name}.`
      );
      return;
    }

    setPlayer((prev) => {
      const currOwned = sanitizeOwnedSpaceships(prev.ownedSpaceshipIds);
      if (currOwned.includes(shipId)) return prev;
      if (prev.basePowerLevel < ship.requiredBasePL || prev.zeni < ship.costZeni) return prev;
      return {
        ...prev,
        zeni: prev.zeni - ship.costZeni,
        ownedSpaceshipIds: [...currOwned, shipId],
        activeSpaceshipId: shipId,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Built ${ship.name}`,
          detail: `${ship.hullClass} · ${ship.speedMultiplier}x Warp`,
          category: 'SPACE',
        }),
      };
    });
    showTemporaryBanner(`Commissioned & boarded ${ship.name}!`);
  };

  const handleLaunchShipFlight = (planetId: string) => {
    if (activeFlight) return;
    const planet = getGalaxyPlanetById(planetId);
    if (isGalaxyPlanetDestroyed(player, planet.id)) {
      soundEngine.playStrike(false);
      showTemporaryBanner(
        `${planet.name.split(' (')[0]} was destroyed! Gather Namekian or Super Dragon Balls to bring it back.`
      );
      return;
    }
    const storyCfg = getPlanetStoryConfig(planet.id);
    if (isExiledFromPlanet(player, planet.id) && planet.id !== 'dbz_vegeta') {
      soundEngine.playStrike(false);
      showTemporaryBanner(
        storyCfg?.exileBanNote ??
          `You are exiled from ${planet.name}! Defeat ${planet.bossName} first.`
      );
      return;
    }
    if (player.activeGalaxyPlanetId === planet.id) return;

    const alreadyUnlocked = player.unlockedGalaxyPlanetIds.includes(planet.id);
    if (!alreadyUnlocked) {
      if (player.basePowerLevel < planet.requiredBasePL || player.zeni < planet.travelCostZeni) {
        showTemporaryBanner(
          `Need ${formatPowerNumber(planet.requiredBasePL)} Base PL and ${planet.travelCostZeni.toLocaleString()} Zeni to chart ${planet.name}.`
        );
        return;
      }

      setPlayer((prev) => {
        if (prev.unlockedGalaxyPlanetIds.includes(planet.id)) return prev;
        if (prev.basePowerLevel < planet.requiredBasePL || prev.zeni < planet.travelCostZeni) {
          return prev;
        }
        return {
          ...prev,
          zeni: prev.zeni - planet.travelCostZeni,
          unlockedGalaxyPlanetIds: [...prev.unlockedGalaxyPlanetIds, planet.id],
          trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
            title: `Charted ${planet.name}`,
            detail: `${planet.era} · ${planet.powerMultiplier}x PL Yield`,
            category: 'SPACE',
          }),
        };
      });
    }

    const fromPlanet = getActiveGalaxyPlanet(player);
    const ship = getSpaceshipById(player.activeSpaceshipId);
    const distanceLy = computeRouteDistanceLy(fromPlanet, planet);
    const durationMs = computeShipFlightDurationMs(ship, distanceLy);
    const now = Date.now();

    setActiveFlight({
      fromPlanetId: fromPlanet.id,
      toPlanetId: planet.id,
      shipId: ship.id,
      startedAt: now,
      arrivalAt: now + durationMs,
      distanceLy,
    });
    showTemporaryBanner(
      `Launched ${ship.name} toward ${planet.name.split(' (')[0]} (${distanceLy} LY · ETA ${Math.ceil(durationMs / 1000)}s).`
    );
  };

  const handleDestroyGalaxyPlanet = (planetId: string) => {
    const planet = getGalaxyPlanetById(planetId);
    if (activeFlight) {
      soundEngine.playStrike(false);
      showTemporaryBanner('Cannot destroy a planet while a ship is in hyperspace transit!');
      return;
    }
    if (!canDestroyGalaxyPlanet(planet.id)) {
      soundEngine.playStrike(false);
      showTemporaryBanner(
        `${planet.name.split(' (')[0]} is a sacred realm (Kai / Beerus / Omni-King Palace) and cannot be destroyed!`
      );
      return;
    }
    if (isGalaxyPlanetDestroyed(player, planet.id)) {
      return;
    }

    soundEngine.playKiBlast();
    soundEngine.playTransform();
    setShakeKey((k) => k + 1);

    setPlayer((prev) => {
      const currDestroyed = prev.destroyedGalaxyPlanetIds ?? [];
      if (currDestroyed.includes(planet.id)) return prev;
      const nextDestroyed = [...currDestroyed, planet.id];
      let nextUnlocked = [...prev.unlockedGalaxyPlanetIds];
      let nextActivePlanetId = prev.activeGalaxyPlanetId;

      if (nextActivePlanetId === planet.id) {
        const surviving = nextUnlocked.find((id) => !nextDestroyed.includes(id));
        if (surviving) {
          nextActivePlanetId = surviving;
        } else {
          nextActivePlanetId = 'dbz_king_kai';
          if (!nextUnlocked.includes('dbz_king_kai')) {
            nextUnlocked.push('dbz_king_kai');
          }
        }
      }

      return {
        ...prev,
        activeGalaxyPlanetId: nextActivePlanetId,
        unlockedGalaxyPlanetIds: nextUnlocked,
        destroyedGalaxyPlanetIds: nextDestroyed,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Destroyed ${planet.name.split(' (')[0]}`,
          detail: 'Obliterated into debris · Restore with Namek or Super Dragon Balls',
          category: 'SPACE',
        }),
      };
    });

    showTemporaryBanner(
      `${planet.name.split(' (')[0]} was blown up! Only Namekian or Super Dragon Balls can bring it back.`
    );
  };

  const handleTrainOnPlanet = (planet: GalaxyPlanet): { summary: string } => {
    if (isGalaxyPlanetDestroyed(player, planet.id)) {
      const msg = `${planet.name.split(' (')[0]} is destroyed! Use Namekian or Super Dragon Balls to restore it first.`;
      showTemporaryBanner(msg);
      return { summary: msg };
    }
    const exiledInWastes = planet.id === 'dbz_vegeta' && isExiledFromPlanet(player, planet.id);
    if (isExiledFromPlanet(player, planet.id) && !exiledInWastes) {
      const storyCfg = getPlanetStoryConfig(planet.id);
      const msg =
        storyCfg?.exileBanNote ??
        `You are exiled from ${planet.name} — defeat ${planet.bossName} first!`;
      showTemporaryBanner(msg);
      return { summary: msg };
    }
    const baseReward = computePlanetaryTrainingReward(player, planet);
    const reward = exiledInWastes
      ? {
          ...baseReward,
          powerGain: Math.round(baseReward.powerGain * 1.1),
          zenkaiGain: baseReward.zenkaiGain + 6,
        }
      : baseReward;
    if (player.stamina < reward.staminaCost && !player.hasGodhood && !player.hasImmortality) {
      return { summary: 'Low stamina — meditate or use a Senzu Bean first.' };
    }

    let summary = `${exiledInWastes ? 'Wastes of Vegeta' : planet.name} Drill: +${formatPowerNumber(reward.powerGain)} Base PL · +${reward.zeniGain.toLocaleString()} Zeni`;
    let discoveredBallNote: string | null = null;

    const shipRadarBonus = getSpaceshipById(player.activeSpaceshipId).radarBonusPct / 100;
    const dropRoll = Math.random();
    let dropSet: DragonType | null = null;
    if (dropRoll < planet.dragonDropBonus + shipRadarBonus) {
      if (planet.era === 'DBS' && player.superDragonBallsCollected.length < 7) {
        dropSet = 'SUPER';
      } else if (
        (planet.id === 'dbz_namek' || planet.id === 'dbz_new_namek' || planet.era === 'DBGT') &&
        player.namekDragonBallsCollected.length < 7
      ) {
        dropSet = 'NAMEK';
      } else if (!isEarthDragonBallsStone(player) && player.dragonBallsCollected.length < 7) {
        dropSet = 'EARTH';
      }
    }

    setShakeKey((k) => k + 1);
    setPlayer((prev) => {
      let nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + reward.powerGain);
      let nextZenkai = prev.zenkaiCharge + reward.zenkaiGain;
      let nextZenkaiCount = prev.zenkaiCount;
      let nextLog = prev.trainingActivityLog;

      if (prev.raceId === 'saiyan' && nextZenkai >= 100) {
        nextZenkai -= 100;
        nextZenkaiCount += 1;
        const zenkaiBonus = Math.round(nextBasePL * 0.08);
        nextBasePL = Math.min(MAX_POWER_LEVEL, nextBasePL + zenkaiBonus);
        nextLog = recordTrainingActivity(nextLog, {
          title: `Planetary Zenkai #${nextZenkaiCount}`,
          detail: `${planet.name} · +${formatPowerNumber(zenkaiBonus)} Base PL`,
          category: 'ZENKAI',
        });
      }

      let earthBalls = prev.dragonBallsCollected;
      let namekBalls = prev.namekDragonBallsCollected;
      let superBalls = prev.superDragonBallsCollected;

      if (dropSet === 'EARTH') {
        const missing = [1, 2, 3, 4, 5, 6, 7].filter((b) => !earthBalls.includes(b));
        if (missing.length > 0) {
          const picked = missing[Math.floor(Math.random() * missing.length)];
          earthBalls = [...earthBalls, picked].sort((a, b) => a - b);
          discoveredBallNote = `Found Earth ${picked}-Star Ball!`;
        }
      } else if (dropSet === 'NAMEK') {
        const missing = [1, 2, 3, 4, 5, 6, 7].filter((b) => !namekBalls.includes(b));
        if (missing.length > 0) {
          const picked = missing[Math.floor(Math.random() * missing.length)];
          namekBalls = [...namekBalls, picked].sort((a, b) => a - b);
          discoveredBallNote = `Found Namek ${picked}-Star Ball!`;
        }
      } else if (dropSet === 'SUPER') {
        const missing = [1, 2, 3, 4, 5, 6, 7].filter((b) => !superBalls.includes(b));
        if (missing.length > 0) {
          const picked = missing[Math.floor(Math.random() * missing.length)];
          superBalls = [...superBalls, picked].sort((a, b) => a - b);
          discoveredBallNote = `Found Super ${picked}-Star Ball!`;
        }
      }

      if (discoveredBallNote) {
        nextLog = recordTrainingActivity(nextLog, {
          title: discoveredBallNote,
          detail: `Discovered on ${planet.name}`,
          category: 'WISH',
        });
      }

      const isDivineOrImmortal = Boolean(prev.hasGodhood || prev.hasImmortality);
      const ow = sanitizeOtherworldTraining(prev.otherworldTraining);
      const activeMasterId = ow.activeMasterId ?? 'north_kai';
      const masterCurr = ow.masterProgress[activeMasterId] ?? { xp: 0, drillsCompleted: 0 };
      const nextOw = isDivineOrImmortal ? {
        activeMasterId,
        masterProgress: {
          ...ow.masterProgress,
          [activeMasterId]: {
            xp: masterCurr.xp + 45,
            drillsCompleted: masterCurr.drillsCompleted + 1,
          },
        },
      } : ow;

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        strength: prev.strength + reward.strengthGain,
        kiControl: prev.kiControl + reward.kiGain,
        maxKi: prev.maxKi + reward.kiGain * 2,
        speed: prev.speed + reward.speedGain,
        endurance: prev.endurance + reward.enduranceGain,
        stamina: (prev.hasGodhood || prev.hasImmortality) ? prev.stamina : Math.max(0, prev.stamina - reward.staminaCost),
        zeni: prev.zeni + reward.zeniGain,
        zenkaiCharge: nextZenkai,
        zenkaiCount: nextZenkaiCount,
        totalDrillsCompleted: prev.totalDrillsCompleted + 1,
        dragonBallsCollected: earthBalls,
        namekDragonBallsCollected: namekBalls,
        superDragonBallsCollected: superBalls,
        activeBounties: advanceBounties(prev.activeBounties, 'PLANET_OR_SPAR', 1),
        trainingActivityLog: nextLog,
        otherworldTraining: nextOw,
        powerHistory: prev.powerHistory,
      };

      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });

    if (discoveredBallNote) {
      summary = `${summary} · ${discoveredBallNote}`;
      showTemporaryBanner(summary);
    }
    return { summary };
  };

  const handleChallengePlanetBoss = (bossId: string, isRematch = false) => {
    setPendingBattleBossId(bossId);
    setPendingBattleIsRematch(isRematch);
    setActiveTab('BATTLES');
  };

  // ----- Afterlife, King Yemma & Kai Handlers -----
  const handleSelectKaiMaster = (masterId: OtherworldKaiMasterId) => {
    if (player.isDead && player.yemmaVerdict === 'PENDING') {
      showTemporaryBanner('Report to King Yemma at the Check-In Station first!');
      return;
    }
    if (player.isDead && player.yemmaVerdict === 'HFIL') {
      showTemporaryBanner(
        'Condemned to HFIL! Upper Kai mentors are off-limits until Dragon Balls resurrect you.'
      );
      return;
    }
    const master = getOtherworldKaiMaster(masterId);
    setPlayer((prev) => {
      const ow = sanitizeOtherworldTraining(prev.otherworldTraining);
      return {
        ...prev,
        otherworldTraining: {
          ...ow,
          activeMasterId: masterId,
        },
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Training with ${master.name}`,
          detail: `${master.planetName} · ${master.focusLabel}`,
          category: 'REALM',
        }),
      };
    });
    showTemporaryBanner(`Selected Kai Mentor: ${master.name} (${master.focusLabel}).`);
  };

  const handleFaceKingYemmaJudgment = () => {
    if (!player.isDead || player.yemmaVerdict !== 'PENDING') return;
    if (player.hasGodhood || player.hasImmortality) {
      soundEngine.playTransform();
      setPlayer((prev) => {
        if (!prev.isDead) return prev;
        return {
          ...prev,
          yemmaVerdict: 'OTHERWORLD',
          afterlifeLocation: 'CHECK_IN',
          afterlifeEndsAt: prev.afterlifeEndsAt ?? Date.now() + AFTERLIFE_DURATION_MS,
          snakeWayProgress: 0,
          trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
            title: 'King Yemma Cannot Judge a God / Immortal',
            detail: 'Immune to HFIL — free passage through Otherworld granted',
            category: 'REALM',
          }),
        };
      });
      showTemporaryBanner(
        'As a God or Immortal, King Yemma cannot judge you and cannot force you into HFIL — you walk Otherworld freely!'
      );
      return;
    }

    const soulAlignment: WarriorAlignment =
      player.alignment ?? getDefaultAlignmentForRace(player.raceId);
    const isEvil = soulAlignment === 'EVIL';

    if (isEvil) {
      soundEngine.playStrike(true);
    } else {
      soundEngine.playTransform();
    }

    setPlayer((prev) => {
      if (!prev.isDead || prev.yemmaVerdict !== 'PENDING') return prev;
      if (prev.hasGodhood || prev.hasImmortality) {
        return {
          ...prev,
          yemmaVerdict: 'OTHERWORLD',
          afterlifeLocation: 'CHECK_IN',
          afterlifeEndsAt: prev.afterlifeEndsAt ?? Date.now() + AFTERLIFE_DURATION_MS,
          snakeWayProgress: 0,
        };
      }
      if (isEvil) {
        return {
          ...prev,
          yemmaVerdict: 'HFIL',
          afterlifeLocation: 'HFIL',
          afterlifeEndsAt: null,
          snakeWayProgress: 0,
          trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
            title: 'King Yemma Verdict: Sent to HFIL',
            detail: 'Evil soul condemned — Dragon Balls required to return to life',
            category: 'REALM',
          }),
        };
      }
      return {
        ...prev,
        yemmaVerdict: 'OTHERWORLD',
        afterlifeLocation: 'CHECK_IN',
        afterlifeEndsAt: Date.now() + AFTERLIFE_DURATION_MS,
        snakeWayProgress: 0,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: 'King Yemma Verdict: Allowed into Otherworld',
          detail: 'Snake Way & Grand Kai Palace unlocked (30m Spirit stay)',
          category: 'REALM',
        }),
      };
    });

    showTemporaryBanner(
      isEvil
        ? 'King Yemma stamped your file: EVIL! Sent straight to HFIL — you cannot return to the living world without Dragon Balls.'
        : 'King Yemma allowed you into Otherworld! Travel Snake Way or go to Grand Kai’s Palace to train in the Training Grounds or under the Grand Kai.'
    );
  };

  const handleTravelAfterlifeZone = (
    zone: AfterlifeRealmZone,
    autoSelectMasterId?: OtherworldKaiMasterId
  ) => {
    if (!player.isDead) return;
    if (player.yemmaVerdict === 'PENDING') {
      showTemporaryBanner('Face King Yemma’s judgment at the Check-In Station first!');
      return;
    }
    if (player.yemmaVerdict === 'HFIL' && zone !== 'HFIL') {
      showTemporaryBanner(
        'Condemned to HFIL! You cannot travel upper Otherworld — gather Dragon Balls to revive.'
      );
      return;
    }
    soundEngine.playClick();
    setPlayer((prev) => {
      if (!prev.isDead || prev.yemmaVerdict !== 'OTHERWORLD') return prev;
      const ow = sanitizeOtherworldTraining(prev.otherworldTraining);
      const nextSnakeProgress =
        zone === 'SNAKE_WAY'
          ? Math.min(100, Math.max(25, (prev.snakeWayProgress ?? 0) + 25))
          : prev.snakeWayProgress ?? 0;
      const nextOw =
        autoSelectMasterId && ow.activeMasterId !== autoSelectMasterId
          ? { ...ow, activeMasterId: autoSelectMasterId }
          : ow;
      const zoneLabel =
        zone === 'SNAKE_WAY'
          ? 'Snake Way'
          : zone === 'GRAND_KAI_PALACE'
          ? "Grand Kai's Palace"
          : zone === 'TRAINING_GROUNDS'
          ? 'Otherworld Training Grounds'
          : zone === 'KAI_REALM'
          ? 'Kai Realm'
          : 'Check-In Station';
      return {
        ...prev,
        afterlifeLocation: zone,
        snakeWayProgress: nextSnakeProgress,
        otherworldTraining: nextOw,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: autoSelectMasterId === 'grand_kai'
            ? 'Training Under the Grand Kai'
            : `Traveled to ${zoneLabel}`,
          detail:
            zone === 'SNAKE_WAY'
              ? `Snake Way progress ${nextSnakeProgress}%`
              : `${zoneLabel} active in Otherworld`,
          category: 'REALM',
        }),
      };
    });

    if (autoSelectMasterId === 'grand_kai') {
      showTemporaryBanner(
        "Arrived at Grand Kai's Palace — now training under the Grand Kai!"
      );
    } else if (zone === 'SNAKE_WAY') {
      showTemporaryBanner('Traveling along Snake Way above the clouds!');
    } else if (zone === 'TRAINING_GROUNDS') {
      showTemporaryBanner("Entered the Otherworld Training Grounds at Grand Kai's Palace!");
    } else if (zone === 'GRAND_KAI_PALACE') {
      showTemporaryBanner("Arrived at Grand Kai's Palace!");
    }
  };

  const handleSelectOrUnlockKaiPlanet = (planetId: KaiPlanetId) => {
    const kaiPlanet = getKaiPlanetById(planetId);
    setPlayer((prev) => {
      if (prev.unlockedKaiPlanetIds.includes(planetId)) {
        showTemporaryBanner(`Attuned Dojo Sanctuary to ${kaiPlanet.name}.`);
        return {
          ...prev,
          activeKaiPlanetId: planetId,
        };
      }
      if (prev.basePowerLevel < kaiPlanet.requiredBasePL || prev.zeni < kaiPlanet.costZeni) {
        return prev;
      }
      showTemporaryBanner(`Unlocked ${kaiPlanet.name} (${kaiPlanet.kaiMaster})!`);
      return {
        ...prev,
        zeni: prev.zeni - kaiPlanet.costZeni,
        unlockedKaiPlanetIds: [...prev.unlockedKaiPlanetIds, planetId],
        activeKaiPlanetId: planetId,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Unlocked ${kaiPlanet.name}`,
          detail: `${kaiPlanet.kaiMaster} · ${kaiPlanet.powerMultiplier}x PL`,
          category: 'REALM',
        }),
      };
    });
  };

  const handleTrainAtAfterlifeNode = (node: AfterlifeMapNode): { summary: string } => {
    if (player.isDead && player.yemmaVerdict === 'PENDING') {
      return { summary: 'Face King Yemma at the Check-In Station before training in Afterlife.' };
    }
    if (player.isDead && player.yemmaVerdict === 'HFIL' && node.id !== 'hell_hfil') {
      return {
        summary: 'Condemned to HFIL! Upper Otherworld realms are sealed until Dragon Balls revive you.',
      };
    }

    const reward = computeAfterlifeNodeDrillReward(player, node);
    if (player.stamina < reward.staminaCost && !player.hasGodhood && !player.hasImmortality) {
      return { summary: 'Low stamina — meditate or use a Senzu Bean first.' };
    }
    const summary = `${node.name}: +${formatPowerNumber(reward.powerGain)} Base PL · +${reward.masteryGain} Mastery XP · +${reward.spiritXpGain} Spirit XP`;
    setShakeKey((k) => k + 1);

    const mappedZone: AfterlifeRealmZone =
      node.id === 'king_yemma'
        ? 'CHECK_IN'
        : node.id === 'hell_hfil'
        ? 'HFIL'
        : node.id === 'snake_way'
        ? 'SNAKE_WAY'
        : node.id === 'grand_kai_palace' || node.id === 'otherworld_tournament_grounds'
        ? 'GRAND_KAI_PALACE'
        : node.id === 'otherworld_training_grounds'
        ? 'TRAINING_GROUNDS'
        : 'KAI_REALM';

    setPlayer((prev) => {
      const ow = sanitizeOtherworldTraining(prev.otherworldTraining);
      const isHfilNode = node.id === 'hell_hfil' && prev.yemmaVerdict === 'HFIL';
      const activeId = reward.targetMasterId ?? ow.activeMasterId;
      const currMasterProg = ow.masterProgress[activeId] ?? { xp: 0, drillsCompleted: 0 };
      const nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + reward.powerGain);

      const currMastery = prev.formMastery[prev.activeFormId] ?? 0;
      const nextMastery = Math.min(500, currMastery + reward.masteryGain);
      const nextSnakeProgress =
        prev.isDead && node.id === 'snake_way'
          ? Math.min(100, (prev.snakeWayProgress ?? 0) + 34)
          : prev.snakeWayProgress ?? 0;

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        strength: prev.strength + reward.strengthGain,
        kiControl: prev.kiControl + reward.kiGain,
        maxKi: prev.maxKi + reward.kiGain * 2,
        speed: prev.speed + reward.speedGain,
        endurance: prev.endurance + reward.enduranceGain,
        stamina: (prev.hasGodhood || prev.hasImmortality) ? prev.stamina : Math.max(0, prev.stamina - reward.staminaCost),
        zeni: prev.zeni + reward.zeniGain,
        totalDrillsCompleted: prev.totalDrillsCompleted + 1,
        afterlifeLocation: prev.isDead ? mappedZone : prev.afterlifeLocation,
        snakeWayProgress: nextSnakeProgress,
        formMastery: {
          ...prev.formMastery,
          [prev.activeFormId]: nextMastery,
        },
        otherworldTraining: isHfilNode
          ? ow
          : {
              ...ow,
              masterProgress: {
                ...ow.masterProgress,
                [activeId]: {
                  xp: currMasterProg.xp + reward.spiritXpGain,
                  drillsCompleted: currMasterProg.drillsCompleted + 1,
                },
              },
            },
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Otherworld Drill: ${node.shortName}`,
          detail: `+${formatPowerNumber(reward.powerGain)} PL${isHfilNode ? ' · HFIL' : ` · +${reward.spiritXpGain} Spirit XP`}`,
          category: 'REALM',
        }),
        powerHistory: prev.powerHistory,
      };

      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });

    return { summary };
  };

  const handleToggleAfterlifeAutoTrain = () => {
    setPlayer((prev) => {
      if (prev.isDead && prev.yemmaVerdict === 'PENDING') return prev;
      const curr = prev.afterlifeTraining ?? {
        ...INITIAL_AFTERLIFE_TRAINING,
        enabled: prev.isDead,
      };
      const nextEnabled = !curr.enabled;
      return {
        ...prev,
        afterlifeTraining: {
          ...curr,
          enabled: nextEnabled,
        },
      };
    });
  };

  const handleChangeAfterlifeAutoFocus = (focus: AfterlifeAutoFocus) => {
    setPlayer((prev) => {
      const curr = prev.afterlifeTraining ?? {
        ...INITIAL_AFTERLIFE_TRAINING,
        enabled: prev.isDead,
      };
      return {
        ...prev,
        afterlifeTraining: {
          ...curr,
          focus,
        },
      };
    });
  };

  const handleSelectAfterlifeAutoNode = (nodeId: string) => {
    const node = getAfterlifeNodeById(nodeId);
    setPlayer((prev) => {
      const curr = prev.afterlifeTraining ?? {
        ...INITIAL_AFTERLIFE_TRAINING,
        enabled: prev.isDead,
      };
      return {
        ...prev,
        afterlifeTraining: {
          ...curr,
          enabled: true,
          targetNodeId: node.id,
        },
      };
    });
    showTemporaryBanner(`Afterlife Auto-Train realm set to ${node.name}!`);
  };

  const handleEnterSpiritTrial = () => {
    const isImmune = Boolean(player.hasGodhood || player.hasImmortality);
    setPlayer((prev) => {
      if (prev.isDead) return prev;
      const divineOrImmortal = Boolean(prev.hasGodhood || prev.hasImmortality);
      return {
        ...prev,
        isDead: true,
        deathCause: 'BATTLE',
        afterlifeEndsAt: divineOrImmortal ? Date.now() + AFTERLIFE_DURATION_MS : null,
        afterlifeFallenTo: divineOrImmortal
          ? 'Otherworld Visit (Divine / Immortal)'
          : 'Voluntary Spirit Trial',
        afterlifeDeathsCount: prev.afterlifeDeathsCount + 1,
        yemmaVerdict: divineOrImmortal ? 'OTHERWORLD' : 'PENDING',
        afterlifeLocation: 'CHECK_IN',
        snakeWayProgress: 0,
        afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING },
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: divineOrImmortal
            ? 'Entered Otherworld Freely'
            : 'Crossed to King Yemma Check-In',
          detail: divineOrImmortal
            ? 'Godhood/Immortality bypasses King Yemma judgment & HFIL'
            : 'Voluntary Spirit Trial · Awaiting King Yemma judgment',
          category: 'REALM',
        }),
      };
    });
    showTemporaryBanner(
      isImmune
        ? 'Entered Otherworld freely! King Yemma cannot judge a God or Immortal and cannot force you into HFIL.'
        : 'Crossed into the Check-In Station! Face King Yemma’s judgment to enter Otherworld or HFIL.'
    );
  };

  const handleLeaveAfterlifeAsDivine = () => {
    if (!player.isDead || (!player.hasGodhood && !player.hasImmortality)) return;
    soundEngine.playTransform();
    setPlayer((prev) => {
      if (!prev.isDead || (!prev.hasGodhood && !prev.hasImmortality)) return prev;
      return {
        ...prev,
        isDead: false,
        afterlifeEndsAt: null,
        afterlifeFallenTo: undefined,
        deathCause: undefined,
        yemmaVerdict: undefined,
        afterlifeLocation: undefined,
        snakeWayProgress: 0,
        afterlifeTraining: undefined,
        stamina: prev.maxStamina,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: 'Returned from Otherworld',
          detail: 'Godhood / Immortality stepped freely back into the living world',
          category: 'REALM',
        }),
      };
    });
    showTemporaryBanner('Returned to the living world freely!');
  };

  // ----- Tournament Handlers -----
  const handleAdvanceWorldYears = (years: number) => {
    if (years <= 0) return;
    setPlayer((prev) => {
      const nextWorldYear = prev.worldYear + years;
      const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear);
      if (ageEffects.ageAlertBanner) {
        showTemporaryBanner(ageEffects.ageAlertBanner);
      } else {
        showTemporaryBanner(
          `Advanced ${years} year${years > 1 ? 's' : ''} to World Year ${nextWorldYear} — World Tournament Ready!`
        );
      }
      const nextState: PlayerProgress = {
        ...prev,
        worldYear: nextWorldYear,
        birthWorldYear: ageEffects.birthWorldYear,
        strength: ageEffects.strength,
        kiControl: ageEffects.kiControl,
        speed: ageEffects.speed,
        endurance: ageEffects.endurance,
        activeFormId: ageEffects.activeFormId,
        powerHistory: prev.powerHistory,
      };
      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: nextWorldYear,
        basePowerLevel: prev.basePowerLevel,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });
  };

  const handleCompleteWorldTournament = (result: {
    won: boolean;
    entry: TournamentHistoryEntry;
    powerGain: number;
    zeniGain: number;
  }) => {
    setPlayer((prev) => {
      const nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + result.powerGain);
      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        zeni: prev.zeni + result.zeniGain,
        tournamentsEntered: prev.tournamentsEntered + 1,
        tournamentsWon: prev.tournamentsWon + (result.won ? 1 : 0),
        tournamentEdition: prev.tournamentEdition + 1,
        nextTournamentYear: prev.worldYear + TOURNAMENT_GAP_YEARS,
        tournamentHistory: [result.entry, ...prev.tournamentHistory].slice(0, 15),
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: result.won
            ? `Won World Tournament #${result.entry.edition}`
            : `World Tournament #${result.entry.edition} (${result.entry.playerPlacement})`,
          detail: `+${formatPowerNumber(result.powerGain)} PL · Next in Year ${prev.worldYear + TOURNAMENT_GAP_YEARS}`,
          category: 'BATTLE',
        }),
        powerHistory: prev.powerHistory,
      };
      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });
    showTemporaryBanner(
      result.won
        ? `Champion of the ${result.entry.edition}th World Martial Arts Tournament! Next tournament in 5 years.`
        : `Finished ${result.entry.playerPlacement} in the World Tournament. Next bracket opens in 5 years.`
    );
  };

  const handleCompleteOtherworldTournament = (result: {
    won: boolean;
    entry: OtherworldTournamentEntry;
    powerGain: number;
    zeniGain: number;
    masteryGain: number;
  }) => {
    setPlayer((prev) => {
      const nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + result.powerGain);
      const currMastery = prev.formMastery[prev.activeFormId] ?? 0;
      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        zeni: prev.zeni + result.zeniGain,
        otherworldEntered: prev.otherworldEntered + 1,
        otherworldWins: prev.otherworldWins + (result.won ? 1 : 0),
        otherworldHistory: [result.entry, ...prev.otherworldHistory].slice(0, 15),
        formMastery: {
          ...prev.formMastery,
          [prev.activeFormId]: Math.min(500, currMastery + result.masteryGain),
        },
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: result.won
            ? `Won Otherworld Tournament #${result.entry.edition}`
            : `Otherworld Tournament #${result.entry.edition} (${result.entry.playerPlacement})`,
          detail: `+${formatPowerNumber(result.powerGain)} PL · +${result.masteryGain} Mastery XP`,
          category: 'BATTLE',
        }),
        powerHistory: prev.powerHistory,
      };
      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });
    showTemporaryBanner(
      result.won
        ? 'Victory in the Otherworld Tournament! Grand Kai recognizes your spirit prowess.'
        : `Otherworld Tournament complete (${result.entry.playerPlacement}).`
    );
  };

  const handleCompleteTournamentOfPower = (result: {
    won: boolean;
    entry: TopHistoryEntry;
    powerGain: number;
    zeniGain: number;
    senzuGain: number;
  }) => {
    setPlayer((prev) => {
      const nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + result.powerGain);
      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        zeni: prev.zeni + result.zeniGain,
        senzuBeans: prev.senzuBeans + result.senzuGain,
        topEntered: prev.topEntered + 1,
        topWins: prev.topWins + (result.won ? 1 : 0),
        topHistory: [result.entry, ...prev.topHistory].slice(0, 15),
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: result.won
            ? `Won Tournament of Power #${result.entry.edition}`
            : `Tournament of Power #${result.entry.edition} (${result.entry.playerPlacement})`,
          detail: `${result.entry.eliminatedCount} Eliminations · +${formatPowerNumber(result.powerGain)} PL`,
          category: 'BATTLE',
        }),
        powerHistory: prev.powerHistory,
      };
      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });
    showTemporaryBanner(
      result.won
        ? 'Universe 7 triumphs in the Tournament of Power! Super Shenron wish glory awaits.'
        : `Tournament of Power concluded (${result.entry.playerPlacement}).`
    );
  };

  // ----- Saga Battle Handlers (including Grand Priest & Zeno) -----
  const handleBattleVictory = (
    boss: SagaBoss,
    damageDealt: number,
    isGrandPriestRematch?: boolean
  ) => {
    setTransformFlashKey((k) => k + 1);
    const defeatedZeno = Boolean(boss.isZeno || boss.id === 'grand_zeno');
    const wasGrandPriestBeforeZeno = Boolean(player.isGrandPriest) && defeatedZeno;
    const matchedStory =
      Object.values(PLANET_STORYLINES).find((s) => s.bossId === boss.id) ?? null;
    const prevMatchedStoryProgress = matchedStory
      ? getPlanetStoryProgress(player, matchedStory.planetId)
      : null;
    const wasPlanetThroneDefense =
      prevMatchedStoryProgress?.status === 'REMATCH_READY' ||
      Boolean(matchedStory && prevMatchedStoryProgress?.status === 'CONQUERED' && matchedStory.rematchDelayMs);

    setPlayer((prev) => {
      const now = Date.now();
      const nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + boss.rewardPowerBoost);
      const defeatedSet = new Set(prev.defeatedBossIds);
      defeatedSet.add(boss.id);

      const becameOrDefendedGrandPriest = Boolean(boss.isGrandPriest);
      const nextIsOmniKing = defeatedZeno ? true : Boolean(prev.isOmniKing);
      const nextZenoDefeated = defeatedZeno ? true : Boolean(prev.zenoDefeated);

      const nextIsGrandPriest = defeatedZeno
        ? false
        : becameOrDefendedGrandPriest
        ? true
        : prev.isGrandPriest;
      const nextExileEnds = defeatedZeno
        ? null
        : becameOrDefendedGrandPriest
        ? now + GRAND_PRIEST_EXILE_MS
        : prev.formerGrandPriestOtherworldEndsAt;
      const nextReadyToChallenge = defeatedZeno
        ? false
        : becameOrDefendedGrandPriest
        ? false
        : prev.formerGrandPriestReadyToChallenge;

      const nextPlanetStorylines = { ...(prev.planetStorylines ?? {}) };
      if (matchedStory) {
        const priorStory = getPlanetStoryProgress(prev, matchedStory.planetId);
        const isDefendingCrown = priorStory.status === 'REMATCH_READY';
        nextPlanetStorylines[matchedStory.planetId] = {
          status: 'CONQUERED',
          noticedAt: priorStory.noticedAt ?? now,
          conqueredAt: priorStory.conqueredAt ?? now,
          rulerTitle: matchedStory.victoryTitle,
          rematchEndsAt: matchedStory.rematchDelayMs
            ? now + matchedStory.rematchDelayMs
            : null,
          rematchReady: false,
          throneDefenses: (priorStory.throneDefenses ?? 0) + (isDefendingCrown ? 1 : 0),
        };
      }

      const activityTitle = defeatedZeno
        ? prev.isGrandPriest
          ? 'Defeated Zeno — Ascended as New Omni-King!'
          : 'Defeated Grand Zeno — Ascended as Omni-King!'
        : becameOrDefendedGrandPriest
        ? isGrandPriestRematch
          ? 'Defended Grand Priest Title!'
          : 'Ascended as New Grand Priest!'
        : matchedStory?.planetId === 'dbz_vegeta'
        ? wasPlanetThroneDefense
          ? 'Defended Crown: King of the Saiyans!'
          : 'Unseated King Vegeta — Crowned King of the Saiyans!'
        : `Defeated ${boss.name}`;

      const zeniReward = hasCapsuleTech(prev, 'scouter_mk2')
        ? Math.round(boss.rewardZeni * 1.2)
        : boss.rewardZeni;

      const activityDetail =
        defeatedZeno && prev.isGrandPriest
          ? `Original Grand Priest returned automatically · +${formatPowerNumber(boss.rewardPowerBoost)} PL`
          : matchedStory
          ? `${matchedStory.victoryTitle} · +${formatPowerNumber(boss.rewardPowerBoost)} PL · +${zeniReward.toLocaleString()} Zeni`
          : `+${formatPowerNumber(boss.rewardPowerBoost)} PL · +${zeniReward.toLocaleString()} Zeni`;

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        zeni: prev.zeni + zeniReward,
        senzuBeans: prev.senzuBeans + boss.rewardSenzu,
        totalBattlesWon: prev.totalBattlesWon + 1,
        totalDamageDealt: prev.totalDamageDealt + Math.round(damageDealt),
        defeatedBossIds: Array.from(defeatedSet),
        bossDefeatCounts: {
          ...prev.bossDefeatCounts,
          [boss.id]: (prev.bossDefeatCounts[boss.id] ?? 0) + 1,
        },
        planetStorylines: nextPlanetStorylines,
        isGrandPriest: nextIsGrandPriest,
        formerGrandPriestOtherworldEndsAt: nextExileEnds,
        formerGrandPriestReadyToChallenge: nextReadyToChallenge,
        isOmniKing: nextIsOmniKing,
        zenoDefeated: nextZenoDefeated,
        activeBounties: advanceBounties(prev.activeBounties, 'BATTLES', 1),
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: activityTitle,
          detail: activityDetail,
          category: 'BATTLE',
        }),
        powerHistory: prev.powerHistory,
      };

      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });

    if (defeatedZeno) {
      if (wasGrandPriestBeforeZeno) {
        showTemporaryBanner(
          'You defeated Grand Zeno! Zeno has fallen, you are now the New Omni-King, and the original Grand Priest has returned automatically to serve the Omni-King throne!'
        );
      } else {
        showTemporaryBanner(
          'Grand Zeno has been defeated! Zeno has fallen and you have ascended as the New Omni-King!'
        );
      }
    } else if (boss.isGrandPriest) {
      showTemporaryBanner(
        isGrandPriestRematch
          ? 'Title defended! The Former Grand Priest retreats into Otherworld for another 1 week.'
          : 'You defeated the Grand Priest and ascended as the New Grand Priest! He vanished into Otherworld for 1 week before returning to challenge you.'
      );
    } else if (matchedStory?.planetId === 'dbz_vegeta') {
      showTemporaryBanner(
        wasPlanetThroneDefense
          ? 'Throne defended! You remain King of the Saiyans — King Vegeta retreats for another 30 days.'
          : 'You defeated King Vegeta and became King of the Saiyans! Planet Vegeta exile lifted — King Vegeta will return in 30 days to challenge you for the throne.'
      );
    } else if (matchedStory) {
      showTemporaryBanner(
        `Victory over ${boss.name}! Earned title: ${matchedStory.victoryTitle} · +${formatPowerNumber(boss.rewardPowerBoost)} Base PL.`
      );
    } else {
      showTemporaryBanner(
        `Victory over ${boss.name}! +${formatPowerNumber(boss.rewardPowerBoost)} Base PL · +${boss.rewardZeni.toLocaleString()} Zeni.`
      );
    }
  };

  const handleKingVegetaDefeatPlayer = (isThroneChallenge: boolean) => {
    setShakeKey((k) => k + 1);
    const now = Date.now();
    setPlayer((prev) => {
      const nextPlanetStorylines = { ...(prev.planetStorylines ?? {}) };
      const priorVeg = getPlanetStoryProgress(prev, 'dbz_vegeta');
      nextPlanetStorylines.dbz_vegeta = {
        status: 'EXILED',
        noticedAt: priorVeg.noticedAt ?? now,
        rulerTitle: undefined,
        rematchEndsAt: null,
        rematchReady: false,
        throneDefenses: priorVeg.throneDefenses ?? 0,
        wastesExileCount: (priorVeg.wastesExileCount ?? 0) + 1,
      };

      const unlockedPlanets = prev.unlockedGalaxyPlanetIds.includes('dbz_vegeta')
        ? prev.unlockedGalaxyPlanetIds
        : [...prev.unlockedGalaxyPlanetIds, 'dbz_vegeta'];

      let nextBasePL = prev.basePowerLevel;
      let nextZenkai = prev.zenkaiCharge + (isSaiyanBloodlineRace(prev.raceId) ? 30 : 0);
      let nextZenkaiCount = prev.zenkaiCount;
      let nextLog = prev.trainingActivityLog;

      if (isSaiyanBloodlineRace(prev.raceId) && nextZenkai >= 100) {
        nextZenkai -= 100;
        nextZenkaiCount += 1;
        const zenkaiGain = Math.max(150, Math.round(nextBasePL * 0.08));
        nextBasePL = Math.min(MAX_POWER_LEVEL, nextBasePL + zenkaiGain);
        nextLog = recordTrainingActivity(nextLog, {
          title: `Wastes Survival Zenkai #${nextZenkaiCount}`,
          detail: `+${formatPowerNumber(zenkaiGain)} Base PL after surviving King Vegeta`,
          category: 'ZENKAI',
        });
      }

      nextLog = recordTrainingActivity(nextLog, {
        title: isThroneChallenge
          ? 'Thrown Out of Saiyan Palace'
          : 'Cast into the Wastes of Vegeta',
        detail: 'Survived King Vegeta’s victory — train in the Wastes of Vegeta to return!',
        category: 'BATTLE',
      });

      return {
        ...prev,
        basePowerLevel: nextBasePL,
        zenkaiCharge: nextZenkai,
        zenkaiCount: nextZenkaiCount,
        stamina: Math.max(prev.stamina, Math.round(prev.maxStamina * 0.45)),
        isDead: false,
        unlockedGalaxyPlanetIds: unlockedPlanets,
        activeGalaxyPlanetId: 'dbz_vegeta',
        planetStorylines: nextPlanetStorylines,
        trainingActivityLog: nextLog,
      };
    });

    showTemporaryBanner(
      isThroneChallenge
        ? 'King Vegeta won the challenge! You survived — he threw you out of the Saiyan Palace and back into the Wastes of Vegeta to train!'
        : 'King Vegeta defeated you and spared your life, throwing you out of the Saiyan Palace into the Wastes of Vegeta to train!'
    );
  };

  const handlePlayerDeath = (defeatedBy: string) => {
    if (player.hasGodhood || player.hasImmortality) {
      showTemporaryBanner(
        `${player.warriorName} cannot die with ${player.hasGodhood ? 'Divine Godhood' : 'Eternal Immortality'} — King Yemma cannot judge you!`
      );
      return;
    }
    setShakeKey((k) => k + 1);
    setPlayer((prev) => {
      if (prev.hasGodhood || prev.hasImmortality) return prev;
      return {
        ...prev,
        isDead: true,
        deathCause: 'BATTLE',
        afterlifeEndsAt: null,
        afterlifeFallenTo: defeatedBy,
        afterlifeDeathsCount: prev.afterlifeDeathsCount + 1,
        yemmaVerdict: 'PENDING',
        afterlifeLocation: 'CHECK_IN',
        snakeWayProgress: 0,
        afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING },
        stamina: prev.maxStamina,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Fell in Battle vs ${defeatedBy}`,
          detail: 'Arrived at King Yemma’s Check-In Station for judgment',
          category: 'REALM',
        }),
      };
    });
    showTemporaryBanner(
      `Defeated by ${defeatedBy}! Report to King Yemma’s Check-In Station in Otherworld to receive his judgment.`
    );
  };

  // ----- Signature Techniques, Time Chamber & Milestones Handlers -----
  const handleLearnTechnique = (techId: KiTechniqueId) => {
    const tech = getTechniqueById(techId);
    if (!tech) return;
    setPlayer((prev) => {
      const learned = sanitizeLearnedTechniques(prev.learnedTechniques);
      if (learned.includes(techId)) return prev;
      if (prev.basePowerLevel < tech.requiredBasePL || prev.zeni < tech.costZeni) return prev;
      if (tech.requiresGodhood && !prev.hasGodhood) return prev;

      const nextLearned = [...learned, techId];
      const equipped = sanitizeEquippedTechniques(prev.equippedTechniques, learned);
      const nextEquipped =
        equipped.length < MAX_EQUIPPED_TECHNIQUES ? [...equipped, techId] : equipped;
      const ranks = sanitizeTechniqueRanks(prev.techniqueRanks, nextLearned);

      return {
        ...prev,
        zeni: prev.zeni - tech.costZeni,
        learnedTechniques: nextLearned,
        equippedTechniques: nextEquipped,
        techniqueRanks: ranks,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Learned ${tech.name}`,
          detail: `${tech.origin} · ${nextEquipped.includes(techId) ? 'Equipped to Loadout' : 'Added to Arsenal'}`,
          category: 'TECHNIQUE',
        }),
      };
    });
    showTemporaryBanner(`Mastered ${tech.name}!`);
  };

  const handleUpgradeTechnique = (techId: KiTechniqueId) => {
    const tech = getTechniqueById(techId);
    if (!tech) return;
    setPlayer((prev) => {
      const learned = sanitizeLearnedTechniques(prev.learnedTechniques);
      if (!learned.includes(techId)) return prev;
      const ranks = sanitizeTechniqueRanks(prev.techniqueRanks, learned);
      const currRank = getTechniqueRank(ranks, techId);
      if (currRank >= MAX_TECHNIQUE_RANK) return prev;
      const cost = getTechniqueUpgradeCost(tech, currRank);
      if (prev.zeni < cost) return prev;

      const nextRank = currRank + 1;
      return {
        ...prev,
        zeni: prev.zeni - cost,
        techniqueRanks: {
          ...ranks,
          [techId]: nextRank,
        },
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `${tech.name} Upgraded to Lv ${nextRank}`,
          detail: `Power scale boosted for Saga Battles`,
          category: 'TECHNIQUE',
        }),
      };
    });
    showTemporaryBanner(`${tech.name} rank increased!`);
  };

  const handleToggleEquipTechnique = (techId: KiTechniqueId) => {
    setPlayer((prev) => {
      const learned = sanitizeLearnedTechniques(prev.learnedTechniques);
      if (!learned.includes(techId)) return prev;
      const equipped = sanitizeEquippedTechniques(prev.equippedTechniques, learned);
      if (equipped.includes(techId)) {
        if (equipped.length <= 1) return prev;
        return {
          ...prev,
          equippedTechniques: equipped.filter((id) => id !== techId),
        };
      }
      if (equipped.length >= MAX_EQUIPPED_TECHNIQUES) return prev;
      return {
        ...prev,
        equippedTechniques: [...equipped, techId],
      };
    });
  };

  const chamberYieldPreview = useMemo(() => {
    const grav = getEffectiveGravityConfig(player);
    const gearMult = player.ownedGearIds.reduce((acc, gid) => {
      const g = TRAINING_GEAR.find((item) => item.id === gid);
      return acc + (g ? g.gainMultiplierBonus : 0);
    }, 1);
    const momentum = computeTrainingMomentumMultiplier(
      player.basePowerLevel,
      player.divineRank,
      player.hasGodhood
    );
    const powerGain = Math.max(
      240,
      Math.round(
        Math.max(120, player.basePowerLevel * 0.045) *
          Math.max(1, grav.gainBoost * 0.35) *
          Math.min(5, gearMult) *
          momentum
      )
    );
    const statGainEach = Math.max(8, Math.round(14 * Math.sqrt(grav.multiplier) * momentum));
    const masteryGain = 18;
    const staminaCost = Math.min(player.maxStamina, 55);
    const zeniCost = Math.min(25000, 350 + (player.timeChamberVisits ?? 0) * 450);
    return { powerGain, statGainEach, masteryGain, staminaCost, zeniCost };
  }, [player]);

  const handleEnterTimeChamber = (): { summary: string } => {
    const now = Date.now();
    if (player.timeChamberCooldownUntil && player.timeChamberCooldownUntil > now) {
      return { summary: 'Hyperbolic Time Chamber door is cooling down — recover briefly.' };
    }
    if (player.stamina < chamberYieldPreview.staminaCost && !player.hasGodhood && !player.hasImmortality) {
      return { summary: 'Low stamina — meditate or eat a Senzu Bean before entering the Chamber.' };
    }
    if (player.zeni < chamberYieldPreview.zeniCost) {
      return { summary: `Need ${chamberYieldPreview.zeniCost.toLocaleString()} Zeni for supplies.` };
    }

    const preview = chamberYieldPreview;
    setTransformFlashKey((k) => k + 1);
    triggerVisualAction('GRAVITY', 'Hyperbolic Time Chamber Training', 2400);
    setPlayer((prev) => {
      const nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + preview.powerGain);
      const nextWorldYear = prev.worldYear + 1;
      const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear);
      const nextStreak = (prev.timeChamberStreak ?? 0) + 1;
      const hitCooldown = nextStreak >= 2;
      const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        strength: prev.strength + preview.statGainEach,
        kiControl: prev.kiControl + preview.statGainEach,
        maxKi: prev.maxKi + preview.statGainEach * 2,
        speed: prev.speed + preview.statGainEach,
        endurance: prev.endurance + preview.statGainEach,
        stamina: (prev.hasGodhood || prev.hasImmortality) ? prev.stamina : Math.max(0, prev.stamina - preview.staminaCost),
        zeni: prev.zeni - preview.zeniCost,
        worldYear: nextWorldYear,
        birthWorldYear: ageEffects.birthWorldYear,
        formMastery: {
          ...prev.formMastery,
          [prev.activeFormId]: Math.min(500, currentMastery + preview.masteryGain),
        },
        timeChamberVisits: (prev.timeChamberVisits ?? 0) + 1,
        timeChamberStreak: hitCooldown ? 0 : nextStreak,
        timeChamberCooldownUntil: hitCooldown ? now + 90_000 : null,
        totalDrillsCompleted: prev.totalDrillsCompleted + 1,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Time Chamber Year #${(prev.timeChamberVisits ?? 0) + 1}`,
          detail: `+${formatPowerNumber(preview.powerGain)} PL · +${preview.statGainEach} All Stats · +1 Age`,
          category: 'CHAMBER',
        }),
        powerHistory: prev.powerHistory,
      };
      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: nextWorldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });

    const summary = `Trained 1 Year in the Hyperbolic Time Chamber: +${formatPowerNumber(
      preview.powerGain
    )} Base PL · +${preview.statGainEach} All Stats · +${preview.masteryGain}% Mastery`;
    showTemporaryBanner(summary);
    return { summary };
  };

  const handleClaimMilestone = (milestoneId: string) => {
    const milestone = WARRIOR_MILESTONES.find((m) => m.id === milestoneId);
    if (!milestone) return;
    setPlayer((prev) => {
      const claimed = sanitizeClaimedMilestones(prev.claimedMilestoneIds);
      if (claimed.includes(milestoneId)) return prev;
      if (!milestone.evaluate(prev).completed) return prev;

      const nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + milestone.rewardBasePL);
      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        zeni: prev.zeni + milestone.rewardZeni,
        senzuBeans: prev.senzuBeans + milestone.rewardSenzu,
        claimedMilestoneIds: [...claimed, milestoneId],
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Milestone Claimed: ${milestone.title}`,
          detail: `+${formatPowerNumber(milestone.rewardBasePL)} PL · +${milestone.rewardZeni.toLocaleString()} Zeni`,
          category: 'DRILL',
        }),
        powerHistory: prev.powerHistory,
      };
      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });
    showTemporaryBanner(
      `Milestone "${milestone.title}" claimed: +${formatPowerNumber(milestone.rewardBasePL)} PL & +${milestone.rewardZeni.toLocaleString()} Zeni!`
    );
  };

  const handleUnlockOrSelectMentor = (mentorId: LivingMentorId) => {
    const mentor = getLivingMentorById(mentorId);
    if (!mentor) return;
    const alreadyUnlocked = sanitizeUnlockedMentors(player.unlockedMentorIds).includes(mentorId);

    if (!alreadyUnlocked) {
      if (player.basePowerLevel < mentor.requiredBasePL) {
        showTemporaryBanner(
          `Need ${formatPowerNumber(mentor.requiredBasePL)} Base PL to train under ${mentor.name}.`
        );
        return;
      }
      if (player.zeni < mentor.unlockCostZeni) {
        showTemporaryBanner(
          `Need ${mentor.unlockCostZeni.toLocaleString()} Zeni to recruit ${mentor.name}.`
        );
        return;
      }
    }

    setPlayer((prev) => {
      const unlocked = sanitizeUnlockedMentors(prev.unlockedMentorIds);
      if (unlocked.includes(mentorId)) {
        if (prev.activeMentorId === mentorId) return prev;
        return {
          ...prev,
          activeMentorId: mentorId,
          trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
            title: `Active Mentor: ${mentor.name}`,
            detail: mentor.passiveSummary,
            category: 'MENTOR',
          }),
        };
      }
      if (prev.basePowerLevel < mentor.requiredBasePL || prev.zeni < mentor.unlockCostZeni) {
        return prev;
      }
      const nextUnlocked = [...unlocked, mentorId];
      const nextBonds = sanitizeMentorBonds(
        { ...(prev.mentorBondLevels ?? {}), [mentorId]: 1 },
        nextUnlocked
      );
      return {
        ...prev,
        zeni: prev.zeni - mentor.unlockCostZeni,
        unlockedMentorIds: nextUnlocked,
        mentorBondLevels: nextBonds,
        activeMentorId: mentorId,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Recruited Mentor: ${mentor.name}`,
          detail: `${mentor.location} · ${mentor.title}`,
          category: 'MENTOR',
        }),
      };
    });

    showTemporaryBanner(
      alreadyUnlocked
        ? `Now training under ${mentor.name} (${mentor.location}).`
        : `Recruited ${mentor.name} as your Martial Arts Mentor!`
    );
  };

  const handleSparWithMentor = (): { summary: string } => {
    const mentor = getLivingMentorById(player.activeMentorId);
    if (!mentor) {
      return { summary: 'Select an active Mentor before sparring.' };
    }
    if (player.stamina < 24 && !player.hasGodhood && !player.hasImmortality) {
      return { summary: 'Low stamina — meditate or eat a Senzu Bean before sparring.' };
    }

    const momentum = computeTrainingMomentumMultiplier(
      player.basePowerLevel,
      player.divineRank,
      player.hasGodhood
    );
    const currBond = getMentorBondLevel(player.mentorBondLevels, mentor.id);
    const nextBond = Math.min(MAX_MENTOR_BOND_LEVEL, currBond + 1);
    const plGain = Math.max(
      20,
      Math.round((42 + mentor.drillPLBonusPct * 1.5) * momentum * (1 + currBond * 0.22))
    );
    const statGain = Math.max(2, Math.round(2 + currBond + mentor.drillPLBonusPct / 20));
    const masteryGain = Math.max(4, Math.round(8 * (1 + mentor.masteryBonusPct / 100)));

    setShakeKey((k) => k + 1);
    triggerVisualAction('STRIKE', `Sparring · ${mentor.name}`, 2400);
    setPlayer((prev) => {
      if ((prev.stamina < 24 && !prev.hasGodhood && !prev.hasImmortality) || prev.activeMentorId !== mentor.id) return prev;
      const unlocked = sanitizeUnlockedMentors(prev.unlockedMentorIds);
      const nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + plGain);
      const nextBonds = sanitizeMentorBonds(
        { ...(prev.mentorBondLevels ?? {}), [mentor.id]: nextBond },
        unlocked
      );
      const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;
      const strAdd = mentor.specialtyStat === 'strength' || mentor.specialtyStat === 'all' ? statGain : 1;
      const kiAdd = mentor.specialtyStat === 'kiControl' || mentor.specialtyStat === 'all' ? statGain : 1;
      const spdAdd = mentor.specialtyStat === 'speed' || mentor.specialtyStat === 'all' ? statGain : 1;
      const endAdd = mentor.specialtyStat === 'endurance' || mentor.specialtyStat === 'all' ? statGain : 1;

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        strength: prev.strength + strAdd,
        kiControl: prev.kiControl + kiAdd,
        maxKi: prev.maxKi + kiAdd * 2,
        speed: prev.speed + spdAdd,
        endurance: prev.endurance + endAdd,
        stamina: (prev.hasGodhood || prev.hasImmortality) ? prev.stamina : Math.max(0, prev.stamina - 24),
        mentorBondLevels: nextBonds,
        formMastery: {
          ...prev.formMastery,
          [prev.activeFormId]: Math.min(500, currentMastery + masteryGain),
        },
        totalDrillsCompleted: prev.totalDrillsCompleted + 1,
        activeBounties: advanceBounties(prev.activeBounties, 'PLANET_OR_SPAR', 1),
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title:
            nextBond > currBond
              ? `Sparred with ${mentor.name} (Bond Lv ${nextBond}!)`
              : `Sparred with ${mentor.name}`,
          detail: `+${formatPowerNumber(plGain)} PL · +${statGain} ${mentor.specialtyStat.toUpperCase()}`,
          category: 'MENTOR',
        }),
        powerHistory: prev.powerHistory,
      };
      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });

    const bondNotice = nextBond > currBond ? ` · Bond Lv ${nextBond} reached!` : ' · Bond Maxed!';
    const summary = `${mentor.name}: ${mentor.sparQuote} (+${formatPowerNumber(plGain)} PL · +${statGain} Mastery/Stats${bondNotice})`;
    showTemporaryBanner(`Sparred with ${mentor.name}: +${formatPowerNumber(plGain)} PL${bondNotice}`);
    return { summary };
  };

  const handleActivateFusion = (mode: FusionModeId): { summary: string } => {
    const cfg = FUSION_MODES.find((f) => f.id === mode);
    if (!cfg) return { summary: 'Unknown Fusion technique.' };
    const now = Date.now();
    if (getActiveFusionConfig(player, now)) {
      return { summary: 'A Fusion surge is already active!' };
    }
    if (player.fusionCooldownUntil && player.fusionCooldownUntil > now) {
      return { summary: 'Fusion energy is still cooling down.' };
    }
    if (player.basePowerLevel < cfg.requiredBasePL) {
      return {
        summary: `Need ${formatPowerNumber(cfg.requiredBasePL)} Base PL for ${cfg.name}.`,
      };
    }
    if (player.zeni < cfg.costZeni) {
      return { summary: `Need ${cfg.costZeni.toLocaleString()} Zeni for ${cfg.name}.` };
    }

    setTransformFlashKey((k) => k + 1);
    triggerVisualAction('TRANSFORMING', `Fusion · ${cfg.name}`, 1800);
    setPlayer((prev) => {
      if (getActiveFusionConfig(prev, now)) return prev;
      if (prev.fusionCooldownUntil && prev.fusionCooldownUntil > now) return prev;
      if (prev.basePowerLevel < cfg.requiredBasePL || prev.zeni < cfg.costZeni) return prev;

      const nextState: PlayerProgress = {
        ...prev,
        zeni: prev.zeni - cfg.costZeni,
        activeFusionMode: cfg.id,
        fusionEndsAt: now + cfg.durationMs,
        fusionCooldownUntil: now + cfg.durationMs + cfg.cooldownMs,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Activated ${cfg.name}`,
          detail: `${cfg.multiplier}x Combat Power for ${Math.round(cfg.durationMs / 1000)}s`,
          category: 'FUSION',
        }),
        powerHistory: prev.powerHistory,
      };
      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: prev.basePowerLevel,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });

    const summary = `${cfg.name} activated! Combat Power multiplied by ${cfg.multiplier}x for ${Math.round(cfg.durationMs / 1000)}s.`;
    showTemporaryBanner(summary);
    return { summary };
  };

  const handleBuyCapsuleTech = (techId: CapsuleTechId) => {
    const tech = CAPSULE_TECH_UPGRADES.find((t) => t.id === techId);
    if (!tech) return;
    if (hasCapsuleTech(player, techId)) return;
    if (player.basePowerLevel < tech.requiredBasePL || player.zeni < tech.costZeni) {
      showTemporaryBanner(
        `Need ${formatPowerNumber(tech.requiredBasePL)} Base PL and ${tech.costZeni.toLocaleString()} Zeni for ${tech.name}.`
      );
      return;
    }

    setPlayer((prev) => {
      if (hasCapsuleTech(prev, techId)) return prev;
      if (prev.basePowerLevel < tech.requiredBasePL || prev.zeni < tech.costZeni) return prev;
      const nextOwned = [...sanitizeCapsuleTechIds(prev.ownedCapsuleTechIds), tech.id];
      const staminaAdd = tech.id === 'med_pod' ? 30 : 0;
      const kiAdd = tech.id === 'ki_capacitor' ? 250 : 0;

      return {
        ...prev,
        zeni: prev.zeni - tech.costZeni,
        ownedCapsuleTechIds: nextOwned,
        maxStamina: prev.maxStamina + staminaAdd,
        stamina: prev.stamina + staminaAdd,
        maxKi: prev.maxKi + kiAdd,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Installed ${tech.name}`,
          detail: tech.effectSummary,
          category: 'GEAR',
        }),
      };
    });

    showTemporaryBanner(`Installed Capsule Corp Upgrade: ${tech.name}!`);
  };

  const handleUnlockOrSelectAlly = (allyId: AllyId) => {
    const ally = getAllyById(allyId);
    if (!ally) return;
    const unlocked = sanitizeUnlockedAllies(player.unlockedAllyIds);
    const alreadyUnlocked = unlocked.includes(allyId);

    if (!alreadyUnlocked) {
      if (player.basePowerLevel < ally.requiredBasePL) {
        showTemporaryBanner(
          `Need ${formatPowerNumber(ally.requiredBasePL)} Base PL to recruit ${ally.name}.`
        );
        return;
      }
      if (player.zeni < ally.costZeni) {
        showTemporaryBanner(
          `Need ${ally.costZeni.toLocaleString()} Zeni to recruit ${ally.name}.`
        );
        return;
      }
    }

    setPlayer((prev) => {
      const prevUnlocked = sanitizeUnlockedAllies(prev.unlockedAllyIds);
      const isOwned = prevUnlocked.includes(allyId);
      if (!isOwned && (prev.basePowerLevel < ally.requiredBasePL || prev.zeni < ally.costZeni)) {
        return prev;
      }
      return {
        ...prev,
        zeni: isOwned ? prev.zeni : prev.zeni - ally.costZeni,
        unlockedAllyIds: isOwned ? prevUnlocked : [...prevUnlocked, allyId],
        activeAllyId: allyId,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: isOwned
            ? `Assigned Tag-Team Partner: ${ally.name}`
            : `Recruited Z-Fighter Ally: ${ally.name}`,
          detail: `${ally.assistName} · ${ally.passiveSummary}`,
          category: 'ALLY',
        }),
      };
    });

    showTemporaryBanner(
      alreadyUnlocked
        ? `Assigned ${ally.name} as your Tag-Team Battle Partner!`
        : `Recruited ${ally.name}! Tag-Team Assist ready in Saga Battles.`
    );
  };

  const handlePlantOrHarvestSenzu = () => {
    const now = Date.now();
    const garden = getSenzuGardenConfig(player.senzuGardenLevel);
    const readyAt = player.senzuHarvestReadyAt ?? null;

    if (typeof readyAt === 'number' && readyAt > now) {
      showTemporaryBanner('Senzu Pods are still growing in Korin’s Greenhouse.');
      return;
    }

    if (typeof readyAt === 'number' && readyAt <= now) {
      setPlayer((prev) => {
        const g = getSenzuGardenConfig(prev.senzuGardenLevel);
        return {
          ...prev,
          senzuBeans: prev.senzuBeans + g.beansPerHarvest,
          senzuHarvestReadyAt: null,
          activeBounties: advanceBounties(prev.activeBounties, 'REST_OR_HARVEST', 1),
          trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
            title: `Harvested +${g.beansPerHarvest} Senzu Bean${g.beansPerHarvest > 1 ? 's' : ''}`,
            detail: `Korin’s Greenhouse Lv ${g.level}`,
            category: 'DRILL',
          }),
        };
      });
      showTemporaryBanner(
        `Harvested +${garden.beansPerHarvest} fresh Senzu Bean${garden.beansPerHarvest > 1 ? 's' : ''} from Korin’s Greenhouse!`
      );
      return;
    }

    setPlayer((prev) => {
      const g = getSenzuGardenConfig(prev.senzuGardenLevel);
      return {
        ...prev,
        senzuHarvestReadyAt: now + g.growthDurationMs,
      };
    });
    showTemporaryBanner(
      `Planted Senzu Batch (Lv ${garden.level}) — ready to harvest in ${Math.round(
        garden.growthDurationMs / 1000
      )}s.`
    );
  };

  const handleUpgradeSenzuGarden = () => {
    const currLv = getSenzuGardenConfig(player.senzuGardenLevel).level;
    if (currLv >= MAX_SENZU_GARDEN_LEVEL) return;
    const nextCfg = getSenzuGardenConfig(currLv + 1);
    if (player.basePowerLevel < nextCfg.requiredBasePL || player.zeni < nextCfg.upgradeCostZeni) {
      showTemporaryBanner(
        `Need ${formatPowerNumber(nextCfg.requiredBasePL)} Base PL and ${nextCfg.upgradeCostZeni.toLocaleString()} Zeni for Greenhouse Lv ${nextCfg.level}.`
      );
      return;
    }

    setPlayer((prev) => {
      const lv = getSenzuGardenConfig(prev.senzuGardenLevel).level;
      if (lv >= MAX_SENZU_GARDEN_LEVEL) return prev;
      const target = getSenzuGardenConfig(lv + 1);
      if (prev.basePowerLevel < target.requiredBasePL || prev.zeni < target.upgradeCostZeni) {
        return prev;
      }
      return {
        ...prev,
        zeni: prev.zeni - target.upgradeCostZeni,
        senzuGardenLevel: target.level,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Upgraded Senzu Greenhouse to Lv ${target.level}`,
          detail: `+${target.beansPerHarvest} Beans per ${Math.round(target.growthDurationMs / 1000)}s cycle`,
          category: 'GEAR',
        }),
      };
    });
    showTemporaryBanner(
      `Korin’s Greenhouse upgraded to Lv ${nextCfg.level} (+${nextCfg.beansPerHarvest} Senzu per harvest)!`
    );
  };

  const handleUpgradePotential = (upgradeId: PotentialUpgradeId) => {
    const meta = POTENTIAL_UPGRADES.find((u) => u.id === upgradeId);
    if (!meta) return;
    const levels = sanitizePotentialUpgrades(player.potentialUpgrades);
    const currLv = levels[upgradeId];
    if (currLv >= MAX_POTENTIAL_LEVEL) return;
    const { costZeni, requiredBasePL } = getPotentialUpgradeCost(meta, currLv);
    if (player.basePowerLevel < requiredBasePL || player.zeni < costZeni) {
      showTemporaryBanner(
        `Need ${formatPowerNumber(requiredBasePL)} Base PL and ${costZeni.toLocaleString()} Zeni for ${meta.name} Lv ${currLv + 1}.`
      );
      return;
    }

    setTransformFlashKey((k) => k + 1);
    setPlayer((prev) => {
      const prevLevels = sanitizePotentialUpgrades(prev.potentialUpgrades);
      const lv = prevLevels[upgradeId];
      if (lv >= MAX_POTENTIAL_LEVEL) return prev;
      const cost = getPotentialUpgradeCost(meta, lv);
      if (prev.basePowerLevel < cost.requiredBasePL || prev.zeni < cost.costZeni) return prev;
      const nextLv = lv + 1;
      const maxKiAdd = upgradeId === 'ki_compression' ? 120 : 0;
      return {
        ...prev,
        zeni: prev.zeni - cost.costZeni,
        maxKi: prev.maxKi + maxKiAdd,
        potentialUpgrades: {
          ...prevLevels,
          [upgradeId]: nextLv,
        },
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `${meta.name} Lv ${nextLv}`,
          detail: meta.effectLabel,
          category: 'MASTERY',
        }),
      };
    });
    showTemporaryBanner(`Awakened ${meta.name} to Lv ${currLv + 1}!`);
  };

  const handleClaimBounty = (bountyId: string) => {
    const bounties = sanitizeBounties(player.activeBounties, player.basePowerLevel);
    const target = bounties.find((b) => b.id === bountyId);
    if (!target || target.claimed || target.progress < target.target) return;

    setTransformFlashKey((k) => k + 1);
    setPlayer((prev) => {
      const prevBounties = sanitizeBounties(prev.activeBounties, prev.basePowerLevel);
      const found = prevBounties.find((b) => b.id === bountyId);
      if (!found || found.claimed || found.progress < found.target) return prev;
      const nextBasePL = Math.min(MAX_POWER_LEVEL, prev.basePowerLevel + found.rewardBasePL);
      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        zeni: prev.zeni + found.rewardZeni,
        senzuBeans: prev.senzuBeans + found.rewardSenzu,
        bountiesCompletedCount: (prev.bountiesCompletedCount ?? 0) + 1,
        activeBounties: prevBounties.map((b) =>
          b.id === bountyId ? { ...b, claimed: true } : b
        ),
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Completed Bounty: ${found.title}`,
          detail: `+${found.rewardZeni.toLocaleString()} Z · +${formatPowerNumber(found.rewardBasePL)} PL`,
          category: 'BOUNTY',
        }),
        powerHistory: prev.powerHistory,
      };
      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });
    showTemporaryBanner(
      `Bounty Claimed! +${target.rewardZeni.toLocaleString()} Zeni · +${formatPowerNumber(
        target.rewardBasePL
      )} Base PL${target.rewardSenzu > 0 ? ` · +${target.rewardSenzu} Senzu` : ''}!`
    );
  };

  const handleRefreshBounties = () => {
    const currBounties = sanitizeBounties(player.activeBounties, player.basePowerLevel);
    const allClaimed = currBounties.every((b) => b.claimed);
    const cost = allClaimed ? 0 : 1500;
    if (player.zeni < cost) {
      showTemporaryBanner(`Need ${cost.toLocaleString()} Zeni to reroll active bounties.`);
      return;
    }

    setPlayer((prev) => {
      const prevBounties = sanitizeBounties(prev.activeBounties, prev.basePowerLevel);
      const free = prevBounties.every((b) => b.claimed);
      const fee = free ? 0 : 1500;
      if (prev.zeni < fee) return prev;
      return {
        ...prev,
        zeni: prev.zeni - fee,
        activeBounties: generateWarriorBounties(prev.basePowerLevel),
      };
    });
    showTemporaryBanner('Issued 3 new Warrior Bounties!');
  };

  const handleGrandPriestRematchLoss = () => {
    if (player.hasGodhood || player.hasImmortality) return;
    setShakeKey((k) => k + 1);
    setPlayer((prev) => {
      if (prev.hasGodhood || prev.hasImmortality) return prev;
      return {
        ...prev,
        isGrandPriest: false,
        formerGrandPriestOtherworldEndsAt: null,
        formerGrandPriestReadyToChallenge: false,
        isDead: true,
        deathCause: 'BATTLE',
        afterlifeEndsAt: null,
        afterlifeFallenTo: 'Former Grand Priest',
        afterlifeDeathsCount: prev.afterlifeDeathsCount + 1,
        yemmaVerdict: 'PENDING',
        afterlifeLocation: 'CHECK_IN',
        snakeWayProgress: 0,
        afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING },
        stamina: prev.maxStamina,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: 'Lost Grand Priest Title',
          detail: 'Sent to King Yemma’s Check-In Station for judgment!',
          category: 'BATTLE',
        }),
      };
    });
    showTemporaryBanner(
      'The Former Grand Priest defeated you and reclaimed his throne! Visit King Yemma in Otherworld for his judgment.'
    );
  };

  // ----- Dragon Ball Handlers -----
  const handleSearchDragonBalls = (dragonType: DragonType): { summary: string } => {
    if (dragonType === 'EARTH' && isEarthDragonBallsStone(player)) {
      return { summary: 'Earth Dragon Balls are turned to stone — wait or use Namek / Super sets.' };
    }
    const curr =
      dragonType === 'EARTH'
        ? player.dragonBallsCollected
        : dragonType === 'NAMEK'
        ? player.namekDragonBallsCollected
        : player.superDragonBallsCollected;

    if (curr.length >= 7) {
      return { summary: 'All 7 Dragon Balls in this set are already gathered!' };
    }
    if (player.stamina < 12 && !player.hasGodhood && !player.hasImmortality) {
      return { summary: 'Low stamina — meditate or use a Senzu Bean before radar sweeps.' };
    }

    const missing = [1, 2, 3, 4, 5, 6, 7].filter((n) => !curr.includes(n));
    const foundBall = missing[Math.floor(Math.random() * missing.length)];
    const updated = [...curr, foundBall].sort((a, b) => a - b);
    const label =
      dragonType === 'EARTH'
        ? 'Earth Dragon Ball'
        : dragonType === 'NAMEK'
        ? 'Namekian Dragon Ball'
        : 'Super Dragon Ball';

    setPlayer((prev) => ({
      ...prev,
      stamina: (prev.hasGodhood || prev.hasImmortality) ? prev.stamina : Math.max(0, prev.stamina - 12),
      dragonBallsCollected: dragonType === 'EARTH' ? updated : prev.dragonBallsCollected,
      namekDragonBallsCollected: dragonType === 'NAMEK' ? updated : prev.namekDragonBallsCollected,
      superDragonBallsCollected: dragonType === 'SUPER' ? updated : prev.superDragonBallsCollected,
      activeBounties: advanceBounties(prev.activeBounties, 'DRAGON_SEARCH', 1),
    }));

    const summary = `Radar Lock! Collected the ${foundBall}-Star ${label} (${updated.length}/7).`;
    if (updated.length >= 7) {
      soundEngine.playTransform();
      showTemporaryBanner(`All 7 ${label}s gathered! Ready to summon!`);
    }
    return { summary };
  };

  const handleGrantWish = (dragonType: DragonType, wishId: DragonWishId) => {
    const isEarth = dragonType === 'EARTH';
    const isNamek = dragonType === 'NAMEK';
    const isSuper = dragonType === 'SUPER';

    if (isEarth && (player.dragonBallsCollected.length < 7 || isEarthDragonBallsStone(player))) {
      return;
    }
    if (isNamek && player.namekDragonBallsCollected.length < 7) return;
    if (isSuper && player.superDragonBallsCollected.length < 7) return;
    if (wishId === 'RESTORE_DESTROYED_PLANETS' && isEarth) {
      showTemporaryBanner('Only Namekian Porunga or Super Shenron can restore destroyed planets!');
      return;
    }

    const dragonLabel = isEarth ? 'Shenron' : isNamek ? 'Porunga' : 'Super Shenron';

    setTransformFlashKey((k) => k + 1);
    setPlayer((prev) => {
      let nextBasePL = prev.basePowerLevel;
      let nextStrength = prev.strength;
      let nextKi = prev.kiControl;
      let nextSpeed = prev.speed;
      let nextEndurance = prev.endurance;
      let nextMaxKi = prev.maxKi;
      let nextMaxStamina = prev.maxStamina;
      let nextStamina = prev.maxStamina;
      let nextZeni = prev.zeni;
      let nextSenzu = prev.senzuBeans;
      let nextBirthYear = prev.birthWorldYear;
      let nextHasGodhood = prev.hasGodhood;
      let nextHasImmortality = prev.hasImmortality;
      let nextIsDead = prev.isDead;
      let nextAfterlifeEndsAt = prev.afterlifeEndsAt;
      let nextAfterlifeFallenTo = prev.afterlifeFallenTo;
      let nextDeathCause = prev.deathCause;
      let nextYemmaVerdict = prev.yemmaVerdict;
      let nextAfterlifeLocation = prev.afterlifeLocation;
      let nextSnakeWayProgress = prev.snakeWayProgress;
      let nextAfterlifeTraining = prev.afterlifeTraining;
      let nextCanAccessSuperSaiyan = prev.canAccessSuperSaiyan ?? true;
      let nextUnlockedForms = [...prev.unlockedForms];
      let nextDestroyedPlanets = [...(prev.destroyedGalaxyPlanetIds ?? [])];

      let wishTitle = '';
      let outcomeSummary = '';
      let nextMasteryMap = prev.formMastery;

      if (wishId === 'STRONGER_THAN_ZENO') {
        nextBasePL = Math.max(prev.basePowerLevel, MAX_POWER_LEVEL);
        nextStrength = Math.max(prev.strength, 1500);
        nextKi = Math.max(prev.kiControl, 1500);
        nextSpeed = Math.max(prev.speed, 1500);
        nextEndurance = Math.max(prev.endurance, 1500);
        wishTitle = 'Become Stronger Than Zeno';
        outcomeSummary = `Base Power elevated to the 990T ceiling (${formatPowerNumber(
          nextBasePL
        )}), surpassing Grand Zeno (${formatPowerNumber(ZENO_BOSS_POWER_LEVEL)} PL) for the Omni-King throne battle.`;
      } else if (wishId === 'GODHOOD') {
        const godhoodPlSurge = Math.max(15000, Math.round(prev.basePowerLevel * 0.35));
        nextHasGodhood = true;
        nextBasePL = Math.min(MAX_POWER_LEVEL, nextBasePL + godhoodPlSurge);
        nextStrength += 120;
        nextKi += 120;
        nextSpeed += 120;
        nextEndurance += 120;
        const freedFromYemma =
          nextIsDead && (nextYemmaVerdict === 'PENDING' || nextYemmaVerdict === 'HFIL');
        if (freedFromYemma) {
          nextYemmaVerdict = 'OTHERWORLD';
          nextAfterlifeLocation = 'CHECK_IN';
          nextAfterlifeEndsAt = prev.afterlifeEndsAt ?? Date.now() + AFTERLIFE_DURATION_MS;
        }
        wishTitle = 'Grant Divine Godhood';
        outcomeSummary = `Aging frozen forever, +${formatPowerNumber(godhoodPlSurge)} Base PL (+35%), battle death immunity & King Yemma immunity${
          freedFromYemma ? ' — freed from HFIL & judgment!' : '.'
        }`;
      } else if (wishId === 'IMMORTALITY') {
        nextHasImmortality = true;
        nextEndurance += 160;
        const freedFromYemma =
          nextIsDead && (nextYemmaVerdict === 'PENDING' || nextYemmaVerdict === 'HFIL');
        if (freedFromYemma) {
          nextYemmaVerdict = 'OTHERWORLD';
          nextAfterlifeLocation = 'CHECK_IN';
          nextAfterlifeEndsAt = prev.afterlifeEndsAt ?? Date.now() + AFTERLIFE_DURATION_MS;
        }
        wishTitle = 'Grant Eternal Immortality';
        outcomeSummary = `Ageless vitality, +160 Endurance, battle death immunity & King Yemma immunity${
          freedFromYemma ? ' — freed from HFIL & judgment!' : '.'
        }`;
      } else if (wishId === 'REMOVE_GODHOOD') {
        nextHasGodhood = false;
        wishTitle = 'Relinquish Divine Godhood';
        outcomeSummary = 'Divine godhood relinquished — returned to mortal status.';
      } else if (wishId === 'REMOVE_IMMORTALITY') {
        nextHasImmortality = false;
        wishTitle = 'Relinquish Eternal Immortality';
        outcomeSummary = 'Eternal immortality relinquished — returned to normal mortal aging.';
      } else if (wishId === 'REVIVE_AFTERLIFE') {
        const wasInHfil = prev.yemmaVerdict === 'HFIL';
        nextIsDead = false;
        nextAfterlifeEndsAt = null;
        nextAfterlifeFallenTo = undefined;
        nextDeathCause = undefined;
        nextYemmaVerdict = undefined;
        nextAfterlifeLocation = undefined;
        nextSnakeWayProgress = 0;
        nextAfterlifeTraining = undefined;
        wishTitle = wasInHfil ? 'Resurrect from HFIL' : 'Revive from Afterlife';
        outcomeSummary = wasInHfil
          ? 'Freed from HFIL and restored to the living world!'
          : 'Returned to life — Otherworld Spirit completely removed.';
      } else if (wishId === 'YOUTH_18') {
        nextBirthYear = prev.worldYear - 18;
        wishTitle = 'Restore Youth (Age 18)';
        outcomeSummary = 'Biological age restored to prime 18 yrs; age seals cleared.';
      } else if (wishId === 'SURGE_POWER') {
        const mult = isSuper ? 0.65 : isNamek ? 0.45 : 0.3;
        const statAdd = isSuper ? 140 : isNamek ? 75 : 45;
        const masteryAdd = isSuper ? 100 : isNamek ? 60 : 40;
        const floorBoost = isSuper ? 250000 : isNamek ? 25000 : 5000;
        const boost = Math.max(floorBoost, Math.round(prev.basePowerLevel * mult));
        nextBasePL = Math.min(MAX_POWER_LEVEL, nextBasePL + boost);
        nextStrength += statAdd;
        nextKi += statAdd;
        nextSpeed += statAdd;
        nextEndurance += statAdd;
        const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;
        nextMasteryMap = {
          ...prev.formMastery,
          [prev.activeFormId]: Math.min(500, currentMastery + masteryAdd),
        };
        wishTitle = 'Awaken Latent Power Surge';
        outcomeSummary = `+${formatPowerNumber(boost)} Base PL, +${statAdd} All Stats & +${masteryAdd} Form Mastery XP.`;
      } else if (wishId === 'FORTUNE_SENZU') {
        const zeniAdd = isSuper ? 3000000 : isNamek ? 750000 : 250000;
        const senzuAdd = isSuper ? 10 : isNamek ? 6 : 4;
        nextZeni += zeniAdd;
        nextSenzu += senzuAdd;
        wishTitle = 'Fortune & Senzu Cache';
        outcomeSummary = `+${zeniAdd.toLocaleString()} Zeni & +${senzuAdd} Senzu Beans.`;
      } else if (wishId === 'UNLOCK_SUPER_SAIYAN') {
        nextCanAccessSuperSaiyan = true;
        const defaultSsjForm = prev.raceId === 'half_saiyan' ? 'half_ssj1' : 'ssj1';
        if (!nextUnlockedForms.includes(defaultSsjForm)) {
          nextUnlockedForms.push(defaultSsjForm);
        }
        wishTitle = 'Unlock Super Saiyan Awakening';
        outcomeSummary = 'Genetic barriers broken! Super Saiyan awakening unlocked via Dragon Balls.';
      } else if (wishId === 'RESTORE_DESTROYED_PLANETS') {
        const restoredCount = nextDestroyedPlanets.length;
        nextDestroyedPlanets = [];
        wishTitle = 'Restore Destroyed Planets';
        outcomeSummary =
          restoredCount > 0
            ? `Restored ${restoredCount} obliterated planet${restoredCount > 1 ? 's' : ''} back into orbit!`
            : 'All galaxy worlds are already intact.';
      } else if (wishId === 'RESET_POWER_LEVEL') {
        const statBonus = prev.saiyanClass
          ? getSaiyanClassMeta(prev.saiyanClass)?.startingStatBonus ?? 0
          : 0;
        const resetStatBase = 10 + statBonus;
        nextBasePL = 1500;
        nextStrength = resetStatBase;
        nextKi = resetStatBase;
        nextSpeed = resetStatBase;
        nextEndurance = resetStatBase;
        nextMaxKi = INITIAL_PLAYER_PROGRESS.maxKi;
        nextMaxStamina = INITIAL_PLAYER_PROGRESS.maxStamina;
        nextStamina = INITIAL_PLAYER_PROGRESS.maxStamina;
        setAutoTrainingActive(false);
        setAutoTrainStats({
          cycles: 0,
          totalPowerGained: 0,
          statusText: 'Power Level & Stats reset — ready for fresh training.',
        });
        wishTitle = 'Reset Power Level & Stats (1,500)';
        outcomeSummary = `Base Power Level reset to 1,500 and Strength, Ki Control, Speed, Endurance (${resetStatBase}) & Max Ki (${nextMaxKi}) reset to baseline.`;
      }

      const nextEarthUses = isEarth ? prev.earthDragonBallUses + 1 : prev.earthDragonBallUses;
      const turnedToStone =
        isEarth && nextEarthUses >= EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE;

      const wishEntry: WishHistoryEntry = {
        wishTitle,
        grantedAt: new Date().toLocaleTimeString(),
        dragonType,
        outcomeSummary,
      };

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        strength: nextStrength,
        kiControl: nextKi,
        speed: nextSpeed,
        endurance: nextEndurance,
        maxKi: nextMaxKi,
        maxStamina: nextMaxStamina,
        canAccessSuperSaiyan: nextCanAccessSuperSaiyan,
        unlockedForms: nextUnlockedForms,
        destroyedGalaxyPlanetIds: nextDestroyedPlanets,
        zeni: nextZeni,
        senzuBeans: nextSenzu,
        stamina: nextStamina,
        birthWorldYear: nextBirthYear,
        hasGodhood: nextHasGodhood,
        hasImmortality: nextHasImmortality,
        isDead: nextIsDead,
        afterlifeEndsAt: nextAfterlifeEndsAt,
        afterlifeFallenTo: nextAfterlifeFallenTo,
        deathCause: nextDeathCause,
        yemmaVerdict: nextYemmaVerdict,
        afterlifeLocation: nextAfterlifeLocation,
        snakeWayProgress: nextSnakeWayProgress,
        afterlifeTraining: nextAfterlifeTraining,
        formMastery: nextMasteryMap,
        dragonBallsCollected: isEarth ? [] : prev.dragonBallsCollected,
        namekDragonBallsCollected: isNamek ? [] : prev.namekDragonBallsCollected,
        superDragonBallsCollected: isSuper ? [] : prev.superDragonBallsCollected,
        earthDragonBallUses: isEarth
          ? turnedToStone
            ? EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE
            : nextEarthUses
          : prev.earthDragonBallUses,
        dragonBallsStoneUntil: turnedToStone
          ? Date.now() + EARTH_DRAGON_BALL_STONE_DURATION_MS
          : prev.dragonBallsStoneUntil,
        wishesGrantedCount: prev.wishesGrantedCount + 1,
        porungaWishesCount: prev.porungaWishesCount + (isNamek ? 1 : 0),
        superShenronWishesCount: prev.superShenronWishesCount + (isSuper ? 1 : 0),
        wishHistory: [wishEntry, ...prev.wishHistory].slice(0, 20),
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `${dragonLabel}: ${wishTitle}`,
          detail: outcomeSummary,
          category: 'WISH',
        }),
        powerHistory: prev.powerHistory,
      };

      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: prev.worldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });
      return nextState;
    });

    showTemporaryBanner(`${dragonLabel} granted your wish!`);
  };

  const handleResetProgress = () => {
    soundEngine.playClick();
    const chosenName = player.warriorName.trim() || 'Kakarot';
    const chosenRace = getRaceById(player.raceId);
    const chosenAge = getPlayerAge(player);
    localStorage.removeItem(SAVE_KEY);
    const freshPlayer = createFreshWarriorProgress(chosenName, chosenRace.id, chosenAge);
    setPlayer(freshPlayer);
    setHasExistingSave(true);
    setAutoTrainingActive(false);
    setAutoTrainStats({
      cycles: 0,
      totalPowerGained: 0,
      statusText: 'Ready to begin automatic chamber training.',
    });
    setActiveTab('DOJO');
    setScreen('PLAYING');
    if (isSaiyanBloodlineRace(chosenRace.id)) {
      const classMeta = getSaiyanClassMeta(freshPlayer.saiyanClass);
      const lssjNote = freshPlayer.hasLegendaryBloodline
        ? " · Broly's Legendary SSJ Bloodline awakened!"
        : ' · Standard Saiyan Bloodline';
      showTemporaryBanner(
        `${chosenName} begins as a ${classMeta?.label ?? 'Saiyan'}${lssjNote}`
      );
    } else {
      showTemporaryBanner(`${chosenName} begins fresh ${chosenRace.name} training!`);
    }
  };

  const handleCreateRandomSaiyan = (stayOnTitleMenu = false) => {
    soundEngine.playTransform();
    const randomName = pickRandomSaiyanName(player.warriorName);
    const rolledRace: WarriorRaceId = Math.random() < 0.8 ? 'saiyan' : 'half_saiyan';
    localStorage.removeItem(SAVE_KEY);
    const freshSaiyan = createFreshWarriorProgress(randomName, rolledRace, 18);
    setPlayer(freshSaiyan);
    setTitleAgeDraft('18');
    setAutoTrainingActive(false);
    setAutoTrainStats({
      cycles: 0,
      totalPowerGained: 0,
      statusText: 'Ready to begin automatic chamber training.',
    });
    if (stayOnTitleMenu) {
      setHasExistingSave(false);
      setScreen('TITLE_MENU');
    } else {
      setHasExistingSave(true);
      setActiveTab('FORMS');
      setScreen('PLAYING');
    }
    const classMeta = getSaiyanClassMeta(freshSaiyan.saiyanClass);
    const raceLabel = rolledRace === 'half_saiyan' ? 'Half-Saiyan' : 'Saiyan';
    const lssjNote = freshSaiyan.hasLegendaryBloodline
      ? "Broly's Legendary SSJ Bloodline awakened!"
      : 'Standard Bloodline (no Legendary SSJ)';
    showTemporaryBanner(
      `Random ${raceLabel} Created: ${randomName} (${classMeta?.label ?? 'Saiyan'} · ${lssjNote})`
    );
  };

  const handleCreateCustomWarrior = (draft: CharacterDraft) => {
    soundEngine.playTransform();
    const resolvedName = resolveCharacterName({
      nameMode: draft.nameMode,
      firstName: draft.firstName,
      lastName: draft.lastName,
      customName: draft.customName,
    });
    localStorage.removeItem(SAVE_KEY);
    const freshWarrior = createFreshWarriorProgress(
      resolvedName,
      draft.raceId,
      draft.ageYears,
      draft
    );
    setPlayer(freshWarrior);
    setTitleAgeDraft(String(draft.ageYears));
    setHasExistingSave(true);
    setAutoTrainingActive(false);
    setAutoTrainStats({
      cycles: 0,
      totalPowerGained: 0,
      statusText: 'Ready to begin automatic chamber training.',
    });
    setActiveTab('DOJO');
    setScreen('PLAYING');
    const chosenRace = getRaceById(draft.raceId);
    showTemporaryBanner(
      `Warrior Created: ${resolvedName} (${draft.gender === 'FEMALE' ? 'Female' : 'Male'} · ${chosenRace.shortName})`
    );
  };

  const handleApplyCustomAppearance = (draft: CharacterDraft) => {
    soundEngine.playTransform();
    const resolvedName = resolveCharacterName({
      nameMode: draft.nameMode,
      firstName: draft.firstName,
      lastName: draft.lastName,
      customName: draft.customName,
    });
    const lockedRaceId = hasExistingSave ? player.raceId : draft.raceId;
    handleUpdateIdentity(resolvedName, lockedRaceId, draft.ageYears);
    setPlayer((prev) => ({
      ...prev,
      warriorName: resolvedName,
      nameMode: draft.nameMode,
      firstName: draft.firstName,
      lastName: draft.lastName,
      customName: draft.customName,
      gender: draft.gender,
      bodyType: draft.bodyType,
      heightCm: clampHeightCm(draft.heightCm),
      weightLbs: clampWeightLbs(draft.weightLbs),
      hairColor: isValidHexColor(draft.hairColor) ? draft.hairColor : prev.hairColor,
      eyeColor: isValidHexColor(draft.eyeColor) ? draft.eyeColor : prev.eyeColor,
      outfitStyle: draft.outfitStyle,
      outfitPrimaryColor: isValidHexColor(draft.outfitPrimaryColor)
        ? draft.outfitPrimaryColor
        : prev.outfitPrimaryColor,
      outfitSecondaryColor: isValidHexColor(draft.outfitSecondaryColor)
        ? draft.outfitSecondaryColor
        : prev.outfitSecondaryColor,
      wristbandStyle: draft.wristbandStyle,
      wristbandColor: isValidHexColor(draft.wristbandColor)
        ? draft.wristbandColor
        : prev.wristbandColor,
      bootStyle: draft.bootStyle,
      bootColor: isValidHexColor(draft.bootColor) ? draft.bootColor : prev.bootColor,
      saiyanArmorStyle: draft.saiyanArmorStyle,
      saiyanArmorColor: isValidHexColor(draft.saiyanArmorColor)
        ? draft.saiyanArmorColor
        : prev.saiyanArmorColor,
      scouterStyle: draft.scouterStyle,
      scouterColor: isValidHexColor(draft.scouterColor) ? draft.scouterColor : prev.scouterColor,
      alignment: prev.isDead ? prev.alignment : draft.alignment,
    }));
    setTitleAgeDraft(String(draft.ageYears));
    setHasExistingSave(true);
    setScreen('PLAYING');
    const raceNotice =
      hasExistingSave && draft.raceId !== player.raceId
        ? ` (Race stays locked to ${getRaceById(player.raceId).shortName})`
        : '';
    showTemporaryBanner(`Updated warrior look & identity for ${resolvedName}${raceNotice}.`);
  };

  const startOrContinueGame = () => {
    soundEngine.playTransform();
    setHasExistingSave(true);
    setScreen('PLAYING');
  };

  const activeRace = getRaceById(player.raceId);
  const activeRaceForms = getAvailableFormsForPlayer(player);
  const saiyanClassMeta = isSaiyanBloodlineRace(player.raceId)
    ? getSaiyanClassMeta(player.saiyanClass ?? 'low_class')
    : null;
  const unlockedInActiveRace = activeRaceForms.filter((f) =>
    player.unlockedForms.includes(f.id)
  ).length;
  const readinessItems = useMemo(() => getPlayerReadinessItems(player, nowMs), [player, nowMs]);

  const primaryHeaderTabs: Array<{ id: ActiveTab; label: string }> = [
    { id: 'DOJO', label: 'Training' },
    { id: 'FORMS', label: 'Forms' },
    { id: 'BATTLES', label: 'Battles' },
    { id: 'PLANETS', label: 'Galaxy' },
    { id: 'DRAGON_BALLS', label: 'Dragon Balls' },
  ];

  const afterlifeSecRemaining =
    player.isDead && player.afterlifeEndsAt
      ? Math.max(0, Math.ceil((player.afterlifeEndsAt - nowMs) / 1000))
      : 0;
  const formerGpSecRemaining =
    player.isGrandPriest && player.formerGrandPriestOtherworldEndsAt
      ? Math.max(0, Math.ceil((player.formerGrandPriestOtherworldEndsAt - nowMs) / 1000))
      : 0;
  const liveEffectivePL = getEffectivePowerLevel(player);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#070B14] text-slate-100 flex flex-col">
      <a
        href="#main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-amber-500 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-slate-950"
      >
        Skip to game workspace
      </a>

      {/* Streamlined 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#070B14]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-5 py-2 sm:py-2.5">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setScreen('TITLE_MENU')}
            className="font-display text-lg sm:text-2xl font-bold tracking-wide text-amber-400 whitespace-nowrap shrink-0 rounded"
          >
            Saiyan Ascent
          </button>

          {/* Zone 2: Live Scouter Telemetry Strip (Playing) OR Overview Links (Menu) */}
          {screen === 'PLAYING' ? (
            <div className="hidden md:flex items-center gap-3 xl:gap-5 text-xs min-w-0 overflow-hidden">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Combat PL</span>
                <span className="font-mono-tabular font-bold text-amber-300">
                  {formatPowerNumber(liveEffectivePL)}
                </span>
              </div>
              <span aria-hidden="true" className="text-slate-700">|</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Zeni</span>
                <span className="font-mono-tabular font-semibold text-slate-200">
                  {player.zeni.toLocaleString()} Z
                </span>
              </div>
              <span aria-hidden="true" className="text-slate-700">|</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Year</span>
                <span className="font-mono-tabular font-semibold text-slate-200">
                  {player.worldYear}
                </span>
              </div>
              {player.isOmniKing && (
                <>
                  <span aria-hidden="true" className="text-slate-700">|</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-300 whitespace-nowrap">
                    <Crown className="h-3.5 w-3.5 text-amber-300" />
                    New Omni-King
                  </span>
                </>
              )}
              {isKingOfSaiyans(player) && (
                <>
                  <span aria-hidden="true" className="text-slate-700">|</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-rose-300 whitespace-nowrap">
                    <Crown className="h-3.5 w-3.5 text-rose-400" />
                    King of the Saiyans
                  </span>
                </>
              )}
              {player.isGrandPriest && (
                <>
                  <span aria-hidden="true" className="text-slate-700">|</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-sky-300 whitespace-nowrap">
                    <Crown className="h-3.5 w-3.5 text-amber-300" />
                    {player.formerGrandPriestReadyToChallenge
                      ? 'Rematch Ready'
                      : formerGpSecRemaining > 0
                      ? `Grand Priest · ${formatDurationClock(formerGpSecRemaining)}`
                      : 'New Grand Priest'}
                  </span>
                </>
              )}
              {player.isDead && (
                <>
                  <span aria-hidden="true" className="text-slate-700">|</span>
                  <span
                    className={`font-semibold font-mono-tabular whitespace-nowrap ${
                      player.yemmaVerdict === 'HFIL'
                        ? 'text-rose-300'
                        : player.yemmaVerdict === 'PENDING'
                        ? 'text-amber-300'
                        : 'text-cyan-300'
                    }`}
                  >
                    {player.yemmaVerdict === 'PENDING'
                      ? 'Awaiting King Yemma'
                      : player.yemmaVerdict === 'HFIL'
                      ? 'HFIL (Dragon Balls Only)'
                      : `Otherworld (${formatDurationClock(afterlifeSecRemaining)})`}
                  </span>
                </>
              )}
              {trainingMode === 'AUTO' && autoTrainingActive && (
                <>
                  <span aria-hidden="true" className="text-slate-700">|</span>
                  <span className="font-medium text-emerald-300 font-mono-tabular whitespace-nowrap">
                    Auto +{formatPowerNumber(autoTrainStats.totalPowerGained)} PL
                  </span>
                </>
              )}
            </div>
          ) : (
            <nav
              aria-label="Overview sections"
              className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
            >
              <a
                href="#how-it-works"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Realms &amp; Sagas
              </a>
              <a
                href="#transformations-preview"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Forms
              </a>
            </nav>
          )}

          {/* Zone 3: Focused Header Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {screen === 'PLAYING' ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setProfileModalOpen(true);
                  }}
                  title="Edit Warrior Profile"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0D1320] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-600 transition-colors whitespace-nowrap shrink-0"
                >
                  <User className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setA11yModalOpen(true);
                  }}
                  title="Display & Accessibility"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0D1320] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-600 transition-colors whitespace-nowrap shrink-0"
                >
                  <Eye className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">Display</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  title={soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0D1320] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-600 transition-colors whitespace-nowrap shrink-0"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-slate-500" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setVolumeModalOpen(true);
                  }}
                  title="Audio Mixer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0D1320] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-600 transition-colors whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
                </button>
                <Windows11InstallButton
                  variant="header"
                  onOpenModal={() => setWin11InstallerOpen(true)}
                />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setScreen('TITLE_MENU');
                  }}
                  className="ml-1 rounded-lg border border-slate-700 bg-[#131C2E] px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Menu
                </button>
              </>
            ) : screen === 'CHARACTER_CREATION' ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setScreen('TITLE_MENU');
                }}
                className="rounded-lg border border-slate-700 bg-[#131C2E] px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Back to Menu
              </button>
            ) : (
              <button
                type="button"
                onClick={startOrContinueGame}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
              >
                {hasExistingSave ? 'Continue Training' : 'Start Training'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Character Creation Screen OR Title Menu Screen OR Active Play */}
      {screen === 'CHARACTER_CREATION' ? (
        <CharacterCreatorScreen
          player={player}
          hasExistingSave={hasExistingSave}
          onCreateNewWarrior={handleCreateCustomWarrior}
          onApplyToExistingWarrior={handleApplyCustomAppearance}
          onCancel={() => setScreen('TITLE_MENU')}
        />
      ) : screen === 'TITLE_MENU' ? (
        <main className="flex-1 mx-auto w-full max-w-6xl px-3 sm:px-6 py-4 sm:py-8 space-y-6 sm:space-y-10">
          <section className="grid gap-5 lg:gap-8 lg:grid-cols-12 items-stretch rounded-2xl border border-slate-800 bg-[#0D1320] overflow-hidden">
            <div className="lg:col-span-6 p-4 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6">
              <div className="space-y-2.5 sm:space-y-3">
                <p className="text-xs font-medium text-amber-400">
                  Galaxy · Afterlife · Tournaments · Saga Battles · Dragon Balls
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white [text-wrap:balance]">
                  Train Across the Cosmos. Ascend as the Omni-King.
                </h1>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-300 max-w-xl">
                  Forge your fighter across 8 races, chart DBZ/DBGT/DBS worlds, pick a Kai mentor in Otherworld, battle through Saga bosses up to the Grand Priest and Grand Zeno (up to 990T Power Level), win Tournaments, and summon Shenron, Porunga, or Super Shenron.
                </p>
              </div>

              {/* Warrior Name, Age & Race Selector */}
              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="flex-1">
                    <label
                      htmlFor="title-warrior-name"
                      className="block text-xs font-semibold text-slate-300 mb-1"
                    >
                      Warrior Name
                    </label>
                    <input
                      id="title-warrior-name"
                      type="text"
                      maxLength={24}
                      value={player.warriorName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPlayer((prev) => ({ ...prev, warriorName: val }));
                      }}
                      onBlur={() => {
                        if (!player.warriorName.trim()) {
                          setPlayer((prev) => ({ ...prev, warriorName: 'Kakarot' }));
                        }
                      }}
                      placeholder="Name your warrior..."
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                  <div className="w-full sm:w-44">
                    <label
                      htmlFor="title-warrior-age"
                      className="block text-xs font-semibold text-slate-300 mb-1"
                    >
                      Age (yrs)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="title-warrior-age"
                        type="number"
                        min={1}
                        max={9999}
                        value={titleAgeDraft}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setTitleAgeDraft(raw);
                          const num = Number(raw);
                          if (raw.trim() !== '' && Number.isFinite(num) && num >= 1) {
                            const clamped = Math.min(9999, Math.round(num));
                            setPlayer((prev) => {
                              const race = getRaceById(prev.raceId);
                              const ageless = Boolean(prev.hasImmortality || prev.hasGodhood);
                              return {
                                ...prev,
                                birthWorldYear: prev.worldYear - clamped,
                                activeFormId:
                                  !ageless && clamped > AGE_TRANSFORMATION_LOCK_AGE
                                    ? race.baseFormId
                                    : prev.activeFormId,
                              };
                            });
                          }
                        }}
                        onBlur={() => {
                          const num = Number(titleAgeDraft);
                          if (titleAgeDraft.trim() === '' || !Number.isFinite(num) || num < 1) {
                            setTitleAgeDraft(String(getPlayerAge(player)));
                          } else {
                            const clamped = Math.min(9999, Math.round(num));
                            setTitleAgeDraft(String(clamped));
                            setPlayer((prev) => {
                              const race = getRaceById(prev.raceId);
                              const ageless = Boolean(prev.hasImmortality || prev.hasGodhood);
                              return {
                                ...prev,
                                birthWorldYear: prev.worldYear - clamped,
                                activeFormId:
                                  !ageless && clamped > AGE_TRANSFORMATION_LOCK_AGE
                                    ? race.baseFormId
                                    : prev.activeFormId,
                              };
                            });
                          }
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tabular text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setTitleAgeDraft('18');
                          setPlayer((prev) => ({
                            ...prev,
                            birthWorldYear: prev.worldYear - 18,
                          }));
                        }}
                        className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                      >
                        Reset 18
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <p className="text-xs font-semibold text-slate-300">
                      Warrior Race {hasExistingSave ? '(Locked)' : ''}
                    </p>
                    {hasExistingSave && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300">
                        <Lock className="h-3 w-3" />
                        Permanent once created (even with Dragon Balls)
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {WARRIOR_RACES.map((r) => {
                      const selected = player.raceId === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          disabled={hasExistingSave}
                          onClick={() => handleUpdateIdentity(player.warriorName, r.id)}
                          className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                            selected
                              ? `${r.borderColor} ${r.badgeBg}`
                              : hasExistingSave
                              ? 'border-slate-800/70 bg-slate-900/40 opacity-50 cursor-not-allowed'
                              : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                          }`}
                        >
                          <p className={`text-xs font-bold ${selected ? r.accentText : 'text-slate-200'}`}>
                            {r.shortName}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {getFormsForRace(r.id).length} Forms
                          </p>
                        </button>
                      );
                    })}
                  </div>
                  {hasExistingSave && (
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      To play as a different race, open <strong className="text-amber-300">Character Creator</strong> and start a new journey.
                    </p>
                  )}
                  <p className="mt-2 text-xs text-slate-400">
                    <strong className={activeRace.accentText}>{activeRace.passiveTitle}:</strong>{' '}
                    {activeRace.passiveDescription}
                  </p>
                  {saiyanClassMeta && (
                    <div className="mt-2 rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2 text-xs space-y-0.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-slate-400">
                          Saiyan Bloodline Rank:{' '}
                          <strong className={saiyanClassMeta.accentText}>
                            {saiyanClassMeta.label}
                          </strong>
                        </span>
                        <span
                          className={`font-semibold ${
                            player.hasLegendaryBloodline ? 'text-lime-300' : 'text-amber-300'
                          }`}
                        >
                          {player.hasLegendaryBloodline
                            ? 'Legendary SSJ Bloodline'
                            : 'Standard Bloodline'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{saiyanClassMeta.description}</p>
                    </div>
                  )}

                  {/* Soul Alignment Selector */}
                  <div className="mt-2.5 rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2.5 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-300">
                        Soul Alignment (King Yemma Judgment)
                      </span>
                      <div className="flex items-center gap-1.5">
                        {(['GOOD', 'EVIL'] as WarriorAlignment[]).map((al) => {
                          const currentAl =
                            player.alignment ?? getDefaultAlignmentForRace(player.raceId);
                          const active = currentAl === al;
                          return (
                            <button
                              key={al}
                              type="button"
                              disabled={player.isDead}
                              onClick={() => handleUpdateAlignment(al)}
                              className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                                active
                                  ? al === 'GOOD'
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'bg-rose-500 text-white'
                                  : 'border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
                              } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              {al === 'GOOD' ? 'Good (Hero)' : 'Evil (Villain)'}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      {player.hasGodhood || player.hasImmortality
                        ? 'Godhood / Immortality active: King Yemma cannot judge you and cannot force you into HFIL.'
                        : (player.alignment ?? getDefaultAlignmentForRace(player.raceId)) === 'EVIL'
                        ? 'Evil souls are sent straight to HFIL on death and can only return with Dragon Balls.'
                        : 'Good souls are allowed into Otherworld on death to travel Snake Way & train at Grand Kai’s Palace.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {bannerMessage && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-lg border border-amber-500/40 bg-amber-950/35 px-3.5 py-2 text-xs font-medium text-amber-200"
                  >
                    {bannerMessage}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={startOrContinueGame}
                    className="rounded-lg bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    {hasExistingSave ? 'Continue Training' : 'Start Training'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setScreen('CHARACTER_CREATION');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/15 px-4 py-3 text-sm font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0"
                  >
                    <User className="h-4 w-4 text-amber-300" />
                    Character Creator
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCreateRandomSaiyan(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-lime-500/50 bg-lime-500/15 px-4 py-3 text-sm font-semibold text-lime-200 hover:bg-lime-500/25 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Dices className="h-4 w-4 text-lime-300" />
                    Create Random Saiyan
                  </button>
                  <Windows11InstallButton
                    variant="menu"
                    onOpenModal={() => setWin11InstallerOpen(true)}
                  />
                  {hasExistingSave && (
                    <button
                      type="button"
                      onClick={handleResetProgress}
                      className="rounded-lg border border-slate-700 bg-slate-800/80 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      New Journey
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSoundEnabled((s) => !s)}
                    className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-4 w-4 text-amber-400" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-slate-500" />
                    )}
                    {soundEnabled ? 'Sound On' : 'Sound Off'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setVolumeModalOpen(true);
                    }}
                    className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-amber-400" />
                    Volume Settings
                  </button>
                </div>

                {hasExistingSave && (
                  <p className="text-xs text-slate-400">
                    Saved Warrior: <span className="font-semibold text-white">{player.warriorName}</span>{' '}
                    (<span className={activeRace.accentText}>{activeRace.shortName}</span> ·{' '}
                    <span className="font-mono-tabular text-slate-200">{getPlayerAge(player)} yrs</span> ·{' '}
                    <span className="font-semibold text-slate-200">
                      {getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier).name}
                    </span>
                    )
                    <span aria-hidden="true"> · </span>
                    <span>
                      Combat Power{' '}
                      <strong className="font-mono-tabular text-amber-400">
                        {formatPowerNumber(getEffectivePowerLevel(player))}
                      </strong>
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {unlockedInActiveRace} / {activeRaceForms.length} Forms Unlocked
                    </span>
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[200px] sm:min-h-[260px] lg:min-h-[300px] bg-slate-950">
              <img
                src={ASSETS.ssjFighter}
                alt="Martial Warrior"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src !== ASSETS.baseFighter) img.src = ASSETS.baseFighter;
                }}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D1320] via-transparent to-transparent lg:block hidden" />
            </div>
          </section>

          {/* Core Pillars Breakdown */}
          <section id="how-it-works" className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-2">
              <p className="font-display text-xl text-amber-400">01. Dojo &amp; Transformations</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Train across 8 interactive drills or auto-chamber loops (1x–{MAX_GRAVITY_MULTIPLIER}x), unlock authentic racial transformations, and master 8 warrior classes &amp; species.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-2">
              <p className="font-display text-xl text-sky-400">02. Galaxy &amp; Afterlife Maps</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Explore {GALAXY_PLANETS.length} DBZ, DBGT, and DBS planets or enter Otherworld’s Kai planets, Grand Kai Palace, and pick which Kai trains you upon death.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-2">
              <p className="font-display text-xl text-rose-400">03. Sagas, Grand Priest &amp; Zeno</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Battle DB, DBZ (with the Ginyu Force), DBGT, and DBS foes. Defeat the Grand Priest to claim his title (1-week rematch), then topple Grand Zeno to become the New Omni-King!
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-2">
              <p className="font-display text-xl text-emerald-400">04. Tournaments &amp; Dragon Balls</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Compete in the 5-year World Tournament, dead-only Otherworld Tournament, and Tournament of Power, or gather Earth, Namek &amp; Super Dragon Balls to reach the 990T Power ceiling.
              </p>
            </div>
          </section>

          {/* Transformation Showcase Strip */}
          <section
            id="transformations-preview"
            className="rounded-xl border border-slate-800 bg-[#0D1320] p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl text-white">
                {activeRace.name} Transformation Progression
              </h2>
              <span className={`text-xs font-semibold ${activeRace.accentText}`}>
                {activeRace.passiveTitle}: {activeRace.passiveDescription}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {activeRaceForms.map((f) => (
                <div
                  key={f.id}
                  className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-1"
                >
                  <p className={`font-display text-lg ${f.accentText}`}>{f.name}</p>
                  <p className="font-mono-tabular text-xs text-slate-300">
                    {formatFormMultiplier(f.multiplier)} Multiplier
                  </p>
                  <p className="text-xs text-slate-400">{f.perkSummary}</p>
                </div>
              ))}
            </div>
            {isSaiyanBloodlineRace(player.raceId) && !player.hasLegendaryBloodline && (
              <p className="text-xs text-slate-400 border-t border-slate-800 pt-3">
                Note: <strong className="text-lime-300">Broly&apos;s Legendary Super Saiyan</strong> (125x &amp; 650,000x) is a rare bloodline-exclusive form. Not every created Saiyan warrior gets it — roll <strong className="text-slate-200">Create Random Saiyan</strong> to try awakening the Legendary Bloodline.
              </p>
            )}
          </section>
        </main>
      ) : (
        /* Active Play Workspace */
        <main
          id="main-workspace"
          className="flex-1 mx-auto w-full max-w-[1440px] px-2.5 sm:px-5 py-3 sm:py-4 space-y-3 sm:space-y-4"
        >
          {/* Unified Workspace Tab Bar & Readiness Strip */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-2 sm:p-3 space-y-2">
            {/* Compact Mobile Scouter Strip */}
            <div className="flex md:hidden flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-slate-800/80 pb-1.5 text-[11px]">
              <div className="flex items-center gap-2.5">
                <span className="text-slate-400">
                  PL <strong className="font-mono-tabular text-amber-300">{formatPowerNumber(liveEffectivePL)}</strong>
                </span>
                <span className="text-slate-400">
                  Zeni <strong className="font-mono-tabular text-slate-200">{player.zeni.toLocaleString()}</strong>
                </span>
                <span className="text-slate-400">
                  Yr <strong className="font-mono-tabular text-slate-200">{player.worldYear}</strong>
                </span>
              </div>
              {player.isDead && (
                <span className="font-mono-tabular font-semibold text-cyan-300">
                  {player.yemmaVerdict === 'HFIL'
                    ? 'HFIL'
                    : player.yemmaVerdict === 'PENDING'
                    ? 'Yemma Pending'
                    : `Afterlife ${formatDurationClock(afterlifeSecRemaining)}`}
                </span>
              )}
            </div>

            <nav
              aria-label="Game Workspace"
              className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-0.5"
            >
              {GAME_NAV_DESTINATIONS.map((dest) => {
                const isActive = activeTab === dest.id;
                const Icon = TAB_ICON_MAP[dest.id];
                return (
                  <button
                    key={dest.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveTab(dest.id);
                    }}
                    title={dest.description}
                    className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'border-amber-400 bg-amber-500 text-slate-950 shadow-sm'
                        : 'border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{dest.shortLabel}</span>
                    {a11ySettings.showKeyboardHints && (
                      <kbd
                        className={`hidden sm:inline-block rounded px-1.5 py-0.5 font-mono-tabular text-[10px] ${
                          isActive
                            ? 'bg-slate-950/20 text-slate-950'
                            : 'bg-slate-800/90 text-slate-400'
                        }`}
                      >
                        {dest.shortcut}
                      </kbd>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Mobile Telemetry Fallback + Readiness Notices */}
            {(bannerMessage || readinessItems.length > 0) && (
              <div className="flex flex-col gap-2 border-t border-slate-800/80 pt-2">
                {bannerMessage && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-lg border border-amber-500/40 bg-amber-950/35 px-3 py-1.5 text-xs font-medium text-amber-200"
                  >
                    {bannerMessage}
                  </div>
                )}

                {readinessItems.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {readinessItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setActiveTab(item.targetTab);
                        }}
                        className={`flex items-center gap-1.5 sm:gap-2 rounded-lg border px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs text-left transition-colors ${
                          item.tone === 'ready'
                            ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200 hover:bg-emerald-950/50'
                            : item.tone === 'warn'
                            ? 'border-rose-500/40 bg-rose-950/30 text-rose-200 hover:bg-rose-950/50'
                            : 'border-cyan-500/40 bg-cyan-950/30 text-cyan-200 hover:bg-cyan-950/50'
                        }`}
                      >
                        <span className="font-bold">{item.label}</span>
                        <span className="hidden sm:inline text-slate-300">· {item.detail}</span>
                        <span className="font-semibold underline underline-offset-2 whitespace-nowrap shrink-0">
                          {item.actionLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          <div className="grid gap-4 lg:gap-5 lg:grid-cols-12 items-start">
            {/* Left Column: Persistent Fighter Stage */}
            <div className="lg:col-span-4 lg:sticky lg:top-16 lg:max-h-[calc(100vh-4.5rem)] lg:overflow-y-auto lg:pr-1">
              <FighterStage
                player={player}
                activeTab={activeTab}
                transformFlashKey={transformFlashKey}
                shakeKey={shakeKey}
                visualAction={visualAction}
                autoTrainingActive={
                  (trainingMode === 'AUTO' && autoTrainingActive) || isAfterlifeAutoActive
                }
                isAutoSleeping={isAutoSleeping}
                onSelectForm={handleSelectForm}
                onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                onSetSuppressedPowerLevel={handleSetSuppressedPowerLevel}
                onUpdateChamberClothing={handleUpdateChamberClothing}
                onNavigateTab={setActiveTab}
              />
            </div>

            {/* Right Column: Active Game View */}
            <div className="lg:col-span-8 min-w-0">
              {activeTab === 'DOJO' && (
                <TrainingDojo
                  player={player}
                  nowMs={nowMs}
                  trainingMode={trainingMode}
                  autoTrainingActive={autoTrainingActive}
                  autoTrainingFocus={autoTrainingFocus}
                  trainingSpeed={trainingSpeed}
                  autoRestMode={autoRestMode}
                  autoSleepLowStamina={autoSleepLowStamina}
                  isAutoSleeping={isAutoSleeping}
                  autoTrainStats={autoTrainStats}
                  chamberYieldPreview={chamberYieldPreview}
                  onChangeTrainingMode={handleChangeTrainingMode}
                  onToggleAutoTraining={() => {
                    if (player.isDead) {
                      setAutoTrainingActive(false);
                      showTemporaryBanner(
                        'You are dead! You cannot train in the Gravity Chamber until after you revive.'
                      );
                      return;
                    }
                    setAutoTrainingActive((a) => !a);
                  }}
                  onChangeAutoFocus={setAutoTrainingFocus}
                  onChangeTrainingSpeed={setTrainingSpeed}
                  onChangeAutoRestMode={(mode) => {
                    setAutoRestMode(mode);
                    if (mode === 'SLEEP') setAutoSleepLowStamina(true);
                  }}
                  onToggleAutoSleepLowStamina={() => {
                    setAutoSleepLowStamina((prev) => {
                      const next = !prev;
                      if (next) setAutoRestMode('SLEEP');
                      return next;
                    });
                  }}
                  onCompleteDrill={handleCompleteDrill}
                  onSelectGravity={handleSelectGravity}
                  onSetCustomGravity={handleSetCustomGravity}
                  onBuyGravity={handleBuyGravity}
                  onBuyGear={handleBuyGear}
                  onRestRecover={handleRestRecover}
                  onUseSenzu={handleUseSenzu}
                  onBuySenzu={handleBuySenzu}
                  onLearnTechnique={handleLearnTechnique}
                  onUpgradeTechnique={handleUpgradeTechnique}
                  onToggleEquipTechnique={handleToggleEquipTechnique}
                  onEnterTimeChamber={handleEnterTimeChamber}
                  onClaimMilestone={handleClaimMilestone}
                  onUnlockOrSelectMentor={handleUnlockOrSelectMentor}
                  onSparWithMentor={handleSparWithMentor}
                  onActivateFusion={handleActivateFusion}
                  onBuyCapsuleTech={handleBuyCapsuleTech}
                  onUnlockOrSelectAlly={handleUnlockOrSelectAlly}
                  onPlantOrHarvestSenzu={handlePlantOrHarvestSenzu}
                  onUpgradeSenzuGarden={handleUpgradeSenzuGarden}
                  onUpgradePotential={handleUpgradePotential}
                  onClaimBounty={handleClaimBounty}
                  onRefreshBounties={handleRefreshBounties}
                  onNavigateTab={setActiveTab}
                  onTrainingVisualAction={triggerVisualAction}
                  onUpdateChamberClothing={handleUpdateChamberClothing}
                />
              )}

              {activeTab === 'FORMS' && (
                <TransformationTree
                  player={player}
                  onUnlockForm={handleUnlockForm}
                  onActivateForm={handleSelectForm}
                  onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                  onNavigateTab={setActiveTab}
                  onCreateRandomSaiyan={() => handleCreateRandomSaiyan(false)}
                />
              )}

              {activeTab === 'RACES' && (
                <RacesView
                  player={player}
                  onUpdateIdentity={handleUpdateIdentity}
                  onUpdateAlignment={handleUpdateAlignment}
                  onCreateRandomSaiyan={() => handleCreateRandomSaiyan(false)}
                  onOpenCharacterCreator={() => {
                    soundEngine.playClick();
                    setScreen('CHARACTER_CREATION');
                  }}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'BATTLES' && (
                <SagaBattleArena
                  player={player}
                  nowMs={nowMs}
                  initialBossId={pendingBattleBossId}
                  initialIsPlanetThroneRematch={pendingBattleIsRematch}
                  onConsumeInitialBoss={() => {
                    setPendingBattleBossId(null);
                    setPendingBattleIsRematch(false);
                  }}
                  onSelectForm={handleSelectForm}
                  onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                  onUseSenzu={handleUseSenzu}
                  onUpdateClothing={handleUpdateChamberClothing}
                  onBattleVictory={handleBattleVictory}
                  onPlayerDeath={handlePlayerDeath}
                  onKingVegetaDefeatPlayer={handleKingVegetaDefeatPlayer}
                  onGrandPriestRematchLoss={handleGrandPriestRematchLoss}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'PLANETS' && (
                <GalaxyMapView
                  player={player}
                  nowMs={nowMs}
                  activeFlight={activeFlight}
                  onLaunchShipFlight={handleLaunchShipFlight}
                  onCompleteFlightNow={() => {
                    if (activeFlight) completeShipFlight(activeFlight);
                  }}
                  onBuyOrSelectSpaceship={handleBuyOrSelectSpaceship}
                  onTrainOnPlanet={handleTrainOnPlanet}
                  onChallengePlanetBoss={handleChallengePlanetBoss}
                  onDestroyPlanet={handleDestroyGalaxyPlanet}
                />
              )}

              {activeTab === 'OTHERWORLD' && (
                <AfterlifeView
                  player={player}
                  nowMs={nowMs}
                  trainingSpeed={trainingSpeed}
                  autoSleepLowStamina={autoSleepLowStamina}
                  isAutoSleeping={isAutoSleeping}
                  onChangeTrainingSpeed={setTrainingSpeed}
                  onToggleAutoSleepLowStamina={() => {
                    setAutoSleepLowStamina((prev) => {
                      const next = !prev;
                      if (next) setAutoRestMode('SLEEP');
                      return next;
                    });
                  }}
                  onSelectKaiMaster={handleSelectKaiMaster}
                  onSelectOrUnlockKaiPlanet={handleSelectOrUnlockKaiPlanet}
                  onTrainAtAfterlifeNode={handleTrainAtAfterlifeNode}
                  onToggleAfterlifeAutoTrain={handleToggleAfterlifeAutoTrain}
                  onChangeAfterlifeAutoFocus={handleChangeAfterlifeAutoFocus}
                  onSelectAfterlifeAutoNode={handleSelectAfterlifeAutoNode}
                  onEnterSpiritTrial={handleEnterSpiritTrial}
                  onLeaveAfterlifeAsDivine={handleLeaveAfterlifeAsDivine}
                  onFaceKingYemmaJudgment={handleFaceKingYemmaJudgment}
                  onTravelAfterlifeZone={handleTravelAfterlifeZone}
                  onRestRecover={handleRestRecover}
                  onUpdateClothing={handleUpdateChamberClothing}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'TOURNAMENT' && (
                <TournamentsView
                  player={player}
                  onAdvanceWorldYears={handleAdvanceWorldYears}
                  onCompleteWorldTournament={handleCompleteWorldTournament}
                  onCompleteOtherworldTournament={handleCompleteOtherworldTournament}
                  onCompleteTournamentOfPower={handleCompleteTournamentOfPower}
                  onUpdateClothing={handleUpdateChamberClothing}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'DRAGON_BALLS' && (
                <DragonBallsView
                  player={player}
                  nowMs={nowMs}
                  onSearchDragonBalls={handleSearchDragonBalls}
                  onGrantWish={handleGrantWish}
                />
              )}
            </div>
          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#070B14] py-4 text-center text-xs text-slate-500">
        Saiyan Ascent · Multiversal Training, Saga Battles, Tournaments &amp; Dragon Balls · Progress autosaved locally
      </footer>

      <VolumeSettingsModal
        isOpen={volumeModalOpen}
        soundEnabled={soundEnabled}
        volumes={volumeSettings}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onChangeVolumes={(next, previewAmbient) => {
          soundEngine.setVolumes(next, previewAmbient);
          setVolumeSettings(soundEngine.getVolumes());
        }}
        onClose={() => setVolumeModalOpen(false)}
      />

      <ProfileModal
        isOpen={profileModalOpen}
        player={player}
        onUpdateIdentity={handleUpdateIdentity}
        onUpdateAlignment={handleUpdateAlignment}
        onUpdateClothing={handleUpdateChamberClothing}
        onOpenCharacterCreator={() => {
          soundEngine.playClick();
          setProfileModalOpen(false);
          setScreen('CHARACTER_CREATION');
        }}
        onClose={() => setProfileModalOpen(false)}
      />

      <AccessibilityModal
        isOpen={a11yModalOpen}
        settings={a11ySettings}
        onChange={setA11ySettings}
        onClose={() => setA11yModalOpen(false)}
      />

      <Windows11InstallerModal
        isOpen={win11InstallerOpen}
        onClose={() => setWin11InstallerOpen(false)}
      />

      <OfflineIndicator />
    </div>
  );
}
