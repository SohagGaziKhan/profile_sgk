// Creates the initial Super Admin from environment variables. Safe to re-run: it never overwrites an existing admin.
// Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run seed:admin
import config from '../../config/app.config.js';
import { connectDB, disconnectDB } from '../connectDB.js';
import Admin from '../../model/admin.model.js';
import { hashPassword } from '../../services/auth.service.js';
import { password as passwordSchema } from '../../validators/common.validator.js';
import { z } from 'zod';

async function run() {
  const { email, password, name } = config.seed;
  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in the environment. Nothing was created.');
    return 1;
  }
  const checkedEmail = z.string().email().safeParse(email.trim().toLowerCase());
  const checkedPw = passwordSchema.safeParse(password);
  if (!checkedEmail.success || !checkedPw.success) {
    console.error('ADMIN_EMAIL is invalid or ADMIN_PASSWORD does not meet the policy (12-72 chars, upper, lower, digit).');
    return 1;
  }
  await connectDB();
  if (await Admin.exists({})) {
    console.log('An admin account already exists. No changes were made.');
    return 0;
  }
  await Admin.create({ email: checkedEmail.data, name, passwordHash: await hashPassword(password) });
  console.log(`Super Admin created for ${checkedEmail.data}. Remove ADMIN_PASSWORD from your environment now.`);
  return 0;
}

run()
  .then(async (code) => { await disconnectDB().catch(() => {}); process.exit(code); })
  .catch(async (err) => { console.error('Seeding failed:', err.message); await disconnectDB().catch(() => {}); process.exit(1); });
