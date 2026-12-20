import { API_PREFIX } from '@sh/shared';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { createMailer } from './common/email.js';
import { errorHandler, notFoundHandler } from './common/errorHandler.js';
import { originCheck } from './common/originCheck.js';
import { systemClock } from './common/time.js';
import { env } from './config/env.js';
import { db } from './db.js';
import type { AppDeps } from './deps.js';
import { createApiRouter } from './routes.js';
import { serveWebApp } from './webApp.js';

/**
 * Builds the Express app without listening, so tests can drive it with Supertest.
 * Tests pass overrides (a fake mailer or clock); everything else uses the real collaborators.
 */
export function createApp(overrides: Partial<AppDeps> = {}) {
  const deps: AppDeps = {
    db,
    mailer: createMailer(env),
    clock: systemClock,
    appOrigin: env.APP_ORIGIN,
    secureCookies: env.NODE_ENV === 'production',
    webDistDir: env.WEB_DIST_DIR,
    ...overrides,
  };
  const https = new URL(deps.appOrigin).protocol === 'https:';

  const app = express();
  app.use(
    helmet({
      // Over plain http (development, or a local production try-out) these would break the page.
      strictTransportSecurity: https,
      contentSecurityPolicy: { directives: { upgradeInsecureRequests: https ? [] : null } },
    }),
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(originCheck(deps.appOrigin));

  app.use(API_PREFIX, createApiRouter(deps));
  if (deps.webDistDir) app.use(serveWebApp(deps.webDistDir));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
