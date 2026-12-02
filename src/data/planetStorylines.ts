import {
  PlanetStoryProgress,
  PlanetStorylineConfig,
  PlayerProgress,
} from '../types/game';
import { getEffectivePowerLevel } from './gameData';
import { GALAXY_PLANETS } from './galaxyPlanets';

export const KING_VEGETA_RETURN_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export const PLANET_STORYLINES: Record<string, PlanetStorylineConfig> = {
  dbz_earth: {
    planetId: 'dbz_earth',
    arcTitle: 'The Saiyan Vanguard Arrival',
    antagonistName: 'Vegeta (Saiyan Saga)',
    bossId: 'vegeta',
    noticeEffectivePL: 18_000,
    enforcesExile: false,
    unawareSummary:
      'Earth lies quiet beneath Capsule Corp satellites. Rise past 18,000 Combat PL and Saiyan space pods will intercept your energy.',
    noticeTitle: 'Saiyan Pods Entering Earth Orbit',
    noticeDialogue:
      'Vegeta’s scouter locks onto your rising ki across Earth! He descends to claim the Dragon Balls and crush any Earthling resistance.',
    victoryTitle: 'Guardian of Earth',
    victoryEpilogue:
      'You repelled the Saiyan invasion above Earth’s wastelands and earned the enduring title Guardian of Earth.',
  },
  dbz_king_kai: {
    planetId: 'dbz_king_kai',
    arcTitle: 'North Kai’s 10x Trial',
    antagonistName: 'North Kai (King Kai)',
    bossId: 'king_kai_boss',
    noticeEffectivePL: 4_000,
    enforcesExile: false,
    unawareSummary:
      'King Kai watches from the end of Snake Way. Prove your ki discipline past 4,000 Combat PL to earn his formal martial trial.',
    noticeTitle: 'King Kai Requests a Spar',
    noticeDialogue:
      '“Heh! Before I recognize you as a true student of the North Quadrant, show me you can keep up under 10x gravity!”',
    victoryTitle: 'Disciple of North Kai',
    victoryEpilogue:
      'Impressed by your mastery of 10x gravity, King Kai names you an honored Disciple of North Kai.',
  },
  dbz_namek: {
    planetId: 'dbz_namek',
    arcTitle: 'Frieza’s Dragon Ball Purge',
    antagonistName: 'Frieza (100% Final Form)',
    bossId: 'frieza_final',
    noticeEffectivePL: 50_000_000,
    enforcesExile: true,
    unawareSummary:
      'Frieza’s scouts scour Namek’s emerald plains. Cross 50M Combat PL and Emperor Frieza will place Namek under orbital lockdown.',
    noticeTitle: 'Frieza Locks Down Planet Namek',
    noticeDialogue:
      'Frieza detects an insolent powerhouse interfering with his immortality wish and seals Namek’s skies against you!',
    exileBanNote:
      'Barred from Namek by Frieza’s imperial blockade — defeat Frieza (100% Final Form) to liberate the planet.',
    victoryTitle: 'Liberator of Namek',
    victoryEpilogue:
      'With Frieza shattered, the Namekian Dragon Clan hails you as the Liberator of Namek.',
  },
  dbz_yardrat: {
    planetId: 'dbz_yardrat',
    arcTitle: 'Invasion of the Body Snatcher',
    antagonistName: 'Captain Ginyu',
    bossId: 'ginyu',
    noticeEffectivePL: 1_800_000,
    enforcesExile: false,
    unawareSummary:
      'Yardratian elders train quietly in Spirit Control. Reach 1.8M Combat PL and Captain Ginyu will arrive hunting your body.',
    noticeTitle: 'Captain Ginyu Targets Your Body',
    noticeDialogue:
      '“That battle power on Yardrat is magnificent! Stand still for a moment — your body belongs to the Ginyu Force now!”',
    victoryTitle: 'Yardrat Spirit Protector',
    victoryEpilogue:
      'You foiled Ginyu’s Body Change ambush, safeguarding Yardrat’s Spirit Control sanctuaries.',
  },
  dbz_vegeta: {
    planetId: 'dbz_vegeta',
    arcTitle: 'Royal Decree of Exile',
    antagonistName: 'King Vegeta',
    bossId: 'king_vegeta',
    noticeEffectivePL: 10_000_000,
    noticeBasePL: 2_000_000,
    enforcesExile: true,
    unawareSummary:
      'Royal scouters monitor your arrival on Planet Vegeta. Surpass 2M Base PL or 10M Combat PL and King Vegeta will see you as a threat to his crown.',
    noticeTitle: 'Thrown into the Wastes of Vegeta!',
    noticeDialogue:
      'King Vegeta takes notice of your surging power and casts you out of the Saiyan Palace into the Wastes of Vegeta—unless you challenge him and unseat him as King!',
    exileBanNote:
      'Barred from the Saiyan Palace and cast into the Wastes of Vegeta! Train in the harsh 10x gravity wastes and defeat King Vegeta to claim the throne.',
    victoryTitle: 'King of the Saiyans',
    victoryEpilogue:
      'You unseated King Vegeta and claimed the crown as King of the Saiyans! King Vegeta fled in disgrace and vowed to return in 30 days for the throne.',
    rematchDelayMs: KING_VEGETA_RETURN_MS,
    rematchLabel: 'King Vegeta Throne Return',
    rematchDialogue:
      'After 30 days of brutal exile, King Vegeta has returned to Planet Vegeta to challenge you for the Saiyan throne!',
  },
  dbz_new_namek: {
    planetId: 'dbz_new_namek',
    arcTitle: 'Shadow of the Big Gete Star',
    antagonistName: 'Metal Cooler',
    bossId: 'metal_cooler',
    noticeEffectivePL: 280_000_000,
    enforcesExile: true,
    unawareSummary:
      'New Namek flourishes peacefully until metallic tendrils orbit its horizon. Past 280M Combat PL, Metal Cooler seals the atmosphere.',
    noticeTitle: 'Big Gete Star Quarantine',
    noticeDialogue:
      'Metal Cooler’s mechanical swarm surrounds New Planet Namek and banishes outsiders while draining the world’s core.',
    exileBanNote:
      'New Planet Namek is quarantined by Metal Cooler’s legions — defeat Metal Cooler to break the siege.',
    victoryTitle: 'Savior of New Namek',
    victoryEpilogue:
      'Metal Cooler’s core lies in ruins, freeing New Planet Namek’s skies and Dragon Clan.',
  },
  dbz_sacred_kai: {
    planetId: 'dbz_sacred_kai',
    arcTitle: 'Primordial Breach',
    antagonistName: 'Kid Buu',
    bossId: 'kid_buu',
    noticeEffectivePL: 18_000_000_000,
    enforcesExile: false,
    unawareSummary:
      'The Kaioshin realm resonates with ancient divine ki. At 18B Combat PL, Kid Buu’s Instant Transmission tracks your aura here.',
    noticeTitle: 'Kid Buu Invades the Sacred Realm',
    noticeDialogue:
      'A cackling pink menace warps straight onto the Sacred World of the Kai, threatening to obliterate the realm itself!',
    victoryTitle: 'Champion of the Kais',
    victoryEpilogue:
      'You vanquished Kid Buu in the Kaioshin Realm and earned eternal gratitude as Champion of the Kais.',
  },
  dbgt_imecka: {
    planetId: 'dbgt_imecka',
    arcTitle: 'Don Kee’s Bounty Decree',
    antagonistName: 'Ledgic',
    bossId: 'ledgic',
    noticeEffectivePL: 30_000_000_000,
    enforcesExile: true,
    unawareSummary:
      'Imecka’s merchant syndicate watches wealthy travelers closely. Reach 30B Combat PL and Don Kee dispatches Ledgic to banish you.',
    noticeTitle: 'Banished from Imecka’s Markets',
    noticeDialogue:
      'Ledgic steps across Imecka’s docks under Don Kee’s decree: “No warrior this dangerous walks Imecka unless they best my blades!”',
    exileBanNote:
      'Banned from Planet Imecka by Ledgic — defeat him in single combat to overturn Don Kee’s decree.',
    victoryTitle: 'Free Blade of Imecka',
    victoryEpilogue:
      'Ledgic bows in respect after your duel, opening Imecka’s bustling Grand Tour trade lanes to you.',
  },
  dbgt_m2: {
    planetId: 'dbgt_m2',
    arcTitle: 'Machine Mutant Quarantine',
    antagonistName: 'General Rilldo (Meta-Rilldo)',
    bossId: 'rilldo',
    noticeEffectivePL: 75_000_000_000,
    enforcesExile: true,
    unawareSummary:
      'Dr. Myuu’s orbital scanners index every visitor on M2. Past 75B Combat PL, General Rilldo orders your expulsion from the fortress.',
    noticeTitle: 'Expelled by General Rilldo',
    noticeDialogue:
      'General Rilldo’s liquid-metal sensors flare red: “Target exceeds safety tolerances. Expel this organic anomaly from Planet M2!”',
    exileBanNote:
      'Locked out of Planet M2’s core by General Rilldo — defeat Meta-Rilldo to seize access.',
    victoryTitle: 'Breaker of Machine Mutants',
    victoryEpilogue:
      'Meta-Rilldo’s hyper-metal body crumbled under your assault, leaving Planet M2 under your command.',
  },
  dbgt_luud: {
    planetId: 'dbgt_luud',
    arcTitle: 'Sanctum of the Doll God',
    antagonistName: 'Lord Luud',
    bossId: 'lord_luud',
    noticeEffectivePL: 160_000_000_000,
    enforcesExile: true,
    unawareSummary:
      'Cardinal Mutchy Mutchy guards the Luud Temple against outsiders. At 160B Combat PL, the cult seals the planet to harvest your ki.',
    noticeTitle: 'Excommunicated by the Luud Cult',
    noticeDialogue:
      'The priests of Planet Luud slam shut the crystalline gates, barring your entry unless you survive Lord Luud’s judgment.',
    exileBanNote:
      'Barred from Planet Luud by the cult — shatter Lord Luud to reopen the temple world.',
    victoryTitle: 'Shatterer of the Cult',
    victoryEpilogue:
      'Lord Luud’s energy core burst apart, freeing Planet Luud’s captives and ending the cult’s reign.',
  },
  dbgt_new_plant: {
    planetId: 'dbgt_new_plant',
    arcTitle: 'Tuffle Vengeance',
    antagonistName: 'Super Baby 2',
    bossId: 'super_baby_2',
    noticeEffectivePL: 380_000_000_000,
    enforcesExile: true,
    unawareSummary:
      'Blutz Waves flood New Planet Plant. Reach 380B Combat PL and Baby’s Tuffle parasites mark you as an enemy of the new empire.',
    noticeTitle: 'Banished by the Tuffle Sovereign',
    noticeDialogue:
      'Super Baby 2 glares from his palace spire: “No unassimilated fighter sets foot on New Planet Plant! Face me or be cast out!”',
    exileBanNote:
      'Exiled from New Planet Plant by Super Baby 2 — defeat him to purge Tuffle control.',
    victoryTitle: 'Purifier of Planet Plant',
    victoryEpilogue:
      'With Super Baby 2 defeated, New Planet Plant’s Blutz Wave storms calm beneath your rule.',
  },
  dbgt_shadow_earth: {
    planetId: 'dbgt_shadow_earth',
    arcTitle: 'Convergence of Minus Energy',
    antagonistName: 'Omega Shenron',
    bossId: 'omega_shenron',
    noticeEffectivePL: 4_500_000_000_000,
    enforcesExile: false,
    unawareSummary:
      'Cracked Dragon Balls bleed dark lightning across the ruins. At 4.5T Combat PL, Omega Shenron rises to extinguish your light.',
    noticeTitle: 'Omega Shenron Absorbs All Seven Balls',
    noticeDialogue:
      'Black smoke swallows the horizon as Omega Shenron descends: “Your power will feed the end of this universe!”',
    victoryTitle: 'Purger of Minus Energy',
    victoryEpilogue:
      'You shattered Omega Shenron and cleansed the fractured Dragon Leylines.',
  },
  dbs_beerus: {
    planetId: 'dbs_beerus',
    arcTitle: 'Prophecy of the Worthy Rival',
    antagonistName: 'Beerus (God of Destruction)',
    bossId: 'beerus',
    noticeEffectivePL: 12_000_000_000_000,
    enforcesExile: false,
    unawareSummary:
      'Beerus slumbers near Whis’s temple lake. Exceed 12T Combat PL and your divine pressure stirs the God of Destruction awake.',
    noticeTitle: 'Lord Beerus Awakens',
    noticeDialogue:
      'Beerus yawns, violet eyes narrowing: “Whis, tell me that aura isn’t just my imagination. Let’s see if you live up to the prophecy!”',
    victoryTitle: 'Rival of Destruction',
    victoryEpilogue:
      'Lord Beerus acknowledges your strength in battle, granting you honored standing on Beerus’s World.',
  },
  dbs_sadala: {
    planetId: 'dbs_sadala',
    arcTitle: 'Time-Skip Contract on Sadala',
    antagonistName: 'Hit (Time-Skip Assassin)',
    bossId: 'hit',
    noticeEffectivePL: 28_000_000_000_000,
    enforcesExile: true,
    unawareSummary:
      'Universe 6’s pristine Saiyan world watches your rise. Cross 28T Combat PL and an interstellar contract draws Hit to seal the port.',
    noticeTitle: 'Hit Intercepts Your Sadala Docking',
    noticeDialogue:
      'Hit steps out of fractured time at Sadala’s gate: “A contract has been placed on your entry. Leave Universe 6—or survive my Time-Skip.”',
    exileBanNote:
      'Entry to Planet Sadala blocked by Hit’s Time-Skip ambush — defeat Hit to clear the contract.',
    victoryTitle: 'Honorary Champion of Sadala',
    victoryEpilogue:
      'Having outlasted Hit’s Time-Skip, Universe 6’s Saiyans welcome you as Honorary Champion of Sadala.',
  },
  dbs_vampa: {
    planetId: 'dbs_vampa',
    arcTitle: 'Unleashed Wrath on Vampa',
    antagonistName: 'Broly (Full Power LSSJ)',
    bossId: 'broly_dbs',
    noticeEffectivePL: 150_000_000_000_000,
    enforcesExile: false,
    unawareSummary:
      'Emerald shockwaves echo through Vampa’s frontier craters. Reach 150T Combat PL and Broly’s untamed rage locks onto yours.',
    noticeTitle: 'Broly’s Berserk Awakening',
    noticeDialogue:
      'A volcanic roar tears across Planet Vampa as Broly erupts into Full Power Super Saiyan!',
    victoryTitle: 'Tamer of Vampa',
    victoryEpilogue:
      'You withstood Broly’s storm and forged peace across Vampa’s unforgiving canyons.',
  },
  dbs_cereal: {
    planetId: 'dbs_cereal',
    arcTitle: 'Black Emperor’s Dominion',
    antagonistName: 'Black Frieza',
    bossId: 'black_frieza',
    noticeEffectivePL: 240_000_000_000_000,
    enforcesExile: true,
    unawareSummary:
      'Quiet sniper plains hide Toronbo’s twin Dragon Balls. Surpass 240T Combat PL and Black Frieza claims Cereal as his private staging ground.',
    noticeTitle: 'Black Frieza Seizes Planet Cereal',
    noticeDialogue:
      'Obsidian ki crushes the atmosphere: “Ten years in another dimension—and you dare tread on my hunting grounds? Begone or perish!”',
    exileBanNote:
      'Expelled from Planet Cereal by Black Frieza — defeat Black Frieza to reclaim the frontier.',
    victoryTitle: 'U7 Frontier Liberator',
    victoryEpilogue:
      'Black Frieza’s shadow is broken above Planet Cereal, restoring peace to the sniper plains.',
  },
  dbs_zeno_palace: {
    planetId: 'dbs_zeno_palace',
    arcTitle: 'Trial Before the Omni-Throne',
    antagonistName: 'Grand Priest',
    bossId: 'grand_priest',
    noticeEffectivePL: 500_000_000_000_000,
    enforcesExile: false,
    unawareSummary:
      'Twelve universes converge beneath Zeno’s jellyfish citadel. Past 500T Combat PL, the Grand Priest personally invites you to test the apex.',
    noticeTitle: 'The Grand Priest Tests Your Resolve',
    noticeDialogue:
      '“Few beings across all twelve universes ever draw this high. Step forward if you wish to measure yourself against an Angel.”',
    victoryTitle: 'Apex Throne Challenger',
    victoryEpilogue:
      'Even the Grand Priest bowed before your combat mastery at the peak of the multiverse.',
  },
};

export function getPlanetStoryConfig(planetId: string): PlanetStorylineConfig | null {
  return PLANET_STORYLINES[planetId] ?? null;
}

export function getPlanetStoryProgress(
  player: Pick<PlayerProgress, 'planetStorylines' | 'defeatedBossIds'>,
  planetId: string
): PlanetStoryProgress {
  const existing = player.planetStorylines?.[planetId];
  if (existing) return existing;

  const story = PLANET_STORYLINES[planetId];
  if (story && player.defeatedBossIds.includes(story.bossId)) {
    return {
      status: 'CONQUERED',
      rulerTitle: story.victoryTitle,
      rematchEndsAt: null,
      rematchReady: false,
      throneDefenses: 0,
    };
  }

  return { status: 'UNAWARE' };
}

export function isExiledFromPlanet(
  player: Pick<PlayerProgress, 'planetStorylines' | 'defeatedBossIds'>,
  planetId: string
): boolean {
  const progress = getPlanetStoryProgress(player, planetId);
  return progress.status === 'EXILED';
}

export function isKingOfSaiyans(
  player: Pick<PlayerProgress, 'planetStorylines' | 'defeatedBossIds'>
): boolean {
  const veg = getPlanetStoryProgress(player, 'dbz_vegeta');
  return veg.status === 'CONQUERED' || veg.status === 'REMATCH_READY';
}

export function isInWastesOfVegeta(
  player: Pick<PlayerProgress, 'planetStorylines' | 'defeatedBossIds' | 'activeGalaxyPlanetId'>
): boolean {
  return (
    player.activeGalaxyPlanetId === 'dbz_vegeta' &&
    isExiledFromPlanet(player, 'dbz_vegeta')
  );
}

export function sanitizePlanetStorylines(
  raw: unknown,
  defeatedBossIds: string[],
  nowMs: number
): Record<string, PlanetStoryProgress> {
  const result: Record<string, PlanetStoryProgress> = {};
  const source =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

  for (const planet of GALAXY_PLANETS) {
    const story = PLANET_STORYLINES[planet.id];
    if (!story) continue;

    const entryRaw = source[planet.id];
    const hasDefeated = defeatedBossIds.includes(story.bossId);

    if (entryRaw && typeof entryRaw === 'object') {
      const obj = entryRaw as Record<string, unknown>;
      const rawStatus = obj.status;
      const validStatus =
        rawStatus === 'UNAWARE' ||
        rawStatus === 'NOTICED' ||
        rawStatus === 'EXILED' ||
        rawStatus === 'CONQUERED' ||
        rawStatus === 'REMATCH_READY'
          ? rawStatus
          : hasDefeated
          ? 'CONQUERED'
          : 'UNAWARE';

      const rawRematchEnds =
        typeof obj.rematchEndsAt === 'number' && Number.isFinite(obj.rematchEndsAt)
          ? obj.rematchEndsAt
          : null;
      const timerExpired =
        Boolean(story.rematchDelayMs) &&
        validStatus === 'CONQUERED' &&
        rawRematchEnds !== null &&
        nowMs >= rawRematchEnds;
      const rematchReady =
        validStatus === 'REMATCH_READY' || Boolean(obj.rematchReady) || timerExpired;

      result[planet.id] = {
        status:
          validStatus === 'CONQUERED' && rematchReady
            ? 'REMATCH_READY'
            : validStatus,
        noticedAt:
          typeof obj.noticedAt === 'number' && Number.isFinite(obj.noticedAt)
            ? obj.noticedAt
            : undefined,
        conqueredAt:
          typeof obj.conqueredAt === 'number' && Number.isFinite(obj.conqueredAt)
            ? obj.conqueredAt
            : undefined,
        rulerTitle:
          typeof obj.rulerTitle === 'string' && obj.rulerTitle.trim().length > 0
            ? obj.rulerTitle
            : validStatus === 'CONQUERED' || validStatus === 'REMATCH_READY'
            ? story.victoryTitle
            : undefined,
        rematchEndsAt: rematchReady ? null : rawRematchEnds,
        rematchReady,
        throneDefenses:
          typeof obj.throneDefenses === 'number' && Number.isFinite(obj.throneDefenses)
            ? Math.max(0, Math.round(obj.throneDefenses))
            : 0,
        wastesExileCount:
          typeof obj.wastesExileCount === 'number' && Number.isFinite(obj.wastesExileCount)
            ? Math.max(0, Math.round(obj.wastesExileCount))
            : 0,
      };
    } else if (hasDefeated) {
      result[planet.id] = {
        status: 'CONQUERED',
        conqueredAt: nowMs,
        rulerTitle: story.victoryTitle,
        rematchEndsAt: story.rematchDelayMs ? nowMs + story.rematchDelayMs : null,
        rematchReady: false,
        throneDefenses: 0,
        wastesExileCount: 0,
      };
    }
  }

  return result;
}

export function evaluatePlanetStorylineTriggers(
  player: PlayerProgress,
  nowMs: number
): {
  changed: boolean;
  nextStorylines: Record<string, PlanetStoryProgress>;
  nextActivePlanetId: string;
  triggeredAlerts: Array<{
    planetId: string;
    planetName: string;
    title: string;
    message: string;
    exiled: boolean;
  }>;
} {
  const currentStorylines: Record<string, PlanetStoryProgress> = {
    ...(player.planetStorylines ?? {}),
  };
  const effectivePL = getEffectivePowerLevel(player);
  const triggeredAlerts: Array<{
    planetId: string;
    planetName: string;
    title: string;
    message: string;
    exiled: boolean;
  }> = [];

  let changed = false;
  let nextActivePlanetId = player.activeGalaxyPlanetId;

  for (const planet of GALAXY_PLANETS) {
    const story = PLANET_STORYLINES[planet.id];
    if (!story) continue;

    const existing = currentStorylines[planet.id];
    if (existing && existing.status !== 'UNAWARE') {
      // If exiled while still docked on another planet, move ship back to Earth.
      // On Planet Vegeta, exile casts you out of the Saiyan Palace into the Wastes of Vegeta (training remains available).
      if (
        existing.status === 'EXILED' &&
        nextActivePlanetId === planet.id &&
        planet.id !== 'dbz_vegeta'
      ) {
        nextActivePlanetId = 'dbz_earth';
        changed = true;
      }
      continue;
    }

    // If boss already defeated previously, upgrade cleanly to CONQUERED
    if (player.defeatedBossIds.includes(story.bossId)) {
      currentStorylines[planet.id] = {
        status: 'CONQUERED',
        conqueredAt: nowMs,
        rulerTitle: story.victoryTitle,
        rematchEndsAt: story.rematchDelayMs ? nowMs + story.rematchDelayMs : null,
        rematchReady: false,
        throneDefenses: existing?.throneDefenses ?? 0,
        wastesExileCount: existing?.wastesExileCount ?? 0,
      };
      changed = true;
      continue;
    }

    // Only trigger planetary storylines once the planet has been charted/unlocked (except Earth)
    const hasPlanetUnlocked =
      planet.id === 'dbz_earth' || player.unlockedGalaxyPlanetIds.includes(planet.id);
    if (!hasPlanetUnlocked) continue;

    const meetsPL =
      effectivePL >= story.noticeEffectivePL ||
      (typeof story.noticeBasePL === 'number' &&
        player.basePowerLevel >= story.noticeBasePL);
    if (!meetsPL) continue;

    changed = true;
    const nextStatus = story.enforcesExile ? 'EXILED' : 'NOTICED';
    currentStorylines[planet.id] = {
      status: nextStatus,
      noticedAt: nowMs,
      wastesExileCount:
        planet.id === 'dbz_vegeta' && nextStatus === 'EXILED'
          ? (existing?.wastesExileCount ?? 0) + 1
          : existing?.wastesExileCount ?? 0,
    };

    if (story.enforcesExile && nextActivePlanetId === planet.id && planet.id !== 'dbz_vegeta') {
      nextActivePlanetId = 'dbz_earth';
    }

    triggeredAlerts.push({
      planetId: planet.id,
      planetName: planet.name,
      title: story.noticeTitle,
      message: story.noticeDialogue,
      exiled: story.enforcesExile,
    });
  }

  return {
    changed,
    nextStorylines: currentStorylines,
    nextActivePlanetId,
    triggeredAlerts,
  };
}
