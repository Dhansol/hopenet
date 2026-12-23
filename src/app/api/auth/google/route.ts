import { NextRequest, NextResponse } from 'next/server';
import {
  OAUTH_COOKIE_MAX_AGE,
  OAUTH_MODE_COOKIE,
  OAUTH_STATE_COOKIE,
  OAUTH_VERIFIER_COOKIE,
  createPkcePair,
  createStateToken,
  getCookieOptions,
  getGoogleOAuthConfig,
} from '@/lib/auth';

const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const config = getGoogleOAuthConfig(origin);

  if (!config.isConfigured) {
    return NextResponse.redirect(
      new URL('/login?error=oauth_not_configured', origin)
    );
  }

  const rawMode = request.nextUrl.searchParams.get('mode');
  const mode = rawMode === 'signup' ? 'signup' : 'signin';

  const state = createStateToken();
  const { codeVerifier, codeChallenge } = createPkcePair();

  const authUrl = new URL(GOOGLE_AUTH_ENDPOINT);
  authUrl.searchParams.set('client_id', config.clientId);
  authUrl.searchParams.set('redirect_uri', config.redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');
  authUrl.searchParams.set('prompt', 'select_account');

  const response = NextResponse.redirect(authUrl);
  const cookieOpts = getCookieOptions(OAUTH_COOKIE_MAX_AGE);
  response.cookies.set(OAUTH_STATE_COOKIE, state, cookieOpts);
  response.cookies.set(OAUTH_VERIFIER_COOKIE, codeVerifier, cookieOpts);
  response.cookies.set(OAUTH_MODE_COOKIE, mode, cookieOpts);

  return response;
}
