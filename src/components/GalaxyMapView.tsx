import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Flame,
  Globe2,
  Lock,
  MapPin,
  Swords,
} from 'lucide-react';
import { ASSETS, SAGA_BOSSES, formatPowerNumber } from '../data/gameData';
import {
  GALAXY_PLANETS,
  computePlanetaryTrainingReward,
  getActiveGalaxyPlanet,
  getGalaxyPlanetById,
} from '../data/galaxyPlanets';
import { GalaxyPlanet, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';

type EraFilter = 'ALL' | 'DBZ' | 'DBGT' | 'DBS';

interface GalaxyMapViewProps {
  player: PlayerProgress;
  onUnlockAndTravelPlanet: (planetId: string) => void;
  onTrainOnPlanet: (planet: GalaxyPlanet) => { summary: string } | void;
  onChallengePlanetBoss: (bossId: string) => void;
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
}> = ({ planet, sizePx, isLocked }) => {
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
  onUnlockAndTravelPlanet,
  onTrainOnPlanet,
  onChallengePlanetBoss,
}) => {
  const [eraFilter, setEraFilter] = useState<EraFilter>('ALL');
  const [selectedPlanetId, setSelectedPlanetId] = useState<string>(
    player.activeGalaxyPlanetId || 'dbz_earth'
  );
  const [mapBgFailed, setMapBgFailed] = useState(false);
  const [lastPlanetSummary, setLastPlanetSummary] = useState<string | null>(null);

  const activePlanet = getActiveGalaxyPlanet(player);
  const selectedPlanet = getGalaxyPlanetById(selectedPlanetId);
  const unlockedCount = player.unlockedGalaxyPlanetIds.length;
  const defeatedPlanetBossCount = useMemo(
    () =>
      GALAXY_PLANETS.filter((p) => player.defeatedBossIds.includes(p.bossId)).length,
    [player.defeatedBossIds]
  );

  const selectedUnlocked = player.unlockedGalaxyPlanetIds.includes(selectedPlanet.id);
  const selectedActive = player.activeGalaxyPlanetId === selectedPlanet.id;
  const selectedMeetsPL = player.basePowerLevel >= selectedPlanet.requiredBasePL;
  const selectedCanAfford = player.zeni >= selectedPlanet.travelCostZeni;
  const selectedCanUnlock = !selectedUnlocked && selectedMeetsPL && selectedCanAfford;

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
  const canAffordDrill = player.stamina >= selectedDrillReward.staminaCost;

  return (
    <div className="space-y-5">
      {/* Compact Physical Galaxy Map Header & Era Filter */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3">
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
            </p>
            <p className="font-mono-tabular text-amber-300 font-semibold">
              Zeni: {player.zeni.toLocaleString()} Z
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0B101B] p-1">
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

      {/* Physical Galaxy Canvas + Selected Planet & Boss Panel */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left 8 cols: Physical Galaxy Star Map */}
        <section className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#080D18] overflow-hidden">
          <div className="overflow-x-auto">
            <div className="relative h-[560px] min-w-[680px] w-full select-none">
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
                  const bothUnlocked =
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
                        bothUnlocked
                          ? 'rgba(250, 204, 21, 0.42)'
                          : 'rgba(148, 163, 184, 0.22)'
                      }
                      strokeWidth={bothUnlocked ? 1.8 : 1.2}
                      strokeDasharray={bothUnlocked ? 'none' : '5 5'}
                      opacity={matchesEra ? 1 : 0.25}
                    />
                  );
                })}
              </svg>

              {/* Quadrant & Dimension Sector Labels */}
              <span className="pointer-events-none absolute left-4 top-3 text-[11px] font-semibold tracking-wider text-fuchsia-300/70">
                KAIOSHIN OUTER REALM
              </span>
              <span className="pointer-events-none absolute left-4 bottom-3 text-[11px] font-semibold tracking-wider text-sky-300/70">
                UNIVERSE 7 · NORTH &amp; EAST GALAXY
              </span>
              <span className="pointer-events-none absolute right-4 top-3 text-[11px] font-semibold tracking-wider text-cyan-200/80">
                ZERO DIMENSION &amp; UNIVERSE 6
              </span>
              <span className="pointer-events-none absolute right-4 bottom-3 text-[11px] font-semibold tracking-wider text-amber-300/70">
                GRAND TOUR &amp; SHADOW SECTOR
              </span>

              {/* Physical Clickable Planets */}
              {GALAXY_PLANETS.map((planet) => {
                const unlocked = player.unlockedGalaxyPlanetIds.includes(planet.id);
                const isActive = player.activeGalaxyPlanetId === planet.id;
                const isSelected = selectedPlanet.id === planet.id;
                const bossDefeated = player.defeatedBossIds.includes(planet.bossId);
                const matchesEra = eraFilter === 'ALL' || planet.era === eraFilter;
                const sizePx = PLANET_SIZE_PX[planet.planetSize];

                return (
                  <button
                    key={planet.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedPlanetId(planet.id);
                    }}
                    aria-label={`${planet.name} — Boss: ${planet.bossName}`}
                    style={{
                      left: `${planet.mapX}%`,
                      top: `${planet.mapY}%`,
                    }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-none transition-opacity duration-200 ${
                      matchesEra ? 'opacity-100 z-10' : 'opacity-25 z-0'
                    } ${isSelected ? 'z-20' : ''}`}
                  >
                    <div className="relative flex items-center justify-center">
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

                      {/* Docked Ship Ring */}
                      {isActive && (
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
                        isLocked={!unlocked}
                      />

                      {/* Corner State Marker (Lock or Boss Defeated) */}
                      {!unlocked ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-950/90 border border-slate-700 text-slate-400"
                        >
                          <Lock className="h-2.5 w-2.5" />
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
                      className={`mt-1.5 px-1.5 py-0.5 rounded text-[11px] font-semibold leading-tight whitespace-nowrap ${
                        isSelected
                          ? 'bg-slate-950/90 text-amber-300 border border-amber-400/50'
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
            </div>
          </div>

          {/* Map Legend Bar */}
          <div className="border-t border-slate-800 bg-[#0B101B] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-slate-300 font-medium">
                Click any planet on the star chart to inspect, travel, train, or fight its boss.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-emerald-300">Green Ring: Docked</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300">Gold Ring: Selected</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">Checkmark: Planet Boss Cleared</span>
            </div>
          </div>
        </section>

        {/* Right 4 cols: Selected Planet & Planet Boss Inspector */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <PlanetSphereGraphic
                planet={selectedPlanet}
                sizePx={46}
                isLocked={!selectedUnlocked}
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-400 truncate">
                  {selectedPlanet.era} · {selectedPlanet.quadrant}
                </p>
                <h3 className={`font-display text-xl tracking-wide truncate ${selectedPlanet.accentText}`}>
                  {selectedPlanet.name}
                </h3>
                <p className="text-[11px] text-slate-400">{selectedPlanet.gravityLabel}</p>
              </div>
            </div>

            <span
              className={`font-mono-tabular text-xs font-bold whitespace-nowrap shrink-0 ${
                selectedActive
                  ? 'text-emerald-300'
                  : selectedUnlocked
                  ? 'text-amber-300'
                  : 'text-slate-400'
              }`}
            >
              {selectedActive ? 'DOCKED' : selectedUnlocked ? 'CHARTED' : 'LOCKED'}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-slate-300">{selectedPlanet.description}</p>

          {/* Planet Multipliers */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-2.5">
              <p className="text-slate-400">Power Multiplier</p>
              <p className="font-mono-tabular text-sm font-bold text-amber-300">
                {selectedPlanet.powerMultiplier}x PL
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-2.5">
              <p className="text-slate-400">Stat Growth</p>
              <p className="font-mono-tabular text-sm font-bold text-sky-300">
                {selectedPlanet.statMultiplier}x Stats
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-2.5">
              <p className="text-slate-400">Zeni &amp; Radar</p>
              <p className="font-mono-tabular text-sm font-bold text-emerald-300">
                {selectedPlanet.zeniMultiplier}x Z · +{Math.round(selectedPlanet.dragonDropBonus * 100)}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-2.5">
              <p className="text-slate-400">Drill Yield</p>
              <p className="font-mono-tabular text-sm font-bold text-slate-100">
                +{formatPowerNumber(selectedDrillReward.powerGain)} PL
              </p>
            </div>
          </div>

          {/* Unlock Requirements or Travel / Train Actions */}
          <div className="space-y-2.5 border-t border-slate-800 pt-3">
            {!selectedUnlocked ? (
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
                  disabled={!selectedCanUnlock}
                  onClick={() => {
                    soundEngine.playTransform();
                    onUnlockAndTravelPlanet(selectedPlanet.id);
                  }}
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors ${
                    selectedCanUnlock
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {selectedCanUnlock ? (
                    <>
                      <Compass className="h-3.5 w-3.5" />
                      Chart &amp; Travel ({selectedPlanet.travelCostZeni.toLocaleString()} Z)
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      {selectedMeetsPL ? 'Need More Zeni' : 'Need Higher Base PL'}
                    </>
                  )}
                </button>
              </>
            ) : (
              <div className="grid gap-2">
                {!selectedActive && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onUnlockAndTravelPlanet(selectedPlanet.id);
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition-colors"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Travel to {selectedPlanet.name.split(' (')[0]}
                  </button>
                )}

                <button
                  type="button"
                  disabled={!canAffordDrill}
                  onClick={() => {
                    soundEngine.playStrike(true);
                    if (!selectedActive) {
                      onUnlockAndTravelPlanet(selectedPlanet.id);
                    }
                    const res = onTrainOnPlanet(selectedPlanet);
                    if (res && typeof res.summary === 'string') {
                      setLastPlanetSummary(res.summary);
                    }
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors"
                >
                  <Flame className="h-3.5 w-3.5" />
                  {canAffordDrill
                    ? `Train on ${selectedPlanet.name.split(' (')[0]} (-${selectedDrillReward.staminaCost} Stamina)`
                    : 'Low Stamina — Meditate'}
                </button>
              </div>
            )}
          </div>

          {/* Dedicated Planet Boss Dossier */}
          <div className="rounded-lg border border-rose-500/35 bg-[#0B101B] p-4 space-y-2.5">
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
              onClick={() => {
                soundEngine.playClick();
                onChallengePlanetBoss(selectedPlanet.bossId);
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/25 transition-colors"
            >
              <Swords className="h-3.5 w-3.5 text-rose-300" />
              Fight {selectedPlanet.bossName.split(' (')[0]}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
