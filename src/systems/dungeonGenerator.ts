import { DungeonLevel, Room, Obstacle, RoomType, Weapon, Corridor } from '../types/game';
import { getRandomWeapon } from '../data/weapons';
import { getBossForStageAndFloor } from '../data/enemies';
import { getRandomGuardian } from '../data/guardians';

const ROOM_WIDTH = 750;
const ROOM_HEIGHT = 550;
const WALL_THICKNESS = 36;
const DOOR_WIDTH = 120;
const CORRIDOR_LENGTH = 160;

export function generateDungeonLevel(stage: number, floor: number): DungeonLevel {
  const isLeadingBossFloor = floor === 3; // Floor 3 has the strongest leading boss of the level
  const gridWidth = 4;
  const gridHeight = 4;
  const grid: (Room | null)[][] = Array.from({ length: gridHeight }, () =>
    Array.from({ length: gridWidth }, () => null)
  );

  // 5 Unique Thematic Biomes for the 5 Levels
  const biomes: Record<number, 'ancient_ruins' | 'magma_forge' | 'glacial_citadel' | 'cyber_void' | 'celestial_apex'> = {
    1: 'ancient_ruins',
    2: 'magma_forge',
    3: 'glacial_citadel',
    4: 'cyber_void',
    5: 'celestial_apex',
  };
  const biome = biomes[stage] || 'ancient_ruins';

  // Get the designated boss for this level & stage (floor)
  const chosenBoss = getBossForStageAndFloor(stage, floor);
  const bossName = chosenBoss.name;

  // Room layout creation using Random Walk / Spanning Tree
  const rooms: Room[] = [];
  const startX = 1 + Math.floor(Math.random() * 2);
  const startY = 1 + Math.floor(Math.random() * 2);

  const roomCoords: { x: number; y: number }[] = [{ x: startX, y: startY }];
  const targetRoomCount = 5 + Math.min(stage, 4) + (floor >= 2 ? 1 : 0) + (floor === 3 ? 1 : 0);

  const directions = [
    { dx: 0, dy: -1 }, // top
    { dx: 0, dy: 1 },  // bottom
    { dx: -1, dy: 0 }, // left
    { dx: 1, dy: 0 },  // right
  ];

  while (roomCoords.length < targetRoomCount) {
    const current = roomCoords[Math.floor(Math.random() * roomCoords.length)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    const nx = current.x + dir.dx;
    const ny = current.y + dir.dy;

    if (nx >= 0 && nx < gridWidth && ny >= 0 && ny < gridHeight) {
      if (!roomCoords.some((r) => r.x === nx && r.y === ny)) {
        roomCoords.push({ x: nx, y: ny });
      }
    }
  }

  // Assign Room Types
  const startCoord = roomCoords[0];
  let maxDist = -1;
  let endCoordIdx = roomCoords.length - 1;

  roomCoords.forEach((coord, idx) => {
    if (idx === 0) return;
    const dist = Math.abs(coord.x - startCoord.x) + Math.abs(coord.y - startCoord.y);
    if (dist > maxDist) {
      maxDist = dist;
      endCoordIdx = idx;
    }
  });

  // Assign types to coordinates - Every stage has its boss room at the end!
  const typeAssignments: { [key: number]: RoomType } = {};
  typeAssignments[0] = 'start';
  typeAssignments[endCoordIdx] = 'boss';

  const otherIndices = roomCoords
    .map((_, i) => i)
    .filter((i) => i !== 0 && i !== endCoordIdx);

  // Shuffle other indices
  const shuffledOthers = [...otherIndices].sort(() => 0.5 - Math.random());
  let poolIdx = 0;

  // RNG Spawn Chances: Chests, Guardians, Shops, and Upgrades are randomized per stage!
  // Chest Room: 65% spawn chance
  if (Math.random() < 0.65 && poolIdx < shuffledOthers.length) {
    typeAssignments[shuffledOthers[poolIdx]] = 'chest';
    poolIdx++;
  }
  // Shop Room: 60% spawn chance
  if (Math.random() < 0.60 && poolIdx < shuffledOthers.length) {
    typeAssignments[shuffledOthers[poolIdx]] = 'shop';
    poolIdx++;
  }
  // Guardian Sanctuary: 55% spawn chance
  if (Math.random() < 0.55 && poolIdx < shuffledOthers.length) {
    typeAssignments[shuffledOthers[poolIdx]] = 'guardian';
    poolIdx++;
  }
  // Upgrade Forge / Wishing Spring: 50% spawn chance
  if (Math.random() < 0.50 && poolIdx < shuffledOthers.length) {
    typeAssignments[shuffledOthers[poolIdx]] = 'upgrade';
    poolIdx++;
  }
  // Elite Combat Room: 25% spawn chance for unassigned slots
  while (poolIdx < shuffledOthers.length) {
    if (Math.random() < 0.25) {
      typeAssignments[shuffledOthers[poolIdx]] = 'elite';
    } else {
      typeAssignments[shuffledOthers[poolIdx]] = 'combat';
    }
    poolIdx++;
  }

  // Create room objects
  roomCoords.forEach((coord, idx) => {
    const type = typeAssignments[idx] || 'combat';
    const worldX = coord.x * (ROOM_WIDTH + CORRIDOR_LENGTH);
    const worldY = coord.y * (ROOM_HEIGHT + CORRIDOR_LENGTH);

    const room: Room = {
      id: `room_${coord.x}_${coord.y}`,
      gridX: coord.x,
      gridY: coord.y,
      worldX,
      worldY,
      width: ROOM_WIDTH,
      height: ROOM_HEIGHT,
      type,
      cleared: type === 'start' || type === 'chest' || type === 'shop' || type === 'statue' || type === 'guardian' || type === 'upgrade',
      visited: idx === 0,
      doors: {},
      obstacles: [],
      enemiesSpawned: false,
    };

    grid[coord.y][coord.x] = room;
    rooms.push(room);
  });

  // Connect doors between adjacent rooms in grid & create permanent corridor pathways
  const corridors: Corridor[] = [];

  rooms.forEach((room) => {
    const { gridX, gridY, worldX, worldY, width, height } = room;
    if (gridY > 0 && grid[gridY - 1][gridX]) {
      room.doors.top = true;
    }
    if (gridY < gridHeight - 1 && grid[gridY + 1][gridX]) {
      room.doors.bottom = true;
      corridors.push({
        id: `corr_${gridX}_${gridY}_to_${gridX}_${gridY + 1}`,
        fromRoomId: room.id,
        toRoomId: `room_${gridX}_${gridY + 1}`,
        x: worldX + (width - DOOR_WIDTH) / 2,
        y: worldY + height - WALL_THICKNESS,
        width: DOOR_WIDTH,
        height: CORRIDOR_LENGTH + WALL_THICKNESS * 2,
        direction: 'vertical',
      });
    }
    if (gridX > 0 && grid[gridY][gridX - 1]) {
      room.doors.left = true;
    }
    if (gridX < gridWidth - 1 && grid[gridY][gridX + 1]) {
      room.doors.right = true;
      corridors.push({
        id: `corr_${gridX}_${gridY}_to_${gridX + 1}_${gridY}`,
        fromRoomId: room.id,
        toRoomId: `room_${gridX + 1}_${gridY}`,
        x: worldX + width - WALL_THICKNESS,
        y: worldY + (height - DOOR_WIDTH) / 2,
        width: CORRIDOR_LENGTH + WALL_THICKNESS * 2,
        height: DOOR_WIDTH,
        direction: 'horizontal',
      });
    }
  });

  // Generate Obstacles, Crates, Barrels, Statues, Chests, and Shop Items per room
  rooms.forEach((room) => {
    generateRoomContent(room, stage, floor, biome);
  });

  return {
    stage,
    floor,
    rooms,
    corridors,
    gridWidth,
    gridHeight,
    biome,
    bossName,
    isLeadingBossFloor,
  };
}

function generateRoomContent(room: Room, stage: number, floor: number, biome: string) {
  const { worldX, worldY, width, height, type, doors } = room;
  const obstacles: Obstacle[] = [];

  // Generate Perimeter Walls with Door Openings
  // TOP WALL
  if (doors.top) {
    const leftW = (width - DOOR_WIDTH) / 2;
    obstacles.push({ id: `${room.id}_wall_t1`, x: worldX, y: worldY, width: leftW, height: WALL_THICKNESS, type: 'wall' });
    obstacles.push({ id: `${room.id}_wall_t2`, x: worldX + leftW + DOOR_WIDTH, y: worldY, width: leftW, height: WALL_THICKNESS, type: 'wall' });
  } else {
    obstacles.push({ id: `${room.id}_wall_t`, x: worldX, y: worldY, width, height: WALL_THICKNESS, type: 'wall' });
  }

  // BOTTOM WALL
  if (doors.bottom) {
    const leftW = (width - DOOR_WIDTH) / 2;
    obstacles.push({ id: `${room.id}_wall_b1`, x: worldX, y: worldY + height - WALL_THICKNESS, width: leftW, height: WALL_THICKNESS, type: 'wall' });
    obstacles.push({ id: `${room.id}_wall_b2`, x: worldX + leftW + DOOR_WIDTH, y: worldY + height - WALL_THICKNESS, width: leftW, height: WALL_THICKNESS, type: 'wall' });
    // Corridor boundary walls going downwards
    obstacles.push({ id: `${room.id}_corr_b_l`, x: worldX + leftW, y: worldY + height, width: WALL_THICKNESS, height: CORRIDOR_LENGTH, type: 'wall' });
    obstacles.push({ id: `${room.id}_corr_b_r`, x: worldX + leftW + DOOR_WIDTH - WALL_THICKNESS, y: worldY + height, width: WALL_THICKNESS, height: CORRIDOR_LENGTH, type: 'wall' });
  } else {
    obstacles.push({ id: `${room.id}_wall_b`, x: worldX, y: worldY + height - WALL_THICKNESS, width, height: WALL_THICKNESS, type: 'wall' });
  }

  // LEFT WALL
  if (doors.left) {
    const topH = (height - DOOR_WIDTH) / 2;
    obstacles.push({ id: `${room.id}_wall_l1`, x: worldX, y: worldY + WALL_THICKNESS, width: WALL_THICKNESS, height: topH - WALL_THICKNESS, type: 'wall' });
    obstacles.push({ id: `${room.id}_wall_l2`, x: worldX, y: worldY + topH + DOOR_WIDTH, width: WALL_THICKNESS, height: topH - WALL_THICKNESS, type: 'wall' });
  } else {
    obstacles.push({ id: `${room.id}_wall_l`, x: worldX, y: worldY + WALL_THICKNESS, width: WALL_THICKNESS, height: height - 2 * WALL_THICKNESS, type: 'wall' });
  }

  // RIGHT WALL
  if (doors.right) {
    const topH = (height - DOOR_WIDTH) / 2;
    obstacles.push({ id: `${room.id}_wall_r1`, x: worldX + width - WALL_THICKNESS, y: worldY + WALL_THICKNESS, width: WALL_THICKNESS, height: topH - WALL_THICKNESS, type: 'wall' });
    obstacles.push({ id: `${room.id}_wall_r2`, x: worldX + width - WALL_THICKNESS, y: worldY + topH + DOOR_WIDTH, width: WALL_THICKNESS, height: topH - WALL_THICKNESS, type: 'wall' });
    // Corridor boundary walls going rightwards
    obstacles.push({ id: `${room.id}_corr_r_t`, x: worldX + width, y: worldY + topH, width: CORRIDOR_LENGTH, height: WALL_THICKNESS, type: 'wall' });
    obstacles.push({ id: `${room.id}_corr_r_b`, x: worldX + width, y: worldY + topH + DOOR_WIDTH - WALL_THICKNESS, width: CORRIDOR_LENGTH, height: WALL_THICKNESS, type: 'wall' });
  } else {
    obstacles.push({ id: `${room.id}_wall_r`, x: worldX + width - WALL_THICKNESS, y: worldY + WALL_THICKNESS, width: WALL_THICKNESS, height: height - 2 * WALL_THICKNESS, type: 'wall' });
  }

  // Interior Decorations & Functional Objects based on Room Type
  const cx = worldX + width / 2;
  const cy = worldY + height / 2;

  if (type === 'combat') {
    // Add pillars / covers / destructible wooden crates / explosive barrels
    const layoutType = Math.floor(Math.random() * 4);
    if (layoutType === 0) {
      // 4 symmetric corner pillars
      const offsets = [
        { ox: -160, oy: -100 },
        { ox: 160, oy: -100 },
        { ox: -160, oy: 100 },
        { ox: 160, oy: 100 },
      ];
      offsets.forEach((o, i) => {
        obstacles.push({
          id: `${room.id}_pillar_${i}`,
          x: cx + o.ox - 24,
          y: cy + o.oy - 24,
          width: 48,
          height: 48,
          type: 'wall',
        });
      });
    } else if (layoutType === 1) {
      // Center cross barricade with destructible crates
      obstacles.push({
        id: `${room.id}_crate_c1`,
        x: cx - 40,
        y: cy - 40,
        width: 36,
        height: 36,
        type: 'crate',
        hp: 12,
        maxHp: 12,
        isDestructible: true,
      });
      obstacles.push({
        id: `${room.id}_crate_c2`,
        x: cx + 4,
        y: cy - 40,
        width: 36,
        height: 36,
        type: 'crate',
        hp: 12,
        maxHp: 12,
        isDestructible: true,
      });
      obstacles.push({
        id: `${room.id}_crate_c3`,
        x: cx - 40,
        y: cy + 4,
        width: 36,
        height: 36,
        type: 'crate',
        hp: 12,
        maxHp: 12,
        isDestructible: true,
      });
      obstacles.push({
        id: `${room.id}_crate_c4`,
        x: cx + 4,
        y: cy + 4,
        width: 36,
        height: 36,
        type: 'barrel_explosive',
        hp: 8,
        maxHp: 8,
        isDestructible: true,
      });
    }

    // Add scatter crates and explosive barrels in corners
    const numCrates = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < numCrates; i++) {
      const angle = (i / numCrates) * Math.PI * 2;
      const dist = 180 + Math.random() * 80;
      const isExplosive = Math.random() < 0.25;
      obstacles.push({
        id: `${room.id}_scrate_${i}`,
        x: cx + Math.cos(angle) * dist - 18,
        y: cy + Math.sin(angle) * dist - 18,
        width: 34,
        height: 34,
        type: isExplosive ? 'barrel_explosive' : 'crate',
        hp: isExplosive ? 6 : 10,
        maxHp: isExplosive ? 6 : 10,
        isDestructible: true,
      });
    }
  } else if (type === 'chest') {
    // High tier treasure chest in center + bonus weapon pedestals
    const chestWeaponRarity = stage === 1 ? 'uncommon' : stage === 2 ? 'rare' : 'epic';
    const rewardWeapon = getRandomWeapon(chestWeaponRarity);
    room.chestReward = {
      weapon: rewardWeapon,
      gold: 25 + stage * 15,
      energy: 50 + stage * 25,
      opened: false,
    };
    obstacles.push({
      id: `${room.id}_chest`,
      x: cx - 24,
      y: cy - 20,
      width: 48,
      height: 40,
      type: 'chest',
      opened: false,
    });

    // Decorative treasure pillars
    obstacles.push({
      id: `${room.id}_tp_1`,
      x: cx - 120,
      y: cy - 20,
      width: 36,
      height: 36,
      type: 'wall',
    });
    obstacles.push({
      id: `${room.id}_tp_2`,
      x: cx + 84,
      y: cy - 20,
      width: 36,
      height: 36,
      type: 'wall',
    });
  } else if (type === 'shop') {
    // 3 Shop items: 1-2 weapons, 1-2 potions
    const shopRarity = stage === 1 ? 'uncommon' : stage === 2 ? 'rare' : 'epic';
    const w1 = getRandomWeapon(shopRarity);
    const w2 = Math.random() < 0.6 ? getRandomWeapon(shopRarity) : undefined;

    room.shopItems = [
      {
        weapon: w1,
        cost: 20 + stage * 10,
        bought: false,
        x: cx - 120,
        y: cy + 10,
      },
      {
        weapon: w2,
        potionType: w2 ? undefined : 'hp',
        cost: w2 ? 25 + stage * 12 : 12,
        bought: false,
        x: cx,
        y: cy + 10,
      },
      {
        potionType: 'energy',
        cost: 10,
        bought: false,
        x: cx + 120,
        y: cy + 10,
      },
    ];

    room.shopItems.forEach((item, idx) => {
      obstacles.push({
        id: `${room.id}_shop_pedestal_${idx}`,
        x: item.x - 22,
        y: item.y - 22,
        width: 44,
        height: 44,
        type: 'shop_item',
        data: item,
      });
    });
  } else if (type === 'statue' || type === 'guardian') {
    // Ancient Guardian Sanctuary
    const guardian = getRandomGuardian();
    room.guardianBlessing = {
      id: guardian.id,
      name: guardian.name,
      title: guardian.title,
      description: guardian.description,
      shortBuff: guardian.shortBuff,
      cost: guardian.cost,
      color: guardian.color,
      accentColor: guardian.accentColor,
      prayed: false,
    };
    // Legacy compatibility for statueBlessing
    room.statueBlessing = {
      name: guardian.name,
      cost: guardian.cost,
      type: guardian.id,
      prayed: false,
    };

    obstacles.push({
      id: `${room.id}_guardian`,
      x: cx - 26,
      y: cy - 36,
      width: 52,
      height: 72,
      type: 'guardian',
      data: room.guardianBlessing,
    });
  } else if (type === 'upgrade') {
    // Upgrade Forge Room: Blacksmith Anvil & Magic Wishing Spring
    room.upgradeForge = {
      cost: 20 + stage * 10,
      upgraded: false,
      level: 1,
    };
    room.magicSpring = {
      cost: 15,
      used: false,
    };

    // Blacksmith Anvil
    obstacles.push({
      id: `${room.id}_anvil`,
      x: cx - 90,
      y: cy - 24,
      width: 54,
      height: 48,
      type: 'upgrade_anvil',
      data: room.upgradeForge,
    });

    // Magic Wishing Spring
    obstacles.push({
      id: `${room.id}_spring`,
      x: cx + 45,
      y: cy - 24,
      width: 54,
      height: 48,
      type: 'magic_spring',
      data: room.magicSpring,
    });
  } else if (type === 'portal') {
    // Portal that opens when room is cleared
    obstacles.push({
      id: `${room.id}_portal`,
      x: cx - 30,
      y: cy - 30,
      width: 60,
      height: 60,
      type: 'portal',
    });
  } else if (type === 'boss') {
    // Boss room has portal spawned after boss dies
  }

  room.obstacles = obstacles;
}
