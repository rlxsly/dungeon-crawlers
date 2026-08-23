import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Hero,
  Pet,
  Weapon,
  GameSaveData,
  Vector2D,
  Perk,
} from './types/game';
import { HEROES, PETS } from './data/heroes';
import { WEAPONS, getWeaponById } from './data/weapons';
import { getRandomPerks } from './data/perks';
import { GUARDIAN_MAP, GuardianType } from './data/guardians';
import { generateDungeonLevel } from './systems/dungeonGenerator';
import {
  GameEngineState,
  createInitialGameState,
  updateGameState,
  activateHeroSkill,
  activateHeroSkill2,
  switchWeapon,
  pickupWeapon,
  upgradeActiveWeapon,
  drinkMagicSpring,
  equipGuardianBlessing,
  createFloatingText,
  createRadialParticles,
} from './systems/gameEngine';
import { sound } from './utils/audio';
import { LobbyView } from './components/LobbyView';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { PerkSelectionModal } from './components/PerkSelectionModal';
import { GameOverModal } from './components/GameOverModal';
import { VictoryModal } from './components/VictoryModal';
import { SettingsModal } from './components/SettingsModal';
import { StatueModal } from './components/StatueModal';
import { WeaponsIndexModal } from './components/WeaponsIndexModal';
import { GuideModal } from './components/GuideModal';
import { StatsModal } from './components/StatsModal';
import { TouchControls } from './components/TouchControls';
import { LoadingScreen } from './components/LoadingScreen';

const STORAGE_KEY = 'soul_knight_roguelike_save_v1';

const DEFAULT_SAVE: GameSaveData = {
  gems: 150,
  highScore: 0,
  dungeonsCleared: 0,
  unlockedHeroes: ['knight', 'rogue'],
  unlockedPets: ['pet_cat', 'pet_dog'],
  selectedHeroId: 'knight',
  selectedPetId: 'pet_cat',
  heroUpgrades: {},
  craftedWeapons: ['bad_pistol', 'rusty_sword'],
};

export default function App() {
  // Load or initialize save data
  const [saveData, setSaveData] = useState<GameSaveData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SAVE, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_SAVE;
  });

  const saveSaveData = (data: GameSaveData) => {
    setSaveData(data);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  };

  // Game Engine & Screen State (starts on LoadingScreen)
  const [screen, setScreen] = useState<'loading' | 'lobby' | 'game' | 'game_over' | 'victory'>('loading');
  const [isPaused, setIsPaused] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWeaponsIndexOpen, setIsWeaponsIndexOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [availablePerks, setAvailablePerks] = useState<Perk[] | null>(null);
  const [useAutoAim, setUseAutoAim] = useState(true);
  const [statueModalData, setStatueModalData] = useState<{ name: string; cost: number; type: string } | null>(null);
  const [effectsQuality, setEffectsQuality] = useState<'minimal' | 'high'>(() => {
    return (localStorage.getItem('effects_quality') as 'minimal' | 'high') || 'high';
  });

  // Engine State Container
  const engineStateRef = useRef<GameEngineState | null>(null);
  const [, setRenderTrigger] = useState(0);

  // Input states
  const keysPressedRef = useRef<{ [key: string]: boolean }>({});
  const touchMoveVecRef = useRef<Vector2D>({ x: 0, y: 0 });
  const aimPosRef = useRef<Vector2D>({ x: 0, y: 0 });
  const isMouseDownRef = useRef<boolean>(false);
  const isTouchFiringRef = useRef<boolean>(false);

  const handleToggleEffectsQuality = (q: 'minimal' | 'high') => {
    setEffectsQuality(q);
    localStorage.setItem('effects_quality', q);
    if (engineStateRef.current) {
      engineStateRef.current.effectsQuality = q;
    }
  };

  const handleResetAllData = () => {
    localStorage.clear();
    setSaveData(DEFAULT_SAVE);
    setEffectsQuality('high');
    setIsSettingsOpen(false);
    setIsPaused(false);
    setIsWeaponsIndexOpen(false);
    setIsGuideOpen(false);
    setIsStatsOpen(false);
    setScreen('lobby');
  };

  // --- START DUNGEON RUN ---
  const handleStartDungeon = (hero: Hero, pet: Pet, startingWeapon: Weapon) => {
    // Apply Hero Upgrades to base stats
    const upgrades = saveData.heroUpgrades[hero.id] || { hpLevel: 0, shieldLevel: 0, energyLevel: 0 };
    const customizedHero = {
      ...hero,
      maxHp: hero.maxHp + upgrades.hpLevel,
      maxShield: hero.maxShield + upgrades.shieldLevel,
      maxEnergy: hero.maxEnergy + upgrades.energyLevel * 20,
      skinId: hero.skinId || saveData.selectedSkins?.[hero.id],
    };

    const initialDungeon = generateDungeonLevel(1, 1);

    const state = createInitialGameState(customizedHero, pet, startingWeapon, 1, 1, initialDungeon);
    state.effectsQuality = effectsQuality;
    state.hasRevive = true; // 1 Revive provided per level!
    engineStateRef.current = state;

    setScreen('game');
    setIsPaused(false);
    setAvailablePerks(null);
    setStatueModalData(null);
    setIsWeaponsIndexOpen(false);
    setIsGuideOpen(false);
    setIsStatsOpen(false);

    sound.playMusic('dungeon_level1');
  };

  // --- RETURN TO LOBBY ---
  const handleReturnToLobby = () => {
    if (engineStateRef.current) {
      const { score, gemsEarned } = engineStateRef.current;
      const newHighScore = Math.max(saveData.highScore, score);
      saveSaveData({
        ...saveData,
        gems: saveData.gems + gemsEarned,
        highScore: newHighScore,
      });
    }
    setScreen('lobby');
    setIsPaused(false);
    setAvailablePerks(null);
    setStatueModalData(null);
    setIsWeaponsIndexOpen(false);
    setIsGuideOpen(false);
    setIsStatsOpen(false);
    sound.playMusic('lobby');
  };

  // --- RETRY RUN ---
  const handleRetryRun = () => {
    if (!engineStateRef.current) {
      handleReturnToLobby();
      return;
    }
    const { player, primaryWeapon } = engineStateRef.current;
    handleStartDungeon(player.hero, player.pet, primaryWeapon);
  };

  // --- INTERACTION LOGIC (Next Floor, Chest, Pedestals, Guardians, Anvil, Magic Spring, Weapon Drops) ---
  const handleInteract = useCallback(() => {
    const state = engineStateRef.current;
    if (!state || screen !== 'game' || isPaused) return;

    const { player, currentRoom } = state;

    // 1. Check interaction with Dropped Weapons on the floor
    let pickedUpWeapon = false;
    state.drops.forEach((drop) => {
      if (pickedUpWeapon || drop.type !== 'weapon' || !drop.weapon) return;
      const dist = Math.hypot(player.x - drop.x, player.y - drop.y);
      if (dist < 70) {
        pickedUpWeapon = true;
        const weaponToEquip = drop.weapon;
        drop.life = 999; // Remove drop
        pickupWeapon(state, weaponToEquip);
        createFloatingText(state, player.x, player.y - 28, `Equipped ${weaponToEquip.name}!`, weaponToEquip.color);
      }
    });

    if (pickedUpWeapon) return;

    // 2. Check interaction with Room Obstacles / Chest / Portal / Pedestals / Guardian / Anvil / Spring
    currentRoom.obstacles.forEach((obs) => {
      const dist = Math.hypot(player.x - (obs.x + obs.width / 2), player.y - (obs.y + obs.height / 2));
      if (dist < 85) {
        if (obs.type === 'chest' && !obs.opened && currentRoom.chestReward) {
          obs.opened = true;
          currentRoom.chestReward.opened = true;
          sound.playChestOpen();

          const { weapon, gold, energy } = currentRoom.chestReward;
          state.coins += gold;
          player.stats.energy = Math.min(player.stats.maxEnergy, player.stats.energy + energy);
          createFloatingText(state, obs.x + obs.width / 2, obs.y, `+${gold} Gold`, '#fbbf24');

          if (weapon) {
            pickupWeapon(state, weapon);
            createFloatingText(state, player.x, player.y - 28, `Found ${weapon.name}!`, weapon.color);
          }
        } else if (obs.type === 'shop_item' && obs.data && !obs.data.bought) {
          const item = obs.data;
          if (state.coins >= item.cost) {
            state.coins -= item.cost;
            item.bought = true;
            sound.playCoin();

            if (item.weapon) {
              pickupWeapon(state, item.weapon);
              createFloatingText(state, player.x, player.y - 28, `Bought ${item.weapon.name}!`, item.weapon.color);
            } else if (item.potionType === 'hp') {
              const heal = player.stats.potionBonus ? 4 : 2;
              player.stats.hp = Math.min(player.stats.maxHp, player.stats.hp + heal);
              createFloatingText(state, player.x, player.y - 28, `+${heal} HP!`, '#22c55e');
            } else if (item.potionType === 'energy') {
              const restore = player.stats.potionBonus ? 100 : 50;
              player.stats.energy = Math.min(player.stats.maxEnergy, player.stats.energy + restore);
              createFloatingText(state, player.x, player.y - 28, `+${restore} Energy!`, '#38bdf8');
            }
          } else {
            sound.playShoot('pistol');
            createFloatingText(state, player.x, player.y - 20, 'NOT ENOUGH GOLD', '#ef4444');
          }
        } else if (obs.type === 'upgrade_anvil') {
          const forgeData = obs.data || currentRoom.upgradeForge || { cost: 25, upgraded: false };
          if (forgeData.upgraded) {
            createFloatingText(state, player.x, player.y - 20, 'FORGE EXHAUSTED', '#94a3b8');
          } else if (state.coins >= forgeData.cost) {
            state.coins -= forgeData.cost;
            forgeData.upgraded = true;
            upgradeActiveWeapon(state);
          } else {
            sound.playShoot('pistol');
            createFloatingText(state, player.x, player.y - 20, `NEED ${forgeData.cost} GOLD`, '#ef4444');
          }
        } else if (obs.type === 'magic_spring') {
          const springData = obs.data || currentRoom.magicSpring || { cost: 15, used: false };
          if (springData.used) {
            createFloatingText(state, player.x, player.y - 20, 'SPRING DRIED UP', '#94a3b8');
          } else if (state.coins >= springData.cost) {
            state.coins -= springData.cost;
            springData.used = true;
            drinkMagicSpring(state);
          } else {
            sound.playShoot('pistol');
            createFloatingText(state, player.x, player.y - 20, `NEED ${springData.cost} GOLD`, '#ef4444');
          }
        } else if (obs.type === 'statue' && currentRoom.statueBlessing && !currentRoom.statueBlessing.prayed) {
          setStatueModalData({
            name: currentRoom.statueBlessing.name,
            cost: currentRoom.statueBlessing.cost,
            type: currentRoom.statueBlessing.type,
          });
        } else if (obs.type === 'portal') {
          advanceToNextFloor();
        }
      }
    });
  }, [screen, isPaused]);

  // --- GUARDIAN COMMUNION & BLESSING (EQUIP 1 MAX) ---
  const handleStatuePray = () => {
    const state = engineStateRef.current;
    if (!state || !statueModalData) return;

    if (state.coins >= statueModalData.cost) {
      state.coins -= statueModalData.cost;
      sound.playLevelClear();

      const guardian = GUARDIAN_MAP.get(statueModalData.type as GuardianType);
      if (guardian) {
        equipGuardianBlessing(state, guardian);
      }

      if (state.currentRoom.statueBlessing) {
        state.currentRoom.statueBlessing.prayed = true;
      }

      setStatueModalData(null);
    }
  };

  // --- ADVANCE FLOOR & PERK MODAL ---
  const advanceToNextFloor = () => {
    const state = engineStateRef.current;
    if (!state) return;

    sound.playLevelClear();
    const currentStage = state.dungeon.stage; // Level (1 to 5)
    const currentFloor = state.dungeon.floor; // Stage (1 to 3)

    if (currentStage === 5 && currentFloor === 3) {
      // COMPLETE VICTORY OVER FINAL APEX BOSS AT LEVEL 5 STAGE 3!
      state.isVictory = true;
      setScreen('victory');
      const newScore = state.score + 5000;
      saveSaveData({
        ...saveData,
        gems: saveData.gems + state.gemsEarned + 500,
        highScore: Math.max(saveData.highScore, newScore),
        dungeonsCleared: saveData.dungeonsCleared + 1,
      });
      return;
    }

    // Open 3 Perk Selection Cards
    const perks = getRandomPerks(3, state.activeBuffs);
    setAvailablePerks(perks);
  };

  const handleSelectPerk = (perk: Perk) => {
    const state = engineStateRef.current;
    if (!state) return;

    perk.effect(state.player.stats);
    state.activeBuffs.push(perk.id);
    createFloatingText(state, state.player.x, state.player.y - 30, `${perk.name}!`, '#fbbf24', true);
    setAvailablePerks(null);

    // Progression: 3 stages per level, 5 levels total
    let nextStage = state.dungeon.stage;
    let nextFloor = state.dungeon.floor + 1;
    let enteredNewLevel = false;

    if (nextFloor > 3) {
      nextStage += 1;
      nextFloor = 1;
      enteredNewLevel = true;
    }

    // Recharge 1 Free Revive per Level
    if (enteredNewLevel) {
      state.hasRevive = true;
    }

    const nextDungeon = generateDungeonLevel(nextStage, nextFloor);
    state.dungeon = nextDungeon;
    const startRoom = nextDungeon.rooms.find((r) => r.type === 'start') || nextDungeon.rooms[0];
    state.currentRoom = startRoom;
    state.player.x = startRoom.worldX + startRoom.width / 2;
    state.player.y = startRoom.worldY + startRoom.height / 2;
    state.player.vx = 0;
    state.player.vy = 0;
    state.enemies = [];
    state.bullets = [];
    state.slashes = [];
    state.drops = [];
    state.isRoomLocked = false;
    state.portalTriggered = false;

    if (enteredNewLevel) {
      createFloatingText(
        state,
        state.player.x,
        state.player.y - 45,
        `✨ LEVEL ${nextStage} REVIVE READY! ✨`,
        '#ffd700',
        true
      );
    }

    // Play each level's unique thematic audio
    const levelTracks: Record<number, 'dungeon_level1' | 'dungeon_level2' | 'dungeon_level3' | 'dungeon_level4' | 'dungeon_level5'> = {
      1: 'dungeon_level1',
      2: 'dungeon_level2',
      3: 'dungeon_level3',
      4: 'dungeon_level4',
      5: 'dungeon_level5',
    };
    const track = levelTracks[nextStage] || 'dungeon_level1';
    sound.playMusic(track);
  };

  // --- KEYBOARD EVENT LISTENERS ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressedRef.current[e.code] = true;

      if (e.code === 'KeyQ') {
        // SECOND ABILITY (Q)
        if (engineStateRef.current) activateHeroSkill2(engineStateRef.current);
      } else if (e.code === 'KeyE' || e.code === 'KeyK') {
        // PRIMARY SKILL (E / K)
        if (engineStateRef.current) activateHeroSkill(engineStateRef.current);
      } else if (e.code === 'KeyR' || e.code === 'Tab' || e.code === 'KeyX' || e.code === 'Digit1' || e.code === 'Digit2') {
        // WEAPON SWAP (R / TAB / X)
        if (engineStateRef.current) switchWeapon(engineStateRef.current);
      } else if (e.code === 'Space' || e.code === 'KeyF' || e.code === 'Enter') {
        // INTERACT (Space / F / Enter - leap removed per user request)
        handleInteract();
      } else if (e.code === 'KeyC' || e.code === 'KeyI') {
        // WEAPONS COMPENDIUM
        setIsWeaponsIndexOpen((prev) => !prev);
      } else if (e.code === 'KeyG' || e.code === 'KeyH') {
        // GUIDE
        setIsGuideOpen((prev) => !prev);
      } else if (e.code === 'KeyU' || e.code === 'KeyB') {
        // STATS VIEW
        if (screen === 'game') {
          setIsStatsOpen((prev) => !prev);
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (screen === 'game') {
          setIsPaused((prev) => !prev);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current[e.code] = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0) {
        isMouseDownRef.current = true;
      } else if (e.button === 2) {
        if (engineStateRef.current) activateHeroSkill(engineStateRef.current);
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        isMouseDownRef.current = false;
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('contextmenu', handleContextMenu);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [screen, isPaused, handleInteract]);

  // --- MAIN GAME LOOP (60 FPS) ---
  useEffect(() => {
    if (
      screen !== 'game' ||
      isPaused ||
      availablePerks !== null ||
      statueModalData !== null ||
      isWeaponsIndexOpen ||
      isGuideOpen ||
      isStatsOpen
    ) {
      return;
    }

    let lastTime = performance.now();
    let animId: number;

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const state = engineStateRef.current;
      if (state) {
        // Calculate Keyboard Move Vector
        let kx = 0;
        let ky = 0;
        if (keysPressedRef.current['KeyW'] || keysPressedRef.current['ArrowUp']) ky -= 1;
        if (keysPressedRef.current['KeyS'] || keysPressedRef.current['ArrowDown']) ky += 1;
        if (keysPressedRef.current['KeyA'] || keysPressedRef.current['ArrowLeft']) kx -= 1;
        if (keysPressedRef.current['KeyD'] || keysPressedRef.current['ArrowRight']) kx += 1;

        let moveVec: Vector2D = { x: kx, y: ky };
        const len = Math.hypot(kx, ky);
        if (len > 0) {
          moveVec = { x: kx / len, y: ky / len };
        } else if (
          Math.hypot(touchMoveVecRef.current.x, touchMoveVecRef.current.y) > 0.05
        ) {
          moveVec = touchMoveVecRef.current;
        }

        const isFiring =
          isMouseDownRef.current ||
          isTouchFiringRef.current ||
          keysPressedRef.current['KeyJ'];

        // Auto-Aim Target Resolution
        let targetAimPos = aimPosRef.current;
        if (useAutoAim && state.enemies.length > 0) {
          let closestDist = Infinity;
          let closestEnemy = state.enemies[0];
          for (const en of state.enemies) {
            const d = Math.hypot(en.x - state.player.x, en.y - state.player.y);
            if (d < closestDist) {
              closestDist = d;
              closestEnemy = en;
            }
          }
          if (closestDist < 600) {
            targetAimPos = {
              x: closestEnemy.x,
              y: closestEnemy.y,
            };
          }
        }

        // Advance Game Logic
        updateGameState(state, dt, {
          moveVector: moveVec,
          aimPos: targetAimPos,
          isFiring,
          useAutoAim,
        });

        // Check for Defeat
        if (state.isGameOver) {
          setScreen('game_over');
          sound.playPlayerHurt();
          return;
        }

        // Check for Level Completion Portal
        if (state.portalTriggered) {
          state.portalTriggered = false;
          advanceToNextFloor();
        }

        setRenderTrigger((t) => (t + 1) % 1000);
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [
    screen,
    isPaused,
    availablePerks,
    statueModalData,
    isWeaponsIndexOpen,
    isGuideOpen,
    isStatsOpen,
    useAutoAim,
    saveData,
  ]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-zinc-950 select-none font-sans">
      {/* SCREEN 0: LOADING SCREEN */}
      {screen === 'loading' && (
        <LoadingScreen onComplete={() => setScreen('lobby')} />
      )}

      {/* SCREEN 1: LOBBY SANCTUARY */}
      {screen === 'lobby' && (
        <LobbyView
          saveData={saveData}
          onUpdateSave={saveSaveData}
          onStartDungeon={handleStartDungeon}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenWeaponsIndex={() => setIsWeaponsIndexOpen(true)}
          onOpenGuide={() => setIsGuideOpen(true)}
        />
      )}

      {/* SCREEN 2: ACTIVE DUNGEON CRAWLER */}
      {screen === 'game' && engineStateRef.current && (
        <div className="relative w-full h-full">
          {/* CANVAS RENDERER */}
          <GameCanvas
            state={engineStateRef.current}
            onAim={(pos) => {
              aimPosRef.current = pos;
            }}
            onInteract={handleInteract}
          />

          {/* HEADS-UP DISPLAY (HUD) WITH ON-SCREEN BUTTONS */}
          <HUD
            state={engineStateRef.current}
            onPause={() => setIsPaused((p) => !p)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenStats={() => setIsStatsOpen(true)}
            onOpenWeaponsIndex={() => setIsWeaponsIndexOpen(true)}
            onOpenGuide={() => setIsGuideOpen(true)}
            onInteractTrigger={handleInteract}
            onSkillTrigger={() => {
              if (engineStateRef.current) activateHeroSkill(engineStateRef.current);
            }}
            onSkill2Trigger={() => {
              if (engineStateRef.current) activateHeroSkill2(engineStateRef.current);
            }}
            onWeaponSwitch={() => {
              if (engineStateRef.current) switchWeapon(engineStateRef.current);
            }}
            onAttackStart={() => {
              isMouseDownRef.current = true;
            }}
            onAttackEnd={() => {
              isMouseDownRef.current = false;
            }}
            useAutoAim={useAutoAim}
            onToggleAutoAim={() => setUseAutoAim((prev) => !prev)}
          />

          {/* TOUCH CONTROLS (FOR TABLET / TOUCH / HYBRID DEVICES) */}
          <TouchControls
            onMove={(vec) => {
              touchMoveVecRef.current = vec;
            }}
            onFireChange={(firing) => {
              isTouchFiringRef.current = firing;
            }}
            onJump={handleInteract}
            onInteract={handleInteract}
            onSkill={() => {
              if (engineStateRef.current) activateHeroSkill(engineStateRef.current);
            }}
            onSkill2={() => {
              if (engineStateRef.current) activateHeroSkill2(engineStateRef.current);
            }}
            onSwitchWeapon={() => {
              if (engineStateRef.current) switchWeapon(engineStateRef.current);
            }}
          />
        </div>
      )}

      {/* MODAL 1: PERK SELECTION (BETWEEN FLOORS) */}
      {availablePerks && (
        <PerkSelectionModal
          perks={availablePerks}
          onSelectPerk={handleSelectPerk}
        />
      )}

      {/* MODAL 2: GUARDIAN SANCTUARY COMMUNION */}
      {statueModalData && engineStateRef.current && (
        <StatueModal
          statueName={statueModalData.name}
          cost={statueModalData.cost}
          type={statueModalData.type}
          coins={engineStateRef.current.coins}
          currentEquippedGuardianName={engineStateRef.current.player.stats.equippedGuardian?.name}
          onPray={handleStatuePray}
          onClose={() => setStatueModalData(null)}
        />
      )}

      {/* MODAL 3: WEAPONS COMPENDIUM & RARITY INDEX */}
      {isWeaponsIndexOpen && (
        <WeaponsIndexModal
          onClose={() => setIsWeaponsIndexOpen(false)}
        />
      )}

      {/* MODAL 4: ADVENTURER'S FIELD GUIDE & GAMEPLAY MANUAL */}
      {isGuideOpen && (
        <GuideModal
          onClose={() => setIsGuideOpen(false)}
        />
      )}

      {/* MODAL 5: ACTIVE HERO STATS & EQUIPPED GUARDIAN/ARSENAL */}
      {isStatsOpen && engineStateRef.current && (
        <StatsModal
          state={engineStateRef.current}
          onClose={() => setIsStatsOpen(false)}
        />
      )}

      {/* MODAL 6: SETTINGS / PAUSE MENU & RESET DATA */}
      {(isSettingsOpen || (isPaused && screen === 'game' && !availablePerks && !statueModalData && !isWeaponsIndexOpen && !isGuideOpen && !isStatsOpen)) && (
        <SettingsModal
          onClose={() => {
            setIsSettingsOpen(false);
            setIsPaused(false);
          }}
          useAutoAim={useAutoAim}
          onToggleAutoAim={setUseAutoAim}
          effectsQuality={effectsQuality}
          onToggleEffectsQuality={handleToggleEffectsQuality}
          onResetAllData={handleResetAllData}
        />
      )}

      {/* MODAL 7: GAME OVER */}
      {screen === 'game_over' && engineStateRef.current && (
        <GameOverModal
          score={engineStateRef.current.score}
          gemsEarned={engineStateRef.current.gemsEarned}
          coinsEarned={engineStateRef.current.coins}
          monstersKilled={engineStateRef.current.monstersKilled}
          damageDealt={engineStateRef.current.damageDealt}
          floorReached={`${engineStateRef.current.dungeon.stage}-${engineStateRef.current.dungeon.floor}`}
          onRetry={handleRetryRun}
          onLobby={handleReturnToLobby}
        />
      )}

      {/* MODAL 8: VICTORY */}
      {screen === 'victory' && engineStateRef.current && (
        <VictoryModal
          score={engineStateRef.current.score}
          gemsEarned={engineStateRef.current.gemsEarned}
          monstersKilled={engineStateRef.current.monstersKilled}
          damageDealt={engineStateRef.current.damageDealt}
          onLobby={handleReturnToLobby}
          onPlayAgain={handleRetryRun}
        />
      )}
    </div>
  );
}
