import React, { useMemo, useState } from 'react';
import { ArrowRight, Award, Check, CheckCheck, HeartPulse, Sparkles } from 'lucide-react';
import { getDailyMissionSpecs } from '../data/gameReadiness';
import { ActiveTab, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';
import { QuickRouteBar } from './QuickRouteBar';

type DailyFilter = 'ALL' | 'READY' | 'PROGRESS' | 'CLAIMED';

interface DailyChallengesProps {
  player: PlayerProgress;
  onClaimReward: (challengeId: string, zeniReward: number, zenkaiReward: number) => void;
  onClaimAllRewards?: (
    missions: Array<{ id: string; rewardZeni: number; rewardZenkai: number }>
  ) => void;
  onHarvestSenzuFarm: (harvestCount: number, goldenCount: number, speedScore: number) => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const DailyChallenges: React.FC<DailyChallengesProps> = ({
  player,
  onClaimReward,
  onClaimAllRewards,
  onHarvestSenzuFarm,
  onNavigateTab,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const claims = player.lastClaimDate === todayStr ? player.dailyClaims : {};
  const senzuClaimedToday = !!claims['senzu_farm'];

  const [filter, setFilter] = useState<DailyFilter>('ALL');
  const [harvesting, setHarvesting] = useState(false);
  const [lastHarvestResult, setLastHarvestResult] = useState<{
    beans: number;
    golden: number;
    speedScore: number;
  } | null>(null);

  const requiredSpeed = 120;
  const hasEnoughSpeed = player.speed >= requiredSpeed;

  const handleHarvestFarm = () => {
    if (harvesting || senzuClaimedToday || !hasEnoughSpeed) return;
    soundEngine.playTransform();
    setHarvesting(true);

    window.setTimeout(() => {
      setHarvesting(false);
      const speedBonusMultiplier = Math.min(2.5, player.speed / 120);
      const beansHarvested = Math.round(18 * speedBonusMultiplier + Math.random() * 12);
      const foundGolden = Math.random() < 0.22 ? Math.floor(1 + Math.random() * 2) : 0;

      soundEngine.playVictory();
      setLastHarvestResult({
        beans: beansHarvested,
        golden: foundGolden,
        speedScore: player.speed,
      });

      onHarvestSenzuFarm(beansHarvested, foundGolden, player.speed);
    }, 1800);
  };

  const challenges = useMemo(() => getDailyMissionSpecs(player), [player]);

  const counts = useMemo(() => {
    let ready = 0;
    let progress = 0;
    let claimed = 0;
    for (const c of challenges) {
      if (claims[c.id]) claimed += 1;
      else if (c.current >= c.target) ready += 1;
      else progress += 1;
    }
    return {
      total: challenges.length,
      ready,
      progress,
      claimed,
      totalClaimedWithFarm: claimed + (senzuClaimedToday ? 1 : 0),
    };
  }, [challenges, claims, senzuClaimedToday]);

  const readyChallenges = useMemo(
    () => challenges.filter((c) => c.current >= c.target && !claims[c.id]),
    [challenges, claims]
  );

  const filteredChallenges = useMemo(() => {
    return challenges.filter((c) => {
      const isClaimed = !!claims[c.id];
      const isReady = c.current >= c.target && !isClaimed;
      if (filter === 'READY') return isReady;
      if (filter === 'PROGRESS') return !isClaimed && !isReady;
      if (filter === 'CLAIMED') return isClaimed;
      return true;
    });
  }, [challenges, claims, filter]);

  const handleClaimAll = () => {
    if (readyChallenges.length === 0) return;
    soundEngine.playVictory();
    if (onClaimAllRewards) {
      onClaimAllRewards(
        readyChallenges.map((c) => ({
          id: c.id,
          rewardZeni: c.rewardZeni,
          rewardZenkai: c.rewardZenkai,
        }))
      );
      return;
    }
    for (const c of readyChallenges) {
      onClaimReward(c.id, c.rewardZeni, c.rewardZenkai);
    }
  };

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-white">Daily Training Missions</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              <span>
                Resets daily · Complete milestones to earn bonus Zeni
                {player.raceId === 'saiyan' ? ' and Zenkai charge' : ''}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-right">
            <div>
              <p className="text-xs text-slate-400">Ready to Claim</p>
              <p className="font-mono-tabular text-sm font-semibold text-amber-300">
                {counts.ready + (!senzuClaimedToday && hasEnoughSpeed ? 1 : 0)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Claimed Today</p>
              <p className="font-mono-tabular text-sm font-semibold text-emerald-300">
                {counts.totalClaimedWithFarm} / {challenges.length + 1}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Date</p>
              <p className="font-mono-tabular text-sm font-semibold text-slate-200">{todayStr}</p>
            </div>
          </div>
        </div>

        {onNavigateTab && (
          <QuickRouteBar
            title="Complete Missions Faster:"
            onNavigate={onNavigateTab}
            routes={[
              { tab: 'DOJO', label: 'Training Dojo' },
              { tab: 'FORMS', label: 'Transformations' },
              { tab: 'BATTLES', label: 'Saga Battles' },
              { tab: 'DRAGON_BALLS', label: 'Dragon Balls' },
              { tab: 'ACHIEVEMENTS', label: 'Achievements' },
            ]}
          />
        )}
      </div>

      {/* Special Senzu Farm Mission Card */}
      <article className="rounded-xl border border-emerald-500/60 bg-gradient-to-br from-[#0F241D] to-[#111827] p-5 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 shrink-0">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl text-emerald-300">Korin&rsquo;s Senzu Farm</h3>
                <span className="text-xs font-semibold text-emerald-400">· Speed Harvest</span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Utilize hyperspeed reflexes to harvest Senzu beans from Korin&rsquo;s sacred tower. Requires at least <strong className="text-amber-300">120 Speed</strong>. Chance of finding rare Golden Senzu beans!
              </p>
            </div>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-emerald-400 whitespace-nowrap shrink-0">
            {senzuClaimedToday ? 'HARVESTED TODAY' : hasEnoughSpeed ? 'READY TO HARVEST' : `NEED ${120 - player.speed} SPEED`}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg border border-slate-800 bg-[#0B101B] p-3 text-xs">
          <div>
            <span className="text-slate-400">Your Speed: </span>
            <span className={`font-mono-tabular font-bold ${hasEnoughSpeed ? 'text-emerald-300' : 'text-red-400'}`}>
              {player.speed} / 120
            </span>
          </div>
          <div>
            <span className="text-slate-400">Yield Potential: </span>
            <span className="font-mono-tabular font-bold text-amber-300">15–35 Senzu</span>
          </div>
          <div>
            <span className="text-slate-400">Golden Drop Rate: </span>
            <span className="font-mono-tabular font-bold text-amber-400">22% Chance</span>
          </div>
          <div>
            <span className="text-slate-400">Reward: </span>
            <span className="font-mono-tabular font-bold text-sky-300">
              +4,000 Zeni{player.raceId === 'saiyan' ? ' & +40% Zenkai' : ''}
            </span>
          </div>
        </div>

        {lastHarvestResult && (
          <div className="flex items-center gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-200">
            <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              Harvest Complete! Gathered <strong className="text-white">{lastHarvestResult.beans} Senzu Beans</strong>
              {lastHarvestResult.golden > 0 ? ` and discovered ${lastHarvestResult.golden} Rare Golden Senzu Bean(s)!` : ''}
            </span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {senzuClaimedToday ? (
            <div className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300">
              <Check className="h-4 w-4" />
              Senzu Farm Harvested for Today (Resets Tomorrow)
            </div>
          ) : hasEnoughSpeed ? (
            <button
              type="button"
              disabled={harvesting}
              onClick={handleHarvestFarm}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap"
            >
              <HeartPulse className="h-4 w-4" />
              {harvesting ? 'Harvesting at Hyperspeed...' : 'Harvest Senzu Farm'}
            </button>
          ) : (
            <>
              <div className="flex-1 flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-400">
                Need {120 - player.speed} More Speed
              </div>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onNavigateTab('DOJO');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-3 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Train Speed in Dojo
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </article>

      {/* Filter Bar & Claim All Ready */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] p-1.5 w-fit">
          {(
            [
              { id: 'ALL', label: `All (${counts.total})` },
              { id: 'READY', label: `Ready to Claim (${counts.ready})` },
              { id: 'PROGRESS', label: `In Progress (${counts.progress})` },
              { id: 'CLAIMED', label: `Claimed (${counts.claimed})` },
            ] as Array<{ id: DailyFilter; label: string }>
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFilter(tab.id);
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

        {readyChallenges.length > 0 && (
          <button
            type="button"
            onClick={handleClaimAll}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
          >
            <CheckCheck className="h-4 w-4" />
            Claim All Ready ({readyChallenges.length})
          </button>
        )}
      </div>

      {filteredChallenges.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-8 text-center text-xs text-slate-400">
          No daily missions match this filter right now.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredChallenges.map((c) => {
            const completed = c.current >= c.target;
            const claimed = !!claims[c.id];
            const progressPct = Math.min(100, (c.current / c.target) * 100);

            return (
              <article
                key={c.id}
                className={`flex flex-col justify-between rounded-xl border p-4 ${
                  claimed
                    ? 'border-emerald-500/40 bg-emerald-500/5'
                    : completed
                    ? 'border-amber-500/60 bg-[#162033]'
                    : 'border-slate-800 bg-[#111827]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg tracking-wide text-white">{c.title}</h3>
                      <p className="text-xs text-slate-300 mt-0.5">{c.description}</p>
                    </div>
                    <span
                      className={`font-mono-tabular text-xs font-semibold whitespace-nowrap shrink-0 ${
                        claimed
                          ? 'text-emerald-400'
                          : completed
                          ? 'text-amber-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {claimed ? 'CLAIMED' : completed ? 'READY' : `${c.current} / ${c.target}`}
                    </span>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                      <span>Progress</span>
                      <span className="font-mono-tabular text-slate-200">
                        {c.current} / {c.target}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          completed ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400 border-t border-slate-800/80 pt-2.5">
                    <span>Reward:</span>
                    <strong className="font-mono-tabular text-amber-300">
                      +{c.rewardZeni.toLocaleString()} Zeni
                    </strong>
                    {player.raceId === 'saiyan' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <strong className="font-mono-tabular text-sky-300">
                          +{c.rewardZenkai}% Zenkai
                        </strong>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-1 flex items-center gap-2">
                  {claimed ? (
                    <div className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
                      <Check className="h-4 w-4" />
                      Reward Claimed
                    </div>
                  ) : completed ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playVictory();
                        onClaimReward(c.id, c.rewardZeni, c.rewardZenkai);
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                    >
                      <Award className="h-4 w-4" />
                      Claim Reward
                    </button>
                  ) : (
                    <>
                      <div className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-400">
                        In Progress ({c.current}/{c.target})
                      </div>
                      {onNavigateTab && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onNavigateTab(c.targetTab);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-amber-300 hover:border-amber-400/60 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                        >
                          {c.actionLabel}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

