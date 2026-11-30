import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crown,
  Flame,
  HeartPulse,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  ASSETS,
  KAIOKEN_MULTIPLIERS,
  SAGA_BOSSES,
  ZENO_BOSS_POWER_LEVEL,
  computePlayerMaxHp,
  formatDurationClock,
  formatFormMultiplier,
  formatPowerNumber,
  getActivePlayerForm,
  getAvailableFormsForPlayer,
  getEffectivePowerLevel,
  getEffectiveStats,
  getFormById,
  getTransformationAttemptInfo,
  isKaiokenFormId,
} from '../data/gameData';
import { PlayerProgress, SagaBoss, SagaEra, SaiyanFormId } from '../types/game';
import { soundEngine } from '../utils/sound';

type BossEraFilter = 'ALL' | SagaEra;

interface SagaBattleArenaProps {
  player: PlayerProgress;
  nowMs: number;
  initialBossId?: string | null;
  onConsumeInitialBoss?: () => void;
  onSelectForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onUseSenzu: () => void;
  onBattleVictory: (boss: SagaBoss, damageDealt: number, isGrandPriestRematch?: boolean) => void;
  onPlayerDeath: (defeatedBy: string) => void;
  onGrandPriestRematchLoss: () => void;
}

interface ActiveBattleState {
  boss: SagaBoss;
  isGrandPriestRematch: boolean;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  ki: number;
  turn: number;
  totalDamage: number;
  zenkaiCharge: number;
  log: string[];
  outcome: 'ONGOING' | 'VICTORY' | 'DEFEAT' | 'ZENO_DRAW';
}

export const SagaBattleArena: React.FC<SagaBattleArenaProps> = ({
  player,
  nowMs,
  initialBossId,
  onConsumeInitialBoss,
  onSelectForm,
  onSelectKaiokenMultiplier,
  onUseSenzu,
  onBattleVictory,
  onPlayerDeath,
  onGrandPriestRematchLoss,
}) => {
  const [eraFilter, setEraFilter] = useState<BossEraFilter>('ALL');
  const [selectedBossId, setSelectedBossId] = useState<string>(SAGA_BOSSES[0].id);
  const [battle, setBattle] = useState<ActiveBattleState | null>(null);
  const [bgFailed, setBgFailed] = useState(false);

  useEffect(() => {
    if (initialBossId) {
      const found = SAGA_BOSSES.find((b) => b.id === initialBossId);
      if (found) {
        setSelectedBossId(found.id);
        setEraFilter('ALL');
      }
      onConsumeInitialBoss?.();
    }
  }, [initialBossId, onConsumeInitialBoss]);

  const effectivePL = getEffectivePowerLevel(player);
  const effectiveStats = getEffectiveStats(player);
  const activeForm = getActivePlayerForm(player);
  const unlockedForms = getAvailableFormsForPlayer(player).filter((f) =>
    player.unlockedForms.includes(f.id)
  );

  const grandPriestBoss = useMemo(
    () => SAGA_BOSSES.find((b) => b.id === 'grand_priest') ?? SAGA_BOSSES[SAGA_BOSSES.length - 2],
    []
  );

  const exileSecLeft =
    player.isGrandPriest && player.formerGrandPriestOtherworldEndsAt
      ? Math.max(0, Math.ceil((player.formerGrandPriestOtherworldEndsAt - nowMs) / 1000))
      : 0;

  const filteredBosses = useMemo(() => {
    if (eraFilter === 'ALL') return SAGA_BOSSES;
    return SAGA_BOSSES.filter((b) => b.era === eraFilter);
  }, [eraFilter]);

  const selectedBoss =
    SAGA_BOSSES.find((b) => b.id === selectedBossId) ?? filteredBosses[0] ?? SAGA_BOSSES[0];

  const startBossFight = (boss: SagaBoss, isRematch = false) => {
    soundEngine.playTransform();
    const playerMaxHp = computePlayerMaxHp(player);
    setBattle({
      boss: isRematch
        ? {
            ...boss,
            name: 'Former Grand Priest (Returning)',
            title: 'Challenging to Reclaim His Throne',
            taunt: '“A full week in Otherworld only sharpened my resolve. Surrender the title!”',
          }
        : boss,
      isGrandPriestRematch: isRematch,
      playerHp: playerMaxHp,
      playerMaxHp,
      enemyHp: boss.maxHp,
      enemyMaxHp: boss.maxHp,
      ki: player.maxKi,
      turn: 1,
      totalDamage: 0,
      zenkaiCharge: player.zenkaiCharge,
      log: [
        isRematch
          ? 'The Former Grand Priest descends from Otherworld to reclaim the Grand Priest seat!'
          : `${boss.name} enters the wasteland arena! ${boss.taunt}`,
      ],
      outcome: 'ONGOING',
    });
  };

  const applyBossCounterAndEndTurn = (
    state: ActiveBattleState,
    playerDmg: number,
    nextKi: number,
    guardMult: number,
    playerLog: string
  ) => {
    const boss = state.boss;
    const rawEnemyHp = state.enemyHp - playerDmg;
    const nextEnemyHp = boss.isUndefeatable ? Math.max(1, rawEnemyHp) : Math.max(0, rawEnemyHp);
    const nextTotalDamage = state.totalDamage + playerDmg;
    const nextLogs = [playerLog, ...state.log];

    if (!boss.isUndefeatable && nextEnemyHp <= 0) {
      soundEngine.playVictory();
      onBattleVictory(boss, nextTotalDamage, state.isGrandPriestRematch);
      setBattle({
        ...state,
        enemyHp: 0,
        ki: nextKi,
        totalDamage: nextTotalDamage,
        outcome: 'VICTORY',
        log: [
          boss.isGrandPriest
            ? `Unbelievable victory! You defeated ${boss.name} and became the New Grand Priest! He retreats to Otherworld for 1 week.`
            : `Victory! ${boss.name} defeated — +${formatPowerNumber(
                boss.rewardPowerBoost
              )} Base PL & +${boss.rewardZeni.toLocaleString()} Zeni!`,
          ...nextLogs,
        ].slice(0, 7),
      });
      return;
    }

    // Check Zeno undefeatable playful halt on turn 4+ or overwhelming blow
    if (boss.isUndefeatable && state.turn >= 4) {
      soundEngine.playKiBlast();
      setBattle({
        ...state,
        enemyHp: nextEnemyHp,
        ki: nextKi,
        totalDamage: nextTotalDamage,
        outcome: 'ZENO_DRAW',
        log: [
          'Grand Zeno giggles: “Okay, all done! Nobody can ever defeat Zeno—bye-bye!” (Undefeatable)',
          ...nextLogs,
        ].slice(0, 7),
      });
      return;
    }

    // Enemy turn damage calculation
    const ratio = Math.max(0.05, Math.min(25, boss.powerLevel / Math.max(1, effectivePL)));
    let enemyAttackDmg = Math.max(
      12,
      Math.round(
        state.playerMaxHp *
          (boss.isUndefeatable ? 0.55 : boss.isAlmostUnbeatable ? 0.34 : 0.18) *
          Math.min(3.5, Math.pow(ratio, 0.32)) *
          guardMult
      )
    );

    // Apply active form Kaioken HP recoil if any
    const recoil =
      activeForm.hpDrainPerTurn > 0
        ? Math.round(state.playerMaxHp * activeForm.hpDrainPerTurn)
        : 0;

    // Autonomous dodge check
    const evadeRoll = Math.random();
    let dodgeNote = '';
    if (!boss.isUndefeatable && evadeRoll < activeForm.evadeBonus * 0.7) {
      enemyAttackDmg = Math.round(enemyAttackDmg * 0.25);
      dodgeNote = ' (Partial Evade!)';
    }

    const nextPlayerHp = Math.max(0, state.playerHp - enemyAttackDmg - recoil);
    const bossMoveMsg = `${boss.name} strikes with ${boss.specialAttack} for ${enemyAttackDmg.toLocaleString()} damage${dodgeNote}${
      recoil > 0 ? ` (+${recoil.toLocaleString()} Kaioken recoil)` : ''
    }!`;
    nextLogs.unshift(bossMoveMsg);

    if (nextPlayerHp <= 0) {
      soundEngine.playDefeat();
      if (state.isGrandPriestRematch) {
        onGrandPriestRematchLoss();
      } else {
        onPlayerDeath(boss.name);
      }
      setBattle({
        ...state,
        playerHp: 0,
        enemyHp: nextEnemyHp,
        ki: nextKi,
        totalDamage: nextTotalDamage,
        outcome: 'DEFEAT',
        log: [
          state.isGrandPriestRematch
            ? 'The Former Grand Priest reclaimed his throne! Your spirit departs to Otherworld.'
            : `Defeated by ${boss.name}! Your spirit enters Otherworld to train with your chosen Kai.`,
          ...nextLogs,
        ].slice(0, 7),
      });
      return;
    }

    setBattle({
      ...state,
      playerHp: nextPlayerHp,
      enemyHp: nextEnemyHp,
      ki: Math.max(0, nextKi - Math.round(activeForm.kiDrainPerTurn * 0.35)),
      turn: state.turn + 1,
      totalDamage: nextTotalDamage,
      zenkaiCharge:
        player.raceId === 'saiyan' ? Math.min(100, state.zenkaiCharge + 18) : state.zenkaiCharge,
      log: nextLogs.slice(0, 7),
    });
  };

  const handleBattleAction = (action: 'STRIKE' | 'KI_BLAST' | 'GUARD' | 'ZENKAI') => {
    if (!battle || battle.outcome !== 'ONGOING') return;
    const boss = battle.boss;

    const plAdvantage = Math.max(
      0.08,
      Math.min(16, Math.pow(effectivePL / Math.max(1, boss.powerLevel), 0.36))
    );
    const statFactor = 1 + (effectiveStats.strength + effectiveStats.kiControl) * 0.002;
    const almostUnbeatableMitigation = boss.isAlmostUnbeatable ? 0.42 : 1;

    // Grand Priest angelic evasion chance
    if (
      boss.isAlmostUnbeatable &&
      (action === 'STRIKE' || action === 'KI_BLAST') &&
      Math.random() < 0.36
    ) {
      soundEngine.playStrike(false);
      applyBossCounterAndEndTurn(
        battle,
        Math.max(1, Math.round(boss.maxHp * 0.015)),
        battle.ki,
        1,
        `${boss.name} effortlessly parried your assault with angelic instinct!`
      );
      return;
    }

    if (action === 'GUARD') {
      soundEngine.playClick();
      const restoredKi = Math.min(player.maxKi, battle.ki + Math.round(player.maxKi * 0.4));
      applyBossCounterAndEndTurn(
        battle,
        0,
        restoredKi,
        0.4,
        `${player.warriorName} charges Ki and guards (+40% Ki, 60% damage guard).`
      );
      return;
    }

    if (action === 'KI_BLAST') {
      const kiCost = Math.max(15, Math.round(player.maxKi * 0.22));
      if (battle.ki < kiCost) {
        soundEngine.playStrike(false);
        setBattle({
          ...battle,
          log: ['Low Ki — Guard & Charge before firing a Ki Blast!', ...battle.log].slice(0, 7),
        });
        return;
      }
      soundEngine.playKiBlast();
      const dmg = Math.max(
        25,
        Math.round(
          boss.maxHp * 0.24 * plAdvantage * statFactor * almostUnbeatableMitigation
        )
      );
      const note = boss.isUndefeatable
        ? `Unleashed Ultimate Ki Blast—yet Zeno cannot be defeated!`
        : `Blasted ${boss.name} with Full-Power Energy Wave for ${formatPowerNumber(dmg)} damage!`;
      applyBossCounterAndEndTurn(battle, dmg, battle.ki - kiCost, 1, note);
      return;
    }

    if (action === 'ZENKAI') {
      if (player.raceId !== 'saiyan' || battle.zenkaiCharge < 100) return;
      soundEngine.playTransform();
      const dmg = Math.max(
        40,
        Math.round(
          boss.maxHp * 0.45 * plAdvantage * statFactor * almostUnbeatableMitigation
        )
      );
      const updated = { ...battle, zenkaiCharge: 0 };
      applyBossCounterAndEndTurn(
        updated,
        dmg,
        Math.min(player.maxKi, battle.ki + 30),
        0.75,
        `SAIYAN ZENKAI SURGE! Crushed ${boss.name} for ${formatPowerNumber(dmg)} damage!`
      );
      return;
    }

    // Strike
    soundEngine.playStrike(true);
    const dmg = Math.max(
      18,
      Math.round(
        boss.maxHp * 0.16 * plAdvantage * statFactor * almostUnbeatableMitigation
      )
    );
    const note = boss.isUndefeatable
      ? `Struck Grand Zeno for ${formatPowerNumber(dmg)} impact—the Omni-King laughs unharmed!`
      : `Combo Strike landed on ${boss.name} for ${formatPowerNumber(dmg)} damage!`;
    applyBossCounterAndEndTurn(
      battle,
      dmg,
      Math.min(player.maxKi, battle.ki + 10),
      1,
      note
    );
  };

  return (
    <div className="space-y-6">
      {/* Arena Hero Banner */}
      <section className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
        <div className="relative h-48 sm:h-56 w-full bg-slate-950">
          {!bgFailed ? (
            <img
              src={ASSETS.arenaWasteland}
              alt="Saga Battle Wasteland Arena"
              referrerPolicy="no-referrer"
              onError={() => setBgFailed(true)}
              className="h-full w-full object-cover opacity-45"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-rose-950/50 via-slate-900 to-slate-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/65 to-transparent" />

          <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-rose-300">
                <Swords className="h-4 w-4" />
                DB · DBZ · Ginyu Force · DBGT · DBS · Grand Priest · Grand Zeno
              </span>
              <span className="font-mono-tabular text-slate-200">
                Battles Won: {player.totalBattlesWon.toLocaleString()} · Defeated:{' '}
                {player.defeatedBossIds.length}/{SAGA_BOSSES.filter((b) => !b.isUndefeatable).length}
              </span>
            </div>

            <div className="space-y-1">
              <h2 className="font-display text-3xl tracking-wide text-white [text-wrap:balance]">
                Saga Battles Arena
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                Battle foes from Original Dragon Ball through the Ginyu Force, Cell, Buu, GT Shadow Dragons, Beerus, Black Frieza, the almost unbeatable Grand Priest, and the undefeatable Omni-King Zeno.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Grand Priest Title & 1-Week Otherworld Exile Tracker */}
      {player.isGrandPriest && (
        <section className="rounded-xl border border-cyan-400/60 bg-[#131F33] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-cyan-200">
              <Crown className="h-5 w-5 text-amber-300" />
              <h3 className="font-display text-xl tracking-wide">
                You Reign as the New Grand Priest
              </h3>
            </div>
            <p className="text-xs text-slate-300">
              {player.formerGrandPriestReadyToChallenge
                ? 'The former Grand Priest has returned after 1 week in Otherworld! Defend your title — if he beats you, he reclaims Grand Priest.'
                : `The former Grand Priest vanished into Otherworld and will challenge you to reclaim his title in ${formatDurationClock(
                    exileSecLeft
                  )}.`}
            </p>
          </div>

          {player.formerGrandPriestReadyToChallenge && !battle && (
            <button
              type="button"
              onClick={() => startBossFight(grandPriestBoss, true)}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-400 transition-colors whitespace-nowrap shrink-0"
            >
              <AlertTriangle className="h-4 w-4" />
              Accept Title Defense Rematch
            </button>
          )}
        </section>
      )}

      {/* Active Boss Battle */}
      {battle ? (
        <section className="rounded-xl border border-rose-500/45 bg-[#111827] p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-3">
            <div>
              <p className="text-xs font-semibold text-rose-300">
                {battle.boss.saga} · Turn {battle.turn}
              </p>
              <h3 className="font-display text-2xl tracking-wide text-white">
                {player.warriorName} vs {battle.boss.name}
              </h3>
              <p className="text-xs text-slate-400">
                Boss PL:{' '}
                <strong className="font-mono-tabular text-amber-300">
                  {formatPowerNumber(battle.boss.powerLevel)}
                </strong>
                {battle.boss.isAlmostUnbeatable && ' · Almost Unbeatable (Angelic Evasion)'}
                {battle.boss.isUndefeatable && ' · Undefeatable Omni-King'}
              </p>
            </div>

            {battle.outcome !== 'ONGOING' ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setBattle(null);
                }}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                Return to Saga Roster
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setBattle(null);
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Retreat
              </button>
            )}
          </div>

          {/* HP & Ki Bars */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-300">
                  {player.warriorName} ({activeForm.shortName})
                </span>
                <span className="font-mono-tabular text-slate-200">
                  {formatPowerNumber(battle.playerHp)} / {formatPowerNumber(battle.playerMaxHp)} HP
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-150"
                  style={{ width: `${(battle.playerHp / battle.playerMaxHp) * 100}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono-tabular text-sky-300">
                <span>
                  Ki: {battle.ki} / {player.maxKi}
                </span>
                <span>Combat PL: {formatPowerNumber(effectivePL)}</span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-rose-300">{battle.boss.name}</span>
                <span className="font-mono-tabular text-slate-200">
                  {formatPowerNumber(battle.enemyHp)} / {formatPowerNumber(battle.enemyMaxHp)} HP
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-rose-500 transition-all duration-150"
                  style={{ width: `${(battle.enemyHp / battle.enemyMaxHp) * 100}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Signature: <span className="text-slate-200">{battle.boss.specialAttack}</span>
              </p>
            </div>
          </div>

          {battle.boss.isUndefeatable && effectivePL > ZENO_BOSS_POWER_LEVEL && (
            <p className="text-xs font-semibold text-amber-300">
              Your Scouter Power Level exceeds Grand Zeno thanks to the Dragon Balls—yet Zeno’s absolute authority cannot be defeated in combat!
            </p>
          )}

          {/* Combat Controls */}
          {battle.outcome === 'ONGOING' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <button
                  type="button"
                  onClick={() => handleBattleAction('STRIKE')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <Swords className="h-3.5 w-3.5" />
                  Strike
                </button>
                <button
                  type="button"
                  onClick={() => handleBattleAction('KI_BLAST')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition-colors"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Ki Blast
                </button>
                <button
                  type="button"
                  onClick={() => handleBattleAction('GUARD')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  <Shield className="h-3.5 w-3.5 text-emerald-400" />
                  Charge &amp; Guard
                </button>
                <button
                  type="button"
                  disabled={player.senzuBeans <= 0}
                  onClick={() => {
                    if (player.senzuBeans <= 0) return;
                    soundEngine.playVictory();
                    onUseSenzu();
                    setBattle({
                      ...battle,
                      playerHp: battle.playerMaxHp,
                      ki: player.maxKi,
                      log: ['Ate a Senzu Bean! HP & Ki restored to 100%!', ...battle.log].slice(
                        0,
                        7
                      ),
                    });
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-45 transition-colors"
                >
                  <HeartPulse className="h-3.5 w-3.5" />
                  Senzu ({player.senzuBeans})
                </button>
                {player.raceId === 'saiyan' && (
                  <button
                    type="button"
                    disabled={battle.zenkaiCharge < 100}
                    onClick={() => handleBattleAction('ZENKAI')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-500 px-3 py-2.5 text-xs font-bold text-white hover:bg-rose-400 disabled:bg-slate-900 disabled:text-slate-500 disabled:border disabled:border-slate-800 transition-colors"
                  >
                    <Flame className="h-3.5 w-3.5" />
                    Zenkai ({Math.round(battle.zenkaiCharge)}%)
                  </button>
                )}
              </div>

              {/* Mid-Battle Form Switcher */}
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3 space-y-2">
                <p className="text-[11px] font-semibold text-slate-400">
                  Transform Mid-Battle
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {unlockedForms.map((rawForm) => {
                    const f = getFormById(rawForm.id, player.raceId, player.kaiokenMultiplier);
                    const isActive = player.activeFormId === f.id;
                    const attempt = getTransformationAttemptInfo(player, f);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        disabled={isActive || !attempt.meetsReqs}
                        onClick={() => onSelectForm(f.id)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-amber-500 text-slate-950'
                            : 'border border-slate-700 bg-slate-900 text-slate-300 hover:text-white disabled:opacity-40'
                        }`}
                      >
                        {f.shortName} ({formatFormMultiplier(f.multiplier)})
                      </button>
                    );
                  })}
                </div>
                {isKaiokenFormId(activeForm.id) && (
                  <div className="flex flex-wrap items-center gap-1 pt-1">
                    <span className="text-[11px] text-red-300 mr-1">Kaioken:</span>
                    {KAIOKEN_MULTIPLIERS.slice(0, 8).map((mult) => (
                      <button
                        key={mult}
                        type="button"
                        onClick={() => onSelectKaiokenMultiplier(mult)}
                        className={`rounded px-2 py-0.5 font-mono-tabular text-[11px] font-semibold ${
                          player.kaiokenMultiplier === mult
                            ? 'bg-red-500 text-white'
                            : 'border border-red-900/50 bg-slate-900 text-slate-300'
                        }`}
                      >
                        x{mult}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Combat Feed */}
          <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5 space-y-1.5">
            {battle.log.map((entry, idx) => (
              <p
                key={idx}
                className={`text-xs ${idx === 0 ? 'font-semibold text-amber-200' : 'text-slate-400'}`}
              >
                {entry}
              </p>
            ))}
          </div>
        </section>
      ) : (
        <>
          {/* Era Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] p-1.5">
              {(
                [
                  { id: 'ALL', label: `All Eras (${SAGA_BOSSES.length})` },
                  {
                    id: 'DB',
                    label: `Dragon Ball (${SAGA_BOSSES.filter((b) => b.era === 'DB').length})`,
                  },
                  {
                    id: 'DBZ',
                    label: `DBZ & Ginyu Force (${
                      SAGA_BOSSES.filter((b) => b.era === 'DBZ').length
                    })`,
                  },
                  {
                    id: 'DBGT',
                    label: `Dragon Ball GT (${
                      SAGA_BOSSES.filter((b) => b.era === 'DBGT').length
                    })`,
                  },
                  {
                    id: 'DBS',
                    label: `Dragon Ball Super (${
                      SAGA_BOSSES.filter((b) => b.era === 'DBS').length
                    })`,
                  },
                ] as Array<{ id: BossEraFilter; label: string }>
              ).map((tab) => {
                const active = eraFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setEraFilter(tab.id);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <span className="font-mono-tabular text-xs text-slate-400">
              Your Combat PL: <strong className="text-amber-300">{formatPowerNumber(effectivePL)}</strong>
            </span>
          </div>

          {/* Selected Boss Spotlight */}
          <section className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-amber-300">{selectedBoss.saga}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-slate-300">
                  PL {formatPowerNumber(selectedBoss.powerLevel)}
                </span>
                {selectedBoss.isAlmostUnbeatable && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-cyan-300">Almost Unbeatable</span>
                  </>
                )}
                {selectedBoss.isUndefeatable && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-rose-300">Never Defeatable</span>
                  </>
                )}
              </div>
              <h3 className="font-display text-2xl tracking-wide text-white">
                {selectedBoss.name} — {selectedBoss.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">{selectedBoss.description}</p>
              {selectedBoss.isUndefeatable && effectivePL > ZENO_BOSS_POWER_LEVEL && (
                <p className="text-xs font-semibold text-amber-300">
                  Scouter Status: Your Power Level surpasses Zeno—though Zeno remains undefeatable in battle.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => startBossFight(selectedBoss, false)}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-500 px-5 py-3 text-xs font-bold text-white hover:bg-rose-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Swords className="h-4 w-4" />
              Challenge {selectedBoss.name.split(' (')[0]}
            </button>
          </section>

          {/* Boss Roster Grid */}
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredBosses.map((boss) => {
              const selected = boss.id === selectedBoss.id;
              const defeatedCount = player.bossDefeatCounts[boss.id] ?? 0;
              const isAboveZenoPL = boss.isUndefeatable && effectivePL > ZENO_BOSS_POWER_LEVEL;

              return (
                <article
                  key={boss.id}
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedBossId(boss.id);
                  }}
                  className={`cursor-pointer flex flex-col justify-between rounded-xl border p-4 space-y-3 transition-colors ${
                    selected
                      ? 'border-amber-400/80 bg-[#162033]'
                      : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold text-slate-400">{boss.saga}</p>
                        <h4 className="font-display text-lg tracking-wide text-white">
                          {boss.name}
                        </h4>
                      </div>
                      <span
                        className={`font-mono-tabular text-[11px] font-bold whitespace-nowrap shrink-0 ${
                          boss.isUndefeatable
                            ? 'text-rose-300'
                            : boss.isAlmostUnbeatable
                            ? 'text-cyan-300'
                            : defeatedCount > 0
                            ? 'text-emerald-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {boss.isUndefeatable
                          ? isAboveZenoPL
                            ? 'PL SURPASSED'
                            : 'UNDEFEATABLE'
                          : boss.isAlmostUnbeatable
                          ? 'ALMOST UNBEATABLE'
                          : defeatedCount > 0
                          ? `WON ×${defeatedCount}`
                          : 'CHALLENGER'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-2">{boss.description}</p>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono-tabular text-slate-400 pt-1">
                      <span className="text-amber-300">PL {formatPowerNumber(boss.powerLevel)}</span>
                      {!boss.isUndefeatable && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-300">
                            +{formatPowerNumber(boss.rewardPowerBoost)} PL
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{boss.rewardZeni.toLocaleString()} Z</span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedBossId(boss.id);
                      startBossFight(boss, false);
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-100 hover:border-rose-400/70 hover:bg-rose-500/15 transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-rose-400" />
                    Fight {boss.name.split(' (')[0]}
                  </button>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
