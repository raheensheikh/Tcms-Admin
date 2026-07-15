import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import autoprefixer from "autoprefixer";

export default defineConfig(() => {
  return {
    base: "./",
    build: {
      outDir: "build",
      chunkSizeWarningLimit: 2000,
    },
    css: {
      postcss: {
        plugins: [
          autoprefixer({}),
        ],
      },
    },
    esbuild: {
      loader: "jsx",
      include: /src\/.*\.jsx?$/,
      exclude: [],
    },
    optimizeDeps: {
      force: true,
      esbuildOptions: {
        loader: {
          ".js": "jsx",
        },
      },
    },
    plugins: [react()],
    resolve: {
      alias: [
        {
          find: "src/",
          replacement: `${path.resolve(__dirname, "src")}/`,
        },
      ],
      extensions: [".mjs", ".js", ".ts", ".jsx", ".tsx", ".json", ".scss"],
    },
    server: {
      port: 3000,
      host: "0.0.0.0",
      allowedHosts: ["tcms-admin.deployment-uat.com"],
      proxy: {
        // https://vitejs.dev/config/server-options.html
      },
    },
  };
});
