/**
 * Server-only helpers for demo password protection.
 *
 * - HMAC-signed session tokens (so the cookie value can't be forged by
 *   simply setting `document.cookie` in devtools).
 * - Constant-time string comparison (avoids timing side-channel leaks).
 * - A lightweight in-memory rate limiter for the login endpoint.
 *
 * IMPORTANT: this file uses `node:crypto` and must only be imported from
 * server-side code (route handlers, server components) — never from a
 * 'use client' module, and never from middleware.ts if it runs on the Edge
 * runtime (Node.js APIs aren't available there).
 */
import crypto from 'node:crypto'

const SECRET =
  process.env.DEMO_AUTH_SECRET ||
  process.env.MASTER_DEMO_PASSWORD ||
  // Fallback so local dev doesn't crash if the env var isn't set yet, but
  // this makes tokens forgeable if actually used — always set
  // DEMO_AUTH_SECRET in any real deployment.
  'insecure-dev-only-secret-change-me'

function hmacSign(data: string): string {
  return crypto.createHmac('sha256', SECRET).update(data).digest('base64url')
}

/**
 * Produces an opaque, tamper-evident token encoding `demoId` + expiry.
 * Format: base64url(payload) + '.' + base64url(hmac(payload))
 */
export function signDemoToken(demoId: string, expiresAtMs: number): string {
  const payload = `${demoId}|${expiresAtMs}`
  const sig = hmacSign(payload)
  return `${Buffer.from(payload, 'utf8').toString('base64url')}.${sig}`
}

/**
 * Verifies a token was issued by us for the given demoId and isn't expired.
 * Uses a constant-time comparison for the signature check.
 */
export function verifyDemoToken(token: string | undefined | null, demoId: string): boolean {
  if (!token) return false
  const dot = token.indexOf('.')
  if (dot <= 0) return false
  const payloadB64 = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  if (!payloadB64 || !sig) return false

  let payload: string
  try {
    payload = Buffer.from(payloadB64, 'base64url').toString('utf8')
  } catch {
    return false
  }

  const sep = payload.indexOf('|')
  if (sep <= 0) return false
  const tokenDemoId = payload.slice(0, sep)
  const expStr = payload.slice(sep + 1)
  if (tokenDemoId !== demoId) return false

  const expiresAtMs = Number(expStr)
  if (!Number.isFinite(expiresAtMs) || Date.now() > expiresAtMs) return false

  const expectedSig = hmacSign(payload)
  const sigBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expectedBuf.length) return false
  return crypto.timingSafeEqual(sigBuf, expectedBuf)
}

/** Constant-time string equality (mitigates timing side-channel attacks on password checks). */
export function constantTimeStringEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8')
  const bBuf = Buffer.from(b, 'utf8')
  if (aBuf.length !== bBuf.length) {
    // Still perform a comparison of equal-length buffers so the function
    // takes roughly the same time regardless of whether lengths matched.
    crypto.timingSafeEqual(aBuf, aBuf)
    return false
  }
  return crypto.timingSafeEqual(aBuf, bBuf)
}

// ---------------------------------------------------------------------------
// Simple in-memory rate limiter (per server process). Good enough to slow
// down casual brute-forcing of the demo password on a single-instance app;
// swap for Redis/Upstash if this is ever deployed across multiple instances.
// ---------------------------------------------------------------------------
interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()
const WINDOW_MS = 5 * 60_000 // 5 minutes
const MAX_ATTEMPTS = 5

export function checkRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now()
  const bucket = buckets.get(key)

  if (!bucket || now >= bucket.resetAt) {
    return { allowed: true, retryAfterSec: 0 }
  }

  if (bucket.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) }
  }

  return { allowed: true, retryAfterSec: 0 }
}

export function recordFailedAttempt(key: string): void {
  const now = Date.now()
  const bucket = buckets.get(key)
  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS })
  } else {
    bucket.count++
  }
}

// Periodic cleanup so `buckets` doesn't grow unbounded over a long-running process.
const cleanupTimer = setInterval(() => {
  const now = Date.now()
  for (const [key, bucket] of buckets) {
    if (now > bucket.resetAt) buckets.delete(key)
  }
}, 10 * 60_000)
// Don't let this timer keep the process alive (e.g. during serverless cold starts / tests).
if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref()

/** Best-effort client IP extraction behind proxies/load balancers. */
export function getClientIp(request: Request): string {
  const headers = request.headers
  const forwardedFor = headers.get('x-forwarded-for')
  if (forwardedFor) return forwardedFor.split(',')[0].trim()
  return headers.get('x-real-ip') || 'unknown'
}
