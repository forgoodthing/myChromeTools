import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        options: resolve(__dirname, "src/options/index.html"),
      },
    },
  },
});
