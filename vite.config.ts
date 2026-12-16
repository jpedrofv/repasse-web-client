import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Mesmas rotas do nginx.conf, para o front rodar fora do Docker sem precisar de CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/payments': 'http://localhost:3002',
      '/api': 'http://localhost:3001',
    },
  },
});
