import React, { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Flame,
  Lock,
  Shield,
  Sparkles,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import { formatDurationClock, formatPowerNumber } from '../data/gameData';
import {
  CAPSULE_TECH_UPGRADES,
  FUSION_MODES,
  LIVING_MENTORS,
  MAX_MENTOR_BOND_LEVEL,
  getActiveFusionConfig,
  getActiveMentorModifiers,
  getMentorBondLevel,
  hasCapsuleTech,
  sanitizeCapsuleTechIds,
  sanitizeUnlockedMentors,
} from '../data/mentorsData';
import {
  CapsuleTechId,
  FusionModeId,
  LivingMentorId,
  PlayerProgress,
} from '../types/game';
import { soundEngine } from '../utils/sound';

interface DojoMentorFusionLabProps {
  player: PlayerProgress;
  nowMs: number;
  onUnlockOrSelectMentor: (mentorId: LivingMentorId) => void;
  onSparWithMentor: () => { summary: string };
  onActivateFusion: (mode: FusionModeId) => { summary: string };
  onBuyCapsuleTech: (techId: CapsuleTechId) => void;
}

export const DojoMentorFusionLab: React.FC<DojoMentorFusionLabProps> = ({
  player,
  nowMs,
  onUnlockOrSelectMentor,
  onSparWithMentor,
  onActivateFusion,
  onBuyCapsuleTech,
}) => {
  const [sparFeedback, setSparFeedback] = useState<string | null>(null);
  const [fusionFeedback, setFusionFeedback] = useState<string | null>(null);

  const unlockedMentors = sanitizeUnlockedMentors(player.unlockedMentorIds);
  const ownedTechs = sanitizeCapsuleTechIds(player.ownedCapsuleTechIds);
  const mentorMods = getActiveMentorModifiers(player);
  const activeFusion = getActiveFusionConfig(player, nowMs);

  const fusionRemainingSec =
    activeFusion && player.fusionEndsAt
      ? Math.max(0, Math.ceil((player.fusionEndsAt - nowMs) / 1000))
      : 0;
  const fusionCooldownSec =
    !activeFusion && player.fusionCooldownUntil && player.fusionCooldownUntil > nowMs
      ? Math.max(0, Math.ceil((player.fusionCooldownUntil - nowMs) / 1000))
      : 0;

  return (
    <div className="space-y-5">
      {/* Living World Martial Arts Mentors */}
      <section
        id="dojo-mentors"
        className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-amber-400 shrink-0" />
              <h3 className="font-display text-xl tracking-wide text-white">
                Martial Arts Masters &amp; Mentorship
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Train under iconic Dragon Ball masters. Active mentors boost Drill PL, Form Mastery XP, and Saga Battle defense/evasion—spar to raise Bond up to Lv {MAX_MENTOR_BOND_LEVEL}.
            </p>
          </div>

          {mentorMods.mentor && (
            <button
              type="button"
              disabled={!player.hasGodhood && !player.hasImmortality && player.stamina < 24}
              onClick={() => {
                soundEngine.playStrike(true);
                const res = onSparWithMentor();
                if (res?.summary) setSparFeedback(res.summary);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              <Swords className="h-3.5 w-3.5" />
              Spar with {mentorMods.mentor.name} (-24 Stam)
            </button>
          )}
        </div>

        {mentorMods.mentor && (
          <div className="rounded-lg border border-amber-500/40 bg-[#070B14] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <p className="font-bold text-amber-300">
                Active Master: {mentorMods.mentor.name} · Bond Lv {mentorMods.bondLevel} / {MAX_MENTOR_BOND_LEVEL}
              </p>
              <p className="text-slate-300">
                +{Math.round((mentorMods.drillPLMultiplier - 1) * 100)}% Drill PL · +
                {Math.round((mentorMods.masteryMultiplier - 1) * 100)}% Mastery XP ·{' '}
                +{Math.round(mentorMods.battleDefenseReduction * 100)}% Guard ·{' '}
                +{Math.round(mentorMods.battleEvadeBonus * 100)}% Battle Evade
              </p>
            </div>
            <span className="font-mono-tabular text-[11px] text-slate-400">
              {mentorMods.mentor.location}
            </span>
          </div>
        )}

        {sparFeedback && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-200">
            <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{sparFeedback}</span>
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {LIVING_MENTORS.map((mentor) => {
            const isUnlocked = unlockedMentors.includes(mentor.id);
            const isActive = player.activeMentorId === mentor.id;
            const bondLv = getMentorBondLevel(player.mentorBondLevels, mentor.id);
            const meetsPL = player.basePowerLevel >= mentor.requiredBasePL;
            const canUnlock = !isUnlocked && meetsPL && player.zeni >= mentor.unlockCostZeni;

            return (
              <div
                key={mentor.id}
                className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'border-amber-400/70 bg-[#131C2E]'
                    : 'border-slate-800 bg-[#070B14]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-400">{mentor.location}</p>
                      <h4 className="text-sm font-bold text-white">{mentor.name}</h4>
                    </div>
                    <span
                      className={`font-mono-tabular text-[11px] font-bold whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'text-amber-300'
                          : isUnlocked
                          ? 'text-emerald-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {isUnlocked
                        ? `BOND LV ${bondLv}`
                        : `REQ ${formatPowerNumber(mentor.requiredBasePL)} PL`}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-200/90 font-medium">{mentor.title}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{mentor.passiveSummary}</p>
                </div>

                {!isUnlocked ? (
                  <button
                    type="button"
                    disabled={!canUnlock}
                    onClick={() => {
                      soundEngine.playVictory();
                      onUnlockOrSelectMentor(mentor.id);
                    }}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                      canUnlock
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                        : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {canUnlock ? (
                      <>
                        <Users className="h-3.5 w-3.5" />
                        Train Under {mentor.name} ({mentor.unlockCostZeni.toLocaleString()} Z)
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        {!meetsPL
                          ? `Need ${formatPowerNumber(mentor.requiredBasePL)} PL`
                          : `Need ${mentor.unlockCostZeni.toLocaleString()} Z`}
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isActive}
                    onClick={() => {
                      soundEngine.playClick();
                      onUnlockOrSelectMentor(mentor.id);
                    }}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border border-amber-400/60 bg-amber-500/20 text-amber-200 cursor-default'
                        : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isActive ? 'Active Mentor' : 'Set Active Mentor'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Metamoran Fusion Dance & Potara Earring Fusion */}
      <section
        id="dojo-fusion"
        className="scroll-mt-24 rounded-xl border border-fuchsia-500/35 bg-[#0D1320] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-fuchsia-300 shrink-0" />
              <h3 className="font-display text-xl tracking-wide text-white">
                Metamoran Dance &amp; Potara Fusion
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Trigger a temporary Fusion surge multiplying your transformed Combat Power Level and Saga Battle resilience before tough boss fights.
            </p>
          </div>
          {activeFusion ? (
            <span className="font-mono-tabular text-xs font-bold text-fuchsia-300">
              {activeFusion.name} Active · {formatDurationClock(fusionRemainingSec)}
            </span>
          ) : fusionCooldownSec > 0 ? (
            <span className="font-mono-tabular text-xs font-semibold text-amber-300">
              Cooldown: {formatDurationClock(fusionCooldownSec)}
            </span>
          ) : null}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {FUSION_MODES.map((mode) => {
            const meetsPL = player.basePowerLevel >= mode.requiredBasePL;
            const canAfford = player.zeni >= mode.costZeni;
            const isThisActive = activeFusion?.id === mode.id;
            const canTrigger =
              !activeFusion && fusionCooldownSec <= 0 && meetsPL && canAfford;

            return (
              <div
                key={mode.id}
                className={`rounded-lg border p-4 flex flex-col justify-between gap-3 ${
                  isThisActive
                    ? 'border-fuchsia-400/75 bg-fuchsia-950/25'
                    : 'border-slate-800 bg-[#070B14]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-fuchsia-300">{mode.subtitle}</p>
                      <h4 className="text-sm font-bold text-white">{mode.name}</h4>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                      {Math.round(mode.durationMs / 1000)}s · -{Math.round(mode.damageReductionPct * 100)}% Dmg
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{mode.description}</p>
                </div>

                <button
                  type="button"
                  disabled={!canTrigger}
                  onClick={() => {
                    soundEngine.playTransform();
                    const res = onActivateFusion(mode.id);
                    if (res?.summary) setFusionFeedback(res.summary);
                  }}
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    canTrigger
                      ? 'bg-fuchsia-500 text-white hover:bg-fuchsia-400'
                      : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Flame className="h-3.5 w-3.5" />
                  {isThisActive
                    ? `Active (${formatDurationClock(fusionRemainingSec)})`
                    : fusionCooldownSec > 0
                    ? `Cooling Down (${formatDurationClock(fusionCooldownSec)})`
                    : !meetsPL
                    ? `Need ${formatPowerNumber(mode.requiredBasePL)} Base PL`
                    : mode.costZeni > 0
                    ? `Equip Potara (${mode.costZeni.toLocaleString()} Z)`
                    : 'Perform Fusion Dance'}
                </button>
              </div>
            );
          })}
        </div>

        {fusionFeedback && (
          <div className="flex items-center gap-2 rounded-lg border border-fuchsia-500/35 bg-fuchsia-500/10 px-3.5 py-2 text-xs font-medium text-fuchsia-200">
            <Sparkles className="h-4 w-4 text-fuchsia-300 shrink-0" />
            <span>{fusionFeedback}</span>
          </div>
        )}
      </section>

      {/* Capsule Corp R&D Tech Lab */}
      <section
        id="dojo-capsule-tech"
        className="scroll-mt-24 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-sky-400 shrink-0" />
            <div>
              <h3 className="font-display text-xl tracking-wide text-white">
                Capsule Corp R&amp;D Tech Lab
              </h3>
              <p className="text-xs text-slate-400">
                Permanent engineering upgrades for stamina pods, Ki capacitors, tactical scouters, and gravity stabilizers ({ownedTechs.length}/{CAPSULE_TECH_UPGRADES.length} installed).
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {CAPSULE_TECH_UPGRADES.map((tech) => {
            const installed = hasCapsuleTech(player, tech.id);
            const meetsPL = player.basePowerLevel >= tech.requiredBasePL;
            const canBuy = !installed && meetsPL && player.zeni >= tech.costZeni;

            return (
              <div
                key={tech.id}
                className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-semibold text-sky-300">{tech.category}</p>
                  <p className="text-sm font-bold text-white truncate">{tech.name}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{tech.effectSummary}</p>
                </div>

                {installed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 whitespace-nowrap shrink-0">
                    <Shield className="h-4 w-4" />
                    Installed
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => {
                      soundEngine.playVictory();
                      onBuyCapsuleTech(tech.id);
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-700 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
                  >
                    {meetsPL
                      ? `Install (${tech.costZeni.toLocaleString()} Z)`
                      : `Req ${formatPowerNumber(tech.requiredBasePL)} PL`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
