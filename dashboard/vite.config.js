import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// ASTRON runs on this PC. Phones on the office network reach only this app (port 5180); the database ports
// are blocked by Windows Firewall. Students at home reach the same port through Tailscale Funnel (an https
// address on *.ts.net), so this app is the only door from outside too.
// The app forwards /sb/* to the local database on 127.0.0.1:54321 and refuses any request that carries an
// admin-level key, so only signed-in staff and students (with their access rules) get through.
// The auto-start script serves the built app ("vite preview"); "npm run dev" still works for development.
const DB = 'http://127.0.0.1:54321';

function roleOf(token) {
  try { return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).role; } catch { return null; }
}

// The visitor's address. Tailscale Funnel connects from this PC itself and names the real visitor in
// X-Forwarded-For; anyone else is taken from the connection.
function clientIp(req) {
  const own = /^(127\.|::1$|::ffff:127\.)/.test(req.socket.remoteAddress || '');
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return (own && fwd) || req.socket.remoteAddress || '?';
}

const LOGIN_TRIES = 10, LOGIN_WINDOW = 5 * 60 * 1000;
const tries = new Map();   // visitor address -> times of recent password sign-ins

function tooManyLogins(req) {
  if (req.method !== 'POST' || !/^\/auth\/v1\/token\?(.*&)?grant_type=password\b/.test(req.url || '')) return false;
  const ip = clientIp(req), now = Date.now();
  const recent = (tries.get(ip) || []).filter((t) => now - t < LOGIN_WINDOW);
  recent.push(now);
  tries.set(ip, recent);
  if (tries.size > 5000) for (const [k, v] of tries) if (now - v[v.length - 1] > LOGIN_WINDOW) tries.delete(k);
  return recent.length > LOGIN_TRIES;
}

function refuse(res, status, message) {
  res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ error: message, msg: message }));
}

function guard(serviceKey) {
  const check = (req, res, next) => {
    const keys = [req.headers.apikey, String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')].filter(Boolean);
    const admin = keys.some((k) => k === serviceKey || /^sb_secret_/.test(k) || (k.split('.').length === 3 && !['anon', 'authenticated'].includes(roleOf(k))));
    // Database-admin routes are never needed by the app. Nobody signs themselves up: staff and students get
    // their accounts from ASTRON.
    const blocked = /^\/(pg|analytics|realtime\/v1\/api)\b/.test(req.url || '') || /^\/auth\/v1\/(signup|admin)\b/.test(req.url || '');
    if (admin || blocked) return refuse(res, 403, 'not allowed');
    if (tooManyLogins(req)) return refuse(res, 429, 'Too many sign-in attempts. Please wait 5 minutes and try again.');
    next();
  };
  return {
    name: 'astron-db-guard',
    configureServer(server) { server.middlewares.use('/sb', check); },
    configurePreviewServer(server) { server.middlewares.use('/sb', check); }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxy = { '/sb': { target: DB, changeOrigin: true, rewrite: (p) => p.replace(/^\/sb/, '') } };
  return {
    plugins: [react(), guard(env.ASTRON_SERVICE_ROLE_KEY)],
    resolve: { alias: { '@shared': fileURLToPath(new URL('../shared', import.meta.url)) } },
    server: { host: '0.0.0.0', port: 5180, strictPort: true, fs: { allow: ['..'] }, proxy },
    preview: { host: '0.0.0.0', port: 5180, strictPort: true, proxy, allowedHosts: ['.ts.net'] }
  };
});
