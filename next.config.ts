import path from "path";
import { fileURLToPath } from "url";
import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  images: {
    // Photos envoyées depuis l'atelier (servies par Payload)
    localPatterns: [{ pathname: "/api/media/file/**" }, { pathname: "/**" }],
    // Photos provisoires Unsplash (licence libre) en attendant celles de la créatrice
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  turbopack: { root: path.resolve(dirname) },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
