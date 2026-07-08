/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_UPLOADS_URL: string
  readonly VITE_APP_NAME?: string
  readonly VITE_BASE_URL?: string
  readonly VITE_USE_HASH_ROUTE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
