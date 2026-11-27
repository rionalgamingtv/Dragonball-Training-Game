import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Clock,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import {
  ASSETS,
  KAIOKEN_MULTIPLIERS,
  computePlayerMaxHp,
  formatPowerNumber,
  getCombatModifiers,
  getEffectivePowerLevel,
  getFormById,
  getFormsForRace,
  getMasteryLevel,
  getPlayerAge,
  getRaceById,
  getRaceCombatSkills,
  getTransformationAttemptInfo,
  isKaiokenFormId,
} from '../data/gameData';
import {
  TOP_PARTICIPANTS,
  TOP_UNIVERSES,
  getParticipantsByUniverse,
  getTopParticipantAgeText,
  getUniverseInfo,
} from '../data/tournamentOfPowerData';
import {
  PlayerProgress,
  SaiyanFormId,
  TopParticipant,
  TopUniverseNumber,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { BattleLog, CombatLogEntry } from './BattleLog';

export interface TopCompletionPayload {
  won: boolean;
  eliminationsByPlayer: number;
  universesErased: number;
  finalOpponentName: string;
  prizeZeni: number;
  prizePowerBoost: number;
  minutesSurvived: number;
}

interface TournamentOfPowerViewProps {
  player: PlayerProgress;
  onSelectForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onGainFormMastery: (formId: SaiyanFormId, amount: number) => void;
  onRecordDamage: (damage: number) => void;
  onCompleteTop: (result: TopCompletionPayload) => void;
  onGoToTrainingDojo: () => void;
  onGoToDragonBalls: () => void;
}

type TopScalingMode = 'BALANCED' | 'CANON';
type TopPhase = 'LOBBY' | 'ROYALE' | 'MATCH' | 'SUMMARY';

interface ActiveTopMatch {
  opponent: TopParticipant;
  scaledPower: number;
  enemyHp: number;
  enemyMaxHp: number;
  enemyAttack: number;
  enemyRingStability: number;
  playerHp: number;
  playerMaxHp: number;
  playerKi: number;
  playerMaxKi: number;
  playerRingStability: number;
  isGuarding: boolean;
  assistUsed: boolean;
  enemyChargingSpecial: boolean;
  enemyBracing: boolean;
  turnCount: number;
  turnBusy: boolean;
  outcome: 'ACTIVE' | 'WIN_KO' | 'WIN_RING_OUT' | 'LOSS_KO' | 'LOSS_RING_OUT';
  combatLog: CombatLogEntry[];
}

const TOTAL_TOP_MINUTES = 48;

export const TournamentOfPowerView: React.FC<TournamentOfPowerViewProps> = ({
  player,
  onSelectForm,
  onSelectKaiokenMultiplier,
  onGainFormMastery,
  onRecordDamage,
  onCompleteTop,
  onGoToTrainingDojo,
  onGoToDragonBalls,
}) => {
  const [phase, setPhase] = useState<TopPhase>('LOBBY');
  const [scalingMode, setScalingMode] = useState<TopScalingMode>('BALANCED');
  const [inspectUniverse, setInspectUniverse] = useState<TopUniverseNumber>(7);
  const [replacedU7Id, setReplacedU7Id] = useState<string>('top_u7_roshi');

  // Active Battle Royale State
  const [minutesRemaining, setMinutesRemaining] = useState<number>(TOTAL_TOP_MINUTES);
  const [eliminatedIds, setEliminatedIds] = useState<Set<string>>(() => new Set());
  const [erasedUniverses, setErasedUniverses] = useState<TopUniverseNumber[]>([]);
  const [playerEliminations, setPlayerEliminations] = useState<number>(0);
  const [playerCarryHp, setPlayerCarryHp] = useState<number>(500);
  const [playerMaxHp, setPlayerMaxHp] = useState<number>(500);
  const [royaleFeed, setRoyaleFeed] = useState<string[]>([]);
  const [offeredIds, setOfferedIds] = useState<string[]>([]);
  const [activeMatch, setActiveMatch] = useState<ActiveTopMatch | null>(null);
  const [summary, setSummary] = useState<TopCompletionPayload | null>(null);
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

  const handleTopFormShift = (formId: SaiyanFormId) => {
    const res = onSelectForm(formId);
    if (res && activeMatch) {
      const entry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: activeMatch.turnCount,
        text: res.message,
        type: 'SYSTEM',
      };
      setActiveMatch((prev) =>
        prev ? { ...prev, combatLog: [entry, ...prev.combatLog].slice(0, 10) } : prev
      );
    }
  };
  const u7Roster = useMemo(() => getParticipantsByUniverse(7), []);
  const inspectedRoster = useMemo(() => getParticipantsByUniverse(inspectUniverse), [inspectUniverse]);
  const inspectedUniverseInfo = useMemo(() => getUniverseInfo(inspectUniverse), [inspectUniverse]);

  const getScaledOpponentStats = (opp: TopParticipant, minsLeft: number, mode: TopScalingMode) => {
    if (mode === 'CANON') {
      const hp = Math.max(4000, Math.round(Math.pow(opp.canonPowerLevel, 0.72) * 1.3));
      const atk = Math.max(250, Math.round(320 + opp.difficultyTier * 2900));
      return {
        powerLevel: opp.canonPowerLevel,
        maxHp: hp,
        attackPower: atk,
      };
    }

    const myHp = computePlayerMaxHp(player);
    const progress = (TOTAL_TOP_MINUTES - minsLeft) / TOTAL_TOP_MINUTES; // 0..1
    const stageFactor = 0.68 + progress * 0.42 + (opp.difficultyTier - 5) * 0.03;
    const scaledPL = Math.max(1500, Math.round(effectivePL * Math.max(0.58, stageFactor)));
    const scaledHp = Math.max(
      900,
      Math.round(myHp * (0.85 + progress * 0.65 + opp.difficultyTier * 0.03))
    );
    const scaledAtk = Math.max(85, Math.round(myHp * (0.14 + progress * 0.08 + opp.difficultyTier * 0.004)));

    return {
      powerLevel: scaledPL,
      maxHp: scaledHp,
      attackPower: scaledAtk,
    };
  };

  const pickNextSectorOpponents = (elimSet: Set<string>, minsLeft: number): string[] => {
    const activeEnemies = TOP_PARTICIPANTS.filter(
      (p) => p.universe !== 7 && !elimSet.has(p.id)
    );
    if (activeEnemies.length === 0) return [];

    const elapsed = TOTAL_TOP_MINUTES - minsLeft;
    const currentWave: 1 | 2 | 3 = elapsed < 16 ? 1 : elapsed < 32 ? 2 : 3;

    const preferred = activeEnemies.filter((p) => p.waveStage <= currentWave);
    const pool = preferred.length >= 4 ? preferred : activeEnemies;
    const shuffled = [...pool].sort(() => Math.random() - 0.5);

    // Ensure distinct universes where possible and climax aces appear late
    const picked: TopParticipant[] = [];
    const usedUniverses = new Set<TopUniverseNumber>();
    for (const cand of shuffled) {
      if (picked.length >= 4) break;
      if (!usedUniverses.has(cand.universe)) {
        picked.push(cand);
        usedUniverses.add(cand.universe);
      }
    }
    for (const cand of shuffled) {
      if (picked.length >= 4) break;
      if (!picked.some((p) => p.id === cand.id)) {
        picked.push(cand);
      }
    }
    return picked.map((p) => p.id);
  };

  const startTournamentOfPower = () => {
    if (player.isDead) return;
    soundEngine.playTransform();
    const initialElims = new Set<string>();
    const maxHp = computePlayerMaxHp(player);
    const initialOffered = pickNextSectorOpponents(initialElims, TOTAL_TOP_MINUTES);

    setMinutesRemaining(TOTAL_TOP_MINUTES);
    setEliminatedIds(initialElims);
    setErasedUniverses([]);
    setPlayerEliminations(0);
    setPlayerCarryHp(maxHp);
    setPlayerMaxHp(maxHp);
    setRoyaleFeed([
      `Grand Priest: "The 48-minute Tournament of Power begins! 80 warriors across 8 Universes clash in the Null Realm!"`,
    ]);
    setOfferedIds(initialOffered);
    setInspectUniverse(11);
    setSummary(null);
    setPhase('ROYALE');
  };

  const activeU7Teammates = useMemo(() => {
    return u7Roster.filter((p) => p.id !== replacedU7Id && !eliminatedIds.has(p.id));
  }, [u7Roster, replacedU7Id, eliminatedIds]);

  const startMatchAgainst = (opponent: TopParticipant) => {
    soundEngine.playTransform();
    const scaled = getScaledOpponentStats(opponent, minutesRemaining, scalingMode);
    const intro: CombatLogEntry = {
      id: Math.random().toString(),
      turn: 1,
      text: `${opponent.name} (${getUniverseInfo(opponent.universe).name}) blocks your path on the Null Realm stones!`,
      type: 'SYSTEM',
    };

    setActiveMatch({
      opponent,
      scaledPower: scaled.powerLevel,
      enemyHp: scaled.maxHp,
      enemyMaxHp: scaled.maxHp,
      enemyAttack: scaled.attackPower,
      enemyRingStability: 100,
      playerHp: playerCarryHp,
      playerMaxHp,
      playerKi: player.maxKi,
      playerMaxKi: player.maxKi,
      playerRingStability: 100,
      isGuarding: false,
      assistUsed: false,
      enemyChargingSpecial: false,
      enemyBracing: false,
      turnCount: 1,
      turnBusy: false,
      outcome: 'ACTIVE',
      combatLog: [intro],
    });
    setPhase('MATCH');
  };

  const concludeTopRun = (
    won: boolean,
    elimsCount: number,
    erasedCount: number,
    finalOpponentName: string,
    minsLeft: number
  ) => {
    const minutesSurvived = TOTAL_TOP_MINUTES - minsLeft;
    const basePurse = Math.max(10000, Math.min(4000000, Math.round(Math.sqrt(effectivePL) * 240)));
    const progressRatio = Math.max(0.15, (erasedCount + elimsCount * 0.5) / 10);

    const prizeZeni = won
      ? basePurse
      : Math.round(basePurse * Math.min(0.65, progressRatio * 0.55));
    const prizePowerBoost = won
      ? Math.max(3000, Math.round(player.basePowerLevel * 0.22))
      : Math.max(500, Math.round(player.basePowerLevel * Math.min(0.12, progressRatio * 0.1)));

    const payload: TopCompletionPayload = {
      won,
      eliminationsByPlayer: elimsCount,
      universesErased: erasedCount,
      finalOpponentName,
      prizeZeni,
      prizePowerBoost,
      minutesSurvived,
    };

    setSummary(payload);
    setPhase('SUMMARY');
    onCompleteTop(payload);
  };

  const resolveBackgroundClashesAndAdvance = (
    defeatedEnemy: TopParticipant,
    nextPlayerHpAfterHeal: number
  ) => {
    const nextElims = new Set(eliminatedIds);
    nextElims.add(defeatedEnemy.id);
    const nextPlayerElimCount = playerEliminations + 1;
    const nextMinutes = Math.max(0, minutesRemaining - 4);
    const newFeedItems: string[] = [
      `${player.warriorName} (U7) eliminated ${defeatedEnemy.name} (U${defeatedEnemy.universe})!`,
    ];

    // Background battle royale eliminations (5 to 8 eliminations across the Void)
    const elapsed = TOTAL_TOP_MINUTES - nextMinutes;
    const currentWave: 1 | 2 | 3 = elapsed < 16 ? 1 : elapsed < 32 ? 2 : 3;
    const simCount = elapsed >= 36 ? 7 : 6;

    for (let i = 0; i < simCount; i++) {
      const remainingEnemies = TOP_PARTICIPANTS.filter(
        (p) => p.universe !== 7 && !nextElims.has(p.id)
      );
      if (remainingEnemies.length === 0) break;

      const remainingU7Allies = TOP_PARTICIPANTS.filter(
        (p) => p.universe === 7 && p.id !== replacedU7Id && !nextElims.has(p.id)
      );

      // 82% chance an enemy fighter is eliminated (by U7 ally or another rival universe), 18% chance a lower-tier U7 ally falls
      const eliminateEnemy = remainingU7Allies.length === 0 || Math.random() < 0.84;
      if (eliminateEnemy) {
        const wavePool = remainingEnemies.filter((p) => p.waveStage <= currentWave);
        const targetPool = wavePool.length > 0 ? wavePool : remainingEnemies;
        // Weight toward lower difficultyTier within current wave so aces like Jiren/Toppo/Hit last longest
        const sortedPool = [...targetPool].sort((a, b) => a.difficultyTier - b.difficultyTier);
        const pickIdx = Math.floor(Math.random() * Math.min(sortedPool.length, Math.max(2, Math.ceil(sortedPool.length * 0.65))));
        const victim = sortedPool[pickIdx];
        nextElims.add(victim.id);

        const attackers = TOP_PARTICIPANTS.filter(
          (p) => p.id !== replacedU7Id && p.universe !== victim.universe && !nextElims.has(p.id)
        );
        const attacker =
          remainingU7Allies.length > 0 && Math.random() < 0.55
            ? remainingU7Allies[Math.floor(Math.random() * remainingU7Allies.length)]
            : attackers[Math.floor(Math.random() * Math.max(1, attackers.length))];

        newFeedItems.push(
          attacker
            ? `${attacker.name} (U${attacker.universe}) knocked out ${victim.name} (U${victim.universe}).`
            : `${victim.name} (U${victim.universe}) dropped out of the Null Realm.`
        );
      } else {
        const sortedAllies = [...remainingU7Allies].sort((a, b) => a.difficultyTier - b.difficultyTier);
        const victim = sortedAllies[0];
        if (victim) {
          nextElims.add(victim.id);
          const attacker =
            remainingEnemies[Math.floor(Math.random() * remainingEnemies.length)];
          newFeedItems.push(
            `${attacker.name} (U${attacker.universe}) eliminated ${victim.name} (U7)!`
          );
        }
      }
    }

    // Check which enemy universes are now completely eliminated (0/10 left)
    const nextErased: TopUniverseNumber[] = [...erasedUniverses];
    for (const u of TOP_UNIVERSES) {
      if (u.universe === 7) continue;
      const members = getParticipantsByUniverse(u.universe);
      const anyLeft = members.some((m) => !nextElims.has(m.id));
      if (!anyLeft && !nextErased.includes(u.universe)) {
        nextErased.push(u.universe);
        newFeedItems.unshift(
          `ZEN-OH ERASURE: All 10 warriors of ${u.name} (${u.teamName}) were eliminated — ${u.name} has been ERASED!`
        );
      }
    }

    setEliminatedIds(nextElims);
    setErasedUniverses(nextErased);
    setPlayerEliminations(nextPlayerElimCount);
    setMinutesRemaining(nextMinutes);
    setPlayerCarryHp(nextPlayerHpAfterHeal);
    setRoyaleFeed((prev) => [...newFeedItems, ...prev].slice(0, 14));

    const remainingEnemiesTotal = TOP_PARTICIPANTS.filter(
      (p) => p.universe !== 7 && !nextElims.has(p.id)
    );

    if (remainingEnemiesTotal.length === 0) {
      concludeTopRun(
        true,
        nextPlayerElimCount,
        nextErased.length,
        defeatedEnemy.name,
        nextMinutes
      );
      setActiveMatch(null);
      return;
    }

    if (nextMinutes <= 0) {
      // Compare Universe 7 active count vs best rival Universe
      const u7ActiveCount =
        1 +
        TOP_PARTICIPANTS.filter(
          (p) => p.universe === 7 && p.id !== replacedU7Id && !nextElims.has(p.id)
        ).length;
      const bestEnemyCount = Math.max(
        ...TOP_UNIVERSES.filter((u) => u.universe !== 7).map(
          (u) => getParticipantsByUniverse(u.universe).filter((m) => !nextElims.has(m.id)).length
        )
      );
      const wonByTime = u7ActiveCount >= bestEnemyCount;
      concludeTopRun(
        wonByTime,
        nextPlayerElimCount,
        nextErased.length,
        defeatedEnemy.name,
        0
      );
      setActiveMatch(null);
      return;
    }

    setOfferedIds(pickNextSectorOpponents(nextElims, nextMinutes));
    setActiveMatch(null);
    setPhase('ROYALE');
  };

  const handleAdvanceFromMatch = () => {
    if (!activeMatch) return;
    const isWin = activeMatch.outcome === 'WIN_KO' || activeMatch.outcome === 'WIN_RING_OUT';

    if (!isWin) {
      concludeTopRun(
        false,
        playerEliminations,
        erasedUniverses.length,
        activeMatch.opponent.name,
        minutesRemaining
      );
      setActiveMatch(null);
      return;
    }

    const healedHp = Math.min(
      playerMaxHp,
      Math.max(1, activeMatch.playerHp + Math.round(playerMaxHp * 0.45))
    );
    resolveBackgroundClashesAndAdvance(activeMatch.opponent, healedHp);
  };

  const triggerEnemyTurn = (updated: ActiveTopMatch, formIdAtTurn: SaiyanFormId) => {
    const form = getFormById(formIdAtTurn, player.raceId, player.kaiokenMultiplier);
    setActiveMatch({ ...updated, turnBusy: true });

    enemyTimerRef.current = window.setTimeout(() => {
      setActiveMatch((prev) => {
        if (!prev || prev.outcome !== 'ACTIVE') return prev;

        const mods = getCombatModifiers(player, form, { maxEvadeCap: 0.65 });
        const { effStats, baseEvade, specialEvadeRetention } = mods;
        const totalEvade = prev.enemyChargingSpecial
          ? baseEvade * specialEvadeRetention
          : baseEvade;
        const dodged = Math.random() < totalEvade;

        const baseAtk = prev.enemyChargingSpecial
          ? prev.enemyAttack * 1.92
          : prev.enemyAttack * (0.94 + Math.random() * 0.24);
        const plRatio = prev.scaledPower / Math.max(1, getEffectivePowerLevel(player));
        const dmgScale = Math.max(0.55, Math.min(2.8, Math.pow(plRatio, 0.48)));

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

        const willChargeNext = !prev.enemyChargingSpecial && Math.random() < 0.35;
        const willBraceNext = !willChargeNext && Math.random() < 0.22;

        let logMsg = '';
        let logType: CombatLogEntry['type'] = 'BOSS_ATTACK';
        if (dodged) {
          soundEngine.playClick();
          logType = 'EVADE';
          logMsg = `Null Realm dodge! Evaded ${prev.opponent.name}'s ${
            prev.enemyChargingSpecial ? prev.opponent.signatureMove : 'assault'
          }.${regenNote}`;
        } else if (prev.isGuarding) {
          soundEngine.playStrike(false);
          logType = 'GUARD';
          logMsg = `Guarded ${
            prev.enemyChargingSpecial ? prev.opponent.signatureMove : 'strike'
          } — took ${actualDamage.toLocaleString()} dmg (-${ringPushTaken}% Ring Stability) & recovered +18 Ki.${regenNote}`;
        } else {
          soundEngine.playStrike(true);
          logMsg = `${prev.opponent.name} strikes with ${
            prev.enemyChargingSpecial ? prev.opponent.signatureMove : 'void combo'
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
            text: `RING OUT! ${prev.opponent.name} blasted you off the Null Realm platform!`,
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
            text: `ELIMINATED! Your energy ran dry against ${prev.opponent.name} — Grand Priest warps you to the stands.`,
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
              text: `${prev.opponent.name} is gathering energy for ${prev.opponent.signatureMove}!`,
              type: 'SYSTEM',
            }
          : willBraceNext
          ? {
              id: Math.random().toString(),
              turn: prev.turnCount + 1,
              text: `${prev.opponent.name} braces against the Void floor (-50% Ring Push next turn).`,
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
    }, 600);
  };

  const handlePlayerAction = (action: 'STRIKE' | 'RING_BLOW' | 'KAMEHAMEHA' | 'GUARD' | 'ASSIST') => {
    if (!activeMatch || activeMatch.turnBusy || activeMatch.outcome !== 'ACTIVE') return;

    const form = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
    const mods = getCombatModifiers(player, form, { maxEvadeCap: 0.65 });
    const { effStats, godhoodDmgBonus, raceDmgBonus } = mods;

    const currentEffectivePL = getEffectivePowerLevel(player);
    const plFactor = currentEffectivePL / 1500;
    const ratio = currentEffectivePL / Math.max(1, activeMatch.scaledPower);
    const offenseScale = Math.max(0.24, Math.min(1.28, Math.pow(ratio, 0.34)));
    const braceScale = activeMatch.enemyBracing ? 0.5 : 1;

    let nextEnemyHp = activeMatch.enemyHp;
    let nextEnemyRing = activeMatch.enemyRingStability;
    let nextPlayerKi = activeMatch.playerKi;
    let nextPlayerRing = activeMatch.playerRingStability;
    let isGuarding = false;
    let assistUsed = activeMatch.assistUsed;
    let actionLog = '';
    let logType: CombatLogEntry['type'] = 'PLAYER_ATTACK';

    if (action === 'STRIKE') {
      const dmg = Math.round(
        (44 + effStats.strength * 3.8) *
          Math.pow(plFactor, 0.46) *
          offenseScale *
          mods.kaiokenStrikeBonus *
          godhoodDmgBonus *
          raceDmgBonus *
          raceSkills.strikeMultiplier *
          effStats.spirit.strikeDamageMult *
          (0.92 + Math.random() * 0.16)
      );
      const push = Math.max(9, Math.round((17 + raceSkills.ringPushBonus + Math.random() * 6) * braceScale));
      nextEnemyHp = Math.max(0, activeMatch.enemyHp - dmg);
      nextEnemyRing = Math.max(0, activeMatch.enemyRingStability - push);
      nextPlayerKi = Math.min(activeMatch.playerMaxKi, activeMatch.playerKi + 12);
      soundEngine.playStrike(true);
      onRecordDamage(dmg);
      onGainFormMastery(form.id, 14);
      actionLog = `${raceSkills.strikeName} deals ${dmg.toLocaleString()} dmg and pushes ${activeMatch.opponent.name} -${push}% toward the edge! (+12 Ki)`;
    } else if (action === 'RING_BLOW') {
      if (activeMatch.playerKi < raceSkills.ringKiCost) return;
      nextPlayerKi = activeMatch.playerKi - raceSkills.ringKiCost;
      const dmg = Math.round(
        (52 + effStats.strength * 3.1) *
          Math.pow(plFactor, 0.45) *
          offenseScale *
          mods.kaiokenStrikeBonus *
          godhoodDmgBonus *
          raceDmgBonus *
          raceSkills.strikeMultiplier *
          effStats.spirit.strikeDamageMult *
          (0.94 + Math.random() * 0.14)
      );
      const push = Math.max(15, Math.round((31 + raceSkills.ringPushBonus + Math.random() * 9) * braceScale));
      nextEnemyHp = Math.max(0, activeMatch.enemyHp - dmg);
      nextEnemyRing = Math.max(0, activeMatch.enemyRingStability - push);
      soundEngine.playStrike(true);
      onRecordDamage(dmg);
      onGainFormMastery(form.id, 16);
      actionLog = `${raceSkills.ringBlowName} blasts ${activeMatch.opponent.name} back -${push}% Ring Stability (${dmg.toLocaleString()} dmg)!`;
    } else if (action === 'KAMEHAMEHA') {
      if (activeMatch.playerKi < raceSkills.blastKiCost) return;
      nextPlayerKi = activeMatch.playerKi - raceSkills.blastKiCost;
      const dmg = Math.round(
        (86 + effStats.kiControl * 5.6) *
          Math.pow(plFactor, 0.48) *
          offenseScale *
          mods.blueBlastBonus *
          godhoodDmgBonus *
          raceDmgBonus *
          raceSkills.blastMultiplier *
          effStats.spirit.blastDamageMult *
          (0.95 + Math.random() * 0.14)
      );
      const push = Math.max(11, Math.round((22 + raceSkills.ringPushBonus + Math.random() * 7) * braceScale));
      nextEnemyHp = Math.max(0, activeMatch.enemyHp - dmg);
      nextEnemyRing = Math.max(0, activeMatch.enemyRingStability - push);
      soundEngine.playKiBlast();
      onRecordDamage(dmg);
      onGainFormMastery(form.id, 20);
      actionLog = `${raceSkills.blastName} deals ${dmg.toLocaleString()} dmg and pushes -${push}% Ring Stability!`;
    } else if (action === 'ASSIST') {
      if (activeMatch.assistUsed || activeU7Teammates.length === 0) return;
      assistUsed = true;
      const helper = activeU7Teammates[Math.floor(Math.random() * activeU7Teammates.length)];
      const dmg = Math.round(
        (78 + effStats.kiControl * 4.5 + effStats.strength * 2.5) *
          Math.pow(plFactor, 0.47) *
          offenseScale *
          1.15
      );
      const push = Math.max(16, Math.round(28 * braceScale));
      nextEnemyHp = Math.max(0, activeMatch.enemyHp - dmg);
      nextEnemyRing = Math.max(0, activeMatch.enemyRingStability - push);
      if (helper.id === 'top_u7_17') {
        nextPlayerRing = Math.min(100, activeMatch.playerRingStability + 20);
      }
      soundEngine.playTransform();
      onRecordDamage(dmg);
      actionLog = `U7 Team Assist (${helper.name}): ${helper.assistLabel ?? helper.signatureMove} (-${dmg.toLocaleString()} HP, -${push}% Ring Stability)!`;
    } else if (action === 'GUARD') {
      isGuarding = true;
      logType = 'GUARD';
      nextPlayerRing = Math.min(100, activeMatch.playerRingStability + 10);
      soundEngine.playClick();
      actionLog = `${raceSkills.guardName} anchored (+10% Ring Stability) — bracing for impact.`;
    }

    const playerEntry: CombatLogEntry = {
      id: Math.random().toString(),
      turn: activeMatch.turnCount,
      text: actionLog,
      type: logType,
    };

    const updated: ActiveTopMatch = {
      ...activeMatch,
      enemyHp: nextEnemyHp,
      enemyRingStability: nextEnemyRing,
      playerKi: nextPlayerKi,
      playerRingStability: nextPlayerRing,
      isGuarding,
      assistUsed,
      enemyBracing: false,
      combatLog: [playerEntry, ...activeMatch.combatLog].slice(0, 10),
    };

    if (nextEnemyRing <= 0) {
      soundEngine.playVictory();
      const winEntry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: activeMatch.turnCount,
        text: `RING OUT! ${activeMatch.opponent.name} tumbles into the Void stands!`,
        type: 'SYSTEM',
      };
      setActiveMatch({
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
        turn: activeMatch.turnCount,
        text: `KNOCKED OFF STAGE! ${activeMatch.opponent.name} has been eliminated!`,
        type: 'SYSTEM',
      };
      setActiveMatch({
        ...updated,
        outcome: 'WIN_KO',
        turnBusy: false,
        combatLog: [winEntry, ...updated.combatLog].slice(0, 10),
      });
      return;
    }

    triggerEnemyTurn(updated, form.id);
  };

  // SUMMARY SCREEN
  if (phase === 'SUMMARY' && summary) {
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
                  Tournament of Power · World of Void (Null Realm)
                </p>
                <h2 className="font-display text-3xl tracking-wide text-white">
                  {summary.won
                    ? 'Universe 7 Wins the Tournament of Power!'
                    : `Eliminated in the Null Realm (${summary.minutesSurvived} Min)`}
                </h2>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
              <p className="text-xs text-slate-400">Personal KOs</p>
              <p className="font-mono-tabular text-xl font-bold text-amber-300 mt-0.5">
                {summary.eliminationsByPlayer}
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
              <p className="text-xs text-slate-400">Universes Erased</p>
              <p className="font-mono-tabular text-xl font-bold text-rose-300 mt-0.5">
                {summary.universesErased} / 7
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
              <p className="text-xs text-slate-400">Grand Priest Purse</p>
              <p className="font-mono-tabular text-xl font-bold text-emerald-400 mt-0.5">
                +{summary.prizeZeni.toLocaleString()} Z
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
              <p className="text-xs text-slate-400">Base Power Bonus</p>
              <p className="font-mono-tabular text-xl font-bold text-sky-300 mt-0.5">
                +{formatPowerNumber(summary.prizePowerBoost)} PL
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-300">
            {summary.won
              ? `Final rival ${summary.finalOpponentName} fell off the Void pillar! Universe 7 wins the Super Dragon Balls wish and preserves all Universes.`
              : `Your run ended against ${summary.finalOpponentName} after surviving ${summary.minutesSurvived} minutes of the 48-minute survival clash.`}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSummary(null);
                setPhase('LOBBY');
              }}
              className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              Return to Tournament Lobby
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onGoToTrainingDojo();
              }}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              Train Stronger in Dojo
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ACTIVE NULL REALM MATCH
  if (phase === 'MATCH' && activeMatch) {
    const playerHpPct = Math.max(0, Math.min(100, (activeMatch.playerHp / activeMatch.playerMaxHp) * 100));
    const playerKiPct = Math.max(0, Math.min(100, (activeMatch.playerKi / activeMatch.playerMaxKi) * 100));
    const enemyHpPct = Math.max(0, Math.min(100, (activeMatch.enemyHp / activeMatch.enemyMaxHp) * 100));
    const matchEnded = activeMatch.outcome !== 'ACTIVE';
    const matchWon = activeMatch.outcome === 'WIN_KO' || activeMatch.outcome === 'WIN_RING_OUT';
    const oppUniverse = getUniverseInfo(activeMatch.opponent.universe);

    return (
      <section className="space-y-5">
        <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
          <div className="relative min-h-[290px] w-full overflow-hidden p-5 flex flex-col justify-between gap-6">
            {!arenaImgFailed ? (
              <img
                src={ASSETS.tournamentOfPowerArena}
                alt="Tournament of Power Null Realm"
                referrerPolicy="no-referrer"
                onError={() => setArenaImgFailed(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
              />
            ) : (
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-purple-950 to-slate-950" />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/60 to-[#0B101B]/45" />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-amber-300">
                Tournament of Power · {minutesRemaining}:00 Left · Universe 7 vs {oppUniverse.name}
              </span>
              <span className="text-slate-300">
                Null Realm Rules · No Flight · No Senzu · Ring Out Eliminates
              </span>
            </div>

            <div className="relative z-10 grid gap-4 md:grid-cols-2">
              {/* Player Status */}
              <div className="rounded-lg border border-slate-700/80 bg-[#0B101B]/90 p-3.5 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className={`font-display text-lg tracking-wide truncate ${activeForm.accentText}`}>
                    {player.warriorName} (U7 · {getPlayerAge(player)} yrs · {activeForm.shortName})
                  </span>
                  <span className="font-mono-tabular text-xs text-slate-300 shrink-0">
                    PL {formatPowerNumber(effectivePL)}
                  </span>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">HP</span>
                    <span className="font-mono-tabular text-slate-200">
                      {activeMatch.playerHp.toLocaleString()} / {activeMatch.playerMaxHp.toLocaleString()}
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
                        {Math.round(activeMatch.playerKi)}/{activeMatch.playerMaxKi}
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
                          activeMatch.playerRingStability <= 30
                            ? 'text-rose-400 font-semibold'
                            : 'text-amber-300'
                        }`}
                      >
                        {activeMatch.playerRingStability}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          activeMatch.playerRingStability <= 30 ? 'bg-rose-500' : 'bg-amber-400'
                        }`}
                        style={{ width: `${activeMatch.playerRingStability}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Opponent Status */}
              <div className="rounded-lg border border-slate-700/80 bg-[#0B101B]/90 p-3.5 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-lg tracking-wide text-rose-300 truncate">
                    {activeMatch.opponent.name} (U{activeMatch.opponent.universe} · {getTopParticipantAgeText(activeMatch.opponent, player.worldYear)})
                  </span>
                  <span className="font-mono-tabular text-xs text-slate-300 shrink-0">
                    PL {formatPowerNumber(activeMatch.scaledPower)}
                  </span>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">
                      {activeMatch.opponent.role}
                      {activeMatch.enemyChargingSpecial
                        ? ' · CHARGING'
                        : activeMatch.enemyBracing
                        ? ' · ANCHORED'
                        : ''}
                    </span>
                    <span className="font-mono-tabular text-slate-200">
                      {activeMatch.enemyHp.toLocaleString()} / {activeMatch.enemyMaxHp.toLocaleString()}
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
                      {oppUniverse.teamName} · Void Edge Stability
                    </span>
                    <span
                      className={`font-mono-tabular ${
                        activeMatch.enemyRingStability <= 30
                          ? 'text-emerald-400 font-semibold'
                          : 'text-amber-300'
                      }`}
                    >
                      {activeMatch.enemyRingStability}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all duration-200"
                      style={{ width: `${activeMatch.enemyRingStability}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <BattleLog entries={activeMatch.combatLog} />
          </div>

          <div className="border-t border-slate-800 bg-[#111827] p-4 space-y-4">
            {!matchEnded ? (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  <button
                    type="button"
                    disabled={activeMatch.turnBusy}
                    onClick={() => handlePlayerAction('STRIKE')}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-3 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <Swords className="h-4 w-4 shrink-0" />
                    <span className="truncate">{raceSkills.strikeName}</span>
                  </button>
                  <button
                    type="button"
                    disabled={activeMatch.turnBusy || activeMatch.playerKi < raceSkills.ringKiCost}
                    onClick={() => handlePlayerAction('RING_BLOW')}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-3 py-3 text-xs font-bold text-slate-950 hover:bg-orange-400 disabled:opacity-45 transition-colors whitespace-nowrap"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {raceSkills.ringBlowName} ({raceSkills.ringKiCost})
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={activeMatch.turnBusy || activeMatch.playerKi < raceSkills.blastKiCost}
                    onClick={() => handlePlayerAction('KAMEHAMEHA')}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-3 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45 transition-colors whitespace-nowrap"
                  >
                    <Zap className="h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {raceSkills.blastName} ({raceSkills.blastKiCost})
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={activeMatch.turnBusy || activeMatch.assistUsed || activeU7Teammates.length === 0}
                    onClick={() => handlePlayerAction('ASSIST')}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-3 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-40 transition-colors whitespace-nowrap"
                  >
                    <Users className="h-4 w-4 shrink-0" />
                    U7 Assist ({activeU7Teammates.length})
                  </button>
                  <button
                    type="button"
                    disabled={activeMatch.turnBusy}
                    onClick={() => handlePlayerAction('GUARD')}
                    className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-3 py-3 text-xs font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <Shield className="h-4 w-4 shrink-0" />
                    <span className="truncate">{raceSkills.guardName}</span>
                  </button>
                </div>

                <p className="text-[11px] text-slate-400">
                  {activeRace.shortName} Null Realm Arts ({raceSkills.perkNote})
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
                            disabled={activeMatch.turnBusy || player.activeFormId === f.id}
                            onClick={() => handleTopFormShift(f.id)}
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
                        disabled={activeMatch.turnBusy || player.kaiokenMultiplier <= 5}
                        onClick={() => onSelectKaiokenMultiplier(player.kaiokenMultiplier - 5)}
                        className="rounded border border-red-900/70 bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                      >
                        -5x
                      </button>
                      <select
                        aria-label="Kaioken Multiplier"
                        disabled={activeMatch.turnBusy}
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
                        disabled={activeMatch.turnBusy || player.kaiokenMultiplier >= 100}
                        onClick={() => onSelectKaiokenMultiplier(player.kaiokenMultiplier + 5)}
                        className="rounded border border-red-900/70 bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                      >
                        +5x
                      </button>
                      {[10, 20, 50, 100].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          disabled={activeMatch.turnBusy}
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
                      {matchWon
                        ? `${activeMatch.opponent.name} Eliminated from the Null Realm!`
                        : `Eliminated by ${activeMatch.opponent.name}`}
                    </p>
                    <p className="text-xs text-slate-400">
                      {matchWon
                        ? 'Advancing 4 minutes along the Battle Royale clock (+45% HP & Full Ki recovered).'
                        : 'Your Universe 7 run ends here — rewards calculated from Universes erased and KOs.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAdvanceFromMatch}
                  className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                >
                  {matchWon ? 'Continue Battle Royale' : 'View Final Standings'}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // ACTIVE BATTLE ROYALE SECTOR VIEW
  if (phase === 'ROYALE') {
    const totalRemaining =
      1 +
      TOP_PARTICIPANTS.filter((p) => p.id !== replacedU7Id && !eliminatedIds.has(p.id)).length;
    const offeredFighters = offeredIds
      .map((id) => TOP_PARTICIPANTS.find((p) => p.id === id))
      .filter((p): p is TopParticipant => Boolean(p));

    return (
      <section className="space-y-5">
        {/* Royale Top Status */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-amber-400">
                World of Void · {8 - erasedUniverses.length} / 8 Universes Standing
              </p>
              <h2 className="font-display text-2xl tracking-wide text-white">
                Tournament of Power · Battle Royale
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                <span>Warriors Left: {totalRemaining} / 80</span>
                <span aria-hidden="true"> · </span>
                <span>Your Eliminations: {playerEliminations}</span>
                <span aria-hidden="true"> · </span>
                <span>Your HP: {playerCarryHp.toLocaleString()} / {playerMaxHp.toLocaleString()}</span>
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/40 bg-[#0B101B] px-4 py-2.5 text-center shrink-0">
              <p className="text-[11px] text-slate-400 flex items-center gap-1 justify-center">
                <Clock className="h-3.5 w-3.5 text-amber-400" />
                Time Left
              </p>
              <p className="font-mono-tabular text-2xl font-bold text-amber-400">
                {minutesRemaining}:00
              </p>
            </div>
          </div>

          {/* 8 Universe Standings Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {TOP_UNIVERSES.map((u) => {
              const members = getParticipantsByUniverse(u.universe);
              const activeCount =
                u.universe === 7
                  ? 1 + members.filter((m) => m.id !== replacedU7Id && !eliminatedIds.has(m.id)).length
                  : members.filter((m) => !eliminatedIds.has(m.id)).length;
              const isErased = erasedUniverses.includes(u.universe);
              const isSelected = inspectUniverse === u.universe;

              return (
                <button
                  key={u.universe}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setInspectUniverse(u.universe);
                  }}
                  className={`rounded-lg border p-2.5 text-left transition-colors ${
                    isErased
                      ? 'border-slate-800/70 bg-slate-950/60 opacity-55'
                      : isSelected
                      ? `${u.borderColor} bg-slate-900`
                      : 'border-slate-800 bg-[#0B101B] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-xs font-bold ${isErased ? 'text-slate-500' : u.accentText}`}>
                      {u.name}
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-slate-200">
                      {isErased ? 'ERASED' : `${activeCount}/10`}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{u.teamName}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Next Null Realm Clash Choices */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
          <h3 className="font-display text-xl tracking-wide text-white">
            Select Your Next Null Realm Opponent
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            {offeredFighters.map((fighter) => {
              const u = getUniverseInfo(fighter.universe);
              const preview = getScaledOpponentStats(fighter, minutesRemaining, scalingMode);

              return (
                <article
                  key={fighter.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0B101B] p-4"
                >
                  <div className="space-y-2">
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
                          <h4 className="font-display text-lg text-white truncate">{fighter.name}</h4>
                          <p className="text-xs text-slate-400 truncate">
                            <span className={u.accentText}>{u.name}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="text-slate-300">{getTopParticipantAgeText(fighter, player.worldYear)}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{fighter.role}</span>
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tabular text-xs font-semibold text-amber-300 shrink-0">
                        PL {formatPowerNumber(preview.powerLevel)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{fighter.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => startMatchAgainst(fighter)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    Engage {fighter.name}
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        {/* Live Elimination Feed & Inspected Universe Participants */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-2.5">
            <h3 className="font-display text-lg text-white">Null Realm Elimination Feed</h3>
            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {royaleFeed.map((item, idx) => (
                <p
                  key={idx}
                  className={`rounded-md px-3 py-2 text-xs ${
                    item.startsWith('ZEN-OH')
                      ? 'bg-rose-950/50 border border-rose-500/40 text-rose-200 font-semibold'
                      : item.startsWith(player.warriorName)
                      ? 'bg-amber-950/30 border border-amber-500/30 text-amber-200'
                      : 'bg-[#0B101B] text-slate-300'
                  }`}
                >
                  {item}
                </p>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className={`font-display text-lg ${inspectedUniverseInfo.accentText}`}>
                {inspectedUniverseInfo.name} · {inspectedUniverseInfo.teamName}
              </h3>
              <span className="text-xs text-slate-400">
                GoD {inspectedUniverseInfo.destroyer}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-1">
              {inspectedRoster.map((p) => {
                const isReplaced = p.id === replacedU7Id;
                const isElim = eliminatedIds.has(p.id);
                return (
                  <div
                    key={p.id}
                    className={`rounded-md border px-2.5 py-1.5 text-xs ${
                      isElim
                        ? 'border-slate-800/60 bg-slate-950/60 text-slate-500 line-through'
                        : 'border-slate-800 bg-[#0B101B] text-slate-200'
                    }`}
                  >
                    <p className="font-semibold truncate">
                      {isReplaced ? `${player.warriorName} (You)` : p.name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {isReplaced ? 'Replaced ' + p.name : isElim ? 'Eliminated' : p.role}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // LOBBY & COMPLETE 80-FIGHTER CANON ROSTER EXPLORER
  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-purple-300">
              Dragon Ball Super · Null Realm (World of Void)
            </p>
            <h2 className="font-display text-2xl tracking-wide text-white">
              Tournament of Power · 8 Universes (80 Fighters)
            </h2>
            <p className="text-xs text-slate-400">
              <span>Championships Won: {player.topWins ?? 0}</span>
              <span aria-hidden="true"> · </span>
              <span>Entries: {player.topEntered ?? 0}</span>
              <span aria-hidden="true"> · </span>
              <span>48-Minute Battle Royale · Ring Out Rules · Universe Erasure</span>
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-1 shrink-0">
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
              Balanced ToP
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

        {player.isDead && (
          <div className="rounded-lg border border-amber-500/45 bg-amber-950/25 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-amber-200">
              Return from the Afterlife before entering the Tournament of Power!
            </p>
            {player.dragonBallsCollected.length >= 7 && (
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

        {/* Universe 7 Slot Selection + Launch */}
        <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg text-amber-300">
                Team Universe 7 Lineup ({player.warriorName} + 9 Canon Teammates)
              </h3>
              <p className="text-xs text-slate-400">
                Choose which Universe 7 member sits in reserve so {player.warriorName} enters as the 10th warrior. Active allies assist you in battle!
              </p>
            </div>
            <button
              type="button"
              disabled={player.isDead}
              onClick={startTournamentOfPower}
              className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              Enter Null Realm (48:00)
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {u7Roster.map((member) => {
              const isReplaced = replacedU7Id === member.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setReplacedU7Id(member.id);
                  }}
                  className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                    isReplaced
                      ? 'border-amber-400 bg-amber-500/15'
                      : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                  }`}
                >
                  <p className={`text-xs font-bold truncate ${isReplaced ? 'text-amber-300' : 'text-white'}`}>
                    {isReplaced ? `${player.warriorName}` : member.name}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {isReplaced ? `Takes ${member.name}'s slot` : member.role}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* All 8 Competing Universes & 80 Canon Participants Explorer */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-xl tracking-wide text-white">
            Official 8-Universe Roster Explorer
          </h3>
          <span className="text-xs text-slate-400">
            Click any Universe to inspect all 10 canon participants
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {TOP_UNIVERSES.map((u) => {
            const active = inspectUniverse === u.universe;
            return (
              <button
                key={u.universe}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setInspectUniverse(u.universe);
                }}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  active
                    ? `${u.borderColor} bg-slate-900`
                    : 'border-slate-800 bg-[#0B101B] hover:border-slate-700'
                }`}
              >
                <p className={`font-display text-base ${u.accentText}`}>{u.name}</p>
                <p className="text-xs text-slate-200 truncate">{u.teamName}</p>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  GoD {u.destroyer} · Kai {u.kai}
                </p>
              </button>
            );
          })}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div>
              <h4 className={`font-display text-xl ${inspectedUniverseInfo.accentText}`}>
                {inspectedUniverseInfo.name} — {inspectedUniverseInfo.teamName} (10 Fighters)
              </h4>
              <p className="text-xs text-slate-400">
                God of Destruction: {inspectedUniverseInfo.destroyer} · Supreme Kai: {inspectedUniverseInfo.kai} · Angel: {inspectedUniverseInfo.angel}
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {inspectedRoster.map((fighter) => (
              <div
                key={fighter.id}
                className="rounded-lg border border-slate-800 bg-[#111827] p-3 flex items-start gap-3"
              >
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-lg font-display text-sm font-bold text-white shrink-0"
                  style={{
                    backgroundColor: `${fighter.accentColor}26`,
                    border: `1px solid ${fighter.accentColor}88`,
                  }}
                >
                  {fighter.avatarInitials}
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-sm text-white truncate">{fighter.name}</p>
                    <span className="font-mono-tabular text-[11px] text-amber-300 shrink-0">
                      {formatPowerNumber(fighter.canonPowerLevel)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    {getTopParticipantAgeText(fighter, player.worldYear)} · {fighter.role} · {fighter.signatureMove}
                  </p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{fighter.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Past Tournament of Power Records */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-amber-400" />
          <h3 className="font-display text-lg tracking-wide text-white">
            Tournament of Power Records
          </h3>
        </div>
        {(player.topHistory ?? []).length === 0 ? (
          <p className="rounded-lg border border-slate-800 bg-[#0B101B] px-4 py-4 text-xs text-slate-400 text-center">
            No Tournament of Power runs recorded yet. Step into the Null Realm with Universe 7!
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {(player.topHistory ?? []).map((rec) => (
              <div
                key={rec.runNumber}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B101B] px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">
                    Run #{rec.runNumber} · {rec.won ? 'Universe 7 Victory' : `Eliminated (${rec.minutesSurvived}m)`}
                  </p>
                  <p className="text-slate-400 truncate">
                    {rec.eliminationsByPlayer} KOs · {rec.universesErased}/7 Erased · Final: {rec.finalOpponentName}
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
