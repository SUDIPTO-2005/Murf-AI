import { ReactNode, useEffect } from 'react';
import { toast as sonnerToast } from 'sonner';
import { useAgent, useSessionContext } from '@livekit/components-react';
import { WarningIcon } from '@phosphor-icons/react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface ToastProps {
  title: ReactNode;
  description: ReactNode;
}

function toastAlert(toast: ToastProps) {
  const { title, description } = toast;

  return sonnerToast.custom(
    (id) => (
      <Alert onClick={() => sonnerToast.dismiss(id)} className="bg-accent w-full md:w-[364px]">
        <WarningIcon weight="bold" />
        <AlertTitle>{title}</AlertTitle>
        {description && <AlertDescription>{description}</AlertDescription>}
      </Alert>
    ),
    { duration: 6_000 }
  );
}

export function useAgentErrors() {
  const agent = useAgent();
  const { isConnected } = useSessionContext();

  useEffect(() => {
    if (isConnected && agent.state === 'failed') {
      const reasons = agent.failureReasons ?? [];
      console.warn('[Agent] state=failed reasons:', reasons);

      // Show informative toast but do NOT call end() — the agent may auto-recover
      // after the backend worker restarts. Calling end() disconnects the LiveKit
      // room permanently and requires a full page reload.
      toastAlert({
        title: 'Agent restarting…',
        description: (
          <p className="w-full text-xs">
            The AI agent encountered an issue and is reconnecting. Please wait a moment then try speaking again.
          </p>
        ),
      });
    }
  }, [agent.state, isConnected]);
}
