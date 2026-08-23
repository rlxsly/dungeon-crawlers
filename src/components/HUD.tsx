import React from 'react';
import { GameEngineState, getFloorCombatProgress } from '../systems/gameEngine';
import {
  Heart,
  Shield,
  Zap,
  Coins,
  Gem,
  Repeat,
  Sparkles,
  Pause,
  Settings,
  Flame,
  Skull,
  Lock,
  Unlock,
  Hand,
  Crosshair,
  BookOpen,
  Activity,
  Target,
} from 'lucide-react';

interface HUDProps {
  state: GameEngineState;
  onPause: () => void;
  onOpenSettings: () => void;
  onOpenStats?: () => void;
  onOpenWeaponsIndex?: () => void;
  onOpenGuide?: () => void;
  onSkillTrigger: () => void;
  onSkill2Trigger?: () => void;
  onWeaponSwitch: () => void;
  onInteractTrigger: () => void;
  onAttackStart?: () => void;
  onAttackEnd?: () => void;
  useAutoAim?: boolean;
  onToggleAutoAim?: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  state,
  onPause,
  onOpenSettings,
  onOpenStats,
  onOpenWeaponsIndex,
  onOpenGuide,
  onSkillTrigger,
  onSkill2Trigger,
  onWeaponSwitch,
  onInteractTrigger,
  onAttackStart,
  onAttackEnd,
  useAutoAim = true,
  onToggleAutoAim,
}) => {
  const {
    player,
    dungeon,
    coins,
    gemsEarned,
    activeWeaponIndex,
    primaryWeapon,
    secondaryWeapon,
    hasRevive,
  } = state;
  const { stats, hero } = player;
  const guardian = stats.equippedGuardian;

  const activeWeapon = activeWeaponIndex === 0 ? primaryWeapon : secondaryWeapon || primaryWeapon;
  const inactiveWeapon = activeWeaponIndex === 0 ? secondaryWeapon : primaryWeapon;

  const skillCdMax = hero.skillCooldown * (1 - stats.cooldownReduction);
  const skillCdRemaining = player.skillCooldownRemaining;

  const skill2CdMax = (hero.skill2Cooldown || 6) * (1 - stats.cooldownReduction);
  const skill2CdRemaining = player.skill2CooldownRemaining || 0;

  const activeBoss = state.enemies.find((e) => e.isBoss);
  const combatProgress = getFloorCombatProgress(state);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 sm:p-5 select-none font-mono z-10 text-[#e0e0ed]">
      {/* --- TOP BAR: STATS, BOSS BAR / FLOOR PROGRESS, MINIMAP, COINS --- */}
      <div className="flex items-start justify-between w-full">
        {/* PLAYER STATUS (HP, SHIELD, ENERGY, GUARDIAN & REVIVE) */}
        <div className="flex flex-col gap-2 pointer-events-auto bg-[#1a1a2e]/95 border-2 border-[#252545] p-3 shadow-[4px_4px_0px_#000000] max-w-[300px] sm:max-w-[350px]">
          {/* HERO NAME & BADGE */}
          <div className="flex items-center justify-between pb-1.5 border-b border-[#252545]">
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-4 border border-[#3effc3] shadow-[1px_1px_0px_#000]"
                style={{ backgroundColor: hero.color }}
              />
              <span className="text-xs sm:text-sm font-bold text-white tracking-wider uppercase">
                {hero.name}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {/* REVIVE BADGE */}
              <div
                className={`px-1.5 py-0.5 border text-[9px] sm:text-[10px] font-bold flex items-center gap-1 ${
                  hasRevive
                    ? 'bg-[#ffd700]/15 border-[#ffd700] text-[#ffd700]'
                    : 'bg-[#252545] border-[#454565] text-[#656585]'
                }`}
                title={
                  hasRevive
                    ? '1 Free Phoenix Revive Ready for this Level!'
                    : 'Level revive used. Recharges next level.'
                }
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>{hasRevive ? 'REVIVE: 1/1' : 'REVIVE: USED'}</span>
              </div>
              <div className="inline-block -skew-x-12 px-2 py-0.5 bg-[#252545] border border-[#3effc3]/40">
                <span className="inline-block skew-x-12 text-[10px] sm:text-xs font-bold text-[#3effc3] tracking-widest uppercase">
                  LVL {dungeon.stage}-{dungeon.floor}
                </span>
              </div>
            </div>
          </div>

          {/* HEALTH (RED - #ff3e3e) */}
          <div className="flex items-center gap-2">
            <div className="w-5 flex items-center justify-center">
              <Heart className="w-3.5 h-3.5 text-[#ff3e3e] fill-[#ff3e3e] shrink-0" />
            </div>
            <div className="flex-1 bg-[#0c0c16] h-3.5 border-2 border-[#252545] relative overflow-hidden">
              <div
                className="h-full bg-[#ff3e3e] transition-all duration-150"
                style={{ width: `${Math.max(0, (stats.hp / stats.maxHp) * 100)}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold text-white drop-shadow-[0_1px_1px_#000]">
                HP {Math.ceil(stats.hp)} / {stats.maxHp}
              </span>
            </div>
          </div>

          {/* SHIELD (ELECTRIC BLUE - #3e93ff) */}
          <div className="flex items-center gap-2">
            <div className="w-5 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-[#3e93ff] fill-[#3e93ff] shrink-0" />
            </div>
            <div className="flex-1 bg-[#0c0c16] h-3.5 border-2 border-[#252545] relative overflow-hidden">
              <div
                className="h-full bg-[#3e93ff] transition-all duration-150"
                style={{ width: `${Math.max(0, (stats.shield / stats.maxShield) * 100)}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold text-white drop-shadow-[0_1px_1px_#000]">
                SHIELD {Math.ceil(stats.shield)} / {stats.maxShield}
              </span>
            </div>
          </div>

          {/* ENERGY (GOLD - #ffd700) */}
          <div className="flex items-center gap-2">
            <div className="w-5 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-[#ffd700] fill-[#ffd700] shrink-0" />
            </div>
            <div className="flex-1 bg-[#0c0c16] h-3.5 border-2 border-[#252545] relative overflow-hidden">
              <div
                className="h-full bg-[#ffd700] transition-all duration-150"
                style={{ width: `${Math.max(0, (stats.energy / stats.maxEnergy) * 100)}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold text-[#0c0c16] font-mono">
                ENERGY {Math.floor(stats.energy)} / {stats.maxEnergy}
              </span>
            </div>
          </div>

          {/* EQUIPPED GUARDIAN BADGE */}
          {guardian ? (
            <div
              className="mt-0.5 px-2 py-1 bg-[#0c0c16] border flex items-center justify-between text-[10px]"
              style={{ borderColor: guardian.color }}
            >
              <div className="flex items-center gap-1.5 font-bold" style={{ color: guardian.color }}>
                <Sparkles className="w-3 h-3" />
                <span className="truncate max-w-[140px] uppercase">{guardian.name}</span>
              </div>
              <span className="text-[9px] text-[#ffd700] font-mono font-bold">
                {guardian.shortBuff}
              </span>
            </div>
          ) : (
            <div className="mt-0.5 px-2 py-0.5 bg-[#0c0c16] border border-[#252545] text-[9px] text-[#8a8aa8] text-center">
              No Guardian Equipped (Limit: 1)
            </div>
          )}
        </div>

        {/* TOP CENTER: BOSS HEALTH BAR OR ROOM PROGRESS */}
        <div className="flex-1 flex flex-col items-center justify-start px-2 sm:px-6 pointer-events-none">
          {activeBoss ? (
            <div
              className={`w-full max-w-[480px] bg-[#1a1a2e]/95 border-2 ${
                activeBoss.isLeadingBoss || dungeon.floor === 3
                  ? 'border-[#ffd700] shadow-[0_0_12px_rgba(255,215,0,0.35)]'
                  : 'border-[#ef4444]'
              } p-2.5 shadow-[4px_4px_0px_#000000] animate-in fade-in slide-in-from-top duration-300`}
            >
              <div className="flex items-center justify-between pb-1 text-xs font-bold">
                <div className="flex items-center gap-1.5 text-[#ef4444]">
                  <Skull
                    className={`w-4 h-4 ${
                      activeBoss.isLeadingBoss || dungeon.floor === 3
                        ? 'text-[#ffd700]'
                        : 'text-[#ef4444]'
                    } animate-pulse`}
                  />
                  <span className="text-white uppercase tracking-wider">{activeBoss.name}</span>
                  {(activeBoss.isLeadingBoss || dungeon.floor === 3) && (
                    <span className="text-[9px] px-1.5 py-0.5 bg-[#ffd700]/20 border border-[#ffd700] text-[#ffd700] font-mono">
                      👑 LEADING BOSS
                    </span>
                  )}
                </div>
                <span className="text-[#ffd700] text-[11px] font-mono">
                  {Math.max(0, Math.ceil(activeBoss.hp))} / {activeBoss.maxHp}
                </span>
              </div>
              <div className="h-4 bg-[#0c0c16] border border-[#252545] relative overflow-hidden">
                <div
                  className={`h-full ${
                    activeBoss.isLeadingBoss || dungeon.floor === 3
                      ? 'bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#fde047]'
                      : 'bg-gradient-to-r from-[#b91c1c] via-[#ef4444] to-[#f87171]'
                  } transition-all duration-150`}
                  style={{ width: `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%` }}
                />
              </div>
            </div>
          ) : (
            <div
              className={`px-3 py-1 bg-[#1a1a2e]/90 border text-xs font-bold shadow-[2px_2px_0px_#000] flex items-center gap-2 ${
                combatProgress.allCleared
                  ? 'border-[#3effc3] text-[#3effc3]'
                  : 'border-[#ef4444]/60 text-[#e0e0ed]'
              }`}
            >
              {combatProgress.allCleared ? (
                <>
                  <Unlock className="w-3.5 h-3.5 text-[#3effc3]" />
                  <span>ALL MONSTERS DEFEATED • BOSS CHAMBER OPEN!</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-[#ef4444]" />
                  <span>
                    BOSS SEALED • Clear all rooms ({combatProgress.cleared}/{combatProgress.total})
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* TOP RIGHT: CURRENCY, COMPENDIUM BUTTONS & MINIMAP */}
        <div className="flex flex-col items-end gap-2 pointer-events-auto">
          {/* CURRENCY & MODAL TRIGGER BUTTONS */}
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            <div className="flex items-center gap-1 px-2.5 py-1 bg-[#1a1a2e] border-2 border-[#252545] text-[#ffd700] font-bold text-xs shadow-[2px_2px_0px_#000]">
              <Coins className="w-3.5 h-3.5 text-[#ffd700] fill-[#ffd700]" />
              <span>{coins}</span>
            </div>
            <div className="flex items-center gap-1 px-2.5 py-1 bg-[#1a1a2e] border-2 border-[#252545] text-[#3effc3] font-bold text-xs shadow-[2px_2px_0px_#000]">
              <Gem className="w-3.5 h-3.5 text-[#3effc3] fill-[#3effc3]" />
              <span>{gemsEarned}</span>
            </div>

            {/* STATS BUTTON */}
            {onOpenStats && (
              <button
                onClick={onOpenStats}
                className="p-1.5 bg-[#1a1a2e] hover:bg-[#252545] hover:border-[#3effc3] border-2 border-[#252545] text-[#3effc3] shadow-[2px_2px_0px_#000] cursor-pointer"
                title="View Stats, Equipped Guardian, Buffs & Arsenal"
              >
                <Activity className="w-4 h-4" />
              </button>
            )}

            {/* WEAPONS INDEX BUTTON */}
            {onOpenWeaponsIndex && (
              <button
                onClick={onOpenWeaponsIndex}
                className="p-1.5 bg-[#1a1a2e] hover:bg-[#252545] hover:border-[#fbbf24] border-2 border-[#252545] text-[#fbbf24] shadow-[2px_2px_0px_#000] cursor-pointer"
                title="Weapons Compendium & Rarity Index"
              >
                <Target className="w-4 h-4" />
              </button>
            )}

            {/* GUIDE BUTTON */}
            {onOpenGuide && (
              <button
                onClick={onOpenGuide}
                className="p-1.5 bg-[#1a1a2e] hover:bg-[#252545] hover:border-[#38bdf8] border-2 border-[#252545] text-[#38bdf8] shadow-[2px_2px_0px_#000] cursor-pointer"
                title="Adventurer's Field Guide & Manual"
              >
                <BookOpen className="w-4 h-4" />
              </button>
            )}

            {/* SETTINGS */}
            <button
              onClick={onOpenSettings}
              className="p-1.5 bg-[#1a1a2e] hover:bg-[#252545] hover:border-[#e0e0ed] border-2 border-[#252545] text-[#e0e0ed] shadow-[2px_2px_0px_#000] cursor-pointer"
              title="Settings & Reset Data"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* PAUSE */}
            <button
              onClick={onPause}
              className="p-1.5 bg-[#1a1a2e] hover:bg-[#252545] hover:border-[#e0e0ed] border-2 border-[#252545] text-[#e0e0ed] shadow-[2px_2px_0px_#000] cursor-pointer"
              title="Pause"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>

          {/* MINIMAP */}
          <div className="bg-[#1a1a2e]/95 border-2 border-[#252545] p-2 shadow-[4px_4px_0px_#000000] flex flex-col items-center">
            <div className="grid grid-cols-4 gap-1 p-1 bg-[#0c0c16] border border-[#252545]">
              {Array.from({ length: 4 }).map((_, rIdx) =>
                Array.from({ length: 4 }).map((_, cIdx) => {
                  const room = dungeon.rooms.find((r) => r.gridX === cIdx && r.gridY === rIdx);
                  if (!room) {
                    return <div key={`${rIdx}_${cIdx}`} className="w-4 h-4 bg-transparent" />;
                  }

                  const isCurrent = state.currentRoom.id === room.id;
                  const isVisited = room.visited;

                  let cellColor = 'bg-[#252545]/40';
                  if (isCurrent) cellColor = 'bg-[#3effc3] animate-pulse';
                  else if (isVisited) {
                    if (room.type === 'start') cellColor = 'bg-[#3e93ff]';
                    else if (room.type === 'shop') cellColor = 'bg-[#ffd700]';
                    else if (room.type === 'chest') cellColor = 'bg-[#3effc3]/80';
                    else if (room.type === 'guardian') cellColor = 'bg-[#a855f7]';
                    else if (room.type === 'upgrade') cellColor = 'bg-[#f97316]';
                    else if (room.type === 'boss')
                      cellColor = combatProgress.allCleared ? 'bg-[#ff3e3e]' : 'bg-[#7f1d1d]';
                    else cellColor = room.cleared ? 'bg-[#3b82f6]/60' : 'bg-[#8a8aa8]';
                  }

                  return (
                    <div
                      key={`${rIdx}_${cIdx}`}
                      className={`w-4 h-4 transition-colors ${cellColor} flex items-center justify-center border border-[#0c0c16]`}
                      title={room.type}
                    >
                      {room.type === 'boss' && isVisited && (
                        <div
                          className={`w-1.5 h-1.5 ${
                            combatProgress.allCleared ? 'bg-white' : 'bg-[#ef4444]'
                          }`}
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>
            <div className="text-[9px] text-[#8a8aa8] font-bold mt-1 tracking-wider uppercase">
              ROOM {dungeon.stage}-{dungeon.floor}
            </div>
          </div>
        </div>
      </div>

      {/* --- BOTTOM BAR: WEAPON SLOTS & INTERACTIVE ACTION BUTTONS --- */}
      <div className="flex items-end justify-between w-full pointer-events-auto">
        {/* ACTIVE & SECONDARY WEAPON CARDS */}
        <div className="flex items-center gap-2.5">
          {/* PRIMARY / ACTIVE WEAPON */}
          <div className="flex items-center gap-3 bg-[#1a1a2e]/95 border-2 border-[#3effc3] p-2.5 sm:p-3 shadow-[4px_4px_0px_#000000] min-w-[170px] sm:min-w-[210px]">
            <div
              className="w-10 h-10 flex items-center justify-center border-2 border-[#0c0c16] shadow-sm"
              style={{ backgroundColor: activeWeapon.color }}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs sm:text-sm font-bold text-white leading-tight uppercase tracking-wide">
                {activeWeapon.name}
              </span>
              <div className="flex items-center gap-2 mt-1 text-[10px] text-[#8a8aa8]">
                <span>
                  DMG: <b className="text-[#ff3e3e]">{activeWeapon.damage}</b>
                </span>
                <span>
                  COST: <b className="text-[#ffd700]">{activeWeapon.energyCost}</b>
                </span>
              </div>
            </div>
          </div>

          {/* SECONDARY WEAPON / SWITCH BUTTON */}
          {secondaryWeapon && (
            <button
              onClick={onWeaponSwitch}
              className="flex items-center gap-2 bg-[#1a1a2e] hover:bg-[#252545] hover:border-[#3e93ff] active:translate-x-0.5 active:translate-y-0.5 border-2 border-[#252545] p-2.5 text-[#e0e0ed] shadow-[4px_4px_0px_#000000] transition-all cursor-pointer group"
              title="Switch Weapon (R / TAB / Mouse Wheel)"
            >
              <div
                className="w-8 h-8 flex items-center justify-center opacity-80 group-hover:opacity-100 border border-[#0c0c16]"
                style={{ backgroundColor: inactiveWeapon?.color || '#252545' }}
              >
                <Repeat className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-bold hidden sm:inline text-[#8a8aa8] group-hover:text-white uppercase">
                [R] SWAP
              </span>
            </button>
          )}
        </div>

        {/* ON-SCREEN ACTION CONTROLS (DESKTOP & TOUCH ACCESSIBLE) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* AUTO AIM TOGGLE BUTTON */}
          {onToggleAutoAim && (
            <button
              onClick={onToggleAutoAim}
              className={`w-11 h-11 sm:w-13 sm:h-13 flex flex-col items-center justify-center font-bold shadow-[4px_4px_0px_#000000] transition-all cursor-pointer border-2 ${
                useAutoAim
                  ? 'bg-[#1a1a2e] border-[#3effc3] text-[#3effc3] hover:bg-[#3effc3]/20'
                  : 'bg-[#1a1a2e] border-[#656585] text-[#8a8aa8] hover:border-[#e0e0ed]'
              }`}
              title={`Auto-Aim: ${useAutoAim ? 'ON (Assisted)' : 'OFF (Manual Mouse Aim)'}`}
            >
              <Crosshair className="w-3.5 h-3.5 sm:w-4 sm:h-4 mb-0.5" />
              <span className="text-[7px] sm:text-[8px] font-black uppercase tracking-wider">
                {useAutoAim ? 'AUTO' : 'MANUAL'}
              </span>
            </button>
          )}

          {/* INTERACT BUTTON [SPACE / F / USE] (Replaces Leap per user request) */}
          <button
            onClick={onInteractTrigger}
            className="relative w-13 h-13 sm:w-16 sm:h-16 flex flex-col items-center justify-center font-bold text-[#ffd700] bg-[#1a1a2e] hover:bg-[#ffd700] hover:text-[#0c0c16] active:translate-x-0.5 active:translate-y-0.5 border-2 border-[#ffd700] shadow-[4px_4px_0px_#000000] transition-all cursor-pointer"
            title="Interact [SPACE / F / Click]: Open chests, pick weapons, commune with Guardians, use portal"
          >
            <Hand className="w-5 h-5 sm:w-6 sm:h-6 mb-0.5" />
            <span className="text-[7px] sm:text-[9px] font-black tracking-widest uppercase">
              [SPACE] USE
            </span>
          </button>

          {/* SKILL 2 (HOTKEY: Q) */}
          <button
            onClick={onSkill2Trigger}
            disabled={skill2CdRemaining > 0}
            className={`relative w-13 h-13 sm:w-16 sm:h-16 flex flex-col items-center justify-center font-bold text-white shadow-[4px_4px_0px_#000000] transition-all cursor-pointer ${
              skill2CdRemaining > 0
                ? 'bg-[#1a1a2e] text-[#656585] border-2 border-[#252545] cursor-not-allowed opacity-75'
                : 'bg-[#1a1a2e] hover:bg-[#a855f7] hover:text-[#0c0c16] active:translate-x-0.5 active:translate-y-0.5 border-2 border-[#a855f7] text-[#c084fc]'
            }`}
            title={`Skill 2 [Q]: ${hero.skill2Name || 'Special Ability'} - ${hero.skill2Description || ''}`}
          >
            {skill2CdRemaining > 0 && (
              <div className="absolute inset-0 bg-[#0c0c16]/80 flex items-center justify-center border border-[#252545]">
                <span className="text-xs sm:text-sm font-extrabold text-[#ffd700] font-mono">
                  {skill2CdRemaining.toFixed(1)}s
                </span>
              </div>
            )}
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5" />
            <span className="text-[8px] sm:text-[9px] font-black tracking-widest uppercase">
              [Q] SKILL 2
            </span>
          </button>

          {/* SKILL 1 (HOTKEY: E) */}
          <button
            onClick={onSkillTrigger}
            disabled={skillCdRemaining > 0}
            className={`relative w-13 h-13 sm:w-16 sm:h-16 flex flex-col items-center justify-center font-bold text-white shadow-[4px_4px_0px_#000000] transition-all cursor-pointer ${
              skillCdRemaining > 0
                ? 'bg-[#1a1a2e] text-[#656585] border-2 border-[#252545] cursor-not-allowed opacity-75'
                : 'bg-[#1a1a2e] hover:bg-[#3effc3] hover:text-[#0c0c16] active:translate-x-0.5 active:translate-y-0.5 border-2 border-[#3effc3] text-[#3effc3]'
            }`}
            title={`Skill 1 [E]: ${hero.skillName} - ${hero.skillDescription}`}
          >
            {skillCdRemaining > 0 && (
              <div className="absolute inset-0 bg-[#0c0c16]/80 flex items-center justify-center border border-[#252545]">
                <span className="text-xs sm:text-sm font-extrabold text-[#ffd700] font-mono">
                  {skillCdRemaining.toFixed(1)}s
                </span>
              </div>
            )}
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 mb-0.5" />
            <span className="text-[8px] sm:text-[9px] font-black tracking-widest uppercase">
              [E] SKILL 1
            </span>
          </button>

          {/* ON-SCREEN SHOOT / ATTACK BUTTON [J / CLICK] */}
          {onAttackStart && onAttackEnd && (
            <button
              onMouseDown={onAttackStart}
              onMouseUp={onAttackEnd}
              onTouchStart={onAttackStart}
              onTouchEnd={onAttackEnd}
              className="relative w-13 h-13 sm:w-16 sm:h-16 flex flex-col items-center justify-center font-bold text-[#0c0c16] bg-[#ff3e3e] hover:bg-[#ff5555] active:translate-x-0.5 active:translate-y-0.5 border-2 border-[#ff3e3e] shadow-[4px_4px_0px_#000000] transition-all cursor-pointer"
              title="Attack / Shoot [J / Mouse 1 / Click]"
            >
              <Flame className="w-5 h-5 sm:w-6 sm:h-6 mb-0.5 fill-[#0c0c16]" />
              <span className="text-[8px] sm:text-[9px] font-black tracking-widest uppercase">
                [J] FIRE
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
