export const DEMOS = {
  'trial-chat': {
    id: 'trial-chat',
    name: 'Trial Chat',
    description: 'AI-powered chat interface for clinical trials',
    path: '/trial-chat',
    hidden: false,
  },
  'trial-hub': {
    id: 'trial-hub',
    name: 'Trial Hub',
    description: 'Clinical trials discovery and matching platform',
    path: '/trial-hub',
    hidden: false,
  },
  'nurse-match': {
    id: 'nurse-match',
    name: 'Nurse Match',
    description: 'Nurse matching and protocol management system',
    path: '/nurse-match',
    hidden: false,
  },
  'pay-lens': {
    id: 'pay-lens',
    name: 'PayLens',
    description: 'Payment detection platform',
    path: '/pay-lens',
    hidden: true,
  },
  'dev': {
    id: 'dev',
    name: 'Dev Tools',
    description: 'developer tools',
    path: '/dev',
    hidden: true,
  },
} as const;

export type DemoId = keyof typeof DEMOS;

/**
 * Verify password with the server and set cookie if valid
 */
export async function verifyPassword(
  demoId: DemoId,
  password: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch('/api/demo-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ demoId, password }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    return { success: false, error: 'Network error' };
  }
}

/**
 * @deprecated The demo cookie is now `httpOnly` (set by /api/demo-auth) so it
 * can no longer be read — or forged — from client-side JavaScript. Use the
 * server-verified `isDemoUnlocked()` instead. This function always returns
 * `false` and is kept only to avoid breaking any lingering imports.
 */
export function isDemoUnlockedClient(_demoId: DemoId): boolean {
  return false;
}

/**
 * Check if demo is unlocked by calling API
 * This is server-verified check
 */
export async function isDemoUnlocked(demoId: DemoId): Promise<boolean> {
  try {
    const response = await fetch(`/api/demo-auth?demoId=${demoId}`);
    const data = await response.json();
    return data.unlocked ?? false;
  } catch (error) {
    return false;
  }
}

/**
 * Lock a demo by clearing its (httpOnly) cookie server-side.
 */
export async function lockDemo(demoId: DemoId): Promise<void> {
  try {
    await fetch(`/api/demo-auth?demoId=${demoId}`, { method: 'DELETE' });
  } catch {
    // best-effort
  }
}

/**
 * Lock all demos
 */
export async function lockAllDemos(): Promise<void> {
  await Promise.all(Object.keys(DEMOS).map(demoId => lockDemo(demoId as DemoId)));
}

