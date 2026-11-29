import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  Clock,
  RefreshCw,
  Search,
  Shield,
  Shuffle,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import {
  ASSETS,
  KAIOKEN_MULTIPLIERS,
  TOURNAMENT_GAP_YEARS,
  WORLD_TOURNAMENT_MAX_AGE,
  drawRandomTournamentPool,
  computePlayerMaxHp,
  formatPowerNumber,
  getAllTournamentEligibleFighters,
  getCombatModifiers,
  getEffectivePowerLevel,
  getFighterAgeText,
  getFighterCurrentAge,
  getFormById,
  getFormsForRace,
  getMasteryLevel,
  getPlayerAge,
  getRaceById,
  getRaceCombatSkills,
  getTransformationAttemptInfo,
  isKaiokenFormId,
  isSagaFighterInAfterlife,
} from '../data/gameData';
import { ActiveTab, PlayerProgress, SaiyanFormId, TournamentFighter } from '../types/game';
import { soundEngine } from '../utils/sound';
import { BattleLog, CombatLogEntry } from './BattleLog';
import { QuickRouteBar } from './QuickRouteBar';

export interface TournamentCompletionPayload {
  edition: number;
  year: number;
  championName: string;
  playerPlacement: 'Champion' | 'Finalist' | 'Semifinalist' | 'Quarterfinalist';
  finalOpponentName: string;
  prizeZeni: number;
  prizePowerBoost: number;
  winMethod: string;
}

interface WorldTournamentViewProps {
  player: PlayerProgress;
  nextYearSecondsLeft: number;
  onSelectForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onGainFormMastery: (formId: SaiyanFormId, amount: number) => void;
  onRecordDamage: (damage: number) => void;
  onCompleteTournament: (result: TournamentCompletionPayload) => void;
  onGoToTrainingDojo: () => void;
  onGoToSagaBattles: () => void;
  onGoToDragonBalls: () => void;
  onGoToRetire?: () => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

type ScalingMode = 'BALANCED' | 'CANON';
type PoolFilter = 'ALL' | 'SAGA_AND_Z' | 'BUDOKAI';
type TournamentPhase = 'LOBBY' | 'BRACKET' | 'MATCH' | 'SUMMARY';

interface CpuMatchResult {
  fighterA: TournamentFighter;
  fighterB: TournamentFighter;
  winner: TournamentFighter;
  method: 'KO' | 'Ring Out';
}

interface TournamentBracketState {
  edition: number;
  year: number;
  scalingMode: ScalingMode;
  entrants: TournamentFighter[]; // 7 selected rivals; index 0 is player's Quarterfinal rival
  roundIndex: 0 | 1 | 2; // 0 = QF, 1 = SF, 2 = Finals
  playerCarryHp: number;
  playerMaxHp: number;
  qfResults: CpuMatchResult[]; // 3 CPU QF matches (QF2, QF3, QF4)
  sfOpponent: TournamentFighter | null;
  sfOtherResult: CpuMatchResult | null;
  finalOpponent: TournamentFighter | null;
  lastPlayerWinMethod: string;
}

interface ActiveTournamentMatch {
  roundIndex: 0 | 1 | 2;
  roundLabel: string;
  opponent: TournamentFighter;
  scaledPower: number;
  enemyHp: number;
  enemyMaxHp: number;
  enemyAttack: number;
  enemyRingStability: number; // 0..100
  playerHp: number;
  playerMaxHp: number;
  playerKi: number;
  playerMaxKi: number;
  playerRingStability: number; // 0..100
  isGuarding: boolean;
  enemyChargingSpecial: boolean;
  enemyBracing: boolean;
  turnCount: number;
  turnBusy: boolean;
  outcome: 'ACTIVE' | 'WIN_KO' | 'WIN_RING_OUT' | 'LOSS_KO' | 'LOSS_RING_OUT';
  combatLog: CombatLogEntry[];
}

function getOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

function resolveCpuMatch(
  a: TournamentFighter,
  b: TournamentFighter,
  scalingMode: ScalingMode
): CpuMatchResult {
  const scoreA =
    scalingMode === 'CANON'
      ? Math.log10(Math.max(10, a.powerLevel)) * (0.9 + Math.random() * 0.25)
      : (5 + a.difficultyTier * 0.9) * (0.8 + Math.random() * 0.45);
  const scoreB =
    scalingMode === 'CANON'
      ? Math.log10(Math.max(10, b.powerLevel)) * (0.9 + Math.random() * 0.25)
      : (5 + b.difficultyTier * 0.9) * (0.8 + Math.random() * 0.45);
  const winner = scoreA >= scoreB ? a : b;
  const method = Math.random() < 0.35 ? 'Ring Out' : 'KO';
  return { fighterA: a, fighterB: b, winner, method };
}

export const WorldTournamentView: React.FC<WorldTournamentViewProps> = ({
  player,
  nextYearSecondsLeft,
  onSelectForm,
  onSelectKaiokenMultiplier,
  onGainFormMastery,
  onRecordDamage,
  onCompleteTournament,
  onGoToTrainingDojo,
  onGoToSagaBattles,
  onGoToDragonBalls,
  onGoToRetire,
  onNavigateTab,
}) => {
  const [pool, setPool] = useState<TournamentFighter[]>(() =>
    drawRandomTournamentPool(50, player.worldYear, player.sagaFighterTraining)
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [poolFilter, setPoolFilter] = useState<PoolFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [scalingMode, setScalingMode] = useState<ScalingMode>('BALANCED');
  const [phase, setPhase] = useState<TournamentPhase>('LOBBY');
  const [bracket, setBracket] = useState<TournamentBracketState | null>(null);
  const [match, setMatch] = useState<ActiveTournamentMatch | null>(null);
  const [completedSummary, setCompletedSummary] = useState<TournamentCompletionPayload | null>(null);
  const [arenaImgFailed, setArenaImgFailed] = useState(false);

  const enemyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (enemyTimerRef.current !== null) {
        window.clearTimeout(enemyTimerRef.current);
      }
    };
  }, []);

  // Automatically filter out any drawn fighters who aged >= 60 or passed into the Afterlife as worldYear advances
  useEffect(() => {
    setPool((prevPool) => {
      const stillEligible = prevPool.filter((f) => {
        if (isSagaFighterInAfterlife(f, player.worldYear)) return false;
        const age = getFighterCurrentAge(f, player.worldYear);
        return age === null || age < WORLD_TOURNAMENT_MAX_AGE;
      });
      if (stillEligible.length === prevPool.length && prevPool.length === 50) return prevPool;
      const existingIds = new Set(stillEligible.map((f) => f.id));
      const replacement = drawRandomTournamentPool(
        50,
        player.worldYear,
        player.sagaFighterTraining
      ).filter((f) => !existingIds.has(f.id));
      return [...stillEligible, ...replacement].slice(0, 50);
    });
  }, [player.worldYear, player.sagaFighterTraining]);

  const allEligibleCount = useMemo(
    () => getAllTournamentEligibleFighters(player.worldYear, player.sagaFighterTraining).length,
    [player.worldYear, player.sagaFighterTraining]
  );
  const playerAge = getPlayerAge(player);
  const isOverAgeLimit = playerAge >= WORLD_TOURNAMENT_MAX_AGE;
  const effectivePL = getEffectivePowerLevel(player);
  const activeRace = getRaceById(player.raceId);
  const raceSkills = getRaceCombatSkills(player.raceId);
  const raceForms = getFormsForRace(player.raceId);
  const activeForm = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);

  const handleMatchFormShift = (formId: SaiyanFormId) => {
    const res = onSelectForm(formId);
    if (res && match) {
      const entry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: match.turnCount,
        text: res.message,
        type: 'SYSTEM',
      };
      setMatch((prev) =>
        prev ? { ...prev, combatLog: [entry, ...prev.combatLog].slice(0, 10) } : prev
      );
    }
  };

  const isTournamentOpen = player.worldYear >= player.nextTournamentYear;
  const yearsRemaining = Math.max(0, player.nextTournamentYear - player.worldYear);
  const yearsElapsed = Math.max(0, Math.min(TOURNAMENT_GAP_YEARS, TOURNAMENT_GAP_YEARS - yearsRemaining));

  const getScaledFighterStats = (
    fighter: TournamentFighter,
    roundIndex: 0 | 1 | 2,
    mode: ScalingMode
  ): { powerLevel: number; maxHp: number; attackPower: number } => {
    if (mode === 'CANON') {
      return {
        powerLevel: fighter.powerLevel,
        maxHp: fighter.maxHp,
        attackPower: fighter.attackPower,
      };
    }

    const playerHp = computePlayerMaxHp(player);
    const roundMult = roundIndex === 0 ? 0.72 : roundIndex === 1 ? 0.92 : 1.12;
    const tierOffset = 0.9 + Math.min(10, fighter.difficultyTier) * 0.02;
    const scaledPL = Math.max(1200, Math.round(effectivePL * roundMult * tierOffset));
    const hpMult = roundIndex === 0 ? 0.92 : roundIndex === 1 ? 1.2 : 1.48;
    const scaledHp = Math.max(850, Math.round(playerHp * hpMult * (0.92 + fighter.ringPushResist * 0.1)));
    const atkMult = roundIndex === 0 ? 0.16 : roundIndex === 1 ? 0.19 : 0.22;
    const scaledAtk = Math.max(80, Math.round(playerHp * atkMult));

    return {
      powerLevel: scaledPL,
      maxHp: scaledHp,
      attackPower: scaledAtk,
    };
  };

  const computePrizePool = (placement: TournamentCompletionPayload['playerPlacement']) => {
    const basePurse = Math.max(6000, Math.min(2500000, Math.round(Math.sqrt(effectivePL) * 165)));
    const basePLBoost = Math.max(1500, Math.round(player.basePowerLevel * 0.14));

    if (placement === 'Champion') {
      return { prizeZeni: basePurse, prizePowerBoost: basePLBoost };
    }
    if (placement === 'Finalist') {
      return {
        prizeZeni: Math.round(basePurse * 0.45),
        prizePowerBoost: Math.round(basePLBoost * 0.45),
      };
    }
    if (placement === 'Semifinalist') {
      return {
        prizeZeni: Math.round(basePurse * 0.22),
        prizePowerBoost: Math.round(basePLBoost * 0.22),
      };
    }
    return {
      prizeZeni: Math.round(basePurse * 0.1),
      prizePowerBoost: Math.round(basePLBoost * 0.1),
    };
  };

  const handleRerollPool = () => {
    soundEngine.playClick();
    const nextPool = drawRandomTournamentPool(50, player.worldYear, player.sagaFighterTraining);
    setPool(nextPool);
    setSelectedIds((prev) => prev.filter((id) => nextPool.some((f) => f.id === id)));
  };

  const handleToggleSelectFighter = (fighterId: string) => {
    soundEngine.playClick();
    setSelectedIds((prev) => {
      if (prev.includes(fighterId)) {
        return prev.filter((id) => id !== fighterId);
      }
      if (prev.length >= 7) return prev;
      return [...prev, fighterId];
    });
  };

  const handleAutoSelectSeven = () => {
    soundEngine.playClick();
    const existing = selectedIds.filter((id) => pool.some((f) => f.id === id));
    if (existing.length >= 7) return;
    const candidates = pool.filter((f) => !existing.includes(f.id)).map((f) => f.id);
    const needed = 7 - existing.length;
    setSelectedIds([...existing, ...candidates.slice(0, needed)]);
  };

  const handleMakeRoundOneRival = (fighterId: string) => {
    soundEngine.playClick();
    setSelectedIds((prev) => {
      if (!prev.includes(fighterId)) return prev;
      return [fighterId, ...prev.filter((id) => id !== fighterId)];
    });
  };

  const selectedFighters = useMemo(
    () =>
      selectedIds
        .map((id) => pool.find((f) => f.id === id))
        .filter((f): f is TournamentFighter => Boolean(f)),
    [selectedIds, pool]
  );

  const handleStartTournament = () => {
    if (!isTournamentOpen || player.isDead || isOverAgeLimit || selectedFighters.length !== 7) return;
    soundEngine.playTransform();

    // Resolve the 3 non-player Quarterfinal CPU matches immediately so bracket shows live matchups
    const qf2 = resolveCpuMatch(selectedFighters[1], selectedFighters[2], scalingMode);
    const qf3 = resolveCpuMatch(selectedFighters[3], selectedFighters[4], scalingMode);
    const qf4 = resolveCpuMatch(selectedFighters[5], selectedFighters[6], scalingMode);

    const maxHp = computePlayerMaxHp(player);
    setBracket({
      edition: player.tournamentEdition,
      year: player.worldYear,
      scalingMode,
      entrants: selectedFighters,
      roundIndex: 0,
      playerCarryHp: maxHp,
      playerMaxHp: maxHp,
      qfResults: [qf2, qf3, qf4],
      sfOpponent: qf2.winner,
      sfOtherResult: null,
      finalOpponent: null,
      lastPlayerWinMethod: '',
    });
    setPhase('BRACKET');
  };

  const startCurrentRoundMatch = () => {
    if (!bracket || isOverAgeLimit || player.isDead) return;
    const opponent =
      bracket.roundIndex === 0
        ? bracket.entrants[0]
        : bracket.roundIndex === 1
        ? bracket.sfOpponent
        : bracket.finalOpponent;
    if (!opponent) return;

    soundEngine.playTransform();
    const roundLabel =
      bracket.roundIndex === 0
        ? 'Quarterfinals'
        : bracket.roundIndex === 1
        ? 'Semifinals'
        : 'Grand Finals';

    const scaled = getScaledFighterStats(opponent, bracket.roundIndex, bracket.scalingMode);
    const introEntry: CombatLogEntry = {
      id: Math.random().toString(),
      turn: 1,
      text: `Announcer: "${roundLabel} — ${player.warriorName} vs ${opponent.name}! Victory by Knockout or Ring Out!"`,
      type: 'SYSTEM',
    };

    setMatch({
      roundIndex: bracket.roundIndex,
      roundLabel,
      opponent,
      scaledPower: scaled.powerLevel,
      enemyHp: scaled.maxHp,
      enemyMaxHp: scaled.maxHp,
      enemyAttack: scaled.attackPower,
      enemyRingStability: 100,
      playerHp: bracket.playerCarryHp,
      playerMaxHp: bracket.playerMaxHp,
      playerKi: player.maxKi,
      playerMaxKi: player.maxKi,
      playerRingStability: 100,
      isGuarding: false,
      enemyChargingSpecial: false,
      enemyBracing: false,
      turnCount: 1,
      turnBusy: false,
      outcome: 'ACTIVE',
      combatLog: [introEntry],
    });
    setPhase('MATCH');
  };

  const finalizeTournament = (
    currentBracket: TournamentBracketState,
    placement: TournamentCompletionPayload['playerPlacement'],
    opponentName: string,
    winMethod: string
  ) => {
    let championName = player.warriorName;
    if (placement === 'Finalist') {
      championName = opponentName;
    } else if (placement === 'Semifinalist') {
      const sf2Winner =
        currentBracket.sfOtherResult?.winner ??
        resolveCpuMatch(
          currentBracket.qfResults[1].winner,
          currentBracket.qfResults[2].winner,
          currentBracket.scalingMode
        ).winner;
      const simOpp = currentBracket.sfOpponent ?? currentBracket.qfResults[0].winner;
      championName = resolveCpuMatch(simOpp, sf2Winner, currentBracket.scalingMode).winner.name;
    } else if (placement === 'Quarterfinalist') {
      const sf1Winner = resolveCpuMatch(
        currentBracket.entrants[0],
        currentBracket.qfResults[0].winner,
        currentBracket.scalingMode
      ).winner;
      const sf2Winner = resolveCpuMatch(
        currentBracket.qfResults[1].winner,
        currentBracket.qfResults[2].winner,
        currentBracket.scalingMode
      ).winner;
      championName = resolveCpuMatch(sf1Winner, sf2Winner, currentBracket.scalingMode).winner.name;
    }

    const prizes = computePrizePool(placement);
    const payload: TournamentCompletionPayload = {
      edition: currentBracket.edition,
      year: currentBracket.year,
      championName,
      playerPlacement: placement,
      finalOpponentName: opponentName,
      prizeZeni: prizes.prizeZeni,
      prizePowerBoost: prizes.prizePowerBoost,
      winMethod,
    };

    setCompletedSummary(payload);
    setPhase('SUMMARY');
    onCompleteTournament(payload);
  };

  const handleAdvanceFromMatch = () => {
    if (!bracket || !match) return;
    const isWin = match.outcome === 'WIN_KO' || match.outcome === 'WIN_RING_OUT';
    const methodLabel = match.outcome === 'WIN_RING_OUT' ? 'Ring Out' : match.outcome === 'LOSS_RING_OUT' ? 'Ring Out' : 'KO';

    if (!isWin) {
      const placement: TournamentCompletionPayload['playerPlacement'] =
        match.roundIndex === 0
          ? 'Quarterfinalist'
          : match.roundIndex === 1
          ? 'Semifinalist'
          : 'Finalist';
      finalizeTournament(bracket, placement, match.opponent.name, `Eliminated by ${methodLabel}`);
      setMatch(null);
      return;
    }

    // Player won this round!
    if (match.roundIndex === 2) {
      finalizeTournament(bracket, 'Champion', match.opponent.name, `Won Finals by ${methodLabel}`);
      setMatch(null);
      return;
    }

    // Recover 60% Max HP between rounds
    const recoveredHp = Math.min(
      bracket.playerMaxHp,
      Math.max(1, match.playerHp + Math.round(bracket.playerMaxHp * 0.6))
    );

    if (match.roundIndex === 0) {
      const sf2 = resolveCpuMatch(
        bracket.qfResults[1].winner,
        bracket.qfResults[2].winner,
        bracket.scalingMode
      );
      setBracket({
        ...bracket,
        roundIndex: 1,
        playerCarryHp: recoveredHp,
        sfOtherResult: sf2,
        finalOpponent: sf2.winner,
        lastPlayerWinMethod: methodLabel,
      });
    } else if (match.roundIndex === 1) {
      const sf2Winner =
        bracket.sfOtherResult?.winner ??
        resolveCpuMatch(
          bracket.qfResults[1].winner,
          bracket.qfResults[2].winner,
          bracket.scalingMode
        ).winner;
      setBracket({
        ...bracket,
        roundIndex: 2,
        playerCarryHp: recoveredHp,
        finalOpponent: sf2Winner,
        lastPlayerWinMethod: methodLabel,
      });
    }
    setMatch(null);
    setPhase('BRACKET');
  };

  const triggerEnemyTurn = (updated: ActiveTournamentMatch, formIdAtTurn: SaiyanFormId) => {
    const form = getFormById(formIdAtTurn, player.raceId, player.kaiokenMultiplier);
    setMatch({ ...updated, turnBusy: true });

    enemyTimerRef.current = window.setTimeout(() => {
      setMatch((prev) => {
        if (!prev || prev.outcome !== 'ACTIVE') return prev;

        const mods = getCombatModifiers(player, form, { maxEvadeCap: 0.65 });
        const { effStats, baseEvade, specialEvadeRetention } = mods;
        const totalEvade = prev.enemyChargingSpecial
          ? baseEvade * specialEvadeRetention
          : baseEvade;
        const dodged = Math.random() < totalEvade;

        const baseAtk = prev.enemyChargingSpecial
          ? prev.enemyAttack * 1.95
          : prev.enemyAttack * (0.95 + Math.random() * 0.24);
        const plRatio = prev.scaledPower / Math.max(1, getEffectivePowerLevel(player));
        const dmgScale = Math.max(0.55, Math.min(2.9, Math.pow(plRatio, 0.48)));

        let actualDamage = dodged ? 0 : Math.round(baseAtk * dmgScale);
        let ringPushTaken = dodged
          ? 0
          : Math.round((prev.enemyChargingSpecial ? 26 : 15) * Math.min(1.35, Math.max(0.75, dmgScale)));

        if (prev.isGuarding && !dodged) {
          actualDamage = Math.round(actualDamage * 0.38);
          ringPushTaken = Math.round(ringPushTaken * 0.25);
        }

        let nextHp = Math.max(0, prev.playerHp - actualDamage);
        const nextRing = Math.max(0, prev.playerRingStability - ringPushTaken);

        let regenNote = '';
        if (mods.ssgHealPct > 0 && nextHp > 0) {
          const heal = Math.round(prev.playerMaxHp * mods.ssgHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + heal);
          regenNote += ` (+${heal.toLocaleString()} God Ki HP)`;
        }
        if (mods.raceHealPct > 0 && nextHp > 0) {
          const heal = Math.round(prev.playerMaxHp * mods.raceHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + heal);
          regenNote += ` (+${heal.toLocaleString()} Regen HP)`;
        }
        if (mods.spiritHealPct > 0 && nextHp > 0) {
          const heal = Math.round(prev.playerMaxHp * mods.spiritHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + heal);
          regenNote += ` (+${heal.toLocaleString()} Spirit HP)`;
        }
        if (form.hpDrainPerTurn > 0 && nextHp > 10) {
          nextHp = Math.max(1, nextHp - Math.round(prev.playerMaxHp * form.hpDrainPerTurn));
        }

        let nextKi = Math.max(0, prev.playerKi - mods.effectiveKiDrain);
        if (mods.androidKiGain > 0) {
          nextKi = Math.min(prev.playerMaxKi, nextKi + mods.androidKiGain);
        }
        if (prev.isGuarding) {
          nextKi = Math.min(prev.playerMaxKi, nextKi + 18);
        }

        const willChargeNext = !prev.enemyChargingSpecial && Math.random() < 0.34;
        const willBraceNext = !willChargeNext && Math.random() < 0.24;

        let logMsg = '';
        let logType: CombatLogEntry['type'] = 'BOSS_ATTACK';
        if (dodged) {
          soundEngine.playClick();
          logType = 'EVADE';
          logMsg = `Footwork evasion! Dodged ${prev.opponent.name}'s ${
            prev.enemyChargingSpecial ? prev.opponent.signatureMove : 'attack'
          } cleanly.${regenNote}`;
        } else if (prev.isGuarding) {
          soundEngine.playStrike(false);
          logType = 'GUARD';
          logMsg = `Braced against ${
            prev.enemyChargingSpecial ? prev.opponent.signatureMove : 'strike'
          } — took ${actualDamage.toLocaleString()} dmg (-${ringPushTaken}% Ring Stability) & recovered +18 Ki.${regenNote}`;
        } else {
          soundEngine.playStrike(true);
          logMsg = `${prev.opponent.name} lands ${
            prev.enemyChargingSpecial ? prev.opponent.signatureMove : 'martial barrage'
          } for ${actualDamage.toLocaleString()} dmg (-${ringPushTaken}% Ring Stability)!${regenNote}`;
        }

        const enemyEntry: CombatLogEntry = {
          id: Math.random().toString(),
          turn: prev.turnCount,
          text: logMsg,
          type: logType,
          damage: actualDamage,
        };
        const nextLog = [enemyEntry, ...prev.combatLog].slice(0, 10);

        if (nextRing <= 0 && nextHp > 0) {
          soundEngine.playDefeat();
          const outEntry: CombatLogEntry = {
            id: Math.random().toString(),
            turn: prev.turnCount,
            text: `RING OUT! ${prev.opponent.name} knocked you past the boundary tiles!`,
            type: 'SYSTEM',
          };
          return {
            ...prev,
            playerHp: nextHp,
            playerKi: nextKi,
            playerRingStability: 0,
            isGuarding: false,
            enemyChargingSpecial: false,
            enemyBracing: false,
            turnCount: prev.turnCount + 1,
            turnBusy: false,
            outcome: 'LOSS_RING_OUT',
            combatLog: [outEntry, ...nextLog].slice(0, 10),
          };
        }

        if (nextHp <= 0) {
          soundEngine.playDefeat();
          const koEntry: CombatLogEntry = {
            id: Math.random().toString(),
            turn: prev.turnCount,
            text: `KNOCKOUT! You were unable to answer the referee's 10-count against ${prev.opponent.name}.`,
            type: 'SYSTEM',
          };
          return {
            ...prev,
            playerHp: 0,
            playerKi: nextKi,
            playerRingStability: nextRing,
            isGuarding: false,
            enemyChargingSpecial: false,
            enemyBracing: false,
            turnCount: prev.turnCount + 1,
            turnBusy: false,
            outcome: 'LOSS_KO',
            combatLog: [koEntry, ...nextLog].slice(0, 10),
          };
        }

        const warnEntry: CombatLogEntry | null = willChargeNext
          ? {
              id: Math.random().toString(),
              turn: prev.turnCount + 1,
              text: `${prev.opponent.name} winds up for ${prev.opponent.signatureMove}!`,
              type: 'SYSTEM',
            }
          : willBraceNext
          ? {
              id: Math.random().toString(),
              turn: prev.turnCount + 1,
              text: `${prev.opponent.name} drops low in a Ring Anchor stance (-50% knockback next turn).`,
              type: 'SYSTEM',
            }
          : null;

        return {
          ...prev,
          playerHp: nextHp,
          playerKi: nextKi,
          playerRingStability: nextRing,
          isGuarding: false,
          enemyChargingSpecial: willChargeNext,
          enemyBracing: willBraceNext,
          turnCount: prev.turnCount + 1,
          turnBusy: false,
          combatLog: warnEntry ? [warnEntry, ...nextLog].slice(0, 10) : nextLog,
        };
      });
    }, 620);
  };

  const handlePlayerAction = (action: 'STRIKE' | 'RING_BLOW' | 'KAMEHAMEHA' | 'GUARD') => {
    if (!match || match.turnBusy || match.outcome !== 'ACTIVE') return;

    const form = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
    const mods = getCombatModifiers(player, form, { maxEvadeCap: 0.65 });
    const { effStats, godhoodDmgBonus, raceDmgBonus } = mods;

    const currentEffectivePL = getEffectivePowerLevel(player);
    const plFactor = currentEffectivePL / 1500;
    const ratio = currentEffectivePL / Math.max(1, match.scaledPower);
    const offenseScale = Math.max(0.24, Math.min(1.25, Math.pow(ratio, 0.34)));
    const bracePushScale = match.enemyBracing ? 0.5 : 1;
    const resistFactor = 1 / Math.max(0.8, match.opponent.ringPushResist);

    let nextEnemyHp = match.enemyHp;
    let nextEnemyRing = match.enemyRingStability;
    let nextPlayerKi = match.playerKi;
    let nextPlayerRing = match.playerRingStability;
    let isGuarding = false;
    let actionLog = '';
    let logType: CombatLogEntry['type'] = 'PLAYER_ATTACK';

    if (action === 'STRIKE') {
      const dmg = Math.round(
        (42 + effStats.strength * 3.8) *
          Math.pow(plFactor, 0.46) *
          offenseScale *
          mods.kaiokenStrikeBonus *
          godhoodDmgBonus *
          raceDmgBonus *
          raceSkills.strikeMultiplier *
          effStats.spirit.strikeDamageMult *
          (0.92 + Math.random() * 0.16)
      );
      const push = Math.max(8, Math.round((17 + raceSkills.ringPushBonus + Math.random() * 6) * bracePushScale * resistFactor));
      nextEnemyHp = Math.max(0, match.enemyHp - dmg);
      nextEnemyRing = Math.max(0, match.enemyRingStability - push);
      nextPlayerKi = Math.min(match.playerMaxKi, match.playerKi + 12);
      soundEngine.playStrike(true);
      onRecordDamage(dmg);
      onGainFormMastery(form.id, 14);
      actionLog = `${raceSkills.strikeName} deals ${dmg.toLocaleString()} dmg and pushes ${match.opponent.name} -${push}% toward the ring edge! (+12 Ki)`;
    } else if (action === 'RING_BLOW') {
      if (match.playerKi < raceSkills.ringKiCost) return;
      nextPlayerKi = match.playerKi - raceSkills.ringKiCost;
      const dmg = Math.round(
        (50 + effStats.strength * 3.1) *
          Math.pow(plFactor, 0.45) *
          offenseScale *
          mods.kaiokenStrikeBonus *
          godhoodDmgBonus *
          raceDmgBonus *
          raceSkills.strikeMultiplier *
          effStats.spirit.strikeDamageMult *
          (0.94 + Math.random() * 0.14)
      );
      const push = Math.max(14, Math.round((30 + raceSkills.ringPushBonus + Math.random() * 9) * bracePushScale * resistFactor));
      nextEnemyHp = Math.max(0, match.enemyHp - dmg);
      nextEnemyRing = Math.max(0, match.enemyRingStability - push);
      soundEngine.playStrike(true);
      onRecordDamage(dmg);
      onGainFormMastery(form.id, 16);
      actionLog = `${raceSkills.ringBlowName} blasts ${match.opponent.name} back -${push}% Ring Stability (${dmg.toLocaleString()} dmg)!`;
    } else if (action === 'KAMEHAMEHA') {
      if (match.playerKi < raceSkills.blastKiCost) return;
      nextPlayerKi = match.playerKi - raceSkills.blastKiCost;
      const dmg = Math.round(
        (84 + effStats.kiControl * 5.5) *
          Math.pow(plFactor, 0.48) *
          offenseScale *
          mods.blueBlastBonus *
          godhoodDmgBonus *
          raceDmgBonus *
          raceSkills.blastMultiplier *
          effStats.spirit.blastDamageMult *
          (0.95 + Math.random() * 0.14)
      );
      const push = Math.max(10, Math.round((22 + raceSkills.ringPushBonus + Math.random() * 7) * bracePushScale * resistFactor));
      nextEnemyHp = Math.max(0, match.enemyHp - dmg);
      nextEnemyRing = Math.max(0, match.enemyRingStability - push);
      soundEngine.playKiBlast();
      onRecordDamage(dmg);
      onGainFormMastery(form.id, 20);
      actionLog = `${raceSkills.blastName} surges for ${dmg.toLocaleString()} dmg and -${push}% Ring Stability!`;
    } else if (action === 'GUARD') {
      isGuarding = true;
      logType = 'GUARD';
      nextPlayerRing = Math.min(100, match.playerRingStability + 10);
      soundEngine.playClick();
      actionLog = `${raceSkills.guardName} & footwork — stabilized +10% Ring Position and braced for impact.`;
    }

    const playerEntry: CombatLogEntry = {
      id: Math.random().toString(),
      turn: match.turnCount,
      text: actionLog,
      type: logType,
    };

    const updated: ActiveTournamentMatch = {
      ...match,
      enemyHp: nextEnemyHp,
      enemyRingStability: nextEnemyRing,
      playerKi: nextPlayerKi,
      playerRingStability: nextPlayerRing,
      isGuarding,
      enemyBracing: false,
      combatLog: [playerEntry, ...match.combatLog].slice(0, 10),
    };

    if (nextEnemyRing <= 0) {
      soundEngine.playVictory();
      const winEntry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: match.turnCount,
        text: `RING OUT! ${match.opponent.name} touched down outside the arena tiles!`,
        type: 'SYSTEM',
      };
      setMatch({
        ...updated,
        outcome: 'WIN_RING_OUT',
        turnBusy: false,
        combatLog: [winEntry, ...updated.combatLog].slice(0, 10),
      });
      return;
    }

    if (nextEnemyHp <= 0) {
      soundEngine.playVictory();
      const winEntry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: match.turnCount,
        text: `KNOCKOUT! ${match.opponent.name} is defeated in the ${match.roundLabel}!`,
        type: 'SYSTEM',
      };
      setMatch({
        ...updated,
        outcome: 'WIN_KO',
        turnBusy: false,
        combatLog: [winEntry, ...updated.combatLog].slice(0, 10),
      });
      return;
    }

    triggerEnemyTurn(updated, form.id);
  };

  // SUMMARY SCREEN AFTER COMPLETING OR BEING ELIMINATED FROM A TOURNAMENT
  if (phase === 'SUMMARY' && completedSummary) {
    const isChamp = completedSummary.playerPlacement === 'Champion';
    return (
      <section className="space-y-5">
        <div className="rounded-xl border border-amber-500/45 bg-[#111827] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-500/15 shrink-0">
                <Trophy className="h-6 w-6 text-amber-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-amber-300">
                  {getOrdinal(completedSummary.edition)} World Martial Arts Tournament · Age {completedSummary.year}
                </p>
                <h2 className="font-display text-3xl tracking-wide text-white">
                  {isChamp
                    ? `${player.warriorName} Crowned World Champion!`
                    : `Finished as ${completedSummary.playerPlacement}`}
                </h2>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Next Tournament</p>
              <p className="font-mono-tabular text-base font-bold text-amber-300">
                Age {completedSummary.year + TOURNAMENT_GAP_YEARS} (+{TOURNAMENT_GAP_YEARS} Years)
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
              <p className="text-xs text-slate-400">Tournament Champion</p>
              <p className="font-display text-lg text-white mt-0.5 truncate">{completedSummary.championName}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
              <p className="text-xs text-slate-400">Your Result</p>
              <p className="font-display text-lg text-amber-300 mt-0.5">{completedSummary.playerPlacement}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
              <p className="text-xs text-slate-400">Prize Purse</p>
              <p className="font-mono-tabular text-lg font-bold text-emerald-400 mt-0.5">
                +{completedSummary.prizeZeni.toLocaleString()} Z
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
              <p className="text-xs text-slate-400">Base Power Bonus</p>
              <p className="font-mono-tabular text-lg font-bold text-sky-300 mt-0.5">
                +{formatPowerNumber(completedSummary.prizePowerBoost)} PL
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-300">
            Final Bracket Highlight: {completedSummary.winMethod} against {completedSummary.finalOpponentName}. A {TOURNAMENT_GAP_YEARS}-year intermission now begins before the {getOrdinal(completedSummary.edition + 1)} World Martial Arts Tournament opens!
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCompletedSummary(null);
                setBracket(null);
                setSelectedIds([]);
                setPool(drawRandomTournamentPool(50, player.worldYear, player.sagaFighterTraining));
                setPhase('LOBBY');
              }}
              className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              Return to Tournament Hall
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onGoToTrainingDojo();
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              Train During 5-Year Gap
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ACTIVE TOURNAMENT MATCH ARENA
  if (phase === 'MATCH' && match && bracket) {
    const playerHpPct = Math.max(0, Math.min(100, (match.playerHp / match.playerMaxHp) * 100));
    const playerKiPct = Math.max(0, Math.min(100, (match.playerKi / match.playerMaxKi) * 100));
    const enemyHpPct = Math.max(0, Math.min(100, (match.enemyHp / match.enemyMaxHp) * 100));
    const matchEnded = match.outcome !== 'ACTIVE';
    const matchWon = match.outcome === 'WIN_KO' || match.outcome === 'WIN_RING_OUT';

    return (
      <section className="space-y-5">
        <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
          <div className="relative min-h-[280px] w-full overflow-hidden p-5 flex flex-col justify-between gap-6">
            {!arenaImgFailed ? (
              <img
                src={ASSETS.worldTournamentArena}
                alt="World Martial Arts Tournament Ring"
                referrerPolicy="no-referrer"
                onError={() => setArenaImgFailed(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
              />
            ) : (
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-950" />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/65 to-[#0B101B]/45" />

            {/* Match Banner */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-amber-300">
                {getOrdinal(bracket.edition)} World Tournament · {match.roundLabel}
              </span>
              <span className="text-slate-300">
                Official Budokai Rules · No Senzu · Win by KO or Ring Out
              </span>
            </div>

            {/* HUD Split */}
            <div className="relative z-10 grid gap-4 md:grid-cols-2">
              {/* Player Status */}
              <div className="rounded-lg border border-slate-700/80 bg-[#0B101B]/90 p-3.5 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className={`font-display text-lg tracking-wide truncate ${activeForm.accentText}`}>
                    {player.warriorName} ({activeForm.shortName} · {getPlayerAge(player)} yrs)
                  </span>
                  <span className="font-mono-tabular text-xs text-slate-300 shrink-0">
                    PL {formatPowerNumber(effectivePL)}
                  </span>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">HP</span>
                    <span className="font-mono-tabular text-slate-200">
                      {match.playerHp.toLocaleString()} / {match.playerMaxHp.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        playerHpPct <= 25 ? 'bg-red-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${playerHpPct}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="text-slate-400">Battle Ki</span>
                      <span className="font-mono-tabular text-sky-300">
                        {Math.round(match.playerKi)}/{match.playerMaxKi}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-sky-400 transition-all duration-200"
                        style={{ width: `${playerKiPct}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="text-slate-400">Ring Stability</span>
                      <span
                        className={`font-mono-tabular ${
                          match.playerRingStability <= 30 ? 'text-rose-400 font-semibold' : 'text-amber-300'
                        }`}
                      >
                        {match.playerRingStability}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          match.playerRingStability <= 30 ? 'bg-rose-500' : 'bg-amber-400'
                        }`}
                        style={{ width: `${match.playerRingStability}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Opponent Status */}
              <div className="rounded-lg border border-slate-700/80 bg-[#0B101B]/90 p-3.5 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-lg tracking-wide text-rose-300 truncate">
                    {match.opponent.name} · {getFighterAgeText(match.opponent, player.worldYear)}
                  </span>
                  <span className="font-mono-tabular text-xs text-slate-300 shrink-0">
                    PL {formatPowerNumber(match.scaledPower)}
                  </span>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">
                      Opponent HP
                      {match.enemyChargingSpecial
                        ? ' · CHARGING'
                        : match.enemyBracing
                        ? ' · ANCHORED'
                        : ' · ACTIVE'}
                    </span>
                    <span className="font-mono-tabular text-slate-200">
                      {match.enemyHp.toLocaleString()} / {match.enemyMaxHp.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-rose-500 transition-all duration-200"
                      style={{ width: `${enemyHpPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-slate-400">
                      Opponent Ring Stability ({match.opponent.originLabel})
                    </span>
                    <span
                      className={`font-mono-tabular ${
                        match.enemyRingStability <= 30 ? 'text-emerald-400 font-semibold' : 'text-amber-300'
                      }`}
                    >
                      {match.enemyRingStability}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all duration-200"
                      style={{ width: `${match.enemyRingStability}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <BattleLog entries={match.combatLog} />
          </div>

          <div className="border-t border-slate-800 bg-[#111827] p-4 space-y-4">
            {!matchEnded ? (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <button
                    type="button"
                    disabled={match.turnBusy}
                    onClick={() => handlePlayerAction('STRIKE')}
                    className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-3 py-3 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <Swords className="h-4 w-4 shrink-0" />
                    <span className="truncate">{raceSkills.strikeName}</span>
                  </button>
                  <button
                    type="button"
                    disabled={match.turnBusy || match.playerKi < raceSkills.ringKiCost}
                    onClick={() => handlePlayerAction('RING_BLOW')}
                    className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-3 py-3 text-xs font-bold text-slate-950 hover:bg-orange-400 disabled:opacity-45 transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {raceSkills.ringBlowName} ({raceSkills.ringKiCost} Ki)
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={match.turnBusy || match.playerKi < raceSkills.blastKiCost}
                    onClick={() => handlePlayerAction('KAMEHAMEHA')}
                    className="flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-3 py-3 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45 transition-colors whitespace-nowrap"
                  >
                    <Zap className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {raceSkills.blastName} ({raceSkills.blastKiCost} Ki)
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={match.turnBusy}
                    onClick={() => handlePlayerAction('GUARD')}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-600 bg-slate-800 px-3 py-3 text-xs font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <Shield className="h-4 w-4 shrink-0" />
                    <span className="truncate">{raceSkills.guardName}</span>
                  </button>
                </div>

                <p className="text-[11px] text-slate-400">
                  {activeRace.shortName} Martial Arts ({raceSkills.perkNote})
                </p>

                <div className="space-y-2 border-t border-slate-800/80 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-400 mr-1">Shift Form:</span>
                    {raceForms
                      .filter((f) => player.unlockedForms.includes(f.id))
                      .map((rawF) => {
                        const f = getFormById(rawF.id, player.raceId, player.kaiokenMultiplier);
                        const attempt = getTransformationAttemptInfo(player, f);
                        return (
                          <button
                            key={f.id}
                            type="button"
                            disabled={match.turnBusy || player.activeFormId === f.id}
                            onClick={() => handleMatchFormShift(f.id)}
                            title={
                              !attempt.meetsReqs
                                ? `Requires ${attempt.missingSummary}`
                                : f.multiplier > 1
                                ? `${attempt.successChance}% success chance`
                                : f.name
                            }
                            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              player.activeFormId === f.id
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/60'
                                : !attempt.meetsReqs
                                ? 'bg-slate-900/70 text-slate-500 border border-slate-800 opacity-75'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {f.shortName}
                            {!attempt.meetsReqs
                              ? ' (REQ)'
                              : f.multiplier > 1 && attempt.successChance < 100
                              ? ` (${attempt.successChance}%)`
                              : ''}
                          </button>
                        );
                      })}
                  </div>

                  {isKaiokenFormId(player.activeFormId) && (
                    <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/20 px-2.5 py-2">
                      <span className="text-[11px] font-semibold text-red-300 mr-1">
                        Kaioken Power:
                      </span>
                      <button
                        type="button"
                        disabled={match.turnBusy || player.kaiokenMultiplier <= 5}
                        onClick={() => onSelectKaiokenMultiplier(player.kaiokenMultiplier - 5)}
                        className="rounded border border-red-900/70 bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                      >
                        -5x
                      </button>
                      <select
                        aria-label="Kaioken Multiplier"
                        disabled={match.turnBusy}
                        value={player.kaiokenMultiplier}
                        onChange={(e) => onSelectKaiokenMultiplier(Number(e.target.value))}
                        className="rounded border border-red-500/50 bg-slate-900 px-2 py-1 font-mono-tabular text-xs font-bold text-red-200 focus:outline-none"
                      >
                        {KAIOKEN_MULTIPLIERS.map((m) => (
                          <option key={m} value={m}>
                            x{m}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={match.turnBusy || player.kaiokenMultiplier >= 100}
                        onClick={() => onSelectKaiokenMultiplier(player.kaiokenMultiplier + 5)}
                        className="rounded border border-red-900/70 bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                      >
                        +5x
                      </button>
                      {[10, 20, 50, 100].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          disabled={match.turnBusy}
                          onClick={() => onSelectKaiokenMultiplier(preset)}
                          className={`rounded px-2 py-1 font-mono-tabular text-[11px] font-semibold transition-colors ${
                            player.kaiokenMultiplier === preset
                              ? 'bg-red-500 text-white'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          x{preset}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Trophy className={`h-6 w-6 ${matchWon ? 'text-amber-400' : 'text-slate-500'}`} />
                  <div>
                    <p className="font-display text-xl text-white">
                      {match.outcome === 'WIN_RING_OUT'
                        ? `Ring-Out Victory over ${match.opponent.name}!`
                        : match.outcome === 'WIN_KO'
                        ? `Knockout Victory over ${match.opponent.name}!`
                        : match.outcome === 'LOSS_RING_OUT'
                        ? `Eliminated by Ring Out vs ${match.opponent.name}`
                        : `Eliminated by Knockout vs ${match.opponent.name}`}
                    </p>
                    <p className="text-xs text-slate-400">
                      {matchWon
                        ? match.roundIndex < 2
                          ? 'Advancing to the next bracket round (+60% HP & Full Ki recovered).'
                          : 'You conquered the Grand Finals of the World Martial Arts Tournament!'
                        : 'Your tournament run concludes here—official consolation prize awarded.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAdvanceFromMatch}
                  className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                >
                  {matchWon
                    ? match.roundIndex < 2
                      ? 'Continue to Bracket'
                      : 'Claim Championship Trophy'
                    : 'View Final Results'}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // TOURNAMENT BRACKET VIEW (BETWEEN MATCHES)
  if (phase === 'BRACKET' && bracket) {
    const currentRoundName =
      bracket.roundIndex === 0
        ? 'Quarterfinals'
        : bracket.roundIndex === 1
        ? 'Semifinals'
        : 'Grand Finals';
    const nextOpponent =
      bracket.roundIndex === 0
        ? bracket.entrants[0]
        : bracket.roundIndex === 1
        ? bracket.sfOpponent
        : bracket.finalOpponent;

    return (
      <section className="space-y-5">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-amber-400">
              {getOrdinal(bracket.edition)} World Martial Arts Tournament · Age {bracket.year}
            </p>
            <h2 className="font-display text-2xl tracking-wide text-white">
              Official 8-Fighter Bracket · {currentRoundName}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              <span>Current HP: {bracket.playerCarryHp.toLocaleString()} / {bracket.playerMaxHp.toLocaleString()}</span>
              <span aria-hidden="true"> · </span>
              <span>Mode: {bracket.scalingMode === 'BALANCED' ? 'Balanced Bracket' : 'Canon Power'}</span>
            </p>
          </div>
          {nextOpponent && (
            <button
              type="button"
              onClick={startCurrentRoundMatch}
              className="flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Swords className="h-4 w-4" />
              Fight {nextOpponent.name} ({currentRoundName})
            </button>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {/* Column 1: Quarterfinals */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
            <h3 className="font-display text-lg tracking-wide text-slate-200">01. Quarterfinals</h3>

            <div className={`rounded-lg border p-3 text-xs space-y-1 ${bracket.roundIndex === 0 ? 'border-amber-500/60 bg-amber-950/20' : 'border-emerald-500/40 bg-emerald-950/15'}`}>
              <p className="font-semibold text-white">
                {player.warriorName} vs {bracket.entrants[0].name}
              </p>
              <p className="text-slate-400">
                {bracket.roundIndex === 0
                  ? 'Up Next · Your Opening Bout'
                  : `Winner: ${player.warriorName}`}
              </p>
            </div>

            {bracket.qfResults.map((res, idx) => (
              <div key={idx} className="rounded-lg border border-slate-800 bg-[#0B101B] p-3 text-xs space-y-1">
                <p className="text-slate-200 font-medium">
                  {res.fighterA.name} vs {res.fighterB.name}
                </p>
                <p className="text-amber-300">
                  Winner: {res.winner.name} ({res.method})
                </p>
              </div>
            ))}
          </div>

          {/* Column 2: Semifinals */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
            <h3 className="font-display text-lg tracking-wide text-slate-200">02. Semifinals</h3>

            <div className={`rounded-lg border p-3 text-xs space-y-1 ${bracket.roundIndex === 1 ? 'border-amber-500/60 bg-amber-950/20' : bracket.roundIndex > 1 ? 'border-emerald-500/40 bg-emerald-950/15' : 'border-slate-800 bg-[#0B101B]'}`}>
              <p className="font-semibold text-white">
                {bracket.roundIndex >= 1 ? player.warriorName : 'Winner QF1'} vs{' '}
                {bracket.sfOpponent?.name ?? bracket.qfResults[0].winner.name}
              </p>
              <p className="text-slate-400">
                {bracket.roundIndex === 1
                  ? 'Up Next · Semifinal Clash'
                  : bracket.roundIndex > 1
                  ? `Winner: ${player.warriorName}`
                  : 'Awaiting Quarterfinal #1'}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3 text-xs space-y-1">
              <p className="text-slate-200 font-medium">
                {bracket.qfResults[1].winner.name} vs {bracket.qfResults[2].winner.name}
              </p>
              <p className={bracket.sfOtherResult ? 'text-amber-300' : 'text-slate-400'}>
                {bracket.sfOtherResult
                  ? `Winner: ${bracket.sfOtherResult.winner.name} (${bracket.sfOtherResult.method})`
                  : 'Projected Semifinal #2'}
              </p>
            </div>
          </div>

          {/* Column 3: Grand Finals */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
            <h3 className="font-display text-lg tracking-wide text-amber-300">03. Grand Finals</h3>

            <div className={`rounded-lg border p-4 text-xs space-y-2 ${bracket.roundIndex === 2 ? 'border-amber-500/70 bg-amber-950/25' : 'border-slate-800 bg-[#0B101B]'}`}>
              <p className="font-display text-base text-white">
                {bracket.roundIndex === 2
                  ? `${player.warriorName} vs ${bracket.finalOpponent?.name ?? 'Finalist'}`
                  : 'Championship Matchup'}
              </p>
              <p className="text-slate-400 leading-relaxed">
                {bracket.roundIndex === 2
                  ? `Win the Grand Finals against ${bracket.finalOpponent?.name} to claim the World Champion Trophy, Championship Purse, and a +14% Base Power surge!`
                  : 'Survive both the Quarterfinals and Semifinals to fight for the World Martial Arts Championship.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // LOBBY OR 5-YEAR GAP COOLDOWN SCREEN
  const filteredPool = pool.filter((f) => {
    if (poolFilter === 'SAGA_AND_Z' && f.sourceCategory !== 'SAGA_BOSS' && f.sourceCategory !== 'Z_FIGHTER') {
      return false;
    }
    if (poolFilter === 'BUDOKAI' && f.sourceCategory !== 'BUDOKAI') {
      return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      f.name.toLowerCase().includes(q) ||
      f.originLabel.toLowerCase().includes(q) ||
      f.signatureMove.toLowerCase().includes(q)
    );
  });

  const sagaInPoolCount = pool.filter(
    (f) => f.sourceCategory === 'SAGA_BOSS' || f.sourceCategory === 'Z_FIGHTER'
  ).length;

  return (
    <section className="space-y-5">
      {/* Tournament Header & Timeline Status */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-400">
              <Calendar className="h-3.5 w-3.5" />
              <span>World Timeline: Age {player.worldYear}</span>
              <span aria-hidden="true">·</span>
              <span>{TOURNAMENT_GAP_YEARS}-Year Tournament Cycle</span>
              <span aria-hidden="true">·</span>
              <span>Age Limit: Under {WORLD_TOURNAMENT_MAX_AGE} yrs</span>
            </div>
            <h2 className="font-display text-2xl tracking-wide text-white">
              {getOrdinal(player.tournamentEdition)} World Martial Arts Tournament
            </h2>
            <p className="text-xs text-slate-400">
              <span>Titles Won: {player.tournamentsWon}</span>
              <span aria-hidden="true"> · </span>
              <span>Entered: {player.tournamentsEntered}</span>
              <span aria-hidden="true"> · </span>
              <span>Your Age: {playerAge} yrs</span>
              <span aria-hidden="true"> · </span>
              <span>{allEligibleCount} Canon &amp; {pool.length} Drawn Contenders (Under Age {WORLD_TOURNAMENT_MAX_AGE})</span>
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-4 py-2.5 text-right shrink-0">
            <p className="text-xs text-slate-400">Tournament Status</p>
            <p
              className={`font-display text-lg ${
                isTournamentOpen ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {isTournamentOpen
                ? 'Registration Open'
                : `${yearsRemaining} ${yearsRemaining === 1 ? 'Year' : 'Years'} Until Age ${player.nextTournamentYear}`}
            </p>
          </div>
        </div>

        {onNavigateTab && (
          <QuickRouteBar
            title="Quick Access:"
            onNavigate={onNavigateTab}
            routes={[
              { tab: 'DOJO', label: 'Training Dojo' },
              { tab: 'FORMS', label: 'Transformations' },
              { tab: 'BATTLES', label: 'Saga Battles' },
              { tab: 'DRAGON_BALLS', label: 'Dragon Balls' },
              { tab: 'ACHIEVEMENTS', label: 'Achievements' },
            ]}
          />
        )}

        {/* 5-Year Gap Intermission Panel when Tournament is Closed */}
        {!isTournamentOpen && (
          <div className="rounded-lg border border-amber-500/35 bg-[#0B101B] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <Clock className="h-4 w-4" />
                <span>
                  {TOURNAMENT_GAP_YEARS}-Year Intermission · {yearsElapsed} / {TOURNAMENT_GAP_YEARS} Years Elapsed
                </span>
              </div>
              <span className="font-mono-tabular text-xs text-slate-400">
                Next year in {nextYearSecondsLeft}s
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-300"
                style={{ width: `${(yearsElapsed / TOURNAMENT_GAP_YEARS) * 100}%` }}
              />
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              The World Martial Arts Tournament convenes once every <strong>{TOURNAMENT_GAP_YEARS} years</strong>. Complete any <strong>Training Dojo drill</strong>, <strong>Sparring match</strong>, or <strong>Saga Battle victory</strong> to advance the calendar by <strong>+1 Year</strong> immediately, or let time pass naturally while you prepare!
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onGoToTrainingDojo();
                }}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
              >
                Train in Dojo (+1 Year / Drill)
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onGoToSagaBattles();
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap"
              >
                Fight Saga Rivals (+1 Year / Win)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Registration & Random Fighter Selection when Tournament is Open */}
      {isTournamentOpen && (
        <div className="space-y-4">
          {isOverAgeLimit && (
            <div className="rounded-xl border border-rose-500/50 bg-rose-950/25 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-rose-200">
                  Age Limit Reached ({playerAge} yrs · Max Under {WORLD_TOURNAMENT_MAX_AGE})
                </p>
                <p className="text-xs text-rose-200/85">
                  World Martial Arts Tournament rules only allow fighters under age {WORLD_TOURNAMENT_MAX_AGE} to compete. Wish for youth using the Dragon Balls or Retire &amp; Pass the Torch to a younger successor!
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onGoToDragonBalls();
                  }}
                  className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
                >
                  Wish for Youth (Dragon Balls)
                </button>
                {onGoToRetire && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onGoToRetire();
                    }}
                    className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap"
                  >
                    Retire &amp; Pass the Torch
                  </button>
                )}
              </div>
            </div>
          )}

          {player.isDead && (
            <div className="rounded-xl border border-amber-500/45 bg-amber-950/25 p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-amber-200">
                {player.deathCause === 'NATURAL'
                  ? 'Your spirit is in the Afterlife from natural causes and will be restored to Earth once the 1-hour timer completes.'
                  : 'Your spirit is currently in the Afterlife. Return to Earth before stepping onto the World Tournament ring!'}
              </p>
              {player.deathCause !== 'NATURAL' && player.dragonBallsCollected.length >= 7 && (
                <button
                  type="button"
                  onClick={onGoToDragonBalls}
                  className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap"
                >
                  Revive with Shenron
                </button>
              )}
            </div>
          )}

          {/* Controls Toolbar */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl tracking-wide text-white">
                  Select 7 Tournament Fighters ({selectedFighters.length}/7)
                </h3>
                <p className="text-xs text-slate-400">
                  {pool.length}-fighter pool (all under age {WORLD_TOURNAMENT_MAX_AGE}) includes {sagaInPoolCount} Saga / Z Fighters and {pool.length - sagaInPoolCount} Random &amp; Budokai contenders.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRerollPool}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-amber-400" />
                  Reroll 50 Fighters
                </button>
                <button
                  type="button"
                  onClick={handleAutoSelectSeven}
                  disabled={selectedFighters.length >= 7}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                >
                  <Shuffle className="h-3.5 w-3.5 text-sky-400" />
                  Auto-Select 7
                </button>
                {selectedFighters.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedIds([]);
                    }}
                    className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/90 pt-3">
              {/* Filter Drawn Pool */}
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-900/90 p-1">
                {(
                  [
                    { id: 'ALL', label: `All Drawn (${pool.length})` },
                    { id: 'SAGA_AND_Z', label: `Saga & Z (${sagaInPoolCount})` },
                    { id: 'BUDOKAI', label: `Budokai & Random (${pool.length - sagaInPoolCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setPoolFilter(tab.id);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      poolFilter === tab.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-56">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search 50 fighters..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {/* Power Mode Toggle */}
                <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setScalingMode('BALANCED');
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      scalingMode === 'BALANCED'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Balanced Bracket
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setScalingMode('CANON');
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      scalingMode === 'CANON'
                        ? 'bg-rose-500 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Canon Power
                  </button>
                </div>
              </div>
            </div>

            {/* Selected Bracket Strip + Begin Button */}
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-amber-400" />
                  <span>
                    Bracket Lineup: <strong>{player.warriorName}</strong> + {selectedFighters.length}/7 Selected
                  </span>
                </p>
                {selectedFighters.length > 0 ? (
                  <p className="text-xs text-slate-400 truncate">
                    Opening Rival: <strong className="text-amber-300">{selectedFighters[0].name}</strong>
                    {selectedFighters.length > 1 && (
                      <span> · Bracket: {selectedFighters.slice(1).map((f) => f.name).join(', ')}</span>
                    )}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Click any 7 fighters below to draft them into the 8-fighter elimination bracket.
                  </p>
                )}
              </div>

              <button
                type="button"
                disabled={player.isDead || isOverAgeLimit || selectedFighters.length !== 7}
                onClick={handleStartTournament}
                className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
              >
                {isOverAgeLimit
                  ? `Age ${playerAge} (60+ Restricted)`
                  : selectedFighters.length === 7
                  ? 'Begin Tournament'
                  : `Select ${7 - selectedFighters.length} More`}
              </button>
            </div>
          </div>

          {/* Drawn Random Fighters Grid */}
          <div className="grid gap-3.5 md:grid-cols-2 max-h-[680px] overflow-y-auto pr-1">
            {filteredPool.map((fighter) => {
              const slotIdx = selectedIds.indexOf(fighter.id);
              const isSelected = slotIdx !== -1;
              const isRoundOneRival = slotIdx === 0;
              const previewStats = getScaledFighterStats(fighter, 0, scalingMode);

              return (
                <article
                  key={fighter.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                    isSelected
                      ? 'border-amber-500/70 bg-amber-950/15'
                      : 'border-slate-800 bg-[#111827]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-lg font-display text-base font-bold text-white shrink-0"
                          style={{
                            backgroundColor: `${fighter.accentColor}26`,
                            border: `1px solid ${fighter.accentColor}88`,
                          }}
                        >
                          {fighter.avatarInitials}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-display text-lg tracking-wide text-white truncate">
                            {fighter.name}
                          </h4>
                          <p className="text-xs text-slate-400 truncate">
                            <span>{fighter.originLabel}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="text-slate-300">{getFighterAgeText(fighter, player.worldYear)}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="text-slate-300">{fighter.difficultyLabel}</span>
                          </p>
                        </div>
                      </div>

                      {isSelected && (
                        <span className="flex items-center gap-1 text-xs font-semibold text-amber-300 whitespace-nowrap shrink-0">
                          <Check className="h-3.5 w-3.5" />
                          {isRoundOneRival ? 'R1 Rival' : `Seed #${slotIdx + 2}`}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{fighter.description}</p>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-xs">
                      <span>
                        <span className="text-slate-400">
                          {scalingMode === 'CANON' ? 'Canon PL: ' : 'QF Scaled PL: '}
                        </span>
                        <span className="font-mono-tabular font-semibold text-slate-100">
                          {formatPowerNumber(previewStats.powerLevel)}
                        </span>
                      </span>
                      <span className="text-slate-400 truncate">
                        Move: <span className="text-slate-200">{fighter.signatureMove}</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!isSelected && selectedFighters.length >= 7}
                      onClick={() => handleToggleSelectFighter(fighter.id)}
                      className={`flex-1 rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'border border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
                          : 'bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40'
                      }`}
                    >
                      {isSelected ? 'Remove Fighter' : 'Select for Bracket'}
                    </button>
                    {isSelected && !isRoundOneRival && (
                      <button
                        type="button"
                        onClick={() => handleMakeRoundOneRival(fighter.id)}
                        className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0"
                      >
                        Fight R1
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Past Tournament Champions History */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-400" />
            <h3 className="font-display text-lg tracking-wide text-white">
              World Martial Arts Championship History
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            {player.tournamentHistory.length} Recorded {player.tournamentHistory.length === 1 ? 'Edition' : 'Editions'}
          </span>
        </div>

        {player.tournamentHistory.length === 0 ? (
          <p className="rounded-lg border border-slate-800 bg-[#0B101B] px-4 py-4 text-xs text-slate-400 text-center">
            No World Tournaments completed yet. Draft 7 fighters above and step into the 21st World Martial Arts Tournament!
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {player.tournamentHistory.map((rec) => (
              <div
                key={`${rec.edition}-${rec.year}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B101B] px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">
                    {getOrdinal(rec.edition)} Budokai (Age {rec.year}) · {rec.playerPlacement}
                  </p>
                  <p className="text-slate-400 truncate">
                    Champion: {rec.championName} · {rec.winMethod}
                  </p>
                </div>
                <span className="font-mono-tabular font-bold text-amber-300 whitespace-nowrap shrink-0">
                  +{rec.prizeZeni.toLocaleString()} Z
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
