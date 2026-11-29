import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { FighterStage } from './components/FighterStage';
import { SagaBattleArena } from './components/SagaBattleArena';
import { GalaxyMapView } from './components/GalaxyMapView';
import { DrillRewardPayload, TrainingDojo } from './components/TrainingDojo';
import { TransformationTree } from './components/TransformationTree';
import { DailyChallenges } from './components/DailyChallenges';
import { ACHIEVEMENTS_LIST, AchievementItem, AchievementsView } from './components/AchievementsView';
import { DragonBallsView, ShenronWishPayload } from './components/DragonBallsView';
import { VolumeSettingsModal } from './components/VolumeSettingsModal';
import { ProfileModal } from './components/ProfileModal';
import { AccessibilityModal } from './components/AccessibilityModal';
import { GameCommandHub } from './components/GameCommandHub';
import { QuickRouteBar } from './components/QuickRouteBar';
import {
  AccessibilitySettings,
  GAME_NAV_DESTINATIONS,
  getGameReadiness,
  loadAccessibilitySettings,
  saveAccessibilitySettings,
} from './data/gameReadiness';
import {
  TournamentCompletionPayload,
  WorldTournamentView,
} from './components/WorldTournamentView';
import {
  TopCompletionPayload,
  TournamentOfPowerView,
} from './components/TournamentOfPowerView';
import {
  OtherworldCompletionPayload,
  OtherworldTournamentView,
} from './components/OtherworldTournamentView';
import {
  OtherworldSpiritDrillPayload,
  OtherworldTrainingView,
} from './components/OtherworldTrainingView';
import {
  computeAfterlifeNodeDrillReward,
  getAfterlifeNodeById,
} from './data/afterlifeMapData';
import {
  RetireWarriorPayload,
  UniverseRankingsView,
} from './components/UniverseRankingsView';
import {
  AFTERLIFE_DURATION_MS,
  AGE_TRANSFORMATION_LOCK_AGE,
  ASSETS,
  AutoTrainFocus,
  DEFAULT_PLAYER_BIRTH_YEAR,
  DEFAULT_UNLOCKED_KAI_PLANETS,
  EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE,
  EARTH_DRAGON_BALL_STONE_DURATION_MS,
  GRAVITY_TIERS,
  INITIAL_AFTERLIFE_TRAINING,
  INITIAL_PLAYER_PROGRESS,
  KAI_PLANETS,
  MAX_TRAINING_ACTIVITY_LOG,
  TOURNAMENT_GAP_YEARS,
  TOURNAMENT_TIME_YEAR_MS,
  TRAINING_GEAR,
  WARRIOR_RACES,
  ZENO_AFTERLIFE_DURATION_MS,
  advanceOtherFightersTraining,
  applyLivingYearAgeEffects,
  computeAfterlifeTickRates,
  computeDojoAutoCycleReward,
  computePlanetaryTrainingReward,
  formatDurationClock,
  formatFormMultiplier,
  formatPowerNumber,
  generateRandomUniverseFighters,
  getActiveKaiPlanet,
  getAgeVitalitySummary,
  getAvailableFormsForPlayer,
  getEffectiveGravityConfig,
  getEffectivePowerLevel,
  getFormById,
  getFormsForRace,
  getMasteryLevel,
  getMaxUnlockedGravity,
  getNewlyDeceasedSagaFighters,
  getPlayerAge,
  getRaceById,
  getSaiyanClassMeta,
  getSaiyanTrainingModifiers,
  getTransformationAttemptInfo,
  getUnsuppressedPowerLevel,
  isEarthDragonBallsStone,
  isFormBlockedBySaiyanLineage,
  isKaiokenFormId,
  isSaiyanBloodlineRace,
  meetsFormPowerAndStatRequirements,
  normalizeKaiokenMultiplier,
  recordTrainingActivity,
  rollSaiyanBloodline,
} from './data/gameData';
import {
  DEFAULT_UNLOCKED_GALAXY_PLANETS,
  GALAXY_PLANETS,
  getActiveGalaxyPlanet,
  getGalaxyPlanetById,
} from './data/galaxyPlanets';
import {
  ActiveTab,
  GameScreen,
  KaiPlanetId,
  OtherworldKaiMasterId,
  PlayerProgress,
  RetiredWarriorRecord,
  SagaBoss,
  SaiyanClassId,
  SaiyanFormId,
  TrainingActivityEntry,
  WarriorRaceId,
  WishHistoryEntry,
} from './types/game';
import {
  getKaiRankForXp,
  getOtherworldKaiMaster,
  sanitizeOtherworldTraining,
} from './data/otherworldTrainingData';
import { VolumeSettings, soundEngine } from './utils/sound';

const SAVE_KEY = 'saiyan_ascent_save_v1';

function createFreshWarriorProgress(
  warriorName = INITIAL_PLAYER_PROGRESS.warriorName,
  raceId: WarriorRaceId = 'saiyan',
  ageYears = 18
): PlayerProgress {
  const chosenRace = getRaceById(raceId);
  const bloodline = rollSaiyanBloodline(chosenRace.id);
  const startBasePL = bloodline.classMeta?.startingBasePL ?? INITIAL_PLAYER_PROGRESS.basePowerLevel;
  const statBonus = bloodline.classMeta?.startingStatBonus ?? 0;

  return {
    ...INITIAL_PLAYER_PROGRESS,
    warriorName: warriorName.trim() || 'Kakarot',
    raceId: chosenRace.id,
    birthWorldYear: INITIAL_PLAYER_PROGRESS.worldYear - Math.max(1, Math.min(9999, Math.round(ageYears))),
    basePowerLevel: startBasePL,
    strength: 10 + statBonus,
    kiControl: 10 + statBonus,
    speed: 10 + statBonus,
    endurance: 10 + statBonus,
    activeFormId: chosenRace.baseFormId,
    unlockedForms: [chosenRace.baseFormId],
    saiyanClass: bloodline.saiyanClass,
    canBecomeSuperSaiyan: bloodline.canBecomeSuperSaiyan,
    randomUniverseFighters: generateRandomUniverseFighters(
      16,
      INITIAL_PLAYER_PROGRESS.worldYear
    ),
  };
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
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const validRaceId: WarriorRaceId =
      parsed.raceId && WARRIOR_RACES.some((r) => r.id === parsed.raceId)
        ? parsed.raceId
        : 'saiyan';
    const race = getRaceById(validRaceId);
    const unlockedForms = Array.isArray(parsed.unlockedForms) && parsed.unlockedForms.length > 0
      ? parsed.unlockedForms
      : [race.baseFormId];
    if (!unlockedForms.includes(race.baseFormId)) {
      unlockedForms.unshift(race.baseFormId);
    }

    const unlockedGravityIds =
      Array.isArray(parsed.unlockedGravityIds) && parsed.unlockedGravityIds.length > 0
        ? parsed.unlockedGravityIds
        : ['g1'];
    const activeGravityId =
      typeof parsed.activeGravityId === 'string' && unlockedGravityIds.includes(parsed.activeGravityId)
        ? parsed.activeGravityId
        : 'g1';
    const unlockedTierMults = GRAVITY_TIERS.filter((g) => unlockedGravityIds.includes(g.id)).map(
      (g) => g.multiplier
    );
    const maxUnlockedGrav = unlockedTierMults.length > 0 ? Math.max(...unlockedTierMults) : 1;
    const activeTierMult = GRAVITY_TIERS.find((g) => g.id === activeGravityId)?.multiplier ?? 1;
    const rawCustomGrav =
      typeof parsed.customGravityMultiplier === 'number' && !Number.isNaN(parsed.customGravityMultiplier)
        ? parsed.customGravityMultiplier
        : activeTierMult;
    const customGravityMultiplier = Math.max(1, Math.min(maxUnlockedGrav, Math.round(rawCustomGrav)));

    const unlockedKaiSet = new Set<KaiPlanetId>(DEFAULT_UNLOCKED_KAI_PLANETS);
    if (Array.isArray(parsed.unlockedKaiPlanetIds)) {
      for (const kId of parsed.unlockedKaiPlanetIds) {
        if (KAI_PLANETS.some((p) => p.id === kId)) {
          unlockedKaiSet.add(kId);
        }
      }
    }
    const unlockedKaiPlanetIds = Array.from(unlockedKaiSet);
    const activeKaiPlanetId: KaiPlanetId =
      parsed.activeKaiPlanetId && unlockedKaiPlanetIds.includes(parsed.activeKaiPlanetId)
        ? parsed.activeKaiPlanetId
        : 'earth';

    const unlockedGalaxySet = new Set<string>(DEFAULT_UNLOCKED_GALAXY_PLANETS);
    if (Array.isArray(parsed.unlockedGalaxyPlanetIds)) {
      for (const gId of parsed.unlockedGalaxyPlanetIds) {
        if (GALAXY_PLANETS.some((p) => p.id === gId)) {
          unlockedGalaxySet.add(gId);
        }
      }
    }
    const unlockedGalaxyPlanetIds = Array.from(unlockedGalaxySet);
    const activeGalaxyPlanetId =
      typeof parsed.activeGalaxyPlanetId === 'string' &&
      unlockedGalaxyPlanetIds.includes(parsed.activeGalaxyPlanetId)
        ? parsed.activeGalaxyPlanetId
        : 'dbz_earth';

    const sanitizeFiniteNumber = (val: unknown, fallback: number, min = 0): number =>
      typeof val === 'number' && Number.isFinite(val) && val >= min ? val : fallback;

    const offlineRevived =
      Boolean(parsed.isDead) &&
      typeof parsed.afterlifeEndsAt === 'number' &&
      parsed.afterlifeEndsAt <= Date.now();
    const sanitizedBasePL = sanitizeFiniteNumber(
      parsed.basePowerLevel,
      INITIAL_PLAYER_PROGRESS.basePowerLevel,
      1500
    );
    const offlineRevivalBonus =
      offlineRevived && validRaceId === 'saiyan' && parsed.deathCause !== 'NATURAL'
        ? Math.max(500, Math.round(sanitizedBasePL * 0.1))
        : 0;
    const sanitizedMaxStamina = sanitizeFiniteNumber(
      parsed.maxStamina,
      INITIAL_PLAYER_PROGRESS.maxStamina,
      10
    );

    const mergedProgress: PlayerProgress = {
      ...INITIAL_PLAYER_PROGRESS,
      ...parsed,
      basePowerLevel: sanitizedBasePL + offlineRevivalBonus,
      strength: sanitizeFiniteNumber(parsed.strength, INITIAL_PLAYER_PROGRESS.strength, 1),
      kiControl: sanitizeFiniteNumber(parsed.kiControl, INITIAL_PLAYER_PROGRESS.kiControl, 1),
      speed: sanitizeFiniteNumber(parsed.speed, INITIAL_PLAYER_PROGRESS.speed, 1),
      endurance: sanitizeFiniteNumber(parsed.endurance, INITIAL_PLAYER_PROGRESS.endurance, 1),
      maxKi: sanitizeFiniteNumber(parsed.maxKi, INITIAL_PLAYER_PROGRESS.maxKi, 10),
      maxStamina: sanitizedMaxStamina,
      stamina: offlineRevived
        ? sanitizedMaxStamina
        : sanitizeFiniteNumber(parsed.stamina, INITIAL_PLAYER_PROGRESS.stamina, 0),
      zeni: sanitizeFiniteNumber(parsed.zeni, INITIAL_PLAYER_PROGRESS.zeni, 0),
      warriorName:
        typeof parsed.warriorName === 'string' && parsed.warriorName.trim()
          ? parsed.warriorName.trim()
          : INITIAL_PLAYER_PROGRESS.warriorName,
      raceId: validRaceId,
      unlockedForms,
      activeFormId:
        typeof parsed.activeFormId === 'string' && unlockedForms.includes(parsed.activeFormId)
          ? parsed.activeFormId
          : race.baseFormId,
      unlockedGravityIds,
      activeGravityId,
      customGravityMultiplier,
      unlockedKaiPlanetIds,
      activeKaiPlanetId,
      unlockedGalaxyPlanetIds,
      activeGalaxyPlanetId,
      kaiokenMultiplier: normalizeKaiokenMultiplier(parsed.kaiokenMultiplier),
      suppressedPowerLevel:
        typeof parsed.suppressedPowerLevel === 'number' &&
        Number.isFinite(parsed.suppressedPowerLevel) &&
        parsed.suppressedPowerLevel >= 1
          ? Math.floor(parsed.suppressedPowerLevel)
          : null,
      dragonBallsCollected: Array.isArray(parsed.dragonBallsCollected)
        ? parsed.dragonBallsCollected
        : [],
      namekDragonBallsCollected: Array.isArray(parsed.namekDragonBallsCollected)
        ? parsed.namekDragonBallsCollected
        : [],
      superDragonBallsCollected: Array.isArray(parsed.superDragonBallsCollected)
        ? parsed.superDragonBallsCollected
        : [],
      earthDragonBallUses:
        typeof parsed.dragonBallsStoneUntil === 'number' &&
        Number.isFinite(parsed.dragonBallsStoneUntil) &&
        parsed.dragonBallsStoneUntil <= Date.now()
          ? 0
          : typeof parsed.earthDragonBallUses === 'number'
          ? parsed.earthDragonBallUses
          : 0,
      dragonBallsStoneUntil:
        typeof parsed.dragonBallsStoneUntil === 'number' &&
        Number.isFinite(parsed.dragonBallsStoneUntil) &&
        parsed.dragonBallsStoneUntil > Date.now()
          ? Math.min(parsed.dragonBallsStoneUntil, Date.now() + EARTH_DRAGON_BALL_STONE_DURATION_MS)
          : null,
      wishHistory: Array.isArray(parsed.wishHistory)
        ? parsed.wishHistory.filter(
            (entry): entry is WishHistoryEntry | string =>
              typeof entry === 'string' ||
              (Boolean(entry) &&
                typeof entry === 'object' &&
                typeof (entry as WishHistoryEntry).wishTitle === 'string' &&
                typeof (entry as WishHistoryEntry).grantedAt === 'string')
          )
        : [],
      bossDefeatCounts: parsed.bossDefeatCounts ?? {},
      totalBattlesWon:
        typeof parsed.totalBattlesWon === 'number'
          ? parsed.totalBattlesWon
          : Array.isArray(parsed.defeatedBossIds)
          ? parsed.defeatedBossIds.length
          : 0,
      totalDamageDealt: sanitizeFiniteNumber(parsed.totalDamageDealt, 0, 0),
      isDead: Boolean(parsed.isDead) && typeof parsed.afterlifeEndsAt === 'number' && parsed.afterlifeEndsAt > Date.now(),
      afterlifeEndsAt:
        Boolean(parsed.isDead) && typeof parsed.afterlifeEndsAt === 'number' && parsed.afterlifeEndsAt > Date.now()
          ? Math.min(parsed.afterlifeEndsAt, Date.now() + AFTERLIFE_DURATION_MS)
          : null,
      afterlifeDeathsCount:
        typeof parsed.afterlifeDeathsCount === 'number' ? parsed.afterlifeDeathsCount : 0,
      afterlifeFallenTo:
        Boolean(parsed.isDead) && typeof parsed.afterlifeEndsAt === 'number' && parsed.afterlifeEndsAt > Date.now()
          ? parsed.afterlifeFallenTo
          : undefined,
      deathCause:
        Boolean(parsed.isDead) && typeof parsed.afterlifeEndsAt === 'number' && parsed.afterlifeEndsAt > Date.now()
          ? parsed.deathCause
          : undefined,
      afterlifeTraining:
        Boolean(parsed.isDead) && typeof parsed.afterlifeEndsAt === 'number' && parsed.afterlifeEndsAt > Date.now()
          ? {
              ...INITIAL_AFTERLIFE_TRAINING,
              ...(parsed.afterlifeTraining ?? {}),
              enabled: parsed.afterlifeTraining?.enabled ?? true,
            }
          : undefined,
      otherworldTraining: sanitizeOtherworldTraining(parsed.otherworldTraining),
      formMastery: {
        ...INITIAL_PLAYER_PROGRESS.formMastery,
        ...(parsed.formMastery ?? {}),
      },
      worldYear:
        typeof parsed.worldYear === 'number'
          ? parsed.worldYear
          : INITIAL_PLAYER_PROGRESS.worldYear,
      birthWorldYear:
        typeof parsed.birthWorldYear === 'number' && Number.isFinite(parsed.birthWorldYear)
          ? parsed.birthWorldYear
          : DEFAULT_PLAYER_BIRTH_YEAR,
      nextTournamentYear:
        typeof parsed.nextTournamentYear === 'number'
          ? parsed.nextTournamentYear
          : INITIAL_PLAYER_PROGRESS.nextTournamentYear,
      tournamentEdition:
        typeof parsed.tournamentEdition === 'number'
          ? parsed.tournamentEdition
          : INITIAL_PLAYER_PROGRESS.tournamentEdition,
      tournamentsWon:
        typeof parsed.tournamentsWon === 'number' ? parsed.tournamentsWon : 0,
      tournamentsEntered:
        typeof parsed.tournamentsEntered === 'number' ? parsed.tournamentsEntered : 0,
      tournamentHistory: Array.isArray(parsed.tournamentHistory)
        ? parsed.tournamentHistory
        : [],
      topWins: typeof parsed.topWins === 'number' ? parsed.topWins : 0,
      topEntered: typeof parsed.topEntered === 'number' ? parsed.topEntered : 0,
      topHistory: Array.isArray(parsed.topHistory) ? parsed.topHistory : [],
      otherworldWins: typeof parsed.otherworldWins === 'number' ? parsed.otherworldWins : 0,
      otherworldEntered:
        typeof parsed.otherworldEntered === 'number' ? parsed.otherworldEntered : 0,
      otherworldHistory: Array.isArray(parsed.otherworldHistory)
        ? parsed.otherworldHistory
        : [],
      retiredWarriors: Array.isArray(parsed.retiredWarriors)
        ? parsed.retiredWarriors
        : [],
      legacyMultiplier: sanitizeFiniteNumber(parsed.legacyMultiplier, 1, 1),
      isGrandPriest: Boolean(parsed.isGrandPriest),
      isGrandZeno: Boolean(parsed.isGrandZeno),
      zenoAfterlifeEndsAt:
        Boolean(parsed.isGrandZeno) &&
        typeof parsed.zenoAfterlifeEndsAt === 'number' &&
        parsed.zenoAfterlifeEndsAt > Date.now()
          ? Math.min(parsed.zenoAfterlifeEndsAt, Date.now() + ZENO_AFTERLIFE_DURATION_MS)
          : null,
      randomUniverseFighters:
        Array.isArray(parsed.randomUniverseFighters) && parsed.randomUniverseFighters.length > 0
          ? parsed.randomUniverseFighters
          : generateRandomUniverseFighters(
              16,
              typeof parsed.worldYear === 'number'
                ? parsed.worldYear
                : INITIAL_PLAYER_PROGRESS.worldYear
            ),
      sagaFighterTraining:
        parsed.sagaFighterTraining && typeof parsed.sagaFighterTraining === 'object'
          ? parsed.sagaFighterTraining
          : {},
      trainingActivityLog: Array.isArray(parsed.trainingActivityLog)
        ? parsed.trainingActivityLog
            .filter(
              (entry): entry is TrainingActivityEntry =>
                Boolean(entry) &&
                typeof entry === 'object' &&
                typeof entry.id === 'string' &&
                typeof entry.title === 'string' &&
                typeof entry.timestamp === 'string' &&
                typeof entry.category === 'string'
            )
            .slice(0, MAX_TRAINING_ACTIVITY_LOG)
        : [],
    };

    if (isSaiyanBloodlineRace(validRaceId)) {
      const validClasses: SaiyanClassId[] = ['low_class', 'medium_class', 'elite_class'];
      const rolledBloodline = rollSaiyanBloodline(validRaceId);
      const savedClass =
        parsed.saiyanClass && validClasses.includes(parsed.saiyanClass)
          ? parsed.saiyanClass
          : rolledBloodline.saiyanClass;
      const hasAnyHigherForm = unlockedForms.some((fid) => {
        const form = getFormById(fid, validRaceId, mergedProgress.kaiokenMultiplier);
        return form.multiplier > 1 && !isKaiokenFormId(form.id);
      });
      const canSSJ =
        typeof parsed.canBecomeSuperSaiyan === 'boolean'
          ? parsed.canBecomeSuperSaiyan
          : hasAnyHigherForm
          ? true
          : (parsed.totalDrillsCompleted ?? 0) === 0 && (parsed.totalBattlesWon ?? 0) === 0
          ? rolledBloodline.canBecomeSuperSaiyan
          : true;
      mergedProgress.saiyanClass = savedClass;
      mergedProgress.canBecomeSuperSaiyan = canSSJ;

      if (!canSSJ) {
        mergedProgress.unlockedForms = mergedProgress.unlockedForms.filter((fid) => {
          const form = getFormById(fid, validRaceId, mergedProgress.kaiokenMultiplier);
          return !isFormBlockedBySaiyanLineage(mergedProgress, form);
        });
        if (!mergedProgress.unlockedForms.includes(race.baseFormId)) {
          mergedProgress.unlockedForms.unshift(race.baseFormId);
        }
      }
    } else {
      mergedProgress.saiyanClass = undefined;
      mergedProgress.canBecomeSuperSaiyan = true;
    }

    const currentActiveForm = getFormById(
      mergedProgress.activeFormId,
      mergedProgress.raceId,
      mergedProgress.kaiokenMultiplier
    );
    if (!meetsFormPowerAndStatRequirements(mergedProgress, currentActiveForm).meetsAll) {
      mergedProgress.activeFormId = race.baseFormId;
    }

    return {
      progress: mergedProgress,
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
  const [tournamentMode, setTournamentMode] = useState<'BUDOKAI' | 'TOP' | 'OTHERWORLD'>('BUDOKAI');
  const [player, setPlayer] = useState<PlayerProgress>(initial.progress);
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
  const shenronDepartTimerRef = useRef<number | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [pendingBattleBossId, setPendingBattleBossId] = useState<string | undefined>(undefined);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [nextYearSecondsLeft, setNextYearSecondsLeft] = useState<number>(
    Math.round(TOURNAMENT_TIME_YEAR_MS / 1000)
  );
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

  useEffect(() => {
    if (activeTab !== 'DRAGON_BALLS' && shenronDepartTimerRef.current !== null) {
      window.clearTimeout(shenronDepartTimerRef.current);
      shenronDepartTimerRef.current = null;
    }
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (shenronDepartTimerRef.current !== null) {
        window.clearTimeout(shenronDepartTimerRef.current);
      }
    };
  }, []);

  const showTemporaryBanner = useCallback((msg: string) => {
    setBannerMessage(msg);
    window.setTimeout(() => {
      setBannerMessage((curr) => (curr === msg ? null : curr));
    }, 4500);
  }, []);

  useEffect(() => {
    if (!player.isDead || !player.afterlifeEndsAt) return;
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (player.afterlifeEndsAt && current >= player.afterlifeEndsAt) {
        window.clearInterval(interval);
        soundEngine.playTransform();
        setTransformFlashKey((k) => k + 1);
        setPlayer((prev) => {
          if (!prev.isDead) return prev;
          const isNaturalDeath = prev.deathCause === 'NATURAL';
          const isSaiyan = prev.raceId === 'saiyan' && !isNaturalDeath;
          const revivalBonus = isSaiyan ? Math.max(500, Math.round(prev.basePowerLevel * 0.1)) : 0;
          const autoGainedPL = prev.afterlifeTraining?.powerLevelGained ?? 0;
          const autoNote =
            autoGainedPL > 0
              ? ` Other World auto-training added +${formatPowerNumber(autoGainedPL)} Base Power!`
              : '';
          showTemporaryBanner(
            isNaturalDeath
              ? `1-hour Afterlife complete! Your spirit is naturally restored to life.${autoNote}`
              : isSaiyan
              ? `Returned from the Afterlife! Zenkai Revival +${formatPowerNumber(revivalBonus)} PL!${autoNote}`
              : `Returned from the Afterlife! Your spirit is restored to Earth.${autoNote}`
          );
          return {
            ...prev,
            isDead: false,
            afterlifeEndsAt: null,
            afterlifeFallenTo: undefined,
            deathCause: undefined,
            afterlifeTraining: undefined,
            otherworldTraining: undefined,
            stamina: prev.maxStamina,
            basePowerLevel: prev.basePowerLevel + revivalBonus,
            zenkaiCharge: isSaiyan ? Math.min(99, prev.zenkaiCharge + 15) : prev.zenkaiCharge,
          };
        });
      }
    }, 400);
    return () => window.clearInterval(interval);
  }, [player.isDead, player.afterlifeEndsAt, showTemporaryBanner]);

  // Previous Zeno spends 2 hours in the Afterlife before returning to challenge for the Grand Zeno throne
  useEffect(() => {
    if (!player.zenoAfterlifeEndsAt) return;
    const checkZenoReturn = () => {
      if (player.zenoAfterlifeEndsAt && Date.now() >= player.zenoAfterlifeEndsAt) {
        setPlayer((prev) => {
          if (!prev.zenoAfterlifeEndsAt || Date.now() < prev.zenoAfterlifeEndsAt) return prev;
          showTemporaryBanner(
            'The Previous Zeno has returned from the Afterlife and can now challenge you to reclaim his Grand Zeno position!'
          );
          return {
            ...prev,
            zenoAfterlifeEndsAt: null,
          };
        });
      }
    };
    checkZenoReturn();
    const timer = window.setInterval(checkZenoReturn, 1000);
    return () => window.clearInterval(timer);
  }, [player.zenoAfterlifeEndsAt, showTemporaryBanner]);

  // Earth Dragon Balls stay turned to stone for 30 minutes after overuse before reactivating
  useEffect(() => {
    if (!player.dragonBallsStoneUntil) return;
    const checkStoneReactivation = () => {
      if (player.dragonBallsStoneUntil && Date.now() >= player.dragonBallsStoneUntil) {
        setPlayer((prev) => {
          if (!prev.dragonBallsStoneUntil || Date.now() < prev.dragonBallsStoneUntil) return prev;
          showTemporaryBanner(
            'The Earth Dragon Balls have regained their golden glow and reactivated across Earth!'
          );
          return {
            ...prev,
            dragonBallsStoneUntil: null,
            earthDragonBallUses: 0,
          };
        });
      }
    };
    checkStoneReactivation();
    const timer = window.setInterval(checkStoneReactivation, 1000);
    return () => window.clearInterval(timer);
  }, [player.dragonBallsStoneUntil, showTemporaryBanner]);

  // Natural death can strike at any time while alive; restoration takes a full 1 hour in the Afterlife
  useEffect(() => {
    if (screen !== 'PLAYING' || player.isDead) return;
    const graceUntil = Date.now() + 30_000;

    const naturalDeathTimer = window.setInterval(() => {
      if (Date.now() < graceUntil) return;
      setPlayer((prev) => {
        if (prev.isDead) return prev;
        const age = getPlayerAge(prev);
        const ageRisk = Math.min(0.105, Math.max(0, age - 45) * 0.0012);
        const baseChance = 0.015 + ageRisk;
        const chance = prev.hasImmortality ? baseChance * 0.5 : baseChance;
        if (Math.random() >= chance) return prev;

        const naturalCauses =
          age >= 75
            ? [
                `Natural Causes (Old Age · ${age} yrs)`,
                'Natural Causes (Heart Failure)',
                'Natural Causes (Lifespan Exhaustion)',
              ]
            : [
                'Natural Causes (Heart Virus)',
                'Natural Causes (Sudden Spirit Collapse)',
                'Natural Causes (Vitality Exhaustion)',
              ];
        const reason = naturalCauses[Math.floor(Math.random() * naturalCauses.length)];
        const endsAt = Date.now() + AFTERLIFE_DURATION_MS;
        setNowMs(Date.now());
        setShakeKey((k) => k + 1);
        soundEngine.playDefeat();
        showTemporaryBanner(
          `Natural death struck (${reason})! Your spirit entered the Afterlife and can only be restored to life after 1 hour.`
        );

        return {
          ...prev,
          isDead: true,
          deathCause: 'NATURAL',
          afterlifeEndsAt: endsAt,
          afterlifeDeathsCount: (prev.afterlifeDeathsCount ?? 0) + 1,
          afterlifeFallenTo: reason,
          afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING, enabled: true },
        };
      });
    }, 25_000);

    return () => window.clearInterval(naturalDeathTimer);
  }, [screen, player.isDead, showTemporaryBanner]);

  // Automatic Other World training with King Kai while spirit is in the Afterlife
  const afterlifeAutoEnabled = player.isDead && (player.afterlifeTraining?.enabled ?? true);
  useEffect(() => {
    if (screen !== 'PLAYING' || !afterlifeAutoEnabled) return;

    const autoTrainInterval = window.setInterval(() => {
      setPlayer((prev) => {
        if (!prev.isDead || prev.afterlifeTraining?.enabled === false) return prev;
        const rates = computeAfterlifeTickRates(prev);
        let nextBasePL = prev.basePowerLevel + rates.powerGain;
        let nextZenkai = prev.zenkaiCharge + rates.zenkaiGain;
        let nextZenkaiCount = prev.zenkaiCount;

        let nextLog = prev.trainingActivityLog;
        let zenkaiBonusGained = 0;
        if (prev.raceId === 'saiyan' && nextZenkai >= 100) {
          nextZenkai -= 100;
          nextZenkaiCount += 1;
          zenkaiBonusGained = Math.round(nextBasePL * 0.06);
          nextBasePL += zenkaiBonusGained;
          nextLog = recordTrainingActivity(nextLog, {
            title: `Zenkai Breakthrough #${nextZenkaiCount}`,
            detail: `+${formatPowerNumber(zenkaiBonusGained)} Base PL (Otherworld)`,
            category: 'ZENKAI',
          });
        }

        const currMastery = prev.formMastery[prev.activeFormId] ?? 0;
        const prevSession = prev.afterlifeTraining ?? INITIAL_AFTERLIFE_TRAINING;
        const prevOw = sanitizeOtherworldTraining(prev.otherworldTraining);
        const activeMasterProg = prevOw.masterProgress[rates.masterId];
        const prevRank = getKaiRankForXp(rates.masterId, activeMasterProg.xp).rank;
        const nextXp = activeMasterProg.xp + rates.spiritXpGain;
        const nextRankInfo = getKaiRankForXp(rates.masterId, nextXp);

        if (nextRankInfo.rank > prevRank && nextRankInfo.currentTier) {
          const masterMeta = getOtherworldKaiMaster(rates.masterId);
          showTemporaryBanner(
            `${masterMeta.name} Spirit Rank ${nextRankInfo.rank} Unlocked! ${nextRankInfo.currentTier.bonusLabel}`
          );
          nextLog = recordTrainingActivity(nextLog, {
            title: `${masterMeta.name} Spirit Rank ${nextRankInfo.rank}`,
            detail: nextRankInfo.currentTier.bonusLabel,
            category: 'REALM',
          });
        }

        const appliedMasteryGain = Math.round(
          rates.masteryGain * (prev.raceId === 'half_saiyan' ? 1.2 : 1)
        );
        const nextMasteryXp = Math.min(500, currMastery + appliedMasteryGain);
        const prevMasteryRank = getMasteryLevel(currMastery);
        const nextMasteryRank = getMasteryLevel(nextMasteryXp);
        if (nextMasteryRank > prevMasteryRank) {
          const activeForm = getFormById(prev.activeFormId, prev.raceId, prev.kaiokenMultiplier);
          nextLog = recordTrainingActivity(nextLog, {
            title:
              nextMasteryRank >= 5
                ? `Mastered ${activeForm.name} (Max Rank)`
                : `${activeForm.shortName} Mastery Rank ${nextMasteryRank}`,
            detail: 'Otherworld Conditioning',
            category: 'MASTERY',
          });
        }

        return {
          ...prev,
          basePowerLevel: nextBasePL,
          strength: prev.strength + rates.strengthGain,
          kiControl: prev.kiControl + rates.kiGain,
          maxKi: prev.maxKi + rates.kiGain * 2,
          speed: prev.speed + rates.speedGain,
          endurance: prev.endurance + rates.enduranceGain,
          stamina: prev.maxStamina,
          zenkaiCharge: nextZenkai,
          zenkaiCount: nextZenkaiCount,
          trainingActivityLog: nextLog,
          formMastery: {
            ...prev.formMastery,
            [prev.activeFormId]: nextMasteryXp,
          },
          otherworldTraining: {
            ...prevOw,
            masterProgress: {
              ...prevOw.masterProgress,
              [rates.masterId]: {
                ...activeMasterProg,
                xp: nextXp,
              },
            },
          },
          afterlifeTraining: {
            ...prevSession,
            enabled: true,
            powerLevelGained: prevSession.powerLevelGained + rates.powerGain,
            strengthGained: prevSession.strengthGained + rates.strengthGain,
            kiControlGained: prevSession.kiControlGained + rates.kiGain,
            speedGained: prevSession.speedGained + rates.speedGain,
            enduranceGained: prevSession.enduranceGained + rates.enduranceGain,
            masteryXpGained: prevSession.masteryXpGained + appliedMasteryGain,
            ticksCompleted: prevSession.ticksCompleted + 1,
          },
        };
      });
    }, 3000);

    return () => window.clearInterval(autoTrainInterval);
  }, [screen, afterlifeAutoEnabled, showTemporaryBanner]);

  // Dojo Automatic Training loop when user selects Auto Training mode
  useEffect(() => {
    if (screen !== 'PLAYING' || trainingMode !== 'AUTO' || !autoTrainingActive || player.isDead) {
      return;
    }

    const dojoAutoTimer = window.setInterval(() => {
      setPlayer((prev) => {
        if (prev.isDead) return prev;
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

        const kaiPlanet = getActiveKaiPlanet(prev);
        let nextDragonBalls = [...prev.dragonBallsCollected];
        let nextNamekBalls = [...(prev.namekDragonBallsCollected ?? [])];
        let nextSuperBalls = [...(prev.superDragonBallsCollected ?? [])];

        let droppedBallBanner = false;
        if (Math.random() < 0.25 + kaiPlanet.dragonDropBonus) {
          const availableSets: Array<'EARTH' | 'NAMEK' | 'SUPER'> = [];
          if (nextDragonBalls.length < 7 && !isEarthDragonBallsStone(prev)) availableSets.push('EARTH');
          if (nextNamekBalls.length < 7) availableSets.push('NAMEK');
          if (nextSuperBalls.length < 7) availableSets.push('SUPER');

          if (availableSets.length > 0) {
            const targetSet = availableSets[Math.floor(Math.random() * availableSets.length)];
            if (targetSet === 'EARTH') {
              const star = pickMissingDragonBall(nextDragonBalls);
              if (star !== null) {
                nextDragonBalls.push(star);
                droppedBallBanner = true;
                showTemporaryBanner(`Auto-Training Radar Ping! Found the ${star}-Star Earth Dragon Ball (${nextDragonBalls.length}/7)!`);
              }
            } else if (targetSet === 'NAMEK') {
              const star = pickMissingDragonBall(nextNamekBalls);
              if (star !== null) {
                nextNamekBalls.push(star);
                droppedBallBanner = true;
                showTemporaryBanner(`Auto-Training Namek Radar Ping! Found the ${star}-Star Namek Dragon Ball (${nextNamekBalls.length}/7)!`);
              }
            } else {
              const star = pickMissingDragonBall(nextSuperBalls);
              if (star !== null) {
                nextSuperBalls.push(star);
                droppedBallBanner = true;
                showTemporaryBanner(`Auto-Training Super Radar Ping! Found the ${star}-Star Super Dragon Ball (${nextSuperBalls.length}/7)!`);
              }
            }
          }
        }

        const npcProgress = advanceOtherFightersTraining(prev, 1);
        if (!droppedBallBanner && npcProgress.announcements.length > 0) {
          showTemporaryBanner(npcProgress.announcements[0]);
        }

        return {
          ...prev,
          basePowerLevel: nextBasePL,
          strength: prev.strength + strengthGain,
          kiControl: prev.kiControl + kiGain,
          maxKi: prev.maxKi + kiGain * 2,
          speed: prev.speed + speedGain,
          endurance: prev.endurance + enduranceGain,
          stamina: Math.max(0, prev.stamina - reward.staminaCost),
          zeni: prev.zeni + zeniGain,
          zenkaiCharge: nextZenkai,
          zenkaiCount: nextZenkaiCount,
          totalDrillsCompleted: nextDrillsTotal,
          dragonBallsCollected: nextDragonBalls,
          namekDragonBallsCollected: nextNamekBalls,
          superDragonBallsCollected: nextSuperBalls,
          randomUniverseFighters: npcProgress.randomUniverseFighters,
          sagaFighterTraining: npcProgress.sagaFighterTraining,
          trainingActivityLog: nextLog,
          formMastery: {
            ...prev.formMastery,
            [prev.activeFormId]: nextMasteryXp,
          },
        };
      });
    }, 4000);

    return () => window.clearInterval(dojoAutoTimer);
  }, [screen, trainingMode, autoTrainingActive, autoTrainingFocus, player.isDead]);

  const handleChangeTrainingMode = useCallback((mode: 'MANUAL' | 'AUTO') => {
    setTrainingMode(mode);
    if (mode === 'MANUAL') {
      setAutoTrainingActive(false);
    }
  }, []);

  const handleToggleAfterlifeAutoTraining = useCallback(() => {
    setPlayer((prev) => {
      if (!prev.isDead) return prev;
      const current = prev.afterlifeTraining ?? INITIAL_AFTERLIFE_TRAINING;
      return {
        ...prev,
        afterlifeTraining: {
          ...current,
          enabled: !current.enabled,
        },
      };
    });
  }, []);

  const handleSelectOtherworldMaster = useCallback(
    (masterId: OtherworldKaiMasterId) => {
      const masterMeta = getOtherworldKaiMaster(masterId);
      setPlayer((prev) => {
        if (!prev.isDead) return prev;
        const ow = sanitizeOtherworldTraining(prev.otherworldTraining);
        return {
          ...prev,
          otherworldTraining: {
            ...ow,
            activeMasterId: masterId,
          },
        };
      });
      showTemporaryBanner(
        `Now training in the Afterlife with ${masterMeta.name} (${masterMeta.spiritMultiplierName})!`
      );
    },
    [showTemporaryBanner]
  );

  const handleCompleteOtherworldSpiritDrill = useCallback(
    (payload: OtherworldSpiritDrillPayload) => {
      setShakeKey((k) => k + 1);
      setPlayer((prev) => {
        if (!prev.isDead) return prev;
        const ow = sanitizeOtherworldTraining(prev.otherworldTraining);
        const masterProg = ow.masterProgress[payload.masterId];
        const prevRank = getKaiRankForXp(payload.masterId, masterProg.xp).rank;
        const nextXp = masterProg.xp + payload.spiritXpGain;
        const nextRankInfo = getKaiRankForXp(payload.masterId, nextXp);

        let nextLog = prev.trainingActivityLog;
        const spiritRankUp = nextRankInfo.rank > prevRank && nextRankInfo.currentTier;
        if (spiritRankUp && nextRankInfo.currentTier) {
          soundEngine.playTransform();
          setTransformFlashKey((k) => k + 1);
          const masterMeta = getOtherworldKaiMaster(payload.masterId);
          showTemporaryBanner(
            `${masterMeta.name} Spirit Rank ${nextRankInfo.rank} Unlocked! ${nextRankInfo.currentTier.bonusLabel}`
          );
          nextLog = recordTrainingActivity(nextLog, {
            title: `${masterMeta.name} Spirit Rank ${nextRankInfo.rank}`,
            detail: nextRankInfo.currentTier.bonusLabel,
            category: 'REALM',
          });
        }

        const npcProgress = advanceOtherFightersTraining(prev, 1);
        if (!spiritRankUp && npcProgress.announcements.length > 0) {
          showTemporaryBanner(npcProgress.announcements[0]);
        }

        const saiyanTraining = getSaiyanTrainingModifiers(prev);
        const currMastery = prev.formMastery[prev.activeFormId] ?? 0;
        const masteryGain = Math.max(
          1,
          Math.round(
            payload.masteryXpGain *
              (prev.raceId === 'half_saiyan' ? 1.2 : 1) *
              saiyanTraining.masteryMultiplier
          )
        );
        const nextMasteryXp = Math.min(500, currMastery + masteryGain);
        const prevMasteryRank = getMasteryLevel(currMastery);
        const nextMasteryRank = getMasteryLevel(nextMasteryXp);
        if (nextMasteryRank > prevMasteryRank) {
          const activeForm = getFormById(prev.activeFormId, prev.raceId, prev.kaiokenMultiplier);
          nextLog = recordTrainingActivity(nextLog, {
            title:
              nextMasteryRank >= 5
                ? `Mastered ${activeForm.name} (Max Rank)`
                : `${activeForm.shortName} Mastery Rank ${nextMasteryRank}`,
            detail: 'Otherworld Spirit Drill',
            category: 'MASTERY',
          });
        }

        return {
          ...prev,
          basePowerLevel: prev.basePowerLevel + payload.powerGain,
          strength: prev.strength + payload.strengthGain,
          kiControl: prev.kiControl + payload.kiGain,
          maxKi: prev.maxKi + payload.kiGain * 2,
          speed: prev.speed + payload.speedGain,
          endurance: prev.endurance + payload.enduranceGain,
          stamina: Math.max(0, prev.stamina - payload.staminaCost),
          totalDrillsCompleted: prev.totalDrillsCompleted + 1,
          randomUniverseFighters: npcProgress.randomUniverseFighters,
          sagaFighterTraining: npcProgress.sagaFighterTraining,
          trainingActivityLog: nextLog,
          formMastery: {
            ...prev.formMastery,
            [prev.activeFormId]: nextMasteryXp,
          },
          otherworldTraining: {
            ...ow,
            masterProgress: {
              ...ow.masterProgress,
              [payload.masterId]: {
                xp: nextXp,
                drillsCompleted: masterProg.drillsCompleted + 1,
              },
            },
          },
        };
      });
    },
    [showTemporaryBanner]
  );

  const afterlifeSecondsLeft =
    player.isDead && player.afterlifeEndsAt
      ? Math.max(0, Math.ceil((player.afterlifeEndsAt - nowMs) / 1000))
      : 0;

  // World Martial Arts Tournament 5-year calendar progression while actively playing
  const isWaitingForTournament = player.worldYear < player.nextTournamentYear;
  useEffect(() => {
    if (screen !== 'PLAYING' || !isWaitingForTournament) {
      setNextYearSecondsLeft(Math.round(TOURNAMENT_TIME_YEAR_MS / 1000));
      return;
    }

    const totalSecs = Math.round(TOURNAMENT_TIME_YEAR_MS / 1000);
    let remaining = totalSecs;
    setNextYearSecondsLeft(remaining);

    const timer = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        remaining = totalSecs;
        setPlayer((prev) => {
          if (prev.worldYear >= prev.nextTournamentYear) return prev;
          const nextYr = prev.worldYear + 1;
          const newlyDeceased = getNewlyDeceasedSagaFighters(prev.worldYear, nextYr);
          const npcProgress = advanceOtherFightersTraining({ ...prev, worldYear: nextYr }, 1);
          const ageEffects = applyLivingYearAgeEffects(prev, nextYr);
          if (newlyDeceased.length > 0) {
            showTemporaryBanner(
              `${newlyDeceased.map((b) => b.name).join(', ')} passed away from old age and entered the Afterlife!`
            );
          } else if (nextYr >= prev.nextTournamentYear) {
            showTemporaryBanner(
              `Age ${nextYr} has arrived! The World Martial Arts Tournament is now OPEN!`
            );
          } else if (ageEffects.ageAlertBanner) {
            showTemporaryBanner(ageEffects.ageAlertBanner);
          } else if (npcProgress.announcements.length > 0) {
            showTemporaryBanner(npcProgress.announcements[0]);
          }
          return {
            ...prev,
            worldYear: nextYr,
            birthWorldYear: ageEffects.birthWorldYear,
            strength: ageEffects.strength,
            kiControl: ageEffects.kiControl,
            speed: ageEffects.speed,
            endurance: ageEffects.endurance,
            activeFormId: ageEffects.activeFormId,
            randomUniverseFighters: npcProgress.randomUniverseFighters,
            sagaFighterTraining: npcProgress.sagaFighterTraining,
          };
        });
      }
      setNextYearSecondsLeft(remaining);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [screen, isWaitingForTournament, showTemporaryBanner]);

  const handleChangeVolumes = (next: VolumeSettings, previewAmbient = false) => {
    setVolumeSettings(next);
    soundEngine.setVolumes(next, previewAmbient);
  };

  // Check if any locked form for the active race is currently ready to awaken
  const readyToUnlockForm = useMemo(() => {
    const raceForms = getAvailableFormsForPlayer(player);
    return raceForms.find((form) => {
      if (player.unlockedForms.includes(form.id)) return false;
      const reqCheck = meetsFormPowerAndStatRequirements(player, form);
      const meetsBoss = form.unlockBossId
        ? player.defeatedBossIds.includes(form.unlockBossId)
        : true;
      const meetsMastery = form.unlockPriorFormMastery
        ? getMasteryLevel(player.formMastery[form.unlockPriorFormMastery.formId] ?? 0) >=
          form.unlockPriorFormMastery.level
        : true;
      return reqCheck.meetsAll && meetsBoss && meetsMastery;
    });
  }, [player]);

  const handleSelectForm = (formId: SaiyanFormId): { ok: boolean; message: string } => {
    if (!player.unlockedForms.includes(formId)) {
      return { ok: false, message: 'Form is still locked.' };
    }
    if (player.activeFormId === formId) {
      return { ok: true, message: 'Already in this form.' };
    }

    const form = getFormById(formId, player.raceId, player.kaiokenMultiplier);
    const attempt = getTransformationAttemptInfo(player, form);

    if (!attempt.meetsReqs) {
      soundEngine.playStrike(false);
      setShakeKey((k) => k + 1);
      const ageVitality = getAgeVitalitySummary(player);
      const msg =
        form.multiplier > 1 && ageVitality.isTransformLockedByAge
          ? `Cannot transform into ${form.shortName}: after age ${AGE_TRANSFORMATION_LOCK_AGE}, transformations are sealed due to age (${ageVitality.age} yrs). Wish for youth on the Dragon Balls!`
          : `Cannot transform into ${form.shortName}: requires ${attempt.missingSummary}.`;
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
          ? `Cannot ignite Kaioken: after age ${AGE_TRANSFORMATION_LOCK_AGE}, transformations are sealed due to age. Wish for youth on the Dragon Balls!`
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
        showTemporaryBanner(`Ki Suppression released! Combat Power restored to ${formatPowerNumber(maxPL)}.`);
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
          ? `Cannot unlock ${form.shortName}: after age ${AGE_TRANSFORMATION_LOCK_AGE}, you can no longer use transformations due to age. Wish for youth on the Dragon Balls!`
          : !reqCheck.meetsDragonBallWish
          ? `Cannot unlock ${form.shortName} through training: Kaioken-capped bloodlines must unlock Super Saiyan 1 via a Dragon Ball wish!`
          : !reqCheck.meetsLineage
          ? `Cannot unlock ${form.shortName}: this Saiyan bloodline cannot become a Super Saiyan — Kaioken is the highest form they can reach!`
          : !reqCheck.meetsGodhood
          ? `Cannot unlock ${form.shortName}: you must be a God (achieve Divine Godhood first). Mortals cannot learn Divine Super Saiyan!`
          : `Base Power Level or stats too low to unlock ${form.shortName}.`
      );
      return;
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
    showTemporaryBanner(`Awakened ${form.name}! Combat power multiplied by ${formatFormMultiplier(form.multiplier)}.`);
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
          prev.totalDrillsCompleted === 0 &&
          (prev.totalBattlesWon ?? 0) === 0 &&
          prev.ownedGearIds.length === 0 &&
          (prev.legacyMultiplier ?? 1) === 1;

        const nextSaiyanClass = isTargetSaiyanBlood
          ? raceChanged || !prev.saiyanClass
            ? rolledBloodline?.saiyanClass
            : prev.saiyanClass
          : undefined;
        const nextCanBecomeSSJ = isTargetSaiyanBlood
          ? raceChanged || typeof prev.canBecomeSuperSaiyan !== 'boolean'
            ? rolledBloodline?.canBecomeSuperSaiyan ?? true
            : prev.canBecomeSuperSaiyan
          : true;
        const nextClassMeta = getSaiyanClassMeta(nextSaiyanClass);

        const unlockedSet = new Set(prev.unlockedForms);
        unlockedSet.add(targetRace.baseFormId);
        if (isTargetSaiyanBlood && !nextCanBecomeSSJ) {
          for (const fid of Array.from(unlockedSet)) {
            const form = getFormById(fid, raceId, prev.kaiokenMultiplier);
            if (isFormBlockedBySaiyanLineage({ raceId, canBecomeSuperSaiyan: false }, form)) {
              unlockedSet.delete(fid);
            }
          }
          unlockedSet.add(targetRace.baseFormId);
        }
        const nextUnlocked = Array.from(unlockedSet);

        let nextActiveFormId = prev.activeFormId;
        if (raceChanged) {
          const unlockedForRace = targetForms.filter(
            (f) =>
              unlockedSet.has(f.id) &&
              (!f.requiresGodhood || prev.hasGodhood) &&
              !isFormBlockedBySaiyanLineage(
                { raceId, canBecomeSuperSaiyan: nextCanBecomeSSJ },
                f
              )
          );
          nextActiveFormId =
            unlockedForRace.length > 0
              ? unlockedForRace[unlockedForRace.length - 1].id
              : targetRace.baseFormId;
        }

        const nextBirthWorldYear =
          typeof ageYears === 'number' && Number.isFinite(ageYears) && ageYears >= 1
            ? prev.worldYear - Math.min(9999, Math.round(ageYears))
            : prev.birthWorldYear;

        const effectiveAgeAfterUpdate = getPlayerAge({
          worldYear: prev.worldYear,
          birthWorldYear: nextBirthWorldYear,
        });
        if (effectiveAgeAfterUpdate > AGE_TRANSFORMATION_LOCK_AGE) {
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
          canBecomeSuperSaiyan: nextCanBecomeSSJ,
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
          ? ` · ${rolledBloodline.classMeta.shortLabel} · ${
              rolledBloodline.canBecomeSuperSaiyan ? 'Super Saiyan Potential' : 'Kaioken Peak Cap'
            }`
          : '';
      showTemporaryBanner(
        `Warrior updated: ${cleanedName} (${targetRace.name}${ageSuffix}${bloodlineNote})`
      );
    },
    [player.raceId, showTemporaryBanner]
  );

  const handleScoutRandomUniverseFighters = useCallback(() => {
    setPlayer((prev) => ({
      ...prev,
      randomUniverseFighters: generateRandomUniverseFighters(16, prev.worldYear),
    }));
    showTemporaryBanner(
      'Scouter sweep complete! 16 new cosmic fighters detected across the universe.'
    );
  }, [showTemporaryBanner]);

  const handleRetireWarrior = useCallback(
    ({ successorName, successorRaceId, successorAge }: RetireWarriorPayload) => {
      const cleanedName = successorName.trim() || 'Gohan';
      const targetRace = getRaceById(successorRaceId);
      const clampedAge = Math.max(10, Math.min(35, Math.round(successorAge || 18)));
      const successorBloodline = rollSaiyanBloodline(targetRace.id);
      const classBasePL = successorBloodline.classMeta?.startingBasePL ?? 1500;
      const classStatBonus = successorBloodline.classMeta?.startingStatBonus ?? 0;

      soundEngine.playTransform();
      setTransformFlashKey((k) => k + 1);
      setShakeKey((k) => k + 1);

      setPlayer((prev) => {
        const currentAge = getPlayerAge(prev);
        const effectivePL = getEffectivePowerLevel(prev);
        const peakForm = getFormById(prev.activeFormId, prev.raceId, prev.kaiokenMultiplier);

        const retiredRecord: RetiredWarriorRecord = {
          id: `ret_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          warriorName: prev.warriorName,
          raceId: prev.raceId,
          peakFormName: peakForm.shortName,
          basePowerLevel: prev.basePowerLevel,
          effectivePowerLevel: effectivePL,
          retiredAtAge: currentAge,
          retiredAtWorldYear: prev.worldYear,
          tournamentsWon: prev.tournamentsWon ?? 0,
          topWins: prev.topWins ?? 0,
          otherworldWins: prev.otherworldWins ?? 0,
          totalBattlesWon: prev.totalBattlesWon ?? 0,
          legacyBonusPct: 15,
          retiredAtIso: new Date().toISOString(),
        };

        const nextLegacy = Number(((prev.legacyMultiplier ?? 1) + 0.15).toFixed(2));
        const gearBonuses = TRAINING_GEAR.filter((g) => prev.ownedGearIds.includes(g.id)).reduce(
          (acc, g) => ({
            strength: acc.strength + g.bonusStrength,
            kiControl: acc.kiControl + g.bonusKiControl,
            speed: acc.speed + g.bonusSpeed,
            endurance: acc.endurance + g.bonusEndurance,
          }),
          { strength: 0, kiControl: 0, speed: 0, endurance: 0 }
        );

        return {
          ...prev,
          warriorName: cleanedName,
          raceId: targetRace.id,
          saiyanClass: successorBloodline.saiyanClass,
          canBecomeSuperSaiyan: successorBloodline.canBecomeSuperSaiyan,
          birthWorldYear: prev.worldYear - clampedAge,
          basePowerLevel: Math.round(classBasePL * nextLegacy),
          strength: 10 + classStatBonus + gearBonuses.strength,
          kiControl: 10 + classStatBonus + gearBonuses.kiControl,
          speed: 10 + classStatBonus + gearBonuses.speed,
          endurance: 10 + classStatBonus + gearBonuses.endurance,
          maxKi: 100,
          stamina: 100,
          maxStamina: 100,
          zenkaiCharge: 0,
          zenkaiCount: 0,
          activeFormId: targetRace.baseFormId,
          unlockedForms: [targetRace.baseFormId],
          activeGalaxyPlanetId: 'dbz_earth',
          unlockedGalaxyPlanetIds: [...DEFAULT_UNLOCKED_GALAXY_PLANETS],
          suppressedPowerLevel: null,
          formMastery: {
            ...INITIAL_PLAYER_PROGRESS.formMastery,
            [targetRace.baseFormId]: 100,
          },
          defeatedBossIds: [],
          bossDefeatCounts: {},
          isDead: false,
          afterlifeEndsAt: null,
          afterlifeFallenTo: undefined,
          deathCause: undefined,
          afterlifeTraining: undefined,
          otherworldTraining: undefined,
          hasImmortality: false,
          hasGodhood: false,
          nextTournamentYear: prev.worldYear,
          tournamentsWon: 0,
          tournamentsEntered: 0,
          topWins: 0,
          topEntered: 0,
          otherworldWins: 0,
          otherworldEntered: 0,
          retiredWarriors: [retiredRecord, ...(prev.retiredWarriors ?? [])],
          legacyMultiplier: nextLegacy,
          isGrandPriest: false,
          isGrandZeno: Boolean(prev.isGrandZeno),
          zenoAfterlifeEndsAt: prev.isGrandZeno ? prev.zenoAfterlifeEndsAt ?? null : null,
          trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
            title: `${cleanedName} Began Lineage Training`,
            detail: successorBloodline.classMeta
              ? `${successorBloodline.classMeta.shortLabel} · ${
                  successorBloodline.canBecomeSuperSaiyan ? 'SSJ Lineage' : 'Kaioken Cap'
                } · +15% Legacy`
              : `Age ${clampedAge} · +15% Legacy Bonus`,
            category: 'DRILL',
          }),
        };
      });

      const bloodlineInfo = successorBloodline.classMeta
        ? ` Rolled ${successorBloodline.classMeta.label} (${
            successorBloodline.canBecomeSuperSaiyan ? 'Super Saiyan Potential' : 'Kaioken Peak Cap'
          }).`
        : '';
      showTemporaryBanner(
        `${cleanedName} begins their journey at Age ${clampedAge}! Permanent +15% Legacy Bonus unlocked.${bloodlineInfo}`
      );
    },
    [showTemporaryBanner]
  );

  const pickMissingDragonBall = (collected: number[]): number | null => {
    const missing = [1, 2, 3, 4, 5, 6, 7].filter((n) => !collected.includes(n));
    if (missing.length === 0) return null;
    return missing[Math.floor(Math.random() * missing.length)];
  };

  const handleCompleteDrill = (reward: DrillRewardPayload) => {
    setShakeKey((k) => k + 1);
    setPlayer((prev) => {
      const afterlifeMultiplier = prev.isDead ? 1.25 : 1;
      const androidPowerBonus = prev.raceId === 'android' ? 1.12 : 1;
      const legacyMult = prev.legacyMultiplier ?? 1;
      const friezaStrBonus = prev.raceId === 'frieza' ? 1.15 : 1;
      const humanKiSpdBonus = prev.raceId === 'human' ? 1.15 : 1;
      const namekEndBonus = prev.raceId === 'namekian' ? 1.15 : 1;
      const isSaiyan = prev.raceId === 'saiyan';
      const majinStaminaFactor = prev.raceId === 'majin' ? 0.85 : 1;

      const kaiPlanet = getActiveKaiPlanet(prev);
      const galaxyPlanet = getActiveGalaxyPlanet(prev);

      const powerGain = Math.round(
        reward.powerGain * afterlifeMultiplier * androidPowerBonus * legacyMult * galaxyPlanet.powerMultiplier * 0.5
      );
      const strengthGain = Math.round(reward.strengthGain * friezaStrBonus * galaxyPlanet.statMultiplier);
      const kiGain = Math.round(reward.kiGain * humanKiSpdBonus * galaxyPlanet.statMultiplier);
      const speedGain = Math.round(reward.speedGain * humanKiSpdBonus * galaxyPlanet.statMultiplier);
      const enduranceGain = Math.round(reward.enduranceGain * namekEndBonus * galaxyPlanet.statMultiplier);
      const zeniGain = Math.round(reward.zeniGain * androidPowerBonus * galaxyPlanet.zeniMultiplier);
      const zenkaiGain = isSaiyan
        ? Math.round((reward.zenkaiGain + (galaxyPlanet.zenkaiBonusPct ?? 0) * 20) * 1.15)
        : 0;
      const staminaCost = Math.max(1, Math.round(reward.staminaCost * majinStaminaFactor));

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

      const dropChance =
        (getEffectiveGravityConfig(prev).multiplier >= 100 ? 0.45 : 0.35) +
        kaiPlanet.dragonDropBonus +
        galaxyPlanet.dragonDropBonus;
      let nextBalls = [...prev.dragonBallsCollected];
      let nextNamekBalls = [...(prev.namekDragonBallsCollected ?? [])];
      let nextSuperBalls = [...(prev.superDragonBallsCollected ?? [])];

      if (Math.random() < dropChance) {
        const availableSets: Array<'EARTH' | 'NAMEK' | 'SUPER'> = [];
        if (nextBalls.length < 7 && !isEarthDragonBallsStone(prev)) availableSets.push('EARTH');
        if (nextNamekBalls.length < 7) availableSets.push('NAMEK');
        if (nextSuperBalls.length < 7) availableSets.push('SUPER');

        if (availableSets.length > 0) {
          const targetSet = availableSets[Math.floor(Math.random() * availableSets.length)];
          if (targetSet === 'EARTH') {
            const star = pickMissingDragonBall(nextBalls);
            if (star !== null) {
              nextBalls.push(star);
              highPriorityBanner = true;
              showTemporaryBanner(
                `Dragon Radar Ping! Found the ${star}-Star Earth Dragon Ball (${nextBalls.length}/7)!`
              );
            }
          } else if (targetSet === 'NAMEK') {
            const star = pickMissingDragonBall(nextNamekBalls);
            if (star !== null) {
              nextNamekBalls.push(star);
              highPriorityBanner = true;
              showTemporaryBanner(
                `Namek Radar Ping! Found the ${star}-Star Namek Dragon Ball (${nextNamekBalls.length}/7)!`
              );
            }
          } else {
            const star = pickMissingDragonBall(nextSuperBalls);
            if (star !== null) {
              nextSuperBalls.push(star);
              highPriorityBanner = true;
              showTemporaryBanner(
                `Super Radar Ping! Found the ${star}-Star Super Dragon Ball (${nextSuperBalls.length}/7)!`
              );
            }
          }
        }
      }

      const saiyanTraining = getSaiyanTrainingModifiers(prev);
      const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;
      const nextMasteryXp = Math.min(
        500,
        currentMastery +
          Math.max(
            1,
            Math.round(
              (5 + Math.ceil(kaiPlanet.masteryBonusXp * 0.6) + Math.ceil(galaxyPlanet.masteryBonusXp * 0.35)) *
                (prev.raceId === 'half_saiyan' ? 1.2 : 1) *
                saiyanTraining.masteryMultiplier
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
          detail: `${getEffectiveGravityConfig(prev).multiplier}x Gravity Drill`,
          category: 'MASTERY',
        });
      }

      const nextDrillsTotal = prev.totalDrillsCompleted + 1;
      if (prev.totalDrillsCompleted === 0) {
        nextLog = recordTrainingActivity(nextLog, {
          title: 'Completed First Dojo Drill',
          detail: `${getEffectiveGravityConfig(prev).multiplier}x Gravity · +${formatPowerNumber(powerGain)} PL`,
          category: 'DRILL',
        });
      } else if ([10, 25, 50, 100, 250, 500, 1000].includes(nextDrillsTotal)) {
        nextLog = recordTrainingActivity(nextLog, {
          title: `Completed ${nextDrillsTotal} Training Drills`,
          detail: `${getEffectiveGravityConfig(prev).multiplier}x Gravity Chamber`,
          category: 'DRILL',
        });
      }

      if (reward.weightLiftedLbs && reward.weightLiftedLbs > (prev.maxWeightLifted ?? 0)) {
        nextLog = recordTrainingActivity(nextLog, {
          title: `Lifted ${reward.weightLiftedLbs.toLocaleString()} lbs (New Record)`,
          detail: `${getEffectiveGravityConfig(prev).multiplier}x Gravity`,
          category: 'DRILL',
        });
      }
      if ((prev.maxPushups ?? 0) === 0 && reward.pushupsCount) {
        nextLog = recordTrainingActivity(nextLog, {
          title: 'Completed 100 Pushups Set',
          detail: `${getEffectiveGravityConfig(prev).multiplier}x Gravity`,
          category: 'DRILL',
        });
      }
      if ((prev.maxSitups ?? 0) === 0 && reward.situpsCount) {
        nextLog = recordTrainingActivity(nextLog, {
          title: 'Completed 100 Situps Set',
          detail: `${getEffectiveGravityConfig(prev).multiplier}x Gravity`,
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
          detail: `${getEffectiveGravityConfig(prev).multiplier}x Gravity`,
          category: 'DRILL',
        });
      }

      const nextWorldYear = prev.worldYear + 1;
      const newlyDeceased = getNewlyDeceasedSagaFighters(prev.worldYear, nextWorldYear);
      const npcProgress = advanceOtherFightersTraining(
        { ...prev, worldYear: nextWorldYear },
        1
      );
      const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear, {
        strength: prev.strength + strengthGain,
        kiControl: prev.kiControl + kiGain,
        speed: prev.speed + speedGain,
        endurance: prev.endurance + enduranceGain,
      });

      if (newlyDeceased.length > 0) {
        showTemporaryBanner(
          `${newlyDeceased.map((b) => b.name).join(', ')} passed away from old age and entered the Afterlife!`
        );
      } else if (prev.worldYear < prev.nextTournamentYear && nextWorldYear >= prev.nextTournamentYear) {
        showTemporaryBanner(
          `Age ${nextWorldYear} reached! The World Martial Arts Tournament is now OPEN!`
        );
      } else if (!highPriorityBanner && ageEffects.ageAlertBanner) {
        showTemporaryBanner(ageEffects.ageAlertBanner);
      } else if (!highPriorityBanner && npcProgress.announcements.length > 0) {
        showTemporaryBanner(npcProgress.announcements[0]);
      }

      return {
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
        dragonBallsCollected: nextBalls,
        namekDragonBallsCollected: nextNamekBalls,
        superDragonBallsCollected: nextSuperBalls,
        worldYear: nextWorldYear,
        birthWorldYear: ageEffects.birthWorldYear,
        activeFormId: ageEffects.activeFormId,
        randomUniverseFighters: npcProgress.randomUniverseFighters,
        sagaFighterTraining: npcProgress.sagaFighterTraining,
        trainingActivityLog: nextLog,
        formMastery: {
          ...prev.formMastery,
          [prev.activeFormId]: nextMasteryXp,
        },
      };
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

  const handleSelectKaiPlanet = (planetId: KaiPlanetId) => {
    const planet = KAI_PLANETS.find((p) => p.id === planetId);
    if (!planet) return;
    setPlayer((prev) => {
      const unlocked = prev.unlockedKaiPlanetIds ?? DEFAULT_UNLOCKED_KAI_PLANETS;
      if (!unlocked.includes(planetId)) return prev;
      return {
        ...prev,
        activeKaiPlanetId: planetId,
      };
    });
    showTemporaryBanner(`Traveled to ${planet.name} — training with ${planet.kaiMaster}!`);
  };

  const handleUnlockKaiPlanet = (planetId: KaiPlanetId) => {
    const planet = KAI_PLANETS.find((p) => p.id === planetId);
    if (!planet) return;
    setPlayer((prev) => {
      const unlocked = prev.unlockedKaiPlanetIds ?? DEFAULT_UNLOCKED_KAI_PLANETS;
      if (unlocked.includes(planetId)) return prev;
      if (prev.zeni < planet.costZeni || prev.basePowerLevel < planet.requiredBasePL) return prev;
      return {
        ...prev,
        zeni: prev.zeni - planet.costZeni,
        unlockedKaiPlanetIds: [...unlocked, planetId],
        activeKaiPlanetId: planetId,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Unlocked ${planet.name}`,
          detail: `Training under ${planet.kaiMaster}`,
          category: 'REALM',
        }),
      };
    });
    showTemporaryBanner(`Unlocked ${planet.name}! Now training under ${planet.kaiMaster}.`);
  };

  const handleTravelGalaxyPlanet = (planetId: string) => {
    const planet = getGalaxyPlanetById(planetId);
    const unlocked = player.unlockedGalaxyPlanetIds ?? DEFAULT_UNLOCKED_GALAXY_PLANETS;
    if (unlocked.includes(planet.id)) {
      soundEngine.playTransform();
      setPlayer((prev) => ({
        ...prev,
        activeGalaxyPlanetId: planet.id,
      }));
      showTemporaryBanner(`Traveled to ${planet.name} (${planet.powerMultiplier}x Training PL)!`);
      return;
    }

    if (player.basePowerLevel < planet.requiredBasePL || player.zeni < planet.travelCostZeni) {
      soundEngine.playStrike(false);
      showTemporaryBanner(
        `Cannot travel to ${planet.name}: requires ${formatPowerNumber(planet.requiredBasePL)} Base PL and ${planet.travelCostZeni.toLocaleString()} Zeni.`
      );
      return;
    }

    soundEngine.playTransform();
    setPlayer((prev) => {
      const prevUnlocked = prev.unlockedGalaxyPlanetIds ?? DEFAULT_UNLOCKED_GALAXY_PLANETS;
      if (prevUnlocked.includes(planet.id)) {
        return { ...prev, activeGalaxyPlanetId: planet.id };
      }
      if (prev.basePowerLevel < planet.requiredBasePL || prev.zeni < planet.travelCostZeni) {
        return prev;
      }
      return {
        ...prev,
        zeni: prev.zeni - planet.travelCostZeni,
        unlockedGalaxyPlanetIds: [...prevUnlocked, planet.id],
        activeGalaxyPlanetId: planet.id,
        trainingActivityLog: recordTrainingActivity(prev.trainingActivityLog, {
          title: `Charted ${planet.name} (${planet.era})`,
          detail: `${planet.powerMultiplier}x PL · Boss: ${planet.boss.name}`,
          category: 'REALM',
        }),
      };
    });
    showTemporaryBanner(`Unlocked and traveled to ${planet.name}!`);
  };

  const handleTrainOnGalaxyPlanet = (planetId: string): string | void => {
    const planet = getGalaxyPlanetById(planetId);
    const reward = computePlanetaryTrainingReward(player, planet);
    if (player.stamina < reward.staminaCost) {
      soundEngine.playStrike(false);
      showTemporaryBanner(`Not enough Stamina (${reward.staminaCost} needed) to train on ${planet.name}.`);
      return;
    }

    soundEngine.playTransform();
    setShakeKey((k) => k + 1);
    const summaryText = `Trained on ${planet.name}: +${formatPowerNumber(reward.powerGain)} Base PL, +${reward.strengthGain} STR, +${reward.kiGain} KI, +${reward.speedGain} SPD, +${reward.enduranceGain} END, +${reward.masteryGain} Mastery XP, +${reward.zeniGain.toLocaleString()} Zeni.`;

    setPlayer((prev) => {
      const prevUnlocked = prev.unlockedGalaxyPlanetIds ?? DEFAULT_UNLOCKED_GALAXY_PLANETS;
      if (!prevUnlocked.includes(planet.id)) return prev;
      const actualReward = computePlanetaryTrainingReward(prev, planet);
      if (prev.stamina < actualReward.staminaCost) return prev;

      const isSaiyan = prev.raceId === 'saiyan';
      let nextBasePL = prev.basePowerLevel + actualReward.powerGain;
      let nextZenkai = prev.zenkaiCharge + actualReward.zenkaiGain;
      let nextZenkaiCount = prev.zenkaiCount;
      let nextLog = prev.trainingActivityLog;

      if (isSaiyan && nextZenkai >= 100) {
        nextZenkai -= 100;
        nextZenkaiCount += 1;
        const zenkaiBonus = Math.round(nextBasePL * 0.08);
        nextBasePL += zenkaiBonus;
        nextLog = recordTrainingActivity(nextLog, {
          title: `Zenkai Breakthrough #${nextZenkaiCount} (${planet.name})`,
          detail: `+${formatPowerNumber(zenkaiBonus)} Base PL`,
          category: 'ZENKAI',
        });
      }

      const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;
      const nextMasteryXp = Math.min(500, currentMastery + actualReward.masteryGain);
      const prevRank = getMasteryLevel(currentMastery);
      const nextRank = getMasteryLevel(nextMasteryXp);
      if (nextRank > prevRank) {
        const activeForm = getFormById(prev.activeFormId, prev.raceId, prev.kaiokenMultiplier);
        nextLog = recordTrainingActivity(nextLog, {
          title:
            nextRank >= 5
              ? `Mastered ${activeForm.name} (Max Rank)`
              : `${activeForm.shortName} Mastery Rank ${nextRank}`,
          detail: `${planet.name} Expedition`,
          category: 'MASTERY',
        });
      }

      let nextBalls = [...prev.dragonBallsCollected];
      let nextNamekBalls = [...(prev.namekDragonBallsCollected ?? [])];
      let nextSuperBalls = [...(prev.superDragonBallsCollected ?? [])];

      const radarChance = 0.35 + planet.dragonDropBonus;
      if (Math.random() < radarChance) {
        if (planet.id.includes('namek') && nextNamekBalls.length < 7) {
          const star = pickMissingDragonBall(nextNamekBalls);
          if (star !== null) {
            nextNamekBalls.push(star);
            showTemporaryBanner(`Namek Radar Ping on ${planet.name}! Found ${star}-Star Namek Dragon Ball!`);
          }
        } else if (planet.era === 'DBS' && nextSuperBalls.length < 7) {
          const star = pickMissingDragonBall(nextSuperBalls);
          if (star !== null) {
            nextSuperBalls.push(star);
            showTemporaryBanner(`Super Radar Ping on ${planet.name}! Found ${star}-Star Super Dragon Ball!`);
          }
        } else if (nextBalls.length < 7 && !isEarthDragonBallsStone(prev)) {
          const star = pickMissingDragonBall(nextBalls);
          if (star !== null) {
            nextBalls.push(star);
            showTemporaryBanner(`Dragon Radar Ping on ${planet.name}! Found ${star}-Star Dragon Ball!`);
          }
        }
      }

      const nextWorldYear = prev.worldYear + 1;
      const npcProgress = advanceOtherFightersTraining({ ...prev, worldYear: nextWorldYear }, 1);
      const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear, {
        strength: prev.strength + actualReward.strengthGain,
        kiControl: prev.kiControl + actualReward.kiGain,
        speed: prev.speed + actualReward.speedGain,
        endurance: prev.endurance + actualReward.enduranceGain,
      });

      return {
        ...prev,
        activeGalaxyPlanetId: planet.id,
        basePowerLevel: nextBasePL,
        strength: ageEffects.strength,
        kiControl: ageEffects.kiControl,
        maxKi: prev.maxKi + actualReward.kiGain * 2,
        speed: ageEffects.speed,
        endurance: ageEffects.endurance,
        stamina: Math.max(0, prev.stamina - actualReward.staminaCost),
        zeni: prev.zeni + actualReward.zeniGain,
        zenkaiCharge: nextZenkai,
        zenkaiCount: nextZenkaiCount,
        totalDrillsCompleted: prev.totalDrillsCompleted + 1,
        dragonBallsCollected: nextBalls,
        namekDragonBallsCollected: nextNamekBalls,
        superDragonBallsCollected: nextSuperBalls,
        worldYear: nextWorldYear,
        birthWorldYear: ageEffects.birthWorldYear,
        activeFormId: ageEffects.activeFormId,
        randomUniverseFighters: npcProgress.randomUniverseFighters,
        sagaFighterTraining: npcProgress.sagaFighterTraining,
        trainingActivityLog: nextLog,
        formMastery: {
          ...prev.formMastery,
          [prev.activeFormId]: nextMasteryXp,
        },
      };
    });

    showTemporaryBanner(summaryText);
    return summaryText;
  };

  const handleFightPlanetBoss = (bossId: string) => {
    setPendingBattleBossId(bossId);
    setActiveTab('BATTLES');
  };

  const handleTrainAfterlifeLocation = (nodeId: string): string | void => {
    const node = getAfterlifeNodeById(nodeId);
    if (node.kaiPlanetId) {
      const unlockedKai = player.unlockedKaiPlanetIds ?? DEFAULT_UNLOCKED_KAI_PLANETS;
      if (!unlockedKai.includes(node.kaiPlanetId)) {
        soundEngine.playStrike(false);
        showTemporaryBanner(`Unlock ${node.name} before training there.`);
        return;
      }
    }

    const reward = computeAfterlifeNodeDrillReward(player, node);
    if (player.stamina < reward.staminaCost) {
      soundEngine.playStrike(false);
      showTemporaryBanner(`Not enough Stamina (${reward.staminaCost} needed) to train at ${node.name}.`);
      return;
    }

    soundEngine.playTransform();
    setShakeKey((k) => k + 1);
    const summaryText = `Trained at ${node.name}: +${formatPowerNumber(reward.powerGain)} Base PL, +${reward.strengthGain} STR, +${reward.kiGain} KI, +${reward.speedGain} SPD, +${reward.enduranceGain} END, +${reward.masteryGain} Mastery XP${reward.spiritXpGain > 0 ? `, +${reward.spiritXpGain} Spirit XP` : ''}.`;

    setPlayer((prev) => {
      if (node.kaiPlanetId) {
        const unlockedKai = prev.unlockedKaiPlanetIds ?? DEFAULT_UNLOCKED_KAI_PLANETS;
        if (!unlockedKai.includes(node.kaiPlanetId)) return prev;
      }
      const actual = computeAfterlifeNodeDrillReward(prev, node);
      if (prev.stamina < actual.staminaCost) return prev;

      const isSaiyan = prev.raceId === 'saiyan';
      let nextBasePL = prev.basePowerLevel + actual.powerGain;
      let nextZenkai = prev.zenkaiCharge + actual.zenkaiGain;
      let nextZenkaiCount = prev.zenkaiCount;
      let nextLog = prev.trainingActivityLog;

      if (isSaiyan && nextZenkai >= 100) {
        nextZenkai -= 100;
        nextZenkaiCount += 1;
        const zenkaiBonus = Math.round(nextBasePL * 0.08);
        nextBasePL += zenkaiBonus;
        nextLog = recordTrainingActivity(nextLog, {
          title: `Zenkai Breakthrough #${nextZenkaiCount} (${node.shortName})`,
          detail: `+${formatPowerNumber(zenkaiBonus)} Base PL`,
          category: 'ZENKAI',
        });
      }

      const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;
      const nextMasteryXp = Math.min(500, currentMastery + actual.masteryGain);
      const prevRank = getMasteryLevel(currentMastery);
      const nextRank = getMasteryLevel(nextMasteryXp);
      if (nextRank > prevRank) {
        const activeForm = getFormById(prev.activeFormId, prev.raceId, prev.kaiokenMultiplier);
        nextLog = recordTrainingActivity(nextLog, {
          title:
            nextRank >= 5
              ? `Mastered ${activeForm.name} (Max Rank)`
              : `${activeForm.shortName} Mastery Rank ${nextRank}`,
          detail: `${node.name} Drill`,
          category: 'MASTERY',
        });
      }

      let nextOw = sanitizeOtherworldTraining(prev.otherworldTraining);
      if (prev.isDead && actual.spiritXpGain > 0) {
        const masterProg = nextOw.masterProgress[actual.targetMasterId];
        const prevSpiritRank = getKaiRankForXp(actual.targetMasterId, masterProg.xp).rank;
        const nextSpiritXp = masterProg.xp + actual.spiritXpGain;
        const nextSpiritRankInfo = getKaiRankForXp(actual.targetMasterId, nextSpiritXp);
        if (nextSpiritRankInfo.rank > prevSpiritRank && nextSpiritRankInfo.currentTier) {
          const masterMeta = getOtherworldKaiMaster(actual.targetMasterId);
          nextLog = recordTrainingActivity(nextLog, {
            title: `${masterMeta.name} Spirit Rank ${nextSpiritRankInfo.rank}`,
            detail: nextSpiritRankInfo.currentTier.bonusLabel,
            category: 'REALM',
          });
        }
        nextOw = {
          ...nextOw,
          masterProgress: {
            ...nextOw.masterProgress,
            [actual.targetMasterId]: {
              xp: nextSpiritXp,
              drillsCompleted: masterProg.drillsCompleted + 1,
            },
          },
        };
      }

      const nextWorldYear = prev.worldYear + 1;
      const npcProgress = advanceOtherFightersTraining({ ...prev, worldYear: nextWorldYear }, 1);
      const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear, {
        strength: prev.strength + actual.strengthGain,
        kiControl: prev.kiControl + actual.kiGain,
        speed: prev.speed + actual.speedGain,
        endurance: prev.endurance + actual.enduranceGain,
      });

      return {
        ...prev,
        activeKaiPlanetId: node.kaiPlanetId ?? prev.activeKaiPlanetId,
        basePowerLevel: nextBasePL,
        strength: ageEffects.strength,
        kiControl: ageEffects.kiControl,
        maxKi: prev.maxKi + actual.kiGain * 2,
        speed: ageEffects.speed,
        endurance: ageEffects.endurance,
        stamina: Math.max(0, prev.stamina - actual.staminaCost),
        zeni: prev.zeni + actual.zeniGain,
        zenkaiCharge: nextZenkai,
        zenkaiCount: nextZenkaiCount,
        totalDrillsCompleted: prev.totalDrillsCompleted + 1,
        worldYear: nextWorldYear,
        birthWorldYear: ageEffects.birthWorldYear,
        activeFormId: ageEffects.activeFormId,
        randomUniverseFighters: npcProgress.randomUniverseFighters,
        sagaFighterTraining: npcProgress.sagaFighterTraining,
        trainingActivityLog: nextLog,
        otherworldTraining: nextOw,
        formMastery: {
          ...prev.formMastery,
          [prev.activeFormId]: nextMasteryXp,
        },
      };
    });

    showTemporaryBanner(summaryText);
    return summaryText;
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

  const handleBattleVictory = (boss: SagaBoss, triggeredZenkai: boolean) => {
    if (boss.isUndefeatable) return;
    setTransformFlashKey((k) => k + 1);
    setPlayer((prev) => {
      const alreadyDefeated = prev.defeatedBossIds.includes(boss.id);
      const plReward = Math.round(
        (alreadyDefeated ? boss.rewardPowerBoost * 0.45 : boss.rewardPowerBoost) * 0.5
      );
      const zenkaiApplied = prev.raceId === 'saiyan' && triggeredZenkai;
      const zenkaiBonus = zenkaiApplied
        ? Math.round((prev.basePowerLevel + plReward) * 0.15)
        : 0;

      let nextBalls = prev.dragonBallsCollected;
      let droppedBallStar: number | null = null;
      if (nextBalls.length < 7 && !isEarthDragonBallsStone(prev)) {
        const star = pickMissingDragonBall(nextBalls);
        if (star !== null) {
          nextBalls = [...nextBalls, star];
          droppedBallStar = star;
        }
      }

      const prevCounts = prev.bossDefeatCounts ?? {};
      const nextBossDefeatCounts = {
        ...prevCounts,
        [boss.id]: (prevCounts[boss.id] ?? 0) + 1,
      };

      const nextWorldYear = prev.worldYear + 1;
      const newlyDeceased = getNewlyDeceasedSagaFighters(prev.worldYear, nextWorldYear);
      const npcProgress = advanceOtherFightersTraining(
        { ...prev, worldYear: nextWorldYear },
        1
      );
      const nextIsGrandPriest = boss.id === 'grand_priest' ? true : prev.isGrandPriest;
      const nextIsGrandZeno = boss.id === 'grand_zeno' ? true : prev.isGrandZeno;
      const nextZenoAfterlifeEndsAt =
        boss.id === 'grand_zeno'
          ? Date.now() + ZENO_AFTERLIFE_DURATION_MS
          : prev.zenoAfterlifeEndsAt ?? null;

      const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear);
      if (boss.id === 'grand_zeno') {
        showTemporaryBanner(
          'You defeated Zeno! You are permanently the Grand Zeno, and the previous Zeno died and entered the Afterlife for 2 hours!'
        );
      } else if (boss.id === 'grand_priest') {
        showTemporaryBanner(
          'You defeated the Grand Priest! You are now the Grand Priest until he defeats you.'
        );
      } else if (newlyDeceased.length > 0) {
        showTemporaryBanner(
          `${newlyDeceased.map((b) => b.name).join(', ')} passed away from old age and entered the Afterlife!`
        );
      } else if (prev.worldYear < prev.nextTournamentYear && nextWorldYear >= prev.nextTournamentYear) {
        showTemporaryBanner(
          `Age ${nextWorldYear} reached! The World Martial Arts Tournament is now OPEN!`
        );
      } else if (droppedBallStar !== null) {
        showTemporaryBanner(
          `Victory Drop! Recovered the ${droppedBallStar}-Star Dragon Ball (${nextBalls.length}/7)!`
        );
      } else if (ageEffects.ageAlertBanner) {
        showTemporaryBanner(ageEffects.ageAlertBanner);
      } else if (npcProgress.announcements.length > 0) {
        showTemporaryBanner(npcProgress.announcements[0]);
      }

      return {
        ...prev,
        basePowerLevel: prev.basePowerLevel + plReward + zenkaiBonus,
        strength: ageEffects.strength,
        kiControl: ageEffects.kiControl,
        speed: ageEffects.speed,
        endurance: ageEffects.endurance,
        activeFormId: ageEffects.activeFormId,
        zeni: prev.zeni + boss.rewardZeni,
        senzuBeans: prev.senzuBeans + boss.rewardSenzu,
        dragonBallsCollected: nextBalls,
        earthDragonBallUses: prev.earthDragonBallUses,
        defeatedBossIds: alreadyDefeated
          ? prev.defeatedBossIds
          : [...prev.defeatedBossIds, boss.id],
        zenkaiCount: zenkaiApplied ? prev.zenkaiCount + 1 : prev.zenkaiCount,
        totalBattlesWon: (prev.totalBattlesWon ?? 0) + 1,
        bossDefeatCounts: nextBossDefeatCounts,
        worldYear: nextWorldYear,
        birthWorldYear: ageEffects.birthWorldYear,
        randomUniverseFighters: npcProgress.randomUniverseFighters,
        sagaFighterTraining: npcProgress.sagaFighterTraining,
        isGrandPriest: nextIsGrandPriest,
        isGrandZeno: nextIsGrandZeno,
        zenoAfterlifeEndsAt: nextZenoAfterlifeEndsAt,
        trainingActivityLog: zenkaiApplied
          ? recordTrainingActivity(prev.trainingActivityLog, {
              title: `Zenkai Breakthrough #${prev.zenkaiCount + 1}`,
              detail: `+${formatPowerNumber(zenkaiBonus)} Base PL vs ${boss.name}`,
              category: 'ZENKAI',
            })
          : prev.trainingActivityLog,
      };
    });
  };

  const handlePlayerDeath = useCallback(
    (boss: SagaBoss) => {
      if (player.hasImmortality || player.hasGodhood) {
        soundEngine.playStrike(false);
        showTemporaryBanner(
          `Defeated by ${boss.name}, but your ${player.hasImmortality ? 'Immortality' : 'Godhood'} protected you from dying in combat!`
        );
        return;
      }
      const endsAt = Date.now() + AFTERLIFE_DURATION_MS;
      setNowMs(Date.now());
      setShakeKey((k) => k + 1);
      setPlayer((prev) => {
        if (prev.hasImmortality || prev.hasGodhood) {
          showTemporaryBanner(
            `Defeated by ${boss.name}, but your ${prev.hasImmortality ? 'Immortality' : 'Godhood'} protected you from dying in combat!`
          );
          return prev;
        }
        const lostGrandPriest = boss.id === 'grand_priest' && Boolean(prev.isGrandPriest);
        const lostGrandZeno = boss.id === 'grand_zeno' && Boolean(prev.isGrandZeno);
        const durationLabel = formatDurationClock(Math.round(AFTERLIFE_DURATION_MS / 1000));

        if (lostGrandZeno) {
          showTemporaryBanner(
            `Defeated by ${boss.name}! The Previous Zeno reclaimed the Grand Zeno throne. King Kai's Auto-Training started (${durationLabel} until revival).`
          );
        } else if (lostGrandPriest) {
          showTemporaryBanner(
            `Defeated by ${boss.name}! You lost the Grand Priest title back to him. King Kai's Auto-Training started (${durationLabel} until revival).`
          );
        } else {
          showTemporaryBanner(
            `Defeated by ${boss.name}! King Kai's Auto-Training started in the Afterlife (${durationLabel} until revival).`
          );
        }

        return {
          ...prev,
          isDead: true,
          deathCause: 'BATTLE',
          afterlifeEndsAt: endsAt,
          afterlifeDeathsCount: (prev.afterlifeDeathsCount ?? 0) + 1,
          afterlifeFallenTo: boss.name,
          afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING, enabled: true },
          isGrandPriest: lostGrandPriest ? false : prev.isGrandPriest,
          isGrandZeno: lostGrandZeno ? false : prev.isGrandZeno,
          zenoAfterlifeEndsAt: lostGrandZeno ? null : prev.zenoAfterlifeEndsAt,
        };
      });
    },
    [player.hasImmortality, player.hasGodhood, showTemporaryBanner]
  );

  const handleRecordDamage = (damage: number) => {
    if (damage <= 0) return;
    setPlayer((prev) => ({
      ...prev,
      totalDamageDealt: (prev.totalDamageDealt ?? 0) + Math.round(damage),
    }));
  };

  const handleGainFormMastery = (formId: SaiyanFormId, amount: number) => {
    setPlayer((prev) => {
      const bonusAmount =
        prev.raceId === 'half_saiyan' ? Math.max(1, Math.round(amount * 1.2)) : amount;
      const oldXp = prev.formMastery[formId] ?? 0;
      const nextXp = Math.min(500, oldXp + bonusAmount);
      const oldRank = getMasteryLevel(oldXp);
      const newRank = getMasteryLevel(nextXp);
      let nextLog = prev.trainingActivityLog;
      if (newRank > oldRank) {
        const form = getFormById(formId, prev.raceId, prev.kaiokenMultiplier);
        nextLog = recordTrainingActivity(nextLog, {
          title:
            newRank >= 5
              ? `Mastered ${form.name} (Max Rank)`
              : `${form.shortName} Mastery Rank ${newRank}`,
          detail: 'Combat Mastery',
          category: 'MASTERY',
        });
      }
      return {
        ...prev,
        trainingActivityLog: nextLog,
        formMastery: {
          ...prev.formMastery,
          [formId]: nextXp,
        },
      };
    });
  };

  const handleClaimDailyReward = (challengeId: string, zeniReward: number, zenkaiReward: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setPlayer((prev) => {
      const claims = prev.lastClaimDate === todayStr ? { ...prev.dailyClaims } : {};
      claims[challengeId] = true;

      const isSaiyan = prev.raceId === 'saiyan';
      const nextZenkai = isSaiyan ? prev.zenkaiCharge + zenkaiReward : prev.zenkaiCharge;
      let nextBasePL = prev.basePowerLevel;
      let nextZenkaiCount = prev.zenkaiCount;
      let nextLog = prev.trainingActivityLog;
      if (isSaiyan && nextZenkai >= 100) {
        const zenkaiBonus = Math.round(nextBasePL * 0.16);
        nextBasePL += zenkaiBonus;
        nextZenkaiCount += 1;
        showTemporaryBanner(`Daily Zenkai Breakthrough! Base Power surged by +${formatPowerNumber(zenkaiBonus)}.`);
        nextLog = recordTrainingActivity(nextLog, {
          title: `Zenkai Breakthrough #${nextZenkaiCount}`,
          detail: `+${formatPowerNumber(zenkaiBonus)} Base PL (Daily Mission)`,
          category: 'ZENKAI',
        });
      } else {
        showTemporaryBanner(
          isSaiyan
            ? `Claimed reward: +${zeniReward.toLocaleString()} Zeni & +${zenkaiReward}% Zenkai!`
            : `Claimed reward: +${zeniReward.toLocaleString()} Zeni!`
        );
      }

      return {
        ...prev,
        zeni: prev.zeni + zeniReward,
        zenkaiCharge: isSaiyan ? nextZenkai % 100 : prev.zenkaiCharge,
        zenkaiCount: nextZenkaiCount,
        basePowerLevel: nextBasePL,
        lastClaimDate: todayStr,
        dailyClaims: claims,
        trainingActivityLog: nextLog,
      };
    });
  };

  const handleClaimAllDailyRewards = (
    missions: Array<{ id: string; rewardZeni: number; rewardZenkai: number }>
  ) => {
    if (missions.length === 0) return;
    const todayStr = new Date().toISOString().split('T')[0];
    setPlayer((prev) => {
      const claims = prev.lastClaimDate === todayStr ? { ...prev.dailyClaims } : {};
      let totalZeni = 0;
      let totalZenkai = 0;
      let claimedNow = 0;
      for (const m of missions) {
        if (!claims[m.id]) {
          claims[m.id] = true;
          totalZeni += m.rewardZeni;
          totalZenkai += m.rewardZenkai;
          claimedNow += 1;
        }
      }
      if (claimedNow === 0) return prev;

      const isSaiyan = prev.raceId === 'saiyan';
      let nextZenkai = isSaiyan ? prev.zenkaiCharge + totalZenkai : prev.zenkaiCharge;
      let nextBasePL = prev.basePowerLevel;
      let nextZenkaiCount = prev.zenkaiCount;
      let nextLog = prev.trainingActivityLog;
      while (isSaiyan && nextZenkai >= 100) {
        const zenkaiBonus = Math.round(nextBasePL * 0.14);
        nextBasePL += zenkaiBonus;
        nextZenkai -= 100;
        nextZenkaiCount += 1;
        nextLog = recordTrainingActivity(nextLog, {
          title: `Zenkai Breakthrough #${nextZenkaiCount}`,
          detail: `+${formatPowerNumber(zenkaiBonus)} Base PL (Daily Missions)`,
          category: 'ZENKAI',
        });
      }

      showTemporaryBanner(
        `Claimed ${claimedNow} Daily Missions! +${totalZeni.toLocaleString()} Zeni${
          isSaiyan ? ` & +${totalZenkai}% Zenkai` : ''
        }`
      );

      return {
        ...prev,
        zeni: prev.zeni + totalZeni,
        zenkaiCharge: isSaiyan ? nextZenkai : prev.zenkaiCharge,
        zenkaiCount: nextZenkaiCount,
        basePowerLevel: nextBasePL,
        lastClaimDate: todayStr,
        dailyClaims: claims,
        trainingActivityLog: nextLog,
      };
    });
  };

  const handleHarvestSenzuFarm = (harvestCount: number, goldenCount: number, speedScore: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setPlayer((prev) => {
      const claims = prev.lastClaimDate === todayStr ? { ...prev.dailyClaims } : {};
      claims['senzu_farm'] = true;

      const isSaiyan = prev.raceId === 'saiyan';
      const nextZenkai = isSaiyan ? prev.zenkaiCharge + 40 : prev.zenkaiCharge;
      let nextBasePL = prev.basePowerLevel;
      let nextZenkaiCount = prev.zenkaiCount;
      let nextLog = prev.trainingActivityLog;
      if (isSaiyan && nextZenkai >= 100) {
        const zenkaiBonus = Math.round(nextBasePL * 0.16);
        nextBasePL += zenkaiBonus;
        nextZenkaiCount += 1;
        nextLog = recordTrainingActivity(nextLog, {
          title: `Zenkai Breakthrough #${nextZenkaiCount}`,
          detail: `+${formatPowerNumber(zenkaiBonus)} Base PL (Korin's Farm)`,
          category: 'ZENKAI',
        });
      }

      const totalSenzuGained = harvestCount + goldenCount * 3; // Golden senzu beans count as 3 normal beans or rare currency
      showTemporaryBanner(
        `Korin’s Farm Harvested! +${harvestCount} Senzu Beans${
          goldenCount > 0 ? ` +${goldenCount} Rare Golden Senzu!` : ''
        } +4,000 Zeni`
      );

      return {
        ...prev,
        senzuBeans: prev.senzuBeans + totalSenzuGained,
        zeni: prev.zeni + 4000,
        zenkaiCharge: isSaiyan ? nextZenkai % 100 : prev.zenkaiCharge,
        zenkaiCount: nextZenkaiCount,
        basePowerLevel: nextBasePL,
        lastClaimDate: todayStr,
        dailyClaims: claims,
        trainingActivityLog: nextLog,
      };
    });
  };
  const handleClaimAchievement = (
    achievementId: string,
    statBonus: { strength?: number; kiControl?: number; speed?: number; endurance?: number; zeni?: number }
  ) => {
    setPlayer((prev) => {
      const claims = { ...(prev.claimedAchievements ?? {}), [achievementId]: true };
      return {
        ...prev,
        strength: prev.strength + (statBonus.strength ?? 0),
        kiControl: prev.kiControl + (statBonus.kiControl ?? 0),
        speed: prev.speed + (statBonus.speed ?? 0),
        endurance: prev.endurance + (statBonus.endurance ?? 0),
        zeni: prev.zeni + (statBonus.zeni ?? 0),
        claimedAchievements: claims,
      };
    });
    showTemporaryBanner('Achievement unlocked! Permanent stat buffs and title claimed.');
  };

  const handleClaimAllAchievements = (items: AchievementItem[]) => {
    if (items.length === 0) return;
    setPlayer((prev) => {
      const claims = { ...(prev.claimedAchievements ?? {}) };
      let strength = 0;
      let kiControl = 0;
      let speed = 0;
      let endurance = 0;
      let zeni = 0;
      let claimedNow = 0;
      for (const ach of items) {
        if (!claims[ach.id]) {
          claims[ach.id] = true;
          strength += ach.statBonus.strength ?? 0;
          kiControl += ach.statBonus.kiControl ?? 0;
          speed += ach.statBonus.speed ?? 0;
          endurance += ach.statBonus.endurance ?? 0;
          zeni += ach.statBonus.zeni ?? 0;
          claimedNow += 1;
        }
      }
      if (claimedNow === 0) return prev;
      showTemporaryBanner(
        `Claimed ${claimedNow} Achievement${claimedNow > 1 ? 's' : ''}! Permanent stat buffs & titles applied.`
      );
      return {
        ...prev,
        strength: prev.strength + strength,
        kiControl: prev.kiControl + kiControl,
        speed: prev.speed + speed,
        endurance: prev.endurance + endurance,
        zeni: prev.zeni + zeni,
        claimedAchievements: claims,
      };
    });
  };

  const handleSparVictory = (rewardZeni: number, rewardPower: number) => {
    setPlayer((prev) => {
      const isSaiyan = prev.raceId === 'saiyan';
      const nextZenkaiTotal = isSaiyan ? prev.zenkaiCharge + 15 : prev.zenkaiCharge;
      const triggeredZenkai = isSaiyan && nextZenkaiTotal >= 100;
      const baseAfterReward = prev.basePowerLevel + rewardPower;
      const zenkaiBonus = triggeredZenkai ? Math.round(baseAfterReward * 0.08) : 0;

      const nextWorldYear = prev.worldYear + 1;
      const newlyDeceased = getNewlyDeceasedSagaFighters(prev.worldYear, nextWorldYear);
      const npcProgress = advanceOtherFightersTraining(
        { ...prev, worldYear: nextWorldYear },
        1
      );
      const ageEffects = applyLivingYearAgeEffects(prev, nextWorldYear);
      if (newlyDeceased.length > 0) {
        showTemporaryBanner(
          `${newlyDeceased.map((b) => b.name).join(', ')} passed away from old age and entered the Afterlife!`
        );
      } else if (triggeredZenkai) {
        showTemporaryBanner(
          `Sparring Victory + Zenkai Breakthrough! +${rewardZeni.toLocaleString()} Zeni & +${formatPowerNumber(
            rewardPower + zenkaiBonus
          )} Base Power!`
        );
      } else if (ageEffects.ageAlertBanner) {
        showTemporaryBanner(ageEffects.ageAlertBanner);
      } else if (npcProgress.announcements.length > 0) {
        showTemporaryBanner(npcProgress.announcements[0]);
      } else {
        showTemporaryBanner(
          `Sparring Victory! +${rewardZeni.toLocaleString()} Zeni & +${formatPowerNumber(rewardPower)} Power Level gained!`
        );
      }

      return {
        ...prev,
        zeni: prev.zeni + rewardZeni,
        basePowerLevel: baseAfterReward + zenkaiBonus,
        strength: ageEffects.strength,
        kiControl: ageEffects.kiControl,
        speed: ageEffects.speed,
        endurance: ageEffects.endurance,
        activeFormId: ageEffects.activeFormId,
        zenkaiCharge: isSaiyan ? nextZenkaiTotal % 100 : prev.zenkaiCharge,
        zenkaiCount: triggeredZenkai ? prev.zenkaiCount + 1 : prev.zenkaiCount,
        totalBattlesWon: (prev.totalBattlesWon ?? 0) + 1,
        worldYear: nextWorldYear,
        birthWorldYear: ageEffects.birthWorldYear,
        randomUniverseFighters: npcProgress.randomUniverseFighters,
        sagaFighterTraining: npcProgress.sagaFighterTraining,
        trainingActivityLog: triggeredZenkai
          ? recordTrainingActivity(prev.trainingActivityLog, {
              title: `Zenkai Breakthrough #${prev.zenkaiCount + 1}`,
              detail: `+${formatPowerNumber(zenkaiBonus)} Base PL (Sparring)`,
              category: 'ZENKAI',
            })
          : prev.trainingActivityLog,
      };
    });
  };

  const handleCompleteTournament = (result: TournamentCompletionPayload) => {
    setTransformFlashKey((k) => k + 1);
    setPlayer((prev) => {
      const isChampion = result.playerPlacement === 'Champion';
      let nextBalls = prev.dragonBallsCollected;
      if (isChampion && nextBalls.length < 7 && !isEarthDragonBallsStone(prev)) {
        const star = pickMissingDragonBall(nextBalls);
        if (star !== null) {
          nextBalls = [...nextBalls, star];
        }
      }
      const nextTournamentYear = prev.worldYear + TOURNAMENT_GAP_YEARS;
      showTemporaryBanner(
        isChampion
          ? `World Champion! +${result.prizeZeni.toLocaleString()} Zeni · Next Tournament in Age ${nextTournamentYear} (5 years)!`
          : `Tournament finished (${result.playerPlacement})! +${result.prizeZeni.toLocaleString()} Zeni · Next Tournament in Age ${nextTournamentYear}.`
      );
      return {
        ...prev,
        zeni: prev.zeni + result.prizeZeni,
        basePowerLevel: prev.basePowerLevel + result.prizePowerBoost,
        dragonBallsCollected: nextBalls,
        tournamentsWon: prev.tournamentsWon + (isChampion ? 1 : 0),
        tournamentsEntered: prev.tournamentsEntered + 1,
        tournamentEdition: prev.tournamentEdition + 1,
        nextTournamentYear,
        totalBattlesWon:
          prev.totalBattlesWon +
          (result.playerPlacement === 'Champion'
            ? 3
            : result.playerPlacement === 'Finalist'
            ? 2
            : result.playerPlacement === 'Semifinalist'
            ? 1
            : 0),
        tournamentHistory: [
          {
            edition: result.edition,
            year: result.year,
            championName: result.championName,
            playerPlacement: result.playerPlacement,
            finalOpponentName: result.finalOpponentName,
            prizeZeni: result.prizeZeni,
            winMethod: result.winMethod,
          },
          ...prev.tournamentHistory,
        ].slice(0, 20),
      };
    });
  };

  const handleCompleteTop = (result: TopCompletionPayload) => {
    setTransformFlashKey((k) => k + 1);
    setPlayer((prev) => {
      let nextBalls = prev.dragonBallsCollected;
      if (result.won && nextBalls.length < 7 && !isEarthDragonBallsStone(prev)) {
        const star = pickMissingDragonBall(nextBalls);
        if (star !== null) {
          nextBalls = [...nextBalls, star];
        }
      }
      const nextRunNumber = (prev.topEntered ?? 0) + 1;
      showTemporaryBanner(
        result.won
          ? `Universe 7 Wins the Tournament of Power! +${result.prizeZeni.toLocaleString()} Zeni & +${formatPowerNumber(
              result.prizePowerBoost
            )} Base PL!`
          : `Tournament of Power complete (${result.eliminationsByPlayer} KOs) · +${result.prizeZeni.toLocaleString()} Zeni`
      );
      return {
        ...prev,
        zeni: prev.zeni + result.prizeZeni,
        basePowerLevel: prev.basePowerLevel + result.prizePowerBoost,
        dragonBallsCollected: nextBalls,
        topWins: (prev.topWins ?? 0) + (result.won ? 1 : 0),
        topEntered: nextRunNumber,
        totalBattlesWon: (prev.totalBattlesWon ?? 0) + result.eliminationsByPlayer,
        topHistory: [
          {
            runNumber: nextRunNumber,
            won: result.won,
            eliminationsByPlayer: result.eliminationsByPlayer,
            universesErased: result.universesErased,
            finalOpponentName: result.finalOpponentName,
            prizeZeni: result.prizeZeni,
            minutesSurvived: result.minutesSurvived,
          },
          ...(prev.topHistory ?? []),
        ].slice(0, 20),
      };
    });
  };

  const handleCompleteOtherworld = (result: OtherworldCompletionPayload) => {
    setTransformFlashKey((k) => k + 1);
    setPlayer((prev) => {
      const isChampion = result.playerPlacement === 'Grand Kai Champion';
      let nextBalls = prev.dragonBallsCollected;
      if (isChampion && nextBalls.length < 7 && !isEarthDragonBallsStone(prev)) {
        const star = pickMissingDragonBall(nextBalls);
        if (star !== null) {
          nextBalls = [...nextBalls, star];
        }
      }
      showTemporaryBanner(
        isChampion
          ? `Grand Kai Champion! +${result.prizeZeni.toLocaleString()} Zeni & +${formatPowerNumber(
              result.prizePowerBoost
            )} Base PL!`
          : `Otherworld Tournament finished (${result.playerPlacement}) · +${result.prizeZeni.toLocaleString()} Zeni`
      );
      return {
        ...prev,
        zeni: prev.zeni + result.prizeZeni,
        basePowerLevel: prev.basePowerLevel + result.prizePowerBoost,
        dragonBallsCollected: nextBalls,
        otherworldWins: (prev.otherworldWins ?? 0) + (isChampion ? 1 : 0),
        otherworldEntered: (prev.otherworldEntered ?? 0) + 1,
        totalBattlesWon:
          (prev.totalBattlesWon ?? 0) +
          (isChampion
            ? 3
            : result.playerPlacement === 'Finalist'
            ? 2
            : result.playerPlacement === 'Semifinalist'
            ? 1
            : 0),
        otherworldHistory: [
          {
            edition: result.edition,
            championName: result.championName,
            playerPlacement: result.playerPlacement,
            finalOpponentName: result.finalOpponentName,
            prizeZeni: result.prizeZeni,
            winMethod: result.winMethod,
            inAfterlife: result.inAfterlife,
          },
          ...(prev.otherworldHistory ?? []),
        ].slice(0, 20),
      };
    });
  };

  const handleRadarHunt = (setType: 'EARTH' | 'NAMEK' | 'SUPER' = 'EARTH') => {
    setPlayer((prev) => {
      const ballsKey =
        setType === 'SUPER'
          ? 'superDragonBallsCollected'
          : setType === 'NAMEK'
          ? 'namekDragonBallsCollected'
          : 'dragonBallsCollected';
      const currentBalls = prev[ballsKey] ?? [];
      if (setType === 'EARTH' && isEarthDragonBallsStone(prev)) {
        const remainingSecs = Math.max(
          1,
          Math.ceil(((prev.dragonBallsStoneUntil ?? Date.now()) - Date.now()) / 1000)
        );
        showTemporaryBanner(
          `Earth Dragon Balls are turned to stone and will reactivate in ${formatDurationClock(remainingSecs)}.`
        );
        return prev;
      }
      if (prev.stamina < 30 || currentBalls.length >= 7) return prev;
      const star = pickMissingDragonBall(currentBalls);
      if (star === null) return prev;
      const nextBalls = [...currentBalls, star];
      const setName =
        setType === 'SUPER'
          ? 'Super Dragon Ball'
          : setType === 'NAMEK'
          ? 'Namekian Dragon Ball'
          : 'Dragon Ball';
      showTemporaryBanner(
        `Radar Locked! Retrieved the ${star}-Star ${setName} (${nextBalls.length}/7)!`
      );
      return {
        ...prev,
        stamina: prev.stamina - 30,
        [ballsKey]: nextBalls,
      };
    });
  };

  const handleGrantWish = (wish: ShenronWishPayload, setType: 'EARTH' | 'NAMEK' | 'SUPER' = 'EARTH') => {
    if (shenronDepartTimerRef.current !== null) {
      window.clearTimeout(shenronDepartTimerRef.current);
    }
    setTransformFlashKey((k) => k + 1);
    setShakeKey((k) => k + 1);
    shenronDepartTimerRef.current = window.setTimeout(() => {
      shenronDepartTimerRef.current = null;
      setTransformFlashKey((k) => k + 1);
      setShakeKey((k) => k + 1);
    }, 3200);
    setPlayer((prev) => {
      const ballsKey =
        setType === 'SUPER'
          ? 'superDragonBallsCollected'
          : setType === 'NAMEK'
          ? 'namekDragonBallsCollected'
          : 'dragonBallsCollected';
      const currentBalls = prev[ballsKey] ?? [];
      const rawPrevEffective = getUnsuppressedPowerLevel(prev);
      const hasNumericalError =
        typeof prev.basePowerLevel !== 'number' ||
        Number.isNaN(prev.basePowerLevel) ||
        !Number.isFinite(prev.basePowerLevel) ||
        Number.isNaN(rawPrevEffective) ||
        !Number.isFinite(rawPrevEffective);
      const isCriticalOverflow =
        hasNumericalError || prev.basePowerLevel >= 1e24 || rawPrevEffective >= 1e30;
      const allowOverflowBypass = Boolean(
        wish.isOverflowStabilize &&
          (hasNumericalError || (currentBalls.length >= 7 && isCriticalOverflow))
      );

      if (currentBalls.length < 7 && !(wish.isOverflowStabilize && hasNumericalError)) {
        return prev;
      }
      if (
        wish.reviveFromAfterlife &&
        prev.isDead &&
        prev.deathCause === 'NATURAL' &&
        prev.afterlifeEndsAt &&
        Date.now() < prev.afterlifeEndsAt
      ) {
        showTemporaryBanner(
          'Natural death cannot be bypassed by the Dragon Balls. Your spirit can only be restored to life after 1 hour.'
        );
        return prev;
      }

      if (setType === 'EARTH' && isEarthDragonBallsStone(prev) && !allowOverflowBypass) {
        const remainingSecs = Math.max(
          1,
          Math.ceil(((prev.dragonBallsStoneUntil ?? Date.now()) - Date.now()) / 1000)
        );
        showTemporaryBanner(
          `The Earth Dragon Balls are turned to stone and will reactivate in ${formatDurationClock(remainingSecs)}.`
        );
        return prev;
      }

      const willHaveGodhood = wish.removeGodhood
        ? false
        : prev.hasGodhood || Boolean(wish.grantGodhood);
      const allowedWishForms = (wish.unlockFormIds ?? []).filter((fid) => {
        const f = getFormById(fid, prev.raceId, prev.kaiokenMultiplier);
        return (!f.requiresGodhood || willHaveGodhood) && !isFormBlockedBySaiyanLineage(prev, f);
      });

      const unlockedSet = new Set(prev.unlockedForms);
      if (wish.removeGodhood) {
        for (const fid of Array.from(unlockedSet)) {
          const f = getFormById(fid, prev.raceId, prev.kaiokenMultiplier);
          if (f.requiresGodhood) {
            unlockedSet.delete(fid);
          }
        }
      }
      allowedWishForms.forEach((fid) => unlockedSet.add(fid));
      const nextUnlockedForms = Array.from(unlockedSet);

      const nextMastery = { ...prev.formMastery };
      if (wish.masteryAllGain) {
        nextUnlockedForms.forEach((fid) => {
          nextMastery[fid] = Math.min(500, (nextMastery[fid] ?? 0) + wish.masteryAllGain!);
        });
      }
      allowedWishForms.forEach((fid) => {
        nextMastery[fid] = Math.max(40, nextMastery[fid] ?? 0);
      });

      const nextGravityIds =
        wish.unlockGravityId && !prev.unlockedGravityIds.includes(wish.unlockGravityId)
          ? [...prev.unlockedGravityIds, wish.unlockGravityId]
          : prev.unlockedGravityIds;
      const unlockedTier = wish.unlockGravityId
        ? GRAVITY_TIERS.find((g) => g.id === wish.unlockGravityId)
        : undefined;

      const nextMaxStamina = prev.maxStamina + (wish.maxStaminaGain ?? 0);
      const nextMaxKi = prev.maxKi + (wish.maxKiGain ?? 0) + (wish.kiGain ?? 0) * 2;

      const safePrevBasePL =
        typeof prev.basePowerLevel === 'number' &&
        Number.isFinite(prev.basePowerLevel) &&
        prev.basePowerLevel >= 1
          ? prev.basePowerLevel
          : 1_000_000;
      let nextBasePowerLevel = safePrevBasePL + (wish.basePLGain ?? 0);
      if (typeof wish.setBasePL === 'number' && Number.isFinite(wish.setBasePL)) {
        nextBasePowerLevel = Math.max(1500, Math.round(wish.setBasePL));
        setAutoTrainStats({ cycles: 0, totalPowerGained: 0, statusText: 'Base Power and gains reset by Shenron.' });
      } else if (
        typeof wish.reduceBasePLFraction === 'number' &&
        Number.isFinite(wish.reduceBasePLFraction)
      ) {
        const baseline =
          Number.isFinite(prev.basePowerLevel) && prev.basePowerLevel < 1e24
            ? safePrevBasePL
            : 1_000_000_000_000;
        nextBasePowerLevel = Math.max(
          1500,
          Math.round(baseline * wish.reduceBasePLFraction)
        );
      }
      if (!Number.isFinite(nextBasePowerLevel) || nextBasePowerLevel < 1500) {
        nextBasePowerLevel = 1500;
      }

      const consumedSevenBalls = currentBalls.length >= 7;
      const nextEarthUses =
        setType === 'EARTH' && consumedSevenBalls && !allowOverflowBypass
          ? (prev.earthDragonBallUses ?? 0) + 1
          : (prev.earthDragonBallUses ?? 0);
      const earthTurnedToStone =
        setType === 'EARTH' &&
        consumedSevenBalls &&
        !allowOverflowBypass &&
        nextEarthUses >= EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE;
      const nextStoneUntil = earthTurnedToStone
        ? Date.now() + EARTH_DRAGON_BALL_STONE_DURATION_MS
        : (prev.dragonBallsStoneUntil ?? null);

      let wishActivityLog = prev.trainingActivityLog;
      for (const fid of allowedWishForms) {
        if (!prev.unlockedForms.includes(fid)) {
          const unlockedForm = getFormById(fid, prev.raceId, prev.kaiokenMultiplier);
          wishActivityLog = recordTrainingActivity(wishActivityLog, {
            title: `Unlocked ${unlockedForm.name}`,
            detail: 'Dragon Ball Wish',
            category: 'FORM',
          });
        }
      }
      if (wish.unlockGravityId && !prev.unlockedGravityIds.includes(wish.unlockGravityId) && unlockedTier) {
        wishActivityLog = recordTrainingActivity(wishActivityLog, {
          title: `Mastered Gravity x${unlockedTier.multiplier}`,
          detail: `${unlockedTier.name} (Wish)`,
          category: 'GRAVITY',
        });
      }
      if (wish.masteryAllGain) {
        for (const fid of nextUnlockedForms) {
          const oldRank = getMasteryLevel(prev.formMastery[fid] ?? 0);
          const newRank = getMasteryLevel(nextMastery[fid] ?? 0);
          if (newRank > oldRank) {
            const masteredForm = getFormById(fid, prev.raceId, prev.kaiokenMultiplier);
            wishActivityLog = recordTrainingActivity(wishActivityLog, {
              title:
                newRank >= 5
                  ? `Mastered ${masteredForm.name} (Max Rank)`
                  : `${masteredForm.shortName} Mastery Rank ${newRank}`,
              detail: 'Dragon Ball Wish',
              category: 'MASTERY',
            });
          }
        }
      }

      const nextState: PlayerProgress = {
        ...prev,
        basePowerLevel: nextBasePowerLevel,
        strength: prev.strength + (wish.strengthGain ?? 0),
        kiControl: prev.kiControl + (wish.kiGain ?? 0),
        speed: prev.speed + (wish.speedGain ?? 0),
        endurance: prev.endurance + (wish.enduranceGain ?? 0),
        maxKi: nextMaxKi,
        maxStamina: nextMaxStamina,
        stamina: nextMaxStamina,
        zeni: prev.zeni + (wish.zeniGain ?? 0),
        senzuBeans: prev.senzuBeans + (wish.senzuGain ?? 0),
        unlockedForms: nextUnlockedForms,
        kaiokenMultiplier:
          typeof wish.kaiokenMultiplier === 'number'
            ? normalizeKaiokenMultiplier(wish.kaiokenMultiplier)
            : prev.kaiokenMultiplier,
        formMastery: nextMastery,
        unlockedGravityIds: nextGravityIds,
        activeGravityId: wish.unlockGravityId ?? prev.activeGravityId,
        customGravityMultiplier: unlockedTier ? unlockedTier.multiplier : prev.customGravityMultiplier,
        hasImmortality: wish.removeImmortality
          ? false
          : prev.hasImmortality || !!wish.grantImmortality,
        hasGodhood: wish.removeGodhood
          ? false
          : prev.hasGodhood || !!wish.grantGodhood,
        birthWorldYear:
          typeof wish.setAgeYears === 'number' && Number.isFinite(wish.setAgeYears) && wish.setAgeYears >= 1
            ? prev.worldYear - Math.min(9999, Math.round(wish.setAgeYears))
            : prev.birthWorldYear,
        isDead: wish.reviveFromAfterlife ? false : prev.isDead,
        afterlifeEndsAt: wish.reviveFromAfterlife ? null : prev.afterlifeEndsAt,
        afterlifeFallenTo: wish.reviveFromAfterlife ? undefined : prev.afterlifeFallenTo,
        deathCause: wish.reviveFromAfterlife ? undefined : prev.deathCause,
        afterlifeTraining: wish.reviveFromAfterlife ? undefined : prev.afterlifeTraining,
        otherworldTraining: wish.reviveFromAfterlife ? undefined : prev.otherworldTraining,
        [ballsKey]: consumedSevenBalls ? [] : currentBalls,
        earthDragonBallUses: earthTurnedToStone ? EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE : nextEarthUses,
        dragonBallsStoneUntil: nextStoneUntil,
        wishesGrantedCount: prev.wishesGrantedCount + 1,
        porungaWishesCount:
          setType === 'NAMEK' ? (prev.porungaWishesCount ?? 0) + 1 : prev.porungaWishesCount,
        superShenronWishesCount:
          setType === 'SUPER' ? (prev.superShenronWishesCount ?? 0) + 1 : prev.superShenronWishesCount,
        trainingActivityLog: wishActivityLog,
        wishHistory: [
          {
            wishTitle: wish.wishTitle,
            grantedAt: new Date().toISOString(),
            dragonType: setType,
            outcomeSummary: wish.shenronResponse,
          },
          ...(prev.wishHistory ?? []),
        ].slice(0, 30),
      };

      if (allowedWishForms.length > 0) {
        const candidateId = allowedWishForms[allowedWishForms.length - 1];
        const candidateForm = getFormById(candidateId, nextState.raceId, nextState.kaiokenMultiplier);
        if (meetsFormPowerAndStatRequirements(nextState, candidateForm).meetsAll) {
          nextState.activeFormId = candidateId;
        }
      }

      const activeFormAfterWish = getFormById(
        nextState.activeFormId,
        nextState.raceId,
        nextState.kaiokenMultiplier
      );
      if (!meetsFormPowerAndStatRequirements(nextState, activeFormAfterWish).meetsAll) {
        nextState.activeFormId = getRaceById(nextState.raceId).baseFormId;
      }

      const unsuppressedAfterWish = getUnsuppressedPowerLevel(nextState);
      if (
        typeof nextState.suppressedPowerLevel === 'number' &&
        (!Number.isFinite(nextState.suppressedPowerLevel) ||
          nextState.suppressedPowerLevel >= unsuppressedAfterWish)
      ) {
        nextState.suppressedPowerLevel = null;
      }

      const setName =
        setType === 'SUPER'
          ? 'Super Shenron'
          : setType === 'NAMEK'
          ? 'Porunga'
          : 'Shenron';
      showTemporaryBanner(
        earthTurnedToStone
          ? `Shenron granted "${wish.wishTitle}"! From overuse, the Earth Dragon Balls turned to stone for 30 minutes before reactivating.`
          : `${setName} granted your wish: "${wish.wishTitle}"!`
      );

      return nextState;
    });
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
    setActiveTab('DOJO');
    setScreen('PLAYING');
    if (isSaiyanBloodlineRace(chosenRace.id)) {
      const classMeta = getSaiyanClassMeta(freshPlayer.saiyanClass);
      showTemporaryBanner(
        `${chosenName} begins as a ${classMeta?.label ?? 'Saiyan'} (${
          freshPlayer.canBecomeSuperSaiyan ? 'Super Saiyan Lineage' : 'Kaioken Cap — SSJ1 via Dragon Balls'
        })!`
      );
    }
  };

  const startOrContinueGame = () => {
    soundEngine.playTransform();
    setHasExistingSave(true);
    setScreen('PLAYING');
  };

  const effectivePL = getEffectivePowerLevel(player);
  const activeRace = getRaceById(player.raceId);
  const activeRaceForms = getAvailableFormsForPlayer(player);
  const saiyanClassMeta = isSaiyanBloodlineRace(player.raceId)
    ? getSaiyanClassMeta(player.saiyanClass ?? 'low_class')
    : null;
  const unlockedInActiveRace = activeRaceForms.filter((f) =>
    player.unlockedForms.includes(f.id)
  ).length;
  const readiness = useMemo(() => getGameReadiness(player, ACHIEVEMENTS_LIST), [player]);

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

          {/* Zone 2: Max 5 Concise Single-Line Navigation Links */}
          {screen === 'PLAYING' ? (
            <nav aria-label="Primary sections" className="hidden md:flex items-center gap-6 text-sm font-medium">
              {(
                [
                  { id: 'DOJO', label: 'Training' },
                  { id: 'FORMS', label: 'Transformations' },
                  { id: 'BATTLES', label: 'Battles' },
                  { id: 'TOURNAMENT', label: 'Tournaments' },
                  { id: 'DRAGON_BALLS', label: 'Dragon Balls' },
                ] as Array<{ id: ActiveTab; label: string }>
              ).map((item) => (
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
            <nav aria-label="Overview sections" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
              <a href="#how-it-works" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
                Training Loop
              </a>
              <a href="#transformations-preview" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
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
                  Dragon Ball Z Martial Training Simulator
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white [text-wrap:balance]">
                  Forge Your Legend. Awaken Every Race’s Ultimate Form.
                </h1>
                <p className="text-sm leading-relaxed text-slate-300 max-w-xl">
                  Name your fighter, choose from 7 iconic races—Saiyan, Half-Breed Saiyan, Human, Namekian, Frieza Race, Majin, or Bio-Android—and master Capsule Corp gravity training to conquer Saga rivals.
                </p>
              </div>

              {/* Warrior Name, Age & Race Selector */}
              <div className="rounded-xl border border-slate-800 bg-[#0B101B] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="flex-1">
                    <label htmlFor="title-warrior-name" className="block text-xs font-semibold text-slate-300 mb-1">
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
                  <div className="w-full sm:w-28">
                    <label htmlFor="title-warrior-age" className="block text-xs font-semibold text-slate-300 mb-1">
                      Age (yrs)
                    </label>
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
                            return {
                              ...prev,
                              birthWorldYear: prev.worldYear - clamped,
                              activeFormId:
                                clamped > AGE_TRANSFORMATION_LOCK_AGE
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
                            return {
                              ...prev,
                              birthWorldYear: prev.worldYear - clamped,
                              activeFormId:
                                clamped > AGE_TRANSFORMATION_LOCK_AGE
                                  ? race.baseFormId
                                  : prev.activeFormId,
                            };
                          });
                        }
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tabular text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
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
                          Rolled Saiyan Class:{' '}
                          <strong className={saiyanClassMeta.accentText}>
                            {saiyanClassMeta.label}
                          </strong>
                        </span>
                        <span
                          className={`font-semibold ${
                            player.canBecomeSuperSaiyan === false ? 'text-red-400' : 'text-amber-300'
                          }`}
                        >
                          {player.canBecomeSuperSaiyan === false
                            ? 'Kaioken Peak (SSJ1 via Dragon Balls)'
                            : 'Super Saiyan Awakening'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {player.canBecomeSuperSaiyan === false
                          ? 'Natural training caps at Kaioken (up to x100) — Super Saiyan 1 can only be unlocked by wishing on the Dragon Balls (SSJ2+ sealed).'
                          : `${saiyanClassMeta.description} Full Super Saiyan evolution path unlocked.`}
                      </p>
                      <p className={`text-[11px] font-medium ${saiyanClassMeta.accentText}`}>
                        {saiyanClassMeta.trainingPaceLabel}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={startOrContinueGame}
                    className="rounded-lg bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    {hasExistingSave ? 'Continue Training' : 'Start Training'}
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
                    {soundEnabled ? <Volume2 className="h-4 w-4 text-amber-400" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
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
                    <span className="font-semibold text-slate-200">{getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier).name}</span>)
                    <span aria-hidden="true"> · </span>
                    <span>Combat Power <strong className="font-mono-tabular text-amber-400">{formatPowerNumber(getEffectivePowerLevel(player))}</strong></span>
                    <span aria-hidden="true"> · </span>
                    <span>{unlockedInActiveRace} / {activeRaceForms.length} Forms Unlocked</span>
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[300px] bg-slate-950">
              <img
                src={ASSETS.ssjFighter}
                alt="Martial Warrior"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#111827] via-transparent to-transparent lg:block hidden" />
            </div>
          </section>

          {/* Training Loop Breakdown */}
          <section id="how-it-works" className="grid gap-5 md:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-2">
              <p className="font-display text-xl text-amber-400">01. Active Gravity Drills</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Time critical strikes, hold Ki resonance charges, and hit reflex targets to raise Base Power Level, Strength, Ki Control, and Speed.
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-2">
              <p className="font-display text-xl text-amber-400">02. 7 Races &amp; Evolutions</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Unlock race-exclusive trees for Saiyan, Half-Breed Saiyan (Beast &amp; Mystic), Human, Namekian (Orange), Frieza Race (Golden &amp; Black), Majin (Pure &amp; Ultra), and Bio-Android (Perfect &amp; Omega).
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-2">
              <p className="font-display text-xl text-amber-400">03. Saga Boss Battles</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Challenge Raditz, Vegeta, Frieza, Cell, Kid Buu, Dragon Ball GT villains (Rilldo, Super Baby 2, Super 17, Omega Shenron), and Jiren in active turn combat.
              </p>
            </div>
          </section>

          {/* Transformation Showcase Strip */}
          <section id="transformations-preview" className="rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-4">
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
          </section>
        </main>
      ) : (
        /* Active Play Workspace */
        <main
          id="main-workspace"
          className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-5 space-y-5"
        >
          <GameCommandHub
            player={player}
            activeTab={activeTab}
            showKeyboardHints={a11ySettings.showKeyboardHints}
            soundEnabled={soundEnabled}
            trainingMode={trainingMode}
            autoTrainingActive={autoTrainingActive}
            autoTotalPowerGained={autoTrainStats.totalPowerGained}
            afterlifeSecondsLeft={afterlifeSecondsLeft}
            bannerMessage={bannerMessage}
            readiness={{
              unlockableFormsCount: readiness.unlockableForms.length,
              claimableDailyCount: readiness.claimableDailyCount,
              claimedDailyCount: readiness.claimedDailyCount,
              totalDailiesCount: readiness.totalDailiesCount,
              claimableAchievementsCount: readiness.claimableAchievements.length,
              claimedAchievementsCount: readiness.claimedAchievementsCount,
              totalAchievementsCount: readiness.totalAchievementsCount,
              dragonBallsReadyAny: readiness.dragonBallsReady.any,
              tournamentOpen: readiness.tournamentOpen,
            }}
            onSelectTab={setActiveTab}
            onOpenProfile={() => {
              soundEngine.playClick();
              setProfileModalOpen(true);
            }}
            onOpenAccessibility={() => {
              soundEngine.playClick();
              setA11yModalOpen(true);
            }}
            onToggleSound={() => setSoundEnabled((s) => !s)}
            onOpenVolume={() => {
              soundEngine.playClick();
              setVolumeModalOpen(true);
            }}
          />

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Left Column: Persistent Saiyan Fighter Stage */}
            <div className="lg:col-span-4 lg:sticky lg:top-20">
              <FighterStage
                player={player}
                backgroundMode={activeTab === 'BATTLES' || activeTab === 'TOURNAMENT' ? 'ARENA' : 'DOJO'}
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
                  onSelectKaiPlanet={handleSelectKaiPlanet}
                  onUnlockKaiPlanet={handleUnlockKaiPlanet}
                  onBuyGear={handleBuyGear}
                  onRestRecover={handleRestRecover}
                  onUseSenzu={handleUseSenzu}
                  onBuySenzu={handleBuySenzu}
                  onSparVictory={handleSparVictory}
                  onRecordDamage={handleRecordDamage}
                  onGoToOtherworldTraining={() => setActiveTab('OTHERWORLD')}
                  onOpenUniverseRankings={() => setActiveTab('UNIVERSE')}
                  onOpenGalaxyMap={() => setActiveTab('PLANETS')}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'PLANETS' && (
                <GalaxyMapView
                  player={player}
                  onTravelPlanet={handleTravelGalaxyPlanet}
                  onTrainOnPlanet={handleTrainOnGalaxyPlanet}
                  onFightPlanetBoss={handleFightPlanetBoss}
                  onOpenDojo={() => setActiveTab('DOJO')}
                  onRestRecover={handleRestRecover}
                  onUseSenzu={handleUseSenzu}
                  onSelectKaiPlanet={handleSelectKaiPlanet}
                  onUnlockKaiPlanet={handleUnlockKaiPlanet}
                  onTrainAfterlifeLocation={handleTrainAfterlifeLocation}
                  onSelectOtherworldMaster={handleSelectOtherworldMaster}
                  onGoToOtherworldTraining={() => setActiveTab('OTHERWORLD')}
                  onGoToOtherworldTournament={() => {
                    setTournamentMode('OTHERWORLD');
                    setActiveTab('TOURNAMENT');
                  }}
                />
              )}

              {activeTab === 'OTHERWORLD' && (
                <OtherworldTrainingView
                  player={player}
                  afterlifeSecondsLeft={afterlifeSecondsLeft}
                  onSelectMaster={handleSelectOtherworldMaster}
                  onCompleteSpiritDrill={handleCompleteOtherworldSpiritDrill}
                  onToggleAfterlifeAutoTraining={handleToggleAfterlifeAutoTraining}
                  onSelectKaiPlanet={handleSelectKaiPlanet}
                  onUnlockKaiPlanet={handleUnlockKaiPlanet}
                  onTrainAfterlifeLocation={handleTrainAfterlifeLocation}
                  onRestRecover={handleRestRecover}
                  onUseSenzu={handleUseSenzu}
                  onGoToSagaBattles={() => setActiveTab('BATTLES')}
                  onGoToDragonBalls={() => setActiveTab('DRAGON_BALLS')}
                  onGoToOtherworldTournament={() => {
                    setTournamentMode('OTHERWORLD');
                    setActiveTab('TOURNAMENT');
                  }}
                />
              )}

              {activeTab === 'FORMS' && (
                <TransformationTree
                  player={player}
                  onUnlockForm={handleUnlockForm}
                  onActivateForm={handleSelectForm}
                  onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'BATTLES' && (
                <SagaBattleArena
                  player={player}
                  afterlifeSecondsLeft={afterlifeSecondsLeft}
                  initialBossId={pendingBattleBossId}
                  onConsumeInitialBoss={() => setPendingBattleBossId(undefined)}
                  onSelectForm={handleSelectForm}
                  onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                  onToggleAfterlifeAutoTraining={handleToggleAfterlifeAutoTraining}
                  onBattleVictory={handleBattleVictory}
                  onPlayerDeath={handlePlayerDeath}
                  onConsumeSenzuInBattle={handleUseSenzu}
                  onGainFormMastery={handleGainFormMastery}
                  onRecordDamage={handleRecordDamage}
                  onGoToTrainingDojo={() => setActiveTab('DOJO')}
                  onGoToOtherworldTraining={() => setActiveTab('OTHERWORLD')}
                  onGoToOtherworldTournament={() => {
                    setTournamentMode('OTHERWORLD');
                    setActiveTab('TOURNAMENT');
                  }}
                  onGoToDragonBalls={() => setActiveTab('DRAGON_BALLS')}
                  onGoToGalaxyMap={() => setActiveTab('PLANETS')}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'TOURNAMENT' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] p-1.5 w-fit">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setTournamentMode('BUDOKAI');
                        }}
                        className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                          tournamentMode === 'BUDOKAI'
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        World Martial Arts Tournament
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setTournamentMode('TOP');
                        }}
                        className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                          tournamentMode === 'TOP'
                            ? 'bg-purple-500 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Tournament of Power (80 Fighters)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setTournamentMode('OTHERWORLD');
                        }}
                        className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                          tournamentMode === 'OTHERWORLD'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Otherworld Tournament
                      </button>
                    </div>

                    {tournamentMode !== 'BUDOKAI' && (
                      <QuickRouteBar
                        onNavigate={setActiveTab}
                        routes={[
                          { tab: 'DOJO', label: 'Training Dojo' },
                          { tab: 'FORMS', label: 'Transformations' },
                          { tab: 'BATTLES', label: 'Saga Battles' },
                          { tab: 'DRAGON_BALLS', label: 'Dragon Balls' },
                          { tab: 'ACHIEVEMENTS', label: 'Achievements' },
                        ]}
                      />
                    )}
                  </div>

                  {tournamentMode === 'BUDOKAI' ? (
                    <WorldTournamentView
                      player={player}
                      nextYearSecondsLeft={nextYearSecondsLeft}
                      onSelectForm={handleSelectForm}
                      onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                      onGainFormMastery={handleGainFormMastery}
                      onRecordDamage={handleRecordDamage}
                      onCompleteTournament={handleCompleteTournament}
                      onGoToTrainingDojo={() => setActiveTab('DOJO')}
                      onGoToSagaBattles={() => setActiveTab('BATTLES')}
                      onGoToDragonBalls={() => setActiveTab('DRAGON_BALLS')}
                      onGoToRetire={() => setActiveTab('UNIVERSE')}
                      onNavigateTab={setActiveTab}
                    />
                  ) : tournamentMode === 'TOP' ? (
                    <TournamentOfPowerView
                      player={player}
                      onSelectForm={handleSelectForm}
                      onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                      onGainFormMastery={handleGainFormMastery}
                      onRecordDamage={handleRecordDamage}
                      onCompleteTop={handleCompleteTop}
                      onGoToTrainingDojo={() => setActiveTab('DOJO')}
                      onGoToDragonBalls={() => setActiveTab('DRAGON_BALLS')}
                    />
                  ) : (
                    <OtherworldTournamentView
                      player={player}
                      onSelectForm={handleSelectForm}
                      onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                      onConsumeSenzuInBattle={handleUseSenzu}
                      onGainFormMastery={handleGainFormMastery}
                      onRecordDamage={handleRecordDamage}
                      onCompleteOtherworld={handleCompleteOtherworld}
                      onGoToTrainingDojo={() => setActiveTab('DOJO')}
                      onGoToSagaBattles={() => setActiveTab('BATTLES')}
                    />
                  )}
                </div>
              )}

              {activeTab === 'UNIVERSE' && (
                <UniverseRankingsView
                  player={player}
                  onScoutRandomFighters={handleScoutRandomUniverseFighters}
                  onRetireWarrior={handleRetireWarrior}
                  onGoToDragonBalls={() => setActiveTab('DRAGON_BALLS')}
                />
              )}

              {activeTab === 'DRAGON_BALLS' && (
                <DragonBallsView
                  player={player}
                  transformFlashKey={transformFlashKey}
                  shakeKey={shakeKey}
                  onRadarHunt={handleRadarHunt}
                  onGrantWish={handleGrantWish}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'MISSIONS' && (
                <DailyChallenges
                  player={player}
                  onClaimReward={handleClaimDailyReward}
                  onClaimAllRewards={handleClaimAllDailyRewards}
                  onHarvestSenzuFarm={handleHarvestSenzuFarm}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'ACHIEVEMENTS' && (
                <AchievementsView
                  player={player}
                  onClaimAchievement={handleClaimAchievement}
                  onClaimAllAchievements={handleClaimAllAchievements}
                  onNavigateTab={setActiveTab}
                />
              )}
            </div>
          </div>
        </main>
      )}

      <VolumeSettingsModal
        isOpen={volumeModalOpen}
        soundEnabled={soundEnabled}
        volumes={volumeSettings}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onChangeVolumes={handleChangeVolumes}
        onClose={() => setVolumeModalOpen(false)}
      />

      <ProfileModal
        isOpen={profileModalOpen}
        player={player}
        onUpdateIdentity={handleUpdateIdentity}
        onOpenUniverseRetire={() => setActiveTab('UNIVERSE')}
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
