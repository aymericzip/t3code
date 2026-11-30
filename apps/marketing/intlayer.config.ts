import type { IntlayerConfig } from "intlayer";
import { DEFAULT_LOCALE, LOCALES } from "./src/i18n/locales";

export default {
  internationalization: { defaultLocale: DEFAULT_LOCALE, locales: LOCALES.map(({code}) => code) },
  routing: { enableProxy: false },
  compiler: { enabled: true, saveComponents: false },
  build: { traversePattern: ["src/**/*.astro", "!src/pages/95/**"] },
  content: { contentDir: ["src"], excludedPath: ["**/*.test.*", "**/i18n/**"] },
} satisfies IntlayerConfig;
