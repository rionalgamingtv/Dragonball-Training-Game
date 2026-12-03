import React, { useEffect, useState } from 'react';
import { Check, Dumbbell, Lock, Shield, Sparkles, Swords, User, Wind, X, Zap } from 'lucide-react';
import {
  TRAINING_GEAR,
  WARRIOR_RACES,
  formatPowerNumber,
  getAvailableFormsForPlayer,
  getDefaultAlignmentForRace,
  getEffectivePowerLevel,
  getEffectiveStats,
  getFormById,
  getFormsForRace,
  getPlayerAge,
  getRaceById,
  getSaiyanClassMeta,
  isSaiyanBloodlineRace,
} from '../data/gameData';
import {
  DragonBallOutfitEra,
  OUTFIT_ERA_LABELS,
  formatHeightDisplay,
  formatWeightDisplay,
  getBodyTypeMeta,
  OUTFIT_STYLE_OPTIONS,
  WRISTBAND_STYLE_OPTIONS,
  BOOT_STYLE_OPTIONS,
  SAIYAN_ARMOR_STYLE_OPTIONS,
  SCOUTER_STYLE_OPTIONS,
  buildOutfitSwitchPatch,
} from '../data/characterCreationData';
import { PlayerProgress, WarriorAlignment, WarriorRaceId } from '../types/game';
import { soundEngine } from '../utils/sound';

interface ProfileModalProps {
  isOpen: boolean;
  player: PlayerProgress;
  onUpdateIdentity: (warriorName: string, raceId: WarriorRaceId, ageYears?: number) => void;
  onUpdateAlignment: (alignment: WarriorAlignment) => void;
  onUpdateClothing?: (updater: (prev: PlayerProgress) => Partial<PlayerProgress>) => void;
  onOpenCharacterCreator?: () => void;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  player,
  onUpdateIdentity,
  onUpdateAlignment,
  onUpdateClothing,
  onOpenCharacterCreator,
  onClose,
}) => {
  const currentAge = getPlayerAge(player);
  const [draftName, setDraftName] = useState(player.warriorName);
  const [draftAge, setDraftAge] = useState(String(currentAge));
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraftName(player.warriorName);
      setDraftAge(String(getPlayerAge(player)));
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

  const handleApplyIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim() || 'Kakarot';
    const parsedAge = Number(draftAge);
    const validAge =
      Number.isFinite(parsedAge) && parsedAge >= 1
        ? Math.min(9999, Math.round(parsedAge))
        : currentAge;
    soundEngine.playTransform();
    onUpdateIdentity(cleaned, player.raceId, validAge);
    setDraftName(cleaned);
    setDraftAge(String(validAge));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleResetAgeTo18 = () => {
    const cleaned = draftName.trim() || 'Kakarot';
    soundEngine.playTransform();
    setDraftAge('18');
    onUpdateIdentity(cleaned, player.raceId, 18);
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
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-700 bg-[#0D1320] shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#0D1320] px-5 py-4">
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
          <section className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-4">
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
                  {player.isOmniKing && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-xs font-semibold text-amber-300">New Omni-King</span>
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
                      <span
                        className={`text-xs font-semibold ${
                          player.yemmaVerdict === 'HFIL'
                            ? 'text-rose-300'
                            : player.yemmaVerdict === 'PENDING'
                            ? 'text-amber-300'
                            : 'text-sky-300'
                        }`}
                      >
                        {player.yemmaVerdict === 'PENDING'
                          ? 'Awaiting King Yemma'
                          : player.yemmaVerdict === 'HFIL'
                          ? 'Condemned to HFIL'
                          : 'Otherworld Spirit'}
                      </span>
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
                      ? ` (-${ageVitality.statLossPct}% Stats · Forms Sealed · +1 yr/10m)`
                      : ageVitality.isStatDeclining
                      ? ` (-${ageVitality.statLossPct}% Stats · +1 yr/10m)`
                      : ' (+1 yr / 10m)'}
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
            {/* Physical Traits & Appearance Summary */}
            <div className="space-y-2 border-t border-slate-800/80 pt-3 text-xs text-slate-300">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span>
                    {player.gender === 'FEMALE' ? 'Female' : 'Male'}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span>{getBodyTypeMeta(player.bodyType).label}</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono-tabular">
                    {formatHeightDisplay(player.heightCm)} / {formatWeightDisplay(player.weightLbs)}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="inline-flex items-center gap-1">
                    Hair
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-slate-500"
                      style={{ backgroundColor: player.hairColor ?? '#171923' }}
                    />
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="inline-flex items-center gap-1">
                    Eyes
                    <span
                      className="inline-block h-3 w-3 rounded-full border border-slate-500"
                      style={{ backgroundColor: player.eyeColor ?? '#111827' }}
                    />
                  </span>
                </div>
                {onOpenCharacterCreator && (
                  <button
                    type="button"
                    onClick={onOpenCharacterCreator}
                    className="rounded-md border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors whitespace-nowrap"
                  >
                    Open Character Creator
                  </button>
                )}
              </div>

              {/* Equipped Attire & Quick Wardrobe Switcher */}
              <div className="space-y-2 text-[11px] text-slate-400 bg-slate-900/80 rounded-md p-2.5 border border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-200">Attire:</span>
                  <span>{OUTFIT_STYLE_OPTIONS.find((o) => o.id === player.outfitStyle)?.label || 'Turtle Gi'}</span>
                  {player.wristbandStyle && player.wristbandStyle !== 'none' && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span>{WRISTBAND_STYLE_OPTIONS.find((w) => w.id === player.wristbandStyle)?.label}</span>
                    </>
                  )}
                  {player.bootStyle && player.bootStyle !== 'none' && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span>{BOOT_STYLE_OPTIONS.find((b) => b.id === player.bootStyle)?.label}</span>
                    </>
                  )}
                  {player.saiyanArmorStyle && player.saiyanArmorStyle !== 'none' && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-amber-300 font-medium">{SAIYAN_ARMOR_STYLE_OPTIONS.find((a) => a.id === player.saiyanArmorStyle)?.label}</span>
                    </>
                  )}
                  {player.scouterStyle && player.scouterStyle !== 'none' && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-sky-300 font-medium">{SCOUTER_STYLE_OPTIONS.find((s) => s.id === player.scouterStyle)?.label}</span>
                    </>
                  )}
                </div>

                {onUpdateClothing && (
                  <div className="grid sm:grid-cols-2 gap-2 pt-1.5 border-t border-slate-800/80">
                    <div>
                      <label htmlFor="profile-outfit-select" className="block text-[10px] font-semibold text-slate-400 mb-1">
                        Switch DB / DBZ / DBGT / DBS Clothing
                      </label>
                      <select
                        id="profile-outfit-select"
                        value={player.outfitStyle ?? 'turtle_gi'}
                        onChange={(e) => {
                          const opt = OUTFIT_STYLE_OPTIONS.find((o) => o.id === e.target.value);
                          if (!opt) return;
                          soundEngine.playClick();
                          onUpdateClothing((prev) => buildOutfitSwitchPatch(prev, opt, 'BOTH'));
                        }}
                        className="w-full rounded-md border border-slate-700 bg-[#070B14] px-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 focus:outline-none"
                      >
                        {(['DB', 'DBZ', 'DBGT', 'DBS'] as DragonBallOutfitEra[]).map((era) => (
                          <optgroup key={era} label={OUTFIT_ERA_LABELS[era]}>
                            {OUTFIT_STYLE_OPTIONS.filter((o) => o.era === era).map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="profile-armor-select" className="block text-[10px] font-semibold text-slate-400 mb-1">
                        Battle Armor Overlay
                      </label>
                      <select
                        id="profile-armor-select"
                        value={player.saiyanArmorStyle ?? 'none'}
                        onChange={(e) => {
                          const val = e.target.value;
                          const arm = SAIYAN_ARMOR_STYLE_OPTIONS.find((a) => a.id === val);
                          soundEngine.playClick();
                          onUpdateClothing((prev) => ({
                            saiyanArmorStyle: val,
                            saiyanArmorColor:
                              val === 'none' ? prev.saiyanArmorColor : arm?.defaultColor ?? prev.saiyanArmorColor,
                            chamberClothing: prev.chamberClothing
                              ? { ...prev.chamberClothing, armor: val !== 'none' }
                              : undefined,
                            battleClothing: prev.battleClothing
                              ? { ...prev.battleClothing, armor: val !== 'none' }
                              : undefined,
                            afterlifeClothing: prev.afterlifeClothing
                              ? { ...prev.afterlifeClothing, armor: val !== 'none' }
                              : undefined,
                          }));
                        }}
                        className="w-full rounded-md border border-slate-700 bg-[#070B14] px-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 focus:outline-none"
                      >
                        {SAIYAN_ARMOR_STYLE_OPTIONS.map((arm) => (
                          <option key={arm.id} value={arm.id}>
                            {arm.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Warrior Name, Age & Race Customization */}
          <section className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-3">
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
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <p className="text-xs text-slate-400">Warrior Race (Locked After Creation)</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300">
                    <Lock className="h-3 w-3" />
                    Cannot switch, even with Dragon Balls
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {WARRIOR_RACES.map((r) => {
                    const selected = player.raceId === r.id;
                    const count = getFormsForRace(r.id).length;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        disabled
                        className={`rounded-lg border p-2.5 text-left transition-colors ${
                          selected
                            ? `${r.borderColor} ${r.badgeBg}`
                            : 'border-slate-800/70 bg-slate-900/40 opacity-50 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <p className={`text-xs font-bold ${selected ? r.accentText : 'text-slate-200'}`}>
                            {r.shortName}
                          </p>
                          {selected ? (
                            <Check className="h-3 w-3 text-emerald-400 shrink-0" />
                          ) : (
                            <Lock className="h-3 w-3 text-slate-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {count} Forms · {r.passiveTitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-slate-300">
                  <strong className={activeRace.accentText}>{activeRace.name}:</strong>{' '}
                  {activeRace.passiveDescription}
                </p>
                {isSaiyanBloodline && saiyanClassMeta && (
                  <p className="mt-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
                    Current Bloodline: {saiyanClassMeta.label} · {saiyanClassMeta.trainingPaceLabel}. All Saiyan transformations unlock through Dojo training.
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-1.5">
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
                    ? 'Locked while dead — King Yemma judges your living soul.'
                    : (player.alignment ?? getDefaultAlignmentForRace(player.raceId)) === 'EVIL'
                    ? 'Evil souls go straight to HFIL on death and require Dragon Balls to return.'
                    : 'Good souls are allowed into Otherworld on death (Snake Way & Grand Kai Palace).'}
                </p>
              </div>
            </form>
          </section>

          {/* Training & Forms Summary */}
          <section className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-3">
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
