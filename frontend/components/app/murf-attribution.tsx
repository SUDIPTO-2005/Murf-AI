'use client';

import React from 'react';
import { Cpu, Zap, Volume2, ShieldCheck, Waves } from 'lucide-react';

export function MurfAttribution() {
  return (
    <section className="py-12 bg-gradient-to-r from-violet-900/10 via-indigo-900/15 to-blue-900/10 dark:from-violet-950/40 dark:via-indigo-950/50 dark:to-blue-950/40 border-y border-violet-500/20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 rounded-3xl border border-violet-500/30 bg-card/60 p-8 backdrop-blur-xl shadow-lg">
          
          {/* Left Tech Badge & Copy */}
          <div className="flex flex-col items-start max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/20 px-3.5 py-1 text-xs font-bold text-violet-600 dark:text-violet-300 mb-4">
              <Cpu className="size-3.5 text-violet-500" />
              <span>Voice Engine Technology</span>
            </div>

            <h3 className="text-2xl font-extrabold text-foreground tracking-tight">
              Powered by <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-indigo-300">Murf Falcon</span>
            </h3>

            <p className="mt-2 text-sm text-muted-foreground font-medium leading-relaxed">
              Fast, natural and expressive AI voice powered by Murf Falcon TTS. Engineered specifically for real-time conversational streaming and sub-second voice synthesis in Hindi.
            </p>

            <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-foreground">
              <div className="flex items-center gap-1.5">
                <Zap className="size-3.5 text-amber-500" />
                <span>Streaming Latency: &lt;400ms</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Volume2 className="size-3.5 text-emerald-500" />
                <span>Expressive Hindi Nuance</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-blue-500" />
                <span>Production LiveKit Pipeline</span>
              </div>
            </div>
          </div>

          {/* Right Visual Graphic */}
          <div className="flex items-center gap-3 shrink-0 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-5 dark:bg-violet-500/20 shadow-md">
            <div className="flex size-14 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-lg">
              <Waves className="size-7 animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                Murf Falcon TTS
              </p>
              <p className="text-xs font-semibold text-foreground">
                Model: FALCON (hi-IN)
              </p>
              <p className="text-[10px] text-muted-foreground">
                High Precision Sentence Tokenizer
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
