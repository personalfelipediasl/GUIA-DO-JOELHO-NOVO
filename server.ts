import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { resolveCanvaVideo } from './lib/canvaVideo.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function isIosUserAgent(ua: string): boolean {
  return /iPhone|iPad|iPod/i.test(ua);
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  app.get('/api/canva-video', async (req, res) => {
    const targetUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const quality = req.query.quality === '720p' ? '720p' : '480p';
    const fresh = req.query.fresh === '1';
    const resolved = await resolveCanvaVideo(targetUrl, quality, fresh);
    if (!resolved) {
      res.status(404).json({ error: 'Video stream not found' });
      return;
    }
    res.setHeader('Cache-Control', 'no-store, must-revalidate');
    res.json(resolved);
  });

  app.get('/manifest.webmanifest', (req, res, next) => {
    const ua = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : '';
    res.setHeader('Vary', 'User-Agent');
    if (isIosUserAgent(ua)) {
      res.setHeader('Cache-Control', 'no-store, must-revalidate');
      res.status(404).end();
      return;
    }
    next();
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });

    if (vite.config.server.hmr === false) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result) {
            next();
            return;
          }
          const patchedCode = result.code
            .replace(
              'transport.connect(createHMRHandler(handleMessage));',
              '/* HMR disabled */'
            )
            .replace(
              'throw new Error("send was called before connect");',
              'return;'
            )
            .replace(
              'throw new Error("invoke was called before connect");',
              'return undefined;'
            );
          res.setHeader('Content-Type', 'application/javascript');
          res.setHeader('Cache-Control', 'no-store');
          res.send(patchedCode);
        } catch {
          next();
        }
      });
    }

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const sendHtmlForRequest = (req: express.Request, res: express.Response) => {
      const ua = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : '';
      const htmlPath = path.join(distPath, 'index.html');
      res.setHeader('Vary', 'User-Agent');
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      if (isIosUserAgent(ua)) {
        const html = fs.readFileSync(htmlPath, 'utf-8').replace(/<link[^>]+rel=["']manifest["'][^>]*>/gi, '');
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.send(html);
        return;
      }
      res.sendFile(htmlPath);
    };

    app.get(['/', '/index.html'], sendHtmlForRequest);
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('sw.js') ||
            filePath.endsWith('index.html') ||
            filePath.endsWith('manifest.webmanifest')
          ) {
            res.setHeader('Cache-Control', 'no-cache, must-revalidate');
          }
        },
      })
    );
    app.get('*', sendHtmlForRequest);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
