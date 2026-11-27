import React from 'react';
import { Check, Lock, Sparkles } from 'lucide-react';
import {
  KAIOKEN_MULTIPLIERS,
  applyKaiokenScaling,
  formatPowerNumber,
  getEffectiveStats,
  getFormsForRace,
  getMasteryLevel,
  getRaceById,
  getTransformationAttemptInfo,
  isKaiokenFormId,
} from '../data/gameData';
import { PlayerProgress, SaiyanForm, SaiyanFormId } from '../types/game';

interface TransformationTreeProps {
  player: PlayerProgress;
  onUnlockForm: (formId: SaiyanFormId) => void;
  onActivateForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
}

export const TransformationTree: React.FC<TransformationTreeProps> = ({
  player,
  onUnlockForm,
  onActivateForm,
  onSelectKaiokenMultiplier,
}) => {
  const race = getRaceById(player.raceId);
  const raceForms = getFormsForRace(player.raceId);
  const unlockedRaceCount = raceForms.filter((f) => player.unlockedForms.includes(f.id)).length;

  const effectiveStats = getEffectiveStats(player);

  const checkFormRequirements = (form: SaiyanForm) => {
    const meetsPL = player.basePowerLevel >= form.unlockPowerLevel;
    const statReqs = form.unlockStats ?? (form.unlockStat ? [form.unlockStat] : []);
    const meetsStat = statReqs.every(
      (req) => Math.max(player[req.stat], effectiveStats[req.stat]) >= req.value
    );
    const meetsBoss = form.unlockBossId
      ? player.defeatedBossIds.includes(form.unlockBossId)
      : true;
    const meetsMastery = form.unlockPriorFormMastery
      ? getMasteryLevel(player.formMastery[form.unlockPriorFormMastery.formId] ?? 0) >=
        form.unlockPriorFormMastery.level
      : true;

    const allMet = meetsPL && meetsStat && meetsBoss && meetsMastery;
    return { meetsPL, meetsStat, statReqs, meetsBoss, meetsMastery, allMet };
  };

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl tracking-wide text-white">
            {race.name} Transformation Lineage
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            <span>
              Unlocked {unlockedRaceCount} of {raceForms.length} {race.shortName} Forms
            </span>
            <span aria-hidden="true"> · </span>
            <span>{race.passiveTitle}: {race.passiveDescription}</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">Current Base Power</p>
          <p className="font-mono-tabular text-base font-bold text-amber-400">
            {formatPowerNumber(player.basePowerLevel)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {raceForms.map((rawForm) => {
          const isKaioken = isKaiokenFormId(rawForm.id);
          const form = isKaioken
            ? applyKaiokenScaling(rawForm, player.kaiokenMultiplier)
            : rawForm;
          const isUnlocked = player.unlockedForms.includes(form.id);
          const isActive = player.activeFormId === form.id;
          const masteryXp = player.formMastery[form.id] ?? 0;
          const masteryLv = getMasteryLevel(masteryXp);
          const reqs = checkFormRequirements(form);
          const attempt = getTransformationAttemptInfo(player, form);

          const nextRankThresholds = [0, 80, 170, 280, 400, 400];
          const currentFloor = masteryLv === 1 ? 0 : nextRankThresholds[masteryLv - 1];
          const nextCeiling = nextRankThresholds[masteryLv];
          const masteryPct =
            masteryLv >= 5
              ? 100
              : Math.min(100, ((masteryXp - currentFloor) / (nextCeiling - currentFloor)) * 100);

          return (
            <article
              key={form.id}
              className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                isActive
                  ? `${form.borderGlow} bg-[#162033]`
                  : isUnlocked
                  ? 'border-slate-700/80 bg-[#111827]'
                  : 'border-slate-800/80 bg-[#0D1320]'
              }`}
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className={`font-display text-xl tracking-wide ${form.accentText}`}>
                      {form.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      <span>{form.multiplier.toLocaleString()}x Multiplier</span>
                      <span aria-hidden="true"> · </span>
                      <span>{form.kiDrainPerTurn} Ki/turn</span>
                    </p>
                  </div>

                  <span className="font-mono-tabular text-xs font-semibold text-slate-300">
                    {isActive
                      ? 'ACTIVE'
                      : isUnlocked
                      ? `LV. ${masteryLv}`
                      : 'LOCKED'}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-slate-300">{form.description}</p>
                <p className="text-xs font-medium text-slate-400">{form.perkSummary}</p>

                {/* Requirements or Mastery */}
                {!isUnlocked ? (
                  <div className="space-y-1.5 border-t border-slate-800/90 pt-3 text-xs">
                    {form.unlockPowerLevel > 0 && (
                      <div className="flex items-center justify-between">
                        <span className={reqs.meetsPL ? 'text-emerald-400' : 'text-slate-400'}>
                          Base Power {formatPowerNumber(form.unlockPowerLevel)}
                        </span>
                        {reqs.meetsPL ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-slate-500" />
                        )}
                      </div>
                    )}

                    {reqs.statReqs.map((statReq) => {
                      const currentStatVal = Math.max(
                        player[statReq.stat],
                        effectiveStats[statReq.stat]
                      );
                      const met = currentStatVal >= statReq.value;
                      return (
                        <div key={statReq.stat} className="flex items-center justify-between">
                          <span className={met ? 'text-emerald-400' : 'text-slate-400'}>
                            {statReq.label} ({currentStatVal.toLocaleString()} /{' '}
                            {statReq.value.toLocaleString()})
                          </span>
                          {met ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-slate-500" />
                          )}
                        </div>
                      );
                    })}

                    {form.unlockPriorFormMastery && (
                      <div className="flex items-center justify-between">
                        <span className={reqs.meetsMastery ? 'text-emerald-400' : 'text-slate-400'}>
                          {form.unlockPriorFormMastery.label}
                        </span>
                        {reqs.meetsMastery ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-slate-500" />
                        )}
                      </div>
                    )}

                    {form.unlockBossName && (
                      <div className="flex items-center justify-between">
                        <span className={reqs.meetsBoss ? 'text-emerald-400' : 'text-slate-400'}>
                          Defeat {form.unlockBossName}
                        </span>
                        {reqs.meetsBoss ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-slate-500" />
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 border-t border-slate-800/90 pt-3">
                    <div>
                      <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                        <span>Form Mastery</span>
                        <span className="font-mono-tabular text-slate-300">
                          {masteryLv >= 5 ? 'MAX RANK' : `Rank ${masteryLv} / 5`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full transition-transform duration-200"
                          style={{
                            width: `${masteryPct}%`,
                            backgroundColor: form.auraColor,
                          }}
                        />
                      </div>
                    </div>

                    {isKaioken && (
                      <div className="rounded-lg border border-red-500/35 bg-red-950/20 p-2.5 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-red-300">
                            Kaioken Multiplier (x5 – x100)
                          </span>
                          <span className="font-mono-tabular text-red-200">
                            Active: x{player.kaiokenMultiplier}
                          </span>
                        </div>
                        <div className="grid grid-cols-5 gap-1">
                          {KAIOKEN_MULTIPLIERS.map((mult) => {
                            const selected = player.kaiokenMultiplier === mult;
                            return (
                              <button
                                key={mult}
                                type="button"
                                onClick={() => onSelectKaiokenMultiplier(mult)}
                                className={`rounded px-1.5 py-1 font-mono-tabular text-[11px] font-semibold transition-colors ${
                                  selected
                                    ? 'bg-red-500 text-white shadow-sm'
                                    : 'border border-red-900/60 bg-slate-900/80 text-slate-300 hover:border-red-400/70 hover:text-white'
                                }`}
                              >
                                x{mult}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-1 space-y-2">
                {isUnlocked ? (
                  <>
                    {!isActive && form.multiplier > 1 && (
                      <p
                        className={`text-[11px] font-medium ${
                          !attempt.meetsReqs
                            ? 'text-rose-400'
                            : attempt.successChance >= 100
                            ? 'text-emerald-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {!attempt.meetsReqs
                          ? `Requires ${attempt.missingSummary} to transform`
                          : attempt.successChance >= 100
                          ? '100% Transform Success (Mastered)'
                          : `${attempt.successChance}% Transform Success · Failure drains ${attempt.strainStaminaCost} Stamina (+6 Mastery XP)`}
                      </p>
                    )}
                    <button
                      type="button"
                      disabled={isActive || !attempt.meetsReqs}
                      onClick={() => onActivateForm(form.id)}
                      className={`w-full rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-slate-800 text-slate-400 cursor-default'
                          : !attempt.meetsReqs
                          ? 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                          : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      }`}
                    >
                      {isActive
                        ? 'Currently Transformed'
                        : !attempt.meetsReqs
                        ? `Locked (Need ${attempt.missingSummary})`
                        : `Transform into ${form.shortName}`}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={!reqs.allMet}
                    onClick={() => onUnlockForm(form.id)}
                    className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      reqs.allMet
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                        : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {reqs.allMet ? (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        Unlock {form.shortName}
                      </>
                    ) : (
                      'Requirements Pending'
                    )}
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
