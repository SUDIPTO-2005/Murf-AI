'use client';

import React from 'react';
import { 
  Mic, 
  Languages, 
  Search, 
  Tag, 
  Package, 
  Sparkles, 
  Store, 
  Zap,
  CheckCircle2
} from 'lucide-react';

export function FeaturesSection() {
  const features = [
    {
      icon: Mic,
      title: 'Natural Voice Conversations',
      titleHindi: 'स्वाभाविक आवाज में बातचीत',
      description: 'Talk naturally with the AI voice assistant in Hindi without needing to type long text messages.',
      color: 'from-violet-500/10 to-indigo-500/10 text-violet-600 border-violet-500/20',
    },
    {
      icon: Languages,
      title: 'Hindi-First Experience',
      titleHindi: 'हिंदी भाषी भारत के लिए निर्मित',
      description: 'Built from the ground up for Indian customers with fluent Devanagari script support and natural phrasing.',
      color: 'from-blue-500/10 to-cyan-500/10 text-blue-600 border-blue-500/20',
    },
    {
      icon: Search,
      title: 'Product Discovery',
      titleHindi: 'आसान उत्पाद खोज',
      description: 'Instantly find relevant grocery, kitchen, and daily items based on customer voice descriptions.',
      color: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 border-emerald-500/20',
    },
    {
      icon: Tag,
      title: 'Price Information',
      titleHindi: 'सटीक दाम और छूट',
      description: 'Get immediate up-to-date pricing for single items, bulk packs, and special merchant offers.',
      color: 'from-amber-500/10 to-yellow-500/10 text-amber-600 border-amber-500/20',
    },
    {
      icon: Package,
      title: 'Stock Availability',
      titleHindi: 'लाइव स्टॉक उपलब्धता',
      description: 'Check whether requested items are available in nearby store shelves before stepping out.',
      color: 'from-purple-500/10 to-fuchsia-500/10 text-purple-600 border-purple-500/20',
    },
    {
      icon: Sparkles,
      title: 'AI Recommendations',
      titleHindi: 'बुद्धिमत्तापूर्ण सुझाव',
      description: 'Receive smart budget-friendly product alternatives when specific brands are out of stock.',
      color: 'from-pink-500/10 to-rose-500/10 text-pink-600 border-pink-500/20',
    },
    {
      icon: Store,
      title: 'Local Commerce',
      titleHindi: 'स्थानीय व्यापार संवर्धन',
      description: 'Empower neighborhood merchants by connecting local shoppers directly with trusted stores.',
      color: 'from-indigo-500/10 to-blue-500/10 text-indigo-600 border-indigo-500/20',
    },
    {
      icon: Zap,
      title: 'Real-Time Voice (Murf Falcon)',
      titleHindi: 'मर्फ फाल्कन द्वारा संचालित',
      description: 'Ultra low-latency speech synthesis powered by Murf Falcon TTS for human-like conversational fluency.',
      color: 'from-teal-500/10 to-emerald-500/10 text-teal-600 border-teal-500/20',
    },
  ];

  return (
    <section id="features" className="py-16 md:py-24 relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-bold text-violet-600 dark:text-violet-300 mb-3">
            <Sparkles className="size-3.5" />
            <span>Platform Capabilities</span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Everything you need for Voice Commerce
          </h2>

          <p className="mt-3 text-base text-muted-foreground max-w-2xl font-medium">
            Designed for high performance, accuracy, and ease of use for both consumers and local business owners.
          </p>
        </div>

        {/* Feature Cards Grid (2x4 on Desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="group relative flex flex-col justify-between rounded-2xl border border-border/60 bg-card/80 p-6 shadow-xs backdrop-blur-md transition-all duration-300 hover:shadow-xl hover:border-violet-500/40 hover:-translate-y-1"
              >
                <div>
                  <div className={`p-3 w-fit rounded-xl bg-gradient-to-br ${feat.color} border mb-4 shadow-2xs`}>
                    <Icon className="size-6" />
                  </div>

                  <h3 className="text-base font-bold text-foreground">
                    {feat.title}
                  </h3>
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 mt-0.5">
                    {feat.titleHindi}
                  </p>

                  <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-border/40 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="size-3.5" />
                  <span>Production Ready</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
