'use client';

import React from 'react';
import { Mic, BrainCircuit, Store, Volume2, ArrowRight, CheckCircle } from 'lucide-react';

export function HowItWorks() {
  const steps = [
    {
      num: '01',
      title: 'Speak',
      titleHindi: 'बोलिए',
      desc: 'Customer asks a question naturally in Hindi (e.g. “क्या आपके पास आशीर्वाद आटा उपलब्ध है?”).',
      icon: Mic,
      badge: 'Audio Input',
    },
    {
      num: '02',
      title: 'Understand',
      titleHindi: 'समझिए',
      desc: 'Vyapar AI understands customer intent using Deepgram STT & LLM natural language processing.',
      icon: BrainCircuit,
      badge: 'Intent NLU',
    },
    {
      num: '03',
      title: 'Find',
      titleHindi: 'खोजिए',
      desc: 'Searches relevant nearby merchant catalogs for product prices, stock availability & shop distance.',
      icon: Store,
      badge: 'Stock Search',
    },
    {
      num: '04',
      title: 'Respond',
      titleHindi: 'उत्तर सुनें',
      desc: 'Provides a natural, expressive voice response synthesized via Murf Falcon TTS in sub-seconds.',
      icon: Volume2,
      badge: 'Murf Voice Out',
    },
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-bold text-violet-600 dark:text-violet-300 mb-3">
            <BrainCircuit className="size-3.5" />
            <span>Workflow Lifecycle</span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            How Vyapar AI Works
          </h2>

          <p className="mt-3 text-base text-muted-foreground max-w-2xl font-medium">
            A simple 4-step real-time voice pipeline connecting shoppers to neighborhood kirana stores.
          </p>
        </div>

        {/* Workflow Timeline (Horizontal on Desktop, Vertical on Mobile) */}
        <div className="relative grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Connector Line (Desktop Only) */}
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-violet-500/30 via-indigo-500/50 to-emerald-500/30 -translate-y-6 z-0" />

          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="relative z-10 flex flex-col items-start rounded-3xl border border-border/60 bg-card p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-xl hover:border-violet-500/40 hover:-translate-y-1"
              >
                <div className="flex w-full items-center justify-between mb-4">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-md">
                    <Icon className="size-6" />
                  </div>
                  <span className="font-mono text-2xl font-extrabold text-violet-500/30 dark:text-violet-400/30">
                    {step.num}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-foreground">{step.title}</h3>
                  <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">({step.titleHindi})</span>
                </div>

                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  {step.desc}
                </p>

                <div className="mt-6 pt-3 border-t border-border/40 w-full flex items-center justify-between">
                  <span className="text-[10px] font-bold text-violet-600 dark:text-violet-300 uppercase tracking-wider">
                    {step.badge}
                  </span>
                  <CheckCircle className="size-4 text-emerald-500" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
