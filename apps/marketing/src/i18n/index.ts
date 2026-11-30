import { getDictionary } from "intlayer";
import marketing from "../marketing.content";
import type { Messages } from "./en";
import type { Locale } from "./locales";

export const messagesFor = (locale: Locale): Messages => getDictionary(marketing, locale).messages;
