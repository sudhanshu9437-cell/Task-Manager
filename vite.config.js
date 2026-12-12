import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" keeps every asset path relative, so the build works from any
// sub-folder (e.g. GitHub Pages at /Task-Manager/).
export default defineConfig({
  base: "./",
  plugins: [react()],
});
