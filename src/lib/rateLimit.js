import net from 'net';

const store = new Map();
let lastPrune = Date.now();

function pruneExpired(now) {
  if (now - lastPrune < 60_000) return;
  lastPrune = now;
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
}

export function checkRateLimit(key, limit = 30, windowMs = 60_000) {
  const now = Date.now();
  pruneExpired(now);

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    const entry = { count: 1, resetAt: now + windowMs };
    store.set(key, entry);
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSec: 0 };
  }

  if (existing.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true, remaining: Math.max(0, limit - existing.count), retryAfterSec: 0 };
}

function normalizeCandidateIp(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let ip = raw.trim();
  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7);
  }
  return net.isIP(ip) ? ip : '';
}

export function getTrustedClientIp(req) {
  const vercelIp = normalizeCandidateIp(req.headers['x-vercel-forwarded-for']?.split(',')[0]);
  if (vercelIp) return vercelIp;

  const realIp = normalizeCandidateIp(req.headers['x-real-ip']);
  if (realIp) return realIp;

  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    const parts = xff.split(',').map((s) => normalizeCandidateIp(s)).filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1];
    }
  }

  const sockIp = normalizeCandidateIp(req.socket?.remoteAddress);
  return sockIp || '127.0.0.1';
}
