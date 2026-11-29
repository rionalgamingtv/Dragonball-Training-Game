import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownCircle,
  Clock,
  Crown,
  HeartPulse,
  History,
  Radar,
  Sparkles,
  Star,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE,
  GRAVITY_TIERS,
  formatDurationClock,
  formatFormMultiplier,
  formatPowerNumber,
  getAvailableFormsForPlayer,
  getRaceById,
  getUnsuppressedPowerLevel,
  isEarthDragonBallsStone,
  isKaiokenFormId,
  isSaiyanBloodlineRace,
  isSsj1FormId,
  normalizeKaiokenMultiplier,
} from '../data/gameData';
import {
  ActiveTab,
  DragonBallSetType,
  PlayerProgress,
  SaiyanFormId,
  WishHistoryEntry,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import { QuickRouteBar } from './QuickRouteBar';

type WishCategoryFilter = 'ALL' | 'FORMS' | 'POWER' | 'BLESSINGS' | 'UTILITY';

export interface ShenronWishPayload {
  wishTitle: string;
  shenronResponse: string;
  grantImmortality?: boolean;
  grantGodhood?: boolean;
  removeImmortality?: boolean;
  removeGodhood?: boolean;
  reviveFromAfterlife?: boolean;
  setBasePL?: number;
  reduceBasePLFraction?: number;
  isOverflowStabilize?: boolean;
  setAgeYears?: number;
  basePLGain?: number;
  strengthGain?: number;
  kiGain?: number;
  speedGain?: number;
  enduranceGain?: number;
  maxKiGain?: number;
  maxStaminaGain?: number;
  zeniGain?: number;
  senzuGain?: number;
  unlockFormIds?: SaiyanFormId[];
  kaiokenMultiplier?: number;
  masteryAllGain?: number;
  unlockGravityId?: string;
  requiresGodhoodDenied?: boolean;
  requiresLineageDenied?: boolean;
}

interface DragonBallsViewProps {
  player: PlayerProgress;
  transformFlashKey: number;
  shakeKey: number;
  onRadarHunt: (setType: DragonBallSetType) => void;
  onGrantWish: (wish: ShenronWishPayload, setType: DragonBallSetType) => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

const STAR_COORDS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [36, 50],
    [64, 50],
  ],
  3: [
    [50, 32],
    [34, 62],
    [66, 62],
  ],
  4: [
    [35, 35],
    [65, 35],
    [35, 65],
    [65, 65],
  ],
  5: [
    [50, 50],
    [32, 32],
    [68, 32],
    [32, 68],
    [68, 68],
  ],
  6: [
    [50, 27],
    [32, 42],
    [68, 42],
    [32, 64],
    [68, 64],
    [50, 74],
  ],
  7: [
    [50, 50],
    [50, 26],
    [71, 38],
    [71, 62],
    [50, 74],
    [29, 62],
    [29, 38],
  ],
};

const DragonBallSvg: React.FC<{
  stars: number;
  collected: boolean;
  setType: DragonBallSetType;
  isStone?: boolean;
}> = ({ stars, collected, setType, isStone = false }) => {
  const coords = STAR_COORDS[stars] ?? STAR_COORDS[1];
  const gradId = `db-grad-${setType}-${stars}-${isStone ? 'stone' : 'lit'}`;
  const shadowClass = isStone
    ? ''
    : setType === 'SUPER'
    ? 'drop-shadow-[0_0_16px_rgba(168,85,247,0.8)]'
    : setType === 'NAMEK'
    ? 'drop-shadow-[0_0_16px_rgba(16,185,129,0.75)]'
    : 'drop-shadow-[0_0_14px_rgba(245,158,11,0.7)]';
  const sizeClass = setType === 'SUPER' ? 'h-16 w-16 sm:h-18 sm:w-18' : 'h-16 w-16';
  const stop0 = isStone ? '#94A3B8' : setType === 'SUPER' ? '#FDE047' : setType === 'NAMEK' ? '#A7F3D0' : '#FEF08A';
  const stop1 = isStone ? '#64748B' : setType === 'SUPER' ? '#F59E0B' : setType === 'NAMEK' ? '#FBBF24' : '#F59E0B';
  const stop2 = isStone ? '#334155' : setType === 'SUPER' ? '#7E22CE' : setType === 'NAMEK' ? '#047857' : '#B45309';
  const strokeColor = isStone
    ? '#475569'
    : setType === 'SUPER'
    ? '#E9D5FF'
    : setType === 'NAMEK'
    ? '#34D399'
    : '#FCD34D';

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${sizeClass} transition-transform duration-200 ${
        isStone
          ? 'opacity-85 grayscale scale-100'
          : collected
          ? `${shadowClass} scale-100`
          : 'opacity-35 grayscale'
      }`}
      aria-label={`${stars}-Star ${setType} Dragon Ball${isStone ? ' (Stone)' : ''}`}
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={stop0} />
          <stop offset="48%" stopColor={stop1} />
          <stop offset="100%" stopColor={stop2} />
        </radialGradient>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="44"
        fill={collected || isStone ? `url(#${gradId})` : '#1E293B'}
        stroke={collected || isStone ? strokeColor : '#475569'}
        strokeWidth="3"
      />
      <ellipse
        cx="36"
        cy="28"
        rx="14"
        ry="7"
        fill="#FFFFFF"
        opacity={isStone ? 0.14 : collected ? 0.35 : 0.12}
        transform="rotate(-24 36 28)"
      />
      {coords.map(([cx, cy], idx) => (
        <polygon
          key={idx}
          points="0,-7 2,-2 7,-2 3,1 4,6 0,3 -4,6 -3,1 -7,-2 -2,-2"
          transform={`translate(${cx}, ${cy}) scale(0.95)`}
          fill={
            isStone
              ? '#334155'
              : collected
              ? setType === 'SUPER'
                ? '#9333EA'
                : '#DC2626'
              : '#64748B'
          }
        />
      ))}
    </svg>
  );
};

type ShenronPhase = 'SUMMONING' | 'APPEARING' | 'GRANTING' | 'DISAPPEARING';

interface ShenronSequenceState {
  id: number;
  setType: DragonBallSetType;
  phase: ShenronPhase;
  wishTitle: string;
  beforeDialogue: string;
  afterDialogue: string;
  response: string;
}

const BALL_SCATTER_VECTORS: ReadonlyArray<{ x: string; y: string; rot: string; delay: string }> = [
  { x: '-160px', y: '-135px', rot: '-42deg', delay: '0ms' },
  { x: '-95px', y: '-175px', rot: '-24deg', delay: '45ms' },
  { x: '-28px', y: '-190px', rot: '16deg', delay: '90ms' },
  { x: '34px', y: '-185px', rot: '-18deg', delay: '130ms' },
  { x: '105px', y: '-165px', rot: '28deg', delay: '70ms' },
  { x: '165px', y: '-128px', rot: '48deg', delay: '110ms' },
  { x: '0px', y: '-210px', rot: '64deg', delay: '150ms' },
];

const DISSOLVE_PARTICLES: ReadonlyArray<{ left: string; top: string; drift: string; delay: string; size: string }> = [
  { left: '28%', top: '64%', drift: '-22px', delay: '0ms', size: 'h-2 w-2' },
  { left: '34%', top: '48%', drift: '-14px', delay: '110ms', size: 'h-2.5 w-2.5' },
  { left: '41%', top: '70%', drift: '-8px', delay: '60ms', size: 'h-1.5 w-1.5' },
  { left: '46%', top: '38%', drift: '10px', delay: '180ms', size: 'h-2 w-2' },
  { left: '50%', top: '56%', drift: '4px', delay: '30ms', size: 'h-3 w-3' },
  { left: '54%', top: '42%', drift: '18px', delay: '140ms', size: 'h-2 w-2' },
  { left: '61%', top: '66%', drift: '24px', delay: '80ms', size: 'h-2.5 w-2.5' },
  { left: '68%', top: '52%', drift: '16px', delay: '210ms', size: 'h-1.5 w-1.5' },
  { left: '73%', top: '62%', drift: '28px', delay: '120ms', size: 'h-2 w-2' },
  { left: '37%', top: '32%', drift: '-18px', delay: '240ms', size: 'h-1.5 w-1.5' },
  { left: '59%', top: '30%', drift: '14px', delay: '270ms', size: 'h-2 w-2' },
  { left: '48%', top: '76%', drift: '-6px', delay: '160ms', size: 'h-2 w-2' },
];

const DRAGON_THEMATIC_DIALOGUES: Record<
  DragonBallSetType,
  {
    beforeWish: readonly string[];
    afterWish: readonly string[];
  }
> = {
  EARTH: {
    beforeWish: [
      'I am the Eternal Shenron. Speak your wish quickly, for my time in the mortal realm is brief.',
      'You who have gathered the seven Dragon Balls—state your desire, and I shall make it reality.',
      'The heavens darken at your call. Tell me what you seek, warrior, and do not linger.',
      'Step forward and declare your wish! Any single desire within my power shall be yours.',
      'I have slumbered beneath the Earth until this hour. Speak your wish, mortal.',
    ],
    afterWish: [
      'Your wish has been granted. Now the Dragon Balls shall scatter across the Earth once more.',
      'It is done. Carry the blessing of Shenron into your coming battles, warrior.',
      'Very well... That was a simple matter for me. Until we meet again!',
      'Your desire is fulfilled. Fare thee well until the seven spheres shine anew.',
      'So be it! The Earth trembles as my task ends—go forth with your newfound strength.',
    ],
  },
  NAMEK: {
    beforeWish: [
      'I am Porunga, the Namekian Dragon of Dreams! Speak your wish, and I shall fulfill it!',
      'Across the emerald skies of Namek, the seven great spheres answer you. Declare your wish!',
      'Mighty spirit stirs within these giant orbs. Tell Porunga what your heart seeks!',
      'None who gather the Namekian Dragon Balls leave empty-handed. State your desire now!',
      'Takkaraput pop porunga pupiritt paro! I stand awakened—name your wish, warrior!',
    ],
    afterWish: [
      'Your wish is fulfilled by the might of Namek! Let the emerald spheres return to the stars.',
      'Porunga’s power flows into your spirit—go now, and return when dreams call again!',
      'It is done! Without shadow or negative energy, Namek’s blessing rests upon you.',
      'My duty to Namek and its champions is complete. May your resolve never falter!',
      'The green skies clear once more. Your wish is now carved into destiny!',
    ],
  },
  SUPER: {
    beforeWish: [
      'Pea-sized mortal of the cosmos—speak your divine wish before the Golden Eternal Dragon!',
      'Galaxies bow as the planet-sized Super Dragon Balls align. Utter your wish across creation!',
      'No boundary of space, time, or mortality stands beyond my reach. State your wish!',
      'All universes fall silent before Super Shenron. What reality do you command?',
      'From the dawn of the cosmos I answer only the seven Super Spheres. Speak!',
    ],
    afterWish: [
      'It is done across all realms of existence! The cosmic spheres drift back between the universes.',
      'Even gods bear witness to what I have forged for you. Return to the stars, warrior.',
      'Your cosmic wish is sealed into creation itself. Until the galaxies align anew!',
      'Super Shenron’s decree is absolute. Carry this divine magnitude across the multiverse!',
      'Creation reshapes at your command. Now the planet-sized Dragon Balls scatter into deep space.',
    ],
  },
};

function pickRandomDragonDialogue(
  dragonType: DragonBallSetType,
  stage: 'beforeWish' | 'afterWish',
  previousLine?: string | null
): string {
  const bank = DRAGON_THEMATIC_DIALOGUES[dragonType][stage];
  const pool = previousLine ? bank.filter((line) => line !== previousLine) : bank;
  const source = pool.length > 0 ? pool : bank;
  return source[Math.floor(Math.random() * source.length)];
}

const EternalDragonSvg: React.FC<{
  setType: DragonBallSetType;
  eyesFlare: boolean;
}> = ({ setType, eyesFlare }) => {
  const isSuper = setType === 'SUPER';
  const isNamek = setType === 'NAMEK';
  const scalePrimary = isSuper ? '#FDE047' : isNamek ? '#10B981' : '#34D399';
  const scaleMid = isSuper ? '#F59E0B' : isNamek ? '#059669' : '#10B981';
  const scaleDark = isSuper ? '#B45309' : isNamek ? '#064E3B' : '#047857';
  const bellyLight = isSuper ? '#FEF9C3' : '#FDE68A';
  const bellyDark = isSuper ? '#D97706' : '#D97706';
  const auraOuter = isSuper ? '#A855F7' : '#10B981';
  const auraInner = isSuper ? '#FDE047' : '#FACC15';
  const hornColor = isSuper ? '#FEF08A' : isNamek ? '#6EE7B7' : '#FCD34D';
  const strokeAccent = isSuper ? '#FEF08A' : '#6EE7B7';

  return (
    <svg
      viewBox="0 0 320 230"
      className={`h-48 w-64 sm:h-56 sm:w-76 ${
        isSuper
          ? 'drop-shadow-[0_0_30px_rgba(250,204,21,0.8)]'
          : 'drop-shadow-[0_0_26px_rgba(16,185,129,0.75)]'
      }`}
      aria-label={`Eternal Dragon ${getDragonLabel(setType)}`}
    >
      <defs>
        <linearGradient id={`dragon-scales-${setType}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={scalePrimary} />
          <stop offset="50%" stopColor={scaleMid} />
          <stop offset="100%" stopColor={scaleDark} />
        </linearGradient>
        <linearGradient id={`dragon-belly-${setType}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={bellyLight} />
          <stop offset="100%" stopColor={bellyDark} />
        </linearGradient>
        <radialGradient id={`dragon-aura-${setType}`} cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor={auraInner} stopOpacity="0.5" />
          <stop offset="55%" stopColor={auraOuter} stopOpacity="0.24" />
          <stop offset="100%" stopColor={auraOuter} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Cosmic Glow Behind Dragon */}
      <circle cx="160" cy="112" r="102" fill={`url(#dragon-aura-${setType})`} />

      {isSuper && (
        <ellipse
          cx="160"
          cy="112"
          rx="114"
          ry="44"
          fill="none"
          stroke="#FDE047"
          strokeWidth="2"
          strokeDasharray="8 6"
          opacity="0.55"
        />
      )}

      {isNamek ? (
        <>
          {/* Porunga Broad Torso & Muscular Shoulders */}
          <path
            d="M 102 222 C 96 176, 114 142, 160 138 C 206 142, 224 176, 218 222 Z"
            fill={`url(#dragon-scales-${setType})`}
            stroke={strokeAccent}
            strokeWidth="2"
          />
          <path
            d="M 102 154 C 66 136, 52 108, 72 92 C 90 112, 108 118, 128 124"
            fill="none"
            stroke={`url(#dragon-scales-${setType})`}
            strokeWidth="24"
            strokeLinecap="round"
          />
          <path
            d="M 218 154 C 254 136, 268 108, 248 92 C 230 112, 212 118, 192 124"
            fill="none"
            stroke={`url(#dragon-scales-${setType})`}
            strokeWidth="24"
            strokeLinecap="round"
          />
          <path
            d="M 134 150 L 186 150 M 130 172 L 190 172 M 132 194 L 188 194"
            stroke={`url(#dragon-belly-${setType})`}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Shoulder Spikes */}
          <path
            d="M 96 130 L 76 106 L 112 122 M 224 130 L 244 106 L 208 122"
            fill="#F59E0B"
          />
        </>
      ) : (
        <>
          {/* Coiling Serpentine Body (Shenron / Super Shenron) */}
          <path
            d="M 88 214 C 48 186, 52 140, 108 134 C 176 126, 248 154, 238 188 C 230 214, 178 216, 152 194 C 122 168, 128 118, 162 94"
            fill="none"
            stroke={`url(#dragon-scales-${setType})`}
            strokeWidth={isSuper ? '30' : '26'}
            strokeLinecap="round"
          />
          <path
            d="M 90 212 C 52 186, 56 144, 108 137 C 174 129, 242 155, 234 186"
            fill="none"
            stroke={`url(#dragon-belly-${setType})`}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray="6 5"
            opacity="0.88"
          />
          {/* Dorsal Fins / Spikes */}
          <path
            d="M 70 156 L 56 144 L 74 146 M 114 130 L 106 114 L 124 126 M 176 134 L 184 118 L 190 136 M 238 172 L 254 166 L 242 182"
            fill={isSuper ? '#EF4444' : '#F59E0B'}
            opacity="0.92"
          />
        </>
      )}

      {/* Antlers / Horns */}
      <path
        d={
          isNamek
            ? 'M 140 54 L 118 22 L 108 32 M 180 54 L 202 22 L 212 32'
            : 'M 142 52 L 122 20 L 108 26 M 122 20 L 130 8 M 178 52 L 198 20 L 212 26 M 198 20 L 190 8'
        }
        fill="none"
        stroke={hornColor}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Dragon Mane */}
      <path
        d="M 128 74 Q 112 58 134 52 Q 160 38 186 52 Q 208 58 192 74 Q 178 92 160 88 Q 142 92 128 74 Z"
        fill={scaleDark}
        stroke={scalePrimary}
        strokeWidth="2"
      />

      {/* Dragon Head */}
      <path
        d="M 134 64 Q 160 44 186 64 L 194 84 Q 160 98 126 84 Z"
        fill={`url(#dragon-scales-${setType})`}
        stroke={strokeAccent}
        strokeWidth="2"
      />
      {/* Snout & Jaw */}
      <path
        d="M 142 82 L 178 82 L 172 99 Q 160 104 148 99 Z"
        fill={scaleMid}
        stroke={strokeAccent}
        strokeWidth="1.5"
      />

      {/* Glowing Crimson/Golden Eyes */}
      <ellipse
        cx="147"
        cy="72"
        rx={eyesFlare ? 7.5 : 5.5}
        ry={eyesFlare ? 4.4 : 3.2}
        fill={eyesFlare ? '#FEF08A' : '#EF4444'}
        stroke="#DC2626"
        strokeWidth="1.5"
      />
      <ellipse
        cx="173"
        cy="72"
        rx={eyesFlare ? 7.5 : 5.5}
        ry={eyesFlare ? 4.4 : 3.2}
        fill={eyesFlare ? '#FEF08A' : '#EF4444'}
        stroke="#DC2626"
        strokeWidth="1.5"
      />

      {/* Flowing Whiskers */}
      <path
        d="M 136 86 C 102 88, 86 106, 66 102 M 184 86 C 218 88, 234 106, 254 102"
        fill="none"
        stroke={scalePrimary}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

function getSafeFiniteBasePL(player: PlayerProgress): number {
  if (
    typeof player.basePowerLevel === 'number' &&
    Number.isFinite(player.basePowerLevel) &&
    player.basePowerLevel >= 1
  ) {
    return Math.min(player.basePowerLevel, 1e27);
  }
  return 1_000_000;
}

function getPowerOverflowStatus(player: PlayerProgress) {
  const rawEffectivePL = getUnsuppressedPowerLevel(player);
  const hasNumericalError =
    typeof player.basePowerLevel !== 'number' ||
    Number.isNaN(player.basePowerLevel) ||
    !Number.isFinite(player.basePowerLevel) ||
    Number.isNaN(rawEffectivePL) ||
    !Number.isFinite(rawEffectivePL);
  const isCriticalOverflow =
    hasNumericalError ||
    player.basePowerLevel >= 1e24 ||
    rawEffectivePL >= 1e30;
  const isHighPowerWarning =
    isCriticalOverflow ||
    player.basePowerLevel >= 1e21 ||
    rawEffectivePL >= 1e27;

  return {
    rawEffectivePL,
    hasNumericalError,
    isCriticalOverflow,
    isHighPowerWarning,
  };
}

function interpretCustomWish(rawText: string, player: PlayerProgress): ShenronWishPayload {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const safeBasePL = getSafeFiniteBasePL(player);
  const overflowStatus = getPowerOverflowStatus(player);

  const wantsRemoval =
    lower.includes('remove') ||
    lower.includes('revoke') ||
    lower.includes('strip') ||
    lower.includes('take away') ||
    lower.includes('lose') ||
    lower.includes('renounce') ||
    lower.includes('give up') ||
    lower.includes('disable') ||
    lower.includes('erase') ||
    lower.includes('cancel') ||
    lower.includes('end ') ||
    lower.includes('end my') ||
    lower.includes('no more') ||
    lower.includes('become mortal') ||
    lower.includes('make me mortal');

  const mentionsImmortality =
    lower.includes('immortal') ||
    lower.includes('never die') ||
    lower.includes('eternal life') ||
    lower.includes('invincible') ||
    lower.includes('undying') ||
    lower.includes('become mortal') ||
    lower.includes('make me mortal');

  const mentionsGodhood =
    lower.includes('godhood') ||
    lower.includes('god') ||
    lower.includes('deity') ||
    lower.includes('divine');

  if (
    lower.includes('revive') ||
    lower.includes('revival') ||
    lower.includes('resurrect') ||
    lower.includes('bring me back') ||
    lower.includes('bring back') ||
    lower.includes('back to life') ||
    lower.includes('come back') ||
    lower.includes('return to life') ||
    lower.includes('return to earth') ||
    lower.includes('return to living') ||
    lower.includes('return to the living') ||
    lower.includes('restore life') ||
    lower.includes('restore my life') ||
    lower.includes('make me alive') ||
    lower.includes('live again') ||
    lower.includes('leave afterlife') ||
    lower.includes('leave the afterlife') ||
    lower.includes('exit afterlife') ||
    lower.includes('out of afterlife') ||
    lower.includes('from afterlife') ||
    lower.includes('from the afterlife')
  ) {
    const isSaiyan = player.raceId === 'saiyan';
    return {
      wishTitle: text,
      shenronResponse: player.isDead
        ? isSaiyan
          ? 'Your wish is granted! The Golden Halo vanishes—your spirit returns to Earth immediately with a +10% Base Power Zenkai boost!'
          : 'Your wish is granted! The Golden Halo vanishes—your spirit returns to the living world immediately.'
        : 'You are already among the living, yet Shenron bolsters your vitality with +50 Endurance and +25,000 Base Power!',
      reviveFromAfterlife: true,
      enduranceGain: 50,
      basePLGain: player.isDead
        ? isSaiyan
          ? Math.max(15000, Math.round(safeBasePL * 0.1))
          : 0
        : 25000,
    };
  }

  // Check Power Level Reduction / Overflow Stabilization wishes
  const wantsPowerReduction =
    lower.includes('reduce') ||
    lower.includes('lower') ||
    lower.includes('decrease') ||
    lower.includes('shrink') ||
    lower.includes('drop') ||
    lower.includes('cut') ||
    lower.includes('halve') ||
    lower.includes('half') ||
    lower.includes('reset') ||
    lower.includes('stabilize') ||
    lower.includes('nerf') ||
    lower.includes('weaken') ||
    lower.includes('compress') ||
    lower.includes('too high') ||
    lower.includes('too strong') ||
    lower.includes('overflow') ||
    lower.includes('infinity') ||
    lower.includes('nan') ||
    (lower.includes('fix') && (lower.includes('power') || lower.includes('error') || lower.includes('number')));

  const mentionsPowerTarget =
    lower.includes('power') ||
    lower.includes('pl') ||
    lower.includes('level') ||
    lower.includes('number') ||
    lower.includes('overflow') ||
    lower.includes('error') ||
    lower.includes('infinity') ||
    lower.includes('nan') ||
    lower.includes('starter') ||
    lower.includes('1500') ||
    lower.includes('1,500');

  if (wantsPowerReduction && mentionsPowerTarget) {
    if (
      lower.includes('starter') ||
      lower.includes('1500') ||
      lower.includes('1,500') ||
      lower.includes('beginning') ||
      lower.includes('scratch')
    ) {
      return {
        wishTitle: text,
        shenronResponse:
          'It is done! The Eternal Dragon compresses your surging aura all the way back to a clean 1,500 Base Power Level—no overflow errors remain.',
        setBasePL: 1500,
        isOverflowStabilize: true,
      };
    }

    if (lower.includes('million') || lower.includes('1m') || lower.includes('safe')) {
      const targetPL = safeBasePL > 1_000_000 || overflowStatus.hasNumericalError ? 1_000_000 : 1500;
      return {
        wishTitle: text,
        shenronResponse: `Your wish is granted! Shenron seals away your excess power and stabilizes your Base Power Level at ${formatPowerNumber(targetPL)}.`,
        setBasePL: targetPL,
        isOverflowStabilize: true,
      };
    }

    if (lower.includes('99%') || lower.includes('99 percent')) {
      return {
        wishTitle: text,
        shenronResponse:
          'So be it. Shenron seals 99% of your Base Power Level, leaving 1% intact in a crisp, error-free state.',
        reduceBasePLFraction: 0.01,
        isOverflowStabilize: true,
      };
    }

    if (lower.includes('75%') || lower.includes('75 percent')) {
      return {
        wishTitle: text,
        shenronResponse:
          'Your wish is granted! Shenron reduces your Base Power Level by 75%, bringing your numbers safely under control.',
        reduceBasePLFraction: 0.25,
        isOverflowStabilize: true,
      };
    }

    if (lower.includes('half') || lower.includes('halve') || lower.includes('50%')) {
      return {
        wishTitle: text,
        shenronResponse:
          'It is done! Shenron cuts your Base Power Level in half so your combat numbers stay balanced.',
        reduceBasePLFraction: 0.5,
        isOverflowStabilize: true,
      };
    }

    if (overflowStatus.hasNumericalError) {
      return {
        wishTitle: text,
        shenronResponse:
          'Your wish is granted! Shenron purges the numeric overflow and restores your Base Power Level to a stable 1,000,000.',
        setBasePL: 1_000_000,
        isOverflowStabilize: true,
      };
    }

    return {
      wishTitle: text,
      shenronResponse:
        'Your wish is granted! Shenron compresses your Base Power Level by 90% so your numbers stay clean and error-free.',
      reduceBasePLFraction: 0.1,
      isOverflowStabilize: true,
    };
  }

  if (wantsRemoval && (mentionsImmortality || mentionsGodhood)) {
    const removeBoth =
      (mentionsImmortality && mentionsGodhood) ||
      lower.includes('both') ||
      lower.includes('all blessing');

    if (removeBoth) {
      return {
        wishTitle: text,
        shenronResponse:
          'So be it. I have stripped away both Eternal Immortality and Divine Godhood—you walk the mortal warrior path once more.',
        removeImmortality: true,
        removeGodhood: true,
      };
    }

    if (mentionsImmortality) {
      return {
        wishTitle: text,
        shenronResponse: player.hasImmortality
          ? 'Your wish is granted. Eternal Immortality has been removed from your spirit—you are mortal once again.'
          : 'You do not currently possess Eternal Immortality, yet your mortal resolve earns +25,000 Base Power Level.',
        removeImmortality: true,
        basePLGain: player.hasImmortality ? 0 : 25000,
      };
    }

    if (mentionsGodhood) {
      return {
        wishTitle: text,
        shenronResponse: player.hasGodhood
          ? 'Your wish is granted. Divine Godhood has been stripped away—your 1.5x divine multiplier and blessings fade.'
          : 'You do not currently hold Divine Godhood, yet your humble spirit earns +25,000 Base Power Level.',
        removeGodhood: true,
        basePLGain: player.hasGodhood ? 0 : 25000,
      };
    }
  }

  // Check Immortality wishes
  if (
    lower.includes('immortal') ||
    lower.includes('never die') ||
    lower.includes('eternal life') ||
    lower.includes('invincible') ||
    lower.includes('undying')
  ) {
    return {
      wishTitle: text,
      shenronResponse:
        player.hasImmortality
          ? 'Your immortal body deepens further—Eternal Endurance and Base Power surge beyond mortal bounds.'
          : 'It is done. Eternal Immortality now flows through your veins—you regenerate in battle and rise again from defeat!',
      grantImmortality: true,
      enduranceGain: player.hasImmortality ? 100 : 50,
      basePLGain: player.hasImmortality ? Math.max(120000, Math.round(safeBasePL * 0.35)) : 25000,
    };
  }

  // Check Youth / Age wishes
  if (
    lower.includes('youth') ||
    lower.includes('younger') ||
    /\byoung\b/.test(lower) ||
    /\bage\b/.test(lower)
  ) {
    return {
      wishTitle: text,
      shenronResponse:
        'Your wish is granted! Time turns back upon your body—your fighter age is restored to peak youth (18 yrs) with renewed stamina!',
      setAgeYears: 18,
      maxStaminaGain: 50,
      enduranceGain: 40,
      basePLGain: Math.max(40000, Math.round(safeBasePL * 0.15)),
    };
  }

  // Check Godhood wishes (do not intercept explicit Divine SSJ transformation wishes)
  const wantsDivineSSJ =
    lower.includes('divine ssj') ||
    lower.includes('divine super saiyan') ||
    lower.includes('divine_ssj');
  const raceForms = getAvailableFormsForPlayer(player);
  const godTierForms = raceForms
    .filter((f) => f.multiplier >= 4000 && f.multiplier < 500000)
    .slice(0, 2)
    .map((f) => f.id);

  if (
    !wantsDivineSSJ &&
    (lower.includes('godhood') ||
      lower.includes('god') ||
      lower.includes('deity') ||
      lower.includes('divine') ||
      lower.includes('beerus') ||
      lower.includes('whis') ||
      lower.includes('angel'))
  ) {
    return {
      wishTitle: text,
      shenronResponse:
        'Your wish is granted! Divine God Ki ignites your spirit—you ascend to true Godhood with 1.5x Combat Power and ascended forms unlocked.',
      grantGodhood: true,
      unlockFormIds: godTierForms,
      strengthGain: 100,
      kiGain: 100,
      speedGain: 100,
      enduranceGain: 100,
      maxKiGain: 150,
      basePLGain: Math.max(150000, Math.round(safeBasePL * 0.4)),
    };
  }

  // Check Transformation / Ascended Form wishes
  if (
    wantsDivineSSJ ||
    lower.includes('kaioken') ||
    lower.includes('ssbk') ||
    lower.includes('ssj5') ||
    lower.includes('mythical') ||
    lower.includes('ultra instinct') ||
    lower.includes('ui') ||
    lower.includes('ssj4') ||
    lower.includes('ssj3') ||
    lower.includes('ssj2') ||
    lower.includes('ssj') ||
    lower.includes('super saiyan') ||
    lower.includes('golden') ||
    lower.includes('black') ||
    lower.includes('orange') ||
    lower.includes('perfect') ||
    lower.includes('pure majin') ||
    lower.includes('ultimate') ||
    lower.includes('transform') ||
    lower.includes('form')
  ) {
    if (
      ((lower.includes('blue') || lower.includes('ssb')) && lower.includes('kaioken')) ||
      lower.includes('ssbk')
    ) {
      const ssbKaiokenForm = raceForms.find((f) => f.id === 'ssb_kaioken');
      if (ssbKaiokenForm) {
        const alreadyUnlocked = player.unlockedForms.includes(ssbKaiokenForm.id);
        return {
          wishTitle: text,
          shenronResponse: alreadyUnlocked
            ? 'Your Super Saiyan Blue Kaioken x20 burns even brighter—all Mastery has surged!'
            : 'Your wish is granted! Crimson Kaioken x20 erupts around Super Saiyan Blue—SSB Kaioken x20 is yours!',
          unlockFormIds: alreadyUnlocked ? undefined : [ssbKaiokenForm.id],
          masteryAllGain: alreadyUnlocked ? 140 : 60,
          basePLGain: Math.max(100000, Math.round(safeBasePL * 0.3)),
        };
      }
    }

    if (lower.includes('kaioken')) {
      const kaiokenForm = raceForms.find((f) => isKaiokenFormId(f.id));
      if (kaiokenForm) {
        const multMatch = lower.match(/\bx?\s*(\d{1,3})\b/);
        const requestedMult = multMatch
          ? normalizeKaiokenMultiplier(Number(multMatch[1]))
          : 100;
        const alreadyUnlocked = player.unlockedForms.includes(kaiokenForm.id);
        return {
          wishTitle: text,
          shenronResponse: alreadyUnlocked
            ? `Your body surges with crimson flame—Kaioken x${requestedMult} and Mastery are unleashed!`
            : `Your wish is granted! ${kaiokenForm.name} is unlocked and pushed to x${requestedMult}!`,
          unlockFormIds: alreadyUnlocked ? undefined : [kaiokenForm.id],
          kaiokenMultiplier: requestedMult,
          masteryAllGain: 80,
          basePLGain: Math.max(50000, Math.round(safeBasePL * 0.25)),
        };
      }
    }

    const isKaiokenCapped =
      isSaiyanBloodlineRace(player.raceId) && player.canBecomeSuperSaiyan === false;
    const isWishingForSSJ1 =
      lower.includes('ssj1') ||
      lower.includes('super saiyan 1') ||
      lower.includes('first form') ||
      (lower.includes('super saiyan') && !lower.includes('2') && !lower.includes('3') && !lower.includes('4') && !lower.includes('5')) ||
      (lower.includes('ssj') && !lower.includes('2') && !lower.includes('3') && !lower.includes('4') && !lower.includes('5') && !lower.includes('bk'));

    const requestedSSJLine =
      wantsDivineSSJ ||
      lower.includes('ssbk') ||
      lower.includes('ssb') ||
      (!isWishingForSSJ1 && (lower.includes('ssj2') || lower.includes('ssj3') || lower.includes('ssj4') || lower.includes('ssj5'))) ||
      lower.includes('ultra instinct') ||
      /\bui2?\b/.test(lower) ||
      lower.includes('mythical') ||
      lower.includes('ultimate') ||
      lower.includes('mystic') ||
      lower.includes('beast');

    if (isKaiokenCapped && requestedSSJLine && !isWishingForSSJ1) {
      return {
        wishTitle: text,
        shenronResponse:
          'Even the Eternal Dragon cannot grant higher Super Saiyan forms to this bloodline—however, Shenron can awaken Super Saiyan 1 (or Half-Breed SSJ1) and nothing beyond!',
        requiresLineageDenied: true,
      };
    }

    if (isKaiokenCapped && isWishingForSSJ1) {
      const targetSsj1 =
        raceForms.find((f) => isSsj1FormId(f.id)) ??
        raceForms.find((f) => f.multiplier > 1 && !isKaiokenFormId(f.id));
      if (targetSsj1 && !player.unlockedForms.includes(targetSsj1.id)) {
        return {
          wishTitle: text,
          shenronResponse:
            `By divine miracle, the Dragon Balls bypass your Kaioken ceiling to awaken the legendary ${targetSsj1.name}! Note: Higher Super Saiyan forms (SSJ2+) remain beyond your reach.`,
          unlockFormIds: [targetSsj1.id],
          masteryAllGain: 80,
          basePLGain: Math.max(80000, Math.round(safeBasePL * 0.3)),
        };
      }
      if (targetSsj1 && player.unlockedForms.includes(targetSsj1.id)) {
        return {
          wishTitle: text,
          shenronResponse:
            `${targetSsj1.name} is already unlocked by the Dragon Balls! Higher Super Saiyan forms (SSJ2+) remain sealed for this bloodline, so I have boosted your Form Mastery and Base Power instead.`,
          masteryAllGain: 120,
          basePLGain: Math.max(100000, Math.round(safeBasePL * 0.35)),
        };
      }
    }

    if (wantsDivineSSJ && !player.hasGodhood) {
      return {
        wishTitle: text,
        shenronResponse:
          'Mortals cannot learn Divine Super Saiyan! Wish for True Godhood first, then awaken Divine SSJ.',
        requiresGodhoodDenied: true,
      };
    }

    const lockedForms = raceForms.filter(
      (f) => !player.unlockedForms.includes(f.id) && (!f.requiresGodhood || player.hasGodhood)
    );
    let targetForm = lockedForms[0];
    if (wantsDivineSSJ) {
      targetForm = raceForms.find((f) => f.id === 'divine_ssj') ?? raceForms[raceForms.length - 1] ?? targetForm;
    } else if (lower.includes('ui2') || lower.includes('ui 2') || lower.includes('ultra instinct 2')) {
      targetForm = raceForms.find((f) => f.id === 'ui2') ?? raceForms[raceForms.length - 1] ?? targetForm;
    } else if (lower.includes('ssj5') || lower.includes('mythical')) {
      targetForm =
        raceForms.find((f) => f.id === 'ssj5') ??
        raceForms.find((f) => f.multiplier >= 1_000_000 && f.multiplier < 20_000_000) ??
        raceForms[raceForms.length - 1] ??
        targetForm;
    } else if (lower.includes('ultra') || lower.includes('ui') || lower.includes('black') || lower.includes('omega')) {
      targetForm =
        raceForms.find((f) => f.id === 'ui') ??
        raceForms.find((f) => f.multiplier >= 450_000 && f.multiplier < 2_000_000) ??
        raceForms[raceForms.length - 1] ??
        targetForm;
    } else if (lower.includes('golden') || lower.includes('orange') || lower.includes('ssj4')) {
      targetForm =
        raceForms.find((f) => f.name.toLowerCase().includes('golden') || f.name.toLowerCase().includes('orange') || f.id === 'ssj4') ??
        targetForm;
    } else if (lower.includes('blue') || lower.includes('ssb')) {
      targetForm = raceForms.find((f) => f.id === 'ssb' || f.multiplier >= 100000) ?? targetForm;
    }

    if (targetForm && !player.unlockedForms.includes(targetForm.id)) {
      return {
        wishTitle: text,
        shenronResponse: `Your wish is granted! Dormant ${getRaceById(player.raceId).shortName} potential awakens—${targetForm.name} is now yours to command.`,
        unlockFormIds: [targetForm.id],
        masteryAllGain: 60,
        basePLGain: Math.max(50000, Math.round(safeBasePL * 0.25)),
      };
    }

    return {
      wishTitle: text,
      shenronResponse:
        'All forms you named already answer your call—I have elevated your Mastery across every transformation!',
      masteryAllGain: 140,
      basePLGain: Math.max(100000, Math.round(safeBasePL * 0.35)),
    };
  }

  // Check Gravity wishes
  if (lower.includes('gravity') || lower.includes('chamber') || lower.includes('room')) {
    const nextGravity = GRAVITY_TIERS.find((g) => !player.unlockedGravityIds.includes(g.id));
    return {
      wishTitle: text,
      shenronResponse: nextGravity
        ? `It is done. ${nextGravity.name} has been unlocked inside Capsule Corp for your training!`
        : 'You have already conquered every gravity chamber—I grant you +100 Max Stamina and a surging Power boost!',
      unlockGravityId: nextGravity?.id,
      maxStaminaGain: 80,
      basePLGain: Math.max(75000, Math.round(safeBasePL * 0.3)),
    };
  }

  // Check Zeni / Wealth wishes
  if (
    lower.includes('zeni') ||
    lower.includes('rich') ||
    lower.includes('money') ||
    lower.includes('wealth') ||
    lower.includes('gold') ||
    lower.includes('fortune')
  ) {
    return {
      wishTitle: text,
      shenronResponse:
        'A mountain of Zeni and Senzu Beans materializes before you. Spend it wisely at Capsule Corp!',
      zeniGain: 350000,
      senzuGain: 8,
    };
  }

  // Check Senzu / Heal / Stamina wishes
  if (
    lower.includes('senzu') ||
    lower.includes('heal') ||
    lower.includes('stamina') ||
    lower.includes('health') ||
    lower.includes('bean')
  ) {
    return {
      wishTitle: text,
      shenronResponse:
        'Your stamina is boundless and Korin’s finest Senzu Beans fill your pouch!',
      senzuGain: 15,
      maxStaminaGain: 100,
      enduranceGain: 60,
    };
  }

  // Check Speed wishes
  if (lower.includes('speed') || lower.includes('fast') || lower.includes('reflex') || lower.includes('quick')) {
    return {
      wishTitle: text,
      shenronResponse:
        'Your body becomes swifter than lightning—Speed and autonomous reflexes climb dramatically!',
      speedGain: 140,
      basePLGain: Math.max(80000, Math.round(safeBasePL * 0.3)),
    };
  }

  // Check Power / Strength / General combat wish or any creative wish
  const powerWish =
    lower.includes('power') ||
    lower.includes('strong') ||
    lower.includes('strength') ||
    lower.includes('ki') ||
    lower.includes('defeat') ||
    lower.includes('beat') ||
    lower.includes('win');

  if (powerWish) {
    return {
      wishTitle: text,
      shenronResponse:
        'Tremendous power erupts from within! Your Base Power Level, Strength, and Ki surge skyward.',
      basePLGain: Math.max(180000, Math.round(safeBasePL * 0.55)),
      strengthGain: 90,
      kiGain: 90,
      speedGain: 60,
      enduranceGain: 60,
    };
  }

  // Universal catch-all for ANY creative wish!
  return {
    wishTitle: text,
    shenronResponse: `Your wish ("${text}") has been granted by the Eternal Dragon! Shenron bestows a celestial blessing upon your warrior spirit.`,
    basePLGain: Math.max(120000, Math.round(safeBasePL * 0.4)),
    strengthGain: 55,
    kiGain: 55,
    speedGain: 55,
    enduranceGain: 55,
    zeniGain: 100000,
    senzuGain: 5,
  };
}

function formatWishDate(isoOrDate?: string): string {
  if (!isoOrDate) return 'Prior Record';
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsed);
}

function getDragonLabel(dragonType?: 'EARTH' | 'NAMEK' | 'SUPER'): string {
  if (dragonType === 'NAMEK') return 'Porunga';
  if (dragonType === 'SUPER') return 'Super Shenron';
  return 'Shenron';
}

export const DragonBallsView: React.FC<DragonBallsViewProps> = ({
  player,
  transformFlashKey,
  shakeKey,
  onRadarHunt,
  onGrantWish,
  onNavigateTab,
}) => {
  const [selectedSet, setSelectedSet] = useState<DragonBallSetType>('EARTH');
  const [wishCategory, setWishCategory] = useState<WishCategoryFilter>('ALL');
  const [customWish, setCustomWish] = useState('');
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [preWishDialogues, setPreWishDialogues] = useState<Record<DragonBallSetType, string>>(() => ({
    EARTH: pickRandomDragonDialogue('EARTH', 'beforeWish'),
    NAMEK: pickRandomDragonDialogue('NAMEK', 'beforeWish'),
    SUPER: pickRandomDragonDialogue('SUPER', 'beforeWish'),
  }));
  const [lastShenronReply, setLastShenronReply] = useState<{
    setType: DragonBallSetType;
    wishTitle: string;
    beforeDialogue: string;
    afterDialogue: string;
    outcome: string;
  } | null>(null);
  const [shenronSequence, setShenronSequence] = useState<ShenronSequenceState | null>(null);
  const [flashPulseKey, setFlashPulseKey] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const prevFlashKeyRef = useRef(transformFlashKey);
  const prevShakeKeyRef = useRef(shakeKey);
  const wishCircleRef = useRef<HTMLElement | null>(null);
  const wishPendingRef = useRef<{
    setType: DragonBallSetType;
    wishTitle: string;
    beforeDialogue: string;
    afterDialogue: string;
    response: string;
  } | null>(null);
  const sequenceTimersRef = useRef<number[]>([]);

  const clearSequenceTimers = () => {
    sequenceTimersRef.current.forEach((id) => window.clearTimeout(id));
    sequenceTimersRef.current = [];
  };

  const refreshPreWishDialogue = (setType: DragonBallSetType) => {
    setPreWishDialogues((prev) => ({
      ...prev,
      [setType]: pickRandomDragonDialogue(setType, 'beforeWish', prev[setType]),
    }));
  };

  const startShenronSequence = (payload: {
    setType: DragonBallSetType;
    wishTitle: string;
    beforeDialogue: string;
    afterDialogue: string;
    response: string;
  }) => {
    clearSequenceTimers();
    const seqId = Date.now();
    setShenronSequence({
      id: seqId,
      setType: payload.setType,
      phase: 'SUMMONING',
      wishTitle: payload.wishTitle,
      beforeDialogue: payload.beforeDialogue,
      afterDialogue: payload.afterDialogue,
      response: payload.response,
    });

    const tAppear = window.setTimeout(() => {
      setShenronSequence((curr) =>
        curr && curr.id === seqId ? { ...curr, phase: 'APPEARING' } : curr
      );
    }, 680);

    const tGrant = window.setTimeout(() => {
      setShenronSequence((curr) =>
        curr && curr.id === seqId ? { ...curr, phase: 'GRANTING' } : curr
      );
    }, 1900);

    const tDisappear = window.setTimeout(() => {
      setShenronSequence((curr) =>
        curr && curr.id === seqId ? { ...curr, phase: 'DISAPPEARING' } : curr
      );
    }, 3200);

    const tDone = window.setTimeout(() => {
      setShenronSequence((curr) => (curr && curr.id === seqId ? null : curr));
    }, 4600);

    sequenceTimersRef.current = [tAppear, tGrant, tDisappear, tDone];
  };

  useEffect(() => {
    return () => {
      clearSequenceTimers();
    };
  }, []);

  useEffect(() => {
    if (!shenronSequence) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearSequenceTimers();
        setShenronSequence(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shenronSequence]);

  // React to app-wide screen flash key
  useEffect(() => {
    if (transformFlashKey === prevFlashKeyRef.current) return;
    prevFlashKeyRef.current = transformFlashKey;

    setFlashPulseKey((c) => c + 1);
    setIsFlashing(true);
    const flashTimer = window.setTimeout(() => setIsFlashing(false), 740);

    // Kick off the multi-stage Dragon summoning sequence when triggered by a wish
    if (wishPendingRef.current) {
      const pending = wishPendingRef.current;
      wishPendingRef.current = null;
      startShenronSequence(pending);
    }

    return () => window.clearTimeout(flashTimer);
  }, [transformFlashKey]);

  // React to app-wide screen shake key
  useEffect(() => {
    if (shakeKey === prevShakeKeyRef.current) return;
    prevShakeKeyRef.current = shakeKey;

    setIsShaking(true);
    const shakeTimer = window.setTimeout(() => setIsShaking(false), 360);
    return () => window.clearTimeout(shakeTimer);
  }, [shakeKey]);

  useEffect(() => {
    if (!player.dragonBallsStoneUntil) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [player.dragonBallsStoneUntil]);

  const earthStone = isEarthDragonBallsStone(player, nowMs);
  const earthStoneSecondsLeft =
    earthStone && player.dragonBallsStoneUntil
      ? Math.max(0, Math.ceil((player.dragonBallsStoneUntil - nowMs) / 1000))
      : 0;
  const earthStoneClock = formatDurationClock(earthStoneSecondsLeft);
  const isSelectedSetStone = selectedSet === 'EARTH' && earthStone;

  const earthBalls = player.dragonBallsCollected ?? [];
  const namekBalls = player.namekDragonBallsCollected ?? [];
  const superBalls = player.superDragonBallsCollected ?? [];

  const activeBallsList =
    selectedSet === 'SUPER'
      ? superBalls
      : selectedSet === 'NAMEK'
      ? namekBalls
      : earthBalls;

  const collectedSet = new Set(activeBallsList);
  const collectedCount = collectedSet.size;
  const allSevenCollected = collectedCount >= 7;
  const canAffordRadar = player.stamina >= 30 && !allSevenCollected && !isSelectedSetStone;

  const setPowerMult = selectedSet === 'SUPER' ? 6 : selectedSet === 'NAMEK' ? 2.5 : 1;
  const dragonName = getDragonLabel(selectedSet);
  const canMakeWish = allSevenCollected && !isSelectedSetStone;
  const safeBasePL = getSafeFiniteBasePL(player);
  const overflowStatus = getPowerOverflowStatus(player);
  const canUsePowerReductionWish =
    canMakeWish ||
    (allSevenCollected && overflowStatus.isCriticalOverflow) ||
    overflowStatus.hasNumericalError;

  const nextLockedGravity = GRAVITY_TIERS.find(
    (g) => !player.unlockedGravityIds.includes(g.id)
  );

  const raceForms = getAvailableFormsForPlayer(player);
  const isKaiokenCapped =
    isSaiyanBloodlineRace(player.raceId) && player.canBecomeSuperSaiyan === false;
  const kaiokenCappedSsj1Form = isKaiokenCapped
    ? raceForms.find((f) => isSsj1FormId(f.id))
    : undefined;
  const showKaiokenCapSsj1Wish = Boolean(
    kaiokenCappedSsj1Form && !player.unlockedForms.includes(kaiokenCappedSsj1Form.id)
  );
  const godTierFormObjs = raceForms
    .filter((f) => f.multiplier >= 4000 && f.multiplier < 500000)
    .slice(0, 2);
  const godTierForms = godTierFormObjs.map((f) => f.id);
  const godTierNames = godTierFormObjs.map((f) => f.shortName).join(' & ') || 'Ascended Power';
  const nextLockedForm = raceForms.find(
    (f) =>
      !player.unlockedForms.includes(f.id) &&
      (!f.requiresGodhood || player.hasGodhood) &&
      !(showKaiokenCapSsj1Wish && isSsj1FormId(f.id))
  );

  const scaleWishPayload = (payload: ShenronWishPayload): ShenronWishPayload => {
    if (setPowerMult === 1 || payload.isOverflowStabilize || payload.removeGodhood || payload.removeImmortality) {
      return payload;
    }
    return {
      ...payload,
      basePLGain: payload.basePLGain ? Math.round(payload.basePLGain * setPowerMult) : undefined,
      strengthGain: payload.strengthGain ? Math.round(payload.strengthGain * setPowerMult) : undefined,
      kiGain: payload.kiGain ? Math.round(payload.kiGain * setPowerMult) : undefined,
      speedGain: payload.speedGain ? Math.round(payload.speedGain * setPowerMult) : undefined,
      enduranceGain: payload.enduranceGain ? Math.round(payload.enduranceGain * setPowerMult) : undefined,
      maxKiGain: payload.maxKiGain ? Math.round(payload.maxKiGain * setPowerMult) : undefined,
      maxStaminaGain: payload.maxStaminaGain ? Math.round(payload.maxStaminaGain * setPowerMult) : undefined,
      zeniGain: payload.zeniGain ? Math.round(payload.zeniGain * setPowerMult) : undefined,
      senzuGain: payload.senzuGain ? Math.round(payload.senzuGain * setPowerMult) : undefined,
      masteryAllGain: payload.masteryAllGain ? Math.round(payload.masteryAllGain * setPowerMult) : undefined,
    };
  };

  const isNaturalDeathLocked = Boolean(
    player.isDead &&
      player.deathCause === 'NATURAL' &&
      player.afterlifeEndsAt &&
      Date.now() < player.afterlifeEndsAt
  );

  const submitWish = (payload: ShenronWishPayload) => {
    const overflowBypassAllowed = Boolean(
      payload.isOverflowStabilize &&
        (overflowStatus.hasNumericalError ||
          (allSevenCollected && overflowStatus.isCriticalOverflow))
    );
    if (!canMakeWish && !overflowBypassAllowed) return;
    const beforeLine = preWishDialogues[selectedSet] ?? pickRandomDragonDialogue(selectedSet, 'beforeWish');
    if (payload.reviveFromAfterlife && isNaturalDeathLocked) {
      soundEngine.playClick();
      setLastShenronReply({
        setType: selectedSet,
        wishTitle: payload.wishTitle,
        beforeDialogue: beforeLine,
        afterDialogue: `Even ${dragonName} cannot overturn a natural death before its time.`,
        outcome:
          'Natural death cannot be bypassed by Dragon Balls. Your spirit can only be restored to life after the full 1-hour Afterlife countdown completes.',
      });
      return;
    }
    if (payload.requiresGodhoodDenied || payload.requiresLineageDenied) {
      soundEngine.playClick();
      setLastShenronReply({
        setType: selectedSet,
        wishTitle: payload.wishTitle,
        beforeDialogue: beforeLine,
        afterDialogue: payload.requiresLineageDenied
          ? `${dragonName} shakes its head: this bloodline's ceiling is Kaioken.`
          : `${dragonName} shakes its head: mortals cannot wield Divine Super Saiyan.`,
        outcome: payload.shenronResponse,
      });
      return;
    }
    const scaled = scaleWishPayload(payload);
    soundEngine.playTransform();
    const afterLine = pickRandomDragonDialogue(
      selectedSet,
      'afterWish',
      lastShenronReply?.setType === selectedSet ? lastShenronReply.afterDialogue : null
    );
    wishPendingRef.current = {
      setType: selectedSet,
      wishTitle: scaled.wishTitle,
      beforeDialogue: beforeLine,
      afterDialogue: afterLine,
      response: scaled.shenronResponse,
    };
    setLastShenronReply({
      setType: selectedSet,
      wishTitle: scaled.wishTitle,
      beforeDialogue: beforeLine,
      afterDialogue: afterLine,
      outcome: scaled.shenronResponse,
    });
    refreshPreWishDialogue(selectedSet);
    onGrantWish(scaled, selectedSet);
    setCustomWish('');
  };

  const handleCustomWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customWish.trim()) return;
    const interpreted = interpretCustomWish(customWish, player);
    const overflowBypassAllowed = Boolean(
      interpreted.isOverflowStabilize &&
        (overflowStatus.hasNumericalError ||
          (allSevenCollected && overflowStatus.isCriticalOverflow))
    );
    if (!canMakeWish && !overflowBypassAllowed) return;
    submitWish(interpreted);
  };

  const isAnimatingWish = shenronSequence !== null;
  const showBallsLit =
    isAnimatingWish &&
    shenronSequence.setType === selectedSet &&
    shenronSequence.phase !== 'DISAPPEARING';

  return (
    <div className={`relative space-y-6 ${isShaking ? 'animate-saiyan-shake' : ''}`}>
      {/* Screen Flash Overlay driven by transformFlashKey */}
      {isFlashing && (
        <div
          key={flashPulseKey}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] bg-gradient-to-b from-amber-200/80 via-emerald-300/60 to-amber-100/85 animate-shenron-flash"
        />
      )}

      {/* Header & Dragon Ball Altar */}
      <section className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-5">
        {/* Dragon Ball Set Switcher */}
        <div className="grid gap-2 sm:grid-cols-3">
          {(
            [
              {
                id: 'EARTH',
                title: 'Earth · Shenron',
                subtitle: earthStone
                  ? `Turned to Stone · ${earthStoneClock}`
                  : `${earthBalls.length}/7 · 1.0x Wishes · ${player.earthDragonBallUses ?? 0}/${EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE} Stone Limit`,
                activeBorder: earthStone
                  ? 'border-slate-500/80 bg-slate-800/50 text-slate-200'
                  : 'border-amber-400/80 bg-amber-500/15 text-amber-200',
              },
              {
                id: 'NAMEK',
                title: 'Namek · Porunga',
                subtitle: `${namekBalls.length}/7 · 2.5x Wish Power · No Stone Cooldown`,
                activeBorder: 'border-emerald-400/80 bg-emerald-500/15 text-emerald-200',
              },
              {
                id: 'SUPER',
                title: 'Super · Super Shenron',
                subtitle: `${superBalls.length}/7 · 6.0x Cosmic Wish Power · Planet-Sized`,
                activeBorder: 'border-purple-400/80 bg-purple-500/15 text-purple-200',
              },
            ] as const
          ).map((setItem) => (
            <button
              key={setItem.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedSet(setItem.id);
                refreshPreWishDialogue(setItem.id);
              }}
              className={`rounded-xl border p-3 text-left transition-colors ${
                selectedSet === setItem.id
                  ? setItem.activeBorder
                  : 'border-slate-800 bg-[#0B101B] text-slate-300 hover:border-slate-700 hover:text-white'
              }`}
            >
              <p className="font-display text-base tracking-wide">{setItem.title}</p>
              <p className="font-mono-tabular text-[11px] opacity-85 mt-0.5">{setItem.subtitle}</p>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl tracking-wide text-white">
              {selectedSet === 'SUPER'
                ? 'Super Dragon Balls & Super Shenron'
                : selectedSet === 'NAMEK'
                ? 'Namekian Dragon Balls & Porunga'
                : 'Earth Dragon Balls & Shenron Altar'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isSelectedSetStone ? (
                <span className="text-slate-300">
                  Turned to inert stone from overuse · Reactivates in{' '}
                  <span className="font-mono-tabular font-semibold text-amber-300">{earthStoneClock}</span>
                </span>
              ) : (
                <>
                  <span>Collected {collectedCount} / 7 {selectedSet === 'SUPER' ? 'Super' : selectedSet === 'NAMEK' ? 'Namekian' : 'Earth'} Dragon Balls</span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {selectedSet === 'EARTH'
                      ? 'Defeat Saga rivals or scan with the Dragon Radar to gather all 7'
                      : `${dragonName} amplifies Base PL, Attribute, Zeni & Senzu wishes by ${setPowerMult}x!`}
                  </span>
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            disabled={isSelectedSetStone || (!allSevenCollected && !canAffordRadar)}
            onClick={() => {
              soundEngine.playClick();
              if (isSelectedSetStone) return;
              if (allSevenCollected) {
                refreshPreWishDialogue(selectedSet);
                wishCircleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              } else {
                onRadarHunt(selectedSet);
              }
            }}
            className="flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
          >
            {isSelectedSetStone ? <Clock className="h-4 w-4" /> : <Radar className="h-4 w-4" />}
            {isSelectedSetStone
              ? `Stone Cooldown (${earthStoneClock})`
              : allSevenCollected
              ? `All 7 Collected — Summon ${dragonName}`
              : player.stamina < 30
              ? 'Need 30 Stamina to Scan'
              : `Scan ${selectedSet === 'SUPER' ? 'Cosmic' : selectedSet === 'NAMEK' ? 'Namek' : 'Earth'} Radar (30 Stamina)`}
          </button>
        </div>

        {onNavigateTab && (
          <QuickRouteBar
            title="Use Dragon Blessings In:"
            onNavigate={onNavigateTab}
            routes={[
              { tab: 'FORMS', label: 'Transformations' },
              { tab: 'DOJO', label: 'Training Dojo' },
              { tab: 'BATTLES', label: 'Saga Battles' },
              { tab: 'PLANETS', label: 'Galaxy Map' },
              { tab: 'MISSIONS', label: 'Daily Missions' },
            ]}
          />
        )}

        {/* Shenron Summoning & Departure Cinematic Theater */}
        {shenronSequence && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${getDragonLabel(shenronSequence.setType)} Summoning Sequence`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-shenron-stage-enter"
          >
            <div
              role="status"
              aria-live="polite"
              className={`relative w-full max-w-2xl overflow-hidden rounded-xl border bg-gradient-to-b p-6 shadow-2xl ${
                shenronSequence.setType === 'SUPER'
                  ? 'border-amber-400/70 from-[#0A0418] via-[#1B0C2E] to-[#0B101B]'
                  : 'border-emerald-400/70 from-[#030712] via-[#061C18] to-[#0B101B]'
              }`}
            >
              {/* Darkened Storm Sky & Atmospheric Glow */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  shenronSequence.phase === 'DISAPPEARING'
                    ? 'bg-[radial-gradient(circle_at_50%_38%,rgba(250,204,21,0.34)_0%,rgba(16,185,129,0.16)_42%,transparent_74%)]'
                    : shenronSequence.setType === 'SUPER'
                    ? 'bg-[radial-gradient(circle_at_50%_54%,rgba(250,204,21,0.32)_0%,rgba(168,85,247,0.22)_46%,transparent_76%)]'
                    : 'bg-[radial-gradient(circle_at_50%_56%,rgba(16,185,129,0.36)_0%,rgba(250,204,21,0.2)_42%,transparent_74%)]'
                }`}
              />

              {/* Storm Lightning Forks during Summon & Awakening */}
              {(shenronSequence.phase === 'SUMMONING' || shenronSequence.phase === 'APPEARING') && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 600 220"
                  className="pointer-events-none absolute inset-x-0 top-0 h-44 w-full animate-shenron-lightning"
                >
                  <polyline
                    points="85,0 112,48 92,56 126,118"
                    fill="none"
                    stroke={shenronSequence.setType === 'SUPER' ? '#FDE047' : '#6EE7B7'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points="515,0 486,44 506,54 470,115"
                    fill="none"
                    stroke="#FDE047"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points="220,0 236,34 222,42 246,84"
                    fill="none"
                    stroke="#A7F3D0"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.7"
                  />
                </svg>
              )}

              {/* Ascending Golden Summon / Departure Light Pillar */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute left-1/2 bottom-0 h-full w-48 -translate-x-1/2 blur-xl transition-opacity duration-500 ${
                  shenronSequence.setType === 'SUPER'
                    ? 'bg-gradient-to-t from-amber-300/45 via-purple-400/25 to-transparent'
                    : 'bg-gradient-to-t from-amber-400/45 via-emerald-400/25 to-transparent'
                } ${
                  shenronSequence.phase === 'DISAPPEARING'
                    ? 'opacity-30'
                    : 'animate-shenron-beam'
                }`}
              />

              {/* Shockwave Rings on Appear & Disappear */}
              {(shenronSequence.phase === 'APPEARING' || shenronSequence.phase === 'DISAPPEARING') && (
                <>
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 top-[44%] h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 animate-shockwave ${
                      shenronSequence.phase === 'DISAPPEARING'
                        ? 'border-amber-300/85'
                        : 'border-emerald-400/80'
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    style={{ animationDelay: '140ms' }}
                    className="pointer-events-none absolute left-1/2 top-[44%] h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-300/75 animate-shockwave"
                  />
                </>
              )}

              {/* Ascending Stardust Particles during Dragon Departure */}
              {shenronSequence.phase === 'DISAPPEARING' && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                  {DISSOLVE_PARTICLES.map((particle, idx) => (
                    <span
                      key={idx}
                      style={
                        {
                          left: particle.left,
                          top: particle.top,
                          animationDelay: particle.delay,
                          '--drift-x': particle.drift,
                        } as React.CSSProperties
                      }
                      className={`absolute rounded-full ${particle.size} ${
                        shenronSequence.setType === 'SUPER'
                          ? 'bg-amber-300 shadow-[0_0_12px_rgba(253,224,71,0.9)]'
                          : 'bg-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.9)]'
                      } animate-shenron-particle-rise`}
                    />
                  ))}
                </div>
              )}

              <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                <div className="flex w-full items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-emerald-300">
                    <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
                    <span>
                      {shenronSequence.phase === 'SUMMONING'
                        ? 'The Sky Turns Pitch Black...'
                        : shenronSequence.phase === 'APPEARING'
                        ? `${getDragonLabel(shenronSequence.setType)} Awakens!`
                        : shenronSequence.phase === 'GRANTING'
                        ? 'Your Wish Is Granted!'
                        : `${getDragonLabel(shenronSequence.setType)} Departs — Dragon Balls Scatter!`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      clearSequenceTimers();
                      setShenronSequence(null);
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    Skip
                  </button>
                </div>

                {/* Stage Visual: Orbital Summoning Ring -> Dragon Emergence -> Wish Grant -> Departure & Scatter */}
                <div className="relative flex min-h-[224px] w-full items-center justify-center">
                  {shenronSequence.phase === 'SUMMONING' ? (
                    <div className="relative flex h-52 w-52 items-center justify-center">
                      <div className="absolute inset-0 animate-shenron-orbit">
                        {[1, 2, 3, 4, 5, 6, 7].map((star, idx) => {
                          const angleRad = ((idx * 360) / 7 - 90) * (Math.PI / 180);
                          const x = Math.cos(angleRad) * 84;
                          const y = Math.sin(angleRad) * 84;
                          return (
                            <div
                              key={star}
                              style={{
                                transform: `translate(${x}px, ${y}px) scale(0.56)`,
                              }}
                              className="absolute left-1/2 top-1/2 -ml-8 -mt-8"
                            >
                              <DragonBallSvg stars={star} collected={true} setType={shenronSequence.setType} />
                            </div>
                          );
                        })}
                      </div>
                      <div className="z-10 flex flex-col items-center gap-1.5">
                        <p className="font-display text-xl tracking-wider text-amber-300 drop-shadow-[0_0_16px_rgba(251,191,36,0.75)]">
                          Arise, {getDragonLabel(shenronSequence.setType)}!
                        </p>
                        <p className="text-[11px] font-medium text-emerald-200/90">
                          Seven Spheres Resonating
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div
                        className={
                          shenronSequence.phase === 'DISAPPEARING'
                            ? 'animate-shenron-vanish'
                            : shenronSequence.phase === 'APPEARING'
                            ? 'animate-shenron-emerge'
                            : 'animate-aura-float'
                        }
                      >
                        <EternalDragonSvg
                          setType={shenronSequence.setType}
                          eyesFlare={shenronSequence.phase === 'GRANTING'}
                        />
                      </div>

                      {/* 7 Dragon Balls Launching Outward on Departure */}
                      {shenronSequence.phase === 'DISAPPEARING' && (
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          {[1, 2, 3, 4, 5, 6, 7].map((star, idx) => {
                            const vec = BALL_SCATTER_VECTORS[idx];
                            return (
                              <div
                                key={star}
                                style={
                                  {
                                    '--scatter-x': vec.x,
                                    '--scatter-y': vec.y,
                                    '--scatter-rot': vec.rot,
                                    animationDelay: vec.delay,
                                  } as React.CSSProperties
                                }
                                className="absolute animate-dragonball-scatter"
                              >
                                <div className="scale-50">
                                  <DragonBallSvg
                                    stars={star}
                                    collected={true}
                                    setType={shenronSequence.setType}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Wish Narration */}
                <div className="max-w-xl space-y-1.5">
                  <p className="font-display text-xl tracking-wide text-amber-300">
                    Wish: &ldquo;{shenronSequence.wishTitle}&rdquo;
                  </p>
                  <p className="text-xs italic font-medium text-emerald-300">
                    {shenronSequence.phase === 'SUMMONING' || shenronSequence.phase === 'APPEARING'
                      ? `${getDragonLabel(shenronSequence.setType)} Speaks: “${shenronSequence.beforeDialogue}”`
                      : `${getDragonLabel(shenronSequence.setType)} Declares: “${shenronSequence.afterDialogue}”`}
                  </p>
                  <p className="text-xs leading-relaxed text-emerald-100">
                    {shenronSequence.phase === 'SUMMONING' || shenronSequence.phase === 'APPEARING'
                      ? `Summoning the Eternal ${getDragonLabel(shenronSequence.setType)} to hear your wish...`
                      : shenronSequence.phase === 'DISAPPEARING'
                      ? shenronSequence.setType === 'EARTH' && earthStone
                        ? 'Farewell, warrior. Overused after 3 wishes, the seven Earth Dragon Balls turn to inert stone for 30 minutes as they scatter!'
                        : `Farewell, warrior. The seven ${
                            shenronSequence.setType === 'SUPER'
                              ? 'Super'
                              : shenronSequence.setType === 'NAMEK'
                              ? 'Namekian'
                              : 'Earth'
                          } Dragon Balls scatter across the cosmos!`
                      : shenronSequence.response}
                  </p>
                </div>

                {/* Sequence Phase Progress Strip */}
                <div className="w-full pt-2 border-t border-slate-800/80 space-y-2">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full w-full origin-left transition-transform duration-500 ${
                        shenronSequence.setType === 'SUPER' ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                      style={{
                        transform: `scaleX(${
                          shenronSequence.phase === 'SUMMONING'
                            ? 0.25
                            : shenronSequence.phase === 'APPEARING'
                            ? 0.55
                            : shenronSequence.phase === 'GRANTING'
                            ? 0.8
                            : 1
                        })`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                    <span className={shenronSequence.phase === 'SUMMONING' ? 'text-amber-300 font-semibold' : ''}>
                      1. Summoning
                    </span>
                    <span className={shenronSequence.phase === 'APPEARING' ? 'text-emerald-300 font-semibold' : ''}>
                      2. Awakening
                    </span>
                    <span className={shenronSequence.phase === 'GRANTING' ? 'text-amber-300 font-semibold' : ''}>
                      3. Wish Granted
                    </span>
                    <span className={shenronSequence.phase === 'DISAPPEARING' ? 'text-amber-300 font-semibold' : ''}>
                      4. Departure &amp; Scatter
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 7 Dragon Balls Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-3 rounded-xl border border-slate-800 bg-[#0B101B] p-4">
          {[1, 2, 3, 4, 5, 6, 7].map((starNum, idx) => {
            const hasBall = collectedSet.has(starNum) || showBallsLit;
            const scattering =
              shenronSequence?.phase === 'DISAPPEARING' && shenronSequence.setType === selectedSet;
            const vec = BALL_SCATTER_VECTORS[idx];
            return (
              <div
                key={starNum}
                style={
                  scattering
                    ? ({
                        '--scatter-x': vec.x,
                        '--scatter-y': vec.y,
                        '--scatter-rot': vec.rot,
                        animationDelay: vec.delay,
                      } as React.CSSProperties)
                    : undefined
                }
                className={`flex flex-col items-center justify-center gap-2 rounded-lg border p-2.5 text-center transition-all ${
                  scattering
                    ? 'border-amber-400/80 bg-amber-500/20 animate-dragonball-scatter'
                    : isSelectedSetStone && !showBallsLit
                    ? 'border-slate-700/80 bg-slate-900/80'
                    : hasBall
                    ? 'border-amber-500/50 bg-amber-500/10'
                    : 'border-slate-800/90 bg-slate-900/50'
                } ${showBallsLit ? 'shadow-[0_0_20px_rgba(245,158,11,0.45)]' : ''}`}
              >
                <DragonBallSvg
                  stars={starNum}
                  collected={hasBall}
                  setType={selectedSet}
                  isStone={isSelectedSetStone && !showBallsLit}
                />
                <div>
                  <p className="font-mono-tabular text-xs font-bold text-slate-100">
                    {starNum}-Star
                  </p>
                  <p
                    className={`text-[11px] font-semibold ${
                      scattering
                        ? 'text-amber-200'
                        : isSelectedSetStone && !showBallsLit
                        ? 'text-slate-400'
                        : hasBall
                        ? 'text-amber-300'
                        : 'text-slate-500'
                    }`}
                  >
                    {scattering ? 'SCATTERING' : isSelectedSetStone && !showBallsLit ? 'STONE' : hasBall ? 'FOUND' : 'MISSING'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Permanent Dragon Blessings */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div
            className={`rounded-lg border p-3.5 ${
              player.hasImmortality
                ? 'border-emerald-500/50 bg-emerald-500/10'
                : 'border-slate-800 bg-[#0B101B]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-white">
                <HeartPulse className="h-4 w-4 text-emerald-400" />
                Eternal Immortality
              </span>
              <span
                className={`font-mono-tabular text-xs font-semibold ${
                  player.hasImmortality ? 'text-emerald-300' : 'text-slate-500'
                }`}
              >
                {player.hasImmortality ? 'ACTIVE' : 'NOT WISHED'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Regenerates 8% Max HP every battle turn, grants +30% Max HP, and revives you once per battle at 50% HP &amp; Full Ki.
            </p>
          </div>

          <div
            className={`rounded-lg border p-3.5 ${
              player.hasGodhood
                ? 'border-sky-500/50 bg-sky-500/10'
                : 'border-slate-800 bg-[#0B101B]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-white">
                <Crown className="h-4 w-4 text-sky-400" />
                Divine Godhood
              </span>
              <span
                className={`font-mono-tabular text-xs font-semibold ${
                  player.hasGodhood ? 'text-sky-300' : 'text-slate-500'
                }`}
              >
                {player.hasGodhood ? 'ACTIVE' : 'NOT WISHED'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Multiplies Combat Power Level by 1.5x, awakens God/Blue forms, and adds +10% Dodge &amp; +20% Battle Damage.
            </p>
          </div>
        </div>

        {lastShenronReply && (
          <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-emerald-500/50 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
            <div className="flex items-start gap-2.5 flex-1 min-w-[220px]">
              <Sparkles className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-emerald-300">
                  {getDragonLabel(lastShenronReply.setType)} Speaks After Your Wish:
                </p>
                <p className="italic text-amber-200">&ldquo;{lastShenronReply.afterDialogue}&rdquo;</p>
                <p className="leading-relaxed">{lastShenronReply.outcome}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTransform();
                startShenronSequence({
                  setType: lastShenronReply.setType,
                  wishTitle: lastShenronReply.wishTitle,
                  beforeDialogue: lastShenronReply.beforeDialogue,
                  afterDialogue: lastShenronReply.afterDialogue,
                  response: lastShenronReply.outcome,
                });
              }}
              className="rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 transition-colors whitespace-nowrap shrink-0"
            >
              Replay Summon
            </button>
          </div>
        )}

        {overflowStatus.isHighPowerWarning && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/60 bg-amber-500/10 p-3.5 text-xs">
            <div className="flex items-start gap-2.5 max-w-2xl">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-amber-300">
                  {overflowStatus.hasNumericalError
                    ? 'Power Level Overflow Error Detected'
                    : 'Extreme Power Level Threshold Reached'}
                </p>
                <p className="text-slate-300 leading-relaxed">
                  {overflowStatus.hasNumericalError
                    ? 'Your Power Level overflowed JavaScript numeric bounds. Use Shenron’s Power Stabilization wish below to restore a clean number.'
                    : 'Your Base or Combat Power Level is high enough to risk numeric overflow in battles. You can wish on the Dragon Balls below to reduce or reset your Base Power Level.'}
                </p>
              </div>
            </div>
            {overflowStatus.hasNumericalError && (
              <button
                type="button"
                onClick={() =>
                  submitWish({
                    wishTitle: 'Emergency Power Overflow Stabilization',
                    shenronResponse:
                      'Shenron purges the numeric overflow and restores your Base Power Level to a clean, stable 1,000,000!',
                    setBasePL: 1_000_000,
                    isOverflowStabilize: true,
                  })
                }
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
              >
                Stabilize Now (1M PL)
              </button>
            )}
          </div>
        )}
      </section>

      {/* Dragon Summon & Wish Interface */}
      <section
        ref={wishCircleRef}
        className={`rounded-xl border p-5 space-y-5 ${
          canMakeWish
            ? selectedSet === 'SUPER'
              ? 'border-purple-500/70 bg-gradient-to-b from-[#1E1033] to-[#111827]'
              : 'border-emerald-500/70 bg-gradient-to-b from-[#0F241D] to-[#111827]'
            : 'border-slate-800 bg-[#111827]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className={`font-display text-2xl tracking-wide ${selectedSet === 'SUPER' ? 'text-purple-300' : 'text-emerald-300'}`}>
              {canMakeWish
                ? `${dragonName} Awakens — Speak Your Wish! (${setPowerMult}x Wish Strength)`
                : `${dragonName} Summoning Circle`}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isSelectedSetStone
                ? `Earth Dragon Balls are turned to stone for 30 minutes (${earthStoneClock} remaining). Switch to Namek or Super Dragon Balls in the meantime.`
                : canMakeWish
                ? `Choose a wish below or type any custom wish for ${dragonName}.`
                : `Gather ${7 - collectedCount} more ${selectedSet === 'SUPER' ? 'Super' : selectedSet === 'NAMEK' ? 'Namekian' : 'Earth'} Dragon Ball${7 - collectedCount === 1 ? '' : 's'} to summon ${dragonName}.`}
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-slate-300">
            Total Wishes: {player.wishesGrantedCount} · Porunga: {player.porungaWishesCount ?? 0} · Super: {player.superShenronWishesCount ?? 0}
          </span>
        </div>

        {/* Randomized Thematic Dialogue Before a Wish Is Granted */}
        {canMakeWish && (
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5 text-xs ${
              selectedSet === 'SUPER'
                ? 'border-purple-400/50 bg-purple-500/10 text-purple-100'
                : selectedSet === 'NAMEK'
                ? 'border-emerald-400/50 bg-emerald-500/10 text-emerald-100'
                : 'border-amber-400/50 bg-amber-500/10 text-amber-100'
            }`}
          >
            <div className="flex items-start gap-2.5 flex-1 min-w-[220px]">
              <Sparkles
                className={`h-4 w-4 shrink-0 mt-0.5 ${
                  selectedSet === 'SUPER'
                    ? 'text-purple-300'
                    : selectedSet === 'NAMEK'
                    ? 'text-emerald-300'
                    : 'text-amber-300'
                }`}
              />
              <div className="space-y-1">
                <p className="font-semibold">
                  {dragonName} Awaits Your Wish:
                </p>
                <p className="italic leading-relaxed">
                  &ldquo;{preWishDialogues[selectedSet]}&rdquo;
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                refreshPreWishDialogue(selectedSet);
              }}
              className="rounded-lg border border-slate-700 bg-slate-900/75 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Hear {dragonName}
            </button>
          </div>
        )}

        {/* Earth Dragon Ball Overuse & Stone Petrification Status (Earth Set Only) */}
        {selectedSet === 'EARTH' && (
          <div
            className={`rounded-lg border p-3.5 text-xs ${
              earthStone
                ? 'border-slate-600/80 bg-slate-900/85 text-slate-200'
                : (player.earthDragonBallUses ?? 0) >= 2
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
            }`}
          >
            <div className="flex items-center justify-between font-semibold">
              <span className="flex items-center gap-2">
                {earthStone && <Clock className="h-3.5 w-3.5 text-slate-300" />}
                {earthStone ? 'Earth Dragon Balls Petrified (Stone):' : 'Earth Dragon Balls Overuse Limit:'}
              </span>
              <span className="font-mono-tabular">
                {earthStone
                  ? `Reactivates in ${earthStoneClock}`
                  : `${player.earthDragonBallUses ?? 0} / ${EARTH_DRAGON_BALL_MAX_USES_BEFORE_STONE} Wishes`}
              </span>
            </div>
            <p className="mt-1 text-slate-300 leading-relaxed">
              {earthStone
                ? `Overuse turned the Earth Dragon Balls into inert stone for 30 minutes. They cannot be scanned, dropped, or used for wishes until ${earthStoneClock} elapses. Namekian & Super Dragon Balls remain fully active!`
                : (player.earthDragonBallUses ?? 0) >= 2
                ? 'Final wish before stone cooldown: granting your 3rd wish on the Earth Dragon Balls will turn them to stone for 30 minutes before reactivating.'
                : 'Overusing the Earth Dragon Balls (3 wishes) turns them to stone for 30 minutes before they reactivate. Namekian & Super Dragon Balls never turn to stone.'}
            </p>
          </div>
        )}

        {/* Speak Any Custom Wish */}
        <form onSubmit={handleCustomWishSubmit} className="space-y-2.5 rounded-lg border border-slate-800 bg-[#0B101B] p-4">
          <label htmlFor="custom-shenron-wish" className="block text-xs font-semibold text-amber-300">
            Speak Any Wish to {dragonName}
          </label>
          <p className="text-xs text-slate-400">
            Type anything—e.g. &ldquo;Grant me immortality&rdquo;, &ldquo;Make me a god&rdquo;, &ldquo;Reduce my power level by 90%&rdquo;, &ldquo;Reset my power level&rdquo;, or your own custom wish.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <input
              id="custom-shenron-wish"
              type="text"
              value={customWish}
              onChange={(e) => setCustomWish(e.target.value)}
              disabled={!canMakeWish && !canUsePowerReductionWish}
              placeholder={
                canMakeWish
                  ? `Speak your wish to ${dragonName}...`
                  : canUsePowerReductionWish
                  ? 'Type a power reduction wish (e.g. "Reduce my power level by 90%")...'
                  : 'Collect all 7 Dragon Balls to speak your wish...'
              }
              className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={(!canMakeWish && !canUsePowerReductionWish) || !customWish.trim()}
              className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              <Wand2 className="h-4 w-4" />
              Grant Custom Wish
            </button>
          </div>
        </form>

        {/* Wish Category Filter */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0B101B] p-1.5 w-fit">
          {(
            [
              { id: 'ALL', label: 'All Wishes' },
              { id: 'FORMS', label: showKaiokenCapSsj1Wish ? 'Forms & SSJ1' : 'Forms & Mastery' },
              { id: 'POWER', label: 'Power & Stats' },
              { id: 'BLESSINGS', label: 'Godhood & Immortality' },
              { id: 'UTILITY', label: 'Youth, Stabilize & Revive' },
            ] as Array<{ id: WishCategoryFilter; label: string }>
          ).map((cat) => {
            const active = wishCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setWishCategory(cat.id);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Preset Iconic Wishes */}
        <div className="grid gap-3 md:grid-cols-2">
          {(wishCategory === 'ALL' || wishCategory === 'FORMS') &&
            showKaiokenCapSsj1Wish &&
            kaiokenCappedSsj1Form && (
            <article className="flex flex-col justify-between rounded-lg border border-amber-500/50 bg-amber-950/20 p-4 space-y-3 md:col-span-2">
              <div>
                <h4 className="flex items-center gap-2 font-display text-lg text-amber-300">
                  <Sparkles className="h-4 w-4" />
                  Unlock Super Saiyan (SSJ1) — Bloodline Wish
                </h4>
                <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                  Your Kaioken-capped {getRaceById(player.raceId).shortName} bloodline cannot awaken Super Saiyan through training alone. Wish on the Dragon Balls to unlock{' '}
                  <strong className="text-amber-300">{kaiokenCappedSsj1Form.name} ({formatFormMultiplier(kaiokenCappedSsj1Form.multiplier)})</strong>,{' '}
                  plus +80 Form Mastery XP and +{formatPowerNumber(Math.max(80000, Math.round(safeBasePL * 0.3)))} Base PL. (SSJ1 is your absolute limit — SSJ2 and higher remain sealed.)
                </p>
              </div>
              <button
                type="button"
                disabled={!canMakeWish}
                onClick={() =>
                  submitWish({
                    wishTitle: `Unlock ${kaiokenCappedSsj1Form.name} (SSJ1)`,
                    shenronResponse:
                      `By divine miracle, ${dragonName} bypasses your Kaioken ceiling and unlocks ${kaiokenCappedSsj1Form.name}! Higher Super Saiyan forms (SSJ2+) remain beyond this bloodline.`,
                    unlockFormIds: [kaiokenCappedSsj1Form.id],
                    masteryAllGain: 80,
                    basePLGain: Math.max(80000, Math.round(safeBasePL * 0.3)),
                  })
                }
                className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                Wish to Unlock SSJ1
              </button>
            </article>
          )}

          {(wishCategory === 'ALL' || wishCategory === 'BLESSINGS') && (
          <article className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
            <div>
              <h4 className="flex items-center gap-2 font-display text-lg text-emerald-300">
                <HeartPulse className="h-4 w-4" />
                Wish for Eternal Immortality
              </h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                {player.hasImmortality
                  ? 'Deepen your immortal vitality: +100 Endurance and +35% Base Power Level.'
                  : 'Never stay down in battle: gain 8% HP regeneration every turn, +30% Max HP, +50 Endurance, and 1 automatic revival per battle.'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                disabled={!canMakeWish}
                onClick={() =>
                  submitWish({
                    wishTitle: 'Eternal Immortality',
                    shenronResponse: player.hasImmortality
                      ? 'Your immortal essence intensifies! Endurance and Base Power surge higher.'
                      : 'It is done! You now possess Eternal Immortality—regenerating each turn and rising again from defeat.',
                    grantImmortality: true,
                    enduranceGain: player.hasImmortality ? 100 : 50,
                    basePLGain: player.hasImmortality
                      ? Math.max(120000, Math.round(safeBasePL * 0.35))
                      : 25000,
                  })
                }
                className="flex-1 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                {player.hasImmortality ? 'Reinforce Immortality' : 'Wish for Immortality'}
              </button>
              {player.hasImmortality && (
                <button
                  type="button"
                  disabled={!canMakeWish}
                  onClick={() =>
                    submitWish({
                      wishTitle: 'Remove Eternal Immortality',
                      shenronResponse:
                        'It is done. Eternal Immortality fades from your body—you stand once more as a mortal warrior.',
                      removeImmortality: true,
                    })
                  }
                  className="rounded-lg border border-rose-500/50 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25 disabled:opacity-45 transition-colors whitespace-nowrap"
                >
                  Remove Immortality
                </button>
              )}
            </div>
          </article>
          )}

          {(wishCategory === 'ALL' || wishCategory === 'BLESSINGS') && (
          <article className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
            <div>
              <h4 className="flex items-center gap-2 font-display text-lg text-sky-300">
                <Crown className="h-4 w-4" />
                Wish for True Godhood
              </h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                {player.hasGodhood
                  ? 'Elevate your divine aura further: +120 All Stats and +40% Base Power Level.'
                  : `Ascend beyond mortals: permanently gain 1.5x Combat Power, unlock ${godTierNames}, +100 All Stats, +10% Dodge, and +20% Damage.`}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                disabled={!canMakeWish}
                onClick={() =>
                  submitWish({
                    wishTitle: 'Ascend to Godhood',
                    shenronResponse:
                      'Your mortal shackles shatter! Divine Godhood courses through your aura—1.5x Power and God transformations awakened!',
                    grantGodhood: true,
                    unlockFormIds: godTierForms,
                    strengthGain: player.hasGodhood ? 120 : 100,
                    kiGain: player.hasGodhood ? 120 : 100,
                    speedGain: player.hasGodhood ? 120 : 100,
                    enduranceGain: player.hasGodhood ? 120 : 100,
                    maxKiGain: 150,
                    basePLGain: Math.max(150000, Math.round(safeBasePL * 0.4)),
                  })
                }
                className="flex-1 rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                {player.hasGodhood ? 'Deepen Divine Power' : 'Wish for Godhood'}
              </button>
              {player.hasGodhood && (
                <button
                  type="button"
                  disabled={!canMakeWish}
                  onClick={() =>
                    submitWish({
                      wishTitle: 'Remove Divine Godhood',
                      shenronResponse:
                        'Your wish is granted. Divine Godhood leaves your aura—you return to mortal limits without the 1.5x godhood boost.',
                      removeGodhood: true,
                    })
                  }
                  className="rounded-lg border border-rose-500/50 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25 disabled:opacity-45 transition-colors whitespace-nowrap"
                >
                  Remove Godhood
                </button>
              )}
            </div>
          </article>
          )}

          {(wishCategory === 'ALL' || wishCategory === 'POWER') && (
          <article className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
            <div>
              <h4 className="flex items-center gap-2 font-display text-lg text-amber-300">
                <Zap className="h-4 w-4" />
                Unleash Limitless Power
              </h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Surge your Base Power Level by +{formatPowerNumber(Math.max(150000, Math.round(safeBasePL * 0.5)))} and gain +75 Strength, Ki, Speed, and Endurance.
              </p>
            </div>
            <button
              type="button"
              disabled={!canMakeWish}
              onClick={() =>
                submitWish({
                  wishTitle: 'Limitless Power Surge',
                  shenronResponse:
                    `Unrivaled ${getRaceById(player.raceId).shortName} power erupts across the sky! Your Base Power Level and core attributes leap forward.`,
                  basePLGain: Math.max(150000, Math.round(safeBasePL * 0.5)),
                  strengthGain: 75,
                  kiGain: 75,
                  speedGain: 75,
                  enduranceGain: 75,
                })
              }
              className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              Wish for Power
            </button>
          </article>
          )}

          {(wishCategory === 'ALL' || wishCategory === 'FORMS') && (
          <article className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
            <div>
              <h4 className="flex items-center gap-2 font-display text-lg text-purple-300">
                <Star className="h-4 w-4" />
                {nextLockedForm
                  ? `Awaken ${nextLockedForm.name}`
                  : 'Mountain of Zeni & Mastery'}
              </h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                {nextLockedForm
                  ? `Bypass all training and boss barriers to immediately unlock ${nextLockedForm.name} (${formatFormMultiplier(nextLockedForm.multiplier)})!`
                  : 'All forms unlocked! Gain +150 Mastery XP across all transformations, +300,000 Zeni, and +10 Senzu Beans.'}
              </p>
            </div>
            <button
              type="button"
              disabled={!canMakeWish}
              onClick={() =>
                nextLockedForm
                  ? submitWish({
                      wishTitle: `Awaken ${nextLockedForm.name}`,
                      shenronResponse: `Your latent potential explodes—${nextLockedForm.name} is unlocked immediately!`,
                      unlockFormIds: [nextLockedForm.id],
                      masteryAllGain: 60,
                    })
                  : submitWish({
                      wishTitle: 'Zeni Fortune & Mastery',
                      shenronResponse:
                        `Golden Zeni, Senzu Beans, and complete ${getRaceById(player.raceId).shortName} form mastery descend upon you!`,
                      masteryAllGain: 150,
                      zeniGain: 300000,
                      senzuGain: 10,
                    })
              }
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-700 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              {nextLockedForm ? `Unlock ${nextLockedForm.shortName}` : 'Wish for Fortune & Mastery'}
            </button>
          </article>
          )}

          {/* Additional Wish Types */}
          {(wishCategory === 'ALL' || wishCategory === 'POWER') && (
          <article className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
            <div>
              <h4 className="flex items-center gap-2 font-display text-lg text-cyan-300">
                <Sparkles className="h-4 w-4" />
                Ultimate Attribute &amp; Vessel Surge
              </h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Expand Stamina (+{Math.round(45 * setPowerMult)}), Max Ki (+{Math.round(140 * setPowerMult)}), and gain +{Math.round(115 * setPowerMult)} Strength, Ki Control, Speed, and Endurance.
              </p>
            </div>
            <button
              type="button"
              disabled={!canMakeWish}
              onClick={() =>
                submitWish({
                  wishTitle: `${dragonName}: Attribute & Vessel Surge`,
                  shenronResponse:
                    `${dragonName} expands your Stamina, Ki vessel, and core combat attributes to transcendent heights!`,
                  strengthGain: 115,
                  kiGain: 115,
                  speedGain: 115,
                  enduranceGain: 115,
                  maxKiGain: 140,
                  maxStaminaGain: 45,
                })
              }
              className="w-full rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              Wish for Vessel &amp; Stats
            </button>
          </article>
          )}

          {(wishCategory === 'ALL' || wishCategory === 'POWER') && (
          <article className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
            <div>
              <h4 className="flex items-center gap-2 font-display text-lg text-lime-300">
                <Crown className="h-4 w-4" />
                Grand Vault of Zeni &amp; Senzu
              </h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Summon +{Math.round(450000 * setPowerMult).toLocaleString()} Zeni and +{Math.round(14 * setPowerMult)} Senzu Beans plus +80 Form Mastery XP across unlocked forms.
              </p>
            </div>
            <button
              type="button"
              disabled={!canMakeWish}
              onClick={() =>
                submitWish({
                  wishTitle: `${dragonName}: Grand Wealth & Senzu Vault`,
                  shenronResponse:
                    `Mountains of Zeni and sacred Korin Senzu Beans materialize before you at ${dragonName}'s command!`,
                  zeniGain: 450000,
                  senzuGain: 14,
                  masteryAllGain: 80,
                })
              }
              className="w-full rounded-lg bg-lime-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-lime-400 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              Wish for Wealth &amp; Senzu
            </button>
          </article>
          )}

          {(wishCategory === 'ALL' || wishCategory === 'FORMS') && (
          <article className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
            <div>
              <h4 className="flex items-center gap-2 font-display text-lg text-orange-300">
                <Zap className="h-4 w-4" />
                {nextLockedGravity
                  ? `Unlock ${nextLockedGravity.name}`
                  : 'Kaioken Peak & Mastery'}
              </h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                {nextLockedGravity
                  ? `Immediately unlock & calibrate the ${nextLockedGravity.name} (${nextLockedGravity.multiplier}x) gravity chamber for explosive training!`
                  : 'All chambers unlocked! Master x100 Kaioken control, +160 Mastery XP, and +35% Base Power.'}
              </p>
            </div>
            <button
              type="button"
              disabled={!canMakeWish}
              onClick={() =>
                nextLockedGravity
                  ? submitWish({
                      wishTitle: `Unlock ${nextLockedGravity.name}`,
                      shenronResponse:
                        `${dragonName} warps space to unlock ${nextLockedGravity.name} (${nextLockedGravity.multiplier}x Gravity)!`,
                      unlockGravityId: nextLockedGravity.id,
                      basePLGain: Math.max(85000, Math.round(safeBasePL * 0.25)),
                    })
                  : submitWish({
                      wishTitle: 'Peak Kaioken & Form Mastery',
                      shenronResponse:
                        `${dragonName} tunes your spirit for peak x100 Kaioken and surges Base Power & Mastery!`,
                      kaiokenMultiplier: 100,
                      masteryAllGain: 160,
                      basePLGain: Math.max(140000, Math.round(safeBasePL * 0.35)),
                    })
              }
              className="w-full rounded-lg bg-orange-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-orange-400 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              {nextLockedGravity ? 'Unlock Next Gravity Chamber' : 'Perfect Kaioken & Mastery'}
            </button>
          </article>
          )}

          {(wishCategory === 'ALL' || wishCategory === 'UTILITY') && (
          <article className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B101B] p-4 space-y-3">
            <div>
              <h4 className="flex items-center gap-2 font-display text-lg text-pink-300">
                <HeartPulse className="h-4 w-4" />
                Youth Restoration (Prime Age 18)
              </h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Restore your warrior body to prime Age 18, gain +{Math.round(80 * setPowerMult)} Endurance &amp; Speed, and revitalize your Stamina.
              </p>
            </div>
            <button
              type="button"
              disabled={!canMakeWish}
              onClick={() =>
                submitWish({
                  wishTitle: 'Eternal Youth Restoration (18 yrs)',
                  shenronResponse:
                    `${dragonName} turns back time upon your body—you stand in peak Age 18 prime with renewed vigor!`,
                  setAgeYears: 18,
                  enduranceGain: 80,
                  speedGain: 80,
                })
              }
              className="w-full rounded-lg border border-pink-500/50 bg-pink-500/20 px-4 py-2.5 text-xs font-bold text-pink-200 hover:bg-pink-500/30 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              Restore Youth (Age 18)
            </button>
          </article>
          )}
        </div>

        {/* Reduce / Stabilize Power Level Wish Card */}
        {(wishCategory === 'ALL' || wishCategory === 'UTILITY') && (
        <div
          className={`rounded-lg border p-4 space-y-3 ${
            overflowStatus.isHighPowerWarning
              ? 'border-amber-500/60 bg-amber-950/20'
              : 'border-slate-800 bg-[#0B101B]'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="flex items-center gap-2 font-display text-lg text-sky-300">
                <ArrowDownCircle className="h-4 w-4 text-sky-400" />
                Reduce or Stabilize Power Level
              </h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                If your Power Level climbs so high that battle math or numbers begin causing errors, wish on the Dragon Balls to compress or reset your Base Power Level back to a safe range (minimum 1,500).
              </p>
            </div>
            <div className="text-right font-mono-tabular text-xs shrink-0">
              <p className="text-slate-400">
                Base PL:{' '}
                <strong className={overflowStatus.hasNumericalError ? 'text-rose-300' : 'text-white'}>
                  {formatPowerNumber(player.basePowerLevel)}
                </strong>
              </p>
              <p className="text-slate-400">
                Max Combat PL:{' '}
                <strong className={overflowStatus.hasNumericalError ? 'text-rose-300' : 'text-amber-300'}>
                  {formatPowerNumber(overflowStatus.rawEffectivePL)}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!canUsePowerReductionWish}
              onClick={() =>
                submitWish({
                  wishTitle: 'Reduce Base Power Level (-50%)',
                  shenronResponse:
                    'It is done! Shenron seals half of your Base Power Level so your numbers stay balanced.',
                  reduceBasePLFraction: 0.5,
                  isOverflowStabilize: true,
                })
              }
              className="rounded-lg border border-sky-500/45 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              Reduce -50%
            </button>
            <button
              type="button"
              disabled={!canUsePowerReductionWish}
              onClick={() =>
                submitWish({
                  wishTitle: 'Reduce Base Power Level (-90%)',
                  shenronResponse:
                    'Your wish is granted! Shenron compresses your Base Power Level by 90% to keep combat numbers crisp.',
                  reduceBasePLFraction: 0.1,
                  isOverflowStabilize: true,
                })
              }
              className="rounded-lg border border-sky-500/45 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              Reduce -90%
            </button>
            <button
              type="button"
              disabled={!canUsePowerReductionWish}
              onClick={() =>
                submitWish({
                  wishTitle: 'Compress Base Power Level (-99%)',
                  shenronResponse:
                    'So be it! Shenron seals 99% of your Base Power Level, leaving a clean, error-free foundation.',
                  reduceBasePLFraction: 0.01,
                  isOverflowStabilize: true,
                })
              }
              className="rounded-lg border border-sky-500/45 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              Reduce -99%
            </button>
            <button
              type="button"
              disabled={!canUsePowerReductionWish}
              onClick={() =>
                submitWish({
                  wishTitle: 'Stabilize Base Power at 1,000,000',
                  shenronResponse:
                    'Your wish is granted! Shenron stabilizes your Base Power Level cleanly at 1,000,000.',
                  setBasePL: 1_000_000,
                  isOverflowStabilize: true,
                })
              }
              className="rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              Set to 1M PL
            </button>
            <button
              type="button"
              disabled={!canUsePowerReductionWish}
              onClick={() =>
                submitWish({
                  wishTitle: 'Reset Base Power to 1,500',
                  shenronResponse:
                    'It is done! Shenron resets your Base Power Level back to a fresh 1,500 while preserving your training history and unlocks.',
                  setBasePL: 1500,
                  isOverflowStabilize: true,
                })
              }
              className="rounded-lg border border-amber-500/50 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              Reset to 1,500 PL
            </button>
          </div>
        </div>
        )}

        {player.isDead && (
          <div className="rounded-lg border border-amber-500/45 bg-amber-950/25 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-base text-amber-300">
                Wish to Revive From the Afterlife
              </p>
              <p className="text-xs text-slate-300">
                {isNaturalDeathLocked
                  ? 'You passed away from natural causes—Dragon Balls cannot bypass this. Your spirit can only be restored to life after the 1-hour Afterlife timer finishes.'
                  : player.raceId === 'saiyan'
                  ? `Summon ${dragonName} with all 7 Dragon Balls to return to Earth immediately with a +10% Base Power Zenkai boost.`
                  : `Summon ${dragonName} with all 7 Dragon Balls to return to Earth immediately and bypass the Afterlife countdown.`}
              </p>
            </div>
            <button
              type="button"
              disabled={!canMakeWish || isNaturalDeathLocked}
              onClick={() => {
                const isSaiyan = player.raceId === 'saiyan';
                submitWish({
                  wishTitle: 'Revive From the Afterlife',
                  shenronResponse: isSaiyan
                    ? 'It is done! Your spirit returns to the living world immediately—your Saiyan Zenkai surges Base Power by +10%!'
                    : 'It is done! Your spirit returns to the living world immediately.',
                  reviveFromAfterlife: true,
                  basePLGain: isSaiyan
                    ? Math.max(15000, Math.round(safeBasePL * 0.1))
                    : 0,
                });
              }}
              className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              {isNaturalDeathLocked ? 'Locked for 1h' : 'Revive Immediately'}
            </button>
          </div>
        )}

        {(player.hasImmortality || player.hasGodhood) && (
          <div className="rounded-lg border border-rose-500/35 bg-rose-950/20 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-base text-rose-300">
                Renounce Dragon Blessings
              </p>
              <p className="text-xs text-slate-300">
                Use all 7 Dragon Balls to strip away active Godhood or Immortality if you want a pure mortal challenge.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {player.hasImmortality && (
                <button
                  type="button"
                  disabled={!canMakeWish}
                  onClick={() =>
                    submitWish({
                      wishTitle: 'Remove Eternal Immortality',
                      shenronResponse:
                        'It is done. Eternal Immortality fades from your body—you stand once more as a mortal warrior.',
                      removeImmortality: true,
                    })
                  }
                  className="rounded-lg border border-rose-500/50 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 disabled:opacity-45 transition-colors whitespace-nowrap"
                >
                  Remove Immortality
                </button>
              )}
              {player.hasGodhood && (
                <button
                  type="button"
                  disabled={!canMakeWish}
                  onClick={() =>
                    submitWish({
                      wishTitle: 'Remove Divine Godhood',
                      shenronResponse:
                        'Your wish is granted. Divine Godhood leaves your aura—you return to mortal limits without the 1.5x godhood boost.',
                      removeGodhood: true,
                    })
                  }
                  className="rounded-lg border border-rose-500/50 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 disabled:opacity-45 transition-colors whitespace-nowrap"
                >
                  Remove Godhood
                </button>
              )}
              {player.hasImmortality && player.hasGodhood && (
                <button
                  type="button"
                  disabled={!canMakeWish}
                  onClick={() =>
                    submitWish({
                      wishTitle: 'Remove Immortality & Godhood',
                      shenronResponse:
                        `So be it! Both Eternal Immortality and Divine Godhood have been removed—you fight as a pure mortal ${getRaceById(player.raceId).shortName} once more.`,
                      removeImmortality: true,
                      removeGodhood: true,
                    })
                  }
                  className="rounded-lg border border-rose-500/60 bg-rose-500/25 px-4 py-2 text-xs font-bold text-rose-100 hover:bg-rose-500/35 disabled:opacity-45 transition-colors whitespace-nowrap"
                >
                  Remove Both
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Wish History */}
      <section
        aria-labelledby="wish-history-heading"
        className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3
              id="wish-history-heading"
              className="flex items-center gap-2 font-display text-xl tracking-wide text-white"
            >
              <History className="h-4 w-4 text-emerald-400" />
              Wish History
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Chronicle of wishes granted by the Eternal Dragons and when they were fulfilled.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-tabular text-xs font-semibold text-slate-300">
              Total Granted: {player.wishesGrantedCount}
            </span>
            {(player.wishHistory ?? []).length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllHistory((v) => !v)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                {showAllHistory ? 'Show Recent 6' : `View All (${(player.wishHistory ?? []).length})`}
              </button>
            )}
          </div>
        </div>

        {(player.wishHistory ?? []).length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-[#0B101B] p-4 text-xs text-slate-400">
            No wishes have been recorded yet. Collect all 7 Dragon Balls to summon an Eternal Dragon and record your first wish.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#0B101B]">
            {(showAllHistory ? (player.wishHistory ?? []) : (player.wishHistory ?? []).slice(0, 6)).map(
              (rawEntry: WishHistoryEntry | string, idx: number) => {
                const entry: WishHistoryEntry =
                  typeof rawEntry === 'string'
                    ? { wishTitle: rawEntry, grantedAt: '' }
                    : rawEntry;
                const wishNumber = Math.max(1, player.wishesGrantedCount - idx);
                return (
                  <div
                    key={`${wishNumber}-${entry.wishTitle}-${entry.grantedAt}`}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 px-4 py-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {entry.wishTitle}
                      </p>
                      {entry.outcomeSummary && (
                        <p className="text-xs text-slate-400 line-clamp-1">
                          {entry.outcomeSummary}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 font-mono-tabular text-xs text-slate-400 shrink-0">
                      <span className="text-emerald-400 font-semibold">#{wishNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getDragonLabel(entry.dragonType)}</span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={entry.grantedAt || undefined}>
                        {formatWishDate(entry.grantedAt)}
                      </time>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </section>
    </div>
  );
};
