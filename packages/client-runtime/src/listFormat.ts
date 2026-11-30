/** "A, B, and C" in `locale`. Hermes ships without Intl.ListFormat, so it joins with `resolve`. */
export function formatConjunctionList(items: ReadonlyArray<string>, locale: string): string {
  if (typeof Intl.ListFormat === "function") {
    return new Intl.ListFormat(locale, { type: "conjunction" }).format(items);
  }
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) {
    return `${items[0]!} and ${items[1]!}`;
  }
  let list = `${items.at(-2)!}, and ${items.at(-1)!}`;
  for (let index = items.length - 3; index >= 0; index -= 1) {
    list = `${items[index]!}, ${list}`;
  }
  return list;
}
