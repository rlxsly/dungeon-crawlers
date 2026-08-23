import React, { useRef, useEffect } from 'react';
import { GameEngineState } from '../systems/gameEngine';
import { Weapon } from '../types/game';
import { drawHeroSprite, drawEnemySprite, drawPetSprite } from '../utils/spriteRenderer';
import { renderEquippedWeapon as drawEquippedWeaponShape, renderWeaponIconCanvas } from '../utils/weaponRenderer';

interface GameCanvasProps {
  state: GameEngineState;
  onAim: (worldPos: { x: number; y: number }) => void;
  onInteract?: () => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ state, onAim, onInteract }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraRef = useRef({ x: state.player.x, y: state.player.y, shake: 0 });

  // Handle canvas mouse move to convert screen coordinates to world coordinates
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;

    const worldX = screenX - canvas.width / 2 + cameraRef.current.x;
    const worldY = screenY - canvas.height / 2 + cameraRef.current.y;

    onAim({ x: worldX, y: worldY });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Camera lerp towards player
      const targetCamX = state.player.x;
      const targetCamY = state.player.y;
      cameraRef.current.x += (targetCamX - cameraRef.current.x) * 0.12;
      cameraRef.current.y += (targetCamY - cameraRef.current.y) * 0.12;

      ctx.save();
      // Center camera
      ctx.translate(width / 2 - cameraRef.current.x, height / 2 - cameraRef.current.y);

      // 1. RENDER DUNGEON ROOMS & TILES
      renderDungeonFloor(ctx, state);

      // 2. RENDER ROOM OBSTACLES (Walls, Crates, Barrels, Statues, Chests, Portals)
      renderObstacles(ctx, state);

      // 3. RENDER DROPS (Coins, Energy, Potions, Weapons)
      renderDrops(ctx, state);

      // 4. RENDER PET COMPANION
      renderPet(ctx, state);

      // 5. RENDER ENEMIES & BOSSES
      renderEnemies(ctx, state);

      // 6. RENDER PLAYER HERO
      renderPlayer(ctx, state);

      // 7. RENDER SLASHES & BULLETS
      renderSlashes(ctx, state);
      renderBullets(ctx, state);

      // 8. RENDER PARTICLES & FLOATING DAMAGE TEXTS
      renderParticles(ctx, state);
      renderFloatingTexts(ctx, state);

      // 9. RENDER PROXIMITY INTERACTION PROMPTS
      renderInteractionPrompts(ctx, state);

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [state]);

  // Handle Resize
  useEffect(() => {
    const updateSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-zinc-950 select-none">
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        className="w-full h-full block cursor-crosshair"
      />
    </div>
  );
};

// --- RENDER HELPERS ---

function renderDungeonFloor(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  const { rooms, corridors = [], biome } = state.dungeon;
  const time = Date.now() / 1000;

  // Floor base styling according to Biome
  let floorColor = '#1e293b'; // Ancient ruins (slate)
  let corridorColor = '#172554'; // Slightly darker corridor tone
  let gridLineColor = 'rgba(255, 255, 255, 0.04)';
  let kerbColor = '#334155';

  if (biome === 'death_star') {
    floorColor = '#0f172a';
    corridorColor = '#090d16';
    gridLineColor = 'rgba(56, 189, 248, 0.06)';
    kerbColor = '#1e293b';
  } else if (biome === 'valley_end') {
    floorColor = '#14532d';
    corridorColor = '#052e16';
    gridLineColor = 'rgba(34, 197, 94, 0.06)';
    kerbColor = '#166534';
  } else if (biome === 'northern_crater') {
    floorColor = '#0c4a6e';
    corridorColor = '#082f49';
    gridLineColor = 'rgba(56, 189, 248, 0.08)';
    kerbColor = '#0369a1';
  } else if (biome === 'cairo_clocktower') {
    floorColor = '#451a03';
    corridorColor = '#290e02';
    gridLineColor = 'rgba(250, 204, 21, 0.06)';
    kerbColor = '#78350f';
  } else if (biome === 'malevolent_shrine') {
    floorColor = '#2a0808';
    corridorColor = '#190303';
    gridLineColor = 'rgba(239, 68, 68, 0.12)';
    kerbColor = '#7f1d1d';
  } else if (biome === 'magma_forge') {
    floorColor = '#1c1917';
    corridorColor = '#0c0a09';
    gridLineColor = 'rgba(239, 68, 68, 0.08)';
    kerbColor = '#451a03';
  } else if (biome === 'alien_core') {
    floorColor = '#09090b';
    corridorColor = '#050507';
    gridLineColor = 'rgba(168, 85, 247, 0.08)';
    kerbColor = '#27272a';
  }

  // 1. RENDER ALL CONNECTING CORRIDORS / PATHWAYS (Permanent stone paths that NEVER disappear)
  corridors.forEach((corr) => {
    // Corridor floor
    ctx.fillStyle = corridorColor;
    ctx.fillRect(corr.x, corr.y, corr.width, corr.height);

    // Corridor borders / Stone Kerbs
    ctx.fillStyle = kerbColor;
    if (corr.direction === 'vertical') {
      // Left and right guide kerbs
      ctx.fillRect(corr.x - 4, corr.y, 4, corr.height);
      ctx.fillRect(corr.x + corr.width, corr.y, 4, corr.height);
    } else {
      // Top and bottom guide kerbs
      ctx.fillRect(corr.x, corr.y - 4, corr.width, 4);
      ctx.fillRect(corr.x, corr.y + corr.height, corr.width, 4);
    }

    // Corridor floor tile grid pattern
    ctx.strokeStyle = gridLineColor;
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = corr.x; x <= corr.x + corr.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, corr.y);
      ctx.lineTo(x, corr.y + corr.height);
      ctx.stroke();
    }
    for (let y = corr.y; y <= corr.y + corr.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(corr.x, y);
      ctx.lineTo(corr.x + corr.width, y);
      ctx.stroke();
    }

    // Subtle Pathway Center Rune Lights / Torches along corridor
    const midX = corr.x + corr.width / 2;
    const midY = corr.y + corr.height / 2;
    const torchFlicker = (Math.sin(time * 6 + corr.x) + 1) * 0.5;

    ctx.fillStyle = `rgba(251, 191, 36, ${0.15 + torchFlicker * 0.15})`;
    ctx.beginPath();
    ctx.arc(midX, midY, 12 + torchFlicker * 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(midX, midY, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // 2. RENDER ALL ROOM FLOORS
  rooms.forEach((room) => {
    // Room floor backdrop
    ctx.fillStyle = floorColor;
    ctx.fillRect(room.worldX, room.worldY, room.width, room.height);

    // Floor tile grid pattern
    ctx.strokeStyle = gridLineColor;
    ctx.lineWidth = 1;
    const tileSize = 50;

    for (let x = room.worldX; x <= room.worldX + room.width; x += tileSize) {
      ctx.beginPath();
      ctx.moveTo(x, room.worldY);
      ctx.lineTo(x, room.worldY + room.height);
      ctx.stroke();
    }
    for (let y = room.worldY; y <= room.worldY + room.height; y += tileSize) {
      ctx.beginPath();
      ctx.moveTo(room.worldX, y);
      ctx.lineTo(room.worldX + room.width, y);
      ctx.stroke();
    }

    // Special floor emblem for Start, Shop, Boss, or Chest rooms
    const cx = room.worldX + room.width / 2;
    const cy = room.worldY + room.height / 2;

    if (room.type === 'start') {
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 60, 0, Math.PI * 2);
      ctx.stroke();
    } else if (room.type === 'shop') {
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 70, 0, Math.PI * 2);
      ctx.stroke();
    } else if (room.type === 'boss') {
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 90, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 3. DOOR BARRIER GATES:
    // When a combat/boss room is currently locked, render glowing laser barrier gates across that room's door openings!
    // When unlocked or cleared, open portals remain open pathways into the corridors!
    const isThisRoomLocked = state.isRoomLocked && state.currentRoom.id === room.id;
    const DOOR_W = 120;
    const WALL_T = 36;

    if (isThisRoomLocked) {
      const barrierPulse = Math.sin(time * 10) * 0.2 + 0.8;
      ctx.fillStyle = `rgba(239, 68, 68, ${0.4 * barrierPulse})`;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;

      if (room.doors.top) {
        const dx = room.worldX + (room.width - DOOR_W) / 2;
        const dy = room.worldY;
        ctx.fillRect(dx, dy, DOOR_W, WALL_T);
        ctx.strokeRect(dx, dy, DOOR_W, WALL_T);
      }
      if (room.doors.bottom) {
        const dx = room.worldX + (room.width - DOOR_W) / 2;
        const dy = room.worldY + room.height - WALL_T;
        ctx.fillRect(dx, dy, DOOR_W, WALL_T);
        ctx.strokeRect(dx, dy, DOOR_W, WALL_T);
      }
      if (room.doors.left) {
        const dx = room.worldX;
        const dy = room.worldY + (room.height - DOOR_W) / 2;
        ctx.fillRect(dx, dy, WALL_T, DOOR_W);
        ctx.strokeRect(dx, dy, WALL_T, DOOR_W);
      }
      if (room.doors.right) {
        const dx = room.worldX + room.width - WALL_T;
        const dy = room.worldY + (room.height - DOOR_W) / 2;
        ctx.fillRect(dx, dy, WALL_T, DOOR_W);
        ctx.strokeRect(dx, dy, WALL_T, DOOR_W);
      }
    }
  });
}

function renderObstacles(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  const { dungeon, isRoomLocked } = state;

  // Render obstacles across ALL rooms in the dungeon so nothing disappears when navigating pathways!
  dungeon.rooms.forEach((room) => {
    room.obstacles.forEach((obs) => {
      switch (obs.type) {
        case 'wall': {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

          // Wall 3D top edge highlight
          ctx.fillStyle = '#334155';
          ctx.fillRect(obs.x, obs.y, obs.width, Math.min(obs.height, 8));

          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 2;
          ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
          break;
        }
        case 'crate': {
          // Wooden Crate
          ctx.fillStyle = '#78350f';
          ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

          // Wood trim
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 2;
          ctx.strokeRect(obs.x + 2, obs.y + 2, obs.width - 4, obs.height - 4);

          // Diagonal planks
          ctx.beginPath();
          ctx.moveTo(obs.x + 4, obs.y + 4);
          ctx.lineTo(obs.x + obs.width - 4, obs.y + obs.height - 4);
          ctx.moveTo(obs.x + obs.width - 4, obs.y + 4);
          ctx.lineTo(obs.x + 4, obs.y + obs.height - 4);
          ctx.stroke();
          break;
        }
        case 'barrel_explosive': {
          // Red Explosive TNT Barrel
          ctx.fillStyle = '#b91c1c';
          ctx.beginPath();
          ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 6);
          ctx.fill();

          // Yellow warning stripes
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(obs.x + 4, obs.y + obs.height / 2 - 4, obs.width - 8, 8);

          ctx.strokeStyle = '#7f1d1d';
          ctx.lineWidth = 2;
          ctx.stroke();
          break;
        }
        case 'chest': {
          // Golden / Steel Treasure Chest
          const cx = obs.x + obs.width / 2;
          const cy = obs.y + obs.height / 2;

          ctx.fillStyle = obs.opened ? '#475569' : '#d97706';
          ctx.beginPath();
          ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 6);
          ctx.fill();

          // Chest trim & latch
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(cx - 5, cy - 4, 10, 8);

          if (!obs.opened) {
            // Golden sparkle glow
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(cx, cy, 28, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;
        }
        case 'shop_item': {
          // Pedestal
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 8);
          ctx.fill();
          ctx.strokeStyle = '#eab308';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Render Weapon or Potion icon on pedestal
          const item = obs.data;
          if (item && !item.bought) {
            const cx = obs.x + obs.width / 2;
            const cy = obs.y + obs.height / 2 - 8;

            if (item.weapon) {
              renderWeaponIconCanvas(ctx, item.weapon, cx, cy);
              // Weapon name & cost
              ctx.fillStyle = '#fbbf24';
              ctx.font = 'bold 11px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(`${item.cost} G`, cx, obs.y + obs.height + 16);
              ctx.fillStyle = item.weapon.color;
              ctx.fillText(item.weapon.name, cx, obs.y - 8);
            } else if (item.potionType === 'hp') {
              ctx.fillStyle = '#ef4444';
              ctx.beginPath();
              ctx.arc(cx, cy, 10, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#fbbf24';
              ctx.font = 'bold 11px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(`${item.cost} G`, cx, obs.y + obs.height + 16);
              ctx.fillStyle = '#f87171';
              ctx.fillText('Life Potion', cx, obs.y - 8);
            } else if (item.potionType === 'energy') {
              ctx.fillStyle = '#38bdf8';
              ctx.beginPath();
              ctx.arc(cx, cy, 10, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#fbbf24';
              ctx.font = 'bold 11px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(`${item.cost} G`, cx, obs.y + obs.height + 16);
              ctx.fillStyle = '#7dd3fc';
              ctx.fillText('Energy Potion', cx, obs.y - 8);
            }
          }
          break;
        }
        case 'upgrade_anvil': {
          // Blacksmith Forge Anvil
          const cx = obs.x + obs.width / 2;
          const cy = obs.y + obs.height / 2;
          const forge = obs.data || room.upgradeForge || { cost: 25, upgraded: false };

          // Stone forge base
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.roundRect(obs.x, obs.y + 12, obs.width, obs.height - 12, 6);
          ctx.fill();
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Iron Anvil Body
          ctx.fillStyle = '#64748b';
          ctx.beginPath();
          ctx.moveTo(cx - 16, cy + 4);
          ctx.lineTo(cx + 16, cy + 4);
          ctx.lineTo(cx + 10, cy - 8);
          ctx.lineTo(cx - 18, cy - 8);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Forge Embers / Glow
          if (!forge.upgraded) {
            const glow = (Math.sin(Date.now() / 200) + 1) * 0.5;
            ctx.strokeStyle = `rgba(249, 115, 22, ${0.4 + glow * 0.4})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(cx, cy, 26, 0, Math.PI * 2);
            ctx.stroke();

            // Cost & Label
            ctx.fillStyle = '#f97316';
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('FORGE ANVIL', cx, obs.y - 10);
            ctx.fillStyle = '#fbbf24';
            ctx.fillText(`${forge.cost} G (Upgrade +1)`, cx, obs.y + obs.height + 16);
          } else {
            ctx.fillStyle = '#64748b';
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('FORGED', cx, obs.y - 10);
          }
          break;
        }
        case 'magic_spring': {
          // Rejuvenation Spring Fountain
          const cx = obs.x + obs.width / 2;
          const cy = obs.y + obs.height / 2;
          const spring = obs.data || room.magicSpring || { cost: 15, used: false };
          const springTime = Date.now() / 300;

          // Stone Basin Outer Rim
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.arc(cx, cy, obs.width / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 3;
          ctx.stroke();

          // Water Pool
          ctx.fillStyle = spring.used ? '#1e293b' : '#0284c7';
          ctx.beginPath();
          ctx.arc(cx, cy, obs.width / 2 - 5, 0, Math.PI * 2);
          ctx.fill();

          if (!spring.used) {
            // Rippling water highlights
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, (obs.width / 4) + Math.sin(springTime) * 4, 0, Math.PI * 2);
            ctx.stroke();

            // Radiance mist
            ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.beginPath();
            ctx.arc(cx, cy, obs.width / 2 + 6, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('MAGIC SPRING', cx, obs.y - 10);
            ctx.fillStyle = '#fbbf24';
            ctx.fillText(`${spring.cost} G (Full Heal & +1 Shield)`, cx, obs.y + obs.height + 16);
          } else {
            ctx.fillStyle = '#64748b';
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('DRIED SPRING', cx, obs.y - 10);
          }
          break;
        }
        case 'weapon_pedestal': {
          const cx = obs.x + obs.width / 2;
          const cy = obs.y + obs.height / 2;
          const item = obs.data;

          // Pedestal Column
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 8);
          ctx.fill();
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 2;
          ctx.stroke();

          if (item && !item.bought && item.weapon) {
            renderWeaponIconCanvas(ctx, item.weapon, cx, cy - 8);
            ctx.fillStyle = item.weapon.color;
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(item.weapon.name, cx, obs.y - 8);
            ctx.fillStyle = '#fbbf24';
            ctx.fillText(`${item.cost} G`, cx, obs.y + obs.height + 16);
          }
          break;
        }
        case 'statue': {
          // Hero Shrine Statue
          const cx = obs.x + obs.width / 2;
          const cy = obs.y + obs.height / 2;

          ctx.fillStyle = '#475569';
          ctx.beginPath();
          ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 8);
          ctx.fill();

          // Statue rune
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.arc(cx, cy - 14, 14, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Shrine name
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(room.statueBlessing?.name || 'Statue', cx, obs.y - 12);
          if (room.statueBlessing && !room.statueBlessing.prayed) {
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 11px system-ui, sans-serif';
            ctx.fillText(`${room.statueBlessing.cost} G (Pray)`, cx, obs.y + obs.height + 16);
          }
          break;
        }
        case 'portal': {
          // Next Floor Portal Vortex
          const cx = obs.x + obs.width / 2;
          const cy = obs.y + obs.height / 2;
          const portalTime = Date.now() / 250;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(portalTime);

          // Swirling Portal Spiral
          const gradient = ctx.createRadialGradient(0, 0, 5, 0, 0, 32);
          gradient.addColorStop(0, '#ffffff');
          gradient.addColorStop(0.4, '#a855f7');
          gradient.addColorStop(0.8, '#3b82f6');
          gradient.addColorStop(1, 'transparent');

          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(0, 0, 32, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.fillStyle = '#c084fc';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('NEXT FLOOR [SPACE / ENTER]', cx, obs.y + obs.height + 18);
          break;
        }
      }
    });
  });
}

function renderPlayer(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  const { player } = state;
  const { x, y, radius, facingRight, aimAngle, isRolling, isPaladinBarrier, hero } = player;
  const jumpOffset = player.isJumping ? (player.jumpHeight || 0) : 0;
  const renderY = y - jumpOffset;

  // Render ground shadow under leaping player
  ctx.save();
  const shadowScale = Math.max(0.4, 1 - (jumpOffset / 35) * 0.5);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.4 * shadowScale})`;
  ctx.beginPath();
  ctx.ellipse(x, y + 10, radius * 0.9 * shadowScale, radius * 0.35 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();

  // Paladin Holy Barrier Glow
  if (isPaladinBarrier) {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
    ctx.beginPath();
    ctx.arc(x, renderY, radius + 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Gojo Limitless Infinity Barrier & Six Eyes Aura
  if (player.isLimitlessBarrier || hero.id === 'gojo') {
    const pulse = Math.sin(Date.now() / 180) * 3;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.beginPath();
    ctx.arc(x, renderY, radius + 20 + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orbital Infinity Runes
    for (let i = 0; i < 3; i++) {
      const orbAng = Date.now() / 400 + (i * Math.PI * 2) / 3;
      const orbX = x + Math.cos(orbAng) * (radius + 22);
      const orbY = renderY + Math.sin(orbAng) * (radius + 22);
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(orbX, orbY, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Roll Rotation / After-image
  if (isRolling) {
    ctx.translate(x, renderY);
    ctx.rotate((Date.now() / 50) % (Math.PI * 2));
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Draw Unique Hero Sprite
  drawHeroSprite(ctx, hero.id, x, renderY, radius, {
    facingRight,
    animTime: Date.now() / 1000,
    isHit: Date.now() - player.lastDamageTime < 180,
    skinId: hero.skinId,
  });

  ctx.restore();

  // Render Equipped Weapon pointing toward Aim Angle
  const activeWeapon = state.activeWeaponIndex === 0 ? state.primaryWeapon : state.secondaryWeapon || state.primaryWeapon;
  renderEquippedWeapon(
    ctx,
    activeWeapon,
    x,
    renderY,
    aimAngle,
    facingRight,
    player.isDualWielding,
    player.isCharging,
    player.chargeAmount
  );
}

function renderEquippedWeapon(
  ctx: CanvasRenderingContext2D,
  weapon: Weapon,
  px: number,
  py: number,
  angle: number,
  facingRight: boolean,
  isDual: boolean,
  isCharging: boolean = false,
  chargeAmount: number = 0
) {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(angle);

  // Use bespoke unique procedural renderer for the exact weapon
  drawEquippedWeaponShape(ctx, weapon, isCharging, chargeAmount);

  // Dual Wield second weapon if active
  if (isDual) {
    ctx.save();
    ctx.translate(0, 8);
    drawEquippedWeaponShape(ctx, weapon, false, 0);
    ctx.restore();
  }

  ctx.restore();
}

function renderPet(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  const { petState, player } = state;
  const pet = player.pet;
  const facingRight = petState.vx >= 0;

  drawPetSprite(ctx, pet, petState.x, petState.y, {
    facingRight,
    animTime: Date.now() / 1000,
  });
}

function renderEnemies(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  state.enemies.forEach((enemy) => {
    // Draw Unique Enemy Sprite
    drawEnemySprite(ctx, enemy, {
      facingRight: enemy.facingRight,
      animTime: Date.now() / 1000,
      scale: enemy.isElite ? 1.25 : 1,
    });

    // Health Bar & Name above monster
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    const barW = enemy.radius * 2.2;
    const barH = 5;
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(-barW / 2, -enemy.radius - 14, barW, barH);
    ctx.fillStyle = enemy.isBoss ? '#ef4444' : enemy.isElite ? '#f59e0b' : '#22c55e';
    ctx.fillRect(-barW / 2, -enemy.radius - 14, barW * hpRatio, barH);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.strokeRect(-barW / 2, -enemy.radius - 14, barW, barH);

    // Status condition icons above health bar
    if (enemy.statuses.length > 0) {
      let iconX = -barW / 2;
      enemy.statuses.forEach((st) => {
        ctx.fillStyle = st.type === 'burn' ? '#ea580c' : st.type === 'poison' ? '#84cc16' : st.type === 'freeze' ? '#38bdf8' : '#eab308';
        ctx.font = 'bold 8px monospace';
        ctx.fillText(st.type.substring(0, 3).toUpperCase(), iconX, -enemy.radius - 17);
        iconX += 16;
      });
    }

    ctx.restore();
  });
}

function renderBullets(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  state.bullets.forEach((bullet) => {
    ctx.save();
    ctx.translate(bullet.x, bullet.y);

    // Bullet Glow & Core
    ctx.fillStyle = bullet.color;
    ctx.beginPath();
    ctx.arc(0, 0, bullet.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  });
}

function renderSlashes(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  state.slashes.forEach((slash) => {
    ctx.save();
    ctx.translate(slash.x, slash.y);
    ctx.rotate(slash.angle);

    // Crescent slash wave
    ctx.fillStyle = slash.color;
    ctx.beginPath();
    ctx.arc(0, 0, slash.radius, -slash.arc / 2, slash.arc / 2);
    ctx.arc(0, 0, slash.radius * 0.6, slash.arc / 2, -slash.arc / 2, true);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  });
}

function renderDrops(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  state.drops.forEach((drop) => {
    ctx.save();
    ctx.translate(drop.x, drop.y);

    // Bobbing bounce
    const bob = Math.sin((Date.now() + drop.x) / 180) * 3;

    if (drop.type === 'coin') {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, bob, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (drop.type === 'energy') {
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(0, bob, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (drop.type === 'hp_potion') {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, bob, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (drop.type === 'weapon' && drop.weapon) {
      renderWeaponIconCanvas(ctx, drop.weapon, 0, bob);
      ctx.fillStyle = drop.weapon.color;
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(drop.weapon.name, 0, bob + 16);
    }

    ctx.restore();
  });
}

function renderParticles(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  state.particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function renderFloatingTexts(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  state.floatingTexts.forEach((ft) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.alpha);
    ctx.fillStyle = ft.color;
    ctx.font = ft.isCrit ? 'bold 16px system-ui, sans-serif' : 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 4;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  });
}

function renderInteractionPrompts(ctx: CanvasRenderingContext2D, state: GameEngineState) {
  const { player, dungeon } = state;
  let promptText = '';
  let promptX = player.x;
  let promptY = player.y - 48;
  let promptColor = '#fbbf24';

  // Check closest dropped weapon
  for (const drop of state.drops) {
    if (drop.type === 'weapon' && drop.weapon) {
      const d = Math.hypot(player.x - drop.x, player.y - drop.y);
      if (d < 75) {
        promptText = `[E / SPACE] Pick Up ${drop.weapon.name}`;
        promptX = drop.x;
        promptY = drop.y - 28;
        promptColor = drop.weapon.color;
        break;
      }
    }
  }

  // Check closest room obstacle across all rooms
  if (!promptText) {
    for (const room of dungeon.rooms) {
      for (const obs of room.obstacles) {
        const cx = obs.x + obs.width / 2;
        const cy = obs.y + obs.height / 2;
        const d = Math.hypot(player.x - cx, player.y - cy);
        if (d < 80) {
          if (obs.type === 'chest' && !obs.opened) {
            promptText = '[E / SPACE] Open Chest';
            promptX = cx;
            promptY = obs.y - 22;
            promptColor = '#fbbf24';
            break;
          } else if (obs.type === 'shop_item' && obs.data && !obs.data.bought) {
            const item = obs.data;
            promptText = `[E / SPACE] Buy (${item.cost} G)`;
            promptX = cx;
            promptY = obs.y - 22;
            promptColor = '#38bdf8';
            break;
          } else if (obs.type === 'upgrade_anvil') {
            const forge = obs.data || room.upgradeForge || { cost: 25, upgraded: false };
            if (!forge.upgraded) {
              promptText = `[E / SPACE] Upgrade Weapon (${forge.cost} G)`;
              promptX = cx;
              promptY = obs.y - 24;
              promptColor = '#f97316';
              break;
            }
          } else if (obs.type === 'magic_spring') {
            const spring = obs.data || room.magicSpring || { cost: 15, used: false };
            if (!spring.used) {
              promptText = `[E / SPACE] Drink Spring (${spring.cost} G)`;
              promptX = cx;
              promptY = obs.y - 24;
              promptColor = '#38bdf8';
              break;
            }
          } else if (obs.type === 'statue' && room.statueBlessing && !room.statueBlessing.prayed) {
            promptText = `[E / SPACE] Pray at Statue (${room.statueBlessing.cost} G)`;
            promptX = cx;
            promptY = obs.y - 24;
            promptColor = '#38bdf8';
            break;
          } else if (obs.type === 'portal') {
            promptText = '[E / SPACE] Enter Portal';
            promptX = cx;
            promptY = obs.y - 24;
            promptColor = '#c084fc';
            break;
          }
        }
      }
      if (promptText) break;
    }
  }

  if (promptText) {
    ctx.save();
    ctx.font = 'bold 12px system-ui, sans-serif';
    const textW = ctx.measureText(promptText).width;
    const padX = 10;
    const padY = 5;

    // Dark glass pill background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.roundRect(promptX - textW / 2 - padX, promptY - 14 - padY, textW + padX * 2, 24, 6);
    ctx.fill();

    ctx.strokeStyle = promptColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(promptText, promptX, promptY - 2);
    ctx.restore();
  }
}

