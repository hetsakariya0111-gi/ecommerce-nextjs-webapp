import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mongoose ships native-ish internals; keep it external to the server bundle.
  serverExternalPackages: ["mongoose"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "coresg-normal.trae.ai" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
};

export default nextConfig;
