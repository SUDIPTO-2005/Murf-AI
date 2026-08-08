'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  PhoneOff, 
  RotateCcw, 
  AlertTriangle, 
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/shadcn/utils';

interface VoiceControlsProps {
  isConnected: boolean;
  isMuted: boolean;
  isSpeakerMuted: boolean;
  hasPermissionError?: boolean;
  onToggleConnect: () => void;
  onToggleMute: () => void;
  onToggleSpeaker: () => void;
  onRestartConversation: () => void;
  onRetryPermission?: () => void;
  stateLabel?: string;
}

export function VoiceControls({
  isConnected,
  isMuted,
  isSpeakerMuted,
  hasPermissionError,
  onToggleConnect,
  onToggleMute,
  onToggleSpeaker,
  onRestartConversation,
  onRetryPermission,
  stateLabel = 'Ready to talk',
}: VoiceControlsProps) {
  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-lg mx-auto">
      
      {/* Microphone Permission Error State Banner */}
      {hasPermissionError && (
        <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-destructive shadow-sm animate-in fade-in-50">
          <div className="flex items-center gap-3">
            <AlertTriangle className="size-5 shrink-0" />
            <p className="text-xs font-medium leading-relaxed">
              Microphone access is required to talk with Vyapar AI. Please allow microphone permissions in your browser.
            </p>
          </div>
          {onRetryPermission && (
            <Button
              size="sm"
              variant="outline"
              onClick={onRetryPermission}
              className="shrink-0 gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/20 text-xs font-semibold"
            >
              <RefreshCw className="size-3.5" />
              Retry
            </Button>
          )}
        </div>
      )}

      {/* Main Controls Panel */}
      <div className="flex items-center justify-center gap-3 rounded-full border border-border/60 bg-card/80 p-2 shadow-xl backdrop-blur-md dark:border-border/40">
        
        {/* Secondary Control: Mute / Unmute Mic */}
        <Button
          type="button"
          size="icon"
          variant={isMuted ? 'destructive' : 'outline'}
          disabled={!isConnected}
          onClick={onToggleMute}
          className="size-11 rounded-full border-border/50 transition-transform active:scale-95"
          title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
        >
          {isMuted ? <MicOff className="size-5" /> : <Mic className="size-5 text-violet-600 dark:text-violet-400" />}
        </Button>

        {/* Primary Action Button: Start / Stop Call */}
        <Button
          type="button"
          onClick={onToggleConnect}
          size="lg"
          className={cn(
            'relative gap-2.5 rounded-full px-7 py-6 text-sm font-bold tracking-wide transition-all duration-300 shadow-lg active:scale-95',
            isConnected
              ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/20'
              : 'bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-violet-500/30 hover:scale-105'
          )}
        >
          {isConnected ? (
            <>
              <PhoneOff className="size-5" />
              <span>End Call</span>
            </>
          ) : (
            <>
              <Mic className="size-5 animate-pulse" />
              <span>Start Conversation</span>
            </>
          )}
        </Button>

        {/* Secondary Control: Speaker Audio Mute */}
        <Button
          type="button"
          size="icon"
          variant={isSpeakerMuted ? 'secondary' : 'outline'}
          disabled={!isConnected}
          onClick={onToggleSpeaker}
          className="size-11 rounded-full border-border/50 transition-transform active:scale-95"
          title={isSpeakerMuted ? 'Unmute AI Voice' : 'Mute AI Voice'}
        >
          {isSpeakerMuted ? (
            <VolumeX className="size-5 text-muted-foreground" />
          ) : (
            <Volume2 className="size-5 text-emerald-600 dark:text-emerald-400" />
          )}
        </Button>

        {/* Secondary Control: Restart Conversation */}
        <Button
          type="button"
          size="icon"
          variant="outline"
          onClick={onRestartConversation}
          className="size-11 rounded-full border-border/50 transition-transform active:scale-95"
          title="Restart Conversation"
        >
          <RotateCcw className="size-4 text-indigo-600 dark:text-indigo-400" />
        </Button>
      </div>

      {/* Accessible Hint Subtext */}
      <p className="text-[11px] font-medium text-muted-foreground flex items-center gap-1.5">
        <Sparkles className="size-3 text-violet-500" />
        <span>Speak naturally in Hindi — Vyapar AI understands price, store location & stock queries</span>
      </p>
    </div>
  );
}
