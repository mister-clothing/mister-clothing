import type { NextConfig } from "next";

// React's development build needs eval() for debugging features. Production never uses it,
// so 'unsafe-eval' is only allowed when running `next dev`.
const scriptSrc = process.env.NODE_ENV === "development"
  ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
  : "script-src 'self' 'unsafe-inline'";

// Local AWS backends: in development, browser photo uploads go to Floci (docs/floci-local-backend.md)
// or AWS Emulator (docs/docker-local-backend.md) instead of S3.
const uploadSrc = process.env.NODE_ENV === "development"
  ? "https://*.amazonaws.com http://127.0.0.1:4566 https://127.0.0.1:9297"
  : "https://*.amazonaws.com";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  experimental: { typedEnv: true },
  async headers() {
    return [{
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
        ,{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }
        ,{ key: "Content-Security-Policy", value: `default-src 'self'; img-src 'self' data: blob: https://*.amazonaws.com; style-src 'self' 'unsafe-inline'; ${scriptSrc}; connect-src 'self' ${uploadSrc}; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` }
      ]
    }];
  }
};

export default nextConfig;
