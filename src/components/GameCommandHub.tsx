import React from 'react';
import {
  Award,
  Clock,
  Compass,
  Dumbbell,
  Eye,
  Flame,
  Globe2,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  formatDurationClock,
  formatPowerNumber,
  getAvailableFormsForPlayer,
  getEffectivePowerLevel,
  getFormById,
  getRaceById,
  getCosmicThroneTitle,
} from '../data/gameData';
import { GAME_NAV_DESTINATIONS } from '../data/gameReadiness';
import { ActiveTab, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';

interface GameCommandHubProps {
  player: PlayerProgress;
  activeTab: ActiveTab;
  showKeyboardHints: boolean;
  soundEnabled: boolean;
  trainingMode: 'MANUAL' | 'AUTO';
  autoTrainingActive: boolean;
  autoTotalPowerGained: number;
  afterlifeSecondsLeft: number;
  bannerMessage: string | null;
  readiness: {
    unlockableFormsCount: number;
    claimableDailyCount: number;
    claimedDailyCount: number;
    totalDailiesCount: number;
    claimableAchievementsCount: number;
    claimedAchievementsCount: number;
    totalAchievementsCount: number;
    dragonBallsReadyAny: boolean;
    tournamentOpen: boolean;
  };
  onSelectTab: (tab: ActiveTab) => void;
  onOpenProfile: () => void;
  onOpenAccessibility: () => void;
  onToggleSound: () => void;
  onOpenVolume: () => void;
}

const TAB_ICONS: Record<ActiveTab, React.ComponentType<{ className?: string }>> = {
  DOJO: Dumbbell,
  FORMS: Flame,
  BATTLES: Swords,
  TOURNAMENT: Trophy,
  DRAGON_BALLS: Sparkles,
  MISSIONS: Award,
  ACHIEVEMENTS: Trophy,
  PLANETS: Compass,
  OTHERWORLD: Sparkles,
  UNIVERSE: Globe2,
};

export const GameCommandHub: React.FC<GameCommandHubProps> = ({
  player,
  activeTab,
  showKeyboardHints,
  soundEnabled,
  trainingMode,
  autoTrainingActive,
  autoTotalPowerGained,
  afterlifeSecondsLeft,
  bannerMessage,
  readiness,
  onSelectTab,
  onOpenProfile,
  onOpenAccessibility,
  onToggleSound,
  onOpenVolume,
}) => {
  const effectivePL = getEffectivePowerLevel(player);
  const race = getRaceById(player.raceId);
  const activeForm = getFormById(player.activeFormId, player.raceId, player.kaiokenMultiplier);
  const cosmicTitle = getCosmicThroneTitle(player);
  const raceForms = getAvailableFormsForPlayer(player);
  const unlockedFormsCount = raceForms.filter((f) => player.unlockedForms.includes(f.id)).length;
  const staminaPct = Math.round((player.stamina / Math.max(1, player.maxStamina)) * 100);

  const coreDestinations = GAME_NAV_DESTINATIONS.filter((d) => d.tier === 'CORE');
  const realmDestinations = GAME_NAV_DESTINATIONS.filter((d) => d.tier === 'REALM');

  const getTabMeta = (
    tabId: ActiveTab
  ): { sublabel: string; highlightTone?: 'amber' | 'emerald' | 'purple' } => {
    switch (tabId) {
      case 'DOJO':
        return {
          sublabel:
            !player.isDead && trainingMode === 'AUTO' && autoTrainingActive
              ? 'Auto-Train On'
              : `Stamina ${staminaPct}%`,
          highlightTone:
            !player.isDead && trainingMode === 'AUTO' && autoTrainingActive
              ? 'emerald'
              : undefined,
        };
      case 'FORMS':
        return readiness.unlockableFormsCount > 0
          ? {
              sublabel: `${readiness.unlockableFormsCount} Ready to Unlock`,
              highlightTone: 'amber',
            }
          : {
              sublabel: `${unlockedFormsCount}/${raceForms.length} Unlocked`,
            };
      case 'BATTLES':
        return {
          sublabel: player.isDead
            ? 'In Afterlife'
            : `${player.defeatedBossIds.length} Rivals Won`,
          highlightTone: player.isDead ? 'purple' : undefined,
        };
      case 'TOURNAMENT':
        return readiness.tournamentOpen
          ? { sublabel: 'Registration Open', highlightTone: 'emerald' }
          : { sublabel: `Opens Age ${player.nextTournamentYear}` };
      case 'DRAGON_BALLS':
        return readiness.dragonBallsReadyAny
          ? { sublabel: '7/7 Summon Ready', highlightTone: 'emerald' }
          : { sublabel: `${player.dragonBallsCollected.length}/7 Earth Balls` };
      case 'MISSIONS':
        return readiness.claimableDailyCount > 0
          ? {
              sublabel: `${readiness.claimableDailyCount} Ready to Claim`,
              highlightTone: 'amber',
            }
          : {
              sublabel: `${readiness.claimedDailyCount}/${readiness.totalDailiesCount} Done`,
            };
      case 'ACHIEVEMENTS':
        return readiness.claimableAchievementsCount > 0
          ? {
              sublabel: `${readiness.claimableAchievementsCount} Ready to Claim`,
              highlightTone: 'amber',
            }
          : {
              sublabel: `${readiness.claimedAchievementsCount}/${readiness.totalAchievementsCount} Claimed`,
            };
      case 'PLANETS':
        return { sublabel: '26 Worlds & Kai Map' };
      case 'OTHERWORLD':
        return player.isDead
          ? { sublabel: `Halo ${formatDurationClock(afterlifeSecondsLeft)}`, highlightTone: 'purple' }
          : { sublabel: 'Afterlife & 4 Kais' };
      case 'UNIVERSE':
        return { sublabel: `Age ${player.worldYear}` };
    }
  };

  return (
    <section
      aria-label="Game Command Hub and Navigation"
      className="rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-3.5"
    >
      {/* Top Warrior Status + Accessibility & Audio Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 pb-3">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onOpenProfile();
          }}
          className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-slate-800 bg-[#0B101B] px-3.5 py-2 text-left hover:border-slate-700 transition-colors min-h-[42px]"
          title="Edit Warrior Name, Race, or Legacy"
        >
          <span className="font-display text-lg tracking-wide text-white">
            {player.warriorName}
          </span>
          <span className={`text-xs font-semibold ${race.accentText}`}>{race.shortName}</span>
          {cosmicTitle && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-xs font-semibold text-fuchsia-300">
                {cosmicTitle}
              </span>
            </>
          )}
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className={`text-xs font-semibold ${activeForm.accentText}`}>
            {activeForm.shortName}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="font-mono-tabular text-xs font-bold text-amber-300">
            PL {formatPowerNumber(effectivePL)}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="font-mono-tabular text-xs text-slate-200">
            Zeni {player.zeni.toLocaleString()}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="font-mono-tabular text-xs text-emerald-300">
            Senzu {player.senzuBeans}
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenAccessibility();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition-colors whitespace-nowrap min-h-[40px]"
          >
            <Eye className="h-4 w-4 text-amber-400" />
            Accessibility &amp; Keys
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenProfile();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B101B] px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white transition-colors whitespace-nowrap min-h-[40px]"
          >
            <User className="h-4 w-4 text-amber-400" />
            Profile
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B101B] px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white transition-colors whitespace-nowrap min-h-[40px]"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-amber-400" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
            {soundEnabled ? 'Audio On' : 'Audio Off'}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenVolume();
            }}
            aria-label="Volume Settings"
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B101B] px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white transition-colors whitespace-nowrap min-h-[40px]"
          >
            <SlidersHorizontal className="h-4 w-4 text-amber-400" />
            Volume
          </button>
        </div>
      </div>

      {/* Primary 7 Core Game Pillars */}
      <nav aria-label="Core Game Modes" className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2">
        {coreDestinations.map((dest) => {
          const isCurrent = activeTab === dest.id;
          const Icon = TAB_ICONS[dest.id];
          const meta = getTabMeta(dest.id);

          const activeBorder =
            dest.id === 'DRAGON_BALLS'
              ? 'border-emerald-400 bg-emerald-500/15 text-white'
              : 'border-amber-400 bg-amber-500/15 text-white';

          const sublabelClass =
            meta.highlightTone === 'amber'
              ? 'text-amber-300 font-bold'
              : meta.highlightTone === 'emerald'
              ? 'text-emerald-300 font-bold'
              : meta.highlightTone === 'purple'
              ? 'text-purple-300 font-bold'
              : 'text-slate-400';

          return (
            <button
              key={dest.id}
              type="button"
              aria-current={isCurrent ? 'page' : undefined}
              title={dest.description}
              onClick={() => {
                soundEngine.playClick();
                onSelectTab(dest.id);
              }}
              className={`flex flex-col justify-between rounded-lg border px-3 py-2.5 text-left transition-colors min-h-[58px] ${
                isCurrent
                  ? activeBorder
                  : meta.highlightTone
                  ? 'border-slate-700 bg-[#0D1526] text-slate-100 hover:border-slate-500'
                  : 'border-slate-800 bg-[#0B101B] text-slate-200 hover:border-slate-700 hover:bg-[#0F172A]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 w-full">
                <span className="flex items-center gap-1.5 text-xs font-bold truncate">
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isCurrent
                        ? dest.id === 'DRAGON_BALLS'
                          ? 'text-emerald-300'
                          : 'text-amber-300'
                        : 'text-slate-300'
                    }`}
                  />
                  <span className="truncate">{dest.label}</span>
                </span>
                {showKeyboardHints && (
                  <kbd className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono-tabular text-[11px] font-semibold text-slate-300 shrink-0">
                    {dest.shortcut}
                  </kbd>
                )}
              </div>
              <span className={`font-mono-tabular text-[11px] truncate mt-1 ${sublabelClass}`}>
                {meta.sublabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Secondary Realms & Live Action Alerts */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
        <nav aria-label="Worlds and Realms" className="flex flex-wrap items-center gap-2">
          {realmDestinations.map((dest) => {
            const isCurrent = activeTab === dest.id;
            const Icon = TAB_ICONS[dest.id];
            const meta = getTabMeta(dest.id);
            return (
              <button
                key={dest.id}
                type="button"
                aria-current={isCurrent ? 'page' : undefined}
                title={dest.description}
                onClick={() => {
                  soundEngine.playClick();
                  onSelectTab(dest.id);
                }}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px] ${
                  isCurrent
                    ? 'border-purple-400 bg-purple-500/15 text-white'
                    : 'border-slate-800 bg-[#0B101B] text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-purple-300 shrink-0" />
                <span>{dest.label}</span>
                <span className="font-mono-tabular text-[11px] text-slate-400">
                  · {meta.sublabel}
                </span>
                {showKeyboardHints && (
                  <kbd className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono-tabular text-[11px] text-slate-300">
                    {dest.shortcut}
                  </kbd>
                )}
              </button>
            );
          })}
        </nav>

        {/* Contextual Live Feedback / Urgent Status */}
        <div className="flex flex-wrap items-center gap-2">
          {!player.isDead && trainingMode === 'AUTO' && autoTrainingActive && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectTab('DOJO');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 transition-colors whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              Auto-Train +{formatPowerNumber(autoTotalPowerGained)} PL
            </button>
          )}
          {player.isDead && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectTab('OTHERWORLD');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/50 bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/25 transition-colors whitespace-nowrap"
            >
              <Clock className="h-3.5 w-3.5 text-purple-300" />
              Afterlife · {formatDurationClock(afterlifeSecondsLeft)}
            </button>
          )}
          {bannerMessage && (
            <p role="status" aria-live="polite" className="text-xs font-semibold text-emerald-300">
              {bannerMessage}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
