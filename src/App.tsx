import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Clock, SlidersHorizontal, Sparkles, User, Volume2, VolumeX } from 'lucide-react';
import { FighterStage } from './components/FighterStage';
import { SagaBattleArena } from './components/SagaBattleArena';
import { DrillRewardPayload, TrainingDojo } from './components/TrainingDojo';
import { TransformationTree } from './components/TransformationTree';
import { DailyChallenges } from './components/DailyChallenges';
import { AchievementItem, AchievementsView } from './components/AchievementsView';
import { DragonBallsView, ShenronWishPayload } from './components/DragonBallsView';
import { VolumeSettingsModal } from './components/VolumeSettingsModal';
import { ProfileModal } from './components/ProfileModal';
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
  AFTERLIFE_DURATION_MS,
  ASSETS,
  AutoTrainFocus,
  DEFAULT_PLAYER_BIRTH_YEAR,
  DEFAULT_UNLOCKED_KAI_PLANETS,
  GRAVITY_TIERS,
  INITIAL_AFTERLIFE_TRAINING,
  INITIAL_PLAYER_PROGRESS,
  KAI_PLANETS,
  TOURNAMENT_GAP_YEARS,
  TOURNAMENT_TIME_YEAR_MS,
  TRAINING_GEAR,
  WARRIOR_RACES,
  computeAfterlifeTickRates,
  computeDojoAutoCycleReward,
  formatDurationClock,
  formatPowerNumber,
  getActiveKaiPlanet,
  getEffectiveGravityConfig,
  getEffectivePowerLevel,
  getFormById,
  getFormsForRace,
  getMasteryLevel,
  getMaxUnlockedGravity,
  getPlayerAge,
  getRaceById,
  getTransformationAttemptInfo,
  getUnsuppressedPowerLevel,
  getWarriorRank,
  isKaiokenFormId,
  meetsFormPowerAndStatRequirements,
  normalizeKaiokenMultiplier,
} from './data/gameData';
import {
  ActiveTab,
  GameScreen,
  KaiPlanetId,
  OtherworldKaiMasterId,
  PlayerProgress,
  SagaBoss,
  SaiyanFormId,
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

function loadSavedProgress(): { progress: PlayerProgress; hasSave: boolean } {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { progress: INITIAL_PLAYER_PROGRESS, hasSave: false };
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
        typeof parsed.earthDragonBallUses === 'number' ? parsed.earthDragonBallUses : 0,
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
    };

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
    return { progress: INITIAL_PLAYER_PROGRESS, hasSave: false };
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
  const [transformFlashKey, setTransformFlashKey] = useState<number>(0);
  const [shakeKey, setShakeKey] = useState<number>(0);
  const shenronDepartTimerRef = useRef<number | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [activeEvilDragonBossId, setActiveEvilDragonBossId] = useState<string | undefined>(undefined);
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
            stamina: prev.maxStamina,
            basePowerLevel: prev.basePowerLevel + revivalBonus,
            zenkaiCharge: isSaiyan ? Math.min(99, prev.zenkaiCharge + 15) : prev.zenkaiCharge,
          };
        });
      }
    }, 400);
    return () => window.clearInterval(interval);
  }, [player.isDead, player.afterlifeEndsAt, showTemporaryBanner]);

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

        if (prev.raceId === 'saiyan' && nextZenkai >= 100) {
          nextZenkai -= 100;
          nextZenkaiCount += 1;
          nextBasePL += Math.round(nextBasePL * 0.06);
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
        }

        const appliedMasteryGain = Math.round(
          rates.masteryGain * (prev.raceId === 'half_saiyan' ? 1.2 : 1)
        );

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
          formMastery: {
            ...prev.formMastery,
            [prev.activeFormId]: Math.min(500, currMastery + appliedMasteryGain),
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

        if (isSaiyan && nextZenkai >= 100) {
          nextZenkai -= 100;
          nextZenkaiCount += 1;
          nextBasePL += Math.round(nextBasePL * 0.08);
        }

        const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;

        setAutoTrainStats((s) => ({
          cycles: s.cycles + 1,
          totalPowerGained: s.totalPowerGained + powerGain,
          statusText: `Auto-Trained (${autoTrainingFocus}): +${formatPowerNumber(powerGain)} PL · +${strengthGain} STR · +${kiGain} KI · +${speedGain} SPD · +${enduranceGain} END`,
        }));

        const kaiPlanet = getActiveKaiPlanet(prev);
        let nextDragonBalls = [...prev.dragonBallsCollected];
        let nextNamekBalls = [...(prev.namekDragonBallsCollected ?? [])];
        let nextSuperBalls = [...(prev.superDragonBallsCollected ?? [])];

        if (Math.random() < 0.25 + kaiPlanet.dragonDropBonus) {
          const availableSets: Array<'EARTH' | 'NAMEK' | 'SUPER'> = [];
          if (nextDragonBalls.length < 7) availableSets.push('EARTH');
          if (nextNamekBalls.length < 7) availableSets.push('NAMEK');
          if (nextSuperBalls.length < 7) availableSets.push('SUPER');

          if (availableSets.length > 0) {
            const targetSet = availableSets[Math.floor(Math.random() * availableSets.length)];
            if (targetSet === 'EARTH') {
              const star = pickMissingDragonBall(nextDragonBalls);
              if (star !== null) {
                nextDragonBalls.push(star);
                showTemporaryBanner(`Auto-Training Radar Ping! Found the ${star}-Star Earth Dragon Ball (${nextDragonBalls.length}/7)!`);
              }
            } else if (targetSet === 'NAMEK') {
              const star = pickMissingDragonBall(nextNamekBalls);
              if (star !== null) {
                nextNamekBalls.push(star);
                showTemporaryBanner(`Auto-Training Namek Radar Ping! Found the ${star}-Star Namek Dragon Ball (${nextNamekBalls.length}/7)!`);
              }
            } else {
              const star = pickMissingDragonBall(nextSuperBalls);
              if (star !== null) {
                nextSuperBalls.push(star);
                showTemporaryBanner(`Auto-Training Super Radar Ping! Found the ${star}-Star Super Dragon Ball (${nextSuperBalls.length}/7)!`);
              }
            }
          }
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
          totalDrillsCompleted: prev.totalDrillsCompleted + 1,
          dragonBallsCollected: nextDragonBalls,
          namekDragonBallsCollected: nextNamekBalls,
          superDragonBallsCollected: nextSuperBalls,
          formMastery: {
            ...prev.formMastery,
            [prev.activeFormId]: Math.min(500, currentMastery + masteryGain),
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

        if (nextRankInfo.rank > prevRank && nextRankInfo.currentTier) {
          soundEngine.playTransform();
          setTransformFlashKey((k) => k + 1);
          const masterMeta = getOtherworldKaiMaster(payload.masterId);
          showTemporaryBanner(
            `${masterMeta.name} Spirit Rank ${nextRankInfo.rank} Unlocked! ${nextRankInfo.currentTier.bonusLabel}`
          );
        }

        const currMastery = prev.formMastery[prev.activeFormId] ?? 0;
        const masteryGain =
          prev.raceId === 'half_saiyan'
            ? Math.round(payload.masteryXpGain * 1.2)
            : payload.masteryXpGain;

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
          formMastery: {
            ...prev.formMastery,
            [prev.activeFormId]: Math.min(500, currMastery + masteryGain),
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
          if (nextYr >= prev.nextTournamentYear) {
            showTemporaryBanner(
              `Age ${nextYr} has arrived! The World Martial Arts Tournament is now OPEN!`
            );
          }
          return {
            ...prev,
            worldYear: nextYr,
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
    const raceForms = getFormsForRace(player.raceId);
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
      const msg = `Cannot transform into ${form.shortName}: requires ${attempt.missingSummary}.`;
      showTemporaryBanner(msg);
      return { ok: false, message: msg };
    }

    const masteryGain = Math.round(6 * (player.raceId === 'half_saiyan' ? 1.2 : 1));
    const roll = Math.random() * 100;
    if (form.multiplier > 1 && roll > attempt.successChance) {
      soundEngine.playStrike(false);
      setShakeKey((k) => k + 1);
      setPlayer((prev) => ({
        ...prev,
        stamina: Math.max(0, prev.stamina - attempt.strainStaminaCost),
        formMastery: {
          ...prev.formMastery,
          [formId]: Math.min(500, (prev.formMastery[formId] ?? 0) + masteryGain),
        },
      }));
      const msg = `Transformation failed! Struggled to ignite ${form.shortName} (${attempt.successChance}% odds) — +${masteryGain} Mastery XP gained.`;
      showTemporaryBanner(msg);
      return { ok: false, message: msg };
    }

    soundEngine.playTransform();
    setTransformFlashKey((k) => k + 1);
    setShakeKey((k) => k + 1);
    setPlayer((prev) => ({
      ...prev,
      activeFormId: formId,
      formMastery: {
        ...prev.formMastery,
        [formId]: Math.min(500, (prev.formMastery[formId] ?? 0) + (form.multiplier > 1 ? masteryGain : 0)),
      },
    }));
    const msg = `Transformed into ${form.name} (${form.multiplier.toLocaleString()}x Power)!`;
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
      showTemporaryBanner(`Cannot ignite Kaioken: requires ${reqCheck.missingSummary}.`);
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
    if (!meetsFormPowerAndStatRequirements(player, form).meetsAll) {
      soundEngine.playStrike(false);
      showTemporaryBanner(`Base Power Level or stats too low to unlock ${form.shortName}.`);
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
    }));
    showTemporaryBanner(`Awakened ${form.name}! Combat power multiplied by ${form.multiplier.toLocaleString()}x.`);
  };

  const handleUpdateIdentity = useCallback(
    (warriorName: string, raceId: WarriorRaceId, ageYears?: number) => {
      const cleanedName = warriorName.trim() || 'Kakarot';
      const targetRace = getRaceById(raceId);
      const targetForms = getFormsForRace(raceId);

      setPlayer((prev) => {
        const raceChanged = prev.raceId !== raceId;
        const unlockedSet = new Set(prev.unlockedForms);
        unlockedSet.add(targetRace.baseFormId);
        const nextUnlocked = Array.from(unlockedSet);

        let nextActiveFormId = prev.activeFormId;
        if (raceChanged) {
          const unlockedForRace = targetForms.filter((f) => unlockedSet.has(f.id));
          nextActiveFormId =
            unlockedForRace.length > 0
              ? unlockedForRace[unlockedForRace.length - 1].id
              : targetRace.baseFormId;
        }

        const nextBirthWorldYear =
          typeof ageYears === 'number' && Number.isFinite(ageYears) && ageYears >= 1
            ? prev.worldYear - Math.min(9999, Math.round(ageYears))
            : prev.birthWorldYear;

        return {
          ...prev,
          warriorName: cleanedName,
          raceId,
          birthWorldYear: nextBirthWorldYear,
          unlockedForms: nextUnlocked,
          activeFormId: nextActiveFormId,
          formMastery: {
            ...prev.formMastery,
            [targetRace.baseFormId]: Math.max(100, prev.formMastery[targetRace.baseFormId] ?? 100),
          },
        };
      });
      showTemporaryBanner(
        typeof ageYears === 'number'
          ? `Warrior updated: ${cleanedName} (${targetRace.name} · ${Math.min(9999, Math.round(ageYears))} yrs)`
          : `Warrior updated: ${cleanedName} (${targetRace.name})`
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
      const friezaStrBonus = prev.raceId === 'frieza' ? 1.15 : 1;
      const humanKiSpdBonus = prev.raceId === 'human' ? 1.15 : 1;
      const namekEndBonus = prev.raceId === 'namekian' ? 1.15 : 1;
      const isSaiyan = prev.raceId === 'saiyan';
      const majinStaminaFactor = prev.raceId === 'majin' ? 0.85 : 1;

      const powerGain = Math.round(reward.powerGain * afterlifeMultiplier * androidPowerBonus);
      const strengthGain = Math.round(reward.strengthGain * friezaStrBonus);
      const kiGain = Math.round(reward.kiGain * humanKiSpdBonus);
      const speedGain = Math.round(reward.speedGain * humanKiSpdBonus);
      const enduranceGain = Math.round(reward.enduranceGain * namekEndBonus);
      const zeniGain = Math.round(reward.zeniGain * androidPowerBonus);
      const zenkaiGain = isSaiyan ? Math.round(reward.zenkaiGain * 1.15) : 0;
      const staminaCost = Math.max(1, Math.round(reward.staminaCost * majinStaminaFactor));

      let nextBasePL = prev.basePowerLevel + powerGain;
      let nextZenkai = prev.zenkaiCharge + zenkaiGain;
      let nextZenkaiCount = prev.zenkaiCount;

      if (isSaiyan && nextZenkai >= 100) {
        nextZenkai -= 100;
        nextZenkaiCount += 1;
        const zenkaiBonus = Math.round(nextBasePL * 0.08);
        nextBasePL += zenkaiBonus;
        showTemporaryBanner(
          `Zenkai Breakthrough! Base Power surged by +${formatPowerNumber(zenkaiBonus)}.`
        );
      }

      const kaiPlanet = getActiveKaiPlanet(prev);
      const dropChance =
        (getEffectiveGravityConfig(prev).multiplier >= 100 ? 0.45 : 0.35) +
        kaiPlanet.dragonDropBonus;
      let nextBalls = [...prev.dragonBallsCollected];
      let nextNamekBalls = [...(prev.namekDragonBallsCollected ?? [])];
      let nextSuperBalls = [...(prev.superDragonBallsCollected ?? [])];

      if (Math.random() < dropChance) {
        const availableSets: Array<'EARTH' | 'NAMEK' | 'SUPER'> = [];
        if (nextBalls.length < 7) availableSets.push('EARTH');
        if (nextNamekBalls.length < 7) availableSets.push('NAMEK');
        if (nextSuperBalls.length < 7) availableSets.push('SUPER');

        if (availableSets.length > 0) {
          const targetSet = availableSets[Math.floor(Math.random() * availableSets.length)];
          if (targetSet === 'EARTH') {
            const star = pickMissingDragonBall(nextBalls);
            if (star !== null) {
              nextBalls.push(star);
              showTemporaryBanner(
                `Dragon Radar Ping! Found the ${star}-Star Earth Dragon Ball (${nextBalls.length}/7)!`
              );
            }
          } else if (targetSet === 'NAMEK') {
            const star = pickMissingDragonBall(nextNamekBalls);
            if (star !== null) {
              nextNamekBalls.push(star);
              showTemporaryBanner(
                `Namek Radar Ping! Found the ${star}-Star Namek Dragon Ball (${nextNamekBalls.length}/7)!`
              );
            }
          } else {
            const star = pickMissingDragonBall(nextSuperBalls);
            if (star !== null) {
              nextSuperBalls.push(star);
              showTemporaryBanner(
                `Super Radar Ping! Found the ${star}-Star Super Dragon Ball (${nextSuperBalls.length}/7)!`
              );
            }
          }
        }
      }

      const currentMastery = prev.formMastery[prev.activeFormId] ?? 0;
      const nextWorldYear = prev.worldYear + 1;
      if (prev.worldYear < prev.nextTournamentYear && nextWorldYear >= prev.nextTournamentYear) {
        showTemporaryBanner(
          `Age ${nextWorldYear} reached! The World Martial Arts Tournament is now OPEN!`
        );
      }

      return {
        ...prev,
        basePowerLevel: nextBasePL,
        strength: prev.strength + strengthGain,
        kiControl: prev.kiControl + kiGain,
        maxKi: prev.maxKi + kiGain * 2,
        speed: prev.speed + speedGain,
        endurance: prev.endurance + enduranceGain,
        stamina: Math.max(0, prev.stamina - staminaCost),
        zeni: prev.zeni + zeniGain,
        zenkaiCharge: nextZenkai,
        zenkaiCount: nextZenkaiCount,
        totalDrillsCompleted: prev.totalDrillsCompleted + 1,
        maxWeightLifted: Math.max(prev.maxWeightLifted ?? 0, reward.weightLiftedLbs ?? 0),
        maxPushups: Math.max(prev.maxPushups ?? 0, reward.pushupsCount ?? 0),
        maxSitups: Math.max(prev.maxSitups ?? 0, reward.situpsCount ?? 0),
        maxSpeedDrills: Math.max(prev.maxSpeedDrills ?? 0, reward.speedScore ?? 0),
        dragonBallsCollected: nextBalls,
        namekDragonBallsCollected: nextNamekBalls,
        superDragonBallsCollected: nextSuperBalls,
        worldYear: nextWorldYear,
        formMastery: {
          ...prev.formMastery,
          [prev.activeFormId]: Math.min(
            500,
            currentMastery +
              Math.round(
                (5 + Math.ceil(kaiPlanet.masteryBonusXp * 0.6)) *
                  (prev.raceId === 'half_saiyan' ? 1.2 : 1)
              )
          ),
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
      };
    });
    showTemporaryBanner(`Unlocked ${planet.name}! Now training under ${planet.kaiMaster}.`);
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
    if (boss.id === 'omega_shenron') {
      showTemporaryBanner('Omega Shenron defeated! The Earth Dragon Balls are cleansed and purified of negative energy!');
      setActiveEvilDragonBossId(undefined);
    }
    setTransformFlashKey((k) => k + 1);
    setPlayer((prev) => {
      const alreadyDefeated = prev.defeatedBossIds.includes(boss.id);
      const plReward = alreadyDefeated
        ? Math.round(boss.rewardPowerBoost * 0.45)
        : boss.rewardPowerBoost;
      const zenkaiApplied = prev.raceId === 'saiyan' && triggeredZenkai;
      const zenkaiBonus = zenkaiApplied
        ? Math.round((prev.basePowerLevel + plReward) * 0.15)
        : 0;

      let nextBalls = prev.dragonBallsCollected;
      if (nextBalls.length < 7 && boss.id !== 'omega_shenron') {
        const star = pickMissingDragonBall(nextBalls);
        if (star !== null) {
          nextBalls = [...nextBalls, star];
          showTemporaryBanner(
            `Victory Drop! Recovered the ${star}-Star Dragon Ball (${nextBalls.length}/7)!`
          );
        }
      }

      const prevCounts = prev.bossDefeatCounts ?? {};
      const nextBossDefeatCounts = {
        ...prevCounts,
        [boss.id]: (prevCounts[boss.id] ?? 0) + 1,
      };

      const nextWorldYear = prev.worldYear + 1;
      if (prev.worldYear < prev.nextTournamentYear && nextWorldYear >= prev.nextTournamentYear) {
        showTemporaryBanner(
          `Age ${nextWorldYear} reached! The World Martial Arts Tournament is now OPEN!`
        );
      }

      return {
        ...prev,
        basePowerLevel: prev.basePowerLevel + plReward + zenkaiBonus,
        zeni: prev.zeni + boss.rewardZeni,
        senzuBeans: prev.senzuBeans + boss.rewardSenzu,
        dragonBallsCollected: nextBalls,
        earthDragonBallUses: boss.id === 'omega_shenron' ? 0 : prev.earthDragonBallUses,
        defeatedBossIds: alreadyDefeated
          ? prev.defeatedBossIds
          : [...prev.defeatedBossIds, boss.id],
        zenkaiCount: zenkaiApplied ? prev.zenkaiCount + 1 : prev.zenkaiCount,
        totalBattlesWon: (prev.totalBattlesWon ?? 0) + 1,
        bossDefeatCounts: nextBossDefeatCounts,
        worldYear: nextWorldYear,
      };
    });
  };

  const handlePlayerDeath = useCallback(
    (boss: SagaBoss) => {
      const endsAt = Date.now() + AFTERLIFE_DURATION_MS;
      setNowMs(Date.now());
      setShakeKey((k) => k + 1);
      setPlayer((prev) => ({
        ...prev,
        isDead: true,
        deathCause: 'BATTLE',
        afterlifeEndsAt: endsAt,
        afterlifeDeathsCount: (prev.afterlifeDeathsCount ?? 0) + 1,
        afterlifeFallenTo: boss.name,
        afterlifeTraining: { ...INITIAL_AFTERLIFE_TRAINING, enabled: true },
      }));
      showTemporaryBanner(
        `Defeated by ${boss.name}! King Kai's Auto-Training started in the Afterlife (${formatDurationClock(
          Math.round(AFTERLIFE_DURATION_MS / 1000)
        )} until revival).`
      );
    },
    [showTemporaryBanner]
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
      return {
        ...prev,
        formMastery: {
          ...prev.formMastery,
          [formId]: Math.min(500, (prev.formMastery[formId] ?? 0) + bonusAmount),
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
      if (isSaiyan && nextZenkai >= 100) {
        const zenkaiBonus = Math.round(nextBasePL * 0.16);
        nextBasePL += zenkaiBonus;
        nextZenkaiCount += 1;
        showTemporaryBanner(`Daily Zenkai Breakthrough! Base Power surged by +${formatPowerNumber(zenkaiBonus)}.`);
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
      if (isSaiyan && nextZenkai >= 100) {
        const zenkaiBonus = Math.round(nextBasePL * 0.16);
        nextBasePL += zenkaiBonus;
        nextZenkaiCount += 1;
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

  const handleSparVictory = (rewardZeni: number, rewardPower: number) => {
    setPlayer((prev) => {
      const isSaiyan = prev.raceId === 'saiyan';
      const nextZenkaiTotal = isSaiyan ? prev.zenkaiCharge + 15 : prev.zenkaiCharge;
      const triggeredZenkai = isSaiyan && nextZenkaiTotal >= 100;
      const baseAfterReward = prev.basePowerLevel + rewardPower;
      const zenkaiBonus = triggeredZenkai ? Math.round(baseAfterReward * 0.08) : 0;

      if (triggeredZenkai) {
        showTemporaryBanner(
          `Sparring Victory + Zenkai Breakthrough! +${rewardZeni.toLocaleString()} Zeni & +${formatPowerNumber(
            rewardPower + zenkaiBonus
          )} Base Power!`
        );
      } else {
        showTemporaryBanner(
          `Sparring Victory! +${rewardZeni.toLocaleString()} Zeni & +${formatPowerNumber(rewardPower)} Power Level gained!`
        );
      }

      return {
        ...prev,
        zeni: prev.zeni + rewardZeni,
        basePowerLevel: baseAfterReward + zenkaiBonus,
        zenkaiCharge: isSaiyan ? nextZenkaiTotal % 100 : prev.zenkaiCharge,
        zenkaiCount: triggeredZenkai ? prev.zenkaiCount + 1 : prev.zenkaiCount,
        totalBattlesWon: (prev.totalBattlesWon ?? 0) + 1,
        worldYear: prev.worldYear + 1,
      };
    });
  };

  const handleCompleteTournament = (result: TournamentCompletionPayload) => {
    setTransformFlashKey((k) => k + 1);
    setPlayer((prev) => {
      const isChampion = result.playerPlacement === 'Champion';
      let nextBalls = prev.dragonBallsCollected;
      if (isChampion && nextBalls.length < 7) {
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
      if (result.won && nextBalls.length < 7) {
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
      if (isChampion && nextBalls.length < 7) {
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
        hasNumericalError || prev.basePowerLevel >= 1e21 || rawPrevEffective >= 1e24;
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

      if (
        setType === 'EARTH' &&
        (prev.earthDragonBallUses ?? 0) >= 2 &&
        !allowOverflowBypass &&
        !prev.isDead &&
        !wish.reviveFromAfterlife
      ) {
        showTemporaryBanner('⚠️ Too much negative energy accumulated! The Earth Dragon Balls crack, shatter into pitch-black spheres, and summon Omega Shenron!');
        setActiveEvilDragonBossId('omega_shenron');
        setActiveTab('BATTLES');
        return {
          ...prev,
          [ballsKey]: [],
          earthDragonBallUses: 0,
        };
      }

      const unlockedSet = new Set(prev.unlockedForms);
      if (wish.unlockFormIds) {
        wish.unlockFormIds.forEach((fid) => unlockedSet.add(fid));
      }
      const nextUnlockedForms = Array.from(unlockedSet);

      const nextMastery = { ...prev.formMastery };
      if (wish.masteryAllGain) {
        nextUnlockedForms.forEach((fid) => {
          nextMastery[fid] = Math.min(500, (nextMastery[fid] ?? 0) + wish.masteryAllGain!);
        });
      }
      if (wish.unlockFormIds) {
        wish.unlockFormIds.forEach((fid) => {
          nextMastery[fid] = Math.max(40, nextMastery[fid] ?? 0);
        });
      }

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
      } else if (
        typeof wish.reduceBasePLFraction === 'number' &&
        Number.isFinite(wish.reduceBasePLFraction)
      ) {
        const baseline =
          Number.isFinite(prev.basePowerLevel) && prev.basePowerLevel < 1e21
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
        [ballsKey]: consumedSevenBalls ? [] : currentBalls,
        earthDragonBallUses:
          setType === 'EARTH' && consumedSevenBalls && !allowOverflowBypass
            ? (prev.earthDragonBallUses ?? 0) + 1
            : (prev.earthDragonBallUses ?? 0),
        wishesGrantedCount: prev.wishesGrantedCount + 1,
        porungaWishesCount:
          setType === 'NAMEK' ? (prev.porungaWishesCount ?? 0) + 1 : prev.porungaWishesCount,
        superShenronWishesCount:
          setType === 'SUPER' ? (prev.superShenronWishesCount ?? 0) + 1 : prev.superShenronWishesCount,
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

      if (wish.unlockFormIds && wish.unlockFormIds.length > 0) {
        const candidateId = wish.unlockFormIds[wish.unlockFormIds.length - 1];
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

      return nextState;
    });
    const setName =
      setType === 'SUPER'
        ? 'Super Shenron'
        : setType === 'NAMEK'
        ? 'Porunga'
        : 'Shenron';
    showTemporaryBanner(`${setName} granted your wish: "${wish.wishTitle}"!`);
  };

  const handleResetProgress = () => {
    soundEngine.playClick();
    const chosenName = player.warriorName.trim() || 'Kakarot';
    const chosenRace = getRaceById(player.raceId);
    const chosenAge = getPlayerAge(player);
    localStorage.removeItem(SAVE_KEY);
    setPlayer({
      ...INITIAL_PLAYER_PROGRESS,
      warriorName: chosenName,
      raceId: chosenRace.id,
      birthWorldYear: INITIAL_PLAYER_PROGRESS.worldYear - chosenAge,
      activeFormId: chosenRace.baseFormId,
      unlockedForms: [chosenRace.baseFormId],
    });
    setHasExistingSave(false);
    setActiveTab('DOJO');
    setScreen('PLAYING');
  };

  const startOrContinueGame = () => {
    soundEngine.playTransform();
    setHasExistingSave(true);
    setScreen('PLAYING');
  };

  const effectivePL = getEffectivePowerLevel(player);
  const warriorRank = getWarriorRank(effectivePL, player.raceId);
  const activeRace = getRaceById(player.raceId);
  const activeRaceForms = getFormsForRace(player.raceId);
  const unlockedInActiveRace = activeRaceForms.filter((f) =>
    player.unlockedForms.includes(f.id)
  ).length;

  return (
    <div className="min-h-screen bg-[#0B101B] text-slate-100 flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0B101B]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
          {/* Zone 1: Brand Title & Warrior Profile Badge */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('TITLE_MENU')}
              className="font-display text-2xl font-bold tracking-wide text-amber-400 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
            >
              Saiyan Ascent
            </button>
            {screen === 'PLAYING' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setProfileModalOpen(true);
                }}
                title="Open Warrior Profile & Customize Name/Race"
                className={`hidden sm:flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${warriorRank.badgeBg} ${warriorRank.textColor} ${warriorRank.borderColor} shadow-sm hover:brightness-110 transition-all cursor-pointer`}
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span className="text-white">{player.warriorName}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className={activeRace.accentText}>{activeRace.shortName}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>{warriorRank.title}</span>
              </button>
            )}
          </div>

          {/* Zone 2: Clean single-line navigation links */}
          {screen === 'PLAYING' ? (
            <nav className="flex items-center gap-4 sm:gap-5 text-sm font-medium overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('DOJO');
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'DOJO'
                    ? 'border-amber-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                Training Dojo
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('OTHERWORLD');
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'OTHERWORLD'
                    ? 'border-purple-400 text-purple-200'
                    : player.isDead
                    ? 'border-transparent text-purple-300 hover:text-purple-200'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                Otherworld Training
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('FORMS');
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'FORMS'
                    ? 'border-amber-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                Transformations
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('BATTLES');
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'BATTLES'
                    ? 'border-amber-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                Saga Battles
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('TOURNAMENT');
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'TOURNAMENT'
                    ? 'border-amber-400 text-white'
                    : player.worldYear >= player.nextTournamentYear
                    ? 'border-transparent text-amber-300 hover:text-amber-200'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                Tournaments
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('DRAGON_BALLS');
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'DRAGON_BALLS'
                    ? 'border-emerald-400 text-emerald-300'
                    : player.dragonBallsCollected.length >= 7
                    ? 'border-transparent text-emerald-300 hover:text-emerald-200'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                Dragon Balls ({player.dragonBallsCollected.length}/7)
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('MISSIONS');
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'MISSIONS'
                    ? 'border-amber-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                Daily Missions
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('ACHIEVEMENTS');
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'ACHIEVEMENTS'
                    ? 'border-amber-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                Achievements
              </button>
            </nav>
          ) : (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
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
                          setPlayer((prev) => ({
                            ...prev,
                            birthWorldYear: prev.worldYear - clamped,
                          }));
                        }
                      }}
                      onBlur={() => {
                        const num = Number(titleAgeDraft);
                        if (titleAgeDraft.trim() === '' || !Number.isFinite(num) || num < 1) {
                          setTitleAgeDraft(String(getPlayerAge(player)));
                        } else {
                          const clamped = Math.min(9999, Math.round(num));
                          setTitleAgeDraft(String(clamped));
                          setPlayer((prev) => ({
                            ...prev,
                            birthWorldYear: prev.worldYear - clamped,
                          }));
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
                  <p className="mt-1 text-xs text-slate-400">
                    Race Title:{' '}
                    <span className={`font-semibold ${warriorRank.textColor}`}>{warriorRank.title}</span>
                  </p>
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
                    <span className={`font-semibold ${warriorRank.textColor}`}>{warriorRank.title}</span> ·{' '}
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
                    {f.multiplier.toLocaleString()}x Multiplier
                  </p>
                  <p className="text-xs text-slate-400">{f.perkSummary}</p>
                </div>
              ))}
            </div>
          </section>
        </main>
      ) : (
        /* Active Play Workspace */
        <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 space-y-5">
          {/* Workspace Utility & Awakening Alerts */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {!player.isDead && trainingMode === 'AUTO' && autoTrainingActive && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab('DOJO');
                  }}
                  className="flex items-center gap-2 rounded-lg border border-emerald-400/70 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  Dojo Auto-Train Active (+{formatPowerNumber(autoTrainStats.totalPowerGained)} PL)
                </button>
              )}
              {player.isDead && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab('OTHERWORLD');
                  }}
                  className="flex items-center gap-2 rounded-lg border border-purple-400/70 bg-purple-500/15 px-3.5 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25 transition-colors whitespace-nowrap shrink-0"
                >
                  <Clock className="h-4 w-4 text-purple-300" />
                  {player.afterlifeTraining?.enabled !== false
                    ? `Otherworld Kai Training (+${formatPowerNumber(player.afterlifeTraining?.powerLevelGained ?? 0)} PL) · ${formatDurationClock(afterlifeSecondsLeft)}`
                    : `In Afterlife (Auto-Train Paused) · ${formatDurationClock(afterlifeSecondsLeft)}`}
                </button>
              )}
              {readyToUnlockForm && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab('FORMS');
                  }}
                  className="flex items-center gap-2 rounded-lg border border-amber-400/70 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  New Form Ready: Unlock {readyToUnlockForm.name}
                </button>
              )}
              {bannerMessage && (
                <p className="text-xs font-medium text-emerald-300">{bannerMessage}</p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setProfileModalOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <User className="h-3.5 w-3.5 text-amber-400" />
                Profile
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-amber-400" /> : <VolumeX className="h-3.5 w-3.5 text-slate-500" />}
                {soundEnabled ? 'Audio On' : 'Audio Off'}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setVolumeModalOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
                Volume Settings
              </button>
            </div>
          </div>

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
              />
            </div>

            {/* Right Column: Active Game View */}
            <div className="lg:col-span-8">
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
                />
              )}

              {activeTab === 'OTHERWORLD' && (
                <OtherworldTrainingView
                  player={player}
                  afterlifeSecondsLeft={afterlifeSecondsLeft}
                  onSelectMaster={handleSelectOtherworldMaster}
                  onCompleteSpiritDrill={handleCompleteOtherworldSpiritDrill}
                  onToggleAfterlifeAutoTraining={handleToggleAfterlifeAutoTraining}
                  onRestRecover={handleRestRecover}
                  onUseSenzu={handleUseSenzu}
                  onGoToSagaBattles={() => setActiveTab('BATTLES')}
                  onGoToDragonBalls={() => setActiveTab('DRAGON_BALLS')}
                />
              )}

              {activeTab === 'FORMS' && (
                <TransformationTree
                  player={player}
                  onUnlockForm={handleUnlockForm}
                  onActivateForm={handleSelectForm}
                  onSelectKaiokenMultiplier={handleSelectKaiokenMultiplier}
                />
              )}

              {activeTab === 'BATTLES' && (
                <SagaBattleArena
                  player={player}
                  afterlifeSecondsLeft={afterlifeSecondsLeft}
                  initialBossId={activeEvilDragonBossId}
                  onConsumeInitialBoss={() => setActiveEvilDragonBossId(undefined)}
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
                  onGoToDragonBalls={() => setActiveTab('DRAGON_BALLS')}
                />
              )}

              {activeTab === 'TOURNAMENT' && (
                <div className="space-y-4">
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

              {activeTab === 'DRAGON_BALLS' && (
                <DragonBallsView
                  player={player}
                  transformFlashKey={transformFlashKey}
                  shakeKey={shakeKey}
                  onRadarHunt={handleRadarHunt}
                  onGrantWish={handleGrantWish}
                />
              )}

              {activeTab === 'MISSIONS' && (
                <DailyChallenges
                  player={player}
                  onClaimReward={handleClaimDailyReward}
                  onHarvestSenzuFarm={handleHarvestSenzuFarm}
                />
              )}

              {activeTab === 'ACHIEVEMENTS' && (
                <AchievementsView
                  player={player}
                  onClaimAchievement={handleClaimAchievement}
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
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
}
