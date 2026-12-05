"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from "react";
import { Lock } from "lucide-react";

const RATE_LIMIT_STORAGE_KEY = "tracves_rate_limit_v110";
const LEGACY_STORAGE_KEYS = [
  "tracves_rate_limit_v102",
  "tracves_rate_limit_v101",
  "tracves_rate_limit_state_v055",
];
const MAX_ACTIONS_PER_WINDOW = 20;
const WINDOW_MS = 120 * 1000; // 2 menit (120 detik)
const LOCK_DURATION_MS = 120 * 1000; // Durasi lock 2 menit

const RateLimitContext = createContext(null);
const emptySubscribe = () => () => {};
const DEFAULT_RATE_LIMIT_STATE = {
  actions: [],
  isLocked: false,
  lockExpiresAt: null,
};

function getInitialRateLimitState() {
  if (typeof window === "undefined") {
    return DEFAULT_RATE_LIMIT_STATE;
  }
  try {
    let raw = window.localStorage.getItem(RATE_LIMIT_STORAGE_KEY);
    if (!raw) {
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const found = window.localStorage.getItem(legacyKey);
        if (found) {
          raw = found;
          break;
        }
      }
    }
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const now = Date.now();
        const expires = parsed.lockExpiresAt || parsed.unlockTimestamp;
        const isLocked = Boolean(expires && expires > now);
        const lockExpiresAt = isLocked ? expires : null;
        const validActions = Array.isArray(parsed.actions)
          ? parsed.actions.filter((t) => now - t < WINDOW_MS)
          : [];
        return { actions: validActions, isLocked, lockExpiresAt };
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_RATE_LIMIT_STATE;
}

export function RateLimitProvider({ children }) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [state, setState] = useState(getInitialRateLimitState);
  const [secondsRemaining, setSecondsRemaining] = useState(() => {
    if (state.isLocked && state.lockExpiresAt) {
      return Math.max(0, Math.ceil((state.lockExpiresAt - Date.now()) / 1000));
    }
    return 0;
  });

  const saveState = useCallback((nextActions, isLocked, lockExpiresAt) => {
    if (typeof window === "undefined") return;
    try {
      if (!isLocked) {
        window.localStorage.removeItem(RATE_LIMIT_STORAGE_KEY);
      }
      window.localStorage.setItem(
        RATE_LIMIT_STORAGE_KEY,
        JSON.stringify({
          actions: nextActions,
          isLocked,
          lockExpiresAt,
          unlockTimestamp: lockExpiresAt,
        })
      );
    } catch {
      // ignore
    }
  }, []);

  // Countdown timer effect & auto-unlock
  useEffect(() => {
    if (!state.isLocked || !state.lockExpiresAt) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const diff = state.lockExpiresAt - now;
      if (diff <= 0) {
        setState((prev) => {
          const next = { ...prev, isLocked: false, lockExpiresAt: null };
          saveState(next.actions, false, null);
          return next;
        });
        setSecondsRemaining(0);
        clearInterval(interval);
      } else {
        setSecondsRemaining(Math.ceil(diff / 1000));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [state.isLocked, state.lockExpiresAt, saveState]);

  const recordAction = useCallback(() => {
    const now = Date.now();
    if (state.isLocked) return false;

    const recentActions = state.actions.filter((t) => now - t < WINDOW_MS);
    const nextActions = [...recentActions, now];

    if (nextActions.length > MAX_ACTIONS_PER_WINDOW) {
      const expires = now + LOCK_DURATION_MS;
      setState({
        actions: nextActions,
        isLocked: true,
        lockExpiresAt: expires,
      });
      setSecondsRemaining(Math.ceil(LOCK_DURATION_MS / 1000));
      saveState(nextActions, true, expires);
      return false;
    }

    setState((prev) => ({
      ...prev,
      actions: nextActions,
    }));
    saveState(nextActions, false, null);
    return true;
  }, [state.isLocked, state.actions, saveState]);

  const remainingQuota = useMemo(() => {
    if (!isHydrated) return MAX_ACTIONS_PER_WINDOW;
    const activeCount = state.actions.length;
    return Math.max(0, MAX_ACTIONS_PER_WINDOW - activeCount);
  }, [isHydrated, state.actions]);

  const effectiveLocked = isHydrated ? state.isLocked : false;
  const effectiveSeconds = isHydrated ? secondsRemaining : 0;

  const value = useMemo(
    () => ({
      isLocked: effectiveLocked,
      secondsRemaining: effectiveSeconds,
      remainingQuota,
      maxActions: MAX_ACTIONS_PER_WINDOW,
      recordAction,
    }),
    [effectiveLocked, effectiveSeconds, remainingQuota, recordAction]
  );

  const formatTimerMMSS = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <RateLimitContext.Provider value={value}>
      {children}

      {/* FULL-SCREEN ZERO-ESCAPE HARD LOCK SCREEN */}
      {effectiveLocked && (
        <div
          aria-modal="true"
          role="dialog"
          aria-label="Akses Aplikasi Terkunci"
          onKeyDown={(e) => e.preventDefault()}
          className="fixed inset-0 z-[9999] min-h-screen w-full flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md select-none overflow-hidden pointer-events-auto"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/95 p-6 sm:p-8 shadow-2xl text-center space-y-4 animate-in fade-in zoom-in duration-200">
            {/* Ikon Gembok Utama dengan Animasi Pulse Halus */}
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 p-5 mx-auto mb-5 shadow-inner">
              <Lock className="w-12 h-12 animate-pulse" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3.5 py-1 text-xs font-bold text-amber-400">
                <span>HTTP 429 • SESI DIKUNCI SEMENTARA</span>
              </div>
              <h2 className="text-2xl font-bold text-white text-center">
                Akses Aplikasi Terkunci
              </h2>
              <p className="text-sm text-slate-300 text-center leading-relaxed">
                Batas 20 aksi dalam 2 menit telah tercapai. Demi menjaga kestabilan sistem Tracves, seluruh navigasi dan fitur dikunci sementara hingga waktu tunggu selesai.
              </p>
            </div>

            {/* Kotak Countdown Timer Real-Time (Pengganti Tombol Kembali ke Beranda) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mt-6 text-center space-y-1">
              <div className="text-xs uppercase tracking-wider text-slate-400 font-medium">
                Kunci terbuka otomatis dalam:
              </div>
              <div className="text-3xl font-mono font-bold text-teal-400 mt-1 tabular-nums tracking-wider">
                {formatTimerMMSS(secondsRemaining)}
              </div>
              <p className="text-xs text-slate-500 mt-3">
                Jangan menutup atau memuat ulang halaman; akses akan pulih otomatis saat waktu habis.
              </p>
            </div>

            <div className="text-xs text-slate-500 font-medium pt-2">
              tracves v1.1.0 — Zero-Escape Hard Lock
            </div>
          </div>
        </div>
      )}
    </RateLimitContext.Provider>
  );
}

export function useRateLimit() {
  const ctx = useContext(RateLimitContext);
  if (!ctx) {
    throw new Error("useRateLimit harus dipanggil di dalam RateLimitProvider.");
  }
  return ctx;
}
