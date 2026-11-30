import { RouterProvider } from "@tanstack/react-router";
import { useEffect } from "react";
import { IntlayerProvider, useLocale } from "react-intlayer";

import { ElectronBrowserHost } from "./browser/ElectronBrowserHost";
import { QuitHoldOverlay } from "./components/QuitHoldOverlay";
import { AppAtomRegistryProvider } from "./rpc/atomRegistry";
import type { AppRouter } from "./router";

function DocumentLanguage() {
  const { locale } = useLocale();
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- <html lang> sits outside React.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}

// Keep webviews outside the router but inside its atom registry so route changes preserve them.
export function AppRoot({ router }: { readonly router: AppRouter }) {
  return (
    <IntlayerProvider>
      <DocumentLanguage />
      <AppAtomRegistryProvider>
        <RouterProvider router={router} />
        <ElectronBrowserHost />
        <QuitHoldOverlay />
      </AppAtomRegistryProvider>
    </IntlayerProvider>
  );
}
