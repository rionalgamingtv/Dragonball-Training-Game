import {
  WarriorAlignment,
  WarriorBodyType,
  WarriorGender,
  WarriorNameMode,
  WarriorRaceId,
} from '../types/game';
import { getDefaultAlignmentForRace } from './gameData';

export interface BodyTypeOption {
  id: WarriorBodyType;
  label: string;
  subtitle: string;
  defaultHeightCm: Record<WarriorGender, number>;
  defaultWeightLbs: Record<WarriorGender, number>;
}

export interface ColorSwatchOption {
  name: string;
  hex: string;
}

export interface OutfitStyleOption {
  id: string;
  label: string;
  subtitle: string;
  defaultPrimary: string;
  defaultSecondary: string;
}

export interface GearStyleOption {
  id: string;
  label: string;
  defaultColor: string;
}

export interface CharacterDraft {
  nameMode: WarriorNameMode;
  firstName: string;
  lastName: string;
  customName: string;
  gender: WarriorGender;
  ageYears: number;
  bodyType: WarriorBodyType;
  heightCm: number;
  weightLbs: number;
  hairColor: string;
  eyeColor: string;
  outfitStyle: string;
  outfitPrimaryColor: string;
  outfitSecondaryColor: string;
  wristbandStyle: string;
  wristbandColor: string;
  bootStyle: string;
  bootColor: string;
  saiyanArmorStyle: string;
  saiyanArmorColor: string;
  scouterStyle: string;
  scouterColor: string;
  raceId: WarriorRaceId;
  alignment: WarriorAlignment;
}

export const OUTFIT_STYLE_OPTIONS: OutfitStyleOption[] = [
  { id: 'turtle_gi', label: 'Turtle School Gi', subtitle: 'Classic orange martial arts gi with blue sash', defaultPrimary: '#EA580C', defaultSecondary: '#1D4ED8' },
  { id: 'combat_suit', label: 'Saiyan Battle Jumpsuit', subtitle: 'Durable stretch jumpsuit for galactic warriors', defaultPrimary: '#1E293B', defaultSecondary: '#E2E8F0' },
  { id: 'whis_gi', label: 'Whis Training Suit', subtitle: 'Celestial martial arts uniform with gold emblem', defaultPrimary: '#0E7490', defaultSecondary: '#F97316' },
  { id: 'demonic_tunic', label: 'Demon Clan Tunic', subtitle: 'Dark purple ceremonial battle tunic', defaultPrimary: '#581C87', defaultSecondary: '#DC2626' },
  { id: 'casual_clothes', label: 'Earth Streetwear', subtitle: 'Comfortable casual tee and training pants', defaultPrimary: '#2563EB', defaultSecondary: '#94A3B8' },
  { id: 'monk_robes', label: 'Master Monk Robes', subtitle: 'Traditional disciplined monastic robes', defaultPrimary: '#991B1B', defaultSecondary: '#F59E0B' },
];

export const WRISTBAND_STYLE_OPTIONS: GearStyleOption[] = [
  { id: 'none', label: 'No Wristbands', defaultColor: '#1E293B' },
  { id: 'turtle_bands', label: 'Cloth Wristbands', defaultColor: '#2563EB' },
  { id: 'combat_bands', label: 'Reinforced Battle Bands', defaultColor: '#475569' },
  { id: 'heavy_weights', label: 'Heavy Training Bracers', defaultColor: '#64748B' },
  { id: 'spiked_guards', label: 'Elite Spiked Guards', defaultColor: '#DC2626' },
];

export const BOOT_STYLE_OPTIONS: GearStyleOption[] = [
  { id: 'none', label: 'Barefoot / Sandals', defaultColor: '#334155' },
  { id: 'martial_boots', label: 'Martial Arts Shoes', defaultColor: '#1E293B' },
  { id: 'saiyan_boots', label: 'Saiyan High Combat Boots', defaultColor: '#F8FAFC' },
  { id: 'heavy_boots', label: 'Heavy Iron-Plated Boots', defaultColor: '#475569' },
  { id: 'demonic_shoes', label: 'Demon Elite Boots', defaultColor: '#7E22CE' },
];

export const SAIYAN_ARMOR_STYLE_OPTIONS: GearStyleOption[] = [
  { id: 'none', label: 'No Armor (Outfit Only)', defaultColor: '#1E293B' },
  { id: 'armor_classic', label: 'Classic Chestplate (Yellow Straps)', defaultColor: '#F8FAFC' },
  { id: 'armor_shoulder_pads', label: 'Elite Shoulder-Pad Armor', defaultColor: '#E2E8F0' },
  { id: 'armor_sleek', label: 'Sleek Commander Armor', defaultColor: '#334155' },
  { id: 'armor_royal', label: 'Royal Prince Armor (Gold Trim)', defaultColor: '#FDF8F6' },
];

export const SCOUTER_STYLE_OPTIONS: GearStyleOption[] = [
  { id: 'none', label: 'No Scouter', defaultColor: '#1E293B' },
  { id: 'scouter_classic', label: 'Classic Ear Scouter', defaultColor: '#EF4444' },
  { id: 'scouter_sleek', label: 'Tactical Eye-Scanner HUD', defaultColor: '#10B981' },
];

export const SCOUTER_COLOR_PRESETS: ColorSwatchOption[] = [
  { name: 'Red Lens', hex: '#EF4444' },
  { name: 'Green Lens', hex: '#10B981' },
  { name: 'Blue Lens', hex: '#3B82F6' },
  { name: 'Purple Lens', hex: '#A855F7' },
];

export const HEIGHT_MIN_CM = 130;
export const HEIGHT_MAX_CM = 250;
export const WEIGHT_MIN_LBS = 80;
export const WEIGHT_MAX_LBS = 480;

export const BODY_TYPE_OPTIONS: BodyTypeOption[] = [
  {
    id: 'NORMAL',
    label: 'Normal Size',
    subtitle: 'Lean martial artist build with high agility',
    defaultHeightCm: { MALE: 172, FEMALE: 162 },
    defaultWeightLbs: { MALE: 146, FEMALE: 120 },
  },
  {
    id: 'MEDIUM',
    label: 'Medium Size',
    subtitle: 'Balanced, muscular combat-ready physique',
    defaultHeightCm: { MALE: 180, FEMALE: 168 },
    defaultWeightLbs: { MALE: 178, FEMALE: 142 },
  },
  {
    id: 'BULKY',
    label: 'Bulky Size',
    subtitle: 'Towering heavy-muscled powerhouse frame',
    defaultHeightCm: { MALE: 202, FEMALE: 182 },
    defaultWeightLbs: { MALE: 278, FEMALE: 196 },
  },
];

export const HAIR_COLOR_PRESETS: ColorSwatchOption[] = [
  { name: 'Jet Black', hex: '#171923' },
  { name: 'Golden Blond', hex: '#FACC15' },
  { name: 'Crimson Red', hex: '#EF4444' },
  { name: 'Royal Blue', hex: '#2563EB' },
  { name: 'Silver Glow', hex: '#E2E8F0' },
  { name: 'Rose Pink', hex: '#EC4899' },
  { name: 'Emerald Green', hex: '#10B981' },
  { name: 'Violet Purple', hex: '#8B5CF6' },
  { name: 'Chestnut Brown', hex: '#7C2D12' },
  { name: 'Copper Orange', hex: '#F97316' },
];

export const EYE_COLOR_PRESETS: ColorSwatchOption[] = [
  { name: 'Obsidian Black', hex: '#111827' },
  { name: 'Emerald Teal', hex: '#10B981' },
  { name: 'Cyan Blue', hex: '#38BDF8' },
  { name: 'Amber Gold', hex: '#F59E0B' },
  { name: 'Crimson Red', hex: '#DC2626' },
  { name: 'Violet Purple', hex: '#A855F7' },
  { name: 'Silver Mist', hex: '#CBD5E1' },
  { name: 'Warm Hazel', hex: '#92400E' },
];

const MALE_FIRST_NAMES = ['Son', 'Briefs', 'Kenji', 'Ren', 'Taro', 'Ryu', 'Kaito', 'Sora'];
const FEMALE_FIRST_NAMES = ['Son', 'Briefs', 'Hana', 'Aoi', 'Yuki', 'Mei', 'Nora', 'Kira'];
const LAST_NAMES = ['Goku', 'Gohan', 'Trunks', 'Pan', 'Bra', 'Videl', 'Sato', 'Kuro', 'Hoshino', 'Draco'];
const CUSTOM_NAMES_MALE = ['Kakarot', 'Broly', 'Vegeta', 'Bardock', 'Turles', 'Raditz', 'Toma', 'Cabba'];
const CUSTOM_NAMES_FEMALE = ['Caulifla', 'Kale', 'Fasha', 'Gine', 'Towa', 'Cheelai', 'Vados', 'Selypa'];

export function getBodyTypeMeta(bodyType?: WarriorBodyType): BodyTypeOption {
  return BODY_TYPE_OPTIONS.find((b) => b.id === bodyType) ?? BODY_TYPE_OPTIONS[1];
}

export function clampHeightCm(heightCm: number): number {
  if (!Number.isFinite(heightCm)) return 175;
  return Math.max(HEIGHT_MIN_CM, Math.min(HEIGHT_MAX_CM, Math.round(heightCm)));
}

export function clampWeightLbs(weightLbs: number): number {
  if (!Number.isFinite(weightLbs)) return 158;
  return Math.max(WEIGHT_MIN_LBS, Math.min(WEIGHT_MAX_LBS, Math.round(weightLbs)));
}

export function formatHeightDisplay(heightCm = 175): string {
  const clamped = clampHeightCm(heightCm);
  const totalInches = Math.round(clamped / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}" (${clamped} cm)`;
}

export function formatWeightDisplay(weightLbs = 158): string {
  const clamped = clampWeightLbs(weightLbs);
  const kg = Math.round(clamped * 0.453592);
  return `${clamped} lbs (${kg} kg)`;
}

export function isValidHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim());
}

export function resolveCharacterName(input: {
  nameMode?: WarriorNameMode;
  firstName?: string;
  lastName?: string;
  customName?: string;
  fallback?: string;
}): string {
  const mode = input.nameMode ?? 'CUSTOM';
  if (mode === 'FIRST_LAST') {
    const combined = `${input.firstName?.trim() ?? ''} ${input.lastName?.trim() ?? ''}`.trim();
    if (combined) return combined.slice(0, 28);
  } else {
    const custom = input.customName?.trim();
    if (custom) return custom.slice(0, 28);
  }
  return (input.fallback?.trim() || 'Kakarot').slice(0, 28);
}

export function rollRandomCharacterDraft(
  preferredRaceId?: WarriorRaceId
): CharacterDraft {
  const gender: WarriorGender = Math.random() < 0.5 ? 'MALE' : 'FEMALE';
  const bodyOption =
    BODY_TYPE_OPTIONS[Math.floor(Math.random() * BODY_TYPE_OPTIONS.length)];
  const nameMode: WarriorNameMode = Math.random() < 0.5 ? 'FIRST_LAST' : 'CUSTOM';
  const firstPool = gender === 'MALE' ? MALE_FIRST_NAMES : FEMALE_FIRST_NAMES;
  const customPool = gender === 'MALE' ? CUSTOM_NAMES_MALE : CUSTOM_NAMES_FEMALE;

  const firstName = firstPool[Math.floor(Math.random() * firstPool.length)];
  const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  const customName = customPool[Math.floor(Math.random() * customPool.length)];

  const racePool: WarriorRaceId[] = [
    'saiyan',
    'half_saiyan',
    'human',
    'namekian',
    'frieza',
    'majin',
    'android',
    'god_of_destruction',
  ];
  const raceId =
    preferredRaceId ?? racePool[Math.floor(Math.random() * racePool.length)];
  const heightVariance = Math.round((Math.random() - 0.5) * 14);
  const weightVariance = Math.round((Math.random() - 0.5) * 26);

  const hair = HAIR_COLOR_PRESETS[Math.floor(Math.random() * HAIR_COLOR_PRESETS.length)];
  const eye = EYE_COLOR_PRESETS[Math.floor(Math.random() * EYE_COLOR_PRESETS.length)];
  const outfit = OUTFIT_STYLE_OPTIONS[Math.floor(Math.random() * OUTFIT_STYLE_OPTIONS.length)];
  const wristband = WRISTBAND_STYLE_OPTIONS[Math.floor(Math.random() * WRISTBAND_STYLE_OPTIONS.length)];
  const boot = BOOT_STYLE_OPTIONS[Math.floor(Math.random() * BOOT_STYLE_OPTIONS.length)];
  const armor = (raceId === 'saiyan' || raceId === 'half_saiyan') && Math.random() < 0.6
    ? SAIYAN_ARMOR_STYLE_OPTIONS[Math.floor(Math.random() * (SAIYAN_ARMOR_STYLE_OPTIONS.length - 1)) + 1].id
    : 'none';
  const scouter = (raceId === 'saiyan' || raceId === 'half_saiyan') && Math.random() < 0.5
    ? SCOUTER_STYLE_OPTIONS[Math.floor(Math.random() * (SCOUTER_STYLE_OPTIONS.length - 1)) + 1].id
    : 'none';
  const scouterColor = SCOUTER_COLOR_PRESETS[Math.floor(Math.random() * SCOUTER_COLOR_PRESETS.length)].hex;
  const ages = [16, 18, 21, 24, 28, 34];

  return {
    nameMode,
    firstName,
    lastName,
    customName,
    gender,
    ageYears: ages[Math.floor(Math.random() * ages.length)],
    bodyType: bodyOption.id,
    heightCm: clampHeightCm(bodyOption.defaultHeightCm[gender] + heightVariance),
    weightLbs: clampWeightLbs(bodyOption.defaultWeightLbs[gender] + weightVariance),
    hairColor: hair.hex,
    eyeColor: eye.hex,
    outfitStyle: outfit.id,
    outfitPrimaryColor: outfit.defaultPrimary,
    outfitSecondaryColor: outfit.defaultSecondary,
    wristbandStyle: wristband.id,
    wristbandColor: wristband.defaultColor,
    bootStyle: boot.id,
    bootColor: boot.defaultColor,
    saiyanArmorStyle: armor,
    saiyanArmorColor: '#F8FAFC',
    scouterStyle: scouter,
    scouterColor,
    raceId,
    alignment: getDefaultAlignmentForRace(raceId),
  };
}
