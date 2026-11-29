import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Photos provisoires Unsplash (licence libre) en attendant celles de la créatrice
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default nextConfig;
