import type { IntlayerConfig } from "intlayer";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "./src/i18n/locales";

export default {
  internationalization: { defaultLocale: DEFAULT_LOCALE, locales: [...SUPPORTED_LOCALES] },
  content: { contentDir: ["locales"] },
  compiler: {
    enabled: true,
    transformPattern: "src/**/*.{ts,tsx}",
    saveComponents: false,
    output: ({ componentDirPath, fileName }) =>
      `/locales/${componentDirPath}/${fileName}.content.json`,
  },
  build: { checkTypes: false, traversePattern: ["src/**/*.{ts,tsx}", "!**/*.test.*", "!**/*.browser.ts", "!**/*.test-support.*", "!**/development/**", "!src/i18n/**"] },
} satisfies IntlayerConfig;
