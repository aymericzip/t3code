import { useMessages } from "../../i18n/messages";
import { SettingsLegalDocumentRouteScreen } from "./components/SettingsLegalDocumentRouteScreen";
import { LEGAL_URL } from "./lib/legal-document-url";

export function SettingsLegalRouteScreen() {
  const translate = useMessages();
  return (
    <SettingsLegalDocumentRouteScreen
      documentName={translate("i18n:legal_2")}
      documentUrl={LEGAL_URL}
    />
  );
}
