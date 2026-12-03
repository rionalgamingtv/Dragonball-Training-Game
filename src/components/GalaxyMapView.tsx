import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crown,
  Flame,
  Globe2,
  Lock,
  Rocket,
  Shield,
  ShieldAlert,
  Swords,
  Zap,
} from 'lucide-react';
import {
  ASSETS,
  SAGA_BOSSES,
  formatDurationClock,
  formatPowerNumber,
} from '../data/gameData';
import {
  GALAXY_PLANETS,
  canDestroyGalaxyPlanet,
  computePlanetaryTrainingReward,
  getActiveGalaxyPlanet,
  getGalaxyPlanetById,
  isGalaxyPlanetDestroyed,
} from '../data/galaxyPlanets';
import {
  getPlanetStoryConfig,
  getPlanetStoryProgress,
  isExiledFromPlanet,
  isKingOfSaiyans,
} from '../data/planetStorylines';
import { getSpaceshipById } from '../data/spaceshipsData';
import {
  ActiveShipFlight,
  GalaxyPlanet,
  PlayerProgress,
  SpaceshipId,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { ShipVectorGraphic, SpaceFlightViewport } from './SpaceFlightViewport';

type EraFilter = 'ALL' | 'DBZ' | 'DBGT' | 'DBS';

interface GalaxyMapViewProps {
  player: PlayerProgress;
  nowMs: number;
  activeFlight: ActiveShipFlight | null;
  onLaunchShipFlight: (planetId: string) => void;
  onCompleteFlightNow: () => void;
  onBuyOrSelectSpaceship: (shipId: SpaceshipId) => void;
  onTrainOnPlanet: (planet: GalaxyPlanet) => { summary: string } | void;
  onChallengePlanetBoss: (bossId: string, isRematch?: boolean) => void;
  onDestroyPlanet: (planetId: string) => void;
}

const PLANET_SIZE_PX: Record<GalaxyPlanet['planetSize'], number> = {
  sm: 24,
  md: 32,
  lg: 40,
  xl: 46,
};

const HYPERLANE_CONNECTIONS: Array<[string, string]> = [
  ['dbz_earth', 'dbz_king_kai'],
  ['dbz_earth', 'dbz_namek'],
  ['dbz_earth', 'dbz_yardrat'],
  ['dbz_yardrat', 'dbz_vegeta'],
  ['dbz_namek', 'dbz_new_namek'],
  ['dbz_vegeta', 'dbz_sacred_kai'],
  ['dbz_new_namek', 'dbgt_imecka'],
  ['dbgt_imecka', 'dbgt_m2'],
  ['dbgt_m2', 'dbgt_luud'],
  ['dbgt_m2', 'dbgt_new_plant'],
  ['dbgt_luud', 'dbgt_shadow_earth'],
  ['dbz_new_namek', 'dbs_beerus'],
  ['dbs_beerus', 'dbs_sadala'],
  ['dbs_sadala', 'dbs_vampa'],
  ['dbs_sadala', 'dbs_cereal'],
  ['dbs_beerus', 'dbs_zeno_palace'],
  ['dbs_cereal', 'dbs_zeno_palace'],
];

const PlanetSphereGraphic: React.FC<{
  planet: GalaxyPlanet;
  sizePx: number;
  isLocked: boolean;
  isDestroyed?: boolean;
}> = ({ planet, sizePx, isLocked, isDestroyed = false }) => {
  if (isDestroyed) {
    return (
      <div
        className="relative flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
        style={{ width: sizePx, height: sizePx }}
      >
        <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible" aria-hidden="true">
          <circle cx="32" cy="32" r="24" fill="rgba(249,115,22,0.12)" />
          <polygon points="14,16 30,10 34,26 18,30" fill="#475569" stroke="#F97316" strokeWidth="1.4" />
          <polygon points="36,12 52,20 44,34 32,28" fill="#334155" stroke="#EF4444" strokeWidth="1.4" />
          <polygon points="10,34 26,32 24,50 14,46" fill="#334155" stroke="#FB923C" strokeWidth="1.3" />
          <polygon points="30,36 50,38 46,54 28,50" fill="#1E293B" stroke="#EF4444" strokeWidth="1.4" />
          <circle cx="32" cy="32" r="5" fill="#F97316" opacity="0.85" />
          <circle cx="22" cy="22" r="2.2" fill="#FCA5A5" />
          <circle cx="44" cy="46" r="2" fill="#FDBA74" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="relative flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
      style={{ width: sizePx, height: sizePx }}
    >
      {/* Halo ring for Otherworld / Zeno / Kai worlds */}
      {planet.hasHalo && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full border-2 border-amber-300/85"
          style={{
            width: Math.round(sizePx * 0.64),
            height: Math.round(sizePx * 0.22),
          }}
        />
      )}

      {/* Planetary Ring */}
      {planet.hasRing && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-full border-2"
          style={{
            width: Math.round(sizePx * 1.65),
            height: Math.round(sizePx * 0.44),
            borderColor: `${planet.planetAtmosphere}99`,
          }}
        />
      )}

      {/* Main Physical Sphere */}
      <div
        className="relative h-full w-full overflow-hidden rounded-full border transition-opacity"
        style={{
          borderColor: `${planet.planetAtmosphere}AA`,
          background: `radial-gradient(circle at 32% 28%, ${planet.planetAtmosphere} 0%, ${planet.planetSurface} 58%, #070B14 100%)`,
          boxShadow: isLocked
            ? 'none'
            : `0 0 ${Math.round(sizePx * 0.45)}px ${planet.planetSurface}66`,
          opacity: isLocked ? 0.55 : 1,
        }}
      >
        {/* Atmospheric bands / continents */}
        <div
          aria-hidden="true"
          className="absolute -left-1 top-1/4 h-1/4 w-[120%] -rotate-12 rounded-full opacity-25"
          style={{ backgroundColor: planet.planetAtmosphere }}
        />
        <div
          aria-hidden="true"
          className="absolute right-1 bottom-1/4 h-1/5 w-1/2 rotate-6 rounded-full opacity-20"
          style={{ backgroundColor: '#FFFFFF' }}
        />
      </div>
    </div>
  );
};

export const GalaxyMapView: React.FC<GalaxyMapViewProps> = ({
  player,
  nowMs,
  activeFlight,
  onLaunchShipFlight,
  onCompleteFlightNow,
  onBuyOrSelectSpaceship,
  onTrainOnPlanet,
  onChallengePlanetBoss,
  onDestroyPlanet,
}) => {
  const [eraFilter, setEraFilter] = useState<EraFilter>('ALL');
  const [selectedPlanetId, setSelectedPlanetId] = useState<string>(
    player.activeGalaxyPlanetId || 'dbz_earth'
  );
  const [mapBgFailed, setMapBgFailed] = useState(false);
  const [lastPlanetSummary, setLastPlanetSummary] = useState<string | null>(null);
  const [mapFlightProgress, setMapFlightProgress] = useState<number>(0);
  const [confirmDestroyId, setConfirmDestroyId] = useState<string | null>(null);
  const [explodingPlanetId, setExplodingPlanetId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeFlight) {
      setMapFlightProgress(0);
      return;
    }
    let rafId = 0;
    const step = () => {
      const now = Date.now();
      const total = Math.max(1, activeFlight.arrivalAt - activeFlight.startedAt);
      const pct = Math.max(0, Math.min(1, (now - activeFlight.startedAt) / total));
      setMapFlightProgress(pct);
      if (pct < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };
    step();
    return () => window.cancelAnimationFrame(rafId);
  }, [activeFlight]);

  const activePlanet = getActiveGalaxyPlanet(player);
  const selectedPlanet = getGalaxyPlanetById(selectedPlanetId);
  const fromPlanet = activeFlight ? getGalaxyPlanetById(activeFlight.fromPlanetId) : null;
  const toPlanet = activeFlight ? getGalaxyPlanetById(activeFlight.toPlanetId) : null;
  const equippedShip = getSpaceshipById(
    activeFlight ? activeFlight.shipId : player.activeSpaceshipId
  );
  const unlockedCount = player.unlockedGalaxyPlanetIds.length;
  const defeatedPlanetBossCount = useMemo(
    () =>
      GALAXY_PLANETS.filter((p) => player.defeatedBossIds.includes(p.bossId)).length,
    [player.defeatedBossIds]
  );

  const selectedUnlocked = player.unlockedGalaxyPlanetIds.includes(selectedPlanet.id);
  const selectedActive = player.activeGalaxyPlanetId === selectedPlanet.id;
  const selectedDestroyed = isGalaxyPlanetDestroyed(player, selectedPlanet.id);
  const selectedCanDestroy = canDestroyGalaxyPlanet(selectedPlanet.id);
  const destroyedCount = player.destroyedGalaxyPlanetIds?.length ?? 0;
  const selectedMeetsPL = player.basePowerLevel >= selectedPlanet.requiredBasePL;
  const selectedCanAfford = player.zeni >= selectedPlanet.travelCostZeni;
  const selectedCanUnlock = !selectedUnlocked && selectedMeetsPL && selectedCanAfford;

  const selectedStoryConfig = getPlanetStoryConfig(selectedPlanet.id);
  const selectedStoryProgress = getPlanetStoryProgress(player, selectedPlanet.id);
  const selectedExiled = isExiledFromPlanet(player, selectedPlanet.id);
  const selectedRematchSecLeft =
    selectedStoryProgress.status === 'CONQUERED' && selectedStoryProgress.rematchEndsAt
      ? Math.max(0, Math.ceil((selectedStoryProgress.rematchEndsAt - nowMs) / 1000))
      : 0;
  const saiyanKing = isKingOfSaiyans(player);

  const selectedBoss = useMemo(
    () => SAGA_BOSSES.find((b) => b.id === selectedPlanet.bossId) ?? null,
    [selectedPlanet.bossId]
  );
  const selectedBossDefeated = selectedBoss
    ? player.defeatedBossIds.includes(selectedBoss.id)
    : false;
  const selectedBossWins = selectedBoss
    ? player.bossDefeatCounts[selectedBoss.id] ?? 0
    : 0;

  const selectedDrillReward = computePlanetaryTrainingReward(player, selectedPlanet);
  const canAffordDrill = player.hasGodhood || player.hasImmortality || player.stamina >= selectedDrillReward.staminaCost;

  return (
    <div className="space-y-5">
      {/* Compact Physical Galaxy Map Header & Era Filter */}
      <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-sky-300 font-medium">
              <Globe2 className="h-4 w-4 shrink-0" />
              <span>Physical Galaxy Star Chart</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-slate-300">
                {unlockedCount} / {GALAXY_PLANETS.length} Planets Charted
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-emerald-300">
                {defeatedPlanetBossCount} / {GALAXY_PLANETS.length} Planet Bosses Defeated
              </span>
              {destroyedCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-rose-400">
                    {destroyedCount} Destroyed
                  </span>
                </>
              )}
            </div>
            <h2 className="font-display text-2xl tracking-wide text-white mt-0.5 [text-wrap:balance]">
              Physical Galaxy Map &amp; Planetary Bosses
            </h2>
          </div>

          <div className="text-right text-xs">
            <p className="text-slate-400">
              Docked:{' '}
              <strong className={activePlanet.accentText}>
                {activePlanet.name.split(' (')[0]}
              </strong>
              {saiyanKing && (
                <>
                  <span aria-hidden="true"> · </span>
                  <strong className="text-rose-300">King of the Saiyans</strong>
                </>
              )}
            </p>
            <p className="font-mono-tabular text-amber-300 font-semibold">
              Zeni: {player.zeni.toLocaleString()} Z
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-800 bg-[#070B14] p-1">
            {(
              [
                { id: 'ALL', label: `All Eras (${GALAXY_PLANETS.length})` },
                {
                  id: 'DBZ',
                  label: `DBZ (${GALAXY_PLANETS.filter((p) => p.era === 'DBZ').length})`,
                },
                {
                  id: 'DBGT',
                  label: `DBGT (${GALAXY_PLANETS.filter((p) => p.era === 'DBGT').length})`,
                },
                {
                  id: 'DBS',
                  label: `DBS (${GALAXY_PLANETS.filter((p) => p.era === 'DBS').length})`,
                },
              ] as Array<{ id: EraFilter; label: string }>
            ).map((tab) => {
              const active = eraFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setEraFilter(tab.id);
                    const firstInEra =
                      tab.id === 'ALL'
                        ? GALAXY_PLANETS[0]
                        : GALAXY_PLANETS.find((p) => p.era === tab.id);
                    if (
                      firstInEra &&
                      tab.id !== 'ALL' &&
                      selectedPlanet.era !== tab.id
                    ) {
                      setSelectedPlanetId(firstInEra.id);
                    }
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {lastPlanetSummary && (
            <span className="font-mono-tabular text-xs font-semibold text-emerald-300">
              {lastPlanetSummary}
            </span>
          )}
        </div>
      </section>

      {/* Visual Starship Flight Deck & Hangar */}
      <SpaceFlightViewport
        player={player}
        activePlanet={activePlanet}
        selectedPlanet={selectedPlanet}
        fromPlanet={fromPlanet}
        toPlanet={toPlanet}
        activeFlight={activeFlight}
        onLaunchShipFlight={onLaunchShipFlight}
        onCompleteFlightNow={onCompleteFlightNow}
        onBuyOrSelectSpaceship={onBuyOrSelectSpaceship}
      />

      {/* Physical Galaxy Canvas + Selected Planet & Boss Panel */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left 8 cols: Physical Galaxy Star Map */}
        <section className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#070B14] overflow-hidden">
          <div>
            <div className="relative h-[300px] sm:h-[400px] md:h-[460px] lg:h-[520px] w-full select-none overflow-hidden">
              {/* Subtle cosmic texture */}
              {!mapBgFailed && (
                <img
                  src={ASSETS.galaxyCosmos}
                  alt="Galaxy Cosmos Sector Map"
                  referrerPolicy="no-referrer"
                  onError={() => setMapBgFailed(true)}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_65%,rgba(14,116,144,0.22),transparent_48%),radial-gradient(ellipse_at_75%_30%,rgba(109,40,217,0.2),transparent_52%),radial-gradient(ellipse_at_72%_76%,rgba(180,83,9,0.16),transparent_45%)]"
              />

              {/* SVG Starfield, Sector Rings, & Hyperlane Connections */}
              <svg
                viewBox="0 0 1000 560"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                {/* Galactic Sector Grid & Orbital Arcs */}
                <circle
                  cx="500"
                  cy="310"
                  r="430"
                  fill="none"
                  stroke="rgba(148,163,184,0.1)"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="500"
                  cy="310"
                  r="270"
                  fill="none"
                  stroke="rgba(148,163,184,0.12)"
                  strokeDasharray="3 6"
                />
                <circle
                  cx="500"
                  cy="310"
                  r="130"
                  fill="none"
                  stroke="rgba(56,189,248,0.12)"
                />
                <line
                  x1="0"
                  y1="280"
                  x2="1000"
                  y2="280"
                  stroke="rgba(148,163,184,0.08)"
                />
                <line
                  x1="500"
                  y1="0"
                  x2="500"
                  y2="560"
                  stroke="rgba(148,163,184,0.08)"
                />

                {/* Hyperlane Routes */}
                {HYPERLANE_CONNECTIONS.map(([fromId, toId]) => {
                  const fromP = getGalaxyPlanetById(fromId);
                  const toP = getGalaxyPlanetById(toId);
                  const anyDestroyed =
                    isGalaxyPlanetDestroyed(player, fromId) ||
                    isGalaxyPlanetDestroyed(player, toId);
                  const bothUnlocked =
                    !anyDestroyed &&
                    player.unlockedGalaxyPlanetIds.includes(fromId) &&
                    player.unlockedGalaxyPlanetIds.includes(toId);
                  const matchesEra =
                    eraFilter === 'ALL' ||
                    fromP.era === eraFilter ||
                    toP.era === eraFilter;

                  return (
                    <line
                      key={`${fromId}-${toId}`}
                      x1={fromP.mapX * 10}
                      y1={fromP.mapY * 5.6}
                      x2={toP.mapX * 10}
                      y2={toP.mapY * 5.6}
                      stroke={
                        anyDestroyed
                          ? 'rgba(239, 68, 68, 0.25)'
                          : bothUnlocked
                          ? 'rgba(250, 204, 21, 0.42)'
                          : 'rgba(148, 163, 184, 0.22)'
                      }
                      strokeWidth={bothUnlocked ? 1.8 : 1.2}
                      strokeDasharray={bothUnlocked ? 'none' : '5 5'}
                      opacity={matchesEra ? 1 : 0.25}
                    />
                  );
                })}

                {/* Plotted or Active Ship Flight Vector */}
                {activeFlight && fromPlanet && toPlanet ? (
                  <line
                    x1={fromPlanet.mapX * 10}
                    y1={fromPlanet.mapY * 5.6}
                    x2={toPlanet.mapX * 10}
                    y2={toPlanet.mapY * 5.6}
                    stroke="#38BDF8"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                  />
                ) : selectedPlanet.id !== activePlanet.id ? (
                  <line
                    x1={activePlanet.mapX * 10}
                    y1={activePlanet.mapY * 5.6}
                    x2={selectedPlanet.mapX * 10}
                    y2={selectedPlanet.mapY * 5.6}
                    stroke="rgba(251, 191, 36, 0.55)"
                    strokeWidth={1.6}
                    strokeDasharray="4 5"
                  />
                ) : null}
              </svg>

              {/* Quadrant & Dimension Sector Labels */}
              <span className="hidden sm:block pointer-events-none absolute left-4 top-3 text-[11px] font-semibold tracking-wider text-fuchsia-300/70">
                KAIOSHIN OUTER REALM
              </span>
              <span className="hidden sm:block pointer-events-none absolute left-4 bottom-3 text-[11px] font-semibold tracking-wider text-sky-300/70">
                UNIVERSE 7 · NORTH &amp; EAST GALAXY
              </span>
              <span className="hidden sm:block pointer-events-none absolute right-4 top-3 text-[11px] font-semibold tracking-wider text-cyan-200/80">
                ZERO DIMENSION &amp; UNIVERSE 6
              </span>
              <span className="hidden sm:block pointer-events-none absolute right-4 bottom-3 text-[11px] font-semibold tracking-wider text-amber-300/70">
                GRAND TOUR &amp; SHADOW SECTOR
              </span>

              {/* Physical Clickable Planets */}
              {GALAXY_PLANETS.map((planet) => {
                const unlocked = player.unlockedGalaxyPlanetIds.includes(planet.id);
                const isActive = player.activeGalaxyPlanetId === planet.id;
                const isSelected = selectedPlanet.id === planet.id;
                const isDestroyed = isGalaxyPlanetDestroyed(player, planet.id);
                const isExploding = explodingPlanetId === planet.id;
                const bossDefeated = player.defeatedBossIds.includes(planet.bossId);
                const planetStory = getPlanetStoryProgress(player, planet.id);
                const isExiled = planetStory.status === 'EXILED';
                const isRematchReady = planetStory.status === 'REMATCH_READY';
                const matchesEra = eraFilter === 'ALL' || planet.era === eraFilter;
                const sizePx = PLANET_SIZE_PX[planet.planetSize];

                return (
                  <button
                    key={planet.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedPlanetId(planet.id);
                      setConfirmDestroyId(null);
                    }}
                    aria-label={`${planet.name}${isDestroyed ? ' (Destroyed)' : ''} — Boss: ${planet.bossName}`}
                    style={{
                      left: `${planet.mapX}%`,
                      top: `${planet.mapY}%`,
                    }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-none transition-opacity duration-200 ${
                      matchesEra ? 'opacity-100 z-10' : 'opacity-25 z-0'
                    } ${isSelected ? 'z-20' : ''}`}
                  >
                    <div className="relative flex items-center justify-center scale-[0.68] sm:scale-[0.85] md:scale-100">
                      {isExploding && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute rounded-full bg-orange-500/75 blur-sm animate-battle-impact-burst"
                          style={{
                            width: sizePx + 36,
                            height: sizePx + 36,
                          }}
                        />
                      )}

                      {/* Selected Reticle Ring */}
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute rounded-full border-2 border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.55)]"
                          style={{
                            width: sizePx + 14,
                            height: sizePx + 14,
                          }}
                        />
                      )}

                      {/* Exiled Blockade Ring */}
                      {isExiled && !isDestroyed && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute rounded-full border border-rose-500/85"
                          style={{
                            width: sizePx + 20,
                            height: sizePx + 20,
                          }}
                        />
                      )}

                      {/* Docked Ship Ring */}
                      {isActive && !isDestroyed && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute rounded-full border border-emerald-400/90"
                          style={{
                            width: sizePx + 22,
                            height: sizePx + 22,
                          }}
                        />
                      )}

                      <PlanetSphereGraphic
                        planet={planet}
                        sizePx={sizePx}
                        isLocked={!unlocked || isExiled}
                        isDestroyed={isDestroyed}
                      />

                      {/* Corner State Marker */}
                      {isDestroyed ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-950 border border-orange-500 text-orange-300"
                        >
                          <Flame className="h-2.5 w-2.5" />
                        </span>
                      ) : !unlocked ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-950/90 border border-slate-700 text-slate-400"
                        >
                          <Lock className="h-2.5 w-2.5" />
                        </span>
                      ) : isExiled ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-950 border border-rose-500 text-rose-300"
                        >
                          <ShieldAlert className="h-2.5 w-2.5" />
                        </span>
                      ) : isRematchReady ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-950 border border-amber-400 text-amber-300"
                        >
                          <AlertTriangle className="h-2.5 w-2.5" />
                        </span>
                      ) : planet.id === 'dbz_vegeta' && bossDefeated ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-950 border border-amber-400/80 text-amber-300"
                        >
                          <Crown className="h-2.5 w-2.5" />
                        </span>
                      ) : bossDefeated ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-950/90 border border-emerald-500/70 text-emerald-400"
                        >
                          <CheckCircle2 className="h-2.5 w-2.5" />
                        </span>
                      ) : null}
                    </div>

                    {/* Planet Label */}
                    <span
                      className={`mt-1 sm:mt-1.5 px-1 sm:px-1.5 py-0.5 rounded text-[9px] sm:text-[11px] font-semibold leading-tight whitespace-nowrap ${
                        isDestroyed
                          ? 'bg-rose-950/90 text-orange-300 border border-orange-500/40 line-through'
                          : isSelected
                          ? 'bg-slate-950/90 text-amber-300 border border-amber-400/50'
                          : isExiled
                          ? 'bg-rose-950/90 text-rose-200 border border-rose-500/40'
                          : isActive
                          ? 'bg-slate-950/85 text-emerald-300'
                          : unlocked
                          ? 'bg-slate-950/75 text-slate-200'
                          : 'bg-slate-950/70 text-slate-400'
                      }`}
                    >
                      {planet.name.split(' (')[0]}
                    </span>
                  </button>
                );
              })}

              {/* Visual Spaceship Marker on Star Chart (Flying or Orbiting) */}
              {(() => {
                if (activeFlight && fromPlanet && toPlanet) {
                  const currX =
                    fromPlanet.mapX + (toPlanet.mapX - fromPlanet.mapX) * mapFlightProgress;
                  const currY =
                    fromPlanet.mapY + (toPlanet.mapY - fromPlanet.mapY) * mapFlightProgress;
                  const angleDeg =
                    (Math.atan2(
                      (toPlanet.mapY - fromPlanet.mapY) * 5.6,
                      (toPlanet.mapX - fromPlanet.mapX) * 10
                    ) *
                      180) /
                    Math.PI;

                  return (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${currX}%`, top: `${currY}%` }}
                    >
                      <div style={{ transform: `rotate(${angleDeg}deg)` }}>
                        <ShipVectorGraphic
                          shipId={equippedShip.id}
                          size={42}
                          engineActive={true}
                        />
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `${Math.min(96, activePlanet.mapX + 3.2)}%`,
                      top: `${Math.max(5, activePlanet.mapY - 3.8)}%`,
                    }}
                  >
                    <ShipVectorGraphic
                      shipId={equippedShip.id}
                      size={32}
                      engineActive={false}
                    />
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Map Legend Bar */}
          <div className="border-t border-slate-800 bg-[#070B14] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-slate-300 font-medium">
                Click any planet to inspect its storyline, travel, train, or challenge its ruler.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-emerald-300">Green: Docked</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300">Gold: Selected</span>
              <span aria-hidden="true">·</span>
              <span className="text-rose-300">Crimson: Exiled</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">Check / Crown: Storyline Cleared</span>
            </div>
          </div>
        </section>

        {/* Right 4 cols: Selected Planet & Planet Boss Inspector */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <PlanetSphereGraphic
                planet={selectedPlanet}
                sizePx={46}
                isLocked={!selectedUnlocked}
                isDestroyed={selectedDestroyed}
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-400 truncate">
                  {selectedPlanet.era} · {selectedPlanet.quadrant}
                </p>
                <h3 className={`font-display text-xl tracking-wide truncate ${selectedDestroyed ? 'text-orange-300 line-through' : selectedPlanet.accentText}`}>
                  {selectedPlanet.name}
                </h3>
                <p className="text-[11px] text-slate-400">{selectedPlanet.gravityLabel}</p>
              </div>
            </div>

            <span
              className={`font-mono-tabular text-xs font-bold whitespace-nowrap shrink-0 ${
                selectedDestroyed
                  ? 'text-orange-400'
                  : selectedExiled
                  ? 'text-rose-400'
                  : selectedStoryProgress.status === 'REMATCH_READY'
                  ? 'text-amber-300'
                  : selectedActive
                  ? 'text-emerald-300'
                  : selectedUnlocked
                  ? 'text-amber-300'
                  : 'text-slate-400'
              }`}
            >
              {selectedDestroyed
                ? 'DESTROYED'
                : selectedExiled && selectedPlanet.id === 'dbz_vegeta'
                ? 'WASTES OF VEGETA'
                : selectedExiled
                ? 'EXILED'
                : selectedStoryProgress.status === 'REMATCH_READY'
                ? 'THRONE CHALLENGE'
                : selectedActive
                ? 'DOCKED'
                : selectedUnlocked
                ? 'CHARTED'
                : 'LOCKED'}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-slate-300">{selectedPlanet.description}</p>

          {/* Planet Storyline Chronicle */}
          {selectedStoryConfig && (
            <div
              className={`rounded-lg border p-3.5 space-y-2 ${
                selectedExiled
                  ? 'border-rose-500/55 bg-rose-950/30'
                  : selectedStoryProgress.status === 'REMATCH_READY'
                  ? 'border-amber-400/60 bg-amber-950/25'
                  : selectedStoryProgress.status === 'CONQUERED'
                  ? 'border-emerald-500/40 bg-emerald-950/15'
                  : selectedStoryProgress.status === 'NOTICED'
                  ? 'border-amber-500/40 bg-[#070B14]'
                  : 'border-slate-800 bg-[#070B14]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-slate-400">
                    Planetary Storyline
                  </p>
                  <h4 className="text-sm font-bold text-white">
                    {selectedStoryConfig.arcTitle}
                  </h4>
                </div>
                <span
                  className={`font-mono-tabular text-[11px] font-bold whitespace-nowrap shrink-0 ${
                    selectedExiled
                      ? 'text-rose-300'
                      : selectedStoryProgress.status === 'REMATCH_READY'
                      ? 'text-amber-300'
                      : selectedStoryProgress.status === 'CONQUERED'
                      ? 'text-emerald-300'
                      : selectedStoryProgress.status === 'NOTICED'
                      ? 'text-amber-200'
                      : 'text-slate-400'
                  }`}
                >
                  {selectedExiled && selectedPlanet.id === 'dbz_vegeta'
                    ? 'WASTES EXILE'
                    : selectedExiled
                    ? 'EXILED'
                    : selectedStoryProgress.status === 'REMATCH_READY'
                    ? 'CHALLENGER RETURNED'
                    : selectedStoryProgress.status === 'CONQUERED'
                    ? selectedStoryProgress.rulerTitle ?? selectedStoryConfig.victoryTitle
                    : selectedStoryProgress.status === 'NOTICED'
                    ? 'ACTIVE THREAT'
                    : 'DORMANT'}
                </span>
              </div>

              {selectedStoryProgress.status === 'UNAWARE' && (
                <p className="text-xs leading-relaxed text-slate-300">
                  {selectedStoryConfig.unawareSummary}
                </p>
              )}

              {selectedStoryProgress.status === 'NOTICED' && (
                <div className="space-y-1 text-xs leading-relaxed">
                  <p className="font-semibold text-amber-200">{selectedStoryConfig.noticeTitle}</p>
                  <p className="text-slate-300">{selectedStoryConfig.noticeDialogue}</p>
                </div>
              )}

              {selectedExiled && (
                <div className="space-y-1.5 text-xs leading-relaxed">
                  <p className="font-semibold text-rose-200 flex items-center gap-1.5">
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                    {selectedStoryConfig.noticeTitle}
                  </p>
                  <p className="text-slate-200">{selectedStoryConfig.noticeDialogue}</p>
                  {selectedStoryConfig.exileBanNote && (
                    <p className="text-[11px] text-rose-300 font-medium">
                      {selectedStoryConfig.exileBanNote}
                    </p>
                  )}
                  {selectedPlanet.id === 'dbz_vegeta' && (selectedStoryProgress.wastesExileCount ?? 0) > 0 && (
                    <p className="font-mono-tabular text-[11px] text-amber-300">
                      Times thrown into the Wastes of Vegeta: {selectedStoryProgress.wastesExileCount}
                    </p>
                  )}
                </div>
              )}

              {selectedStoryProgress.status === 'CONQUERED' && (
                <div className="space-y-1.5 text-xs leading-relaxed">
                  <p className="text-emerald-200">{selectedStoryConfig.victoryEpilogue}</p>
                  {selectedRematchSecLeft > 0 && (
                    <p className="font-mono-tabular text-[11px] text-amber-300 font-semibold">
                      {selectedStoryConfig.antagonistName} returns to challenge your throne in{' '}
                      {formatDurationClock(selectedRematchSecLeft)}
                    </p>
                  )}
                  {(selectedStoryProgress.throneDefenses ?? 0) > 0 && (
                    <p className="font-mono-tabular text-[11px] text-slate-400">
                      Successful Throne Defenses: {selectedStoryProgress.throneDefenses}
                    </p>
                  )}
                </div>
              )}

              {selectedStoryProgress.status === 'REMATCH_READY' && (
                <div className="space-y-2 text-xs leading-relaxed">
                  <p className="font-semibold text-amber-200 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    {selectedStoryConfig.rematchLabel ?? 'Throne Challenge Ready'}
                  </p>
                  <p className="text-slate-200">{selectedStoryConfig.rematchDialogue}</p>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTransform();
                      onChallengePlanetBoss(selectedPlanet.bossId, true);
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-400 transition-colors whitespace-nowrap"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    Defend Throne vs {selectedStoryConfig.antagonistName}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Planet Multipliers */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
              <p className="text-slate-400">Power Multiplier</p>
              <p className="font-mono-tabular text-sm font-bold text-amber-300">
                {selectedPlanet.powerMultiplier}x PL
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
              <p className="text-slate-400">Stat Growth</p>
              <p className="font-mono-tabular text-sm font-bold text-sky-300">
                {selectedPlanet.statMultiplier}x Stats
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
              <p className="text-slate-400">Zeni &amp; Radar</p>
              <p className="font-mono-tabular text-sm font-bold text-emerald-300">
                {selectedPlanet.zeniMultiplier}x Z · +{Math.round(selectedPlanet.dragonDropBonus * 100)}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
              <p className="text-slate-400">Drill Yield</p>
              <p className="font-mono-tabular text-sm font-bold text-slate-100">
                +{formatPowerNumber(selectedDrillReward.powerGain)} PL
              </p>
            </div>
          </div>

          {/* Unlock Requirements or Travel / Train / Destruction Actions */}
          <div className="space-y-2.5 border-t border-slate-800 pt-3">
            {selectedDestroyed ? (
              <div className="rounded-lg border border-orange-500/50 bg-orange-950/30 p-3.5 space-y-1.5">
                <p className="text-xs font-bold text-orange-300 flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 shrink-0" />
                  Planet Obliterated into Debris
                </p>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {selectedPlanet.name.split(' (')[0]} was blown up. Landing and planetary training are impossible until you wish it back with the{' '}
                  <strong className="text-teal-300">Namekian</strong> or{' '}
                  <strong className="text-amber-300">Super Dragon Balls</strong>.
                </p>
              </div>
            ) : !selectedUnlocked ? (
              <>
                <div className="flex items-center justify-between text-xs font-mono-tabular">
                  <span className={selectedMeetsPL ? 'text-emerald-400' : 'text-rose-300'}>
                    Req Base PL: {formatPowerNumber(selectedPlanet.requiredBasePL)}
                  </span>
                  <span className={selectedCanAfford ? 'text-amber-300' : 'text-slate-400'}>
                    Cost: {selectedPlanet.travelCostZeni.toLocaleString()} Z
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!selectedCanUnlock || Boolean(activeFlight)}
                  onClick={() => {
                    soundEngine.playTransform();
                    onLaunchShipFlight(selectedPlanet.id);
                  }}
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
                    selectedCanUnlock && !activeFlight
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {activeFlight ? (
                    <>
                      <Rocket className="h-3.5 w-3.5" />
                      Ship In Transit...
                    </>
                  ) : selectedCanUnlock ? (
                    <>
                      <Rocket className="h-3.5 w-3.5" />
                      Chart &amp; Launch Ship ({selectedPlanet.travelCostZeni.toLocaleString()} Z)
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      {selectedMeetsPL ? 'Need More Zeni' : 'Need Higher Base PL'}
                    </>
                  )}
                </button>
              </>
            ) : selectedExiled && selectedPlanet.id !== 'dbz_vegeta' ? (
              <div className="rounded-lg border border-rose-500/45 bg-rose-950/35 px-3.5 py-2.5 text-xs text-rose-200">
                Landing &amp; planetary training are blocked while exiled. Defeat{' '}
                <strong>{selectedStoryConfig?.antagonistName ?? selectedPlanet.bossName}</strong>{' '}
                below to regain access.
              </div>
            ) : (
              <div className="grid gap-2">
                {selectedExiled && selectedPlanet.id === 'dbz_vegeta' && (
                  <div className="rounded-lg border border-rose-500/45 bg-rose-950/30 px-3.5 py-2 text-xs text-rose-200">
                    Thrown out of the Saiyan Palace — training in the <strong>Wastes of Vegeta</strong> (+10% Wasteland Zenkai surge). Defeat King Vegeta to enter the Palace!
                  </div>
                )}
                {!selectedActive && (
                  <button
                    type="button"
                    disabled={Boolean(activeFlight)}
                    onClick={() => {
                      soundEngine.playTransform();
                      onLaunchShipFlight(selectedPlanet.id);
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-45 transition-colors whitespace-nowrap"
                  >
                    <Rocket className="h-3.5 w-3.5" />
                    {activeFlight
                      ? 'Ship In Transit...'
                      : selectedExiled && selectedPlanet.id === 'dbz_vegeta'
                      ? 'Launch Ship to Wastes of Vegeta'
                      : `Launch Ship to ${selectedPlanet.name.split(' (')[0]}`}
                  </button>
                )}

                <button
                  type="button"
                  disabled={!canAffordDrill || !selectedActive || Boolean(activeFlight)}
                  onClick={() => {
                    soundEngine.playStrike(true);
                    const res = onTrainOnPlanet(selectedPlanet);
                    if (res && typeof res.summary === 'string') {
                      setLastPlanetSummary(res.summary);
                    }
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap"
                >
                  <Flame className="h-3.5 w-3.5" />
                  {activeFlight
                    ? 'In Transit — Arrive to Train'
                    : !selectedActive
                    ? `Dock Ship at ${selectedPlanet.name.split(' (')[0]} to Train`
                    : canAffordDrill
                    ? selectedExiled && selectedPlanet.id === 'dbz_vegeta'
                      ? `Train in Wastes of Vegeta (-${selectedDrillReward.staminaCost} Stamina)`
                      : `Train on ${selectedPlanet.name.split(' (')[0]} (-${selectedDrillReward.staminaCost} Stamina)`
                    : 'Low Stamina — Meditate'}
                </button>
              </div>
            )}

            {/* Planetary Destruction Action */}
            {!selectedDestroyed && (
              <div className="pt-1">
                {!selectedCanDestroy ? (
                  <div className="flex items-center gap-2 rounded-lg border border-cyan-500/35 bg-cyan-950/20 px-3 py-2 text-[11px] text-cyan-200">
                    <Shield className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                    <span>
                      Protected Realm (Kais, Beerus &amp; Omni-King Palace) — cannot be blown up.
                    </span>
                  </div>
                ) : confirmDestroyId === selectedPlanet.id ? (
                  <div className="rounded-lg border border-rose-500/60 bg-rose-950/35 p-3 space-y-2">
                    <p className="text-[11px] font-semibold text-rose-200">
                      Obliterate {selectedPlanet.name.split(' (')[0]}? Only Namekian or Super Dragon Balls can bring it back.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={Boolean(activeFlight)}
                        onClick={() => {
                          setConfirmDestroyId(null);
                          setExplodingPlanetId(selectedPlanet.id);
                          window.setTimeout(() => {
                            setExplodingPlanetId((curr) =>
                              curr === selectedPlanet.id ? null : curr
                            );
                          }, 700);
                          onDestroyPlanet(selectedPlanet.id);
                        }}
                        className="flex-1 rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-45 transition-colors whitespace-nowrap"
                      >
                        Confirm Blow Up
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setConfirmDestroyId(null);
                        }}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={Boolean(activeFlight)}
                    onClick={() => {
                      soundEngine.playClick();
                      setConfirmDestroyId(selectedPlanet.id);
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-500/45 bg-rose-950/30 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900/45 disabled:opacity-45 transition-colors whitespace-nowrap"
                  >
                    <Zap className="h-3.5 w-3.5 text-orange-400" />
                    Blow Up {selectedPlanet.name.split(' (')[0]}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Dedicated Planet Boss Dossier */}
          <div className="rounded-lg border border-rose-500/35 bg-[#070B14] p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-rose-300">
                  Planetary Guardian Boss
                </p>
                <h4 className="font-display text-lg tracking-wide text-white">
                  {selectedBoss ? selectedBoss.name : selectedPlanet.bossName}
                </h4>
                {selectedBoss && (
                  <p className="text-[11px] text-slate-400">{selectedBoss.title}</p>
                )}
              </div>
              <span
                className={`font-mono-tabular text-[11px] font-bold whitespace-nowrap shrink-0 ${
                  selectedBossDefeated ? 'text-emerald-400' : 'text-rose-300'
                }`}
              >
                {selectedBossDefeated ? `CLEARED (${selectedBossWins}x)` : 'UNDEFEATED'}
              </span>
            </div>

            {selectedBoss && (
              <div className="space-y-1 text-xs text-slate-300">
                <p className="font-mono-tabular">
                  Boss Power Level:{' '}
                  <strong className="text-amber-300">
                    {formatPowerNumber(selectedBoss.powerLevel)}
                  </strong>
                </p>
                <p className="text-[11px] text-slate-400">
                  Signature Attack: <span className="text-slate-200">{selectedBoss.specialAttack}</span>
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {selectedBoss.description}
                </p>
              </div>
            )}

            <button
              type="button"
              disabled={selectedDestroyed}
              onClick={() => {
                soundEngine.playClick();
                onChallengePlanetBoss(
                  selectedPlanet.bossId,
                  selectedStoryProgress.status === 'REMATCH_READY'
                );
              }}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                selectedExiled
                  ? 'bg-rose-500 text-white hover:bg-rose-400'
                  : 'border border-rose-500/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              {selectedDestroyed
                ? 'Planet Destroyed — Restore to Challenge'
                : selectedExiled && selectedPlanet.id === 'dbz_vegeta'
                ? 'Challenge King Vegeta for the Throne'
                : selectedExiled
                ? `Challenge ${selectedPlanet.bossName.split(' (')[0]} to Lift Exile`
                : `Fight ${selectedPlanet.bossName.split(' (')[0]}`}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
