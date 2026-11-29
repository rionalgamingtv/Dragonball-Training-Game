import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, Lock, Shield, Sparkles, Swords, Wind, Zap } from 'lucide-react';
import {
  AFTERLIFE_DURATION_MS,
  computeAfterlifeTickRates,
  computePlayerMaxHp,
  formatDurationClock,
  formatPowerNumber,
  getEffectiveGravityConfig,
  getEffectiveStats,
  getRaceById,
  getSaiyanTrainingModifiers,
} from '../data/gameData';
import {
  OTHERWORLD_KAI_MASTERS,
  getKaiRankForXp,
  getOtherworldKaiMaster,
  sanitizeOtherworldTraining,
} from '../data/otherworldTrainingData';
import { KaiPlanetId, OtherworldKaiMasterId, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';
import { AfterlifeMapPanel } from './AfterlifeMapPanel';

export interface OtherworldSpiritDrillPayload {
  masterId: OtherworldKaiMasterId;
  powerGain: number;
  strengthGain: number;
  kiGain: number;
  speedGain: number;
  enduranceGain: number;
  spiritXpGain: number;
  masteryXpGain: number;
  staminaCost: number;
  summaryText: string;
}

interface OtherworldTrainingViewProps {
  player: PlayerProgress;
  afterlifeSecondsLeft: number;
  onSelectMaster: (masterId: OtherworldKaiMasterId) => void;
  onCompleteSpiritDrill: (payload: OtherworldSpiritDrillPayload) => void;
  onToggleAfterlifeAutoTraining: () => void;
  onSelectKaiPlanet: (planetId: KaiPlanetId) => void;
  onUnlockKaiPlanet: (planetId: KaiPlanetId) => void;
  onTrainAfterlifeLocation: (nodeId: string) => string | void;
  onRestRecover: () => void;
  onUseSenzu: () => void;
  onGoToSagaBattles: () => void;
  onGoToDragonBalls: () => void;
  onGoToOtherworldTournament: () => void;
}

interface SpiritTarget {
  id: number;
  x: number;
  y: number;
}

export const OtherworldTrainingView: React.FC<OtherworldTrainingViewProps> = ({
  player,
  afterlifeSecondsLeft,
  onSelectMaster,
  onCompleteSpiritDrill,
  onToggleAfterlifeAutoTraining,
  onSelectKaiPlanet,
  onUnlockKaiPlanet,
  onTrainAfterlifeLocation,
  onRestRecover,
  onUseSenzu,
  onGoToSagaBattles,
  onGoToDragonBalls,
  onGoToOtherworldTournament,
}) => {
  const owState = sanitizeOtherworldTraining(player.otherworldTraining);
  const activeMaster = getOtherworldKaiMaster(owState.activeMasterId);
  const effectiveStats = getEffectiveStats(player);
  const spirit = effectiveStats.spirit;
  const race = getRaceById(player.raceId);
  const activeGravity = getEffectiveGravityConfig(player);
  const saiyanTraining = getSaiyanTrainingModifiers(player);
  const saiyanGainMult = saiyanTraining.gainMultiplier;
  const autoRates = computeAfterlifeTickRates(player);
  const autoSession = player.afterlifeTraining;
  const autoEnabled = autoSession?.enabled ?? true;

  const isDead = Boolean(player.isDead);
  const staminaCost = Math.max(
    1,
    Math.round(activeMaster.trialStaminaCost * saiyanTraining.staminaCostMultiplier)
  );
  const canAffordStamina = player.stamina >= staminaCost;

  const [trialRunning, setTrialRunning] = useState(false);
  const [meditating, setMeditating] = useState(false);
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const trialSectionRef = useRef<HTMLDivElement | null>(null);

  // South Kai Trial: 40-Ton Spirit Cuffs (6 lockouts)
  const [cuffHeight, setCuffHeight] = useState(0);
  const [cuffReps, setCuffReps] = useState(0);
  const [cuffFeedback, setCuffFeedback] = useState(
    'Pump the 40-Ton Spirit Cuffs to 100% across 6 reps (Click or Spacebar).'
  );
  const cuffHeightRef = useRef(0);
  const cuffRepsRef = useRef(0);
  const cuffTimerRef = useRef<number | null>(null);

  // East Kai Trial: Celestial Sky Sprint (6.5s target dash)
  const [sprintTimeLeft, setSprintTimeLeft] = useState(6.5);
  const [sprintHits, setSprintHits] = useState(0);
  const [sprintTargets, setSprintTargets] = useState<SpiritTarget[]>([]);
  const sprintHitsRef = useRef(0);
  const sprintTimerRef = useRef<number | null>(null);
  const sprintMoveRef = useRef<number | null>(null);

  // West Kai Trial: Twin-Flame Ki Resonance (4 rounds, sweet spot 68%-90%)
  const [kiMeter, setKiMeter] = useState(0);
  const [kiHolding, setKiHolding] = useState(false);
  const [kiRound, setKiRound] = useState(0);
  const [kiScore, setKiScore] = useState(0);
  const [kiFeedback, setKiFeedback] = useState(
    'Hold Spirit Charge and release inside 68%–90% Resonance across 4 rounds.'
  );
  const kiTimerRef = useRef<number | null>(null);

  // Grand Kai Trial: Summit Halo Enlightenment (6.5s 4-node rhythm)
  const [haloTimeLeft, setHaloTimeLeft] = useState(6.5);
  const [haloHits, setHaloHits] = useState(0);
  const [activeHaloNode, setActiveHaloNode] = useState<number | null>(null);
  const haloHitsRef = useRef(0);
  const haloTimerRef = useRef<number | null>(null);
  const haloNodeTimerRef = useRef<number | null>(null);

  const stopAllTrials = useCallback(() => {
    if (cuffTimerRef.current !== null) {
      window.clearInterval(cuffTimerRef.current);
      cuffTimerRef.current = null;
    }
    if (sprintTimerRef.current !== null) {
      window.clearInterval(sprintTimerRef.current);
      sprintTimerRef.current = null;
    }
    if (sprintMoveRef.current !== null) {
      window.clearInterval(sprintMoveRef.current);
      sprintMoveRef.current = null;
    }
    if (kiTimerRef.current !== null) {
      window.clearInterval(kiTimerRef.current);
      kiTimerRef.current = null;
    }
    if (haloTimerRef.current !== null) {
      window.clearInterval(haloTimerRef.current);
      haloTimerRef.current = null;
    }
    if (haloNodeTimerRef.current !== null) {
      window.clearInterval(haloNodeTimerRef.current);
      haloNodeTimerRef.current = null;
    }
    setTrialRunning(false);
    setKiHolding(false);
    setActiveHaloNode(null);
    setSprintTargets([]);
  }, []);

  useEffect(() => {
    return () => stopAllTrials();
  }, [stopAllTrials]);

  useEffect(() => {
    stopAllTrials();
  }, [owState.activeMasterId, isDead, stopAllTrials]);

  const scalePowerReward = useCallback(
    (quality: number) => {
      const gravityFactor = Math.max(1, Math.sqrt(activeGravity.gainBoost));
      const baseScale = Math.max(220, Math.round(player.basePowerLevel * 0.008));
      return Math.max(20, Math.round(baseScale * gravityFactor * quality * saiyanGainMult));
    },
    [activeGravity.gainBoost, player.basePowerLevel, saiyanGainMult]
  );

  // ----- South Kai Trial -----
  const startSouthTrial = () => {
    if (!isDead || !canAffordStamina) return;
    stopAllTrials();
    soundEngine.playClick();
    setTrialRunning(true);
    cuffHeightRef.current = 12;
    cuffRepsRef.current = 0;
    setCuffHeight(12);
    setCuffReps(0);
    setCuffFeedback('Hefting 40-Ton Spirit Cuffs — tap Lift (or Spacebar) rapidly!');

    cuffTimerRef.current = window.setInterval(() => {
      const next = Math.max(0, cuffHeightRef.current - 2.0);
      cuffHeightRef.current = next;
      setCuffHeight(next);
    }, 45);
  };

  const pumpSouthCuff = useCallback(() => {
    if (!trialRunning || owState.activeMasterId !== 'south_kai') return;
    const next = cuffHeightRef.current + 17;
    if (next >= 100) {
      const nextReps = cuffRepsRef.current + 1;
      cuffRepsRef.current = nextReps;
      setCuffReps(nextReps);
      soundEngine.playStrike(true);

      if (nextReps >= 6) {
        stopAllTrials();
        cuffHeightRef.current = 100;
        setCuffHeight(100);
        const gravScale = Math.max(1, Math.sqrt(activeGravity.multiplier));
        const powerGain = scalePowerReward(1.25);
        const strengthGain = Math.max(1, Math.round(6 * gravScale * saiyanGainMult));
        const enduranceGain = Math.max(1, Math.round(3 * gravScale * saiyanGainMult));
        const spiritXpGain = 36;
        const summary = `South Kai Trial Complete: +${formatPowerNumber(powerGain)} PL · +${strengthGain} Strength · +${enduranceGain} Endurance · +${spiritXpGain} Spirit XP`;
        setLastSummary(summary);
        setCuffFeedback('6/6 Spirit Cuff Reps Mastered! Iron Spirit Might surges.');
        onCompleteSpiritDrill({
          masterId: 'south_kai',
          powerGain,
          strengthGain,
          kiGain: 1,
          speedGain: 1,
          enduranceGain,
          spiritXpGain,
          masteryXpGain: 6,
          staminaCost,
          summaryText: summary,
        });
        return;
      }

      cuffHeightRef.current = 10;
      setCuffHeight(10);
      setCuffFeedback(`Rep ${nextReps} / 6 locked out! Keep pushing!`);
      return;
    }

    soundEngine.playStrike(false);
    cuffHeightRef.current = next;
    setCuffHeight(next);
  }, [
    activeGravity.multiplier,
    onCompleteSpiritDrill,
    owState.activeMasterId,
    saiyanGainMult,
    scalePowerReward,
    staminaCost,
    stopAllTrials,
    trialRunning,
  ]);

  useEffect(() => {
    if (!trialRunning || owState.activeMasterId !== 'south_kai') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        pumpSouthCuff();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pumpSouthCuff, owState.activeMasterId, trialRunning]);

  // ----- East Kai Trial -----
  const spawnSprintTargets = (): SpiritTarget[] => [
    { id: Math.random(), x: 14 + Math.random() * 72, y: 18 + Math.random() * 64 },
    { id: Math.random(), x: 14 + Math.random() * 72, y: 18 + Math.random() * 64 },
    { id: Math.random(), x: 14 + Math.random() * 72, y: 18 + Math.random() * 64 },
  ];

  const startEastTrial = () => {
    if (!isDead || !canAffordStamina) return;
    stopAllTrials();
    soundEngine.playClick();
    setTrialRunning(true);
    setSprintTimeLeft(6.5);
    setSprintHits(0);
    sprintHitsRef.current = 0;
    setSprintTargets(spawnSprintTargets());

    sprintMoveRef.current = window.setInterval(() => {
      setSprintTargets(spawnSprintTargets());
    }, 1250);

    const startTime = performance.now();
    sprintTimerRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000;
      const remaining = Math.max(0, 6.5 - elapsed);
      setSprintTimeLeft(remaining);
      if (remaining <= 0) {
        stopAllTrials();
        const hits = sprintHitsRef.current;
        const gravScale = Math.max(1, Math.sqrt(activeGravity.multiplier));
        const powerGain = scalePowerReward(0.95 + hits * 0.06);
        const speedGain = Math.max(1, Math.round((3 + hits * 0.5) * gravScale * saiyanGainMult));
        const spiritXpGain = 26 + Math.min(20, hits * 2);
        const summary = `East Kai Sky Sprint (${hits} rings): +${formatPowerNumber(powerGain)} PL · +${speedGain} Speed · +${spiritXpGain} Spirit XP`;
        setLastSummary(summary);
        onCompleteSpiritDrill({
          masterId: 'east_kai',
          powerGain,
          strengthGain: 1,
          kiGain: 1,
          speedGain,
          enduranceGain: 1,
          spiritXpGain,
          masteryXpGain: 6,
          staminaCost,
          summaryText: summary,
        });
      }
    }, 50);
  };

  const hitSprintTarget = (id: number) => {
    if (!trialRunning || owState.activeMasterId !== 'east_kai') return;
    soundEngine.playStrike(true);
    sprintHitsRef.current += 1;
    setSprintHits(sprintHitsRef.current);
    setSprintTargets((prev) => [
      ...prev.filter((t) => t.id !== id),
      { id: Math.random(), x: 14 + Math.random() * 72, y: 18 + Math.random() * 64 },
    ]);
  };

  // ----- West Kai Trial -----
  const startWestTrial = () => {
    if (!isDead || !canAffordStamina) return;
    stopAllTrials();
    soundEngine.playClick();
    setTrialRunning(true);
    setKiMeter(0);
    setKiRound(0);
    setKiScore(0);
    setKiHolding(false);
    setKiFeedback('Hold Spirit Charge and release inside 68%–90% Resonance!');
  };

  const beginWestHold = () => {
    if (!trialRunning || owState.activeMasterId !== 'west_kai' || kiHolding) return;
    setKiHolding(true);
    setKiMeter(4);
    kiTimerRef.current = window.setInterval(() => {
      setKiMeter((prev) => Math.min(100, prev + 2.7));
    }, 32);
  };

  const releaseWestHold = () => {
    if (!kiHolding) return;
    setKiHolding(false);
    if (kiTimerRef.current !== null) {
      window.clearInterval(kiTimerRef.current);
      kiTimerRef.current = null;
    }

    let pts = 1;
    if (kiMeter >= 68 && kiMeter <= 90) {
      pts = 3;
      soundEngine.playKiBlast();
      setKiFeedback(`Peak Spirit Resonance at ${Math.round(kiMeter)}%! (+3 Flow)`);
    } else if (kiMeter >= 48 && kiMeter < 68) {
      pts = 2;
      soundEngine.playStrike(false);
      setKiFeedback(`Steady Focus at ${Math.round(kiMeter)}%. (+2 Flow)`);
    } else if (kiMeter > 90) {
      pts = 0;
      soundEngine.playDefeat();
      setKiFeedback('Overcharged past 90%! (+0 Flow)');
    } else {
      soundEngine.playClick();
      setKiFeedback('Undercharged — hold slightly longer.');
    }

    const nextRound = kiRound + 1;
    const nextScore = kiScore + pts;
    setKiRound(nextRound);
    setKiScore(nextScore);

    if (nextRound >= 4) {
      stopAllTrials();
      const gravScale = Math.max(1, Math.sqrt(activeGravity.multiplier));
      const powerGain = scalePowerReward(0.95 + nextScore * 0.06);
      const kiGain = Math.max(1, Math.round((3 + nextScore * 0.45) * gravScale * saiyanGainMult));
      const spiritXpGain = 24 + nextScore * 2;
      const summary = `West Kai Spirit Flow (${nextScore}/12 Flow): +${formatPowerNumber(powerGain)} PL · +${kiGain} Ki Control · +12 Mastery XP · +${spiritXpGain} Spirit XP`;
      setLastSummary(summary);
      onCompleteSpiritDrill({
        masterId: 'west_kai',
        powerGain,
        strengthGain: 1,
        kiGain,
        speedGain: 1,
        enduranceGain: 1,
        spiritXpGain,
        masteryXpGain: 12,
        staminaCost,
        summaryText: summary,
      });
    }
  };

  // ----- Grand Kai Trial -----
  const startGrandTrial = () => {
    if (!isDead || !canAffordStamina) return;
    stopAllTrials();
    soundEngine.playClick();
    setTrialRunning(true);
    setHaloTimeLeft(6.5);
    setHaloHits(0);
    haloHitsRef.current = 0;
    setActiveHaloNode(Math.floor(Math.random() * 4));

    haloNodeTimerRef.current = window.setInterval(() => {
      setActiveHaloNode(Math.floor(Math.random() * 4));
    }, 680);

    const startTime = performance.now();
    haloTimerRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000;
      const remaining = Math.max(0, 6.5 - elapsed);
      setHaloTimeLeft(remaining);
      if (remaining <= 0) {
        stopAllTrials();
        const hits = haloHitsRef.current;
        const gravScale = Math.max(1, Math.sqrt(activeGravity.multiplier));
        const powerGain = scalePowerReward(1.2 + hits * 0.07);
        const enduranceGain = Math.max(1, Math.round((3 + hits * 0.45) * gravScale * saiyanGainMult));
        const allOther = Math.max(1, Math.round((1.5 + hits * 0.2) * gravScale * saiyanGainMult));
        const spiritXpGain = 28 + Math.min(22, hits * 2);
        const summary = `Grand Kai Halo Spar (${hits} harmonies): +${formatPowerNumber(powerGain)} PL · +${enduranceGain} Endurance · +${allOther} All Stats · +${spiritXpGain} Spirit XP`;
        setLastSummary(summary);
        onCompleteSpiritDrill({
          masterId: 'grand_kai',
          powerGain,
          strengthGain: allOther,
          kiGain: allOther,
          speedGain: allOther,
          enduranceGain,
          spiritXpGain,
          masteryXpGain: 10,
          staminaCost,
          summaryText: summary,
        });
      }
    }, 50);
  };

  const hitGrandNode = (idx: number) => {
    if (!trialRunning || owState.activeMasterId !== 'grand_kai') return;
    if (activeHaloNode === idx) {
      soundEngine.playStrike(true);
      haloHitsRef.current += 1;
      setHaloHits(haloHitsRef.current);
      setActiveHaloNode(Math.floor(Math.random() * 4));
    } else {
      soundEngine.playStrike(false);
    }
  };

  const handleSpiritMeditate = () => {
    if (meditating || player.stamina >= player.maxStamina) return;
    soundEngine.playClick();
    setMeditating(true);
    window.setTimeout(() => {
      setMeditating(false);
      onRestRecover();
      soundEngine.playVictory();
    }, 1500);
  };

  const totalAfterlifeSecs = Math.round(AFTERLIFE_DURATION_MS / 1000);
  const afterlifePct = isDead
    ? Math.max(0, Math.min(100, ((totalAfterlifeSecs - afterlifeSecondsLeft) / totalAfterlifeSecs) * 100))
    : 0;

  return (
    <div className="space-y-6">
      {/* Header & Afterlife Spirit Status */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className={isDead ? 'font-semibold text-amber-300' : 'font-semibold text-slate-300'}>
                {isDead ? 'Afterlife Halo Active' : 'Mortal Body (Alive on Earth)'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Four Quadrant Kais &amp; Grand Kai</span>
              <span aria-hidden="true">·</span>
              <span>Max HP: <strong className="font-mono-tabular text-rose-300">{formatPowerNumber(computePlayerMaxHp(player))}</strong></span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl tracking-wide text-white [text-wrap:balance]">
              Otherworld Spirit Training
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              {isDead
                ? 'Your spirit stands before Grand Kai, South Kai, East Kai, and West Kai. Train directly with each Kai while dead to permanently unlock unique Spirit-Based Stat Multipliers—with an extra Halo Resonance bonus while in the Afterlife.'
                : 'Spirit Training with Grand Kai, South Kai, East Kai, and West Kai can only be conducted while your spirit is in the Afterlife. Any Spirit Multipliers you have already unlocked stay active permanently on Earth.'}
            </p>
          </div>

          {isDead ? (
            <div className="rounded-lg border border-amber-500/40 bg-[#0B101B] px-4 py-3 text-center shrink-0">
              <p className="text-[11px] font-medium text-slate-400">Afterlife Remaining</p>
              <p className="font-mono-tabular text-xl font-bold text-amber-400 flex items-center justify-center gap-1.5 mt-0.5">
                <Clock className="h-4 w-4" />
                {formatDurationClock(afterlifeSecondsLeft)}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onGoToSagaBattles();
              }}
              className="rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Challenge Saga Rivals
            </button>
          )}
        </div>

        {/* Alive Lock Banner OR Afterlife Progress Strip */}
        {!isDead ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-700 bg-[#0B101B] p-4">
            <div className="flex items-start gap-3">
              <Lock className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-white">
                  Afterlife Required to Train with the Four Kais
                </p>
                <p className="text-xs text-slate-400">
                  Fall in battle against a stronger Saga opponent to enter the 1-hour Afterlife and train your spirit under Grand Kai, South Kai, East Kai, and West Kai.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-400">
                <span>
                  Training under <strong className={activeMaster.accentText}>{activeMaster.name}</strong>
                  {player.afterlifeFallenTo
                    ? ` · ${player.deathCause === 'NATURAL' ? 'Cause' : 'Fallen to'}: ${player.afterlifeFallenTo}`
                    : ''}
                </span>
                <span className="font-mono-tabular text-amber-300">{Math.round(afterlifePct)}% to Revival</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${afterlifePct}%` }}
                />
              </div>
            </div>

            {player.deathCause === 'NATURAL' ? (
              <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                Natural Death: Your spirit can only be restored to life after the full 1-hour Afterlife countdown completes.
              </div>
            ) : (
              player.dragonBallsCollected.length >= 7 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                  <span>You hold all 7 Earth Dragon Balls and can wish back to life whenever you are done training.</span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onGoToDragonBalls();
                    }}
                    className="rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap shrink-0"
                  >
                    Open Dragon Balls
                  </button>
                </div>
              )
            )}
          </div>
        )}

        {/* Active Spirit Multipliers Summary Strip */}
        <div className="space-y-2 border-t border-slate-800/80 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-200">
              Unlocked Spirit-Based Stat Multipliers {spirit.haloBonusActive ? '(+Halo Resonance Active)' : '(Permanent)'}
            </h3>
            <span className="text-[11px] text-slate-400">
              {spirit.haloBonusActive
                ? 'Dead Halo Bonus: +0.10x Stat & +0.08x Power on unlocked Kai tiers'
                : 'Applies to Base Stats, Max HP, Combat Power & Battles'}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Swords className="h-3.5 w-3.5 text-amber-400" />
                  Spirit Strength
                </span>
                <span className="font-mono-tabular font-bold text-amber-300">
                  {spirit.strengthMult.toFixed(2)}x
                </span>
              </div>
              <p className="font-mono-tabular text-sm font-bold text-white mt-1">
                {effectiveStats.strength.toLocaleString()} Eff. STR
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {spirit.strikeDamageMult > 1
                  ? `+${Math.round((spirit.strikeDamageMult - 1) * 100)}% Strike Damage`
                  : 'South Kai · Rank 0'}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Wind className="h-3.5 w-3.5 text-cyan-400" />
                  Spirit Speed
                </span>
                <span className="font-mono-tabular font-bold text-cyan-300">
                  {spirit.speedMult.toFixed(2)}x
                </span>
              </div>
              <p className="font-mono-tabular text-sm font-bold text-white mt-1">
                {effectiveStats.speed.toLocaleString()} Eff. SPD
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {spirit.evadeBonus > 0
                  ? `+${Math.round(spirit.evadeBonus * 100)}% Evade${spirit.critBonus > 0 ? ` · +${Math.round(spirit.critBonus * 100)}% Crit` : ''}`
                  : 'East Kai · Rank 0'}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-emerald-400" />
                  Spirit Ki Control
                </span>
                <span className="font-mono-tabular font-bold text-emerald-300">
                  {spirit.kiMult.toFixed(2)}x
                </span>
              </div>
              <p className="font-mono-tabular text-sm font-bold text-white mt-1">
                {effectiveStats.kiControl.toLocaleString()} Eff. KI
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {spirit.kiDrainMult < 1
                  ? `-${Math.round((1 - spirit.kiDrainMult) * 100)}% Ki Drain${spirit.blastDamageMult > 1 ? ' · +15% Blast' : ''}`
                  : 'West Kai · Rank 0'}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-purple-400" />
                  Spirit Endurance &amp; PL
                </span>
                <span className="font-mono-tabular font-bold text-purple-300">
                  {spirit.enduranceMult.toFixed(2)}x · {spirit.powerMult.toFixed(2)}x
                </span>
              </div>
              <p className="font-mono-tabular text-sm font-bold text-white mt-1">
                {effectiveStats.endurance.toLocaleString()} Eff. END
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {spirit.maxHpMult > 1
                  ? `+${Math.round((spirit.maxHpMult - 1) * 100)}% Max HP · +${Math.round(spirit.spiritRegenPct * 100)}% Regen`
                  : 'Grand Kai · Rank 0'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Afterlife & Kai Realms Map */}
      <AfterlifeMapPanel
        player={player}
        onSelectKaiPlanet={onSelectKaiPlanet}
        onUnlockKaiPlanet={onUnlockKaiPlanet}
        onTrainAfterlifeLocation={onTrainAfterlifeLocation}
        onSelectOtherworldMaster={onSelectMaster}
        onRestRecover={onRestRecover}
        onUseSenzu={onUseSenzu}
        onGoToOtherworldTournament={onGoToOtherworldTournament}
        onFocusMasterTrial={() => {
          window.setTimeout(() => {
            trialSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 60);
        }}
      />

      {/* Four Kai Masters Selection Grid */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl tracking-wide text-white">
              Choose Your Otherworld Kai Master
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Each Kai awards Spirit XP from both active Spirit Trials and automatic 3-second Afterlife training ticks.
            </p>
          </div>
          <span className="text-xs text-slate-400">
            Active Master: <strong className={activeMaster.accentText}>{activeMaster.name}</strong>
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {OTHERWORLD_KAI_MASTERS.map((master) => {
            const prog = owState.masterProgress[master.id];
            const rankInfo = getKaiRankForXp(master.id, prog.xp);
            const isSelected = owState.activeMasterId === master.id;

            return (
              <article
                key={master.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  isSelected
                    ? `${master.borderColor} ${master.badgeBg}`
                    : 'border-slate-800 bg-[#0B101B]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`font-display text-xl tracking-wide ${master.accentText}`}>
                        {master.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {master.quadrantLabel} · {master.spiritMultiplierName}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono-tabular text-xs font-bold text-white">
                        {rankInfo.rank === 0 ? 'Rank 0 / 3' : `Rank ${rankInfo.rank} / 3`}
                      </p>
                      <p className="font-mono-tabular text-[11px] text-slate-400">
                        {prog.xp.toLocaleString()} Spirit XP
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{master.description}</p>

                  {/* Rank Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{rankInfo.rankLabel}</span>
                      <span className="font-mono-tabular">
                        {rankInfo.nextTier
                          ? `${rankInfo.xpToNext} XP to ${rankInfo.nextTier.title}`
                          : 'Mastered'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${rankInfo.progressPct}%`,
                          backgroundColor: master.accentHex,
                        }}
                      />
                    </div>
                  </div>

                  {/* 3 Spirit Multiplier Tiers */}
                  <div className="space-y-1 border-t border-slate-800/80 pt-2.5 text-[11px]">
                    {master.ranks.map((tier) => {
                      const unlocked = rankInfo.rank >= tier.rank;
                      return (
                        <div
                          key={tier.rank}
                          className={`flex items-center justify-between gap-2 ${
                            unlocked ? 'text-emerald-300 font-semibold' : 'text-slate-400'
                          }`}
                        >
                          <span>
                            {unlocked ? 'Unlocked' : `${tier.requiredXp} XP`} · {tier.title}
                          </span>
                          <span className="font-mono-tabular text-right">{tier.bonusLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">
                    Trials Completed: <strong className="font-mono-tabular text-slate-200">{prog.drillsCompleted}</strong>
                  </span>
                  <button
                    type="button"
                    disabled={!isDead || isSelected || trialRunning}
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectMaster(master.id);
                    }}
                    className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      !isDead
                        ? 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                        : isSelected
                        ? 'bg-emerald-500 text-slate-950'
                        : 'border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                    } disabled:opacity-60`}
                  >
                    {!isDead
                      ? 'Afterlife Only'
                      : isSelected
                      ? 'Training Active'
                      : `Train with ${master.name}`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Active Kai Spirit Trial & Afterlife Auto-Training Controls */}
      {isDead && (
        <div ref={trialSectionRef} className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Interactive Kai Spirit Trial */}
          <section className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className={`text-xs font-semibold ${activeMaster.accentText}`}>
                  {activeMaster.name} · {activeMaster.primaryStatLabel}
                </p>
                <h3 className="font-display text-xl tracking-wide text-white mt-0.5">
                  {activeMaster.trialName}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {activeMaster.trialDescription} · Cost: {staminaCost} Stamina
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSpiritMeditate}
                  disabled={meditating || player.stamina >= player.maxStamina}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  {meditating ? 'Recovering...' : 'Spirit Meditate'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playVictory();
                    onUseSenzu();
                  }}
                  disabled={player.senzuBeans <= 0 || player.stamina >= player.maxStamina}
                  className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  Senzu ({player.senzuBeans})
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-4">
              {owState.activeMasterId === 'south_kai' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>{cuffFeedback}</span>
                    <span className="font-mono-tabular text-amber-300">
                      Reps: {cuffReps} / 6
                    </span>
                  </div>
                  <div className="relative h-10 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
                    <div
                      className="h-full bg-amber-500 transition-all duration-75"
                      style={{ width: `${Math.min(100, cuffHeight)}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-between px-4 text-xs font-bold text-white">
                      <span>40-Ton Spirit Cuffs</span>
                      <span className="font-mono-tabular">{Math.round(cuffHeight)}%</span>
                    </div>
                  </div>
                  {!trialRunning ? (
                    <button
                      type="button"
                      disabled={!canAffordStamina}
                      onClick={startSouthTrial}
                      className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 whitespace-nowrap"
                    >
                      {canAffordStamina ? 'Start Spirit Trial' : 'Low Stamina — Spirit Meditate'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={pumpSouthCuff}
                      className="w-full rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 active:scale-[0.99] transition-transform whitespace-nowrap"
                    >
                      Lift Spirit Cuffs (Spacebar)
                    </button>
                  )}
                </div>
              )}

              {owState.activeMasterId === 'east_kai' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Click celestial spirit rings rapidly before they shift.</span>
                    <span className="font-mono-tabular text-cyan-300">
                      Time: {sprintTimeLeft.toFixed(1)}s · Hits: {sprintHits}
                    </span>
                  </div>
                  <div className="relative h-52 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900/90">
                    {!trialRunning ? (
                      <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
                        <p className="text-xs text-slate-400">
                          Builds Speed, Base Power Level, and East Kai Spirit XP.
                        </p>
                        <button
                          type="button"
                          disabled={!canAffordStamina}
                          onClick={startEastTrial}
                          className="rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-45 whitespace-nowrap"
                        >
                          {canAffordStamina ? 'Start Sky Sprint' : 'Low Stamina — Spirit Meditate'}
                        </button>
                      </div>
                    ) : (
                      sprintTargets.map((target) => (
                        <button
                          key={target.id}
                          type="button"
                          onClick={() => hitSprintTarget(target.id)}
                          style={{ left: `${target.x}%`, top: `${target.y}%` }}
                          className="absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cyan-200 bg-cyan-500/80 shadow-[0_0_20px_rgba(34,211,238,0.85)] hover:scale-110 active:scale-95 transition-transform"
                          aria-label="Spirit sky ring"
                        />
                      ))
                    )}
                  </div>
                </div>
              )}

              {owState.activeMasterId === 'west_kai' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>{kiFeedback}</span>
                    <span className="font-mono-tabular text-emerald-300">
                      Round {kiRound} / 4 · Flow {kiScore}
                    </span>
                  </div>
                  <div className="relative h-10 w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
                    <div
                      className="absolute inset-y-0 bg-emerald-500/25 border-x border-emerald-400/70"
                      style={{ left: '68%', width: '22%' }}
                    />
                    <div
                      className="h-full bg-emerald-400 transition-all duration-75"
                      style={{ width: `${Math.min(100, kiMeter)}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-between px-4 text-xs font-bold text-white">
                      <span>Target Resonance: 68% – 90%</span>
                      <span className="font-mono-tabular">{Math.round(kiMeter)}%</span>
                    </div>
                  </div>
                  {!trialRunning ? (
                    <button
                      type="button"
                      disabled={!canAffordStamina}
                      onClick={startWestTrial}
                      className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-45 whitespace-nowrap"
                    >
                      {canAffordStamina ? 'Start Spirit Flow' : 'Low Stamina — Spirit Meditate'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onMouseDown={beginWestHold}
                      onMouseUp={releaseWestHold}
                      onMouseLeave={() => kiHolding && releaseWestHold()}
                      onTouchStart={beginWestHold}
                      onTouchEnd={releaseWestHold}
                      className="w-full rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap select-none"
                    >
                      {kiHolding ? 'Release inside 68%–90%!' : 'Hold to Charge Spirit Ki'}
                    </button>
                  )}
                </div>
              )}

              {owState.activeMasterId === 'grand_kai' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Tap each lit Celestial Halo node to harmonize spirit power.</span>
                    <span className="font-mono-tabular text-purple-300">
                      Time: {haloTimeLeft.toFixed(1)}s · Harmonies: {haloHits}
                    </span>
                  </div>
                  {!trialRunning ? (
                    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-slate-800 bg-slate-900/70 py-8 px-4 text-center">
                      <p className="text-xs text-slate-400">
                        Boosts Endurance, All Attributes, Base PL, and Grand Kai Spirit XP.
                      </p>
                      <button
                        type="button"
                        disabled={!canAffordStamina}
                        onClick={startGrandTrial}
                        className="rounded-lg bg-purple-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-purple-400 disabled:opacity-45 whitespace-nowrap"
                      >
                        {canAffordStamina ? 'Start Halo Spar' : 'Low Stamina — Spirit Meditate'}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {['North Halo', 'South Halo', 'East Halo', 'West Halo'].map((label, idx) => {
                        const lit = activeHaloNode === idx;
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => hitGrandNode(idx)}
                            className={`h-24 rounded-lg border text-xs font-bold transition-all ${
                              lit
                                ? 'border-purple-300 bg-purple-500/35 text-white scale-[1.02]'
                                : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {lastSummary && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                  <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{lastSummary}</span>
                </div>
              )}
            </div>
          </section>

          {/* Afterlife Auto-Training Companion */}
          <section className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-xl tracking-wide text-white">
                  Passive Spirit Training
                </h3>
                <p className="text-xs text-slate-400">
                  Runs every 3s in the Afterlife with {activeMaster.name}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onToggleAfterlifeAutoTraining();
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  autoEnabled
                    ? 'border border-emerald-500/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    : 'border border-slate-700 bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {autoEnabled ? 'Auto-Train On' : 'Resume Auto-Train'}
              </button>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5 space-y-2 text-xs">
              <p className="text-slate-300">
                Tick Rate (3s): <strong className="font-mono-tabular text-amber-300">+{formatPowerNumber(autoRates.powerGain)} PL</strong> ·{' '}
                <strong className="font-mono-tabular text-emerald-300">+{autoRates.spiritXpGain} Spirit XP</strong>
              </p>
              <p className="font-mono-tabular text-[11px] text-slate-400">
                STR +{autoRates.strengthGain} · KI +{autoRates.kiGain} · SPD +{autoRates.speedGain} · END +{autoRates.enduranceGain} · Mastery +{autoRates.masteryGain}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-2.5">
                <p className="text-[11px] text-slate-400">Session PL Gained</p>
                <p className="font-mono-tabular text-sm font-bold text-amber-300">
                  +{formatPowerNumber(autoSession?.powerLevelGained ?? 0)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-2.5">
                <p className="text-[11px] text-slate-400">Session Ticks</p>
                <p className="font-mono-tabular text-sm font-bold text-white">
                  {(autoSession?.ticksCompleted ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-2.5">
                <p className="text-[11px] text-slate-400">Stats Gained</p>
                <p className="font-mono-tabular text-[11px] font-semibold text-slate-200 mt-0.5">
                  STR +{autoSession?.strengthGained ?? 0} · KI +{autoSession?.kiControlGained ?? 0}
                </p>
                <p className="font-mono-tabular text-[11px] font-semibold text-slate-200">
                  SPD +{autoSession?.speedGained ?? 0} · END +{autoSession?.enduranceGained ?? 0}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-2.5">
                <p className="text-[11px] text-slate-400">Revival Bonus</p>
                <p className="text-[11px] font-semibold text-slate-200 mt-0.5">
                  {race.id === 'saiyan'
                    ? '+10% Zenkai Revival PL'
                    : 'Spirit Multipliers Kept'}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
