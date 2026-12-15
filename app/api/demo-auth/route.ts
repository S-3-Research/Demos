import { NextRequest, NextResponse } from 'next/server';
import {
  signDemoToken,
  verifyDemoToken,
  constantTimeStringEqual,
  checkRateLimit,
  recordFailedAttempt,
  getClientIp,
} from '@/lib/demoAuthServer';

const DEMO_PASSWORDS = {
  'trial-chat': process.env.TRIAL_CHAT_PASSWORD,
  'trial-hub': process.env.TRIAL_HUB_PASSWORD,
  'nurse-match': process.env.NURSE_MATCH_PASSWORD,
  'pay-lens': process.env.PAY_LENS_PASSWORD,
  'dev': process.env.DEV_PASSWORD,
};

const MASTER_PASSWORD = process.env.MASTER_DEMO_PASSWORD;

/** Total cookie lifetime (absolute expiry from initial login). */
const SESSION_MAX_AGE_SEC = 86400; // 24 hours
/** When a GET check finds less than this remaining, the token is silently
 * refreshed ("sliding" expiration) so active users aren't logged out mid-use. */
const REFRESH_THRESHOLD_SEC = SESSION_MAX_AGE_SEC / 2;

function cookieName(demoId: string) {
  return `demo-${demoId}`;
}

export async function POST(request: NextRequest) {
  try {
    const key = `demo-auth:${getClientIp(request)}`;
    const { demoId, password } = await request.json();

    // Rate limit by IP to slow down brute-force password guessing.
    const rl = checkRateLimit(key);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
      );
    }

    // Validate demo ID
    if (!demoId || typeof demoId !== 'string' || !Object.prototype.hasOwnProperty.call(DEMO_PASSWORDS, demoId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid demo ID' },
        { status: 400 }
      );
    }

    if (typeof password !== 'string' || !password) {
      recordFailedAttempt(key);
      return NextResponse.json(
        { success: false, error: 'Incorrect password' },
        { status: 401 }
      );
    }

    const expected = DEMO_PASSWORDS[demoId as keyof typeof DEMO_PASSWORDS];

    // Constant-time comparisons against both the demo-specific password and
    // the master password, so response timing doesn't leak which (if
    // either) matched, or how many characters were correct.
    const matchesDemo = !!expected && constantTimeStringEqual(password, expected);
    const matchesMaster = !!MASTER_PASSWORD && constantTimeStringEqual(password, MASTER_PASSWORD);
    const isValid = matchesDemo || matchesMaster;

    if (isValid) {
      const expiresAtMs = Date.now() + SESSION_MAX_AGE_SEC * 1000;
      const token = signDemoToken(demoId, expiresAtMs);

      const response = NextResponse.json({ success: true });
      response.cookies.set(cookieName(demoId), token, {
        path: '/',
        maxAge: SESSION_MAX_AGE_SEC,
        httpOnly: true, // Not readable/forgeable from client JS.
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
      });
      return response;
    }

    recordFailedAttempt(key);
    return NextResponse.json(
      { success: false, error: 'Incorrect password' },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request' },
      { status: 400 }
    );
  }
}

/** Server-verified unlock check. Also implements sliding expiration: an
 * actively-used session gets its cookie silently renewed instead of
 * expiring at a fixed wall-clock time. */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const demoId = searchParams.get('demoId');

  if (!demoId) {
    return NextResponse.json({ unlocked: false });
  }

  const token = request.cookies.get(cookieName(demoId))?.value;
  const unlocked = verifyDemoToken(token, demoId);

  const response = NextResponse.json({ unlocked });

  if (unlocked && token) {
    // Extract remaining time from the token to decide whether to refresh.
    const dot = token.indexOf('.');
    const payload = Buffer.from(token.slice(0, dot), 'base64url').toString('utf8');
    const expiresAtMs = Number(payload.slice(payload.indexOf('|') + 1));
    const remainingSec = (expiresAtMs - Date.now()) / 1000;

    if (remainingSec < REFRESH_THRESHOLD_SEC) {
      const newExpiresAtMs = Date.now() + SESSION_MAX_AGE_SEC * 1000;
      const newToken = signDemoToken(demoId, newExpiresAtMs);
      response.cookies.set(cookieName(demoId), newToken, {
        path: '/',
        maxAge: SESSION_MAX_AGE_SEC,
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
      });
    }
  }

  return response;
}

/** Locks a demo by clearing its cookie server-side (needed since the cookie
 * is httpOnly and can no longer be cleared via document.cookie in JS). */
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const demoId = searchParams.get('demoId');

  if (!demoId) {
    return NextResponse.json({ success: false, error: 'Missing demoId' }, { status: 400 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(cookieName(demoId), '', { path: '/', maxAge: 0 });
  return response;
}
