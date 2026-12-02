import type { AuthPort } from '@ankhorage/auth';
import { createSupabaseAuthAdapter } from '@ankhorage/auth-supabase';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

export const runtimeAuthPort: Pick<AuthPort, 'getSession'> =
  url.length > 0 && anonKey.length > 0
    ? createSupabaseAuthAdapter({ anonKey, url })
    : {
        getSession: () =>
          Promise.resolve({
            error: { code: 'missing-auth-config', message: 'Authentication is unavailable.' },
            ok: false,
          }),
      };
