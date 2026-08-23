import React from 'react';
import { GameEngineState } from '../systems/gameEngine';
import {
  X,
  Activity,
  Heart,
  Shield,
  Zap,
  Swords,
  Sparkles,
  Award,
  Target,
  Flame,
  Info,
  Clock,
} from 'lucide-react';
import { PERKS } from '../data/perks';

interface StatsModalProps {
  state: GameEngineState;
  onClose: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({ state, onClose }) => {
  const { player, primaryWeapon, secondaryWeapon, activeWeaponIndex, dungeon } = state;
  const stats = player.stats;
  const guardian = stats.equippedGuardian;

  // Resolve perk objects
  const perkMap = new Map(PERKS.map((p) => [p.id, p]));
  const activePerksList = state.activeBuffs
    .map((id) => perkMap.get(id))
    .filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0c16]/90 backdrop-blur-md p-3 sm:p-5 select-none font-mono">
      <div className="bg-[#141424] border-2 border-[#3effc3] shadow-[10px_10px_0px_#000] w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#1a1a2e] border-b-2 border-[#252545]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#0c0c16] border-2 border-[#3effc3] flex items-center justify-center text-[#3effc3]">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black uppercase tracking-wider text-white">
                HERO STATUS & ACTIVE BUFFS COMPENDIUM
              </h2>
              <div className="text-[10px] text-[#8a8aa8]">
                Level {dungeon.stage}-{dungeon.floor} • {player.hero.name} ({player.hero.title})
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-[#0c0c16] hover:bg-[#252545] text-[#8a8aa8] hover:text-white border border-[#252545] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 p-5 overflow-y-auto bg-[#0c0c16]/60 flex flex-col gap-4 text-xs text-[#cbd5e1]">
          {/* SECTION 1: CORE ATTRIBUTES GRID */}
          <div className="bg-[#141424] border-2 border-[#252545] p-4 shadow-[3px_3px_0px_#000]">
            <div className="text-xs font-black uppercase tracking-wider text-[#3effc3] mb-3 flex items-center gap-1.5">
              <Target className="w-4 h-4" /> CORE ATTRIBUTES & STATS
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* HP */}
              <div className="p-2.5 bg-[#0c0c16] border border-[#ef4444]/40 flex flex-col justify-between">
                <div className="flex items-center gap-1 text-[10px] text-[#ef4444] font-bold uppercase">
                  <Heart className="w-3.5 h-3.5" /> HEALTH
                </div>
                <div className="text-sm font-black text-white mt-1">
                  {stats.hp} / {stats.maxHp}
                </div>
              </div>

              {/* SHIELD */}
              <div className="p-2.5 bg-[#0c0c16] border border-[#3b82f6]/40 flex flex-col justify-between">
                <div className="flex items-center gap-1 text-[10px] text-[#3b82f6] font-bold uppercase">
                  <Shield className="w-3.5 h-3.5" /> SHIELD
                </div>
                <div className="text-sm font-black text-white mt-1">
                  {stats.shield} / {stats.maxShield}
                </div>
              </div>

              {/* ENERGY */}
              <div className="p-2.5 bg-[#0c0c16] border border-[#38bdf8]/40 flex flex-col justify-between">
                <div className="flex items-center gap-1 text-[10px] text-[#38bdf8] font-bold uppercase">
                  <Zap className="w-3.5 h-3.5" /> ENERGY
                </div>
                <div className="text-sm font-black text-white mt-1">
                  {stats.energy} / {stats.maxEnergy}
                </div>
              </div>

              {/* SPEED */}
              <div className="p-2.5 bg-[#0c0c16] border border-[#22c55e]/40 flex flex-col justify-between">
                <div className="flex items-center gap-1 text-[10px] text-[#22c55e] font-bold uppercase">
                  <Activity className="w-3.5 h-3.5" /> MOVEMENT SPD
                </div>
                <div className="text-sm font-black text-white mt-1">
                  {Math.round(stats.speed)}
                </div>
              </div>

              {/* CRIT CHANCE */}
              <div className="p-2.5 bg-[#0c0c16] border border-[#ffd700]/40 flex flex-col justify-between">
                <div className="flex items-center gap-1 text-[10px] text-[#ffd700] font-bold uppercase">
                  <Flame className="w-3.5 h-3.5" /> CRIT CHANCE
                </div>
                <div className="text-sm font-black text-white mt-1">
                  {Math.round(stats.critRate * 100)}%
                </div>
              </div>

              {/* COOLDOWN REDUCTION */}
              <div className="p-2.5 bg-[#0c0c16] border border-[#a855f7]/40 flex flex-col justify-between">
                <div className="flex items-center gap-1 text-[10px] text-[#a855f7] font-bold uppercase">
                  <Clock className="w-3.5 h-3.5" /> CD REDUCTION
                </div>
                <div className="text-sm font-black text-white mt-1">
                  {Math.round(stats.cooldownReduction * 100)}%
                </div>
              </div>

              {/* ACCURACY */}
              <div className="p-2.5 bg-[#0c0c16] border border-[#14b8a6]/40 flex flex-col justify-between">
                <div className="flex items-center gap-1 text-[10px] text-[#14b8a6] font-bold uppercase">
                  <Target className="w-3.5 h-3.5" /> SPREAD SPREAD
                </div>
                <div className="text-sm font-black text-white mt-1">
                  {stats.accuracy < 1 ? 'Pinpoint (Laser)' : 'Standard'}
                </div>
              </div>

              {/* REVIVE */}
              <div className="p-2.5 bg-[#0c0c16] border border-[#fbbf24]/40 flex flex-col justify-between">
                <div className="flex items-center gap-1 text-[10px] text-[#fbbf24] font-bold uppercase">
                  <Sparkles className="w-3.5 h-3.5" /> LVL REVIVE
                </div>
                <div className={`text-xs font-black mt-1 ${state.hasRevive ? 'text-[#3effc3]' : 'text-[#8a8aa8]'}`}>
                  {state.hasRevive ? 'READY (1/1)' : 'USED'}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: EQUIPPED GUARDIAN (1 EQUIPPED RULE) */}
          <div className="bg-[#141424] border-2 border-[#252545] p-4 shadow-[3px_3px_0px_#000]">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-black uppercase tracking-wider text-[#ffd700] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> EQUIPPED GUARDIAN
              </div>
              <span className="text-[10px] text-[#8a8aa8] uppercase">
                LIMIT: EXACTLY 1 EQUIPPED
              </span>
            </div>

            {guardian ? (
              <div
                className="p-3.5 bg-[#0c0c16] border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-[2px_2px_0px_#000]"
                style={{ borderColor: guardian.color }}
              >
                <div>
                  <div className="text-sm font-black uppercase" style={{ color: guardian.color }}>
                    {guardian.name}
                  </div>
                  <div className="text-[10px] text-[#8a8aa8] uppercase font-bold mb-1">
                    {guardian.title}
                  </div>
                  <p className="text-xs text-[#cbd5e1]">{guardian.description}</p>
                </div>
                <div
                  className="px-3 py-1.5 text-xs font-black uppercase border rounded shrink-0"
                  style={{ color: guardian.color, borderColor: guardian.color, backgroundColor: '#141424' }}
                >
                  {guardian.shortBuff}
                </div>
              </div>
            ) : (
              <div className="p-3.5 bg-[#0c0c16] border border-[#252545] text-center text-xs text-[#8a8aa8]">
                No Guardian currently equipped. Pray at an ancient Guardian Sanctuary to receive a divine blessing!
              </div>
            )}
          </div>

          {/* SECTION 3: WEAPON LOADOUT */}
          <div className="bg-[#141424] border-2 border-[#252545] p-4 shadow-[3px_3px_0px_#000]">
            <div className="text-xs font-black uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              <Swords className="w-4 h-4 text-[#fbbf24]" /> ARSENAL LOADOUT
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* PRIMARY WEAPON */}
              <div
                className={`p-3 bg-[#0c0c16] border-2 ${
                  activeWeaponIndex === 0 ? 'border-[#3effc3]' : 'border-[#252545]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-[#8a8aa8] uppercase font-bold">
                    PRIMARY WEAPON {activeWeaponIndex === 0 && '★ [ACTIVE]'}
                  </span>
                  <span className="text-[9px] uppercase font-black px-1.5 py-0.5 bg-[#141424] border rounded text-[#3effc3] border-[#3effc3]/40">
                    {primaryWeapon.rarity}
                  </span>
                </div>
                <div className="text-sm font-black uppercase text-white mb-2 truncate">
                  {primaryWeapon.name}
                </div>
                <div className="grid grid-cols-3 gap-1 text-[10px] text-[#cbd5e1]">
                  <div>DMG: <b className="text-[#f87171]">{primaryWeapon.damage}</b></div>
                  <div>ENG: <b className="text-[#38bdf8]">{primaryWeapon.energyCost}</b></div>
                  <div>SPD: <b className="text-[#fbbf24]">{primaryWeapon.fireRate}/s</b></div>
                </div>
              </div>

              {/* SECONDARY WEAPON */}
              <div
                className={`p-3 bg-[#0c0c16] border-2 ${
                  activeWeaponIndex === 1 ? 'border-[#3effc3]' : 'border-[#252545]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-[#8a8aa8] uppercase font-bold">
                    SECONDARY WEAPON {activeWeaponIndex === 1 && '★ [ACTIVE]'}
                  </span>
                  {secondaryWeapon && (
                    <span className="text-[9px] uppercase font-black px-1.5 py-0.5 bg-[#141424] border rounded text-[#3effc3] border-[#3effc3]/40">
                      {secondaryWeapon.rarity}
                    </span>
                  )}
                </div>
                {secondaryWeapon ? (
                  <>
                    <div className="text-sm font-black uppercase text-white mb-2 truncate">
                      {secondaryWeapon.name}
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-[10px] text-[#cbd5e1]">
                      <div>DMG: <b className="text-[#f87171]">{secondaryWeapon.damage}</b></div>
                      <div>ENG: <b className="text-[#38bdf8]">{secondaryWeapon.energyCost}</b></div>
                      <div>SPD: <b className="text-[#fbbf24]">{secondaryWeapon.fireRate}/s</b></div>
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-[#606080] py-2">
                    Empty Slot — Pick up a secondary weapon on the floor!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 4: ACTIVE DUNGEON PERKS */}
          <div className="bg-[#141424] border-2 border-[#252545] p-4 shadow-[3px_3px_0px_#000]">
            <div className="text-xs font-black uppercase tracking-wider text-white mb-2 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#a855f7]" /> ACTIVE BLESSINGS & PERKS ({activePerksList.length})
            </div>

            {activePerksList.length === 0 ? (
              <div className="p-3 bg-[#0c0c16] border border-[#252545] text-center text-xs text-[#8a8aa8]">
                No perks acquired yet. Clear stages to choose perks between floors!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activePerksList.map((p, idx) => (
                  <div
                    key={`${p?.id}_${idx}`}
                    className="p-2.5 bg-[#0c0c16] border border-[#252545] flex items-start gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-[#fbbf24] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-black text-white">{p?.name}</div>
                      <div className="text-[10px] text-[#8a8aa8]">{p?.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
