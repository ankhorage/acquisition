import type { AuthPort } from '@ankhorage/auth';
import { createNeonAuthAdapter } from '@ankhorage/auth-neon';

const authUrl = process.env.EXPO_PUBLIC_NEON_AUTH_URL?.trim() ?? '';

const unavailable = () =>
  Promise.resolve({
    error: { code: 'missing-auth-config', message: 'Authentication is unavailable.' },
    ok: false,
  } as const);

export const runtimeAuthPort: Pick<AuthPort, 'getSession' | 'signIn' | 'signOut'> =
  authUrl.length > 0
    ? createNeonAuthAdapter({ authUrl })
    : { getSession: unavailable, signIn: unavailable, signOut: unavailable };
