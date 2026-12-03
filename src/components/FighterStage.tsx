import React, { useEffect, useRef, useState } from 'react';
import { EyeOff, Shield, Shirt, Sparkles, Swords, Wind, Zap } from 'lucide-react';
import {
  DragonBallOutfitEra,
  OUTFIT_ERA_LABELS,
  OUTFIT_STYLE_OPTIONS,
  buildOutfitSwitchPatch,
  isBareTorsoOutfitId,
  isShortsOutfitId,
} from '../data/characterCreationData';
import {
  AGE_TRANSFORMATION_LOCK_AGE,
  ASSETS,
  KAIOKEN_MULTIPLIERS,
  ZENO_BOSS_POWER_LEVEL,
  computePlayerMaxHp,
  formatFormMultiplier,
  formatPowerNumber,
  getActiveKaiPlanet,
  getActivePlayerForm,
  getAvailableFormsForPlayer,
  getDefaultAlignmentForRace,
  getEffectiveAfterlifeClothing,
  getEffectiveBattleClothing,
  getEffectiveChamberClothing,
  getEffectivePowerLevel,
  getEffectiveStats,
  getFormById,
  getMasteryLevel,
  getPlayerAge,
  getRaceById,
  getSaiyanClassMeta,
  getTransformationAttemptInfo,
  getUnsuppressedPowerLevel,
  isKaiokenFormId,
  isSaiyanBloodlineRace,
} from '../data/gameData';
import { getActiveGalaxyPlanet } from '../data/galaxyPlanets';
import { getActiveFusionConfig, getActiveMentorModifiers } from '../data/mentorsData';
import { ActiveTab, PlayerProgress, SaiyanFormId, WarriorTrainingPose, WarriorVisualAction } from '../types/game';
import { AnimatedWarriorSprite } from './AnimatedWarriorSprite';

interface FighterStageProps {
  player: PlayerProgress;
  activeTab?: ActiveTab;
  transformFlashKey: number;
  shakeKey: number;
  visualAction?: WarriorVisualAction | null;
  autoTrainingActive?: boolean;
  isAutoSleeping?: boolean;
  onSelectForm: (formId: SaiyanFormId) => { ok: boolean; message: string } | void;
  onSelectKaiokenMultiplier: (multiplier: number) => void;
  onSetSuppressedPowerLevel: (targetPL: number | null) => void;
  onUpdateChamberClothing?: (updater: (prev: PlayerProgress) => Partial<PlayerProgress>) => void;
  onNavigateTab?: (tab: ActiveTab) => void;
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
  kind: 'FLAME' | 'STARDUST' | 'GUST';
}

export const FighterStage: React.FC<FighterStageProps> = React.memo(({
  player,
  activeTab,
  transformFlashKey,
  shakeKey,
  visualAction,
  autoTrainingActive = false,
  isAutoSleeping = false,
  onSelectForm,
  onSelectKaiokenMultiplier,
  onSetSuppressedPowerLevel,
  onUpdateChamberClothing,
  onNavigateTab,
}) => {
  const race = getRaceById(player.raceId);
  const raceForms = getAvailableFormsForPlayer(player);
  const availableKaiokenMults = KAIOKEN_MULTIPLIERS;
  const isSaiyanBloodline = isSaiyanBloodlineRace(player.raceId);
  const saiyanClassMeta = isSaiyanBloodline
    ? getSaiyanClassMeta(player.saiyanClass ?? 'low_class')
    : null;
  const activeForm = getActivePlayerForm(player);
  const activeGalaxyPlanet = getActiveGalaxyPlanet(player);
  const activeKaiPlanet = getActiveKaiPlanet(player);
  const kaiokenUnlocked = raceForms.some(
    (f) => isKaiokenFormId(f.id) && player.unlockedForms.includes(f.id)
  );
  const masteryXp = player.formMastery[player.activeFormId] ?? 0;
  const masteryLv = getMasteryLevel(masteryXp);
  const effectiveStats = getEffectiveStats(player);
  const rawEffectivePL = getUnsuppressedPowerLevel(player);
  const effectivePL = getEffectivePowerLevel(player);
  const finiteMaxPL =
    Number.isFinite(rawEffectivePL) && rawEffectivePL >= 1
      ? rawEffectivePL
      : Number.MAX_SAFE_INTEGER;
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
      : Math.min(
          99,
          Math.max(1, Math.round((Math.log(effectivePL) / Math.log(finiteMaxPL)) * 100))
        );
  const [imgFailed, setImgFailed] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [showShockwave, setShowShockwave] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [stageViewMode, setStageViewMode] = useState<'ANIMATED' | 'PORTRAIT'>('ANIMATED');
  const [stagePreview, setStagePreview] = useState<WarriorVisualAction | null>(null);
  const previewCycleRef = useRef<number>(0);
  const previewTimerRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
      }
    };
  }, []);

  const triggerStagePreview = (pose: WarriorTrainingPose, label: string, durationMs = 3600, weightLbs?: number) => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
    }
    setStageViewMode('ANIMATED');
    setStagePreview({
      pose,
      label,
      expiresAt: Date.now() + durationMs,
      weightLbs,
    });
    if (pose === 'TRANSFORMING') {
      setShowShockwave(true);
      window.setTimeout(() => setShowShockwave(false), 750);
    }
    previewTimerRef.current = window.setTimeout(() => {
      setStagePreview((curr) => (curr && curr.expiresAt <= Date.now() + 50 ? null : curr));
    }, durationMs + 60);
  };

  const handleCycleTrainPreview = () => {
    const sequence: Array<{ pose: WarriorTrainingPose; label: string; weightLbs?: number }> = [
      { pose: 'STRIKE', label: 'Training · Gravity Combat Strikes' },
      { pose: 'KI_CHARGE', label: 'Training · Charging Ki Surge' },
      { pose: 'WEIGHTS', label: 'Training · Overhead Barbell Press', weightLbs: 10000 },
      { pose: 'PUSHUPS', label: 'Training · 100 Gravity Pushups' },
      { pose: 'SITUPS', label: 'Training · Core Situps' },
      { pose: 'SPEED', label: 'Training · Afterimage Dash' },
      { pose: 'MEDITATE', label: 'Meditating · Ki Rest' },
      { pose: 'SLEEP', label: 'Sleeping · Deep Rest' },
      { pose: 'GRAVITY', label: 'Enduring High Gravity Strain' },
    ];
    const next = sequence[previewCycleRef.current % sequence.length];
    previewCycleRef.current += 1;
    triggerStagePreview(next.pose, next.label, 4200, next.weightLbs);
  };

  const isVisualActionActive = Boolean(visualAction && visualAction.expiresAt > Date.now());
  const isStagePreviewActive = Boolean(stagePreview && stagePreview.expiresAt > Date.now());
  const resolvedPose: WarriorTrainingPose = isStagePreviewActive
    ? stagePreview!.pose
    : showShockwave
    ? 'TRANSFORMING'
    : isAutoSleeping
    ? 'SLEEP'
    : isVisualActionActive
    ? visualAction!.pose
    : autoTrainingActive
    ? 'GRAVITY'
    : 'IDLE';
  const resolvedPoseLabel = isStagePreviewActive
    ? stagePreview!.label
    : showShockwave
    ? `Transforming · ${activeForm.shortName}`
    : isAutoSleeping
    ? `Auto-Sleeping · ${Math.round(player.stamina)}/${player.maxStamina} Stamina`
    : isVisualActionActive
    ? visualAction!.label
    : autoTrainingActive
    ? 'Auto-Training Active'
    : null;
  const resolvedWeightLbs = isVisualActionActive
    ? visualAction?.weightLbs
    : isStagePreviewActive
    ? stagePreview?.weightLbs
    : undefined;

  const bgImage =
    activeTab === 'BATTLES'
      ? ASSETS.arenaWasteland
      : activeTab === 'OTHERWORLD'
      ? ASSETS.otherworldPalace
      : activeTab === 'PLANETS'
      ? ASSETS.galaxyCosmos
      : activeTab === 'DRAGON_BALLS'
      ? ASSETS.shenronSky
      : activeTab === 'TOURNAMENT'
      ? ASSETS.worldTournamentArena
      : ASSETS.dojoChamber;

  useEffect(() => {
    setImgFailed(false);
  }, [activeForm.imageSrc]);

  useEffect(() => {
    setBgFailed(false);
  }, [bgImage]);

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

  // Throttled ~30fps Transformation Aura Particle Canvas (paused when hidden or base/idle)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.classList.contains('a11y-reduced-motion'));
    const isTransformed = activeForm.id !== 'base' && activeForm.multiplier > 1;
    if (prefersReducedMotion || (!isTransformed && !showShockwave)) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let rafId = 0;
    let lastRenderTime = 0;
    const particles: Particle[] = [];
    const isDivineOrStardust =
      activeForm.id === 'ssb' ||
      activeForm.id === 'ssb_kaioken' ||
      activeForm.id === 'ssg' ||
      activeForm.id === 'ui' ||
      activeForm.id === 'human_ui' ||
      activeForm.id === 'half_beast' ||
      activeForm.id === 'fr_golden' ||
      activeForm.id === 'fr_true_golden' ||
      activeForm.id === 'fr_black';
    const spawnCount = !isTransformed ? 1 : activeForm.multiplier >= 100 ? 3 : 2;

    const render = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = 0;
        return;
      }

      if (lastRenderTime !== 0 && now - lastRenderTime < 32) {
        rafId = window.requestAnimationFrame(render);
        return;
      }
      lastRenderTime = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < spawnCount; i++) {
        if (particles.length < 48) {
          const roll = Math.random();
          if (roll < 0.18 && isTransformed) {
            // Sweeping ground wind gust outward from feet
            const goRight = Math.random() >= 0.5;
            particles.push({
              x: canvas.width * (0.44 + (Math.random() - 0.5) * 0.14),
              y: canvas.height * (0.86 + Math.random() * 0.08),
              vx: (goRight ? 1 : -1) * (1.8 + Math.random() * 2.2),
              vy: -(0.15 + Math.random() * 0.35),
              size: 10 + Math.random() * 14,
              alpha: 0.52,
              life: 0,
              maxLife: 24 + Math.random() * 14,
              kind: 'GUST',
            });
          } else if (roll < (isDivineOrStardust ? 0.58 : 0.34)) {
            // Glowing stardust orb
            particles.push({
              x: canvas.width * (0.24 + Math.random() * 0.52),
              y: canvas.height * (0.64 + Math.random() * 0.26),
              vx: (Math.random() - 0.5) * 0.65,
              vy: -(1.0 + Math.random() * 1.9),
              size: 1.6 + Math.random() * 2.8,
              alpha: 0.85,
              life: 0,
              maxLife: 42 + Math.random() * 26,
              kind: 'STARDUST',
            });
          } else {
            // Vertical tapered Ki flame ribbon
            particles.push({
              x: canvas.width * (0.26 + Math.random() * 0.48),
              y: canvas.height * (0.72 + Math.random() * 0.2),
              vx: (Math.random() - 0.5) * 0.5,
              vy: -(2.4 + Math.random() * 2.8),
              size: 2.2 + Math.random() * 2.8,
              alpha: 0.72,
              life: 0,
              maxLife: 28 + Math.random() * 18,
              kind: 'FLAME',
            });
          }
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life += 1;
        const progress = p.life / p.maxLife;
        const opacity = (1 - progress) * p.alpha;
        const color = i % 3 === 0 ? activeForm.auraSecondary : activeForm.auraColor;

        if (p.kind === 'GUST') {
          ctx.beginPath();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.globalAlpha = Math.max(0, opacity);
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 5.5, p.y - p.vy * 4);
          ctx.stroke();
        } else if (p.kind === 'FLAME') {
          const streakLen = 10 + (1 - progress) * 16;
          ctx.beginPath();
          ctx.strokeStyle = color;
          ctx.lineWidth = p.size * (1 - progress * 0.45);
          ctx.lineCap = 'round';
          ctx.globalAlpha = Math.max(0, opacity * 0.85);
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 1.5, p.y + streakLen);
          ctx.stroke();

          ctx.beginPath();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = Math.max(0.8, p.size * 0.35);
          ctx.globalAlpha = Math.max(0, opacity * 0.6);
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x, p.y + streakLen * 0.45);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - progress * 0.35), 0, Math.PI * 2);
          ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : color;
          ctx.globalAlpha = Math.max(0, opacity);
          ctx.fill();
        }

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
        }
      }

      if ((activeForm.hasLightning || showShockwave) && Math.random() < 0.24) {
        const pts: Array<[number, number]> = [];
        let lx = canvas.width * (0.24 + Math.random() * 0.52);
        let ly = canvas.height * (0.2 + Math.random() * 0.52);
        pts.push([lx, ly]);
        for (let seg = 0; seg < 4; seg++) {
          lx += (Math.random() - 0.5) * 36;
          ly += (Math.random() - 0.5) * 34;
          pts.push([lx, ly]);
        }

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = 0.88;
        ctx.strokeStyle = activeForm.auraSecondary || activeForm.auraColor;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
        ctx.stroke();

        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        lastRenderTime = 0;
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeForm, showShockwave]);

  // Status labels — reflect King Yemma / HFIL / Otherworld Spirit state
  const soulAlignment = player.alignment ?? getDefaultAlignmentForRace(player.raceId);
  const deadTitle = !player.isDead
    ? null
    : player.yemmaVerdict === 'PENDING'
    ? 'Awaiting King Yemma'
    : player.yemmaVerdict === 'HFIL'
    ? 'Condemned to HFIL'
    : 'Otherworld Spirit';
  const activeMentorMods = getActiveMentorModifiers(player);
  const activeFusion = getActiveFusionConfig(player);
  const activeTitles = [
    activeFusion ? `${activeFusion.name} (${activeFusion.multiplier}x)` : null,
    player.isOmniKing ? 'New Omni-King' : null,
    player.isGrandPriest ? 'New Grand Priest' : null,
    player.hasGodhood ? 'Godhood' : null,
    player.hasImmortality ? 'Immortal' : null,
    deadTitle,
    isSaiyanBloodline && player.hasLegendaryBloodline ? 'Legendary Bloodline' : null,
  ].filter(Boolean) as string[];

  return (
    <aside className="flex flex-col gap-4">
      <div
        className={`relative overflow-hidden rounded-xl border bg-[#0D1320] ${activeForm.borderGlow} ${
          isShaking ? 'animate-saiyan-shake' : ''
        }`}
      >
        {/* Background Chamber / Arena */}
        <div className="relative h-56 sm:h-64 xl:h-72 w-full overflow-hidden bg-[#070B14]">
          {!bgFailed ? (
            <img
              src={bgImage}
              alt="Warrior Training Background"
              referrerPolicy="no-referrer"
              onError={() => setBgFailed(true)}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
            />
          ) : (
            <div className="pointer-events-none absolute inset-0 h-full w-full bg-gradient-to-b from-slate-800 to-slate-950" />
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/25 to-[#070B14]/45" />

          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background:
                activeForm.id === 'ssb_kaioken'
                  ? `radial-gradient(ellipse at 50% 62%, ${activeForm.auraColor}52 0%, ${activeForm.auraSecondary}42 36%, transparent 72%)`
                  : `radial-gradient(ellipse at 50% 62%, ${activeForm.auraColor}48 0%, ${activeForm.auraSecondary}22 38%, transparent 70%)`,
            }}
          />
          {activeForm.multiplier > 1 && (
            <div
              className="pointer-events-none absolute inset-x-10 bottom-0 h-56 opacity-45 animate-ki-flame-inner"
              style={{
                background: `radial-gradient(ellipse at 50% 88%, ${activeForm.auraSecondary}48 0%, ${activeForm.auraColor}20 45%, transparent 75%)`,
              }}
            />
          )}

          <canvas
            ref={canvasRef}
            width={360}
            height={320}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {showShockwave && (
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 animate-shockwave"
              style={{ borderColor: activeForm.auraColor }}
            />
          )}

          {/* Fighter Live Stage / Artwork */}
          <div className="relative z-10 flex h-full w-full flex-col justify-between p-3">
            <div className="flex items-center justify-between gap-2">
              {resolvedPoseLabel ? (
                <span className="text-[11px] font-semibold tracking-wide text-amber-300 drop-shadow truncate">
                  {resolvedPoseLabel}
                </span>
              ) : (
                <span className="text-[11px] font-medium text-slate-300 drop-shadow">
                  Live Training Stage
                </span>
              )}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleCycleTrainPreview}
                  className="rounded border border-slate-700/80 bg-slate-900/85 px-2 py-0.5 text-[10px] font-semibold text-sky-300 hover:border-sky-400/70 hover:text-white transition-colors whitespace-nowrap"
                >
                  Train
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerStagePreview(
                      'TRANSFORMING',
                      `Transforming · ${activeForm.shortName}`,
                      2600
                    )
                  }
                  className="rounded border border-slate-700/80 bg-slate-900/85 px-2 py-0.5 text-[10px] font-semibold text-amber-300 hover:border-amber-400/70 hover:text-white transition-colors whitespace-nowrap"
                >
                  Transform
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStageViewMode((m) => (m === 'ANIMATED' ? 'PORTRAIT' : 'ANIMATED'))
                  }
                  className="rounded border border-slate-700/80 bg-slate-900/85 px-2 py-0.5 text-[10px] font-semibold text-slate-300 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap"
                >
                  {stageViewMode === 'ANIMATED' ? 'Art' : 'Live'}
                </button>
              </div>
            </div>

            <div className="relative flex flex-1 items-end justify-center pb-0.5 min-h-0">
              {stageViewMode === 'ANIMATED' ? (
                <div className="h-44 w-52 sm:h-52 sm:w-60 xl:h-56 xl:w-64 flex items-center justify-center drop-shadow-[0_12px_20px_rgba(0,0,0,0.8)]">
                  <AnimatedWarriorSprite
                    player={player}
                    form={activeForm}
                    pose={resolvedPose}
                    weightLbs={resolvedWeightLbs}
                    inGravityChamber={bgImage === ASSETS.dojoChamber}
                    clothingOverride={
                      bgImage === ASSETS.dojoChamber
                        ? undefined
                        : activeTab === 'BATTLES' || activeTab === 'TOURNAMENT'
                        ? getEffectiveBattleClothing(player)
                        : activeTab === 'OTHERWORLD'
                        ? getEffectiveAfterlifeClothing(player)
                        : undefined
                    }
                    compact
                  />
                </div>
              ) : !imgFailed ? (
                <div className="h-44 w-44 sm:h-48 sm:w-48 overflow-hidden rounded-lg border border-slate-700/70 bg-slate-950/75 shadow-lg">
                  <img
                    src={activeForm.imageSrc}
                    alt={activeForm.name}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    style={{ filter: activeForm.imageFilter }}
                    className="h-full w-full object-cover transition-transform duration-300"
                  />
                </div>
              ) : (
                <div className="flex h-44 w-44 flex-col items-center justify-center gap-2 rounded-lg border border-slate-700/70 bg-slate-950/75 text-slate-300">
                  <Sparkles className="h-10 w-10 text-amber-400" />
                  <span className="font-display text-lg tracking-wide">{activeForm.name}</span>
                </div>
              )}
            </div>

            <div className="flex items-baseline justify-between gap-2 pt-1">
              <span className={`font-display text-xl tracking-wide drop-shadow ${activeForm.accentText} truncate`}>
                {activeForm.name}
              </span>
              <span className="font-mono-tabular text-xs font-semibold text-slate-100 drop-shadow whitespace-nowrap shrink-0">
                {formatFormMultiplier(activeForm.multiplier)}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Wardrobe & Gravity Chamber / Battle Clothing Strip */}
        {onUpdateChamberClothing && (() => {
          const isChamber = bgImage === ASSETS.dojoChamber;
          const isBattle = activeTab === 'BATTLES';
          const isTournament = activeTab === 'TOURNAMENT';
          const isAfterlife = activeTab === 'OTHERWORLD';
          const showGearStrip = isChamber || isBattle || isTournament || isAfterlife;
          const cloth = isChamber
            ? getEffectiveChamberClothing(player)
            : isAfterlife
            ? getEffectiveAfterlifeClothing(player)
            : getEffectiveBattleClothing(player);
          const clothField = isChamber
            ? 'chamberClothing'
            : isAfterlife
            ? 'afterlifeClothing'
            : 'battleClothing';
          const getTargetCloth = (prev: PlayerProgress) =>
            isChamber
              ? getEffectiveChamberClothing(prev)
              : isAfterlife
              ? getEffectiveAfterlifeClothing(prev)
              : getEffectiveBattleClothing(prev);
          const gearHeading = isChamber
            ? 'Gravity Chamber Gear'
            : isAfterlife
            ? 'Afterlife Gear'
            : isTournament
            ? 'Tournament Gear'
            : 'Battle Gear';

          const togglePiece = (
            key: 'shirt' | 'armor' | 'shortsMode' | 'wristbands' | 'boots' | 'scouter'
          ) => {
            onUpdateChamberClothing((prev) => {
              const curr = getTargetCloth(prev);
              const nextVal = !curr[key];
              const updates: Partial<PlayerProgress> = {
                [clothField]: { ...curr, [key]: nextVal },
              };
              if (key === 'armor' && nextVal && (!prev.saiyanArmorStyle || prev.saiyanArmorStyle === 'none')) {
                updates.saiyanArmorStyle = 'armor_classic';
              }
              if (key === 'wristbands' && nextVal && (!prev.wristbandStyle || prev.wristbandStyle === 'none')) {
                updates.wristbandStyle = 'turtle_bands';
              }
              if (key === 'boots' && nextVal && (!prev.bootStyle || prev.bootStyle === 'none')) {
                updates.bootStyle = 'martial_boots';
              }
              if (key === 'scouter' && nextVal && (!prev.scouterStyle || prev.scouterStyle === 'none')) {
                updates.scouterStyle = 'scouter_classic';
              }
              return updates;
            });
          };

          const eras: DragonBallOutfitEra[] = ['DB', 'DBZ', 'DBGT', 'DBS'];
          return (
            <div className="border-t border-slate-800/90 bg-[#090E19] px-3 sm:px-4 py-2 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="stage-quick-outfit"
                  className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 shrink-0"
                >
                  <Shirt className="h-3.5 w-3.5 text-amber-400" />
                  Outfit
                </label>
                <select
                  id="stage-quick-outfit"
                  value={player.outfitStyle ?? 'turtle_gi'}
                  onChange={(e) => {
                    const opt = OUTFIT_STYLE_OPTIONS.find((o) => o.id === e.target.value);
                    if (!opt) return;
                    onUpdateChamberClothing((prev) =>
                      buildOutfitSwitchPatch(prev, opt, 'BOTH')
                    );
                  }}
                  className="flex-1 min-w-0 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-white focus:border-amber-400 focus:outline-none"
                >
                  {eras.map((era) => (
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

              {showGearStrip && (
                <>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {gearHeading}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateChamberClothing((prev) => ({
                            [clothField]: {
                              ...getTargetCloth(prev),
                              shirt: false,
                              armor: false,
                              shortsMode: true,
                              wristbands: false,
                              boots: false,
                              scouter: false,
                            },
                          }))
                        }
                        className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-slate-300 hover:border-rose-400/70 hover:text-white transition-colors"
                      >
                        Strip All
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateChamberClothing((prev) => ({
                            wristbandStyle:
                              prev.wristbandStyle && prev.wristbandStyle !== 'none'
                                ? prev.wristbandStyle
                                : 'turtle_bands',
                            bootStyle:
                              prev.bootStyle && prev.bootStyle !== 'none'
                                ? prev.bootStyle
                                : 'martial_boots',
                            [clothField]: {
                              ...getTargetCloth(prev),
                              shirt: !isBareTorsoOutfitId(prev.outfitStyle),
                              armor: Boolean(prev.saiyanArmorStyle && prev.saiyanArmorStyle !== 'none'),
                              shortsMode: isShortsOutfitId(prev.outfitStyle),
                              wristbands: true,
                              boots: true,
                            },
                          }))
                        }
                        className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-amber-300 hover:border-amber-400/70 hover:text-white transition-colors"
                      >
                        Full Gear
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { key: 'shirt' as const, label: cloth.shirt ? 'Shirt: On' : 'Shirt: Off', active: cloth.shirt },
                      { key: 'armor' as const, label: cloth.armor ? 'Armor: On' : 'Armor: Off', active: cloth.armor },
                      { key: 'shortsMode' as const, label: cloth.shortsMode ? 'Shorts' : 'Gi Pants', active: cloth.shortsMode },
                      { key: 'wristbands' as const, label: cloth.wristbands ? 'Bands: On' : 'Bands: Off', active: cloth.wristbands },
                      { key: 'boots' as const, label: cloth.boots ? 'Boots: On' : 'Barefoot', active: cloth.boots },
                      { key: 'scouter' as const, label: cloth.scouter ? 'Scouter: On' : 'Scouter: Off', active: cloth.scouter },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => togglePiece(item.key)}
                        className={`rounded border px-1.5 py-1 text-[10px] font-semibold transition-colors whitespace-nowrap truncate ${
                          item.active
                            ? 'border-amber-400/70 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                            : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })()}

        {/* Scouter Readout & Form Quick Switcher */}
        <div className="border-t border-slate-800/90 bg-[#0D1320] p-3 sm:p-4 space-y-3">
          <div className="border-b border-slate-800/80 pb-2.5 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-lg tracking-wide text-white truncate">
                {player.warriorName}
              </p>
              <span className="font-mono-tabular text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                Year {player.worldYear}
              </span>
            </div>
            <p className={`text-xs font-medium ${race.accentText}`}>
              {race.name}
              {isSaiyanBloodline && saiyanClassMeta ? ` · ${saiyanClassMeta.shortLabel}` : ''} ·{' '}
              <span className={soulAlignment === 'EVIL' ? 'text-rose-300' : 'text-emerald-300'}>
                {soulAlignment === 'EVIL' ? 'Evil' : 'Good'}
              </span>{' '}
              · {getPlayerAge(player)} yrs
              {player.hasGodhood || player.hasImmortality
                ? ' (Ageless)'
                : effectiveStats.ageVitality.isTransformLockedByAge
                ? ' (Forms Sealed)'
                : effectiveStats.ageVitality.isStatDeclining
                ? ' (Aging)'
                : ''}
            </p>
            {activeTitles.length > 0 && (
              <p className="text-[11px] font-semibold text-cyan-300">
                {activeTitles.join(' · ')}
              </p>
            )}
            <p className="text-[11px] text-slate-400">
              {activeGalaxyPlanet.name.split(' (')[0]} · {activeKaiPlanet.name.split(' (')[0]}
              {activeMentorMods.mentor
                ? ` · Master: ${activeMentorMods.mentor.name} (Lv ${activeMentorMods.bondLevel})`
                : ''}
            </p>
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
              {effectivePL > ZENO_BOSS_POWER_LEVEL && (
                <p className="text-[11px] font-semibold text-amber-300">
                  Surpasses Zeno (950T) · 990T Ceiling
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-slate-400">Base Power · Max HP</p>
              <p className="font-mono-tabular text-sm font-semibold text-slate-200">
                {formatPowerNumber(player.basePowerLevel)} ·{' '}
                <span className="text-rose-300">
                  {formatPowerNumber(computePlayerMaxHp(player))} HP
                </span>
              </p>
            </div>
          </div>

          {/* Ki Power Level Suppression Controls */}
          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <EyeOff
                  className={`h-3.5 w-3.5 ${isSuppressed ? 'text-sky-400' : 'text-slate-400'}`}
                />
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
            <span>
              Zeni:{' '}
              <strong className="font-mono-tabular text-slate-200">
                {player.zeni.toLocaleString()}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Senzu:{' '}
              <strong className="font-mono-tabular text-emerald-400">
                {player.senzuBeans}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Wins:{' '}
              <strong className="font-mono-tabular text-rose-300">
                {player.totalBattlesWon}
              </strong>
            </span>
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
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-300">Active Transformation</p>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('FORMS')}
                  className="text-xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-2 whitespace-nowrap shrink-0"
                >
                  Manage All Forms
                </button>
              )}
            </div>
            {effectiveStats.ageVitality.isTransformLockedByAge && (
              <p className="mb-2 rounded-md border border-rose-500/40 bg-rose-950/25 px-2.5 py-1.5 text-[11px] font-medium text-rose-200">
                Past age {AGE_TRANSFORMATION_LOCK_AGE}: transformations sealed due to age. Reset age in Races or wish for Youth!
              </p>
            )}
            <div className="grid grid-cols-2 gap-1.5">
              {raceForms
                .filter((f) => player.unlockedForms.includes(f.id))
                .map((rawForm) => {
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
                          ? `${formatFormMultiplier(form.multiplier)} · ${attempt.successChance}%`
                          : formatFormMultiplier(form.multiplier)}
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
                <div className="grid grid-cols-4 gap-1">
                  {availableKaiokenMults.map((mult) => {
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
          <div className="space-y-2 border-t border-slate-800/80 pt-3">
            {effectiveStats.ageVitality.isStatDeclining && (
              <p className="text-[11px] font-medium text-amber-300">
                Age {effectiveStats.ageVitality.age} Vitality Penalty: -
                {effectiveStats.ageVitality.statLossPct}% STR, KI, SPD, END
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center justify-between rounded-md border border-slate-800/80 bg-[#070B14] px-2.5 py-1.5 text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Swords className="h-3.5 w-3.5 text-amber-400" />
                  Strength
                </span>
                <span className="font-mono-tabular font-semibold text-slate-100">
                  {effectiveStats.strength.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md border border-slate-800/80 bg-[#070B14] px-2.5 py-1.5 text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Zap className="h-3.5 w-3.5 text-sky-400" />
                  Ki Control
                </span>
                <span className="font-mono-tabular font-semibold text-slate-100">
                  {effectiveStats.kiControl.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md border border-slate-800/80 bg-[#070B14] px-2.5 py-1.5 text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Wind className="h-3.5 w-3.5 text-emerald-400" />
                  Speed
                </span>
                <span className="font-mono-tabular font-semibold text-slate-100">
                  {effectiveStats.speed.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md border border-slate-800/80 bg-[#070B14] px-2.5 py-1.5 text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Shield className="h-3.5 w-3.5 text-rose-400" />
                  Endurance
                </span>
                <span className="font-mono-tabular font-semibold text-slate-100">
                  {effectiveStats.endurance.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
});
