import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { serveWebApp } from '../src/webApp.js';
import { createTestMailer } from './helpers.js';

// Task 144: in production one process serves the API and the built web app.
let distDir: string;
let app: ReturnType<typeof createApp>;

beforeAll(() => {
  distDir = mkdtempSync(join(tmpdir(), 'sh-web-dist-'));
  mkdirSync(join(distDir, 'assets'));
  writeFileSync(join(distDir, 'index.html'), '<!doctype html><div id="root"></div>');
  writeFileSync(join(distDir, 'assets', 'index-abc123.js'), 'console.log(1)');
  writeFileSync(join(distDir, 'favicon.svg'), '<svg/>');
  app = createApp({ mailer: createTestMailer().mailer, webDistDir: distDir });
});

afterAll(() => rmSync(distDir, { recursive: true, force: true }));

describe('serving the built web app', () => {
  it('answers page URLs with index.html so React Router can take over', async () => {
    for (const path of ['/', '/plans', '/activities/123/chat']) {
      const res = await request(app).get(path).set('Accept', 'text/html');
      expect(res.status).toBe(200);
      expect(res.text).toContain('<div id="root">');
      expect(res.headers['cache-control']).toBe('no-cache');
    }
  });

  it('serves hashed assets with a long cache and other files as they are', async () => {
    const asset = await request(app).get('/assets/index-abc123.js');
    expect(asset.status).toBe(200);
    expect(asset.headers['cache-control']).toContain('immutable');

    const icon = await request(app).get('/favicon.svg');
    expect(icon.status).toBe(200);
  });

  it('keeps unknown API routes and missing files as JSON 404s', async () => {
    for (const path of ['/api/v1/nope', '/api', '/assets/missing.js', '/missing.png']) {
      const res = await request(app).get(path).set('Accept', 'text/html');
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    }
  });

  it('refuses to start without a build', () => {
    expect(() => serveWebApp(join(distDir, 'does-not-exist'))).toThrow(/npm run build/);
  });

  it('is off unless a build folder is given (Vite serves pages in development)', async () => {
    const apiOnly = createApp({ mailer: createTestMailer().mailer, webDistDir: undefined });
    const res = await request(apiOnly).get('/plans').set('Accept', 'text/html');
    expect(res.status).toBe(404);
  });
});
