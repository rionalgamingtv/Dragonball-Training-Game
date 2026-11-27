import React from 'react';
import { History, ShieldAlert, Sparkles, Swords, Zap } from 'lucide-react';

export interface CombatLogEntry {
  id: string;
  turn: number;
  text: string;
  type: 'PLAYER_ATTACK' | 'BOSS_ATTACK' | 'EVADE' | 'GUARD' | 'SENZU' | 'REGEN' | 'SYSTEM';
  damage?: number;
}

interface BattleLogProps {
  entries: CombatLogEntry[];
}

export const BattleLog: React.FC<BattleLogProps> = ({ entries }) => {
  const last10Entries = entries.slice(0, 10);

  return (
    <div className="relative z-15 rounded-xl border border-slate-700/80 bg-[#0B101B]/95 p-4 space-y-3 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-amber-400" />
          <h3 className="font-display text-sm tracking-wide text-white">Live Battle Log</h3>
        </div>
        <span className="font-mono-tabular text-xs text-slate-400">
          Showing last {last10Entries.length} actions
        </span>
      </div>

      <div className="max-h-52 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {last10Entries.length === 0 ? (
          <p className="text-xs text-slate-500 italic py-2 text-center">
            No combat actions recorded yet. Choose an action to begin!
          </p>
        ) : (
          last10Entries.map((entry, idx) => {
            let icon = <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />;
            let badgeColor = 'text-amber-300 border-amber-500/30 bg-amber-500/10';

            if (entry.type === 'PLAYER_ATTACK') {
              icon = <Swords className="h-3.5 w-3.5 text-sky-400 shrink-0 mt-0.5" />;
              badgeColor = 'text-sky-300 border-sky-500/30 bg-sky-500/10';
            } else if (entry.type === 'BOSS_ATTACK') {
              icon = <ShieldAlert className="h-3.5 w-3.5 text-rose-400 shrink-0 mt-0.5" />;
              badgeColor = 'text-rose-300 border-rose-500/30 bg-rose-500/10';
            } else if (entry.type === 'EVADE') {
              icon = <Zap className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />;
              badgeColor = 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10';
            } else if (entry.type === 'GUARD') {
              icon = <Zap className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />;
              badgeColor = 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10';
            } else if (entry.type === 'SENZU') {
              icon = <Sparkles className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />;
              badgeColor = 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10';
            }

            return (
              <div
                key={entry.id || idx}
                className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs transition-colors ${
                  idx === 0 ? 'border-slate-600 bg-slate-900 text-white font-medium' : 'border-slate-800 bg-[#111827]/70 text-slate-300'
                }`}
              >
                {icon}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] text-slate-400">
                      Turn {entry.turn}
                    </span>
                    <span className={`rounded px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold border ${badgeColor}`}>
                      {entry.type.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed break-words">{entry.text}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
