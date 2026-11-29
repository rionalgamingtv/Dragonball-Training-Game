import React from 'react';
import { ArrowUpRight, Crown, Ghost, Trophy } from 'lucide-react';
import { PlayerProgress } from '../types/game';
import {
  formatPowerNumber,
  getCosmicThroneTitle,
  getEffectivePowerLevel,
  getFormById,
  getPlayerAge,
  getRaceById,
  getStrongestUniverseRoster,
} from '../data/gameData';
import { soundEngine } from '../utils/sound';

interface GlobalLeaderboardProps {
  player: PlayerProgress;
  onOpenUniverseRankings?: () => void;
}

export const GlobalLeaderboard: React.FC<GlobalLeaderboardProps> = ({
  player,
  onOpenUniverseRankings,
}) => {
  const playerPL = getEffectivePowerLevel(player);
  const playerRace = getRaceById(player.raceId);
  const playerForm = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
  const playerAge = getPlayerAge(player);

  const fullRoster = getStrongestUniverseRoster(player);
  const topFighters = fullRoster.slice(0, 6);
  const playerEntry = fullRoster.find((w) => w.isPlayer);
  const playerRankIndex = playerEntry?.rank ?? fullRoster.length;
  const legacyBonusPct = Math.round(((player.legacyMultiplier ?? 1) - 1) * 100);
  const cosmicTitle = getCosmicThroneTitle(player);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-400" />
          <h3 className="font-display text-lg text-white">Strongest in the Universe</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular text-xs font-semibold text-slate-300">
            Rank <strong className="text-amber-400">#{playerRankIndex}</strong> / {fullRoster.length}
          </span>
          {onOpenUniverseRankings && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenUniverseRankings();
              }}
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              Full Roster &amp; Retire
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {topFighters.map((warrior) => (
          <div
            key={warrior.id}
            className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-xs transition-colors ${
              warrior.isPlayer
                ? 'border-amber-500/60 bg-amber-500/10'
                : 'border-slate-800 bg-[#0B101B] hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="flex h-7 w-7 items-center justify-center rounded-md font-mono-tabular font-bold text-xs border shrink-0"
                style={{
                  borderColor: `${warrior.accentColor}88`,
                  backgroundColor: `${warrior.accentColor}20`,
                  color: warrior.isPlayer ? '#FDE047' : '#F8FAFC',
                }}
              >
                {warrior.rank === 1 ? <Crown className="h-4 w-4 text-amber-400" /> : warrior.rank}
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm text-slate-100 flex items-center gap-1.5 truncate">
                  <span className="truncate">{warrior.name}</span>
                  <span className="font-sans text-[11px] font-normal text-slate-400 truncate">
                    ({warrior.formName})
                  </span>
                  {warrior.isRetired && (
                    <span className="font-sans text-[10px] font-semibold text-emerald-300 shrink-0">
                      Retired
                    </span>
                  )}
                  {warrior.inAfterlife && (
                    <Ghost className="h-3 w-3 text-purple-300 shrink-0" />
                  )}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {warrior.subtitle} · {warrior.ageText}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="font-mono-tabular text-sm font-bold text-amber-400">
                {formatPowerNumber(warrior.powerLevel)}
              </p>
              <p className="text-[10px] text-slate-500">Power Level</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-md font-mono-tabular font-bold text-xs border border-amber-400 bg-amber-500/20 text-amber-300 shrink-0">
            #{playerRankIndex}
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm text-amber-200 truncate">
              {player.warriorName} ({playerRace.shortName})
            </p>
            <p className="text-[11px] text-slate-300 truncate">
              {cosmicTitle ? `${cosmicTitle} · ` : ''}
              {playerAge} yrs · {playerForm.shortName}
              {legacyBonusPct > 0 ? ` · +${legacyBonusPct}% Legacy` : ''}
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="font-mono-tabular text-sm font-bold text-amber-400">
            {formatPowerNumber(playerPL)}
          </p>
          <p className="text-[10px] text-amber-300/80">Effective Power</p>
        </div>
      </div>
    </div>
  );
};
