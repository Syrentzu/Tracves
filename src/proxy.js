import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/utils/rateLimiter";

const VIEWER_LIMIT = 20; // Maksimal 20 permintaan per 2 menit
const WINDOW_MS = 2 * 60 * 1000; // Jendela waktu 2 menit (120.000 ms)

function getRateLimitHtml(retryAfterSeconds = 120) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>HTTP 429 — Akses Aplikasi Terkunci | tracves v1.0.2</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #020617;
      color: #f8fafc;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 16px;
      user-select: none;
    }
    .lock-card {
      max-width: 448px;
      width: 100%;
      background-color: rgba(15, 23, 42, 0.95);
      border: 1px solid #1e293b;
      border-radius: 24px;
      padding: 32px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);
      text-align: center;
    }
    .icon-wrapper {
      width: 80px;
      height: 80px;
      border-radius: 9999px;
      background-color: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: #fbbf24;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.75; transform: scale(0.98); }
    }
    .badge {
      display: inline-block;
      background-color: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: #fbbf24;
      border-radius: 9999px;
      padding: 4px 14px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.05em;
      margin-bottom: 12px;
    }
    h1 {
      margin: 0 0 10px;
      font-size: 24px;
      font-weight: 700;
      color: #ffffff;
    }
    p.desc {
      margin: 0 0 20px;
      font-size: 14px;
      line-height: 1.6;
      color: #cbd5e1;
    }
    .timer-panel {
      background-color: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 16px;
      padding: 16px;
      margin-top: 24px;
      text-align: center;
    }
    .timer-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #94a3b8;
      font-weight: 600;
    }
    .timer-digits {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 32px;
      font-weight: 700;
      color: #2dd4bf;
      margin-top: 4px;
      letter-spacing: 0.05em;
    }
    .timer-footer {
      font-size: 12px;
      color: #64748b;
      margin-top: 12px;
      line-height: 1.4;
    }
    .credit {
      font-size: 11px;
      color: #64748b;
      margin-top: 20px;
      font-weight: 500;
    }
  </style>
</head>
<body>
  <main class="lock-card">
    <div class="icon-wrapper">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
      </svg>
    </div>

    <span class="badge">HTTP 429 • SESI DIKUNCI SEMENTARA</span>
    <h1>Akses Aplikasi Terkunci</h1>
    <p class="desc">Batas 20 aksi dalam 2 menit telah tercapai. Demi menjaga kestabilan sistem Tracves, seluruh navigasi dan fitur dikunci sementara hingga waktu tunggu selesai.</p>

    <div class="timer-panel">
      <div class="timer-label">Kunci terbuka otomatis dalam:</div>
      <div id="countdown" class="timer-digits">--:--</div>
      <div class="timer-footer">Jangan menutup atau memuat ulang halaman; akses akan pulih otomatis saat waktu habis.</div>
    </div>

    <div class="credit">tracves v1.0.2 — Zero-Escape Hard Lock</div>
  </main>

  <script>
    (function() {
      var remaining = ${Math.max(1, retryAfterSeconds)};
      var unlockTimestamp = Date.now() + (remaining * 1000);
      try {
        var existing = localStorage.getItem("tracves_rate_limit_v102");
        if (existing) {
          var parsed = JSON.parse(existing);
          if (parsed && parsed.lockExpiresAt && parsed.lockExpiresAt > Date.now()) {
            unlockTimestamp = parsed.lockExpiresAt;
            remaining = Math.ceil((unlockTimestamp - Date.now()) / 1000);
          }
        } else {
          localStorage.setItem("tracves_rate_limit_v102", JSON.stringify({
            actions: [Date.now()],
            isLocked: true,
            lockExpiresAt: unlockTimestamp,
            unlockTimestamp: unlockTimestamp
          }));
        }
      } catch(e) {}

      var el = document.getElementById("countdown");
      function update() {
        var now = Date.now();
        var diff = Math.ceil((unlockTimestamp - now) / 1000);
        if (diff <= 0) {
          try {
            localStorage.removeItem("tracves_rate_limit_v102");
          } catch(e) {}
          el.textContent = "00:00";
          window.location.reload();
          return;
        }
        var m = Math.floor(diff / 60);
        var s = diff % 60;
        el.textContent = (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
      }
      update();
      setInterval(update, 1000);
    })();
  </script>
</body>
</html>`;
}

export function proxy(request) {
  try {
    const pathname = request?.nextUrl?.pathname || "/";
    const ip = getClientIp(request);

    const isApiRoute = pathname.startsWith("/api/");
    const isPrefetch =
      request?.headers?.get?.("next-router-prefetch") === "1" ||
      request?.headers?.get?.("purpose") === "prefetch";

    // Biarkan prefetch latar belakang Next.js Link lewat agar tidak menghabiskan kuota 20 viewer
    if (isPrefetch && !isApiRoute) {
      return NextResponse.next();
    }

    const result = checkRateLimit({
      key: `viewer:${ip}`,
      limit: VIEWER_LIMIT,
      windowMs: WINDOW_MS,
    });

    const rateHeaders = {
      "X-RateLimit-Limit": String(result.limit),
      "X-RateLimit-Remaining": String(result.remaining),
      "X-RateLimit-Reset": String(result.resetEpochSec),
    };

    if (!result.allowed) {
      const wantsJson =
        isApiRoute ||
        (request?.headers?.get?.("accept") || "").includes("application/json");

      if (wantsJson) {
        return NextResponse.json(
          {
            error:
              "Batas akses 20 permintaan per 2 menit tercapai. Silakan coba lagi dalam beberapa saat.",
            retryAfterSeconds: result.retryAfterSec,
          },
          {
            status: 429,
            headers: {
              ...rateHeaders,
              "Retry-After": String(result.retryAfterSec),
              "Cache-Control": "no-store",
            },
          }
        );
      }

      return new NextResponse(getRateLimitHtml(result.retryAfterSec), {
        status: 429,
        headers: {
          ...rateHeaders,
          "Content-Type": "text/html; charset=utf-8",
          "Retry-After": String(result.retryAfterSec),
          "Cache-Control": "no-store",
        },
      });
    }

    const response = NextResponse.next();
    response.headers.set("X-RateLimit-Limit", rateHeaders["X-RateLimit-Limit"]);
    response.headers.set(
      "X-RateLimit-Remaining",
      rateHeaders["X-RateLimit-Remaining"]
    );
    response.headers.set("X-RateLimit-Reset", rateHeaders["X-RateLimit-Reset"]);

    return response;
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|xml|txt)$).*)",
  ],
};
