import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindVite from '@tailwindcss/vite'; // Tailwind Vite plugin
import tailwindcss from '@tailwindcss/postcss'; // New PostCSS plugin

export default defineConfig({
  plugins: [react(), tailwindVite()],
  css: {
    postcss: {
      plugins: [tailwindcss()], // Use @tailwindcss/postcss
    },
  },
});