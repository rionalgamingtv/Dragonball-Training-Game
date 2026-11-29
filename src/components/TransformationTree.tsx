import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Lock, Sparkles } from 'lucide-react';
import {
  AGE_STAT_DECLINE_START,
  AGE_TRANSFORMATION_LOCK_AGE,
  KAIOKEN_MULTIPLIERS,
  applyKaiokenScaling,
  formatFormMultiplier,
  formatPowerNumber,
  getAvailableFormsForPlayer,
  getEffectiveStats,
  getMasteryLevel,
  getRaceById,
  getSaiyanClassMeta,
  getTransformationAttemptInfo,
  isKaiokenFormId,
  isSaiyanBloodlineRace,
  isSsj1FormId,
  requiresDragonBallToUnlockForm,
} from '../data/gameData';
import { ActiveTab, PlayerProgress, SaiyanForm, SaiyanFormId } from '../types/game';
import { soundEngine } from '../utils/sound';
import { QuickRouteBar } from './QuickRouteBar';

type FormFilter = 'ALL' | 'READY' | 'UNLOCKED' | 'LOCKED';

interface TransformationTreeProps {
  player: PlayerProgress;
  onUnlockForm: (formId: SaiyanFormId) => void;
  onActivateForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export const TransformationTree: React.FC<TransformationTreeProps> = ({
  player,
  onUnlockForm,
  onActivateForm,
  onSelectKaiokenMultiplier,
  onNavigateTab,
}) => {
  const [filter, setFilter] = useState<FormFilter>('ALL');

  const race = getRaceById(player.raceId);
  const raceForms = getAvailableFormsForPlayer(player);
  const unlockedRaceCount = raceForms.filter((f) => player.unlockedForms.includes(f.id)).length;
  const isSaiyanBloodline = isSaiyanBloodlineRace(player.raceId);
  const saiyanClassMeta = isSaiyanBloodline
    ? getSaiyanClassMeta(player.saiyanClass ?? 'low_class')
    : null;
  const isKaiokenCapped = isSaiyanBloodline && player.canBecomeSuperSaiyan === false;

  const effectiveStats = getEffectiveStats(player);
  const { ageVitality } = effectiveStats;

  const checkFormRequirements = (form: SaiyanForm) => {
    const meetsAge =
      form.multiplier <= 1 ||
      Boolean(player.hasGodhood || player.hasImmortality) ||
      !ageVitality.isTransformLockedByAge;
    const meetsPL = player.basePowerLevel >= form.unlockPowerLevel;
    const statReqs = form.unlockStats ?? (form.unlockStat ? [form.unlockStat] : []);
    const meetsStat = statReqs.every(
      (req) => effectiveStats[req.stat] >= req.value
    );
    const meetsBoss = form.unlockBossId
      ? player.defeatedBossIds.includes(form.unlockBossId)
      : true;
    const meetsMastery = form.unlockPriorFormMastery
      ? getMasteryLevel(player.formMastery[form.unlockPriorFormMastery.formId] ?? 0) >=
        form.unlockPriorFormMastery.level
      : true;
    const meetsGodhood = form.requiresGodhood ? Boolean(player.hasGodhood) : true;
    const requiresDragonBallWish = isKaiokenCapped && isSsj1FormId(form.id);
    const meetsDragonBallWish = !requiresDragonBallToUnlockForm(player, form);

    const allMet =
      meetsAge && meetsPL && meetsStat && meetsBoss && meetsMastery && meetsGodhood && meetsDragonBallWish;
    return {
      meetsAge,
      meetsPL,
      meetsStat,
      statReqs,
      meetsBoss,
      meetsMastery,
      meetsGodhood,
      requiresDragonBallWish,
      meetsDragonBallWish,
      allMet,
    };
  };

  const formSummaries = useMemo(() => {
    let readyCount = 0;
    let lockedCount = 0;
    const items = raceForms.map((rawForm) => {
      const isUnlocked = player.unlockedForms.includes(rawForm.id);
      const reqs = checkFormRequirements(rawForm);
      if (!isUnlocked) {
        if (reqs.allMet) readyCount += 1;
        else lockedCount += 1;
      }
      return { rawForm, isUnlocked, reqs };
    });
    return { items, readyCount, lockedCount };
  }, [raceForms, player, effectiveStats]);

  const filteredForms = formSummaries.items.filter(({ isUnlocked, reqs }) => {
    if (filter === 'READY') return !isUnlocked && reqs.allMet;
    if (filter === 'UNLOCKED') return isUnlocked;
    if (filter === 'LOCKED') return !isUnlocked && !reqs.allMet;
    return true;
  });

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-2xl tracking-wide text-white">
                {race.name} Transformation Lineage
              </h2>
              {isSaiyanBloodline && saiyanClassMeta && (
                <span
                  className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${saiyanClassMeta.borderColor} ${saiyanClassMeta.badgeBg} ${saiyanClassMeta.accentText}`}
                >
                  {saiyanClassMeta.label}
                </span>
              )}
            </div>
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

        {onNavigateTab && (
          <QuickRouteBar
            title="Unlock Requirements In:"
            onNavigate={onNavigateTab}
            routes={[
              { tab: 'DOJO', label: 'Training Dojo' },
              {
                tab: 'DRAGON_BALLS',
                label: 'Dragon Balls',
                badge:
                  player.dragonBallsCollected.length >= 7 ||
                  (player.namekDragonBallsCollected?.length ?? 0) >= 7 ||
                  (player.superDragonBallsCollected?.length ?? 0) >= 7
                    ? 'Summon'
                    : undefined,
              },
              { tab: 'BATTLES', label: 'Saga Battles' },
              { tab: 'ACHIEVEMENTS', label: 'Achievements' },
            ]}
          />
        )}
      </div>

      {ageVitality.isStatDeclining && (
        <div
          className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs ${
            ageVitality.isTransformLockedByAge
              ? 'border-rose-500/50 bg-rose-950/25 text-rose-200'
              : 'border-amber-500/40 bg-amber-950/20 text-amber-200'
          }`}
        >
          <div>
            {ageVitality.isTransformLockedByAge ? (
              <>
                <strong className="font-semibold text-rose-300">
                  Transformations Sealed After Age {AGE_TRANSFORMATION_LOCK_AGE} ({ageVitality.age} yrs):
                </strong>{' '}
                Your body has grown too old to sustain any transformations, and Strength, Ki Control, Speed, and Endurance are reduced by{' '}
                <strong className="font-mono-tabular text-white">-{ageVitality.statLossPct}%</strong>. Wish for{' '}
                <strong className="text-amber-300">Youth</strong> on the Dragon Balls to restore your prime and transform again!
              </>
            ) : (
              <>
                <strong className="font-semibold text-amber-300">
                  Aging Vitality Decline (Age {ageVitality.age} yrs):
                </strong>{' '}
                After age {AGE_STAT_DECLINE_START}, your Strength, Ki Control, Speed, and Endurance decline with age (currently{' '}
                <strong className="font-mono-tabular text-white">-{ageVitality.statLossPct}%</strong>). Transformations seal after age {AGE_TRANSFORMATION_LOCK_AGE}.
              </>
            )}
          </div>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('DRAGON_BALLS');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Wish for Youth
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {isKaiokenCapped && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/20 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-red-200">
          <div>
            <strong className="font-semibold text-red-300">Bloodline Limit — Kaioken Peak:</strong>{' '}
            This {saiyanClassMeta?.label ?? 'Saiyan'} {race.shortName} cannot awaken Super Saiyan through normal training —{' '}
            <strong className="text-white">Kaioken (scalable up to x100)</strong> is your natural ceiling.{' '}
            However, <strong className="text-amber-300">Super Saiyan (SSJ1)</strong> can be unlocked by{' '}
            <strong className="text-white">wishing on the Dragon Balls</strong> (SSJ2 and higher remain sealed).
          </div>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('DRAGON_BALLS');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Wish for SSJ1
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] p-1.5 w-fit">
        {(
          [
            { id: 'ALL', label: `All Forms (${raceForms.length})` },
            { id: 'READY', label: `Ready to Unlock (${formSummaries.readyCount})` },
            { id: 'UNLOCKED', label: `Unlocked (${unlockedRaceCount})` },
            { id: 'LOCKED', label: `Locked (${formSummaries.lockedCount})` },
          ] as Array<{ id: FormFilter; label: string }>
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

      {filteredForms.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-8 text-center text-xs text-slate-400">
          No transformations match this filter yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredForms.map(({ rawForm, isUnlocked, reqs }) => {
            const isKaioken = isKaiokenFormId(rawForm.id);
            const form = isKaioken
              ? applyKaiokenScaling(rawForm, player.kaiokenMultiplier)
              : rawForm;
            const isActive = player.activeFormId === form.id;
            const masteryXp = player.formMastery[form.id] ?? 0;
            const masteryLv = getMasteryLevel(masteryXp);
            const attempt = getTransformationAttemptInfo(player, form);

            const nextRankThresholds = [0, 80, 170, 280, 400, 400];
            const currentFloor = masteryLv === 1 ? 0 : nextRankThresholds[masteryLv - 1];
            const nextCeiling = nextRankThresholds[masteryLv];
            const masteryPct =
              masteryLv >= 5
                ? 100
                : Math.min(100, ((masteryXp - currentFloor) / (nextCeiling - currentFloor)) * 100);

            const lockedAction: { tab: ActiveTab; label: string } | null = !isUnlocked && !reqs.allMet
              ? !reqs.meetsAge
                ? { tab: 'DRAGON_BALLS', label: 'Wish for Youth' }
                : !reqs.meetsDragonBallWish || !reqs.meetsGodhood
                ? { tab: 'DRAGON_BALLS', label: 'Dragon Balls' }
                : !reqs.meetsBoss
                ? { tab: 'BATTLES', label: 'Saga Battles' }
                : { tab: 'DOJO', label: 'Train in Dojo' }
              : null;

            return (
              <article
                key={form.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  isActive
                    ? `${form.borderGlow} bg-[#162033]`
                    : isUnlocked
                    ? 'border-slate-700/80 bg-[#111827]'
                    : reqs.allMet
                    ? 'border-amber-500/60 bg-[#141D2F]'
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
                        <span>{formatFormMultiplier(form.multiplier)} Multiplier</span>
                        <span aria-hidden="true"> · </span>
                        <span>{form.kiDrainPerTurn} Ki/turn</span>
                      </p>
                    </div>

                    <span
                      className={`font-mono-tabular text-xs font-semibold whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'text-amber-300'
                          : isUnlocked
                          ? 'text-slate-300'
                          : reqs.allMet
                          ? 'text-emerald-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {isActive
                        ? 'ACTIVE'
                        : isUnlocked
                        ? `LV. ${masteryLv}`
                        : reqs.allMet
                        ? 'READY'
                        : 'LOCKED'}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-300">{form.description}</p>
                  <p className="text-xs font-medium text-slate-400">{form.perkSummary}</p>

                  {/* Requirements or Mastery */}
                  {!isUnlocked ? (
                    <div className="space-y-1.5 border-t border-slate-800/90 pt-3 text-xs">
                      {form.multiplier > 1 && !reqs.meetsAge && (
                        <div className="flex items-center justify-between">
                          <span className="text-rose-400 font-medium">
                            Age {AGE_TRANSFORMATION_LOCK_AGE} or younger (Currently {ageVitality.age} yrs — Wish for Youth)
                          </span>
                          <Lock className="h-3.5 w-3.5 text-rose-400" />
                        </div>
                      )}
                      {reqs.requiresDragonBallWish && (
                        <div className="flex items-center justify-between">
                          <span className={reqs.meetsDragonBallWish ? 'text-emerald-400' : 'text-amber-300 font-medium'}>
                            Must be unlocked by Dragon Balls (Wish for SSJ1)
                          </span>
                          {reqs.meetsDragonBallWish ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-amber-400" />
                          )}
                        </div>
                      )}
                      {form.requiresGodhood && (
                        <div className="flex items-center justify-between">
                          <span className={reqs.meetsGodhood ? 'text-emerald-400' : 'text-rose-400 font-medium'}>
                            Divine Godhood (Wish on Dragon Balls)
                          </span>
                          {reqs.meetsGodhood ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-rose-400" />
                          )}
                        </div>
                      )}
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
                        const currentStatVal = effectiveStats[statReq.stat];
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
                          <div className="flex items-center justify-between text-xs">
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
                                  className={`rounded px-1.5 py-1 font-mono-tabular text-xs font-semibold transition-colors ${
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
                          className={`text-xs font-medium ${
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
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!reqs.allMet}
                        onClick={() => onUnlockForm(form.id)}
                        className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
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
                        ) : !reqs.meetsAge ? (
                          `Sealed After Age ${AGE_TRANSFORMATION_LOCK_AGE}`
                        ) : !reqs.meetsDragonBallWish ? (
                          'Requires Dragon Ball Wish'
                        ) : (
                          'Requirements Pending'
                        )}
                      </button>
                      {lockedAction && onNavigateTab && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onNavigateTab(lockedAction.tab);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-amber-300 hover:border-amber-400/60 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                        >
                          {lockedAction.label}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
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

