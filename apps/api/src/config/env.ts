import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

// Local development reads apps/api/.env; variables already set (CI, tests, hosting) win.
if (process.env.NODE_ENV !== 'production' && existsSync('.env')) process.loadEnvFile('.env');

/** apps/web/dist, seen from both src/config (tsx) and dist/config (compiled). */
const DEFAULT_WEB_DIST_DIR = fileURLToPath(new URL('../../../web/dist', import.meta.url));

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.string().min(1, 'is required (copy apps/api/.env.example to apps/api/.env)'),
    /**
     * Public URL of the web app: links in emails, and the only Origin allowed to send writes.
     * Defaults to the Vite dev server outside production.
     */
    APP_ORIGIN: z.url().optional(),
    /**
     * Folder with the built web app (index.html + assets). In production the API serves it, so one
     * process answers both /api/v1 and the pages. Defaults to apps/web/dist.
     */
    WEB_DIST_DIR: z.string().min(1).optional(),
    /** SMTP settings. When SMTP_HOST is empty, emails are printed to the console instead. */
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    EMAIL_FROM: z.string().default('Spartan Hangout <no-reply@spartanhangout.local>'),
  })
  .refine((env) => env.NODE_ENV !== 'production' || Boolean(env.SMTP_HOST), {
    error: 'is required in production (verification emails must really be sent)',
    path: ['SMTP_HOST'],
  })
  .refine((env) => env.NODE_ENV !== 'production' || Boolean(env.APP_ORIGIN), {
    error: 'is required in production (the public https:// address of the app)',
    path: ['APP_ORIGIN'],
  });

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const problems = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`);
  throw new Error(`Invalid environment variables:\n${problems.join('\n')}`);
}

const isProduction = parsed.data.NODE_ENV === 'production';

export const env = {
  ...parsed.data,
  APP_ORIGIN: parsed.data.APP_ORIGIN ?? 'http://localhost:5173',
  /** Served only in production, or when WEB_DIST_DIR is set explicitly; Vite serves it in development. */
  WEB_DIST_DIR: parsed.data.WEB_DIST_DIR ?? (isProduction ? DEFAULT_WEB_DIST_DIR : undefined),
};
