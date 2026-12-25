import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function githubPagesSpaFallback() {
  return {
    name: "github-pages-spa-fallback",
    closeBundle() {
      const outDir = path.resolve(process.cwd(), "dist/client");
      const indexFile = path.join(outDir, "index.html");
      if (fs.existsSync(indexFile)) {
        fs.copyFileSync(indexFile, path.join(outDir, "404.html"));
        fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
      }
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react(), githubPagesSpaFallback()],
});
