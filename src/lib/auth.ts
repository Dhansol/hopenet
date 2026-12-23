import crypto from 'crypto';

export const OAUTH_STATE_COOKIE = 'hopenet_oauth_state';
export const OAUTH_VERIFIER_COOKIE = 'hopenet_oauth_verifier';
export const OAUTH_MODE_COOKIE = 'hopenet_oauth_mode';
export const SESSION_COOKIE = 'hopenet_session';

export const OAUTH_COOKIE_MAX_AGE = 60 * 10; // 10 minutes
export const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface SessionUser {
  sub: string;
  name: string;
  email: string;
  picture?: string;
  provider: 'google';
  exp: number;
}

export function getGoogleOAuthConfig(requestOrigin: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? '';
  const authSecret = process.env.AUTH_SECRET?.trim() ?? '';
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI?.trim() ||
    `${requestOrigin}/api/auth/google/callback`;

  const isConfigured =
    Boolean(clientId) &&
    Boolean(clientSecret) &&
    Boolean(authSecret) &&
    !clientId.includes('your-google-client-id') &&
    !clientSecret.includes('your-google-client-secret') &&
    !authSecret.includes('replace-with-a-long-random-secret');

  return {
    clientId,
    clientSecret,
    authSecret,
    redirectUri,
    isConfigured,
  };
}

export function createStateToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function createPkcePair(): {
  codeVerifier: string;
  codeChallenge: string;
} {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  return { codeVerifier, codeChallenge };
}

export function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(payloadB64)
    .digest('base64url');
}

export function signSessionToken(
  user: Omit<SessionUser, 'exp'>,
  secret: string
): string {
  const payload: SessionUser = {
    ...user,
    exp: Date.now() + SESSION_COOKIE_MAX_AGE * 1000,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const signature = signPayload(payloadB64, secret);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string
): SessionUser | null {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadB64, signature] = parts;
  const expectedSig = signPayload(payloadB64, secret);
  if (!safeEqualStrings(signature, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as SessionUser;
    if (!parsed?.email || !parsed?.sub || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
    secure: process.env.NODE_ENV === 'production',
  };
}
