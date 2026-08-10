'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/app/navbar';
import { HeroSection } from '@/components/app/hero-section';
import { VoiceInterfacePanel } from '@/components/app/voice-interface-panel';
import { LocalCommerceSection } from '@/components/app/local-commerce-section';
import { FeaturesSection } from '@/components/app/features-section';
import { MurfAttribution } from '@/components/app/murf-attribution';
import { HowItWorks } from '@/components/app/how-it-works';
import { DashboardView } from '@/components/app/dashboard-view';
import { Store, Heart, Sparkles, Github } from 'lucide-react';

interface WelcomeViewProps {
  startButtonText: string;
  onStartCall: () => void;
  isConnected?: boolean;
  onEndCall?: () => void;
}

export const WelcomeView = ({
  startButtonText,
  onStartCall,
  isConnected = false,
  onEndCall = () => {},
  ref,
}: React.ComponentProps<'div'> & WelcomeViewProps) => {
  const [viewMode, setViewMode] = useState<'landing' | 'dashboard'>('landing');

  return (
    <div ref={ref} suppressHydrationWarning className="min-h-screen w-full bg-background text-foreground flex flex-col selection:bg-violet-500/20 selection:text-violet-600">
      
      {/* Sticky SaaS Navbar */}
      <Navbar
        currentView={viewMode}
        onViewChange={setViewMode}
        onStartCall={onStartCall}
        isConnected={isConnected}
      />

      {viewMode === 'dashboard' ? (
        /* Merchant SaaS Dashboard View */
        <DashboardView />
      ) : (
        /* Main Consumer Landing & Voice Commerce Experience */
        <main className="flex-1">
          
          {/* Hero Section */}
          <HeroSection
            onStartTalking={() => {
              const el = document.getElementById('voice-panel');
              el?.scrollIntoView({ behavior: 'smooth' });
              if (!isConnected) {
                onStartCall();
              }
            }}
            onExploreFeatures={() => {
              const el = document.getElementById('features');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
          />

          {/* Central AI Voice Interface Panel */}
          <section id="voice-panel" className="py-8 scroll-mt-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center mb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-600 dark:text-violet-300">
                <Sparkles className="size-3.5" />
                Real-Time Voice Sandbox
              </span>
            </div>
            
            <VoiceInterfacePanel
              isConnected={isConnected}
              onStartCall={onStartCall}
              onEndCall={onEndCall}
            />
          </section>

          {/* Local Commerce Connectivity Section */}
          <LocalCommerceSection />

          {/* SaaS Feature Grid */}
          <FeaturesSection />

          {/* Technology Attribution for Murf Falcon */}
          <MurfAttribution />

          {/* 4-Step Workflow Timeline */}
          <HowItWorks />

          {/* Startup SaaS Footer */}
          <footer className="border-t border-border/40 bg-card/60 py-12 backdrop-blur-md">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-3">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-violet-600 text-white font-bold text-sm">
                    V
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">Vyapar AI</p>
                    <p className="text-xs text-muted-foreground font-medium">आपका स्मार्ट स्थानीय व्यापार सहायक</p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <span>Fast, natural & expressive AI voice powered by</span>
                  <span className="font-semibold text-foreground">Murf Falcon TTS</span>
                </p>

                <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground">
                  <a href="#features" className="hover:text-foreground">Features</a>
                  <a href="#how-it-works" className="hover:text-foreground">Workflow</a>
                  <button suppressHydrationWarning onClick={() => setViewMode('dashboard')} className="text-violet-600 dark:text-violet-400 hover:underline">
                    Merchant SaaS
                  </button>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-border/30 text-center text-[11px] text-muted-foreground">
                © {new Date().getFullYear()} Vyapar AI Technologies Inc. All rights reserved. Devanagari Voice Commerce Agent.
              </div>
            </div>
          </footer>
        </main>
      )}
    </div>
  );
};
