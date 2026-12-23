import { NextRequest, NextResponse } from 'next/server';
import {
  SESSION_COOKIE,
  getGoogleOAuthConfig,
  verifySessionToken,
} from '@/lib/auth';

export async function GET(request: NextRequest) {
  const { authSecret } = getGoogleOAuthConfig(request.nextUrl.origin);
  const rawToken = request.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(rawToken, authSecret);

  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      name: session.name,
      email: session.email,
      picture: session.picture ?? null,
      provider: session.provider,
    },
  });
}
