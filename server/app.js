import express from 'express';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import config from './config/app.config.js';
import { requestId } from './middleware/requestId.middleware.js';
import { securityHeaders, corsMiddleware, mongoSanitize } from './middleware/security.middleware.js';
import { apiLimiter } from './middleware/rateLimit.middleware.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';
import { instrumentation } from './observability/instrumentation.js';
import routes from './routes/index.js';
import localStorage from './services/storage/local.storage.js';
import { buildOpenApi } from './docs/openapi.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', config.trustProxy);

  app.use(requestId);
  app.use(instrumentation);
  app.use(securityHeaders);
  app.use(corsMiddleware);

  // Locally stored uploads (only when STORAGE_DRIVER=local). Content is allowlisted at upload time; nosniff blocks type confusion.
  if (config.upload.driver === 'local') {
    app.use('/uploads', express.static(localStorage.root, {
      index: false, dotfiles: 'deny', redirect: false, fallthrough: false, maxAge: '30d', immutable: true,
      setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'); // lets the separately hosted frontend embed images
      },
    }));
  }

  if (config.swaggerEnabled) {
    const spec = buildOpenApi();
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(spec, { customSiteTitle: 'Portfolio API Docs' }));
    app.get('/api/docs.json', (_req, res) => res.json(spec));
  }

  app.use('/api', apiLimiter);
  app.use(express.json({ limit: '1mb', strict: true }));
  app.use(cookieParser());
  app.use(mongoSanitize);

  app.use('/api/v1', routes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp;
