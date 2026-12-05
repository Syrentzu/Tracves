"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { Lock, ShieldAlert } from "lucide-react";

const RATE_LIMIT_STORAGE_KEY = "tracves_rate_limit_v101";
const MAX_ACTIONS_PER_WINDOW = 20;
const WINDOW_MS = 120 * 1000; // 2 menit (120 detik)
const LOCK_DURATION_MS = 120 * 1000; // Durasi lock 2 menit

const RateLimitContext = createContext(null);

function getInitialRateLimitState() {
  if (typeof window === "undefined") {
    return { actions: [], isLocked: false, lockExpiresAt: null };
  }
  try {
    const raw = window.localStorage.getItem(RATE_LIMIT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const now = Date.now();
        const isLocked = Boolean(parsed.lockExpiresAt && parsed.lockExpiresAt > now);
        const lockExpiresAt = isLocked ? parsed.lockExpiresAt : null;
        const validActions = Array.isArray(parsed.actions)
          ? parsed.actions.filter((t) => now - t < WINDOW_MS)
          : [];
        return { actions: validActions, isLocked, lockExpiresAt };
      }
    }
  } catch {
    // ignore
  }
  return { actions: [], isLocked: false, lockExpiresAt: null };
}

export function RateLimitProvider({ children }) {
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
      window.localStorage.setItem(
        RATE_LIMIT_STORAGE_KEY,
        JSON.stringify({ actions: nextActions, isLocked, lockExpiresAt })
      );
    } catch {
      // ignore
    }
  }, []);

  // Countdown timer effect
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
    const activeCount = state.actions.length;
    return Math.max(0, MAX_ACTIONS_PER_WINDOW - activeCount);
  }, [state.actions]);

  const value = useMemo(
    () => ({
      isLocked: state.isLocked,
      secondsRemaining,
      remainingQuota,
      maxActions: MAX_ACTIONS_PER_WINDOW,
      recordAction,
    }),
    [state.isLocked, secondsRemaining, remainingQuota, recordAction]
  );

  const formatTimerMMSS = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <RateLimitContext.Provider value={value}>
      {children}

      {state.isLocked && (
        <div
          aria-modal="true"
          role="dialog"
          aria-label="Akses Sementara Dikunci karena Rate Limit"
          onKeyDown={(e) => e.preventDefault()}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 select-none overflow-hidden pointer-events-auto"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#FAD2C8] bg-white p-6 sm:p-8 shadow-2xl text-center space-y-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF5F2] border border-[#FAD2C8] text-[#C24B31]">
              <ShieldAlert className="h-8 w-8 animate-pulse" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF5F2] px-3 py-1 text-xs font-bold text-[#C24B31] border border-[#FAD2C8]">
                <Lock className="h-3.5 w-3.5" />
                <span>Hard Lock Sistem Keamanan</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">
                Akses Sementara Dikunci (Rate Limit v1.0.1)
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
                Anda telah melakukan terlalu banyak aksi eksplisit dalam waktu singkat.
                Akses terkunci sementara untuk menjaga kestabilan sesi Planner Anda.
              </p>
            </div>

            <div className="rounded-2xl border border-[#B8DFDF] bg-[#E6F4F4] p-5 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0D7377]">
                Waktu Tunggu Tersisa
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#0D7377] tracking-wider">
                {formatTimerMMSS(secondsRemaining)}
              </div>
              <p className="text-xs text-[#475569]">
                Kunci akan terbuka otomatis dan progres Planner Anda aman tersimpan.
              </p>
            </div>

            <div className="text-xs text-slate-400 font-medium">
              tracves v1.0.1 — Strict Security Guard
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
