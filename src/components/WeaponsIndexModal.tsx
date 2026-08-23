import React, { useState, useMemo } from 'react';
import { WEAPONS } from '../data/weapons';
import { Weapon, WeaponRarity } from '../types/game';
import {
  X,
  Search,
  Crosshair,
  Zap,
  Flame,
  Shield,
  Sparkles,
  Info,
  Sword,
  Target,
} from 'lucide-react';

interface WeaponsIndexModalProps {
  onClose: () => void;
}

const RARITY_COLORS: Record<WeaponRarity, { border: string; bg: string; text: string; label: string }> = {
  common: { border: '#94a3b8', bg: '#1e293b', text: '#cbd5e1', label: 'COMMON' },
  uncommon: { border: '#22c55e', bg: '#052e16', text: '#4ade80', label: 'UNCOMMON' },
  rare: { border: '#3b82f6', bg: '#172554', text: '#60a5fa', label: 'RARE' },
  epic: { border: '#a855f7', bg: '#3b0764', text: '#c084fc', label: 'EPIC' },
  legendary: { border: '#f59e0b', bg: '#451a03', text: '#fbbf24', label: 'LEGENDARY' },
};

export const WeaponsIndexModal: React.FC<WeaponsIndexModalProps> = ({ onClose }) => {
  const [selectedRarity, setSelectedRarity] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeWeapon, setActiveWeapon] = useState<Weapon | null>(WEAPONS[0] || null);

  const weaponTypes = useMemo(() => {
    const types = new Set<string>();
    WEAPONS.forEach((w) => types.add(w.type));
    return ['all', ...Array.from(types)];
  }, []);

  const filteredWeapons = useMemo(() => {
    return WEAPONS.filter((w) => {
      const matchRarity = selectedRarity === 'all' || w.rarity === selectedRarity;
      const matchType = selectedType === 'all' || w.type === selectedType;
      const matchSearch =
        searchQuery.trim() === '' ||
        w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.type.toLowerCase().includes(searchQuery.toLowerCase());
      return matchRarity && matchType && matchSearch;
    });
  }, [selectedRarity, selectedType, searchQuery]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0c16]/90 backdrop-blur-md p-3 sm:p-5 select-none font-mono">
      <div className="bg-[#141424] border-2 border-[#3effc3] shadow-[10px_10px_0px_#000] w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#1a1a2e] border-b-2 border-[#252545]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#0c0c16] border-2 border-[#3effc3] flex items-center justify-center text-[#3effc3]">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black uppercase tracking-wider text-white">
                WEAPON COMPENDIUM & RARITY INDEX
              </h2>
              <div className="text-[10px] text-[#8a8aa8]">
                {WEAPONS.length} Total Weapons Cataloged • Inspect Rarities, Damage, Fire Rates & Special Effects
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

        {/* CONTROLS BAR: SEARCH & FILTERS */}
        <div className="p-3 sm:p-4 bg-[#0e0e1a] border-b-2 border-[#252545] flex flex-wrap gap-2.5 items-center justify-between">
          {/* SEARCH INPUT */}
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8a8aa8]" />
            <input
              type="text"
              placeholder="Search weapons or effects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-[#141424] border border-[#252545] text-xs text-white placeholder-[#606080] focus:border-[#3effc3] outline-none"
            />
          </div>

          {/* RARITY FILTER PILLS */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            {['all', 'common', 'uncommon', 'rare', 'epic', 'legendary'].map((r) => {
              const isActive = selectedRarity === r;
              const colorInfo = r !== 'all' ? RARITY_COLORS[r as WeaponRarity] : null;
              return (
                <button
                  key={r}
                  onClick={() => setSelectedRarity(r)}
                  className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#3effc3] text-[#0c0c16] border-[#3effc3] shadow-[2px_2px_0px_#000]'
                      : 'bg-[#141424] text-[#8a8aa8] hover:text-white border-[#252545]'
                  }`}
                  style={
                    !isActive && colorInfo
                      ? { color: colorInfo.text, borderColor: `${colorInfo.border}40` }
                      : {}
                  }
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>

        {/* MAIN BODY: 2-COLUMN VIEW (LIST + DETAIL) */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* LEFT: WEAPON GRID / LIST */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 content-start border-r-2 border-[#252545] bg-[#0c0c16]/50">
            {filteredWeapons.length === 0 ? (
              <div className="col-span-full py-12 text-center text-xs text-[#8a8aa8]">
                No weapons found matching your filter criteria.
              </div>
            ) : (
              filteredWeapons.map((w) => {
                const rInfo = RARITY_COLORS[w.rarity] || RARITY_COLORS.common;
                const isSelected = activeWeapon?.id === w.id;
                return (
                  <div
                    key={w.id}
                    onClick={() => setActiveWeapon(w)}
                    className={`p-3 border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 relative ${
                      isSelected
                        ? 'bg-[#1a1a2e] border-[#3effc3] shadow-[4px_4px_0px_#000]'
                        : 'bg-[#141424] hover:bg-[#18182b] border-[#252545]'
                    }`}
                  >
                    {/* TOP INFO */}
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <div className="text-[10px] font-black uppercase" style={{ color: rInfo.text }}>
                          {rInfo.label}
                        </div>
                        <div className="text-xs font-bold text-white truncate max-w-[170px]">
                          {w.name}
                        </div>
                      </div>
                      <div
                        className="px-1.5 py-0.5 text-[9px] uppercase font-bold border rounded"
                        style={{ color: w.color, borderColor: `${w.color}60`, backgroundColor: '#0c0c16' }}
                      >
                        {w.type}
                      </div>
                    </div>

                    {/* QUICK STATS */}
                    <div className="grid grid-cols-3 gap-1 text-[10px] bg-[#0c0c16] p-1.5 border border-[#252545]">
                      <div className="text-[#f87171] font-bold">DMG: {w.damage}</div>
                      <div className="text-[#38bdf8] font-bold">ENG: {w.energyCost}</div>
                      <div className="text-[#fbbf24] font-bold">SPD: {w.fireRate}/s</div>
                    </div>

                    {w.specialEffect && (
                      <div className="text-[9px] text-[#3effc3] font-bold uppercase truncate">
                        ✦ EFFECT: {w.specialEffect}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* RIGHT: SELECTED WEAPON INSPECTOR */}
          {activeWeapon && (
            <div className="w-full md:w-80 lg:w-96 bg-[#141424] p-5 flex flex-col justify-between overflow-y-auto border-t-2 md:border-t-0 border-[#252545]">
              <div>
                {/* RARITY BADGE & TYPE */}
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider border rounded"
                    style={{
                      color: RARITY_COLORS[activeWeapon.rarity].text,
                      borderColor: RARITY_COLORS[activeWeapon.rarity].border,
                      backgroundColor: RARITY_COLORS[activeWeapon.rarity].bg,
                    }}
                  >
                    {RARITY_COLORS[activeWeapon.rarity].label}
                  </span>
                  <span className="text-[11px] text-[#8a8aa8] uppercase font-bold">
                    TYPE: {activeWeapon.type}
                  </span>
                </div>

                {/* NAME & VISUAL BAR */}
                <h3
                  className="text-lg font-black uppercase tracking-wide mb-1"
                  style={{ color: activeWeapon.color }}
                >
                  {activeWeapon.name}
                </h3>
                <div
                  className="h-1 w-full rounded mb-4"
                  style={{ backgroundColor: activeWeapon.color }}
                />

                {/* DETAILED STATS GRID */}
                <div className="bg-[#0c0c16] border-2 border-[#252545] p-3.5 flex flex-col gap-2.5 mb-4 shadow-[3px_3px_0px_#000]">
                  <div className="text-[10px] text-[#8a8aa8] uppercase font-bold border-b border-[#252545] pb-1">
                    COMBAT SPECIFICATIONS
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#8a8aa8]">Base Damage:</span>
                    <span className="font-black text-[#f87171]">{activeWeapon.damage} HP</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#8a8aa8]">Energy Cost:</span>
                    <span className="font-black text-[#38bdf8]">{activeWeapon.energyCost} Orbs</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#8a8aa8]">Fire Rate:</span>
                    <span className="font-black text-[#fbbf24]">{activeWeapon.fireRate} shots/sec</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#8a8aa8]">Critical Strike Chance:</span>
                    <span className="font-black text-[#ffd700]">
                      {Math.round(activeWeapon.critChance * 100)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#8a8aa8]">Bullet Velocity:</span>
                    <span className="font-black text-white">
                      {activeWeapon.bulletSpeed > 0 ? `${activeWeapon.bulletSpeed} px/s` : 'Instant / Melee'}
                    </span>
                  </div>
                  {activeWeapon.bulletCount && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#8a8aa8]">Pellets / Spread:</span>
                      <span className="font-black text-[#a855f7]">
                        {activeWeapon.bulletCount} bullets ({activeWeapon.spreadAngle || 0}°)
                      </span>
                    </div>
                  )}
                  {activeWeapon.specialEffect && (
                    <div className="flex justify-between items-center text-xs bg-[#1a1a2e] p-1.5 border border-[#3effc3]/30">
                      <span className="text-[#3effc3] font-bold">Special Effect:</span>
                      <span className="font-black uppercase text-[#3effc3]">
                        {activeWeapon.specialEffect}
                      </span>
                    </div>
                  )}
                </div>

                {/* DESCRIPTION */}
                <div className="bg-[#0c0c16] border border-[#252545] p-3 text-xs text-[#cbd5e1] leading-relaxed mb-4">
                  <div className="text-[10px] text-[#8a8aa8] uppercase font-bold mb-1">
                    TACTICAL INTEL:
                  </div>
                  {activeWeapon.description}
                </div>
              </div>

              {/* FOOTER INFO */}
              <div className="text-[10px] text-[#8a8aa8] border-t border-[#252545] pt-3 flex items-center justify-between">
                <span>RNG Dungeon Drops & Shop</span>
                <span className="text-[#3effc3]">Forgeable in Lobby</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
