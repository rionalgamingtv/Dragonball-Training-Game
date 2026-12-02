import React, { useState } from 'react';
import { Award, CalendarClock, Flame, Lock, Shield, Sparkles, Swords, Trophy } from 'lucide-react';
import {
  ASSETS,
  formatPowerNumber,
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
  TopHistoryEntry,
  TournamentHistoryEntry,
} from '../types/game';
import { soundEngine } from '../utils/sound';

type TournamentSubTab = 'WORLD' | 'OTHERWORLD' | 'TOP';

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
  onNavigateTab: (tab: ActiveTab) => void;
}

interface ActiveMatchState {
  mode: TournamentSubTab;
  roundIndex: number;
  opponents: Array<{
    name: string;
    subtitle: string;
    powerLevel: number;
    signatureMove: string;
    universe?: number;
  }>;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  ki: number;
  eliminatedCount: number;
  log: string[];
  finished: boolean;
  wonTournament: boolean;
}

export const TournamentsView: React.FC<TournamentsViewProps> = ({
  player,
  onAdvanceWorldYears,
  onCompleteWorldTournament,
  onCompleteOtherworldTournament,
  onCompleteTournamentOfPower,
  onNavigateTab,
}) => {
  const [subTab, setSubTab] = useState<TournamentSubTab>('WORLD');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [match, setMatch] = useState<ActiveMatchState | null>(null);

  const effectivePL = getEffectivePowerLevel(player);
  const effectiveStats = getEffectiveStats(player);

  const yearsUntilWorldTournament = Math.max(0, player.nextTournamentYear - player.worldYear);
  const isWorldTournamentOpen = yearsUntilWorldTournament === 0;

  const startTournament = (mode: TournamentSubTab) => {
    if (mode === 'WORLD' && !isWorldTournamentOpen) return;
    if (mode === 'OTHERWORLD' && (!player.isDead || player.yemmaVerdict !== 'OTHERWORLD')) return;

    soundEngine.playTransform();
    const playerMaxHp = Math.max(1000, Math.round(500 + effectiveStats.endurance * 35 + Math.sqrt(effectivePL) * 4));

    if (mode === 'WORLD') {
      // Pick 4 escalating rounds scaled smoothly around the tournament roster
      const rounds = [
        WORLD_TOURNAMENT_FIGHTERS[0],
        WORLD_TOURNAMENT_FIGHTERS[2],
        WORLD_TOURNAMENT_FIGHTERS[5],
        WORLD_TOURNAMENT_FIGHTERS[7],
      ].map((f) => ({
        name: f.name,
        subtitle: f.title,
        powerLevel: f.powerLevel,
        signatureMove: f.style,
      }));
      const first = rounds[0];
      const enemyHp = Math.max(800, Math.round(450 + Math.sqrt(first.powerLevel) * 5));
      setMatch({
        mode: 'WORLD',
        roundIndex: 0,
        opponents: rounds,
        playerHp: playerMaxHp,
        playerMaxHp,
        enemyHp,
        enemyMaxHp: enemyHp,
        ki: 100,
        eliminatedCount: 0,
        log: [
          `${player.tournamentEdition}th World Martial Arts Tournament begins! Quarterfinals vs ${first.name}.`,
        ],
        finished: false,
        wonTournament: false,
      });
      return;
    }

    if (mode === 'OTHERWORLD') {
      const rounds = [
        OTHERWORLD_TOURNAMENT_FIGHTERS[0],
        OTHERWORLD_TOURNAMENT_FIGHTERS[3],
        OTHERWORLD_TOURNAMENT_FIGHTERS[4],
        OTHERWORLD_TOURNAMENT_FIGHTERS[5],
      ].map((f) => ({
        name: f.name,
        subtitle: f.quadrant,
        powerLevel: f.powerLevel,
        signatureMove: f.signatureMove,
      }));
      const first = rounds[0];
      const enemyHp = Math.max(1500, Math.round(650 + Math.sqrt(first.powerLevel) * 5.5));
      setMatch({
        mode: 'OTHERWORLD',
        roundIndex: 0,
        opponents: rounds,
        playerHp: playerMaxHp,
        playerMaxHp,
        enemyHp,
        enemyMaxHp: enemyHp,
        ki: 100,
        eliminatedCount: 0,
        log: [
          `Grand Kai announces the Otherworld Budokai! Opening bout vs ${first.name} (${first.subtitle}).`,
        ],
        finished: false,
        wonTournament: false,
      });
      return;
    }

    // Tournament of Power: 5 escalating multiversal bouts ending with Toppo & Jiren
    const topPicks = [
      TOURNAMENT_OF_POWER_ROSTER[0],
      TOURNAMENT_OF_POWER_ROSTER[2],
      TOURNAMENT_OF_POWER_ROSTER[4],
      TOURNAMENT_OF_POWER_ROSTER[6],
      TOURNAMENT_OF_POWER_ROSTER[7],
    ].map((f) => ({
      name: f.name,
      subtitle: `Universe ${f.universe} · ${f.role}`,
      powerLevel: f.powerLevel,
      signatureMove: f.signatureMove,
      universe: f.universe,
    }));
    const first = topPicks[0];
    const enemyHp = Math.max(5000, Math.round(1200 + Math.sqrt(first.powerLevel) * 6));
    setMatch({
      mode: 'TOP',
      roundIndex: 0,
      opponents: topPicks,
      playerHp: playerMaxHp,
      playerMaxHp,
      enemyHp,
      enemyMaxHp: enemyHp,
      ki: 100,
      eliminatedCount: 0,
      log: [
        `World of Void Battle Royale! First clash vs Universe ${first.universe}'s ${first.name}.`,
      ],
      finished: false,
      wonTournament: false,
    });
  };

  const executeTournamentTurn = (action: 'STRIKE' | 'KI_BLAST' | 'RING_OUT' | 'CHARGE') => {
    if (!match || match.finished) return;
    const currentEnemy = match.opponents[match.roundIndex];
    if (!currentEnemy) return;

    const rawRatio = effectivePL / Math.max(1, currentEnemy.powerLevel);
    const powerRatio = Math.max(0.02, Math.min(14, Math.pow(rawRatio, 0.34)));

    let dmg = 0;
    let nextKi = match.ki;
    let guardFactor = 1;
    let actionMsg = '';

    if (action === 'CHARGE') {
      nextKi = Math.min(100, match.ki + 38);
      guardFactor = 0.45;
      actionMsg = `Focused Ki & braced guard (+38 Ki, 55% damage reduction).`;
      soundEngine.playClick();
    } else if (action === 'KI_BLAST') {
      if (match.ki < 25) {
        soundEngine.playStrike(false);
        setMatch({
          ...match,
          log: ['Not enough Ki (need 25 Ki) — Strike or Charge Ki!', ...match.log].slice(0, 6),
        });
        return;
      }
      nextKi -= 25;
      dmg = Math.max(
        18,
        Math.round(match.enemyMaxHp * Math.min(0.85, 0.28 * powerRatio))
      );
      actionMsg = `Unleashed Kamehameha Volley for ${dmg.toLocaleString()} impact!`;
      soundEngine.playKiBlast();
    } else if (action === 'RING_OUT') {
      const ringOutBase = match.mode === 'OTHERWORLD' ? 0.3 : 0.34;
      const pushEffectiveness = Math.max(0.08, Math.min(1.6, powerRatio * 0.92));
      dmg = Math.max(
        14,
        Math.round(match.enemyMaxHp * ringOutBase * pushEffectiveness)
      );
      actionMsg =
        powerRatio < 0.35
          ? `${currentEnemy.name} braced firmly against your Ring-Out push (${dmg.toLocaleString()} impact)!`
          : `Drove ${currentEnemy.name} toward the boundary edge (${dmg.toLocaleString()} impact)!`;
      soundEngine.playStrike(powerRatio >= 0.35);
    } else {
      dmg = Math.max(
        12,
        Math.round(match.enemyMaxHp * Math.min(0.75, 0.21 * powerRatio))
      );
      nextKi = Math.min(100, match.ki + 10);
      actionMsg = `Landed rapid martial combo for ${dmg.toLocaleString()} damage!`;
      soundEngine.playStrike(false);
    }

    const nextEnemyHp = Math.max(0, match.enemyHp - dmg);
    const nextLogs = [actionMsg, ...match.log];

    if (nextEnemyHp <= 0) {
      const nextRound = match.roundIndex + 1;
      const nextEliminated = match.eliminatedCount + 1;
      soundEngine.playVictory();

      if (nextRound >= match.opponents.length) {
        // Champion!
        const finalOpp = currentEnemy.name;
        if (match.mode === 'WORLD') {
          const prizeZeni = 15000 + player.tournamentEdition * 600;
          const powerGain = Math.max(800, Math.round(player.basePowerLevel * 0.14));
          onCompleteWorldTournament({
            won: true,
            powerGain,
            zeniGain: prizeZeni,
            entry: {
              edition: player.tournamentEdition,
              year: player.worldYear,
              championName: player.warriorName,
              playerPlacement: '1st Place (Champion)',
              finalOpponentName: finalOpp,
              prizeZeni,
              winMethod: action === 'RING_OUT' ? 'Finals Ring-Out' : 'Tournament Knockout',
            },
          });
        } else if (match.mode === 'OTHERWORLD') {
          const prizeZeni = 42000;
          const powerGain = Math.max(2500, Math.round(player.basePowerLevel * 0.2));
          onCompleteOtherworldTournament({
            won: true,
            powerGain,
            zeniGain: prizeZeni,
            masteryGain: 45,
            entry: {
              edition: player.otherworldEntered + 1,
              championName: player.warriorName,
              playerPlacement: 'Otherworld Champion',
              finalOpponentName: finalOpp,
              prizeZeni,
              winMethod: 'Grand Kai Budokai Victory',
            },
          });
        } else {
          const prizeZeni = 500000;
          const powerGain = Math.max(25000, Math.round(player.basePowerLevel * 0.3));
          onCompleteTournamentOfPower({
            won: true,
            powerGain,
            zeniGain: prizeZeni,
            senzuGain: 4,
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

        setMatch({
          ...match,
          enemyHp: 0,
          eliminatedCount: nextEliminated,
          finished: true,
          wonTournament: true,
          log: [`Victory! Defeated ${finalOpp} to claim the Championship!`, ...nextLogs].slice(0, 6),
        });
        return;
      }

      // Advance to next bracket round
      const nextOpp = match.opponents[nextRound];
      const nextOppMaxHp = Math.max(900, Math.round(520 + Math.sqrt(nextOpp.powerLevel) * 5.6));
      setMatch({
        ...match,
        roundIndex: nextRound,
        enemyHp: nextOppMaxHp,
        enemyMaxHp: nextOppMaxHp,
        playerHp: Math.min(match.playerMaxHp, match.playerHp + Math.round(match.playerMaxHp * 0.35)),
        ki: 100,
        eliminatedCount: nextEliminated,
        log: [
          `Defeated ${currentEnemy.name}! Next bout: ${nextOpp.name} (${nextOpp.subtitle}).`,
          ...nextLogs,
        ].slice(0, 6),
      });
      return;
    }

    // Enemy counterattack
    const enemyBaseShare =
      0.18 * Math.max(0.16, Math.min(3.4, 1 / Math.max(0.08, powerRatio)));
    const enemyDmg = Math.max(
      18,
      Math.round(match.playerMaxHp * enemyBaseShare * guardFactor)
    );
    const nextPlayerHp = Math.max(0, match.playerHp - enemyDmg);
    nextLogs.unshift(
      `${currentEnemy.name} counters with ${currentEnemy.signatureMove} for ${enemyDmg.toLocaleString()} damage!`
    );

    if (nextPlayerHp <= 0) {
      soundEngine.playDefeat();
      const roundLabel =
        match.roundIndex === 0
          ? 'Quarterfinals'
          : match.roundIndex === match.opponents.length - 1
          ? 'Finals Runner-Up'
          : `Round ${match.roundIndex + 1}`;
      if (match.mode === 'WORLD') {
        const consolationZeni = 1200 + match.roundIndex * 1800;
        const powerGain = Math.max(250, Math.round(player.basePowerLevel * 0.04));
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
        const consolationZeni = 3500 + match.roundIndex * 3200;
        const powerGain = Math.max(600, Math.round(player.basePowerLevel * 0.06));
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
        const consolationZeni = 25000 + match.roundIndex * 35000;
        const powerGain = Math.max(3000, Math.round(player.basePowerLevel * 0.08));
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
        log: [`Knocked out of the ring by ${currentEnemy.name}!`, ...nextLogs].slice(0, 6),
      });
      return;
    }

    setMatch({
      ...match,
      playerHp: nextPlayerHp,
      enemyHp: nextEnemyHp,
      ki: nextKi,
      log: nextLogs.slice(0, 6),
    });
  };

  const bannerSrc =
    subTab === 'TOP'
      ? ASSETS.topArena
      : subTab === 'OTHERWORLD'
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

      {/* Active Bracket Match */}
      {match && (
        <section className="rounded-xl border border-amber-500/50 bg-[#0D1320] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <p className="text-xs font-semibold text-amber-300">
                {match.mode === 'WORLD'
                  ? `${player.tournamentEdition}th World Martial Arts Tournament`
                  : match.mode === 'OTHERWORLD'
                  ? 'Grand Kai Otherworld Budokai'
                  : 'World of Void — Tournament of Power'}
                {' · '}Round {match.roundIndex + 1} / {match.opponents.length}
              </p>
              <h3 className="font-display text-2xl text-white">
                vs {match.opponents[match.roundIndex]?.name}
              </h3>
              <p className="text-xs text-slate-400">
                {match.opponents[match.roundIndex]?.subtitle} · PL{' '}
                <span className="font-mono-tabular text-slate-200">
                  {formatPowerNumber(match.opponents[match.roundIndex]?.powerLevel ?? 0)}
                </span>
              </p>
            </div>

            {match.finished && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMatch(null);
                }}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                Return to Brackets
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
                  {player.raceId}
                </span>
                <h4 className="font-display text-lg text-white">{player.warriorName}</h4>
                <p className="font-mono-tabular text-xs text-emerald-400">PL {formatPowerNumber(effectivePL)}</p>
              </div>
            </div>

            <div className="relative flex flex-col items-center justify-center z-10 py-2 sm:py-0">
              <div className="absolute -inset-4 bg-amber-500/10 blur-xl rounded-full animate-pulse" />
              <div className="flex items-center gap-2 font-display text-xl sm:text-2xl tracking-widest text-amber-400 drop-shadow-[0_0_12px_rgba(245,158,11,0.6)]">
                <span>VS</span>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <div className="h-1.5 w-12 rounded-full bg-gradient-to-r from-emerald-500 to-amber-400 animate-pulse" />
                <div className="h-2 w-2 rounded-full bg-white animate-ping" />
                <div className="h-1.5 w-12 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 animate-pulse" />
              </div>
            </div>

            <div className="flex items-center gap-3.5 z-10 sm:flex-row-reverse sm:text-right">
              <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-xl border-2 border-rose-500/60 bg-rose-500/10 shadow-lg shadow-rose-500/20">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-rose-500/20 to-amber-500/20 animate-pulse" />
                <Flame className="h-8 w-8 text-rose-300 relative z-10" />
              </div>
              <div className="space-y-0.5">
                <span className="inline-block rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300 uppercase">
                  {match.opponents[match.roundIndex]?.subtitle ?? 'Challenger'}
                </span>
                <h4 className="font-display text-lg text-white">{match.opponents[match.roundIndex]?.name}</h4>
                <p className="font-mono-tabular text-xs text-rose-400">PL {formatPowerNumber(match.opponents[match.roundIndex]?.powerLevel ?? 0)}</p>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.12),transparent_70%)]" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-300">{player.warriorName}</span>
                <span className="font-mono-tabular text-slate-200">
                  {match.playerHp.toLocaleString()} / {match.playerMaxHp.toLocaleString()} HP ·{' '}
                  <span className="text-sky-300">{match.ki}% Ki</span>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-150"
                  style={{ width: `${(match.playerHp / match.playerMaxHp) * 100}%` }}
                />
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-rose-300">
                  {match.opponents[match.roundIndex]?.name}
                </span>
                <span className="font-mono-tabular text-slate-200">
                  {match.enemyHp.toLocaleString()} / {match.enemyMaxHp.toLocaleString()} HP
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-rose-500 transition-all duration-150"
                  style={{ width: `${(match.enemyHp / match.enemyMaxHp) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {!match.finished && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => executeTournamentTurn('STRIKE')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                <Swords className="h-3.5 w-3.5" />
                Martial Strike
              </button>
              <button
                type="button"
                disabled={match.ki < 25}
                onClick={() => executeTournamentTurn('KI_BLAST')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45 transition-colors"
              >
                <Flame className="h-3.5 w-3.5" />
                Ki Blast (25 Ki)
              </button>
              <button
                type="button"
                onClick={() => executeTournamentTurn('RING_OUT')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ring-Out Push
              </button>
              <button
                type="button"
                onClick={() => executeTournamentTurn('CHARGE')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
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
                Represent Universe 7 in the World of Void against Bergamo, Ribrianne, Obni, Anilaza, Kefla, Dyspo, Toppo, and Limit-Broken Jiren.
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
                <p className="text-[11px] font-semibold text-slate-400">Universe {f.universe}</p>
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
