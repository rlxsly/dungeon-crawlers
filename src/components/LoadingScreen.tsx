import React, { useState, useEffect } from 'react';
import { Sparkles, Swords, Shield, Zap, Skull, Flame, Play } from 'lucide-react';
import { sound } from '../utils/audio';

interface LoadingScreenProps {
  onComplete: () => void;
}

const TIPS = [
  'Rolling [SPACE / SHIFT] grants invincibility frames against enemy bullets and laser blasts.',
  'Satoru Gojo\'s Neutral Infinity deflects hostile projectiles back towards enemies with extra force.',
  'Explore side rooms! You may discover Mystery Chests, Magic Springs, and Weapon Forges.',
  'Pray at the Ancient Statues in special chambers to gain powerful class blessings and stat buffs.',
  'The ultimate Final Boss Ryomen Sukuna unleashes Malevolent Shrine slashes across the arena.',
  'Switch between Primary and Secondary weapons [Q] to adapt to long-range and melee encounters.',
  'Pick up energy orbs dropped by monsters to fuel high-tier legendary and elemental weapons.',
];

const LOADING_STEPS = [
  { progress: 15, text: 'Calibrating Hero Resonance Matrix...' },
  { progress: 35, text: 'Forging Ancient Relics & Magic Weapons...' },
  { progress: 55, text: 'Constructing Multi-Tier Procedural Dungeons...' },
  { progress: 75, text: 'Awakening Boss Guardians: Vader, Madara, DIO, Sephiroth...' },
  { progress: 92, text: 'Unsealing Malevolent Shrine: Final Boss Ryomen Sukuna...' },
  { progress: 100, text: 'Dungeon Matrix Ready!' },
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [isReady, setIsReady] = useState(false);

  // Cycle tips every 2.5 seconds
  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % TIPS.length);
    }, 2500);
    return () => clearInterval(tipInterval);
  }, []);

  // Smooth realistic progress bar loading
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsReady(true);
          return 100;
        }
        // Organic increment
        const increment = Math.floor(Math.random() * 4) + 2;
        const next = Math.min(100, prev + increment);

        // Update step text based on progress
        const step = LOADING_STEPS.findIndex((s) => next <= s.progress);
        if (step !== -1) {
          setCurrentStepIdx(step);
        } else {
          setCurrentStepIdx(LOADING_STEPS.length - 1);
        }

        return next;
      });
    }, 45);

    return () => clearInterval(interval);
  }, []);

  const handleStart = () => {
    sound.init();
    sound.playLevelClear();
    onComplete();
  };

  useEffect(() => {
    const handleKeyDown = () => {
      if (isReady) {
        handleStart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isReady]);

  return (
    <div
      id="loading-screen-container"
      onClick={isReady ? handleStart : undefined}
      className="relative w-screen h-screen bg-slate-950 flex flex-col items-center justify-between p-8 select-none overflow-hidden cursor-pointer"
    >
      {/* Background Animated Atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/40 via-slate-950 to-black z-0 pointer-events-none" />

      {/* Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none z-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Ambient Pulsing Glow Rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-red-600/10 rounded-full blur-2xl pointer-events-none" />

      {/* Top Header Badge */}
      <div className="relative z-10 flex items-center gap-3 bg-slate-900/80 border border-slate-800 px-4 py-1.5 rounded-full shadow-lg">
        <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
        <span className="text-xs font-mono tracking-widest text-slate-400 uppercase">
          Dungeon Crawlers • Roguelike
        </span>
      </div>

      {/* Center Branding & Animated Sigil */}
      <div className="relative z-10 flex flex-col items-center max-w-xl text-center">
        {/* Animated Center Sigil / Emblem */}
        <div className="relative w-28 h-28 mb-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 opacity-20 animate-ping" style={{ animationDuration: '3s' }} />
          <div className="absolute inset-0 rounded-2xl bg-slate-900/90 border border-blue-500/40 shadow-[0_0_30px_rgba(59,130,246,0.3)] flex items-center justify-center">
            <Swords className="w-12 h-12 text-blue-400 animate-pulse" />
          </div>
          {/* Orbiting elemental sparks */}
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500/80 rounded-full flex items-center justify-center shadow-lg shadow-red-500/50">
            <Flame className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-amber-500/80 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/50">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-200 to-red-400 drop-shadow-md mb-2">
          DUNGEON CRAWLERS
        </h1>
        <p className="text-sm font-semibold tracking-widest text-slate-400 uppercase mb-8">
          HEROES • ARSENAL • ANCIENT GUARDIANS
        </p>

        {/* Loading Progress Bar Container */}
        <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 p-3 rounded-2xl shadow-2xl backdrop-blur-sm">
          <div className="flex justify-between items-center text-xs font-mono text-slate-400 mb-2 px-1">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
              {LOADING_STEPS[currentStepIdx]?.text || 'Loading assets...'}
            </span>
            <span className="font-bold text-blue-400">{progress}%</span>
          </div>

          {/* Progress Bar Track */}
          <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-400 to-red-500 transition-all duration-150 ease-out shadow-[0_0_12px_rgba(59,130,246,0.6)]"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Interactive Start Prompt */}
          {isReady ? (
            <button
              id="btn-enter-dungeon"
              onClick={handleStart}
              className="mt-4 w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm tracking-wider uppercase rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 animate-bounce transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              PRESS ANY KEY OR TAP TO ENTER
            </button>
          ) : (
            <div className="mt-3 text-center text-xs text-slate-500 font-mono">
              Initializing Engine Components...
            </div>
          )}
        </div>
      </div>

      {/* Bottom Tip Panel */}
      <div className="relative z-10 w-full max-w-lg bg-slate-900/60 border border-slate-800/60 rounded-xl px-4 py-2.5 backdrop-blur-sm flex items-center gap-3">
        <div className="p-1.5 bg-blue-500/10 border border-blue-500/20 rounded-lg shrink-0">
          <Zap className="w-4 h-4 text-blue-400" />
        </div>
        <div className="text-left">
          <span className="text-[10px] font-bold tracking-wider text-blue-400 uppercase block font-mono">
            TACTICAL ADVICE
          </span>
          <p className="text-xs text-slate-300 leading-snug line-clamp-2">
            {TIPS[tipIndex]}
          </p>
        </div>
      </div>
    </div>
  );
};
