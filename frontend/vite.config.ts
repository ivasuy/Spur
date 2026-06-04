import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// In dev we proxy API calls to the backend so the frontend can call relative
// paths (/chat, /health) with no CORS friction. In production, set
// VITE_API_URL to the deployed backend origin instead.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/chat": "http://localhost:4000",
      "/health": "http://localhost:4000",
    },
  },
});
