import React from 'react';
import {
  clampHeightCm,
  clampWeightLbs,
  formatHeightDisplay,
  formatWeightDisplay,
  getBodyTypeMeta,
  getOutfitPantsColor,
  getOutfitStyleMeta,
} from '../data/characterCreationData';
import { getRaceById } from '../data/gameData';
import {
  WarriorAlignment,
  WarriorBodyType,
  WarriorGender,
  WarriorRaceId,
} from '../types/game';

interface WarriorAppearancePreviewProps {
  displayName: string;
  gender: WarriorGender;
  ageYears: number;
  bodyType: WarriorBodyType;
  heightCm: number;
  weightLbs: number;
  hairColor: string;
  eyeColor: string;
  outfitStyle?: string;
  outfitPrimaryColor?: string;
  outfitSecondaryColor?: string;
  wristbandStyle?: string;
  wristbandColor?: string;
  bootStyle?: string;
  bootColor?: string;
  saiyanArmorStyle?: string;
  saiyanArmorColor?: string;
  scouterStyle?: string;
  scouterColor?: string;
  raceId: WarriorRaceId;
  alignment: WarriorAlignment;
  compact?: boolean;
}

function getSkinPalette(raceId: WarriorRaceId): { skin: string; shade: string } {
  switch (raceId) {
    case 'namekian':
      return { skin: '#4ADE80', shade: '#16A34A' };
    case 'frieza':
      return { skin: '#F1F5F9', shade: '#CBD5E1' };
    case 'majin':
      return { skin: '#F472B6', shade: '#DB2777' };
    case 'god_of_destruction':
      return { skin: '#A78BFA', shade: '#7C3AED' };
    default:
      return { skin: '#F3C69F', shade: '#D99B6C' };
  }
}

function getOutfitPalette(
  raceId: WarriorRaceId,
  alignment: WarriorAlignment,
  outfitPrimary?: string,
  outfitSecondary?: string
): { primary: string; trim: string; belt: string } {
  const fallback = (() => {
    if (raceId === 'god_of_destruction') {
      return { primary: '#1E1B4B', trim: '#FACC15', belt: '#38BDF8' };
    }
    if (raceId === 'frieza') {
      return { primary: '#E2E8F0', trim: '#7E22CE', belt: '#475569' };
    }
    if (raceId === 'majin') {
      return { primary: '#F8FAFC', trim: '#FACC15', belt: '#1E293B' };
    }
    if (alignment === 'EVIL') {
      return { primary: '#1E293B', trim: '#E11D48', belt: '#F59E0B' };
    }
    if (raceId === 'android') {
      return { primary: '#0F172A', trim: '#38BDF8', belt: '#94A3B8' };
    }
    if (raceId === 'namekian') {
      return { primary: '#4C1D95', trim: '#E2E8F0', belt: '#DC2626' };
    }
    return { primary: '#EA580C', trim: '#1D4ED8', belt: '#1D4ED8' };
  })();

  return {
    primary: outfitPrimary || fallback.primary,
    trim: outfitSecondary || fallback.trim,
    belt: fallback.belt,
  };
}

export const WarriorAppearancePreview: React.FC<WarriorAppearancePreviewProps> = ({
  displayName,
  gender,
  ageYears,
  bodyType,
  heightCm,
  weightLbs,
  hairColor,
  eyeColor,
  outfitStyle = 'turtle_gi',
  outfitPrimaryColor,
  outfitSecondaryColor,
  wristbandStyle = 'turtle_bands',
  wristbandColor = '#2563EB',
  bootStyle = 'martial_boots',
  bootColor = '#1E293B',
  saiyanArmorStyle = 'none',
  saiyanArmorColor = '#F8FAFC',
  scouterStyle = 'none',
  scouterColor = '#EF4444',
  raceId,
  alignment,
  compact = false,
}) => {
  const race = getRaceById(raceId);
  const bodyMeta = getBodyTypeMeta(bodyType);
  const outfitMeta = getOutfitStyleMeta(outfitStyle);
  const clampedHeight = clampHeightCm(heightCm);
  const clampedWeight = clampWeightLbs(weightLbs);

  const skinPalette = getSkinPalette(raceId);
  const outfit = getOutfitPalette(raceId, alignment, outfitPrimaryColor, outfitSecondaryColor);
  const pantsColor = getOutfitPantsColor(outfitStyle, outfit.primary);
  const auraHex = alignment === 'EVIL' ? '#FB7185' : '#FBBF24';

  const bodyBulkFactor =
    bodyType === 'BULKY' ? 1.28 : bodyType === 'MEDIUM' ? 1.04 : 0.86;
  const weightBulkDelta = ((clampedWeight - 165) / 315) * 0.16;
  const widthScale =
    Math.max(0.78, Math.min(1.42, bodyBulkFactor + weightBulkDelta)) *
    (gender === 'FEMALE' ? 0.88 : 1);
  const heightScale = Math.max(0.82, Math.min(1.16, 0.86 + ((clampedHeight - 130) / 120) * 0.28));

  const shoulderHalf = Math.round(34 * widthScale);
  const waistHalf = Math.round((gender === 'FEMALE' ? 16 : 22) * widthScale);
  const hipHalf = Math.round((gender === 'FEMALE' ? 24 : 23) * widthScale);
  const armWidth = Math.round(11 * widthScale);
  const legWidth = Math.round(14 * widthScale);

  const isHumanoidHairRace =
    raceId === 'saiyan' ||
    raceId === 'half_saiyan' ||
    raceId === 'human' ||
    raceId === 'android';

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#070B14] overflow-hidden">
      <div
        className={`relative flex items-center justify-center bg-gradient-to-b from-slate-900/90 via-[#080E1B] to-[#060911] ${
          compact ? 'h-48 sm:h-56' : 'h-60 sm:h-[290px] lg:h-[330px]'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 54%, ${auraHex}24 0%, transparent 62%)`,
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-5 bottom-6 flex flex-col justify-between text-[10px] font-mono tabular-nums text-slate-500"
        >
          <span>8&apos;0&quot;</span>
          <span>6&apos;6&quot;</span>
          <span>5&apos;9&quot;</span>
          <span>4&apos;6&quot;</span>
        </div>

        <svg
          viewBox="0 0 260 320"
          role="img"
          aria-label={`Live preview of ${displayName}`}
          className="relative z-10 h-full w-full max-w-[260px]"
        >
          <ellipse
            cx="130"
            cy="294"
            rx={Math.round(48 * widthScale)}
            ry="10"
            fill="rgba(2, 6, 23, 0.78)"
          />

          <path
            d={`M 130 22 C ${130 - shoulderHalf - 34} 90, ${130 - shoulderHalf - 40} 210, ${130 - hipHalf - 28} 290 L ${130 + hipHalf + 28} 290 C ${130 + shoulderHalf + 40} 210, ${130 + shoulderHalf + 34} 90, 130 22 Z`}
            fill={auraHex}
            fillOpacity="0.1"
            stroke={auraHex}
            strokeOpacity="0.32"
            strokeWidth="1.5"
          />

          <g
            transform={`translate(130, 292) scale(${1}, ${heightScale}) translate(-130, -292)`}
          >
            {raceId === 'saiyan' && (
              <path
                d={`M ${130 + hipHalf - 4} 188 C ${130 + hipHalf + 36} 186, ${130 + hipHalf + 42} 150, ${130 + hipHalf + 22} 138`}
                fill="none"
                stroke={hairColor}
                strokeWidth="7"
                strokeLinecap="round"
              />
            )}

            {(outfitStyle === 'dbz_saiyaman' || outfitStyle === 'dbz_piccolo_cape') &&
              (!saiyanArmorStyle || saiyanArmorStyle === 'none') && (
                <path
                  d={`M ${130 - shoulderHalf + 2} 106 L ${130 - shoulderHalf - 18} 252 Q 130 264 ${130 + shoulderHalf + 18} 252 L ${130 + shoulderHalf - 2} 106 Z`}
                  fill={outfitStyle === 'dbz_saiyaman' ? '#DC2626' : '#F8FAFC'}
                  stroke="#0F172A"
                  strokeWidth="1.6"
                />
              )}

            {/* Legs */}
            <rect
              x={130 - hipHalf + 2}
              y="192"
              width={legWidth}
              height="68"
              rx="6"
              fill={pantsColor}
              stroke="#0F172A"
              strokeWidth="1.5"
            />
            <rect
              x={130 + hipHalf - legWidth - 2}
              y="192"
              width={legWidth}
              height="68"
              rx="6"
              fill={pantsColor}
              stroke="#0F172A"
              strokeWidth="1.5"
            />

            {/* Boots */}
            {bootStyle && bootStyle !== 'none' ? (
              <>
                <rect
                  x={130 - hipHalf}
                  y="248"
                  width={legWidth + 4}
                  height="41"
                  rx="6"
                  fill={bootColor}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                <rect
                  x={130 + hipHalf - legWidth - 4}
                  y="248"
                  width={legWidth + 4}
                  height="41"
                  rx="6"
                  fill={bootColor}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                {bootStyle === 'saiyan_boots' && (
                  <>
                    <rect x={130 - hipHalf - 1} y="248" width={legWidth + 6} height="12" rx="3" fill="#F8FAFC" />
                    <rect x={130 + hipHalf - legWidth - 5} y="248" width={legWidth + 6} height="12" rx="3" fill="#F8FAFC" />
                  </>
                )}
              </>
            ) : (
              <>
                <rect x={130 - hipHalf} y="255" width={legWidth + 4} height="34" rx="6" fill={skinPalette.skin} stroke="#0F172A" strokeWidth="1.5" />
                <rect x={130 + hipHalf - legWidth - 4} y="255" width={legWidth + 4} height="34" rx="6" fill={skinPalette.skin} stroke="#0F172A" strokeWidth="1.5" />
              </>
            )}

            {/* Arms cleanly attached to shoulders */}
            <path
              d={`M ${130 - shoulderHalf + 5} 105 Q ${130 - shoulderHalf - armWidth + 2} 104, ${130 - shoulderHalf - armWidth + 2} 118 L ${130 - shoulderHalf - armWidth + 2} 178 Q ${130 - shoulderHalf - armWidth + 2} 184, ${130 - shoulderHalf - armWidth + 8} 184 Q ${130 - shoulderHalf + 3} 184, ${130 - shoulderHalf + 3} 178 L ${130 - shoulderHalf + 5} 122 Z`}
              fill={skinPalette.skin}
              stroke="#0F172A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d={`M ${130 + shoulderHalf - 5} 105 Q ${130 + shoulderHalf + armWidth - 2} 104, ${130 + shoulderHalf + armWidth - 2} 118 L ${130 + shoulderHalf + armWidth - 2} 178 Q ${130 + shoulderHalf + armWidth - 2} 184, ${130 + shoulderHalf + armWidth - 8} 184 Q ${130 + shoulderHalf - 3} 184, ${130 + shoulderHalf - 3} 178 L ${130 + shoulderHalf - 5} 122 Z`}
              fill={skinPalette.skin}
              stroke="#0F172A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Wristbands */}
            {wristbandStyle && wristbandStyle !== 'none' && (
              <>
                <rect
                  x={130 - shoulderHalf - armWidth + 1.5}
                  y="160"
                  width={armWidth + 2}
                  height="14"
                  rx="3"
                  fill={wristbandColor}
                  stroke="#0F172A"
                  strokeWidth="1"
                />
                <rect
                  x={130 + shoulderHalf - 3.5}
                  y="160"
                  width={armWidth + 2}
                  height="14"
                  rx="3"
                  fill={wristbandColor}
                  stroke="#0F172A"
                  strokeWidth="1"
                />
                {wristbandStyle === 'spiked_guards' && (
                  <>
                    <circle cx={130 - shoulderHalf - armWidth + 2} cy="167" r="2" fill="#F8FAFC" />
                    <circle cx={130 + shoulderHalf + 0.5} cy="167" r="2" fill="#F8FAFC" />
                  </>
                )}
              </>
            )}

            {/* Torso / Gi */}
            <path
              d={`M ${130 - shoulderHalf} 104 L ${130 + shoulderHalf} 104 L ${130 + waistHalf} 174 L ${130 + hipHalf} 198 L ${130 - hipHalf} 198 L ${130 - waistHalf} 174 Z`}
              fill={
                outfitStyle === 'dbz_majin_pants' ||
                outfitStyle === 'gt_ssj4_pants' ||
                outfitStyle === 'dbz_metamoran' ||
                outfitStyle === 'dbs_mui_torn'
                  ? skinPalette.skin
                  : outfit.primary
              }
              stroke="#0F172A"
              strokeWidth="1.8"
            />

            {/* Style-specific chest/collar/jacket overlays */}
            {outfitStyle === 'dbz_metamoran' ? (
              <>
                <path d={`M ${130 - shoulderHalf} 104 L 120 104 L 122 158 L ${130 - waistHalf} 158 Z`} fill="#0F172A" stroke="#0F172A" strokeWidth="1.4" />
                <path d={`M ${130 + shoulderHalf} 104 L 140 104 L 138 158 L ${130 + waistHalf} 158 Z`} fill="#0F172A" stroke="#0F172A" strokeWidth="1.4" />
                <rect x={130 - shoulderHalf + 2} y="102" width="14" height="10" rx="3" fill={outfit.trim} stroke="#0F172A" strokeWidth="1.2" />
                <rect x={130 + shoulderHalf - 16} y="102" width="14" height="10" rx="3" fill={outfit.trim} stroke="#0F172A" strokeWidth="1.2" />
              </>
            ) : outfitStyle === 'dbs_trunks_scarf' ? (
              <>
                <polygon points="122,104 138,104 136,170 124,170" fill="#111827" />
                <path d="M 114 104 Q 130 120 146 104 L 140 118 L 120 118 Z" fill="#DC2626" stroke="#0F172A" strokeWidth="1.2" />
              </>
            ) : (
              <polygon
                points={`116,104 144,104 130,130`}
                fill={outfit.trim}
              />
            )}

            {/* DBS Broly Ba Fur Waist Pelt */}
            {outfitStyle === 'dbs_broly_armor' && (
              <path
                d={`M ${130 - waistHalf - 3} 168 L ${130 + waistHalf + 3} 168 L ${130 + hipHalf + 6} 206 L 146 196 L 130 208 L 114 196 L ${130 - hipHalf - 6} 206 Z`}
                fill="#84CC16"
                stroke="#0F172A"
                strokeWidth="1.6"
              />
            )}

            {/* Saiyan Armor Overlay if equipped */}
            {saiyanArmorStyle && saiyanArmorStyle !== 'none' && (
              <>
                <path
                  d={`M ${130 - shoulderHalf + 4} 106 L ${130 + shoulderHalf - 4} 106 L ${130 + waistHalf + 2} 168 L ${130 - waistHalf - 2} 168 Z`}
                  fill={saiyanArmorColor}
                  stroke="#0F172A"
                  strokeWidth="1.8"
                />
                <rect
                  x="114"
                  y="106"
                  width="10"
                  height="24"
                  rx="3"
                  fill={saiyanArmorStyle === 'armor_broly' ? '#84CC16' : saiyanArmorStyle === 'armor_whis' ? '#1E293B' : '#FACC15'}
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
                <rect
                  x="136"
                  y="106"
                  width="10"
                  height="24"
                  rx="3"
                  fill={saiyanArmorStyle === 'armor_broly' ? '#84CC16' : saiyanArmorStyle === 'armor_whis' ? '#1E293B' : '#FACC15'}
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
                {saiyanArmorStyle === 'armor_shoulder_pads' && (
                  <>
                    <path d={`M ${130 - shoulderHalf - 6} 108 L ${130 - shoulderHalf + 6} 98 L ${130 - shoulderHalf + 16} 112 Z`} fill={saiyanArmorColor} stroke="#0F172A" strokeWidth="1.4" />
                    <path d={`M ${130 + shoulderHalf + 6} 108 L ${130 + shoulderHalf - 6} 98 L ${130 + shoulderHalf - 16} 112 Z`} fill={saiyanArmorColor} stroke="#0F172A" strokeWidth="1.4" />
                  </>
                )}
              </>
            )}

            {/* Sash / Belt */}
            {outfitStyle !== 'dbs_broly_armor' && (
              <rect
                x={130 - waistHalf - 2}
                y="170"
                width={(waistHalf + 2) * 2}
                height="11"
                rx="3"
                fill={outfitStyle === 'gt_goku_gi' ? '#F8FAFC' : outfit.belt}
              />
            )}

            {/* Neck */}
            <rect
              x={130 - (bodyType === 'BULKY' ? 11 : 8)}
              y="88"
              width={bodyType === 'BULKY' ? 22 : 16}
              height="18"
              rx="4"
              fill={skinPalette.shade}
            />

            {/* Head accessories */}
            {raceId === 'god_of_destruction' && (
              <>
                <polygon points="108,68 95,28 119,54" fill={skinPalette.skin} stroke="#0F172A" strokeWidth="1.4" />
                <polygon points="152,68 165,28 141,54" fill={skinPalette.skin} stroke="#0F172A" strokeWidth="1.4" />
              </>
            )}

            {raceId === 'namekian' && (
              <>
                <path d="M 116 50 Q 108 32 98 36" fill="none" stroke={skinPalette.shade} strokeWidth="4" strokeLinecap="round" />
                <path d="M 144 50 Q 152 32 162 36" fill="none" stroke={skinPalette.shade} strokeWidth="4" strokeLinecap="round" />
              </>
            )}

            {isHumanoidHairRace && gender === 'FEMALE' && (
              <path
                d="M 103 68 C 96 90, 96 116, 108 128 L 152 128 C 164 116, 164 90, 157 68 Z"
                fill={hairColor}
              />
            )}

            {/* Head */}
            <path
              d={
                gender === 'FEMALE'
                  ? 'M 108 62 C 108 44, 152 44, 152 62 C 152 80, 142 94, 130 96 C 118 94, 108 80, 108 62 Z'
                  : 'M 106 60 C 106 42, 154 42, 154 60 C 154 78, 144 93, 130 96 C 116 93, 106 78, 106 60 Z'
              }
              fill={skinPalette.skin}
              stroke="#0F172A"
              strokeWidth="1.6"
            />

            {raceId === 'frieza' ? (
              <ellipse cx="130" cy="52" rx="17" ry="10" fill={hairColor} stroke="#0F172A" strokeWidth="1.2" />
            ) : raceId === 'majin' ? (
              <path d="M 125 46 Q 130 22 144 28 Q 138 40 135 48 Z" fill={hairColor} stroke="#0F172A" strokeWidth="1.2" />
            ) : isHumanoidHairRace ? (
              <path
                d={
                  gender === 'FEMALE'
                    ? 'M 102 64 L 98 44 L 112 46 L 118 28 L 130 40 L 142 26 L 148 44 L 162 42 L 156 64 C 148 52, 112 52, 102 64 Z'
                    : 'M 98 62 L 94 42 L 110 44 L 112 22 L 128 36 L 136 18 L 146 38 L 164 28 L 158 48 L 166 58 L 154 64 C 146 50, 114 50, 106 64 Z'
                }
                fill={hairColor}
                stroke="#0F172A"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            ) : (
              <path d="M 118 48 Q 130 42 142 48" fill="none" stroke={hairColor} strokeWidth="4" strokeLinecap="round" />
            )}

            {/* Eyebrows */}
            <path d="M 113 65 L 125 68" stroke={hairColor} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 147 65 L 135 68" stroke={hairColor} strokeWidth="2.6" strokeLinecap="round" />

            {/* Eyes */}
            <ellipse cx="119" cy="72" rx="4.8" ry="3.6" fill="#FFFFFF" />
            <ellipse cx="141" cy="72" rx="4.8" ry="3.6" fill="#FFFFFF" />
            <circle cx="119.5" cy="72" r="2.7" fill={eyeColor} />
            <circle cx="140.5" cy="72" r="2.7" fill={eyeColor} />
            <circle cx="119.5" cy="72" r="1.1" fill="#020617" />
            <circle cx="140.5" cy="72" r="1.1" fill="#020617" />

            {/* Scouter Over Eye if equipped */}
            {scouterStyle && scouterStyle !== 'none' && (
              <g transform="translate(10, 0)">
                <path d="M 104 68 L 114 62 L 118 72 L 108 78 Z" fill="#94A3B8" stroke="#0F172A" strokeWidth="1.2" />
                <ellipse cx="117" cy="72" rx="6.5" ry="4.5" fill={scouterColor} fillOpacity="0.82" stroke="#F8FAFC" strokeWidth="1.2" />
              </g>
            )}

            {/* Mouth */}
            <path
              d={
                alignment === 'EVIL'
                  ? 'M 123 85 Q 132 82 138 86'
                  : 'M 124 85 Q 130 88 136 85'
              }
              fill="none"
              stroke="#0F172A"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      <div className="border-t border-slate-800 p-4 space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-2xl tracking-wide text-white truncate">
            {displayName}
          </h3>
          <span className={`text-xs font-semibold whitespace-nowrap ${race.accentText}`}>
            {race.shortName} · {outfitMeta.era}
          </span>
        </div>

        <p className="text-xs text-slate-400">
          {gender === 'FEMALE' ? 'Female' : 'Male'}
          <span aria-hidden="true"> · </span>
          <span className="font-mono tabular-nums text-slate-200">{ageYears} yrs</span>
          <span aria-hidden="true"> · </span>
          <span className="text-slate-200">{bodyMeta.label}</span>
          <span aria-hidden="true"> · </span>
          <span className={alignment === 'EVIL' ? 'text-rose-300' : 'text-emerald-300'}>
            {alignment === 'EVIL' ? 'Evil Soul' : 'Good Soul'}
          </span>
        </p>

        <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
            <p className="text-slate-400">Height</p>
            <p className="font-mono tabular-nums font-semibold text-slate-100">
              {formatHeightDisplay(clampedHeight)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
            <p className="text-slate-400">Weight</p>
            <p className="font-mono tabular-nums font-semibold text-slate-100">
              {formatWeightDisplay(clampedWeight)}
            </p>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
            <span className="text-slate-400">Hair</span>
            <span className="flex items-center gap-1.5 font-mono tabular-nums text-slate-200">
              <span
                className="h-3.5 w-3.5 rounded-full border border-slate-500"
                style={{ backgroundColor: hairColor }}
              />
              {hairColor.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2">
            <span className="text-slate-400">Eyes</span>
            <span className="flex items-center gap-1.5 font-mono tabular-nums text-slate-200">
              <span
                className="h-3.5 w-3.5 rounded-full border border-slate-500"
                style={{ backgroundColor: eyeColor }}
              />
              {eyeColor.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
