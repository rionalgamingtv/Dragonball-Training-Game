import React, { useState } from 'react';
import { Award, Check, HeartPulse, Sparkles } from 'lucide-react';
import { getMasteryLevel } from '../data/gameData';
import { PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';

interface DailyChallengesProps {
  player: PlayerProgress;
  onClaimReward: (challengeId: string, zeniReward: number, zenkaiReward: number) => void;
  onHarvestSenzuFarm: (harvestCount: number, goldenCount: number, speedScore: number) => void;
}

export const DailyChallenges: React.FC<DailyChallengesProps> = ({
  player,
  onClaimReward,
  onHarvestSenzuFarm,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const claims = player.lastClaimDate === todayStr ? player.dailyClaims : {};
  const senzuClaimedToday = !!claims['senzu_farm'];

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
      // Speed factor determines beans harvested (e.g. 15 to 35 beans)
      const speedBonusMultiplier = Math.min(2.5, player.speed / 120);
      const beansHarvested = Math.round(18 * speedBonusMultiplier + Math.random() * 12);

      // 22% chance of finding rare golden senzu beans (1 to 2 golden beans)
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

  const totalDragonBallsHeld =
    player.dragonBallsCollected.length +
    (player.namekDragonBallsCollected?.length ?? 0) +
    (player.superDragonBallsCollected?.length ?? 0);
  const activeMasteryLv = getMasteryLevel(player.formMastery[player.activeFormId] ?? 0);

  const challenges = [
    {
      id: 'drill_master',
      title: 'Capsule Workout',
      description: 'Complete at least 3 training drills.',
      target: 3,
      current: Math.min(3, player.totalDrillsCompleted),
      rewardZeni: 1500,
      rewardZenkai: 25,
    },
    {
      id: 'heavy_lifter',
      title: 'Heavy Metal Lift',
      description: 'Lift 500 lbs or heavier in the weight lifting drill.',
      target: 500,
      current: Math.min(500, player.maxWeightLifted),
      rewardZeni: 2500,
      rewardZenkai: 35,
    },
    {
      id: 'pushup_king',
      title: 'Endurance Pushups',
      description: 'Complete a full set of 50 pushups.',
      target: 50,
      current: Math.min(50, player.maxPushups),
      rewardZeni: 1200,
      rewardZenkai: 20,
    },
    {
      id: 'core_situp_grind',
      title: 'Iron Core Situps',
      description: 'Complete at least 50 situps in the Situp conditioning drill.',
      target: 50,
      current: Math.min(50, player.maxSitups),
      rewardZeni: 1800,
      rewardZenkai: 25,
    },
    {
      id: 'reflex_blitz',
      title: 'Hyperspeed Reflexes',
      description: 'Score 25 or higher in the Speed Reflex training drill.',
      target: 25,
      current: Math.min(25, player.maxSpeedDrills),
      rewardZeni: 2200,
      rewardZenkai: 30,
    },
    {
      id: 'chamber_veteran',
      title: 'Gravity Room Grind',
      description: 'Complete at least 15 total training drills in the Dojo.',
      target: 15,
      current: Math.min(15, player.totalDrillsCompleted),
      rewardZeni: 6000,
      rewardZenkai: 45,
    },
    {
      id: 'ki_suppression_control',
      title: 'Zero Presence Control',
      description: 'Suppress your Combat Power Level all the way down to 1.',
      target: 1,
      current: player.suppressedPowerLevel === 1 ? 1 : 0,
      rewardZeni: 3500,
      rewardZenkai: 35,
    },
    {
      id: 'form_mastery_practice',
      title: 'Aura Refinement',
      description: 'Reach Form Mastery Lv. 2 or higher on your active form.',
      target: 2,
      current: Math.min(2, activeMasteryLv),
      rewardZeni: 4500,
      rewardZenkai: 40,
    },
    {
      id: 'gear_collector',
      title: 'Capsule Armory',
      description: 'Equip at least 2 Capsule Corp weighted training gear items.',
      target: 2,
      current: Math.min(2, player.ownedGearIds.length),
      rewardZeni: 4000,
      rewardZenkai: 30,
    },
    {
      id: 'saga_champion',
      title: 'Saga Challenger',
      description: 'Defeat at least 1 Saga rival in the arena.',
      target: 1,
      current: Math.min(1, player.defeatedBossIds.length),
      rewardZeni: 5000,
      rewardZenkai: 50,
    },
    {
      id: 'battle_hardened',
      title: 'Combat Veteran',
      description: 'Win at least 5 battles across Saga, Sparring, or Tournaments.',
      target: 5,
      current: Math.min(5, player.totalBattlesWon ?? 0),
      rewardZeni: 8500,
      rewardZenkai: 55,
    },
    {
      id: 'dragon_seeker',
      title: 'Dragon Radar Sweep',
      description: 'Hold at least 3 Dragon Balls across Earth, Namekian, or Super sets.',
      target: 3,
      current: Math.min(3, totalDragonBallsHeld),
      rewardZeni: 10000,
      rewardZenkai: 60,
    },
  ];

  const claimedCount =
    challenges.filter((c) => !!claims[c.id]).length + (senzuClaimedToday ? 1 : 0);

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl tracking-wide text-white">Daily Training Missions</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            <span>
              Resets daily · Complete milestones to earn bonus Zeni
              {player.raceId === 'saiyan' ? ' and Zenkai charge' : ''}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-5 text-right">
          <div>
            <p className="text-xs text-slate-400">Claimed Today</p>
            <p className="font-mono-tabular text-sm font-semibold text-emerald-300">
              {claimedCount} / {challenges.length + 1}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Date</p>
            <p className="font-mono-tabular text-sm font-semibold text-amber-300">{todayStr}</p>
          </div>
        </div>
      </div>

      {/* Special Senzu Farm Mission Card */}
      <article className="rounded-xl border border-emerald-500/60 bg-gradient-to-br from-[#0F241D] to-[#111827] p-5 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 shrink-0">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-xl text-emerald-300">Korin&rsquo;s Senzu Farm</h3>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono-tabular text-[10px] font-semibold text-emerald-300 border border-emerald-500/40">
                  SPEED HARVEST
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Utilize hyperspeed reflexes to harvest Senzu beans from Korin&rsquo;s sacred tower. Requires at least <strong className="text-amber-300">120 Speed</strong>. Chance of finding rare Golden Senzu beans!
              </p>
            </div>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-emerald-400">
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

        <div>
          {senzuClaimedToday ? (
            <div className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-300">
              <Check className="h-4 w-4" />
              Senzu Farm Harvested for Today (Resets Tomorrow)
            </div>
          ) : (
            <button
              type="button"
              disabled={!hasEnoughSpeed || harvesting}
              onClick={handleHarvestFarm}
              className={`flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-xs font-bold transition-colors whitespace-nowrap ${
                hasEnoughSpeed
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
              }`}
            >
              <HeartPulse className="h-4 w-4" />
              {harvesting ? 'Harvesting at Hyperspeed...' : hasEnoughSpeed ? 'Harvest Senzu Farm' : `Need ${120 - player.speed} More Speed`}
            </button>
          )}
        </div>
      </article>

      <div className="grid gap-4 md:grid-cols-2">
        {challenges.map((c) => {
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
                    className={`font-mono-tabular text-xs font-semibold ${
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

              <div className="mt-4 pt-1">
                {claimed ? (
                  <div className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
                    <Check className="h-4 w-4" />
                    Reward Claimed
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!completed}
                    onClick={() => {
                      soundEngine.playVictory();
                      onClaimReward(c.id, c.rewardZeni, c.rewardZenkai);
                    }}
                    className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                      completed
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                        : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Award className="h-4 w-4" />
                    {completed ? 'Claim Reward' : 'In Progress'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
