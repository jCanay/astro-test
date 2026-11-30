// @ts-check
import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import react from "@astrojs/react";
import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig({
  adapter: node({
    mode: "standalone",
  }),
  server: {
    host: true, // Te ahorra escribir -- --host al hacer npm run dev
  },

  integrations: [react()],

  vite: {
    plugins: [basicSsl()],
    optimizeDeps: {
      include: ["react", "react-dom", "react-dom/client", "react/jsx-runtime"],
    },
  },
});
