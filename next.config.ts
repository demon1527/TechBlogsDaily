import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Firebase Hosting on the Spark plan serves static files only.
  output: "export",
  trailingSlash: false,
};

export default nextConfig;
