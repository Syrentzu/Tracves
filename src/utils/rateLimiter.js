/**
 * Sliding-window in-memory rate limiter dengan batas kapasitas memori (LRU/TTL)
 * untuk server-side Next.js Proxy serta guard aksi client-side (seperti ekspor PDF).
 */

const STORE_SYMBOL = Symbol.for("tracves.rateLimitStore.v1");
const MAX_TRACKED_ENTRIES = 5000;

function getStore() {
  if (!globalThis[STORE_SYMBOL]) {
    globalThis[STORE_SYMBOL] = new Map();
  }
  return globalThis[STORE_SYMBOL];
}

function pruneStore(store, now, windowMs) {
  const cutoff = now - windowMs;
  for (const [entryKey, entry] of store.entries()) {
    // Hapus timestamp di luar jendela waktu aktif
    const activeTimestamps = entry.timestamps.filter((ts) => ts > cutoff);
    if (activeTimestamps.length === 0 && now - entry.lastSeen > windowMs) {
      store.delete(entryKey);
    } else {
      entry.timestamps = activeTimestamps;
    }
  }

  // Batasi ukuran maksimum Map agar tidak terjadi kebocoran memori
  while (store.size >= MAX_TRACKED_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey === undefined) break;
    store.delete(oldestKey);
  }
}

/**
 * Ekstraksi alamat IP klien secara aman & tervalidasi dari NextRequest headers.
 */
export function getClientIp(request) {
  if (!request) return "unknown-client";
  const headers = request.headers;
  const candidates = [
    request.ip,
    headers?.get?.("cf-connecting-ip"),
    headers?.get?.("x-nf-client-connection-ip"),
    headers?.get?.("x-real-ip"),
    headers?.get?.("x-forwarded-for")?.split(",")[0],
  ];

  for (const raw of candidates) {
    if (!raw || typeof raw !== "string") continue;
    const cleaned = raw.trim().slice(0, 64);
    if (/^[0-9a-fA-F.:]+$/.test(cleaned)) {
      return cleaned;
    }
  }

  return "unknown-client";
}

/**
 * Memeriksa dan mencatat request berdasarkan sliding window.
 * @param {object} options
 * @param {string} options.key Identifier unik (misal: `page:<ip>`)
 * @param {number} options.limit Maksimal request dalam windowMs
 * @param {number} options.windowMs Durasi window dalam milidetik
 */
export function checkRateLimit({ key, limit = 80, windowMs = 60_000 }) {
  const now = Date.now();
  const store = getStore();

  if (store.size >= MAX_TRACKED_ENTRIES) {
    pruneStore(store, now, windowMs);
  }

  const cutoff = now - windowMs;
  const existing = store.get(key);
  const timestamps = existing
    ? existing.timestamps.filter((ts) => ts > cutoff)
    : [];

  if (timestamps.length >= limit) {
    const oldestActive = timestamps[0] || now;
    const retryAfterMs = Math.max(1000, oldestActive + windowMs - now);
    const resetEpochSec = Math.ceil((oldestActive + windowMs) / 1000);

    // Refresh urutan LRU
    store.delete(key);
    store.set(key, { timestamps, lastSeen: now });

    return {
      allowed: false,
      limit,
      remaining: 0,
      resetEpochSec,
      retryAfterSec: Math.ceil(retryAfterMs / 1000),
    };
  }

  timestamps.push(now);
  // Refresh urutan LRU
  store.delete(key);
  store.set(key, { timestamps, lastSeen: now });

  const oldestActive = timestamps[0] || now;
  const resetEpochSec = Math.ceil((oldestActive + windowMs) / 1000);

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - timestamps.length),
    resetEpochSec,
    retryAfterSec: 0,
  };
}
