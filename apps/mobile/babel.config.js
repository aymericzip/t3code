module.exports = function (api) {
  api.cache(true);
  const { intlayerExtractBabelPlugin } = require("@intlayer/babel");
  const { compilerOptions } = require("./scripts/intlayer-compiler.cjs");
  return {
    presets: [["babel-preset-expo", { unstable_transformImportMeta: true }]],
    overrides: compilerOptions.map((options) => {
      const files = new Set(options.filesList);
      return {
        test: (filename) => files.has(filename),
        plugins: [[intlayerExtractBabelPlugin, {
          ...options,
          onExtract: process.env.NODE_ENV === "production" ? undefined : options.onExtract,
        }]],
      };
    }),
  };
};
