/** @type {import('next').NextConfig} */

// @imgly/background-removal bundles onnxruntime helper files that Next's minifier cannot parse.
// They are never used at runtime (the library loads its own copies from its CDN), so drop them from the build.
class DropOrtAssets {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap('DropOrtAssets', (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: 'DropOrtAssets', stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE },
        (assets) => {
          for (const name of Object.keys(assets)) {
            if (/(^|\/)ort[\w.-]*\.(mjs|wasm)$/.test(name)) compilation.deleteAsset(name);
          }
        }
      );
    });
  }
}

module.exports = {
  reactStrictMode: true,
  webpack(config, { isServer }) {
    config.resolve.alias = { ...config.resolve.alias, sharp$: false, 'onnxruntime-node$': false };
    config.plugins.push(new DropOrtAssets());
    // The cleanup library only ever runs in the browser, so keep it out of the server bundles.
    if (isServer) config.externals = [...(Array.isArray(config.externals) ? config.externals : [config.externals].filter(Boolean)), '@imgly/background-removal'];
    return config;
  },
};
