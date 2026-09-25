import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { verifyDemoToken } from '@/lib/demoAuthServer'

const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)', 
  // Don't blanket protect all /api - use whitelist approach instead
  // '/chat(.*)', // Allow guest access to chat with intake form
]);

// API 路由白名单（不需要 Clerk 认证的公开 API）
const isPublicApiRoute = createRouteMatcher([
  '/api/create-session',  // ChatKit 创建 session（在登录前调用）
  '/api/whisper',         // Whisper 语音转文字 API
  '/api/tools',           // Tools API - authentication checked per-tool in handler
  '/api/demo-auth',       // Demo password verification API
]);

// Protected API routes (require authentication)
const isProtectedApiRoute = createRouteMatcher([
  '/api/migrate-intake',  // Migration needs auth
]);

// Routes gated behind the demo password modal (client-side UX only, before
// this fix). Client-side gating alone is NOT real access control — anyone
// who knows/guesses the underlying page or API URL could reach it directly
// (e.g. curl the AWS-backed site-crawler proxy) without ever seeing the
// password prompt. Below we enforce the same signed-cookie check
// server-side for every demo, so page routes are actually protected —
// each demo keeps its own distinct password (set via env vars, checked in
// /api/demo-auth), only the *enforcement mechanism* is shared.
interface DemoGuard {
  demoId: string
  pageMatcher: ReturnType<typeof createRouteMatcher>
  /** Extra API routes (beyond the demo's own page routes) that should also
   * require this demo's cookie — e.g. dev-tool backends that proxy to AWS. */
  apiMatcher?: ReturnType<typeof createRouteMatcher>
}

const DEMO_GUARDS: DemoGuard[] = [
  {
    demoId: 'trial-chat',
    pageMatcher: createRouteMatcher(['/trial-chat(.*)']),
  },
  {
    demoId: 'trial-hub',
    pageMatcher: createRouteMatcher(['/trial-hub(.*)']),
  },
  {
    demoId: 'nurse-match',
    pageMatcher: createRouteMatcher(['/nurse-match(.*)']),
  },
  {
    demoId: 'pay-lens',
    pageMatcher: createRouteMatcher(['/pay-lens(.*)']),
  },
  {
    demoId: 'dev',
    // Elevated out of /pay-lens/dev to its own top-level route with its
    // own password/cookie, independent from the pay-lens demo.
    pageMatcher: createRouteMatcher(['/dev(.*)']),
    apiMatcher: createRouteMatcher(['/api/pay-lens(.*)', '/api/site-crawler(.*)']),
  },
];

export default clerkMiddleware(async (auth, req) => {
  // 公开 API 路由不需要 Clerk 认证 - 必须在 protect() 之前返回
  if (isPublicApiRoute(req)) {
    console.log("Public API route, skipping Clerk auth:", req.url);
    return NextResponse.next();
  }

  // Protected API routes require auth
  if (isProtectedApiRoute(req)) {
    await auth.protect();
    console.log("Protected API route, auth required:", req.url);
    return NextResponse.next();
  }

  // Demo-password-gated routes: verify each demo's signed httpOnly cookie
  // server-side instead of relying solely on the client-side modal.
  for (const guard of DEMO_GUARDS) {
    const matchesPage = guard.pageMatcher(req);
    const matchesApi = guard.apiMatcher?.(req) ?? false;
    if (!matchesPage && !matchesApi) continue;

    const token = req.cookies.get(`demo-${guard.demoId}`)?.value;
    const unlocked = verifyDemoToken(token, guard.demoId);
    if (unlocked) break;

    const isApi = req.nextUrl.pathname.startsWith('/api/');
    if (isApi) {
      return NextResponse.json({ error: 'Locked. Password required.' }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = '/';
    url.searchParams.set('locked', guard.demoId);
    return NextResponse.redirect(url);
  }

  // 然后执行 Clerk 认证 for other protected routes
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
  console.log("Middleware is running for:", req.url);
})

export const config = {
  runtime: 'nodejs',
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],

}