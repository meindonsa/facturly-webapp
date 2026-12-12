/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL de base de facturly-api, sans barre finale (ex. https://api.facturly.com) */
  readonly VITE_PROXY_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
