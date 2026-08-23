import { Weapon } from '../types/game';

/**
 * Procedural Handcrafted Canvas Renderer for Every Unique Weapon in the Game
 * Provides distinct shapes, barrels, hilts, plasma cores, engravings, and magical auras.
 */

export function renderEquippedWeapon(
  ctx: CanvasRenderingContext2D,
  weapon: Weapon,
  isCharging: boolean = false,
  chargeAmount: number = 0
) {
  ctx.save();
  // Weapon drawing origin is at the hero's hand / pivot point
  drawUniqueWeaponShape(ctx, weapon.id, weapon, isCharging, chargeAmount);
  ctx.restore();
}

export function renderWeaponIconCanvas(
  ctx: CanvasRenderingContext2D,
  weapon: Weapon,
  cx: number,
  cy: number,
  size: number = 32
) {
  ctx.save();
  ctx.translate(cx, cy);
  const scale = size / 36;
  ctx.scale(scale, scale);
  // Neutral upward/angled weapon presentation
  ctx.rotate(-Math.PI / 4);
  drawUniqueWeaponShape(ctx, weapon.id, weapon, false, 0);
  ctx.restore();
}

function drawUniqueWeaponShape(
  ctx: CanvasRenderingContext2D,
  weaponId: string,
  weapon: Weapon,
  isCharging: boolean,
  chargeAmount: number
) {
  switch (weaponId) {
    // -------------------------------------------------------------
    // 1. BAD PISTOL (Soul Knight classic gun)
    // -------------------------------------------------------------
    case 'bad_pistol': {
      // Grip
      ctx.fillStyle = '#334155';
      ctx.fillRect(-2, 2, 5, 8);
      // Receiver & Slide
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, -4, 16, 7);
      // Top Slide Highlight
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(2, -4, 12, 2);
      // Barrel Tip
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(16, -3, 3, 5);
      // Trigger guard
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(2, 2, 4, 4);
      break;
    }

    // -------------------------------------------------------------
    // 2. RUSTY SWORD (Notched iron broadsword)
    // -------------------------------------------------------------
    case 'rusty_sword': {
      // Pommel & Grip
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-8, -2, 7, 4);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-10, -3, 3, 6);
      // Crossguard
      ctx.fillStyle = '#713f12';
      ctx.fillRect(-1, -7, 4, 14);
      // Blade
      ctx.beginPath();
      ctx.moveTo(3, -4);
      ctx.lineTo(24, -3);
      ctx.lineTo(30, 0);
      ctx.lineTo(24, 3);
      ctx.lineTo(3, 4);
      ctx.closePath();
      ctx.fillStyle = '#94a3b8';
      ctx.fill();
      // Rust spots & chip notches
      ctx.fillStyle = '#b45309';
      ctx.fillRect(8, -3, 3, 2);
      ctx.fillRect(16, 1, 4, 2);
      ctx.fillRect(21, -2, 2, 3);
      // Center fuller
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(22, 0);
      ctx.stroke();
      break;
    }

    // -------------------------------------------------------------
    // 3. OLD SHOTGUN (Double-barrel break-action)
    // -------------------------------------------------------------
    case 'old_shotgun': {
      // Wooden Stock
      ctx.fillStyle = '#854d0e';
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.lineTo(-2, 3);
      ctx.lineTo(2, 3);
      ctx.lineTo(0, 7);
      ctx.closePath();
      ctx.fill();
      // Brass Receiver
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(2, -3, 6, 7);
      // Twin Dark Steel Barrels
      ctx.fillStyle = '#334155';
      ctx.fillRect(8, -4, 18, 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(8, 0, 18, 4);
      // Barrel Separator Rib
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(8, -1, 18, 1);
      // Front Sight Bead
      ctx.fillStyle = '#facc15';
      ctx.fillRect(25, -5, 2, 2);
      break;
    }

    // -------------------------------------------------------------
    // 4. WOODEN BOW (Recurve oak bow + Arrow)
    // -------------------------------------------------------------
    case 'wooden_bow': {
      // Curved Bow Limbs
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-2, 0, 18, -Math.PI * 0.45, Math.PI * 0.45, false);
      ctx.stroke();
      // Bowstring
      const pullBack = isCharging ? -8 * chargeAmount : 0;
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(10, -13);
      ctx.lineTo(-4 + pullBack, 0);
      ctx.lineTo(10, 13);
      ctx.stroke();
      // Notched Arrow
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4 + pullBack, 0);
      ctx.lineTo(22, 0);
      ctx.stroke();
      // Arrowhead
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(22, -3);
      ctx.lineTo(28, 0);
      ctx.lineTo(22, 3);
      ctx.closePath();
      ctx.fill();
      // Arrow Fletching
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-2 + pullBack, -3, 3, 6);
      break;
    }

    // -------------------------------------------------------------
    // 5. PIONEER STAFF (Gnarled wizard staff + Floating Cyan Orb)
    // -------------------------------------------------------------
    case 'pioneer_staff': {
      // Wooden Staff Shaft
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();
      // Golden Head Prongs
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(18, 0, 8, -Math.PI * 0.6, Math.PI * 0.6, false);
      ctx.stroke();
      // Glowing Cyan Arcane Orb
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(22, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Core Sparkle
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(21, -2, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // -------------------------------------------------------------
    // 6. JACK & MARY (Dual Crossed Crimson Daggers)
    // -------------------------------------------------------------
    case 'jack_and_mary': {
      // Upper Dagger
      ctx.save();
      ctx.translate(2, -4);
      ctx.rotate(0.25);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-6, -1.5, 6, 3);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(18, 0);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Lower Dagger
      ctx.save();
      ctx.translate(2, 4);
      ctx.rotate(-0.25);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-6, -1.5, 6, 3);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(18, 0);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }

    // -------------------------------------------------------------
    // 7. THE CODE (Holographic Matrix Data Wand)
    // -------------------------------------------------------------
    case 'the_code': {
      // Wand Body
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-8, -2, 20, 4);
      // Glowing Matrix Rings
      ctx.fillStyle = '#a855f7';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 8;
      ctx.fillRect(-2, -3, 3, 6);
      ctx.fillRect(5, -3, 3, 6);
      // Floating Cyber Tip & Glyphs
      ctx.fillRect(14, -5, 6, 10);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#f3e8ff';
      ctx.fillRect(16, -3, 2, 6);
      break;
    }

    // -------------------------------------------------------------
    // 8. BLOOD BLADE (Scarlet Samurai Katana)
    // -------------------------------------------------------------
    case 'blood_blade': {
      // Tsuka (Wrapped Hilt)
      ctx.fillStyle = '#111827';
      ctx.fillRect(-12, -2, 10, 4);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-10, -2, 2, 4);
      ctx.fillRect(-6, -2, 2, 4);
      // Gold Tsuba (Guard)
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-2, -6, 3, 12);
      // Curved Crimson Blade
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(1, -3);
      ctx.quadraticCurveTo(16, -4, 30, -2);
      ctx.lineTo(34, 0);
      ctx.quadraticCurveTo(16, 2, 1, 3);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      // White Hamon Wave Edge
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(1, -1);
      ctx.lineTo(30, -1);
      ctx.stroke();
      break;
    }

    // -------------------------------------------------------------
    // 9. DORMANT BUBBLE (Alchemical Flask with Toxic Gas)
    // -------------------------------------------------------------
    case 'dormant_bubble': {
      // Flask Neck & Brass Stopper
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(2, -3, 6, 6);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-4, -2, 6, 4);
      // Glass Bulb
      ctx.fillStyle = 'rgba(132, 204, 22, 0.4)';
      ctx.strokeStyle = '#65a30d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(14, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Acid Liquid Inside
      ctx.fillStyle = '#84cc16';
      ctx.shadowColor = '#84cc16';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(14, 2, 6, 0, Math.PI);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Floating mini bubbles
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(12, -2, 2, 2);
      ctx.fillRect(16, 0, 2, 2);
      break;
    }

    // -------------------------------------------------------------
    // 10. SACRED FLAIL (Spiked Morningstar on Chain)
    // -------------------------------------------------------------
    case 'sacred_flail': {
      // Golden Handle
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(-10, -2.5, 12, 5);
      // Iron Chain Links
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();
      // Spiked Gold Morningstar Head
      ctx.fillStyle = '#eab308';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(18, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Spikes
      ctx.fillStyle = '#f59e0b';
      const spikes = [
        { dx: 0, dy: -9 },
        { dx: 0, dy: 9 },
        { dx: 9, dy: 0 },
        { dx: 6, dy: 6 },
        { dx: 6, dy: -6 },
      ];
      spikes.forEach((s) => {
        ctx.beginPath();
        ctx.arc(18 + s.dx, s.dy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    // -------------------------------------------------------------
    // 11. DESERT EAGLE (Chrome Magnum Hand Cannon)
    // -------------------------------------------------------------
    case 'desert_eagle': {
      // Black Tactical Grip
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-2, 2, 6, 9);
      // Polished Heavy Chrome Frame
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, -5, 20, 8);
      // Chrome Slide Top
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(2, -5, 16, 3);
      // Extended Compensator Muzzle
      ctx.fillStyle = '#475569';
      ctx.fillRect(20, -4, 4, 6);
      // Muzzle Port
      ctx.fillStyle = '#020617';
      ctx.fillRect(23, -3, 2, 4);
      break;
    }

    // -------------------------------------------------------------
    // 12. MP5 SMG (Tactical Submachine Gun)
    // -------------------------------------------------------------
    case 'mp5_smg': {
      // Stock & Grip
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-8, -2, 6, 4);
      ctx.fillRect(0, 2, 5, 8);
      // Curved Magazine
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(8, 2);
      ctx.quadraticCurveTo(12, 8, 10, 14);
      ctx.lineTo(7, 13);
      ctx.quadraticCurveTo(9, 8, 5, 2);
      ctx.closePath();
      ctx.fill();
      // Receiver & Handguard
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, -4, 18, 6);
      // Top Picatinny Rail
      ctx.fillStyle = '#64748b';
      ctx.fillRect(2, -6, 12, 2);
      // Barrel & Suppressor Tip
      ctx.fillStyle = '#334155';
      ctx.fillRect(18, -3, 7, 4);
      break;
    }

    // -------------------------------------------------------------
    // 13. KNIGHT BROADSWORD (Royal Claymore Greatsword)
    // -------------------------------------------------------------
    case 'knight_broadsword': {
      // Royal Blue Wrapped Grip
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(-10, -2, 9, 4);
      // Sapphire Pommel
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-11, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      // Ornate Silver Crossguard
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-1, -8, 4, 16);
      // Massive Steel Blade
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(3, -5);
      ctx.lineTo(30, -4);
      ctx.lineTo(36, 0);
      ctx.lineTo(30, 4);
      ctx.lineTo(3, 5);
      ctx.closePath();
      ctx.fill();
      // Deep Blue Fuller Groove
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(5, -1, 24, 2);
      break;
    }

    // -------------------------------------------------------------
    // 14. FROST BOW (Glacial Ice Sculpted Bow)
    // -------------------------------------------------------------
    case 'frost_bow': {
      // Crystalline Ice Limbs
      ctx.strokeStyle = '#06b6d4';
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 8;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-2, 0, 19, -Math.PI * 0.45, Math.PI * 0.45, false);
      ctx.stroke();
      ctx.shadowBlur = 0;
      // Ice Crystals at tips
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(8, -16, 4, 4);
      ctx.fillRect(8, 12, 4, 4);
      // Bowstring
      const pull = isCharging ? -9 * chargeAmount : 0;
      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(10, -14);
      ctx.lineTo(-4 + pull, 0);
      ctx.lineTo(10, 14);
      ctx.stroke();
      // Glowing Glacial Arrow
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-4 + pull, -1.5, 28, 3);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(24, -4);
      ctx.lineTo(32, 0);
      ctx.lineTo(24, 4);
      ctx.closePath();
      ctx.fill();
      break;
    }

    // -------------------------------------------------------------
    // 15. LASER GUN (High-Tech Emerald Plasma Blaster)
    // -------------------------------------------------------------
    case 'laser_gun': {
      // Grip & Battery Core
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-2, 2, 6, 8);
      // White Chassis
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(0, -5, 18, 9);
      // Emerald Glowing Energy Chamber
      ctx.fillStyle = '#10b981';
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 10;
      ctx.fillRect(4, -3, 8, 5);
      ctx.shadowBlur = 0;
      // Cooling Vent Ribs
      ctx.fillStyle = '#334155';
      ctx.fillRect(5, -6, 2, 2);
      ctx.fillRect(8, -6, 2, 2);
      ctx.fillRect(11, -6, 2, 2);
      // Laser Emitter Barrel
      ctx.fillStyle = '#059669';
      ctx.fillRect(18, -3, 6, 5);
      break;
    }

    // -------------------------------------------------------------
    // 16. GATLING GUN (6-Barreled Rotary Minigun)
    // -------------------------------------------------------------
    case 'gatling_gun': {
      // Rear Heavy Housing
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-8, -6, 12, 12);
      // Top Carry Handle
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.strokeRect(-4, -9, 8, 3);
      // Ammo Drum Feed
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(-2, 6, 5, 0, Math.PI * 2);
      ctx.fill();
      // Barrel Support Ring
      ctx.fillStyle = '#475569';
      ctx.fillRect(16, -6, 3, 12);
      ctx.fillRect(26, -6, 3, 12);
      // 6 Rotating Steel Barrels
      ctx.fillStyle = '#64748b';
      ctx.fillRect(4, -5, 24, 2.5);
      ctx.fillRect(4, -2, 24, 2.5);
      ctx.fillRect(4, 1.5, 24, 2.5);
      ctx.fillRect(4, 4, 24, 2.5);
      break;
    }

    // -------------------------------------------------------------
    // 17. FLAME CROSSBOW (Drake Horn Heavy Crossbow)
    // -------------------------------------------------------------
    case 'flame_crossbow': {
      // Stock & Trigger
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-8, -2.5, 14, 5);
      // Flaming Dragon Horn Crossbar
      ctx.fillStyle = '#ea580c';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(6, -16);
      ctx.lineTo(8, 0);
      ctx.lineTo(6, 16);
      ctx.lineTo(3, 14);
      ctx.lineTo(5, 0);
      ctx.lineTo(3, -14);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      // Burning Flame Bolt
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(4, -1.5, 20, 3);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(24, -3.5);
      ctx.lineTo(30, 0);
      ctx.lineTo(24, 3.5);
      ctx.closePath();
      ctx.fill();
      break;
    }

    // -------------------------------------------------------------
    // 18. LASER SWORD BLUE (Cyan Plasma Energy Saber)
    // -------------------------------------------------------------
    case 'laser_sword_blue': {
      // Chrome Emitter Hilt
      ctx.fillStyle = '#475569';
      ctx.fillRect(-10, -3, 12, 6);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(-3, -4, 4, 8);
      // Pulsing Cyan Plasma Blade
      ctx.fillStyle = '#06b6d4';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(1, -4);
      ctx.lineTo(32, -3);
      ctx.arc(32, 0, 3, -Math.PI / 2, Math.PI / 2, false);
      ctx.lineTo(1, 4);
      ctx.closePath();
      ctx.fill();
      // White Core Specular
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, -1, 28, 2);
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // 19. THUNDER STAFF (Arcane Lightning Scepter)
    // -------------------------------------------------------------
    case 'thunder_staff': {
      // Brass Coil Rod
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();
      // Coiling Violet Energy Lines
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(0, 2);
      ctx.lineTo(8, -2);
      ctx.lineTo(14, 2);
      ctx.stroke();
      // Crackling Lightning Head
      ctx.fillStyle = '#6366f1';
      ctx.shadowColor = '#818cf8';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(22, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Electric Core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(22, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // -------------------------------------------------------------
    // 20. MISSILE BATTERY (Quad-Box Rocket Pod)
    // -------------------------------------------------------------
    case 'missile_battery': {
      // Box Launcher Housing
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(-6, -7, 16, 14);
      // Hazard Stripes
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-4, -7, 3, 14);
      ctx.fillRect(2, -7, 3, 14);
      // 4 Rocket Pod Openings with red warheads
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(12, -4, 2.5, 0, Math.PI * 2);
      ctx.arc(12, 4, 2.5, 0, Math.PI * 2);
      ctx.arc(15, -4, 2.5, 0, Math.PI * 2);
      ctx.arc(15, 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // -------------------------------------------------------------
    // 21. SOUL CALIBUR (Epic Void Railgun Sniper)
    // -------------------------------------------------------------
    case 'soul_calibur': {
      // Dark Sleek Stock & Grip
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-10, -2, 8, 4);
      ctx.fillRect(-2, 2, 5, 8);
      // Massive Void Receiver
      ctx.fillStyle = '#581c87';
      ctx.fillRect(-2, -5, 14, 8);
      // Extended Railgun Barrel
      ctx.fillStyle = '#a855f7';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 10;
      ctx.fillRect(12, -3, 26, 4);
      ctx.shadowBlur = 0;
      // High-Powered Scope with glowing purple lens
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, -9, 12, 4);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(10, -8.5, 2, 3);
      // Muzzle Brake
      ctx.fillStyle = '#3b0764';
      ctx.fillRect(38, -5, 4, 8);
      break;
    }

    // -------------------------------------------------------------
    // 22. RAINBOW GATLING (Prismatic Spectrum Rotary)
    // -------------------------------------------------------------
    case 'rainbow_gatling': {
      // Chassis
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-6, -6, 12, 12);
      // Tri-Chamber Prismatic Barrels
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(6, -6, 22, 3);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(6, -1.5, 22, 3);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(6, 3, 22, 3);
      // Glowing Spectrum Core
      ctx.fillStyle = '#ec4899';
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // 23. CALIBURN EXCALIBUR (Divine Holy Greatsword)
    // -------------------------------------------------------------
    case 'caliburn_excalibur': {
      // Golden Hilt & Solar Crossguard
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-12, -2, 10, 4);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-2, -9, 5, 18);
      // Sun Crest Inlay
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      // Radiant Golden Blade
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(3, -6);
      ctx.lineTo(34, -4);
      ctx.lineTo(40, 0);
      ctx.lineTo(34, 4);
      ctx.lineTo(3, 6);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      // Brilliant Holy White Fuller
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -1.5, 28, 3);
      break;
    }

    // -------------------------------------------------------------
    // 24. PLASMA FLAK CANNON (Heavy Spherical Mortar)
    // -------------------------------------------------------------
    case 'plasma_flak_cannon': {
      // Heavy Steel Underbody
      ctx.fillStyle = '#334155';
      ctx.fillRect(-8, -3, 14, 8);
      // Spherical Plasma Chamber
      ctx.fillStyle = '#7c3aed';
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(6, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Wide Flak Muzzle Bell
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(14, -5);
      ctx.lineTo(24, -9);
      ctx.lineTo(24, 9);
      ctx.lineTo(14, 5);
      ctx.closePath();
      ctx.fill();
      break;
    }

    // -------------------------------------------------------------
    // 25. ONE PUNCH GLOVE (Saitama Red/Yellow Comic Gauntlet)
    // -------------------------------------------------------------
    case 'one_punch_glove': {
      // Thick Red Gauntlet Cuff
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-6, -6, 8, 12);
      // Bright Yellow Boxing Glove Body
      ctx.fillStyle = '#eab308';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(10, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Heavy Knuckle Plate
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(14, -7, 6, 14);
      // Steam vents
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(8, -8, 3, 2);
      ctx.fillRect(8, 6, 3, 2);
      break;
    }

    // -------------------------------------------------------------
    // 26. THUNDER WARHAMMER (Mjolnir Lightning Hammer)
    // -------------------------------------------------------------
    case 'thunder_warhammer': {
      // Leather Wrapped Handle
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-12, -2, 14, 4);
      // Heavy Nordic Steel Block Head
      ctx.fillStyle = '#475569';
      ctx.fillRect(2, -9, 16, 18);
      // Electric Blue Runes
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.fillRect(4, -6, 12, 3);
      ctx.fillRect(4, 3, 12, 3);
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // 27. SUPER SHOTGUN & HOOK (Doom Double Barrel + Underslung Hook)
    // -------------------------------------------------------------
    case 'super_shotgun_hook': {
      // Wooden Stock & Brass Breaching Lever
      ctx.fillStyle = '#713f12';
      ctx.fillRect(-10, 2, 8, 5);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-2, -4, 8, 8);
      // Double Heavy Steel Barrels
      ctx.fillStyle = '#475569';
      ctx.fillRect(6, -5, 18, 8);
      // Underslung Meat Hook
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(16, 4);
      ctx.lineTo(24, 4);
      ctx.lineTo(27, 8);
      ctx.lineTo(25, 11);
      ctx.lineTo(21, 6);
      ctx.closePath();
      ctx.fill();
      break;
    }

    // -------------------------------------------------------------
    // 28. VIPER HYDRA BOW (Twin-Headed Emerald Serpent Bow)
    // -------------------------------------------------------------
    case 'viper_bow': {
      // Twin Serpent Head Limbs
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-2, 0, 20, -Math.PI * 0.45, Math.PI * 0.45, false);
      ctx.stroke();
      // Glowing Emerald Viper Fangs
      ctx.fillStyle = '#22c55e';
      ctx.shadowColor = '#22c55e';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(8, -16, 3, 0, Math.PI * 2);
      ctx.arc(8, 16, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Toxic Green Bowstring
      const p = isCharging ? -8 * chargeAmount : 0;
      ctx.strokeStyle = '#86efac';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(10, -15);
      ctx.lineTo(-4 + p, 0);
      ctx.lineTo(10, 15);
      ctx.stroke();
      // Poison Arrow
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(-4 + p, -1.5, 26, 3);
      break;
    }

    // -------------------------------------------------------------
    // 29. LIMITLESS CURSED ENERGY (Satoru Gojo Azure Infinity Orbs)
    // -------------------------------------------------------------
    case 'limitless_cursed_energy': {
      // Orbiting Azure Infinity Orbs
      ctx.fillStyle = '#0284c7';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(10, -6, 6, 0, Math.PI * 2);
      ctx.arc(14, 6, 7, 0, Math.PI * 2);
      ctx.fill();
      // Red Reversal Flare Spark
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(22, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // White Infinity Center
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(14, 6, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // -------------------------------------------------------------
    // 30. MALEVOLENT CLEAVER (Ryomen Sukuna Dismantle & Cleave)
    // -------------------------------------------------------------
    case 'malevolent_cleaver': {
      // Dark Bone Wrapped Handle
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(-10, -2.5, 9, 5);
      // Demon Skull Crossplate
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(-1, -7, 4, 14);
      // Broad Butchering Cleaver Blade
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(3, -7);
      ctx.lineTo(26, -9);
      ctx.lineTo(30, 8);
      ctx.lineTo(3, 7);
      ctx.closePath();
      ctx.fill();
      // Razor Crimson Edge Glow
      ctx.strokeStyle = '#ef4444';
      ctx.shadowColor = '#dc2626';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(3, -7);
      ctx.lineTo(26, -9);
      ctx.lineTo(30, 8);
      ctx.stroke();
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // 31. KI BLAST CANNON (Goku Golden Ki Gauntlets)
    // -------------------------------------------------------------
    case 'ki_blast_cannon': {
      // Golden Saiyan Wristbands
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(-6, -5, 8, 10);
      // Golden Ki Flare Core
      ctx.fillStyle = '#eab308';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(12, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      // Super Saiyan White Energy Flare
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(12, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // 32. RASENGAN KUNAI (Naruto Three-Pronged Flying Raijin Kunai)
    // -------------------------------------------------------------
    case 'rasengan_kunai': {
      // Wrapped Kunai Handle
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-10, -1.5, 9, 3);
      // Three-Pronged Black Steel Blade
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-1, -6);
      ctx.lineTo(4, -2);
      ctx.lineTo(18, 0);
      ctx.lineTo(4, 2);
      ctx.lineTo(-1, 6);
      ctx.closePath();
      ctx.fill();
      // Spinning Rasengan Wind Orb at tip
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(22, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // 33. GUM GUM PISTOL (Luffy Gear 5 Haki Fist)
    // -------------------------------------------------------------
    case 'gum_gum_pistol': {
      // Stretching Rubber Arm
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(-12, -3, 14, 6);
      // Hardened Black Busoshoku Haki Fist
      ctx.fillStyle = '#0f172a';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(12, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // White Gear 5 Steam Clouds
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(6, -8, 4, 0, Math.PI * 2);
      ctx.arc(14, -9, 4, 0, Math.PI * 2);
      ctx.arc(18, 7, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // -------------------------------------------------------------
    // 34. CONSECUTIVE PUNCHES (Saitama Supersonic Fist After-Images)
    // -------------------------------------------------------------
    case 'consecutive_punches': {
      // Red Hero Glove
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(8, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      // Supersonic Yellow Shockwave Cones
      ctx.strokeStyle = '#f59e0b';
      ctx.shadowColor = '#fde68a';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(8, 0, 14, -Math.PI / 3, Math.PI / 3, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8, 0, 20, -Math.PI / 3, Math.PI / 3, false);
      ctx.stroke();
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // 35. DEMON KING DAGGERS (Sung Jin-Woo Monarch Daggers)
    // -------------------------------------------------------------
    case 'demon_king_daggers': {
      // Twin Jagged Shadow Blades
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(-8, -2, 7, 4);
      // Dark Monarch Curved Blade
      ctx.fillStyle = '#7c3aed';
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(24, -2);
      ctx.lineTo(28, 0);
      ctx.lineTo(24, 2);
      ctx.lineTo(0, 4);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      // Bleeding Shadow Glow Edge
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      break;
    }

    // -------------------------------------------------------------
    // 36. RED LIGHTSABER (Darth Vader Sith Crimson Saber)
    // -------------------------------------------------------------
    case 'red_lightsaber': {
      // Cylindrical Black & Chrome Sith Hilt
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-10, -3, 12, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-8, -3.5, 2, 7);
      ctx.fillRect(-4, -3.5, 2, 7);
      // Emitter Nozzle
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(2, -3, 3, 6);
      // Intense Crimson Plasma Blade
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#dc2626';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(5, -3.5);
      ctx.lineTo(36, -2.5);
      ctx.arc(36, 0, 2.5, -Math.PI / 2, Math.PI / 2, false);
      ctx.lineTo(5, 3.5);
      ctx.closePath();
      ctx.fill();
      // White Specular Plasma Core
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(6, -1, 30, 2);
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // 37. SUSANOO BLADE (Madara Ethereal Blue Titan Odachi)
    // -------------------------------------------------------------
    case 'susanoo_blade': {
      // Ethereal Blue Chakra Hilt
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(-12, -3, 10, 6);
      // Susanoo Tomoe Guard
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(-2, -8, 4, 16);
      // Colossal Blazing Blue Chakra Blade
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#60a5fa';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(2, -5);
      ctx.quadraticCurveTo(20, -7, 40, -3);
      ctx.lineTo(44, 0);
      ctx.quadraticCurveTo(20, 5, 2, 5);
      ctx.closePath();
      ctx.fill();
      // White Fiery Core
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -1.5, 36, 3);
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // 38. MASAMUNE BLADE (Sephiroth 7-Foot Silver Odachi)
    // -------------------------------------------------------------
    case 'masamune_blade': {
      // Long Black Tsukamaki Hilt
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-14, -2, 12, 4);
      // Small Black Tsuba
      ctx.fillStyle = '#334155';
      ctx.fillRect(-2, -5, 3, 10);
      // Ultra-Long Razor Silver Blade
      ctx.fillStyle = '#f8fafc';
      ctx.shadowColor = '#e2e8f0';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(1, -2);
      ctx.lineTo(46, -1);
      ctx.lineTo(50, 0);
      ctx.lineTo(46, 1);
      ctx.lineTo(1, 2);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      // Single Black Wing/Feather Ornament on Hilt
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.quadraticCurveTo(-14, -10, -18, -8);
      ctx.quadraticCurveTo(-14, -5, -10, -2);
      ctx.closePath();
      ctx.fill();
      break;
    }

    // -------------------------------------------------------------
    // 39. THE WORLD KNIVES (DIO 5-Fan Golden Time-Stop Knives)
    // -------------------------------------------------------------
    case 'the_world_knives': {
      // Fan of 5 Razor Throwing Knives with Green Time Aura
      const offsets = [-8, -4, 0, 4, 8];
      offsets.forEach((oy, idx) => {
        ctx.save();
        ctx.translate(2 + Math.abs(oy) * 0.4, oy);
        ctx.rotate((oy / 8) * 0.2);
        // Golden Handle
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(-6, -1, 5, 2);
        // Razor Steel Blade
        ctx.fillStyle = '#facc15';
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(16, 0);
        ctx.lineTo(0, 2);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();
      });
      break;
    }

    // -------------------------------------------------------------
    // LEVEL 1 THEME: ANCIENT SANCTUM & NATURE
    // -------------------------------------------------------------
    case 'sylvan_bramble_bow': {
      // Recurve living wood bow with green foliage
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 16, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      // Bowstring
      ctx.strokeStyle = isCharging ? '#4ade80' : '#86efac';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(11, -11);
      if (isCharging) {
        ctx.lineTo(-4 - chargeAmount * 6, 0);
      } else {
        ctx.lineTo(0, 0);
      }
      ctx.lineTo(11, 11);
      ctx.stroke();
      // Emerald leaf bud
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(12, -12, 4, 2, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'verdant_thorn_spear': {
      // Long wooden spear shaft
      ctx.fillStyle = '#166534';
      ctx.fillRect(-12, -2, 38, 4);
      // Barbed jade spearhead
      ctx.fillStyle = '#22c55e';
      ctx.shadowColor = '#4ade80';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(24, -5);
      ctx.lineTo(36, 0);
      ctx.lineTo(24, 5);
      ctx.lineTo(26, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      // Thorn barbs
      ctx.fillStyle = '#15803d';
      ctx.fillRect(16, -4, 3, 2);
      ctx.fillRect(10, 2, 3, 2);
      break;
    }

    case 'nature_wrath_shotgun': {
      // Quad wooden barrel shotgun
      ctx.fillStyle = '#14532d';
      ctx.fillRect(-4, 2, 6, 8); // grip
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, -4, 20, 8); // body
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(20, -5, 4, 4); // top barrel
      ctx.fillRect(20, 1, 4, 4); // bottom barrel
      // Glowing green runes
      ctx.fillStyle = '#86efac';
      ctx.fillRect(6, -2, 8, 3);
      break;
    }

    case 'druid_oak_staff': {
      // Ancient wooden staff
      ctx.fillStyle = '#713f12';
      ctx.fillRect(-10, -2, 32, 4);
      // Head ring & Emerald Orb
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, -6, 12, 12);
      ctx.fillStyle = '#10b981';
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(26, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // LEVEL 2 THEME: MOLTEN INFERNO & LAVA FORGE
    // -------------------------------------------------------------
    case 'magma_molten_claymore': {
      // Obsidian Claymore with glowing lava fissures
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-8, -2, 6, 4); // grip
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-2, -6, 3, 12); // crossguard
      // Jagged obsidian blade
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(1, -5);
      ctx.lineTo(26, -4);
      ctx.lineTo(34, 0);
      ctx.lineTo(26, 4);
      ctx.lineTo(1, 5);
      ctx.closePath();
      ctx.fill();
      // Glowing magma core
      ctx.fillStyle = '#f97316';
      ctx.shadowColor = '#ea580c';
      ctx.shadowBlur = 8;
      ctx.fillRect(4, -1, 22, 2);
      ctx.shadowBlur = 0;
      break;
    }

    case 'pyroclast_plasma_rifle': {
      // Magma Plasma Rifle
      ctx.fillStyle = '#292524';
      ctx.fillRect(-3, 2, 5, 7); // grip
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, -4, 22, 7); // frame
      // Dual glowing plasma heating coils
      ctx.fillStyle = '#ea580c';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 6;
      ctx.fillRect(4, -5, 12, 2);
      ctx.fillRect(4, 3, 12, 2);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fdba74';
      ctx.fillRect(22, -3, 3, 5);
      break;
    }

    case 'volcano_flame_cannon': {
      // Heavy wide magma furnace cannon
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(-6, 2, 6, 8); // stock/grip
      ctx.fillStyle = '#44403c';
      ctx.fillRect(0, -6, 20, 12); // cannon chamber
      // Glowing fiery muzzle
      ctx.fillStyle = '#dc2626';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 10;
      ctx.fillRect(20, -7, 4, 14);
      ctx.shadowBlur = 0;
      break;
    }

    case 'infernal_meteor_hammer': {
      // Meteor Hammer Shaft & Spiked Fire Head
      ctx.fillStyle = '#57534e';
      ctx.fillRect(-8, -2, 24, 4);
      // Spiked Meteor Head
      ctx.fillStyle = '#ea580c';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(20, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Spikes
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(18, -12, 4, 4);
      ctx.fillRect(18, 8, 4, 4);
      ctx.fillRect(28, -2, 4, 4);
      break;
    }

    // -------------------------------------------------------------
    // LEVEL 3 THEME: GLACIAL CITADEL & CRYOMANCY
    // -------------------------------------------------------------
    case 'cryo_frostbite_crossbow': {
      // Heavy Crystalline Crossbow
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-6, -2, 24, 4); // stock
      // Cyan ice bow limbs
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(12, -14);
      ctx.lineTo(8, 0);
      ctx.lineTo(12, 14);
      ctx.stroke();
      ctx.shadowBlur = 0;
      break;
    }

    case 'glacial_shard_cannon': {
      // Ice faceted prism cannon
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(-4, 2, 5, 7); // grip
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, -5, 18, 9); // body
      ctx.fillStyle = '#67e8f9';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 8;
      ctx.fillRect(18, -6, 5, 11);
      ctx.shadowBlur = 0;
      break;
    }

    case 'blizzard_vortex_staff': {
      // Ice crystal staff
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(-10, -2, 32, 4);
      // Floating Snowflake Crystal
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#bae6fd';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(26, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }

    case 'absolute_zero_katana': {
      // Pure Cyan Crystal Katana
      ctx.fillStyle = '#082f49';
      ctx.fillRect(-8, -2, 7, 4); // tsuka
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-1, -5, 2, 10); // tsuba
      ctx.fillStyle = '#67e8f9';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(1, -3);
      ctx.lineTo(30, -1);
      ctx.lineTo(34, 0);
      ctx.lineTo(30, 2);
      ctx.lineTo(1, 3);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // LEVEL 4 THEME: NEON CYBER VOID & TECH
    // -------------------------------------------------------------
    case 'tachyon_railgun': {
      // Sleek Cyber Magenta Railgun
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(-4, 2, 5, 8); // grip
      ctx.fillStyle = '#312e81';
      ctx.fillRect(0, -3, 24, 6); // chassis
      // Dual neon pink accelerator rails
      ctx.fillStyle = '#ec4899';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 8;
      ctx.fillRect(6, -5, 22, 2);
      ctx.fillRect(6, 3, 22, 2);
      ctx.shadowBlur = 0;
      break;
    }

    case 'cyber_plasma_blaster': {
      // Dual Neon Cyber Pistol
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-3, 2, 5, 7);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(0, -4, 18, 7);
      ctx.fillStyle = '#06b6d4';
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 6;
      ctx.fillRect(18, -3, 3, 5);
      ctx.shadowBlur = 0;
      break;
    }

    case 'quantum_singularity_gun': {
      // Void Singularity Gun
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-4, 2, 6, 8);
      ctx.fillStyle = '#581c87';
      ctx.fillRect(0, -5, 18, 10);
      // Pulsing Dark Core
      ctx.fillStyle = '#7c3aed';
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(10, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }

    case 'nano_laser_saber': {
      // High-tech Cyan Energy Saber
      ctx.fillStyle = '#334155';
      ctx.fillRect(-8, -2, 8, 4); // hilt
      ctx.fillStyle = '#06b6d4';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 12;
      ctx.fillRect(0, -2.5, 30, 5);
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // LEVEL 5 THEME: CELESTIAL COSMIC APEX
    // -------------------------------------------------------------
    case 'celestial_sun_scepter': {
      // Golden Solar Scepter
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-10, -2, 32, 4);
      // Shining Sun Emblem
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(26, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }

    case 'astral_supernova_cannon': {
      // Massive White & Gold Supernova Cannon
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-6, 2, 6, 8);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, -6, 22, 12);
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 12;
      ctx.fillRect(22, -7, 4, 14);
      ctx.shadowBlur = 0;
      break;
    }

    case 'chronos_time_bow': {
      // Golden Temporal Hourglass Bow
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 17, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      // Temporal blue string
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(12, -12);
      ctx.lineTo(isCharging ? -4 - chargeAmount * 6 : 0, 0);
      ctx.lineTo(12, 12);
      ctx.stroke();
      ctx.shadowBlur = 0;
      break;
    }

    case 'omnipotent_divine_blade': {
      // Divine Golden Prismatic Claymore
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-10, -2, 8, 4); // grip
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-2, -7, 3, 14); // crossguard
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(1, -5);
      ctx.lineTo(30, -3);
      ctx.lineTo(38, 0);
      ctx.lineTo(30, 3);
      ctx.lineTo(1, 5);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      break;
    }

    // -------------------------------------------------------------
    // DEFAULT GENERIC FALLBACK
    // -------------------------------------------------------------
    default: {
      if (weapon.type === 'melee') {
        ctx.fillStyle = weapon.color || '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(24, 0);
        ctx.lineTo(0, 4);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = weapon.color || '#64748b';
        ctx.fillRect(0, -3, 16, 6);
      }
      break;
    }
  }
}
