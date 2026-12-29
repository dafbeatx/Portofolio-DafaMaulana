import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import sessionHandler from './api/admin-session.js';
import loginHandler from './api/admin-login.js';
import saveHandler from './api/admin-save.js';
import generateCaseStudyHandler from './api/admin-generate-case-study.js';

function attachNodeResHelpers(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json');
    }
    res.end(JSON.stringify(data));
  };
  return res;
}

function localAdminPlugin() {
  return {
    name: 'local-admin-save',
    configureServer(server) {
      const env = loadEnv('development', server.config.root, '');
      Object.entries(env).forEach(([k, v]) => {
        if (!process.env[k]) process.env[k] = v;
      });

      server.middlewares.use('/api/admin-session', (req, res) =>
        sessionHandler(req, attachNodeResHelpers(res))
      );
      server.middlewares.use('/api/admin-login', (req, res) =>
        loginHandler(req, attachNodeResHelpers(res))
      );
      server.middlewares.use('/api/admin-save', (req, res) =>
        saveHandler(req, attachNodeResHelpers(res))
      );
      server.middlewares.use('/api/admin-generate-case-study', (req, res) =>
        generateCaseStudyHandler(req, attachNodeResHelpers(res), {
          allowDevBypass: req.headers['x-local-dev-admin'] === '1',
        })
      );

      server.middlewares.use('/__admin/save-projects', (req, res, next) => {
        if (req.method !== 'POST') return next();

        let body = '';
        let aborted = false;
        const maxBytes = 6 * 1024 * 1024;

        req.on('data', (chunk) => {
          body += chunk;
          if (body.length > maxBytes) {
            aborted = true;
            res.statusCode = 413;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Ukuran file terlalu besar (maksimal 5 MB).' }));
            req.destroy();
          }
        });

        req.on('end', () => {
          if (aborted) return;
          try {
            const payload = JSON.parse(body);
            const LOCAL_TARGETS = {
              projects: {
                marker: 'export const projects',
                path: ['src', 'data', 'projects.js'],
              },
              education: {
                marker: 'export const educationList',
                path: ['src', 'data', 'education.js'],
              },
              organizations: {
                marker: 'export const organizationList',
                path: ['src', 'data', 'organizations.js'],
              },
              work: {
                marker: 'export const workHistoryList',
                path: ['src', 'data', 'workHistory.js'],
              },
            };
            const targetCfg = LOCAL_TARGETS[payload?.target] || LOCAL_TARGETS.projects;
            const expectedMarker = targetCfg.marker;
            const relativeTarget = targetCfg.path;

            if (typeof payload.code !== 'string' || !payload.code.includes(expectedMarker)) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Format kode data tidak valid.' }));
              return;
            }

            const rootDir = server.config.root;
            const targetFile = path.resolve(rootDir, ...relativeTarget);
            fs.writeFileSync(targetFile, payload.code, 'utf8');

            const savedImages = [];
            if (Array.isArray(payload.images)) {
              const pictureDir = path.resolve(rootDir, 'public', 'Picture');
              fs.mkdirSync(pictureDir, { recursive: true });
              for (const img of payload.images) {
                if (!img?.fileName || !img?.base64) continue;
                const safeName = path.basename(String(img.fileName)).replace(/[^a-zA-Z0-9._-]/g, '-');
                if (!safeName) continue;
                const dest = path.resolve(pictureDir, safeName);
                if (!dest.startsWith(pictureDir + path.sep)) continue;
                fs.writeFileSync(dest, Buffer.from(img.base64, 'base64'));
                savedImages.push(`Picture/${safeName}`);
              }
            }

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, savedImages }));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message || 'Gagal menyimpan file.' }));
          }
        });
      });
    },
  };
}

function socialMetaPlugin() {
  const rawOrigin =
    process.env.SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    'portofolio-dafa-maulana.vercel.app';
  const siteOrigin = rawOrigin.startsWith('http')
    ? rawOrigin.replace(/\/+$/, '')
    : `https://${rawOrigin}`;
  const ogVersion = (process.env.VERCEL_GIT_COMMIT_SHA || 'v202502').slice(0, 8);

  return {
    name: 'social-meta-origin',
    transformIndexHtml(html) {
      return html
        .replaceAll('__SITE_ORIGIN__', siteOrigin)
        .replaceAll('__OG_VERSION__', ogVersion);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), socialMetaPlugin(), localAdminPlugin()],
});
