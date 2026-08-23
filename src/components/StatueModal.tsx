import React from 'react';
import { Sparkles, Coins, ShieldAlert, CheckCircle2, X } from 'lucide-react';
import { GUARDIAN_MAP, GuardianType } from '../data/guardians';

interface StatueModalProps {
  statueName: string;
  cost: number;
  type: string;
  coins: number;
  currentEquippedGuardianName?: string | null;
  onPray: () => void;
  onClose: () => void;
}

export const StatueModal: React.FC<StatueModalProps> = ({
  statueName,
  cost,
  type,
  coins,
  currentEquippedGuardianName,
  onPray,
  onClose,
}) => {
  const canAfford = coins >= cost;
  const guardianData = GUARDIAN_MAP.get(type as GuardianType);

  const guardianTitle = guardianData?.title || 'Ancient Sanctuary Guardian';
  const description =
    guardianData?.description ||
    'Offers divine blessing in exchange for golden tribute. Grants permanent passive strength.';
  const shortBuff = guardianData?.shortBuff || 'DIVINE FAVOR';
  const guardianColor = guardianData?.color || '#3effc3';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0c16]/85 backdrop-blur-sm p-4 select-none animate-in fade-in duration-150 font-mono">
      <div className="bg-[#1a1a2e] border-2 border-[#3effc3] p-6 sm:p-7 shadow-[8px_8px_0px_#000] max-w-md w-full flex flex-col items-center text-center">
        {/* ICON */}
        <div
          className="w-16 h-16 bg-[#0c0c16] border-2 flex items-center justify-center mb-3 shadow-[3px_3px_0px_#000]"
          style={{ borderColor: guardianColor, color: guardianColor }}
        >
          <Sparkles className="w-8 h-8" />
        </div>

        {/* GUARDIAN NAME & TITLE */}
        <div className="text-[10px] uppercase font-bold tracking-widest text-[#8a8aa8] mb-0.5">
          {guardianTitle}
        </div>
        <h3
          className="text-lg font-black uppercase tracking-wider mb-2"
          style={{ color: guardianColor }}
        >
          {statueName}
        </h3>

        {/* BLESSING DESCRIPTION */}
        <div className="bg-[#0c0c16] border-2 border-[#252545] p-3 w-full mb-3 text-left">
          <div className="text-[10px] text-[#8a8aa8] uppercase font-bold mb-1">
            DIVINE BLESSING:
          </div>
          <p className="text-xs text-white leading-relaxed mb-2">{description}</p>
          <div
            className="text-[11px] font-black uppercase px-2 py-1 bg-[#1a1a2e] border border-dashed rounded inline-block"
            style={{ color: guardianColor, borderColor: guardianColor }}
          >
            {shortBuff}
          </div>
        </div>

        {/* 1 GUARDIAN LIMIT RULE NOTICE */}
        <div className="bg-[#131326] border border-[#f59e0b]/40 px-3 py-2 w-full mb-4 flex items-start gap-2 text-left">
          <ShieldAlert className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5" />
          <div className="text-[11px] text-[#cbd5e1]">
            <span className="font-bold text-[#f59e0b] uppercase">RULE: </span>
            Only <b className="text-white">1 Guardian</b> can be equipped at a time.
            {currentEquippedGuardianName ? (
              <span className="text-[#f87171] block mt-0.5">
                (Will replace current: <b className="text-white">{currentEquippedGuardianName}</b>)
              </span>
            ) : (
              <span className="text-[#3effc3] block mt-0.5">
                (No Guardian currently equipped)
              </span>
            )}
          </div>
        </div>

        {/* TRIBUTE COST */}
        <div className="flex items-center gap-2 text-xs text-[#ffd700] font-bold mb-5 px-4 py-2 bg-[#0c0c16] border-2 border-[#252545] shadow-[2px_2px_0px_#000]">
          <Coins className="w-4 h-4 text-[#ffd700]" />
          <span>TRIBUTE REQUIRED: {cost} GOLD</span>
          <span className="text-[#8a8aa8] text-[10px] ml-1">(YOU HAVE: {coins} G)</span>
        </div>

        {/* ACTIONS */}
        <div className="flex items-center gap-3 w-full">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-[#0c0c16] hover:bg-[#252545] active:translate-x-0.5 active:translate-y-0.5 text-[#8a8aa8] hover:text-white font-bold text-xs uppercase tracking-wider border-2 border-[#252545] shadow-[2px_2px_0px_#000] transition-all cursor-pointer"
          >
            LEAVE
          </button>
          <button
            onClick={onPray}
            disabled={!canAfford}
            className={`flex-1 py-3 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer border-2 ${
              canAfford
                ? 'bg-[#3effc3] hover:bg-[#2edaa4] active:translate-x-0.5 active:translate-y-0.5 text-[#0c0c16] border-[#3effc3] shadow-[3px_3px_0px_#000]'
                : 'bg-[#0c0c16] text-[#656585] border-[#252545] cursor-not-allowed'
            }`}
          >
            COMMUNE ({cost} G)
          </button>
        </div>
      </div>
    </div>
  );
};
