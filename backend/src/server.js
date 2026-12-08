import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './db/mongo.js';
import { app } from './app.js';

let server;
try {
  await connectDatabase();
  server = app.listen(env.port, () => {
    console.info(`JunubScholar API listening on port ${env.port}`);
  });
} catch (error) {
  console.error('JunubScholar API could not connect to MongoDB. Check MONGODB_URI and confirm the database is reachable.', error.message);
  process.exitCode = 1;
  await disconnectDatabase();
}

async function shutdown(signal) {
  console.info(`Received ${signal}; closing server.`);
  if (server) await new Promise((resolve) => server.close(resolve));
  await disconnectDatabase();
  process.exit(0);
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));
