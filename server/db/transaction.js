import mongoose from 'mongoose';

const UNSUPPORTED = /Transaction numbers are only allowed on a replica set|replica set member or mongos|does not support transactions|Transactions are not supported/i;

/**
 * Runs fn(session) inside a MongoDB transaction. Transactions need a replica set (Atlas always is one).
 * On a standalone mongod (typical local dev) the operations run without a transaction instead of failing.
 * Pass `session` to every Mongoose call inside fn (`{ session }`); it is null in fallback mode, which Mongoose accepts.
 */
export async function runInTransaction(fn) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => { result = await fn(session); });
    return result;
  } catch (err) {
    if (UNSUPPORTED.test(String(err?.message))) return fn(null);
    throw err;
  } finally {
    await session.endSession();
  }
}
