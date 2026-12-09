import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// ASTRON runs on this PC. Phones on the office network reach only this app (port 5180); the database ports
// are blocked by Windows Firewall. The app forwards /sb/* to the local database on 127.0.0.1:54321 and refuses
// any request that carries an admin-level key, so only signed-in staff and students (with their access rules)
// get through.
const DB = 'http://127.0.0.1:54321';

function roleOf(token) {
  try { return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).role; } catch { return null; }
}

function guard(serviceKey) {
  return {
    name: 'astron-db-guard',
    configureServer(server) {
      server.middlewares.use('/sb', (req, res, next) => {
        const keys = [req.headers.apikey, String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')].filter(Boolean);
        const admin = keys.some((k) => k === serviceKey || /^sb_secret_/.test(k) || (k.split('.').length === 3 && !['anon', 'authenticated'].includes(roleOf(k))));
        // Database-admin routes are never needed by the app.
        const blocked = /^\/(pg|analytics|realtime\/v1\/api)\b/.test(req.url || '');
        if (admin || blocked) { res.statusCode = 403; res.setHeader('Content-Type', 'application/json'); res.end('{"error":"not allowed"}'); return; }
        next();
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), guard(env.ASTRON_SERVICE_ROLE_KEY)],
    resolve: { alias: { '@shared': fileURLToPath(new URL('../shared', import.meta.url)) } },
    server: {
      host: '0.0.0.0', port: 5180, strictPort: true, fs: { allow: ['..'] },
      proxy: { '/sb': { target: DB, changeOrigin: true, rewrite: (p) => p.replace(/^\/sb/, '') } }
    },
    preview: { host: '0.0.0.0', port: 5180, strictPort: true }
  };
});
