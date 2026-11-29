import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Dumbbell, Flame, Globe2, HeartPulse, History, Pause, Play, ShieldCheck, Sparkles, Target, Zap } from 'lucide-react';
import {
  AutoTrainFocus,
  DEFAULT_UNLOCKED_KAI_PLANETS,
  GRAVITY_TIERS,
  KAI_PLANETS,
  MAX_TRAINING_ACTIVITY_LOG,
  TRAINING_GEAR,
  WEIGHT_MILESTONES_LBS,
  computeDojoAutoCycleReward,
  computePlayerMaxHp,
  formatPowerNumber,
  getActiveKaiPlanet,
  getEffectiveGravityConfig,
  getLiftCapacityLbs,
  getRaceById,
  getSaiyanTrainingModifiers,
} from '../data/gameData';
import { getActiveGalaxyPlanet } from '../data/galaxyPlanets';
import {
  ActiveTab,
  KaiPlanetId,
  PlayerProgress,
  TrainingActivityCategory,
  TrainingActivityEntry,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { GlobalLeaderboard } from './GlobalLeaderboard';
import { QuickRouteBar } from './QuickRouteBar';
import { SparringPartnerView } from './SparringPartnerView';
import { TrainingDashboard } from './TrainingDashboard';

export interface DrillRewardPayload {
  powerGain: number;
  strengthGain: number;
  kiGain: number;
  speedGain: number;
  enduranceGain: number;
  zeniGain: number;
  zenkaiGain: number;
  staminaCost: number;
  weightLiftedLbs?: number;
  pushupsCount?: number;
  situpsCount?: number;
  speedScore?: number;
  summaryText: string;
}

interface TrainingDojoProps {
  player: PlayerProgress;
  trainingMode: 'MANUAL' | 'AUTO';
  autoTrainingActive: boolean;
  autoTrainingFocus: AutoTrainFocus;
  autoTrainStats: {
    cycles: number;
    totalPowerGained: number;
    statusText: string;
  };
  onChangeTrainingMode: (mode: 'MANUAL' | 'AUTO') => void;
  onToggleAutoTraining: () => void;
  onChangeAutoFocus: (focus: AutoTrainFocus) => void;
  onCompleteDrill: (reward: DrillRewardPayload) => void;
  onSelectGravity: (gravityId: string) => void;
  onSetCustomGravity: (multiplier: number) => void;
  onBuyGravity: (gravityId: string) => void;
  onSelectKaiPlanet: (planetId: KaiPlanetId) => void;
  onUnlockKaiPlanet: (planetId: KaiPlanetId) => void;
  onBuyGear: (gearId: string) => void;
  onRestRecover: () => void;
  onUseSenzu: () => void;
  onBuySenzu: () => void;
  onSparVictory: (rewardZeni: number, rewardPower: number) => void;
  onRecordDamage?: (damage: number) => void;
  onGoToOtherworldTraining?: () => void;
  onOpenUniverseRankings?: () => void;
  onOpenGalaxyMap?: () => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

type DrillId =
  | 'STRIKE_TIMING'
  | 'KI_CHARGE'
  | 'REFLEX_SPAR'
  | 'WEIGHT_LIFTING'
  | 'PUSHUPS'
  | 'SITUPS'
  | 'SPEED_TRAINING'
  | 'KI_MASTERY';

interface ReflexTarget {
  id: number;
  x: number;
  y: number;
}

export const TrainingDojo: React.FC<TrainingDojoProps> = ({
  player,
  trainingMode,
  autoTrainingActive,
  autoTrainingFocus,
  autoTrainStats,
  onChangeTrainingMode,
  onToggleAutoTraining,
  onChangeAutoFocus,
  onCompleteDrill,
  onSelectGravity,
  onSetCustomGravity,
  onBuyGravity,
  onSelectKaiPlanet,
  onUnlockKaiPlanet,
  onBuyGear,
  onRestRecover,
  onUseSenzu,
  onBuySenzu,
  onSparVictory,
  onRecordDamage,
  onGoToOtherworldTraining,
  onOpenUniverseRankings,
  onOpenGalaxyMap,
  onNavigateTab,
}) => {
  const race = getRaceById(player.raceId);
  const activeGravity = getEffectiveGravityConfig(player);
  const activeKaiPlanet = getActiveKaiPlanet(player);
  const activeGalaxyPlanet = getActiveGalaxyPlanet(player);
  const saiyanTraining = getSaiyanTrainingModifiers(player);
  const saiyanGainMult = saiyanTraining.gainMultiplier;
  const unlockedKaiPlanets = player.unlockedKaiPlanetIds ?? DEFAULT_UNLOCKED_KAI_PLANETS;
  const majinStaminaFactor = player.raceId === 'majin' ? 0.85 : 1;
  const effectiveStaminaCost = Math.max(
    1,
    Math.round(
      activeGravity.staminaCost *
        majinStaminaFactor *
        activeKaiPlanet.staminaCostMultiplier *
        activeGalaxyPlanet.staminaCostMultiplier *
        saiyanTraining.staminaCostMultiplier
    )
  );
  const autoCyclePreview = computeDojoAutoCycleReward(player, autoTrainingFocus);

  const gearMultiplier = player.ownedGearIds.reduce((acc, gearId) => {
    const item = TRAINING_GEAR.find((g) => g.id === gearId);
    return acc + (item ? item.gainMultiplierBonus : 0);
  }, 1);

  const [selectedDrill, setSelectedDrill] = useState<DrillId>('STRIKE_TIMING');
  const [drillRunning, setDrillRunning] = useState(false);
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const [meditating, setMeditating] = useState(false);

  // Drill 1: Strike Timing
  const [cursorPos, setCursorPos] = useState(10);
  const [strikeHits, setStrikeHits] = useState(0);
  const [strikeAttempts, setStrikeAttempts] = useState(0);
  const [strikePerfects, setStrikePerfects] = useState(0);
  const [strikeFeedback, setStrikeFeedback] = useState<string>('Align the marker inside the golden zone.');
  const dirRef = useRef(1);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Drill 2: Ki Surge Charge
  const [kiLevel, setKiLevel] = useState(0);
  const [isCharging, setIsCharging] = useState(false);
  const [kiRound, setKiRound] = useState(0);
  const [kiTotalScore, setKiTotalScore] = useState(0);
  const [kiFeedback, setKiFeedback] = useState('Hold Charge and release inside 74%–89% Resonance.');
  const chargeIntervalRef = useRef<number | null>(null);

  // Drill 3: Reflex Shadow Spar
  const [reflexTimeLeft, setReflexTimeLeft] = useState(7.5);
  const [reflexScore, setReflexScore] = useState(0);
  const [reflexTargets, setReflexTargets] = useState<ReflexTarget[]>([]);
  const reflexTimerRef = useRef<number | null>(null);
  const reflexRelocateRef = useRef<number | null>(null);
  const reflexScoreRef = useRef(0);

  // Drill 4: Weight Lifting (5 lbs to 1,000,000 lbs)
  const liftCapacityLbs = getLiftCapacityLbs(player);
  const [selectedWeightLbs, setSelectedWeightLbs] = useState<number>(25);
  const [repHeight, setRepHeight] = useState<number>(0);
  const [repsCompleted, setRepsCompleted] = useState<number>(0);
  const [liftFeedback, setLiftFeedback] = useState<string>(
    'Select a weight from 5 lbs to 1,000,000 lbs and pump 8 full reps.'
  );
  const liftIntervalRef = useRef<number | null>(null);
  const repsRef = useRef<number>(0);
  const repHeightRef = useRef<number>(0);

  // Drill 5 & 6: Pushups & Situps
  const [pushupCount, setPushupCount] = useState<number>(0);
  const [situpCount, setSitupCount] = useState<number>(0);
  const pushupCountRef = useRef<number>(0);
  const situpCountRef = useRef<number>(0);
  const [bodyweightFeedback, setBodyweightFeedback] = useState<string>(
    'Pump out 100 intense reps before fatigue sets in!'
  );

  // Drill 7: Speed Training (Afterimage Dash)
  const [speedTimeLeft, setSpeedTimeLeft] = useState<number>(8.0);
  const [speedHits, setSpeedHits] = useState<number>(0);
  const [speedTargets, setSpeedTargets] = useState<ReflexTarget[]>([]);
  const speedTimerRef = useRef<number | null>(null);
  const speedRelocateRef = useRef<number | null>(null);
  const speedScoreRef = useRef<number>(0);

  // Drill 8: Ki Mastery Rhythm Minigame
  const [kiMasteryTimeLeft, setKiMasteryTimeLeft] = useState<number>(8.5);
  const [kiMasteryScore, setKiMasteryScore] = useState<number>(0);
  const [activeKiNode, setActiveKiNode] = useState<number | null>(null);
  const kiMasteryTimerRef = useRef<number | null>(null);
  const kiMasteryNodeTimerRef = useRef<number | null>(null);
  const kiMasteryScoreRef = useRef<number>(0);

  const canAffordStamina = player.stamina >= effectiveStaminaCost;

  const stopAllLoops = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (chargeIntervalRef.current !== null) {
      window.clearInterval(chargeIntervalRef.current);
      chargeIntervalRef.current = null;
    }
    if (reflexTimerRef.current !== null) {
      window.clearInterval(reflexTimerRef.current);
      reflexTimerRef.current = null;
    }
    if (reflexRelocateRef.current !== null) {
      window.clearInterval(reflexRelocateRef.current);
      reflexRelocateRef.current = null;
    }
    if (liftIntervalRef.current !== null) {
      window.clearInterval(liftIntervalRef.current);
      liftIntervalRef.current = null;
    }
    if (speedTimerRef.current !== null) {
      window.clearInterval(speedTimerRef.current);
      speedTimerRef.current = null;
    }
    if (speedRelocateRef.current !== null) {
      window.clearInterval(speedRelocateRef.current);
      speedRelocateRef.current = null;
    }
    if (kiMasteryTimerRef.current !== null) {
      window.clearInterval(kiMasteryTimerRef.current);
      kiMasteryTimerRef.current = null;
    }
    if (kiMasteryNodeTimerRef.current !== null) {
      window.clearInterval(kiMasteryNodeTimerRef.current);
      kiMasteryNodeTimerRef.current = null;
    }
  }, []);

  const startKiMasteryDrill = () => {
    if (!canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    setKiMasteryTimeLeft(8.5);
    setKiMasteryScore(0);
    kiMasteryScoreRef.current = 0;
    setActiveKiNode(Math.floor(Math.random() * 4));

    kiMasteryNodeTimerRef.current = window.setInterval(() => {
      setActiveKiNode(Math.floor(Math.random() * 4));
    }, 700);

    const startTime = performance.now();
    kiMasteryTimerRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000;
      const remaining = Math.max(0, 8.5 - elapsed);
      setKiMasteryTimeLeft(remaining);
      if (remaining <= 0) {
        stopAllLoops();
        setDrillRunning(false);
        setActiveKiNode(null);
        if (kiMasteryNodeTimerRef.current !== null) {
          window.clearInterval(kiMasteryNodeTimerRef.current);
          kiMasteryNodeTimerRef.current = null;
        }

        const hits = kiMasteryScoreRef.current;
        const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.15;
        const powerGain = Math.max(
          10,
          Math.round(
            (120 + hits * 48) *
              activeGravity.gainBoost *
              gearMultiplier *
              formBoost *
              activeKaiPlanet.powerMultiplier *
              saiyanGainMult
          )
        );
        const kiGain = Math.max(
          1,
          Math.round(
            (2 + hits * 0.45) *
              Math.sqrt(activeGravity.multiplier) *
              activeKaiPlanet.kiMultiplier *
              saiyanGainMult
          )
        );
        const zeniGain = Math.round(
          75 * Math.sqrt(activeGravity.gainBoost) * (1 + hits * 0.06) * activeKaiPlanet.zeniMultiplier
        );
        const summary = `Ki Mastery Rhythm Complete (${hits} hits · ${activeKaiPlanet.name}): +${formatPowerNumber(powerGain)} Power Level · +${kiGain} Ki Control · +${zeniGain} Zeni`;
        setLastSummary(summary);
        onCompleteDrill({
          powerGain,
          strengthGain: Math.max(1, Math.round(1 * activeKaiPlanet.strengthMultiplier * saiyanGainMult)),
          kiGain,
          speedGain: Math.max(1, Math.round(1 * activeKaiPlanet.speedMultiplier * saiyanGainMult)),
          enduranceGain: Math.max(1, Math.round(1 * activeKaiPlanet.enduranceMultiplier * saiyanGainMult)),
          zeniGain,
          zenkaiGain: 8,
          staminaCost: effectiveStaminaCost,
          summaryText: summary,
        });
      }
    }, 50);
  };

  const hitKiNode = (nodeIndex: number) => {
    if (!drillRunning || selectedDrill !== 'KI_MASTERY') return;
    if (activeKiNode === nodeIndex) {
      soundEngine.playStrike(true);
      kiMasteryScoreRef.current += 1;
      setKiMasteryScore(kiMasteryScoreRef.current);
      setActiveKiNode(Math.floor(Math.random() * 4));
    } else {
      soundEngine.playStrike(false);
    }
  };

  useEffect(() => {
    return () => stopAllLoops();
  }, [stopAllLoops]);

  const computeBaseYield = useCallback(
    (qualityMultiplier: number) => {
      const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.15;
      const rawPL = Math.max(
        10,
        Math.round(
          45 *
            activeGravity.gainBoost *
            gearMultiplier *
            qualityMultiplier *
            formBoost *
            activeKaiPlanet.powerMultiplier *
            saiyanGainMult
        )
      );
      return rawPL;
    },
    [
      activeGravity.gainBoost,
      activeKaiPlanet.powerMultiplier,
      gearMultiplier,
      player.activeFormId,
      race.baseFormId,
      saiyanGainMult,
    ]
  );

  // ----- Drill 1: Strike Timing -----
  const startStrikeDrill = () => {
    if (!canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    setStrikeHits(0);
    setStrikeAttempts(0);
    setStrikePerfects(0);
    setCursorPos(12);
    dirRef.current = 1;
    setStrikeFeedback('Strike inside the golden center zone (Spacebar or Click)!');
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      setCursorPos((prev) => {
        const speed = 115 + activeGravity.multiplier * 0.1;
        let next = prev + dirRef.current * speed * dt;
        if (next >= 96) {
          next = 96;
          dirRef.current = -1;
        } else if (next <= 4) {
          next = 4;
          dirRef.current = 1;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleStrikeInput = useCallback(() => {
    if (!drillRunning || selectedDrill !== 'STRIKE_TIMING') return;
    const distFromCenter = Math.abs(cursorPos - 50);
    let points = 0;
    let isCrit = false;

    if (distFromCenter <= 5.5) {
      points = 2;
      isCrit = true;
      setStrikePerfects((p) => p + 1);
      setStrikeFeedback('Critical Impact! (+2x combo)');
    } else if (distFromCenter <= 14) {
      points = 1;
      setStrikeFeedback('Clean Hit! Keep your rhythm.');
    } else {
      points = -1;
      setStrikeFeedback('Whiffed! Lost combo momentum (-1).');
    }

    soundEngine.playStrike(isCrit);
    const nextAttempts = strikeAttempts + 1;
    const nextHits = Math.max(0, strikeHits + points);
    setStrikeAttempts(nextAttempts);
    setStrikeHits(nextHits);

    if (nextAttempts >= 9) {
      stopAllLoops();
      setDrillRunning(false);
      const quality = Math.max(0.5, 0.5 + nextHits * 0.1);
      const powerGain = computeBaseYield(quality);
      const strengthGain = Math.max(
        1,
        Math.round(
          (1.5 + nextHits * 0.45) *
            Math.sqrt(activeGravity.multiplier) *
            activeKaiPlanet.strengthMultiplier *
            saiyanGainMult
        )
      );
      const zeniGain = Math.round(
        55 * Math.sqrt(activeGravity.gainBoost) * (1 + nextHits * 0.08) * activeKaiPlanet.zeniMultiplier
      );
      const summary = `Gravity Spar Complete (${activeKaiPlanet.name}): +${formatPowerNumber(powerGain)} Power Level · +${strengthGain} Strength · +${zeniGain} Zeni`;
      setLastSummary(summary);
      onCompleteDrill({
        powerGain,
        strengthGain,
        kiGain: Math.max(1, Math.round(1 * activeKaiPlanet.kiMultiplier * saiyanGainMult)),
        speedGain: Math.max(1, Math.round(1 * activeKaiPlanet.speedMultiplier * saiyanGainMult)),
        enduranceGain: Math.max(1, Math.round(1 * activeKaiPlanet.enduranceMultiplier * saiyanGainMult)),
        zeniGain,
        zenkaiGain: 6 + (isCrit ? 3 : 0),
        staminaCost: effectiveStaminaCost,
        summaryText: summary,
      });
    }
  }, [
    activeGravity.gainBoost,
    activeGravity.multiplier,
    activeKaiPlanet,
    computeBaseYield,
    cursorPos,
    drillRunning,
    effectiveStaminaCost,
    onCompleteDrill,
    saiyanGainMult,
    selectedDrill,
    stopAllLoops,
    strikeAttempts,
    strikeHits,
  ]);

  useEffect(() => {
    if (!drillRunning || selectedDrill !== 'STRIKE_TIMING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleStrikeInput();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drillRunning, handleStrikeInput, selectedDrill]);

  // ----- Drill 2: Ki Surge Charge -----
  const startKiDrill = () => {
    if (!canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    setKiLevel(0);
    setKiRound(0);
    setKiTotalScore(0);
    setIsCharging(false);
    setKiFeedback('Hold the Charge button and release between 74% and 89%!');
  };

  const beginKiHold = () => {
    if (!drillRunning || selectedDrill !== 'KI_CHARGE' || isCharging) return;
    setIsCharging(true);
    setKiLevel(4);
    chargeIntervalRef.current = window.setInterval(() => {
      setKiLevel((prev) => {
        const next = prev + 2.4;
        if (next >= 100) {
          return 100;
        }
        return next;
      });
    }, 32);
  };

  const releaseKiHold = () => {
    if (!isCharging) return;
    setIsCharging(false);
    if (chargeIntervalRef.current !== null) {
      window.clearInterval(chargeIntervalRef.current);
      chargeIntervalRef.current = null;
    }

    let roundScore = 0;
    if (kiLevel >= 74 && kiLevel <= 89) {
      roundScore = 3;
      soundEngine.playKiBlast();
      setKiFeedback(`Peak Resonance at ${Math.round(kiLevel)}%! (+3 Mastery)`);
    } else if (kiLevel >= 55 && kiLevel < 74) {
      roundScore = 2;
      soundEngine.playStrike(false);
      setKiFeedback(`Solid Focus at ${Math.round(kiLevel)}%. (+2 Mastery)`);
    } else if (kiLevel > 89) {
      roundScore = 0;
      soundEngine.playDefeat();
      setKiFeedback('Backlash! Overcharged past 89% (+0 Mastery).');
    } else {
      roundScore = 1;
      soundEngine.playClick();
      setKiFeedback('Undercharged — hold longer to build resonance.');
    }

    const nextRound = kiRound + 1;
    const nextScore = kiTotalScore + roundScore;
    setKiRound(nextRound);
    setKiTotalScore(nextScore);

    if (nextRound >= 5) {
      setDrillRunning(false);
      const quality = Math.max(0.5, 0.5 + nextScore * 0.09);
      const powerGain = computeBaseYield(quality);
      const kiGain = Math.max(
        1,
        Math.round(
          (1.5 + nextScore * 0.45) *
            Math.sqrt(activeGravity.multiplier) *
            activeKaiPlanet.kiMultiplier *
            saiyanGainMult
        )
      );
      const zeniGain = Math.round(
        60 * Math.sqrt(activeGravity.gainBoost) * (1 + nextScore * 0.06) * activeKaiPlanet.zeniMultiplier
      );
      const summary = `Ki Surge Complete (${activeKaiPlanet.name}): +${formatPowerNumber(powerGain)} Power Level · +${kiGain} Ki Control · +${zeniGain} Zeni`;
      setLastSummary(summary);
      onCompleteDrill({
        powerGain,
        strengthGain: Math.max(1, Math.round(1 * activeKaiPlanet.strengthMultiplier * saiyanGainMult)),
        kiGain,
        speedGain: Math.max(1, Math.round(1 * activeKaiPlanet.speedMultiplier * saiyanGainMult)),
        enduranceGain: Math.max(1, Math.round(1 * activeKaiPlanet.enduranceMultiplier * saiyanGainMult)),
        zeniGain,
        zenkaiGain: 7,
        staminaCost: effectiveStaminaCost,
        summaryText: summary,
      });
    }
  };

  // ----- Drill 3: Reflex Shadow Spar -----
  const spawnTargets = (): ReflexTarget[] => [
    { id: Math.random(), x: 14 + Math.random() * 70, y: 18 + Math.random() * 64 },
    { id: Math.random(), x: 14 + Math.random() * 70, y: 18 + Math.random() * 64 },
  ];

  const startReflexDrill = () => {
    if (!canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    setReflexTimeLeft(7.5);
    setReflexScore(0);
    reflexScoreRef.current = 0;
    setReflexTargets(spawnTargets());

    reflexRelocateRef.current = window.setInterval(() => {
      setReflexTargets(spawnTargets());
    }, 1450);

    const startTime = performance.now();
    reflexTimerRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000;
      const remaining = Math.max(0, 7.5 - elapsed);
      setReflexTimeLeft(remaining);
      if (remaining <= 0) {
        stopAllLoops();
        setDrillRunning(false);
        setReflexTargets([]);
        const hits = reflexScoreRef.current;
        const quality = Math.max(0.5, 0.45 + hits * 0.08);
        const powerGain = computeBaseYield(quality);
        const speedGain = Math.max(
          1,
          Math.round(
            (1 + hits * 0.35) *
              Math.sqrt(activeGravity.multiplier) *
              activeKaiPlanet.speedMultiplier *
              saiyanGainMult
          )
        );
        const zeniGain = Math.round(
          70 * Math.sqrt(activeGravity.gainBoost) * (1 + hits * 0.08) * activeKaiPlanet.zeniMultiplier
        );
        const summary = `Shadow Spar Complete (${hits} orbs · ${activeKaiPlanet.name}): +${formatPowerNumber(powerGain)} Power Level · +${speedGain} Speed · +${zeniGain} Zeni`;
        setLastSummary(summary);
        onCompleteDrill({
          powerGain,
          strengthGain: Math.max(1, Math.round(1 * activeKaiPlanet.strengthMultiplier * saiyanGainMult)),
          kiGain: Math.max(1, Math.round(1 * activeKaiPlanet.kiMultiplier * saiyanGainMult)),
          speedGain,
          enduranceGain: Math.max(1, Math.round(1 * activeKaiPlanet.enduranceMultiplier * saiyanGainMult)),
          zeniGain,
          zenkaiGain: 7,
          staminaCost: effectiveStaminaCost,
          summaryText: summary,
        });
      }
    }, 50);
  };

  const hitReflexTarget = (targetId: number) => {
    soundEngine.playStrike(true);
    reflexScoreRef.current += 1;
    setReflexScore(reflexScoreRef.current);
    setReflexTargets((prev) => [
      ...prev.filter((t) => t.id !== targetId),
      { id: Math.random(), x: 14 + Math.random() * 70, y: 18 + Math.random() * 64 },
    ]);
  };

  const handleMeditate = () => {
    if (meditating || player.stamina >= player.maxStamina) return;
    soundEngine.playClick();
    setMeditating(true);
    window.setTimeout(() => {
      setMeditating(false);
      onRestRecover();
      soundEngine.playVictory();
    }, 2600);
  };

  // ----- Drill 4: Weight Lifting (5 lbs to 1,000,000 lbs) -----
  const sliderToWeight = (sliderVal: number) => {
    const minLog = Math.log10(5);
    const maxLog = Math.log10(1000000);
    const raw = Math.pow(10, minLog + (sliderVal / 1000) * (maxLog - minLog));
    if (raw < 20) return Math.round(raw);
    if (raw < 200) return Math.round(raw / 5) * 5;
    if (raw < 2000) return Math.round(raw / 25) * 25;
    if (raw < 25000) return Math.round(raw / 250) * 250;
    return Math.round(raw / 2500) * 2500;
  };

  const weightToSlider = (lbs: number) => {
    const minLog = Math.log10(5);
    const maxLog = Math.log10(1000000);
    const clamped = Math.max(5, Math.min(1000000, lbs));
    return Math.round(((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 1000);
  };

  const weightLoadRatio = selectedWeightLbs / Math.max(1, liftCapacityLbs);
  const weightTooHeavy = weightLoadRatio > 1.5;

  const startWeightLifting = () => {
    if (!canAffordStamina || weightTooHeavy) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    repHeightRef.current = 10;
    setRepHeight(10);
    setRepsCompleted(0);
    repsRef.current = 0;
    setLiftFeedback(`Hefting ${selectedWeightLbs.toLocaleString()} lbs — tap Pump Lift (or Spacebar) to lockout!`);

    liftIntervalRef.current = window.setInterval(() => {
      const gravityPull = 1.1 + Math.min(3.2, weightLoadRatio * 2.15);
      const nextHeight = Math.max(0, repHeightRef.current - gravityPull);
      repHeightRef.current = nextHeight;
      setRepHeight(nextHeight);
    }, 45);
  };

  const handlePumpLift = useCallback(() => {
    if (!drillRunning || selectedDrill !== 'WEIGHT_LIFTING') return;
    const pumpGain = Math.max(6, Math.round(18 - Math.min(10, weightLoadRatio * 8)));
    const next = repHeightRef.current + pumpGain;

    if (next >= 100) {
      const nextReps = repsRef.current + 1;
      repsRef.current = nextReps;
      setRepsCompleted(nextReps);
      soundEngine.playStrike(true);

      if (nextReps >= 8) {
        stopAllLoops();
        setDrillRunning(false);
        repHeightRef.current = 100;
        setRepHeight(100);
        const weightScale = Math.pow(selectedWeightLbs / 5, 0.56);
        const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.15;
        const powerGain = Math.max(
          10,
          Math.round(
            (150 + weightScale * 85) *
              activeGravity.gainBoost *
              gearMultiplier *
              formBoost *
              activeKaiPlanet.powerMultiplier *
              saiyanGainMult
          )
        );
        const strengthGain = Math.max(
          1,
          Math.round(
            (2 + Math.log10(selectedWeightLbs) * 2.8) *
              Math.sqrt(activeGravity.multiplier) *
              activeKaiPlanet.strengthMultiplier *
              saiyanGainMult
          )
        );
        const enduranceGain = Math.max(
          1,
          Math.round(
            (1.5 + Math.log10(selectedWeightLbs) * 1.9) *
              Math.sqrt(activeGravity.multiplier) *
              activeKaiPlanet.enduranceMultiplier *
              saiyanGainMult
          )
        );
        const zeniGain = Math.round(
          (55 + weightScale * 15) * Math.sqrt(activeGravity.gainBoost) * activeKaiPlanet.zeniMultiplier
        );
        const summary = `Lifted ${selectedWeightLbs.toLocaleString()} lbs (8 reps · ${activeKaiPlanet.name}): +${formatPowerNumber(
          powerGain
        )} Power Level · +${strengthGain} Strength · +${enduranceGain} Endurance`;
        setLastSummary(summary);
        setLiftFeedback(`Set complete! ${selectedWeightLbs.toLocaleString()} lbs mastered.`);
        onCompleteDrill({
          powerGain,
          strengthGain,
          kiGain: 0,
          speedGain: Math.max(1, Math.round(1 * activeKaiPlanet.speedMultiplier * saiyanGainMult)),
          enduranceGain,
          zeniGain,
          zenkaiGain: weightLoadRatio >= 0.85 ? 10 : 6,
          staminaCost: effectiveStaminaCost,
          weightLiftedLbs: selectedWeightLbs,
          summaryText: summary,
        });
        return;
      }

      setLiftFeedback(`Rep ${nextReps} / 8 locked out! Keep pushing!`);
      repHeightRef.current = 8;
      setRepHeight(8);
      return;
    }

    soundEngine.playStrike(false);
    repHeightRef.current = next;
    setRepHeight(next);
  }, [
    activeGravity.gainBoost,
    activeGravity.multiplier,
    activeKaiPlanet,
    drillRunning,
    effectiveStaminaCost,
    gearMultiplier,
    onCompleteDrill,
    player.activeFormId,
    race.baseFormId,
    saiyanGainMult,
    selectedDrill,
    selectedWeightLbs,
    stopAllLoops,
    weightLoadRatio,
  ]);

  // ----- Speed Training Drills (Afterimage Dash) -----
  const spawnSpeedTargets = (): ReflexTarget[] => [
    { id: Math.random(), x: 12 + Math.random() * 76, y: 15 + Math.random() * 70 },
    { id: Math.random(), x: 12 + Math.random() * 76, y: 15 + Math.random() * 70 },
    { id: Math.random(), x: 12 + Math.random() * 76, y: 15 + Math.random() * 70 },
  ];

  const startSpeedDrill = () => {
    if (!canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    setSpeedTimeLeft(8.0);
    setSpeedHits(0);
    speedScoreRef.current = 0;
    setSpeedTargets(spawnSpeedTargets());

    speedRelocateRef.current = window.setInterval(() => {
      setSpeedTargets(spawnSpeedTargets());
    }, 1300);

    const startTime = performance.now();
    speedTimerRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000;
      const remaining = Math.max(0, 8.0 - elapsed);
      setSpeedTimeLeft(remaining);
      if (remaining <= 0) {
        stopAllLoops();
        setDrillRunning(false);
        setSpeedTargets([]);
        const hits = speedScoreRef.current;
        const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.15;
        const powerGain = Math.max(
          10,
          Math.round(
            (110 + hits * 42) *
              activeGravity.gainBoost *
              gearMultiplier *
              formBoost *
              activeKaiPlanet.powerMultiplier *
              saiyanGainMult
          )
        );
        const speedGain = Math.max(
          1,
          Math.round(
            (1.5 + hits * 0.4) *
              Math.sqrt(activeGravity.multiplier) *
              activeKaiPlanet.speedMultiplier *
              saiyanGainMult
          )
        );
        const zeniGain = Math.round(
          68 * Math.sqrt(activeGravity.gainBoost) * (1 + hits * 0.06) * activeKaiPlanet.zeniMultiplier
        );
        const summary = `Speed Training Complete (${hits} afterimages · ${activeKaiPlanet.name}): +${formatPowerNumber(powerGain)} Power Level · +${speedGain} Speed · +${zeniGain} Zeni`;
        setLastSummary(summary);
        onCompleteDrill({
          powerGain,
          strengthGain: Math.max(1, Math.round(1 * activeKaiPlanet.strengthMultiplier * saiyanGainMult)),
          kiGain: Math.max(1, Math.round(1 * activeKaiPlanet.kiMultiplier * saiyanGainMult)),
          speedGain,
          enduranceGain: Math.max(1, Math.round(1 * activeKaiPlanet.enduranceMultiplier * saiyanGainMult)),
          zeniGain,
          zenkaiGain: 7,
          staminaCost: effectiveStaminaCost,
          speedScore: hits,
          summaryText: summary,
        });
      }
    }, 50);
  };

  const hitSpeedTarget = (targetId: number) => {
    soundEngine.playStrike(true);
    speedScoreRef.current += 1;
    setSpeedHits(speedScoreRef.current);
    setSpeedTargets((prev) => [
      ...prev.filter((t) => t.id !== targetId),
      { id: Math.random(), x: 12 + Math.random() * 76, y: 15 + Math.random() * 70 },
    ]);
  };

  const startPushupDrill = () => {
    if (!canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    pushupCountRef.current = 0;
    setPushupCount(0);
    setBodyweightFeedback('Tap Pushup or Spacebar repeatedly to complete 100 reps!');
  };

  const handlePushupClick = useCallback(() => {
    if (!drillRunning || selectedDrill !== 'PUSHUPS') return;
    const next = pushupCountRef.current + 1;
    pushupCountRef.current = next;
    setPushupCount(next);
    soundEngine.playStrike(next % 20 === 0);

    if (next >= 100) {
      stopAllLoops();
      setDrillRunning(false);
      const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.15;
      const powerGain = Math.max(
        10,
        Math.round(
          120 *
            100 *
            activeGravity.gainBoost *
            gearMultiplier *
            formBoost *
            0.032 *
            activeKaiPlanet.powerMultiplier *
            saiyanGainMult
        )
      );
      const strengthGain = Math.max(
        1,
        Math.round(5 * Math.sqrt(activeGravity.multiplier) * activeKaiPlanet.strengthMultiplier * saiyanGainMult)
      );
      const enduranceGain = Math.max(
        1,
        Math.round(8 * Math.sqrt(activeGravity.multiplier) * activeKaiPlanet.enduranceMultiplier * saiyanGainMult)
      );
      const zeniGain = Math.round(95 * Math.sqrt(activeGravity.gainBoost) * activeKaiPlanet.zeniMultiplier);
      const summary = `Completed 100 Pushups (${activeKaiPlanet.name}): +${formatPowerNumber(powerGain)} Power Level · +${strengthGain} Strength · +${enduranceGain} Endurance`;
      setLastSummary(summary);
      setBodyweightFeedback('100 Pushups set complete! Grueling upper-body conditioning.');
      onCompleteDrill({
        powerGain,
        strengthGain,
        kiGain: 0,
        speedGain: Math.max(1, Math.round(1 * activeKaiPlanet.speedMultiplier * saiyanGainMult)),
        enduranceGain,
        zeniGain,
        zenkaiGain: 8,
        staminaCost: effectiveStaminaCost,
        pushupsCount: 100,
        summaryText: summary,
      });
    }
  }, [
    activeGravity.gainBoost,
    activeGravity.multiplier,
    activeKaiPlanet,
    drillRunning,
    effectiveStaminaCost,
    gearMultiplier,
    onCompleteDrill,
    player.activeFormId,
    race.baseFormId,
    saiyanGainMult,
    selectedDrill,
    stopAllLoops,
  ]);

  const startSitupDrill = () => {
    if (!canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    situpCountRef.current = 0;
    setSitupCount(0);
    setBodyweightFeedback('Tap Situp or Spacebar rapidly to grind out 100 reps!');
  };

  const handleSitupClick = useCallback(() => {
    if (!drillRunning || selectedDrill !== 'SITUPS') return;
    const next = situpCountRef.current + 1;
    situpCountRef.current = next;
    setSitupCount(next);
    soundEngine.playStrike(next % 20 === 0);

    if (next >= 100) {
      stopAllLoops();
      setDrillRunning(false);
      const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.15;
      const powerGain = Math.max(
        10,
        Math.round(
          120 *
            100 *
            activeGravity.gainBoost *
            gearMultiplier *
            formBoost *
            0.032 *
            activeKaiPlanet.powerMultiplier *
            saiyanGainMult
        )
      );
      const kiGain = Math.max(
        1,
        Math.round(5 * Math.sqrt(activeGravity.multiplier) * activeKaiPlanet.kiMultiplier * saiyanGainMult)
      );
      const enduranceGain = Math.max(
        1,
        Math.round(8 * Math.sqrt(activeGravity.multiplier) * activeKaiPlanet.enduranceMultiplier * saiyanGainMult)
      );
      const zeniGain = Math.round(95 * Math.sqrt(activeGravity.gainBoost) * activeKaiPlanet.zeniMultiplier);
      const summary = `Completed 100 Situps (${activeKaiPlanet.name}): +${formatPowerNumber(powerGain)} Power Level · +${kiGain} Ki Control · +${enduranceGain} Endurance`;
      setLastSummary(summary);
      setBodyweightFeedback(`100 Situps set complete! Iron-clad ${race.shortName} core forged.`);
      onCompleteDrill({
        powerGain,
        strengthGain: Math.max(1, Math.round(1 * activeKaiPlanet.strengthMultiplier * saiyanGainMult)),
        kiGain,
        speedGain: Math.max(1, Math.round(1 * activeKaiPlanet.speedMultiplier * saiyanGainMult)),
        enduranceGain,
        zeniGain,
        zenkaiGain: 8,
        staminaCost: effectiveStaminaCost,
        situpsCount: 100,
        summaryText: summary,
      });
    }
  }, [
    activeGravity.gainBoost,
    activeGravity.multiplier,
    activeKaiPlanet,
    drillRunning,
    effectiveStaminaCost,
    gearMultiplier,
    onCompleteDrill,
    player.activeFormId,
    race.baseFormId,
    race.shortName,
    saiyanGainMult,
    selectedDrill,
    stopAllLoops,
  ]);

  useEffect(() => {
    if (!drillRunning) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (selectedDrill === 'PUSHUPS') handlePushupClick();
        else if (selectedDrill === 'SITUPS') handleSitupClick();
        else if (selectedDrill === 'WEIGHT_LIFTING') handlePumpLift();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drillRunning, selectedDrill, handlePumpLift, handlePushupClick, handleSitupClick]);

  const scrollToSection = (sectionId: string) => {
    soundEngine.playClick();
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6">
      {/* Dojo Navigation & Cross-Pillar Bar */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-400 mr-1">Jump inside Dojo:</span>
            {[
              { id: 'dojo-drills', label: 'Drills & Auto-Train' },
              { id: 'dojo-dashboard', label: '30-Year Charts' },
              { id: 'dojo-kai-realms', label: 'Kai Realms' },
              { id: 'dojo-gravity', label: 'Gravity (1x–500x)' },
              { id: 'dojo-gear', label: 'Capsule Gear' },
              { id: 'dojo-sparring', label: 'Sparring & Rankings' },
            ].map((anchor) => (
              <button
                key={anchor.id}
                type="button"
                onClick={() => scrollToSection(anchor.id)}
                className="rounded-lg border border-slate-800 bg-[#0B101B] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-amber-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {anchor.label}
              </button>
            ))}
          </div>
        </div>

        {onNavigateTab && (
          <QuickRouteBar
            title="Apply Your Training In:"
            onNavigate={onNavigateTab}
            routes={[
              { tab: 'FORMS', label: 'Transformations' },
              { tab: 'BATTLES', label: 'Saga Battles' },
              { tab: 'TOURNAMENT', label: 'Tournaments' },
              { tab: 'DRAGON_BALLS', label: 'Dragon Balls' },
              { tab: 'MISSIONS', label: 'Daily Missions' },
              { tab: 'ACHIEVEMENTS', label: 'Achievements' },
            ]}
          />
        )}
      </div>

      <div id="dojo-dashboard" className="scroll-mt-24">
        <TrainingDashboard player={player} />
      </div>

      {/* Drill Selection & Active Chamber */}
      <section id="dojo-drills" className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-white">
              Gravity Chamber Training
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              <span className={`font-semibold ${activeGalaxyPlanet.accentText}`}>{activeGalaxyPlanet.name}</span>
              <span aria-hidden="true"> · </span>
              <span className={`font-semibold ${activeKaiPlanet.accentText}`}>{activeKaiPlanet.name}</span>
              <span aria-hidden="true"> · </span>
              <span>{activeGravity.name}</span>
              <span aria-hidden="true"> · </span>
              <span>
                {activeGravity.gainBoost}x Gravity ({activeGalaxyPlanet.powerMultiplier}x Planet · {activeKaiPlanet.powerMultiplier}x Kai PL)
              </span>
              <span aria-hidden="true"> · </span>
              <span>Cost: {effectiveStaminaCost} Stamina</span>
              {onOpenGalaxyMap && (
                <>
                  <span aria-hidden="true"> · </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onOpenGalaxyMap();
                    }}
                    className="font-semibold text-sky-300 hover:text-sky-200 underline underline-offset-2"
                  >
                    Switch Planet
                  </button>
                </>
              )}
              <span aria-hidden="true"> · </span>
              <span>Max HP: <strong className="font-mono-tabular text-rose-300">{formatPowerNumber(computePlayerMaxHp(player))}</strong></span>
              {saiyanTraining.classMeta && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className={`font-semibold ${saiyanTraining.classMeta.accentText}`}>
                    {saiyanTraining.classMeta.shortLabel}: {saiyanTraining.classMeta.trainingPaceLabel}
                  </span>
                </>
              )}
              {player.isDead && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-semibold text-amber-300">
                    Other World (+25% Power · Auto-Training +{formatPowerNumber(player.afterlifeTraining?.powerLevelGained ?? 0)} PL)
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleMeditate}
              disabled={meditating || player.stamina >= player.maxStamina}
              className="rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              {meditating ? 'Recovering...' : 'Meditate (+Stamina)'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playVictory();
                onUseSenzu();
              }}
              disabled={player.senzuBeans <= 0 || player.stamina >= player.maxStamina}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              Use Senzu Bean ({player.senzuBeans})
            </button>
          </div>
        </div>

        {/* Manual vs Auto Training Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/80 p-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={drillRunning}
              onClick={() => {
                soundEngine.playClick();
                onChangeTrainingMode('MANUAL');
              }}
              className={`rounded-md px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                trainingMode === 'MANUAL'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              } disabled:opacity-50`}
            >
              Manual Training (8 Drills)
            </button>
            <button
              type="button"
              disabled={drillRunning}
              onClick={() => {
                soundEngine.playClick();
                onChangeTrainingMode('AUTO');
              }}
              className={`rounded-md px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                trainingMode === 'AUTO'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              } disabled:opacity-50`}
            >
              Auto Training (Idle Chamber)
            </button>
          </div>

          <span className="text-[11px] text-slate-400 px-2">
            {trainingMode === 'AUTO'
              ? autoTrainingActive
                ? 'Auto-Chamber Active · Auto-Meditates on low stamina'
                : 'Auto-Chamber Paused'
              : 'Interactive Drills · Higher focus rewards & Dragon Radar drops'}
          </span>
        </div>

        {trainingMode === 'AUTO' ? (
          <div className="rounded-lg border border-emerald-500/35 bg-[#0B101B] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg text-white">Automatic Gravity Chamber Loop</h3>
                <p className="text-xs text-slate-400">
                  Trains every 4.0s using your selected {activeGravity.multiplier}x Gravity &amp; Gear, and automatically meditates when stamina dips.
                </p>
              </div>
              <button
                type="button"
                disabled={player.isDead}
                onClick={() => {
                  soundEngine.playClick();
                  onToggleAutoTraining();
                }}
                className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  autoTrainingActive
                    ? 'border border-rose-500/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                } disabled:opacity-45`}
              >
                {autoTrainingActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {player.isDead
                  ? 'King Kai Auto-Training Active'
                  : autoTrainingActive
                  ? 'Pause Auto Training'
                  : 'Start Auto Training'}
              </button>
            </div>

            {player.isDead && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                <span>Your spirit is currently in the Afterlife—train directly with Grand, South, East &amp; West Kai to unlock Spirit Multipliers!</span>
                {onGoToOtherworldTraining && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onGoToOtherworldTraining();
                    }}
                    className="rounded-md bg-purple-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-purple-400 whitespace-nowrap shrink-0"
                  >
                    Open Otherworld Training
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-300">Auto-Training Focus</p>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'BALANCED', label: 'Balanced All-Stats' },
                    { id: 'STRENGTH', label: 'Strength Focus' },
                    { id: 'KI', label: 'Ki Control Focus' },
                    { id: 'SPEED', label: 'Speed Focus' },
                    { id: 'ENDURANCE', label: 'Endurance Focus' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onChangeAutoFocus(item.id);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      autoTrainingFocus === item.id
                        ? 'bg-emerald-500 text-slate-950'
                        : 'border border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Yield Per Cycle (4.0s)</p>
                <p className="font-mono-tabular text-sm font-bold text-amber-300 mt-0.5">
                  +{formatPowerNumber(autoCyclePreview.powerGain)} PL · {autoCyclePreview.staminaCost} Stamina
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Completed Cycles</p>
                <p className="font-mono-tabular text-sm font-bold text-white mt-0.5">
                  {autoTrainStats.cycles.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Session PL Gained</p>
                <p className="font-mono-tabular text-sm font-bold text-emerald-400 mt-0.5">
                  +{formatPowerNumber(autoTrainStats.totalPowerGained)}
                </p>
              </div>
            </div>

            <p className="text-xs font-mono-tabular text-slate-300 border-t border-slate-800 pt-3">
              Status: {autoTrainStats.statusText}
            </p>
          </div>
        ) : (
          <>
            {/* Segmented Drill Selector */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-900/90 p-1">
          <button
            type="button"
            disabled={drillRunning}
            onClick={() => {
              soundEngine.playClick();
              setSelectedDrill('STRIKE_TIMING');
            }}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedDrill === 'STRIKE_TIMING'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            } disabled:opacity-60`}
          >
            <Flame className="h-3.5 w-3.5" />
            Gravity Strike Timing
          </button>
          <button
            type="button"
            disabled={drillRunning}
            onClick={() => {
              soundEngine.playClick();
              setSelectedDrill('KI_CHARGE');
            }}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedDrill === 'KI_CHARGE'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            } disabled:opacity-60`}
          >
            <Zap className="h-3.5 w-3.5" />
            Ki Surge Charge
          </button>
          <button
            type="button"
            disabled={drillRunning}
            onClick={() => {
              soundEngine.playClick();
              setSelectedDrill('REFLEX_SPAR');
            }}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedDrill === 'REFLEX_SPAR'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            } disabled:opacity-60`}
          >
            <Target className="h-3.5 w-3.5" />
            Reflex Shadow Spar
          </button>
          <button
            type="button"
            disabled={drillRunning}
            onClick={() => {
              soundEngine.playClick();
              setSelectedDrill('WEIGHT_LIFTING');
            }}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedDrill === 'WEIGHT_LIFTING'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            } disabled:opacity-60`}
          >
            <Dumbbell className="h-3.5 w-3.5" />
            Weight Lifting
          </button>
          <button
            type="button"
            disabled={drillRunning}
            onClick={() => {
              soundEngine.playClick();
              setSelectedDrill('PUSHUPS');
            }}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedDrill === 'PUSHUPS'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            } disabled:opacity-60`}
          >
            <Flame className="h-3.5 w-3.5" />
            Pushups
          </button>
          <button
            type="button"
            disabled={drillRunning}
            onClick={() => {
              soundEngine.playClick();
              setSelectedDrill('SITUPS');
            }}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedDrill === 'SITUPS'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            } disabled:opacity-60`}
          >
            <Zap className="h-3.5 w-3.5" />
            Situps
          </button>
          <button
            type="button"
            disabled={drillRunning}
            onClick={() => {
              soundEngine.playClick();
              setSelectedDrill('SPEED_TRAINING');
            }}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedDrill === 'SPEED_TRAINING'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            } disabled:opacity-60`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Speed Training
          </button>
          <button
            type="button"
            disabled={drillRunning}
            onClick={() => {
              soundEngine.playClick();
              setSelectedDrill('KI_MASTERY');
            }}
            className={`flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedDrill === 'KI_MASTERY'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            } disabled:opacity-60`}
          >
            <Sparkles className="h-3.5 w-3.5 text-sky-400" />
            Ki Mastery
          </button>
        </div>

        {/* Drill Playable Canvas Area */}
        <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-5">
          {selectedDrill === 'STRIKE_TIMING' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>{strikeFeedback}</span>
                <span className="font-mono-tabular text-amber-300">
                  Strikes: {strikeAttempts} / 9 · Criticals: {strikePerfects}
                </span>
              </div>

              {/* Timing Gauge */}
              <div className="relative h-12 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
                {/* Good zone (±14% from center -> 36%..64%) */}
                <div
                  className="absolute inset-y-0 bg-amber-500/15"
                  style={{ left: '36%', width: '28%' }}
                />
                {/* Golden Crit zone (±5.5% from center -> 44.5%..55.5%) */}
                <div
                  className="absolute inset-y-0 border-x border-amber-400/70 bg-amber-400/35"
                  style={{ left: '44.5%', width: '11%' }}
                />
                {/* Moving Strike Marker */}
                <div
                  className="absolute inset-y-1 w-2.5 -translate-x-1/2 rounded-sm bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]"
                  style={{ left: `${cursorPos}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                {!drillRunning ? (
                  <button
                    type="button"
                    disabled={!canAffordStamina}
                    onClick={startStrikeDrill}
                    className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                  >
                    {canAffordStamina ? 'Start Drill' : 'Low Stamina — Meditate'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStrikeInput}
                    className="w-full rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.99] transition-transform whitespace-nowrap"
                  >
                    Strike Now (Spacebar)
                  </button>
                )}
              </div>
            </div>
          )}

          {selectedDrill === 'KI_CHARGE' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>{kiFeedback}</span>
                <span className="font-mono-tabular text-sky-300">
                  Surges: {kiRound} / 5 · Score: {kiTotalScore}
                </span>
              </div>

              {/* Ki Resonance Meter */}
              <div className="relative h-12 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
                {/* Optimal Zone 74-89% */}
                <div
                  className="absolute inset-y-0 border-x border-sky-400/80 bg-sky-500/25"
                  style={{ left: '74%', width: '15%' }}
                />
                {/* Overcharge Zone >89% */}
                <div
                  className="absolute inset-y-0 bg-red-500/25"
                  style={{ left: '89%', width: '11%' }}
                />
                {/* Fill */}
                <div
                  className={`h-full transition-none ${
                    kiLevel > 89
                      ? 'bg-red-500'
                      : kiLevel >= 74
                      ? 'bg-sky-400'
                      : 'bg-amber-400'
                  }`}
                  style={{ width: `${kiLevel}%` }}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono-tabular text-xs font-bold text-white">
                  {Math.round(kiLevel)}%
                </span>
              </div>

              <div className="flex items-center gap-4">
                {!drillRunning ? (
                  <button
                    type="button"
                    disabled={!canAffordStamina}
                    onClick={startKiDrill}
                    className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                  >
                    {canAffordStamina ? 'Start Drill' : 'Low Stamina — Meditate'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onPointerDown={beginKiHold}
                    onPointerUp={releaseKiHold}
                    onPointerLeave={() => {
                      if (isCharging) releaseKiHold();
                    }}
                    className={`w-full select-none rounded-lg px-5 py-3 text-sm font-bold transition-colors whitespace-nowrap ${
                      isCharging
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    }`}
                  >
                    {isCharging ? 'Release in Blue Zone!' : 'Hold to Charge Ki'}
                  </button>
                )}
              </div>
            </div>
          )}

          {selectedDrill === 'REFLEX_SPAR' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Tap evasive energy spheres before they vanish and relocate.</span>
                <span className="font-mono-tabular text-amber-300">
                  Time: {reflexTimeLeft.toFixed(1)}s · Hits: {reflexScore}
                </span>
              </div>

              <div className="relative h-48 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900/90">
                {!drillRunning ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
                    <p className="text-xs text-slate-400">
                      Trains Speed, Endurance, and earns bonus Zeni for Capsule Corp gear.
                    </p>
                    <button
                      type="button"
                      disabled={!canAffordStamina}
                      onClick={startReflexDrill}
                      className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                    >
                      {canAffordStamina ? 'Start Drill' : 'Low Stamina — Meditate'}
                    </button>
                  </div>
                ) : (
                  reflexTargets.map((target) => (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => hitReflexTarget(target.id)}
                      style={{ left: `${target.x}%`, top: `${target.y}%` }}
                      className="absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-200 bg-amber-500/80 shadow-[0_0_16px_rgba(245,158,11,0.75)] hover:scale-110 active:scale-95 transition-transform"
                      aria-label="Energy target"
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {selectedDrill === 'KI_MASTERY' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Tap the pulsing Ki nodes in rhythm to forge supreme Ki Control!</span>
                <span className="font-mono-tabular text-sky-300">
                  Time: {kiMasteryTimeLeft.toFixed(1)}s · Hits: {kiMasteryScore}
                </span>
              </div>

              <div className="relative h-56 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900/90 flex flex-col items-center justify-center p-4">
                {!drillRunning ? (
                  <div className="flex flex-col items-center justify-center gap-3 text-center">
                    <p className="text-xs text-slate-400">
                      Rhythm-based Ki Pulse training grants massive Ki Control stat bonuses.
                    </p>
                    <button
                      type="button"
                      disabled={!canAffordStamina}
                      onClick={startKiMasteryDrill}
                      className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                    >
                      {canAffordStamina ? 'Start Ki Mastery Drill' : 'Low Stamina — Meditate'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-md h-full items-center justify-items-center">
                    {[0, 1, 2, 3].map((nodeIdx) => {
                      const isActive = activeKiNode === nodeIdx;
                      return (
                        <button
                          key={nodeIdx}
                          type="button"
                          onClick={() => hitKiNode(nodeIdx)}
                          className={`h-20 w-20 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 font-display text-sm font-bold ${
                            isActive
                              ? 'border-sky-400 bg-sky-500/30 text-sky-200 shadow-[0_0_24px_rgba(56,189,248,0.8)] scale-105'
                              : 'border-slate-700 bg-slate-800/80 text-slate-400 hover:border-slate-600'
                          }`}
                        >
                          <Zap className={`h-6 w-6 ${isActive ? 'text-sky-400 animate-bounce' : 'text-slate-500'}`} />
                          <span>Node {nodeIdx + 1}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedDrill === 'WEIGHT_LIFTING' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span>{liftFeedback}</span>
                <span className="font-mono-tabular text-amber-300">
                  Capacity: {liftCapacityLbs.toLocaleString()} lbs · Reps: {repsCompleted} / 8
                </span>
              </div>

              {/* Weight Selector (5 lbs to 1,000,000 lbs) */}
              <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-900/70 p-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="text-xs text-slate-400">Barbell Load: </span>
                    <span className="font-mono-tabular text-lg font-bold text-white">
                      {selectedWeightLbs.toLocaleString()} lbs
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      weightTooHeavy
                        ? 'text-red-400'
                        : weightLoadRatio >= 0.85
                        ? 'text-amber-300'
                        : 'text-emerald-400'
                    }`}
                  >
                    {weightTooHeavy
                      ? 'Too Heavy — Transform or Raise Strength'
                      : weightLoadRatio >= 0.85
                      ? player.raceId === 'saiyan'
                        ? 'Limit Break Load (+Zenkai)'
                        : 'Limit Break Load'
                      : 'Optimal Training Load'}
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={1000}
                  disabled={drillRunning}
                  value={weightToSlider(selectedWeightLbs)}
                  onChange={(e) => setSelectedWeightLbs(sliderToWeight(Number(e.target.value)))}
                  aria-label="Weight load from 5 lbs to 1,000,000 lbs"
                  className="w-full accent-amber-500 cursor-pointer disabled:opacity-50"
                />

                <div className="flex flex-wrap gap-1.5">
                  {WEIGHT_MILESTONES_LBS.map((lbs) => {
                    const locked = lbs > liftCapacityLbs * 1.5;
                    const active = selectedWeightLbs === lbs;
                    return (
                      <button
                        key={lbs}
                        type="button"
                        disabled={drillRunning}
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedWeightLbs(lbs);
                        }}
                        className={`rounded-md border px-2.5 py-1.5 font-mono-tabular text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-amber-400 bg-amber-500 text-slate-950'
                            : locked
                            ? 'border-slate-800 bg-slate-950/60 text-slate-500 hover:text-slate-300'
                            : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {lbs >= 1000 ? `${(lbs / 1000).toLocaleString()}k` : lbs} lbs
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lift Lockout Bar */}
              <div className="relative h-12 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
                <div
                  className="h-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-75"
                  style={{ width: `${Math.min(100, repHeight)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-between px-4 text-xs font-bold">
                  <span className="text-white drop-shadow">
                    {drillRunning
                      ? `${selectedWeightLbs.toLocaleString()} lbs Lift`
                      : 'Ready at Floor'}
                  </span>
                  <span className="font-mono-tabular text-white drop-shadow">
                    {Math.round(repHeight)}% Lockout
                  </span>
                </div>
              </div>

              <div>
                {!drillRunning ? (
                  <button
                    type="button"
                    disabled={!canAffordStamina || weightTooHeavy}
                    onClick={startWeightLifting}
                    className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                  >
                    {!canAffordStamina
                      ? 'Low Stamina — Meditate'
                      : weightTooHeavy
                      ? `Need ${Math.ceil(selectedWeightLbs / 1.5).toLocaleString()} lbs Capacity`
                      : `Start Lifting ${selectedWeightLbs.toLocaleString()} lbs`}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePumpLift}
                    className="w-full rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.99] transition-transform whitespace-nowrap"
                  >
                    Pump Lift (Spacebar)
                  </button>
                )}
              </div>
            </div>
          )}

          {selectedDrill === 'PUSHUPS' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>{bodyweightFeedback}</span>
                <span className="font-mono-tabular text-amber-300">
                  Pushups: {pushupCount} / 100
                </span>
              </div>

              <div className="relative h-12 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
                <div
                  className="h-full bg-amber-500 transition-all duration-75"
                  style={{ width: `${Math.min(100, (pushupCount / 100) * 100)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-between px-4 text-xs font-bold text-white">
                  <span>Pushup Set (Target: 100)</span>
                  <span className="font-mono-tabular">{pushupCount} / 100 Reps</span>
                </div>
              </div>

              <div>
                {!drillRunning ? (
                  <button
                    type="button"
                    disabled={!canAffordStamina}
                    onClick={startPushupDrill}
                    className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                  >
                    {canAffordStamina ? 'Start Pushups Set (100 Reps)' : 'Low Stamina — Meditate'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePushupClick}
                    className="w-full rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.99] transition-transform whitespace-nowrap"
                  >
                    Pushup Rep! (Tap or Spacebar)
                  </button>
                )}
              </div>
            </div>
          )}

          {selectedDrill === 'SITUPS' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>{bodyweightFeedback}</span>
                <span className="font-mono-tabular text-emerald-300">
                  Situps: {situpCount} / 100
                </span>
              </div>

              <div className="relative h-12 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
                <div
                  className="h-full bg-emerald-500 transition-all duration-75"
                  style={{ width: `${Math.min(100, (situpCount / 100) * 100)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-between px-4 text-xs font-bold text-white">
                  <span>Situp Set (Target: 100)</span>
                  <span className="font-mono-tabular">{situpCount} / 100 Reps</span>
                </div>
              </div>

              <div>
                {!drillRunning ? (
                  <button
                    type="button"
                    disabled={!canAffordStamina}
                    onClick={startSitupDrill}
                    className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                  >
                    {canAffordStamina ? 'Start Situps Set (100 Reps)' : 'Low Stamina — Meditate'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSitupClick}
                    className="w-full rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 active:scale-[0.99] transition-transform whitespace-nowrap"
                  >
                    Situp Rep! (Tap or Spacebar)
                  </button>
                )}
              </div>
            </div>
          )}

          {selectedDrill === 'SPEED_TRAINING' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Tap afterimage dash targets rapidly before they vanish &amp; relocate.</span>
                <span className="font-mono-tabular text-cyan-300">
                  Time: {speedTimeLeft.toFixed(1)}s · Hits: {speedHits}
                </span>
              </div>

              <div className="relative h-56 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900/90">
                {!drillRunning ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
                    <p className="text-xs text-slate-400">
                      Drastically increases Speed stat and earns Power Level and Zeni rewards.
                    </p>
                    <button
                      type="button"
                      disabled={!canAffordStamina}
                      onClick={startSpeedDrill}
                      className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                    >
                      {canAffordStamina ? 'Start Speed Training' : 'Low Stamina — Meditate'}
                    </button>
                  </div>
                ) : (
                  speedTargets.map((target) => (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => hitSpeedTarget(target.id)}
                      style={{ left: `${target.x}%`, top: `${target.y}%` }}
                      className="absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cyan-200 bg-cyan-500/80 shadow-[0_0_20px_rgba(6,182,212,0.85)] hover:scale-110 active:scale-95 transition-transform"
                      aria-label="Afterimage target"
                    />
                  ))
                )}
              </div>
            </div>
          )}

          {lastSummary && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
              <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>{lastSummary}</span>
            </div>
          )}
        </div>
          </>
        )}
      </section>

      {/* Dojo Activity Log (Last 5 Significant Training Events) */}
      <DojoActivityLog entries={(player.trainingActivityLog ?? []).slice(0, MAX_TRAINING_ACTIVITY_LOG)} />

      {/* Kai Planets & Sacred Realms Selector */}
      <section id="dojo-kai-realms" className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Globe2 className="h-5 w-5 text-sky-400" />
              <h3 className="font-display text-xl tracking-wide text-white">
                Kai Planets &amp; Sacred Realms
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Travel to train under North, South, East, West, Grand Kai, or the Supreme Kai—stacking specialized Kai bonuses on top of your Gravity &amp; Gear.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {onGoToOtherworldTraining && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onGoToOtherworldTraining();
                }}
                className="rounded-lg border border-purple-500/50 bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                Afterlife Map &amp; Spirit Training
              </button>
            )}
            <div className="text-right">
              <p className="text-[11px] text-slate-400">Current Realm</p>
              <p className={`text-xs font-semibold ${activeKaiPlanet.accentText}`}>
                {activeKaiPlanet.name} ({activeKaiPlanet.kaiMaster})
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {KAI_PLANETS.map((planet) => {
            const unlocked = unlockedKaiPlanets.includes(planet.id);
            const active = activeKaiPlanet.id === planet.id;
            const meetsPL = player.basePowerLevel >= planet.requiredBasePL;
            const canUnlock = !unlocked && meetsPL && player.zeni >= planet.costZeni;

            const statPerks: string[] = [];
            if (planet.powerMultiplier > 1) {
              statPerks.push(`${planet.powerMultiplier}x Power`);
            } else {
              statPerks.push('1.0x Baseline');
            }
            if (planet.strengthMultiplier > 1) {
              statPerks.push(`+${Math.round((planet.strengthMultiplier - 1) * 100)}% Str`);
            }
            if (planet.kiMultiplier > 1) {
              statPerks.push(`+${Math.round((planet.kiMultiplier - 1) * 100)}% Ki`);
            }
            if (planet.speedMultiplier > 1) {
              statPerks.push(`+${Math.round((planet.speedMultiplier - 1) * 100)}% Spd`);
            }
            if (planet.enduranceMultiplier > 1) {
              statPerks.push(`+${Math.round((planet.enduranceMultiplier - 1) * 100)}% End`);
            }
            if (planet.masteryBonusXp > 0) {
              statPerks.push(`+${planet.masteryBonusXp} Mastery XP`);
            }
            if (planet.staminaCostMultiplier < 1) {
              statPerks.push(`-${Math.round((1 - planet.staminaCostMultiplier) * 100)}% Stamina`);
            }
            if (planet.dragonDropBonus > 0) {
              statPerks.push(`+${Math.round(planet.dragonDropBonus * 100)}% Dragon Radar`);
            }

            return (
              <article
                key={planet.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  active
                    ? `${planet.borderColor} ${planet.badgeBg}`
                    : 'border-slate-800 bg-[#0B101B]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className={`font-display text-lg tracking-wide ${planet.accentText}`}>
                        {planet.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {planet.kaiMaster} · {planet.quadrantLabel}
                      </p>
                    </div>
                    {active && (
                      <span className="font-mono-tabular text-[11px] font-bold text-emerald-300 whitespace-nowrap shrink-0">
                        TRAINING
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{planet.description}</p>

                  <p className="font-mono-tabular text-[11px] font-semibold text-amber-300">
                    {statPerks.join(' · ')}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  {!unlocked ? (
                    <>
                      <span className="font-mono-tabular text-[11px] text-slate-400">
                        Req {formatPowerNumber(planet.requiredBasePL)} PL · {planet.costZeni.toLocaleString()} Z
                      </span>
                      <button
                        type="button"
                        disabled={!canUnlock}
                        onClick={() => {
                          soundEngine.playTransform();
                          onUnlockKaiPlanet(planet.id);
                        }}
                        className="rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                      >
                        Unlock Realm
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] text-slate-400">{planet.gravityNote}</span>
                      <button
                        type="button"
                        disabled={active}
                        onClick={() => {
                          soundEngine.playClick();
                          onSelectKaiPlanet(planet.id);
                        }}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-emerald-500 text-slate-950'
                            : 'border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                        }`}
                      >
                        {active ? 'Active Realm' : 'Train Here'}
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Gravity Rooms & Capsule Corp Gear */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Gravity Selector */}
        <section id="dojo-gravity" className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
          <div>
            <h3 className="font-display text-xl tracking-wide text-white">Gravity Training (1x – 500x)</h3>
            <p className="text-xs text-slate-400">
              Dial any gravity from 1x to your highest unlocked chamber (up to 500x).
            </p>
          </div>

          {/* 1x to 500x Precision Dial */}
          <div className="rounded-lg border border-amber-500/30 bg-[#0B101B] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="text-xs text-slate-400">Precision Gravity: </span>
                <span className="font-mono-tabular text-lg font-bold text-amber-300">
                  {activeGravity.multiplier}x
                </span>
                <span className="text-[11px] text-slate-400 ml-1.5">
                  (Ceiling: {activeGravity.maxUnlocked}x / 500x)
                </span>
              </div>
              <span className="font-mono-tabular text-xs text-emerald-300">
                {activeGravity.gainBoost}x Yield · {activeGravity.staminaCost} Stamina
              </span>
            </div>

            <input
              type="range"
              min={1}
              max={500}
              value={activeGravity.multiplier}
              onChange={(e) => onSetCustomGravity(Number(e.target.value))}
              aria-label="Gravity multiplier from 1x to 500x"
              className="w-full accent-amber-500 cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5">
              {[1, 10, 50, 100, 200, 300, 400, 500].map((gVal) => {
                const locked = gVal > activeGravity.maxUnlocked;
                const active = activeGravity.multiplier === gVal;
                return (
                  <button
                    key={gVal}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      soundEngine.playClick();
                      onSetCustomGravity(gVal);
                    }}
                    className={`rounded-md border px-2 py-1 font-mono-tabular text-[11px] font-semibold transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-500 text-slate-950'
                        : locked
                        ? 'border-slate-800 bg-slate-950/60 text-slate-600 cursor-not-allowed'
                        : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {gVal}x
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            {GRAVITY_TIERS.map((tier) => {
              const unlocked = player.unlockedGravityIds.includes(tier.id);
              const active = unlocked && activeGravity.multiplier === tier.multiplier;
              const meetsPL = player.basePowerLevel >= tier.requiredBasePL;
              const canBuy = !unlocked && meetsPL && player.zeni >= tier.costZeni;

              return (
                <div
                  key={tier.id}
                  className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${
                    active
                      ? 'border-amber-500/70 bg-amber-500/10'
                      : 'border-slate-800 bg-[#0B101B]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-100 truncate">{tier.name}</p>
                    <p className="text-xs text-slate-400">
                      <span>{tier.gainBoost}x Yield</span>
                      <span aria-hidden="true"> · </span>
                      <span>{tier.staminaCost} Stamina</span>
                      {!unlocked && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>Req {formatPowerNumber(tier.requiredBasePL)} Base PL</span>
                        </>
                      )}
                    </p>
                  </div>

                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onSelectGravity(tier.id);
                      }}
                      disabled={active}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-amber-500 text-slate-950'
                          : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {active ? 'Active' : 'Select'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => {
                        soundEngine.playTransform();
                        onBuyGravity(tier.id);
                      }}
                      className="rounded-lg bg-slate-800 border border-slate-700 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-700 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                    >
                      Unlock ({tier.costZeni.toLocaleString()} Z)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Training Gear & Clothes */}
        <section id="dojo-gear" className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-xl tracking-wide text-white">Capsule Corp Gear &amp; Clothes</h3>
              <p className="text-xs text-slate-400">
                Permanent training multipliers ({player.ownedGearIds.length}/{TRAINING_GEAR.length} owned) &amp; Senzu replenishment.
              </p>
            </div>
            <button
              type="button"
              disabled={player.zeni < 300}
              onClick={() => {
                soundEngine.playClick();
                onBuySenzu();
              }}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              <HeartPulse className="h-3.5 w-3.5" />
              Buy Senzu (300 Z)
            </button>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {TRAINING_GEAR.map((gear) => {
              const owned = player.ownedGearIds.includes(gear.id);
              const canAfford = !owned && player.zeni >= gear.costZeni;

              return (
                <div
                  key={gear.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B101B] p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-100 truncate">{gear.name}</p>
                    <p className="text-xs text-slate-400">{gear.statBonusLabel}</p>
                  </div>

                  {owned ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 whitespace-nowrap shrink-0">
                      <ShieldCheck className="h-4 w-4" />
                      Equipped
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        soundEngine.playVictory();
                        onBuyGear(gear.id);
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-700 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                    >
                      Buy ({gear.costZeni.toLocaleString()} Z)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <div id="dojo-sparring" className="scroll-mt-24 lg:col-span-2 grid gap-6 lg:grid-cols-2">
          <GlobalLeaderboard
            player={player}
            onOpenUniverseRankings={onOpenUniverseRankings}
          />

          <SparringPartnerView
            player={player}
            onSparVictory={onSparVictory}
            onRecordDamage={onRecordDamage}
          />
        </div>
      </div>
    </div>
  );
};

const ACTIVITY_TIMESTAMP_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
});

function formatActivityTimestamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return 'Just now';
  }
  return ACTIVITY_TIMESTAMP_FORMATTER.format(parsed);
}

const ACTIVITY_CATEGORY_META: Record<
  TrainingActivityCategory,
  {
    label: string;
    accentClass: string;
    iconBgClass: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  GRAVITY: {
    label: 'Gravity',
    accentClass: 'text-amber-300',
    iconBgClass: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    Icon: Zap,
  },
  FORM: {
    label: 'Transformation',
    accentClass: 'text-yellow-300',
    iconBgClass: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400',
    Icon: Sparkles,
  },
  MASTERY: {
    label: 'Mastery',
    accentClass: 'text-emerald-300',
    iconBgClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    Icon: Award,
  },
  REALM: {
    label: 'Sacred Realm',
    accentClass: 'text-sky-300',
    iconBgClass: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
    Icon: Globe2,
  },
  GEAR: {
    label: 'Gear',
    accentClass: 'text-indigo-300',
    iconBgClass: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-400',
    Icon: ShieldCheck,
  },
  ZENKAI: {
    label: 'Zenkai',
    accentClass: 'text-rose-300',
    iconBgClass: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
    Icon: Flame,
  },
  DRILL: {
    label: 'Training Record',
    accentClass: 'text-cyan-300',
    iconBgClass: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400',
    Icon: Dumbbell,
  },
};

const DojoActivityLog: React.FC<{ entries: TrainingActivityEntry[] }> = ({ entries }) => {
  return (
    <section
      aria-label="Training Dojo Activity Log"
      className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-amber-400 shrink-0" />
          <div>
            <h3 className="font-display text-xl tracking-wide text-white">Activity Log</h3>
            <p className="text-xs text-slate-400">
              Last {MAX_TRAINING_ACTIVITY_LOG} significant training milestones &amp; breakthroughs
            </p>
          </div>
        </div>
        <span className="font-mono-tabular text-xs font-medium text-slate-400">
          {entries.length} / {MAX_TRAINING_ACTIVITY_LOG} logged
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-800 bg-[#0B101B] px-4 py-5 text-center">
          <p className="text-xs text-slate-400">
            No significant training events logged yet. Complete drills, set lifting or speed records, master higher Gravity chambers, unlock transformations, or equip Capsule Corp gear to record milestones.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {entries.map((entry) => {
            const meta = ACTIVITY_CATEGORY_META[entry.category] ?? ACTIVITY_CATEGORY_META.DRILL;
            const CategoryIcon = meta.Icon;
            return (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B101B] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${meta.iconBgClass}`}
                  >
                    <CategoryIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-100 truncate">{entry.title}</p>
                    <p className="text-xs text-slate-400 truncate">
                      <span className={`font-medium ${meta.accentClass}`}>{meta.label}</span>
                      {entry.detail ? (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{entry.detail}</span>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>
                <time
                  dateTime={entry.timestamp}
                  title={new Date(entry.timestamp).toLocaleString()}
                  className="font-mono-tabular text-[11px] text-slate-400 whitespace-nowrap shrink-0"
                >
                  {formatActivityTimestamp(entry.timestamp)}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

