import os from 'node:os';
import path from 'node:path';

// Runs before any module imports config. Test-only values; no real secrets.
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-test-access-secret-0123456789';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-test-refresh-secret-987654321';
process.env.BCRYPT_ROUNDS = '4';
process.env.SCHEDULER_ENABLED = 'false';
process.env.MAX_LOGIN_ATTEMPTS = '5';
process.env.RATE_LIMIT_GLOBAL = '100000';
process.env.RATE_LIMIT_AUTH = '1000';
process.env.RATE_LIMIT_CONTACT = '1000';
process.env.RATE_LIMIT_UPLOAD = '1000';
process.env.UPLOAD_DIR = path.join(os.tmpdir(), `portfolio-test-uploads-${process.pid}`);
process.env.PUBLIC_BASE_URL = 'http://localhost:5000';
process.env.CORS_ORIGINS = 'http://localhost:3010,http://127.0.0.1:3010';
process.env.SWAGGER_ENABLED = 'true';
