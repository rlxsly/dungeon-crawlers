// High-fidelity procedural sprite renderer for Heroes, Enemies, Bosses, and Pets.
import { HeroClass, Enemy, Pet } from '../types/game';
import { HERO_SKINS } from '../data/skins';

interface SpriteRenderOptions {
  facingRight?: boolean;
  isMoving?: boolean;
  animTime?: number;
  isHit?: boolean;
  scale?: number;
  alpha?: number;
  skinId?: string;
}

/**
 * Draws a pixelated/geometric Soul Knight hero with distinct armor, accessories, and characteristics.
 */
export function drawHeroSprite(
  ctx: CanvasRenderingContext2D,
  heroId: HeroClass,
  x: number,
  y: number,
  radius: number = 18,
  options: SpriteRenderOptions = {}
) {
  const { facingRight = true, animTime = 0, isHit = false, scale = 1, alpha = 1, skinId } = options;
  const t = animTime || Date.now() / 1000;
  const bob = Math.sin(t * 8) * 1.5;

  const skinsList = HERO_SKINS[heroId];
  const activeSkin = skinsList?.find((s) => s.id === skinId) || skinsList?.[0];

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale * (facingRight ? 1 : -1), scale);
  ctx.globalAlpha = alpha;

  if (isHit) {
    ctx.filter = 'brightness(2) contrast(1.5)';
  }

  // Active Skin Radiant Aura (if skin has custom auraColor)
  if (activeSkin?.auraColor) {
    const auraPulse = Math.sin(t * 4) * 2;
    ctx.save();
    ctx.strokeStyle = activeSkin.auraColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.35 + Math.sin(t * 5) * 0.15;
    ctx.beginPath();
    ctx.arc(0, -4, radius + 8 + auraPulse, 0, Math.PI * 2);
    ctx.stroke();

    // Orbiting skin sparkle particles
    for (let i = 0; i < 2; i++) {
      const orbAngle = t * 3 + (i * Math.PI);
      const ox = Math.cos(orbAngle) * (radius + 9);
      const oy = Math.sin(orbAngle) * (radius * 0.7) - 4;
      ctx.fillStyle = activeSkin.auraColor;
      ctx.fillRect(ox - 1.5, oy - 1.5, 3, 3);
    }
    ctx.restore();
  }

  // Common Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, radius + 4 - bob, radius * 0.9, radius * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  const primColor = activeSkin?.primaryColor;
  const accColor = activeSkin?.accentColor;
  const clothColor = activeSkin?.clothingColor;
  const hairColor = activeSkin?.hairColor;
  const headgear = activeSkin?.headgear;

  switch (heroId) {
    case 'knight': {
      // THE VANGUARD / CUSTOM SKIN
      // Cape
      ctx.fillStyle = clothColor || '#1e3a8a';
      ctx.beginPath();
      ctx.moveTo(-10, -5);
      ctx.lineTo(-18 + Math.sin(t * 6) * 3, 16);
      ctx.lineTo(-6, 16);
      ctx.lineTo(-4, -2);
      ctx.fill();

      // Body Armor
      ctx.fillStyle = primColor || '#2563eb';
      ctx.fillRect(-10, -8, 20, 18);
      ctx.fillStyle = clothColor || '#1d4ed8';
      ctx.fillRect(-8, -4, 16, 12);

      // Belt & Buckle
      ctx.fillStyle = accColor || '#fbbf24';
      ctx.fillRect(-10, 6, 20, 4);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-3, 5, 6, 6);

      // Helmet
      ctx.fillStyle = primColor ? '#334155' : '#94a3b8';
      ctx.fillRect(-11, -22, 22, 16);
      ctx.fillStyle = accColor || '#cbd5e1';
      ctx.fillRect(-9, -20, 18, 5); // Helm highlight

      // Winged Feather Crest
      ctx.fillStyle = accColor || '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(-4, -22);
      ctx.lineTo(0, -30);
      ctx.lineTo(4, -22);
      ctx.closePath();
      ctx.fill();

      // T-Visor with glowing slit
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-8, -14, 16, 4);
      ctx.fillRect(-2, -14, 4, 8);
      ctx.fillStyle = accColor || '#60a5fa';
      ctx.fillRect(facingRight ? 1 : -7, -13, 6, 2);

      // Shoulder Pauldrons
      ctx.fillStyle = primColor || '#64748b';
      ctx.fillRect(-14, -8, 5, 8);
      ctx.fillRect(9, -8, 5, 8);
      break;
    }

    case 'rogue': {
      // THE SHADOW RUNNER / CUSTOM SKIN
      // Flowing Long Scarf
      ctx.fillStyle = accColor || '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.lineTo(-24 + Math.sin(t * 8) * 4, -8 + Math.cos(t * 8) * 2);
      ctx.lineTo(-28 + Math.sin(t * 8) * 5, 6);
      ctx.lineTo(-8, 2);
      ctx.closePath();
      ctx.fill();

      // Assassin Robe
      ctx.fillStyle = clothColor || '#18181b';
      ctx.fillRect(-9, -8, 18, 18);
      ctx.fillStyle = primColor || '#7f1d1d';
      ctx.fillRect(-7, -4, 14, 12);

      // Utility Straps
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -6);
      ctx.lineTo(8, 6);
      ctx.stroke();

      // Hood / Cowl
      ctx.fillStyle = primColor || '#ef4444';
      ctx.fillRect(-10, -22, 20, 16);
      ctx.fillStyle = accColor || '#b91c1c';
      ctx.fillRect(-10, -24, 16, 4); // Hood peak

      // Shadowed Mask Face
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-8, -15, 16, 8);

      // Piercing Focused Eyes
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(facingRight ? 0 : -6, -14, 5, 2);
      ctx.fillStyle = accColor || '#f87171';
      ctx.fillRect(facingRight ? 2 : -4, -14, 2, 2);
      break;
    }

    case 'wizard': {
      // ARCANE SORCERESS / CUSTOM SKIN
      // Robes
      ctx.fillStyle = clothColor || '#581c87';
      ctx.beginPath();
      ctx.moveTo(-10, -6);
      ctx.lineTo(-14, 14);
      ctx.lineTo(14, 14);
      ctx.lineTo(10, -6);
      ctx.closePath();
      ctx.fill();

      // Gold Trim
      ctx.fillStyle = accColor || '#fbbf24';
      ctx.fillRect(-12, 11, 24, 3);
      ctx.fillRect(-2, -6, 4, 17);

      // Wizard Head
      ctx.fillStyle = primColor || '#a855f7';
      ctx.fillRect(-9, -16, 18, 12);

      // Mystic Glowing Eyes
      ctx.fillStyle = '#e9d5ff';
      ctx.fillRect(facingRight ? 0 : -6, -13, 6, 3);
      ctx.fillStyle = accColor || '#3b82f6';
      ctx.fillRect(facingRight ? 2 : -4, -13, 3, 3);

      // Pointed Wizard Hat
      ctx.fillStyle = primColor || '#7e22ce';
      // Hat Brim
      ctx.fillRect(-15, -17, 30, 4);
      // Hat Cone
      ctx.beginPath();
      ctx.moveTo(-11, -17);
      ctx.lineTo(6 + Math.sin(t * 3) * 2, -34);
      ctx.lineTo(11, -17);
      ctx.closePath();
      ctx.fill();

      // Star Buckle on Hat
      ctx.fillStyle = accColor || '#fde047';
      ctx.fillRect(-2, -20, 5, 5);

      // Floating Arcane Rune Orbs
      const orbAngle = t * 4;
      const orbX = Math.cos(orbAngle) * 18;
      const orbY = Math.sin(orbAngle) * 8 - 10;
      ctx.fillStyle = accColor || '#38bdf8';
      ctx.beginPath();
      ctx.arc(orbX, orbY, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'assassin': {
      // SILENT EDGE / CUSTOM SKIN
      // Twin Katana Sheaths on back
      ctx.strokeStyle = accColor || '#065f46';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-16, -20);
      ctx.lineTo(-4, 12);
      ctx.moveTo(-12, -22);
      ctx.lineTo(0, 10);
      ctx.stroke();

      // Body (Mesh / Armor)
      ctx.fillStyle = clothColor || '#064e3b';
      ctx.fillRect(-10, -8, 20, 18);
      ctx.fillStyle = primColor || '#047857';
      ctx.fillRect(-7, -5, 14, 12);

      // Cyber / Shinobi Head
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-10, -22, 20, 16);

      // Glowing Neon Visor / Mask
      ctx.fillStyle = primColor || '#10b981';
      ctx.fillRect(facingRight ? -2 : -8, -15, 10, 3);
      ctx.fillStyle = accColor || '#6ee7b7';
      ctx.fillRect(facingRight ? 1 : -5, -15, 4, 3);

      // Headband Ribbons / Scarf
      ctx.fillStyle = accColor || '#34d399';
      ctx.fillRect(-14 + Math.sin(t * 6) * 3, -18, 6, 3);
      break;
    }

    case 'alchemist': {
      // TOXIC BREWMASTER / CUSTOM SKIN
      // Apron & Shirt
      ctx.fillStyle = clothColor || '#4d7c0f';
      ctx.fillRect(-10, -8, 20, 18);
      ctx.fillStyle = primColor || '#713f12';
      ctx.fillRect(-7, -4, 14, 14);

      // Toxic Flask on belt
      ctx.fillStyle = accColor || '#84cc16';
      ctx.beginPath();
      ctx.arc(-8, 5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#bef264';
      ctx.fillRect(-9, -1, 2, 3);

      // Hat / Mask
      ctx.fillStyle = clothColor ? '#09090b' : '#1c1917';
      ctx.fillRect(-14, -18, 28, 4); // Hat brim
      ctx.fillRect(-10, -24, 20, 8); // Hat top

      // Beak / Respirator
      ctx.fillStyle = accColor ? '#f8fafc' : '#f5f5f4';
      ctx.beginPath();
      ctx.moveTo(facingRight ? 4 : -4, -16);
      ctx.lineTo(facingRight ? 16 : -16, -10);
      ctx.lineTo(facingRight ? 4 : -4, -8);
      ctx.closePath();
      ctx.fill();

      // Round Goggles / Lens
      ctx.fillStyle = accColor || '#d97706';
      ctx.beginPath();
      ctx.arc(facingRight ? 3 : -3, -13, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = primColor || '#22c55e'; // Green lens reflection
      ctx.beginPath();
      ctx.arc(facingRight ? 3 : -3, -13, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'paladin': {
      // SACRED BASTION / CUSTOM SKIN
      // Floating Halo / Aegis
      ctx.strokeStyle = accColor || '#fef08a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -30 + Math.sin(t * 4) * 2, 9, 3, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Heavy Body & Tabard
      ctx.fillStyle = clothColor || '#b45309';
      ctx.fillRect(-11, -8, 22, 18);
      ctx.fillStyle = primColor || '#f8fafc';
      ctx.fillRect(-6, -6, 12, 16); // Tabard

      // Holy Cross on Chest
      ctx.fillStyle = accColor || '#fbbf24';
      ctx.fillRect(-4, -2, 8, 3);
      ctx.fillRect(-2, -4, 4, 8);

      // Crusader Helm
      ctx.fillStyle = primColor || '#eab308';
      ctx.fillRect(-11, -22, 22, 16);
      ctx.fillStyle = accColor || '#fef08a';
      ctx.fillRect(-9, -20, 18, 4);

      // Cross Visor Slit
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-8, -14, 16, 3);
      ctx.fillRect(-1, -17, 3, 9);
      ctx.fillStyle = accColor || '#38bdf8'; // Holy eye glow
      ctx.fillRect(facingRight ? 1 : -6, -14, 5, 2);

      // Heavy Pauldrons
      ctx.fillStyle = clothColor || '#ca8a04';
      ctx.fillRect(-15, -8, 5, 9);
      ctx.fillRect(10, -8, 5, 9);
      break;
    }

    case 'gojo': {
      // SATORU GOJO / CUSTOM SKIN
      // Limitless Cyan Aura Pulsing Ring
      const auraPulse = Math.sin(t * 5) * 3;
      ctx.strokeStyle = accColor || 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -5, radius + 5 + auraPulse, 0, Math.PI * 2);
      ctx.stroke();

      // Cursed Energy Flow particles
      ctx.fillStyle = accColor || 'rgba(14, 165, 233, 0.6)';
      for (let i = 0; i < 3; i++) {
        const ang = t * 3 + (i * Math.PI * 2) / 3;
        const orbitR = radius + 6;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * orbitR, -5 + Math.sin(ang) * orbitR, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // High Uniform Body
      ctx.fillStyle = clothColor || '#0f172a';
      ctx.fillRect(-9, -8, 18, 18);
      ctx.fillStyle = primColor || '#1e293b';
      ctx.fillRect(-7, -4, 14, 12);

      // Button / Insignia
      ctx.fillStyle = accColor || '#fbbf24';
      ctx.beginPath();
      ctx.arc(facingRight ? 2 : -2, -2, 2, 0, Math.PI * 2);
      ctx.fill();

      // High Collar
      ctx.fillStyle = clothColor || '#090d16';
      ctx.fillRect(-10, -12, 20, 6);
      ctx.fillStyle = primColor || '#1e293b';
      ctx.fillRect(-8, -12, 16, 2);

      // Head Base (Pale Skin Tone)
      ctx.fillStyle = '#fce7f3';
      ctx.fillRect(-8, -22, 16, 12);

      // Headgear: Blindfold / Sunglasses / None
      if (headgear === 'sunglasses') {
        // Round Black Sunglasses
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(facingRight ? 2 : -4, -15, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-6, -16, 12, 1.5);
      } else if (headgear !== 'none') {
        // Iconic Black Blindfold
        ctx.fillStyle = '#020617';
        ctx.fillRect(-9, -19, 18, 7);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-9, -19, 18, 2);
      }

      // Glowing Six Eyes Azure glint
      ctx.fillStyle = accColor || '#38bdf8';
      ctx.fillRect(facingRight ? 1 : -6, -17, 4, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(facingRight ? 2 : -5, -16, 2, 1);

      // Spiky Snow-White / Custom Hair
      ctx.fillStyle = hairColor || '#f8fafc';
      ctx.fillRect(-9, -24, 18, 4);
      ctx.beginPath();
      ctx.moveTo(-10, -22);
      ctx.lineTo(-14, -28);
      ctx.lineTo(-8, -25);
      ctx.lineTo(-4, -31);
      ctx.lineTo(0, -26);
      ctx.lineTo(5, -31);
      ctx.lineTo(9, -25);
      ctx.lineTo(13, -28);
      ctx.lineTo(9, -22);
      ctx.closePath();
      ctx.fill();

      // Hair shading
      ctx.fillStyle = hairColor ? '#cbd5e1' : '#e2e8f0';
      ctx.fillRect(-8, -25, 4, 2);
      ctx.fillRect(2, -25, 4, 2);

      // Infinity Cursed Energy hands
      ctx.fillStyle = accColor || '#38bdf8';
      ctx.beginPath();
      ctx.arc(facingRight ? 10 : -10, 2, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'goku': {
      // SON GOKU / CUSTOM SKIN
      // Ki Aura Ring
      const kiPulse = Math.sin(t * 8) * 3;
      ctx.strokeStyle = accColor || 'rgba(250, 204, 21, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -6, radius + 6 + kiPulse, 0, Math.PI * 2);
      ctx.stroke();

      // Electric spark particles
      ctx.fillStyle = accColor || '#67e8f9';
      for (let i = 0; i < 3; i++) {
        const sparkAng = t * 6 + (i * Math.PI * 2) / 3;
        const sR = radius + 8;
        ctx.fillRect(Math.cos(sparkAng) * sR - 1.5, Math.sin(sparkAng) * sR - 6 - 1.5, 3, 3);
      }

      // Gi Body
      ctx.fillStyle = clothColor || '#f97316';
      ctx.fillRect(-9, -8, 18, 18);
      ctx.fillStyle = primColor || '#1e3a8a';
      ctx.fillRect(-5, -8, 10, 7); // Undershirt
      // Sash Belt
      ctx.fillStyle = primColor || '#1d4ed8';
      ctx.fillRect(-10, 5, 20, 4);

      // Muscular Arms & Wristbands
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(-12, -4, 4, 10);
      ctx.fillRect(8, -4, 4, 10);
      ctx.fillStyle = primColor || '#1d4ed8';
      ctx.fillRect(-12, 3, 4, 3);
      ctx.fillRect(8, 3, 4, 3);

      // Head Base
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(-8, -22, 16, 12);

      // Determined Eyes
      ctx.fillStyle = accColor || '#06b6d4';
      ctx.fillRect(facingRight ? 0 : -6, -15, 6, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(facingRight ? 1 : -5, -15, 2, 2);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(facingRight ? -1 : -7, -17, 8, 2);

      // Spiky Saiyan Hair
      ctx.fillStyle = hairColor || '#facc15';
      ctx.fillRect(-9, -24, 18, 4);
      ctx.beginPath();
      ctx.moveTo(-11, -22);
      ctx.lineTo(-16, -35);
      ctx.lineTo(-9, -28);
      ctx.lineTo(-4, -40);
      ctx.lineTo(1, -29);
      ctx.lineTo(7, -42);
      ctx.lineTo(11, -28);
      ctx.lineTo(17, -35);
      ctx.lineTo(11, -22);
      ctx.closePath();
      ctx.fill();

      // Hair Highlight Shading
      ctx.fillStyle = hairColor ? '#ffffff' : '#fef08a';
      ctx.fillRect(-6, -32, 4, 8);
      ctx.fillRect(4, -34, 4, 8);
      break;
    }

    case 'naruto': {
      // NARUTO / CUSTOM SKIN
      // Chakra Flame Aura
      const chakraPulse = Math.sin(t * 7) * 3.5;
      ctx.strokeStyle = accColor || 'rgba(249, 115, 22, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -6, radius + 5 + chakraPulse, 0, Math.PI * 2);
      ctx.stroke();

      // Tracksuit / Cloak Body
      ctx.fillStyle = clothColor || '#f97316';
      ctx.fillRect(-9, -8, 18, 18);
      ctx.fillStyle = primColor || '#18181b';
      ctx.fillRect(-9, -8, 6, 18);
      ctx.fillRect(3, -8, 6, 18);
      // Uzumaki Clan Spiral
      ctx.fillStyle = accColor || '#dc2626';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Head Base
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(-8, -22, 16, 12);

      // Whisker Marks on Cheeks
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-7, -13, 3, 1);
      ctx.fillRect(-7, -11, 3, 1);
      ctx.fillRect(4, -13, 3, 1);
      ctx.fillRect(4, -11, 3, 1);

      // Eyeshadow & Eyes
      ctx.fillStyle = primColor || '#f97316';
      ctx.fillRect(facingRight ? -1 : -7, -17, 8, 5);
      ctx.fillStyle = accColor || '#fef08a';
      ctx.fillRect(facingRight ? 0 : -6, -16, 6, 3);
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(facingRight ? 1 : -5, -15, 4, 1);

      // Forehead Protector
      ctx.fillStyle = clothColor || '#1e293b';
      ctx.fillRect(-9, -21, 18, 5);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-5, -20, 10, 3);
      ctx.fillStyle = '#475569';
      ctx.fillRect(-1, -19, 2, 1);

      // Spiky Hair
      ctx.fillStyle = hairColor || '#facc15';
      ctx.beginPath();
      ctx.moveTo(-10, -21);
      ctx.lineTo(-14, -30);
      ctx.lineTo(-7, -25);
      ctx.lineTo(-2, -32);
      ctx.lineTo(2, -26);
      ctx.lineTo(7, -33);
      ctx.lineTo(10, -26);
      ctx.lineTo(15, -29);
      ctx.lineTo(10, -21);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'luffy': {
      // MONKEY D. LUFFY / CUSTOM SKIN
      // Celestial Steam Cloud Ribbon
      const vaporWave = Math.sin(t * 5) * 3;
      ctx.strokeStyle = accColor || 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, -8 + vaporWave, 22, 9, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Shirt / Coat Body
      ctx.fillStyle = clothColor || '#f8fafc';
      ctx.fillRect(-9, -8, 18, 18);
      // Sash / Waist
      ctx.fillStyle = accColor || '#9333ea';
      ctx.fillRect(-10, 4, 20, 4);

      // Head Base
      ctx.fillStyle = '#fafaf9';
      ctx.fillRect(-8, -22, 16, 12);

      // Straw Hat hanging on back
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(facingRight ? -10 : 10, -6, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(facingRight ? -13 : 7, -6, 6, 2);

      // Joyboy Laughing Grin
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(facingRight ? 0 : -6, -11, 7, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(facingRight ? 1 : -5, -11, 5, 2);

      // Eyes & Brows
      ctx.fillStyle = accColor || '#ef4444';
      ctx.fillRect(facingRight ? 1 : -6, -16, 5, 3);
      ctx.fillStyle = hairColor || '#f8fafc';
      ctx.fillRect(facingRight ? 0 : -7, -19, 7, 2);

      // Hair
      ctx.fillStyle = hairColor || '#ffffff';
      ctx.beginPath();
      ctx.arc(-8, -24, 6, 0, Math.PI * 2);
      ctx.arc(0, -28, 7, 0, Math.PI * 2);
      ctx.arc(8, -24, 6, 0, Math.PI * 2);
      ctx.arc(-4, -20, 5, 0, Math.PI * 2);
      ctx.arc(4, -20, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'saitama': {
      // SAITAMA / CUSTOM SKIN
      // Flowing Cape
      ctx.fillStyle = accColor || '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-10, -6);
      ctx.lineTo(-20 + Math.sin(t * 6) * 4, 18);
      ctx.lineTo(-8, 18);
      ctx.lineTo(-6, -2);
      ctx.fill();

      // Jumpsuit Body
      ctx.fillStyle = primColor || '#eab308';
      ctx.fillRect(-9, -8, 18, 18);
      ctx.fillStyle = clothColor || '#ca8a04';
      ctx.fillRect(-7, -4, 14, 12);

      // Shoulder Buttons
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-8, -6, 2.5, 0, Math.PI * 2);
      ctx.arc(8, -6, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Belt
      ctx.fillStyle = accColor || '#dc2626';
      ctx.fillRect(-10, 5, 20, 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-3, 4, 6, 6);

      // Gloves
      ctx.fillStyle = accColor || '#b91c1c';
      ctx.fillRect(-12, -2, 4, 8);
      ctx.fillRect(8, -2, 4, 8);

      // Smooth Bald Head
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(0, -18, 9, 0, Math.PI * 2);
      ctx.fill();

      // Shiny Gleam
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.ellipse(-3, -23, 4, 2, -Math.PI / 6, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(facingRight ? 1 : -5, -17, 3, 3);
      ctx.fillRect(facingRight ? 2 : -4, -13, 2, 1);
      break;
    }

    case 'jinwoo': {
      // SUNG JIN-WOO / CUSTOM SKIN
      // Shadow Mist Tendrils rising from feet
      ctx.fillStyle = accColor || 'rgba(109, 40, 217, 0.45)';
      for (let i = 0; i < 4; i++) {
        const shadowWave = Math.sin(t * 6 + i) * 5;
        ctx.beginPath();
        ctx.ellipse(-10 + i * 7, 10 + shadowWave * 0.4, 4, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Trenchcoat Body
      ctx.fillStyle = clothColor || '#09090b';
      ctx.fillRect(-9, -8, 18, 20);
      ctx.fillStyle = primColor || '#18181b';
      ctx.fillRect(-7, -4, 14, 14);

      // Glowing Neon Rune Seams
      ctx.fillStyle = accColor || '#a855f7';
      ctx.fillRect(-1, -6, 2, 16);

      // Daggers Sheaths
      ctx.fillStyle = primColor || '#7c3aed';
      ctx.fillRect(-12, 0, 3, 10);
      ctx.fillRect(9, 0, 3, 10);

      // Head Base
      ctx.fillStyle = '#fce7f3';
      ctx.fillRect(-8, -22, 16, 12);

      // Glowing Eyes
      ctx.fillStyle = accColor || '#38bdf8';
      ctx.fillRect(facingRight ? 0 : -6, -16, 6, 3);
      ctx.fillStyle = primColor || '#c084fc';
      ctx.fillRect(facingRight ? 2 : -4, -16, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(facingRight ? 3 : -3, -15, 1.5, 1.5);

      // Hair
      ctx.fillStyle = hairColor || '#09090b';
      ctx.fillRect(-9, -24, 18, 5);
      ctx.beginPath();
      ctx.moveTo(-10, -22);
      ctx.lineTo(-14, -28);
      ctx.lineTo(-8, -26);
      ctx.lineTo(-4, -32);
      ctx.lineTo(0, -27);
      ctx.lineTo(6, -33);
      ctx.lineTo(10, -26);
      ctx.lineTo(14, -28);
      ctx.lineTo(10, -22);
      ctx.closePath();
      ctx.fill();

      // Hair highlights
      ctx.fillStyle = accColor || '#6d28d9';
      ctx.fillRect(-3, -31, 3, 2);
      ctx.fillRect(6, -32, 3, 2);
      break;
    }
  }

  ctx.restore();
}

/**
 * Draws distinct enemy sprites with individual weapons, silhouettes, and features.
 */
export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  enemy: Enemy,
  options: SpriteRenderOptions = {}
) {
  const { facingRight = enemy.facingRight, animTime = 0, isHit = false, scale = 1, alpha = 1 } = options;
  const t = animTime || Date.now() / 1000;
  const bob = Math.sin(t * 6 + enemy.x) * 1.5;

  ctx.save();
  ctx.translate(enemy.x, enemy.y + bob);
  ctx.scale(scale * (facingRight ? 1 : -1), scale);
  ctx.globalAlpha = alpha;

  if (isHit) {
    ctx.filter = 'brightness(2) contrast(1.5)';
  }

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, enemy.radius + 3 - bob, enemy.radius * 0.9, enemy.radius * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (enemy.type) {
    case 'goblin_gunner': {
      // Green skin body
      ctx.fillStyle = enemy.color || '#22c55e';
      ctx.fillRect(-9, -8, 18, 16);

      // Leather Vest
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-9, -5, 18, 10);

      // Head
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(-9, -20, 18, 13);

      // Red Bandana
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-10, -22, 20, 5);
      ctx.fillRect(-14 + Math.sin(t * 7) * 2, -19, 5, 4);

      // Long Goblin Ears
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(-9, -15);
      ctx.lineTo(-17, -20);
      ctx.lineTo(-9, -10);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, -15);
      ctx.lineTo(17, -20);
      ctx.lineTo(9, -10);
      ctx.fill();

      // Gold Earring
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-17, -18, 3, 3);

      // Glowing Eyes & Sharp Tooth
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(facingRight ? 0 : -6, -14, 5, 3);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(facingRight ? 2 : -4, -14, 2, 3);
      // Sharp Fang
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(facingRight ? 4 : -6, -8, 2, 3);

      // Blunderbuss gun in hand
      ctx.fillStyle = '#475569';
      ctx.fillRect(6, -4, 12, 5);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(16, -6, 4, 9); // Flared barrel
      break;
    }

    case 'skeleton_archer': {
      // Bleached Ribcage & Spine
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-6, -6, 12, 14);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-4, -4, 8, 2);
      ctx.fillRect(-4, 0, 8, 2);
      ctx.fillRect(-4, 4, 8, 2);

      // Skull
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-9, -20, 18, 14);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-6, -8, 12, 4); // Jaw

      // Glowing Sockets
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-6, -16, 5, 5);
      ctx.fillRect(2, -16, 5, 5);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(facingRight ? 4 : -4, -14, 2, 2);

      // Wooden Bow & Quiver
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(10, 0, 12, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();

      // Quiver arrows on back
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-10, -18, 3, 10);
      break;
    }

    case 'goblin_gunner': {
      // Realistic Goblin Gunner: Dark Leather Armor, Pointed Ears, Piercing Amber Eyes, Brass Flintlock Blunderbuss
      const goblinSkinGrad = ctx.createLinearGradient(0, -22, 0, 8);
      goblinSkinGrad.addColorStop(0, '#22c55e');
      goblinSkinGrad.addColorStop(0.6, '#16a34a');
      goblinSkinGrad.addColorStop(1, '#15803d');

      // Leather Tunic with Stitches
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-9, -6, 18, 16);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-7, -2, 14, 10);
      // Stitch cross
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(5, 0);
      ctx.stroke();

      // Head & Shaped Jaw
      ctx.fillStyle = goblinSkinGrad;
      ctx.beginPath();
      ctx.moveTo(-9, -20);
      ctx.lineTo(9, -20);
      ctx.lineTo(8, -8);
      ctx.lineTo(0, -4);
      ctx.lineTo(-8, -8);
      ctx.closePath();
      ctx.fill();

      // Crimson Pirate Bandana with Flowing Ties
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-10, -22, 20, 5);
      ctx.beginPath();
      ctx.moveTo(-10, -20);
      ctx.lineTo(-18 + Math.sin(t * 7) * 2, -18);
      ctx.lineTo(-14, -14);
      ctx.closePath();
      ctx.fill();

      // Realistic Long Pointed Goblin Ears
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(-9, -16);
      ctx.lineTo(-19, -22);
      ctx.lineTo(-9, -10);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, -16);
      ctx.lineTo(19, -22);
      ctx.lineTo(9, -10);
      ctx.fill();
      // Ear Inner Pink
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.moveTo(-10, -15);
      ctx.lineTo(-16, -19);
      ctx.lineTo(-10, -12);
      ctx.fill();

      // Gold Hoop Earring with Specular Shine
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(-17, -18, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Piercing Yellow Cunning Eyes & Bloodshot Iris
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(facingRight ? 1 : -7, -15, 6, 4);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(facingRight ? 3 : -5, -15, 2, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(facingRight ? 4 : -4, -14, 1, 1); // Glint

      // Sharp Protruding Lower Tusk Fang
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(facingRight ? 4 : -6, -6);
      ctx.lineTo(facingRight ? 5 : -7, -10);
      ctx.lineTo(facingRight ? 7 : -5, -6);
      ctx.fill();

      // Realistic Brass & Wood Flintlock Blunderbuss
      ctx.fillStyle = '#78350f';
      ctx.fillRect(facingRight ? 5 : -17, -4, 12, 5);
      // Steel Barrel
      const barrelGrad = ctx.createLinearGradient(0, -6, 0, 3);
      barrelGrad.addColorStop(0, '#94a3b8');
      barrelGrad.addColorStop(0.5, '#475569');
      barrelGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = barrelGrad;
      ctx.fillRect(facingRight ? 15 : -21, -6, 6, 9); // Flared bell barrel
      break;
    }

    case 'skeleton_archer': {
      // Realistic Skeleton Sniper: Bleached Bone Ribs, Dark Cloak Cowl, Glowing Amber Core Eyes, Recurve Bone Bow
      const boneGrad = ctx.createLinearGradient(0, -22, 0, 10);
      boneGrad.addColorStop(0, '#f8fafc');
      boneGrad.addColorStop(0.6, '#e2e8f0');
      boneGrad.addColorStop(1, '#cbd5e1');

      // Tattered Dark Archer Cowl
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-10, -24, 20, 6);
      ctx.fillRect(-11, -8, 22, 4);

      // Anatomical Ribcage & Spine
      ctx.fillStyle = boneGrad;
      ctx.fillRect(-6, -6, 12, 16);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-5, -4, 10, 2);
      ctx.fillRect(-5, 0, 10, 2);
      ctx.fillRect(-5, 4, 10, 2);

      // Skull Cranium & Temporal Bones
      ctx.fillStyle = boneGrad;
      ctx.beginPath();
      ctx.arc(0, -16, 9, 0, Math.PI * 2);
      ctx.fill();
      // Jawbone
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-5, -9, 10, 4);
      // Teeth ridges
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-4, -8, 8, 1);

      // Deep Shadow Eye Sockets with Glowing Soul Fire
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-6, -17, 5, 5);
      ctx.fillRect(1, -17, 5, 5);
      // Fiery Amber Soul Eyes
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(facingRight ? 3 : -5, -16, 2.5, 2.5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(facingRight ? 4 : -4, -15, 1, 1);

      // Recurve Bone Bow with Drawn String
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const bowX = facingRight ? 12 : -12;
      ctx.arc(bowX, 0, 14, facingRight ? -Math.PI / 3 : (2 * Math.PI) / 3, facingRight ? Math.PI / 3 : (4 * Math.PI) / 3);
      ctx.stroke();

      // Bowstring
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bowX, -12);
      ctx.lineTo(bowX - (facingRight ? 3 : -3), 0);
      ctx.lineTo(bowX, 12);
      ctx.stroke();
      break;
    }

    case 'boar_charger': {
      // Realistic Ferocious Armored Boar: Muscle Contours, Bristled Spine, Curved Ivory Tusks, Glowing Blood Eyes
      const boarGrad = ctx.createLinearGradient(0, -14, 0, 12);
      boarGrad.addColorStop(0, '#9a3412');
      boarGrad.addColorStop(0.5, '#78350f');
      boarGrad.addColorStop(1, '#451a03');

      // Heavy Muscular Boar Body
      ctx.fillStyle = boarGrad;
      ctx.beginPath();
      ctx.ellipse(0, -2, 19, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rigid Spiky Bristles along Spine
      ctx.fillStyle = '#451a03';
      for (let i = -14; i <= 6; i += 5) {
        ctx.beginPath();
        ctx.moveTo(i, -12);
        ctx.lineTo(i + 2.5, -20);
        ctx.lineTo(i + 5, -12);
        ctx.fill();
      }

      // Leather War Saddle / Armor Band
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(-6, -14, 12, 24);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-2, -13, 4, 3); // Metal rivet

      // Heavy Snout & Breathing Nostrils
      ctx.fillStyle = '#c2410c';
      ctx.beginPath();
      ctx.ellipse(facingRight ? 14 : -14, -4, 7, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#431407';
      ctx.fillRect(facingRight ? 16 : -18, -4, 3, 3);

      // Massive Curved Razor Ivory Tusks
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(facingRight ? 12 : -12, -2);
      ctx.quadraticCurveTo(facingRight ? 20 : -20, -14, facingRight ? 22 : -22, -12);
      ctx.lineTo(facingRight ? 10 : -10, -4);
      ctx.closePath();
      ctx.fill();

      // Blood-Enraged Glowing Eyes
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(facingRight ? 6 : -6, -8, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(facingRight ? 7 : -6, -8, 1, 1);
      break;
    }

    case 'alien_laser': {
      // Realistic Biomechanical Alien Droid: Metallic Hull, Glowing Cyan Lens with Specular Rings, Articulated Tendrils
      const alienWave = Math.sin(t * 6) * 4;

      // Articulated Cyber Tendrils with Nodes
      ctx.strokeStyle = '#7e22ce';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.quadraticCurveTo(-14 + alienWave, 16, -10, 24);
      ctx.moveTo(0, 8);
      ctx.quadraticCurveTo(alienWave, 18, 2, 26);
      ctx.moveTo(8, 6);
      ctx.quadraticCurveTo(14 - alienWave, 16, 12, 24);
      ctx.stroke();

      // Metallic Cyber Hull with Spherical Gradient
      const orbGrad = ctx.createRadialGradient(-4, -8, 2, 0, -4, 16);
      orbGrad.addColorStop(0, '#c084fc');
      orbGrad.addColorStop(0.6, '#7e22ce');
      orbGrad.addColorStop(1, '#3b0764');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(0, -4, 16, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Titanium Ring Housing
      ctx.strokeStyle = '#e9d5ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -4, 16, 0, Math.PI * 2);
      ctx.stroke();

      // Deep Optical Lens with Concentric Laser Apertures
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(facingRight ? 3 : -3, -4, 9, 0, Math.PI * 2);
      ctx.fill();

      // High-Powered Pulsing Laser Core
      const laserPulse = 1 + Math.sin(t * 12) * 0.2;
      const lensGrad = ctx.createRadialGradient(facingRight ? 4 : -4, -4, 1, facingRight ? 4 : -4, -4, 6 * laserPulse);
      lensGrad.addColorStop(0, '#ffffff');
      lensGrad.addColorStop(0.4, '#22d3ee');
      lensGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = lensGrad;
      ctx.beginPath();
      ctx.arc(facingRight ? 4 : -4, -4, 6 * laserPulse, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'slime': {
      // Realistic Translucent Toxic Slime: Glossy Droplet Surface, Refractive Highlights, Floating Acid Nucleus
      const wobbleX = 1 + Math.sin(t * 8) * 0.16;
      const wobbleY = 1 - Math.sin(t * 8) * 0.16;

      // Outer Translucent Jelly Gradient
      const slimeGrad = ctx.createRadialGradient(-3, -4, 2, 0, 0, 16);
      slimeGrad.addColorStop(0, '#6ee7b7');
      slimeGrad.addColorStop(0.6, '#10b981');
      slimeGrad.addColorStop(1, '#065f46');

      ctx.fillStyle = slimeGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16 * wobbleX, 13 * wobbleY, 0, 0, Math.PI * 2);
      ctx.fill();

      // Inner Floating Acid Gem Nucleus
      ctx.fillStyle = '#d1fae5';
      ctx.beginPath();
      ctx.arc(Math.sin(t * 4) * 2, -2 + Math.cos(t * 4) * 2, 5, 0, Math.PI * 2);
      ctx.fill();

      // Gloss Specular Highlight Arch
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-4 * wobbleX, -6 * wobbleY, 6, Math.PI * 0.9, Math.PI * 1.6);
      ctx.stroke();

      // Expressive Glowing Eyes
      ctx.fillStyle = '#064e3b';
      ctx.beginPath();
      ctx.arc(facingRight ? 5 : -5, -3, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(facingRight ? 6 : -4, -4, 1.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'shaman': {
      // Realistic Tribal Voodoo Shaman: Fur Robes, Weathered Ram Horns, Ancient Carved Bone Mask, Blazing Magic Staff
      const robeGrad = ctx.createLinearGradient(0, -6, 0, 14);
      robeGrad.addColorStop(0, '#ea580c');
      robeGrad.addColorStop(0.7, '#c2410c');
      robeGrad.addColorStop(1, '#7c2d12');

      ctx.fillStyle = robeGrad;
      ctx.fillRect(-10, -6, 20, 18);
      // Fur Collar
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-12, -8, 24, 5);

      // Ancient Bone Mask with Cracks
      const maskGrad = ctx.createLinearGradient(0, -22, 0, -6);
      maskGrad.addColorStop(0, '#fef08a');
      maskGrad.addColorStop(1, '#fde047');
      ctx.fillStyle = maskGrad;
      ctx.fillRect(-9, -20, 18, 14);

      // Weathered Curved Ram Horns with Ridges
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.moveTo(-8, -18);
      ctx.quadraticCurveTo(-20, -30, -12, -36);
      ctx.quadraticCurveTo(-14, -22, -6, -18);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, -18);
      ctx.quadraticCurveTo(20, -30, 12, -36);
      ctx.quadraticCurveTo(14, -22, 6, -18);
      ctx.fill();

      // Glowing Cursed Eye Sockets
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-6, -16, 5, 5);
      ctx.fillRect(1, -16, 5, 5);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(facingRight ? 3 : -5, -15, 3, 3);

      // Gnarled Wooden Staff with Blazing Fire Core
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(14, -26);
      ctx.lineTo(14, 14);
      ctx.stroke();

      // Blazing Staff Orb with Pulsing Aura
      const staffOrbGrad = ctx.createRadialGradient(14, -26, 1, 14, -26, 8);
      staffOrbGrad.addColorStop(0, '#ffffff');
      staffOrbGrad.addColorStop(0.4, '#f97316');
      staffOrbGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = staffOrbGrad;
      ctx.beginPath();
      ctx.arc(14, -26, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'shadow_soldier': {
      // SHADOW MONARCH SUMMON (IGRIS / SHADOW KNIGHT):
      // Dark Obsidian Knight Armor with Purple Shadow Energy Flow, Glowing Electric Purple Visor Slit
      drawShadowSoldier(ctx, enemy, t, facingRight);
      break;
    }

    // --- LEVEL 1 BOSSES ---
    case 'boss_treant': {
      drawBossTreant(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_golem': {
      drawBossGolem(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_grand_knight': {
      drawBossGrandKnight(ctx, enemy, t, facingRight);
      break;
    }

    // --- LEVEL 2 BOSSES ---
    case 'boss_salamander': {
      drawBossSalamander(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_drake': {
      drawBossDrake(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_madara': {
      drawBossMadara(ctx, enemy, t, facingRight);
      break;
    }

    // --- LEVEL 3 BOSSES ---
    case 'boss_yeti': {
      drawBossYeti(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_cryo_empress': {
      drawBossCryoEmpress(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_sephiroth': {
      drawBossSephiroth(ctx, enemy, t, facingRight);
      break;
    }

    // --- LEVEL 4 BOSSES ---
    case 'boss_cyber_assassin': {
      drawBossCyberAssassin(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_heavy_mech': {
      drawBossHeavyMech(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_dio': {
      drawBossDio(ctx, enemy, t, facingRight);
      break;
    }

    // --- LEVEL 5 BOSSES ---
    case 'boss_astral_archon': {
      drawBossAstralArchon(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_void_emperor': {
      drawBossVoidEmperor(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_sukuna': {
      drawBossSukuna(ctx, enemy, t, facingRight);
      break;
    }

    // --- SPECIAL / SECRET BOSSES ---
    case 'boss_devil_snare': {
      drawBossDevilSnare(ctx, enemy, t);
      break;
    }
    case 'boss_vader': {
      drawBossVader(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_kenjaku': {
      drawBossKenjaku(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_mahito': {
      drawBossMahito(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_toji': {
      drawBossToji(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_pain': {
      drawBossPain(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_itachi': {
      drawBossItachi(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_obito': {
      drawBossObito(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_boba': {
      drawBossBoba(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_inquisitor': {
      drawBossInquisitor(ctx, enemy, t, facingRight);
      break;
    }
    case 'boss_stormtrooper': {
      drawBossStormtrooper(ctx, enemy, t, facingRight);
      break;
    }
  }

  ctx.restore();
}

/**
 * SUMMON: Shadow Soldier (Shadow Monarch Army)
 */
export function drawShadowSoldier(
  ctx: CanvasRenderingContext2D,
  soldier: Enemy | { radius: number; color?: string },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Purple Shadow Mist Aura
  ctx.fillStyle = 'rgba(147, 51, 234, 0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark Obsidian Plate Armor
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-8, -8, 16, 18);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(-6, -4, 12, 12);

  // Helmet with Purple Shadow Plume
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-8, -20, 16, 14);

  // Long flowing purple shadow plume
  ctx.fillStyle = '#9333ea';
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.quadraticCurveTo(-14 + Math.sin(t * 8) * 4, -32, -8, -14);
  ctx.fill();

  // Glowing Electric Violet Eye Slit
  ctx.fillStyle = '#c084fc';
  ctx.fillRect(facingRight ? 0 : -5, -14, 5, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(facingRight ? 1 : -4, -14, 2, 2);

  // Shadow Broadsword
  ctx.fillStyle = '#18181b';
  ctx.fillRect(facingRight ? 7 : -10, -18, 3, 24);
  ctx.fillStyle = '#a855f7';
  ctx.fillRect(facingRight ? 6 : -11, -6, 5, 2); // Guard
}

/**
 * BOSS: Ryomen Sukuna (The King of Curses - Final Boss)
 */
export function drawBossSukuna(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // 1. Malevolent Shrine Domain Expansion Slicing Aura (Deep Crimson & Black Miasma)
  const slashPulse = Math.sin(t * 8) * 6;
  const domainGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 48 + slashPulse);
  domainGrad.addColorStop(0, 'rgba(220, 38, 38, 0.25)');
  domainGrad.addColorStop(0.7, 'rgba(153, 27, 27, 0.45)');
  domainGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = domainGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 48 + slashPulse, 0, Math.PI * 2);
  ctx.fill();

  // Malevolent Shrine Dismantle Razor Slices Orbiting
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const ang = t * 3.5 + (i * Math.PI) / 3;
    const orbitR = 38 + Math.sin(t * 5 + i) * 6;
    const sx = Math.cos(ang) * orbitR;
    const sy = Math.sin(ang) * (orbitR * 0.75);
    ctx.strokeStyle = i % 2 === 0 ? '#ef4444' : '#991b1b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(sx, sy, 10, ang - 0.7, ang + 0.7);
    ctx.stroke();

    // Slicing Spark
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2. Flowing Traditional Jujutsu Kimono with Silk Gradients & Shadowed Folds
  const kimonoGrad = ctx.createLinearGradient(-18, -14, 18, 28);
  kimonoGrad.addColorStop(0, '#f8fafc');
  kimonoGrad.addColorStop(0.3, '#e2e8f0');
  kimonoGrad.addColorStop(0.7, '#cbd5e1');
  kimonoGrad.addColorStop(1, '#94a3b8');

  // Outer Kimono Body
  ctx.fillStyle = kimonoGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.lineTo(18, -14);
  ctx.lineTo(22, 28);
  ctx.lineTo(-22, 28);
  ctx.closePath();
  ctx.fill();

  // Kimono Fabric Fold Creases
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.lineTo(-6, 26);
  ctx.moveTo(16, -8);
  ctx.lineTo(6, 26);
  ctx.stroke();

  // Flowing Martial Scarf / Drape on Shoulders
  const scarfGrad = ctx.createLinearGradient(-22, -14, 22, -2);
  scarfGrad.addColorStop(0, '#1e1b4b');
  scarfGrad.addColorStop(0.5, '#0f172a');
  scarfGrad.addColorStop(1, '#020617');
  ctx.fillStyle = scarfGrad;
  ctx.fillRect(-22, -14, 44, 8);

  // 3. Heavy Rope Obi Sash Belt (Black & Crimson Cord with Tassels)
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-20, 10, 40, 7);
  // Crimson rope twist details
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, 13);
  ctx.lineTo(18, 13);
  ctx.stroke();
  // Central Heavy Knot & Hanging Tassels
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(-5, 9, 10, 10);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-3, 19, 3, 8);
  ctx.fillRect(1, 19, 3, 8);

  // 4. Exposed Muscular Chest with Realistic Anatomical Shading & Curse Tattoos
  const chestSkinGrad = ctx.createLinearGradient(0, -14, 0, 10);
  chestSkinGrad.addColorStop(0, '#fed7aa');
  chestSkinGrad.addColorStop(0.5, '#ffedd5');
  chestSkinGrad.addColorStop(1, '#fdba74');

  ctx.fillStyle = chestSkinGrad;
  ctx.beginPath();
  ctx.moveTo(-11, -14);
  ctx.lineTo(11, -14);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();

  // Pectoral and Clavicle Shadows
  ctx.strokeStyle = '#ea580c';
  ctx.lineWidth = 1;
  ctx.beginPath();
  // Clavicle
  ctx.moveTo(-8, -12);
  ctx.lineTo(8, -12);
  // Sternum line
  ctx.moveTo(0, -12);
  ctx.lineTo(0, 8);
  // Pec curves
  ctx.moveTo(-7, -4);
  ctx.lineTo(-1, -1);
  ctx.moveTo(7, -4);
  ctx.lineTo(1, -1);
  ctx.stroke();

  // Iconic Symmetrical Black Curse Tattoo Markings on Chest & Arms
  ctx.fillStyle = '#09090b';
  // Central sternum diamond & bars
  ctx.fillRect(-6, -7, 12, 2.5);
  ctx.fillRect(-4, -2, 8, 2.5);
  ctx.fillRect(-2, 3, 4, 3);
  // Shoulder curse stripes
  ctx.fillRect(-22, -12, 6, 12);
  ctx.fillRect(16, -12, 6, 12);
  ctx.fillRect(-20, -6, 3, 8);
  ctx.fillRect(17, -6, 3, 8);

  // 5. Realistic Head & Face with Jawline, 4 Glowing Crimson Eyes, Curse Tattoos
  const faceSkinGrad = ctx.createLinearGradient(0, -34, 0, -14);
  faceSkinGrad.addColorStop(0, '#fed7aa');
  faceSkinGrad.addColorStop(1, '#fdba74');

  ctx.fillStyle = faceSkinGrad;
  // Shaped jaw and cheeks
  ctx.beginPath();
  ctx.moveTo(-12, -32);
  ctx.lineTo(12, -32);
  ctx.lineTo(11, -18);
  ctx.lineTo(0, -13); // Defined chin
  ctx.lineTo(-11, -18);
  ctx.closePath();
  ctx.fill();

  // Facial Curse Tattoos (Forehead crescent, eye bands, cheek claw slits)
  ctx.fillStyle = '#09090b';
  // Forehead band
  ctx.fillRect(-10, -32, 20, 3);
  ctx.fillRect(-3, -29, 6, 3);
  // Eye sockets & cheek slash tattoos
  ctx.fillRect(-11, -22, 3, 7);
  ctx.fillRect(8, -22, 3, 7);
  ctx.fillRect(-2, -26, 4, 2);

  // 4 Glowing Cursed Eyes (Black Sclera + Glowing Blood-Red Irises + Gold Pupils)
  // Eye Sclera (Black Curse)
  ctx.fillStyle = '#020617';
  ctx.fillRect(facingRight ? 1 : -9, -25, 8, 4); // Primary eye socket
  ctx.fillRect(facingRight ? 0 : -8, -20, 6, 3); // Secondary under-eye socket

  // Primary Crimson Glowing Iris
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(facingRight ? 3 : -7, -25, 5, 4);
  // Gold Cursed Core Specular Glint
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(facingRight ? 5 : -5, -24, 2, 2);

  // Secondary Under-Eye Crimson Slit
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(facingRight ? 2 : -6, -20, 4, 2);
  ctx.fillStyle = '#f87171';
  ctx.fillRect(facingRight ? 3 : -5, -20, 2, 1.5);

  // Menacing Smirk Mouth with Sharp Vampire Fangs
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(-5, -16, 10, 2.5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(facingRight ? 2 : -4, -16, 2, 2); // Sharp fang

  // 6. Layered Spiky Pinkish-Mauve Hair with Dark Shadow Roots & Specular Gloss
  const hairGrad = ctx.createLinearGradient(0, -48, 0, -30);
  hairGrad.addColorStop(0, '#f472b6');
  hairGrad.addColorStop(0.5, '#ec4899');
  hairGrad.addColorStop(1, '#831843');

  ctx.fillStyle = hairGrad;
  // Hair base cap
  ctx.fillRect(-13, -36, 26, 6);

  // Wild spiky hair clumps
  ctx.beginPath();
  ctx.moveTo(-14, -30);
  ctx.lineTo(-22, -44);
  ctx.lineTo(-14, -38);
  ctx.lineTo(-8, -50);
  ctx.lineTo(-1, -40);
  ctx.lineTo(7, -50);
  ctx.lineTo(13, -38);
  ctx.lineTo(22, -44);
  ctx.lineTo(14, -30);
  ctx.closePath();
  ctx.fill();

  // Dark Hair Roots / Undercut
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-12, -34, 24, 3);
  ctx.fillRect(-18, -42, 4, 3);
  ctx.fillRect(14, -42, 4, 3);

  // Bright Hair Specular Strand Highlights
  ctx.strokeStyle = '#fbcfe8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-6, -46);
  ctx.lineTo(-2, -38);
  ctx.moveTo(5, -46);
  ctx.lineTo(2, -38);
  ctx.stroke();

  // 7. Dual Energy Hands: Left Hand Cleave/Dismantle Ring & Right Hand Fuga Fire Arrow
  // Left Hand: Crimson Cursed Cleave Spark
  const leftHandX = facingRight ? -22 : 22;
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(leftHandX, 4, 8 + Math.sin(t * 10) * 2, 0, Math.PI * 2);
  ctx.stroke();

  // Right Hand: FUGA Flaming Fire Arrow
  const rightHandX = facingRight ? 24 : -24;
  const fireGrad = ctx.createRadialGradient(rightHandX, 2, 1, rightHandX, 2, 9);
  fireGrad.addColorStop(0, '#ffffff');
  fireGrad.addColorStop(0.3, '#fde047');
  fireGrad.addColorStop(0.7, '#ea580c');
  fireGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = fireGrad;
  ctx.beginPath();
  ctx.arc(rightHandX, 2, 9 + Math.sin(t * 12) * 2, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * BOSS: Darth Vader (Dark Lord of the Sith)
 */
export function drawBossVader(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Dark Side Crimson Force Field Aura
  const forcePulse = Math.sin(t * 6) * 4;
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 36 + forcePulse, 0, Math.PI * 2);
  ctx.stroke();

  // Imperial Heavy Cape
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.moveTo(-18, -10);
  ctx.lineTo(-32 + Math.sin(t * 4) * 4, 30);
  ctx.lineTo(-10, 32);
  ctx.lineTo(-6, -4);
  ctx.fill();

  // Sith Obsidian Armor & Ribbed Tunic
  ctx.fillStyle = '#18181b';
  ctx.fillRect(-18, -12, 36, 36);
  ctx.fillStyle = '#27272a';
  ctx.fillRect(-14, -8, 28, 30);

  // Chest Computer Life-Support System Box
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-8, -4, 16, 12);
  ctx.fillStyle = '#ef4444'; // Red light
  ctx.fillRect(-6, -2, 4, 3);
  ctx.fillStyle = '#22c55e'; // Green light
  ctx.fillRect(2, -2, 4, 3);
  ctx.fillStyle = '#38bdf8'; // Blue switches
  ctx.fillRect(-6, 3, 12, 2);

  // Imperial Belt & Silver Buckles
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-16, 10, 32, 6);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-4, 9, 8, 8);

  // Iconic Sith Great Helmet & Triangular Breath Mask
  ctx.fillStyle = '#09090b';
  // Helmet Dome Flare
  ctx.beginPath();
  ctx.moveTo(-18, -16);
  ctx.lineTo(-14, -38);
  ctx.lineTo(0, -42);
  ctx.lineTo(14, -38);
  ctx.lineTo(18, -16);
  ctx.closePath();
  ctx.fill();

  // Helmet Ridge & Eyebrow Brow
  ctx.fillStyle = '#27272a';
  ctx.fillRect(-12, -26, 24, 4);

  // Angular Sith Eye Lenses
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(facingRight ? 1 : -8, -25, 7, 4);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(facingRight ? 3 : -6, -24, 3, 2);

  // Triangular Respirator Breath Grill
  ctx.fillStyle = '#3f3f46';
  ctx.beginPath();
  ctx.moveTo(-5, -20);
  ctx.lineTo(5, -20);
  ctx.lineTo(0, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#71717a';
  ctx.fillRect(-3, -17, 6, 2);

  // Glowing Crimson Sith Lightsaber
  const saberLength = 48;
  const saberHandX = facingRight ? 20 : -20;
  const saberHandY = 4;
  // Hilt
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(saberHandX - 2, saberHandY - 6, 4, 12);
  // Red Laser Blade Glow
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(saberHandX, saberHandY - 6);
  ctx.lineTo(saberHandX + (facingRight ? 12 : -12), saberHandY - 6 - saberLength);
  ctx.stroke();
  // Core White Blade
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(saberHandX, saberHandY - 6);
  ctx.lineTo(saberHandX + (facingRight ? 12 : -12), saberHandY - 6 - saberLength);
  ctx.stroke();
}

/**
 * BOSS: Madara Uchiha (Ghost of the Uchiha)
 */
export function drawBossMadara(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Susanoo Ethereal Blue Ribcage Aura
  const susanooPulse = Math.sin(t * 6) * 5;
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -4, 40 + susanooPulse, 0, Math.PI * 2);
  ctx.stroke();

  // Floating Ethereal Susanoo Ribs
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, i * 12, 38, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  }

  // Segmented Crimson Edo Tensei Samurai Armor Plates
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(-18, -12, 36, 36);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(-14, -8, 28, 28);

  // Black Undersuit & High Collar
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-8, -16, 16, 8);

  // Heavy Crimson Shoulder Pauldrons
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(-24, -14, 8, 14);
  ctx.fillRect(16, -14, 8, 14);

  // Head Base (Pale Edo Tensei Skin)
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(-10, -28, 20, 16);

  // Glowing Eternal Mangekyo Sharingan & Rinnegan Eyes
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(facingRight ? 1 : -7, -22, 6, 3);
  ctx.fillStyle = '#818cf8'; // Rinnegan purple pupil
  ctx.fillRect(facingRight ? 2 : -6, -22, 3, 3);

  // Wild Long Spiky Jet-Black Uchiha Mane Hair
  ctx.fillStyle = '#09090b';
  // Base hair block
  ctx.fillRect(-16, -34, 32, 10);
  // Massive wild spikes spreading backwards and upwards
  ctx.beginPath();
  ctx.moveTo(-16, -26);
  ctx.lineTo(-26, -38);
  ctx.lineTo(-18, -34);
  ctx.lineTo(-12, -48);
  ctx.lineTo(-4, -38);
  ctx.lineTo(4, -50);
  ctx.lineTo(10, -38);
  ctx.lineTo(20, -46);
  ctx.lineTo(16, -34);
  ctx.lineTo(26, -36);
  ctx.lineTo(16, -26);
  ctx.closePath();
  ctx.fill();

  // Gunbai War Fan on Back
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(facingRight ? -16 : 16, 0, 8, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2;
  ctx.stroke();
}

/**
 * BOSS: Sephiroth (The One-Winged Angel)
 */
export function drawBossSephiroth(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Towering Single Black Angel Wing (Arching over his back)
  const wingFlap = Math.sin(t * 4) * 4;
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.moveTo(facingRight ? -10 : 10, -10);
  ctx.quadraticCurveTo(facingRight ? -45 : 45, -55 + wingFlap, facingRight ? -30 : 30, -75 + wingFlap);
  ctx.quadraticCurveTo(facingRight ? -50 : 50, -30, facingRight ? -40 : 40, 10);
  ctx.lineTo(facingRight ? -10 : 10, 0);
  ctx.closePath();
  ctx.fill();

  // Dark Green Mako Flare Aura
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -4, 38, 0, Math.PI * 2);
  ctx.stroke();

  // Black Leather Trenchcoat with Exposed Chest
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-16, -10, 32, 36);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-12, -6, 24, 30);

  // Exposed Pale Chest & Crossed Straps
  ctx.fillStyle = '#fce7f3';
  ctx.beginPath();
  ctx.moveTo(-6, -10);
  ctx.lineTo(6, -10);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();

  // Silver Pauldrons
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-22, -12, 8, 10);
  ctx.fillRect(14, -12, 8, 10);

  // Head Base (Pale Skin Tone)
  ctx.fillStyle = '#fce7f3';
  ctx.fillRect(-10, -28, 20, 16);

  // Glowing Cyan Mako Cat-Slit Eyes
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(facingRight ? 1 : -7, -22, 6, 3);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(facingRight ? 3 : -5, -23, 2, 5); // Slit pupil

  // Iconic Long Waist-Length Silver Hair
  ctx.fillStyle = '#e2e8f0';
  // Bangs on front
  ctx.fillRect(-12, -32, 24, 8);
  ctx.fillRect(facingRight ? 6 : -10, -26, 4, 16); // Front bangs
  // Long silver flowing locks reaching down back
  ctx.beginPath();
  ctx.moveTo(-14, -30);
  ctx.lineTo(-24 + Math.sin(t * 5) * 4, 25);
  ctx.lineTo(-12, 30);
  ctx.lineTo(-8, -20);
  ctx.fill();

  // Massive 8-foot Masamune Nodachi Blade
  const bladeX = facingRight ? 24 : -24;
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(bladeX, 10);
  ctx.lineTo(bladeX + (facingRight ? 16 : -16), -65);
  ctx.stroke();
  // Gold Tsuba Crossguard
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(bladeX - 3, 6, 6, 4);
}

/**
 * BOSS: DIO (The World - Stardust Crusaders)
 */
export function drawBossDio(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Golden Stand Aura of The World & Menacing Japanese Characters (ゴゴゴ)
  const standPulse = Math.sin(t * 8) * 4;
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.65)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -4, 40 + standPulse, 0, Math.PI * 2);
  ctx.stroke();

  // Floating Time-Stop Clock Cogwheel Sparks
  for (let i = 0; i < 4; i++) {
    const cogAng = t * 3 + (i * Math.PI) / 2;
    const cx = Math.cos(cogAng) * 44;
    const cy = Math.sin(cogAng) * 44 - 4;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx - 2, cy - 2, 4, 4);
  }

  // Iconic Yellow Jacket & Tight Black Undersuit
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-16, -10, 32, 36);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-10, -6, 20, 26); // Black sleeveless chest top

  // Green Heart Belt Buckle & Knee Pads
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(-2, 12, 3, 0, Math.PI * 2);
  ctx.arc(2, 12, 3, 0, Math.PI * 2);
  ctx.lineTo(0, 18);
  ctx.fill();

  // Head Base (Pale Vampire Skin)
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(-10, -28, 20, 16);

  // Piercing Ruby Red Vampire Eyes
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(facingRight ? 1 : -7, -22, 6, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(facingRight ? 3 : -5, -22, 2, 2);

  // Vampire Fang Smirk
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-4, -14, 8, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(facingRight ? 1 : -3, -14, 2, 3); // Sharp fang

  // Green Heart Headband
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(-11, -29, 22, 4);
  ctx.beginPath();
  ctx.arc(facingRight ? 2 : -2, -29, 3, 0, Math.PI * 2);
  ctx.fill();

  // Wild Golden Vampire Hair
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(-12, -26);
  ctx.lineTo(-20, -38);
  ctx.lineTo(-12, -34);
  ctx.lineTo(-6, -46);
  ctx.lineTo(0, -36);
  ctx.lineTo(6, -48);
  ctx.lineTo(12, -34);
  ctx.lineTo(20, -40);
  ctx.lineTo(14, -26);
  ctx.closePath();
  ctx.fill();

  // Knives Fan in Hand (Throwing Knives)
  ctx.fillStyle = '#cbd5e1';
  for (let i = -1; i <= 1; i++) {
    const kx = (facingRight ? 18 : -18) + i * 4;
    const ky = 4 + i * 3;
    ctx.fillRect(kx, ky - 8, 2, 12);
  }
}

/**
 * BOSS 1: Grand Knight
 */
export function drawBossGrandKnight(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Heavy Royal Blue Cape
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.moveTo(-20, -10);
  ctx.lineTo(-38 + Math.sin(t * 4) * 6, 32);
  ctx.lineTo(-10, 32);
  ctx.lineTo(-6, -4);
  ctx.fill();

  // Colossal Steel Plate Armor
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(-22, -16, 44, 36);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(-18, -10, 36, 26);

  // Gold Royal Trim & Crest
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-24, 10, 48, 6);
  ctx.fillRect(-5, -14, 10, 20); // Gold cross

  // Great Helm
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-20, -42, 40, 28);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-18, -40, 36, 8);

  // Towering Fiery Red Crest Plume
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(-10, -42);
  ctx.quadraticCurveTo(0, -64 + Math.sin(t * 6) * 4, 18, -42);
  ctx.fill();

  // Glowing Visor Eyes
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-16, -28, 32, 6);
  ctx.fillStyle = '#ef4444'; // Menacing red eye slit
  ctx.fillRect(facingRight ? 2 : -12, -27, 10, 4);

  // Massive Pauldrons
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-30, -18, 10, 18);
  ctx.fillRect(20, -18, 10, 18);

  // Tower Shield
  ctx.fillStyle = '#1e40af';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.fillRect(-32, -6, 16, 32);
  ctx.strokeRect(-32, -6, 16, 32);

  // Grand Claymore Sword
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(18, -36, 7, 56);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(14, 12, 15, 6); // Crossguard
}

/**
 * BOSS 2: Devil's Snare
 */
export function drawBossDevilSnare(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000
) {
  // Thorny Vine Tentacles
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const wave = Math.sin(t * 4 + i) * 12;
    const vx = Math.cos(ang) * 44 + wave;
    const vy = Math.sin(ang) * 44 + wave;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(vx * 0.6, vy * 0.6 - 15, vx, vy);
    ctx.stroke();

    // Spore Bulb on tips
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(vx, vy, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Giant Carnivorous Bulb & Petals
  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();

  // Toxic Core Petals
  ctx.fillStyle = '#15803d';
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + t * 0.5;
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * 20, Math.sin(ang) * 20, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Snapping Jaws
  ctx.fillStyle = '#450a0a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 12 + Math.sin(t * 5) * 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sharp Yellow Thorns/Teeth
  ctx.fillStyle = '#fef08a';
  for (let i = -10; i <= 10; i += 5) {
    ctx.fillRect(i, -6, 2, 4);
    ctx.fillRect(i, 2, 2, 4);
  }

  // Evil Eye Pods
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(-10, -12, 4, 0, Math.PI * 2);
  ctx.arc(10, -12, 4, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * BOSS 3: Void Emperor
 */
export function drawBossVoidEmperor(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Cosmic Starry Aura Wings
  const wingSpread = Math.sin(t * 3) * 6;
  ctx.fillStyle = 'rgba(88, 28, 135, 0.4)';
  ctx.beginPath();
  ctx.moveTo(-45 - wingSpread, -30);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-40 - wingSpread, 30);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(45 + wingSpread, -30);
  ctx.lineTo(10, 0);
  ctx.lineTo(40 + wingSpread, 30);
  ctx.closePath();
  ctx.fill();

  // Dark Void Mantle
  ctx.fillStyle = '#0f0728';
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Obsidian Crown Horns
  ctx.fillStyle = '#581c87';
  ctx.beginPath();
  ctx.moveTo(-20, -26);
  ctx.lineTo(-32, -54);
  ctx.lineTo(-12, -34);
  ctx.lineTo(0, -58);
  ctx.lineTo(12, -34);
  ctx.lineTo(32, -54);
  ctx.lineTo(20, -26);
  ctx.closePath();
  ctx.fill();

  // Orbiting Void Crystals
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + t * 2;
    const cx = Math.cos(ang) * 44;
    const cy = Math.sin(ang) * 22;
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx + 4, cy);
    ctx.lineTo(cx, cy + 6);
    ctx.lineTo(cx - 4, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing Void Core Eye
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(0, -6, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(facingRight ? 2 : -2, -6, 5, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * BOSS: Ancient Treant Guardian (Level 1 Stage 1)
 */
export function drawBossTreant(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Swirling Emerald Spore Aura
  const sporePulse = Math.sin(t * 5) * 4;
  ctx.strokeStyle = 'rgba(34, 197, 94, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -4, 38 + sporePulse, 0, Math.PI * 2);
  ctx.stroke();

  // Floating Pollen Spore Particles
  for (let i = 0; i < 4; i++) {
    const ang = t * 2 + (i * Math.PI) / 2;
    const px = Math.cos(ang) * (42 + Math.sin(t * 4 + i) * 6);
    const py = Math.sin(ang) * (36 + Math.cos(t * 4 + i) * 6) - 4;
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gnarled Wooden Root Base
  ctx.fillStyle = '#3b1d07';
  ctx.beginPath();
  ctx.moveTo(-22, 28);
  ctx.lineTo(-30, 36);
  ctx.lineTo(-14, 34);
  ctx.lineTo(0, 38);
  ctx.lineTo(14, 34);
  ctx.lineTo(30, 36);
  ctx.lineTo(22, 28);
  ctx.closePath();
  ctx.fill();

  // Ancient Hollow Oak Bark Trunk Body
  const barkGrad = ctx.createLinearGradient(-22, -18, 22, 30);
  barkGrad.addColorStop(0, '#542d10');
  barkGrad.addColorStop(0.5, '#451a03');
  barkGrad.addColorStop(1, '#271003');
  ctx.fillStyle = barkGrad;
  ctx.beginPath();
  ctx.moveTo(-22, -18);
  ctx.lineTo(22, -18);
  ctx.lineTo(26, 28);
  ctx.lineTo(-26, 28);
  ctx.closePath();
  ctx.fill();

  // Overgrown Moss Patches on Trunk
  ctx.fillStyle = '#15803d';
  ctx.fillRect(-18, 2, 12, 8);
  ctx.fillRect(4, 12, 16, 6);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(-14, 4, 6, 4);

  // Glowing Ancient Emerald Runes carved in wood
  ctx.fillStyle = '#4ade80';
  ctx.shadowColor = '#22c55e';
  ctx.shadowBlur = 8;
  ctx.fillRect(-8, 6, 16, 2);
  ctx.fillRect(-1, 0, 3, 16);
  ctx.shadowBlur = 0;

  // Massive Branch Arms
  ctx.fillStyle = '#451a03';
  // Left arm / Root cudgel
  ctx.fillRect(-34, -4, 12, 26);
  ctx.fillStyle = '#15803d';
  ctx.fillRect(-36, 16, 16, 8);
  // Right branch arm
  ctx.fillStyle = '#451a03';
  ctx.fillRect(22, -4, 12, 26);

  // Wooden Head Face with Bark Brow
  ctx.fillStyle = '#542d10';
  ctx.fillRect(-18, -36, 36, 20);
  ctx.fillStyle = '#271003';
  ctx.fillRect(-14, -26, 28, 8); // Hollow eye cavity

  // Piercing Glowing Emerald Eyes
  ctx.fillStyle = '#22c55e';
  ctx.shadowColor = '#4ade80';
  ctx.shadowBlur = 10;
  ctx.fillRect(facingRight ? 2 : -10, -25, 8, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(facingRight ? 5 : -7, -24, 3, 3);
  ctx.shadowBlur = 0;

  // Antler-like Crown of Spreading Oak Branches & Animated Emerald Leaves
  const leafWave = Math.sin(t * 6) * 3;
  ctx.fillStyle = '#3b1d07';
  // Left Branch Horn
  ctx.beginPath();
  ctx.moveTo(-12, -36);
  ctx.lineTo(-28, -52 + leafWave * 0.5);
  ctx.lineTo(-20, -42);
  ctx.lineTo(-32, -60 + leafWave);
  ctx.lineTo(-8, -44);
  ctx.closePath();
  ctx.fill();

  // Right Branch Horn
  ctx.beginPath();
  ctx.moveTo(12, -36);
  ctx.lineTo(28, -52 - leafWave * 0.5);
  ctx.lineTo(20, -42);
  ctx.lineTo(32, -60 - leafWave);
  ctx.lineTo(8, -44);
  ctx.closePath();
  ctx.fill();

  // Lush Leaf Foliage Clusters on Antler Branches
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(-26, -54 + leafWave, 7, 0, Math.PI * 2);
  ctx.arc(-18, -44, 5, 0, Math.PI * 2);
  ctx.arc(26, -54 - leafWave, 7, 0, Math.PI * 2);
  ctx.arc(18, -44, 5, 0, Math.PI * 2);
  ctx.arc(0, -42, 6, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * BOSS: Moss Golem Titan (Level 1 Stage 2)
 */
export function drawBossGolem(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Magnetic Arcane Aura Ring
  const magPulse = Math.sin(t * 6) * 4;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -4, 42 + magPulse, 0, Math.PI * 2);
  ctx.stroke();

  // Levitating Magnetic Stone Debris Orbiting
  for (let i = 0; i < 4; i++) {
    const ang = t * 2.5 + (i * Math.PI) / 2;
    const rx = Math.cos(ang) * 46;
    const ry = Math.sin(ang) * 32 - 4;
    ctx.fillStyle = '#475569';
    ctx.fillRect(rx - 3, ry - 3, 6, 6);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.strokeRect(rx - 3, ry - 3, 6, 6);
  }

  // Interlocking Granite Slab Legs
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-20, 20, 14, 16);
  ctx.fillRect(6, 20, 14, 16);
  ctx.fillStyle = '#334155';
  ctx.fillRect(-22, 30, 18, 8); // heavy feet
  ctx.fillRect(4, 30, 18, 8);

  // Massive Chiseled Stone Torso
  const stoneGrad = ctx.createLinearGradient(-26, -16, 26, 24);
  stoneGrad.addColorStop(0, '#64748b');
  stoneGrad.addColorStop(0.5, '#475569');
  stoneGrad.addColorStop(1, '#334155');
  ctx.fillStyle = stoneGrad;
  ctx.fillRect(-24, -16, 48, 38);

  // Moss & Vine Growth on Chest
  ctx.fillStyle = '#15803d';
  ctx.fillRect(-20, -12, 14, 10);
  ctx.fillRect(2, 6, 18, 8);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(-16, -10, 8, 4);

  // Glowing Cyan Arcane Power Core Glyphs
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#0284c7';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(0, 4, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, 3, 32, 2);
  ctx.shadowBlur = 0;

  // Floating Detached Stone Boulder Pauldrons (Bobbing with magnetic power)
  const leftBob = Math.sin(t * 7) * 4;
  const rightBob = Math.cos(t * 7) * 4;
  ctx.fillStyle = '#475569';
  ctx.fillRect(-38, -26 + leftBob, 14, 18);
  ctx.fillRect(24, -26 + rightBob, 14, 18);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.strokeRect(-38, -26 + leftBob, 14, 18);
  ctx.strokeRect(24, -26 + rightBob, 14, 18);

  // Colossal Crushing Granite Fists
  ctx.fillStyle = '#334155';
  ctx.fillRect(-36, 6 + leftBob * 0.5, 12, 16);
  ctx.fillRect(24, 6 + rightBob * 0.5, 12, 16);

  // Chiseled Stone Head
  ctx.fillStyle = '#475569';
  ctx.fillRect(-16, -38, 32, 22);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-12, -30, 24, 8); // Eye fissure

  // Glowing Cyclopean Arcane Jade/Cyan Core Eye
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#67e8f9';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(facingRight ? 2 : -2, -26, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(facingRight ? 3 : -1, -26, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

/**
 * BOSS: Hellfire Salamander (Level 2 Stage 1)
 */
export function drawBossSalamander(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Blazing Heat Miasma Aura
  const heatPulse = Math.sin(t * 8) * 5;
  ctx.strokeStyle = 'rgba(234, 88, 12, 0.5)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 38 + heatPulse, 0, Math.PI * 2);
  ctx.stroke();

  // Floating Fire Spark Embers
  for (let i = 0; i < 4; i++) {
    const ang = t * 3 + (i * Math.PI) / 2;
    const px = Math.cos(ang) * (40 + Math.sin(t * 5 + i) * 6);
    const py = Math.sin(ang) * 28 - 2;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
  }

  // Molten Reptilian Quadruped Legs & Claws
  ctx.fillStyle = '#292524';
  ctx.fillRect(-24, 14, 10, 16);
  ctx.fillRect(14, 14, 10, 16);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(-26, 26, 12, 5); // Fiery claws
  ctx.fillRect(14, 26, 12, 5);

  // Armored Obsidian Body Scales
  const scaleGrad = ctx.createLinearGradient(-24, -12, 24, 20);
  scaleGrad.addColorStop(0, '#44403c');
  scaleGrad.addColorStop(0.5, '#1c1917');
  scaleGrad.addColorStop(1, '#0c0a09');
  ctx.fillStyle = scaleGrad;
  ctx.beginPath();
  ctx.ellipse(0, 2, 28, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing Magma Fissures across Scales
  ctx.fillStyle = '#ea580c';
  ctx.shadowColor = '#f97316';
  ctx.shadowBlur = 8;
  ctx.fillRect(-18, 0, 36, 3);
  ctx.fillRect(-10, -6, 20, 3);
  ctx.fillRect(-8, 6, 16, 3);
  ctx.shadowBlur = 0;

  // Serrated Flaming Spine Crest (Animated Flickering Flames)
  for (let i = -3; i <= 3; i++) {
    const flameH = 8 + Math.sin(t * 10 + i * 2) * 5;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(i * 7 - 3, -12);
    ctx.lineTo(i * 7, -12 - flameH);
    ctx.lineTo(i * 7 + 3, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(i * 7 - 1, -12 - flameH * 0.6, 2, flameH * 0.6);
  }

  // Barbed Reptilian Tail with Burning Molten Sphere
  const tailSway = Math.sin(t * 6) * 8;
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(facingRight ? -24 : 24, 4);
  ctx.quadraticCurveTo(facingRight ? -40 : 40, -10 + tailSway, facingRight ? -48 : 48, tailSway);
  ctx.stroke();

  // Molten Flame Sphere on tail tip
  ctx.fillStyle = '#ea580c';
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(facingRight ? -48 : 48, tailSway, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Armored Draconic Salamander Head
  const headX = facingRight ? 18 : -18;
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.ellipse(headX, -6, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fiery Brow & Horn Spikes
  ctx.fillStyle = '#78350f';
  ctx.fillRect(headX - (facingRight ? 6 : 4), -18, 6, 8);

  // Glowing Golden Reptilian Slit Eyes
  ctx.fillStyle = '#fbbf24';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 8;
  ctx.fillRect(headX + (facingRight ? 2 : -8), -9, 7, 4);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(headX + (facingRight ? 5 : -5), -10, 2, 6); // Slit pupil
  ctx.shadowBlur = 0;

  // Snarling Jaws with Molten Lava Droplets
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(headX + (facingRight ? 4 : -12), -2, 8, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(headX + (facingRight ? 6 : -10), -4, 2, 3); // Fang
}

/**
 * BOSS: Obsidian Fire Drake (Level 2 Stage 2)
 */
export function drawBossDrake(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Infernal Firestorm Aura
  const infernoPulse = Math.sin(t * 8) * 5;
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -4, 44 + infernoPulse, 0, Math.PI * 2);
  ctx.stroke();

  // Massive Spreading Dragon Wings with Flapping Motion
  const wingFlap = Math.sin(t * 5) * 6;
  // Left Wing
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-44, -38 + wingFlap);
  ctx.lineTo(-24, -12);
  ctx.lineTo(-42, 6 + wingFlap);
  ctx.lineTo(-8, 4);
  ctx.closePath();
  ctx.fill();
  // Glowing Magma Wing Membrane
  ctx.fillStyle = 'rgba(234, 88, 12, 0.8)';
  ctx.beginPath();
  ctx.moveTo(-12, -6);
  ctx.lineTo(-38, -32 + wingFlap);
  ctx.lineTo(-22, -10);
  ctx.lineTo(-36, 2 + wingFlap);
  ctx.closePath();
  ctx.fill();

  // Right Wing
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.moveTo(8, -8);
  ctx.lineTo(44, -38 - wingFlap);
  ctx.lineTo(24, -12);
  ctx.lineTo(42, 6 - wingFlap);
  ctx.lineTo(8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(234, 88, 12, 0.8)';
  ctx.beginPath();
  ctx.moveTo(12, -6);
  ctx.lineTo(38, -32 - wingFlap);
  ctx.lineTo(22, -10);
  ctx.lineTo(36, 2 - wingFlap);
  ctx.closePath();
  ctx.fill();

  // Muscular Obsidian Dragon Body
  const drakeGrad = ctx.createLinearGradient(-18, -16, 18, 26);
  drakeGrad.addColorStop(0, '#44403c');
  drakeGrad.addColorStop(0.5, '#1c1917');
  drakeGrad.addColorStop(1, '#09090b');
  ctx.fillStyle = drakeGrad;
  ctx.fillRect(-18, -14, 36, 38);

  // Glowing Magma Chest Scales
  ctx.fillStyle = '#f97316';
  ctx.shadowColor = '#ea580c';
  ctx.shadowBlur = 8;
  ctx.fillRect(-10, -8, 20, 24);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-6, -4, 12, 16);
  ctx.shadowBlur = 0;

  // Sharp Claws & Forelimbs
  ctx.fillStyle = '#292524';
  ctx.fillRect(-22, 14, 8, 16);
  ctx.fillRect(14, 14, 8, 16);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-24, 26, 10, 4);
  ctx.fillRect(14, 26, 10, 4);

  // Spiked Drake Tail
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.moveTo(facingRight ? -16 : 16, 18);
  ctx.lineTo(facingRight ? -36 : 36, 32);
  ctx.lineTo(facingRight ? -12 : 12, 28);
  ctx.closePath();
  ctx.fill();

  // Horned Draconic Head & Jaws
  ctx.fillStyle = '#292524';
  ctx.fillRect(-14, -36, 28, 24);

  // Curved Obsidian Horns
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.moveTo(-12, -36);
  ctx.lineTo(-24, -54);
  ctx.lineTo(-8, -40);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -36);
  ctx.lineTo(24, -54);
  ctx.lineTo(8, -40);
  ctx.closePath();
  ctx.fill();

  // Glowing Crimson Draconic Eyes
  ctx.fillStyle = '#ef4444';
  ctx.shadowColor = '#f87171';
  ctx.shadowBlur = 10;
  ctx.fillRect(facingRight ? 1 : -8, -26, 8, 4);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(facingRight ? 4 : -5, -25, 3, 2);
  ctx.shadowBlur = 0;

  // Smoking Nostrils & Fangs
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(facingRight ? 6 : -12, -18, 6, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(facingRight ? 8 : -10, -18, 2, 3);
}

/**
 * BOSS: Frostbite Yeti Stalker (Level 3 Stage 1)
 */
export function drawBossYeti(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Howling Blizzard Mist Aura
  const frostPulse = Math.sin(t * 7) * 4;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -4, 40 + frostPulse, 0, Math.PI * 2);
  ctx.stroke();

  // Swirling Snowflake Crystals
  for (let i = 0; i < 4; i++) {
    const ang = t * 2.5 + (i * Math.PI) / 2;
    const sx = Math.cos(ang) * 44;
    const sy = Math.sin(ang) * 34 - 4;
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(sx - 2, sy - 2, 4, 4);
  }

  // Thick Muscular Snow-White Fur Legs & Feet
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(-22, 16, 16, 20);
  ctx.fillRect(6, 16, 16, 20);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-24, 30, 18, 6); // Frosted claws
  ctx.fillRect(6, 30, 18, 6);

  // Massive Muscular Yeti Torso (Shaded Frost White/Cyan)
  const yetiGrad = ctx.createLinearGradient(-24, -16, 24, 28);
  yetiGrad.addColorStop(0, '#f8fafc');
  yetiGrad.addColorStop(0.5, '#e2e8f0');
  yetiGrad.addColorStop(1, '#93c5fd');
  ctx.fillStyle = yetiGrad;
  ctx.fillRect(-24, -16, 48, 38);

  // Exposed Slate-Blue Pectorals & Chest
  ctx.fillStyle = '#60a5fa';
  ctx.beginPath();
  ctx.arc(-8, -4, 9, 0, Math.PI * 2);
  ctx.arc(8, -4, 9, 0, Math.PI * 2);
  ctx.fill();

  // Hanging Icicles from Elbows & Chest
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#7dd3fc';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.moveTo(-24, 4);
  ctx.lineTo(-21, 16);
  ctx.lineTo(-18, 4);
  ctx.moveTo(18, 4);
  ctx.lineTo(21, 16);
  ctx.lineTo(24, 4);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Massive Spiked Ice-Crystallized Fists
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(-38, 0, 16, 22);
  ctx.fillRect(22, 0, 16, 22);
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(-40, 16, 20, 6);
  ctx.fillRect(20, 16, 20, 6);

  // Bestial Snarling Yeti Head
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-18, -38, 36, 24);

  // Giant Curved Glacial Ice Horns
  ctx.fillStyle = '#0284c7';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(-14, -36);
  ctx.quadraticCurveTo(-34, -48, -26, -58);
  ctx.lineTo(-10, -42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, -36);
  ctx.quadraticCurveTo(34, -48, 26, -58);
  ctx.lineTo(10, -42);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Blue Face Mask & Piercing Cyan Eyes
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(-12, -28, 24, 12);
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#67e8f9';
  ctx.shadowBlur = 10;
  ctx.fillRect(facingRight ? 1 : -8, -26, 7, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(facingRight ? 3 : -6, -25, 3, 2);
  ctx.shadowBlur = 0;

  // Snarl with Mammoth White Fangs
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-8, -18, 16, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-6, -18, 3, 6); // Left tusk
  ctx.fillRect(3, -18, 3, 6); // Right tusk
}

/**
 * BOSS: Cryo Empress Wraith (Level 3 Stage 2)
 */
export function drawBossCryoEmpress(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Ethereal Frost Nova Halo Aura
  const frostPulse = Math.sin(t * 6) * 4;
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -6, 38 + frostPulse, 0, Math.PI * 2);
  ctx.stroke();

  // 4 Floating Diamond-Shaped Frost Mirrors Orbiting
  for (let i = 0; i < 4; i++) {
    const ang = t * 2 + (i * Math.PI) / 2;
    const fx = Math.cos(ang) * 46;
    const fy = Math.sin(ang) * 26 - 6;
    ctx.fillStyle = '#67e8f9';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 6);
    ctx.lineTo(fx + 5, fy);
    ctx.lineTo(fx, fy + 6);
    ctx.lineTo(fx - 5, fy);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Floating Spectral Crystalline Gown
  const gownBob = Math.sin(t * 5) * 3;
  const gownGrad = ctx.createLinearGradient(-18, -10, 18, 36);
  gownGrad.addColorStop(0, '#e0f2fe');
  gownGrad.addColorStop(0.5, '#38bdf8');
  gownGrad.addColorStop(1, 'rgba(3, 105, 161, 0.4)');
  ctx.fillStyle = gownGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -10);
  ctx.lineTo(14, -10);
  ctx.lineTo(24 + gownBob, 36);
  ctx.lineTo(-24 - gownBob, 36);
  ctx.closePath();
  ctx.fill();

  // Frost Crystal Bodice & Corset
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(-10, -8, 20, 16);
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(-4, -6, 8, 12);

  // Spectral Frost Arms & Glacial Scepter
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(-16, -6, 5, 18);
  ctx.fillRect(11, -6, 5, 18);

  // Glacial Scepter in Right Hand
  const scepterX = facingRight ? 18 : -18;
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(scepterX, -28);
  ctx.lineTo(scepterX, 22);
  ctx.stroke();

  // Spinning Star Crystal atop Scepter
  ctx.fillStyle = '#67e8f9';
  ctx.shadowColor = '#bae6fd';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(scepterX, -28, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Head Base (Pale Ethereal Skin)
  ctx.fillStyle = '#f0fdf4';
  ctx.fillRect(-8, -28, 16, 16);

  // Spired Glacial Ice Crown & Pale Hair
  ctx.fillStyle = '#38bdf8';
  ctx.shadowColor = '#7dd3fc';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(-10, -28);
  ctx.lineTo(-14, -46);
  ctx.lineTo(-6, -34);
  ctx.lineTo(0, -50);
  ctx.lineTo(6, -34);
  ctx.lineTo(14, -46);
  ctx.lineTo(10, -28);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Flowing Long Pale Cyan Hair
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(-12, -26, 4, 26);
  ctx.fillRect(8, -26, 4, 26);

  // Piercing Glowing Cyan Spectral Eyes
  ctx.fillStyle = '#06b6d4';
  ctx.shadowColor = '#67e8f9';
  ctx.shadowBlur = 10;
  ctx.fillRect(facingRight ? 1 : -6, -22, 5, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(facingRight ? 2 : -5, -22, 2, 2);
  ctx.shadowBlur = 0;
}

/**
 * BOSS: Cyber Assassin Droid MK-IV (Level 4 Stage 1)
 */
export function drawBossCyberAssassin(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Holographic Cyber Distortion Aura
  const gridPulse = Math.sin(t * 8) * 4;
  ctx.strokeStyle = 'rgba(236, 72, 153, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -2, 36 + gridPulse, 0, Math.PI * 2);
  ctx.stroke();

  // Angular High-Tech Carbon Fiber Body Chassis
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-14, -12, 28, 32);
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(-10, -8, 20, 24);

  // Neon Magenta Cyber Circuit Inlays
  ctx.fillStyle = '#ec4899';
  ctx.shadowColor = '#f43f5e';
  ctx.shadowBlur = 8;
  ctx.fillRect(-1, -6, 2, 22);
  ctx.fillRect(-8, 2, 16, 2);
  ctx.shadowBlur = 0;

  // Jet Thrusters on Ankles with Cyan Exhaust Flame
  const flameH = 4 + Math.sin(t * 14) * 3;
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(-12, 20, 6, 8);
  ctx.fillRect(6, 20, 6, 8);
  ctx.fillStyle = '#67e8f9';
  ctx.fillRect(-11, 28, 4, flameH);
  ctx.fillRect(7, 28, 4, flameH);

  // Dual Neon-Pink High-Frequency Energy Blades on Wrists
  const bladeLength = 34;
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#f43f5e';
  ctx.shadowBlur = 10;
  // Left wrist blade
  ctx.beginPath();
  ctx.moveTo(facingRight ? -16 : 16, 6);
  ctx.lineTo(facingRight ? -16 - bladeLength : 16 + bladeLength, 12);
  ctx.stroke();
  // Right wrist blade
  ctx.beginPath();
  ctx.moveTo(facingRight ? 16 : -16, 6);
  ctx.lineTo(facingRight ? 16 + bladeLength : -16 - bladeLength, 12);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Angular Cyber Assassin Visor Head
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-10, -28, 20, 16);

  // Triple Multi-Optic Cyber Laser Visor
  ctx.fillStyle = '#06b6d4';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 8;
  ctx.fillRect(facingRight ? 1 : -7, -24, 6, 3);
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(facingRight ? 3 : -5, -20, 4, 3);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(facingRight ? 5 : -3, -16, 3, 2);
  ctx.shadowBlur = 0;

  // Antenna Sensor Crest
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, -38);
  ctx.lineTo(facingRight ? 6 : -6, -42);
  ctx.stroke();
}

/**
 * BOSS: Tachyon Heavy Siege Mech (Level 4 Stage 2)
 */
export function drawBossHeavyMech(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Heavy Industrial Energy Shield
  const shieldPulse = Math.sin(t * 6) * 4;
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -2, 44 + shieldPulse, 0, Math.PI * 2);
  ctx.stroke();

  // Heavy Hydraulic Tread Legs
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(-24, 16, 16, 22);
  ctx.fillRect(8, 16, 16, 22);
  ctx.fillStyle = '#312e81';
  ctx.fillRect(-28, 30, 20, 10);
  ctx.fillRect(8, 30, 20, 10);

  // Heavy Armored Siege Mech Chassis
  const mechGrad = ctx.createLinearGradient(-26, -18, 26, 26);
  mechGrad.addColorStop(0, '#581c87');
  mechGrad.addColorStop(0.5, '#3b0764');
  mechGrad.addColorStop(1, '#18181b');
  ctx.fillStyle = mechGrad;
  ctx.fillRect(-26, -16, 52, 40);

  // Caution Hazard Stripes on Chest
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-18, 4, 36, 6);
  ctx.fillStyle = '#09090b';
  for (let i = -16; i < 18; i += 8) {
    ctx.fillRect(i, 4, 4, 6);
  }

  // Shoulder Missile Pod Batteries
  ctx.fillStyle = '#18181b';
  ctx.fillRect(-38, -28, 16, 18);
  ctx.fillRect(22, -28, 16, 18);
  // Red targeting warhead sensors
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-36, -26, 4, 4);
  ctx.fillRect(-30, -26, 4, 4);
  ctx.fillRect(-36, -20, 4, 4);
  ctx.fillRect(-30, -20, 4, 4);
  ctx.fillRect(24, -26, 4, 4);
  ctx.fillRect(30, -26, 4, 4);
  ctx.fillRect(24, -20, 4, 4);
  ctx.fillRect(30, -20, 4, 4);

  // Giant Right-Arm Tachyon Plasma Cannon
  const cannonX = facingRight ? 24 : -42;
  ctx.fillStyle = '#312e81';
  ctx.fillRect(cannonX, -6, 22, 16);
  // Spinning Cyan Plasma Core
  ctx.fillStyle = '#06b6d4';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 10;
  ctx.fillRect(cannonX + (facingRight ? 18 : -6), -4, 8, 12);
  ctx.shadowBlur = 0;

  // Armored Mech Cockpit & Horizontal Visor Slit
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(-16, -34, 32, 18);
  ctx.fillStyle = '#a855f7';
  ctx.shadowColor = '#c084fc';
  ctx.shadowBlur = 10;
  ctx.fillRect(facingRight ? 0 : -12, -28, 14, 4);
  ctx.shadowBlur = 0;
}

/**
 * BOSS: Astral Archon Seraph (Level 5 Stage 1)
 */
export function drawBossAstralArchon(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Radiant Divine Sun Halo Aura
  const haloPulse = Math.sin(t * 6) * 5;
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -6, 42 + haloPulse, 0, Math.PI * 2);
  ctx.stroke();

  // Floating Golden Solar Spikes radiating from Halo
  for (let i = 0; i < 8; i++) {
    const ang = t * 1.5 + (i * Math.PI) / 4;
    const r1 = 44 + haloPulse;
    const r2 = 54 + haloPulse;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1 - 6);
    ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2 - 6);
    ctx.stroke();
  }

  // Six Glorious Angelic Feathered Wings
  const wingFlap = Math.sin(t * 4) * 6;
  ctx.fillStyle = '#f8fafc';
  // Top Wings
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.quadraticCurveTo(-46, -48 + wingFlap, -34, -68 + wingFlap);
  ctx.quadraticCurveTo(-26, -30, 0, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.quadraticCurveTo(46, -48 - wingFlap, 34, -68 - wingFlap);
  ctx.quadraticCurveTo(26, -30, 0, 0);
  ctx.fill();
  // Middle Wings
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-52, -10, -42, 16 + wingFlap);
  ctx.lineTo(0, 12);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(52, -10, 42, 16 - wingFlap);
  ctx.lineTo(0, 12);
  ctx.fill();

  // Pristine Divine Robes & Gold Stole
  const robeGrad = ctx.createLinearGradient(-16, -10, 16, 36);
  robeGrad.addColorStop(0, '#ffffff');
  robeGrad.addColorStop(0.5, '#fef08a');
  robeGrad.addColorStop(1, '#fbbf24');
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -10);
  ctx.lineTo(14, -10);
  ctx.lineTo(20, 36);
  ctx.lineTo(-20, 36);
  ctx.closePath();
  ctx.fill();

  // Gold Divine Stole Belt
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-12, 6, 24, 5);

  // Floating Revolving Miniature Supernova in Hand
  const sunX = facingRight ? 24 : -24;
  ctx.fillStyle = '#fbbf24';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(sunX, -4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sunX, -4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Gilded Golden Faceless Mask with Central Vertical Holy Beam Eye
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-10, -28, 20, 18);
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 12;
  ctx.fillRect(-1.5, -26, 3, 14);
  ctx.shadowBlur = 0;
}

/**
 * BOSS: Kenjaku (Pseudo-Geto)
 */
export function drawBossKenjaku(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Cursed Spirit Manipulation Dark Violet Aura
  ctx.strokeStyle = 'rgba(109, 40, 217, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -2, 38, 0, Math.PI * 2);
  ctx.stroke();

  // Dark Monk Robes & Golden Kasaya Stole
  ctx.fillStyle = '#1e1b4b';
  ctx.fillRect(-16, -10, 32, 36);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-8, -10, 16, 36);

  // Pale Head & Forehead Stitches
  ctx.fillStyle = '#fce7f3';
  ctx.fillRect(-10, -28, 20, 18);

  // Iconic Forehead Brain Stitches
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, -23);
  ctx.lineTo(9, -23);
  ctx.stroke();
  for (let x = -8; x <= 8; x += 3) {
    ctx.beginPath();
    ctx.moveTo(x, -25);
    ctx.lineTo(x, -21);
    ctx.stroke();
  }

  // Knowing Smirk & Dark Eyes
  ctx.fillStyle = '#09090b';
  ctx.fillRect(facingRight ? 1 : -7, -19, 6, 3);
  ctx.fillRect(-4, -13, 8, 2);

  // Long Dark Hair with Topknot
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-12, -32, 24, 6);
  ctx.beginPath();
  ctx.arc(facingRight ? -4 : 4, -36, 5, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * BOSS: Mahito (Idle Transfiguration)
 */
export function drawBossMahito(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Soul Transfiguration Tendrils
  const soulPulse = Math.sin(t * 6) * 4;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -2, 36 + soulPulse, 0, Math.PI * 2);
  ctx.stroke();

  // Dark Sleeveless Top
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-14, -10, 28, 34);

  // Pale Skin & Facial Stitches
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(-10, -28, 20, 18);

  // Stitches across face
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-8, -20);
  ctx.lineTo(8, -16);
  ctx.stroke();

  // Heterochromia Eyes (One Blue, One Brown)
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(facingRight ? 1 : -7, -22, 5, 3);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(facingRight ? -7 : 1, -22, 5, 3);

  // Long Light Grey-Blue Hair with Beads
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-12, -32, 24, 6);
  ctx.fillRect(-14, -28, 4, 22);
  ctx.fillRect(10, -28, 4, 22);
}

/**
 * BOSS: Toji Fushiguro (Sorcerer Killer)
 */
export function drawBossToji(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Muscular Tight Black Shirt & Baggy White Pants
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-14, -10, 28, 22);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-16, 12, 32, 18);

  // Inverted Spear of Heaven & Playful Cloud in Hands
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(facingRight ? 14 : -18, -12, 4, 28);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(facingRight ? 12 : -20, -14, 8, 4);

  // Pale Face & Lip Scar
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(-10, -26, 20, 16);
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(facingRight ? 4 : -4, -16);
  ctx.lineTo(facingRight ? 6 : -6, -11);
  ctx.stroke();

  // Piercing Green Eyes & Black Spiky Hair
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(facingRight ? 1 : -6, -20, 5, 3);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-12, -30, 24, 6);
  ctx.beginPath();
  ctx.moveTo(-12, -26);
  ctx.lineTo(-18, -34);
  ctx.lineTo(-8, -30);
  ctx.lineTo(0, -36);
  ctx.lineTo(8, -30);
  ctx.lineTo(18, -34);
  ctx.lineTo(12, -26);
  ctx.closePath();
  ctx.fill();
}

/**
 * BOSS: Pain (Six Paths)
 */
export function drawBossPain(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Shinra Tensei Gravitational Repulsion Aura
  const repulsePulse = Math.sin(t * 6) * 5;
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -2, 38 + repulsePulse, 0, Math.PI * 2);
  ctx.stroke();

  // Akatsuki Black Cloak with Red Clouds
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-16, -10, 32, 36);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(-4, 6, 5, 0, Math.PI * 2);
  ctx.arc(4, 6, 5, 0, Math.PI * 2);
  ctx.fill();

  // Pale Skin with Chakra Metal Piercings
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(-10, -28, 20, 18);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-2, -18, 4, 3); // Nose piercing
  ctx.fillRect(-8, -14, 3, 3); // Ear piercing
  ctx.fillRect(5, -14, 3, 3);

  // Concentric Rinnegan Purple Eyes
  ctx.fillStyle = '#818cf8';
  ctx.beginPath();
  ctx.arc(facingRight ? 3 : -3, -22, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#312e81';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Spiky Orange Hair & Headband
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-12, -28);
  ctx.lineTo(-18, -38);
  ctx.lineTo(-8, -32);
  ctx.lineTo(0, -42);
  ctx.lineTo(8, -32);
  ctx.lineTo(18, -38);
  ctx.lineTo(12, -28);
  ctx.closePath();
  ctx.fill();
  // Crossed Out Rain Headband
  ctx.fillStyle = '#64748b';
  ctx.fillRect(-10, -28, 20, 4);
}

/**
 * BOSS: Itachi Uchiha (Tsukuyomi Master)
 */
export function drawBossItachi(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Swirling Crows & Tsukuyomi Crimson Aura
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -2, 38, 0, Math.PI * 2);
  ctx.stroke();

  // Flying Crow Silhouettes
  for (let i = 0; i < 3; i++) {
    const ang = t * 3 + (i * Math.PI * 2) / 3;
    const cx = Math.cos(ang) * 42;
    const cy = Math.sin(ang) * 26 - 4;
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 5, cy - 3);
    ctx.lineTo(cx + 5, cy - 3);
    ctx.closePath();
    ctx.fill();
  }

  // Akatsuki Cloak
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-16, -10, 32, 36);

  // Pale Face with Tear Troughs (Stress Lines)
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(-10, -28, 20, 18);
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(facingRight ? 2 : -2, -20);
  ctx.lineTo(facingRight ? 6 : -6, -12);
  ctx.stroke();

  // Glowing Mangekyo Sharingan Eyes
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(facingRight ? 1 : -7, -22, 6, 3);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(facingRight ? 3 : -5, -22, 2, 3);

  // Jet-Black Hair with Ponytail & Headband
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-12, -32, 24, 6);
  ctx.fillRect(-14, -28, 4, 18);
  ctx.fillRect(10, -28, 4, 18);
  // Leaf Headband with Slash
  ctx.fillStyle = '#64748b';
  ctx.fillRect(-10, -28, 20, 4);
}

/**
 * BOSS: Obito Uchiha (Tobi / Masked Man)
 */
export function drawBossObito(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Kamui Space-Time Spiral Distortion Aura
  const kamuiTime = t * 4;
  ctx.save();
  ctx.translate(0, -6);
  ctx.rotate(kamuiTime);
  ctx.strokeStyle = 'rgba(234, 88, 12, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 36, 0, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();

  // Akatsuki / Dark Robe
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-16, -10, 32, 36);

  // Iconic Orange Spiral Mask (Single Eye Hole)
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.arc(0, -20, 13, 0, Math.PI * 2);
  ctx.fill();

  // Black Spiral Grooves on Mask
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -20, 9, 0, Math.PI * 1.6);
  ctx.stroke();

  // Glowing Sharingan Eye in Hole
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(facingRight ? 4 : -4, -20, 3, 0, Math.PI * 2);
  ctx.fill();

  // Wild Black Spiky Hair
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.moveTo(-12, -26);
  ctx.lineTo(-18, -36);
  ctx.lineTo(0, -38);
  ctx.lineTo(18, -36);
  ctx.lineTo(12, -26);
  ctx.closePath();
  ctx.fill();
}

/**
 * BOSS: Boba Fett (Mandalorian Bounty Hunter)
 */
export function drawBossBoba(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Battle-worn Green Beskar Armor & Jetpack
  ctx.fillStyle = '#15803d';
  ctx.fillRect(-16, -10, 32, 34);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(-22, -12, 7, 12); // Yellow shoulder pauldron

  // Mandalorian Helmet with T-Visor & Rangefinder
  ctx.fillStyle = '#166534';
  ctx.fillRect(-12, -30, 24, 20);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(-10, -24, 20, 10); // Red brow trim

  // Black T-Visor
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-8, -22, 16, 4);
  ctx.fillRect(-2, -22, 4, 8);

  // Rangefinder Antenna
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(facingRight ? 10 : -12, -38, 2, 14);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(facingRight ? 8 : -14, -38, 6, 3);

  // EE-3 Blaster Carbine in Hand
  ctx.fillStyle = '#334155';
  ctx.fillRect(facingRight ? 12 : -24, 0, 16, 6);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(facingRight ? 8 : -14, 4, 4, 6);
}

/**
 * BOSS: Grand Inquisitor
 */
export function drawBossInquisitor(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Spinning Double-Bladed Red Lightsaber Aura
  const saberRot = t * 10;
  ctx.save();
  ctx.translate(facingRight ? 20 : -20, 4);
  ctx.rotate(saberRot);
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(36, 0);
  ctx.stroke();
  ctx.restore();

  // Dark Imperial Inquisitor Armor
  ctx.fillStyle = '#18181b';
  ctx.fillRect(-14, -10, 28, 34);

  // Pau'an Tall Skull & Crimson Markings
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(-10, -34, 20, 24);
  // Red eye markings & sharp teeth
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(facingRight ? 1 : -7, -24, 6, 3);
  ctx.fillRect(-6, -30, 12, 2);
  ctx.fillRect(-4, -14, 8, 2);
}

/**
 * BOSS: Heavy Imperial Stormtrooper Commander
 */
export function drawBossStormtrooper(
  ctx: CanvasRenderingContext2D,
  boss: Enemy | { radius: number; color?: string; maxHp?: number; hp?: number },
  t: number = Date.now() / 1000,
  facingRight: boolean = true
) {
  // Polished White Plastoid Armor
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-16, -10, 32, 34);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-12, -4, 24, 4); // Black undersuit joints

  // Orange Commander Pauldron
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(-22, -12, 8, 14);

  // Stormtrooper Bucket Helmet
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-12, -30, 24, 20);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(-10, -22, 20, 4); // Black brow brow band & lens
  ctx.fillRect(-6, -14, 12, 4); // Breath aerator grill

  // Heavy DLT-19 Heavy Blaster Cannon
  ctx.fillStyle = '#334155';
  ctx.fillRect(facingRight ? 12 : -32, 2, 24, 6);
  ctx.fillRect(facingRight ? 28 : -36, 0, 4, 10);
}

/**
 * Draws Pet Companion sprites.
 */
export function drawPetSprite(
  ctx: CanvasRenderingContext2D,
  pet: Pet,
  x: number,
  y: number,
  options: SpriteRenderOptions = {}
) {
  const { facingRight = true, animTime = 0, scale = 1, alpha = 1 } = options;
  const t = animTime || Date.now() / 1000;
  const bob = Math.sin(t * 8) * 1.5;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale * (facingRight ? 1 : -1), scale);
  ctx.globalAlpha = alpha;

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 10 - bob, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (pet.type) {
    case 'cat': {
      // Ginger Tabby Cat
      ctx.fillStyle = pet.color || '#fb923c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.beginPath();
      ctx.arc(facingRight ? 4 : -4, -6, 7, 0, Math.PI * 2);
      ctx.fill();

      // Pointy Ears
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(facingRight ? 2 : -2, -12);
      ctx.lineTo(facingRight ? 5 : -5, -17);
      ctx.lineTo(facingRight ? 8 : -8, -12);
      ctx.fill();

      // Swishing Tail
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(facingRight ? -8 : 8, 0);
      ctx.quadraticCurveTo(facingRight ? -14 : 14, -8 + Math.sin(t * 10) * 4, facingRight ? -12 : 12, -12);
      ctx.stroke();

      // Bell Collar
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(facingRight ? 3 : -5, -1, 3, 3);
      break;
    }

    case 'dog': {
      // Golden Shiba Pup with Red Bandana
      ctx.fillStyle = pet.color || '#eab308';
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head & Snout
      ctx.beginPath();
      ctx.arc(facingRight ? 5 : -5, -6, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(facingRight ? 8 : -11, -6, 4, 4);

      // Red Bandana
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(facingRight ? 3 : -6, -2, 5, 4);

      // Wagging Tail
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(facingRight ? -9 : 9, 0);
      ctx.lineTo(facingRight ? -14 : 14, -6 + Math.sin(t * 14) * 5);
      ctx.stroke();
      break;
    }

    case 'bat': {
      // Mechanical Cyber Bat
      ctx.fillStyle = pet.color || '#8b5cf6';
      ctx.beginPath();
      ctx.arc(0, -2, 7, 0, Math.PI * 2);
      ctx.fill();

      // Flapping Cyber Wings
      const wingFlap = Math.sin(t * 14) * 6;
      ctx.fillStyle = '#6d28d9';
      ctx.beginPath();
      ctx.moveTo(-5, -2);
      ctx.lineTo(-16, -10 + wingFlap);
      ctx.lineTo(-12, 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(5, -2);
      ctx.lineTo(16, -10 + wingFlap);
      ctx.lineTo(12, 4);
      ctx.closePath();
      ctx.fill();

      // Glowing Eyes
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(facingRight ? 1 : -4, -4, 3, 2);
      break;
    }

    case 'slime': {
      // Cute Bouncy Slime
      const squish = 1 + Math.sin(t * 8) * 0.15;
      ctx.fillStyle = pet.color || '#10b981';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10 * squish, 8 / squish, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sparkly eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(facingRight ? 3 : -3, -2, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}
