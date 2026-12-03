import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Crown,
  Flame,
  HeartPulse,
  Shield,
  Shirt,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  DragonBallOutfitEra,
  OUTFIT_ERA_LABELS,
  OUTFIT_STYLE_OPTIONS,
  SAIYAN_ARMOR_STYLE_OPTIONS,
  buildOutfitSwitchPatch,
  isBareTorsoOutfitId,
  isShortsOutfitId,
} from '../data/characterCreationData';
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
  getEffectiveBattleClothing,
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
import {
  ActiveTab,
  KiTechniqueId,
  PlayerProgress,
  SagaBoss,
  SagaEra,
  SaiyanFormId,
  WarriorTrainingPose,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { AnimatedWarriorSprite } from './AnimatedWarriorSprite';
import { BossSpritePose, SagaBossSprite } from './SagaBossSprite';
import { getAllyById, getPotentialBonuses } from '../data/enhancementsData';

type BossEraFilter = 'ALL' | SagaEra;
type BossIntent =
  | 'RUSH_COMBO'
  | 'KI_BARRAGE'
  | 'CHARGING_ULTIMATE'
  | 'GUARD_COUNTER'
  | 'REGEN_SURGE';

const REGENERATING_BOSS_IDS = new Set([
  'cell_perfect',
  'kid_buu',
  'metal_cooler',
  'fused_zamasu',
  'omega_shenron',
]);

const BEERUS_AND_UP_IDS = new Set([
  'beerus',
  'hit',
  'fused_zamasu',
  'jiren',
  'broly_dbs',
  'black_frieza',
  'whis',
  'grand_priest',
  'grand_zeno',
]);

function isBeerusOrUpBoss(boss: SagaBoss): boolean {
  return (
    BEERUS_AND_UP_IDS.has(boss.id) ||
    Boolean(boss.isAlmostUnbeatable || boss.isZeno || boss.isGrandPriest)
  );
}

function getBossMitigationFactor(boss: SagaBoss): number {
  const isZenoFight = Boolean(boss.isZeno || boss.id === 'grand_zeno');
  if (isZenoFight) return 0.34;
  if (boss.isAlmostUnbeatable || boss.isGrandPriest || boss.id === 'grand_priest') return 0.38;
  switch (boss.id) {
    case 'whis':
      return 0.44;
    case 'black_frieza':
      return 0.48;
    case 'broly_dbs':
    case 'jiren':
      return 0.52;
    case 'fused_zamasu':
      return 0.56;
    case 'hit':
    case 'beerus':
      return 0.62;
    default:
      return 0.85;
  }
}

function getBossParryChance(boss: SagaBoss, blinded: boolean): number {
  let base = 0;
  if (boss.isZeno || boss.id === 'grand_zeno') base = 0.28;
  else if (boss.isAlmostUnbeatable || boss.id === 'grand_priest') base = 0.36;
  else if (boss.id === 'whis') base = 0.34;
  else if (boss.id === 'hit') base = 0.24;
  else if (boss.id === 'black_frieza') base = 0.24;
  else if (boss.id === 'jiren' || boss.id === 'broly_dbs') base = 0.22;
  else if (boss.id === 'beerus' || boss.id === 'fused_zamasu') base = 0.19;
  return blinded ? base * 0.45 : base;
}

function getBossIntentLabel(intent: BossIntent, boss: SagaBoss, bossGuarding: boolean): string {
  if (bossGuarding) return `Counter Barrier Active`;
  switch (intent) {
    case 'CHARGING_ULTIMATE':
      return `Charging ${boss.specialAttack}`;
    case 'GUARD_COUNTER':
      return 'Preparing Energy Barrier';
    case 'REGEN_SURGE':
      return 'Regenerating Cells & Ki';
    case 'KI_BARRAGE':
      return 'Locking On Energy Wave';
    default:
      return 'Ready for Rush Combo';
  }
}

function chooseNextBossIntent(
  boss: SagaBoss,
  nextEnemyHp: number,
  enemyMaxHp: number,
  nextBossKi: number,
  enraged: boolean,
  playerUsedKiAttack: boolean,
  turn: number
): BossIntent {
  const hpRatio = nextEnemyHp / Math.max(1, enemyMaxHp);
  const ultimateThreshold = isBeerusOrUpBoss(boss) ? 58 : 70;
  if (nextBossKi >= ultimateThreshold) {
    return 'CHARGING_ULTIMATE';
  }
  if (REGENERATING_BOSS_IDS.has(boss.id) && hpRatio < 0.72 && turn % 3 === 0) {
    return 'REGEN_SURGE';
  }
  if (playerUsedKiAttack && hpRatio < 0.85 && Math.random() < (isBeerusOrUpBoss(boss) ? 0.38 : 0.3)) {
    return 'GUARD_COUNTER';
  }
  if (enraged && Math.random() < 0.52) {
    return 'KI_BARRAGE';
  }
  const roll = Math.random();
  if (roll < 0.44) return 'RUSH_COMBO';
  if (roll < 0.82) return 'KI_BARRAGE';
  return 'GUARD_COUNTER';
}

interface CombatVisualState {
  seqId: number;
  playerPose: WarriorTrainingPose;
  bossPose: BossSpritePose;
  playerAnimClass: string;
  bossAnimClass: string;
  arenaShake: boolean;
  beam: {
    direction: 'RIGHT' | 'LEFT';
    color: string;
    secondary: string;
    label: string;
  } | null;
  impactOnBoss: { key: number; text: string; tone: 'DAMAGE' | 'CRIT' | 'PARRY' | 'GUARD' } | null;
  impactOnPlayer: { key: number; text: string; tone: 'DAMAGE' | 'EVADE' | 'BLOCK' | 'HEAL' } | null;
  playerGuardShield: boolean;
}

const INITIAL_COMBAT_VISUAL: CombatVisualState = {
  seqId: 0,
  playerPose: 'IDLE',
  bossPose: 'IDLE',
  playerAnimClass: '',
  bossAnimClass: '',
  arenaShake: false,
  beam: null,
  impactOnBoss: null,
  impactOnPlayer: null,
  playerGuardShield: false,
};

interface SagaBattleArenaProps {
  player: PlayerProgress;
  nowMs: number;
  initialBossId?: string | null;
  initialIsPlanetThroneRematch?: boolean;
  onConsumeInitialBoss?: () => void;
  onSelectForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onUseSenzu: () => void;
  onUpdateClothing?: (updater: (prev: PlayerProgress) => Partial<PlayerProgress>) => void;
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
  lethalHitsSurvived: number;
  techniqueCooldowns: Record<string, number>;
  allyAssistCooldown: number;
  bossBlindedTurns: number;
  playerEvadeBoost: number;
  bossKi: number;
  bossIntent: BossIntent;
  bossGuarding: boolean;
  bossEnraged: boolean;
  log: string[];
  outcome: 'ONGOING' | 'VICTORY' | 'DEFEAT' | 'THROWN_OUT' | 'BOSS_RETREATED';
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
  onUpdateClothing,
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
  const [arenaBgFailed, setArenaBgFailed] = useState(false);
  const [battleWardrobeOpen, setBattleWardrobeOpen] = useState(false);
  const [isAnimatingTurn, setIsAnimatingTurn] = useState(false);
  const [combatVisual, setCombatVisual] = useState<CombatVisualState>(INITIAL_COMBAT_VISUAL);
  const animTimersRef = useRef<number[]>([]);
  const availableKaiokenMults = KAIOKEN_MULTIPLIERS;
  const isImmortalOrGod = Boolean(player.hasGodhood || player.hasImmortality);

  const clearCombatTimers = () => {
    for (const id of animTimersRef.current) {
      window.clearTimeout(id);
    }
    animTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearCombatTimers();
    };
  }, []);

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
  const activeAlly = useMemo(() => getAllyById(player.activeAllyId), [player.activeAllyId]);
  const potentialBonuses = useMemo(
    () => getPotentialBonuses(player),
    [player.potentialUpgrades]
  );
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
    clearCombatTimers();
    setIsAnimatingTurn(false);
    setArenaBgFailed(false);
    setCombatVisual(INITIAL_COMBAT_VISUAL);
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
      lethalHitsSurvived: 0,
      techniqueCooldowns: {},
      allyAssistCooldown: 0,
      bossBlindedTurns: 0,
      playerEvadeBoost: 0,
      bossKi: 35,
      bossIntent: 'RUSH_COMBO',
      bossGuarding: false,
      bossEnraged: false,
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

  const triggerVisualSequence = (opts: {
    playerKind: 'MELEE' | 'BEAM' | 'ZENKAI' | 'GUARD' | 'PARRIED';
    playerBeamLabel?: string;
    playerDmg: number;
    playerCrit?: boolean;
    bossCounter?: {
      intent: BossIntent;
      dmg: number;
      evaded: boolean;
      blocked: boolean;
      beamLabel: string;
      heavyImpact: boolean;
      restingBossPose: BossSpritePose;
    };
    bossDefeated?: boolean;
    playerDefeated?: boolean;
  }) => {
    clearCombatTimers();
    const seqId = Date.now();
    const isMelee = opts.playerKind === 'MELEE';
    const isBeam = opts.playerKind === 'BEAM' || opts.playerKind === 'ZENKAI';
    const isGuard = opts.playerKind === 'GUARD';
    const bossColor = battle?.boss.auraColor || '#F43F5E';

    setIsAnimatingTurn(true);
    setCombatVisual({
      seqId,
      playerPose: isMelee ? 'STRIKE' : isBeam ? 'KI_CHARGE' : 'IDLE',
      bossPose: opts.playerKind === 'PARRIED' ? 'GUARD' : opts.playerDmg > 0 ? 'HIT' : 'IDLE',
      playerAnimClass: isMelee ? 'animate-battle-lunge-right' : '',
      bossAnimClass:
        opts.playerDmg > 0 && opts.playerKind !== 'PARRIED' ? 'animate-battle-hit-right' : '',
      arenaShake: opts.playerKind === 'ZENKAI' || Boolean(opts.playerCrit),
      beam: isBeam
        ? {
            direction: 'RIGHT',
            color: activeForm.auraColor,
            secondary: activeForm.auraSecondary || activeForm.auraColor,
            label: opts.playerBeamLabel || 'Energy Wave',
          }
        : null,
      impactOnBoss:
        opts.playerKind === 'PARRIED'
          ? { key: seqId + 1, text: 'PARRIED!', tone: 'PARRY' }
          : opts.playerDmg > 0
          ? {
              key: seqId + 1,
              text: `${opts.playerCrit ? 'CRIT! ' : ''}-${formatPowerNumber(opts.playerDmg)}`,
              tone: opts.playerCrit ? 'CRIT' : 'DAMAGE',
            }
          : isGuard
          ? { key: seqId + 1, text: 'CHARGING', tone: 'GUARD' }
          : null,
      impactOnPlayer: null,
      playerGuardShield: isGuard,
    });

    if (opts.bossDefeated || !opts.bossCounter) {
      const endTimer = window.setTimeout(() => {
        setCombatVisual((prev) => ({
          ...prev,
          playerPose: 'IDLE',
          bossPose: opts.bossDefeated ? 'DEFEATED' : 'IDLE',
          playerAnimClass: '',
          bossAnimClass: '',
          arenaShake: false,
          beam: null,
          impactOnBoss: null,
          playerGuardShield: false,
        }));
        setIsAnimatingTurn(false);
      }, 650);
      animTimersRef.current.push(endTimer);
      return;
    }

    const counter = opts.bossCounter;
    const isBossBeam =
      counter.intent === 'KI_BARRAGE' || counter.intent === 'CHARGING_ULTIMATE';
    const isBossGuard = counter.intent === 'GUARD_COUNTER';

    const t1 = window.setTimeout(() => {
      if (isBossBeam) {
        soundEngine.playKiBlast();
      } else {
        soundEngine.playStrike(!counter.evaded);
      }
      setCombatVisual({
        seqId: seqId + 2,
        playerPose: 'IDLE',
        bossPose: isBossGuard
          ? 'GUARD'
          : isBossBeam
          ? 'KI_BLAST'
          : counter.intent === 'REGEN_SURGE'
          ? 'CHARGE'
          : 'ATTACK',
        playerAnimClass:
          counter.dmg > 0 && !counter.evaded && !isBossGuard
            ? 'animate-battle-hit-left'
            : '',
        bossAnimClass:
          !isBossBeam && !isBossGuard && counter.intent !== 'REGEN_SURGE'
            ? 'animate-battle-lunge-left'
            : '',
        arenaShake: counter.heavyImpact && !counter.evaded,
        beam: isBossBeam
          ? {
              direction: 'LEFT',
              color: bossColor,
              secondary: counter.intent === 'CHARGING_ULTIMATE' ? '#FDE047' : '#FFFFFF',
              label: counter.beamLabel,
            }
          : null,
        impactOnBoss:
          counter.intent === 'GUARD_COUNTER'
            ? { key: seqId + 3, text: 'BARRIER UP!', tone: 'GUARD' }
            : counter.intent === 'REGEN_SURGE'
            ? { key: seqId + 3, text: 'REGEN!', tone: 'GUARD' }
            : null,
        impactOnPlayer: {
          key: seqId + 4,
          text: counter.evaded
            ? `EVADED! (-${formatPowerNumber(counter.dmg)})`
            : counter.blocked
            ? `GUARDED! (-${formatPowerNumber(counter.dmg)})`
            : `-${formatPowerNumber(counter.dmg)}`,
          tone: counter.evaded ? 'EVADE' : counter.blocked ? 'BLOCK' : 'DAMAGE',
        },
        playerGuardShield: isGuard,
      });
    }, 390);

    const t2 = window.setTimeout(() => {
      setCombatVisual({
        seqId: seqId + 5,
        playerPose: 'IDLE',
        bossPose: opts.playerDefeated
          ? 'IDLE'
          : counter.restingBossPose,
        playerAnimClass: '',
        bossAnimClass: '',
        arenaShake: false,
        beam: null,
        impactOnBoss: null,
        impactOnPlayer: null,
        playerGuardShield: false,
      });
      setIsAnimatingTurn(false);
    }, 820);

    animTimersRef.current.push(t1, t2);
  };

  const applyBossCounterAndEndTurn = (
    state: ActiveBattleState,
    rawPlayerDmg: number,
    nextKi: number,
    guardMult: number,
    playerLog: string,
    actionMeta: {
      kind: 'MELEE' | 'BEAM' | 'ZENKAI' | 'GUARD' | 'PARRIED';
      beamLabel?: string;
      crit?: boolean;
      piercesBarrier?: boolean;
    }
  ) => {
    const boss = state.boss;
    const isZenoFight = Boolean(boss.isZeno || boss.id === 'grand_zeno');
    const nextLogs = [...state.log];

    // Check if boss had Barrier Counter stance active!
    let finalPlayerDmg = rawPlayerDmg;
    let barrierCounterDamage = 0;
    let adjustedPlayerLog = playerLog;
    let bossBarrierStillUp = state.bossGuarding;

    if (state.bossGuarding && rawPlayerDmg > 0) {
      if (actionMeta.piercesBarrier) {
        finalPlayerDmg = Math.round(rawPlayerDmg * 1.15);
        bossBarrierStillUp = false;
        adjustedPlayerLog = `${playerLog} Barrier SHATTERED!`;
      } else if (actionMeta.kind === 'MELEE') {
        finalPlayerDmg = Math.round(rawPlayerDmg * 0.65);
        barrierCounterDamage = Math.max(8, Math.round(state.playerMaxHp * 0.08));
        bossBarrierStillUp = false;
        adjustedPlayerLog = `${playerLog} (${boss.name}'s Barrier absorbed 35% & shocked you for ${formatPowerNumber(barrierCounterDamage)}!)`;
      } else {
        finalPlayerDmg = Math.round(rawPlayerDmg * 0.85);
        bossBarrierStillUp = false;
        adjustedPlayerLog = `${playerLog} (Broke through ${boss.name}'s Barrier!)`;
      }
    } else if (actionMeta.kind === 'GUARD') {
      bossBarrierStillUp = false;
    }

    nextLogs.unshift(adjustedPlayerLog);

    const rawEnemyHp = state.enemyHp - finalPlayerDmg;
    let nextEnemyHp = Math.max(0, rawEnemyHp);
    const nextTotalDamage = state.totalDamage + finalPlayerDmg;

    if (nextEnemyHp <= 0) {
      soundEngine.playVictory();
      onBattleVictory(boss, nextTotalDamage, state.isGrandPriestRematch);
      setBattle({
        ...state,
        enemyHp: 0,
        ki: nextKi,
        totalDamage: nextTotalDamage,
        bossGuarding: false,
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
      triggerVisualSequence({
        playerKind: actionMeta.kind,
        playerBeamLabel: actionMeta.beamLabel,
        playerDmg: finalPlayerDmg,
        playerCrit: actionMeta.crit,
        bossDefeated: true,
      });
      return;
    }

    // Check Enrage Phase (<60% HP for Beerus & up, <50% for standard)
    const beerusTier = isBeerusOrUpBoss(boss);
    const enrageThreshold = beerusTier ? 0.6 : 0.5;
    const triggeredEnrageNow = !state.bossEnraged && nextEnemyHp <= state.enemyMaxHp * enrageThreshold;
    const bossEnraged = state.bossEnraged || triggeredEnrageNow;
    if (triggeredEnrageNow) {
      nextLogs.unshift(
        `${boss.name} ROARS in fury — Limit-Break Enrage awakened! (+${beerusTier ? '28%' : '20%'} Attack Power)`
      );
    }

    // Execute Boss's Telegraphed / Chosen Turn Action
    const executedIntent = state.bossIntent;
    const ratio = Math.max(0.08, Math.min(28, boss.powerLevel / Math.max(1, effectivePL)));
    const blindFactor = state.bossBlindedTurns > 0 ? 0.35 : 1;
    const enrageFactor = bossEnraged ? (beerusTier ? 1.28 : 1.2) : 1;
    const mentorFusionMitigation = Math.max(
      0.45,
      1 - mentorMods.battleDefenseReduction - (activeFusion?.damageReductionPct ?? 0)
    );

    const counterScale = isZenoFight
      ? 0.46
      : boss.isAlmostUnbeatable || boss.isGrandPriest
      ? 0.42
      : beerusTier
      ? 0.35
      : 0.25;

    const baseCounterDmg =
      state.playerMaxHp * counterScale * Math.min(3.8, Math.pow(ratio, 0.33));

    let intentDmgMult = 1;
    let nextBossKi = state.bossKi;
    let nextBossGuarding = false;
    let bossMoveVerb = `strikes with ${boss.specialAttack}`;
    let effectiveGuardMult = guardMult;

    if (executedIntent === 'CHARGING_ULTIMATE') {
      intentDmgMult = beerusTier ? 1.95 : 1.75;
      nextBossKi = Math.max(0, state.bossKi - (beerusTier ? 58 : 70));
      bossMoveVerb = `unleashes FULL-POWER ${boss.specialAttack}`;
      // Guarding specifically counters telegraphed Ultimates!
      if (guardMult < 1) {
        effectiveGuardMult = beerusTier ? 0.35 : 0.28;
      }
    } else if (executedIntent === 'KI_BARRAGE') {
      intentDmgMult = beerusTier ? 1.24 : 1.15;
      nextBossKi = Math.min(100, state.bossKi + (beerusTier ? 26 : 20));
      bossMoveVerb = `fires a relentless ${boss.specialAttack} barrage`;
    } else if (executedIntent === 'GUARD_COUNTER') {
      intentDmgMult = beerusTier ? 0.72 : 0.6;
      nextBossGuarding = true;
      nextBossKi = Math.min(100, state.bossKi + (beerusTier ? 30 : 24));
      bossMoveVerb = `raises an Energy Barrier & strikes back`;
    } else if (executedIntent === 'REGEN_SURGE') {
      const healAmt = Math.max(60, Math.round(state.enemyMaxHp * (beerusTier ? 0.06 : 0.045)));
      nextEnemyHp = Math.min(state.enemyMaxHp, nextEnemyHp + healAmt);
      intentDmgMult = beerusTier ? 0.88 : 0.75;
      nextBossKi = Math.min(100, state.bossKi + 32);
      bossMoveVerb = `regenerates +${formatPowerNumber(healAmt)} HP & blasts`;
    } else {
      // RUSH_COMBO
      intentDmgMult = beerusTier ? 1.18 : 1.08;
      nextBossKi = Math.min(100, state.bossKi + (beerusTier ? 28 : 22));
      bossMoveVerb = `rushes in with a fierce combo & ${boss.specialAttack}`;
    }

    let enemyAttackDmg = Math.max(
      16,
      Math.round(
        baseCounterDmg *
          intentDmgMult *
          enrageFactor *
          effectiveGuardMult *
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
      activeForm.evadeBonus * 0.7 +
        state.playerEvadeBoost +
        mentorMods.battleEvadeBonus +
        potentialBonuses.battleEvadeBonus
    );
    let dodgeNote = '';
    let didEvade = false;
    if (evadeRoll < totalEvadeChance) {
      enemyAttackDmg = Math.round(enemyAttackDmg * 0.25);
      dodgeNote = ' (Evaded!)';
      didEvade = true;
    }

    // Perfect Guard reflection on a telegraphed Ultimate!
    let guardReflectNote = '';
    if (executedIntent === 'CHARGING_ULTIMATE' && guardMult < 1 && !didEvade) {
      const shockReflect = Math.max(15, Math.round(boss.maxHp * 0.06));
      nextEnemyHp = Math.max(1, nextEnemyHp - shockReflect);
      guardReflectNote = ` (Guarded Ultimate — Reflected ${formatPowerNumber(shockReflect)}!)`;
    }

    // Racial & Form Regeneration (Namekian +3%, Majin +4%, Super Saiyan God +4%)
    const regenPct =
      (player.raceId === 'namekian' ? 0.03 : player.raceId === 'majin' ? 0.04 : 0) +
      (activeForm.id === 'ssg' || (activeForm.id as string) === 'half_ssg' ? 0.04 : 0);
    const regenHeal = regenPct > 0 ? Math.round(state.playerMaxHp * regenPct) : 0;

    const totalIncomingToPlayer = enemyAttackDmg + barrierCounterDamage + recoil;
    const rawNextHp = Math.max(0, state.playerHp - totalIncomingToPlayer);
    let nextPlayerHp =
      rawNextHp > 0 && regenHeal > 0
        ? Math.min(state.playerMaxHp, rawNextHp + regenHeal)
        : rawNextHp;
    let nextLethalHitsSurvived = state.lethalHitsSurvived;
    let survivedFatalAsGodOrImmortal = false;

    const bossMoveMsg = `${boss.name} ${bossMoveVerb} for ${enemyAttackDmg.toLocaleString()} damage${
      state.bossBlindedTurns > 0 ? ' (Blinded!)' : ''
    }${dodgeNote}${guardReflectNote}${
      recoil > 0 ? ` (+${recoil.toLocaleString()} Kaioken recoil)` : ''
    }${rawNextHp > 0 && regenHeal > 0 ? ` · Regenerated +${formatPowerNumber(regenHeal)} HP` : ''}!`;
    nextLogs.unshift(bossMoveMsg);

    const upcomingIntent = chooseNextBossIntent(
      boss,
      nextEnemyHp,
      state.enemyMaxHp,
      nextBossKi,
      bossEnraged,
      actionMeta.kind === 'BEAM' || actionMeta.kind === 'ZENKAI',
      state.turn + 1
    );
    const restingBossPose: BossSpritePose = nextBossGuarding
      ? 'GUARD'
      : upcomingIntent === 'CHARGING_ULTIMATE'
      ? 'CHARGE'
      : 'IDLE';

    if (nextPlayerHp <= 0 && isImmortalOrGod) {
      survivedFatalAsGodOrImmortal = true;
      nextLethalHitsSurvived += 1;
      const divineTag = player.hasGodhood && player.hasImmortality
        ? 'Godhood & Immortality'
        : player.hasGodhood
        ? 'Divine Godhood'
        : 'Eternal Immortality';
      nextPlayerHp = Math.max(
        1,
        Math.round(state.playerMaxHp * (player.hasImmortality ? 0.14 : 0.08))
      );

      const opponentRetreats =
        nextLethalHitsSurvived >= 6 &&
        (nextLethalHitsSurvived >= 9 || Math.random() < 0.35);

      if (opponentRetreats) {
        soundEngine.playVictory();
        setBattle({
          ...state,
          playerHp: nextPlayerHp,
          enemyHp: nextEnemyHp,
          ki: Math.min(player.maxKi, nextKi + 20),
          totalDamage: nextTotalDamage,
          lethalHitsSurvived: nextLethalHitsSurvived,
          bossKi: nextBossKi,
          bossGuarding: false,
          bossEnraged,
          outcome: 'BOSS_RETREATED',
          log: [
            `OPPONENT RETREATED! Unable to kill a warrior protected by ${divineTag}, ${boss.name} withdrew from the arena!`,
            ...nextLogs,
          ].slice(0, 7),
        });
        triggerVisualSequence({
          playerKind: actionMeta.kind,
          playerBeamLabel: actionMeta.beamLabel,
          playerDmg: finalPlayerDmg,
          playerCrit: actionMeta.crit,
          bossCounter: {
            intent: executedIntent,
            dmg: enemyAttackDmg + barrierCounterDamage,
            evaded: didEvade,
            blocked: guardMult < 1,
            beamLabel: boss.specialAttack,
            heavyImpact: executedIntent === 'CHARGING_ULTIMATE',
            restingBossPose: 'IDLE',
          },
        });
        return;
      }

      nextLogs.unshift(
        `${divineTag} defies death — ${player.warriorName} cannot die and endures the blow (${formatPowerNumber(nextPlayerHp)} HP restored)!`
      );
    }

    if (nextPlayerHp <= 0) {
      soundEngine.playDefeat();
      triggerVisualSequence({
        playerKind: actionMeta.kind,
        playerBeamLabel: actionMeta.beamLabel,
        playerDmg: finalPlayerDmg,
        playerCrit: actionMeta.crit,
        bossCounter: {
          intent: executedIntent,
          dmg: enemyAttackDmg + barrierCounterDamage,
          evaded: didEvade,
          blocked: guardMult < 1,
          beamLabel: boss.specialAttack,
          heavyImpact: executedIntent === 'CHARGING_ULTIMATE',
          restingBossPose: 'IDLE',
        },
        playerDefeated: true,
      });

      if (boss.id === 'king_vegeta') {
        onKingVegetaDefeatPlayer(Boolean(state.isKingVegetaThroneRematch));
        setBattle({
          ...state,
          playerHp: 0,
          enemyHp: nextEnemyHp,
          ki: nextKi,
          totalDamage: nextTotalDamage,
          bossKi: nextBossKi,
          bossGuarding: false,
          bossEnraged,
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
        bossKi: nextBossKi,
        bossGuarding: false,
        bossEnraged,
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
      lethalHitsSurvived: nextLethalHitsSurvived,
      techniqueCooldowns: tickedCooldowns,
      allyAssistCooldown: Math.max(0, state.allyAssistCooldown - 1),
      bossBlindedTurns: Math.max(0, state.bossBlindedTurns - 1),
      playerEvadeBoost: 0,
      bossKi: nextBossKi,
      bossIntent: upcomingIntent,
      bossGuarding: bossBarrierStillUp || nextBossGuarding,
      bossEnraged,
      zenkaiCharge:
        player.raceId === 'saiyan' ? Math.min(100, state.zenkaiCharge + 18) : state.zenkaiCharge,
      log: nextLogs.slice(0, 7),
    });

    if (survivedFatalAsGodOrImmortal) {
      soundEngine.playTransform();
    }

    triggerVisualSequence({
      playerKind: actionMeta.kind,
      playerBeamLabel: actionMeta.beamLabel,
      playerDmg: finalPlayerDmg,
      playerCrit: actionMeta.crit,
      bossCounter: {
        intent: executedIntent,
        dmg: enemyAttackDmg + barrierCounterDamage,
        evaded: didEvade,
        blocked: guardMult < 1,
        beamLabel: boss.specialAttack,
        heavyImpact: executedIntent === 'CHARGING_ULTIMATE',
        restingBossPose,
      },
    });
  };

  const handleBattleAction = (action: 'STRIKE' | 'KI_BLAST' | 'GUARD' | 'ZENKAI') => {
    if (!battle || battle.outcome !== 'ONGOING' || isAnimatingTurn) return;
    const boss = battle.boss;
    const beerusTier = isBeerusOrUpBoss(boss);

    const plAdvantage = Math.max(
      0.03,
      Math.min(beerusTier ? 5.2 : 7.5, Math.pow(effectivePL / Math.max(1, boss.powerLevel), beerusTier ? 0.28 : 0.31))
    );
    const friezaDmgBonus = player.raceId === 'frieza' ? 1.1 : 1;
    const kaiokenStrikeBonus = isKaiokenFormId(activeForm.id) ? 1.15 : 1;
    const statFactor =
      (1 + Math.min(2.6, Math.sqrt(Math.max(1, effectiveStats.strength + effectiveStats.kiControl)) * 0.032)) *
      friezaDmgBonus;
    const isZenoFight = Boolean(boss.isZeno || boss.id === 'grand_zeno');
    const bossMitigation = getBossMitigationFactor(boss);
    const parryChance = getBossParryChance(boss, battle.bossBlindedTurns > 0);

    // Beerus & Up Divine / Time-Skip / Ultra Instinct Reflex Parry
    if (
      parryChance > 0 &&
      (action === 'STRIKE' || action === 'KI_BLAST') &&
      Math.random() < parryChance
    ) {
      soundEngine.playStrike(false);
      applyBossCounterAndEndTurn(
        battle,
        Math.max(1, Math.round(boss.maxHp * 0.015)),
        battle.ki,
        1,
        isZenoFight
          ? `${boss.name} deflected your wave with an Omni-Guard barrier!`
          : boss.id === 'hit'
          ? `${boss.name} stepped through Time-Skip to slip past your attack!`
          : `${boss.name} effortlessly parried your assault with divine battle instinct!`,
        { kind: 'PARRIED' }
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
        `${player.warriorName} charges Ki and guards (+${Math.round(guardKiPct * 100)}% Ki, 60% damage guard).`,
        { kind: 'GUARD' }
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
        20,
        Math.round(
          boss.maxHp * 0.2 * plAdvantage * statFactor * bossMitigation * critBonusMult
        )
      );
      const note = `Blasted ${boss.name} with Full-Power Energy Wave for ${formatPowerNumber(dmg)} damage${critTag}!`;
      applyBossCounterAndEndTurn(battle, dmg, battle.ki - kiCost, 1, note, {
        kind: 'BEAM',
        beamLabel: 'Energy Wave',
        crit: critBonusMult > 1,
      });
      return;
    }

    if (action === 'ZENKAI') {
      if (player.raceId !== 'saiyan' || battle.zenkaiCharge < 100) return;
      soundEngine.playTransform();
      const dmg = Math.max(
        35,
        Math.round(
          boss.maxHp * 0.36 * plAdvantage * statFactor * bossMitigation * critBonusMult
        )
      );
      const updated = { ...battle, zenkaiCharge: 0 };
      applyBossCounterAndEndTurn(
        updated,
        dmg,
        Math.min(player.maxKi, battle.ki + 30),
        0.75,
        `SAIYAN ZENKAI SURGE! Crushed ${boss.name} for ${formatPowerNumber(dmg)} damage${critTag}!`,
        {
          kind: 'ZENKAI',
          beamLabel: 'Zenkai Surge',
          crit: true,
          piercesBarrier: true,
        }
      );
      return;
    }

    // Strike
    soundEngine.playStrike(true);
    const dmg = Math.max(
      12,
      Math.round(
        boss.maxHp *
          0.14 *
          plAdvantage *
          statFactor *
          kaiokenStrikeBonus *
          bossMitigation *
          critBonusMult
      )
    );
    const note = `Combo Strike landed on ${boss.name} for ${formatPowerNumber(dmg)} damage${critTag}!`;
    applyBossCounterAndEndTurn(
      battle,
      dmg,
      Math.min(player.maxKi, battle.ki + 10),
      1,
      note,
      {
        kind: 'MELEE',
        crit: critBonusMult > 1,
      }
    );
  };

  const handleUseTechnique = (techId: KiTechniqueId) => {
    if (!battle || battle.outcome !== 'ONGOING' || isAnimatingTurn) return;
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
    const beerusTier = isBeerusOrUpBoss(boss);
    const rank = getTechniqueRank(techRanks, tech.id);
    const techMult = getTechniqueDamageMultiplier(tech, rank);
    const plAdvantage = Math.max(
      0.03,
      Math.min(beerusTier ? 5.2 : 7.5, Math.pow(effectivePL / Math.max(1, boss.powerLevel), beerusTier ? 0.28 : 0.31))
    );
    const friezaDmgBonus = player.raceId === 'frieza' ? 1.1 : 1;
    const statFactor =
      (1 + Math.min(2.6, Math.sqrt(Math.max(1, effectiveStats.strength + effectiveStats.kiControl)) * 0.032)) *
      friezaDmgBonus;
    const baseMitigation = getBossMitigationFactor(boss);
    const pierceMitigation =
      tech.effectType === 'PIERCE' || tech.effectType === 'DESTRUCTION'
        ? Math.max(baseMitigation, beerusTier ? 0.68 : 0.86)
        : baseMitigation;

    let extraMult = 1;
    if (tech.id === 'galick_gun' && battle.playerHp < battle.playerMaxHp * 0.5) {
      extraMult = 1.3;
    } else if (tech.effectType === 'ANTI_EVIL') {
      extraMult = 1.45;
    }

    const hakaiBonus =
      tech.effectType === 'DESTRUCTION' ? Math.round(boss.maxHp * (beerusTier ? 0.04 : 0.06)) : 0;

    const dmg = Math.max(
      16,
      Math.round(
        boss.maxHp *
          0.12 *
          techMult *
          potentialBonuses.techDamageMult *
          plAdvantage *
          statFactor *
          pierceMitigation *
          extraMult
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
        ? ' (Enemy Blinded -65% attack!)'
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
      `${player.warriorName} ${tech.battleLine} (Lv ${rank}) for ${formatPowerNumber(dmg)} damage${effectSuffix}!`,
      {
        kind: tech.id === 'dragon_fist' || tech.id === 'instant_transmission' ? 'MELEE' : 'BEAM',
        beamLabel: tech.name,
        piercesBarrier: tech.effectType === 'PIERCE' || tech.effectType === 'DESTRUCTION',
      }
    );
  };

  const handleUseAllyAssist = () => {
    if (!battle || battle.outcome !== 'ONGOING' || isAnimatingTurn || !activeAlly) return;
    if (battle.allyAssistCooldown > 0) return;

    const boss = battle.boss;
    const beerusTier = isBeerusOrUpBoss(boss);
    const plAdvantage = Math.max(
      0.04,
      Math.min(
        beerusTier ? 5.2 : 7.5,
        Math.pow(effectivePL / Math.max(1, boss.powerLevel), beerusTier ? 0.28 : 0.31)
      )
    );
    const statFactor =
      1 + Math.min(2.4, Math.sqrt(Math.max(1, effectiveStats.strength + effectiveStats.kiControl)) * 0.03);
    const baseMitigation = getBossMitigationFactor(boss);
    const mitigation = activeAlly.piercesBarrier
      ? Math.max(baseMitigation, beerusTier ? 0.68 : 0.86)
      : baseMitigation;

    const assistDmg = Math.max(
      20,
      Math.round(boss.maxHp * activeAlly.damageScale * plAdvantage * statFactor * mitigation)
    );
    const healHp =
      activeAlly.healHpPct > 0 ? Math.round(battle.playerMaxHp * activeAlly.healHpPct) : 0;
    const restoreKi =
      activeAlly.restoreKiPct > 0 ? Math.round(player.maxKi * activeAlly.restoreKiPct) : 0;

    const nextHpAfterHeal = Math.min(battle.playerMaxHp, battle.playerHp + healHp);
    const nextKiAfterRestore = Math.min(player.maxKi, battle.ki + restoreKi);

    soundEngine.playKiBlast();
    const updatedBattle: ActiveBattleState = {
      ...battle,
      playerHp: nextHpAfterHeal,
      allyAssistCooldown: activeAlly.cooldownTurns + 1,
      bossBlindedTurns:
        activeAlly.blindTurns > 0
          ? Math.max(battle.bossBlindedTurns, activeAlly.blindTurns)
          : battle.bossBlindedTurns,
      playerEvadeBoost: Math.max(battle.playerEvadeBoost, activeAlly.evadeBoost),
      zenkaiCharge:
        player.raceId === 'saiyan'
          ? Math.min(100, battle.zenkaiCharge + activeAlly.zenkaiBoost)
          : battle.zenkaiCharge,
    };

    const bonusNotes: string[] = [];
    if (healHp > 0) bonusNotes.push(`+${formatPowerNumber(healHp)} HP`);
    if (restoreKi > 0) bonusNotes.push(`+${formatPowerNumber(restoreKi)} Ki`);
    if (activeAlly.blindTurns > 0) bonusNotes.push('Enemy Blinded');
    if (activeAlly.evadeBoost > 0) bonusNotes.push(`+${Math.round(activeAlly.evadeBoost * 100)}% Evade`);
    if (player.raceId === 'saiyan' && activeAlly.zenkaiBoost > 0) {
      bonusNotes.push(`+${activeAlly.zenkaiBoost}% Zenkai`);
    }

    applyBossCounterAndEndTurn(
      updatedBattle,
      assistDmg,
      nextKiAfterRestore,
      1,
      `Tag-Team Assist! ${activeAlly.name} fires ${activeAlly.assistName} for ${formatPowerNumber(assistDmg)} damage${
        bonusNotes.length > 0 ? ` (${bonusNotes.join(' · ')})` : ''
      }!`,
      {
        kind: 'BEAM',
        beamLabel: `${activeAlly.name} · ${activeAlly.assistName}`,
        piercesBarrier: activeAlly.piercesBarrier,
      }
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

            <div className="flex flex-wrap items-center gap-2">
              {onUpdateClothing && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setBattleWardrobeOpen((open) => !open);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    battleWardrobeOpen
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-amber-400/60 hover:text-white'
                  }`}
                >
                  <Shirt className="h-3.5 w-3.5 text-amber-300" />
                  Battle Clothing
                </button>
              )}

              {battle.outcome !== 'ONGOING' ? (
                <button
                  type="button"
                  onClick={() => {
                    clearCombatTimers();
                    setIsAnimatingTurn(false);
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
                    clearCombatTimers();
                    setIsAnimatingTurn(false);
                    soundEngine.playClick();
                    setBattle(null);
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                >
                  Retreat
                </button>
              )}
            </div>
          </div>

          {/* Live Animated Visual Battle Stage */}
          <div
            className={`relative h-56 sm:h-64 md:h-72 w-full overflow-hidden rounded-xl border border-slate-700 bg-[#060913] ${
              combatVisual.arenaShake ? 'animate-battle-arena-shake' : ''
            }`}
          >
            {!arenaBgFailed ? (
              <img
                src={ASSETS.arenaWasteland}
                alt="Saga Battle Wasteland"
                referrerPolicy="no-referrer"
                onError={() => setArenaBgFailed(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
              />
            ) : (
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-900 via-[#0D1320] to-slate-950" />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/20 to-[#060913]/65" />

            {/* Dual Aura Ground Lighting */}
            <div
              className="pointer-events-none absolute inset-0 opacity-65"
              style={{
                background: `radial-gradient(circle at 24% 72%, ${activeForm.auraColor}36 0%, transparent 42%), radial-gradient(circle at 76% 72%, ${battle.boss.auraColor}38 0%, transparent 44%)`,
              }}
            />

            {/* Top HUD Readout Over Stage */}
            <div className="relative z-20 flex items-start justify-between gap-2 px-2.5 sm:px-4 pt-2.5 sm:pt-3">
              <div className="space-y-0.5 min-w-0">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-300 drop-shadow truncate max-w-[115px] sm:max-w-none">
                  {player.warriorName} · {activeForm.shortName}
                </p>
                <p className="font-mono-tabular text-[10px] sm:text-[11px] text-slate-200 drop-shadow">
                  PL {formatPowerNumber(effectivePL)}
                </p>
              </div>

              <div className="text-center shrink-0">
                <span className="font-display text-xs sm:text-base tracking-widest text-amber-300 drop-shadow">
                  TURN {battle.turn}
                </span>
                {battle.bossIntent === 'CHARGING_ULTIMATE' && battle.outcome === 'ONGOING' && (
                  <p className="text-[10px] sm:text-[11px] font-bold text-rose-300 drop-shadow">
                    ALERT: Guard Incoming Ultimate!
                  </p>
                )}
              </div>

              <div className="space-y-0.5 text-right min-w-0">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-rose-300 drop-shadow truncate max-w-[115px] sm:max-w-none">
                  {battle.boss.name}
                  {battle.bossEnraged ? ' (ENRAGED)' : ''}
                </p>
                <p className="font-mono-tabular text-[10px] sm:text-[11px] text-amber-200 drop-shadow truncate max-w-[115px] sm:max-w-none">
                  {getBossIntentLabel(battle.bossIntent, battle.boss, battle.bossGuarding)}
                </p>
              </div>
            </div>

            {/* Active Fight Sprites Layer */}
            <div className="relative z-10 flex h-[calc(100%-46px)] w-full items-end justify-between px-2 sm:px-8 pb-2">
              {/* Player Fighter (Left) */}
              <div className="relative flex h-36 w-28 sm:h-48 sm:w-40 md:h-56 md:w-48 items-end justify-center">
                <div
                  className={`relative h-full w-full ${combatVisual.playerAnimClass}`}
                >
                  <AnimatedWarriorSprite
                    player={player}
                    form={activeForm}
                    pose={combatVisual.playerPose}
                    clothingOverride={getEffectiveBattleClothing(player)}
                    compact
                  />
                  {combatVisual.playerGuardShield && (
                    <div
                      className="pointer-events-none absolute inset-4 rounded-full border-2 border-emerald-400/80 bg-emerald-400/15 shadow-[0_0_24px_rgba(16,185,129,0.5)]"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {combatVisual.impactOnPlayer && (
                  <>
                    {combatVisual.impactOnPlayer.tone === 'DAMAGE' && (
                      <div
                        key={`p-burst-${combatVisual.impactOnPlayer.key}`}
                        className="pointer-events-none absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-400/60 blur-sm animate-battle-impact-burst"
                      />
                    )}
                    <div
                      key={`p-dmg-${combatVisual.impactOnPlayer.key}`}
                      className={`pointer-events-none absolute left-1/2 top-4 z-30 -translate-x-1/2 font-display text-lg sm:text-2xl tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap animate-battle-float-dmg ${
                        combatVisual.impactOnPlayer.tone === 'EVADE'
                          ? 'text-sky-300'
                          : combatVisual.impactOnPlayer.tone === 'BLOCK'
                          ? 'text-emerald-300'
                          : combatVisual.impactOnPlayer.tone === 'HEAL'
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {combatVisual.impactOnPlayer.text}
                    </div>
                  </>
                )}
              </div>

              {/* Center Beam / Clash VFX Lane */}
              {combatVisual.beam && (
                <div
                  key={`beam-${combatVisual.seqId}`}
                  className="pointer-events-none absolute left-[22%] right-[22%] top-[48%] z-20 -translate-y-1/2"
                >
                  <div
                    className={`relative h-5 sm:h-7 w-full rounded-full ${
                      combatVisual.beam.direction === 'RIGHT'
                        ? 'animate-battle-beam-right'
                        : 'animate-battle-beam-left'
                    }`}
                    style={{
                      background: `linear-gradient(90deg, ${combatVisual.beam.color}, #FFFFFF, ${combatVisual.beam.secondary})`,
                      boxShadow: `0 0 22px ${combatVisual.beam.color}, 0 0 10px #FFFFFF`,
                    }}
                  >
                    <div className="absolute inset-y-1.5 inset-x-1 rounded-full bg-white/90" />
                  </div>
                  <p className="mt-1 text-center font-display text-xs tracking-wider text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                    {combatVisual.beam.label}
                  </p>
                </div>
              )}

              {/* Boss Fighter (Right, facing Left) */}
              <div className="relative flex h-36 w-28 sm:h-48 sm:w-40 md:h-56 md:w-48 items-end justify-center">
                <div className={`relative h-full w-full ${combatVisual.bossAnimClass}`}>
                  <SagaBossSprite
                    boss={battle.boss}
                    pose={
                      battle.outcome === 'VICTORY'
                        ? 'DEFEATED'
                        : combatVisual.bossPose !== 'IDLE'
                        ? combatVisual.bossPose
                        : battle.bossGuarding
                        ? 'GUARD'
                        : battle.bossIntent === 'CHARGING_ULTIMATE'
                        ? 'CHARGE'
                        : 'IDLE'
                    }
                    enraged={battle.bossEnraged}
                  />
                </div>

                {combatVisual.impactOnBoss && (
                  <>
                    {(combatVisual.impactOnBoss.tone === 'DAMAGE' ||
                      combatVisual.impactOnBoss.tone === 'CRIT') && (
                      <div
                        key={`b-burst-${combatVisual.impactOnBoss.key}`}
                        className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/65 blur-sm animate-battle-impact-burst"
                      />
                    )}
                    <div
                      key={`b-dmg-${combatVisual.impactOnBoss.key}`}
                      className={`pointer-events-none absolute left-1/2 top-4 z-30 -translate-x-1/2 font-display text-lg sm:text-2xl tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap animate-battle-float-dmg ${
                        combatVisual.impactOnBoss.tone === 'CRIT'
                          ? 'text-amber-300'
                          : combatVisual.impactOnBoss.tone === 'PARRY'
                          ? 'text-cyan-300'
                          : combatVisual.impactOnBoss.tone === 'GUARD'
                          ? 'text-sky-300'
                          : 'text-white'
                      }`}
                    >
                      {combatVisual.impactOnBoss.text}
                    </div>
                  </>
                )}
              </div>
            </div>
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
                  {isImmortalOrGod && (
                    <span className="ml-2 font-sans font-bold text-amber-300">
                      · {player.hasGodhood ? 'Godhood' : 'Immortal'} (Cannot Die)
                    </span>
                  )}
                </span>
                <span>Combat PL: {formatPowerNumber(effectivePL)}</span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-rose-300">
                  {battle.boss.name}
                  {battle.bossEnraged ? ' · Enraged' : ''}
                </span>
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
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-slate-400">
                <span>
                  Boss Ki: <strong className="text-amber-300">{battle.bossKi} / 100</strong>
                </span>
                <span className="truncate text-rose-200">
                  {getBossIntentLabel(battle.bossIntent, battle.boss, battle.bossGuarding)}
                </span>
              </div>
            </div>
          </div>

          {/* Mid-Battle Add / Remove Clothing Wardrobe */}
          {battleWardrobeOpen && onUpdateClothing && (() => {
            const cloth = getEffectiveBattleClothing(player);
            const toggleBattlePiece = (
              key: 'shirt' | 'armor' | 'shortsMode' | 'wristbands' | 'boots' | 'scouter'
            ) => {
              soundEngine.playClick();
              onUpdateClothing((prev) => {
                const curr = getEffectiveBattleClothing(prev);
                const nextVal = !curr[key];
                const updates: Partial<PlayerProgress> = {
                  battleClothing: { ...curr, [key]: nextVal },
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
            const eras: DragonBallOutfitEra[] = ['DB', 'DBZ', 'DBGT', 'DBS'];
            return (
              <div className="rounded-lg border border-amber-500/35 bg-[#070B14] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-200">
                    Mid-Battle Wardrobe — Add, Remove, or Switch Clothing
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateClothing((prev) => ({
                          battleClothing: {
                            ...getEffectiveBattleClothing(prev),
                            shirt: false,
                            armor: false,
                            shortsMode: true,
                            wristbands: false,
                            boots: false,
                            scouter: false,
                          },
                        }));
                      }}
                      className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-rose-400/70 hover:text-white transition-colors"
                    >
                      Strip All (Bare Muscle)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateClothing((prev) => ({
                          wristbandStyle:
                            prev.wristbandStyle && prev.wristbandStyle !== 'none'
                              ? prev.wristbandStyle
                              : 'turtle_bands',
                          bootStyle:
                            prev.bootStyle && prev.bootStyle !== 'none'
                              ? prev.bootStyle
                              : 'martial_boots',
                          battleClothing: {
                            ...getEffectiveBattleClothing(prev),
                            shirt: !isBareTorsoOutfitId(prev.outfitStyle),
                            armor: Boolean(prev.saiyanArmorStyle && prev.saiyanArmorStyle !== 'none'),
                            shortsMode: isShortsOutfitId(prev.outfitStyle),
                            wristbands: true,
                            boots: true,
                          },
                        }));
                      }}
                      className="rounded border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors"
                    >
                      Full Outfit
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
                      onClick={() => toggleBattlePiece(piece.key)}
                      className={`rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        piece.active
                          ? 'border-amber-400/70 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-600 hover:text-white'
                      }`}
                    >
                      {piece.label}
                    </button>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-2 pt-1 border-t border-slate-800/70">
                  <div>
                    <label htmlFor="battle-outfit-select" className="block text-[10px] font-semibold text-slate-400 mb-1">
                      Switch DB / DBZ / DBGT / DBS Clothing
                    </label>
                    <select
                      id="battle-outfit-select"
                      value={player.outfitStyle ?? 'turtle_gi'}
                      onChange={(e) => {
                        const opt = OUTFIT_STYLE_OPTIONS.find((o) => o.id === e.target.value);
                        if (!opt) return;
                        soundEngine.playClick();
                        onUpdateClothing((prev) => buildOutfitSwitchPatch(prev, opt, 'BOTH'));
                      }}
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 focus:outline-none"
                    >
                      {eras.map((era) => (
                        <optgroup key={era} label={OUTFIT_ERA_LABELS[era]}>
                          {OUTFIT_STYLE_OPTIONS.filter((o) => o.era === era).map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="battle-armor-select" className="block text-[10px] font-semibold text-slate-400 mb-1">
                      Battle Armor Style
                    </label>
                    <select
                      id="battle-armor-select"
                      value={cloth.armor ? (player.saiyanArmorStyle ?? 'armor_classic') : 'none'}
                      onChange={(e) => {
                        const val = e.target.value;
                        const arm = SAIYAN_ARMOR_STYLE_OPTIONS.find((a) => a.id === val);
                        soundEngine.playClick();
                        onUpdateClothing((prev) => ({
                          saiyanArmorStyle: val,
                          saiyanArmorColor:
                            val === 'none' ? prev.saiyanArmorColor : arm?.defaultColor ?? prev.saiyanArmorColor,
                          battleClothing: {
                            ...getEffectiveBattleClothing(prev),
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
                </div>
              </div>
            );
          })()}

          {battle.boss.isZeno && effectivePL > ZENO_BOSS_POWER_LEVEL && (
            <p className="text-xs font-semibold text-amber-300">
              Your Scouter Power Level exceeds Grand Zeno — finish him to ascend as the New Omni-King!
            </p>
          )}

          {battle.outcome === 'BOSS_RETREATED' && (
            <div className="rounded-xl border border-amber-400/60 bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 max-w-2xl">
                <p className="text-sm font-bold text-amber-200">
                  {battle.boss.name} Retreated — Immortal / Divine Victory!
                </p>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Because you hold {player.hasGodhood ? 'Divine Godhood' : 'Eternal Immortality'}, you cannot die. {battle.boss.name} exhausted every lethal strike and retreated from the battlefield.
                </p>
              </div>
            </div>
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
                  disabled={isAnimatingTurn}
                  onClick={() => handleBattleAction('STRIKE')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors"
                >
                  <Swords className="h-3.5 w-3.5" />
                  Strike
                </button>
                <button
                  type="button"
                  disabled={isAnimatingTurn}
                  onClick={() => handleBattleAction('KI_BLAST')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-50 transition-colors"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Ki Blast
                </button>
                <button
                  type="button"
                  disabled={isAnimatingTurn}
                  onClick={() => handleBattleAction('GUARD')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-semibold disabled:opacity-50 transition-colors ${
                    battle.bossIntent === 'CHARGING_ULTIMATE'
                      ? 'border border-emerald-400 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                      : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  <Shield className="h-3.5 w-3.5 text-emerald-400" />
                  Charge &amp; Guard
                </button>
                <button
                  type="button"
                  disabled={player.senzuBeans <= 0 || isAnimatingTurn}
                  onClick={() => {
                    if (player.senzuBeans <= 0 || isAnimatingTurn) return;
                    soundEngine.playVictory();
                    onUseSenzu();
                    setCombatVisual((prev) => ({
                      ...prev,
                      impactOnPlayer: { key: Date.now(), text: 'FULL HEAL!', tone: 'HEAL' },
                    }));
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
                    disabled={battle.zenkaiCharge < 100 || isAnimatingTurn}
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
                      const disabled = cd > 0 || battle.ki < scaledKi || isAnimatingTurn;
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

              {/* Z-Fighter Tag-Team Ally Assist */}
              {activeAlly && (
                <div className="rounded-lg border border-amber-500/30 bg-[#070B14] p-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-amber-300">
                      Tag-Team Partner: {activeAlly.name} · {activeAlly.assistName}
                    </p>
                    <p className="text-[11px] text-slate-400">{activeAlly.assistSummary}</p>
                  </div>
                  <button
                    type="button"
                    disabled={battle.allyAssistCooldown > 0 || isAnimatingTurn}
                    onClick={handleUseAllyAssist}
                    className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:bg-slate-900 disabled:text-slate-500 disabled:border disabled:border-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    {battle.allyAssistCooldown > 0
                      ? `Assist Ready in ${battle.allyAssistCooldown}t`
                      : `Call ${activeAlly.name} Assist`}
                  </button>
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
                        disabled={isActive || !attempt.meetsReqs || isAnimatingTurn}
                        onClick={() => {
                          onSelectForm(f.id);
                          clearCombatTimers();
                          setCombatVisual((prev) => ({
                            ...prev,
                            seqId: Date.now(),
                            playerPose: 'TRANSFORMING',
                            arenaShake: true,
                          }));
                          const timer = window.setTimeout(() => {
                            setCombatVisual((prev) => ({
                              ...prev,
                              playerPose: 'IDLE',
                              arenaShake: false,
                            }));
                          }, 580);
                          animTimersRef.current.push(timer);
                        }}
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
