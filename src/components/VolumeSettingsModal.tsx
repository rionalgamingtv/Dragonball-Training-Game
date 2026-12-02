import React, { useEffect } from 'react';
import { Flame, RotateCcw, Sparkles, Volume2, VolumeX, Waves, X } from 'lucide-react';
import { DEFAULT_VOLUME_SETTINGS, VolumeSettings, soundEngine } from '../utils/sound';

interface VolumeSettingsModalProps {
  isOpen: boolean;
  soundEnabled: boolean;
  volumes: VolumeSettings;
  onToggleSound: () => void;
  onChangeVolumes: (next: VolumeSettings, previewAmbient?: boolean) => void;
  onClose: () => void;
}

export const VolumeSettingsModal: React.FC<VolumeSettingsModalProps> = ({
  isOpen,
  soundEnabled,
  volumes,
  onToggleSound,
  onChangeVolumes,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateChannel = (key: keyof VolumeSettings, pct: number) => {
    const clamped = Math.max(0, Math.min(1, pct / 100));
    onChangeVolumes(
      {
        ...volumes,
        [key]: clamped,
      },
      key === 'ambient'
    );
  };

  const resetDefaults = () => {
    soundEngine.playClick();
    onChangeVolumes({ ...DEFAULT_VOLUME_SETTINGS });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="volume-settings-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0D1320] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Volume2 className="h-5 w-5 text-amber-400" />
            <h2 id="volume-settings-title" className="font-display text-xl tracking-wide text-white">
              Volume Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Close Volume Settings"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-5">
          {/* Master Audio Switch */}
          <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070B14] p-3.5">
            <div>
              <p className="text-sm font-semibold text-white">Master Audio</p>
              <p className="text-xs text-slate-400">
                {soundEnabled ? 'All active audio channels enabled' : 'All game audio muted'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                soundEnabled
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {soundEnabled ? 'Sound On' : 'Muted'}
            </button>
          </div>

          {/* Ambient Sounds */}
          <div className="space-y-2 rounded-lg border border-slate-800 bg-[#070B14] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="vol-ambient"
                className="flex items-center gap-2 text-sm font-semibold text-slate-100"
              >
                <Waves className="h-4 w-4 text-emerald-400" />
                Ambient Sounds
              </label>
              <span className="font-mono-tabular text-xs font-bold text-emerald-300">
                {Math.round(volumes.ambient * 100)}%
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Capsule Gravity Chamber hum &amp; Ki resonance atmosphere.
            </p>
            <input
              id="vol-ambient"
              type="range"
              min={0}
              max={100}
              disabled={!soundEnabled}
              value={Math.round(volumes.ambient * 100)}
              onChange={(e) => updateChannel('ambient', Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer disabled:opacity-45"
            />
          </div>

          {/* Training Effects */}
          <div className="space-y-2 rounded-lg border border-slate-800 bg-[#070B14] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="vol-training"
                className="flex items-center gap-2 text-sm font-semibold text-slate-100"
              >
                <Flame className="h-4 w-4 text-amber-400" />
                Training Effects
              </label>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={!soundEnabled || volumes.trainingEffects <= 0.005}
                  onClick={() => soundEngine.playStrike(true)}
                  className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                >
                  Test
                </button>
                <span className="font-mono-tabular text-xs font-bold text-amber-300 w-9 text-right">
                  {Math.round(volumes.trainingEffects * 100)}%
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400">
              Drill strikes, Saga Battles, Tournaments, Ki blasts, and Dragon summons.
            </p>
            <input
              id="vol-training"
              type="range"
              min={0}
              max={100}
              disabled={!soundEnabled}
              value={Math.round(volumes.trainingEffects * 100)}
              onChange={(e) => updateChannel('trainingEffects', Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer disabled:opacity-45"
            />
          </div>

          {/* Transformation Sounds */}
          <div className="space-y-2 rounded-lg border border-slate-800 bg-[#070B14] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="vol-transform"
                className="flex items-center gap-2 text-sm font-semibold text-slate-100"
              >
                <Sparkles className="h-4 w-4 text-sky-400" />
                Transformation Sounds
              </label>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={!soundEnabled || volumes.transformations <= 0.005}
                  onClick={() => soundEngine.playTransform()}
                  className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                >
                  Test
                </button>
                <span className="font-mono-tabular text-xs font-bold text-sky-300 w-9 text-right">
                  {Math.round(volumes.transformations * 100)}%
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400">
              Saiyan awakenings, aura surges, and form breakthroughs.
            </p>
            <input
              id="vol-transform"
              type="range"
              min={0}
              max={100}
              disabled={!soundEnabled}
              value={Math.round(volumes.transformations * 100)}
              onChange={(e) => updateChannel('transformations', Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer disabled:opacity-45"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3.5">
          <button
            type="button"
            onClick={resetDefaults}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="rounded-lg bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
