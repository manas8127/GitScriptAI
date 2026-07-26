/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {protocol: 'https', hostname: 'images.unsplash.com'},
      {protocol: 'https', hostname: 'plus.unsplash.com'},
    ],
    // Allow SVG files to be served via next/image (dangerouslyAllowSVG is safe
    // for local static assets we control)
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  experimental: {serverActions: {allowedOrigins: ['localhost:3000']}},
}
export default nextConfig
