import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Dices, Lock, Sparkles } from 'lucide-react';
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
} from '../data/gameData';
import { ActiveTab, PlayerProgress, SaiyanForm, SaiyanFormId } from '../types/game';
import { soundEngine } from '../utils/sound';
import { AnimatedWarriorSprite } from './AnimatedWarriorSprite';

type FormFilter = 'ALL' | 'READY' | 'UNLOCKED' | 'LOCKED';

interface TransformationTreeProps {
  player: PlayerProgress;
  onUnlockForm: (formId: SaiyanFormId) => void;
  onActivateForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onNavigateTab?: (tab: ActiveTab) => void;
  onCreateRandomSaiyan?: () => void;
}

export const TransformationTree: React.FC<TransformationTreeProps> = ({
  player,
  onUnlockForm,
  onActivateForm,
  onSelectKaiokenMultiplier,
  onNavigateTab,
  onCreateRandomSaiyan,
}) => {
  const [filter, setFilter] = useState<FormFilter>('ALL');

  const race = getRaceById(player.raceId);
  const raceForms = getAvailableFormsForPlayer(player);
  const unlockedRaceCount = raceForms.filter((f) => player.unlockedForms.includes(f.id)).length;
  const isSaiyanBloodline = isSaiyanBloodlineRace(player.raceId);
  const saiyanClassMeta = isSaiyanBloodline
    ? getSaiyanClassMeta(player.saiyanClass ?? 'low_class')
    : null;

  const effectiveStats = getEffectiveStats(player);
  const { ageVitality } = effectiveStats;
  const availableKaiokenMults = KAIOKEN_MULTIPLIERS;

  const checkFormRequirements = (form: SaiyanForm) => {
    const meetsAge = form.multiplier <= 1 || !ageVitality.isTransformLockedByAge;
    const meetsPL = player.basePowerLevel >= form.unlockPowerLevel;
    const statReqs = form.unlockStats ?? (form.unlockStat ? [form.unlockStat] : []);
    const meetsStat = statReqs.every(
      (req) => effectiveStats[req.stat] >= req.value
    );
    const meetsMastery = form.unlockPriorFormMastery
      ? getMasteryLevel(player.formMastery[form.unlockPriorFormMastery.formId] ?? 0) >=
        form.unlockPriorFormMastery.level
      : true;

    const allMet = meetsAge && meetsPL && meetsStat && meetsMastery;
    return {
      meetsAge,
      meetsPL,
      meetsStat,
      statReqs,
      meetsMastery,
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
      <div className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-2xl tracking-wide text-white">
                {race.name} Transformation Lineage
              </h2>
              {isSaiyanBloodline && saiyanClassMeta && (
                <span className={`text-xs font-semibold ${saiyanClassMeta.accentText}`}>
                  {saiyanClassMeta.label}
                </span>
              )}
              {isSaiyanBloodline && player.hasLegendaryBloodline && (
                <span className="text-xs font-semibold text-lime-300">
                  · Broly&apos;s Legendary SSJ Bloodline
                </span>
              )}
              {(player.hasGodhood || player.hasImmortality) && (
                <span className="text-xs font-semibold text-cyan-300">
                  · {player.hasGodhood ? 'Godhood (Ageless)' : 'Immortal (Ageless)'}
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
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
            <span className="text-xs font-medium text-slate-400 mr-1">Quick Actions:</span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('DOJO');
              }}
              className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Train in Dojo
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('RACES');
              }}
              className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Switch Race &amp; Age
            </button>
          </div>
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
                <strong className="font-mono-tabular text-white">-{ageVitality.statLossPct}%</strong>. Adjust or reset your age in{' '}
                <strong className="text-amber-300">Races</strong> to restore your prime and transform again!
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
                onNavigateTab('RACES');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Adjust Age in Races
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {isSaiyanBloodline && !player.canAccessSuperSaiyan && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-200">
          <div>
            <strong className="font-semibold text-amber-300">Kaioken Locked (Super Saiyan Potential Locked):</strong>{' '}
            This warrior&apos;s lineage cannot naturally awaken Super Saiyan. You are locked to Kaioken (up to x20) and must gather the Dragon Balls to wish for the <strong className="text-white">&apos;Unlock Super Saiyan Awakening&apos;</strong> potential!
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
              Go to Dragon Balls
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0D1320] p-1.5 w-fit">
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
        <div className="rounded-xl border border-slate-800 bg-[#0D1320] p-8 text-center text-xs text-slate-400">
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
                ? { tab: 'RACES', label: 'Adjust Age' }
                : { tab: 'DOJO', label: 'Train in Dojo' }
              : null;

            return (
              <article
                key={form.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  isActive
                    ? `${form.borderGlow} bg-[#131C2E]`
                    : isUnlocked
                    ? 'border-slate-700/80 bg-[#0D1320]'
                    : reqs.allMet
                    ? 'border-amber-500/60 bg-[#131C2E]'
                    : 'border-slate-800/80 bg-[#070B14]'
                }`}
              >
                <div className="space-y-3">
                  {/* Header with Visual Transformation Preview */}
                  <div className="flex items-start gap-3">
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-[#070B14] p-1">
                      <AnimatedWarriorSprite
                        player={player}
                        form={form}
                        pose={isActive ? 'TRANSFORMING' : 'IDLE'}
                        compact
                      />
                    </div>
                    <div className="min-w-0 flex-1 flex items-start justify-between gap-2">
                      <div className="min-w-0">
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
                  </div>

                  <p className="text-xs leading-relaxed text-slate-300">{form.description}</p>
                  <p className="text-xs font-medium text-slate-400">{form.perkSummary}</p>

                  {/* Requirements or Mastery */}
                  {!isUnlocked ? (
                    <div className="space-y-1.5 border-t border-slate-800/90 pt-3 text-xs">
                      {form.multiplier > 1 && !reqs.meetsAge && (
                        <div className="flex items-center justify-between">
                          <span className="text-rose-400 font-medium">
                            Age {AGE_TRANSFORMATION_LOCK_AGE} or younger (Currently {ageVitality.age} yrs — Adjust Age in Races)
                          </span>
                          <Lock className="h-3.5 w-3.5 text-rose-400" />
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
                              Kaioken Multiplier (x5 – x20)
                            </span>
                            <span className="font-mono-tabular text-red-200">
                              Active: x{player.kaiokenMultiplier}
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {availableKaiokenMults.map((mult) => {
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

      {isSaiyanBloodline && !player.hasLegendaryBloodline && (
        <div className="rounded-xl border border-lime-500/30 bg-[#101A17] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-bold text-lime-300">
              Bloodline Exclusive: Broly&apos;s Legendary Super Saiyan (125x &amp; 650,000x)
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              This Saiyan warrior carries a Standard Bloodline, so Broly&apos;s Legendary Super Saiyan forms are not in their lineage. Newly created random Saiyan warriors have a rare chance to be born with this exclusive bloodline.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onCreateRandomSaiyan && (
              <button
                type="button"
                onClick={onCreateRandomSaiyan}
                className="inline-flex items-center gap-1.5 rounded-lg border border-lime-500/50 bg-lime-500/15 px-3.5 py-2 text-xs font-semibold text-lime-200 hover:bg-lime-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                <Dices className="h-3.5 w-3.5 text-lime-300" />
                Create Random Saiyan
              </button>
            )}
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateTab('RACES');
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Open Races
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

