import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import express, { type RequestHandler } from 'express';
import path from 'path';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import adminLogin from './api/admin/login';
import adminLogout from './api/admin/logout';
import adminProducts from './api/admin/products';
import adminUpload from './api/admin/upload';
import image from './api/image';
import listings from './api/listings';

type ApiHandler = (request: VercelRequest, response: VercelResponse) => unknown;

function apiMiddleware(handler: ApiHandler): RequestHandler {
  return (request, response, next) => {
    Promise.resolve(
      handler(
        request as unknown as VercelRequest,
        response as unknown as VercelResponse
      )
    ).then(() => undefined).catch(next);
  };
}

function localApiPlugin(): Plugin {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      const api = express();
      api.use(express.json({ limit: '4mb' }));
      api.get('/listings', apiMiddleware(listings));
      api.post('/admin/login', apiMiddleware(adminLogin));
      api.post('/admin/logout', apiMiddleware(adminLogout));
      api.get('/admin/products', apiMiddleware(adminProducts));
      api.put('/admin/products', apiMiddleware(adminProducts));
      api.post('/admin/upload', apiMiddleware(adminUpload));
      api.post('/upload', apiMiddleware(adminUpload));
      api.get('/image', apiMiddleware(image));
      server.middlewares.use('/api', api);
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const serverSecrets = loadEnv(mode, process.cwd(), '');
  for (const key of ['ADMIN_PASSWORD', 'ADMIN_SESSION_SECRET', 'BLOB_READ_WRITE_TOKEN']) {
    if (!process.env[key] && serverSecrets[key]) {
      process.env[key] = serverSecrets[key];
    }
  }
  process.env.GURA_NAWE_LOCAL_API = command === 'serve' ? 'true' : 'false';

  return {
    plugins: [react(), tailwindcss(), localApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is optionally controlled via the DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
