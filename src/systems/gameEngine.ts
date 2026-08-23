import {
  DungeonLevel,
  Room,
  Enemy,
  Bullet,
  SlashEffect,
  Particle,
  DropItem,
  FloatingText,
  PlayerStats,
  Weapon,
  Hero,
  Pet,
  Obstacle,
  Vector2D,
} from '../types/game';
import { STAGE_ENEMIES, BOSS_TEMPLATES, getBossForStageAndFloor } from '../data/enemies';
import { getWeaponsByRarity, getRandomWeapon } from '../data/weapons';
import { generateDungeonLevel } from './dungeonGenerator';
import { sound } from '../utils/audio';
import { GUARDIAN_MAP, GuardianBlessing, GuardianType } from '../data/guardians';

export interface GameEngineState {
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    facingRight: boolean;
    aimAngle: number;
    isRolling: boolean;
    rollTimer: number;
    isJumping: boolean;
    jumpTimer: number;
    jumpDuration: number;
    jumpHeight: number;
    jumpCooldownRemaining: number;
    isDualWielding: boolean;
    dualWieldTimer: number;
    isPaladinBarrier: boolean;
    paladinBarrierTimer: number;
    isLimitlessBarrier: boolean;
    limitlessBarrierTimer: number;
    gojoSkillStep: number;
    nextShotIsCrit: boolean;
    chargeAmount: number; // for bows / charged weapons
    isCharging: boolean;
    lastDamageTime: number;
    skillCooldownRemaining: number;
    skill2CooldownRemaining: number;
    isInfiniteVoidActive?: boolean;
    infiniteVoidTimer?: number;
    isBlizzardActive?: boolean;
    blizzardTimer?: number;
    isRubberFloorActive?: boolean;
    rubberFloorTimer?: number;
    shadowClone?: { x: number; y: number; timer: number } | null;
    consecutivePunchesTimer?: number;
    consecutivePunchesCount?: number;
    stats: PlayerStats;
    hero: Hero;
    pet: Pet;
  };
  petState: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    targetEnemyId: string | null;
    attackCooldownTimer: number;
  };
  primaryWeapon: Weapon;
  secondaryWeapon: Weapon | null;
  activeWeaponIndex: 0 | 1;
  dungeon: DungeonLevel;
  currentRoom: Room;
  enemies: Enemy[];
  bullets: Bullet[];
  slashes: SlashEffect[];
  particles: Particle[];
  drops: DropItem[];
  floatingTexts: FloatingText[];
  fireCooldown: number;
  coins: number;
  gemsEarned: number;
  score: number;
  monstersKilled: number;
  damageDealt: number;
  isGameOver: boolean;
  isVictory: boolean;
  isRoomLocked: boolean;
  portalTriggered: boolean;
  statueModalOpen: { name: string; cost: number; type: string } | null;
  activeBuffs: string[];
  bossBattleTriggered?: Enemy | null;
  hasRevive: boolean;
  lastBossSealedAlert?: number;
  effectsQuality?: 'high' | 'minimal';
}

export function createInitialGameState(
  hero: Hero,
  pet: Pet,
  startingWeapon: Weapon,
  stage: number = 1,
  floor: number = 1,
  dungeonLevel?: DungeonLevel
): GameEngineState {
  const currentDungeon = dungeonLevel || generateDungeonLevel(stage, floor);
  const startRoom = currentDungeon.rooms.find((r) => r.type === 'start') || currentDungeon.rooms[0];
  const startX = startRoom.worldX + startRoom.width / 2;
  const startY = startRoom.worldY + startRoom.height / 2;

  const playerStats: PlayerStats = {
    maxHp: hero.maxHp,
    hp: hero.maxHp,
    maxShield: hero.maxShield,
    shield: hero.maxShield,
    maxEnergy: hero.maxEnergy,
    energy: hero.maxEnergy,
    speed: hero.speed,
    critRate: hero.critRate,
    meleeReflect: hero.id === 'assassin',
    bulletBounce: false,
    fireImmune: hero.id === 'alchemist',
    poisonImmune: hero.id === 'alchemist',
    potionBonus: false,
    laserBuff: false,
    cooldownReduction: 0,
    accuracy: 1.0,
    petDamageMult: 1.0,
  };

  return {
    player: {
      x: startX,
      y: startY,
      vx: 0,
      vy: 0,
      radius: 18,
      facingRight: true,
      aimAngle: 0,
      isRolling: false,
      rollTimer: 0,
      isJumping: false,
      jumpTimer: 0,
      jumpDuration: 0.42,
      jumpHeight: 0,
      jumpCooldownRemaining: 0,
      isDualWielding: false,
      dualWieldTimer: 0,
      isPaladinBarrier: false,
      paladinBarrierTimer: 0,
      isLimitlessBarrier: false,
      limitlessBarrierTimer: 0,
      gojoSkillStep: 0,
      nextShotIsCrit: false,
      chargeAmount: 0,
      isCharging: false,
      lastDamageTime: 0,
      skillCooldownRemaining: 0,
      skill2CooldownRemaining: 0,
      isInfiniteVoidActive: false,
      infiniteVoidTimer: 0,
      isBlizzardActive: false,
      blizzardTimer: 0,
      isRubberFloorActive: false,
      rubberFloorTimer: 0,
      shadowClone: null,
      consecutivePunchesTimer: 0,
      consecutivePunchesCount: 0,
      stats: playerStats,
      hero,
      pet,
    },
    petState: {
      x: startX - 30,
      y: startY + 20,
      vx: 0,
      vy: 0,
      targetEnemyId: null,
      attackCooldownTimer: 0,
    },
    primaryWeapon: startingWeapon,
    secondaryWeapon: null,
    activeWeaponIndex: 0,
    dungeon: currentDungeon,
    currentRoom: startRoom,
    enemies: [],
    bullets: [],
    slashes: [],
    particles: [],
    drops: [],
    floatingTexts: [],
    fireCooldown: 0,
    coins: 20,
    gemsEarned: 0,
    score: 0,
    monstersKilled: 0,
    damageDealt: 0,
    isGameOver: false,
    isVictory: false,
    isRoomLocked: false,
    portalTriggered: false,
    statueModalOpen: null,
    activeBuffs: [],
    hasRevive: true,
  };
}

export function getFloorCombatProgress(state: GameEngineState): {
  total: number;
  cleared: number;
  remaining: number;
  allCleared: boolean;
} {
  const combatRooms = state.dungeon.rooms.filter((r) => r.type === 'combat');
  const clearedRooms = combatRooms.filter((r) => r.cleared);
  const remaining = combatRooms.length - clearedRooms.length;
  return {
    total: combatRooms.length,
    cleared: clearedRooms.length,
    remaining,
    allCleared: remaining === 0,
  };
}

export function updateGameState(
  state: GameEngineState,
  dt: number,
  input: {
    moveVector: Vector2D;
    aimPos: Vector2D;
    isFiring: boolean;
    useAutoAim: boolean;
  }
): void {
  if (state.isGameOver || state.isVictory) return;

  const { player } = state;
  const now = Date.now();

  // 1. Cooldowns & Timers
  if (player.skillCooldownRemaining > 0) {
    player.skillCooldownRemaining = Math.max(0, player.skillCooldownRemaining - dt);
  }
  if (player.skill2CooldownRemaining > 0) {
    player.skill2CooldownRemaining = Math.max(0, player.skill2CooldownRemaining - dt);
  }
  if (state.fireCooldown > 0) {
    state.fireCooldown = Math.max(0, state.fireCooldown - dt);
  }

  // Jump Elevation Arc & Cooldown
  if (player.isJumping) {
    player.jumpTimer = Math.max(0, player.jumpTimer - dt);
    const progress = 1 - (player.jumpTimer / (player.jumpDuration || 0.42));
    player.jumpHeight = Math.sin(progress * Math.PI) * 26;
    if (player.jumpTimer <= 0) {
      player.isJumping = false;
      player.jumpHeight = 0;
      createRadialParticles(state, player.x, player.y + 6, '#64748b', 6);
    }
  } else {
    player.jumpHeight = 0;
  }
  if (player.jumpCooldownRemaining > 0) {
    player.jumpCooldownRemaining = Math.max(0, player.jumpCooldownRemaining - dt);
  }

  // Infinite Void Domain Freeze Loop
  if (player.isInfiniteVoidActive && player.infiniteVoidTimer) {
    player.infiniteVoidTimer -= dt;
    // Wipe enemy bullets
    state.bullets = state.bullets.filter((b) => !b.isEnemy);
    // Freeze and damage all enemies
    state.enemies.forEach((enemy) => {
      enemy.hp -= 25 * dt;
      state.damageDealt += 25 * dt;
      enemy.statuses = [{ type: 'stun', duration: 1.0, tickTimer: 0 }];
    });
    if (player.infiniteVoidTimer <= 0) {
      player.isInfiniteVoidActive = false;
    }
  }

  // Blizzard Freeze Loop
  if (player.isBlizzardActive && player.blizzardTimer) {
    player.blizzardTimer -= dt;
    state.enemies.forEach((enemy) => {
      const d = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      if (d < 350) {
        enemy.hp -= 15 * dt;
        state.damageDealt += 15 * dt;
        enemy.statuses = [{ type: 'freeze', duration: 1.0, tickTimer: 0 }];
      }
    });
    // Slow down enemy bullets in blizzard
    state.bullets.forEach((b) => {
      if (b.isEnemy) {
        const d = Math.hypot(b.x - player.x, b.y - player.y);
        if (d < 350) {
          b.vx *= 0.85;
          b.vy *= 0.85;
        }
      }
    });
    if (player.blizzardTimer <= 0) {
      player.isBlizzardActive = false;
    }
  }

  // Rubber Floor Loop (Luffy Gear 5)
  if (player.isRubberFloorActive && player.rubberFloorTimer) {
    player.rubberFloorTimer -= dt;
    // Bounce and reflect enemy bullets in 360
    state.bullets.forEach((b) => {
      if (b.isEnemy) {
        b.isEnemy = false;
        b.vx = -b.vx * 1.2;
        b.vy = -b.vy * 1.2;
        b.damage *= 1.5;
        b.color = '#fca5a5';
      }
    });
    if (player.rubberFloorTimer <= 0) {
      player.isRubberFloorActive = false;
    }
  }

  // Shadow Clone Decoy (Rogue)
  if (player.shadowClone) {
    player.shadowClone.timer -= dt;
    if (player.shadowClone.timer <= 0) {
      // Detonate in 12-way shuriken blast
      const cx = player.shadowClone.x;
      const cy = player.shadowClone.y;
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        state.bullets.push({
          id: `shuriken_${Date.now()}_${i}`,
          x: cx,
          y: cy,
          vx: Math.cos(ang) * 550,
          vy: Math.sin(ang) * 550,
          radius: 8,
          damage: 32,
          isEnemy: false,
          isCrit: true,
          color: '#ef4444',
          life: 0,
          maxLife: 1.0,
          bounces: 1,
          pierces: 2,
        });
      }
      createFloatingText(state, cx, cy - 24, 'SHURIKEN BURST!', '#ef4444', true);
      createRadialParticles(state, cx, cy, '#ef4444', 24);
      sound.playExplosion();
      player.shadowClone = null;
    }
  }

  // Saitama Consecutive Normal Punches Timer Stream
  if (player.consecutivePunchesTimer && player.consecutivePunchesTimer > 0) {
    player.consecutivePunchesTimer -= dt;
    if (player.consecutivePunchesCount && player.consecutivePunchesCount > 0) {
      player.consecutivePunchesCount--;
      const spread = (Math.random() - 0.5) * 0.45;
      const punchAng = player.aimAngle + spread;
      state.bullets.push({
        id: `saitama_punch_${Date.now()}_${Math.random()}`,
        x: player.x + Math.cos(punchAng) * 25,
        y: player.y + Math.sin(punchAng) * 25,
        vx: Math.cos(punchAng) * 750,
        vy: Math.sin(punchAng) * 750,
        radius: 20,
        damage: 28,
        isEnemy: false,
        isCrit: true,
        color: '#f59e0b',
        life: 0,
        maxLife: 0.45,
        bounces: 0,
        pierces: 8,
        effect: 'shockwave',
      });
      sound.playPunch();
    }
  }

  // Roll Timer
  if (player.isRolling) {
    player.rollTimer -= dt;
    if (player.rollTimer <= 0) {
      player.isRolling = false;
    }
  }

  // Dual Wield Timer
  if (player.isDualWielding) {
    player.dualWieldTimer -= dt;
    if (player.dualWieldTimer <= 0) {
      player.isDualWielding = false;
    }
  }

  // Paladin Barrier Timer
  if (player.isPaladinBarrier) {
    player.paladinBarrierTimer -= dt;
    if (player.paladinBarrierTimer <= 0) {
      player.isPaladinBarrier = false;
    }
  }

  // Gojo Limitless Barrier Timer
  if (player.isLimitlessBarrier) {
    player.limitlessBarrierTimer -= dt;
    if (player.limitlessBarrierTimer <= 0) {
      player.isLimitlessBarrier = false;
    }
  }

  // Shield Regeneration: If not damaged for 3.2 seconds, regenerate shield at 2 pts/sec
  if (now - player.lastDamageTime > 3200 && player.stats.shield < player.stats.maxShield) {
    const prevShield = player.stats.shield;
    player.stats.shield = Math.min(player.stats.maxShield, player.stats.shield + 2.0 * dt);
    if (Math.floor(player.stats.shield) > Math.floor(prevShield)) {
      sound.playShieldRestore();
    }
  }

  // 2. Player Movement
  const moveSpeed = player.isRolling ? player.stats.speed * 1.8 : player.stats.speed;
  if (input.moveVector.x !== 0 || input.moveVector.y !== 0) {
    const len = Math.hypot(input.moveVector.x, input.moveVector.y);
    const nx = (input.moveVector.x / len) * moveSpeed;
    const ny = (input.moveVector.y / len) * moveSpeed;
    player.vx = nx;
    player.vy = ny;
  } else {
    player.vx *= 0.8;
    player.vy *= 0.8;
  }

  // Next player position with obstacle collision
  const targetX = player.x + player.vx * dt;
  const targetY = player.y + player.vy * dt;

  // Check collision against current room obstacles & walls
  const resolvedPos = resolveCircleBoxCollisions(
    player.x,
    player.y,
    targetX,
    targetY,
    player.radius,
    state.currentRoom.obstacles,
    state.isRoomLocked,
    state.currentRoom
  );

  // Determine target room from player coordinates and enforce Boss Room Lock until all enemies are dead
  const combatProgress = getFloorCombatProgress(state);
  const bossRoom = state.dungeon.rooms.find((r) => r.type === 'boss');

  if (bossRoom && !combatProgress.allCleared) {
    // Check if resolved player position enters the boss room boundary
    const insideBossRoom =
      resolvedPos.x >= bossRoom.worldX &&
      resolvedPos.x <= bossRoom.worldX + bossRoom.width &&
      resolvedPos.y >= bossRoom.worldY &&
      resolvedPos.y <= bossRoom.worldY + bossRoom.height;

    // Also check proximity to boss doorway / entrance
    const distToBossCenter = Math.hypot(
      resolvedPos.x - (bossRoom.worldX + bossRoom.width / 2),
      resolvedPos.y - (bossRoom.worldY + bossRoom.height / 2)
    );

    if (insideBossRoom || distToBossCenter < bossRoom.width / 2 + 10) {
      // Repel player back outside
      resolvedPos.x = player.x;
      resolvedPos.y = player.y;
      player.vx = 0;
      player.vy = 0;

      const now = Date.now();
      if (!state.lastBossSealedAlert || now - state.lastBossSealedAlert > 1600) {
        state.lastBossSealedAlert = now;
        sound.playShoot('pistol');
        createFloatingText(
          state,
          player.x,
          player.y - 32,
          `🔒 BOSS CHAMBER SEALED! (${combatProgress.remaining} enemy room${combatProgress.remaining > 1 ? 's' : ''} left)`,
          '#ef4444',
          true
        );
        createRadialParticles(state, player.x, player.y, '#ef4444', 10);
      }
    }
  }

  player.x = resolvedPos.x;
  player.y = resolvedPos.y;

  // Determine current room from player world coordinates
  const newRoom = state.dungeon.rooms.find(
    (r) =>
      player.x >= r.worldX &&
      player.x <= r.worldX + r.width &&
      player.y >= r.worldY &&
      player.y <= r.worldY + r.height
  );

  if (newRoom && newRoom !== state.currentRoom) {
    state.currentRoom = newRoom;
    newRoom.visited = true;

    // Trigger room combat if uncleared combat room or boss room
    if (!newRoom.cleared && (newRoom.type === 'combat' || (newRoom.type === 'boss' && combatProgress.allCleared))) {
      spawnRoomEnemies(state, newRoom);
      state.isRoomLocked = true;
      if (newRoom.type === 'boss') {
        sound.playBossWarning();
        sound.playMusic('boss');
      }
    }
  }

  // 3. Aiming & Facing
  let aimAngle = Math.atan2(input.aimPos.y - player.y, input.aimPos.x - player.x);

  // Auto-aim assist logic if enabled or on touch
  if (input.useAutoAim && state.enemies.length > 0) {
    let closestDist = Infinity;
    let closestEnemy: Enemy | null = null;
    state.enemies.forEach((enemy) => {
      const d = Math.hypot(enemy.x - player.x, enemy.y - player.y);
      if (d < closestDist && d < 480) {
        closestDist = d;
        closestEnemy = enemy;
      }
    });
    if (closestEnemy) {
      aimAngle = Math.atan2((closestEnemy as Enemy).y - player.y, (closestEnemy as Enemy).x - player.x);
    }
  }

  player.aimAngle = aimAngle;
  player.facingRight = Math.cos(aimAngle) >= 0;

  // 4. Weapon Firing Logic
  const activeWeapon = state.activeWeaponIndex === 0 ? state.primaryWeapon : state.secondaryWeapon || state.primaryWeapon;

  if (input.isFiring && state.fireCooldown <= 0) {
    fireActiveWeapon(state, activeWeapon);
  }

  // 5. Update Pet AI
  updatePet(state, dt);

  // 6. Update Enemies AI & Attacks
  updateEnemies(state, dt);

  // 7. Update Bullets (Physics, Wall Collisions, Entity Collisions)
  updateBullets(state, dt);

  // 8. Update Slashes (Melee sweeps and bullet deflections)
  updateSlashes(state, dt);

  // 9. Update Drops (Pickup magnet logic)
  updateDrops(state, dt);

  // 10. Update Particles & Floating Text
  updateParticles(state, dt);
}

function fireActiveWeapon(state: GameEngineState, weapon: Weapon) {
  const { player } = state;

  // Check Energy
  if (weapon.energyCost > 0 && player.stats.energy < weapon.energyCost) {
    // Energy insufficient - sound click
    sound.playShoot('pistol');
    createFloatingText(state, player.x, player.y - 24, 'NO ENERGY!', '#ef4444');
    state.fireCooldown = 0.3;
    return;
  }

  // Consume energy
  if (weapon.energyCost > 0) {
    player.stats.energy = Math.max(0, player.stats.energy - weapon.energyCost);
  }

  // Set fire rate cooldown
  const rateMultiplier = player.isDualWielding ? 2.0 : 1.0;
  state.fireCooldown = (1.0 / weapon.fireRate) / rateMultiplier;

  // Sound effect
  sound.playShoot(weapon.soundType);

  const isCrit = Math.random() < player.stats.critRate + weapon.critChance || player.nextShotIsCrit;
  player.nextShotIsCrit = false;

  const baseAngle = player.aimAngle;
  const spreadMultiplier = player.stats.accuracy;

  // Helper to spawn projectile
  const spawnBulletAtAngle = (angle: number, offsetDistance: number = 22) => {
    const bx = player.x + Math.cos(angle) * offsetDistance;
    const by = player.y + Math.sin(angle) * offsetDistance;
    const speed = weapon.bulletSpeed;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;

    const bullet: Bullet = {
      id: `bullet_${Date.now()}_${Math.random()}`,
      x: bx,
      y: by,
      vx,
      vy,
      radius: weapon.type === 'launcher' ? 7 : weapon.type === 'laser' ? 5 : isCrit ? 6 : 4,
      damage: Math.round(weapon.damage * (isCrit ? 1.8 : 1.0)),
      isEnemy: false,
      isCrit,
      color: weapon.color,
      trailColor: weapon.color,
      life: 0,
      maxLife: weapon.range ? weapon.range / speed : 1.8,
      bounces: player.stats.bulletBounce ? 1 : 0,
      pierces: weapon.specialEffect === 'pierce' ? 99 : 0,
      effect: weapon.specialEffect === 'freeze' ? 'freeze' : weapon.specialEffect === 'burn' ? 'burn' : weapon.specialEffect === 'poison' ? 'poison' : weapon.specialEffect === 'explosive' ? 'explosive' : weapon.specialEffect === 'homing' ? 'homing' : undefined,
    };

    state.bullets.push(bullet);

    // Muzzle flash particle
    createParticle(state, bx, by, '#ffffff', 4, 0.08, 'spark');
  };

  if (weapon.type === 'melee') {
    // Melee swing arc
    const slashRange = weapon.range || 55;
    state.slashes.push({
      id: `slash_${Date.now()}`,
      x: player.x,
      y: player.y,
      angle: baseAngle,
      radius: slashRange,
      arc: Math.PI * 0.8,
      duration: 0,
      maxDuration: 0.16,
      color: weapon.color,
      damage: Math.round(weapon.damage * (isCrit ? 2.0 : 1.0)),
      isCrit,
    });

    if (weapon.specialEffect === 'shockwave') {
      // Holy shockwave projectile
      spawnBulletAtAngle(baseAngle, 30);
    }
  } else if (weapon.bulletCount && weapon.bulletCount > 1) {
    // Shotgun / Multi-bullet spread
    const count = weapon.bulletCount;
    const spreadTotal = ((weapon.spreadAngle || 30) * Math.PI) / 180 * spreadMultiplier;
    const startAngle = baseAngle - spreadTotal / 2;
    const step = spreadTotal / (count - 1);

    for (let i = 0; i < count; i++) {
      const angle = startAngle + i * step + (Math.random() - 0.5) * 0.05;
      spawnBulletAtAngle(angle);
    }
  } else {
    // Single projectile
    const jitter = ((weapon.spreadAngle || 4) * (Math.random() - 0.5) * Math.PI) / 180 * spreadMultiplier;
    spawnBulletAtAngle(baseAngle + jitter);

    if (player.isDualWielding) {
      // Twin bullet on dual wield
      spawnBulletAtAngle(baseAngle + 0.15, 24);
    }
  }
}

export function performPlayerJump(state: GameEngineState): void {
  // Leap has been removed per request; Space is dedicated to interaction
}

export function activateHeroSkill(state: GameEngineState) {
  const { player } = state;
  if (player.skillCooldownRemaining > 0 || state.isGameOver) return;

  const heroId = player.hero.id;
  const cooldown = player.hero.skillCooldown * (1 - player.stats.cooldownReduction);
  player.skillCooldownRemaining = cooldown;

  sound.playSkill(heroId);

  // Trigger Guardian of Tempest Lightning if equipped
  if (player.stats.equippedGuardian?.id === 'guardian_tempest') {
    const nearby = [...state.enemies]
      .map((e) => ({ enemy: e, dist: Math.hypot(e.x - player.x, e.y - player.y) }))
      .filter((item) => item.dist < 500)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 3);
    nearby.forEach(({ enemy }) => {
      enemy.hp -= 45;
      state.damageDealt += 45;
      createFloatingText(state, enemy.x, enemy.y - 20, '45 ⚡ TEMPEST!', '#eab308', true);
      createRadialParticles(state, enemy.x, enemy.y, '#eab308', 6);
    });
  }

  switch (heroId) {
    case 'knight': {
      // Overpowered Dual Wield Supreme for 6 seconds with +50% fire rate and shockwaves
      player.isDualWielding = true;
      player.dualWieldTimer = 6.0;
      createFloatingText(state, player.x, player.y - 28, 'DUAL WIELD SUPREME!', '#3b82f6', true);
      createRadialParticles(state, player.x, player.y, '#3b82f6', 24);
      break;
    }
    case 'rogue': {
      // Overpowered Invulnerable Dodge Roll with guaranteed criticals
      player.isRolling = true;
      player.rollTimer = 0.7;
      player.nextShotIsCrit = true;
      createFloatingText(state, player.x, player.y - 28, 'DODGE SUPREME (100% CRIT)!', '#ef4444', true);
      createRadialParticles(state, player.x, player.y, '#ef4444', 18);
      break;
    }
    case 'wizard': {
      // Overpowered Chain Lightning on up to 8 nearby monsters for 45 damage each + Stun
      const nearby = [...state.enemies]
        .map((e) => ({ enemy: e, dist: Math.hypot(e.x - player.x, e.y - player.y) }))
        .filter((item) => item.dist < 450)
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 8);

      if (nearby.length > 0) {
        nearby.forEach(({ enemy }) => {
          const dmg = 45;
          enemy.hp -= dmg;
          state.damageDealt += dmg;
          enemy.statuses.push({ type: 'stun', duration: 2.2, tickTimer: 0 });
          createFloatingText(state, enemy.x, enemy.y - 20, `${dmg} ZAP!`, '#a855f7', true);
          createRadialParticles(state, enemy.x, enemy.y, '#c084fc', 14);
        });
      }
      createFloatingText(state, player.x, player.y - 28, 'LIGHTNING ARC SUPREME!', '#a855f7', true);
      createRadialParticles(state, player.x, player.y, '#a855f7', 28);
      break;
    }
    case 'assassin': {
      // Overpowered Dark Blade Dash slicing for 55 damage with kill reset
      const dashDist = 220;
      const dx = Math.cos(player.aimAngle) * dashDist;
      const dy = Math.sin(player.aimAngle) * dashDist;

      let scoredKill = false;
      state.enemies.forEach((enemy) => {
        const d = distToSegment({ x: player.x, y: player.y }, { x: player.x + dx, y: player.y + dy }, { x: enemy.x, y: enemy.y });
        if (d < enemy.radius + 30) {
          const dmg = 55;
          enemy.hp -= dmg;
          state.damageDealt += dmg;
          createFloatingText(state, enemy.x, enemy.y - 20, `${dmg}`, '#10b981', true);
          createRadialParticles(state, enemy.x, enemy.y, '#10b981', 16);
          if (enemy.hp <= 0) {
            scoredKill = true;
          }
        }
      });

      player.x += dx;
      player.y += dy;

      if (scoredKill) {
        player.skillCooldownRemaining = 0; // Reset cooldown!
        createFloatingText(state, player.x, player.y - 28, 'KILL RESET!', '#10b981', true);
      } else {
        createFloatingText(state, player.x, player.y - 28, 'SHADOW DASH SUPREME!', '#10b981', true);
      }
      break;
    }
    case 'alchemist': {
      // Overpowered 5 toxic flasks with heavy damage
      const angles = [player.aimAngle - 0.4, player.aimAngle - 0.2, player.aimAngle, player.aimAngle + 0.2, player.aimAngle + 0.4];
      angles.forEach((ang) => {
        const vx = Math.cos(ang) * 400;
        const vy = Math.sin(ang) * 400;
        state.bullets.push({
          id: `flask_${Date.now()}_${Math.random()}`,
          x: player.x,
          y: player.y,
          vx,
          vy,
          radius: 9,
          damage: 18,
          isEnemy: false,
          isCrit: false,
          color: '#84cc16',
          life: 0,
          maxLife: 0.6,
          bounces: 0,
          pierces: 0,
          effect: 'poison',
        });
      });
      createFloatingText(state, player.x, player.y - 28, '5x TOXIC FLASKS SUPREME!', '#84cc16', true);
      createRadialParticles(state, player.x, player.y, '#84cc16', 20);
      break;
    }
    case 'paladin': {
      // Overpowered Holy Barrier absorbing all damage for 5.5s
      player.isPaladinBarrier = true;
      player.paladinBarrierTimer = 5.5;
      createFloatingText(state, player.x, player.y - 28, 'HOLY AEGIS SUPREME (5.5s)!', '#f59e0b', true);
      createRadialParticles(state, player.x, player.y, '#f59e0b', 32);
      break;
    }
    case 'gojo': {
      // SATORU GOJO (JUJUTSU SHENANIGANS MOVESET)
      // Cycles: [Lapse: Blue] Suction Vortex -> [Reversal: Red] Repulsive Cannon -> [Hollow: Purple] Total Annihilation!
      const currentStep = player.gojoSkillStep || 0;
      player.isLimitlessBarrier = true;
      player.limitlessBarrierTimer = 3.5;

      if (currentStep === 0) {
        // --- 1. LAPSE: BLUE (順転「蒼」) ---
        // Sucks all enemies within 360px violently into center, dealing heavy damage and stun!
        player.gojoSkillStep = 1;
        const targetPullX = player.x + Math.cos(player.aimAngle) * 160;
        const targetPullY = player.y + Math.sin(player.aimAngle) * 160;

        state.enemies.forEach((enemy) => {
          const d = Math.hypot(enemy.x - targetPullX, enemy.y - targetPullY);
          if (d < 360) {
            const pullAng = Math.atan2(targetPullY - enemy.y, targetPullX - enemy.x);
            enemy.x += Math.cos(pullAng) * Math.min(d, 200);
            enemy.y += Math.sin(pullAng) * Math.min(d, 200);
            const dmg = 36;
            enemy.hp -= dmg;
            state.damageDealt += dmg;
            enemy.statuses.push({ type: 'stun', duration: 1.6, tickTimer: 0 });
            createFloatingText(state, enemy.x, enemy.y - 20, `${dmg} LAPSE: BLUE!`, '#38bdf8', true);
            createRadialParticles(state, enemy.x, enemy.y, '#38bdf8', 8);
          }
        });

        createFloatingText(state, player.x, player.y - 30, 'LAPSE: BLUE [蒼]!', '#0284c7', true);
        createRadialParticles(state, targetPullX, targetPullY, '#0284c7', 28);
        sound.playSkill('gojo');
      } else if (currentStep === 1) {
        // --- 2. REVERSAL: RED (反転「赫」) ---
        // High-velocity repulsive beam blast knocking enemies violently backwards with massive force!
        player.gojoSkillStep = 2;
        const redVx = Math.cos(player.aimAngle) * 780;
        const redVy = Math.sin(player.aimAngle) * 780;

        state.bullets.push({
          id: `gojo_red_${Date.now()}`,
          x: player.x + Math.cos(player.aimAngle) * 20,
          y: player.y + Math.sin(player.aimAngle) * 20,
          vx: redVx,
          vy: redVy,
          radius: 18,
          damage: 70,
          isEnemy: false,
          isCrit: true,
          color: '#ef4444',
          life: 0,
          maxLife: 0.8,
          bounces: 0,
          pierces: 12,
          effect: 'burn',
        });

        // Knockback nearby enemies
        state.enemies.forEach((enemy) => {
          const d = Math.hypot(enemy.x - player.x, enemy.y - player.y);
          if (d < 220) {
            enemy.x += Math.cos(player.aimAngle) * 140;
            enemy.y += Math.sin(player.aimAngle) * 140;
          }
        });

        createFloatingText(state, player.x, player.y - 30, 'REVERSAL: RED [赫]!', '#dc2626', true);
        createRadialParticles(state, player.x, player.y, '#ef4444', 24);
        sound.playHit(true);
      } else {
        // --- 3. HOLLOW: PURPLE (虚式「茈」) ---
        // Merges Blue & Red to fire a giant unstoppable 26px erasure orb destroying all bullets & obstacles!
        player.gojoSkillStep = 0;
        const purpleVx = Math.cos(player.aimAngle) * 620;
        const purpleVy = Math.sin(player.aimAngle) * 620;

        state.bullets.push({
          id: `gojo_purple_${Date.now()}`,
          x: player.x + Math.cos(player.aimAngle) * 24,
          y: player.y + Math.sin(player.aimAngle) * 24,
          vx: purpleVx,
          vy: purpleVy,
          radius: 28,
          damage: 135,
          isEnemy: false,
          isCrit: true,
          color: '#a855f7',
          life: 0,
          maxLife: 1.5,
          bounces: 0,
          pierces: 999,
          effect: 'shockwave',
        });

        // Wipe all enemy bullets currently on screen
        state.bullets = state.bullets.filter((b) => !b.isEnemy);

        createFloatingText(state, player.x, player.y - 32, 'HOLLOW: PURPLE [茈]!', '#a855f7', true);
        createRadialParticles(state, player.x, player.y, '#c084fc', 40);
        sound.playExplosion();
      }
      break;
    }
  }
}

export function activateHeroSkill2(state: GameEngineState) {
  const { player } = state;
  if (player.skill2CooldownRemaining > 0 || state.isGameOver) return;

  const heroId = player.hero.id;
  const cooldown = (player.hero.skill2Cooldown || 6) * (1 - player.stats.cooldownReduction);
  player.skill2CooldownRemaining = cooldown;

  sound.playSkill(heroId);

  switch (heroId) {
    case 'knight': {
      // Tactical Shield Bash (Shockwave + Stun + Shield Restore) - Overpowered!
      const bashAngle = player.aimAngle;
      const bashRange = 200;
      state.enemies.forEach((enemy) => {
        const d = Math.hypot(enemy.x - player.x, enemy.y - player.y);
        const ang = Math.atan2(enemy.y - player.y, enemy.x - player.x);
        const diff = Math.abs(Math.atan2(Math.sin(ang - bashAngle), Math.cos(ang - bashAngle)));
        if (d < bashRange && diff < Math.PI / 2.2) {
          const dmg = 65;
          enemy.hp -= dmg;
          state.damageDealt += dmg;
          enemy.statuses.push({ type: 'stun', duration: 2.5, tickTimer: 0 });
          enemy.x += Math.cos(bashAngle) * 120;
          enemy.y += Math.sin(bashAngle) * 120;
          createFloatingText(state, enemy.x, enemy.y - 20, `${dmg} BASHED!`, '#3b82f6', true);
        }
      });
      // Reflect bullets in forward cone
      state.bullets.forEach((b) => {
        if (b.isEnemy) {
          const d = Math.hypot(b.x - player.x, b.y - player.y);
          if (d < bashRange) {
            b.isEnemy = false;
            b.vx = Math.cos(bashAngle) * 750;
            b.vy = Math.sin(bashAngle) * 750;
            b.damage *= 2;
            b.color = '#3b82f6';
          }
        }
      });
      // Shield recovery +4
      player.stats.shield = Math.min(player.stats.maxShield, player.stats.shield + 4);
      createFloatingText(state, player.x, player.y - 30, 'TACTICAL SHIELD BASH! +4 SHIELD', '#3b82f6', true);
      createRadialParticles(state, player.x, player.y, '#60a5fa', 32);
      break;
    }
    case 'rogue': {
      // Shadow Clone Decoy - Overpowered! (draws fire, then detonates 16 shurikens)
      player.shadowClone = {
        x: player.x,
        y: player.y,
        timer: 3.0,
      };
      // Dash player sideways
      player.x += Math.cos(player.aimAngle + Math.PI / 2) * 150;
      player.y += Math.sin(player.aimAngle + Math.PI / 2) * 150;
      createFloatingText(state, player.x, player.y - 28, 'SHADOW DECOY SUPREME!', '#ef4444', true);
      createRadialParticles(state, player.x, player.y, '#ef4444', 20);
      break;
    }
    case 'wizard': {
      // Glacial Nova Blizzard - Overpowered! (Screen freeze & bullet wipe)
      player.isBlizzardActive = true;
      player.blizzardTimer = 3.5;
      // Wipe half of enemy bullets immediately
      state.bullets = state.bullets.filter((b) => !b.isEnemy || Math.random() < 0.3);
      createFloatingText(state, player.x, player.y - 30, 'GLACIAL NOVA BLIZZARD SUPREME!', '#06b6d4', true);
      createRadialParticles(state, player.x, player.y, '#38bdf8', 45);
      sound.playLevelClear();
      break;
    }
    case 'assassin': {
      // Omnislash Phantom Flurry - Overpowered! (Teleport + 8 rapid slashes of 35 dmg)
      let target: Enemy | null = null;
      let minD = Infinity;
      state.enemies.forEach((e) => {
        const d = Math.hypot(e.x - player.x, e.y - player.y);
        if (d < minD) {
          minD = d;
          target = e;
        }
      });
      if (target) {
        player.x = (target as Enemy).x - Math.cos(player.aimAngle) * 35;
        player.y = (target as Enemy).y - Math.sin(player.aimAngle) * 35;
      }
      for (let i = 0; i < 8; i++) {
        setTimeout(() => {
          if (!state) return;
          const slashAngle = Math.random() * Math.PI * 2;
          state.slashes.push({
            id: `omnislash_${Date.now()}_${i}`,
            x: player.x,
            y: player.y,
            angle: slashAngle,
            radius: 95,
            arc: Math.PI * 1.3,
            duration: 0.25,
            maxDuration: 0.25,
            color: '#10b981',
            damage: 35,
            isCrit: true,
          });
          state.enemies.forEach((e) => {
            const d = Math.hypot(e.x - player.x, e.y - player.y);
            if (d < 120) {
              const dmg = 35;
              e.hp -= dmg;
              state.damageDealt += dmg;
              createFloatingText(state, e.x, e.y - 20, `${dmg}`, '#10b981', true);
            }
          });
          sound.playShoot('sword');
        }, i * 45);
      }
      createFloatingText(state, player.x, player.y - 30, 'OMNISLASH FLURRY SUPREME!', '#10b981', true);
      break;
    }
    case 'alchemist': {
      // Volatile Napalm Firestorm - Overpowered! (75 dmg bomb + 6 cluster flasks)
      const flaskTargetX = player.x + Math.cos(player.aimAngle) * 200;
      const flaskTargetY = player.y + Math.sin(player.aimAngle) * 200;
      state.bullets.push({
        id: `napalm_bomb_${Date.now()}`,
        x: player.x,
        y: player.y,
        vx: Math.cos(player.aimAngle) * 550,
        vy: Math.sin(player.aimAngle) * 550,
        radius: 14,
        damage: 75,
        isEnemy: false,
        isCrit: true,
        color: '#ea580c',
        life: 0,
        maxLife: 0.45,
        bounces: 0,
        pierces: 0,
        effect: 'burn',
      });
      // Spawn 6 mini-flasks radially
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        state.bullets.push({
          id: `cluster_flask_${Date.now()}_${i}`,
          x: flaskTargetX,
          y: flaskTargetY,
          vx: Math.cos(ang) * 350,
          vy: Math.sin(ang) * 350,
          radius: 9,
          damage: 35,
          isEnemy: false,
          isCrit: false,
          color: '#84cc16',
          life: 0,
          maxLife: 0.55,
          bounces: 0,
          pierces: 0,
          effect: 'poison',
        });
      }
      createFloatingText(state, player.x, player.y - 28, 'VOLATILE NAPALM FIRESTORM SUPREME!', '#ea580c', true);
      createRadialParticles(state, flaskTargetX, flaskTargetY, '#ea580c', 36);
      break;
    }
    case 'paladin': {
      // Judgment Hammer Smite - Overpowered! (120 Holy damage smite + 3 shield)
      const smiteX = player.x + Math.cos(player.aimAngle) * 160;
      const smiteY = player.y + Math.sin(player.aimAngle) * 160;
      state.enemies.forEach((e) => {
        const d = Math.hypot(e.x - smiteX, e.y - smiteY);
        if (d < 180) {
          const dmg = 120;
          e.hp -= dmg;
          state.damageDealt += dmg;
          e.statuses.push({ type: 'stun', duration: 2.5, tickTimer: 0 });
          createFloatingText(state, e.x, e.y - 24, `${dmg} SMITE!`, '#f59e0b', true);
        }
      });
      player.stats.maxShield += 3;
      player.stats.shield = Math.min(player.stats.maxShield, player.stats.shield + 3);
      createFloatingText(state, player.x, player.y - 30, 'JUDGMENT HAMMER SMITE SUPREME!', '#fbbf24', true);
      createRadialParticles(state, smiteX, smiteY, '#fbbf24', 50);
      sound.playExplosion();
      break;
    }
    case 'gojo': {
      // Domain Expansion: Infinite Void (無量空処)
      player.isInfiniteVoidActive = true;
      player.infiniteVoidTimer = 4.5;
      createFloatingText(state, player.x, player.y - 35, 'DOMAIN EXPANSION: INFINITE VOID! [無量空処]', '#a855f7', true);
      createRadialParticles(state, player.x, player.y, '#c084fc', 50);
      sound.playBossWarning();
      break;
    }
    case 'goku': {
      // Spirit Bomb (Genki Dama)
      const bombVx = Math.cos(player.aimAngle) * 280;
      const bombVy = Math.sin(player.aimAngle) * 280;
      state.bullets.push({
        id: `spirit_bomb_${Date.now()}`,
        x: player.x + Math.cos(player.aimAngle) * 35,
        y: player.y + Math.sin(player.aimAngle) * 35,
        vx: bombVx,
        vy: bombVy,
        radius: 34,
        damage: 130,
        isEnemy: false,
        isCrit: true,
        color: '#38bdf8',
        life: 0,
        maxLife: 2.0,
        bounces: 0,
        pierces: 999,
        effect: 'shockwave',
      });
      createFloatingText(state, player.x, player.y - 30, 'SPIRIT BOMB (GENKI DAMA)!', '#38bdf8', true);
      createRadialParticles(state, player.x, player.y, '#38bdf8', 36);
      sound.playExplosion();
      break;
    }
    case 'naruto': {
      // Tailed Beast Bomb (Bijudama)
      const bjdVx = Math.cos(player.aimAngle) * 650;
      const bjdVy = Math.sin(player.aimAngle) * 650;
      state.bullets.push({
        id: `bijudama_${Date.now()}`,
        x: player.x + Math.cos(player.aimAngle) * 30,
        y: player.y + Math.sin(player.aimAngle) * 30,
        vx: bjdVx,
        vy: bjdVy,
        radius: 26,
        damage: 115,
        isEnemy: false,
        isCrit: true,
        color: '#dc2626',
        life: 0,
        maxLife: 1.2,
        bounces: 0,
        pierces: 2,
        effect: 'explosive',
      });
      createFloatingText(state, player.x, player.y - 30, 'TAILED BEAST BOMB (BIJUDAMA)!', '#ea580c', true);
      createRadialParticles(state, player.x, player.y, '#ea580c', 36);
      sound.playExplosion();
      break;
    }
    case 'luffy': {
      // Gear 5: Rubber Floor Bounce & Deflect
      player.isRubberFloorActive = true;
      player.rubberFloorTimer = 3.5;
      state.enemies.forEach((enemy) => {
        enemy.statuses.push({ type: 'stun', duration: 2.2, tickTimer: 0 });
        const bounceAng = Math.random() * Math.PI * 2;
        enemy.x += Math.cos(bounceAng) * 120;
        enemy.y += Math.sin(bounceAng) * 120;
        const dmg = 40;
        enemy.hp -= dmg;
        state.damageDealt += dmg;
        createFloatingText(state, enemy.x, enemy.y - 20, `${dmg} BOUNCE!`, '#fca5a5', true);
      });
      createFloatingText(state, player.x, player.y - 30, 'GEAR 5: RUBBER FLOOR BOUNCE!', '#ef4444', true);
      createRadialParticles(state, player.x, player.y, '#fca5a5', 36);
      sound.playHit(true);
      break;
    }
    case 'saitama': {
      // Consecutive Normal Punches Barcode Stream
      player.consecutivePunchesTimer = 1.0;
      player.consecutivePunchesCount = 20;
      createFloatingText(state, player.x, player.y - 30, 'CONSECUTIVE NORMAL PUNCHES!', '#f59e0b', true);
      createRadialParticles(state, player.x, player.y, '#fde68a', 24);
      break;
    }
    case 'jinwoo': {
      // Shadow Exchange & Dagger Tempest
      let strongest: Enemy | null = null;
      let maxHp = -1;
      state.enemies.forEach((e) => {
        if (e.hp > maxHp) {
          maxHp = e.hp;
          strongest = e;
        }
      });
      if (strongest) {
        player.x = (strongest as Enemy).x + 35;
        player.y = (strongest as Enemy).y;
        const dmg = 88;
        (strongest as Enemy).hp -= dmg;
        state.damageDealt += dmg;
        (strongest as Enemy).statuses.push({ type: 'poison', duration: 3.0, tickTimer: 0 });
        createFloatingText(state, (strongest as Enemy).x, (strongest as Enemy).y - 25, `${dmg} SHADOW TEMPEST!`, '#a855f7', true);
      }
      createFloatingText(state, player.x, player.y - 30, 'SHADOW EXCHANGE!', '#7c3aed', true);
      createRadialParticles(state, player.x, player.y, '#7c3aed', 32);
      sound.playShoot('sword');
      break;
    }
  }
}

export function upgradeActiveWeapon(state: GameEngineState): boolean {
  const activeWeapon = state.activeWeaponIndex === 0 ? state.primaryWeapon : state.secondaryWeapon || state.primaryWeapon;
  if (!activeWeapon) return false;

  // Upgrade stats: +25% DMG (min +2), +10% Crit, -1 Energy cost (min 0)
  const dmgBonus = Math.max(2, Math.round(activeWeapon.damage * 0.25));
  activeWeapon.damage += dmgBonus;
  activeWeapon.critChance = Math.min(0.8, activeWeapon.critChance + 0.1);
  activeWeapon.energyCost = Math.max(0, activeWeapon.energyCost - 1);
  activeWeapon.fireRate = Math.round(activeWeapon.fireRate * 1.15 * 10) / 10;
  
  if (!activeWeapon.name.includes('+')) {
    activeWeapon.name = `${activeWeapon.name} +1`;
  } else {
    const match = activeWeapon.name.match(/\+(\d+)/);
    const lvl = match ? parseInt(match[1], 10) + 1 : 2;
    activeWeapon.name = activeWeapon.name.replace(/\+\d+/, `+${lvl}`);
  }

  sound.playReflect();
  createRadialParticles(state, state.player.x, state.player.y, '#fbbf24', 28);
  createFloatingText(state, state.player.x, state.player.y - 30, `FORGED: ${activeWeapon.name}!`, '#fbbf24', true);
  return true;
}

export function drinkMagicSpring(state: GameEngineState): boolean {
  const { player } = state;
  player.stats.hp = player.stats.maxHp;
  player.stats.energy = player.stats.maxEnergy;
  player.stats.maxShield += 1;
  player.stats.shield = player.stats.maxShield;

  sound.playLevelClear();
  createRadialParticles(state, player.x, player.y, '#38bdf8', 30);
  createFloatingText(state, player.x, player.y - 30, 'SPRING REJUVENATION! +1 SHIELD', '#38bdf8', true);
  return true;
}

export function equipGuardianBlessing(state: GameEngineState, guardian: GuardianBlessing): boolean {
  const { player } = state;

  // If a guardian was already equipped, remove its previous stat modifications first (Only 1 can be equipped!)
  if (player.stats.equippedGuardian) {
    const oldGuardian = GUARDIAN_MAP.get(player.stats.equippedGuardian.id as GuardianType);
    if (oldGuardian) {
      if (oldGuardian.passiveEffects.maxShieldBonus) {
        player.stats.maxShield = Math.max(1, player.stats.maxShield - oldGuardian.passiveEffects.maxShieldBonus);
        player.stats.shield = Math.min(player.stats.shield, player.stats.maxShield);
      }
      if (oldGuardian.passiveEffects.maxHpBonus) {
        player.stats.maxHp = Math.max(1, player.stats.maxHp - oldGuardian.passiveEffects.maxHpBonus);
        player.stats.hp = Math.min(player.stats.hp, player.stats.maxHp);
      }
      if (oldGuardian.passiveEffects.maxEnergyBonus) {
        player.stats.maxEnergy = Math.max(50, player.stats.maxEnergy - oldGuardian.passiveEffects.maxEnergyBonus);
        player.stats.energy = Math.min(player.stats.energy, player.stats.maxEnergy);
      }
      if (oldGuardian.passiveEffects.critRateBonus) {
        player.stats.critRate = Math.max(0, player.stats.critRate - oldGuardian.passiveEffects.critRateBonus);
      }
      if (oldGuardian.passiveEffects.speedBonusPercent) {
        player.stats.speed /= (1 + oldGuardian.passiveEffects.speedBonusPercent / 100);
      }
      if (oldGuardian.passiveEffects.cooldownReductionBonus) {
        player.stats.cooldownReduction = Math.max(0, player.stats.cooldownReduction - oldGuardian.passiveEffects.cooldownReductionBonus);
      }
    }
  }

  // Apply new guardian passive bonuses
  if (guardian.passiveEffects.maxShieldBonus) {
    player.stats.maxShield += guardian.passiveEffects.maxShieldBonus;
    player.stats.shield = player.stats.maxShield;
  }
  if (guardian.passiveEffects.maxHpBonus) {
    player.stats.maxHp += guardian.passiveEffects.maxHpBonus;
    player.stats.hp = player.stats.maxHp;
  }
  if (guardian.passiveEffects.maxEnergyBonus) {
    player.stats.maxEnergy += guardian.passiveEffects.maxEnergyBonus;
    player.stats.energy = player.stats.maxEnergy;
  }
  if (guardian.passiveEffects.critRateBonus) {
    player.stats.critRate += guardian.passiveEffects.critRateBonus;
  }
  if (guardian.passiveEffects.speedBonusPercent) {
    player.stats.speed *= (1 + guardian.passiveEffects.speedBonusPercent / 100);
  }
  if (guardian.passiveEffects.cooldownReductionBonus) {
    player.stats.cooldownReduction = Math.min(0.5, player.stats.cooldownReduction + guardian.passiveEffects.cooldownReductionBonus);
  }
  if (guardian.id === 'guardian_life') {
    player.stats.hp = Math.min(player.stats.maxHp, player.stats.hp + 4);
    player.stats.energy = player.stats.maxEnergy;
  }

  // Assign equipped Guardian (Only 1 can be equipped!)
  player.stats.equippedGuardian = {
    id: guardian.id,
    name: guardian.name,
    title: guardian.title,
    description: guardian.description,
    shortBuff: guardian.shortBuff,
    color: guardian.color,
  };

  sound.playLevelClear();
  createRadialParticles(state, player.x, player.y, guardian.color, 24);
  createFloatingText(state, player.x, player.y - 32, `EQUIPPED: ${guardian.name.toUpperCase()}!`, guardian.color, true);
  return true;
}

export function switchWeapon(state: GameEngineState) {
  if (!state.secondaryWeapon) return;
  state.activeWeaponIndex = state.activeWeaponIndex === 0 ? 1 : 0;
  sound.playShoot('sword');
}

export function pickupWeapon(state: GameEngineState, newWeapon: Weapon) {
  if (!state.secondaryWeapon) {
    state.secondaryWeapon = newWeapon;
    state.activeWeaponIndex = 1;
  } else {
    // Drop old active weapon and equip new one
    const oldWeapon = state.activeWeaponIndex === 0 ? state.primaryWeapon : state.secondaryWeapon;
    spawnDrop(state, state.player.x, state.player.y, 'weapon', 1, oldWeapon);

    if (state.activeWeaponIndex === 0) {
      state.primaryWeapon = newWeapon;
    } else {
      state.secondaryWeapon = newWeapon;
    }
  }
  sound.playCoin();
}

function spawnRoomEnemies(state: GameEngineState, room: Room) {
  state.enemies = [];
  const { stage, floor } = state.dungeon;

  // Progressive Difficulty Scaling: Each stage and floor is harder than the last
  const lvlProg = (stage - 1) * 3 + (floor - 1); // 0 at 1-1 to 14 at 5-3
  const hpMult = 1 + lvlProg * 0.20; // +20% HP per floor
  const speedMult = 1 + Math.min(0.35, lvlProg * 0.022); // +2.2% movement speed
  const cdMult = Math.max(0.60, 1 - lvlProg * 0.025); // up to 40% faster attack rate
  const eliteChance = Math.min(0.55, 0.18 + lvlProg * 0.028); // 18% up to 55% elite chance

  if (room.type === 'boss') {
    const template = getBossForStageAndFloor(stage, floor);
    const bx = room.worldX + room.width / 2;
    const by = room.worldY + room.height / 2;
    const scaledHp = Math.round(template.hp * (1 + lvlProg * 0.16));
    const scaledSpeed = Math.round(template.speed * (1 + Math.min(0.30, lvlProg * 0.02)));
    const scaledCooldown = Math.max(0.65, template.attackCooldown * (1 - Math.min(0.30, lvlProg * 0.02)));

    const bossEnemy: Enemy = {
      id: `boss_${Date.now()}`,
      name: template.name,
      x: bx,
      y: by,
      radius: template.radius,
      hp: scaledHp,
      maxHp: scaledHp,
      speed: scaledSpeed,
      color: template.color,
      type: template.type,
      isBoss: true,
      isLeadingBoss: template.isLeadingBoss || floor === 3,
      attackCooldown: scaledCooldown,
      attackTimer: 1.0,
      shootPattern: template.shootPattern,
      phase: 1,
      statuses: [],
      facingRight: false,
    };
    state.enemies.push(bossEnemy);
    state.bossBattleTriggered = null; // Soul Knight real-time dungeon boss fight
    return;
  }

  // Combat Room Mini Enemy Spawning with dynamic scaling per level
  const templates = STAGE_ENEMIES[stage] || STAGE_ENEMIES[1];
  const count = 8 + Math.floor(Math.random() * 4) + Math.min(8, Math.floor(lvlProg * 0.5)); // 8-11 in 1-1 up to 16-19 in 5-3

  for (let i = 0; i < count; i++) {
    const t = templates[Math.floor(Math.random() * templates.length)];
    const isElite = Math.random() < eliteChance;
    const ex = room.worldX + 70 + Math.random() * (room.width - 140);
    const ey = room.worldY + 70 + Math.random() * (room.height - 140);

    const enemyHp = Math.round((isElite ? t.hp * 1.6 : t.hp) * hpMult);
    const enemySpeed = Math.round((isElite ? t.speed * 1.12 : t.speed) * speedMult);
    const enemyCd = t.attackCooldown * (isElite ? 0.85 : 1.0) * cdMult;

    state.enemies.push({
      id: `enemy_${Date.now()}_${i}`,
      name: isElite ? `Elite ${t.name}` : t.name,
      x: ex,
      y: ey,
      radius: isElite ? t.radius * 1.25 : t.radius,
      hp: enemyHp,
      maxHp: enemyHp,
      speed: enemySpeed,
      color: isElite ? '#e11d48' : t.color,
      type: t.type,
      isElite,
      attackCooldown: enemyCd,
      attackTimer: 0.4 + Math.random() * 1.4,
      shootPattern: t.shootPattern,
      statuses: [],
      facingRight: Math.random() < 0.5,
    });
  }
}

function updatePet(state: GameEngineState, dt: number) {
  const { player, petState } = state;
  const pet = player.pet;

  // Move towards player or current enemy
  const distToPlayer = Math.hypot(player.x - petState.x, player.y - petState.y);

  if (petState.attackCooldownTimer > 0) {
    petState.attackCooldownTimer -= dt;
  }

  // Find target enemy
  let nearestEnemy: Enemy | null = null;
  let nearestDist = 280;

  state.enemies.forEach((e) => {
    const d = Math.hypot(e.x - petState.x, e.y - petState.y);
    if (d < nearestDist) {
      nearestDist = d;
      nearestEnemy = e;
    }
  });

  if (nearestEnemy && distToPlayer < 450) {
    const target = nearestEnemy as Enemy;
    const ang = Math.atan2(target.y - petState.y, target.x - petState.x);
    petState.vx = Math.cos(ang) * pet.speed;
    petState.vy = Math.sin(ang) * pet.speed;

    // Pet attack
    if (nearestDist < target.radius + 18 && petState.attackCooldownTimer <= 0) {
      petState.attackCooldownTimer = pet.attackCooldown;
      const dmg = Math.round(pet.damage * player.stats.petDamageMult);
      target.hp -= dmg;
      state.damageDealt += dmg;
      sound.playHit(false);
      createFloatingText(state, target.x, target.y - 18, `${dmg}`, pet.color);
      createRadialParticles(state, target.x, target.y, pet.color, 6);
    }
  } else {
    // Follow player
    if (distToPlayer > 50) {
      const ang = Math.atan2(player.y - petState.y, player.x - petState.x);
      petState.vx = Math.cos(ang) * pet.speed;
      petState.vy = Math.sin(ang) * pet.speed;
    } else {
      petState.vx *= 0.8;
      petState.vy *= 0.8;
    }
  }

  petState.x += petState.vx * dt;
  petState.y += petState.vy * dt;
}

function updateEnemies(state: GameEngineState, dt: number) {
  const { player } = state;

  state.enemies.forEach((enemy) => {
    // Status effects (burn, poison, freeze, stun)
    let isFrozen = false;
    let isStunned = false;

    enemy.statuses = enemy.statuses.filter((st) => {
      st.duration -= dt;
      st.tickTimer += dt;
      if (st.type === 'freeze') isFrozen = true;
      if (st.type === 'stun') isStunned = true;

      if (st.tickTimer >= 0.5) {
        st.tickTimer = 0;
        if (st.type === 'burn' || st.type === 'poison') {
          const tickDmg = 4;
          enemy.hp -= tickDmg;
          state.damageDealt += tickDmg;
          createFloatingText(state, enemy.x, enemy.y - 14, `${tickDmg}`, st.type === 'burn' ? '#f97316' : '#84cc16');
        }
      }
      return st.duration > 0;
    });

    if (isFrozen || isStunned) return;

    // Movement AI
    const distToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    const angleToPlayer = Math.atan2(player.y - enemy.y, player.x - enemy.x);
    enemy.facingRight = Math.cos(angleToPlayer) >= 0;

    // Charging Boar logic
    if (enemy.isCharging && enemy.chargeVelocity) {
      enemy.x += enemy.chargeVelocity.x * dt;
      enemy.y += enemy.chargeVelocity.y * dt;

      // Check collision with player
      if (distToPlayer < enemy.radius + player.radius) {
        damagePlayer(state, 2);
        enemy.isCharging = false;
      }
    } else {
      // Standard AI movement
      if (distToPlayer > 120) {
        enemy.x += Math.cos(angleToPlayer) * enemy.speed * dt;
        enemy.y += Math.sin(angleToPlayer) * enemy.speed * dt;
      } else if (distToPlayer < 70) {
        // Back off slightly
        enemy.x -= Math.cos(angleToPlayer) * (enemy.speed * 0.6) * dt;
        enemy.y -= Math.sin(angleToPlayer) * (enemy.speed * 0.6) * dt;
      }
    }

    // Obstacle collisions for enemies
    const resolved = resolveCircleBoxCollisions(enemy.x, enemy.y, enemy.x, enemy.y, enemy.radius, state.currentRoom.obstacles, state.isRoomLocked, state.currentRoom);
    enemy.x = resolved.x;
    enemy.y = resolved.y;

    // Enemy Attack AI
    enemy.attackTimer -= dt;
    if (enemy.attackTimer <= 0) {
      enemy.attackTimer = enemy.attackCooldown;
      executeEnemyAttack(state, enemy, angleToPlayer);
    }
  });

  // Handle dead enemies & room clear
  const deadEnemies = state.enemies.filter((e) => e.hp <= 0);
  deadEnemies.forEach((e) => {
    state.monstersKilled++;
    state.score += e.isBoss ? 500 : e.isElite ? 80 : 30;
    createRadialParticles(state, e.x, e.y, e.color, e.isBoss ? 30 : 12);
    sound.playHit(true);

    // Drop coins / energy / potions
    const coinCount = e.isBoss ? 15 : e.isElite ? 4 : Math.random() < 0.6 ? 2 : 1;
    for (let i = 0; i < coinCount; i++) {
      spawnDrop(state, e.x + (Math.random() - 0.5) * 20, e.y + (Math.random() - 0.5) * 20, 'coin', 1);
    }

    // Energy orbs
    spawnDrop(state, e.x, e.y, 'energy', e.isBoss ? 50 : 15);

    // Chance for HP Potion or Weapon
    if (Math.random() < 0.12 || e.isBoss) {
      spawnDrop(state, e.x, e.y, 'hp_potion', 2);
    }
    if (e.isBoss) {
      state.gemsEarned += 25;
      sound.playLevelClear();

      // 100% Drop of any Random Legendary Weapon on Killing a Leading Boss
      const isLeadingBoss = e.isLeadingBoss || state.dungeon.floor === 3;
      if (isLeadingBoss) {
        const legendaryWeapons = getWeaponsByRarity('legendary');
        const dropWeapon = legendaryWeapons[Math.floor(Math.random() * legendaryWeapons.length)];
        spawnDrop(state, e.x, e.y, 'weapon', 1, dropWeapon);
        createFloatingText(state, e.x, e.y - 45, `👑 100% LEGENDARY: ${dropWeapon.name.toUpperCase()}!`, '#ffd700', true);
        createRadialParticles(state, e.x, e.y, '#ffd700', 36);
        createRadialParticles(state, e.x, e.y, '#f59e0b', 24);
      } else {
        // Floor 1-2 Bosses drop Epic weapon
        const epicWeapon = getRandomWeapon('epic');
        spawnDrop(state, e.x, e.y, 'weapon', 1, epicWeapon);
        createFloatingText(state, e.x, e.y - 40, `CHAMPION DROP: ${epicWeapon.name.toUpperCase()}!`, epicWeapon.color, true);
        createRadialParticles(state, e.x, e.y, epicWeapon.color, 24);
      }
    }
  });

  state.enemies = state.enemies.filter((e) => e.hp > 0);

  // Check if room cleared
  if (state.isRoomLocked && state.enemies.length === 0) {
    state.isRoomLocked = false;
    state.currentRoom.cleared = true;
    sound.playLevelClear();
    createFloatingText(state, player.x, player.y - 40, 'ROOM CLEARED!', '#22c55e', true);

    // If boss room was cleared, trigger portal
    if (state.currentRoom.type === 'boss') {
      state.currentRoom.bossDefeated = true;
      state.portalTriggered = true;
    }
  }
}

function executeEnemyAttack(state: GameEngineState, enemy: Enemy, angleToPlayer: number) {
  // === LEVEL 1 BOSS MOVESETS ===
  // 1-1. Ancient Treant Guardian
  if (enemy.type === 'boss_treant') {
    const moveIndex = Math.floor(Math.random() * 3);
    if (moveIndex === 0) {
      // Sylvan Thorn Barrage (6 thorns)
      for (let i = -2; i <= 3; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.14, 380, 1, '#16a34a');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'THORN BARRAGE!', '#16a34a');
      sound.playShoot('bow');
    } else if (moveIndex === 1) {
      // Spore Cluster Spiral
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + (Date.now() / 300) % Math.PI;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 260, 1, '#84cc16');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'SPORE NOVA!', '#84cc16');
    } else {
      // Entangling Root Blast
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer, 500, 2, '#15803d');
    }
    return;
  }

  // 1-2. Moss Golem Titan
  if (enemy.type === 'boss_golem') {
    const moveIndex = Math.floor(Math.random() * 3);
    if (moveIndex === 0) {
      // Seismic Ground Slam (12 radial stone waves)
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 280, 1, '#64748b');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'SEISMIC SLAM!', '#64748b');
      sound.playShockwave();
    } else if (moveIndex === 1) {
      // Boulder Shatter (3 heavy rock shards)
      for (let i = -1; i <= 1; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.18, 420, 2, '#475569');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'BOULDER SHATTER!', '#475569');
    } else {
      // Tremor Charge
      enemy.isCharging = true;
      enemy.chargeVelocity = { x: Math.cos(angleToPlayer) * 340, y: Math.sin(angleToPlayer) * 340 };
      setTimeout(() => { enemy.isCharging = false; }, 700);
    }
    return;
  }

  // 1-3. Grand Royal Knight Primarch (Leading Boss)
  if (enemy.type === 'boss_grand_knight') {
    const moveIndex = Math.floor(Math.random() * 4);
    if (moveIndex === 0) {
      // Excalibur Golden Light Waves
      for (let i = -2; i <= 2; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.15, 460, 2, '#fbbf24');
      }
      createFloatingText(state, enemy.x, enemy.y - 35, 'EXCALIBUR BLADE BEAMS!', '#fbbf24', true);
      sound.playShoot('sword');
    } else if (moveIndex === 1) {
      // Holy Aegis Radial Shield Burst
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 300, 1, '#3b82f6');
      }
      createFloatingText(state, enemy.x, enemy.y - 35, 'HOLY AEGIS BURST!', '#3b82f6', true);
      sound.playBossWarning();
    } else if (moveIndex === 2) {
      // Knight Judgement Cleave
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer, 560, 2, '#f59e0b');
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer - 0.25, 480, 1, '#fde047');
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + 0.25, 480, 1, '#fde047');
    } else {
      // Paladin Dash Strike
      enemy.isCharging = true;
      enemy.chargeVelocity = { x: Math.cos(angleToPlayer) * 380, y: Math.sin(angleToPlayer) * 380 };
      setTimeout(() => { enemy.isCharging = false; }, 600);
    }
    return;
  }

  // === LEVEL 2 BOSS MOVESETS ===
  // 2-1. Hellfire Salamander
  if (enemy.type === 'boss_salamander') {
    const moveIndex = Math.floor(Math.random() * 2);
    if (moveIndex === 0) {
      // Magma Spit (5-way fiery spread)
      for (let i = -2; i <= 2; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.15, 360, 1, '#ea580c');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'MAGMA SPIT!', '#ea580c');
      sound.playShoot('shotgun');
    } else {
      // Flame Trail Dash
      enemy.isCharging = true;
      enemy.chargeVelocity = { x: Math.cos(angleToPlayer) * 350, y: Math.sin(angleToPlayer) * 350 };
      setTimeout(() => { enemy.isCharging = false; }, 650);
    }
    return;
  }

  // 2-2. Obsidian Fire Drake
  if (enemy.type === 'boss_drake') {
    const moveIndex = Math.floor(Math.random() * 3);
    if (moveIndex === 0) {
      // 7-way Dragon Fire Cone
      for (let i = -3; i <= 3; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.14, 400, 1, '#dc2626');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'DRAGON BREATH!', '#dc2626');
      sound.playExplosion();
    } else if (moveIndex === 1) {
      // Wingstorm Ember Spiral
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + (Date.now() / 250) % Math.PI;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 290, 1, '#f97316');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'EMBER VORTEX!', '#f97316');
    } else {
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer, 520, 2, '#b91c1c');
    }
    return;
  }

  // === LEVEL 3 BOSS MOVESETS ===
  // 3-1. Frostbite Yeti Stalker
  if (enemy.type === 'boss_yeti') {
    const moveIndex = Math.floor(Math.random() * 2);
    if (moveIndex === 0) {
      // Snowball Cluster (8 radial snowballs)
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 280, 1, '#38bdf8');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'SNOWBALL BURST!', '#38bdf8');
      sound.playFreeze();
    } else {
      // Glacial Charge
      enemy.isCharging = true;
      enemy.chargeVelocity = { x: Math.cos(angleToPlayer) * 360, y: Math.sin(angleToPlayer) * 360 };
      setTimeout(() => { enemy.isCharging = false; }, 650);
    }
    return;
  }

  // 3-2. Cryo Empress Wraith
  if (enemy.type === 'boss_cryo_empress') {
    const moveIndex = Math.floor(Math.random() * 3);
    if (moveIndex === 0) {
      // Piercing Ice Lances (3 high-speed icicles)
      for (let i = -1; i <= 1; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.12, 520, 2, '#06b6d4');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'CRYO LANCES!', '#06b6d4');
      sound.playShoot('laser');
    } else if (moveIndex === 1) {
      // Diamond Dust Radial Burst (14 ice crystals)
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 300, 1, '#67e8f9');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'DIAMOND DUST!', '#67e8f9');
      sound.playFreeze();
    } else {
      // Blizzard Spiral
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + (Date.now() / 280) % Math.PI;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 270, 1, '#bae6fd');
      }
    }
    return;
  }

  // === LEVEL 4 BOSS MOVESETS ===
  // 4-1. Cyber Assassin Droid MK-IV
  if (enemy.type === 'boss_cyber_assassin') {
    const moveIndex = Math.floor(Math.random() * 2);
    if (moveIndex === 0) {
      // Tachyon Sniper Laser (2 rapid lasers)
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer, 650, 2, '#ec4899');
      setTimeout(() => {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer, 650, 2, '#ec4899');
      }, 120);
      createFloatingText(state, enemy.x, enemy.y - 32, 'TACHYON SNIPER!', '#ec4899');
      sound.playShoot('laser');
    } else {
      // Holographic Flash Spread
      for (let i = -2; i <= 2; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.16, 440, 1, '#f43f5e');
      }
    }
    return;
  }

  // 4-2. Tachyon Heavy Siege Mech
  if (enemy.type === 'boss_heavy_mech') {
    const moveIndex = Math.floor(Math.random() * 3);
    if (moveIndex === 0) {
      // Rapid Plasma Gatling
      for (let i = -2; i <= 2; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.1, 480, 1, '#a855f7');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'PLASMA GATLING!', '#a855f7');
      sound.playShoot('plasma');
    } else if (moveIndex === 1) {
      // Homing Micro-Missiles
      for (let i = 0; i < 6; i++) {
        const ang = angleToPlayer + (i - 2.5) * 0.25;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 360, 2, '#9333ea');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'MISSILE SWARM!', '#9333ea');
      sound.playExplosion();
    } else {
      // EMP Shockwave (12 bullets)
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 310, 1, '#c084fc');
      }
    }
    return;
  }

  // === LEVEL 5 BOSS MOVESETS ===
  // 5-1. Astral Archon Seraph
  if (enemy.type === 'boss_astral_archon') {
    const moveIndex = Math.floor(Math.random() * 3);
    if (moveIndex === 0) {
      // Solar Flare Ring (14 golden photons)
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 320, 1, '#fbbf24');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'SOLAR FLARE RING!', '#fbbf24');
      sound.playBossWarning();
    } else if (moveIndex === 1) {
      // Celestial Arrow Volley (5 beams)
      for (let i = -2; i <= 2; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.12, 540, 2, '#f59e0b');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'CELESTIAL VOLLEY!', '#f59e0b');
      sound.playShoot('bow');
    } else {
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer, 620, 2, '#fef08a');
    }
    return;
  }

  // 5-2. Void Singularity Overlord
  if (enemy.type === 'boss_void_emperor') {
    const moveIndex = Math.floor(Math.random() * 3);
    if (moveIndex === 0) {
      // Event Horizon Dark Pulsar (16 void orbs)
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + (Date.now() / 250) % Math.PI;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 290, 1, '#7c3aed');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'EVENT HORIZON!', '#7c3aed');
      sound.playExplosion();
    } else if (moveIndex === 1) {
      // Gravitational Void Lasers
      for (let i = -1; i <= 1; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.16, 550, 2, '#4c1d95');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'VOID BEAM!', '#4c1d95');
      sound.playShoot('laser');
    } else {
      // Singularity Vortex Collapse
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 340, 1, '#8b5cf6');
      }
    }
    return;
  }

  // 5-3. Sukuna Final Apex Boss moveset
  if (enemy.type === 'boss_sukuna') {
    const moveIndex = Math.floor(Math.random() * 4);
    if (moveIndex === 0) {
      // DISMANTLE: 5 razor sharp crimson slashes (1 dmg each)
      for (let i = -2; i <= 2; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.15, 420, 1, '#ef4444');
      }
      createFloatingText(state, enemy.x, enemy.y - 35, 'DISMANTLE (解)!', '#ef4444', true);
      sound.playShoot('sword');
    } else if (moveIndex === 1) {
      // CLEAVE: 14 radial cutting shockwaves (1 dmg each)
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 300, 1, '#991b1b');
      }
      createFloatingText(state, enemy.x, enemy.y - 35, 'CLEAVE (捌)!', '#dc2626', true);
      sound.playShoot('sword');
    } else if (moveIndex === 2) {
      // FUGA: FIRE ARROW (2 dmg center, 1 dmg sides)
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer, 500, 2, '#ea580c');
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer - 0.2, 450, 1, '#f97316');
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + 0.2, 450, 1, '#f97316');
      createFloatingText(state, enemy.x, enemy.y - 35, 'FUGA: FIRE ARROW (開)!', '#f97316', true);
      createRadialParticles(state, enemy.x, enemy.y, '#ea580c', 20);
      sound.playExplosion();
    } else {
      // MALEVOLENT SHRINE: Domain Slashing Torrent (20 bullets, 1 dmg each)
      const count = 20;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 280, 1, '#b91c1c');
      }
      createFloatingText(state, enemy.x, enemy.y - 35, 'MALEVOLENT SHRINE (伏魔御廚子)!', '#dc2626', true);
      createRadialParticles(state, enemy.x, enemy.y, '#991b1b', 24);
      sound.playBossWarning();
    }
    return;
  }

  // Madara Uchiha Boss moveset
  if (enemy.type === 'boss_madara') {
    const moveIndex = Math.floor(Math.random() * 3);
    if (moveIndex === 0) {
      for (let i = -2; i <= 2; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.16, 380, i === 0 ? 2 : 1, '#ea580c');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'FIRE STYLE: MAJESTIC FLAME!', '#ea580c');
      sound.playExplosion();
    } else if (moveIndex === 1) {
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 300, 1, '#3b82f6');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'SUSANOO CLEAVE!', '#3b82f6');
      sound.playShoot('sword');
    } else {
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 260, 1, '#f59e0b');
      }
    }
    return;
  }

  // DIO Boss moveset
  if (enemy.type === 'boss_dio') {
    const moveIndex = Math.floor(Math.random() * 3);
    if (moveIndex === 0) {
      for (let i = -3; i <= 3; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.13, 440, 1, '#eab308');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'MUDA MUDA KNIFE THROW!', '#eab308');
      sound.playShoot('sword');
    } else if (moveIndex === 1) {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 280, 1, '#ca8a04');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'THE WORLD!', '#ca8a04');
      sound.playBossWarning();
    } else {
      for (let i = -1; i <= 1; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.18, 480, 2, '#eab308');
      }
    }
    return;
  }

  // Sephiroth Boss moveset
  if (enemy.type === 'boss_sephiroth') {
    const moveIndex = Math.floor(Math.random() * 3);
    if (moveIndex === 0) {
      for (let i = 0; i < 8; i++) {
        const ang = angleToPlayer + (i - 3.5) * 0.12;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 420, 1, '#a855f7');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'OCTASLASH!', '#a855f7');
      sound.playShoot('sword');
    } else if (moveIndex === 1) {
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 290, 1, '#6b21a8');
      }
      createFloatingText(state, enemy.x, enemy.y - 32, 'SHADOW FLARE!', '#6b21a8');
      sound.playExplosion();
    } else {
      for (let i = -1; i <= 1; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.15, 460, 2, '#38bdf8');
      }
    }
    return;
  }

  const pattern = enemy.shootPattern;

  switch (pattern) {
    case 'single': {
      // 2-shot burst spread (1 dmg)
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer - 0.08, 360, 1, '#ef4444');
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + 0.08, 360, 1, '#ef4444');
      break;
    }
    case 'sniper': {
      // High velocity sniper bullet (2 dmg)
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer, 580, 2, '#f97316');
      break;
    }
    case 'shotgun': {
      // 5-way tight shotgun spread (1 dmg each)
      for (let i = -2; i <= 2; i++) {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer + i * 0.14, 340, 1, '#ef4444');
      }
      break;
    }
    case 'charge': {
      // Fast charge (1 dmg on collision)
      enemy.isCharging = true;
      enemy.chargeVelocity = {
        x: Math.cos(angleToPlayer) * 320,
        y: Math.sin(angleToPlayer) * 320,
      };
      setTimeout(() => {
        enemy.isCharging = false;
      }, 700);
      break;
    }
    case 'radial': {
      // 10 or 14 bullets in full circle (1 dmg each)
      const count = enemy.isBoss ? 14 : 9;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, enemy.isBoss ? 280 : 250, 1, '#ec4899');
      }
      break;
    }
    case 'spiral': {
      // 12-bullet spiral wave (1 dmg each)
      const count = 12;
      const offset = (Date.now() / 280) % (Math.PI * 2);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + offset;
        spawnEnemyBullet(state, enemy.x, enemy.y, ang, 270, 1, '#a855f7');
      }
      break;
    }
    case 'laser': {
      // Dual beam (2 dmg each)
      spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer, 600, 2, '#06b6d4');
      setTimeout(() => {
        spawnEnemyBullet(state, enemy.x, enemy.y, angleToPlayer, 600, 2, '#06b6d4');
      }, 100);
      break;
    }
  }
}

function spawnEnemyBullet(
  state: GameEngineState,
  x: number,
  y: number,
  angle: number,
  speed: number,
  damage: number,
  color: string
) {
  state.bullets.push({
    id: `ebullet_${Date.now()}_${Math.random()}`,
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: 5,
    damage,
    isEnemy: true,
    isCrit: false,
    color,
    life: 0,
    maxLife: 3.5,
    bounces: 0,
    pierces: 0,
    canReflect: true,
  });
}

function updateBullets(state: GameEngineState, dt: number) {
  const { player } = state;

  state.bullets.forEach((bullet) => {
    bullet.life += dt;
    bullet.x += bullet.vx * dt;
    bullet.y += bullet.vy * dt;

    // Homing effect for player missiles
    if (bullet.effect === 'homing' && !bullet.isEnemy && state.enemies.length > 0) {
      let closest: Enemy | null = null;
      let minD = 320;
      state.enemies.forEach((e) => {
        const d = Math.hypot(e.x - bullet.x, e.y - bullet.y);
        if (d < minD) {
          minD = d;
          closest = e;
        }
      });
      if (closest) {
        const ang = Math.atan2((closest as Enemy).y - bullet.y, (closest as Enemy).x - bullet.x);
        const currentAng = Math.atan2(bullet.vy, bullet.vx);
        const newAng = currentAng + (ang - currentAng) * 0.1;
        const spd = Math.hypot(bullet.vx, bullet.vy);
        bullet.vx = Math.cos(newAng) * spd;
        bullet.vy = Math.sin(newAng) * spd;
      }
    }

    // Bullet trail particles (lessened frequency and subtle size)
    if (Math.random() < 0.07) {
      createParticle(state, bullet.x, bullet.y, bullet.color, bullet.radius * 0.4, 0.08, 'circle');
    }

    // Gojo's Neutral Infinity Barrier: decelerates and repels hostile bullets
    if (bullet.isEnemy) {
      const isGojo = player.hero.id === 'gojo';
      const hasInfinity = isGojo || player.isLimitlessBarrier;
      if (hasInfinity && !player.isRolling) {
        const distToPlayer = Math.hypot(player.x - bullet.x, player.y - bullet.y);
        if (distToPlayer < 75) {
          // Repel / Deflect away with azure Infinity spark
          const awayAng = Math.atan2(bullet.y - player.y, bullet.x - player.x);
          const spd = Math.hypot(bullet.vx, bullet.vy) || 350;
          bullet.vx = Math.cos(awayAng) * spd * 1.1;
          bullet.vy = Math.sin(awayAng) * spd * 1.1;
          bullet.isEnemy = false; // Deflect back towards monsters!
          bullet.color = '#38bdf8';
          bullet.damage = Math.max(bullet.damage, 14);
          sound.playReflect();
          createRadialParticles(state, bullet.x, bullet.y, '#38bdf8', 4);
          createFloatingText(state, bullet.x, bullet.y - 12, 'INFINITY', '#38bdf8');
        }
      }
    }

    // 1. Bullet vs Wall / Obstacle collision
    state.currentRoom.obstacles.forEach((obs) => {
      if (
        bullet.x >= obs.x &&
        bullet.x <= obs.x + obs.width &&
        bullet.y >= obs.y &&
        bullet.y <= obs.y + obs.height
      ) {
        // Destructible crates / explosive barrels
        if (obs.isDestructible && obs.hp !== undefined) {
          obs.hp -= bullet.damage;
          if (obs.hp <= 0) {
            destroyObstacle(state, obs);
          }
        }

        if (bullet.bounces > 0) {
          bullet.bounces--;
          bullet.vx = -bullet.vx;
          bullet.vy = -bullet.vy;
          sound.playHit(false);
        } else {
          bullet.life = bullet.maxLife; // destroy bullet
          createRadialParticles(state, bullet.x, bullet.y, bullet.color, 4);
        }
      }
    });

    // Enforce solid perimeter boundary for locked rooms
    if (state.isRoomLocked) {
      const { worldX, worldY, width, height } = state.currentRoom;
      if (
        bullet.x <= worldX + 10 ||
        bullet.x >= worldX + width - 10 ||
        bullet.y <= worldY + 10 ||
        bullet.y >= worldY + height - 10
      ) {
        bullet.life = bullet.maxLife;
        createRadialParticles(state, bullet.x, bullet.y, bullet.color, 3);
      }
    }

    // 2. Player Bullet vs Enemy collision
    if (!bullet.isEnemy) {
      state.enemies.forEach((enemy) => {
        const dist = Math.hypot(enemy.x - bullet.x, enemy.y - bullet.y);
        if (dist < enemy.radius + bullet.radius) {
          enemy.hp -= bullet.damage;
          state.damageDealt += bullet.damage;
          sound.playHit(bullet.isCrit);

          // Status effects
          if (bullet.effect === 'freeze') {
            enemy.statuses.push({ type: 'freeze', duration: 1.6, tickTimer: 0 });
          } else if (bullet.effect === 'burn') {
            enemy.statuses.push({ type: 'burn', duration: 3.0, tickTimer: 0 });
          } else if (bullet.effect === 'poison') {
            enemy.statuses.push({ type: 'poison', duration: 4.0, tickTimer: 0 });
          }

          createFloatingText(state, enemy.x, enemy.y - 18, `${bullet.damage}`, bullet.isCrit ? '#f59e0b' : '#ffffff', bullet.isCrit);
          createRadialParticles(state, bullet.x, bullet.y, bullet.color, 6);

          if (bullet.pierces <= 0) {
            bullet.life = bullet.maxLife;
          } else {
            bullet.pierces--;
          }
        }
      });
    }

    // 3. Enemy Bullet vs Player collision
    if (bullet.isEnemy) {
      const dist = Math.hypot(player.x - bullet.x, player.y - bullet.y);
      if (dist < player.radius + bullet.radius) {
        if (player.isRolling || (player.isJumping && (player.jumpHeight || 0) > 10)) {
          // Dodged via Roll or Aerial Leap!
          createFloatingText(state, player.x, player.y - 20, player.isJumping ? 'LEAP DODGE' : 'MISS', '#94a3b8');
        } else if (player.isPaladinBarrier) {
          // Absorbed by Holy Aegis! Convert to Energy
          player.stats.energy = Math.min(player.stats.maxEnergy, player.stats.energy + 8);
          sound.playReflect();
          createFloatingText(state, player.x, player.y - 20, '+8 ENERGY', '#fbbf24');
          bullet.life = bullet.maxLife;
        } else {
          damagePlayer(state, bullet.damage);
          bullet.life = bullet.maxLife;
        }
      }
    }
  });

  state.bullets = state.bullets.filter((b) => b.life < b.maxLife);
}

function updateSlashes(state: GameEngineState, dt: number) {
  state.slashes.forEach((slash) => {
    slash.duration += dt;

    // Melee vs Enemies
    state.enemies.forEach((enemy) => {
      const dist = Math.hypot(enemy.x - slash.x, enemy.y - slash.y);
      if (dist < slash.radius + enemy.radius) {
        const ang = Math.atan2(enemy.y - slash.y, enemy.x - slash.x);
        let angleDiff = Math.abs(ang - slash.angle);
        while (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;

        if (angleDiff < slash.arc / 2) {
          enemy.hp -= slash.damage * dt * 8;
          state.damageDealt += slash.damage;
          createRadialParticles(state, enemy.x, enemy.y, slash.color, 4);
        }
      }
    });

    // Melee vs Enemy Bullets (DEFLECTION / BULLET CHOPPING)
    state.bullets.forEach((bullet) => {
      if (bullet.isEnemy && bullet.canReflect) {
        const dist = Math.hypot(bullet.x - slash.x, bullet.y - slash.y);
        if (dist < slash.radius + 15) {
          sound.playReflect();
          bullet.isEnemy = false;
          bullet.color = '#38bdf8';
          bullet.damage *= 1.5;
          bullet.vx = -bullet.vx * 1.3;
          bullet.vy = -bullet.vy * 1.3;
          createRadialParticles(state, bullet.x, bullet.y, '#38bdf8', 6);
        }
      }
    });
  });

  state.slashes = state.slashes.filter((s) => s.duration < s.maxDuration);
}

export function damagePlayer(state: GameEngineState, damage: number) {
  const { player } = state;
  // If player is rolling or jumping high in the air, ignore damage
  if ((player.isRolling && player.rollTimer > 0) || (player.isJumping && (player.jumpHeight || 0) > 10)) return;

  player.lastDamageTime = Date.now();
  sound.playPlayerHurt();

  if (player.stats.shield > 0) {
    if (player.stats.shield >= damage) {
      player.stats.shield -= damage;
    } else {
      const leftover = damage - player.stats.shield;
      player.stats.shield = 0;
      player.stats.hp = Math.max(0, player.stats.hp - leftover);
      sound.playShieldBreak();
    }
  } else {
    player.stats.hp = Math.max(0, player.stats.hp - damage);
  }

  createFloatingText(state, player.x, player.y - 24, `-${damage}`, '#ef4444');
  createRadialParticles(state, player.x, player.y, '#ef4444', 10);

  if (player.stats.hp <= 0) {
    // 1 Free Revive per Level!
    if (state.hasRevive) {
      state.hasRevive = false;
      player.stats.hp = player.stats.maxHp;
      player.stats.shield = player.stats.maxShield;
      player.stats.energy = Math.min(player.stats.maxEnergy, player.stats.energy + 80);

      // Invulnerability buffer (3.5s)
      player.isRolling = true;
      player.rollTimer = 3.5;

      // Vaporize hostile bullets
      state.bullets = state.bullets.filter((b) => !b.isEnemy);

      // Push back nearby enemies and deal holy resurrect damage
      state.enemies.forEach((e) => {
        const d = Math.hypot(e.x - player.x, e.y - player.y);
        if (d < 360) {
          const holyDmg = 60;
          e.hp -= holyDmg;
          state.damageDealt += holyDmg;
          const pushAng = Math.atan2(e.y - player.y, e.x - player.x);
          e.x += Math.cos(pushAng) * 150;
          e.y += Math.sin(pushAng) * 150;
        }
      });

      sound.playLevelClear();
      createRadialParticles(state, player.x, player.y, '#ffd700', 24);
      createRadialParticles(state, player.x, player.y, '#3effc3', 16);
      createFloatingText(
        state,
        player.x,
        player.y - 36,
        `✨ LEVEL ${state.dungeon.stage} REVIVE ACTIVATED (1 PER LEVEL)! ✨`,
        '#ffd700',
        true
      );
      return;
    }

    state.isGameOver = true;
    sound.playExplosion();
  }
}

function destroyObstacle(state: GameEngineState, obs: Obstacle) {
  obs.hp = 0;
  createRadialParticles(state, obs.x + obs.width / 2, obs.y + obs.height / 2, '#78350f', 12);
  sound.playExplosion();

  if (obs.type === 'barrel_explosive') {
    // Huge explosion damaging all nearby entities
    const ex = obs.x + obs.width / 2;
    const ey = obs.y + obs.height / 2;
    const blastRadius = 120;

    state.enemies.forEach((enemy) => {
      const d = Math.hypot(enemy.x - ex, enemy.y - ey);
      if (d < blastRadius) {
        const dmg = 35;
        enemy.hp -= dmg;
        state.damageDealt += dmg;
        createFloatingText(state, enemy.x, enemy.y - 20, `${dmg} BOOM!`, '#ea580c', true);
      }
    });

    const distToPlayer = Math.hypot(state.player.x - ex, state.player.y - ey);
    if (distToPlayer < blastRadius && !state.player.stats.fireImmune) {
      damagePlayer(state, 3);
    }
  } else {
    // Drop coin or energy from crate
    if (Math.random() < 0.7) {
      spawnDrop(state, obs.x + obs.width / 2, obs.y + obs.height / 2, 'coin', 1);
    }
    if (Math.random() < 0.4) {
      spawnDrop(state, obs.x + obs.width / 2, obs.y + obs.height / 2, 'energy', 10);
    }
  }

  // Remove obstacle
  state.currentRoom.obstacles = state.currentRoom.obstacles.filter((o) => o !== obs);
}

function spawnDrop(
  state: GameEngineState,
  x: number,
  y: number,
  type: DropItem['type'],
  amount: number = 1,
  weapon?: Weapon
) {
  state.drops.push({
    id: `drop_${Date.now()}_${Math.random()}`,
    x,
    y,
    vx: (Math.random() - 0.5) * 80,
    vy: (Math.random() - 0.5) * 80,
    type,
    amount,
    weapon,
    life: 0,
  });
}

function updateDrops(state: GameEngineState, dt: number) {
  const { player } = state;

  state.drops.forEach((drop) => {
    drop.life += dt;
    drop.x += drop.vx * dt;
    drop.y += drop.vy * dt;
    drop.vx *= 0.92;
    drop.vy *= 0.92;

    // Magnet towards player if close
    const dist = Math.hypot(player.x - drop.x, player.y - drop.y);
    if (dist < 160 && drop.type !== 'weapon') {
      const ang = Math.atan2(player.y - drop.y, player.x - drop.x);
      drop.vx += Math.cos(ang) * 450 * dt;
      drop.vy += Math.sin(ang) * 450 * dt;
    }

    // Pickup collision
    if (dist < player.radius + 14) {
      if (drop.type === 'coin') {
        state.coins += drop.amount || 1;
        sound.playCoin();
        createFloatingText(state, player.x, player.y - 18, `+${drop.amount} Gold`, '#fbbf24');
        drop.life = 999;
      } else if (drop.type === 'energy') {
        player.stats.energy = Math.min(player.stats.maxEnergy, player.stats.energy + (drop.amount || 10));
        sound.playCoin();
        createFloatingText(state, player.x, player.y - 18, `+${drop.amount} Energy`, '#38bdf8');
        drop.life = 999;
      } else if (drop.type === 'hp_potion') {
        const healAmt = player.stats.potionBonus ? (drop.amount || 2) * 2 : drop.amount || 2;
        player.stats.hp = Math.min(player.stats.maxHp, player.stats.hp + healAmt);
        sound.playCoin();
        createFloatingText(state, player.x, player.y - 18, `+${healAmt} HP`, '#22c55e');
        drop.life = 999;
      }
    }
  });

  state.drops = state.drops.filter((d) => d.life < 45);
}

function updateParticles(state: GameEngineState, dt: number) {
  state.particles.forEach((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.alpha -= p.decay * dt;
  });
  state.particles = state.particles.filter((p) => p.alpha > 0);

  state.floatingTexts.forEach((ft) => {
    ft.y += ft.vy * dt;
    ft.alpha -= 0.8 * dt;
  });
  state.floatingTexts = state.floatingTexts.filter((ft) => ft.alpha > 0);
}

export function createParticle(
  state: GameEngineState,
  x: number,
  y: number,
  color: string,
  radius: number,
  decay: number,
  shape: Particle['shape'] = 'circle'
) {
  const maxLimit = state.effectsQuality === 'minimal' ? 25 : 70;
  if (state.particles.length >= maxLimit) return;

  state.particles.push({
    id: `p_${Date.now()}_${Math.random()}`,
    x,
    y,
    vx: (Math.random() - 0.5) * 80,
    vy: (Math.random() - 0.5) * 80,
    radius: state.effectsQuality === 'minimal' ? Math.max(1.5, radius * 0.8) : radius,
    color,
    alpha: 1.0,
    decay: state.effectsQuality === 'minimal' ? decay * 1.5 : decay,
    shape,
  });
}

export function createRadialParticles(
  state: GameEngineState,
  x: number,
  y: number,
  color: string,
  count: number = 8
) {
  const actualCount = state.effectsQuality === 'minimal' ? Math.max(2, Math.floor(count * 0.4)) : count;
  const maxLimit = state.effectsQuality === 'minimal' ? 30 : 80;
  if (state.particles.length >= maxLimit) return;

  for (let i = 0; i < actualCount; i++) {
    const ang = (i / actualCount) * Math.PI * 2;
    const spd = 60 + Math.random() * 80;
    state.particles.push({
      id: `rp_${Date.now()}_${i}`,
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      radius: 2 + Math.random() * 2,
      color,
      alpha: 1.0,
      decay: state.effectsQuality === 'minimal' ? 2.5 : 1.8,
      shape: 'spark',
    });
  }
}

export function createFloatingText(
  state: GameEngineState,
  x: number,
  y: number,
  text: string,
  color: string,
  isCrit?: boolean
) {
  state.floatingTexts.push({
    id: `ft_${Date.now()}_${Math.random()}`,
    x,
    y,
    text,
    color,
    alpha: 1.0,
    vy: -45,
    life: 0,
    isCrit,
  });
}

function resolveCircleBoxCollisions(
  cx: number,
  cy: number,
  tx: number,
  ty: number,
  radius: number,
  obstacles: Obstacle[],
  isLocked: boolean,
  currentRoom?: Room
): Vector2D {
  let px = tx;
  let py = ty;

  obstacles.forEach((obs) => {
    // If room is locked, perimeter doors act as solid walls
    const nearestX = Math.max(obs.x, Math.min(px, obs.x + obs.width));
    const nearestY = Math.max(obs.y, Math.min(py, obs.y + obs.height));

    const dx = px - nearestX;
    const dy = py - nearestY;
    const distSq = dx * dx + dy * dy;

    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      if (dist === 0) {
        px += radius;
      } else {
        const overlap = radius - dist;
        px += (dx / dist) * overlap;
        py += (dy / dist) * overlap;
      }
    }
  });

  // Strict room perimeter boundary enforcement when locked
  if (currentRoom && isLocked) {
    px = Math.max(currentRoom.worldX + 38 + radius, Math.min(px, currentRoom.worldX + currentRoom.width - 38 - radius));
    py = Math.max(currentRoom.worldY + 38 + radius, Math.min(py, currentRoom.worldY + currentRoom.height - 38 - radius));
  }

  return { x: px, y: py };
}

function distToSegment(p1: Vector2D, p2: Vector2D, p: Vector2D): number {
  const l2 = (p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2;
  if (l2 === 0) return Math.hypot(p.x - p1.x, p.y - p1.y);
  let t = ((p.x - p1.x) * (p2.x - p1.x) + (p.y - p1.y) * (p2.y - p1.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (p1.x + t * (p2.x - p1.x)), p.y - (p1.y + t * (p2.y - p1.y)));
}
