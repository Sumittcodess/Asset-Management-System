import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,

  redirects: async () => {
    return [
      {
        source: "/",
        destination: "/signin",
        permanent: true,
      },
    ];
  },

  // ✅ ADD THIS
  async rewrites() {
    return [
      {
        source: "/attendance/:path*",
        destination: "http://192.168.0.204:3000/attendance/:path*", // 👉 your backend URL
      },
    ];
  },
};

export default nextConfig;