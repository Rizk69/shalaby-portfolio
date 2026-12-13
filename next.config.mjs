/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pages live under app/[lang]: English is served at "/" (rendered as
  // /en), Arabic at "/ar". /en itself redirects to "/" so each page has one URL.
  // Any other path is English too, so an unknown one gets the site's own 404
  // (app/[lang]/[...rest]) instead of Next's plain one. These run after
  // files and static routes (sitemap, icons, _next) have been matched.
  async rewrites() {
    return [
      { source: "/", destination: "/en" },
      { source: "/:path((?!(?:ar|en)(?:/|$)).+)", destination: "/en/:path" },
    ];
  },
  async redirects() {
    return [
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
