'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLocalParticipant, useVoiceAssistant, useTrackVolume, useChat } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { VoiceOrb, AgentState } from '@/components/app/voice-orb';
import { VoiceControls } from '@/components/app/voice-controls';
import { Sparkles, Radio, Send, MessageSquare } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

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
  const userVolume = useTrackVolume(localParticipant?.getTrackPublication(Track.Source.Microphone)?.track as any);
  const { send } = useChat();
  const micPublishedRef = useRef(false);

  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [textQuery, setTextQuery] = useState('');
  const [pendingText, setPendingText] = useState<string | null>(null);
  const [micStatus, setMicStatus] = useState<string>('');

  // Publish microphone - must use setMicrophoneEnabled so LiveKit tags it as SOURCE_MICROPHONE
  // (the agent's STT pipeline only listens to SOURCE_MICROPHONE tracks)
  useEffect(() => {
    if (!isConnected || !localParticipant || micPublishedRef.current) return;

    const publishMic = async () => {
      try {
        setMicStatus('Requesting mic...');
        console.log('[VIP] Enabling microphone via setMicrophoneEnabled...');

        await localParticipant.setMicrophoneEnabled(true);

        micPublishedRef.current = true;
        const micPub = localParticipant.getTrackPublication(Track.Source.Microphone);
        const state = micPub?.track?.mediaStreamTrack?.readyState;
        console.log('[VIP] Mic enabled. readyState:', state, 'isMuted:', micPub?.isMuted);
        setMicStatus('🎤 Mic active');
      } catch (err: any) {
        console.error('[VIP] setMicrophoneEnabled failed, trying getUserMedia fallback:', err);
        // Fallback: request mic permission directly first then retry
        try {
          await navigator.mediaDevices.getUserMedia({ audio: true });
          await localParticipant.setMicrophoneEnabled(true);
          micPublishedRef.current = true;
          setMicStatus('🎤 Mic active');
          console.log('[VIP] Fallback mic enable succeeded');
        } catch (fallbackErr: any) {
          console.error('[VIP] Fallback mic enable also failed:', fallbackErr);
          setMicStatus('⚠️ Mic blocked – check browser permissions');
          setPermissionError(true);
        }
      }
    };

    publishMic();
  }, [isConnected, localParticipant]);




  // Send pending text query once room finishes connecting
  useEffect(() => {
    if (isConnected && pendingText && send) {
      send(pendingText).catch((err) => console.error('Send error:', err));
      setPendingText(null);
    }
  }, [isConnected, pendingText, send]);

  // Sync Mute button with LiveKit local participant microphone
  const handleToggleMute = () => {
    if (localParticipant) {
      const nextMute = !isMuted;
      setIsMuted(nextMute);
      const micPub = localParticipant.getTrackPublication(Track.Source.Microphone);
      if (micPub) {
        if (nextMute) micPub.mute(); else micPub.unmute();
      }
    }
  };

  const handleSendTextQuery = async (queryToSend?: string) => {
    const raw = queryToSend || textQuery;
    const message = typeof raw === 'string' ? raw.trim() : '';
    if (!message) return;

    if (!isConnected) {
      setPendingText(message);
      onStartCall();
    } else if (send) {
      await send(message);
    }
    setTextQuery('');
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
                {micStatus && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {micStatus}
                  </span>
                )}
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

          {/* Quick Query Bar */}
          <div className="mt-6 w-full max-w-lg">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendTextQuery();
              }}
              className="flex items-center gap-2"
            >
              <Input
                type="text"
                placeholder="Ask about prices or stock (e.g. गेहूं का आटा क्या भाव है?)..."
                value={textQuery}
                onChange={(e) => setTextQuery(e.target.value)}
                className="rounded-2xl border-border/70 bg-background/60 shadow-xs"
              />
              <Button type="submit" size="icon" className="rounded-2xl bg-violet-600 text-white hover:bg-violet-700 shrink-0">
                <Send className="size-4" />
              </Button>
            </form>

            <div className="mt-3 flex flex-wrap gap-1.5 justify-center">
              {[
                'गेहूं का आटा क्या भाव है?',
                'अमूल दूध मिलेगा क्या?',
                '5 किलो आटा का कितना दाम हुआ?',
              ].map((query, i) => (
                <button
                  key={i}
                  suppressHydrationWarning
                  type="button"
                  onClick={() => handleSendTextQuery(query)}
                  className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-medium text-violet-600 dark:text-violet-300 hover:bg-violet-500/20"
                >
                  {query}
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
