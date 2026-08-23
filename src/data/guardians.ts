export type GuardianType =
  | 'guardian_war'
  | 'guardian_aegis'
  | 'guardian_shadows'
  | 'guardian_arcana'
  | 'guardian_life'
  | 'guardian_tempest'
  | 'guardian_titan'
  | 'guardian_precision'
  | 'guardian_blood';

export interface GuardianBlessing {
  id: GuardianType;
  name: string;
  title: string;
  description: string;
  shortBuff: string;
  cost: number;
  color: string;
  accentColor: string;
  iconName: string;
  passiveEffects: {
    damageBonusPercent?: number;
    attackSpeedBonusPercent?: number;
    maxShieldBonus?: number;
    maxHpBonus?: number;
    maxEnergyBonus?: number;
    critRateBonus?: number;
    critDamageBonusPercent?: number;
    speedBonusPercent?: number;
    cooldownReductionBonus?: number;
    bulletSpeedMultiplier?: number;
    zeroSpread?: boolean;
    damageReductionPercent?: number;
    energyPerKill?: number;
    potionHealingMultiplier?: number;
  };
  onSkillTrigger?: string; // special effect on skill cast
}

export const GUARDIANS: GuardianBlessing[] = [
  {
    id: 'guardian_war',
    name: 'Guardian of War',
    title: 'Ancient Vanguard Idol',
    description: 'Grants ancient combat fury: +25% weapon damage and +15% attack speed across all weapons.',
    shortBuff: '+25% DMG & +15% ATK SPD',
    cost: 15,
    color: '#ef4444',
    accentColor: '#f87171',
    iconName: 'Swords',
    passiveEffects: {
      damageBonusPercent: 25,
      attackSpeedBonusPercent: 15,
    },
  },
  {
    id: 'guardian_aegis',
    name: 'Guardian of Aegis',
    title: 'Holy Protector Monolith',
    description: 'Instantly restores full shield, increases max shield by +2, and shields recharge 50% faster.',
    shortBuff: '+2 MAX SHIELD & INSTANT RESTORE',
    cost: 20,
    color: '#3b82f6',
    accentColor: '#60a5fa',
    iconName: 'Shield',
    passiveEffects: {
      maxShieldBonus: 2,
    },
  },
  {
    id: 'guardian_shadows',
    name: 'Guardian of Shadows',
    title: 'Nightshade Shroud',
    description: 'Shrouds you in phantom agility: +25% critical strike chance and +20% movement speed.',
    shortBuff: '+25% CRIT & +20% SPEED',
    cost: 18,
    color: '#a855f7',
    accentColor: '#c084fc',
    iconName: 'Zap',
    passiveEffects: {
      critRateBonus: 0.25,
      speedBonusPercent: 20,
    },
  },
  {
    id: 'guardian_arcana',
    name: 'Guardian of Arcana',
    title: 'Cosmic Rune Conduit',
    description: 'Expands magical reserves: +50 Max Energy, +20% Skill Cooldown Reduction, and +8 Energy restored on enemy kills.',
    shortBuff: '+50 ENERGY, +20% CDR, +8 ENERGY/KILL',
    cost: 20,
    color: '#06b6d4',
    accentColor: '#22d3ee',
    iconName: 'Wand2',
    passiveEffects: {
      maxEnergyBonus: 50,
      cooldownReductionBonus: 0.20,
      energyPerKill: 8,
    },
  },
  {
    id: 'guardian_life',
    name: 'Guardian of Life',
    title: 'Sacred Blossom Pillar',
    description: 'Restores +4 HP instantly, fully replenishes energy, and doubles all HP potion recovery amounts.',
    shortBuff: '+4 HEAL & 2X POTION RECOVERY',
    cost: 15,
    color: '#22c55e',
    accentColor: '#4ade80',
    iconName: 'Heart',
    passiveEffects: {
      potionHealingMultiplier: 2.0,
    },
  },
  {
    id: 'guardian_tempest',
    name: 'Guardian of Tempest',
    title: 'Thunder God Shrine',
    description: 'Upon using any Hero Active Skill, calls down lightning strikes on 3 nearby enemies dealing 45 lightning damage.',
    shortBuff: 'SKILL TRIGGERS TRIPLE LIGHTNING (45 DMG)',
    cost: 22,
    color: '#eab308',
    accentColor: '#fde047',
    iconName: 'CloudLightning',
    passiveEffects: {},
    onSkillTrigger: 'lightning_strike',
  },
  {
    id: 'guardian_titan',
    name: 'Guardian of Fortitude',
    title: 'Iron Colossus Pillar',
    description: 'Fortifies raw body constitution: +4 Max HP and grants a permanent +20% flat damage reduction from all hostile attacks.',
    shortBuff: '+4 MAX HP & +20% DAMAGE REDUCTION',
    cost: 20,
    color: '#f97316',
    accentColor: '#fb923c',
    iconName: 'Anchor',
    passiveEffects: {
      maxHpBonus: 4,
      damageReductionPercent: 20,
    },
  },
  {
    id: 'guardian_precision',
    name: 'Guardian of Precision',
    title: 'Solar Hawkeye Shrine',
    description: 'Refines projectile trajectory: +40% bullet velocity, removes bullet spread (pinpoint accuracy), and +25% piercing chance.',
    shortBuff: '+40% BULLET SPD & ZERO SPREAD',
    cost: 18,
    color: '#14b8a6',
    accentColor: '#2dd4bf',
    iconName: 'Target',
    passiveEffects: {
      bulletSpeedMultiplier: 1.4,
      zeroSpread: true,
    },
  },
  {
    id: 'guardian_blood',
    name: 'Guardian of Berserk',
    title: 'Bloodmoon War God',
    description: 'Increases critical strike damage by +50%. When falling below 50% HP, gain +35% attack rate surge.',
    shortBuff: '+50% CRIT DMG & LOW HP FRENZY',
    cost: 22,
    color: '#e11d48',
    accentColor: '#fb7185',
    iconName: 'Flame',
    passiveEffects: {
      critDamageBonusPercent: 50,
    },
  },
];

export const GUARDIAN_MAP = new Map<GuardianType, GuardianBlessing>(
  GUARDIANS.map((g) => [g.id, g])
);

export function getGuardianById(id: GuardianType): GuardianBlessing {
  return GUARDIAN_MAP.get(id) || GUARDIANS[0];
}

export function getRandomGuardian(): GuardianBlessing {
  return GUARDIANS[Math.floor(Math.random() * GUARDIANS.length)];
}
