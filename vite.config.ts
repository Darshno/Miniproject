import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import {
  defineConfig,
  loadEnv,
  type PreviewServer,
  type ViteDevServer,
} from "vite";
import { kodavaApiMiddleware } from "./server/kodavaVitePlugin";

export default defineConfig(({ mode }) => {
  const projectRoot = import.meta.dirname;
  const environment = loadEnv(mode, projectRoot, "");
  const kodavaApi = {
    name: "kodava-api",
    configureServer(server: ViteDevServer) {
      server.middlewares.use(kodavaApiMiddleware(environment));
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use(kodavaApiMiddleware(environment));
    },
  };

  return {
    plugins: [react(), tailwindcss(), kodavaApi],
    resolve: {
      alias: {
        "@": path.resolve(projectRoot, "client", "src"),
      },
    },
    envDir: projectRoot,
    root: path.resolve(projectRoot, "client"),
    publicDir: path.resolve(projectRoot, "client", "public"),
    build: {
      outDir: path.resolve(projectRoot, "dist"),
      emptyOutDir: true,
    },
    server: {
      host: true,
      fs: {
        strict: true,
        deny: ["**/.*"],
      },
    },
  };
});
