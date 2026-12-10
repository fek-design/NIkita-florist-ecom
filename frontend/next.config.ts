import type { NextConfig } from "next";

// Security headers (change fix/security-headers, Felix 8 Dec: "light CSP").
// A Content Security Policy without nonces: nonces would force every page to
// render per request, which rules out the static and partly prerendered
// pages this site uses (Next's CSP guide). So inline scripts stay allowed
// (Next needs them) and React's escaping remains the main guard against XSS;
// the policy is the second net. It still keeps every script, style, font,
// image and request to the shop's own address, bans plugins and <base>
// tricks, and stops other sites from framing the shop or the back office.
// "frame-ancestors 'self'" rather than 'none': the back office prints a slip
// through a hidden iframe on its own address (print-button.tsx).
const isDev = process.env.NODE_ENV === "development";
// Served over https: on Vercel. A production build started locally
// (`next start`) is plain http, and Safari applies upgrade-insecure-requests
// even to localhost, so every script and font failed there (found running
// the e2e suite in WebKit, hardening 10 Dec).
const https = !!process.env.VERCEL;
// Vercel's preview toolbar loads from vercel.live; production never does.
const isPreview = process.env.VERCEL_ENV === "preview";
const vercelLive = isPreview ? " https://vercel.live" : "";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${vercelLive}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data:${vercelLive}`,
  "font-src 'self'",
  `connect-src 'self'${vercelLive}`,
  `frame-src 'self'${vercelLive}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  // Development runs on plain http, also from a phone on the home network.
  ...(https ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Older browsers that do not read frame-ancestors.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see only the shop's address, never the page or an order link.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Nothing on the site uses these; photo upload opens the phone's own camera
  // app through the file field, which needs no permission here.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  ...(!https
    ? []
    : [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains",
        },
      ]),
];

// Crawlers that read the HTML without running JavaScript get the metadata
// (title, description) in <head> instead of streamed into the body. Next's
// own default list (shared/lib/router/utils/html-bots, Next 16), plus the AI
// crawlers that answer questions about shops (GEO, hardening 10 Dec):
// measured before, GPTBot, ClaudeBot and PerplexityBot got no description in
// <head> on the occasion pages. Setting this replaces the default, so the
// default is repeated here.
const htmlLimitedBots = new RegExp(
  [
    "[\\w-]+-Google|Google-[\\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider",
    "yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver",
    "Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot",
    "LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight",
    "GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-User|Claude-SearchBot",
    "anthropic-ai|PerplexityBot|Perplexity-User|CCBot|Amazonbot|meta-externalagent",
    "MistralAI-User|DuckAssistBot",
  ].join("|"),
  "i",
);

const nextConfig: NextConfig = {
  htmlLimitedBots,
  cacheComponents: true,
  // Development only: lets a phone on the same home network open the dev
  // server by the computer's address (usability tests, roadmap week 5).
  // Next blocks other hosts by default; production ignores this setting.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  partialPrefetching: true,
  images: {
    // Only these local paths may go through the image optimiser, without
    // query strings (Next's advice), so it cannot be used for other URLs.
    // /api/photos/ is her uploaded photos, reached through the rewrite (DD-45).
    localPatterns: [
      { pathname: "/api/photos/**", search: "" },
      { pathname: "/stand-ins/**", search: "" },
      { pathname: "/photos/**", search: "" },
      { pathname: "/brand/**", search: "" },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async rewrites() {
    // Browser calls to /api/* go to the backend, so the browser only ever
    // talks to the frontend's own address. Without BACKEND_URL (as in CI
    // builds) there is nothing to rewrite to; the server refuses to start
    // without it anyway.
    const backend = process.env.BACKEND_URL?.replace(/\/$/, "");
    return backend
      ? [{ source: "/api/:path*", destination: `${backend}/:path*` }]
      : [];
  },
};

export default nextConfig;
