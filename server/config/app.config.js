import 'dotenv/config';
import crypto from 'node:crypto';
import { z } from 'zod';

const bool = (def) =>
  z
    .enum(['true', 'false'])
    .default(def ? 'true' : 'false')
    .transform((v) => v === 'true');

const int = (def, min = 0) => z.coerce.number().int().min(min).default(def);

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: int(5001, 1),
  TRUST_PROXY: int(0),
  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/portfolio'),

  JWT_ACCESS_SECRET: z.string().min(32, 'must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'must be at least 32 characters'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL_DAYS: int(7, 1),
  MAX_LOGIN_ATTEMPTS: int(5, 1),
  LOCKOUT_MINUTES: int(15, 1),
  BCRYPT_ROUNDS: int(12, 4),
  PASSWORD_RESET_TTL_MINUTES: int(30, 5),

  COOKIE_SECURE: z.enum(['true', 'false']).optional(),
  COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  COOKIE_DOMAIN: z.string().optional(),

  CORS_ORIGINS: z.string().default('http://127.0.0.1:3010,http://localhost:3010'),
  CLIENT_URL: z.string().default('http://127.0.0.1:3010'),

  RATE_LIMIT_WINDOW_MS: int(15 * 60 * 1000, 1000),
  RATE_LIMIT_GLOBAL: int(300, 1),
  RATE_LIMIT_AUTH: int(10, 1),
  RATE_LIMIT_CONTACT: int(5, 1),
  RATE_LIMIT_UPLOAD: int(60, 1),

  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  UPLOAD_DIR: z.string().default('./uploads'),
  PUBLIC_BASE_URL: z.string().default('http://127.0.0.1:5001'),
  MAX_UPLOAD_MB: int(10, 1),
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().optional(),
  S3_ENDPOINT: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_PUBLIC_URL: z.string().optional(),

  SCHEDULER_ENABLED: bool(true),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  LOG_FILE: z.string().optional(),
  SLOW_REQUEST_MS: int(1000, 1),

  AUDIT_RETENTION_DAYS: int(0),
  CONTACT_RETENTION_DAYS: int(0),
  SWAGGER_ENABLED: z.enum(['true', 'false']).optional(),
  IP_HASH_SECRET: z.string().optional(),

  SMTP_HOST: z.string().optional(),
  SMTP_PORT: int(587, 1),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().optional(),

  ADMIN_EMAIL: z.string().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  ADMIN_NAME: z.string().default('Super Admin'),
  ADMIN_RESET: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const problems = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  // Only variable names and messages are printed, never values.
  throw new Error(`Invalid environment configuration:\n${problems}`);
}
const e = parsed.data;
const isProd = e.NODE_ENV === 'production';
const isTest = e.NODE_ENV === 'test';

const cookieSecure = e.COOKIE_SECURE ? e.COOKIE_SECURE === 'true' : isProd;
if (e.COOKIE_SAMESITE === 'none' && !cookieSecure) {
  throw new Error('Invalid environment configuration: COOKIE_SAMESITE=none requires COOKIE_SECURE=true');
}
if (isProd && e.JWT_ACCESS_SECRET === e.JWT_REFRESH_SECRET) {
  throw new Error('Invalid environment configuration: JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must differ');
}

const config = Object.freeze({
  env: e.NODE_ENV,
  isProd,
  isTest,
  port: e.PORT,
  trustProxy: e.TRUST_PROXY,
  mongoUri: e.MONGODB_URI,
  clientUrl: e.CLIENT_URL.replace(/\/$/, ''),
  auth: Object.freeze({
    accessSecret: e.JWT_ACCESS_SECRET,
    refreshSecret: e.JWT_REFRESH_SECRET,
    accessTtl: e.ACCESS_TOKEN_TTL,
    accessTtlMs: ttlToMs(e.ACCESS_TOKEN_TTL),
    refreshTtlDays: e.REFRESH_TOKEN_TTL_DAYS,
    maxLoginAttempts: e.MAX_LOGIN_ATTEMPTS,
    lockoutMinutes: e.LOCKOUT_MINUTES,
    bcryptRounds: e.BCRYPT_ROUNDS,
    resetTtlMinutes: e.PASSWORD_RESET_TTL_MINUTES,
  }),
  cookies: Object.freeze({ secure: cookieSecure, sameSite: e.COOKIE_SAMESITE, domain: e.COOKIE_DOMAIN || undefined }),
  cors: Object.freeze({
    origins: e.CORS_ORIGINS.split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean),
  }),
  rateLimit: Object.freeze({
    windowMs: e.RATE_LIMIT_WINDOW_MS,
    global: e.RATE_LIMIT_GLOBAL,
    auth: e.RATE_LIMIT_AUTH,
    contact: e.RATE_LIMIT_CONTACT,
    upload: e.RATE_LIMIT_UPLOAD,
  }),
  upload: Object.freeze({
    driver: e.STORAGE_DRIVER,
    dir: e.UPLOAD_DIR,
    maxBytes: e.MAX_UPLOAD_MB * 1024 * 1024,
    publicBaseUrl: e.PUBLIC_BASE_URL.replace(/\/$/, ''),
    s3: Object.freeze({
      bucket: e.S3_BUCKET,
      region: e.S3_REGION,
      endpoint: e.S3_ENDPOINT,
      accessKeyId: e.S3_ACCESS_KEY_ID,
      secretAccessKey: e.S3_SECRET_ACCESS_KEY,
      publicUrl: e.S3_PUBLIC_URL?.replace(/\/$/, ''),
    }),
  }),
  scheduler: Object.freeze({ enabled: e.SCHEDULER_ENABLED }),
  logging: Object.freeze({ level: isTest ? 'silent' : e.LOG_LEVEL, file: e.LOG_FILE || undefined }),
  slowRequestMs: e.SLOW_REQUEST_MS,
  retention: Object.freeze({ auditDays: e.AUDIT_RETENTION_DAYS, contactDays: e.CONTACT_RETENTION_DAYS }),
  swaggerEnabled: e.SWAGGER_ENABLED ? e.SWAGGER_ENABLED === 'true' : !isProd,
  ipHashSecret: e.IP_HASH_SECRET || crypto.createHash('sha256').update(`iphash:${e.JWT_ACCESS_SECRET}`).digest('hex'),
  mail: Object.freeze({
    host: e.SMTP_HOST,
    port: e.SMTP_PORT,
    user: e.SMTP_USER,
    pass: e.SMTP_PASS,
    from: e.MAIL_FROM,
  }),
  seed: Object.freeze({ email: e.ADMIN_EMAIL, password: e.ADMIN_PASSWORD, name: e.ADMIN_NAME, reset: e.ADMIN_RESET }),
});

function ttlToMs(ttl) {
  const m = /^(\d+)\s*([smhd])$/.exec(ttl);
  if (!m) throw new Error('Invalid environment configuration: ACCESS_TOKEN_TTL must look like 15m, 1h, 30s or 1d');
  const mult = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[m[2]];
  return Number(m[1]) * mult;
}

export default config;
