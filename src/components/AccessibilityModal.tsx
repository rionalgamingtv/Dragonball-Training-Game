import React, { useEffect } from 'react';
import { Eye, Keyboard, Sparkles, Type, X } from 'lucide-react';
import { AccessibilitySettings, GAME_NAV_DESTINATIONS } from '../data/gameReadiness';
import { soundEngine } from '../utils/sound';

interface AccessibilityModalProps {
  isOpen: boolean;
  settings: AccessibilitySettings;
  onChange: (next: AccessibilitySettings) => void;
  onClose: () => void;
}

export const AccessibilityModal: React.FC<AccessibilityModalProps> = ({
  isOpen,
  settings,
  onChange,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-700 bg-[#0D1320] p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3 sm:pb-4">
          <div>
            <h2 id="a11y-modal-title" className="font-display text-xl sm:text-2xl tracking-wide text-white">
              Display &amp; Accessibility
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Customize screen density, readability, contrast, motion intensity, and keyboard navigation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Close accessibility settings"
            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          {/* Text & Screen Scale */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070B14] p-3.5 sm:p-4">
            <div className="flex items-start gap-3">
              <Type className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Display &amp; Text Scale</p>
                <p className="text-xs text-slate-400">
                  Compact fits more on smaller laptop/phone screens; Large boosts readability.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onChange({ ...settings, textScale: 'COMPACT' });
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  settings.textScale === 'COMPACT'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Compact
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onChange({ ...settings, textScale: 'STANDARD' });
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  settings.textScale === 'STANDARD'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Standard
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onChange({ ...settings, textScale: 'LARGE' });
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  settings.textScale === 'LARGE'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Large
              </button>
            </div>
          </div>

          {/* High Contrast */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070B14] p-4">
            <div className="flex items-start gap-3">
              <Eye className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">High Contrast Surfaces</p>
                <p className="text-xs text-slate-400">
                  Strengthens card borders and brightens secondary text for sharper legibility.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.highContrast}
              onClick={() => {
                soundEngine.playClick();
                onChange({ ...settings, highContrast: !settings.highContrast });
              }}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                settings.highContrast
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {settings.highContrast ? 'High Contrast On' : 'Standard Contrast'}
            </button>
          </div>

          {/* Reduced Motion */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070B14] p-4">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Reduced Motion &amp; Screen Shake</p>
                <p className="text-xs text-slate-400">
                  Disables screen shake, floating auras, and bright flash transitions.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.reducedMotion}
              onClick={() => {
                soundEngine.playClick();
                onChange({ ...settings, reducedMotion: !settings.reducedMotion });
              }}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                settings.reducedMotion
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {settings.reducedMotion ? 'Reduced Motion On' : 'Full Effects'}
            </button>
          </div>

          {/* Keyboard Hints */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070B14] p-4">
            <div className="flex items-start gap-3">
              <Keyboard className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Keyboard Shortcut Badges</p>
                <p className="text-xs text-slate-400">
                  Display number keys (1–8) on navigation buttons for instant section switching.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showKeyboardHints}
              onClick={() => {
                soundEngine.playClick();
                onChange({ ...settings, showKeyboardHints: !settings.showKeyboardHints });
              }}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                settings.showKeyboardHints
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {settings.showKeyboardHints ? 'Hints Visible' : 'Hints Hidden'}
            </button>
          </div>
        </div>

        {/* Keyboard Shortcut Directory */}
        <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-2.5">
          <p className="text-xs font-semibold text-amber-300">
            Quick Keyboard Navigation (press keys 1–8 anywhere outside text inputs)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {GAME_NAV_DESTINATIONS.map((dest) => (
              <div key={dest.id} className="flex items-center justify-between gap-2 text-slate-300">
                <span className="truncate">{dest.label}</span>
                <kbd className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-amber-300 shrink-0">
                  {dest.shortcut}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="rounded-lg bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
