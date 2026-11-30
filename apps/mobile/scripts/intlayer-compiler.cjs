const path = require("node:path");
const { extractContent, getExtractPluginOptions } = require("@intlayer/babel");
const { getConfiguration } = require("@intlayer/config/node");
const { ATTRIBUTES_TO_EXTRACT } = require("@intlayer/config/extract");

const baseDir = path.resolve(__dirname, "..");
const config = getConfiguration({ baseDir });
const options = getExtractPluginOptions(config);

// These text props play the same role on native as aria-label and title on the web.
for (const prop of [
  "accessibilityHint", "accessibilityLabel", "actionLabel", "clearAccessibilityLabel",
  "closeAccessibilityLabel", "description", "detail", "footer", "menuTitle", "message",
  "newThreadTitle", "subtitle",
]) {
  if (!ATTRIBUTES_TO_EXTRACT.includes(prop)) ATTRIBUTES_TO_EXTRACT.push(prop);
}

// Metro's platform siblings export the same component name. Give each its own dictionary.
const groups = Object.groupBy(options.filesList, (file) => {
  if (file.endsWith(".ios.tsx") || file.endsWith(".ios.ts")) return "ios";
  if (file.endsWith(".android.tsx") || file.endsWith(".android.ts")) return "android";
  return file.endsWith(".ts") ? "logic" : "ui";
});

const compilerOptions = Object.entries(groups).map(([group, filesList]) => ({
  ...options, filesList, packageName: "react-intlayer",
  configuration: { ...config, compiler: { ...config.compiler, dictionaryKeyPrefix: group + "-" } },
}));

module.exports = { compilerOptions };

if (require.main === module) {
  (async () => {
    for (const { configuration, filesList } of compilerOptions) {
      for (const file of filesList) {
        await extractContent(file, "react-intlayer", { configuration, declarationOnly: true });
      }
    }
  })().catch((error) => { console.error(error); process.exitCode = 1; });
}
