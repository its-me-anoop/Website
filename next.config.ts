import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Serve modern, far-smaller image formats. AVIF first (best ratio),
  // WebP as the widely-supported fallback before the original source.
  images: {
    formats: ["image/avif", "image/webp"],
    // Cache optimised variants for a year — sources are content-addressed
    // by path, so a long TTL is safe and saves repeat optimisation work.
    minimumCacheTTL: 31536000,
  },
  async rewrites() {
    return [{ source: "/duo", destination: "/duo/index.html" }];
  },
  async redirects() {
    return [
      // Artling shipped as "Little Artist"; the App Store still links the
      // old policy URL. A 308 (not a rendered 307) so search engines pass
      // the equity on and drop the legacy URL.
      {
        source: "/little-artist/privacy-policy",
        destination: "/projects/artling/privacy-policy",
        permanent: true,
      },
      // Cal.com booking was retired; old links and the QR code on earlier
      // printed audit reports still point at /book.
      {
        source: "/book",
        destination: "/#contact",
        permanent: true,
      },
      // Campaign alt slug from the Clear Path brief; canonical is /leaving-msw.
      {
        source: "/clear-path",
        destination: "/leaving-msw",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
