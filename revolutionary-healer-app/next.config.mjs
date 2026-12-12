
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // My Revolution pages (myrev/) are read from disk by app/myrev/[[...path]]/route.ts, so ship them with that route only.
    outputFileTracingIncludes: { "/myrev/[[...path]]": ["./myrev/**/*"] },
  },
};

export default nextConfig;
