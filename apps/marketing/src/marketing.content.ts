import { t, type Dictionary } from "intlayer";
import { de } from "./i18n/de";
import { en } from "./i18n/en";
import { es } from "./i18n/es";
import { fr } from "./i18n/fr";
import { ja } from "./i18n/ja";
import { ko } from "./i18n/ko";
import { ptBR } from "./i18n/pt-BR";
import { ru } from "./i18n/ru";
import { zh } from "./i18n/zh";

export default { key: "marketing", content: { messages: t({
  en,
  es,
  "zh-Hans": zh,
  "pt-BR": ptBR,
  fr,
  de,
  ja,
  ko,
  ru,
}) } } satisfies Dictionary;
