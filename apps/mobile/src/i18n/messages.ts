// intlayer-ignore-file
import { getIntlayer } from "intlayer";
import { IntlMessageFormat, type FormatXMLElementFn, type PrimitiveType } from "intl-messageformat";
import { useCallback, type ReactNode } from "react";
import { useLocale } from "react-native-intlayer";

import { DEFAULT_LOCALE } from "./locales";

type Variables = Readonly<Record<string, PrimitiveType>>;
export type MessageResolver = (message: string, values?: Variables) => string;

let activeLocale: string = DEFAULT_LOCALE;
export function setActiveLocale(locale: string) {
  activeLocale = locale;
}

export function useMessageLocale(): string {
  return useLocale().locale ?? DEFAULT_LOCALE;
}

// Pending notifications and menu models carry string labels across a language switch.
export function messageWithValues(id: string, values: Variables): string {
  return id + "\u0000" + JSON.stringify(values);
}

const catalogs = new Map<string, Readonly<Record<string, string>>>();
function messageFormat(locale: string, id: string) {
  let catalog = catalogs.get(locale);
  if (!catalog) {
    catalog = getIntlayer("mobile-messages", locale) as Readonly<Record<string, string>>;
    catalogs.set(locale, catalog);
  }
  return catalog[id];
}

const formats = new Map<string, IntlMessageFormat>();
function formatter(locale: string, template: string) {
  const key = locale + "\u0000" + template;
  let format = formats.get(key);
  if (!format) {
    format = new IntlMessageFormat(template, locale);
    formats.set(key, format);
  }
  return format;
}

function resolve(locale: string, message: string, values?: Variables): string {
  if (!message.startsWith("i18n:")) return message;
  const separator = message.indexOf("\u0000");
  const key = message.slice(5, separator === -1 ? undefined : separator);
  const template = messageFormat(locale, key);
  if (template === undefined) return message;
  if (separator !== -1) values = JSON.parse(message.slice(separator + 1)) as Variables;
  if (!values) return template;
  return String(formatter(locale, template).format(values));
}

export const m: MessageResolver = (message, values) => resolve(activeLocale, message, values);
export const keepMarked: MessageResolver = (message) => message;

export function useMessages(): MessageResolver {
  const locale = useMessageLocale();
  return useCallback((message, values) => resolve(locale, message, values), [locale]);
}

export function LocalizedMessage({ id, values }: {
  readonly id: string;
  readonly values?: Record<string, ReactNode | FormatXMLElementFn<ReactNode>>;
}): ReactNode {
  const locale = useMessageLocale();
  const template = messageFormat(locale, id);
  if (!values || !template) return template;
  return formatter(locale, template).format<ReactNode>(values);
}
