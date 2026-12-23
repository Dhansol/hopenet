import { NextRequest, NextResponse } from 'next/server';
import {
  OAUTH_MODE_COOKIE,
  OAUTH_STATE_COOKIE,
  OAUTH_VERIFIER_COOKIE,
  SESSION_COOKIE,
  SESSION_COOKIE_MAX_AGE,
  getCookieOptions,
  getGoogleOAuthConfig,
  safeEqualStrings,
  signSessionToken,
} from '@/lib/auth';

const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_ENDPOINT =
  'https://openidconnect.googleapis.com/v1/userinfo';

interface GoogleTokenResponse {
  access_token?: string;
  id_token?: string;
  error?: string;
}

interface GoogleUserInfo {
  sub?: string;
  name?: string;
  email?: string;
  email_verified?: boolean;
  picture?: string;
}

function redirectWithClearedOAuthCookies(
  url: URL
): NextResponse {
  const response = NextResponse.redirect(url);
  const clearOpts = getCookieOptions(0);
  response.cookies.set(OAUTH_STATE_COOKIE, '', clearOpts);
  response.cookies.set(OAUTH_VERIFIER_COOKIE, '', clearOpts);
  response.cookies.set(OAUTH_MODE_COOKIE, '', clearOpts);
  return response;
}

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const config = getGoogleOAuthConfig(origin);

  if (!config.isConfigured) {
    return redirectWithClearedOAuthCookies(
      new URL('/login?error=oauth_not_configured', origin)
    );
  }

  const oauthError = request.nextUrl.searchParams.get('error');
  if (oauthError) {
    return redirectWithClearedOAuthCookies(
      new URL('/login?error=access_denied', origin)
    );
  }

  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  const storedState = request.cookies.get(OAUTH_STATE_COOKIE)?.value;
  const codeVerifier = request.cookies.get(OAUTH_VERIFIER_COOKIE)?.value;

  if (!state || !storedState || !safeEqualStrings(state, storedState)) {
    return redirectWithClearedOAuthCookies(
      new URL('/login?error=invalid_state', origin)
    );
  }

  if (!code || !codeVerifier) {
    return redirectWithClearedOAuthCookies(
      new URL('/login?error=token_exchange_failed', origin)
    );
  }

  try {
    const tokenRes = await fetch(GOOGLE_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: config.redirectUri,
        grant_type: 'authorization_code',
        code_verifier: codeVerifier,
      }),
    });

    if (!tokenRes.ok) {
      return redirectWithClearedOAuthCookies(
        new URL('/login?error=token_exchange_failed', origin)
      );
    }

    const tokens = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokens.access_token) {
      return redirectWithClearedOAuthCookies(
        new URL('/login?error=token_exchange_failed', origin)
      );
    }

    const userRes = await fetch(GOOGLE_USERINFO_ENDPOINT, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userRes.ok) {
      return redirectWithClearedOAuthCookies(
        new URL('/login?error=userinfo_failed', origin)
      );
    }

    const profile = (await userRes.json()) as GoogleUserInfo;
    if (!profile.sub || !profile.email) {
      return redirectWithClearedOAuthCookies(
        new URL('/login?error=userinfo_failed', origin)
      );
    }

    if (profile.email_verified !== true) {
      return redirectWithClearedOAuthCookies(
        new URL('/login?error=email_unverified', origin)
      );
    }

    const sessionToken = signSessionToken(
      {
        sub: profile.sub,
        name: profile.name?.trim() || profile.email.split('@')[0],
        email: profile.email,
        ...(profile.picture ? { picture: profile.picture } : {}),
        provider: 'google',
      },
      config.authSecret
    );

    const response = redirectWithClearedOAuthCookies(
      new URL('/profile', origin)
    );
    response.cookies.set(
      SESSION_COOKIE,
      sessionToken,
      getCookieOptions(SESSION_COOKIE_MAX_AGE)
    );
    return response;
  } catch {
    return redirectWithClearedOAuthCookies(
      new URL('/login?error=server_error', origin)
    );
  }
}
