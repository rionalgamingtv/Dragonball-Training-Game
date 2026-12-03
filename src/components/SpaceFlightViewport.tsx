import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Compass, Lock, Navigation, Rocket, Sparkles, Zap } from 'lucide-react';
import { formatDurationClock, formatPowerNumber } from '../data/gameData';
import {
  SPACESHIPS,
  computeFlightTrainingBonus,
  computeRouteDistanceLy,
  computeShipFlightDurationMs,
  getSpaceshipById,
  sanitizeOwnedSpaceships,
} from '../data/spaceshipsData';
import { isGalaxyPlanetDestroyed } from '../data/galaxyPlanets';
import { isExiledFromPlanet } from '../data/planetStorylines';
import {
  ActiveShipFlight,
  GalaxyPlanet,
  PlayerProgress,
  SpaceshipId,
} from '../types/game';
import { soundEngine } from '../utils/sound';

export const ShipVectorGraphic: React.FC<{
  shipId: SpaceshipId;
  size?: number;
  engineActive?: boolean;
  className?: string;
}> = ({ shipId, size = 72, engineActive = false, className = '' }) => {
  const height = Math.round(size * 0.68);

  if (shipId === 'saiyan_pod') {
    return (
      <svg
        width={size}
        height={height}
        viewBox="0 0 120 82"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="podHull" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="65%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </radialGradient>
        </defs>
        {/* Exhaust Flame */}
        <ellipse
          cx="18"
          cy="41"
          rx={engineActive ? 17 : 8}
          ry={engineActive ? 7 : 4}
          fill="#F59E0B"
          opacity={engineActive ? 0.92 : 0.45}
        />
        <ellipse
          cx="22"
          cy="41"
          rx={engineActive ? 10 : 5}
          ry={engineActive ? 4 : 2}
          fill="#FEF3C7"
        />
        {/* Thruster Ring */}
        <rect x="24" y="29" width="11" height="24" rx="4" fill="#475569" stroke="#94A3B8" strokeWidth="1.5" />
        {/* Main Sphere */}
        <circle cx="64" cy="41" r="30" fill="url(#podHull)" stroke="#94A3B8" strokeWidth="2" />
        {/* Equatorial Seam */}
        <path d="M 35 41 Q 64 47 93 41" fill="none" stroke="#475569" strokeWidth="2" />
        <path d="M 52 13 L 52 69" fill="none" stroke="#64748B" strokeWidth="1.5" opacity="0.6" />
        {/* Crimson Viewport */}
        <ellipse cx="78" cy="36" rx="11" ry="9" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.5" />
        <ellipse cx="81" cy="33" rx="4" ry="2.5" fill="#FECACA" opacity="0.7" />
        {/* Stabilizer Fin */}
        <polygon points="44,18 32,8 56,14" fill="#94A3B8" />
        <polygon points="44,64 32,74 56,68" fill="#94A3B8" />
      </svg>
    );
  }

  if (shipId === 'namek_cruiser') {
    return (
      <svg
        width={size}
        height={height}
        viewBox="0 0 120 82"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="namekHull" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A7F3D0" />
            <stop offset="55%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>
        </defs>
        {/* Plasma Wake */}
        <polygon
          points={engineActive ? '2,41 26,33 26,49' : '14,41 26,36 26,46'}
          fill="#2DD4BF"
          opacity={engineActive ? 0.9 : 0.45}
        />
        {/* Upper & Lower Bio-Fins */}
        <path d="M 34 32 L 22 10 L 62 28 Z" fill="#047857" stroke="#6EE7B7" strokeWidth="1.2" />
        <path d="M 34 50 L 22 72 L 62 54 Z" fill="#047857" stroke="#6EE7B7" strokeWidth="1.2" />
        {/* Sleek Fuselage */}
        <path
          d="M 24 41 C 28 24, 68 20, 108 41 C 68 62, 28 58, 24 41 Z"
          fill="url(#namekHull)"
          stroke="#A7F3D0"
          strokeWidth="1.8"
        />
        {/* Canopy Window */}
        <ellipse cx="80" cy="39" rx="14" ry="6" fill="#0F172A" stroke="#5EEAD4" strokeWidth="1.4" />
        <ellipse cx="83" cy="37" rx="6" ry="2" fill="#99F6E4" opacity="0.65" />
        {/* Dorsal Antennae */}
        <circle cx="48" cy="41" r="5" fill="#064E3B" stroke="#6EE7B7" strokeWidth="1.2" />
      </svg>
    );
  }

  if (shipId === 'capsule_ship') {
    return (
      <svg
        width={size}
        height={height}
        viewBox="0 0 120 82"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="capsuleDome" cx="45%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#64748B" />
          </radialGradient>
        </defs>
        {/* Twin Side Thruster Plumes */}
        <ellipse
          cx="18"
          cy="22"
          rx={engineActive ? 16 : 7}
          ry={engineActive ? 5.5 : 3}
          fill="#38BDF8"
          opacity={engineActive ? 0.92 : 0.4}
        />
        <ellipse
          cx="18"
          cy="60"
          rx={engineActive ? 16 : 7}
          ry={engineActive ? 5.5 : 3}
          fill="#38BDF8"
          opacity={engineActive ? 0.92 : 0.4}
        />
        {/* Side Engine Pods */}
        <rect x="24" y="15" width="26" height="14" rx="5" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.4" />
        <rect x="24" y="53" width="26" height="14" rx="5" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.4" />
        {/* Main Circular Capsule Hull */}
        <circle cx="66" cy="41" r="28" fill="url(#capsuleDome)" stroke="#94A3B8" strokeWidth="2" />
        {/* Capsule Blue Belt */}
        <rect x="38" y="37" width="56" height="8" rx="3" fill="#0284C7" />
        {/* Forward Dome Viewport */}
        <path d="M 72 22 C 88 26, 92 36, 92 41 C 92 46, 88 56, 72 60 Z" fill="#0EA5E9" opacity="0.85" />
        <circle cx="58" cy="41" r="7" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="58" y="44" textAnchor="middle" fill="#F8FAFC" fontSize="8" fontWeight="bold">
          C
        </text>
      </svg>
    );
  }

  if (shipId === 'gt_grand_tour') {
    return (
      <svg
        width={size}
        height={height}
        viewBox="0 0 120 82"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gtHull" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="50%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        {/* Main Rear Warp Plume */}
        <polygon
          points={engineActive ? '0,41 26,30 26,52' : '14,41 26,35 26,47'}
          fill="#FB923C"
          opacity={engineActive ? 0.94 : 0.45}
        />
        <polygon
          points={engineActive ? '8,41 26,35 26,47' : '18,41 26,38 26,44'}
          fill="#FEF08A"
        />
        {/* Swept Interceptor Wings */}
        <polygon points="36,34 20,8 68,28" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.5" />
        <polygon points="36,48 20,74 68,54" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.5" />
        {/* Hull Body */}
        <polygon points="24,31 74,25 112,41 74,57 24,51" fill="url(#gtHull)" stroke="#94A3B8" strokeWidth="1.6" />
        {/* Amber Nose Accent */}
        <polygon points="84,31 112,41 84,51" fill="#F59E0B" />
        {/* Bridge Canopy */}
        <polygon points="56,34 80,36 80,46 56,48" fill="#0F172A" stroke="#FDE68A" strokeWidth="1.3" />
      </svg>
    );
  }

  // whis_cube
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 120 82"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cubeFace" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.92" />
          <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      {/* Dimensional Light Trail */}
      {engineActive && (
        <ellipse cx="26" cy="41" rx="22" ry="12" fill="#C084FC" opacity="0.32" />
      )}
      {/* Angel Halo Ring */}
      <ellipse
        cx="64"
        cy="41"
        rx="40"
        ry="12"
        fill="none"
        stroke="#FDE047"
        strokeWidth="2"
        transform="rotate(-14 64 41)"
        opacity="0.85"
      />
      {/* Isometric Cube */}
      <polygon points="64,14 90,28 90,54 64,68 38,54 38,28" fill="url(#cubeFace)" stroke="#BAE6FD" strokeWidth="1.8" />
      <polyline points="38,28 64,42 90,28" fill="none" stroke="#E0F2FE" strokeWidth="1.4" />
      <line x1="64" y1="42" x2="64" y2="68" stroke="#E0F2FE" strokeWidth="1.4" />
      {/* Core Light */}
      <circle cx="64" cy="41" r="6" fill="#FEF08A" opacity="0.95" />
    </svg>
  );
};

const ViewportPlanetRender: React.FC<{
  planet: GalaxyPlanet;
  scale: number;
  opacity?: number;
}> = ({ planet, scale, opacity = 1 }) => {
  const px = Math.round(92 * scale);
  if (px < 6) return null;

  return (
    <div
      className="relative flex items-center justify-center transition-transform duration-75"
      style={{ width: px, height: px, opacity }}
    >
      {planet.hasHalo && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full border-2 border-amber-300/85"
          style={{
            top: -Math.max(4, Math.round(px * 0.18)),
            width: Math.round(px * 0.62),
            height: Math.round(px * 0.2),
          }}
        />
      )}
      {planet.hasRing && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-full border-[3px]"
          style={{
            width: Math.round(px * 1.65),
            height: Math.round(px * 0.42),
            borderColor: `${planet.planetAtmosphere}AA`,
          }}
        />
      )}
      <div
        className="relative h-full w-full overflow-hidden rounded-full border"
        style={{
          borderColor: `${planet.planetAtmosphere}B5`,
          background: `radial-gradient(circle at 30% 26%, ${planet.planetAtmosphere} 0%, ${planet.planetSurface} 58%, #070B14 100%)`,
          boxShadow: `0 0 ${Math.round(px * 0.5)}px ${planet.planetSurface}66`,
        }}
      >
        <div
          aria-hidden="true"
          className="absolute -left-2 top-1/4 h-1/4 w-[125%] -rotate-12 rounded-full opacity-25"
          style={{ backgroundColor: planet.planetAtmosphere }}
        />
        <div
          aria-hidden="true"
          className="absolute right-2 bottom-1/4 h-1/5 w-1/2 rotate-6 rounded-full opacity-20"
          style={{ backgroundColor: '#FFFFFF' }}
        />
      </div>
    </div>
  );
};

interface SpaceFlightViewportProps {
  player: PlayerProgress;
  activePlanet: GalaxyPlanet;
  selectedPlanet: GalaxyPlanet;
  fromPlanet: GalaxyPlanet | null;
  toPlanet: GalaxyPlanet | null;
  activeFlight: ActiveShipFlight | null;
  onLaunchShipFlight: (planetId: string) => void;
  onCompleteFlightNow: () => void;
  onBuyOrSelectSpaceship: (shipId: SpaceshipId) => void;
}

export const SpaceFlightViewport: React.FC<SpaceFlightViewportProps> = ({
  player,
  activePlanet,
  selectedPlanet,
  fromPlanet,
  toPlanet,
  activeFlight,
  onLaunchShipFlight,
  onCompleteFlightNow,
  onBuyOrSelectSpaceship,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [flightProgress, setFlightProgress] = useState<number>(0);

  const ownedShips = sanitizeOwnedSpaceships(player.ownedSpaceshipIds);
  const activeShip = getSpaceshipById(
    activeFlight ? activeFlight.shipId : player.activeSpaceshipId
  );

  // Throttled ~15fps progress tracking during active flight (CSS width transition smooths visual progress)
  useEffect(() => {
    if (!activeFlight) {
      setFlightProgress(0);
      return;
    }

    const tick = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const now = Date.now();
      const total = Math.max(1, activeFlight.arrivalAt - activeFlight.startedAt);
      const pct = Math.max(0, Math.min(1, (now - activeFlight.startedAt) / total));
      setFlightProgress(pct);
    };
    tick();
    const intervalId = window.setInterval(tick, 65);
    return () => window.clearInterval(intervalId);
  }, [activeFlight]);

  // Live HTML5 Canvas Starfield & Warp Streak Engine (~30fps capped & paused when tab is hidden)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.classList.contains('a11y-reduced-motion'));

    const stars = Array.from({ length: 110 }, (_, idx) => ({
      x: ((idx * 73) % 1000) / 1000,
      y: ((idx * 139 + 29) % 1000) / 1000,
      depth: 0.35 + ((idx * 37) % 100) / 100,
      size: idx % 5 === 0 ? 1.8 : 1.1,
    }));

    let rafId = 0;
    let lastTime = performance.now();
    let lastDrawTime = 0;

    const drawFrame = (now: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        rafId = 0;
        return;
      }

      if (!reducedMotion && lastDrawTime !== 0 && now - lastDrawTime < 32) {
        rafId = window.requestAnimationFrame(drawFrame);
        return;
      }
      lastDrawTime = now;

      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const inFlight = Boolean(activeFlight);
      const speedFactor = reducedMotion
        ? 0
        : inFlight
        ? 0.42 * activeShip.speedMultiplier
        : 0.025;

      for (const star of stars) {
        if (!reducedMotion) {
          star.x -= speedFactor * star.depth * dt;
          if (star.x < -0.05) {
            star.x = 1.04;
          }
        }
        const sx = star.x * width;
        const sy = star.y * height;

        if (inFlight && !reducedMotion) {
          const streakLen = Math.min(44, 12 + star.depth * 18 * activeShip.speedMultiplier);
          ctx.strokeStyle =
            star.depth > 0.85
              ? 'rgba(186, 230, 253, 0.82)'
              : 'rgba(148, 163, 184, 0.48)';
          ctx.lineWidth = star.size;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + streakLen, sy);
          ctx.stroke();
        } else {
          ctx.fillStyle =
            star.depth > 0.85
              ? 'rgba(226, 232, 240, 0.82)'
              : 'rgba(148, 163, 184, 0.45)';
          ctx.fillRect(sx, sy, star.size, star.size);
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const handleVisibilityChange = () => {
      if (reducedMotion) return;
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        lastTime = performance.now();
        lastDrawTime = 0;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(lastTime);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeFlight, activeShip.speedMultiplier]);

  const routeDistanceLy = activeFlight
    ? activeFlight.distanceLy
    : computeRouteDistanceLy(activePlanet, selectedPlanet);
  const estimatedFlightMs = computeShipFlightDurationMs(activeShip, routeDistanceLy);
  const flightBonusPreview = computeFlightTrainingBonus(
    player,
    activeShip,
    activeFlight && toPlanet ? toPlanet : selectedPlanet,
    routeDistanceLy
  );

  const etaRemainingSec = activeFlight
    ? Math.max(0, Math.ceil((activeFlight.arrivalAt - Date.now()) / 1000))
    : Math.ceil(estimatedFlightMs / 1000);

  const selectedUnlocked = player.unlockedGalaxyPlanetIds.includes(selectedPlanet.id);
  const selectedExiled = isExiledFromPlanet(player, selectedPlanet.id);
  const selectedDestroyed = isGalaxyPlanetDestroyed(player, selectedPlanet.id);
  const canLaunchSelected =
    !activeFlight &&
    !selectedDestroyed &&
    selectedPlanet.id !== activePlanet.id &&
    (!selectedExiled || selectedPlanet.id === 'dbz_vegeta') &&
    (selectedUnlocked ||
      (player.basePowerLevel >= selectedPlanet.requiredBasePL &&
        player.zeni >= selectedPlanet.travelCostZeni));

  const targetPlanetForButton = selectedPlanet.name.split(' (')[0];
  const shipOrbitBobPx = activeFlight ? Math.sin(flightProgress * Math.PI * 6) * 4 : 0;

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-4 space-y-4">
      {/* Telemetry Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-sky-300 font-medium">
            <Rocket className="h-4 w-4 shrink-0" />
            <span>Starship Visual Flight Deck</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-200 font-semibold">{activeShip.name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-amber-300">
              Warp {activeShip.speedMultiplier}x
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {activeFlight && fromPlanet && toPlanet
              ? `In hyper-transit from ${fromPlanet.name.split(' (')[0]} to ${toPlanet.name.split(' (')[0]} (${activeFlight.distanceLy} LY).`
              : `Orbiting ${activePlanet.name.split(' (')[0]} — select any planet on the Star Chart below to plot a course and launch your ship.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono-tabular">
          <div>
            <span className="text-slate-400">Flights: </span>
            <strong className="text-slate-100">{player.spaceFlightsCompleted ?? 0}</strong>
          </div>
          <div>
            <span className="text-slate-400">Logged: </span>
            <strong className="text-sky-300">
              {(player.lightYearsTraveled ?? 0).toLocaleString()} LY
            </strong>
          </div>
          <div>
            <span className="text-slate-400">Transit Bonus: </span>
            <strong className="text-emerald-300">+{activeShip.transitPLBonusPct}% PL</strong>
          </div>
        </div>
      </div>

      {/* Live Space Viewport Stage */}
      <div className="relative h-[184px] sm:h-[220px] w-full overflow-hidden rounded-xl border border-slate-800 bg-[#050810]">
        <canvas
          ref={canvasRef}
          width={960}
          height={228}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Subtle Deep Space Nebula */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_22%_35%,rgba(14,165,233,0.14),transparent_52%),radial-gradient(ellipse_at_78%_55%,rgba(168,85,247,0.14),transparent_50%)]"
        />

        {/* Origin Planet Receding Left During Flight */}
        {activeFlight && fromPlanet && (
          <div
            className="pointer-events-none absolute top-[43%] -translate-y-1/2 flex flex-col items-center gap-1"
            style={{
              left: `${12 - flightProgress * 26}%`,
              opacity: Math.max(0, 1 - flightProgress * 1.45),
            }}
          >
            <ViewportPlanetRender planet={fromPlanet} scale={Math.max(0.35, 0.9 - flightProgress * 0.55)} />
            <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap">
              {fromPlanet.name.split(' (')[0]}
            </span>
          </div>
        )}

        {/* Active Spaceship in Center / Flight Lane */}
        <div
          className="pointer-events-none absolute top-[43%] -translate-y-1/2 flex flex-col items-center"
          style={{
            left: activeFlight ? `${28 + flightProgress * 26}%` : '22%',
            transform: `translate(-50%, calc(-50% + ${shipOrbitBobPx}px))`,
          }}
        >
          <ShipVectorGraphic
            shipId={activeShip.id}
            size={104}
            engineActive={Boolean(activeFlight)}
          />
          <span className="mt-1 font-mono-tabular text-[11px] font-semibold text-slate-200 whitespace-nowrap">
            {activeShip.name}
          </span>
        </div>

        {/* Docked or Approaching Destination Planet on Right */}
        <div
          className="pointer-events-none absolute top-[43%] -translate-y-1/2 flex flex-col items-center gap-1.5"
          style={{
            right: activeFlight ? `${8 + (1 - flightProgress) * 6}%` : '10%',
          }}
        >
          <ViewportPlanetRender
            planet={activeFlight && toPlanet ? toPlanet : activePlanet}
            scale={activeFlight ? 0.34 + flightProgress * 0.72 : 1.05}
            opacity={activeFlight ? 0.45 + flightProgress * 0.55 : 1}
          />
          <span className="text-[11px] font-semibold text-slate-200 whitespace-nowrap">
            {(activeFlight && toPlanet ? toPlanet : activePlanet).name.split(' (')[0]}
          </span>
        </div>

        {/* Bottom Live Flight / Course HUD */}
        <div className="absolute inset-x-0 bottom-0 border-t border-slate-800/90 bg-[#070B14]/90 px-2.5 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          {activeFlight && fromPlanet && toPlanet ? (
            <>
              <div className="flex flex-1 min-w-0 w-full sm:w-auto sm:min-w-[200px] items-center gap-2 sm:gap-3">
                <span className="text-xs font-semibold text-slate-200 whitespace-nowrap">
                  {fromPlanet.name.split(' (')[0]}
                </span>
                <div className="flex-1 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-sky-400 transition-[width] duration-75"
                    style={{ width: `${Math.round(flightProgress * 100)}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-amber-300 whitespace-nowrap">
                  {toPlanet.name.split(' (')[0]}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono-tabular">
                <span className="text-sky-300 font-semibold">
                  {Math.round(flightProgress * 100)}% · ETA {formatDurationClock(etaRemainingSec)}
                </span>
                <span className="text-emerald-300">
                  +{formatPowerNumber(flightBonusPreview.powerGain)} Transit PL
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onCompleteFlightNow();
                  }}
                  className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Arrive Now
                </button>
              </div>
            </>
          ) : selectedPlanet.id !== activePlanet.id ? (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <Navigation className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>
                  Plotted Course:{' '}
                  <strong className="text-white">{activePlanet.name.split(' (')[0]}</strong>
                  {' → '}
                  <strong className={selectedPlanet.accentText}>{targetPlanetForButton}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-sky-300">{routeDistanceLy} LY</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-slate-300">
                  ETA ~{Math.ceil(estimatedFlightMs / 1000)}s
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular text-emerald-300">
                  +{formatPowerNumber(flightBonusPreview.powerGain)} Flight PL
                </span>
              </div>

              <button
                type="button"
                disabled={!canLaunchSelected}
                onClick={() => {
                  soundEngine.playTransform();
                  onLaunchShipFlight(selectedPlanet.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  canLaunchSelected
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Rocket className="h-3.5 w-3.5" />
                {selectedDestroyed
                  ? 'Planet Destroyed'
                  : selectedExiled && selectedPlanet.id !== 'dbz_vegeta'
                  ? 'Exiled from Destination'
                  : selectedUnlocked
                  ? `Launch Ship to ${targetPlanetForButton}`
                  : player.basePowerLevel < selectedPlanet.requiredBasePL
                  ? `Need ${formatPowerNumber(selectedPlanet.requiredBasePL)} PL`
                  : player.zeni < selectedPlanet.travelCostZeni
                  ? `Need ${selectedPlanet.travelCostZeni.toLocaleString()} Z`
                  : `Chart & Launch (${selectedPlanet.travelCostZeni.toLocaleString()} Z)`}
              </button>
            </>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                Ship docked in stable orbit above{' '}
                <strong className="text-white">{activePlanet.name.split(' (')[0]}</strong>.
              </span>
              <span className="font-mono-tabular text-slate-400">
                Click any other planet on the map below to set flight coordinates.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Starship Hangar */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold tracking-wide text-slate-200 flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            Starship Hangar ({ownedShips.length}/{SPACESHIPS.length} Vessels)
          </h3>
          <span className="text-[11px] text-slate-400">
            Faster ships shorten warp times and award bonus Base PL &amp; Gravity Acclimation every flight.
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {SPACESHIPS.map((ship) => {
            const owned = ownedShips.includes(ship.id);
            const active = activeShip.id === ship.id;
            const meetsPL = player.basePowerLevel >= ship.requiredBasePL;
            const canBuy = !owned && meetsPL && player.zeni >= ship.costZeni;

            return (
              <div
                key={ship.id}
                className={`rounded-lg border p-3 flex flex-col justify-between gap-2.5 ${
                  active
                    ? 'border-sky-400/70 bg-[#131C2E]'
                    : 'border-slate-800 bg-[#070B14]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-center rounded-md bg-[#0B101D] py-2 border border-slate-800/80">
                    <ShipVectorGraphic shipId={ship.id} size={74} engineActive={active} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white truncate">{ship.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{ship.hullClass}</p>
                  </div>
                  <p className="font-mono-tabular text-[11px] text-sky-300">
                    {ship.speedMultiplier}x Warp · +{ship.transitPLBonusPct}% PL
                    {ship.acclimationBonus > 0 ? ` · +${ship.acclimationBonus}% Grav` : ''}
                  </p>
                </div>

                {owned ? (
                  <button
                    type="button"
                    disabled={active || Boolean(activeFlight)}
                    onClick={() => {
                      soundEngine.playClick();
                      onBuyOrSelectSpaceship(ship.id);
                    }}
                    className={`inline-flex w-full items-center justify-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                      active
                        ? 'border border-sky-400/50 bg-sky-500/15 text-sky-200 cursor-default'
                        : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-45'
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    {active ? 'Boarded' : 'Board Ship'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => {
                      soundEngine.playVictory();
                      onBuyOrSelectSpaceship(ship.id);
                    }}
                    className={`inline-flex w-full items-center justify-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                      canBuy
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                        : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {canBuy ? (
                      <>
                        <Zap className="h-3 w-3 shrink-0" />
                        Build ({ship.costZeni.toLocaleString()} Z)
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3 shrink-0" />
                        {!meetsPL
                          ? `${formatPowerNumber(ship.requiredBasePL)} PL`
                          : `${ship.costZeni.toLocaleString()} Z`}
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
