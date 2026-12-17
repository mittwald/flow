import { defineConfig } from "vite";
import dts from "unplugin-dts/vite";
import { externalizeDeps } from "vite-plugin-externalize-deps";
import { libraryBuildChecks, publishedDtsOptions } from "../core/src/index.ts";

export default defineConfig({
  plugins: [externalizeDeps(), dts(publishedDtsOptions)],
  build: {
    minify: false,
    sourcemap: true,
    outDir: "dist",
    target: "esnext",
    lib: {
      entry: {
        index: "./src/index.ts",
        host: "./src/host.ts",
        html: "./src/html.ts",
        polyfill: "./src/polyfill.ts",
      },
      formats: ["es"],
    },
    rollupOptions: {
      checks: libraryBuildChecks,
      output: {
        format: "es",
        preserveModules: true,
        entryFileNames: "js/[name].mjs",
      },
    },
  },
});
