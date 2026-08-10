'use client';

import React from 'react';
import { cn } from '@/lib/shadcn/utils';
import { Sparkles, Mic, Volume2, Loader2, Radio } from 'lucide-react';

export type AgentState = 'idle' | 'connecting' | 'listening' | 'processing' | 'speaking';

interface VoiceOrbProps {
  state: AgentState;
  audioLevel?: number; // 0 to 1
  onClick?: () => void;
  className?: string;
}

export function VoiceOrb({ state, audioLevel = 0, onClick, className }: VoiceOrbProps) {
  // Scale based on real or simulated audio amplitude
  const activeScale = 1 + audioLevel * 0.45;

  return (
    <div className={cn('relative flex items-center justify-center py-6', className)}>
      {/* Outer Glow Backdrops */}
      <div
        className={cn(
          'absolute rounded-full transition-all duration-700 ease-out blur-2xl',
          state === 'idle' && 'h-48 w-48 bg-violet-500/15 dark:bg-violet-500/20 animate-orb-pulse',
          state === 'connecting' && 'h-52 w-52 bg-amber-500/20 dark:bg-amber-500/25 animate-spin',
          state === 'listening' && 'h-56 w-56 bg-cyan-500/25 dark:bg-cyan-400/30 animate-pulse',
          state === 'processing' && 'h-56 w-56 bg-purple-600/30 dark:bg-purple-500/35 animate-orb-pulse',
          state === 'speaking' && 'h-64 w-64 bg-emerald-500/30 dark:bg-emerald-400/35 animate-pulse'
        )}
        style={{
          transform: state === 'speaking' ? `scale(${activeScale})` : undefined,
        }}
      />

      {/* Concentric Audio Wave Rings */}
      {(state === 'listening' || state === 'speaking') && (
        <>
          <div
            className={cn(
              'absolute rounded-full border border-dashed animate-ripple',
              state === 'listening' ? 'border-cyan-400/40 h-56 w-56' : 'border-emerald-400/40 h-64 w-64'
            )}
          />
          <div
            className={cn(
              'absolute rounded-full border border-opacity-50 animate-ripple delay-300',
              state === 'listening' ? 'border-indigo-400/30 h-64 w-64' : 'border-emerald-500/30 h-72 w-72'
            )}
          />
        </>
      )}

      {/* Main Interactive Voice Orb Sphere */}
      <button
        suppressHydrationWarning
        type="button"
        onClick={onClick}
        className={cn(
          'group relative flex size-36 items-center justify-center rounded-full p-1 transition-all duration-500 focus:outline-none focus-visible:ring-4 focus-visible:ring-violet-500/50',
          state === 'idle' && 'bg-gradient-to-tr from-violet-600/90 via-indigo-600 to-purple-700 shadow-xl shadow-violet-500/25 hover:scale-105',
          state === 'connecting' && 'bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 shadow-xl shadow-amber-500/30',
          state === 'listening' && 'bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 shadow-2xl shadow-cyan-500/35 scale-105',
          state === 'processing' && 'bg-gradient-to-tr from-purple-600 via-violet-600 to-fuchsia-600 shadow-2xl shadow-purple-500/35 animate-pulse',
          state === 'speaking' && 'bg-gradient-to-tr from-emerald-500 via-teal-600 to-cyan-500 shadow-2xl shadow-emerald-500/40'
        )}
        style={{
          transform: state === 'speaking' ? `scale(${activeScale})` : undefined,
        }}
      >
        {/* Inner Glass Sphere Reflection */}
        <div className="relative flex size-full items-center justify-center rounded-full bg-background/10 backdrop-blur-xs border border-white/20">
          
          {/* Animated Center Icon according to state */}
          {state === 'idle' && (
            <div className="flex flex-col items-center gap-1.5 text-white">
              <Mic className="size-10 transition-transform group-hover:scale-110" />
              <span className="text-[10px] font-semibold tracking-wider uppercase opacity-90">Click to Talk</span>
            </div>
          )}

          {state === 'connecting' && (
            <div className="flex flex-col items-center gap-1.5 text-white">
              <Loader2 className="size-10 animate-spin" />
              <span className="text-[10px] font-semibold tracking-wider uppercase opacity-90">Connecting...</span>
            </div>
          )}

          {state === 'listening' && (
            <div className="flex flex-col items-center gap-1.5 text-white">
              <Radio className="size-10 animate-pulse" />
              <span className="text-[10px] font-semibold tracking-wider uppercase opacity-90">Listening...</span>
            </div>
          )}

          {state === 'processing' && (
            <div className="flex flex-col items-center gap-1.5 text-white">
              <Sparkles className="size-10 animate-spin" />
              <span className="text-[10px] font-semibold tracking-wider uppercase opacity-90">Thinking...</span>
            </div>
          )}

          {state === 'speaking' && (
            <div className="flex flex-col items-center gap-1.5 text-white">
              <Volume2 className="size-10 animate-bounce" />
              <span className="text-[10px] font-semibold tracking-wider uppercase opacity-90">Speaking...</span>
            </div>
          )}
        </div>
      </button>

      {/* Murf Falcon Live Engine Indicator Badge */}
      <div className="absolute -bottom-2 flex items-center gap-1.5 rounded-full border border-border/60 bg-background/90 px-3 py-1 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-md">
        <span
          className={cn(
            'size-2 rounded-full',
            state === 'idle' && 'bg-violet-500',
            state === 'connecting' && 'bg-amber-500 animate-ping',
            state === 'listening' && 'bg-cyan-500 animate-pulse',
            state === 'processing' && 'bg-purple-500 animate-ping',
            state === 'speaking' && 'bg-emerald-500 animate-pulse'
          )}
        />
        <span>
          {state === 'idle' && 'Vyapar AI Ready'}
          {state === 'connecting' && 'LiveKit Stream Connecting'}
          {state === 'listening' && 'Microphone Active'}
          {state === 'processing' && 'LLM Intent Search'}
          {state === 'speaking' && 'Murf Falcon Speech Synthesizing'}
        </span>
      </div>
    </div>
  );
}
