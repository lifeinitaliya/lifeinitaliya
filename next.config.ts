import type { NextConfig } from "next";

// Site-wide HTTP -> HTTPS. Cloudflare passes the visitor's scheme to the Worker
// in X-Forwarded-Proto and CF-Visitor; either one being "http" triggers the
// redirect (`has` items are ANDed, so each header gets its own rule). Values are
// anchored so "https" can never match, which would loop. Rules only apply to the
// production host, so local `next dev`/`next start` over plain HTTP is
// unaffected. Path and query string are kept; the trailing-slash convention is
// handled by Next before these rules run.
type Redirect = Awaited<ReturnType<NonNullable<NextConfig["redirects"]>>>[number];
type RouteHas = NonNullable<Redirect["has"]>[number];

const productionHost: RouteHas = { type: "host", value: "(www\\.)?lifeinitaliya\\.com" };
const httpSchemes: RouteHas[] = [
  { type: "header", key: "x-forwarded-proto", value: "^http$" },
  { type: "header", key: "cf-visitor", value: '.*"scheme":"http".*' },
];
const httpsRedirects: Redirect[] = httpSchemes.map((scheme) => ({
  source: "/:path*",
  has: [productionHost, scheme],
  destination: "https://lifeinitaliya.com/:path*",
  statusCode: 301,
}));

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  async redirects() {
    return [
      // Must come first so plain-HTTP requests are upgraded before any other redirect.
      ...httpsRedirects,
      // Sections replaced the old category pages.
      { source: "/categories", destination: "/", permanent: true },
      { source: "/category/:slug", destination: "/:slug", permanent: true },
      // The short Galleria article was merged into the Milan guide, which covers it.
      {
        source: "/culture/galleria-vittorio-emanuele",
        destination: "/cities/milan-beyond-the-duomo",
        statusCode: 301,
      },
      // Italian food-section consolidation. These two pages were written for
      // foreign visitors and read oddly in Italian ("how to order breakfast",
      // "useful restaurant phrases"), and they split ranking signals with the
      // pages they overlapped. Their distinctive content was merged into the
      // targets below, so these URLs redirect rather than 404. The English
      // originals are unchanged; they simply no longer have an Italian
      // hreflang alternate.
      {
        source: "/it/cibo/colazione-italiana",
        destination: "/it/cibo/caffe-italiano",
        statusCode: 301,
      },
      {
        source: "/it/cibo/galateo-a-tavola",
        destination: "/it/cibo/tradizioni-della-cucina-italiana",
        statusCode: 301,
      },
    ];
  },
  experimental: {
    // English and Italian use separate root layouts, so unmatched URLs need
    // an app-wide 404 (app/global-not-found.tsx).
    globalNotFound: true,
    // Server Actions keep Next's default 1 MB request limit: the contact form
    // (the only live form) sends at most a few kilobytes.
  },
};

export default nextConfig;
