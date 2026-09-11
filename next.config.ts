import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      // статика з public/img — next/image інакше віддає 400 (localPatterns
      // задано явно, тож дефолтний «дозволити все локальне» не діє)
      {
        pathname: '/img/**',
      },
    ],
  },
  // public/ (відео/великі картинки кейсів, ~900МБ) роздається статикою через CDN
  // і НЕ має потрапляти в бандл serverless-функцій (інакше перевищується ліміт 300МБ).
  outputFileTracingExcludes: {
    '*': ['public/**'],
  },
  outputFileTracingIncludes: {
    // шрифт для PDF-брифів читається з диска в рантаймі — трейсер його не
    // бачить (не імпорт); картинки-приклади чекбоксів (572 КБ) потрібні там
    // само, інакше PDF добиратиме їх по HTTP із самого сайту
    '/forms/submit': ['./src/assets/fonts/*.ttf', './public/img/checkboxes/**'],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
