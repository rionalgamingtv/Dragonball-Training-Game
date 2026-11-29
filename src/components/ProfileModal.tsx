import React, { useEffect, useMemo, useState } from 'react';
import { Award, Check, Flame, Shield, Sparkles, Swords, Trophy, User, Wind, X, Zap } from 'lucide-react';
import {
  SAGA_BOSSES,
  TRAINING_GEAR,
  WARRIOR_RACES,
  Z_FIGHTERS,
  formatPowerNumber,
  getAvailableFormsForPlayer,
  getEffectivePowerLevel,
  getEffectiveStats,
  getFormById,
  getFormsForRace,
  getPlayerAge,
  getRaceById,
  getSaiyanClassMeta,
  isSaiyanBloodlineRace,
} from '../data/gameData';
import { PlayerProgress, SagaBoss, WarriorRaceId } from '../types/game';
import { ACHIEVEMENTS_LIST } from './AchievementsView';
import { soundEngine } from '../utils/sound';

interface ProfileModalProps {
  isOpen: boolean;
  player: PlayerProgress;
  onUpdateIdentity: (warriorName: string, raceId: WarriorRaceId, ageYears?: number) => void;
  onOpenUniverseRetire?: () => void;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  player,
  onUpdateIdentity,
  onOpenUniverseRetire,
  onClose,
}) => {
  const currentAge = getPlayerAge(player);
  const [draftName, setDraftName] = useState(player.warriorName);
  const [draftAge, setDraftAge] = useState(String(currentAge));
  const [draftRace, setDraftRace] = useState<WarriorRaceId>(player.raceId);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraftName(player.warriorName);
      setDraftAge(String(getPlayerAge(player)));
      setDraftRace(player.raceId);
      setSavedNotice(false);
    }
  }, [isOpen, player.warriorName, player.raceId, player.worldYear, player.birthWorldYear]);
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const effectivePL = getEffectivePowerLevel(player);
  const effectiveStats = getEffectiveStats(player);
  const { ageVitality } = effectiveStats;
  const activeRace = getRaceById(player.raceId);
  const isSaiyanBloodline = isSaiyanBloodlineRace(player.raceId);
  const saiyanClassMeta = isSaiyanBloodline
    ? getSaiyanClassMeta(player.saiyanClass ?? 'low_class')
    : null;
  const raceForms = getAvailableFormsForPlayer(player);
  const unlockedRaceFormsCount = raceForms.filter((f) => player.unlockedForms.includes(f.id)).length;
  const activeForm = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
  const selectedDraftRace = getRaceById(draftRace);

  const handleApplyIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim() || 'Kakarot';
    const parsedAge = Number(draftAge);
    const validAge =
      Number.isFinite(parsedAge) && parsedAge >= 1
        ? Math.min(9999, Math.round(parsedAge))
        : currentAge;
    soundEngine.playTransform();
    onUpdateIdentity(cleaned, draftRace, validAge);
    setDraftName(cleaned);
    setDraftAge(String(validAge));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const battleSummary = useMemo(() => {
    const allRivals: SagaBoss[] = [...SAGA_BOSSES, ...Z_FIGHTERS];
    const countsMap: Record<string, number> = { ...(player.bossDefeatCounts ?? {}) };

    // Backfill legacy saves that recorded defeatedBossIds before bossDefeatCounts existed
    for (const id of player.defeatedBossIds) {
      if (!countsMap[id] || countsMap[id] < 1) {
        countsMap[id] = 1;
      }
    }

    const defeatedEntries = allRivals
      .map((rival) => ({
        rival,
        defeats: countsMap[rival.id] ?? 0,
      }))
      .filter((entry) => entry.defeats > 0);

    // Most Challenging Rival: highest difficulty tier / power level among defeated rivals
    // (tie-breaker: fewer defeats indicates a harder-fought victory, then higher power level)
    const sortedByChallenge = [...defeatedEntries].sort((a, b) => {
      if (b.rival.difficultyTier !== a.rival.difficultyTier) {
        return b.rival.difficultyTier - a.rival.difficultyTier;
      }
      if (b.rival.powerLevel !== a.rival.powerLevel) {
        return b.rival.powerLevel - a.rival.powerLevel;
      }
      return a.defeats - b.defeats;
    });

    const mostChallenging = sortedByChallenge[0] ?? null;

    const totalWinsFromCounts = Object.values(countsMap).reduce((sum, n) => sum + n, 0);
    const totalBattlesWon = Math.max(player.totalBattlesWon ?? 0, totalWinsFromCounts);

    return {
      totalBattlesWon,
      totalDamageDealt: player.totalDamageDealt ?? 0,
      mostChallenging,
      defeatedEntries: sortedByChallenge,
    };
  }, [player.bossDefeatCounts, player.defeatedBossIds, player.totalBattlesWon, player.totalDamageDealt]);

  const unlockedTitles = useMemo(() => {
    return ACHIEVEMENTS_LIST.filter((a) => !!player.claimedAchievements?.[a.id]).map(
      (a) => a.rewardTitle
    );
  }, [player.claimedAchievements]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-700 bg-[#111827] shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#111827] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-amber-400" />
            <h2 id="profile-modal-title" className="font-display text-xl tracking-wide text-white">
              Warrior Profile
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Close Profile Modal"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Warrior Overview */}
          <section className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg tracking-wide text-white mr-1">
                    {player.warriorName}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${activeRace.badgeBg} ${activeRace.accentText} ${activeRace.borderColor}`}
                  >
                    {activeRace.name}
                  </span>
                  {isSaiyanBloodline && saiyanClassMeta && (
                    <span
                      className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${saiyanClassMeta.badgeBg} ${saiyanClassMeta.accentText} ${saiyanClassMeta.borderColor}`}
                    >
                      {saiyanClassMeta.label}
                    </span>
                  )}
                  {isSaiyanBloodline && (
                    <span
                      className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${
                        player.canBecomeSuperSaiyan === false
                          ? 'border-red-500/40 bg-red-500/10 text-red-300'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                      }`}
                    >
                      {player.canBecomeSuperSaiyan === false
                        ? 'Kaioken Peak (SSJ1 via Dragon Balls)'
                        : 'Super Saiyan Lineage'}
                    </span>
                  )}
                  {player.hasImmortality && (
                    <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                      Immortal
                    </span>
                  )}
                  {player.hasGodhood && (
                    <span className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-300">
                      Godhood (1.5x)
                    </span>
                  )}
                  {player.isGrandZeno && (
                    <span className="rounded-lg border border-fuchsia-400/60 bg-fuchsia-500/15 px-2.5 py-1 text-xs font-semibold text-fuchsia-200">
                      Grand Zeno
                    </span>
                  )}
                  {player.isGrandPriest && (
                    <span className="rounded-lg border border-cyan-400/60 bg-cyan-500/15 px-2.5 py-1 text-xs font-semibold text-cyan-200">
                      Grand Priest
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">
                  Age:{' '}
                  <strong className="font-mono-tabular text-slate-200">
                    {currentAge} yrs
                    {player.isDead
                      ? ' (Frozen · Afterlife)'
                      : ageVitality.isTransformLockedByAge
                      ? ` (-${ageVitality.statLossPct}% Stats · Forms Sealed)`
                      : ageVitality.isStatDeclining
                      ? ` (-${ageVitality.statLossPct}% Stats)`
                      : ''}
                  </strong>
                  <span aria-hidden="true"> · </span>
                  Active Form:{' '}
                  <span className={`font-semibold ${activeForm.accentText}`}>{activeForm.name}</span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {activeRace.shortName} Forms: {unlockedRaceFormsCount}/{raceForms.length}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    Gear: {player.ownedGearIds.length}/{TRAINING_GEAR.length}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    Budokai Titles: {player.tournamentsWon ?? 0} · ToP Wins: {player.topWins ?? 0} · Retired Legends: {(player.retiredWarriors ?? []).length} (+{Math.round(((player.legacyMultiplier ?? 1) - 1) * 100)}% Legacy) · Timeline: Age {player.worldYear ?? 750}
                  </span>
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-400">Combat Power Level</p>
                <p className="font-mono-tabular text-xl font-bold text-amber-400">
                  {formatPowerNumber(effectivePL)}
                </p>
              </div>
            </div>

            {/* Core Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-t border-slate-800/80 pt-3">
              <div className="flex items-center justify-between rounded-md bg-slate-900/90 px-2.5 py-1.5 text-xs">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Swords className="h-3.5 w-3.5 text-amber-400" />
                  STR
                </span>
                <span className="font-mono-tabular font-semibold text-slate-100">
                  {effectiveStats.strength.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-slate-900/90 px-2.5 py-1.5 text-xs">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Zap className="h-3.5 w-3.5 text-sky-400" />
                  KI
                </span>
                <span className="font-mono-tabular font-semibold text-slate-100">
                  {effectiveStats.kiControl.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-slate-900/90 px-2.5 py-1.5 text-xs">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Wind className="h-3.5 w-3.5 text-emerald-400" />
                  SPD
                </span>
                <span className="font-mono-tabular font-semibold text-slate-100">
                  {effectiveStats.speed.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-slate-900/90 px-2.5 py-1.5 text-xs">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Shield className="h-3.5 w-3.5 text-rose-400" />
                  END
                </span>
                <span className="font-mono-tabular font-semibold text-slate-100">
                  {effectiveStats.endurance.toLocaleString()}
                </span>
              </div>
            </div>

            {unlockedTitles.length > 0 && (
              <div className="border-t border-slate-800/80 pt-3">
                <p className="text-[11px] font-medium text-slate-400 mb-1.5">Earned Titles</p>
                <div className="flex flex-wrap gap-1.5">
                  {unlockedTitles.map((title) => (
                    <span
                      key={title}
                      className="inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300"
                    >
                      <Award className="h-3 w-3" />
                      {title}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Warrior Name, Age & Race Customization */}
          <section className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg tracking-wide text-white">
                Warrior Name, Age &amp; Race
              </h3>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  Identity Updated
                </span>
              )}
            </div>

            <form onSubmit={handleApplyIdentity} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                <div className="flex-1">
                  <label htmlFor="profile-warrior-name" className="block text-xs text-slate-400 mb-1">
                    Warrior Name
                  </label>
                  <input
                    id="profile-warrior-name"
                    type="text"
                    maxLength={24}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Enter warrior name..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div className="w-full sm:w-28">
                  <label htmlFor="profile-warrior-age" className="block text-xs text-slate-400 mb-1">
                    Age (yrs)
                  </label>
                  <input
                    id="profile-warrior-age"
                    type="number"
                    min={1}
                    max={9999}
                    value={draftAge}
                    onChange={(e) => setDraftAge(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tabular text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 h-[38px]"
                >
                  Save Profile
                </button>
              </div>

              <div>
                <p className="text-xs text-slate-400 mb-1.5">Select Race (Unlocks Race-Exclusive Transformations)</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {WARRIOR_RACES.map((r) => {
                    const selected = draftRace === r.id;
                    const count = getFormsForRace(r.id).length;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setDraftRace(r.id);
                        }}
                        className={`rounded-lg border p-2.5 text-left transition-colors ${
                          selected
                            ? `${r.borderColor} ${r.badgeBg}`
                            : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                        }`}
                      >
                        <p className={`text-xs font-bold ${selected ? r.accentText : 'text-slate-200'}`}>
                          {r.shortName}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {count} Forms · {r.passiveTitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-slate-300">
                  <strong className={selectedDraftRace.accentText}>{selectedDraftRace.name}:</strong>{' '}
                  {selectedDraftRace.passiveDescription}
                </p>
                {isSaiyanBloodlineRace(draftRace) && (
                  <p className="mt-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
                    {draftRace === player.raceId && saiyanClassMeta
                      ? `Current Bloodline: ${saiyanClassMeta.label} (${
                          player.canBecomeSuperSaiyan === false
                            ? 'Kaioken Peak — SSJ1 must be unlocked via Dragon Balls'
                            : 'Super Saiyan Lineage'
                        }) · ${saiyanClassMeta.trainingPaceLabel}. Switching to a Saiyan or Half-Breed race randomly rolls Low, Medium, or Elite Class and Super Saiyan eligibility.`
                      : 'Choosing Saiyan or Half-Breed randomly rolls Low Class (easy to train up), Medium Class (slower to train up), or Elite Class (hardest to train up)—and some warriors cap at Kaioken (x5–x100), requiring a Dragon Ball wish to unlock SSJ1.'}
                  </p>
                )}
              </div>
            </form>
          </section>

          {/* Battle History Section */}
          <section className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-400" />
                <h3 className="font-display text-lg tracking-wide text-white">Battle History</h3>
              </div>
              <span className="text-xs text-slate-400">
                Rivals Cleared: {battleSummary.defeatedEntries.length} /{' '}
                {SAGA_BOSSES.filter((b) => !b.isUndefeatable).length + Z_FIGHTERS.length}
              </span>
            </div>

            {/* 3 Primary Battle History Stats */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-1">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-emerald-400" />
                  Total Battles Won
                </p>
                <p className="font-mono-tabular text-2xl font-bold text-emerald-400">
                  {battleSummary.totalBattlesWon.toLocaleString()}
                </p>
                <p className="text-[11px] text-slate-500">Confirmed arena victories</p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-1">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-amber-400" />
                  Total Damage Dealt
                </p>
                <p className="font-mono-tabular text-2xl font-bold text-amber-400">
                  {formatPowerNumber(battleSummary.totalDamageDealt)}
                </p>
                <p className="font-mono-tabular text-[11px] text-slate-500">
                  {battleSummary.totalDamageDealt.toLocaleString()} cumulative dmg
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-1">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Swords className="h-3.5 w-3.5 text-rose-400" />
                  Most Challenging Rival
                </p>
                {battleSummary.mostChallenging ? (
                  <>
                    <p className="font-display text-lg font-bold text-rose-300 truncate">
                      {battleSummary.mostChallenging.rival.name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {battleSummary.mostChallenging.rival.difficultyLabel} ·{' '}
                      <span className="font-mono-tabular text-slate-300">
                        {battleSummary.mostChallenging.defeats}{' '}
                        {battleSummary.mostChallenging.defeats === 1 ? 'defeat' : 'defeats'}
                      </span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-display text-base font-semibold text-slate-400">None Yet</p>
                    <p className="text-[11px] text-slate-500">Defeat a rival in Saga Battles</p>
                  </>
                )}
              </div>
            </div>

            {/* Boss Defeat Counts Breakdown */}
            <div className="space-y-2 border-t border-slate-800/80 pt-3">
              <p className="text-xs font-medium text-slate-300">Boss &amp; Rival Defeat Counts</p>
              {battleSummary.defeatedEntries.length === 0 ? (
                <p className="rounded-lg border border-slate-800/80 bg-slate-900/40 px-3 py-3 text-xs text-slate-400 text-center">
                  No rivals defeated yet. Challenge Krillin, Raditz, or other fighters in Saga Battles!
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2 max-h-44 overflow-y-auto pr-1">
                  {battleSummary.defeatedEntries.map(({ rival, defeats }) => (
                    <div
                      key={rival.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-100 truncate">{rival.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{rival.difficultyLabel}</p>
                      </div>
                      <span className="font-mono-tabular font-bold text-amber-300 whitespace-nowrap shrink-0">
                        {defeats} {defeats === 1 ? 'win' : 'wins'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-800 px-5 py-3.5">
          {onOpenUniverseRetire ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
                onOpenUniverseRetire();
              }}
              className="rounded-lg border border-amber-500/50 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 transition-colors"
            >
              Universe Rankings &amp; Retire
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="rounded-lg bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
};
