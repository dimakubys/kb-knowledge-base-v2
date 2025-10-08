import { createSecureHeaders } from "next-secure-headers";

const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb"
    }
  },
  headers: async () => {
    const headers = createSecureHeaders({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'", "data:"],
          frameAncestors: ["'self'"]
        }
      },
      forceHTTPSRedirect: [true, { maxAge: 63072000, includeSubDomains: true }],
      referrerPolicy: "strict-origin-when-cross-origin",
      xssProtection: "block-rendering"
    });

    return [
      {
        source: "/(.*)",
        headers
      }
    ];
  }
};

export default nextConfig;
