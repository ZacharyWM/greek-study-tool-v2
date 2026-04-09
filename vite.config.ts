import path from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  root: "client",
  envDir: __dirname,
  resolve: { dedupe: ["react", "react-dom"] },
  build: { outDir: "./dist" },
  server: {
    port: 8080,
    strictPort: true,
    proxy: {
      "/api": "http://localhost:3000",
      "/healthcheck": "http://localhost:3000",
    },
  },
});
