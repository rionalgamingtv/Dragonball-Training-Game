import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Award, Compass, Dumbbell, Flame, HeartPulse, History, Lock, Moon, Pause, Play, ShieldCheck, Shirt, Sparkles, Swords, Target, Zap } from 'lucide-react';
import {
  BOOT_STYLE_OPTIONS,
  DragonBallOutfitEra,
  OUTFIT_ERA_LABELS,
  OUTFIT_STYLE_OPTIONS,
  SAIYAN_ARMOR_STYLE_OPTIONS,
  WRISTBAND_STYLE_OPTIONS,
  buildOutfitSwitchPatch,
} from '../data/characterCreationData';
import {
  AutoTrainFocus,
  GRAVITY_TIERS,
  MAX_GRAVITY_MULTIPLIER,
  MAX_TRAINING_ACTIVITY_LOG,
  TRAINING_GEAR,
  WEIGHT_MILESTONES_LBS,
  computeDojoAutoCycleReward,
  computeGravityStrainRisk,
  computePlayerMaxHp,
  formatDurationClock,
  formatPowerNumber,
  getActiveKaiPlanet,
  getEffectiveChamberClothing,
  getEffectiveGravityConfig,
  getGravityAcclimationPct,
  getLiftCapacityLbs,
  getNextSequentialGravityTier,
  getRaceById,
  getSaiyanTrainingModifiers,
} from '../data/gameData';
import { getActiveGalaxyPlanet } from '../data/galaxyPlanets';
import { hasCapsuleTech } from '../data/mentorsData';
import { getActiveAllyBonuses } from '../data/enhancementsData';
import {
  ActiveTab,
  AllyId,
  CapsuleTechId,
  FusionModeId,
  KiTechniqueId,
  LivingMentorId,
  PlayerProgress,
  PotentialUpgradeId,
  RestMethod,
  TrainingActivityCategory,
  TrainingActivityEntry,
  TrainingSpeed,
  WarriorTrainingPose,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { TrainingDashboard } from './TrainingDashboard';
import { DojoNewFeatures } from './DojoNewFeatures';
import { DojoMentorFusionLab } from './DojoMentorFusionLab';
import { DojoEnhancements } from './DojoEnhancements';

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
  nowMs: number;
  trainingMode: 'MANUAL' | 'AUTO';
  autoTrainingActive: boolean;
  autoTrainingFocus: AutoTrainFocus;
  trainingSpeed: TrainingSpeed;
  autoRestMode: RestMethod;
  autoSleepLowStamina: boolean;
  isAutoSleeping: boolean;
  autoTrainStats: {
    cycles: number;
    totalPowerGained: number;
    statusText: string;
  };
  chamberYieldPreview: {
    powerGain: number;
    statGainEach: number;
    masteryGain: number;
    staminaCost: number;
    zeniCost: number;
  };
  onChangeTrainingMode: (mode: 'MANUAL' | 'AUTO') => void;
  onToggleAutoTraining: () => void;
  onChangeAutoFocus: (focus: AutoTrainFocus) => void;
  onChangeTrainingSpeed: (speed: TrainingSpeed) => void;
  onChangeAutoRestMode: (mode: RestMethod) => void;
  onToggleAutoSleepLowStamina: () => void;
  onCompleteDrill: (reward: DrillRewardPayload) => void;
  onSelectGravity: (gravityId: string) => void;
  onSetCustomGravity: (multiplier: number) => void;
  onBuyGravity: (gravityId: string) => void;
  onBuyGear: (gearId: string) => void;
  onRestRecover: (method?: RestMethod) => void;
  onUseSenzu: () => void;
  onBuySenzu: () => void;
  onLearnTechnique: (techId: KiTechniqueId) => void;
  onUpgradeTechnique: (techId: KiTechniqueId) => void;
  onToggleEquipTechnique: (techId: KiTechniqueId) => void;
  onEnterTimeChamber: () => { summary: string };
  onClaimMilestone: (milestoneId: string) => void;
  onUnlockOrSelectMentor: (mentorId: LivingMentorId) => void;
  onSparWithMentor: () => { summary: string };
  onActivateFusion: (mode: FusionModeId) => { summary: string };
  onBuyCapsuleTech: (techId: CapsuleTechId) => void;
  onUnlockOrSelectAlly: (allyId: AllyId) => void;
  onPlantOrHarvestSenzu: () => void;
  onUpgradeSenzuGarden: () => void;
  onUpgradePotential: (upgradeId: PotentialUpgradeId) => void;
  onClaimBounty: (bountyId: string) => void;
  onRefreshBounties: () => void;
  onNavigateTab?: (tab: ActiveTab) => void;
  onTrainingVisualAction?: (
    pose: WarriorTrainingPose,
    label: string,
    durationMs?: number,
    weightLbs?: number
  ) => void;
  onUpdateChamberClothing?: (updater: (prev: PlayerProgress) => Partial<PlayerProgress>) => void;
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
  nowMs,
  trainingMode,
  autoTrainingActive,
  autoTrainingFocus,
  trainingSpeed,
  autoRestMode,
  autoSleepLowStamina,
  isAutoSleeping,
  autoTrainStats,
  chamberYieldPreview,
  onChangeTrainingMode,
  onToggleAutoTraining,
  onChangeAutoFocus,
  onChangeTrainingSpeed,
  onChangeAutoRestMode,
  onToggleAutoSleepLowStamina,
  onCompleteDrill,
  onSelectGravity,
  onSetCustomGravity,
  onBuyGravity,
  onBuyGear,
  onRestRecover,
  onUseSenzu,
  onBuySenzu,
  onLearnTechnique,
  onUpgradeTechnique,
  onToggleEquipTechnique,
  onEnterTimeChamber,
  onClaimMilestone,
  onUnlockOrSelectMentor,
  onSparWithMentor,
  onActivateFusion,
  onBuyCapsuleTech,
  onUnlockOrSelectAlly,
  onPlantOrHarvestSenzu,
  onUpgradeSenzuGarden,
  onUpgradePotential,
  onClaimBounty,
  onRefreshBounties,
  onNavigateTab,
  onTrainingVisualAction,
  onUpdateChamberClothing,
}) => {
  const race = getRaceById(player.raceId);
  const activeGravity = getEffectiveGravityConfig(player);
  const activeGalaxyPlanet = getActiveGalaxyPlanet(player);
  const activeKaiPlanet = getActiveKaiPlanet(player);
  const saiyanTraining = getSaiyanTrainingModifiers(player);
  const allyMods = getActiveAllyBonuses(player);
  const saiyanGainMult = saiyanTraining.gainMultiplier;
  const speedPaceMult = trainingSpeed === 'FAST' ? 1.45 : trainingSpeed === 'SLOW' ? 0.7 : 1.0;
  const speedDurationScale = trainingSpeed === 'FAST' ? 0.65 : trainingSpeed === 'SLOW' ? 1.3 : 1.0;
  const dojoCycleSecLabel =
    trainingSpeed === 'FAST' ? '1.5s' : trainingSpeed === 'SLOW' ? '6.5s' : '4.0s';
  const majinStaminaFactor = player.raceId === 'majin' ? 0.85 : 1;
  const effectiveStaminaCost = Math.max(
    1,
    Math.round(
      activeGravity.staminaCost *
        majinStaminaFactor *
        saiyanTraining.staminaCostMultiplier *
        allyMods.staminaCostMultiplier
    )
  );
  const autoCyclePreview = computeDojoAutoCycleReward(player, autoTrainingFocus);
  const nextGravityTier = getNextSequentialGravityTier(player);
  const maxGravityAcclimationPct = getGravityAcclimationPct(player, activeGravity.maxUnlocked);
  const manualStrain = computeGravityStrainRisk(
    player,
    activeGravity.multiplier,
    Math.max(0, player.stamina - effectiveStaminaCost)
  );
  const autoStrain = computeGravityStrainRisk(
    player,
    activeGravity.multiplier,
    Math.max(0, player.stamina - autoCyclePreview.staminaCost)
  );

  const gearMultiplier = player.ownedGearIds.reduce((acc, gearId) => {
    const item = TRAINING_GEAR.find((g) => g.id === gearId);
    return acc + (item ? item.gainMultiplierBonus : 0);
  }, 1);

  const [selectedDrill, setSelectedDrill] = useState<DrillId>('STRIKE_TIMING');
  const [drillRunning, setDrillRunning] = useState(false);
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const [restingMode, setRestingMode] = useState<RestMethod | null>(null);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [wardrobeEra, setWardrobeEra] = useState<'ALL' | DragonBallOutfitEra>('ALL');
  const restTimerRef = useRef<number | null>(null);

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

  const isDead = Boolean(player.isDead);
  const canAffordStamina = player.hasGodhood || player.hasImmortality || player.stamina >= effectiveStaminaCost;
  const canStartGravityDrill = !isDead && canAffordStamina;
  const blockedStartLabel = isDead
    ? 'Locked While Dead — Revive First'
    : 'Low Stamina — Sleep or Meditate';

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
    if (restTimerRef.current !== null) {
      window.clearTimeout(restTimerRef.current);
      restTimerRef.current = null;
    }
  }, []);

  const startKiMasteryDrill = () => {
    if (isDead || !canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    const drillSec = Number((8.5 * speedDurationScale).toFixed(1));
    setDrillRunning(true);
    setKiMasteryTimeLeft(drillSec);
    setKiMasteryScore(0);
    kiMasteryScoreRef.current = 0;
    setActiveKiNode(Math.floor(Math.random() * 4));
    onTrainingVisualAction?.('KI_CHARGE', 'Training · Ki Mastery Rhythm', Math.round(drillSec * 1000) + 500);

    kiMasteryNodeTimerRef.current = window.setInterval(() => {
      setActiveKiNode(Math.floor(Math.random() * 4));
    }, Math.round(700 / speedPaceMult));

    const startTime = performance.now();
    kiMasteryTimerRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000;
      const remaining = Math.max(0, drillSec - elapsed);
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
            (65 + Math.min(12, hits) * 7.5) *
              activeGravity.gainBoost *
              gearMultiplier *
              formBoost *
              saiyanGainMult
          )
        );
        const kiGain = Math.max(
          1,
          Math.round(
            (2 + hits * 0.45) *
              Math.sqrt(activeGravity.multiplier) *
              saiyanGainMult
          )
        );
        const zeniGain = Math.round(
          75 * Math.sqrt(activeGravity.gainBoost) * (1 + hits * 0.06)
        );
        const summary = `Ki Mastery Rhythm Complete (${hits} hits): +${formatPowerNumber(powerGain)} Power Level · +${kiGain} Ki Control · +${zeniGain} Zeni`;
        setLastSummary(summary);
        onCompleteDrill({
          powerGain,
          strengthGain: Math.max(1, Math.round(1 * saiyanGainMult)),
          kiGain,
          speedGain: Math.max(1, Math.round(1 * saiyanGainMult)),
          enduranceGain: Math.max(1, Math.round(1 * saiyanGainMult)),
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
    if (isDead) {
      stopAllLoops();
      setDrillRunning(false);
      setIsCharging(false);
      setActiveKiNode(null);
    }
  }, [isDead, stopAllLoops]);

  useEffect(() => {
    return () => stopAllLoops();
  }, [stopAllLoops]);

  const computeBaseYield = useCallback(
    (qualityMultiplier: number) => {
      const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.15;
      const rawPL = Math.max(
        10,
        Math.round(
          78 *
            activeGravity.gainBoost *
            gearMultiplier *
            qualityMultiplier *
            formBoost *
            saiyanGainMult
        )
      );
      return rawPL;
    },
    [
      activeGravity.gainBoost,
      gearMultiplier,
      player.activeFormId,
      race.baseFormId,
      saiyanGainMult,
    ]
  );

  // ----- Drill 1: Strike Timing -----
  const startStrikeDrill = () => {
    if (isDead || !canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    setStrikeHits(0);
    setStrikeAttempts(0);
    setStrikePerfects(0);
    setCursorPos(12);
    dirRef.current = 1;
    setStrikeFeedback('Strike inside the golden center zone (Spacebar or Click)!');
    onTrainingVisualAction?.('STRIKE', 'Training · Gravity Strike Spar', 9000);
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      setCursorPos((prev) => {
        const speed = (115 + activeGravity.multiplier * 0.1) * speedPaceMult;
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
            saiyanGainMult
        )
      );
      const zeniGain = Math.round(
        55 * Math.sqrt(activeGravity.gainBoost) * (1 + nextHits * 0.08)
      );
      const summary = `Gravity Spar Complete: +${formatPowerNumber(powerGain)} Power Level · +${strengthGain} Strength · +${zeniGain} Zeni`;
      setLastSummary(summary);
      onCompleteDrill({
        powerGain,
        strengthGain,
        kiGain: Math.max(1, Math.round(1 * saiyanGainMult)),
        speedGain: Math.max(1, Math.round(1 * saiyanGainMult)),
        enduranceGain: Math.max(1, Math.round(1 * saiyanGainMult)),
        zeniGain,
        zenkaiGain: 6 + (isCrit ? 3 : 0),
        staminaCost: effectiveStaminaCost,
        summaryText: summary,
      });
    }
  }, [
    activeGravity.gainBoost,
    activeGravity.multiplier,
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
    if (isDead || !canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    setKiLevel(0);
    setKiRound(0);
    setKiTotalScore(0);
    setIsCharging(false);
    setKiFeedback('Hold the Charge button and release between 74% and 89%!');
    onTrainingVisualAction?.('KI_CHARGE', 'Training · Charging Ki Surge', 9000);
  };

  const beginKiHold = () => {
    if (!drillRunning || selectedDrill !== 'KI_CHARGE' || isCharging) return;
    onTrainingVisualAction?.('KI_CHARGE', 'Charging Kamehameha / Ki Surge', 6000);
    setIsCharging(true);
    setKiLevel(4);
    chargeIntervalRef.current = window.setInterval(() => {
      setKiLevel((prev) => {
        const next = prev + 2.4 * speedPaceMult;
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
            saiyanGainMult
        )
      );
      const zeniGain = Math.round(
        60 * Math.sqrt(activeGravity.gainBoost) * (1 + nextScore * 0.06)
      );
      const summary = `Ki Surge Complete: +${formatPowerNumber(powerGain)} Power Level · +${kiGain} Ki Control · +${zeniGain} Zeni`;
      setLastSummary(summary);
      onCompleteDrill({
        powerGain,
        strengthGain: Math.max(1, Math.round(1 * saiyanGainMult)),
        kiGain,
        speedGain: Math.max(1, Math.round(1 * saiyanGainMult)),
        enduranceGain: Math.max(1, Math.round(1 * saiyanGainMult)),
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
    if (isDead || !canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    const drillSec = Number((7.5 * speedDurationScale).toFixed(1));
    setDrillRunning(true);
    setReflexTimeLeft(drillSec);
    setReflexScore(0);
    reflexScoreRef.current = 0;
    setReflexTargets(spawnTargets());
    onTrainingVisualAction?.('STRIKE', 'Training · Shadow Sparring', Math.round(drillSec * 1000) + 500);

    reflexRelocateRef.current = window.setInterval(() => {
      setReflexTargets(spawnTargets());
    }, Math.round(1450 / speedPaceMult));

    const startTime = performance.now();
    reflexTimerRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000;
      const remaining = Math.max(0, drillSec - elapsed);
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
              saiyanGainMult
          )
        );
        const zeniGain = Math.round(
          70 * Math.sqrt(activeGravity.gainBoost) * (1 + hits * 0.08)
        );
        const summary = `Shadow Spar Complete (${hits} orbs): +${formatPowerNumber(powerGain)} Power Level · +${speedGain} Speed · +${zeniGain} Zeni`;
        setLastSummary(summary);
        onCompleteDrill({
          powerGain,
          strengthGain: Math.max(1, Math.round(1 * saiyanGainMult)),
          kiGain: Math.max(1, Math.round(1 * saiyanGainMult)),
          speedGain,
          enduranceGain: Math.max(1, Math.round(1 * saiyanGainMult)),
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

  const handleRest = (method: RestMethod) => {
    if (restingMode !== null) return;
    soundEngine.playClick();
    setRestingMode(method);
    const hasPod = hasCapsuleTech(player, 'med_pod');
    const durationMs =
      method === 'SLEEP'
        ? hasPod
          ? 2100
          : 2800
        : hasPod
        ? 1750
        : 2300;
    onTrainingVisualAction?.(
      method === 'SLEEP' ? 'SLEEP' : 'MEDITATE',
      method === 'SLEEP' ? 'Sleeping · Deep Rest' : 'Meditating · Ki Rest',
      durationMs + 400
    );
    restTimerRef.current = window.setTimeout(() => {
      restTimerRef.current = null;
      setRestingMode(null);
      onRestRecover(method);
      soundEngine.playVictory();
      setLastSummary(
        method === 'SLEEP'
          ? `Deep Sleep Rest Complete: Stamina restored to ${player.maxStamina}/${player.maxStamina} · +1 Endurance${player.raceId === 'saiyan' ? ' · +6% Zenkai Surge' : ''}`
          : `Meditation Rest Complete: Stamina restored to ${player.maxStamina}/${player.maxStamina} · +2 Ki Control · +6 Form Mastery XP`
      );
    }, durationMs);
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
    if (isDead || !canAffordStamina || weightTooHeavy) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    repHeightRef.current = 10;
    setRepHeight(10);
    setRepsCompleted(0);
    repsRef.current = 0;
    setLiftFeedback(`Hefting ${selectedWeightLbs.toLocaleString()} lbs — tap Pump Lift (or Spacebar) to lockout!`);
    onTrainingVisualAction?.(
      'WEIGHTS',
      `Training · Lifting ${selectedWeightLbs.toLocaleString()} lbs`,
      12000,
      selectedWeightLbs
    );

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
        const weightScale = Math.min(2.6, Math.pow(selectedWeightLbs / 25, 0.25));
        const formBoost = player.activeFormId === race.baseFormId ? 1 : 1.15;
        const powerGain = Math.max(
          14,
          Math.round(
            (115 + weightScale * 40) *
              activeGravity.gainBoost *
              gearMultiplier *
              formBoost *
              saiyanGainMult
          )
        );
        const strengthGain = Math.max(
          1,
          Math.round(
            (2 + Math.log10(selectedWeightLbs) * 2.8) *
              Math.sqrt(activeGravity.multiplier) *
              saiyanGainMult
          )
        );
        const enduranceGain = Math.max(
          1,
          Math.round(
            (1.5 + Math.log10(selectedWeightLbs) * 1.9) *
              Math.sqrt(activeGravity.multiplier) *
              saiyanGainMult
          )
        );
        const zeniGain = Math.round(
          (60 + weightScale * 22) * Math.sqrt(activeGravity.gainBoost)
        );
        const summary = `Lifted ${selectedWeightLbs.toLocaleString()} lbs (8 reps): +${formatPowerNumber(
          powerGain
        )} Power Level · +${strengthGain} Strength · +${enduranceGain} Endurance`;
        setLastSummary(summary);
        setLiftFeedback(`Set complete! ${selectedWeightLbs.toLocaleString()} lbs mastered.`);
        onCompleteDrill({
          powerGain,
          strengthGain,
          kiGain: 0,
          speedGain: Math.max(1, Math.round(1 * saiyanGainMult)),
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
    if (isDead || !canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    const drillSec = Number((8.0 * speedDurationScale).toFixed(1));
    setDrillRunning(true);
    setSpeedTimeLeft(drillSec);
    setSpeedHits(0);
    speedScoreRef.current = 0;
    setSpeedTargets(spawnSpeedTargets());
    onTrainingVisualAction?.('SPEED', 'Training · Afterimage Dash', Math.round(drillSec * 1000) + 500);

    speedRelocateRef.current = window.setInterval(() => {
      setSpeedTargets(spawnSpeedTargets());
    }, Math.round(1300 / speedPaceMult));

    const startTime = performance.now();
    speedTimerRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000;
      const remaining = Math.max(0, drillSec - elapsed);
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
            (65 + Math.min(12, hits) * 7.5) *
              activeGravity.gainBoost *
              gearMultiplier *
              formBoost *
              saiyanGainMult
          )
        );
        const speedGain = Math.max(
          1,
          Math.round(
            (1.5 + hits * 0.4) *
              Math.sqrt(activeGravity.multiplier) *
              saiyanGainMult
          )
        );
        const zeniGain = Math.round(
          68 * Math.sqrt(activeGravity.gainBoost) * (1 + hits * 0.06)
        );
        const summary = `Speed Training Complete (${hits} afterimages): +${formatPowerNumber(powerGain)} Power Level · +${speedGain} Speed · +${zeniGain} Zeni`;
        setLastSummary(summary);
        onCompleteDrill({
          powerGain,
          strengthGain: Math.max(1, Math.round(1 * saiyanGainMult)),
          kiGain: Math.max(1, Math.round(1 * saiyanGainMult)),
          speedGain,
          enduranceGain: Math.max(1, Math.round(1 * saiyanGainMult)),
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
    if (isDead || !canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    pushupCountRef.current = 0;
    setPushupCount(0);
    setBodyweightFeedback('Tap Pushup or Spacebar repeatedly to complete 100 reps!');
    onTrainingVisualAction?.('PUSHUPS', 'Training · 100 Gravity Pushups', 14000);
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
        14,
        Math.round(
          165 *
            activeGravity.gainBoost *
            gearMultiplier *
            formBoost *
            saiyanGainMult
        )
      );
      const strengthGain = Math.max(
        1,
        Math.round(5 * Math.sqrt(activeGravity.multiplier) * saiyanGainMult)
      );
      const enduranceGain = Math.max(
        1,
        Math.round(8 * Math.sqrt(activeGravity.multiplier) * saiyanGainMult)
      );
      const zeniGain = Math.round(95 * Math.sqrt(activeGravity.gainBoost));
      const summary = `Completed 100 Pushups: +${formatPowerNumber(powerGain)} Power Level · +${strengthGain} Strength · +${enduranceGain} Endurance`;
      setLastSummary(summary);
      setBodyweightFeedback('100 Pushups set complete! Grueling upper-body conditioning.');
      onCompleteDrill({
        powerGain,
        strengthGain,
        kiGain: 0,
        speedGain: Math.max(1, Math.round(1 * saiyanGainMult)),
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
    if (isDead || !canAffordStamina) return;
    stopAllLoops();
    soundEngine.playClick();
    setDrillRunning(true);
    situpCountRef.current = 0;
    setSitupCount(0);
    setBodyweightFeedback('Tap Situp or Spacebar rapidly to grind out 100 reps!');
    onTrainingVisualAction?.('SITUPS', 'Training · 100 Gravity Situps', 14000);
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
        14,
        Math.round(
          165 *
            activeGravity.gainBoost *
            gearMultiplier *
            formBoost *
            saiyanGainMult
        )
      );
      const kiGain = Math.max(
        1,
        Math.round(5 * Math.sqrt(activeGravity.multiplier) * saiyanGainMult)
      );
      const enduranceGain = Math.max(
        1,
        Math.round(8 * Math.sqrt(activeGravity.multiplier) * saiyanGainMult)
      );
      const zeniGain = Math.round(95 * Math.sqrt(activeGravity.gainBoost));
      const summary = `Completed 100 Situps: +${formatPowerNumber(powerGain)} Power Level · +${kiGain} Ki Control · +${enduranceGain} Endurance`;
      setLastSummary(summary);
      setBodyweightFeedback(`100 Situps set complete! Iron-clad ${race.shortName} core forged.`);
      onCompleteDrill({
        powerGain,
        strengthGain: Math.max(1, Math.round(1 * saiyanGainMult)),
        kiGain,
        speedGain: Math.max(1, Math.round(1 * saiyanGainMult)),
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
    <div className="space-y-5">
      {/* Slim Dojo Section Anchor Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0D1320] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-400 mr-1.5">
            Dojo Sections
          </span>
          {[
            { id: 'dojo-drills', label: 'Gravity Drills' },
            { id: 'dojo-gravity', label: `Gravity (1x–${MAX_GRAVITY_MULTIPLIER}x)` },
            { id: 'dojo-gear', label: 'Capsule Gear' },
            { id: 'dojo-mentors', label: 'Mentors' },
            { id: 'dojo-fusion', label: 'Fusion' },
            { id: 'dojo-capsule-tech', label: 'Capsule Lab' },
            { id: 'dojo-bounties', label: 'Bounties' },
            { id: 'dojo-allies', label: 'Allies' },
            { id: 'dojo-senzu-potential', label: 'Senzu & Core' },
            { id: 'dojo-time-chamber', label: 'Time Chamber' },
            { id: 'dojo-techniques', label: 'Ki Techniques' },
            { id: 'dojo-milestones', label: 'Milestones' },
            { id: 'dojo-dashboard', label: 'Power Trends' },
            { id: 'dojo-activity', label: 'Activity Log' },
          ].map((anchor) => (
            <button
              key={anchor.id}
              type="button"
              onClick={() => scrollToSection(anchor.id)}
              className="rounded-md border border-slate-800 bg-[#070B14] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-amber-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {anchor.label}
            </button>
          ))}
        </div>
        <span className="font-mono-tabular text-[11px] text-slate-400">
          Drills Completed: <strong className="text-slate-200">{player.totalDrillsCompleted.toLocaleString()}</strong>
        </span>
      </div>

      {/* Drill Selection & Active Chamber (Primary Interactive Cockpit Above the Fold) */}
      <section id="dojo-drills" className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#0D1320] p-3.5 sm:p-5 space-y-4 sm:space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-white">
              Gravity Chamber Training
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              <span>{activeGravity.name}</span>
              <span aria-hidden="true"> · </span>
              <span>{activeGravity.gainBoost}x Gravity Yield</span>
              <span aria-hidden="true"> · </span>
              <span>
                Body Used:{' '}
                <strong
                  className={`font-mono-tabular ${
                    activeGravity.acclimationPct >= 100 ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {activeGravity.acclimationPct}%
                </strong>
              </span>
              <span aria-hidden="true"> · </span>
              <span>Cost: {effectiveStaminaCost} Stamina</span>
              <span aria-hidden="true"> · </span>
              <span>Max HP: <strong className="font-mono-tabular text-rose-300">{formatPowerNumber(computePlayerMaxHp(player))}</strong></span>
              <span aria-hidden="true"> · </span>
              <span className={activeGalaxyPlanet.accentText}>
                {activeGalaxyPlanet.name} ({activeGalaxyPlanet.powerMultiplier}x)
              </span>
              <span aria-hidden="true"> · </span>
              <span className={activeKaiPlanet.accentText}>
                {activeKaiPlanet.name}
              </span>
              {saiyanTraining.classMeta && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className={`font-semibold ${saiyanTraining.classMeta.accentText}`}>
                    {saiyanTraining.classMeta.shortLabel}: {saiyanTraining.classMeta.trainingPaceLabel}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleRest('SLEEP')}
              disabled={restingMode !== null}
              title="Rest by sleeping: restores 100% Stamina, +1 Endurance & +6% Zenkai Surge"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                restingMode === 'SLEEP' || isAutoSleeping
                  ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                  : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-sky-400/60 hover:bg-slate-800'
              } disabled:opacity-45`}
            >
              <Moon className="h-3.5 w-3.5 text-sky-300" />
              {isAutoSleeping
                ? `Auto-Sleeping (${Math.round(player.stamina)}/${player.maxStamina})`
                : restingMode === 'SLEEP'
                ? 'Sleeping...'
                : 'Sleep (Rest)'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onToggleAutoSleepLowStamina();
              }}
              title="Automatically sleep to restore stamina whenever stamina drops low (25% or below)"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                autoSleepLowStamina
                  ? 'border-sky-400/60 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                  : 'border-slate-700 bg-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Moon className="h-3.5 w-3.5 text-sky-300" />
              Auto-Sleep Low Stam: {autoSleepLowStamina ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => handleRest('MEDITATE')}
              disabled={restingMode !== null}
              title="Rest by meditating: restores 100% Stamina, +2 Ki Control & +6 Form Mastery XP"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                restingMode === 'MEDITATE'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-amber-400/60 hover:bg-slate-800'
              } disabled:opacity-45`}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {restingMode === 'MEDITATE' ? 'Meditating...' : 'Meditate (Rest)'}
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
            {onUpdateChamberClothing && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setWardrobeOpen((open) => !open);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  wardrobeOpen
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-amber-400/60 hover:bg-slate-800'
                }`}
              >
                <Shirt className="h-3.5 w-3.5 text-amber-300" />
                Chamber Wardrobe
              </button>
            )}
          </div>
        </div>

        {wardrobeOpen && onUpdateChamberClothing && (() => {
          const cloth = getEffectiveChamberClothing(player);
          const togglePiece = (
            key: 'shirt' | 'armor' | 'shortsMode' | 'wristbands' | 'boots' | 'scouter'
          ) => {
            soundEngine.playClick();
            onUpdateChamberClothing((prev) => {
              const curr = getEffectiveChamberClothing(prev);
              const nextVal = !curr[key];
              const updates: Partial<PlayerProgress> = {
                chamberClothing: { ...curr, [key]: nextVal },
              };
              if (key === 'armor' && nextVal && (!prev.saiyanArmorStyle || prev.saiyanArmorStyle === 'none')) {
                updates.saiyanArmorStyle = 'armor_classic';
              }
              if (key === 'wristbands' && nextVal && (!prev.wristbandStyle || prev.wristbandStyle === 'none')) {
                updates.wristbandStyle = 'turtle_bands';
              }
              if (key === 'boots' && nextVal && (!prev.bootStyle || prev.bootStyle === 'none')) {
                updates.bootStyle = 'martial_boots';
              }
              if (key === 'scouter' && nextVal && (!prev.scouterStyle || prev.scouterStyle === 'none')) {
                updates.scouterStyle = 'scouter_classic';
              }
              return updates;
            });
          };
          return (
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">Gravity Chamber Locker</h3>
                  <p className="text-[11px] text-slate-400">
                    Add or remove upper outfit, battle armor, training shorts, wristbands, boots, and scouter.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onUpdateChamberClothing((prev) => ({
                        chamberClothing: {
                          ...getEffectiveChamberClothing(prev),
                          shirt: false,
                          armor: false,
                          shortsMode: true,
                          wristbands: false,
                          boots: false,
                          scouter: false,
                        },
                      }));
                    }}
                    className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:border-rose-400/70 hover:text-white transition-colors"
                  >
                    Remove All (Bare Muscle)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onUpdateChamberClothing((prev) => ({
                        wristbandStyle:
                          prev.wristbandStyle && prev.wristbandStyle !== 'none'
                            ? prev.wristbandStyle
                            : 'turtle_bands',
                        bootStyle:
                          prev.bootStyle && prev.bootStyle !== 'none'
                            ? prev.bootStyle
                            : 'martial_boots',
                        chamberClothing: {
                          ...getEffectiveChamberClothing(prev),
                          shirt: true,
                          armor: Boolean(prev.saiyanArmorStyle && prev.saiyanArmorStyle !== 'none'),
                          shortsMode: false,
                          wristbands: true,
                          boots: true,
                        },
                      }));
                    }}
                    className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors"
                  >
                    Wear Full Outfit
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5">
                {[
                  { key: 'shirt' as const, label: cloth.shirt ? 'Shirt / Gi: On' : 'Shirt / Gi: Off', active: cloth.shirt },
                  { key: 'armor' as const, label: cloth.armor ? 'Armor: On' : 'Armor: Off', active: cloth.armor },
                  { key: 'shortsMode' as const, label: cloth.shortsMode ? 'Training Shorts' : 'Gi Trousers', active: cloth.shortsMode },
                  { key: 'wristbands' as const, label: cloth.wristbands ? 'Wristbands: On' : 'Wristbands: Off', active: cloth.wristbands },
                  { key: 'boots' as const, label: cloth.boots ? 'Boots: On' : 'Barefoot', active: cloth.boots },
                  { key: 'scouter' as const, label: cloth.scouter ? 'Scouter: On' : 'Scouter: Off', active: cloth.scouter },
                ].map((piece) => (
                  <button
                    key={piece.key}
                    type="button"
                    onClick={() => togglePiece(piece.key)}
                    className={`rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors ${
                      piece.active
                        ? 'border-amber-400/70 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    {piece.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-800/80">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-300">
                    DB / DBZ / DBGT / DBS Clothing Wardrobe ({OUTFIT_STYLE_OPTIONS.length} Outfits)
                  </span>
                  <div className="flex flex-wrap items-center gap-1">
                    {(
                      [
                        { id: 'ALL', label: `All (${OUTFIT_STYLE_OPTIONS.length})` },
                        { id: 'DB', label: 'Dragon Ball' },
                        { id: 'DBZ', label: 'DBZ' },
                        { id: 'DBGT', label: 'DBGT' },
                        { id: 'DBS', label: 'DB Super' },
                      ] as Array<{ id: 'ALL' | DragonBallOutfitEra; label: string }>
                    ).map((tab) => {
                      const active = wardrobeEra === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setWardrobeEra(tab.id);
                          }}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-amber-500 text-slate-950'
                              : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600 hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 max-h-56 overflow-y-auto pr-1">
                  {OUTFIT_STYLE_OPTIONS.filter(
                    (opt) => wardrobeEra === 'ALL' || opt.era === wardrobeEra
                  ).map((opt) => {
                    const active = (player.outfitStyle ?? 'turtle_gi') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        title={`${OUTFIT_ERA_LABELS[opt.era]} · ${opt.subtitle}`}
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateChamberClothing((prev) =>
                            buildOutfitSwitchPatch(prev, opt, 'BOTH')
                          );
                        }}
                        className={`flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-left text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-sm border border-white/30 shrink-0"
                          style={{ backgroundColor: opt.defaultPrimary }}
                        />
                        <span className="truncate flex-1">{opt.label}</span>
                        <span className="text-[9px] font-bold text-slate-400 shrink-0">
                          {opt.era}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-800/70">
                  <div className="space-y-1">
                    <label htmlFor="dojo-armor-select" className="block text-[11px] font-semibold text-slate-400">
                      Battle Armor Style
                    </label>
                    <select
                      id="dojo-armor-select"
                      value={cloth.armor ? (player.saiyanArmorStyle ?? 'armor_classic') : 'none'}
                      onChange={(e) => {
                        soundEngine.playClick();
                        const val = e.target.value;
                        const arm = SAIYAN_ARMOR_STYLE_OPTIONS.find((a) => a.id === val);
                        onUpdateChamberClothing((prev) => ({
                          saiyanArmorStyle: val,
                          saiyanArmorColor:
                            val === 'none' ? prev.saiyanArmorColor : arm?.defaultColor ?? prev.saiyanArmorColor,
                          chamberClothing: {
                            ...getEffectiveChamberClothing(prev),
                            armor: val !== 'none',
                          },
                        }));
                      }}
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 focus:outline-none"
                    >
                      {SAIYAN_ARMOR_STYLE_OPTIONS.map((arm) => (
                        <option key={arm.id} value={arm.id}>
                          {arm.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="dojo-wristband-select" className="block text-[11px] font-semibold text-slate-400">
                      Wristbands / Gloves
                    </label>
                    <select
                      id="dojo-wristband-select"
                      value={cloth.wristbands ? (player.wristbandStyle ?? 'turtle_bands') : 'none'}
                      onChange={(e) => {
                        soundEngine.playClick();
                        const val = e.target.value;
                        const wb = WRISTBAND_STYLE_OPTIONS.find((w) => w.id === val);
                        onUpdateChamberClothing((prev) => ({
                          wristbandStyle: val,
                          wristbandColor:
                            val === 'none' ? prev.wristbandColor : wb?.defaultColor ?? prev.wristbandColor,
                          chamberClothing: {
                            ...getEffectiveChamberClothing(prev),
                            wristbands: val !== 'none',
                          },
                        }));
                      }}
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 focus:outline-none"
                    >
                      {WRISTBAND_STYLE_OPTIONS.map((wb) => (
                        <option key={wb.id} value={wb.id}>
                          {wb.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="dojo-boot-select" className="block text-[11px] font-semibold text-slate-400">
                      Boots / Footwear
                    </label>
                    <select
                      id="dojo-boot-select"
                      value={cloth.boots ? (player.bootStyle ?? 'martial_boots') : 'none'}
                      onChange={(e) => {
                        soundEngine.playClick();
                        const val = e.target.value;
                        const bo = BOOT_STYLE_OPTIONS.find((b) => b.id === val);
                        onUpdateChamberClothing((prev) => ({
                          bootStyle: val,
                          bootColor:
                            val === 'none' ? prev.bootColor : bo?.defaultColor ?? prev.bootColor,
                          chamberClothing: {
                            ...getEffectiveChamberClothing(prev),
                            boots: val !== 'none',
                          },
                        }));
                      }}
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 focus:outline-none"
                    >
                      {BOOT_STYLE_OPTIONS.map((bo) => (
                        <option key={bo.id} value={bo.id}>
                          {bo.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {isDead && (() => {
          const reviveRemainSec =
            player.yemmaVerdict === 'OTHERWORLD' && player.afterlifeEndsAt
              ? Math.max(0, Math.ceil((player.afterlifeEndsAt - nowMs) / 1000))
              : 0;
          const deadMsg =
            player.yemmaVerdict === 'HFIL'
              ? 'You were condemned to HFIL. Gather all 7 Dragon Balls (Earth, Namek, or Super) to wish yourself back to life before re-entering the Gravity Chamber.'
              : player.yemmaVerdict === 'PENDING'
              ? 'Your soul is awaiting King Yemma’s judgment at the Check-In Station. Visit Afterlife or use the Dragon Balls to revive before training in the Gravity Chamber.'
              : reviveRemainSec > 0
              ? `You are currently an Otherworld Spirit (${formatDurationClock(reviveRemainSec)} until auto-revival). Train in Afterlife & Kais or use the Dragon Balls to revive before using the Gravity Chamber.`
              : 'You are currently dead in Otherworld. Revive in Afterlife or with the Dragon Balls before training in the Gravity Chamber.';
          return (
            <div className="rounded-lg border border-rose-500/60 bg-rose-950/45 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 max-w-2xl">
                <Lock className="h-5 w-5 text-rose-300 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-rose-200">
                    Gravity Chamber Locked — Warrior Deceased
                  </p>
                  <p className="text-xs text-rose-100/90 leading-relaxed">{deadMsg}</p>
                </div>
              </div>
              {onNavigateTab && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onNavigateTab('OTHERWORLD');
                    }}
                    className="rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/30 transition-colors whitespace-nowrap"
                  >
                    Go to Afterlife &amp; Kais
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onNavigateTab('DRAGON_BALLS');
                    }}
                    className="rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                  >
                    Revive with Dragon Balls
                  </button>
                </div>
              )}
            </div>
          );
        })()}

        {!isDead && (trainingMode === 'MANUAL' ? manualStrain.deathRiskPct > 0 : autoStrain.deathRiskPct > 0) && (
          <div
            className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs ${
              (trainingMode === 'MANUAL' ? manualStrain.riskLevel : autoStrain.riskLevel) === 'CRITICAL'
                ? 'border-rose-500/60 bg-rose-950/50 text-rose-200'
                : 'border-amber-500/50 bg-amber-950/40 text-amber-200'
            }`}
          >
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
            <div>
              <span className="font-bold">
                Gravity Strain Warning ({trainingMode === 'MANUAL' ? manualStrain.deathRiskPct : autoStrain.deathRiskPct}% Collapse Risk):
              </span>{' '}
              <span>{trainingMode === 'MANUAL' ? manualStrain.reason : autoStrain.reason}</span>{' '}
              <span className="text-slate-300">
                Training while unacclimated or exhausted can kill your warrior and send you to King Yemma!
              </span>
            </div>
          </div>
        )}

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

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-md border border-slate-800 bg-[#070B14] p-0.5">
              <span className="text-[11px] font-semibold text-slate-400 px-2">Speed:</span>
              {(
                [
                  { id: 'SLOW', label: 'Slow' },
                  { id: 'MEDIUM', label: 'Medium' },
                  { id: 'FAST', label: 'Fast' },
                ] as Array<{ id: TrainingSpeed; label: string }>
              ).map((spd) => (
                <button
                  key={spd.id}
                  type="button"
                  disabled={drillRunning}
                  onClick={() => {
                    soundEngine.playClick();
                    onChangeTrainingSpeed(spd.id);
                  }}
                  className={`rounded px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                    trainingSpeed === spd.id
                      ? spd.id === 'FAST'
                        ? 'bg-rose-500 text-white'
                        : spd.id === 'MEDIUM'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  } disabled:opacity-50`}
                >
                  {spd.label}
                </button>
              ))}
            </div>

            <span className="text-[11px] text-slate-400 px-1">
              {trainingMode === 'AUTO'
                ? autoTrainingActive
                  ? `Auto-Chamber (${dojoCycleSecLabel}) · Auto-Rest: ${autoRestMode === 'SLEEP' ? 'Sleep' : 'Meditate'}`
                  : `Auto-Chamber Paused (${trainingSpeed})`
                : `Interactive Drills (${trainingSpeed} Pace)`}
            </span>
          </div>
        </div>

        {trainingMode === 'AUTO' ? (
          <div className="rounded-lg border border-emerald-500/35 bg-[#070B14] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg text-white">Automatic Gravity Chamber Loop</h3>
                <p className="text-xs text-slate-400">
                  Trains every {dojoCycleSecLabel} ({trainingSpeed.toLowerCase()} speed) using your selected {activeGravity.multiplier}x Gravity &amp; Gear, and automatically rests ({autoRestMode === 'SLEEP' ? 'Sleep' : 'Meditate'}) when stamina dips.
                </p>
              </div>
              <button
                type="button"
                disabled={isDead}
                onClick={() => {
                  soundEngine.playClick();
                  onToggleAutoTraining();
                }}
                className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  isDead
                    ? 'border border-slate-700 bg-slate-800/80 text-slate-400 cursor-not-allowed'
                    : autoTrainingActive
                    ? 'border border-rose-500/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                }`}
              >
                {isDead ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : autoTrainingActive ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                {isDead
                  ? 'Locked Until Revived'
                  : autoTrainingActive
                  ? 'Pause Auto Training'
                  : 'Start Auto Training'}
              </button>
            </div>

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

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-3">
              <span className="text-xs font-semibold text-slate-300">Auto-Rest Method (Low Stamina)</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onChangeAutoRestMode('MEDITATE');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    autoRestMode === 'MEDITATE'
                      ? 'bg-amber-500 text-slate-950'
                      : 'border border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Meditate (+Ki &amp; Mastery)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onChangeAutoRestMode('SLEEP');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    autoRestMode === 'SLEEP'
                      ? 'bg-sky-500 text-slate-950'
                      : 'border border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Sleep (+Endurance &amp; Zenkai)
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Yield Per Cycle ({dojoCycleSecLabel})</p>
                <p className="font-mono-tabular text-sm font-bold text-amber-300 mt-0.5">
                  +{formatPowerNumber(autoCyclePreview.powerGain)} PL · {autoCyclePreview.staminaCost} Stamina
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Body Acclimation ({activeGravity.multiplier}x)</p>
                <p
                  className={`font-mono-tabular text-sm font-bold mt-0.5 ${
                    activeGravity.acclimationPct >= 100 ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {activeGravity.acclimationPct}%{autoStrain.deathRiskPct > 0 ? ` · ${autoStrain.deathRiskPct}% Risk` : ' · Safe'}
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
        <div className="rounded-lg border border-slate-800 bg-[#070B14] p-5">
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
                    disabled={!canStartGravityDrill}
                    onClick={startStrikeDrill}
                    className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                  >
                    {canStartGravityDrill ? 'Start Drill' : blockedStartLabel}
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
                    disabled={!canStartGravityDrill}
                    onClick={startKiDrill}
                    className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                  >
                    {canStartGravityDrill ? 'Start Drill' : blockedStartLabel}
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
                      disabled={!canStartGravityDrill}
                      onClick={startReflexDrill}
                      className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                    >
                      {canStartGravityDrill ? 'Start Drill' : blockedStartLabel}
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

              <div className="relative h-48 sm:h-56 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900/90 flex flex-col items-center justify-center p-3 sm:p-4">
                {!drillRunning ? (
                  <div className="flex flex-col items-center justify-center gap-3 text-center">
                    <p className="text-xs text-slate-400">
                      Rhythm-based Ki Pulse training grants massive Ki Control stat bonuses.
                    </p>
                    <button
                      type="button"
                      disabled={!canStartGravityDrill}
                      onClick={startKiMasteryDrill}
                      className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                    >
                      {canStartGravityDrill ? 'Start Ki Mastery Drill' : blockedStartLabel}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full max-w-md h-full items-center justify-items-center">
                    {[0, 1, 2, 3].map((nodeIdx) => {
                      const isActive = activeKiNode === nodeIdx;
                      return (
                        <button
                          key={nodeIdx}
                          type="button"
                          onClick={() => hitKiNode(nodeIdx)}
                          className={`h-16 w-16 sm:h-20 sm:w-20 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 font-display text-xs sm:text-sm font-bold ${
                            isActive
                              ? 'border-sky-400 bg-sky-500/30 text-sky-200 shadow-[0_0_24px_rgba(56,189,248,0.8)] scale-105'
                              : 'border-slate-700 bg-slate-800/80 text-slate-400 hover:border-slate-600'
                          }`}
                        >
                          <Zap className={`h-6 w-6 ${isActive ? 'text-sky-300' : 'text-slate-500'}`} />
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
                    disabled={!canStartGravityDrill || weightTooHeavy}
                    onClick={startWeightLifting}
                    className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                  >
                    {isDead
                      ? blockedStartLabel
                      : !canAffordStamina
                      ? 'Low Stamina — Sleep or Meditate'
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
                    disabled={!canStartGravityDrill}
                    onClick={startPushupDrill}
                    className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                  >
                    {canStartGravityDrill ? 'Start Pushups Set (100 Reps)' : blockedStartLabel}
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
                    disabled={!canStartGravityDrill}
                    onClick={startSitupDrill}
                    className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                  >
                    {canStartGravityDrill ? 'Start Situps Set (100 Reps)' : blockedStartLabel}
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
                      disabled={!canStartGravityDrill}
                      onClick={startSpeedDrill}
                      className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                    >
                      {canStartGravityDrill ? 'Start Speed Training' : blockedStartLabel}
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

      {/* Gravity Rooms & Capsule Corp Gear */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Gravity Selector */}
        <section id="dojo-gravity" className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
          <div>
            <h3 className="font-display text-xl tracking-wide text-white">
              Gravity Training (1x – {MAX_GRAVITY_MULTIPLIER}x)
            </h3>
            <p className="text-xs text-slate-400">
              Train step-by-step (5x → 6x → 7x ... up to 100x, then 200x → 400x → 600x → 800x). Reach 100% body acclimation at your current gravity before moving higher, and watch your stamina to avoid fatal collapse.
            </p>
          </div>

          {/* 1x to 800x Precision Dial */}
          <div className="rounded-lg border border-amber-500/30 bg-[#070B14] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-xs text-slate-400">Active Gravity:</span>
                <span className="font-mono-tabular text-lg font-bold text-amber-300">
                  {activeGravity.multiplier}x
                </span>
                <span className="text-[11px] text-slate-400">
                  (Unlocked: {activeGravity.maxUnlocked}x / {MAX_GRAVITY_MULTIPLIER}x)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isDead || activeGravity.multiplier <= 1}
                  onClick={() => {
                    soundEngine.playClick();
                    onSetCustomGravity(activeGravity.multiplier - 1);
                  }}
                  className="rounded border border-slate-700 bg-slate-800 px-2 py-1 font-mono-tabular text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40 whitespace-nowrap"
                >
                  -1x
                </button>
                <button
                  type="button"
                  disabled={isDead || activeGravity.multiplier >= activeGravity.maxUnlocked}
                  onClick={() => {
                    soundEngine.playClick();
                    onSetCustomGravity(activeGravity.multiplier + 1);
                  }}
                  className="rounded border border-slate-700 bg-slate-800 px-2 py-1 font-mono-tabular text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40 whitespace-nowrap"
                >
                  +1x
                </button>
                <span className="font-mono-tabular text-xs text-emerald-300 ml-1">
                  {activeGravity.gainBoost}x Yield · {activeGravity.staminaCost} Stam
                </span>
              </div>
            </div>

            <input
              type="range"
              min={1}
              max={MAX_GRAVITY_MULTIPLIER}
              disabled={isDead}
              value={activeGravity.multiplier}
              onChange={(e) => onSetCustomGravity(Number(e.target.value))}
              aria-label={`Gravity multiplier from 1x to ${MAX_GRAVITY_MULTIPLIER}x`}
              className="w-full accent-amber-500 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            />

            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 5, 10, 25, 50, 75, 100, 200, 400, 600, 800].map((gVal) => {
                const locked = isDead || gVal > activeGravity.maxUnlocked;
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
                    className={`rounded-md border px-2 py-1 font-mono-tabular text-[11px] font-semibold transition-colors whitespace-nowrap ${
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

          {/* Body Acclimation & Collapse Risk Status */}
          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-200">
                Body Acclimation at {activeGravity.multiplier}x Gravity
              </span>
              <span
                className={`font-mono-tabular font-bold ${
                  activeGravity.acclimationPct >= 100 ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {activeGravity.acclimationPct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                className={`h-full transition-all duration-300 ${
                  activeGravity.acclimationPct >= 100 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${activeGravity.acclimationPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <span className="text-slate-400">{manualStrain.reason}</span>
              <span
                className={`rounded px-2 py-0.5 font-mono-tabular text-[11px] font-bold whitespace-nowrap ${
                  manualStrain.deathRiskPct <= 0
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : manualStrain.riskLevel === 'CRITICAL'
                    ? 'bg-rose-500/20 text-rose-200 border border-rose-500/50'
                    : 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                }`}
              >
                {manualStrain.deathRiskPct <= 0
                  ? '0% Collapse Risk'
                  : `${manualStrain.riskLevel}: ${manualStrain.deathRiskPct}% Fatal Risk`}
              </span>
            </div>
          </div>

          {/* Next Sequential Gravity Step Card */}
          {nextGravityTier ? (
            <div className="rounded-lg border border-sky-500/35 bg-sky-950/20 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Next Step: {nextGravityTier.multiplier}x Gravity
                  </p>
                  <p className="text-xs text-slate-400">
                    {nextGravityTier.gainBoost}x Yield · {nextGravityTier.staminaCost} Stamina · Sequential Progression Only
                  </p>
                </div>
                <button
                  type="button"
                  disabled={
                    isDead ||
                    maxGravityAcclimationPct < 100 ||
                    player.basePowerLevel < nextGravityTier.requiredBasePL ||
                    player.zeni < nextGravityTier.costZeni
                  }
                  onClick={() => {
                    soundEngine.playTransform();
                    onBuyGravity(nextGravityTier.id);
                  }}
                  className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 disabled:border disabled:border-slate-700 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                >
                  {isDead
                    ? 'Locked Until Revived'
                    : `Advance to ${nextGravityTier.multiplier}x (${nextGravityTier.costZeni.toLocaleString()} Z)`}
                </button>
              </div>

              <div className="grid gap-2 sm:grid-cols-3 text-xs">
                <div className="rounded border border-slate-800 bg-[#070B14] px-2.5 py-1.5">
                  <p className="text-slate-400">Body Used ({activeGravity.maxUnlocked}x)</p>
                  <p
                    className={`font-mono-tabular font-semibold ${
                      maxGravityAcclimationPct >= 100 ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {maxGravityAcclimationPct}% / 100%
                  </p>
                </div>
                <div className="rounded border border-slate-800 bg-[#070B14] px-2.5 py-1.5">
                  <p className="text-slate-400">Base PL Req</p>
                  <p
                    className={`font-mono-tabular font-semibold ${
                      player.basePowerLevel >= nextGravityTier.requiredBasePL
                        ? 'text-emerald-400'
                        : 'text-rose-300'
                    }`}
                  >
                    {formatPowerNumber(nextGravityTier.requiredBasePL)}
                  </p>
                </div>
                <div className="rounded border border-slate-800 bg-[#070B14] px-2.5 py-1.5">
                  <p className="text-slate-400">Calibration Cost</p>
                  <p
                    className={`font-mono-tabular font-semibold ${
                      player.zeni >= nextGravityTier.costZeni ? 'text-emerald-400' : 'text-rose-300'
                    }`}
                  >
                    {nextGravityTier.costZeni.toLocaleString()} Zeni
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200 font-medium">
              Maximum {MAX_GRAVITY_MULTIPLIER}x Gravity Chamber unlocked! Complete sessions at {MAX_GRAVITY_MULTIPLIER}x until your body reaches 100% acclimation.
            </div>
          )}

          {/* Unlocked Chambers Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">
                Unlocked Gravity Sets (1x – {activeGravity.maxUnlocked}x)
              </span>
              <span className="text-slate-400">Click any set to calibrate</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5 max-h-48 overflow-y-auto pr-1">
              {GRAVITY_TIERS.filter((tier) => player.unlockedGravityIds.includes(tier.id)).map((tier) => {
                const active = activeGravity.multiplier === tier.multiplier;
                const acclPct = getGravityAcclimationPct(player, tier.multiplier);
                return (
                  <button
                    key={tier.id}
                    type="button"
                    disabled={isDead}
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectGravity(tier.id);
                    }}
                    className={`rounded-md border px-2 py-1.5 text-left transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-500 text-slate-950'
                        : 'border-slate-800 bg-[#070B14] text-slate-200 hover:border-slate-600'
                    } disabled:opacity-45 disabled:cursor-not-allowed`}
                  >
                    <div className="font-mono-tabular text-xs font-bold leading-tight">
                      {tier.multiplier}x
                    </div>
                    <div
                      className={`font-mono-tabular text-[10px] leading-tight ${
                        active
                          ? 'text-slate-900 font-semibold'
                          : acclPct >= 100
                          ? 'text-emerald-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {acclPct}%
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Training Gear & Clothes */}
        <section id="dojo-gear" className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-3">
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
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070B14] p-3"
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
      </div>

      <DojoMentorFusionLab
        player={player}
        nowMs={nowMs}
        onUnlockOrSelectMentor={onUnlockOrSelectMentor}
        onSparWithMentor={onSparWithMentor}
        onActivateFusion={onActivateFusion}
        onBuyCapsuleTech={onBuyCapsuleTech}
      />

      <DojoEnhancements
        player={player}
        nowMs={nowMs}
        onUnlockOrSelectAlly={onUnlockOrSelectAlly}
        onPlantOrHarvestSenzu={onPlantOrHarvestSenzu}
        onUpgradeSenzuGarden={onUpgradeSenzuGarden}
        onUpgradePotential={onUpgradePotential}
        onClaimBounty={onClaimBounty}
        onRefreshBounties={onRefreshBounties}
      />

      <DojoNewFeatures
        player={player}
        nowMs={nowMs}
        chamberYieldPreview={chamberYieldPreview}
        onLearnTechnique={onLearnTechnique}
        onUpgradeTechnique={onUpgradeTechnique}
        onToggleEquipTechnique={onToggleEquipTechnique}
        onEnterTimeChamber={onEnterTimeChamber}
        onClaimMilestone={onClaimMilestone}
      />

      {/* Power Growth Trends & Activity Log */}
      <div id="dojo-dashboard" className="scroll-mt-24">
        <TrainingDashboard player={player} />
      </div>

      <DojoActivityLog entries={(player.trainingActivityLog ?? []).slice(0, MAX_TRAINING_ACTIVITY_LOG)} />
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
  REALM: {
    label: 'Cosmos & Realm',
    accentClass: 'text-sky-300',
    iconBgClass: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
    Icon: Compass,
  },
  BATTLE: {
    label: 'Combat & Tournament',
    accentClass: 'text-rose-300',
    iconBgClass: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
    Icon: Swords,
  },
  WISH: {
    label: 'Dragon Wish',
    accentClass: 'text-emerald-300',
    iconBgClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    Icon: Sparkles,
  },
  TECHNIQUE: {
    label: 'Ki Technique',
    accentClass: 'text-sky-300',
    iconBgClass: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
    Icon: Zap,
  },
  CHAMBER: {
    label: 'Time Chamber',
    accentClass: 'text-cyan-300',
    iconBgClass: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400',
    Icon: Sparkles,
  },
  MENTOR: {
    label: 'Mentor Spar',
    accentClass: 'text-amber-300',
    iconBgClass: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    Icon: Award,
  },
  FUSION: {
    label: 'Fusion Surge',
    accentClass: 'text-fuchsia-300',
    iconBgClass: 'border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-400',
    Icon: Zap,
  },
  SPACE: {
    label: 'Starship Flight',
    accentClass: 'text-sky-300',
    iconBgClass: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
    Icon: Compass,
  },
  ALLY: {
    label: 'Z-Fighter Ally',
    accentClass: 'text-sky-300',
    iconBgClass: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
    Icon: Swords,
  },
  BOUNTY: {
    label: 'Warrior Bounty',
    accentClass: 'text-emerald-300',
    iconBgClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    Icon: Award,
  },
};

const DojoActivityLog: React.FC<{ entries: TrainingActivityEntry[] }> = ({ entries }) => {
  return (
    <section
      id="dojo-activity"
      aria-label="Training Dojo Activity Log"
      className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-3"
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
        <div className="rounded-lg border border-dashed border-slate-800 bg-[#070B14] px-4 py-5 text-center">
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
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2.5"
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

