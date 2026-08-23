import { Enemy } from '../types/game';

export interface EnemyTemplate {
  name: string;
  type: Enemy['type'];
  hp: number;
  speed: number;
  radius: number;
  color: string;
  attackCooldown: number;
  shootPattern: Enemy['shootPattern'];
  isBoss?: boolean;
  isLeadingBoss?: boolean;
  title?: string;
}

export const STAGE_ENEMIES: Record<number, EnemyTemplate[]> = {
  // --- LEVEL 1: ANCIENT SANCTUM / RELIC GROVE ---
  1: [
    {
      name: 'Forest Goblin Ranger',
      type: 'goblin_gunner',
      hp: 36,
      speed: 95,
      radius: 14,
      color: '#16a34a',
      attackCooldown: 1.1,
      shootPattern: 'single',
    },
    {
      name: 'Ancient Moss Golemite',
      type: 'slime',
      hp: 42,
      speed: 85,
      radius: 15,
      color: '#15803d',
      attackCooldown: 1.2,
      shootPattern: 'radial',
    },
    {
      name: 'Sylvan Thorn Sorcerer',
      type: 'shaman',
      hp: 45,
      speed: 90,
      radius: 15,
      color: '#84cc16',
      attackCooldown: 1.1,
      shootPattern: 'shotgun',
    },
    {
      name: 'Rune Boar Charger',
      type: 'boar_charger',
      hp: 60,
      speed: 125,
      radius: 17,
      color: '#4d7c0f',
      attackCooldown: 1.3,
      shootPattern: 'charge',
    },
  ],

  // --- LEVEL 2: MOLTEN INFERNO / MAGMA FORGE ---
  2: [
    {
      name: 'Magma Imp Gunner',
      type: 'goblin_gunner',
      hp: 55,
      speed: 105,
      radius: 14,
      color: '#ea580c',
      attackCooldown: 1.0,
      shootPattern: 'single',
    },
    {
      name: 'Charred Fire Demon',
      type: 'shaman',
      hp: 65,
      speed: 98,
      radius: 15,
      color: '#dc2626',
      attackCooldown: 0.95,
      shootPattern: 'shotgun',
    },
    {
      name: 'Molten Slag Core',
      type: 'slime',
      hp: 60,
      speed: 90,
      radius: 16,
      color: '#f97316',
      attackCooldown: 1.1,
      shootPattern: 'radial',
    },
    {
      name: 'Hellfire Bull Beast',
      type: 'boar_charger',
      hp: 85,
      speed: 140,
      radius: 18,
      color: '#b91c1c',
      attackCooldown: 1.2,
      shootPattern: 'charge',
    },
  ],

  // --- LEVEL 3: GLACIAL CRYO CITADEL / FROZEN TUNDRA ---
  3: [
    {
      name: 'Cryo Ice Archer',
      type: 'skeleton_archer',
      hp: 80,
      speed: 115,
      radius: 15,
      color: '#38bdf8',
      attackCooldown: 0.95,
      shootPattern: 'sniper',
    },
    {
      name: 'Frost Spectre Laser',
      type: 'alien_laser',
      hp: 85,
      speed: 120,
      radius: 15,
      color: '#06b6d4',
      attackCooldown: 1.0,
      shootPattern: 'laser',
    },
    {
      name: 'Blizzard Sorcerer',
      type: 'shaman',
      hp: 95,
      speed: 105,
      radius: 16,
      color: '#0284c7',
      attackCooldown: 0.9,
      shootPattern: 'spiral',
    },
    {
      name: 'Glacial Yeti Charger',
      type: 'boar_charger',
      hp: 120,
      speed: 150,
      radius: 19,
      color: '#0369a1',
      attackCooldown: 1.1,
      shootPattern: 'charge',
    },
  ],

  // --- LEVEL 4: NEON CYBER CITY / VOID CYBERTECH ---
  4: [
    {
      name: 'Cyberpunk Drone Sentry',
      type: 'alien_laser',
      hp: 110,
      speed: 125,
      radius: 16,
      color: '#a855f7',
      attackCooldown: 0.85,
      shootPattern: 'laser',
    },
    {
      name: 'Tachyon Cyber Commando',
      type: 'goblin_gunner',
      hp: 115,
      speed: 120,
      radius: 16,
      color: '#ec4899',
      attackCooldown: 0.8,
      shootPattern: 'shotgun',
    },
    {
      name: 'Void Glitch Necromancer',
      type: 'shaman',
      hp: 125,
      speed: 115,
      radius: 17,
      color: '#9333ea',
      attackCooldown: 0.8,
      shootPattern: 'spiral',
    },
    {
      name: 'Cyber Titan Juggernaut',
      type: 'boar_charger',
      hp: 155,
      speed: 165,
      radius: 21,
      color: '#7e22ce',
      attackCooldown: 0.95,
      shootPattern: 'charge',
    },
  ],

  // --- LEVEL 5: CELESTIAL COSMIC APEX / ASTRAL PANTHEON ---
  5: [
    {
      name: 'Astral Seraph Gunner',
      type: 'goblin_gunner',
      hp: 140,
      speed: 130,
      radius: 16,
      color: '#eab308',
      attackCooldown: 0.75,
      shootPattern: 'shotgun',
    },
    {
      name: 'Cosmic Photon Sniper',
      type: 'skeleton_archer',
      hp: 135,
      speed: 125,
      radius: 15,
      color: '#facc15',
      attackCooldown: 0.75,
      shootPattern: 'sniper',
    },
    {
      name: 'Singularity Void Priest',
      type: 'shaman',
      hp: 165,
      speed: 120,
      radius: 18,
      color: '#dc2626',
      attackCooldown: 0.7,
      shootPattern: 'spiral',
    },
    {
      name: 'Cosmic Behemoth Destroyer',
      type: 'boar_charger',
      hp: 195,
      speed: 175,
      radius: 22,
      color: '#7f1d1d',
      attackCooldown: 0.85,
      shootPattern: 'charge',
    },
  ],
};

// --- 15 DISTINCT STAGE BOSSES (5 Levels x 3 Stages per Level) ---
// Stage 3 of each Level is the LEADING / STRONGEST BOSS with amplified HP and devastating movesets!
export const LEVEL_STAGE_BOSSES: Record<number, Record<number, EnemyTemplate>> = {
  // --- LEVEL 1: ANCIENT SANCTUM (Theme: Lush Flora & Stone Relics) ---
  1: {
    1: {
      name: 'Ancient Treant Guardian',
      type: 'boss_treant',
      hp: 380,
      speed: 100,
      radius: 35,
      color: '#15803d',
      attackCooldown: 1.0,
      shootPattern: 'spiral',
      isBoss: true,
      title: 'Stage 1-1 Guardian',
    },
    2: {
      name: 'Moss Golem Titan',
      type: 'boss_golem',
      hp: 440,
      speed: 105,
      radius: 38,
      color: '#334155',
      attackCooldown: 0.95,
      shootPattern: 'radial',
      isBoss: true,
      title: 'Stage 1-2 Titan',
    },
    3: {
      name: 'Grand Royal Knight Primarch',
      type: 'boss_grand_knight',
      hp: 580,
      speed: 120,
      radius: 40,
      color: '#2563eb',
      attackCooldown: 0.85,
      shootPattern: 'spiral',
      isBoss: true,
      isLeadingBoss: true,
      title: '★ LEVEL 1 LEADING BOSS ★',
    },
  },

  // --- LEVEL 2: MOLTEN INFERNO (Theme: Magma Forge & Hellfire) ---
  2: {
    1: {
      name: 'Hellfire Salamander',
      type: 'boss_salamander',
      hp: 460,
      speed: 110,
      radius: 36,
      color: '#ea580c',
      attackCooldown: 0.9,
      shootPattern: 'shotgun',
      isBoss: true,
      title: 'Stage 2-1 Salamander',
    },
    2: {
      name: 'Obsidian Fire Drake',
      type: 'boss_drake',
      hp: 520,
      speed: 115,
      radius: 38,
      color: '#dc2626',
      attackCooldown: 0.85,
      shootPattern: 'spiral',
      isBoss: true,
      title: 'Stage 2-2 Drake',
    },
    3: {
      name: 'Madara Uchiha (Ghost of the Uchiha)',
      type: 'boss_madara',
      hp: 680,
      speed: 125,
      radius: 42,
      color: '#1d4ed8',
      attackCooldown: 0.8,
      shootPattern: 'spiral',
      isBoss: true,
      isLeadingBoss: true,
      title: '★ LEVEL 2 LEADING BOSS ★',
    },
  },

  // --- LEVEL 3: GLACIAL CITADEL (Theme: Frozen Wasteland & Cryo Castle) ---
  3: {
    1: {
      name: 'Frostbite Yeti Stalker',
      type: 'boss_yeti',
      hp: 540,
      speed: 115,
      radius: 36,
      color: '#0284c7',
      attackCooldown: 0.85,
      shootPattern: 'radial',
      isBoss: true,
      title: 'Stage 3-1 Stalker',
    },
    2: {
      name: 'Cryo Empress Wraith',
      type: 'boss_cryo_empress',
      hp: 600,
      speed: 125,
      radius: 38,
      color: '#06b6d4',
      attackCooldown: 0.8,
      shootPattern: 'laser',
      isBoss: true,
      title: 'Stage 3-2 Empress',
    },
    3: {
      name: 'Sephiroth (The One-Winged Angel)',
      type: 'boss_sephiroth',
      hp: 760,
      speed: 135,
      radius: 42,
      color: '#9333ea',
      attackCooldown: 0.75,
      shootPattern: 'spiral',
      isBoss: true,
      isLeadingBoss: true,
      title: '★ LEVEL 3 LEADING BOSS ★',
    },
  },

  // --- LEVEL 4: NEON CYBER CITY (Theme: Void Cybertech & Cyberpunk Spire) ---
  4: {
    1: {
      name: 'Cyber Assassin Droid MK-IV',
      type: 'boss_cyber_assassin',
      hp: 620,
      speed: 135,
      radius: 36,
      color: '#ec4899',
      attackCooldown: 0.8,
      shootPattern: 'sniper',
      isBoss: true,
      title: 'Stage 4-1 Assassin',
    },
    2: {
      name: 'Tachyon Heavy Siege Mech',
      type: 'boss_heavy_mech',
      hp: 690,
      speed: 120,
      radius: 40,
      color: '#a855f7',
      attackCooldown: 0.75,
      shootPattern: 'shotgun',
      isBoss: true,
      title: 'Stage 4-2 Siege Mech',
    },
    3: {
      name: 'DIO (The World Stand User)',
      type: 'boss_dio',
      hp: 840,
      speed: 145,
      radius: 42,
      color: '#eab308',
      attackCooldown: 0.7,
      shootPattern: 'spiral',
      isBoss: true,
      isLeadingBoss: true,
      title: '★ LEVEL 4 LEADING BOSS ★',
    },
  },

  // --- LEVEL 5: CELESTIAL COSMIC APEX (Theme: Astral Pantheon & Malevolent Domain) ---
  5: {
    1: {
      name: 'Astral Archon Seraph',
      type: 'boss_astral_archon',
      hp: 720,
      speed: 130,
      radius: 38,
      color: '#fbbf24',
      attackCooldown: 0.75,
      shootPattern: 'radial',
      isBoss: true,
      title: 'Stage 5-1 Archon',
    },
    2: {
      name: 'Void Singularity Overlord',
      type: 'boss_void_emperor',
      hp: 800,
      speed: 135,
      radius: 40,
      color: '#7c3aed',
      attackCooldown: 0.7,
      shootPattern: 'laser',
      isBoss: true,
      title: 'Stage 5-2 Void Overlord',
    },
    3: {
      name: 'Ryomen Sukuna (King of Curses & Calamity)',
      type: 'boss_sukuna',
      hp: 980,
      speed: 150,
      radius: 44,
      color: '#dc2626',
      attackCooldown: 0.65,
      shootPattern: 'spiral',
      isBoss: true,
      isLeadingBoss: true,
      title: '★★★ ULTIMATE APEX FINAL BOSS ★★★',
    },
  },
};

export const BOSS_TEMPLATES: Record<number, EnemyTemplate> = {
  1: LEVEL_STAGE_BOSSES[1][3],
  2: LEVEL_STAGE_BOSSES[2][3],
  3: LEVEL_STAGE_BOSSES[3][3],
  4: LEVEL_STAGE_BOSSES[4][3],
  5: LEVEL_STAGE_BOSSES[5][3],
};

/**
 * Gets the exact designated boss for a level (1..5) and stage/floor (1..3).
 * Stage 3 is always the strongest Leading Boss!
 */
export function getBossForStageAndFloor(level: number, stage: number): EnemyTemplate {
  const safeLevel = Math.max(1, Math.min(5, level));
  const safeStage = Math.max(1, Math.min(3, stage));
  const boss = LEVEL_STAGE_BOSSES[safeLevel]?.[safeStage] || LEVEL_STAGE_BOSSES[1][1];
  return { ...boss };
}

export function getRandomBossForStage(stage: number): EnemyTemplate {
  return getBossForStageAndFloor(stage, 3);
}
