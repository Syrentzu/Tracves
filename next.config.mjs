/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  compress: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async redirects() {
    return [
      {
        source: "/kalkulator",
        destination: "/planner",
        permanent: true,
      },
      {
        source: "/kalkulator/:path*",
        destination: "/planner/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
