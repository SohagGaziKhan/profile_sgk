import { z } from 'zod';
import { password } from './common.validator.js';

const email = z.string().trim().toLowerCase().email().max(254);

export const loginSchema = z.object({ email, password: z.string().min(1).max(200) }).strict();
export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1).max(200), newPassword: password })
  .strict()
  .refine((d) => d.currentPassword !== d.newPassword, { path: ['newPassword'], message: 'New password must differ from the current one' });
export const forgotPasswordSchema = z.object({ email }).strict();
export const resetPasswordSchema = z.object({ token: z.string().min(20).max(200), newPassword: password }).strict();
