/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Clean category URLs (/chairs-desks, /chairs-desks/...) rewrite to the live storefront routes.
  rewrites: async () => [
    { source: '/chairs-desks', destination: '/category/chairs-desks' },
    { source: '/chairs-desks/:path+', destination: '/category/chairs-desks/:path+' },
    { source: '/security-cameras', destination: '/category/security-cameras' },
    { source: '/security-cameras/:path+', destination: '/category/security-cameras/:path+' },
    { source: '/smart-home', destination: '/category/smart-home' },
    { source: '/smart-home/:path+', destination: '/category/smart-home/:path+' },
    { source: '/desk-tech', destination: '/category/desk-tech' },
    { source: '/desk-tech/:path+', destination: '/category/desk-tech/:path+' },
    { source: '/car-tech', destination: '/category/car-tech' },
    { source: '/car-tech/:path+', destination: '/category/car-tech/:path+' },
    { source: '/kitchen', destination: '/category/kitchen' },
    { source: '/kitchen/:path+', destination: '/category/kitchen/:path+' },
  ],
}

export default nextConfig