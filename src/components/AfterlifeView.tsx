import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Crown,
  Flame,
  Lock,
  Map,
  Moon,
  Pause,
  Play,
  Scale,
  Shirt,
  Sparkles,
  Trophy,
  UserCheck,
} from 'lucide-react';
import {
  AFTERLIFE_MAP_NODES,
  AfterlifeMapNode,
  computeAfterlifeNodeDrillReward,
  getAfterlifeNodeById,
} from '../data/afterlifeMapData';
import {
  DragonBallOutfitEra,
  OUTFIT_ERA_LABELS,
  OUTFIT_STYLE_OPTIONS,
  SAIYAN_ARMOR_STYLE_OPTIONS,
  buildOutfitSwitchPatch,
  isBareTorsoOutfitId,
  isShortsOutfitId,
} from '../data/characterCreationData';
import {
  ASSETS,
  formatDurationClock,
  formatPowerNumber,
  getActivePlayerForm,
  getDefaultAlignmentForRace,
  getEffectiveAfterlifeClothing,
  getKaiPlanetById,
} from '../data/gameData';
import {
  OTHERWORLD_KAI_MASTERS,
  computeAfterlifeTickRates,
  computeHfilTickRates,
  getKaiRankForXp,
  getOtherworldKaiMaster,
  sanitizeOtherworldTraining,
} from '../data/otherworldTrainingData';
import {
  ActiveTab,
  AfterlifeAutoFocus,
  AfterlifeRealmZone,
  KaiPlanetId,
  OtherworldKaiMasterId,
  PlayerProgress,
  RestMethod,
  TrainingSpeed,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { AnimatedWarriorSprite } from './AnimatedWarriorSprite';

interface AfterlifeViewProps {
  player: PlayerProgress;
  nowMs: number;
  trainingSpeed: TrainingSpeed;
  autoSleepLowStamina: boolean;
  isAutoSleeping: boolean;
  onChangeTrainingSpeed: (speed: TrainingSpeed) => void;
  onToggleAutoSleepLowStamina: () => void;
  onSelectKaiMaster: (masterId: OtherworldKaiMasterId) => void;
  onSelectOrUnlockKaiPlanet: (planetId: KaiPlanetId) => void;
  onTrainAtAfterlifeNode: (node: AfterlifeMapNode) => { summary: string } | void;
  onToggleAfterlifeAutoTrain: () => void;
  onChangeAfterlifeAutoFocus: (focus: AfterlifeAutoFocus) => void;
  onSelectAfterlifeAutoNode: (nodeId: string) => void;
  onEnterSpiritTrial: () => void;
  onLeaveAfterlifeAsDivine?: () => void;
  onFaceKingYemmaJudgment: () => void;
  onTravelAfterlifeZone: (
    zone: AfterlifeRealmZone,
    autoSelectMasterId?: OtherworldKaiMasterId
  ) => void;
  onRestRecover: (method: RestMethod) => void;
  onUpdateClothing?: (updater: (prev: PlayerProgress) => Partial<PlayerProgress>) => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

const OTHERWORLD_PATHS: Array<[string, string]> = [
  ['king_yemma', 'snake_way'],
  ['snake_way', 'north_kai_planet'],
  ['king_yemma', 'hell_hfil'],
  ['north_kai_planet', 'west_kai_planet'],
  ['north_kai_planet', 'east_kai_planet'],
  ['north_kai_planet', 'south_kai_planet'],
  ['west_kai_planet', 'grand_kai_palace'],
  ['north_kai_planet', 'grand_kai_palace'],
  ['east_kai_planet', 'grand_kai_palace'],
  ['grand_kai_palace', 'otherworld_tournament_grounds'],
  ['grand_kai_palace', 'otherworld_training_grounds'],
  ['grand_kai_palace', 'sacred_kai_realm'],
];

const OtherworldNodeGraphic: React.FC<{
  node: AfterlifeMapNode;
  isSelected: boolean;
}> = ({ node, isSelected }) => {
  if (node.id === 'grand_kai_palace') {
    return (
      <div
        className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 transition-transform duration-200 group-hover:scale-110 ${
          isSelected
            ? 'border-amber-300 bg-emerald-950/90 shadow-[0_0_20px_rgba(250,204,21,0.5)]'
            : 'border-yellow-400/80 bg-emerald-950/85'
        }`}
      >
        <Crown className="h-5 w-5 text-yellow-300" />
      </div>
    );
  }

  if (node.id === 'otherworld_tournament_grounds') {
    return (
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 transition-transform duration-200 group-hover:scale-110 ${
          isSelected
            ? 'border-amber-300 bg-amber-950/90 shadow-[0_0_16px_rgba(251,191,36,0.5)]'
            : 'border-amber-400/80 bg-slate-900/90'
        }`}
      >
        <Trophy className="h-4 w-4 text-amber-300" />
      </div>
    );
  }

  if (node.id === 'otherworld_training_grounds') {
    return (
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded-lg rotate-45 border-2 transition-transform duration-200 group-hover:scale-110 ${
          isSelected
            ? 'border-amber-300 bg-emerald-950/95 shadow-[0_0_16px_rgba(52,211,153,0.45)]'
            : 'border-emerald-400/75 bg-slate-900/90'
        }`}
      >
        <Flame className="h-4 w-4 -rotate-45 text-emerald-300" />
      </div>
    );
  }

  if (node.id === 'king_yemma') {
    return (
      <div
        className={`relative flex h-10 w-12 items-center justify-center rounded-md border-2 transition-transform duration-200 group-hover:scale-110 ${
          isSelected
            ? 'border-amber-300 bg-slate-800 shadow-[0_0_16px_rgba(226,232,240,0.4)]'
            : 'border-slate-400/75 bg-slate-900/95'
        }`}
      >
        <span className="font-display text-[11px] tracking-wider text-slate-100">GATE</span>
      </div>
    );
  }

  if (node.id === 'hell_hfil') {
    return (
      <div
        className={`relative flex h-10 w-12 items-center justify-center rounded-lg border-2 transition-transform duration-200 group-hover:scale-110 ${
          isSelected
            ? 'border-amber-300 bg-rose-950 shadow-[0_0_18px_rgba(244,63,94,0.5)]'
            : 'border-rose-500/80 bg-rose-950/85'
        }`}
      >
        <span className="font-display text-xs tracking-wider text-rose-200">HFIL</span>
      </div>
    );
  }

  if (node.id === 'snake_way') {
    return (
      <div
        className={`relative flex h-7 w-7 items-center justify-center rounded-full border-2 transition-transform duration-200 group-hover:scale-110 ${
          isSelected
            ? 'border-white bg-amber-500 shadow-[0_0_14px_rgba(245,158,11,0.6)]'
            : 'border-amber-300 bg-amber-600/85'
        }`}
      >
        <span className="h-2 w-2 rounded-full bg-amber-100" />
      </div>
    );
  }

  // Kai Planet Spheres (North, West, East, South, Sacred Kai)
  const sizePx = node.id === 'sacred_kai_realm' ? 38 : 34;
  return (
    <div
      className="relative flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
      style={{ width: sizePx, height: sizePx }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 rounded-full border-2 border-amber-300/85"
        style={{ width: 22, height: 7 }}
      />
      <div
        className="h-full w-full rounded-full border-2"
        style={{
          borderColor: isSelected ? '#FDE047' : node.nodeColor,
          background: `radial-gradient(circle at 32% 28%, #FFFFFFAA 0%, ${node.nodeColor} 58%, #070B14 100%)`,
          boxShadow: isSelected
            ? `0 0 18px ${node.nodeColor}`
            : `0 0 10px ${node.nodeColor}55`,
        }}
      />
    </div>
  );
};

export const AfterlifeView: React.FC<AfterlifeViewProps> = ({
  player,
  nowMs,
  trainingSpeed,
  autoSleepLowStamina,
  isAutoSleeping,
  onChangeTrainingSpeed,
  onToggleAutoSleepLowStamina,
  onSelectKaiMaster,
  onSelectOrUnlockKaiPlanet,
  onTrainAtAfterlifeNode,
  onToggleAfterlifeAutoTrain,
  onChangeAfterlifeAutoFocus,
  onSelectAfterlifeAutoNode,
  onEnterSpiritTrial,
  onLeaveAfterlifeAsDivine,
  onFaceKingYemmaJudgment,
  onTravelAfterlifeZone,
  onRestRecover,
  onUpdateClothing,
  onNavigateTab,
}) => {
  const isImmortalOrGod = Boolean(player.hasGodhood || player.hasImmortality);
  const isPendingYemma = !isImmortalOrGod && player.isDead && player.yemmaVerdict === 'PENDING';
  const isHfil = !isImmortalOrGod && player.isDead && player.yemmaVerdict === 'HFIL';
  const isOtherworldAllowed =
    player.isDead && (player.yemmaVerdict === 'OTHERWORLD' || isImmortalOrGod);
  const soulAlignment = player.alignment ?? getDefaultAlignmentForRace(player.raceId);

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    isPendingYemma
      ? 'king_yemma'
      : isHfil
      ? 'hell_hfil'
      : isOtherworldAllowed
      ? 'grand_kai_palace'
      : 'north_kai_planet'
  );
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [lastDrillNotice, setLastDrillNotice] = useState<string | null>(null);
  const [afterlifeWardrobeOpen, setAfterlifeWardrobeOpen] = useState(false);

  useEffect(() => {
    if (isPendingYemma) {
      setSelectedNodeId('king_yemma');
    } else if (isHfil) {
      setSelectedNodeId('hell_hfil');
    }
  }, [isPendingYemma, isHfil]);

  const owState = sanitizeOtherworldTraining(player.otherworldTraining);
  const activeKai = getOtherworldKaiMaster(owState.activeMasterId);
  const activeKaiProgress = owState.masterProgress[activeKai.id];
  const activeKaiRank = getKaiRankForXp(activeKai.id, activeKaiProgress.xp);
  const tickRates = computeAfterlifeTickRates(player);
  const hfilRates = computeHfilTickRates(player);

  const afterlifeSecondsLeft =
    isOtherworldAllowed && player.afterlifeEndsAt
      ? Math.max(0, Math.ceil((player.afterlifeEndsAt - nowMs) / 1000))
      : 0;

  const selectedNode = useMemo(
    () => getAfterlifeNodeById(selectedNodeId),
    [selectedNodeId]
  );
  const selectedReward = computeAfterlifeNodeDrillReward(player, selectedNode);
  const canAffordStamina = player.hasGodhood || player.hasImmortality || player.stamina >= selectedReward.staminaCost;
  const canTrainHere = isPendingYemma
    ? false
    : isHfil
    ? selectedNode.id === 'hell_hfil'
    : isOtherworldAllowed
    ? true
    : selectedNode.id === 'north_kai_planet' ||
      selectedNode.id === 'snake_way' ||
      selectedNode.id === 'king_yemma';

  const selectedNodeKaiMaster = selectedNode.masterId
    ? getOtherworldKaiMaster(selectedNode.masterId)
    : null;
  const selectedNodeKaiPlanet = selectedNode.kaiPlanetId
    ? getKaiPlanetById(selectedNode.kaiPlanetId)
    : null;
  const kaiPlanetUnlocked = selectedNodeKaiPlanet
    ? player.unlockedKaiPlanetIds.includes(selectedNodeKaiPlanet.id)
    : false;
  const kaiPlanetActive = selectedNodeKaiPlanet
    ? player.activeKaiPlanetId === selectedNodeKaiPlanet.id
    : false;
  const canUnlockKaiPlanet =
    selectedNodeKaiPlanet &&
    !kaiPlanetUnlocked &&
    player.basePowerLevel >= selectedNodeKaiPlanet.requiredBasePL &&
    player.zeni >= selectedNodeKaiPlanet.costZeni;

  const currentZoneLabel =
    player.afterlifeLocation === 'HFIL'
      ? 'HFIL / Hell'
      : player.afterlifeLocation === 'SNAKE_WAY'
      ? `Snake Way (${player.snakeWayProgress ?? 0}%)`
      : player.afterlifeLocation === 'GRAND_KAI_PALACE'
      ? "Grand Kai's Palace"
      : player.afterlifeLocation === 'TRAINING_GROUNDS'
      ? 'Otherworld Training Grounds'
      : player.afterlifeLocation === 'KAI_REALM'
      ? 'Kai Planet Sector'
      : "King Yemma's Check-In Station";

  return (
    <div className="space-y-6">
      {/* Compact Otherworld Status Header */}
      <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-300">
              <Map className="h-4 w-4 shrink-0" />
              <span>Physical Otherworld Realm Map</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-mono-tabular font-bold ${
                  isPendingYemma
                    ? 'text-amber-300'
                    : isHfil
                    ? 'text-rose-300'
                    : isOtherworldAllowed
                    ? 'text-cyan-300'
                    : 'text-emerald-300'
                }`}
              >
                {isPendingYemma
                  ? 'Check-In Station · Awaiting King Yemma Judgment'
                  : isHfil
                  ? 'Condemned to HFIL · Dragon Balls Required to Revive'
                  : isOtherworldAllowed
                  ? `Otherworld Spirit · Returns in ${formatDurationClock(afterlifeSecondsLeft)}`
                  : 'Living Mortal Body (Alive)'}
              </span>
            </div>
            <h2 className="font-display text-2xl tracking-wide text-white [text-wrap:balance]">
              Otherworld — Check-In Station, HFIL, Snake Way &amp; Grand Kai’s Palace
            </h2>
            <p className="text-xs text-slate-400">
              {isPendingYemma
                ? `Fallen${player.afterlifeFallenTo ? ` to ${player.afterlifeFallenTo}` : ''}. King Yemma will stamp your soul (${soulAlignment === 'EVIL' ? 'Evil → HFIL' : 'Good → Otherworld'}).`
                : isHfil
                ? `King Yemma sent you straight to HFIL! Upper Otherworld is sealed and auto-revival is disabled — gather 7 Dragon Balls to return to the living world.`
                : isOtherworldAllowed
                ? isImmortalOrGod
                  ? `Divine / Immortal immunity active — King Yemma cannot judge you or force you into HFIL. Explore Otherworld freely (${currentZoneLabel}) or return to life anytime.`
                  : `Allowed into Otherworld (${currentZoneLabel}). Travel Snake Way, visit Grand Kai’s Palace, drill in the Training Grounds, or train under ${activeKai.name}.`
                : isImmortalOrGod
                ? 'Divine / Immortal status active: you cannot die in battle, and King Yemma cannot judge you or send you to HFIL.'
                : 'Explore every physical realm of Afterlife, pick your Kai mentor, or cross into Check-In Station to face King Yemma.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isPendingYemma ? (
              <button
                type="button"
                onClick={onFaceKingYemmaJudgment}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
              >
                <Scale className="h-3.5 w-3.5" />
                Face King Yemma’s Judgment
              </button>
            ) : isHfil ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateTab('DRAGON_BALLS');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-400 transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="h-3.5 w-3.5" />
                Hunt Dragon Balls to Revive
              </button>
            ) : isOtherworldAllowed ? (
              <>
                {isImmortalOrGod && onLeaveAfterlifeAsDivine && (
                  <button
                    type="button"
                    onClick={onLeaveAfterlifeAsDivine}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Return to Living World
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onNavigateTab('TOURNAMENT');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  Otherworld Tournament
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onNavigateTab('DRAGON_BALLS');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
                >
                  Revive via Dragon Balls
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTransform();
                  onEnterSpiritTrial();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {isImmortalOrGod ? 'Visit Otherworld Freely' : 'Enter Afterlife Spirit Trial'}
              </button>
            )}
            {onUpdateClothing && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setAfterlifeWardrobeOpen((open) => !open);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  afterlifeWardrobeOpen
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/60 hover:text-white'
                }`}
              >
                <Shirt className="h-3.5 w-3.5 text-amber-300" />
                Afterlife Clothing
              </button>
            )}
          </div>
        </div>

        {/* Afterlife Add / Remove / Switch Clothing Drawer */}
        {afterlifeWardrobeOpen && onUpdateClothing && (() => {
          const cloth = getEffectiveAfterlifeClothing(player);
          const activeForm = getActivePlayerForm(player);
          const toggleAfterlifePiece = (
            key: 'shirt' | 'armor' | 'shortsMode' | 'wristbands' | 'boots' | 'scouter'
          ) => {
            soundEngine.playClick();
            onUpdateClothing((prev) => {
              const curr = getEffectiveAfterlifeClothing(prev);
              const nextVal = !curr[key];
              const updates: Partial<PlayerProgress> = {
                afterlifeClothing: { ...curr, [key]: nextVal },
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
            <div className="rounded-lg border border-amber-500/35 bg-[#070B14] p-4 grid gap-4 md:grid-cols-12 items-center">
              <div className="md:col-span-3 flex flex-col items-center justify-center rounded-lg border border-slate-800 bg-[#0B1120] p-2">
                <div className="h-36 w-40">
                  <AnimatedWarriorSprite
                    player={player}
                    form={activeForm}
                    pose="IDLE"
                    clothingOverride={cloth}
                    compact
                  />
                </div>
                <span className="mt-1 text-[10px] font-semibold text-amber-300">
                  Afterlife Attire Preview
                </span>
              </div>

              <div className="md:col-span-9 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-200">
                    Afterlife Wardrobe — Add, Remove, or Switch Clothing
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateClothing((prev) => ({
                          afterlifeClothing: {
                            ...getEffectiveAfterlifeClothing(prev),
                            shirt: false,
                            armor: false,
                            shortsMode: true,
                            wristbands: false,
                            boots: false,
                            scouter: false,
                          },
                        }));
                      }}
                      className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-rose-400/70 hover:text-white transition-colors"
                    >
                      Strip All (Bare Muscle)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateClothing((prev) => ({
                          wristbandStyle:
                            prev.wristbandStyle && prev.wristbandStyle !== 'none'
                              ? prev.wristbandStyle
                              : 'turtle_bands',
                          bootStyle:
                            prev.bootStyle && prev.bootStyle !== 'none'
                              ? prev.bootStyle
                              : 'martial_boots',
                          afterlifeClothing: {
                            ...getEffectiveAfterlifeClothing(prev),
                            shirt: !isBareTorsoOutfitId(prev.outfitStyle),
                            armor: Boolean(prev.saiyanArmorStyle && prev.saiyanArmorStyle !== 'none'),
                            shortsMode: isShortsOutfitId(prev.outfitStyle),
                            wristbands: true,
                            boots: true,
                          },
                        }));
                      }}
                      className="rounded border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 transition-colors"
                    >
                      Full Outfit
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5">
                  {[
                    { key: 'shirt' as const, label: cloth.shirt ? 'Shirt / Gi: On' : 'Shirt / Gi: Off', active: cloth.shirt },
                    { key: 'armor' as const, label: cloth.armor ? 'Armor: On' : 'Armor: Off', active: cloth.armor },
                    { key: 'shortsMode' as const, label: cloth.shortsMode ? 'Training Shorts' : 'Gi Trousers', active: cloth.shortsMode },
                    { key: 'wristbands' as const, label: cloth.wristbands ? 'Wristbands: On' : 'Wristbands: Off', active: cloth.wristbands },
                    { key: 'boots' as const, label: cloth.boots ? 'Boots: On' : 'Barefoot', active: cloth.boots },
                    { key: 'scouter' as const, label: cloth.scouter ? 'Scouter: On' : 'Scouter: Off', active: cloth.scouter },
                  ].map((piece) => (
                    <button
                      key={piece.key}
                      type="button"
                      onClick={() => toggleAfterlifePiece(piece.key)}
                      className={`rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        piece.active
                          ? 'border-amber-400/70 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-600 hover:text-white'
                      }`}
                    >
                      {piece.label}
                    </button>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-2 pt-1 border-t border-slate-800/70">
                  <div>
                    <label htmlFor="afterlife-outfit-select" className="block text-[10px] font-semibold text-slate-400 mb-1">
                      Switch DB / DBZ / DBGT / DBS Clothing
                    </label>
                    <select
                      id="afterlife-outfit-select"
                      value={player.outfitStyle ?? 'turtle_gi'}
                      onChange={(e) => {
                        const opt = OUTFIT_STYLE_OPTIONS.find((o) => o.id === e.target.value);
                        if (!opt) return;
                        soundEngine.playClick();
                        onUpdateClothing((prev) => buildOutfitSwitchPatch(prev, opt, 'BOTH'));
                      }}
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 focus:outline-none"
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
                  <div>
                    <label htmlFor="afterlife-armor-select" className="block text-[10px] font-semibold text-slate-400 mb-1">
                      Battle Armor Style
                    </label>
                    <select
                      id="afterlife-armor-select"
                      value={cloth.armor ? (player.saiyanArmorStyle ?? 'armor_classic') : 'none'}
                      onChange={(e) => {
                        const val = e.target.value;
                        const arm = SAIYAN_ARMOR_STYLE_OPTIONS.find((a) => a.id === val);
                        soundEngine.playClick();
                        onUpdateClothing((prev) => ({
                          saiyanArmorStyle: val,
                          saiyanArmorColor:
                            val === 'none' ? prev.saiyanArmorColor : arm?.defaultColor ?? prev.saiyanArmorColor,
                          afterlifeClothing: {
                            ...getEffectiveAfterlifeClothing(prev),
                            armor: val !== 'none',
                          },
                        }));
                      }}
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 focus:outline-none"
                    >
                      {SAIYAN_ARMOR_STYLE_OPTIONS.map((arm) => (
                        <option key={arm.id} value={arm.id}>
                          {arm.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Divine / Immortal Immunity Banner */}
        {isImmortalOrGod && (
          <div className="rounded-lg border border-cyan-500/45 bg-cyan-950/25 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs">
              <p className="font-bold text-cyan-200">
                {player.hasGodhood ? 'Divine Godhood' : 'Eternal Immortality'} — Immune to King Yemma &amp; HFIL
              </p>
              <p className="text-slate-300">
                King Yemma has no authority to judge you or force you into HFIL, regardless of Good or Evil alignment.
              </p>
            </div>
          </div>
        )}

        {/* King Yemma Judgment Desk (When Pending) */}
        {isPendingYemma && (
          <div className="rounded-lg border border-amber-500/45 bg-amber-950/25 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 text-xs">
              <p className="font-bold text-amber-200">
                King Yemma’s Check-In Desk · Soul Record:{' '}
                <span className={soulAlignment === 'EVIL' ? 'text-rose-300' : 'text-emerald-300'}>
                  {soulAlignment === 'EVIL' ? 'Evil (Villain)' : 'Good (Hero)'}
                </span>
              </p>
              <p className="text-slate-300">
                {soulAlignment === 'EVIL'
                  ? 'Verdict Preview: Evil souls are dropped straight into HFIL and cannot return to life without Dragon Balls.'
                  : 'Verdict Preview: Good souls keep their bodies in Otherworld — travel Snake Way or head to Grand Kai’s Palace!'}
              </p>
            </div>
            <button
              type="button"
              onClick={onFaceKingYemmaJudgment}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Scale className="h-3.5 w-3.5" />
              Receive Verdict
            </button>
          </div>
        )}

        {/* HFIL Confinement Panel (When Evil -> HFIL) */}
        {isHfil && (
          <div className="rounded-lg border border-rose-500/45 bg-rose-950/25 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 text-xs">
                <p className="font-bold text-rose-200 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-rose-400" />
                  Condemned to HFIL (No Auto-Revival)
                </p>
                <p className="text-slate-300">
                  Snake Way, Grand Kai’s Palace, Training Grounds, and the Otherworld Tournament are sealed. Only wishing on the Dragon Balls can return you to the living world.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateTab('DRAGON_BALLS');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="h-3.5 w-3.5" />
                Open Dragon Balls Radar
              </button>
            </div>
          </div>
        )}

        {/* Otherworld Travel & Grand Kai Quick Actions (When Allowed into Otherworld) */}
        {isOtherworldAllowed && (
          <div className="border-t border-slate-800/80 pt-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-emerald-300">
                  Location: {currentZoneLabel}
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="font-mono-tabular text-amber-300">
                  Snake Way: {player.snakeWayProgress ?? 0}%
                </span>
              </div>
              {lastDrillNotice && (
                <span className="font-mono-tabular text-xs font-semibold text-emerald-300">
                  {lastDrillNotice}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onTravelAfterlifeZone('SNAKE_WAY');
                  setSelectedNodeId('snake_way');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  player.afterlifeLocation === 'SNAKE_WAY'
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/60'
                }`}
              >
                <Compass className="h-3.5 w-3.5 text-amber-400" />
                Travel Snake Way
              </button>
              <button
                type="button"
                onClick={() => {
                  onTravelAfterlifeZone('GRAND_KAI_PALACE');
                  setSelectedNodeId('grand_kai_palace');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  player.afterlifeLocation === 'GRAND_KAI_PALACE'
                    ? 'border-yellow-400 bg-yellow-500/20 text-yellow-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-yellow-400/60'
                }`}
              >
                <Crown className="h-3.5 w-3.5 text-yellow-300" />
                Go to Grand Kai’s Palace
              </button>
              <button
                type="button"
                onClick={() => {
                  onTravelAfterlifeZone('TRAINING_GROUNDS');
                  setSelectedNodeId('otherworld_training_grounds');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  player.afterlifeLocation === 'TRAINING_GROUNDS'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-emerald-400/60'
                }`}
              >
                <Flame className="h-3.5 w-3.5 text-emerald-300" />
                Train in Training Grounds
              </button>
              <button
                type="button"
                onClick={() => {
                  onTravelAfterlifeZone('GRAND_KAI_PALACE', 'grand_kai');
                  setSelectedNodeId('grand_kai_palace');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  owState.activeMasterId === 'grand_kai'
                    ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-yellow-400/60'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                {owState.activeMasterId === 'grand_kai'
                  ? 'Training Under Grand Kai'
                  : 'Train Under Grand Kai'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/70 pt-2.5 text-xs">
              <p className="font-semibold text-white">
                Active Kai Mentor:{' '}
                <span className={activeKai.accentText}>{activeKai.name}</span>{' '}
                <span className="text-slate-400">
                  · Rank {activeKaiRank.rank} ({activeKaiRank.currentTier.title})
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Afterlife Auto-Train Control Cockpit (Otherworld Spirits, HFIL, & Living Kai Visitors) */}
        {!isPendingYemma && (
          <div className="rounded-lg border border-emerald-500/35 bg-[#070B14] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-emerald-300">
                    Afterlife Auto-Training (Every{' '}
                    {trainingSpeed === 'FAST' ? '1.2s' : trainingSpeed === 'SLOW' ? '5.0s' : '3.0s'})
                  </span>
                  <span
                    className={`font-mono-tabular font-semibold ${
                      (player.isDead
                        ? player.afterlifeTraining?.enabled !== false
                        : player.afterlifeTraining?.enabled === true)
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {(player.isDead
                      ? player.afterlifeTraining?.enabled !== false
                      : player.afterlifeTraining?.enabled === true)
                      ? '· RUNNING'
                      : '· PAUSED'}
                  </span>
                  <span className="text-slate-400">
                    · Realm:{' '}
                    <strong className="text-slate-200">
                      {isHfil ? 'HFIL / Hell' : tickRates.realmName}
                    </strong>
                  </span>
                </div>
                <p className="font-mono-tabular text-slate-400">
                  Cycle Gain: +
                  {formatPowerNumber(isHfil ? hfilRates.powerGain : tickRates.powerGain)} PL · +
                  {isHfil ? hfilRates.strengthGain : tickRates.strengthGain} STR · +
                  {isHfil ? hfilRates.kiGain : tickRates.kiGain} KI · +
                  {isHfil ? hfilRates.speedGain : tickRates.speedGain} SPD · +
                  {isHfil ? hfilRates.enduranceGain : tickRates.enduranceGain} END · +
                  {isHfil ? hfilRates.masteryGain : tickRates.masteryGain} Mastery
                  {!isHfil ? ` · +${tickRates.spiritXpGain} Spirit XP` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-0.5">
                  <span className="text-[11px] font-semibold text-slate-400 px-1.5">Speed:</span>
                  {(
                    [
                      { id: 'SLOW', label: 'Slow' },
                      { id: 'MEDIUM', label: 'Medium' },
                      { id: 'FAST', label: 'Fast' },
                    ] as Array<{ id: TrainingSpeed; label: string }>
                  ).map((spd) => (
                    <button
                      key={spd.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onChangeTrainingSpeed(spd.id);
                      }}
                      className={`rounded px-2 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                        trainingSpeed === spd.id
                          ? spd.id === 'FAST'
                            ? 'bg-rose-500 text-white'
                            : spd.id === 'MEDIUM'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-sky-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {spd.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playVictory();
                    onRestRecover('SLEEP');
                  }}
                  title="Sleep to recover 100% Stamina, +1 Endurance & +6% Zenkai Surge"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    isAutoSleeping
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-slate-700 bg-slate-900 text-sky-300 hover:border-sky-400/60 hover:text-white'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  {isAutoSleeping ? 'Sleeping...' : 'Sleep (Rest)'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onToggleAutoSleepLowStamina();
                  }}
                  title="Automatically sleep whenever stamina drops low"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    autoSleepLowStamina
                      ? 'border-sky-400/60 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                      : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Auto-Sleep: {autoSleepLowStamina ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playVictory();
                    onRestRecover('MEDITATE');
                  }}
                  title="Meditate to recover 100% Stamina, +2 Ki Control & +6 Form Mastery XP"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-amber-300 hover:border-amber-400/60 hover:text-white transition-colors whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Meditate (Rest)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onToggleAfterlifeAutoTrain();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    (player.isDead
                      ? player.afterlifeTraining?.enabled !== false
                      : player.afterlifeTraining?.enabled === true)
                      ? 'border border-rose-500/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  }`}
                >
                  {(player.isDead
                    ? player.afterlifeTraining?.enabled !== false
                    : player.afterlifeTraining?.enabled === true) ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      Pause Afterlife Auto-Train
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Start Afterlife Auto-Train
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-400 mr-1">Focus:</span>
                {(
                  [
                    { id: 'BALANCED', label: 'Balanced' },
                    { id: 'STRENGTH', label: 'Strength' },
                    { id: 'KI', label: 'Ki Control' },
                    { id: 'SPEED', label: 'Speed' },
                    { id: 'ENDURANCE', label: 'Endurance' },
                    { id: 'MASTERY', label: 'Form Mastery' },
                  ] as Array<{ id: AfterlifeAutoFocus; label: string }>
                ).map((item) => {
                  const activeFocus = (player.afterlifeTraining?.focus ?? 'BALANCED') === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onChangeAfterlifeAutoFocus(item.id);
                      }}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        activeFocus
                          ? 'bg-amber-500 text-slate-950'
                          : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-amber-400/50 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {player.afterlifeTraining && (
                <div className="font-mono-tabular text-[11px] text-slate-300 flex flex-wrap items-center gap-2">
                  <span>
                    Session:{' '}
                    <strong className="text-emerald-300">
                      +{formatPowerNumber(player.afterlifeTraining.powerLevelGained)} PL
                    </strong>
                  </span>
                  <span className="text-slate-600">·</span>
                  <span>
                    +{player.afterlifeTraining.masteryXpGained.toLocaleString()} Mastery
                  </span>
                  <span className="text-slate-600">·</span>
                  <span>{player.afterlifeTraining.ticksCompleted.toLocaleString()} cycles</span>
                </div>
              )}
            </div>
          </div>
        )}

        {!player.isDead && (
          <div className="border-t border-slate-800/80 pt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              Selected Kai Mentor (If Allowed Into Otherworld):{' '}
              <strong className={activeKai.accentText}>{activeKai.name}</strong> (Rank{' '}
              {activeKaiRank.rank} · {activeKaiRank.currentTier.title}) · Living Alignment:{' '}
              <strong className={soulAlignment === 'EVIL' ? 'text-rose-300' : 'text-emerald-300'}>
                {soulAlignment === 'EVIL' ? 'Evil (HFIL on Death)' : 'Good (Otherworld on Death)'}
              </strong>
            </span>
            {lastDrillNotice && (
              <span className="font-mono-tabular font-semibold text-emerald-300">
                {lastDrillNotice}
              </span>
            )}
          </div>
        )}
      </section>

      {/* Physical Map of Otherworld + Selected Realm Landmark Panel */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Left 8 cols: Stratified Physical Map of Otherworld */}
        <section className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#070B14] overflow-hidden">
          <div>
            <div className="relative h-[310px] sm:h-[420px] md:h-[480px] lg:h-[540px] w-full select-none overflow-hidden">
              {/* Subtle Otherworld atmosphere */}
              {!heroImgFailed && (
                <img
                  src={ASSETS.otherworldPalace}
                  alt="Physical Otherworld Realm Map"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
                />
              )}

              {/* Stratified Realm Layers (Upper Heaven / Cloud Barrier / Hell HFIL) */}
              <svg
                viewBox="0 0 1000 580"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="owHeavenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(16, 185, 129, 0.14)" />
                    <stop offset="55%" stopColor="rgba(245, 158, 11, 0.08)" />
                    <stop offset="100%" stopColor="rgba(15, 23, 42, 0)" />
                  </linearGradient>
                  <linearGradient id="owHellGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(127, 29, 29, 0.15)" />
                    <stop offset="100%" stopColor="rgba(153, 27, 27, 0.36)" />
                  </linearGradient>
                </defs>

                {/* Upper Heaven Dome */}
                <rect x="0" y="0" width="1000" height="395" fill="url(#owHeavenGrad)" />
                {/* Grand Kai Zenith Halo Sphere */}
                <ellipse
                  cx="500"
                  cy="215"
                  rx="360"
                  ry="185"
                  fill="none"
                  stroke="rgba(250, 204, 21, 0.16)"
                  strokeDasharray="5 6"
                />

                {/* Golden Cloud Barrier separating Upper Otherworld from HFIL */}
                <path
                  d="M 0 400 Q 110 375 220 398 Q 330 370 440 398 Q 550 372 670 398 Q 780 374 890 398 Q 950 384 1000 396 L 1000 426 L 0 426 Z"
                  fill="rgba(251, 191, 36, 0.2)"
                  stroke="rgba(251, 191, 36, 0.45)"
                  strokeWidth="1.5"
                />

                {/* HFIL / Hell Lower Realm below the Golden Clouds */}
                <rect x="0" y="410" width="1000" height="170" fill="url(#owHellGrad)" />
                {/* Jagged Needle Mountains of HFIL */}
                <polygon
                  points="40,580 95,465 150,580"
                  fill="rgba(127, 29, 29, 0.55)"
                />
                <polygon
                  points="135,580 190,450 245,580"
                  fill="rgba(153, 27, 27, 0.6)"
                />
                <polygon
                  points="320,580 385,468 450,580"
                  fill="rgba(127, 29, 29, 0.5)"
                />
                <polygon
                  points="520,580 595,455 670,580"
                  fill="rgba(153, 27, 27, 0.45)"
                />
                <polygon
                  points="760,580 835,465 910,580"
                  fill="rgba(127, 29, 29, 0.5)"
                />

                {/* Snake Way Physical Winding Golden Serpent Road (Check-In -> North Kai) */}
                <path
                  d="M 130 348 C 190 295, 250 380, 310 325 C 370 272, 430 350, 500 290"
                  fill="none"
                  stroke="rgba(245, 158, 11, 0.72)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M 130 348 C 190 295, 250 380, 310 325 C 370 272, 430 350, 500 290"
                  fill="none"
                  stroke="rgba(254, 240, 138, 0.75)"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />

                {/* Realm Connecting Paths */}
                {OTHERWORLD_PATHS.map(([fromId, toId]) => {
                  if (
                    (fromId === 'king_yemma' && toId === 'snake_way') ||
                    (fromId === 'snake_way' && toId === 'north_kai_planet')
                  ) {
                    return null;
                  }
                  const a = getAfterlifeNodeById(fromId);
                  const b = getAfterlifeNodeById(toId);
                  const isHellDrop = toId === 'hell_hfil';
                  return (
                    <line
                      key={`${fromId}-${toId}`}
                      x1={a.mapX * 10}
                      y1={a.mapY * 5.8}
                      x2={b.mapX * 10}
                      y2={b.mapY * 5.8}
                      stroke={
                        isHellDrop
                          ? 'rgba(244, 63, 94, 0.6)'
                          : 'rgba(148, 163, 184, 0.35)'
                      }
                      strokeWidth={isHellDrop ? 2 : 1.4}
                      strokeDasharray={isHellDrop ? '5 5' : '4 5'}
                    />
                  );
                })}
              </svg>

              {/* Layer Labels */}
              <span className="hidden sm:block pointer-events-none absolute left-4 top-3 text-[11px] font-semibold tracking-wider text-yellow-300/80">
                HEAVEN · GRAND KAI PALACE &amp; TOURNAMENT SECTOR
              </span>
              <span className="hidden sm:block pointer-events-none absolute right-4 top-3 text-[11px] font-semibold tracking-wider text-fuchsia-300/80">
                KAIOSHIN REALM
              </span>
              <span className="hidden sm:block pointer-events-none absolute right-4 top-[65%] text-[11px] font-semibold tracking-wider text-amber-300/80">
                GOLDEN CLOUD BARRIER
              </span>
              <span className="hidden sm:block pointer-events-none absolute right-4 bottom-3 text-[11px] font-semibold tracking-wider text-rose-300/85">
                LOWER REALM · HFIL / HELL &amp; BLOOD POND
              </span>

              {/* Clickable Physical Landmarks */}
              {AFTERLIFE_MAP_NODES.map((node) => {
                const isSelected = selectedNode.id === node.id;
                const isMentorPlanet =
                  node.masterId && owState.activeMasterId === node.masterId;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedNodeId(node.id);
                    }}
                    aria-label={node.name}
                    style={{
                      left: `${node.mapX}%`,
                      top: `${node.mapY}%`,
                    }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-none ${
                      isSelected ? 'z-20' : 'z-10'
                    }`}
                  >
                    <div className="relative flex items-center justify-center scale-[0.68] sm:scale-[0.85] md:scale-100">
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-2 rounded-full border-2 border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.5)]"
                        />
                      )}
                      <OtherworldNodeGraphic node={node} isSelected={isSelected} />
                    </div>

                    <span
                      className={`mt-1 sm:mt-1.5 px-1 sm:px-1.5 py-0.5 rounded text-[9px] sm:text-[11px] font-semibold whitespace-nowrap ${
                        isSelected
                          ? 'bg-slate-950/95 text-amber-300 border border-amber-400/50'
                          : isMentorPlanet
                          ? 'bg-slate-950/90 text-emerald-300'
                          : 'bg-slate-950/80 text-slate-200'
                      }`}
                    >
                      {node.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-800 bg-[#070B14] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>
              Click Check-In Station, Snake Way, HFIL, any Kai Planet, Grand Kai Palace, Training Grounds, or Tournament Grounds.
            </span>
            <span className="text-emerald-300">
              Green Label: Active Kai Mentor Realm
            </span>
          </div>
        </section>

        {/* Right 4 cols: Selected Otherworld Landmark Inspector */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3 space-y-1">
            <p className="text-[11px] font-semibold text-slate-400">
              {selectedNode.coordinatesLabel}
            </p>
            <div className="flex items-start justify-between gap-2">
              <h3 className={`font-display text-2xl tracking-wide ${selectedNode.accentText}`}>
                {selectedNode.name}
              </h3>
              <span className="font-mono-tabular text-xs font-bold text-amber-300 whitespace-nowrap shrink-0">
                {selectedNode.powerMultiplier}x Spirit
              </span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-300">
            {selectedNode.description}
          </p>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
              <p className="text-slate-400">Drill Yield</p>
              <p className="font-mono-tabular text-sm font-bold text-emerald-300">
                +{formatPowerNumber(selectedReward.powerGain)} PL
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
              <p className="text-slate-400">Mastery &amp; Spirit</p>
              <p className="font-mono-tabular text-sm font-bold text-sky-300">
                +{selectedReward.masteryGain} XP · +{selectedReward.spiritXpGain} SP
              </p>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            Focus: <strong className="text-slate-200">{selectedNode.trainingFocus}</strong>
            <br />
            Mentor: <strong className="text-slate-200">{selectedReward.masterName}</strong>
          </div>

          <div className="space-y-2.5 border-t border-slate-800 pt-3">
            {isPendingYemma && selectedNode.id === 'king_yemma' && (
              <button
                type="button"
                onClick={onFaceKingYemmaJudgment}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                <Scale className="h-3.5 w-3.5" />
                Receive King Yemma’s Verdict ({soulAlignment === 'EVIL' ? 'Evil → HFIL' : 'Good → Otherworld'})
              </button>
            )}

            <button
              type="button"
              disabled={!canAffordStamina || !canTrainHere}
              onClick={() => {
                soundEngine.playStrike(true);
                const res = onTrainAtAfterlifeNode(selectedNode);
                if (res && typeof res.summary === 'string') {
                  setLastDrillNotice(res.summary);
                }
              }}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors ${
                !canTrainHere
                  ? 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                  : canAffordStamina
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              {isPendingYemma
                ? 'Face King Yemma’s Judgment First'
                : isHfil && selectedNode.id !== 'hell_hfil'
                ? 'Sealed in HFIL — Gather Dragon Balls to Revive'
                : !canTrainHere
                ? 'Requires Otherworld Access (Die as Good or Enter Spirit Trial)'
                : canAffordStamina
                ? `Train at ${selectedNode.shortName} (-${selectedReward.staminaCost} Stamina)`
                : 'Low Stamina — Sleep or Meditate'}
            </button>

            {canTrainHere && selectedNode.id !== 'king_yemma' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectAfterlifeAutoNode(selectedNode.id);
                }}
                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-bold transition-colors ${
                  tickRates.targetNodeId === selectedNode.id &&
                  (player.isDead
                    ? player.afterlifeTraining?.enabled !== false
                    : player.afterlifeTraining?.enabled === true)
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-emerald-400/60 hover:text-white'
                }`}
              >
                <Play className="h-3.5 w-3.5 text-emerald-300" />
                {tickRates.targetNodeId === selectedNode.id &&
                (player.isDead
                  ? player.afterlifeTraining?.enabled !== false
                  : player.afterlifeTraining?.enabled === true)
                  ? `Auto-Training at ${selectedNode.shortName}`
                  : `Auto-Train at ${selectedNode.shortName}`}
              </button>
            )}

            {selectedNode.id === 'otherworld_tournament_grounds' && (
              <button
                type="button"
                disabled={isHfil || isPendingYemma}
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateTab('TOURNAMENT');
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Trophy className="h-3.5 w-3.5" />
                {isHfil ? 'Tournament Sealed While in HFIL' : 'Open Otherworld Tournament'}
              </button>
            )}

            {selectedNodeKaiMaster && (
              <button
                type="button"
                disabled={
                  owState.activeMasterId === selectedNodeKaiMaster.id || isHfil || isPendingYemma
                }
                onClick={() => {
                  soundEngine.playClick();
                  onSelectKaiMaster(selectedNodeKaiMaster.id);
                }}
                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                  owState.activeMasterId === selectedNodeKaiMaster.id
                    ? 'bg-emerald-500 text-slate-950 cursor-default'
                    : isHfil || isPendingYemma
                    ? 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                    : 'border border-slate-700 bg-slate-800 text-slate-200 hover:border-amber-400/60 hover:text-white'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                {isHfil
                  ? 'Kai Mentors Sealed in HFIL'
                  : owState.activeMasterId === selectedNodeKaiMaster.id
                  ? `Active Kai Mentor: ${selectedNodeKaiMaster.name.split(' (')[0]}`
                  : `Train Under ${selectedNodeKaiMaster.name.split(' (')[0]}`}
              </button>
            )}

            {selectedNodeKaiPlanet && (
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    Dojo Sanctuary: {selectedNodeKaiPlanet.name}
                  </span>
                  <span className="font-mono-tabular text-amber-300">
                    {selectedNodeKaiPlanet.powerMultiplier}x
                  </span>
                </div>
                {kaiPlanetUnlocked ? (
                  <button
                    type="button"
                    disabled={kaiPlanetActive}
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectOrUnlockKaiPlanet(selectedNodeKaiPlanet.id);
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                      kaiPlanetActive
                        ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 cursor-default'
                        : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {kaiPlanetActive ? 'Active Dojo Sanctuary' : 'Attune Dojo Sanctuary'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canUnlockKaiPlanet}
                    onClick={() => {
                      soundEngine.playTransform();
                      onSelectOrUnlockKaiPlanet(selectedNodeKaiPlanet.id);
                    }}
                    className="w-full rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:bg-slate-900 disabled:text-slate-500 disabled:border disabled:border-slate-800 transition-colors"
                  >
                    {canUnlockKaiPlanet
                      ? `Unlock Sanctuary (${selectedNodeKaiPlanet.costZeni.toLocaleString()} Z)`
                      : `Locked (Req ${formatPowerNumber(selectedNodeKaiPlanet.requiredBasePL)} PL · ${selectedNodeKaiPlanet.costZeni.toLocaleString()} Z)`}
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Pick Your Kai Mentor (When You Die) */}
      <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-display text-xl tracking-wide text-white">
              Pick Your Kai Mentor (When You Die)
            </h3>
            <p className="text-xs text-slate-400">
              Select which Kai guides your Otherworld Spirit training while dead—North, West, East, South, Grand Kai, or Supreme Kai.
            </p>
          </div>
          <span className="text-xs font-semibold text-amber-300">
            Active Kai: {activeKai.name}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {OTHERWORLD_KAI_MASTERS.map((kai) => {
            const isSelected = owState.activeMasterId === kai.id;
            const prog = owState.masterProgress[kai.id];
            const rankInfo = getKaiRankForXp(kai.id, prog.xp);
            const nextMin = rankInfo.nextTier?.minXp ?? prog.xp;
            const prevMin = rankInfo.currentTier.minXp;
            const pct = rankInfo.nextTier
              ? Math.min(
                  100,
                  Math.max(0, ((prog.xp - prevMin) / Math.max(1, nextMin - prevMin)) * 100)
                )
              : 100;

            return (
              <article
                key={kai.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 space-y-2.5 transition-colors ${
                  isSelected
                    ? `${kai.borderColor} bg-[#131C2E]`
                    : 'border-slate-800 bg-[#070B14] hover:border-slate-700'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className={`font-display text-lg tracking-wide ${kai.accentText}`}>
                        {kai.name}
                      </h4>
                      <p className="text-[11px] text-slate-400">{kai.focusLabel}</p>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-slate-300 whitespace-nowrap shrink-0">
                      Rank {rankInfo.rank}/4
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300">{rankInfo.currentTier.bonusLabel}</p>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{rankInfo.currentTier.title}</span>
                      <span className="font-mono-tabular">
                        {rankInfo.nextTier
                          ? `${prog.xp} / ${rankInfo.nextTier.minXp} XP`
                          : `${prog.xp} XP`}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSelected || isHfil || isPendingYemma}
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectKaiMaster(kai.id);
                  }}
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 cursor-default'
                      : isHfil || isPendingYemma
                      ? 'border border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                      : 'border border-slate-700 bg-slate-800 text-slate-200 hover:border-amber-400/60 hover:text-white'
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  {isHfil
                    ? 'Sealed in HFIL'
                    : isSelected
                    ? 'Selected Kai Mentor'
                    : `Train Under ${kai.name.split(' (')[0]}`}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
