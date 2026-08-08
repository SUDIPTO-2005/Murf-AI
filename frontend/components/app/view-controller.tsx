'use client';

import React from 'react';
import { useSessionContext } from '@livekit/components-react';
import type { AppConfig } from '@/app-config';
import { WelcomeView } from '@/components/app/welcome-view';

interface ViewControllerProps {
  appConfig: AppConfig;
}

export function ViewController({ appConfig }: ViewControllerProps) {
  const sessionContext = useSessionContext();
  const isConnected = sessionContext.isConnected;

  const handleStartCall = () => {
    if (typeof sessionContext.start === 'function') {
      sessionContext.start();
    }
  };

  const handleEndCall = () => {
    if (typeof sessionContext.end === 'function') {
      sessionContext.end();
    }
  };

  return (
    <WelcomeView
      startButtonText={appConfig.startButtonText}
      onStartCall={handleStartCall}
      onEndCall={handleEndCall}
      isConnected={isConnected}
    />
  );
}
