import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig((options) => {
  return {
    plugins: [react()],
    build: {
      outDir:
        options.mode === "web" ? "../server/frontend" : "../electron/frontend",
      emptyOutDir: true,
    },
  };
});
