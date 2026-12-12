import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

// This app lives inside the older site's repo; keep Next.js from picking up the parent's config.
const root = path.dirname(fileURLToPath(import.meta.url))

const staticExport = process.env.STATIC_EXPORT === '1'

const nextConfig: NextConfig = {
  // STATIC_EXPORT=1 builds the public site as plain HTML files (see scripts/build-site.mjs).
  ...(staticExport
    ? {
        output: 'export' as const,
        trailingSlash: true,
        distDir: 'site-build',
        // Types are checked by the CMS build; this build leaves out the admin routes.
        typescript: { ignoreBuildErrors: true },
      }
    : {}),
  turbopack: { root },
  agentRules: false,
  outputFileTracingRoot: root,
  images: {
    unoptimized: staticExport,
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  // Packages with Cloudflare Workers (workerd) specific code
  // Read more: https://opennext.js.org/cloudflare/howtos/workerd
  serverExternalPackages: ['jose', 'pg-cloudflare'],

  // Your Next.js config here
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
