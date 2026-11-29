import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  Flame,
  HeartPulse,
  Lock,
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
  SAGA_BOSSES,
  Z_FIGHTERS,
  computePlayerMaxHp,
  formatPowerNumber,
  getCombatModifiers,
  getEffectivePowerLevel,
  getFormById,
  getFormsForRace,
  getPlayerAge,
  getRaceById,
  getRaceCombatSkills,
  getScaledSagaBoss,
  getTransformationAttemptInfo,
  isKaiokenFormId,
  isSagaFighterInAfterlife,
} from '../data/gameData';
import {
  OTHERWORLD_FIGHTERS,
  OTHERWORLD_QUADRANT_META,
  drawOtherworldBracketPool,
  getBalancedOtherworldStats,
  getOtherworldFighterAgeText,
} from '../data/otherworldTournamentData';
import {
  OtherworldFighter,
  OtherworldQuadrant,
  OtherworldTournamentRecord,
  PlayerProgress,
  SaiyanFormId,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { BattleLog, CombatLogEntry } from './BattleLog';

export interface OtherworldCompletionPayload {
  edition: number;
  championName: string;
  playerPlacement: OtherworldTournamentRecord['playerPlacement'];
  finalOpponentName: string;
  prizeZeni: number;
  prizePowerBoost: number;
  winMethod: string;
  inAfterlife: boolean;
}

interface OtherworldTournamentViewProps {
  player: PlayerProgress;
  onSelectForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onConsumeSenzuInBattle: () => void;
  onGainFormMastery: (formId: SaiyanFormId, amount: number) => void;
  onRecordDamage: (damage: number) => void;
  onCompleteOtherworld: (result: OtherworldCompletionPayload) => void;
  onGoToTrainingDojo: () => void;
  onGoToSagaBattles?: () => void;
}

type ScalingMode = 'BALANCED' | 'CANON';
type QuadrantFilter = 'ALL' | OtherworldQuadrant;
type TournamentPhase = 'LOBBY' | 'BRACKET' | 'MATCH' | 'SUMMARY';

interface CpuOtherworldMatch {
  fighterA: OtherworldFighter;
  fighterB: OtherworldFighter;
  winner: OtherworldFighter;
  method: 'KO' | 'Submission';
}

interface OtherworldBracketState {
  edition: number;
  scalingMode: ScalingMode;
  entrants: OtherworldFighter[];
  roundIndex: 0 | 1 | 2;
  playerCarryHp: number;
  playerMaxHp: number;
  qfResults: CpuOtherworldMatch[];
  sfOpponent: OtherworldFighter | null;
  sfOtherResult: CpuOtherworldMatch | null;
  finalOpponent: OtherworldFighter | null;
  lastPlayerWinMethod: string;
}

interface ActiveOtherworldMatch {
  roundIndex: 0 | 1 | 2;
  roundLabel: string;
  opponent: OtherworldFighter;
  scaledPower: number;
  enemyHp: number;
  enemyMaxHp: number;
  enemyAttack: number;
  enemyArmorDropped: boolean;
  playerHp: number;
  playerMaxHp: number;
  playerKi: number;
  playerMaxKi: number;
  isGuarding: boolean;
  enemyChargingSpecial: boolean;
  enemyBracing: boolean;
  immortalReviveUsed: boolean;
  turnCount: number;
  turnBusy: boolean;
  outcome: 'ACTIVE' | 'VICTORY' | 'DEFEAT';
  combatLog: CombatLogEntry[];
}

function resolveCpuOtherworldMatch(
  a: OtherworldFighter,
  b: OtherworldFighter,
  scalingMode: ScalingMode
): CpuOtherworldMatch {
  const scoreA =
    scalingMode === 'CANON'
      ? Math.log10(Math.max(10, a.powerLevel)) * (0.92 + Math.random() * 0.22)
      : (5 + a.difficultyTier * 0.85) * (0.85 + Math.random() * 0.35);
  const scoreB =
    scalingMode === 'CANON'
      ? Math.log10(Math.max(10, b.powerLevel)) * (0.92 + Math.random() * 0.22)
      : (5 + b.difficultyTier * 0.85) * (0.85 + Math.random() * 0.35);
  return {
    fighterA: a,
    fighterB: b,
    winner: scoreA >= scoreB ? a : b,
    method: Math.random() < 0.28 ? 'Submission' : 'KO',
  };
}

export const OtherworldTournamentView: React.FC<OtherworldTournamentViewProps> = ({
  player,
  onSelectForm,
  onSelectKaiokenMultiplier,
  onConsumeSenzuInBattle,
  onGainFormMastery,
  onRecordDamage,
  onCompleteOtherworld,
  onGoToTrainingDojo,
  onGoToSagaBattles,
}) => {
  const [rosterPool, setRosterPool] = useState<OtherworldFighter[]>(() => drawOtherworldBracketPool());
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    OTHERWORLD_FIGHTERS.slice(0, 7).map((f) => f.id)
  );
  const [quadrantFilter, setQuadrantFilter] = useState<QuadrantFilter>('ALL');
  const [scalingMode, setScalingMode] = useState<ScalingMode>('BALANCED');
  const [phase, setPhase] = useState<TournamentPhase>('LOBBY');
  const [bracket, setBracket] = useState<OtherworldBracketState | null>(null);
  const [match, setMatch] = useState<ActiveOtherworldMatch | null>(null);
  const [completedSummary, setCompletedSummary] = useState<OtherworldCompletionPayload | null>(null);
  const [arenaImgFailed, setArenaImgFailed] = useState(false);

  const enemyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (enemyTimerRef.current !== null) {
        window.clearTimeout(enemyTimerRef.current);
      }
    };
  }, []);

  const effectivePL = getEffectivePowerLevel(player);
  const activeRace = getRaceById(player.raceId);
  const raceSkills = getRaceCombatSkills(player.raceId);
  const raceForms = getFormsForRace(player.raceId);
  const activeForm = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
  const nextEdition = (player.otherworldEntered ?? 0) + 1;

  const deceasedSagaFighters = useMemo<OtherworldFighter[]>(() => {
    const quadrants: OtherworldQuadrant[] = ['NORTH', 'SOUTH', 'EAST', 'WEST'];
    return [...Z_FIGHTERS, ...SAGA_BOSSES]
      .filter((b) => isSagaFighterInAfterlife(b, player.worldYear))
      .map((b, idx) => {
        const scaled = getScaledSagaBoss(b, player.worldYear, player.sagaFighterTraining);
        const quadrant = quadrants[idx % quadrants.length];
        return {
          id: `ow_saga_${b.id}`,
          name: `${b.name} (Afterlife Halo)`,
          quadrant,
          quadrantLabel: `${OTHERWORLD_QUADRANT_META[quadrant].label} · Fallen Mortal`,
          title: scaled.activeFormName
            ? `${scaled.activeFormName} · Passed at Age ${b.maxAge ?? '?'}`
            : `Passed at Age ${b.maxAge ?? '?'}`,
          archetype: b.category === 'Z_FIGHTER' ? 'ALL_ROUNDER' : 'CHAMPION',
          difficultyTier: Math.min(8, Math.max(3, b.difficultyTier)),
          difficultyLabel: b.difficultyLabel,
          powerLevel: scaled.powerLevel,
          maxHp: scaled.maxHp,
          attackPower: scaled.attackPower,
          hpWeight: 1.04,
          atkWeight: 1.02,
          defenseRating: 0.12,
          evadeChance: b.id === 'zf_goku' ? 0.17 : 0.11,
          signatureMove: b.signatureMove,
          specialPerk: `Entered Otherworld after passing away at Age ${b.maxAge}.`,
          accentColor: b.accentColor,
          avatarInitials: b.avatarInitials,
          description: `${b.name} passed away of old age in Year ${player.worldYear} and now battles in Grand Kai's Afterlife Arena.`,
          ageLabel: `Spirit · Died Age ${b.maxAge ?? '?'}`,
        };
      });
  }, [player.worldYear, player.sagaFighterTraining]);

  const combinedPool = useMemo(
    () => [...deceasedSagaFighters, ...rosterPool],
    [deceasedSagaFighters, rosterPool]
  );

  const filteredPool = useMemo(() => {
    if (quadrantFilter === 'ALL') return combinedPool;
    return combinedPool.filter((f) => f.quadrant === quadrantFilter);
  }, [combinedPool, quadrantFilter]);

  const selectedFighters = useMemo(() => {
    const allLookup = [...OTHERWORLD_FIGHTERS, ...deceasedSagaFighters];
    return selectedIds
      .map((id) => allLookup.find((f) => f.id === id))
      .filter((f): f is OtherworldFighter => Boolean(f));
  }, [selectedIds, deceasedSagaFighters]);

  const computePrizePool = (placement: OtherworldTournamentRecord['playerPlacement']) => {
    const basePurse = Math.max(25000, Math.min(4500000, Math.round(Math.sqrt(effectivePL) * 210)));
    const basePLBoost = Math.max(4000, Math.round(player.basePowerLevel * 0.16));
    const afterlifeBonus = player.isDead ? 1.15 : 1;

    if (placement === 'Grand Kai Champion') {
      return {
        prizeZeni: Math.round(basePurse * afterlifeBonus),
        prizePowerBoost: Math.round(basePLBoost * afterlifeBonus),
      };
    }
    if (placement === 'Finalist') {
      return {
        prizeZeni: Math.round(basePurse * 0.5 * afterlifeBonus),
        prizePowerBoost: Math.round(basePLBoost * 0.48 * afterlifeBonus),
      };
    }
    if (placement === 'Semifinalist') {
      return {
        prizeZeni: Math.round(basePurse * 0.25 * afterlifeBonus),
        prizePowerBoost: Math.round(basePLBoost * 0.24 * afterlifeBonus),
      };
    }
    return {
      prizeZeni: Math.round(basePurse * 0.12 * afterlifeBonus),
      prizePowerBoost: Math.round(basePLBoost * 0.12 * afterlifeBonus),
    };
  };

  const handleReseedPool = () => {
    soundEngine.playClick();
    const shuffled = drawOtherworldBracketPool();
    setRosterPool(shuffled);
    setSelectedIds(shuffled.slice(0, 7).map((f) => f.id));
  };

  const handleToggleSelectFighter = (id: string) => {
    soundEngine.playClick();
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 7) return prev;
      return [...prev, id];
    });
  };

  const handleAutoFillSeven = () => {
    soundEngine.playClick();
    const allLookup = [...OTHERWORLD_FIGHTERS, ...deceasedSagaFighters];
    const existing = selectedIds.filter((id) => allLookup.some((f) => f.id === id));
    if (existing.length >= 7) return;
    const candidates = combinedPool.filter((f) => !existing.includes(f.id)).map((f) => f.id);
    setSelectedIds([...existing, ...candidates.slice(0, 7 - existing.length)]);
  };

  const handleSetRoundOneRival = (id: string) => {
    soundEngine.playClick();
    setSelectedIds((prev) => {
      if (!prev.includes(id)) return prev;
      return [id, ...prev.filter((item) => item !== id)];
    });
  };

  const handleStartTournament = () => {
    if (!player.isDead || selectedFighters.length !== 7) return;
    soundEngine.playTransform();

    const qf2 = resolveCpuOtherworldMatch(selectedFighters[1], selectedFighters[2], scalingMode);
    const qf3 = resolveCpuOtherworldMatch(selectedFighters[3], selectedFighters[4], scalingMode);
    const qf4 = resolveCpuOtherworldMatch(selectedFighters[5], selectedFighters[6], scalingMode);

    const maxHp = computePlayerMaxHp(player);
    setBracket({
      edition: nextEdition,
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
    if (!bracket || !player.isDead) return;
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
        : 'Grand Kai Finals';

    const scaled = getBalancedOtherworldStats(
      opponent,
      player,
      effectivePL,
      bracket.roundIndex,
      bracket.scalingMode
    );
    const currentForm = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
    const mythicOverpower = currentForm.multiplier >= 1_000_000;

    const introEntry: CombatLogEntry = {
      id: Math.random().toString(),
      turn: 1,
      text: mythicOverpower
        ? `Grand Kai leaps from his throne! Your ${currentForm.name} power overwhelms ${opponent.name} immediately!`
        : `Grand Kai signals the gong! ${roundLabel}: ${player.warriorName} vs ${opponent.name} (${opponent.quadrantLabel}).`,
      type: 'SYSTEM',
    };

    if (mythicOverpower) {
      soundEngine.playVictory();
    }

    setMatch({
      roundIndex: bracket.roundIndex,
      roundLabel,
      opponent,
      scaledPower: scaled.powerLevel,
      enemyHp: mythicOverpower ? 0 : scaled.maxHp,
      enemyMaxHp: scaled.maxHp,
      enemyAttack: scaled.attackPower,
      enemyArmorDropped: false,
      playerHp: bracket.playerCarryHp,
      playerMaxHp: bracket.playerMaxHp,
      playerKi: player.maxKi,
      playerMaxKi: player.maxKi,
      isGuarding: false,
      enemyChargingSpecial: false,
      enemyBracing: false,
      immortalReviveUsed: false,
      turnCount: 1,
      turnBusy: false,
      outcome: mythicOverpower ? 'VICTORY' : 'ACTIVE',
      combatLog: [introEntry],
    });
    setPhase('MATCH');
  };

  const finalizeTournament = (
    currentBracket: OtherworldBracketState,
    placement: OtherworldTournamentRecord['playerPlacement'],
    opponentName: string,
    winMethod: string
  ) => {
    let championName = player.warriorName;
    if (placement === 'Finalist') {
      championName = opponentName;
    } else if (placement === 'Semifinalist') {
      const sf2Winner =
        currentBracket.sfOtherResult?.winner ??
        resolveCpuOtherworldMatch(
          currentBracket.qfResults[1].winner,
          currentBracket.qfResults[2].winner,
          currentBracket.scalingMode
        ).winner;
      const simOpp = currentBracket.sfOpponent ?? currentBracket.qfResults[0].winner;
      championName = resolveCpuOtherworldMatch(simOpp, sf2Winner, currentBracket.scalingMode).winner.name;
    } else if (placement === 'Quarterfinalist') {
      const sf1Winner = resolveCpuOtherworldMatch(
        currentBracket.entrants[0],
        currentBracket.qfResults[0].winner,
        currentBracket.scalingMode
      ).winner;
      const sf2Winner = resolveCpuOtherworldMatch(
        currentBracket.qfResults[1].winner,
        currentBracket.qfResults[2].winner,
        currentBracket.scalingMode
      ).winner;
      championName = resolveCpuOtherworldMatch(sf1Winner, sf2Winner, currentBracket.scalingMode).winner.name;
    }

    const prizes = computePrizePool(placement);
    const payload: OtherworldCompletionPayload = {
      edition: currentBracket.edition,
      championName,
      playerPlacement: placement,
      finalOpponentName: opponentName,
      prizeZeni: prizes.prizeZeni,
      prizePowerBoost: prizes.prizePowerBoost,
      winMethod,
      inAfterlife: player.isDead,
    };

    setCompletedSummary(payload);
    setPhase('SUMMARY');
    onCompleteOtherworld(payload);
  };

  const handleAdvanceFromMatch = () => {
    if (!bracket || !match) return;
    if (match.outcome === 'DEFEAT') {
      const placement: OtherworldTournamentRecord['playerPlacement'] =
        match.roundIndex === 0
          ? 'Quarterfinalist'
          : match.roundIndex === 1
          ? 'Semifinalist'
          : 'Finalist';
      finalizeTournament(bracket, placement, match.opponent.name, 'Eliminated by KO');
      setMatch(null);
      return;
    }

    if (match.roundIndex === 2) {
      finalizeTournament(bracket, 'Grand Kai Champion', match.opponent.name, 'Grand Final Knockout');
      setMatch(null);
      return;
    }

    const recoveredHp = Math.min(
      bracket.playerMaxHp,
      Math.max(1, match.playerHp + Math.round(bracket.playerMaxHp * 0.65))
    );

    if (match.roundIndex === 0) {
      const sf2 = resolveCpuOtherworldMatch(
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
        lastPlayerWinMethod: 'KO',
      });
    } else if (match.roundIndex === 1) {
      const sf2Winner =
        bracket.sfOtherResult?.winner ??
        resolveCpuOtherworldMatch(
          bracket.qfResults[1].winner,
          bracket.qfResults[2].winner,
          bracket.scalingMode
        ).winner;
      setBracket({
        ...bracket,
        roundIndex: 2,
        playerCarryHp: recoveredHp,
        finalOpponent: sf2Winner,
        lastPlayerWinMethod: 'KO',
      });
    }
    setMatch(null);
    setPhase('BRACKET');
  };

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

  const triggerEnemyTurn = (updated: ActiveOtherworldMatch, formIdAtTurn: SaiyanFormId) => {
    const form = getFormById(formIdAtTurn, player.raceId, player.kaiokenMultiplier);
    setMatch({ ...updated, turnBusy: true });

    enemyTimerRef.current = window.setTimeout(() => {
      setMatch((prev) => {
        if (!prev || prev.outcome !== 'ACTIVE') return prev;

        const mods = getCombatModifiers(player, form, { maxEvadeCap: 0.68 });
        const { baseEvade, specialEvadeRetention } = mods;
        const isMythicSafe = form.multiplier >= 1_000_000;
        const totalEvade = prev.enemyChargingSpecial
          ? baseEvade * specialEvadeRetention
          : baseEvade;
        const dodged = isMythicSafe || Math.random() < totalEvade;

        const armorBonusMult = prev.enemyArmorDropped ? 1.14 : 1;
        const baseAtk = prev.enemyChargingSpecial
          ? prev.enemyAttack * 2.05 * armorBonusMult
          : prev.enemyAttack * (0.95 + Math.random() * 0.25) * armorBonusMult;

        const plRatio = prev.scaledPower / Math.max(1, getEffectivePowerLevel(player));
        const dmgScale = Math.max(0.55, Math.min(2.75, Math.pow(plRatio, 0.5)));

        let actualDamage = dodged ? 0 : Math.round(baseAtk * dmgScale);
        if (prev.isGuarding && !dodged) {
          actualDamage = Math.round(actualDamage * 0.38);
        }

        let nextHp = Math.max(0, prev.playerHp - actualDamage);
        let regenNote = '';
        if (mods.ssgHealPct > 0 && nextHp > 0) {
          const heal = Math.round(prev.playerMaxHp * mods.ssgHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + heal);
          regenNote += ` God Ki +${heal.toLocaleString()} HP.`;
        }
        if (mods.raceHealPct > 0 && nextHp > 0) {
          const heal = Math.round(prev.playerMaxHp * mods.raceHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + heal);
          regenNote += ` ${activeRace.shortName} Regen +${heal.toLocaleString()} HP.`;
        }
        if (mods.immortalHealPct > 0 && nextHp > 0) {
          const heal = Math.round(prev.playerMaxHp * mods.immortalHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + heal);
          regenNote += ` Immortality +${heal.toLocaleString()} HP.`;
        }
        if (mods.spiritHealPct > 0 && nextHp > 0) {
          const heal = Math.round(prev.playerMaxHp * mods.spiritHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + heal);
          regenNote += ` Grand Kai Spirit +${heal.toLocaleString()} HP.`;
        }
        if (form.hpDrainPerTurn > 0 && nextHp > 10 && !isMythicSafe) {
          nextHp = Math.max(1, nextHp - Math.round(prev.playerMaxHp * form.hpDrainPerTurn));
        }

        // Caterpy cocoon healing every 3rd turn
        let nextEnemyHp = prev.enemyHp;
        let enemyRegenNote = '';
        if (prev.opponent.id === 'ow_caterpy' && prev.turnCount % 3 === 0 && nextEnemyHp > 0) {
          const heal = Math.round(prev.enemyMaxHp * 0.02);
          nextEnemyHp = Math.min(prev.enemyMaxHp, nextEnemyHp + heal);
          enemyRegenNote = ` Caterpy recovers +${heal.toLocaleString()} HP inside silk!`;
        }

        let nextKi = Math.max(0, prev.playerKi - mods.effectiveKiDrain);
        if (mods.androidKiGain > 0) {
          nextKi = Math.min(prev.playerMaxKi, nextKi + mods.androidKiGain);
        }
        if (prev.isGuarding) {
          nextKi = Math.min(prev.playerMaxKi, nextKi + 18);
        }

        const willChargeNext = !prev.enemyChargingSpecial && Math.random() < 0.34;
        const willBraceNext = !willChargeNext && Math.random() < 0.22;

        let logMsg = '';
        let logType: CombatLogEntry['type'] = 'BOSS_ATTACK';
        if (dodged) {
          soundEngine.playClick();
          logType = 'EVADE';
          logMsg = isMythicSafe
            ? `Transcendent ${form.shortName} aura completely negates ${prev.opponent.name}'s attack!${regenNote}`
            : `Afterimage evasion! Dodged ${prev.opponent.name}'s ${
                prev.enemyChargingSpecial ? prev.opponent.signatureMove : 'combo'
              }!${regenNote}${enemyRegenNote}`;
        } else if (prev.isGuarding) {
          soundEngine.playStrike(false);
          logType = 'GUARD';
          logMsg = `Guarded ${
            prev.enemyChargingSpecial ? prev.opponent.signatureMove : 'attack'
          } — took ${actualDamage.toLocaleString()} dmg and restored +18 Ki.${regenNote}${enemyRegenNote}`;
        } else {
          soundEngine.playStrike(true);
          logMsg = `${prev.opponent.name} lands ${
            prev.enemyChargingSpecial ? prev.opponent.signatureMove : 'Other World flurry'
          } for ${actualDamage.toLocaleString()} damage!${regenNote}${enemyRegenNote}`;
        }

        const enemyEntry: CombatLogEntry = {
          id: Math.random().toString(),
          turn: prev.turnCount,
          text: logMsg,
          type: logType,
          damage: actualDamage,
        };
        const nextLog = [enemyEntry, ...prev.combatLog].slice(0, 10);

        if (nextHp <= 0) {
          if (player.hasImmortality && !prev.immortalReviveUsed) {
            soundEngine.playTransform();
            const reviveHp = Math.round(prev.playerMaxHp * 0.5);
            const immEntry: CombatLogEntry = {
              id: Math.random().toString(),
              turn: prev.turnCount,
              text: `Eternal Immortality revives you on Grand Kai's ring (+${reviveHp.toLocaleString()} HP & Full Ki)!`,
              type: 'SENZU',
            };
            return {
              ...prev,
              enemyHp: nextEnemyHp,
              playerHp: reviveHp,
              playerKi: prev.playerMaxKi,
              isGuarding: false,
              enemyChargingSpecial: willChargeNext,
              enemyBracing: willBraceNext,
              immortalReviveUsed: true,
              turnCount: prev.turnCount + 1,
              turnBusy: false,
              combatLog: [immEntry, ...nextLog].slice(0, 10),
            };
          }

          soundEngine.playDefeat();
          const defeatEntry: CombatLogEntry = {
            id: Math.random().toString(),
            turn: prev.turnCount,
            text: `KNOCKOUT! ${prev.opponent.name} takes the ${prev.roundLabel} decision.`,
            type: 'SYSTEM',
          };
          return {
            ...prev,
            enemyHp: nextEnemyHp,
            playerHp: 0,
            playerKi: nextKi,
            isGuarding: false,
            enemyChargingSpecial: false,
            enemyBracing: false,
            turnCount: prev.turnCount + 1,
            turnBusy: false,
            outcome: 'DEFEAT',
            combatLog: [defeatEntry, ...nextLog].slice(0, 10),
          };
        }

        const warnEntry: CombatLogEntry | null = willChargeNext
          ? {
              id: Math.random().toString(),
              turn: prev.turnCount + 1,
              text: `${prev.opponent.name} gathers Ki for ${prev.opponent.signatureMove}!`,
              type: 'SYSTEM',
            }
          : willBraceNext
          ? {
              id: Math.random().toString(),
              turn: prev.turnCount + 1,
              text: `${prev.opponent.name} raises an Other World guard (-30% damage next turn).`,
              type: 'SYSTEM',
            }
          : null;

        return {
          ...prev,
          enemyHp: nextEnemyHp,
          playerHp: nextHp,
          playerKi: nextKi,
          isGuarding: false,
          enemyChargingSpecial: willChargeNext,
          enemyBracing: willBraceNext,
          turnCount: prev.turnCount + 1,
          turnBusy: false,
          combatLog: warnEntry ? [warnEntry, ...nextLog].slice(0, 10) : nextLog,
        };
      });
    }, 520);
  };

  const handlePlayerAction = (action: 'STRIKE' | 'HEAVY' | 'BLAST' | 'GUARD' | 'SENZU') => {
    if (!match || match.turnBusy || match.outcome !== 'ACTIVE') return;

    const form = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
    const plFactor = effectivePL / 1500;
    const playerRatio = effectivePL / Math.max(1, match.scaledPower);
    const offenseScale = Math.max(0.42, Math.min(2.4, Math.pow(playerRatio, 0.34)));

    if (action === 'SENZU') {
      if (player.senzuBeans <= 0) return;
      soundEngine.playVictory();
      onConsumeSenzuInBattle();
      const healHp = Math.max(1, match.playerMaxHp - match.playerHp);
      const entry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: match.turnCount,
        text: `Ate a Senzu Bean! Restored +${healHp.toLocaleString()} HP & Full Ki.`,
        type: 'SENZU',
      };
      triggerEnemyTurn(
        {
          ...match,
          playerHp: match.playerMaxHp,
          playerKi: match.playerMaxKi,
          isGuarding: false,
          combatLog: [entry, ...match.combatLog].slice(0, 10),
        },
        form.id
      );
      return;
    }

    if (action === 'GUARD') {
      soundEngine.playClick();
      const entry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: match.turnCount,
        text: `${raceSkills.guardName} stance raised! Bracing for impact & focusing Ki.`,
        type: 'GUARD',
      };
      triggerEnemyTurn(
        {
          ...match,
          isGuarding: true,
          combatLog: [entry, ...match.combatLog].slice(0, 10),
        },
        form.id
      );
      return;
    }

    if (action === 'HEAVY' && match.playerKi < raceSkills.ringKiCost) return;
    if (action === 'BLAST' && match.playerKi < raceSkills.blastKiCost) return;

    const opponentDodged =
      action === 'STRIKE' &&
      form.multiplier < 1_000_000 &&
      Math.random() < match.opponent.evadeChance * 0.6;

    if (opponentDodged) {
      soundEngine.playClick();
      const dodgeEntry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: match.turnCount,
        text: `${match.opponent.name} weaves past your ${raceSkills.strikeName}!`,
        type: 'EVADE',
      };
      triggerEnemyTurn(
        {
          ...match,
          isGuarding: false,
          combatLog: [dodgeEntry, ...match.combatLog].slice(0, 10),
        },
        form.id
      );
      return;
    }

    const mods = getCombatModifiers(player, form, { maxEvadeCap: 0.68 });
    const { effStats } = mods;
    let rawDmg = 0;
    let kiDelta = 0;
    let moveName = raceSkills.strikeName;

    if (action === 'STRIKE') {
      rawDmg =
        (68 + effStats.strength * 5.2) *
        Math.pow(plFactor, 0.5) *
        offenseScale *
        mods.kaiokenStrikeBonus *
        raceSkills.strikeMultiplier *
        effStats.spirit.strikeDamageMult;
      kiDelta = 15;
    } else if (action === 'HEAVY') {
      rawDmg =
        (96 + (effStats.strength * 4.2 + effStats.speed * 2.8)) *
        Math.pow(plFactor, 0.52) *
        offenseScale *
        mods.kaiokenStrikeBonus *
        effStats.spirit.strikeDamageMult;
      kiDelta = -raceSkills.ringKiCost;
      moveName = raceSkills.ringBlowName;
    } else {
      rawDmg =
        (115 + effStats.kiControl * 6.4) *
        Math.pow(plFactor, 0.53) *
        offenseScale *
        mods.blueBlastBonus *
        raceSkills.blastMultiplier *
        effStats.spirit.blastDamageMult;
      kiDelta = -raceSkills.blastKiCost;
      moveName = raceSkills.blastName;
    }

    const crit =
      Math.random() < Math.min(0.42, 0.08 + effStats.speed * 0.0005 + effStats.spirit.critBonus);
    const critMult = crit ? 1.45 : 1;
    const guardMult = match.enemyBracing ? 0.7 : 1;
    const armorDefMult = Math.max(0.75, 1 - match.opponent.defenseRating * 0.65);

    const damage = Math.max(
      25,
      Math.round(rawDmg * mods.godhoodDmgBonus * mods.raceDmgBonus * critMult * guardMult * armorDefMult)
    );
    const nextEnemyHp = Math.max(0, match.enemyHp - damage);
    const nextKi = Math.max(0, Math.min(match.playerMaxKi, match.playerKi + kiDelta));

    soundEngine.playStrike(crit || action === 'BLAST');
    onRecordDamage(damage);
    onGainFormMastery(form.id, action === 'BLAST' ? 4 : 3);

    let armorDropTriggered = match.enemyArmorDropped;
    let extraNote = '';
    if (
      match.opponent.id === 'ow_pikkon' &&
      !match.enemyArmorDropped &&
      nextEnemyHp > 0 &&
      nextEnemyHp <= match.enemyMaxHp * 0.6
    ) {
      armorDropTriggered = true;
      extraNote = ' Pikkon tears off his Weighted Armor (+14% Attack & Speed)!';
    }

    const hitEntry: CombatLogEntry = {
      id: Math.random().toString(),
      turn: match.turnCount,
      text: `${moveName}${crit ? ' (CRITICAL!)' : ''} blasts ${
        match.opponent.name
      } for ${damage.toLocaleString()} damage!${extraNote}`,
      type: 'PLAYER_ATTACK',
      damage,
    };

    if (nextEnemyHp <= 0) {
      soundEngine.playVictory();
      const winEntry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: match.turnCount,
        text: `KNOCKOUT! ${match.opponent.name} collapses onto Grand Kai's ring!`,
        type: 'SYSTEM',
      };
      setMatch({
        ...match,
        enemyHp: 0,
        enemyArmorDropped: armorDropTriggered,
        playerKi: nextKi,
        isGuarding: false,
        outcome: 'VICTORY',
        combatLog: [winEntry, hitEntry, ...match.combatLog].slice(0, 10),
      });
      return;
    }

    triggerEnemyTurn(
      {
        ...match,
        enemyHp: nextEnemyHp,
        enemyArmorDropped: armorDropTriggered,
        playerKi: nextKi,
        isGuarding: false,
        combatLog: [hitEntry, ...match.combatLog].slice(0, 10),
      },
      form.id
    );
  };

  if (phase === 'MATCH' && match) {
    const enemyHpPct = Math.max(0, Math.min(100, (match.enemyHp / match.enemyMaxHp) * 100));
    const playerHpPct = Math.max(0, Math.min(100, (match.playerHp / match.playerMaxHp) * 100));
    const playerKiPct = Math.max(0, Math.min(100, (match.playerKi / match.playerMaxKi) * 100));
    const qMeta = OTHERWORLD_QUADRANT_META[match.opponent.quadrant];

    return (
      <section className="space-y-5">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
          {/* Grand Kai Planet Arena Header */}
          <div className="relative h-44 w-full overflow-hidden bg-slate-900">
            {!arenaImgFailed ? (
              <img
                src={ASSETS.wastelandArena}
                alt="Grand Kai Otherworld Tournament Arena"
                referrerPolicy="no-referrer"
                onError={() => setArenaImgFailed(true)}
                className="h-full w-full object-cover opacity-35"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-b from-indigo-950 to-slate-950" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-[#0B101B]/65 to-transparent" />

            <div className="relative z-10 flex h-full flex-col justify-between p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono-tabular font-semibold text-amber-300">
                  Otherworld Tournament #{bracket?.edition ?? nextEdition} · {match.roundLabel} · Turn {match.turnCount}
                </span>
                <span className={`font-semibold ${qMeta.accentText}`}>
                  {qMeta.label} · {match.opponent.archetype.replace('_', ' ')}
                </span>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl border-2 font-display text-lg text-white shrink-0"
                    style={{
                      borderColor: match.opponent.accentColor,
                      backgroundColor: `${match.opponent.accentColor}22`,
                    }}
                  >
                    {match.opponent.avatarInitials}
                  </div>
                  <div>
                    <h3 className="font-display text-2xl tracking-wide text-white">
                      {match.opponent.name}
                    </h3>
                    <p className="font-mono-tabular text-xs text-slate-300">
                      Power Level: <strong className="text-amber-300">{formatPowerNumber(match.scaledPower)}</strong> · {getOtherworldFighterAgeText(match.opponent, player.worldYear)}
                    </p>
                  </div>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-slate-300">
                  HP: {formatPowerNumber(match.enemyHp)} / {formatPowerNumber(match.enemyMaxHp)}
                </span>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-5">
            {/* Health & Ki Gauges */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-rose-300">{match.opponent.name} HP</span>
                  <span className="font-mono-tabular text-slate-300">
                    {Math.round(enemyHpPct)}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-rose-500 transition-all duration-200"
                    style={{ width: `${enemyHpPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  {match.enemyChargingSpecial
                    ? `Charging ${match.opponent.signatureMove}! Guard recommended.`
                    : match.enemyBracing
                    ? 'Defensive stance active (-30% damage taken).'
                    : match.opponent.specialPerk}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-emerald-300">
                    {player.warriorName} ({activeForm.shortName})
                  </span>
                  <span className="font-mono-tabular text-slate-300">
                    {formatPowerNumber(match.playerHp)} / {formatPowerNumber(match.playerMaxHp)} HP
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                    style={{ width: `${playerHpPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-sky-300">
                  <span>Battle Ki</span>
                  <span className="font-mono-tabular">
                    {Math.round(match.playerKi)} / {match.playerMaxKi}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-sky-400 transition-all duration-200"
                    style={{ width: `${playerKiPct}%` }}
                  />
                </div>
              </div>
            </div>

            <BattleLog entries={match.combatLog} />

            {match.outcome === 'ACTIVE' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <button
                    type="button"
                    disabled={match.turnBusy}
                    onClick={() => handlePlayerAction('STRIKE')}
                    className="flex flex-col items-start rounded-lg border border-amber-500/40 bg-amber-500/15 p-3 text-left hover:bg-amber-500/25 disabled:opacity-45 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <Swords className="h-3.5 w-3.5" />
                      {raceSkills.strikeName}
                    </span>
                    <span className="text-[11px] text-slate-300 mt-1">+15 Ki</span>
                  </button>

                  <button
                    type="button"
                    disabled={match.turnBusy || match.playerKi < raceSkills.ringKiCost}
                    onClick={() => handlePlayerAction('HEAVY')}
                    className="flex flex-col items-start rounded-lg border border-orange-500/40 bg-orange-500/15 p-3 text-left hover:bg-orange-500/25 disabled:opacity-45 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-orange-300">
                      <Flame className="h-3.5 w-3.5" />
                      {raceSkills.ringBlowName}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-slate-300 mt-1">
                      -{raceSkills.ringKiCost} Ki
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={match.turnBusy || match.playerKi < raceSkills.blastKiCost}
                    onClick={() => handlePlayerAction('BLAST')}
                    className="flex flex-col items-start rounded-lg border border-sky-500/40 bg-sky-500/15 p-3 text-left hover:bg-sky-500/25 disabled:opacity-45 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                      <Zap className="h-3.5 w-3.5" />
                      {raceSkills.blastName}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-slate-300 mt-1">
                      -{raceSkills.blastKiCost} Ki
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={match.turnBusy}
                    onClick={() => handlePlayerAction('GUARD')}
                    className="flex flex-col items-start rounded-lg border border-emerald-500/40 bg-emerald-500/15 p-3 text-left hover:bg-emerald-500/25 disabled:opacity-45 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <Shield className="h-3.5 w-3.5" />
                      {raceSkills.guardName}
                    </span>
                    <span className="text-[11px] text-slate-300 mt-1">-62% Dmg · +18 Ki</span>
                  </button>

                  <button
                    type="button"
                    disabled={match.turnBusy || player.senzuBeans <= 0}
                    onClick={() => handlePlayerAction('SENZU')}
                    className="flex flex-col items-start rounded-lg border border-teal-500/40 bg-teal-500/15 p-3 text-left hover:bg-teal-500/25 disabled:opacity-45 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-teal-300">
                      <HeartPulse className="h-3.5 w-3.5" />
                      Senzu Bean ({player.senzuBeans})
                    </span>
                    <span className="text-[11px] text-slate-300 mt-1">Full HP &amp; Ki</span>
                  </button>
                </div>

                {/* Mid-Match Transformation Shift */}
                <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3 space-y-2">
                  <p className="text-[11px] font-semibold text-slate-400">
                    Mid-Match Form Shift ({activeRace.shortName})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {raceForms
                      .filter((f) => player.unlockedForms.includes(f.id))
                      .map((rawForm) => {
                        const f = getFormById(rawForm.id, player.raceId, player.kaiokenMultiplier);
                        const isActive = player.activeFormId === f.id;
                        const attempt = getTransformationAttemptInfo(player, f);
                        return (
                          <button
                            key={f.id}
                            type="button"
                            disabled={match.turnBusy || isActive || !attempt.meetsReqs}
                            onClick={() => handleMatchFormShift(f.id)}
                            className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              isActive
                                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                                : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white disabled:opacity-40'
                            }`}
                          >
                            {f.shortName} ({f.multiplier.toLocaleString()}x)
                          </button>
                        );
                      })}
                  </div>
                  {isKaiokenFormId(activeForm.id) && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] text-rose-300 font-semibold">Kaioken:</span>
                      {[10, 20, 50, 100].map((mult) => (
                        <button
                          key={mult}
                          type="button"
                          disabled={match.turnBusy}
                          onClick={() => onSelectKaiokenMultiplier(mult)}
                          className={`rounded px-2 py-0.5 font-mono-tabular text-[11px] font-semibold ${
                            player.kaiokenMultiplier === mult
                              ? 'bg-red-500 text-white'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          x{mult}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-amber-500/40 bg-[#0B101B] p-4">
                <div>
                  <p className="font-display text-xl text-white">
                    {match.outcome === 'VICTORY'
                      ? `${match.roundLabel} Victory!`
                      : `Eliminated in the ${match.roundLabel}`}
                  </p>
                  <p className="text-xs text-slate-400">
                    {match.outcome === 'VICTORY'
                      ? match.roundIndex === 2
                        ? `You conquered ${match.opponent.name} to become Grand Kai's Champion!`
                        : `Advance to the ${match.roundIndex === 0 ? 'Semifinals' : 'Grand Finals'} (+65% HP recovered).`
                      : `${match.opponent.name} advances to the next round.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAdvanceFromMatch}
                  className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0"
                >
                  {match.outcome === 'VICTORY' && match.roundIndex < 2
                    ? 'Continue to Next Round'
                    : 'View Final Standings'}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (phase === 'BRACKET' && bracket) {
    const roundOpponent =
      bracket.roundIndex === 0
        ? bracket.entrants[0]
        : bracket.roundIndex === 1
        ? bracket.sfOpponent
        : bracket.finalOpponent;

    return (
      <section className="space-y-5">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl tracking-wide text-white">
                Otherworld Tournament #{bracket.edition} · Live Bracket
              </h2>
              <p className="text-xs text-slate-400">
                Grand Kai&apos;s Planet · {bracket.scalingMode === 'BALANCED' ? 'Balanced Sparring' : 'Canon Power'} · Carry HP:{' '}
                <strong className="font-mono-tabular text-emerald-300">
                  {formatPowerNumber(bracket.playerCarryHp)} / {formatPowerNumber(bracket.playerMaxHp)}
                </strong>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!player.isDead && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setBracket(null);
                    setPhase('LOBBY');
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  Return to Lobby
                </button>
              )}
              <button
                type="button"
                disabled={!player.isDead}
                onClick={startCurrentRoundMatch}
                className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                <Swords className="h-4 w-4" />
                {!player.isDead
                  ? 'Afterlife Required to Fight'
                  : `Fight ${bracket.roundIndex === 0 ? 'Quarterfinal' : bracket.roundIndex === 1 ? 'Semifinal' : 'Grand Final'} vs ${roundOpponent?.name}`}
              </button>
            </div>
          </div>

          {!player.isDead && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/45 bg-amber-950/25 px-4 py-3 text-xs text-amber-200">
              <span>
                Your spirit returned to the living world. Only departed warriors in the Afterlife may compete in Grand Kai&apos;s Otherworld Tournament.
              </span>
              {onGoToSagaBattles && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onGoToSagaBattles();
                  }}
                  className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0"
                >
                  Challenge Saga Rivals
                </button>
              )}
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-3">
            {/* Quarterfinals */}
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-2.5">
              <p className="font-display text-sm tracking-wider text-amber-300">Quarterfinals</p>
              <div className={`rounded border p-2.5 text-xs ${bracket.roundIndex === 0 ? 'border-amber-400/70 bg-amber-500/10' : 'border-emerald-500/40 bg-emerald-500/10'}`}>
                <p className="font-semibold text-white">{player.warriorName} vs {bracket.entrants[0].name}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {bracket.roundIndex === 0 ? 'Ready to Fight' : `${player.warriorName} advances`}
                </p>
              </div>
              {bracket.qfResults.map((res, idx) => (
                <div key={idx} className="rounded border border-slate-800 bg-slate-900/70 p-2.5 text-xs">
                  <p className="text-slate-300">{res.fighterA.name} vs {res.fighterB.name}</p>
                  <p className="text-[11px] text-emerald-300 mt-0.5">
                    Winner: {res.winner.name} ({res.method})
                  </p>
                </div>
              ))}
            </div>

            {/* Semifinals */}
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-2.5">
              <p className="font-display text-sm tracking-wider text-sky-300">Semifinals</p>
              <div className={`rounded border p-2.5 text-xs ${bracket.roundIndex === 1 ? 'border-amber-400/70 bg-amber-500/10' : 'border-slate-800 bg-slate-900/70'}`}>
                <p className="font-semibold text-white">
                  {bracket.roundIndex >= 1 ? player.warriorName : 'QF1 Winner'} vs {bracket.sfOpponent?.name ?? 'TBD'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {bracket.roundIndex < 1 ? 'Awaiting QF1' : bracket.roundIndex === 1 ? 'Up Next' : `${player.warriorName} advances`}
                </p>
              </div>
              <div className="rounded border border-slate-800 bg-slate-900/70 p-2.5 text-xs">
                <p className="text-slate-300">
                  {bracket.qfResults[1].winner.name} vs {bracket.qfResults[2].winner.name}
                </p>
                <p className="text-[11px] text-emerald-300 mt-0.5">
                  {bracket.sfOtherResult
                    ? `Winner: ${bracket.sfOtherResult.winner.name}`
                    : 'Runs alongside Semifinal 1'}
                </p>
              </div>
            </div>

            {/* Grand Final */}
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-2.5">
              <p className="font-display text-sm tracking-wider text-emerald-300">Grand Kai Final</p>
              <div className={`rounded border p-2.5 text-xs ${bracket.roundIndex === 2 ? 'border-amber-400/70 bg-amber-500/10' : 'border-slate-800 bg-slate-900/70'}`}>
                <p className="font-semibold text-white">
                  {bracket.roundIndex === 2 ? `${player.warriorName} vs ${bracket.finalOpponent?.name}` : 'SF1 Winner vs SF2 Winner'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {bracket.roundIndex === 2 ? 'Grand Championship Bout' : 'Finals await'}
                </p>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                Winning the Grand Final crowns you Champion of all four Galaxies and grants a personal training blessing from Grand Kai.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (phase === 'SUMMARY' && completedSummary) {
    const isChamp = completedSummary.playerPlacement === 'Grand Kai Champion';
    return (
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-emerald-400/50 bg-emerald-500/15">
            <Trophy className={`h-7 w-7 ${isChamp ? 'text-amber-400' : 'text-emerald-300'}`} />
          </div>
          <div>
            <h2 className="font-display text-2xl tracking-wide text-white">
              {isChamp
                ? `Grand Kai Champion — Edition #${completedSummary.edition}!`
                : `Finished as ${completedSummary.playerPlacement}`}
            </h2>
            <p className="text-xs text-slate-400">
              Champion: <strong className="text-amber-300">{completedSummary.championName}</strong> · Final Opponent:{' '}
              {completedSummary.finalOpponentName} · {completedSummary.winMethod}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
            <p className="text-slate-400">Zeni Purse</p>
            <p className="font-mono-tabular text-lg font-bold text-amber-300">
              +{completedSummary.prizeZeni.toLocaleString()}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
            <p className="text-slate-400">Base Power Reward</p>
            <p className="font-mono-tabular text-lg font-bold text-emerald-300">
              +{formatPowerNumber(completedSummary.prizePowerBoost)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
            <p className="text-slate-400">Realm Status</p>
            <p className="font-semibold text-sky-300">
              {completedSummary.inAfterlife ? 'Afterlife Halo (+15%)' : 'Returned to Earth'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCompletedSummary(null);
              setBracket(null);
              setPhase('LOBBY');
            }}
            className="rounded-lg bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
          >
            Return to Otherworld Lobby
          </button>
          <button
            type="button"
            onClick={onGoToTrainingDojo}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap"
          >
            Train in Kai Chambers
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Header Card */}
      <div className="rounded-xl border border-emerald-500/40 bg-gradient-to-b from-[#0A1F1C] to-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl tracking-wide text-white">
              Otherworld Tournament · Grand Kai&apos;s Planet
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Battle legendary spirits from the North, South, East, and West Quadrants in a balanced 8-fighter championship. Exclusively open to departed warriors currently in the Afterlife.
            </p>
          </div>
          <div className="text-right font-mono-tabular text-xs shrink-0">
            <p className="text-slate-400">
              Edition: <strong className="text-white">#{nextEdition}</strong>
            </p>
            <p className="text-slate-400">
              Titles Won: <strong className="text-emerald-300">{player.otherworldWins ?? 0}</strong> · Entries: {player.otherworldEntered ?? 0}
            </p>
          </div>
        </div>

        {player.isDead ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-amber-400/50 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              <strong>Other World Halo Active:</strong> Your spirit qualifies for Grand Kai&apos;s Championship (+15% Zeni &amp; Base PL prize bonus)!
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/45 bg-amber-950/25 px-4 py-3">
            <div className="flex items-start gap-2.5">
              <Lock className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-amber-100">
                  Afterlife Required to Participate
                </p>
                <p className="text-xs text-amber-200/85">
                  Only departed spirits in the 1-hour Afterlife may enter Grand Kai&apos;s Otherworld Tournament. Fall in battle against a stronger Saga rival to qualify.
                </p>
              </div>
            </div>
            {onGoToSagaBattles && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onGoToSagaBattles();
                }}
                className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0"
              >
                Challenge Saga Rivals
              </button>
            )}
          </div>
        )}

        {/* Scaling & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B101B] p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setScalingMode('BALANCED');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                scalingMode === 'BALANCED'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              Balanced Sparring (Recommended)
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setScalingMode('CANON');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                scalingMode === 'CANON'
                  ? 'bg-amber-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              Canon Power Tier
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReseedPool}
              className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Shuffle Bracket
            </button>
            <button
              type="button"
              onClick={handleAutoFillSeven}
              disabled={selectedIds.length >= 7}
              className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <Users className="h-3.5 w-3.5" />
              Auto-Fill 7 ({selectedIds.length}/7)
            </button>
            <button
              type="button"
              disabled={!player.isDead || selectedFighters.length !== 7}
              onClick={handleStartTournament}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <Trophy className="h-3.5 w-3.5" />
              {!player.isDead
                ? 'Afterlife Required to Enter'
                : `Enter Bracket (${selectedFighters.length}/7 Rivals)`}
            </button>
          </div>
        </div>

        {/* Quadrant Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'ALL', label: `All 4 Quadrants (${combinedPool.length})` },
              { id: 'NORTH', label: 'North Kai' },
              { id: 'SOUTH', label: 'South Kai' },
              { id: 'EAST', label: 'East Kai' },
              { id: 'WEST', label: 'West Kai' },
            ] as const
          ).map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setQuadrantFilter(q.id);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                quadrantFilter === q.id
                  ? 'bg-sky-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* Otherworld Fighters Grid */}
      <div className="grid gap-3 md:grid-cols-2">
        {filteredPool.map((fighter) => {
          const isSelected = selectedIds.includes(fighter.id);
          const isRoundOne = selectedIds[0] === fighter.id;
          const qMeta = OTHERWORLD_QUADRANT_META[fighter.quadrant];
          const previewStats = getBalancedOtherworldStats(
            fighter,
            player,
            effectivePL,
            isRoundOne ? 0 : 1,
            scalingMode
          );

          return (
            <article
              key={fighter.id}
              className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                isSelected
                  ? 'border-emerald-400/75 bg-[#0E1E1D]'
                  : 'border-slate-800 bg-[#111827]'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-lg border font-display text-base text-white shrink-0"
                      style={{
                        borderColor: fighter.accentColor,
                        backgroundColor: `${fighter.accentColor}22`,
                      }}
                    >
                      {fighter.avatarInitials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg tracking-wide text-white truncate">
                        {fighter.name}
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        <span className={`font-semibold ${qMeta.accentText}`}>{qMeta.label}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{fighter.archetype.replace('_', ' ')}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{getOtherworldFighterAgeText(fighter, player.worldYear)}</span>
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[11px] font-semibold text-slate-300 shrink-0">
                    {isRoundOne ? 'QF1 RIVAL' : isSelected ? 'SELECTED' : fighter.difficultyLabel}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{fighter.description}</p>

                <div className="text-[11px] text-slate-400 space-y-1 font-mono-tabular">
                  <p>
                    PL: <strong className="text-amber-300">{formatPowerNumber(previewStats.powerLevel)}</strong>
                    {' · '}HP: <strong className="text-rose-300">{formatPowerNumber(previewStats.maxHp)}</strong>
                    {' · '}Evade: <strong className="text-sky-300">{Math.round(fighter.evadeChance * 100)}%</strong>
                    {' · '}Def: <strong className="text-emerald-300">{Math.round(fighter.defenseRating * 100)}%</strong>
                  </p>
                  <p className="font-sans text-emerald-300/90">
                    Signature: <strong>{fighter.signatureMove}</strong> · {fighter.specialPerk}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleSelectFighter(fighter.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'border border-emerald-500/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                  {isSelected ? 'Selected' : 'Add to Bracket'}
                </button>
                {isSelected && !isRoundOne && (
                  <button
                    type="button"
                    onClick={() => handleSetRoundOneRival(fighter.id)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-[11px] font-semibold text-slate-300 hover:text-white whitespace-nowrap shrink-0"
                  >
                    Set as QF1 Rival
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Otherworld Championship History */}
      {(player.otherworldHistory ?? []).length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-lg text-white">
              <Award className="h-4 w-4 text-emerald-400" />
              Otherworld Championship Ledger
            </h3>
            <span className="font-mono-tabular text-xs text-slate-400">
              Your Age: {getPlayerAge(player)} yrs
            </span>
          </div>
          <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-[#0B101B]">
            {(player.otherworldHistory ?? []).slice(0, 6).map((rec) => (
              <div
                key={`${rec.edition}-${rec.championName}`}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-white">Edition #{rec.edition}</span>
                  <span className="text-slate-400">
                    {' · '}
                    {rec.playerPlacement} vs {rec.finalOpponentName} ({rec.winMethod})
                  </span>
                </div>
                <span className="font-mono-tabular font-semibold text-amber-300">
                  Champion: {rec.championName} · +{rec.prizeZeni.toLocaleString()} Zeni
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
