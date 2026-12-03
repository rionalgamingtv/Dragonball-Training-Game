import React, { useEffect, useState } from 'react';
import { Check, Dices, Dna, Flame, Lock, Sparkles, UserCheck } from 'lucide-react';
import {
  AGE_STAT_DECLINE_START,
  AGE_TRANSFORMATION_LOCK_AGE,
  SAIYAN_CLASS_META,
  WARRIOR_RACES,
  formatFormMultiplier,
  formatPowerNumber,
  getDefaultAlignmentForRace,
  getEffectiveStats,
  getFormsForRace,
  getRaceById,
  getSaiyanTrainingModifiers,
  isSaiyanBloodlineRace,
} from '../data/gameData';
import { ActiveTab, PlayerProgress, WarriorAlignment, WarriorRaceId } from '../types/game';
import { soundEngine } from '../utils/sound';

interface RacesViewProps {
  player: PlayerProgress;
  onUpdateIdentity: (warriorName: string, raceId: WarriorRaceId, ageYears?: number) => void;
  onUpdateAlignment: (alignment: WarriorAlignment) => void;
  onCreateRandomSaiyan?: () => void;
  onOpenCharacterCreator?: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const RacesView: React.FC<RacesViewProps> = ({
  player,
  onUpdateIdentity,
  onUpdateAlignment,
  onCreateRandomSaiyan,
  onOpenCharacterCreator,
  onNavigateTab,
}) => {
  const effectiveStats = getEffectiveStats(player);
  const activeRace = getRaceById(player.raceId);
  const saiyanTraining = getSaiyanTrainingModifiers(player);

  const [nameInput, setNameInput] = useState(player.warriorName);
  const [ageInput, setAgeInput] = useState(String(effectiveStats.ageVitality.age));
  const [selectedPreviewRaceId, setSelectedPreviewRaceId] = useState<WarriorRaceId>(player.raceId);

  useEffect(() => {
    setNameInput(player.warriorName);
  }, [player.warriorName]);

  useEffect(() => {
    setAgeInput(String(effectiveStats.ageVitality.age));
  }, [effectiveStats.ageVitality.age]);

  useEffect(() => {
    setSelectedPreviewRaceId(player.raceId);
  }, [player.raceId]);

  const parsedAge = Number(ageInput);
  const ageValid = Number.isFinite(parsedAge) && parsedAge >= 1 && parsedAge <= 9999;

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playClick();
    onUpdateIdentity(
      nameInput,
      player.raceId,
      ageValid ? Math.round(parsedAge) : effectiveStats.ageVitality.age
    );
  };

  const handleResetAgeTo18 = () => {
    soundEngine.playTransform();
    setAgeInput('18');
    onUpdateIdentity(nameInput, player.raceId, 18);
  };

  const previewRace = getRaceById(selectedPreviewRaceId);
  const previewForms = getFormsForRace(selectedPreviewRaceId);
  const peakPreviewForm = previewForms[previewForms.length - 1];

  return (
    <div className="space-y-6">
      {/* Active Warrior Lineage & Identity Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Dna className="h-5 w-5 text-amber-400 shrink-0" />
              <h2 className="font-display text-2xl tracking-wide text-white">
                Warrior Race &amp; Lineage
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Inspect all {WARRIOR_RACES.length} warrior species, customize your fighter identity, and manage your biological age. Race is permanently locked once created — even with the Dragon Balls.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenCharacterCreator && (
              <button
                type="button"
                onClick={onOpenCharacterCreator}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                <UserCheck className="h-3.5 w-3.5 text-amber-300" />
                Character Creator
              </button>
            )}
            {onCreateRandomSaiyan && (
              <button
                type="button"
                onClick={onCreateRandomSaiyan}
                className="inline-flex items-center gap-1.5 rounded-lg border border-lime-500/50 bg-lime-500/15 px-3.5 py-2 text-xs font-semibold text-lime-200 hover:bg-lime-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                <Dices className="h-3.5 w-3.5 text-lime-300" />
                New Random Saiyan
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('FORMS');
              }}
              className="rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-amber-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Open Transformations
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('DOJO');
              }}
              className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Train in Dojo
            </button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Active Identity & Age Form */}
          <form
            onSubmit={handleSaveIdentity}
            className="lg:col-span-7 rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-400">
                Active Warrior Identity
              </p>
              <span className={`font-display text-sm tracking-wide ${activeRace.accentText}`}>
                {activeRace.name}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="races-warrior-name" className="block text-xs font-medium text-slate-300">
                  Warrior Name
                </label>
                <input
                  id="races-warrior-name"
                  type="text"
                  maxLength={24}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="races-warrior-age" className="block text-xs font-medium text-slate-300">
                  Biological Age (Years)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="races-warrior-age"
                    type="number"
                    min={1}
                    max={9999}
                    value={ageInput}
                    onChange={(e) => setAgeInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-tabular text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleResetAgeTo18}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
                  >
                    Reset to 18
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-300">
                  Soul Alignment (King Yemma Judgment)
                </span>
                <div className="flex items-center gap-1.5">
                  {(['GOOD', 'EVIL'] as WarriorAlignment[]).map((al) => {
                    const currentAl =
                      player.alignment ?? getDefaultAlignmentForRace(player.raceId);
                    const active = currentAl === al;
                    return (
                      <button
                        key={al}
                        type="button"
                        disabled={player.isDead}
                        onClick={() => onUpdateAlignment(al)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          active
                            ? al === 'GOOD'
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-rose-500 text-white'
                            : 'border border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {al === 'GOOD' ? 'Good (Hero)' : 'Evil (Villain)'}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                {player.hasGodhood || player.hasImmortality
                  ? 'Godhood / Immortality active — King Yemma cannot judge you or force you into HFIL.'
                  : player.isDead
                  ? 'Soul alignment is locked while dead — King Yemma judges your living deeds.'
                  : (player.alignment ?? getDefaultAlignmentForRace(player.raceId)) === 'EVIL'
                  ? 'Evil souls are sent straight to HFIL on death and cannot return without Dragon Balls.'
                  : 'Good souls are allowed into Otherworld on death (Snake Way, Training Grounds & Grand Kai).'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-slate-400">
                {player.hasGodhood || player.hasImmortality ? (
                  <span className="text-cyan-300 font-semibold">
                    {player.hasGodhood ? 'Godhood' : 'Eternal Immortality'} active ({effectiveStats.ageVitality.age} yrs) — biological aging is frozen and transformations never seal.
                  </span>
                ) : effectiveStats.ageVitality.isTransformLockedByAge ? (
                  <span className="text-rose-400 font-semibold">
                    Age {effectiveStats.ageVitality.age} exceeds {AGE_TRANSFORMATION_LOCK_AGE}: advanced forms are sealed until you reset age.
                  </span>
                ) : effectiveStats.ageVitality.isStatDeclining ? (
                  <span className="text-amber-300">
                    Age {effectiveStats.ageVitality.age} exceeds {AGE_STAT_DECLINE_START}: -{effectiveStats.ageVitality.statLossPct}% stat vitality. Reset age to restore peak stats.
                  </span>
                ) : (
                  <span>
                    Prime Vitality ({effectiveStats.ageVitality.age} yrs · 100% stat efficiency · ages +1 yr every 10 min)
                  </span>
                )}
              </p>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Save Identity &amp; Age
              </button>
            </div>
          </form>

          {/* Active Race Trait & Saiyan Class Card */}
          <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-[#070B14] p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-400">
                  Racial Trait
                </p>
                <span className={`text-xs font-semibold ${activeRace.accentText}`}>
                  {activeRace.passiveTitle}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{activeRace.passiveDescription}</p>
            </div>

            {isSaiyanBloodlineRace(player.raceId) && saiyanTraining.classMeta ? (
              <div className="border-t border-slate-800 pt-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <Flame className="h-3.5 w-3.5 text-amber-400" />
                    Saiyan Bloodline Rank
                  </span>
                  <span className={`text-xs font-bold ${saiyanTraining.classMeta.accentText}`}>
                    {saiyanTraining.classMeta.label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {saiyanTraining.classMeta.trainingPaceLabel}
                </p>
                <p className={`text-[11px] font-semibold ${player.hasLegendaryBloodline ? 'text-lime-300' : 'text-slate-400'}`}>
                  {player.hasLegendaryBloodline
                    ? "Broly's Legendary Super Saiyan Bloodline Awakened (Broly LSSJ & LSSJ Full Power unlocked in form path)"
                    : "Standard Saiyan Bloodline (Broly's Legendary Super Saiyan is bloodline-exclusive and rolls rarely on newly created Saiyan warriors)"}
                </p>
              </div>
            ) : (
              <div className="border-t border-slate-800 pt-3 text-[11px] text-slate-400">
                All {getFormsForRace(player.raceId).length} forms for {activeRace.shortName} are unlockable directly through Dojo training.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* All Warrior Races Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-xl tracking-wide text-white">
            All {WARRIOR_RACES.length} Warrior Species
          </h3>
          <p className="text-xs text-slate-400">
            Select any race below to inspect its passive trait and full transformation path (race cannot be switched after creation, even with Dragon Balls)
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {WARRIOR_RACES.map((race) => {
            const isActive = race.id === player.raceId;
            const isSelected = race.id === selectedPreviewRaceId;
            const forms = getFormsForRace(race.id);
            const peakForm = forms[forms.length - 1];
            const unlockedCount = forms.filter((f) => player.unlockedForms.includes(f.id)).length;

            return (
              <article
                key={race.id}
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedPreviewRaceId(race.id);
                }}
                className={`cursor-pointer rounded-xl border p-4 flex flex-col justify-between space-y-4 transition-colors ${
                  isActive
                    ? `${race.borderColor} ${race.badgeBg}`
                    : isSelected
                    ? 'border-slate-600 bg-[#131C2E]'
                    : 'border-slate-800 bg-[#0D1320] hover:border-slate-700'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className={`font-display text-xl tracking-wide ${race.accentText}`}>
                        {race.name}
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">{race.tagline}</p>
                    </div>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 whitespace-nowrap shrink-0">
                        <Check className="h-3.5 w-3.5" />
                        Active
                      </span>
                    )}
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-[#070B14] p-3 space-y-1">
                    <p className="text-xs font-semibold text-slate-200">{race.passiveTitle}</p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {race.passiveDescription}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs font-mono-tabular text-slate-300 pt-1">
                    <span>
                      Forms: {unlockedCount}/{forms.length}
                    </span>
                    <span>
                      Peak: <strong className={race.accentText}>{formatFormMultiplier(peakForm.multiplier)}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEngine.playClick();
                      if (isActive) {
                        onNavigateTab('FORMS');
                      } else {
                        setSelectedPreviewRaceId(race.id);
                      }
                    }}
                    className="text-xs font-semibold text-slate-300 hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0"
                  >
                    {isActive ? 'Open Form Path' : 'Inspect Form Path'}
                  </button>

                  {isActive ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 whitespace-nowrap shrink-0">
                      <Check className="h-3.5 w-3.5" />
                      Active Race
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-400 whitespace-nowrap shrink-0">
                      <Lock className="h-3 w-3 text-slate-500" />
                      Locked
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Selected Race Progression Preview */}
      <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-400 shrink-0" />
            <div>
              <h3 className={`font-display text-xl tracking-wide ${previewRace.accentText}`}>
                {previewRace.name} Transformation Path
              </h3>
              <p className="text-xs text-slate-400">
                {previewForms.length} stages · Peak multiplier {formatFormMultiplier(peakPreviewForm.multiplier)}
              </p>
            </div>
          </div>

          {previewRace.id !== player.raceId ? (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#070B14] px-3.5 py-2 text-xs font-semibold text-slate-300 whitespace-nowrap shrink-0">
              <Lock className="h-3.5 w-3.5 text-amber-400" />
              Locked as {activeRace.shortName} (Permanent)
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('FORMS');
              }}
              className="rounded-lg border border-amber-400/60 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0"
            >
              Manage Active Forms
            </button>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {previewForms.map((form, index) => {
            const isUnlocked = player.unlockedForms.includes(form.id);
            const isCurrent = player.activeFormId === form.id;
            return (
              <div
                key={form.id}
                className={`rounded-lg border p-3 space-y-1 ${
                  isCurrent
                    ? 'border-amber-400 bg-amber-500/10'
                    : isUnlocked
                    ? 'border-emerald-500/40 bg-[#070B14]'
                    : 'border-slate-800 bg-[#070B14]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-display text-sm tracking-wide truncate ${form.accentText}`}>
                    {index + 1}. {form.shortName}
                  </span>
                  <span className="font-mono-tabular text-xs font-bold text-slate-200 whitespace-nowrap shrink-0">
                    {formatFormMultiplier(form.multiplier)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  {form.unlockPowerLevel === 0
                    ? 'Starting Base Form'
                    : `Req ${formatPowerNumber(form.unlockPowerLevel)} Base PL`}
                </p>
                {form.requiresLegendaryBloodline && (
                  <p className="text-[10px] font-semibold text-lime-300">
                    Bloodline Exclusive · Random Created Saiyans Only
                  </p>
                )}
                {isSaiyanBloodlineRace(previewRace.id) && index === 0 && (
                  <p className="text-[10px] text-slate-500">
                    Saiyan Classes: {Object.values(SAIYAN_CLASS_META).map((c) => c.shortLabel).join(' · ')}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
