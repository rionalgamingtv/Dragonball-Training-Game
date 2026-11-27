import React from 'react';
import { Crown, Trophy } from 'lucide-react';
import { PlayerProgress } from '../types/game';
import {
  formatPowerNumber,
  getEffectivePowerLevel,
  getFighterAgeText,
  getFormById,
  getPlayerAge,
  getRaceById,
  getWarriorRank,
} from '../data/gameData';

interface LeaderboardWarrior {
  rank: number;
  name: string;
  formName: string;
  powerLevel: number;
  title: string;
  avatarColor: string;
  baseAge?: number;
  ageLabel?: string;
}

interface GlobalLeaderboardProps {
  player: PlayerProgress;
}

export const GlobalLeaderboard: React.FC<GlobalLeaderboardProps> = ({ player }) => {
  const playerPL = getEffectivePowerLevel(player);
  const playerRace = getRaceById(player.raceId);
  const playerRank = getWarriorRank(playerPL, player.raceId);
  const playerForm = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
  const playerAge = getPlayerAge(player);

  const legendaryWarriors: LeaderboardWarrior[] = [
    {
      rank: 1,
      name: 'Whis',
      formName: 'Angel Mastery',
      powerLevel: 950_000_000_000,
      title: 'Universe 7 Guide',
      avatarColor: 'text-cyan-400 bg-cyan-950/60 border-cyan-800/80',
      ageLabel: 'Eons',
    },
    {
      rank: 2,
      name: 'Beerus',
      formName: 'God of Destruction',
      powerLevel: 750_000_000_000,
      title: 'Universe 7 Destroyer',
      avatarColor: 'text-purple-400 bg-purple-950/60 border-purple-800/80',
      ageLabel: '200M+ yrs',
    },
    {
      rank: 3,
      name: 'Goku',
      formName: 'Ultra Instinct',
      powerLevel: 180_000_000_000,
      title: 'Earths Greatest Champion',
      avatarColor: 'text-amber-400 bg-amber-950/60 border-amber-800/80',
      baseAge: 25,
    },
    {
      rank: 4,
      name: 'Vegeta',
      formName: 'Ultra Ego',
      powerLevel: 165_000_000_000,
      title: 'Prince of Saiyans',
      avatarColor: 'text-indigo-400 bg-indigo-950/60 border-indigo-800/60',
      baseAge: 30,
    },
    {
      rank: 5,
      name: 'Broly',
      formName: 'Full Power SSJ',
      powerLevel: 120_000_000_000,
      title: 'Mutant Wrath',
      avatarColor: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/80',
      baseAge: 32,
    },
  ];

  const allWarriors = [
    ...legendaryWarriors,
    {
      rank: 0,
      name: player.warriorName,
      formName: playerForm.name,
      powerLevel: playerPL,
      title: playerRank.title,
      avatarColor: 'text-amber-300 bg-amber-500/20 border-amber-400',
    },
  ].sort((a, b) => b.powerLevel - a.powerLevel);

  const playerRankIndex = allWarriors.findIndex((w) => w.rank === 0) + 1;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-400" />
          <h3 className="font-display text-lg text-white">Global Universe Leaderboard</h3>
        </div>
        <span className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300">
          Your Global Rank: <strong className="text-amber-400">#{playerRankIndex}</strong>
        </span>
      </div>

      <div className="space-y-2">
        {legendaryWarriors.map((warrior) => (
          <div
            key={warrior.rank}
            className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B101B] p-3 text-xs transition-colors hover:border-slate-700"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-md font-display font-bold text-sm border ${warrior.avatarColor}`}
              >
                {warrior.rank === 1 ? <Crown className="h-4 w-4 text-amber-400" /> : warrior.rank}
              </div>
              <div>
                <p className="font-display text-sm text-slate-100 flex items-center gap-2">
                  {warrior.name}
                  <span className="text-[11px] font-normal text-slate-400">({warrior.formName})</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  {warrior.title} · {getFighterAgeText(warrior, player.worldYear)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono-tabular text-sm font-bold text-amber-400">
                {formatPowerNumber(warrior.powerLevel)}
              </p>
              <p className="text-[10px] text-slate-500">Combat Power Level</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-md font-display font-bold text-sm border border-amber-400 bg-amber-500/20 text-amber-300">
            #{playerRankIndex}
          </div>
          <div>
            <p className="font-display text-sm text-amber-200">
              {player.warriorName} ({playerRace.shortName})
            </p>
            <p className="text-[11px] text-slate-300">
              {playerRank.title} · {playerAge} yrs · {playerForm.name}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono-tabular text-sm font-bold text-amber-400">
            {formatPowerNumber(playerPL)}
          </p>
          <p className="text-[10px] text-amber-300/80">Effective Power</p>
        </div>
      </div>
    </div>
  );
};
