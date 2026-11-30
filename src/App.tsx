import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Crown,
  Dices,
  Dna,
  Eye,
  Flame,
  Globe2,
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
  AccessibilitySettings,
  GAME_NAV_DESTINATIONS,
  getPlayerReadinessItems,
  loadAccessibilitySettings,
  saveAccessibilitySettings,
} from './data/gameReadiness';
import {
  AFTERLIFE_DURATION_MS,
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
  MAX_TRAINING_ACTIVITY_LOG,
  SAGA_BOSSES,
  TRAINING_GEAR,
  WARRIOR_RACES,
  ZENO_BOSS_POWER_LEVEL,
  applyLivingYearAgeEffects,
  computeDojoAutoCycleReward,
  formatDurationClock,
  formatFormMultiplier,
  formatPowerNumber,
  getActiveKaiPlanet,
  getAvailableFormsForPlayer,
  getEffectiveGravityConfig,
  getEffectivePowerLevel,
  getFormById,
  getFormsForRace,
  getKaiPlanetById,
  getMasteryLevel,
  getMaxUnlockedGravity,
  getPlayerAge,
  getRaceById,
  getSaiyanClassMeta,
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
  computePlanetaryTrainingReward,
  getActiveGalaxyPlanet,
  getGalaxyPlanetById,
} from './data/galaxyPlanets';
import {
  AfterlifeMapNode,
  computeAfterlifeNodeDrillReward,
} from './data/afterlifeMapData';
import {
  computeAfterlifeTickRates,
  getOtherworldKaiMaster,
  sanitizeOtherworldTraining,
} from './data/otherworldTrainingData';
import { TOURNAMENT_GAP_YEARS } from './data/tournamentData';
import {
  ActiveTab,
  DragonType,
  GalaxyPlanet,
  GameScreen,
  KaiPlanetId,
  OtherworldKaiMasterId,
  OtherworldTournamentEntry,
  OtherworldTrainingState,
  PlayerProgress,
  PowerHistoryEntry,
  SagaBoss,
  SaiyanClassId,
  SaiyanFormId,
  TopHistoryEntry,
  TournamentHistoryEntry,
  TrainingActivityEntry,
  WarriorRaceId,
  WishHistoryEntry,
} from './types/game';
import { VolumeSettings, soundEngine } from './utils/sound';

const SAVE_KEY = 'saiyan_ascent_save_v1';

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
  ageYears = 18
): PlayerProgress {
  const chosenRace = getRaceById(raceId);
  const bloodline = rollSaiyanBloodline(chosenRace.id);
  const startBasePL =
    bloodline.classMeta?.startingBasePL ?? INITIAL_PLAYER_PROGRESS.basePowerLevel;
  const statBonus = bloodline.classMeta?.startingStatBonus ?? 0;
  const clampedAge = Math.max(1, Math.min(9999, Math.round(ageYears)));

  const fresh: PlayerProgress = {
    ...INITIAL_PLAYER_PROGRESS,
    warriorName: warriorName.trim() || 'Kakarot',
    raceId: chosenRace.id,
    saiyanClass: bloodline.saiyanClass,
    hasLegendaryBloodline: bloodline.hasLegendaryBloodline,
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
    isDead: false,
    afterlifeEndsAt: null,
    afterlifeFallenTo: undefined,
    deathCause: undefined,
    afterlifeTraining: undefined,
    otherworldTraining: sanitizeOtherworldTraining(undefined),
    unlockedKaiPlanetIds: [...DEFAULT_UNLOCKED_KAI_PLANETS],
    unlockedGalaxyPlanetIds: ['dbz_earth'],
    defeatedBossIds: [],
    bossDefeatCounts: {},
    tournamentHistory: [],
    topHistory: [],
    otherworldHistory: [],
    dragonBallsCollected: [],
    namekDragonBallsCollected: [],
    superDragonBallsCollected: [],
    wishHistory: [],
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
      ? parsed.unlockedForms.filter((fid): fid is SaiyanFormId => typeof fid === 'string')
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
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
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

    const worldYear = sanitizeFiniteNumber(
      parsed.worldYear,
      INITIAL_PLAYER_PROGRESS.worldYear,
      1
    );
    const birthWorldYear =
      typeof parsed.birthWorldYear === 'number' && Number.isFinite(parsed.birthWorldYear)
        ? Math.round(parsed.birthWorldYear)
        : DEFAULT_PLAYER_BIRTH_YEAR;

    const basePowerLevel = sanitizeFiniteNumber(
      parsed.basePowerLevel,
      INITIAL_PLAYER_PROGRESS.basePowerLevel,
      1500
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

    // Afterlife & Otherworld Spirit sanitization: auto-revive if timer expired, clamp to 30m ceiling, and strip all spirit fields when alive
    const rawAfterlifeEndsAt =
      typeof parsed.afterlifeEndsAt === 'number' && Number.isFinite(parsed.afterlifeEndsAt)
        ? Math.min(parsed.afterlifeEndsAt, now + AFTERLIFE_DURATION_MS)
        : null;
    const isDead = Boolean(parsed.isDead) && (!rawAfterlifeEndsAt || rawAfterlifeEndsAt > now);
    const afterlifeEndsAt = isDead ? rawAfterlifeEndsAt : null;
    const afterlifeFallenTo =
      isDead && typeof parsed.afterlifeFallenTo === 'string'
        ? parsed.afterlifeFallenTo
        : undefined;
    const deathCause =
      isDead && (parsed.deathCause === 'BATTLE' || parsed.deathCause === 'NATURAL')
        ? parsed.deathCause
        : undefined;
    const afterlifeTraining = isDead
      ? {
          enabled:
            parsed.afterlifeTraining &&
            typeof parsed.afterlifeTraining === 'object' &&
            typeof (parsed.afterlifeTraining as Record<string, unknown>).enabled === 'boolean'
              ? Boolean((parsed.afterlifeTraining as Record<string, unknown>).enabled)
              : true,
          powerLevelGained: sanitizeFiniteNumber(
            (parsed.afterlifeTraining as Record<string, unknown> | undefined)?.powerLevelGained,
            0
          ),
          strengthGained: sanitizeFiniteNumber(
            (parsed.afterlifeTraining as Record<string, unknown> | undefined)?.strengthGained,
            0
          ),
          kiControlGained: sanitizeFiniteNumber(
            (parsed.afterlifeTraining as Record<string, unknown> | undefined)?.kiControlGained,
            0
          ),
          speedGained: sanitizeFiniteNumber(
            (parsed.afterlifeTraining as Record<string, unknown> | undefined)?.speedGained,
            0
          ),
          enduranceGained: sanitizeFiniteNumber(
            (parsed.afterlifeTraining as Record<string, unknown> | undefined)?.enduranceGained,
            0
          ),
          masteryXpGained: sanitizeFiniteNumber(
            (parsed.afterlifeTraining as Record<string, unknown> | undefined)?.masteryXpGained,
            0
          ),
          ticksCompleted: sanitizeFiniteNumber(
            (parsed.afterlifeTraining as Record<string, unknown> | undefined)?.ticksCompleted,
            0
          ),
        }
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
    const activeGalaxyPlanetId =
      typeof parsed.activeGalaxyPlanetId === 'string' &&
      unlockedGalaxyPlanetIds.includes(parsed.activeGalaxyPlanetId)
        ? parsed.activeGalaxyPlanetId
        : 'dbz_earth';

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

    const sanitizedProgress: PlayerProgress = {
      warriorName:
        typeof parsed.warriorName === 'string' && parsed.warriorName.trim()
          ? parsed.warriorName.trim().slice(0, 24)
          : INITIAL_PLAYER_PROGRESS.warriorName,
      raceId: validRaceId,
      saiyanClass,
      hasLegendaryBloodline,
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
          ? Math.floor(parsed.suppressedPowerLevel)
          : null,
      unlockedForms,
      formMastery: sanitizedFormMastery,
      activeGravityId,
      customGravityMultiplier,
      unlockedGravityIds,
      ownedGearIds,
      totalDrillsCompleted: sanitizeFiniteNumber(parsed.totalDrillsCompleted, 0, 0),
      maxWeightLifted: sanitizeFiniteNumber(parsed.maxWeightLifted, 0, 0),
      maxPushups: sanitizeFiniteNumber(parsed.maxPushups, 0, 0),
      maxSitups: sanitizeFiniteNumber(parsed.maxSitups, 0, 0),
      maxSpeedDrills: sanitizeFiniteNumber(parsed.maxSpeedDrills, 0, 0),
      worldYear,
      birthWorldYear,
      hasImmortality: Boolean(parsed.hasImmortality),
      hasGodhood: Boolean(parsed.hasGodhood),
      isDead,
      deathCause,
      afterlifeEndsAt,
      afterlifeFallenTo,
      afterlifeDeathsCount: sanitizeFiniteNumber(parsed.afterlifeDeathsCount, 0, 0),
      afterlifeTraining,
      otherworldTraining: sanitizeOtherworldTraining(
        parsed.otherworldTraining as Partial<OtherworldTrainingState> | undefined
      ),
      activeKaiPlanetId,
      unlockedKaiPlanetIds,
      activeGalaxyPlanetId,
      unlockedGalaxyPlanetIds,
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
  const [transformFlashKey, setTransformFlashKey] = useState<number>(0);
  const [shakeKey, setShakeKey] = useState<number>(0);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [trainingMode, setTrainingMode] = useState<'MANUAL' | 'AUTO'>('MANUAL');
  const [autoTrainingActive, setAutoTrainingActive] = useState<boolean>(false);
  const [autoTrainingFocus, setAutoTrainingFocus] = useState<AutoTrainFocus>('BALANCED');
  const [autoTrainStats, setAutoTrainStats] = useState<{
    cycles: number;
    totalPowerGained: number;
    statusText: string;
  }>({
    cycles: 0,
    totalPowerGained: 0,
    statusText: 'Ready to begin automatic chamber training.',
  });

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

  // Live 1-second clock + automated revival / stone expiry / Former Grand Priest exile timer
  useEffect(() => {
    const ticker = window.setInterval(() => {
      const t = Date.now();
      setNowMs(t);

      setPlayer((prev) => {
        let next = prev;
        let changed = false;

        if (prev.isDead && prev.afterlifeEndsAt && t >= prev.afterlifeEndsAt) {
          changed = true;
          next = {
            ...next,
            isDead: false,
            afterlifeEndsAt: null,
            afterlifeFallenTo: undefined,
            deathCause: undefined,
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

        return changed ? next : prev;
      });
    }, 1000);

    return () => window.clearInterval(ticker);
  }, [showTemporaryBanner]);

  // Keyboard shortcuts 1-8
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const handleShortcutKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (profileModalOpen || volumeModalOpen || a11yModalOpen) return;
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
  }, [screen, profileModalOpen, volumeModalOpen, a11yModalOpen]);

  // Automatic Afterlife Kai training loop while player is dead
  useEffect(() => {
    if (screen !== 'PLAYING' || !player.isDead) return;
    const afterlifeEnabled = player.afterlifeTraining?.enabled ?? true;
    if (!afterlifeEnabled) return;

    const timer = window.setInterval(() => {
      setPlayer((prev) => {
        if (!prev.isDead) return prev;
        const currAfterlife = prev.afterlifeTraining ?? { ...INITIAL_AFTERLIFE_TRAINING };
        if (!currAfterlife.enabled) return prev;

        const rates = computeAfterlifeTickRates(prev);
        const ow = sanitizeOtherworldTraining(prev.otherworldTraining);
        const masterCurr = ow.masterProgress[rates.masterId] ?? { xp: 0, drillsCompleted: 0 };
        const nextOw: OtherworldTrainingState = {
          activeMasterId: ow.activeMasterId,
          masterProgress: {
            ...ow.masterProgress,
            [rates.masterId]: {
              xp: masterCurr.xp + rates.spiritXpGain,
              drillsCompleted: masterCurr.drillsCompleted + 1,
            },
          },
        };

        let nextBasePL = prev.basePowerLevel + rates.powerGain;
        let nextZenkai = prev.zenkaiCharge + rates.zenkaiGain;
        let nextZenkaiCount = prev.zenkaiCount;
        let nextLog = prev.trainingActivityLog;

        if (prev.raceId === 'saiyan' && nextZenkai >= 100) {
          nextZenkai -= 100;
          nextZenkaiCount += 1;
          const zenkaiBonus = Math.round(nextBasePL * 0.08);
          nextBasePL += zenkaiBonus;
          nextLog = recordTrainingActivity(nextLog, {
            title: `Otherworld Zenkai #${nextZenkaiCount}`,
            detail: `+${formatPowerNumber(zenkaiBonus)} Base PL`,
            category: 'ZENKAI',
          });
        }

        const currMastery = prev.formMastery[prev.activeFormId] ?? 0;
        const nextMastery = Math.min(500, currMastery + rates.masteryGain);
        const nextWorldYear = prev.worldYear + 1;
        const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear, {
          strength: prev.strength + rates.strengthGain,
          kiControl: prev.kiControl + rates.kiGain,
          speed: prev.speed + rates.speedGain,
          endurance: prev.endurance + rates.enduranceGain,
        });

        const nextState: PlayerProgress = {
          ...prev,
          basePowerLevel: nextBasePL,
          strength: ageEffects.strength,
          kiControl: ageEffects.kiControl,
          maxKi: prev.maxKi + rates.kiGain * 2,
          speed: ageEffects.speed,
          endurance: ageEffects.endurance,
          zenkaiCharge: nextZenkai,
          zenkaiCount: nextZenkaiCount,
          worldYear: nextWorldYear,
          birthWorldYear: ageEffects.birthWorldYear,
          activeFormId: ageEffects.activeFormId,
          formMastery: {
            ...prev.formMastery,
            [prev.activeFormId]: nextMastery,
          },
          otherworldTraining: nextOw,
          afterlifeTraining: {
            enabled: true,
            powerLevelGained: currAfterlife.powerLevelGained + rates.powerGain,
            strengthGained: currAfterlife.strengthGained + rates.strengthGain,
            kiControlGained: currAfterlife.kiControlGained + rates.kiGain,
            speedGained: currAfterlife.speedGained + rates.speedGain,
            enduranceGained: currAfterlife.enduranceGained + rates.enduranceGain,
            masteryXpGained: currAfterlife.masteryXpGained + rates.masteryGain,
            ticksCompleted: currAfterlife.ticksCompleted + 1,
          },
          trainingActivityLog: nextLog,
          powerHistory: prev.powerHistory,
        };

        nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
          year: nextWorldYear,
          basePowerLevel: nextBasePL,
          effectivePL: getEffectivePowerLevel(nextState),
        });

        return nextState;
      });
    }, 4500);

    return () => window.clearInterval(timer);
  }, [screen, player.isDead, player.afterlifeTraining?.enabled]);

  // Automatic Dojo training loop when Auto Training is enabled
  useEffect(() => {
    if (screen !== 'PLAYING' || trainingMode !== 'AUTO' || !autoTrainingActive) {
      return;
    }

    const dojoAutoTimer = window.setInterval(() => {
      setPlayer((prev) => {
        const reward = computeDojoAutoCycleReward(prev, autoTrainingFocus);

        if (prev.stamina < reward.staminaCost) {
          const recovered = Math.min(prev.maxStamina, prev.stamina + 30);
          setAutoTrainStats((s) => ({
            ...s,
            statusText: `Auto-Meditating to recover Stamina (${Math.round(recovered)}/${prev.maxStamina})...`,
          }));
          return {
            ...prev,
            stamina: recovered,
          };
        }

        const isSaiyan = prev.raceId === 'saiyan';
        const {
          powerGain,
          strengthGain,
          kiGain,
          speedGain,
          enduranceGain,
          zeniGain,
          zenkaiGain,
          masteryGain,
        } = reward;

        let nextBasePL = prev.basePowerLevel + powerGain;
        let nextZenkai = prev.zenkaiCharge + zenkaiGain;
        let nextZenkaiCount = prev.zenkaiCount;

        let nextLog = prev.trainingActivityLog;
        if (isSaiyan && nextZenkai >= 100) {
          nextZenkai -= 100;
          nextZenkaiCount += 1;
          const zenkaiBonus = Math.round(nextBasePL * 0.08);
          nextBasePL += zenkaiBonus;
          nextLog = recordTrainingActivity(nextLog, {
            title: `Zenkai Breakthrough #${nextZenkaiCount}`,
            detail: `+${formatPowerNumber(zenkaiBonus)} Base PL`,
            category: 'ZENKAI',
          });
        }

        const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;
        const nextMasteryXp = Math.min(500, currentMastery + masteryGain);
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

        setAutoTrainStats((s) => ({
          cycles: s.cycles + 1,
          totalPowerGained: s.totalPowerGained + powerGain,
          statusText: `Auto-Trained (${autoTrainingFocus}): +${formatPowerNumber(powerGain)} PL · +${strengthGain} STR · +${kiGain} KI · +${speedGain} SPD · +${enduranceGain} END`,
        }));

        const nextWorldYear = prev.worldYear + 1;
        const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear, {
          strength: prev.strength + strengthGain,
          kiControl: prev.kiControl + kiGain,
          speed: prev.speed + speedGain,
          endurance: prev.endurance + enduranceGain,
        });
        if (ageEffects.ageAlertBanner) {
          showTemporaryBanner(ageEffects.ageAlertBanner);
        }

        const nextFormMastery = {
          ...prev.formMastery,
          [prev.activeFormId]: nextMasteryXp,
        };

        const nextState: PlayerProgress = {
          ...prev,
          basePowerLevel: nextBasePL,
          strength: ageEffects.strength,
          kiControl: ageEffects.kiControl,
          maxKi: prev.maxKi + kiGain * 2,
          speed: ageEffects.speed,
          endurance: ageEffects.endurance,
          stamina: Math.max(0, prev.stamina - reward.staminaCost),
          zeni: prev.zeni + zeniGain,
          zenkaiCharge: nextZenkai,
          zenkaiCount: nextZenkaiCount,
          totalDrillsCompleted: nextDrillsTotal,
          worldYear: nextWorldYear,
          birthWorldYear: ageEffects.birthWorldYear,
          activeFormId: ageEffects.activeFormId,
          trainingActivityLog: nextLog,
          formMastery: nextFormMastery,
          powerHistory: prev.powerHistory,
        };

        nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
          year: nextWorldYear,
          basePowerLevel: nextBasePL,
          effectivePL: getEffectivePowerLevel(nextState),
        });

        return nextState;
      });
    }, 4000);

    return () => window.clearInterval(dojoAutoTimer);
  }, [screen, trainingMode, autoTrainingActive, autoTrainingFocus, showTemporaryBanner]);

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
      const targetRace = getRaceById(raceId);
      const targetForms = getFormsForRace(raceId);
      const isTargetSaiyanBlood = isSaiyanBloodlineRace(raceId);
      const rolledBloodline = isTargetSaiyanBlood ? rollSaiyanBloodline(raceId) : null;

      setPlayer((prev) => {
        const raceChanged = prev.raceId !== raceId;
        const isFreshWarrior =
          prev.totalDrillsCompleted === 0 && prev.ownedGearIds.length === 0;

        const nextSaiyanClass = isTargetSaiyanBlood
          ? raceChanged || !prev.saiyanClass
            ? rolledBloodline?.saiyanClass
            : prev.saiyanClass
          : undefined;
        const nextLegendaryBloodline = isTargetSaiyanBlood
          ? raceChanged
            ? Boolean(rolledBloodline?.hasLegendaryBloodline)
            : Boolean(prev.hasLegendaryBloodline)
          : false;
        const nextClassMeta = getSaiyanClassMeta(nextSaiyanClass);

        const unlockedSet = new Set(prev.unlockedForms);
        unlockedSet.add(targetRace.baseFormId);
        if (!nextLegendaryBloodline) {
          unlockedSet.delete('lssj');
          unlockedSet.delete('lssj_fp');
          unlockedSet.delete('half_lssj');
          unlockedSet.delete('half_lssj_fp');
        }
        const nextUnlocked = Array.from(unlockedSet);

        let nextActiveFormId = prev.activeFormId;
        if (raceChanged) {
          const unlockedForRace = targetForms.filter(
            (f) =>
              unlockedSet.has(f.id) &&
              (!f.requiresLegendaryBloodline || nextLegendaryBloodline)
          );
          nextActiveFormId =
            unlockedForRace.length > 0
              ? unlockedForRace[unlockedForRace.length - 1].id
              : targetRace.baseFormId;
        } else {
          const activeMeta = getFormById(nextActiveFormId, raceId);
          if (activeMeta.requiresLegendaryBloodline && !nextLegendaryBloodline) {
            nextActiveFormId = targetRace.baseFormId;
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
          nextActiveFormId = targetRace.baseFormId;
        }

        const applyFreshClassStats = raceChanged && isFreshWarrior;
        const nextBasePL = applyFreshClassStats
          ? nextClassMeta?.startingBasePL ?? INITIAL_PLAYER_PROGRESS.basePowerLevel
          : prev.basePowerLevel;
        const nextStatBonus = nextClassMeta?.startingStatBonus ?? 0;

        return {
          ...prev,
          warriorName: cleanedName,
          raceId,
          saiyanClass: nextSaiyanClass,
          hasLegendaryBloodline: nextLegendaryBloodline,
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
            [targetRace.baseFormId]: Math.max(100, prev.formMastery[targetRace.baseFormId] ?? 100),
          },
        };
      });

      const ageSuffix =
        typeof ageYears === 'number' ? ` · ${Math.min(9999, Math.round(ageYears))} yrs` : '';
      const bloodlineNote =
        rolledBloodline?.classMeta && player.raceId !== raceId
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
    [player.raceId, showTemporaryBanner]
  );

  const handleCompleteDrill = (reward: DrillRewardPayload) => {
    setShakeKey((k) => k + 1);
    setPlayer((prev) => {
      const androidPowerBonus = prev.raceId === 'android' ? 1.12 : 1;
      const friezaStrBonus = prev.raceId === 'frieza' ? 1.15 : 1;
      const humanKiSpdBonus = prev.raceId === 'human' ? 1.15 : 1;
      const namekEndBonus = prev.raceId === 'namekian' ? 1.15 : 1;
      const isSaiyan = prev.raceId === 'saiyan';

      // Keep early 1x gains slow and let gains ramp up as Base PL & planets rise
      const earlyDamping =
        prev.basePowerLevel < 15000
          ? 0.32 + (prev.basePowerLevel / 15000) * 0.68
          : 1;
      const activeGalaxy = getActiveGalaxyPlanet(prev);
      const activeKai = getActiveKaiPlanet(prev);
      const worldBonus = 1 + (activeGalaxy.powerMultiplier - 1) * 0.25 + (activeKai.powerMultiplier - 1) * 0.15;

      const powerGain = Math.max(
        3,
        Math.round(reward.powerGain * androidPowerBonus * 0.48 * earlyDamping * worldBonus)
      );
      const strengthGain = Math.round(reward.strengthGain * friezaStrBonus);
      const kiGain = Math.round(reward.kiGain * humanKiSpdBonus);
      const speedGain = Math.round(reward.speedGain * humanKiSpdBonus);
      const enduranceGain = Math.round(reward.enduranceGain * namekEndBonus);
      const zeniGain = Math.round(reward.zeniGain * androidPowerBonus * activeGalaxy.zeniMultiplier);
      const zenkaiGain = isSaiyan ? Math.round(reward.zenkaiGain * 1.15) : 0;
      const staminaCost = Math.max(1, Math.round(reward.staminaCost));

      let nextBasePL = prev.basePowerLevel + powerGain;
      let nextZenkai = prev.zenkaiCharge + zenkaiGain;
      let nextZenkaiCount = prev.zenkaiCount;

      let nextLog = prev.trainingActivityLog;
      let highPriorityBanner = false;
      if (isSaiyan && nextZenkai >= 100) {
        nextZenkai -= 100;
        nextZenkaiCount += 1;
        const zenkaiBonus = Math.round(nextBasePL * 0.08);
        nextBasePL += zenkaiBonus;
        highPriorityBanner = true;
        showTemporaryBanner(
          `Zenkai Breakthrough! Base Power surged by +${formatPowerNumber(zenkaiBonus)}.`
        );
        nextLog = recordTrainingActivity(nextLog, {
          title: `Zenkai Breakthrough #${nextZenkaiCount}`,
          detail: `+${formatPowerNumber(zenkaiBonus)} Base PL`,
          category: 'ZENKAI',
        });
      }

      const activeGrav = getEffectiveGravityConfig(prev);
      const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;
      const nextMasteryXp = Math.min(
        500,
        currentMastery +
          Math.max(1, Math.round(5 * (prev.raceId === 'half_saiyan' ? 1.2 : 1)))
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

      const nextWorldYear = prev.worldYear + 1;
      const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear, {
        strength: prev.strength + strengthGain,
        kiControl: prev.kiControl + kiGain,
        speed: prev.speed + speedGain,
        endurance: prev.endurance + enduranceGain,
      });

      if (!highPriorityBanner && ageEffects.ageAlertBanner) {
        showTemporaryBanner(ageEffects.ageAlertBanner);
      }

      const nextFormMastery = {
        ...prev.formMastery,
        [prev.activeFormId]: nextMasteryXp,
      };

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        strength: ageEffects.strength,
        kiControl: ageEffects.kiControl,
        maxKi: prev.maxKi + kiGain * 2,
        speed: ageEffects.speed,
        endurance: ageEffects.endurance,
        stamina: Math.max(0, prev.stamina - staminaCost),
        zeni: prev.zeni + zeniGain,
        zenkaiCharge: nextZenkai,
        zenkaiCount: nextZenkaiCount,
        totalDrillsCompleted: nextDrillsTotal,
        maxWeightLifted: Math.max(prev.maxWeightLifted ?? 0, reward.weightLiftedLbs ?? 0),
        maxPushups: Math.max(prev.maxPushups ?? 0, reward.pushupsCount ?? 0),
        maxSitups: Math.max(prev.maxSitups ?? 0, reward.situpsCount ?? 0),
        maxSpeedDrills: Math.max(prev.maxSpeedDrills ?? 0, reward.speedScore ?? 0),
        worldYear: nextWorldYear,
        birthWorldYear: ageEffects.birthWorldYear,
        activeFormId: ageEffects.activeFormId,
        trainingActivityLog: nextLog,
        formMastery: nextFormMastery,
        powerHistory: prev.powerHistory,
      };

      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: nextWorldYear,
        basePowerLevel: nextBasePL,
        effectivePL: getEffectivePowerLevel(nextState),
      });

      return nextState;
    });
  };

  const handleSelectGravity = (gravityId: string) => {
    const tier = GRAVITY_TIERS.find((g) => g.id === gravityId);
    setPlayer((prev) => ({
      ...prev,
      activeGravityId: gravityId,
      customGravityMultiplier: tier ? tier.multiplier : prev.customGravityMultiplier,
    }));
  };

  const handleSetCustomGravity = (multiplier: number) => {
    setPlayer((prev) => {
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
    const tier = GRAVITY_TIERS.find((g) => g.id === gravityId);
    if (!tier) return;
    setPlayer((prev) => {
      if (prev.unlockedGravityIds.includes(gravityId)) return prev;
      if (prev.zeni < tier.costZeni || prev.basePowerLevel < tier.requiredBasePL) return prev;
      return {
        ...prev,
        zeni: prev.zeni - tier.costZeni,
        unlockedGravityIds: [...prev.unlockedGravityIds, gravityId],
        activeGravityId: gravityId,
        customGravityMultiplier: tier.multiplier,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Mastered Gravity x${tier.multiplier}`,
          detail: `${tier.name} · ${tier.gainBoost}x Yield`,
          category: 'GRAVITY',
        }),
      };
    });
    showTemporaryBanner(`Unlocked ${tier.name}!`);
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

  const handleRestRecover = () => {
    setPlayer((prev) => ({
      ...prev,
      stamina: prev.maxStamina,
    }));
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

  // ----- Galaxy Map Handlers -----
  const handleUnlockAndTravelPlanet = (planetId: string) => {
    const planet = getGalaxyPlanetById(planetId);
    setPlayer((prev) => {
      const unlocked = prev.unlockedGalaxyPlanetIds.includes(planet.id);
      if (unlocked) {
        showTemporaryBanner(`Traveled to ${planet.name} (${planet.era}).`);
        return {
          ...prev,
          activeGalaxyPlanetId: planet.id,
        };
      }
      if (prev.basePowerLevel < planet.requiredBasePL || prev.zeni < planet.travelCostZeni) {
        return prev;
      }
      showTemporaryBanner(`Charted & arrived at ${planet.name} (${planet.era})!`);
      return {
        ...prev,
        zeni: prev.zeni - planet.travelCostZeni,
        unlockedGalaxyPlanetIds: [...prev.unlockedGalaxyPlanetIds, planet.id],
        activeGalaxyPlanetId: planet.id,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Charted ${planet.name}`,
          detail: `${planet.era} · ${planet.powerMultiplier}x PL Yield`,
          category: 'REALM',
        }),
      };
    });
  };

  const handleTrainOnPlanet = (planet: GalaxyPlanet): { summary: string } => {
    const reward = computePlanetaryTrainingReward(player, planet);
    if (player.stamina < reward.staminaCost) {
      return { summary: 'Low stamina — meditate or use a Senzu Bean first.' };
    }

    let summary = `${planet.name} Drill: +${formatPowerNumber(reward.powerGain)} Base PL · +${reward.zeniGain.toLocaleString()} Zeni`;
    let discoveredBallNote: string | null = null;

    const dropRoll = Math.random();
    let dropSet: DragonType | null = null;
    if (dropRoll < planet.dragonDropBonus) {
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
      let nextBasePL = prev.basePowerLevel + reward.powerGain;
      let nextZenkai = prev.zenkaiCharge + reward.zenkaiGain;
      let nextZenkaiCount = prev.zenkaiCount;
      let nextLog = prev.trainingActivityLog;

      if (prev.raceId === 'saiyan' && nextZenkai >= 100) {
        nextZenkai -= 100;
        nextZenkaiCount += 1;
        const zenkaiBonus = Math.round(nextBasePL * 0.08);
        nextBasePL += zenkaiBonus;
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

      const nextWorldYear = prev.worldYear + 1;
      const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear, {
        strength: prev.strength + reward.strengthGain,
        kiControl: prev.kiControl + reward.kiGain,
        speed: prev.speed + reward.speedGain,
        endurance: prev.endurance + reward.enduranceGain,
      });

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        strength: ageEffects.strength,
        kiControl: ageEffects.kiControl,
        maxKi: prev.maxKi + reward.kiGain * 2,
        speed: ageEffects.speed,
        endurance: ageEffects.endurance,
        stamina: Math.max(0, prev.stamina - reward.staminaCost),
        zeni: prev.zeni + reward.zeniGain,
        zenkaiCharge: nextZenkai,
        zenkaiCount: nextZenkaiCount,
        totalDrillsCompleted: prev.totalDrillsCompleted + 1,
        worldYear: nextWorldYear,
        birthWorldYear: ageEffects.birthWorldYear,
        activeFormId: ageEffects.activeFormId,
        dragonBallsCollected: earthBalls,
        namekDragonBallsCollected: namekBalls,
        superDragonBallsCollected: superBalls,
        trainingActivityLog: nextLog,
        powerHistory: prev.powerHistory,
      };

      nextState.powerHistory = appendPowerHistory(prev.powerHistory, {
        year: nextWorldYear,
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

  const handleChallengePlanetBoss = (bossId: string) => {
    setPendingBattleBossId(bossId);
    setActiveTab('BATTLES');
  };

  // ----- Afterlife & Kai Handlers -----
  const handleSelectKaiMaster = (masterId: OtherworldKaiMasterId) => {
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
    const reward = computeAfterlifeNodeDrillReward(player, node);
    if (player.stamina < reward.staminaCost) {
      return { summary: 'Low stamina — meditate or use a Senzu Bean first.' };
    }
    const summary = `${node.name}: +${formatPowerNumber(reward.powerGain)} Base PL · +${reward.masteryGain} Mastery XP · +${reward.spiritXpGain} Spirit XP`;
    setShakeKey((k) => k + 1);

    setPlayer((prev) => {
      const ow = sanitizeOtherworldTraining(prev.otherworldTraining);
      const activeId = reward.targetMasterId ?? ow.activeMasterId;
      const currMasterProg = ow.masterProgress[activeId] ?? { xp: 0, drillsCompleted: 0 };
      const nextBasePL = prev.basePowerLevel + reward.powerGain;
      const nextWorldYear = prev.worldYear + 1;
      const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear, {
        strength: prev.strength + reward.strengthGain,
        kiControl: prev.kiControl + reward.kiGain,
        speed: prev.speed + reward.speedGain,
        endurance: prev.endurance + reward.enduranceGain,
      });

      const currMastery = prev.formMastery[prev.activeFormId] ?? 0;
      const nextMastery = Math.min(500, currMastery + reward.masteryGain);

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        strength: ageEffects.strength,
        kiControl: ageEffects.kiControl,
        maxKi: prev.maxKi + reward.kiGain * 2,
        speed: ageEffects.speed,
        endurance: ageEffects.endurance,
        stamina: Math.max(0, prev.stamina - reward.staminaCost),
        zeni: prev.zeni + reward.zeniGain,
        totalDrillsCompleted: prev.totalDrillsCompleted + 1,
        worldYear: nextWorldYear,
        birthWorldYear: ageEffects.birthWorldYear,
        activeFormId: ageEffects.activeFormId,
        formMastery: {
          ...prev.formMastery,
          [prev.activeFormId]: nextMastery,
        },
        otherworldTraining: {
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
          detail: `+${formatPowerNumber(reward.powerGain)} PL · +${reward.spiritXpGain} Spirit XP`,
          category: 'REALM',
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

    return { summary };
  };

  const handleToggleAfterlifeAutoTrain = () => {
    setPlayer((prev) => {
      if (!prev.isDead) return prev;
      const curr = prev.afterlifeTraining ?? { ...INITIAL_AFTERLIFE_TRAINING };
      return {
        ...prev,
        afterlifeTraining: {
          ...curr,
          enabled: !curr.enabled,
        },
      };
    });
  };

  const handleEnterSpiritTrial = () => {
    setPlayer((prev) => {
      if (prev.isDead) return prev;
      return {
        ...prev,
        isDead: true,
        deathCause: 'BATTLE',
        afterlifeEndsAt: Date.now() + AFTERLIFE_DURATION_MS,
        afterlifeFallenTo: 'Voluntary Spirit Trial',
        afterlifeDeathsCount: prev.afterlifeDeathsCount + 1,
        afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING },
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: 'Entered Otherworld Spirit Trial',
          detail: '30m Otherworld Spirit · Eligible for Otherworld Tournament',
          category: 'REALM',
        }),
      };
    });
    showTemporaryBanner(
      'Crossed into Otherworld as a Spirit for 30 minutes (or revive anytime via Dragon Balls).'
    );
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
      const nextBasePL = prev.basePowerLevel + result.powerGain;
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
      const nextBasePL = prev.basePowerLevel + result.powerGain;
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
      const nextBasePL = prev.basePowerLevel + result.powerGain;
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
    setPlayer((prev) => {
      const nextBasePL = prev.basePowerLevel + boss.rewardPowerBoost;
      const defeatedSet = new Set(prev.defeatedBossIds);
      defeatedSet.add(boss.id);

      const becameOrDefendedGrandPriest = Boolean(boss.isGrandPriest);
      const nextExileEnds = becameOrDefendedGrandPriest
        ? Date.now() + GRAND_PRIEST_EXILE_MS
        : prev.formerGrandPriestOtherworldEndsAt;

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePL,
        zeni: prev.zeni + boss.rewardZeni,
        senzuBeans: prev.senzuBeans + boss.rewardSenzu,
        totalBattlesWon: prev.totalBattlesWon + 1,
        totalDamageDealt: prev.totalDamageDealt + Math.round(damageDealt),
        defeatedBossIds: Array.from(defeatedSet),
        bossDefeatCounts: {
          ...prev.bossDefeatCounts,
          [boss.id]: (prev.bossDefeatCounts[boss.id] ?? 0) + 1,
        },
        isGrandPriest: becameOrDefendedGrandPriest ? true : prev.isGrandPriest,
        formerGrandPriestOtherworldEndsAt: nextExileEnds,
        formerGrandPriestReadyToChallenge: becameOrDefendedGrandPriest
          ? false
          : prev.formerGrandPriestReadyToChallenge,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: becameOrDefendedGrandPriest
            ? isGrandPriestRematch
              ? 'Defended Grand Priest Title!'
              : 'Ascended as New Grand Priest!'
            : `Defeated ${boss.name}`,
          detail: `+${formatPowerNumber(boss.rewardPowerBoost)} PL · +${boss.rewardZeni.toLocaleString()} Zeni`,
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

    if (boss.isGrandPriest) {
      showTemporaryBanner(
        isGrandPriestRematch
          ? 'Title defended! The Former Grand Priest retreats into Otherworld for another 1 week.'
          : 'You defeated the Grand Priest and ascended as the New Grand Priest! He vanished into Otherworld for 1 week before returning to challenge you.'
      );
    } else {
      showTemporaryBanner(
        `Victory over ${boss.name}! +${formatPowerNumber(boss.rewardPowerBoost)} Base PL · +${boss.rewardZeni.toLocaleString()} Zeni.`
      );
    }
  };

  const handlePlayerDeath = (defeatedBy: string) => {
    setShakeKey((k) => k + 1);
    setPlayer((prev) => ({
      ...prev,
      isDead: true,
      deathCause: 'BATTLE',
      afterlifeEndsAt: Date.now() + AFTERLIFE_DURATION_MS,
      afterlifeFallenTo: defeatedBy,
      afterlifeDeathsCount: prev.afterlifeDeathsCount + 1,
      afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING },
      stamina: prev.maxStamina,
      trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
        title: `Fell in Battle vs ${defeatedBy}`,
        detail: 'Otherworld Spirit active · Pick a Kai mentor in Afterlife',
        category: 'REALM',
      }),
    }));
    showTemporaryBanner(
      `Defeated by ${defeatedBy}! You must wait 30 minutes in Otherworld to return to life—or use Dragon Balls to resurrect immediately.`
    );
  };

  const handleGrandPriestRematchLoss = () => {
    setShakeKey((k) => k + 1);
    setPlayer((prev) => ({
      ...prev,
      isGrandPriest: false,
      formerGrandPriestOtherworldEndsAt: null,
      formerGrandPriestReadyToChallenge: false,
      isDead: true,
      deathCause: 'BATTLE',
      afterlifeEndsAt: Date.now() + AFTERLIFE_DURATION_MS,
      afterlifeFallenTo: 'Former Grand Priest',
      afterlifeDeathsCount: prev.afterlifeDeathsCount + 1,
      afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING },
      stamina: prev.maxStamina,
      trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
        title: 'Lost Grand Priest Title',
        detail: 'The Former Grand Priest reclaimed his throne!',
        category: 'BATTLE',
      }),
    }));
    showTemporaryBanner(
      'The Former Grand Priest defeated you and reclaimed his throne! Wait 30 minutes in Otherworld or resurrect via Dragon Balls.'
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
    if (player.stamina < 12) {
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
      stamina: Math.max(0, prev.stamina - 12),
      dragonBallsCollected: dragonType === 'EARTH' ? updated : prev.dragonBallsCollected,
      namekDragonBallsCollected: dragonType === 'NAMEK' ? updated : prev.namekDragonBallsCollected,
      superDragonBallsCollected: dragonType === 'SUPER' ? updated : prev.superDragonBallsCollected,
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

    const dragonLabel = isEarth ? 'Shenron' : isNamek ? 'Porunga' : 'Super Shenron';

    setTransformFlashKey((k) => k + 1);
    setPlayer((prev) => {
      let nextBasePL = prev.basePowerLevel;
      let nextStrength = prev.strength;
      let nextKi = prev.kiControl;
      let nextSpeed = prev.speed;
      let nextEndurance = prev.endurance;
      let nextZeni = prev.zeni;
      let nextSenzu = prev.senzuBeans;
      let nextBirthYear = prev.birthWorldYear;
      let nextHasGodhood = prev.hasGodhood;
      let nextHasImmortality = prev.hasImmortality;
      let nextIsDead = prev.isDead;
      let nextAfterlifeEndsAt = prev.afterlifeEndsAt;
      let nextAfterlifeFallenTo = prev.afterlifeFallenTo;
      let nextDeathCause = prev.deathCause;
      let nextAfterlifeTraining = prev.afterlifeTraining;

      let wishTitle = '';
      let outcomeSummary = '';

      if (wishId === 'STRONGER_THAN_ZENO') {
        const zenoTarget = Math.ceil(ZENO_BOSS_POWER_LEVEL * 1.15);
        nextBasePL = Math.max(prev.basePowerLevel, zenoTarget);
        nextStrength = Math.max(prev.strength, 1500);
        nextKi = Math.max(prev.kiControl, 1500);
        nextSpeed = Math.max(prev.speed, 1500);
        nextEndurance = Math.max(prev.endurance, 1500);
        wishTitle = 'Become Stronger Than Zeno';
        outcomeSummary = `Base Power elevated to ${formatPowerNumber(nextBasePL)} (exceeds Grand Zeno's PL; Zeno remains undefeatable in battle).`;
      } else if (wishId === 'GODHOOD') {
        nextHasGodhood = true;
        nextStrength += 120;
        nextKi += 120;
        nextSpeed += 120;
        nextEndurance += 120;
        wishTitle = 'Grant Divine Godhood';
        outcomeSummary = 'Biological aging frozen forever & +120 All Core Stats.';
      } else if (wishId === 'IMMORTALITY') {
        nextHasImmortality = true;
        nextEndurance += 160;
        wishTitle = 'Grant Eternal Immortality';
        outcomeSummary = 'Ageless vitality & +160 Endurance granted.';
      } else if (wishId === 'REVIVE_AFTERLIFE') {
        nextIsDead = false;
        nextAfterlifeEndsAt = null;
        nextAfterlifeFallenTo = undefined;
        nextDeathCause = undefined;
        nextAfterlifeTraining = undefined;
        wishTitle = 'Revive from Afterlife';
        outcomeSummary = 'Returned to life — Otherworld Spirit completely removed.';
      } else if (wishId === 'YOUTH_18') {
        nextBirthYear = prev.worldYear - 18;
        wishTitle = 'Restore Youth (Age 18)';
        outcomeSummary = 'Biological age restored to prime 18 yrs; age seals cleared.';
      } else if (wishId === 'SURGE_POWER') {
        const mult = isSuper ? 1.25 : isNamek ? 0.65 : 0.45;
        const boost = Math.max(5000, Math.round(prev.basePowerLevel * mult));
        nextBasePL += boost;
        nextStrength += isSuper ? 90 : 40;
        nextKi += isSuper ? 90 : 40;
        nextSpeed += isSuper ? 90 : 40;
        nextEndurance += isSuper ? 90 : 40;
        wishTitle = 'Awaken Latent Power Surge';
        outcomeSummary = `+${formatPowerNumber(boost)} Base Power Level & Core Stats.`;
      } else if (wishId === 'FORTUNE_SENZU') {
        const zeniAdd = isSuper ? 5000000 : isNamek ? 750000 : 250000;
        const senzuAdd = isSuper ? 12 : isNamek ? 6 : 4;
        nextZeni += zeniAdd;
        nextSenzu += senzuAdd;
        wishTitle = 'Fortune & Senzu Cache';
        outcomeSummary = `+${zeniAdd.toLocaleString()} Zeni & +${senzuAdd} Senzu Beans.`;
      } else if (wishId === 'RESET_POWER_LEVEL') {
        nextBasePL = 1500;
        setAutoTrainingActive(false);
        setAutoTrainStats({
          cycles: 0,
          totalPowerGained: 0,
          statusText: 'Power Level reset to 1,500 — ready for fresh training.',
        });
        wishTitle = 'Reset Power Level (1,500)';
        outcomeSummary = 'Base Power Level and auto-training gain counters reset to 1,500.';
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
        zeni: nextZeni,
        senzuBeans: nextSenzu,
        stamina: prev.maxStamina,
        birthWorldYear: nextBirthYear,
        hasGodhood: nextHasGodhood,
        hasImmortality: nextHasImmortality,
        isDead: nextIsDead,
        afterlifeEndsAt: nextAfterlifeEndsAt,
        afterlifeFallenTo: nextAfterlifeFallenTo,
        deathCause: nextDeathCause,
        afterlifeTraining: nextAfterlifeTraining,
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
    setHasExistingSave(false);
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

  return (
    <div className="min-h-screen bg-[#0B101B] text-slate-100 flex flex-col">
      <a
        href="#main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-amber-500 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-slate-950"
      >
        Skip to game workspace
      </a>

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0B101B]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
          {/* Zone 1: Wordmark */}
          <button
            type="button"
            onClick={() => setScreen('TITLE_MENU')}
            className="font-display text-2xl font-bold tracking-wide text-amber-400 whitespace-nowrap shrink-0 rounded"
          >
            Saiyan Ascent
          </button>

          {/* Zone 2: Focused Primary Links */}
          {screen === 'PLAYING' ? (
            <nav
              aria-label="Primary sections"
              className="hidden md:flex items-center gap-6 text-sm font-medium"
            >
              {primaryHeaderTabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab(item.id);
                  }}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    activeTab === item.id
                      ? 'border-amber-400 text-white'
                      : 'border-transparent text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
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

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            {screen === 'PLAYING' ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setScreen('TITLE_MENU');
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                Main Menu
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

      {/* Title Menu Screen */}
      {screen === 'TITLE_MENU' ? (
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-10 space-y-12">
          <section className="grid gap-8 lg:grid-cols-12 items-stretch rounded-2xl border border-slate-800 bg-[#111827] overflow-hidden">
            <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <p className="text-xs font-medium text-amber-400">
                  Galaxy · Afterlife · Tournaments · Saga Battles · Dragon Balls
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white [text-wrap:balance]">
                  Train Across the Cosmos. Ascend Past the Grand Priest.
                </h1>
                <p className="text-sm leading-relaxed text-slate-300 max-w-xl">
                  Forge your fighter across 7 races, chart DBZ/DBGT/DBS worlds, pick a Kai mentor in Otherworld, battle through Saga bosses up to the Grand Priest and undefeatable Zeno, win Tournaments, and summon Shenron, Porunga, or Super Shenron.
                </p>
              </div>

              {/* Warrior Name, Age & Race Selector */}
              <div className="rounded-xl border border-slate-800 bg-[#0B101B] p-4 space-y-3">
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
                  <p className="text-xs font-semibold text-slate-300 mb-1.5">Warrior Race</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {WARRIOR_RACES.map((r) => {
                      const selected = player.raceId === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => handleUpdateIdentity(player.warriorName, r.id)}
                          className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                            selected
                              ? `${r.borderColor} ${r.badgeBg}`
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
                    onClick={() => handleCreateRandomSaiyan(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-lime-500/50 bg-lime-500/15 px-4 py-3 text-sm font-semibold text-lime-200 hover:bg-lime-500/25 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Dices className="h-4 w-4 text-lime-300" />
                    Create Random Saiyan
                  </button>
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

            <div className="lg:col-span-6 relative min-h-[300px] bg-slate-950">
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
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#111827] via-transparent to-transparent lg:block hidden" />
            </div>
          </section>

          {/* Core Pillars Breakdown */}
          <section id="how-it-works" className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-2">
              <p className="font-display text-xl text-amber-400">01. Dojo &amp; Transformations</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Train across 8 interactive drills or auto-chamber loops (1x–500x), unlock rare Legendary SSJ bloodline forms, and master 7 warrior races.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-2">
              <p className="font-display text-xl text-sky-400">02. Galaxy &amp; Afterlife Maps</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Explore {GALAXY_PLANETS.length} DBZ, DBGT, and DBS planets or enter Otherworld’s Kai planets, Grand Kai Palace, and pick which Kai trains you upon death.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-2">
              <p className="font-display text-xl text-rose-400">03. Sagas, Grand Priest &amp; Zeno</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Battle DB, DBZ (with the Ginyu Force), DBGT, and DBS foes. Defeat the Grand Priest to claim his title—he returns in 1 week for a rematch—while Zeno can never be defeated.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-2">
              <p className="font-display text-xl text-emerald-400">04. Tournaments &amp; Dragon Balls</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Compete in the 5-year World Tournament, dead-only Otherworld Tournament, and Tournament of Power, or gather Earth, Namek &amp; Super Dragon Balls to surpass Zeno’s Power Level.
              </p>
            </div>
          </section>

          {/* Transformation Showcase Strip */}
          <section
            id="transformations-preview"
            className="rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-4"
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
                  className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5 space-y-1"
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
          className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-5 space-y-5"
        >
          {/* Compact Workspace Control & Readiness Bar */}
          <section className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* All 8 Game Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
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
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'border-amber-400 bg-amber-500 text-slate-950'
                          : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{dest.shortLabel}</span>
                      {a11ySettings.showKeyboardHints && (
                        <kbd
                          className={`rounded px-1.5 py-0.5 font-mono-tabular text-[10px] ${
                            isActive
                              ? 'bg-slate-950/20 text-slate-950'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {dest.shortcut}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Utility Actions */}
              <div className="flex flex-wrap items-center gap-2">
                {player.isGrandPriest && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 px-2 whitespace-nowrap shrink-0">
                    <Crown className="h-3.5 w-3.5 text-amber-300" />
                    {player.formerGrandPriestReadyToChallenge
                      ? 'Rematch Ready!'
                      : formerGpSecRemaining > 0
                      ? `Grand Priest · Rematch ${formatDurationClock(formerGpSecRemaining)}`
                      : 'New Grand Priest'}
                  </span>
                )}
                {player.isDead && (
                  <span className="text-xs font-semibold text-cyan-300 px-2 whitespace-nowrap shrink-0">
                    Otherworld Spirit ({formatDurationClock(afterlifeSecRemaining)})
                  </span>
                )}
                {trainingMode === 'AUTO' && autoTrainingActive && (
                  <span className="text-xs font-medium text-emerald-300 px-2 whitespace-nowrap shrink-0">
                    Auto-Train · +{formatPowerNumber(autoTrainStats.totalPowerGained)} PL
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setProfileModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <User className="h-3.5 w-3.5 text-amber-400" />
                  Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setA11yModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Eye className="h-3.5 w-3.5 text-cyan-400" />
                  Display
                </button>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-slate-500" />
                  )}
                  {soundEnabled ? 'Sound On' : 'Sound Off'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setVolumeModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
                  Volume
                </button>
              </div>
            </div>

            {/* Readiness Notices & Event Banner */}
            {(bannerMessage || readinessItems.length > 0) && (
              <div className="flex flex-col gap-2 border-t border-slate-800/80 pt-2.5">
                {bannerMessage && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-lg border border-amber-500/40 bg-amber-950/35 px-3.5 py-2 text-xs font-medium text-amber-200"
                  >
                    {bannerMessage}
                  </div>
                )}

                {readinessItems.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {readinessItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setActiveTab(item.targetTab);
                        }}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs text-left transition-colors ${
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

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Left Column: Persistent Fighter Stage */}
            <div className="lg:col-span-4 lg:sticky lg:top-20">
              <FighterStage
                player={player}
                transformFlashKey={transformFlashKey}
                shakeKey={shakeKey}
                onSelectForm={handleSelectForm}
                onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                onSetSuppressedPowerLevel={handleSetSuppressedPowerLevel}
                onNavigateTab={setActiveTab}
              />
            </div>

            {/* Right Column: Active Game View */}
            <div className="lg:col-span-8 min-w-0">
              {activeTab === 'DOJO' && (
                <TrainingDojo
                  player={player}
                  trainingMode={trainingMode}
                  autoTrainingActive={autoTrainingActive}
                  autoTrainingFocus={autoTrainingFocus}
                  autoTrainStats={autoTrainStats}
                  onChangeTrainingMode={handleChangeTrainingMode}
                  onToggleAutoTraining={() => setAutoTrainingActive((a) => !a)}
                  onChangeAutoFocus={setAutoTrainingFocus}
                  onCompleteDrill={handleCompleteDrill}
                  onSelectGravity={handleSelectGravity}
                  onSetCustomGravity={handleSetCustomGravity}
                  onBuyGravity={handleBuyGravity}
                  onBuyGear={handleBuyGear}
                  onRestRecover={handleRestRecover}
                  onUseSenzu={handleUseSenzu}
                  onBuySenzu={handleBuySenzu}
                  onNavigateTab={setActiveTab}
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
                  onCreateRandomSaiyan={() => handleCreateRandomSaiyan(false)}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'BATTLES' && (
                <SagaBattleArena
                  player={player}
                  nowMs={nowMs}
                  initialBossId={pendingBattleBossId}
                  onConsumeInitialBoss={() => setPendingBattleBossId(null)}
                  onSelectForm={handleSelectForm}
                  onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                  onUseSenzu={handleUseSenzu}
                  onBattleVictory={handleBattleVictory}
                  onPlayerDeath={handlePlayerDeath}
                  onGrandPriestRematchLoss={handleGrandPriestRematchLoss}
                />
              )}

              {activeTab === 'PLANETS' && (
                <GalaxyMapView
                  player={player}
                  onUnlockAndTravelPlanet={handleUnlockAndTravelPlanet}
                  onTrainOnPlanet={handleTrainOnPlanet}
                  onChallengePlanetBoss={handleChallengePlanetBoss}
                />
              )}

              {activeTab === 'OTHERWORLD' && (
                <AfterlifeView
                  player={player}
                  nowMs={nowMs}
                  onSelectKaiMaster={handleSelectKaiMaster}
                  onSelectOrUnlockKaiPlanet={handleSelectOrUnlockKaiPlanet}
                  onTrainAtAfterlifeNode={handleTrainAtAfterlifeNode}
                  onToggleAfterlifeAutoTrain={handleToggleAfterlifeAutoTrain}
                  onEnterSpiritTrial={handleEnterSpiritTrial}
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
      <footer className="border-t border-slate-800/80 bg-[#0B101B] py-4 text-center text-xs text-slate-500">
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
        onClose={() => setProfileModalOpen(false)}
      />

      <AccessibilityModal
        isOpen={a11yModalOpen}
        settings={a11ySettings}
        onChange={setA11ySettings}
        onClose={() => setA11yModalOpen(false)}
      />
    </div>
  );
}
