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
import {
  getTechniqueById,
  getTechniqueDamageMultiplier,
  getTechniqueRank,
  sanitizeEquippedTechniques,
  sanitizeLearnedTechniques,
  sanitizeTechniqueRanks,
} from '../data/techniquesData';
import {
  getActiveFusionConfig,
  getActiveMentorModifiers,
  hasCapsuleTech,
} from '../data/mentorsData';
import { getPlanetStoryProgress, isKingOfSaiyans } from '../data/planetStorylines';
import { ActiveTab, KiTechniqueId, PlayerProgress, SagaBoss, SagaEra, SaiyanFormId } from '../types/game';
import { soundEngine } from '../utils/sound';

type BossEraFilter = 'ALL' | SagaEra;

interface SagaBattleArenaProps {
  player: PlayerProgress;
  nowMs: number;
  initialBossId?: string | null;
  initialIsPlanetThroneRematch?: boolean;
  onConsumeInitialBoss?: () => void;
  onSelectForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onUseSenzu: () => void;
  onBattleVictory: (boss: SagaBoss, damageDealt: number, isGrandPriestRematch?: boolean) => void;
  onPlayerDeath: (defeatedBy: string) => void;
  onKingVegetaDefeatPlayer: (isThroneChallenge: boolean) => void;
  onGrandPriestRematchLoss: () => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

interface ActiveBattleState {
  boss: SagaBoss;
  isGrandPriestRematch: boolean;
  isKingVegetaThroneRematch?: boolean;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  ki: number;
  turn: number;
  totalDamage: number;
  zenkaiCharge: number;
  techniqueCooldowns: Record<string, number>;
  bossBlindedTurns: number;
  playerEvadeBoost: number;
  log: string[];
  outcome: 'ONGOING' | 'VICTORY' | 'DEFEAT' | 'THROWN_OUT';
}

export const SagaBattleArena: React.FC<SagaBattleArenaProps> = ({
  player,
  nowMs,
  initialBossId,
  initialIsPlanetThroneRematch,
  onConsumeInitialBoss,
  onSelectForm,
  onSelectKaiokenMultiplier,
  onUseSenzu,
  onBattleVictory,
  onPlayerDeath,
  onKingVegetaDefeatPlayer,
  onGrandPriestRematchLoss,
  onNavigateTab,
}) => {
  const [eraFilter, setEraFilter] = useState<BossEraFilter>('ALL');
  const [selectedBossId, setSelectedBossId] = useState<string>(SAGA_BOSSES[0].id);
  const [battle, setBattle] = useState<ActiveBattleState | null>(null);
  const [bgFailed, setBgFailed] = useState(false);
  const availableKaiokenMults = KAIOKEN_MULTIPLIERS;

  const effectivePL = getEffectivePowerLevel(player);
  const effectiveStats = getEffectiveStats(player);
  const activeForm = getActivePlayerForm(player);
  const unlockedForms = getAvailableFormsForPlayer(player).filter((f) =>
    player.unlockedForms.includes(f.id)
  );
  const learnedTechs = useMemo(
    () => sanitizeLearnedTechniques(player.learnedTechniques),
    [player.learnedTechniques]
  );
  const equippedTechIds = useMemo(
    () => sanitizeEquippedTechniques(player.equippedTechniques, learnedTechs),
    [player.equippedTechniques, learnedTechs]
  );
  const techRanks = useMemo(
    () => sanitizeTechniqueRanks(player.techniqueRanks, learnedTechs),
    [player.techniqueRanks, learnedTechs]
  );
  const mentorMods = useMemo(() => getActiveMentorModifiers(player), [player]);
  const activeFusion = getActiveFusionConfig(player, nowMs);
  const hasScouterMk2 = hasCapsuleTech(player, 'scouter_mk2');
  const hasKiCapacitor = hasCapsuleTech(player, 'ki_capacitor');

  const grandPriestBoss = useMemo(
    () => SAGA_BOSSES.find((b) => b.id === 'grand_priest') ?? SAGA_BOSSES[SAGA_BOSSES.length - 2],
    []
  );
  const kingVegetaBoss = useMemo(
    () => SAGA_BOSSES.find((b) => b.id === 'king_vegeta') ?? SAGA_BOSSES[0],
    []
  );
  const vegetaStory = getPlanetStoryProgress(player, 'dbz_vegeta');
  const saiyanKing = isKingOfSaiyans(player);
  const kingVegetaReturnSecLeft =
    saiyanKing && vegetaStory.status === 'CONQUERED' && vegetaStory.rematchEndsAt
      ? Math.max(0, Math.ceil((vegetaStory.rematchEndsAt - nowMs) / 1000))
      : 0;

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

  const startBossFight = (
    boss: SagaBoss,
    isRematch = false,
    isKingVegetaRematch = false
  ) => {
    soundEngine.playTransform();
    const playerMaxHp = computePlayerMaxHp(player);
    const activeBoss: SagaBoss = isRematch
      ? {
          ...boss,
          name: 'Former Grand Priest (Returning)',
          title: 'Challenging to Reclaim His Throne',
          taunt: '“A full week in Otherworld only sharpened my resolve. Surrender the title!”',
        }
      : isKingVegetaRematch
      ? {
          ...boss,
          name: 'King Vegeta (Returning)',
          title: 'Challenging for the Saiyan Throne',
          taunt: '“Thirty days of exile only stoked my pride! Step down from Planet Vegeta’s throne!”',
        }
      : boss;

    setBattle({
      boss: activeBoss,
      isGrandPriestRematch: isRematch,
      isKingVegetaThroneRematch: isKingVegetaRematch,
      playerHp: playerMaxHp,
      playerMaxHp,
      enemyHp: activeBoss.maxHp,
      enemyMaxHp: activeBoss.maxHp,
      ki: player.maxKi,
      turn: 1,
      totalDamage: 0,
      zenkaiCharge: player.zenkaiCharge,
      techniqueCooldowns: {},
      bossBlindedTurns: 0,
      playerEvadeBoost: 0,
      log: [
        isRematch
          ? 'The Former Grand Priest descends from Otherworld to reclaim the Grand Priest seat!'
          : isKingVegetaRematch
          ? 'King Vegeta returns after 30 days to challenge you for the Saiyan Throne!'
          : `${activeBoss.name} enters the wasteland arena! ${activeBoss.taunt}`,
      ],
      outcome: 'ONGOING',
    });
  };

  useEffect(() => {
    if (initialBossId) {
      const found = SAGA_BOSSES.find((b) => b.id === initialBossId);
      if (found) {
        setSelectedBossId(found.id);
        setEraFilter('ALL');
        if (initialIsPlanetThroneRematch && found.id === 'king_vegeta') {
          startBossFight(found, false, true);
        }
      }
      onConsumeInitialBoss?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBossId, initialIsPlanetThroneRematch, onConsumeInitialBoss]);

  const applyBossCounterAndEndTurn = (
    state: ActiveBattleState,
    playerDmg: number,
    nextKi: number,
    guardMult: number,
    playerLog: string
  ) => {
    const boss = state.boss;
    const isZenoFight = Boolean(boss.isZeno || boss.id === 'grand_zeno');
    const rawEnemyHp = state.enemyHp - playerDmg;
    const nextEnemyHp = Math.max(0, rawEnemyHp);
    const nextTotalDamage = state.totalDamage + playerDmg;
    const nextLogs = [playerLog, ...state.log];

    if (nextEnemyHp <= 0) {
      soundEngine.playVictory();
      onBattleVictory(boss, nextTotalDamage, state.isGrandPriestRematch);
      setBattle({
        ...state,
        enemyHp: 0,
        ki: nextKi,
        totalDamage: nextTotalDamage,
        outcome: 'VICTORY',
        log: [
          isZenoFight
            ? player.isGrandPriest
              ? `Supreme Victory! Grand Zeno has fallen! You ascend as the New Omni-King, and the original Grand Priest returns automatically!`
              : `Supreme Victory! You defeated Grand Zeno and ascended as the New Omni-King!`
            : boss.isGrandPriest
            ? `Unbelievable victory! You defeated ${boss.name} and became the New Grand Priest! He retreats to Otherworld for 1 week.`
            : boss.id === 'king_vegeta'
            ? state.isKingVegetaThroneRematch
              ? `Throne Defended! You defeated King Vegeta and remain King of the Saiyans for another 30 days!`
              : `Royal Victory! You unseated King Vegeta and became King of the Saiyans! He will return in 30 days to challenge your throne.`
            : `Victory! ${boss.name} defeated — +${formatPowerNumber(
                boss.rewardPowerBoost
              )} Base PL & +${boss.rewardZeni.toLocaleString()} Zeni!`,
          ...nextLogs,
        ].slice(0, 7),
      });
      return;
    }

    // Enemy turn damage calculation
    const ratio = Math.max(0.05, Math.min(25, boss.powerLevel / Math.max(1, effectivePL)));
    const blindFactor = state.bossBlindedTurns > 0 ? 0.25 : 1;
    const mentorFusionMitigation = Math.max(
      0.4,
      1 - mentorMods.battleDefenseReduction - (activeFusion?.damageReductionPct ?? 0)
    );
    let enemyAttackDmg = Math.max(
      12,
      Math.round(
        state.playerMaxHp *
          (isZenoFight ? 0.36 : boss.isAlmostUnbeatable ? 0.34 : 0.18) *
          Math.min(3.5, Math.pow(ratio, 0.32)) *
          guardMult *
          blindFactor *
          mentorFusionMitigation
      )
    );

    // Apply active form Kaioken HP recoil if any
    const recoil =
      activeForm.hpDrainPerTurn > 0
        ? Math.round(state.playerMaxHp * activeForm.hpDrainPerTurn)
        : 0;

    // Autonomous dodge check (plus Masenko / Instant Transmission / Mentor evade boost)
    const evadeRoll = Math.random();
    const totalEvadeChance = Math.min(
      0.88,
      activeForm.evadeBonus * 0.7 + state.playerEvadeBoost + mentorMods.battleEvadeBonus
    );
    let dodgeNote = '';
    if (evadeRoll < totalEvadeChance) {
      enemyAttackDmg = Math.round(enemyAttackDmg * 0.25);
      dodgeNote = ' (Evaded!)';
    }

    // Racial & Form Regeneration (Namekian +3%, Majin +4%, Super Saiyan God +4%)
    const regenPct =
      (player.raceId === 'namekian' ? 0.03 : player.raceId === 'majin' ? 0.04 : 0) +
      (activeForm.id === 'ssg' || (activeForm.id as string) === 'half_ssg' ? 0.04 : 0);
    const regenHeal = regenPct > 0 ? Math.round(state.playerMaxHp * regenPct) : 0;

    const rawNextHp = Math.max(0, state.playerHp - enemyAttackDmg - recoil);
    const nextPlayerHp =
      rawNextHp > 0 && regenHeal > 0
        ? Math.min(state.playerMaxHp, rawNextHp + regenHeal)
        : rawNextHp;
    const bossMoveMsg = `${boss.name} strikes with ${boss.specialAttack} for ${enemyAttackDmg.toLocaleString()} damage${
      state.bossBlindedTurns > 0 ? ' (Blinded!)' : ''
    }${dodgeNote}${
      recoil > 0 ? ` (+${recoil.toLocaleString()} Kaioken recoil)` : ''
    }${rawNextHp > 0 && regenHeal > 0 ? ` · Regenerated +${formatPowerNumber(regenHeal)} HP` : ''}!`;
    nextLogs.unshift(bossMoveMsg);

    if (nextPlayerHp <= 0) {
      soundEngine.playDefeat();
      if (boss.id === 'king_vegeta') {
        onKingVegetaDefeatPlayer(Boolean(state.isKingVegetaThroneRematch));
        setBattle({
          ...state,
          playerHp: 0,
          enemyHp: nextEnemyHp,
          ki: nextKi,
          totalDamage: nextTotalDamage,
          outcome: 'THROWN_OUT',
          log: [
            state.isKingVegetaThroneRematch
              ? 'King Vegeta won the throne challenge! You survived — he threw you out of the Saiyan Palace and back into the Wastes of Vegeta to train!'
              : 'King Vegeta defeated you in the Saiyan Palace! You survived — he threw you back into the Wastes of Vegeta to train!',
            ...nextLogs,
          ].slice(0, 7),
        });
        return;
      }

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

    const androidKiRegen = player.raceId === 'android' ? Math.round(player.maxKi * 0.05) : 0;
    const netKi = Math.min(
      player.maxKi,
      Math.max(0, nextKi - Math.round(activeForm.kiDrainPerTurn * 0.35) + androidKiRegen)
    );

    // Tick technique cooldowns down by 1
    const tickedCooldowns: Record<string, number> = {};
    for (const [techId, cd] of Object.entries(state.techniqueCooldowns)) {
      if (cd > 1) {
        tickedCooldowns[techId] = cd - 1;
      }
    }

    setBattle({
      ...state,
      playerHp: nextPlayerHp,
      enemyHp: nextEnemyHp,
      ki: netKi,
      turn: state.turn + 1,
      totalDamage: nextTotalDamage,
      techniqueCooldowns: tickedCooldowns,
      bossBlindedTurns: Math.max(0, state.bossBlindedTurns - 1),
      playerEvadeBoost: 0,
      zenkaiCharge:
        player.raceId === 'saiyan' ? Math.min(100, state.zenkaiCharge + 18) : state.zenkaiCharge,
      log: nextLogs.slice(0, 7),
    });
  };

  const handleBattleAction = (action: 'STRIKE' | 'KI_BLAST' | 'GUARD' | 'ZENKAI') => {
    if (!battle || battle.outcome !== 'ONGOING') return;
    const boss = battle.boss;

    const plAdvantage = Math.max(
      0.04,
      Math.min(16, Math.pow(effectivePL / Math.max(1, boss.powerLevel), 0.36))
    );
    const friezaDmgBonus = player.raceId === 'frieza' ? 1.1 : 1;
    const kaiokenStrikeBonus = isKaiokenFormId(activeForm.id) ? 1.15 : 1;
    const statFactor =
      (1 + (effectiveStats.strength + effectiveStats.kiControl) * 0.002) *
      friezaDmgBonus;
    const isZenoFight = Boolean(boss.isZeno || boss.id === 'grand_zeno');
    const almostUnbeatableMitigation = isZenoFight
      ? 0.42
      : boss.isAlmostUnbeatable
      ? 0.38
      : 1;

    // Grand Priest angelic evasion or Zeno Omni-Guard chance
    if (
      (boss.isAlmostUnbeatable || isZenoFight) &&
      (action === 'STRIKE' || action === 'KI_BLAST') &&
      Math.random() < (isZenoFight ? 0.22 : 0.36)
    ) {
      soundEngine.playStrike(false);
      applyBossCounterAndEndTurn(
        battle,
        Math.max(1, Math.round(boss.maxHp * 0.02)),
        battle.ki,
        1,
        isZenoFight
          ? `${boss.name} deflected your wave with an Omni-Guard barrier!`
          : `${boss.name} effortlessly parried your assault with angelic instinct!`
      );
      return;
    }

    if (action === 'GUARD') {
      soundEngine.playClick();
      const guardKiPct = hasKiCapacitor ? 0.55 : 0.4;
      const restoredKi = Math.min(player.maxKi, battle.ki + Math.round(player.maxKi * guardKiPct));
      applyBossCounterAndEndTurn(
        battle,
        0,
        restoredKi,
        0.4,
        `${player.warriorName} charges Ki and guards (+${Math.round(guardKiPct * 100)}% Ki, 60% damage guard).`
      );
      return;
    }

    const critBonusMult = hasScouterMk2 && Math.random() < 0.15 ? 1.45 : 1;
    const critTag = critBonusMult > 1 ? ' (Scouter Critical!)' : '';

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
          boss.maxHp * 0.24 * plAdvantage * statFactor * almostUnbeatableMitigation * critBonusMult
        )
      );
      const note = `Blasted ${boss.name} with Full-Power Energy Wave for ${formatPowerNumber(dmg)} damage${critTag}!`;
      applyBossCounterAndEndTurn(battle, dmg, battle.ki - kiCost, 1, note);
      return;
    }

    if (action === 'ZENKAI') {
      if (player.raceId !== 'saiyan' || battle.zenkaiCharge < 100) return;
      soundEngine.playTransform();
      const dmg = Math.max(
        40,
        Math.round(
          boss.maxHp * 0.45 * plAdvantage * statFactor * almostUnbeatableMitigation * critBonusMult
        )
      );
      const updated = { ...battle, zenkaiCharge: 0 };
      applyBossCounterAndEndTurn(
        updated,
        dmg,
        Math.min(player.maxKi, battle.ki + 30),
        0.75,
        `SAIYAN ZENKAI SURGE! Crushed ${boss.name} for ${formatPowerNumber(dmg)} damage${critTag}!`
      );
      return;
    }

    // Strike
    soundEngine.playStrike(true);
    const dmg = Math.max(
      14,
      Math.round(
        boss.maxHp *
          0.16 *
          plAdvantage *
          statFactor *
          kaiokenStrikeBonus *
          almostUnbeatableMitigation *
          critBonusMult
      )
    );
    const note = `Combo Strike landed on ${boss.name} for ${formatPowerNumber(dmg)} damage${critTag}!`;
    applyBossCounterAndEndTurn(
      battle,
      dmg,
      Math.min(player.maxKi, battle.ki + 10),
      1,
      note
    );
  };

  const handleUseTechnique = (techId: KiTechniqueId) => {
    if (!battle || battle.outcome !== 'ONGOING') return;
    const tech = getTechniqueById(techId);
    if (!tech) return;

    const cdLeft = battle.techniqueCooldowns[tech.id] ?? 0;
    if (cdLeft > 0) return;

    const scaledKiCost = Math.max(
      tech.kiCost,
      Math.round(player.maxKi * Math.min(0.45, tech.kiCost / 100))
    );
    if (battle.ki < scaledKiCost) {
      soundEngine.playStrike(false);
      setBattle({
        ...battle,
        log: [
          `Low Ki for ${tech.name} (needs ${scaledKiCost} Ki) — Guard & Charge first!`,
          ...battle.log,
        ].slice(0, 7),
      });
      return;
    }

    const boss = battle.boss;
    const rank = getTechniqueRank(techRanks, tech.id);
    const techMult = getTechniqueDamageMultiplier(tech, rank);
    const plAdvantage = Math.max(
      0.04,
      Math.min(16, Math.pow(effectivePL / Math.max(1, boss.powerLevel), 0.36))
    );
    const friezaDmgBonus = player.raceId === 'frieza' ? 1.1 : 1;
    const statFactor =
      (1 + (effectiveStats.strength + effectiveStats.kiControl) * 0.0022) * friezaDmgBonus;
    const isZenoFight = Boolean(boss.isZeno || boss.id === 'grand_zeno');
    const baseMitigation = isZenoFight ? 0.42 : boss.isAlmostUnbeatable ? 0.38 : 1;
    const pierceMitigation =
      tech.effectType === 'PIERCE' || tech.effectType === 'DESTRUCTION'
        ? Math.max(baseMitigation, 0.72)
        : baseMitigation;

    let extraMult = 1;
    if (tech.id === 'galick_gun' && battle.playerHp < battle.playerMaxHp * 0.5) {
      extraMult = 1.3;
    } else if (tech.effectType === 'ANTI_EVIL') {
      extraMult = 1.45;
    }

    const hakaiBonus =
      tech.effectType === 'DESTRUCTION' ? Math.round(boss.maxHp * 0.06) : 0;

    const dmg = Math.max(
      18,
      Math.round(
        boss.maxHp * 0.14 * techMult * plAdvantage * statFactor * pierceMitigation * extraMult
      ) + hakaiBonus
    );

    soundEngine.playKiBlast();
    const updatedBattle: ActiveBattleState = {
      ...battle,
      techniqueCooldowns: {
        ...battle.techniqueCooldowns,
        [tech.id]: tech.cooldownTurns + 1,
      },
      bossBlindedTurns:
        tech.effectType === 'BLIND' ? Math.max(battle.bossBlindedTurns, 1) : battle.bossBlindedTurns,
      playerEvadeBoost:
        tech.id === 'instant_transmission'
          ? 0.65
          : tech.id === 'masenko'
          ? 0.4
          : battle.playerEvadeBoost,
    };

    const effectSuffix =
      tech.effectType === 'BLIND'
        ? ' (Enemy Blinded -75% attack!)'
        : tech.id === 'instant_transmission'
        ? ' (+65% Evade!)'
        : tech.id === 'masenko'
        ? ' (+40% Evade!)'
        : tech.effectType === 'PIERCE'
        ? ' (Defense Pierced!)'
        : tech.effectType === 'DESTRUCTION'
        ? ' (Barrier Shattered!)'
        : '';

    applyBossCounterAndEndTurn(
      updatedBattle,
      dmg,
      battle.ki - scaledKiCost,
      1,
      `${player.warriorName} ${tech.battleLine} (Lv ${rank}) for ${formatPowerNumber(dmg)} damage${effectSuffix}!`
    );
  };

  return (
    <div className="space-y-5">
      {/* Compact Editorial Arena Header */}
      <section className="grid overflow-hidden rounded-xl border border-slate-800 bg-[#0D1320] md:grid-cols-12">
        <div className="md:col-span-8 p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-rose-300">
              <Swords className="h-4 w-4" />
              DB · DBZ · Ginyu Force · DBGT · DBS · Grand Priest · Zeno
            </span>
            <span className="font-mono-tabular text-slate-300">
              Won: {player.totalBattlesWon.toLocaleString()} · Cleared:{' '}
              {player.defeatedBossIds.length}/{SAGA_BOSSES.length}
            </span>
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl tracking-wide text-white [text-wrap:balance]">
              Saga Battles Arena
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Challenge foes from Original Dragon Ball through the Ginyu Force, Cell, Buu, GT Shadow Dragons, Beerus, Black Frieza, the almost unbeatable Grand Priest, and Grand Zeno to claim the Omni-King throne.
            </p>
          </div>
        </div>
        <div className="relative md:col-span-4 min-h-[130px] bg-slate-950 border-t md:border-t-0 md:border-l border-slate-800">
          {!bgFailed ? (
            <img
              src={ASSETS.arenaWasteland}
              alt="Saga Battle Wasteland Arena"
              referrerPolicy="no-referrer"
              onError={() => setBgFailed(true)}
              className="h-full w-full object-cover opacity-70"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-rose-950/50 via-slate-900 to-slate-950" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D1320] via-transparent to-transparent hidden md:block" />
        </div>
      </section>

      {/* Omni-King Throne Banner */}
      {player.isOmniKing && (
        <section className="rounded-xl border border-amber-400/70 bg-[#1B1726] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-amber-300">
              <Crown className="h-5 w-5 text-amber-300" />
              <h3 className="font-display text-xl tracking-wide">
                You Reign as the New Omni-King
              </h3>
            </div>
            <p className="text-xs text-slate-300">
              Grand Zeno has fallen by your hand. You hold supreme multiversal authority, and the original Grand Priest stands restored to serve the Omni-King throne.
            </p>
          </div>
        </section>
      )}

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
                  )}. Note: defeating Grand Zeno promotes you to Omni-King and returns the original Grand Priest automatically.`}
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

      {saiyanKing && (
        <section className="rounded-xl border border-rose-500/50 bg-[#1B1220] p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-rose-200">
              <Crown className="h-5 w-5 text-amber-300" />
              <h3 className="font-display text-xl tracking-wide">
                You Reign as King of the Saiyans
              </h3>
            </div>
            <p className="text-xs text-slate-300">
              {vegetaStory.status === 'REMATCH_READY'
                ? 'King Vegeta has returned after 30 days in exile! Defend your crown — if he defeats you, he reclaims Planet Vegeta and exiles you.'
                : kingVegetaReturnSecLeft > 0
                ? `King Vegeta fled Planet Vegeta after you unseated him and will return in ${formatDurationClock(
                    kingVegetaReturnSecLeft
                  )} to challenge you for the throne.`
                : 'You rule Planet Vegeta as King of the Saiyans.'}
            </p>
          </div>

          {vegetaStory.status === 'REMATCH_READY' && !battle && (
            <button
              type="button"
              onClick={() => startBossFight(kingVegetaBoss, false, true)}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-400 transition-colors whitespace-nowrap shrink-0"
            >
              <AlertTriangle className="h-4 w-4" />
              Accept Throne Defense vs King Vegeta
            </button>
          )}
        </section>
      )}

      {/* Active Boss Battle */}
      {battle ? (
        <section className="rounded-xl border border-rose-500/45 bg-[#0D1320] p-5 space-y-5">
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
                {battle.boss.isZeno && ' · Supreme Omni-King Battle'}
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

          {/* Visual Battle Clash Stage */}
          <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-gradient-to-r from-slate-950 via-[#0D1320] to-slate-950 p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3.5 z-10">
              <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-xl border-2 border-emerald-500/60 bg-emerald-500/10 shadow-lg shadow-emerald-500/20">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-emerald-500/20 to-sky-500/20 animate-pulse" />
                <Swords className="h-8 w-8 text-emerald-300 relative z-10" />
              </div>
              <div className="space-y-0.5">
                <span className="inline-block rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 uppercase">
                  {player.raceId} · {activeForm.shortName}
                </span>
                <h4 className="font-display text-lg text-white">{player.warriorName}</h4>
                <p className="font-mono-tabular text-xs text-emerald-400">PL {formatPowerNumber(effectivePL)}</p>
              </div>
            </div>

            <div className="relative flex flex-col items-center justify-center z-10 py-2 sm:py-0">
              <div className="absolute -inset-4 bg-rose-500/10 blur-xl rounded-full animate-pulse" />
              <div className="flex items-center gap-2 font-display text-xl sm:text-2xl tracking-widest text-rose-400 drop-shadow-[0_0_12px_rgba(244,63,94,0.6)]">
                <span>VS</span>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <div className="h-1.5 w-12 rounded-full bg-gradient-to-r from-emerald-500 to-rose-500 animate-pulse" />
                <div className="h-2 w-2 rounded-full bg-white animate-ping" />
                <div className="h-1.5 w-12 rounded-full bg-gradient-to-r from-rose-500 to-amber-400 animate-pulse" />
              </div>
            </div>

            <div className="flex items-center gap-3.5 z-10 sm:flex-row-reverse sm:text-right">
              <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-xl border-2 border-rose-500/60 bg-rose-500/10 shadow-lg shadow-rose-500/20">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-rose-500/20 to-amber-500/20 animate-pulse" />
                <Flame className="h-8 w-8 text-rose-300 relative z-10" />
              </div>
              <div className="space-y-0.5">
                <span className="inline-block rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300 uppercase">
                  {battle.boss.saga}
                </span>
                <h4 className="font-display text-lg text-white">{battle.boss.name}</h4>
                <p className="font-mono-tabular text-xs text-rose-400">PL {formatPowerNumber(battle.boss.powerLevel)}</p>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(244,63,94,0.12),transparent_70%)]" />
          </div>

          {/* HP & Ki Bars */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-2.5">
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

            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-2.5">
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

          {battle.boss.isZeno && effectivePL > ZENO_BOSS_POWER_LEVEL && (
            <p className="text-xs font-semibold text-amber-300">
              Your Scouter Power Level exceeds Grand Zeno — finish him to ascend as the New Omni-King!
            </p>
          )}

          {battle.outcome === 'THROWN_OUT' && (
            <div className="rounded-xl border border-rose-500/55 bg-rose-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 max-w-2xl">
                <p className="text-sm font-bold text-rose-200">
                  Thrown Out of the Saiyan Palace — Alive in the Wastes of Vegeta
                </p>
                <p className="text-xs text-slate-200 leading-relaxed">
                  King Vegeta spared your life and cast you back into the crimson Wastes of Vegeta. You did not die—train harder in the Wastes and challenge him again to claim the throne!
                </p>
              </div>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setBattle(null);
                    onNavigateTab('PLANETS');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                >
                  <Flame className="h-3.5 w-3.5" />
                  Train in Wastes of Vegeta
                </button>
              )}
            </div>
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

              {/* Equipped Signature Ki Techniques */}
              {equippedTechIds.length > 0 && (
                <div className="rounded-lg border border-sky-500/30 bg-[#070B14] p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-sky-300">
                      Equipped Signature Ki Techniques
                    </span>
                    <span className="text-slate-400">Manage loadout in Training Dojo</span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {equippedTechIds.map((tId) => {
                      const tech = getTechniqueById(tId);
                      if (!tech) return null;
                      const rank = getTechniqueRank(techRanks, tech.id);
                      const cd = battle.techniqueCooldowns[tech.id] ?? 0;
                      const scaledKi = Math.max(
                        tech.kiCost,
                        Math.round(player.maxKi * Math.min(0.45, tech.kiCost / 100))
                      );
                      const disabled = cd > 0 || battle.ki < scaledKi;
                      return (
                        <button
                          key={tech.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => handleUseTechnique(tech.id)}
                          className="flex items-center justify-between gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-left text-xs font-semibold text-sky-100 hover:bg-sky-500/20 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                        >
                          <span className="truncate">
                            {tech.name} <span className="text-sky-300">Lv{rank}</span>
                          </span>
                          <span className="font-mono-tabular text-[11px] text-amber-300 whitespace-nowrap shrink-0">
                            {cd > 0 ? `${cd}t CD` : `${scaledKi} Ki`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Mid-Battle Form Switcher */}
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3 space-y-2">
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
                    {availableKaiokenMults.map((mult) => (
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
          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-1.5">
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
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0D1320] p-1.5">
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
          <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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
                {selectedBoss.isZeno && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-amber-300">
                      {player.zenoDefeated ? 'Zeno Fallen · Omni-King Claimed' : 'Omni-King Throne'}
                    </span>
                  </>
                )}
              </div>
              <h3 className="font-display text-2xl tracking-wide text-white">
                {selectedBoss.name} — {selectedBoss.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">{selectedBoss.description}</p>
              <p className="font-mono-tabular text-[11px] text-slate-400">
                Scouter Odds:{' '}
                <strong
                  className={
                    effectivePL >= selectedBoss.powerLevel * 1.15
                      ? 'text-emerald-400'
                      : effectivePL >= selectedBoss.powerLevel * 0.7
                      ? 'text-amber-300'
                      : 'text-rose-300'
                  }
                >
                  {effectivePL >= selectedBoss.powerLevel * 1.15
                    ? 'Favorable Matchup'
                    : effectivePL >= selectedBoss.powerLevel * 0.7
                    ? 'Even — Use Techniques & Guard'
                    : 'Outmatched — Train More First'}
                </strong>
              </p>
              {selectedBoss.isZeno && effectivePL > ZENO_BOSS_POWER_LEVEL && (
                <p className="text-xs font-semibold text-amber-300">
                  Scouter Status: Your Power Level surpasses Grand Zeno — defeat him to claim the Omni-King throne!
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
              const isAboveZenoPL = Boolean(boss.isZeno) && effectivePL > ZENO_BOSS_POWER_LEVEL;

              return (
                <article
                  key={boss.id}
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedBossId(boss.id);
                  }}
                  className={`cursor-pointer flex flex-col justify-between rounded-xl border p-4 space-y-3 transition-colors ${
                    selected
                      ? 'border-amber-400/80 bg-[#131C2E]'
                      : 'border-slate-800 bg-[#0D1320] hover:border-slate-700'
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
                          boss.isZeno
                            ? defeatedCount > 0
                              ? 'text-amber-300'
                              : 'text-rose-300'
                            : boss.isAlmostUnbeatable
                            ? 'text-cyan-300'
                            : defeatedCount > 0
                            ? 'text-emerald-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {boss.isZeno
                          ? defeatedCount > 0
                            ? `ZENO DEFEATED ×${defeatedCount}`
                            : isAboveZenoPL
                            ? 'READY TO CHALLENGE'
                            : 'OMNI-KING'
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
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-300">
                        +{formatPowerNumber(boss.rewardPowerBoost)} PL
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{boss.rewardZeni.toLocaleString()} Z</span>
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
