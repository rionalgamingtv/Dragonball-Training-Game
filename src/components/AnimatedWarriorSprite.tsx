import React, { useId } from 'react';
import { clampHeightCm, clampWeightLbs, getOutfitPantsColor } from '../data/characterCreationData';
import { getEffectiveChamberClothing } from '../data/gameData';
import {
  GravityChamberClothing,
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
  inGravityChamber?: boolean;
  clothingOverride?: GravityChamberClothing;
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
  inGravityChamber = false,
  clothingOverride,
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

  const outfitStyle = player.outfitStyle ?? 'turtle_gi';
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

  const isGravityPhysique = Boolean(
    inGravityChamber ||
      pose === 'GRAVITY' ||
      pose === 'WEIGHTS' ||
      pose === 'PUSHUPS' ||
      pose === 'SITUPS'
  );

  const chamberCloth = getEffectiveChamberClothing(player);
  const customCloth = clothingOverride ?? (inGravityChamber ? chamberCloth : null);
  const showShirt = customCloth ? customCloth.shirt : !isGravityPhysique;
  const showArmor = customCloth
    ? customCloth.armor && !profile.ssj4Fur
    : Boolean(saiyanArmorStyle && saiyanArmorStyle !== 'none' && !profile.ssj4Fur);
  const effectiveArmorStyle =
    showArmor && (!saiyanArmorStyle || saiyanArmorStyle === 'none')
      ? 'armor_classic'
      : saiyanArmorStyle;
  const showShorts = customCloth ? customCloth.shortsMode : false;
  const showWristbands = customCloth
    ? customCloth.wristbands
    : Boolean(wristbandStyle && wristbandStyle !== 'none');
  const showBoots = customCloth
    ? customCloth.boots
    : Boolean(bootStyle && bootStyle !== 'none');
  const effectiveBootStyle =
    showBoots && (!bootStyle || bootStyle === 'none') ? 'martial_boots' : bootStyle;
  const showScouter = customCloth
    ? customCloth.scouter
    : Boolean(scouterStyle && scouterStyle !== 'none');
  const hasMajinVest = Boolean(profile.majinVest && profile.majinVest !== 'NONE');
  const useBareUpperBody = !showShirt && !showArmor && !hasMajinVest && !profile.ssj4Fur;

  const auraHex = form.auraColor;
  const auraSec = form.auraSecondary || form.auraColor;
  const isTransformPose = pose === 'TRANSFORMING';
  const showAuraFlames = (form.multiplier > 1 || isTransformPose || pose === 'KI_CHARGE') && pose !== 'SLEEP';
  const ink = '#090D16';
  const isDarkSkin = skinPalette.skin === '#1E293B' || skinPalette.skin === '#0F172A';
  const muscleShadow = skinPalette.shade;
  const muscleRim = isDarkSkin ? '#94A3B8' : '#FFFFFF';
  const muscleRimOpacity = isDarkSkin ? 0.34 : 0.28;
  const muscleStroke = isDarkSkin ? '#020617' : ink;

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

  const renderBackHair = (
    cx = 160,
    cy = 62,
    scale = 1,
    tiltDeg = 0,
    isHorizontalBack = false
  ) => {
    const hasBackHair =
      profile.hairVariant === 'SSJ3_LONG' ||
      profile.hairVariant === 'SSJ4_WILD' ||
      (isHumanoidHairRace && gender === 'FEMALE');
    if (!hasBackHair) return null;

    return (
      <g transform={`translate(${cx}, ${cy}) rotate(${tiltDeg}) scale(${scale})`}>
        {profile.hairVariant === 'SSJ3_LONG' && (
          <g transform={isHorizontalBack ? 'translate(0, -8) rotate(-72) translate(0, 8)' : undefined}>
            {/* Massive SSJ3 Back Mane flaring wide behind shoulders & down the back */}
            <path
              d="M -22 -24 L -48 -34 L -38 -10 L -68 18 L -50 38 L -74 78 L -52 96 L -64 144 L -38 134 L -46 178 L -18 156 L 0 188 L 18 156 L 46 178 L 38 134 L 64 144 L 52 96 L 74 78 L 50 38 L 68 18 L 38 -10 L 48 -34 L 22 -24 Z"
              fill={profile.hairColor}
              stroke={ink}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Deep golden shadow layer under the flowing mane */}
            <path
              d="M -50 38 L -64 76 L -46 94 L -56 136 L -34 128 L -40 166 L -18 148 L 0 174 L 18 148 L 40 166 L 34 128 L 56 136 L 46 94 L 64 76 L 50 38 Z"
              fill="#D97706"
              opacity="0.34"
            />
            {/* Sharp cel-shaded highlight streaks along the sweeping back locks */}
            <path
              d="M -42 12 L -58 72 L -44 86 M -48 104 L -54 134 M 42 12 L 58 72 L 44 86 M 48 104 L 54 134 M -32 140 L -38 162 M 32 140 L 38 162"
              fill="none"
              stroke={profile.hairHighlight}
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.82"
            />
          </g>
        )}
        {profile.hairVariant === 'SSJ4_WILD' && (
          <path
            d="M -28 -8 L -48 24 L -34 34 L -42 70 L 42 70 L 34 34 L 48 24 L 28 -8 Z"
            fill={profile.hairColor}
            stroke={ink}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        )}
        {isHumanoidHairRace && gender === 'FEMALE' && profile.hairVariant !== 'SSJ3_LONG' && (
          <path
            d="M -24 -4 C -36 22, -38 56, -24 72 L 24 72 C 38 56, 36 22, 24 -4 Z"
            fill={profile.hairColor}
            stroke={ink}
            strokeWidth="1.8"
          />
        )}
      </g>
    );
  };

  const renderAnimeHead = (cx = 160, cy = 62, scale = 1, tiltDeg = 0) => (
    <g transform={`translate(${cx}, ${cy}) rotate(${tiltDeg}) scale(${scale})`}>
      {/* Muscular Neck, Flared Traps, Sternocleidomastoid Tendons & Collarbones */}
      <path
        d={
          isGravityPhysique
            ? 'M -13 15 Q -16 27 -24 38 L 24 38 Q 16 27 13 15 Z'
            : 'M -11 16 Q -13 26 -17 36 L 17 36 Q 13 26 11 16 Z'
        }
        fill={skinPalette.shade}
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d={
          isGravityPhysique
            ? 'M -10 18 L -3 34 M 10 18 L 3 34 M 0 23 L 0 34 M -15 29 Q -19 33 -22 36 M 15 29 Q 19 33 22 36'
            : 'M -6 22 L -2 31 M 6 22 L 2 31'
        }
        stroke={muscleStroke}
        strokeWidth={isGravityPhysique ? '1.5' : '1.2'}
        opacity={isGravityPhysique ? '0.72' : '0.55'}
        strokeLinecap="round"
      />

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
                : profile.hairVariant === 'SSJ3_LONG'
                ? 'M -22 -8 L -48 -24 L -26 -24 L -40 -54 L -14 -36 L -2 -68 L 12 -36 L 38 -56 L 26 -24 L 50 -24 L 22 -8 C 14 -20, -14 -20, -22 -8 Z'
                : profile.hairVariant === 'SPIKY' || profile.hairVariant === 'SSJ2'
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
              profile.hairVariant === 'SSJ3_LONG'
                ? 'M -10 -18 L -14 -7 L -5 -12 L 0 5 L 6 -12 L 14 -7 L 10 -18 Z'
                : profile.hairVariant === 'SSJ2' || profile.hairVariant === 'BEAST_TALL'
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
          {/* Angry V-brow lines (SSJ3 uses protruding skin brow ridge instead of hair eyebrows) */}
          {profile.noBrows ? (
            <>
              <path
                d="M -16 -3 Q -9 -5 -2 0 L -3 2 L -15 0 Z"
                fill={skinPalette.shade}
                stroke={ink}
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              <path
                d="M 16 -3 Q 9 -5 2 0 L 3 2 L 15 0 Z"
                fill={skinPalette.shade}
                stroke={ink}
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <path
              d="M -15 -2 L -3 2 L -1 0 M 15 -2 L 3 2 L 1 0"
              fill="none"
              stroke={profile.hairColor}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          )}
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
      {showScouter && !profile.visorMask && (
        <g>
          <path d="M 14 -2 L 22 -4 L 22 9 L 15 9 Z" fill="#64748B" stroke={ink} strokeWidth="1.2" />
          <polygon points="2,1 16,1 15,9 3,9" fill={scouterColor} fillOpacity="0.68" stroke="#F8FAFC" strokeWidth="1.1" />
        </g>
      )}

      {/* Mouth & Gravity Sweat Exertion Details */}
      {!profile.visorMask && (
        pose === 'SLEEP' ? (
          <path d="M -4 15 Q 0 18 4 15" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
        ) : isTransformPose || pose === 'GRAVITY' || pose === 'STRIKE' || pose === 'WEIGHTS' ? (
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

      {/* Exertion Sweat Drop & Cheek Strain Lines inside Gravity Chamber */}
      {isGravityPhysique && pose !== 'SLEEP' && pose !== 'MEDITATE' && (
        <g>
          {(pose === 'GRAVITY' || pose === 'WEIGHTS' || pose === 'PUSHUPS' || pose === 'SITUPS') && (
            <>
              <path
                d="M -14 10 Q -10 13 -12 16 M 14 10 Q 10 13 12 16"
                fill="none"
                stroke={muscleStroke}
                strokeWidth="1.15"
                opacity="0.55"
                strokeLinecap="round"
              />
              <path
                d="M 14 -6 C 17 -1, 17 3, 14 4 C 11 3, 11 -1, 14 -6 Z"
                fill="#BAE6FD"
                stroke="#0284C7"
                strokeWidth="1"
              />
            </>
          )}
        </g>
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

  // Wide Martial Arts Legs + Sculpted Quads, Calves, Knees & Anatomical Bare Feet
  const renderWideMartialLegs = (crouchDrop = 0) => {
    const hipY = 178 + crouchDrop;
    const kneeY = 224 + crouchDrop * 0.6;
    const bootTopY = 248;
    const floorY = 286;
    const pantsFill = getOutfitPantsColor(outfitStyle, outfit.primary);
    const legClothFill = showShorts ? skinPalette.skin : pantsFill;
    const bootFill = showBoots ? bootColor : skinPalette.skin;
    const bareLegs = showShorts;
    const legShade = profile.ssj4Fur ? '#991B1B' : muscleShadow;

    return (
      <g>
        {/* Left Leg (wide bent athletic stance with quad & calf curvature) */}
        <path
          d={`M 134 ${hipY} Q 106 ${hipY + 20} 100 ${kneeY} Q 94 ${kneeY + 12} 96 ${bootTopY} L 122 ${bootTopY} Q 127 ${kneeY + 14} 130 ${kneeY + 4} Q 142 ${hipY + 22} 156 ${hipY + 12} Z`}
          fill={legClothFill}
          stroke={ink}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {bareLegs ? (
          <path
            d={`M 134 ${hipY} L 114 ${hipY + 24} Q 129 ${hipY + 30} 145 ${hipY + 30} L 156 ${hipY + 12} Z`}
            fill={outfit.primary}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d={`M 110 ${hipY + 24} L 128 ${hipY + 18} M 104 ${kneeY} L 124 ${kneeY - 8}`}
            stroke={ink}
            strokeWidth="1.4"
            opacity="0.55"
          />
        )}
        {(isGravityPhysique || bareLegs) && (
          <g>
            {/* Left Quad Outer Cel-Shadow, Rectus Femoris & Calf Gastrocnemius */}
            <path
              d={`M 140 ${hipY + 16} Q 130 ${kneeY - 10} 125 ${kneeY} L 130 ${kneeY + 4} Q 140 ${hipY + 22} 152 ${hipY + 14} Z`}
              fill={bareLegs ? legShade : outfit.primaryDark}
              opacity="0.45"
            />
            <path
              d={`M 134 ${hipY + 18} Q 121 ${kneeY - 14} 113 ${kneeY - 2} M 115 ${hipY + 22} Q 108 ${kneeY - 16} 106 ${kneeY - 4}`}
              fill="none"
              stroke={muscleStroke}
              strokeWidth="1.55"
              opacity="0.65"
              strokeLinecap="round"
            />
            <path
              d={`M 122 ${hipY + 16} Q 110 ${kneeY - 14} 106 ${kneeY - 3}`}
              fill="none"
              stroke={muscleRim}
              strokeWidth="1.9"
              opacity={muscleRimOpacity}
              strokeLinecap="round"
            />
            {/* Patella (Knee Cap) + Sculpted Calf Ridge */}
            <path
              d={`M 103 ${kneeY + 2} Q 112 ${kneeY + 7} 122 ${kneeY + 2} M 106 ${kneeY + 10} Q 114 ${kneeY + 20} 112 ${bootTopY - 2}`}
              fill="none"
              stroke={muscleStroke}
              strokeWidth="1.4"
              opacity="0.58"
              strokeLinecap="round"
            />
          </g>
        )}
        {/* Left Boot or Anatomical Bare Foot */}
        {showBoots ? (
          <>
            <path
              d={`M 94 ${bootTopY} L 123 ${bootTopY} L 124 ${floorY} L 82 ${floorY} C 82 ${floorY - 12}, 92 ${bootTopY + 12}, 94 ${bootTopY} Z`}
              fill={bootFill}
              stroke={ink}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {effectiveBootStyle === 'saiyan_boots' && (
              <rect x="92" y={bootTopY - 2} width="32" height="9" rx="2" fill="#F8FAFC" stroke={ink} strokeWidth="1.4" />
            )}
          </>
        ) : (
          <g>
            {/* Bare Lower Shin, Ankle Bone & Sculpted Toes */}
            <path
              d={`M 96 ${bootTopY} L 122 ${bootTopY} L 120 ${floorY - 12} L 124 ${floorY - 2} Q 102 ${floorY + 1} 82 ${floorY - 1} C 80 ${floorY - 9}, 92 ${floorY - 14}, 96 ${floorY - 20} Z`}
              fill={skinPalette.skin}
              stroke={ink}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d={`M 98 ${bootTopY + 4} L 97 ${floorY - 16} M 89 ${floorY - 1} L 90 ${floorY - 6} M 94 ${floorY - 1} L 95 ${floorY - 6} M 99 ${floorY - 1} L 100 ${floorY - 6}`}
              fill="none"
              stroke={muscleStroke}
              strokeWidth="1.2"
              opacity="0.65"
              strokeLinecap="round"
            />
            <circle cx="116" cy={floorY - 14} r="2.2" fill={skinPalette.shade} opacity="0.7" />
          </g>
        )}

        {/* Right Leg (wide braced stance with quad & calf curvature) */}
        <path
          d={`M 186 ${hipY} Q 216 ${hipY + 20} 222 ${kneeY} Q 228 ${kneeY + 12} 226 ${bootTopY} L 198 ${bootTopY} Q 193 ${kneeY + 14} 190 ${kneeY + 4} Q 178 ${hipY + 22} 164 ${hipY + 12} Z`}
          fill={legClothFill}
          stroke={ink}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {bareLegs ? (
          <path
            d={`M 186 ${hipY} L 206 ${hipY + 24} Q 191 ${hipY + 30} 175 ${hipY + 30} L 164 ${hipY + 12} Z`}
            fill={outfit.primary}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d={`M 192 ${hipY + 18} L 212 ${hipY + 26} M 196 ${kneeY - 6} L 216 ${kneeY + 2}`}
            stroke={ink}
            strokeWidth="1.4"
            opacity="0.55"
          />
        )}
        {(isGravityPhysique || bareLegs) && (
          <g>
            {/* Right Quad Outer Cel-Shadow, Rectus Femoris & Calf Gastrocnemius */}
            <path
              d={`M 180 ${hipY + 16} Q 190 ${kneeY - 10} 195 ${kneeY} L 190 ${kneeY + 4} Q 180 ${hipY + 22} 168 ${hipY + 14} Z`}
              fill={bareLegs ? legShade : outfit.primaryDark}
              opacity="0.45"
            />
            <path
              d={`M 186 ${hipY + 18} Q 199 ${kneeY - 14} 207 ${kneeY - 2} M 205 ${hipY + 22} Q 212 ${kneeY - 16} 214 ${kneeY - 4}`}
              fill="none"
              stroke={muscleStroke}
              strokeWidth="1.55"
              opacity="0.65"
              strokeLinecap="round"
            />
            <path
              d={`M 198 ${hipY + 16} Q 210 ${kneeY - 14} 214 ${kneeY - 3}`}
              fill="none"
              stroke={muscleRim}
              strokeWidth="1.9"
              opacity={muscleRimOpacity}
              strokeLinecap="round"
            />
            <path
              d={`M 198 ${kneeY + 2} Q 208 ${kneeY + 7} 217 ${kneeY + 2} M 214 ${kneeY + 10} Q 206 ${kneeY + 20} 208 ${bootTopY - 2}`}
              fill="none"
              stroke={muscleStroke}
              strokeWidth="1.4"
              opacity="0.58"
              strokeLinecap="round"
            />
          </g>
        )}
        {/* Right Boot or Anatomical Bare Foot */}
        {showBoots ? (
          <>
            <path
              d={`M 197 ${bootTopY} L 227 ${bootTopY} C 230 ${bootTopY + 14}, 240 ${floorY - 12}, 240 ${floorY} L 196 ${floorY} Z`}
              fill={bootFill}
              stroke={ink}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {effectiveBootStyle === 'saiyan_boots' && (
              <rect x="196" y={bootTopY - 2} width="32" height="9" rx="2" fill="#F8FAFC" stroke={ink} strokeWidth="1.4" />
            )}
          </>
        ) : (
          <g>
            <path
              d={`M 198 ${bootTopY} L 224 ${bootTopY} L 226 ${floorY - 20} C 230 ${floorY - 14}, 242 ${floorY - 9}, 240 ${floorY - 1} Q 218 ${floorY + 1} 196 ${floorY - 2} L 200 ${floorY - 12} Z`}
              fill={skinPalette.skin}
              stroke={ink}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path
              d={`M 222 ${bootTopY + 4} L 223 ${floorY - 16} M 233 ${floorY - 1} L 232 ${floorY - 6} M 228 ${floorY - 1} L 227 ${floorY - 6} M 223 ${floorY - 1} L 222 ${floorY - 6}`}
              fill="none"
              stroke={muscleStroke}
              strokeWidth="1.2"
              opacity="0.65"
              strokeLinecap="round"
            />
            <circle cx="204" cy={floorY - 14} r="2.2" fill={skinPalette.shade} opacity="0.7" />
          </g>
        )}
      </g>
    );
  };

  // Sculpted Cel-Shaded Anatomical Chest & Abs Overlay
  const renderTorsoMuscles = (y0: number, fullBareChest: boolean) => {
    const shadeFill = profile.ssj4Fur ? '#991B1B' : muscleShadow;
    return (
      <g>
        {/* Traps & Clavicle Ridges */}
        <path
          d={`M 122 ${y0 + 5} Q 137 ${y0 - 2} 148 ${y0 - 4} M 198 ${y0 + 5} Q 183 ${y0 - 2} 172 ${y0 - 4}`}
          fill="none"
          stroke={muscleStroke}
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d={`M 135 ${y0 + 6} Q 149 ${y0 + 11} 158 ${y0 + 8} M 185 ${y0 + 6} Q 171 ${y0 + 11} 162 ${y0 + 8}`}
          fill="none"
          stroke={muscleStroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Pectoral Plates with Cel-Shaded Lower Shadow & Rim Highlights */}
        <path
          d={`M 126 ${y0 + 18} Q 142 ${y0 + 28} 158 ${y0 + 24} L 158 ${y0 + 30} Q 142 ${y0 + 34} 126 ${y0 + 23} Z`}
          fill={shadeFill}
          opacity="0.65"
        />
        <path
          d={`M 194 ${y0 + 18} Q 178 ${y0 + 28} 162 ${y0 + 24} L 162 ${y0 + 30} Q 178 ${y0 + 34} 194 ${y0 + 23} Z`}
          fill={shadeFill}
          opacity="0.65"
        />
        <path
          d={`M 125 ${y0 + 16} Q 142 ${y0 + 34} 159 ${y0 + 29} M 195 ${y0 + 16} Q 178 ${y0 + 34} 161 ${y0 + 29} M 160 ${y0 + 9} L 160 ${y0 + 30}`}
          fill="none"
          stroke={muscleStroke}
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.82"
        />
        <path
          d={`M 132 ${y0 + 14} Q 145 ${y0 + 12} 155 ${y0 + 16} M 188 ${y0 + 14} Q 175 ${y0 + 12} 165 ${y0 + 16}`}
          fill="none"
          stroke={muscleRim}
          strokeWidth="2"
          strokeLinecap="round"
          opacity={muscleRimOpacity}
        />

        {fullBareChest && (
          <g>
            {/* Right-Flank Core Cel Shadow */}
            <path
              d={`M 178 ${y0 + 4} L 198 ${y0 + 8} L 187 ${y0 + 68} L 174 ${y0 + 68} Z`}
              fill={shadeFill}
              opacity="0.48"
            />

            {/* Serratus Anterior Rib Muscles */}
            <path
              d={`M 128 ${y0 + 34} L 139 ${y0 + 38} M 130 ${y0 + 41} L 140 ${y0 + 45} M 132 ${y0 + 48} L 141 ${y0 + 52} M 192 ${y0 + 34} L 181 ${y0 + 38} M 190 ${y0 + 41} L 180 ${y0 + 45} M 188 ${y0 + 48} L 179 ${y0 + 52}`}
              fill="none"
              stroke={muscleStroke}
              strokeWidth="1.35"
              strokeLinecap="round"
              opacity="0.66"
            />

            {/* Sculpted 6-Pack Ab Blocks (Cel-Shaded Shadows & Specular Tops) */}
            {[y0 + 36, y0 + 46, y0 + 56].map((ay, idx) => (
              <g key={`ab-row-${idx}`}>
                <rect x="147" y={ay + 4} width="11" height="4" rx="1.5" fill={shadeFill} opacity="0.65" />
                <rect x="162" y={ay + 4} width="11" height="4" rx="1.5" fill={shadeFill} opacity="0.65" />
                <path
                  d={`M 146 ${ay + 7} Q 152 ${ay + 9} 158 ${ay + 7} M 162 ${ay + 7} Q 168 ${ay + 9} 174 ${ay + 7}`}
                  fill="none"
                  stroke={muscleStroke}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity="0.78"
                />
                <path
                  d={`M 148 ${ay + 1.5} L 157 ${ay + 1.5} M 163 ${ay + 1.5} L 172 ${ay + 1.5}`}
                  fill="none"
                  stroke={muscleRim}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity={muscleRimOpacity}
                />
              </g>
            ))}

            {/* Linea Alba Center Line, Rectus Borders & Oblique V-Taper */}
            <path
              d={`M 160 ${y0 + 31} L 160 ${y0 + 67} M 145 ${y0 + 34} Q 143 ${y0 + 50} 147 ${y0 + 67} M 175 ${y0 + 34} Q 177 ${y0 + 50} 173 ${y0 + 67} M 133 ${y0 + 44} L 143 ${y0 + 67} M 187 ${y0 + 44} L 177 ${y0 + 67}`}
              fill="none"
              stroke={muscleStroke}
              strokeWidth="1.45"
              strokeLinecap="round"
              opacity="0.75"
            />

            {/* Namekian Pink Muscle Patches on Flanks */}
            {raceId === 'namekian' && (
              <g>
                <path d={`M 129 ${y0 + 32} Q 138 ${y0 + 44} 135 ${y0 + 56} L 128 ${y0 + 52} Z`} fill="#FB7185" stroke={ink} strokeWidth="1.2" opacity="0.9" />
                <path d={`M 191 ${y0 + 32} Q 182 ${y0 + 44} 185 ${y0 + 56} L 192 ${y0 + 52} Z`} fill="#FB7185" stroke={ink} strokeWidth="1.2" opacity="0.9" />
              </g>
            )}

            {/* Majin Steam Vent Pores on Upper Chest */}
            {raceId === 'majin' && (
              <g fill="#0F172A" opacity="0.78">
                <circle cx="136" cy={y0 + 13} r="2.2" />
                <circle cx="144" cy={y0 + 11} r="1.8" />
                <circle cx="184" cy={y0 + 13} r="2.2" />
                <circle cx="176" cy={y0 + 11} r="1.8" />
              </g>
            )}

            {/* Gravity Strain Vascular Pump Lines */}
            {(pose === 'GRAVITY' || pose === 'WEIGHTS' || pose === 'TRANSFORMING') && (
              <path
                d={`M 130 ${y0 + 14} Q 137 ${y0 + 19} 143 ${y0 + 17} M 190 ${y0 + 14} Q 183 ${y0 + 19} 177 ${y0 + 17}`}
                fill="none"
                stroke={muscleStroke}
                strokeWidth="1"
                opacity="0.5"
                strokeLinecap="round"
              />
            )}
          </g>
        )}
      </g>
    );
  };

  // Sculpted V-Taper Martial Arts Torso
  const renderAnimeTorso = (dropY = 0) => {
    const chestFill = profile.ssj4Fur ? '#DC2626' : outfit.primary;
    const y0 = 92 + dropY;
    const torsoBaseFill = profile.ssj4Fur
      ? '#DC2626'
      : useBareUpperBody
      ? skinPalette.skin
      : showShirt
      ? chestFill
      : skinPalette.skin;

    const pantsFill = getOutfitPantsColor(outfitStyle, outfit.primary);
    const isExposedChestOutfit =
      showShirt &&
      !showArmor &&
      !profile.ssj4Fur &&
      (outfitStyle === 'dbz_metamoran' || outfitStyle === 'dbs_mui_torn');
    const isBrolyPelt = outfitStyle === 'dbs_broly_armor' && !showShorts;
    const hasHeroCape =
      showShirt &&
      !showArmor &&
      !profile.ssj4Fur &&
      (outfitStyle === 'dbz_saiyaman' || outfitStyle === 'dbz_piccolo_cape');
    const capeFill = outfitStyle === 'dbz_saiyaman' ? '#DC2626' : '#F8FAFC';

    return (
      <g>
        {/* Android Wings */}
        {profile.wings && (
          <>
            <path d={`M 134 ${y0 + 14} L 76 ${y0 + 46} L 106 ${y0 + 102} L 140 ${y0 + 74} Z`} fill="#0F172A" stroke={ink} strokeWidth="1.8" />
            <path d={`M 186 ${y0 + 14} L 244 ${y0 + 46} L 214 ${y0 + 102} L 180 ${y0 + 74} Z`} fill="#0F172A" stroke={ink} strokeWidth="1.8" />
          </>
        )}

        {/* Flowing Piccolo / Great Saiyaman Cape Behind Torso */}
        {hasHeroCape && (
          <g>
            <path
              d={`M 118 ${y0 + 4} L 88 ${y0 + 144} Q 160 ${y0 + 158} 232 ${y0 + 144} L 202 ${y0 + 4} Z`}
              fill={capeFill}
              stroke={ink}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d={`M 128 ${y0 + 14} L 112 ${y0 + 138} M 192 ${y0 + 14} L 208 ${y0 + 138}`}
              stroke={ink}
              strokeWidth="1.4"
              opacity="0.35"
            />
          </g>
        )}

        {/* Pure Saiyan / SSJ4 Tail (Half-Breed Saiyans do NOT have tails) */}
        {(raceId === 'saiyan' || profile.tailColor) && (
          <path
            d={`M 184 ${y0 + 82} C 234 ${y0 + 86}, 246 ${y0 + 46}, 224 ${y0 + 28}`}
            fill="none"
            stroke={profile.tailColor || profile.hairColor}
            strokeWidth="7.5"
            strokeLinecap="round"
          />
        )}

        {/* Main Curved V-Taper Athletic Torso + Lower Gi Skirt/Waist */}
        <path
          d={
            isGravityPhysique || useBareUpperBody
              ? `M 114 ${y0 + 4} Q 130 ${y0 - 3} 144 ${y0 - 5} L 176 ${y0 - 5} Q 190 ${y0 - 3} 206 ${y0 + 4} Q 201 ${y0 + 34} 188 ${y0 + 72} L 132 ${y0 + 72} Q 119 ${y0 + 34} 114 ${y0 + 4} Z`
              : `M 116 ${y0 + 4} L 144 ${y0 - 4} L 176 ${y0 - 4} L 204 ${y0 + 4} L 188 ${y0 + 72} L 132 ${y0 + 72} Z`
          }
          fill={isExposedChestOutfit ? skinPalette.skin : torsoBaseFill}
          stroke={ink}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {isBrolyPelt ? (
          <g>
            <path
              d={`M 130 ${y0 + 68} L 190 ${y0 + 68} L 204 ${y0 + 104} L 186 ${y0 + 96} L 176 ${y0 + 108} L 160 ${y0 + 98} L 144 ${y0 + 108} L 134 ${y0 + 96} L 116 ${y0 + 104} Z`}
              fill="#84CC16"
              stroke={ink}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d={`M 136 ${y0 + 74} L 144 ${y0 + 94} M 160 ${y0 + 74} L 160 ${y0 + 92} M 184 ${y0 + 74} L 176 ${y0 + 94}`}
              stroke="#365314"
              strokeWidth="1.5"
              opacity="0.7"
            />
          </g>
        ) : (
          <path
            d={`M 132 ${y0 + 72} L 188 ${y0 + 72} L 194 ${y0 + 98} L 126 ${y0 + 98} Z`}
            fill={pantsFill}
            stroke={ink}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        )}

        {useBareUpperBody ? (
          <g>
            {/* Full Sculpted Gravity Chamber Physique for Any Race */}
            {renderTorsoMuscles(y0, true)}

            {/* Race-Authentic Chamber Details over Sculpted Physique */}
            {raceId === 'frieza' && (
              <g>
                <path
                  d={`M 118 ${y0 + 4} L 144 ${y0 - 3} L 149 ${y0 + 14} L 122 ${y0 + 16} Z`}
                  fill={profile.hairColor}
                  stroke={ink}
                  strokeWidth="1.6"
                />
                <path
                  d={`M 202 ${y0 + 4} L 176 ${y0 - 3} L 171 ${y0 + 14} L 198 ${y0 + 16} Z`}
                  fill={profile.hairColor}
                  stroke={ink}
                  strokeWidth="1.6"
                />
                <ellipse cx="160" cy={y0 + 15} rx="8" ry="5" fill={profile.hairColor} stroke={ink} strokeWidth="1.4" />
              </g>
            )}

            {raceId === 'android' && profile.wings && (
              <g>
                <path
                  d={`M 118 ${y0 + 4} L 138 ${y0} L 140 ${y0 + 24} L 124 ${y0 + 22} Z`}
                  fill="#0F172A"
                  stroke={ink}
                  strokeWidth="1.6"
                />
                <path
                  d={`M 202 ${y0 + 4} L 182 ${y0} L 180 ${y0 + 24} L 196 ${y0 + 22} Z`}
                  fill="#0F172A"
                  stroke={ink}
                  strokeWidth="1.6"
                />
              </g>
            )}

            {raceId === 'god_of_destruction' && (
              <path
                d={`M 140 ${y0 - 2} Q 160 ${y0 + 10} 180 ${y0 - 2} L 176 ${y0 + 7} Q 160 ${y0 + 16} 144 ${y0 + 7} Z`}
                fill="#1E1B4B"
                stroke="#FACC15"
                strokeWidth="1.8"
              />
            )}

            {gender === 'FEMALE' && (
              <path
                d={`M 129 ${y0 + 14} L 191 ${y0 + 14} L 186 ${y0 + 32} L 134 ${y0 + 32} Z`}
                fill={outfit.trim}
                stroke={ink}
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            )}
          </g>
        ) : showShirt ? (
          <g>
            {/* Standard Gi / Outfit Cel-shading + fold lines */}
            <path
              d={`M 176 ${y0 - 4} L 204 ${y0 + 4} L 188 ${y0 + 72} L 172 ${y0 + 72} Z`}
              fill={ink}
              opacity="0.22"
            />
            <path d={`M 138 ${y0 + 28} L 154 ${y0 + 54} M 182 ${y0 + 26} L 166 ${y0 + 54}`} stroke={ink} strokeWidth="1.4" opacity="0.5" />

            {/* V-Neck Undershirt / SSJ4 Fur / Outfit Variations */}
            {profile.ssj4Fur ? (
              <g>
                <path d={`M 142 ${y0 + 2} L 178 ${y0 + 2} L 172 ${y0 + 72} L 148 ${y0 + 72} Z`} fill={skinPalette.skin} stroke={ink} strokeWidth="1.5" />
                {renderTorsoMuscles(y0, true)}
              </g>
            ) : outfitStyle === 'dbz_metamoran' ? (
              <g>
                {renderTorsoMuscles(y0, true)}
                {/* Metamoran Open Cropped Vest + Padded Gold Collar Rolls */}
                <path d={`M 117 ${y0 + 2} L 146 ${y0 - 3} L 144 ${y0 + 50} L 127 ${y0 + 50} Z`} fill="#0F172A" stroke={ink} strokeWidth="1.8" />
                <path d={`M 203 ${y0 + 2} L 174 ${y0 - 3} L 176 ${y0 + 50} L 193 ${y0 + 50} Z`} fill="#0F172A" stroke={ink} strokeWidth="1.8" />
                <path d={`M 122 ${y0 + 2} Q 134 ${y0 - 4} 146 ${y0 - 2} L 146 ${y0 + 12} L 120 ${y0 + 14} Z`} fill={outfit.trim} stroke={ink} strokeWidth="1.5" />
                <path d={`M 198 ${y0 + 2} Q 186 ${y0 - 4} 174 ${y0 - 2} L 174 ${y0 + 12} L 200 ${y0 + 14} Z`} fill={outfit.trim} stroke={ink} strokeWidth="1.5" />
              </g>
            ) : outfitStyle === 'dbs_mui_torn' ? (
              <g>
                {renderTorsoMuscles(y0, true)}
                {/* Shredded Blue Undershirt Scraps */}
                <path d={`M 120 ${y0 + 2} L 145 ${y0 - 2} L 140 ${y0 + 24} L 124 ${y0 + 18} Z`} fill="#1D4ED8" stroke={ink} strokeWidth="1.5" />
                <path d={`M 200 ${y0 + 2} L 175 ${y0 - 2} L 180 ${y0 + 22} L 194 ${y0 + 20} Z`} fill="#1D4ED8" stroke={ink} strokeWidth="1.5" />
                <path d={`M 132 ${y0 + 58} L 149 ${y0 + 62} L 154 ${y0 + 70} L 132 ${y0 + 70} Z`} fill="#1D4ED8" stroke={ink} strokeWidth="1.3" />
              </g>
            ) : outfitStyle === 'dbz_future_trunks' || outfitStyle === 'gt_trunks_coat' || outfitStyle === 'dbs_trunks_scarf' ? (
              <g>
                {/* Open Capsule Jacket Lapels Over Black/Dark Undershirt */}
                <polygon points={`144,${y0 - 3} 176,${y0 - 3} 168,${y0 + 68} 152,${y0 + 68}`} fill={outfit.trim === '#DC2626' ? '#111827' : outfit.trim} stroke={ink} strokeWidth="1.5" />
                <path d={`M 138 ${y0 + 16} L 150 ${y0 + 16} L 150 ${y0 + 30} L 136 ${y0 + 30} Z`} fill="none" stroke={ink} strokeWidth="1.3" opacity="0.65" />
                <path d={`M 170 ${y0 + 16} L 182 ${y0 + 16} L 184 ${y0 + 30} L 170 ${y0 + 30} Z`} fill="none" stroke={ink} strokeWidth="1.3" opacity="0.65" />
                <circle cx="126" cy={y0 + 16} r="4.5" fill="#F8FAFC" stroke={ink} strokeWidth="1.1" />
                {outfitStyle === 'dbs_trunks_scarf' ? (
                  <>
                    <path d={`M 136 ${y0 - 2} Q 160 ${y0 + 16} 184 ${y0 - 2} L 180 ${y0 + 14} Q 160 ${y0 + 26} 140 ${y0 + 14} Z`} fill="#DC2626" stroke={ink} strokeWidth="1.6" />
                    <path d={`M 164 ${y0 + 12} L 178 ${y0 + 48} L 166 ${y0 + 50} L 156 ${y0 + 16}`} fill="#DC2626" stroke={ink} strokeWidth="1.5" />
                  </>
                ) : (
                  <path d={`M 180 ${y0} L 136 ${y0 + 68}`} stroke="#92400E" strokeWidth="4.5" strokeLinecap="round" />
                )}
              </g>
            ) : outfitStyle === 'gt_vegeta_leather' ? (
              <g>
                {/* Crimson Tank Under Open Dark Leather Vest */}
                <path d={`M 144 ${y0 - 3} Q 160 ${y0 + 12} 176 ${y0 - 3}`} fill={skinPalette.skin} stroke={ink} strokeWidth="1.6" />
                <path d={`M 118 ${y0 + 3} L 142 ${y0 - 2} L 146 ${y0 + 70} L 131 ${y0 + 70} Z`} fill="#1E293B" stroke={ink} strokeWidth="1.7" />
                <path d={`M 202 ${y0 + 3} L 178 ${y0 - 2} L 174 ${y0 + 70} L 189 ${y0 + 70} Z`} fill="#1E293B" stroke={ink} strokeWidth="1.7" />
              </g>
            ) : outfitStyle === 'dbz_badman' || outfitStyle === 'db_roshi_aloha' ? (
              <g>
                <polygon points={`144,${y0 - 3} 176,${y0 - 3} 160,${y0 + 18}`} fill={skinPalette.skin} stroke={ink} strokeWidth="1.5" />
                <path d={`M 142 ${y0} L 156 ${y0 + 14} M 178 ${y0} L 164 ${y0 + 14} M 160 ${y0 + 18} L 160 ${y0 + 68}`} stroke={ink} strokeWidth="1.5" />
                <rect x="169" y={y0 + 20} width="13" height="14" rx="2" fill={outfit.trim} stroke={ink} strokeWidth="1.2" opacity="0.85" />
              </g>
            ) : outfitStyle === 'db_red_ribbon' || outfitStyle === 'dbs_gohan_tracksuit' || outfitStyle === 'dbs_pride_trooper' ? (
              <g>
                {outfitStyle === 'dbs_pride_trooper' ? (
                  <polygon points={`132,${y0 + 2} 188,${y0 + 2} 174,${y0 + 40} 146,${y0 + 40}`} fill="#0F172A" stroke={ink} strokeWidth="1.6" />
                ) : outfitStyle === 'dbs_gohan_tracksuit' ? (
                  <>
                    <path d={`M 157 ${y0 - 2} L 163 ${y0 - 2} L 163 ${y0 + 70} L 157 ${y0 + 70} Z`} fill="#F8FAFC" stroke={ink} strokeWidth="1.2" />
                    <path d={`M 142 ${y0 - 3} L 178 ${y0 - 3} L 176 ${y0 + 6} L 144 ${y0 + 6} Z`} fill="#F8FAFC" stroke={ink} strokeWidth="1.2" />
                  </>
                ) : (
                  <>
                    <path d={`M 160 ${y0 - 2} L 160 ${y0 + 68}`} stroke={ink} strokeWidth="1.8" />
                    <rect x="170" y={y0 + 14} width="12" height="10" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.2" />
                  </>
                )}
              </g>
            ) : outfitStyle === 'casual_clothes' || outfitStyle === 'dbs_android_17_park' || outfitStyle === 'dbz_android_17' || outfitStyle === 'gt_pan_outfit' ? (
              <g>
                {/* Crewneck tee / sleeveless top + optional scarf */}
                <path d={`M 144 ${y0 - 4} Q 160 ${y0 + 10} 176 ${y0 - 4}`} fill={skinPalette.skin} stroke={ink} strokeWidth="1.6" />
                {(outfitStyle === 'dbz_android_17' || outfitStyle === 'gt_pan_outfit') && (
                  <path d={`M 140 ${y0 - 1} Q 160 ${y0 + 15} 180 ${y0 - 1} L 168 ${y0 + 19} L 152 ${y0 + 19} Z`} fill={outfit.trim} stroke={ink} strokeWidth="1.5" />
                )}
                {outfitStyle === 'dbs_android_17_park' && (
                  <rect x="169" y={y0 + 16} width="14" height="9" rx="1.5" fill="#F8FAFC" stroke={ink} strokeWidth="1.1" />
                )}
                <path d={`M 136 ${y0 + 22} Q 160 ${y0 + 30} 184 ${y0 + 22}`} fill="none" stroke={outfit.trim} strokeWidth="1.8" opacity="0.7" />
              </g>
            ) : outfitStyle === 'combat_suit' || outfitStyle === 'dbz_vegeta_android' || outfitStyle === 'gt_baby_armor' || outfitStyle === 'dbs_vegeta_whis' ? (
              <g>
                <path d={`M 145 ${y0 - 3} L 175 ${y0 - 3} L 160 ${y0 + 16} Z`} fill={outfit.trim} stroke={ink} strokeWidth="1.5" />
                <path d={`M 132 ${y0 + 16} L 144 ${y0 + 64} M 188 ${y0 + 16} L 176 ${y0 + 64}`} fill="none" stroke={outfit.trim} strokeWidth="2.2" opacity="0.75" />
              </g>
            ) : outfitStyle === 'whis_gi' ? (
              <g>
                <polygon points={`144,${y0 - 2} 176,${y0 - 2} 160,${y0 + 24}`} fill={skinPalette.skin} stroke={ink} strokeWidth="1.5" />
                <path d={`M 140 ${y0} L 160 ${y0 + 34} L 180 ${y0}`} fill="none" stroke={outfit.trim} strokeWidth="4" strokeLinecap="round" />
                <circle cx="174" cy={y0 + 26} r="6" fill="#F8FAFC" stroke={ink} strokeWidth="1.2" />
                <path d={`M 171 ${y0 + 26} Q 174 ${y0 + 22} 177 ${y0 + 26}`} fill="none" stroke={outfit.trim} strokeWidth="1.3" />
              </g>
            ) : outfitStyle === 'dbz_yardrat' ? (
              <g>
                <path d={`M 122 ${y0 + 2} L 154 ${y0 - 2} L 146 ${y0 + 26} L 120 ${y0 + 20} Z`} fill="#F8FAFC" stroke={ink} strokeWidth="1.7" />
                <path d={`M 164 ${y0 + 18} L 186 ${y0 + 46}`} stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
              </g>
            ) : outfitStyle === 'demonic_tunic' || outfitStyle === 'dbz_piccolo_cape' || outfitStyle === 'dbs_destroyer' || outfitStyle === 'dbz_gohan_kai' ? (
              <g>
                <path d={`M 136 ${y0 - 3} L 184 ${y0 - 3} L 160 ${y0 + 26} Z`} fill={outfit.trim} stroke={ink} strokeWidth="1.6" />
                <path d={`M 122 ${y0 + 4} L 160 ${y0 + 26} L 198 ${y0 + 4}`} fill="none" stroke={outfit.trim} strokeWidth="3.5" />
                {outfitStyle === 'dbz_piccolo_cape' && (
                  <>
                    <path d={`M 110 ${y0 + 12} L 136 ${y0 - 5} L 142 ${y0 + 18} Z`} fill="#F8FAFC" stroke={ink} strokeWidth="1.7" />
                    <path d={`M 210 ${y0 + 12} L 184 ${y0 - 5} L 178 ${y0 + 18} Z`} fill="#F8FAFC" stroke={ink} strokeWidth="1.7" />
                  </>
                )}
              </g>
            ) : (
              <g>
                {/* Classic Martial Arts Gi (DB Kid Gi / Turtle Gi / Namek Gi / Vegito / GT Goku / Goku Black / Crane) */}
                <polygon points={`144,${y0 - 2} 176,${y0 - 2} 160,${y0 + 30}`} fill={skinPalette.skin} stroke={ink} strokeWidth="1.5" />
                <path d={`M 160 ${y0 + 4} L 160 ${y0 + 24} M 148 ${y0 + 10} Q 154 ${y0 + 16} 159 ${y0 + 14} M 172 ${y0 + 10} Q 166 ${y0 + 16} 161 ${y0 + 14}`} stroke={muscleStroke} strokeWidth="1.2" opacity="0.65" fill="none" />
                {/* Undershirt band */}
                <polygon points={`145,${y0 + 8} 175,${y0 + 8} 160,${y0 + 38}`} fill={outfit.trim} stroke={ink} strokeWidth="1.5" />
                {/* Gi lapel overlap */}
                <path d={`M 138 ${y0} L 160 ${y0 + 44} L 182 ${y0}`} fill="none" stroke={outfit.trim} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                {(outfitStyle === 'turtle_gi' || outfitStyle === 'dbz_namek_gi' || outfitStyle === 'db_crane_gi') && (
                  <circle cx="174" cy={y0 + 25} r="5.5" fill="#F8FAFC" stroke={ink} strokeWidth="1.2" />
                )}
              </g>
            )}
          </g>
        ) : (
          /* Bare skin underneath armor when shirt is removed */
          <g>{renderTorsoMuscles(y0, false)}</g>
        )}

        {/* Majin Absorbed Vests */}
        {profile.majinVest === 'METAMORAN' && (
          <>
            <path d={`M 122 ${y0} L 148 ${y0} L 150 ${y0 + 54} L 130 ${y0 + 54} Z`} fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
            <path d={`M 198 ${y0} L 172 ${y0} L 170 ${y0 + 54} L 190 ${y0 + 54} Z`} fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
            {isGravityPhysique && renderTorsoMuscles(y0, true)}
          </>
        )}
        {profile.majinVest === 'GI' && (
          <path d={`M 124 ${y0} L 196 ${y0} L 186 ${y0 + 72} L 134 ${y0 + 72} Z`} fill="#EA580C" stroke={ink} strokeWidth="1.8" />
        )}

        {/* Saiyan Battle Armor Overlay */}
        {showArmor && (
          <g>
            <path
              d={`M 124 ${y0 + 2} L 196 ${y0 + 2} L 186 ${y0 + 70} L 134 ${y0 + 70} Z`}
              fill={saiyanArmorColor}
              stroke={ink}
              strokeWidth="2"
            />
            {effectiveArmorStyle === 'armor_royal' ? (
              <>
                <rect x="136" y={y0 + 4} width="14" height="24" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.4" />
                <rect x="170" y={y0 + 4} width="14" height="24" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.4" />
                <path d={`M 134 ${y0 + 64} L 186 ${y0 + 64}`} stroke="#FACC15" strokeWidth="3.5" />
              </>
            ) : effectiveArmorStyle === 'armor_sleek' || effectiveArmorStyle === 'armor_whis' ? (
              <>
                <path d={`M 136 ${y0 + 4} L 150 ${y0 + 4} L 148 ${y0 + 26} L 136 ${y0 + 26} Z`} fill="#1E293B" stroke={ink} strokeWidth="1.3" />
                <path d={`M 170 ${y0 + 4} L 184 ${y0 + 4} L 184 ${y0 + 26} L 172 ${y0 + 26} Z`} fill="#1E293B" stroke={ink} strokeWidth="1.3" />
                {effectiveArmorStyle === 'armor_whis' && (
                  <circle cx="174" cy={y0 + 36} r="5" fill="#F8FAFC" stroke={ink} strokeWidth="1.2" />
                )}
              </>
            ) : effectiveArmorStyle === 'armor_broly' ? (
              <>
                <path d={`M 136 ${y0 + 4} L 150 ${y0 + 4} L 147 ${y0 + 26} L 135 ${y0 + 26} Z`} fill="#84CC16" stroke={ink} strokeWidth="1.4" />
                <path d={`M 170 ${y0 + 4} L 184 ${y0 + 4} L 185 ${y0 + 26} L 173 ${y0 + 26} Z`} fill="#84CC16" stroke={ink} strokeWidth="1.4" />
                <path d={`M 134 ${y0 + 62} L 186 ${y0 + 62}`} stroke="#84CC16" strokeWidth="3" />
              </>
            ) : (
              <>
                <rect x="138" y={y0 + 4} width="12" height="24" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.4" />
                <rect x="170" y={y0 + 4} width="12" height="24" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.4" />
              </>
            )}
            {isGravityPhysique ? (
              <g>
                <path
                  d={`M 134 ${y0 + 30} Q 147 ${y0 + 36} 159 ${y0 + 32} M 186 ${y0 + 30} Q 173 ${y0 + 36} 161 ${y0 + 32} M 160 ${y0 + 26} L 160 ${y0 + 66}`}
                  fill="none"
                  stroke={ink}
                  strokeWidth="1.6"
                  opacity="0.7"
                />
                <path
                  d={`M 146 ${y0 + 40} L 174 ${y0 + 40} M 146 ${y0 + 50} L 174 ${y0 + 50} M 148 ${y0 + 60} L 172 ${y0 + 60}`}
                  fill="none"
                  stroke={ink}
                  strokeWidth="1.4"
                  opacity="0.65"
                />
              </g>
            ) : (
              <path d={`M 142 ${y0 + 40} L 178 ${y0 + 40} M 144 ${y0 + 52} L 176 ${y0 + 52}`} stroke={ink} strokeWidth="1.4" opacity="0.5" />
            )}
            {effectiveArmorStyle === 'armor_shoulder_pads' && (
              <>
                <path d={`M 102 ${y0 + 12} L 128 ${y0 - 8} L 136 ${y0 + 16} Z`} fill={saiyanArmorColor} stroke={ink} strokeWidth="1.8" />
                <path d={`M 218 ${y0 + 12} L 192 ${y0 - 8} L 184 ${y0 + 16} Z`} fill={saiyanArmorColor} stroke={ink} strokeWidth="1.8" />
              </>
            )}
          </g>
        )}

        {/* Sash Belt + Fluttering Ends (or Majin M-Belt / Buckled Belt) */}
        {outfitStyle !== 'dbs_broly_armor' && (
          <g>
            <path
              d={`M 131 ${y0 + 68} L 189 ${y0 + 68} L 191 ${y0 + 81} L 129 ${y0 + 81} Z`}
              fill={outfitStyle === 'dbz_majin_pants' ? '#0F172A' : outfitStyle === 'gt_goku_gi' ? '#F8FAFC' : outfit.belt}
              stroke={ink}
              strokeWidth="1.8"
            />
            {outfitStyle === 'dbz_majin_pants' ? (
              <rect x="152" y={y0 + 68} width="16" height="13" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.5" />
            ) : outfitStyle === 'dbz_future_trunks' ||
              outfitStyle === 'gt_vegeta_leather' ||
              outfitStyle === 'dbs_trunks_scarf' ||
              outfitStyle === 'db_red_ribbon' ? (
              <rect x="154" y={y0 + 69} width="12" height="11" rx="2" fill="#CBD5E1" stroke={ink} strokeWidth="1.4" />
            ) : (
              <>
                <circle cx="160" cy={y0 + 75} r="6.5" fill={outfitStyle === 'gt_goku_gi' ? '#F8FAFC' : outfit.belt} stroke={ink} strokeWidth="1.6" />
                <path d={`M 155 ${y0 + 80} L 144 ${y0 + 112} L 154 ${y0 + 114} L 160 ${y0 + 82}`} fill={outfitStyle === 'gt_goku_gi' ? '#F8FAFC' : outfit.belt} stroke={ink} strokeWidth="1.6" />
                <path d={`M 164 ${y0 + 80} L 178 ${y0 + 108} L 168 ${y0 + 112} L 160 ${y0 + 82}`} fill={outfitStyle === 'gt_goku_gi' ? '#F8FAFC' : outfit.belt} stroke={ink} strokeWidth="1.6" />
              </>
            )}
          </g>
        )}
      </g>
    );
  };

  // Seamless Shoulder Anatomical Shading (Open lines only — NO detached circle seams)
  const renderSeamlessShoulderShading = (
    y0: number,
    leftDir: 'DOWN' | 'UP' = 'DOWN',
    rightDir: 'DOWN' | 'UP' = 'DOWN'
  ) => {
    const deltShade = profile.ssj4Fur ? '#991B1B' : muscleShadow;
    const isShortSleeve =
      showShirt &&
      !showArmor &&
      !profile.ssj4Fur &&
      (outfitStyle === 'casual_clothes' ||
        outfitStyle === 'dbz_badman' ||
        outfitStyle === 'db_roshi_aloha' ||
        outfitStyle === 'dbs_android_17_park' ||
        outfitStyle === 'dbz_android_17' ||
        outfitStyle === 'dbz_future_trunks' ||
        outfitStyle === 'gt_trunks_coat' ||
        outfitStyle === 'dbs_trunks_scarf' ||
        outfitStyle === 'dbs_gohan_tracksuit' ||
        outfitStyle === 'db_red_ribbon' ||
        outfitStyle === 'dbs_pride_trooper' ||
        outfitStyle === 'dbs_black_gi');

    const renderSleevelessArmhole = (side: 'L' | 'R') => {
      if (useBareUpperBody) return null;
      if (isShortSleeve) {
        return side === 'L' ? (
          <path
            d={`M 129 ${y0 + 1} Q 114 ${y0 + 4} 109 ${y0 + 16} L 125 ${y0 + 23} L 128 ${y0 + 14} Z`}
            fill={outfit.primary}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d={`M 191 ${y0 + 1} Q 206 ${y0 + 4} 211 ${y0 + 16} L 195 ${y0 + 23} L 192 ${y0 + 14} Z`}
            fill={outfit.primary}
            stroke={ink}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        );
      }
      // Sleeveless Gi / Armor armhole framing seam
      return side === 'L' ? (
        <path
          d={`M 126 ${y0 + 2} Q 123 ${y0 + 13} 126 ${y0 + 22}`}
          fill="none"
          stroke={ink}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M 194 ${y0 + 2} Q 197 ${y0 + 13} 194 ${y0 + 22}`}
          fill="none"
          stroke={ink}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      );
    };

    return (
      <g>
        {/* Left Deltoid Anatomical Blend */}
        {leftDir === 'UP' ? (
          <g>
            <path d={`M 116 ${y0 + 6} Q 122 ${y0 - 2} 131 ${y0 + 1}`} fill="none" stroke={muscleRim} strokeWidth="1.7" opacity={muscleRimOpacity} strokeLinecap="round" />
            <path d={`M 118 ${y0 + 12} Q 124 ${y0 + 8} 130 ${y0 + 14}`} fill="none" stroke={muscleStroke} strokeWidth="1.35" opacity="0.65" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d={`M 111 ${y0 + 14} Q 120 ${y0 + 18} 127 ${y0 + 12} L 124 ${y0 + 16} Z`} fill={deltShade} opacity="0.52" />
            <path d={`M 111 ${y0 + 12} Q 120 ${y0 + 18} 128 ${y0 + 11}`} fill="none" stroke={muscleStroke} strokeWidth="1.35" opacity="0.68" strokeLinecap="round" />
            <path d={`M 114 ${y0 + 5} Q 121 ${y0 + 1} 128 ${y0 + 4}`} fill="none" stroke={muscleRim} strokeWidth="1.6" opacity={muscleRimOpacity} strokeLinecap="round" />
          </g>
        )}
        {renderSleevelessArmhole('L')}

        {/* Right Deltoid Anatomical Blend */}
        {rightDir === 'UP' ? (
          <g>
            <path d={`M 204 ${y0 + 6} Q 198 ${y0 - 2} 189 ${y0 + 1}`} fill="none" stroke={muscleRim} strokeWidth="1.7" opacity={muscleRimOpacity} strokeLinecap="round" />
            <path d={`M 202 ${y0 + 12} Q 196 ${y0 + 8} 190 ${y0 + 14}`} fill="none" stroke={muscleStroke} strokeWidth="1.35" opacity="0.65" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d={`M 209 ${y0 + 14} Q 200 ${y0 + 18} 193 ${y0 + 12} L 196 ${y0 + 16} Z`} fill={deltShade} opacity="0.52" />
            <path d={`M 209 ${y0 + 12} Q 200 ${y0 + 18} 192 ${y0 + 11}`} fill="none" stroke={muscleStroke} strokeWidth="1.35" opacity="0.68" strokeLinecap="round" />
            <path d={`M 206 ${y0 + 5} Q 199 ${y0 + 1} 192 ${y0 + 4}`} fill="none" stroke={muscleRim} strokeWidth="1.6" opacity={muscleRimOpacity} strokeLinecap="round" />
          </g>
        )}
        {renderSleevelessArmhole('R')}
      </g>
    );
  };

  // Connected Muscular Martial-Arts Arms per Pose (no floating sockets or closed shoulder rings)
  const renderAnimeArms = (dropY = 0) => {
    const armSkin = profile.ssj4Fur ? '#DC2626' : skinPalette.skin;
    const armShade = profile.ssj4Fur ? '#991B1B' : muscleShadow;
    const y0 = 92 + dropY;
    const wb = (x: number, y: number, w: number, h: number, rot = 0) =>
      showWristbands ? (
        <rect x={x} y={y} width={w} height={h} rx="2" transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`} fill={wristbandColor} stroke={ink} strokeWidth="1.3" />
      ) : null;

    if (pose === 'WEIGHTS') {
      return (
        <g className="animate-barbell-press">
          {/* Left Raised Arm seamlessly joined to shoulder */}
          <path
            d={`M 134 ${y0 + 1} Q 116 ${y0 + 1} 112 ${y0 + 10} L 94 ${y0 - 12} L 94 ${y0 - 46} L 114 ${y0 - 46} L 116 ${y0 - 18} L 134 ${y0 + 18} Z`}
            fill={armSkin}
            stroke="none"
          />
          {/* Left Arm Cel-Shadow */}
          <path
            d={`M 116 ${y0 - 18} L 114 ${y0 - 46} L 106 ${y0 - 46} L 107 ${y0 - 16} L 122 ${y0 + 14} L 130 ${y0 + 16} Z`}
            fill={armShade}
            opacity="0.54"
          />
          <path
            d={`M 130 ${y0} Q 116 ${y0 + 2} 112 ${y0 + 10} L 94 ${y0 - 12} L 94 ${y0 - 46} L 114 ${y0 - 46} L 116 ${y0 - 18} L 126 ${y0 + 18}`}
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Right Raised Arm seamlessly joined to shoulder */}
          <path
            d={`M 186 ${y0 + 1} Q 204 ${y0 + 1} 208 ${y0 + 10} L 226 ${y0 - 12} L 226 ${y0 - 46} L 206 ${y0 - 46} L 204 ${y0 - 18} L 186 ${y0 + 18} Z`}
            fill={armSkin}
            stroke="none"
          />
          {/* Right Arm Cel-Shadow */}
          <path
            d={`M 204 ${y0 - 18} L 206 ${y0 - 46} L 214 ${y0 - 46} L 213 ${y0 - 16} L 198 ${y0 + 14} L 190 ${y0 + 16} Z`}
            fill={armShade}
            opacity="0.54"
          />
          <path
            d={`M 190 ${y0} Q 204 ${y0 + 2} 208 ${y0 + 10} L 226 ${y0 - 12} L 226 ${y0 - 46} L 206 ${y0 - 46} L 204 ${y0 - 18} L 194 ${y0 + 18}`}
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Bicep Peak, Brachioradialis & Rim Highlights */}
          <path
            d={`M 118 ${y0 - 2} Q 108 ${y0 - 10} 102 ${y0 - 18} M 101 ${y0 - 22} Q 99 ${y0 - 30} 103 ${y0 - 38} M 202 ${y0 - 2} Q 212 ${y0 - 10} 218 ${y0 - 18} M 219 ${y0 - 22} Q 221 ${y0 - 30} 217 ${y0 - 38}`}
            fill="none"
            stroke={muscleStroke}
            strokeWidth="1.45"
            opacity="0.76"
            strokeLinecap="round"
          />
          <path
            d={`M 98 ${y0 - 15} L 98 ${y0 - 36} M 222 ${y0 - 15} L 222 ${y0 - 36}`}
            fill="none"
            stroke={muscleRim}
            strokeWidth="1.5"
            opacity={muscleRimOpacity}
            strokeLinecap="round"
          />
          {raceId === 'namekian' && (
            <>
              <ellipse cx="104" cy={y0 - 26} rx="3.5" ry="7" fill="#FB7185" stroke={ink} strokeWidth="1" />
              <ellipse cx="216" cy={y0 - 26} rx="3.5" ry="7" fill="#FB7185" stroke={ink} strokeWidth="1" />
            </>
          )}
          {renderSeamlessShoulderShading(y0, 'UP', 'UP')}
          {wb(94, y0 - 38, 20, 11)}
          {wb(206, y0 - 38, 20, 11)}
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
          {renderFist(104, y0 - 50, 8.5, 0)}
          {renderFist(216, y0 - 50, 8.5, 0)}
        </g>
      );
    }

    if (pose === 'STRIKE') {
      return (
        <g>
          {/* Rear braced left arm connected cleanly into shoulder */}
          <path
            d={`M 134 ${y0 + 1} Q 114 ${y0 + 2} 109 ${y0 + 14} L 92 ${y0 + 30} L 116 ${y0 + 50} L 126 ${y0 + 38} L 112 ${y0 + 26} L 134 ${y0 + 22} Z`}
            fill={armSkin}
            stroke="none"
          />
          <path
            d={`M 109 ${y0 + 14} L 92 ${y0 + 30} L 116 ${y0 + 50} L 122 ${y0 + 44} L 103 ${y0 + 28} L 124 ${y0 + 20} Z`}
            fill={armShade}
            opacity="0.52"
          />
          <path
            d={`M 129 ${y0} Q 114 ${y0 + 3} 109 ${y0 + 14} L 92 ${y0 + 30} L 116 ${y0 + 50} L 126 ${y0 + 38} L 112 ${y0 + 26} L 126 ${y0 + 22} Q 128 ${y0 + 18} 131 ${y0 + 15}`}
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path d={`M 118 ${y0 + 14} Q 108 ${y0 + 22} 102 ${y0 + 28}`} fill="none" stroke={muscleStroke} strokeWidth="1.4" opacity="0.72" />
          {wb(108, y0 + 36, 14, 11, 35)}
          {renderFist(124, y0 + 46, 8.5, 25)}

          {/* Forward Explosive Punching Right Arm connected to chest/deltoid */}
          <path
            d={`M 186 ${y0 + 1} Q 204 ${y0 + 1} 212 ${y0 + 8} L 266 ${y0 + 10} L 266 ${y0 + 30} L 194 ${y0 + 26} L 186 ${y0 + 22} Z`}
            fill={armSkin}
            stroke="none"
          />
          {/* Punching Arm Underside Tricep/Forearm Cel-Shadow */}
          <path
            d={`M 192 ${y0 + 19} L 266 ${y0 + 21} L 266 ${y0 + 30} L 194 ${y0 + 26} Z`}
            fill={armShade}
            opacity="0.58"
          />
          <path
            d={`M 191 ${y0} Q 204 ${y0 + 2} 212 ${y0 + 8} L 266 ${y0 + 10} L 266 ${y0 + 30} L 194 ${y0 + 26} Q 191 ${y0 + 21} 188 ${y0 + 18}`}
            fill="none"
            stroke={ink}
            strokeWidth="2.1"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path d={`M 206 ${y0 + 17} Q 222 ${y0 + 12} 234 ${y0 + 18} M 234 ${y0 + 20} L 254 ${y0 + 21}`} fill="none" stroke={muscleStroke} strokeWidth="1.5" opacity="0.75" strokeLinecap="round" />
          <path d={`M 206 ${y0 + 11} L 254 ${y0 + 13}`} fill="none" stroke={muscleRim} strokeWidth="1.7" opacity={muscleRimOpacity} strokeLinecap="round" />
          {raceId === 'namekian' && (
            <ellipse cx="242" cy={y0 + 20} rx="7" ry="3.5" fill="#FB7185" stroke={ink} strokeWidth="1" />
          )}
          {renderSeamlessShoulderShading(y0, 'DOWN', 'DOWN')}
          {wb(244, y0 + 9, 14, 22)}
          {renderFist(272, y0 + 20, 12, 0)}
          {/* Impact Shockwave Cone & Speed Lines */}
          <ellipse cx="284" cy={y0 + 20} rx="10" ry="24" fill="none" stroke={auraSec} strokeWidth="2.5" opacity="0.85" />
          <path d={`M 262 ${y0 - 6} L 310 ${y0 - 16} M 278 ${y0 + 20} L 316 ${y0 + 20} M 262 ${y0 + 44} L 308 ${y0 + 52}`} stroke={auraHex} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    }

    if (pose === 'KI_CHARGE') {
      return (
        <g>
          {/* Both arms cupped to the right hip charging Ki */}
          <path
            d={`M 134 ${y0 + 1} Q 114 ${y0 + 2} 112 ${y0 + 14} L 124 ${y0 + 50} L 166 ${y0 + 60} L 172 ${y0 + 46} L 140 ${y0 + 40} L 136 ${y0 + 22} Z`}
            fill={armSkin}
            stroke="none"
          />
          <path
            d={`M 112 ${y0 + 14} L 124 ${y0 + 50} L 166 ${y0 + 60} L 169 ${y0 + 53} L 131 ${y0 + 44} L 122 ${y0 + 18} Z`}
            fill={armShade}
            opacity="0.52"
          />
          <path
            d={`M 129 ${y0} Q 114 ${y0 + 3} 112 ${y0 + 14} L 124 ${y0 + 50} L 166 ${y0 + 60} L 172 ${y0 + 46} L 140 ${y0 + 40} L 136 ${y0 + 22}`}
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d={`M 186 ${y0 + 1} Q 206 ${y0 + 2} 208 ${y0 + 14} L 204 ${y0 + 42} L 176 ${y0 + 54} L 170 ${y0 + 40} L 188 ${y0 + 32} L 186 ${y0 + 20} Z`}
            fill={armSkin}
            stroke="none"
          />
          <path
            d={`M 208 ${y0 + 14} L 204 ${y0 + 42} L 176 ${y0 + 54} L 173 ${y0 + 47} L 196 ${y0 + 37} L 199 ${y0 + 16} Z`}
            fill={armShade}
            opacity="0.52"
          />
          <path
            d={`M 191 ${y0} Q 206 ${y0 + 3} 208 ${y0 + 14} L 204 ${y0 + 42} L 176 ${y0 + 54} L 170 ${y0 + 40} L 188 ${y0 + 32} L 188 ${y0 + 20}`}
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path d={`M 131 ${y0 + 20} Q 127 ${y0 + 30} 132 ${y0 + 38} M 189 ${y0 + 18} Q 196 ${y0 + 26} 194 ${y0 + 34}`} fill="none" stroke={muscleStroke} strokeWidth="1.45" opacity="0.72" />
          {renderSeamlessShoulderShading(y0, 'DOWN', 'DOWN')}
          {wb(156, y0 + 46, 13, 13)}
          {/* Blazing Kamehameha Energy Core */}
          <g className="animate-ki-pulse" filter={`url(#glow-${uid})`}>
            <circle cx="176" cy={y0 + 50} r="28" fill={auraHex} fillOpacity="0.48" />
            <circle cx="176" cy={y0 + 50} r="17" fill={auraSec} fillOpacity="0.92" />
            <circle cx="176" cy={y0 + 50} r="8" fill="#FFFFFF" />
          </g>
          <path d={`M 142 ${y0 + 50} L 210 ${y0 + 50} M 176 ${y0 + 16} L 176 ${y0 + 84}`} stroke="#FFFFFF" strokeWidth="2" opacity="0.75" strokeLinecap="round" />
        </g>
      );
    }

    if (pose === 'TRANSFORMING' || pose === 'GRAVITY') {
      return (
        <g>
          {/* Left tensed arm seamlessly rooted into shoulder */}
          <path
            d={`M 134 ${y0 + 1} Q 114 ${y0 + 1} 106 ${y0 + 12} L 82 ${y0 + 28} L 72 ${y0 + 62} L 92 ${y0 + 66} L 102 ${y0 + 38} L 132 ${y0 + 22} Z`}
            fill={armSkin}
            stroke="none"
          />
          {/* Left Arm Inner Cel-Shadow */}
          <path
            d={`M 130 ${y0 + 16} L 102 ${y0 + 38} L 92 ${y0 + 66} L 82 ${y0 + 64} L 93 ${y0 + 34} L 121 ${y0 + 14} Z`}
            fill={armShade}
            opacity="0.58"
          />
          <path
            d={`M 129 ${y0} Q 114 ${y0 + 2} 106 ${y0 + 12} L 82 ${y0 + 28} L 72 ${y0 + 62} L 92 ${y0 + 66} L 102 ${y0 + 38} L 124 ${y0 + 24} Q 127 ${y0 + 19} 131 ${y0 + 15}`}
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Right tensed arm seamlessly rooted into shoulder */}
          <path
            d={`M 186 ${y0 + 1} Q 206 ${y0 + 1} 214 ${y0 + 12} L 238 ${y0 + 28} L 248 ${y0 + 62} L 228 ${y0 + 66} L 218 ${y0 + 38} L 188 ${y0 + 22} Z`}
            fill={armSkin}
            stroke="none"
          />
          {/* Right Arm Inner Cel-Shadow */}
          <path
            d={`M 190 ${y0 + 16} L 218 ${y0 + 38} L 228 ${y0 + 66} L 238 ${y0 + 64} L 227 ${y0 + 34} L 199 ${y0 + 14} Z`}
            fill={armShade}
            opacity="0.58"
          />
          <path
            d={`M 191 ${y0} Q 206 ${y0 + 2} 214 ${y0 + 12} L 238 ${y0 + 28} L 248 ${y0 + 62} L 228 ${y0 + 66} L 218 ${y0 + 38} L 196 ${y0 + 24} Q 193 ${y0 + 19} 189 ${y0 + 15}`}
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Bicep, Forearm & Vascularity Definition */}
          <path
            d={`M 114 ${y0 + 18} Q 100 ${y0 + 22} 94 ${y0 + 32} M 88 ${y0 + 36} Q 82 ${y0 + 44} 83 ${y0 + 54} M 206 ${y0 + 18} Q 220 ${y0 + 22} 226 ${y0 + 32} M 232 ${y0 + 36} Q 238 ${y0 + 44} 237 ${y0 + 54}`}
            fill="none"
            stroke={muscleStroke}
            strokeWidth="1.55"
            opacity="0.78"
            strokeLinecap="round"
          />
          <path
            d={`M 114 ${y0 + 11} L 92 ${y0 + 28} M 82 ${y0 + 34} L 77 ${y0 + 54} M 206 ${y0 + 11} L 228 ${y0 + 28} M 238 ${y0 + 34} L 243 ${y0 + 54}`}
            fill="none"
            stroke={muscleRim}
            strokeWidth="1.7"
            opacity={muscleRimOpacity}
            strokeLinecap="round"
          />
          {raceId === 'namekian' && (
            <>
              <ellipse cx="83" cy={y0 + 46} rx="4" ry="8" transform={`rotate(16 83 ${y0 + 46})`} fill="#FB7185" stroke={ink} strokeWidth="1" />
              <ellipse cx="237" cy={y0 + 46} rx="4" ry="8" transform={`rotate(-16 237 ${y0 + 46})`} fill="#FB7185" stroke={ink} strokeWidth="1" />
            </>
          )}
          {renderSeamlessShoulderShading(y0, 'DOWN', 'DOWN')}
          {wb(75, y0 + 52, 17, 11, 16)}
          {wb(228, y0 + 52, 17, 11, -16)}
          {renderFist(80, y0 + 70, 9, 15)}
          {renderFist(240, y0 + 70, 9, -15)}
        </g>
      );
    }

    // Classic DBZ Guard Combat Stance (left arm cocked at hip, right lead fist raised forward)
    return (
      <g>
        {/* Rear Left Arm seamlessly connected to shoulder */}
        <path
          d={`M 134 ${y0 + 1} Q 114 ${y0 + 2} 108 ${y0 + 14} L 92 ${y0 + 28} L 106 ${y0 + 58} L 122 ${y0 + 50} L 114 ${y0 + 30} L 132 ${y0 + 22} Z`}
          fill={armSkin}
          stroke="none"
        />
        <path
          d={`M 130 ${y0 + 15} L 114 ${y0 + 30} L 122 ${y0 + 50} L 114 ${y0 + 54} L 103 ${y0 + 28} L 122 ${y0 + 13} Z`}
          fill={armShade}
          opacity="0.54"
        />
        <path
          d={`M 129 ${y0} Q 114 ${y0 + 3} 108 ${y0 + 14} L 92 ${y0 + 28} L 106 ${y0 + 58} L 122 ${y0 + 50} L 114 ${y0 + 30} L 124 ${y0 + 23} Q 127 ${y0 + 18} 131 ${y0 + 15}`}
          fill="none"
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path d={`M 116 ${y0 + 16} Q 105 ${y0 + 22} 102 ${y0 + 30} M 104 ${y0 + 34} L 110 ${y0 + 48}`} fill="none" stroke={muscleStroke} strokeWidth="1.45" opacity="0.74" strokeLinecap="round" />
        <path d={`M 110 ${y0 + 13} L 97 ${y0 + 26}`} fill="none" stroke={muscleRim} strokeWidth="1.4" opacity={muscleRimOpacity} strokeLinecap="round" />
        {wb(103, y0 + 44, 16, 10, -25)}
        {renderFist(114, y0 + 58, 8.8, -15)}

        {/* Lead Right Arm seamlessly connected to shoulder */}
        <path
          d={`M 186 ${y0 + 1} Q 206 ${y0 + 2} 212 ${y0 + 14} L 228 ${y0 + 28} L 238 ${y0 - 6} L 218 ${y0 - 8} L 212 ${y0 + 14} L 190 ${y0 + 22} Z`}
          fill={armSkin}
          stroke="none"
        />
        <path
          d={`M 192 ${y0 + 15} L 214 ${y0 + 14} L 228 ${y0 + 28} L 233 ${y0 + 10} L 222 ${y0 + 18} L 200 ${y0 + 19} Z`}
          fill={armShade}
          opacity="0.54"
        />
        <path
          d={`M 191 ${y0} Q 206 ${y0 + 3} 212 ${y0 + 14} L 228 ${y0 + 28} L 238 ${y0 - 6} L 218 ${y0 - 8} L 212 ${y0 + 14} L 196 ${y0 + 23} Q 193 ${y0 + 18} 189 ${y0 + 15}`}
          fill="none"
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path d={`M 204 ${y0 + 14} Q 214 ${y0 + 22} 219 ${y0 + 18} M 224 ${y0 + 20} L 228 ${y0 + 4}`} fill="none" stroke={muscleStroke} strokeWidth="1.45" opacity="0.74" strokeLinecap="round" />
        <path d={`M 206 ${y0 + 9} L 224 ${y0 + 22} M 234 ${y0 + 14} L 236 ${y0 - 2}`} fill="none" stroke={muscleRim} strokeWidth="1.5" opacity={muscleRimOpacity} strokeLinecap="round" />
        {raceId === 'namekian' && (
          <>
            <ellipse cx="107" cy={y0 + 40} rx="3.5" ry="6" transform={`rotate(-20 107 ${y0 + 40})`} fill="#FB7185" stroke={ink} strokeWidth="1" />
            <ellipse cx="227" cy={y0 + 10} rx="3.5" ry="7" transform={`rotate(12 227 ${y0 + 10})`} fill="#FB7185" stroke={ink} strokeWidth="1" />
          </>
        )}
        {renderSeamlessShoulderShading(y0, 'DOWN', 'DOWN')}
        {wb(218, y0 - 4, 17, 10, 10)}
        {renderFist(228, y0 - 12, 9.2, 8)}

        {profile.fourArms && (
          <>
            {/* Lower Extra Arms deeply anchored into torso ribs/lats */}
            <path d={`M 134 ${y0 + 24} L 78 ${y0 + 40} L 70 ${y0 + 68} L 86 ${y0 + 72} L 94 ${y0 + 48} L 136 ${y0 + 38} Z`} fill={armSkin} stroke="none" />
            <path d={`M 124 ${y0 + 27} L 78 ${y0 + 40} L 70 ${y0 + 68} L 86 ${y0 + 72} L 94 ${y0 + 48} L 128 ${y0 + 39}`} fill="none" stroke={ink} strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" />
            <path d={`M 186 ${y0 + 24} L 242 ${y0 + 40} L 250 ${y0 + 68} L 234 ${y0 + 72} L 226 ${y0 + 48} L 184 ${y0 + 38} Z`} fill={armSkin} stroke="none" />
            <path d={`M 196 ${y0 + 27} L 242 ${y0 + 40} L 250 ${y0 + 68} L 234 ${y0 + 72} L 226 ${y0 + 48} L 192 ${y0 + 39}`} fill="none" stroke={ink} strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" />
            <path d={`M 106 ${y0 + 30} L 86 ${y0 + 42} M 214 ${y0 + 30} L 234 ${y0 + 42}`} fill="none" stroke={muscleStroke} strokeWidth="1.3" opacity="0.65" />
            {renderFist(76, y0 + 74, 8, 10)}
            {renderFist(244, y0 + 74, 8, -10)}
          </>
        )}
      </g>
    );
  };

  // Floor & Hover Special Poses
  const renderSpecialPose = () => {
    const armSkin = profile.ssj4Fur ? '#DC2626' : skinPalette.skin;
    const armShade = profile.ssj4Fur ? '#991B1B' : muscleShadow;
    const chestFill = profile.ssj4Fur ? '#DC2626' : outfit.primary;
    const specialTorsoFill = profile.ssj4Fur
      ? '#DC2626'
      : useBareUpperBody
      ? skinPalette.skin
      : showArmor
      ? saiyanArmorColor
      : chestFill;
    const pantsFill = getOutfitPantsColor(outfitStyle, outfit.primary);
    const specialLegFill = showShorts ? skinPalette.skin : pantsFill;
    const specialLegShade = showShorts ? muscleShadow : outfit.primaryDark;
    const specialBootFill = showBoots ? bootColor : skinPalette.skin;
    const showPureSaiyanTail = raceId === 'saiyan' || Boolean(profile.tailColor);
    const specialTailHex = profile.tailColor || '#78350F';

    if (pose === 'PUSHUPS') {
      return (
        <g>
          {/* Chamber Floor Mat & Effort Compression Shadow */}
          <rect x="34" y="276" width="252" height="12" rx="4" fill="#1E293B" stroke={ink} strokeWidth="1.6" />
          <ellipse cx="140" cy="276" rx="88" ry="4" fill="rgba(2, 6, 23, 0.45)" />
          <g className="animate-pushup-bob">
            {renderBackHair(226, 188, 0.94, 8, true)}
            {/* Rear Support Arm for 3D Depth */}
            <path
              d="M 192 194 Q 204 192 210 202 L 220 238 L 220 273 L 207 273 L 207 240 L 195 210 Z"
              fill={armShade}
              stroke={ink}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Pure Saiyan Tail (never rendered for Half-Breed Saiyans) */}
            {showPureSaiyanTail && (
              <path
                d="M 134 206 C 118 188, 98 184, 84 194 C 78 199, 86 205, 92 200 C 102 192, 118 197, 130 212"
                fill="none"
                stroke={specialTailHex}
                strokeWidth="7"
                strokeLinecap="round"
              />
            )}
            {/* Boots or Anatomical Bare Feet */}
            {showBoots ? (
              <path d="M 46 232 L 74 232 L 72 272 L 50 272 Z" fill={specialBootFill} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
            ) : (
              <g>
                <path
                  d="M 54 234 C 50 248, 52 266, 61 273 Q 71 274 74 268 L 71 232 Z"
                  fill={skinPalette.skin}
                  stroke={ink}
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                />
                <path d="M 60 272 L 60 266 M 65 272 L 65 266" stroke={muscleStroke} strokeWidth="1.2" opacity="0.65" strokeLinecap="round" />
                <circle cx="66" cy="242" r="2.2" fill={skinPalette.shade} opacity="0.7" />
              </g>
            )}
            {/* Contoured Quad, Hamstring & Calf Leg */}
            <path
              d="M 62 222 Q 82 212 104 212 Q 122 204 138 206 L 140 232 Q 118 236 96 234 Q 80 242 64 242 Z"
              fill={specialLegFill}
              stroke={ink}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M 65 234 Q 84 234 98 227 Q 118 228 139 224 L 140 232 Q 118 236 96 234 Q 80 242 64 242 Z"
              fill={specialLegShade}
              opacity="0.52"
            />
            {showShorts && (
              <path d="M 104 212 Q 122 205 138 206 L 140 232 Q 120 235 106 235 Z" fill={outfit.primary} stroke={ink} strokeWidth="1.8" />
            )}
            <path d="M 78 225 Q 108 219 130 216" fill="none" stroke={muscleStroke} strokeWidth="1.45" opacity="0.65" strokeLinecap="round" />
            {/* Sculpted Muscular V-Taper Back/Chest/Core Torso */}
            <path
              d="M 128 203 Q 165 186 206 190 Q 212 208 206 226 Q 170 235 134 234 Z"
              fill={specialTorsoFill}
              stroke={ink}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {(isGravityPhysique || useBareUpperBody) && (
              <g>
                <path
                  d="M 134 221 Q 168 226 205 215 L 206 226 Q 170 235 134 234 Z"
                  fill={armShade}
                  opacity="0.52"
                />
                <path
                  d="M 142 207 Q 162 200 184 198 M 148 218 L 166 215 M 172 214 L 188 211 M 156 226 L 178 223"
                  fill="none"
                  stroke={muscleStroke}
                  strokeWidth="1.5"
                  opacity="0.75"
                  strokeLinecap="round"
                />
                <path d="M 142 197 Q 168 190 194 192" fill="none" stroke={muscleRim} strokeWidth="1.6" opacity={muscleRimOpacity} strokeLinecap="round" />
              </g>
            )}
            {showArmor && (
              <rect x="184" y="191" width="12" height="10" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.3" />
            )}
            {/* Belt Accent */}
            <rect x="132" y="200" width="10" height="34" transform="rotate(-7 137 217)" fill={outfit.belt} stroke={ink} strokeWidth="1.4" />
            {/* Seamlessly Attached Foreground Support Arm (cel-shaded tricep/deltoid/forearm) */}
            <path
              d="M 183 200 Q 198 194 206 204 Q 213 224 214 240 L 214 274 L 195 274 L 196 244 Q 190 228 185 216 Z"
              fill={armSkin}
              stroke="none"
            />
            <path
              d="M 192 210 L 198 242 L 196 274 L 203 274 L 204 240 L 197 204 Z"
              fill={armShade}
              opacity="0.52"
            />
            <path
              d="M 185 198 Q 199 194 206 204 L 214 240 L 214 274 L 195 274 L 196 244 L 186 216"
              fill="none"
              stroke={ink}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {!useBareUpperBody && (
              <path d="M 185 202 Q 194 209 187 217" fill="none" stroke={ink} strokeWidth="1.7" strokeLinecap="round" />
            )}
            <path d="M 192 206 Q 200 202 204 211 M 195 220 Q 204 228 202 240 M 205 246 L 206 262" fill="none" stroke={muscleStroke} strokeWidth="1.5" opacity="0.78" strokeLinecap="round" />
            <path d="M 207 208 L 211 236" fill="none" stroke={muscleRim} strokeWidth="1.4" opacity={muscleRimOpacity} strokeLinecap="round" />
            {raceId === 'namekian' && (
              <ellipse cx="206" cy="250" rx="3" ry="6" fill="#FB7185" stroke={ink} strokeWidth="1" />
            )}
            {showWristbands && (
              <rect x="194" y="256" width="21" height="10" fill={wristbandColor} stroke={ink} strokeWidth="1.3" />
            )}
            {renderAnimeHead(226, 188, 0.94, 8)}
          </g>
        </g>
      );
    }

    if (pose === 'SITUPS') {
      return (
        <g>
          <rect x="34" y="276" width="252" height="12" rx="4" fill="#1E293B" stroke={ink} strokeWidth="1.6" />
          {/* Pure Saiyan Tail */}
          {showPureSaiyanTail && (
            <path
              d="M 126 260 C 102 262, 82 254, 72 242 C 68 237, 75 232, 80 237 C 89 246, 106 254, 126 254"
              fill="none"
              stroke={specialTailHex}
              strokeWidth="7"
              strokeLinecap="round"
            />
          )}
          {/* Anchored Sculpted Bent Legs */}
          <path
            d="M 142 264 Q 166 232 192 212 Q 218 232 236 266 L 212 272 Q 200 250 190 238 Q 176 258 160 274 Z"
            fill={specialLegFill}
            stroke={ink}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M 192 222 Q 214 238 228 266 L 212 272 Q 200 250 190 238 L 160 274 L 154 270 Q 176 246 192 222 Z"
            fill={specialLegShade}
            opacity="0.46"
          />
          {showShorts && (
            <path d="M 142 264 Q 158 244 172 233 L 186 244 Q 172 260 160 274 Z" fill={outfit.primary} stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
          )}
          <path d="M 164 252 Q 182 230 192 222 M 204 236 Q 214 250 219 262" fill="none" stroke={muscleStroke} strokeWidth="1.45" opacity="0.68" strokeLinecap="round" />
          {showBoots ? (
            <path d="M 218 258 L 246 258 L 248 276 L 214 276 Z" fill={specialBootFill} stroke={ink} strokeWidth="1.8" />
          ) : (
            <g>
              <path d="M 216 260 L 234 256 C 244 260, 250 268, 248 276 L 214 276 Z" fill={skinPalette.skin} stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M 241 275 L 241 270 M 236 275 L 236 270" stroke={muscleStroke} strokeWidth="1.2" opacity="0.65" strokeLinecap="round" />
              <circle cx="222" cy="266" r="2.1" fill={skinPalette.shade} opacity="0.7" />
            </g>
          )}
          {/* Crunching Contoured Torso + Back Hair + Connected Arm + Head */}
          <g className="animate-situp-crunch">
            {renderBackHair(138, 152, 0.92, -12)}
            <path
              d="M 122 184 Q 142 177 162 186 Q 167 222 160 266 L 122 266 Q 116 224 122 184 Z"
              fill={specialTorsoFill}
              stroke={ink}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {(isGravityPhysique || useBareUpperBody) && (
              <g>
                {/* Right-flank cel shadow */}
                <path d="M 149 183 Q 162 186 162 200 L 160 266 L 147 266 Z" fill={armShade} opacity="0.48" />
                {/* Pec lower shadow & line */}
                <path
                  d="M 126 199 Q 142 207 159 199 M 142 186 L 142 254"
                  fill="none"
                  stroke={muscleStroke}
                  strokeWidth="1.6"
                  opacity="0.8"
                  strokeLinecap="round"
                />
                {/* Sculpted 6-Pack Ab Blocks */}
                {[212, 224, 236].map((ay, idx) => (
                  <g key={`sit-ab-${idx}`}>
                    <rect x="131" y={ay + 4} width="9" height="3.5" rx="1.2" fill={armShade} opacity="0.62" />
                    <rect x="144" y={ay + 4} width="9" height="3.5" rx="1.2" fill={armShade} opacity="0.62" />
                    <path d={`M 131 ${ay + 6} Q 135 ${ay + 8} 140 ${ay + 6} M 144 ${ay + 6} Q 148 ${ay + 8} 153 ${ay + 6}`} fill="none" stroke={muscleStroke} strokeWidth="1.35" opacity="0.76" strokeLinecap="round" />
                  </g>
                ))}
                <path d="M 126 226 L 132 254 M 157 226 L 152 254" fill="none" stroke={muscleStroke} strokeWidth="1.3" opacity="0.65" strokeLinecap="round" />
              </g>
            )}
            {showArmor && (
              <rect x="148" y="186" width="9" height="18" rx="1.5" fill="#FACC15" stroke={ink} strokeWidth="1.2" />
            )}
            {/* Closed & Seamlessly Attached Muscular Situp Arm */}
            <path
              d="M 136 186 L 138 198 L 123 196 L 106 168 L 124 156 L 138 174 Z"
              fill={armSkin}
              stroke="none"
            />
            <path
              d="M 123 196 L 106 168 L 112 164 L 127 190 L 137 192 L 136 198 Z"
              fill={armShade}
              opacity="0.54"
            />
            <path
              d="M 123 196 L 106 168 L 124 156 L 138 174 M 134 196 Q 127 194 123 196"
              fill="none"
              stroke={ink}
              strokeWidth="1.9"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path d="M 118 172 Q 123 177 127 184" fill="none" stroke={muscleStroke} strokeWidth="1.45" opacity="0.75" strokeLinecap="round" />
            {showWristbands && (
              <rect x="115" y="159" width="12" height="9" transform="rotate(-34 121 163)" fill={wristbandColor} stroke={ink} strokeWidth="1.2" />
            )}
            {renderAnimeHead(138, 152, 0.92, -12)}
          </g>
        </g>
      );
    }

    if (pose === 'MEDITATE') {
      const my0 = 112;
      return (
        <g className="animate-aura-float">
          {/* Levitating Ki Floor Rings */}
          <ellipse cx="160" cy="248" rx="84" ry="15" fill="none" stroke={auraHex} strokeWidth="2.5" strokeDasharray="10 6" opacity="0.85" />
          <ellipse cx="160" cy="248" rx="58" ry="10" fill={auraHex} fillOpacity="0.18" />
          {renderBackHair(160, 82, 1, 0)}
          {/* Pure Saiyan Tail */}
          {showPureSaiyanTail && (
            <path
              d="M 192 214 C 218 214, 240 202, 246 184 C 249 175, 240 172, 237 180 C 232 195, 214 205, 192 206"
              fill="none"
              stroke={specialTailHex}
              strokeWidth="7"
              strokeLinecap="round"
            />
          )}
          {/* Crossed Legs with Quad/Knee Shading & Bare/Booted Feet */}
          <path d="M 102 222 C 110 200, 210 200, 218 222 C 218 238, 102 238, 102 222 Z" fill={specialLegFill} stroke={ink} strokeWidth="2.2" />
          <path d="M 108 225 C 130 232, 190 232, 212 225 C 206 236, 114 236, 108 225 Z" fill={specialLegShade} opacity="0.54" />
          {showShorts && (
            <path d="M 124 207 L 196 207 L 192 225 L 128 225 Z" fill={outfit.primary} stroke={ink} strokeWidth="1.6" />
          )}
          <path d="M 114 218 Q 160 230 206 218 M 118 210 Q 134 214 146 220 M 202 210 Q 186 214 174 220" fill="none" stroke={muscleStroke} strokeWidth="1.45" opacity="0.65" strokeLinecap="round" />
          {/* Tucked Feet (Boots or Bare Ankles/Toes) */}
          <ellipse cx="144" cy="230" rx="13" ry="6" fill={specialBootFill} stroke={ink} strokeWidth="1.6" />
          <ellipse cx="176" cy="230" rx="13" ry="6" fill={specialBootFill} stroke={ink} strokeWidth="1.6" />
          {!showBoots && (
            <path d="M 136 230 L 138 227 M 141 231 L 142 227 M 184 230 L 182 227 M 179 231 L 178 227" stroke={muscleStroke} strokeWidth="1.1" opacity="0.65" strokeLinecap="round" />
          )}
          {/* Torso */}
          {renderAnimeTorso(20)}
          {/* Seamlessly Connected Folded Muscular Arms */}
          <path d={`M 134 ${my0 + 1} Q 115 ${my0 + 3} 112 ${my0 + 14} L 102 156 L 138 182 L 146 168 L 122 152 L 134 134 Z`} fill={armSkin} stroke="none" />
          <path d={`M 112 ${my0 + 14} L 102 156 L 138 182 L 142 175 L 111 153 L 121 132 Z`} fill={armShade} opacity="0.52" />
          <path d={`M 129 ${my0} Q 115 ${my0 + 3} 112 ${my0 + 14} L 102 156 L 138 182 L 146 168 L 122 152 L 132 134`} fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <path d={`M 186 ${my0 + 1} Q 205 ${my0 + 3} 208 ${my0 + 14} L 218 156 L 182 182 L 174 168 L 198 152 L 186 134 Z`} fill={armSkin} stroke="none" />
          <path d={`M 208 ${my0 + 14} L 218 156 L 182 182 L 178 175 L 209 153 L 199 132 Z`} fill={armShade} opacity="0.52" />
          <path d={`M 191 ${my0} Q 205 ${my0 + 3} 208 ${my0 + 14} L 218 156 L 182 182 L 174 168 L 198 152 L 188 134`} fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M 120 134 Q 114 142 112 150 M 200 134 Q 206 142 208 150" fill="none" stroke={muscleStroke} strokeWidth="1.45" opacity="0.74" strokeLinecap="round" />
          {showWristbands && (
            <>
              <rect x="130" y="167" width="10" height="13" transform="rotate(32 135 173)" fill={wristbandColor} stroke={ink} strokeWidth="1.2" />
              <rect x="180" y="167" width="10" height="13" transform="rotate(-32 185 173)" fill={wristbandColor} stroke={ink} strokeWidth="1.2" />
            </>
          )}
          {renderSeamlessShoulderShading(my0, 'DOWN', 'DOWN')}
          {renderAnimeHead(160, 82, 1, 0)}
        </g>
      );
    }

    if (pose === 'SLEEP') {
      return (
        <g>
          {/* Capsule Rest Mat & Soft Pillow */}
          <rect x="26" y="254" width="268" height="22" rx="8" fill="#1E293B" stroke={ink} strokeWidth="2" />
          <rect x="34" y="250" width="252" height="10" rx="4" fill="#334155" stroke={ink} strokeWidth="1.4" />
          <ellipse cx="74" cy="244" rx="28" ry="11" fill="#E2E8F0" stroke={ink} strokeWidth="1.8" />
          <path d="M 52 244 Q 74 249 96 244" fill="none" stroke="#94A3B8" strokeWidth="1.4" />

          {/* Reclined Sleeping Warrior Body */}
          <g className="animate-sleep-breathe">
            {renderBackHair(78, 224, 0.94, -76)}
            {/* Boots / Bare Feet stretched to the right */}
            {showBoots ? (
              <>
                <path d="M 248 228 L 274 226 C 280 232, 280 250, 272 252 L 246 250 Z" fill={specialBootFill} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
                <path d="M 242 234 L 266 234 C 272 240, 272 254, 264 256 L 240 254 Z" fill={specialBootFill} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
              </>
            ) : (
              <g>
                <path d="M 248 231 L 271 224 C 277 224, 280 236, 274 246 Q 262 252 246 249 Z" fill={skinPalette.skin} stroke={ink} strokeWidth="1.9" strokeLinejoin="round" />
                <path d="M 242 237 L 265 232 C 271 233, 273 245, 267 254 Q 254 258 240 254 Z" fill={skinPalette.skin} stroke={ink} strokeWidth="1.9" strokeLinejoin="round" />
                <path d="M 271 229 L 266 231 M 272 234 L 267 235 M 265 237 L 260 239 M 266 242 L 261 243" stroke={muscleStroke} strokeWidth="1.15" opacity="0.65" strokeLinecap="round" />
              </g>
            )}

            {/* Relaxed Contoured Legs */}
            <path d="M 176 226 Q 198 214 218 214 Q 236 220 250 232 L 246 252 Q 228 242 214 238 Q 196 246 174 250 Z" fill={specialLegFill} stroke={ink} strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M 175 241 Q 198 238 214 232 Q 230 238 247 245 L 246 252 Q 228 242 214 238 Q 196 246 174 250 Z" fill={specialLegShade} opacity="0.46" />
            {showShorts && (
              <path d="M 176 226 L 204 218 L 206 242 L 174 250 Z" fill={outfit.primary} stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
            )}
            {/* Gi Waist Sash */}
            <rect x="166" y="222" width="12" height="30" rx="3" fill={outfit.belt} stroke={ink} strokeWidth="1.6" />

            {/* Reclined Torso */}
            <path d="M 102 222 Q 136 218 170 220 L 172 254 Q 136 256 100 252 Z" fill={specialTorsoFill} stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
            {showArmor && (
              <rect x="106" y="223" width="14" height="10" rx="2" fill="#FACC15" stroke={ink} strokeWidth="1.2" />
            )}
            <path d="M 114 232 Q 134 236 154 234 M 120 244 L 158 244" stroke={muscleStroke} strokeWidth="1.35" opacity="0.52" strokeLinecap="round" />

            {/* Rear arm tucked behind head, attached at shoulder */}
            <path d="M 108 223 L 82 212 L 66 224 L 74 232 L 88 224 L 106 234 Z" fill={armSkin} stroke={ink} strokeWidth="1.9" strokeLinejoin="round" />
            {/* Foreground arm seamlessly emerging from shoulder across chest */}
            <path d="M 105 225 Q 116 225 126 233 L 156 238 L 166 248 L 152 254 L 118 247 Q 106 244 103 236 Z" fill={armSkin} stroke="none" />
            <path d="M 104 238 L 118 247 L 152 254 L 160 250 L 122 242 L 106 233 Z" fill={armShade} opacity="0.5" />
            <path d="M 108 225 Q 118 226 126 233 L 156 238 L 166 248 L 152 254 L 118 247 Q 108 245 104 238" fill="none" stroke={ink} strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" />
            {showWristbands && (
              <rect x="148" y="237" width="10" height="14" rx="2" fill={wristbandColor} stroke={ink} strokeWidth="1.2" />
            )}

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
          <stop offset="0%" stopColor={auraHex} stopOpacity="0.82" />
          <stop offset="48%" stopColor={auraSec} stopOpacity="0.52" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`aura-core-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.68" />
          <stop offset="45%" stopColor={auraSec} stopOpacity="0.46" />
          <stop offset="100%" stopColor={auraHex} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`aura-halo-${uid}`} cx="50%" cy="56%" r="52%">
          <stop offset="0%" stopColor={auraSec} stopOpacity="0.55" />
          <stop offset="52%" stopColor={auraHex} stopOpacity="0.26" />
          <stop offset="100%" stopColor={auraHex} stopOpacity="0" />
        </radialGradient>
        <filter id={`glow-${uid}`} x="-38%" y="-38%" width="176%" height="176%">
          <feGaussianBlur stdDeviation="5.5" result="blur" />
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
        fill="rgba(2, 6, 23, 0.82)"
      />

      {/* Ambient Aura Core Glow Behind Warrior */}
      {showAuraFlames && (
        <ellipse
          cx="160"
          cy="170"
          rx={isTransformPose ? 124 : 104}
          ry={isTransformPose ? 132 : 114}
          fill={`url(#aura-halo-${uid})`}
          opacity={isTransformPose ? 0.95 : 0.78}
        />
      )}

      {/* Ground Pressure Shockwaves */}
      {showAuraFlames && (
        <g>
          <ellipse
            cx="160"
            cy="286"
            rx="84"
            ry="13"
            fill="none"
            stroke={auraHex}
            strokeWidth="2.4"
            className="animate-ki-ground-wave"
          />
          <ellipse
            cx="160"
            cy="286"
            rx="62"
            ry="9"
            fill="none"
            stroke={auraSec}
            strokeWidth="1.8"
            style={{ animationDelay: '0.52s' }}
            className="animate-ki-ground-wave"
          />
          <ellipse cx="160" cy="287" rx="76" ry="11" fill={auraHex} fillOpacity="0.2" />
        </g>
      )}

      {/* Form-Distinct Layered Transformation Aura */}
      {showAuraFlames && (() => {
        const fid = form.id;
        const isGodFlame = fid === 'ssg';
        const isUltraInstinct = fid === 'ui' || fid === 'human_ui' || fid === 'human_no_ego';
        const isBlueForm = fid === 'ssb' || fid === 'ssb_kaioken';
        const isKaiokenForm =
          fid === 'kaioken' ||
          fid === 'half_kaioken' ||
          fid === 'human_kaioken' ||
          fid === 'nam_kaioken' ||
          fid === 'ssb_kaioken';
        const isBeastOrLegendary =
          fid === 'half_beast' ||
          fid === 'lssj' ||
          fid === 'lssj_fp' ||
          fid === 'half_lssj' ||
          fid === 'half_lssj_fp' ||
          fid === 'ssj3';
        const hasStardust =
          isBlueForm ||
          isUltraInstinct ||
          isGodFlame ||
          fid === 'half_beast' ||
          fid === 'fr_golden' ||
          fid === 'fr_true_golden' ||
          fid === 'fr_black' ||
          fid === 'nam_orange';

        return (
          <g filter={`url(#glow-${uid})`}>
            {/* Outer Kaioken Crimson Double-Shell (even wraps SSB in SSB Kaioken!) */}
            {isKaiokenForm && (
              <g className="animate-ki-flame-outer" style={{ animationDuration: '0.46s' }}>
                <path
                  d="M 70 286 L 56 212 L 76 196 L 52 126 L 86 112 L 78 44 L 122 58 L 160 2 L 198 58 L 242 44 L 234 112 L 268 126 L 244 196 L 264 212 L 250 286 Z"
                  fill={fid === 'ssb_kaioken' ? '#EF4444' : auraHex}
                  fillOpacity={fid === 'ssb_kaioken' ? 0.42 : 0.48}
                />
                <path
                  d="M 48 164 L 68 106 M 272 164 L 252 106 M 62 232 L 76 184 M 258 232 L 244 184"
                  stroke="#FCA5A5"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </g>
            )}

            {/* Primary Outer Aura Envelope (Smooth Fire for SSG, Shimmering Mist for UI, Jagged Spikes otherwise) */}
            {isGodFlame ? (
              <path
                d="M 88 286 C 64 236, 70 184, 88 148 C 72 118, 92 78, 120 56 C 132 28, 146 10, 160 4 C 174 10, 188 28, 200 56 C 228 78, 248 118, 232 148 C 250 184, 256 236, 232 286 Z"
                fill={`url(#aura-${uid})`}
                className="animate-ki-flame-outer"
              />
            ) : isUltraInstinct ? (
              <g className="animate-ki-flame-outer" style={{ animationDuration: '0.85s' }}>
                <path
                  d="M 82 286 C 66 226, 74 176, 90 132 C 80 86, 114 44, 144 20 L 160 4 L 176 20 C 206 44, 240 86, 230 132 C 246 176, 254 226, 238 286 Z"
                  fill={`url(#aura-${uid})`}
                />
                <path
                  d="M 96 284 C 86 224, 96 164, 112 110 C 122 72, 142 36, 160 16 C 178 36, 198 72, 208 110 C 224 164, 234 224, 224 284"
                  fill="none"
                  stroke="#E0F2FE"
                  strokeWidth="2.4"
                  opacity="0.8"
                />
              </g>
            ) : (
              <path
                d={
                  isBeastOrLegendary
                    ? 'M 72 286 L 54 214 L 78 196 L 54 128 L 88 114 L 80 42 L 124 58 L 160 2 L 196 58 L 240 42 L 232 114 L 266 128 L 242 196 L 266 214 L 248 286 Z'
                    : 'M 84 286 L 70 210 L 88 198 L 66 132 L 96 120 L 88 52 L 128 62 L 160 6 L 192 62 L 232 52 L 224 120 L 254 132 L 232 198 L 250 210 L 236 286 Z'
                }
                fill={`url(#aura-${uid})`}
                opacity={isTransformPose ? 0.96 : 0.78 * profile.auraIntensity}
                className="animate-ki-flame-outer"
              />
            )}

            {/* Mid-Layer Roaring Flame Tongues */}
            <path
              d="M 96 285 L 82 224 L 100 212 L 88 150 L 112 134 L 108 72 L 138 82 L 160 22 L 182 82 L 212 72 L 208 134 L 232 150 L 220 212 L 238 224 L 224 285 Z"
              fill={auraSec}
              fillOpacity={isTransformPose ? 0.42 : 0.28}
              className="animate-ki-flame-tongue"
            />

            {/* Blazing Inner White-Hot Core Envelope */}
            <path
              d="M 110 285 L 102 216 L 118 152 L 134 86 L 160 34 L 186 86 L 202 152 L 218 216 L 210 285 Z"
              fill={`url(#aura-core-${uid})`}
              opacity={isTransformPose ? 0.85 : 0.62}
              className="animate-ki-flame-inner"
            />

            {/* Side Rising Plumes */}
            <path
              d="M 88 264 Q 68 228 84 192 Q 74 232 96 268 Z M 232 264 Q 252 228 236 192 Q 246 232 224 268 Z"
              fill={auraSec}
              fillOpacity="0.72"
              className="animate-ki-flame-tongue"
              style={{ animationDelay: '0.22s' }}
            />

            {/* Divine / God-Ki Rising Stardust Particles */}
            {hasStardust && (
              <g>
                <circle cx="96" cy="212" r="2.4" fill="#FFFFFF" className="animate-ki-stardust-rise" />
                <circle cx="222" cy="196" r="2.2" fill={auraSec} className="animate-ki-stardust-rise" style={{ animationDelay: '0.35s' }} />
                <circle cx="114" cy="154" r="1.9" fill="#E0F2FE" className="animate-ki-stardust-rise" style={{ animationDelay: '0.7s' }} />
                <circle cx="208" cy="142" r="2.3" fill="#FFFFFF" className="animate-ki-stardust-rise" style={{ animationDelay: '1.05s' }} />
                <circle cx="136" cy="96" r="1.8" fill={auraSec} className="animate-ki-stardust-rise" style={{ animationDelay: '0.52s' }} />
                <circle cx="188" cy="88" r="2.0" fill="#FFFFFF" className="animate-ki-stardust-rise" style={{ animationDelay: '0.88s' }} />
              </g>
            )}
          </g>
        );
      })()}

      {/* Transformation Surge Pillar & Floating Debris */}
      {isTransformPose && (
        <g>
          <ellipse cx="160" cy="155" rx="94" ry="138" fill="none" stroke={auraSec} strokeWidth="2.8" strokeDasharray="16 8" opacity="0.78" />
          <ellipse cx="160" cy="155" rx="76" ry="120" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeDasharray="8 12" opacity="0.55" />
          <polygon points="58,272 68,260 78,274" fill="#475569" stroke={ink} strokeWidth="1.2" />
          <polygon points="246,266 258,254 266,270" fill="#475569" stroke={ink} strokeWidth="1.2" />
          <polygon points="80,214 90,204 95,218" fill="#64748B" stroke={ink} strokeWidth="1.1" />
          <polygon points="228,202 238,194 242,208" fill="#64748B" stroke={ink} strokeWidth="1.1" />
        </g>
      )}

      {/* Dual-Pass Branched Bio-Electric Lightning Bolts */}
      {(form.hasLightning || isTransformPose) && (
        <g filter={`url(#glow-${uid})`}>
          <g
            stroke={auraSec}
            strokeWidth="3.2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-ki-lightning-flicker"
          >
            <polyline points="68,214 92,174 74,162 104,116 90,104" />
            <polyline points="252,204 228,166 246,154 214,108 232,94" />
            <polyline points="100,66 120,40 108,26 128,12" />
            <polyline points="222,74 202,48 214,34" />
          </g>
          <g
            stroke="#FFFFFF"
            strokeWidth="1.35"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-ki-lightning-flicker"
            style={{ animationDelay: '0.18s' }}
          >
            <polyline points="68,214 92,174 74,162 104,116" />
            <polyline points="252,204 228,166 246,154 214,108" />
            <polyline points="100,66 120,40 108,26" />
          </g>
        </g>
      )}

      {/* Gravity Strain & Chamber Compression Waves */}
      {(pose === 'GRAVITY' || (inGravityChamber && pose !== 'SLEEP')) && (
        <g
          stroke="#C084FC"
          strokeWidth={pose === 'GRAVITY' ? '2.8' : '1.9'}
          fill="none"
          strokeLinecap="round"
          opacity={pose === 'GRAVITY' ? 0.88 : 0.42}
        >
          <path d="M 64 46 L 64 106 M 54 94 L 64 106 L 74 94" />
          <path d="M 256 46 L 256 106 M 246 94 L 256 106 L 266 94" />
          <ellipse cx="160" cy="286" rx={pose === 'GRAVITY' ? 98 : 88} ry="14" strokeOpacity={pose === 'GRAVITY' ? 0.55 : 0.35} />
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
            {renderBackHair(
              160,
              pose === 'GRAVITY' || pose === 'KI_CHARGE' ? 72 : 62,
              1,
              pose === 'STRIKE' ? 6 : pose === 'TRANSFORMING' ? -5 : 0
            )}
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
