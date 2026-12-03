import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  CalendarClock,
  Flame,
  Lock,
  Shield,
  Shirt,
  Sparkles,
  Swords,
  Trophy,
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
  computePlayerMaxHp,
  formatPowerNumber,
  getActivePlayerForm,
  getEffectiveBattleClothing,
  getEffectivePowerLevel,
  getEffectiveStats,
} from '../data/gameData';
import {
  OTHERWORLD_TOURNAMENT_FIGHTERS,
  TOURNAMENT_GAP_YEARS,
  TOURNAMENT_OF_POWER_ROSTER,
  WORLD_TOURNAMENT_FIGHTERS,
} from '../data/tournamentData';
import {
  ActiveTab,
  OtherworldTournamentEntry,
  PlayerProgress,
  SagaBoss,
  TopHistoryEntry,
  TournamentHistoryEntry,
  WarriorTrainingPose,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { AnimatedWarriorSprite } from './AnimatedWarriorSprite';
import { BossSpritePose, SagaBossSprite } from './SagaBossSprite';

type TournamentSubTab = 'WORLD' | 'OTHERWORLD' | 'TOP';
type OpponentIntent = 'RUSH_COMBO' | 'KI_BARRAGE' | 'CHARGING_ULTIMATE' | 'GUARD_COUNTER';

interface TournamentsViewProps {
  player: PlayerProgress;
  onAdvanceWorldYears: (years: number) => void;
  onCompleteWorldTournament: (result: {
    won: boolean;
    entry: TournamentHistoryEntry;
    powerGain: number;
    zeniGain: number;
  }) => void;
  onCompleteOtherworldTournament: (result: {
    won: boolean;
    entry: OtherworldTournamentEntry;
    powerGain: number;
    zeniGain: number;
    masteryGain: number;
  }) => void;
  onCompleteTournamentOfPower: (result: {
    won: boolean;
    entry: TopHistoryEntry;
    powerGain: number;
    zeniGain: number;
    senzuGain: number;
  }) => void;
  onUpdateClothing?: (updater: (prev: PlayerProgress) => Partial<PlayerProgress>) => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

interface TournamentOpponentSpec {
  id: string;
  name: string;
  subtitle: string;
  powerLevel: number;
  signatureMove: string;
  auraColor: string;
  universe?: number;
  isVeryHard?: boolean;
}

interface ActiveMatchState {
  mode: TournamentSubTab;
  roundIndex: number;
  opponents: TournamentOpponentSpec[];
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  ki: number;
  turn: number;
  enemyKi: number;
  enemyIntent: OpponentIntent;
  enemyGuarding: boolean;
  enemyEnraged: boolean;
  lethalHitsSurvived: number;
  eliminatedCount: number;
  log: string[];
  finished: boolean;
  wonTournament: boolean;
  endedByRetreat?: boolean;
}

interface TournamentVisualState {
  seqId: number;
  playerPose: WarriorTrainingPose;
  enemyPose: BossSpritePose;
  playerAnimClass: string;
  enemyAnimClass: string;
  arenaShake: boolean;
  beam: {
    direction: 'RIGHT' | 'LEFT';
    color: string;
    secondary: string;
    label: string;
  } | null;
  impactOnEnemy: { key: number; text: string; tone: 'DAMAGE' | 'CRIT' | 'PARRY' | 'GUARD' } | null;
  impactOnPlayer: {
    key: number;
    text: string;
    tone: 'DAMAGE' | 'EVADE' | 'BLOCK' | 'IMMORTAL';
  } | null;
  playerGuardShield: boolean;
}

const INITIAL_VISUAL_STATE: TournamentVisualState = {
  seqId: 0,
  playerPose: 'IDLE',
  enemyPose: 'IDLE',
  playerAnimClass: '',
  enemyAnimClass: '',
  arenaShake: false,
  beam: null,
  impactOnEnemy: null,
  impactOnPlayer: null,
  playerGuardShield: false,
};

function computeEnemyMaxHp(opp: TournamentOpponentSpec, mode: TournamentSubTab): number {
  const base =
    mode === 'TOP'
      ? Math.max(5200, Math.round(1400 + Math.sqrt(opp.powerLevel) * 7.4))
      : mode === 'OTHERWORLD'
      ? Math.max(1900, Math.round(800 + Math.sqrt(opp.powerLevel) * 6.6))
      : Math.max(1200, Math.round(620 + Math.sqrt(opp.powerLevel) * 6.2));
  return opp.isVeryHard ? Math.round(base * 1.45) : base;
}

function getTournamentMitigation(opp: TournamentOpponentSpec): number {
  if (opp.id === 'top_jiren') return 0.48;
  if (opp.id === 'top_toppo') return 0.52;
  if (opp.id === 'top_dyspo' || opp.id === 'top_kefla') return 0.58;
  if (opp.isVeryHard) return 0.64;
  if (opp.id === 'wt_goku' || opp.id === 'ow_pikkon') return 0.74;
  return 0.85;
}

function getTournamentParryChance(opp: TournamentOpponentSpec): number {
  if (opp.id === 'top_dyspo') return 0.28;
  if (opp.id === 'top_jiren') return 0.24;
  if (opp.id === 'top_toppo' || opp.id === 'top_kefla') return 0.2;
  if (opp.id === 'wt_goku' || opp.id === 'ow_pikkon') return 0.14;
  return 0;
}

function getOpponentIntentLabel(
  intent: OpponentIntent,
  opp: TournamentOpponentSpec,
  guarding: boolean
): string {
  if (guarding) return 'Counter Barrier Active';
  switch (intent) {
    case 'CHARGING_ULTIMATE':
      return `Charging ${opp.signatureMove}`;
    case 'GUARD_COUNTER':
      return 'Preparing Energy Barrier';
    case 'KI_BARRAGE':
      return 'Locking On Ki Barrage';
    default:
      return 'Ready for Rush Combo';
  }
}

function chooseNextTournamentIntent(
  opp: TournamentOpponentSpec,
  enemyKi: number,
  enemyHp: number,
  enemyMaxHp: number,
  enraged: boolean
): OpponentIntent {
  const ultThreshold = opp.isVeryHard ? 58 : 68;
  if (enemyKi >= ultThreshold) return 'CHARGING_ULTIMATE';
  const hpRatio = enemyHp / Math.max(1, enemyMaxHp);
  if (hpRatio < 0.8 && Math.random() < (opp.isVeryHard ? 0.34 : 0.24)) {
    return 'GUARD_COUNTER';
  }
  if (enraged && Math.random() < 0.52) return 'KI_BARRAGE';
  return Math.random() < 0.5 ? 'RUSH_COMBO' : 'KI_BARRAGE';
}

function toTournamentBossSpec(
  opp: TournamentOpponentSpec,
  mode: TournamentSubTab,
  enemyMaxHp: number
): SagaBoss {
  return {
    id: opp.id,
    name: opp.name,
    title: opp.subtitle,
    saga:
      mode === 'TOP'
        ? 'Tournament of Power'
        : mode === 'OTHERWORLD'
        ? 'Otherworld Budokai'
        : 'World Martial Arts Tournament',
    era: mode === 'TOP' ? 'DBS' : 'DBZ',
    powerLevel: opp.powerLevel,
    maxHp: enemyMaxHp,
    attack: 100,
    defense: 100,
    speed: 100,
    rewardPowerBoost: 0,
    rewardZeni: 0,
    rewardSenzu: 0,
    description: opp.subtitle,
    specialAttack: opp.signatureMove,
    taunt: opp.signatureMove,
    imageSrc: '',
    imageFilter: '',
    auraColor: opp.auraColor,
    isAlmostUnbeatable: opp.isVeryHard,
  };
}

export const TournamentsView: React.FC<TournamentsViewProps> = ({
  player,
  onAdvanceWorldYears,
  onCompleteWorldTournament,
  onCompleteOtherworldTournament,
  onCompleteTournamentOfPower,
  onUpdateClothing,
  onNavigateTab,
}) => {
  const [subTab, setSubTab] = useState<TournamentSubTab>('WORLD');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [stageBgFailed, setStageBgFailed] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [match, setMatch] = useState<ActiveMatchState | null>(null);
  const [isAnimatingTurn, setIsAnimatingTurn] = useState(false);
  const [visual, setVisual] = useState<TournamentVisualState>(INITIAL_VISUAL_STATE);
  const animTimersRef = useRef<number[]>([]);

  const effectivePL = getEffectivePowerLevel(player);
  const effectiveStats = getEffectiveStats(player);
  const activeForm = getActivePlayerForm(player);
  const isImmortalOrGod = Boolean(player.hasGodhood || player.hasImmortality);

  const yearsUntilWorldTournament = Math.max(0, player.nextTournamentYear - player.worldYear);
  const isWorldTournamentOpen = yearsUntilWorldTournament === 0;

  const clearCombatTimers = () => {
    animTimersRef.current.forEach((id) => window.clearTimeout(id));
    animTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearCombatTimers();
  }, []);

  const triggerVisualSequence = (opts: {
    enemyAuraColor: string;
    playerKind: 'MELEE' | 'BEAM' | 'RING_OUT' | 'GUARD' | 'PARRIED';
    playerBeamLabel?: string;
    playerDmg: number;
    playerCrit?: boolean;
    enemyCounter?: {
      intent: OpponentIntent;
      dmg: number;
      evaded: boolean;
      blocked: boolean;
      survivedAsImmortal: boolean;
      beamLabel: string;
      heavyImpact: boolean;
      restingEnemyPose: BossSpritePose;
    };
    enemyDefeated?: boolean;
    playerDefeated?: boolean;
  }) => {
    clearCombatTimers();
    const seqId = Date.now();
    const isMelee = opts.playerKind === 'MELEE' || opts.playerKind === 'RING_OUT';
    const isBeam = opts.playerKind === 'BEAM';
    const isGuard = opts.playerKind === 'GUARD';

    setIsAnimatingTurn(true);
    setVisual({
      seqId,
      playerPose: isMelee ? 'STRIKE' : isBeam ? 'KI_CHARGE' : 'IDLE',
      enemyPose: opts.playerKind === 'PARRIED' ? 'GUARD' : opts.playerDmg > 0 ? 'HIT' : 'IDLE',
      playerAnimClass: isMelee ? 'animate-battle-lunge-right' : '',
      enemyAnimClass:
        opts.playerDmg > 0 && opts.playerKind !== 'PARRIED' ? 'animate-battle-hit-right' : '',
      arenaShake: opts.playerKind === 'RING_OUT' || Boolean(opts.playerCrit),
      beam: isBeam
        ? {
            direction: 'RIGHT',
            color: activeForm.auraColor,
            secondary: activeForm.auraSecondary || activeForm.auraColor,
            label: opts.playerBeamLabel || 'Kamehameha Volley',
          }
        : null,
      impactOnEnemy:
        opts.playerKind === 'PARRIED'
          ? { key: seqId + 1, text: 'PARRIED!', tone: 'PARRY' }
          : opts.playerDmg > 0
          ? {
              key: seqId + 1,
              text: `${opts.playerCrit ? 'CRIT! ' : ''}-${formatPowerNumber(opts.playerDmg)}`,
              tone: opts.playerCrit ? 'CRIT' : 'DAMAGE',
            }
          : isGuard
          ? { key: seqId + 1, text: 'GUARD UP', tone: 'GUARD' }
          : null,
      impactOnPlayer: null,
      playerGuardShield: isGuard,
    });

    if (opts.enemyDefeated || !opts.enemyCounter) {
      const endTimer = window.setTimeout(() => {
        setVisual((prev) => ({
          ...prev,
          playerPose: 'IDLE',
          enemyPose: opts.enemyDefeated ? 'DEFEATED' : 'IDLE',
          playerAnimClass: '',
          enemyAnimClass: '',
          arenaShake: false,
          beam: null,
          impactOnEnemy: null,
          playerGuardShield: false,
        }));
        setIsAnimatingTurn(false);
      }, 640);
      animTimersRef.current.push(endTimer);
      return;
    }

    const counter = opts.enemyCounter;
    const isEnemyBeam =
      counter.intent === 'KI_BARRAGE' || counter.intent === 'CHARGING_ULTIMATE';
    const isEnemyGuard = counter.intent === 'GUARD_COUNTER';

    const t1 = window.setTimeout(() => {
      if (isEnemyBeam) {
        soundEngine.playKiBlast();
      } else {
        soundEngine.playStrike(!counter.evaded);
      }
      setVisual({
        seqId: seqId + 2,
        playerPose: 'IDLE',
        enemyPose: isEnemyGuard ? 'GUARD' : isEnemyBeam ? 'KI_BLAST' : 'ATTACK',
        playerAnimClass:
          counter.dmg > 0 && !counter.evaded && !isEnemyGuard ? 'animate-battle-hit-left' : '',
        enemyAnimClass: !isEnemyBeam && !isEnemyGuard ? 'animate-battle-lunge-left' : '',
        arenaShake: counter.heavyImpact && !counter.evaded,
        beam: isEnemyBeam
          ? {
              direction: 'LEFT',
              color: opts.enemyAuraColor,
              secondary: counter.intent === 'CHARGING_ULTIMATE' ? '#FDE047' : '#FFFFFF',
              label: counter.beamLabel,
            }
          : null,
        impactOnEnemy: isEnemyGuard
          ? { key: seqId + 3, text: 'BARRIER UP!', tone: 'GUARD' }
          : null,
        impactOnPlayer: {
          key: seqId + 4,
          text: counter.survivedAsImmortal
            ? player.hasGodhood && !player.hasImmortality
              ? 'GODHOOD! ENDURED!'
              : 'IMMORTAL! ENDURED!'
            : counter.evaded
            ? `EVADED! (-${formatPowerNumber(counter.dmg)})`
            : counter.blocked
            ? `GUARDED! (-${formatPowerNumber(counter.dmg)})`
            : `-${formatPowerNumber(counter.dmg)}`,
          tone: counter.survivedAsImmortal
            ? 'IMMORTAL'
            : counter.evaded
            ? 'EVADE'
            : counter.blocked
            ? 'BLOCK'
            : 'DAMAGE',
        },
        playerGuardShield: isGuard,
      });
    }, 390);

    const t2 = window.setTimeout(() => {
      setVisual({
        seqId: seqId + 5,
        playerPose: 'IDLE',
        enemyPose: opts.playerDefeated ? 'IDLE' : counter.restingEnemyPose,
        playerAnimClass: '',
        enemyAnimClass: '',
        arenaShake: false,
        beam: null,
        impactOnEnemy: null,
        impactOnPlayer: null,
        playerGuardShield: false,
      });
      setIsAnimatingTurn(false);
    }, 820);

    animTimersRef.current.push(t1, t2);
  };

  const startTournament = (mode: TournamentSubTab) => {
    if (mode === 'WORLD' && !isWorldTournamentOpen) return;
    if (mode === 'OTHERWORLD' && (!player.isDead || player.yemmaVerdict !== 'OTHERWORLD')) return;

    clearCombatTimers();
    setIsAnimatingTurn(false);
    setVisual(INITIAL_VISUAL_STATE);
    setStageBgFailed(false);
    soundEngine.playTransform();

    const statMaxHp = computePlayerMaxHp(player);
    const tourneyFloor = Math.round(500 + effectiveStats.endurance * 32 + Math.sqrt(effectivePL) * 4.2);
    const playerMaxHp = Math.max(1100, statMaxHp, tourneyFloor);

    if (mode === 'WORLD') {
      const rounds: TournamentOpponentSpec[] = [
        WORLD_TOURNAMENT_FIGHTERS[0],
        WORLD_TOURNAMENT_FIGHTERS[2],
        WORLD_TOURNAMENT_FIGHTERS[4],
        WORLD_TOURNAMENT_FIGHTERS[6],
        WORLD_TOURNAMENT_FIGHTERS[7],
      ].map((f) => ({
        id: f.id,
        name: f.name,
        subtitle: f.title,
        powerLevel: f.powerLevel,
        signatureMove: f.style,
        auraColor: f.auraColor,
      }));
      const first = rounds[0];
      const enemyHp = computeEnemyMaxHp(first, 'WORLD');
      setMatch({
        mode: 'WORLD',
        roundIndex: 0,
        opponents: rounds,
        playerHp: playerMaxHp,
        playerMaxHp,
        enemyHp,
        enemyMaxHp: enemyHp,
        ki: 100,
        turn: 1,
        enemyKi: 25,
        enemyIntent: 'RUSH_COMBO',
        enemyGuarding: false,
        enemyEnraged: false,
        lethalHitsSurvived: 0,
        eliminatedCount: 0,
        log: [
          `${player.tournamentEdition}th World Martial Arts Tournament begins! Opening bout vs ${first.name}.`,
        ],
        finished: false,
        wonTournament: false,
      });
      return;
    }

    if (mode === 'OTHERWORLD') {
      const rounds: TournamentOpponentSpec[] = [
        OTHERWORLD_TOURNAMENT_FIGHTERS[0],
        OTHERWORLD_TOURNAMENT_FIGHTERS[1],
        OTHERWORLD_TOURNAMENT_FIGHTERS[3],
        OTHERWORLD_TOURNAMENT_FIGHTERS[4],
        OTHERWORLD_TOURNAMENT_FIGHTERS[5],
      ].map((f) => ({
        id: f.id,
        name: f.name,
        subtitle: f.quadrant,
        powerLevel: f.powerLevel,
        signatureMove: f.signatureMove,
        auraColor: f.auraColor,
      }));
      const first = rounds[0];
      const enemyHp = computeEnemyMaxHp(first, 'OTHERWORLD');
      setMatch({
        mode: 'OTHERWORLD',
        roundIndex: 0,
        opponents: rounds,
        playerHp: playerMaxHp,
        playerMaxHp,
        enemyHp,
        enemyMaxHp: enemyHp,
        ki: 100,
        turn: 1,
        enemyKi: 30,
        enemyIntent: 'RUSH_COMBO',
        enemyGuarding: false,
        enemyEnraged: false,
        lethalHitsSurvived: 0,
        eliminatedCount: 0,
        log: [
          `Grand Kai announces the Otherworld Budokai! Opening bout vs ${first.name} (${first.subtitle}).`,
        ],
        finished: false,
        wonTournament: false,
      });
      return;
    }

    const topPicks: TournamentOpponentSpec[] = [
      TOURNAMENT_OF_POWER_ROSTER[0],
      TOURNAMENT_OF_POWER_ROSTER[1],
      TOURNAMENT_OF_POWER_ROSTER[3],
      TOURNAMENT_OF_POWER_ROSTER[4],
      TOURNAMENT_OF_POWER_ROSTER[6],
      TOURNAMENT_OF_POWER_ROSTER[7],
    ].map((f) => ({
      id: f.id,
      name: f.name,
      subtitle: `Universe ${f.universe} · ${f.role}`,
      powerLevel: f.powerLevel,
      signatureMove: f.signatureMove,
      auraColor: f.auraColor,
      universe: f.universe,
      isVeryHard: f.isVeryHard,
    }));
    const first = topPicks[0];
    const enemyHp = computeEnemyMaxHp(first, 'TOP');
    setMatch({
      mode: 'TOP',
      roundIndex: 0,
      opponents: topPicks,
      playerHp: playerMaxHp,
      playerMaxHp,
      enemyHp,
      enemyMaxHp: enemyHp,
      ki: 100,
      turn: 1,
      enemyKi: 35,
      enemyIntent: 'RUSH_COMBO',
      enemyGuarding: false,
      enemyEnraged: false,
      lethalHitsSurvived: 0,
      eliminatedCount: 0,
      log: [
        `World of Void Battle Royale! First clash vs Universe ${first.universe}'s ${first.name}.`,
      ],
      finished: false,
      wonTournament: false,
    });
  };

  const awardTournamentChampionship = (
    currentMatch: ActiveMatchState,
    finalOppName: string,
    nextEliminated: number,
    winMethod: string
  ) => {
    if (currentMatch.mode === 'WORLD') {
      const prizeZeni = 18000 + player.tournamentEdition * 750;
      const powerGain = Math.max(1200, Math.round(player.basePowerLevel * 0.16));
      onCompleteWorldTournament({
        won: true,
        powerGain,
        zeniGain: prizeZeni,
        entry: {
          edition: player.tournamentEdition,
          year: player.worldYear,
          championName: player.warriorName,
          playerPlacement: '1st Place (Champion)',
          finalOpponentName: finalOppName,
          prizeZeni,
          winMethod,
        },
      });
    } else if (currentMatch.mode === 'OTHERWORLD') {
      const prizeZeni = 50000;
      const powerGain = Math.max(3500, Math.round(player.basePowerLevel * 0.22));
      onCompleteOtherworldTournament({
        won: true,
        powerGain,
        zeniGain: prizeZeni,
        masteryGain: 50,
        entry: {
          edition: player.otherworldEntered + 1,
          championName: player.warriorName,
          playerPlacement: 'Otherworld Champion',
          finalOpponentName: finalOppName,
          prizeZeni,
          winMethod,
        },
      });
    } else {
      const prizeZeni = 600000;
      const powerGain = Math.max(32000, Math.round(player.basePowerLevel * 0.34));
      onCompleteTournamentOfPower({
        won: true,
        powerGain,
        zeniGain: prizeZeni,
        senzuGain: 5,
        entry: {
          edition: player.topEntered + 1,
          winningUniverse: 7,
          playerPlacement: 'Last Warrior Standing (Winner)',
          eliminatedCount: nextEliminated,
          prizeZeni,
          mvpName: player.warriorName,
        },
      });
    }
  };

  const executeTournamentTurn = (action: 'STRIKE' | 'KI_BLAST' | 'RING_OUT' | 'CHARGE') => {
    if (!match || match.finished || isAnimatingTurn) return;
    const currentEnemy = match.opponents[match.roundIndex];
    if (!currentEnemy) return;

    const rawRatio = effectivePL / Math.max(1, currentEnemy.powerLevel);
    const powerRatio = Math.max(
      0.025,
      Math.min(
        currentEnemy.isVeryHard ? 4.8 : 6.8,
        Math.pow(rawRatio, currentEnemy.isVeryHard ? 0.27 : 0.3)
      )
    );
    const mitigation = getTournamentMitigation(currentEnemy);
    const parryChance = getTournamentParryChance(currentEnemy);
    const isCrit =
      action !== 'CHARGE' && Math.random() < Math.min(0.28, 0.1 + activeForm.evadeBonus * 0.25);
    const critMult = isCrit ? 1.45 : 1;

    let dmg = 0;
    let nextKi = match.ki;
    let guardFactor = 1;
    let actionMsg = '';
    let playerKind: 'MELEE' | 'BEAM' | 'RING_OUT' | 'GUARD' | 'PARRIED' = 'MELEE';
    let beamLabel: string | undefined;

    if (action === 'CHARGE') {
      nextKi = Math.min(100, match.ki + 38);
      guardFactor = 0.4;
      playerKind = 'GUARD';
      actionMsg = `Focused Ki & raised defensive guard (+38 Ki, 60% damage reduction).`;
      soundEngine.playClick();
    } else if (action === 'KI_BLAST') {
      if (match.ki < 25) {
        soundEngine.playStrike(false);
        setMatch({
          ...match,
          log: ['Not enough Ki (need 25 Ki) — Strike or Charge Ki!', ...match.log].slice(0, 7),
        });
        return;
      }
      nextKi -= 25;
      playerKind = 'BEAM';
      beamLabel = 'Kamehameha Volley';
      if (parryChance > 0 && Math.random() < parryChance * 0.75) {
        playerKind = 'PARRIED';
        dmg = 0;
        actionMsg = `${currentEnemy.name} deflected your Kamehameha Volley with razor-sharp reflexes!`;
        soundEngine.playStrike(false);
      } else {
        dmg = Math.max(
          20,
          Math.round(
            match.enemyMaxHp *
              Math.min(currentEnemy.isVeryHard ? 0.42 : 0.68, 0.24 * powerRatio) *
              mitigation *
              critMult
          )
        );
        actionMsg = `Unleashed Kamehameha Volley for ${dmg.toLocaleString()} impact${isCrit ? ' (CRIT!)' : ''}!`;
        soundEngine.playKiBlast();
      }
    } else if (action === 'RING_OUT') {
      playerKind = 'RING_OUT';
      const ringOutBase = match.mode === 'OTHERWORLD' ? 0.24 : 0.28;
      const pushEffectiveness = Math.max(0.08, Math.min(1.45, powerRatio * 0.88));
      dmg = Math.max(
        16,
        Math.round(match.enemyMaxHp * ringOutBase * pushEffectiveness * mitigation * critMult)
      );
      actionMsg =
        powerRatio < 0.35
          ? `${currentEnemy.name} braced firmly against your Ring-Out push (${dmg.toLocaleString()} impact)!`
          : `Drove ${currentEnemy.name} toward the boundary edge (${dmg.toLocaleString()} impact)${isCrit ? ' (CRIT!)' : ''}!`;
      soundEngine.playStrike(powerRatio >= 0.35);
    } else {
      playerKind = 'MELEE';
      if (parryChance > 0 && Math.random() < parryChance) {
        playerKind = 'PARRIED';
        dmg = 0;
        actionMsg = `${currentEnemy.name} parried your martial combo cleanly!`;
        soundEngine.playStrike(false);
      } else {
        dmg = Math.max(
          14,
          Math.round(
            match.enemyMaxHp *
              Math.min(currentEnemy.isVeryHard ? 0.38 : 0.62, 0.19 * powerRatio) *
              mitigation *
              critMult
          )
        );
        actionMsg = `Landed rapid martial combo for ${dmg.toLocaleString()} damage${isCrit ? ' (CRIT!)' : ''}!`;
        soundEngine.playStrike(true);
      }
      nextKi = Math.min(100, match.ki + 10);
    }

    // Check if enemy Barrier Counter was active
    let finalDmg = dmg;
    let barrierCounterDmg = 0;
    if (match.enemyGuarding && dmg > 0) {
      if (action === 'STRIKE' || action === 'RING_OUT') {
        finalDmg = Math.round(dmg * 0.65);
        barrierCounterDmg = Math.max(10, Math.round(match.playerMaxHp * 0.08));
        actionMsg = `${actionMsg} (${currentEnemy.name}'s Barrier absorbed 35% & shocked you for ${barrierCounterDmg.toLocaleString()}!)`;
      } else {
        finalDmg = Math.round(dmg * 0.85);
        actionMsg = `${actionMsg} (Pierced Barrier!)`;
      }
    }

    const nextEnemyHp = Math.max(0, match.enemyHp - finalDmg);
    const nextLogs = [actionMsg, ...match.log];

    if (nextEnemyHp <= 0) {
      const nextRound = match.roundIndex + 1;
      const nextEliminated = match.eliminatedCount + 1;
      soundEngine.playVictory();
      triggerVisualSequence({
        enemyAuraColor: currentEnemy.auraColor,
        playerKind,
        playerBeamLabel: beamLabel,
        playerDmg: finalDmg,
        playerCrit: isCrit,
        enemyDefeated: true,
      });

      if (nextRound >= match.opponents.length) {
        const winMethod =
          action === 'RING_OUT'
            ? 'Finals Ring-Out'
            : match.mode === 'OTHERWORLD'
            ? 'Grand Kai Budokai Victory'
            : 'Tournament Knockout';
        awardTournamentChampionship(match, currentEnemy.name, nextEliminated, winMethod);
        setMatch({
          ...match,
          enemyHp: 0,
          ki: nextKi,
          eliminatedCount: nextEliminated,
          finished: true,
          wonTournament: true,
          log: [`Victory! Defeated ${currentEnemy.name} to claim the Championship!`, ...nextLogs].slice(0, 7),
        });
        return;
      }

      const nextOpp = match.opponents[nextRound];
      const nextOppMaxHp = computeEnemyMaxHp(nextOpp, match.mode);
      setMatch({
        ...match,
        roundIndex: nextRound,
        enemyHp: nextOppMaxHp,
        enemyMaxHp: nextOppMaxHp,
        playerHp: Math.min(match.playerMaxHp, match.playerHp + Math.round(match.playerMaxHp * 0.35)),
        ki: 100,
        turn: 1,
        enemyKi: nextOpp.isVeryHard ? 40 : 25,
        enemyIntent: 'RUSH_COMBO',
        enemyGuarding: false,
        enemyEnraged: false,
        lethalHitsSurvived: 0,
        eliminatedCount: nextEliminated,
        log: [
          `Defeated ${currentEnemy.name}! Next bout: ${nextOpp.name} (${nextOpp.subtitle}).`,
          ...nextLogs,
        ].slice(0, 7),
      });
      return;
    }

    // Check Enrage (<55% HP)
    const triggeredEnrage = !match.enemyEnraged && nextEnemyHp <= match.enemyMaxHp * 0.55;
    const enemyEnraged = match.enemyEnraged || triggeredEnrage;
    if (triggeredEnrage) {
      nextLogs.unshift(
        `${currentEnemy.name} powers up into Limit-Break Fury! (+${currentEnemy.isVeryHard ? '28%' : '20%'} Attack)`
      );
    }

    // Enemy Counterattack
    const executedIntent = match.enemyIntent;
    const invRatio = Math.max(0.1, Math.min(18, currentEnemy.powerLevel / Math.max(1, effectivePL)));
    const baseEnemyShare = currentEnemy.isVeryHard ? 0.3 : match.mode === 'TOP' ? 0.24 : 0.21;
    const enrageMult = enemyEnraged ? (currentEnemy.isVeryHard ? 1.28 : 1.2) : 1;

    let intentMult = 1;
    let nextEnemyKi = match.enemyKi;
    let nextEnemyGuarding = false;
    let enemyVerb = `strikes with ${currentEnemy.signatureMove}`;
    let effectiveGuardFactor = guardFactor;

    if (executedIntent === 'CHARGING_ULTIMATE') {
      intentMult = currentEnemy.isVeryHard ? 1.9 : 1.7;
      nextEnemyKi = Math.max(0, match.enemyKi - (currentEnemy.isVeryHard ? 58 : 68));
      enemyVerb = `unleashes FULL-POWER ${currentEnemy.signatureMove}`;
      if (guardFactor < 1) {
        effectiveGuardFactor = currentEnemy.isVeryHard ? 0.34 : 0.28;
      }
    } else if (executedIntent === 'KI_BARRAGE') {
      intentMult = currentEnemy.isVeryHard ? 1.22 : 1.12;
      nextEnemyKi = Math.min(100, match.enemyKi + (currentEnemy.isVeryHard ? 28 : 22));
      enemyVerb = `fires a relentless ${currentEnemy.signatureMove} barrage`;
    } else if (executedIntent === 'GUARD_COUNTER') {
      intentMult = currentEnemy.isVeryHard ? 0.75 : 0.62;
      nextEnemyGuarding = true;
      nextEnemyKi = Math.min(100, match.enemyKi + 28);
      enemyVerb = `raises a Ki Barrier & counters`;
    } else {
      intentMult = currentEnemy.isVeryHard ? 1.18 : 1.08;
      nextEnemyKi = Math.min(100, match.enemyKi + (currentEnemy.isVeryHard ? 26 : 22));
      enemyVerb = `rushes in with ${currentEnemy.signatureMove}`;
    }

    let enemyDmg = Math.max(
      20,
      Math.round(
        match.playerMaxHp *
          baseEnemyShare *
          Math.min(3.8, Math.pow(invRatio, 0.32)) *
          intentMult *
          enrageMult *
          effectiveGuardFactor
      )
    );

    const evadeChance = Math.min(0.65, activeForm.evadeBonus * 0.6);
    const didEvade = Math.random() < evadeChance;
    if (didEvade) {
      enemyDmg = Math.round(enemyDmg * 0.25);
    }

    const totalIncoming = enemyDmg + barrierCounterDmg;
    let nextPlayerHp = Math.max(0, match.playerHp - totalIncoming);
    let nextLethalSurvived = match.lethalHitsSurvived;
    let survivedAsImmortal = false;

    nextLogs.unshift(
      `${currentEnemy.name} ${enemyVerb} for ${enemyDmg.toLocaleString()} damage${didEvade ? ' (Evaded!)' : ''}${guardFactor < 1 && !didEvade ? ' (Guarded!)' : ''}!`
    );

    const upcomingIntent = chooseNextTournamentIntent(
      currentEnemy,
      nextEnemyKi,
      nextEnemyHp,
      match.enemyMaxHp,
      enemyEnraged
    );
    const restingEnemyPose: BossSpritePose = nextEnemyGuarding
      ? 'GUARD'
      : upcomingIntent === 'CHARGING_ULTIMATE'
      ? 'CHARGE'
      : 'IDLE';

    if (nextPlayerHp <= 0 && isImmortalOrGod) {
      survivedAsImmortal = true;
      nextLethalSurvived += 1;
      const divineTag =
        player.hasGodhood && player.hasImmortality
          ? 'Godhood & Immortality'
          : player.hasGodhood
          ? 'Divine Godhood'
          : 'Eternal Immortality';
      nextPlayerHp = Math.max(
        1,
        Math.round(match.playerMaxHp * (player.hasImmortality ? 0.14 : 0.08))
      );

      const opponentRetreats =
        nextLethalSurvived >= 6 && (nextLethalSurvived >= 9 || Math.random() < 0.35);

      if (opponentRetreats) {
        const nextRound = match.roundIndex + 1;
        const nextEliminated = match.eliminatedCount + 1;
        soundEngine.playVictory();
        triggerVisualSequence({
          enemyAuraColor: currentEnemy.auraColor,
          playerKind,
          playerBeamLabel: beamLabel,
          playerDmg: finalDmg,
          playerCrit: isCrit,
          enemyCounter: {
            intent: executedIntent,
            dmg: totalIncoming,
            evaded: didEvade,
            blocked: guardFactor < 1,
            survivedAsImmortal: true,
            beamLabel: currentEnemy.signatureMove,
            heavyImpact: executedIntent === 'CHARGING_ULTIMATE',
            restingEnemyPose: 'IDLE',
          },
        });

        if (nextRound >= match.opponents.length) {
          awardTournamentChampionship(
            match,
            currentEnemy.name,
            nextEliminated,
            `Divine Attrition (${currentEnemy.name} Retreated)`
          );
          setMatch({
            ...match,
            playerHp: nextPlayerHp,
            enemyHp: nextEnemyHp,
            ki: Math.min(100, nextKi + 20),
            lethalHitsSurvived: nextLethalSurvived,
            eliminatedCount: nextEliminated,
            finished: true,
            wonTournament: true,
            endedByRetreat: true,
            log: [
              `OPPONENT RETREATED! Unable to kill a warrior protected by ${divineTag}, ${currentEnemy.name} forfeited the Championship!`,
              ...nextLogs,
            ].slice(0, 7),
          });
          return;
        }

        const nextOpp = match.opponents[nextRound];
        const nextOppMaxHp = computeEnemyMaxHp(nextOpp, match.mode);
        setMatch({
          ...match,
          roundIndex: nextRound,
          enemyHp: nextOppMaxHp,
          enemyMaxHp: nextOppMaxHp,
          playerHp: Math.min(match.playerMaxHp, nextPlayerHp + Math.round(match.playerMaxHp * 0.35)),
          ki: 100,
          turn: 1,
          enemyKi: nextOpp.isVeryHard ? 40 : 25,
          enemyIntent: 'RUSH_COMBO',
          enemyGuarding: false,
          enemyEnraged: false,
          lethalHitsSurvived: 0,
          eliminatedCount: nextEliminated,
          log: [
            `${currentEnemy.name} couldn't kill you and retreated from the ring! Next bout: ${nextOpp.name} (${nextOpp.subtitle}).`,
            ...nextLogs,
          ].slice(0, 7),
        });
        return;
      }

      nextLogs.unshift(
        `${divineTag} defies elimination — ${player.warriorName} cannot die and endures (${nextPlayerHp.toLocaleString()} HP restored)!`
      );
    }

    if (nextPlayerHp <= 0) {
      soundEngine.playDefeat();
      triggerVisualSequence({
        enemyAuraColor: currentEnemy.auraColor,
        playerKind,
        playerBeamLabel: beamLabel,
        playerDmg: finalDmg,
        playerCrit: isCrit,
        enemyCounter: {
          intent: executedIntent,
          dmg: totalIncoming,
          evaded: didEvade,
          blocked: guardFactor < 1,
          survivedAsImmortal: false,
          beamLabel: currentEnemy.signatureMove,
          heavyImpact: executedIntent === 'CHARGING_ULTIMATE',
          restingEnemyPose: 'IDLE',
        },
        playerDefeated: true,
      });

      const roundLabel =
        match.roundIndex === 0
          ? 'Quarterfinals'
          : match.roundIndex === match.opponents.length - 1
          ? 'Finals Runner-Up'
          : `Round ${match.roundIndex + 1}`;
      if (match.mode === 'WORLD') {
        const consolationZeni = 1400 + match.roundIndex * 2000;
        const powerGain = Math.max(300, Math.round(player.basePowerLevel * 0.04));
        onCompleteWorldTournament({
          won: false,
          powerGain,
          zeniGain: consolationZeni,
          entry: {
            edition: player.tournamentEdition,
            year: player.worldYear,
            championName: currentEnemy.name,
            playerPlacement: roundLabel,
            finalOpponentName: currentEnemy.name,
            prizeZeni: consolationZeni,
            winMethod: `Eliminated by ${currentEnemy.name}`,
          },
        });
      } else if (match.mode === 'OTHERWORLD') {
        const consolationZeni = 4000 + match.roundIndex * 3500;
        const powerGain = Math.max(700, Math.round(player.basePowerLevel * 0.06));
        onCompleteOtherworldTournament({
          won: false,
          powerGain,
          zeniGain: consolationZeni,
          masteryGain: 15,
          entry: {
            edition: player.otherworldEntered + 1,
            championName: currentEnemy.name,
            playerPlacement: roundLabel,
            finalOpponentName: currentEnemy.name,
            prizeZeni: consolationZeni,
            winMethod: `Eliminated by ${currentEnemy.name}`,
          },
        });
      } else {
        const consolationZeni = 30000 + match.roundIndex * 40000;
        const powerGain = Math.max(3500, Math.round(player.basePowerLevel * 0.08));
        onCompleteTournamentOfPower({
          won: false,
          powerGain,
          zeniGain: consolationZeni,
          senzuGain: 1,
          entry: {
            edition: player.topEntered + 1,
            winningUniverse: currentEnemy.universe ?? 11,
            playerPlacement: `Eliminated (${roundLabel})`,
            eliminatedCount: match.eliminatedCount,
            prizeZeni: consolationZeni,
            mvpName: currentEnemy.name,
          },
        });
      }

      setMatch({
        ...match,
        playerHp: 0,
        enemyHp: nextEnemyHp,
        ki: nextKi,
        finished: true,
        wonTournament: false,
        log: [`Knocked out of the ring by ${currentEnemy.name}!`, ...nextLogs].slice(0, 7),
      });
      return;
    }

    triggerVisualSequence({
      enemyAuraColor: currentEnemy.auraColor,
      playerKind,
      playerBeamLabel: beamLabel,
      playerDmg: finalDmg,
      playerCrit: isCrit,
      enemyCounter: {
        intent: executedIntent,
        dmg: totalIncoming,
        evaded: didEvade,
        blocked: guardFactor < 1,
        survivedAsImmortal,
        beamLabel: currentEnemy.signatureMove,
        heavyImpact: executedIntent === 'CHARGING_ULTIMATE',
        restingEnemyPose,
      },
    });

    setMatch({
      ...match,
      playerHp: nextPlayerHp,
      enemyHp: nextEnemyHp,
      ki: nextKi,
      turn: match.turn + 1,
      enemyKi: nextEnemyKi,
      enemyIntent: upcomingIntent,
      enemyGuarding: nextEnemyGuarding,
      enemyEnraged,
      lethalHitsSurvived: nextLethalSurvived,
      log: nextLogs.slice(0, 7),
    });
  };

  const bannerSrc =
    subTab === 'TOP'
      ? ASSETS.topArena
      : subTab === 'OTHERWORLD'
      ? ASSETS.otherworldPalace
      : ASSETS.worldTournamentArena;

  const activeOpponent = match?.opponents[match.roundIndex] ?? null;
  const activeStageSrc =
    match?.mode === 'TOP'
      ? ASSETS.topArena
      : match?.mode === 'OTHERWORLD'
      ? ASSETS.otherworldPalace
      : ASSETS.worldTournamentArena;

  return (
    <div className="space-y-5">
      {/* Editorial Split Tournament Header */}
      <section className="grid overflow-hidden rounded-xl border border-slate-800 bg-[#0D1320] md:grid-cols-12">
        <div className="md:col-span-8 p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
              <Trophy className="h-4 w-4" />
              Tenkaichi · Otherworld Budokai · Tournament of Power
            </span>
            <span className="font-mono-tabular text-slate-300">
              Titles Won: {(player.tournamentsWon + player.otherworldWins + player.topWins).toLocaleString()}
            </span>
          </div>

          <div className="space-y-2.5">
            <h2 className="font-display text-2xl sm:text-3xl tracking-wide text-white [text-wrap:balance]">
              Multiversal Tournaments
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'WORLD', label: 'World Martial Arts (5-Yr Gap)' },
                  { id: 'OTHERWORLD', label: 'Otherworld Tournament (Dead Only)' },
                  { id: 'TOP', label: 'Tournament of Power (All Universes)' },
                ] as Array<{ id: TournamentSubTab; label: string }>
              ).map((t) => {
                const active = subTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={Boolean(match && !match.finished)}
                    onClick={() => {
                      soundEngine.playClick();
                      setSubTab(t.id);
                      setHeroImgFailed(false);
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : 'border border-slate-700 bg-[#070B14] text-slate-200 hover:border-amber-400/60'
                    } disabled:opacity-50`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative md:col-span-4 min-h-[140px] bg-slate-950 border-t md:border-t-0 md:border-l border-slate-800">
          {!heroImgFailed ? (
            <img
              src={bannerSrc}
              alt="Tournament Arena"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover opacity-70"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-amber-950/50 via-slate-900 to-slate-950" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D1320] via-transparent to-transparent hidden md:block" />
        </div>
      </section>

      {/* Active Bracket Visual Match */}
      {match && activeOpponent && (
        <section className="rounded-xl border border-amber-500/50 bg-[#0D1320] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <p className="text-xs font-semibold text-amber-300">
                {match.mode === 'WORLD'
                  ? `${player.tournamentEdition}th World Martial Arts Tournament`
                  : match.mode === 'OTHERWORLD'
                  ? 'Grand Kai Otherworld Budokai'
                  : 'World of Void — Tournament of Power'}
                {' · '}Round {match.roundIndex + 1} / {match.opponents.length} · Turn {match.turn}
              </p>
              <h3 className="font-display text-2xl text-white">
                {player.warriorName} vs {activeOpponent.name}
              </h3>
              <p className="text-xs text-slate-400">
                {activeOpponent.subtitle} · PL{' '}
                <span className="font-mono-tabular text-slate-200">
                  {formatPowerNumber(activeOpponent.powerLevel)}
                </span>
                {activeOpponent.isVeryHard && (
                  <span className="ml-2 font-semibold text-rose-300">· Very Hard Tier</span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onUpdateClothing && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setWardrobeOpen((open) => !open);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    wardrobeOpen
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-amber-400/60 hover:text-white'
                  }`}
                >
                  <Shirt className="h-3.5 w-3.5 text-amber-300" />
                  Battle Clothing
                </button>
              )}

              {match.finished ? (
                <button
                  type="button"
                  onClick={() => {
                    clearCombatTimers();
                    setIsAnimatingTurn(false);
                    soundEngine.playClick();
                    setMatch(null);
                  }}
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Return to Brackets
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    clearCombatTimers();
                    setIsAnimatingTurn(false);
                    soundEngine.playClick();
                    setMatch(null);
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Forfeit &amp; Exit
                </button>
              )}
            </div>
          </div>

          {/* Live Animated Visual Tournament Fight Stage */}
          <div
            className={`relative h-56 sm:h-64 md:h-72 w-full overflow-hidden rounded-xl border border-slate-700 bg-[#060913] ${
              visual.arenaShake ? 'animate-battle-arena-shake' : ''
            }`}
          >
            {!stageBgFailed ? (
              <img
                src={activeStageSrc}
                alt="Tournament Stage"
                referrerPolicy="no-referrer"
                onError={() => setStageBgFailed(true)}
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
                background: `radial-gradient(circle at 24% 72%, ${activeForm.auraColor}36 0%, transparent 42%), radial-gradient(circle at 76% 72%, ${activeOpponent.auraColor}38 0%, transparent 44%)`,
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
                  ROUND {match.roundIndex + 1} / {match.opponents.length}
                </span>
                {match.enemyIntent === 'CHARGING_ULTIMATE' && !match.finished && (
                  <p className="text-[10px] sm:text-[11px] font-bold text-rose-300 drop-shadow">
                    ALERT: Guard Incoming Ultimate!
                  </p>
                )}
              </div>

              <div className="space-y-0.5 text-right min-w-0">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-rose-300 drop-shadow truncate max-w-[115px] sm:max-w-none">
                  {activeOpponent.name}
                  {match.enemyEnraged ? ' (ENRAGED)' : ''}
                </p>
                <p className="font-mono-tabular text-[10px] sm:text-[11px] text-amber-200 drop-shadow truncate max-w-[115px] sm:max-w-none">
                  {getOpponentIntentLabel(match.enemyIntent, activeOpponent, match.enemyGuarding)}
                </p>
              </div>
            </div>

            {/* Active Fighters Layer */}
            <div className="relative z-10 flex h-[calc(100%-46px)] w-full items-end justify-between px-2 sm:px-8 pb-2">
              {/* Player Sprite (Left) */}
              <div className="relative flex h-36 w-28 sm:h-48 sm:w-40 md:h-56 md:w-48 items-end justify-center">
                <div className={`relative h-full w-full ${visual.playerAnimClass}`}>
                  <AnimatedWarriorSprite
                    player={player}
                    form={activeForm}
                    pose={visual.playerPose}
                    clothingOverride={getEffectiveBattleClothing(player)}
                    compact
                  />
                  {visual.playerGuardShield && (
                    <div
                      className="pointer-events-none absolute inset-4 rounded-full border-2 border-emerald-400/80 bg-emerald-400/15 shadow-[0_0_24px_rgba(16,185,129,0.5)]"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {visual.impactOnPlayer && (
                  <>
                    {visual.impactOnPlayer.tone === 'DAMAGE' && (
                      <div
                        key={`tp-burst-${visual.impactOnPlayer.key}`}
                        className="pointer-events-none absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-400/60 blur-sm animate-battle-impact-burst"
                      />
                    )}
                    <div
                      key={`tp-dmg-${visual.impactOnPlayer.key}`}
                      className={`pointer-events-none absolute left-1/2 top-4 z-30 -translate-x-1/2 font-display text-lg sm:text-2xl tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap animate-battle-float-dmg ${
                        visual.impactOnPlayer.tone === 'EVADE'
                          ? 'text-sky-300'
                          : visual.impactOnPlayer.tone === 'BLOCK'
                          ? 'text-emerald-300'
                          : visual.impactOnPlayer.tone === 'IMMORTAL'
                          ? 'text-amber-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {visual.impactOnPlayer.text}
                    </div>
                  </>
                )}
              </div>

              {/* Center Energy Beam / Clash Lane */}
              {visual.beam && (
                <div
                  key={`tbeam-${visual.seqId}`}
                  className="pointer-events-none absolute left-[22%] right-[22%] top-[48%] z-20 -translate-y-1/2"
                >
                  <div
                    className={`relative h-5 sm:h-7 w-full rounded-full ${
                      visual.beam.direction === 'RIGHT'
                        ? 'animate-battle-beam-right'
                        : 'animate-battle-beam-left'
                    }`}
                    style={{
                      background: `linear-gradient(90deg, ${visual.beam.color}, #FFFFFF, ${visual.beam.secondary})`,
                      boxShadow: `0 0 22px ${visual.beam.color}, 0 0 10px #FFFFFF`,
                    }}
                  >
                    <div className="absolute inset-y-1.5 inset-x-1 rounded-full bg-white/90" />
                  </div>
                  <p className="mt-1 text-center font-display text-xs tracking-wider text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                    {visual.beam.label}
                  </p>
                </div>
              )}

              {/* Opponent Sprite (Right) */}
              <div className="relative flex h-36 w-28 sm:h-48 sm:w-40 md:h-56 md:w-48 items-end justify-center">
                <div className={`relative h-full w-full ${visual.enemyAnimClass}`}>
                  <SagaBossSprite
                    boss={toTournamentBossSpec(activeOpponent, match.mode, match.enemyMaxHp)}
                    pose={
                      match.finished && match.wonTournament
                        ? 'DEFEATED'
                        : visual.enemyPose !== 'IDLE'
                        ? visual.enemyPose
                        : match.enemyGuarding
                        ? 'GUARD'
                        : match.enemyIntent === 'CHARGING_ULTIMATE'
                        ? 'CHARGE'
                        : 'IDLE'
                    }
                    enraged={match.enemyEnraged}
                  />
                </div>

                {visual.impactOnEnemy && (
                  <>
                    {(visual.impactOnEnemy.tone === 'DAMAGE' ||
                      visual.impactOnEnemy.tone === 'CRIT') && (
                      <div
                        key={`te-burst-${visual.impactOnEnemy.key}`}
                        className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/65 blur-sm animate-battle-impact-burst"
                      />
                    )}
                    <div
                      key={`te-dmg-${visual.impactOnEnemy.key}`}
                      className={`pointer-events-none absolute left-1/2 top-4 z-30 -translate-x-1/2 font-display text-lg sm:text-2xl tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap animate-battle-float-dmg ${
                        visual.impactOnEnemy.tone === 'CRIT'
                          ? 'text-amber-300'
                          : visual.impactOnEnemy.tone === 'PARRY'
                          ? 'text-cyan-300'
                          : visual.impactOnEnemy.tone === 'GUARD'
                          ? 'text-sky-300'
                          : 'text-white'
                      }`}
                    >
                      {visual.impactOnEnemy.text}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Mid-Tournament Wardrobe Drawer */}
          {wardrobeOpen &&
            onUpdateClothing &&
            (() => {
              const cloth = getEffectiveBattleClothing(player);
              const eras: DragonBallOutfitEra[] = ['DB', 'DBZ', 'DBGT', 'DBS'];
              return (
                <div className="rounded-xl border border-amber-500/40 bg-[#070B14] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-300">
                      Tournament Gear — Add, Remove or Switch DB / DBZ / DBGT / DBS Clothing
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
                              wristbands: false,
                              boots: false,
                              scouter: false,
                            },
                          }));
                        }}
                        className="rounded border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25"
                      >
                        Strip Gear
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateClothing((prev) => ({
                            battleClothing: {
                              ...getEffectiveBattleClothing(prev),
                              shirt: !isBareTorsoOutfitId(prev.outfitStyle),
                              armor: Boolean(prev.saiyanArmorStyle && prev.saiyanArmorStyle !== 'none'),
                              shortsMode: isShortsOutfitId(prev.outfitStyle),
                              wristbands: Boolean(prev.wristbandStyle && prev.wristbandStyle !== 'none'),
                              boots: Boolean(prev.bootStyle && prev.bootStyle !== 'none'),
                              scouter: Boolean(prev.scouterStyle && prev.scouterStyle !== 'none'),
                            },
                          }));
                        }}
                        className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                      >
                        Full Outfit
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {(
                      [
                        { key: 'shirt', label: cloth.shirt ? 'Shirt: On' : 'Shirt: Off' },
                        { key: 'armor', label: cloth.armor ? 'Armor: On' : 'Armor: Off' },
                        {
                          key: 'shortsMode',
                          label: cloth.shortsMode ? 'Bottom: Shorts' : 'Bottom: Gi Pants',
                        },
                        { key: 'wristbands', label: cloth.wristbands ? 'Bands: On' : 'Bands: Off' },
                        { key: 'boots', label: cloth.boots ? 'Boots: On' : 'Boots: Off' },
                        { key: 'scouter', label: cloth.scouter ? 'Scouter: On' : 'Scouter: Off' },
                      ] as const
                    ).map((item) => {
                      const active = cloth[item.key];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onUpdateClothing((prev) => {
                              const current = getEffectiveBattleClothing(prev);
                              return {
                                battleClothing: {
                                  ...current,
                                  [item.key]: !current[item.key],
                                },
                              };
                            });
                          }}
                          className={`rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                            active
                              ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                              : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2 pt-1 border-t border-slate-800/70">
                    <div>
                      <label
                        htmlFor="tournament-outfit-select"
                        className="block text-[10px] font-semibold text-slate-400 mb-1"
                      >
                        Switch DB / DBZ / DBGT / DBS Clothing
                      </label>
                      <select
                        id="tournament-outfit-select"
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
                      <label
                        htmlFor="tournament-armor-select"
                        className="block text-[10px] font-semibold text-slate-400 mb-1"
                      >
                        Battle Armor Style
                      </label>
                      <select
                        id="tournament-armor-select"
                        value={cloth.armor ? player.saiyanArmorStyle ?? 'armor_classic' : 'none'}
                        onChange={(e) => {
                          const val = e.target.value;
                          const arm = SAIYAN_ARMOR_STYLE_OPTIONS.find((a) => a.id === val);
                          soundEngine.playClick();
                          onUpdateClothing((prev) => ({
                            saiyanArmorStyle: val,
                            saiyanArmorColor:
                              val === 'none'
                                ? prev.saiyanArmorColor
                                : arm?.defaultColor ?? prev.saiyanArmorColor,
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

          {/* HP & Ki Bars */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-300">
                  {player.warriorName} ({activeForm.shortName})
                </span>
                <span className="font-mono-tabular text-slate-200">
                  {formatPowerNumber(match.playerHp)} / {formatPowerNumber(match.playerMaxHp)} HP ·{' '}
                  <span className="text-sky-300">{match.ki}% Ki</span>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-150"
                  style={{ width: `${(match.playerHp / match.playerMaxHp) * 100}%` }}
                />
              </div>
              {isImmortalOrGod && (
                <p className="text-[11px] font-semibold text-amber-300">
                  {player.hasGodhood ? 'Divine Godhood' : 'Eternal Immortality'} active — cannot be killed or eliminated
                </p>
              )}
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-rose-300">
                  {activeOpponent.name}
                  {match.enemyEnraged ? ' · Enraged' : ''}
                </span>
                <span className="font-mono-tabular text-slate-200">
                  {formatPowerNumber(match.enemyHp)} / {formatPowerNumber(match.enemyMaxHp)} HP
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-rose-500 transition-all duration-150"
                  style={{ width: `${(match.enemyHp / match.enemyMaxHp) * 100}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-slate-400">
                <span>
                  Opponent Ki: <strong className="text-amber-300">{match.enemyKi} / 100</strong>
                </span>
                <span className="truncate text-rose-200">
                  {getOpponentIntentLabel(match.enemyIntent, activeOpponent, match.enemyGuarding)}
                </span>
              </div>
            </div>
          </div>

          {match.finished && match.endedByRetreat && (
            <div className="rounded-xl border border-amber-400/60 bg-amber-950/30 p-4">
              <p className="text-sm font-bold text-amber-200">
                Divine Victory — {activeOpponent.name} Retreated!
              </p>
              <p className="text-xs text-slate-200 mt-1">
                Protected by {player.hasGodhood ? 'Divine Godhood' : 'Eternal Immortality'}, you could not be killed. {activeOpponent.name} forfeited the Championship after exhausting every lethal blow.
              </p>
            </div>
          )}

          {!match.finished && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                disabled={isAnimatingTurn}
                onClick={() => executeTournamentTurn('STRIKE')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors"
              >
                <Swords className="h-3.5 w-3.5" />
                Martial Strike
              </button>
              <button
                type="button"
                disabled={match.ki < 25 || isAnimatingTurn}
                onClick={() => executeTournamentTurn('KI_BLAST')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45 transition-colors"
              >
                <Flame className="h-3.5 w-3.5" />
                Ki Blast (25 Ki)
              </button>
              <button
                type="button"
                disabled={isAnimatingTurn}
                onClick={() => executeTournamentTurn('RING_OUT')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ring-Out Push
              </button>
              <button
                type="button"
                disabled={isAnimatingTurn}
                onClick={() => executeTournamentTurn('CHARGE')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-semibold disabled:opacity-50 transition-colors ${
                  match.enemyIntent === 'CHARGING_ULTIMATE'
                    ? 'border border-emerald-400 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                    : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Shield className="h-3.5 w-3.5 text-emerald-400" />
                Charge &amp; Guard
              </button>
            </div>
          )}

          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3 space-y-1">
            {match.log.map((line, i) => (
              <p
                key={i}
                className={`text-xs ${i === 0 ? 'font-semibold text-amber-200' : 'text-slate-400'}`}
              >
                {line}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* World Martial Arts Tournament Tab */}
      {subTab === 'WORLD' && !match && (
        <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <h3 className="font-display text-2xl tracking-wide text-white">
                {player.tournamentEdition}th World Martial Arts Tournament (Papaya Island)
              </h3>
              <p className="text-xs text-slate-400">
                Held strictly every <strong className="text-slate-200">{TOURNAMENT_GAP_YEARS} years</strong>.
                Current World Year: <strong className="font-mono-tabular text-amber-300">{player.worldYear}</strong> · Next Tournament Year:{' '}
                <strong className="font-mono-tabular text-emerald-300">{player.nextTournamentYear}</strong>
              </p>
            </div>

            {isWorldTournamentOpen ? (
              <button
                type="button"
                onClick={() => startTournament('WORLD')}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
              >
                <Trophy className="h-4 w-4" />
                Enter {player.tournamentEdition}th Budokai
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onAdvanceWorldYears(yearsUntilWorldTournament);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0"
                >
                  <CalendarClock className="h-3.5 w-3.5" />
                  Advance {yearsUntilWorldTournament} Year{yearsUntilWorldTournament > 1 ? 's' : ''} to Opening
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('DOJO')}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Train 1 Year / Drill
                </button>
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {WORLD_TOURNAMENT_FIGHTERS.map((f) => (
              <div
                key={f.id}
                className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-1"
              >
                <p className={`font-display text-lg ${f.accentText}`}>{f.name}</p>
                <p className="text-[11px] text-slate-400">{f.title}</p>
                <p className="font-mono-tabular text-xs text-slate-200">
                  PL {formatPowerNumber(f.powerLevel)}
                </p>
                <p className="text-[11px] text-slate-500">{f.style}</p>
              </div>
            ))}
          </div>

          {player.tournamentHistory.length > 0 && (
            <div className="border-t border-slate-800 pt-4 space-y-2">
              <h4 className="font-display text-lg text-white">Recent Tenkaichi Results</h4>
              <div className="space-y-1.5">
                {player.tournamentHistory.slice(0, 4).map((h, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-200">
                      #{h.edition} (Yr {h.year}) · {h.playerPlacement}
                    </span>
                    <span className="font-mono-tabular text-amber-300">
                      vs {h.finalOpponentName} · +{h.prizeZeni.toLocaleString()} Z
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Otherworld Tournament Tab (Dead Fighters Only) */}
      {subTab === 'OTHERWORLD' && !match && (
        <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-cyan-400" />
                <h3 className="font-display text-2xl tracking-wide text-white">
                  Otherworld Tournament — Grand Kai’s Arena (Dead Fighters Only)
                </h3>
              </div>
              <p className="text-xs text-slate-400">
                Only deceased warriors retaining their bodies in Otherworld may enter. Battle Pikkon, Olibu, and the greatest heroes of the four galaxies.
              </p>
            </div>

            {player.isDead && player.yemmaVerdict === 'OTHERWORLD' ? (
              <button
                type="button"
                onClick={() => startTournament('OTHERWORLD')}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0"
              >
                <Trophy className="h-4 w-4" />
                Enter Otherworld Budokai
              </button>
            ) : player.isDead && player.yemmaVerdict === 'HFIL' ? (
              <button
                type="button"
                onClick={() => onNavigateTab('DRAGON_BALLS')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                <Lock className="h-3.5 w-3.5" />
                Sealed in HFIL — Gather Dragon Balls to Revive
              </button>
            ) : player.isDead ? (
              <button
                type="button"
                onClick={() => onNavigateTab('OTHERWORLD')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                <Lock className="h-3.5 w-3.5" />
                Face King Yemma’s Judgment First
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateTab('OTHERWORLD')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                <Lock className="h-3.5 w-3.5" />
                Otherworld Spirits Only — Open Afterlife
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {OTHERWORLD_TOURNAMENT_FIGHTERS.map((f) => (
              <div
                key={f.id}
                className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-1"
              >
                <p className={`font-display text-lg ${f.accentText}`}>{f.name}</p>
                <p className="text-[11px] text-slate-400">{f.quadrant}</p>
                <p className="font-mono-tabular text-xs text-slate-200">
                  PL {formatPowerNumber(f.powerLevel)}
                </p>
                <p className="text-[11px] text-slate-500">{f.signatureMove}</p>
              </div>
            ))}
          </div>

          {player.otherworldHistory.length > 0 && (
            <div className="border-t border-slate-800 pt-4 space-y-2">
              <h4 className="font-display text-lg text-white">Otherworld Budokai History</h4>
              <div className="space-y-1.5">
                {player.otherworldHistory.slice(0, 4).map((h, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-200">
                      Edition #{h.edition} · {h.playerPlacement}
                    </span>
                    <span className="font-mono-tabular text-cyan-300">
                      vs {h.finalOpponentName} · +{h.prizeZeni.toLocaleString()} Z
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Tournament of Power Tab */}
      {subTab === 'TOP' && !match && (
        <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <h3 className="font-display text-2xl tracking-wide text-white">
                Tournament of Power — All 12 Universes
              </h3>
              <p className="text-xs text-slate-400">
                Represent Universe 7 in the World of Void against Bergamo, Ribrianne, Obni, Anilaza, Kefla, Dyspo, God of Destruction Toppo, and Limit-Broken Jiren.
              </p>
            </div>

            <button
              type="button"
              onClick={() => startTournament('TOP')}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              Enter Tournament of Power
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TOURNAMENT_OF_POWER_ROSTER.map((f) => (
              <div
                key={f.id}
                className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold text-slate-400">Universe {f.universe}</p>
                  {f.isVeryHard && (
                    <span className="text-[10px] font-bold uppercase text-rose-300">Very Hard</span>
                  )}
                </div>
                <p className={`font-display text-lg ${f.accentText}`}>{f.name}</p>
                <p className="text-[11px] text-slate-400">{f.role}</p>
                <p className="font-mono-tabular text-xs text-slate-200">
                  PL {formatPowerNumber(f.powerLevel)}
                </p>
              </div>
            ))}
          </div>

          {player.topHistory.length > 0 && (
            <div className="border-t border-slate-800 pt-4 space-y-2">
              <h4 className="font-display text-lg text-white">Tournament of Power Records</h4>
              <div className="space-y-1.5">
                {player.topHistory.slice(0, 4).map((h, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-200">
                      ToP #{h.edition} · Universe {h.winningUniverse} Winner · {h.playerPlacement}
                    </span>
                    <span className="font-mono-tabular text-amber-300">
                      {h.eliminatedCount} Eliminated · +{h.prizeZeni.toLocaleString()} Z
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
