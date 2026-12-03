import {
  GravityChamberClothing,
  PlayerProgress,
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

export type DragonBallOutfitEra = 'DB' | 'DBZ' | 'DBGT' | 'DBS';

export interface OutfitStyleOption {
  id: string;
  era: DragonBallOutfitEra;
  label: string;
  subtitle: string;
  defaultPrimary: string;
  defaultSecondary: string;
  pantsColor?: string;
  armorStyle?: string;
  armorColor?: string;
  wristbandStyle?: string;
  wristbandColor?: string;
  bootStyle?: string;
  bootColor?: string;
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

export const OUTFIT_ERA_LABELS: Record<DragonBallOutfitEra, string> = {
  DB: 'Dragon Ball',
  DBZ: 'Dragon Ball Z',
  DBGT: 'Dragon Ball GT',
  DBS: 'Dragon Ball Super',
};

export const OUTFIT_STYLE_OPTIONS: OutfitStyleOption[] = [
  // Dragon Ball (Original Series)
  {
    id: 'db_kid_blue_gi',
    era: 'DB',
    label: 'Kid Goku Blue Gi',
    subtitle: 'Original Dragon Ball indigo martial arts gi with white belt',
    defaultPrimary: '#1E3A8A',
    defaultSecondary: '#F8FAFC',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'martial_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'turtle_gi',
    era: 'DB',
    label: 'Turtle School Gi',
    subtitle: 'Classic orange Turtle Hermit gi with navy undershirt & sash',
    defaultPrimary: '#EA580C',
    defaultSecondary: '#1D4ED8',
    armorStyle: 'none',
    wristbandStyle: 'turtle_bands',
    wristbandColor: '#1D4ED8',
    bootStyle: 'martial_boots',
    bootColor: '#1D4ED8',
  },
  {
    id: 'db_crane_gi',
    era: 'DB',
    label: 'Crane School Tunic',
    subtitle: 'Tien & Chiaotzu emerald-green and gold martial arts tunic',
    defaultPrimary: '#15803D',
    defaultSecondary: '#FACC15',
    armorStyle: 'none',
    wristbandStyle: 'turtle_bands',
    wristbandColor: '#15803D',
    bootStyle: 'martial_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'db_roshi_aloha',
    era: 'DB',
    label: 'Master Roshi Aloha',
    subtitle: 'Kame House red aloha shirt & breezy training shorts',
    defaultPrimary: '#DC2626',
    defaultSecondary: '#FDE047',
    pantsColor: '#92400E',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'none',
  },
  {
    id: 'db_yamcha_bandit',
    era: 'DB',
    label: 'Desert Bandit Tunic',
    subtitle: 'Yamcha green wolf tunic with orange scarf and sash',
    defaultPrimary: '#059669',
    defaultSecondary: '#EA580C',
    armorStyle: 'none',
    wristbandStyle: 'combat_bands',
    wristbandColor: '#F8FAFC',
    bootStyle: 'martial_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'db_red_ribbon',
    era: 'DB',
    label: 'Red Ribbon Uniform',
    subtitle: 'Red Ribbon Army crimson officer jacket & dark trousers',
    defaultPrimary: '#991B1B',
    defaultSecondary: '#1E293B',
    pantsColor: '#1E293B',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'heavy_boots',
    bootColor: '#111827',
  },
  {
    id: 'monk_robes',
    era: 'DB',
    label: 'Orin Temple Robes',
    subtitle: 'Traditional crimson & saffron disciplined temple robes',
    defaultPrimary: '#B91C1C',
    defaultSecondary: '#F59E0B',
    pantsColor: '#D97706',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'martial_boots',
    bootColor: '#78350F',
  },
  {
    id: 'demonic_tunic',
    era: 'DB',
    label: 'Demon Clan Gi',
    subtitle: 'King Piccolo dark purple ceremonial battle tunic & red sash',
    defaultPrimary: '#581C87',
    defaultSecondary: '#DC2626',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'demonic_shoes',
    bootColor: '#78350F',
  },

  // Dragon Ball Z
  {
    id: 'combat_suit',
    era: 'DBZ',
    label: 'Saiyan Invasion Suit',
    subtitle: 'Dark battle jumpsuit paired with classic shoulder-pad armor',
    defaultPrimary: '#1E293B',
    defaultSecondary: '#E2E8F0',
    armorStyle: 'armor_shoulder_pads',
    armorColor: '#F8FAFC',
    wristbandStyle: 'gloves_white',
    wristbandColor: '#F8FAFC',
    bootStyle: 'saiyan_boots',
    bootColor: '#F8FAFC',
  },
  {
    id: 'dbz_namek_gi',
    era: 'DBZ',
    label: 'Namek Saga Goku Gi',
    subtitle: 'Bold orange gi with deep blue sash worn on Planet Namek',
    defaultPrimary: '#F97316',
    defaultSecondary: '#1E40AF',
    armorStyle: 'none',
    wristbandStyle: 'turtle_bands',
    wristbandColor: '#1E40AF',
    bootStyle: 'martial_boots',
    bootColor: '#1E40AF',
  },
  {
    id: 'dbz_vegeta_android',
    era: 'DBZ',
    label: 'Cell Saga Prince Armor',
    subtitle: 'Royal blue Saiyan bodysuit with gold-trimmed battle armor',
    defaultPrimary: '#1D4ED8',
    defaultSecondary: '#FACC15',
    armorStyle: 'armor_royal',
    armorColor: '#F8FAFC',
    wristbandStyle: 'gloves_white',
    wristbandColor: '#F8FAFC',
    bootStyle: 'saiyan_boots',
    bootColor: '#F8FAFC',
  },
  {
    id: 'dbz_yardrat',
    era: 'DBZ',
    label: 'Yardrat Battle Armor',
    subtitle: 'Asymmetrical Yardrat tunic with white shoulder plate & black sash',
    defaultPrimary: '#0284C7',
    defaultSecondary: '#F8FAFC',
    pantsColor: '#1E293B',
    armorStyle: 'none',
    wristbandStyle: 'combat_bands',
    wristbandColor: '#1E293B',
    bootStyle: 'martial_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'dbz_future_trunks',
    era: 'DBZ',
    label: 'Future Trunks Jacket',
    subtitle: 'Cropped Capsule Corp indigo denim jacket over black tank',
    defaultPrimary: '#4F46E5',
    defaultSecondary: '#111827',
    pantsColor: '#334155',
    armorStyle: 'none',
    wristbandStyle: 'combat_bands',
    wristbandColor: '#1E293B',
    bootStyle: 'trunks_boots',
    bootColor: '#FACC15',
  },
  {
    id: 'dbz_badman',
    era: 'DBZ',
    label: 'Vegeta BADMAN Shirt',
    subtitle: 'Iconic pink button-up shirt & bright yellow casual slacks',
    defaultPrimary: '#F472B6',
    defaultSecondary: '#FACC15',
    pantsColor: '#FACC15',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'martial_boots',
    bootColor: '#F8FAFC',
  },
  {
    id: 'dbz_piccolo_cape',
    era: 'DBZ',
    label: 'Piccolo Weighted Cape',
    subtitle: 'Purple Namekian gi topped with heavy white shoulder cape',
    defaultPrimary: '#4C1D95',
    defaultSecondary: '#F8FAFC',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'demonic_shoes',
    bootColor: '#78350F',
  },
  {
    id: 'dbz_android_17',
    era: 'DBZ',
    label: 'Android 17 Bandana',
    subtitle: 'Black tee over white sleeves, orange scarf & denim pants',
    defaultPrimary: '#18181B',
    defaultSecondary: '#F97316',
    pantsColor: '#2563EB',
    armorStyle: 'none',
    wristbandStyle: 'combat_bands',
    wristbandColor: '#18181B',
    bootStyle: 'martial_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'dbz_android_18',
    era: 'DBZ',
    label: 'Android 18 Denim Vest',
    subtitle: 'Classic Cell Saga blue denim vest over striped sleeves',
    defaultPrimary: '#1D4ED8',
    defaultSecondary: '#F8FAFC',
    pantsColor: '#1E3A8A',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'heavy_boots',
    bootColor: '#111827',
  },
  {
    id: 'dbz_saiyaman',
    era: 'DBZ',
    label: 'Great Saiyaman Cape',
    subtitle: 'Emerald superhero tunic, dark undersuit & flowing red cape',
    defaultPrimary: '#16A34A',
    defaultSecondary: '#DC2626',
    pantsColor: '#111827',
    armorStyle: 'none',
    wristbandStyle: 'gloves_white',
    wristbandColor: '#F8FAFC',
    bootStyle: 'trunks_boots',
    bootColor: '#F8FAFC',
  },
  {
    id: 'dbz_gohan_kai',
    era: 'DBZ',
    label: 'Supreme Kai Vestments',
    subtitle: 'Sacred World of the Kais indigo tunic with gold trim',
    defaultPrimary: '#312E81',
    defaultSecondary: '#FACC15',
    pantsColor: '#1E1B4B',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'martial_boots',
    bootColor: '#F8FAFC',
  },
  {
    id: 'dbz_metamoran',
    era: 'DBZ',
    label: 'Metamoran Fusion Vest',
    subtitle: 'Gogeta & Gotenks cropped black vest with padded gold trim',
    defaultPrimary: '#0F172A',
    defaultSecondary: '#FACC15',
    pantsColor: '#F8FAFC',
    armorStyle: 'none',
    wristbandStyle: 'turtle_bands',
    wristbandColor: '#0F172A',
    bootStyle: 'saiyan_boots',
    bootColor: '#0F172A',
  },
  {
    id: 'dbz_vegito',
    era: 'DBZ',
    label: 'Vegito Potara Gi',
    subtitle: 'Inverted royal blue outer gi layered over orange undershirt',
    defaultPrimary: '#1D4ED8',
    defaultSecondary: '#EA580C',
    armorStyle: 'none',
    wristbandStyle: 'gloves_white',
    wristbandColor: '#F8FAFC',
    bootStyle: 'saiyan_boots',
    bootColor: '#F8FAFC',
  },
  {
    id: 'dbz_majin_pants',
    era: 'DBZ',
    label: 'Majin Buu Battle Pants',
    subtitle: 'Bare-chest warrior look with puffy white pants & M-belt',
    defaultPrimary: '#F8FAFC',
    defaultSecondary: '#FACC15',
    armorStyle: 'none',
    wristbandStyle: 'combat_bands',
    wristbandColor: '#0F172A',
    bootStyle: 'demonic_shoes',
    bootColor: '#78350F',
  },
  {
    id: 'casual_clothes',
    era: 'DBZ',
    label: 'Cell Games Streetwear',
    subtitle: 'Relaxed Earth bomber tee & comfortable training pants',
    defaultPrimary: '#2563EB',
    defaultSecondary: '#94A3B8',
    pantsColor: '#334155',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'martial_boots',
    bootColor: '#1E293B',
  },

  // Dragon Ball GT
  {
    id: 'gt_goku_gi',
    era: 'DBGT',
    label: 'GT Goku Blue Gi',
    subtitle: 'Sky-blue GT martial arts tunic, white wrap & golden-yellow pants',
    defaultPrimary: '#2563EB',
    defaultSecondary: '#F8FAFC',
    pantsColor: '#FACC15',
    armorStyle: 'none',
    wristbandStyle: 'turtle_bands',
    wristbandColor: '#EC4899',
    bootStyle: 'martial_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'gt_vegeta_leather',
    era: 'DBGT',
    label: 'GT Vegeta Leather Vest',
    subtitle: 'Crimson sleeveless tank, dark leather vest & fingerless gloves',
    defaultPrimary: '#B91C1C',
    defaultSecondary: '#1E293B',
    pantsColor: '#334155',
    armorStyle: 'none',
    wristbandStyle: 'gt_fingerless',
    wristbandColor: '#1E293B',
    bootStyle: 'heavy_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'gt_trunks_coat',
    era: 'DBGT',
    label: 'GT Trunks Explorer Coat',
    subtitle: 'Grand Tour tan trench coat, black tee & explorer shorts',
    defaultPrimary: '#D97706',
    defaultSecondary: '#1E293B',
    pantsColor: '#78350F',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'trunks_boots',
    bootColor: '#475569',
  },
  {
    id: 'gt_pan_outfit',
    era: 'DBGT',
    label: 'GT Pan Crop & Bandana',
    subtitle: 'Red sleeveless top, orange neck bandana & denim battle shorts',
    defaultPrimary: '#DC2626',
    defaultSecondary: '#F97316',
    pantsColor: '#2563EB',
    armorStyle: 'none',
    wristbandStyle: 'turtle_bands',
    wristbandColor: '#DC2626',
    bootStyle: 'martial_boots',
    bootColor: '#78350F',
  },
  {
    id: 'gt_uub_gi',
    era: 'DBGT',
    label: 'GT Majuub Martial Vest',
    subtitle: 'Teal martial arts vest with golden trim & crisp white pants',
    defaultPrimary: '#0F766E',
    defaultSecondary: '#FACC15',
    pantsColor: '#F8FAFC',
    armorStyle: 'none',
    wristbandStyle: 'turtle_bands',
    wristbandColor: '#0F766E',
    bootStyle: 'martial_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'gt_baby_armor',
    era: 'DBGT',
    label: 'Baby Vegeta Dark Armor',
    subtitle: 'Tuffle-infused indigo bodysuit with dark-gold battle armor',
    defaultPrimary: '#312E81',
    defaultSecondary: '#F59E0B',
    pantsColor: '#1E1B4B',
    armorStyle: 'armor_royal',
    armorColor: '#1E293B',
    wristbandStyle: 'combat_bands',
    wristbandColor: '#F59E0B',
    bootStyle: 'saiyan_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'gt_ssj4_pants',
    era: 'DBGT',
    label: 'GT Primal SSJ4 Pants',
    subtitle: 'Exposed primal chest with golden battle pants & cyan sash',
    defaultPrimary: '#FACC15',
    defaultSecondary: '#0284C7',
    pantsColor: '#FACC15',
    armorStyle: 'none',
    wristbandStyle: 'turtle_bands',
    wristbandColor: '#0284C7',
    bootStyle: 'martial_boots',
    bootColor: '#1E293B',
  },

  // Dragon Ball Super
  {
    id: 'whis_gi',
    era: 'DBS',
    label: 'DBS Whis Symbol Gi',
    subtitle: 'Celestial orange training gi with blue sash & Whis seal',
    defaultPrimary: '#EA580C',
    defaultSecondary: '#1D4ED8',
    armorStyle: 'none',
    wristbandStyle: 'whis_bands',
    wristbandColor: '#1D4ED8',
    bootStyle: 'martial_boots',
    bootColor: '#1D4ED8',
  },
  {
    id: 'dbs_vegeta_whis',
    era: 'DBS',
    label: 'DBS Whis Grey Armor',
    subtitle: 'Charcoal tactical undersuit paired with Whis grey battle armor',
    defaultPrimary: '#334155',
    defaultSecondary: '#94A3B8',
    armorStyle: 'armor_whis',
    armorColor: '#475569',
    wristbandStyle: 'gloves_white',
    wristbandColor: '#F8FAFC',
    bootStyle: 'saiyan_boots',
    bootColor: '#F8FAFC',
  },
  {
    id: 'dbs_trunks_scarf',
    era: 'DBS',
    label: 'DBS Trunks Red Scarf Coat',
    subtitle: 'Future Saga blue Capsule jacket paired with iconic red scarf',
    defaultPrimary: '#1D4ED8',
    defaultSecondary: '#DC2626',
    pantsColor: '#1E293B',
    armorStyle: 'none',
    wristbandStyle: 'combat_bands',
    wristbandColor: '#1E293B',
    bootStyle: 'heavy_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'dbs_gohan_tracksuit',
    era: 'DBS',
    label: 'DBS Gohan Tracksuit',
    subtitle: 'Resurrection F vibrant emerald & white athletic zip tracksuit',
    defaultPrimary: '#16A34A',
    defaultSecondary: '#F8FAFC',
    armorStyle: 'none',
    wristbandStyle: 'none',
    bootStyle: 'martial_boots',
    bootColor: '#F8FAFC',
  },
  {
    id: 'dbs_android_17_park',
    era: 'DBS',
    label: 'DBS Park Ranger 17',
    subtitle: 'Tournament of Power emerald "MIR" ranger shirt & dark jeans',
    defaultPrimary: '#10B981',
    defaultSecondary: '#1E293B',
    pantsColor: '#1E293B',
    armorStyle: 'none',
    wristbandStyle: 'combat_bands',
    wristbandColor: '#0F172A',
    bootStyle: 'martial_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'dbs_broly_armor',
    era: 'DBS',
    label: 'DBS Broly Armor & Ba Pelt',
    subtitle: 'Dark Frieza Force armor with green Ba ear waist pelt',
    defaultPrimary: '#581C87',
    defaultSecondary: '#84CC16',
    pantsColor: '#581C87',
    armorStyle: 'armor_broly',
    armorColor: '#1E293B',
    wristbandStyle: 'heavy_weights',
    wristbandColor: '#64748B',
    bootStyle: 'heavy_boots',
    bootColor: '#1E293B',
  },
  {
    id: 'dbs_pride_trooper',
    era: 'DBS',
    label: 'DBS Pride Trooper Suit',
    subtitle: 'Universe 11 crimson & obsidian Justice Trooper uniform',
    defaultPrimary: '#DC2626',
    defaultSecondary: '#0F172A',
    armorStyle: 'none',
    wristbandStyle: 'gloves_white',
    wristbandColor: '#F8FAFC',
    bootStyle: 'saiyan_boots',
    bootColor: '#F8FAFC',
  },
  {
    id: 'dbs_destroyer',
    era: 'DBS',
    label: 'God of Destruction Attire',
    subtitle: 'Beerus royal collar necklace, diamond sash & pantaloons',
    defaultPrimary: '#1E1B4B',
    defaultSecondary: '#FACC15',
    pantsColor: '#312E81',
    armorStyle: 'none',
    wristbandStyle: 'potara_bracers',
    wristbandColor: '#FACC15',
    bootStyle: 'destroyer_shoes',
    bootColor: '#1E1B4B',
  },
  {
    id: 'dbs_black_gi',
    era: 'DBS',
    label: 'Goku Black Rose Gi',
    subtitle: 'Dark charcoal long-sleeve gi with crimson undershirt & sash',
    defaultPrimary: '#1F2937',
    defaultSecondary: '#DC2626',
    pantsColor: '#111827',
    armorStyle: 'none',
    wristbandStyle: 'turtle_bands',
    wristbandColor: '#DC2626',
    bootStyle: 'saiyan_boots',
    bootColor: '#F8FAFC',
  },
  {
    id: 'dbs_mui_torn',
    era: 'DBS',
    label: 'T.O.P. Battle-Torn Gi',
    subtitle: 'Shredded blue undershirt & rugged orange pants from Ultra Instinct',
    defaultPrimary: '#1D4ED8',
    defaultSecondary: '#EA580C',
    pantsColor: '#EA580C',
    armorStyle: 'none',
    wristbandStyle: 'turtle_bands',
    wristbandColor: '#1D4ED8',
    bootStyle: 'martial_boots',
    bootColor: '#1D4ED8',
  },
];

export function getOutfitStyleMeta(outfitStyle?: string): OutfitStyleOption {
  return (
    OUTFIT_STYLE_OPTIONS.find((o) => o.id === outfitStyle) ??
    OUTFIT_STYLE_OPTIONS.find((o) => o.id === 'turtle_gi') ??
    OUTFIT_STYLE_OPTIONS[0]
  );
}

export function getOutfitPantsColor(
  outfitStyle: string | undefined,
  primaryColor: string
): string {
  const opt = OUTFIT_STYLE_OPTIONS.find((o) => o.id === outfitStyle);
  if (opt?.pantsColor) return opt.pantsColor;
  return primaryColor;
}

export function isBareTorsoOutfitId(outfitStyle?: string): boolean {
  return outfitStyle === 'dbz_majin_pants' || outfitStyle === 'gt_ssj4_pants';
}

export function isShortsOutfitId(outfitStyle?: string): boolean {
  return (
    outfitStyle === 'db_roshi_aloha' ||
    outfitStyle === 'gt_trunks_coat' ||
    outfitStyle === 'gt_pan_outfit'
  );
}

export function buildOutfitSwitchPatch(
  prev: PlayerProgress,
  opt: OutfitStyleOption,
  scope: 'CHAMBER' | 'BATTLE' | 'AFTERLIFE' | 'BOTH' = 'BOTH'
): Partial<PlayerProgress> {
  const armorStyle = opt.armorStyle ?? 'none';
  const hasArmor = armorStyle !== 'none';
  const wristbandStyle = opt.wristbandStyle ?? 'none';
  const hasWristbands = wristbandStyle !== 'none';
  const bootStyle = opt.bootStyle ?? 'martial_boots';
  const hasBoots = bootStyle !== 'none';
  const isBareTorso = isBareTorsoOutfitId(opt.id);
  const isShorts = isShortsOutfitId(opt.id);

  const prevChamber: GravityChamberClothing = prev.chamberClothing ?? {
    shirt: false,
    armor: false,
    shortsMode: false,
    wristbands: Boolean(prev.wristbandStyle && prev.wristbandStyle !== 'none'),
    boots: Boolean(prev.bootStyle && prev.bootStyle !== 'none'),
    scouter: Boolean(prev.scouterStyle && prev.scouterStyle !== 'none'),
  };

  const prevBattle: GravityChamberClothing = prev.battleClothing ?? {
    shirt: !isBareTorsoOutfitId(prev.outfitStyle),
    armor: Boolean(prev.saiyanArmorStyle && prev.saiyanArmorStyle !== 'none'),
    shortsMode: isShortsOutfitId(prev.outfitStyle),
    wristbands: Boolean(prev.wristbandStyle && prev.wristbandStyle !== 'none'),
    boots: Boolean(prev.bootStyle && prev.bootStyle !== 'none'),
    scouter: Boolean(prev.scouterStyle && prev.scouterStyle !== 'none'),
  };

  const prevAfterlife: GravityChamberClothing = prev.afterlifeClothing ?? {
    shirt: !isBareTorsoOutfitId(prev.outfitStyle),
    armor: Boolean(prev.saiyanArmorStyle && prev.saiyanArmorStyle !== 'none'),
    shortsMode: isShortsOutfitId(prev.outfitStyle),
    wristbands: Boolean(prev.wristbandStyle && prev.wristbandStyle !== 'none'),
    boots: Boolean(prev.bootStyle && prev.bootStyle !== 'none'),
    scouter: Boolean(prev.scouterStyle && prev.scouterStyle !== 'none'),
  };

  const patch: Partial<PlayerProgress> = {
    outfitStyle: opt.id,
    outfitPrimaryColor: opt.defaultPrimary,
    outfitSecondaryColor: opt.defaultSecondary,
    saiyanArmorStyle: armorStyle,
    saiyanArmorColor: opt.armorColor ?? prev.saiyanArmorColor ?? '#F8FAFC',
    wristbandStyle,
    wristbandColor: opt.wristbandColor ?? prev.wristbandColor ?? '#1D4ED8',
    bootStyle,
    bootColor: opt.bootColor ?? prev.bootColor ?? '#1E293B',
  };

  if (scope === 'CHAMBER' || scope === 'BOTH') {
    patch.chamberClothing = {
      ...prevChamber,
      shirt: !isBareTorso,
      armor: hasArmor,
      shortsMode: isShorts,
      wristbands: hasWristbands,
      boots: hasBoots,
    };
  }

  if (scope === 'BATTLE' || scope === 'BOTH') {
    patch.battleClothing = {
      ...prevBattle,
      shirt: !isBareTorso,
      armor: hasArmor,
      shortsMode: isShorts,
      wristbands: hasWristbands,
      boots: hasBoots,
    };
  }

  if (scope === 'AFTERLIFE' || scope === 'BOTH') {
    patch.afterlifeClothing = {
      ...prevAfterlife,
      shirt: !isBareTorso,
      armor: hasArmor,
      shortsMode: isShorts,
      wristbands: hasWristbands,
      boots: hasBoots,
    };
  }

  return patch;
}

export const WRISTBAND_STYLE_OPTIONS: GearStyleOption[] = [
  { id: 'none', label: 'No Wristbands', defaultColor: '#1E293B' },
  { id: 'turtle_bands', label: 'Cloth Wristbands', defaultColor: '#2563EB' },
  { id: 'combat_bands', label: 'Reinforced Battle Bands', defaultColor: '#475569' },
  { id: 'heavy_weights', label: 'Heavy Training Bracers', defaultColor: '#64748B' },
  { id: 'spiked_guards', label: 'Elite Spiked Guards', defaultColor: '#DC2626' },
  { id: 'gloves_white', label: 'Saiyan / Trooper White Gloves', defaultColor: '#F8FAFC' },
  { id: 'gt_fingerless', label: 'GT Fingerless Combat Gloves', defaultColor: '#1E293B' },
  { id: 'whis_bands', label: 'Whis Symbol Wristbands', defaultColor: '#1D4ED8' },
  { id: 'potara_bracers', label: 'Destroyer / Kai Gold Bracers', defaultColor: '#FACC15' },
];

export const BOOT_STYLE_OPTIONS: GearStyleOption[] = [
  { id: 'none', label: 'Barefoot / Sandals', defaultColor: '#334155' },
  { id: 'martial_boots', label: 'Martial Arts Boots', defaultColor: '#1E293B' },
  { id: 'saiyan_boots', label: 'Saiyan High Combat Boots', defaultColor: '#F8FAFC' },
  { id: 'trunks_boots', label: 'Capsule Fold-Top Boots', defaultColor: '#FACC15' },
  { id: 'heavy_boots', label: 'Heavy Iron-Plated Boots', defaultColor: '#475569' },
  { id: 'demonic_shoes', label: 'Demon Clan Pointed Shoes', defaultColor: '#78350F' },
  { id: 'destroyer_shoes', label: 'Destroyer Pointed Boots', defaultColor: '#1E1B4B' },
];

export const SAIYAN_ARMOR_STYLE_OPTIONS: GearStyleOption[] = [
  { id: 'none', label: 'No Armor (Outfit Only)', defaultColor: '#1E293B' },
  { id: 'armor_classic', label: 'Classic Chestplate (Yellow Straps)', defaultColor: '#F8FAFC' },
  { id: 'armor_shoulder_pads', label: 'Elite Shoulder-Pad Armor', defaultColor: '#E2E8F0' },
  { id: 'armor_sleek', label: 'Sleek Commander Armor', defaultColor: '#334155' },
  { id: 'armor_royal', label: 'Royal Prince Armor (Gold Trim)', defaultColor: '#FDF8F6' },
  { id: 'armor_whis', label: 'Whis Training Grey Armor', defaultColor: '#475569' },
  { id: 'armor_broly', label: 'DBS Broly Frieza-Force Armor', defaultColor: '#1E293B' },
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
  const wristband =
    WRISTBAND_STYLE_OPTIONS.find((w) => w.id === outfit.wristbandStyle) ??
    WRISTBAND_STYLE_OPTIONS[Math.floor(Math.random() * WRISTBAND_STYLE_OPTIONS.length)];
  const boot =
    BOOT_STYLE_OPTIONS.find((b) => b.id === outfit.bootStyle) ??
    BOOT_STYLE_OPTIONS[Math.floor(Math.random() * BOOT_STYLE_OPTIONS.length)];
  const armor =
    outfit.armorStyle && outfit.armorStyle !== 'none'
      ? outfit.armorStyle
      : (raceId === 'saiyan' || raceId === 'half_saiyan') && Math.random() < 0.45
      ? SAIYAN_ARMOR_STYLE_OPTIONS[Math.floor(Math.random() * (SAIYAN_ARMOR_STYLE_OPTIONS.length - 1)) + 1].id
      : 'none';
  const armorColor = outfit.armorColor ?? '#F8FAFC';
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
    wristbandColor: outfit.wristbandColor ?? wristband.defaultColor,
    bootStyle: boot.id,
    bootColor: outfit.bootColor ?? boot.defaultColor,
    saiyanArmorStyle: armor,
    saiyanArmorColor: armorColor,
    scouterStyle: scouter,
    scouterColor,
    raceId,
    alignment: getDefaultAlignmentForRace(raceId),
  };
}
