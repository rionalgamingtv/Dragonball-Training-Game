import React, { useState } from 'react';
import { Users } from 'lucide-react';
import { PlayerProgress } from '../types/game';
import {
  computePlayerMaxHp,
  formatPowerNumber,
  getActivePlayerForm,
  getCombatModifiers,
  getEffectivePowerLevel,
  getRaceById,
  getRaceCombatSkills,
} from '../data/gameData';
import { soundEngine } from '../utils/sound';

interface SparringPartnerProps {
  player: PlayerProgress;
  onSparVictory: (rewardZeni: number, rewardPower: number) => void;
  onRecordDamage?: (damage: number) => void;
}

interface SparState {
  multiplier: number;
  cpuName: string;
  playerHp: number;
  playerMaxHp: number;
  playerKi: number;
  playerMaxKi: number;
  cpuHp: number;
  cpuMaxHp: number;
  turnCount: number;
  isGuarding: boolean;
  cpuGuarding: boolean;
  immortalReviveUsed: boolean;
  outcome: 'ACTIVE' | 'VICTORY' | 'DEFEAT';
  log: string[];
}

export const SparringPartnerView: React.FC<SparringPartnerProps> = ({
  player,
  onSparVictory,
  onRecordDamage,
}) => {
  const [spar, setSpar] = useState<SparState | null>(null);

  const playerPL = getEffectivePowerLevel(player);
  const race = getRaceById(player.raceId);
  const raceSkills = getRaceCombatSkills(player.raceId);
  const playerMaxHp = computePlayerMaxHp(player);

  const startSpar = (multiplier: number, cpuName: string) => {
    soundEngine.playTransform();
    const cpuMaxHp = Math.round(playerMaxHp * (0.9 + multiplier * 0.35));
    setSpar({
      multiplier,
      cpuName,
      playerHp: playerMaxHp,
      playerMaxHp,
      playerKi: player.maxKi,
      playerMaxKi: player.maxKi,
      cpuHp: cpuMaxHp,
      cpuMaxHp,
      turnCount: 1,
      isGuarding: false,
      cpuGuarding: false,
      immortalReviveUsed: false,
      outcome: 'ACTIVE',
      log: [
        `Sparring match initiated against ${cpuName} (${multiplier}x Mirror · ${formatPowerNumber(
          Math.round(playerPL * multiplier)
        )} PL)!`,
      ],
    });
  };

  const handleSparAction = (action: 'STRIKE' | 'KI_BLAST' | 'GUARD') => {
    if (!spar || spar.outcome !== 'ACTIVE') return;

    const form = getActivePlayerForm(player);
    const mods = getCombatModifiers(player, form);
    const { effStats } = mods;
    const plFactor = Math.max(1, playerPL / 1500);
    const cpuPL = Math.max(1500, playerPL * spar.multiplier);
    const offenseScale = Math.max(0.55, Math.min(1.65, Math.pow(playerPL / cpuPL, 0.35)));

    if (action === 'KI_BLAST' && spar.playerKi < raceSkills.blastKiCost) {
      return;
    }

    const isCpuGuarding = spar.cpuGuarding;
    let playerDmg = 0;
    let kiDelta = 0;

    if (action === 'STRIKE') {
      soundEngine.playStrike(true);
      playerDmg = Math.round(
        (52 + effStats.strength * 4.2) *
          Math.pow(plFactor, 0.46) *
          offenseScale *
          mods.kaiokenStrikeBonus *
          mods.godhoodDmgBonus *
          mods.raceDmgBonus *
          raceSkills.strikeMultiplier *
          effStats.spirit.strikeDamageMult *
          (0.92 + Math.random() * 0.16)
      );
      kiDelta = 15;
    } else if (action === 'KI_BLAST') {
      soundEngine.playKiBlast();
      playerDmg = Math.round(
        (92 + effStats.kiControl * 5.8) *
          Math.pow(plFactor, 0.48) *
          offenseScale *
          mods.blueBlastBonus *
          mods.godhoodDmgBonus *
          mods.raceDmgBonus *
          raceSkills.blastMultiplier *
          effStats.spirit.blastDamageMult *
          (0.94 + Math.random() * 0.14)
      );
      kiDelta = -raceSkills.blastKiCost;
    } else {
      soundEngine.playClick();
      kiDelta = 18;
    }

    if (playerDmg > 0 && isCpuGuarding) {
      playerDmg = Math.round(playerDmg * 0.52);
    }

    const nextCpuHp = Math.max(0, spar.cpuHp - playerDmg);
    if (playerDmg > 0) {
      onRecordDamage?.(playerDmg);
    }

    if (nextCpuHp <= 0) {
      soundEngine.playVictory();
      const zeniReward = Math.max(
        1500,
        Math.min(1_500_000, Math.round(Math.sqrt(playerPL) * 45 * spar.multiplier))
      );
      const powerReward = Math.max(
        500,
        Math.round(player.basePowerLevel * 0.03 * spar.multiplier)
      );
      setSpar({
        ...spar,
        cpuHp: 0,
        outcome: 'VICTORY',
        log: [
          `You unleashed ${
            action === 'STRIKE' ? raceSkills.strikeName : raceSkills.blastName
          } for ${playerDmg.toLocaleString()} damage!`,
          `Victory! Defeated ${spar.cpuName} (+${zeniReward.toLocaleString()} Zeni & +${formatPowerNumber(
            powerReward
          )} Base PL)!`,
          ...spar.log,
        ].slice(0, 10),
      });
      onSparVictory(zeniReward, powerReward);
      return;
    }

    // CPU Turn
    const dodged = Math.random() < mods.baseEvade * 0.85;
    const cpuAtkPower = Math.max(85, spar.playerMaxHp * (0.145 + spar.multiplier * 0.04));
    const cpuDmgRaw = Math.round(cpuAtkPower * (0.92 + Math.random() * 0.24));
    let cpuDmg = dodged ? 0 : action === 'GUARD' ? Math.round(cpuDmgRaw * 0.36) : cpuDmgRaw;

    let nextPlayerHp = Math.max(0, spar.playerHp - cpuDmg);
    let regenNote = '';
    if (mods.ssgHealPct > 0 && nextPlayerHp > 0) {
      const heal = Math.round(spar.playerMaxHp * mods.ssgHealPct);
      nextPlayerHp = Math.min(spar.playerMaxHp, nextPlayerHp + heal);
      regenNote += ` (+${heal.toLocaleString()} God Ki HP)`;
    }
    if (mods.raceHealPct > 0 && nextPlayerHp > 0) {
      const heal = Math.round(spar.playerMaxHp * mods.raceHealPct);
      nextPlayerHp = Math.min(spar.playerMaxHp, nextPlayerHp + heal);
      regenNote += ` (+${heal.toLocaleString()} ${race.shortName} Regen)`;
    }
    if (mods.immortalHealPct > 0 && nextPlayerHp > 0) {
      const heal = Math.round(spar.playerMaxHp * mods.immortalHealPct);
      nextPlayerHp = Math.min(spar.playerMaxHp, nextPlayerHp + heal);
      regenNote += ` (+${heal.toLocaleString()} Immortal HP)`;
    }
    if (mods.spiritHealPct > 0 && nextPlayerHp > 0) {
      const heal = Math.round(spar.playerMaxHp * mods.spiritHealPct);
      nextPlayerHp = Math.min(spar.playerMaxHp, nextPlayerHp + heal);
      regenNote += ` (+${heal.toLocaleString()} Spirit HP)`;
    }
    if (form.hpDrainPerTurn > 0 && nextPlayerHp > 10) {
      nextPlayerHp = Math.max(1, nextPlayerHp - Math.round(spar.playerMaxHp * form.hpDrainPerTurn));
    }

    let nextPlayerKi = Math.max(
      0,
      Math.min(spar.playerMaxKi, spar.playerKi + kiDelta - mods.effectiveKiDrain + mods.androidKiGain)
    );
    let immortalReviveUsed = spar.immortalReviveUsed;

    if (nextPlayerHp <= 0) {
      if (player.hasImmortality && !immortalReviveUsed) {
        soundEngine.playTransform();
        nextPlayerHp = Math.round(spar.playerMaxHp * 0.5);
        nextPlayerKi = spar.playerMaxKi;
        immortalReviveUsed = true;
        regenNote += ' [Eternal Immortality revived you at 50% HP!]';
      } else {
        soundEngine.playDefeat();
        setSpar({
          ...spar,
          playerHp: 0,
          playerKi: nextPlayerKi,
          cpuHp: nextCpuHp,
          outcome: 'DEFEAT',
          log: [
            `${spar.cpuName} counterattacked for ${cpuDmg.toLocaleString()} damage. You were defeated in the sparring ring!`,
            ...spar.log,
          ].slice(0, 10),
        });
        return;
      }
    }

    const nextCpuGuarding = Math.random() < 0.25;
    const actionLabel =
      action === 'GUARD'
        ? `${raceSkills.guardName} (+18 Ki)`
        : `${action === 'STRIKE' ? raceSkills.strikeName : raceSkills.blastName} (${playerDmg.toLocaleString()} dmg${
            isCpuGuarding ? ', Guarded' : ''
          })`;
    const enemyLabel = dodged
      ? `Evaded ${spar.cpuName}'s counterattack!`
      : `${spar.cpuName} countered for ${cpuDmg.toLocaleString()} dmg.`;

    setSpar({
      ...spar,
      playerHp: nextPlayerHp,
      playerKi: nextPlayerKi,
      cpuHp: nextCpuHp,
      turnCount: spar.turnCount + 1,
      isGuarding: action === 'GUARD',
      cpuGuarding: nextCpuGuarding,
      immortalReviveUsed,
      log: [
        `${actionLabel}. ${enemyLabel}${regenNote}${nextCpuGuarding ? ` ${spar.cpuName} braces next turn.` : ''}`,
        ...spar.log,
      ].slice(0, 10),
    });
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-amber-400" />
          <div>
            <h3 className="font-display text-lg text-white">Capsule Corp Sparring Partner</h3>
            <p className="text-xs text-slate-400">
              Test your combat stats against a customizable AI clone mirror.
            </p>
          </div>
        </div>
      </div>

      {!spar || spar.outcome !== 'ACTIVE' ? (
        <div className="space-y-4">
          {spar && spar.outcome === 'VICTORY' && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 p-3.5 text-xs text-emerald-200 flex items-center justify-between">
              <span>Sparring Victory Achieved! Earned Zeni &amp; Power boost.</span>
              <button
                type="button"
                onClick={() => setSpar(null)}
                className="font-semibold text-emerald-300 hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}
          {spar && spar.outcome === 'DEFEAT' && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/15 p-3.5 text-xs text-rose-200 flex items-center justify-between">
              <span>Defeat in the sparring ring. Adjust your strategy and try again!</span>
              <button
                type="button"
                onClick={() => setSpar(null)}
                className="font-semibold text-rose-300 hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => startSpar(0.8, 'Novice Clone')}
              className="flex flex-col items-start gap-1 rounded-lg border border-slate-700/80 bg-[#0B101B] p-4 text-left hover:border-amber-400/60 transition-colors"
            >
              <span className="font-display text-sm text-white">Novice Clone (0.8x)</span>
              <span className="text-xs text-slate-400">Gentle sparring partner for quick drills.</span>
            </button>
            <button
              type="button"
              onClick={() => startSpar(1.0, 'Perfect Mirror Clone')}
              className="flex flex-col items-start gap-1 rounded-lg border border-slate-700/80 bg-[#0B101B] p-4 text-left hover:border-amber-400/60 transition-colors"
            >
              <span className="font-display text-sm text-amber-300">Equal Mirror (1.0x)</span>
              <span className="text-xs text-slate-400">Exact replica of your current combat stats.</span>
            </button>
            <button
              type="button"
              onClick={() => startSpar(1.35, 'Overclocked Rival')}
              className="flex flex-col items-start gap-1 rounded-lg border border-slate-700/80 bg-[#0B101B] p-4 text-left hover:border-amber-400/60 transition-colors"
            >
              <span className="font-display text-sm text-rose-300">Overclocked Rival (1.35x)</span>
              <span className="text-xs text-slate-400">Hardcore challenge with boosted power scaling.</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-lg border border-slate-800 bg-[#0B101B] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Sparring Round #{spar.turnCount}</span>
            <span className="text-amber-400 font-semibold">Opponent: {spar.cpuName}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Your Health &amp; Ki</span>
                <span className="font-mono-tabular text-emerald-400">
                  {Math.round(spar.playerHp).toLocaleString()} / {Math.round(spar.playerMaxHp).toLocaleString()} HP · {Math.round(spar.playerKi)}/{spar.playerMaxKi} Ki
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.max(0, (spar.playerHp / spar.playerMaxHp) * 100)}%` }}
                />
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">{spar.cpuName} Health</span>
                <span className="font-mono-tabular text-rose-400">
                  {Math.round(spar.cpuHp).toLocaleString()} / {Math.round(spar.cpuMaxHp).toLocaleString()}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-rose-500 transition-all duration-300"
                  style={{ width: `${Math.max(0, (spar.cpuHp / spar.cpuMaxHp) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => handleSparAction('STRIKE')}
              className="flex-1 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              {raceSkills.strikeName} (+15 Ki)
            </button>
            <button
              type="button"
              onClick={() => handleSparAction('KI_BLAST')}
              disabled={spar.playerKi < raceSkills.blastKiCost}
              className="flex-1 rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              {raceSkills.blastName} (-{raceSkills.blastKiCost} Ki)
            </button>
            <button
              type="button"
              onClick={() => handleSparAction('GUARD')}
              className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              {raceSkills.guardName} (+18 Ki)
            </button>
          </div>

          <div className="rounded-lg border border-slate-800/80 bg-slate-950 p-3 max-h-36 overflow-y-auto space-y-1 font-mono-tabular text-[11px] text-slate-300">
            {spar.log.map((entry, idx) => (
              <p key={idx} className="leading-relaxed">
                {entry}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
