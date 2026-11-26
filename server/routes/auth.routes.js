import { Router } from 'express';
import { z } from 'zod';
import * as c from '../controller/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { noStore } from '../middleware/security.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { audit } from '../middleware/audit.middleware.js';
import { loginLimiter, authLimiter, passwordResetLimiter } from '../middleware/rateLimit.middleware.js';
import { loginSchema, changePasswordSchema, forgotPasswordSchema, resetPasswordSchema } from '../validators/auth.validator.js';

const router = Router();
router.use(noStore);

const optionalRefreshBody = z.object({ refreshToken: z.string().max(200).optional() }).strict();

router.post('/login', loginLimiter, validate({ body: loginSchema }), c.login);
router.post('/refresh', authLimiter, validate({ body: optionalRefreshBody }), c.refresh);
router.post('/logout', authLimiter, validate({ body: optionalRefreshBody }), c.logout);
router.get('/status', authLimiter, c.status);
router.post('/change-password', requireAuth, audit('auth.password_changed', 'auth'), validate({ body: changePasswordSchema }), c.changePassword);
router.post('/forgot-password', passwordResetLimiter, validate({ body: forgotPasswordSchema }), c.forgotPassword);
router.post('/reset-password', passwordResetLimiter, validate({ body: resetPasswordSchema }), c.resetPassword);

export default router;
