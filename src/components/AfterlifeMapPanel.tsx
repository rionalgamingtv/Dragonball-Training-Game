import React, { useMemo, useState } from 'react';
import {
  Check,
  Cloud,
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
  AFTERLIFE_MAP_NODES,
  AFTERLIFE_MAP_PATHS,
  AfterlifeMapNode,
  AfterlifeRegion,
  computeAfterlifeNodeDrillReward,
  getAfterlifeNodeById,
} from '../data/afterlifeMapData';
import {
  DEFAULT_UNLOCKED_KAI_PLANETS,
  KAI_PLANETS,
  formatPowerNumber,
  getActiveKaiPlanet,
  getEffectivePowerLevel,
} from '../data/gameData';
import {
  getKaiRankForXp,
  getOtherworldKaiMaster,
  sanitizeOtherworldTraining,
} from '../data/otherworldTrainingData';
import { KaiPlanetId, OtherworldKaiMasterId, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';

interface AfterlifeMapPanelProps {
  player: PlayerProgress;
  onSelectKaiPlanet: (planetId: KaiPlanetId) => void;
  onUnlockKaiPlanet: (planetId: KaiPlanetId) => void;
  onTrainAfterlifeLocation: (nodeId: string) => string | void;
  onSelectOtherworldMaster?: (masterId: OtherworldKaiMasterId) => void;
  onRestRecover: () => void;
  onUseSenzu: () => void;
  onGoToOtherworldTournament?: () => void;
  onGoToOtherworldTraining?: () => void;
  onFocusMasterTrial?: (masterId: OtherworldKaiMasterId) => void;
}

const REGION_TABS: Array<{ id: AfterlifeRegion; label: string }> = [
  { id: 'ALL', label: `All Realms (${AFTERLIFE_MAP_NODES.length})` },
  { id: 'QUADRANT_KAIS', label: 'Kai Planets' },
  { id: 'TRAINING_GROUNDS', label: 'Afterlife Training Grounds' },
  { id: 'CHECK_IN', label: 'Check-In, Snake Way & Hell' },
  { id: 'SACRED_REALM', label: 'Sacred World of the Kais' },
];

const STAR_POINTS: Array<{ cx: number; cy: number; r: number; o: number }> = [
  { cx: 64, cy: 48, r: 1.2, o: 0.5 },
  { cx: 148, cy: 84, r: 1.0, o: 0.45 },
  { cx: 238, cy: 42, r: 1.4, o: 0.6 },
  { cx: 318, cy: 175, r: 1.1, o: 0.4 },
  { cx: 428, cy: 52, r: 1.3, o: 0.55 },
  { cx: 552, cy: 44, r: 1.1, o: 0.45 },
  { cx: 716, cy: 58, r: 1.4, o: 0.6 },
  { cx: 760, cy: 174, r: 1.0, o: 0.45 },
  { cx: 830, cy: 42, r: 1.2, o: 0.5 },
  { cx: 952, cy: 62, r: 1.5, o: 0.65 },
  { cx: 944, cy: 248, r: 1.1, o: 0.45 },
  { cx: 896, cy: 356, r: 1.3, o: 0.55 },
  { cx: 292, cy: 492, r: 1.2, o: 0.4 },
  { cx: 524, cy: 488, r: 1.1, o: 0.4 },
  { cx: 714, cy: 494, r: 1.3, o: 0.45 },
];

export const AfterlifeMapPanel: React.FC<AfterlifeMapPanelProps> = ({
  player,
  onSelectKaiPlanet,
  onUnlockKaiPlanet,
  onTrainAfterlifeLocation,
  onSelectOtherworldMaster,
  onRestRecover,
  onUseSenzu,
  onGoToOtherworldTournament,
  onGoToOtherworldTraining,
  onFocusMasterTrial,
}) => {
  const activeKaiPlanet = getActiveKaiPlanet(player);
  const unlockedKaiSet = useMemo(
    () => new Set(player.unlockedKaiPlanetIds ?? DEFAULT_UNLOCKED_KAI_PLANETS),
    [player.unlockedKaiPlanetIds]
  );
  const owState = useMemo(
    () => sanitizeOtherworldTraining(player.otherworldTraining),
    [player.otherworldTraining]
  );

  const [regionFilter, setRegionFilter] = useState<AfterlifeRegion>('ALL');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('afterlife_training_grounds');
  const [trainingNotice, setTrainingNotice] = useState<string | null>(null);

  const selectedNode = getAfterlifeNodeById(selectedNodeId);
  const linkedKaiPlanet = selectedNode.kaiPlanetId
    ? KAI_PLANETS.find((k) => k.id === selectedNode.kaiPlanetId)
    : undefined;
  const isLinkedKaiUnlocked = linkedKaiPlanet ? unlockedKaiSet.has(linkedKaiPlanet.id) : true;
  const isLinkedKaiActive = linkedKaiPlanet ? activeKaiPlanet.id === linkedKaiPlanet.id : false;
  const canUnlockLinkedKai = linkedKaiPlanet
    ? player.basePowerLevel >= linkedKaiPlanet.requiredBasePL &&
      player.zeni >= linkedKaiPlanet.costZeni
    : false;

  const linkedMaster = selectedNode.otherworldMasterId
    ? getOtherworldKaiMaster(selectedNode.otherworldMasterId)
    : undefined;
  const linkedMasterRank = linkedMaster
    ? getKaiRankForXp(linkedMaster.id, owState.masterProgress[linkedMaster.id].xp)
    : undefined;

  const drillPreview = useMemo(
    () => computeAfterlifeNodeDrillReward(player, selectedNode),
    [player, selectedNode]
  );

  const filteredNodes = useMemo(
    () =>
      regionFilter === 'ALL'
        ? AFTERLIFE_MAP_NODES
        : AFTERLIFE_MAP_NODES.filter((node) => node.region === regionFilter),
    [regionFilter]
  );

  const effectivePL = getEffectivePowerLevel(player);
  const isDead = Boolean(player.isDead);

  const handleSelectNode = (node: AfterlifeMapNode) => {
    soundEngine.playClick();
    setSelectedNodeId(node.id);
    setTrainingNotice(null);
  };

  const handleTrainNode = () => {
    if (!isLinkedKaiUnlocked) return;
    if (player.stamina < drillPreview.staminaCost) return;
    const result = onTrainAfterlifeLocation(selectedNode.id);
    if (typeof result === 'string' && result) {
      setTrainingNotice(result);
    }
  };

  return (
    <section className="space-y-5">
      {/* Header & Region Filter */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-2xl tracking-wide text-white">
              <Cloud className="h-5 w-5 text-purple-400 shrink-0" />
              Afterlife &amp; Kai Realms Map
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              <span>
                Active Kai Realm:{' '}
                <strong className={activeKaiPlanet.accentText}>{activeKaiPlanet.name}</strong>
              </span>
              <span aria-hidden="true"> · </span>
              <span>
                {isDead ? (
                  <strong className="text-amber-300">Halo Resonance +25% Active</strong>
                ) : (
                  <span>Mortal Visitor (Halo +25% Bonus in Afterlife)</span>
                )}
              </span>
              <span aria-hidden="true"> · </span>
              <span>
                Kai Planets {unlockedKaiSet.size - 1}/{KAI_PLANETS.length - 1} Unlocked
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onGoToOtherworldTournament && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onGoToOtherworldTournament();
                }}
                className="flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                <Trophy className="h-3.5 w-3.5" />
                Otherworld Tournament
              </button>
            )}
            <div className="text-right">
              <p className="text-[11px] text-slate-400">Effective Combat Power</p>
              <p className="font-mono-tabular text-sm font-bold text-amber-400">
                {formatPowerNumber(effectivePL)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-900/90 p-1">
            {REGION_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setRegionFilter(tab.id);
                  if (tab.id !== 'ALL' && selectedNode.region !== tab.id) {
                    const firstInRegion = AFTERLIFE_MAP_NODES.find((n) => n.region === tab.id);
                    if (firstInRegion) setSelectedNodeId(firstInRegion.id);
                  }
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  regionFilter === tab.id
                    ? 'bg-purple-500 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
            <span>
              <strong className="text-sky-300">Halo Ring</strong> = Active Kai Planet
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-emerald-300">Arena Crest</strong> = Afterlife Training Grounds
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Afterlife Macrocosm SVG Map */}
      <div className="rounded-xl border border-slate-800 bg-[#080B16] overflow-hidden">
        <div className="relative w-full aspect-[1000/540] min-h-[300px]">
          <svg
            viewBox="0 0 1000 540"
            className="h-full w-full select-none"
            role="img"
            aria-label="Interactive Afterlife Map with all Kai Planets and Afterlife Training Grounds"
          >
            <defs>
              <radialGradient id="heavenGlow" cx="52%" cy="35%" r="48%">
                <stop offset="0%" stopColor="#A855F7" stopOpacity="0.16" />
                <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#080B16" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="hellGlow" cx="16%" cy="88%" r="34%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#080B16" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="sacredKaiGlow" cx="89%" cy="22%" r="22%">
                <stop offset="0%" stopColor="#FB7185" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#080B16" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cloudSeaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.08" />
                <stop offset="50%" stopColor="#FBBF24" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.08" />
              </linearGradient>
            </defs>

            {/* Atmospheric Layering */}
            <rect width="1000" height="540" fill="#080B16" />
            <rect width="1000" height="540" fill="url(#heavenGlow)" />
            <rect width="1000" height="540" fill="url(#hellGlow)" />
            <rect width="1000" height="540" fill="url(#sacredKaiGlow)" />

            {/* Star Field */}
            {STAR_POINTS.map((star, idx) => (
              <circle
                key={idx}
                cx={star.cx}
                cy={star.cy}
                r={star.r}
                fill="#E2E8F0"
                opacity={star.o}
              />
            ))}

            {/* Macrocosm Sphere & Sacred Realm Separator */}
            <circle
              cx="492"
              cy="245"
              r="224"
              fill="none"
              stroke="#475569"
              strokeWidth="1"
              strokeDasharray="6 6"
              opacity="0.35"
            />
            <circle
              cx="885"
              cy="118"
              r="74"
              fill="none"
              stroke="#FB7185"
              strokeWidth="1.2"
              strokeDasharray="5 4"
              opacity="0.4"
            />

            {/* Yellow Cloud Sea Horizon dividing Upper Otherworld from Hell (HFIL) */}
            <path
              d="M 0 402 Q 110 386 220 402 T 440 402 T 660 402 T 880 402 T 1000 400 L 1000 426 Q 870 434 740 422 T 490 424 T 230 422 T 0 426 Z"
              fill="url(#cloudSeaGrad)"
            />
            <path
              d="M 0 402 Q 110 386 220 402 T 440 402 T 660 402 T 880 402 T 1000 400"
              fill="none"
              stroke="#FBBF24"
              strokeWidth="1.4"
              opacity="0.45"
            />

            {/* Subtle Quadrant Labels */}
            <text x="26" y="34" fill="#94A3B8" fontSize="10" fontWeight="700" letterSpacing="1.4" opacity="0.65">
              OTHERWORLD MACROCOSM · FOUR KAI QUADRANTS
            </text>
            <text x="802" y="34" fill="#FDA4AF" fontSize="10" fontWeight="700" letterSpacing="1.2" opacity="0.8">
              OUTSIDE MACROCOSM · KAIOSHINKAI
            </text>
            <text x="24" y="421" fill="#FDE68A" fontSize="9.5" fontWeight="700" letterSpacing="1.4" opacity="0.72">
              YELLOW CLOUD SEA
            </text>
            <text x="24" y="524" fill="#FCA5A5" fontSize="9.5" fontWeight="700" letterSpacing="1.4" opacity="0.72">
              LOWER REALM · HELL (HFIL)
            </text>

            {/* Connecting Paths */}
            {AFTERLIFE_MAP_PATHS.map((path, idx) => {
              const fromNode = getAfterlifeNodeById(path.from);
              const toNode = getAfterlifeNodeById(path.to);
              const bothVisible =
                regionFilter === 'ALL' ||
                fromNode.region === regionFilter ||
                toNode.region === regionFilter;

              if (path.style === 'SERPENT') {
                const mx = (fromNode.mapX + toNode.mapX) / 2;
                const my = (fromNode.mapY + toNode.mapY) / 2;
                const d = `M ${fromNode.mapX} ${fromNode.mapY} Q ${mx - 24} ${my - 42} ${mx} ${my} T ${toNode.mapX} ${toNode.mapY}`;
                return (
                  <path
                    key={`${path.from}-${path.to}-${idx}`}
                    d={d}
                    fill="none"
                    stroke="#FBBF24"
                    strokeWidth={bothVisible ? 3 : 1.5}
                    strokeDasharray="6 4"
                    opacity={bothVisible ? 0.72 : 0.2}
                  />
                );
              }

              return (
                <line
                  key={`${path.from}-${path.to}-${idx}`}
                  x1={fromNode.mapX}
                  y1={fromNode.mapY}
                  x2={toNode.mapX}
                  y2={toNode.mapY}
                  stroke={path.style === 'KAI_KAI' ? '#FB7185' : '#64748B'}
                  strokeWidth={bothVisible ? 1.8 : 1}
                  strokeDasharray={path.style === 'KAI_KAI' ? '5 5' : undefined}
                  opacity={bothVisible ? 0.55 : 0.16}
                />
              );
            })}

            {/* Map Nodes */}
            {AFTERLIFE_MAP_NODES.map((node) => {
              const inFilter = regionFilter === 'ALL' || node.region === regionFilter;
              const isSelected = selectedNode.id === node.id;
              const kaiPlanet = node.kaiPlanetId
                ? KAI_PLANETS.find((k) => k.id === node.kaiPlanetId)
                : undefined;
              const isUnlocked = kaiPlanet ? unlockedKaiSet.has(kaiPlanet.id) : true;
              const isActiveKai = kaiPlanet ? activeKaiPlanet.id === kaiPlanet.id : false;
              const isActiveMaster =
                isDead &&
                node.otherworldMasterId &&
                owState.activeMasterId === node.otherworldMasterId;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.mapX}, ${node.mapY})`}
                  onClick={() => handleSelectNode(node)}
                  className="cursor-pointer"
                  opacity={inFilter ? 1 : 0.25}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${node.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectNode(node);
                    }
                  }}
                >
                  {/* Node Halo Glow */}
                  <circle
                    r={node.radius + 10}
                    fill={node.glowColor}
                    opacity={isSelected || isActiveKai || isActiveMaster ? 0.75 : 0.24}
                  />

                  {/* Active Kai Planet Ring */}
                  {isActiveKai && (
                    <circle
                      r={node.radius + 7}
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  )}

                  {/* Selected Indicator Ring */}
                  {isSelected && (
                    <circle
                      r={node.radius + 4}
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth="2.4"
                    />
                  )}

                  {/* Node Core */}
                  {node.isTrainingGrounds ? (
                    <>
                      <polygon
                        points={`0,${-node.radius - 2} ${node.radius + 2},0 0,${node.radius + 2} ${-node.radius - 2},0`}
                        fill={node.nodeColor}
                        stroke="#0F172A"
                        strokeWidth="2.2"
                      />
                      <circle r={node.radius * 0.42} fill="#082F49" opacity="0.4" />
                    </>
                  ) : (
                    <>
                      <circle
                        r={node.radius}
                        fill={node.nodeColor}
                        stroke={isUnlocked ? '#0F172A' : '#334155'}
                        strokeWidth="2"
                        opacity={isUnlocked ? 1 : 0.55}
                      />
                      {/* Planet surface bands */}
                      <ellipse
                        cx={-node.radius * 0.25}
                        cy={-node.radius * 0.22}
                        rx={node.radius * 0.4}
                        ry={node.radius * 0.22}
                        fill="#FFFFFF"
                        opacity="0.22"
                      />
                    </>
                  )}

                  {/* King Kai Halo Ring on Grand Kai / Spirit Master */}
                  {isActiveMaster && (
                    <ellipse
                      cx="0"
                      cy={-node.radius - 8}
                      rx="9"
                      ry="3"
                      fill="none"
                      stroke="#FDE047"
                      strokeWidth="2"
                    />
                  )}

                  {/* Lock badge for Grand Kai / Supreme Kai before unlocking */}
                  {!isUnlocked && (
                    <g transform={`translate(${node.radius - 2}, ${-node.radius + 2})`}>
                      <circle r="7" fill="#0F172A" stroke="#64748B" strokeWidth="1.2" />
                      <text
                        x="0"
                        y="3.5"
                        textAnchor="middle"
                        fill="#94A3B8"
                        fontSize="8"
                        fontWeight="700"
                      >
                        L
                      </text>
                    </g>
                  )}

                  {/* Label */}
                  <text
                    y={node.radius + 15}
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : isUnlocked ? '#E2E8F0' : '#94A3B8'}
                    fontSize={isSelected ? '11.5' : '10.5'}
                    fontWeight={isSelected || node.isTrainingGrounds ? '700' : '600'}
                  >
                    {node.shortName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Afterlife Location Command Deck */}
      <div className="grid gap-5 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className={`font-semibold ${selectedNode.accentText}`}>
                    {selectedNode.regionLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedNode.environmentNote}</span>
                </div>
                <h3 className="font-display text-2xl tracking-wide text-white mt-0.5">
                  {selectedNode.name}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Guardian / Mentor: <strong className="text-slate-200">{selectedNode.guardianName}</strong>
                </p>
              </div>

              <div className="text-right text-xs">
                {isLinkedKaiActive ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-sky-300">
                    <Navigation className="h-3.5 w-3.5" />
                    Active Kai Planet
                  </span>
                ) : !isLinkedKaiUnlocked && linkedKaiPlanet ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                    <Lock className="h-3.5 w-3.5" />
                    Locked Realm
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                    Accessible
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
              {selectedNode.description}
            </p>

            {/* Kai Planet Bonuses & Master Rank Strip */}
            {(linkedKaiPlanet || linkedMaster) && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {linkedKaiPlanet && (
                  <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-3 py-2.5 space-y-1 text-xs">
                    <p className="text-[11px] font-semibold text-slate-400">
                      Dojo Realm Aura ({linkedKaiPlanet.name})
                    </p>
                    <p className="font-mono-tabular font-bold text-amber-300">
                      {linkedKaiPlanet.powerMultiplier}x Power · +{linkedKaiPlanet.masteryBonusXp} Mastery XP
                    </p>
                    <p className="font-mono-tabular text-[11px] text-slate-400">
                      STR {linkedKaiPlanet.strengthMultiplier}x · KI {linkedKaiPlanet.kiMultiplier}x · SPD {linkedKaiPlanet.speedMultiplier}x · END {linkedKaiPlanet.enduranceMultiplier}x
                    </p>
                  </div>
                )}

                {linkedMaster && linkedMasterRank && (
                  <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-3 py-2.5 space-y-1 text-xs">
                    <p className="text-[11px] font-semibold text-slate-400">
                      Afterlife Spirit Mastery ({linkedMaster.name})
                    </p>
                    <p className={`font-mono-tabular font-bold ${linkedMaster.accentText}`}>
                      Rank {linkedMasterRank.rank} / 3 · {owState.masterProgress[linkedMaster.id].xp.toLocaleString()} Spirit XP
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {linkedMaster.spiritMultiplierName}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Training Drill Preview */}
            <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white">
                  Drill: {selectedNode.drillName}
                </span>
                <span className="font-mono-tabular text-amber-300">
                  Cost {drillPreview.staminaCost} Stamina ·{' '}
                  {isDead ? 'Halo +25% Included' : 'Visit Mode'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tabular text-[11px]">
                <span className="text-amber-300">+{formatPowerNumber(drillPreview.powerGain)} Base PL</span>
                <span className="text-slate-300">+{drillPreview.strengthGain} STR</span>
                <span className="text-slate-300">+{drillPreview.kiGain} KI</span>
                <span className="text-slate-300">+{drillPreview.speedGain} SPD</span>
                <span className="text-slate-300">+{drillPreview.enduranceGain} END</span>
                <span className="text-sky-300">+{drillPreview.masteryGain} Mastery XP</span>
                {drillPreview.spiritXpGain > 0 && (
                  <span className="text-purple-300">
                    +{drillPreview.spiritXpGain} Spirit XP ({getOtherworldKaiMaster(drillPreview.targetMasterId).name})
                  </span>
                )}
                <span className="text-emerald-300">+{drillPreview.zeniGain.toLocaleString()} Zeni</span>
              </div>
            </div>

            {trainingNotice && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200">
                <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{trainingNotice}</span>
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div className="border-t border-slate-800 pt-3 flex flex-wrap items-center gap-2.5">
            {linkedKaiPlanet && !isLinkedKaiUnlocked ? (
              <div className="w-full space-y-2">
                <p className="text-xs text-slate-400">
                  Unlock Requirement:{' '}
                  <strong className={player.basePowerLevel >= linkedKaiPlanet.requiredBasePL ? 'text-emerald-400' : 'text-rose-400'}>
                    {formatPowerNumber(linkedKaiPlanet.requiredBasePL)} Base PL
                  </strong>
                  <span aria-hidden="true"> · </span>
                  <strong className={player.zeni >= linkedKaiPlanet.costZeni ? 'text-emerald-400' : 'text-rose-400'}>
                    {linkedKaiPlanet.costZeni.toLocaleString()} Zeni
                  </strong>
                </p>
                <button
                  type="button"
                  disabled={!canUnlockLinkedKai}
                  onClick={() => {
                    soundEngine.playTransform();
                    onUnlockKaiPlanet(linkedKaiPlanet.id);
                    setTrainingNotice(`Unlocked ${linkedKaiPlanet.name} and set as your active Kai Realm!`);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-400 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  <Compass className="h-4 w-4" />
                  Unlock &amp; Travel to {linkedKaiPlanet.name} ({linkedKaiPlanet.costZeni.toLocaleString()} Zeni)
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  disabled={player.stamina < drillPreview.staminaCost}
                  onClick={handleTrainNode}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  <Flame className="h-4 w-4" />
                  Train: {selectedNode.drillName}
                </button>

                {linkedKaiPlanet && !isLinkedKaiActive && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectKaiPlanet(linkedKaiPlanet.id);
                      setTrainingNotice(`${linkedKaiPlanet.name} set as your active Kai Realm!`);
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-500/15 px-3.5 py-2.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Set Active Kai Planet
                  </button>
                )}

                {player.stamina < drillPreview.staminaCost && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onRestRecover();
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                    >
                      Rest (Full Stamina)
                    </button>
                    {player.senzuBeans > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playVictory();
                          onUseSenzu();
                        }}
                        className="flex items-center gap-1 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
                      >
                        <HeartPulse className="h-3.5 w-3.5" />
                        Senzu ({player.senzuBeans})
                      </button>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right: Kai Mentor / Grounds Special Actions */}
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-purple-300">
                  {selectedNode.isTrainingGrounds
                    ? 'Celestial Training Complex'
                    : linkedMaster
                    ? 'Afterlife Spirit Trial Mentor'
                    : 'Otherworld Realm Overview'}
                </p>
                <h4 className="font-display text-xl tracking-wide text-white">
                  {selectedNode.trainingFocusLabel}
                </h4>
              </div>
              <Shield className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              {selectedNode.isTrainingGrounds
                ? 'Here in the Afterlife Training Grounds beside Grand Kai’s Palace, departed champions hone every combat discipline with zero mortal limits and compete in the Otherworld Tournament.'
                : linkedMaster
                ? isDead
                  ? `Your spirit can assign ${linkedMaster.name} as your active Afterlife mentor to earn permanent ${linkedMaster.spiritMultiplierName} tiers from both Spirit Trials and passive 3s Afterlife ticks.`
                  : `${linkedMaster.name}'s exclusive Spirit Trials require entering the Afterlife, though you can already harness their Kai Planet aura and train here directly.`
                : 'Traverse Check-In Station, Snake Way, Hell (HFIL), and the Sacred World of the Kais to stack specialized stats, Endurance, and Form Mastery.'}
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-3 py-2">
                <p className="text-[11px] text-slate-400">Stamina Available</p>
                <p className="font-mono-tabular font-bold text-white">
                  {player.stamina} / {player.maxStamina}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B101B] px-3 py-2">
                <p className="text-[11px] text-slate-400">Spirit Multiplier Bonus</p>
                <p className="font-mono-tabular font-bold text-purple-300">
                  {isDead ? '+25% Halo Active' : 'Standard (Alive)'}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-3 flex flex-col gap-2">
            {linkedMaster && onSelectOtherworldMaster && isDead && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectOtherworldMaster(linkedMaster.id);
                  onFocusMasterTrial?.(linkedMaster.id);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-400 transition-colors whitespace-nowrap"
              >
                <Swords className="h-4 w-4" />
                {owState.activeMasterId === linkedMaster.id
                  ? `Run ${linkedMaster.name} Spirit Trial`
                  : `Train Spirit Trial with ${linkedMaster.name}`}
              </button>
            )}

            {selectedNode.supportsTournament && onGoToOtherworldTournament && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onGoToOtherworldTournament();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
              >
                <Trophy className="h-4 w-4" />
                Enter Otherworld Tournament (Grand Kai Arena)
              </button>
            )}

            {onGoToOtherworldTraining && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onGoToOtherworldTraining();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap"
              >
                <Zap className="h-4 w-4 text-amber-400" />
                Open Otherworld Spirit Trials
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Directory Grid of All Kai Planets & Afterlife Grounds */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-lg tracking-wide text-white">
            <Sparkles className="h-4 w-4 text-purple-400" />
            All Kai Planets &amp; Afterlife Grounds ({filteredNodes.length})
          </h3>
          <span className="text-xs text-slate-400">
            Click any location to inspect multipliers, Spirit Trials, or train directly
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredNodes.map((node) => {
            const kaiPlanet = node.kaiPlanetId
              ? KAI_PLANETS.find((k) => k.id === node.kaiPlanetId)
              : undefined;
            const unlocked = kaiPlanet ? unlockedKaiSet.has(kaiPlanet.id) : true;
            const activeKai = kaiPlanet ? activeKaiPlanet.id === kaiPlanet.id : false;
            const selected = selectedNode.id === node.id;

            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleSelectNode(node)}
                className={`text-left rounded-lg border p-3.5 transition-colors space-y-1.5 ${
                  selected
                    ? `${node.borderColor} bg-[#172033]`
                    : unlocked
                    ? 'border-slate-800 bg-[#0B101B] hover:border-slate-700'
                    : 'border-slate-800/70 bg-[#090D17] hover:border-slate-700/80 opacity-85'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: node.nodeColor }}
                    />
                    <span className={`font-display text-base truncate ${node.accentText}`}>
                      {node.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold shrink-0">
                    {activeKai ? (
                      <span className="text-sky-300">Active Kai</span>
                    ) : node.isTrainingGrounds ? (
                      <span className="text-emerald-300">Grounds</span>
                    ) : !unlocked && kaiPlanet ? (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Lock className="h-3 w-3" />
                        {formatPowerNumber(kaiPlanet.requiredBasePL)}
                      </span>
                    ) : (
                      <span className="text-slate-400">Open</span>
                    )}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 truncate">
                  {node.guardianName} · {node.environmentNote}
                </p>
                <p className="text-[11px] text-slate-300 truncate">
                  {node.trainingFocusLabel}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
