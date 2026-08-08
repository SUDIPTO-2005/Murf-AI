'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Mic, ArrowRight, Store, Sparkles, Zap, ShieldCheck, ShoppingBag, Radio } from 'lucide-react';

interface HeroSectionProps {
  onStartTalking: () => void;
  onExploreFeatures: () => void;
}

export function HeroSection({ onStartTalking, onExploreFeatures }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24">
      {/* Background Soft Glow Radial Gradients */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-gradient-to-tr from-violet-500/10 via-indigo-500/15 to-blue-500/10 blur-[130px] dark:from-violet-500/20 dark:via-indigo-500/20" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          
          {/* Left Column: Hero Content */}
          <div className="flex flex-col items-start text-left lg:col-span-7">
            
            {/* Startup Brand Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-semibold text-violet-600 dark:bg-violet-500/20 dark:text-violet-300 mb-6 shadow-xs animate-in fade-in-50">
              <Sparkles className="size-3.5 text-violet-500 animate-spin" />
              <span>Real-Time Local Commerce Voice AI</span>
              <span className="h-1 w-1 rounded-full bg-violet-500" />
              <span className="font-mono text-[11px]">Powered by Murf Falcon</span>
            </div>

            {/* Main Headline in Devanagari Hindi */}
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.15]">
              बोलिए, पूछिए और खरीदिए —{' '}
              <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 dark:from-violet-400 dark:via-indigo-300 dark:to-blue-400 bg-clip-text text-transparent">
                Vyapar AI
              </span>{' '}
              के साथ।
            </h1>

            {/* Supporting Subtitle */}
            <p className="mt-5 text-base sm:text-lg font-medium text-muted-foreground leading-relaxed max-w-2xl">
              एक स्मार्ट AI voice assistant जो आपके स्थानीय व्यापार के लिए उत्पाद, कीमत, उपलब्धता और सुझाव तुरंत बताता है।
            </p>

            <p className="mt-2 text-xs font-semibold text-violet-600/90 dark:text-violet-400/90 tracking-wide">
              “Your AI-powered local commerce assistant.”
            </p>

            {/* Primary & Secondary Call to Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                size="lg"
                onClick={onStartTalking}
                className="gap-2.5 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-8 py-6 text-sm font-bold text-white shadow-xl shadow-violet-500/25 transition-all duration-300 hover:scale-105 hover:from-violet-700 hover:to-blue-700"
              >
                <Mic className="size-5 animate-pulse" />
                <span>🎙️ Start Talking</span>
              </Button>

              <Button
                size="lg"
                variant="outline"
                onClick={onExploreFeatures}
                className="gap-2 rounded-full border-border/80 px-7 py-6 text-sm font-semibold transition-all hover:bg-muted"
              >
                <span>Explore Features</span>
                <ArrowRight className="size-4" />
              </Button>
            </div>

            {/* Key Trust Highlights */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-border/40 pt-6 w-full max-w-xl">
              <div className="flex items-center gap-2">
                <Radio className="size-4 text-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-muted-foreground">Sub-second Latency</span>
              </div>
              <div className="flex items-center gap-2">
                <Store className="size-4 text-amber-500 shrink-0" />
                <span className="text-xs font-semibold text-muted-foreground">Nearby Stores Sync</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-blue-500 shrink-0" />
                <span className="text-xs font-semibold text-muted-foreground">Devanagari Hindi</span>
              </div>
            </div>
          </div>

          {/* Right Column: Abstract Visualization (Voice -> AI -> Local Store -> Customer) */}
          <div className="relative flex items-center justify-center lg:col-span-5">
            
            {/* Visual Glass Panel Card */}
            <div className="relative w-full rounded-3xl border border-border/60 bg-card/70 p-6 shadow-2xl backdrop-blur-xl dark:border-border/40">
              
              {/* Card Header Status */}
              <div className="flex items-center justify-between pb-4 border-b border-border/40">
                <div className="flex items-center gap-2">
                  <span className="flex size-3 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                    Live Commerce Architecture
                  </span>
                </div>
                <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-bold text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
                  Murf Falcon Engine
                </span>
              </div>

              {/* Dynamic Diagram Nodes */}
              <div className="my-6 space-y-4">
                
                {/* Node 1: Customer Voice Input */}
                <div className="group flex items-center justify-between rounded-2xl border border-blue-500/20 bg-blue-500/5 p-3.5 transition-all hover:bg-blue-500/10">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
                      <Mic className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">1. Customer Voice Query</p>
                      <p className="text-[11px] text-muted-foreground font-medium">“क्या 5kg आटा और नमक मिलेगा?”</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">Audio In</span>
                </div>

                {/* Node 2: Vyapar AI Intelligence */}
                <div className="group flex items-center justify-between rounded-2xl border border-violet-500/30 bg-violet-500/10 p-3.5 transition-all hover:bg-violet-500/15">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-md">
                      <Sparkles className="size-5 animate-spin" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">2. Vyapar AI Intent & NLU</p>
                      <p className="text-[11px] text-muted-foreground font-medium">LLM Intent + Stock DB Lookup</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-violet-600 dark:text-violet-300">Processing</span>
                </div>

                {/* Node 3: Local Stores Inventory */}
                <div className="group flex items-center justify-between rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3.5 transition-all hover:bg-amber-500/10">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-amber-600 text-white shadow-md">
                      <Store className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">3. Nearby Merchant Stock</p>
                      <p className="text-[11px] text-muted-foreground font-medium">Kirana Store • In Stock (₹245)</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">Match Found</span>
                </div>

                {/* Node 4: Murf Falcon Voice Response */}
                <div className="group flex items-center justify-between rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 transition-all hover:bg-emerald-500/10">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md">
                      <Zap className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground">4. Expressive Hindi Speech Output</p>
                      <p className="text-[11px] text-muted-foreground font-medium">Murf Falcon Ultra-Low Latency TTS</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Audio Out</span>
                </div>
              </div>

              {/* Bottom Card Footer */}
              <div className="flex items-center justify-between border-t border-border/40 pt-3 text-[11px] font-medium text-muted-foreground">
                <span>Natural Hindi Voice Commerce</span>
                <span className="font-semibold text-foreground">Sub-second Stream</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
