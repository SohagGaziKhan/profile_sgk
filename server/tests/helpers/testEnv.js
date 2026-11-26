import mongoose from 'mongoose';
import supertest from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

export const ADMIN = { email: 'admin@example.com', password: 'Str0ngPassw0rd!x', name: 'Test Admin' };

let mongod;

/** Starts an in-memory MongoDB, connects Mongoose and returns { app, request }. */
export async function startTestEnv() {
  mongod = await MongoMemoryServer.create();
  const { connectDB } = await import('../../db/connectDB.js');
  await connectDB(mongod.getUri('portfolio_test'), { retries: 1 });
  const { createApp } = await import('../../app.js');
  const app = createApp();
  await Promise.all(Object.values(mongoose.models).map((m) => m.init())); // indexes (unique/collation) must exist before tests insert
  return { app, request: supertest(app) };
}

export async function stopTestEnv() {
  await mongoose.disconnect();
  await mongod?.stop();
}

export async function clearDb() {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
}

export async function createAdmin(overrides = {}) {
  const [{ default: Admin }, { hashPassword }] = await Promise.all([import('../../model/admin.model.js'), import('../../services/auth.service.js')]);
  const data = { ...ADMIN, ...overrides };
  return Admin.create({ email: data.email, name: data.name, passwordHash: await hashPassword(data.password) });
}

/** Creates the admin (if needed) and logs in. Returns bearer token, csrf token and raw response. */
export async function loginAdmin(request, overrides = {}) {
  const data = { ...ADMIN, ...overrides };
  const res = await request.post('/api/v1/auth/login').send({ email: data.email, password: data.password });
  if (res.status !== 200) throw new Error(`login failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { token: res.body.data.accessToken, csrf: res.body.data.csrfToken, res, cookies: res.headers['set-cookie'] };
}

export const bearer = (token) => ({ Authorization: `Bearer ${token}` });
