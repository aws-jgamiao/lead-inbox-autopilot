import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Served from https://aws-jgamiao.github.io/lead-inbox-autopilot/
export default defineConfig({
  base: '/lead-inbox-autopilot/',
  plugins: [react(), tailwindcss()],
});
