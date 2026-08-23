import React, { useState } from 'react';
import { sound } from '../utils/audio';
import {
  Volume2,
  VolumeX,
  X,
  Crosshair,
  HelpCircle,
  Gamepad2,
  Sparkles,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';

interface SettingsModalProps {
  onClose: () => void;
  useAutoAim: boolean;
  onToggleAutoAim: (enabled: boolean) => void;
  effectsQuality?: 'high' | 'minimal';
  onToggleEffectsQuality?: (quality: 'high' | 'minimal') => void;
  onResetAllData?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  useAutoAim,
  onToggleAutoAim,
  effectsQuality = 'minimal',
  onToggleEffectsQuality,
  onResetAllData,
}) => {
  const [isMuted, setIsMuted] = useState(sound.getIsMuted());
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    sound.setMuted(next);
  };

  const handleConfirmReset = () => {
    try {
      localStorage.clear();
    } catch (e) {
      console.error(e);
    }
    if (onResetAllData) {
      onResetAllData();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0c16]/85 backdrop-blur-sm p-4 select-none animate-in fade-in duration-150 font-mono">
      <div className="bg-[#1a1a2e] border-2 border-[#252545] p-6 sm:p-7 shadow-[8px_8px_0px_#000] max-w-md w-full flex flex-col gap-4">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b-2 border-[#252545] pb-3">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-[#3effc3]" />
            <h2 className="text-base font-black uppercase tracking-wider text-white">
              GAME SETTINGS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 bg-[#0c0c16] hover:bg-[#252545] text-[#8a8aa8] hover:text-white border border-[#252545] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SETTINGS OPTIONS */}
        <div className="flex flex-col gap-2.5">
          {/* AUDIO MUTE TOGGLE */}
          <div className="flex items-center justify-between p-3 bg-[#0c0c16] border-2 border-[#252545]">
            <div className="flex items-center gap-2.5">
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-[#8a8aa8]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#ffd700]" />
              )}
              <div>
                <div className="text-xs font-bold text-white uppercase">AUDIO & MUSIC</div>
                <div className="text-[10px] text-[#8a8aa8]">WebAudio synthesized chiptunes & sfx</div>
              </div>
            </div>
            <button
              onClick={handleToggleMute}
              className={`px-3 py-1 text-xs font-bold uppercase transition-all cursor-pointer border-2 ${
                !isMuted
                  ? 'bg-[#ffd700] text-[#0c0c16] border-[#ffd700] shadow-[2px_2px_0px_#000]'
                  : 'bg-[#1a1a2e] text-[#8a8aa8] border-[#252545]'
              }`}
            >
              {!isMuted ? 'ON' : 'MUTED'}
            </button>
          </div>

          {/* EFFECTS QUALITY (MINIMIZE EFFECTS) */}
          <div className="flex items-center justify-between p-3 bg-[#0c0c16] border-2 border-[#252545]">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#38bdf8]" />
              <div>
                <div className="text-xs font-bold text-white uppercase">VISUAL EFFECTS</div>
                <div className="text-[10px] text-[#8a8aa8]">Minimize particle & screen FX</div>
              </div>
            </div>
            <button
              onClick={() =>
                onToggleEffectsQuality &&
                onToggleEffectsQuality(effectsQuality === 'minimal' ? 'high' : 'minimal')
              }
              className={`px-3 py-1 text-xs font-bold uppercase transition-all cursor-pointer border-2 ${
                effectsQuality === 'minimal'
                  ? 'bg-[#38bdf8] text-[#0c0c16] border-[#38bdf8] shadow-[2px_2px_0px_#000]'
                  : 'bg-[#1a1a2e] text-[#8a8aa8] border-[#252545]'
              }`}
            >
              {effectsQuality === 'minimal' ? 'MINIMAL' : 'HIGH'}
            </button>
          </div>

          {/* AUTO-AIM ASSIST TOGGLE */}
          <div className="flex items-center justify-between p-3 bg-[#0c0c16] border-2 border-[#252545]">
            <div className="flex items-center gap-2.5">
              <Crosshair className="w-4 h-4 text-[#3effc3]" />
              <div>
                <div className="text-xs font-bold text-white uppercase">AUTO-AIM ASSIST</div>
                <div className="text-[10px] text-[#8a8aa8]">Lock onto closest monster</div>
              </div>
            </div>
            <button
              onClick={() => onToggleAutoAim(!useAutoAim)}
              className={`px-3 py-1 text-xs font-bold uppercase transition-all cursor-pointer border-2 ${
                useAutoAim
                  ? 'bg-[#3effc3] text-[#0c0c16] border-[#3effc3] shadow-[2px_2px_0px_#000]'
                  : 'bg-[#1a1a2e] text-[#8a8aa8] border-[#252545]'
              }`}
            >
              {useAutoAim ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* RESET DATA & STATS */}
          <div className="p-3 bg-[#0c0c16] border-2 border-[#ef4444]/40 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-[#ef4444]" />
              <div>
                <div className="text-xs font-bold text-[#ef4444] uppercase">
                  RESET STATS & DATA
                </div>
                <div className="text-[10px] text-[#8a8aa8]">
                  Wipe gems, gold, unlocked stats & restart
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowResetConfirm(true)}
              className="px-3 py-1 text-xs font-bold uppercase bg-[#ef4444] hover:bg-[#dc2626] text-white border-2 border-[#ef4444] shadow-[2px_2px_0px_#000] cursor-pointer"
            >
              RESET
            </button>
          </div>
        </div>

        {/* RESET CONFIRMATION MODAL OVERLAY */}
        {showResetConfirm && (
          <div className="p-3 bg-[#2d1215] border-2 border-[#ef4444] text-xs text-[#fca5a5] flex flex-col gap-2">
            <div className="flex items-center gap-2 text-white font-bold">
              <AlertTriangle className="w-4 h-4 text-[#ef4444]" />
              CONFIRM FULL DATA RESET?
            </div>
            <p className="text-[11px] text-[#fca5a5]">
              This will permanently clear all saved gems, coins, forged items, and reset all game statistics to factory defaults.
            </p>
            <div className="flex items-center gap-2 mt-1">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-1.5 bg-[#1a1a2e] text-white font-bold text-xs uppercase border border-[#252545]"
              >
                CANCEL
              </button>
              <button
                onClick={handleConfirmReset}
                className="flex-1 py-1.5 bg-[#ef4444] hover:bg-[#b91c1c] text-white font-black text-xs uppercase shadow-[2px_2px_0px_#000]"
              >
                YES, RESET ALL
              </button>
            </div>
          </div>
        )}

        {/* CONTROLS REFERENCE */}
        <div className="p-3 bg-[#0c0c16] border-2 border-[#252545] text-xs text-[#8a8aa8] flex flex-col gap-1 shadow-[2px_2px_0px_#000]">
          <div className="font-bold text-white flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <HelpCircle className="w-3.5 h-3.5 text-[#3effc3]" /> KEYBINDS:
          </div>
          <div className="grid grid-cols-2 gap-1 text-[10px]">
            <div><b className="text-white">WASD:</b> Move</div>
            <div><b className="text-white">MOUSE:</b> Aim</div>
            <div><b className="text-white">LEFT CLICK:</b> Fire</div>
            <div><b className="text-[#3effc3]">E / K:</b> Skill 1</div>
            <div><b className="text-[#c084fc]">Q:</b> Skill 2</div>
            <div><b className="text-[#ffd700]">R / TAB:</b> Swap Weapon</div>
            <div className="col-span-2 text-[#3effc3]"><b className="text-white">SPACE / F / ENTER:</b> Interact & Commune</div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-[#3effc3] hover:bg-[#2edaa4] active:translate-x-0.5 active:translate-y-0.5 text-[#0c0c16] font-black text-xs uppercase tracking-wider border-2 border-[#3effc3] shadow-[4px_4px_0px_#000] transition-all cursor-pointer"
        >
          RESUME GAME
        </button>
      </div>
    </div>
  );
};
