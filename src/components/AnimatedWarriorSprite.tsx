import React, { useId } from 'react';
import { clampHeightCm, clampWeightLbs } from '../data/characterCreationData';
import {
  PlayerProgress,
  SaiyanForm,
  WarriorAlignment,
  WarriorRaceId,
  WarriorTrainingPose,
} from '../types/game';

interface AnimatedWarriorSpriteProps {
  player: PlayerProgress;
  form: SaiyanForm;
  pose?: WarriorTrainingPose;
  weightLbs?: number;
  compact?: boolean;
  className?: string;
}

interface FormVisualProfile {
  hairColor: string;
  hairHighlight: string;
  eyeColor: string;
  pupilColor: string;
  skinOverride?: { skin: string; shade: string };
  bulkBoost: number;
  heightBoost: number;
  hairVariant: 'NORMAL' | 'SPIKY' | 'SSJ2' | 'SSJ3_LONG' | 'SSJ4_WILD' | 'BEAST_TALL';
  noBrows?: boolean;
  ssj4Fur?: boolean;
  tailColor?: string;
  fourArms?: boolean;
  horns?: 'NONE' | 'SMALL' | 'LARGE';
  elongatedSkull?: boolean;
  visorMask?: boolean;
  wings?: boolean;
  majinVest?: 'NONE' | 'METAMORAN' | 'GI';
  longTentacle?: boolean;
  auraIntensity: number;
}

function getBaseSkinPalette(raceId: WarriorRaceId): { skin: string; shade: string } {
  switch (raceId) {
    case 'namekian':
      return { skin: '#4ADE80', shade: '#16A34A' };
    case 'frieza':
      return { skin: '#F1F5F9', shade: '#CBD5E1' };
    case 'majin':
      return { skin: '#F472B6', shade: '#DB2777' };
    case 'android':
      return { skin: '#65A30D', shade: '#3F6212' };
    case 'god_of_destruction':
      return { skin: '#A78BFA', shade: '#6D28D9' };
    default:
      return { skin: '#F4C7A1', shade: '#CE9164' };
  }
}

function getOutfitPalette(
  raceId: WarriorRaceId,
  alignment: WarriorAlignment,
  outfitPrimary?: string,
  outfitSecondary?: string
): { primary: string; primaryDark: string; trim: string; belt: string } {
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
    return { primary: '#EA580C', trim: '#1E3A8A', belt: '#1E3A8A' };
  })();

  return {
    primary: outfitPrimary || fallback.primary,
    primaryDark: 'rgba(2, 6, 23, 0.28)',
    trim: outfitSecondary || fallback.trim,
    belt: outfitSecondary || fallback.belt,
  };
}

export function getFormVisualProfile(
  form: SaiyanForm,
  player: PlayerProgress
): FormVisualProfile {
  const baseHair = player.hairColor || '#111827';
  const baseEye = player.eyeColor || '#0F172A';
  const id = form.id;

  const baseProfile: FormVisualProfile = {
    hairColor: baseHair,
    hairHighlight: '#475569',
    eyeColor: baseEye,
    pupilColor: '#020617',
    bulkBoost: 1,
    heightBoost: 1,
    hairVariant: 'NORMAL',
    auraIntensity: form.multiplier > 1 ? 0.9 : 0.45,
  };

  if (id === 'kaioken' || id === 'half_kaioken' || id === 'human_kaioken' || id === 'nam_kaioken') {
    return {
      ...baseProfile,
      hairHighlight: '#EF4444',
      eyeColor: '#EF4444',
      hairVariant: 'SPIKY',
      bulkBoost: 1.04,
      auraIntensity: 0.98,
    };
  }
  if (id === 'ssj1' || id === 'half_ssj1') {
    return {
      ...baseProfile,
      hairColor: '#FACC15',
      hairHighlight: '#FEF9C3',
      eyeColor: '#10B981',
      hairVariant: 'SPIKY',
      bulkBoost: 1.05,
      auraIntensity: 0.95,
    };
  }
  if (id === 'ussj2' || id === 'half_ussj2') {
    return {
      ...baseProfile,
      hairColor: '#FDE047',
      hairHighlight: '#FEF9C3',
      eyeColor: '#10B981',
      hairVariant: 'SPIKY',
      bulkBoost: 1.15,
      auraIntensity: 0.98,
    };
  }
  if (id === 'ussj' || id === 'half_ussj') {
    return {
      ...baseProfile,
      hairColor: '#EAB308',
      hairHighlight: '#FEF08A',
      eyeColor: '#10B981',
      hairVariant: 'SPIKY',
      bulkBoost: 1.32,
      auraIntensity: 1.02,
    };
  }
  if (id === 'lssj' || id === 'half_lssj') {
    return {
      ...baseProfile,
      hairColor: '#84CC16',
      hairHighlight: '#ECFCCB',
      eyeColor: '#F8FAFC',
      pupilColor: '#E2E8F0',
      hairVariant: 'SPIKY',
      bulkBoost: 1.3,
      heightBoost: 1.05,
      auraIntensity: 1.08,
    };
  }
  if (id === 'lssj_fp' || id === 'half_lssj_fp') {
    return {
      ...baseProfile,
      hairColor: '#22C55E',
      hairHighlight: '#DCFCE7',
      eyeColor: '#F8FAFC',
      pupilColor: '#BBF7D0',
      hairVariant: 'BEAST_TALL',
      bulkBoost: 1.38,
      heightBoost: 1.07,
      auraIntensity: 1.15,
    };
  }
  if (id === 'ssj2' || id === 'half_ssj2') {
    return {
      ...baseProfile,
      hairColor: '#FDE047',
      hairHighlight: '#FFFFFF',
      eyeColor: '#06B6D4',
      hairVariant: 'SSJ2',
      bulkBoost: 1.06,
      auraIntensity: 1.04,
    };
  }
  if (id === 'ssj3') {
    return {
      ...baseProfile,
      hairColor: '#F59E0B',
      hairHighlight: '#FEF08A',
      eyeColor: '#0D9488',
      hairVariant: 'SSJ3_LONG',
      noBrows: true,
      bulkBoost: 1.1,
      auraIntensity: 1.1,
    };
  }
  if (id === 'ssj4') {
    return {
      ...baseProfile,
      hairColor: '#1C1917',
      hairHighlight: '#57534E',
      eyeColor: '#FACC15',
      hairVariant: 'SSJ4_WILD',
      ssj4Fur: true,
      tailColor: '#DC2626',
      bulkBoost: 1.12,
      auraIntensity: 1.1,
    };
  }
  if (id === 'ssg') {
    return {
      ...baseProfile,
      hairColor: '#F43F5E',
      hairHighlight: '#FDA4AF',
      eyeColor: '#FB7185',
      hairVariant: 'NORMAL',
      bulkBoost: 0.94,
      auraIntensity: 1.02,
    };
  }
  if (id === 'ssb') {
    return {
      ...baseProfile,
      hairColor: '#38BDF8',
      hairHighlight: '#E0F2FE',
      eyeColor: '#0EA5E9',
      hairVariant: 'SPIKY',
      bulkBoost: 1.05,
      auraIntensity: 1.08,
    };
  }
  if (id === 'ssb_kaioken') {
    return {
      ...baseProfile,
      hairColor: '#38BDF8',
      hairHighlight: '#FCA5A5',
      eyeColor: '#EF4444',
      hairVariant: 'SSJ2',
      bulkBoost: 1.1,
      auraIntensity: 1.16,
    };
  }
  if (id === 'half_mystic') {
    return {
      ...baseProfile,
      hairHighlight: '#94A3B8',
      eyeColor: '#0F172A',
      hairVariant: 'SSJ2',
      bulkBoost: 1.03,
      auraIntensity: 1.0,
    };
  }
  if (id === 'half_beast') {
    return {
      ...baseProfile,
      hairColor: '#E2E8F0',
      hairHighlight: '#FFFFFF',
      eyeColor: '#EF4444',
      hairVariant: 'BEAST_TALL',
      bulkBoost: 1.08,
      auraIntensity: 1.14,
    };
  }
  if (id === 'ui' || id === 'human_ui') {
    return {
      ...baseProfile,
      hairColor: '#E2E8F0',
      hairHighlight: '#FFFFFF',
      eyeColor: '#7DD3FC',
      hairVariant: 'SPIKY',
      bulkBoost: 1.0,
      auraIntensity: 1.14,
    };
  }

  // Human forms
  if (id === 'human_buff') {
    return { ...baseProfile, bulkBoost: 1.34, auraIntensity: 0.95 };
  }
  if (id === 'human_four_witches') {
    return { ...baseProfile, fourArms: true, bulkBoost: 1.06, auraIntensity: 0.9 };
  }
  if (id === 'human_potential' || id === 'human_no_ego') {
    return {
      ...baseProfile,
      eyeColor: id === 'human_no_ego' ? '#38BDF8' : baseEye,
      bulkBoost: 1.04,
      auraIntensity: 1.02,
    };
  }

  // Namekian forms
  if (id === 'nam_giant') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#22C55E', shade: '#15803D' },
      bulkBoost: 1.32,
      heightBoost: 1.1,
      auraIntensity: 0.98,
    };
  }
  if (id === 'nam_potential') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#A3E635', shade: '#65A30D' },
      eyeColor: '#DC2626',
      bulkBoost: 1.08,
      auraIntensity: 0.98,
    };
  }
  if (id === 'nam_orange') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#FB923C', shade: '#C2410C' },
      eyeColor: '#DC2626',
      bulkBoost: 1.32,
      heightBoost: 1.07,
      auraIntensity: 1.12,
    };
  }

  // Frieza Race forms
  if (id === 'fr_first') {
    return { ...baseProfile, horns: 'SMALL', bulkBoost: 0.95, heightBoost: 0.94 };
  }
  if (id === 'fr_second') {
    return { ...baseProfile, horns: 'LARGE', bulkBoost: 1.26, heightBoost: 1.08, auraIntensity: 0.85 };
  }
  if (id === 'fr_third') {
    return { ...baseProfile, elongatedSkull: true, bulkBoost: 1.15, heightBoost: 1.04, auraIntensity: 0.9 };
  }
  if (id === 'fr_final') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#F8FAFC', shade: '#CBD5E1' },
      hairColor: '#7E22CE',
      bulkBoost: 0.96,
      auraIntensity: 0.95,
    };
  }
  if (id === 'fr_100pct') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#F8FAFC', shade: '#CBD5E1' },
      hairColor: '#7E22CE',
      bulkBoost: 1.3,
      auraIntensity: 1.04,
    };
  }
  if (id === 'fr_fifth') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#E2E8F0', shade: '#94A3B8' },
      hairColor: '#6D28D9',
      visorMask: true,
      horns: 'LARGE',
      bulkBoost: 1.18,
      heightBoost: 1.05,
      auraIntensity: 1.04,
    };
  }
  if (id === 'fr_golden' || id === 'fr_true_golden') {
    return {
      ...baseProfile,
      skinOverride: { skin: id === 'fr_true_golden' ? '#FDE047' : '#FACC15', shade: '#CA8A04' },
      hairColor: '#7E22CE',
      eyeColor: '#EF4444',
      bulkBoost: 1.0,
      auraIntensity: 1.1,
    };
  }
  if (id === 'fr_black') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#1E293B', shade: '#0F172A' },
      hairColor: '#94A3B8',
      eyeColor: '#F43F5E',
      bulkBoost: 1.04,
      auraIntensity: 1.15,
    };
  }

  // Majin forms
  if (id === 'maj_fat') {
    return { ...baseProfile, bulkBoost: 1.24, auraIntensity: 0.6 };
  }
  if (id === 'maj_evil') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#64748B', shade: '#475569' },
      eyeColor: '#EF4444',
      bulkBoost: 0.88,
      auraIntensity: 0.85,
    };
  }
  if (id === 'maj_super') {
    return { ...baseProfile, eyeColor: '#EF4444', bulkBoost: 1.12, heightBoost: 1.05, auraIntensity: 0.94 };
  }
  if (id === 'maj_gotenks') {
    return {
      ...baseProfile,
      eyeColor: '#EF4444',
      majinVest: 'METAMORAN',
      longTentacle: true,
      bulkBoost: 1.14,
      heightBoost: 1.05,
      auraIntensity: 1.02,
    };
  }
  if (id === 'maj_gohan') {
    return {
      ...baseProfile,
      eyeColor: '#EF4444',
      majinVest: 'GI',
      longTentacle: true,
      bulkBoost: 1.15,
      heightBoost: 1.05,
      auraIntensity: 1.08,
    };
  }
  if (id === 'maj_kid') {
    return { ...baseProfile, eyeColor: '#F43F5E', bulkBoost: 0.92, heightBoost: 0.92, auraIntensity: 1.1 };
  }

  // Bio-Android forms
  if (id === 'and_imperfect') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#65A30D', shade: '#3F6212' },
      hairColor: '#365314',
      wings: true,
      bulkBoost: 1.0,
      auraIntensity: 0.72,
    };
  }
  if (id === 'and_semi') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#84CC16', shade: '#4D7C0F' },
      hairColor: '#1E293B',
      wings: true,
      bulkBoost: 1.22,
      auraIntensity: 0.88,
    };
  }
  if (id === 'and_perfect') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#10B981', shade: '#047857' },
      hairColor: '#0F172A',
      eyeColor: '#A855F7',
      wings: true,
      bulkBoost: 1.06,
      auraIntensity: 1.0,
    };
  }
  if (id === 'and_super_perfect') {
    return {
      ...baseProfile,
      skinOverride: { skin: '#34D399', shade: '#059669' },
      hairColor: '#0F172A',
      eyeColor: '#FACC15',
      wings: true,
      bulkBoost: 1.12,
      auraIntensity: 1.14,
    };
  }

  return baseProfile;
}

export const AnimatedWarriorSprite: React.FC<AnimatedWarriorSpriteProps> = ({
  player,
  form,
  pose = 'IDLE',
  weightLbs = 100,
  compact = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const raceId = player.raceId;
  const gender = player.gender ?? 'MALE';
  const bodyType = player.bodyType ?? 'MEDIUM';
  const alignment = player.alignment ?? 'GOOD';
  const clampedHeight = clampHeightCm(player.heightCm ?? 175);
  const clampedWeight = clampWeightLbs(player.weightLbs ?? 165);

  const profile = getFormVisualProfile(form, player);
  const skinPalette = profile.skinOverride ?? getBaseSkinPalette(raceId);
  const outfit = getOutfitPalette(
    raceId,
    alignment,
    player.outfitPrimaryColor,
    player.outfitSecondaryColor
  );

  const wristbandStyle = player.wristbandStyle ?? 'turtle_bands';
  const wristbandColor = player.wristbandColor ?? '#1E3A8A';
  const bootStyle = player.bootStyle ?? 'martial_boots';
  const bootColor = player.bootColor ?? '#1E293B';
  const saiyanArmorStyle = player.saiyanArmorStyle ?? 'none';
  const saiyanArmorColor = player.saiyanArmorColor ?? '#F8FAFC';
  const scouterStyle = player.scouterStyle ?? 'none';
  const scouterColor = player.scouterColor ?? '#EF4444';

  const bodyBulkFactor =
    bodyType === 'BULKY' ? 1.16 : bodyType === 'MEDIUM' ? 1.02 : 0.9;
  const weightBulkDelta = ((clampedWeight - 165) / 315) * 0.1;
  const widthScale =
    Math.max(0.84, Math.min(1.36, (bodyBulkFactor + weightBulkDelta) * profile.bulkBoost)) *
    (gender === 'FEMALE' ? 0.9 : 1);
  const heightScale = Math.max(
    0.88,
    Math.min(1.12, (0.94 + ((clampedHeight - 130) / 120) * 0.16) * profile.heightBoost)
  );

  const isHumanoidHairRace =
    raceId === 'saiyan' ||
    raceId === 'half_saiyan' ||
    raceId === 'human' ||
    (raceId === 'android' && form.multiplier === 1 && !profile.wings);

  const auraHex = form.auraColor;
  const auraSec = form.auraSecondary || form.auraColor;
  const isTransformPose = pose === 'TRANSFORMING';
  const showAuraFlames = (form.multiplier > 1 || isTransformPose || pose === 'KI_CHARGE') && pose !== 'SLEEP';
  const ink = '#090D16';

  const plateCount = weightLbs >= 100000 ? 3 : weightLbs >= 1000 ? 2 : 1;
  const plateHalfH = weightLbs >= 50000 ? 22 : weightLbs >= 1000 ? 18 : 14;

  const poseAnimClass = (() => {
    switch (pose) {
      case 'STRIKE':
        return 'animate-punch-lunge';
      case 'PUSHUPS':
        return 'animate-pushup-bob';
      case 'SPEED':
        return 'animate-speed-dash';
      case 'GRAVITY':
        return 'animate-gravity-strain';
      case 'TRANSFORMING':
        return 'animate-transform-surge';
      default:
        return 'animate-aura-float';
    }
  })();

  const renderAnimeHead = (cx = 160, cy = 62, scale = 1, tiltDeg = 0) => (
    <g transform={`translate(${cx}, ${cy}) rotate(${tiltDeg}) scale(${scale})`}>
      {/* Neck & Collarbones */}
      <path d="M -11 16 L -14 36 L 14 36 L 11 16 Z" fill={skinPalette.shade} stroke={ink} strokeWidth="2" />
      <path d="M -6 22 L -2 31 M 6 22 L 2 31" stroke={ink} strokeWidth="1.2" opacity="0.55" />

      {/* Back Hair (SSJ3 / SSJ4 / Female) */}
      {profile.hairVariant === 'SSJ3_LONG' && (
        <path
          d="M -26 -4 C -54 22, -56 105, -34 166 L -14 150 L -2 174 L 14 150 L 34 166 C 56 105, 54 22, 26 -4 Z"
          fill={profile.hairColor}
          stroke={ink}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {profile.hairVariant === 'SSJ4_WILD' && (
        <path
          d="M -28 -6 L -44 26 L -30 34 L -36 66 L 36 66 L 30 34 L 44 26 L 28 -6 Z"
          fill={profile.hairColor}
          stroke={ink}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
      )}
      {isHumanoidHairRace && gender === 'FEMALE' && (
        <path
          d="M -22 -2 C -32 20, -32 48, -18 58 L 18 58 C 32 48, 32 20, 22 -2 Z"
          fill={profile.hairColor}
          stroke={ink}
          strokeWidth="1.8"
        />
      )}

      {/* Ears */}
      {raceId === 'god_of_destruction' ? (
        <>
          <polygon points="-16,2 -32,-38 -6,-10" fill={skinPalette.skin} stroke={ink} strokeWidth="1.8" />
          <polygon points="16,2 32,-38 6,-10" fill={skinPalette.skin} stroke={ink} strokeWidth="1.8" />
        </>
      ) : (
        <>
          <path d="M -18 -2 C -25 -4, -25 12, -16 14 Z" fill={skinPalette.shade} stroke={ink} strokeWidth="1.6" />
          <path d="M 18 -2 C 25 -4, 25 12, 16 14 Z" fill={skinPalette.shade} stroke={ink} strokeWidth="1.6" />
        </>
      )}

      {/* Namekian Antennae */}
      {raceId === 'namekian' && (
        <>
          <path d="M -11 -16 Q -18 -34 -30 -28" fill="none" stroke={skinPalette.shade} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M 11 -16 Q 18 -34 30 -28" fill="none" stroke={skinPalette.shade} strokeWidth="4.2" strokeLinecap="round" />
        </>
      )}

      {/* Frieza Horns */}
      {profile.horns === 'SMALL' && (
        <>
          <path d="M -16 -10 L -38 -26 L -12 -18 Z" fill="#1E293B" stroke={ink} strokeWidth="1.6" />
          <path d="M 16 -10 L 38 -26 L 12 -18 Z" fill="#1E293B" stroke={ink} strokeWidth="1.6" />
        </>
      )}
      {profile.horns === 'LARGE' && (
        <>
          <path d="M -16 -10 C -36 -18, -42 -40, -28 -50 C -30 -34, -20 -24, -10 -18 Z" fill="#0F172A" stroke={ink} strokeWidth="1.6" />
          <path d="M 16 -10 C 36 -18, 42 -40, 28 -50 C 30 -34, 20 -24, 10 -18 Z" fill="#0F172A" stroke={ink} strokeWidth="1.6" />
        </>
      )}

      {profile.elongatedSkull && (
        <path d="M -20 -10 C -24 -44, 24 -44, 20 -10 Z" fill={skinPalette.skin} stroke={ink} strokeWidth="1.8" />
      )}

      {/* Angular Anime Jaw & Face */}
      <path
        d={
          gender === 'FEMALE'
            ? 'M -17 -14 C -17 -26, 17 -26, 17 -14 L 16 6 L 7 20 L 0 23 L -7 20 L -16 6 Z'
            : 'M -19 -14 C -19 -28, 19 -28, 19 -14 L 18 7 L 8 21 L 0 24 L -8 21 L -18 7 Z'
        }
        fill={skinPalette.skin}
        stroke={ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Jaw shadow */}
      <path d="M -17 6 L -7 20 L 0 23 L 7 20 L 17 6 L 13 13 L 0 19 L -13 13 Z" fill={skinPalette.shade} opacity="0.55" />

      {/* Top Hair / Crown */}
      {raceId === 'frieza' ? (
        <ellipse cx="0" cy="-14" rx="14" ry="8" fill={profile.hairColor} stroke={ink} strokeWidth="1.6" />
      ) : raceId === 'majin' ? (
        <path
          d={
            profile.longTentacle
              ? 'M -5 -22 C -8 -54, 26 -50, 32 -28 C 20 -32, 10 -28, 6 -20 Z'
              : 'M -5 -22 Q 2 -44 16 -38 Q 10 -26 6 -20 Z'
          }
          fill={skinPalette.skin}
          stroke={ink}
          strokeWidth="1.8"
        />
      ) : raceId === 'android' && profile.wings ? (
        <>
          <path d="M -20 -10 L -26 -42 L -8 -22 Z" fill="#0F172A" stroke={ink} strokeWidth="1.6" />
          <path d="M 20 -10 L 26 -42 L 8 -22 Z" fill="#0F172A" stroke={ink} strokeWidth="1.6" />
          <path d="M -10 -22 L 0 -30 L 10 -22 L 5 -14 L -5 -14 Z" fill="#0F172A" stroke={ink} strokeWidth="1.4" />
        </>
      ) : isHumanoidHairRace ? (
        <g>
          {/* Classic Multi-Spike Goku/Vegeta Silhouette */}
          <path
            d={
              profile.hairVariant === 'BEAST_TALL'
                ? 'M -20 -6 L -42 -26 L -22 -24 L -38 -56 L -12 -38 L 0 -76 L 14 -38 L 40 -54 L 24 -22 L 44 -26 L 20 -6 C 12 -18, -12 -18, -20 -6 Z'
                : profile.hairVariant === 'SPIKY' || profile.hairVariant === 'SSJ2' || profile.hairVariant === 'SSJ3_LONG'
                ? 'M -20 -6 L -44 -20 L -22 -22 L -36 -48 L -12 -32 L -4 -62 L 10 -34 L 34 -52 L 22 -22 L 46 -22 L 20 -6 C 12 -18, -12 -18, -20 -6 Z'
                : 'M -20 -6 L -44 -10 L -24 -18 L -42 -36 L -16 -28 L -10 -54 L 4 -34 L 28 -58 L 22 -26 L 46 -28 L 24 -10 L 38 -2 L 18 -6 C 10 -18, -10 -18, -18 -6 Z'
            }
            fill={profile.hairColor}
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Anime Hair Highlight Streaks */}
          <path
            d="M -14 -28 L -4 -48 L 2 -28 M 10 -30 L 24 -46 L 18 -24"
            fill="none"
            stroke={profile.hairHighlight}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Front Bangs */}
          <path
            d={
              profile.hairVariant === 'SSJ2' || profile.hairVariant === 'BEAST_TALL'
                ? 'M -12 -16 L -14 2 L -4 -10 L 0 4 L 6 -10 L 14 2 L 12 -16 Z'
                : 'M -13 -16 L -16 -2 L -7 -10 L -1 -1 L 5 -11 L 14 -2 L 12 -16 Z'
            }
            fill={profile.hairColor}
            stroke={ink}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <path d="M -12 -18 Q 0 -24 12 -18" fill="none" stroke={profile.hairColor} strokeWidth="3" strokeLinecap="round" />
      )}

      {/* Fierce Half-Lidded Anime Eyes & Furrowed Brows */}
      {pose === 'MEDITATE' || pose === 'SLEEP' ? (
        <>
          <path d="M -14 -1 L -3 2 M 14 -1 L 3 2" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M -13 4 Q -8 7 -4 4 M 4 4 Q 8 7 13 4" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <g>
          {/* Angry V-brow lines */}
          <path
            d="M -15 -2 L -3 2 L -1 0 M 15 -2 L 3 2 L 1 0"
            fill="none"
            stroke={profile.noBrows ? '#B45309' : profile.hairColor}
            strokeWidth={profile.noBrows ? '3' : '2.4'}
            strokeLinecap="round"
          />
          {/* Sharp Half-Lidded Eye Whites */}
          <polygon points="-14,1 -4,3 -5,8 -13,8" fill="#FFFFFF" stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
          <polygon points="14,1 4,3 5,8 13,8" fill="#FFFFFF" stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
          {/* Irises */}
          <circle cx="-8.5" cy="5.2" r="2.6" fill={profile.eyeColor} />
          <circle cx="8.5" cy="5.2" r="2.6" fill={profile.eyeColor} />
          <circle cx="-8.5" cy="5.2" r="1.1" fill={profile.pupilColor} />
          <circle cx="8.5" cy="5.2" r="1.1" fill={profile.pupilColor} />
          <circle cx="-9.4" cy="4.2" r="0.7" fill="#FFFFFF" />
          <circle cx="7.6" cy="4.2" r="0.7" fill="#FFFFFF" />
        </g>
      )}

      {/* Nose Shadow */}
      <path d="M 0 6 L -2 12 L 2 13" fill="none" stroke={ink} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />

      {/* Cooler Visor */}
      {profile.visorMask && (
        <path d="M -14 10 L 14 10 L 9 23 L -9 23 Z" fill="#F8FAFC" stroke={ink} strokeWidth="1.6" />
      )}

      {/* Scouter */}
      {scouterStyle && scouterStyle !== 'none' && !profile.visorMask && (
        <g>
          <path d="M 14 -2 L 22 -4 L 22 9 L 15 9 Z" fill="#64748B" stroke={ink} strokeWidth="1.2" />
          <polygon points="2,1 16,1 15,9 3,9" fill={scouterColor} fillOpacity="0.68" stroke="#F8FAFC" strokeWidth="1.1" />
        </g>
      )}

      {/* Mouth */}
      {!profile.visorMask && (
        pose === 'SLEEP' ? (
          <path d="M -4 15 Q 0 18 4 15" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
        ) : isTransformPose || pose === 'GRAVITY' || pose === 'STRIKE' ? (
          <path d="M -6 15 Q 0 13 6 15 L 5 19 Q 0 21 -5 19 Z" fill="#FFFFFF" stroke={ink} strokeWidth="1.4" />
        ) : (
          <path
            d={alignment === 'EVIL' ? 'M -6 16 Q 1 13 7 17' : 'M -5 16 L 5 15'}
            fill="none"
            stroke={ink}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        )
      )}
    </g>
  );

  // Detailed Fist / Hand helper
  const renderFist = (x: number, y: number, r = 9, angle = 0) => (
    <g transform={`translate(${x}, ${y}) rotate(${angle})`}>
      <rect x={-r} y={-r * 0.85} width={r * 2} height={r * 1.7} rx={r * 0.48} fill={skinPalette.skin} stroke={ink} strokeWidth="1.8" />
      <path d={`M ${-r * 0.45} ${-r * 0.8} L ${-r * 0.45} ${r * 0.15} M 0 ${-r * 0.8} L 0 ${r * 0.2} M ${r * 0.45} ${-r * 0.8} L ${r * 0.45} ${r * 0.15}`} stroke={ink} strokeWidth="1.1" opacity="0.65" />
    </g>
  );

  // Wide Martial Arts Legs + Boots (for standing & dynamic poses)
  const renderWideMartialLegs = (crouchDrop = 0) => {
    const hipY = 178 + crouchDrop;
    const kneeY = 224 + crouchDrop * 0.6;
    const bootTopY = 248;
    const floorY = 286;
    const legSkin = bootStyle === 'none' ? skinPalette.skin : bootColor;

    return (
      <g>
        {/* Left Leg (wide bent stance) */}
        <path
          d={`M 134 ${hipY} L 100 ${kneeY} L 96 ${bootTopY} L 122 ${bootTopY} L 130 ${kneeY + 4} L 156 ${hipY + 12} Z`}
          fill={outfit.primary}
          stroke={ink}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d={`M 110 ${hipY + 24} L 128 ${hipY + 18} M 104 ${kneeY} L 124 ${kneeY - 8}`} stroke={ink} strokeWidth="1.4" opacity="0.55" />
        {/* Left Boot */}
        <path
          d={`M 94 ${bootTopY} L 123 ${bootTopY} L 124 ${floorY} L 82 ${floorY} C 82 ${floorY - 12}, 92 ${bootTopY + 12}, 94 ${bootTopY} Z`}
          fill={legSkin}
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {bootStyle === 'saiyan_boots' && (
          <rect x="92" y={bootTopY - 2} width="32" height="9" rx="2" fill="#F8FAFC" stroke={ink} strokeWidth="1.4" />
        )}

        {/* Right Leg (wide braced stance) */}
        <path
          d={`M 186 ${hipY} L 222 ${kneeY} L 226 ${bootTopY} L 198 ${bootTopY} L 190 ${kneeY + 4} L 164 ${hipY + 12} Z`}
          fill={outfit.primary}
          stroke={ink}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path d={`M 192 ${hipY + 18} L 212 ${hipY + 26} M 196 ${kneeY - 6} L 216 ${kneeY + 2}`} stroke={ink} strokeWidth="1.4" opacity="0.55" />
        {/* Right Boot */}
        <path
          d={`M 197 ${bootTopY} L 227 ${bootTopY} C 230 ${bootTopY + 14}, 240 ${floorY - 12}, 240 ${floorY} L 196 ${floorY} Z`}
          fill={legSkin}
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {bootStyle === 'saiyan_boots' && (
          <rect x="196" y={bootTopY - 2} width="32" height="9" rx="2" fill="#F8FAFC" stroke={ink} strokeWidth="1.4" />
        )}
      </g>
    );
  };

  // Sculpted V-Taper Martial Arts Torso
  const renderAnimeTorso = (dropY = 0) => {
    const chestFill = profile.ssj4Fur ? '#DC2626' : outfit.primary;
    const y0 = 92 + dropY;
    return (
      <g>
        {/* Android Wings */}
        {profile.wings && (
          <>
            <path d={`M 134 ${y0 + 14} L 76 ${y0 + 46} L 106 ${y0 + 102} L 140 ${y0 + 74} Z`} fill="#0F172A" stroke={ink} strokeWidth="1.8" />
            <path d={`M 186 ${y0 + 14} L 244 ${y0 + 46} L 214 ${y0 + 102} L 180 ${y0 + 74} Z`} fill="#0F172A" stroke={ink} strokeWidth="1.8" />
          </>
        )}

        {/* Saiyan / SSJ4 Tail */}
        {(raceId === 'saiyan' || raceId === 'half_saiyan' || profile.tailColor) && (
          <path
            d={`M 184 ${y0 + 82} C 234 ${y0 + 86}, 246 ${y0 + 46}, 224 ${y0 + 28}`}
            fill="none"
            stroke={profile.tailColor || profile.hairColor}
            strokeWidth="7.5"
            strokeLinecap="round"
          />
        )}

        {/* Gi Tunic / Chest */}
        <path
          d={`M 118 ${y0 + 4} L 144 ${y0 - 4} L 176 ${y0 - 4} L 202 ${y0 + 4} L 188 ${y0 + 74} L 194 ${y0 + 98} L 126 ${y0 + 98} L 132 ${y0 + 74} Z`}
          fill={chestFill}
          stroke={ink}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Cel-shading right shadow + Gi fold lines */}
        <path
          d={`M 176 ${y0 - 4} L 202 ${y0 + 4} L 188 ${y0 + 74} L 172 ${y0 + 74} Z`}
          fill={ink}
          opacity="0.22"
        />
        <path d={`M 138 ${y0 + 28} L 154 ${y0 + 54} M 182 ${y0 + 26} L 166 ${y0 + 54}`} stroke={ink} strokeWidth="1.4" opacity="0.5" />

        {/* V-Neck Undershirt + Muscular Pecs */}
        {profile.ssj4Fur ? (
          <g>
            <path d={`M 142 ${y0 + 2} L 178 ${y0 + 2} L 172 ${y0 + 74} L 148 ${y0 + 74} Z`} fill={skinPalette.skin} stroke={ink} strokeWidth="1.5" />
            <path d={`M 145 ${y0 + 24} Q 160 ${y0 + 30} 175 ${y0 + 24} M 160 ${y0 + 6} L 160 ${y0 + 66}`} stroke={ink} strokeWidth="1.3" opacity="0.65" />
          </g>
        ) : (
          <g>
            {/* Exposed chest V */}
            <polygon points={`144,${y0 - 2} 176,${y0 - 2} 160,${y0 + 30}`} fill={skinPalette.skin} stroke={ink} strokeWidth="1.5" />
            {/* Undershirt band */}
            <polygon points={`145,${y0 + 8} 175,${y0 + 8} 160,${y0 + 38}`} fill={outfit.trim} stroke={ink} strokeWidth="1.5" />
            {/* Gi lapel overlap */}
            <path d={`M 138 ${y0} L 160 ${y0 + 44} L 182 ${y0}`} fill="none" stroke={outfit.trim} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {/* Majin Absorbed Vests */}
        {profile.majinVest === 'METAMORAN' && (
          <>
            <path d={`M 122 ${y0} L 148 ${y0} L 150 ${y0 + 54} L 130 ${y0 + 54} Z`} fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
            <path d={`M 198 ${y0} L 172 ${y0} L 170 ${y0 + 54} L 190 ${y0 + 54} Z`} fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
          </>
        )}
        {profile.majinVest === 'GI' && (
          <path d={`M 124 ${y0} L 196 ${y0} L 186 ${y0 + 72} L 134 ${y0 + 72} Z`} fill="#EA580C" stroke={ink} strokeWidth="1.8" />
        )}

        {/* Saiyan Battle Armor Overlay */}
        {saiyanArmorStyle && saiyanArmorStyle !== 'none' && !profile.ssj4Fur && (
          <g>
            <path
              d={`M 124 ${y0 + 2} L 196 ${y0 + 2} L 186 ${y0 + 70} L 134 ${y0 + 70} Z`}
              fill={saiyanArmorColor}
              stroke={ink}
              strokeWidth="2"
            />
            <rect x="138" y={y0 + 4} width="12" height="24" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.4" />
            <rect x="170" y={y0 + 4} width="12" height="24" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.4" />
            <path d={`M 142 ${y0 + 40} L 178 ${y0 + 40} M 144 ${y0 + 52} L 176 ${y0 + 52}`} stroke={ink} strokeWidth="1.4" opacity="0.5" />
            {saiyanArmorStyle === 'armor_shoulder_pads' && (
              <>
                <path d={`M 102 ${y0 + 12} L 128 ${y0 - 8} L 136 ${y0 + 16} Z`} fill={saiyanArmorColor} stroke={ink} strokeWidth="1.8" />
                <path d={`M 218 ${y0 + 12} L 192 ${y0 - 8} L 184 ${y0 + 16} Z`} fill={saiyanArmorColor} stroke={ink} strokeWidth="1.8" />
              </>
            )}
          </g>
        )}

        {/* Sash Belt + Fluttering Ends */}
        <path
          d={`M 131 ${y0 + 68} L 189 ${y0 + 68} L 191 ${y0 + 81} L 129 ${y0 + 81} Z`}
          fill={outfit.belt}
          stroke={ink}
          strokeWidth="1.8"
        />
        <circle cx="160" cy={y0 + 75} r="6.5" fill={outfit.belt} stroke={ink} strokeWidth="1.6" />
        <path d={`M 155 ${y0 + 80} L 144 ${y0 + 112} L 154 ${y0 + 114} L 160 ${y0 + 82}`} fill={outfit.belt} stroke={ink} strokeWidth="1.6" />
        <path d={`M 164 ${y0 + 80} L 178 ${y0 + 108} L 168 ${y0 + 112} L 160 ${y0 + 82}`} fill={outfit.belt} stroke={ink} strokeWidth="1.6" />
      </g>
    );
  };

  // Muscular Bent Martial-Arts Arms per Pose
  const renderAnimeArms = (dropY = 0) => {
    const armSkin = profile.ssj4Fur ? '#DC2626' : skinPalette.skin;
    const y0 = 98 + dropY;
    const wb = (x: number, y: number, w: number, h: number, rot = 0) =>
      wristbandStyle && wristbandStyle !== 'none' ? (
        <rect x={x} y={y} width={w} height={h} rx="2" transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`} fill={wristbandColor} stroke={ink} strokeWidth="1.3" />
      ) : null;

    if (pose === 'WEIGHTS') {
      return (
        <g className="animate-barbell-press">
          {/* Left & Right muscular arms angled up holding heavy bar */}
          <path d={`M 122 ${y0} L 96 ${y0 - 20} L 96 ${y0 - 52} L 114 ${y0 - 52} L 116 ${y0 - 24} L 130 ${y0 + 10} Z`} fill={armSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <path d={`M 198 ${y0} L 224 ${y0 - 20} L 224 ${y0 - 52} L 206 ${y0 - 52} L 204 ${y0 - 24} L 190 ${y0 + 10} Z`} fill={armSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          {wb(95, y0 - 44, 19, 11)}
          {wb(206, y0 - 44, 19, 11)}
          {/* Slightly bent heavy steel barbell */}
          <path d="M 38 42 Q 160 47 282 42" fill="none" stroke="#CBD5E1" strokeWidth="7" strokeLinecap="round" />
          <path d="M 38 42 Q 160 47 282 42" fill="none" stroke={ink} strokeWidth="1.5" opacity="0.5" />
          {/* Left Gravity Plates */}
          {Array.from({ length: plateCount }).map((_, i) => (
            <rect
              key={`lp-${i}`}
              x={44 + i * 11}
              y={42 - plateHalfH + i * 2}
              width="9"
              height={(plateHalfH - i * 2) * 2}
              rx="2.5"
              fill={weightLbs >= 50000 ? '#F59E0B' : '#334155'}
              stroke={ink}
              strokeWidth="1.6"
            />
          ))}
          {/* Right Gravity Plates */}
          {Array.from({ length: plateCount }).map((_, i) => (
            <rect
              key={`rp-${i}`}
              x={267 - i * 11}
              y={42 - plateHalfH + i * 2}
              width="9"
              height={(plateHalfH - i * 2) * 2}
              rx="2.5"
              fill={weightLbs >= 50000 ? '#F59E0B' : '#334155'}
              stroke={ink}
              strokeWidth="1.6"
            />
          ))}
          {renderFist(105, y0 - 56, 8.5, 0)}
          {renderFist(215, y0 - 56, 8.5, 0)}
        </g>
      );
    }

    if (pose === 'STRIKE') {
      return (
        <g>
          {/* Rear braced left arm */}
          <path d={`M 122 ${y0} L 92 ${y0 + 24} L 116 ${y0 + 44} L 126 ${y0 + 32} L 112 ${y0 + 20} L 132 ${y0 + 14} Z`} fill={armSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          {wb(108, y0 + 30, 14, 11, 35)}
          {renderFist(124, y0 + 40, 8.5, 25)}
          {/* Forward Explosive Punching Right Arm */}
          <path d={`M 194 ${y0} L 266 ${y0 + 4} L 266 ${y0 + 24} L 188 ${y0 + 20} Z`} fill={armSkin} stroke={ink} strokeWidth="2.1" strokeLinejoin="round" />
          {wb(244, y0 + 3, 14, 22)}
          {renderFist(272, y0 + 14, 12, 0)}
          {/* Impact Shockwave Cone & Speed Lines */}
          <ellipse cx="284" cy={y0 + 14} rx="10" ry="24" fill="none" stroke={auraSec} strokeWidth="2.5" opacity="0.85" />
          <path d={`M 262 ${y0 - 12} L 310 ${y0 - 22} M 278 ${y0 + 14} L 316 ${y0 + 14} M 262 ${y0 + 38} L 308 ${y0 + 46}`} stroke={auraHex} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    }

    if (pose === 'KI_CHARGE') {
      return (
        <g>
          {/* Both arms cupped to the right hip charging Ki */}
          <path d={`M 124 ${y0} L 124 ${y0 + 44} L 166 ${y0 + 54} L 172 ${y0 + 40} L 140 ${y0 + 34} L 138 ${y0 + 12} Z`} fill={armSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <path d={`M 196 ${y0} L 204 ${y0 + 36} L 176 ${y0 + 48} L 170 ${y0 + 34} L 188 ${y0 + 26} L 182 ${y0 + 10} Z`} fill={armSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          {wb(156, y0 + 40, 13, 13)}
          {/* Blazing Kamehameha Energy Core */}
          <g className="animate-ki-pulse" filter={`url(#glow-${uid})`}>
            <circle cx="176" cy={y0 + 44} r="28" fill={auraHex} fillOpacity="0.48" />
            <circle cx="176" cy={y0 + 44} r="17" fill={auraSec} fillOpacity="0.92" />
            <circle cx="176" cy={y0 + 44} r="8" fill="#FFFFFF" />
          </g>
          <path d={`M 142 ${y0 + 44} L 210 ${y0 + 44} M 176 ${y0 + 10} L 176 ${y0 + 78}`} stroke="#FFFFFF" strokeWidth="2" opacity="0.75" strokeLinecap="round" />
        </g>
      );
    }

    if (pose === 'TRANSFORMING' || pose === 'GRAVITY') {
      return (
        <g>
          {/* Arms braced out & tensed */}
          <path d={`M 122 ${y0} L 84 ${y0 + 22} L 74 ${y0 + 56} L 92 ${y0 + 60} L 102 ${y0 + 32} L 130 ${y0 + 16} Z`} fill={armSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <path d={`M 198 ${y0} L 236 ${y0 + 22} L 246 ${y0 + 56} L 228 ${y0 + 60} L 218 ${y0 + 32} L 190 ${y0 + 16} Z`} fill={armSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          {wb(76, y0 + 46, 17, 11, 16)}
          {wb(227, y0 + 46, 17, 11, -16)}
          {renderFist(80, y0 + 64, 9, 15)}
          {renderFist(240, y0 + 64, 9, -15)}
        </g>
      );
    }

    // Classic DBZ Guard Combat Stance (left arm cocked at hip, right lead fist raised forward!)
    return (
      <g>
        {/* Rear Left Arm cocked at waist */}
        <path d={`M 122 ${y0} L 94 ${y0 + 22} L 106 ${y0 + 52} L 122 ${y0 + 44} L 114 ${y0 + 24} L 132 ${y0 + 14} Z`} fill={armSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        {wb(103, y0 + 38, 16, 10, -25)}
        {renderFist(114, y0 + 52, 8.8, -15)}

        {/* Lead Right Arm raised in martial guard */}
        <path d={`M 198 ${y0} L 226 ${y0 + 22} L 236 ${y0 - 12} L 218 ${y0 - 14} L 212 ${y0 + 8} L 190 ${y0 + 14} Z`} fill={armSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        {wb(218, y0 - 10, 17, 10, 10)}
        {renderFist(227, y0 - 18, 9.2, 8)}

        {profile.fourArms && (
          <>
            <path d={`M 118 ${y0 + 16} L 78 ${y0 + 34} L 70 ${y0 + 62} L 86 ${y0 + 66} L 94 ${y0 + 42} L 126 ${y0 + 28} Z`} fill={armSkin} stroke={ink} strokeWidth="1.8" />
            <path d={`M 202 ${y0 + 16} L 242 ${y0 + 34} L 250 ${y0 + 62} L 234 ${y0 + 66} L 226 ${y0 + 42} L 194 ${y0 + 28} Z`} fill={armSkin} stroke={ink} strokeWidth="1.8" />
            {renderFist(76, y0 + 68, 8, 10)}
            {renderFist(244, y0 + 68, 8, -10)}
          </>
        )}
      </g>
    );
  };

  // Floor & Hover Special Poses
  const renderSpecialPose = () => {
    const armSkin = profile.ssj4Fur ? '#DC2626' : skinPalette.skin;
    const chestFill = profile.ssj4Fur ? '#DC2626' : outfit.primary;

    if (pose === 'PUSHUPS') {
      return (
        <g>
          {/* Chamber Floor Mat */}
          <rect x="34" y="276" width="252" height="12" rx="4" fill="#1E293B" stroke={ink} strokeWidth="1.6" />
          <g className="animate-pushup-bob">
            {/* Boots & Horizontal Legs */}
            <path d="M 46 232 L 74 232 L 72 268 L 52 268 Z" fill={bootStyle === 'none' ? skinPalette.skin : bootColor} stroke={ink} strokeWidth="2" />
            <path d="M 64 218 L 136 206 L 140 232 L 66 244 Z" fill={outfit.primary} stroke={ink} strokeWidth="2" />
            {/* Torso */}
            <path d="M 128 202 L 204 190 L 208 226 L 134 234 Z" fill={chestFill} stroke={ink} strokeWidth="2" />
            {/* Belt Accent */}
            <rect x="132" y="200" width="10" height="34" transform="rotate(-7 137 217)" fill={outfit.belt} stroke={ink} strokeWidth="1.4" />
            {/* Flexed Support Arm */}
            <path d="M 186 212 L 196 244 L 196 274 L 214 274 L 214 240 L 204 206 Z" fill={armSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
            {wristbandStyle !== 'none' && (
              <rect x="195" y="256" width="20" height="10" fill={wristbandColor} stroke={ink} strokeWidth="1.3" />
            )}
            {/* Head looking forward */}
            {renderAnimeHead(226, 188, 0.94, 8)}
          </g>
        </g>
      );
    }

    if (pose === 'SITUPS') {
      return (
        <g>
          <rect x="34" y="276" width="252" height="12" rx="4" fill="#1E293B" stroke={ink} strokeWidth="1.6" />
          {/* Anchored Bent Legs */}
          <path d="M 142 264 L 192 212 L 236 266 L 212 272 L 190 238 L 160 274 Z" fill={outfit.primary} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
          <path d="M 218 258 L 246 258 L 248 276 L 214 276 Z" fill={bootStyle === 'none' ? skinPalette.skin : bootColor} stroke={ink} strokeWidth="1.8" />
          {/* Crunching Torso + Head */}
          <g className="animate-situp-crunch">
            <path d="M 126 184 L 158 184 L 162 266 L 122 266 Z" fill={chestFill} stroke={ink} strokeWidth="2" />
            <path d="M 126 196 L 106 168 L 124 156 L 136 176" fill={armSkin} stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
            {renderAnimeHead(138, 152, 0.92, -12)}
          </g>
        </g>
      );
    }

    if (pose === 'MEDITATE') {
      return (
        <g className="animate-aura-float">
          {/* Levitating Ki Floor Rings */}
          <ellipse cx="160" cy="248" rx="84" ry="15" fill="none" stroke={auraHex} strokeWidth="2.5" strokeDasharray="10 6" opacity="0.85" />
          <ellipse cx="160" cy="248" rx="58" ry="10" fill={auraHex} fillOpacity="0.18" />
          {/* Crossed Legs */}
          <path d="M 102 222 C 110 202, 210 202, 218 222 C 218 238, 102 238, 102 222 Z" fill={outfit.primary} stroke={ink} strokeWidth="2.2" />
          <path d="M 114 218 Q 160 230 206 218" fill="none" stroke={ink} strokeWidth="1.5" opacity="0.6" />
          {/* Torso */}
          {renderAnimeTorso(20)}
          {/* Folded Arms */}
          <path d="M 124 122 L 102 156 L 138 182 L 146 168 L 122 152 L 134 134 Z" fill={armSkin} stroke={ink} strokeWidth="2" />
          <path d="M 196 122 L 218 156 L 182 182 L 174 168 L 198 152 L 186 134 Z" fill={armSkin} stroke={ink} strokeWidth="2" />
          {renderAnimeHead(160, 82, 1, 0)}
        </g>
      );
    }

    if (pose === 'SLEEP') {
      const legSkin = bootStyle === 'none' ? skinPalette.skin : bootColor;
      return (
        <g>
          {/* Capsule Rest Mat & Soft Pillow */}
          <rect x="26" y="254" width="268" height="22" rx="8" fill="#1E293B" stroke={ink} strokeWidth="2" />
          <rect x="34" y="250" width="252" height="10" rx="4" fill="#334155" stroke={ink} strokeWidth="1.4" />
          <ellipse cx="74" cy="244" rx="28" ry="11" fill="#E2E8F0" stroke={ink} strokeWidth="1.8" />
          <path d="M 52 244 Q 74 249 96 244" fill="none" stroke="#94A3B8" strokeWidth="1.4" />

          {/* Reclined Sleeping Warrior Body */}
          <g className="animate-sleep-breathe">
            {/* Boots / Feet stretched to the right */}
            <path d="M 248 228 L 274 226 C 280 232, 280 250, 272 252 L 246 250 Z" fill={legSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
            <path d="M 242 234 L 266 234 C 272 240, 272 254, 264 256 L 240 254 Z" fill={legSkin} stroke={ink} strokeWidth="2" strokeLinejoin="round" />

            {/* Relaxed Legs slightly bent */}
            <path d="M 176 226 L 218 214 L 250 232 L 246 252 L 214 238 L 174 250 Z" fill={outfit.primary} stroke={ink} strokeWidth="2.1" strokeLinejoin="round" />
            {/* Blanket / Gi Waist Sash */}
            <rect x="166" y="222" width="12" height="30" rx="3" fill={outfit.belt} stroke={ink} strokeWidth="1.6" />

            {/* Reclined Torso */}
            <path d="M 102 222 L 170 220 L 172 254 L 100 252 Z" fill={chestFill} stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M 114 232 L 154 234 M 120 244 L 158 244" stroke={ink} strokeWidth="1.3" opacity="0.45" />

            {/* Relaxed Arm resting across torso & behind head */}
            <path d="M 106 224 L 82 212 L 66 224 L 74 232 L 88 224 L 104 234 Z" fill={armSkin} stroke={ink} strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M 122 234 L 156 238 L 166 248 L 152 254 L 122 248 Z" fill={armSkin} stroke={ink} strokeWidth="1.9" strokeLinejoin="round" />

            {/* Resting Head on Pillow */}
            {renderAnimeHead(78, 224, 0.94, -76)}
          </g>

          {/* Floating Sleep Zzz Bubbles */}
          <g className="animate-sleep-zzz" fill="#93C5FD" fontWeight="800" fontFamily="monospace">
            <text x="96" y="184" fontSize="18">Z</text>
            <text x="114" y="164" fontSize="14" opacity="0.85">z</text>
            <text x="128" y="148" fontSize="11" opacity="0.7">z</text>
          </g>
        </g>
      );
    }

    return null;
  };

  return (
    <svg
      viewBox="0 0 320 305"
      role="img"
      aria-label={`${player.warriorName} (${form.name})`}
      className={`select-none ${compact ? 'h-full w-full' : 'h-full w-full max-w-[300px]'} ${className}`}
    >
      <defs>
        <linearGradient id={`aura-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={auraHex} stopOpacity="0.65" />
          <stop offset="55%" stopColor={auraSec} stopOpacity="0.4" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
        </linearGradient>
        <filter id={`glow-${uid}`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Chamber Floor Perspective Shadow */}
      <ellipse
        cx="160"
        cy="288"
        rx={Math.round(78 * widthScale)}
        ry="12"
        fill="rgba(2, 6, 23, 0.8)"
      />

      {/* Jagged Anime Ki Aura Flames */}
      {showAuraFlames && (
        <g filter={`url(#glow-${uid})`}>
          <path
            d={`M 86 284 L 74 206 L 90 198 L 68 134 L 98 122 L 90 54 L 130 62 L 160 6 L 190 62 L 230 54 L 222 122 L 252 134 L 230 198 L 246 206 L 234 284 Z`}
            fill={`url(#aura-${uid})`}
            opacity={isTransformPose ? 0.95 : 0.72 * profile.auraIntensity}
          />
          <path
            d={`M 106 284 L 98 214 L 114 146 L 132 82 L 160 28 L 188 82 L 206 146 L 222 214 L 214 284 Z`}
            fill={auraSec}
            opacity={isTransformPose ? 0.35 : 0.18}
          />
        </g>
      )}

      {/* Transformation Surge Pillar & Floating Debris */}
      {isTransformPose && (
        <g>
          <ellipse cx="160" cy="155" rx="92" ry="138" fill="none" stroke={auraSec} strokeWidth="2.5" strokeDasharray="14 8" opacity="0.7" />
          <polygon points="62,272 72,262 80,274" fill="#475569" stroke={ink} strokeWidth="1.2" />
          <polygon points="246,266 258,256 264,270" fill="#475569" stroke={ink} strokeWidth="1.2" />
          <polygon points="84,218 92,210 96,222" fill="#64748B" stroke={ink} strokeWidth="1.1" />
        </g>
      )}

      {/* Bio-Electric Lightning Bolts */}
      {(form.hasLightning || isTransformPose) && (
        <g stroke={auraSec} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" filter={`url(#glow-${uid})`}>
          <polyline points="72,204 94,168 78,158 104,118" />
          <polyline points="248,196 226,162 242,150 216,112" />
          <polyline points="104,64 122,40 112,28" />
        </g>
      )}

      {/* Gravity Strain Waves */}
      {pose === 'GRAVITY' && (
        <g stroke="#C084FC" strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.88">
          <path d="M 64 46 L 64 106 M 54 94 L 64 106 L 74 94" />
          <path d="M 256 46 L 256 106 M 246 94 L 256 106 L 266 94" />
          <ellipse cx="160" cy="286" rx="98" ry="14" strokeOpacity="0.55" />
        </g>
      )}

      {/* Speed Dash Ghost Afterimages */}
      {pose === 'SPEED' && (
        <g>
          <g transform="translate(-44, 2)" opacity="0.22">
            <circle cx="160" cy="64" r="24" fill={auraHex} />
            <path d="M 122 96 L 198 96 L 220 278 L 100 278 Z" fill={auraHex} />
          </g>
          <g transform="translate(42, -2)" opacity="0.34">
            <circle cx="160" cy="64" r="24" fill={auraSec} />
            <path d="M 122 96 L 198 96 L 220 278 L 100 278 Z" fill={auraSec} />
          </g>
          <path d="M 28 118 L 96 118 M 18 164 L 84 164 M 234 136 L 300 136" stroke={auraSec} strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
        </g>
      )}

      {/* Main Warrior Body Scaled to Custom Proportions */}
      <g
        transform={`translate(160, 286) scale(${widthScale}, ${heightScale}) translate(-160, -286)`}
      >
        {pose === 'PUSHUPS' || pose === 'SITUPS' || pose === 'MEDITATE' || pose === 'SLEEP' ? (
          renderSpecialPose()
        ) : (
          <g className={poseAnimClass}>
            {renderWideMartialLegs(pose === 'GRAVITY' || pose === 'KI_CHARGE' ? 10 : 0)}
            {renderAnimeTorso(pose === 'GRAVITY' || pose === 'KI_CHARGE' ? 10 : 0)}
            {renderAnimeArms(pose === 'GRAVITY' || pose === 'KI_CHARGE' ? 10 : 0)}
            {renderAnimeHead(
              160,
              pose === 'GRAVITY' || pose === 'KI_CHARGE' ? 72 : 62,
              1,
              pose === 'STRIKE' ? 6 : pose === 'TRANSFORMING' ? -5 : 0
            )}
          </g>
        )}
      </g>
    </svg>
  );
};
