import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

/** Pages publiques à référencer (les écrans de l'app sous /app sont exclus) */
const PUBLIC_PAGES = ['/', '/conditions', '/confidentialite']

/** SEO : URL du site dans index.html (%SITE_URL%), robots.txt et sitemap.xml générés au build */
function seo(siteUrl: string): Plugin {
  return {
    name: 'facturly-seo',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /app\nDisallow: /reset-password\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      })
      const urls = PUBLIC_PAGES.map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Adresse publique du site, sans barre finale (à définir sur Vercel avec le nom de domaine définitif)
  const siteUrl = (loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL || 'https://facturly-webapp.vercel.app').replace(/\/+$/, '')
  return {
    plugins: [vue(), tailwindcss(), seo(siteUrl)],
    define: { __SITE_URL__: JSON.stringify(siteUrl) },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
