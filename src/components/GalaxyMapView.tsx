import React, { useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Flame,
  HeartPulse,
  Lock,
  Navigation,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_UNLOCKED_GALAXY_PLANETS,
  GALAXY_HYPERLANES,
  GALAXY_PLANETS,
  getActiveGalaxyPlanet,
  getGalaxyPlanetById,
} from '../data/galaxyPlanets';
import {
  computePlanetaryTrainingReward,
  formatPowerNumber,
  getEffectivePowerLevel,
} from '../data/gameData';
import {
  GalaxyPlanet,
  KaiPlanetId,
  OtherworldKaiMasterId,
  PlanetEra,
  PlayerProgress,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { AfterlifeMapPanel } from './AfterlifeMapPanel';

interface GalaxyMapViewProps {
  player: PlayerProgress;
  onTravelPlanet: (planetId: string) => void;
  onTrainOnPlanet: (planetId: string) => string | void;
  onFightPlanetBoss: (bossId: string) => void;
  onOpenDojo: () => void;
  onRestRecover: () => void;
  onUseSenzu: () => void;
  onSelectKaiPlanet: (planetId: KaiPlanetId) => void;
  onUnlockKaiPlanet: (planetId: KaiPlanetId) => void;
  onTrainAfterlifeLocation: (nodeId: string) => string | void;
  onSelectOtherworldMaster: (masterId: OtherworldKaiMasterId) => void;
  onGoToOtherworldTraining: () => void;
  onGoToOtherworldTournament: () => void;
}

const STAR_FIELD: Array<{ cx: number; cy: number; r: number; o: number }> = [
  { cx: 48, cy: 36, r: 1.2, o: 0.55 },
  { cx: 112, cy: 94, r: 0.9, o: 0.4 },
  { cx: 178, cy: 48, r: 1.4, o: 0.65 },
  { cx: 256, cy: 118, r: 1.0, o: 0.45 },
  { cx: 312, cy: 42, r: 1.2, o: 0.6 },
  { cx: 420, cy: 64, r: 1.5, o: 0.7 },
  { cx: 492, cy: 110, r: 0.9, o: 0.35 },
  { cx: 564, cy: 38, r: 1.3, o: 0.5 },
  { cx: 640, cy: 92, r: 1.0, o: 0.45 },
  { cx: 742, cy: 48, r: 1.5, o: 0.7 },
  { cx: 830, cy: 76, r: 1.1, o: 0.5 },
  { cx: 938, cy: 44, r: 1.3, o: 0.6 },
  { cx: 72, cy: 210, r: 1.0, o: 0.4 },
  { cx: 194, cy: 256, r: 1.3, o: 0.55 },
  { cx: 292, cy: 288, r: 0.9, o: 0.35 },
  { cx: 448, cy: 242, r: 1.4, o: 0.6 },
  { cx: 536, cy: 280, r: 1.0, o: 0.45 },
  { cx: 658, cy: 248, r: 1.2, o: 0.55 },
  { cx: 790, cy: 212, r: 1.4, o: 0.65 },
  { cx: 954, cy: 198, r: 1.1, o: 0.5 },
  { cx: 56, cy: 392, r: 1.3, o: 0.55 },
  { cx: 164, cy: 470, r: 1.0, o: 0.45 },
  { cx: 298, cy: 488, r: 1.4, o: 0.6 },
  { cx: 482, cy: 458, r: 1.2, o: 0.5 },
  { cx: 584, cy: 492, r: 1.0, o: 0.4 },
  { cx: 704, cy: 472, r: 1.5, o: 0.65 },
  { cx: 866, cy: 496, r: 1.2, o: 0.55 },
  { cx: 948, cy: 448, r: 1.0, o: 0.45 },
];

const ERA_LABELS: Record<PlanetEra, string> = {
  DBZ: 'Dragon Ball Z',
  DBGT: 'Dragon Ball GT',
  DBS: 'Dragon Ball Super',
};

const ERA_TEXT_COLORS: Record<PlanetEra, string> = {
  DBZ: 'text-amber-300',
  DBGT: 'text-orange-300',
  DBS: 'text-purple-300',
};

export const GalaxyMapView: React.FC<GalaxyMapViewProps> = ({
  player,
  onTravelPlanet,
  onTrainOnPlanet,
  onFightPlanetBoss,
  onOpenDojo,
  onRestRecover,
  onUseSenzu,
  onSelectKaiPlanet,
  onUnlockKaiPlanet,
  onTrainAfterlifeLocation,
  onSelectOtherworldMaster,
  onGoToOtherworldTraining,
  onGoToOtherworldTournament,
}) => {
  const activePlanet = getActiveGalaxyPlanet(player);
  const [mapRealm, setMapRealm] = useState<'GALAXY' | 'AFTERLIFE'>('GALAXY');
  const [selectedPlanetId, setSelectedPlanetId] = useState<string>(activePlanet.id);
  const [eraFilter, setEraFilter] = useState<'ALL' | PlanetEra>('ALL');
  const [trainingNotice, setTrainingNotice] = useState<string | null>(null);

  const unlockedSet = useMemo(
    () => new Set(player.unlockedGalaxyPlanetIds ?? DEFAULT_UNLOCKED_GALAXY_PLANETS),
    [player.unlockedGalaxyPlanetIds]
  );

  const selectedPlanet = getGalaxyPlanetById(selectedPlanetId);
  const isSelectedUnlocked = unlockedSet.has(selectedPlanet.id);
  const isDockedHere = activePlanet.id === selectedPlanet.id;
  const canUnlockSelected =
    player.basePowerLevel >= selectedPlanet.requiredBasePL &&
    player.zeni >= selectedPlanet.travelCostZeni;

  const effectivePL = getEffectivePowerLevel(player);
  const trainingPreview = useMemo(
    () => computePlanetaryTrainingReward(player, selectedPlanet),
    [player, selectedPlanet]
  );

  const conqueredCount = GALAXY_PLANETS.filter((p) =>
    player.defeatedBossIds.includes(p.boss.id)
  ).length;

  const filteredPlanets = useMemo(
    () =>
      eraFilter === 'ALL'
        ? GALAXY_PLANETS
        : GALAXY_PLANETS.filter((p) => p.era === eraFilter),
    [eraFilter]
  );

  const bossDefeats = player.bossDefeatCounts?.[selectedPlanet.boss.id] ?? 0;
  const bossConquered = player.defeatedBossIds.includes(selectedPlanet.boss.id);
  const bossReadinessRatio = effectivePL / selectedPlanet.boss.powerLevel;
  const bossReadinessLabel =
    bossReadinessRatio >= 1.15
      ? 'Advantage'
      : bossReadinessRatio >= 0.7
      ? 'Even Match'
      : 'High Risk';
  const bossReadinessColor =
    bossReadinessRatio >= 1.15
      ? 'text-emerald-400'
      : bossReadinessRatio >= 0.7
      ? 'text-amber-300'
      : 'text-rose-400';

  const handleSelectPlanet = (planet: GalaxyPlanet) => {
    soundEngine.playClick();
    setSelectedPlanetId(planet.id);
    setTrainingNotice(null);
  };

  const handleTrainClick = () => {
    if (player.stamina < trainingPreview.staminaCost) return;
    const summary = onTrainOnPlanet(selectedPlanet.id);
    if (typeof summary === 'string' && summary) {
      setTrainingNotice(summary);
    }
  };

  return (
    <section className="space-y-5">
      {/* Realm Switcher: Mortal Galaxy vs Afterlife & Kai Realms */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#111827] px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-900/90 p-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMapRealm('GALAXY');
            }}
            className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              mapRealm === 'GALAXY'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Mortal Galaxy (DBZ / GT / Super)
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMapRealm('AFTERLIFE');
            }}
            className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              mapRealm === 'AFTERLIFE'
                ? 'bg-purple-500 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Afterlife &amp; Kai Realms
          </button>
        </div>
        <p className="text-xs text-slate-400">
          {mapRealm === 'GALAXY'
            ? 'Explore 26 planets across Dragon Ball Z, GT, and Super'
            : 'Chart Check-In Station, Snake Way, Hell, all Kai Planets & Afterlife Training Grounds'}
        </p>
      </div>

      {mapRealm === 'AFTERLIFE' ? (
        <AfterlifeMapPanel
          player={player}
          onSelectKaiPlanet={onSelectKaiPlanet}
          onUnlockKaiPlanet={onUnlockKaiPlanet}
          onTrainAfterlifeLocation={onTrainAfterlifeLocation}
          onSelectOtherworldMaster={onSelectOtherworldMaster}
          onRestRecover={onRestRecover}
          onUseSenzu={onUseSenzu}
          onGoToOtherworldTournament={onGoToOtherworldTournament}
          onGoToOtherworldTraining={onGoToOtherworldTraining}
        />
      ) : (
        <>
      {/* Header & Era Filter */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-2xl tracking-wide text-white">
              <Compass className="h-5 w-5 text-amber-400 shrink-0" />
              Galactic Star Map
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              <span>
                Docked at{' '}
                <strong className={activePlanet.accentText}>{activePlanet.name}</strong>
              </span>
              <span aria-hidden="true"> · </span>
              <span>
                Unlocked {unlockedSet.size}/{GALAXY_PLANETS.length} Worlds
              </span>
              <span aria-hidden="true"> · </span>
              <span>
                Planet Bosses Conquered {conqueredCount}/{GALAXY_PLANETS.length}
              </span>
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-slate-400">Effective Combat Power</p>
            <p className="font-mono-tabular text-base font-bold text-amber-400">
              {formatPowerNumber(effectivePL)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-900/90 p-1">
            {(
              [
                { id: 'ALL', label: `All Worlds (${GALAXY_PLANETS.length})` },
                { id: 'DBZ', label: 'Dragon Ball Z' },
                { id: 'DBGT', label: 'Dragon Ball GT' },
                { id: 'DBS', label: 'Dragon Ball Super' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setEraFilter(tab.id);
                  if (tab.id !== 'ALL' && selectedPlanet.era !== tab.id) {
                    const firstInEra = GALAXY_PLANETS.find((p) => p.era === tab.id);
                    if (firstInEra) setSelectedPlanetId(firstInEra.id);
                  }
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  eraFilter === tab.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>
              <strong className="text-amber-300">Ringed Outline</strong> = Docked Ship
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-emerald-400">Checkmark</strong> = Boss Defeated
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Cosmic Star Map */}
      <div className="rounded-xl border border-slate-800 bg-[#070B14] overflow-hidden">
        <div className="relative w-full aspect-[1000/540] min-h-[300px]">
          <svg
            viewBox="0 0 1000 540"
            className="h-full w-full select-none"
            role="img"
            aria-label="Interactive Dragon Ball Z, GT, and Super Galaxy Map"
          >
            <defs>
              <radialGradient id="nebulaDbz" cx="25%" cy="50%" r="45%">
                <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#070B14" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="nebulaGt" cx="70%" cy="76%" r="36%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#070B14" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="nebulaSuper" cx="76%" cy="26%" r="40%">
                <stop offset="0%" stopColor="#A855F7" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#070B14" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="1000" height="540" fill="#070B14" />
            <rect width="1000" height="540" fill="url(#nebulaDbz)" />
            <rect width="1000" height="540" fill="url(#nebulaGt)" />
            <rect width="1000" height="540" fill="url(#nebulaSuper)" />

            {/* Background Stars */}
            {STAR_FIELD.map((star, idx) => (
              <circle
                key={idx}
                cx={star.cx}
                cy={star.cy}
                r={star.r}
                fill="#E2E8F0"
                opacity={star.o}
              />
            ))}

            {/* Sector Boundaries & Era Labels */}
            <rect
              x="24"
              y="24"
              width="468"
              height="492"
              rx="18"
              fill="none"
              stroke="#1E293B"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <text
              x="42"
              y="46"
              fill="#7DD3FC"
              fontSize="12"
              fontWeight="600"
              opacity="0.8"
            >
              DRAGON BALL Z SECTOR
            </text>

            <rect
              x="506"
              y="264"
              width="470"
              height="252"
              rx="18"
              fill="none"
              stroke="#1E293B"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <text
              x="524"
              y="502"
              fill="#FDBA74"
              fontSize="12"
              fontWeight="600"
              opacity="0.8"
            >
              DRAGON BALL GT OUTER RIM
            </text>

            <rect
              x="506"
              y="24"
              width="470"
              height="228"
              rx="18"
              fill="none"
              stroke="#1E293B"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <text
              x="524"
              y="46"
              fill="#D8B4FE"
              fontSize="12"
              fontWeight="600"
              opacity="0.8"
            >
              DRAGON BALL SUPER MULTIVERSE
            </text>

            {/* Travel Hyperlanes */}
            {GALAXY_HYPERLANES.map(([fromId, toId]) => {
              const from = getGalaxyPlanetById(fromId);
              const to = getGalaxyPlanetById(toId);
              const matchesEra =
                eraFilter === 'ALL' || from.era === eraFilter || to.era === eraFilter;
              const bothUnlocked = unlockedSet.has(from.id) && unlockedSet.has(to.id);
              return (
                <line
                  key={`${fromId}-${toId}`}
                  x1={from.mapX * 10}
                  y1={from.mapY * 5.4}
                  x2={to.mapX * 10}
                  y2={to.mapY * 5.4}
                  stroke={bothUnlocked ? '#38BDF8' : '#334155'}
                  strokeWidth={bothUnlocked ? 1.6 : 1.1}
                  strokeDasharray={bothUnlocked ? undefined : '4 5'}
                  opacity={matchesEra ? (bothUnlocked ? 0.5 : 0.35) : 0.12}
                />
              );
            })}

            {/* Planet Nodes */}
            {GALAXY_PLANETS.map((planet) => {
              const cx = planet.mapX * 10;
              const cy = planet.mapY * 5.4;
              const unlocked = unlockedSet.has(planet.id);
              const isSelected = selectedPlanet.id === planet.id;
              const isDocked = activePlanet.id === planet.id;
              const defeated = player.defeatedBossIds.includes(planet.boss.id);
              const dimmed = eraFilter !== 'ALL' && planet.era !== eraFilter;
              const r = planet.planetRadius;

              return (
                <g
                  key={planet.id}
                  transform={`translate(${cx}, ${cy})`}
                  onClick={() => handleSelectPlanet(planet)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectPlanet(planet);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${planet.name} (${planet.era})`}
                  className="cursor-pointer focus:outline-none"
                  opacity={dimmed ? 0.24 : 1}
                >
                  {/* Selection Halo */}
                  {isSelected && (
                    <circle
                      r={r + 10}
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth="2"
                      strokeDasharray="5 3"
                    />
                  )}

                  {/* Docked Ship Marker Ring */}
                  {isDocked && (
                    <circle
                      r={r + 6}
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="2"
                    />
                  )}

                  {/* Planet Atmosphere */}
                  <circle
                    r={r + 3}
                    fill={planet.planetColor}
                    opacity={unlocked ? 0.22 : 0.08}
                  />

                  {/* Planetary Rings if present */}
                  {planet.hasRings && (
                    <ellipse
                      cx="0"
                      cy="0"
                      rx={r + 10}
                      ry={Math.max(4, r * 0.34)}
                      fill="none"
                      stroke={planet.ringColor ?? '#CBD5E1'}
                      strokeWidth="2"
                      transform="rotate(-18)"
                      opacity={unlocked ? 0.85 : 0.35}
                    />
                  )}

                  {/* Planet Body */}
                  <circle
                    r={r}
                    fill={planet.planetColor}
                    stroke={isSelected ? '#FEF08A' : unlocked ? '#F8FAFC' : '#475569'}
                    strokeOpacity={isSelected ? 0.95 : 0.45}
                    strokeWidth={isSelected ? 2 : 1.2}
                    opacity={unlocked ? 1 : 0.55}
                  />

                  {/* Specular highlight */}
                  <circle
                    cx={-r * 0.3}
                    cy={-r * 0.3}
                    r={Math.max(2.5, r * 0.28)}
                    fill="#FFFFFF"
                    opacity={unlocked ? 0.35 : 0.15}
                  />

                  {/* Defeated Boss Badge */}
                  {defeated && (
                    <g transform={`translate(${r - 1}, ${-r + 1})`}>
                      <circle r="6.5" fill="#10B981" stroke="#064E3B" strokeWidth="1.2" />
                      <path
                        d="M-3 0.5 L-0.8 2.6 L3.2 -2.2"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  )}

                  {/* Lock Indicator */}
                  {!unlocked && (
                    <g transform={`translate(${-r + 2}, ${-r + 2})`}>
                      <circle r="6" fill="#0F172A" stroke="#475569" strokeWidth="1" />
                      <circle cx="0" cy="-1" r="1.5" fill="#94A3B8" />
                      <rect x="-2.2" y="0" width="4.4" height="3.2" rx="0.8" fill="#94A3B8" />
                    </g>
                  )}

                  {/* Label */}
                  <text
                    y={r + 14}
                    textAnchor="middle"
                    fill={isSelected ? '#FDE68A' : unlocked ? '#E2E8F0' : '#94A3B8'}
                    fontSize="10.5"
                    fontWeight={isSelected || isDocked ? '700' : '500'}
                    style={{ textShadow: '0 1px 3px #020617' }}
                  >
                    {planet.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Planet Command Deck */}
      <div className="grid gap-4 lg:grid-cols-12 items-stretch">
        {/* Left: Planet Training & Travel Controls */}
        <div className={`lg:col-span-7 rounded-xl border ${selectedPlanet.borderColor} bg-[#111827] p-5 flex flex-col justify-between space-y-4`}>
          <div className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-slate-400">
                  <span className={`font-semibold ${ERA_TEXT_COLORS[selectedPlanet.era]}`}>
                    {ERA_LABELS[selectedPlanet.era]}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{selectedPlanet.sectorLabel}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{selectedPlanet.gravityLabel}</span>
                </p>
                <h3 className={`mt-1 font-display text-2xl tracking-wide ${selectedPlanet.accentText}`}>
                  {selectedPlanet.name}
                </h3>
              </div>

              <span
                className={`text-xs font-semibold ${
                  isDockedHere
                    ? 'text-sky-300'
                    : isSelectedUnlocked
                    ? 'text-emerald-400'
                    : 'text-slate-400'
                }`}
              >
                {isDockedHere
                  ? 'Currently Docked'
                  : isSelectedUnlocked
                  ? 'Charted & Unlocked'
                  : 'Uncharted World'}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              {selectedPlanet.description}
            </p>

            {/* Environmental Training Multipliers */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-3 py-2">
                <p className="text-[11px] text-slate-400">Power Gain</p>
                <p className="font-mono-tabular text-sm font-bold text-amber-300">
                  {selectedPlanet.powerMultiplier}x
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-3 py-2">
                <p className="text-[11px] text-slate-400">All Stats</p>
                <p className="font-mono-tabular text-sm font-bold text-sky-300">
                  {selectedPlanet.statMultiplier}x
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-3 py-2">
                <p className="text-[11px] text-slate-400">Zeni Yield</p>
                <p className="font-mono-tabular text-sm font-bold text-emerald-300">
                  {selectedPlanet.zeniMultiplier}x
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-3 py-2">
                <p className="text-[11px] text-slate-400">Mastery Bonus</p>
                <p className="font-mono-tabular text-sm font-bold text-purple-300">
                  +{selectedPlanet.masteryBonusXp} XP
                </p>
              </div>
            </div>
          </div>

          {/* Travel & Planetary Training Actions */}
          <div className="space-y-3 border-t border-slate-800 pt-3">
            {!isSelectedUnlocked ? (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    Requires{' '}
                    <strong
                      className={
                        player.basePowerLevel >= selectedPlanet.requiredBasePL
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }
                    >
                      {formatPowerNumber(selectedPlanet.requiredBasePL)} Base PL
                    </strong>
                  </span>
                  <span>
                    Travel Fuel:{' '}
                    <strong
                      className={
                        player.zeni >= selectedPlanet.travelCostZeni
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }
                    >
                      {selectedPlanet.travelCostZeni.toLocaleString()} Zeni
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!canUnlockSelected}
                  onClick={() => onTravelPlanet(selectedPlanet.id)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  {canUnlockSelected ? (
                    <>
                      <Navigation className="h-4 w-4" />
                      Unlock &amp; Travel to {selectedPlanet.name}
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      Need {formatPowerNumber(selectedPlanet.requiredBasePL)} PL &amp;{' '}
                      {selectedPlanet.travelCostZeni.toLocaleString()} Zeni
                    </>
                  )}
                </button>
              </div>
            ) : !isDockedHere ? (
              <button
                type="button"
                onClick={() => onTravelPlanet(selectedPlanet.id)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap"
              >
                <Navigation className="h-4 w-4" />
                Travel to {selectedPlanet.name} (Free Instant Transmission)
              </button>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    Expedition Reward:{' '}
                    <strong className="font-mono-tabular text-amber-300">
                      +{formatPowerNumber(trainingPreview.powerGain)} PL
                    </strong>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono-tabular text-sky-300">
                      +{trainingPreview.strengthGain} STR / +{trainingPreview.kiGain} KI / +
                      {trainingPreview.speedGain} SPD / +{trainingPreview.enduranceGain} END
                    </span>
                  </span>
                  <span className="font-mono-tabular text-slate-300">
                    Cost: {trainingPreview.staminaCost} Stamina ({player.stamina}/{player.maxStamina})
                  </span>
                </div>

                {trainingNotice && (
                  <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                    {trainingNotice}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={player.stamina < trainingPreview.staminaCost}
                    onClick={handleTrainClick}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                  >
                    <Flame className="h-4 w-4" />
                    Train on {selectedPlanet.name}
                  </button>

                  {player.stamina < trainingPreview.staminaCost && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onRestRecover();
                        }}
                        className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap"
                      >
                        Rest (Full Stamina)
                      </button>
                      {player.senzuBeans > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onUseSenzu();
                          }}
                          className="flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
                        >
                          <HeartPulse className="h-3.5 w-3.5" />
                          Senzu ({player.senzuBeans})
                        </button>
                      )}
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onOpenDojo();
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap"
                  >
                    <Zap className="h-3.5 w-3.5 text-amber-400" />
                    Open Training Dojo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Planet Boss Encounter Card */}
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-lg font-display text-lg font-bold text-slate-950 shrink-0"
                  style={{ backgroundColor: selectedPlanet.boss.accentColor }}
                >
                  {selectedPlanet.boss.avatarInitials}
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">
                    <span>Planet Boss</span>
                    <span aria-hidden="true"> · </span>
                    <span>{selectedPlanet.boss.difficultyLabel}</span>
                  </p>
                  <h4 className="font-display text-xl tracking-wide text-white">
                    {selectedPlanet.boss.name}
                  </h4>
                </div>
              </div>

              {bossConquered ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                  <Trophy className="h-3.5 w-3.5" />
                  Cleared {bossDefeats > 1 ? `(${bossDefeats}x)` : ''}
                </span>
              ) : (
                <span className={`text-xs font-semibold shrink-0 ${bossReadinessColor}`}>
                  {bossReadinessLabel}
                </span>
              )}
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              {selectedPlanet.boss.description}
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-3 py-2">
                <p className="text-[11px] text-slate-400">Boss Power Level</p>
                <p className="font-mono-tabular font-bold text-amber-300">
                  {formatPowerNumber(selectedPlanet.boss.powerLevel)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-3 py-2">
                <p className="text-[11px] text-slate-400">Signature Attack</p>
                <p className="font-semibold text-slate-200 truncate">
                  {selectedPlanet.boss.signatureMove}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-400">
              Victory Rewards:{' '}
              <span className="font-mono-tabular text-amber-300">
                +{formatPowerNumber(selectedPlanet.boss.rewardPowerBoost)} Base PL
              </span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono-tabular text-emerald-300">
                +{selectedPlanet.boss.rewardZeni.toLocaleString()} Zeni
              </span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono-tabular text-sky-300">
                +{selectedPlanet.boss.rewardSenzu} Senzu
              </span>
            </p>
          </div>

          <div className="border-t border-slate-800 pt-3">
            {player.isDead ? (
              <p className="text-xs text-rose-300 font-medium">
                You are currently in the Afterlife. Return to life before challenging {selectedPlanet.boss.name}.
              </p>
            ) : !isSelectedUnlocked ? (
              <button
                type="button"
                disabled
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-500 cursor-not-allowed whitespace-nowrap"
              >
                <Lock className="h-4 w-4" />
                Unlock {selectedPlanet.name} to Challenge Boss
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  if (!isDockedHere) {
                    onTravelPlanet(selectedPlanet.id);
                  }
                  onFightPlanetBoss(selectedPlanet.boss.id);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-400 transition-colors whitespace-nowrap"
              >
                <Swords className="h-4 w-4" />
                Fight Planet Boss: {selectedPlanet.boss.name}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Planet Directory Grid */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-lg tracking-wide text-white">
            <Sparkles className="h-4 w-4 text-amber-400" />
            All Known Worlds ({filteredPlanets.length})
          </h3>
          <span className="text-xs text-slate-400">
            Select any planet to inspect its training multiplier and Planet Boss
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPlanets.map((planet) => {
            const unlocked = unlockedSet.has(planet.id);
            const selected = selectedPlanet.id === planet.id;
            const docked = activePlanet.id === planet.id;
            const cleared = player.defeatedBossIds.includes(planet.boss.id);

            return (
              <button
                key={planet.id}
                type="button"
                onClick={() => handleSelectPlanet(planet)}
                className={`text-left rounded-lg border p-3.5 transition-colors space-y-1.5 ${
                  selected
                    ? `${planet.borderColor} bg-[#162033]`
                    : unlocked
                    ? 'border-slate-800 bg-[#0B101B] hover:border-slate-700'
                    : 'border-slate-800/70 bg-[#090D17] hover:border-slate-700/80 opacity-85'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: planet.planetColor }}
                    />
                    <span className={`font-display text-base truncate ${planet.accentText}`}>
                      {planet.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold shrink-0 text-slate-400">
                    {docked ? (
                      <span className="text-sky-300">Docked</span>
                    ) : cleared ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <Check className="h-3 w-3" />
                        Cleared
                      </span>
                    ) : unlocked ? (
                      <span className={ERA_TEXT_COLORS[planet.era]}>{planet.era}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Lock className="h-3 w-3" />
                        {planet.era}
                      </span>
                    )}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400">
                  <span className="font-mono-tabular text-amber-300">{planet.powerMultiplier}x PL</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono-tabular text-sky-300">{planet.statMultiplier}x Stats</span>
                  <span aria-hidden="true"> · </span>
                  <span>Req {formatPowerNumber(planet.requiredBasePL)} PL</span>
                </p>

                <p className="text-[11px] text-slate-300 truncate flex items-center gap-1.5">
                  <Shield className="h-3 w-3 text-rose-400 shrink-0" />
                  <span className="truncate">
                    Boss: {planet.boss.name} ({formatPowerNumber(planet.boss.powerLevel)})
                  </span>
                </p>
              </button>
            );
          })}
        </div>
      </div>
        </>
      )}
    </section>
  );
};
