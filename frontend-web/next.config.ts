import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Transpile Three.js and Drei for maximum compatibility with older mobile WebViews
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],
  // Optimize production bundling for low-power mobile CPU & low RAM
  reactStrictMode: true,
  poweredByHeader: false,
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
};

export default nextConfig;
