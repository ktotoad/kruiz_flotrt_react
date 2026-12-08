import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

/**
 * Сборка виджета круизов в public/widgets.
 * npm run build:cruises-widget
 */
export default defineConfig({
  publicDir: false,
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  esbuild: {
    jsx: "automatic",
    jsxDev: false,
  },
  plugins: [react()],
  resolve: {
    alias: [
      { find: "next/link", replacement: path.resolve(__dirname, "src/cruises-widget/next-stub.jsx") },
      { find: "next/navigation", replacement: path.resolve(__dirname, "src/cruises-widget/next-stub.jsx") },
      { find: "next/image", replacement: path.resolve(__dirname, "src/cruises-widget/next-stub.jsx") },
      { find: "next/headers", replacement: path.resolve(__dirname, "src/cruises-widget/next-stub.jsx") },
      { find: "server-only", replacement: path.resolve(__dirname, "src/cruises-widget/empty.js") },
      { find: "@/pages", replacement: path.resolve(__dirname, "src/fsd-pages") },
      { find: "@", replacement: path.resolve(__dirname, "src") },
    ],
  },
  build: {
    outDir: "public/widgets",
    emptyOutDir: false,
    cssCodeSplit: false,
    lib: {
      entry: path.resolve(__dirname, "src/cruises-widget/embed.jsx"),
      name: "CruisesWidget",
      formats: ["iife"],
      fileName: () => "cruises-widget.js",
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name || "";
          if (name.endsWith(".css")) return "cruises-widget.css";
          return "assets/[name]-[hash][extname]";
        },
      },
    },
  },
});
