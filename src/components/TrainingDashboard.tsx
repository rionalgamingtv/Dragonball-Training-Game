import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { PlayerProgress } from '../types/game';
import { formatPowerNumber, getEffectivePowerLevel } from '../data/gameData';

interface TrainingDashboardProps {
  player: PlayerProgress;
}

export const TrainingDashboard: React.FC<TrainingDashboardProps> = ({ player }) => {
  const chartData = useMemo(() => {
    const history = player.powerHistory ?? [];
    if (history.length === 0) {
      const currentPL = player.basePowerLevel;
      const currentEffective = getEffectivePowerLevel(player);
      const currentYear = player.worldYear ?? 750;
      return [{ year: currentYear, basePower: currentPL, effectivePower: currentEffective }];
    }
    return history.slice(-30).map((h) => ({
      year: h.year,
      basePower: h.basePowerLevel,
      effectivePower: h.effectivePL,
    }));
  }, [player.powerHistory, player.basePowerLevel, player.worldYear, player]);

  const latestEntry = chartData[chartData.length - 1] ?? { basePower: player.basePowerLevel, effectivePower: getEffectivePowerLevel(player) };
  const firstEntry = chartData[0] ?? latestEntry;
  const growthMultiple = firstEntry.basePower > 0 ? (latestEntry.basePower / firstEntry.basePower).toFixed(1) : '1.0';

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0D1320] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl tracking-wide text-white">
            <TrendingUp className="h-5 w-5 text-amber-400" />
            Training Dashboard — Power Growth Trends
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Tracking your warrior&apos;s Base and Effective Combat Power over the last 30 in-game years.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono-tabular">
          <div className="rounded-lg border border-slate-800 bg-[#070B14] px-3 py-1.5">
            <span className="text-slate-400">Total Growth: </span>
            <span className="font-bold text-emerald-400">{growthMultiple}x</span>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#070B14] px-3 py-1.5">
            <span className="text-slate-400">Timeline Span: </span>
            <span className="font-bold text-amber-300">{chartData.length} Years Recorded</span>
          </div>
        </div>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="effectivePowerGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FBBF24" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#FBBF24" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="basePowerGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
            <XAxis
              dataKey="year"
              stroke="#64748B"
              fontSize={11}
              tickFormatter={(yr) => `Age ${yr}`}
            />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickFormatter={(val) => formatPowerNumber(val)}
              width={65}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#070B14',
                borderColor: '#1E293B',
                borderRadius: '8px',
                color: '#F8FAFC',
                fontSize: '12px',
                fontFamily: 'monospace',
              }}
              formatter={(value: any, name: any) => [
                formatPowerNumber(Number(value)),
                name === 'effectivePower' ? 'Effective Combat Power' : 'Base Power Level',
              ]}
              labelFormatter={(label) => `Timeline Year: Age ${label}`}
            />
            <Area
              type="monotone"
              dataKey="effectivePower"
              name="effectivePower"
              stroke="#FBBF24"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#effectivePowerGrad)"
            />
            <Area
              type="monotone"
              dataKey="basePower"
              name="basePower"
              stroke="#38BDF8"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#basePowerGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-slate-300 border-t border-slate-800/80">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-0.5 w-4 rounded-full bg-amber-400" />
          <span>Effective Combat Power (Transformed)</span>
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-0.5 w-4 rounded-full bg-sky-400" />
          <span>Base Power Level (Untransformed)</span>
        </div>
      </div>
    </section>
  );
};
