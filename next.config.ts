import type { NextConfig } from "next";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const withPWA = require("next-pwa")({
  dest: "public",          // output sw.js & workbox files to /public
  register: false,         // we call registerSW manually with { immediate: true }
  skipWaiting: true,       // activate new SW immediately (the SW side of immediate:true)
  disable: process.env.NODE_ENV === "development", // no SW in dev
  reloadOnOnline: true,
  buildExcludes: [/middleware-manifest\.json$/], // avoid manifest conflicts
});

const nextConfig: NextConfig = {
  output: "standalone",
};

export default withPWA(nextConfig);
