'use client';

import React, { useState } from 'react';
import { ThemeToggle } from '@/components/app/theme-toggle';
import { 
  Sparkles, 
  Mic, 
  Store, 
  LayoutDashboard, 
  Menu, 
  X, 
  Github, 
  Radio,
  BookOpen
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/shadcn/utils';

interface NavbarProps {
  currentView: 'landing' | 'dashboard';
  onViewChange: (view: 'landing' | 'dashboard') => void;
  onStartCall: () => void;
  isConnected: boolean;
}

export function Navbar({
  currentView,
  onViewChange,
  onStartCall,
  isConnected,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md transition-all" suppressHydrationWarning>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo & Wordmark */}
        <div className="flex items-center gap-6">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onViewChange('landing');
            }}
            className="group flex items-center gap-2.5 transition-transform hover:scale-[1.02]"
          >
            <div className="relative flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-blue-500 shadow-md shadow-violet-500/20 group-hover:shadow-violet-500/30">
              <Mic className="size-5 text-white animate-pulse" />
              <span className="absolute -top-1 -right-1 flex size-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
              </span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight text-foreground font-sans">
                  Vyapar AI
                </span>
                <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
                  Murf Falcon
                </span>
              </div>
              <span className="text-[10px] font-medium text-muted-foreground leading-none">
                आपका स्मार्ट स्थानीय व्यापार सहायक
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-1 md:flex">
            <button
              suppressHydrationWarning
              onClick={() => onViewChange('landing')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                currentView === 'landing'
                  ? 'bg-secondary text-foreground font-semibold'
                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
              )}
            >
              Home
            </button>
            <a
              href="#features"
              onClick={() => currentView === 'dashboard' && onViewChange('landing')}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => currentView === 'dashboard' && onViewChange('landing')}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
            >
              How it Works
            </a>
            <a
              href="#local-commerce"
              onClick={() => currentView === 'dashboard' && onViewChange('landing')}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground flex items-center gap-1"
            >
              <Store className="size-3 text-amber-500" />
              Local Stores
            </a>
          </nav>
        </div>

        {/* Action Controls & Mode Switcher */}
        <div className="hidden items-center gap-3 md:flex">
          {/* Mode Switcher: Consumer Voice App vs Merchant Dashboard */}
          <div className="flex items-center rounded-xl bg-muted p-1 border border-border/50">
            <button
              suppressHydrationWarning
              onClick={() => onViewChange('landing')}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-all',
                currentView === 'landing'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Radio className="size-3.5 text-violet-500" />
              <span>Voice App</span>
            </button>
            <button
              suppressHydrationWarning
              onClick={() => onViewChange('dashboard')}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-all',
                currentView === 'dashboard'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <LayoutDashboard className="size-3.5 text-indigo-500" />
              <span>Merchant SaaS</span>
            </button>
          </div>

          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="GitHub Repository"
          >
            <Github className="size-4" />
          </a>

          <ThemeToggle />

          {/* Primary CTA */}
          <Button
            size="sm"
            onClick={onStartCall}
            className={cn(
              'gap-1.5 rounded-full px-4 text-xs font-semibold shadow-md transition-all duration-300 hover:scale-105',
              isConnected
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white'
            )}
          >
            <Mic className="size-3.5" />
            <span>{isConnected ? 'In Call' : 'Start Conversation'}</span>
          </Button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="size-9"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-b border-border/50 bg-background/95 p-4 backdrop-blur-lg md:hidden animate-in slide-in-from-top-2">
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2 pb-2">
              <Button
                variant={currentView === 'landing' ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  onViewChange('landing');
                  setMobileMenuOpen(false);
                }}
                className="justify-center gap-1.5 text-xs"
              >
                <Radio className="size-3.5" />
                Voice App
              </Button>
              <Button
                variant={currentView === 'dashboard' ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  onViewChange('dashboard');
                  setMobileMenuOpen(false);
                }}
                className="justify-center gap-1.5 text-xs"
              >
                <LayoutDashboard className="size-3.5" />
                Merchant SaaS
              </Button>
            </div>

            <nav className="flex flex-col gap-1 text-sm font-medium">
              <button
                suppressHydrationWarning
                onClick={() => {
                  onViewChange('landing');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-muted"
              >
                Home
              </button>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted"
              >
                How it Works
              </a>
              <a
                href="#local-commerce"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted"
              >
                Local Stores
              </a>
            </nav>

            <Button
              onClick={() => {
                onStartCall();
                setMobileMenuOpen(false);
              }}
              className="mt-2 w-full justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
            >
              <Mic className="size-4" />
              <span>{isConnected ? 'Connected — Open Voice Panel' : 'Start Conversation'}</span>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
