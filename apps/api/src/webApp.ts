import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import express, { Router } from 'express';

/**
 * Serves the built React app from the API process in production (architecture §14): one origin
 * for pages and /api/v1, so no CORS and simple cookies.
 *
 * - Hashed files under /assets never change, so browsers may cache them for a year.
 * - Every other page URL (/plans, /activities/123, …) gets index.html, and React Router takes over.
 * - /api/* and missing files (a path with an extension) are left to the JSON 404 handler.
 */
export function serveWebApp(distDir: string): Router {
  const indexHtml = join(distDir, 'index.html');
  if (!existsSync(indexHtml)) {
    throw new Error(`No built web app at ${distDir}. Run \`npm run build\` first.`);
  }

  const router = Router();
  router.use(
    '/assets',
    express.static(join(distDir, 'assets'), { immutable: true, maxAge: '1y', index: false }),
  );
  router.use(express.static(distDir, { index: false, maxAge: 0 }));
  router.get('/{*page}', (req, res, next) => {
    const isApi = req.path === '/api' || req.path.startsWith('/api/');
    if (isApi || extname(req.path) !== '' || !req.accepts('html')) return next();
    // Always revalidate the page itself, so a new release is picked up straight away.
    res.set('Cache-Control', 'no-cache');
    res.sendFile(indexHtml);
  });
  return router;
}
