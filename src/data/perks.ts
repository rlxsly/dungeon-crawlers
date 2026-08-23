import { Perk } from '../types/game';

export const PERKS: Perk[] = [
  {
    id: 'max_shield_up',
    name: 'Reinforced Shield',
    description: 'Increases Maximum Shield by +2.',
    icon: 'shield-plus',
    rarity: 'common',
    effect: (p) => {
      p.maxShield += 2;
      p.shield = Math.min(p.shield + 2, p.maxShield);
    },
  },
  {
    id: 'max_hp_up',
    name: 'Vitality Elixir',
    description: 'Increases Maximum HP by +3 and heals 3 HP.',
    icon: 'heart-pulse',
    rarity: 'common',
    effect: (p) => {
      p.maxHp += 3;
      p.hp = Math.min(p.hp + 3, p.maxHp);
    },
  },
  {
    id: 'max_energy_up',
    name: 'Arcane Battery',
    description: 'Increases Maximum Energy by +60 and restores full energy.',
    icon: 'battery-charging',
    rarity: 'common',
    effect: (p) => {
      p.maxEnergy += 60;
      p.energy = p.maxEnergy;
    },
  },
  {
    id: 'bullet_bounce',
    name: 'Bouncing Bullets',
    description: 'Player bullets ricochet off dungeon walls (+1 bounce).',
    icon: 'corner-down-right',
    rarity: 'rare',
    effect: (p) => {
      p.bulletBounce = true;
    },
  },
  {
    id: 'melee_reflect',
    name: 'Deflective Edge',
    description: 'Melee swings reflect enemy bullets back at them with +40% speed.',
    icon: 'shield-alert',
    rarity: 'rare',
    effect: (p) => {
      p.meleeReflect = true;
    },
  },
  {
    id: 'cooldown_reduction',
    name: 'Rapid Recovery',
    description: 'Reduces Hero active skill cooldown by 30%.',
    icon: 'clock',
    rarity: 'rare',
    effect: (p) => {
      p.cooldownReduction = Math.min(0.5, p.cooldownReduction + 0.3);
    },
  },
  {
    id: 'crit_mastery',
    name: 'Precision Sight',
    description: 'Increases Critical Strike Chance by +15% and increases weapon accuracy.',
    icon: 'crosshair',
    rarity: 'rare',
    effect: (p) => {
      p.critRate += 0.15;
      p.accuracy *= 0.6; // tighter spread
    },
  },
  {
    id: 'fire_immunity',
    name: 'Infernal Core',
    description: 'Grants complete immunity to fire traps and burn damage. Fire attacks deal +30% damage.',
    icon: 'flame',
    rarity: 'epic',
    effect: (p) => {
      p.fireImmune = true;
    },
  },
  {
    id: 'poison_immunity',
    name: 'Toxic Antidote',
    description: 'Grants complete immunity to poison clouds and pools. Poison attacks deal +30% damage.',
    icon: 'skull',
    rarity: 'epic',
    effect: (p) => {
      p.poisonImmune = true;
    },
  },
  {
    id: 'potion_efficiency',
    name: 'Potion Master',
    description: 'Health and Energy potions restore 100% more value.',
    icon: 'flask-round',
    rarity: 'common',
    effect: (p) => {
      p.potionBonus = true;
    },
  },
  {
    id: 'laser_enhancement',
    name: 'Beam Focus Prism',
    description: 'Increases laser beam thickness, range, and continuous damage by 35%.',
    icon: 'zap',
    rarity: 'rare',
    effect: (p) => {
      p.laserBuff = true;
    },
  },
  {
    id: 'companion_blessing',
    name: 'Beast Mastery',
    description: 'Companion pet damage and attack speed increased by 100%.',
    icon: 'paw-print',
    rarity: 'rare',
    effect: (p) => {
      p.petDamageMult *= 2.0;
    },
  },
  {
    id: 'swift_strides',
    name: 'Windwalker Boots',
    description: 'Increases movement speed by +20%.',
    icon: 'wind',
    rarity: 'common',
    effect: (p) => {
      p.speed *= 1.2;
    },
  },
];

export function getRandomPerks(count: number = 3, existingIds: string[] = []): Perk[] {
  const available = PERKS.filter((p) => !existingIds.includes(p.id));
  const shuffled = [...available].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}
