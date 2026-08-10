import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AccessToken, type AccessTokenOptions, type VideoGrant } from 'livekit-server-sdk';
import { RoomConfiguration } from '@livekit/protocol';

type ConnectionDetails = {
  serverUrl: string;
  roomName: string;
  participantName: string;
  participantToken: string;
};

// don't cache the results
export const revalidate = 0;

export async function POST(req: Request) {
  try {
    const API_KEY = process.env.LIVEKIT_API_KEY;
    const API_SECRET = process.env.LIVEKIT_API_SECRET;
    const LIVEKIT_URL = process.env.LIVEKIT_URL;
    const AGENT_NAME = process.env.AGENT_NAME;

    if (!LIVEKIT_URL) {
      throw new Error('LIVEKIT_URL is not defined');
    }
    if (!API_KEY) {
      throw new Error('LIVEKIT_API_KEY is not defined');
    }
    if (!API_SECRET) {
      throw new Error('LIVEKIT_API_SECRET is not defined');
    }

    // Read or create persistent user ID from browser cookies
    const cookieStore = await cookies();
    let persistentId = cookieStore.get('vyapar_user_id')?.value;
    let isNewCookie = false;
    if (!persistentId) {
      persistentId = `user_${Math.floor(100000 + Math.random() * 900000)}`;
      isNewCookie = true;
    }

    // Parse room config from request body (if provided).
    const body = await req.json().catch(() => ({}));
    let roomConfig: RoomConfiguration | undefined;
    if (body?.room_config) {
      roomConfig = RoomConfiguration.fromJson(body.room_config, { ignoreUnknownFields: true });
    } else if (AGENT_NAME) {
      // When AGENT_NAME is set, configure explicit agent dispatch so the named
      // agent worker picks up the job when a user joins the room.
      roomConfig = RoomConfiguration.fromJson(
        { agents: [{ agentName: AGENT_NAME }] },
        { ignoreUnknownFields: true }
      );
    }
      
    // Generate participant token using persistent user identity
    const participantName = 'user';
    const participantIdentity = persistentId;
    const roomName = `room_${persistentId}_${Date.now()}`;

    const participantToken = await createParticipantToken(
      { 
        identity: participantIdentity, 
        name: participantName,
        metadata: body?.voice || 'hi-IN-karan'
      },
      roomName,
      roomConfig,
      API_KEY,
      API_SECRET
    );

    // Return connection details
    const data: ConnectionDetails = {
      serverUrl: LIVEKIT_URL,
      roomName,
      participantName,
      participantToken,
    };
    const headers = new Headers({
      'Cache-Control': 'no-store',
    });

    const response = NextResponse.json(data, { headers });
    if (isNewCookie) {
      response.cookies.set('vyapar_user_id', persistentId, { maxAge: 60 * 60 * 24 * 30, path: '/' });
    }
    return response;
  } catch (error) {
    if (error instanceof Error) {
      console.error('Token generation error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: 'Unknown server error' }, { status: 500 });
  }
}

function createParticipantToken(
  userInfo: AccessTokenOptions,
  roomName: string,
  roomConfig?: RoomConfiguration,
  apiKey?: string,
  apiSecret?: string
): Promise<string> {
  const at = new AccessToken(apiKey, apiSecret, {
    ...userInfo,
    ttl: '15m',
  });
  const grant: VideoGrant = {
    room: roomName,
    roomJoin: true,
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
  };
  at.addGrant(grant);

  if (roomConfig) {
    at.roomConfig = roomConfig;
  }

  return at.toJwt();
}
