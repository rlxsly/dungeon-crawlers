import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Sparkles,
  Shield,
  Swords,
  Crosshair,
  Heart,
  Gamepad2,
  Zap,
  Dice5,
  RotateCcw,
} from 'lucide-react';
import { GUARDIANS } from '../data/guardians';

interface GuideModalProps {
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'basics' | 'guardians' | 'weapons' | 'revive' | 'controls'>('basics');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0c16]/90 backdrop-blur-md p-3 sm:p-5 select-none font-mono">
      <div className="bg-[#141424] border-2 border-[#3effc3] shadow-[10px_10px_0px_#000] w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#1a1a2e] border-b-2 border-[#252545]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#0c0c16] border-2 border-[#3effc3] flex items-center justify-center text-[#3effc3]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black uppercase tracking-wider text-white">
                DUNGEON CRAWLERS — ADVENTURER'S FIELD GUIDE
              </h2>
              <div className="text-[10px] text-[#8a8aa8]">
                Master the Dungeons, Divine Guardians, Weapon Rarities & Combat Mechanics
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

        {/* TABS NAVIGATION */}
        <div className="flex items-center gap-1 p-2 bg-[#0e0e1a] border-b-2 border-[#252545] overflow-x-auto">
          {[
            { id: 'basics', label: '1. GAME BASICS & RNG', icon: Dice5 },
            { id: 'guardians', label: '2. GUARDIANS (1 EQUIP)', icon: Sparkles },
            { id: 'revive', label: '3. 1 REVIVE PER LEVEL', icon: Heart },
            { id: 'weapons', label: '4. WEAPONS & RARITIES', icon: Swords },
            { id: 'controls', label: '5. CONTROLS REFERENCE', icon: Gamepad2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase tracking-wider border transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#3effc3] text-[#0c0c16] border-[#3effc3] shadow-[2px_2px_0px_#000]'
                    : 'bg-[#141424] text-[#8a8aa8] hover:text-white border-[#252545]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB CONTENT BODY */}
        <div className="flex-1 p-5 overflow-y-auto bg-[#0c0c16]/60 text-xs text-[#cbd5e1] leading-relaxed">
          {/* TAB 1: BASICS & RNG */}
          {activeTab === 'basics' && (
            <div className="flex flex-col gap-4 max-w-3xl">
              <div className="p-4 bg-[#141424] border-2 border-[#252545] shadow-[3px_3px_0px_#000]">
                <h3 className="text-sm font-black text-[#3effc3] uppercase mb-1">
                  🏰 Dungeon Structure & Biomes
                </h3>
                <p className="text-[#8a8aa8] mb-3">
                  Each complete run spans across <b>5 Unique Thematic Levels</b>, with <b>3 Stages per Level</b> (15 Bosses total). Floor 3 of each level culminates in a battle against that biome's legendary Leading Boss!
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 bg-[#0c0c16] border border-[#252545]">
                    <b className="text-white">Level 1:</b> Ancient Ruins & Knights
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#252545]">
                    <b className="text-white">Level 2:</b> Magma Forge & Fire Dragons
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#252545]">
                    <b className="text-white">Level 3:</b> Glacial Citadel & Frost Monarchs
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#252545]">
                    <b className="text-white">Level 4:</b> Cyber Void & Mecha Overlords
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#252545] col-span-full">
                    <b className="text-[#fbbf24]">Level 5:</b> Celestial Apex & Apex Overlord
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#141424] border-2 border-[#252545] shadow-[3px_3px_0px_#000]">
                <h3 className="text-sm font-black text-[#ffd700] uppercase mb-1">
                  🎲 Dynamic RNG Room Spawns
                </h3>
                <p className="text-[#8a8aa8] mb-2">
                  Rooms are procedurally generated and randomized in each stage:
                </p>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-[#cbd5e1]">
                  <li><b className="text-[#fbbf24]">Chest Rooms (65% RNG chance):</b> Free weapon drops, gold, and energy.</li>
                  <li><b className="text-[#3effc3]">Shop Rooms (60% RNG chance):</b> Purchase health potions, energy, and weapons.</li>
                  <li><b className="text-[#a855f7]">Guardian Sanctuaries (55% RNG chance):</b> Commune with ancient Guardians for divine buffs.</li>
                  <li><b className="text-[#f97316]">Upgrade Forge / Spring (50% RNG chance):</b> Forge weapons with +25% DMG or drink sacred spring waters for +1 max shield.</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: GUARDIANS */}
          {activeTab === 'guardians' && (
            <div className="flex flex-col gap-4 max-w-3xl">
              <div className="p-3.5 bg-[#141424] border-2 border-[#3effc3] shadow-[3px_3px_0px_#000]">
                <div className="flex items-center gap-2 text-sm font-black text-[#3effc3] uppercase mb-1">
                  <Sparkles className="w-4 h-4" />
                  THE SACRED GUARDIAN RULE
                </div>
                <p className="text-xs text-white">
                  You can encounter diverse ancient Guardians across the dungeon. <b>ONLY 1 GUARDIAN CAN BE EQUIPPED AT A TIME.</b> When you commune with a new Guardian, its divine blessing replaces your existing Guardian buff.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GUARDIANS.map((g) => (
                  <div
                    key={g.id}
                    className="p-3.5 bg-[#141424] border-2 flex flex-col justify-between gap-2 shadow-[2px_2px_0px_#000]"
                    style={{ borderColor: `${g.color}60` }}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-black uppercase" style={{ color: g.color }}>
                          {g.name}
                        </span>
                        <span className="text-[10px] text-[#ffd700] font-bold">
                          {g.cost} Gold
                        </span>
                      </div>
                      <div className="text-[10px] text-[#8a8aa8] uppercase font-bold mb-2">
                        {g.title}
                      </div>
                      <p className="text-[11px] text-[#cbd5e1] leading-relaxed mb-2">
                        {g.description}
                      </p>
                    </div>
                    <div
                      className="px-2 py-1 text-[10px] font-black uppercase border rounded"
                      style={{ color: g.color, borderColor: g.color, backgroundColor: '#0c0c16' }}
                    >
                      {g.shortBuff}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: REVIVE PER LEVEL */}
          {activeTab === 'revive' && (
            <div className="flex flex-col gap-4 max-w-3xl">
              <div className="p-4 bg-[#141424] border-2 border-[#22c55e] shadow-[3px_3px_0px_#000]">
                <h3 className="text-sm font-black text-[#22c55e] uppercase mb-1 flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  1 FREE REVIVE RESTORED EVERY LEVEL
                </h3>
                <p className="text-[#8a8aa8] mb-3 leading-relaxed">
                  Unlike traditional permadeath roguelikes where death is permanent or limited to 1 run total, <b>Dungeon Crawlers awards you 1 Free Phoenix Revive for every single Level</b> (Level 1, Level 2, Level 3, Level 4, Level 5)!
                </p>
                <div className="bg-[#0c0c16] border border-[#252545] p-3 space-y-2 text-[11px]">
                  <div>
                    <b className="text-[#3effc3]">Upon Lethal Damage:</b> If your level revive is ready, you instantly revive to full HP and full shield, gain 3.5s invulnerability, vaporize all incoming enemy bullets, and deal a 60-damage holy shockwave to surrounding enemies.
                  </div>
                  <div>
                    <b className="text-[#fbbf24]">Level Progression:</b> Each time you defeat the Floor 3 Boss and advance to the next Level, your Phoenix Revive is automatically recharged!
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: WEAPONS & RARITIES */}
          {activeTab === 'weapons' && (
            <div className="flex flex-col gap-4 max-w-3xl">
              <div className="p-4 bg-[#141424] border-2 border-[#252545] shadow-[3px_3px_0px_#000]">
                <h3 className="text-sm font-black text-white uppercase mb-2">
                  WEAPON RARITY TIERS
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 bg-[#0c0c16] border border-[#94a3b8]">
                    <span className="text-[#94a3b8] font-black uppercase">COMMON (White):</span> Basic weapons, low energy cost, reliable sidearms.
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#22c55e]">
                    <span className="text-[#22c55e] font-black uppercase">UNCOMMON (Green):</span> Enhanced weapons with improved range, crit, and spread.
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#3b82f6]">
                    <span className="text-[#3b82f6] font-black uppercase">RARE (Blue):</span> Advanced elemental weapons with freeze, burn, or piercing lasers.
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#a855f7]">
                    <span className="text-[#a855f7] font-black uppercase">EPIC (Purple):</span> High-tier destruction, homing missiles, and rapid continuous beams.
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#f59e0b] col-span-full">
                    <span className="text-[#f59e0b] font-black uppercase">LEGENDARY (Gold):</span> Mythic god-tier armaments with screen-wiping ultimate power!
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#141424] border-2 border-[#252545] shadow-[3px_3px_0px_#000]">
                <h3 className="text-sm font-black text-[#3effc3] uppercase mb-2">
                  SPECIAL WEAPON COMBAT EFFECTS
                </h3>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-[#cbd5e1]">
                  <li><b className="text-[#38bdf8]">Freeze:</b> Encases monsters solid for 1.6s, interrupting boss charge attacks.</li>
                  <li><b className="text-[#ef4444]">Burn:</b> Ticks fire damage over 3 seconds and triggers cluster bursts.</li>
                  <li><b className="text-[#22c55e]">Poison:</b> Corrosive damage ticking over 4s that slows enemy speed.</li>
                  <li><b className="text-[#a855f7]">Pierce:</b> Projectiles pass straight through entire lines of enemies.</li>
                  <li><b className="text-[#ffd700]">Melee Bullet Reflect:</b> Swords and scythes deflect incoming enemy bullets right back into their faces with 1.5x damage!</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 5: CONTROLS */}
          {activeTab === 'controls' && (
            <div className="flex flex-col gap-4 max-w-3xl">
              <div className="p-4 bg-[#141424] border-2 border-[#252545] shadow-[3px_3px_0px_#000]">
                <h3 className="text-sm font-black text-white uppercase mb-3 flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4 text-[#3effc3]" />
                  KEYBOARD & MOUSE CONTROLS
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-[#0c0c16] border border-[#252545] flex justify-between">
                    <span className="text-[#8a8aa8]">Move:</span>
                    <span className="font-bold text-white">WASD / Arrow Keys</span>
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#252545] flex justify-between">
                    <span className="text-[#8a8aa8]">Aim:</span>
                    <span className="font-bold text-white">Mouse Cursor</span>
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#252545] flex justify-between">
                    <span className="text-[#8a8aa8]">Primary Attack:</span>
                    <span className="font-bold text-[#f87171]">Left Click / J</span>
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#252545] flex justify-between">
                    <span className="text-[#8a8aa8]">Hero Skill 1:</span>
                    <span className="font-bold text-[#3effc3]">E / K / Right Click</span>
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#252545] flex justify-between">
                    <span className="text-[#8a8aa8]">Hero Skill 2:</span>
                    <span className="font-bold text-[#c084fc]">Q</span>
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#252545] flex justify-between">
                    <span className="text-[#8a8aa8]">Switch Weapon:</span>
                    <span className="font-bold text-[#fbbf24]">R / Tab / X</span>
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#3effc3]/50 flex justify-between col-span-full">
                    <span className="text-[#3effc3] font-bold">Interact / Commune:</span>
                    <span className="font-black text-[#3effc3]">SPACE / F / ENTER</span>
                  </div>
                  <div className="p-2 bg-[#0c0c16] border border-[#252545] flex justify-between col-span-full">
                    <span className="text-[#8a8aa8]">Pause / Settings:</span>
                    <span className="font-bold text-white">ESC / P</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
