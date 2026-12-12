/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL of the Umami tracker script on the owner's server (analytics is off when it is empty). */
  readonly VITE_UMAMI_SRC?: string
  /** The Umami website id (analytics is off when it is empty). */
  readonly VITE_UMAMI_WEBSITE_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
