import React from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Flame,
  HeartPulse,
  RefreshCw,
  Sprout,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import { formatDurationClock, formatPowerNumber } from '../data/gameData';
import {
  MAX_POTENTIAL_LEVEL,
  MAX_SENZU_GARDEN_LEVEL,
  POTENTIAL_UPGRADES,
  Z_FIGHTER_ALLIES,
  getAllyById,
  getPotentialUpgradeCost,
  getSenzuGardenConfig,
  sanitizeBounties,
  sanitizePotentialUpgrades,
  sanitizeUnlockedAllies,
} from '../data/enhancementsData';
import { AllyId, PlayerProgress, PotentialUpgradeId } from '../types/game';
import { soundEngine } from '../utils/sound';

interface DojoEnhancementsProps {
  player: PlayerProgress;
  nowMs: number;
  onUnlockOrSelectAlly: (allyId: AllyId) => void;
  onPlantOrHarvestSenzu: () => void;
  onUpgradeSenzuGarden: () => void;
  onUpgradePotential: (upgradeId: PotentialUpgradeId) => void;
  onClaimBounty: (bountyId: string) => void;
  onRefreshBounties: () => void;
}

export const DojoEnhancements: React.FC<DojoEnhancementsProps> = ({
  player,
  nowMs,
  onUnlockOrSelectAlly,
  onPlantOrHarvestSenzu,
  onUpgradeSenzuGarden,
  onUpgradePotential,
  onClaimBounty,
  onRefreshBounties,
}) => {
  const unlockedAllies = sanitizeUnlockedAllies(player.unlockedAllyIds);
  const activeAlly = getAllyById(player.activeAllyId);

  const gardenConfig = getSenzuGardenConfig(player.senzuGardenLevel);
  const nextGardenConfig =
    gardenConfig.level < MAX_SENZU_GARDEN_LEVEL
      ? getSenzuGardenConfig(gardenConfig.level + 1)
      : null;

  const readyAt = player.senzuHarvestReadyAt ?? null;
  const isPlantingActive = typeof readyAt === 'number' && readyAt > nowMs;
  const isHarvestReady = typeof readyAt === 'number' && readyAt <= nowMs;
  const remainingSec = isPlantingActive ? Math.max(1, Math.ceil((readyAt - nowMs) / 1000)) : 0;
  const growthProgressPct = isHarvestReady
    ? 100
    : isPlantingActive
    ? Math.max(
        5,
        Math.min(
          99,
          Math.round(
            ((gardenConfig.growthDurationMs - (readyAt - nowMs)) /
              Math.max(1, gardenConfig.growthDurationMs)) *
              100
          )
        )
      )
    : 0;

  const potentialLevels = sanitizePotentialUpgrades(player.potentialUpgrades);
  const bounties = sanitizeBounties(player.activeBounties, player.basePowerLevel);
  const allBountiesClaimed = bounties.every((b) => b.claimed);
  const refreshCost = allBountiesClaimed ? 0 : 1500;

  return (
    <div className="space-y-5">
      {/* Rotating Warrior Bounties */}
      <section
        id="dojo-bounties"
        className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-emerald-400 shrink-0" />
              <h3 className="font-display text-xl tracking-wide text-white">
                Warrior Bounties
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Live training and combat contracts tracked automatically as you play · Completed:{' '}
              <span className="font-mono-tabular font-semibold text-slate-200">
                {(player.bountiesCompletedCount ?? 0).toLocaleString()}
              </span>
            </p>
          </div>

          <button
            type="button"
            disabled={!allBountiesClaimed && player.zeni < refreshCost}
            onClick={() => {
              soundEngine.playClick();
              onRefreshBounties();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {allBountiesClaimed
              ? 'New Bounties (Free)'
              : `Reroll Bounties (${refreshCost.toLocaleString()} Z)`}
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {bounties.map((bounty) => {
            const pct = Math.min(100, Math.round((bounty.progress / Math.max(1, bounty.target)) * 100));
            const canClaim = !bounty.claimed && bounty.progress >= bounty.target;

            return (
              <div
                key={bounty.id}
                className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 ${
                  bounty.claimed
                    ? 'border-emerald-500/35 bg-emerald-950/15'
                    : canClaim
                    ? 'border-amber-400/60 bg-[#131C2E]'
                    : 'border-slate-800 bg-[#070B14]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-white leading-snug">{bounty.title}</h4>
                    <span
                      className={`font-mono-tabular text-[11px] font-bold whitespace-nowrap shrink-0 ${
                        bounty.claimed
                          ? 'text-emerald-300'
                          : canClaim
                          ? 'text-amber-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {bounty.progress} / {bounty.target}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{bounty.description}</p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className={`h-full transition-all duration-300 ${
                        bounty.claimed || canClaim ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-800/80 pt-2.5">
                  <p className="font-mono-tabular text-[11px] text-slate-300">
                    +{bounty.rewardZeni.toLocaleString()} Z · +{formatPowerNumber(bounty.rewardBasePL)} PL
                    {bounty.rewardSenzu > 0 ? ` · +${bounty.rewardSenzu} Senzu` : ''}
                  </p>
                  {bounty.claimed ? (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Claimed</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canClaim}
                      onClick={() => {
                        soundEngine.playVictory();
                        onClaimBounty(bounty.id);
                      }}
                      className={`w-full rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                        canClaim
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {canClaim ? 'Claim Reward' : `${pct}% Complete`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Z-Fighter Tag-Team Allies */}
      <section
        id="dojo-allies"
        className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-sky-400 shrink-0" />
              <h3 className="font-display text-xl tracking-wide text-white">
                Z-Fighter Tag-Team Allies
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Recruit iconic allies for passive Dojo synergy and call their Tag-Team Assist move every 3 turns inside Saga Battles.
            </p>
          </div>
          {activeAlly ? (
            <div className="text-xs text-right">
              <p className="font-semibold text-sky-300">
                Active Partner: {activeAlly.name}
              </p>
              <p className="text-slate-400">{activeAlly.assistName}</p>
            </div>
          ) : (
            <span className="text-xs text-slate-500">No active partner assigned</span>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {Z_FIGHTER_ALLIES.map((ally) => {
            const unlocked = unlockedAllies.includes(ally.id);
            const active = player.activeAllyId === ally.id;
            const meetsPL = player.basePowerLevel >= ally.requiredBasePL;
            const canRecruit = !unlocked && meetsPL && player.zeni >= ally.costZeni;

            return (
              <div
                key={ally.id}
                className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 ${
                  active
                    ? 'border-sky-400/70 bg-[#121D33]'
                    : 'border-slate-800 bg-[#070B14]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-400">{ally.title}</p>
                      <h4 className="text-sm font-bold text-white">{ally.name}</h4>
                    </div>
                    <span
                      className={`font-mono-tabular text-[11px] font-bold whitespace-nowrap shrink-0 ${
                        active ? 'text-sky-300' : unlocked ? 'text-emerald-300' : 'text-slate-500'
                      }`}
                    >
                      {active ? 'Active' : unlocked ? 'Recruited' : 'Locked'}
                    </span>
                  </div>
                  <p className="text-xs text-amber-300 font-medium">
                    Battle Assist: {ally.assistName}
                  </p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{ally.assistSummary}</p>
                  <p className="text-[11px] text-emerald-300">{ally.passiveSummary}</p>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    disabled={active}
                    onClick={() => {
                      soundEngine.playClick();
                      onUnlockOrSelectAlly(ally.id);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-sky-400 text-slate-950 cursor-default'
                        : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <Swords className="h-3.5 w-3.5" />
                    {active ? 'Assigned Partner' : 'Assign Partner'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canRecruit}
                    onClick={() => {
                      soundEngine.playVictory();
                      onUnlockOrSelectAlly(ally.id);
                    }}
                    className="rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:bg-slate-900 disabled:text-slate-500 disabled:border disabled:border-slate-800 transition-colors whitespace-nowrap"
                  >
                    {!meetsPL
                      ? `Req ${formatPowerNumber(ally.requiredBasePL)} PL`
                      : `Recruit (${ally.costZeni.toLocaleString()} Z)`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Korin's Senzu Greenhouse & Potential Awakening Core */}
      <div
        id="dojo-senzu-potential"
        className="scroll-mt-24 grid gap-5 lg:grid-cols-2"
      >
        {/* Senzu Greenhouse */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sprout className="h-5 w-5 text-emerald-400 shrink-0" />
                  <h3 className="font-display text-xl tracking-wide text-white">
                    Korin’s Senzu Greenhouse
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cultivate batches of Senzu Beans between battles without spending Zeni.
                </p>
              </div>
              <span className="font-mono-tabular text-xs font-bold text-emerald-300 whitespace-nowrap shrink-0">
                Lv {gardenConfig.level} / {MAX_SENZU_GARDEN_LEVEL}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
                <p className="text-slate-400">Batch Yield</p>
                <p className="font-mono-tabular font-bold text-emerald-300">
                  +{gardenConfig.beansPerHarvest} Beans
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
                <p className="text-slate-400">Growth Cycle</p>
                <p className="font-mono-tabular font-bold text-slate-100">
                  {Math.round(gardenConfig.growthDurationMs / 1000)}s
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
                <p className="text-slate-400">Your Pouch</p>
                <p className="font-mono-tabular font-bold text-amber-300">
                  {player.senzuBeans} Senzu
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  {isHarvestReady
                    ? `Harvest Ready: +${gardenConfig.beansPerHarvest} Senzu Beans`
                    : isPlantingActive
                    ? 'Cultivating Senzu Pods...'
                    : 'Greenhouse Bed Idle'}
                </span>
                <span className="font-mono-tabular text-xs text-emerald-300">
                  {isHarvestReady
                    ? '100%'
                    : isPlantingActive
                    ? formatDurationClock(remainingSec)
                    : 'Ready to Plant'}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className={`h-full transition-all duration-300 ${
                    isHarvestReady ? 'bg-emerald-400' : 'bg-emerald-600'
                  }`}
                  style={{ width: `${growthProgressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isPlantingActive}
              onClick={() => {
                soundEngine.playVictory();
                onPlantOrHarvestSenzu();
              }}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                isHarvestReady
                  ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                  : isPlantingActive
                  ? 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              <HeartPulse className="h-4 w-4" />
              {isHarvestReady
                ? `Harvest +${gardenConfig.beansPerHarvest} Senzu`
                : isPlantingActive
                ? `Growing (${formatDurationClock(remainingSec)})`
                : 'Plant Senzu Batch'}
            </button>

            {nextGardenConfig && (
              <button
                type="button"
                disabled={
                  player.zeni < nextGardenConfig.upgradeCostZeni ||
                  player.basePowerLevel < nextGardenConfig.requiredBasePL
                }
                onClick={() => {
                  soundEngine.playTransform();
                  onUpgradeSenzuGarden();
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-amber-300 hover:bg-slate-700 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
              >
                {player.basePowerLevel < nextGardenConfig.requiredBasePL
                  ? `Lv ${nextGardenConfig.level} (${formatPowerNumber(nextGardenConfig.requiredBasePL)} PL)`
                  : `Upgrade Lv ${nextGardenConfig.level} (${nextGardenConfig.upgradeCostZeni.toLocaleString()} Z)`}
              </button>
            )}
          </div>
        </section>

        {/* Potential Awakening Core */}
        <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-amber-400 shrink-0" />
                <h3 className="font-display text-xl tracking-wide text-white">
                  Potential Awakening Core
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Channel Elder Kai &amp; Whis conditioning to permanently amplify stats, Ki capacity, and combat evasion.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {POTENTIAL_UPGRADES.map((up) => {
              const lv = potentialLevels[up.id];
              const isMax = lv >= MAX_POTENTIAL_LEVEL;
              const { costZeni, requiredBasePL } = getPotentialUpgradeCost(up, lv);
              const canUpgrade =
                !isMax && player.zeni >= costZeni && player.basePowerLevel >= requiredBasePL;

              return (
                <div
                  key={up.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070B14] p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white truncate">{up.name}</p>
                      <span className="font-mono-tabular text-[11px] font-bold text-amber-300 whitespace-nowrap shrink-0">
                        Lv {lv}/{MAX_POTENTIAL_LEVEL}
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-300">{up.effectLabel}</p>
                  </div>

                  {isMax ? (
                    <span className="font-mono-tabular text-xs font-bold text-emerald-400 whitespace-nowrap shrink-0">
                      Maxed
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => {
                        soundEngine.playTransform();
                        onUpgradePotential(up.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-700 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      {player.basePowerLevel < requiredBasePL
                        ? `${formatPowerNumber(requiredBasePL)} PL`
                        : `${costZeni.toLocaleString()} Z`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
