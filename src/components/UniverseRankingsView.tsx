import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Crown,
  Flame,
  Ghost,
  RefreshCw,
  Search,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  WARRIOR_RACES,
  WORLD_TOURNAMENT_MAX_AGE,
  formatDurationClock,
  formatPowerNumber,
  getEffectivePowerLevel,
  getFormById,
  getPlayerAge,
  getRaceById,
  getStrongestUniverseRoster,
} from '../data/gameData';
import { PlayerProgress, WarriorRaceId } from '../types/game';
import { soundEngine } from '../utils/sound';

export interface RetireWarriorPayload {
  successorName: string;
  successorRaceId: WarriorRaceId;
  successorAge: number;
}

interface UniverseRankingsViewProps {
  player: PlayerProgress;
  onScoutRandomFighters: () => void;
  onRetireWarrior: (payload: RetireWarriorPayload) => void;
  onGoToDragonBalls: () => void;
}

type RosterFilter = 'ALL' | 'LIVING' | 'AFTERLIFE' | 'RETIRED' | 'RANDOM';

export const UniverseRankingsView: React.FC<UniverseRankingsViewProps> = ({
  player,
  onScoutRandomFighters,
  onRetireWarrior,
  onGoToDragonBalls,
}) => {
  const [filter, setFilter] = useState<RosterFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [successorName, setSuccessorName] = useState(() => `${player.warriorName} Jr.`);
  const [successorRaceId, setSuccessorRaceId] = useState<WarriorRaceId>(player.raceId);
  const [successorAge, setSuccessorAge] = useState<string>('18');
  const [confirmingRetire, setConfirmingRetire] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!player.zenoAfterlifeEndsAt) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [player.zenoAfterlifeEndsAt]);

  const zenoAfterlifeSecsLeft =
    player.zenoAfterlifeEndsAt && player.zenoAfterlifeEndsAt > nowMs
      ? Math.max(0, Math.ceil((player.zenoAfterlifeEndsAt - nowMs) / 1000))
      : 0;

  const roster = useMemo(() => getStrongestUniverseRoster(player), [player, zenoAfterlifeSecsLeft]);
  const playerEntry = roster.find((r) => r.isPlayer);
  const playerAge = getPlayerAge(player);
  const effectivePL = getEffectivePowerLevel(player);
  const activeForm = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
  const activeRace = getRaceById(player.raceId);

  const retiredWarriors = player.retiredWarriors ?? [];
  const legacyMultiplier = player.legacyMultiplier ?? 1;
  const legacyBonusPct = Math.round((legacyMultiplier - 1) * 100);
  const nextLegacyBonusPct = legacyBonusPct + 15;

  const afterlifeCount = roster.filter((r) => r.inAfterlife).length;
  const randomCount = roster.filter((r) => r.category === 'RANDOM').length;

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return roster.filter((entry) => {
      if (filter === 'LIVING' && entry.inAfterlife) return false;
      if (filter === 'AFTERLIFE' && !entry.inAfterlife) return false;
      if (filter === 'RETIRED' && !entry.isRetired) return false;
      if (filter === 'RANDOM' && entry.category !== 'RANDOM') return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.formName.toLowerCase().includes(q)
      );
    });
  }, [roster, filter, searchQuery]);

  const parsedSuccessorAge = Math.max(
    10,
    Math.min(35, Math.round(Number(successorAge) || 18))
  );
  const cleanedSuccessorName = successorName.trim() || `${player.warriorName} II`;

  const handleConfirmRetire = () => {
    soundEngine.playTransform();
    onRetireWarrior({
      successorName: cleanedSuccessorName,
      successorRaceId,
      successorAge: parsedSuccessorAge,
    });
    setConfirmingRetire(false);
    setSuccessorName(`${cleanedSuccessorName} Jr.`);
    setSuccessorAge('18');
  };

  return (
    <section className="space-y-6">
      {/* Top Universe Summary Header */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-400">
              <Crown className="h-3.5 w-3.5" />
              <span>Universe Rankings · Timeline Age {player.worldYear}</span>
            </div>
            <h2 className="font-display text-2xl tracking-wide text-white">
              Strongest Fighters in the Universe
            </h2>
            <p className="text-xs text-slate-400">
              <span>{roster.length} Ranked Warriors</span>
              <span aria-hidden="true"> · </span>
              <span>{randomCount} Random Cosmic Challengers</span>
              <span aria-hidden="true"> · </span>
              <span>{afterlifeCount} in Afterlife</span>
              <span aria-hidden="true"> · </span>
              <span>{retiredWarriors.length} Retired Legends</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onScoutRandomFighters();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 text-amber-400" />
            Scout Random Fighters
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
            <p className="text-xs text-slate-400">Your Universe Rank</p>
            <p className="font-mono-tabular text-xl font-bold text-amber-400 mt-0.5">
              #{playerEntry?.rank ?? roster.length} / {roster.length}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
              {player.warriorName} · {playerAge} yrs · {formatPowerNumber(effectivePL)} PL
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
            <p className="text-xs text-slate-400">Active Legacy Multiplier</p>
            <p className="font-mono-tabular text-xl font-bold text-emerald-400 mt-0.5">
              {legacyMultiplier.toFixed(2)}x (+{legacyBonusPct}%)
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Permanent +15% training &amp; power growth per retired warrior
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5">
            <p className="text-xs text-slate-400">Budokai Eligibility</p>
            <p
              className={`font-display text-lg mt-0.5 ${
                playerAge >= WORLD_TOURNAMENT_MAX_AGE ? 'text-rose-400' : 'text-sky-300'
              }`}
            >
              {playerAge >= WORLD_TOURNAMENT_MAX_AGE
                ? `Age ${playerAge} (60+ Limit Reached)`
                : `Eligible (${WORLD_TOURNAMENT_MAX_AGE - playerAge} yrs left)`}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              World Tournament allows fighters under age {WORLD_TOURNAMENT_MAX_AGE}
            </p>
          </div>
        </div>

        {(player.isGrandZeno || player.isGrandPriest) && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-fuchsia-400/50 bg-fuchsia-950/20 px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <Crown className="h-4 w-4 text-fuchsia-300 shrink-0" />
              {player.isGrandZeno && (
                <span className="font-semibold text-fuchsia-200">
                  Permanent Grand Zeno:{' '}
                  <span className="font-normal text-slate-300">
                    {zenoAfterlifeSecsLeft > 0
                      ? `Previous Zeno is in the Afterlife for ${formatDurationClock(zenoAfterlifeSecsLeft)}.`
                      : 'Previous Zeno has returned from the Afterlife and can challenge you in Saga Battles.'}
                  </span>
                </span>
              )}
              {player.isGrandPriest && (
                <span className="font-semibold text-cyan-200">
                  Active Grand Priest:{' '}
                  <span className="font-normal text-slate-300">
                    Held until the Grand Priest defeats you.
                  </span>
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Retire & Pass the Torch Panel */}
      <div className="rounded-xl border border-amber-500/35 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Sparkles className="h-4 w-4" />
              <span>Lineage &amp; Retirement</span>
            </div>
            <h3 className="font-display text-xl tracking-wide text-white">
              Retire Warrior &amp; Pass the Torch
            </h3>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Immortalize <strong className="text-white">{player.warriorName}</strong> in the Universe Hall of Legends and begin training a younger successor. You retain all Zeni, Senzu Beans, Gear, Gravity Rooms, Kai Planets, Dragon Balls, Achievements, and earn a permanent{' '}
              <strong className="text-emerald-300">+15% Legacy Multiplier</strong> (rising to{' '}
              <span className="font-mono-tabular text-emerald-300">+{nextLegacyBonusPct}%</span>).
            </p>
          </div>

          {playerAge >= WORLD_TOURNAMENT_MAX_AGE && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onGoToDragonBalls();
              }}
              className="rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
            >
              Or Wish for Youth (Dragon Balls)
            </button>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="successor-name"
                className="block text-xs font-medium text-slate-300 mb-1"
              >
                Successor Name
              </label>
              <input
                id="successor-name"
                type="text"
                maxLength={24}
                value={successorName}
                onChange={(e) => setSuccessorName(e.target.value)}
                placeholder="Enter successor name..."
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="successor-race"
                className="block text-xs font-medium text-slate-300 mb-1"
              >
                Successor Race
              </label>
              <select
                id="successor-race"
                value={successorRaceId}
                onChange={(e) => setSuccessorRaceId(e.target.value as WarriorRaceId)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
              >
                {WARRIOR_RACES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="successor-age"
                className="block text-xs font-medium text-slate-300 mb-1"
              >
                Starting Age (10–35 yrs)
              </label>
              <input
                id="successor-age"
                type="number"
                min={10}
                max={35}
                value={successorAge}
                onChange={(e) => setSuccessorAge(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tabular text-xs text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
            <p className="text-[11px] text-slate-400">
              Current Record: <strong className="text-slate-200">{player.warriorName}</strong> ({activeRace.shortName} · {activeForm.shortName} · Age {playerAge} · PL {formatPowerNumber(effectivePL)})
            </p>

            {!confirmingRetire ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setConfirmingRetire(true);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Retire Current Warrior
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-amber-300">
                  Retire {player.warriorName} &amp; start as {cleanedSuccessorName} (Age {parsedSuccessorAge})?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmRetire}
                  className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Confirm Retire (+15% Legacy)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setConfirmingRetire(false);
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Strongest Fighters Leaderboard */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-1 overflow-x-auto">
            {(
              [
                { id: 'ALL', label: `All (${roster.length})` },
                { id: 'LIVING', label: `Living (${roster.length - afterlifeCount})` },
                { id: 'AFTERLIFE', label: `Afterlife (${afterlifeCount})` },
                { id: 'RANDOM', label: `Random (${randomCount})` },
                { id: 'RETIRED', label: `Retired (${retiredWarriors.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFilter(tab.id);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fighters, origin, form..."
              className="w-full rounded-lg border border-slate-700 bg-[#0B101B] pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
          {filteredRoster.length === 0 ? (
            <p className="rounded-lg border border-slate-800 bg-[#0B101B] py-6 text-center text-xs text-slate-400">
              No fighters match your current filter.
            </p>
          ) : (
            filteredRoster.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-xs transition-colors ${
                  entry.isPlayer
                    ? 'border-amber-500/65 bg-amber-500/10'
                    : entry.isRetired
                    ? 'border-emerald-500/35 bg-emerald-950/15'
                    : entry.inAfterlife
                    ? 'border-purple-500/35 bg-purple-950/15'
                    : 'border-slate-800 bg-[#0B101B] hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-md font-mono-tabular font-bold text-xs shrink-0 border"
                    style={{
                      borderColor: `${entry.accentColor}88`,
                      backgroundColor: `${entry.accentColor}20`,
                      color: entry.isPlayer ? '#FDE047' : '#F8FAFC',
                    }}
                  >
                    {entry.rank === 1 ? (
                      <Crown className="h-4 w-4 text-amber-400" />
                    ) : (
                      `#${entry.rank}`
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="font-display text-sm text-white truncate flex items-center gap-2">
                      <span>{entry.name}</span>
                      <span className="font-sans text-[11px] font-normal text-slate-400 truncate">
                        ({entry.formName})
                      </span>
                      {entry.isPlayer && (
                        <span className="font-sans text-[11px] font-semibold text-amber-300">
                          You
                        </span>
                      )}
                      {entry.isRetired && (
                        <span className="font-sans text-[11px] font-semibold text-emerald-300">
                          Retired Legend
                        </span>
                      )}
                      {entry.inAfterlife && (
                        <span className="inline-flex items-center gap-1 font-sans text-[11px] font-semibold text-purple-300">
                          <Ghost className="h-3 w-3" />
                          Afterlife
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      <span>{entry.subtitle}</span>
                      <span aria-hidden="true"> · </span>
                      <span className={entry.inAfterlife ? 'text-purple-300' : 'text-slate-300'}>
                        {entry.ageText}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-mono-tabular text-sm font-bold text-amber-400">
                    {formatPowerNumber(entry.powerLevel)}
                  </p>
                  <p className="text-[10px] text-slate-500">Power Level</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Retired Legends Hall */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-emerald-400" />
            <h3 className="font-display text-lg tracking-wide text-white">
              Retired Legends Hall
            </h3>
          </div>
          <span className="font-mono-tabular text-xs text-slate-400">
            {retiredWarriors.length} {retiredWarriors.length === 1 ? 'Legend' : 'Legends'} · +{legacyBonusPct}% Legacy Bonus
          </span>
        </div>

        {retiredWarriors.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-4 py-5 text-center text-xs text-slate-400 space-y-1">
            <Users className="h-5 w-5 text-slate-500 mx-auto" />
            <p>
              No retired warriors yet. Retire a warrior above to enshrine their peak power level and pass a permanent +15% Legacy Multiplier to your next generation!
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {retiredWarriors.map((rw) => {
              const r = getRaceById(rw.raceId);
              return (
                <div
                  key={rw.id}
                  className="rounded-lg border border-emerald-500/30 bg-[#0B101B] p-3.5 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-base text-white truncate">
                        {rw.warriorName}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        <span className={r.accentText}>{r.shortName}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{rw.peakFormName}</span>
                        <span aria-hidden="true"> · </span>
                        <span>Retired Age {rw.retiredAtAge} (Year {rw.retiredAtWorldYear})</span>
                      </p>
                    </div>
                    <span className="font-mono-tabular font-bold text-amber-400 shrink-0">
                      {formatPowerNumber(rw.effectivePowerLevel)} PL
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-2 text-[11px] text-slate-400 font-mono-tabular">
                    <span className="flex items-center gap-1">
                      <Trophy className="h-3 w-3 text-amber-400" />
                      Budokai: {rw.tournamentsWon}
                    </span>
                    <span className="flex items-center gap-1">
                      <Flame className="h-3 w-3 text-purple-400" />
                      ToP: {rw.topWins}
                    </span>
                    <span>Otherworld: {rw.otherworldWins}</span>
                    <span>Wins: {rw.totalBattlesWon}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
