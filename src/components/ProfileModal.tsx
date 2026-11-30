import React, { useEffect, useState } from 'react';
import { Check, Dumbbell, Shield, Sparkles, Swords, User, Wind, X, Zap } from 'lucide-react';
import {
  TRAINING_GEAR,
  WARRIOR_RACES,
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
import { PlayerProgress, WarriorRaceId } from '../types/game';
import { soundEngine } from '../utils/sound';

interface ProfileModalProps {
  isOpen: boolean;
  player: PlayerProgress;
  onUpdateIdentity: (warriorName: string, raceId: WarriorRaceId, ageYears?: number) => void;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  player,
  onUpdateIdentity,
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

  const handleResetAgeTo18 = () => {
    const cleaned = draftName.trim() || 'Kakarot';
    soundEngine.playTransform();
    setDraftAge('18');
    onUpdateIdentity(cleaned, draftRace, 18);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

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
                  <span className={`text-xs font-semibold ${activeRace.accentText}`}>
                    {activeRace.name}
                  </span>
                  {isSaiyanBloodline && saiyanClassMeta && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className={`text-xs font-semibold ${saiyanClassMeta.accentText}`}>
                        {saiyanClassMeta.label}
                      </span>
                    </>
                  )}
                  {isSaiyanBloodline && player.hasLegendaryBloodline && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-xs font-semibold text-lime-300">Legendary Bloodline</span>
                    </>
                  )}
                  {player.isGrandPriest && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-xs font-semibold text-amber-300">New Grand Priest</span>
                    </>
                  )}
                  {player.hasGodhood && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-xs font-semibold text-cyan-300">Godhood</span>
                    </>
                  )}
                  {player.hasImmortality && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-xs font-semibold text-emerald-300">Immortal</span>
                    </>
                  )}
                  {player.isDead && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-xs font-semibold text-sky-300">Otherworld Spirit</span>
                    </>
                  )}
                </div>
                <p className="text-xs text-slate-400">
                  Age:{' '}
                  <strong className="font-mono-tabular text-slate-200">
                    {currentAge} yrs
                    {player.hasGodhood || player.hasImmortality
                      ? ' (Ageless)'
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
                    Battles: {player.totalBattlesWon} · Titles: {player.tournamentsWon + player.otherworldWins + player.topWins}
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
                  type="button"
                  onClick={handleResetAgeTo18}
                  className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0 h-[38px]"
                >
                  Reset to 18
                </button>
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
                      ? `Current Bloodline: ${saiyanClassMeta.label} · ${saiyanClassMeta.trainingPaceLabel}. All Saiyan transformations unlock through Dojo training.`
                      : 'Choosing Saiyan or Half-Breed randomly rolls Low Class (fastest training), Medium Class (balanced), or Elite Class (higher starting power, slower training pace).'}
                  </p>
                )}
              </div>
            </form>
          </section>

          {/* Training & Forms Summary */}
          <section className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-amber-400" />
                <h3 className="font-display text-lg tracking-wide text-white">
                  Training &amp; Forms Summary
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                {unlockedRaceFormsCount} / {raceForms.length} {activeRace.shortName} Forms
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Drills Completed</p>
                <p className="font-mono-tabular text-lg font-bold text-amber-300 mt-0.5">
                  {player.totalDrillsCompleted.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Best Weight Lift</p>
                <p className="font-mono-tabular text-lg font-bold text-sky-300 mt-0.5">
                  {player.maxWeightLifted > 0 ? `${player.maxWeightLifted.toLocaleString()} lbs` : '0 lbs'}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Speed Afterimages</p>
                <p className="font-mono-tabular text-lg font-bold text-cyan-300 mt-0.5">
                  {player.maxSpeedDrills.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Max Pushups Set</p>
                <p className="font-mono-tabular text-base font-bold text-emerald-300 mt-0.5">
                  {player.maxPushups.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Max Situps Set</p>
                <p className="font-mono-tabular text-base font-bold text-emerald-300 mt-0.5">
                  {player.maxSitups.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                <p className="text-slate-400">Gear Owned</p>
                <p className="font-mono-tabular text-base font-bold text-white mt-0.5">
                  {player.ownedGearIds.length} / {TRAINING_GEAR.length}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-800 px-5 py-3.5">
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
