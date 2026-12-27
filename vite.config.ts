import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// A relative base lets the built app run from any sub-path, for example
// https://<user>.github.io/whatsapp-digital-menu/. It works because the app
// uses HashRouter, so the server never has to resolve client-side routes.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 3000 },
});
