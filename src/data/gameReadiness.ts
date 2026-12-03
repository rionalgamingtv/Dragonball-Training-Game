import { ActiveTab, PlayerProgress, SaiyanForm } from '../types/game';
import {
  formatDurationClock,
  formatPowerNumber,
  getAvailableFormsForPlayer,
  getEffectiveStats,
  getMasteryLevel,
  isEarthDragonBallsStone,
  meetsFormPowerAndStatRequirements,
} from './gameData';
import { getOtherworldKaiMaster, sanitizeOtherworldTraining } from './otherworldTrainingData';

export interface GameNavDestination {
  id: ActiveTab;
  label: string;
  shortLabel: string;
  shortcut: string;
  section: 'CORE' | 'COSMOS';
  description: string;
}

export const GAME_NAV_DESTINATIONS: GameNavDestination[] = [
  {
    id: 'DOJO',
    label: 'Training Dojo',
    shortLabel: 'Training',
    shortcut: '1',
    section: 'CORE',
    description: 'Drills, gravity chamber & weighted gear',
  },
  {
    id: 'FORMS',
    label: 'Transformations',
    shortLabel: 'Forms',
    shortcut: '2',
    section: 'CORE',
    description: 'Unlock & master racial forms',
  },
  {
    id: 'RACES',
    label: 'Races & Lineage',
    shortLabel: 'Races',
    shortcut: '3',
    section: 'CORE',
    description: 'Warrior species, bloodline & age',
  },
  {
    id: 'BATTLES',
    label: 'Saga Battles',
    shortLabel: 'Battles',
    shortcut: '4',
    section: 'COSMOS',
    description: 'DB, DBZ, Ginyu Force, GT, DBS, Grand Priest & Zeno',
  },
  {
    id: 'PLANETS',
    label: 'Galaxy Map',
    shortLabel: 'Galaxy',
    shortcut: '5',
    section: 'COSMOS',
    description: 'DBZ, DBGT & DBS planets across the cosmos',
  },
  {
    id: 'OTHERWORLD',
    label: 'Afterlife & Kais',
    shortLabel: 'Afterlife',
    shortcut: '6',
    section: 'COSMOS',
    description: 'Kai planets, Grand Kai Palace & Training Grounds',
  },
  {
    id: 'TOURNAMENT',
    label: 'Tournaments',
    shortLabel: 'Tournaments',
    shortcut: '7',
    section: 'COSMOS',
    description: 'World Tournament, Otherworld & Tournament of Power',
  },
  {
    id: 'DRAGON_BALLS',
    label: 'Dragon Balls',
    shortLabel: 'Dragon Balls',
    shortcut: '8',
    section: 'COSMOS',
    description: 'Earth, Namek & Super Dragon Balls',
  },
];

export type ReadinessTone = 'ready' | 'action' | 'warn';

export interface ReadinessItem {
  id: string;
  tone: ReadinessTone;
  label: string;
  detail: string;
  actionLabel: string;
  targetTab: ActiveTab;
}

export function getUnlockableFormsForPlayer(player: PlayerProgress): SaiyanForm[] {
  const effectiveStats = getEffectiveStats(player);
  if (effectiveStats.ageVitality.isTransformLockedByAge) {
    return [];
  }

  const raceForms = getAvailableFormsForPlayer(player);
  return raceForms.filter((form) => {
    if (player.unlockedForms.includes(form.id)) return false;
    const reqCheck = meetsFormPowerAndStatRequirements(player, form);
    if (!reqCheck.meetsAll) return false;
    if (form.unlockPriorFormMastery) {
      const priorXp = player.formMastery[form.unlockPriorFormMastery.formId] ?? 0;
      if (getMasteryLevel(priorXp) < form.unlockPriorFormMastery.level) return false;
    }
    return true;
  });
}

export function getPlayerReadinessItems(
  player: PlayerProgress,
  nowMs: number = Date.now()
): ReadinessItem[] {
  const items: ReadinessItem[] = [];
  const effectiveStats = getEffectiveStats(player);

  if (player.isGrandPriest && player.formerGrandPriestReadyToChallenge) {
    items.push({
      id: 'former-gp-rematch',
      tone: 'warn',
      label: 'Former Grand Priest Returns',
      detail: 'He has returned from 1 week in Otherworld to reclaim the Grand Priest title!',
      actionLabel: 'Defend Title',
      targetTab: 'BATTLES',
    });
  }

  if (player.isDead) {
    if (player.yemmaVerdict === 'PENDING') {
      items.push({
        id: 'yemma-judgment',
        tone: 'warn',
        label: "King Yemma's Judgment Awaits",
        detail: 'Stand before King Yemma at the Check-In Station to receive your Afterlife verdict.',
        actionLabel: 'Face Judgment',
        targetTab: 'OTHERWORLD',
      });
    } else if (player.yemmaVerdict === 'HFIL') {
      items.push({
        id: 'hfil-condemned',
        tone: 'warn',
        label: 'Condemned to HFIL',
        detail: 'Evil souls cannot return to the living world without the Dragon Balls!',
        actionLabel: 'Dragon Balls',
        targetTab: 'DRAGON_BALLS',
      });
    } else {
      const ow = sanitizeOtherworldTraining(player.otherworldTraining);
      const kai = getOtherworldKaiMaster(ow.activeMasterId);
      const remainingSec = player.afterlifeEndsAt
        ? Math.max(0, Math.ceil((player.afterlifeEndsAt - nowMs) / 1000))
        : 0;
      items.push({
        id: 'afterlife-spirit',
        tone: 'action',
        label: 'Otherworld Spirit',
        detail: `Training with ${kai.name}${remainingSec > 0 ? ` · Revives in ${formatDurationClock(remainingSec)}` : ''}`,
        actionLabel: 'Afterlife Map',
        targetTab: 'OTHERWORLD',
      });
    }
  }

  const earthReady =
    player.dragonBallsCollected.length >= 7 && !isEarthDragonBallsStone(player);
  const namekReady = player.namekDragonBallsCollected.length >= 7;
  const superReady = player.superDragonBallsCollected.length >= 7;
  if (earthReady || namekReady || superReady) {
    const readySets = [
      earthReady ? 'Shenron' : null,
      namekReady ? 'Porunga' : null,
      superReady ? 'Super Shenron' : null,
    ].filter(Boolean);
    items.push({
      id: 'dragon-balls-ready',
      tone: 'ready',
      label: `${readySets[0]} Ready to Summon`,
      detail: `${readySets.join(' & ')} all 7 Dragon Balls gathered`,
      actionLabel: 'Make a Wish',
      targetTab: 'DRAGON_BALLS',
    });
  }

  if (player.worldYear >= player.nextTournamentYear) {
    items.push({
      id: 'world-tournament-open',
      tone: 'ready',
      label: `World Tournament #${player.tournamentEdition} Open`,
      detail: `Year ${player.worldYear} · 5-year bracket ready`,
      actionLabel: 'Enter Arena',
      targetTab: 'TOURNAMENT',
    });
  }

  if (effectiveStats.ageVitality.isTransformLockedByAge) {
    items.push({
      id: 'age-locked',
      tone: 'warn',
      label: `Age ${effectiveStats.ageVitality.age} Transformation Seal`,
      detail: 'Past age 90, advanced forms are sealed. Reset age in Races or wish for Youth.',
      actionLabel: 'Adjust Age',
      targetTab: 'RACES',
    });
  }

  const unlockableForms = getUnlockableFormsForPlayer(player);
  if (unlockableForms.length > 0) {
    const nextForm = unlockableForms[0];
    items.push({
      id: 'unlock-form',
      tone: 'ready',
      label: `${nextForm.name} Ready to Unlock`,
      detail: `${unlockableForms.length} new transformation${unlockableForms.length > 1 ? 's' : ''} available (${formatPowerNumber(nextForm.unlockPowerLevel)} Base PL)`,
      actionLabel: 'Open Forms',
      targetTab: 'FORMS',
    });
  }

  if (
    typeof player.senzuHarvestReadyAt === 'number' &&
    player.senzuHarvestReadyAt <= nowMs
  ) {
    items.push({
      id: 'senzu-harvest-ready',
      tone: 'ready',
      label: 'Senzu Harvest Ready',
      detail: 'Korin’s Greenhouse batch is mature and ready to collect.',
      actionLabel: 'Collect Beans',
      targetTab: 'DOJO',
    });
  }

  const readyBounties = (player.activeBounties ?? []).filter(
    (b) => !b.claimed && b.progress >= b.target
  );
  if (readyBounties.length > 0) {
    items.push({
      id: 'bounty-claim-ready',
      tone: 'ready',
      label: `${readyBounties.length} Bounty Reward${readyBounties.length > 1 ? 's' : ''} Ready`,
      detail: `${readyBounties[0].title} completed — claim your Zeni & Base PL!`,
      actionLabel: 'Claim Bounty',
      targetTab: 'DOJO',
    });
  }

  if (player.stamina <= 20) {
    items.push({
      id: 'low-stamina',
      tone: 'warn',
      label: 'Low Stamina',
      detail:
        player.senzuBeans > 0
          ? `Use a Senzu Bean (${player.senzuBeans} left) or meditate in the Dojo.`
          : 'Meditate in the Dojo to recover stamina for heavier drills.',
      actionLabel: 'Open Dojo',
      targetTab: 'DOJO',
    });
  }

  return items;
}

export interface AccessibilitySettings {
  textScale: 'COMPACT' | 'STANDARD' | 'LARGE';
  highContrast: boolean;
  reducedMotion: boolean;
  showKeyboardHints: boolean;
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  textScale: 'STANDARD',
  highContrast: false,
  reducedMotion: false,
  showKeyboardHints: true,
};

const A11Y_STORAGE_KEY = 'saiyan_ascent_a11y_v1';

export function loadAccessibilitySettings(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return DEFAULT_ACCESSIBILITY_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
    return {
      textScale:
        parsed.textScale === 'LARGE'
          ? 'LARGE'
          : parsed.textScale === 'COMPACT'
          ? 'COMPACT'
          : 'STANDARD',
      highContrast: Boolean(parsed.highContrast),
      reducedMotion: Boolean(parsed.reducedMotion),
      showKeyboardHints:
        typeof parsed.showKeyboardHints === 'boolean' ? parsed.showKeyboardHints : true,
    };
  } catch {
    return DEFAULT_ACCESSIBILITY_SETTINGS;
  }
}

export function saveAccessibilitySettings(settings: AccessibilitySettings): void {
  try {
    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
