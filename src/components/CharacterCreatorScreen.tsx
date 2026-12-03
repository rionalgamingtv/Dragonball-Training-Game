import React, { useState } from 'react';
import { ArrowLeft, Check, Dices, Lock, Play, Sparkles, UserCheck } from 'lucide-react';
import {
  BODY_TYPE_OPTIONS,
  CharacterDraft,
  DragonBallOutfitEra,
  EYE_COLOR_PRESETS,
  HAIR_COLOR_PRESETS,
  HEIGHT_MAX_CM,
  HEIGHT_MIN_CM,
  WEIGHT_MAX_LBS,
  WEIGHT_MIN_LBS,
  OUTFIT_STYLE_OPTIONS,
  WRISTBAND_STYLE_OPTIONS,
  BOOT_STYLE_OPTIONS,
  SAIYAN_ARMOR_STYLE_OPTIONS,
  SCOUTER_STYLE_OPTIONS,
  SCOUTER_COLOR_PRESETS,
  clampHeightCm,
  clampWeightLbs,
  formatHeightDisplay,
  formatWeightDisplay,
  isValidHexColor,
  resolveCharacterName,
  rollRandomCharacterDraft,
} from '../data/characterCreationData';
import {
  WARRIOR_RACES,
  getDefaultAlignmentForRace,
  getFormsForRace,
  getPlayerAge,
  getRaceById,
} from '../data/gameData';
import {
  PlayerProgress,
  WarriorAlignment,
  WarriorBodyType,
  WarriorGender,
  WarriorNameMode,
  WarriorRaceId,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { WarriorAppearancePreview } from './WarriorAppearancePreview';

interface CharacterCreatorScreenProps {
  player: PlayerProgress;
  hasExistingSave: boolean;
  onCreateNewWarrior: (draft: CharacterDraft) => void;
  onApplyToExistingWarrior: (draft: CharacterDraft) => void;
  onCancel: () => void;
}

export const CharacterCreatorScreen: React.FC<CharacterCreatorScreenProps> = ({
  player,
  hasExistingSave,
  onCreateNewWarrior,
  onApplyToExistingWarrior,
  onCancel,
}) => {
  const [draft, setDraft] = useState<CharacterDraft>(() => ({
    nameMode: player.nameMode ?? 'CUSTOM',
    firstName: player.firstName ?? 'Son',
    lastName: player.lastName ?? 'Goku',
    customName: player.customName ?? player.warriorName ?? 'Kakarot',
    gender: player.gender ?? 'MALE',
    ageYears: getPlayerAge(player),
    bodyType: player.bodyType ?? 'MEDIUM',
    heightCm: clampHeightCm(player.heightCm ?? 175),
    weightLbs: clampWeightLbs(player.weightLbs ?? 158),
    hairColor: isValidHexColor(player.hairColor) ? player.hairColor : '#171923',
    eyeColor: isValidHexColor(player.eyeColor) ? player.eyeColor : '#111827',
    outfitStyle: player.outfitStyle ?? 'turtle_gi',
    outfitPrimaryColor: isValidHexColor(player.outfitPrimaryColor) ? player.outfitPrimaryColor : '#EA580C',
    outfitSecondaryColor: isValidHexColor(player.outfitSecondaryColor) ? player.outfitSecondaryColor : '#1D4ED8',
    wristbandStyle: player.wristbandStyle ?? 'turtle_bands',
    wristbandColor: isValidHexColor(player.wristbandColor) ? player.wristbandColor : '#1D4ED8',
    bootStyle: player.bootStyle ?? 'martial_boots',
    bootColor: isValidHexColor(player.bootColor) ? player.bootColor : '#1E293B',
    saiyanArmorStyle: player.saiyanArmorStyle ?? 'armor_classic',
    saiyanArmorColor: isValidHexColor(player.saiyanArmorColor) ? player.saiyanArmorColor : '#F8FAFC',
    scouterStyle: player.scouterStyle ?? 'scouter_classic',
    scouterColor: isValidHexColor(player.scouterColor) ? player.scouterColor : '#EF4444',
    raceId: player.raceId,
    alignment: player.alignment ?? getDefaultAlignmentForRace(player.raceId),
  }));

  const [ageText, setAgeText] = useState<string>(() => String(getPlayerAge(player)));
  const [outfitEra, setOutfitEra] = useState<'ALL' | DragonBallOutfitEra>('ALL');

  const resolvedName = resolveCharacterName({
    nameMode: draft.nameMode,
    firstName: draft.firstName,
    lastName: draft.lastName,
    customName: draft.customName,
  });
  const selectedRace = getRaceById(draft.raceId);
  const isSaiyanOrHalf = draft.raceId === 'saiyan' || draft.raceId === 'half_saiyan';

  const handleGenderChange = (nextGender: WarriorGender) => {
    soundEngine.playClick();
    const bodyOpt =
      BODY_TYPE_OPTIONS.find((b) => b.id === draft.bodyType) ?? BODY_TYPE_OPTIONS[1];
    setDraft((prev) => ({
      ...prev,
      gender: nextGender,
      heightCm: bodyOpt.defaultHeightCm[nextGender],
      weightLbs: bodyOpt.defaultWeightLbs[nextGender],
    }));
  };

  const handleBodyTypeChange = (nextBody: WarriorBodyType) => {
    soundEngine.playClick();
    const bodyOpt =
      BODY_TYPE_OPTIONS.find((b) => b.id === nextBody) ?? BODY_TYPE_OPTIONS[1];
    setDraft((prev) => ({
      ...prev,
      bodyType: nextBody,
      heightCm: bodyOpt.defaultHeightCm[prev.gender],
      weightLbs: bodyOpt.defaultWeightLbs[prev.gender],
    }));
  };

  const handleRaceChange = (nextRaceId: WarriorRaceId) => {
    soundEngine.playClick();
    setDraft((prev) => ({
      ...prev,
      raceId: nextRaceId,
      alignment: getDefaultAlignmentForRace(nextRaceId),
    }));
  };

  const handleRandomizeAll = () => {
    soundEngine.playTransform();
    const rolled = rollRandomCharacterDraft();
    setDraft(rolled);
    setAgeText(String(rolled.ageYears));
  };

  const handleAgeInputChange = (raw: string) => {
    setAgeText(raw);
    const parsed = Number(raw);
    if (raw.trim() !== '' && Number.isFinite(parsed) && parsed >= 1) {
      setDraft((prev) => ({
        ...prev,
        ageYears: Math.min(9999, Math.round(parsed)),
      }));
    }
  };

  const handleAgeBlur = () => {
    const parsed = Number(ageText);
    if (ageText.trim() === '' || !Number.isFinite(parsed) || parsed < 1) {
      setAgeText(String(draft.ageYears));
    } else {
      const clamped = Math.min(9999, Math.round(parsed));
      setAgeText(String(clamped));
      setDraft((prev) => ({ ...prev, ageYears: clamped }));
    }
  };

  const sanitizedDraft: CharacterDraft = {
    ...draft,
    firstName: draft.firstName.trim() || 'Son',
    lastName: draft.lastName.trim() || 'Goku',
    customName: draft.customName.trim() || 'Kakarot',
    heightCm: clampHeightCm(draft.heightCm),
    weightLbs: clampWeightLbs(draft.weightLbs),
  };

  return (
    <main id="main-workspace" className="flex-1 mx-auto w-full max-w-6xl px-3 sm:px-6 py-4 sm:py-8 space-y-4 sm:space-y-6">
      {/* Screen Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-slate-800 pb-4 sm:pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onCancel();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Menu
          </button>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Character Creation &amp; Gear
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Customize name, physique, attire, wristbands, boots, Saiyan battle armor, and tech scouters before entering battle.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRandomizeAll}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0D1320] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-amber-400/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Dices className="h-4 w-4 text-amber-400" />
          Randomize Warrior
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left 7 Columns: Structured Character Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Name Mode */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl tracking-wide text-white">
                01. Warrior Name
              </h2>
              <div className="flex items-center gap-1 rounded-lg bg-[#070B14] p-1 border border-slate-800">
                {(
                  [
                    { id: 'FIRST_LAST', label: 'First & Last Name' },
                    { id: 'CUSTOM', label: 'Custom Name' },
                  ] as Array<{ id: WarriorNameMode; label: string }>
                ).map((mode) => {
                  const active = draft.nameMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setDraft((prev) => ({ ...prev, nameMode: mode.id }));
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {draft.nameMode === 'FIRST_LAST' ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="cc-first-name" className="block text-xs font-semibold text-slate-300">
                    First Name
                  </label>
                  <input
                    id="cc-first-name"
                    type="text"
                    maxLength={14}
                    value={draft.firstName}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, firstName: e.target.value }))
                    }
                    placeholder="e.g. Son"
                    className="w-full rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cc-last-name" className="block text-xs font-semibold text-slate-300">
                    Last Name
                  </label>
                  <input
                    id="cc-last-name"
                    type="text"
                    maxLength={14}
                    value={draft.lastName}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, lastName: e.target.value }))
                    }
                    placeholder="e.g. Gohan"
                    className="w-full rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label htmlFor="cc-custom-name" className="block text-xs font-semibold text-slate-300">
                  Custom Warrior Name
                </label>
                <input
                  id="cc-custom-name"
                  type="text"
                  maxLength={24}
                  value={draft.customName}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, customName: e.target.value }))
                  }
                  placeholder="Enter any custom warrior name..."
                  className="w-full rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
            )}

            <p className="text-xs text-slate-400">
              Display Name: <strong className="text-amber-300">{resolvedName}</strong>
            </p>
          </section>

          {/* 2. Gender & Age */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
            <h2 className="font-display text-xl tracking-wide text-white">
              02. Gender &amp; Age
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-300">
                  Gender
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'MALE', label: 'Male' },
                      { id: 'FEMALE', label: 'Female' },
                    ] as Array<{ id: WarriorGender; label: string }>
                  ).map((g) => {
                    const active = draft.gender === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleGenderChange(g.id)}
                        className={`rounded-lg border px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                          active
                            ? 'border-amber-400 bg-amber-500 text-slate-950'
                            : 'border-slate-700 bg-[#070B14] text-slate-200 hover:border-slate-500'
                        }`}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="cc-age" className="block text-xs font-semibold text-slate-300">
                  Biological Age (Years)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="cc-age"
                    type="number"
                    min={1}
                    max={9999}
                    value={ageText}
                    onChange={(e) => handleAgeInputChange(e.target.value)}
                    onBlur={handleAgeBlur}
                    className="w-28 rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 font-mono tabular-nums text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {[12, 18, 25, 40].map((presetAge) => (
                      <button
                        key={presetAge}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setAgeText(String(presetAge));
                          setDraft((prev) => ({ ...prev, ageYears: presetAge }));
                        }}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-mono tabular-nums font-semibold transition-colors ${
                          draft.ageYears === presetAge
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : 'border-slate-700 bg-[#070B14] text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {presetAge}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Body Type, Height & Weight */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
            <h2 className="font-display text-xl tracking-wide text-white">
              03. Body Type, Height &amp; Weight
            </h2>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-300">
                Body Size
              </span>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {BODY_TYPE_OPTIONS.map((bt) => {
                  const active = draft.bodyType === bt.id;
                  return (
                    <button
                      key={bt.id}
                      type="button"
                      onClick={() => handleBodyTypeChange(bt.id)}
                      className={`rounded-lg border p-3 text-left transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/15'
                          : 'border-slate-800 bg-[#070B14] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-bold ${active ? 'text-amber-300' : 'text-white'}`}>
                          {bt.label}
                        </span>
                        {active && <Check className="h-3.5 w-3.5 text-amber-400 shrink-0" />}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400 leading-snug">
                        {bt.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 pt-1">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor="cc-height-slider" className="font-semibold text-slate-300">
                    Height
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-amber-300">
                    {formatHeightDisplay(draft.heightCm)}
                  </span>
                </div>
                <input
                  id="cc-height-slider"
                  type="range"
                  min={HEIGHT_MIN_CM}
                  max={HEIGHT_MAX_CM}
                  value={draft.heightCm}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      heightCm: clampHeightCm(Number(e.target.value)),
                    }))
                  }
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor="cc-weight-slider" className="font-semibold text-slate-300">
                    Weight
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-amber-300">
                    {formatWeightDisplay(draft.weightLbs)}
                  </span>
                </div>
                <input
                  id="cc-weight-slider"
                  type="range"
                  min={WEIGHT_MIN_LBS}
                  max={WEIGHT_MAX_LBS}
                  value={draft.weightLbs}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      weightLbs: clampWeightLbs(Number(e.target.value)),
                    }))
                  }
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>
          </section>

          {/* 04. Hair, Eyes & Outfit Attire */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
            <h2 className="font-display text-xl tracking-wide text-white">
              04. Hair, Eyes &amp; Outfit Attire
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              {/* Hair Color */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-300">Hair Color</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {HAIR_COLOR_PRESETS.map((swatch) => {
                    const selected = draft.hairColor.toLowerCase() === swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        title={swatch.name}
                        onClick={() => {
                          soundEngine.playClick();
                          setDraft((prev) => ({ ...prev, hairColor: swatch.hex }));
                        }}
                        className={`h-7 w-7 rounded-lg border-2 transition-transform ${
                          selected ? 'border-amber-400 scale-110' : 'border-slate-700 hover:border-slate-400'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Eye Color */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-300">Eye Color</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {EYE_COLOR_PRESETS.map((swatch) => {
                    const selected = draft.eyeColor.toLowerCase() === swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        title={swatch.name}
                        onClick={() => {
                          soundEngine.playClick();
                          setDraft((prev) => ({ ...prev, eyeColor: swatch.hex }));
                        }}
                        className={`h-7 w-7 rounded-lg border-2 transition-transform ${
                          selected ? 'border-amber-400 scale-110' : 'border-slate-700 hover:border-slate-400'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Outfit Style Selection */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="block text-xs font-semibold text-slate-300">
                  Body Outfit / Gi Style ({OUTFIT_STYLE_OPTIONS.length} Series Outfits)
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'ALL', label: `All (${OUTFIT_STYLE_OPTIONS.length})` },
                      { id: 'DB', label: 'DB' },
                      { id: 'DBZ', label: 'DBZ' },
                      { id: 'DBGT', label: 'DBGT' },
                      { id: 'DBS', label: 'DB Super' },
                    ] as Array<{ id: 'ALL' | DragonBallOutfitEra; label: string }>
                  ).map((tab) => {
                    const active = outfitEra === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setOutfitEra(tab.id);
                        }}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-amber-500 text-slate-950'
                            : 'border border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 max-h-72 overflow-y-auto pr-1">
                {OUTFIT_STYLE_OPTIONS.filter(
                  (outfit) => outfitEra === 'ALL' || outfit.era === outfitEra
                ).map((outfit) => {
                  const active = draft.outfitStyle === outfit.id;
                  return (
                    <button
                      key={outfit.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setDraft((prev) => ({
                          ...prev,
                          outfitStyle: outfit.id,
                          outfitPrimaryColor: outfit.defaultPrimary,
                          outfitSecondaryColor: outfit.defaultSecondary,
                          saiyanArmorStyle: outfit.armorStyle ?? 'none',
                          saiyanArmorColor: outfit.armorColor ?? prev.saiyanArmorColor,
                          wristbandStyle: outfit.wristbandStyle ?? 'none',
                          wristbandColor: outfit.wristbandColor ?? prev.wristbandColor,
                          bootStyle: outfit.bootStyle ?? 'martial_boots',
                          bootColor: outfit.bootColor ?? prev.bootColor,
                        }));
                      }}
                      className={`rounded-lg border p-2.5 text-left transition-colors ${
                        active ? 'border-amber-400 bg-amber-500/15' : 'border-slate-800 bg-[#070B14] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <span
                            className="h-2.5 w-2.5 rounded-sm border border-white/30 shrink-0"
                            style={{ backgroundColor: outfit.defaultPrimary }}
                          />
                          <span className={`text-xs font-bold truncate ${active ? 'text-amber-300' : 'text-white'}`}>
                            {outfit.label}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          <span className="text-[10px] font-bold text-slate-400">{outfit.era}</span>
                          {active && <Check className="h-3.5 w-3.5 text-amber-400" />}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{outfit.subtitle}</p>
                    </button>
                  );
                })}
              </div>

              {/* Outfit Color Customizers */}
              <div className="grid gap-4 sm:grid-cols-2 pt-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-semibold">Primary Outfit Color</span>
                    <input
                      type="color"
                      aria-label="Primary outfit color"
                      value={draft.outfitPrimaryColor}
                      onChange={(e) => setDraft((prev) => ({ ...prev, outfitPrimaryColor: e.target.value }))}
                      className="h-6 w-10 cursor-pointer bg-transparent border border-slate-700 rounded"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-semibold">Secondary / Trim Color</span>
                    <input
                      type="color"
                      aria-label="Secondary outfit color"
                      value={draft.outfitSecondaryColor}
                      onChange={(e) => setDraft((prev) => ({ ...prev, outfitSecondaryColor: e.target.value }))}
                      className="h-6 w-10 cursor-pointer bg-transparent border border-slate-700 rounded"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 05. Wristbands & Boots */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
            <h2 className="font-display text-xl tracking-wide text-white">
              05. Wristbands &amp; Boots
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Wristbands */}
              <div className="space-y-2">
                <label htmlFor="cc-wristband-style" className="block text-xs font-semibold text-slate-300">
                  Wristbands for Wrists
                </label>
                <select
                  id="cc-wristband-style"
                  value={draft.wristbandStyle}
                  onChange={(e) => {
                    soundEngine.playClick();
                    const val = e.target.value;
                    const opt = WRISTBAND_STYLE_OPTIONS.find((o) => o.id === val);
                    setDraft((prev) => ({
                      ...prev,
                      wristbandStyle: val,
                      wristbandColor: opt ? opt.defaultColor : prev.wristbandColor,
                    }));
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                >
                  {WRISTBAND_STYLE_OPTIONS.map((wb) => (
                    <option key={wb.id} value={wb.id}>
                      {wb.label}
                    </option>
                  ))}
                </select>
                {draft.wristbandStyle !== 'none' && (
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">Wristband Color</span>
                    <input
                      type="color"
                      aria-label="Wristband color"
                      value={draft.wristbandColor}
                      onChange={(e) => setDraft((prev) => ({ ...prev, wristbandColor: e.target.value }))}
                      className="h-6 w-10 cursor-pointer bg-transparent border border-slate-700 rounded"
                    />
                  </div>
                )}
              </div>

              {/* Boots */}
              <div className="space-y-2">
                <label htmlFor="cc-boot-style" className="block text-xs font-semibold text-slate-300">
                  Boots for Feet
                </label>
                <select
                  id="cc-boot-style"
                  value={draft.bootStyle}
                  onChange={(e) => {
                    soundEngine.playClick();
                    const val = e.target.value;
                    const opt = BOOT_STYLE_OPTIONS.find((o) => o.id === val);
                    setDraft((prev) => ({
                      ...prev,
                      bootStyle: val,
                      bootColor: opt ? opt.defaultColor : prev.bootColor,
                    }));
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                >
                  {BOOT_STYLE_OPTIONS.map((bo) => (
                    <option key={bo.id} value={bo.id}>
                      {bo.label}
                    </option>
                  ))}
                </select>
                {draft.bootStyle !== 'none' && (
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">Boot Color</span>
                    <input
                      type="color"
                      aria-label="Boot color"
                      value={draft.bootColor}
                      onChange={(e) => setDraft((prev) => ({ ...prev, bootColor: e.target.value }))}
                      className="h-6 w-10 cursor-pointer bg-transparent border border-slate-700 rounded"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 06. Saiyan Armor & Scouters */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl tracking-wide text-white">
                06. Saiyan Armor &amp; Scouters
              </h2>
              {isSaiyanOrHalf && (
                <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                  Saiyan &amp; Half-Breed Special Gear
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Equip iconic Saiyan battle armor and tactical HUD scouters over the eyes. Available to all warriors!
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Saiyan Armor */}
              <div className="space-y-2">
                <label htmlFor="cc-armor-style" className="block text-xs font-semibold text-slate-300">
                  Saiyan Battle Armor
                </label>
                <select
                  id="cc-armor-style"
                  value={draft.saiyanArmorStyle}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setDraft((prev) => ({ ...prev, saiyanArmorStyle: e.target.value }));
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                >
                  {SAIYAN_ARMOR_STYLE_OPTIONS.map((ar) => (
                    <option key={ar.id} value={ar.id}>
                      {ar.label}
                    </option>
                  ))}
                </select>
                {draft.saiyanArmorStyle !== 'none' && (
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">Armor Color</span>
                    <input
                      type="color"
                      aria-label="Saiyan armor color"
                      value={draft.saiyanArmorColor}
                      onChange={(e) => setDraft((prev) => ({ ...prev, saiyanArmorColor: e.target.value }))}
                      className="h-6 w-10 cursor-pointer bg-transparent border border-slate-700 rounded"
                    />
                  </div>
                )}
              </div>

              {/* Scouter */}
              <div className="space-y-2">
                <label htmlFor="cc-scouter-style" className="block text-xs font-semibold text-slate-300">
                  Tech Scouter Eyewear
                </label>
                <select
                  id="cc-scouter-style"
                  value={draft.scouterStyle}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setDraft((prev) => ({ ...prev, scouterStyle: e.target.value }));
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                >
                  {SCOUTER_STYLE_OPTIONS.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.label}
                    </option>
                  ))}
                </select>
                {draft.scouterStyle !== 'none' && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Scouter Lens Color</span>
                      <input
                        type="color"
                        aria-label="Scouter lens color"
                        value={draft.scouterColor}
                        onChange={(e) => setDraft((prev) => ({ ...prev, scouterColor: e.target.value }))}
                        className="h-6 w-10 cursor-pointer bg-transparent border border-slate-700 rounded"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {SCOUTER_COLOR_PRESETS.map((scCol) => (
                        <button
                          key={scCol.hex}
                          type="button"
                          onClick={() => setDraft((prev) => ({ ...prev, scouterColor: scCol.hex }))}
                          className="rounded px-2 py-0.5 text-[10px] font-semibold text-white border border-slate-700"
                          style={{ backgroundColor: scCol.hex }}
                        >
                          {scCol.name.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 07. Race & Soul Alignment */}
          <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl tracking-wide text-white">
                07. Race &amp; Soul Alignment
              </h2>
              {hasExistingSave && (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                  <Lock className="h-3 w-3" />
                  Current Save Locked: {getRaceById(player.raceId).shortName}
                </span>
              )}
            </div>
            {hasExistingSave && (
              <p className="text-xs text-slate-400">
                Race is permanent once a character is created — even with the Dragon Balls. Choosing a different race below only applies if you click <strong className="text-amber-300">Start New Journey With This Warrior</strong>.
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {WARRIOR_RACES.map((r) => {
                const selected = draft.raceId === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRaceChange(r.id)}
                    className={`rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      selected
                        ? `${r.borderColor} ${r.badgeBg}`
                        : 'border-slate-800 bg-[#070B14] hover:border-slate-600'
                    }`}
                  >
                    <p className={`text-xs font-bold truncate ${selected ? r.accentText : 'text-slate-200'}`}>
                      {r.shortName}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {getFormsForRace(r.id).length} Forms
                    </p>
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-slate-400">
              <strong className={selectedRace.accentText}>{selectedRace.passiveTitle}:</strong>{' '}
              {selectedRace.passiveDescription}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-slate-300">
                  Soul Alignment (King Yemma Judgment)
                </span>
                <p className="text-[11px] text-slate-400">
                  {draft.alignment === 'EVIL'
                    ? 'Evil souls go straight to HFIL on death (Dragon Balls required).'
                    : 'Good souls are allowed into Otherworld (Snake Way & Grand Kai Palace).'}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {(['GOOD', 'EVIL'] as WarriorAlignment[]).map((al) => {
                  const active = draft.alignment === al;
                  return (
                    <button
                      key={al}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setDraft((prev) => ({ ...prev, alignment: al }));
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                        active
                          ? al === 'GOOD'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-rose-500 text-white'
                          : 'border border-slate-700 bg-[#070B14] text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {al === 'GOOD' ? 'Good (Hero)' : 'Evil (Villain)'}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right 5 Columns: Live Preview & Finalize Actions */}
        <aside className="lg:col-span-5 lg:sticky lg:top-16 lg:max-h-[calc(100vh-4.5rem)] lg:overflow-y-auto space-y-4">
          <WarriorAppearancePreview
            displayName={resolvedName}
            gender={draft.gender}
            ageYears={draft.ageYears}
            bodyType={draft.bodyType}
            heightCm={draft.heightCm}
            weightLbs={draft.weightLbs}
            hairColor={draft.hairColor}
            eyeColor={draft.eyeColor}
            outfitStyle={draft.outfitStyle}
            outfitPrimaryColor={draft.outfitPrimaryColor}
            outfitSecondaryColor={draft.outfitSecondaryColor}
            wristbandStyle={draft.wristbandStyle}
            wristbandColor={draft.wristbandColor}
            bootStyle={draft.bootStyle}
            bootColor={draft.bootColor}
            saiyanArmorStyle={draft.saiyanArmorStyle}
            saiyanArmorColor={draft.saiyanArmorColor}
            scouterStyle={draft.scouterStyle}
            scouterColor={draft.scouterColor}
            raceId={draft.raceId}
            alignment={draft.alignment}
          />

          <div className="rounded-xl border border-slate-800 bg-[#0D1320] p-4 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTransform();
                onCreateNewWarrior(sanitizedDraft);
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              {hasExistingSave ? 'Start New Journey With This Warrior' : 'Create Warrior & Start Training'}
            </button>

            {hasExistingSave && (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTransform();
                    onApplyToExistingWarrior(sanitizedDraft);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
                >
                  <UserCheck className="h-4 w-4" />
                  Apply Look &amp; Name to Current Save
                </button>
                {draft.raceId !== player.raceId && (
                  <p className="text-[11px] text-amber-300/90 text-center">
                    Current save keeps your locked race ({getRaceById(player.raceId).shortName}).
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onCancel();
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#070B14] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Return to Title Menu
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
};
