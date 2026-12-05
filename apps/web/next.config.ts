import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  transpilePackages: ["@nohl-dojo/shared"],
  // Monorepo: include workspace root files in serverless traces on Vercel
  outputFileTracingRoot: path.join(__dirname, "../.."),
};

export default nextConfig;
