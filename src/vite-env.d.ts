/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL of the Umami tracker script on the owner's server (analytics is off when it is empty). */
  readonly VITE_UMAMI_SRC?: string
  /** The Umami website id (analytics is off when it is empty). */
  readonly VITE_UMAMI_WEBSITE_ID?: string
  /** The site address of the instance (necessary for a production build; `src/utils/instance-settings.ts`). */
  readonly VITE_SITE_URL?: string
  /** The author name of the instance (optional: no author tag and no JSON-LD author when it is empty). */
  readonly VITE_SITE_AUTHOR_NAME?: string
  /** The author's web address (optional; used only with the author name). */
  readonly VITE_SITE_AUTHOR_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
