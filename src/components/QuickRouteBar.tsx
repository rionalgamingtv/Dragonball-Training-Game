import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ActiveTab } from '../types/game';
import { soundEngine } from '../utils/sound';

export interface QuickRouteItem {
  tab: ActiveTab;
  label: string;
  badge?: string;
  accent?: 'amber' | 'emerald' | 'sky' | 'purple' | 'rose';
}

interface QuickRouteBarProps {
  title?: string;
  routes: QuickRouteItem[];
  onNavigate: (tab: ActiveTab) => void;
}

const ACCENT_STYLES: Record<NonNullable<QuickRouteItem['accent']>, string> = {
  amber: 'border-amber-500/45 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20',
  emerald: 'border-emerald-500/45 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20',
  sky: 'border-sky-500/45 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20',
  purple: 'border-purple-500/45 bg-purple-500/10 text-purple-200 hover:bg-purple-500/20',
  rose: 'border-rose-500/45 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20',
};

export const QuickRouteBar: React.FC<QuickRouteBarProps> = ({
  title = 'Quick Jump',
  routes,
  onNavigate,
}) => {
  if (routes.length === 0) return null;

  return (
    <nav
      aria-label={title}
      className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-800 bg-[#111827] px-4 py-3"
    >
      <span className="text-xs font-semibold text-slate-300 shrink-0">{title}</span>
      <div className="flex flex-wrap items-center gap-2">
        {routes.map((route) => {
          const styleClass = route.accent
            ? ACCENT_STYLES[route.accent]
            : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-800 hover:text-white';
          return (
            <button
              key={`${route.tab}-${route.label}`}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigate(route.tab);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${styleClass}`}
            >
              <span>{route.label}</span>
              {route.badge && (
                <span className="font-mono-tabular text-[11px] font-bold opacity-90">
                  ({route.badge})
                </span>
              )}
              <ArrowRight className="h-3.5 w-3.5 opacity-80" />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
