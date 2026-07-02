import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In development, forward API calls to the Express server so the browser
    // talks to one origin (no CORS juggling, no hard-coded backend URL).
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
});
