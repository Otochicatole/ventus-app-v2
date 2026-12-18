import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: ["@mui/material", "@mui/x-date-pickers", "lucide-react", "recharts"],
  },
};

export default nextConfig;
