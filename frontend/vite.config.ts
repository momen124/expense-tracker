import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss() // Simplified - no configuration object needed
  ],
  server: {
    port: 5173,
    host: true
  }
});