import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, "src/index.ts"),
      name: "KudaruWidget",
      formats: ["iife"],
      fileName: () => "kudaru-widget.js",
    },
    outDir: path.resolve(__dirname, "../../kazan-travel-next/public/widget/v1"),
    emptyOutDir: false,
    minify: "esbuild",
    target: "es2019",
    sourcemap: false,
    cssCodeSplit: false,
  },
});
