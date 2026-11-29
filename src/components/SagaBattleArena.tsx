import React, { useEffect, useRef, useState } from 'react';
import { Clock, Crown, Flame, Ghost, HeartPulse, Shield, Sparkles, Swords, Trophy, Zap } from 'lucide-react';
import {
  AFTERLIFE_DURATION_MS,
  ASSETS,
  KAIOKEN_MULTIPLIERS,
  SAGA_BOSSES,
  Z_FIGHTERS,
  computeAfterlifeTickRates,
  computePlayerMaxHp,
  formatDurationClock,
  formatPowerNumber,
  getCombatModifiers,
  getEffectivePowerLevel,
  getFighterAgeText,
  getFormById,
  getFormsForRace,
  getMasteryLevel,
  getPlayerAge,
  getRaceById,
  getRaceCombatSkills,
  getScaledSagaBoss,
  getTransformationAttemptInfo,
  isKaiokenFormId,
  isSagaFighterInAfterlife,
} from '../data/gameData';
import { PLANET_BOSSES } from '../data/galaxyPlanets';
import { ActiveTab, PlayerProgress, SagaBoss, SaiyanFormId } from '../types/game';
import { soundEngine } from '../utils/sound';
import { QuickRouteBar } from './QuickRouteBar';

interface SagaBattleArenaProps {
  player: PlayerProgress;
  afterlifeSecondsLeft: number;
  initialBossId?: string;
  onConsumeInitialBoss?: () => void;
  onSelectForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onToggleAfterlifeAutoTraining: () => void;
  onBattleVictory: (boss: SagaBoss, triggeredZenkai: boolean) => void;
  onPlayerDeath: (boss: SagaBoss) => void;
  onConsumeSenzuInBattle: () => void;
  onGainFormMastery: (formId: SaiyanFormId, amount: number) => void;
  onRecordDamage: (damage: number) => void;
  onGoToTrainingDojo: () => void;
  onGoToOtherworldTraining?: () => void;
  onGoToOtherworldTournament?: () => void;
  onGoToDragonBalls: () => void;
  onGoToGalaxyMap?: () => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

import { CombatLogEntry, BattleLog } from './BattleLog';

interface ActiveBattleState {
  boss: SagaBoss;
  playerHp: number;
  playerMaxHp: number;
  playerKi: number;
  playerMaxKi: number;
  bossHp: number;
  isGuarding: boolean;
  bossChargingSpecial: boolean;
  bossBracing: boolean;
  enragePhaseTriggered: boolean;
  turnCount: number;
  senzuUsedCount: number;
  immortalReviveUsed: boolean;
  turnBusy: boolean;
  outcome: 'ACTIVE' | 'VICTORY' | 'DEFEAT';
  combatLog: CombatLogEntry[];
  zenkaiActivated: boolean;
}

type SagaFilter = 'ALL' | 'Z_FIGHTERS' | 'DBZ' | 'DBGT' | 'SUPER' | 'PLANETS' | 'AFTERLIFE';

export const SagaBattleArena: React.FC<SagaBattleArenaProps> = ({
  player,
  afterlifeSecondsLeft,
  initialBossId,
  onConsumeInitialBoss,
  onSelectForm,
  onSelectKaiokenMultiplier,
  onToggleAfterlifeAutoTraining,
  onBattleVictory,
  onPlayerDeath,
  onConsumeSenzuInBattle,
  onGainFormMastery,
  onRecordDamage,
  onGoToTrainingDojo,
  onGoToOtherworldTraining,
  onGoToOtherworldTournament,
  onGoToDragonBalls,
  onGoToGalaxyMap,
  onNavigateTab,
}) => {
  const [battle, setBattle] = useState<ActiveBattleState | null>(null);
  const [sagaFilter, setSagaFilter] = useState<SagaFilter>('ALL');
  const [arenaImgFailed, setArenaImgFailed] = useState(false);
  const [arenaNowMs, setArenaNowMs] = useState<number>(() => Date.now());
  const enemyTurnTimeoutRef = useRef<number | null>(null);
  const defeatHandledRef = useRef<boolean>(false);

  const zenoInAfterlife = Boolean(
    player.zenoAfterlifeEndsAt && player.zenoAfterlifeEndsAt > arenaNowMs
  );
  const zenoAfterlifeSecondsLeft = zenoInAfterlife
    ? Math.max(0, Math.ceil((player.zenoAfterlifeEndsAt! - arenaNowMs) / 1000))
    : 0;

  useEffect(() => {
    if (!player.zenoAfterlifeEndsAt) return;
    setArenaNowMs(Date.now());
    const id = window.setInterval(() => {
      setArenaNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [player.zenoAfterlifeEndsAt]);

  useEffect(() => {
    if (initialBossId && !battle) {
      const scaledSagaBosses = SAGA_BOSSES.map((b) =>
        getScaledSagaBoss(b, player.worldYear, player.sagaFighterTraining)
      );
      const scaledZFighters = Z_FIGHTERS.map((z) =>
        getScaledSagaBoss(z, player.worldYear, player.sagaFighterTraining)
      );
      const foundBoss = [...scaledSagaBosses, ...scaledZFighters, ...PLANET_BOSSES].find(
        (b) => b.id === initialBossId
      );
      if (foundBoss) {
        startBossBattle(foundBoss);
        onConsumeInitialBoss?.();
      }
    }
  }, [initialBossId, player.worldYear, player.sagaFighterTraining]);

  useEffect(() => {
    return () => {
      if (enemyTurnTimeoutRef.current !== null) {
        window.clearTimeout(enemyTurnTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (battle?.outcome === 'DEFEAT' && !defeatHandledRef.current) {
      defeatHandledRef.current = true;
      onPlayerDeath(battle.boss);
    }
  }, [battle, onPlayerDeath]);

  const activeRace = getRaceById(player.raceId);
  const raceSkills = getRaceCombatSkills(player.raceId);
  const raceForms = getFormsForRace(player.raceId);
  const activeForm = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
  const effectivePL = getEffectivePowerLevel(player);

  const handleBattleFormShift = (formId: SaiyanFormId) => {
    const res = onSelectForm(formId);
    if (res && battle) {
      const entry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: battle.turnCount,
        text: res.message,
        type: 'SYSTEM',
      };
      setBattle((prev) =>
        prev ? { ...prev, combatLog: [entry, ...prev.combatLog].slice(0, 10) } : prev
      );
    }
  };

  const startBossBattle = (boss: SagaBoss) => {
    if (player.isDead) return;
    if (boss.id === 'grand_zeno' && player.zenoAfterlifeEndsAt && player.zenoAfterlifeEndsAt > Date.now()) {
      return;
    }
    defeatHandledRef.current = false;
    soundEngine.playTransform();
    const maxHp = computePlayerMaxHp(player);
    const currentForm = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
    const isUndefeatableMythic =
      currentForm.multiplier >= 1_000_000 &&
      boss.id !== 'grand_priest' &&
      boss.id !== 'grand_zeno';
    const initialOutcome = isUndefeatableMythic ? 'VICTORY' : 'ACTIVE';
    const initialBossHp = isUndefeatableMythic ? 0 : boss.maxHp;

    if (isUndefeatableMythic) {
      soundEngine.playVictory();
      onBattleVictory(boss, false);
    }

    const initialEntry: CombatLogEntry = {
      id: Math.random().toString(),
      turn: 1,
      text: isUndefeatableMythic
        ? `Your transcendent ${currentForm.name} power instantly vaporizes ${boss.name}'s defenses! Absolute Victory!`
        : boss.isUndefeatable
        ? `${boss.name} floats into the arena! Warning: The Omni-King can NEVER be defeated.`
        : `${boss.name} enters the wasteland arena! (${formatPowerNumber(boss.powerLevel)} PL)`,
      type: 'SYSTEM',
    };
    setBattle({
      boss,
      playerHp: maxHp,
      playerMaxHp: maxHp,
      playerKi: player.maxKi,
      playerMaxKi: player.maxKi,
      bossHp: initialBossHp,
      isGuarding: false,
      bossChargingSpecial: false,
      bossBracing: false,
      enragePhaseTriggered: false,
      turnCount: 1,
      senzuUsedCount: 0,
      immortalReviveUsed: false,
      turnBusy: false,
      outcome: initialOutcome,
      combatLog: [initialEntry],
      zenkaiActivated: false,
    });
  };

  const triggerEnemyTurn = (currentState: ActiveBattleState, formIdAtTurn: SaiyanFormId) => {
    const form = getFormById(formIdAtTurn, player.raceId, player.kaiokenMultiplier);
    setBattle({ ...currentState, turnBusy: true });

    enemyTurnTimeoutRef.current = window.setTimeout(() => {
      setBattle((prev) => {
        if (!prev || prev.outcome !== 'ACTIVE') return prev;

        const enrageThreshold = prev.boss.difficultyTier >= 7 ? 0.6 : 0.5;
        const isEnraged = prev.bossHp <= prev.boss.maxHp * enrageThreshold;

        const isUndefeatablePlayerForm =
          form.multiplier >= 1_000_000 &&
          prev.boss.id !== 'grand_priest' &&
          prev.boss.id !== 'grand_zeno';

        const mods = getCombatModifiers(player, form, { maxEvadeCap: 0.68 });
        const { effStats, baseEvade, specialEvadeRetention } = mods;
        // Check autonomous dodge so players must still respect telegraphed specials
        const totalEvade = prev.bossChargingSpecial
          ? baseEvade * specialEvadeRetention
          : baseEvade;
        const dodged = isUndefeatablePlayerForm
          ? true
          : prev.boss.isUndefeatable
          ? false
          : Math.random() < totalEvade;

        const baseAttack = prev.bossChargingSpecial
          ? prev.boss.attackPower * (2.35 + prev.boss.difficultyTier * 0.055)
          : prev.boss.attackPower * (1.02 + Math.random() * 0.28);
        const enrageMult =
          prev.boss.id === 'vegeta' || prev.boss.id === 'zf_vegeta'
            ? 1.4
            : 1.28 + prev.boss.difficultyTier * 0.03;
        const rawDamage = Math.round(isEnraged ? baseAttack * enrageMult : baseAttack);

        const plRatio = prev.boss.powerLevel / Math.max(1, getEffectivePowerLevel(player));
        const dmgScale = prev.boss.isUndefeatable
          ? 6.5
          : Math.max(0.62, Math.min(3.4, Math.pow(plRatio, 0.56)));

        let actualDamage = dodged ? 0 : Math.round(rawDamage * dmgScale);

        const destructoPierce = prev.boss.id === 'zf_krillin' && prev.bossChargingSpecial;
        if (prev.isGuarding && !dodged) {
          const guardTakeRatio = destructoPierce
            ? 0.68
            : prev.boss.difficultyTier >= 6
            ? 0.42
            : 0.38;
          actualDamage = Math.round(actualDamage * guardTakeRatio);
        }

        // Kaioken recoil, SSG regen, Race regen, and Eternal Immortality regen
        let nextHp = Math.max(0, prev.playerHp - actualDamage);
        let regenNote = '';
        if (mods.ssgHealPct > 0 && nextHp > 0) {
          const heal = Math.round(prev.playerMaxHp * mods.ssgHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + heal);
          regenNote = ` God Ki restores +${heal.toLocaleString()} HP.`;
        }
        if (mods.raceHealPct > 0 && nextHp > 0) {
          const raceHeal = Math.round(prev.playerMaxHp * mods.raceHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + raceHeal);
          regenNote += ` ${activeRace.shortName} Regen +${raceHeal.toLocaleString()} HP.`;
        }
        if (mods.immortalHealPct > 0 && nextHp > 0) {
          const immortalHeal = Math.round(prev.playerMaxHp * mods.immortalHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + immortalHeal);
          regenNote += ` Immortality heals +${immortalHeal.toLocaleString()} HP.`;
        }
        if (mods.spiritHealPct > 0 && nextHp > 0) {
          const spiritHeal = Math.round(prev.playerMaxHp * mods.spiritHealPct);
          nextHp = Math.min(prev.playerMaxHp, nextHp + spiritHeal);
          regenNote += ` Grand Kai Spirit +${spiritHeal.toLocaleString()} HP.`;
        }
        if (form.hpDrainPerTurn > 0 && nextHp > 10) {
          nextHp = Math.max(1, nextHp - Math.round(prev.playerMaxHp * form.hpDrainPerTurn));
        }

        // Boss Regeneration (Cell & Piccolo 3% /3 turns, Buu 4% /3 turns, Grand Priest 1% /5 turns)
        let nextBossHp = prev.bossHp;
        let bossRegenNote = '';
        const canRegen =
          (prev.boss.id === 'cell' && prev.turnCount % 3 === 0) ||
          (prev.boss.id === 'zf_piccolo' && prev.turnCount % 3 === 0) ||
          (prev.boss.id === 'buu' && prev.turnCount % 3 === 0) ||
          (prev.boss.id === 'grand_priest' && prev.turnCount % 5 === 0);

        if (canRegen && prev.bossHp > 0 && prev.bossHp < prev.boss.maxHp) {
          const regenPct =
            prev.boss.id === 'grand_priest'
              ? 0.01
              : prev.boss.id === 'cell' || prev.boss.id === 'zf_piccolo'
              ? 0.03
              : 0.04;
          const bossHeal = Math.round(prev.boss.maxHp * regenPct);
          nextBossHp = Math.min(prev.boss.maxHp, prev.bossHp + bossHeal);
          bossRegenNote = ` ${prev.boss.name} regenerates +${bossHeal.toLocaleString()} HP!`;
        }

        // Ki drain (Human -20% drain, West Kai Spirit reduction, Android +5 Ki reactor, Baby Vegeta siphon, Jiren pressure)
        let nextKi = Math.max(0, prev.playerKi - mods.effectiveKiDrain);
        let kiDrainNote = '';
        if (mods.androidKiGain > 0) {
          nextKi = Math.min(prev.playerMaxKi, nextKi + mods.androidKiGain);
          kiDrainNote += ` (+${mods.androidKiGain} Reactor Ki)`;
        }
        if (prev.isGuarding) {
          nextKi = Math.min(prev.playerMaxKi, nextKi + 15);
        } else if (!dodged && prev.boss.id === 'baby_vegeta') {
          const siphon = 10;
          nextKi = Math.max(0, nextKi - siphon);
          kiDrainNote += ` (-${siphon} Ki siphoned)`;
        }
        if (prev.boss.id === 'jiren' && isEnraged) {
          nextKi = Math.max(0, nextKi - 8);
          kiDrainNote += ' (-8 Ki crushed by Jiren aura)';
        }

        // Will boss charge next turn or raise a Guard stance?
        const chargeChance = isEnraged
          ? 0.44 + prev.boss.difficultyTier * 0.03
          : 0.3 + prev.boss.difficultyTier * 0.022;
        const willChargeNext = !prev.bossChargingSpecial && Math.random() < chargeChance;
        const braceChance = Math.min(0.34, 0.16 + prev.boss.difficultyTier * 0.015);
        const willBraceNext = !willChargeNext && Math.random() < braceChance;

        let logMsg = '';
        let logType: CombatLogEntry['type'] = 'BOSS_ATTACK';
        if (dodged) {
          soundEngine.playClick();
          logType = 'EVADE';
          logMsg = `You evaded ${prev.boss.name}'s ${
            prev.bossChargingSpecial ? prev.boss.signatureMove : 'assault'
          }!${regenNote}${bossRegenNote}${kiDrainNote}`;
        } else if (prev.isGuarding) {
          soundEngine.playStrike(false);
          logType = 'GUARD';
          const pierceNote =
            prev.boss.id === 'zf_krillin' && prev.bossChargingSpecial
              ? ' (Destructo Disc sliced partially through Guard!)'
              : '';
          logMsg = `Guarded ${
            prev.bossChargingSpecial ? prev.boss.signatureMove : 'attack'
          }${pierceNote} — took ${actualDamage.toLocaleString()} damage and recovered +15 Ki.${regenNote}${bossRegenNote}${kiDrainNote}`;
        } else {
          soundEngine.playStrike(true);
          logMsg = `${prev.boss.name}${isEnraged ? ' (Enraged)' : ''} hits with ${
            prev.bossChargingSpecial ? prev.boss.signatureMove : 'fierce combo'
          } for ${actualDamage.toLocaleString()} damage!${regenNote}${bossRegenNote}${kiDrainNote}`;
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
            const immortalEntry: CombatLogEntry = {
              id: Math.random().toString(),
              turn: prev.turnCount,
              text: `Eternal Immortality surges! Your body refuses to fall (+${reviveHp.toLocaleString()} HP & Full Ki)!`,
              type: 'SENZU',
            };
            const immortalLog = [immortalEntry, ...nextLog].slice(0, 10);
            return {
              ...prev,
              bossHp: nextBossHp,
              playerHp: reviveHp,
              playerKi: prev.playerMaxKi,
              isGuarding: false,
              bossChargingSpecial: willChargeNext,
              bossBracing: willBraceNext,
              immortalReviveUsed: true,
              turnCount: prev.turnCount + 1,
              turnBusy: false,
              zenkaiActivated: player.raceId === 'saiyan',
              combatLog: immortalLog,
            };
          }

          soundEngine.playDefeat();
          const defeatEntry: CombatLogEntry = {
            id: Math.random().toString(),
            turn: prev.turnCount,
            text: `You fell in battle against ${prev.boss.name} and entered the Afterlife! Returning to Earth in ${formatDurationClock(
              Math.round(AFTERLIFE_DURATION_MS / 1000)
            )}.`,
            type: 'SYSTEM',
          };
          return {
            ...prev,
            bossHp: nextBossHp,
            playerHp: 0,
            playerKi: nextKi,
            isGuarding: false,
            bossChargingSpecial: false,
            bossBracing: false,
            turnCount: prev.turnCount + 1,
            turnBusy: false,
            outcome: 'DEFEAT',
            combatLog: [defeatEntry, ...nextLog].slice(0, 10),
          };
        }

        const triggeredZenkai =
          player.raceId === 'saiyan' &&
          (prev.zenkaiActivated || nextHp <= prev.playerMaxHp * 0.28);

        const warningEntry: CombatLogEntry | null = willChargeNext
          ? {
              id: Math.random().toString(),
              turn: prev.turnCount + 1,
              text: `Warning: ${prev.boss.name} is charging ${prev.boss.signatureMove}!`,
              type: 'SYSTEM',
            }
          : willBraceNext
          ? {
              id: Math.random().toString(),
              turn: prev.turnCount + 1,
              text: `${prev.boss.name} raises a Guard stance — Strike damage will be heavily reduced next turn!`,
              type: 'SYSTEM',
            }
          : null;

        return {
          ...prev,
          bossHp: nextBossHp,
          playerHp: nextHp,
          playerKi: nextKi,
          isGuarding: false,
          bossChargingSpecial: willChargeNext,
          bossBracing: willBraceNext,
          turnCount: prev.turnCount + 1,
          turnBusy: false,
          zenkaiActivated: triggeredZenkai,
          combatLog: warningEntry ? [warningEntry, ...nextLog].slice(0, 10) : nextLog,
        };
      });
    }, 620);
  };

  const applyBossDefenseAndCap = (
    rawDamage: number,
    currentBattle: ActiveBattleState,
    attackKind: 'STRIKE' | 'KAMEHAMEHA',
    playerRatio: number
  ): { finalDamage: number; nextBossHp: number; triggeredEnrage: boolean; note: string } => {
    const { boss, bossHp, bossBracing, enragePhaseTriggered } = currentBattle;

    if (boss.isUndefeatable) {
      return {
        finalDamage: 0,
        nextBossHp: boss.maxHp,
        triggeredEnrage: false,
        note: ' (Nullified — Grand Zeno cannot be defeated)',
      };
    }

    const enrageThreshold = boss.difficultyTier >= 7 ? 0.6 : 0.5;
    let dmg = rawDamage;
    const notes: string[] = [];

    if (boss.isNearImpossible) {
      dmg = Math.max(1, Math.round(dmg * 0.22));
      notes.push('Reduced by Angelic Aura');
    }

    if (bossBracing) {
      dmg = Math.round(dmg * (attackKind === 'STRIKE' ? 0.6 : 0.78));
      notes.push(attackKind === 'STRIKE' ? 'Blocked by Guard' : 'Partially Guarded');
    }

    // Anti-one-shot Battle Aura Cap: even vastly overpowered warriors cannot 1-shot a boss
    const basePctCap = boss.isNearImpossible
      ? 0.015
      : attackKind === 'KAMEHAMEHA'
      ? 0.28
      : 0.22;
    const overlevelBonusCap = boss.isNearImpossible
      ? playerRatio >= 1000
        ? 0.235
        : playerRatio >= 10
        ? 0.085
        : playerRatio >= 2
        ? 0.035
        : 0
      : playerRatio >= 10
      ? 0.1
      : playerRatio >= 3
      ? 0.05
      : 0;
    const maxSingleHit = Math.max(1, Math.round(boss.maxHp * (basePctCap + overlevelBonusCap)));

    if (dmg > maxSingleHit) {
      dmg = maxSingleHit;
      notes.push('Capped by Boss Battle Aura');
    }

    // First-time Enrage Phase Barrier prevents skipping the boss's Enrage phase in one blow
    const enrageFloorHp = Math.max(1, Math.floor(boss.maxHp * enrageThreshold));
    let triggeredEnrage = enragePhaseTriggered;
    if (!enragePhaseTriggered && bossHp > enrageFloorHp && bossHp - dmg <= enrageFloorHp) {
      dmg = Math.max(1, bossHp - enrageFloorHp);
      triggeredEnrage = true;
      notes.push(`${boss.name} unleashes an Enrage Shockwave!`);
    }

    const nextBossHp = Math.max(0, bossHp - dmg);
    return {
      finalDamage: dmg,
      nextBossHp,
      triggeredEnrage,
      note: notes.length > 0 ? ` (${notes.join(' · ')})` : '',
    };
  };

  const handlePlayerAction = (action: 'STRIKE' | 'KAMEHAMEHA' | 'GUARD' | 'SENZU') => {
    if (!battle || battle.turnBusy || battle.outcome !== 'ACTIVE') return;

    const form = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
    const mods = getCombatModifiers(player, form, { maxEvadeCap: 0.68 });
    const { effStats, godhoodDmgBonus, raceDmgBonus } = mods;
    const effectivePlayerPL = getEffectivePowerLevel(player);
    const plFactor = effectivePlayerPL / 1500;
    const playerRatio = effectivePlayerPL / Math.max(1, battle.boss.powerLevel);
    const playerOffenseScale = Math.max(0.18, Math.min(1.1, Math.pow(playerRatio, 0.3)));
    const bossEnrageThreshold = battle.boss.difficultyTier >= 7 ? 0.6 : 0.5;
    const bossEnraged = battle.bossHp <= battle.boss.maxHp * bossEnrageThreshold;
    const enragedAuraArmor =
      battle.boss.id === 'jiren' && bossEnraged
        ? 0.7
        : bossEnraged && battle.boss.difficultyTier >= 3
        ? 0.85
        : 1;

    let nextBossHp = battle.bossHp;
    let nextPlayerKi = battle.playerKi;
    let nextPlayerHp = battle.playerHp;
    let nextSenzuUsed = battle.senzuUsedCount;
    let nextEnrageTriggered = battle.enragePhaseTriggered;
    let isGuarding = false;
    let actionLog = '';
    let logType: CombatLogEntry['type'] = 'PLAYER_ATTACK';

    if (action === 'STRIKE') {
      const gokuEvaded = battle.boss.id === 'zf_goku' && Math.random() < 0.22;
      const angelEvaded = battle.boss.id === 'grand_priest' && Math.random() < 0.3;
      if (battle.boss.isUndefeatable) {
        soundEngine.playClick();
        nextBossHp = battle.boss.maxHp;
        nextPlayerKi = Math.min(battle.playerMaxKi, battle.playerKi + 11);
        actionLog = `${battle.boss.name} giggles and erases your ${raceSkills.strikeName}! (0 damage — Omni-King cannot be defeated)`;
        onGainFormMastery(form.id, 10);
      } else if (gokuEvaded || angelEvaded) {
        soundEngine.playClick();
        nextPlayerKi = Math.min(battle.playerMaxKi, battle.playerKi + 11);
        actionLog = angelEvaded
          ? `Grand Priest effortlessly sidesteps your ${raceSkills.strikeName} with Angelic Ultra Instinct! (+11 Ki)`
          : `Goku vanishes with Instant Transmission and dodges your ${raceSkills.strikeName}! (+11 Ki)`;
        onGainFormMastery(form.id, 10);
      } else {
        const rilldoArmorScale = battle.boss.id === 'rilldo' ? 0.75 : 1;
        const rawDmg = Math.round(
          (40 + effStats.strength * 3.8) *
            Math.pow(plFactor, 0.47) *
            playerOffenseScale *
            mods.kaiokenStrikeBonus *
            godhoodDmgBonus *
            raceDmgBonus *
            raceSkills.strikeMultiplier *
            effStats.spirit.strikeDamageMult *
            rilldoArmorScale *
            enragedAuraArmor *
            (0.92 + Math.random() * 0.16)
        );
        const capped = applyBossDefenseAndCap(rawDmg, battle, 'STRIKE', playerRatio);
        nextBossHp = capped.nextBossHp;
        nextEnrageTriggered = capped.triggeredEnrage;
        nextPlayerKi = Math.min(battle.playerMaxKi, battle.playerKi + 11);
        soundEngine.playStrike(true);
        actionLog = `${raceSkills.strikeName} deals ${capped.finalDamage.toLocaleString()} damage! (+11 Ki)${
          battle.boss.id === 'rilldo' ? ' (Resisted by Metal Alloy)' : ''
        }${capped.note}`;
        onRecordDamage(capped.finalDamage);
        onGainFormMastery(form.id, 14);
      }
    } else if (action === 'KAMEHAMEHA') {
      const kiCost = raceSkills.blastKiCost;
      if (battle.playerKi < kiCost) return;
      const rilldoMeltBonus = battle.boss.id === 'rilldo' ? 1.2 : 1;
      const rawDmg = Math.round(
        (82 + effStats.kiControl * 5.6) *
          Math.pow(plFactor, 0.49) *
          playerOffenseScale *
          mods.blueBlastBonus *
          godhoodDmgBonus *
          raceDmgBonus *
          raceSkills.blastMultiplier *
          effStats.spirit.blastDamageMult *
          rilldoMeltBonus *
          enragedAuraArmor *
          (0.95 + Math.random() * 0.14)
      );
      nextPlayerKi = battle.playerKi - kiCost;

      if (battle.boss.isUndefeatable) {
        soundEngine.playClick();
        nextBossHp = battle.boss.maxHp;
        actionLog = `${battle.boss.name} casually erases your ${raceSkills.blastName} from existence! (0 damage — Omni-King cannot be defeated)`;
      } else if (battle.boss.id === 'grand_priest' && Math.random() < 0.28) {
        soundEngine.playClick();
        actionLog = `Grand Priest phases cleanly around your ${raceSkills.blastName} with Autonomous Angel Instinct!`;
      } else if (battle.boss.id === 'super_17') {
        const chipDmg = Math.round(rawDmg * 0.15);
        const absorbedHeal = Math.round(battle.boss.maxHp * 0.05);
        nextBossHp = Math.min(battle.boss.maxHp, Math.max(1, battle.bossHp - chipDmg) + absorbedHeal);
        soundEngine.playDefeat();
        actionLog = `Super 17 absorbs your ${raceSkills.blastName}! Only ${chipDmg.toLocaleString()} damage and he heals +${absorbedHeal.toLocaleString()} HP — use ${raceSkills.strikeName}!`;
        onRecordDamage(chipDmg);
      } else {
        const capped = applyBossDefenseAndCap(rawDmg, battle, 'KAMEHAMEHA', playerRatio);
        nextBossHp = capped.nextBossHp;
        nextEnrageTriggered = capped.triggeredEnrage;
        soundEngine.playKiBlast();
        actionLog = `${raceSkills.blastName} blasts ${battle.boss.name} for ${capped.finalDamage.toLocaleString()} damage!${capped.note}`;
        onRecordDamage(capped.finalDamage);
      }
      onGainFormMastery(form.id, 20);
    } else if (action === 'GUARD') {
      isGuarding = true;
      logType = 'GUARD';
      soundEngine.playClick();
      actionLog = `${raceSkills.guardName} raised — bracing for impact & gathering Ki.`;
    } else if (action === 'SENZU') {
      if (player.senzuBeans <= 0 || battle.senzuUsedCount >= 2) return;
      onConsumeSenzuInBattle();
      nextPlayerHp = battle.playerMaxHp;
      nextPlayerKi = battle.playerMaxKi;
      nextSenzuUsed = battle.senzuUsedCount + 1;
      logType = 'SENZU';
      soundEngine.playVictory();
      actionLog = `Ate a Senzu Bean! HP & Ki restored (${2 - nextSenzuUsed} left this battle).`;
    }

    const playerEntry: CombatLogEntry = {
      id: Math.random().toString(),
      turn: battle.turnCount,
      text: actionLog,
      type: logType,
    };

    const updatedBattle: ActiveBattleState = {
      ...battle,
      bossHp: battle.boss.isUndefeatable ? battle.boss.maxHp : nextBossHp,
      playerKi: nextPlayerKi,
      playerHp: nextPlayerHp,
      senzuUsedCount: nextSenzuUsed,
      enragePhaseTriggered: nextEnrageTriggered,
      bossBracing: false,
      isGuarding,
      combatLog: [playerEntry, ...battle.combatLog].slice(0, 10),
    };

    if (!battle.boss.isUndefeatable && nextBossHp <= 0) {
      soundEngine.playVictory();
      onBattleVictory(battle.boss, battle.zenkaiActivated);
      const victoryEntry: CombatLogEntry = {
        id: Math.random().toString(),
        turn: battle.turnCount,
        text: `Victory! ${battle.boss.name} defeated (+${battle.boss.rewardZeni.toLocaleString()} Zeni).`,
        type: 'SYSTEM',
      };
      setBattle({
        ...updatedBattle,
        outcome: 'VICTORY',
        turnBusy: false,
        combatLog: [victoryEntry, ...updatedBattle.combatLog].slice(0, 10),
      });
      return;
    }

    triggerEnemyTurn(updatedBattle, form.id);
  };

  if (battle) {
    const playerHpPct = Math.max(0, Math.min(100, (battle.playerHp / battle.playerMaxHp) * 100));
    const playerKiPct = Math.max(0, Math.min(100, (battle.playerKi / battle.playerMaxKi) * 100));
    const bossHpPct = Math.max(0, Math.min(100, (battle.bossHp / battle.boss.maxHp) * 100));
    const enrageThreshold = battle.boss.difficultyTier >= 7 ? 0.6 : 0.5;
    const bossEnraged = battle.bossHp <= battle.boss.maxHp * enrageThreshold;
    const senzuRemainingThisBattle = Math.max(0, 2 - battle.senzuUsedCount);

    return (
      <section className="space-y-5">
        {/* Arena Stage */}
        <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
          <div className="relative min-h-[260px] w-full overflow-hidden p-5 flex flex-col justify-between gap-6">
            {!arenaImgFailed ? (
              <img
                src={ASSETS.wastelandArena}
                alt="Wasteland Battleground"
                referrerPolicy="no-referrer"
                onError={() => setArenaImgFailed(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
              />
            ) : (
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-950" />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/60 to-[#0B101B]/50" />

            {/* Top HUD: Rival vs Player */}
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
                    <span className="text-slate-300">
                      HP {battle.playerHp <= battle.playerMaxHp * 0.28 ? '· CRITICAL' : '· READY'}
                      {player.hasImmortality ? ' · IMMORTAL' : ''}
                      {player.hasGodhood ? ' · GODHOOD' : ''}
                    </span>
                    <span className="font-mono-tabular text-slate-200">
                      {battle.playerHp.toLocaleString()} / {battle.playerMaxHp.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        playerHpPct <= 28 ? 'bg-red-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${playerHpPct}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-400">Battle Ki</span>
                    <span className="font-mono-tabular text-sky-300">
                      {Math.round(battle.playerKi)} / {battle.playerMaxKi}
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

              {/* Boss Status */}
              <div className="rounded-lg border border-slate-700/80 bg-[#0B101B]/90 p-3.5 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-lg tracking-wide text-rose-300 truncate">
                    {battle.boss.name} · {getFighterAgeText(battle.boss, player.worldYear)}
                  </span>
                  <span className="font-mono-tabular text-xs text-slate-300 shrink-0">
                    {battle.boss.difficultyLabel} · PL{' '}
                    {battle.boss.isUndefeatable ? '∞' : formatPowerNumber(battle.boss.powerLevel)}
                  </span>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className={bossEnraged ? 'font-semibold text-amber-300' : 'text-slate-300'}>
                      Boss HP
                      {battle.boss.isUndefeatable
                        ? ' · IMMUNE'
                        : bossEnraged
                        ? ' · ENRAGED'
                        : ''}
                      {battle.bossChargingSpecial
                        ? ' · CHARGING'
                        : battle.bossBracing
                        ? ' · GUARDING'
                        : ' · ACTIVE'}
                    </span>
                    <span className="font-mono-tabular text-slate-200">
                      {battle.boss.isUndefeatable
                        ? '∞ / ∞'
                        : `${battle.bossHp.toLocaleString()} / ${battle.boss.maxHp.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        bossEnraged ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${bossHpPct}%` }}
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-400">
                  {battle.bossChargingSpecial
                    ? `Telegraph: Gathering energy for ${battle.boss.signatureMove} — Guard recommended!`
                    : battle.bossBracing
                    ? `Guard Stance: ${battle.boss.name} braces for impact (-40% Strike / -22% Blast damage).`
                    : battle.boss.id === 'super_17'
                    ? `Turn ${battle.turnCount} · Absorbs ${raceSkills.blastName} — ${raceSkills.strikeName} recommended`
                    : battle.boss.id === 'rilldo'
                    ? `Turn ${battle.turnCount} · Metal Alloy resists Strikes — ${raceSkills.blastName} recommended`
                    : `Turn ${battle.turnCount} · ${battle.boss.saga} · Signature: ${battle.boss.signatureMove}`}
                </p>
              </div>
            </div>

            {/* Combat Log Component */}
            <BattleLog entries={battle.combatLog} />
          </div>

          {/* Battle Controls or Outcome */}
          <div className="border-t border-slate-800 bg-[#111827] p-4 space-y-4">
            {battle.outcome === 'ACTIVE' ? (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <button
                    type="button"
                    disabled={battle.turnBusy}
                    onClick={() => handlePlayerAction('STRIKE')}
                    className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-3 py-3 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <Swords className="h-4 w-4 shrink-0" />
                    <span className="truncate">{raceSkills.strikeName}</span>
                  </button>
                  <button
                    type="button"
                    disabled={battle.turnBusy || battle.playerKi < raceSkills.blastKiCost}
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
                    disabled={battle.turnBusy}
                    onClick={() => handlePlayerAction('GUARD')}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-600 bg-slate-800 px-3 py-3 text-xs font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <Shield className="h-4 w-4 shrink-0" />
                    <span className="truncate">{raceSkills.guardName}</span>
                  </button>
                  <button
                    type="button"
                    disabled={battle.turnBusy || player.senzuBeans <= 0 || battle.senzuUsedCount >= 2}
                    onClick={() => handlePlayerAction('SENZU')}
                    className="flex items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-45 transition-colors whitespace-nowrap"
                  >
                    <HeartPulse className="h-4 w-4 shrink-0" />
                    Senzu ({player.senzuBeans} · {senzuRemainingThisBattle}/2)
                  </button>
                </div>

                <p className="text-[11px] text-slate-400">
                  {activeRace.shortName} Style ({raceSkills.perkNote})
                </p>

                {/* Mid-Battle Form Switch */}
                <div className="space-y-2 border-t border-slate-800/80 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-400 mr-1">Shift Form:</span>
                    {raceForms.filter((f) => player.unlockedForms.includes(f.id)).map((rawF) => {
                      const f = getFormById(rawF.id, player.raceId, player.kaiokenMultiplier);
                      const attempt = getTransformationAttemptInfo(player, f);
                      return (
                        <button
                          key={f.id}
                          type="button"
                          disabled={battle.turnBusy || player.activeFormId === f.id}
                          onClick={() => handleBattleFormShift(f.id)}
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
                    <button
                      type="button"
                      onClick={() => setBattle(null)}
                      className="ml-auto text-xs font-medium text-slate-400 hover:text-slate-200 underline underline-offset-4 whitespace-nowrap"
                    >
                      Retreat
                    </button>
                  </div>

                  {isKaiokenFormId(player.activeFormId) && (
                    <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/20 px-2.5 py-2">
                      <span className="text-[11px] font-semibold text-red-300 mr-1">
                        Kaioken Power:
                      </span>
                      <button
                        type="button"
                        disabled={battle.turnBusy || player.kaiokenMultiplier <= 5}
                        onClick={() => onSelectKaiokenMultiplier(player.kaiokenMultiplier - 5)}
                        className="rounded border border-red-900/70 bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                      >
                        -5x
                      </button>
                      <select
                        aria-label="Kaioken Multiplier"
                        disabled={battle.turnBusy}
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
                        disabled={battle.turnBusy || player.kaiokenMultiplier >= 100}
                        onClick={() => onSelectKaiokenMultiplier(player.kaiokenMultiplier + 5)}
                        className="rounded border border-red-900/70 bg-slate-900 px-2 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                      >
                        +5x
                      </button>
                      {[10, 20, 50, 100].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          disabled={battle.turnBusy}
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
                  <Trophy
                    className={`h-6 w-6 ${
                      battle.outcome === 'VICTORY' ? 'text-amber-400' : 'text-slate-500'
                    }`}
                  />
                  <div>
                    <p className="font-display text-xl text-white">
                      {battle.outcome === 'VICTORY'
                        ? `Victory over ${battle.boss.name}!`
                        : `You Perished Against ${battle.boss.name}`}
                    </p>
                    <p className="text-xs text-slate-400">
                      {battle.outcome === 'VICTORY'
                        ? `Earned +${battle.boss.rewardZeni.toLocaleString()} Zeni, +${battle.boss.rewardSenzu} Senzu, and +${formatPowerNumber(
                            battle.boss.rewardPowerBoost
                          )} Base PL${battle.zenkaiActivated && player.raceId === 'saiyan' ? ' + Zenkai Surge!' : '.'}`
                        : player.isDead
                        ? player.raceId === 'saiyan'
                          ? `Your spirit was sent to the Afterlife. Returning to Earth in ${formatDurationClock(afterlifeSecondsLeft)} (+10% Zenkai Revival PL upon return).`
                          : `Your spirit was sent to the Afterlife. Returning to Earth in ${formatDurationClock(afterlifeSecondsLeft)}.`
                        : 'You have returned from the Afterlife—rematch when ready!'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {battle.outcome === 'VICTORY' && battle.boss.id === 'grand_zeno' && zenoInAfterlife ? (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/45 bg-purple-500/15 px-3.5 py-2 text-xs font-semibold text-purple-200 whitespace-nowrap">
                      <Ghost className="h-3.5 w-3.5" />
                      Previous Zeno in Afterlife ({formatDurationClock(zenoAfterlifeSecondsLeft)})
                    </span>
                  ) : battle.outcome === 'VICTORY' || !player.isDead ? (
                    <button
                      type="button"
                      onClick={() => startBossBattle(battle.boss)}
                      className="rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0"
                    >
                      Fight Again
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setBattle(null);
                        onGoToTrainingDojo();
                      }}
                      className="rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0"
                    >
                      Train in Afterlife (+25%)
                    </button>
                  )}
                  {onGoToGalaxyMap && battle.boss.id.startsWith('planet_boss_') && (
                    <button
                      type="button"
                      onClick={() => {
                        setBattle(null);
                        onGoToGalaxyMap();
                      }}
                      className="rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 whitespace-nowrap shrink-0"
                    >
                      Return to Galaxy Map
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setBattle(null)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
                  >
                    {player.isDead ? 'Afterlife Status' : 'All Rivals'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (player.isDead) {
    const totalSecs = Math.round(AFTERLIFE_DURATION_MS / 1000);
    const pctDone = Math.max(0, Math.min(100, ((totalSecs - afterlifeSecondsLeft) / totalSecs) * 100));
    const autoRates = computeAfterlifeTickRates(player);
    const autoSession = player.afterlifeTraining;
    const autoEnabled = autoSession?.enabled ?? true;

    return (
      <section className="space-y-5">
        <div className="rounded-xl border border-amber-500/50 bg-gradient-to-b from-[#1A1A2E] to-[#111827] p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 rounded-md border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
                <Clock className="h-3.5 w-3.5" />
                Other World · King Kai&apos;s Planet
              </div>
              <h2 className="font-display text-2xl tracking-wide text-white pt-1">
                Your Spirit Is in the Afterlife
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                {player.deathCause === 'NATURAL'
                  ? `You passed away from ${player.afterlifeFallenTo ?? 'natural causes'}. Your spirit can only be restored to life after 1 hour in the Afterlife.`
                  : (
                    <>
                      {player.afterlifeFallenTo
                        ? `You fell in battle against ${player.afterlifeFallenTo}. `
                        : 'You fell in Saga combat. '}
                      {player.raceId === 'saiyan' ? (
                        <>
                          King Kai is automatically training your spirit until King Yemma returns you to Earth with a{' '}
                          <strong className="text-amber-300">+10% Base Power Zenkai Revival</strong>!
                        </>
                      ) : (
                        <>
                          King Kai is automatically training your spirit until King Yemma grants your return to Earth!
                        </>
                      )}
                    </>
                  )}
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/40 bg-[#0B101B] px-4 py-3 text-center shrink-0">
              <p className="text-[11px] font-medium text-slate-400">Revival Countdown</p>
              <p className="font-mono-tabular text-2xl font-bold text-amber-400">
                {formatDurationClock(afterlifeSecondsLeft)}
              </p>
            </div>
          </div>

          {/* Automatic Afterlife Training Readout */}
          <div className="rounded-xl border border-emerald-500/35 bg-[#0B101B]/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-emerald-400" />
                <span className="font-display text-base tracking-wide text-white">
                  Automatic Afterlife Training
                </span>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    autoEnabled
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {autoEnabled ? 'Active · Every 3s' : 'Paused'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onToggleAfterlifeAutoTraining();
                }}
                className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
              >
                {autoEnabled ? 'Pause Auto-Train' : 'Resume Auto-Train'}
              </button>
            </div>

            <p className="text-[11px] text-slate-400">
              Live Rate: <strong className="text-amber-300">+{formatPowerNumber(autoRates.powerGain)} PL / 3s</strong>
              {' · '}STR +{autoRates.strengthGain}/3s · KI +{autoRates.kiGain}/3s · SPD +{autoRates.speedGain}/3s · END +{autoRates.enduranceGain}/3s · Mastery +{autoRates.masteryGain}/3s
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <p className="text-[10px] text-slate-400">Base Power Gained</p>
                <p className="font-mono-tabular font-bold text-amber-300">
                  +{formatPowerNumber(autoSession?.powerLevelGained ?? 0)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <p className="text-[10px] text-slate-400">Strength</p>
                <p className="font-mono-tabular font-bold text-emerald-300">
                  +{(autoSession?.strengthGained ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <p className="text-[10px] text-slate-400">Ki Control</p>
                <p className="font-mono-tabular font-bold text-sky-300">
                  +{(autoSession?.kiControlGained ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <p className="text-[10px] text-slate-400">Speed</p>
                <p className="font-mono-tabular font-bold text-teal-300">
                  +{(autoSession?.speedGained ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <p className="text-[10px] text-slate-400">Endurance</p>
                <p className="font-mono-tabular font-bold text-rose-300">
                  +{(autoSession?.enduranceGained ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2">
                <p className="text-[10px] text-slate-400">Form Mastery</p>
                <p className="font-mono-tabular font-bold text-purple-300">
                  +{(autoSession?.masteryXpGained ?? 0).toLocaleString()} XP
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Crossing Snake Way back to Earth...</span>
              <span className="font-mono-tabular text-amber-300">{Math.round(pctDone)}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-300"
                style={{ width: `${pctDone}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {onGoToOtherworldTraining && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onGoToOtherworldTraining();
                }}
                className="flex items-center gap-2 rounded-lg bg-purple-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-purple-400 transition-colors whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4" />
                Open Otherworld Training (4 Kais)
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onGoToTrainingDojo();
              }}
              className="flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4" />
              Switch to Manual Training in Dojo (+25% Power)
            </button>
            {player.deathCause === 'NATURAL' ? (
              <span className="text-xs font-medium text-amber-300">
                Natural Death · Restored to life after 1 hour
              </span>
            ) : (
              player.dragonBallsCollected.length >= 7 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onGoToDragonBalls();
                  }}
                  className="flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
                >
                  Summon Shenron to Revive Immediately
                </button>
              )
            )}
          </div>
        </div>
      </section>
    );
  }

  const scaledSagaBosses = SAGA_BOSSES.map((b) =>
    getScaledSagaBoss(b, player.worldYear, player.sagaFighterTraining)
  );
  const scaledZFighters = Z_FIGHTERS.map((z) =>
    getScaledSagaBoss(z, player.worldYear, player.sagaFighterTraining)
  );
  const allRivals = [...scaledZFighters, ...scaledSagaBosses];
  const isBossInAfterlife = (b: SagaBoss) =>
    isSagaFighterInAfterlife(b, player.worldYear) || (b.id === 'grand_zeno' && zenoInAfterlife);
  const afterlifeRivals = allRivals.filter(isBossInAfterlife);
  const defeatableSagaBosses = scaledSagaBosses.filter((b) => !b.isUndefeatable);
  const defeatedSagaCount = defeatableSagaBosses.filter((b) =>
    player.defeatedBossIds.includes(b.id)
  ).length;
  const defeatedZFightersCount = scaledZFighters.filter((b) => player.defeatedBossIds.includes(b.id)).length;

  const filteredBosses =
    sagaFilter === 'PLANETS'
      ? PLANET_BOSSES
      : allRivals.filter((boss) => {
          const inAfterlife = isBossInAfterlife(boss);
          if (sagaFilter === 'AFTERLIFE') return inAfterlife;
          if (inAfterlife) return false;
          if (sagaFilter === 'ALL') return true;
          if (sagaFilter === 'Z_FIGHTERS') return boss.category === 'Z_FIGHTER';
          if (boss.category === 'Z_FIGHTER') return false;
          if (sagaFilter === 'DBGT') return boss.saga.startsWith('GT');
          if (sagaFilter === 'SUPER') return boss.saga.startsWith('Super') || boss.id === 'jiren';
          return !boss.saga.startsWith('GT') && !boss.saga.startsWith('Super') && boss.id !== 'jiren';
        });

  return (
    <section className="space-y-5">
      {(player.isGrandPriest || player.isGrandZeno) && (
        <div className="rounded-xl border border-purple-500/45 bg-gradient-to-r from-[#1A1330] via-[#15182B] to-[#111827] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Crown className="h-5 w-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-base tracking-wide text-white">
                Cosmic Throne Status:{' '}
                <span className="text-purple-300">
                  {player.isGrandZeno && player.isGrandPriest
                    ? 'Grand Zeno & Grand Priest'
                    : player.isGrandZeno
                    ? 'Permanent Grand Zeno'
                    : 'Grand Priest'}
                </span>
              </p>
              <p className="text-xs text-slate-300">
                {player.isGrandZeno
                  ? zenoInAfterlife
                    ? `Previous Zeno is banished to the Afterlife for ${formatDurationClock(zenoAfterlifeSecondsLeft)}.`
                    : 'Previous Zeno has returned from the Afterlife and can challenge you to reclaim his throne.'
                  : 'You hold the Grand Priest mantle until the Former Grand Priest defeats you in battle.'}
              </p>
            </div>
          </div>
          {player.isGrandZeno && player.isGrandPriest && (
            <span className="text-xs font-medium text-sky-300 shrink-0">
              Grand Priest mantle also active
            </span>
          )}
        </div>
      )}

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-white">Saga &amp; Z-Fighter Battles</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              <span>Saga Bosses: {defeatedSagaCount}/{defeatableSagaBosses.length}</span>
              <span aria-hidden="true"> · </span>
              <span>Z Fighters: {defeatedZFightersCount}/{Z_FIGHTERS.length}</span>
              <span aria-hidden="true"> · </span>
              <span>In Afterlife: {afterlifeRivals.length}</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">Your Effective Power</p>
            <p className="font-mono-tabular text-base font-bold text-amber-400">
              {formatPowerNumber(effectivePL)}
            </p>
          </div>
        </div>

        {onNavigateTab && (
          <QuickRouteBar
            title="Prepare or Claim Rewards:"
            onNavigate={onNavigateTab}
            routes={[
              { tab: 'DOJO', label: 'Training Dojo' },
              { tab: 'FORMS', label: 'Transformations' },
              { tab: 'TOURNAMENT', label: 'Tournaments' },
              { tab: 'DRAGON_BALLS', label: 'Dragon Balls' },
              { tab: 'MISSIONS', label: 'Daily Missions' },
              { tab: 'ACHIEVEMENTS', label: 'Achievements' },
            ]}
          />
        )}

        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-900/90 p-1 w-fit">
          {(
            [
              { id: 'ALL', label: 'All Living' },
              { id: 'Z_FIGHTERS', label: 'Z Fighters' },
              { id: 'DBZ', label: 'Dragon Ball Z' },
              { id: 'DBGT', label: 'GT Villains' },
              { id: 'SUPER', label: 'Dragon Ball Super' },
              { id: 'PLANETS', label: `Planet Bosses (${PLANET_BOSSES.length})` },
              { id: 'AFTERLIFE', label: `In Afterlife (${afterlifeRivals.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSagaFilter(tab.id);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                sagaFilter === tab.id
                  ? tab.id === 'AFTERLIFE'
                    ? 'bg-purple-500 text-white'
                    : 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredBosses.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 text-center text-xs text-slate-400">
          {sagaFilter === 'AFTERLIFE'
            ? `No mortal Saga Fighters or banished Omni-Kings are in the Afterlife right now (Timeline Age ${player.worldYear}).`
            : 'All rivals in this category have passed into the Afterlife—check the In Afterlife tab or the Otherworld Tournament!'}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredBosses.map((boss) => {
            const defeated = !boss.isUndefeatable && player.defeatedBossIds.includes(boss.id);
            const isZenoBanished = boss.id === 'grand_zeno' && zenoInAfterlife;
            const inAfterlife = isBossInAfterlife(boss);
            const displayBossName =
              boss.id === 'grand_zeno' && player.isGrandZeno
                ? 'Previous Zeno'
                : boss.id === 'grand_priest' && player.isGrandPriest
                ? 'Former Grand Priest'
                : boss.name;
            const readinessRatio = effectivePL / boss.powerLevel;
            const readinessText = boss.isUndefeatable
              ? 'Unbeatable'
              : boss.isNearImpossible && readinessRatio < 0.7
              ? 'Near-Impossible'
              : readinessRatio >= 1.15
              ? 'Advantage'
              : readinessRatio >= 0.7
              ? 'Even Match'
              : 'High Risk';

            return (
              <article
                key={boss.id}
                className={`flex flex-col justify-between rounded-xl border p-4 ${
                  inAfterlife
                    ? 'border-purple-500/40 bg-[#141428]'
                    : 'border-slate-800 bg-[#111827]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-lg font-display text-lg font-bold text-white shrink-0"
                        style={{ backgroundColor: `${boss.accentColor}26`, border: `1px solid ${boss.accentColor}88` }}
                      >
                        {boss.avatarInitials}
                      </div>
                      <div>
                        <h3 className="font-display text-xl tracking-wide text-white">
                          {displayBossName}
                        </h3>
                        <p className="text-xs text-slate-400">
                          <span>{boss.saga}</span>
                          {boss.activeFormName && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="font-semibold text-amber-300">{boss.activeFormName}</span>
                            </>
                          )}
                          {(boss.trainingLevel ?? 0) > 0 && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="text-emerald-300">Trained Lv.{boss.trainingLevel}</span>
                            </>
                          )}
                          <span aria-hidden="true"> · </span>
                          <span className={inAfterlife ? 'font-semibold text-purple-300' : 'text-slate-300'}>
                            {isZenoBanished
                              ? `Afterlife (${formatDurationClock(zenoAfterlifeSecondsLeft)})`
                              : getFighterAgeText(boss, player.worldYear)}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span
                            className={
                              boss.difficultyTier >= 9
                                ? 'font-semibold text-rose-400'
                                : boss.difficultyTier >= 5
                                ? 'font-semibold text-amber-300'
                                : 'text-slate-300'
                            }
                          >
                            {boss.difficultyLabel}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span className={boss.isUndefeatable ? 'font-semibold text-purple-300' : ''}>
                            {readinessText}
                          </span>
                        </p>
                      </div>
                    </div>

                    {inAfterlife ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-purple-300 whitespace-nowrap shrink-0">
                        <Ghost className="h-3.5 w-3.5" />
                        Afterlife
                      </span>
                    ) : boss.isUndefeatable ? (
                      <span className="text-xs font-semibold text-purple-300 whitespace-nowrap shrink-0">
                        Unbeatable
                      </span>
                    ) : defeated ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 whitespace-nowrap shrink-0">
                        <Trophy className="h-3.5 w-3.5" />
                        Cleared
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs leading-relaxed text-slate-300">
                    {isZenoBanished
                      ? `Banished to the Afterlife after losing the Grand Zeno throne! Returns in ${formatDurationClock(
                          zenoAfterlifeSecondsLeft
                        )} to fight for his position.`
                      : inAfterlife
                      ? `Passed into the Afterlife at Age ${boss.maxAge}. Their spirit now competes in Grand Kai's Otherworld Tournament.`
                      : boss.id === 'grand_zeno' && player.isGrandZeno
                      ? 'The Previous Zeno has returned from his 2-hour Afterlife exile! If he defeats you in battle, he regains his Grand Zeno position.'
                      : boss.id === 'grand_priest' && player.isGrandPriest
                      ? 'You currently hold the Grand Priest title. If the Former Grand Priest defeats you, he reclaims his position.'
                      : boss.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 border-t border-slate-800/90 pt-3 text-xs">
                    <div>
                      <span className="text-slate-400">Rival Power: </span>
                      <span className="font-mono-tabular font-semibold text-slate-100">
                        {boss.isUndefeatable ? '∞' : formatPowerNumber(boss.powerLevel)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">
                        {boss.isUndefeatable ? 'HP: ' : boss.isNearImpossible ? 'HP: ' : 'Reward: '}
                      </span>
                      <span className="font-mono-tabular font-semibold text-amber-300">
                        {boss.isUndefeatable
                          ? '∞ (Immune)'
                          : boss.isNearImpossible
                          ? formatPowerNumber(boss.maxHp)
                          : `${boss.rewardZeni.toLocaleString()} Z`}
                      </span>
                    </div>
                  </div>
                </div>

                {isZenoBanished ? (
                  <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-purple-500/45 bg-purple-950/35 px-4 py-2.5 text-xs font-semibold text-purple-200">
                    <Clock className="h-4 w-4 text-purple-300" />
                    In Afterlife · Returns in {formatDurationClock(zenoAfterlifeSecondsLeft)}
                  </div>
                ) : inAfterlife ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {!defeated && !boss.isUndefeatable && (
                      <button
                        type="button"
                        onClick={() => startBossBattle(boss)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                      >
                        <Flame className="h-4 w-4" />
                        Spirit Trial (First Clear)
                      </button>
                    )}
                    {onGoToOtherworldTournament ? (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onGoToOtherworldTournament();
                        }}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-purple-500/50 bg-purple-500/20 px-3 py-2.5 text-xs font-bold text-purple-200 hover:bg-purple-500/30 transition-colors whitespace-nowrap"
                      >
                        <Ghost className="h-4 w-4" />
                        Fight in Otherworld Tournament
                      </button>
                    ) : (
                      <div className="w-full rounded-lg border border-purple-500/35 bg-purple-950/25 px-3 py-2 text-center text-xs font-semibold text-purple-300">
                        In Afterlife · Competing in Otherworld Tournament
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => startBossBattle(boss)}
                    className={`mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                      boss.id === 'grand_zeno'
                        ? 'border border-purple-500/60 bg-purple-500/20 text-purple-200 hover:bg-purple-500/30'
                        : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    }`}
                  >
                    <Flame className="h-4 w-4" />
                    {boss.id === 'grand_zeno' && player.isGrandZeno
                      ? 'Defend Grand Zeno Throne'
                      : boss.id === 'grand_priest' && player.isGrandPriest
                      ? 'Defend Grand Priest Title'
                      : defeated
                      ? `Rematch ${displayBossName}`
                      : `Challenge ${displayBossName}`}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
