'use client';

import React, { useState, useEffect } from 'react';
import { useLocalParticipant, useVoiceAssistant, useTrackVolume } from '@livekit/components-react';
import { VoiceOrb, AgentState } from '@/components/app/voice-orb';
import { VoiceControls } from '@/components/app/voice-controls';
import { Sparkles, Radio } from 'lucide-react';

interface VoiceInterfacePanelProps {
  isConnected: boolean;
  onStartCall: () => void;
  onEndCall: () => void;
}

export function VoiceInterfacePanel({
  isConnected,
  onStartCall,
  onEndCall,
}: VoiceInterfacePanelProps) {
  const { localParticipant } = useLocalParticipant();
  const { state: vaState, audioTrack: agentAudioTrack } = useVoiceAssistant();
  const agentVolume = useTrackVolume(agentAudioTrack);
  const userVolume = useTrackVolume(localParticipant?.getTrackPublication('microphone')?.track);

  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [permissionError, setPermissionError] = useState(false);

  // Automatically enable microphone when room connects
  useEffect(() => {
    if (isConnected && localParticipant) {
      localParticipant.setMicrophoneEnabled(true).catch(() => setPermissionError(true));
    }
  }, [isConnected, localParticipant]);

  // Sync Mute button with LiveKit local participant microphone
  const handleToggleMute = () => {
    if (localParticipant) {
      const nextMute = !isMuted;
      setIsMuted(nextMute);
      localParticipant.setMicrophoneEnabled(!nextMute);
    }
  };

  // Map LiveKit VoiceAssistant state to VoiceOrb AgentState
  let currentAgentState: AgentState = 'idle';
  if (!isConnected) {
    currentAgentState = 'idle';
  } else if (vaState === 'speaking') {
    currentAgentState = 'speaking';
  } else if (vaState === 'thinking') {
    currentAgentState = 'processing';
  } else if (vaState === 'listening') {
    currentAgentState = 'listening';
  } else {
    currentAgentState = 'listening';
  }

  const currentAudioLevel = vaState === 'speaking' ? agentVolume : (userVolume || (isConnected ? 0.3 : 0));

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="relative rounded-3xl border border-border/70 bg-card/85 p-6 shadow-2xl backdrop-blur-2xl dark:border-border/50 md:p-8">
        
        {/* Panel Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="relative flex size-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-blue-500 text-white shadow-lg shadow-violet-500/25">
              <Sparkles className="size-6 animate-pulse" />
              <span className="absolute -bottom-0.5 -right-0.5 flex size-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-3 rounded-full bg-emerald-500" />
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-foreground tracking-tight">Vyapar AI Voice Agent</h2>
                <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-bold text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
                  Devanagari
                </span>
              </div>

              {/* Dynamic Agent States */}
              <div className="flex items-center gap-2 mt-0.5">
                {currentAgentState === 'idle' && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
                    <span className="size-2 rounded-full bg-violet-500" />
                    ● Ready to help
                  </span>
                )}
                {currentAgentState === 'listening' && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                    <span className="size-2 rounded-full bg-cyan-500 animate-pulse" />
                    🎙 Listening...
                  </span>
                )}
                {currentAgentState === 'processing' && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400">
                    <span className="size-2 rounded-full bg-purple-500 animate-ping" />
                    ◌ Thinking...
                  </span>
                )}
                {currentAgentState === 'speaking' && (
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                    🔊 Vyapar AI is speaking...
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-muted/50 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground">
            <Radio className="size-3.5 text-violet-500 shrink-0" />
            <span>Murf Falcon TTS Engine Active</span>
          </div>
        </div>

        {/* Voice Orb & Interactive Controls */}
        <div className="mt-8 flex flex-col items-center justify-center py-4">
          <VoiceOrb
            state={currentAgentState}
            audioLevel={currentAudioLevel}
            onClick={() => {
              if (!isConnected) {
                onStartCall();
              }
            }}
          />

          <div className="mt-6 w-full max-w-lg">
            <VoiceControls
              isConnected={isConnected}
              isMuted={isMuted}
              isSpeakerMuted={isSpeakerMuted}
              hasPermissionError={permissionError}
              onToggleConnect={() => {
                if (isConnected) {
                  onEndCall();
                } else {
                  onStartCall();
                }
              }}
              onToggleMute={handleToggleMute}
              onToggleSpeaker={() => setIsSpeakerMuted(!isSpeakerMuted)}
              onRestartConversation={() => {
                if (isConnected) {
                  onEndCall();
                  setTimeout(() => onStartCall(), 500);
                }
              }}
              onRetryPermission={() => setPermissionError(false)}
              stateLabel={currentAgentState}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
