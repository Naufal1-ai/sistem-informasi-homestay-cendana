interface AttemptRecord {
  failures: number;
  lockedUntil: number | null;
}

const MAX_FAILURES = 5;
const LOCK_DURATION_MS = 5 * 60 * 1000; // 5 minutes (NFR-12)

const globalForRateLimit = globalThis as unknown as {
  loginAttempts?: Map<string, AttemptRecord>;
};

const loginAttempts =
  globalForRateLimit.loginAttempts ?? new Map<string, AttemptRecord>();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.loginAttempts = loginAttempts;
}

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const record = loginAttempts.get(key);
  if (!record || !record.lockedUntil) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const now = Date.now();
  if (now < record.lockedUntil) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((record.lockedUntil - now) / 1000),
    };
  }

  // Lock expired, reset
  loginAttempts.delete(key);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(key: string): {
  locked: boolean;
  remainingAttempts: number;
} {
  const existing = loginAttempts.get(key) ?? { failures: 0, lockedUntil: null };
  const failures = existing.failures + 1;

  if (failures >= MAX_FAILURES) {
    loginAttempts.set(key, {
      failures,
      lockedUntil: Date.now() + LOCK_DURATION_MS,
    });
    return { locked: true, remainingAttempts: 0 };
  }

  loginAttempts.set(key, { failures, lockedUntil: null });
  return { locked: false, remainingAttempts: MAX_FAILURES - failures };
}

export function resetLoginRateLimit(key: string): void {
  loginAttempts.delete(key);
}
