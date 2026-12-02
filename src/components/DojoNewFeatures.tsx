import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Hourglass,
  Lock,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { formatDurationClock, formatPowerNumber } from '../data/gameData';
import { WARRIOR_MILESTONES, sanitizeClaimedMilestones } from '../data/milestonesData';
import {
  MAX_EQUIPPED_TECHNIQUES,
  MAX_TECHNIQUE_RANK,
  SIGNATURE_TECHNIQUES,
  getTechniqueById,
  getTechniqueDamageMultiplier,
  getTechniqueRank,
  getTechniqueUpgradeCost,
  sanitizeEquippedTechniques,
  sanitizeLearnedTechniques,
  sanitizeTechniqueRanks,
} from '../data/techniquesData';
import { KiTechniqueId, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';

interface DojoNewFeaturesProps {
  player: PlayerProgress;
  nowMs: number;
  chamberYieldPreview: {
    powerGain: number;
    statGainEach: number;
    masteryGain: number;
    staminaCost: number;
    zeniCost: number;
  };
  onLearnTechnique: (techId: KiTechniqueId) => void;
  onUpgradeTechnique: (techId: KiTechniqueId) => void;
  onToggleEquipTechnique: (techId: KiTechniqueId) => void;
  onEnterTimeChamber: () => { summary: string };
  onClaimMilestone: (milestoneId: string) => void;
}

type MilestoneFilter = 'ALL' | 'READY' | 'CLAIMED';

export const DojoNewFeatures: React.FC<DojoNewFeaturesProps> = ({
  player,
  nowMs,
  chamberYieldPreview,
  onLearnTechnique,
  onUpgradeTechnique,
  onToggleEquipTechnique,
  onEnterTimeChamber,
  onClaimMilestone,
}) => {
  const [chamberFeedback, setChamberFeedback] = useState<string | null>(null);
  const [milestoneFilter, setMilestoneFilter] = useState<MilestoneFilter>('ALL');

  const learned = useMemo(
    () => sanitizeLearnedTechniques(player.learnedTechniques),
    [player.learnedTechniques]
  );
  const equipped = useMemo(
    () => sanitizeEquippedTechniques(player.equippedTechniques, learned),
    [player.equippedTechniques, learned]
  );
  const ranks = useMemo(
    () => sanitizeTechniqueRanks(player.techniqueRanks, learned),
    [player.techniqueRanks, learned]
  );
  const claimedIds = useMemo(
    () => new Set(sanitizeClaimedMilestones(player.claimedMilestoneIds)),
    [player.claimedMilestoneIds]
  );

  const chamberCooldownSec =
    player.timeChamberCooldownUntil && player.timeChamberCooldownUntil > nowMs
      ? Math.max(0, Math.ceil((player.timeChamberCooldownUntil - nowMs) / 1000))
      : 0;
  const chamberStreak = player.timeChamberStreak ?? 0;
  const canEnterChamber =
    chamberCooldownSec <= 0 &&
    player.stamina >= chamberYieldPreview.staminaCost &&
    player.zeni >= chamberYieldPreview.zeniCost;

  const evaluatedMilestones = useMemo(() => {
    return WARRIOR_MILESTONES.map((m) => {
      const status = m.evaluate(player);
      const claimed = claimedIds.has(m.id);
      return {
        milestone: m,
        claimed,
        readyToClaim: status.completed && !claimed,
        ...status,
      };
    });
  }, [player, claimedIds]);

  const readyMilestoneCount = evaluatedMilestones.filter((m) => m.readyToClaim).length;

  const visibleMilestones = evaluatedMilestones.filter((item) => {
    if (milestoneFilter === 'READY') return item.readyToClaim;
    if (milestoneFilter === 'CLAIMED') return item.claimed;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Hyperbolic Time Chamber (Room of Spirit & Time) */}
      <section
        id="dojo-time-chamber"
        className="scroll-mt-24 rounded-xl border border-cyan-500/35 bg-[#0D1320] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300 font-semibold">
              <Hourglass className="h-4 w-4 shrink-0" />
              <span>Kami’s Lookout · Room of Spirit &amp; Time</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-slate-300">
                10x Gravity · Endless White Void
              </span>
            </div>
            <h3 className="font-display text-2xl tracking-wide text-white">
              Hyperbolic Time Chamber
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Compress an entire year of relentless martial conditioning into a single session. Each year inside grants massive Power Level, all-stat growth, and active Form Mastery XP, while aging your warrior by 1 year (up to 2 consecutive years before a 90s chamber recovery cooldown).
            </p>
          </div>

          <button
            type="button"
            disabled={!canEnterChamber}
            onClick={() => {
              soundEngine.playTransform();
              const res = onEnterTimeChamber();
              if (res?.summary) setChamberFeedback(res.summary);
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              canEnterChamber
                ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Clock className="h-4 w-4" />
            {chamberCooldownSec > 0
              ? `Chamber Cooldown (${formatDurationClock(chamberCooldownSec)})`
              : `Train 1 Year Inside (${chamberYieldPreview.zeniCost.toLocaleString()} Z)`}
          </button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-4 text-xs">
          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
            <p className="text-slate-400">Compressed PL Gain</p>
            <p className="font-mono-tabular text-sm font-bold text-amber-300">
              +{formatPowerNumber(chamberYieldPreview.powerGain)} PL
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
            <p className="text-slate-400">All Stats &amp; Mastery</p>
            <p className="font-mono-tabular text-sm font-bold text-cyan-300">
              +{chamberYieldPreview.statGainEach} Stats · +{chamberYieldPreview.masteryGain}% XP
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
            <p className="text-slate-400">Session Cost</p>
            <p className="font-mono-tabular text-sm font-bold text-slate-100">
              {chamberYieldPreview.staminaCost} Stam · {chamberYieldPreview.zeniCost.toLocaleString()} Z
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
            <p className="text-slate-400">Chamber Visits &amp; Streak</p>
            <p className="font-mono-tabular text-sm font-bold text-emerald-300">
              {player.timeChamberVisits ?? 0} yrs · Streak {chamberStreak} / 2
            </p>
          </div>
        </div>

        {chamberFeedback && (
          <div className="flex items-center gap-2 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-medium text-cyan-100">
            <Sparkles className="h-4 w-4 text-cyan-300 shrink-0" />
            <span>{chamberFeedback}</span>
          </div>
        )}
      </section>

      {/* Signature Ki Techniques Arsenal */}
      <section
        id="dojo-techniques"
        className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl tracking-wide text-white">
              Signature Ki Techniques Arsenal
            </h3>
            <p className="text-xs text-slate-400">
              Learn iconic techniques, upgrade them to Rank 5, and equip up to {MAX_EQUIPPED_TECHNIQUES} into your Saga Battle combat loadout.
            </p>
          </div>
          <div className="text-xs font-mono-tabular text-slate-300">
            Equipped Loadout:{' '}
            <strong className="text-amber-300">
              {equipped.length} / {MAX_EQUIPPED_TECHNIQUES}
            </strong>
          </div>
        </div>

        {/* Active Battle Loadout Bar */}
        <div className="grid gap-2 sm:grid-cols-3">
          {[0, 1, 2].map((slotIdx) => {
            const techId = equipped[slotIdx];
            const tech = techId ? getTechniqueById(techId) : undefined;
            const rank = tech ? getTechniqueRank(ranks, tech.id) : 1;
            return (
              <div
                key={slotIdx}
                className="rounded-lg border border-amber-500/35 bg-[#070B14] px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                {tech ? (
                  <>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-amber-300">
                        Slot {slotIdx + 1} · Lv {rank}
                      </p>
                      <p className="text-xs font-bold text-white truncate">{tech.name}</p>
                      <p className="font-mono-tabular text-[11px] text-slate-400">
                        {tech.kiCost} Ki · {getTechniqueDamageMultiplier(tech, rank)}x Scale
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={equipped.length <= 1}
                      onClick={() => {
                        soundEngine.playClick();
                        onToggleEquipTechnique(tech.id);
                      }}
                      className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:text-white disabled:opacity-40 whitespace-nowrap shrink-0"
                    >
                      Remove
                    </button>
                  </>
                ) : (
                  <p className="text-xs text-slate-500">Empty Loadout Slot {slotIdx + 1}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Technique Catalog Grid */}
        <div className="grid gap-3 md:grid-cols-2">
          {SIGNATURE_TECHNIQUES.map((tech) => {
            const isLearned = learned.includes(tech.id);
            const isEquipped = equipped.includes(tech.id);
            const rank = getTechniqueRank(ranks, tech.id);
            const upgradeCost = getTechniqueUpgradeCost(tech, rank);
            const meetsPL = player.basePowerLevel >= tech.requiredBasePL;
            const meetsGod = !tech.requiresGodhood || player.hasGodhood;
            const canLearn = !isLearned && meetsPL && meetsGod && player.zeni >= tech.costZeni;
            const canUpgrade =
              isLearned && rank < MAX_TECHNIQUE_RANK && player.zeni >= upgradeCost;

            return (
              <div
                key={tech.id}
                className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 ${
                  isEquipped
                    ? 'border-amber-400/60 bg-[#131C2E]'
                    : 'border-slate-800 bg-[#070B14]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-400">{tech.origin}</p>
                      <h4 className="text-sm font-bold text-white">{tech.name}</h4>
                    </div>
                    <span
                      className={`font-mono-tabular text-[11px] font-bold whitespace-nowrap shrink-0 ${
                        isEquipped
                          ? 'text-amber-300'
                          : isLearned
                          ? 'text-emerald-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {isLearned ? `LV ${rank} / ${MAX_TECHNIQUE_RANK}` : `REQ ${formatPowerNumber(tech.requiredBasePL)} PL`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{tech.summary}</p>
                  <p className="font-mono-tabular text-[11px] text-sky-300">
                    {tech.kiCost} Ki · {tech.cooldownTurns}t CD ·{' '}
                    {getTechniqueDamageMultiplier(tech, isLearned ? rank : 1)}x Force
                    {tech.requiresGodhood ? ' · Requires Godhood' : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80">
                  {!isLearned ? (
                    <button
                      type="button"
                      disabled={!canLearn}
                      onClick={() => {
                        soundEngine.playVictory();
                        onLearnTechnique(tech.id);
                      }}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                        canLearn
                          ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                          : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {canLearn ? (
                        <>
                          <Zap className="h-3.5 w-3.5" />
                          Learn ({tech.costZeni.toLocaleString()} Z)
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          {!meetsGod
                            ? 'Godhood Required'
                            : !meetsPL
                            ? `Need ${formatPowerNumber(tech.requiredBasePL)} PL`
                            : `Need ${tech.costZeni.toLocaleString()} Z`}
                        </>
                      )}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={!isEquipped && equipped.length >= MAX_EQUIPPED_TECHNIQUES}
                        onClick={() => {
                          soundEngine.playClick();
                          onToggleEquipTechnique(tech.id);
                        }}
                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                          isEquipped
                            ? 'border border-amber-400/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                            : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-45'
                        }`}
                      >
                        <Swords className="h-3.5 w-3.5" />
                        {isEquipped
                          ? 'Equipped'
                          : equipped.length >= MAX_EQUIPPED_TECHNIQUES
                          ? 'Loadout Full'
                          : 'Equip'}
                      </button>

                      {rank < MAX_TECHNIQUE_RANK ? (
                        <button
                          type="button"
                          disabled={!canUpgrade}
                          onClick={() => {
                            soundEngine.playTransform();
                            onUpgradeTechnique(tech.id);
                          }}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-sky-500/45 bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-500/25 disabled:opacity-45 transition-colors whitespace-nowrap"
                        >
                          <Flame className="h-3.5 w-3.5" />
                          Rank Up ({upgradeCost.toLocaleString()} Z)
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-emerald-400 px-2 whitespace-nowrap">
                          Max Rank
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Warrior Milestones & Bounties */}
      <section
        id="dojo-milestones"
        className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-amber-400 shrink-0" />
            <div>
              <h3 className="font-display text-xl tracking-wide text-white">
                Warrior Milestones &amp; Bounties
              </h3>
              <p className="text-xs text-slate-400">
                Complete progression feats to claim Zeni, Base Power Level, and Senzu Bean rewards ({claimedIds.size}/{WARRIOR_MILESTONES.length} claimed).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#070B14] p-1">
            {(
              [
                { id: 'ALL', label: `All (${WARRIOR_MILESTONES.length})` },
                { id: 'READY', label: `Ready (${readyMilestoneCount})` },
                { id: 'CLAIMED', label: `Claimed (${claimedIds.size})` },
              ] as Array<{ id: MilestoneFilter; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMilestoneFilter(tab.id);
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  milestoneFilter === tab.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2.5 md:grid-cols-2">
          {visibleMilestones.length === 0 ? (
            <div className="md:col-span-2 rounded-lg border border-dashed border-slate-800 bg-[#070B14] px-4 py-6 text-center text-xs text-slate-400">
              No milestones match this filter yet. Keep training and conquering battles!
            </div>
          ) : (
            visibleMilestones.map(({ milestone, claimed, readyToClaim, progressLabel, progressPct }) => (
              <div
                key={milestone.id}
                className={`rounded-lg border p-3.5 flex flex-col justify-between gap-2.5 ${
                  readyToClaim
                    ? 'border-amber-400/70 bg-[#131C2E]'
                    : 'border-slate-800 bg-[#070B14]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-400">
                        {milestone.category}
                      </p>
                      <h4 className="text-sm font-bold text-white">{milestone.title}</h4>
                    </div>
                    <span
                      className={`font-mono-tabular text-[11px] font-bold whitespace-nowrap shrink-0 ${
                        claimed
                          ? 'text-emerald-400'
                          : readyToClaim
                          ? 'text-amber-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {claimed ? 'CLAIMED' : progressLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{milestone.description}</p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className={`h-full transition-all duration-300 ${
                        claimed
                          ? 'bg-emerald-500'
                          : readyToClaim
                          ? 'bg-amber-400'
                          : 'bg-sky-500'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-xs">
                  <span className="font-mono-tabular text-[11px] text-emerald-300">
                    +{formatPowerNumber(milestone.rewardBasePL)} PL · +{milestone.rewardZeni.toLocaleString()} Z · +{milestone.rewardSenzu} Senzu
                  </span>
                  {claimed ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Claimed
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!readyToClaim}
                      onClick={() => {
                        soundEngine.playVictory();
                        onClaimMilestone(milestone.id);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        readyToClaim
                          ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                          : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {readyToClaim ? 'Claim Reward' : 'In Progress'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
