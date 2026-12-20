/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL de base de facturly-api, sans barre finale (ex. https://api.facturly.com) */
  readonly VITE_PROXY_URL: string
  /** Adresse publique du site pour le SEO (canonical, sitemap), sans barre finale. Par défaut https://facturly-webapp.vercel.app */
  readonly VITE_SITE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Adresse publique du site, injectée par vite.config.ts */
declare const __SITE_URL__: string
