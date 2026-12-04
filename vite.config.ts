import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data:",
  "connect-src 'self'",
  "form-action 'self'",
].join('; ');

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    ...(command === 'build'
      ? [{
          name: 'security-csp-meta',
          transformIndexHtml(html: string) {
            return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}">`);
          },
        }]
      : []),
  ],
  root: '.',
  build: {
    rollupOptions: {
      input: {
        app: 'index.html',
      },
    },
  },
}));
