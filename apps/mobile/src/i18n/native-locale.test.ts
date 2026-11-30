import { afterEach, expect, it } from "vite-plus/test";
import { m, messageWithValues, setActiveLocale } from "./messages";

afterEach(() => setActiveLocale("en"));

it("resolves queued labels and plural forms in the active language", () => {
  const message = messageWithValues("i18n:count_plural_one_count_active_agent_other_count_active", { count: 2 });
  expect(m(message)).toBe("2 active agents");
  setActiveLocale("fr");
  expect(m(message)).toBe("2 agents actifs");
});
