import React, { useState } from 'react';
import { Crown, Radar, RotateCcw, Sparkles, Star } from 'lucide-react';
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
  | 'REVIVE_AFTERLIFE'
  | 'YOUTH_18'
  | 'SURGE_POWER'
  | 'FORTUNE_SENZU'
  | 'RESET_POWER_LEVEL';

interface DragonBallsViewProps {
  player: PlayerProgress;
  nowMs: number;
  onSearchDragonBalls: (dragonType: DragonType) => { summary: string } | void;
  onGrantWish: (dragonType: DragonType, wishId: DragonWishId) => void;
}

const DRAGON_SETS: Array<{
  type: DragonType;
  dragonName: string;
  subtitle: string;
  accentText: string;
  ballBg: string;
  borderColor: string;
}> = [
  {
    type: 'EARTH',
    dragonName: 'Shenron (Earth Dragon Balls)',
    subtitle: 'Turns to stone for 15 min after 5 wishes.',
    accentText: 'text-emerald-300',
    ballBg: 'bg-amber-500 text-slate-950 border-amber-300',
    borderColor: 'border-emerald-500/55',
  },
  {
    type: 'NAMEK',
    dragonName: 'Porunga (Namekian Dragon Balls)',
    subtitle: 'Giant Namekian dragon — grants wishes cleanly with no Earth stone timer.',
    accentText: 'text-teal-300',
    ballBg: 'bg-orange-500 text-slate-950 border-orange-300',
    borderColor: 'border-teal-500/55',
  },
  {
    type: 'SUPER',
    dragonName: 'Super Shenron (Super Dragon Balls)',
    subtitle: 'Planet-sized cosmic spheres spanning Universes 6 & 7.',
    accentText: 'text-amber-300',
    ballBg: 'bg-yellow-400 text-slate-950 border-yellow-200',
    borderColor: 'border-amber-400/70',
  },
];

export const DragonBallsView: React.FC<DragonBallsViewProps> = ({
  player,
  nowMs,
  onSearchDragonBalls,
  onGrantWish,
}) => {
  const [selectedSet, setSelectedSet] = useState<DragonType>('EARTH');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [summoningWish, setSummoningWish] = useState(false);
  const [radarMessage, setRadarMessage] = useState<string | null>(null);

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
  const canSummon =
    allSevenCollected && !(selectedSet === 'EARTH' && earthStone);

  const handleRadarSearch = () => {
    soundEngine.playClick();
    const res = onSearchDragonBalls(selectedSet);
    if (res && typeof res.summary === 'string') {
      setRadarMessage(res.summary);
    }
  };

  const handleMakeWish = (wishId: DragonWishId) => {
    if (!canSummon) return;
    soundEngine.playTransform();
    setSummoningWish(true);
    onGrantWish(selectedSet, wishId);
    window.setTimeout(() => setSummoningWish(false), 1200);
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
      description: `Elevates your Base Power Level beyond Grand Zeno (${formatPowerNumber(
        ZENO_BOSS_POWER_LEVEL
      )} PL). Note: Zeno can never be defeated in combat, even with greater Power Level!`,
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
      id: 'REVIVE_AFTERLIFE',
      title: 'Revive From Afterlife',
      description:
        'Immediately resurrects you to the mortal world (skipping the 30-minute Afterlife wait) and removes Otherworld Spirit.',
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
      id: 'SURGE_POWER',
      title: 'Unleash Limitless Potential',
      description:
        selectedSet === 'SUPER'
          ? '+60% Base PL, +120 all stats & +80 Form Mastery XP.'
          : '+30% Base PL, +45 all stats & +40 Form Mastery XP.',
    },
    {
      id: 'FORTUNE_SENZU',
      title: 'Zeni & Senzu Blessing',
      description:
        selectedSet === 'SUPER'
          ? 'Grants 2,500,000 Zeni & 8 Senzu Beans.'
          : 'Grants 250,000 Zeni & 4 Senzu Beans.',
    },
    {
      id: 'RESET_POWER_LEVEL',
      title: 'Reset Power Level to 1,500',
      description:
        'Resets Base Power Level and auto-training power gains back to 1,500 for a disciplined fresh climb.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Shenron Sky Banner */}
      <section className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
        <div className="relative h-56 sm:h-64 w-full bg-slate-950">
          {!heroImgFailed ? (
            <img
              src={ASSETS.shenronSky}
              alt="Eternal Dragon Summon Sky"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className={`h-full w-full object-cover opacity-50 transition-transform duration-700 ${
                summoningWish ? 'scale-105 brightness-125' : ''
              }`}
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B101B] via-[#0B101B]/65 to-transparent" />

          {summoningWish && (
            <div className="pointer-events-none absolute inset-0 bg-amber-400/20 animate-shenron-flash" />
          )}

          <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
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

            <div className="space-y-2.5">
              <h2 className="font-display text-3xl tracking-wide text-white [text-wrap:balance]">
                Dragon Balls &amp; Eternal Wishes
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
                          : 'border border-slate-700 bg-slate-900/90 text-slate-200 hover:border-amber-400/60'
                      }`}
                    >
                      {d.type === 'EARTH'
                        ? `Earth Shenron (${count}/7)`
                        : d.type === 'NAMEK'
                        ? `Namek Porunga (${count}/7)`
                        : `Super Shenron (${count}/7)`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Ball Tracker & Dragon Radar */}
      <section className={`rounded-xl border bg-[#111827] p-5 space-y-4 ${currentMeta.borderColor}`}>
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
            disabled={allSevenCollected || (selectedSet === 'EARTH' && earthStone) || player.stamina < 12}
            onClick={handleRadarSearch}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
          >
            <Radar className="h-3.5 w-3.5" />
            {selectedSet === 'EARTH' && earthStone
              ? `Turned to Stone (${formatDurationClock(earthStoneSecLeft)})`
              : allSevenCollected
              ? 'All 7 Collected — Choose a Wish Below'
              : player.stamina < 12
              ? 'Need 12 Stamina'
              : 'Dragon Radar Hunt (-12 Stamina)'}
          </button>
        </div>

        {/* 7 Star Spheres */}
        <div className="grid grid-cols-7 gap-2 max-w-xl">
          {[1, 2, 3, 4, 5, 6, 7].map((star) => {
            const hasBall = collectedBalls.includes(star);
            return (
              <div
                key={star}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-2.5 transition-colors ${
                  hasBall
                    ? currentMeta.ballBg
                    : 'border-slate-800 bg-[#0B101B] text-slate-500'
                }`}
              >
                <Star className={`h-4 w-4 ${hasBall ? 'fill-current' : ''}`} />
                <span className="font-mono-tabular text-[11px] font-bold">{star}-Star</span>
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
          <h3 className="font-display text-xl tracking-wide text-white">
            Speak Your Wish to {selectedSet === 'EARTH' ? 'Shenron' : selectedSet === 'NAMEK' ? 'Porunga' : 'Super Shenron'}
          </h3>
          <p className="text-xs text-slate-400">
            {canSummon
              ? 'All 7 Dragon Balls are shining — choose any wish below!'
              : selectedSet === 'EARTH' && earthStone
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
                    ? 'border-amber-400/70 bg-[#162033]'
                    : 'border-slate-800 bg-[#111827]'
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
                  onClick={() => handleMakeWish(w.id)}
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
                    ? `Grant Wish: ${w.title}`
                    : 'Requires 7 Dragon Balls'}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Wish History */}
      {player.wishHistory.length > 0 && (
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
          <h3 className="font-display text-xl tracking-wide text-white">Wish Chronicle</h3>
          <div className="space-y-2">
            {player.wishHistory.slice(0, 6).map((entry, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0B101B] px-3.5 py-2 text-xs"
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
    </div>
  );
};
