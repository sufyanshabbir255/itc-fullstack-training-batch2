import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    // send /api calls to FastAPI on port 8000, so the browser sees one address (no CORS)
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
