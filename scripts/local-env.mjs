// Writes a ready-to-use .env for running ASMS on one's own computer (docs/RUN-ON-YOUR-PC.md):
// .env.example with fresh random secrets, local service passwords, a platform admin login and
// the demo-data switch on. Development only; never for a server. Refuses to overwrite.
//
//   node scripts/local-env.mjs [admin-email] [output-path]

import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adminEmail = process.argv[2] ?? 'admin@asms.local';
const out = process.argv[3] ?? join(root, '.env');
if (existsSync(out)) {
  console.error(`${out} already exists; nothing written. Rename or delete it first.`);
  process.exit(1);
}

const key32 = () => randomBytes(32).toString('base64');
const word = (bytes) => randomBytes(bytes).toString('hex');

const user = 'asms';
const dbPassword = word(12);
const redisPassword = word(12);
const adminPassword = word(8); // 16 characters; the first sign-in replaces it
const database = (name) => {
  const url = new URL(`postgresql://127.0.0.1:5432/${name}`);
  url.username = user;
  url.password = dbPassword;
  return url.toString();
};
const redis = new URL('redis://127.0.0.1:6379');
redis.password = redisPassword;

const values = {
  POSTGRES_USER: user,
  POSTGRES_PASSWORD: dbPassword,
  REDIS_PASSWORD: redisPassword,
  DATABASE_URL: database('asms'),
  TEST_DATABASE_URL: database('asms_test'),
  REDIS_URL: redis.toString(),
  IDENTITY_HASH_KEY: key32(),
  FIELD_ENCRYPTION_KEYS: `k1:${key32()}`,
  PASSWORD_PEPPER: key32(),
  S3_ACCESS_KEY_ID: 'asmslocal',
  S3_SECRET_ACCESS_KEY: word(12),
  PLATFORM_ADMIN_EMAIL: adminEmail,
  PLATFORM_ADMIN_PASSWORD: adminPassword,
  DEMO_DATA_ENABLED: 'true',
};

const lines = readFileSync(join(root, '.env.example'), 'utf8').split(/\r?\n/);
const seen = new Set();
const filled = lines.map((line) => {
  const match = /^#?\s*([A-Z0-9_]+)=/.exec(line);
  if (!match || !(match[1] in values)) return line;
  seen.add(match[1]);
  return `${match[1]}=${values[match[1]]}`;
});
const missing = Object.keys(values).filter((name) => !seen.has(name));
if (missing.length > 0) {
  console.error(`.env.example no longer has ${missing.join(', ')}; nothing written.`);
  process.exit(1);
}

writeFileSync(out, filled.join('\n'));
console.log(`Wrote ${out}`);
console.log(`Platform admin email:    ${adminEmail}`);
console.log(`Platform admin password: ${adminPassword}   (needed once, for the first sign-in)`);
