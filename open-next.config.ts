import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every page is prerendered at build time and nothing revalidates, so the
// read-only static-assets cache is enough: no R2 bucket or KV namespace needed.
export default {
  ...defineCloudflareConfig({
    incrementalCache: staticAssetsIncrementalCache,
    enableCacheInterception: true,
  }),
  // `npm run build` is the OpenNext build (Cloudflare Workers Builds runs it,
  // then `wrangler deploy`, which needs `.open-next/`). OpenNext shells out to
  // the package manager's `build` script by default, which would recurse into
  // itself, so point it at the plain Next build instead.
  buildCommand: "npm run build:next",
};
