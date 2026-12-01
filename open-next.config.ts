import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// THE 40 — OpenNext Cloudflare config. Defaults are fine for launch:
// all content pages prerender statically; /search renders on demand.
// Later optimizations (if needed): R2/KV incremental cache, custom image
// loader. See CLOUDFLARE.md.
export default defineCloudflareConfig({});
