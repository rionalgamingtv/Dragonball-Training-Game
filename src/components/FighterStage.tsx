import React, { useEffect, useRef, useState } from 'react';
import { EyeOff, Shield, Sparkles, Swords, Wind, Zap } from 'lucide-react';
import {
  ASSETS,
  KAIOKEN_MULTIPLIERS,
  computePlayerMaxHp,
  formatPowerNumber,
  getActiveKaiPlanet,
  getActivePlayerForm,
  getEffectivePowerLevel,
  getEffectiveStats,
  getFormById,
  getFormsForRace,
  getMasteryLevel,
  getPlayerAge,
  getRaceById,
  getTransformationAttemptInfo,
  getUnsuppressedPowerLevel,
  getWarriorRank,
  isKaiokenFormId,
} from '../data/gameData';
import { PlayerProgress, SaiyanFormId } from '../types/game';

interface FighterStageProps {
  player: PlayerProgress;
  backgroundMode: 'DOJO' | 'ARENA';
  transformFlashKey: number;
  shakeKey: number;
  onSelectForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onSetSuppressedPowerLevel: (targetPL: number | null) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export const FighterStage: React.FC<FighterStageProps> = ({
  player,
  backgroundMode,
  transformFlashKey,
  shakeKey,
  onSelectForm,
  onSelectKaiokenMultiplier,
  onSetSuppressedPowerLevel,
}) => {
  const race = getRaceById(player.raceId);
  const activeKaiPlanet = getActiveKaiPlanet(player);
  const raceForms = getFormsForRace(player.raceId);
  const activeForm = getActivePlayerForm(player);
  const kaiokenUnlocked = raceForms.some(
    (f) => isKaiokenFormId(f.id) && player.unlockedForms.includes(f.id)
  );
  const masteryXp = player.formMastery[player.activeFormId] ?? 0;
  const masteryLv = getMasteryLevel(masteryXp);
  const effectiveStats = getEffectiveStats(player);
  const rawEffectivePL = getUnsuppressedPowerLevel(player);
  const effectivePL = getEffectivePowerLevel(player);
  const finiteMaxPL = Number.isFinite(rawEffectivePL) && rawEffectivePL >= 1 ? rawEffectivePL : Number.MAX_SAFE_INTEGER;
  const isSuppressed =
    typeof player.suppressedPowerLevel === 'number' &&
    Number.isFinite(player.suppressedPowerLevel) &&
    player.suppressedPowerLevel >= 1 &&
    effectivePL < rawEffectivePL;
  const suppressionSliderPct =
    finiteMaxPL <= 1 || !isSuppressed
      ? 100
      : !Number.isFinite(effectivePL)
      ? 100
      : effectivePL <= 1
      ? 0
      : Math.min(99, Math.max(1, Math.round((Math.log(effectivePL) / Math.log(finiteMaxPL)) * 100)));
  const warriorRank = getWarriorRank(effectivePL, player.raceId);
  const [imgFailed, setImgFailed] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [showShockwave, setShowShockwave] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [activeForm.imageSrc]);

  useEffect(() => {
    if (transformFlashKey === 0) return;
    setShowShockwave(true);
    const timer = window.setTimeout(() => setShowShockwave(false), 680);
    return () => window.clearTimeout(timer);
  }, [transformFlashKey]);

  useEffect(() => {
    if (shakeKey === 0) return;
    setIsShaking(true);
    const timer = window.setTimeout(() => setIsShaking(false), 340);
    return () => window.clearTimeout(timer);
  }, [shakeKey]);

  // Lightweight 60fps Aura Particle Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let rafId = 0;
    const particles: Particle[] = [];
    const spawnCount = activeForm.id === 'base' ? 1 : activeForm.multiplier >= 100 ? 3 : 2;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < spawnCount; i++) {
        if (particles.length < 48) {
          particles.push({
            x: canvas.width * (0.25 + Math.random() * 0.5),
            y: canvas.height * (0.72 + Math.random() * 0.22),
            vx: (Math.random() - 0.5) * 0.9,
            vy: -(1.2 + Math.random() * 2.2),
            size: 1.5 + Math.random() * 3,
            alpha: 0.75,
            life: 0,
            maxLife: 36 + Math.random() * 28,
          });
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life += 1;
        const progress = p.life / p.maxLife;
        const opacity = (1 - progress) * p.alpha;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? activeForm.auraSecondary : activeForm.auraColor;
        ctx.globalAlpha = Math.max(0, opacity);
        ctx.fill();

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
        }
      }

      // Subtle bio-electric arcs for SSJ2, SSJ3, Blue, UI
      if (activeForm.hasLightning && Math.random() < 0.16) {
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = activeForm.auraSecondary;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        let lx = canvas.width * (0.28 + Math.random() * 0.44);
        let ly = canvas.height * (0.25 + Math.random() * 0.5);
        ctx.moveTo(lx, ly);
        for (let seg = 0; seg < 4; seg++) {
          lx += (Math.random() - 0.5) * 32;
          ly += (Math.random() - 0.5) * 32;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeForm]);

  const bgImage = backgroundMode === 'DOJO' ? ASSETS.dojoChamber : ASSETS.wastelandArena;

  return (
    <aside className="flex flex-col gap-4">
      {/* Main Warrior Portrait Stage */}
      <div
        className={`relative overflow-hidden rounded-xl border bg-[#111827] ${activeForm.borderGlow} ${
          isShaking ? 'animate-saiyan-shake' : ''
        }`}
      >
        {/* Background Chamber / Arena */}
        <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-slate-900">
          {!bgFailed ? (
            <img
              src={bgImage}
              alt={backgroundMode === 'DOJO' ? 'Capsule Gravity Chamber' : 'Wasteland Battleground'}
              referrerPolicy="no-referrer"
              onError={() => setBgFailed(true)}
              className="h-full w-full object-cover opacity-35"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-b from-slate-800 to-slate-950" />
          )}

          {/* Measured contrast scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/45 to-transparent" />

          {/* Radial Transformation Aura Glow */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background:
                activeForm.id === 'ssb_kaioken'
                  ? `radial-gradient(circle at 50% 62%, ${activeForm.auraColor}44 0%, ${activeForm.auraSecondary}38 36%, transparent 68%)`
                  : `radial-gradient(circle at 50% 62%, ${activeForm.auraColor}33 0%, transparent 62%)`,
            }}
          />

          {/* Canvas Particle System */}
          <canvas
            ref={canvasRef}
            width={360}
            height={320}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Shockwave Ring on Transform */}
          {showShockwave && (
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 animate-shockwave"
              style={{ borderColor: activeForm.auraColor }}
            />
          )}

          {/* Fighter Artwork */}
          <div className="relative z-10 flex h-full items-center justify-center p-4">
            <div className="relative h-56 w-56 sm:h-60 sm:w-60 overflow-hidden rounded-lg border border-slate-700/60 bg-slate-950/70 animate-aura-float">
              {player.isDead && (
                <div
                  className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-20"
                  aria-label="Other World Halo"
                >
                  <svg viewBox="0 0 120 36" className="h-7 w-24 drop-shadow-[0_0_10px_rgba(251,191,36,0.95)]">
                    <ellipse
                      cx="60"
                      cy="18"
                      rx="42"
                      ry="10"
                      fill="none"
                      stroke="#FDE047"
                      strokeWidth="5"
                    />
                  </svg>
                </div>
              )}
              {!imgFailed ? (
                <img
                  src={activeForm.imageSrc}
                  alt={activeForm.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  style={{ filter: activeForm.imageFilter }}
                  className="h-full w-full object-cover transition-transform duration-300"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-slate-800 to-slate-950 text-slate-300">
                  <Sparkles className="h-10 w-10 text-amber-400" />
                  <span className="font-display text-lg tracking-wide">{activeForm.name}</span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/90 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 flex items-baseline justify-between gap-2">
                <span className={`font-display text-xl tracking-wide ${activeForm.accentText}`}>
                  {activeForm.name}
                </span>
                <span className="font-mono-tabular text-xs font-semibold text-slate-200">
                  {activeForm.multiplier.toLocaleString()}x
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scouter Readout & Form Quick Switcher */}
        <div className="border-t border-slate-800/90 bg-[#111827] p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
            <div className="min-w-0">
              <p className="font-display text-lg tracking-wide text-white truncate">
                {player.warriorName}
              </p>
              <p className={`text-xs font-medium ${race.accentText}`}>
                {race.name} · {getPlayerAge(player)} yrs · {race.passiveTitle}
              </p>
            </div>
            <span
              className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap shrink-0 ${warriorRank.badgeBg} ${warriorRank.textColor} ${warriorRank.borderColor}`}
            >
              {warriorRank.title}
            </span>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-400">
                {isSuppressed ? 'Suppressed Power Level' : 'Combat Power Level'}
              </p>
              <p
                className={`font-mono-tabular text-2xl font-bold tracking-tight ${
                  isSuppressed ? 'text-sky-300' : 'text-amber-400'
                }`}
              >
                {formatPowerNumber(effectivePL)}
              </p>
              {isSuppressed && (
                <p className="font-mono-tabular text-[11px] text-sky-400/90">
                  True Max: {formatPowerNumber(rawEffectivePL)}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-slate-400">Base Power · Max HP</p>
              <p className="font-mono-tabular text-sm font-semibold text-slate-200">
                {formatPowerNumber(player.basePowerLevel)} ·{' '}
                <span className="text-rose-300">{formatPowerNumber(computePlayerMaxHp(player))} HP</span>
              </p>
            </div>
          </div>

          {/* Ki Power Level Suppression Controls */}
          <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <EyeOff className={`h-3.5 w-3.5 ${isSuppressed ? 'text-sky-400' : 'text-slate-400'}`} />
                Ki Suppression
              </span>
              <span
                className={`font-mono-tabular text-[11px] font-semibold ${
                  effectivePL === 1
                    ? 'text-cyan-300'
                    : isSuppressed
                    ? 'text-sky-300'
                    : 'text-amber-300'
                }`}
              >
                {effectivePL === 1
                  ? '1 PL (Hidden)'
                  : isSuppressed && Number.isFinite(rawEffectivePL)
                  ? `${((effectivePL / Math.max(1, rawEffectivePL)) * 100).toFixed(
                      effectivePL / Math.max(1, rawEffectivePL) < 0.01 ? 3 : 1
                    )}% Output`
                  : isSuppressed
                  ? `${formatPowerNumber(effectivePL)} (Suppressed)`
                  : '100% Full Power'}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={suppressionSliderPct}
              aria-label="Suppress Combat Power Level"
              onChange={(e) => {
                const pct = Number(e.target.value);
                if (pct >= 100) {
                  onSetSuppressedPowerLevel(null);
                } else if (pct <= 0) {
                  onSetSuppressedPowerLevel(1);
                } else {
                  const scaledPL = Math.max(1, Math.round(Math.pow(finiteMaxPL, pct / 100)));
                  onSetSuppressedPowerLevel(scaledPL);
                }
              }}
              className="w-full accent-sky-400 cursor-pointer"
            />

            <div className="grid grid-cols-5 gap-1">
              {[
                { label: '1 PL', target: 1, active: effectivePL === 1 && isSuppressed },
                {
                  label: '1%',
                  target: Math.max(1, Math.floor(finiteMaxPL * 0.01)),
                  active:
                    isSuppressed &&
                    effectivePL !== 1 &&
                    effectivePL === Math.max(1, Math.floor(finiteMaxPL * 0.01)),
                },
                {
                  label: '10%',
                  target: Math.max(1, Math.floor(finiteMaxPL * 0.1)),
                  active:
                    isSuppressed &&
                    effectivePL !== 1 &&
                    effectivePL === Math.max(1, Math.floor(finiteMaxPL * 0.1)),
                },
                {
                  label: '50%',
                  target: Math.max(1, Math.floor(finiteMaxPL * 0.5)),
                  active:
                    isSuppressed &&
                    effectivePL !== 1 &&
                    effectivePL === Math.max(1, Math.floor(finiteMaxPL * 0.5)),
                },
                { label: 'Full', target: null, active: !isSuppressed },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onSetSuppressedPowerLevel(preset.target)}
                  className={`rounded px-1.5 py-1 font-mono-tabular text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    preset.active
                      ? preset.target === null
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-sky-500 text-slate-950'
                      : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-sky-400/60 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400 border-t border-slate-800/80 pt-3">
            <span>Form Mastery Lv. {masteryLv}</span>
            <span aria-hidden="true">·</span>
            <span>Zeni: <strong className="font-mono-tabular text-slate-200">{player.zeni.toLocaleString()}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Senzu: <strong className="font-mono-tabular text-emerald-400">{player.senzuBeans}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Dragon Balls: <strong className="font-mono-tabular text-amber-300">{player.dragonBallsCollected.length}/7</strong></span>
            {activeKaiPlanet.id !== 'earth' && (
              <>
                <span aria-hidden="true">·</span>
                <span>Realm: <strong className={activeKaiPlanet.accentText}>{activeKaiPlanet.name}</strong></span>
              </>
            )}
            {player.isDead && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-amber-300">Afterlife (Halo)</span>
              </>
            )}
            {player.hasImmortality && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-emerald-300">Immortal</span>
              </>
            )}
            {player.hasGodhood && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-sky-300">Godhood (1.5x)</span>
              </>
            )}
            {effectiveStats.spirit.anyUnlocked && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-purple-300">
                  Otherworld Spirit{effectiveStats.spirit.haloBonusActive ? ' (Halo Boost)' : ''}
                </span>
              </>
            )}
            {player.maxWeightLifted > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Best Lift: <strong className="font-mono-tabular text-amber-300">{player.maxWeightLifted.toLocaleString()} lbs</strong></span>
              </>
            )}
            {player.maxPushups > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Pushups: <strong className="font-mono-tabular text-sky-300">{player.maxPushups.toLocaleString()}</strong></span>
              </>
            )}
            {player.maxSitups > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Situps: <strong className="font-mono-tabular text-emerald-300">{player.maxSitups.toLocaleString()}</strong></span>
              </>
            )}
            {player.maxSpeedDrills > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Speed Drills: <strong className="font-mono-tabular text-cyan-300">{player.maxSpeedDrills.toLocaleString()}</strong></span>
              </>
            )}
          </div>

          {/* Stamina & Zenkai Meters */}
          <div className="space-y-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">Stamina</span>
                <span className="font-mono-tabular text-slate-300">
                  {Math.round(player.stamina)} / {player.maxStamina}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-transform duration-200 origin-left"
                  style={{ width: `${Math.min(100, (player.stamina / player.maxStamina) * 100)}%` }}
                />
              </div>
            </div>

            {player.raceId === 'saiyan' && (
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Zenkai Surge</span>
                  <span className="font-mono-tabular text-amber-300">
                    {Math.round(player.zenkaiCharge)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-transform duration-200 origin-left"
                    style={{ width: `${Math.min(100, player.zenkaiCharge)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Quick Transformation Selector */}
          <div className="pt-1">
            <p className="mb-2 text-xs font-medium text-slate-400">Active Transformation</p>
            <div className="grid grid-cols-2 gap-1.5">
              {raceForms.filter((f) => player.unlockedForms.includes(f.id)).map((rawForm) => {
                const form = getFormById(rawForm.id, player.raceId, player.kaiokenMultiplier);
                const isActive = player.activeFormId === form.id;
                const attempt = getTransformationAttemptInfo(player, form);
                return (
                  <button
                    key={form.id}
                    type="button"
                    onClick={() => onSelectForm(form.id)}
                    title={
                      !attempt.meetsReqs
                        ? `Requires ${attempt.missingSummary}`
                        : form.multiplier > 1
                        ? `${attempt.successChance}% transformation success chance`
                        : form.name
                    }
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isActive
                        ? 'border-amber-400/80 bg-amber-500/15 text-amber-200'
                        : !attempt.meetsReqs
                        ? 'border-slate-800 bg-slate-900/60 text-slate-500 opacity-70 hover:border-rose-500/40'
                        : 'border-slate-700/70 bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{form.shortName}</span>
                    <span className="font-mono-tabular text-[11px] text-slate-400 ml-1">
                      {!attempt.meetsReqs
                        ? 'REQ'
                        : form.multiplier > 1 && attempt.successChance < 100
                        ? `${form.multiplier.toLocaleString()}x · ${attempt.successChance}%`
                        : `${form.multiplier.toLocaleString()}x`}
                    </span>
                  </button>
                );
              })}
            </div>

            {kaiokenUnlocked && isKaiokenFormId(activeForm.id) && (
              <div className="mt-2.5 rounded-lg border border-red-500/40 bg-red-950/20 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-red-300">Kaioken Multiplier</span>
                  <span className="font-mono-tabular font-bold text-red-200">
                    x{player.kaiokenMultiplier} ({(activeForm.hpDrainPerTurn * 100).toFixed(1)}% HP recoil)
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
                        className={`rounded px-1 py-1 font-mono-tabular text-[11px] font-semibold transition-colors ${
                          selected
                            ? 'bg-red-500 text-white'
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

          {/* Core Combat Attributes */}
          <div className="grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-3">
            <div className="flex items-center justify-between rounded-md bg-slate-900/80 px-2.5 py-1.5 text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Swords className="h-3.5 w-3.5 text-amber-400" />
                Strength
              </span>
              <span className="font-mono-tabular font-semibold text-slate-100">
                {effectiveStats.strength.toLocaleString()}
                {effectiveStats.spirit.strengthMult > 1 && (
                  <span className="ml-1 text-[10px] text-amber-300">
                    ({effectiveStats.spirit.strengthMult.toFixed(2)}x)
                  </span>
                )}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-slate-900/80 px-2.5 py-1.5 text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Zap className="h-3.5 w-3.5 text-sky-400" />
                Ki Control
              </span>
              <span className="font-mono-tabular font-semibold text-slate-100">
                {effectiveStats.kiControl.toLocaleString()}
                {effectiveStats.spirit.kiMult > 1 && (
                  <span className="ml-1 text-[10px] text-emerald-300">
                    ({effectiveStats.spirit.kiMult.toFixed(2)}x)
                  </span>
                )}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-slate-900/80 px-2.5 py-1.5 text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Wind className="h-3.5 w-3.5 text-emerald-400" />
                Speed
              </span>
              <span className="font-mono-tabular font-semibold text-slate-100">
                {effectiveStats.speed.toLocaleString()}
                {effectiveStats.spirit.speedMult > 1 && (
                  <span className="ml-1 text-[10px] text-cyan-300">
                    ({effectiveStats.spirit.speedMult.toFixed(2)}x)
                  </span>
                )}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-slate-900/80 px-2.5 py-1.5 text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Shield className="h-3.5 w-3.5 text-rose-400" />
                Endurance
              </span>
              <span className="font-mono-tabular font-semibold text-slate-100">
                {effectiveStats.endurance.toLocaleString()}
                {effectiveStats.spirit.enduranceMult > 1 && (
                  <span className="ml-1 text-[10px] text-purple-300">
                    ({effectiveStats.spirit.enduranceMult.toFixed(2)}x)
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
