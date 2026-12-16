import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
const convex = (process.env.NEXT_PUBLIC_CONVEX_URL ?? "").trim().replace(/\/+$/, "");
const https = (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://");

/**
 * 'unsafe-inline' for scripts has to stay: pages are prerendered (Cache Components), and Next writes
 * inline scripts into them that can carry no per-request nonce
 * (node_modules/next/dist/docs/app/guides/content-security-policy.md). So this policy does not stop an
 * injected inline script; it blocks scripts, connections, frames and forms of any other site.
 * A tag added in Google Tag Manager that loads from another domain needs that domain here.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://connect.facebook.net`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${convex} https://*.googletagmanager.com https://*.google-analytics.com https://www.facebook.com`,
  `media-src 'self' blob: ${convex}`,
  "font-src 'self' data:",
  `connect-src 'self' ${convex} ${convex.replace(/^http/, "ws")}${dev ? " ws:" : ""} https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://www.facebook.com https://connect.facebook.net`,
  "worker-src 'self' blob:",
  "frame-src 'self' https://www.googletagmanager.com https://www.facebook.com",
  "form-action 'self' https://www.facebook.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(https ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

/**
 * Crawlers that get blocking metadata (title, canonical, hreflang in <head>) instead of metadata
 * streamed into <body>. Next's default list (next/dist/shared/lib/router/utils/html-bots.js,
 * 16.5.0) plus Googlebot: listing pages read `?page=N` for their canonical, which makes
 * their metadata request-time; Googlebot must still see it in <head> of the raw HTML.
 */
const htmlLimitedBots =
  /Googlebot|[\w-]-Google|Google-[\w-]|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/i;

const nextConfig: NextConfig = {
  cacheComponents: true,
  htmlLimitedBots,
  partialPrefetching: true,
  poweredByHeader: false,
  devIndicators: false,
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80, 90],
    deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920, 2560],
    remotePatterns: [
      // Photos uploaded to this shop's own Convex storage, no other deployment.
      ...(convex ? [new URL(`${convex}/api/storage/**`)] : []),
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: noindex },
      { source: "/api/:path*", headers: noindex },
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
    ];
  },
};

export default nextConfig;
