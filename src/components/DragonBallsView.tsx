import React, { useEffect, useState } from 'react';
import { Crown, Radar, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  ASSETS,
  EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE,
  ZENO_BOSS_POWER_LEVEL,
  formatDurationClock,
  formatPowerNumber,
  getEffectivePowerLevel,
  isEarthDragonBallsStone,
} from '../data/gameData';
import { DragonType, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';

export type DragonWishId =
  | 'STRONGER_THAN_ZENO'
  | 'GODHOOD'
  | 'IMMORTALITY'
  | 'REMOVE_GODHOOD'
  | 'REMOVE_IMMORTALITY'
  | 'REVIVE_AFTERLIFE'
  | 'YOUTH_18'
  | 'UNLOCK_SUPER_SAIYAN'
  | 'SURGE_POWER'
  | 'FORTUNE_SENZU'
  | 'RESET_POWER_LEVEL'
  | 'RESTORE_DESTROYED_PLANETS';

interface DragonBallsViewProps {
  player: PlayerProgress;
  nowMs: number;
  onSearchDragonBalls: (dragonType: DragonType) => { summary: string } | void;
  onGrantWish: (dragonType: DragonType, wishId: DragonWishId) => void;
}

interface DragonSetMeta {
  type: DragonType;
  shortTitle: string;
  dragonName: string;
  dragonTitle: string;
  subtitle: string;
  summonQuote: string;
  grantQuote: string;
  imageSrc: string;
  accentText: string;
  borderColor: string;
  auraGradient: string;
  orbColorA: string;
  orbColorB: string;
}

const DRAGON_SETS: DragonSetMeta[] = [
  {
    type: 'EARTH',
    shortTitle: 'Earth Shenron',
    dragonName: 'Shenron (Earth Dragon Balls)',
    dragonTitle: 'Eternal Dragon of Earth',
    subtitle: 'Turns to stone for 15 min after 5 wishes.',
    summonQuote: 'Speak your wish now. Any one desire within my power shall be granted.',
    grantQuote: 'Your wish has been granted. Farewell—until the seven spheres reunite!',
    imageSrc: ASSETS.shenronDragon,
    accentText: 'text-emerald-300',
    borderColor: 'border-emerald-500/55',
    auraGradient: 'from-emerald-950/90 via-slate-950 to-amber-950/60',
    orbColorA: '#FDE047',
    orbColorB: '#EA580C',
  },
  {
    type: 'NAMEK',
    shortTitle: 'Namek Porunga',
    dragonName: 'Porunga (Namekian Dragon Balls)',
    dragonTitle: 'Giant Namekian Dragon of Dreams',
    subtitle: 'Towering Namekian dragon — grants wishes cleanly with no Earth stone timer.',
    summonQuote: 'Takkaraputo popporunga pupirittoparo! Speak your wish, mortal!',
    grantQuote: 'It is done! The giant Namekian Dragon Balls scatter across the emerald skies.',
    imageSrc: ASSETS.porungaDragon,
    accentText: 'text-teal-300',
    borderColor: 'border-teal-500/55',
    auraGradient: 'from-teal-950/90 via-slate-950 to-emerald-950/60',
    orbColorA: '#FDBA74',
    orbColorB: '#C2410C',
  },
  {
    type: 'SUPER',
    shortTitle: 'Super Shenron',
    dragonName: 'Super Shenron (Super Dragon Balls)',
    dragonTitle: 'Divine Cosmic Dragon of the Gods',
    subtitle: 'Planet-sized golden spheres spanning Universes 6 & 7.',
    summonQuote: 'Speak your wish across the twelve universes in the tongue of the gods.',
    grantQuote: 'Your cosmic decree is fulfilled—Super Shenron dissolves back into galaxy light.',
    imageSrc: ASSETS.superShenronDragon,
    accentText: 'text-amber-300',
    borderColor: 'border-amber-400/70',
    auraGradient: 'from-amber-950/85 via-slate-950 to-violet-950/75',
    orbColorA: '#FEF08A',
    orbColorB: '#CA8A04',
  },
];

const STAR_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [35, 38],
    [65, 62],
  ],
  3: [
    [50, 29],
    [33, 64],
    [67, 64],
  ],
  4: [
    [34, 34],
    [66, 34],
    [34, 66],
    [66, 66],
  ],
  5: [
    [50, 26],
    [28, 44],
    [72, 44],
    [36, 70],
    [64, 70],
  ],
  6: [
    [50, 50],
    [50, 24],
    [72, 37],
    [72, 63],
    [50, 76],
    [28, 37],
  ],
  7: [
    [50, 50],
    [50, 23],
    [73, 36],
    [73, 64],
    [50, 77],
    [27, 64],
    [27, 36],
  ],
};

const DragonBallOrb: React.FC<{
  star: number;
  collected: boolean;
  isStone: boolean;
  meta: DragonSetMeta;
  sizePx?: number;
}> = ({ star, collected, isStone, meta, sizePx = 56 }) => {
  const stars = STAR_POSITIONS[star] ?? STAR_POSITIONS[1];

  return (
    <div
      className={`relative flex items-center justify-center rounded-full border transition-transform duration-200 ${
        collected && !isStone ? 'scale-100' : 'opacity-65'
      }`}
      style={{
        width: sizePx,
        height: sizePx,
        borderColor: isStone
          ? '#475569'
          : collected
          ? meta.orbColorA
          : '#1E293B',
        background: isStone
          ? 'radial-gradient(circle at 32% 28%, #94A3B8 0%, #475569 65%, #1E293B 100%)'
          : collected
          ? `radial-gradient(circle at 32% 28%, #FFFBEB 0%, ${meta.orbColorA} 32%, ${meta.orbColorB} 88%, #7C2D12 100%)`
          : 'radial-gradient(circle at 32% 28%, #1E293B 0%, #0F172A 70%, #050810 100%)',
        boxShadow:
          collected && !isStone
            ? `0 0 18px ${meta.orbColorB}88`
            : 'none',
      }}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        {/* Specular Crystal Highlight */}
        <ellipse cx="34" cy="26" rx="14" ry="8" fill="#FFFFFF" opacity={collected ? 0.45 : 0.14} transform="rotate(-24 34 26)" />
        {/* Inner Red Stars */}
        {stars.map(([cx, cy], idx) => (
          <polygon
            key={idx}
            points="0,-8 2.2,-2.5 8,-2.5 3.3,1.2 5,6.8 0,3.4 -5,6.8 -3.3,1.2 -8,-2.5 -2.2,-2.5"
            transform={`translate(${cx}, ${cy}) scale(${star >= 6 ? 0.92 : 1.05})`}
            fill={isStone ? '#334155' : collected ? '#DC2626' : '#334155'}
          />
        ))}
      </svg>
    </div>
  );
};

const DragonFallbackArt: React.FC<{ meta: DragonSetMeta }> = ({ meta }) => {
  const scaleFill =
    meta.type === 'SUPER' ? '#FACC15' : meta.type === 'NAMEK' ? '#14B8A6' : '#22C55E';
  const bellyFill =
    meta.type === 'SUPER' ? '#FEF08A' : meta.type === 'NAMEK' ? '#99F6E4' : '#FDE68A';

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center bg-gradient-to-b ${meta.auraGradient}`}
    >
      <svg viewBox="0 0 320 180" className="h-full w-full max-h-full" aria-hidden="true">
        <defs>
          <radialGradient id={`beam-${meta.type}`} cx="50%" cy="85%" r="70%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#050810" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="180" fill={`url(#beam-${meta.type})`} />
        <path
          d="M 85 155 C 55 110, 110 85, 160 88 C 215 92, 265 115, 232 155"
          fill="none"
          stroke={scaleFill}
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M 85 155 C 55 110, 110 85, 160 88 C 215 92, 265 115, 232 155"
          fill="none"
          stroke={bellyFill}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="6 6"
        />
        {/* Horns */}
        <path d="M 142 46 L 122 18 L 138 30 L 130 14" fill="none" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
        <path d="M 178 46 L 198 18 L 182 30 L 190 14" fill="none" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
        {/* Dragon Head */}
        <polygon points="134,42 186,42 174,84 146,84" fill={scaleFill} stroke="#0F172A" strokeWidth="2" />
        {/* Glowing Red Eyes */}
        <ellipse cx="148" cy="57" rx="6" ry="3.5" fill="#EF4444" />
        <ellipse cx="172" cy="57" rx="6" ry="3.5" fill="#EF4444" />
      </svg>
    </div>
  );
};

interface ActiveSummonVisual {
  meta: DragonSetMeta;
  wishTitle: string;
  wishDescription: string;
}

export const DragonBallsView: React.FC<DragonBallsViewProps> = ({
  player,
  nowMs,
  onSearchDragonBalls,
  onGrantWish,
}) => {
  const [selectedSet, setSelectedSet] = useState<DragonType>('EARTH');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [summoningWish, setSummoningWish] = useState(false);
  const [activeSummonVisual, setActiveSummonVisual] = useState<ActiveSummonVisual | null>(null);
  const [radarMessage, setRadarMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!activeSummonVisual) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveSummonVisual(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSummonVisual]);

  const effectivePL = getEffectivePowerLevel(player);
  const exceedsZeno = effectivePL > ZENO_BOSS_POWER_LEVEL;

  const earthStone = isEarthDragonBallsStone(player);
  const earthStoneSecLeft =
    earthStone && player.dragonBallsStoneUntil
      ? Math.max(0, Math.ceil((player.dragonBallsStoneUntil - nowMs) / 1000))
      : 0;

  const collectedBalls =
    selectedSet === 'EARTH'
      ? player.dragonBallsCollected
      : selectedSet === 'NAMEK'
      ? player.namekDragonBallsCollected
      : player.superDragonBallsCollected;

  const currentMeta = DRAGON_SETS.find((d) => d.type === selectedSet) ?? DRAGON_SETS[0];
  const allSevenCollected = collectedBalls.length >= 7;
  const isCurrentSetStone = selectedSet === 'EARTH' && earthStone;
  const canSummon = allSevenCollected && !isCurrentSetStone;

  const handleRadarSearch = () => {
    soundEngine.playClick();
    const res = onSearchDragonBalls(selectedSet);
    if (res && typeof res.summary === 'string') {
      setRadarMessage(res.summary);
    }
  };

  const wishes: Array<{
    id: DragonWishId;
    title: string;
    description: string;
    disabled?: boolean;
    disabledReason?: string;
    highlight?: boolean;
  }> = [
    {
      id: 'STRONGER_THAN_ZENO',
      title: 'Become Stronger Than Zeno',
      description: `Elevates your Base Power Level to the 990.00T limit, surpassing Grand Zeno (${formatPowerNumber(
        ZENO_BOSS_POWER_LEVEL
      )} PL) so you can defeat Zeno in battle and claim the Omni-King throne.`,
      highlight: true,
    },
    {
      id: 'GODHOOD',
      title: 'Ascend to Godhood',
      description:
        'Halts mortal aging forever, preserves all transformations past age 90, and surges Base PL by +35%.',
      disabled: player.hasGodhood,
      disabledReason: 'Godhood Already Attained',
    },
    {
      id: 'IMMORTALITY',
      title: 'Grant Eternal Immortality',
      description: 'Grants ageless eternal youth so age never weakens your body or stats.',
      disabled: player.hasImmortality,
      disabledReason: 'Already Immortal',
    },
    {
      id: 'REMOVE_GODHOOD',
      title: 'Relinquish Divine Godhood',
      description: 'Give up divine godhood and return to mortal status.',
      disabled: !player.hasGodhood,
      disabledReason: 'Godhood Not Active',
    },
    {
      id: 'REMOVE_IMMORTALITY',
      title: 'Relinquish Eternal Immortality',
      description: 'Give up eternal immortality and return to normal mortal aging.',
      disabled: !player.hasImmortality,
      disabledReason: 'Immortality Not Active',
    },
    {
      id: 'REVIVE_AFTERLIFE',
      title: player.yemmaVerdict === 'HFIL' ? 'Resurrect From HFIL' : 'Revive From Afterlife',
      description:
        player.yemmaVerdict === 'HFIL'
          ? 'The ONLY way out of HFIL! Resurrects your condemned soul directly back to the living world.'
          : 'Immediately resurrects you to the mortal world (skipping the 30-minute Afterlife wait) and removes Otherworld Spirit.',
      disabled: !player.isDead,
      disabledReason: 'Only Needed When Dead',
      highlight: player.isDead,
    },
    {
      id: 'YOUTH_18',
      title: 'Restore Youth (Age 18)',
      description: 'Resets biological age to 18 and unseals any age-locked transformations.',
    },
    {
      id: 'UNLOCK_SUPER_SAIYAN',
      title: 'Unlock Super Saiyan Awakening',
      description: 'Break through genetic boundaries to unlock the Super Saiyan transformation via Dragon Balls.',
      disabled: (player.raceId !== 'saiyan' && player.raceId !== 'half_saiyan') || player.canAccessSuperSaiyan,
      disabledReason: player.canAccessSuperSaiyan ? 'Super Saiyan Already Accessible' : 'Only for Saiyan / Half-Breed',
      highlight: (player.raceId === 'saiyan' || player.raceId === 'half_saiyan') && !player.canAccessSuperSaiyan,
    },
    {
      id: 'SURGE_POWER',
      title: 'Unleash Limitless Potential',
      description:
        selectedSet === 'SUPER'
          ? '+65% Base PL, +140 all stats & +100 Form Mastery XP.'
          : selectedSet === 'NAMEK'
          ? '+45% Base PL, +75 all stats & +60 Form Mastery XP.'
          : '+30% Base PL, +45 all stats & +40 Form Mastery XP.',
    },
    {
      id: 'FORTUNE_SENZU',
      title: 'Zeni & Senzu Blessing',
      description:
        selectedSet === 'SUPER'
          ? 'Grants 3,000,000 Zeni & 10 Senzu Beans.'
          : selectedSet === 'NAMEK'
          ? 'Grants 750,000 Zeni & 6 Senzu Beans.'
          : 'Grants 250,000 Zeni & 4 Senzu Beans.',
    },
    {
      id: 'RESTORE_DESTROYED_PLANETS',
      title: 'Restore Destroyed Planets',
      description:
        (player.destroyedGalaxyPlanetIds?.length ?? 0) > 0
          ? `Brings back all ${player.destroyedGalaxyPlanetIds?.length ?? 0} destroyed planet${
              (player.destroyedGalaxyPlanetIds?.length ?? 0) > 1 ? 's' : ''
            } in the galaxy. Only Namekian Porunga or Super Shenron can fulfill this wish.`
          : 'Restores obliterated planets across the galaxy. Only Namekian (Porunga) or Super Dragon Balls can grant this wish.',
      disabled: selectedSet === 'EARTH' || (player.destroyedGalaxyPlanetIds?.length ?? 0) === 0,
      disabledReason:
        selectedSet === 'EARTH'
          ? 'Namek or Super Dragon Balls Only'
          : 'No Destroyed Planets',
      highlight: selectedSet !== 'EARTH' && (player.destroyedGalaxyPlanetIds?.length ?? 0) > 0,
    },
    {
      id: 'RESET_POWER_LEVEL',
      title: 'Reset Power Level & Stats to 1,500',
      description:
        'Resets Base Power Level to 1,500 and resets all combat stats (Strength, Ki Control, Speed, Endurance & Max Ki) back to starting levels.',
    },
  ];

  const handleMakeWish = (wish: (typeof wishes)[number]) => {
    if (!canSummon) return;
    soundEngine.playTransform();
    setSummoningWish(true);
    setActiveSummonVisual({
      meta: currentMeta,
      wishTitle: wish.title,
      wishDescription: wish.description,
    });
    onGrantWish(selectedSet, wish.id);
    window.setTimeout(() => setSummoningWish(false), 1400);
  };

  return (
    <div className="space-y-5">
      {/* Visual Eternal Dragon Summoning Stage */}
      <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#0D1320]">
        {/* Top Control & Dragon Selector Ribbon */}
        <div className="p-5 border-b border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
              <Sparkles className="h-4 w-4" />
              Earth Shenron · Namek Porunga · Super Shenron
            </span>
            <span
              className={`font-mono-tabular font-semibold ${
                exceedsZeno ? 'text-amber-300' : 'text-slate-300'
              }`}
            >
              {exceedsZeno
                ? `Scouter Exceeds Zeno (${formatPowerNumber(effectivePL)} > ${formatPowerNumber(
                    ZENO_BOSS_POWER_LEVEL
                  )})`
                : `Zeno Benchmark: ${formatPowerNumber(ZENO_BOSS_POWER_LEVEL)} PL`}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl tracking-wide text-white [text-wrap:balance]">
              Dragon Balls &amp; Eternal Dragons
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {DRAGON_SETS.map((d) => {
                const active = selectedSet === d.type;
                const count =
                  d.type === 'EARTH'
                    ? player.dragonBallsCollected.length
                    : d.type === 'NAMEK'
                    ? player.namekDragonBallsCollected.length
                    : player.superDragonBallsCollected.length;
                return (
                  <button
                    key={d.type}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedSet(d.type);
                    }}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : 'border border-slate-700 bg-[#070B14] text-slate-200 hover:border-amber-400/60'
                    }`}
                  >
                    {d.shortTitle} ({count}/7)
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Visual Dragon Showcase Backdrop (Updates per Earth / Namekian / Super Dragon Balls) */}
        <div className="relative aspect-[16/9] max-h-[200px] sm:max-h-[280px] lg:max-h-[320px] w-full overflow-hidden bg-[#050810]">
          {!failedImages[currentMeta.type] ? (
            <img
              src={currentMeta.imageSrc}
              alt={currentMeta.dragonName}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [currentMeta.type]: true }))
              }
              className={`h-full w-full object-cover object-center transition-all duration-700 ${
                isCurrentSetStone
                  ? 'grayscale opacity-35 scale-100'
                  : canSummon
                  ? 'opacity-100 scale-[1.02] brightness-110'
                  : 'opacity-45 brightness-75'
              } ${summoningWish ? 'scale-105 brightness-125' : ''}`}
            />
          ) : (
            <DragonFallbackArt meta={currentMeta} />
          )}

          {/* Measured Contrast Scrim */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050810] via-[#050810]/30 to-transparent" />
          {summoningWish && (
            <div className="pointer-events-none absolute inset-0 bg-amber-400/25 animate-shenron-flash" />
          )}

          {/* Dragon Status & Spoken Invocation Overlay */}
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-1">
              <p className={`text-xs font-bold tracking-wide ${currentMeta.accentText}`}>
                {currentMeta.dragonTitle}
                <span aria-hidden="true"> · </span>
                <span className="font-mono-tabular">
                  {isCurrentSetStone
                    ? `Dormant Stone (${formatDurationClock(earthStoneSecLeft)})`
                    : canSummon
                    ? 'Eternal Dragon Awakened!'
                    : `${collectedBalls.length} / 7 Dragon Balls Collected`}
                </span>
              </p>
              <p className="text-sm sm:text-base font-medium text-white">
                {canSummon
                  ? `“${currentMeta.summonQuote}”`
                  : isCurrentSetStone
                  ? 'Earth’s spheres are turned to stone while Shenron rests.'
                  : `Gather all 7 ${currentMeta.shortTitle} spheres to darken the sky and summon ${
                      selectedSet === 'EARTH'
                        ? 'Shenron'
                        : selectedSet === 'NAMEK'
                        ? 'Porunga'
                        : 'Super Shenron'
                    }.`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Ball Tracker & Dragon Radar */}
      <section className={`rounded-xl border bg-[#0D1320] p-3.5 sm:p-5 space-y-4 ${currentMeta.borderColor}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className={`font-display text-2xl tracking-wide ${currentMeta.accentText}`}>
              {currentMeta.dragonName}
            </h3>
            <p className="text-xs text-slate-400">
              {currentMeta.subtitle}
              {selectedSet === 'EARTH' && !earthStone && (
                <>
                  {' '}
                  · Earth Summon Charge:{' '}
                  <strong className="font-mono-tabular text-slate-200">
                    {EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE - player.earthDragonBallUses} /{' '}
                    {EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE}
                  </strong>{' '}
                  remaining before stone rest.
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            disabled={allSevenCollected || isCurrentSetStone || (!player.hasGodhood && !player.hasImmortality && player.stamina < 12)}
            onClick={handleRadarSearch}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
          >
            <Radar className="h-3.5 w-3.5" />
            {isCurrentSetStone
              ? `Turned to Stone (${formatDurationClock(earthStoneSecLeft)})`
              : allSevenCollected
              ? 'All 7 Collected — Choose a Wish Below'
              : !player.hasGodhood && !player.hasImmortality && player.stamina < 12
              ? 'Need 12 Stamina'
              : player.hasGodhood || player.hasImmortality
              ? 'Dragon Radar Hunt (Divine / Immortal)'
              : 'Dragon Radar Hunt (-12 Stamina)'}
          </button>
        </div>

        {/* 7 Luminous Star Dragon Ball Orbs */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 sm:gap-2 max-w-2xl">
          {[1, 2, 3, 4, 5, 6, 7].map((star) => {
            const hasBall = collectedBalls.includes(star);
            return (
              <div
                key={star}
                className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-800/80 bg-[#070B14] p-1.5 sm:p-2.5"
              >
                <div className="scale-90 sm:scale-100">
                  <DragonBallOrb
                    star={star}
                    collected={hasBall}
                    isStone={isCurrentSetStone}
                    meta={currentMeta}
                    sizePx={44}
                  />
                </div>
                <span
                  className={`font-mono-tabular text-[10px] sm:text-[11px] font-bold ${
                    hasBall && !isCurrentSetStone ? 'text-amber-300' : 'text-slate-500'
                  }`}
                >
                  {star}-Star
                </span>
              </div>
            );
          })}
        </div>

        {radarMessage && (
          <p className="text-xs font-medium text-emerald-300">{radarMessage}</p>
        )}
      </section>

      {/* Wishes Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="font-display text-xl tracking-wide text-white">
              Speak Your Wish to {selectedSet === 'EARTH' ? 'Shenron' : selectedSet === 'NAMEK' ? 'Porunga' : 'Super Shenron'}
            </h3>
            <p className="text-[11px] text-slate-400">
              Even the Eternal Dragons cannot alter a warrior&apos;s race once created.
            </p>
          </div>
          <p className="text-xs text-slate-400">
            {canSummon
              ? 'All 7 Dragon Balls are shining — choose any wish below!'
              : isCurrentSetStone
              ? `Earth Dragon Balls are stone for ${formatDurationClock(earthStoneSecLeft)}.`
              : `Collect all 7 ${selectedSet === 'EARTH' ? 'Earth' : selectedSet === 'NAMEK' ? 'Namekian' : 'Super'} Dragon Balls to grant a wish.`}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {wishes.map((w) => {
            const disabled = !canSummon || Boolean(w.disabled);
            return (
              <article
                key={w.id}
                className={`flex flex-col justify-between rounded-xl border p-4 space-y-3 ${
                  w.highlight
                    ? 'border-amber-400/70 bg-[#131C2E]'
                    : 'border-slate-800 bg-[#0D1320]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4
                      className={`font-display text-xl tracking-wide ${
                        w.highlight ? 'text-amber-300' : 'text-white'
                      }`}
                    >
                      {w.title}
                    </h4>
                    {w.id === 'STRONGER_THAN_ZENO' && (
                      <Crown className="h-4 w-4 text-amber-400 shrink-0" />
                    )}
                    {w.id === 'RESET_POWER_LEVEL' && (
                      <RotateCcw className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{w.description}</p>
                </div>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleMakeWish(w)}
                  className={`w-full rounded-lg px-4 py-2.5 text-xs font-bold transition-colors ${
                    !disabled
                      ? w.highlight
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                        : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {w.disabled && w.disabledReason
                    ? w.disabledReason
                    : canSummon
                    ? `Summon & Grant: ${w.title}`
                    : 'Requires 7 Dragon Balls'}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Wish History */}
      {player.wishHistory.length > 0 && (
        <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-3">
          <h3 className="font-display text-xl tracking-wide text-white">Wish Chronicle</h3>
          <div className="space-y-2">
            {player.wishHistory.slice(0, 6).map((entry, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-amber-300">{entry.wishTitle}</span>
                  <span className="text-slate-400"> · {entry.outcomeSummary}</span>
                </div>
                <span className="font-mono-tabular text-[11px] text-slate-500">
                  {entry.dragonType}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Visual Dragon Summon Modal When Dragon Balls Are Used */}
      {activeSummonVisual && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dragon-summon-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border bg-[#070B14] shadow-2xl ${activeSummonVisual.meta.borderColor}`}
          >
            {/* Full-Bleed Dragon Illustration */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#050810]">
              {!failedImages[activeSummonVisual.meta.type] ? (
                <img
                  src={activeSummonVisual.meta.imageSrc}
                  alt={activeSummonVisual.meta.dragonName}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [activeSummonVisual.meta.type]: true,
                    }))
                  }
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <DragonFallbackArt meta={activeSummonVisual.meta} />
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B14] via-transparent to-black/30" />

              <button
                type="button"
                aria-label="Close dragon summon"
                onClick={() => setActiveSummonVisual(null)}
                className="absolute right-3 top-3 rounded-lg border border-slate-700 bg-slate-950/80 p-2 text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              {/* 7 Glowing Spheres Beneath the Summoned Dragon */}
              <div className="pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-center gap-2 sm:gap-3 px-4">
                {[1, 2, 3, 4, 5, 6, 7].map((star) => (
                  <DragonBallOrb
                    key={star}
                    star={star}
                    collected={true}
                    isStone={false}
                    meta={activeSummonVisual.meta}
                    sizePx={34}
                  />
                ))}
              </div>
            </div>

            {/* Granted Wish & Dragon Dialogue Footer */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="space-y-1.5">
                <p className={`text-xs font-bold ${activeSummonVisual.meta.accentText}`}>
                  {activeSummonVisual.meta.dragonName} · Wish Fulfilled
                </p>
                <h3
                  id="dragon-summon-title"
                  className="font-display text-2xl sm:text-3xl tracking-wide text-white"
                >
                  {activeSummonVisual.wishTitle}
                </h3>
                <p className="text-sm text-amber-200 font-medium">
                  “{activeSummonVisual.meta.grantQuote}”
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeSummonVisual.wishDescription}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveSummonVisual(null);
                  }}
                  className="rounded-lg bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
