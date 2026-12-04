import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/utils/rateLimiter";

const VIEWER_LIMIT = 20; // Maksimal 20 permintaan viewer per 2 menit
const WINDOW_MS = 2 * 60 * 1000; // Jendela waktu 2 menit (120.000 ms)

const RATE_LIMIT_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>429 — Terlalu Banyak Permintaan | tracves</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f9fafb;
      color: #1f1f23;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      padding: 24px;
    }
    .card {
      max-width: 520px;
      width: 100%;
      background: #ffffff;
      border: 1px solid #e4e4e7;
      border-radius: 20px;
      padding: 32px;
      box-shadow: 0 4px 16px rgba(31, 31, 35, 0.06);
    }
    .badge {
      display: inline-block;
      background: #fffbeb;
      color: #92400e;
      border: 1px solid #fde68a;
      border-radius: 9999px;
      padding: 6px 14px;
      font-size: 14px;
      font-weight: 700;
    }
    h1 {
      margin: 16px 0 8px;
      font-size: 24px;
      color: #1f1f23;
    }
    p {
      margin: 0 0 20px;
      font-size: 16px;
      line-height: 1.6;
      color: #3f3f46;
    }
    a {
      display: inline-block;
      background: #335c67;
      color: #ffffff;
      text-decoration: none;
      font-weight: 700;
      font-size: 16px;
      padding: 12px 20px;
      border-radius: 12px;
    }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">HTTP 429 · Batas Akses Tercapai (20 / 2 Menit)</span>
    <h1>Terlalu Banyak Permintaan</h1>
    <p>Batas akses sebesar 20 permintaan viewer per 2 menit telah tercapai. Silakan tunggu hingga jendela waktu 2 menit berakhir sebelum memuat ulang halaman tracves.</p>
    <a href="/home">Kembali ke Beranda</a>
  </main>
</body>
</html>`;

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

      return new NextResponse(RATE_LIMIT_HTML, {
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
