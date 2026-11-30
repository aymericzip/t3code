import { resolveLocaleSelection } from "@t3tools/client-runtime/locales";
import { useAtomValue } from "@effect/atom-react";
import { AsyncResult } from "effect/reactivity";
import { getLocales } from "expo-localization";
import { IntlayerProvider } from "react-native-intlayer";
import { createContext, use, useLayoutEffect, type ReactNode } from "react";

import { mobilePreferencesAtom } from "../state/preferences";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "./locales";
import { setActiveLocale } from "./messages";

const FormattingLocaleContext = createContext<string>(DEFAULT_LOCALE);

export function useFormattingLocale(): string {
  return use(FormattingLocaleContext);
}

export function useLanguagePreference(): string {
  const preferences = useAtomValue(mobilePreferencesAtom);
  return AsyncResult.isSuccess(preferences)
    ? (preferences.value.language ?? DEFAULT_LOCALE)
    : DEFAULT_LOCALE;
}

/** Translates the app into the saved language; "system" follows the device. Mounted once in App. */
export function I18nProvider(props: { readonly children: ReactNode }) {
  const { catalogLocale, formattingLocale } = resolveLocaleSelection(
    useLanguagePreference(),
    getLocales().map(({ languageTag }) => languageTag),
    SUPPORTED_LOCALES,
    DEFAULT_LOCALE,
  );
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- native alerts and widgets resolve copy outside the React tree
  useLayoutEffect(() => setActiveLocale(catalogLocale), [catalogLocale]);
  return (
    <IntlayerProvider locale={catalogLocale}>
      <FormattingLocaleContext value={formattingLocale}>{props.children}</FormattingLocaleContext>
    </IntlayerProvider>
  );
}
