import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,
  redirects: async () => {
    return [
      {
        source: '/',
        destination: '/signin',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
